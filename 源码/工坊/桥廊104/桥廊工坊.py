"""双莓岛 10.4 双塔工坊，Blender 4.5。米制，生成独立可编辑对象与离线游戏网格。"""
from pathlib import Path
from math import sin,cos,pi,sqrt,exp
import os,sys,json,base64,struct,bpy,bmesh
from mathutils import Vector
T=pi*2
C=Vector
# Do not reset the user's existing scene when imported into the UI.
if not bpy.app.background:
 raise RuntimeError("在独立 Blender 后台进程中复导")
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.threads_mode='FIXED'
sc.render.threads=1
sc.unit_settings.system='METRIC'
slots={
 'brass':('cea467',.29,.65),'alum':('9cb6ba',.29,.64),'ink':('192f3e',.35,.32),
 'mesh':('347777',.77,0),'trim':('c47846',.55,.11),'hide':('ca784e',.57,0),
 'slip':('f9efda',.19,.04),'sea':('166c7c',.28,.37),'rose':('d96b53',.32,.35),
 'white':('f9f4da',.68,0),'butter':('f9c550',.34,0),'salmon':('f18547',.44,0),
 'crust':('be5b26',.74,0),'salsa':('d93922',.24,0),'syrup':('903543',.23,.01),
 'leaf':('46803c',.57,0),'bud':('93b84d',.54,0),'berry':('353d6c',.42,0),
 'cream':('ffebbd',.54,0),'sable':('8b482d',.72,0),'rim':('eee1cc',.4,.1)}
slots.update({
 'fjord':('2e4e54',.25,.095),'creamware':('fbefd9',.24,.04),'cloud':('cde1dc',.23,.03),
 'muscle':('ffe9ca',.41,0),'sear':('c66a28',.31,0),'puree':('f28c1b',.32,0),
 'nut':('eabb5d',.54,0),'toast':('76381d',.63,0),'seed':('597832',.59,0),
 'herb':('25804a',.32,0),'pesto':('53832f',.38,0),'gnocchi':('ffd487',.43,0),
 'skin':('603122',.45,0),'fillet':('ed824e',.38,0),'orange':('f89e29',.27,0),
 'biscuit':('ba6b2d',.79,0),'strawberry':('df2730',.25,0),'blue':('384276',.38,0),'jus':('972920',.19,0)})
