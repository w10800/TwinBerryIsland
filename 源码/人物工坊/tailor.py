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
        self.bind=lambda x,y,z:(1,0,max(0,min(1,(y-.939)*8.72)))
        # [height, front width, depth, seam ease]. Both halves meet at
        # the yoke. The blue overshirt opens on a complete jersey lining.
        if red:
            rings=[(.957,.137,.096,.002),(.985,.147,.102,.002),(.999,.146,.103,.001),
                (1.011,.158,.116,.002),(1.034,.157,.119,.001),
                (1.087,.142,.109,.003),(1.14,.145,.113,.003),(1.2,.165,.132,.005),
                (1.249,.173,.138,.006),(1.28,.178,.137,.006),(1.329,.181,.115,.002),
                (1.37,.197,.101,0),(1.397,.193,.094,0),(1.42,.164,.091,0),
                (1.435,.135,.085,0),(1.451,.097,.08,0),(1.456,.072,.074,0),(1.46,.045,.064,0)]
        else:
            rings=[(.922,.21,.163,.005),(.939,.209,.165,.006),(.965,.205,.16,.006),
                (1.013,.197,.16,.007),(1.08,.187,.151,.008),(1.17,.185,.146,.01),
                (1.24,.198,.159,.011),(1.27,.201,.159,.011),(1.31,.211,.148,.012),
                (1.357,.214,.134,.012),(1.384,.217,.12,.009),(1.405,.21,.113,.01),
                (1.429,.169,.106,.01),(1.451,.12,.099,.01),(1.466,.086,.094,.012),(1.468,.068,.079,.012)]
        base=np.array(rings)
        def front(x,y,extra=0):
            w,d,z=(np.interp(y,base[:,0],base[:,k]) for k in range(1,4))
            return [x,y,extra+z+d*sqrt(max(.024,1-(x/w)**2))]
        if not red:
            def jersey(p,a,j):
                p[1]-=.046*max(0,cos(a))**4*smooth(1.356,1.465,p[1])
                return p
            self.ring(self.linen,'内搭 · 精梳棉圆领',
              [[y,max(.052,w-.018),d-.0135,0,z] for y,w,d,z in rings[1:]],self.basic,36,1,.001,jersey)
        def point(y,w,d,z,u):
            seam=0 if red else min(.769,.0475/w)
            a=seam+(pi-seam)*u
            ease=sin(13*a+9*y)*.0019+sin(17*a-10*y)*.0011
            ease+=float(smooth(1.19,1.015,y))*.00271*cos(22*a+9*y)
            value=float(smooth(1.339,1.46,y))
            fall=max(0,cos(a))**4*value*(.047 if red else .014)
            z-=float(smooth(1.32,1.408,y))*(.025 if red else .018)*max(0,-cos(a))
            if not red and y<1.054:
                shift=1+.058*float(smooth(1.047,.927,y))*sin(2*a)**2
                w*=shift;d*=shift
            return np.array([sin(a)*(w+ease),y-fall+.0018*sin(3*a),z+cos(a)*(d+ease)])
        for side in [-1,1]:
            sections=[]
            for y,w,d,z in rings:
                sections.append([point(y,w,d,z,k/35)*[side,1,1] for k in range(36)])
            # UV follows the panel around to the centre-back. A narrowing
            # yoke keeps the woven stripes from swimming on the shoulder.
            self.surfaces(self.linen,'亚麻 · 前后片',sections,self.base,1,.0021,side<0,
                          [(i/35,(y-.865)/.612) for y,*_ in rings for i in range(36)])
            seam=[front(side*.009,y,.0057) for y,_,_,_ in rings[:11]] if red else [
              [row[0][0],row[0][1],row[0][2]+.002] for row in sections[:9]]
            self.lineArt('门襟车线',seam,.00116,self.line)
            if not red:
                for y in [.94,1.043,1.148,1.248,1.332]:
                    if side>0:self.oval('亚麻扣',front(.064,y,.004),(.005,.005,.0023),self.button)
            # Reverse lapels lie on the shoulder field and meet the neck
            # stand along the rear centre. Cut a notch for the folded leaf.
            rail1=[(.007,1.346),(.011,1.359),(.028,1.393),(.054,1.43),(.065,1.451)]
            rail2=[(.023,1.338),(.054,1.361),(.105,1.396),(.093,1.424),(.081,1.446)]
            if not red:
                rail1=[(.041,1.307),(.041,1.338),(.048,1.378),(.059,1.421),(.067,1.455)]
                rail2=[(.055,1.307),(.098,1.347),(.133,1.398),(.113,1.428),(.094,1.451)]
            leaf=[]
            for j,(a,b) in enumerate(zip(rail1,rail2)):
                leaf.append([front(side*(a[0]+(b[0]-a[0])*u/8),a[1]+(b[1]-a[1])*u/8,
                     .013+.0032*sin(pi*u/8)) for u in range(9)])
            self.surfaces(self.linen,'翻驳领',leaf,self.base,1,.0027,side<0)
            self.lineArt('翻领包边',[r[-1] for r in leaf],.00183,self.rim)
            collar=[]
            for j in range(15):
                a=pi*(.223+.777*j/14)
                h=1.45+.026*sin(a*.69)-.003*max(0,cos(a))
                x=side*(.071 if red else .079)*sin(a)
                t=.014 if not red else -.004
                z=t+(.101 if red else .112)*cos(a)
                edge=(.035 if red else .038)*(1.+.28*cos(a))
                collar.append([[x+edge*sin(a)*u*side,h-(.043+.011*cos(a))*u,z+edge*cos(a)*u] for u in [0,.18,.62,.96,1]])
            self.surfaces(self.linen,'领座与后领',collar,self.base,1,.002,side>0)
            self.lineArt('后领滚边',[r[0] for r in collar],.0015,self.rim)
        if red:
            edge=[front(.01,y,.0061) for y in np.linspace(.999,1.343,25)]
            self.surfaces(self.linen,'衬衫门襟',[[[-x,y,z],[0,y,z+.001],[x,y,z]] for x,y,z in edge],self.base,1,.0021)
            for y in [1.032,1.104,1.176,1.248,1.32]:
                self.oval('珍珠白扣',front(0,y,.0111),(.005,.005,.002),self.button)
        # Small fully modeled twin fruit patches, not text on a billboard.
        u=.102 if red else .125
        y=1.289
        if red:
            for x in [-.005,.005]:
                self.oval('小草莓 · 果瓣',front(u+x,y,.009),(.01,.015,.004),self.berry,.46 if x<0 else -.46)
            for x,h in [(-.005,.004),(.005,.002),(-.002,-.006)]:
                self.oval('果籽',front(u+x,y+h,.013),(.00116,.00188,.00113),self.basic)
        else:
            for x,h in [(-.013,.002),(0,.007),(.012,0),(.002,-.008)]:
                self.oval('蓝莓绣花',front(u+x,y+h,.01),(.009,.009,.0054),self.blue)
                self.oval('蓝莓高光',front(u+x-.002,y+h+.002,.015),(.0019,.0019,.001),self.basic)
        for s in [-1,1]:
            self.oval('莓叶',front(u+s*.006,y+.016,.013),(.0064,.01,.0029),self.green,-.91*s)
    def sleeves(self):
        for s in [-1,1]:
            k=4 if s>0 else 10
            x,h,z=self.j[k]
            self.bind=lambda X,y,Z:(k,1,max(0,min(1,(h+.061-y)*6.3+(abs(X)-abs(x))*.56)))
            r=.060 if self.red else .068
            rings=[(-.183,1),(-.178,1),(-.151,1.024),(-.125,.993),
                   (-.096,.974),(-.053,1.058),(-.024,1.06),(.006,1.051),(.029,.922),
                   (.037,.74),(.043,.46),(.044,.04)]
            def fold(p,a,j):
                p[0]+=.00264*sin(7*a+j*.27)*sin(a)
                p[1]+=.00246*cos(a*3)-.013*s*sin(a)*j/11
                p[2]+=.0023*sin(7*a+j*.27)*cos(a)
                return p
            self.ring(self.linen,'短袖 · 袖山',[(h+y,r*f,r*f*1.123,x-s*.054*max(0,y/.057),z) for y,f in rings],self.base,28,1,.0022,fold)
            self.bind=k
            for name,offset,width,m in [('翻折袖口',-.185,.031,self.base),('细窄包边',-.184,.004,self.rim)]:
                a=r+.004+(.002 if m==self.rim else 0)
                self.ring(self.linen,name,[(h+offset+dy,a,a*1.14,x,z) for dy in (0,width*.53,width)],m,28,1,.0016)
    def shorts(self,long=False):
        self.cut=('trousers-' if long else 'shorts-')+self.key
        fabric=paint('港湾丹宁','314F72','lining',.684) if long else self.denim
        seam=paint('丹宁压线','637487','thread',.7) if long else self.seam
        self.bind=0
        # One continuous crotch seam shared by both panels. The upper
        # halves wrap the hips, the lower tubes articulate independently.
        rows=[(.55,.09,.113,0),(.56,.091,.117,0),(.604,.093,.121,0),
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
            pattern=leg+rows[2:] if long else rows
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
                self.ring(self.pants,'卷边',[(h,.095,.12,x,.006) for h in (.549,.553,.576,.579)],fabric,26,1,.0019)
            self.bind=0
            f=.915 if self.red else 1.
            self.lineArt('口袋嵌线',[[.125*s*f,.942,.096],[.156*s*f,.891,.094],[.18*s*f,.838,.072]],.00172,seam)
    def skirt(self):
        # Preserve the 19 x 85 order of the animated pattern. Each fold
        # has a lit outer pleat, a short turn and an inset return.
        self.cut='skirt-'+self.key
        self.bind=0
        cloth=paint('海棠褶裙','DE5962','lining',.692)
        end=.61 if self.red else .573
        rows=[]
        for k in range(19):
            u=k/18
            ring=[]
            for i in range(85):
                bend=[-.77,.51,.68,.727,.78,.68,-.962][i%7]
                a=i*tau/84+.011*sin(3*u)+.013*u
                fold=(.012-.011*u**3)*bend
                w=.225-.074*u-.018*u**6+fold
                d=.159-.032*u-.024*u**5+fold
                y=end+(.998-end)*u+.00265*(1-u)*cos(3*a)
                ring.append((w*sin(a),y,.01+d*cos(a)))
            rows.append(ring)
        self.surfaces(self.pants,'十二道褶 · 自适应裙身',rows,cloth,0)
        for j in range(2):
            thickness=.008 if j==0 else .005
            band=[]
            for dy in [0.,thickness]:
                ring=[]
                for i,(x,y,z) in enumerate(rows[0]):
                    ring.append([x*1.002,y+.014+j*.019+dy,z*1.002])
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
            for j in range(5):
                d=.04+j*.0166
                y=.124-.009*j
                self.lineArt('帆布鞋带',[[x-.031,y-.014,z+d],[x-.017,y-.003,z+d+.003],[x,y,z+d+.005],
                                          [x+.019,y-.006,z+d+.009],[x+.031,y-.014,z+d+.011]],.0029,self.basic)
            for i in [-1,1]:
                self.lineArt('鞋侧线',[[x+.045*i,.081,z+.01],[x+.051*i,.065,z+.051],
                          [x+.056*i,.052,z+.085],[x+.052*i,.057,z+.106]],.0033,edge)
            self.bind=k-1
            ring('运动棉袜',[(.096,.042,.052,0),(.118,.043,.051,0),(.135,.041,.046,0),
                (.155,.039,.045,-.001),(.16,.038,.045,-.001),(.161,.034,.041,-.001)],self.basic)

def dress(col,key,cast,arm,face):
    if key not in ('red','blue'):return
    w=Workroom(col,key,cast,arm)
    w.torso();w.sleeves();w.belt();w.sneakers()
    initial=set(w.pants.objects)
    w.skirt()
    if not w.red:
        for o in set(w.pants.objects)-initial:o.hide_render=True
    initial=set(w.pants.objects)
    w.shorts()
    if w.red:
        for o in set(w.pants.objects)-initial:o.hide_render=True
    initial=set(w.pants.objects)
    w.shorts(long=True)
    for o in set(w.pants.objects)-initial:o.hide_render=True
