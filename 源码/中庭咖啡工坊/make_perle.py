"""Café Perle • Blender 4.5 LTS. Metres, Z up, front = -Y.
Build with '.../python -B make_perle.py', then export the saved source with
'.../python -B export_perle.py'. No rendering, network, or external files.
"""
import os
from math import sin, cos, atan2, pi, sqrt, hypot
from pathlib import Path
import random
import bpy
from mathutils import Vector, Quaternion
ROOT=Path(__file__).resolve().parent
TAU=pi*2
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='MILLIMETERS'
bpy.context.preferences.filepaths.save_version=0
scene.name='珀澜  ·  CAFÉ PERLE  /  2F'
scene['说明']='正面为 -Y，单位米。珀澜双头机、刻度磨豆机、器物与吧台可独立编辑。开放手冲台位于右侧，由游戏提供交互。'
scene['基准']='商铺原点为收银柜正下方。后工作面 1.017 m，收银台面 1.046 m。'
scene['导出']='保留 PerleUV。PerleTier 0 基础层，1 近景，2 玻璃。材质标签由 PerleFinish 与 PerleDecal 驱动。'
rng=random.Random(1034)
# PerleFinish: 0 satin, 1 brushed metal, 2 wood, 3 limestone, 4 LED,
# 5 satin paper, 6 speckle glaze, 7 optical polycarbonate.
M={}
def paint(key,name,hx,rough,metal=0,finish=0,decal=0):
    col=tuple((v/255/12.92 if v<=10 else ((v/255+.055)/1.055)**2.4) for v in bytes.fromhex(hx))
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    alpha=.29 if finish==7 else 1.
    bsdf=mat.node_tree.nodes.get('Principled BSDF')
    for attr,val in [('Base Color',(*col,1.)),('Roughness',rough),('Metallic',metal),('Alpha',alpha)]:
        bsdf.inputs[attr].default_value=val
    if finish==4:
        bsdf.inputs['Emission Color'].default_value=(*col,1.)
        bsdf.inputs['Emission Strength'].default_value=.67
    mat.diffuse_color=(*col,alpha);mat.roughness=rough;mat.metallic=metal
    mat['PerleFinish']=finish;mat['PerleDecal']=decal
    M[key]=mat
paint('a','01  ·  海松青烤漆','226662',.235,.102)
paint('b','02  ·  墨青底釉','174441',.27,.09)
paint('c','03  ·  贝母白搪瓷','efe7d3',.24,.04)
paint('ni','04  ·  缎面镍钢','bbc3c4',.29,.81,1)
paint('ch','05  ·  镜面钢','d2d6d2',.125,.92,1)
paint('br','06  ·  蜜色黄铜','e4af6d',.226,.80,1)
paint('bz','07  ·  发黑古铜','866044',.336,.63,1)
paint('wal','08  ·  胡桃木','925131',.405,.015,2)
paint('oak','09  ·  橡木','bd885b',.415,.025,2)
paint('gap','10  ·  密封黑胶','171d20',.69)
paint('rub','11  ·  石墨电木','292e30',.43)
paint('black','12  ·  哑光枪黑','263138',.31,.41,1)
paint('lamp','13  ·  麦芽色灯带','ffd597',.34,0,4)
paint('led','14  ·  开机指示','a3f7df',.25,0,4)
paint('glass','15  ·  烟晶豆仓','aacccc',.109,.0,7)
paint('bean','16  ·  焙豆','543224',.44)
paint('bean2','17  ·  深焙','3d2118',.35)
paint('bean3','18  ·  中焙','734127',.38)
paint('coffee','19  ·  浓缩油脂','9e5529',.13)
paint('glaze','20  ·  细斑陶釉','fff3df',.24,.006,6)
paint('linen','21  ·  水洗麻','9b6153',.72,0,5)
paint('top','22  ·  贝壳灰岩','f4e9d5',.392,.0,3)
paint('sand','23  ·  水磨石','dcc7a5',.45,.0,3)
paint('wall','24  ·  深色填缝','234747',.59)
paint('tile','25  ·  孔雀青釉','49827b',.254,.03,6)
paint('tile2','26  ·  蓝青釉','528781',.212,.03,6)
paint('tile3','27  ·  暖青釉','4c7972',.239,.03,6)
paint('foil','28  ·  燕麦色软袋','e1c598',.62,.013,5)
paint('foil2','29  ·  栗棕软袋','b76848',.585,.013,5)
paint('foil3','30  ·  莓蓝软袋','486177',.555,.013,5)
for j,name in enumerate(['仪表盘','珍珠贝标','磨豆显示','日晒','水洗','蜜处理','蒸汽标识','萃取键','储罐标'],1):
    paint('tag'+str(j),'印刷  ·  '+name,'ffffff',.31,.0,0,j)

def section(name,x=0,f=0,h=0,turn=0):
    global parent,collection
    collection=bpy.data.collections.new(name);scene.collection.children.link(collection)
    parent=bpy.data.objects.new(name,None);collection.objects.link(parent)
    parent.empty_display_size=.07;parent.location=(x,-f,h);parent.rotation_euler.z=turn
def item(name,pts,polys,uv,key,tier=0,smooth=True,subdiv=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],polys)
    mesh.update()
    layer=mesh.uv_layers.new(name='PerleUV')
    for slot,tc in zip(layer.data,uv):slot.uv=tc
    assert len(layer.data)==len(uv),name
    if smooth:
        mesh.polygons.foreach_set('use_smooth',[True]*len(polys))
        mesh.set_sharp_from_angle(angle=.845)
    mesh.materials.append(M[key])
    o=bpy.data.objects.new(name,mesh);collection.objects.link(o)
    o.parent=parent;o['PerleTier']=tier
    if subdiv:
        # Keep the mould editable. Its support rings carry the profile even in the base cage.
        mod=o.modifiers.new('检视高模  ·  开启细分','SUBSURF')
        mod.levels=subdiv;mod.render_levels=subdiv
        mod.show_viewport=False;mod.show_render=False
    return o
