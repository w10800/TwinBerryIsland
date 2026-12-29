"""Bake the window furniture for Three.js with Blender 4.5 / Cycles CPU.

The Grain layer is the authored repeat space, not an atlas. It is left
untouched. The second non-overlapping layer is UV mapped for baking.
Normals are projected, not reconstructed from a colour image. Parts are
separated only for cage projection, then reassembled for the AO pass.
"""
from pathlib import Path
import os,math,sys,json
for key in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS'):
    os.environ[key]='1'
import bpy,bmesh
import numpy as np
from mathutils import Vector,Matrix
here=Path(__file__).resolve().parent
temp=here/'work'
temp.mkdir(exist_ok=True)
resolution=int(os.environ.get('ATLAS_SIZE',1536))
bpy.ops.wm.open_mainfile(filepath=str(here/'海镜窗边 · 一桌两椅.blend'),load_ui=False)
ctx=bpy.context;scene=ctx.scene
ctx.preferences.filepaths.save_version=0
scene.render.engine='CYCLES'
scene.cycles.device='CPU';scene.cycles.samples=1
scene.cycles.use_denoising=False
scene.render.threads_mode='FIXED';scene.render.threads=1
scene.render.bake.margin_type='EXTEND'
scene.cycles.use_adaptive_sampling=False
scene.render.bake.use_clear=True
scene.render.bake.margin=max(4,resolution//245)
A=bpy.data.objects
parts=('窗椅 A · 脚心','圆桌 · 地面原点','一人份 · 杯碟中心','瓶底 · 中线')
chars=('chair','table','cup','posy')
mains=('收分椅脚','座下横枨','侧枨','后足延伸','绕背扶手','弯木承托边','坐垫 · 中央沉降','围合式','腰靠 · 青绿','桌脚 · 束腰','石面 ·','浓缩杯','浅碟','咖啡液面','浅雕瓷瓶')
assets=[(p,o)for p in parts for o in sorted(A[p].children,key=lambda ob:ob.name)]
low=[];high=[];pack=[]
for o in scene.objects:
    if o.parent and o.parent.name not in parts:o.hide_render=True
    if o.type!='MESH':o.hide_render=True
def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:ob.select_set(True)
    ctx.view_layer.objects.active=objects[0]
def bake_mesh(o,deg):
    for mod in o.modifiers:
        if mod.type=='SUBSURF':mod.levels=min(mod.render_levels,deg)
    dg=ctx.evaluated_depsgraph_get()
    obj=o.evaluated_get(dg)
    me=bpy.data.meshes.new_from_object(obj,preserve_all_data_layers=True,depsgraph=dg)
    target=bpy.data.objects.new(('target.'if deg==1 else 'project.')+o.name,me)
    scene.collection.objects.link(target)
    target.matrix_world=o.matrix_world.copy()
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='BEAUTY',ngon_method='BEAUTY')
    bm.to_mesh(me);bm.free();me.update()
    return target
for idx,(name,o) in enumerate(assets):
    l=bake_mesh(o,1)
    l['anchor']=name;l['group']=chars[parts.index(name)];l['part']=o.name
    l['paint']=o.name.startswith(mains)
    l['detail']=o.name.startswith(('毛毡','座下横','侧枨','铜脚','后肩','镶嵌线','坐垫 · 明线','内靠包','榫眼','碟沿','杯口','拉花','细柄','匙斗','瓜棱'))
    o.hide_render=True
    low.append(l)
    if not l['paint']:continue
    h=bake_mesh(o,2)
    h.hide_render=True
    high.append(h);pack.append(l)
    atlas=l.data.uv_layers.new(name='Atlas',do_init=False)
    l.data.uv_layers.active=atlas
    atlas.active_render=True
assert len(pack)==len(high) and len(pack)>15
# Scale the UV allocation of small ceramics and exposed upholstery first.
def area(sub):return sum(len(o.data.polygons) for o in sub)
print('Low/high for baking',len(pack),area(pack),area(high),'Total',area(low))
select(pack)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(67.),island_margin=.0003,
                         correct_aspect=False,area_weight=.44)
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
for ob in pack:
    boost=dict(chair=1.49,table=.96,cup=2.68,posy=2.17)[ob['group']]
    for e in ob.data.uv_layers['Atlas'].data:e.uv*=boost
