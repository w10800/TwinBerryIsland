"""Re-export edited assets. No renderer, network or image dependencies."""
from pathlib import Path
import subprocess, sys

base=Path(__file__).resolve().parents[1]
if "--stage" not in sys.argv:
    # The original module header names this entry point. Keep it usable directly.
    raise SystemExit(subprocess.call([sys.executable,"-B",base.parent/"复导.py",
                                      "--only",base.name,*sys.argv[1:]],cwd=base))

import bpy,bmesh,json,math,base64,struct
from mathutils import Vector as V, Matrix
from mathutils.bvhtree import BVHTree
bpy.ops.wm.open_mainfile(filepath=str(base/'潮架四品.blend'),load_ui=False,use_scripts=False)
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
bpy.context.preferences.edit.use_global_undo=False
work=[c for c in scene.collection.children if 'asset36' in c]
colors={}
mats={}
def simple(m):
    if m.name not in mats:
        assert m.get('finish36') is not None, 'Give new materials a finish36 code and a Principled material.'
        key=m.name.split(' • ')[0]
        c=tuple(m.diffuse_color)
        assert key not in colors
        colors[key]=[m.name,list(c[:3]),m.roughness,m.metallic,m['finish36']]
        pm=bpy.data.materials.new('Fair36_'+key);pm.diffuse_color=c
        pm.use_nodes=True;bs=pm.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=c
        bs.inputs['Metallic'].default_value=m.metallic;bs.inputs['Roughness'].default_value=m.roughness
        if m['finish36']==4:
            bs.inputs['Emission Color'].default_value=c;bs.inputs['Emission Strength'].default_value=.29
        mats[m.name]=pm
    return mats[m.name]
def occlusion(me):
    # 7 deterministic cosine samples per vertex, maximum reach 35 mm.
    # The counter plane contributes once. Store a linear factor, not a shadow image.
    bvh=BVHTree.FromPolygons([v.co for v in me.vertices],[f.vertices[:] for f in me.polygons],all_triangles=True)
    samples=[]
    for k in range(7):
        r=math.sqrt((k+.5)/7);samples.append((r*math.cos(2.39996*k),r*math.sin(2.39996*k),math.sqrt(1-r*r)))
    attr=me.color_attributes.new('Contact36','FLOAT_COLOR','POINT')
    for i,v in enumerate(me.vertices):
        n=v.normal.normalized();u=n.orthogonal().normalized();t=n.cross(u);o=v.co+n*.00018
        occ=0.
        for a,b,c in samples:
            ray=u*a+t*b+n*c
            _,_,_,hit=bvh.ray_cast(o,ray,.035)
            if ray.z<-.002 and o.z>=0:hit=min(hit or .035,-o.z/ray.z)
            if hit:occ+=max(0,1.-hit/.035)**1.65
        ao=max(.46,1.-.46*occ/7-.095*max(0,1-v.co.z/.009))
        attr.data[i].color=(ao,ao,ao,1)
    me.color_attributes.active_color_index=0
def emit(c,tier):
    asset=c['asset36'];offset=V(c['origin36'])
    bpy.ops.object.select_all(action='DESELECT')
    group=[];faces=[];verts=[];uv=[];indices=[];slots=[]
    dep=bpy.context.evaluated_depsgraph_get()
    for o in sorted(c.objects,key=lambda o:o.name):
        if o.type!='MESH' or o.hide_render:continue
        matrix=Matrix.Translation(-offset)@o.matrix_world
        assert matrix.to_3x3().determinant()>0, 'Apply mirrors and recalculate normals before export.'
        evaluated=o.evaluated_get(dep);me=evaluated.to_mesh()
        assert me.uv_layers.active, o.name
        i0=len(verts);verts.extend([matrix@v.co for v in me.vertices])
        for p in me.polygons:
            faces.append([i0+i for i in p.vertices])
            mat=simple(me.materials[p.material_index])
            if mat not in slots:slots.append(mat)
            indices.append(slots.index(mat))
            uv.extend([x for j in p.loop_indices for x in me.uv_layers.active.data[j].uv])
        evaluated.to_mesh_clear()
    obj_name=asset+'_'+tier
    g=bpy.data.meshes.new(obj_name);g.from_pydata(verts,[],faces)
    for mat in slots:g.materials.append(mat)
    g.uv_layers.new(name='ArtUV').data.foreach_set('uv',uv)
    for i,p in enumerate(g.polygons):p.use_smooth=True;p.material_index=indices[i]
    g.update()
    o=bpy.data.objects.new(obj_name,g);scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    if tier=='mid':
        dec=o.modifiers.new('Mid silhouette','DECIMATE');dec.ratio=.42
        dec.use_collapse_triangulate=True
        bpy.ops.object.modifier_apply(modifier=dec.name);g=o.data
    bm=bmesh.new();bm.from_mesh(g)
    bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='BEAUTY')
    bad=[f for f in bm.faces if f.calc_area()<1e-11]
    if bad:bmesh.ops.delete(bm,geom=bad,context='FACES')
    bm.to_mesh(g);bm.free();g.update()
    occlusion(g)
    target=Path.cwd()/(obj_name+'.glb')
    result=bpy.ops.export_scene.gltf(filepath=str(target),use_selection=True,
        export_format='GLB',export_texcoords=True,export_normals=True,export_tangents=True,
        export_yup=True,export_animations=False,export_image_format='NONE',export_vertex_color='ACTIVE',
        export_cameras=False,export_lights=False,export_copyright='Original art for 双莓岛')
    assert result=={'FINISHED'}
    print(obj_name,'objects',len(c.objects),'triangles',len(g.polygons),'bytes',target.stat().st_size)
    bpy.data.objects.remove(o,do_unlink=True);bpy.data.meshes.remove(g)
