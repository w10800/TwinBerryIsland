"""Reopen the artist master, evaluate modifiers at viewport level, emit offline bytes.
Set the viewport subdivision level only if changing LOD budgets. The final JS is
a single file before gateway10.js in build.py. No network dependency or glTF loader.
"""
from pathlib import Path
import bpy,base64,struct,json,math
import numpy as np
from mathutils import Vector
from collections import Counter

here=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(here/'湾心·潮痕寝具与旅钟.blend'),load_ui=False)
bpy.context.scene.render.threads_mode='FIXED'
bpy.context.scene.render.threads=1
deps=bpy.context.evaluated_depsgraph_get()
out={};report={}
def encode(data):return base64.b64encode(data).decode()
def octa(v):
    x,y,z=v
    d=abs(x)+abs(y)+abs(z)
    if d<1e-7:raise ValueError('missing shading vector')
    x/=d;y/=d
    if z<0:x,y=math.copysign(1-abs(y),x),math.copysign(1-abs(x),y)
    return round(x*127),round(y*127)
def game(v):return (v.x,v.z,-v.y)
mats=sorted([m for m in bpy.data.materials if '配色' in m],key=lambda m:m.name)
def properties(m):
    p=m.node_tree.nodes.get('Principled BSDF')
    return [*[round(c,6) for c in m.diffuse_color[:3]],round(p.inputs['Roughness'].default_value,4),
            round(p.inputs['Metallic'].default_value,4),int(m['配色']),int(m['提花'])]
out['palette']=[properties(m) for m in mats]

# Read the shape in Blender before exporting the rest form. Vertex order and
# topology are locked to the game mesh at the same viewport subdivision level.
posed={};keyed=[];out['pose']={}
for obj in bpy.data.objects:
    if obj.type!='MESH' or not obj.data.shape_keys:continue
    k=obj.data.shape_keys.key_blocks.get('近侧 · 晚潮')
    if not k:continue
    keyed.append((obj,k));k.value=1.
deps.update()
for obj,k in keyed:
    ev=obj.evaluated_get(deps)
    me=ev.to_mesh(preserve_all_data_layers=True,depsgraph=deps)
    me.transform(obj.parent.matrix_world.inverted()@ev.matrix_world)
    me.calc_loop_triangles();me.calc_tangents(uvmap='Grain')
    # Target position in the same quantized space, plus the new basis.
    arr=[]
    for lp in me.loops:
        co=game(me.vertices[lp.vertex_index].co)
        t=lp.tangent
        if t.length<.55:t=lp.normal.orthogonal().normalized()
        arr.append((tuple(round(f*8192) for f in co),
                   *octa(game(lp.normal)),*octa(game(t)),lp.vertex_index,lp.bitangent_sign<0))
    posed[obj.name]=arr
    ev.to_mesh_clear()
