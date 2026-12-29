"""双莓岛 / 潮汐商场甜点工坊. Parametric edit meshes -> a Blender 4.5 LTS master.
No renderer is started. All recipe dimensions are millimetres, Y up on the island.
"""
from pathlib import Path
import os, sys, math
from math import sin,cos,pi,tau,sqrt,hypot
from random import Random
for name in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS','BLIS_NUM_THREADS'):
    os.environ[name]='1'
import bpy, numpy as np
from mathutils import Vector
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
import pack
V=Vector
rng=Random(335)
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
def color(c):
    if isinstance(c,str):return V(tuple(bytes.fromhex(c)))
    return V(c)
def mix(a,b,t):return color(a).lerp(color(b),max(0,min(t,1)))
def tint(c,s):return color(c)*s
def coords(x):return (x[0]*.001,-x[2]*.001,x[1]*.001)
def basis(a):return X*cos(a)+Z*sin(a)
def axes(direction):
    up=V(direction).normalized()
    seed=Z if abs(up.z)<.87 else X
    u=up.cross(seed).normalized()
    return u,up,u.cross(up)
def rotate(frame,point):
    return sum((a*b for a,b in zip(frame,point)),V())
def section(name):
    global col
    col=bpy.data.collections.new(name)
    scene.children.link(col)
def glazes():
    # Tileable 96 mm pore field with two scales of bread-cell hollows. Linear
    # packed normal / crest and roughness channels, *not* sRGB material color.
    n=128
    ran=np.random.default_rng(936)
    y,x=np.indices((n,n))
    h=ran.uniform(-.055,.055,(n,n))
    for _ in range(250):
        i,j=ran.integers(0,n,2)
        r=ran.uniform(.48,2.1)
        dx=(x-i+n/2)%n-n/2
        dy=(y-j+n/2)%n-n/2
        d=(dx*dx+dy*dy*ran.uniform(.6,2.1))/r**2
        h+=.14*np.exp(-1.52*(d-1.4)**2)-.76*np.exp(-1.42*d)
    def delta(k):return (np.roll(h,1,k)-np.roll(h,-1,k))*.74
    normal=np.stack([delta(1),delta(0),np.ones_like(h)],-1)
    normal/=np.linalg.norm(normal,axis=-1)[...,None]
    def image(name,abc):
        img=bpy.data.images.new(name,n,n,alpha=False)
        img.colorspace_settings.name='Non-Color'
        pixels=np.ones((n,n,4),dtype=np.float32)
        pixels[:,:,:3]=abc.clip(0,1)
        img.pixels.foreach_set(pixels.ravel())
        img.pack()
        return img
    nm=image('烘焙气孔 · 切线法线',normal*.5+.5)
    rm=image('烘焙气孔 · 明暗与粗糙度',np.stack([.936+.65*h,.9-.22*h,.96+.49*h],-1))
    specs=[
        ('porcelain','海盐瓷 · 施釉与描边',.235,.025,.022),
        ('cutlery','香槟金餐具 · 镜面拉丝',.211,.90,.016),
        ('crumb','杏仁海绵 · 烘焙气孔',.88,0,.79),
        ('chantilly','香草奶油 · 打发与挤花',.596,0,.099),
        ('fruit','鲜果与淋面 · 果胶',.335,0,.108),
        ('board','木作 · 烟熏胡桃木',.52,0,.126)]
    for k,name,rough,metal,normal_scale in specs:
        m=bpy.data.materials.new(name)
        m['finish']=k
        m.diffuse_color=(1.,1.,1.,1.)
        m['roughness']=rough
        m['metalness']=metal
        m['relief']=normal_scale
        m.use_nodes=True
        ns=m.node_tree.nodes;join=m.node_tree.links.new
        shader=ns.get('Principled BSDF')
        shader.location=(0,80)
        shader.inputs['Metallic'].default_value=metal
        shader.inputs['Roughness'].default_value=rough
        def node(typ,p):
            t=ns.new(typ)
            t.location=p
            return t
        dye=node('ShaderNodeVertexColor',(-940,660))
        dye.layer_name='釉彩'
        join(dye.outputs[0],shader.inputs['Base Color'])
        bump=node('ShaderNodeTexImage',(-970,-480));bump.image=nm
        norm=node('ShaderNodeNormalMap',(-470,-450))
        norm.inputs['Strength'].default_value=normal_scale
        join(bump.outputs[0],norm.inputs['Color'])
        join(norm.outputs[0],shader.inputs['Normal'])
        mask=node('ShaderNodeTexImage',(-970,51));mask.image=rm
        chan=node('ShaderNodeSeparateColor',(-540,50))
        join(mask.outputs[0],chan.inputs[0])
        mul=node('ShaderNodeMath',(-300,30));mul.operation='MULTIPLY'
        mul.inputs[1].default_value=rough
        join(chan.outputs[1],mul.inputs[0]);join(mul.outputs[0],shader.inputs['Roughness'])
        finishes[k]=m

