"""Generate the editable source. Requires Blender 4.5 LTS Python module.
No network, downloads, startup file changes or rendering.
A second run refuses to overwrite a hand-edited master without --replace.
"""
import argparse
import json
from math import radians
from pathlib import Path
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Euler

here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from castings import build,catalogue,twist,Z
master=here/'双莓岛·城市雕塑.blend'

def towns():
    data=json.loads((here.parent/'site.json').read_text(encoding='utf-8'))['districts']['towns']
    keys=[row[0] for row in data if row[0]!='sail']
    if set(keys)!=set(catalogue):raise ValueError('城市名录有改动，请核对')
    return [row for row in data if row[0]!='sail']

def material(spec,materials):
    if spec in materials:return materials[spec]
    label,rgb,metal,rough,glow=spec
    m=bpy.data.materials.new(label)
    def linear(x):
        t=x/255.
        return t/12.92 if t<=.04045 else ((t+.055)/1.055)**2.4
    rgba=[linear(c) for c in bytes.fromhex(rgb)]+[1]
    m.use_nodes=True;m.diffuse_color=rgba
    m.roughness=rough;m.metallic=metal;m['dusk']=glow
    p=m.node_tree.nodes.get('Principled BSDF').inputs
    p['Base Color'].default_value=rgba
    p['Metallic'].default_value=metal;p['Roughness'].default_value=rough
    if glow:
        p['Emission Color'].default_value=rgba;p['Emission Strength'].default_value=.2
    materials[spec]=m
    return m

def insert_part(col,parent,seq,title,verts,faces,paint,swatches,mats):
    name=parent['town']+' / '+str(seq+1).zfill(2)+' '+title
    mesh=bpy.data.meshes.new(name)
    obj=bpy.data.objects.new(name,mesh)
    col.objects.link(obj);obj.parent=parent
    # Use the part's individual centre as its pivot.
    centre=np.mean(verts,axis=0)
    obj.location=centre
    mesh.from_pydata(verts-centre,[],faces);mesh.update()
    slots=list(dict.fromkeys(paint))
    for key in slots:mesh.materials.append(material(swatches[key],mats))
    for poly,shade in zip(mesh.polygons,paint,strict=True):
        poly.material_index=slots.index(shade);poly.use_smooth=False
    bm=bmesh.new()
    try:
        bm.from_mesh(mesh)
        if any(not e.is_manifold for e in bm.edges):
            raise ValueError(name+' · 外壳开口')
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        if bm.calc_volume(signed=True)<0:
            bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
    finally:bm.free()
    mesh.update()

def compose():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.name='城市雕塑 · 前近后远'
    s.render.threads_mode='FIXED';s.render.threads=1
    s.unit_settings.system='METRIC';s.unit_settings.length_unit='METERS'
    s.render.filepath='//预览/'
    bpy.context.preferences.filepaths.save_version=0
    # Each source composition is normalised to R=5 m. In the game, both
    # elevations and horizontal dimensions follow the surveyed radius.
    parents=[];mats={}
    for caption in ('01 · 近景','02 · 天际线'):
        col=bpy.data.collections.new(caption)
        s.collection.children.link(col);parents.append(col)
    for index,(key,name,x,z,w,d,style,relief) in enumerate(towns()):
        entry=catalogue[key]
        title=entry['title']
        rot=twist(Z,radians(entry['yaw']))
        layers=[build(key,False),build(key,True)]
        both=np.vstack([v@rot.T for parts in layers for _,v,_,_ in parts])
        # Fit *both* levels to one footprint, including the embedded tenon.
        lim=np.abs(both[:,:2]).max()
        at_base=np.linalg.norm(both[both[:,2]<.034,:2],axis=1)
        if not len(at_base):raise ValueError(key+' · 缺少落脚')
        fit=min(1,1.967/lim,1.443/max(at_base))
        crown=min(1,(5.33 if style in (4,7) else 5.88)/both[:,2].max())
        for level,parts in enumerate(layers):
            caption=f"{index+1:02} {name} · {title}"
            col=bpy.data.collections.new(caption)
            parents[level].children.link(col)
            pivot=bpy.data.objects.new(caption,None)
            col.objects.link(pivot)
            pivot.location=((index%9-4)*6.8,(index//9)*7.6+level*29,0)
            pivot.empty_display_size=.23
            pivot['town']=key;pivot['title']=title;pivot['lod']=level
            pivot['radius']=5.;pivot['style']=style
            for seq,(piece,verts,faces,coats) in enumerate(parts):
                v=(verts@rot.T)*[fit,fit,crown]
                if level:
                    # The skyline version of the town bed is conical. Prolong
                    # the tenons until they meet the slope at every foot.
                    v[:,2]-=np.clip(1-v[:,2]/.536,0,1)*(.198*np.linalg.norm(v[:,:2],axis=1)+.013)
                insert_part(col,pivot,seq,piece,v,faces,coats,entry['palette'],mats)
    for screen in bpy.data.screens:
        for area in screen.areas:
            # The default File Browser state embeds the author's home folder.
            # Clear the full buffer before setting the project-relative value.
            for space in area.spaces:
                if space.type=='FILE_BROWSER' and space.params:
                    space.params.directory=b'/'*1023
                    space.params.directory=b'//'
            if area.type!='VIEW_3D':continue
            view=area.spaces.active
            view.shading.color_type='MATERIAL'
            view.overlay.show_extras=False
            view.region_3d.view_location=(0,7.49,2.1)
            view.region_3d.view_rotation=Euler((1.168,0,.074),'XYZ').to_quaternion()
            view.region_3d.view_distance=36
            view.region_3d.view_perspective='ORTHO'
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(master),compress=True,copy=True)
    print(f'{master.name} · {len(catalogue)} 座 · {len(mats)} 种色样')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--replace',action='store_true',help='覆盖已有的同名母版')
    args=p.parse_args()
    if master.exists() and not args.replace:
        raise SystemExit('已有母版，编辑后请用 export_gallery.py 导出。重建前请备份并加 --replace。')
    compose()
