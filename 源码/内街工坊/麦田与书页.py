"""Blender 4.5 · metre cross sections. Output is an indexed offline mesh bank."""
from pathlib import Path
from math import sin,cos,pi,sqrt,exp
import bpy,sys,struct,json,base64
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
out=Path(args[0]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
scene.unit_settings.system='METRIC'
bank={};palette={};tau=2*pi
def material(col):
 if col not in palette:
  m=bpy.data.materials.new('釉 · '+col)
  m.diffuse_color=(*[(int(col[i:i+2],16)/255)**2.2 for i in [0,2,4]],1)
  palette[col]=m
 return list(palette).index(col)
def start():
 global p,faces,uv,c
 p=[];faces=[];uv=[];c=[]
def grid(fn,m,n,paint,flip=False):
 off=len(p)
 for i in range(m+1):
  for j in range(n+1):
   u,v=i/m,j/n
   x,y,z=fn(u,v)
   p.append((x,-z,y));uv.append((u,v))
   if i and j:
    a=off+(i-1)*(n+1)+j-1
    for tri in [(a,a+n+1,a+n+2),(a,a+n+2,a+1)]:
     faces.append(tri[::-1] if flip else tri)
     c.append(material(paint(u,v)))
def caps(fn,n,reverse):
 for i in range(2):
  q=[fn(i,j/n) for j in range(n)]
  x,y,z=[sum(k)/n for k in zip(*q)]
  a=len(p)
  p.append((x,-z,y));uv.append((.5,.5))
  for j,(x,y,z) in enumerate(q):
   p.append((x,-z,y));uv.append((.5+.5*sin(tau*j/n),.5+.5*cos(tau*j/n)))
  for j in range(n):
   tri=(a,a+1+j,a+1+(j+1)%n)
   faces.append(tri[::-1] if bool(i)!=reverse else tri)
   c.append(material('bd712b'))
def finish(name,origin):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(p,[],faces);mesh.update()
 assert not mesh.validate()
 for mat in palette.values():mesh.materials.append(mat)
 m=mesh.uv_layers.new(name='工坊纹路')
 for i,f in enumerate(mesh.polygons):
  f.material_index=c[i];f.use_smooth=True
  assert f.area>1e-12,(i,name)
  for j in f.loop_indices:m.data[j].uv=uv[mesh.loops[j].vertex_index]
 ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob);ob.location=origin
 # Mirror normals and positions through the same right-handed axis permutation.
 s={};raw=bytearray();idx=[]
 for f in mesh.polygons:
  for i in f.vertices:
   key=i,f.material_index
   if key not in s:
    v=mesh.vertices[i];x,y,z=v.co;X,Y,Z=v.normal
    assert v.normal.length>.998
    s[key]=len(s)
    raw.extend(struct.pack('<hhhbbbBBB',round(x*10000),round(z*10000),round(-y*10000),round(127*X),round(127*Z),round(-127*Y),round(uv[i][0]*255),round(uv[i][1]*255),f.material_index))
   idx.append(s[key])
 raw.extend(struct.pack('<%sH'%len(idx),*idx))
 bank[name]=[len(s),len(idx),base64.b64encode(raw).decode()]
 print(name,len(s),len(idx)//3)
# Curved, fluted croissant with thirteen laminated lobes and tapered tips.
start()
def roll(u,v):
 t=(u-.5)*2;a=t*1.246
 r=(.01+.096*cos(t*pi/2)**.82)*(.893+.12*sin(13*pi*u)**2)
 return (.319*sin(a)+r*sin(a)*cos(tau*v),.109+r*sin(tau*v)-.07*t*t,.258*(1-cos(a))-r*cos(a)*cos(tau*v))
grid(roll,39,10,lambda u,v:'e9a64c' if int(u*39)%3==0 else 'b35b28' if v>.51 else 'd37a2b',True)
caps(roll,10,True)
finish('卷酥',(-2,0,0))
# A scored, oval sourdough with four slanted cuts.
start()
def rye(u,v):
 t=(u-.5)*2;a=tau*v;r=.01+.99*cos(t*pi/2)**.64
 x=.416*t;z=.19*r*cos(a)
 b=min(abs(x-.5*z-k) for k in [-.22,-.07,.08,.23])
 cut=.035*exp(-(b/.029)**2) if sin(a)>.36 else 0
 return (x,.021+r*(.086+.11*sin(a))-cut,z)
grid(rye,27,14,lambda u,v:'ffce78' if .07<v<.45 and cos((u-.12*cos(v*tau))*11*pi)>.51 else 'b96528' if v<.52 else '8a421c')
caps(rye,14,False)
finish('谷物面包',(-1,0,0))
# Book leaves curve toward a stitched spine, tilted on a lectern.
start()
for h in [1,-1]:
 for i in range(6):
  def page(u,v):
   return (u*h*(.278-.004*i),.043+.018*i*u+.065*sin(u*pi*.86)+v*.161,.232-.438*v)
  grid(page,9,2,lambda u,v:('20504b' if i==0 else 'e7aa65' if i==1 else 'f9eacd'),h<0)
finish('展书',(0,0,0))
# Tapered foils follow a variable pitch helix on the atrium's mill sculpture.
start()
for i in range(8):
 a=i*pi*.25
 def plume(u,v):
  t=a+.97*u;w=(v-.5)*(.058+.611*sin(pi*u)**.7)
  r=.126+.732*sin(pi*u*.878)+w*.52
  return (r*cos(t)-w*sin(t),.021+1.27*u+.316*w,r*sin(t)+w*cos(t))
 grid(plume,18,4,lambda u,v:'fbe39f' if v in [.25,1] else ('b87f38' if i%2 else '82975a'))
finish('风轮',(2,0,0))
# Conical lamp with an inner shade, brass lip and porcelain neck.
start()
profile=[(.071,.51),(.088,.43),(.179,.354),(.274,.271),(.332,.055),(.33,.01),(.301,.012),(.236,.249),(.153,.329),(.061,.394)]
grid(lambda u,v:(profile[round(u*9)][0]*sin(v*tau),profile[round(u*9)][1],profile[round(u*9)][0]*cos(v*tau)),9,18,lambda u,v:'efc576' if .5<u<.71 else 'f9ebd1' if u>.62 else '216056')
finish('伞灯',(4,0,0))
out.write_text(json.dumps({'colors':list(palette),'meshes':bank},separators=(',',':'),ensure_ascii=False))
if len(args)>1:
 path=str(Path(args[1]).resolve());bpy.ops.wm.save_as_mainfile(filepath=path,compress=True)
 bpy.ops.wm.open_mainfile(filepath=path);assert len(bpy.data.meshes)==len(bank)