class Part:
    """Closed swept sections with point poles, welded seams and loop UVs."""
    def __init__(self,name,kind,tag):
        self.name,self.kind,self.tag=name,kind,tag
        self.vertices=[];self.colors=[];self.polys=[];self.tex=[]
    def loft(self,n,rows,at):
        if low:
            # Follow the *same* actual profile at shelf distance. Do not
            # replace the cut fruit or twist with coloured discs.
            sample={
                'platter':(20,[0,3,4,7,9,11,13,15,18]),'score':(18,[*range(0,92,3),92]),
                'lamination':(14,[*range(0,111,3),111]),
                'calyx':(3,[0,3,7]),'leaf':(5,[0,2,5,7]),'stem':(4,[0,2,4]),
                'saucer':(24,[0,4,12,14,15,16,18,21,25]),
                'section':(9,[0,3,5,7,9]),'piping':(12,[0,2,4,6,9]),
                'frosting':(20,[0,3,5,7,9,11]),'filling':(19,[0,3,6,11]),
                'bilberry':(7,[0,2,3,5,7,10]),'strawberry':(10,[0,3,6,8,10,11]),
                'spiral':(9,[*range(0,126,4),127]),'icing':(4,[*range(0,36,4),36]),
                'drip':(4,[0,4,9,14]),'chocolate':(5,[0,3,7,11,14]),'almonds':(5,[0,2,4])}
            if self.tag=='utensil':
                sample[self.tag]=(8,[0,3,5,7,9,11]) if n==22 else (5,list(range(0,rows-1,2))+[rows-1])
            elif self.tag=='filling' and rows>30:
                sample[self.tag]=(5,[*range(0,126,4),127])
            n,keep=sample.get(self.tag,(18,[0,3,5,rows-5,rows-1]))
            f=at
            at=lambda a,j:f(a,keep[j])
            rows=len(keep)
        strips=[];v0=len(self.vertices);f0=len(self.polys)
        for j in range(rows):
            strip=[]
            for i in range(n):
                point,c=at(tau*i/n,j)
                if i==1 and (point-self.vertices[strip[0]]).length<1e-6:break
                strip.append(len(self.vertices))
                self.vertices.append(point)
                self.colors.append(color(c))
            strips.append(strip)
        assert len(strips[0])==len(strips[-1])==1,self.name
        def xyz(j,i):return self.vertices[strips[j][i%len(strips[j])]]
        perimeter=max(sum((xyz(j,i)-xyz(j,i+1)).length for i in range(n)) for j in range(rows))
        U=max(1,round(perimeter/96))
        V=[0.]
        for j in range(1,rows):
            V.append(V[-1]+max(.003,sum((xyz(j,i)-xyz(j-1,i)).length for i in range(n))/n/96))
            for i in range(n):
                indices=[];uv=[]
                for a,b in [(j-1,i),(j,i),(j,i+1),(j-1,i+1)]:
                    width=len(strips[a])
                    p=strips[a][b%width]
                    if p in indices: continue
                    indices.append(p)
                    uv.append((U*(i+.5 if width==1 else b)/n,V[a]))
                self.polys.append(indices);self.tex.append(uv)
        # Explicit outward orientation for tilted leaves, hollow handles and caps.
        volume=0.
        origin=self.vertices[v0]
        for poly in self.polys[f0:]:
            a,b=[self.vertices[k]-origin for k in poly[:2]]
            for k in poly[2:]:
                c=self.vertices[k]-origin
                volume+=a.dot(b.cross(c));b=c
        assert abs(volume)>.001,(self.name,volume)
        if volume<0:
            for p,t in zip(self.polys[f0:],self.tex[f0:]):
                p.reverse();t.reverse()
        return self
    def commit(self):
        data=bpy.data.meshes.new(self.name)
        data.from_pydata([coords(p) for p in self.vertices],[],self.polys)
        data.update()
        data.polygons.foreach_set('use_smooth',np.ones(len(data.polygons),dtype=bool))
        uv=data.uv_layers.new(name='实物尺度')
        uv.data.foreach_set('uv',np.array([p for face in self.tex for p in face],dtype=np.float32).ravel())
        ink=data.color_attributes.new(name='釉彩',type='BYTE_COLOR',domain='POINT')
        rgba=np.ones((len(self.colors),4),dtype=np.float32)
        rgba[:,:3]=np.array(self.colors).clip(0,255)/255.
        ink.data.foreach_set('color_srgb',rgba.ravel())
        data.materials.append(finishes[self.kind])
        obj=bpy.data.objects.new(self.name,data)
        obj.parent=root
        obj['part']=self.tag
        col.objects.link(obj)
        return obj

