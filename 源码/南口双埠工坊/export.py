"""Re-open the editable Blender scene. Bake short-range occlusion on the actual
corner normals before seam-aware vertex welding. The bytes are independent of
Blender object iteration order. No GPU, internet or all-island renderer needed.
"""
import bpy, struct, base64, json, math, time
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin,cos,sqrt
bpy.ops.wm.open_mainfile(filepath=str(Path.cwd()/'南口双埠·造船与软装.blend'))
bpy.context.scene.render.threads=1
deps=bpy.context.evaluated_depsgraph_get()
tone=[];palette=[];packed={}
def palette_index(m):
    if m.name not in tone:
        tone.append(m.name)
        palette.append([*[max(0,min(255,round(c*255)))for c in m.diffuse_color[:3]],round(255*m.roughness),round(255*m.metallic),int(m['weave'])])
    return tone.index(m.name)
def oct8(n):
    x,y,z=n/(abs(n.x)+abs(n.y)+abs(n.z))
    if z<0:x,y=(1-abs(y))*(1 if x>=0 else -1),(1-abs(x))*(1 if y>=0 else -1)
    return round(127*x),round(127*y)
def game(v):return Vector((v.x,v.z,-v.y))
samples=18
rays=[]
for j in range(samples):
    phi=j*2.399963;u=(j+.5)/samples
    rays.append((math.sqrt(u)*math.cos(phi),math.sqrt(u)*math.sin(phi),math.sqrt(1-u)))
for root in sorted([o for o in bpy.context.scene.objects if o.get('unit')],key=lambda q:q.name):
    name=root['unit']+('L' if root['tier']=='mid' else '')
    points=[];tri=[];ln=[]
    for ob in sorted(root.children_recursive,key=lambda x:x.name):
        if ob.type!='MESH' or ob.hide_render:continue
        o=ob.evaluated_get(deps);g=o.to_mesh();M=root.matrix_world.inverted_safe()@o.matrix_world;N=M.to_3x3().inverted_safe().transposed()
        g.calc_loop_triangles()
        t=len(points);points.extend([game(M@v.co)for v in g.vertices]);normals=g.corner_normals;uvs=g.uv_layers.active.data
        for x in g.loop_triangles:
            if x.area<1e-11:continue
            tri.append([i+t for i in x.vertices])
            m=palette_index(g.materials[x.material_index])
            ln.extend([(g.loops[j].vertex_index+t,game(N@normals[j].vector).normalized(),tuple(uvs[j].uv),m)for j in x.loops])
        o.to_mesh_clear()
    bvh=BVHTree.FromPolygons(points,tri,all_triangles=True)
    near=.136 if name.startswith(('wing','cushion','pillow')) else .069
    def ao(p,n):
        v=n.orthogonal().normalized();u=n.cross(v)
        start=p+n*.00076
        occ=0.
        for dx,dy,dz in rays:
            d=bvh.ray_cast(start,dx*u+dy*v+dz*n,near)[3]
            if d is not None:occ+=max(0,1-d/near)**1.32
        return round(255*max(.29,1-.687*occ/samples))
    vertex={};index=[];vtx=bytearray();ix=bytearray();last=0
    for i,n,uv,m in ln:
        p=points[i];key=struct.pack('<hhhbbhhB',*[round(q*18000)for q in p],*oct8(n),*[round(q*4096)for q in uv],m)
        if key not in vertex:
            vertex[key]=len(vertex)
            vtx.extend(key);vtx.append(ao(p,n))
        index.append(vertex[key])
    # Blender bevel corners can be thinner than the quantisation step. Omit them.
    for k in range(0,len(index),3):
        abc=index[k:k+3]
        if len(set(vtx[i*14:i*14+6].hex()for i in abc))<3:continue
        for i in abc:
            d=i-last;last=i;v=abs(d)*2-int(d<0)
            while v>=128:ix.append(128|(v&127));v>>=7
            ix.append(v)
    print(name,len(vertex),'vertices',len(index)//3,'triangles',len(vtx)+len(ix),'bytes')
    packed[name]=[len(vertex),base64.b64encode(vtx+ix).decode()]
    time.sleep(.06)
(Path.cwd()/'loft.json').write_text(json.dumps(dict(names=tone,mat=palette,mesh=packed),ensure_ascii=False,separators=(',',':')))
