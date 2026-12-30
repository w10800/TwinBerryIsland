"""Pearl · hand-built surfacing studies. Blender 4.5 / bpy.
Lengths are metres. Author in the game axes and rotate into Blender at build.
Each recipe creates editable, individually named meshes, one collection per SKU.
The export uses a 0.1 mm grid and a per-vertex normal and UV, no external media."""
import bpy, bmesh, sys, json, struct, base64, math
from mathutils import Vector
from math import sin, cos, pi, sqrt
from pathlib import Path
ROOT=Path(__file__).resolve().parent
TARGET=ROOT.parents[1]/'pearlAtelier104.js'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
scene.unit_settings.system='METRIC'
TAU=2*pi
# Numeric finishes: wood, satin brass, unglazed, porcelain, fabric, glaze, leaf, light.
colors={'walnut':('70452e',0),'ash':('c79c69',0),'rattan':('dbb77d',0),'brass':('cca367',1),'bronze':('996443',1),'steel':('a6b7ba',1),'iron':('283339',1),
 'cream':('f3e9ce',3),'teal':('275e60',5),'celadon':('8fb9ad',5),'milk':('fff7e6',3),'glaze':('416885',5),'jade':('8dcbbf',5),'tea':('84431f',5),
 'cotton':('e5d9bf',4),'tweed':('3d556f',4),'leather':('ab6a42',4),'green':('438275',4),'silk':('f8efdf',4),'stripe':('d89166',4),
 'poppy':('b65c44',2),'dough':('eec477',2),'crust':('bc6028',2),'gloss':('dd903e',2),'slice':('f6d797',2),
 'leaf':('386851',6),'bud':('89aa66',6),'orchid':('f7c5ba',6),'rose':('c74d60',6),'gold':('ffc66c',6),'lamp':('ffe8af',7)}
def lin(n):
 v=n/255;return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
materials={}
for name,(code,coat) in colors.items():
 m=bpy.data.materials.new(name);m.diffuse_color=[lin(i) for i in bytes.fromhex(code)]+[1]
 m.metallic=.79 if coat==1 else 0;m.roughness=[.56,.21,.81,.28,.79,.18,.61,.2][coat]
 materials[name]=m
assets={}
def asset(fn):assets[fn.__name__]=fn;return fn
def orient(p):return (p[0],-p[2],p[1])
def game(p):return (p[0],p[2],-p[1])
def soften(n):return max(5,round(n*.51)) if low else n
def surface(label,rows,color):
 # Continuous mapped strip. Close both ends with radial fans. All shapes are solids.
 n=len(rows[0]);v=[orient(p) for r in rows for p in r];faces=[];uv=[]
 for j in range(len(rows)-1):
  a=j/(len(rows)-1);b=(j+1)/(len(rows)-1)
  for i in range(n):
   u=i/n;w=(i+1)/n;k=j*n+i;l=j*n+(i+1)%n
   faces.append((k,l,l+n,k+n));uv.append([(u,a),(w,a),(w,b),(u,b)])
 def disc(i):return (.5+.493*cos(TAU*i/n),.5+.493*sin(TAU*i/n))
 for offset in (0,len(v)-n):
  for i in range(1,n-1):
   faces.append((offset,offset+i,offset+i+1));uv.append([disc(0),disc(i),disc(i+1)])
 mesh=bpy.data.meshes.new(label);mesh.from_pydata(v,[],faces);mesh.update()
 channel=mesh.uv_layers.new(name='Pattern')
 for p,U in zip(mesh.polygons,uv):
  p.use_smooth=p.loop_total==4
  for li,Q in zip(p.loop_indices,U):channel.data[li].uv=Q
 bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
 assert all(e.is_manifold and e.is_contiguous for e in bm.edges),label
 assert bm.calc_volume(signed=True)>0,label
 bm.to_mesh(mesh);bm.free();mesh.update()
 mesh.materials.append(materials[color]);o=bpy.data.objects.new(label,mesh);collection.objects.link(o)
 return o