def crockery(radius,alt,small):
    section('盘沿 · 圈足 · 器皿')
    c='eff4ed' if not alt else 'f2e8de'
    rim=('327a80','3e5c71','7691a5','904b58')[int(alt)+2*int(small)]
    gold='daac62'
    # Flat 16 mm landing, raised lip, unglazed ring foot. Darker inner
    # shoulder catches the pastry contact shadow without a separate alpha quad.
    profile=[(0,6,'b7b6a6'),(.49,5,'c6bbac'),(.512,4,'c9c2b0'),(.517,.9,'b9ad97'),
        (.523,0,'d6c7ab'),(.552,0,'d0c2ad'),(.561,4,'dacebc'),(.59,6,c),
        (.77,9,c),(.92,16,c),(.977,22,rim),(.994,25,rim),(1,28,gold),(.995,30,gold),
        (.986,31,c),(.968,30,c),(.946,27,rim),(.932,26,rim),(.923,25.1,c),(.9,23,c),
        (.82,17.7,c),(.77,16,c),(.71,16,c),(.633,16,tint(c,.79)),(.55,16,tint(c,.64)),(0,16,tint(c,.58))]
    def shell(a,j):
        r,y,t=profile[j]
        # The two enamel transitions flank the narrow ink band. Keeping
        # both matters more than retaining every underside foot loop.
        if low and j==16:r,y,t=.939,26.5,rim
        if low and j==12:r,y,t=1,28.4,gold
        if low and j==15:r,y,t=.968,29.5,c
        if low and j==18:r,y,t=.913,24.6,c
        wave=sin((12 if small else 18)*a+(.18 if alt else 0))
        if low:wave*=.79
        s=max(0,(r-.78)/.22)
        reach=radius*(r-s*(1-wave)*(.013 if alt else .0065))
        return (basis(a)*reach+Y*(y+s*wave*.94),tint(t,1+(.037*wave*s)))
    Part('贝棱浅盘 · 口沿双色嵌线','porcelain','saucer').loft(72 if not small else 60,len(profile),shell).commit()
    # A spade-shaped bowl with a turned edge, handle lying on the uphill
    # side of the rolled rim. Local thickness follows the spoon curvature.
    short=.82 if small else 1.
    cx=radius*.742
    sx=-1 if alt else 1
    gold='e6bd82' if not alt else 'd7ddde'
    def spoonseat(x,z):
        r=hypot(cx+x*short,z*short)/radius
        return 16+max(0,r-.771)**1.47*128
    def offset(x,z,y):
        return V((sx*(cx+short*x),y,short*z))
    # The back of the spoon touches the glaze at the centre of its bowl.
    p=Part('香槟金 · 甜点勺' if not small else '银灰 · 三齿糕点叉','cutlery','utensil')
    if not small:
        lip=[(0,0),(.32,.6),(.59,2.2),(.82,5),(.972,9.2),(1,10.5),
             (.997,11.6),(.964,11.9),(.891,9.9),(.74,6.4),(.45,3.5),(0,2.15)]
        def bowl(a,j):
            r,y=lip[j]
            x=r*cos(a)*23*(1-.22*sin(a))
            z=-46+38*r*sin(a)
            return offset(x,z,spoonseat(0,-46)+y+.046*x+(.24 if alt else .31)),tint(gold,.86+.12*r)
        p.loft(22,len(lip),bowl)
    else:
        for i in [-1,0,1]:
            teeth=[(-89,0),(-87,1.8),(-80,2.2),(-60,2.8),(-48,3.45),(-39,4.7),(-36,0)]
            def prong(a,j):
                z,r=teeth[j]
                x=i*(8.2+.011*(-z-36))+r*cos(a)
                return offset(x,z,spoonseat(2,-59)+2.66+.004*(z+59)**2+r*.31*sin(a)),gold
            p.loft(7,len(teeth),prong)
    profile=[(-44,0,23),(-43,11,22),(-39,13.6,21),(-33,11,22),(-25,8,24)] if small else [(-14,0,25),(-12,5.3,25)]
    profile.extend([(-10,6.6,26),(-3,6,26.7),(14,5.2,24),(36,6.4,22),(65,8.4,22.6),(87,11,24.3),
        (105,12.6,28.1),(116,10,31.3),(121,6,32.6),(123,0,33)])
    def stem(a,j):
        z,w,y=profile[j]
        if z>0:
            lift=(2.71 if not alt else 2.41) if small else (2.32 if not alt else 2.31)
            y-=min(1,z/87)*lift
        return offset(w*cos(a),z,y+(1.85 if w else 0)*sin(a)),tint(gold,.94+.045*cos(a))
    p.loft(10,len(profile),stem).commit()

def sponge(name,cx,r,low,high,base,kind,tag,alt,wave=1.,drip=0):
    # Slightly rounded lower edge / baked rim. Shared low-frequency
    # undulations keep adjacent ribbons in contact as they travel around.
    body=kind=='crumb'
    n=56 if not drip else 84
    edge=min(2.5,(high-low)*.22)
    layers=[(0,0,.73),(.89,0,.82),(.977,0,.89),(.995,edge*.34,.95),(1,edge,1),
        (1.003,(high-low)*.52,1.025),(1,high-low-edge,1),(.997,high-low-.55*edge,1.02),
        (.982,high-low-.12*edge,.975),(.958,high-low,1.),(.795,high-low,1.),(.56,high-low,.92),(0,high-low,.78)]
    if not body:layers=layers[:5]+layers[6:]
    def point(a,j):
        f,y,shade=layers[j]
        t=y/(high-low)
        f_shape=(abs(cos(a))**3+abs(sin(a))**3)**(-1/3) if alt else 1
        radius=f*(r*f_shape+wave*(.67*sin(5*a+low*.042)+.44*cos(7*a+low*.034)+.31*sin(13*a-low*.027)))
        x=cx+radius*cos(a);z=radius*sin(a)
        ripple=min(1,(low+y-16)*.077)*(.79*cos(4*a+.008*(low+y))+.57*sin(7*a+.011*(low+y)))*min(1,f*2.5)
        if drip:
            ripple-=drip*(.48+.52*sin(3*a))*(.5+.5*sin(8*a+sin(5*a)))**3*(1-t)**1.8*f
        if body:shade*=.982+.017*sin(a*33)+.014*cos(23*a+y*.3)
        return V((x,low+y+ripple,z)),tint(base,shade)
    Part(name,kind,tag).loft(n,len(layers),point).commit()
