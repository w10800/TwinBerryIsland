"""用 bpy 4.5 打开可回改的社区构件。python -B 园林审模.py 输入.json 工作目录/社区.blend"""
import json, sys, bpy
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
doc=json.loads(Path(args[0]).read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
s=bpy.context.scene
s.unit_settings.system='METRIC'
s.render.threads_mode='FIXED'
s.render.threads=1
s.name=doc['site']['name']
b=doc['site']
m=bpy.data.materials.new('园林 · 线性色与灯芯遮罩')
m.use_nodes=True
nodes=m.node_tree.nodes
col=nodes.new('ShaderNodeVertexColor')
col.layer_name='花园原色'
shader=nodes.get('Principled BSDF')
col.location=(-330,200)
m.node_tree.links.new(col.outputs['Color'],shader.inputs['Base Color'])
shader.inputs['Roughness'].default_value=.61
s['town']=b['town']
s['world_origin_xyz']=[b['x'],b['y'],b['z']]
s['world_yaw']=b['a']
s['hand']=b['hand']
def groups(a,n):
 return [tuple(a[i:i+n]) for i in range(0,len(a),n)]
cols={}
for part in doc['meshes']:
 key=part['name'].rstrip('0123456789')
 if key not in cols:
  cols[key]=bpy.data.collections.new(key)
  s.collection.children.link(cols[key])
 name=part['name']
 mesh=bpy.data.meshes.new(name)
 xyz=groups(part['positions'],3)
 mesh.from_pydata([(x,-z,y) for x,y,z in xyz],[],groups(part['index'],3))
 assert not mesh.validate(),name
 mesh.update()
 ob=bpy.data.objects.new(name,mesh)
 cols[key].objects.link(ob)
 mesh.materials.append(m)
 uv=mesh.uv_layers.new(name='表面')
 uv.data.foreach_set('uv',[t for j in part['index'] for t in part['uv'][2*j:2*j+2]])
 rgb=mesh.color_attributes.new(name='花园原色',type='FLOAT_COLOR',domain='POINT')
 rgb.data.foreach_set('color',[c for v in groups(part['color'],3) for c in (*v,1)])
 mesh.attributes.new(name='夜灯',type='FLOAT',domain='POINT').data.foreach_set('value',part['light'])
 mesh.normals_split_custom_set_from_vertices([(x,-z,y) for x,y,z in groups(part['normal'],3)])
# Reuse the actual island branch and shrub masters. The game canvas
# painted the four growth stages into one transparent atlas.
from mathutils import Matrix
tex=bpy.data.images.load(str(Path(__file__).parent/'林叶.png'))
tex.pack()
tex.filepath='//林叶.png'
mat=m.copy()
mat.name='复叶 · 透明叶脉'
tree=mat.node_tree
shader=tree.nodes.get('Principled BSDF')
t=tree.nodes.new('ShaderNodeTexImage');t.image=tex;t.location=(-720,290)
col=next(n for n in tree.nodes if n.type=='VERTEX_COLOR')
col.location=(-720,-110)
mix=tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
mix.location=(-392,245)
tree.links.new(col.outputs['Color'],mix.inputs[1])
tree.links.new(t.outputs['Color'],mix.inputs[2])
tree.links.new(mix.outputs[0],shader.inputs['Base Color'])
tree.links.new(t.outputs['Alpha'],shader.inputs['Alpha'])
templates=[]
for part in doc['species']:
 mesh=bpy.data.meshes.new(part['name'])
 mesh.from_pydata([(x,-z,y) for x,y,z in groups(part['positions'],3)],[],groups(part['index'],3))
 assert not mesh.validate(),part['name']
 mesh.update()
 mesh.materials.append(mat if part['leaf'] else m)
 uv=mesh.uv_layers.new(name='真实复叶')
 uv.data.foreach_set('uv',[t for j in part['index'] for t in part['uv'][2*j:2*j+2]])
 rgb=mesh.color_attributes.new(name='花园原色',type='FLOAT_COLOR',domain='POINT')
 rgb.data.foreach_set('color',[c for v in groups(part['color'],3) for c in (*v,1)])
 mesh.normals_split_custom_set_from_vertices([(x,-z,y) for x,y,z in groups(part['normal'],3)])
 templates.append(mesh)
axis=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
inv=Matrix(((b['c']*b['hand'],0,b['s'],b['x']),(0,1,0,b['y']),(-b['s']*b['hand'],0,b['c'],b['z']),(0,0,0,1))).inverted()
for t in doc['instances']:
 key={'tree':'原生乔木','hedge':'绿篱','ring':'树池小叶','box':'花箱衬叶','vine':'攀藤'}[t['part']]
 if key not in cols:
  cols[key]=bpy.data.collections.new(key);s.collection.children.link(cols[key])
 mesh=templates[t['variant']];ob=bpy.data.objects.new(mesh.name,mesh);cols[key].objects.link(ob)
 ob.matrix_world=axis@inv@Matrix(groups(t['pose'],4)).transposed()@axis.inverted()
 ob.color=(*t['tint'],1)
for row in doc['paths']:
 cu=bpy.data.curves.new('园路中心线','CURVE');cu.dimensions='3D';cu.bevel_depth=.021
 sp=cu.splines.new('POLY');sp.points.add(len(row['r'])-1)
 for p,(x,z) in zip(sp.points,row['r']):p.co=(x,-z,.015,1)
 ob=bpy.data.objects.new('园路 %.2f m'%row['width'],cu);s.collection.objects.link(ob)
 ob['width_m']=row['width'];ob.hide_render=True
for p in doc['plans']:
 dx,dz=p['x']-b['x'],p['z']-b['z']
 ob=bpy.data.objects.new(p['id'],None);ob.empty_display_type='CUBE'
 ob.location=(b['hand']*(dx*b['c']-dz*b['s']),-(dx*b['s']+dz*b['c']),.06)
 ob.scale=(p['rx'] if b['c'] else p['rz'],p['rz'] if b['c'] else p['rx'],.06)
 ob['floors']=p['floors'];s.collection.objects.link(ob)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.region_3d.view_distance=55
  v.shading.color_type='VERTEX';v.shading.show_cavity=True
dest=Path(args[1]).resolve()
bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dest))
assert len(bpy.data.meshes)==len(doc['meshes'])+len(doc['species'])
for t in bpy.data.meshes:
 assert t.uv_layers and t.color_attributes
print(bpy.context.scene.name,len(bpy.data.meshes),sum(len(x.polygons) for x in bpy.data.meshes))
