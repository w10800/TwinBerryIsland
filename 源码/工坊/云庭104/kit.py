"""双莓岛 • 云庭 / Blender 4.5. World metres, Blender Z up, visitor on -Y.
Run with Blender Python in this directory, no render, network or add-ons.
Rebuilds editable kit and two LODs as an offline module.
"""
from pathlib import Path
import bpy, math, struct, base64, json, os
from math import pi,cos,sin
from mathutils import Vector
here=Path(__file__).resolve().parent
dest=here.parents[1]/'twinAssets104.js'
try:os.nice(12)
except:pass
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
scene.render.threads_mode='FIXED';scene.render.threads=1
names=['柚木','浅梣','暖白磨石','钛铜','烟青粉末钢','湖绿羊毛','柿色呢绒','天青瓷','暖白瓷','绛色皮','银钢','深色胶','黑晶','米纸','松青油漆','海军蓝布']
colors=[0x965b36,0xd7aa78,0xf3e7ce,0xd1a158,0x23404a,0x38827a,0xb95438,0x90beb8,0xfff8df,0x854038,0xabb7b5,0x1e2c31,0x0e2936,0xf1cf92,0x37634c,0x315472]
mats=[]
for i,c in enumerate(colors):
 m=bpy.data.materials.new(names[i]);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 rgb=[((c>>k&255)/255)**2.2 for k in [16,8,0]]+[1]
 m.diffuse_color=rgb;p.inputs['Base Color'].default_value=rgb
 p.inputs['Metallic'].default_value=.78 if i in (3,10) else .02
 p.inputs['Roughness'].default_value=.29 if i in (3,7,8,10,12) else .79 if i in (5,6,15) else .53
 if i in (0,1,2,5,6,9,15):
  nt=m.node_tree;noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=34 if i<3 else 164;noise.location=(-575,-245)
  bump=nt.nodes.new('ShaderNodeBump');bump.location=(-320,-208);bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.003
  nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],p.inputs['Normal'])
 mats.append(m)
def mesh(name,verts,faces,c,bevel=0,smooth=False):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
 import bmesh
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(me);bm.free()
 me.materials.append(mats[c]);uv=me.uv_layers.new()
 for f in me.polygons:
  f.use_smooth=smooth
  u,v,w=map(abs,f.normal)
  for j in f.loop_indices:
   x,y,z=me.vertices[me.loops[j].vertex_index].co
   uv.data[j].uv=((y if u>max(v,w) else x)*1.2,(y if w>=max(u,v) else z)*1.2)
 ob=bpy.data.objects.new(name,me);col.objects.link(ob);ob.parent=pivot;ob['palette']=c
 if bevel and hi and name not in ('按键','竖向企口','藏书','冷凝器木格','沙拉','浆果'):
  mod=ob.modifiers.new('滚边 / 可调圆角','BEVEL');mod.width=bevel;mod.segments=1 if bevel<=.006 else 2;mod.limit_method='ANGLE';mod.harden_normals=True
  norm=ob.modifiers.new('板材法线','WEIGHTED_NORMAL');norm.keep_sharp=True
 return ob
def skin(name,rows,c,bevel=0,smooth=False,loop=True):
 n=len(rows[0]);faces=[]
 for i in range(len(rows)-1):
  for j in range(n if loop else n-1):
   k=i*n+j;l=i*n+(j+1)%n;faces.append([k,l,l+n,k+n])
 if loop:faces+=[list(reversed(range(n))),list(range(n*(len(rows)-1),n*len(rows)))]
 return mesh(name,[v for row in rows for v in row],faces,c,bevel,smooth)
def box(x,y,z,w,d,h,c,r=.008,name='榫板'):
 rows=[[(x+w*a/2,y+d*b/2,z+h*j/2) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]] for j in (-1,1)]
 return skin(name,rows,c,r)
