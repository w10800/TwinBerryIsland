"""监督组校尺工坊的米制几何与 GLB 导出，共用根节点和材质表。"""
from pathlib import Path
from math import pi,sin,cos,sqrt,atan2,exp
import json,sys,struct,math,os
import bpy,bmesh
from mathutils import Vector as V
HERE=Path(__file__).resolve().parent.parent
OUT=HERE/'成品'; OUT.mkdir(parents=True,exist_ok=True)
REPORT=HERE/'校验'; REPORT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene;scene.name='10.4 · 真尺度校尺'
scene.render.threads_mode='FIXED';scene.render.threads=1
scene.unit_settings.system='METRIC';scene.unit_settings.length_unit='METERS';scene.unit_settings.scale_length=1
def linear(x):
    x=x/255
    return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
pal={
 'birch':('温榉 · 台面','DFAD6F',.49,.02),'edge':('桦木层积 · 封边','A5643B',.48,.036),
 'sage':('灰绿 · 粉末涂装','497D75',.43,.215),'slate':('墨青 · 烤漆','22464A',.42,.22),
 'mist':('暖灰白 · 亚光','E6E7DB',.43,.09),'nickel':('拉丝镍','B0B7B4',.29,.75),
 'rubber':('橡胶','243138',.73,.01),'brake':('锁定踏片','C55132',.49,.055),
 'jade':('湖青 · 扶手','288681',.32,.067),'pale':('防护板 · 雾青','ADD6CB',.41,.052),
 'sheet':('漂白棉','EFEFE9',.85,0),'quilt':('水雾色被面','91C1BF',.92,0),
 'wheat':('朱砂色 · 配件','C96941',.5,.06),'honey':('蜜黄色 · 配件','E1A33E',.53,.04),
 'grape':('蓝灰 · 软座','64758E',.81,0),'ghost':('测量辅助 · 海蓝','3998AD',.65,.05)}
def material(k):
    name,t,r,m=pal[k]
    MA=bpy.data.materials.get(name)
    if MA:return MA
    MA=bpy.data.materials.new(name); MA.use_nodes=True
    col=tuple(linear(x) for x in bytes.fromhex(t))+(1,)
    MA.diffuse_color=col;MA.roughness=r;MA.metallic=m;MA['palette']=k
    shader=MA.node_tree.nodes.get('Principled BSDF')
    for prop,value in [('Base Color',col),('Metallic',m),('Roughness',r)]:shader.inputs[prop].default_value=value
    return MA
def B(p):return V((p[0],-p[2],p[1]))
def T(p):return V((p[0],p[2],-p[1]))
def begin(name,origin,label,params,qa=False):
    global group,root
    group=bpy.data.collections.new(label);scene.collection.children.link(group)
    root=bpy.data.objects.new(name,None);group.objects.link(root)
    root.location=B(origin);root.empty_display_size=.12
    root['model']=name;root['label']=label;root['calibration_only']=qa
    root['anchors']=json.dumps(params,ensure_ascii=False,separators=(',',':'))
    group['model']=name
    return root
def place(name,ob):
    obj=bpy.data.objects.new(name,ob);group.objects.link(obj);obj.parent=root
    return obj
def mesh(name,points,faces,m,bev=0,soft=False,detail=False):
    points=[B(q) for q in points]
    centre=sum(points,V())/len(points)
    ob=bpy.data.meshes.new(name)
    ob.from_pydata([p-centre for p in points],[],faces)
    assert not ob.validate(),name
    bm=bmesh.new();bm.from_mesh(ob)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if bev:
        bm.normal_update()
        edges=[e for e in bm.edges if e.calc_face_angle(0)>.54 and e.calc_length()>bev*.6]
        if edges:bmesh.ops.bevel(bm,geom=edges,offset=bev,segments=2,profile=.5,clamp_overlap=True,affect='EDGES')
    bm.normal_update()
    assert all(e.is_manifold for e in bm.edges),name
    vol=bm.calc_volume(signed=True);assert abs(vol)>1e-11,(name,vol)
    if vol<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
    bm.normal_update()
    for e in bm.edges:e.smooth=soft and e.calc_face_angle(0)<.98
    for f in bm.faces:f.smooth=soft
    bm.to_mesh(ob);bm.free()
    ob.update();ob.materials.append(material(m))
    # Metric charts. These are tiling UVs. A baked light map needs a separate atlas.
    uv=ob.uv_layers.new(name='Metres')
    for poly in ob.polygons:
        j=max(range(3),key=lambda i:abs(poly.normal[i]))
        for li in poly.loop_indices:
            v=ob.vertices[ob.loops[li].vertex_index].co+centre
            uv.data[li].uv=(v[(j+1)%3],v[(j+2)%3]*(1 if poly.normal[j]>0 else -1))
    obj=place(name,ob);obj.location=centre;obj['close']=bool(detail)
    return obj
