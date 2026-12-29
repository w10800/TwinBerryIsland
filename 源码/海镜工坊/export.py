"""Export game LODs from the unique, unmirrored masters in work/unwrap.blend.
Coordinates and attributes are local. Normals, tangents and UVs are stored
per face corner. UV1 can wrap independently of the packed lightmap.
"""
from pathlib import Path
import struct,base64,os,json,math
for name in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS'):
    os.environ[name]='1'
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
here=Path(__file__).resolve().parent
work=here/'work'
bpy.ops.wm.open_mainfile(filepath=str(work/'unwrap.blend'),load_ui=False,use_scripts=False)
ctx=bpy.context
parts={'chair':(113000,33200),'table':(45000,37200),'cup':(297000,362000),'posy':(185000,75300)}
data={'swatches':[],'groups':{}}
report={'source':'Blender '+bpy.app.version_string,'atlas':json.loads((work/'bake.json').read_text()),'lod':[]}
b64=lambda b:base64.b64encode(b).decode('ascii')
def xyz(v):
    return (v.x,v.z,-v.y)
def n8(x):
    return round(max(-1,min(1,x))*127)
def swatch(o):
    m=o.data.materials[0]
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    c=shader.inputs['Base Color']
    if c.is_linked and c.links[0].from_node.type=='VALTORGB':
        color=c.links[0].from_node.color_ramp.evaluate(.49)[:3]
    else:color=c.default_value[:3]
    # Use linear values in the shader: do not apply sRGB transfer twice.
    row=[m.name,[round(t,5)for t in color],round(m.roughness,4),round(m.metallic,4),int(o['paint'])]
    if row not in data['swatches']:data['swatches'].append(row)
    return data['swatches'].index(row)
# Decimate only repeated parts. Points at the feet and tabletops are
# checked separately. Small pieces never become invisible merely because
# their neighbours use a different number of triangles.
def lod(o,tier):
    if tier==0:return o.data
    r=o.copy();r.data=o.data.copy();ctx.scene.collection.objects.link(r)
    mod=r.modifiers.new('轮廓优先','DECIMATE')
    mod.decimate_type='COLLAPSE';mod.use_collapse_triangulate=True
    mod.ratio=max((.24 if tier==1 else .071),min(1,(36 if tier==1 else 14)/len(r.data.polygons)))
    if o['part'].startswith(('石面','桌脚 · 触地','后足延伸','绕背扶手','坐垫 · 中央','腰靠 · 青绿')):
        mod.ratio=max(mod.ratio,.39 if tier==1 else .155)
    dg=ctx.evaluated_depsgraph_get()
    mesh=bpy.data.meshes.new_from_object(r.evaluated_get(dg),depsgraph=dg,preserve_all_data_layers=True)
    bpy.data.objects.remove(r,do_unlink=True)
    # Constrain the support planes after the quadric collapse. Collapse
    # may otherwise lift the felt pads or the lip of the socket.
    limits=lambda m:(min(v.co.z for v in m.vertices),max(v.co.z for v in m.vertices))
    lo,hi=limits(o.data);low,high=limits(mesh)
    assert high>low
    for v in mesh.vertices:v.co.z=lo+(hi-lo)*(v.co.z-low)/(high-low)
    mesh.update()
    return mesh
