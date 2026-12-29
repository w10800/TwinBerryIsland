"""Export Blender's actual evaluated meshes with UV, Mikk tangents and paint.
An optional command-line .blend path permits standalone re-export after edits.
"""
import base64, collections, hashlib, json, math, os, struct, sys
from pathlib import Path
for name in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS','BLIS_NUM_THREADS'):
    os.environ[name]='1'
import bpy, numpy as np
from mathutils import Vector
V=Vector
b64=lambda b:base64.b64encode(b).decode('ascii')
HERE=Path(__file__).resolve().parent
def game(v):return V((v.x,v.z,-v.y))
def squeeze(data):
    # Literal runs of 1..128 bytes, or a 4..131 byte copy up to 65535
    # bytes earlier in this surface. Data is local, not a stream over a network.
    out=bytearray()
    start=i=0
    last={}
    def emit(final):
        for j in range(start,final,128):
            length=min(128,final-j)
            out.append(length-1);out.extend(data[j:j+length])
    while i<len(data)-3:
        match=data[i:i+4]
        prev=last.get(match,-1)
        last[match]=i
        if prev<0 or i-prev>65535:
            i+=1
            continue
        count=4
        while count<131 and i+count<len(data) and data[prev+count]==data[i+count]:
            count+=1
        emit(i)
        out.append(count+124)
        out.extend((i-prev).to_bytes(2,'little'))
        i+=count
        start=i
    emit(len(data))
    return out

def planes(parts,width,ix):
    channels=np.frombuffer(parts,dtype=np.uint8).reshape((-1,width))
    tris=np.asarray(ix,dtype='<u2')
    d=np.diff(tris,prepend=0).astype('<u2')
    return channels.T.tobytes()+np.frombuffer(d.tobytes(),dtype=np.uint8).reshape((-1,2)).T.tobytes()

def image(name):
    img=bpy.data.images[name]
    assert img.colorspace_settings.name=='Non-Color'
    a=np.empty(len(img.pixels),dtype=np.float32)
    img.pixels.foreach_get(a)
    return (a.reshape((-1,4)).clip(0,1)*255).round().astype(np.uint8)
def limits(key):
    if key.startswith('cake'):return (.3670780062675476,.239,125000)
    if key.startswith('bun'):return (.22192099690437317,.197,125000)
    if key.startswith('loaf'):return (.1600407510995865,.301,100000)
    if key.startswith('bread'):return (.18408192694187164,.278,125000)
    raise ValueError(key)
