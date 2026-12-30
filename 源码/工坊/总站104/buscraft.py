"""Blender 4.5. All dimensions are metres. Rebuild in a free work folder.
For a .blend that can be edited use --blend. To pack the edited open
scene from the Text Editor call export(path) instead of build().
"""
from pathlib import Path
import sys,math,json,struct,base64
import bpy,bmesh
from mathutils import Vector
from math import pi,cos,sin
OUT=Path.cwd()
# game X,Y,Z -> Blender X,-Z,Y
def b(v):return (v[0],-v[2],v[1])
def g(v):return (v[0],v[2],-v[1])
def rgb(v):return tuple(((v>>s)&255) for s in (16,8,0))
palette=dict(deep=0x143441,blue=0x216f79,algae=0x388d89,pad=0x477c80,stitch=0xb9d2be,
             bronze=0xb88846,shell=0xe6ede5,edge=0x95b2b6,ink=0x162936,rubber=0x1d2426,
             window=0x23445b,glass=0x416873,copper=0xcf7142,glass2=0x9be5df,wood=0xb3835c,
             signal=0xffc258,stop=0xba4937)
def start(label):
 global verts,faces,slots,name
 name=label;verts=[];faces=[];slots=[]
def solid(rows,c):
 n=len(rows[0]);first=len(verts)
 for row in rows:
  assert len(row)==n
  verts.extend(map(b,row))
 for i in range(len(rows)-1):
  for j in range(n):
   u=first+n*i+j;v=first+n*i+(j+1)%n
   faces.append((u,v,v+n,u+n));slots.append(c)
 for i in (0,len(rows)-1):
  faces.append(tuple(range(first+i*n,first+(i+1)*n)));slots.append(c)
def sweep(pts,r,c,n=7):
 rows=[]
 for i,v in enumerate(pts):
  direction=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])).normalized()
  if not i:axis=Vector((1,0,0)) if abs(direction.x)<.81 else Vector((0,0,1))
  oth=direction.cross(axis).normalized();axis=oth.cross(direction).normalized()
  R=r[i] if isinstance(r,list) else r
  rows.append([Vector(v)+R*(axis*cos(j*2*pi/n)+oth*sin(j*2*pi/n)) for j in range(n)])
 solid(rows,c)
def rr(w,h,r,n=3):
 return [((1 if k in [0,3] else -1)*(w/2-r)+r*cos((k+j/n)*pi/2),(1 if k<2 else -1)*(h/2-r)+r*sin((k+j/n)*pi/2)) for k in range(4) for j in range(n+1)]
def shell(p,rows,c,axis='y',n=3):
 def pos(d,u,v):
  x,y,z=p
  if axis=='y':return x+u,y+d,z+v
  if axis=='x':return x+d,y+v,z+u
  return x+u,y+v,z+d
 solid([[pos(d,u,v) for u,v in rr(w,h,r,n)] for d,w,h,r in rows],c)
def panel(p,w,h,d,col,r=.007,n=2):
 shell(p,[(-d/2,w,h,r),(d/2,w,h,r)],col,'z',n)
def finish():
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces)
 mats=list(palette)
 for key in mats:mesh.materials.append(bpy.data.materials[key])
 for i,f in enumerate(mesh.polygons):f.material_index=mats.index(slots[i])
 bm=bmesh.new();bm.from_mesh(mesh)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 for e in bm.edges:
  assert e.is_manifold
  e.smooth=e.calc_face_angle()<.74
 for f in bm.faces:f.smooth=True
 bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
 mesh.update()
 uv=mesh.uv_layers.new(name="Local_metres")
 for f in mesh.polygons:
  a=max(range(3),key=lambda j:abs(f.normal[j]))
  u,v=(a+1)%3,(a+2)%3
  for l in f.loop_indices:
   p=mesh.vertices[mesh.loops[l].vertex_index].co
   uv.data[l].uv=(.5+p[u]*.22,.5+p[v]*.22*(1 if f.normal[a]>0 else -1))
 o=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(o)
 o['module104']=True
 o.location=(len([q for q in bpy.context.scene.objects if q.get('module104')])-1)*4,0,0
