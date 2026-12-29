"""珀澜 · 鹅颈手冲壶，Blender 4.5 LTS，嘴尖为原点，-Y 朝前。"""
import bpy, math, random
from math import cos,sin,pi,hypot,sqrt
from pathlib import Path
from mathutils import Vector,Quaternion,Euler
ROOT=Path(__file__).resolve().parent
tau=2*pi
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
bpy.context.preferences.filepaths.save_version=0
scene.unit_settings.system='METRIC';scene.unit_settings.length_unit='MILLIMETERS'

scene.name='珀澜 · 澄露鹅颈壶'
scene['编辑']='以壶嘴中心为动作原点。+X 指向握把，-Y 面向顾客。喷口中心不随主体旋转产生位移。'
mats={}
def paint(slot,name,color,role,batch,rough,metal=0.):
    m=bpy.data.materials.new(name);m.use_nodes=True
    color=tuple(f/255/12.92 if f<=10 else ((f/255+.055)/1.055)**2.4 for f in bytes.fromhex(color))
    alpha=.21 if batch=='glass' else 1.
    bsdf=m.node_tree.nodes.get('Principled BSDF')
    for attr,v in [('Base Color',(*color,1.)),('Roughness',rough),('Metallic',metal),('Alpha',alpha)]:bsdf.inputs[attr].default_value=v
    m.diffuse_color=(*color,alpha);m.roughness=rough;m.metallic=metal
    m['壶面']=role;m['表面类型']=batch
    mats[slot]=m

col=bpy.data.collections.new('澄露 · 鹅颈手冲壶');scene.collection.children.link(col)
parent=bpy.data.objects.new('壶嘴出水点 · 保留原点',None);col.objects.link(parent)
parent.empty_display_size=.036
def obj(name,points,faces,uv,slots,sharp=.86,optional=False):
    g=bpy.data.meshes.new(name)
    g.from_pydata(points,[],faces);g.update()
    assert len(uv)==len(g.loops) and len(faces)==len(slots),name
    attr=g.uv_layers.new(name='澄露UV')
    for p,t in zip(attr.data,uv):p.uv=t
    for k in dict.fromkeys(slots):g.materials.append(mats[k])
    for face,key in zip(g.polygons,slots):
        face.material_index=g.materials.find(mats[key].name)
        face.use_smooth=True
    g.set_sharp_from_angle(angle=sharp)
    ob=bpy.data.objects.new(name,g);col.objects.link(ob);ob.parent=parent
    if optional:
        mod=ob.modifiers.new('可选精细细分 · 非交付网格','SUBSURF')
        mod.levels=1;mod.render_levels=1;mod.show_viewport=False;mod.show_render=False
    return ob
