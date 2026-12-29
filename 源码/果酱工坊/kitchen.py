"""双莓岛 · 果丘保藏工房. Blender 4.5 LTS authoring recipe, no render.
A profile is specified in metres from its physical datum. Y up, +Z customer.
Blender collections use +Z up, with -Y aimed at the customer.
"""
import bpy
from math import pi,sin,cos,sqrt,hypot,exp
from mathutils import Vector as V
from pathlib import Path
here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.edit.use_global_undo=False
bpy.context.preferences.filepaths.save_version=0
s=bpy.context.scene;s.render.threads_mode='FIXED';s.render.threads=1
s.name='果丘 · 保藏工房 | 岛上厨房演示比例'
s.unit_settings.system='METRIC';s.unit_settings.length_unit='CENTIMETERS'
tau=2*pi
def rgb(h):
    def channel(i):
        x=int(h[i:i+2],16)/255
        return ((x+.055)/1.055)**2.4 if x>.04045 else x/12.92
    return tuple(channel(i) for i in [0,2,4])
def material(code,title,hex,r,m,k):
    mat=bpy.data.materials.new(code+' · '+title)
    c=rgb(hex);mat.diffuse_color=(*c,1);mat.roughness=r;mat.metallic=m
    mat['class42']=k;mat['hex']=hex
    mat.use_nodes=True;tree=mat.node_tree
    bs=tree.nodes.get('Principled BSDF');bs.location=(170,30)
    tree.nodes.get('Material Output').location=(475,40)
    bs.inputs['Base Color'].default_value=(*c,1)
    bs.inputs['Roughness'].default_value=r;bs.inputs['Metallic'].default_value=m
    if k==4:
        bs.inputs['Transmission Weight'].default_value=.93
        bs.inputs['IOR'].default_value=1.49;bs.inputs['Coat Weight'].default_value=.24
    if k in (0,1):bs.inputs['Coat Weight'].default_value=.12
    if k in (2,3):bs.inputs['Anisotropic'].default_value=.36
    def node(kind,x,y,label):
        n=tree.nodes.new('ShaderNode'+kind);n.location=x,y;n.label=label
        return n
    uv=node('TexCoord',-1160,50,'工艺展开方向')
    vec=node('VectorMath',-950,40,'割木纹与拉丝方向')
    vec.operation='MULTIPLY'
    vec.inputs[1].default_value=[(4,5,1),(7,.45,1),(1.2,1,1),(2,18,1),(1,1,1),(11,4,1)][k]
    tree.links.new(uv.outputs['UV'],vec.inputs[0])
    tex=node('TexNoise',-710,60,'木丝' if k==1 else '轻锤细肌')
    tex.inputs['Scale'].default_value=7.3 if k==1 else 49
    tex.inputs['Detail'].default_value=3;tex.inputs['Roughness'].default_value=.61
    tree.links.new(vec.outputs[0],tex.inputs['Vector'])
    ramp=node('ValToRGB',-458,232,'深浅两道本色')
    for e,gain in zip(ramp.color_ramp.elements,[.43 if k==1 else .84,1.21]):
        e.color=(*[min(1,v*gain) for v in c],1)
    tree.links.new(tex.outputs['Fac'],ramp.inputs[0]);tree.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=node('Bump',-134,-72,'漆皮、锤点与纤维')
    bump.inputs['Strength'].default_value=.06 if k==4 else .206
    bump.inputs['Distance'].default_value=.00056 if k==2 else .00013
    tree.links.new(tex.outputs['Fac'],bump.inputs['Height']);tree.links.new(bump.outputs[0],bs.inputs['Normal'])
    return mat
