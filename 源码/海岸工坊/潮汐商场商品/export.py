"""Read a saved product master and write local GLBs, including smooth normals,
tangent handedness, PBR channels and short-range baked contact occlusion."""
from pathlib import Path
import bpy,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ST=Path(__file__).resolve().parent
def bake(objects):
 coords=[];faces=[]
 for obj in objects:
  if obj.data.materials[0].name.startswith('Sea mist'):continue
  k=len(coords)
  coords.extend(obj.matrix_world@p.co for p in obj.data.vertices)
  faces.extend([k+i for i in face.vertices] for face in obj.data.polygons)
 bvh=BVHTree.FromPolygons(coords,faces)
 dirs=[]
 for j in range(16):
  y=(j+.5)/8-1;r=math.sqrt(1-y*y);a=j*2.39996322972865
  dirs.append(Vector((math.cos(a)*r,math.sin(a)*r,y)))
 for obj in objects:
  m=obj.data;matrix=obj.matrix_world
  tri=obj.modifiers.new("glTF cap triangulation","TRIANGULATE");tri.min_vertices=5;tri.ngon_method="BEAUTY"
  attr=m.color_attributes.get('SelfShade') or m.color_attributes.new(name='SelfShade',type='BYTE_COLOR',domain='POINT')
  m.color_attributes.active_color=attr
  normals=matrix.to_3x3().inverted().transposed()
  for i,p in enumerate(m.vertices):
   n=(normals@p.normal).normalized();start=matrix@p.co+n*.00048
   occl=weight=0.
   for d in dirs:
    s=n.dot(d)
    if s<.075:continue
    weight+=s
    _,_,k,dist=bvh.ray_cast(start,d,.029)
    if k is not None:occl+=s*(1-dist/.029)**2
   value=max(.52,1-.48*occl/max(.00001,weight))
   attr.data[i].color=(value,value,value,1)
def emit():
 bpy.ops.wm.open_mainfile(filepath=str(ST/'TideGoods36.blend'),load_ui=False,use_scripts=False)
 sc=bpy.context.scene;sc.render.threads_mode='FIXED';sc.render.threads=1
 colls=list(sc.collection.children)
 for c in colls:c.hide_viewport=False
 bpy.context.view_layer.update()
 for lod in [0,1]:
  bpy.ops.object.select_all(action='DESELECT')
  for c in colls:
   pivot=next((o for o in c.objects if o.get('detail')==lod and o.get('sku')),None)
   if pivot is None:continue
   meshes=[o for o in c.objects if o.type=='MESH' and o.parent==pivot]
   bake(meshes)
   for o in [pivot,*meshes]:o.select_set(True)
  path=Path.cwd()/('Coast_LOD%d.glb'%lod)
  opts=dict(filepath=str(path),export_format='GLB',use_selection=True,export_apply=True,
     export_normals=True,export_tangents=True,export_texcoords=True,export_vertex_color='ACTIVE',
     export_extras=True,export_animations=False,export_cameras=False,export_lights=False,export_materials='EXPORT',export_image_format='AUTO')
  result=bpy.ops.export_scene.gltf(**opts)
  assert result=={'FINISHED'} and path.is_file()
  print('wrote',path.name,path.stat().st_size)
if __name__=='__main__':emit()