def sp(x,p):return math.copysign(abs(x)**p,x)
def lathe(name,c,x,y,z,prof,n=20,p=1,warp=None):
 rows=[];n=soften(n)
 for j,params in enumerate(prof):
  h,a,*tail=params;b=tail[0] if tail else a
  def point(t):
   v=(x+a*sp(cos(t),p),y+h,z+b*sp(sin(t),p))
   return warp(v,t,j) if warp else v
  rows.append([point(TAU*i/n) for i in range(n)])
 surface(name,rows,c)
def cushion(name,c,x,y,z,w,h,d,n=24,p=.32,fold=0):
 def fabric(v,t,j):
  a,b,e=v
  if j>3:b+=fold*(.39*cos(a*25)+.3*sin(a*14+e*9)+.3*sin(a*46))*(abs(e-z)*2/d)**.7
  return a,b,e
 lathe(name,c,x,y,z,[(f*h,w*k/2,d*k/2) for f,k in [(0,.84),(.07,.95),(.29,1),(.55,1),(.82,.975),(.96,.91),(1,.76)]],n,p,fabric)
def rod(name,c,x,y,z,r,h,n=12):
 lathe(name,c,x,y,z,[(0,r*.93),(h*.08,r),(h*.92,r),(h,r*.93)],n)
def sweep(name,c,points,radii,n=9):
 # Parallel-transported profile with variable wall thickness.
 n=soften(n);pts=list(map(Vector,points));seed=None;rows=[]
 for j,o in enumerate(pts):
  t=(pts[min(len(pts)-1,j+1)]-pts[max(0,j-1)]).normalized()
  if seed is None:seed=Vector((0,1,0)) if abs(t.y)<.95 else Vector((1,0,0))
  v=t.cross(seed).normalized();seed=v.cross(t).normalized()
  r=radii[j] if isinstance(radii,list) else radii
  rx,rz=r if isinstance(r,tuple) else (r,r)
  rows.append([tuple(o+seed*(rx*cos(TAU*i/n))+v*(rz*sin(TAU*i/n))) for i in range(n)])
 surface(name,rows,c)
def bend(name,c,ctrl,r,n=9,N=18):
 N=soften(N);a,b,d,e=map(Vector,ctrl)
 points=[a*(1-u)**3+b*(3*u*(1-u)**2)+d*(3*u*u*(1-u))+e*(u**3) for u in [j/N for j in range(N+1)]]
 sweep(name,c,points,[r(u/N) for u in range(N+1)] if callable(r) else r,n)
def ellipse(name,c,x,y,z,rx,ry,rz,n=12):
 lathe(name,c,x,y,z,[(ry*sin(t),rx*cos(t),rz*cos(t)) for t in [-1.42,-.88,-.37,.19,.73,1.18,1.437]],n)
