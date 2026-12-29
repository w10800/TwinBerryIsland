"""Read the pillow and eye mask control meshes and evaluate seven mesh variants."""
from pathlib import Path
import bpy

DIR=Path.cwd()
MASTER=Path(__file__).with_name("月澜湾_晚安织物.blend")

def threads():
    scene=bpy.context.scene
    scene.render.threads_mode='FIXED'
    scene.render.threads=1
    scene.unit_settings.system='METRIC'
    scene.unit_settings.length_unit='CENTIMETERS'
    scene.unit_settings.scale_length=1
    scene.render.use_persistent_data=False

def export():
    bpy.ops.wm.open_mainfile(filepath=str(MASTER),load_ui=False,use_scripts=False)
    threads()
    main=[obj for obj in bpy.data.objects if obj.type=='MESH' and obj.get('asset36')]
    for ob in main:ob.select_set(False)
    # A neutral, independently editable material-slot reading of the master.
    # The engine retains the original colour logic for each specific bed.
    copies=[]
    manifest={}
    for name,level in [('MID',0),('NEAR',1),('SCULPT',2)]:
        col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
        for src in main:
            if name=='SCULPT' and src.name!='Pillow':continue
            src.modifiers[0].levels=level
            reduce=None
            if src.name=='Pillow' and name!='SCULPT':
                reduce=src.modifiers.new('Trim hidden support loops','DECIMATE')
                reduce.decimate_type='COLLAPSE'
                reduce.ratio=.524 if name=='NEAR' else .59
                reduce.use_collapse_triangulate=True
            bpy.context.view_layer.update()
            dg=bpy.context.evaluated_depsgraph_get()
            geom=bpy.data.meshes.new_from_object(src.evaluated_get(dg),depsgraph=dg)
            if reduce:src.modifiers.remove(reduce)
            out=bpy.data.objects.new(src['asset36']+'_'+name,geom)
            col.objects.link(out);out.select_set(True)
            out['source']=src.name;out['silhouette']=name
            copies.append(out)
            manifest[out.name]=[len(geom.vertices),len(geom.polygons)]
    bpy.context.view_layer.objects.active=copies[0]
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(DIR/'moon-weave.glb'),export_format='GLB',
       use_selection=True,export_materials='EXPORT',export_normals=True,export_tangents=True,
       export_texcoords=True,export_yup=True,export_animations=False,export_morph=False,export_extras=True,
       export_image_format='NONE',export_cameras=False,export_lights=False,export_skins=False)
    print('Mesh counts (points, faces)',manifest)

export()
