"""Blender 4.5 · author or reopen the cave kit, evaluate its modifiers and pack for Three r160.
Examples: python -B workshop.py --save reef.blend
          python -B workshop.py --edit reef.blend
The .blend is an optional editing session, never required by the offline page.
"""
from pathlib import Path
import sys, argparse, random, json, struct, base64
from math import sin, cos, pi, exp, sqrt, atan2, floor
import bpy
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
arg=argparse.ArgumentParser()
arg.add_argument('--edit',type=Path)
arg.add_argument('--save',type=Path)
arg.add_argument('--target',type=Path,default=ROOT/'cave104.js')
options=arg.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])
if options.edit:
    bpy.ops.wm.open_mainfile(filepath=str(options.edit.resolve()),load_ui=False,use_scripts=False)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
scene.render.use_persistent_data=False
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1
bpy.context.preferences.filepaths.save_version=0
def sat(x): return max(0,min(1,x))
def ramp(a,b,x):
    t=sat((x-a)/(b-a))
    return t*t*(3-2*t)
def bell(x): return exp(-x*x)
def ridges(x,z):
    return .35*sin(2.72*x+1.63*z)+.28*cos(3.04*z-3.9*x)+.16*sin(5.74*x+6.09*z)+.09*cos(11.36*z-7.2*x)
# Albedos are stored in sRGB. The viewport materials and the page use the same palette.
palette=[
 ('深灰 · 泥灰岩','776d5f',.78),('浅层 · 微晶灰岩','b4a891',.66),
 ('铁质 · 古水痕','885333',.53),('绢白 · 方解石','ead7b2',.37),
 ('蜜黄 · 透光薄边','cb9057',.31),('潮黑 · 飞溅带','595850',.29),
 ('石坝 · 浅水','6bada6',.14),('叶背 · 蕨','476737',.55),
 ('叶脉 · 新芽','92ac53',.49),('气根 · 锈褐','694b2d',.73)]
slots=[]
def materials():
    for i,(title,h,r) in enumerate(palette):
        m=bpy.data.materials.new(title)
        m['mineral104']=i
        m.use_nodes=True
        base=[(int(h[k:k+2],16)/255)**2.2 for k in (0,2,4)]+[1]
        m.diffuse_color=base
        nodes=m.node_tree.nodes
        bs=nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=base
        bs.inputs['Roughness'].default_value=r
        coord=nodes.new('ShaderNodeTexCoord');coord.location=(-820,-190)
        noise=nodes.new('ShaderNodeTexNoise');noise.location=(-640,-190)
        noise.inputs['Scale'].default_value=11 if i<3 else 19
        noise.inputs['Detail'].default_value=4
        bump=nodes.new('ShaderNodeBump');bump.location=(-310,-190)
        bump.inputs['Strength'].default_value=.24 if i<3 else .13
        bump.inputs['Distance'].default_value=.034 if i<3 else .013
        for a,b in ((coord.outputs['Object'],noise.inputs['Vector']),(noise.outputs['Fac'],bump.inputs['Height']),(bump.outputs[0],bs.inputs['Normal'])):
            m.node_tree.links.new(a,b)
        slots.append(m)
def collection(code,title,offset,ratio=.29):
    global bank
    bank=bpy.data.collections.new(title)
    bank['asset104']=code
    bank['lod104']=ratio
    bank['display_origin']=offset
    scene.collection.children.link(bank)
def surface(name,n,m,fn,two_sided=False,reverse=True,wrap=False,relax=0):
    """fn(u,v) gives a point, rock ID and contact factor. Keep editable quad loops."""
    cols=n if wrap else n+1
    verts=[];faces=[];tones=[];ids=[];maps=[]
    for j in range(m+1):
        for i in range(cols):
            p,mat,a=fn(i/n,j/m)
            verts.append(p);tones.append(sat(a));ids.append(mat)
    for j in range(m):
        for i in range(n):
            a=j*cols+i;b=j*cols+(i+1)%cols
            face=(a,b,b+cols,a+cols)
            uv=[(i/n,j/m),((i+1)/n,j/m),((i+1)/n,(j+1)/m),(i/n,(j+1)/m)]
            faces.append(face[::-1] if reverse else face)
            maps.append(uv[::-1] if reverse else uv)
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces);me.update()
    if me.validate(): raise RuntimeError('Invalid control cage '+name)
    for mat in slots: me.materials.append(mat)
    uv=me.uv_layers.new(name='流水展面')
    ao=me.attributes.new('occlusion','FLOAT','POINT')
    ao.data.foreach_set('value',tones)
    for f,tex in zip(me.polygons,maps):
        f.material_index=ids[f.vertices[0]]
        f.use_smooth=True
        for i,t in zip(f.loop_indices,tex): uv.data[i].uv=t
    ob=bpy.data.objects.new(name,me);bank.objects.link(ob)
    ob.location=bank['display_origin'];ob['thin']=two_sided
    if relax:
        mod=ob.modifiers.new('薄膜圆角','SMOOTH')
        mod.factor=relax;mod.iterations=2
    return ob