def sweep(name,rings,m,bev=0,soft=True,detail=False):
    n=len(rings[0]);assert all(len(r)==n for r in rings)
    F=[tuple(range(n-1,-1,-1)),tuple(range(n*(len(rings)-1),n*len(rings)))]
    for j in range(len(rings)-1):
        for i in range(n):
            a=n*j+i;b=n*j+(i+1)%n;F.append((a,b,b+n,a+n))
    return mesh(name,[p for r in rings for p in r],F,m,bev,soft,detail)
def box(name,c,size,m,b=.002,detail=False):
    x,y,z=c;w,h,d=[v/2 for v in size]
    rings=[[(x+i*w,y+j*h,z+k*d) for i,k in [(-1,-1),(1,-1),(1,1),(-1,1)]] for j in [-1,1]]
    return sweep(name,rings,m,min(b,w*.86,h*.86,d*.86),False,detail)
def arcpath(P,r=.018,n=4):
    p=list(map(V,P));out=[p[0]]
    for k in range(1,len(p)-1):
        x=p[k];a=p[k-1]-x;b=p[k+1]-x
        l=min(r,a.length*.41,b.length*.41)
        start=x+a.normalized()*l;end=x+b.normalized()*l
        for j in range(n+1):
            t=j/n;out.append(start*(1-t)**2+2*(1-t)*t*x+t*t*end)
    return [*out,p[-1]]
def tube(name,path,r,m,n=8,radius=0,detail=False):
    P=arcpath(path,radius,n=4) if radius else list(map(V,path))
    rings=[];ax=None
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
        if ax is None:ax=V((0,1,0)) if abs(t.y)<.92 else V((1,0,0))
        v=t.cross(ax).normalized();ax=v.cross(t).normalized()
        assert ax.length>.5,name
        rings.append([p+r*(ax*cos(k*2*pi/n)+v*sin(k*2*pi/n)) for k in range(n)])
    return sweep(name,rings,m,0,True,detail)
def rod(name,a,b,r,m,n=8,detail=False):return tube(name,[a,b],r,m,n,0,detail)
def roundrect(cx,cz,w,d,r,n=3):
    pts=[]
    for k,(sx,sz) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(n+1):
            a=(k+j/n)*pi/2
            pts.append((cx+sx*(w*.5-r)+r*cos(a),cz+sz*(d*.5-r)+r*sin(a)))
    return pts
