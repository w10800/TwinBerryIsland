"""Reads Office104.blend, evaluates editable high forms, exports offline GLB and game data."""
from pathlib import Path
import bpy,os,math,struct,base64,json
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
root=Path(__file__).resolve().parent;os.chdir(root)
if not bpy.data.filepath:bpy.ops.wm.open_mainfile(filepath=str(root/'Office104.blend'))
scene=bpy.context.scene;scene.render.threads_mode='FIXED';scene.render.threads=1
def sets():return [c for c in bpy.data.collections if any(o.get('anchor104')for o in c.objects)]
def meshes(c):return [o for o in c.objects if o.type=='MESH']
def game(v):return V((v.x,v.z,-v.y))
def frame(o):return o.parent.matrix_world.inverted()@o.matrix_world
def oct8(n):
    a,b,c=n/(abs(n.x)+abs(n.y)+abs(n.z))
    if c<0:a,b=math.copysign(1-abs(b),a),math.copysign(1-abs(a),b)
    return round(127*a),round(127*b)
def configure(high):
    for c in sets():
        for o in meshes(c):
            for m in o.modifiers:
                if m.type=='SUBSURF':m.show_viewport=high;m.show_render=high
            if not high:o.modifiers.new('Game triangulation','TRIANGULATE')
    bpy.context.view_layer.update()
def source(c):
    verts=[];walls=[];hi={};dep=bpy.context.evaluated_depsgraph_get()
    for o in meshes(c):
        e=o.evaluated_get(dep);g=e.to_mesh();xf=frame(o)
        p=[game(xf@v.co)for v in g.vertices];faces=[list(q.vertices)for q in g.polygons]
        if any(m.type=='SUBSURF'for m in o.modifiers):hi[o.name]=BVHTree.FromPolygons(p,faces)
        walls.extend([[i+len(verts)for i in face]for face in faces]);verts.extend(p);e.to_mesh_clear()
    return BVHTree.FromPolygons(verts,walls),hi
def occlusion(tree,p,n):
    a=n.orthogonal().normalized();b=n.cross(a);s=0
    for k in range(10):
        t=k*2.39996;r=math.sqrt((k+.5)/10)
        q,N,i,d=tree.ray_cast(p+n*.0008,n*math.sqrt(1-r*r)+(a*math.cos(t)+b*math.sin(t))*r,.137)
        if d is not None:s+=(1-d/.137)**2
    return max(86,round(255-16.2*s))
def finish(m):
    if m.name not in names:
        names.append(m.name)
        f=m.node_tree.nodes.get('Principled BSDF').inputs
        colors.append([round(v,6)for v in [*f['Base Color'].default_value[:3],f['Roughness'].default_value,f['Metallic'].default_value]]+[int(m['grain'])])
    return names.index(m.name)
def convert(c):
    seen={};verts=bytearray();ix=[];occ={};projected=0
    tree,hi=trees[c.name];dep=bpy.context.evaluated_depsgraph_get()
    for o in meshes(c):
        eo=o.evaluated_get(dep);g=eo.to_mesh();g.calc_tangents();m=frame(o);normal=m.to_3x3().inverted().transposed()
        assert m.determinant()>0
        for face in g.polygons:
            assert len(face.vertices)==3
            mat=finish(g.materials[face.material_index]);pts=[]
            for i in face.loop_indices:
                l=g.loops[i];p=game(m@g.vertices[l.vertex_index].co)
                n=game(normal@l.normal).normalized();t=game(m.to_3x3()@l.tangent).normalized();uv=g.uv_layers.active.data[i].uv
                if o.name in hi:
                    q,N,f,d=hi[o.name].find_nearest(p,.019)
                    if N is not None and n.dot(N)>.51:n=n.lerp(N,.55).normalized()
                t=(t-n*t.dot(n)).normalized()
                if t.length<.99:t=n.orthogonal().normalized()
                assert n.length>.99 and all(math.isfinite(v)for v in [*p,*n,*t,*uv])
                pp=tuple(round(v*22000)for v in p);pts.append(V(pp))
                code=(pp,oct8(n),oct8(t),tuple(round(v*4096)for v in uv),mat+128*(l.bitangent_sign<0))
                if code not in seen:
                    if o.name in hi:projected+=1
                    if (pp,code[1])not in occ:occ[pp,code[1]]=occlusion(tree,p,n)
                    seen[code]=len(seen);verts.extend(struct.pack('<hhhbbbbhhBB',*pp,*code[1],*code[2],*code[3],code[4],occ[pp,code[1]]))
                ix.append(seen[code])
            assert (pts[1]-pts[0]).cross(pts[2]-pts[0]).length>.99,o.name
        eo.to_mesh_clear()
    assert len(seen)<65536
    package[c.name]=[len(seen),base64.b64encode(verts+struct.pack('<'+'H'*len(ix),*ix)).decode()]
    stats[c.name]=dict(vertices=len(seen),triangles=len(ix)//3,projected=projected)
package={};stats={};names=[];colors=[]
configure(True);trees={c.name:source(c)for c in sets()};configure(False)
for c in sets():convert(c)
package['finish']=colors
Path('stats.json').write_text(json.dumps(stats,indent=2))
out=root.parents[1]/'officeObjects104.js'
out.write_text(Path('object104.in').read_text().replace('/*STUDIO104*/null',json.dumps(package,separators=(',',':'))))
bpy.ops.export_scene.gltf(filepath=str(root/'Office104.glb'),export_format='GLB',export_apply=True,export_texcoords=True,export_normals=True,export_tangents=True,export_materials='EXPORT',export_extras=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_image_format='NONE')
print('Studio',stats)