def fraisier(cx):
    section('莓果剖面 · 果肉 · 髓')
    flesh=Part('草莓半果 · 切面与白髓','fruit','section')
    for i in range(13):
        angle=pi*.5+i*tau/13+.014*cos(12*i+1.7)
        w,h=28+rng.uniform(-2,2),34+rng.uniform(-3.5,2.1)
        centre=V((cx,118+1.71*sin(2.67*i),0))
        n=basis(angle);t=basis(angle+pi*.5)
        skew=rng.uniform(-.15,.15)
        bands=[(0,-16,'a72026'),(.81,-9,'9c101b'),(.96,-1,'af1c22'),(1,1.6,'d6242c'),
            (.947,3.25,'de2638'),(.832,3.46,'fe5547'),(.632,3.38,'ffa080'),(.448,3.54,'ff7b6d'),
            (.29,3.47,'ffc099'),(0,3.35,'ffedbf')]
        def cut(a,j):
            r,d,c=bands[j]
            x=r*cos(a)*w*(1-(.31+.091*cos(i*2.5))*r*sin(a))
            y=r*h*(sin(a)-.117*cos(2*a)) if r else 0
            x*=1+.052*sin(3*a+1.938*i)
            y*=1+.031*cos(4*a-.33*i)
            x+=skew*y
            if j>=7:
                x*=.676+.12*sin(a+.18*i)
                y*=1.01+.089*cos(a+i)
                y-=2.3*r
            if j==8:
                y+=4.1*r*sin(7*a+2.37*i)
                x+=2.37*r*cos(3*a)
            if 5<=j<=7:
                strand=.5+.5*cos(9*a+i*.626+.23*sin(3*a+j))
                c=mix(c,'ffe3b7',strand**2*(.74 if j==6 else .51))
                if j==5:c=mix(c,'b51623',.69*(1-strand)**2)
            dist=math.sqrt(145.8**2-x*x)+d
            tone=(.92+.091*cos(9*a+.61*i)) if 4<=j<=7 else 1
            if low:
                # Avoid undersampling nine spokes on a nine-sided ring.
                # Integrate adjacent pairs into wider pulp veins, with a
                # small rosy centre rather than interpolating a white pole.
                stripe=.5+.5*cos(4*a+.61*i+.21*sin(a*3+j))
                if j==5:c=mix('df3f3a','ff9976',stripe)
                if j==7:c=mix('ff8568','ffcf98',stripe)
                if j==9:c='ffd9a8'
                tone=.978+.028*cos(4*a+.27*i) if j!=9 else 1
            return centre+n*dist+t*x+Y*y,tint(c,tone)
        flesh.loft(18,len(bands),cut)
    flesh.commit()

def piping(x,y,z,w,h,angle,fold,alt):
    # Seven-lobed star tip twists and leans towards the hand's exit.
    profile=[(0,0),(.79,.025),(.964,.104),(.988,.225),(.94,.411),(.749,.612),
        (.501,.775),(.232,.895),(.089,.966),(0,1)]
    def cream(a,j):
        r,t=profile[j]
        s=.21*cos(a*fold+.14*sin(a*2))-.03*cos(a*fold*2)
        if low:
            # Surface anchors at the real cake/cream seam; preserve the
            # bulge as the rosette turns, with only three star sections.
            if j==2:r,t=.978,.085
            if j==4:r,t=.943,.453
            if j==6:r,t=.518,.775
            s=.182*cos(a*6+.12*sin(2*a))
        rho=r*w*(1+s)
        theta=a+angle+1.11*t
        lean=w*(.17*t+.36*t**3)
        p=V((x,y+t*h,z))+basis(theta)*rho+basis(angle)*lean
        p.y+=r*w*.062*sin(theta-angle)
        col=mix('e9c9ab' if not alt else 'd6b0bb','fff9ed' if not alt else 'ffeaef',.21+t*1.57+s*.68)
        return p,tint(col,.969+s*.121)
    return Part('漩纹星嘴 · 收尖','chantilly','piping').loft(4*fold,len(profile),cream).commit()

def leafy(p,direction,length,width,turn,c,tag='leaf',curl=1):
    n=V(direction).normalized(); u,_,v=axes(n)
    side=(u*cos(turn)+v*sin(turn)).normalized()
    top=n.cross(side).normalized()
    def pt(a,j):
        t=j/7
        f=0 if j==0 or j==7 else sin(pi*t)**.745
        w=width*f*cos(a)*(1+.13*sin(23*t))
        # A folded section, a bright midrib and a slightly torn raised edge.
        d=(.086*length*curl*sin(4.31*t) +.19*abs(w)+.076*width*f*sin(a))
        pigment=mix(c,'c3ce6e',.29*t+.42*(1-abs(cos(a)))**4)
        return p+n*(length*t)+side*(w+width*.19*t*t)+top*d,pigment
    Part('莓萼' if tag=='calyx' else '薄荷 · 折叶和中脉','chantilly',tag).loft(8,8,pt).commit()

def strawberry(base,r,h,angle,tilt,seed):
    rand=Random(seed)
    ax=axes((basis(angle)*sin(tilt)+Y*cos(tilt)))
    form=[(0,0,'ffaf73'),(.27,.053,'fc7047'),(.435,.122,'f74028'),
          (.611,.231,'ef3727'),(.81,.379,'df1b20'),(.943,.524,'db151a'),
          (1,.661,'df1a1a'),(.962,.781,'e82024'),(.826,.9,'e72921'),(.56,.98,'d02c16'),
          (.323,1,'ac2214'),(0,.965,'882115')]
    def spot(a,j):
        u,t,c=form[j]
        u*=1+.046*cos(a*3+.91*t)+.023*sin(a*5+2*t)
        return base+rotate(ax,(r*(u*cos(a)+.071*t*t),t*h,.956*r*u*sin(a))),tint(c,1-.05*sin(5*a+.77*j)+.02*cos(8*a))
    Part('红颜 · 肩线与萼窝','fruit','strawberry').loft(24,len(form),spot).commit()
    pits=Part('红颜 · 籽粒与着生点','fruit','seeds')
    for j,num in [(2,5),(3,7),(4,9),(5,10),(6,11),(7,10),(8,8)]:
        for i in range(num):
            a=tau*(i+.34*j+rand.uniform(-.1,.1))/num
            p=spot(a,j)[0]
            dy=(spot(a,j+1)[0]-spot(a,j-1)[0]).normalized()
            side=(spot(a+.08,j)[0]-spot(a-.08,j)[0]).normalized()
            n=dy.cross(side).normalized()
            size=rand.uniform(.88,1.14)*r/43
            # A fine carmine socket, pale ochre achene and dark basal cap.
            def pit(t,k):
                w,d,c=[(0,-2,'861315'),(1.43,-.52,'8c1516'),(1.3,.22,'a11715'),
                   (.78,.54,'f6b453'),(0,1.2,'ffdb79')][k]
                return p+(side*(w*cos(t)*1.46)+dy*(w*sin(t)*2.13)+n*d)*size,c
            if not low:pits.loft(5,5,pit)
    if not low:pits.commit()
    centre=spot(0,len(form)-1)[0]
    for i in range(7):
        a=tau*i/7
        d=rotate(ax,(cos(a),.04+rand.uniform(-.19,.25),sin(a)))
        leafy(centre,d,r*rand.uniform(.74,1.24),r*.27,rand.uniform(-.18,.18),'2e682b','calyx',-.87 if i%2 else 1.)
    def tip(t,j):
        rr,s=[(0,-4),(4,-3),(3,8),(2.5,15),(0,16)][j]
        return centre+rotate(ax,(rr*cos(t)+2*sin(s/16),s,rr*sin(t))),'799536'
    Part('短果梗','chantilly','stem').loft(6,5,tip).commit()