def export(root):
    """Export only the editable mesh children, baked at authored metre scale, origin reset.
    GLB 2.0, one primitive per finish per LOD group. MikkTSpace tangent basis from Blender.
    """
    bpy.context.view_layer.update()
    id=root['model']; meta=json.loads(root['anchors']); qa=root['calibration_only']
    bins={};parts=[]; val=[]
    for o in sorted(root.children,key=lambda x:x.name):
        if o.type!='MESH':continue
        co=root.matrix_world.inverted()@o.matrix_world
        norm=co.to_3x3().inverted().transposed()
        me=o.data.copy()
        bm=bmesh.new();bm.from_mesh(me)
        bmesh.ops.triangulate(bm,faces=bm.faces[:],quad_method='BEAUTY',ngon_method='BEAUTY')
        bm.normal_update();bm.to_mesh(me);bm.free();me.update()
        me.calc_loop_triangles()
        if not me.uv_layers.active:raise ValueError(o.name+' 未展开')
        me.calc_tangents(uvmap=me.uv_layers.active.name)
        for tri in me.loop_triangles:
            layer=int(o.get('close',False))
            mat=me.materials[tri.material_index]
            vertex,ids,used=bins.setdefault((layer,mat.name),([],[],{}))
            for j in tri.loops:
                corner=me.loops[j]
                p=T(co@me.vertices[corner.vertex_index].co)
                n=T(norm@corner.normal).normalized()
                t=T(co.to_3x3()@corner.tangent).normalized()
                u,v=me.uv_layers.active.data[j].uv
                pt=tuple(round(float(x),7) for x in (*p,*n,u,1-v,*t,-corner.bitangent_sign))
                if pt not in used:
                    used[pt]=len(vertex);vertex.append(pt)
                ids.append(used[pt]);val.append(pt[:3])
        parts.append([o.name,len(me.loop_triangles),int(o.get('close',False))])
        me.free_tangents();bpy.data.meshes.remove(me)
    A=[]; BV=[]; mats=[]; prim=[[],[]];buf=bytearray()
    def enc(data,ty='VEC3',comp=5126,ext=False):
        while len(buf)%4:buf.append(0)
        size={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[ty]
        code={5126:'f',5123:'H'}[comp]; off=len(buf)
        for rec in data:buf.extend(struct.pack('<'+str(size)+code,*rec))
        BV.append(dict(buffer=0,byteOffset=off,byteLength=len(buf)-off,target=34963 if ty=='SCALAR' else 34962))
        item=dict(bufferView=len(BV)-1,componentType=comp,count=len(data),type=ty)
        if ext:
            item.update(min=[min(i) for i in zip(*data)],max=[max(i) for i in zip(*data)])
        A.append(item)
        return len(A)-1
    counts=[0,0]
    for (layer,key),(points,idx,D) in sorted(bins.items()):
        mat=bpy.data.materials[key]
        attrs={name:enc([v[i:i+n] for v in points],'VEC'+str(n),5126,i==0) for name,i,n in [('POSITION',0,3),('NORMAL',3,3),('TEXCOORD_0',6,2),('TANGENT',8,4)]}
        assert max(idx)<65535,key
        mats.append(dict(name=key,pbrMetallicRoughness=dict(baseColorFactor=[round(c,6) for c in mat.diffuse_color],metallicFactor=round(mat.metallic,4),roughnessFactor=round(mat.roughness,4))))
        prim[layer].append(dict(attributes=attrs,indices=enc([(i,) for i in idx],'SCALAR',5123),material=len(mats)-1,mode=4))
        counts[layer]+=len(idx)//3
    while len(buf)%4:buf.append(0)
    meshes=[dict(name=id+('_close' if i else '_base'),primitives=p) for i,p in enumerate(prim) if p]
    spec=dict(asset=dict(generator='Twinberry Studio · Blender 4.5 · original',version='2.0'),scene=0,
        scenes=[dict(name=root['label'],nodes=list(range(len(meshes))),extras=meta)],
        nodes=[dict(mesh=i,name=m['name'],extras=dict(calibrationOnly=bool(qa),detailLayer=i)) for i,m in enumerate(meshes)],
        meshes=meshes,accessors=A,bufferViews=BV,buffers=[dict(byteLength=len(buf))],materials=mats)
    txt=json.dumps(spec,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode('utf8');txt+=b' '*((-len(txt))%4)
    payload=struct.pack('<4sIII4s',b'glTF',2,28+len(txt)+len(buf),len(txt),b'JSON')
    payload+=txt+struct.pack('<I4s',len(buf),b'BIN\0')+buf
    (OUT/(id+'.glb')).write_bytes(payload)
    print(id,counts,len(payload))
    return dict(id=id,qa=bool(qa),title=root['label'],anchors=meta,base=counts[0],detail=counts[1],parts=parts,
        min=[min(i) for i in zip(*val)],max=[max(i) for i in zip(*val)])