for c in work:
    for t in ['near','mid']:emit(c,t)
palette=colors


# Convert the eight GLBs to the game's quantized streams.
export=Path.cwd()
def chunks(path):
    b=path.read_bytes()
    magic,version,total,n,k=struct.unpack_from('<4sIII4s',b)
    assert (magic,version,total,k)==(b'glTF',2,len(b),b'JSON')
    g=json.loads(b[20:20+n])
    nb,k=struct.unpack_from('<I4s',b,20+n);raw=b[n+28:]
    assert k==b'BIN\0' and len(raw)==nb and len(g['buffers'])==1
    assert len(g['nodes'])==1 and len(g['meshes'])==1
    assert not set(g['nodes'][0])&{'matrix','translation','scale','rotation'}
    def read(index):
        a=g['accessors'][index];v=g['bufferViews'][a['bufferView']]
        kind=a['componentType'];format={5121:'B',5123:'H',5125:'I',5126:'f'}[kind]
        fmt='<'+format*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        size=struct.calcsize(fmt);step=v.get('byteStride',size)
        start=v.get('byteOffset',0)+a.get('byteOffset',0)
        assert start+step*(a['count']-1)+size<=min(nb,v.get('byteOffset',0)+v['byteLength'])
        rows=[struct.unpack_from(fmt,raw,start+step*j) for j in range(a['count'])]
        if a.get('normalized'):rows=[tuple(x/((1<<(8*struct.calcsize(format)))-1) for x in row) for row in rows]
        return rows
    for p in g['meshes'][0]['primitives']:
        assert p.get('mode',4)==4
        key=g['materials'][p['material']]['name'].split('_')[-1]
        a=p['attributes']
        arrays=[read(a[k]) for k in ['POSITION','NORMAL','TEXCOORD_0','TANGENT','COLOR_0']]
        idx=[i[0] for i in read(p['indices'])]
        assert len(set(map(len,arrays)))==1 and 0<=min(idx)<=max(idx)<len(arrays[0]) and len(idx)%3==0
        yield key,list(zip(*arrays)),idx
def dot(a,b):return sum(k*v for k,v in zip(a,b))
def area(p,q,r):
    a=[i-j for i,j in zip(q,p)];b=[i-j for i,j in zip(r,p)]
    return max(0,dot(a,a)*dot(b,b)-dot(a,b)**2)**.5/2
def octa(n):
    x,y,z=[i/sum(map(abs,n)) for i in n]
    if z<0:x,y=math.copysign(1-abs(y),x),math.copysign(1-abs(x),y)
    return [round(127*u) for u in (x,y)]
def enc(b):return base64.b64encode(b).decode('ascii')
def pack(path):
    entries=[];indices=[]
    for k,points,idx in chunks(path):
        indices.extend(i+len(entries) for i in idx)
        for p,n,uv,t,color in points:
            assert all(map(math.isfinite,(*p,*n,*uv,*t,*color)))
            assert abs(dot(n,n)-1)<.004 and abs(dot(t,t)-2)<.004 and abs(dot(n,t))<.003,(k,p,n,t)
            assert abs(t[3])==1 and min(uv)>-.05 and max(uv)<1.05 and .41<color[0]<=1.00001
            entries.append((p,n,uv,t,list(palette).index(k),round(color[0]*255)))
    assert len(entries)<65535
    lo=[min(r[0][i] for r in entries) for i in range(3)]
    d=[max(r[0][i] for r in entries)-lo[i] for i in range(3)]
    assert min(d)>0 and max(d)<.73
    out=bytearray();test=[]
    for p,n,uv,t,k,ao in entries:
        pos=[round((a-b)*65535/c) for a,b,c in zip(p,lo,d)]
        test.append(tuple(round(v*c/65535,9)+b for v,b,c in zip(pos,lo,d)))
        out.extend(struct.pack('<3H2H4bBB',*pos,*[round((v+.05)/1.1*65535) for v in uv],*octa(n),*octa(t[:3]),k+(128 if t[3]<0 else 0),ao))
    smallest=min(area(*(test[i] for i in indices[j:j+3])) for j in range(0,len(indices),3))
    assert smallest>1.e-12,(path,smallest)
    rec={'size_m':[round(v,6) for v in d],'min_m':[round(v,6) for v in lo],'vertices':len(entries),'triangles':len(indices)//3,
         'min_area_m2':float('%.5g'%smallest)}
    print(path.stem,rec['size_m'],len(entries),len(indices)//3,'tri')
    return rec,[lo,d,enc(out),enc(struct.pack('<%dH'%len(indices),*indices))]
records={};data={}
for f in sorted(export.glob('*.glb')):
    records[f.stem],data[f.stem]=pack(f)
pal=[[round(x,6) for x in (c+[r,m,k])] for _,c,r,m,k in palette.values()]
render=(base/'runtime.js.in').read_text()
game=render.replace('/*GLB36*/',json.dumps(data,separators=(',',':'))).replace('/*MATS36*/',json.dumps(pal,separators=(',',':')))
(export/'fairKit36.js').write_bytes(game.encode('utf-8'))
print('runtime',len(game.encode('utf8')))
