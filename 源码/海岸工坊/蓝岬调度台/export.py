"""Run with the project Blender Python. Re-open the editable source for a clean export."""
import bpy,math,struct,json,base64
from math import sqrt,cos,sin
from mathutils import Vector as V, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
from pathlib import Path
P=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(P/'Oar36.blend'),load_ui=False,use_scripts=False)
for c in bpy.data.collections:c.hide_viewport=False
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
bpy.context.view_layer.update()
for mode in ['NEAR','MID','BENCH']:
    bpy.ops.object.select_all(action='DESELECT')
    candidates=[obj for obj in scene.objects if obj.type=='MESH' and obj.name.startswith(mode+' / ')]
    for obj in candidates:
        obj.select_set(True)
        # Work on evaluated copies for glTF; keep the source quads/subdivision stack.
        m=obj.modifiers.new('Export triangulation','TRIANGULATE')
        m.quad_method='BEAUTY';m.ngon_method='BEAUTY'
        m.keep_custom_normals=True
        if mode=='NEAR':obj.location.x-=.921
    print(mode,len(candidates))
    assert candidates
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/(mode.lower()+'.glb')),export_format='GLB',use_selection=True,export_texcoords=True,export_normals=True,export_tangents=True,export_apply=True,export_extras=True,export_yup=True,export_materials='EXPORT',export_animations=False,export_cameras=False,export_lights=False,export_image_format='NONE')

