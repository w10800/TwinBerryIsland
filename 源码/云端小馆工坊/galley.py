"""Cloud Kitchen. Recoverable equipment, Blender 4.5 LTS. Metres, -Y toward staff.
Run to rebuild the initial master. For edits on the saved file use export.py.
"""
from math import sin,cos,sqrt,pi,atan2,hypot,exp
from pathlib import Path
import os,random,sys
for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS'):os.environ[key]='1'
import bpy
from mathutils import Vector,Quaternion
HERE=Path(__file__).resolve().parent
perle=Path(sys.argv[1]) if len(sys.argv)>1 else HERE.parent/'中庭咖啡工坊'/'珀澜·中庭咖啡.blend'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else HERE/'云端小馆·分餐与制饮.blend'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
scene.unit_settings.system='METRIC';scene.unit_settings.length_unit='MILLIMETERS'
bpy.context.preferences.filepaths.save_version=0
scene.name='云贝空港 · 云端小馆 / 西翼'
scene['说明']='局部原点为后石台投影中心。正面 -Y。东翼由同组原件换位，中心保留给进排水。'
scene['导出']='保留 GalleyUV 和材质槽。GalleyLayer 0 主体、1 室内细节、2 玻璃、3 近景五金。父级 Bay 控制东西换位。'
scene['台面']='上表面 1074.5 mm，台面深1116 mm，服务端为 +558 mm。'
rng=random.Random(4418);TAU=2*pi;TOP=1.0745;BAY=2.287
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
    mat['GalleyFinish']=finish;mat['GalleyDecal']=decal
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

paint('slate','24  ·  靛青搪瓷','204562',.238,.23)
paint('foam','25  ·  海盐青','87bcb6',.226,.068)
paint('copper','26  ·  锻红铜','cb7942',.232,.76,1)
paint('wheat','27  ·  熟麦表皮','ce752d',.54,0,8)
paint('butter','28  ·  起酥分层','ffc16a',.53,0,8)
paint('toast','29  ·  焦糖层','975023',.558,0,8)
paint('salt','30  ·  白面粉','f4dfa0',.71,0,8)
paint('red','31  ·  杨梅汁','b53944',.216,.019)
paint('lime','32  ·  海盐柚','e5a039',.19,.033)
paint('blue','33  ·  岛泉','488ead',.229,.107)
paint('fresh','34  ·  海草','42692c',.465,0,8)
paint('mint','35  ·  水菜','8cac3c',.539,0,8)
paint('salmon','36  ·  熟鱼柳','df7745',.349,.015,11)
paint('rice','37  ·  香米饭','e6d4b2',.534,0,10)
paint('heat','38  ·  指示灯','ff7130',.343,0,4)
paint('cloth','39  ·  蜂巢布','467d8a',.8,0,9)
paint('brick','40  ·  莓红烤漆','a44437',.247,.17)
paint('sprig','41  ·  釉下翠线','317e78',.19,.06,6)
paint('linseed','42  ·  榉木','c59867',.391,.017,2)
paint('marble','43  ·  海鱼油纹','fec78e',.338,.03,11)
paint('char','44  ·  焦化边','74341d',.471,.0,11)
paint('shell','45  ·  杏仁片','ffe3a2',.643,.0,8)
paint('cream','46  ·  香草霜','fcf0ca',.519,.0,8)
paint('wheat2','47  ·  上色表皮','be6327',.585,.0,8)
for j,name in enumerate(['萃取压力','空港翼徽','磨豆配重','红莓','柚茶','泉水','冷柜控制','小杯键','冷藏灯箱','保温读数','烘焙标','炉温刻度'],1):
 paint('tag'+str(j),'转印 · '+name,'ffffff',.329,.0,4 if j in [3,7,9,10] else 5,j)

def section(name,bay=0,x=0,f=0,h=0):
 global parent,collection
 collection=bpy.data.collections.new(name);scene.collection.children.link(collection)
 parent=bpy.data.objects.new(name,None);collection.objects.link(parent)
 parent.empty_display_size=.09;parent.location=(bay*BAY+x,-f,h);parent['Bay']=bay
# Profile sweeps, metric UV charts and parallel-transport tubes follow
# the island's original Café Perle tooling. Axis conversion happens once.
def item(name,pts,polys,uv,key,tier=0,smooth=True,subdiv=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],polys)
    mesh.update()
    layer=mesh.uv_layers.new(name='GalleyUV')
    for slot,tc in zip(layer.data,uv):slot.uv=tc
    assert len(layer.data)==len(uv),name
    if smooth:
        mesh.polygons.foreach_set('use_smooth',[True]*len(polys))
        mesh.set_sharp_from_angle(angle=.845)
    mesh.materials.append(M[key])
    o=bpy.data.objects.new(name,mesh);collection.objects.link(o)
    o.parent=parent;o['GalleyLayer']=tier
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

def front(name,x,f,h,w,z,depth,r,key,t=0,bevel=.003,k=2):
    """Elevation mould, centered on x,z. f is the frontmost plane."""
    b=min(depth*.41,r*.56,z*.12,w*.12,bevel)
    profile=[(depth,0),(0,0)] if b<.00035 else [(depth,b),(depth-b,0),(b,0),(0,b)]
    return hull(name,[[(x+u,-f+d,h+v) for u,v,_ in ring(0,0,0,w-2*g,z-2*g,r-g,k)] for d,g in profile],key,t)
def disk(name,x,f,h,r,d,key,t=1,n=14):
    return tube(name,[(x,f-d,h),(x,f,h)],r,key,n,t)
def roll(name,x,f,h,w,d,r,rod,key,t=1,k=3):
    p=[(a,-b,h)for a,b,c in ring(x,f,h,w,d,r,k)]
    return tube(name,p+[p[0]],rod,key,6,t)
def knob(x,f,h,r=.036):
    disk('温控 · 座圈',x,f+.007,h,r*1.17,.012,'ni',0)
    disk('温控 · 防烫钮',x,f+.031,h,r,.024,'rub',0)
    disk('温控 · 烤漆',x,f+.036,h,r*.887,.005,'black',1)
    tube('温控 · 指针',[(x,f+.036,h),(x+.011,f+.036,h+r*.76)],.00235,'c',6,1)
