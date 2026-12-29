"""珀澜 · 手冲咖啡 + 双莓气泡饮. Blender 4.5 LTS in metres (-Y toward customer).
No external assets or rendering. Each SKU remains centred on its original pivot.
Run in a new folder when recreating the initial source, as this writes a .blend.
"""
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
scene.name='珀澜 · 雪沫与莓露'
scene['编辑']='双击集合后选取网格。换材、改形可直接导出。中景和近景各自有独立网格，近景外观细纹在游戏材质模板内修改。'
scene['枢轴']='原点位于父空物体中心，三维陈列按此对齐。杯缘高 173 mm，弯管口最高处 456.347704 mm。'
mats={}
def paint(slot,name,color,role,batch,rough,metal=0.):
    m=bpy.data.materials.new(name);m.use_nodes=True
    color=tuple(f/255/12.92 if f<=10 else ((f/255+.055)/1.055)**2.4 for f in bytes.fromhex(color))
    alpha=.21 if batch=='glass' else 1.
    bsdf=m.node_tree.nodes.get('Principled BSDF')
    for attr,v in [('Base Color',(*color,1.)),('Roughness',rough),('Metallic',metal),('Alpha',alpha)]:bsdf.inputs[attr].default_value=v
    m.diffuse_color=(*color,alpha);m.roughness=rough;m.metallic=metal
    m['饮品表面']=role;m['饮品批次']=batch
    mats[slot]=m
paint('shell','01  贝瓷 · 扇纹碟','f6ead7',1,'china',.28)
paint('foot','02  青翠高温釉 · 釉足','19484d',2,'china',.24)
paint('cup','03  海水青 · 垂釉','298086',3,'china',.221)
paint('lip','04  口沿 · 香槟金','e9b474',4,'china',.212,.76)
paint('ear','05  海水青 · 杯耳','2e8080',5,'china',.221)
paint('foam','06  咖啡 · 油脂与拉花','ffffff',6,'brew',.122)
paint('silver','07  月桂细匙 · 古金色','e0b88b',7,'spoon',.195,.838)
paint('bean','08  深焙 · 豆粒','633422',8,'china',.411)
paint('skin','09  暖白内釉','fff0d6',9,'china',.217)
paint('clear','10  高硼玻璃 · 厚底','d4ebed',10,'glass',.086)
paint('soda','11  双莓浆 · 气泡','ffffff',11,'fruit',.152)
paint('pulp','12  果汁 · 润边','ffc18b',12,'fruit',.137)
paint('sberry','13  草莓 · 籽窝','d62632',13,'fruit',.325)
paint('blue','14  蓝莓 · 果粉','465686',14,'fruit',.447)
paint('scar','15  蓝莓 · 五角花萼','252440',15,'fruit',.55)
paint('leaf','16  叶面 · 青柠','5c943d',16,'fruit',.469)
paint('straw','17  蔗渣吸管 · 天然纸','fff1cf',17,'fruit',.649)
paint('ice','18  碎冰 · 晚霞','f5c4b9',18,'fruit',.145)
paint('mint','19  薄荷 · 深叶','237957',16,'fruit',.45)
paint('hollow','20  吸管内径 · 深色','6b5145',20,'fruit',.62)
paint('bone','21  间色 · 瓷碟滚边','267178',21,'china',.235)
paint('ice2','22  碎冰 · 水晶','cce0df',18,'fruit',.141)
paint('bean2','23  浅焙 · 豆粒','7a432c',8,'china',.418)
def group(key,far):
    global parent,col,mid
    mid=far
    title=('中景  ·  ' if far else '近景  ·  ')+('手冲咖啡' if key=='coffee' else '莓果气泡饮')
    col=bpy.data.collections.new(title);scene.collection.children.link(col)
    parent=bpy.data.objects.new(title,None);col.objects.link(parent)
    parent.empty_display_size=.03
    parent['sku']=key;parent['mid']=far
    parent.location=(-.18 if key=='coffee' else .22,.61 if far else 0.,0.)
