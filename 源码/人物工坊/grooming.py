"""Twin Berry resort hair atelier. Editable tapered Bézier locks, an
under-scalp, separately groomed flyaways and fabric/hair accessories.

Path coordinates below are millimetres from the bridge at eye level.
"""
from math import cos,sin,pi,tau,atan2
from random import Random
from studio import *

def profile(size, ratio):
    name='发片截面 · %s-%s'%(size,ratio)
    if bpy.data.objects.get(name):
        return bpy.data.objects[name]
    col=bpy.data.collections.get("曲线截面") or link("曲线截面")
    cv=bpy.data.curves.new(name,'CURVE')
    cv.dimensions='2D'
    cv.resolution_u=1
    spline=cv.splines.new('POLY')
    spline.points.add(size-1)
    for j,b in enumerate(spline.points):
        a=tau*j/size
        b.co=(cos(a),ratio*sin(a)*(.94+.06*cos(4*a)),0.,1.)
    spline.use_cyclic_u=True
    o=add(col,name,cv)
    o.hide_render=True
    o.hide_set(True)
    return o

class Comb:
    def __init__(self, col, key, cast, arm):
        self.arm=arm
        self.key=key
        self.girl=key in FEMALE
        self.cut={'red':'ribbon','blue':'wind'}.get(key,key+'Groom')
        self.main=link("海风 · "+LABELS[key],col)
        self.locks=link("主发束 · "+LABELS[key],self.main)
        self.wisps=link("鬓角与碎发 · "+LABELS[key],self.main)
        self.trim=link("夏日配饰 · "+LABELS[key],self.main)
        self.pivot=np.array([0,*cast['eyes'][0][1:]])
        self.pending=[]
        self.parts=[]
        self.rand=Random(41077 if self.girl else 443)
        self.brown=['241820','2B1921','36222B','432C31','52363C','61454B'] if self.girl else [
            '111321','161726','1F2031','27263A','343448','454257']
        self.hair=[paint('发丝 · '+tag,tag,'hair',.375,0,.667) for tag in self.brown]
        self.red=paint('山莓色棉缎','D84C5C','ribbon',.54)
        self.rim=paint('樱花粉缎边','F5918A','ribbon',.48)
        self.white=paint('素心鸡蛋花','FFFBED','flower',.52)
        self.heart=paint('花蕊','FABC42','flower',.44)
        self.pearl=paint('珍珠耳钉','FFF7E9','pearl',.196,.18)
    def add_part(self,o):
        o['cut']=self.cut
        self.parts.append(o)
    def path(self,tag,controls,tone=2,normal=(0,0,1),ratio=.374,res=5,taper=.0):
        """A beveled 3D Bézier curve stays editable in Blender's Edit mode.
        Align each lock's wide axis with the tangent plane of its section.
        """
        mat=self.hair[tone] if isinstance(tone,int) else tone
        fine=max(c[3] for c in controls)<2.4
        col=self.trim if not isinstance(tone,int) else self.wisps if fine else self.locks
        cv=bpy.data.curves.new(tag,'CURVE')
        cv.dimensions='3D'
        cv.resolution_u=res
        cv.render_resolution_u=res
        cv.twist_mode='MINIMUM'
        cv.fill_mode='FULL'
        count=4 if fine else 8
        cv.bevel_mode='OBJECT'
        cv.bevel_object=profile(count,ratio)
        s=cv.splines.new('BEZIER')
        s.bezier_points.add(len(controls)-1)
        s.radius_interpolation='LINEAR'
        s.use_smooth=True
        s.tilt_interpolation='EASE'
        for j,(p,co) in enumerate(zip(s.bezier_points,controls)):
            p.co=to_blender(self.pivot+.001*np.array(co[:3]))
            p.handle_left_type=p.handle_right_type='AUTO'
            p.radius=max(.035,co[3])*.001
        obj=add(col,tag,cv)
        obj['profile_size']=count
        cv.materials.append(mat)
        self.add_part(obj)
        self.pending.append((obj,normal,taper))
        return obj
    def finish(self):
        bpy.context.view_layer.update()
        deps=bpy.context.evaluated_depsgraph_get()
        # Compute tilt using Blender's actual minimum-twist frame. This
        # avoids flipping a wide ribbon where a strand tips over the crown.
        for obj,normals,taper in self.pending:
            evaluated=obj.evaluated_get(deps)
            mesh=evaluated.to_mesh()
            step=obj['profile_size']
            cv=obj.data
            controls=cv.splines[0].bezier_points
            assert len(mesh.vertices)==step*(cv.resolution_u*(len(controls)-1)+1),(obj.name,len(mesh.vertices),step,len(controls))
            frame=[]
            for j,p in enumerate(controls):
                start=j*cv.resolution_u*step
                X=(mesh.vertices[start].co-mesh.vertices[start+step//2].co).normalized()
                Y=(mesh.vertices[start+step//4].co-mesh.vertices[start+3*step//4].co).normalized()
                n=normals[j] if isinstance(normals,list) else normals
                N=Vector(to_blender(n)).normalized()
                angle=atan2(-N.dot(X),N.dot(Y))
                prev=frame[-1] if frame else 0.
                while angle-prev>pi*.5:angle-=pi
                while angle-prev<-pi*.5:angle+=pi
                frame.append(angle)
            evaluated.to_mesh_clear()
            for j,p in enumerate(controls):
                p.tilt=frame[j]+taper*j/(len(controls)-1)
        bpy.context.view_layer.update()
        parent=self.arm.matrix_world@self.arm.pose.bones['head'].matrix
        # Parent in head space. Bone parenting uses the tail as origin.
        parent.translation=self.arm.matrix_world@self.arm.pose.bones['head'].tail
        inv=parent.inverted_safe()
        for o in self.parts:
            o.parent=self.arm
            o.parent_type='BONE'
            o.parent_bone='head'
            o.matrix_parent_inverse=inv
        bpy.context.view_layer.update()
    def stone(self,tag,C,R,material):
        pos=to_blender(self.pivot+.001*np.array(C))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,location=pos)
        o=bpy.context.object
        for c in list(o.users_collection):
            c.objects.unlink(o)
        self.trim.objects.link(o)
        o.name=tag
        o.scale=abs(to_blender(R))*.001
        o.data.materials.append(material)
        for poly in o.data.polygons:poly.use_smooth=True
        self.add_part(o)
    def skull(self):
        girl=self.girl
        # Crown, temples, nape. The ear recess is kept below the side
        # part. Hand-combed overlapping locks give the actual silhouette.
        N,M=44,14
        points=[];faces=[]
        zc=-75 if girl else -80
        for i in range(M+1):
            u=i/M
            for j in range(N):
                a=tau*j/N
                sway=(1-u)*(.24 if girl else -.345)
                safe=cos(a)
                limit=1.528-.348*max(0,safe)**2+.95*max(0,-safe)**1.39+.016*cos(4*a)
                phi=.012+(limit-.012)*u
                x=(79 if girl else 81)*sin(phi)*sin(a+sway)
                y=13+(107 if girl else 109)*cos(phi)
                z=zc+(108 if girl else 112)*sin(phi)*cos(a+sway)
                points.append(self.pivot+.001*np.array([x,y,z]))
                if i:
                    p=(i-1)*N+j;q=(i-1)*N+(j+1)%N
                    faces.append([p,q,q+N,p+N])
        obj=from_data(self.locks,'头皮 · '+LABELS[self.key],points,faces,self.hair[0])
        modifier(obj,'头皮细分','SUBSURF',levels=1,render_levels=1)
        self.add_part(obj)
    def stray(self,tag,points,normal,number=2):
        r=self.rand
        for j in range(number):
            dx=r.uniform(-.98,1.)
            dz=r.uniform(.33,1.)
            cp=[]
            for i,(x,y,z,w) in enumerate(points):
                u=i/(len(points)-1)
                end=u*u
                cp.append((x+dx*w+end*r.uniform(-5,5),y+(.5-abs(dx))*6+end*r.uniform(-7,9),
                           z+dz*w*.47+2.1*u,.055+(.43+.63*dz)*(1-u)**.81))
            self.path(tag,cp,r.choice([2,3,4,5]),normal,.66,4)
    def fringe(self):
        girl=self.girl
        r=self.rand
        shift=-4 if girl else 11
        # Distinct widths and lengths keep secondary strands inside the
        # primary masses. A clear wedge at the part frames the eyebrows.
        for s in [-1,1]:
            longer=(s<0)
            for j in range(6):
                u=j/5
                tone=[3,2,4,2,3,2][j]
                if girl:
                    path=[(shift+s*(3+5*u),52+u*17,14-10*u,.4),
                          (shift+s*(15+6*u),69+u*14,30-15*u,10+4*u),
                          (s*(46+9*u),52+u*25,24-u*25,14+2*u),
                          (s*(65+7*u),23+u*30,-4-36*u,11),
                          (s*(74-4*u),4+31*u,-34-31*u,5),
                          (s*(84-14*u),-3+36*u,-58-52*u,.12)]
                else:
                    end=1 if longer else -.52
                    path=[(shift+s*(4+u*7),54+u*11,14-u*10,.46),
                          (shift+s*(15+u*5),78+u*11,30-u*23,16-u*4),
                          (s*(34+u*21),57+u*31,32-u*33,18-u*2),
                          (s*(59+u*15),35+u*24,17-u*47,15-u*2),
                          (s*(79+u*10),24+u*19,-8-u*49,8),
                          (s*(87+end*5+6*u),28+23*u,-23-u*58,.12)]
                normal=[(0,.3,1),(0,.4,1),(.43*s,.25,1),(.71*s,.1,1),(s,0,.5),(s,0,.3)]
                self.path('分缝 · 弧形刘海',path,tone,normal,.39,5,.23*s)
                if j in (0,1,3,4):self.stray('细碎刘海',path,normal,3)
            # Tapered face-framing wisps clear the moving eyeball and ear.
            for j in range(4):
                u=[.07,.38,.84,.92][j]
                if girl:
                    path=[(shift+s*(8+17*u),60+16*u,22-8*u,4.4),
                        (s*(36+15*u),52+10*u,29-13*u,8.3),
                        (s*(54+14*u),19+9*u,14-16*u,6.4),
                        (s*(64+11*u),-3-6*u,-8-22*u,4.1),
                        (s*(58+16*u),-32-7*u,-9-19*u,2.3),
                        (s*(62+14*u),-56-12*u,-4-23*u,1.1),
                        (s*(53+16*u),-98+28*u+9*s,-1-20*u,.041)]
                    if j==1:
                        path[-2:]=[(s*61,-61,-7,1.23),(s*67,-77,-16,.04)]
                    if j>1:
                        path[-3:]=[(s*77,-12,-44,3.3),(s*71,-39,-45,.09)]
                else:
                    path=[(shift+s*(4+23*u),63+24*u,26-8*u,4.2),
                        (s*(17+24*u),65+6*u,36-7*u,9.2),
                        (s*(30+26*u),34+19*u,31-14*u,8.2),
                        (s*(40+27*u),20+7*u,23-23*u,4.3),
                        (s*(47+28*u),8-27*u,15-33*u,.038)]
                    if j==0:
                        path=[(shift,59,21,3),(shift+s*13,67,31,8),(shift+s*21,42,36,6.6),
                            (shift+s*(18 if s<0 else 27),24,32,3.86),
                            (shift+s*(12 if s<0 else 31),4 if s<0 else 11,28,.048)]
                norm=(s*.48,0,1)
                self.path('面侧发束',path,2+j%3,norm,.288,5,-.41*s)
                self.stray('鬓丝',path,norm,3)
            # The mass behind the ear sweeps into the ponytail or nape.
            for j in range(12):
                u=j/11
                if girl:
                    path=[(s*(50+18*u),46-53*u,2-48*u,5),
                          (s*(65+13*u),65-50*u,-56-34*u,13),
                          (s*(53+22*u),86-44*u,-109-31*u,14.8),
                          (s*(9+24*u),108-32*u,-139-26*u,11),
                          (s*3,105-24*u,-157,1)]
                else:
                    q=r.uniform(-4,6)
                    path=[(s*(16+41*u),102-49*u,-42-108*u,6),
                          (s*(45+27*u),102-62*u,-56-100*u,15.4),
                          (s*(76-9*u),66-79*u,-68-109*u,18),
                          (s*(85-29*u),31-77*u,-84-103*u,15),
                          (s*(74-24*u),8-88*u,-113-58*u,7.2),
                          (s*(79-36*u),4+q-91*u,-128-43*u,.041)]
                norm=(s,.48-u*.21,-u*.69)
                self.path('掠耳侧发',path,1+j%4,norm,.448,4)
                if j%3==0:self.stray('光丝',path,norm,2)
            # Sideburns and secondary layers bridge the temple and crown.
            for j in range(9):
                u=j/8
                if girl:
                    p=[(s*(39+18*u),58-35*u,8-10*u,.25),
                       (s*(69+6*u),50-28*u,-12-27*u,9.6),
                       (s*(80+2*u),45-35*u,-57-35*u,13),
                       (s*(79-6*u),38-41*u,-107-21*u,14),
                       (s*(63-13*u),54-49*u,-146-8*u,13),
                       (s*12,94-15*u,-160-18*u,3)]
                else:
                    p=[(s*(36+22*u),66+u*9,2-35*u,4),
                       (s*(64+12*u),49+20*u,-9-32*u,12),
                       (s*(75+9*u),24+19*u,-34-41*u,13),
                       (s*(79+9*u),1+23*u,-56-47*u,11),
                       (s*(73+15*u),-20+18*u,-59-76*u,4),
                       (s*(69+16*u),-36+22*u,-56-103*u,.042)]
                self.path('耳上渐层',p,1+j%3,(s,.16,.094),.46,4,.41*s)
                if j in (1,3,6):self.stray('耳上光丝',p,(s,.1,.35),2)
            if girl:
                for j in range(9):
                    u=j/8
                    p=[(s*(79-16*u),21-28*u,-77-44*u,.04),
                       (s*(71-21*u),14-48*u,-118-32*u,12),
                       (s*(53-44*u),21-45*u,-156-21*u,14),
                       (s*(38-37*u),66,-174+2*u,11),
                       (s*10,95,-166,1)]
                    self.path('盘至后颈',p,1+j%3,(.61*s,0,-1),.571,4,.34*s)
            else:
                for j in range(8):
                    u=j/7
                    p=[(s*(47+17*u),72+9*u,-83-43*u,5),
                       (s*(82-9*u),50+7*u,-91-52*u,13),
                       (s*(89-16*u),24,-117-47*u,13),
                       (s*(79-4*u),-3-27*u,-138-33*u,7),
                       (s*(92-17*u),-13-44*u,-167-9*u,.044)]
                    self.path('风梳后发',p,2+j%3,(.8*s,.18,-.55),.407,4,-.64*s)
            for j in range(6):
                u=j/5
                arc=[(shift+s*4,54-4*u,17,.031),(shift+s*(10+6*u),61+5*u,27,4.6+2*u),
                     (s*(27+24*u),48+16*u,34-15*u,9.14),
                     (s*(39+21*u),32+8*u,29-14*u,5.82),
                     (s*(56+16*u),21+u*9,12-21*u,3.1),
                     (s*(66+13*u),12-9*u,1-33*u,.038)]
                if girl and j>2:
                    arc[-1]=(s*(64+12*u),22,-49,.038)
                if not girl:
                    arc[1]=(shift+s*(11+12*u),72+3*u,35,8)
                    arc[2]=(s*(21+28*u),58+16*u,42-10*u,12)
                    arc[3]=(s*(41+17*u),36+21*u,32-21*u,8.8)
                    arc[-2]=(s*(58+19*u),25+28*u,14-29*u,5.7)
                    arc[-1]=(s*(73+17*u),33+26*u,-12-28*u,.044)
                self.path('两侧偏分',arc,2+j%3,(s*.54,.14,1),.378,5,.23*s)
                if j%2==0:self.stray('偏分光丝',arc,(s*.47,.1,1),2)
    def flyaways(self):
        # Small irregular strokes at the part interrupt the smooth sweep
        # without obscuring the upper eyelid or touching the nose bridge.
        girl=self.girl
        shift=-4 if girl else 11
        for s in [-1,1]:
            for j in range(8):
                u=j/7
                x=shift+s*(15+21*u)
                q=self.rand.uniform(-6.,5.)
                top=self.rand.uniform(67,81) if girl else self.rand.uniform(76,92)
                p=[(shift+s*(3+u*4),51,19,.087),
                   (x,top,36-9*u,2.23+1.43*u),
                   (s*(31+23*u),50+13*u+q,38-17*u,2.06),
                   (s*(38+28*u),26+21*u,26-24*u,1.04),
                   (s*(32+42*u),9+21*u+q,24-42*u,.041)]
                if not girl and j%2:
                    p[-2]=(s*(38+42*u),29+14*u,24-22*u,2.5)
                    p[-1]=(s*(52+44*u),30+32*u+q,7-45*u,.114)
                self.path('风拂发际',p,3+j%3,(s*.42,.17,1),.38,7)
            for j in range(8):
                u=j/7
                p=[(s*(21+18*u),41+14*u,18-31*u,.1),
                   (s*(36+29*u),64+18*u,29-44*u,.39),
                   (s*(62+23*u),59+24*u,11-64*u,.82),
                   (s*(81+9*u),26+32*u,-16-74*u,.72),
                   (s*(91+8*u),18+39*u,-56-87*u,.04)]
                if girl:
                    p[-2]=(s*(79+4*u),35+32*u,-27-70*u,.59)
                    p[-1]=(s*(88+3*u),22+36*u,-45-79*u,.06)
                self.path('游丝',p,3+(j%3),(s,.38,.44),.76,6)
    def coast(self):
        # Local residents retain practical silhouettes under a straw brim
        # or a sports visor. The two longer cuts sit below the hat band.
        bob=self.key=='host'
        girl=self.girl
        r=self.rand
        for s in [-1,1]:
            for j in range(10):
                u=j/9
                ray=[(s*(23+34*u),60+26*u,15-46*u,2.4),
                     (s*(55+14*u),46+33*u,14-76*u,15.),
                     (s*(71+9*u),21+7*u,-19-94*u,15.),
                     (s*(75+4*u),4-9*u,-48-103*u,9.6),
                     (s*(69-19*u),-31-27*u,-49-105*u,.058)]
                if bob:
                    ray=[(s*(4+12*u),61+21*u,20-46*u,1),
                         (s*(43+25*u),76+16*u,19-107*u,15),
                         (s*(70+12*u),18+16*u,-6-132*u,17),
                         (s*(76+14*u),-23,-24-114*u,14),
                         (s*(81+9*u),-81-16*u,-37-117*u,11),
                         (s*(68+19*u),-123+r.uniform(-4,12),-45-96*u,.08)]
                elif not girl:
                    ray=[(s*(27+13*u),49,15-56*u,3),(s*(61+9*u),34,7-121*u,11),
                         (s*(69+7*u),19,-17-119*u,11),
                         (s*(78-u*8),-8-11*u,-39-112*u,8),
                         (s*(68-13*u),-32+r.uniform(-4,7)-15*u,-47-103*u,.042)]
                self.path('海风鬓角',ray,1+j%3,(s,.08,.39-u*.81),.396,4)
            if girl:
                p=[(13,57,17,.4),(s*24+7,42,32,5.8),(s*48,36,22,3.7),
                   (s*58,11,11,3.2),(s*62,-18,-2,1.1),(s*56,-51,6,.051)]
                self.path('软弧刘海',p,2,(.3*s,0,1),.37,6)
                self.stray('梳理鬓丝',p,(.3*s,0,1),3)
        for j in range(15):
            u=j/14;s=2*u-1
            p=[(s*44,68,-121,9),(s*63,53,-171+26*s*s,13),
               (s*68,3,-186+46*s*s,15),(s*58,-36,-173+32*s*s,13),
               (s*44,-81+r.uniform(-8,4),-139+23*s*s,.086)]
            if bob:
                p=[(s*39,101,-109,11),(s*67,65,-163+32*s*s,16),
                   (s*82,3,-193+72*s*s,17),(s*91,-66,-196+73*s*s,14),
                   (s*87,-109,-181+64*s*s,13),(s*80,-145+r.uniform(-7,8),-146+54*s*s,.093)]
            self.path('后枕弧',p,1+j%3,(s,.16,-1),.466,4)
        if self.key=='guide':
            for j in range(9):
                a=tau*j/9;s=cos(a);d=sin(a)
                self.path('耳下低马尾',[(17*s,-19,-154+14*d,8),
                  (20*s,-27,-187+16*d,11),(28*s,-68,-222+22*d,13),
                  (31*s,-153,-241+21*d,12),(19*s,-214,-246+19*d,8),
                  (12*s-22,-268+r.uniform(-8,18),-236+14*d,.043)],1+j%4,(s,0,d),.514,5)
        if bob:
            self.crest()
            for j in range(8):
                u=j/7
                p=[(21,56+u*12,19-u*12,2),(-7,58+16*u,32-u*14,9),
                   (-32,43+27*u,34-u*24,13),(-58,24+34*u,13-35*u,11),
                   (-64,2+37*u,-8-41*u,4),(-71,-18+41*u,-24-68*u,.065)]
                self.path('偏分短发',p,2+j%3,(-.3,.1,1),.38,5)
                if j%3==0:self.stray('偏分碎发',p,(-.5,.1,1))
    def crest(self):
        girl=self.girl
        r=self.rand
        for j in range(17):
            u=j/16
            s=u*2-1
            x=s*72
            path=[(s*61,46-19*s*s,18-43*s*s,.067),
                  (x,93-36*s*s,-12-37*s*s,12),
                  (s*63,117-26*s*s,-63-31*s*s,14),
                  (s*52,113-22*s*s,-108-19*s*s,12),
                  (s*21,95,-154,4)]
            if not girl:
                path=[(20+s*55,65-19*s*s,11-52*s*s,5.7),
                      (13+s*68,98-43*s*s,-19-55*s*s,16),
                      (-8+s*68,116+5*sin(j*1.67)-39*s*s,-68-31*s*s,14),
                      (-18+s*57,112-42*s*s,-122-14*s*s,12),
                      (-22+s*55,94-42*s*s,-174,8),
                      (-11+s*52,95+r.uniform(-6,9)-44*s*s,-184,.044)]
            norm=[(s,.48,1),(s,.78,.68),(s,1,0),(s,.74,-.75),(s,.47,-1),(s,.4,-1)][:len(path)]
            self.path('冠部梳理',path,1+j%4,norm,.454,5)
            if j%3==1:self.stray('逆光碎发',path,norm,2)
        if not girl:
            for j in range(11):
                u=j/10
                s=2*u-1
                x=66*s
                path=[(x*.75,84,-134,8),(x,64,-182+27*s*s,14.5),(x,11,-204+32*s*s,16),
                      (x*.96,-48,-187+25*s*s,11),(x*1.124,-84+r.uniform(-13,12),-164+14*s*s,.064)]
                self.path('后颈层次',path,j%3+1,(s,0,-1),.448,4)
    def pony(self):
        r=self.rand
        for j in range(16):
            a=j*tau/16;x=cos(a);y=sin(a)
            path=[(14*x,77+y*14,-145,9),(36*x,123+y*21,-171,14),
                  (51*x-5,111+y*40,-223,18),(49*x-9,32+y*37,-246-41*y,16),
                  (47*x-31,-67,-245-44*y,15),(42*x-21,-147,-249-41*y,13),
                  (35*x-5,-211+r.uniform(-9,15),-229-42*y,9),
                  (36*x-24,-268+r.uniform(-31,14),-216-20*y,3.6),
                  (28*x-49,-283+r.uniform(-33,13),-232-24*y,.042)]
            normal=[(x,y,0),(x,y,0),(x,y*.834,-y*.692)]+[(x,0,-y)]*6
            self.path('松束高马尾',path,1+j%4,normal,.54,5,.31*x)
            if j%2==0:self.stray('轻扬发丝',path,normal,2)
        self.stone('发带结',(-18,124,-163),(15,13,16),self.red)
        for s in [-1,1]:
            self.path('蝴蝶结',[(-18,122,-163,5),(-18+s*21,132,-150,14),(-18+s*44,135,-145,15),
                 (-18+s*49,123,-151,11),(-18+s*29,118,-157,8),(-18,121,-164,5)],self.red,(0,.61,1),.24,7)
            self.path('发带尾',[(s*8,112,-167,6),(s*46,107,-171,8),(s*75,79,-166,11),
                 (s*65,24,-170,11),(s*71,-33,-184,7)],self.red,(s*.7,.17,.7),.132,7,.44)
        # A plumeria faces outward from above the right ear.
        c=np.array([-77,59,-5])
        N=np.array([-.48,.19,.856])
        A=np.array([.875,0,.485]);B=np.cross(N,A)
        for j in range(5):
            a=tau*j/5
            d=A*cos(a)+B*sin(a);t=B*cos(a)-A*sin(a)
            path=[(*c,2),(*(c+7*d+t+3*N),6.9),(*(c+15*d+4*t+4*N),9.6),
                 (*(c+20*d+4*t+5*N),5.),(*(c+21*d+4*t+4*N),.42)]
            self.path('鸡蛋花瓣',path,self.white,tuple(N),.313,6)
        self.stone('鸡蛋花心',c+5*N,(5,5,5),self.heart)

def groom(col,key,cast,arm):
    g=Comb(col,key,cast,arm)
    g.skull()
    if key in ('red','blue'):
        g.crest();g.fringe();g.flyaways()
        if g.girl:g.pony()
    else:g.coast()
    g.finish()
