"""Build the editable planting library with local Blender 4.5 LTS.
A saved master is replaced only when --replace is explicit.
"""
import sys, argparse
from pathlib import Path
import bpy
from mathutils import Euler
import numpy as np
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from species45 import Plant,stocks
master=here/'双莓岛·花境母株.blend'

def create():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    s.name='花境母株 · 前近后远'
    s.unit_settings.system='METRIC';s.render.threads_mode='FIXED';s.render.threads=1
    s.render.filepath='//预览/'
    bpy.context.preferences.filepaths.save_version=0
    m=bpy.data.materials.new('花瓣与叶脉 · 预览色')
    m.use_nodes=True
    nodes=m.node_tree.nodes
    shader=nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.49
    color=nodes.new('ShaderNodeVertexColor');color.layer_name='Preview';color.location=(-390,248)
    m.node_tree.links.new(color.outputs['Color'],shader.inputs['Base Color'])
    for level,caption in enumerate(['01 · 花境近赏','02 · 车窗','03 · 街角']):
        col=bpy.data.collections.new(caption);s.collection.children.link(col)
        for k,(code,name,colour) in enumerate(stocks):
            plant=Plant(level).make(k)
            mesh=bpy.data.meshes.new(name)
            obj=bpy.data.objects.new(name,mesh)
            obj['stock45']=code;obj['tier45']=level
            obj.location=((k-3)*.773,level*1.03,0)
            col.objects.link(obj)
            mesh.from_pydata([tuple(p) for p in plant.points],[],plant.faces)
            mesh.update()
            if mesh.validate():raise ValueError('Invalid topology '+name)
            mesh.materials.append(m)
            for f in mesh.polygons:f.use_smooth=True
            role=mesh.attributes.new('pigment45','INT','POINT')
            role.data.foreach_set('value',np.array(plant.role,dtype=np.int32))
            uv=mesh.uv_layers.new(name='Midrib')
            for loop in mesh.loops:uv.data[loop.index].uv=plant.uv[loop.vertex_index]
            rgb=np.array(plant.tint)/255
            sample=np.array(list(bytes.fromhex(colour)))/255
            colour_layer=mesh.color_attributes.new(name='Dye',type='FLOAT_COLOR',domain='POINT')
            colour_layer.data.foreach_set('color',np.column_stack((rgb**2.2,np.ones(len(rgb)))).astype(np.float32).ravel())
            coloured=rgb*np.where(np.array(plant.role)[:,None]<2,sample,1.)
            preview=mesh.color_attributes.new(name='Preview',type='FLOAT_COLOR',domain='POINT')
            preview.data.foreach_set('color',np.column_stack((coloured**2.2,np.ones(len(rgb)))).astype(np.float32).ravel())
            mesh.color_attributes.active_color=preview
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type=='FILE_BROWSER' and space.params:
                    space.params.directory=b'/'*1023;space.params.directory=b'//'
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.shading.color_type='VERTEX'
                view.region_3d.view_location=(0,.95,.152)
                view.region_3d.view_rotation=Euler((.899,0,.054),'XYZ').to_quaternion()
                view.region_3d.view_distance=3.37;view.region_3d.view_perspective='ORTHO'
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(master),compress=True,copy=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--replace',action='store_true')
    if master.exists() and not p.parse_args().replace:raise SystemExit('已有同名母版。重新生成需备份后加 --replace。')
    create()