def line(a,b,r,c,n=10,name='管件'):
 A=Vector(a);B=Vector(b);t=(B-A).normalized();X=t.orthogonal().normalized();Y=t.cross(X)
 n=n if hi else max(5,n//2)
 return skin(name,[[p+r*(cos(2*pi*i/n)*X+sin(2*pi*i/n)*Y) for i in range(n)] for p in [A,B]],c)
def path(points,r,c,name='滚边'):
 rows=[];n=7 if hi else 4
 for i,P in enumerate(points):
  t=(Vector(points[min(len(points)-1,i+1)])-Vector(points[max(i-1,0)])).normalized()
  if not rows:X=t.orthogonal().normalized()
  Y=t.cross(X).normalized();X=Y.cross(t)
  rows.append([Vector(P)+r*(cos(2*pi*j/n)*X+sin(2*pi*j/n)*Y) for j in range(n)])
 skin(name,rows,c,0,True)
def lathe(x,y,profile,c,name='旋压件',n=24):
 n=n if hi else max(8,n//2)
 skin(name,[[(x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n),z) for i in range(n)] for r,z in profile],c,.002)
def curve(x,y,z,w,d,h,k,c,r=.008,name='弧板'):
 n=22 if hi else 10
 rows=[]
 for i in range(n+1):
  u=2*i/n-1
  rows.append([(x+u*w/2,y+k*u*u+b*d/2,z+l*h/2) for b,l in [(-1,-1),(1,-1),(1,1),(-1,1)]])
 skin(name,rows,c,r)
def build(key):
 if key=='desk':
  curve(0,.041,.085,2.09,.548,.17,.157,4)
  curve(0,.027,.514,2.145,.628,.728,.157,0)
  for s in [-1,1]:curve(0,-.303,.508+s*.338,2.14,.034,.023,.157,3,0)
  if hi:
   for i in range(-22,23):box(i*.045,-.30+.157*(i*.045/1.073)**2,.522,.019,.029,.608,1,.004,'竖向企口')
  curve(0,.05,.913,2.259,.82,.087,.161,2,.021,'石材台面')
  curve(0,.039,.85,2.192,.746,.035,.166,3,.006)
  box(.598,-.144,.968,.637,.331,.023,5,.007,'签字皮垫')
  if hi:
   box(.591,-.156,.985,.211,.265,.01,8,.002,'回执')
   line((.78,-.232,.993),(.751,-.053,.996),.008,3,8,'签字笔')
 elif key in ['chair','reader']:
  office=key=='chair';c=5 if office else 6
  if office:
   for i in range(5):
    a=2*pi*i/5;x=.309*cos(a);y=.309*sin(a)
    line((0,0,.143),(x,y,.09),.022,10)
    line((x,y,.093),(x,y,.036),.014,4)
    line((x-.022*sin(a),y+.022*cos(a),.032),(x+.022*sin(a),y-.022*cos(a),.032),.032,11,12,'脚轮')
   lathe(0,0,[(.042,.079),(.061,.142),(.045,.186),(.029,.202),(.029,.354),(.154,.395)],4,'升降座',14)
  else:
   for s in [-1,1]:
    for j in [-1,1]:line((s*.231,j*.218,.014),(s*.178,j*.149,.429),.026,0,10,'榉木椅脚')
  box(0,-.012,.403,.479,.431,.059,0,.026)
  box(0,-.032,.469,.524,.477,.117,c,.053,'坐垫')
  for s in [-1,1]:
   path([(s*.192,.138,.389),(s*.203,.221,.532),(s*.211,.262,.825)],.021,4 if office else 0)
   if office:box(s*.242,-.054,.688,.057,.246,.041,4,.014);line((s*.239,.012,.462),(s*.239,.012,.683),.014,10)
  curve(0,.252,.829,.529,.066,.446 if office else .294,-.098,c,.029,'弯曲靠背')
  curve(0,.284,.807,.531,.025,.332 if office else .263,-.097,4 if office else 1)
  if hi:
   for h in [.452,.493]:path([(.246*cos(j*pi/12),-.029+.222*sin(j*pi/12),h) for j in range(25)],.004,13)
 elif key=='cart':
  for s in [-1,1]:
   for k in [-1,1]:
    x=s*.462;y=k*.198;line((x-.023,y,.066),(x+.023,y,.066),.066,11,14,'橡胶轮');line((x,y,.066),(x,y,1.038),.019,3)
   line((s*.462,-.217,1.034),(s*.462,.217,1.034),.028,0)
  for j in range(3):
   h=.184+j*.308
   box(0,0,h,.946,.465,.03,14);box(0,.222,h+.08,.901,.023,.144,14);box(0,-.227,h+.034,.901,.023,.048,3)
   for i in range(11-j*2):
    x=i*.073-.384;H=.183+.071*(.5+.5*sin(i*1.3+j));box(x,.019,h+.016+H/2,.069,.294,H,[4,5,6,9,13,15][(i+j*2)%6],.004,'藏书')
    if hi:box(x,-.131,h+.089,.059,.008,.012,13,0)
 elif key=='terminal':
  box(0,.065,.012,.287,.224,.024,4);box(0,.106,.169,.087,.041,.303,10)
  box(0,.076,.351,.636,.051,.383,4,.017,'终端边框');box(0,.048,.355,.604,.012,.337,12,.004)
  box(-.046,-.172,.013,.445,.147,.026,4)
  if hi:
   for i in range(13):
    for j in range(4):box(-.241+i*.032,-.223+j*.032,.031,.029,.028,.011,10 if j<1 else 11,.003,'按键')
   path([(.017,.092,.235),(.067,.19,.023),(.204,.234,.012),(.352,.102,.01),(.326,-.183,.014)],.006,11)
  box(.262,-.173,.022,.073,.125,.041,11,.019)
 elif key=='lamp':
  lathe(0,0,[(.141,0),(.144,.024),(.101,.037),(.03,.047)],3)
  path([(0,0,.034),(0,0,.381),(.018,0,.438),(.064,0,.482),(.166,0,.483),(.204,0,.439)],.012,3)
  lathe(.204,0,[(.161,.316),(.155,.347),(.062,.418),(.038,.441)],14,'搪瓷灯罩')
  lathe(.204,0,[(.136,.311),(.136,.32)],8)
 elif key=='table':
  lathe(0,0,[(.338,0),(.34,.031),(.285,.057),(.121,.097),(.069,.201),(.066,.595),(.149,.681),(.298,.709)],4,'喇叭底盘',32)
  lathe(0,0,[(.619,.705),(.646,.728),(.648,.743)],3,n=40)
  lathe(0,0,[(.647,.741),(.652,.761),(.637,.791)],2,n=40)
 elif key=='scope':
  box(0,0,.031,.476,.307,.062,4,.021)
  line((-.167,.064,.032),(-.167,.064,.564),.029,10)
  line((-.167,.064,.475),(.079,.064,.475),.036,3)
  lathe(.079,.064,[(.054,.211),(.062,.291),(.086,.32),(.086,.524),(.045,.546),(.037,.639)],4)
  box(.069,0,.126,.294,.232,.031,10)
  lathe(.063,0,[(.075,.143),(.075,.163)],7)
  line((-.02,.067,.371),(.187,.067,.371),.039,3)
  line((.078,.064,.612),(.076,-.048,.712),.042,11)
 elif key=='pot':
  lathe(0,0,[(.107,0),(.13,.036),(.131,.182),(.093,.248),(.074,.258)],7)
  lathe(0,0,[(.091,.251),(.089,.266),(.026,.293),(.021,.326)],3)
  path([(-.096,0,.21),(-.17,0,.247),(-.211,0,.203),(-.211,0,.113),(-.119,0,.072)],.014,0)
  path([(.106,0,.071),(.181,0,.142),(.21,0,.229),(.272,0,.249)],.018,7)
 elif key=='espresso':
  # 2-group counter-top brewer; visitor is at Blender -Y.
  box(0,0,.052,.968,.529,.098,4,.022,'接水底盘')
  box(0,.172,.322,.94,.185,.495,14,.029,'锅炉背板')
  box(0,.021,.525,1.024,.538,.197,7,.047,'双头萃取机')
  curve(0,-.232,.538,.969,.029,.094,.033,3,.008,'仪表条')
  box(0,0,.633,.903,.421,.023,10,.004,'温杯台')
  for s in (-1,1):
   x=.209*s
   lathe(x,-.102,[(.052,.338),(.092,.358),(.089,.412),(.076,.451)],10,'冲煮头',14)
   line((x,-.138,.371),(x+s*.092,-.353,.337),.022,11,9,'冲煮把手')
   line((x,-.227,.539),(x,-.265,.539),.042,10,15,'压力表')
   line((x,-.266,.539),(x,-.272,.539),.032,8,15)
   path([(.416*s,-.083,.441),(.451*s,-.107,.316),(.427*s,-.195,.141)],.009,10)
   lathe(x,-.122,[(.053,.108),(.082,.21),(.071,.207),(.043,.134)],8,'萃取杯',18)
   for i in (-1,1):
    lathe(.194*i+x*.826,.041,[(.069,.645),(.058,.723),(.041,.73)],8,'预热杯',12)
  if hi:
   for i in range(-12,13):box(i*.032,-.136,.109,.015,.209,.009,10,0)
   for s in (-1,1):line((s*.408,-.196,.667),(s*.408,.198,.667),.01,3)
 elif key=='barstool':
  for a in (-1,1):
   for b in (-1,1):line((a*.205,b*.189,.009),(a*.122,b*.114,.713),.021,0)
  path([(.235*cos(j*pi/12),.229*sin(j*pi/12),.287) for j in range(25)],.014,3)
  lathe(0,0,[(.175,.679),(.224,.704),(.221,.742),(.18,.758)],14,'真皮高凳',18)
  for s in (-1,1):line((s*.163,.115,.692),(s*.166,.186,.975),.018,3)
  curve(0,.19,.955,.41,.044,.171,-.079,0,.016,'弯木矮背')
 elif key=='booth':
  def arc(name,r0,r1,b,h,c,a0=-1.341,a1=1.341,N=32,bevel=.015):
   N=N if hi else max(4,N//2);rows=[]
   for i in range(N+1):
    a=a0+(a1-a0)*i/N
    rows.append([(r*sin(a),-r*cos(a),z) for r,z in [(r0,b),(r1,b),(r1,h),(r0,h)]])
   skin(name,rows,c,bevel)
  arc('暗藏底座',1.116,1.671,.002,.154,4)
  arc('铜压条',1.072,1.744,.146,.197,3,bevel=0)
  arc('橡木托座',1.082,1.73,.189,.386,0)
  arc('环抱背壳',1.584,1.751,.379,1.163,1)
  arc('亮边压顶',1.58,1.758,1.141,1.187,3,bevel=.007)
  for i in range(7):
   a=-1.33+i*.38
   arc('分片座包',1.061,1.623,.381,.537,5,a+.006,a+.374,5,.034)
   arc('分片背包',1.514,1.681,.528,1.103,15 if i in (0,6) else 5,a+.008,a+.372,5,.039)
   if hi:arc('侧缝滚边',1.056,1.071,.448,.462,13,a+.011,a+.372,6,0)
 elif key=='pastry':
  # Glazing mounted separately in the runtime for proper alpha ordering.
  box(0,0,.438,2.411,.747,.872,14,.031,'低温柜体')
  box(0,0,.081,2.438,.777,.081,3,.016,'通风裙边')
  for i in range(3):
   box(0,.012,.881+i*.229,2.438,.712-i*.074,.031,8,.006,'瓷托盘')
   for j in range(-3,4):
    x=j*.307;y=-.061+.021*i;h=.898+i*.229
    if i==2:
     lathe(x,y,[(.099,h),(.097,h+.03),(.074,h+.081),(.02,h+.099)],13,'小圆面包',14)
    else:
     lathe(x,y,[(.086,h),(.09,h+.103)],13 if i else 9,'蛋糕胚',14)
     lathe(x,y,[(.093,h+.099),(.084,h+.133),(.063,h+.14)],8,'乳酪顶',14)
     lathe(x,y,[(.027,h+.136),(.033,h+.167),(.008,h+.187)],6 if j%2 else 15,'浆果',9)
  for s in (-1,1):
   box(s*1.194,.256,1.212,.041,.064,.689,3,.005)
   path([(1.19*s,-.359,.873),(1.19*s,-.342,1.272),(1.19*s,-.241,1.484),(1.19*s,-.094,1.552),(1.19*s,.261,1.552)],.016,3)
  box(0,.049,1.559,2.446,.491,.045,1,.008,'工作顶')
  if hi:
   for j in range(-13,14):box(j*.074,-.38,.427,.018,.551,.021,0,0,'冷凝器木格')
 elif key=='dish':
  lathe(0,0,[(.104,.001),(.161,.018),(.169,.034),(.163,.043),(.119,.033),(.111,.024)],8,'骨瓷盘',24)
  lathe(0,0,[(.105,.024),(.111,.032),(.098,.058)],13,'烤饼',16)
  for j in range(5):
   x=.062*cos(j*2*pi/5);y=.062*sin(j*2*pi/5)
   lathe(x,y,[(.026,.057),(.031,.068),(.012,.089)],6 if j%2==0 else 14,'沙拉',9)
  for s in (-1,1):
   x=.201*s
   box(x,0,.008,.019,.22,.012,10,.003,'餐叉柄')
   box(x,.088,.011,.033,.044,.01,10,0)
   for i in range(3):box(x+.012*(i-1),.127,.011,.006,.068,.012,10,0)
 elif key=='book':
  for s in (-1,1):
   for i in range(3 if hi else 1):
    rows=[]
    for j in range(12):
     u=j/11;Z=.028+(.033 if s>0 else .05)*sin(u*pi)**.73+.011*i
     rows.append([(s*(.008+.213*u),v,Z+k) for v,k in [(-.152,0),(.152,0),(.152,.009),(-.152,.009)]])
    skin('展页',rows,8 if i else 13)
   box(.117*s,0,.016,.234,.324,.031,9,.006,'书封')
   if hi:
    for j in range(6):
     sections=[]
     for k in range(7):
      u=.31+(.411-.025*(j%3))*k/6
      height=.028+(.033 if s>0 else .05)*sin(u*pi)**.73+.022+.009
      y=.094-j*.031
      sections.append([(s*(.008+.213*u),y+d,height+z) for d,z in [(-.003,-.003),(.003,-.003),(.003,.001),(-.003,.001)]])
     skin('嵌线墨印',sections,4)
 elif key=='telescope':
  lathe(0,0,[(.245,.003),(.241,.079),(.161,.138),(.082,.174),(.061,1.06),(.127,1.174)],4,'望远镜座',18)
  for s in (-1,1):
   path([(0,0,1.133),(.199*s,.02,1.244),(.195*s,0,1.484)],.026,3)
   line((.095*s,-.221,1.421),(.095*s,.33,1.557),.088,14,16,'斜向镜筒')
   line((.095*s,.281,1.546),(.095*s,.354,1.563),.096,3,16)
   line((.095*s,.341,1.563),(.095*s,.363,1.565),.071,12,16)
   line((.095*s,-.21,1.423),(.095*s,-.279,1.409),.054,11,14)
 elif key=='spandrel':
  # Steam bent half arch above the lending hall.
  for j in range(4):
   points=[]
   for i in range(27):
    a=pi*i/26
    points.append(((1.316+.027*j)*cos(a),j*.068,.028+.693*sin(a)+j*.04))
   path(points,.026,3 if j==0 else 1)
keys=['desk','chair','reader','cart','terminal','lamp','table','scope','pot','espresso','barstool','booth','pastry','dish','book','telescope','spandrel']
data={}
for hi in [False,True]:
 for j,key in enumerate(keys):
  col=bpy.data.collections.new(key+(' / near' if hi else ' / medium'));scene.collection.children.link(col)
  pivot=bpy.data.objects.new(key,None);col.objects.link(pivot);pivot.location=(3*(j%3),3*(j//3),0)
  build(key)
  bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get()
  buf=bytearray();index=[];row={}
  for ob in col.objects:
   if ob==pivot:continue
   eo=ob.evaluated_get(deps);me=eo.to_mesh();me.calc_loop_triangles()
   for tri in me.loop_triangles:
    for k in tri.loops:
     P=me.vertices[me.loops[k].vertex_index].co;N=me.corner_normals[k].vector;U=me.uv_layers.active.data[k].uv
     code=struct.pack('<3h3b2hB',*(round(f*10000) for f in (P.x,P.z,-P.y)),*(round(f*127) for f in (N.x,N.z,-N.y)),round(U.x*4096),round(U.y*4096),ob['palette'])
     if code not in row:row[code]=len(row);buf.extend(code)
     index.append(row[code])
   eo.to_mesh_clear()
  assert len(row)<65535
  buf.extend(struct.pack('<%dH'%len(index),*index))
  data.setdefault(key,[]).append([len(row),len(index),base64.b64encode(buf).decode()]);print(key,hi,len(row),len(index)//3)
  if not hi:col.hide_viewport=True;col.hide_render=True
dest.write_text('const TwinAssets104='+json.dumps([colors,data],separators=(',',':'))+';\n')
bpy.ops.wm.save_as_mainfile(filepath=str(here/'云庭器物.blend'),compress=True)
