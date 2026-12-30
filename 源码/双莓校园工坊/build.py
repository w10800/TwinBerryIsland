"""Blender 4.5 / bpy. Regenerate the standalone offline Three.js kit.
Run on a fresh file. --blend also writes editable, unpacked studies beside this script.
"""
from pathlib import Path
import base64, json, math, struct, sys
from math import cos,sin,pi,sqrt
import bpy,bmesh
from mathutils import Vector
out=Path(__file__).resolve().parent
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
kit={}
for obj in list(scene.objects):
    bpy.data.objects.remove(obj,do_unlink=True)
# Dimensions in metres in runtime coordinates, converted to right-handed Z-up.
def start(name):
    global V,F,C,key
    V=[];F=[];C=[];key=name
def solid(points,faces,color):
    i=len(V)
    V.extend((x,-z,y) for x,y,z in points)
    F.extend(tuple(j+i for j in f) for f in faces)
    C.extend([color]*len(faces))
def sweep(rings,color):
    n=len(rings[0]); h=len(rings)
    faces=[tuple(reversed(range(n))),tuple(range((h-1)*n,h*n))]
    for i in range(h-1):
        for j in range(n):
            a=i*n+j; b=i*n+(j+1)%n
            faces.append((a,b,b+n,a+n))
    solid([v for r in rings for v in r],faces,color)
def rail(path,w,d,c):
    rings=[]
    for i,(x,y,z) in enumerate(path):
        a=path[max(0,i-1)];b=path[min(len(path)-1,i+1)]
        t=math.atan2(b[1]-a[1],b[0]-a[0])
        rings.append([(x-u*sin(t)*w/2,y+u*cos(t)*w/2,z+v*d/2) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]])
    sweep(rings,c)
def box(x,y,z,w,h,d,c):
    rail([(x-w*.5,y,z),(x+w*.5,y,z)],h,d,c)
def pipe(path,r,c,n=7):
    rings=[]
    axis=Vector((1,0,0))
    for i,v in enumerate(path):
        dr=(Vector(path[min(len(path)-1,i+1)])-Vector(path[max(0,i-1)])).normalized()
        if abs(axis.dot(dr))>.98: axis=Vector((0,1,0))
        b=dr.cross(axis).normalized();axis=b.cross(dr).normalized()
        rings.append([Vector(v)+r*(axis*cos(k*2*pi/n)+b*sin(k*2*pi/n)) for k in range(n)])
    sweep(rings,c)
def rounded(x,y,z,w,h,d,r,color):
    rings=[]
    for v,off in [(-h/2,.006),(-h/2+.006,0),(h/2-.006,0),(h/2,.006)]:
        p=[]
        for k in range(4):
            for j in range(4):
                a=(k+j/3)*pi/2
                p.append((x+(1 if k in (3,0) else -1)*(w/2-r)+(r-off)*cos(a),y+v,z+(1 if k<2 else -1)*(d/2-r)+(r-off)*sin(a)))
        rings.append(p)
    sweep(rings,color)
def mat(c):
    name='Enamel %06x'%c
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color=(*(pow(((c>>s)&255)/255,2.2) for s in (16,8,0)),1)
    return m