def hull(name,rows,key,tier=0,caps=True,subdiv=0,smooth=True):
    """Closed loops ordered anticlockwise when viewed from +Z, then swept up.
    UV seams follow the rear/side of the mould and separate the two end caps."""
    rows=[[Vector(v) for v in r] for r in rows]
    n=len(rows[0]);assert all(len(r)==n for r in rows)
    polys=[];uv=[];vs=[0.]
    def length(a,b):return sum((p-q).length for p,q in zip(a,b))/n
    for a,b in zip(rows,rows[1:]):vs.append(vs[-1]+length(a,b))
    lens=[[ (r[(i+1)%n]-r[i]).length for i in range(n)] for r in rows]
    us=[0.]
    for i in range(n):us.append(us[-1]+sum(row[i] for row in lens)/len(rows))
    for j in range(len(rows)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            polys.append([a,b,b+n,a+n])
            uv.extend([(us[i],vs[j]),(us[i+1],vs[j]),(us[i+1],vs[j+1]),(us[i],vs[j+1])])
    if caps:
        for ix,base in ((0,0),(-1,(len(rows)-1)*n)):
            seq=list(range(n));r=rows[ix]
            if ix==0:seq.reverse()
            polys.append([base+i for i in seq])
            ctr=sum(r,Vector())/n
            u=(r[0]-ctr).normalized();v=(r[n//4]-ctr);v=(v-u*v.dot(u)).normalized()
            for i in seq:
                d=r[i]-ctr;uv.append((u.dot(d),v.dot(d)))
    return item(name,[p for r in rows for p in r],polys,uv,key,tier,smooth,subdiv)
def ring(x,f,h,w,d,r,k=3,a=0,camber=0):
    r=min(r,w*.496,d*.496);pts=[]
    # Start on the back-left arc. Concave front / flared cheek profiles keep straight reveals.
    for j in range(4):
        for i in range(k+1):
            t=(j+i/k)*pi*.5
            u=(w*.5-r)*(1 if j in (0,3) else -1)+r*cos(t)
            v=(d*.5-r)*(1 if j in (0,1) else -1)+r*sin(t)
            pts.append((x+u*cos(a)-v*sin(a),-f+v*cos(a)+u*sin(a),h+camber*(1-(2*u/w)**2)))
    return pts
def loft(name,x,f,profile,key,k=3,tier=0,angle=0,subdiv=0):
    return hull(name,[ring(x,f+(row[4] if len(row)>4 else 0),*row[:4],k,angle,row[5] if len(row)>5 else 0) for row in profile],key,tier,subdiv=subdiv)
def edge(name,x,f,h,w,d,th,r,key,k=2,tier=0,b=0,angle=0):
    b=min(b,r*.893,th*.493,w*.165,d*.165)
    P=[(h,w,d,r),(h+th,w,d,r)]
    if b>.00026:P=[(h,w-2*b,d-2*b,r-b),(h+b,w,d,r),(h+th-b,w,d,r),(h+th,w-2*b,d-2*b,r-b)]
    return loft(name,x,f,P,key,k,tier,angle)
def spin(name,x,f,prof,key,n=16,tier=0,angle=0,aspect=1,lip=0,caps=True):
    rows=[]
    for j,(r,h) in enumerate(prof):
        loop=[]
        for i in range(n):
            t=i*TAU/n
            u=r*cos(t);v=r*sin(t)*aspect
            pull=max(0.,(1.-((len(prof)-1)*.65-j)**2*.13))*max(0.,-cos(t))**9*lip
            u-=pull
            loop.append((x+u*cos(angle)-v*sin(angle),-f+v*cos(angle)+u*sin(angle),h+pull*.61))
        rows.append(loop)
    return hull(name,rows,key,tier,caps=caps)
def tube(name,path,r,key,n=8,tier=0):
    """Parallel transported circular sections along the requested path. (x, front, z)"""
    pts=[Vector((x,-f,h)) for x,f,h in path];rows=[];u=None
    for j,c in enumerate(pts):
        z=(pts[min(len(pts)-1,j+1)]-pts[max(0,j-1)]).normalized()
        if u is None:u=Vector((1,0,0) if abs(z.x)<.827 else (0,1,0))
        u=(u-z*u.dot(z)).normalized();v=z.cross(u)
        radius=r[j] if isinstance(r,(tuple,list)) else r
        rows.append([c+radius*(u*cos(i*TAU/n)+v*sin(i*TAU/n)) for i in range(n)])
    return hull(name,rows,key,tier)
def arc(A,B,C,D,n):
    return [tuple(p*(1-i/n)**3+3*q*i/n*(1-i/n)**2+3*r*(i/n)**2*(1-i/n)+s*(i/n)**3 for p,q,r,s in zip(A,B,C,D)) for i in range(n+1)]
def badge(name,x,f,h,w,d,tag,tier=1,radius=0):
    # Flat / cylindrical water transfer. Decals are on their own 0..1 island.
    n=6 if radius else 1;pts=[];polys=[];uv=[]
    for j in range(2):
        for i in range(n+1):
            t=(i/n-.5)*w;v=0.
            if radius:v=(cos(t/radius)-1)*radius;t=radius*sin(t/radius)
            pts.append((x+t,-f-v,h+(j-.5)*d))
    for i in range(n):
        polys.append([i,i+1,i+n+2,i+n+1]);u=i/n;v=(i+1)/n
        uv.extend([(u,0),(v,0),(v,1),(u,1)])
    return item(name,pts,polys,uv,'tag'+str(tag),tier)
def face(name,x,f,h,r,depth,key,n=16,tier=1):
    return tube(name,[(x,f,h),(x,f+depth,h)],r,key,n,tier)
def dial(x,f,h):
    face('压力表  ·  深嵌圈',x,f,h,.069,.012,'gap',32,0)
    tube('压力表  ·  旋压黄铜',[(x,f+t,h) for t in [.007,.014,.018,.022,.024]], [.068,.069,.067,.065,.06],'br',36)
    face('压力表  ·  陶白内胆',x,f+.023,h,.0568,.002,'c',36,0)
    pts=[(x,-f-.0257,h)];uv=[];faces=[];tc=[(.5,.5)]
    for j in range(36):
        a=j*TAU/36;pts.append((x+.055*cos(a),-f-.0257,h+.055*sin(a)))
        tc.append((.5+.5*cos(a),.5+.5*sin(a)))
    for j in range(36):
        t=[0,j+1,(j+1)%36+1];faces.append(t);uv.extend(tc[i] for i in t)
    item('压力表  ·  0–16 bar',pts,faces,uv,'tag1',0)
    tube('压力表  ·  珊瑚指针',[(x-.005,f+.027,h-.011),(x,f+.027,h),(x+.014,f+.027,h+.038)],[.003,.0027,.00086],'foil2',6,1)
    face('压力表  ·  指针帽',x,f+.027,h,.005,.002,'black',12)

# 01 · arched press frame, folded drip tray and oil-dark seals.
X,F,H=-.868,-3.821,1.017
section('01   珀澜  ·  双头机外壳',X,F,H)
for s in (-1,1):
    for q in (-1,1):
        spin('调平脚',s*.394,q*.209,[(.043,0),(.047,.007),(.042,.028),(.037,.036),(.039,.046)],'rub',12)
        spin('脚座锁圈',s*.394,q*.209,[(.045,.024),(.045,.037)],'ni',12,1)
loft('冲压底盘',0,0,[(.034,.884,.491,.071),(.042,.97,.563,.082),(.056,1.013,.600,.086),(.082,1.022,.613,.084),(.096,1.015,.61,.08)],'a',4,subdiv=1)
edge('底盘  ·  翻口',0,0,.094,1.018,.612,.009,.08,'br',4)
edge('接水盘  ·  集水槽',0,.088,.102,.928,.4,.008,.046,'gap',3)
for s in (-1,1):
    edge('接水盘  ·  立边',s*.47,.067,.103,.024,.396,.019,.01,'ni',2,b=.004)
edge('接水盘  ·  卷边',0,.275,.103,.919,.018,.019,.008,'ch',2,b=.003)
for k in range(-16,17):
    # Folded grating, staggered drain slot left open at back.
    u=k*.027
    edge('接水盘  ·  栅齿',u,.086,.109,.016,.353-.003*max(abs(k)-13,0)**2,.008,.007,'ni',1,1)
for q in (-1,1):edge('栅架横梁',0,.093+q*.134,.105,.896,.02,.008,.007,'black',1)
loft('承压背柱',0,-.199,[(.103,.979,.193,.064),(.139,.975,.184,.067),(.258,.967,.187,.07,-.003),(.351,.98,.258,.085,.029),(.416,.993,.389,.116,.085),(.472,.994,.477,.121,.127)],'b',4,subdiv=1)
for s in [-1,1]:
    # Swept scimitar wing with a shoulder and a matching timber veneer.
    for wood in [False,True]:
        profile=[(.102,.084,.286,.039,-.146),(.126,.087,.273,.04,-.155),(.184,.09,.24,.043,-.174),(.271,.093,.263,.044,-.163),(.328,.102,.347,.044,-.123),(.382,.116,.464,.056,-.068),(.423,.129,.532,.062,-.037)]
        if wood:profile=[(h+.001,w*.42,d*.786,r*.43,dy+.019) for h,w,d,r,dy in profile]
        loft('舷翼  ·  胡桃饰板' if wood else '舷翼  ·  弧托',s*(.493 if wood else .454),0,profile,'wal' if wood else 'a',3,subdiv=1)
    for h,f in [(.159,-.169),(.342,-.098)]:
        tube('翼板  ·  内六角',[(s*.498,f,h),(s*.519,f,h)],.009,'br',6,1)
loft('内壁  ·  镜面折板',0,-.099,[(.119,.84,.021,.009),(.142,.866,.021,.009),(.238,.862,.025,.01),(.302,.852,.036,.014,.021),(.363,.872,.04,.014,.078)],'ni',2)
edge('冲煮区  ·  下洗光',0,.104,.397,.771,.081,.012,.039,'lamp',3)
loft('肩线  ·  拉丝裙边',0,-.015,[(.401,.898,.427,.075),(.41,1.012,.498,.089),(.426,1.054,.542,.098)],'ni',4)
loft('珀澜  ·  连续倒角蒙皮',0,-.014,[(.421,1.04,.529,.098),(.427,1.068,.554,.103),(.446,1.087,.568,.111),(.503,1.093,.572,.116),(.56,1.078,.57,.107),(.582,1.052,.552,.099),(.59,1.016,.525,.085)],'a',5,subdiv=1)
edge('罩壳  ·  折光线',0,-.014,.578,1.062,.563,.011,.094,'br',4,b=.002)
loft('上盖  ·  贝白搪瓷',0,-.015,[(.588,1.044,.548,.092),(.596,1.041,.546,.091),(.611,1.015,.525,.089),(.617,.991,.503,.082)],'c',4)
edge('杯架  ·  导热板',0,-.016,.617,.926,.463,.007,.072,'ni',4)
for q in (-1,1):
    a=.191*q-.016
    for s in (-1,1):
        spin('杯架  ·  柱脚',s*.436,a,[(.012,.623),(.012,.631),(.007,.635),(.007,.677)],'br',10,1)
    tube('杯架  ·  防滑围栏',[(-.439,a,.675),(.439,a,.675)],.0065,'br',8)
for s in (-1,1):tube('杯架  ·  回角',[(s*.436,-.206,.675),(s*.436,.175,.675)],.0065,'br',8)
for j in range(-4,5):
    edge('杯架  ·  散热缝',0,j*.043-.017,.623,.776,.007,.002,.003,'black',1,1)
edge('仪表  ·  弧角底衬',0,.265,.437,.795,.037,.129,.017,'bz',3,b=.008)
edge('仪表  ·  釉面嵌板',0,.277,.443,.775,.026,.117,.012,'c',3,b=.005)
dial(0,.288,.502)
for s in (-1,1):
    face('蒸汽阀  ·  锁环',s*.46,.248,.5,.049,.023,'ch',20,0)
    tube('蒸汽阀  ·  电木',[(s*.46,t,.5) for t in [.271,.284,.302,.331,.338]],[.03,.039,.044,.043,.031],'wal',16)
    face('蒸汽阀  ·  饰片',s*.46,.337,.5,.023,.003,'br',16)
    for k in range(8):
        a=k*pi/4
        tube('蒸汽阀  ·  防滑纹',[(s*.46+.043*cos(a),f,.5+.043*sin(a)) for f in [.296,.331]],.0022,'bz',5,1)
    edge('定量键  ·  琴键座',s*.227,.289,.476,.246,.012,.065,.005,'b',2,b=.002)
    for j in range(4):
        x=s*.227+(j-1.5)*.055
        face('定量键  ·  镀环',x,.295,.509,.022,.014,'br',12,0)
        face('定量键  ·  陶键',x,.309,.509,.016,.005,'c',12,0)
        badge('定量键  ·  单杯',x,.3146,.509,.021,.021,8)
        face('定量键  ·  状态',x,.29,.46,.0041,.003,'led' if (j==2 and s<0) or (s>0 and j==0) else 'gap',8)
    for q in (-1,1):face('内六角  ·  面板',s*.368,.29,.501+q*.036,.005,.002,'bz',6)
badge('机身  ·  珍珠贝号',0,.309,.068,.176,.041,2)
# 02 · E61-style flange shoulders, bayonet mounts, articulated steam wands and open cups.
section('02   萃取总成  ·  双流嘴与蒸汽',X,F,H)
for s in [-1,1]:
    u=s*.207;v=.134
    spin('组头  ·  密封座',u,v,[(.081,.367),(.089,.375),(.089,.395),(.095,.401),(.095,.411)],'black',20)
    spin('组头  ·  旋压钢',u,v,[(.061,.311),(.074,.317),(.076,.329),(.076,.344),(.068,.349),(.068,.364),(.078,.369),(.078,.377)],'ch',20)
    spin('组头  ·  卡口',u,v,[(.081,.339),(.083,.343),(.083,.362),(.078,.367)],'br',20)
    spin('分流嘴  ·  杯托',u,v,[(.017,.278),(.019,.292),(.047,.298),(.066,.31),(.067,.319)],'ni',16)
    for q in [-1,1]:
        tube('分流嘴  ·  弯管',[(u,v,.286),(u+q*.014,v,.281),(u+q*.019,v,.272),(u+q*.019,v,.259)],[.008,.008,.007,.006],'ch',8,1)
    def port(t):return (u+s*t*.358,v+t*.933,.333-.084*t)
    tube('粉柄  ·  镀铬连接颈',[port(t) for t in [.039,.092,.116,.123]],[.019,.016,.021,.021],'ch',12)
    tube('粉柄  ·  黄铜箍',[port(t) for t in [.117,.128]],.022,'br',12,1)
    tube('粉柄  ·  木制握把',[port(t) for t in [.127,.135,.154,.211,.23,.244,.248]],[.02,.022,.023,.021,.024,.021,.017],'wal',14)
    tube('粉柄  ·  封尾',[port(t) for t in [.247,.251]],.016,'br',12,1)
    tube('万向节  ·  球窝',[(s*.437,.154,h) for h in [.341,.349,.364,.381,.398,.415]],[.012,.024,.032,.03,.021,.019],'ch',12)
    path=arc((s*.437,.154,.355),(s*.448,.278,.302),(s*.524,.255,.252),(s*.442,.313,.182),10)
    tube('蒸汽杆  ·  冷触弯管',path,.008,'ch',9)
    tube('蒸汽杆  ·  握套',path[2:6],[.014,.016,.016,.014],'rub',9,1)
    tube('蒸汽杆  ·  喷头',[path[-1],(s*.437,.316,.175),(s*.425,.322,.163)],[.01,.012,.01],'ni',9,1)
# Right group is idle, the left one holds a double shot.
def cup(x,f,h,s,flip=False,lacquer='glaze',tier=0):
    rows=[(.026,0),(.032,.003),(.032,.01),(.045,.019),(.055,.04),(.061,.079),(.06,.086),(.054,.087),(.05,.042),(.04,.026),(.024,.017)]
    if flip:rows=[(r,.087-h0) for r,h0 in rows[::-1]]
    spin('浓缩杯  ·  杯沿',x,f,[(r,h+v) for r,v in rows],lacquer,14,tier)
    loop=arc((x+s*.054,f,h+.069),(x+s*.107,f,h+.082),(x+s*.09,f,h+.024),(x+s*.045,f,h+.024),7)
    if flip:loop=[(u,v,2*h+.087-w) for u,v,w in loop]
    tube('浓缩杯  ·  弯耳',loop,.006,lacquer,6,tier)
    y=h+(.011 if flip else .075)
    spin('浓缩杯  ·  釉下青线',x,f,[(.061,y),(.0611,y+.003)],'b',14,1,caps=False)
cup(-.207,.134,.117,-1)
spin('浓缩  ·  油脂',-.207,.134,[(.051,.184),(.055,.187),(.054,.188)],'coffee',18,1)
for k,(x,f,s) in enumerate([(-.318,.071,-1),(-.15,.071,1),(.16,.071,1),(.31,.071,1),(-.047,-.087,-1)]):
    cup(x,f,.624,s,True,'glaze' if k!=4 else 'a',1)

# 03 · a cast, setback motor housing. Fluted collar under a measured bean hopper.
section('03   研磨  ·  豆仓与接粉叉',X+.849,F+.023,H,-.12)
edge('磨豆机  ·  隔振垫',0,0,0,.325,.43,.014,.078,'gap',3)
loft('磨豆机  ·  底座',0,0,[(.012,.318,.433,.073),(.022,.342,.452,.082),(.044,.344,.453,.082),(.057,.323,.442,.077)],'a',3)
edge('接粉盘  ·  翻口',0,.115,.057,.246,.181,.012,.045,'bz',3,b=.005)
edge('接粉盘  ·  内胆',0,.115,.069,.226,.166,.006,.041,'black',3)
loft('磨豆机  ·  后掠机身',0,-.091,[(.052,.274,.265,.098),(.075,.253,.239,.089),(.16,.218,.223,.082,-.013),(.23,.215,.229,.082,-.01),(.301,.239,.303,.089,.027),(.33,.266,.36,.088,.051),(.387,.272,.371,.092,.056),(.436,.268,.366,.089,.054),(.46,.238,.294,.079,.029)],'a',4,subdiv=1)
spin('刀盘  ·  前座',0,-.063,[(.112,.439),(.129,.459),(.13,.474),(.122,.482)],'ni',22)
spin('刀盘  ·  微调',0,-.063,[(.124,.48),(.144,.483),(.144,.51),(.135,.514)],'rub',24)
for k in range(24):
    a=k*TAU/24
    tube('研磨刻度',[(.144*cos(a),-.063+.144*sin(a),y) for y in [.486,.495 if k%3 else .508]],.002,'br',4,1)
spin('刀盘  ·  黄铜领',0,-.063,[(.121,.514),(.124,.526),(.112,.536),(.073,.539)],'br',22)
spin('防静电豆仓',0,-.063,[(.063,.534),(.067,.558),(.133,.651),(.138,.68),(.14,.777),(.134,.79)],'glass',26,2,caps=False)
spin('豆仓  ·  焙豆层',0,-.063,[(.057,.533),(.061,.56),(.124,.65),(.13,.677),(.131,.715),(.115,.719),(.051,.733)],'bean',22)
spin('豆仓  ·  胡桃木盖',0,-.063,[(.14,.781),(.147,.788),(.148,.796),(.139,.806),(.09,.813),(.021,.815)],'wal',22)
spin('盖沿  ·  避光胶圈',0,-.063,[(.141,.776),(.142,.784)],'gap',22)
# Cleft, irregular roasted beans. The central crease and shoulders are integrated in each cross section.
for k in range(55):
    theta=k*2.3999
    layer=k//23
    r=[.112,.113,.091][layer] if k<46 else (.031+.049*((k-46)%3)*.762)
    h=[.676,.708,.73][layer]+rng.uniform(-.005,.005)
    centre=Vector((r*cos(theta),.063+r*sin(theta),h))
    tilt=Quaternion((0,0,1),theta+pi/2)@Quaternion((1,0,0),rng.uniform(-1.122,.897))@Quaternion((0,1,0),rng.uniform(-.9,.91))
    rows=[]
    for t,m in [(-.016,.48),(-.009,.92),(.006,1.),(.015,.55)]:
        rows.append([centre+tilt@Vector((t,y*m,z*m)) for y,z in [(0,-.009),(.009,-.005),(.011,.002),(.006,.008),(.001,.004),(-.005,.009),(-.011,.003),(-.009,-.005)]])
    hull('焙豆  ·  裂槽',rows,rng.choice(['bean2','bean3','bean']),1)
edge('磨豆机  ·  数显座',0,.145,.344,.178,.03,.079,.014,'br',3,b=.006)
badge('磨豆机  ·  数显',0,.161,.383,.155,.062,3,0)
tube('落粉喉',[(0,.107,.337),(0,.133,.302),(0,.152,.268),(0,.156,.251)],[.038,.031,.026,.025],'ni',14)
tube('落粉喉  ·  防静电圈',[(0,.155,.26),(0,.157,.248)],.026,'rub',14,1)
for s in [-1,1]:
    tube('接粉叉',[(s*.043,.009,.158),(s*.059,.068,.169),(s*.064,.135,.176),(s*.067,.194,.184)],.009,'ch',7)
spin('接粉杯  ·  空杯',0,.139,[(.045,.075),(.05,.082),(.054,.174),(.067,.187),(.065,.193),(.06,.19),(.048,.169),(.044,.088)],'black',16)
badge('磨豆  ·  嵌章',0,.193,.13,.061,.023,2,1,.054)
# 04 · Tamping corner. Steel pitcher has a hollow lip and a raised pouring point.
section('04   压粉  ·  奶缸与抹布',X-.915,F,H)
edge('压粉垫  ·  防滑胶',0,0,0,.604,.644,.015,.04,'rub',3,b=.004)
for k in range(-4,5):edge('压粉垫  ·  排水槽',k*.061,0,.015,.004,.592,.002,.0016,'gap',1,1)
x,f=-.118,-.105
spin('奶缸  ·  拉花嘴',x,f,[(.074,.017),(.093,.023),(.096,.056),(.079,.165),(.075,.195),(.071,.193),(.072,.171),(.09,.063),(.077,.028)],'ch',23,lip=.036)
tube('奶缸  ·  折耳',[(x+.068,f,.176),(x+.133,f,.172),(x+.145,f,.154),(x+.137,f,.081),(x+.114,f,.069),(x+.089,f,.067)],.008,'ni',7)
spin('压粉座',.139,.145,[(.079,.016),(.083,.021),(.083,.039),(.064,.042)],'black',16)
spin('压粉器  ·  底板',.139,.145,[(.06,.042),(.064,.048),(.064,.064),(.061,.068),(.029,.069)],'ni',18)
spin('压粉器  ·  黑胡桃',.139,.145,[(.028,.068),(.029,.087),(.022,.099),(.021,.118),(.033,.139),(.052,.156),(.053,.17),(.046,.181),(.031,.187)],'wal',16)
spin('压粉器  ·  铜标',.139,.145,[(.021,.187),(.02,.19)],'br',14,1)
spin('布粉器',.142,-.115,[(.061,.017),(.064,.023),(.064,.038),(.061,.044)],'ch',16)
spin('布粉器  ·  滚花',.142,-.115,[(.062,.044),(.062,.073),(.058,.081)],'rub',16)
for k in range(2):
    u=-.123+.006*k;v=.178+.017*k;h=.017+.029*k
    loft('擦拭巾  ·  返折',u,v,[(h,.214,.18,.013),(h+.009,.229,.196,.018),(h+.02,.227,.195,.02),(h+.028,.211,.181,.017)],'linen',2,angle=.137-.041*k)
    for q in [-1,1]:
        tube('擦拭巾  ·  缎边',[(u+q*.073+.022*t,v-.093+.181*t,h+.0284) for t in [0,.5,1]],.0018,'c',5,1)

# 05 · back wall. All modules stop short of the jambs and the right-hand live pour-over rig.
section('05   后场  ·  灰岩与青釉砖')
edge('踢脚  ·  内收',0,-3.891,0,4.238,1.193,.093,.095,'black',3)
edge('柜身  ·  胡桃实木',0,-3.915,.093,4.441,1.261,.819,.069,'wal',3)
edge('柜身  ·  拉手暗槽',0,-3.282,.101,4.341,.031,.801,.01,'gap',1)
edge('腰檐  ·  垫片',0,-3.891,.911,4.458,1.345,.023,.083,'br',3)
loft('台面  ·  贝壳灰岩',0,-3.891,[(.933,4.477,1.351,.099),(.941,4.509,1.374,.104),(.999,4.528,1.394,.106),(1.01,4.521,1.385,.102),(1.017,4.502,1.369,.101)],'top',4)
# Five paired drawer modules, finger pulls seated on steel spacers.
for j in range(-2,3):
    u=j*.861
    for k,(h,d) in enumerate([(.122,.526),(.685,.19)]):
        edge('内嵌面  ·  胡桃木',u,-3.246,h,.854,.053,d,.015,'oak' if k else 'wal',2,b=.006)
        edge('内嵌面  ·  拉手',u,-3.203,h+d-.012,.733,.041,.009,.004,'br',1,1)
        if k==0:
            for s in [-1,1]:
                edge('内嵌面  ·  青铜回纹',u+s*.382,-3.218,h+.047,.004,.004,.426,.001,'bz',1,1)
edge('墙板  ·  阴缝',0,-4.683,.93,4.45,.243,2.085,.028,'wall',2)
for j in range(21):
    for i in range(4):
        edge('手制釉砖',.211*(j-10),-4.552,1.019+i*.317,.207,.037,.312,.007,
             rng.choice(['tile','tile','tile','tile2','tile3']),1,b=.004)
edge('墙板  ·  铜挡水',0,-4.531,1.017,4.45,.027,.041,.009,'bz',2,b=.003)
for s in [-1,1]:
    edge('边框  ·  黄铜竖线',2.237*s,-4.498,1.016,.046,.148,2.818,.012,'br',2)
    edge('开架  ·  斜切封板',s*2.158,-4.313,2.336,.081,.497,.68,.029,'wal',2,b=.013)
    for j in [.809,1.911]:
        tube('层板  ·  支座',[(j*s,-4.536,2.016),(j*s,-4.529,2.207),(j*s,-4.486,2.265),(j*s,-4.127,2.277)],.014,'br',7)
        tube('层板  ·  斜撑',[(j*s,-4.536,2.057),(j*s,-4.269,2.274)],.009,'br',7,1)
edge('层板  ·  细工榫接',0,-4.303,2.29,4.466,.514,.074,.033,'wal',3,b=.009)
edge('层板  ·  黄铜包边',0,-4.047,2.307,4.393,.011,.029,.005,'br',2)
edge('层板  ·  灯槽',0,-4.199,2.264,4.207,.127,.026,.012,'bz',2)
edge('层板  ·  漫射屏',0,-4.2,2.259,4.166,.095,.012,.005,'lamp',2)
edge('层板  ·  防眩回边',0,-4.132,2.246,4.173,.009,.038,.004,'br',2)
edge('开架  ·  顶板',0,-4.337,3.005,4.411,.473,.062,.029,'wal',2,b=.009)
edge('开架  ·  阅读灯',0,-4.183,2.991,4.262,.071,.014,.009,'lamp',2)
edge('开架  ·  顶板压线',0,-4.096,3.018,4.388,.019,.028,.008,'br',2)
for j in [-1.047,.466,1.153]:
    edge('开架  ·  分隔',j,-4.325,2.364,.049,.462,.641,.019,'oak',2,b=.008)
for y in (3.088,3.983):
    edge('菜单  ·  上下嵌条',0,-4.637,y,3.718,.18,.032,.013,'br',2,b=.004)
for s in [-1,1]:
    edge('菜单  ·  竖边',1.84*s,-4.637,3.119,.038,.182,.866,.012,'br',2,b=.004)
section('06   烘焙架  ·  豆袋、滤纸与封罐')
def bag(x,f,h,a,key,tag,r=1):
    P=[(.0,.208,.131,.029),(.027,.236,.148,.033),(.136,.237,.154,.035),(.206,.229,.154,.032),(.302,.208,.106,.022),(.371,.225,.021,.009),(.417,.23,.014,.005)]
    loft('咖啡软袋  ·  侧褶',x,f,[(h+y*r,w,d,q) for y,w,d,q in P],key,2,angle=a)
    edge('咖啡软袋  ·  封口',x,f,h+.389*r,.239,.021,.015,.005,'bz',1,1,angle=a)
    badge('咖啡软袋  ·  产地条',x+.081*sin(a),f+.081*cos(a),h+.146*r,.136,.153,tag,0).rotation_euler.z=0
    # Rotate the label around the pouch, preserving the 3 mm tab clearance.
    ob=collection.objects[-1]
    for v in ob.data.vertices:
        u=v.co.x-x-.081*sin(a)
        v.co.x=x+.081*sin(a)+u*cos(a)
        v.co.y=-f-.081*cos(a)+u*sin(a)
for j,(x,a,k,t) in enumerate([(-.862,.101,'foil2',4),(-.594,-.062,'foil',5),(-.31,.019,'foil3',6),(.022,-.144,'foil',5),(.285,-.018,'foil',5)]):
    bag(x,-4.237+.061*cos(j*3.112),2.364,a,k,t,.956+.076*(j%3))
for j in range(3):
    x=-1.886+.317*j;z=-4.309+.038*sin(j*2.42);h=2.364;d=[.344,.428,.281][j]
    spin('密封罐  ·  卷边',x,z,[(.114,h),(.127,h+.008),(.131,h+.026),(.131,h+d-.009),(.126,h+d)],['c','a','c'][j],17)
    spin('密封罐  ·  接缝',x,z,[(.129,h+d),(.129,h+d+.008)],'gap',16,1)
    spin('密封罐  ·  木盖',x,z,[(.135,h+d+.008),(.139,h+d+.017),(.136,h+d+.041),(.113,h+d+.049)],'wal',17)
    spin('密封罐  ·  提扣',x,z,[(.022,h+d+.05),(.023,h+d+.072)],'br',12,1)
    badge('密封罐  ·  烘焙标',x,z+.134,h+d*.548,.137,.078,9,1,.134)
for j in range(2):
    for k in range(3-j):
        x=1.417+.44*j+.008*sin(k*9+j);z=-4.276+.012*k;h=2.364+.067*k
        spin('手冲架  ·  滤杯',x,z,[(.068,h),(.101,h+.013),(.1,h+.031),(.069,h+.041),(.147,h+.176),(.14,h+.184),(.062,h+.055)],['glaze','a'][j],14)
        path=arc((x+.119,z,h+.154),(x+.194,z,h+.168),(x+.204,z,h+.056),(x+.078,z,h+.076),5)
        tube('手冲架  ·  把手',path,.011,'glaze',6,1)
for j in range(12):
    x=.802+.005*j;z=-4.255;h=2.364+j*.012
    spin('扇形滤纸  ·  边口',x,z,[(.041,h),(.164,h+.198),(.161,h+.201)],'foil' if j%3 else 'c',12,tier=0 if j in (0,11) else 1,aspect=.54)
# 07 · cash desk. Top and till label use the exact existing elevations.
section('07   收银台  ·  悬挑与弧角格栅')
edge('下衬  ·  内收踢脚',0,0,0,3.845,.982,.099,.455,'black',5)
edge('下衬  ·  铜脚线',0,0,.077,3.914,1.005,.033,.469,'br',5)
loft('弧柜  ·  细木工骨架',0,0,[(.108,4.037,1.061,.491),(.136,4.151,1.094,.492),(.902,4.151,1.094,.492),(.916,4.161,1.094,.49)],'b',6)
# A smooth sign field occupies exactly the reserved 1.68 m zone.
edge('招牌  ·  铜衬',0,.544,.225,1.934,.029,.606,.013,'br',2,b=.006)
edge('招牌  ·  深青嵌面',0,.559,.234,1.918,.02,.587,.009,'a',2,b=.005)
for s in [-1,1]:
    for j in range(20):
        if j<9:x=.998+j*.068;f=.549;a=0
        else:
            a=(j-8.31)*pi/22;x=1.582+.495*sin(a);f=.054+.495*cos(a)
        edge('收银  ·  弧角竖梃',s*x,f,.162,.038,.032,.714,.015,'oak' if j%5 else 'br',2,angle=s*a)
edge('收银  ·  下洗光',0,0,.912,4.177,1.127,.011,.502,'lamp',6)
edge('收银  ·  金属暗带',0,0,.923,4.226,1.171,.031,.519,'bz',6)
edge('收银  ·  黄铜收口',0,0,.954,4.244,1.177,.011,.524,'br',6)
loft('收银  ·  贝壳灰岩',0,0,[(.965,4.28,1.178,.521),(.98,4.34,1.203,.532),(.991,4.362,1.216,.54),(1.031,4.362,1.216,.54),(1.041,4.353,1.207,.537),(1.046,4.332,1.192,.532)],'top',8)
# 08 · crimped dripper, folded filter and the two borosilicate servers.
# Pour-demo axis x=1.404 and the animated stream / kettle are owned by Mall10.
section('08   手冲台  ·  玻璃壶与陶瓷滤架',1.083,F,H)
edge('手冲台  ·  防滑垫',0,0,0,1.421,.607,.011,.072,'gap',3)
edge('手冲台  ·  端纹板',0,0,.011,1.514,.678,.065,.083,'wal',4,b=.012)
edge('手冲台  ·  嵌条',0,.341,.031,1.33,.006,.007,.002,'br',1)
badge('手冲台  ·  烘焙标',0,.343,.048,.137,.034,2,1)
for s in [-1,1]:
    x=s*.321
    # Same inside profile as the animated liquid. Finite lip and pronounced asymmetric pour spout.
    spin('玻璃壶  ·  软木垫',x,0,[(.164,.076),(.169,.079),(.168,.084)],'bz',24)
    glass=[(.113,.084),(.131,.086),(.139,.092),(.145,.111),(.147,.132),(.146,.151),
           (.137,.188),(.121,.244),(.105,.287),(.099,.313),(.101,.329),
           (.111,.346),(.114,.357),(.114,.362),(.109,.364),(.106,.359),(.105,.347),
           (.096,.332),(.094,.312),(.099,.285),(.116,.24),(.131,.187),(.14,.151),
           (.141,.133),(.139,.111),(.13,.097),(.111,.094)]
    rings=[]
    for r,y in glass:
        pts=[]
        for i in range(26):
            t=i*TAU/26
            pull=(max(0.,-cos(t))**11)*max(0.,(y-.316)/.048)
            pts.append((x+r*cos(t)-.039*pull,r*sin(t),y+.018*pull))
        rings.append(pts)
    hull('玻璃壶  ·  导流嘴与厚沿',rings,'glass',2)
    spin('玻璃壶  ·  银扣',x,0,[(.109,.286),(.101,.309),(.101,.322)],'ni',24,caps=False)
    spin('玻璃壶  ·  滴水线',x,0,[(.103,.307),(.103,.312)],'br',24,1,caps=False)
    spin('玻璃壶  ·  玻璃底沿',x,0,[(.139,.093),(.141,.098)],'glass',24,2,caps=False)
    # Bent, two-point ear, anchored to collar and heel. The inner opening remains clear.
    path=arc((x+.099,0,.302),(x+.235,0,.343),(x+.227,0,.273),(x+.217,0,.216),7)
    path+=arc((x+.217,0,.216),(x+.209,0,.16),(x+.194,0,.143),(x+.141,0,.151),6)[1:]
    tube('玻璃壶  ·  曲木提耳',path,[.016,.015,.015,.016,.017,.017,.017,.017,.016,.015,.014,.013,.012,.012],'wal',8)
    for a,b,h in [(.089,.123,.303),(.133,.156,.152)]:
        tube('玻璃壶  ·  锁扣',[(x+a,0,h),(x+b,0,h)],.014,'br',10)
    for i in range(6):
        y=.147+i*.022;rad=[.149,.144,.138,.132,.126,.119][i]
        arcpts=[(x+rad*sin(t),rad*cos(t),y) for t in [-.58,-.47,-.324 if i%2 else -.232]]
        tube('玻璃壶  ·  刻度',arcpts,.0017,'c',4,1)
    if s<0:
        spin('玻璃壶  ·  熟咖啡',x,0,[(.111,.0945),(.128,.098),(.137,.115),(.139,.135),(.137,.151),(.128,.187),(.122,.208),(.121,.212)],'bean2',24)
        spin('玻璃壶  ·  薄油脂',x,0,[(.123,.209),(.122,.214),(.118,.211)],'coffee',24,1,caps=False)
    # Rear cantilever keeps handle and mouth fully usable.
    u=x+.193;f=-.177
    spin('滤架  ·  底座',u,f,[(.051,.076),(.051,.083),(.047,.098),(.024,.106)],'br',16)
    spin('滤架  ·  拉丝柱',u,f,[(.018,.103),(.016,.695),(.016,.711),(.012,.714)],'br',14)
    spin('滤架  ·  滑套',u,f,[(.024,.524),(.025,.589),(.022,.597)],'black',14)
    tube('滤架  ·  锁止钮',[(u+.022,f,.559),(u+.049,f,.559)],.011,'br',8,1)
    tube('滤架  ·  斜托',[(u,f,.556),(x+.119,-.095,.556),(x+.086,-.062,.556)],.013,'br',9)
    spin('滤架  ·  承托圈',x,0,[(.108,.539),(.111,.543),(.111,.557),(.104,.563),(.091,.563),(.091,.539)],'br',24,caps=False)
    # Pressed flutes in two offset passes. Rim, heel and inner wall share real shell thickness.
    profiles=[(.029,.467,0),(.038,.477,0),(.039,.495,0),(.081,.541,.004),(.108,.58,.006),
              (.151,.667,.008),(.155,.685,.002),(.156,.69,0),(.152,.696,0),(.144,.694,0),
              (.14,.68,0),(.129,.662,0),(.069,.553,0),(.021,.495,0),(.019,.467,0)]
    rings=[]
    for radius,y,amp in profiles:
        row=[]
        for t in (i*TAU/42 for i in range(42)):
            rr=radius+amp*cos(t*14)
            row.append((x+rr*cos(t+(y-.541)*1.893),rr*sin(t+(y-.541)*1.893),y))
        rings.append(row)
    hull('滤杯  ·  十四道螺旋纹',rings,'glaze' if s>0 else 'a',0,caps=False)
    spin('滤杯  ·  足环',x,0,[(.038,.469),(.039,.481),(.026,.48),(.019,.468)],'bz',18,1,caps=False)
    spin('滤杯  ·  柱托',x,0,[(.109,.563),(.11,.571),(.102,.574),(.08,.563)],'c' if s>0 else 'a',24,caps=False)
    tube('滤杯  ·  弧形柄',arc((x+.139,0,.659),(x+.229,0,.684),(x+.184,0,.548),(x+.095,0,.585),8),.01,'glaze' if s>0 else 'a',7)
    spin('滤杯  ·  褶纸',x,0,[(.039,.536),(.132,.669),(.14,.701),(.137,.714),(.133,.699),(.113,.668),(.051,.582)],'foil',20)
    spin('滤杯  ·  咖啡粉床',x,0,[(.061,.591),(.111,.655),(.117,.669),(.096,.673),(.058,.671)],'bean',22)


def correct_tile(obj):
    if obj.type!='MESH' or not obj.name.startswith('手制釉砖'):return False
    # Restrict normal weighting to the 84 glazed pieces; keep the bevels.
    m=obj.modifiers.get('釉砖 · 大面加权') or obj.modifiers.new('釉砖 · 大面加权','WEIGHTED_NORMAL')
    m.mode='FACE_AREA'
    m.weight=50
    m.keep_sharp=True
    m.thresh=.01
    return True

tile_count=sum(correct_tile(ob) for ob in scene.objects)
assert tile_count==84, tile_count

# Preserve the local pivot for editable subassemblies and leave a usable solid viewport.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active;view.shading.color_type='MATERIAL';view.overlay.show_floor=False
            view.overlay.show_extras=False;view.region_3d.view_distance=4.08;view.region_3d.view_location=(0,3.821,1.63)
            view.region_3d.view_rotation=Quaternion((0,0,1),-.34)@Quaternion((1,0,0),1.336)
print('Blender',bpy.app.version_string,'objects',len(scene.objects),'materials',len(M))
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'珀澜·中庭咖啡.blend'),compress=False)