def obj(name,points,faces,uv,slots,sharp=.86,optional=False):
    g=bpy.data.meshes.new(name)
    g.from_pydata(points,[],faces);g.update()
    assert len(uv)==len(g.loops) and len(faces)==len(slots),name
    attr=g.uv_layers.new(name='饮品UV')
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
def coffee():
    rim=.209
    if mid:
        tray=[(.108,0),(.199,.026),(.209,.043),(.203,.047),(.108,.024)]
        layers=['shell','shell','lip','shell']
    else:
        tray=[(.097,0),(.104,.002),(.163,.013),(.203,.031),(.209,.041),(.208,.046),(.205,.047),(.201,.046),(.195,.045),(.141,.028),(.101,.024)]
        layers=['foot','shell','shell','shell','lip','lip','bone','shell','shell','shell']
    def wave(t,j,r,h):
        fl=.00064*cos(t*14)*max(0,(r-.119)/.09)
        return ((r+min(fl,0))*cos(t),(r+min(fl,0))*sin(t),h+fl*.671)
    turned('茶碟 · 扇瓣起伏与金线',tray,layers,16 if mid else 30,alter=wave,smooth=1.07,optional=True)
    def belly(t,j,r,h):
        # Very gentle vertical fluting dies away below the rolled lip.
        w=r+.00133*sin(t*12+.17)*max(0.,1-abs(h-.098)/.052)
        return w*cos(t),w*sin(t),h
    if mid:
        rows=[(.06,.024),(.066,.04),(.092,.078),(.112,.161),(.108,.173),(.102,.172),(.1,.147)]
        coats=['foot','cup','cup','cup','lip','skin']
    else:
        rows=[(.057,.024),(.064,.026),(.066,.041),(.074,.05),(.092,.079),(.104,.114),
              (.111,.148),(.1115,.165),(.109,.173),(.105,.173),(.103,.171),(.102,.165),(.099,.143)]
        coats=['foot','bone','cup','cup','cup','cup','cup','lip','lip','skin','skin','skin']
    turned('杯身 · 青釉弧腹与反卷口',rows,coats,16 if mid else 28,alter=belly,optional=True)
    # Hand-pulled loop. Section becomes gently flattened at the crown.
    n=3 if mid else 7
    arch=bez([(.105,0,.153),(.177,-.004,.173),(.19,-.003,.134),(.177,.001,.105)],n)
    arch+=bez([(.177,.001,.105),(.162,.004,.074),(.119,.003,.069),(.083,0,.075)],n)[1:]
    w=[.0128+.0043*(abs((i/n)-1)**4) for i in range(2*n+1)]
    t=[.0094+.0051*(abs((i/n)-1)**3) for i in range(2*n+1)]
    sweep('杯耳 · 握位和加厚接头',arch,w,t,'ear',6 if mid else 8,cap0=False,cap1=False,optional=True)
    profile=[(.1,.157),(.101,.162),(.092,.161)] if mid else [(.1,.157),(.1015,.1634),(.099,.1632),(.095,.1616),(.083,.161)]
    turned('咖啡 · 弯液面与油脂',profile,'foam',16 if mid else 28,cap0=False,uvmode='foam')
    # Spoon bowl on customer left. Curved heel rests on the plate return.
    tilt=.197
    def bowl(a,j,r,h):
        u=.0236*r*cos(a);v=.034*r*sin(a)
        return (-.123+u*cos(tilt)-v*sin(tilt),-.091+u*sin(tilt)+v*cos(tilt),h-.122*v)
    shell=[(.46,.033),(1,.044),(.82,.044),(.42,.037)] if mid else [(.25,.032),(.68,.035),(.962,.042),(1,.046),(.97,.048),(.86,.046),(.61,.039),(.22,.035)]
    turned('细匙 · 浅舀勺面与磨圆刃',shell,'silver',9 if mid else 14,alter=bowl,smooth=1.01,optional=True)
    stem=[(-.13,.06,.041),(-.134,.045,.039),(-.137,.023,.035),(-.137,-.028,.032),(-.14,-.084,.038),(-.142,-.105,.0415),(-.142,-.117,.043),(-.142,-.122,.042)]
    w=[.008,.0058,.0045,.005,.008,.01,.008,.004]
    if mid:stem=stem[::2];w=w[::2]
    sweep('细匙 · 薄柄与水滴尾',stem,w,[.002]*len(stem),'silver',5 if mid else 6)
    if not mid:
        for j,(x,z,h,a) in enumerate([(.032,.154,.041,-.219),(.057,.14,.04,.204)]):
            rings=[]
            for d,m in [(-.016,.43),(-.009,.89),(.007,1.),(.016,.5)]:
                ring=[]
                for u,v in [(0,-.008),(.009,-.005),(.011,.002),(.005,.008),(.001,.004),(-.005,.008),(-.011,.002),(-.009,-.005)]:
                    ring.append((x+u*m*cos(a)+d*sin(a),-z+u*m*sin(a)-d*cos(a),h+v*m))
                rings.append(ring)
            loft('深焙豆 · 凹沟',rings,'bean2' if j else 'bean',True,True)

