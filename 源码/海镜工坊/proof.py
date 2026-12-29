"""Render the editable masters with a neutral sweep, no game post-processing."""
from pathlib import Path
import os
for k in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS'):
    os.environ[k]='1'
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(D/'海镜窗边 · 一桌两椅.blend'),load_ui=False)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
scene.cycles.device='CPU'
scene.cycles.samples=int(os.environ.get('SAMPLES','6'))
scene.cycles.max_bounces=4
scene.cycles.use_denoising=True
scene.render.engine='CYCLES'
scene.render.image_settings.file_format='PNG'
scene.render.resolution_percentage=100
scene.render.film_transparent=False
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.00015))
m=bpy.data.materials.new('检查地面');m.use_nodes=True
m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.47,.438,.386,1)
bpy.context.object.data.materials.append(m)
proofs={'pair':((2.82,-5.24,2.27),(0,0,.57),55,1112,608),
        'join':((-.34,-1.20,1.19),(-1.287,.0,.57),54,816,872),
        'front':((-1.784,-1.137,.909),(-1.18,.02,.645),54,808,776),
        'cup':((-.566,-.528,1.401),(-.36,-.066,.891),70,824,624)}
for view in os.environ.get('VIEWS','pair join').split():
    loc,target,lens,w,h=proofs[view]
    scene.camera.location=loc;scene.camera.data.lens=lens
    scene.camera.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.render.filepath=str(D/f'check-{view}.png')
    bpy.ops.render.render(write_still=True)
