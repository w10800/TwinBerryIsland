"""Export UV-preserving, wrist-weighted hands and sleeve from the editable Blender file."""
from pathlib import Path
import json,struct,bpy,base64
from mathutils import Vector
from collections import Counter
from mathutils.bvhtree import BVHTree
here=Path(__file__).resolve().parent;out=here/'work';out.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(here/'执勺与旋盖.blend'),load_ui=False,use_scripts=False)
bpy.context.scene.render.threads_mode='FIXED';bpy.context.scene.render.threads=1
def y_up(p):return (p.x,p.z,-p.y)
def b64(b):return base64.b64encode(b).decode()
inks={};weights=[];record={};verify={}
s=bpy.context.scene
for key in ['Scoop','Seal','Sleeve']:
    v=bytearray();indices=[];meta={};remap={}
    for o in sorted(s.objects,key=lambda o:o.name):
        if o.get('hand45')!=key:continue
        g=o.data;g.calc_loop_triangles()
        if key!='Sleeve':
            meta={'wrist':list(o['wrist45']),'axis':list(o['axis45'])}
            fs=[p.vertices[:] for p in g.loop_triangles]
            bv=BVHTree.FromPolygons([v.co for v in g.vertices],fs,all_triangles=True)
            collisions=sum(1 for a,b in bv.overlap(bv) if a<b and not set(fs[a])&set(fs[b]))
            assert collisions==0,(key,'self-intersections',collisions)
            verify[key]={'self':collisions,'vertices':len(g.vertices),'triangles':len(fs)}
        for t in g.loop_triangles:
            m=g.materials[t.material_index]
            code=m['code45']
            if code not in inks:
                inks[code]=len(inks);weights.append(list(m.diffuse_color[:3]))
            face=[]
            for i,vid in zip(t.loops,t.vertices):
                vert=g.vertices[vid];uv=g.uv_layers.active.data[i].uv
                influence=sum(val.weight for val in vert.groups if o.vertex_groups[val.group].name=='腕部跟随')
                at=y_up(vert.co);n=y_up(vert.normal.normalized())
                raw=struct.pack('<3h3b2HBB',*(round(t*49000) for t in at),*(round(t*127) for t in n),
                    *(round(max(0,min(1,x))*65535) for x in uv),inks[code],round(influence*255))
                if raw not in remap:remap[raw]=len(remap);v.extend(raw)
                face.append(remap[raw])
            if len(set(face))==3:indices.extend(face)
    assert len(v)==15*len(remap) and max(indices)<65535
    record[key]=[len(remap),len(indices),b64(v),b64(struct.pack('<%dH'%len(indices),*indices)),meta]
    print(key,'vertices',len(remap),'triangles',len(indices)//3,meta)
assert inks['SK']==0
result={'parts':record,'inks':weights,'scale':s['scale45'],'measure':verify}
(out/'grip45.json').write_text(json.dumps(result,separators=(',',':')))
