"""Bake the actual contact field, separate from colour and metal response."""
from pathlib import Path
import os
for k in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS'):
    os.environ[k]='1'
import bpy
from mathutils import Matrix
here=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(here/'海镜窗边 · 一桌两椅.blend'),load_ui=False,use_scripts=False)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.render.threads_mode='FIXED';sc.render.threads=1
sc.cycles.device='CPU';sc.cycles.samples=1;sc.cycles.use_denoising=False
for item in sc.objects:
    if item.type!='MESH':item.hide_render=True
bpy.ops.mesh.primitive_plane_add(size=2,location=(0,0,.00012))
g=bpy.context.object;g.data.transform(Matrix.Diagonal((2.291,1.398,1,1)))
m=bpy.data.materials.new('接触与织面');m.use_nodes=True;g.data.materials.append(m)
im=bpy.data.images.new('Contact',width=780,height=476,alpha=False,float_buffer=False)
im.colorspace_settings.name='Non-Color'
add=m.node_tree.nodes.new;plug=m.node_tree.links.new
combine=add('ShaderNodeCombineXYZ')
for j,size in enumerate((.088,.36,1.47)):
    ao=add('ShaderNodeAmbientOcclusion');ao.samples=48;ao.inputs['Distance'].default_value=size
    plug(ao.outputs['AO'],combine.inputs[j])
em=add('ShaderNodeEmission')
plug(combine.outputs[0],em.inputs['Color'])
plug(em.outputs[0],m.node_tree.nodes.get('Material Output').inputs['Surface'])
tex=add('ShaderNodeTexImage');tex.image=im;tex.select=True;m.node_tree.nodes.active=tex
bpy.ops.object.bake(type='EMIT',use_selected_to_active=False,margin=2)
im.filepath_raw=str(here/'work'/'Contact.png');im.file_format='PNG';im.save()
print('Floor, local frame 4.582 × 2.796')