def leaf(name,root,yaw,lift,L,width,curve,material='leaf',isMint=False):
    # Unfolded midrib with a cupped, gently scalloped blade. Duplicate the back
    # with its own winding so the underside remains visible on a stock turn.
    p=[];uv=[];faces=[];ks=[];n=3 if mid else (7 if isMint else 4)
    for q in [1,-1]:
        start=len(p)
        for i in range(n+1):
            t=i/n
            breadth=width*(.064+.936*sin(t*pi)**.817)*(.947+.053*cos(t*5*pi))
            for k in [-1,0,1]:
                a=L*t;b=breadth*k+.069*L*sin(t*pi)
                h=t*L*lift+curve*sin(t*pi)+.0033*abs(k)*sin(t*pi)+k*.0024*t
                p.append((root[0]+cos(yaw)*a-sin(yaw)*b,root[1]+sin(yaw)*a+cos(yaw)*b,root[2]+h))
        for i in range(n):
            for k in range(2):
                a=start+i*3+k
                poly=[a,a+3,a+4,a+1]
                tc=[(k*.5,i/n),(k*.5,(i+1)/n),((k+1)*.5,(i+1)/n),((k+1)*.5,i/n)]
                faces.append(poly[::q]);uv.extend(tc[::q]);ks.append(material)
    obj(name,p,faces,uv,ks,sharp=1.5)