@asset
def tailor():
 # French dress form. Elliptical hip, darted waist, shoulder and neck stations.
 P=[(0,.211,.155),(.018,.233,.169),(.105,.238,.168),(.175,.213,.146),(.257,.156,.116),(.323,.149,.112),(.41,.174,.126),(.47,.191,.151),(.545,.208,.164),(.618,.205,.136),(.67,.232,.111),(.72,.204,.095),(.76,.089,.075),(.806,.073,.069),(.841,.071,.068)]
 def shift(v,t,j):
  x,y,z=v;return (x,y-.039*(abs(cos(t))**2 if j in (10,11) else 0),z+.013*sin(pi*j/13)+(.024*sin(2*t)**2 if 7<=j<=8 and sin(t)>0 else 0))
 lathe('01 / stitched body','cotton',0,.832,0,P,28,1,shift)
 for side in [-1,1]:
  if not low:
   for sign in [-1,1]:
    t=pi*.5*sign+side*.507;line=[shift(((a+.0017)*cos(t),.832+h,(b+.0017)*sin(t)),t,j) for j,(h,a,b) in enumerate(P)]
    sweep('02 / princess seam','walnut',line,.0019,5)
  bend('03 / scrolled foot','brass',[(0,.188,0),(side*.23,.163,0),(side*.202,.039,.09),(side*.304,.023,.11)],.019)
  bend('03 / scrolled foot','brass',[(0,.188,0),(side*.156,.153,0),(side*.206,.023,-.21),(side*.241,.023,-.207)],.023)
 lathe('04 / column','walnut',0,.101,0,[(0,.039),(.055,.061),(.143,.034),(.167,.058),(.198,.045),(.417,.031),(.495,.056),(.597,.024),(.735,.022)],14)
 lathe('05 / waist tape','teal',0,1.109,.007,[(0,.162,.122),(.046,.154,.119)],26)
 lathe('06 / turned finial','brass',0,1.668,0,[(0,.076),(.018,.076),(.034,.034),(.064,.026),(.089,.041),(.111,.021)],16)
 # Silk falls from one shoulder past the bust to a pinned hip.
 for i in range(3 if not low else 1):
  a=i*.031
  bend('07 / bias drape','tweed' if i!=1 else 'stripe',[(.157-a,1.524,.075),(.189-a,1.38,.308),(-.178-a,1.095,.134),(-.183+a,.832,.169)],lambda t:(.025+.023*t,.016),10)
@asset
def teapot():
 lathe('glazed round belly and foot','celadon',0,0,0,[(0,.082),(.009,.09),(.02,.09),(.03,.116),(.054,.144),(.103,.169),(.134,.171),(.17,.156),(.202,.114),(.205,.096),(.215,.09)],28)
 lathe('fitted lid','teal',0,.211,0,[(0,.107),(.009,.105),(.024,.064),(.028,.021),(.05,.03),(.063,.014)],20)
 bend('pouring lip','celadon',[(.116,.093,0),(.232,.099,0),(.218,.233,0),(.319,.237,0)],lambda t:.017+.043*(1-t)**2,14)
 bend('wrapped handle','walnut',[(-.12,.174,0),(-.354,.287,0),(-.332,.033,0),(-.119,.051,0)],.019,12)
 if not low:
  for j in range(4):rod('gilt collar','brass',0,.121+j*.004,0,.173-j*.0001,.002,28)
@asset
def cup():
 lathe('celadon saucer with rim','teal',0,0,0,[(0,.051),(.005,.061),(.017,.122),(.023,.135),(.031,.133),(.015,.086),(.012,.035)],24)
 lathe('tea bowl with foot and interior','cream',0,.013,0,[(0,.038),(.008,.04),(.013,.053),(.042,.071),(.089,.083),(.102,.084),(.106,.082),(.103,.079),(.089,.077),(.032,.058),(.017,.039)],24)
 rod('tea surface','tea',0,.099,0,.076,.003,24)
@asset
def croissant():
 # Laminations follow the arc of a hand-rolled crescent.
 for j in range(9):
  u=(j-4)/4;a=u*1.31
  def pt(v):return (.148*sin(v),.055-.014*abs(u),.115*(1-cos(v)))
  r=.055*(1-.55*abs(u)**2)
  sweep('laminated folds','gloss' if j%2 else 'crust',[pt(a+t) for t in [-.227,-.15,.117,.237]],[(r*k,r*1.17*k) for k in [.7,1.01,1,.84]],14)
  if not low:
   sweep('split edge','dough',[pt(a+t) for t in [.077,.11]],(r*1.014,r*1.195),14)
