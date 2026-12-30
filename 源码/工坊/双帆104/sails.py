"""Blender 4.5 procedural masters for the River Gate. Run in a clean directory.
Open in Blender's Text Editor to edit. Set EXPORT to the target JS file.
All dimensions in metres, source functions use Y up, +Z towards the visitor.
"""
import bpy,bmesh,math,json,base64,struct
from mathutils import Vector
from math import pi,sin,cos
from pathlib import Path
from collections import defaultdict
EXPORT=Path('riverOfficeArt104.js')
S=bpy.context.scene
S.render.threads_mode='FIXED'
S.render.threads=1
# Rebuild only our meshes. Keep other open projects intact.
collection=bpy.data.collections.get('Lanbow 104') or bpy.data.collections.new('Lanbow 104')
if not S.collection.children.get(collection.name):S.collection.children.link(collection)
for obj in list(collection.objects):bpy.data.objects.remove(obj,do_unlink=True)
ink=0x162e43;teal=0x277277;white=0xeee6d3;warm=0xc19558;grey=0x87989f
red=0xae4b36;peach=0xedb85d;ice=0xaed6df;umber=0x6e4530;sea=0x327fa4
slots={}
def material(pig,fin):
    if (pig,fin) not in slots:
        m=bpy.data.materials.new(f'{fin} · {pig:06x}')
        m.diffuse_color=(*(pow((pig>>i&255)/255.,2.2) for i in [16,8,0]),1.)
        m.roughness=.27 if fin=='s' else .68
        m.metallic=.74 if fin=='s' else 0
        m['pig']=pig;m['finish']=fin;slots[pig,fin]=m
    return slots[pig,fin]
def part(name,P,F,pig,fin='p',smooth=False):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(x,-z,y) for x,y,z in P],[],F)
    mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh)
    assert all(e.is_manifold for e in bm.edges),name
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh);bm.free()
    assert not mesh.validate(),name
    mesh.update()
    if smooth:
        for f in mesh.polygons:f.use_smooth=len(f.vertices)==4
    mesh.materials.append(material(pig,fin))
    # Per-face dominant-axis projection with consistent local density.
    uv=mesh.uv_layers.new(name='ObjectMetres')
    for f in mesh.polygons:
        axis=max(range(3),key=lambda a:abs(f.normal[a]))
        u,v=((axis+1)%3,(axis+2)%3)
        for i in f.loop_indices:
            p=mesh.vertices[mesh.loops[i].vertex_index].co
            uv.data[i].uv=(p[u]*.252+.5,p[v]*.252+.5)
    o=bpy.data.objects.new(name,mesh);o['family']=family
    collection.objects.link(o);o.location=offset
def stack(name,rings,pig,fin='p',smooth=False):
    n=len(rings[0]);N=len(rings)
    assert all(len(a)==n for a in rings)
    F=[list(range(n)),list(range(n*(N-1),n*N))]
    for j in range(N-1):
        for i in range(n):
            a=n*j+i;b=n*j+(i+1)%n
            F.append([a,b,b+n,a+n])
    part(name,sum(rings,[]),F,pig,fin,smooth)
def section(x,y,z,w,d,r=.02):
    r=min(r,w*.36,d*.36)
    return [(x+a,y,z+b) for a,b in [(-w/2+r,-d/2),(w/2-r,-d/2),(w/2,-d/2+r),(w/2,d/2-r),(w/2-r,d/2),(-w/2+r,d/2),(-w/2,d/2-r),(-w/2,-d/2+r)]]
def case(name,x,y,z,w,h,d,c,fin='p',r=.024):
    stack(name,[section(x,y-h/2,z,w,d,r),section(x,y+h/2,z,w,d,r)],c,fin)
def pin(name,a,b,r,c,fin='s',n=8):
    A=Vector(a);B=Vector(b);axis=(B-A).normalized()
    u=axis.orthogonal().normalized();v=axis.cross(u).normalized()
    stack(name,[[tuple(pt+(u*cos(i*2*pi/n)+v*sin(i*2*pi/n))*r) for i in range(n)] for pt in (A,B)],c,fin,True)