def contacts(roots,graph):
    """Bake a small distance field from the *edited* model without a renderer.
    Four tiles share a linear texture. Bake proximity between adjacent fruits
    and whipped cream separately into their vertex colours in both tiers.
    """
    from mathutils.bvhtree import BVHTree
    atlas=np.full((256,256),255,dtype=np.uint8)
    islands={}
    neighbours={}
    for root in roots:
        key=root['sku']
        if key not in ('cake','cake2','loaf','bread'):continue
        cake=key.startswith('cake')
        objlist=[o for o in root.children_recursive if o.type=='MESH']
        def proximity(tags):
            positions=[];faces=[]
            for obj in objlist:
                if obj['part'] not in tags:continue
                ev=obj.evaluated_get(graph)
                geo=ev.to_mesh()
                geo.calc_loop_triangles()
                transform=root.matrix_world.inverted()@ev.matrix_world
                n=len(positions)
                positions.extend(game(transform@v.co) for v in geo.vertices)
                faces.extend(tuple(n+i for i in tri.vertices) for tri in geo.loop_triangles)
                ev.to_mesh_clear()
            assert positions and faces
            return BVHTree.FromPolygons(positions,faces,all_triangles=True),max(v.y for v in positions)
        if cake:
            channel=0 if key=='cake' else 1
            fruits=['bilberry','strawberry']
            neighbours[key]={'piping':proximity(fruits)[0],'fruit':proximity(['piping'])[0]}
            base=proximity(['frosting'])[1]
            tree=proximity(fruits+['piping'])[0]
            extent=.182
        else:
            channel=2 if key=='bread' else 3
            base=.016
            tree=proximity(['lamination','score'])[0]
            extent=.264 if key=='bread' else .315
        i0,j0=(channel%2)*128,(channel//2)*128
        islands[key]={'tag':'frosting' if cake else 'platter','span':extent,'x':i0+64,'z':j0+64}
        vals=np.zeros((128,128),np.float32)
        for j in range(128):
            z=(j-63.5)*extent/64
            for i in range(128):
                x=(i-63.5)*extent/64
                # Use the nearest true surface rather than an assumed
                # footprint or a projected disc of a fixed radius.
                dist=tree.find_nearest((x,base,z),.059)[3]
                if dist is not None:
                    vals[j,i]=(.45*math.exp(-(dist/.009)**2)+.18*math.exp(-(dist/.018)**2)) if cake else (
                                .61*math.exp(-(dist/.007)**2)+.24*math.exp(-(dist/.019)**2))
        if cake:
            # Keep the vertical icing skirt clear. A top contact fades
            # over the last 20 mm, before reaching the edge of the cake.
            z,x=(np.indices(vals.shape)-63.5)*(extent/64)
            radial=np.hypot(x+.014,z) if channel==0 else (abs(x-.014)**3+abs(z)**3)**(1/3)
            fade=np.clip((.146-radial)*50.,0.,1.)
            vals*=fade*fade*(3-2*fade)
        # One texel of softness. A blank gutter is shared by unmasked parts.
        for ax in (0,1):
            vals=vals*.64+.18*(np.roll(vals,1,ax)+np.roll(vals,-1,ax))
        vals[:2,:]=vals[-2:,:]=vals[:,:2]=vals[:,-2:]=0
        atlas[j0:j0+128,i0:i0+128]=np.rint(255*(1-vals)).astype(np.uint8)
    return atlas,islands,neighbours

def shade(key,part,p,neighbours):
    if key not in neighbours:return 1.
    if part in ('strawberry','bilberry'):probe=neighbours[key]['fruit']
    elif part=='piping':probe=neighbours[key]['piping']
    else:return 1.
    d=probe.find_nearest(p,.035)[3]
    if d is None:return 1.
    return 1-.208*math.exp(-(d/.010)**2)-.059*math.exp(-(d/.020)**2)

def export(here):
    nm=image('烘焙气孔 · 切线法线')
    rm=image('烘焙气孔 · 明暗与粗糙度')
    maps=np.hstack([nm[:,:2],rm[:,:2]])
    assert maps.shape==(128*128,4)
    payload={'map':b64(maps.tobytes()),'materials':{},'models':{}}
    for m in sorted(bpy.data.materials,key=lambda m:m.name):
        if 'finish' not in m:continue
        payload['materials'][m['finish']]=dict(title=m.name,rough=m['roughness'],metal=m['metalness'],relief=m['relief'])
    graph=bpy.context.evaluated_depsgraph_get()
    roots=sorted([o for o in bpy.data.objects if 'sku' in o],key=lambda o:o['sku'])
    atlas,islands,neighbours=contacts(roots,graph)
    payload['contacts']=b64(squeeze(atlas.tobytes()))
    payload['islands']=islands
    for root in roots:
        key=root['sku'];height,radius,scale=limits(key)
        mid=key.endswith('Mid')
        objgroups=collections.defaultdict(list)
        for obj in sorted(root.children_recursive,key=lambda o:(o.get('part',''),o.name)):
            if obj.type!='MESH':continue
            m=obj.data.materials[0]
            objgroups['shelf' if mid else m['finish']].append(obj)
        model=payload['models'][key]={'height':height,'scale':scale,'surfaces':[]}
        count=0
        for kind,objs in sorted(objgroups.items()):
            vertices={};indices=[];names=collections.Counter()
            for obj in objs:
                ev=obj.evaluated_get(graph)
                mesh=ev.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
                mesh.calc_loop_triangles()
                mesh.calc_tangents(uvmap=mesh.uv_layers.active.name)
                transform=root.matrix_world.inverted()@ev.matrix_world
                mat=transform.to_3x3()
                assert mat.determinant()>0
                normal=mat.inverted().transposed()
                paint=mesh.color_attributes['釉彩']
                assert paint.domain=='POINT'
                uv=mesh.uv_layers.active.data
                loops=[]
                edges=collections.Counter()
                local=key.removesuffix('Mid')
                shadow=[shade(local,obj['part'],game(transform@v.co),neighbours) for v in mesh.vertices]
                for i,loop in enumerate(mesh.loops):
                    p=game(transform@mesh.vertices[loop.vertex_index].co)
                    n=game(normal@mesh.corner_normals[i].vector).normalized()
                    t=game(mat@loop.tangent).normalized()
                    assert n.length>.99 and t.length>.99 and abs(n.dot(t))<.001,(obj.name,n,t)
                    assert -.0000001<=p.y<=height+1e-7 and hypot_xz(p)<radius,(obj.name,p)
                    vals=(round(p.x*scale),round(p.y*65535/height),round(p.z*scale),
                          *(round(x*127) for x in (*n,*t)),int(loop.bitangent_sign),
                          *(round(x*2048) for x in uv[i].uv),
                          *(round(x*255*shadow[loop.vertex_index]) for x in paint.data[loop.vertex_index].color_srgb[:3]))
                    if mid:
                        mat_code=obj.data.materials[0]['finish']
                        packed=struct.pack('<hHhbbbBBBB',*vals[:6],*vals[-3:],list(payload['materials']).index(mat_code))
                    else:
                        packed=struct.pack('<hHhbbbbbbbHHBBB',*vals)
                    loops.append(vertices.setdefault(packed,len(vertices)))
                for tri in mesh.loop_triangles:
                    assert tri.area>1.e-12,(obj.name,'collapsed',tri.area)
                    indices.extend(loops[l] for l in tri.loops)
                    for a,b in tri.edge_keys:edges[(a,b)]+=1
                assert all(v==2 for v in edges.values()),obj.name
                names[obj['part']]+=len(mesh.loop_triangles)
                ev.to_mesh_clear()
            assert len(vertices)<65535
            packed=squeeze(planes(b''.join(vertices),13 if mid else 20,indices))
            model['surfaces'].append(dict(kind=kind,n=len(vertices),count=len(indices),pieces=names,packed=b64(packed)))
            count+=len(indices)//3
        print(key,count,'triangles',len(model['surfaces']),'batches')
    out=here.parent/'甜点素材'/'plated103.js'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text('// Generated by 甜点工坊/pack.py. PBR source in 双莓岛·甜点工坊.blend.\nconst Plated103='+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    print('asset',out.stat().st_size,'bytes',hashlib.sha256(out.read_bytes()).hexdigest())
def hypot_xz(p):return math.hypot(p.x,p.z)
if __name__=='__main__':
    src=Path(sys.argv[-1]) if sys.argv[-1].endswith('.blend') else HERE/'双莓岛·甜点工坊.blend'
    bpy.ops.wm.open_mainfile(filepath=str(src.resolve()),load_ui=False)
    export(HERE)