def end():
    me=bpy.data.meshes.new(key)
    me.from_pydata(V,[],F)
    colors=list(dict.fromkeys(C))
    for c in colors: me.materials.append(mat(c))
    for p,c in zip(me.polygons,C): p.material_index=colors.index(c)
    assert not me.validate(),key
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    assert all(e.is_manifold for e in bm.edges),key
    assert bm.calc_volume(signed=True)>0,key
    bm.to_mesh(me);bm.free()
    uv=me.uv_layers.new(name='Metres')
    scale=8 if key.startswith("desk") else 1
    me.update()
    for p in me.polygons:
        axis=max(range(3),key=lambda j:abs(p.normal[j]))
        for i in p.loop_indices:
            v=me.vertices[me.loops[i].vertex_index].co
            uv.data[i].uv=(scale*v[(axis+1)%3],scale*v[(axis+2)%3])
    ob=bpy.data.objects.new(key,me); scene.collection.objects.link(ob)
    ob.location=((len(kit)%3)*11,-(len(kit)//3)*16,0)
    me.calc_loop_triangles()
    indices=[]; dedup={};verts=bytearray()
    def y_up(v):return (v.x,v.z,-v.y)
    for t in me.loop_triangles:
        p=me.polygons[t.polygon_index]
        assert t.area>1e-10
        normal=[round(127*v) for v in y_up(p.normal)]
        for j in t.loops:
            v=y_up(me.vertices[me.loops[j].vertex_index].co)
            packed=struct.pack('<hhhbbbBhh',*[round(i*2000) for i in v],*normal,p.material_index,*[round(i*1024) for i in uv.data[j].uv])
            if packed not in dedup:
                dedup[packed]=len(dedup);verts.extend(packed)
            indices.append(dedup[packed])
    # Re-check the exact payload after position, normal and UV quantisation.
    for i in range(0,len(indices),3):
        t=[struct.unpack_from('<hhhbbbBhh',verts,indices[i+j]*14) for j in range(3)]
        a,b,c=[Vector(v[:3]) for v in t]
        n=(b-a).cross(c-a)
        assert n.length>0 and n.normalized().dot(Vector(t[0][3:6]).normalized())>.65,key
        (u,v),(p,q),(r,s)=[v[-2:] for v in t]
        assert (p-u)*(s-v)!=(q-v)*(r-u),key
    enc=lambda a:base64.b64encode(a).decode('ascii')
    kit[key]=[colors,enc(verts),enc(struct.pack('<%dH'%len(indices),*indices))]
    print(key,len(dedup),len(indices)//3)
# 4 m cast terra-cotta arch. Two deep reveals, separate voussoirs, stepped plinth.
start('arcade')
lime=0xffebcc;clay=0xd68861;rasp=0xab5640;metal=0x395257;gold=0xe0af64;oak=0xc38951
def arch(t,rx=1.78,ry=1.19,z=0):return (rx*cos(t),2.43+ry*sin(t),z)
for s in [-1,1]:
    box(1.89*s,1.215,0,.22,2.43,.51,clay)
    for y,w,h,d,c in [(.19,.29,.38,.62,rasp),(.415,.27,.07,.595,lime),(2.37,.29,.12,.62,lime),(2.28,.265,.06,.58,rasp)]:
        box((2-w/2)*s,y,0,w,h,d,c)
    for j in range(3):box(s*(1.812+.07*j),1.35,.262,.023,1.76,.024,0xe69b71)
for j in range(24):
    a=j*pi/24;b=(j+1)*pi/24
    sweep([[arch(t,1.78,1.19,-.24),arch(t,1.986,1.425,-.24),arch(t,1.986,1.425,.25),arch(t,1.78,1.19,.25)] for t in (a,b)],(clay,0xdc926c,0xd78c65)[j%3])
    sweep([[arch(t,1.986,1.425,-.19),(1.986*cos(t),4.02,-.19),(1.986*cos(t),4.02,.16),arch(t,1.986,1.425,.16)] for t in (a,b)],rasp)
rail([arch(t*pi/24,1.75,1.17,.154) for t in range(25)],.069,.29,lime)
rail([arch(t*pi/24,1.99,1.44,.255) for t in range(25)],.04,.053,lime)
box(0,3.76,.29,.19,.39,.17,lime)
box(0,4.08,0,4,.16,.74,lime)
end()
# Independent profiles at street distance, no decimator damage to reveals.
start('arcLow')
for s in [-1,1]:
    box(s*1.89,1.215,0,.22,2.43,.48,clay)
rail([arch(t*pi/10,1.884,1.34,.095) for t in range(11)],.252,.434,clay)
box(0,3.982,0,4,.283,.584,lime)
end()
for name,w,d,r,c,sw in [('swellLow',8,13.9,1.28,0x397b7d,.55),('copperLow',8,4.5,.82,0x9a4737,.15)]:
    start(name)
    def low(u,v,k):
        return (w*u/2,r*(.5+.5*cos(pi*u))+.42*sw*v+.33*sw+k,d*v/2)
    sweep([[low(j/5-1,v,k) for v,k in [(-1,0),(1,0),(1,-.189),(-1,-.189)]] for j in range(11)],c)
    for v in [-1,1]:
        rail([low(j/5-1,v,-.145) for j in range(11)],.135,.179,oak)
    end()
# The eaves are doubly curved. Standing seams are separate solids.
def canopy(name,w,d,rise,c,sub,sw):
    start(name)
    def pos(u,v,h):
        sag=rise*(.5+.5*cos(pi*u))*(1-.11*v*v)
        return (w*u/2,sag+sw*(.42*v+.66*v*v+.26*sin(pi*u)*v)+h,d*v/2)
    for k in range(16):
        u=k/8-1
        for l in range(4):
            v=l*.5-1
            sweep([[pos(t,v,0),pos(t,v+.5,0),pos(t,v+.5,-.167),pos(t,v,-.167)] for t in [u,u+1/8]],c if k%3 else sub)
        pipe([pos(u,l*.5-1,.013) for l in range(5)],.024,metal,5)
    for sign in (-1,1):
        for h,r,col in [(-.118,.082,oak),(-.048,.054,lime),(-.219,.029,gold)]:
            rail([pos(i/8-1,sign,h) for i in range(17)],r*2,.146,col)
    end()
canopy('swell',8,13.9,1.28,0x397b7d,0x458886,.55)
canopy('copper',8,4.5,.82,0x9a4737,0xb65339,.15)
# Forked laminated glulam supports in the court.
start('fork')
for s in (-1,1):
    for z in [-.13,.13]:
        rail([(s*(.084+1.715*(j/10)**4),.14+3.91*j/10,z) for j in range(11)],.146,.164,oak if s<0 else 0xd9a36c)
for y in [.42,2,2.42,2.82]:
    box(0,y,0,.27,.093,.48,metal)
    pipe([(0,y,-.26),(0,y,.26)],.035,gold)
rounded(0,.134,0,.56,.268,.69,.09,0x727068)
end()
# A stepped clock lantern, hinged ribs and a circular gold bezel.
start('lantern')
box(0,1.42,0,4.76,2.84,2.62,rasp)
for s in (-1,1):
    for x in (1.88,2.18): box(x*s,1.39,1.36,.142,2.78,.182,clay)
    for z in (-1.22,1.22):box(s*2.36,1.58,z,.24,3.16,.24,lime)
for h,w,d,col in [(.1,5.1,3.1,lime),(2.73,5.02,3,lime),(2.93,5.33,3.22,metal)]:
    box(0,h,0,w,.202,d,col)
sweep([[(x*w,y,z*d) for x,z in [(-1,-1),(1,-1),(1,1),(-1,1)]] for y,w,d in [(3,2.66,1.6),(3.146,2.54,1.48),(3.85,.43,.32),(4.04,.3,.22)]],0x386260)
pipe([(0,4,0),(0,4.63,0)],.061,gold,10)
for r,z,c in [(1.32,1.347,metal),(1.26,1.422,gold),(1.17,1.51,lime)]:
    pipe([(0,1.42,z-.05),(0,1.42,z+.05)],r,c,40)
for k in range(12):
    a=k*pi/6
    rail([(t*sin(a),1.42+t*cos(a),1.571) for t in [.91,1.103]],.055,.03,metal)
rail([(0,1.42,1.59),(-.62,1.73,1.59)],.089,.03,metal)
rail([(0,1.42,1.63),(.715,1.969,1.63)],.057,.03,rasp)
pipe([(0,1.42,1.65),(0,1.42,1.72)],.094,gold,12)
end()
# Bent tube frames, rolled seat lip, curved ply back and open exercise book.
def student_desk(name,desk,seat,c):
    start(name)
    # Never vertically scale the shell. Keep 54 mm desktop, 44 mm seat and tube gauges.
    u=desk-.754
    v=seat-.443
    rounded(0,.727+u,-.19,.895,.054,.56,.059,0xe7b47b)
    box(0,.576+u,-.2,.77,.036,.39,0x648385)
    for s in (-1,1):
        x=.348*s
        pipe([(x,.704+u,-.287),(x,.064,-.31),(x,.032,-.284),(x,.032,.018),(x,.056,.045),(x,.705+u,-.017)],.021,metal)
        for z in (-.238,-.025):
            box(x,.012,z,.063,.024,.09,metal)
        x=.191*s
        pipe([(x,.417+v,.215),(x,.037,.182),(x,.02,.21),(x,.02,.55),(x,.045,.585),(x,.718+v,.623)],.019,metal)
        for z in (.244,.517):
            box(x,.01,z,.057,.02,.068,metal)
    rounded(0,.421+v,.374,.494,.044,.438,.082,0xc7894b)
    sweep([[(x,h+v,.602-.81*x*x+t+h*.074) for h,t in [(.542,0),(.818,0),(.818,.03),(.542,.03)]] for x in [-.244,-.178,-.09,0,.09,.178,.244]],c)
    for s in [-1,1]:
        rail([(0,.762+u,-.163),(s*.147,.774+u,-.163)],.014,.218,lime)
    pipe([(.197,.764+u,-.244),(.257,.764+u,-.042)],.009,rasp,5)
    assert min(z for x,y,z in V)>=-.0001
    end()
student_desk('desk2',.520,.300,0xe19855)
student_desk('desk3',.580,.340,0x55998b)
student_desk('desk4',.640,.380,0x5486a3)
# Embed the supervisor's chair bag exactly once. No extra runtime script tag.
bag_script=(out/'书包/成品/schoolBag104.js').read_text(encoding='utf-8')
payload=bag_script.split('Object.assign(SchoolKit104,',1)[1].rsplit(');',1)[0]
bags=json.loads(payload)
assert list(bags)==['Bag104'] and 'Bag104' not in kit
kit.update(bags)
(out.parent/'schoolKit104.js').write_text('// Generated by 双莓校园工坊/build.py. 14 bytes per vertex, 16-bit indices.\nconst SchoolKit104='+json.dumps(kit,separators=(',',':'))+';\n',encoding='utf-8')
if '--blend' in sys.argv:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'study.blend'),compress=True)