def waterline():
    # Half-open asymmetric scallops, decimetres across. Wavelengths and depths
    # describe this model only, not an inferred discharge of a specific river.
    rng=random.Random(721)
    bowls=[]
    for j in range(5):
        x=-4.65+rng.uniform(0,.48)
        while x<4.8:
            r=rng.uniform(.246,.46)
            bowls.append((x,.51+j*.327+rng.uniform(-.078,.078),r,rng.uniform(.155,.255)))
            x+=r*rng.uniform(1.54,1.94)
    def fn(u,t):
        x=10.4*(u-.5)
        z=-1.64+1.88*min(1,t*6)+1.97*sat((t-1/6)*1.75)+2.41*sat((t-.738095)*3.818182)
        z+=.049*sin(2.2*x)+.077*sin(.77*x+1.48*t)+.073*ridges(x,t)
        b=z+.121*x+.078*sin(.96*x)
        groove=.59*bell((z-.47-.061*sin(x*2.6))/.36)+.29*bell((b-2.23)/.167)
        holes=0.
        for px,pz,r,h in bowls:
            if abs(x-px)>r or abs(z-pz)>h: continue
            a=(x-px)/r
            holes=max(holes,(max(0,1-a*a-((z-pz)/h)**2)**1.24)*(1-.73*a))
        y=1.08+.25*sin(x*.97+z*.34)+.188*ridges(x,z)-groove-.139*holes
        y+=.22*sin(3.31*b)+.05*cos(10.47*b)-.33*bell((x-.19*z+1.6)/.168)
        y-=3.72*ramp(.71,1,abs(2*u-1))+3.69*ramp(.757,1,t)
        i=5 if z<.41 else 2 if b%1.52<.187 else 1 if cos(b*3.26)>.079 else 0
        return (x,y,z),i,.894-.238*holes-.44*groove+.084*ridges(x,z)
    surface('退潮 · 旧水位槽与蚀窝',96,42,fn,relax=.071)
def beds():
    # Joint-bounded noses of individual beds. Bed thickness changes across
    # the fault. The front, soffit and arris are consecutive contour rows.
    rng=random.Random(989)
    for j,(low,w,h) in enumerate([(-2.24,1.26,2.66),(.24,.89,.64),(.77,1.47,1.28),(1.94,1.25,.54),(2.344,.51,1.121),(3.326,1.11,1.638),(4.834,.47,.664)]):
        phase=1.07*j
        profile=[(-2.2,-.082),(-.47,-.055),(-.116,.004),(0,.12),(.011,.44),(-.039,.81),(-.18,.97),(-.63,1.01),(-2.38,1.08)]
        def fn(u,t):
            k=round(t*8);a,b=profile[k];x=(u-.5)*(10.56-.44*cos(phase))+.264*sin(phase)
            z=low+h*b+.146*x+.127*sin(.714*x+.11*low)+.082*ridges(x,b+phase)
            joint=bell((x-.18*z+1.86)/.224)+.76*bell((x+.129*z-2.39)/.27)
            y=w+a+.22*cos(1.31*x+.6*low)+.29*ridges(x,z)-.489*joint
            y-=3.29*ramp(.657,1,abs(2*u-1))+.83*ramp(3.92,5.26,z)
            i=5 if z<.31 else 2 if j in [1,5] and k==3 else 0 if j%3==1 else 1
            return (x,y,z),i,(.48+.41*ramp(.081,.641,t))*(1-.333*joint)+.09*sin(x*1.6)
        surface('斜交层面 %02d'%j,38,8,fn,relax=.123)