def blue(c,r,a):
    ax=axes(Y+.633*basis(a))
    profile=[(0,-.94,'292340'),(.56,-.784,'30294f'),(.91,-.455,'364374'),(1,.03,'414e83'),
        (.935,.47,'667bb4'),(.747,.71,'8493bb'),(.53,.827,'6c7bb0'),(.45,.83,'37548c'),
        (.322,.896,'414672'),(.176,.74,'182147'),(0,.621,'262644')]
    def pt(t,j):
        w,h,ink=profile[j]
        if j==8:
            w*=1+.231*cos(5*t)
            h+=.044*cos(5*t)
        q=1+.023*sin(4*t+a*.2)
        return c+rotate(ax,(r*w*cos(t)*q,r*h,r*w*sin(t))),tint(ink,.966+.088*sin(t*3+a)+.043*cos(6*t+j*2+a))
    Part('蓝莓 · 果粉与五星花冠','fruit','bilberry').loft(15,len(profile),pt).commit()

def cake(alt):
    cx=14 if alt else -14
    crockery(237.8,alt,False)
    section('海绵 · 夹馅 · 淋面')
    layers=[
        (147,16,22,'b76d36','手刷底浆','crumb','sponge',0),
        (146.5,21,70,'eab15d','杏仁海绵 · 底','crumb','sponge',0),
        (148,68.4,82.6,'be152b','红莓果泥','fruit','filling',0),
        (146,81,158.2,'fff2de','香草巴伐露','chantilly','custard',0),
        (148.8,156.6,167.6,'bb1934','果粒凝冻','fruit','filling',0),
        (147.4,166.4,211.4,'efbe75','杏仁海绵 · 上','crumb','sponge',0),
        (149.6,209,233,'fff0d6','奶盖 · 挂边','chantilly','frosting',8.6)]
    if alt:
        layers=[
            (141,16,54,'7b3924','可可榛果脆底','crumb','sponge',0),
            (142,52,71,'592438','黑巧克力甘纳许','fruit','filling',0),
            (141,69,99,'e6ac76','杏仁薄胚','crumb','sponge',0),
            (143,97,143,'d89aaf','覆盆子慕斯','chantilly','custard',0),
            (142,141,158,'7a1d50','蓝莓果酱','fruit','filling',0),
            (141,156,188,'a7513a','可可戚风','crumb','sponge',0),
            (143,186,220,'f8ddca','奶油冻','chantilly','custard',0),
            (144,217,232,'852345','梅子淋面','fruit','frosting',21)]
    for r,a,b,c,name,k,tag,d in layers:
        sponge(name,cx,r,a,b,c,k,tag,alt,.93,d)
    if not alt:fraisier(cx)
    section('奶油花 · 星形挤嘴')
    n=11 if not alt else 8
    for i in range(n):
        a=tau*(i+.23)/n
        radius=(116+2.2*sin(5*a)) if not alt else 109+10.6*sin(2*a)**2
        w=(28+rng.uniform(-1,2.4)) if not alt else 32+5*cos(2.2*a)
        piping(cx+radius*cos(a),227,radius*sin(a),w,(55 if not alt else 47)+rng.uniform(-3.5,4.1),a+1.8,6 if not alt else 7,alt)
    section('鲜果 · 萼片与籽')
    if not alt:
        strawberry(V((cx-43,225,6)),44,106,2.48,.345,46)
        strawberry(V((cx+26,225,-22)),39.5,95,-.38,.391,97)
        garnish=[(-12,258,58,26,1.41),(38,252,43,21,.16),(8,287,37,20,1.8),(-22,255,-63,25,-1.44),(66,253,9,20,.38)]
    else:
        strawberry(V((cx-12,223,-6)),47,109,-1.96,.474,24)
        garnish=[(-53,256,24,27,1.19),(5,254,50,26,1.73),(-27,284,53,21,.48),
                 (54,251,26,21,1.22),(52,254,-17,27,-.64),(68,286,7,20,.44),(27,250,-64,22,-1.45)]
    for dx,y,z,r,a in garnish:
        blue(V((cx+dx,y,z)),r,a)
    section('薄荷叶 · 香草')
    if not alt:
        leafy(V((cx-16,255,-45)),V((.25,.62,-1)),69,17,.16,'356530')
        leafy(V((cx-13,262,-43)),V((-.71,1,-1.07)),70,15,.39,'4f8337')
    else:
        leafy(V((cx+20,267,-31)),V((.81,.92,-.61)),75,19,-.14,'4d8b3c')
        leafy(V((cx+18,277,-26)),V((1,.58,-.07)),72,16,.31,'356b35')
        # Piped curls of tempered white chocolate nestle into the jam.
        for i in range(2):
            p=Part('白巧 · 花瓣卷','chantilly','chocolate')
            def petal(a,j):
                t=j/14
                h=0 if j==0 or j==14 else sin(t*pi)**.45
                theta=t*3.21+(.4 if i else -.34)
                pos=V((cx-54+32*cos(theta),225+99*t-i*12,-49+35*sin(theta)))
                return pos+basis(theta)*(12*cos(a)*h)+basis(theta+pi*.5)*(2*sin(a)*h),'ffe1a6'
            p.loft(8,15,petal).commit()