def chair():
 start("seat")
 # Section of a formed plywood passenger shell. Curled nose, lumbar curve,
 # side bolsters and separate cushion. z/y/thickness/half width
 profile=[(.286,.407,.029,.262),(.275,.444,.035,.278),(.236,.458,.04,.284),(.076,.445,.04,.287),(-.105,.434,.041,.285),(-.15,.45,.041,.28),(-.192,.5,.039,.28),(-.219,.624,.041,.269),(-.229,.75,.037,.27),(-.265,.879,.036,.261),(-.29,.975,.034,.239),(-.29,1.005,.028,.217)]
 def pan(prof,col,inset):
  rings=[]
  for i,(z,y,d,w) in enumerate(prof):
   lo,hi=prof[max(i-1,0)],prof[min(i+1,len(prof)-1)]
   a=math.atan2(hi[1]-lo[1],lo[0]-hi[0])
   row=[]
   for u,t in rr(2*w,d,d*.435,3):
    r=(u/w)**4*(.027 if i>1 else .012)+t+inset
    row.append((u,y+r*cos(a),z+r*sin(a)))
   rings.append(row)
  solid(rings,col)
 pan(profile,'wood',0)
 pan(profile[1:-1],'pad',.032)
 for j in [-1,1]:
  sweep([(j*.218,y+.05,z) for z,y in [(.207,.462),(-.082,.437),(-.144,.466)]],.0032,'stitch',4)
  sweep([(j*.264,.09,-.13),(j*.264,.341,-.09),(j*.26,.396,.035),(j*.264,.538,.092),(j*.265,.646,.16)],[.021,.026,.024,.016,.018],'edge')
  sweep([(j*.265,.649,.18),(j*.265,.663,.147),(j*.265,.669,-.036),(j*.265,.641,-.19)],.021,'deep')
  sweep([(j*.265,.675,.156),(j*.265,.683,-.007),(j*.265,.657,-.168)],.014,'bronze')
  sweep([(j*.264,.035,-.131),(j*.264,.123,-.128)],.024,'deep')
  shell((j*.264,0,-.129),[(0,.087,.337,.026),(.015,.085,.332,.026),(.033,.051,.233,.023)],'deep','y',2)
 sweep([(-.273,.34,-.09),(.273,.34,-.09)],.041,'deep')
 sweep([(-.252,.402,-.023),(.252,.402,-.023)],.026,'edge')
 for j in [-1,1]:sweep([(j*.156,.343,-.09),(j*.156,.41,.127)],.023,'deep')
 finish()
def scanner():
 start('gate')
 shell((0,0,0),[(0,.402,1.224,.148),(.046,.402,1.224,.149),(.066,.348,1.151,.157)],'rubber')
 shell((0,0,0),[(.064,.334,1.15,.145),(.133,.339,1.193,.136),(.84,.35,1.22,.149),(.898,.362,1.249,.165)],'shell')
 shell((0,0,0),[(.892,.358,1.246,.163),(.92,.364,1.248,.165),(.944,.354,1.244,.167)],'bronze')
 shell((0,0,0),[(.942,.354,1.227,.167),(1.04,.369,1.227,.158),(1.056,.349,1.187,.151)],'deep')
 shell((0,0,.392),[(1.055,.209,.316,.043),(1.076,.204,.314,.046)],'glass')
 shell((0,0,.392),[(1.075,.155,.22,.026),(1.078,.153,.217,.026)],'window')
 for s in [-1,1]:
  sweep([(s*.179,.142,-.31),(s*.179,.839,-.31)],.013,'blue')
  sweep([(s*.179,.142,.31),(s*.179,.839,.31)],.013,'blue')
  for j in range(5):sweep([(s*.174,.206+j*.042,-.211),(s*.174,.206+j*.042,.206)],.008,'edge',5)
 panel((0,.575,.61),.197,.292,.022,'ink',.036,3)
 for s in [-1,1]:sweep([(0,.646,.628),(s*.059,.578,.628)],.014,'glass2')
 sweep([(0,.491,.628),(0,.646,.628)],.014,'glass2')
 sweep([(0,1.054,-.27),(0,1.329,-.312)],.033,'edge',10)
 panel((0,1.375,-.315),.323,.21,.059,'ink',.027,4)
 panel((0,1.375,-.284),.284,.174,.006,'glass',.012,3)
 finish()
