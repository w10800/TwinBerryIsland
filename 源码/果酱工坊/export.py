"""Read the artist file, flatten local axes for glTF, transfer 8-ray occlusion to COLOR_0.
No camera, render engine, remote paths or browser dependencies."""
import bpy,bmesh,math,json
from pathlib import Path
from mathutils import Vector as V,Matrix
from mathutils.bvhtree import BVHTree
here=Path(__file__).resolve().parent
out=here/'work'
out.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(here/'果丘保藏工房.blend'),load_ui=False,use_scripts=False)
bpy.context.preferences.edit.use_global_undo=False
s=bpy.context.scene;s.render.threads_mode='FIXED';s.render.threads=1
palette={};slots={}
def game(mat):
    if mat.name in slots:return slots[mat.name]
    k=mat.name.split(' ·')[0]
    assert k not in palette and 'class42' in mat
    rgb=list(mat.diffuse_color)
    palette[k]=[mat.name,rgb[:3],mat.roughness,mat.metallic,mat['class42']]
    m=bpy.data.materials.new('J42_'+k);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=rgb
    p.inputs['Roughness'].default_value=mat.roughness;p.inputs['Metallic'].default_value=mat.metallic
    if mat['class42']==4:
        p.inputs['Transmission Weight'].default_value=.93;p.inputs['IOR'].default_value=1.49
    slots[mat.name]=m;return m
def contact(g,isGlass):
    if not isGlass:
        bvh=BVHTree.FromPolygons([v.co for v in g.vertices],[tuple(f.vertices) for f in g.polygons],all_triangles=True)
    attr=g.color_attributes.new('Bake42','FLOAT_COLOR','POINT')
    kernel=[]
    for j in range(8):
        r=math.sqrt((j+.5)/8)
        kernel.append((r*math.cos(2.399963*j),r*math.sin(2.399963*j),math.sqrt(1-r*r)))
    for i,v in enumerate(g.vertices):
        ao=1
        if not isGlass:
            n=v.normal.normalized();u=n.orthogonal().normalized();w=n.cross(u);p=v.co+n*.0002
            for a,b,c in kernel:
                d=bvh.ray_cast(p,u*a+w*b+n*c,.042)[3]
                if d:ao-=.061*(1-d/.042)**1.4
        attr.data[i].color=(ao,ao,ao,1)
    g.color_attributes.active_color_index=0
def emit(col,tier):
    key=col['key42'];offset=V(col['anchor42'])
    bpy.ops.object.select_all(action='DESELECT')
    pts=[];uv=[];faces=[];indices=[];mats=[]
    dg=bpy.context.evaluated_depsgraph_get()
    for obj in sorted(col.objects,key=lambda o:o.name):
        if obj.type!='MESH' or obj.hide_render:continue
        xform=Matrix.Translation(-offset)@obj.matrix_world
        assert xform.to_3x3().determinant()>0,'Apply negative transforms first'
        o=obj.evaluated_get(dg);g=o.to_mesh()
        assert g.uv_layers.active,obj.name
        k=len(pts);pts.extend(xform@v.co for v in g.vertices)
        for face in g.polygons:
            faces.append([k+v for v in face.vertices])
            uv.extend(t for j in face.loop_indices for t in g.uv_layers.active.data[j].uv)
            m=game(g.materials[face.material_index])
            if m not in mats:mats.append(m)
            indices.append(mats.index(m))
        o.to_mesh_clear()
    tag=key+'_'+tier
    g=bpy.data.meshes.new(tag);g.from_pydata(pts,[],faces);g.update()
    g.uv_layers.new(name='CarvedUV').data.foreach_set('uv',uv)
    for m in mats:g.materials.append(m)
    for p,idx in zip(g.polygons,indices):p.material_index=idx;p.use_smooth=True
    o=bpy.data.objects.new(tag,g);s.collection.objects.link(o);o.select_set(True)
    bpy.context.view_layer.objects.active=o
    if tier=='low':
        d=o.modifiers.new('移动档 · 外廓减面','DECIMATE');d.ratio=.425
        # Retain planes at all physical seats and the pouring rim.
        heights={'Seal':[0,.038],'Flint':[0,.018,.369],'Saucepan':[0,.433],'Scoop':[0,.001,.002]}[key]
        held=o.vertex_groups.new(name='可减面')
        vtx=[v.index for v in g.vertices if all(abs(v.co.z-y)>.000025 for y in heights)]
        held.add(vtx,1.,'REPLACE');d.vertex_group=held.name;d.vertex_group_factor=100
        d.use_collapse_triangulate=True
        bpy.ops.object.modifier_apply(modifier=d.name);g=o.data
    bm=bmesh.new();bm.from_mesh(g)
    bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='BEAUTY')
    bad=[f for f in bm.faces if f.calc_area()<1e-11]
    if bad:bmesh.ops.delete(bm,geom=bad,context='FACES')
    bm.to_mesh(g);bm.free();g.update()
    contact(g,key=='Flint')
    path=out/(tag+'.glb')
    assert bpy.ops.export_scene.gltf(filepath=str(path),use_selection=True,export_format='GLB',
        export_texcoords=True,export_normals=True,export_tangents=True,export_yup=True,
        export_animations=False,export_image_format='NONE',export_vertex_color='ACTIVE',
        export_cameras=False,export_lights=False,export_copyright='Original tabletop set for 双莓岛')=={'FINISHED'}
    print(tag,len(g.polygons),'triangles, bytes',path.stat().st_size)
    bpy.data.objects.remove(o,do_unlink=True);bpy.data.meshes.remove(g)
for col in list(s.collection.children):
    if 'key42' in col:
        for quality in ('high','low'):emit(col,quality)
(out/'palette.json').write_text(json.dumps(palette,ensure_ascii=False,indent=2)+'\n')
import runpy
runpy.run_path(str(here/'grip_export.py'))