def runnel():
    # Long, uneven tufa folds, wide at the apron, merging into the outcrop.
    rng=random.Random(392)
    ribs=[(rng.uniform(-3,3),rng.uniform(.068,.414),rng.uniform(.19,.639),rng.uniform(.11,1.59)) for _ in range(21)]
    def fn(u,v):
        x=(u-.5)*7.85+.24*cos(3.1*v)+.18*sin(12*v+u*21.3)
        z=-1.99+10.64*v+.181*sin(2*x)+.113*ridges(x,v)
        r=x*(.73+v*.35)+.173*sin(.85*z+.87*x)+.081*cos(z*.84-x)
        w=sum(amp*bell((r-a)/q)*(.64+.36*cos(phase*z*.663)) for a,q,amp,phase in ribs)
        y=.41+1.67*(1-v)**2+.126*sin(2*z+.73*x)+.096*cos(5.6*z+.9*x)+.041*ridges(5*x,z)
        y+=.941*w+.212*sin(r*2.68-z*.34)+.146*bell((z-2.6+.31*x)/.194)
        y-=5.26*ramp(.66,1,abs(2*u-1))+5.66*ramp(.727,1,v)
        return (x,y,z),5 if z<.41 else 4 if w>.85 else 3,.533+.334*w+.081*sin(z*.87+x)
    surface('流石 · 扇裙与凝乳',57,24,fn,relax=.187)
def rim(fork=False):
    # Individual radial basins. The fourth coordinate is the actual spill level.
    # Upstream lips empty into an overlapping, lower pool, never a blind wall.
    layout=([
      ( .41, .18,1.33,1.68,1.24,[1,2]),
      (-1.31,1.07, .87,1.46,1.054,[3]),
      ( 1.93,1.1, .695,1.63,.929,[4]),
      (-2.05,2.25, .364,1.78,1.031,[5]),
      ( 1.21,2.38, .48,1.62,1.07,[5]),
      (-.216,3.06,.127,1.79,1.01,[]),
      ( 3.27, .61,.258,.953,.824,[]),
      (-3.34, .811,.163,1.04,.751,[])]
      if not fork else [
      (-1.92,.49,1.79,1.67,1.16,[1]),
      (-.474,1.46,1.086,1.718,1.241,[2,3]),
      (-1.729,2.69,.836,1.34,.954,[4]),
      (1.39,1.65,.427,1.722,1.32,[5]),
      (-.537,3.26,.201,1.781,.927,[]),
      (3.016,1.63,.179,1.054,1.44,[]),
      (-3.31,1.83,.59,1.09,1.37,[])])
    for i,(x,y,level,rx,ry,targets) in enumerate(layout):
        seed=i*4.16+(1.86 if fork else .39)
        n=40
        def azimuth(k):
            X,Y=layout[k][:2]
            return round((atan2((Y-y)/ry,(X-x)/rx)%(2*pi))*n/(2*pi))*2*pi/n
        def shore(a):
            r=.954+.129*sin(3*a+seed)+.092*cos(5*a+2*seed)+.051*sin(8*a+.3*seed)+.019*cos(17*a-seed)
            P=(x+rx*r*cos(a),y+ry*r*sin(a))
            notch=max([bell((2*sin(.5*(a-azimuth(k))))/.167) for k in targets]+[0])
            return P,.088+.054*sin(3.1*P[0]+seed)**2-.147*notch
        def bankface(u,v):
            a=u*2*pi;X,sill=shore(a)
            k=round(v*7)
            r,z=[(1.161,-1.941),(1.049,-.29),(1.035,level-.201),(1.011,level-.059),
                 (1.021,level+sill*.71),(.987,level+sill),(.928,level+sill*.74),(.887,level-.061)][k]
            r+=.015*sin(11*a+seed+v*3)
            return (x+(X[0]-x)*r,y+(X[1]-y)*r,z),5 if k<2 else 1 if k==2 else 3,.34+.59*ramp(.01,.76,v)+.104*sin(4*a+seed)
        surface('环池 %02d · 溢流缺口'%i,n,7,bankface,wrap=True,reverse=False)
        def pond(u,v):
            X,_=shore(2*pi*u);r=.711*(1-v)+.221
            return (x+r*(X[0]-x),y+r*(X[1]-y),level),6,.94-.29*v
        cap=surface('环池 %02d · 止水面'%i,n,1,pond,wrap=True,reverse=False)
        import bmesh
        mesh=bmesh.new();mesh.from_mesh(cap.data);mesh.verts.ensure_lookup_table()
        edge=[mesh.verts[k+n] for k in range(n)]
        center=mesh.verts.new((x,y,level));center[mesh.verts.layers.float['occlusion']]=.87
        for j in range(n):
            f=mesh.faces.new([center,edge[j],edge[(j+1)%n]])
            f.material_index=6;f.smooth=True
            for loop in f.loops:
                co=loop.vert.co
                loop[mesh.loops.layers.uv.active].uv=(.5+.41*(co.x-x)/rx,.5+.41*(co.y-y)/ry)
        mesh.to_mesh(cap.data);mesh.free()
        for k in targets:
            X,Y,H=layout[k][:3]
            def spill(u,v):
                a=azimuth(k)+(u-.5)*.181*(1+.43*v)
                p,sill=shore(a);r=.889+.218*ramp(0,.38,v)
                start=x+(p[0]-x)*r,y+(p[1]-y)*r
                t=ramp(.338,1,v)
                water=level+.013+.011*sin(u*19+seed)+.054*bell((v-.268)/.152)
                return (start[0]+(X-start[0])*t*.37,start[1]+(Y-start[1])*t*.37,water+(H-.035-water)*t),6,.89+.08*cos(u*14)
            surface('缺口水舌 %d 至 %d'%(i,k),6,7,spill,two_sided=True,reverse=False)

