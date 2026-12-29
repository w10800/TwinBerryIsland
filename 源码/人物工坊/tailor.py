"""Editable quad garment patterns and detail paths in the studio file.
Measurements follow the island skeleton, with original shirt opening, cuff,
patch and shorts patterns. The skirt has ordered vertices for runtime drape.
"""
from math import cos,sin,pi,tau,sqrt,exp
from studio import *

def grid(n,rows):
    return [[j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i] for j in range(rows-1) for i in range(n-1)]

class Workroom:
    def __init__(self,col,key,cast,arm):
        self.key=key
        self.red=key=='red'
        self.col=link('夏季衣橱 · '+LABELS[key],col)
        self.linen=link('亚麻衫 · '+LABELS[key],self.col)
        self.icons=link('果实刺绣与缝线 · '+LABELS[key],self.col)
        self.pants=link('下装 · '+LABELS[key],self.col)
        self.shoes=link('帆布鞋 · '+LABELS[key],self.col)
        self.arm=arm
        self.j=np.array(cast['joints'])
        self.cut="resort-"+key
        self.basic=paint('盐白棉布','FFF8EC','cotton',.713)
        self.base=paint('牛奶亚麻','FFF7EA','shirt',.634) if self.red else paint('风铃蓝条纹','94B6E6','stripe',.592)
        self.rim=paint('山莓包边','DD5A64','trim',.58) if self.red else paint('蓝衬衫暗边','7599C7','trim',.683)
        self.line=paint('细缝线','DDD4BE','thread',.73) if self.red else paint('珍珠线','F2F5FA','thread',.73)
        self.button=paint('贝母','FFF6DB','pearl',.267,.18)
        self.gold=paint('铜扣','C4975C','metal',.21,.74)
        self.blue=paint('港湾蓝','2C537F','trim',.56)
        self.berry=paint('草莓绣线','E84B52','trim',.54)
        self.green=paint('叶缘','4F8C62','trim',.61)
        self.denim=paint('沙滩短裤','E4D1B4','lining',.72)
        self.seam=paint('卡其明线','C2AC8C','thread',.644)
        self.foot=paint('海盐鞋面','F8F7EC','canvas',.59)
        self.lace=paint('棉质鞋带','F9F9FD','thread',.592)
        self.eyelet=paint('金属鞋眼','A6A1A1','metal',.386,.47)
        self.sole=paint('天然橡胶','E7E2D7','sole',.649)
        self.bind=1
    def sew(self,o,target=None):
        target=self.bind if target is None else target
        o['cut']=self.cut
        p=coord_array(o.data.vertices)
        if callable(target):
            rules=[target(x,y,z) for x,y,z in p]
            ids=np.array([r[:2] for r in rules])
            w=np.array([r[2] for r in rules])
            bind(o,self.arm,ids,np.column_stack((w,1-w)))
        else:
            o['bind']=target
            bind(o,self.arm,np.full((len(p),1),target),np.ones((len(p),1)))
        return o
    def surfaces(self,col,name,rows,m,sub=1,solid=.0,flipped=False,uv=None):
        n=len(rows[0])
        faces=grid(n,len(rows))
        if flipped:faces=[q[::-1] for q in faces]
        points=np.array(rows).reshape(-1,3)
        o=from_data(col,name,points,faces,m)
        if uv is None:uv=points[:,[0,1]]
        uv_apply(o,'Weave',np.array(uv).reshape(-1,2))
        if sub:modifier(o,'布片细分','SUBSURF',levels=sub,render_levels=sub)
        if solid:
            modifier(o,'缝边厚度','SOLIDIFY',thickness=solid,offset=-.22,
                     use_even_offset=True,use_quality_normals=True)
        return self.sew(o)
    def ring(self,col,name,rows,m,n=28,sub=1,solid=0.,fn=None):
        parts=[]
        for j,row in enumerate(rows):
            y,w,d,x,z=row
            section=[]
            for i in range(n+1):
                a=i/n*tau
                p=[x+w*sin(a),y,z+d*cos(a)]
                if fn:p=fn(p,a,j)
                section.append(p)
            parts.append(section)
        return self.surfaces(col,name,parts,m,sub,solid,uv=[(i/n,j/(len(parts)-1)) for j in range(len(parts)) for i in range(n+1)])
    def lineArt(self,name,path,r,m,n=6):
        # A sweep perpendicular to the path keeps fine thread round.
        points=np.array(path)
        centers=[]
        up=np.array([1.,0,0]) if abs(points[1][0]-points[0][0])<.00001 else np.array([0.,1.,0.])
        for i,v in enumerate(points):
            u=points[min(i+1,len(points)-1)]-points[max(0,i-1)]
            u/=np.linalg.norm(u)
            a=np.cross(u,up)
            if np.linalg.norm(a)<1e-5:a=np.cross(u,[0,0,1])
            a/=np.linalg.norm(a);up=np.cross(a,u)
            section=[v+r*(cos(j*tau/n)*a+sin(j*tau/n)*up) for j in range(n+1)]
            centers.append(section)
        return self.surfaces(self.icons,name,centers,m,0,0.)
    def oval(self,name,pos,scale,m,angle=0):
        o=from_data(self.icons,name,[pos],[],m)
        bm=bmesh.new()
        bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=7,radius=1.)
        for v in bm.verts:
            x,y,z=from_blender(v.co)*scale
            v.co=to_blender(np.array(pos)+[x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),z])
        bm.to_mesh(o.data);bm.free()
        for f in o.data.polygons:f.use_smooth=True
        return self.sew(o)
    def torso(self):
        red=self.red
        self.bind=lambda x,y,z:(1,0,float(smooth(.983,1.081,y)))
        # Horizontal stations of the pressed pattern. The neck is an open
        # seam, not a closed cone. A small amount of ease collects at the
        # tucked waist, and the fronts of the overshirt fall below the tee.
        if red:
            rings=[(.959,.135,.102,.003),(.986,.129,.093,.004),
                (1.022,.121,.093,.004),(1.070,.116,.091,.005),(1.107,.109,.09,.005),
                (1.121,.115,.091,.004),(1.134,.133,.106,.007),(1.153,.141,.111,.007),
                (1.176,.138,.112,.006),(1.224,.153,.124,.008),
                (1.267,.158,.132,.009),(1.292,.161,.131,.008),
                (1.319,.163,.122,.004),(1.344,.165,.112,.002),
                (1.365,.174,.105,-.001),(1.386,.18,.101,-.003),
                (1.405,.175,.098,-.006),(1.423,.157,.095,-.008),
                (1.437,.135,.09,-.011),(1.45,.104,.083,-.012),
                (1.459,.075,.072,-.017),(1.462,.062,.065,-.014)]
        else:
            rings=[(.897,.212,.167,.007),(.902,.211,.167,.007),(.912,.211,.167,.007),
                (.956,.209,.163,.007),(.986,.201,.158,.008),(1.031,.193,.148,.008),
                (1.09,.177,.135,.009),(1.154,.176,.132,.011),
                (1.224,.182,.136,.013),(1.278,.191,.143,.014),
                (1.317,.196,.138,.014),(1.351,.199,.125,.014),
                (1.382,.205,.114,.011),(1.405,.193,.109,.008),
                (1.421,.171,.101,.008),(1.437,.145,.096,.008),
                (1.453,.121,.092,.007),(1.463,.098,.085,.005),
                (1.47,.083,.077,.005)]
        base=np.array(rings)
        def front(x,y,extra=0):
            w,d,z=(np.interp(y,base[:,0],base[:,k]) for k in range(1,4))
            return [x,y,extra+z+d*sqrt(max(.024,1-(x/w)**2))]
        if not red:
            def jersey(p,a,j):
                p[1]-=.036*max(0,cos(a))**2*smooth(1.388,1.452,p[1])
                return p
            lining=[[y,w-.019,d-.011,0,z] for y,w,d,z in rings[3:-3]]
            lining[:2]=[[.964,.196,.155,0,.009],[.976,.193,.154,0,.009]]
            lining+=[[1.449,.103,.085,0,.008],[1.455,.083,.077,0,.007],[1.459,.071,.072,0,.008]]
            self.ring(self.linen,'内搭 · 精梳棉圆领',lining,self.basic,36,1,.001,jersey)
            self.ring(self.linen,'圆领螺纹',[(y,w,d,0,.008) for y,w,d in [
                (1.442,.129,.094),(1.449,.121,.094),(1.458,.093,.087),
                (1.462,.076,.082),(1.461,.068,.071)]],self.basic,40,1,.001,jersey)
        # A clavicle inset continues the cut-off island neck into the V.
        # It belongs to the body, so it follows the saved skin tone.
        inset=paint('肩颈 · '+LABELS[self.key],'FFDFCD' if red else 'FFCEB1','skin',.61)
        chest=[(1.315,.099,.107,0,-.007),(1.333,.108,.106,0,-.007),
            (1.353,.108,.100,0,-.009),(1.38,.104,.092,0,-.009),
            (1.397,.094,.088,0,-.011),(1.418,.079,.08,0,-.016),
            (1.44,.072,.074,0,-.015),(1.461,.065,.064,0,-.015),(1.469,.058,.058,0,-.014),(1.485,.035,.033,0,-.014)] if red else [
            (1.348,.122,.104,0,.009),(1.37,.121,.095,0,.008),
            (1.391,.109,.082,0,.007),(1.403,.095,.077,0,.004),
            (1.417,.082,.07,0,.003),(1.438,.074,.073,0,.008),
            (1.457,.053,.059,0,.019),(1.469,.050,.055,0,.021),
            (1.479,.047,.048,0,.023),(1.491,.042,.036,0,.026),(1.501,.022,.027,0,.03)]
        def clavicle(p,a,j):
            x,y,z=p
            p[2]+=cos(a)*max(0,cos(a))*(.0027*exp(-((y-1.392-.17*abs(x))/.009)**2)*smooth(.003,.033,abs(x))-
                            .0025*exp(-(x/.012)**2-((y-1.39)/.012)**2))
            return p
        self.ring(self.linen,'锁骨与肩颈衔接',chest,inset,42,1,0.,clavicle)
        def opening(y):
            if red:
                return np.interp(y,[1.317,1.329,1.371,1.407,1.438,1.46],
                                    [0.,0.,.027,.047,.058,.062])
            return np.interp(y,[.897,.953,1.11,1.284,1.40,1.451],
                                [.074,.068,.051,.049,.059,.068])
        def panel_point(y,w,d,z,u,side):
            seam=np.arcsin(min(.93,opening(y)/w))
            a=seam+(pi-seam)*u
            # Small creases radiate from the placket and armscye. There is
            # no noise at buttonholes or at the centre-back seam.
            amplitude=max(0.,sin(pi*u))**.56
            crease=amplitude*(.00104*cos(15*a+6*y)+.00158*sin(11*a-5*y+side*.41))
            hem=exp(-((y-1.153)/.052)**2) if red else .34*smooth(1.16,.907,y)
            crease+=hem*amplitude*(.0051*cos(18*a+16*y)+.0034*sin(28*a-11*y))
            # Diagonal tension between shoulder and placket, and longer
            # channels over the hem. Keep both seams pressed flat.
            taper=sin(pi*u)**.56
            crease+=taper*(.00238*sin(18*a+8*y)+.00278*cos(13*a-5*y))*exp(-((y-1.203)/.189)**2)
            crease+=.00337*taper*sin(12*a+51*y+side)*exp(-((y-1.322)/.094)**2)
            if not red and y<1.054:
                shift=1+.05*float(smooth(1.047,.927,y))*sin(2*a)**2
                w*=shift;d*=shift
            back=max(0,-cos(a))
            z-=float(smooth(1.30,1.394,y))*(.014 if red else .016)*back
            q=.0042*amplitude*sin(a*3.7+.71*side)*float(smooth(1.24,.91,y))
            return np.array([side*sin(a)*(w+crease),y+q,z+cos(a)*(d+crease)])
        def neckline(side):
            # Interior roll, top surface and underside of the folded collar
            # share the same stations. The marked edge is part of the same
            # cloth and the piping follows it around the back of the neck.
            if red:
                guide=[
                    ((.044,1.409,.099),(.112,1.393,.103)),
                    ((.045,1.412,.097),(.112,1.395,.102)),
                    ((.055,1.44,.082),(.114,1.414,.095)),
                    ((.062,1.454,.05),(.117,1.426,.066)),
                    ((.063,1.478,.012),(.115,1.437,.009)),
                    ((.063,1.479,-.03),(.108,1.437,-.052)),
                    ((.045,1.481,-.062),(.083,1.437,-.097)),
                    ((.024,1.483,-.078),(.046,1.437,-.122)),
                    ((0,1.483,-.083),(0,1.437,-.129))]
            else:
                guide=[
                    ((.059,1.422,.112),(.129,1.384,.119)),
                    ((.06,1.425,.11),(.129,1.386,.117)),
                    ((.063,1.438,.098),(.123,1.411,.101)),
                    ((.065,1.455,.083),(.121,1.425,.086)),
                    ((.073,1.474,.035),(.129,1.442,.026)),
                    ((.073,1.477,-.009),(.124,1.439,-.017)),
                    ((.062,1.48,-.039),(.102,1.436,-.081)),
                    ((.032,1.483,-.056),(.06,1.436,-.108)),
                    ((0,1.483,-.06),(0,1.434,-.119))]
            surface=[]
            for i,(a,b) in enumerate(guide):
                inner=np.array(a);outer=np.array(b)
                row=[]
                for f in [0,.045,.24,.53,.79,.965,1.]:
                    x,y,z=inner*(1-f)+outer*f
                    roll=sin(pi*f)
                    row.append([side*x,y+.004*roll,z+.004*roll*cos(.39*i)])
                surface.append(row)
            uv=[(.115*k/6,j/(len(guide)-1)) for j in range(len(guide)) for k in range(7)]
            self.surfaces(self.linen,'垂肩翻领',surface,self.base,1,.0026,side>0,uv)
            # Give the folded leaf a continuous inner facing, closing
            # the opening from the sloping rear yoke to the collar roll.
            facing=[]
            for j,row in enumerate(surface):
                x,y,z=row[0]
                d=float(smooth(0.,4.,j))
                tuck=1.-float(smooth(0.,3.,j)) if not red else 0.
                facing.append([(x,y,z),(x*(.949+.064*tuck),y-.005,z*.963),
                    (x*(.933+.115*tuck),y-.017,z*.912),(x*(.894+.227*tuck),y-.047,z*.823)])
            self.surfaces(self.linen,'领座 · 内里',facing,self.base,1,.0013,side<0)
            outline=surface[0]+[q[-1] for q in surface[1:]]
            outline=np.array(outline)
            pts=[outline[0]]
            for i in range(1,len(outline)-1):
                pts.extend([.5*(outline[i-1]+outline[i]),
                     .125*outline[i-1]+.75*outline[i]+.125*outline[i+1]])
            pts.extend([.5*(outline[-2]+outline[-1]),outline[-1]])
            self.lineArt('折边缝线',pts,.00169,self.rim if red else self.line)
            if not red:return
            railA=[(.000,1.32),(.003,1.331),(.022,1.36),(.038,1.39),(.048,1.412),(.061,1.432)]
            railB=[(.009,1.32),(.023,1.334),(.055,1.354),(.085,1.375),(.10,1.386),(.08,1.416)]
            leaf=[]
            for i,(a,b) in enumerate(zip(railA,railB)):
                row=[]
                for u in np.linspace(0,1,9):
                    x=a[0]+(b[0]-a[0])*u
                    y=a[1]+(b[1]-a[1])*u
                    row.append(front(x*side,y,.0061+.004*sin(pi*u)))
                leaf.append(row)
            self.surfaces(self.linen,'浅驳领',leaf,self.base,1,.0022,side<0)
            self.lineArt('驳领压线',[r[-1] for r in leaf],.00135,self.line)
        for side in [-1,1]:
            sections=[[panel_point(y,w,d,z,k/36,side) for k in range(37)] for y,w,d,z in rings]
            self.surfaces(self.linen,'亚麻 · 前后片',sections,self.base,1,.0021,side<0,
                          [(i/36,(y-.865)/.612) for y,*_ in rings for i in range(37)])
            neckline(side)
            if not red:
                strip=[]
                for y in np.linspace(.899,1.41,30):
                    edge=opening(y)
                    strip.append([front(side*(edge+f*.0223),y,.0034+.0017*sin(f*pi)) for f in [0,.04,.25,.5,.95,1.]])
                self.surfaces(self.linen,'压折门襟',strip,self.base,1,.001,side<0,
                    [(i*.043/5,j/29) for j in range(30) for i in range(6)])
                self.lineArt('门襟车线',[r[-1] for r in strip],.00082,self.line)
                if side<0:
                    for y in [.941,1.017,1.093,1.169,1.245,1.321]:
                        self.oval('椰壳扣',front((opening(y)+.011)*side,y,.008),(.0059,.0059,.0023),self.button)
        if red:
            edge=[front(.011,y,.003) for y in np.linspace(.99,1.326,39)]
            self.surfaces(self.linen,'衬衫门襟',[[[-x,y,z],[0,y,z+.002],[x,y,z]] for x,y,z in edge],self.base,1,.0021)
            self.lineArt('门襟车线',edge,.00078,self.line)
            for y in [1.051,1.118,1.181,1.249,1.312]:
                self.oval('贝母白扣',front(0,y,.008),(.0057,.0057,.0024),self.button)
        # The patch is projected onto the curved chest at each stitch.
        u=.088 if red else .122
        y=1.323 if red else 1.339
        if red:
            for x in [-.0038,.0038]:
                self.oval('小草莓 · 果瓣',front(u+x,y,.0058),(.0085,.0125,.0035),self.berry,.41 if x<0 else -.41)
            for x,h in [(-.004,.0035),(.004,.002),(-.001,-.005)]:
                self.oval('果籽',front(u+x,y+h,.0092),(.00112,.00169,.00113),self.basic)
        else:
            for x,h in [(-.012,.002),(0,.007),(.012,0),(.002,-.008)]:
                self.oval('蓝莓绣花',front(u+x,y+h,.009),(.0089,.009,.0054),self.blue)
                self.oval('蓝莓高光',front(u+x-.002,y+h+.002,.0143),(.00158,.00154,.001),self.basic)
        for s in [-1,1]:
            self.oval('莓叶',front(u+s*.0059,y+(.012 if red else .017),.009),(.0044,.0077,.0021),self.green,-.99*s)
    def sleeves(self):
        # A swept sleeve changes from a circular cuff across the upper
        # arm to an almost vertical armscye at the shoulder seam. The
        # controls above and below the pivot take different joint weights.
        for s in [-1,1]:
            k=4 if s>0 else 10
            x,h,z=self.j[k]
            r=.055 if self.red else .066
            cuff=h-(.126 if self.red else .146)
            body=.143 if self.red else .163
            def weight(X,y,Z):
                # Carry the underarm with the humerus until the seam.
                cap=float(smooth(h-.065,h+.058,y))
                base=1.-cap*.783
                gather=1.-float(smooth(cuff+.028,h-.022,y))
                contact=float(smooth(abs(x)-.082,abs(x)+.02,abs(X)))
                return (k,1,base*max(gather,contact))
            self.bind=weight
            rows=[]
            for j,(t,w,d,dy,tip) in enumerate([
                (0,1,1,0,0),(.07,1,1,0,0),(.19,1.005,1,0,0),
                (.46,1,1.01,.008,.04),(.622,.982,1.04,.022,.083),
                (.797,.885,1.061,.041,.196),(.852,.757,1.047,.054,.336),
                (.90,.506,1.022,.066,.576),(.935,.251,.95,.076,.817),
                (.962,.042,.87,.078,1),(.97,0,.78,.074,1.215),(.951,0,.55,.058,1.84),(.91,0,.34,.054,2.77)
            ]):
                ring=[]
                for i in range(33):
                    a=i*tau/32
                    tilt=s*sin(a)
                    crease=(.00287*cos(5*a+j*.211)+.00282*sin(9*a-j*.46))*sin(t*pi)
                    X=x+(r*w+crease)*sin(a)+s*(body-abs(x))*tip
                    Y=cuff+(h-cuff-.014)*t+dy*tilt
                    Z=z+(r*1.261*d+crease)*cos(a)
                    ring.append([X,Y,Z])
                rows.append(ring)
            # Ink is carried in the grain direction across the joined
            # shoulder. Keep the same stripe pitch at the folded cuff.
            uv=[(.44*i/32,j/10) for j in range(len(rows)) for i in range(33)]
            self.surfaces(self.linen,'袖山 · 弧形装袖',rows,self.base,1,.0021,False,uv)
            self.bind=k
            for name,start,end,pad,m in [
               ('双折袖口',-.001,.027,.0041,self.base),
               ('细窄包边',-.001,.0024,.0048,self.rim if self.red else self.line)
            ]:
                rim=[]
                for f in [0,.06,.24,.84,.94,1.]:
                    scale=pad-.002*(abs(f-.5)*2)**12
                    rim.append([(x+(r+scale)*sin(tau*i/32),
                       cuff+start*(1-f)+end*f,
                       z+(r*1.261+scale)*cos(tau*i/32)) for i in range(33)])
                uv=[(.44*i/32,j/5) for j in range(len(rim)) for i in range(33)]
                self.surfaces(self.linen,name,rim,m,1,.0014,False,uv)

            self.bind=k
            self.ring(self.linen,'袖山底衬',[
                (cuff+.015,r*.92,r*1.127,x,z),
                (cuff+.076,r*.886,r*1.111,x,z),
                (h-.027,r*.885,r*1.04,x,z),
                (h+.006,r*.786,r*.902,x,z),
                (h+.018,r*.535,r*.65,x,z),
                (h+.019,.002,.002,x,z)],self.base,20,1)
    def high_waist(self):
        # Keep the existing animated leg envelope, but extend its last
        # pleat up to the natural waist for the tucked holiday blouse.
        self.cut='waist-'+self.key
        self.bind=lambda x,y,z:(1,0,float(smooth(1.004,1.082,y)))
        cloth=paint('海棠褶裙','DE5962','lining',.692)
        linen=paint('贝沙皮带','EBDCC6','surface',.52)
        rows=[]
        for f in [0,.05,.24,.55,.758,.92,.98,1]:
            ring=[]
            for i in range(85):
                a=tau*(i+(0,.028,-.19,.013,.129,.451,.134)[i%7])/84+.011*sin(3.)+.013
                # This first row is exactly the final animated skirt
                # row, in both position and skinning. Ease into the belt.
                fold=(.005-.004*f)*[-.95,-.27,.63,.68,.69,.61,-.854][i%7]
                w=.140-.033*f+.015*f*f+fold
                d=.110-.015*f+.007*f*f+fold
                ring.append([w*sin(a),.998+.134*f,.01+d*cos(a)])
            rows.append(ring)
        self.surfaces(self.pants,'高腰裙头 · 贴腰褶裥',rows,cloth,0)['pleat_rows']=8
        self.bind=1
        self.ring(self.pants,'象牙白窄腰带',[(y,w,d,0,.007) for y,w,d in [
            (1.088,.13,.111),(1.091,.134,.115),(1.095,.135,.115),
            (1.121,.133,.114),(1.126,.132,.112),(1.129,.123,.099),
            (1.126,.102,.076)]],linen,48,1,.0018)
        for s in [-1,1]:
            for a in [.662,1.579,2.589]:
                self.ring(self.pants,'裙头带袢',[(y,.007,.009,s*.134*sin(a),.008+.113*cos(a))
                 for y in [1.088,1.091,1.128,1.132]],cloth,10,1)
        loop=[]
        for i in range(33):
            a=i*pi/16
            loop.append([.0266*np.sign(cos(a))*abs(cos(a))**.52,
                1.109+.019*np.sign(sin(a))*abs(sin(a))**.49,.126])
        self.lineArt('黄铜搭扣',loop,.00216,self.gold)
        self.lineArt('穿针',[[.027,1.109,.126],[0,1.109,.127]],.00196,self.gold)

    def shorts(self,long=False):
        self.cut=('trousers-' if long else 'shorts-')+self.key
        fabric=paint('港湾丹宁','314F72','lining',.684) if long else self.denim
        seam=paint('丹宁压线','637487','thread',.7) if long else self.seam
        self.bind=0
        # One continuous crotch seam shared by both panels. The upper
        # halves wrap the hips, the lower tubes articulate independently.
        hem=.566 if self.red else .618
        rows=[(hem,.09,.113,0),(hem+.009,.091,.117,0),(hem+.039,.093,.121,0),
              (.69,.096,.126,0),(.741,.099,.133,0),(.767,.102,.137,0),
              (.787,.106,.14,.248),(.814,.105,.14,.614),(.856,.104,.147,.93),
              (.903,.102,.144,1),(.959,.092,.127,1),(.977,.086,.12,1)]
        for s in [-1,1]:
            k=7 if s>0 else 13
            knee=self.j[k+1,1]
            def weight(x,y,z):
                if y<.665:return (k,k+1,float(np.clip(.5+(y-knee)*8.38,0,1)))
                influence=float(smooth(.961,.748,y)*(.026+.974*smooth(.0,.071,abs(x))))
                return (k,0,influence if y>.744 else 1.)
            self.bind=weight
            x=self.j[k][0]
            panels=[]
            leg=[(.163,.058,.071,0),(.177,.061,.077,0),(.207,.063,.08,0),
               (.252,.066,.085,0),(.331,.073,.094,0),(.403,.077,.098,0),
               (knee-.059,.078,.104,0),(knee-.029,.079,.104,0),
               (knee,.081,.104,0),(knee+.032,.082,.109,0),
               (knee+.069,.086,.112,0)] if long else []
            pattern=leg+[(.608,.093,.121,0)]+rows[3:] if long else rows
            for j,(h,w,d,mix) in enumerate(pattern):
                arc=[]
                for i in range(33):
                    t=pi*i/32
                    hip_radius=(.882 if self.red else .97)*1.95*w
                    u=(1-mix)*(abs(x)+w*sin(2*t-.5*pi))+mix*hip_radius*sin(t)
                    z=d*((1-mix)*sin(2*t)+mix*cos(t))
                    if long:
                        z+=np.interp(h,[.16,.406,knee-.055,knee,knee+.06,.62],[-.019,-.027,-.016,-.009,.002,0])
                    z-=.012*mix*smooth(.81,.979,h)*cos(t)
                    if not i or i==32:
                        u=max(0.,abs(x)-w) if h<.75 else 0
                    pleat=.0022*cos(16*t+j*.438)*sin(t)
                    arc.append([s*(u+pleat*sin(t)),h,.005+z+pleat*cos(t)])
                panels.append(arc)
            self.surfaces(self.pants,'斜纹裤 · 前后连片',panels,fabric,1,.0017,s<0)
            self.lineArt('裤管外缝',[[row[16][0]+s*.001,row[16][1],row[16][2]] for row in panels[:-4]],.00112,seam)
            self.bind=k+1 if long else k
            if long:
                self.ring(self.pants,'翻折裤脚',[(h,.065,.081,x,-.014) for h in (.154,.158,.192,.197)],seam,26,1,.0019)
            else:
                self.ring(self.pants,'卷边',[(h,.095,.12,x,.006) for h in (hem-.001,hem+.003,hem+.026,hem+.029)],fabric,26,1,.0019)
            self.bind=0
            f=.915 if self.red else 1.
            self.lineArt('口袋嵌线',[[.125*s*f,.942,.096],[.156*s*f,.891,.094],[.18*s*f,.838,.072]],.00172,seam)
    def skirt(self):
        # Preserve the 19 x 85 order of the animated pattern. Each fold
        # has a lit outer pleat, a short turn and an inset return.
        self.cut='skirt-'+self.key
        self.bind=0
        cloth=paint('海棠褶裙','DE5962','lining',.692)
        end=.658 if self.red else .573
        rows=[]
        for k in range(19):
            u=k/18
            ring=[]
            for i in range(85):
                bend=[-.95,-.27,.63,.68,.69,.61,-.854][i%7]
                a=tau*(i+(0,.028,-.19,.013,.129,.451,.134)[i%7])/84+.011*sin(3*u)+.013*u
                fold=(.021-.016*u**3)*bend
                w=.239-.112*u+.013*u**2+fold
                d=.172-.079*u+.017*u**2+fold
                y=end+(.998-end)*u+.00265*(1-u)*cos(3*a)
                ring.append((w*sin(a),y,.01+d*cos(a)))
            rows.append(ring)
        self.surfaces(self.pants,'十二道褶 · 自适应裙身',rows,cloth,0)
        for j in range(2):
            thickness=.009 if j==0 else .006
            band=[]
            for dy in [0.,thickness]:
                ring=[]
                for i,(x,y,z) in enumerate(rows[0]):
                    ring.append([x*1.002,y+.017+j*.021+dy,z*1.002])
                band.append(ring)
            self.surfaces(self.pants,'奶白织带',band,self.basic,0)
    def belt(self):
        self.cut='belt-'+self.key
        self.bind=0
        w=.157 if self.red else .183
        band=paint('贝沙皮带','EBDCC6','surface',.52)
        self.ring(self.pants,'折边皮带',[(y,w+d,.135+d,0,.008) for y,d in [
            (.944,-.011),(.95,.002),(.953,.007),(.994,.003),(.999,.001),(1.,-.014),(.994,-.035),(.975,-.039)]],band,44,1,.001)
        for s in [-1,1]:
            x=s*w*.648
            self.lineArt('串带环',[(x,.95,.117),(x,.952,.124),(x,.996,.119),(x,.998,.11)],.0051,self.rim)
        loop=[]
        for i in range(33):
            a=i*pi/16
            loop.append([.0232*np.sign(cos(a))*abs(cos(a))**.422,
                .975+.0177*np.sign(sin(a))*abs(sin(a))**.422,.154])
        self.lineArt('黄铜搭扣',loop,.00243,self.gold)
        self.lineArt('穿针',[[.027,.975,.155],[0,.975,.155]],.00196,self.gold)
    def sneakers(self):
        self.cut='canvas-'+self.key
        for s in [-1,1]:
            k=9 if s>0 else 15
            x,h,z=self.j[k]
            self.bind=k
            edge=self.berry if self.red else self.blue
            def ring(label,rows,m):
                return self.ring(self.shoes,label,[(y,w,d,x,z+b) for y,w,d,b in rows],m,32,1,.0016)
            ring('平底橡胶',[(.007,.001,.001,.054),(.007,.051,.128,.061),(.011,.056,.135,.061),
                 (.023,.057,.136,.061),(.037,.057,.137,.061),(.043,.054,.131,.061)],self.sole)
            ring('海风低帮 · 鞋面',[(.031,.053,.131,.061),(.055,.056,.134,.061),
                 (.07,.054,.128,.056),(.078,.052,.11,.041),(.091,.049,.089,.019),
                 (.119,.045,.067,0),(.128,.044,.06,0),(.13,.041,.054,0),(.123,.032,.044,0)],self.foot)
            ring('护边条',[(h,.058,.138,.061) for h in [.026,.031,.033]],edge)
            ring('鞋口边',[(.116,.046,.066,.001),(.126,.046,.062,0),(.131,.042,.059,0)],edge)
            # Fit the laces on the instep rather than inside the vamp.
            # Successive crossings sit a millimetre above one another.
            def vamp(dx,u):
                h=np.interp(u,[0,1,2,3,4],[.128,.114,.101,.089,.078])
                v=np.interp(u,[0,1,2,3,4],[.06,.073,.088,.110,.145])
                return [x+dx,h+.003-.005*(dx/.028)**2,z+v+.005-.015*(dx/.028)**2]
            for i in [-1,1]:
                self.lineArt('撞色鞋襟',[vamp(i*.031,u) for u in np.linspace(0,4,12)],.0036,edge)
                for j in range(5):
                    self.oval('穿带孔',vamp(.024*i,j),(.0043,.0039,.0038),self.eyelet)
                for j in range(4):
                    thread=[]
                    for t in np.linspace(0,1,9):
                        u=j+t
                        px,py,pz=vamp(i*(.024-.048*t),u)
                        loft=(.0058+.0027*i)*sin(pi*t)
                        thread.append([px,py+loft,pz+.002+loft])
                    self.lineArt('交叉帆布鞋带',thread,.00246,self.lace)
            self.lineArt('鞋舌织标',[vamp(u,0) for u in np.linspace(-.017,.017,6)],.002,edge)
            for i in [-1,1]:
                self.lineArt('鞋侧线',[[x+.045*i,.081,z+.01],[x+.051*i,.065,z+.051],
                          [x+.056*i,.052,z+.085],[x+.052*i,.057,z+.106]],.0033,edge)
            self.bind=k-1
            ring('运动棉袜',[(.096,.042,.052,0),(.118,.043,.051,0),(.135,.041,.046,0),
                (.155,.039,.045,-.001),(.16,.038,.045,-.001),(.161,.034,.041,-.001)],self.basic)

def dress(col,key,cast,arm,face):
    if key not in ('red','blue'):return
    w=Workroom(col,key,cast,arm)
    w.torso();w.sleeves();w.sneakers()
    w.belt()
    if w.red:w.high_waist()
    w.skirt()
    w.shorts()
    w.shorts(long=True)
    # The pocket welts, buckles and side seams live in the embroidery
    # collection. Switch the entire cut together with those details.
    hidden={'belt-'+key,'trousers-'+key,'shorts-red' if w.red else 'skirt-blue'}
    # hide_render invalidates Blender’s recursive collection iterator.
    for obj in list(w.col.all_objects):
        if obj.get('cut') in hidden:obj.hide_render=True