def loft(name,rings,keys,cap0=False,cap1=False,uvmode='unwrap',smooth=.851,optional=False):
    """Blender loops with continuous UVs and explicit cap islands."""
    p=[];fs=[];uv=[];slots=[]
    rings=[[Vector(v) for v in row] for row in rings]
    n=len(rings[0]);h=len(rings)
    if isinstance(keys,str):keys=[keys]*(h-1)
    assert len(keys)==h-1
    for row in rings:p.extend(row)
    def tc(i,j):
        v=rings[j][i%n]
        if uvmode=='foam':return (.5+v.x/.205,.5+v.y/.205)
        return (i/n,j/(h-1))
    for j in range(h-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            fs.append((a,b,b+n,a+n));slots.append(keys[j])
            uv.extend([tc(i,j),tc(i+1,j),tc(i+1,j+1),tc(i,j+1)])
    for ix,base,cap in [(0,0,cap0),(h-1,(h-1)*n,cap1)]:
        if not cap:continue
        ring=rings[ix];ctr=sum(ring,Vector())/n
        u=(ring[0]-ctr).normalized();v=ring[n//4]-ctr;v=(v-u*v.dot(u)).normalized()
        scale=2.12*max((pt-ctr).length for pt in ring)
        def planar(j):
            if uvmode=='foam':return tc(j,ix)
            t=ring[j]-ctr;return (.5+t.dot(u)/scale,.5+t.dot(v)/scale)
        tip=len(p);p.append(ctr)
        for i in range(n):
            j,k=(i,(i+1)%n) if ix else ((i+1)%n,i)
            fs.append((base+j,base+k,tip));slots.append(keys[-1] if ix else keys[0]);uv.extend([planar(j),planar(k),(.5,.5)])
    return obj(name,p,fs,uv,slots,smooth,optional)
def turned(name,rows,keys,n,*,cap0=True,cap1=True,alter=None,**kw):
    rings=[]
    for j,(r,h) in enumerate(rows):
        row=[]
        for i in range(n):
            t=tau*i/n+pi*.5
            row.append((r*cos(t),r*sin(t),h) if not alter else alter(t,j,r,h))
        rings.append(row)
    return loft(name,rings,keys,cap0,cap1,**kw)
def pathframe(points):
    prev=None
    for i,c in enumerate(points):
        z=(points[min(len(points)-1,i+1)]-points[max(0,i-1)]).normalized()
        if prev is None:prev=Vector((0,1,0)) if abs(z.y)<.786 else Vector((1,0,0))
        u=(prev-z*z.dot(prev)).normalized();v=z.cross(u);prev=u
        yield c,u,v
def sweep(name,coords,widths,depths,key,n,cap0=True,cap1=True,**kw):
    pts=[Vector((x,-z,h)) for x,z,h in coords]
    rings=[]
    for j,(c,u,v) in enumerate(pathframe(pts)):
        rings.append([c+u*widths[j]*cos(i*tau/n)+v*depths[j]*sin(i*tau/n) for i in range(n)])
    return loft(name,rings,key,cap0,cap1,**kw)
def bez(ctrl,n):
    return [tuple((1-u)**3*a+3*(1-u)**2*u*b+3*(1-u)*u*u*c+u**3*d for a,b,c,d in zip(*ctrl)) for u in [i/n for i in range(n+1)]]
paint('spruce','01  釉面 · 深海松','16565b',1,'漆面',.221,.084)
paint('teal','02  釉面 · 玉石青','2f8585',2,'漆面',.213,.097)
paint('milk','03  釉面 · 杏仁白','f0e6ce',3,'漆面',.271,.043)
paint('bronze','04  合金 · 玫瑰铜','d8925b',4,'铜件',.218,.831)
paint('steel','05  合金 · 缎面镍钢','c9c7bc',5,'镍钢',.271,.743)
paint('mirror','06  合金 · 抛光钢','dae5e5',6,'镜面',.134,.91)
paint('dark','07  断热 · 石墨胶圈','242929',7,'胶圈',.603)
paint('wood','08  握柄 · 红胡桃','925935',8,'木',.393,.024)
paint('brass','09  合金 · 浅金','efc487',9,'铜件',.182,.796)
paint('bore','10  内膛 · 暗钢','334448',10,'内膛',.399,.521)
def spin(name,rows,key,n=32,x=.392,y=0,**kw):
    return turned(name,rows,key,n,alter=lambda a,j,r,h:(x+r*cos(a),y+r*sin(a),h),**kw)
# Spun metal base and rolled, reduced neck. Recessed foot clears the worktop.
spin('壶底 · 双层卷边',[(.078,-.157),(.114,-.157),(.132,-.164),(.147,-.164),(.151,-.159),(.154,-.151),(.154,-.14)],['steel','dark','steel','bronze','bronze','brass'],36)
def silhouette(t,j,r,h):
    w=r+.00163*(.47+.53*cos(18*t))*max(0,1.-abs(h+.041)/.112)
    return (.392+w*cos(t),w*sin(t),h)
turned('主体 · 梨肩与纵向拢纹',[(.15,-.149),(.156,-.14),(.16,-.128),(.162,-.11),(.161,-.081),(.157,-.046),
                     (.148,-.003),(.132,.048),(.121,.076),(.111,.094),(.105,.102),(.104,.109),(.105,.116),(.104,.119)],
       ['spruce','spruce','spruce','teal','teal','teal','teal','teal','teal','spruce','spruce','spruce','bronze'],36,alter=silhouette,optional=True)
spin('下缘 · 双道铜丝',[(.1613,-.119),(.1628,-.117),(.1628,-.114)],'bronze',36,cap0=False,cap1=False)
spin('肩口 · 扣边与避热垫',[(.106,.104),(.108,.109),(.108,.116),(.106,.118),(.105,.123)],['bronze','bronze','brass','dark'],36,cap0=False,cap1=False)
spin('壶盖 · 夹层贝白盖',[(.104,.122),(.107,.124),(.106,.128),(.095,.132),(.069,.137),(.036,.139),(.021,.14)],['brass','bronze','milk','milk','milk','milk'],32)
spin('摘钮 · 防烫隔垫',[(.033,.139),(.033,.142),(.029,.146),(.021,.148)],['dark','brass','bronze'],20)
spin('摘钮 · 车制木',[(.017,.144),(.02,.15),(.03,.158),(.032,.166),(.029,.173),(.022,.177),(.01,.178)],'wood',20)
spin('摘钮 · 卷边金帽',[(.011,.177),(.01,.18)],'brass',14)
for i in range(3):
    a=.57*(i-1)
    spin('壶盖 · 透气孔',[(.005,.135),(.005,.138),(.0039,.1385)],['bronze','bore'],9,x=.392-.062*cos(a),y=.062*sin(a))
# The outlet axis slopes down with the kettle upright and reaches vertical
# at the working angle. The actual centre of the mouth is exactly (0,0,0).
neck=bez([(0.,0.,0.),(.034,0,.046),(.066,0,.034),(.095,0,-.014)],10)
neck+=bez([(.095,0,-.014),(.155,0,-.121),(.171,0,-.114),(.269,0,-.102)],14)[1:]
radius=[.0107+.0042*(i/24)+.0061*(i/24)**3 for i in range(25)]
sweep('鹅颈 · 渐缩细口管',neck,radius,radius,'mirror',12,cap0=False,cap1=False,optional=True)
axis=Vector((.034,0,.046)).normalized()
spout=[tuple(axis*t) for t in [.017,.013,.003,0,0,.002,.016]]
# An annular cut with a dark throat. Build in a fixed cross-section plane.
axis=Vector((axis.x,0.,axis.z));u=Vector((0,1,0));v=axis.cross(u)
rings=[]
for c,r in zip(spout,[.0105,.0117,.0117,.0111,.0089,.0086,.0084]):
    rings.append([Vector(c)+r*(u*cos(i*tau/16)+v*sin(i*tau/16)) for i in range(16)])
# The outer profile is swept towards the viewer here, so reverse its winding.
loft('出水口 · 翻边与内衬',[list(reversed(row)) for row in rings],['bronze','brass','bronze','mirror','bore','bore'],False,True)
socket=[(.198,0,-.105),(.204,0,-.105),(.216,0,-.105),(.224,0,-.105),(.233,0,-.104),(.245,0,-.104)]
r=[.018,.021,.021,.026,.034,.04]
sweep('壶嘴座 · 胀接过渡',socket,r,r,['mirror','bronze','brass','bronze','spruce'],16,False,False)
# Warm handle, supported at two bosses. Handhold has an elliptical section.
handle=bez([(.505,0,.068),(.597,.001,.099),(.635,.001,.119),(.644,.001,.071)],8)
handle+=bez([(.644,.001,.071),(.65,.001,.023),(.627,.002,-.079),(.602,.002,-.095)],9)[1:]
handle+=bez([(.602,.002,-.095),(.587,.002,-.103),(.568,.001,-.099),(.545,0,-.099)],5)[1:]
w=[.017+.0056*(sin(pi*i/(len(handle)-1))**.65) for i in range(len(handle))]
sweep('握把 · 弯木与回落手位',handle,w,[r*.827 for r in w],'wood',10,False,False,optional=True)
for j,(x,h) in enumerate([(.502,.068),(.545,-.099)]):
    cape=[(x+t,0,h+(t*.371 if j==0 else 0)) for t in [-.004,.008,.02,.028,.032]]
    r=[.027,.026,.023,.021,.019]
    sweep('握把 · 绝热法兰',cape,r,r,['dark','steel','bronze','brass'],12,False,False)
    for sign in (-1,1):
        sweep('握把 · 六角栓',[(x+.016,sign*.019,h+.003),(x+.016,sign*.026,h+.003)],[.006]*2,[.006]*2,'mirror',6,False,True)
# An enamel insignia follows the front curvature of the vessel.
for side in [-1,1]:
    def insignia(name,data,key):
        pts=[]
        for dx,h in data:
            outer=.159-.226*(h+.046)
            pts.append((.392+dx,side*sqrt(outer**2-dx**2),h))
        sweep(name,pts,[.00183]*len(pts),[.00183]*len(pts),key,6)
    for j in range(3):
        bar=[(.034*(i/6-1),-.047-.007*j+.004*sin(i*.512)) for i in range(13)]
        insignia('徽记 · 三重潮水',bar,'brass')
    insignia('徽记 · 贝弧',[(.027*cos(i*pi/16),-.041+.027*sin(i*pi/16)) for i in range(17)],'brass')
    sweep('徽记 · 珍珠',[(.392,side*.153,-.032),(.392,side*.161,-.032)],[.008,.007],[.008,.007],'milk',12)
import arm_source
arm_source.make(col,parent,paint,obj,loft,handle)
if (ROOT/'assess.py').exists():
    import assess
    assess.run()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active;view.shading.color_type='MATERIAL';view.overlay.show_floor=False
            view.overlay.show_extras=False;view.region_3d.view_distance=1.47;view.region_3d.view_location=(.518,-.046,.018)
            view.region_3d.view_rotation=Quaternion((0,0,1),-.391)@Quaternion((1,0,0),1.277)
bpy.context.view_layer.update()
print('Blender',bpy.app.version_string,'parts',len(parent.children))
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'珀澜·澄露鹅颈壶.blend'),compress=False)
