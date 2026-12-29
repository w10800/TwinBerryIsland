"""Build editable harbour exhibits in metres. Run with Blender 4.5 LTS.
Model space here follows the island (Y up, bow towards -Z). Blender uses Z up.
A room scale counter, two ship models, and modular seating share this origin.
"""
import bpy, bmesh, os, math
from math import cos,sin,tau,pi,sqrt,atan2
from mathutils import Vector
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.threads_mode='FIXED';scene.render.threads=1
bpy.context.preferences.filepaths.save_version=0
scene.world=bpy.data.worlds.new('岬湾柔光')
# Linear metal and roughness are exported alongside the colour, tangent and UV.
pal={}
def sw(name,hexcol,rough=.42,metal=.0,fabric=0):
    m=bpy.data.materials.new(name); pal[name]=m
    m.use_nodes=True
    srgb=tuple(((int(hexcol[n:n+2],16)/255+.055)/1.055)**2.4 for n in [0,2,4])+(1.0,)
    m.diffuse_color=srgb;m.roughness=rough;m.metallic=metal;m['weave']=fabric
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=srgb;p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
sw('海军蓝','173C50',.29,.18)
sw('底漆','943E2A',.6,.05)
sw('海盐白','F6F0D6',.34,.079)
sw('旧铜','CEA064',.3,.67)
sw('系缆','39494B',.62)
sw('舷窗','234353',.15,.47)
sw('漆青','317979',.32,.17)
sw('朱砂','CA603D',.37,.1)
sw('浅橡','C78B54',.51,0,2)
sw('金合欢','765036',.51,0,2)
sw('白帆','F3E9CE',.78,0,1)
sw('风帆','D5945C',.74,0,1)
sw('反光带','F8CD79',.44,.11)
sw('衬布','F1DBC0',.81,0,1)
sw('本布','70A9AB',.82,0,3)
sw('滚边','F3C58F',.72,0,1)
sw('橘红','BE7047',.78,0,1)
sw('皮革','744F45',.6,0,2)
sw('衬垫','C99E71',.79,0,1)
names={'feeder':'渡岬号 · 支线货轮','sloop':'拂晓号 · 单桅帆船','cushion':'绕礁 · 榻座','wing':'听潮 · 折翼椅','pillow':'织纹 · 抱枕'}
def pt(p): x,y,z=p;return (x,-z,y)
def begin(key,at):
    global root,coll,units
    units=key
    coll=bpy.data.collections.new(names[key]+(' · 近景' if high else ' · 中景'))
    scene.collection.children.link(coll)
    root=bpy.data.objects.new(names[key],None);coll.objects.link(root)
    root.location=pt(at);root['unit']=key;root['tier']='near' if high else 'mid'
    root.empty_display_size=.075
def make(label,verts,faces,tones,smooth=False,uv=None,closed=False):
    if isinstance(tones,str): tones=[tones]*len(faces)
    mesh=bpy.data.meshes.new(label);mesh.from_pydata([pt(p) for p in verts],[],faces)
    mt=list(dict.fromkeys(tones))
    for k in mt:mesh.materials.append(pal[k])
    for f,k in zip(mesh.polygons,tones):f.material_index=mt.index(k);f.use_smooth=smooth
    # Planar surfaces use real-size mapping. Loft seams have continuous station UVs.
    layer=mesh.uv_layers.new(name='纹理')
    for p in mesh.polygons:
        normal=p.normal
        dim=max(range(3),key=lambda v:abs(normal[v]))
        for k,j in enumerate(p.loop_indices):
            v=mesh.vertices[mesh.loops[j].vertex_index].co
            layer.data[j].uv=uv[p.index][k] if uv else ((v.y,v.z) if dim==0 else (v.x,v.z) if dim==1 else (v.y,v.x))
    if closed:
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    mesh.update()
    ob=bpy.data.objects.new(label,mesh);coll.objects.link(ob);ob.parent=root
    return ob
