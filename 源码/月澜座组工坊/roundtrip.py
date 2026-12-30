"""Offline smoke check. Test one control cage edit in memory and GLB reimport."""
import bpy
from pathlib import Path
import hashlib,json
D=Path(__file__).resolve().parent
file=D/'月澜_回湾扶手与坐榻.blend'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
stamp=sha(file)
bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False)
def prepare():
    s=bpy.context.scene
    s.render.threads_mode='FIXED'
    s.render.threads=1
prepare()
cages=[m for m in bpy.data.objects if m.type=='MESH']
assert len(cages)==8 and all(m.modifiers[0].type=='SUBSURF' for m in cages)
obj=bpy.data.objects['CoveBack']
def measured():
    obj.data.update()
    bpy.context.view_layer.update()
    view=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return [v.co.copy() for v in view.data.vertices]
orig=measured()
indices=[v.index for v in obj.data.vertices if v.co.z>.802]
for index in indices:obj.data.vertices[index].co.z+=.014
changed=measured()
diff=max((a-b).length for a,b in zip(orig,changed))
assert .006<diff<.016
for index in indices:obj.data.vertices[index].co.z-=.014
assert max((a-b).length for a,b in zip(orig,measured()))<1.e-6
data={'version':bpy.app.version_string,'controlCages':len(cages),'editMM':1000*diff,'master':stamp,'checked':{}}
bpy.ops.wm.read_factory_settings(use_empty=True)
prepare()
out=D/'work'/'upholstery45.glb'
data['glb']=sha(out)
assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(out))
names={}
for o in bpy.context.scene.objects:
    if o.type!='MESH':continue
    g=o.data
    assert len(g.uv_layers)>0 and len(g.materials)>0
    g.calc_loop_triangles()
    assert min(p.area for p in g.loop_triangles)>1.e-12
    data['checked'][o.name]=len(g.loop_triangles)
    tag={m.name for m in g.materials}
    assert any('沿绳' in n for n in tag),o.name
assert len(data['checked'])==16 and sha(file)==stamp
for path in (D/'work'/'reimport.json',D/'reimport.json'):
    path.write_text(json.dumps(data,indent=1)+'\n')
print(data)
