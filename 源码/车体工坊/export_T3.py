"""Re-export the editable 4.5 LTS T3 to one offline script with three levels.
No renderer or external files. Flags --check and --raw support offline QA.
"""
from pathlib import Path
import base64,json,struct,sys,hashlib,math,re,os
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
if not bpy.app.background:raise RuntimeError('Use an independent background session.')
HERE=Path(__file__).resolve().parent
scene_file=HERE/'榕岸电车 · T3.blend'
bpy.ops.wm.open_mainfile(filepath=str(scene_file),load_ui=False,use_scripts=False)
bpy.context.scene.render.threads_mode='FIXED';bpy.context.scene.render.threads=1
deps=bpy.context.evaluated_depsgraph_get()
def xyz(v):return Vector((v.x,v.z,-v.y))
palette=[];materials={}
def material(m):
    if m in materials:return materials[m]
    node=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    v=node.inputs['Base Color'].default_value
    rgb=sum(round(255*max(0,min(v[i],1))**(1/2.2))<<(16-8*i) for i in range(3))
    item=[rgb,round(max(0,min(1,node.inputs['Roughness'].default_value))*255),round(max(0,min(1,node.inputs['Metallic'].default_value))*255),m['channel']]
    if item not in palette:palette.append(item)
    materials[m]=palette.index(item);return materials[m]
def extract(c,key):
    origin=next(o for o in c.objects if o.get('wheelOrigin' if key in ['wheel','tread'] else 'origin'))
    idx=[];unique={};positions=[];normals=[];mid=[];rows=[]
    for obj in sorted(c.objects,key=lambda o:o.name):
        if obj.get('package')!=key or obj.type!='MESH' or obj.hide_render:continue
        d=obj.evaluated_get(deps);mesh=d.to_mesh();mesh.calc_loop_triangles()
        xfm=origin.matrix_world.inverted()@d.matrix_world
        nrm=xfm.to_3x3().inverted().transposed()
        begin=len(idx)//3;corners=mesh.corner_normals
        for tri in mesh.loop_triangles:
            ids=[]
            m=material(mesh.materials[tri.material_index])
            for lid in tri.loops:
                p=xyz(xfm@mesh.vertices[mesh.loops[lid].vertex_index].co)
                n=xyz(nrm@corners[lid].vector).normalized()
                pk=tuple(round(v*10000) for v in p);nk=tuple(round(v*127) for v in n)
                tag=(pk,nk,m)
                if tag not in unique:
                    unique[tag]=len(unique);positions.append(p);normals.append(n);mid.append(m)
                ids.append(unique[tag])
            a,b,z=[positions[j] for j in ids]
            if (b-a).cross(z-a).length<.00000002:raise ValueError(obj.name+' degenerate')
            idx.extend(ids)
        d.to_mesh_clear()
        rows.append([obj.name,begin,len(idx)//3])
    assert max(idx)<65536
    # Nine deterministic cosine-weighted samples. Geometry is queried only
    # among peers in the same LOD; the wheels rotate outside the body bake.
    occ=[]
    if key!='glass':
        bvh=BVHTree.FromPolygons(positions,[idx[i:i+3] for i in range(0,len(idx),3)],all_triangles=True)
        rays=[]
        for k in range(9):
            u=(k+.5)/9;theta=k*2.39996
            rays.append((math.cos(theta)*math.sqrt(u),math.sin(theta)*math.sqrt(u),math.sqrt(1-u)))
        for p,n in zip(positions,normals):
            u=n.cross(Vector((0,1,0)) if abs(n.y)<.93 else Vector((1,0,0))).normalized();w=n.cross(u)
            q=p+n*.0025;reach=.275 if key=='body' else .118
            total=0
            for a,b,s in rays:
                hit=bvh.ray_cast(q,u*a+w*b+n*s,reach)
                if hit[3] is not None:total+=1-hit[3]/reach
            occ.append(round(255*(1-.65*total/len(rays))))
    else:occ=[255]*len(positions)
    records=bytearray()
    for i,(p,n,m) in enumerate(unique):records.extend(struct.pack('<3h3bBB',*p,*n,m,occ[i]))
    if len(records)%2:records.append(0)
    records.extend(struct.pack('<%dH'%len(idx),*idx))
    ident=hashlib.sha256(records).hexdigest()
    print(c['tier'],key,len(rows),'parts',len(unique),'vertices',len(idx)//3,'triangles',len(records),'bytes',ident[:12])
    return [len(unique),base64.b64encode(records).decode('ascii')],dict(sha256=ident,parts=rows,vertices=len(unique),tris=len(idx)//3)
lod={};book={}
for doc in sorted(bpy.data.collections,key=lambda c:c.name):
    if not doc.get('tier'):continue
    name=doc['tier'];lod[name]={};book[name]={}
    for key in ['body','wheel','tread','glass']:lod[name][key],book[name][key]=extract(doc,key)
payload=json.dumps(dict(palette=palette,**lod),separators=(',',':'))
summary=HERE/'assembly.json'
index=json.dumps(book,ensure_ascii=False,indent=1)+'\n'
if '--raw' in sys.argv:
    (HERE/'work').mkdir(exist_ok=True)
    (HERE/'work/pack.json').write_text(payload)
    summary.write_text(index)
else:
    script=HERE.parent/'shuttle10.js'
    s=script.read_text()
    s,n=re.subn(r'(const stock46=/\* T3 \*/ ).*?;\n',lambda match:match[1]+payload+';\n',s)
    if n!=1:raise ValueError('Expected one T3 marker')
    if '--check' in sys.argv:
        assert s==script.read_text()
        assert index==summary.read_text()
    else:
        summary.write_text(index);script.write_text(s)
