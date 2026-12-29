"""Create editable millimetre-scale fittings for Twin Berry's two trains.
No imports, image generation, baking or rendering. Uses local Blender 4.5 LTS.
Coordinates in design functions are the game's XYZ in mm, axis Y up.
"""
import math,os,sys
from math import cos,sin,pi,tau
from pathlib import Path
import bpy,bmesh
from mathutils import Vector
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'; scene.render.threads=1
scene.unit_settings.system='METRIC';scene.unit_settings.length_unit='MILLIMETERS'
bpy.context.preferences.filepaths.save_version=0
mats={}
def mat(name,colour,roughness,metalness=.82):
    m=bpy.data.materials.new(name);m.use_nodes=True
    rgb=[(int(colour[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    shader=m.node_tree.nodes.get('Principled BSDF')
    for key,v in [('Base Color',rgb),('Roughness',roughness),('Metallic',metalness)]:
        shader.inputs[key].default_value=v
    m.diffuse_color=rgb;m['srgb']=int(colour,16);m.roughness=roughness;m.metallic=metalness
    mats[name]=m
    return m
nickel=mat('缎镍 · 细拉丝','99b2b6',.32)
light=mat('抛磨边 · 316','d5ded9',.23)
steel=mat('枪灰合金','536e7c',.36)
bronze=mat('香槟铜','c79c60',.33)
rubber=mat('耐候胶垫','27333d',.76,.03)
dark=mat('锰钢 · 烤蓝','233d4b',.48)
ink=mat('深海蓝烤漆','23526a',.41,.22)
tread=mat('车削踏面','99aab1',.29)
plate=mat('氧化层','3e515f',.51)
warm=mat('秋茶褐','9b7249',.44)
def workshop(name,asset,offset=(0,0,0)):
    global col,datum
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col);col['asset']=asset
    datum=bpy.data.objects.new('装配原点 · '+name,None)
    col.objects.link(datum);datum.location=Vector(offset);datum.empty_display_size=.115;datum['fixtureOrigin']=True
def coords(p):
    x,y,z=p
    return (x*.001,-z*.001,y*.001)
def part(name,verts,faces,material,smooth=False,bevel=0):
    obj=bpy.data.objects.new(name,bpy.data.meshes.new(name))
    col.objects.link(obj);obj.parent=datum
    g=obj.data;g.from_pydata([coords(p) for p in verts],[],faces);g.update()
    bm=bmesh.new();bm.from_mesh(g);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if any(not e.is_manifold for e in bm.edges):raise ValueError(name+' open shell')
    bm.to_mesh(g);bm.free()
    g.materials.append(material)
    if smooth or bevel:
        for f in g.polygons:f.use_smooth=True
    if bevel:
        m=obj.modifiers.new('小圆角','BEVEL');m.width=bevel*.001;m.segments=2;m.harden_normals=True
        m=obj.modifiers.new('大面保平','WEIGHTED_NORMAL');m.keep_sharp=True
    return obj
def press(name,path,z0,z1,material,r=0):
    n=len(path);verts=[(x,y,z) for z in [z0,z1] for x,y in path]
    faces=[list(range(n)),list(range(n,2*n))]
    for i in range(n):faces.append([i,(i+1)%n,(i+1)%n+n,i+n])
    return part(name,verts,faces,material,bevel=r)
def turn(name,axis,p,profile,material,n=16,smooth=True):
    # Closed section revolved on an axis. Each section pair is (axial, radius).
    x,y,z=p
    def sample(d,r,a):
        u,v=r*cos(a),r*sin(a)
        if axis=='x':return x+d,y+u,z+v
        if axis=='y':return x+u,y+d,z+v
        return x+u,y+v,z+d
    verts=[sample(d,r,tau*i/n) for d,r in profile for i in range(n)]
    faces=[]
    for j in range(len(profile)):
        j1=(j+1)%len(profile)
        for i in range(n):faces.append([j*n+i,j*n+(i+1)%n,j1*n+(i+1)%n,j1*n+i])
    obj=part(name,verts,faces,material,smooth)
    if smooth:
        mesh=obj.data
        for e in mesh.edges:
            a,b=e.vertices
            if a//n!=b//n:continue
            k=a//n;v=Vector(profile[k]);u=(v-Vector(profile[k-1])).normalized();w=(Vector(profile[(k+1)%len(profile)])-v).normalized()
            if u.dot(w)<.52:e.use_edge_sharp=True
    return obj
def cylinder(name,axis,p,r,a,b,material,n=16):
    x,y,z=p
    verts=[]
    for d in (a,b):
        for i in range(n):
            u,v=r*cos(i*tau/n),r*sin(i*tau/n)
            verts.append((x+d,y+u,z+v) if axis=='x' else (x+u,y+d,z+v) if axis=='y' else (x+u,y+v,z+d))
    faces=[list(range(n)),list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]
    o=part(name,verts,faces,material,n>8)
    for f in o.data.polygons:
        if len(f.vertices)>4:f.use_smooth=False
    return o
def tube(name,curve,r,material,n=14):
    # Parallel transported section. Retains exact tangencies and radius through bends.
    verts=[];faces=[];u=Vector((0,1,0))
    for j,(pt,tan) in enumerate(curve):
        p=Vector(pt);w=Vector(tan).normalized()
        if abs(u.dot(w))>.998:u=Vector((1,0,0))
        u=(u-w*u.dot(w)).normalized();v=w.cross(u)
        for i in range(n):
            a=tau*i/n;verts.append(p+(u*cos(a)+v*sin(a))*r)
            k=(i+1)%n
            if j:faces.append([(j-1)*n+i,(j-1)*n+k,j*n+k,j*n+i])
    faces+=[list(range(n)),list(range(len(verts)-n,len(verts)))]
    o=part(name,verts,faces,material,True)
    for f in o.data.polygons:
        if len(f.vertices)>4:f.use_smooth=False
    return o
workshop('听岚 · 倚窗扶手与端座','grip')
# Swept tube with two reverse bends per end. Post clamping takes the load.
# Preserve the 1.085 m side bar datum while clearing the glass by 44 mm.
a=math.radians(43);r=39/(2*(1-cos(a)));start=489-2*r*sin(a)
def elbow(t):
    c=[]
    for j in range(11):
        b=a*(j if j<=5 else 10-j)/5
        if j<=5:x=952-r*(1-cos(b));z=start+r*sin(b)
        else:x=913+r*(1-cos(b));z=489-r*sin(b)
        c.append(((x,1085,t*z),(-t*sin(b),0,cos(b))))
    return c
tube('一体双回弯 · 握杆',elbow(-1)[::-1]+elbow(1),20.5,nickel,16)
for t in (-1,1):
    def zpt(z,x=913,y=1085):return (x,y,z*t)
    # Bronze witness band, dark isolation washer, bound centre wrap.
    turn('握位 · 扣边','z',zpt(323,952),[(-6,20),(-6,21.2),(-4,22.7),(4,22.7),(6,21.2),(6,20)],bronze)
    turn('握位 · 绝缘边','z',zpt(332,952),[(-3,20),(-3,21.5),(3,21.5),(3,20)],dark)
    turn('立柱 · 分体三通','y',zpt(519),[(-55,23.8),(-55,27),(-51,32),(-36,32),(-28,37),(28,37),(36,32),(51,32),(55,27),(55,23.8)],steel,20)
    for s in (-1,1):
        turn('立柱 · 黄铜环','y',zpt(519,913,1085+s*41),[(-4,31.7),(-4,33.7),(4,33.7),(4,31.7)],bronze)
    turn('立柱 · 沉台','x',zpt(519),[(-33,7.3),(-39,7.3),(-39,12),(-37,14),(-33,14)],light)
    cylinder('立柱 · 内六角','x',zpt(519),7.5,-38.8,-33,dark,6)
    # Single bent return enters a solid window apron below the glass light.
    for z in (519,1661):
        curve=[]
        if z==519:
            curve.append((zpt(519,913,2582),(0,-1,0)))
        else:
            curve.append((zpt(545),(0,0,t)))
            for j in range(7):
                h=j*pi/12;curve.append((zpt(1599+62*sin(h),913,1023+62*cos(h)),(0,-sin(h),t*cos(h))))
        for j in range(7):
            h=j*pi/12;curve.append((zpt(z,968-55*cos(h),562-55*sin(h)),(sin(h),-cos(h),0)))
        curve.append((zpt(z,1004,507),(1,0,0)))
        tube('立柱 · 下弯脚' if z==519 else '侧段 · 垂直回弯',curve,24 if z==519 else 22,nickel,12)
        p=zpt(z,1000,507)
        turn('窗裙 · 杯座','x',p,[(-8,21),(-8,28),(-5,32),(3,34),(7,45),(11,46),(11,20)],steel)
        turn('窗裙 · 垫片','x',p,[(11,20),(11,46),(14,46),(14,20)],rubber)
        for e in (-1,1):cylinder('窗裙 · 防拆钉','x',zpt(z,1000,507+e*38),4.5,4.7,9,bronze,8)
    turn('顶梁 · 灯槽压座','y',zpt(519,913,2582),[(-50,23),(-50,28),(-44,31),(-36,44),(-34,54),(47,54),(47,10)],steel)
    turn('顶梁 · 收边圈','y',zpt(519,913,2549),[(-4,28),(-4,54),(0,55),(3,54),(3,28)],bronze)
    # Anchor the upholstered seat to the apron independently from the grab bar.
    cylinder('座背 · 桥式连接件','x',zpt(282,0,576),28,978,1015,dark,12)
# Soft grip (small radial turnover). Gentle warmth at the polished edges.
turn('握杆 · 缎面护套','z',(952,1085,0),[(-317,20),(-317,21.5),(-311,22.5),(311,22.5),(317,21.5),(317,20)],steel,24)

workshop('晴川 · 独立轮对正侧','wheel',(0,-3,1))
turn('铸钢轮芯','z',(0,0,0),[(659,58),(660,89),(705,138),(709,173),(814,173),(809,160),(766,141),(765,104),(807,91),(825,66),(825,56)],plate,32)
turn('轮箍 · 磨亮线','z',(0,0,0),[(820,182),(827,182),(828,191),(826,193),(820,193)],light,40)
cylinder('半轴','z',(0,0,0),60,0,933,dark,20)
for j in range(6):
    x,y=122*cos(j*tau/6),122*sin(j*tau/6)
    cylinder('轮芯 · 扣件','z',(x,y,0),15,761,776,bronze,6)
workshop('晴川 · 摇枕及悬挂正侧','truck',(0,-3,1))
# Surface of revolution with no asymmetry: keep one tangent patch at rail height.
turn('轮缘与车削踏面','z',(0,0,0),[(644,171),(644,225),(648,234),(654,238),(666,238),(672,235),(678,222),(684,218),(813,218),(822,215),(825,211),(825,175),(816,171)],tread,48)
# Local zero is on the axle. Top compression plate is 262 mm above it.
press('导框 · 双耳轴承座',[(-231,-44),(-104,-44),(-66,-81),(66,-81),(104,-44),(231,-44),(231,9),(113,10),(72,87),(-72,87),(-113,10),(-231,9)],864,991,steel,8)
turn('轴箱 · 端盖','z',(0,0,0),[(977,7),(977,86),(998,86),(1003,79),(1003,57),(1011,53),(1014,32),(1014,7)],plate,20)
cylinder('轴箱 · 塞盖','z',(0,0,0),31,1009,1019,bronze,8)
for j in range(6):
    x,y=69*cos(j*tau/6),69*sin(j*tau/6)
    cylinder('轴箱 · 六角扣','z',(x,y,0),8.8,1001,1012,light,6)
press('摇枕 · 变厚梁',[(-296,170),(-244,163),(-124,163),(-78,140),(78,140),(124,163),(244,163),(296,170),(272,230),(-272,230)],851,1010,ink,8)
press('承载 · 侧枕梁',[(-275,225),(275,225),(255,262),(-255,262)],846,1047,plate,4)
press('承载 · 横拉梁',[(-127,98),(127,98),(110,182),(-110,182)],0,609,steel,9)
press('承载 · 立柱',[(-83,0),(83,0),(108,125),(-108,125)],431,570,plate,7)
press('承载 · 滑板',[(-176,173),(176,173),(164,262),(-164,262)],45,534,ink,7)
for sign in [-1,1]:
    p=(sign*179,0,925)
    cylinder('阻尼器 · 内筒','y',p,35,2,170,light,12)
    for k in range(3):
        a=11+43*k
        turn('阻尼器 · 弹性悬挂','y',p,[(a,33),(a,51),(a+6,60),(a+29,60),(a+36,54),(a+36,33)],rubber,12)
        cylinder('阻尼器 · 止推垫','y',p,55,a+35,a+44,bronze,12)
    cylinder('阻尼器 · 上座','y',p,64,139,171,steel,12)
# Save canonical, directly editable source. No modifiers are applied destructively.
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.shading.color_type='MATERIAL'
        a.spaces.active.region_3d.view_distance=4.65
        a.spaces.active.region_3d.view_location=(.59,-1.5,1.1)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'晴川轮对与听岚扶手.blend'),compress=True)