def folds():
    for j in range(3):
        phase=.817+j*1.86
        def fn(u,v):
            x=(u-.5)*(5.76-j*.61)+.25*sin(phase)+.31*v*sin(16*u+phase)+.18*sin(3.4*v+phase)
            # Arc-length along the drip edge controls the apparent hem width.
            f=x*(6.45+j*.28)+1.341*sin(1.8*x+phase)+.415*sin(2.27*v+2.07*x)+phase+.31*v
            y=.33+j*.602+(.24+.467*v)*sin(f)+.084*cos(2.11*f-.184*v)
            y+=.352*cos(.93*x+phase)+.471*sin(v*1.84+.747*x)+.09*v
            y-=4.73*ramp(.64,1,abs(u*2-1))+3.21*ramp(.281,0,v)
            h=(4.73+1.02*sin(phase+1.8*x)-.41*x-.32*j+1.09*sin(f+.34)+.47*cos(f*1.9)+.177*sin(17*x+phase))
            z=1.06+.411*x+.34*cos(2.3*x+phase)-.169*j-v*h*(.411+.589*sin(pi*u)**.573)
            return (x,y,z),4 if v>.78 or .437<v<.51 else 3,.422+.36*v+.246*sin(f)+.066*cos(f*2.09)
        p=surface('石幔 %d · 薄折与琥珀卷边'%j,78,12,fn,two_sided=True,relax=.073)
        mod=p.modifiers.new('薄边厚度','SOLIDIFY');mod.thickness=.031;mod.offset=0
def bulb(name,foot,h,r,seed,n=15,m=13):
    x,y,z=foot
    def fn(u,t):
        a=2*pi*u;g=sin(a*4+seed)+.449*cos(a*6+seed-t*1.56)+.26*cos(a*7+t*.94)
        l=.83+.186*sin(8.87*t+seed)+.12*g+.056*sin(25*t+seed)
        if h<0:
            width=(1-t)**1.426*l+.048+.39*(1-t)**6
        else:
            width=((1-t*t)**.416*l+.31*(1-t)**5+.086)*(.92+.114*cos(14.5*t))
        if t==1:width=.018
        q=r*width
        return (x+q*cos(a)+.126*r*sin(4*t+seed),y+q*sin(a)*.851+.132*r*t,z+h*t+.067*r*g*(1-t)),(5 if z+h*t<.29 and h>0 else 4 if seed%4==1 else 3),.727+.105*g+.139*sin(18*t+seed)
    ob=surface(name,n,m,fn,wrap=True,reverse=h<0,relax=.134)
    # Close the tip in Blender. Leave the root open, buried in rock.
    import bmesh
    bm=bmesh.new();bm.from_mesh(ob.data);bm.verts.ensure_lookup_table()
    ring=[bm.verts[n*m+i] for i in range(n)]
    face=bm.faces.new(ring if h>0 else ring[::-1])
    face.material_index=3;face.smooth=True
    bm.to_mesh(ob.data);bm.free()
