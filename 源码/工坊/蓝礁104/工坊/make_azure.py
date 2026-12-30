"""Blender 4.5 Python. Script is the editable metre-scale asset source.
Use --out DIR to regenerate the inline Three r160 pack. Optional --blend
writes an editable scene to DIR. No cameras, light probes or linked files.
"""
from pathlib import Path
import argparse, os, sys, json, struct, base64
from math import sin, cos, pi, sqrt, atan2
os.environ.setdefault('OMP_NUM_THREADS','1')
try: os.nice(12)
except OSError: pass
import bpy
from mathutils import Vector as V
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--blend',action='store_true')
args=ap.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])
out=args.out
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
scene.unit_settings.system='METRIC'
tau=2*pi;PI=pi
# A single vertex palette. Third field is the runtime material response.
palette=[
 ('porcelain',0xfaf4e8,0),('celadon',0x5ca399,0),('brass',0xd79d54,1),('steel',0x9daeb2,1),
 ('blue steel',0x193f4c,1),('graphite',0x1a262f,2),('lens',0x205577,3),('glint',0x96f4e9,3),
 ('crust',0xc7722e,4),('cream',0xffdea1,0),('berry',0xc62640,4),('navel',0x293b64,4),
 ('wax',0x586d99,4),('leaf',0x5e9144,4),('tea',0xa64a12,3),('tea edge',0xe49130,3),
 ('salmon',0xf48059,4),('fat',0xffcda0,4),('char',0x9e4623,4),('fennel',0x94af42,4),
 ('lemon',0xffda48,4),('lemon flesh',0xffb028,4),('wicker',0xbe8552,2),('velvet',0x228283,5),
 ('linen',0xe5d0a9,5),('shell',0xf3d8bf,2),('wing',0x3c86a4,1),('reef',0xf9a180,0),
 ('aubergine',0x38283c,2),('copper',0xb55d38,1),('hull',0x2a6870,0),('pulp',0xff8171,4),
 ('caramelized',0xe7864b,6),('loin',0xf59261,7),('skin',0x664338,8),('pepper',0x4b3023,4),
 ('pistou',0x7a9a31,4),('tip',0x366434,4),('tomato',0xc83719,4),('jelly',0xd54d28,4),
 ('juice',0xffce35,4)]
materials=[]
for label,col,mode in palette:
 m=bpy.data.materials.new(label)
 m.diffuse_color=tuple((((col>>j)&255)/255.)**2.2 for j in (16,8,0))+(1.,)
 m.roughness=[.22,.27,.6,.1,.44,.78,.34,.38,.28][mode];m.metallic= .65 if mode==1 else 0
 materials.append(m)
assets={}
def begin(key):
 global objects
 objects=assets[key]=[]
def xyz(v):return (v[0],-v[2],v[1])
def game(v):return (v.x,v.z,-v.y)
def grid(name,n,m,fn,col,loop=True,closed=False,flip=False):
 # Quadrilateral surface with a UV seam. Weld collapsed radial poles.
 pts=[];vid={};rows=[]
 for j in range(m+int(not closed)):
  row=[]
  for i in range(n+int(not loop)):
   p=tuple(round(float(f),8) for f in xyz(fn(i/n,j/m)))
   if p not in vid:vid[p]=len(pts);pts.append(p)
   row.append(vid[p])
  rows.append(row)
 faces=[];uv=[];ids=[]
 for j in range(m):
  for i in range(n):
   indexes=[];coords=[]
   for u,v in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]:
    r=rows[v%len(rows)];idx=r[u%len(r)]
    if idx in indexes:continue
    indexes.append(idx);coords.append((u/n,v/m))
   if len(indexes)<3:continue
   if flip:indexes.reverse();coords.reverse()
   faces.append(indexes);uv.extend(coords);ids.append(col(i,j) if callable(col) else col)
 me=bpy.data.meshes.new(name);me.from_pydata(pts,[],faces);me.update()
 assert not me.validate(),name
 tex=me.uv_layers.new(name='Surface')
 for slot in sorted(set(ids)):me.materials.append(materials[slot])
 for l,p in zip(tex.data,uv):l.uv=p
 slots=sorted(set(ids))
 for face,k in zip(me.polygons,ids):face.use_smooth=True;face.material_index=slots.index(k)
 obj=bpy.data.objects.new(name,me);scene.collection.objects.link(obj);objects.append((obj,slots))