def disk(name,x,y,z,r,h,c,fin='s',n=14):
    pin(name,(x,y,z),(x,y+h,z),r,c,fin,n)
def asset(key,x,z):
    global family,offset
    family=key;offset=(x,-z,0.)
asset('catamaran',0,0)
# Twin wave-piercing hulls, deadrise changes from the transom to the bow.
for k in [-1,1]:
    z=.25*k
    for j in [0,1]:
        rows=[]
        for x,w,keel in [(-1.185,.086,.063),(-.993,.132,.021),(-.16,.149,0),(.634,.132,.019),(.953,.084,.069),(1.235,.014,.154)]:
            high=.298+.047*(x/1.235)**4
            lo=keel if not j else .187
            hi=.187 if not j else high
            rows.append([(x,y,z+t*w) for y,t in [(lo,-.47 if not j else -.9),(lo,.47 if not j else .9),(hi,.9 if not j else 1),(hi,-.9 if not j else -1)]])
        stack('Waterline' if j else 'Keel',rows,white if j else teal,'p',True)
    pin('Fender',(-1.161,.262,z+k*.14),(.731,.262,z+k*.14),.018,ink)
case('Cross deck',-.096,.336,0,2.139,.068,.803,white)
stack('Raked pilot house',[section(-.102,.37,0,1.768,.69,.112),section(-.094,.625,0,1.485,.65,.092)],ink)
case('Cabin sill',-.068,.418,0,1.823,.104,.702,sea)
case('Sun visor',-.101,.629,0,1.638,.039,.717,white)
for k in [-1,1]:
    for j in range(7):pin('Window rebate',(-.792+j*.233,.419,.343*k),(-.729+j*.212,.624,.326*k),.009,white,'p',5)
    for j in range(3):pin('Port rail',(-1.153+j*.079,.341,.35*k),(-1.153+j*.079,.492,.35*k),.007,warm,'s',5)
    pin('Grab bar',(-1.161,.493,.35*k),(-.994,.493,.35*k),.008,grey)
    case('Raft',-.535,.682,.199*k,.456,.068,.117,peach)
stack('Upper bridge',[section(.281,.645,0,.592,.536),section(.25,.786,0,.519,.48)],0x295663)
case('Cap',.253,.792,0,.629,.039,.549,white)
disk('Antenna',.075,.805,0,.016,.19,grey)
case('Radar',.075,.989,0,.164,.032,.032,white)
asset('chair',0,2)
# Five-spoke cast base, side-return arms, curved wrap-over back.
disk('Hub',0,.079,0,.035,.346,ink,n=9)
for j in range(5):
    a=2*pi*j/5;x=.263*cos(a);z=.263*sin(a)
    pin('Spoke',(0,.132,0),(x,.063,z),.02,grey,'s',5)
    disk('Castor',x,0,z,.031,.065,ink,n=6)
stack('Cushion',[section(0,.377,.002,.401,.38,.105),section(0,.411,.014,.491,.485,.105),
 section(0,.458,.008,.459,.438,.105)],teal,'f',True)
rows=[]
for j in range(10):
    a=(j/9-.5)*1.872
    p=lambda r,h:(r*sin(a),h,.133-r*cos(a)-.071*(h-.44))
    rows.append([p(.331,.462),p(.386,.438),p(.417,.887),p(.407,.919),p(.352,.902)])
stack('Shell wrap',rows,0x314859,'f',True)
for k in [-1,1]:
    pin('Arm support',(.189*k,.398,-.153),(.239*k,.621,.001),.014,ink,'s',6)
    case('Arm cap',.243*k,.617,-.021,.055,.037,.237,umber,'o')