def grip(x,f,h,w,up=False,key='br',t=0):
    def pt(d,a):return (x if up else x+d,f+a,h+d if up else h)
    tube('拉手 · 回弯', [pt(d,a) for d,a in [(-w*.5,0),(-w*.5,.027),(-w*.5+.004,.038),(-w*.5+.016,.045),(w*.5-.016,.045),(w*.5-.004,.038),(w*.5,.027),(w*.5,0)]],.009,key,7,t)
    for k in [-1,1]:disk('拉手 · 根座',*pt(k*w*.5,.007),.016,.008,'black',3,10)
def lightbar(name,x,f,h,w,key='lamp'):
    edge(name+' · 灯槽',x,f,h,w,.047,.017,.007,'br',1)
    edge(name+' · 漫射片',x,f+.003,h-.004,w-.013,.032,.006,.003,key,1)
def slab():
    section('00   机柜、柜门与贯通石面')
    edge('落地 · 内收底座',0,-.018,0,11.891,.942,.112,.034,'black',2)
    edge('踢脚 · 黄铜止水',0,-.015,.088,11.953,.971,.027,.021,'br',2)
    # Rear panel cut back around the basin. No solid volume under its well.
    for x in [-3.471,3.471]:
        edge('柜体 · 框架',x,-.037,.115,5.094,.944,.821,.039,'wal',2)
        edge('柜体 · 深色门槽',x,.436,.118,5.088,.038,.814,.015,'gap',1)
        edge('柜体 · 承重垫层',x,-.006,.936,5.112,1.015,.0215,.017,'bz',2)
    edge('水槽柜 · 框底',0,-.036,.115,1.849,.939,.067,.011,'wal',2)
    front('水槽柜 · 背衬',0,-.436,.566,1.849,.902,.048,.012,'wal')
    front('水槽柜 · 内挡板',0,.454,.526,1.851,.81,.031,.015,'black')
    dims=[(-6.018,-3.458),(-3.458,-.921),(-.921,.921),(.921,3.458),(3.458,6.018)]
    for j,(u,v) in enumerate(dims):
        w=(v-u)*.5
        for k in range(2):
            x=u+(k+.5)*w
            for i,(low,high) in enumerate([(.123,.62),(.628,.927)] if j!=2 else [(.123,.927)]):
                front('推拉面 · 横纹木',x,.484,(low+high)*.5,w-.009,high-low,.031,.013,'oak' if i else 'wal',bevel=.005)
                grip(x,.484,high-.083,min(.432,w*.45),False,'ni',1)
            if j in [0,4]:
                for i in range(5):
                    front('散热 · 进气百叶',x,.487,.201+.037*i,w*.659,.017,.004,.006,'black',1)
    bottom=.9575
    # A single continuous countertop with an open, off-centre cutout. The
    # returned lip, not a disc, seats the bowl against the polished top.
    outer=lambda z,b:ring(0,0,z,12.161-2*b,1.116-2*b,.054-b,7)
    inner=lambda z:ring(.022,.038,z,.798,.568,.089,7)
    rows=[inner(bottom),outer(bottom,.012),outer(bottom+.012,0),outer(TOP-.014,0),outer(TOP-.004,.003),outer(TOP,.012),inner(TOP),inner(bottom)]
    hull('石台 · 抛光翻边与贯通落水口',rows,'top',caps=False)
    edge('拼缝 · 后挡水',0,-.529,TOP,12.055,.039,.087,.014,'top',3,b=.006)
    edge('拼缝 · 止水唇',0,-.505,TOP,12.044,.013,.018,.006,'ch',1)
    # Inset joints do not run through the sink cutout.
    for x in [-3.431,-1.142,1.142,3.431]:
        edge('拼缝 · 树脂',x,.017,TOP,.0017,1.038,.0006,.0007,'bz',1,3)
slab()
def espresso():
    # Use local editable brewery masters from Perle instead of copying the
    # mall's shaded, already quantised runtime mesh or its room probe.
    assert perle.exists(),perle
    with bpy.data.libraries.load(str(perle),link=False) as (src,tgt):
        tgt.collections=sorted(n for n in src.collections if n[:2] in ['01','02','03','04'])
    assert len(tgt.collections)==4
    importkeys={'01':'slate','02':'b','03':'c','04':'ni','05':'ch','06':'br','07':'bz','08':'wal','10':'gap','11':'rub','12':'black','13':'lamp','14':'led','15':'glass','16':'bean','17':'bean2','18':'bean3','19':'coffee','20':'glaze','21':'linen','29':'toast'}
    for col in tgt.collections:
        group=int(col.name[:2])-1
        col.name=['21   双头萃取机 · 远航蓝','22   冲煮头、奶泡杆与杯架','23   定量磨豆机','24   压粉与奶缸'][group]
        scene.collection.children.link(col)
        rig=next(o for o in col.objects if o.type=='EMPTY')
        rig.name=col.name;rig['Bay']=-1
        rig.location=(-BAY+[-.042,-.042,.784,-.861][group],[.064,.064,.041,.064][group],TOP)
        if group==3:
            # A narrower portafilter station fits fully between the two appliances.
            rig.scale.x=.805
        for o in col.objects:
            if o.type!='MESH':continue
            layer=o.get('PerleTier',0)
            o['GalleyLayer']=3 if layer==1 and any(word in o.name for word in ('刻度','焙豆','内六角','防滑纹','拉线')) else layer
            o.data.uv_layers[0].name='GalleyUV'
            mat=o.data.materials[0];label=mat.get('PerleDecal',0)
            o.data.materials[0]=M['tag'+str(label) if label else importkeys[mat.name[:2]]]
    # Warm cups sit on a fitted rail. Place the machine and grinder as
    # one service bay while keeping each source carriage independently editable.
    section('25   配粉台 · 热水备杯',-1,h=TOP)
    # The enamel badge is flat. Its metal carrier follows the rolled
    # apron across the 2–12 mm recess behind the original transfer.
    support=[]
    for h,w,rear in [(.045,.183,.2854643),(.056,.19,.300),(.082,.19,.3065),(.09,.184,.305643)]:
        front_f=.30877;back_f=rear+.000047
        support.append((h,w,front_f-back_f,.00077,(back_f+front_f)*.5-.064))
    loft('铭牌 · 压座',-.042,0,support,'br',2,1)
    edge('滤架 · 防水木托',.666,.375,0,.612,.258,.019,.044,'wal',3,b=.004)['Shelf']=8
    for j in range(3):
        u=.49+.166*j
        spin('手冲杯 · 温杯器',u,.381,[(.042,.019),(.046,.022),(.053,.034),(.071,.122),(.069,.126),(.064,.126),(.06,.072),(.046,.036)],'sprig' if j==1 else 'c',16,0)
        spin('手冲杯 · 嵌金',u,.381,[(.0709,.117),(.0719,.121)],'br',16,3,caps=False)