def clusters(up):
    rng=random.Random(992 if up else 417)
    if up:
        for i,(x,y,h,r) in enumerate([(-1.28,.12,4.27,.74),(-.34,-.32,7.98,1.19),(.31,.43,5.69,.62),(.84,-.01,3.651,.712),(1.48,.15,2.14,.541),(-.86,.88,3.94,.57)]):
            bulb('石笋 · 钝顶 %d'%i,(x,y,-1.87),h,r,i+4,16,16)
        for i in range(6):
            bulb('幼笋 %d'%i,(rng.uniform(-1.74,1.73),rng.uniform(.39,1.21),-1.77),rng.uniform(2.1,3.86),rng.uniform(.159,.431),i+20,9,8)
    else:
        for i,(x,y,h,r) in enumerate([(-1.86,.04,-2.61,.567),(-.71,.08,-3.57,.859),(.07,.21,-5.81,.674),(.86,0,-3.81,.603),(1.35,.07,-2.41,.412)]):
            bulb('裂隙 · 乳柱 %d'%i,(x,y,1.418),h,r,i+12,15,14)
        for i in range(15):
            x=rng.uniform(-2.04,1.75)
            bulb('次生乳突 %d'%i,(x,.44+.11*x+rng.uniform(-.39,.39),1.26),rng.uniform(-3.7,-1.92),rng.uniform(.058,.214),i+20,7,8)
def plants():
    rng=random.Random(412)
    for j in range(8):
        theta=-1.71+j*.489+rng.uniform(-.221,.221)
        h=rng.uniform(.67,1.43);curv=rng.uniform(.56,1.48)
        def fn(u,v):
            r=h*v
            x=r*sin(theta);y=r*cos(theta);z=-.087+h*(.497*sin(v*2.861)-curv*v*v*.527)
            w=(.011+.115*sin(v*pi)**.61)*(.187 if int(v*22)%2 else 1.)
            return (x+w*(u-.5)*cos(theta)*2,y-w*(u-.5)*sin(theta)*2,z-.044*abs(u-.5)),(8 if j%3==0 else 7),.613+.283*v+.113*sin(7.41*v)
        surface('裂叶蕨 %02d'%j,2,22,fn,two_sided=True,reverse=False)
    for j in range(5):
        h=rng.uniform(1.46,3.72);phase=rng.uniform(0,pi*2)
        def root(t):
            return (.056*sin(9.2*t+phase)+t*.411*cos(phase),.101+.137*sin(2.66*t+phase)*t+.159*t,-h*t)
        def fn(u,v):
            x,y,z=root(v);r=.025*(1-.761*v)
            return (x+r*cos(2*pi*u),y+r*sin(2*pi*u),z),9,.937
        surface('悬根 %02d'%j,5,12,fn,wrap=True)
        if j in (1,4):continue
        for k in range(10):
            x,y,z=root((k+1)/11);sgn=(-1)**k
            def leaf(u,v):
                return (x+sgn*.133*v,y+.067*sin(pi*v)+.087*v+.1*(u-.5)*sin(.09+2.972*v),z-.16*v-.036*abs(u-.5)),7 if k%3 else 8,.81+.163*v
            surface('藤叶',2,3,leaf,two_sided=True)