copper=material('CU','手锤赤铜','D27640',.31,.72,2)
inside=material('IN','锅内搪锡','D8B997',.27,.52,3)
gold=material('BR','拉丝黄铜','E3AB53',.24,.79,3)
amber=material('AM','黄铜滚边','AE6230',.31,.65,3)
wood=material('WO','枫木','CE8A4D',.46,0,1)
walnut=material('WA','烟熏胡桃','663A22',.43,0,1)
tin=material('TI','雾银铆钉','CCB999',.22,.72,3)
pine=material('TE','松石搪瓷','1B5650',.26,.13,0)
black=material('IR','黑铸铁','29312F',.53,.19,0)
cran=material('BE','果印红釉','A72E42',.28,.04,0)
cream=material('IC','象牙白釉','FFF0BC',.39,.014,0)
seal=material('SE','密封垫','E5BB91',.75,0,5)
glass=material('GL','浅青钠钙玻璃','B4DED7',.11,0,4)
def begin(code,title,anchor,pivot):
    global aisle,offset,key
    key=code;offset=V(anchor)
    aisle=bpy.data.collections.new(code+' · '+title)
    s.collection.children.link(aisle)
    aisle['key42']=code;aisle['anchor42']=list(offset);aisle['pivot42']=pivot
def grid(title,n,m,at,mats,loop=True,rev=False,polish=False):
    w=n if loop else n+1
    points=[];faces=[];mapUV=[];indices=[];slots=[]
    for j in range(m+1):
        for i in range(w):
            x,y,z=at(i/n,j);points.append((x,-z,y))
    for j in range(m):
        for i in range(n):
            p=j*w+i;q=j*w+(i+1)%w;quad=(p,q,q+w,p+w)
            uv=((i/n,j/m),((i+1)/n,j/m),((i+1)/n,(j+1)/m),(i/n,(j+1)/m))
            faces.append(quad[::-1] if rev else quad)
            mapUV.extend(uv[::-1] if rev else uv)
            mat=mats(i,j) if callable(mats) else mats
            if mat not in slots:slots.append(mat)
            indices.append(slots.index(mat))
    data=bpy.data.meshes.new(key+' / '+title)
    data.from_pydata(points,[],faces);data.update()
    layer=data.uv_layers.new(name='CarvedUV')
    for i,uv in enumerate(mapUV):layer.data[i].uv=uv
    for mat in slots:data.materials.append(mat)
    for i,f in enumerate(data.polygons):
        f.material_index=indices[i];f.use_smooth=True
    obj=bpy.data.objects.new(data.name,data);obj.location=offset
    aisle.objects.link(obj)
    if polish:
        sub=obj.modifiers.new('手工精修 · 渲染细分','SUBSURF')
        sub.show_viewport=False;sub.levels=1;sub.render_levels=2
    return obj
def profile(name,rows,mat,n=42,x=0,z=0,shape=None):
    def at(u,j):
        a=u*tau;y,r=rows[j];r=max(.00055,r)
        if shape:r*=shape(a,j)
        return (x+r*cos(a),y,z-r*sin(a))
    return grid(name,n,len(rows)-1,at,mat)
def ring(title,x,y,z,r,a,b,mat,n=32,steps=7):
    return profile(title,[(y+b*sin(tau*j/steps),r+a*cos(tau*j/steps)) for j in range(steps+1)],mat,n,x,z)
def drop(title,x,y,z,rx,ry,rz,mat,n=9,m=5):
    def at(u,j):
        t=(j/m-.5)*pi*.981
        return (x+rx*cos(t)*cos(tau*u),y+ry*sin(t),z-rz*cos(t)*sin(tau*u))
    return grid(title,n,m,at,mat,polish=True)
def sweep(title,path,widths,mat,n=8,flatten=1,smooth=False):
    pts=list(map(V,path));side=V((0,0,1));axes=[]
    for i,p in enumerate(pts):
        tangent=(pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)]).normalized()
        if abs(tangent.dot(side))>.99999:side=tangent.orthogonal().normalized()
        side=(side-tangent*side.dot(tangent)).normalized()
        axes.append((side,tangent.cross(side)))
    def at(u,j):
        a,b=axes[j];r=widths[j] if isinstance(widths,list) else widths
        return pts[j]+r*(cos(tau*u)*a+sin(tau*u)*b*flatten)
    return grid(title,n,len(pts)-1,at,mat,polish=smooth)