espresso()

def drink(x,f,h,flavour,can=False,t=0):
    key=['red','lime','blue'][flavour]
    if can:
        profile=[(.045,0),(.048,.004),(.052,.018),(.052,.162),(.047,.174),(.047,.179)]
        spin('罐身 · 缩颈',x,f,[(r,h+v) for r,v in profile],key,12,t)
        spin('易拉盖 · 卷边',x,f,[(.046,h+.174),(.048,h+.178),(.047,h+.181),(.044,h+.181),(.043,h+.179)],'ni',12,1)
        badge('罐身 · 环标',x,f+.053,h+.093,.108,.101,4+flavour,t,.053)
        spin('拉环',x,f+.006,[(.008,h+.179),(.009,h+.181)],'black',8,3,aspect=1.5)
    else:
        profile=[(.042,0),(.05,.007),(.05,.167),(.048,.187),(.03,.204),(.021,.219),(.021,.249)]
        spin('玻瓶 · 厚肩',x,f,[(r,h+v) for r,v in profile],key,12,t)
        spin('瓶口 · 铝盖',x,f,[(.024,h+.234),(.024,h+.252),(.02,h+.255)],'glaze' if flavour!=1 else 'a',10,t)
        spin('瓶口 · 锁环',x,f,[(.024,h+.23),(.025,h+.234)],'br',10,3,caps=False)
        badge('玻瓶 · 弧标',x,f+.051,h+.101,.122,.109,4+flavour,t,.051)
