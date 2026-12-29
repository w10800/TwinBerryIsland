"""Bake the four nearby residents' actual silhouettes for the crowd batch."""
import bpy
import bmesh
from studio import *

def simplified(points, faces, count):
    data=bpy.data.meshes.new('低面数工作网格')
    data.from_pydata(to_blender(points).tolist(),[],faces.tolist())
    data.update()
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00015)
    bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.000001)
    bm.to_mesh(data)
    bm.free()
    temporary=bpy.data.objects.new('减面',data)
    bpy.context.scene.collection.objects.link(temporary)
    try:
        modifier(temporary,'街坊层级','DECIMATE',ratio=min(1.,count/len(data.polygons)),use_collapse_triangulate=True)
        deps=bpy.context.evaluated_depsgraph_get()
        evaluated=temporary.evaluated_get(deps)
        g=evaluated.to_mesh()
        g.calc_loop_triangles()
        p=coord_array(g.vertices)
        idx=np.empty(len(g.loop_triangles)*3,np.int32)
        g.loop_triangles.foreach_get('vertices',idx)
        evaluated.to_mesh_clear()
        return p,idx.reshape(-1,3)
    finally:
        bpy.data.objects.remove(temporary,do_unlink=True)
        bpy.data.meshes.remove(data)

def head(key,body,cast):
    # Re-use the high resolution fit, including differences in eye height,
    # profile and face paint. Collapse only the already separated head.
    p=coord_array(body.data.shape_keys.key_blocks[0].data)
    face=raw_mesh(cast['human'])[1]
    ix=face[(p[face,1]>1.422).all(axis=1)]
    ids,rev=np.unique(ix.ravel(),return_inverse=True)
    low,tris=simplified(p[ids],rev.reshape(-1,3),580)
    x,y,z=low.T
    ex,ey,ez=cast['eyes'][0]
    lip=LANDMARKS[key][0]
    shade=np.ones((len(x),3))*.99
    # Soft baked occlusion under the chin, lips, eyelids and hairline.
    front=smooth(.005,.017,z-ez)
    orbit=np.hypot((abs(x)-ex)/.015,(y-ey)/.0075)
    shade*=(.81+.19*smooth(1.454,1.556,y))[:,None]
    shade*=1-front[:,None]*np.outer(bell(orbit,1.),[.73,.81,.83])
    shade*=1-front[:,None]*np.outer(bell(abs(x)-ex,.018)*bell(y-ey-.014,.0044),[.737,.78,.81])
    shade*=1-front[:,None]*np.outer(bell(x,.021)*bell(y-lip,.006),[.37,.649,.64])
    shade*=1-front[:,None]*np.outer(bell(abs(x)-.04,.019)*bell(y-ey+.023,.02),[-.064,.078,.051])
    group=np.zeros((len(low),1))
    for part,n,kind in [('hairMesh',262,1),('iris0',54,2),('iris1',54,2)]:
        a,b,*_=raw_mesh(cast[part])
        a,b=simplified(a,b,n)
        tris=np.concatenate([tris,b+len(low)])
        low=np.concatenate([low,a])
        shade=np.concatenate([shade,np.ones((len(a),3))*(1.0 if kind==1 else .92)])
        group=np.concatenate([group,np.full((len(a),1),kind)])
    return {'v':encode(np.rint((low+ORIGIN)*29000),'<u2'),
            'c':encode(np.column_stack((np.rint(shade*192),group)),'u1'),'i':encode(tris,'<u2')}

def bake(objects):
    casts,_=source()
    return {o['model']:head(o['model'],o,casts[o['model']]) for o in list(objects)
            if o.get('part')=='human' and o['model'] not in ('red','blue')}
