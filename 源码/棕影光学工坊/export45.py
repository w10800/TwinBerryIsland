"""Bake a Blender master in a clean process. Source quads and modifiers are never overwritten."""
import bpy
from pathlib import Path
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
import struct,math,os,json,base64
home=Path(__file__).resolve().parent;os.chdir(home)
if not bpy.data.filepath:bpy.ops.wm.open_mainfile(filepath=str(home/'Palm45.blend'))
scene=bpy.context.scene;scene.render.threads_mode='FIXED';scene.render.threads=1
def batches():return [c for c in bpy.data.collections if any(o.get('collection45') for o in c.objects)]
def parts(c):return [o for o in c.objects if o.type=='MESH']
def to_game(p):return V((p.x,p.z,-p.y))
def local(o):return o.parent.matrix_world.inverted()@o.matrix_world
def octet(n):
    x,y,z=n/(abs(n.x)+abs(n.y)+abs(n.z))
    if z<0:x,y=math.copysign(1-abs(y),x),math.copysign(1-abs(x),y)
    return round(x*127),round(y*127)
def configure(hi):
    for c in batches():
        for o in parts(c):
            for mod in o.modifiers:
                if mod.type=='SUBSURF':mod.show_viewport=hi;mod.show_render=hi
            if not hi:o.modifiers.new('Temporary triangle export','TRIANGULATE')
    bpy.context.view_layer.update()
def bake(c):
    ps=[];tri=[];hi={};d=bpy.context.evaluated_depsgraph_get()
    for o in parts(c):
        obj=o.evaluated_get(d);g=obj.to_mesh();xf=local(o)
        v=[to_game(xf@p.co) for p in g.vertices];f=[list(p.vertices) for p in g.polygons]
        if any(m.type=='SUBSURF' for m in o.modifiers):hi[o.name]=BVHTree.FromPolygons(v,f)
        tri.extend([[k+len(ps) for k in a] for a in f]);ps.extend(v);obj.to_mesh_clear()
    return BVHTree.FromPolygons(ps,tri),hi
def shade(tree,p,n):
    a=n.orthogonal().normalized();b=n.cross(a)
    total=0.
    for k in range(10):
        t=k*2.39996;r=math.sqrt((k+.5)/10)
        q,N,i,d=tree.ray_cast(p+n*.00068,n*math.sqrt(1-r*r)+(a*math.cos(t)+b*math.sin(t))*r,.091)
        if d is not None:total+=(1-d/.091)**2
    return max(97,round(255-15.1*total))
def convert(c):
    tree,hi=trees[c.name]
    verts=bytearray();indices=[];seen={};vmin=[1e3]*3;vmax=[-1e3]*3
    dropped=0;projected=0;ao={};dep=bpy.context.evaluated_depsgraph_get()
    fineOnly={'Knurl','Strap pin','Index','Warm air return','Depth mark','Focus scallop','Heat fin','Return','Indicator','Coating reflection','Finial','Mullion','Eyecup'}
    def small(o):return o.name.split(' | ')[-1].split('.')[0] in fineOnly
    core=0
    for o in sorted(parts(c),key=small):
        if small(o) and not core:core=len(indices)
        eo=o.evaluated_get(dep);g=eo.to_mesh();xf=local(o);nt=xf.to_3x3().inverted().transposed()
        assert xf.determinant()>0
        g.calc_tangents()
        for poly in g.polygons:
            assert len(poly.vertices)==3
            material=g.materials[poly.material_index];shadeid=add_color(material)
            face=[];pface=[]
            for j in poly.loop_indices:
                a=g.loops[j];p=to_game(xf@g.vertices[a.vertex_index].co)
                n=to_game(nt@a.normal).normalized();t=to_game(xf.to_3x3()@a.tangent).normalized()
                uv=g.uv_layers.active.data[j].uv
                if o.name in hi:
                    q,N,f,dist=hi[o.name].find_nearest(p,.026)
                    if N is not None and n.dot(N)>.7:n=n.lerp(N,.54).normalized()
                t=(t-n*t.dot(n)).normalized()
                if t.length<.99:t=n.orthogonal().normalized()
                assert n.length>.99 and all(math.isfinite(v)for v in [*p,*n,*t,*uv])
                pp=tuple(round(v*22400)for v in p)
                assert max(map(abs,pp))<32768,(o.name,pp)
                uvq=tuple(round(v*4096)for v in uv)
                k=(pp,octet(n),octet(t),uvq,shadeid+128*(a.bitangent_sign<0))
                if k not in seen:
                    if o.name in hi:projected+=1
                    sample=(pp,k[1])
                    if sample not in ao:ao[sample]=shade(tree,p,n)
                    seen[k]=len(seen)
                    verts.extend(struct.pack('<hhhbbbbhhBB',*pp,*k[1],*k[2],*uvq,k[4],ao[sample]))
                    for s in range(3):vmin[s]=min(vmin[s],p[s]);vmax[s]=max(vmax[s],p[s])
                face.append(seen[k]);pface.append(V(pp))
            if (pface[1]-pface[0]).cross(pface[2]-pface[0]).length<1:dropped+=1
            else:indices.extend(face)
        eo.to_mesh_clear()
    assert len(seen)<65536
    payload=base64.b64encode(verts+struct.pack('<'+'H'*len(indices),*indices)).decode()
    pack[c.name]=[len(seen),payload,core or len(indices)]
    stats[c.name]=dict(vertices=len(seen),triangles=len(indices)//3,coarse=(core or len(indices))//3,collapsed=dropped,projected=projected,lo=vmin,hi=vmax)
def add_color(m):
    if m.name not in names:
        names.append(m.name)
        bs=m.node_tree.nodes.get('Principled BSDF').inputs
        colors.append([round(v,5) for v in [*bs['Base Color'].default_value[:3],bs['Roughness'].default_value,bs['Metallic'].default_value]]+[int(m['style45'])])
    return names.index(m.name)
pack={};stats={};colors=[];names=[]
configure(True);trees={c.name:bake(c)for c in batches()}
configure(False)
for c in batches():convert(c)
pack['colors']=colors;pack['names']=names
out=home/'work'
out.mkdir(exist_ok=True)
(out/'assets45.txt').write_text(json.dumps(pack,separators=(',',':')))
(out/'geometry45.json').write_text(json.dumps(stats,indent=2))
bpy.ops.export_scene.gltf(filepath=str(out/'Palm45.glb'),export_format='GLB',export_apply=True,export_texcoords=True,export_normals=True,export_tangents=True,export_materials='EXPORT',export_extras=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_image_format='NONE')
print('PALM',[(k,d['triangles'],d['collapsed'])for k,d in stats.items()])
