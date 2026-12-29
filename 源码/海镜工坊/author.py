"""Author the local Ocean Mirror window seating study in Blender 4.5.
Run from this directory with Blender's installed bpy module. No rendering,
installation, cloud assets or user startup file are involved.
"""
from pathlib import Path
import os, math, json, struct
for k in ("OMP_NUM_THREADS","OPENBLAS_NUM_THREADS","MKL_NUM_THREADS","VECLIB_MAXIMUM_THREADS"):
    os.environ[k]="1"
import bpy, bmesh
from mathutils import Vector
from math import sin,cos,pi,sqrt,exp
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
scene.unit_settings.system="METRIC"
scene.unit_settings.length_unit='MILLIMETERS'
scene.render.engine='CYCLES'
TAU=2*pi
def collection(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c
woodwork=collection('01 · 弯木骨架与榫接')
upholstery=collection('02 · 座面与内靠包')
trim=collection('03 · 压缝与铜件')
table=collection('04 · 石面圆桌')
pair=collection('05 · 对侧座椅 · 链接相同网格')
refs=collection('08 · 光线与机位')
def anchor(name,location,angle,layer):
    o=bpy.data.objects.new(name,None)
    o.empty_display_type='PLAIN_AXES';o.empty_display_size=.058
    o.location=location;o.rotation_euler.z=angle;layer.objects.link(o);return o
left=anchor('窗椅 A · 脚心',(-1.234,0,0),pi*.5,woodwork)
right=anchor('窗椅 B · 脚心',(1.234,0,0),-pi*.5,pair)
desk=anchor('圆桌 · 地面原点',(0,0,0),0,table)
desk['island_xyz']=[373.133,1.9,-575.245]
left['island_xyz']=[371.899,1.9,-575.245]
right['island_xyz']=[374.367,1.9,-575.245]
def rgb(h):
    return tuple(((h>>s&255)/255.)**2.2 for s in (16,8,0))+(1.,)
def material(name,c,rough,metal=0.,other=None,k=''):
    m=bpy.data.materials.new(name);m.diffuse_color=rgb(c);m.use_nodes=True
    m.roughness=rough;m.metallic=metal
    nodes=m.node_tree.nodes;links=m.node_tree.links
    shader=nodes.get("Principled BSDF");shader.location=(440,100)
    nodes.get("Material Output").location=(780,100)
    shader.inputs["Base Color"].default_value=rgb(c)
    shader.inputs["Roughness"].default_value=rough
    shader.inputs["Metallic"].default_value=metal
    if k=='cloth':shader.inputs["Sheen Weight"].default_value=.23
    if other is not None:
        t=nodes.new("ShaderNodeTexCoord");t.location=(-1000,120)
        scale=nodes.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';scale.location=(-810,130)
        scale.inputs[1].default_value={'ash':(6.2,1.18,1.),'cloth':(1.2,1.7,1.),'stone':(1.36,3.26,1.77),'grain':(30.,1.,1.)}[k]
        if k=='stone':
            links.new(t.outputs['Object'],scale.inputs[0])
        else:
            tex=nodes.new('ShaderNodeUVMap');tex.uv_map='Grain';tex.location=(-1020,0)
            links.new(tex.outputs[0],scale.inputs[0])
        n=nodes.new("ShaderNodeTexNoise");n.location=(-570,120)
        n.inputs['Scale'].default_value={'ash':7.3,'cloth':173,'stone':3.72,'grain':3.43}[k]
        n.inputs['Detail'].default_value=5.;n.inputs['Roughness'].default_value=.63
        n.inputs['Distortion'].default_value=.64 if k=='ash' else .24
        links.new(scale.outputs[0],n.inputs['Vector'])
        curve=nodes.new("ShaderNodeValToRGB");curve.location=(-230,175)
        curve.color_ramp.elements[0].color=rgb(c);curve.color_ramp.elements[0].position=.28
        curve.color_ramp.elements[1].color=rgb(other);curve.color_ramp.elements[1].position=.733
        links.new(n.outputs['Fac'],curve.inputs[0]);links.new(curve.outputs[0],shader.inputs['Base Color'])
        relief=nodes.new('ShaderNodeBump');relief.location=(175,-184)
        relief.inputs['Strength'].default_value=.19 if k!='cloth' else .37
        relief.inputs['Distance'].default_value=.00073 if k=='stone' else .00024 if k=='cloth' else .00038
        links.new(n.outputs['Fac'],relief.inputs['Height']);links.new(relief.outputs[0],shader.inputs['Normal'])
        polish=nodes.new('ShaderNodeMapRange');polish.location=(-110,-186)
        polish.inputs['To Min'].default_value=max(.018,rough-.126)
        polish.inputs['To Max'].default_value=min(.98,rough+.101)
        links.new(n.outputs['Fac'],polish.inputs[0]);links.new(polish.outputs[0],shader.inputs['Roughness'])
    return m
ash=material('烟熏白蜡 · 开放木孔',0x704631,.392,0.,0xaa7752,'ash')
gold=material('缎面香槟铜',0xaa7641,.317,.83,0xd4a669,'grain')
felt=material('暗色毛毡脚垫',0x433932,.92)
weft=material('海盐 · 双股棉麻',0xd8c9aa,.818,0.,0xf5e9ce,'cloth')
jade=material('深潮 · 青绿织面',0x285854,.756,0.,0x578882,'cloth')
cord=material('浅亚麻滚边',0xc89e68,.721)
rock=material('暖灰洞石 · 哑光封孔',0xbba68e,.369,0.,0xeee4cf,'stone')
def sp(x,p):return math.copysign(abs(x)**p,x)
def band(name,rows,mat,layer=None,parent=None,sub=1,closed=False,capped=True):
    rings,N=len(rows),len(rows[0])
    verts=[tuple(p) for a in rows for p in a]
    faces=[];uv=[]
    for j in range(rings if closed else rings-1):
        r=(j+1)%rings;l=rings if closed else rings-1
        for i in range(N):
            k=(i+1)%N
            faces.append((j*N+i,j*N+k,r*N+k,r*N+i))
            uv.append(((i/N,j/l),((i+1)/N,j/l),((i+1)/N,(j+1)/l),(i/N,(j+1)/l)))
    if capped and not closed:
        for row,idx in [(0,list(reversed(range(N)))),(rings-1,list(range(N)))]:
            faces.append(tuple(row*N+i for i in idx))
            uv.append(tuple((1.29+.255*cos(TAU*i/N),.32+.255*sin(TAU*i/N)+row/(rings-1)*.58) for i in idx))
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    tex=me.uv_layers.new(name='Grain')
    for poly,q in zip(me.polygons,uv):
        for i,point in zip(poly.loop_indices,q):tex.data[i].uv=point
        poly.use_smooth=len(poly.vertices)==4
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
    for edge in me.edges:
        a,b=edge.vertices
        if a%N==0 and b%N==0:edge.use_seam=True
        if capped and not closed and a//N==b//N and a//N in (0,rings-1):edge.use_seam=True
    me.update();obj=bpy.data.objects.new(name,me);(layer or woodwork).objects.link(obj)
    obj.parent=parent or left;me.materials.append(mat)
    if sub:
        f=obj.modifiers.new('曲面细分 · 可继续编辑','SUBSURF');f.levels=1;f.render_levels=sub;f.show_only_control_edges=True
    return obj
def turn(name,p,pat,mat,layer,root,N=20):
    return band(name,[[(p[0]+r*cos(i*TAU/N),p[1]+r*sin(i*TAU/N),z) for i in range(N)] for r,z in pat],mat,layer,root,0)
def tube(name,points,radius,mat=ash,layer=woodwork,root=left,N=8,ref=(0,1,0),loop=False,expo=.72,sub=1):
    path=[Vector(p) for p in points];rows=[]
    for i,p in enumerate(path):
        a=path[i-1] if i or loop else p;b=path[(i+1)%len(path)] if i+1<len(path) or loop else p
        axis=(b-a).normalized();side=Vector(ref).cross(axis).normalized();up=axis.cross(side)
        if side.length<.99:raise ValueError(name)
        r=radius[i] if isinstance(radius,list) else radius
        if isinstance(r,tuple):x,y=r
        else:x=y=r
        rows.append([p+side*x*sp(cos(TAU*j/N),expo)+up*y*sp(sin(TAU*j/N),expo) for j in range(N)])
    return band(name,rows,mat,layer,root,sub,loop,not loop)
def ring(name,p,r,m=cord,layer=trim,root=left):
    return tube(name,p,r,m,layer,root,6,(0,1,0) if name.startswith('内靠包') else (0,0,1),True,1.,0)
def plane(u):
    t=TAU*u
    return sp(cos(t),.54),sp(sin(t),.54)
for a in [-1,1]:
 for b in [-1,1]:
    suffix=('左' if a<0 else '右')+('后' if b>0 else '前')
    base=(a*.237,b*.218)
    turn('毛毡 · '+suffix,base,[(.014,0),(.016,.001),(.016,.006),(.014,.007)],felt,trim,left,12)
    turn('铜脚套 · '+suffix,base,[(.016,.005),(.0168,.006),(.0172,.019),(.0166,.02)],gold,trim,left,16)
    def leg(t):
        return (a*(.237-.038*t-.01*sin(pi*t)),b*(.218-.037*t-.006*sin(pi*t)),.016+.411*t)
    tube('收分椅脚 · '+suffix,[leg(t) for t in [0,.013,.18,.64,.93,.99,1]],
         [(.015,.015),(.016,.016),(.016,.018),(.019,.023),(.023,.031),(.024,.029),(.024,.028)],N=12,sub=2)
    tube('榫眼 · '+suffix,[(a*.208,b*.181,.386),(a*.223,b*.181,.386),(a*.226,b*.181,.386)],.0074,gold,trim,N=12,ref=(0,0,1),expo=1,sub=0)
for a in [-1,1]:
    tube('座下横枨',[(t,a*.186,.397+.009*cos(7*t)) for t in [-.216,-.206,0,.206,.216]],(.028,.017),ref=(0,1,0),expo=.5)
    tube('侧枨',[(a*.201,t,.386+.025*cos(6*t)) for t in [-.191,-.18,0,.18,.191]],(.015,.028),ref=(0,0,1),expo=.61)
    tube('后足延伸 · 斜接',[(a*x,y,z) for x,y,z in [(.199,.182,.39),(.199,.182,.404),(.203,.193,.469),(.211,.19,.586),(.218,.196,.767),(.22,.198,.855),(.219,.198,.867)]],[(.021,.023),(.021,.022),(.021,.021),(.018,.018),(.017,.016),(.016,.017),(.015,.016)],sub=2)
    tube('绕背扶手',[(a*x,y,z) for x,y,z in [(.208,.19,.754),(.212,.188,.745),(.243,.13,.702),(.254,.027,.683),(.252,-.121,.667),(.25,-.167,.648),(.25,-.177,.598),(.247,-.18,.491),(.242,-.179,.431),(.232,-.176,.398),(.213,-.175,.39),(.205,-.174,.39)]],[(.019,.026),(.019,.026),(.024,.023),(.026,.021),(.026,.02),(.022,.019),(.018,.016),(.014,.014),(.014,.014),(.015,.014),(.016,.014),(.016,.014)],ref=(.77,.59,0),sub=2)
def seat(u,k,h,loft=0):
    x,y=plane(u)
    d=1-.056*(y+1)*.5
    X=x*k*.249*d;Y=y*k*.209-.022
    p=exp(-((X/.13)**2+(Y/.108)**2))
    return (X,Y,h+.014*loft-.011*p*loft+.0021*y)
N=52
band('弯木承托边',[[seat(i/N,k,h) for i in range(N)] for k,h in [(.96,.401),(.996,.404),(1.,.421),(.999,.431),(.983,.434)]],ash,woodwork,left,2)
ring('镶嵌线 · 坐框',[seat(i/N,1.002,.42) for i in range(N)],.00165,gold)
profile=[(.83,.429,0),(.931,.427,0),(.981,.434,0),(1,.446,0),(1.003,.466,0),(.996,.478,.2),(.976,.484,.53),(.899,.484,.84),(.724,.483,1),(.53,.482,1),(.32,.482,1),(.13,.482,1),(.015,.482,1)]
band('坐垫 · 中央沉降',[[seat(i/N,k,h,z) for i in range(N)]for k,h,z in profile],weft,upholstery,left,2)
ring('坐垫 · 明线嵌条',[seat(i/N,.995,.477,.22) for i in range(N)],.0026)
def shell(x,z,depth):
    # Bent laminated shell wraps at the shoulders, with a real lumbar reveal.
    v=(z+1)*.5
    return (x*(.229+.018*v),.206+.046*v-.071*x*x+.008*sin(1.69*pi*v)+depth,
           .765+.197*z+.021*x*x)
def back(u,k,d):
    a,b=plane(u)
    if d<-.049:
        d+=.0068*exp(-((abs(a*k)-.41)/.11)**2-((abs(b*k)-.321)/.164)**2)
    return shell(a*k,b*k,d)
band('围合式热弯椅背',[[back(i/N,k,d) for i in range(N)]for k,d in [(.93,-.003),(.994,-.001),(1,.002),(1,.019),(.991,.023),(.962,.024),(.839,.024),(.53,.024),(.17,.024),(.01,.024)]],ash,woodwork,left,2)
pat=[(.837,.001),(.89,-.003),(.908,-.016),(.912,-.03),(.896,-.043),(.863,-.049),(.76,-.058),(.54,-.063),(.34,-.064),(.12,-.062),(.016,-.061)]
band('腰靠 · 青绿棉织面',[[back(i/N,k,d) for i in range(N)]for k,d in pat],jade,upholstery,left,2)
ring('内靠包细滚边',[back(i/N,.898,-.042) for i in range(N)],.0025)
# Keep the lumbar field clear. The stitched perimeter traces the same shell.
for side in [-1,1]:
    tube('后肩 · 端头嵌钉',[(side*x,.196,.757)for x in [.226,.234,.236]],.0064,gold,trim,N=12,ref=(0,1,0),expo=1,sub=0)
for o in list(left.children):
    clone=o.copy();pair.objects.link(clone);clone.parent=right
turn('石面 · 倒斜口',(0,0),[(.64,.743),(.696,.767),(.712,.782),(.713,.813),(.71,.82),(.702,.8235),(.663,.8235)],rock,table,desk,80)
turn('黄铜 · 水平收边',(0,0),[(.677,.754),(.693,.761),(.693,.768),(.681,.771)],gold,table,desk,72)
turn('桌脚 · 束腰',(0,0),[(.351,.009),(.363,.017),(.347,.047),(.298,.061),(.188,.08),(.119,.105),(.112,.153),(.091,.236),(.076,.48),(.081,.606),(.103,.684),(.163,.717),(.324,.739),(.326,.744)],ash,table,desk,52)
turn('桌脚 · 触地缎铜',(0,0),[(.346,0),(.355,.004),(.361,.015),(.358,.024)],gold,table,desk,52)
turn('桌脚 · 托盘',(0,0),[(.235,.725),(.364,.731),(.368,.742),(.363,.751)],gold,table,desk,52)
# The porcelain and the posy are two movable settings. Their feet are
# measured from the stone face. The hosts may rotate or omit either one.
china=collection('06 · 手绘瓷与咖啡匙')
bloom=collection('07 · 海桐与白花 · 一枝')
setting=anchor('一人份 · 杯碟中心',(-.397,-.035,.8235),2.31,china)
posy=anchor('瓶底 · 中线',(.027,.282,.8235),.02,bloom)
ivory=material('象牙白瓷',0xe5dfc7,.249,0.,0xfff7e2,'stone')
celadon=material('水青厚釉',0x286565,.202,0.,0x5e9891,'stone')
crema=material('坚果棕咖啡',0x70391c,.233,0.,0xd19453,'stone')
foam=material('牛乳',0xffeace,.398)
green=material('海桐 · 油润叶面',0x164936,.524,0.,0x6d8c49,'stone')
shoot=material('新芽 · 窄梗',0x757339,.635)
porcelain=material('白瓷 · 花瓣外缘',0xf6eddc,.537,0.,0xfdfdfd,'stone')
pollen=material('暖黄花蕊',0xeeb339,.619)
salt=material('浪花白 · 烧釉',0xd8cab3,.231,0.,0xfdf9e9,'stone')
def rotary(name,pat,dye,par=setting,n=32,pleats=None):
    sec=china if par==setting else bloom
    rows=[]
    for j,(r,h) in enumerate(pat):
        points=[]
        for i in range(n):
            a=TAU*i/n
            R=r+(pleats(j,a) if pleats else 0)
            points.append((R*cos(a),R*sin(a),h))
        rows.append(points)
    return band(name,rows,dye,sec,par,0)
rotary('浅碟 · 圈足和凹弧',[(.054,.0),(.058,.001),(.058,.006),(.070,.008),(.088,.012),(.103,.0185),(.105,.021),(.103,.0235),(.096,.0225),(.076,.015),(.055,.011),(.045,.010)],ivory,n=40)
def toric(name,r,h,thick,M,par=setting,N=40):
    return tube(name,[(r*cos(TAU*i/N),r*sin(TAU*i/N),h) for i in range(N)],thick,M,china if par==setting else bloom,par,N=5,ref=(0,0,1),loop=True,expo=1,sub=0)
toric('碟沿 · 水青双圈',.094,.022,.00165,celadon)
toric('碟沿 · 窑金圈',.098,.023,.00073,gold)
rotary('浓缩杯 · 旋坯',[(.030,.0100),(.032,.0101),(.033,.014),(.040,.019),(.047,.032),(.053,.052),(.055,.078),(.0545,.085),(.054,.0865),(.051,.0865),(.050,.084),(.049,.073),(.047,.056),(.041,.034),(.032,.023)],celadon,n=36)
toric('杯口 · 瓷胎',.0524,.0862,.0018,ivory)
toric('杯口 · 金线',.0546,.0828,.00085,gold)
tube('杯耳 · 负形',[(x,0.,z)for x,z in [(.049,.069),(.051,.070),(.058,.074),(.07,.076),(.082,.073),(.086,.064),(.084,.054),(.076,.046),(.064,.039),(.054,.038),(.045,.04)]],[.0053,.0057,.0058,.006,.006,.0056,.0053,.005,.0048,.0046,.0043],celadon,china,setting,N=8,expo=1,sub=1)
rotary('咖啡液面 · 弯月缘',[(.046,.065),(.04945,.0705),(.0494,.072),(.048,.0713),(.046,.0709),(.04,.0709)],crema,n=32)
# The pitcher stroke is a three-lobed rosetta, floated just under the rim.
for j in range(4):
    rows=[]
    for k in range(9):
        t=k/8; b=sin(t*pi)*(.014-.00212*j)+.00045
        a=.0015+.024*t-.003*j*t
        rows.append([(side*b,.011*j-.027+a+.004*side*side*t,.07107+j*.00014+.00008*sg)for side,sg in [(1,-1),(1,1),(.12,1),(-1,1),(-1,-1)]])
    band('拉花 · 心叶',rows,foam,china,setting,0)
tube('拉花 · 拉尾',[(0,y,.07177) for y in [-.036,-.027,.012,.023]],[.00015,.00052,.0011,.00018],foam,china,setting,N=5,ref=(0,0,1),sub=0)
# Hammered oval spoon. The underside is curved and rests on the saucer.
y=-.071
tube('细柄金匙',[(x,y,h) for x,h in [(-.042,.0205),(-.031,.021),(-.019,.0225),(.032,.024),(.075,.028),(.094,.0293),(.099,.0294)]],[(.0013,.002),(.0013,.0025),(.0012,.0023),(.00125,.0031),(.0013,.0046),(.0014,.0053),(.0011,.0029)],gold,china,setting,N=8,ref=(0,1,0),sub=1)
band('匙斗 · 内凹锤目',[[(-.049+.023*k*cos(TAU*i/24),y+.0126*k*sin(TAU*i/24),h-.0023*k*cos(TAU*i/24)) for i in range(24)]for k,h in [(.08,.0197),(.52,.0209),(.88,.0231),(.99,.0257),(1,.0267),(.94,.0269),(.82,.0243),(.42,.0216),(.1,.0209)]],gold,china,setting,0)
rotary('浅雕瓷瓶 · 瓜棱',[(.037,0),(.042,.002),(.046,.011),(.054,.023),(.062,.052),(.061,.081),(.055,.103),(.036,.124),(.023,.14),(.022,.166),(.024,.171),(.02,.174),(.018,.17),(.018,.15)],salt,posy,60,lambda j,a:.0029*cos(a*15) if 2<=j<=7 else 0)
toric('瓜棱 · 釉口',.022,.1725,.0017,gold,posy)
def sprig(P,D,V,width,material,name,cupped=False):
    v=Vector(P);d=Vector(D);R=Vector(V).normalized();q=d.cross(R).normalized()
    parts=[]
    for j in range(8):
        t=j/7.; w=width*(.014+sin(t*pi)**.7)*(.71+.54*t)
        k=sin(pi*t)*.008 if not cupped else -.0048*sin(t*pi)+.009*t**3
        c=v+d*t+q*k
        row=[c+R*(f*w)+q*(f*f*w*(.33 if cupped else -.29)+p*.00026) for f,p in [(-1,1),(-.414,1),(0,1),(.45,1),(1,1),(1,-1),(0,-1),(-1,-1)]]
        parts.append(row)
    band(name,parts,material,bloom,posy,0)
for j,(x,y,z) in enumerate([(-.059,.031,.346),(.074,.023,.318),(-.011,-.077,.279)]):
   P=Vector((x,y,z))
   def branch(t):return Vector((x*t**1.4,y*t**1.8,.143+(z-.143)*t))
   tube('细梗 · 花', [branch(i/8) for i in range(9)],.00215,shoot,bloom,posy,6,expo=1,sub=0)
   norm=Vector((x*5,-.46+y*4,1.)).normalized()
   a0=norm.cross(Vector((0,1.,0))).normalized();a1=norm.cross(a0)
   for i in range(5):
       f=TAU*i/5+j*.86;R=cos(f)*a0+sin(f)*a1
       sprig(P,R*.044+norm*(.004+.003*cos(3*f)),norm.cross(R)+.33*norm,.017,porcelain,'白花 · 回卷瓣',True)
   turn('白花 · 蕊心',(x,y),[(.006,z-.002),(.007,z+.003),(.002,z+.009)],pollen,bloom,posy,10)
   for k in [0,1]:
       f=.267+j*2.1+k*1.102
       sprig(branch(.339+.177*k),Vector((.073*cos(f),.073*sin(f),.024+.052*k)),(-sin(f),cos(f),-.3),.019,green,'海桐叶')
for idx,(x,y,h) in enumerate([(.038,.021,.385),(-.036,-.01,.264)]):
    start=Vector((.0,.0,.139));tip=Vector((x,y,h))
    tube('青梢', [start.lerp(tip,k*.25)for k in range(5)],.00146,shoot,bloom,posy,N=6,sub=0)
    for k in range(5):
        f=k*2.317+idx*1.674
        sprig(start.lerp(tip,.366+k*.15),(.041*cos(f),.041*sin(f),.035),(-sin(f),cos(f),.14),.0133,green,'新叶 · 椭圆')

# Pitch the gilded spoon as one rigid assembly about the bowl. Its bowl
# and handle have separate points of support on the two glazed rings.
from mathutils import Matrix
pivot=Vector((-.049,-.071,.021))
tilt=Matrix.Translation(pivot+Vector((0,0,.002230027))) @ Matrix.Rotation(math.radians(2.140606),4,'Y') @ Matrix.Translation(-pivot)
for ob in setting.children:
    if ob.name.startswith(('细柄金匙','匙斗')):ob.data.transform(tilt)
# The annual rings run uninterrupted across the back of the bent plywood.
# A front-projected map avoids gathering the fibres into a central pole.
for ob in left.children:
    if not ob.name.startswith(('围合式','腰靠 · 青绿','坐垫 · 中央')):continue
    me=ob.data;loom=me.uv_layers['Grain'].data
    for loop in me.loops:
        x,y,z=me.vertices[loop.vertex_index].co
        if ob.name.startswith('坐垫'):loom[loop.index].uv=(x*1.49+.5,y*1.45+.5)
        else:loom[loop.index].uv=(x*(1.76+.36*x*x)+.5,(z-.77)*1.58+.5)
    me.update()
mirror=anchor('对面 · 同窑器',(.407,.062,.8235),-.328,china)
for o in list(setting.children):
    clone=o.copy();china.objects.link(clone);clone.parent=mirror
scene['notes']='海镜东侧窗边 · 一桌两椅。1 单位为 1 米，Z 向上，-Y 朝前。两椅共享同源网格。'
def light(name,xyz,size,power,shade):
    d=bpy.data.lights.new(name,'AREA');d.shape='DISK';d.size=size;d.energy=power;d.color=shade
    lamp=bpy.data.objects.new(name,d);refs.objects.link(lamp)
    lamp.location=xyz;lamp.rotation_euler=(Vector((0,0,.55))-Vector(xyz)).to_track_quat('-Z','Y').to_euler()
light('整幅窗', (2.4,.51,3.45),2.98,335,(.935,.981,1))
light('纱帘漫射',(-1.,-3.41,2.13),3.4,198,(1.,.863,.69))
light('后沿柔光',(-.3,2.76,2.87),1.75,228,(1.,.831,.57))
world=bpy.data.worlds.new('晴日 · 冷环境');world.use_nodes=True;scene.world=world
world.node_tree.nodes.get('Background').inputs[0].default_value=(.52,.591,.67,1.)
world.node_tree.nodes.get('Background').inputs[1].default_value=.263
cam=bpy.data.objects.new('两席 · 窗边',bpy.data.cameras.new('主视角'));refs.objects.link(cam);scene.camera=cam;cam.data.lens=56
cam.location=(2.46,-5.6,2.68);cam.rotation_euler=(Vector((0,0,.51))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x=1344;scene.render.resolution_y=736;scene.render.resolution_percentage=100
scene.cycles.samples=12;scene.cycles.max_bounces=4;scene.cycles.use_denoising=True
scene.view_settings.view_transform='AgX'
bpy.context.view_layer.update()
result={'version':bpy.app.version_string,'objects':len(mirror.children),'shared':True,'bounds':{}}
for o in (left,right,desk,setting,posy):
  pts=[]
  for obj in o.children:
    assert obj.type=='MESH' and obj.data.uv_layers and obj.data.materials
    assert not obj.data.validate(verbose=False)
    pts.extend(obj.matrix_local@vert.co for vert in obj.data.vertices)
    result['objects']+=1
  lo=[min(v[k] for v in pts) for k in range(3)]
  hi=[max(v[k] for v in pts) for k in range(3)]
  assert all(math.isfinite(x) for x in lo+hi)
  if o in (left,right):
     assert min(lo[:2])>=-.288 and max(hi[:2])<=.288 and hi[2]<=1.006 and abs(lo[2])<1e-6,(lo,hi)
  elif o==desk:assert abs(hi[2]-.8235)<1e-5 and abs(lo[2])<1e-6
  else:assert abs(lo[2])<1e-6
  result['bounds'][o.name]=[lo,hi]
assert set(o.data for o in left.children)==set(o.data for o in right.children)
scene.render.use_persistent_data=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'海镜窗边 · 一桌两椅.blend'),compress=False)
(D/'几何复核.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('海镜 · 静态网格与安装边界通过',result['objects'])