@asset
def mixer():
 cushion('weighted pedestal','teal',0,0,0,.42,.066,.578,22,.46)
 lathe('enamel casting','teal',0,.05,-.172,[(0,.146,.093),(.059,.135,.112),(.18,.084,.097),(.355,.092,.104),(.379,.121,.116),(.42,.118,.12)],20,.57)
 lathe('stainless mixing bowl','steel',0,.063,.076,[(0,.089),(.061,.128),(.154,.176),(.239,.186),(.263,.194),(.271,.194),(.272,.183),(.154,.166),(.079,.128),(.019,.083)],24)
 sweep('arched motor casing','teal',[(0,.461,z) for z in [-.32,-.302,-.249,.126,.189,.205]],[(.057,.059),(.098,.113),(.111,.123),(.113,.126),(.092,.11),(.066,.074)],22)
 rod('planet hub','brass',0,.322,.076,.043,.09);rod('spindle','iron',0,.245,.076,.014,.086)
 for k in [-1,1]:bend('wire whisk','steel',[(0,.263,.076),(.084*k,.239,.076),(.042*k,.138,.076),(0,.111,.076)],.006,6,10)
 sweep('trim ring','brass',[(0,.461,.129),(0,.461,.153)],(.115,.126),22)
 sweep('knob','iron',[(0,.461,.182),(0,.461,.233)],.043,14)
@asset
def bath():
 lathe('carved limestone shell','cream',0,0,0,[(0,.868,.411),(.052,.932,.464),(.411,1.066,.554),(.61,1.102,.583),(.662,1.088,.574),(.68,1.053,.547),(.675,.967,.47),(.64,.949,.452),(.271,.827,.384),(.15,.697,.318),(.137,.589,.291)],36,.72)
 lathe('mineral water','jade',0,.544,0,[(0,.931,.445),(.011,.931,.445),(.013,.916,.438)],36,.72)
 rod('brass mount','bronze',-.697,0,-.614,.081,.052)
 bend('basin filler','brass',[(-.697,.04,-.614),(-.697,1.161,-.681),(-.697,1.042,-.353),(-.697,.832,-.32)],.031,12)
 sweep('lever','brass',[(-.689,.68,-.613),(-.562,.68,-.614)],.016)
@asset
def bed():
 cushion('shadow plinth','walnut',0,0,0,1.79,.246,2.061)
 cushion('bound ticking','cream',0,.226,0,1.862,.284,2.12)
 cushion('soft quilt','silk',0,.436,.225,1.925,.201,1.753,40,.19,.013)
 for k in [-1,1]:cushion('flanged pillow','cotton',k*.439,.501,-.731,.846,.193,.495,28,.36,.014)
 def runner(name,c,off,width,h,t):
  N=soften(31);a=[]
  for j in range(N+1):
   x=1.013*(2*j/N-1)
   y=h-.142*abs(x)**14+.007*sin(x*21)
   a.append([(x,y+t*sp(sin(q),.45),.66+off+width*sp(cos(q),.4)) for q in (TAU*k/12 for k in range(12))])
  surface(name,a,c)
 runner('woven runner','green',0,.213,.648,.023)
 for k in [-1,1]:runner('woven braid','rattan',k*.153,.014,.672,.003)
@asset
def chair():
 for k in [-1,1]:
  for s in [-1,1]:
   sweep('splayed leg','walnut',[(.271*k,.005,.252*s),(.21*k,.428,.18*s)],[.019,.031],9)
 cushion('moulded seat','green',0,.379,0,.674,.132,.627,22,.48)
 angles=[1.293*(2*j/16-1) for j in range(17)]
 for h in [.557,.874]:
  sweep('steam-bent rail','ash',[(.325*sin(a),h-.051*abs(a),-.304*cos(a)) for a in angles],(.027,.026),9)
 for a in angles[1::2]:
  sweep('back spindles','walnut',[(.325*sin(a),.449,-.304*cos(a)),(.325*sin(a),.847-.022*abs(a),-.304*cos(a))],.014,7)
@asset
def lantern():
 rod('pad','brass',0,0,0,.117,.022)
 rod('neck','walnut',0,.02,0,.018,.213)
 def fold(v,a,j):
  x,y,z=v;f=1+.043*cos(12*a);return x*f,y,z*f
 lathe('folded washi','lamp',0,.161,0,[(0,.155),(.013,.164),(.267,.096),(.278,.092)],48,1,fold)
 rod('ferrule','brass',0,.441,0,.041,.021)
