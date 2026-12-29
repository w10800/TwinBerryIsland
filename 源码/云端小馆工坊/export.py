"""Bake both service plans from the saved Blender master. No GPU, external files or network."""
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


from mathutils.bvhtree import BVHTree
from struct import Struct
src=Path(sys.argv[1]) if len(sys.argv)>1 else HERE/'云端小馆·分餐与制饮.blend'
dst=Path(sys.argv[2]) if len(sys.argv)>2 else HERE.parent/'galley44.js'
bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
s=bpy.context.scene
s.render.threads_mode='FIXED'
s.render.threads=1
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
# All source geometries are authored Z-up. Rotation to +Y up is proper (preserves handedness).
def basis(p):return (p.x,p.z,-p.y)
def octa(v):
    x,y,z=basis(v)
    d=abs(x)+abs(y)+abs(z)
    if d<.0001:raise ValueError('Empty frame')
    x/=d;y/=d
    if z<0:x,y=(1-abs(y))*(-1 if x<0 else 1),(1-abs(x))*(-1 if y<0 else 1)
    return (round(x*127),round(y*127))
def linear_to_srgb(f):return round(255*(f*12.92 if f<.0031308 else (1.055*f**(1/2.4)-.055)))
materials=[];attrs=[]
for m in sorted((m for m in bpy.data.materials if m.users>0),key=lambda m:m.name):
    bsdf=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    color=[linear_to_srgb(f) for f in bsdf.inputs['Base Color'].default_value[:3]]
    attrs.append([*color,round(255*bsdf.inputs['Roughness'].default_value),round(255*bsdf.inputs['Metallic'].default_value),
                  int(m.get('GalleyFinish',0)),int(m.get('GalleyDecal',0))])
    materials.append(m)
assert len(materials)<128
# CPU proximity in local coordinates. Neither room lighting nor normal data is
# packed into the albedo. Keep both original plans in one shared texture.
shift=[1,3,0,-3,-1]
STEP=2.287
TOP=1.0745
trees=[([],[]),([],[]),([],[])]
units=[]
report={'source':src.name,'version':bpy.app.version_string,'units':{},'bounds':{},'layers':[],'materials':{m.name:c for m,c in zip(materials,attrs)}}
# Assemble all reduced cages in one temporary dependency-graph update.
# The saved .blend always keeps the complete editable forms. Protect the
# outer and lower bearing planes of every individual reduced object.
authored=sorted((o for o in s.objects if o.type=='MESH' and not o.hide_render),key=lambda o:(o['装配'],o.name))
coarse=[]
for o in authored:
    if o['GalleyLayer']!=0:continue
    q=o.copy();s.collection.objects.link(q)
    q['GalleyLayer']=4
    faces=sum(len(p.vertices)-2 for p in o.data.polygons)
    srcPts=[o.matrix_world@v.co for v in o.data.vertices]
    bounds=[(min(p[i] for p in srcPts),max(p[i] for p in srcPts))for i in range(3)]
    ratio=max(.145,min(1.,22/faces))
    if o.name.startswith(('石台','深槽','加热 · 可拆','冷柜 · 机仓','保温灯 · 铜罩')):ratio=max(.35,ratio)
    if ratio<1:
        mod=q.modifiers.new('候机厅 · 远景轮廓','DECIMATE')
        mod.decimate_type='COLLAPSE';mod.ratio=ratio;mod.use_collapse_triangulate=True
    coarse.append((q,bounds))
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
for o,limits in [(o,None) for o in authored]+coarse:
    obj=o.evaluated_get(deps)
    me=obj.to_mesh(preserve_all_data_layers=True,depsgraph=deps)
    me.transform(obj.matrix_world)
    if limits:
        for i,(lo,hi) in enumerate(limits):
            a=min(v.co[i]for v in me.vertices);b=max(v.co[i]for v in me.vertices)
            if b-a>.000001 and hi-lo>.000001:
                for v in me.vertices:v.co[i]=lo+(v.co[i]-a)*(hi-lo)/(b-a)
    if obj.matrix_world.to_3x3().determinant()<0:me.flip_normals()
    if any(p.loop_total>4 for p in me.polygons):
        import bmesh
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]);bm.to_mesh(me);bm.free()
    me.update();me.calc_loop_triangles()
    bay=o.parent['Bay'];layer=o['GalleyLayer']
    assert -2<=bay<=2 and 0<=layer<=4
    title=o.parent.name
    co=[v.co.copy() for v in me.vertices]
    bounds=report['bounds'].setdefault(title,[[100.]*3,[-100.]*3])
    for p in co:
        for i,v in enumerate(game(p)):
            bounds[0][i]=min(bounds[0][i],round(v,6));bounds[1][i]=max(bounds[1][i],round(v,6))
    if layer!=4:report['units'][title]=report['units'].get(title,0)+1
    assert all(math.isfinite(v)for p in co for v in p)
    for wing in range(2):
        offset=wing*STEP*shift[bay+2]
        if any(abs(p.x+offset)>6.081 or abs(p.y)>.55805 or p.z<-.0001 or p.z>2.38 for p in co):raise ValueError(('envelope',o.name))
    if layer not in (2,4):
        tri=[tuple(t.vertices)for t in me.loop_triangles]
        def add(which,move=0):
            pts,faces=trees[which];count=len(pts)
            pts.extend((p.x+move,p.y,p.z) for p in co)
            faces.extend((count+a,count+b,count+c)for a,b,c in tri)
        add(0)
        if not title.startswith('00') and min(p.z for p in co)<TOP+.201:
            add(1);add(2,STEP*shift[bay+2])
    units.append((o,obj,me,co,bay,layer,title))
