"""Extract the evaluated shopfronts and their packed PNG channels."""
import base64, json, struct
from pathlib import Path
from collections import defaultdict
import bpy
from mathutils import Vector

def xyz(p): return (p[0],p[2],-p[1])
labels=['01 岸屿咖啡','02 山风烘焙','03 潮生花室']
finishes={
 'oak':(.44,.0,0.86),'satin':(.28,.7,0.34),'weave':(.76,0,0.36),
 'limestone':(.6,0,0.93),'light':(.31,0,.6),'glass':(.19,.0,1.)}

def from_blend():
    sc=bpy.context.scene;sc.render.threads_mode='FIXED';sc.render.threads=1
    graph=bpy.context.evaluated_depsgraph_get()
    groups={};stats=defaultdict(int); slots=[{} for i in labels];anchors=[]
    for obj in sc.objects:
        if obj.get('origin'):
            anchors.append(obj);continue
        if 'slot' in obj:
            root=obj.parent
            if root['level']==0:slots[root['shop']][obj['slot']]=[round(f,6) for f in xyz(obj.location)]
            continue
        if 'business' not in obj or obj.type not in ('MESH','CURVE'):continue
        root=obj.parent
        while root.parent:root=root.parent
        shop,lod,part=obj['business'],obj['lod'],obj['part']
        seen=obj.evaluated_get(graph)
        g=seen.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
        M=root.matrix_world.inverted() @ seen.matrix_world
        A=M.to_3x3().inverted().transposed()
        g.calc_loop_triangles()
        uv=g.uv_layers.active.data if g.uv_layers.active else None
        P=[M @ v.co for v in g.vertices]
        normals=[(A @ p.vector).normalized() for p in g.corner_normals]
        for tri in g.loop_triangles:
            mat=g.materials[tri.material_index]
            k=mat['finish'];tint=int(mat['tint'])
            key=(shop,lod,part,k)
            if key not in groups:groups[key]=([],[],{})
            verts,ind,lookup=groups[key]
            corners=list(tri.loops)
            if M.to_3x3().determinant()<0:corners.reverse()
            pts=[P[g.loops[j].vertex_index] for j in corners]
            nrm=[normals[j] for j in corners]
            e1,e2=pts[1]-pts[0],pts[2]-pts[0]
            face=e1.cross(e2)
            if face.length<1.e-10:
                stats['discarded source slivers']+=1;continue
            coords=[Vector(uv[j].uv) for j in corners] if uv else None
            def deriv():
                a,b=coords[1]-coords[0],coords[2]-coords[0]
                return a,b,a.x*b.y-b.x*a.y
            if not coords or abs(deriv()[2])<.0000001 or obj.type=='CURVE':
                d=max(range(3),key=lambda i:abs(face[i]))
                a,b=[(1,2),(0,2),(0,1)][d]
                coords=[Vector((p[a],p[b]))/finishes[k][2] for p in pts]
            d1,d2,D=deriv()
            if abs(D)<1e-12:raise ValueError('UV collapse in '+obj.name)
            tangent=(e1*d2.y-e2*d1.y)/D
            bitangent=(e2*d1.x-e1*d2.x)/D
            for p,n,uv1 in zip(pts,nrm,coords):
                if n.length<.8:n=face.normalized()
                t=tangent-n*tangent.dot(n)
                if t.length<1e-7:t=n.orthogonal()
                t.normalize()
                sign=1 if n.cross(t).dot(bitangent)>=0 else -1
                val=(tuple(xyz(p)),tuple(xyz(n)),(*xyz(t),sign),tuple(uv1),tint)
                idx=tuple(round(u,6) for u in val[0])+tuple(round(u*127)for u in val[1]+val[2])+tuple(round(u,5)for u in uv1)+(tint,)
                if idx not in lookup:
                    lookup[idx]=len(verts);verts.append(val)
                ind.append(lookup[idx])
        seen.to_mesh_clear()
    assert len(anchors)==6
    return groups,[[r[j] for j in range(3)] for r in slots],dict(stats)

def flatten(A):return [f for p in A for f in p]
def pack(fmt,vals):return struct.pack('<'+str(len(vals))+fmt,*vals)
def b64(a):return base64.b64encode(a).decode('ascii')
def extrema(rows):
    cols=list(zip(*rows))
    return [min(c) for c in cols],[max(c) for c in cols]
def quant(rows):
    lo,hi=extrema(rows)
    delta=[(b-a)/65535 or .000001 for a,b in zip(lo,hi)]
    codes=[tuple(round((v-l)/d) for v,l,d in zip(row,lo,delta)) for row in rows]
    return lo,delta,codes
def assets(groups,slots,stats):
    maps={}
    for kind in finishes:
        if kind in ('light','glass'):continue
        maps[kind]=[]
        for channel in ('base','normal'):
            name=f'{kind}-{channel}.png'
            image=bpy.data.images[name]
            assert image.packed_file, f'请将 {name} 打包进 Blender 工程'
            maps[kind].append(b64(image.packed_file.data))
    records=[];raw=bytearray()
    for (shop,lod,part,k),(verts,ids,lookup) in sorted(groups.items()):
        pos,nr,ta,uv,tint=zip(*verts)
        assert len(pos)<65535
        lo,step,px=quant(pos);uvLo,uvStep,tx=quant(uv)
        # Per-batch bounding box removes world-coordinate precision loss.
        xyzb=pack('H',flatten(px))
        normal=pack('b',[round(v*127)for v in flatten(nr)])
        rgba=bytes([c>>j&255 for c in tint for j in [16,8,0]])
        data=xyzb+normal+rgba
        if not lod:
            data+=pack('H',flatten(tx))+pack('b',[round(v*127)for v in flatten(ta)])
        data+=pack('H',ids)
        records.append([shop,lod,part,k,len(pos),len(ids),lo,step,uvLo,uvStep,len(raw)])
        raw+=data
    payload={'records':records,'slots':slots,'textures':maps,'raw':b64(raw)}
    Path('payload.json').write_text(json.dumps(payload,separators=(',',':')))
    print(len(records),'batches,',len(raw),'bytes',stats)

source=Path(__file__).with_name('岚湾里 · 三间小铺.blend')
bpy.ops.wm.open_mainfile(filepath=str(source),load_ui=False,use_scripts=False)
assets(*from_blend())