asset('rosette',2,0)
# Carousel with six closed sample bottles, lifting bridle and sensor capsule.
disk('Heel',0,0,0,.275,.043,ink)
disk('Lower rim',0,.042,0,.294,.033,grey)
disk('Top shield',0,.74,0,.292,.036,grey)
for j in range(6):
    a=j*pi/3;x=.195*cos(a);z=.195*sin(a)
    disk('Bottle',x,.094,z,.063,.594,white,'p',9)
    for h in [.071,.647]:disk('Seal',x,h,z,.071,.046,ink,n=9)
    disk('Latch',x,.689,z,.021,.058,peach,n=6)
    pin('Guard',(1.43*x,.061,1.43*z),(1.43*x,.763,1.43*z),.011,grey,'s',5)
    if not j%2:pin('Sling',(x,.768,z),(0,.99,0),.014,peach,'s',6)
disk('Logger',0,.082,0,.111,.677,red)
disk('Coupling',0,.981,0,.037,.056,ink)
asset('aerial',2,2)
disk('Footing',0,0,0,.186,.092,ink)
disk('Mast',0,.083,0,.031,.809,grey)
pin('Receiver',(-.343,.659,0),(.339,.659,0),.024,grey)
disk('Vane',0,.882,0,.057,.077,white)
for j in range(3):
    t=j*2*pi/3
    p=lambda r,h,l=0:(r*cos(t)+l*sin(t),h,r*sin(t)-l*cos(t))
    pin('Rotor',p(0,.921),p(.321,.921),.012,grey,'s',5)
    stack('Cup',[[p(.32+r*cos(i*pi/6),.924+r*sin(i*pi/6),l) for i in range(12)] for r,l in [(.027,-.065),(.063,-.039),(.078,.026),(.069,.031),(.052,-.021),(.021,-.043)]],peach,'s',True)
for j in range(5):disk('Fin',-.273,.681+.041*j,0,.086,.023,white,'p',9)
disk('Rain gauge',.289,.669,0,.072,.126,sea)
asset('transit',4,0)
for k in [-1,1]:disk('Axis',k*.117,.446,0,.027,.277,peach,n=9)
for j in range(3):
    a=2*pi*j/3
    pin('Tripod',(.266*cos(a),.012,.266*sin(a)),(0,.466,0),.023,warm,'o',6)
    disk('Toe',.266*cos(a),0,.266*sin(a),.027,.037,ink,n=6)
disk('Base',0,.434,0,.138,.066,ink)
pin('Telescope',(0,.628,-.164),(0,.628,.176),.106,peach,'p',14)
pin('Lens',(0,.628,.177),(0,.628,.206),.081,ink,'s',16)
pin('Glass',(0,.628,.206),(0,.628,.211),.057,0x33769c,'s',16)
case('Readout',0,.574,-.171,.249,.184,.047,teal)
asset('arc',6,0)
# The bridge artwork is suspended from a rail. Three independent folded
# surfaces have a tapered return and a closed, brushed aluminium edge.
for k in [-1,0,1]:
    rows=[]
    for j in range(65):
        t=j*pi/32;a=2*t+k*.937
        u=2.37*cos(t);v=1.044+.517*sin(2*t+k*.51)+.197*cos(3*t);w=.696*sin(t)+k*.246
        face=[]
        for r,h in [(-.105,-.017),(.105,-.017),(.105,.017),(-.105,.017)]:
            du=r*sin(a)+h*cos(a)
            face.append((u+du*cos(t),v+r*cos(a)-h*sin(a),w+du*sin(t)))
        rows.append(face)
    # Close each strip into a single toroidal solid.
    rings=rows[:-1];faces=[]
    for j in range(len(rings)):
        for i in range(4):
            a=4*j+i;b=4*j+(i+1)%4
            faces.append([a,b,(b+4)%256,(a+4)%256])
    part('Fold '+str(k),sum(rings,[]),faces,[warm,0x5aa7a9,0xc3d6e4][k+1],'s',True)
    for j in [2,19,35,51]:
        a=rows[j][1];pin('Tether',a,(a[0],2.16,a[2]),.008,warm,'s',5)