@asset
def vase():
 lathe('frost porcelain','glaze',0,0,0,[(0,.073),(.052,.11),(.17,.148),(.251,.101),(.322,.048),(.343,.051),(.347,.04),(.174,.059)],18)
 for i in range(5):
  a=2.4*i;u,v=.24*cos(a),.194*sin(a);Y=.652+.126*sin(i*2.714)
  bend('stem','leaf',[(0,.288,0),(0,.442,0),(u*.711,Y,u*.15),(u,Y,v)],.005,5,8)
  for j in range(5):
   b=a+j*TAU/5
   def p(t):return (u+.09*t*cos(b),Y+.088*t*t,v+.09*t*sin(b))
   sweep('veined petals','rose' if j==0 else 'orchid',[p(t) for t in [0,.43,.78,1]],[(.006,.009),(.01,.043),(.008,.047),(.003,.011)],7)
  ellipse('throat','gold',u,Y+.022,v,.021,.027,.024,9)
  bend('lance leaf','bud' if i%2 else 'leaf',[(0,.34,0),(u*.461,.397,v*.411),(u*1.258,.451,v*1.376),(u*1.58,.374,v*1.57)],lambda t:(.005,.006+.052*sin(pi*t)),6,8)
@asset
def brewer():
 lathe('ribbed porcelain pourover','cream',0,.365,0,[(0,.052),(.013,.111),(.027,.11),(.034,.057),(.23,.151),(.244,.146),(.047,.037),(.039,.024)],22)
 lathe('espresso server','teal',0,0,0,[(0,.109),(.055,.134),(.089,.135),(.235,.076),(.272,.071),(.317,.082),(.364,.101),(.36,.094),(.25,.058)],20)
 rod('cuff','ash',0,.221,0,.086,.082)
 bend('ear','walnut',[(.075,.223,0),(.26,.261,0),(.236,.063,0),(.119,.087,0)],.015,9)
 rod('ground coffee','tea',0,.552,0,.116,.004,22)
 if not low:
  for i in range(14):
   a=i*TAU/14
   sweep('fluting','celadon',[(r*cos(a),h,r*sin(a)) for h,r in [(.414,.063),(.584,.145)]],.004,5)
@asset
def paddle():
 # Laminated wood paddle board with swept rocker and inset patterned grip.
 def rock(v,t,j):
  x,y,z=v;return x,y+.124*(x/1.185)**6,z*(1+.127*x)
 lathe('board','ash',0,0,0,[(0,1.066,.283),(.026,1.149,.323),(.064,1.186,.344),(.103,1.163,.333),(.124,1.089,.312)],40,.78,rock)
 lathe('deck pad','teal',-.147,.124,0,[(0,.728,.267),(.012,.722,.262)],32,.71,rock)
 for k in [-1,1]:lathe('pin stripes','rattan',-.122,.14,k*.117,[(0,.687,.012),(.006,.685,.012)],22,.5,rock)
 bend('carry loop','iron',[(-.078,.137,0),(-.073,.219,0),(.074,.219,0),(.081,.137,0)],.012)
@asset
def plate():
 lathe('double lip stoneware','milk',0,0,0,[(0,.111),(.009,.121),(.023,.169),(.047,.189),(.051,.186),(.036,.166),(.024,.121),(.019,.107)],22)
 for i in [-1,0,1]:
  z=i*.057; x=.023*i
  sweep('seared fillet','poppy',[(x-.094,.044,z),(x-.053,.055,z),(x+.023,.063,z),(x+.093,.045,z)],[(.019,.016),(.033,.025),(.033,.031),(.021,.016)],9)
  if not low:
   for k in range(3):sweep('fine marbling','cream',[(x-.049+.029*k,.079,z-.019),(x-.035+.029*k,.09,z),(x-.024+.029*k,.08,z+.021)],.0027,5)
 for i in range(3):ellipse('garnish','bud',.123,.06,.043*i-.042,.019,.024,.021,8)