def console():
 start('desk')
 # Fan-shaped control table with an operator cut-out and cable tray.
 def deck(y,r,c):
  solid([[(a,yy,z+(.195 if abs(a)>1 else .056 if abs(a)>.5 else 0)) for z,yy in [(-.53,y),(.417,y),(.427,y+r-.012),(.416,y+r),(-.53,y+r)]] for a in [-1.51,-1.14,-.76,-.49,0,.49,.76,1.14,1.51]],c)
 deck(.732,.066,'wood');deck(.682,.049,'deep')
 for s in [-1,1]:
  x=s*1.126
  shell((x,0,.092),[(0,.178,.834,.066),(.042,.162,.823,.055),(.081,.118,.731,.033)],'deep')
  shell((x,0,.052),[(.039,.124,.474,.033),(.665,.08,.624,.033),(.687,.092,.691,.043)],'edge')
  sweep([(x,.07,-.238),(x,.534,.152),(x,.706,.321)],.032,'blue')
 for i in [-1,0,1]:
  x=i*.842;z=-.32+i*i*.125
  shell((x,0,z),[(.798,.358,.253,.035),(.819,.331,.246,.031)],'deep')
  sweep([(x,.816,z),(x,1.261,z-.061)],.034,'edge')
  panel((x,1.241,z),.794,.47,.053,'ink',.023)
  panel((x,1.241,z+.028),.758,.435,.01,'glass',.014)
 panel((0,.815,.172),.54,.034,.192,'deep')
 for j in range(4):
  for i in range(12):panel(((i-5.5)*.041,.837,.108+j*.039),.035,.012,.03,'edge' if i!=11 else 'blue',.004,1)
 sweep([(-.64,.804,.269),(-.64,.981,.277),(-.615,1.045,.322),(-.538,1.082,.422)],.011,'deep',7)
 sweep([(-.548,1.078,.41),(-.513,1.096,.461)],[.019,.028],'ink',9)
 shell((-.64,0,.265),[(.798,.186,.177,.032),(.826,.164,.167,.03)],'deep')
 panel((.726,.823,.231),.319,.05,.23,'ink')
 for i in range(5):sweep([(.617+i*.051,.844,.216),(.617+i*.051,.881,.216)],.017,'signal' if i==0 else 'edge',8)
 finish()
def bus():
 start("coach")
 # 1:8 training cutaway. Raked glazed nose, articulated entry leaves,
 # wheels with a recess between the two flanges, tyre contact at y=0.
 shell((0,0,0),[(.059,.298,1.197,.041),(.103,.319,1.236,.044),(.179,.321,1.247,.043),(.277,.319,1.219,.046),(.379,.308,1.188,.041),(.393,.29,1.149,.038)],'shell')
 shell((0,0,0),[(.076,.324,1.215,.049),(.152,.326,1.259,.051),(.201,.325,1.247,.048)],'blue')
 shell((0,0,0),[(.21,.326,1.255,.049),(.342,.322,1.226,.048),(.362,.317,1.215,.046)],'ink')
 shell((0,0,.596),[(.171,.28,.077,.016),(.273,.293,.068,.011),(.35,.265,.042,.019)],'window')
 panel((0,.319,.627),.178,.035,.008,'deep')
 shell((0,0,-.068),[(.392,.23,.641,.026),(.415,.22,.621,.041),(.422,.213,.61,.034)],'edge')
 for s in [-1,1]:
  for z in [-.374,.38]:
   radii=[(-.017,.042),(-.014,.058),(-.009,.061),(.009,.061),(.014,.058),(.017,.042)]
   x=s*.16
   solid([[(x+d,.061+r*sin(j*pi/8),z+r*cos(j*pi/8)) for j in range(16)] for d,r in radii],'rubber')
   sweep([(x,.061,z),(x+s*.018,.061,z)],.034,'edge',12)
   sweep([(x+s*.018,.061,z),(x+s*.021,.061,z)],.017,'ink',8)
   for k in range(6):
    y=.061+.023*cos(k*pi/3);v=z+.023*sin(k*pi/3)
    sweep([(x+s*.017,y,v),(x+s*.02,y,v)],.003,'shell',5)
   arch=[(x+s*.004,.061+.071*sin(k*pi/12),z+.071*cos(k*pi/12)) for k in range(13)]
   sweep(arch,.005,'deep',6)
  for j in range(7):
   z=-.473+j*.152
   shell((s*.161,.282,z),[(-.005,.144,.123,.013),(.005,.144,.123,.013)],'window' if j%3 else 'glass','x',2)
  sweep([(s*.154,.336,.535),(s*.198,.352,.57),(s*.203,.321,.6)],.006,'ink',5)
  panel((s*.202,.297,.596),.026,.059,.014,'deep')
  panel((s*.095,.154,.629),.061,.022,.008,'signal')
  panel((s*.119,.179,-.606),.025,.057,.023,'stop')
  for i in range(6):
   sweep([(s*.16,.122+i*.008,-.538),(s*.163,.122+i*.008,-.438)],.0021,'deep',4)
  for j in [-.253,.163]:
   sweep([(s*.164,.083,j),(s*.164,.202,j)],.0023,'ink',4)
  for k in range(3):
   sweep([(s*.164,.105,-.153+k*.067),(s*.164,.163,-.08+k*.067)],.003,'stitch',4)
 for i in range(9):sweep([(-.073,.422,.033-i*.03),(.073,.422,.033-i*.03)],.003,'deep',4)
 for s in [-1,1]:
  sweep([(s*.012,.174,.632),(s*.077,.248,.642)],.0029,'ink',5)
  sweep([(s*.04,.212,.645),(s*.097,.264,.643)],.0034,'ink',5)
 panel((0,.113,.634),.073,.021,.007,'signal')
 panel((0,.142,.634),.101,.012,.007,'deep')
 for z in [-.072,.483]:
  for i in [-1,1]:
   shell((.165,.204,z+i*.048),[(-.005,.093,.288,.009),(.005,.093,.288,.009)],'ink','x',1)
   shell((.171,.221,z+i*.048),[(-.002,.078,.223,.008),(.002,.078,.223,.008)],'glass','x',1)
   sweep([(.174,.12,z+i*.031),(.174,.254,z+i*.031)],.002,'signal',5)
 finish()
