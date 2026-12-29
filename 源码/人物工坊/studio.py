"""Blender 4.5 LTS authoring helpers. All source lengths are metres."""
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector, Quaternion
from math import radians
from mesh_source import *

def init():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.name = "双莓岛 · 度假村人物"
    scene.unit_settings.system = 'METRIC'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 10
    scene.cycles.use_denoising = True
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = 4
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.world = bpy.data.worlds.new('漫射天光')
    scene.world.use_nodes = True
    node = scene.world.node_tree.nodes.get('Background')
    node.inputs['Color'].default_value = (.77, .88, .96, 1)
    node.inputs['Strength'].default_value = .64
    return scene

def link(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c

def add(collection, name, data):
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    return obj

def activate(o):
    if bpy.context.object and bpy.context.object.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    for item in list(bpy.context.selected_objects):
        item.select_set(False)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o

def srgb(hexcode):
    h = hexcode.lstrip('#')
    arr = np.array([int(h[j:j+2], 16)/255 for j in (0,2,4)])
    return np.where(arr < .04045, arr / 12.92, ((arr + .055) / 1.055)**2.4).tolist()

def paint(name, rgb, kind="surface", rough=.48, metal=0., anisotropy=.0):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*srgb(rgb), 1)
    m['island_rgb'] = rgb
    m['surface'] = kind
    bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = m.diffuse_color
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Anisotropic'].default_value = anisotropy
    if kind == 'stripe':
        nodes=m.node_tree.nodes;links=m.node_tree.links
        uv=nodes.new('ShaderNodeUVMap')
        uv.uv_map="Weave";uv.location=(-868,271)
        coord=nodes.new('ShaderNodeSeparateXYZ')
        coord.location=(-661,271);links.new(uv.outputs[0],coord.inputs[0])
        scale=nodes.new('ShaderNodeMath')
        scale.operation='MULTIPLY';scale.location=(-505,271)
        scale.inputs[1].default_value=21.
        links.new(coord.outputs[0],scale.inputs[0])
        unit=nodes.new('ShaderNodeMath')
        unit.operation='FRACT';unit.location=(-315,271)
        links.new(scale.outputs[0],unit.inputs[0])
        bands=nodes.new('ShaderNodeValToRGB');bands.location=(-121,271)
        bands.color_ramp.elements[0].color=m.diffuse_color
        bands.color_ramp.elements[1].color=m.diffuse_color
        for pos,color in [(.44,m.diffuse_color),(.46,(.953,.957,1.,1.)),(.54,(.953,.957,1.,1.)),(.56,m.diffuse_color)]:
            bands.color_ramp.elements.new(pos).color=color
        links.new(unit.outputs[0],bands.inputs[0])
        links.new(bands.outputs[0],bs.inputs[0])
        bs.location=(203,261);nodes['Material Output'].location=(543,261)
    if kind == 'hair':
        bs.inputs['Coat Weight'].default_value = .18
        bs.inputs['Coat Roughness'].default_value = .31
        bs.inputs['Sheen Weight'].default_value = .105
    if kind in ('cotton','stripe','shirt','trim'):
        bs.inputs['Sheen Weight'].default_value = .22
        bs.inputs['Sheen Roughness'].default_value = .58
    return m