world,west,east=[BVHTree.FromPolygons(pts,tri,all_triangles=True)for pts,tri in trees]
W,H=896,80
ao=bytearray()
for tree in [west,east]:
    for j in range(H):
        y=.558-(j+.5)*1.116/H
        for i in range(W):
            x=-6.0805+(i+.5)*12.161/W
            d=tree.find_nearest((x,y,TOP+.001),.157)[3]
            strength=0 if d is None else .51*math.exp(-(d/.029)**2)+.26*math.exp(-(d/.091)**2)
            ao.append(round(255*(1.-strength)))

assert ao[:W*H]!=ao[W*H:] and min(ao)<92 and max(ao)==255
# Nine UV islands for tray feet, pastries and individual bottles. Map
# the real shelf faces, so east/west layouts reuse the very same shadows.
deckW,deckH=288,92
atlasH=2*H+3*deckH
atlas=bytearray([255])*(W*atlasH);atlas[:len(ao)]=ao
fields=[]
for shelf in range(1,10):
    pts=[p for o,obj,me,co,bay,l,title in units if o.get('Shelf')==shelf for p in co]
    x,z,_=[min(p[i] for p in pts) for i in range(3)];u,w,h=[max(p[i] for p in pts) for i in range(3)]
    margin=.029
    x-=margin;u+=margin;z-=margin;w+=margin
    tray=[];tris=[]
    for o,obj,me,co,bay,l,title in units:
        if l in (2,4) or o.get('Shelf')==shelf:continue
        low=min(p.z for p in co)
        if low<h-.004 or low>h+.06:continue
        if all(p.x<x or p.y<z or p.x>u or p.y>w for p in co):continue
        start=len(tray);tray+=co
        tris.extend(tuple(start+i for i in t.vertices) for t in me.loop_triangles)
    assert tris,('no stock',shelf)
    tree=BVHTree.FromPolygons(tray,tris,all_triangles=True)
    left=8+((shelf-1)%3)*deckW;top=2*H+((shelf-1)//3)*deckH
    for j in range(deckH):
        for i in range(deckW):
            dx=x+(u-x)*(i+.5)/deckW;dz=w-(w-z)*(j+.5)/deckH
            d=tree.find_nearest((dx,dz,h+.001),.073)[3]
            if d is None:continue
            shadow=.49*math.exp(-(d/.013)**2)+.32*math.exp(-(d/.043)**2)
            atlas[(top+j)*W+left+i]=round(255*(1.-shadow))
    fields.append([round(q,7) for q in (left/W,top/atlasH,deckW/(u-x)/W,deckH/(w-z)/atlasH,x,-w,h)])
contacts=[W,atlasH,H,b64(squeeze(bytes(atlas))),fields]
report['contact']=[W,atlasH,len(fields),min(ao),max(ao),hashlib.sha256(atlas).hexdigest()]
# A cosine-weighted, deterministic hemisphere fits all light levels. Sample
# shared corners only once. Keep optical cover glass out of ambient shadow.
rays=[]
for k in range(16):
    z=(k+.5)/16;u=math.sqrt(1-z);a=k*2.3999632297
    rays.append((u*math.cos(a),u*math.sin(a),math.sqrt(z)))
cache={}
def darkening(p,n):
    key=tuple(round(x*20000)for x in p)+tuple(round(x*32)for x in n)
    if key in cache:return cache[key]
    a=n.orthogonal().normalized();b=n.cross(a);at=p+n*.0015;hits=0.
    for u,v,w in rays:
        d=world.ray_cast(at,a*u+b*v+n*w,.202)[3]
        if d is not None:hits+=(1.-d/.202)**1.5
    cache[key]=round(255*(1.-hits*.66/len(rays)))
    return cache[key]

# Interleave 17-byte records for building, then encode individual byte
# planes and differential indices as in the island's offline pastry pack.
fmt=Struct('<3h4b2hBBB')
assert fmt.size==17
layers=[]
for l in range(5):
    verts={};ids=[];bays=[];faults=[];tally=collections.Counter();bad=[]
    for o,obj,me,coords,bay,layer,title in units:
        if l!=layer:continue
        if not bays or bay!=bays[-1][1]:bays.append([len(verts),bay])
        me.calc_tangents(uvmap='GalleyUV');me.calc_loop_triangles();uv=me.uv_layers['GalleyUV'].data
        mats=[materials.index(m.original) for m in me.materials]
        keys=[]
        for i,loop in enumerate(me.loops):
            p=coords[loop.vertex_index];n=loop.normal.copy();t=loop.tangent.copy()
            if abs(n.length-1)>.006 or abs(t.length-1)>.006 or abs(n.dot(t))>.009:
                faults.append([o.name,'tangent',n.length,t.length,n.dot(t)])
            x,y,z=game(p)
            P=(round(5200*x),round(19000*(y-1.)),round(56000*z))
            tc=[round(v*1024) for v in uv[i].uv]
            if max(abs(v) for v in (*P,*tc))>32767:raise ValueError((o.name,'quantisation',P,tc))
            occ=255 if layer==2 else darkening(p,n)
            keys.append((P,octa(n),octa(t),tc,128 if loop.bitangent_sign<0 else 0,occ))
        for tri in me.loop_triangles:
            mid=mats[tri.material_index]
            if (attrs[mid][5]==7)!=(l==2):raise ValueError(('glass',o.name))
            pieces=[keys[i] for i in tri.loops]
            a,b,c=[V(p[0]) for p in pieces]
            if (b-a).cross(c-a).length<.5:
                bad.append(o.name);continue
            tally[title]+=1
            for p,n,t,uvs,sign,dark in pieces:
                code=fmt.pack(*p,*n,*t,*uvs,mid+sign,dark,o.get("Shelf",0))
                key=(bay,code)
                if key not in verts:verts[key]=len(verts)
                ids.append(verts[key])
        obj.to_mesh_clear()
    if faults or len(bad)>30:
        print('diagnostic',faults[:6],len(faults),'removed',len(bad),collections.Counter(bad))
        raise ValueError('Invalid tangent or triangle')
    assert len(verts)<65536 and len(ids)%3==0,(l,len(verts),len(ids)//3)
    data=planes(b''.join(k[1]for k in verts),17,ids)
    packed=squeeze(data)
    layers.append([len(verts),len(ids),bays,b64(packed)])
    report['layers'].append({'vertices':len(verts),'triangles':len(ids)//3,'discarded':dict(collections.Counter(bad)),'packedBytes':len(packed),
        'sha256':hashlib.sha256(data).hexdigest(),'sections':dict(tally)})
    print(l,len(verts),len(ids)//3,len(packed),len(bad),flush=True)
report['ambientSamples']=len(cache)
template=HERE/'galley44.template.js'
if template.exists():
    text=template.read_text()
    for label,block in [('palette',attrs),('shift',shift),('layers',layers),('contacts',contacts)]:
        tag='/*'+label+'*/[]';assert text.count(tag)==1,tag
        text=text.replace(tag,json.dumps(block,separators=(',',':')))
    dst.write_text(text)
    report['size']=dst.stat().st_size;print(dst,report['size'])
(HERE/'geometry.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