def build():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 for key,col in palette.items():
  m=bpy.data.materials.new(key);m.diffuse_color=tuple((x/255)**2.2 for x in rgb(col))+(1,)
  m.roughness=.34 if key in ['edge','bronze'] else .58
 for fn in [chair,scanner,console,bus]:fn()
def export(path):
 pack={};meta={}
 for o in bpy.context.scene.objects:
  if not o.get('module104'):continue
  me=o.data;me.calc_loop_triangles();me.calc_tangents(uvmap='Local_metres')
  refs={};buf=bytearray();ix=[];area=1e8
  for tri in me.loop_triangles:
   index=[]
   for k in tri.loops:
    v=me.loops[k];p=me.vertices[v.vertex_index].co
    uv=me.uv_layers.active.data[k].uv;n=v.normal;tan=v.tangent
    assert n.length>.99 and tan.length>.99 and abs(v.bitangent_sign)==1
    mat=me.materials[tri.material_index].name
    record=struct.pack('<3h3b4b2H3B',*[round(x*10000) for x in g(p)],*[round(x*127) for x in g(n)],*[round(x*127) for x in g(tan)],int(v.bitangent_sign)*127,*[round(x*65535) for x in uv],*rgb(palette[mat]))
    if record not in refs:refs[record]=len(refs);buf.extend(record)
    ix.append(refs[record])
    index.append(Vector([round(x*10000)/10000 for x in p]))
   area=min(area,(index[1]-index[0]).cross(index[2]-index[0]).length/2)
  assert area>0
  buf.extend(struct.pack('<%dH'%len(ix),*ix))
  pack[o.name]=[len(refs),base64.b64encode(buf).decode()]
  meta[o.name]=dict(vertices=len(refs),triangles=len(ix)//3,minArea=area,lower=min(v.co.z for v in me.vertices),upper=max(v.co.z for v in me.vertices),slots=sorted(set(me.materials[f.material_index].name for f in me.polygons)))
 path.mkdir(parents=True,exist_ok=True)
 (path/'busCraft104.js').write_text('// Blender 4.5 · buscraft.py · local metre meshes\nconst BusCraft104='+json.dumps(pack,separators=(',',':'))+';\n')
 (path/'mesh-report.json').write_text(json.dumps(meta,indent=2))
 print(meta)
if __name__=='__main__':
 if '--export-open' not in sys.argv:
  if bpy.data.filepath:raise RuntimeError("Use a clean session for build(), or pass --export-open")
  build()
 if '--blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'buscraft.blend'))
 export(OUT)