def cold():
    section('10   雪柜 · 双轨移门与冷藏内胆',-2,-.095,-.045,TOP)
    for side in [-1,1]:
        for row in [-1,1]:spin('冷柜 · 减振脚',side*.678,row*.252,[(.038,0),(.044,.006),(.044,.033)],'rub',10)
    loft('冷柜 · 机仓',0,0,[(.032,1.572,.671,.053),(.041,1.616,.712,.065),(.182,1.616,.712,.065),(.194,1.59,.701,.059)],'b',4)
    front('冷柜 · 风道',-.144,.36,.113,1.202,.105,.018,.017,'gap')
    for j in range(23):
        front('冷柜 · 斜向百叶',-.684+j*.049,.367,.113,.019,.084,.012,.007,'ni',1,.001,1)
    front('冷柜 · 温控器',.592,.368,.113,.227,.09,.024,.015,'rub')
    badge('冷柜 · 数显',.592,.369,.113,.204,.073,7,0)
    edge('冷柜 · 发泡背板',0,-.302,.192,1.548,.107,.882,.024,'c',2)
    front('冷柜 · 内胆',0,-.246,.626,1.563,.876,.023,.018,'foam',0)
    for s in [-1,1]:
        edge('冷柜 · 高光侧围',.764*s,-.001,.191,.091,.704,.89,.035,'a',3,b=.009)
        edge('冷柜 · 竖向挡珠',.735*s,.327,.19,.016,.039,.9,.006,'br',1)
        edge('冷柜 · 竖灯',.713*s,.177,.192,.014,.021,.854,.004,'led',1)
        for j in range(3):
            edge('层板 · 承架',s*.702,-.004,[.181,.496,.766][j],.042,.443,.023,.008,'ch',1,1)
    for j,level in enumerate([.221,.526,.8]):
        edge('层板 · 冷风桥',0,-.013,level-.024,1.435,.482,.024,.012,'glaze',2,b=.003)['Shelf']=1+j
        front('层板 · 前唇',0,.231,level-.009,1.431,.026,.019,.006,'ni',0)
        if j:
            lightbar('层板',0,.176,level-.041,1.403,'led')
        # The stock is packed by SKU. Empty positions expose the shelf
        # surface, with the rear row recessed instead of a flat printed card.
        for col in range(10):
            if (j,col) in [(1,2),(2,5),(0,8),(2,9)]:continue
            u=(col-4.5)*.133
            drink(u,.127+rng.uniform(-.019,.015),level,[(col//4)%3,(1+col//3)%3,(2+col//4)%3][j],j>0)
        for col in [0,2,7,8,9]:
            if j==2 and col in (8,9):continue
            drink((col-4.5)*.133,-.041,level,(j+col//4)%3,j>0,1)
    loft('冷柜 · 冠盖',0,0,[(1.04,1.601,.704,.056),(1.053,1.636,.724,.062),(1.158,1.626,.718,.06),(1.184,1.611,.7,.057),(1.193,1.562,.67,.048)],'a',4)
    front('冷柜 · 背光箱框',0,.371,1.116,1.469,.11,.024,.027,'br')
    front('冷柜 · 乳白导光',0,.374,1.116,1.443,.092,.018,.019,'c')
    badge('冷柜 · 航站字',0,.375,1.116,1.41,.081,9,0)
    lightbar('冷柜',0,.171,1.023,1.41,'led')
    for s in [-1,1]:
        u=s*.351;f=.317+s*.017
        for q in [-1,1]:
            front('移门 · 纵边',u+q*.343,f,.619,.03,.845,.025,.006,'ni',bevel=.002)
            front('移门 · 横边',u,f,.619+q*.406,.666,.033,.025,.006,'ni',bevel=.002)
        grip(u+s*.294,f,.633,.286,True,'slate')
        # One exterior face per leaf. The two tracks overlap at the mullion.
        front('移门 · 双轨隔热片',u,f-.014,.62,.676,.81,.004,.004,'glass',2,0,2)
    section('11   雪柜 · 备饮木匣',-2,.947,.042,TOP)
    edge('果饮匣 · 底托',0,0,0,.455,.496,.027,.039,'oak',3,b=.004)['Shelf']=9
    for s in [-1,1]:
        edge('果饮匣 · 端板',0,s*.228,.025,.422,.022,.061,.01,'wal',1)
        edge('果饮匣 · 侧板',s*.209,0,.025,.025,.439,.096,.009,'oak',2)
    for i in range(3):
        for j in range(2):
            drink((i-1)*.121,.105-.145*j,.027,(2+i+j)%3,j==1,0)
cold()

from mathutils.bvhtree import BVHTree
def resting(obj,rests):
    """Find the first bearing of an editable dish against its predecessor.
    Test actual triangles so that the foot, flared rim and tilt are included."""
    def points(ob):
        return [ob.matrix_basis@v.co for v in ob.data.vertices]
    faces=lambda ob:[tuple(p.vertices)for p in ob.data.polygons]
    def tree(pts,tri):return BVHTree.FromPolygons(pts,tri)
    supports=[tree(points(q),faces(q)) for q in rests]
    pts=points(obj);tri=faces(obj)
    def touches(dz):
        t=tree([(x,y,z+dz) for x,y,z in pts],tri)
        return any(t.overlap(q) for q in supports)
    if not touches(0):return 0.
    low=0;high=.08
    assert not touches(high),obj.name
    for _ in range(17):
        d=(high+low)/2
        if touches(d):low=d
        else:high=d
    obj.location.z+=high+.00006
    return high+.00006
def dish(x,f,h,key='glaze',r=.138,level=1):
    # Rolled rim, shallow conical well and standing foot under the base.
    return spin('餐盘 · 圈足',x,f,[(r*.49,h),(r*.51,h+.004),(r*.66,h+.007),(r*.925,h+.023),(r,h+.027),(r*.995,h+.032),(r*.961,h+.033),(r*.68,h+.013),(r*.58,h+.012)],key,20,level)
def nested(x,f,h,number,r):
    previous=None;z=h
    for i in range(number):
        if i:z+=.011
        plate=dish(x,f,z,'glaze',r,0)
        if previous:z+=resting(plate,[previous])
        previous=plate
        if i in (number-1,0):
            spin('瓷盘 · 青釉扣线',x,f,[(r+.0004,z+.027),(r+.0002,z+.03)],'sprig',20,3,caps=False)
def sink():
    section('30   湿区 · 无缝冲压水槽',0,.022,.038,TOP)
    # The lower reveal fits fully inside the 798 × 568 mm recess. The
    # drain itself returns around a real hole offset towards the tap.
    shapes=[
        (.009,-.081,-.212,.094,.094,.046),
        (0,0,-.201,.594,.398,.145),(0,0,-.186,.688,.46,.131),
        (0,0,-.162,.733,.497,.104),(0,0,-.022,.774,.548,.081),
        (0,0,0,.787,.555,.085),(0,0,0,.853,.619,.107),
        (0,0,.007,.853,.619,.107),(0,0,.011,.846,.61,.103),
        (0,0,.011,.791,.554,.087),(0,0,.008,.774,.538,.081),
        (0,0,-.003,.762,.526,.08),(0,0,-.153,.713,.487,.102),
        (0,0,-.177,.664,.444,.116),(0,0,-.188,.602,.402,.141),
        (.009,-.081,-.199,.118,.118,.058),(.009,-.081,-.203,.094,.094,.046),
        (.009,-.081,-.212,.094,.094,.046)]
    hull('深槽 · 下水口与承力翻边',[ring(*s,7)for s in shapes],'ni',caps=False)
    spin('排水 · 内胆',.009,-.081,[(.043,-.234),(.045,-.207),(.051,-.202)],'rub',24)
    spin('排水 · 内圈',.009,-.081,[(.043,-.202),(.059,-.198),(.058,-.195),(.043,-.196),(.039,-.202)],'ch',24,1,caps=False)
    for i in range(6):
        a=i*pi/3;u=.034*cos(a);w=.034*sin(a)
        tube('排水 · 滤条',[(.009,-.081,-.2),(.009+u,-.081+w,-.2),(.009+u*1.25,-.081+w*1.25,-.197)],.0027,'ni',6,3)
    spin('排水 · 滤芯',.009,-.081,[(.012,-.202),(.012,-.195),(.01,-.193)],'ni',12,1)
    section('31   湿区 · 抽拉鹅颈与混合阀',0,h=TOP)
    x=-.237;f=-.372
    spin('混合阀 · 转座',x,f,[(.056,0),(.056,.008),(.051,.013),(.045,.014),(.04,.026),(.039,.148),(.035,.164),(.026,.171)],'ch',20)
    spin('混合阀 · 压盖',x,f,[(.03,.17),(.034,.18),(.033,.193),(.022,.202)],'br',16,1)
    tube('手柄 · 转轴',[(x+.03,f,.102),(x+.068,f,.102)],.027,'ni',14)
    tube('手柄 · 冷热杆',[(x+.065,f,.102),(x+.074,f,.116),(x+.091,f+.029,.188),(x+.093,f+.035,.21)],[.014,.012,.009,.011],'ch',10)
    tap=[(x,f,.178),(x,f,.38)]+arc((x,f,.428),(x,f,.717),(.084,-.013,.701),(.084,-.013,.431),14)
    tube('鹅颈 · 不锈钢弯管',tap,.0196,'ch',14)
    spin('抽拉 · 水嘴',.084,-.013,[(.032,.321),(.034,.332),(.027,.39),(.024,.407),(.024,.431)],'ni',18)
    spin('抽拉 · 黑胶',.084,-.013,[(.026,.318),(.029,.321),(.03,.328)],'gap',16,1)
    spin('抽拉 · 铜束圈',.084,-.013,[(.025,.408),(.025,.416)],'br',16,1,caps=False)
    y=-.332
    spin('按压 · 洗手液',.551,y,[(.059,0),(.066,.011),(.066,.164),(.062,.181),(.025,.211),(.024,.23)],'foam',16)
    spin('按压 · 瓶口',.551,y,[(.029,.224),(.03,.251),(.012,.253),(.012,.277)],'br',12,1)
    edge('按压 · 鸭嘴',.551,y+.033,.274,.024,.105,.013,.009,'black',2,1)
    section('32   湿区 · 沥水盘与插架',0,h=TOP)
    x=-.784;f=.038
    edge('沥水 · 托盘',x,f,0,.585,.608,.017,.045,'ni',3,b=.004)
    for i in range(12):
        if i not in (3,4,7,8):edge('沥水 · 槽筋',x,f+(i-5.5)*.045,.017,.551,.02,.009,.008,'ch',2,1)
    cradles=[]
    for s in [-1,1]:
        cradles.append(edge('碗架 · 底座',x,f+s*.094,.017,.49,.025,.037,.01,'black',2))
    # Open plate rack. Tilt each plate against its own steel bail.
    for k in range(6):
        u=x-.179+.071*k
        if k<5:
            plate=dish(0,0,0,'glaze' if k!=3 else 'sprig',.145,0)
            plate.rotation_euler.y=pi/2-.101
            rot=plate.rotation_euler.to_matrix()
            points=[rot@v.co for v in plate.data.vertices]
            lowest=min(pt.z for pt in points if abs(pt.y)<.11)
            plate.location=(u-.006,-f,.017-lowest)
            resting(plate,cradles)
        # Each rail returns independently into both stringers.
        path=[(u-.021,f+z,h)for z,h in [(-.094,.05),(-.094,.193),(-.084,.21),(-.066,.218),(.066,.218),(.084,.21),(.094,.193),(.094,.05)]]
        tube('碗架 · 分位弯条',path,.005,'ch',6,0)
    section('33   湿区 · 小碗与蜂巢巾',0,h=TOP)
    for q,(u,f,n) in enumerate([(.647,.149,4),(.948,.079,3)]):
        previous=None;z=0
        for i in range(n):
            if i:z+=.03
            bowl=spin('备餐碗 · 足与内壁',u,f,[(.041,z),(.05,z+.004),(.053,z+.014),(.077,z+.029),(.105,z+.061),(.113,z+.095),(.112,z+.104),(.107,z+.105),(.102,z+.068),(.075,z+.038),(.05,z+.023)],'glaze' if i%3 else 'sprig',24,0)
            if previous:z+=resting(bowl,[previous])
            previous=bowl
    for i in range(2):
        x=.821-.01*i;f=.369+.007*i;z=.027*i
        loft('蜂巢巾 · 包折',x,f,[(z,.382,.139,.015),(z+.006,.393,.15,.017),(z+.017,.395,.151,.016),(z+.024,.386,.148,.018),(z+.027,.361,.135,.016)],'cloth',3,1,.035*i)
        for s in [-1,1]:
            tube('蜂巢巾 · 明线',[(x+s*.139+v*.035,f+v,z+.028) for v in [-.067,.066]],.0016,'c',6,3)
sink()

def profile_x(name,x,width,pts,key,t=0):
    """Sweep a convex vertical section along X from its left cheek to right."""
    return hull(name,[[(x+s*width*.5,-f,h) for f,h in pts] for s in (-1,1)],key,t)
def pastry(x,f,z,kind,index):
    # Arc-length pastry laminae with a common baked base. The scoring changes
    # each section of the crumb itself; nothing is painted on the glass.
    turn=rng.uniform(-.10,.10)
    if kind==1:
        # Fluted milk rolls with a folded central spiral.
        loops=[]
        for r,y,a in [(.071,0,.0),(.087,.011,.026),(.096,.038,.028),(.089,.064,.046),(.069,.079,.056),(.05,.083,.029),(.013,.078,0)]:
            rows=[]
            for i in range(16):
                th=i*pi/8;d=r*(1+.044*cos(th*7+turn))
                rows.append((x+d*cos(th),-f+d*sin(th),z+y+r*a*cos(th*7+turn)))
            loops.append(rows)
        hull('奶油卷 · 七瓣手撕边',loops,'wheat' if index%2 else 'butter')
        path=[]
        for j in range(22):
            t=j/21;r=.006+.072*t;a=4.21*pi*t+turn
            path.append((x+r*cos(a),f+r*sin(a),z+.082-.009*t**3))
        tube('奶油卷 · 蜂蜜螺纹',path,.0056,'cream' if index%2 else 'toast',6,1)
        for i in range(6):
            a=i*2.419+turn;r=.052+.012*cos(i*14.1+turn)
            spin('奶油卷 · 杏仁片',x+r*cos(a),f+r*sin(a),[(.009,z+.078),(.011,z+.081)],'shell',7,3,a,.528)
        return
    horn=kind==2
    # The inside of the crescent narrows and bends towards the customer.
    rows=[];N=25 if horn else 23;K=14
    seed=rng.random();size=.917+.077*rng.random()
    for j in range(N):
        t=j/(N-1);q=2*t-1
        u=(.119 if horn else .165)*q*size;v= -.023+.066*q*q if horn else .009*q*q
        fold=abs(sin(t*pi*(6 if horn else 4)+seed*.6))**.72
        r=(.013+.046*(1-q*q) if horn else .008+.043*max(0.,1-q**4)**.446)*(.922+.193*fold)*size
        row=[]
        for i in range(K):
            a=i*TAU/K
            w=v+cos(a)*r
            y=max(.0,r*(.72+sin(a)*.923)+.0014*sin(4*a+q*5+seed))
            row.append((x+u*cos(turn)-w*sin(turn),-f+u*sin(turn)+w*cos(turn),z+y))
        rows.append(row)
    hull('月牙酥 · 左右回卷' if horn else '法棍 · 收尾橄榄形',rows,('wheat' if seed>.38 else 'wheat2') if horn else 'butter',subdiv=1)
    for j in ([4,8,12,16,20] if horn else [5,11,17]):
        path=[]
        for i in range(8):
            idx=i;u=max(0,min(N-1,j+round((i-3)*.57)))
            a,b,c=rows[u][idx];inset=-.0006 if idx not in [0,7] else -.001
            path.append((a,-b,c+inset))
        tube('层酥 · 卷边' if horn else '法棍 · 拉开切痕',path,[.001,.0025,.0035,.005,.005,.004,.0029,.001],'butter' if horn else 'wheat2',5,1)
def bakery():
    section('40   烘焙柜 · 热弯玻璃与灯架',1,-.067,-.039,TOP)
    for u in [-.69,.69]:
        for f in [-.287,.287]:spin('展柜 · 螺旋脚',u,f,[(.037,0),(.039,.012),(.026,.042)],'black',10)
    loft('烘焙柜 · 栎木弧座',0,0,[(.041,1.603,.694,.037),(.051,1.636,.73,.039),(.073,1.649,.754,.043),(.138,1.653,.748,.041),(.146,1.643,.735,.03)],'wal',3)
    edge('烘焙柜 · 包角箍',0,0,.145,1.655,.751,.016,.037,'br',3,b=.003)
    front('烘焙柜 · 嵌牌',0,.387,.102,.394,.067,.02,.01,'c')
    badge('烘焙柜 · 火印',0,.388,.102,.378,.059,11,0)
    edge('烘焙柜 · 后烤漆板',0,-.338,.161,1.607,.039,.804,.015,'c',3)
    for s in [-1,1]:
        edge('烘焙柜 · 侧梁',s*.793,-.308,.161,.039,.037,.808,.015,'br',2)
        front('烘焙柜 · 反光边',s*.69,-.313,.542,.012,.719,.013,.005,'lamp',1)
    # Tangent-continuous transition from a straight leaf to a bent canopy.
    cross=[(.361,.161),(.361,.533)]
    for i in range(1,13):
        a=i*pi/24;cross.append((-.066+.427*cos(a),.533+.427*sin(a)))
    cross.extend([(-.309,.96),(-.339,.939)])
    for s in [-1,1]:
        path=[(s*.812,f,h)for f,h in cross]
        tube('热弯 · 香槟色封边',path,.018,'br',10)
        tube('热弯 · 内密封',[(s*.789,f-.006,h-.004)for f,h in cross],.0073,'b',6,1)
        cheek=[(-.336,.161)]+cross[::-1]
        profile_x('热弯 · 侧片',s*.804,.008,cheek,'glass',2)
    # A real swept surface. Open edges terminate inside the brass gasket.
    pts=[];faces=[];uv=[];dist=0
    for j,(f,h) in enumerate(cross):
        pts.extend([(-.807,-f,h),(.807,-f,h)])
        if j:
            before=dist;dist+=hypot(f-cross[j-1][0],h-cross[j-1][1])
            i=2*j;faces.append([i-2,i-1,i+1,i])
            uv.extend([(0,before),(1.614,before),(1.614,dist),(0,dist)])
    item('热弯 · 连续前片',pts,faces,uv,'glass',2)
    edge('烘焙柜 · 顶框',0,-.205,.931,1.633,.302,.047,.021,'c',3,b=.008)
    lightbar('暖光柜 · 侧洗灯',0,-.086,.912,1.532)
    for s in [-1,1]:
        edge('烘焙柜 · 立导轨',s*.764,-.214,.17,.019,.053,.768,.008,'ni',2)
        for i in range(3):
            h=.165+.222*i
            edge('烘焙柜 · 插托',s*.754,-.011,h,.022,.509-.072*(i==2),.021,.008,'br',1)
    for i in range(3):
        h=.165+.222*i;d=.568-.079*(i==2)
        f=-.012-.039*(i==2)
        edge('烘焙柜 · 层架',0,f,h+.021,1.531,d,.016,.015,'ni',2)
        front('烘焙柜 · 层沿',0,f+d*.5+.006,h+.039,1.532,.041,.024,.009,'oak',bevel=.002)
        if i:lightbar('烘焙柜 · 托底伴光',0,f+d*.5-.036,h+.004,1.451)
        for s in [-1,1]:
            u=.378*s
            edge('出炉托 · 油纸',u,f,h+.037,.738,d-.063,.006,.02,'c',2)['Shelf']=4+i
            for side in [-1,1]:
                edge('出炉托 · 返折纸边',u+side*.361,f,h+.043,.009,d-.068,.019,.004,'c',1,1)
            n=[2,3,2][i]
            for k in range(n):
                if i==1 and s>0 and k==1:continue
                t=u+(k-(n-1)*.5)*(.354 if i==0 else .222 if i==1 else .301)
                for j in range(2):
                    if (i,s,k,j) in [(2,1,0,0),(0,-1,1,1)]:continue
                    pastry(t,f+(j-.5)*(.217 if i==1 else .17),h+.043,i,k+j)
    section('41   烘焙柜 · 纸袋与夹具',1,.965,.038,TOP)
    edge('打包台 · 收纳框',0,0,0,.371,.508,.035,.021,'wal',2)
    for s in [-1,1]:edge('打包台 · 立边',s*.171,-.088,.035,.017,.248,.16,.007,'oak',1)
    for i in range(6):
        h=.251+.013*i;f=-.043-.024*i
        loft('烘焙纸袋 · 风琴折',0,f,[(.035,.289,.018,.006),(.072,.291,.019,.005),(h-.063,.295,.015,.005,-.021),(h,.292,.011,.005,-.043)],'linseed' if i%2 else 'sand',1,1)
    edge('打包台 · 夹盒',0,.136,.035,.328,.197,.015,.024,'ni',2,1)
    for j in [-1,1]:
        tube('面包夹 · 弹臂',[(-.124,.126,.059),(-.119,.126+j*.015,.059),(.067,.126+j*.046,.059),(.123,.126+j*.044,.059)],[.007,.007,.009,.009],'ch',8,1)
        edge('面包夹 · 硅胶头',.096,.126+j*.042,.05,.073,.028,.021,.009,'a',2,1,b=.004)
bakery()

def fish(x,f,z,turn,key='salmon'):
    # Hand-cut, asymmetric fillet. Each cross section carries the slope
    # of the loin and a tapered belly. The fat bands follow its curved faces.
    rows=[];phase=rng.uniform(-1.,1.)
    for j in range(17):
        t=(j-8)/8;a=.119*t
        d=.051*(1-.26*t-.10*t*t)*(.967+.042*sin(j*2.4+phase))
        row=[]
        for w,h in [(1,.37),(.926,.696),(.676,.912),(.341,1.),(0,.976),(-.339,.891),(-.701,.713),(-.952,.429),(-1,.191),(-.881,0),(.879,0)]:
            b=w*d+.005*t*t;y=h*.063*(1-.292*t-.147*t*t)*(.977+.03*sin(j*2.4+w+phase))
            u=a+.015*abs(w-.17)+.0038*cos(w*3.29+phase)
            row.append((x+u*cos(turn)-b*sin(turn),-f+u*sin(turn)+b*cos(turn),z+y))
        rows.append(row)
    ob=hull('海鱼 · 炙烧鱼排',rows,key)
    for j in range(1,16,2):
        tube('鱼排 · 细脂纹',[(rows[j][i][0],-rows[j][i][1],rows[j][i][2]-.0004) for i in range(1,8)],.00176,'marble',5,1)
    for j in [4,10,14]:
        tube('鱼排 · 烤痕',[(rows[j][i][0],-rows[j][i][1],rows[j][i][2]) for i in range(1,7)],[.001,.0024,.0027,.003,.0024,.001],'char',6,1)
    return ob
def lemon(x,f,h,r=.044):
    # Radial segments and pith are separate from the rind.
    rind=spin('柠檬 · 果皮',x,f,[(r,h),(r,h+.009)],'lime',20,1)
    spin('柠檬 · 白囊',x,f,[(r*.92,h+.009),(r*.92,h+.01)],'c',16,1)
    for j in range(7):
        pts=[]
        for a,w in [(.49,.11),(.068,.808),(.507,.848),(.937,.826)]:
            t=(j+a)*TAU/7
            pts.append((x+r*w*cos(t),-f+r*w*sin(t),h+.011))
        item('柠檬 · 透黄切瓣',pts,[[0,1,2,3]],[(0,.5),(1,0),(1,.5),(1,1)],'lime',3)
    return rind
def greens(x,f,h):
    for k in range(7):
        a=k*2.39996+rng.uniform(-.188,.188);size=rng.uniform(.364,.796)
        loop=[]
        for d,w,y in [(0,.004,0),(.012,.009,.013),(.028,.013,.03),(.043,.021,.042),(.056,.019,.046),(.071,.013,.042),(.081,.001,.033)]:
            d*=size;w*=size;y*=size
            loop.append([(x+d*cos(a)-v*w*sin(a),-f+d*sin(a)+v*w*cos(a),h+y-.012*abs(v)*d/.062)for v in [-1,0,1]])
        faces=[];uv=[]
        for j in range(len(loop)-1):
            for i in range(2):
                n=3*j+i;faces.append([n,n+3,n+4,n+1]);uv.extend([(i,j),(i,j+1),(i+1,j+1),(i+1,j)])
        item('海菜 · 嫩枝与叶脉',[p for row in loop for p in row],faces,uv,'mint' if k%2 else 'fresh',1)
def passbar():
    section('50   热餐 · 水浴保温与配餐',2,-.244,-.033,TOP)
    for s in [-1,1]:
        for t in [-1,1]:
            spin('加热 · 防水脚',s*.661,t*.284,[(.04,0),(.043,.009),(.033,.051)],'black',10)
    loft('加热 · 双槽水套',0,0,[(.049,1.491,.696,.066),(.071,1.531,.728,.075),(.194,1.548,.735,.077),(.216,1.57,.737,.079)],'slate',3)
    edge('加热 · 不锈钢上翻边',0,0,.216,1.601,.795,.038,.058,'ni',3,b=.006)['Shelf']=7
    front('加热 · 控制带',0,.381,.141,1.397,.123,.027,.031,'a')
    front('加热 · 温度窗',0,.39,.145,.316,.081,.016,.017,'gap')
    badge('加热 · 控温读数',0,.391,.145,.291,.062,10,0)
    for s in [-1,1]:
        knob(.537*s,.38,.14,.042)
        badge('温控 · 角刻度',.537*s,.382,.14,.122,.119,12,1)
        disk('加热 · 恒温',.364*s,.388,.142,.01,.013,'heat',0,10)
        for j in range(6):front('加热 · 风口',s*(.23+.017*j),.384,.14,.008,.061,.007,.003,'gap',1,.001,1)
        u=.369*s
        loft('加热 · 可拆餐盆',u,.021,[(.254,.641,.531,.056),(.266,.651,.543,.061),(.346,.677,.587,.072),(.353,.706,.614,.076),(.364,.705,.615,.076),(.364,.657,.565,.071),(.282,.627,.518,.068),(.277,.603,.49,.08)],'ch',4)
        for j in [-1,1]:
            tube('餐盆 · 提耳',[(u+.244*j,.277,.348),(u+.256*j,.337,.36),(u+.198*j,.346,.371),(u+.106*j,.346,.371),(u+.096*j,.278,.354)],.007,'br',6,1)
    # Shallow roasting bed. Seat every garnish on the actual food surface.
    def locate(ob,x,f):
        tree=BVHTree.FromPolygons([v.co for v in ob.data.vertices],[p.vertices[:] for p in ob.data.polygons])
        hit=tree.ray_cast((x,-f,1.),(0,0,-1),1.)[0]
        assert hit is not None,(ob.name,x,f)
        return hit.z
    for j in range(3):
        for k in range(2):
            x=-.378+(k-.5)*.269;f=.021+(j-1)*.139
            filet=fish(x,f,.27708,.032*(k-j))
            if (j==2 and k==1) or (j==1 and k==0):
                before=len(collection.objects)
                rind=lemon(x-.064,f+.012,.331,.039)
                offset=resting(rind,[filet])
                for o in list(collection.objects)[before+1:]:o.location.z+=offset
            if j==0 or (j==1 and k==1):
                u=x+.061-.12*j;v=f-.015+.018*k
                greens(u,v,locate(filet,u,v)-.0023)
    # A hand-shaped mound leaves a shallow serving hollow. Its individual
    # garnish and grain meshes are grounded on the editable surface.
    rows=[]
    for index,(radius,z) in enumerate([(1,.27708),(1.057,.292),(1.02,.316),(.941,.334),(.852,.343),(.722,.35),(.56,.355),(.411,.357),(.298,.359),(.182,.36),(.056,.361)]):
        loop=[]
        for i in range(44):
            a=TAU*i/44;w=radius*(1.+.013*sin(7*a+index)+.012*cos(11*a-index))
            def soft(v):return (1 if v>0 else -1)*abs(v)**.534
            x=.271*w*soft(cos(a));y=.202*w*soft(sin(a))
            hollow=.026*exp(-((x-.134)/.081)**2-((y-.026)/.115)**2)
            wave=.0051*cos(x*44.-y*13.)+.0042*sin(y*63.+x*11.)+.0035*sin(11*a+index)
            h=z+((wave-hollow)*min(1.,index/4.))
            loop.append((x+.369,y-.021,h))
        rows.append(loop)
    grain=hull('米饭 · 蒸盘',rows,'rice')
    for j in range(158):
        a=j*2.399;r=sqrt((j+.317)/158)
        u=.369+r*.251*cos(a);f=.021+r*.189*sin(a)
        z=locate(grain,u,f);turn=rng.uniform(0,pi)
        if j%5==0:
            spin('米饭 · 小葱',u,f,[(.0037,z-.001),(.0043,z+.0024)],'mint' if j%2 else 'fresh',6,3,turn,1.532)
        else:
            seed='cream' if j%3 else 'salt'
            spin('米饭 · 米粒',u,f,[(.0017,z-.0016),(.0024,z+.0008),(.0014,z+.0024)],seed,5,3,turn,1.81)
    for j in [-1,1]:
        u=.369+j*.081;f=.021+.037*j
        greens(u,f,locate(grain,u,f)-.002)
    section('51   热餐 · 铜制双灯与挑臂',2,-.244,-.033,TOP)
    for s in [-1,1]:
        u=s*.739
        spin('保温架 · 柱脚',u,-.323,[(.046,.254),(.047,.265),(.026,.278),(.021,.302)],'br',14)
        tube('保温架 · 内旋挑臂',[(u,-.323,.287),(u,-.323,.875),(u,-.319,.944),(u,-.301,.983),(u,-.236,1.013),(u,.015,1.013)],.021,'ni',12)
    tube('保温架 · 横梁',[(-.751,.015,1.013),(.751,.015,1.013)],.023,'br',14)
    for s in [-1,1]:
        u=s*.364
        spin('保温灯 · 弹簧座',u,.015,[(.048,.867),(.052,.894),(.039,.921),(.03,.984),(.036,1.008),(.032,1.053),(.028,1.057)],'black',16)
        profile=[(.26,.676),(.265,.684),(.258,.695),(.222,.714),(.182,.749),(.139,.822),(.11,.865),(.068,.891),(.053,.895)]
        # Double-skin shade with downward mouth, rolled lip and insulated cap.
        spin('保温灯 · 铜罩',u,.015,profile+[(r-.009,h-.006)for r,h in reversed(profile)]+[(.26,.676)],'copper',32,0,caps=False)
        spin('保温灯 · 黑色压边',u,.015,[(.259,.674),(.266,.681),(.265,.687)],'black',32,0,caps=False)
        spin('保温灯 · 暖光扩散板',u,.015,[(.234,.686),(.249,.695)],'lamp',28)
        for i in range(4):
            spin('灯头 · 散热片',u,.015,[(.049,.895+.011*i),(.049,.9+.011*i)],'ni',16,1)
    section('52   热餐 · 出餐堆栈与托架',2,.861,.014,TOP)
    for i in range(4):
        u=.007*cos(i);f=-.154+.006*sin(i);z=i*.0648
        loft('便当 · 分餐盒',u,f,[(z,.454,.29,.037),(z+.005,.469,.297,.04),(z+.047,.497,.327,.047),(z+.054,.497,.327,.047)],'a' if i%2 else 'slate',2)
        edge('便当 · 扣盖',u,f,z+.054,.5,.332,.01,.047,'linseed',3)
        front('便当 · 腰封',u,f+.166,z+.035,.129,.055,.006,.002,'c',1)
        edge('便当 · 束带',u,f,z+.064,.129,.319,.0007,.001,'c',1,1)
        badge('便当 · 渡鸟标',u,f+.167,z+.034,.108,.039,2,1)
    for j in [-1,1]:nested(j*.149,.222,0,4+j,.132)
    for j in range(4):
        u=.1*(j-1.5);f=.453;z=0
        spin('酱汁 · 釉盏',u,f,[(.024,z),(.036,z+.034),(.035,z+.038),(.03,z+.036),(.019,z+.01)],'c',12,1)
        spin('酱汁 · 柚子醋',u,f,[(.031,z+.032),(.029,z+.033)],'coffee',12,1)
passbar()

# Save editable master
bpy.context.view_layer.update()
for ob in scene.objects:
 if ob.type=='MESH':
    # Weight broad flat faces against the fillets. Keep original UV charts
    # and crown highlights, including the rounded return on the sink edges.
    if not ob.name.startswith(('奶油卷','法棍','月牙酥','海鱼','海菜','层酥','玻瓶','冰柜')) and ob.get('GalleyLayer')!=2:
        if any(poly.area>.007 and abs(poly.normal.z)<.002 for poly in ob.data.polygons):
            mod=ob.modifiers.new('保护面板法线','WEIGHTED_NORMAL')
            mod.mode='FACE_AREA';mod.weight=70;mod.keep_sharp=True
    ob['装配']=ob.parent.name
for a in bpy.context.screen.areas if bpy.context.screen else []:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_distance=10
        a.spaces.active.region_3d.view_location=(0,0,1.1)
        a.spaces.active.region_3d.view_rotation=Quaternion((1,0,0),1.24)
        a.spaces.active.shading.color_type='MATERIAL';a.spaces.active.overlay.show_floor=False
bpy.ops.wm.save_as_mainfile(filepath=str(dst.resolve()),compress=True)
print(dst,len([o for o in scene.objects if o.type=='MESH']),'editable meshes')
