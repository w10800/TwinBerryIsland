"""Export the saved 4.5 Blender file without rebuilding it. Inputs stay independently editable.
python -B kettle_export.py [珀澜·澄露鹅颈壶.blend] [../drip103.js]
"""
from pathlib import Path
import sys,struct,hashlib,json,base64
import bpy
from mathutils import Vector
from math import hypot
ROOT=Path(__file__).resolve().parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'珀澜·澄露鹅颈壶.blend'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else ROOT/'drip103.js'
bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
bpy.context.view_layer.update()
graph=bpy.context.evaluated_depsgraph_get()
def color(v):
    return max(0,min(255,round(255*(12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055))))
mats=sorted((m for m in bpy.data.materials if m.users and '壶面' in m),key=lambda m:m.name)
palette=[]
for m in mats:
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    rgb=[color(v) for v in shader.inputs['Base Color'].default_value[:3]]
    palette.append([*rgb,m['壶面'],round(255*shader.inputs['Roughness'].default_value),round(255*shader.inputs['Metallic'].default_value)])

fmt=struct.Struct('<3h7b2HB');assert fmt.size==18
def axis(v):return [round(127*k) for k in [v.x,v.z,-v.y]]
shell=[{},[]];actor=[{},[]]
summary={'blender':bpy.app.version_string,'input':src.name,'materials':dict(zip([m.name for m in mats],palette)),'parts':{}}
for ob in sorted(scene.objects,key=lambda o:o.name):
    if ob.type!='MESH' or ob.hide_render:continue
    grip=ob.name.startswith('持壶 · ')
    verts,ix=actor if grip else shell
    density=19000 if grip else 40000
    obj=ob.evaluated_get(graph)
    m=obj.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
    m.transform(obj.matrix_world)
    if obj.matrix_world.to_3x3().determinant()<0:m.flip_normals()
    m.update();m.calc_loop_triangles();m.calc_tangents(uvmap='澄露UV')
    ids=[mats.index(mat.original) for mat in m.materials]
    uv=m.uv_layers['澄露UV'].data
    summary['parts'][ob.name]=len(m.loop_triangles)
    for tri in m.loop_triangles:
        idx=ids[tri.material_index]
        records=[]
        for l in tri.loops:
            loop=m.loops[l];n=loop.normal;t=loop.tangent
            assert abs(n.length-1)<.001 and abs(t.length-1)<.001 and abs(t.dot(n))<.002,(ob.name,'bad basis',n,t)
            p=m.vertices[loop.vertex_index].co
            uv16=[round(65535*c) for c in uv[l].uv]
            record=fmt.pack(*[round(c*density) for c in (p.x,p.z,-p.y)],*axis(n),*axis(t),int(loop.bitangent_sign),*uv16,idx)
            records.append(record)
        a,b,c=[Vector(fmt.unpack(record)[:3]) for record in records]
        assert (b-a).cross(c-a).length>.001,(ob.name,'zero area')
        for rec in records:
            if rec not in verts:verts[rec]=len(verts)
            ix.append(verts[rec])
    obj.to_mesh_clear()
def pack(bank):
    verts,ix=bank
    assert len(verts)<65536
    data=b''.join(verts)+struct.pack('<'+str(len(ix))+'H',*ix)
    return [len(verts),len(ix),base64.b64encode(data).decode('ascii')]
grip=pack(actor)
summary['holdingVertices']=grip[0];summary['holdingTriangles']=grip[1]//3
print('hand and cuff',grip[0],grip[1]//3)
verts,ix=shell
assert len(verts)<65536
data=b''.join(verts)+struct.pack('<'+str(len(ix))+'H',*ix)
bank=[len(verts),len(ix),base64.b64encode(data).decode('ascii')]
summary['vertices']=len(verts);summary['triangles']=len(ix)//3
print(len(verts),len(ix)//3)
fill=lambda a:json.dumps(a,separators=(',',':'),ensure_ascii=False)
template=ROOT/'drip103.template.js'
if template.exists():
    txt=template.read_text().replace('/*grip*/[]',fill(grip))
    assert txt.count('/*kettle*/[]')==1 and txt.count('/*glaze*/[]')==1
    txt=txt.replace('/*kettle*/[]',fill(bank)).replace('/*glaze*/[]',fill(palette))
    dst.write_text(txt)
    summary['sha256']=hashlib.sha256(dst.read_bytes()).hexdigest()
    summary['bytes']=dst.stat().st_size
    print(dst.name,summary['bytes'],summary['sha256'])
(ROOT/'geometry.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