def lathe(name,c,profile,col,n=24,shape=None,axis=1,sc=(1,1,1)):
 def pos(t,v):
  a=t*tau;j=round(v*(len(profile)-1));r,h=profile[j]
  if shape:r,h=shape(a,j,r,h)
  x,z=r*sin(a),r*cos(a)
  p=(x,h,z) if axis==1 else (x,-z,h) if axis==2 else (h,-x,z)
  return tuple(c[k]+p[k]*sc[k] for k in range(3))
 grid(name,n,len(profile)-1,pos,col)
def tube(name,path,r,col,n=7):
 pts=list(map(V,path));frames=[]
 first=(pts[1]-pts[0]).normalized()
 side=first.orthogonal().normalized()
 for i,p in enumerate(pts):
  d=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
  side=(side-side.dot(d)*d).normalized()
  frames.append((side,d.cross(side)))
 def get(u,v):
  j=round(v*(len(pts)-1));a=u*tau
  point=pts[j]+(frames[j][0]*cos(a)+frames[j][1]*sin(a))*(r[j] if isinstance(r,list) else r)
  if name=='tapered foot' and j==0:point.y=0.
  return point
 grid(name,n,len(pts)-1,get,col)
def dot(name,x,y,z,r,h,d,col,n=10):
 lathe(name,(x,y,z),[(sin(i*pi/6),-cos(i*pi/6)) for i in range(7)],col,n,sc=(r,h,d))
def leaf(name,x,y,z,length,a,col):
 def pos(u,v):
  s=(u-.5)*length*.51*sin(pi*v)
  return (x+length*v*sin(a)+s*cos(a),y+length*(.27*sin(2.45*v)+.02)-abs(s)*.4,z+length*v*cos(a)-s*sin(a))
 grid(name,2,6,pos,col,False,flip=True)
def dish(x,z,r):
 # Recessed base, foot, rim and a separate glazed well at 14 mm.
 lathe('footed serving plate',(x,0,z),[(0,.005),(.39,.005),(.41,0),(.46,0),(.49,.004),(.77,.009),(.94,.017),(1,.022),(1,.027),(.98,.028),(.944,.026),(.81,.017),(.71,.014),(0,.014)],
     lambda i,j:2 if j==8 else 0 if j<7 or j>=10 else 1,56,sc=(r,1,r))
def tea():
 begin('tea')
 dish(-.107,0,.116)
 x=-.107
 lathe('sablé ridges',(x,.014,0),[(0,0),(.065,0),(.077,.005),(.082,.035),(.08,.043),(.07,.043),(.066,.036),(0,.035)],8,48,lambda a,j,r,h:(r+.002*cos(24*a) if r else 0,h))
 lathe('vanilla',(x,.014,0),[(0,.036),(.073,.036),(.069,.044),(.05,.05),(0,.05)],9)
 for i in range(7):
  a=.33+i*tau/7
  u=x+.049*sin(a);z=.049*cos(a)
  if i%2==0:
   lathe('blueberry bloom',(u,.057,z),[(0,0),(.01,.002),(.015,.009),(.0154,.018),(.012,.024),(.006,.029),(.004,.024),(0,.024)],
     lambda i,j:11 if j<4 or j>=6 else 12,12,lambda a,j,r,h:(r,h+.002*sin(5*a) if j==5 else h))
  else:
   lathe('strawberry',(u,.057,z),[(0,0),(.013,.003),(.018,.013),(.016,.024),(.009,.035),(0,.042)],10,14)
   for k in range(15):
    a=k*tau/7.7;y=.008+.0019*k;r=.0178-.000075*(k-4.1)**2
    dot('achene',u+r*sin(a),.057+y,z+r*cos(a),.0011,.00152,.0011,9,5)
 for i in range(3):leaf('mint',x,.064,0,.047,i*2.1,13)
 X=.115
 dish(X,0,.092)
 lathe('tea bowl',(X,.014,0),[(0,.005),(.03,.005),(.031,0),(.041,0),(.043,.005),(.044,.012),(.058,.041),(.063,.069),(.062,.077),(.057,.077),(.056,.069),(.05,.036),(.036,.013),(0,.012)],lambda i,j:2 if j in (3,8) else 1 if j<8 else 0,44)
 lathe('oolong',(X,.014,0),[(.0548,.063),(.053,.062),(0,.061)],lambda i,j:15 if j==0 else 14,28)
 tube('cast handle',[(X+.052+.041*sin(k*pi/18),.059+.018*cos(k*pi/18)+.007*sin(k*pi/9),0) for k in range(19)],.006,1,12)
