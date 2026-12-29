"""Bake the current .blend transforms and MikkTSpace frames, preserving material slots.
Usage: python -B export_perle.py [source.blend] [destination.js]"""
from pathlib import Path
from sys import argv
from struct import Struct
from base64 import b64encode
from collections import Counter
import json,bpy,bmesh,hashlib
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
src=Path(argv[1]) if len(argv)>1 else ROOT/'珀澜·中庭咖啡.blend'
dst=Path(argv[2]) if len(argv)>2 else ROOT/'barista103.js'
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
                  int(m.get('PerleFinish',0)),int(m.get('PerleDecal',0))])
    materials.append(m)
assert len(materials)<128
fmt=Struct('<3h4b2hB')
assert fmt.size==15
stats={'blender':bpy.app.version_string,'source':src.name,'materials':dict(zip((m.name for m in materials),attrs)),'bounds':{},'groups':[]}
def fit(name,co):
    if name not in stats['bounds']:stats['bounds'][name]=[[1e4]*3,[-1e4]*3]
    b=stats['bounds'][name]
    for j,v in enumerate(co):
        b[0][j]=round(min(b[0][j],v),6)
        b[1][j]=round(max(b[1][j],v),6)
groups=[];names=['吧台与萃取设备','近景锁件与器物','烟晶豆仓']
for layer in range(3):
    vertices={};ids=[];objects=0;fault=[];domains=Counter()
    for ob in sorted(s.objects,key=lambda o:o.name):
        if ob.type!='MESH' or ob.hide_render or ob.get('PerleTier',0)!=layer:continue
        objects+=1
        evaluated=ob.evaluated_get(deps)
        mesh=evaluated.to_mesh(preserve_all_data_layers=True,depsgraph=deps)
        mesh.transform(evaluated.matrix_world)
        if evaluated.matrix_world.to_3x3().determinant()<0:mesh.flip_normals()
        if any(p.loop_total>4 for p in mesh.polygons):
            # Triangulate only disposable end caps. The editable mould keeps its rings.
            bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.triangulate(bm,faces=[p for p in bm.faces if len(p.verts)>4])
            bm.to_mesh(mesh);bm.free()
        mesh.update()
        mesh.calc_loop_triangles()
        mesh.calc_tangents(uvmap='PerleUV')
        uv=mesh.uv_layers['PerleUV'].data
        coords=[basis(v.co) for v in mesh.vertices]
        for p in coords:fit(ob.parent.name if ob.parent else 'other',p)
        materials_i=[materials.index(m.original) for m in mesh.materials]
        loops=mesh.loops
        for tri in mesh.loop_triangles:
            keys=[]
            for l in tri.loops:
                loop=loops[l]
                N=loop.normal;T=loop.tangent
                if abs(N.length-1)>.006 or abs(T.length-1)>.006 or abs(T.dot(N))>.009:
                    fault.append([ob.name,'tangent',N.length,T.length,T.dot(N)])
                mid=materials_i[tri.material_index]
                if (attrs[mid][5]==7)!=(layer==2):raise ValueError('glass tier mismatch '+ob.name)
                code=mid+(128 if loop.bitangent_sign<0 else 0)
                p=[round(v*6000) for v in coords[loop.vertex_index]]
                tc=[round(v*2048) for v in uv[l].uv]
                keys.append(fmt.pack(*p,*octa(N),*octa(T),*tc,code))
            a,b,c=[Vector(fmt.unpack(k)[:3]) for k in keys]
            if (b-a).cross(c-a).length<.5:
                fault.append([ob.name,'zero triangle']);continue
            domains[ob.parent.name if ob.parent else 'other']+=1
            for key in keys:
                if key not in vertices:vertices[key]=len(vertices)
                ids.append(vertices[key])
        evaluated.to_mesh_clear()
    if fault:
        print('geometry diagnostics',len(fault),fault[:8],Counter(x[0].split('.')[0] for x in fault));raise RuntimeError('invalid frame')
    assert max(ids)<65536
    data=b''.join(vertices)+Struct('<'+str(len(ids))+'H').pack(*ids)
    groups.append([len(vertices),len(ids),b64encode(data).decode()])
    stats['groups'].append({'name':names[layer],'objects':objects,'triangles':len(ids)//3,'vertices':len(vertices),'bytes':len(data),
                            'sha256':hashlib.sha256(data).hexdigest(),'sections':domains})
    print(stats['groups'][-1])
jsfile=ROOT/'barista103.template.js'
if jsfile.exists():
    tpl=jsfile.read_text()
    assert tpl.count('/*palette*/[]')==tpl.count('/*tiers*/[]')==1
    js=tpl.replace('/*palette*/[]',json.dumps(attrs,separators=(',',':'))).replace('/*tiers*/[]',json.dumps(groups,separators=(',',':')))
    dst.write_text(js)
    stats['bytes']=dst.stat().st_size
    print('Written',dst,'bytes',stats['bytes'])
(ROOT/'geometry.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n')