def bun(alt):
    cx=13 if alt else -13
    crockery(195.8,alt,True)
    section('烘烤卷层 · 蓝莓果酱')
    # One continuous roll with compressed turns and a separately swept
    # jam seam. Rounded outer lip droops near the torn end.
    turns=2.76 if not alt else 2.31
    start=1.61 if not alt else -1.17
    def helix(t,offset=0):
        a=turns*t*tau+start
        r=9+104*t+offset
        height=(150 if not alt else 142)-22*t+2.6*sin(3*a+.66*t)+1.7*cos(5*a)
        return a,r,height
    count=127
    def laminated(a,j):
        t=j/count
        s,r,h=helix(t)
        envelope=min(1,(min(t,1-t)*35)**.45)
        horizontal=sin(a)
        cross=math.copysign(abs(horizontal)**.67,horizontal)
        ridge=math.copysign(abs(cos(a))**.68,cos(a))
        w=(22.1 if not alt else 25.9)*(.94+.084*sin(2*s-t))
        width=min(w,r*.95) if cross<0 else w
        y=16+(h-16)*.5*(1+envelope*ridge)
        if y<21:y=16+.35*(y-16)
        height=9*envelope*(1-abs(cross))**2*max(0,ridge)
        p=X*cx+basis(s)*(r+cross*width*envelope)+Y*(y+height)
        # Toasted, lifted strata along the curved outside of a freshly unrolled edge.
        layer=sin(a*15.2+.9*sin(s*2.8)+.41*cos(5*s))
        outer=max(0,cross)*min(1,max(0,(t-.593)*7))
        p+=basis(s)*(outer*envelope*(1.53*layer+1.65*cos(7*a+.5*s)))
        ink=mix('a0471a','f2a750',ridge*.43+.59)
        ink=mix(ink,'ffc274',outer*(.24+.22*layer))
        if ridge>.7:ink=mix(ink,'c3622c',.5*(.62+.38*sin(s*2)))
        if ridge<-.62:ink=mix(ink,'84421f',.39)
        return p,tint(ink,1-.05*cos(7*a+.3*sin(s)))
    Part('千层卷 · 焦化外皮与卷尾','crumb','spiral').loft(22,count+1,laminated).commit()
    def swirl(a,j):
        t=j/count
        s,r,h=helix(.012+t*(.663 if not alt else .57),19 if not alt else 22)
        envelope=min(1,(min(t,1-t)*29)**.47)
        w=(6.42+1.06*cos(4*s))*envelope
        return X*cx+basis(s)*(r+cos(a)*w)+Y*(h-.72+sin(a)*w*1.14),mix('4a163d','8b305a',.52+.48*sin(a))
    Part('蓝莓果馅 · 蜜渍卷缝','fruit','filling').loft(9,count+1,swirl).commit()
    section('糖霜 · 焦边')
    if not alt:
        # Drizzle follows the peaks of the roll in both directions.
        for line in [-1,1]:
            raw=[]
            steps=36
            for i in range(steps+1):
                t=i/steps
                x=(t-.5)*213
                z=line*49+13*sin(.015*x+line)+.18*x
                r=hypot(x,z)
                angle=math.atan2(z,x)
                phase=(angle-start)/tau
                u=(phase+round((r-9)/104*turns-phase))/turns
                s,rr,h=helix(u)
                y=h+10*max(0,1-abs(rr-r)/24)**2-1.5
                if r>109:y-=((r-109)/12)**2*6.
                raw.append(V((cx+x,y,z)))
            def icing(a,j):
                u=j/steps
                w=min(1,(min(u,1-u)*17)**.5)*(4.2+1*sin(8*u+line))
                return raw[j]+(Y*sin(a)+Z*cos(a))*w,'fff0c7'
            Part('香草 · 软糖线','chantilly','icing').loft(7,steps+1,icing).commit()
        fruit=[(23,168,11,28,1.3),(-29,171,-5,31,1.1),(-21,164,36,20,2.03)]
        p=V((cx-21,166,-5))
        leafy(p,V((-.96,.71,-.35)),63,14,.1,'39733c')
        leafy(p,V((-.61,.42,-1.1)),58,13,.14,'518345')
    else:
        # A ring of almond flakes pressed into the outer turn. A piped
        # chantilly flower at one end keeps this distinct at aisle distance.
        for i in range(12):
            t=.665+.0238*i
            s,r,h=helix(t)
            p=X*cx+basis(s)*r+Y*(h+7)
            f=axes(Y+.15*basis(s))
            def flake(a,j):
                w,k=[(0,-2.8),(.91,-1.7),(1,.76),(.84,2.21),(0,2.91)][j]
                return p+rotate(f,(w*10*cos(a),k,19*w*sin(a))), 'f2cc84'
            Part('烤杏仁片','crumb','almonds').loft(8,5,flake).commit()
        piping(cx+32,135,-9,32,59,1.48,6,True)
        fruit=[(-27,163,1,31,.21),(5,156,45,26,.98),(-36,149,48,19,.63),(-8,160,-45,24,-1.492)]
        leafy(V((cx-23,157,-21)),V((-.88,.82,-.76)),71,18,.39,'447d37')
    # Narrow rivulets follow the *real* outside turn. Contact and taper
    # are preserved on the shelf mesh rather than relying on floating decals.
    drips=[(.94,.89),(1.43,1.35),(2.019,.61),(3.85,1.19),(5.237,.72)] if not alt else [(3.11,.73),(5.35,1.12)]
    for i,(angle,travel) in enumerate(drips):
        def drip(a,j):
            t=j/14
            u=min(1,min(t,1-t)*9)**.54
            w=(.053+.026*cos(t*tau))*(1+.31*sin(3.471*i+1))*u
            s=angle+w*cos(a)+.061*sin(t*4+i)
            v=1-((tau*turns+start-s)%tau)/(tau*turns)
            phase=-.37+(travel+.37)*t
            p=laminated(phase,v*count)[0]
            q=Y*cos(phase)+basis(s)*sin(phase)
            return p+q*(.96+sin(a)*3.1*u),mix('f9cf9e','fff0d1',.66+.27*sin(a))
        Part('糖霜 · 挂沿','chantilly','drip').loft(8,15,drip).commit()
    section('蓝莓 · 鲜果')
    for x,y,z,r,a in fruit:blue(V((cx+x,y,z)),r,a)