# Two editable, continuous section rails. Each side stores the bank at fixed
# 0.25 m to 0.60 m elevation intervals, then opens into the high galleries.
def profiles():
    rails=bpy.data.collections.new('00 · 里程断面母线')
    scene.collection.children.link(rails)
    for i,(name,low,high) in enumerate([
      ('古河槽 · 侵蚀肩',[.91,.94,.985,1.045,1.012,.94,.91,.922,.969,.989,1.04,1.072,1.03,.997,.975,.926,.84,.774,.742,.678,.54,.473,.342,.163,0],
         [-3.83,-.61,.014,.45,.79,1.12,1.46,2.19,2.69,3.3,3.91,4.61,5.21,5.9,6.43,6.817,7.23,7.51,7.86,8.34,8.91,9.38,9.75,9.89,10]),
      ('裂隙峡 · 崩塌顶',[.86,.879,.974,.992,.91,.88,.891,.864,.846,.797,.837,.821,.771,.691,.713,.674,.588,.543,.487,.432,.397,.364,.276,.169,0],
         [-3.83,-.92,-.082,.32,.65,1.026,1.741,2.31,2.642,3.323,3.541,4.41,5.124,5.43,6.23,6.647,6.81,7.31,7.541,7.96,8.61,9.194,9.641,9.853,10])]):
        path=bpy.data.curves.new(name,type='CURVE');path.dimensions='3D';path.bevel_depth=.039
        sp=path.splines.new('POLY');sp.points.add(48)
        for j,p in enumerate(sp.points):
            k=24-abs(j-24);s=-1 if j<24 else 1
            p.co=(8*low[k]*s*(1+.071*sin(k*.63+i)*s),0,high[k]+.121*sin(k*.736+i)*s*min(1,(24-k)/3),1)
        ob=bpy.data.objects.new(name,path);ob['section104']=i
        ob.location=(0,-9-4*i,0);rails.objects.link(ob)
        path.materials.append(slots[3+i])
def section_data():
    data=[None,None]
    for ob in scene.objects:
        if 'section104' not in ob:continue
        points=ob.data.splines[0].points
        assert len(points)==49,'Preserve 49 matching section knots'
        data[ob['section104']]=[[round(p.co.x/8,6),round(p.co.z,6)] for p in points]
    assert all(data)
    return data

def fall():
    # Broken limestone, long joint faces and sharp bedding-controlled bevels.
    # Buried basal courses intersect all smaller clasts in the upper lobe.
    rand=random.Random(904)
    def clast(i,x,y,z,a,b,c,tilt,phase):
        tips=[(.61,-.74),(.98,-.32),(.92,.414),(.39,.904),(-.244,1.02),(-.83,.67),(-1,.084),(-.89,-.637),(-.384,-.934),(.23,-.97)]
        tops=[rand.uniform(.74,1.187) for _ in tips]
        shape=[(.27,-1),(.91,-.841),(1,-.376),(.947,.395),(.814,.738),(.357,.89)]
        tone=5 if i%7==1 else 0 if i%4==1 or i%5==0 else 1
        def fn(u,v):
            j=round(u*10)%10;k=round(v*5)
            r,d=shape[k];p,q=tips[j];r*=tops[j]
            X=a*(r*p+.119*d)
            Y=b*(r*q-.27*d)
            Z=c*(d+.113*sin(j+phase)+.067*sin(j*3.61+k*2.47))
            return (x+X*cos(phase)-Y*sin(phase),y+Y*cos(phase)+X*sin(phase),z+Z+X*tilt-.177*Y),tone,.512+.372*v+.119*cos(phase+j)
        ob=surface('崩积角砾 · %02d'%i,10,5,fn,wrap=True,reverse=False)
        import bmesh
        mesh=bmesh.new();mesh.from_mesh(ob.data);mesh.verts.ensure_lookup_table()
        for j in [0,50]:
            verts=[mesh.verts[j+k] for k in range(10)]
            face=mesh.faces.new(verts if j else verts[::-1]);face.material_index=tone
        mesh.to_mesh(ob.data);mesh.free()
    for i in range(6):
        x=-4.32+1.74*i
        clast(i,x,.34,-.36,1.46,1.91,1.08,-.19,rand.uniform(-.43,.52))
    for i in range(18):
        x=rand.uniform(-4.22,4.24)
        d=rand.uniform(.33,1.21)
        clast(i+6,x,rand.uniform(.43,2.18),-.11+.372*d,1.36*d,.877*d,.864*d,rand.uniform(-.59,.43),rand.uniform(-.86,1.31))
    for i in range(7):
        x=rand.uniform(-2.93,2.21)
        clast(i+24,x,.05,.56,rand.uniform(.89,1.56),rand.uniform(1.24,2.07),rand.uniform(1.54,3.19),rand.uniform(-.87,.04),rand.uniform(-.41,.27))