def make(key,tier):
    sx,sy=parts[key]
    unit=struct.Struct('<hhhbbbbbbbBHHHH')
    assert unit.size==22
    vertices={};indices=[];families=[]
    bounds=[];discard=0;input_faces=0
    asset=sorted([o for o in ctx.scene.objects if o.get('group','')==key],key=lambda a:a['part'])
    assert asset
    for ob in asset:
        role=ob['part']
        if tier>0 and (role.startswith(('腰靠 · 压','后肩','榫眼','拉花 · 拉尾')) or tier==2 and role.startswith(('拉花','碟沿','青梢','新叶','瓜棱','杯口 · 金','细柄金匙','匙斗','镶嵌线','内靠包','坐垫 · 明线'))):continue
        m=lod(ob,tier)
        name='Atlas' if ob['paint'] else 'Grain'
        m.calc_loop_triangles();m.calc_tangents(uvmap=name)
        uv1=m.uv_layers['Grain'].data
        uv=m.uv_layers[name].data;idx=swatch(ob)
        start=len(indices)
        keys=[]
        for j,l in enumerate(m.loops):
            p=m.vertices[l.vertex_index].co
            v=xyz(p)
            pt=[round(v[0]*sx),round(v[1]*sy),round(v[2]*sx)]
            if not all(-32767<=x<=32767 for x in pt):raise ValueError((role,pt,v))
            a,b=uv[j].uv if ob['paint'] else (.5,.5)
            if not -.0001<=min(a,b)<=max(a,b)<=1.0001:raise ValueError((role,a,b))
            u,w=uv1[j].uv
            N=l.normal.copy();Ta=l.tangent.copy()
            if N.length<.1:raise ValueError(role)
            if Ta.length<.1 or abs(Ta.dot(N))>.004:
                Ta=N.orthogonal().normalized()
            keys.append((pt,unit.pack(*pt,*map(n8,xyz(N)),*map(n8,xyz(Ta)),127 if l.bitangent_sign>=0 else -127,
                idx,round(a*65535),round(b*65535),round((u+.2)*32000),round((w+.2)*32000))))
        input_faces+=len(m.loop_triangles)
        for f in m.loop_triangles:
            tri=[keys[i] for i in f.loops]
            a,b,c=[Vector(t[0])for t in tri]
            if (b-a).cross(c-a).length<.5:
                discard+=1;continue
            for vals,buf in tri:
                if buf not in vertices:
                    vertices[buf]=len(vertices)
                    bounds.append([vals[0]/sx,vals[1]/sy,vals[2]/sx])
                indices.append(vertices[buf])
        families.append([role,start,len(indices)-start])
        if tier>0:bpy.data.meshes.remove(m)
    if len(vertices)>65535 or len(indices)%3:raise ValueError('bad range')
    lo=[min(v[i]for v in bounds)for i in range(3)];hi=[max(v[i]for v in bounds)for i in range(3)]
    if abs(lo[1])>.0001:raise ValueError([key,tier,'not grounded',lo,hi])
    if key=='table' and abs(hi[1]-.8235)>.0001:raise ValueError(['stone top',hi])
    if key=='chair' and max(hi[0],hi[2],-lo[0],-lo[2])>.288:raise ValueError('chair too wide')
    if key=='cup':
        # A guest may lift just the vessel. The spoon and saucer stay put.
        parts_by_type={'saucer':[],'vessel':[]}
        for label,start,count in families:
            place='saucer' if label.startswith(('匙斗','细柄','浅碟','碟沿')) else 'vessel'
            parts_by_type[place].append([start,count])
        assert all(parts_by_type.values())
        data.setdefault('setting',[]).append(parts_by_type)
    if tier==0 and key=='cup':
        # Validate both ends *after* rounding to game coordinates.
        def tree(part,lower=0):
            j,s,w=next(f for f in families if f[0].startswith(part))
            return BVHTree.FromPolygons([(t[0],t[1]-lower,t[2])for t in bounds],
                [tuple(indices[i:i+3])for i in range(s,s+w,3)],all_triangles=True)
        ceramics=[tree(n)for n in ['浅碟','碟沿 · 水青','碟沿 · 窑金','浓缩杯','杯耳']]
        support=[]
        for part in ['匙斗','细柄']:
            g=tree(part);down=tree(part,.00005)
            hits=[len(g.overlap(t))for t in ceramics]
            pressed=[len(down.overlap(t))for t in ceramics]
            support.append([part,hits,pressed])
            if any(hits) or not any(pressed):raise ValueError(('spoon',part,hits,pressed))
        report['support']=support
    assert discard<=max(2,input_faces*.001)
    payload=b''.join(vertices)+struct.pack('<%dH'%len(indices),*indices)
    report['lod'].append(dict(group=key,tier=tier,v=len(vertices),faces=len(indices)//3,discard=discard,
                              bytes=len(payload),lo=lo,hi=hi))
    print(key,tier,len(vertices),len(indices)//3,discard,len(payload),flush=True)
    return [len(vertices),len(indices),b64(payload)]
for name in parts:
    data['groups'][name]=[*parts[name],[make(name,t)for t in range(3)]]
(work/'sculpt.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
(here/'geometry.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('Vertices incl. both UV layers and Mikk handedness checked.')