select(pack)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True,margin=.0041,margin_method='FRACTION',shape_method='AABB')
bpy.ops.object.mode_set(mode='OBJECT')
metrics={'size':resolution,'parts':len(pack),'low':area(pack),'high':area(high),'total':area(low)}
for ob in pack:
    q=ob.data.uv_layers['Atlas'].data
    assert all(-.00001<=min(a.uv)<=max(a.uv)<=1.00001 for a in q),ob.name
    assert ob.data.uv_layers.active.name=='Atlas'
def move(a,flip):
    for i,ob in enumerate(a):
        ob.location+=flip*Vector(((i%5)*3.31,(i//5)*3.278,0))
    ctx.view_layer.update()
def together(objects,tag):
    dup=[]
    for ob in objects:
        b=ob.copy();b.data=ob.data.copy()
        scene.collection.objects.link(b);dup.append(b)
    select(dup)
    if len(dup)>1:bpy.ops.object.join()
    b=ctx.object;b.name=tag
    return b
for obj in low:obj.name='game.'+obj['group']+'.'+obj['part']
select(low)
bpy.ops.wm.save_as_mainfile(filepath=str(temp/'unwrap.blend'),compress=False)
# Independent normal map cage. Overlapping woodwork and chrome stay apart.
move(pack,1);move(high,1)
dst=together(pack,'isolated low');src=together(high,'isolated high');src.hide_render=False
def target(obj,role):
    im=bpy.data.images.new(role,width=resolution,height=resolution,alpha=False,float_buffer=False)
    im.colorspace_settings.name='sRGB' if role=='Stone' else 'Non-Color'
    target=obj.data.uv_layers['Atlas'];obj.data.uv_layers.active=target;target.active_render=True
    for m in set(obj.data.materials):
        nodes=m.node_tree.nodes
        n=nodes.new('ShaderNodeTexImage');n.image=im;n.select=True;nodes.active=n
    return im
def write(im):
    im.filepath_raw=str(temp/(im.name+'.png'));im.file_format='PNG';im.save()
    v=np.empty(resolution*resolution*4,dtype=np.float32);im.pixels.foreach_get(v)
    rgb=v.reshape(-1,4)[:,:3];lo=rgb.min(axis=0);hi=rgb.max(axis=0)
    stamp=[round(float(x),4) for x in [*lo,*hi]]
    print(im.name,stamp,flush=True);metrics[im.name]=stamp
    assert (hi>.3).any() and np.isfinite(rgb).all()
for o in low:o.hide_render=True
dst.hide_render=False
im=target(dst,'Tangent')
select([dst,src])
bpy.ops.object.bake(type='NORMAL',normal_space='TANGENT',uv_layer='Atlas',use_selected_to_active=True,
                    cage_extrusion=.009,max_ray_distance=.022)
write(im)
src.hide_render=True;dst.hide_render=True
move(pack,-1);move(high,-1)
for o in low:o.hide_render=o in pack
dst=together(pack,'shaded low');dst.hide_render=False
# Emit exact linear base values and ORM packed by the original material graph.
for bake in ['Stone','Orm']:
    # The opposite place setting is linked to the first. Bake its footprint,
    # but neither a duplicate set of UV islands nor a second game mesh.
    for item in scene.objects:
        if item.type=='MESH' and item.parent and item.parent.name=='对面 · 同窑器':
            item.hide_render=bake!='Orm'
    im=target(dst,bake);select([dst])
    for m in set(dst.data.materials):
        tree=m.node_tree;add=tree.nodes.new;link=tree.links.new
        material=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
        output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
        shader=add('ShaderNodeEmission')
        def transfer(name,dest):
            i=material.inputs[name]
            if i.is_linked:link(i.links[0].from_socket,dest)
            else:dest.default_value=i.default_value
        if bake=='Stone':transfer('Base Color',shader.inputs['Color'])
        else:
            oc=add('ShaderNodeAmbientOcclusion')
            oc.samples=int(os.environ.get('AO_SAMPLES',16));oc.inputs['Distance'].default_value=.274
            triple=add('ShaderNodeCombineXYZ')
            link(oc.outputs['AO'],triple.inputs[0])
            transfer('Roughness',triple.inputs[1])
            transfer('Metallic',triple.inputs[2])
            link(triple.outputs[0],shader.inputs['Color'])
        link(shader.outputs[0],output.inputs['Surface'])
    bpy.ops.object.bake(type='EMIT',use_selected_to_active=False,uv_layer='Atlas')
    write(im)
(temp/'bake.json').write_text(json.dumps(metrics,indent=2)+'\n')
print('Atlas finished',metrics)