mats=[]
for name,(col,r,m) in slots.items():
 mat=bpy.data.materials.new(name); mat.use_nodes=True
 rgba=tuple((int(col[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1.,)
 mat.diffuse_color=rgba
 bs=mat.node_tree.nodes.get('Principled BSDF')
 for n,val in [('Base Color',rgba),('Metallic',m),('Roughness',r)]:bs.inputs[n].default_value=val
 mats.append(mat)
class Clay:
 def __init__(self,name,low):
  self.name=name;self.low=low;self.v=[];self.f=[];self.uv=[];self.sl=[]
 def add(self,p):
  x,y,z=p;self.v.append((x,-z,y));return len(self.v)-1
 def face(self,ix,uv,col):
  self.f.append(ix);self.uv.extend(uv);self.sl.append(list(slots).index(col))
 def weave(self,rows,col):
  n=len(rows[0]);m=len(rows)-1
  grid=[[self.add(p) for p in row] for row in rows]
  for i in range(m):
   for j in range(n):
    k=(j+1)%n
    self.face([grid[i][j],grid[i+1][j],grid[i+1][k],grid[i][k]],
     [(j/n,i/m),(j/n,(i+1)/m),((j+1)/n,(i+1)/m),((j+1)/n,i/m)],col if isinstance(col,str) else col(i,j))
  for i in (0,m):
   cap=grid[i][::(-1 if i==0 else 1)]
   self.face(cap,[(.5+.495*cos(T*j/n),.5+.495*sin(T*j/n)) for j in range(n)],col if isinstance(col,str) else col(max(i-1,0),0))
 def revolve(self,x,y,z,profile,col,n=20,sz=1,phase=0,shape=1):
  n=max(6,n//2) if self.low else n
  def sub(t):return (abs(t)**shape)*(1 if t>=0 else -1)
  self.weave([[(x+r*sub(cos(a))*cos(phase)+sz*r*sub(sin(a))*sin(phase),y+h,z+sz*r*sub(sin(a))*cos(phase)-r*sub(cos(a))*sin(phase)) for a in [T*i/n for i in range(n)]] for r,h in profile],col)
 def oval(self,x,y,z,w,h,d,col,n=10,phase=0):
  k=3 if self.low else 5
  prof=[(w*cos(a),h*sin(a)) for a in [-1.424+2.848*i/k for i in range(k+1)]]
  self.revolve(x,y,z,prof,col,n,d/w,phase)
 def tube(self,path,r,col,n=7):
  path=list(map(C,path));up=C((0,1,0));grid=[]
  if self.low:n=max(4,n-2)
  for i,p in enumerate(path):
   t=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
   if abs(t.dot(up))>.998:up=C((1,0,0)) if abs(t.x)<.85 else C((0,0,1))
   l=t.cross(up).normalized();up=l.cross(t).normalized()
   R=r if isinstance(r,(int,float)) else r[i]
   grid.append([p+R*(up*cos(T*j/n)+l*sin(T*j/n)) for j in range(n)])
  self.weave(grid,col)
 def bake(self):
  z0=min(v[2] for v in self.v)
  self.v=[(u,v,w-z0) for (u,v,w) in self.v]
  mesh=bpy.data.meshes.new(self.name)
  mesh.from_pydata(self.v,[],self.f);mesh.update()
  for m in mats:mesh.materials.append(m)
  for p,i in zip(mesh.polygons,self.sl):p.material_index=i;p.use_smooth=len(p.vertices)==4
  uv=mesh.uv_layers.new(name='Loom')
  for pt,p in zip(uv.data,self.uv):pt.uv=p
  bm=bmesh.new();bm.from_mesh(mesh)
  bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
  assert all(e.is_manifold for e in bm.edges)
  bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
  bm.to_mesh(mesh);bm.free();mesh.update();mesh.calc_loop_triangles()
  ob=bpy.data.objects.new(self.name,mesh);sc.collection.objects.link(ob)
  ob.location.x=3.5*len(sc.objects);ob.hide_set(self.low)
  mesh.calc_tangents(uvmap='Loom')
  out=bytearray();ix=[];ids={};uv=mesh.uv_layers['Loom']
  for t in mesh.loop_triangles:
   assert t.area>1e-13,(self.name,t.index)
   for j in t.loops:
    l=mesh.loops[j];x,z,y=mesh.vertices[l.vertex_index].co;nx,nz,ny=mesh.corner_normals[j].vector
    assert nx*nx+ny*ny+nz*nz>.95
    u,v=uv.data[j].uv
    pt=struct.pack('<3h3b4B',*[round(k*10000) for k in (x,y,-z)],*[round(k*127) for k in (nx,ny,-nz)],round(255*u),round(255*v),t.material_index,int(l.bitangent_sign>0))
    if pt not in ids:ids[pt]=len(ids);out+=pt
    ix.append(ids[pt])
  mesh.free_tangents()
  return [len(ids),base64.b64encode(out+struct.pack('<%dH'%len(ix),*ix)).decode()]
def chair(q):
 # Continuous bent mesh shell, welt, articulated back clevis and caster yokes.
 for j in range(5):
  a=T*j/5;point=lambda r,h:(r*cos(a),h,r*sin(a))
  q.tube([point(0,.172),point(.155,.144),point(.301,.09)],[.035,.023,.015],'alum')
  x,y,z=point(.297,.062)
  q.tube([(x,.099,z),(x,.044,z)],.015,'ink')
  q.oval(x,.037,z,.038,.037,.027,'ink',8,a)
 q.revolve(0,0,0,[(.055,.119),(.051,.184),(.032,.21),(.029,.357),(.085,.398)],'ink',12)
 q.revolve(0,0,0,[(.036,.233),(.036,.332)],'alum',10)
 # Cross-sections follow seat, lumbar support and shoulder line. Small
 # edge radii are modelled in section, leaving no zero-thickness faces.
 sections=[(.415,.259,.186),(.448,.227,.235),(.453,.133,.237),(.417,-.076,.224),(.435,-.16,.22),(.506,-.201,.214),(.589,-.177,.206),(.674,-.165,.211),(.778,-.214,.225),(.935,-.256,.209),(.976,-.252,.173)]
 rows=[];sides=[[],[]]
 for i,(h,z,w) in enumerate(sections):
  lean=min(1,max(0,(h-.434)/.112));row=[]
  for j in range(10 if q.low else 18):
   a=T*j/(10 if q.low else 18);u=cos(a)
   edge=.019*sin(a)
   row.append((w*u,h+(1-lean)*(.038*u*u+edge),z+lean*(.058*u*u+edge)))
  for k in (-1,1):sides[k>0].append((w*k,h+.038*(1-lean),z+.058*lean))
  rows.append(row)
 q.weave(rows,'mesh')
 for j,k in enumerate([-1,1]):
  q.tube(sides[j],.013,'ink',8 if q.low else 6)
  q.tube([(0,.364,0),(.199*k,.386,-.096),(.25*k,.507,-.113),(.261*k,.636,-.097),(.255*k,.659,.103)],.015,'ink')
  q.oval(.254*k,.663,.017,.042,.021,.136,'trim',10)
  q.tube([(0,.363,0),(.071*k,.382,-.218),(.103*k,.542,-.232),(.168*k,.714,-.177)],.017,'alum')
def cane(q):
 # Outdoor dining chair. A solid bent lamella and an open stave back
 # keep the view to the bridge clear from the dining seats.
 for j in [-1,1]:
  for k in [-1,1]:
   q.tube([(.239*j,0,.227*k),(.182*j,.378,.145*k)],[.016,.027],'trim')
 q.revolve(0,0,0,[(.199,.356),(.264,.392),(.264,.422),(.23,.436)],'trim',18,.904,0,.75)
 q.revolve(0,0,0,[(.233,.42),(.251,.457),(.239,.488),(.179,.505)],'hide',20,.937,0,.73)
 n=9 if q.low else 17
 def rail(t,j):
  a=(t-.5)*3.712;return ((.211+.091*j)*sin(a),.421+j*(.233+.231*cos(a)),-(.191+.076*j)*cos(a))
 for i in range(n+1):
  q.tube([rail(i/n,0),rail(i/n,.437),rail(i/n,1)],.013 if i in (0,n) else .009,'trim',6)
 for j in [.26,.941,1]:
  q.tube([rail(i/n,j) for i in range(n+1)],.017 if j==1 else .01,'brass' if j==.941 else 'trim')
def plated(q,v):
 # Shape the plate lip, foot and well as one continuous section. The
 # utensil tang slides into a ferrule rather than ending on a coloured bar.
 finish=['fjord','creamware','cloud','creamware'][v]
 prof=[(.066,.006),(.069,0),(.076,0),(.079,.007),(.126,.011),(.154,.029),(.168,.038),(.169,.041),(.166,.043),(.16,.042),(.128,.025),(.103,.018),(.035,.018)]
 if q.low:prof=[prof[i] for i in [0,1,3,5,7,9,11,12]]
 q.revolve(0,0,0,prof,lambda i,j:'brass' if i==(4 if q.low else 7) else finish,32 if q.low else 48)
 for s in [-1,1]:
  u=s*.198
  q.tube([(u,.006,.116),(u,.007,.027),(u,.008,-.038)],[.007,.005,.0038],'alum',7)
  if not q.low:q.tube([(u,.006,.11),(u,.007,.04)],[.008,.006],'brass',7)
  if s>0:
   q.tube([(u,.008,-.034),(u+.003,.008,-.053),(u+.003,.008,-.092),(u-.003,.008,-.111)],[.004,.009,.008,.002],'alum',7)
  else:
   for j in (-1,0,1):q.tube([(u,.009,-.035),(u+j*.007,.007,-.062),(u+j*.007,.016,-.1)],[.003,.0025,.0009],'alum',5)
def foodRing(q,fn,rows,n,col):
 m=max(7,n//2) if q.low else n
 q.weave([[fn(a,*p) for a in (j*T/m for j in range(m))] for p in rows],col)
def meal(q,v):
 plated(q,v)
 def sprig(x,y,z,a):
  for j in (-1,1):
   dx=cos(a+.72*j);dz=sin(a+.72*j)
   rows=[]
   for t,w in [(0,.002),(.28,.009),(.63,.011),(1,.001)]:
    rows.append([(x+.033*t*dx-w*k*dz,y+.005+.016*t+.003*cos(t*pi)+h*w,z+.033*t*dz+w*k*dx) for k,h in [(-1,-.14),(0,.34),(1,-.14),(0,.06)]])
   q.weave(rows,'herb' if j>0 else 'bud')
  q.tube([(x,y-.001,z),(x,y+.01,z)],.0016,'herb',4)
 def pearl(x,y,z,r,c):
  q.revolve(x,y,z,[(r*.89,0),(r,.35*r),(r*.44,.94*r)],c,7 if q.low else 9)
 def puree(col,phase):
  # A sweep of a spoon, thick at the heel with a tapered drag mark.
  def ribbon(a,r,y):
   w=r*(1+.047*sin(3*a+phase)+.032*sin(7*a))
   return (.098*w*cos(a),y+.0009*sin(3*a)*r,.058*w*sin(a)*(1.08-.37*cos(a))+.0095*w*w*cos(a*2)-.006)
  foodRing(q,ribbon,[(.84,.018),(.99,.02),(1,.024),(.793,.028),(.21,.029)],14 if q.low else 30,col)
 if v==0:
  puree('puree',0)
  for j,(x,z,r,h) in enumerate([(-.056,.017,.0287,.034),(-.007,-.017,.031,.038),(.055,.015,.026,.031)]):
   def muscle(a,R,Y):
    t=a+j*.5
    w=r*R*(1+.064*cos(3*t)+.029*sin(5*t)+.027*cos(9*t+1.5*Y))
    return (x+w*cos(a),.026+h*Y+.0018*cos(t)*R+.0007*sin(t*5)*R,z+w*.857*sin(a))
   profile=[(.78,0),(1,.157),(.976,.74),(.912,.918),(.812,.984),(.52,1.025),(.168,1.037)]
   foodRing(q,muscle,profile,16 if q.low else 26,lambda i,j:'muscle' if i<3 else 'sear')
   if not q.low:
    # Toasted kernels and stems sit on the seared surface.
    for a in range(3):
     t=a*2.37+j
     q.revolve(x+.007*cos(t),h+.0265,z+.006*sin(t),[(.004,0),(.005,.0016),(.0012,.0035)],['nut','toast','seed'][a],6,.47,t)
  if not q.low:
   for x,y,z,a in [(-.058,.061,.016,-1.9),(-.004,.066,-.016,.37),(.047,.057,.017,1.18),(-.046,.024,-.061,-2.97)]:
    sprig(x,y,z,a)
   for i in range(4):
    a=i*.37+.77
    pearl(.089*cos(a),.022,.084*sin(a)-.004,.008+.002*cos(i),'butter')
 elif v==1:
  puree('pesto',.73)
  for j,(x,z,a) in enumerate([(-.062,.016,.46),(-.044,-.039,.93),(.007,-.046,-.16),(-.012,.014,.48),(.058,-.008,-.42),(.026,.046,.03)]):
   def pasta(t,u,r):
    R=r*.019*(1-.123*cos(5*pi*u));dx=.034*u;dz=R*sin(t)
    return (x+dx*cos(a)-dz*sin(a),.044+R*cos(t)+.004*u,z+dz*cos(a)+dx*sin(a))
   N=4 if q.low else 12
   foodRing(q,pasta,[(2*i/N-1,.38+.64*max(0,sin(pi*i/N))**.537) for i in range(N+1)],10,'gnocchi')
   if not q.low and j%2==1:sprig(x,.062,z,a)
  if not q.low:
   for i in range(8):
    x=.067*sin(i*2.31);z=.051*cos(i*1.22)
    q.tube([(x-.009,.063,z-.005),(x,.067,z),(x+.012,.066,z+.004)],.0013,'cream',4)
 elif v==2:
  puree('puree',2.2)
  def fillet(a,r,h):
   norm=lambda v:(1 if v>=0 else -1)*abs(v)**.545
   x=norm(cos(a));z=norm(sin(a))
   return (.078*r*x,.023+.038*h+.003*x*r+.0013*sin(5*a)*r,.042*z*(1-.31*x)*r-.004)
  foodRing(q,fillet,[(.83,0),(.985,.147),(1,.76),(.953,.966),(.8,1),(.326,1.023)],14 if q.low else 28,lambda i,j:'skin' if i==0 else 'fillet')
  if not q.low:
   for i in range(3):
    x=-.023+.017*i
    q.revolve(x,.06+.002*i,0,[(.023,.0),(.025,.0025),(.022,.0035)],lambda i,j:'cream' if i==1 else 'orange',14,.896,i*.28)
   for i in range(2):
    x=.014*i
    q.tube([(-.075,.029,.049+x),(-.008,.031,.054+x),(.062,.034,.039+x)],[.004,.005,.007],'herb',7)
   sprig(.026,.063,0,.27);sprig(-.069,.052,-.028,3.33)
 else:
  def fluted(a,r,h):
   R=r+.0033*cos(20*a)
   return R*cos(a),h,R*sin(a)
  foodRing(q,fluted,[(.082,.018),(.091,.029),(.094,.052),(.09,.058)],24 if q.low else 40,'biscuit')
  q.revolve(0,0,0,[(.085,.048),(.089,.06),(.079,.066),(.026,.068)],'cream',24)
  for i in range(7 if q.low else 10):
   a=T*i/(7 if q.low else 10);x,z=.061*cos(a),.059*sin(a)
   if i%2:
    q.revolve(x,.061,z,[(.012,0),(.019,.011),(.017,.023),(.009,.032),(.004,.036)],'strawberry',11,.788,a)
   else:q.revolve(x,.062,z,[(.011,0),(.017,.012),(.016,.023),(.008,.03),(.005,.028)],lambda a,b:'ink' if a==3 else 'blue',11)
  if not q.low:
   q.revolve(0,.065,0,[(.029,0),(.034,.009),(.027,.018),(.012,.032),(.006,.037)],'strawberry',14,.87)
   sprig(.018,.089,.011,.64);sprig(-.024,.075,.015,2.36)
 if not q.low:
  for i in range(9):
   a=2.21+i*.367
   R=.0033+.003*(.5+.5*sin(i*13))
   pearl(.111*cos(a),.021,.106*sin(a),R,'jus' if i%3 else 'pesto')
def sculpture(q,v):
 # Independent, closed sweeps. Four suspended originals and four additional
 # pieces on the observation decks. All objects have a bearing at y=0.
 n=16 if q.low else 32
 if v==0: # Wings
  for j in range(5):
   a=T*j/5;line=[]
   for i in range(n+1):
    t=i/n;u=a+t*1.46;r=.083+.762*t
    line.append((r*cos(u),.1+.657*sin(pi*t)+.168*t,r*sin(u)))
   q.tube(line,[.018+.067*sin(i*pi/n) for i in range(n+1)],'brass' if j%2 else 'sea')
 elif v==1:
  for j,c in enumerate(['sea','alum','brass']):
   q.tube([(.514*cos(t),.512+.411*sin(t),.425*sin(t*2+j*2.09)) for t in [T*k/n for k in range(n+1)]],.046,c)
 elif v==2:
  for j in range(9):
   a=j*T/9;u=.31*cos(a);z=.31*sin(a)
   q.tube([(u,.08,z),(u*1.446,.312,z*1.446),(u*.71,.762+.18*cos(3*a),z*.71)],[.037,.129,.013],'alum' if j%3 else 'brass',5)
 elif v==3:
  for i in range(8):
   a=i*.43;w=.541-.18*sin(i*.72)
   q.revolve(.124*sin(a*2),.078+i*.094,.091*cos(a),[(w*.89,0),(w,.025),(w*.97,.057),(w*.81,.073)],['rose','brass','rim'][i%3],14,.533,a,.64)
 elif v==4:
  for i in range(7):
   a=(i-3)*.42
   q.tube([(.059*(i-3),.066,.027*i),(.409*sin(a),.272,-.416*cos(a)),(.722*sin(a),.826+.156*cos(2*a),.279*cos(a))],[.035,.083,.024],'brass' if i%2 else 'rose',5)
 elif v==5:
  for i in range(5):
   a=T*i/5
   q.revolve(.173*cos(a),.096,.173*sin(a),[(.037,0),(.133,.324),(.155,.52),(.041,.728+.119*cos(a))],'sea' if i%2 else 'rim',12,.63,a)
 elif v==6:
  for j in range(3):
   q.tube([(.477*cos(t+j*T/3),.069+.871*i/n,.441*sin(t+j*T/3)) for i,t in enumerate([T*i/n for i in range(n+1)])],.066,['rose','sea','brass'][j])
 elif v==7:
  for j in range(3):
   q.tube([(.65*cos(t),.061+.883*sin(t),.267*(j-1)+.117*cos(3*t)) for t in [pi*i/n for i in range(n+1)]],.079,['brass','rose','ink'][j],6)
 elif v==8: # Helical wind tunnel
  for j in range(3):
   q.tube([(i/n-.5,.428+.304*cos(i*T/n+j*T/3),.297*sin(i*T/n+j*T/3)) for i in range(n+1)],.073,['sea','brass','rose'][j],6)
 elif v==9: # Five offset signal gongs on a common mast
  q.tube([(0,.054,0),(0,1.098,0)],.036,'brass')
  for j in range(5):
   r=.421-.037*j
   q.revolve(0,.12+j*.211,0,[(r,.0),(r*.97,.024),(r*.31,.117),(.047,.146)],'rose' if j%2 else 'sea',16,.81,.36*j)
 elif v==10: # Folded mineral bouquet
  for j in range(7):
   a=j*T/7
   q.tube([(.09*cos(a),.01,.09*sin(a)),(.207*cos(a),.37,.207*sin(a)),(.428*cos(a),.95+.189*cos(a*3),.428*sin(a))],[.052,.098,.021],['sea','brass','white'][j%3],4)
 elif v==11: # Water rising through paired arcs
  for j in [-1,1]:
   q.tube([(j*(.218+.197*cos(a)),.066+i/n,.287*sin(a)) for i,a in enumerate([pi*2*i/n for i in range(n+1)])],.064,'alum' if j==1 else 'sea')
 elif v==12: # Hourglass / buoy
  for j in range(8):
   a=T*j/8
   q.tube([(.389*cos(a),.04,.389*sin(a)),(.126*cos(a+.51),.477,.126*sin(a+.51)),(.396*cos(a+1),1.027,.396*sin(a+1))],[.033,.053,.035],['brass','ink'][j%2],5)
  q.oval(0,.81,0,.257,.237,.257,'rose',16)
 elif v==13: # Sail sections
  for i in range(5):
   z=(i-2)*.177
   q.tube([(-.388,.043,z),(-.142,.276,z),(.02,.676+.078*i,z),(.368,1.09-.062*i,z)],[.087,.116,.068,.013],['alum','brass'][i%2],5)
 elif v==14: # Interleaved porous cliff
  for i in range(6):
   a=.64*i
   q.tube([(-.48*cos(a),.083+.146*i,.48*sin(a)),(0,.14+.146*i,0),(.48*cos(a),.083+.146*i,-.48*sin(a))],[.114,.131,.114],['rose','brass','rim'][i%3],5)
 else:
  for j in [-1,1]:
   q.tube([(.105*j+.288*cos(a),.615+.517*sin(a),.173*j+.107*cos(a*2)) for a in [T*i/n for i in range(n+1)]],.061,'rose' if j==1 else 'brass')
 # Cast socket radius and height follow each sculpture's lowest contact.
 ymin=min(p[2] for p in q.v);r=max(sqrt(x*x+z*z) for x,z,y in q.v if y<ymin+.084)
 q.v=[(x,z,y-ymin+.064) for x,z,y in q.v]
 q.revolve(0,0,0,[(r+.016,0),(r+.026,.052),(r+.021,.066)],'ink',20)
def studio():
 catalog={};summary={}
 for id in ['chair','cane']+['dish'+str(i) for i in range(4)]+['art'+str(i) for i in range(16)]:
  pair=[]
  for low in (True,False):
   q=Clay(id+('_view' if low else '_detail'),low)
   if id=='chair':chair(q)
   elif id=='cane':cane(q)
   elif id.startswith('dish'):meal(q,int(id[-1]))
   else:sculpture(q,int(id[3:]))
   pair.append(q.bake())
  catalog[id]=pair;summary[id]=[(n,(len(base64.b64decode(s))-13*n)//6) for n,s in pair]
 root=Path(__file__).resolve().parents[2];dest=root/'桥廊素材';dest.mkdir(exist_ok=True,parents=True)
 data=dict(slots=list(slots.values()),meshes=catalog)
 (dest/'skyStudio104.js').write_text('// Generated by 桥廊工坊.py · Blender 4.5 · quantized metres, normals, seam UV, material, tangent sign.\nconst SkyStudio104='+json.dumps(data,separators=(',',':'))+';\n')
 print(json.dumps(summary),flush=True)
 if '--blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd()/'SkyStudio104.blend'),compress=True)
studio()