def soda():
    # The optical wall returns only above the liquid. Below the meniscus a ray
    # crosses exactly one clear layer before hitting the fruit infusion.
    if mid:
        edge=[(.069,0),(.079,.017),(.096,.317),(.094,.323),(.091,.32),(.089,.28)]
        filling=[(.069,.018),(.075,.059),(.085,.247),(.087,.281),(.077,.278)]
    else:
        edge=[(.064,0),(.074,.001),(.078,.006),(.079,.014),(.079,.029),(.0959,.313),(.096,.319),(.0945,.3225),(.092,.323),(.0909,.32),(.089,.28)]
        filling=[(.066,.018),(.073,.022),(.075,.059),(.076,.102),(.079,.155),(.083,.214),(.0869,.274),(.0874,.281),(.082,.279),(.07,.278)]
    def silhouette(t,j,r,h):
        # Subtle fluted base tapers away before the drinking edge.
        a=r+.00094*max(0.,1-abs(h-.024)/.119)*cos(t*11)
        return a*cos(t),a*sin(t),h
    turned('玻璃高杯 · 加厚杯底和圆唇',edge,'clear',16 if mid else 30,alter=silhouette,cap1=False,smooth=1.01,optional=True)
    turned('双莓 · 果浆与弯液面',filling,['soda']*(len(filling)-2)+['pulp'],14 if mid else 26)
    # A hollow curved straw. Include the inside of the cut end and axial shadow.
    coords=[(.015,-.033,.27),(.029,-.038,.334),(.043,-.044,.395),(.052,-.046,.417),(.066,-.048,.432),(.078,-.048,.441),(.092,-.048,.447),(.112,-.048,.454)]
    if mid:coords=[coords[j] for j in [0,2,4,6,7]]
    pts=[Vector((x,-z,h)) for x,z,h in coords];n=6 if mid else 8
    rings=[]
    for c,u,v in pathframe(pts):rings.append([c+.0074*(cos(tau*i/n)*u+sin(tau*i/n)*v) for i in range(n)])
    tangent=(pts[-1]-pts[-2]).normalized()
    for s in [0.,.013]:
        rings.append([c+.0051*(cos(tau*i/n)*u+sin(tau*i/n)*v)-s*tangent for i in range(n)])
    delta=.456347704-max(p.z for p in rings[-3])
    for row in rings[-3:]:
        for p in row:p.z+=delta
    loft('蔗渣吸管 · 弯颈与内口',rings,['straw']*(len(rings)-2)+['hollow'],False,True)
    # Three clipped and tilted broken ice blocks, visible above the liquid.
    for j,(x,y,h,a) in enumerate([(-.036,.029,.291,.07),(.047,.007,.295,-.26),(.003,-.014,.3,.187)]):
        rot=Euler((.26*(j-1),a,.63+j*.61)).to_matrix()
        cent=Vector((x,y,h))
        rings=[]
        for z,u in ([(-.017,.81),(.013,1.),(.022,.73)] if mid else [(-.024,.8),(-.013,1.),(.014,1.),(.023,.71)]):
            rings.append([cent+rot@Vector((px*u*.029,py*u*.024,z)) for px,py in [(-.69,-1.),(.78,-1.),(1.,-.41),(.91,.74),(-.41,1.),(-1.,.42),(-1.,-.67)]])
        loft('碎冰 · 倒棱与融角',rings,'ice2' if j!=1 else 'ice',True,True,smooth=.794)
    # Heart-shaped berry, offset blossom end, a soft notch between shoulders.
    berry=Vector((-.061,-.033,.339));R=Euler((-.136,-.346,-.281)).to_matrix()
    knots=[(.005,-.044),(.018,-.035),(.033,-.019),(.042,.001),(.0425,.015),(.037,.027),(.023,.033),(.01,.032),(.006,.028)]
    if mid:knots=[knots[j] for j in [0,2,3,5,7]]
    def ruby(t,j,r,h):
        w=r*(1+.031*sin(3*t+.26)+.022*cos(5*t+.129))
        return berry+R@Vector((w*cos(t)+.058*h,w*.852*sin(t),h-.0025*max(0.,h/.033)*sin(2.*t)))
    turned('红莓 · 偏心果形与萼窝',knots,'sberry',10 if mid else 16,alter=ruby,optional=True)
    root=berry+R@Vector((0,0,.032))
    for j in range(4 if mid else 6):
        t=j*tau/(4 if mid else 6)+.24
        leaf('红莓 · 返翘萼片',root,t,.308*cos(t)-.254,.032+.005*cos(t*3),.0098,.0094+.0032*cos(t*2),'leaf')
    leaf('薄荷 · 中脉',(-.045,.004,.313),2.017,.752,.082,.024,.016,'mint',True)
    leaf('薄荷 · 侧叶',(-.042,.013,.314),1.231,.981,.078,.022,.012,'leaf',True)
    # Powdered blueberries, with a folded dark star at the crown.
    for q,(x,y,h,r) in enumerate([(.018,-.051,.321,.026),(.054,-.032,.311,.021)]):
        if mid and q:continue
        tilt=Euler((.77-.39*q,.17*(1-2*q),.219*q)).to_matrix()
        def crown(a,j,w,d):
            star=cos(5*a)
            w*=1.+(.14*star if d>.72 else .022*star)
            return Vector((x,y,h))+tilt@Vector((w*r*cos(a),w*r*sin(a),r*(d+.066*star*(d>.72))))
        rows=[(.23,-.801),(.72,-.58),(.981,-.21),(.99,.179),(.76,.57),(.459,.759),(.256,.799),(.174,.598)]
        if mid:rows=rows[::2]
        turned('蓝莓 · 果粉与星形萼',rows,['blue']*(len(rows)-2)+['scar'],9 if mid else 10,alter=crown,smooth=1.11)
for far in [False,True]:
    group('coffee',far);coffee()
    group('juice',far);soda()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active;view.shading.color_type='MATERIAL';view.overlay.show_floor=False
            view.overlay.show_extras=False;view.region_3d.view_distance=1.271;view.region_3d.view_location=(0,.224,.179)
            view.region_3d.view_rotation=Quaternion((0,0,1),.214)@Quaternion((1,0,0),1.023)
for root in [o for o in scene.objects if o.type=='EMPTY']:
    print(root.name,'faces',sum(len(p.vertices)-2 for o in root.children for p in o.data.polygons))
print('Blender',bpy.app.version_string,'objects',len(scene.objects))
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'珀澜·雪沫与莓露.blend'),compress=False)