def read(path):
    b=Path(path).read_bytes()
    assert b[:4]==b'glTF' and struct.unpack_from('<II',b,4)==(2,len(b))
    size=struct.unpack_from('<I',b,12)[0];meta=json.loads(b[20:20+size])
    assert not any('uri' in x for x in meta['buffers'])
    bin=b[28+size:]
    def acc(i):
        a=meta['accessors'][i];v=meta['bufferViews'][a['bufferView']]
        code={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']]
        dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        fmt=struct.Struct('<'+str(dim)+code)
        begin=v.get('byteOffset',0)+a.get('byteOffset',0)
        return [fmt.unpack_from(bin,begin+k*v.get('byteStride',fmt.size)) for k in range(a['count'])]
    for node in meta['nodes']:
        if 'mesh' not in node:continue
        assert not node.get('children') and not node.get('matrix')
        tra=V(node.get('translation',[0,0,0]))
        q=node.get('rotation',[0,0,0,1]);rot=Quaternion((q[3],*q[:3]))
        xf=Matrix.LocRotScale(tra,rot,V(node.get('scale',[1,1,1])))
        assert xf.determinant()>0
        for p in meta['meshes'][node['mesh']]['primitives']:
            assert p.get('mode',4)==4
            m=meta['materials'][p['material']];f=m['pbrMetallicRoughness']
            mats[m['name']]=[*[round(a,6) for a in f['baseColorFactor'][:3]],round(f.get('roughnessFactor',1),5),round(f.get('metallicFactor',1),5),m['extras']['grain']]
            idx=[u[0] for u in acc(p['indices'])]
            vs=[]
            for pos,n,uv,t in zip(*(acc(p['attributes'][k]) for k in ['POSITION','NORMAL','TEXCOORD_0','TANGENT'])):
                po=xf@V(pos);no=(xf.to_3x3().inverted().transposed()@V(n)).normalized();tg=(xf.to_3x3()@V(t[:3])).normalized()
                assert all(math.isfinite(a) for a in [*po,*no,*uv,*tg,t[3]])
                assert no.length>.99 and abs(t[3])==1
                # glTF image convention uses downward V, restored to game convention here.
                vs.append((po,no,(uv[0],1-uv[1]),tg,-t[3]))
            assert len(vs)>2 and len(idx)%3==0 and min(idx)>=0 and max(idx)<len(vs)
            yield node,m['name'],vs,idx
mats={}
buffers={k:list(read(k+'.glb')) for k in ['near','mid','bench']}
# The bake uses evaluated high-resolution upholstery in the source file.
# No light transport engine is invoked. Project the local high normals and
# estimate short-distance contact from a deterministic 12-direction fan.
for c in bpy.data.collections:c.hide_viewport=False
for o in bpy.context.scene.objects:
    if o.type!='MESH':continue
    for q in o.modifiers:
        if q.type=='SUBSURF' and o.get('loft36'):q.show_viewport=True
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
hi={};worldP=[];worldF=[]
for o in bpy.context.scene.objects:
    if o.type!='MESH' or not o.name.startswith(('NEAR /','BENCH /','REF /')):continue
    e=o.evaluated_get(deps);geo=e.to_mesh()
    ps=[]
    # NEAR is already centred during GLB export.
    dx=.921 if o.name.startswith('NEAR') and bpy.data.objects['NEAR / Cast spoke'].location.x>.6 else 0.
    for v in geo.vertices:
        q=e.matrix_world@v.co;ps.append(V((q.x-dx,q.z,-q.y)))
    fc=[tuple(t.vertices) for t in geo.polygons]
    if o.get('loft36'):hi[o.name.split(' / ')[1]]=BVHTree.FromPolygons(ps,fc)
    for a in ([0.] if not o.name.startswith('NEAR') else [-.921,.921]):
        n=len(worldP);worldP.extend(q+V((a,0,0)) for q in ps)
        worldF.extend(tuple(k+n for k in f) for f in fc)
    e.to_mesh_clear()
tree=BVHTree.FromPolygons(worldP,worldF)
def bake(p,n,key,whole):
    # Blend only well-oriented, nearby projected normals.
    if key in hi:
        q,N,k,dist=hi[key].find_nearest(p,.017)
        if q is not None and N.dot(n)>.44:n=n.lerp(N,.62).normalized()
    origin=p+V((0 if whole else .921,0,0))+n*.0016
    a=n.orthogonal().normalized();b=n.cross(a)
    ao=0.
    for i in range(12):
        t=i*2.39996;r=sqrt((i+.5)/12)
        ray=n*sqrt(1-r*r)+(a*cos(t)+b*sin(t))*r
        q,N,k,d=tree.ray_cast(origin,ray,.168)
        if d is not None:ao+=(1-min(d/.168,1))**1.7
    return n,max(90,round(255*(1-.65*ao/12)))
def oct8(n):
    x,y,z=n/(abs(n.x)+abs(n.y)+abs(n.z))
    if z<0:x,y=math.copysign(1-abs(y),x),math.copysign(1-abs(x),y)
    return round(x*127),round(y*127)
def b64(b):return base64.b64encode(b).decode()
manifest={'mats':list(mats.values()),'names':list(mats),'schema':1}
report={}
for kind,records in buffers.items():
    verts=bytearray();indices=[];layout=[];widths=[];dims=[]
    bounds={};minarea=1;nv=0;discard=0;projected=0
    omit={'Stem buckle','Grommet','Cable ferrule','Arm rail','Exposed tail','Display link','Power sleeve','Locking connector',
        'Pivot','Activity LED','VESA seat','Frame bead','Height collar','Key bed','Scroll rim','Scroll tyre','Piston cap','Palm rest',
        'Shell return','Mouse foot','Keyboard foot','Base gasket','Rear shell','Lumbar spring','Fork cap','Bound edge'}
    tag=lambda row:row[0]['name'].split(' / ')[1].split('.')[0] in omit
    short=None
    if kind=='mid':records=sorted(records,key=tag)
    for node,material,vs,idx in records:
        if kind=='mid' and short is None and tag((node,)):short=len(indices)
        k=node['name'].split(' / ')[1]
        pmin=[min(v[0][j] for v in vs) for j in range(3)]
        pmax=[max(v[0][j] for v in vs) for j in range(3)]
        bounds[k]=[[round(a,6) for a in r] for r in (pmin,pmax)]
        if node['extras'].get('batch36')=='key':
            layout.append([round((pmin[0]+pmax[0])*.5,6),round((pmin[2]+pmax[2])*.5,6),round(pmax[0]-pmin[0],6),node['extras']['legend'],list(mats).index(material)])
            continue
        start=nv;fmat=list(mats).index(material);positions=[]
        for p,n,uv,t,w in vs:
            N,ao=bake(p,n,k,kind=='bench');projected+=int(k in hi)
            t=(t-N*t.dot(N)).normalized()
            if t.length<.99:t=N.orthogonal().normalized()
            po=[round(x*16000) for x in p]
            assert max(map(abs,po))<=32767
            positions.append(V(po))
            uvq=[round(v*2048) for v in uv]
            verts.extend(struct.pack('<hhhbbbbbhhBB',*po,*oct8(N),*oct8(t),int(w),*uvq,fmat,ao))
            nv+=1
        for a,b,c in zip(idx[::3],idx[1::3],idx[2::3]):
            area=(positions[b]-positions[a]).cross(positions[c]-positions[a]).length
            if area<1:discard+=1;continue
            minarea=min(minarea,area/(2*16000**2));indices.extend((a+start,b+start,c+start))
    assert nv<65536
    manifest[kind]=[nv,b64(verts+struct.pack('<'+'H'*len(indices),*indices)),short or len(indices)]
    if layout:
        if kind=='near':manifest['keys']=layout
        else:assert layout==manifest['keys']
    report[kind]=dict(vertices=nv,triangles=len(indices)//3,collapsed=discard,minarea=minarea,baked=projected,bounds=bounds)
payload=json.dumps(manifest,separators=(',',':'),ensure_ascii=False)
src=(P/'runtime.js.in').read_text()
Path('workdesk36.js').write_bytes(src.replace('/*PACK36*/null',payload).encode('utf-8'))
print('PACK',len(manifest['keys']),[(k,r['vertices'],r['triangles'],r['collapsed'],r['baked']) for k,r in report.items()])