def from_data(col, name, coords, faces, material=None, smooth_surface=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(to_blender(coords).tolist(), [], np.asarray(faces).tolist())
    data.update()
    if smooth_surface:
        for f in data.polygons:
            f.use_smooth = True
    o = add(col, name, data)
    if material:
        data.materials.append(material)
    return o

def coord_array(items):
    r = np.empty(len(items)*3, np.float32)
    items.foreach_get('co', r)
    return from_blender(r.reshape(-1,3))

def uv_apply(obj, tag, coords):
    data = obj.data
    uv = data.uv_layers.new(name=tag)
    loops = np.empty(len(data.loops), np.int32)
    data.loops.foreach_get("vertex_index", loops)
    uv.data.foreach_set("uv", np.asarray(coords[loops], np.float32).ravel())
    return uv

def mesh_attr(obj, name, rows):
    attr = obj.data.attributes.new(name,'FLOAT','POINT')
    attr.data.foreach_set("value",np.asarray(rows,dtype=np.float32))

def modifier(o, name, kind, **props):
    mod = o.modifiers.new(name, kind)
    for k,v in props.items():
        setattr(mod, k, v)
    return mod

def quad_flow(o):
    # MPFB was split into triangles for the offline HTML. Rejoin compatible
    # pairs while preserving boundaries and all original vertex indices.
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    layer = bm.verts.layers.int.new('islandVertex')
    for v in bm.verts:
        v[layer] = v.index
    bmesh.ops.join_triangles(bm, faces=list(bm.faces),
        angle_face_threshold=radians(49), angle_shape_threshold=radians(57),
        cmp_uvs=True, cmp_materials=True)
    bm.normal_update()
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()

def rig(col, key, cast):
    label = LABELS[key]
    a = bpy.data.armatures.new(label+' · 16 关节')
    obj = add(col, label+' · 身体骨架', a)
    obj.show_in_front = False
    a.display_type = 'STICK'
    activate(obj)
    bpy.ops.object.mode_set(mode='EDIT')
    pts = to_blender(cast["joints"])
    bones=[]
    for i,name in enumerate(JOINTS):
        b = a.edit_bones.new(name)
        if PARENT[i]>=0:
            b.parent=bones[PARENT[i]]
        b.head = pts[i]
        if i in (3, 6, 9, 12, 15):
            b.tail = pts[i] + np.array([0., 0., .124]) if i==3 else (
                pts[i]+np.array([0.,-.137,-.054]) if i in (9,15) else pts[i]+np.array([0.,0.,-.131]))
        else:
            b.tail = pts[i+1]
        b.use_deform=True
        bones.append(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj['model'] = key
    return obj

def bind(o, arm, ids, weights):
    groups=[o.vertex_groups.new(name=j) for j in JOINTS]
    batches={}
    ids=np.asarray(ids)
    weights=np.asarray(weights)
    for i in range(len(ids)):
        for k,value in zip(ids[i],weights[i]):
            if value > 1e-5:
                batches.setdefault((int(k),round(float(value),5)),[]).append(i)
    for (k,w),indices in batches.items():
        groups[k].add(indices,w,'REPLACE')
    modifier(o, '岛民动作', 'ARMATURE', object=arm, use_vertex_groups=True)
    o.parent=arm

def attach(o,arm,bone):
    # Preserve world coordinates. Accessories can be edited around the
    # original facial landmarks and follow the head in Pose Mode.
    bpy.context.view_layer.update()
    world=o.matrix_world.copy()
    o.parent=arm
    o.parent_type='BONE'
    o.parent_bone=bone
    o.matrix_world=world

def shape(o,name,points):
    k=o.shape_key_add(name=name,from_mix=False)
    k.data.foreach_set('co',np.asarray(to_blender(points),np.float32).ravel())
    k.slider_min=-1.0 if name in ('fullCheek','jawLine','profile') else 0.
    k.slider_max=1.
    k.value=0.
    return k

def texture(image, nodes, links, x, y, uv_name, label):
    src=nodes.new("ShaderNodeTexImage")
    src.image=image
    src.location=(x,y)
    src.label=label
    uv=nodes.new("ShaderNodeUVMap")
    uv.uv_map=uv_name
    uv.location=(x-207,y)
    links.new(uv.outputs[0],src.inputs[0])
    return src

def head_material(key, plate, body):
    m=paint('肌理 · '+LABELS[key], 'F6C6B5' if key in FEMALE else 'D9A18A', rough=.49)
    nodes,links=m.node_tree.nodes,m.node_tree.links
    bs=nodes['Principled BSDF']
    bs.inputs['Subsurface Weight'].default_value=.061
    bs.inputs['Subsurface Scale'].default_value=.004
    bs.inputs['Specular IOR Level'].default_value=.26
    makeup=texture(plate,nodes,links,-480,245,"Makeup","眉眼与唇色")
    base=texture(body,nodes,links,-480,-61,"Skin","手、腿、耳后与颈部")
    factor=nodes.new('ShaderNodeAttribute')
    factor.attribute_name='paintMix'
    factor.location=(-500,552)
    mix=nodes.new('ShaderNodeMixRGB')
    mix.location=(-116,235)
    links.new(factor.outputs['Fac'],mix.inputs[0])
    links.new(base.outputs[0],mix.inputs[1])
    links.new(makeup.outputs[0],mix.inputs[2])
    links.new(mix.outputs[0],bs.inputs['Base Color'])
    bs.location=(90,212)
    nodes['Material Output'].location=(410,265)
    return m

def relax_contours(p, neutral, ix, cast):
    """Relax the jawline on welded sculpt topology. Keep all UV copies
    paired, and pin orbital rims, nostrils, lip seam and ear roots.
    """
    _,ey,ez=cast['eyes'][0]
    ids=np.flatnonzero((p[:,1]>1.415)&(p[:,1]<1.68))
    original,first,inverse=np.unique(p[ids],return_index=True,return_inverse=True,axis=0)
    welded=neutral[ids[first]].copy()
    lookup=np.full(len(p),-1,dtype=np.int32)
    lookup[ids]=inverse
    triangles=lookup[ix]
    triangles=triangles[(triangles>=0).all(axis=1)]
    edges=np.vstack((triangles[:,[0,1]],triangles[:,[1,2]],triangles[:,[2,0]]))
    edges=np.unique(np.sort(edges,axis=1),axis=0)
    a,b=np.vstack((edges,edges[:,::-1])).T
    x,y,z=welded.T
    y=y-ey;z=z-ez
    # Keep the chin pad, taper, and the line of the jaw running back
    # to the ear. Preserve the fold between the neck and the mandible.
    band=smooth(.013,.043,abs(x))*(1-smooth(.066,.082,abs(x)))
    band*=smooth(-.157,-.115,y)*(1-smooth(-.03,-.011,y))
    band*=smooth(-.117,-.043,z)
    band+=.116*smooth(-.143,-.108,y)*(1-smooth(-.097,-.082,y))
    factor=.64*np.minimum(1.,band)
    # Paired positive and negative passes remove high-frequency dents
    # without collapsing the volume as a global smoothing pass would.
    inv=1./np.maximum(.00012,np.linalg.norm(welded[a]-welded[b],axis=1))
    mass=np.maximum(np.bincount(a,inv,minlength=len(welded)),.01)
    for sign in (1.,-.54,1.,-.54,1.,-.54,1.,-.54,1.,-.48,1.):
        ref=np.column_stack([np.bincount(a,welded[b,k]*inv,minlength=len(welded)) for k in range(3)])
        welded+=sign*factor[:,None]*(ref/mass[:,None]-welded)
    result=neutral.copy()
    result[ids]=welded[inverse]
    return result

def skin_object(col, key, cast, arm, plate, image):
    p,ix,uv,skin,targets=raw_mesh(cast['human'])
    raw_fit=form(p,key,cast)
    from body_form import arm_contours
    neutral=arm_contours(relax_contours(p,raw_fit,ix,cast),key,cast,skin)
    o=from_data(col,LABELS[key]+' · 面部与四肢',neutral,ix,head_material(key,plate,image))
    o['part']='human'
    o['model']=key
    o['source_vertices']=len(p)
    uv_apply(o,'Skin',uv)
    quad_flow(o)
    mapping=np.empty(len(o.data.vertices),np.int32)
    o.data.attributes['islandVertex'].data.foreach_get('value',mapping)
    assert np.array_equal(mapping,np.arange(len(p)))
    uv_apply(o,'Makeup',makeup_uv(neutral,key,cast))
    # Mask out the eye opening and brows on the neutral and closed lids.
    # A separate three-dimensional eyelash strip follows a row of lids.
    ex,ey,ez=cast['eyes'][0]
    X,Y,Z=neutral.T
    d=abs(X)-ex
    mask=smooth(-.046,.009,Z-ez)*smooth(-.118,-.085,Y-ey)*(1-smooth(.042,.068,Y-ey))
    mask*=(1-smooth(.046,.068,abs(X)))
    mask*=1.-(1-smooth(.98,1.64,np.hypot(d/.018,(Y-ey)/.009)))
    mask*=.91 if key in FEMALE or key=='blue' else .13
    mesh_attr(o,'paintMix',mask)
    shape(o,'Basis',neutral)
    for name,point in targets.items():
        pose=neutral+(form(point,key,cast)-raw_fit)
        if name=='smile':
            # Encourage an asymmetric lift of the lip corners and the
            # lower lid. Preserve contact at the centre of the mouth.
            lips=LANDMARKS[key][0]
            corner=bell(abs(X)-.019,.011)*bell(Y-lips,.014)*smooth(-.011,.011,Z-ez)
            pose[:,1]+=.0032*corner*(1.+.072*np.sign(X))
            pose[:,0]+=.00149*np.sign(X)*corner
            pose[:,2]+=.00184*bell(abs(X)-.043,.022)*bell(Y-ey+.028,.018)*smooth(.002,.008,Z-ez)
        shape(o,name,pose)
    for name,coords in variants(neutral,key,cast).items():
        shape(o,name,coords)
    from body_form import relaxed_hands
    shape(o,'relaxHands',relaxed_hands(neutral,key,cast,skin))
    bind(o,arm,*skin)
    # A non-destructive high-resolution editing and turntable surface.
    # The offline game uses the cage with the same animation keys.
    modifier(o,'特写细分','SUBSURF',levels=1,render_levels=1,show_viewport=True)
    return o

def eyes(col,key,cast,arm,image):
    _,_,sx,sy,_,_=LANDMARKS[key]
    for k,pivot in enumerate(cast['eyes']):
        p,ix,uv,_,_=raw_mesh(cast['iris'+str(k)])
        p=(p-pivot)*[sx,sy,1]+pivot
        p[:,1]+=.00036 if key in FEMALE else .0015
        m=paint('虹膜 · '+LABELS[key],'60402F',rough=.146)
        if len(m.node_tree.nodes)==2:
            nodes,links=m.node_tree.nodes,m.node_tree.links
            bs=nodes['Principled BSDF']
            tex=texture(image,nodes,links,-480,-231,'Eye','眼球覆盖')
            bs.inputs['Coat Weight'].default_value=.31
            coord=nodes.new('ShaderNodeUVMap')
            coord.uv_map='Eye'
            coord.location=(-1120,288)
            near=nodes.new('ShaderNodeMath')
            near.operation='MINIMUM'
            near.location=(-666,266)
            for i,center in enumerate(((.289,.29,0),(.706,.701,0))):
                distance=nodes.new('ShaderNodeVectorMath')
                distance.operation='DISTANCE'
                distance.inputs[1].default_value=center
                distance.location=(-878,350-i*178)
                links.new(coord.outputs[0],distance.inputs[0])
                links.new(distance.outputs['Value'],near.inputs[i])
            ramp=nodes.new('ShaderNodeValToRGB')
            ramp.location=(-417,302)
            table=ramp.color_ramp
            table.elements[0].color=(.007,.005,.011,1.)
            table.elements[1].color=(.626,.564,.536,1.)
            for t,shade in [(.043,'17101A'),(.058,'658EA7' if key=='blue' else '874E43'),
                            (.095,'26465D' if key=='blue' else '613A2E'),(.112,'291F2B'),(.126,'D8D3CA')]:
                table.elements.new(t).color=(*srgb(shade),1)
            links.new(near.outputs[0],ramp.inputs[0])
            links.new(ramp.outputs[0],bs.inputs[0])
            links.new(ramp.outputs[0],bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value=.155
            links.new(tex.outputs['Alpha'],bs.inputs['Alpha'])
        o=from_data(col,LABELS[key]+' · 眼球 '+str(k+1),p,ix,m)
        uv_apply(o,'Eye',uv)
        attach(o,arm,'head')
        o['pivot']=to_blender(pivot).tolist()

def environment(scene):
    c=link("摄影棚 · 三点布光")
    for name,pt,power,size,color in [
        ("柔光箱",(-2.1,-3.4,3.42),199,3.95,(1,.874,.793)),
        ("漫反射",(2.63,-2.4,2.25),85,3.6,(.777,.883,1.)),
        ("发丝轮廓光",(1.1,1.8,3.13),190,2.1,(1.,.828,.689))]:
        l=bpy.data.lights.new(name,'AREA')
        l.shape='DISK'
        l.size=size
        l.energy=power
        l.color=color
        a=add(c,name,l)
        a.location=pt
        a.rotation_euler=(Vector((0,0,1.413))-a.location).to_track_quat('-Z','Y').to_euler()
    camera=bpy.data.cameras.new('双莓岛 · 近景')
    camera.type='ORTHO'
    camera.ortho_scale=2.59
    scene.camera=add(c,'人物摄影机',camera)
    scene.camera.location=(0,-4.,1.03)
    scene.camera.rotation_euler=(radians(89),0,0)
    scene.render.resolution_x=1440
    scene.render.resolution_y=1200
    scene.render.resolution_percentage=100
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                v=area.spaces.active
                v.shading.color_type='MATERIAL'
                v.overlay.show_overlays=False
                v.clip_start=.01
                v.region_3d.view_location=(0,0,.931)
                v.region_3d.view_distance=2.49
                v.region_3d.view_rotation=(.70710678,.70710678,0,0)
                v.region_3d.view_perspective='ORTHO'


def npc_costume(col,key,arm,packet):
    data=packet[key]
    xyz=numbers(data["positions"],"<f4").reshape(-1,3)
    indices=numbers(data["faces"],"<u4").reshape(-1,3)
    rgb=numbers(data["colours"],"<f4").reshape(-1,3)
    material=paint(LABELS[key]+' · 岗位装','D0B690','surface',.64)
    bs=material.node_tree.nodes['Principled BSDF']
    attr=material.node_tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name='Uniform';attr.location=(-320,469)
    material.node_tree.links.new(attr.outputs[0],bs.inputs[0])
    obj=from_data(col,LABELS[key]+' · 职业服饰',xyz,indices,material)
    colour=obj.data.color_attributes.new('Uniform','FLOAT_COLOR','POINT')
    colour.data.foreach_set('color',np.column_stack((rgb,np.ones(len(rgb)))).astype(np.float32).ravel())
    weights=numbers(data["weights"],"<f4").reshape(-1,4)
    ids=numbers(data["bones"],"u1").reshape(-1,4)
    bind(obj,arm,ids,weights)

def studio_pose(arm):
    # A bent elbow, quiet asymmetry in the wrists, eyes toward the camera.
    # Poses are saved on the rig. The rest mesh can still be exported.
    k=arm['model']
    red=k in FEMALE
    def rotate(idx,angles):
        b=arm.pose.bones[JOINTS[idx]]
        ax,ay,az=angles
        q=Quaternion((1,0,0),ax) @ Quaternion((0,0,1),ay) @ Quaternion((0,-1,0),az)
        rel=b.bone.matrix_local.to_quaternion()
        b.rotation_quaternion=rel.inverted()@q@rel
    # Non-destructive display pose, matching the game's default looks.
    # Local Y follows each spine bone, and local Z is the chest depth.
    hips,chest,depth,size={
        'red':(.874,.802,.869,1.),'blue':(.876,.896,.918,1.024),
        'guide':(.874,.802,.869,1.),'host':(1.033,.977,1.061,1.022),
        'ranger':(.929,.867,.916,1.002),'coach':(.876,.896,.918,1.024)
    }[k]
    for j,scale in enumerate(((hips,1,1),(chest/hips,1,depth),(1/chest,1,1/depth),
                              (size*1.031,1.02,1.026))):
        arm.pose.bones[JOINTS[j]].scale=scale
    rotate(1,(.014,-.044 if red else .048,.019 if red else -.009))
    rotate(3,(.004,.081 if red else -.088,.023 if red else -.015))
    for idx,s in ((4,1),(10,-1)):
        rotate(idx,(.12+.033*s,-.083*s,s*(.231 if red else .164)))
        rotate(idx+1,(-.309-.052*s,.016*s,-.047*s))
        rotate(idx+2,(.037,.11*s,-.012*s))
        rotate(idx+3,(.011*s,s*.047,.008*s))
        rotate(idx+4,(.031,0,0))
        rotate(idx+5,(-.031,0,0))
    for o in arm.children:
        if o.get('part')=='human':
            keys=o.data.shape_keys.key_blocks
            cheek,jaw,profile={'red':(.138,-.508,-.111),'guide':(.433,.026,-.329),
                'host':(-.109,-.127,.513),'blue':(-.109,-.127,.513)}.get(k,(.041,.409,.34))
            keys['fullCheek'].value=cheek
            keys['jawLine'].value=.8*jaw
            keys['profile'].value=profile
            keys['blink'].value=.051
            keys['smile'].value=.245
            keys['relaxHands'].value=.93
        if o.hide_render:o.hide_set(True)
