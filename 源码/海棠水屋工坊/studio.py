"""Create the original, editable water suite collection in metres.
+Z faces the water in game. Each article has its datum on the existing deck.
Run via python -B studio.py. Re-export existing edits using export.py only.
"""
import bpy, math, os, sys
from math import sin,cos,tau,pi,sqrt,exp
from mathutils import Vector
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='Water • Edition 45'
scene.unit_settings.system='METRIC'
scene.render.threads_mode='FIXED'
scene.render.threads=1
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.edit.use_global_undo=False
def xyz(p):return p[0],-p[2],p[1]
def norm(p):return Vector(p).normalized()
def srgb(t):
 return [((int(t[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]
# Four-over-two broken twill. Tangent-space normal height, with softened crowns.
N=64
tex=bpy.data.images.new('Sail weave • 128 mm sampler',N,N,alpha=False)
tex.colorspace_settings.name='Non-Color'
def height(i,j):
 a,b=(i+.5)/4,(j+.5)/4
 dx=a%1-.5;dy=b%1-.5
 s=1 if (int(a)-int(b))%4<2 else 0
 X=cos(dx*pi)**2; Y=cos(dy*pi)**2
 return .63*((X*.81+Y*.19)*s+(Y*.81+X*.19)*(1-s)+.18*X*Y)
pix=[]
for j in range(N):
 for i in range(N):
  q=norm([height(i-1,j)-height(i+1,j),height(i,j-1)-height(i,j+1),1.0])
  pix.extend([*(.5+.5*k for k in q),1])
tex.pixels.foreach_set(pix);tex.pack()
M={}
def mat(name,tint,r=.81,metal=0,weave=True):
 m=bpy.data.materials.new(name)
 m.use_nodes=True;m.diffuse_color=(*srgb(tint),1);m.roughness=r;m.metallic=metal
 nodes=m.node_tree.nodes;links=m.node_tree.links;bs=nodes.get('Principled BSDF')
 for s,x in [('Base Color',m.diffuse_color),('Metallic',metal),('Roughness',r)]:bs.inputs[s].default_value=x
 if weave:
  img=nodes.new('ShaderNodeTexImage');img.image=tex;img.location=(-610,80)
  bump=nodes.new('ShaderNodeNormalMap');bump.location=(-295,80);bump.inputs['Strength'].default_value=.55
  links.new(img.outputs['Color'],bump.inputs['Color']);links.new(bump.outputs['Normal'],bs.inputs['Normal'])
 M[name]=m
for k,c in [('Shell','eee4cf'),('Foam','f8efdc'),('Flax','d4bd95'),('Sea glass','84a8a3'),('Agave','37635e'),
            ('Indigo','355976'),('Surf','a2c5ce'),('Sky','e2eced'),('Lagoon','5e938b'),('Peach','edd1b4'),
            ('Bisque','c48266'),('Oxide','904836'),('Sencha','778663'),('Jade','a3bfaf'),('Blind','dfd2b9')]:mat(k,c)
mat('Oiled elm','a37d57',.49,0,False);mat('Smoke oak','634a39',.54,0,False);mat('Bronze','b39976',.34,.72,False)
mat('Rattan','c49e67',.58,0,False)
def newset(tag,offset):
 global coll,code
 code=tag+lod
 coll=bpy.data.collections.new(code+' • '+name[tag])
 scene.collection.children.link(coll)
 coll['pivot']='Y-up · local deck'
 coll['tag']=code
 coll.hide_render=not high
 coll.hide_viewport=not high
 coll.instance_offset=(0,0,0)
 # Use a linked, spatially separated display root. The packer ignores this display translation.
 root=bpy.data.objects.new(code+' • datum',None)
 root.empty_display_size=.105
 coll.objects.link(root)
 root.location=xyz((offset[0],0,offset[1]+(0 if high else 6.0)))
 return root
def build(label,material,verts,faces,uvs,sub=0):
 mesh=bpy.data.meshes.new(code+' '+label)
 mesh.from_pydata([xyz(p) for p in verts],[],faces)
 mesh.update()
 assert not mesh.validate(verbose=False),label
 m=M[material]
 obj=bpy.data.objects.new(code+' • '+label,mesh)
 coll.objects.link(obj)
 obj.parent=anchor
 obj['finish']=m.name
 mesh.materials.append(m)
 uv=mesh.uv_layers.new(name='TailoredUV')
 assert len(uvs)==len(mesh.polygons)
 for f,poly in enumerate(mesh.polygons):
  poly.use_smooth=True
  for li,p in zip(poly.loop_indices,uvs[f]):
   uv.data[li].uv=(p[0]/.128,p[1]/.128)
 if sub and high:
  mod=obj.modifiers.new('Final tension • editable cage','SUBSURF')
  mod.levels=mod.render_levels=sub;mod.uv_smooth='PRESERVE_BOUNDARIES'
 return obj
def dist(p,q):return (Vector(p)-Vector(q)).length
def grid(label,m,rows,closed=False,caps=False,reverse=False,sub=0,loop=False):
 # Continuous UV along a loom or a closed piping cord. Keep cap islands separate.
 assert all(len(v)==len(rows[0]) for v in rows),label
 n=len(rows[0]);r=len(rows);verts=sum(rows,[]);faces=[];uvs=[]
 def add(face,uv):
  faces.append(face[::-1] if reverse else face);uvs.append(uv[::-1] if reverse else uv)
 # Average segment distances give consistent texel density across neighbouring rows.
 u=[0];v=[0]
 for j in range(n-1+int(closed)):u.append(u[-1]+sum(dist(row[j],row[(j+1)%n]) for row in rows)/r)
 for i in range(r-1+int(loop)):
  a=i*n;b=(i+1)%r*n
  v.append(v[-1]+sum(dist(verts[a+j],verts[b+j]) for j in range(n))/n)
  for j in range(n-1+int(closed)):
   k=(j+1)%n
   add([a+j,b+j,b+k,a+k],[(u[j],v[i]),(u[j],v[i+1]),(u[j+1],v[i+1]),(u[j+1],v[i])])
 if caps:
  for i in [0,r-1]:
   ids=[i*n+j for j in range(n)]
   if i:ids.reverse()
   cen=sum((Vector(verts[k]) for k in ids),Vector())/n
   # flatten end UVs against the long and short axes of the mouth
   ax=norm(Vector(verts[ids[0]])-cen)
   perp=norm(ax.cross(Vector(verts[ids[n//4]])-cen))
   az=norm(perp.cross(ax))
   k0=len(verts);verts.append(tuple(cen))
   def flat(k):
    d=Vector(verts[k])-cen
    return (d.dot(ax),d.dot(az))
   for j in range(n):
    a,b=ids[j-1],ids[j]
    add([a,b,k0],[flat(a),flat(b),(0,0)])
 return build(label,m,verts,faces,uvs,sub)
def ring(w,d,r,n):
 r=min(r,w*.495,d*.495)
 return [(sx*(w/2-r)+r*cos((k+j/n)*pi/2),sz*(d/2-r)+r*sin((k+j/n)*pi/2))
  for k,(sx,sz) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for j in range(n+1)]
def cord(label,m,path,r=.007,loop=True,n=5):
 ps=list(map(Vector,path))
 rows=[]
 for i,p in enumerate(ps):
  tangent=norm(ps[(i+1)%len(ps) if loop else min(len(ps)-1,i+1)]-ps[i-1 if (i or loop) else 0])
  x=norm(tangent.cross(Vector((0,1,0)) if abs(tangent.y)<.98 else Vector((1,0,0))))
  if i:
   x=norm(old-tangent*old.dot(tangent))
  old=x
  z=x.cross(tangent)
  rows.append([tuple(p+r*(cos(j*tau/n)*x+sin(j*tau/n)*z)) for j in range(n)])
 grid(label,m,rows,True,not loop,loop=loop)
def ident(p):return p
def pad(label,m,ctr,w,h,d,r,warp=ident,a=0,pipe=None,fat=.15,hard=False,sub=0):
 # Horizontal loft, optional pitch to turn a seat into a curved back. Full cover
 # and inset hem share the same last. The outer edge follows the actual footprint.
 x0,y0,z0=ctr;b=min(h*.38,w*.135,d*.135)
 def place(q,t):
  x,z=q;y=t*h
  if not hard:
   # compressed seam and two shallow needle tucks near the lumbar corners
   y-=h*fat*max(t,0)*(.68*(2*x/w)**4+.50*(2*z/d)**4)
   y-=h*fat*.17*max(t,0)*exp(-50*(abs(x)/w-.32)**2-42*(z/d+.10)**2)
  return warp((x+x0,y0+y*cos(a)-z*sin(a),z0+z*cos(a)+y*sin(a)))
 def line(f,t):
  base=ring(w-2*b*f,d-2*b*f,max(.004,r-b*f*.8),(2 if sub else 3) if high and w>.05 else 1)
  out=[]
  ref=ring(w,d,r,(2 if sub else 3) if high and w>.05 else 1)
  for j,(u,v) in enumerate(base):
   a0,b0=base[(j+1)%len(base)]
   count=1
   if abs(ref[(j+1)%len(ref)][0]-ref[j][0])>.29 and w>.32:
    count=((5 if sub else 8) if high else 4) if warp!=ident else ((3 if sub else 5) if high else 2)
   if abs(ref[(j+1)%len(ref)][1]-ref[j][1])>.41 and warp!=ident:count=(3 if sub else 5) if high else 2
   for k in range(count):
    out.append(place((u+(a0-u)*k/count,v+(b0-v)*k/count),t))
  return out
 stops=[(.93,-.5),(.2,-.37),(0,.21),(.24,.40),(1,.49)] if high else [(.86,-.5),(0,-.24),(.03,.30),(.98,.48)]
 if not hard and high:stops+=[(1.53,.50)]
 if hard:stops=[(.42,-.5),(0,-.38),(0,.38),(.42,.5)] if high else [(0,-.5),(0,.5)]
 rows=[line(*s) for s in stops]
 obj=grid(label,m,rows,True,True,sub=sub)
 if pipe and high:cord(label+' • welt',pipe,line(.19,.4),.006)
 return obj

# The library is arranged in metres, not flattened to a billboard atlas.
mat('Wave','264d68',.73)
mat('Chambray','51788a',.82)
mat('Buff','dca881')
mat('Sienna','ab6152')
mat('Coffee','422f2c',.53,0,False)
mat('Stoneware','749478',.26,0,False)
mat('Glaze rim','d8d2ae',.35,0,False)
mat('Tea','382619',.21,0,False)
mat('Brass ferrule','c6a266',.27,.86,False)
mat('Sage','8da699')
def lathe(label,m,x,y,z,profile,n=24):
 n=n if high else max(8,n//2)
 ring=[[ (x+r*cos(tau*j/n),y+h,z+r*sin(tau*j/n)) for j in range(n)] for r,h in profile]
 grid(label,m,ring,True,True)
def column(label,m,start,end,r):
 cord(label,m,[start,end],r,False,8 if high else 5)
def sweep(label,m,path,section,sub=0):
 # section is specified normal to the given path. Reuse that same cubic
 # path for the leather, binding and end caps so there is no edge drift.
 rows=[]
 for x,z,nx,nz,h in path:
  rows.append([(x+r*nx,p+t*h,z+r*nz) for r,p,t in section])
 grid(label,m,rows,closed=True,caps=True,reverse=code[0]=='L',sub=sub)
def library():
 # An asymmetric built-in reading banquette. The coved back of the long
 # bench turns the corner to form a wing at the window, with a raised crest.
 pad('Long rail','Smoke oak',(0,.235,0),3.332,.185,1.052,.162,hard=True)
 pad('Window rail','Smoke oak',(-1.145,.235,1.29),1.043,.185,1.631,.13,hard=True)
 for x,z in [(-1.513,-.319),(-.219,-.344),(1.49,-.308),(-.819,1.925),(-1.48,1.908),(-.826,.432),(.437,.346),(1.516,.321)]:
  column('Brass shoe','Bronze',(x,0,z),(x,.191,z),.039)
 for i in range(3):
  x=-1.104+1.104*i
  pad('Duvet','Sky',(x,.405,.032),1.099,.222,1.018,.113,pipe='Chambray')
 pad('Chaise','Sky',(-1.146,.405,1.329),1.024,.222,1.553,.098,pipe='Chambray')
 path=[]
 n=11 if high else 5
 for k in range(n+1):
  u=k/n;path.append((1.612-u*2.463,-.392,0,1,.13+.34*u*u))
 for k in range(1,n+1):
  a=k/n*pi/2;path.append((-.851-.67*sin(a),.278-.67*cos(a),sin(a),cos(a),.47+.037*sin(2*a)))
 for k in range(1,n+1):
  v=k/n;path.append((-1.521,.278+v*1.749,1,0,.47-.419*(3*v*v-2*v**3)))
 section=[(-.091,.281,0),(.084,.28,0),(.134,.585,.12),(.073,.772,.934),(-.035,.824,1),(-.095,.8,1),(-.133,.692,.97),(-.126,.376,.08)]
 sweep('Tide crest','Wave',path,section)
 if high:
  for n in (.044,-.056):
   cord('Saddle seam','Flax',[(x+n*nx,.821+h,z+n*nz) for x,z,nx,nz,h in path],.006,False)
  for j in [0,1]:
   column('Return fillet','Bronze',(-1.44,.238+j*.038,.527),(1.518,.238+j*.038,.527),.007)
 def tip(p):
  x,y,z=p;return x+.164*(y-.64),y-.093*(x-1.048),z
 pad('Ochre lumbar','Flax',(1.048,.675,-.078),.758,.241,.366,.108,tip,1.273,'Foam',.27,sub=1)
 def xside(p):
  x,y,z=p;return -1.263+z-.144*(y-.711),y+.079*x,1.46-x
 pad('Chambray bolster','Chambray',(0,.703,.002),.804,.231,.417,.129,xside,1.354,'Sky',.29)
def petal():
 # A wraparound tea chair. Low edges let a seated guest lift a small cup.
 lathe('Swivel base','Coffee',0,0,0,[(.344,.001),(.358,.025),(.315,.082),(.285,.207),(.331,.24)],28)
 lathe('Turntable','Brass ferrule',0,.106,0,[(.314,0),(.316,.018),(.312,.027)],24)
 pad('Undertray','Oiled elm',(0,.255,.013),.985,.123,.933,.415,hard=True)
 pad('Leaf seat','Peach',(0,.382,.018),.934,.192,.898,.388,pipe='Sienna')
 path=[]
 n=29 if high else 13
 for j in range(n+1):
  a=(2*j/n-1)*1.872
  path.append((.473*sin(a),-.426*cos(a),-sin(a),cos(a),.193+.322*(.5+.5*cos(a*1.686))))
 section=[(-.034,.236,0),(.036,.239,0),(.054,.399,.04),(.007,.44,1),(-.04,.46,1),(-.077,.412,.959),(-.063,.302,.124)]
 sweep('Bendwood shell','Oiled elm',path,section)
 if high:
  for k,(x,z,nx,nz,h) in enumerate(path):
   column('Stave','Rattan',(x-.049*nx,.306,z-.049*nz),(x-.081*nx,.423+.939*h,z-.081*nz),.009)
 pad('Moon bolster','Sienna',(0,.618,-.228),.699,.223,.353,.109,
     lambda p:(p[0],p[1]-.098*p[0],p[2]+.78*p[0]**2),1.227,'Shell',.28,sub=1)
 cord('Raked arm','Bisque',[(x-.018*nx,.447+h,z-.018*nz) for x,z,nx,nz,h in path],.043,False,8 if high else 5)
def chaise():
 # Two steam-bent runners and a woven suspended deck. Slats are cut normal
 # to the local slope of the body rather than sunk into an enclosing box.
 def wave(t):
  z=-1.136+2.272*t
  return z,.317+.479*exp(-((t-.016)/.232)**2)+.102*exp(-((t-.68)/.169)**2)
 n=29 if high else 15
 pts=[wave(j/n) for j in range(n+1)]
 for side in [-1,1]:
  x=side*.402
  for j in (7,22):
   z,a=wave(j/29)
   column('Splayed tenon','Smoke oak',(x,.009,z+.088*side),(x,a,z),.043)
  grid('Curved runner','Oiled elm',[[(x+dx,h+dy,z) for dx,dy in [(-.041,-.041),(.041,-.041),(.047,-.033),(.047,.033),(.032,.044),(-.041,.044)]] for z,h in pts],True,True,reverse=True)
 for t in ([i/28 for i in range(29)] if high else [0,.25,.5,.75,1]):
  z,h=wave(t)
  column('Seat web','Rattan',(-.411,h+.013,z),(.411,h+.013,z),.028)
 section=[(-.398,.017),(.398,.017),(.407,.078),(.381,.143),(.295,.155),(0,.14),(-.295,.155),(-.381,.143),(-.407,.078)]
 grid('Hammock cushion','Shell',[[(u,h+dh,z) for u,dh in section] for z,h in pts],True,True,reverse=True)
 if high:
  # Side piping runs parallel to the edge of the steam-bent support.
  for side in [-1,1]:cord('Hammock seam','Lagoon',[(side*.406,h+.098,z) for z,h in pts],.007,False)
 pad('Neck roll','Sage',(0,.921,-.858),.672,.174,.303,.094,a=.516,pipe='Shell')
def kettle():
 # Thrown celadon and a bowed cane handle sitting in brass ferrules.
 lathe('Celadon body','Stoneware',0,0,0,[(.073,.001),(.078,.012),(.108,.025),(.133,.079),(.131,.121),(.112,.168),(.073,.184),(.072,.195),(.064,.195),(.061,.146)],32)
 if high:
  for j,(h,r) in enumerate([(.041,.116),(.048,.119),(.139,.125),(.144,.123)]):
   cord('Turned relief','Glaze rim' if j in [1,3] else 'Stoneware',[(r*cos(tau*k/32),h,r*sin(tau*k/32)) for k in range(32)],.0019,True,4)
 lathe('Fitted lid','Glaze rim',0,.192,0,[(.061,0),(.075,.005),(.075,.014),(.048,.026),(.019,.028),(.012,.046),(.021,.055),(.017,.068)],26)
 lathe('Ochre shino lip','Brass ferrule',0,.164,0,[(.113,.0001),(.111,.008)],24)
 for k in [-1,1]:
  column('Brass ferrule','Brass ferrule',(0,.135,.11*k),(0,.191,.113*k),.018)
 arc=[(.018*cos(t),.175+.216*sin(t),.114*cos(t)) for t in [pi*k/24 for k in range(25)]]
 cord('Arched handle','Coffee',arc,.013,False,7)
 if high:
  cord('Hemp grip','Rattan',arc[7:18],.017,False,8)
  for j in [7,8,16,17]:
   column('Binding','Brass ferrule',arc[j],arc[j+1],.018)
 shape=[(.101,.082,.052,-.303),(.143,.102,.036,-.78),(.16,.154,.022,-.973),(.185,.194,.019,-.575),(.201,.204,.023,-.294),(.201,.204,.014,-.294),(.175,.18,.014,-.73)]
 n=12 if high else 7
 grid('Poured spout','Stoneware',[[(x+sin(a)*r*cos(t),y+cos(a)*r*cos(t),sin(t)*r) for t in [j*tau/n for j in range(n)]] for x,y,r,a in shape],True,True,reverse=True)
 for sign in (-1,1):
  x=-.238;z=.103*sign
  lathe('Tea cup','Glaze rim',x,.002,z,[(.032,0),(.031,.008),(.052,.021),(.074,.076),(.069,.079),(.04,.029)],20)
  if high:
   cord('Rolled lip','Brass ferrule',[(x+.072*cos(tau*k/22),.079,z+.072*sin(tau*k/22)) for k in range(22)],.00174,True,4)
  lathe('Oolong','Tea',x,.062,z,[(.057,.001),(.063,.004)],20)
name={'L':'Northwest reading cove','R':'Petal swivel chair','M':'Stretch lounger','T':'Spring tea service'}
for lod in ['H','L']:
 high=lod=='H'
 for tag,loc,fn in [('L',(-2,0),library),('R',(1,0),petal),('M',(2.62,.42),chaise),('T',(1,1.335),kettle)]:
  anchor=newset(tag,loc)
  fn()
note=bpy.data.texts.new('Salon 45 • notes')
note.write('L is the corner seat, R the petal chair, M the chaise, T the tea service. Metric units. Collection LODs are independent. Keep parent datum and local mesh transforms, edit in mesh mode, then re-export via export.py.')
bpy.ops.wm.save_as_mainfile(filepath=str(here/'salon45.blend'),compress=True)
import export