begin('Saucepan','双耳果铜锅',(0,0,.1535),'stove contact ring, top 433 mm')
# The cylindrical interior at 190–380 mm is the analytic wall of the fluid.
pot=[(.003,0),(.002,.312),(0,.364),(0,.442),(.004,.469),(.015,.49),(.044,.512),(.106,.524),(.178,.532),(.31,.54),(.371,.55),(.391,.562),(.399,.574),(.409,.578),(.422,.574),(.431,.563),(.433,.548),(.431,.533),(.424,.523),(.409,.519),(.38,.512),(.19,.512),(.098,.498),(.055,.479),(.036,.44),(.031,.386),(.031,0)]
profile('复底 · 收腰壁 · 外翻唇',pot,lambda i,j:copper if j<11 else gold if j<18 else inside,56)
for j,y in enumerate([.042,.061,.335,.344]):
    ring('旋压细腰 '+str(j),0,y,0,[.512,.516,.546,.547][j],.0028,.0025,amber if j<2 else gold,44,5)
for sgn in [-1,1]:
    arc=[]
    for i in range(19):
        t=i/18;a=pi*t
        arc.append((sgn*(.518+.273*sin(a)**.8),.268+.046*sin(a),.163*cos(a)))
    sweep('冷把包边',arc,.032,black,10)
    sweep('手部隔热木',arc[4:15],[.034,.043,.046,.046,.046,.046,.046,.046,.046,.043,.034],walnut,10)
    for v in [1,-1]:
        z=.159*v
        sweep('铸座',[(sgn*.477,.262,z),(sgn*.518,.268,z),(sgn*.574,.282,z)],[.053,.048,.033],gold,10)
        drop('内铆头',sgn*.487,.264,z,.013,.024,.025,tin)
        drop('外耳钉',sgn*.545,.304,z,.016,.009,.014,tin)
    for j in [3,14]:sweep('箍',arc[j:j+2],.04,gold,9)
begin('Flint','回收玻璃瓶',(1.269,0,0),'foot y=0, floor .018, bore .121, rim .369')
# Foot/heel, body, shoulder, external thread base, polished rim and real inner wall.
jar=[(.007,0),(.006,.082),(.004,.108),(0,.119),(0,.134),(.004,.144),(.011,.151),(.022,.154),(.033,.155),(.045,.154),(.252,.154),(.276,.153),(.291,.148),(.300,.142),(.31,.132),(.314,.132),(.315,.138),(.319,.14),(.323,.136),(.325,.133),(.352,.133),(.356,.136),(.364,.136),(.368,.134),(.369,.131),(.369,.125),(.367,.122),(.362,.121),(.328,.121),(.307,.122),(.298,.129),(.286,.137),(.274,.139),(.035,.139),(.025,.136),(.02,.13),(.018,.116),(.018,0)]
profile('内外瓶壁 · 收肩与圆唇',jar,glass,44)
for j in range(3):
    def thread(t):
        a=t*1.735+tau*j/3
        return (.135*cos(a),.336+.015*t,-.135*sin(a))
    sweep('三头短螺纹',[thread(i/15) for i in range(16)],[.001]+[.0053]*14+[.001],glass,6,.77)
ring('下口增厚',0,.032,0,.154,.0019,.0027,glass,38,5)
begin('Seal','果印旋盖',(1.269,-.454,0),'rolled hem on table, liner y=.038 touches glass at .369')
lid=[(0,.146),(0,.151),(.002,.154),(.006,.155),(.009,.153),(.011,.15),(.014,.15),(.033,.15),(.043,.149),(.048,.145),(.051,.141),(.051,.133),(.049,.127),(.048,.12),(.049,.097),(.049,.001),(.043,.001),(.043,.129),(.041,.141),(.038,.143),(.01,.143),(.003,.143),(0,.146)]
profile('冲压盖 · 双卷口',lid,lambda i,j:amber if j in [0,3,4] else gold if j<16 else cream,44)
profile('防滑压花',[(.011,.15),(.014,.151),(.035,.151),(.039,.15)],gold,96,shape=lambda a,j:1+.0087*cos(48*a) if j in [1,2] else 1)
profile('软垫密合圈',[(.038,.117),(.038,.134),(.039,.138),(.043,.138),(.043,.117)],seal,40)
# The three inward lugs enter through the gaps between thread starts.
# At final torque they are directly below the three glass ramps. The
# compression plane is set by the liner, not by the stamped metal edge.
for j in range(3):
    def tab(u):
        a=1.735*.33+.116*(u-.5)+tau*j/3
        return (.1426*cos(a),.00386+.015*.116/1.735*(u-.5),-.1426*sin(a))
    sweep('卷边 · 锁扣 '+str(j+1),[tab(i/5) for i in range(6)],[.001,.004,.0054,.0054,.004,.001],amber,8,.36)