def plate():
 begin('meal')
 dish(0,0,.178)
 # Loin surveyed around a flat skin, sloped shoulder, asymmetric belly
 # and a thinning tail. Four cross sections per hand-placed muscle.
 section=[(0,1),(.25,.99),(.48,.955),(.70,.923),(.85,.855),(.945,.76),
  (1,.608),(.984,.482),(.952,.342),(.947,.21),(.905,.085),(.76,.029),
  (.59,0),(.319,0),(0,0),(-.45,0),(-.767,.01),(-.939,.045),(-.982,.158),
  (-1,.37),(-.977,.61),(-.865,.803),(-.657,.96),(-.367,1.018)]
 muscles=[0,.058,.129,.221,.342,.435,.518,.666,.771,.901,1]
 def point(t,v):
  j=round(v*40);k=min(9,j//4);part=(j-4*k)/4
  u=muscles[k]+part*(muscles[k+1]-muscles[k])
  w,h=section[round(24*t)%24];a=t*tau
  notch=(.5+.5*cos(part*tau))**3 if 0<j<40 else 0
  taper=1-.33*u*u+.144*sin(pi*u)
  bias=sin(pi*u)*(.0132*(.48-abs(w-.147))+.017*(h-.34))
  x=-.105+.170*u-.014*w+.0061*sin(a*3+u*6)*sin(u*pi)+bias
  width=.043*taper*(1-.028*notch+.012*sin(5*a+3*k))
  z=-.044+.057*u-.008*sin(pi*u)+width*w
  burn=.0012*sin(11*u+4*a)+.00061*cos(13*a+26*u)
  y=.014+h*((.044+.009*sin(pi*u)-.024*u*u)*(1+.024*sin(18*u))-.0029*notch+burn)
  return x,y,z
 def tone(i,j):
  if 10<=i<=17:return 34
  if i in [0,1,2,3,4,21,22,23]:return 32
  return 33
 grid('seared loin',24,40,point,tone)
 for s in [0,1]:
  def cut(t,v):
   x,y,z=point(t,s);cx=-.105+.170*s
   cy=.035 if not s else .024
   return cx+(x-cx)*v,cy+(y-cy)*v,(-.044+.057*s)*(1-v)+z*v
  grid('end grain',24,4,cut,33,flip=not s)
 # Blistered ridges on the crown, toasted crumbs and pepper, all
 # sampled from actual cross sections of the seared side.
 for i in range(35):
  a=(i*13+6)%9-4
  x,y,z=point((a%24)/24,((i*17+3)%38+1)/40)
  w=.0016+.0011*cos(13*i)
  dot('pepper and fennel',x,y+.00024,z,w,.00089,w*.685,35 if i%3 else 13,5)
 # Three individual cubic spines. Scales overlap in a spiral, tapering
 # from the tip collar to the apical bud. No stock spheres on stalks.
 stalks=[(.077,-.083,.085,-.056,.086,.066,.022,.107,.0063),
         (.097,-.071,.123,-.022,.082,.029,.071,.088,.0052),
         (.114,.046,.133,.013,.127,-.023,.122,-.039,.0057)]
 for j,(A,B,C,D,E,F,G,H,radius) in enumerate(stalks):
  def stalk(t):
   u=1-t
   x=A*u**3+3*C*t*u*u+3*E*u*t*t+G*t**3
   z=B*u**3+3*D*t*u*u+3*F*u*t*t+H*t**3
   height=.014+.003*max(0,(sqrt(x*x+z*z)-.178*.71)/.0178)
   y=height+radius*(1+.16*cos(pi*t))+.00051*abs(sin(3*pi*t))+.005*t**3
   return V((x,y,z))
  def spine(u,v):
   t=v*.998+.001;d=stalk(t+.001)-stalk(t-.001);L=d.normalized()
   e=V((0,1,0)).cross(L).normalized();f=L.cross(e)
   a=u*tau
   r=radius*(1+.16*cos(t*pi)+.047*cos(a*7+.41*j))
   return stalk(t)+(e*cos(a)+f*sin(a))*r
  grid('asparagus spear',9,10,spine,lambda a,k:13 if (a+j)%3 else 36)
  for s in [0,1]:
   grid('trimmed end',9,1,lambda u,v:stalk(.001+.998*s).lerp(spine(u,s),v),19,flip=bool(s))
  P=stalk(1);d=(P-stalk(.931)).normalized()
  X=V((0,1,0)).cross(d).normalized();Y=d.cross(X)
  length=.022+j*.002
  def bud(u,t):
   a=tau*u;r=radius*(1.19-.124*t-.99*t**3)
   return P+d*(length*t)+(X*cos(a)+Y*sin(a))*r
  grid('asparagus bud',9,5,bud,37)
  for k in range(10):
   a=2.39996*k+.154*j
   def scale(u,v):
    t=k*.067+.31*v
    p=a+.42*(u*2-1)*sin(v*pi)
    return bud(p/tau,t)+(X*cos(p)+Y*sin(p))*(.00064+.00184*v+.00075*(1-abs(2*u-1))*sin(v*pi))
   grid('bract',2,3,scale,13 if k%3 else 36,False)
  for k in range(4):
   t=.127+k*.173+.035*j
   def shoot(u,v):
    a=(.22+k*.41+(u-.5)*.133*(1-v))
    return spine(a,t+.066*v)+V((0,.00064,.0001))
   grid('node sheath',2,2,shoot,36,False)
 # A single streak of basil pistou, with an uneven scalloped trail.
 def smear(u,v):
  a=tau*u;w=.011*(1-.79*v)*(1+.066*sin(v*21))
  return (-.108+.099*v,.0155+.0015*sin(a),.005+.09*v-.017*v*v+w*cos(a))
 grid('pistou',10,20,smear,36,flip=True)
 for i in range(4):
  r=.0039-i*.00075
  dot('sauce bead',-.12+.003*i,.0154,.012+.014*i,r,.0014,r,19,8)
 # Cut cherry tomatoes with a pith star, separate seed pockets and
 # a curled skin edge. Their flattened backs settle into the sauce.
 for x,z,r in [(-.072,.052,.018),(-.107,.039,.013)]:
  y=.014+r*.821
  lathe('tomato skin',(x,.014,z),[(0,0),(r*.48,0),(r*.94,r*.36),(r,.79*r),(.974*r,.85*r),(.81*r,r*.79),(0,.79*r)],lambda i,j:38 if j<4 else 31,18)
  for k in range(3):
   a=k*tau/3
   dot('jelly',x+.51*r*sin(a),y,z+.51*r*cos(a),r*.312,r*.062,r*.292,39,8)
   for b in [-.19,.13]:
    dot('pips',x+.53*r*sin(a+b),y+r*.046,z+.53*r*cos(a+b),.00098,.00051,.00131,9,5)
 # A half wheel with a cut edge, broad pith, irregular wedge widths
 # and short juice vesicles. The straight side faces the loin.
 x,z=-.038,.073
 def lemon(u,v):
  a=(u-.5)*pi;R=.041*(.985+.019*sin(7*a))
  return x+R*sin(a),.014+.017*v,z+R*cos(a)
 grid('half wheel rind',30,1,lemon,20,False)
 grid('pith',30,1,lambda u,v:V((x,.031,z)).lerp(V(lemon(u,1)),v),9,False,flip=True)
 grid('cut rind',1,1,lambda u,v:(x+.04*(1-2*u),.014+.017*v,z),20,False)
 for j in range(6):
  def pulp(u,v):
   a=(j+.056+.893*u)*pi/6-pi/2
   r=.004+(.029+.002*sin(7*a))*v
   return (x+r*sin(a),.0314+.0009*sin(pi*v),z+r*cos(a))
  grid('citrus pulp',4,3,pulp,lambda i,k:21 if i==1 or (k+i+j)%4==0 else 40,False,flip=True)
 for j in range(3):
  x,y,z=point(0,(13+3*j)/40)
  for k in range(3):leaf('micro herb',x,y-.0004,z,.019+.009*abs(cos(k+j*2)),k*2.17+.63*j,13 if k else 19)
def binoculars():
 # Local +Z points out of the objective. Pivot at the trunnion axis.
 begin('scope')
 for s in [-1,1]:
  x=s*.073
  lathe('tapered barrel',(x,0,0),[(0,-.182),(.043,-.182),(.045,-.139),(.05,-.134),(.05,-.063),(.06,-.048),(.066,.1),(.064,.139),(.068,.146),(.068,.192),(.058,.192),(.058,.166),(0,.166)],
    lambda i,j:2 if j in (2,7,9) else 5 if j in (3,10) else 4,24,axis=2)
  lathe('coated objective',(x,0,0),[(.058,.167),(.05,.173),(.033,.177),(0,.18)],6,24,axis=2)
  lathe('eyecup',(x,0,0),[(0,-.203),(.025,-.204),(.027,-.223),(.034,-.225),(.039,-.219),(.039,-.176),(.041,-.171)],lambda i,j:6 if j==0 else 5,20,axis=2)
  tube('sapphire catchlight',[(x+.05*sin(t*.12),.05*cos(t*.12),.1734) for t in range(6)],.0017,7)
  lathe('bearing',(0,0,0),[(.027,s*.112),(.027,s*.175),(.034,s*.181),(.032,s*.19),(0,s*.19)][::s],2,16,axis=0)
 lathe('hinge',(0,0,0),[(0,-.064),(.021,-.064),(.022,.098),(0,.098)],3,18,axis=2)
 lathe('focus',(0,0,0),[(0,-.109),(.028,-.109),(.028,-.06),(0,-.06)],lambda i,j:5 if i%2 else 2,32,lambda a,j,r,h:(r+.002*cos(a*16) if r else 0,h),axis=2)
def chair():
 begin('chair')
 # Seaward is +Z. Bent oak legs, shaped seat and a curved upholstered tub.
 for k in [-1,1]:
  for j in [-1,1]:
   tube('tapered foot',[(.241*k,0,.228*j),(.229*k,.089,.217*j),(.19*k,.38,.159*j),(.17*k,.416,.144*j)],[.017,.019,.028,.026],22,9)
 lathe('seat',(0,0,0),[(0,.374),(.85,.374),(.95,.386),(1,.407),(1,.45),(.95,.469),(.798,.476),(0,.48)],lambda i,j:22 if j<3 else 24,28,sc=(.312,1,.277))
 profile=[(.284,.406),(.303,.394),(.325,.415),(.34,.614),(.348,.833),(.34,.864),(.328,.873),(.30,.866),(.288,.839),(.27,.661),(.263,.441)]
 def shape(u,v):
  r,h=profile[round(v*len(profile))%len(profile)]
  a=(u-.5)*3.88
  return r*sin(a),.415+(h-.415)*(.39+.61*sin(PI*u)**.762),-.92*r*cos(a)
 grid('wrap back',28,len(profile),shape,lambda i,j:2 if j==5 else 23 if j>=6 else 30,False,True,True)
 for side in [0,1]:
  center=sum((V(shape(side,j/len(profile))) for j in range(len(profile))),V())/len(profile)
  grid('welt',len(profile),1,lambda u,v:center.lerp(V(shape(side,u)),v),23,flip=side==0)
def tide():
 begin('tide')
 # A pair of interlocking, tapered and twisted bronze ribbons.
 for k in [0,1]:
  def centre(t):
   return V((.638*cos(t)+.072*sin(t*2+k*pi),.818+.687*sin(t),.237*sin(t*2+k*pi)+.088*cos(t)+.181*k))
  def sweep(u,v):
   a=u*tau;t=v*tau
   tangent=(centre(t+.001)-centre(t-.001)).normalized()
   b=tangent.cross(V((0,0,1))).normalized()
   c=tangent.cross(b)
   twist=.74*sin(t*3+k)+.2*k
   return centre(t)+(b*cos(twist)+c*sin(twist))*(.079+.028*sin(2*t+k))*cos(a)+(c*cos(twist)-b*sin(twist))*.029*sin(a)
  grid('rising tide',9,72,sweep,lambda i,j:2 if i in (0,4) else (26 if k else 29),True,True)
tea();plate();binoculars();chair();tide()
# Cast each ribbon onto its own mounting stud. The studs end flush
# with the stone while their narrow heads enter the casting.
for obj,_ in list(assets['tide']):
 p=min((game(v.co) for v in obj.data.vertices),key=lambda q:q[1])
 lathe('socket',(p[0],0,p[2]),[(0,0),(.054,0),(.054,.012),(.031,.024),(.031,p[1]+.03),(0,p[1]+.03)],2,12)
def encode(key,objects):
 # Angle-weighted split normals and MikkTSpace tangents from Blender.
 verts={};indices=[];data=bytearray()
 low=[min(game(v.co)[i] for o,_ in objects for v in o.data.vertices) for i in range(3)]
 high=[max(game(v.co)[i] for o,_ in objects for v in o.data.vertices) for i in range(3)]
 for obj,slots in objects:
  me=obj.data
  me.calc_loop_triangles();me.calc_tangents(uvmap='Surface')
  for tri in me.loop_triangles:
   slot=slots[me.polygons[tri.polygon_index].material_index]
   for j in tri.loops:
    loop=me.loops[j];p=game(me.vertices[loop.vertex_index].co)
    uv=tuple(me.uv_layers.active.data[j].uv)
    n=loop.normal.copy();t=loop.tangent.copy()
    if n.length<.5:n=tri.normal.copy()
    if t.length<.5:t=n.orthogonal().normalized()
    xyzq=[round((p[i]-low[i])/(high[i]-low[i])*65535) for i in range(3)]
    v=struct.pack('<3H7b3B',*xyzq,*[round(max(-1,min(1,f))*127) for f in game(n)+game(t)],round(loop.bitangent_sign) or 1,*[round(x*255) for x in uv],slot)
    if v not in verts:
     verts[v]=len(verts);data.extend(v)
    indices.append(verts[v])
  me.free_tangents()
 assert len(verts)<65535
 data.extend(struct.pack('<%dH'%len(indices),*indices))
 d={'count':len(verts),'tris':len(indices)//3,'min':[round(v,7) for v in low],'max':[round(v,7) for v in high]}
 print(key,d)
 return dict(**d,bytes=base64.b64encode(data).decode('ascii'))
pack={'palette':[[c,m] for _,c,m in palette],'items':{key:encode(key,objs) for key,objs in assets.items()}}
text='// Local metres, quantized Blender workpieces. Source: make_azure.py\nconst AzureAssets104='+json.dumps(pack,separators=(',',':'))+';\n'
(out/'azureAssets104.js').write_text(text,encoding='utf8')
if args.blend:
 for j,(key,objs) in enumerate(assets.items()):
  col=bpy.data.collections.new(key);scene.collection.children.link(col)
  pivot=bpy.data.objects.new('anchor_'+key,None);col.objects.link(pivot)
  for obj,_ in objs:
   col.objects.link(obj);scene.collection.objects.unlink(obj);obj.parent=pivot
  pivot.location.x=2*j
 bpy.ops.wm.save_as_mainfile(filepath=str((out/'azure104.blend').resolve()),compress=True,check_existing=False)
