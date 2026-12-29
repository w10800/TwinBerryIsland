"""Export the saved 4.5 Blender file without rebuilding it. Inputs stay independently editable.
python -B drink_export.py [珀澜·雪沫与莓露.blend] [../pour103.js]
"""
from pathlib import Path
import sys,struct,hashlib,json,base64
import bpy
from mathutils import Vector
from math import hypot
ROOT=Path(__file__).resolve().parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'珀澜·雪沫与莓露.blend'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else ROOT/'pour103.js'
bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
bpy.context.view_layer.update()
graph=bpy.context.evaluated_depsgraph_get()
def color(v):
    return max(0,min(255,round(255*(12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055))))
mats=sorted((m for m in bpy.data.materials if m.users and '饮品表面' in m),key=lambda m:m.name)
palette=[]
for m in mats:
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    rgb=[color(v) for v in shader.inputs['Base Color'].default_value[:3]]
    palette.append([*rgb,m['饮品表面'],round(255*shader.inputs['Roughness'].default_value),round(255*shader.inputs['Metallic'].default_value)])
heights={'coffee':.173,'juice':.456347704}
radii={'coffee':.21,'juice':.146}
budgets={'coffee':2336,'juice':2408,'coffeeMid':850,'juiceMid':1000}
kinds={'coffee':['china','brew','spoon'],'juice':['fruit','glass']}
fmt=struct.Struct('<hHh7b2HB');assert fmt.size==18
def vector(v):return [v.x,v.z,-v.y]
def axis(v):return [round(127*f) for f in vector(v)]
summary={'blender':bpy.app.version_string,'input':src.name,'materials':dict(zip([m.name for m in mats],palette)),'models':{}}
bank={}
for root in sorted([o for o in scene.objects if 'sku' in o],key=lambda o:o.name):
    key=root['sku'];height=heights[key];name=key+('Mid' if root['mid'] else '')
    parts={k:[{},[],{},set()] for k in kinds[key]}
    peak=-1.;foot=1.;span=0
    for ob in sorted(root.children,key=lambda o:o.name):
        if ob.type!='MESH' or ob.hide_render:continue
        obj=ob.evaluated_get(graph)
        m=obj.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
        transform=root.matrix_world.inverted()@obj.matrix_world
        m.transform(transform)
        if transform.to_3x3().determinant()<0:m.flip_normals()
        m.update();m.calc_loop_triangles();m.calc_tangents(uvmap='饮品UV')
        ids=[mats.index(mat.original) for mat in m.materials]
        uv=m.uv_layers['饮品UV'].data
        for tri in m.loop_triangles:
            idx=ids[tri.material_index]
            batch=mats[idx]['饮品批次'];verts,ix,pieces,roles=parts[batch]
            roles.add(mats[idx]['饮品表面'])
            pieces[ob.name]=pieces.get(ob.name,0)+1
            records=[]
            for l in tri.loops:
                loop=m.loops[l];n=loop.normal;t=loop.tangent
                assert abs(n.length-1)<.001 and abs(t.length-1)<.001 and abs(t.dot(n))<.002,(ob.name,'bad basis',n,t)
                x,y,z=vector(m.vertices[loop.vertex_index].co)
                foot=min(foot,y);peak=max(peak,y);span=max(span,hypot(x,z))
                assert y>=-1e-6 and y<=height+.000002 and hypot(x,z)<=radii[key],(ob.name,x,y,z)
                uv16=[round(65535*c) for c in uv[l].uv]
                assert min(uv16)>=0 and max(uv16)<=65535,(ob.name,uv16)
                record=fmt.pack(round(x*1e5),round(y/height*65535),round(z*1e5),*axis(n),*axis(t),int(loop.bitangent_sign),*uv16,idx)
                records.append(record)
            a,b,c=[Vector(fmt.unpack(record)[:3]) for record in records]
            assert (b-a).cross(c-a).length>.001,(ob.name,'zero area')
            for rec in records:
                if rec not in verts:verts[rec]=len(verts)
                ix.append(verts[rec])
        obj.to_mesh_clear()
    assert abs(foot)<1e-6 and abs(peak-height)<.000002,(name,foot,peak,height)
    report={'foot':foot,'peak':peak,'radius':span,'triangles':0,'surfaces':{}}
    model={'height':height,'units':[]}
    for k,(verts,ix,pieces,roles) in parts.items():
        assert 1<len(verts)<65536 and len(ix)>0
        data=b''.join(verts)+struct.pack('<'+str(len(ix))+'H',*ix)
        model['units'].append([k,len(verts),len(ix),base64.b64encode(data).decode('ascii')])
        report['surfaces'][k]={'vertices':len(verts),'triangles':len(ix)//3,'slots':sorted(roles),'pieces':pieces,'sha256':hashlib.sha256(data).hexdigest()}
        report['triangles']+=len(ix)//3
    assert report['triangles']<=budgets[name],report
    summary['models'][name]=report;bank[name]=model
    print(name,report['triangles'],round(peak,8),round(span,8))
assert set(bank)==set(budgets)
fill=lambda a:json.dumps(a,separators=(',',':'),ensure_ascii=False)
template=ROOT/'pour103.template.js'
if template.exists():
    txt=template.read_text()
    assert txt.count('/*drinks*/{}')==1 and txt.count('/*glaze*/[]')==1
    txt=txt.replace('/*drinks*/{}',fill(bank)).replace('/*glaze*/[]',fill(palette))
    dst.write_text(txt)
    summary['sha256']=hashlib.sha256(dst.read_bytes()).hexdigest()
    summary['bytes']=dst.stat().st_size
    print(dst.name,summary['bytes'],summary['sha256'])
(ROOT/'geometry.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