ring('冲印内圈',0,.049,0,.115,.0024,.0021,amber,36,5)
profile('窑青漆面',[(.048,.084),(.051,.087),(.052,.083),(.052,0)],pine,30)
ring('金边',0,.052,0,.085,.0018,.0018,cream,32,5)
for x,z,r,c in [(-.026,.011,.028,cran),(.023,.018,.024,gold),(-.002,.041,.013,cream)]:
    drop('嵌漆双莓',x,.052,z,r,.0032,r,c,14,4)
    drop('漆印亮点',x-.006,.055,z-.009,.004,.0011,.006,cream,8,3)
for sign in [-1,1]:
    def leaf(u,j):
        return (sign*(.001+.044*u),.053+.002*sin(pi*u),-.017-.029*u+(j/2-1)*.014*sin(pi*u)+.002*j)
    grid('对生叶纹',9,2,leaf,cream,loop=False,rev=sign>0)
sweep('刻梗',[(0,.053,-.007),(0,.054,-.016),(.004,.054,-.037),(.014,.054,-.055)],.0028,gold,6)
begin('Scoop','厚壁枫木量勺',(-.217,.103,.523),'level bowl rim at y=0; spout x=.249')
# The inner volume is a half ellipsoid with a drawn lip at +X.
rows=[(.002,-.202),(.269,-.197),(.486,-.18),(.676,-.154),(.812,-.123),(.917,-.081),(1.007,-.043),(1.062,-.012),(1.07,-.004),(1.055,.001),(1.015,.002)]
rows+= [(max(.003,cos(i*pi/20)),-.185*sin(i*pi/20)) for i in range(11)]
def scoop(u,j):
    a=u*tau;r,h=rows[j];lip=.022*exp(-10*(1-cos(a)))*min(1,r)**7
    return (.227*r*cos(a)+lip,h,-.176*r*sin(a))
grid('量勺 · 薄唇舀口',38,len(rows)-1,scoop,lambda i,j:wood if j!=9 else walnut)
handle=[(-.197,-.042,0),(-.222,-.013,0),(-.235,.008,0),(-.26,.044,0),(-.284,.082,0),(-.319,.142,0),(-.375,.25,0),(-.432,.366,0),(-.47,.459,0),(-.498,.54,0),(-.52,.608,0),(-.538,.651,0),(-.548,.665,0),(-.556,.671,0),(-.559,.673,0)]
sweep('榫接匙颈 · 水滴握柄',handle,[.026,.049,.05,.043,.034,.029,.031,.033,.034,.039,.042,.042,.036,.022,.001],wood,14,.81,True)
for j in [5,10]:
    a,b=V(handle[j]),V(handle[j+1])
    r=.031 if j==5 else .0438
    sweep('包铜窄箍',[a.lerp(b,v) for v in [0,.02,.097,.122]],[r-.002,r,r,r-.002],gold,14,.83)
drop('黄铜吊孔外圈',-.531,.629,.032,.015,.015,.009,amber)
drop('吊孔暗面',-.531,.629,.039,.009,.009,.005,walnut)
s['design']='双莓岛 · 果酱厨房 / Original interactive tabletop set'
s['assembly']='Firing deck at 153.5 mm. Y-up to Z-up, origin at the tabletop. One jar and cap instanced three times.'
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(here/'果丘保藏工房.blend'),compress=True,check_existing=False)
print('parts',len(s.objects),'materials',len(bpy.data.materials))
