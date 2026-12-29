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
            '13131C','161722','20202A','282833','373643','484854']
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
        s.tilt_interpolation='BSPLINE'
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
                nape=.659 if self.key=='red' else .806 if self.key=='blue' else .95
                limit=1.528-.348*max(0,safe)**2+nape*max(0,-safe)**1.39+.016*cos(4*a)
                if self.key in ('red','blue','host'):
                    limit+=max(0,safe)**3*(.022*sin(8*a+.7)-.025*cos(6*a)+.014*sin(19*a))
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
    def plume(self,tag,points,tone,norm,thick=.39,twist=0.,silk=0):
        """Primary guide plus tapered secondary strands in its local frame."""
        resolution=4 if tag in ('波浪高马尾','面侧绒发','耳上发流','顺梳上层','飘动马尾') else 6
        curve=self.path(tag,points,tone,norm,thick,resolution,twist)
        if silk==0:return curve
        r=self.rand
        for j in range(silk):
            drift=(-1 if j%2 else 1)*r.uniform(.45,.92)
            width=r.uniform(.41,.88)
            length=r.uniform(.81,1.12)
            line=[]
            for k,(x,y,z,w) in enumerate(points):
                u=k/(len(points)-1)
                n=np.array(norm[k] if isinstance(norm,list) else norm,dtype=float)
                n/=max(np.linalg.norm(n),1e-5)
                t=np.array(points[min(len(points)-1,k+1)][:3])-points[max(0,k-1)][:3]
                b=np.cross(n,t)
                b/=max(np.linalg.norm(b),1e-5)
                a=(w*drift+1.35*u)*b+(w*thick*(.89-.12*abs(drift))+1.97*u)*n
                a+=(length-1.)*u**2*t
                line.append((x+a[0],y+a[1],z+a[2],width*(.19+.84*sin(pi*u)**.7)))
            line[-1]=(*line[-1][:3],.086)
            self.path('发际光丝',line,min(5,tone+1),norm,.66,5)
        return curve

    def part(self):
        # The part is deliberately off centre. Each temple has a short
        # under-layer and a longer falling lock. No stray crosses the eye.
        girl=self.girl
        for s in [-1,1]:
            right=s==1
            for j in range(4):
                u=j/3
                if girl:
                    cp=[(6+s*3,57+16*u,12-19*u,3.4),
                        (10+s*(14+4*u),67+u*20,29-18*u,12),
                        (s*(40+12*u),61+17*u,25-34*u,14+1.6*u),
                        (s*(62+11*u),39+18*u,9-60*u,15),
                        (s*(76+6*u),17+46*u,-24-64*u,13),
                        (s*(72-14*u),14+73*u,-72-50*u,9),
                        (s*(53-23*u),52+64*u,-122-35*u,1)]
                    if right:
                        cp[1]=(27,69+u*18,25-25*u,12)
                        cp[2]=(s*(54+7*u),56+u*24,15-39*u,15)
                    normals=[(0,.42,1),(0,.62,1),(.52*s,.63,1),(s,.47,.76),
                             (s,.34,.14),(s,.43,-.28),(s,.69,-.85)]
                else:
                    # Loose, side-swept fringe with a small lifted quiff.
                    cp=[(8+s*3,58+u*17,10-u*16,3.4),
                        (11+s*(17+11*u),69+19*u,32-12*u,13),
                        (s*(32+17*u),65+22*u,35-21*u,16),
                        (s*(52+16*u),47+26*u,23-32*u,15),
                        (s*(64+12*u),37+25*u,8-45*u,10),
                        (s*(80+6*u),45+20*u,-26-41*u,.07)]
                    if right:
                        cp[1]=(35+9*u,69+22*u,28-16*u,13)
                        cp[2]=(55+6*u,57+32*u,19-34*u,16)
                        cp[3]=(68+7*u,41+22*u,8-43*u,12)
                        cp[4]=(75+8*u,22+20*u,-16-66*u,10)
                        cp[-1]=(85+5*u,23+15*u,-32-72*u,.05)
                    normals=[(0,.3,1),(0,.41,1),(.36*s,.27,1),(.55*s,.46,1),(s,.4,.35),(s,0,.16)]
                self.plume('偏分 · 刘海',cp,[2,3,2,3,2][j],normals,.45,.14*s,1 if j%2==0 else 0)
            if girl:
                # A hooked S runs from the side part past the ear, clearing
                # both the cheek plane and the pearl even during speech.
                locks=[
                    [(7,56,17,3),(s*23+8,65,32,12),(s*46,39,25,10),
                     (s*61,14,11,7),(s*66,-8,-2,4.3),(s*68,-36,-4,2.6),
                     (s*64,-58,0,1.65),(s*61,-66,6,.9),(s*66,-78,7,.095)],
                    [(s*18,68,9,4),(s*48,59,19,13),(s*62,31,9,11),
                     (s*72,10,-7,6),(s*73,-17,-16,4.1),(s*69,-38,-15,2.1),(s*73,-63,-12,.12)],
                    [(s*41,45,14,2),(s*55,22,15,4),(s*65,-12,4,2.5),
                     (s*74,-29,-1,1.6),(s*69,-51,1,.825),(s*63,-63,7,.11)]]
                if right:
                    locks[0]=[(13,58,19,3),(34,61,28,10),(53,39,19,10),
                              (63,13,11,6),(68,-15,5,3.4),(64,-41,7,1.98),
                              (60,-59,11,1.37),(66,-75,5,.07)]
                self.plume('面侧长绺',locks[0],3,(s*.59,0,1),.38,s*.36,1)
                self.plume('耳前松绺',locks[1],2,(s*.7,0,1),.44,-s*.23,1)
                self.plume('鬓丝',locks[2],3,(s*.4,0,1),.31)
                for j in range(2):
                    p=[(s*4+8,56,18,1.3),(s*16+9,60+j*3,27+j*2,3.4),
                       (s*28+10+3*j*s,40+6*j,32-6*j,1.7),
                       (s*44+9+3*j*s,18+11*j,19-3*j,.09)]
                    self.path('细软刘海',p,3+j%2,(0,0,1),.42,6)
            else:
                if not right:
                    locks=[
                        [(10,57,14,6.6),(2,67,38,10),(-19,61,45,12),(-34,40,36,8),(-39,23,23,3.1),(-39,13,19,.08)],
                        [(-3,59,13,6.6),(-18,71,28,13),(-43,49,33,13),(-54,27,14,9),(-63,3,0,4),(-66,-16,-8,.11)],
                        [(7,59,12,2.5),(-10,55,36,6),(-23,44,36,4.7),(-23,26,32,2.36),(-16,8,32,.09)],
                        [(-33,52,15,2),(-45,30,27,5),(-51,16,19,3),(-58,2,13,.12)],
                        [(-51,58,9,6),(-63,41,14,15),(-75,20,-8,11),(-74,-2,-31,8),(-67,-20,-28,.17)]
                    ]
                else:
                    locks=[
                        [(16,54,13,4),(23,61,35,8),(40,49,34,11),(50,33,24,8),(54,9,19,4),(48,-3,22,.08)],
                        [(18,59,15,3),(44,69,27,12),(59,44,19,11),(70,17,4,10),(68,-8,-11,6),(61,-26,-8,.12)],
                        [(16,56,14,4),(29,52,32,4),(38,34,31,3),(39,16,26,.06)],
                        [(47,55,13,3),(67,32,9,9),(75,14,-17,10),(73,-14,-28,6),(69,-34,-36,.09)]
                    ]
                for j,path in enumerate(locks):
                    self.plume('海风刘海',path,[2,3,3,2,2][j],(s*.46,.12,1),.36,-s*.21,1+(j==0))
            if not girl:
                # The style sweeps into the breeze. These fine wisps split
                # away from the primary masses and carry the specular arc.
                for j in range(6):
                    u=j/5
                    v=1 if s<0 else .75
                    cp=[(12+s*16,72+9*u,17-22*u,.12),
                        (s*34+10,83+15*u,27-16*u,7.3),
                        (s*54,74+16*u,24-u*19,8.5),
                        (s*(72+7*u),61+19*u,6-36*u,6.1),
                        (s*(82+6*u),58+16*u,-21-37*u,4.7),
                        (s*(91+4*sin(13*u))*v,64+19*u,-46-33*u,.086)]
                    if s>0:cp[-1]=(86+3*sin(j*2.8),48+11*u,-54-26*u,.06)
                    self.plume('挑风层',cp,[3,2,4,3,3,2][j],(s*.748,.314,1),.348,s*.257,1 if j in (0,4) else 0)
                # One off-centre lead wave skims the root to expose a
                # curved comb line instead of a dark triangular gap.
                for j in range(4):
                    u=j/3
                    cp=[(9+s*4,50+5*u,16,1),(11+s*10,72+u*8,32-2*u,6),
                       (19*s+9,91+u*9,25-11*u,8),(33*s+2,107+5*u,-13-12*u,9),
                       (50*s-8,99+4*u,-63-6*u,7),(46*s-22,87,-116,.1)]
                    self.plume('风梳',cp,[3,2,2,3][j],(.51*s,.814,.88),.408,s*.45,1 if not j else 0)
            # Small arcs soften the hairline near the part.
            for j in range(5):
                u=(j+.5)/5
                x=9+16*s*u
                path=[(x,53+6*u,11,.16),(x+s*2,54+7*u,23.7,2.166),
                      (x+s*7,58+14*u,26+2*u,2.4),(x+s*15,64+6*u,31,.5)]
                self.path('发际 · 梳根',path,2+j%2,(0,.27,1),.49,6)
            if not girl:
                for j in range(4):
                    u=j/3
                    roots=[(s*37,35,8,3),(s*60,34,1,10),
                           (s*72,26-7*u,-16-32*u,14),
                           (s*78,11-7*u,-34-39*u,10),
                           (s*76,-7+14*u,-50-41*u,5.6),
                           (s*69,-17+21*u,-62-50*u,.12)]
                    self.plume('耳侧内层',roots,1,(s,0,.37),.394)

    def sweep(self):
        # The crown follows an oval section, then flows backwards into
        # a tight twist on her hair or two directional layers on his.
        r=self.rand;girl=self.girl
        for j in range(14):
            s=j/6.5-1
            a=abs(s)
            offset=r.uniform(-4.,4.)
            if girl:
                p=[(s*42+10,53-9*a,11-32*a,3),
                   (s*59+7,91-19*a,-7-26*a,13),
                   (s*55+3,120-24*a+offset,-49-18*a,13),
                   (s*49-6,120-18*a+offset,-99-13*a,14),
                   (s*24-28,109-4*a,-145,11),(-33,100,-159,1)]
            else:
                p=[(13+s*46,65-13*a,2-41*a,3),
                   (18+s*56,101-23*a+offset,-15-53*a,16),
                   (-4+s*59,117-34*a+offset*.68,-45-39*a,13),
                   (-13+s*52,118-29*a+offset,-97-18*a,16),
                   (-15+s*47,99-32*a,-136-17*a,13),
                   (-12+s*52,52-27*a+r.uniform(-8,6),-150+21*a,.14)]
            N=[(s,.4,1),(s,.77,.51),(s,1,.11),(s,1,-.31),(s,.85,-.64),(s,.42,-1)]
            self.plume('顺梳上层',p,r.choice([2,2,3,3,4]),N,.49,.23*s,1 if j%3==1 else 0)
        for sign in [-1,1]:
            for j in range(8):
                u=j/7
                if girl:
                    p=[(sign*(37+21*u),57-54*u,5-48*u,1),
                       (sign*(64+13*u),71-62*u,-22-57*u,12),
                       (sign*(73+7*u),76-72*u,-74-37*u,13),
                       (sign*(56+9*u),87-61*u,-116-23*u,14),
                       (sign*(21+11*u)-19,95-7*u,-153,13),(-40,107,-164,2)]
                    N=[(sign,.1,.8),(sign,.25,.43),(sign,.4,0),(sign,.43,-.61),(sign,.33,-1),(0,0,-1)]
                else:
                    p=[(sign*(24+3*u),93-6*u,-16-101*u,3),
                       (sign*(51+17*u),87-37*u,-21-108*u,13),
                       (sign*(76+6*u),58-40*u,-37-101*u,14.6),
                       (sign*(82-4*u),34-58*u,-56-84*u,13),
                       (sign*(76-12*u),12-65*u,-82-58*u,7),
                       (sign*(71+r.uniform(-4,6)-17*u),7-69*u+r.uniform(-5,5),-102-43*u,.08)]
                    N=(sign,.16,.33-.94*u)
                self.plume('耳上发流',p,r.choice([1,2,2,3,3]),N,.43,-.27*sign,1 if j%2==0 else 0)
            if not girl:
                for j in range(7):
                    u=j/6
                    p=[(sign*(33+18*u),100-45*u,-4-99*u,1),
                       (sign*73,78-65*u,-26-96*u,12),
                       (sign*85,53-66*u,-41-96*u,10),
                       (sign*82,35-63*u,-71-78*u,8),
                       (sign*(85+4*sin(j*1.74)),41-54*u+6*sin(j*5),-91-61*u,.08)]
                    self.plume('挑风层',p,[3,4,3][j%3],(sign,.31,.62-u),.5,-.38*sign,1 if j%2==1 else 0)
            for j in range(5):
                u=j/4
                # Fill the sweep above the ear, turning tangentially into
                # the front fringe so neither the scalp nor cut roots show.
                if girl:
                    p=[(sign*(47+9*u),48-13*u,-8-74*u,5),
                       (sign*(62+12*u),38-40*u,-9-82*u,10),
                       (sign*(77+5*u),27-30*u,-39-89*u,11),
                       (sign*(75-19*u),12+6*u,-83-74*u,10),
                       (sign*(58-11*u),27+31*u,-119-44*u,6),
                       (sign*31-17,74+21*u,-148,1)]
                else:
                    p=[(sign*(46-14*u),51+33*u,-9-88*u,6),
                       (sign*(65-8*u),33+28*u,-6-111*u,11.5),
                       (sign*(72+6*u),16+7*u,-24-111*u,14),
                       (sign*(74+4*u),8-11*u,-46-110*u,10),
                       (sign*(68-12*u),-3-r.uniform(-4,4)-u*25,-78-103*u,.077)]
                self.plume('面侧绒发',p,2+j%2,(sign,.094,.59-1.13*u),.451,-sign*.33)
            if not girl:
                for j in range(6):
                    u=j/5
                    p=[(sign*8,71+23*u,-2-88*u,3),
                       (sign*(39+9*u),102+3*u,-18-85*u,12),
                       (sign*(62+6*u),88-17*u,-38-99*u,14),
                       (sign*(80-12*u),61-36*u,-71-85*u,13),
                       (sign*(78-14*u),46-51*u,-98-66*u,9),
                       (sign*(75-9*u),34-54*u,-117-48*u,.08)]
                    self.plume('掠过侧冠',p,2+j%2,(sign,.68,.43-1.1*u),.462,.171*sign,1)
                temple=[(sign*51,38,1,3),(sign*65,22,-8,10),
                        (sign*70,8,-23,12),(sign*73,-7,-34,8.5),
                        (sign*71,-19,-43,4),(sign*68,-30,-44,.064)]
                self.plume('耳际贴肤',temple,1,(sign,0,.58),.44,.22*sign,1)
                # Fine broken tips tilted upslope over the ear.
                for j in range(4):
                    u=j/3
                    p=[(sign*42,70+18*u,15-19*u,2),
                       (sign*67,52+17*u,8-43*u,5.5),
                       (sign*80,34+18*u,-20-64*u,5.4),
                       (sign*87,28+11*u,-38-71*u,3.7),
                       (sign*(91+5*sin(j*1.861)),34+14*u,-63-68*u,.06)]
                    self.plume('发梢飞羽',p,3+j%2,(sign,.36,.14),.52,.28*sign,1)
        # Tuck the nape into the adjacent hair form, keeping the ear exposed.
        if not girl:
            # A broken, graduated nape rather than parallel cut-off tips.
            for row in range(3):
                for j in range(12):
                    u=j/11*2-1
                    x=63*u
                    d=u*u
                    y=-82+18*d+row*24+r.uniform(-8,11)+7*sin(j*2)
                    p=[(x*.65+10,99+row*3-20*d,-117+27*d,5),
                       (x*.783+14,62+row*14-13*d,-169+30*d,13),
                       (x,19+15*row-11*d,-195+34*d,15),
                       (x*.92-12,-21+14*row,-186-3*row+35*d,14),
                       (x*.86-3,y+19,-161-13*row+26*d,10),
                       (x*.78+7+r.uniform(-7,12),y,-142-17*row+29*d,.09)]
                    if row==2:
                        p[2]=(x*.91+2,51+11*sin(7*u),-186+25*d,14)
                        p[3]=(x*.942-11,27+6*sin(4*u),-200+33*d,14)
                        p[-2]=(x*.89-17,y+26,-202+29*d,8)
                        p[-1]=(x*.795-5,y,-181+29*d,.064)
                    self.plume('分层后颈',p,r.choice([1,2,3]),(u,.02,-1),.53,u*.39,1 if j%4==0 else 0)
        else:
            for j in range(14):
                s=j/6.5-1
                p=[(s*42,-34+16*abs(s),-113+12*abs(s),.085),
                   (s*46,-15,-154+16*s*s,10),
                   (s*63,11,-187+49*s*s,13),
                   (s*46-11,60,-181+33*s*s,15),
                   (s*21-29,97,-166+8*s,12),(-38,109,-166,3)]
                self.plume('绾束后颈',p,r.choice([1,2,2,3]),(s,0,-1),.44,s*.31)
    def pony(self):
        # A windswept, off-axis cascade that is visible from the front.
        r=self.rand
        for j in range(17):
            a=j*tau/17
            x=cos(a);y=sin(a)
            k=r.uniform(-21,18)
            p=[(-34+12*x,91+13*y,-144,7),(-52+16*x,122+21*y,-164,15),
               (-78+22*x,112+21*y,-186+13*y,14),
               (-84+22*x,60+13*y,-195+29*y,15),
               (-101+27*x,23+12*y,-194+27*y,14),
               (-97+23*x+k*.36,-27,-204+27*y,12),
               (-111+29*x+k*.74,-76+r.uniform(-16,14),-192+35*y,8),
               (-99+21*x+k,-110+r.uniform(-17,16),-180+33*y,4),
               (-114+17*x+1.47*k,-134+r.uniform(-26,22),-171+28*y,.089)]
            normals=[(x,y,0),(x,y,0),(x,y*.66,.6*y)]+[(x,0,y)]*6
            self.plume('波浪高马尾',p,r.choice([1,2,2,3,3,4]),normals,.67,x*.62,1 if j%2==0 else 0)
        for s in [-1,1]:
            for j in range(4):
                u=j/3
                x=-95+25*s+r.uniform(-2,3)
                p=[(-59,107,-198,1),(x,81,-178+18*u,6),(x-9,25,-171+12*u,7),
                   (x+8,-41+17*u,-182+18*u,5.2),
                   (x-13,-87+27*u,-167+16*u,3.3),(x-5,-113+24*u,-151+19*u,.068)]
                self.plume('飘动马尾',p,3+j%2,(s,0,.76),.395,.57*s,0)
        for j in range(4):
            p=[(-58,117,-151,.1),(-99,94+3*j,-176+7*j,1.6),
               (-121-2*j,26+5*j,-179+10*j,1.5),(-117,-7+9*j,-171+8*j,1.4),
               (-137+2*j,-61-5*j,-157+6*j,1.13),(-118,-107-9*j,-148+7*j,.09)]
            self.plume('马尾风丝',p,3+j%2,(-.6,.18,1),.417,0)
        self.stone('发带结',(-39,127,-113),(12,11,12),self.red)
        for s in [-1,1]:
            c=-41
            self.path('蝴蝶结',[(c,125,-118,4),(c+s*18,131+6*s,-114,9),(c+s*37,139+7*s,-102,11),
                 (c+s*41,123+7*s,-107,9),(c+s*23,119+4*s,-118,5),(c,125,-121,3)],self.red,(0,.66,1),.32,7)
            self.path('发带尾',[(c,116,-143,7),(c+s*19,101,-141,9),(c+s*41,89,-137,9),
                   (c+s*56,56,-123,9),(c+s*57,22,-116,8)],self.red,(s*.55,.19,1),.18,7,.36)
        c=np.array([-82,62,6])
        N=np.array([-.46,.19,.86])
        A=np.array([.887,0,.46]);B=np.cross(N,A)
        for j in range(5):
            a=tau*j/5
            d=A*cos(a)+B*sin(a);t=B*cos(a)-A*sin(a)
            path=[(*c,2),(*(c+7*d+t+3*N),6.9),(*(c+15*d+4*t+5*N),9.6),
                 (*(c+20*d+4*t+5*N),5.),(*(c+21*d+4*t+4*N),.42)]
            self.path('鸡蛋花瓣',path,self.white,tuple(N),.37,6)
        self.stone('鸡蛋花心',c+5*N,(5,5,5),self.heart)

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
                   (s*62,11,11,3.2),(s*70,-18,-2,1.1),(s*71,-43,-7,.051)]
                self.path('软弧刘海',p,2,(.3*s,0,1),.37,6)
                self.stray('梳理鬓丝',p,(.3*s,0,1),3)
        for j in range(15):
            u=j/14;s=2*u-1
            p=[(s*44,68,-121,9),(s*63,53,-171+26*s*s,13),
               (s*68,3,-186+46*s*s,15),(s*58,-36,-173+32*s*s,13),
               (s*44,-81+r.uniform(-8,4),-139+23*s*s,.086)]
            if bob:
                p=[(s*39,97-11*s*s,-109,8),(s*67,65,-163+32*s*s,16),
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
            self.part()
            for j in range(8):
                u=j/7
                p=[(21,56+u*12,19-u*12,2),(-7,58+16*u,32-u*14,9),
                   (-32,43+27*u,34-u*24,13),(-58,24+34*u,13-35*u,11),
                   (-64,2+37*u,-8-41*u,4),(-71,-18+41*u,-24-68*u,.065)]
                self.path('偏分短发',p,2+j%3,(-.3,.1,1),.38,5)
                if j%3==0:self.stray('偏分碎发',p,(-.5,.1,1))
    def crest(self):
        for j in range(17):
            u=j/16
            s=u*2-1
            x=s*72
            path=[(s*61,46-19*s*s,18-43*s*s,.067),
                  (x,93-36*s*s,-12-37*s*s,12),
                  (s*63,117-26*s*s,-63-31*s*s,14),
                  (s*52,113-22*s*s,-108-19*s*s,12),
                  (s*21,95,-154,4)]
            norm=[(s,.48,1),(s,.78,.68),(s,1,0),(s,.74,-.75),(s,.47,-1),(s,.4,-1)][:len(path)]
            self.path('冠部梳理',path,1+j%4,norm,.454,5)
            if j%3==1:self.stray('逆光碎发',path,norm,2)

def groom(col,key,cast,arm):
    g=Comb(col,key,cast,arm)
    g.skull()
    if key in ('red','blue'):
        g.sweep();g.part()
        if g.girl:g.pony()

    else:g.coast()
    from hair_cards import sculpt
    sculpt(g)
    g.finish()