asset('china',4,2)
# Turning profile is closed around the foot ring. A separate inlay handles
# the very small gold edge without coplanar faces.
def revolve(name,x,y,z,profile,c,fin='p',n=24):
    rings=[[(x+r*cos(i*2*pi/n),y+h,z+r*sin(i*2*pi/n)) for i in range(n)] for r,h in profile]
    F=[]
    for j in range(len(rings)):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            F.append([a,b,(b+n)%(len(rings)*n),(a+n)%(len(rings)*n)])
    part(name,sum(rings,[]),F,c,fin,True)
revolve('Celadon',0,0,0,[(.046,0),(.052,0),(.055,.009),(.082,.064),(.082,.073),(.076,.073),(.07,.056),(.048,.017),(.001,.016),(.001,.009),(.045,.009)],0x8ebdb1)
revolve('Lip',0,0,0,[(.076,.071),(.083,.071),(.083,.075),(.076,.075)],warm,'s')
print('Blender',bpy.app.version_string,'mesh objects',len(collection.objects))
def export(to):
    objects=defaultdict(lambda:defaultdict(lambda:[{},[]]))
    for o in collection.objects:
        if not o.get('family'):continue
        m=o.data
        m.calc_loop_triangles()
        for t in m.loop_triangles:
            mat=m.materials[t.material_index]
            ids,idx=objects[o['family']][mat['finish'],mat['pig']]
            P=[];U=[]
            for j in t.loops:
                n=m.corner_normals[j].vector
                v=m.vertices[m.loops[j].vertex_index].co
                uv=m.uv_layers.active.data[j].uv
                assert n.length>.98 and all(math.isfinite(i) for i in [*v,*n,*uv])
                q=tuple(round(k*4096) for k in (v.x,v.z,-v.y))
                a=tuple(round(k*127) for k in (n.x,n.z,-n.y))
                data=(*q,*a)
                idx.append(ids.setdefault(data,len(ids)));P.append(Vector(q));U.append(uv.copy())
            assert (P[1]-P[0]).cross(P[2]-P[0]).length>.001, o.name
            assert abs((U[1]-U[0]).cross(U[2]-U[0]))>1e-12, o.name
    encode=lambda a:base64.b64encode(a).decode()
    bundle={}
    for name,sets in objects.items():
        bundle[name]=[[k,c,encode(b''.join(struct.pack('<hhhbbb',*v) for v in ids)),encode(struct.pack('<'+'H'*len(idx),*idx))] for (k,c),(ids,idx) in sets.items()]
        print(name,'vertices',sum(len(ids) for ids,idx in sets.values()),'triangles',sum(len(idx)//3 for ids,idx in sets.values()))
    js="""// Built with sails.py. Game-space dimensions are in metres.
const RiverOfficeArt104=(()=>{
 const data=__ART__;
 const cache=new Map();
 function read(name){
    if(cache.has(name))return cache.get(name);
    const mesh=data[name].map(([slot,col,p,ix])=>{
       const a=new DataView(islandBytes(p)),n=a.byteLength/9,P=new Float32Array(n*3),N=new Float32Array(n*3);
       for(let i=0;i<n;i++)for(let j=0;j<3;j++){
          P[3*i+j]=a.getInt16(i*9+j*2,true)/4096;N[3*i+j]=a.getInt8(i*9+j+6)/127
       }
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));
       g.setIndex(new T.BufferAttribute(new Uint16Array(islandBytes(ix)),1));return {slot,col,g}
    });cache.set(name,mesh);return mesh
 }
 function put(m,name,x,y,z,scale=1,a=0,accent=null){
    for(const {slot,col,g} of read(name))m.primitive(g,x,y,z,scale,scale,scale,accent!=null&&col===0x277277?accent:col,
       slot==='o'?R8.oak:slot==='s'?R8.brushed:slot==='f'?R8.wool:R8.plain,[0,a,0])
 }
 return {put,read,names:Object.keys(data)}
})();
"""
    to.write_text(js.replace('__ART__',json.dumps(bundle,separators=(',',':'))),encoding='utf8')
if __name__=='__main__':export(EXPORT)