@asset
def loom():
 # Handweaving frame. Warp end and shuttle are separate parts.
 for k in [-1,1]:
  sweep('stile','ash',[(k*.541,.063,-.174),(k*.541,.821,.11)],.036,9)
  sweep('outrigger','walnut',[(k*.541,.017,.19),(k*.541,.578,.027)],.022)
  sweep('foot','walnut',[(k*.541,.024,-.235),(k*.541,.024,.237)],.024)
 for y in [.103,.747]:
  z=-.174+(y-.063)*.375
  sweep('heddle beam','walnut',[(-.584,y,z),(.586,y,z)],.036,10)
 n=26 if low else 46
 for i in range(n):
  x=(i/(n-1)-.5)*.991
  sweep('warp','silk' if i%3 else 'stripe',[(x,.102,-.133),(x,.751,.111)],.003,5)
 for j in range(9):
  y=.143+j*.026
  sweep('weft',['teal','tweed','stripe','green'][j%4],[(-.512,y,-.14+.376*(y-.063)),(.512,y,-.14+.376*(y-.063))],(.015,.009),7)
 sweep('shuttle','brass',[(-.11,.381,-.004),(-.063,.381,-.004),(.219,.381,-.004),(.276,.381,-.004)],[.007,.028,.028,.007])
def export(objs):
 verts={};blob=bytearray();idx=[]
 for o in objs:
  me=o.data;me.calc_loop_triangles()
  uv=me.uv_layers.active.data;cc=list(colors).index(me.materials[0].name)
  for tri in me.loop_triangles:
   assert tri.area>1e-12,(o.name,tri.area)
   vv=[];pp=[]
   for li in tri.loops:
    loop=me.loops[li];p=me.vertices[loop.vertex_index]
    xyz=[round(x*10000) for x in game(p.co)]
    norm=[round(x*127) for x in game(me.corner_normals[li].vector)]
    a,b=[round(x*255) for x in uv[li].uv]
    key=struct.pack('<hhhbbbBBB',*xyz,*norm,a,b,cc)
    if key not in verts:verts[key]=len(verts);blob.extend(key)
    idx.append(verts[key]);vv.append((a,b));pp.append(Vector(xyz))
   assert (pp[1]-pp[0]).cross(pp[2]-pp[0]).length>0,(o.name,pp)
   assert (vv[1][0]-vv[0][0])*(vv[2][1]-vv[0][1])!=(vv[2][0]-vv[0][0])*(vv[1][1]-vv[0][1]),(o.name,vv)
 assert len(verts)<65536
 blob.extend(struct.pack('<'+'H'*len(idx),*idx))
 return [len(verts),base64.b64encode(blob).decode('ascii')],{'parts':len(objs),'verts':len(verts),'triangles':len(idx)//3}
def make():
 global collection,low
 data={};stats={}
 for name,fn in assets.items():
  data[name]=[];stats[name]=[]
  for low in [False,True]:
   collection=bpy.data.collections.new(name+(' / study' if low else ' / master'));scene.collection.children.link(collection)
   fn();scene.view_layers[0].update()
   # Drop each asset on the zero plane. No placement transform is baked into the file.
   floor=min(v.co.z for o in collection.objects for v in o.data.vertices)
   for o in collection.objects:
    for v in o.data.vertices:v.co.z-=floor
    o.data.update()
   packed,record=export(collection.objects)
   data[name].append(packed);stats[name].append(record)
   collection.hide_viewport=low
 text=(ROOT/'atelier.runtime').read_text()
 TARGET.write_text(text.replace('__COLORS__',json.dumps(list(colors.values()),separators=(',',':'))).replace('__DATA__',json.dumps(data,separators=(',',':'))))
 (ROOT/'网格审计.json').write_text(json.dumps({'Blender':bpy.app.version_string,'assets':stats},indent=1)+'\n')
 print(bpy.app.version_string,len(data),TARGET.stat().st_size,'bytes',flush=True)
make()