def loft(name,rows,col,smooth=True,closed=True,wrap=True,su=1,sv=1):
    m,n=len(rows),len(rows[0]);vs=[p for r in rows for p in r]
    face=[];tones=[];uv=[]
    for i in range(m-1):
        for j in range(n if wrap else n-1):
            a,b=i*n+j,i*n+(j+1)%n;face.append((a,b,b+n,a+n))
            tones.append(col(i,j) if callable(col) else col)
            uv.append([(su*u/(m-1),sv*v/(n if wrap else n-1)) for u,v in ((i,j),(i,j+1),(i+1,j+1),(i+1,j))])
    if closed:
        for off in [0,(m-1)*n]:
            ids=list(range(off,off+n));face.append(tuple(ids[::-1] if off==0 else ids))
            tones.append(col(0,0) if callable(col) else col)
            uv.append([(vs[j][0]+vs[j][2],vs[j][1]) for j in face[-1]])
    ob=make(name,vs,face,tones,smooth,uv,closed)
    if closed:
        for p in ob.data.polygons[-2:]:p.use_smooth=False
    return ob
def tube(name,points,r,mat,N=5,loop=False,smooth=True):
    # Parallel-transport the frame so the profile stays circular as it turns.
    beads=[Vector(v) for v in points];ix=len(beads)
    U=None;rows=[]
    if loop:beads.append(beads[0])
    for j,p in enumerate(beads):
        T=((beads[(j+1)%ix]-beads[(j-1)%ix]) if loop else beads[min(j+1,ix-1)]-beads[max(j-1,0)]).normalized()
        if U is None:U=T.orthogonal().normalized()
        V=T.cross(U).normalized();U=V.cross(T).normalized()
        rows.append([tuple(p+r*cos(t*tau/N)*U+r*sin(t*tau/N)*V) for t in range(N)])
    if loop:rows[-1]=rows[0]
    return loft(name,rows,mat,smooth,closed=not loop,sv=tau*r)
def pole(name,p,q,r,c,N=5):return tube(name,[p,q],r,c,N)
def box(tag,x,y,z,w,h,d,c,bevel=0,slope=0):
    vs=[(x+i*w/2,y+j*h/2,z+k*d/2+j*slope/2) for j in [-1,1] for i,k in [(-1,-1),(-1,1),(1,1),(1,-1)]]
    ob=make(tag,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c,closed=True)
    if bevel and high:
        mod=ob.modifiers.new('磨边','BEVEL');mod.segments=2;mod.width=bevel;mod.harden_normals=True
        mod=ob.modifiers.new('平面保持','WEIGHTED_NORMAL');mod.keep_sharp=True
    return ob
def hull(sail):
    # Each station is a real transverse section with sheer, chine and tumblehome.
    ss=[(-1.34,.006,.332),(-1.27,.078,.319),(-1.151,.151,.304),(-1.005,.206,.282),(-.815,.246,.269),(-.574,.276,.256),(-.31,.289,.252),(.06,.294,.25),(.39,.29,.25),(.672,.278,.256),(.826,.255,.263),(.964,.229,.274),(1.035,.216,.276)]
    if not high:ss=[ss[j] for j in [0,2,4,6,8,10,12]]
    if not sail:ss=[(z,min(.295,w*(1.023 if z<-.8 else 1.196)),h) for z,w,h in ss]
    V=[(1,1),(.81,1.006),(.711,1),(.673,1),(.34,.90),(.294,.892),(.227,.862),(.106,.751),(.027,.573),(0,.37)]
    if not sail:V=[(f,w if f>.4 else min(1,w*1.141)) for f,w in V]
    if not high:V=[V[j] for j in (0,2,3,4,5,7,9)]
    ring=[(-1,t,w) for t,w in V]+[(1,t,w) for t,w in V[::-1]]
    rows=[]
    for z,w,h in ss:
        # The forefoot curves aft and a flat keel rests exactly on the model base.
        rows.append([(s*w*b,h*t,max(z,z+(.188*(1-t)**1.71*max(0,(-z-.919)/.416))) if z<0 else z-.111*(1-t)**2*max(0,(z-.815)/.22)) for s,t,b in ring])
    def paint(i,j):
        if j==len(ring)-1:return '浅橡' if sail else '漆青'
        h=(ring[j][1]+ring[j+1][1])/2
        return '底漆' if h<.294 else '海盐白' if .29<h<.341 else '旧铜' if .673<h<.71 else '海军蓝' if sail else '海军蓝'
    ob=loft('船壳 · 龙骨到舷缘',rows,paint,su=2.39,sv=1.123)
    # Hard chine at the deck. Protect smooth hull normals from the flat deck faces.
    for p in ob.data.polygons:
        if p.index%len(ring)==len(ring)-1:p.use_smooth=False
    for s in [-1,1]:
        tube('铜护舷',[(s*w,h+.008,z) for z,w,h in ss],.012,'旧铜',6 if high else 4)
        if high:
            tube('内缘镶条',[(s*w*.872,h+.006,z) for z,w,h in ss[2:]],.006,'海盐白',4)
            for j in range(6):
                z=-.61+j*.219;w=min(ss,key=lambda v:abs(v[0]-z))[1]
                if sail:pole('圆舷窗',(s*(w-.008),.205,z),(s*(w+.012),.205,z),.021,'舷窗',9)
            raised=[(s*w,h+.087,z) for z,w,h in ss[1:]]
            tube('栏索',raised,.0048,'海盐白',4)
            for x,y,z in raised:pole('栏杆',(x,y-.083,z),(x,y,z),.006,'海盐白',5)
    if high:
        for j in [-1,1]:
            for z in [-.978,.933]:pole('系缆桩',(j*.124,.274,z),(j*.124,.347,z),.017,'系缆',7)