def pendant():
    # A bedrock overhang exposed by joint-guided dissolution rather than dripping calcite.
    # Vary the inclined bedding and the break planes independently on the two lobes.
    rand=random.Random(816)
    for j in range(4):
        shift=rand.uniform(-.54,.39)+j*.174
        def body(u,t):
            a=u*2*pi;z=2.14-7.46*t
            fold=.49*sin(3*a+shift*2+.31*z)+.23*sin(7*a+z*.36)+.128*sin(11*a-z*.75)
            bedding=.176*sin(4.74*(z+.254*cos(a)*2))+.107*cos(z*7.46+.186*sin(a))
            w=(1.14+fold*.673+bedding+.62*(1-t)+.61*bell((t-.26)/.214))*(1-.691*ramp(.76,1,t))
            x=(j-1.5)*1.62+cos(a)*w+(t-.5)*shift
            y=sin(a)*w*.77+shift+.457*t*t
            h=z*(.767+.29*cos(shift*7.54))+.21*ridges(x,y)+.54*x+.17*y
            return (x,y,h),0 if j==0 or t>.82 else 1,.643+.176*cos(a*3+shift*2)+bedding*.417+.119*ridges(x,z)
        ob=surface('悬岩 · 冲蚀残脊 %d'%j,21,16,body,wrap=True,relax=.244)
        import bmesh
        mesh=bmesh.new();mesh.from_mesh(ob.data);mesh.verts.ensure_lookup_table()
        f=mesh.faces.new([mesh.verts[k+16*21] for k in reversed(range(21))]);f.material_index=0
        mesh.to_mesh(ob.data);mesh.free()

def build():
    materials();profiles()
    for col,name,xyz,fn,ratio in [
        ('cut','01 · 潮蚀层与蚀窝',(-13,0,0),waterline,.258),
        ('beds','02 · 灰岩斜层',(0,0,0),beds,.31),
        ('fan','03 · 流石裙',(13,0,0),runnel,.31),
        ('fork','11 · 错落岔池',(0,-19,0),lambda:rim(True),.348),
        ('rim','04 · 石坝',(0,11,0),rim,.293),
        ('veil','05 · 洞顶石幔',(-13,11,6),folds,.33),
        ('spire','06 · 玉笋',(13,11,0),lambda:clusters(True),.314),
        ('drip','07 · 裂隙钟乳',(7,11,6),lambda:clusters(False),.315),
        ('fall','09 · 角砾与崩积坡',(-13,-15,0),fall,.401),
        ('crest','10 · 蚀余残脊',(13,-15,6),pendant,.31),
        ('fern','08 · 岩门气根',(-6,11,4),plants,.47)]:
        collection(col,name,xyz,ratio);fn()
    # An elevation view with a scale staff. Markers are excluded by collection.
    markers=bpy.data.collections.new('标尺与机位 · 不导出');scene.collection.children.link(markers)
    for i in range(10):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(4.5,12,(i+.5)*.18))
        ob=bpy.context.object;ob.name='1.80 m · 标尺'
        ob.dimensions=(.102,.102,.18);ob.data.materials.append(slots[i%2*3])
        for c in list(ob.users_collection):c.objects.unlink(ob)
        markers.objects.link(ob)
    def aim(ob,pos,target):
        markers.objects.link(ob);ob.location=pos;ob.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    camera=bpy.data.objects.new('水线测绘',bpy.data.cameras.new('水线测绘'))
    aim(camera,(2,46,18),(0,5,2));camera.data.lens=31;scene.camera=camera
    for i,(pos,power) in enumerate([((-7,16,19),7900),((12,27,9),2800)]):
        light=bpy.data.lights.new('散射天光','AREA');light.energy=power;light.shape='DISK';light.size=14
        aim(bpy.data.objects.new('散射天光',light),pos,(0,4,1))
    scene.world=bpy.data.worlds.new('洞口');scene.world.color=(.056,.091,.107)
    scene['rebuild']='workshop.py --edit FILE.blend'
    bpy.context.view_layer.update()