def serving_board(long):
    section('托盘 · 浅槽与边条')
    x,z,r=(292,107,52) if long else (246,162,59)
    edge='c58b48' if long else 'e4bd78'
    c='845031' if long else 'efe6ce'
    side='583821' if long else '3a706c'
    # Continuous D-shaped rim. Each straight side joins a true quarter arc.
    profile=[
        (0,5,c),(.66,5,c),(.72,2,c),(.727,0,side),(.787,0,side),
        (.82,3,c),(.948,8,c),(.994,11,side),(1,15,side),(.995,18.2,edge),
        (.987,19.3,edge),(.973,19.8,c),(.957,19.2,c),(.945,17.6,side),
        (.93,16,c),(.85,16,c),(.72,16,tint(c,.86)),(.49,16,tint(c,.69)),(0,16,tint(c,.64))]
    def rim(a,j):
        f,y,ink=profile[j]
        side=min(3,int(a/tau*4+1e-6))
        u,v=[(1,1),(-1,1),(-1,-1),(1,-1)][side]
        steps=5 if low else 12
        t=side*pi*.5+(a-side*pi*.5)*steps/(steps-1)
        # The local contact field follows the baked item. A dark radial
        # tint would leave a second, unrelated disc beneath the crescent.
        if j>=14:ink=c
        return V((f*(u*(x-r)+r*cos(t)),y,f*(v*(z-r)+r*sin(t)))),ink
    kind='board' if long else 'porcelain'
    Part('乌木 · 裱边长盘' if long else '青釉 · 海棠烤盘',kind,'platter').loft(48,len(profile),rim).commit()

