"""Re-export the edited .blend with modifiers, original UV and tangent frames."""
import bpy, os
from pathlib import Path
here=Path(__file__).resolve().parent
(here/'work').mkdir(exist_ok=True)
if not bpy.data.filepath:bpy.ops.wm.open_mainfile(filepath=str(here/'salon45.blend'),load_ui=False,use_scripts=False)
bpy.context.scene.render.threads_mode='FIXED'
bpy.context.scene.render.threads=1
for c in bpy.context.scene.collection.children:
 c.hide_viewport=False;c.hide_render=False

bpy.context.view_layer.update()
bpy.ops.object.select_all(action='SELECT')
result=bpy.ops.export_scene.gltf(filepath=str(here/'work'/'salon45.glb'),export_format='GLB',export_apply=True,export_yup=True,
 export_texcoords=True,export_normals=True,export_tangents=True,export_materials='EXPORT',export_image_format='AUTO',
 export_cameras=False,export_lights=False,use_selection=True,export_animations=False,export_extras=False,export_current_frame=True)
assert 'FINISHED' in result,result