if not options.edit:build()
if options.save:bpy.ops.wm.save_as_mainfile(filepath=str(options.save.resolve()),compress=True)
def encode(blob):return base64.b64encode(blob).decode('ascii')
def export(c,lod):
    # Deform local vertices along the live station frames in the engine.
    # Quantise in local metres before any placement. Rebuild normals after deformation.
    pts=[];tris=[];bounds=[1e6]*3;high=[-1e6]*3
    for ob in sorted(c.all_objects,key=lambda ob:ob.name):
        if ob.type!='MESH' or ob.hide_render:continue
        mod=None
        if lod:
            mod=ob.modifiers.new('远景优化','DECIMATE')
            mod.ratio=c['lod104'];mod.use_collapse_triangulate=True
        try:
            dg=bpy.context.evaluated_depsgraph_get()
            ev=ob.evaluated_get(dg);mesh=ev.to_mesh()
            uv=mesh.uv_layers.active
            attr=mesh.attributes.get('occlusion')
            mesh.calc_loop_triangles()
            use={};flow={}
            # The texture chart and attachment parameter are independent. A
            # cap cannot share the same UV as the end of its cylindrical wall.
            # Split cap / solidify charts only, keep the original growth axis.
            for f in mesh.loop_triangles:
                for vi,j in zip(f.vertices,f.loops):
                    if vi not in flow:
                        flow[vi]=tuple(uv.data[j].uv) if uv else (0.,0.)
            for face in mesh.loop_triangles:
                if face.area<1e-10: continue
                ids=[]
                tex=[tuple(round(sat(t)*255) for t in uv.data[j].uv) for j in face.loops] if uv else [(0,0)]*3
                def area(t):
                    a,b,c=t
                    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
                if not area(tex):
                    # Small separate planar chart on a folded thickness, a
                    # closed tip, or an edge collapsed during decimation.
                    a,b,third=[mesh.vertices[vi].co for vi in face.vertices]
                    X=(b-a).normalized();Y=X.cross(third-a).cross(X).normalized()
                    w=max((third-a).length,(b-a).length,1e-9)
                    tex=[(128,2),(128+max(1,round((b-a).length/w*124)),2),
                         (128+round((third-a).dot(X)/w*124),2+max(1,round((third-a).dot(Y)/w*250)))]
                assert area(tex)
                for index,t in zip(face.vertices,tex):
                    key=(index,t)
                    if key not in use:
                        p=ev.matrix_world@mesh.vertices[index].co-Vector(c['display_origin'])
                        for k in range(3):
                            bounds[k]=min(bounds[k],p[k]);high[k]=max(high[k],p[k])
                        shade=attr.data[index].value if attr else .85
                        mat=mesh.materials[face.material_index]
                        use[key]=len(pts)
                        pts.append((tuple(p),t,mat.get('mineral104',0),shade,flow[index]))
                    ids.append(use[key])
                if ev.matrix_world.to_3x3().determinant()<0:ids.reverse()
                tris.extend(ids)
            ev.to_mesh_clear()
        finally:
            if mod:ob.modifiers.remove(mod)
    span=[max(.001,hi-lo) for hi,lo in zip(high,bounds)]
    assert pts and len(pts)<65536
    raw=bytearray()
    for p,uv,mat,ao,axis in pts:
        raw+=struct.pack('<3H6B',*(round(65535*sat((x-a)/w)) for x,a,w in zip(p,bounds,span)),
                         *uv,mat,round(255*sat(ao)),*(round(255*sat(t)) for t in axis))
    print(c['asset104'],'far' if lod else 'near',len(pts),len(tris)//3,flush=True)
    return [[round(x,6) for x in a] for a in (bounds,span)]+[encode(raw),encode(struct.pack('<%dH'%len(tris),*tris))]
library={}
for c in sorted(scene.collection.children,key=lambda x:x.name):
    if c.get('asset104'):
        library[c['asset104']]=[export(c,False),export(c,True)]
def swatches():
    # A Principled base-colour edit survives reopening the .blend.
    result=[int(x[1],16) for x in palette]
    for mat in bpy.data.materials:
        i=mat.get('mineral104')
        if i is None:continue
        if not 0<=i<len(result):raise ValueError('Unknown rock slot')
        color=mat.diffuse_color
        if mat.use_nodes:
            node=next((n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if node:color=node.inputs['Base Color'].default_value
        rgb=[round(255*sat(c)**(1/2.2)) for c in color[:3]]
        result[i]=rgb[0]*65536+rgb[1]*256+rgb[2]
    return result
begin=' // @blender-begin';end=' // @blender-end'
before,block=options.target.read_text().split(begin)
_,after=block.split(end)
options.target.write_text(before+begin+'\n const atlas='+json.dumps(library,separators=(',',':'))+';\n const pigments='+json.dumps(swatches())+';\n const rails='+json.dumps(section_data(),separators=(',',':'))+';\n'+end+after)
