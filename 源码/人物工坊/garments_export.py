"""Render mesh evaluation for Blender curves, sewing surfaces and trims."""
import bpy
import numpy as np
from mathutils import Matrix
from mesh_source import ORIGIN, JOINTS, encode, from_blender

# Compact shading classes. Stored in a vertex attribute to share a single
# draw per skinned outfit or hairstyle, independent of the number of locks.
SURFACES=("surface","hair","ribbon","metal","pearl","flower","cotton","shirt","stripe","trim","thread","canvas","sole","lining","skin","strand")

def relative(o):
    root=o
    while root.parent:
        root=root.parent
    if root.type=='ARMATURE':
        return root.matrix_world.inverted_safe() @ o.matrix_world
    return o.matrix_world.copy()

def collect(objects):
    deps=bpy.context.evaluated_depsgraph_get()
    data=[]
    indices=[]
    count=0
    with_skin=any(o.type=='MESH' and len(o.vertex_groups)>0 for o in objects)
    # The dynamic rows must precede embroidery, which lives in another
    # collection and may otherwise precede the pleats after a reload.
    if objects and objects[0].get('cut')=='waist-red':
        objects=sorted(objects,key=lambda o:0 if o.get('pleat_rows') or len(o.data.vertices)==8*85 else 1)
        assert len(objects[0].data.vertices)==8*85
    for obj in objects:
        item=obj.evaluated_get(deps)
        g=item.to_mesh()
        if not g or not len(g.vertices):
            item.to_mesh_clear()
            continue
        try:
            g.calc_loop_triangles()
            n=len(g.vertices)
            mat=g.materials[0]
            kind=SURFACES.index(mat["surface"])
            raw=mat['island_rgb'].lstrip('#')
            rgb=[int(raw[i:i+2],16) for i in (0,2,4)]
            transform=relative(item)
            p=np.empty(n*3,np.float32)
            nrm=np.empty_like(p)
            g.vertices.foreach_get("co",p)
            g.vertices.foreach_get("normal",nrm)
            position=p.reshape(-1,3)@np.array(transform.to_3x3()).T+np.array(transform.to_translation())
            position=from_blender(position)
            normal=from_blender(nrm.reshape(-1,3)@np.array(transform.to_3x3().inverted_safe()))
            normal/=np.maximum(1e-12,np.linalg.norm(normal,axis=1))[:,None]
            tex=np.zeros((n,2))
            if g.uv_layers.active:
                layer=g.uv_layers.active.data
                for l in g.loops:
                    tex[l.vertex_index]=layer[l.index].uv
            if obj.get("profile_size"):
                steps=int(obj["profile_size"])
                vertex=np.arange(n)
                tex[:,0]=(vertex%steps)/steps
                tex[:,1]=np.floor(vertex/steps)/max(1,(n//steps)-1)
            skin=np.zeros((n,3))
            if with_skin:
                skin[:,0]=skin[:,1]=int(obj.get("bind",1))
                skin[:,2]=1.
                if obj.vertex_groups:
                    group={i:JOINTS.index(s.name) for i,s in enumerate(obj.vertex_groups) if s.name in JOINTS}
                    for v in g.vertices:
                        a=sorted(((w.weight,group[w.group]) for w in v.groups if w.group in group and w.weight>.0001),reverse=True)
                        if not a:
                            continue
                        assert len(a)<=2,(obj.name,a)
                        skin[v.index]=(a[0][1],a[-1][1],a[0][0])
            data.append((position,normal,np.tile([*rgb,kind],(n,1)),tex,skin))
            ix=np.empty(3*len(g.loop_triangles),np.int32)
            g.loop_triangles.foreach_get('vertices',ix)
            indices.append(ix+count);count+=n
        finally:
            item.to_mesh_clear()
    position,normal,paint,uv,skin=[np.concatenate(sets) for sets in zip(*data)]
    quantized=np.rint((position+ORIGIN)*29000)
    assert quantized.min()>=0 and quantized.max()<65536 and count<65536,(count,position.min(0),position.max(0))
    points=np.column_stack((quantized,np.clip(np.rint(uv*65535),0,65535)))
    color=np.column_stack((np.rint(normal*127+128),paint))
    if with_skin:
        color=np.column_stack((color,skin[:,0],skin[:,1],np.clip(np.rint(skin[:,2]*255),0,255)))
    print(' ',objects[0]['cut'],len(objects),'parts',count,'verts',sum(len(i)//3 for i in indices),'triangles',flush=True)
    return dict(skinned=with_skin,points=encode(points,'<u2'),shade=encode(color,'u1'),ix=encode(np.concatenate(indices),'<u2'))