for obj,k in keyed:k.value=0.
deps.update()
for col in sorted(bpy.data.collections,key=lambda c:c.name):
    if 'export' not in col:continue
    key=col['export']
    scale=8192 if key.startswith(('twin','king')) else 40000 if key=="porcelain" else 200000
    tab={};buf=bytearray();indices=[];pts=[];errors=[];sizes=Counter();uvs=[]
    blocks=[];active=0;counts=Counter()
    fn='<hhhbbbbhhhhBB'
    assert struct.calcsize(fn)==20
    root=next(o for o in col.objects if o.type=='EMPTY')
    for obj in sorted(col.objects,key=lambda ob:ob.name):
        if obj.type!='MESH':continue
        ev=obj.evaluated_get(deps)
        me=ev.to_mesh(preserve_all_data_layers=True,depsgraph=deps)
        me.transform(root.matrix_world.inverted()@ev.matrix_world)
        me.calc_loop_triangles()
        me.calc_tangents(uvmap='Grain')
        target=posed.get(obj.name)
        ids=[mats.index(m.original) for m in me.materials]
        a=me.attributes['Contact'].data;uv=me.uv_layers['Grain'].data;st=me.uv_layers.get('Motif')
        records={}
        for tri in me.loop_triangles:
            face=[]
            mi=ids[tri.material_index]
            for k in tri.loops:
                if (k,mi) not in records:
                    loop=me.loops[k]
                    j=loop.vertex_index
                    pos=tuple(round(i*scale) for i in game(me.vertices[j].co))
                    n=loop.normal;t=loop.tangent
                    if t.length<.55:t=n.orthogonal().normalized()
                    geom=(*pos,*octa(game(n)),*octa(game(t)))
                    u,v=uv[k].uv;uu,vv=st.data[k].uv if st else (0,0)
                    ao=round(max(0,min(1,a[j].value))*255)
                    flags=mi+(128 if loop.bitangent_sign<0 else 0)
                    vals=(*geom,round(u*2048),round(v*2048),round(uu*4096),round(vv*4096),ao,flags)
                    if vals not in tab:
                        tab[vals]=len(tab)
                        pts.append(Vector([i/scale for i in pos]))
                        uvs.append((u,v))
                        buf.extend(struct.pack(fn,*vals))
                        if target:
                            where,nx,ny,tx,ty,vertex_id,negative=target[k]
                            assert vertex_id==j and negative==(loop.bitangent_sign<0),(key,obj.name,k)
                            delta=tuple(x-y for x,y in zip(where,pos))
                            if any(delta) or (nx,ny,tx,ty)!=geom[3:]:
                                if not blocks or blocks[-1][0]+len(blocks[-1][1])//10!=tab[vals]:
                                    blocks.append((tab[vals],bytearray()))
                                blocks[-1][1].extend(struct.pack('<hhhbbbb',*delta,nx,ny,tx,ty))
                                active+=1
                                counts[obj.name.split('.')[0]]+=1
                    records[(k,mi)]=tab[vals]
                face.append(records[(k,mi)])
            a0,b0,c0=(pts[i] for i in face)
            area=(b0-a0).cross(c0-a0).length*.5
            if area<=1e-12:errors.append((obj.name,'zero area',tri.index))
            indices.extend(face)
            sizes[obj.name.split('.')[0]]+=1
        ev.to_mesh_clear()
    if errors:raise ValueError((key,len(errors),errors[:12]))
    assert len(tab)<65535
    buf.extend(struct.pack('<'+'H'*len(indices),*indices))
    out[key]=[scale,len(tab),encode(buf)]
    report[key]={'vertices':len(tab),'triangles':len(indices)//3,'bytes':len(buf),
                 'bounds':[[round(float(v),6) for v in f(np.array(pts),axis=0)] for f in (np.min,np.max)],
                 'uv':[[round(float(v),6) for v in f(np.array(uvs),axis=0)] for f in (np.min,np.max)],
                 'parts':sizes}
    if active:
        out['pose'][key]=[[start,encode(b)] for start,b in blocks]
        report[key]['posedVertices']=active
        report[key]['posedPieces']=counts
    print(key,len(tab),len(indices)//3,len(buf),active)
assert sorted(out['pose'])==['twin0','twin1']
def channel(name,idx):
    im=bpy.data.images[name];f=np.empty(len(im.pixels),dtype=np.float32)
    im.pixels.foreach_get(f)
    return np.clip(np.round(f[idx::4]*255),0,255).astype(np.uint8)
ch=np.stack([channel('平纹 · 法线',0),channel('平纹 · 法线',1),channel('平纹 · 糙度',1)],1)
out['grain']=encode(ch.tobytes())
out['tide']=encode(channel('潮痕 · 提花选纬',0).tobytes())
report['textures']={'sample':np.stack([ch.min(0),ch.max(0)],0).tolist(),'tide':len(out['tide'])}
assert len(out['palette'])<128
body=(here/'bayLinen103.template.js').read_text()
assert body.count('/*woven103*/{}')==1
(here.parent/'bayLinen103.js').write_text(body.replace('/*woven103*/{}',json.dumps(out,ensure_ascii=False,separators=(',',':'))))
(here/'mesh-report.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