def grains(surface,count,rows,sides,coconut):
    if low:return
    # Each flake is seated on an actual crust vertex. No camera-facing decals.
    grains=Part('烤椰蓉 · 卷片' if coconut else '原麦 · 燕麦片','chantilly','flakes')
    seen=set()
    while len(seen)<count:
        j=rng.randrange(int(.08*rows),int(.92*rows))
        i=rng.randrange(-sides//8,sides//5)
        if any(abs(i-a)<2 and abs(j-b)<2 for a,b in seen):continue
        a=tau*i/sides
        p=surface(a,j)[0]
        tangent=(surface(a+.03,j)[0]-surface(a-.03,j)[0]).normalized()
        normal=tangent.cross(surface(a,j+1)[0]-surface(a,j-1)[0]).normalized()
        if normal.y<0:normal=-normal
        axis=tangent.cross(normal).normalized()
        twist=rng.random()*pi
        long=tangent*cos(twist)+axis*sin(twist)
        short=axis*cos(twist)-tangent*sin(twist)
        length=rng.uniform(3.2,7.9) if coconut else rng.uniform(3.4,5.7)
        width=rng.uniform(1.1,2.6) if coconut else rng.uniform(1.7,3.4)
        def sliver(t,k):
            u,f=[(-1,0),(-.61,.77),(.016,1),(.69,.63),(1,0)][k]
            v=p+long*(length*u)+short*(width*f*cos(t))+normal*(.52+f*1.12*sin(t)+1.49*u*u)
            return v,mix('fff1c7' if coconut else 'f8d69f','cb7c27',.73*u*u+.08*abs(cos(t)))
        grains.loft(5,5,sliver)
        seen.add((i,j))
    grains.commit()

def baguette():
    serving_board(True)
    section('原麦 · 发酵与割口')
    count=92;sides=50
    def scored(a,j):
        u=j/count
        # One continuous skin over both sides of the scoring. The lip is
        # pushed outward while the pale crumb opens between the lips.
        if j==0 or j==count:return V(((u-.5)*545,66,4*sin(13*u))),'8b4221'
        c=cos(a);s=sin(a)
        env=sin(pi*u)**.257
        shape=env*(1+.021*sin(34*u+1)+.018*cos(19*u)+.022*sin(5*a+17*u)*sin(pi*u))
        lift=split=lip=0
        for k in range(5):
            v=(u-.041-.17*k)/.223
            if not 0<v<1:continue
            centre=-.59+1.95*v+.083*sin(7.91*v+.84*k)
            breadth=sin(pi*v)**.83
            d=math.atan2(sin(a-centre),cos(a-centre))/(.075+.324*breadth)
            hollow=math.exp(-1.48*d*d)
            crest=math.exp(-6.2*(d+1)**2)
            split=max(split,hollow*breadth**.27)
            lip=max(lip,crest*breadth)
            lift+=(16.1*crest-6.2*hollow+3.31*math.exp(-7*(d-.91)**2))*breadth
        rise=shape*62+lift
        h=max(0,1+c-.016)
        y=16+rise*h+39*max(0,1-1.23*env)
        z=(70.4*shape+lift)*s+4*sin(13*u)
        place=V((545*(u-.5),y,z))
        shade=.978+.044*sin(17*a+u*57)+.033*cos(211*u-4*a)
        wheat=mix('9f4517','e89940',.39+.577*env+.1*sin(27*u))
        wheat=mix(wheat,'a14318',.39*max(0,c)+.087*sin(14*a+u*15))
        flour=(.45+.31*sin(8*a+u*54)+.24*sin(6*a-47*u))**2
        wheat=mix(wheat,'f5ddad',flour*.87*max(0,c+.1))
        wheat=mix(wheat,'6f2810',lip*.88)
        wheat=mix(wheat,'ffdf96',min(1,1.8*split))
        wheat=mix(wheat,'763311',.6*max(0,-c)**2+.54*(1-env))
        return place,tint(wheat,shade)
    Part('长棍 · 五道斜割与回卷焦边','crumb','score').loft(sides,count+1,scored).commit()
    grains(scored,37,count,sides,False)

def croissant():
    serving_board(False)
    section('椰香 · 黄油开酥')
    count=111;sides=36
    def puff(a,j):
        u=j/count
        f=u*2-1
        theta=f*1.495
        x=190*sin(theta)
        z=-43+159*(1-cos(theta))
        if j==0 or j==count:return V((x,42,z)),'ab5119'
        # The crescent spine rises and then turns back at the two horns.
        # Lamination bands are biased towards the seam on the belly.
        side=V((-159*sin(theta),0,190*cos(theta))).normalized()
        env=sin(pi*u)**.777
        c,s=cos(a),sin(a)
        seam=u*8.36+.26+.319*s*f+.114*cos(a-.42)+.027*sin(a*3+f*7.8)
        band=.5+.5*cos(seam*tau)
        roll=band**5
        crest=(.5+.5*cos((seam+.164)*tau))**7
        pinch=(.5+.5*cos((seam-.09)*tau))**10
        pleat=sin(3*tau*seam+.17*s)
        bulk=env*(1+.12*cos(5*f)+.024*sin(3*a+4*f))
        radius=bulk*(1-.142*roll+.036*crest+.012*pleat)
        depth=73.2*radius*s
        h=66.7*radius*max(0,1+c-.039)
        # The horns curl up only in the last few centimetres; the two
        # shoulders now rest on the plate along with the central belly.
        bottom=16+26*max(0,1-2.65*env)**1.82
        point=V((x,bottom+h,z))+side*depth
        toast=mix('944117','eea142',.26+.75*env)
        toast=mix(toast,'c26819',.31+.26*max(0,c)+.14*pleat)
        toast=mix(toast,'7f2d10',roll*.89)
        toast=mix(toast,'ffd175',.84*crest+.22*pinch)
        toast=mix(toast,'983d15',.13*(.5+.5*sin(21*a+5*f))+.49*max(0,-c)**2)
        return point,tint(toast,.99+.031*sin(a*4+21*f))
    Part('弯月卷 · 层叠酥皮与两端卷尖','crumb','lamination').loft(sides,count+1,puff).commit()
    grains(puff,74,count,sides,True)

def create():
    global scene,root,finishes,low
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.threads_mode='FIXED'
    bpy.context.scene.render.threads=1
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.unit_settings.length_unit='MILLIMETERS'
    finishes={}
    glazes()
    for level in [0,1]:
      low=bool(level)
      for idx,(sku,name) in enumerate([('cake','中庭咖啡 · 鲜莓芙莲'),('cake2','浅湾甜品 · 梅子可可'),
                                     ('bun','麦屿 · 蓝莓糖霜卷'),('bun2','中庭咖啡 · 杏仁蓝莓卷'),
                                     ('loaf','麦屿 · 原麦长棍'),('bread','麦屿 · 椰蓉牛角')]):
        rng.seed(335+idx)
        if low:sku+='Mid';name+=' · 中景'
        scene=bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(scene)
        root=bpy.data.objects.new(name,None)
        root['sku']=sku
        root.empty_display_size=.03
        scene.objects.link(root)
        root.location=(.56*(idx%2)-.28,.556*(idx//2)-.278,0)
        if idx<4:(cake if idx<2 else bun)(bool(idx%2))
        else:
            root.location.x=.603*(idx%2)-.308
            (baguette if idx==4 else croissant)()
        target=pack.limits(sku)[0]*1000
        group=[o for o in scene.all_objects if o.type=='MESH' and o['part'] not in ('saucer','utensil','platter')]
        peak=max(max(p.co.z for p in obj.data.vertices) for obj in group)*1e3
        factor=(target-16)/(peak-16)
        for obj in group:
            for v in obj.data.vertices:v.co.z=.016+factor*(v.co.z-.016)
            obj.data.update()
        print(sku,name,'食品纵向修正',round(factor,5))
        scene.hide_viewport=scene.hide_render=low
    bpy.context.view_layer.update()
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_distance=1.99
            area.spaces.active.region_3d.view_location=(0,.28,.139)
            area.spaces.active.shading.color_type='VERTEX'
            area.spaces.active.overlay.show_overlays=False
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'双莓岛·甜点工坊.blend'),compress=True,check_existing=False)

if __name__=='__main__':
    create()
    pack.export(HERE)