def cargo():
    hull(False)
    for j in range(4):
        z=-.729+j*.331
        for s in [-1,1]:
            x=s*.126;y=[.27,.257,.252,.251][j]
            c=['朱砂','反光带','漆青','海盐白','海军蓝','朱砂','反光带','漆青'][j*2+(s+1)//2]
            h=.186 if j!=2 else .277
            box('压筋货柜',x,y+h*.5,z,.223,h,.31,c,.006)
            if high:
                for k in range(6):box('压筋',x+s*.112,y+h*.5,z+(k-2.5)*.045,.009,h-.024,.016,c)
                for k in [-1,1]:box('端面门缝',x+.063*k,y+h*.5,z-.157,.009,h-.021,.009,'旧铜')
                box('箱号牌',x+s*.121,y+h-.044,z+.082,.006,.045,.081,'海盐白')
                box('锁扣边条',x,y+h,z-.11,.213,.006,.018,'旧铜')
    box('水密甲板室',0,.407,.725,.462,.304,.448,'海盐白',.022)
    box('驾驶台下沿',0,.562,.647,.547,.044,.416,'朱砂',.013)
    box('领港驾驶台',0,.636,.691,.509,.122,.372,'舷窗',.011,-.046)
    box('驾驶台顶',0,.712,.662,.576,.039,.442,'海盐白',.01)
    box('信号烟囱',0,.66,.894,.183,.365,.187,'朱砂',.01,.057)
    box('排烟口',0,.834,.92,.202,.062,.209,'海军蓝',.01)
    pole('前桅',(0,.721,.603),(0,1.035,.603),.017,'旧铜',8)
    pole('天线',(-.129,.984,.603),(.129,.984,.603),.013,'海盐白',6)
    if not high:return
    for j in range(-3,4):box('驾驶台窗框',j*.079,.635,.502,.009,.131,.011,'海盐白',0,-.046)
    for s in [-1,1]:
        for j in range(3):box('舷窗',s*.232,.434,.719+j*.076-.077,.013,.06,.051,'舷窗')
        for j in range(3):box('侧窗框',s*.255,.637,.689+(j-1)*.112,.009,.113,.011,'海盐白',0,-.046)
        pole('桥翼支柱',(s*.227,.269,.519),(s*.235,.547,.519),.015,'系缆')
        pole('救生筒',(s*.186,.471,.441),(s*.186,.47,.583),.041,'朱砂',9)
        pole('桅杆缆绳',(0,1.011,.603),(s*.245,.745,.495),.005,'系缆',4)
        pole('防撞轮轴',(s*.255,.277,-.469),(s*.3,.162,-.469),.007,'系缆',4)
        tube('橡胶护舷轮',[(s*.3,.161+.054*sin(t*pi/7),-.469+.054*cos(t*pi/7)) for t in range(14)],.018,'系缆',6,True)
    pole('前旗杆',(0,.298,-1.179),(0,.584,-1.179),.01,'海盐白')
    tube('前桅拉索',[(0,.578,-1.179),(.022,.425,-.899),(.024,.412,-.855)],.004,'系缆',4)
    box('雷达座',0,.786,.488,.084,.113,.094,'旧铜',.011)
    box('航行雷达',0,.845,.488,.233,.026,.036,'海盐白',.011)
def yacht():
    hull(True)
    box('舱口',0,.297,.183,.309,.094,.599,'海盐白',.019)
    box('柚木舱顶',0,.351,.177,.322,.029,.612,'金合欢',.009)
    pole('桅杆',(0,.248,-.105),(0,1.698,-.105),.019,'浅橡',8)
    pole('横桁',(0,.482,-.118),(0,.539,.908),.017,'浅橡',8)
    pole('前支索',(0,1.636,-.105),(0,.306,-1.196),.007,'系缆')
    pole('后支索',(0,1.683,-.105),(0,.299,.982),.006,'系缆')
    for s in [-1,1]:
        pole('张索',(0,1.38,-.105),(s*.272,.26,-.184),.004,'系缆',4)
        if high:
            pole('横撑',(0,1.181,-.105),(s*.184,1.181,-.105),.009,'浅橡',6)
            pole('张索',(0,1.62,-.105),(s*.184,1.181,-.105),.005,'系缆',4)
            pole('张索',(s*.184,1.181,-.105),(s*.272,.261,-.123),.005,'系缆',4)
            for j in range(3):box('侧窗',s*.154,.305,.171+(j-1)*.156,.012,.046,.111,'舷窗')
            for j in range(4):
                z=.591+j*.108
                box('舱面防滑木',s*.018,.275,z,.338,.019,.089,'浅橡' if j%2 else '金合欢')
    # Three-dimensional sails have a curved leech, a broad seam at the foot,
    # working sheets, reinforced corners and separate cloths at the head.
    for fore in (False,True):
        def P(t,u):
            y=(.367+1.214*t+.04*u*(1-t)) if fore else (.496+1.133*t+.062*u*(1-t))
            z=(-.13-(.998-.981*t)*(.08+.895*u)-.013*sin(t*pi)) if fore else (-.081+.968*(1-.983*t)*u+.064*sin(t*pi)*u)
            return (.147*sin(pi*u)*(1-t)**.7+.009*u,y,z)
        q=10 if high else 5;n=12 if high else 6
        loft('前帆' if fore else '主帆',[[P(j/q,k/n) for k in range(n+1)]for j in range(q+1)],
            lambda j,k:'朱砂' if not fore and j==q-2 else '风帆' if fore else '白帆',True,False,False,su=1.215)
        tube('帆缘',[P(j/q,1) for j in range(q+1)],.006,'旧铜',4)
        if high:
            for i in [.105,.29,.49,.67,.832]:tube('帆缝',[P(i,j/n)for j in range(n+1)],.0027,'衬垫',4)
    pole('帆脚索',(0,.367,-.211),(.244,.297,.197),.005,'系缆',4)
    if high:
        loft('桅顶长旗',[[(-.044*sin(t*pi),1.679-v*(.117-.101*t),-.105+.379*t)for t in [k*.125 for k in range(9)]]for v in [0,1]],'朱砂',True,False,False)
def signed(x,a):return math.copysign(abs(x)**a,x)
def plush(tag,at,sizes,power,tone,back=0,stitch=True,pillow=False):
    w,H,d=sizes; x,y,z=at
    # The seam runs around the seat in the XZ plane; backs rotate it upright.
    N=(32 if high else 12) if not pillow else (28 if high else 10)
    S=14 if high else 5
    def P(a,t,show=0):
        u=signed(cos(a),power);v=signed(sin(a),power)
        s=signed(cos(t),.58)
        xx=(w+show)*u*s
        zz=(d+show)*v*s
        yy=signed(sin(t),.59)*H
        dent=(.83+.17*cos(a*2))*(1-abs(t)/1.571)**.7
        if t>0 and not pillow:
            yy-=.126*H*math.exp(-3.975*s*s)
            if high:yy+=.008*H*sin(a*11+.696*abs(sin(t)))*dent
        if pillow:
            yy*=1-.394*abs(u*v)**2.8
            if high:yy+=.044*H*sin(13*a+1.67*sin(t))*dent
        if back: return x+xx,y+zz,z-yy+zz*back-.126*xx*xx
        return x+xx,y+yy,z+zz
    loft(tag,[[P(t*tau/N,(k/S-.5)*(pi-.016)) for t in range(N)]for k in range(S+1)],tone,su=H*2.62+min(w,d),sv=3.6*(w+d))
    if high and stitch:
        tube('手缝包边',[P(t*tau/N,.263,.002)for t in range(N)],.0051 if pillow else .0068,'滚边' if not pillow else '衬布',5,True)
def wrap():
    N=36 if high else 12
    # A variable-height veneer shell and matching inside pad. The arms lower
    # towards the sitter and close into short scrolls at each leading edge.
    def p(t,v,k=0):
        x=.509*signed(sin(t),.582);z=.418*signed(cos(t),.611)
        h=.389+.383*math.exp(-(.84*t)**4)
        y=.241+h*v
        return (x*(.979+v*.068+k),y,z*(1+k)+.049*v+.036)
    row=lambda t:[p(t,v,k)for v,k in [(0,-.009),(.94,-.009),(.996,.006),(1,.026),(.947,.074),(.021,.079),(0,.047)]]
    loft('弯曲木背与扶手',[row((i/N-.5)*4.511)for i in range(N+1)],'金合欢',su=2.366,sv=1.232)
    tube('铜边',[p((i/N-.5)*4.511,.959,.074)for i in range(N+1)],.009,'旧铜',5)
    loft('内衬软包',[[p(t,v,k)for v,k in [(.292,-.003),(.9,-.007),(.945,-.049),(.87,-.114),(.659,-.142),(.42,-.122),(.306,-.064)]]for t in [(i/N-.5)*4.439 for i in range(N+1)]],'本布',su=2.366,sv=.934)
    box('编织座框',0,.235,0,.883,.119,.86,'金合欢',.053)
    for s in [-1,1]:
        for t in [-1,1]:
            pole('斜腿',(.397*s,.006,.343*t),(.293*s,.288,.299*t),.038,'金合欢',7)
            if high: pole('铜脚套',(.397*s,.011,.343*t),(.38*s,.055,.336*t),.043,'旧铜',7)
    plush('深坐垫',(0,.386,-.084),(.481,.133,.421),.581,'衬布')
    plush('靠背',(0,.697,.231),(.398,.124,.258),.606,'本布',.161)
def cushion():
    plush('织物座面',(0,.421,-.071),(.49,.127,.448),.468,'本布')
    plush('拢腰靠垫',(0,.678,.326),(.496,.146,.268),.582,'本布',.19)
def pillow():
    plush('亚麻靠枕',(0,0,0),(.239,.106,.219),.443,'橘红',.234,pillow=True)
for high in [True,False]:
    for j,(key,cb) in enumerate([('feeder',cargo),('sloop',yacht),('cushion',cushion),('wing',wrap),('pillow',pillow)]):
        begin(key,((j-2)*1.723,0,0 if high else 3.295));cb()
scene['about']='支线货轮、单桅帆船、曲木椅和嵌边布艺。每一组以自身空物体为原点，近景在前，轻量版在后。'
for ob in list(bpy.context.selected_objects):ob.select_set(False)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_distance=9.3
            area.spaces.active.region_3d.view_location=(0,-1.513,.43)
            area.spaces.active.shading.color_type='MATERIAL'
print(sum(len(x.data.polygons) for x in bpy.context.scene.objects if x.type=='MESH'),'faces')
bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd()/'南口双埠·造船与软装.blend'),compress=True)
