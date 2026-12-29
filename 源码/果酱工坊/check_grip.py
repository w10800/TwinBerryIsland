"""Check the exported fingertips against both quantized production cuts (no render)."""
from pathlib import Path
from collections import defaultdict
import bpy,sys,json,math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base))
from pack import shapes
bpy.ops.wm.open_mainfile(filepath=str(base/'执勺与旋盖.blend'),load_ui=False,use_scripts=False)
scale=bpy.context.scene['scale45']
report={}
for o in bpy.context.scene.objects:
    key=o.get('hand45')
    if key not in ('Scoop','Seal'):continue
    raw=o.data;raw.calc_loop_triangles()
    points=[Vector(tuple(round(x*49000)/49000 for x in (p.co.x,p.co.z,-p.co.y))) for p in raw.vertices]
    fs=[p.vertices[:] for p in raw.loop_triangles]
    bvh=BVHTree.FromPolygons(points,fs,all_triangles=True)
    self=sum(1 for a,b in bvh.overlap(bvh) if a<b and not set(fs[a])&set(fs[b]))
    report[key]={'self':self}
    for tier in ['high','low']:
        vertices,indices=shapes[key+'_'+tier]
        triangles=[indices[i:i+3] for i in range(0,len(indices),3)]
        ref=BVHTree.FromPolygons([tuple(x*scale for x in p) for p in vertices],triangles,all_triangles=True)
        # The lid includes an open lining, folded skirt and enamel overlay.
        # Back-facing triangles under the rolled edge cannot put a palm
        # above the crown or beyond the outside diameter inside the lid.
        ymax=scale*max(v[1] for v in vertices)
        radial=scale*max(math.hypot(v[0],v[2]) for v in vertices)
        groups=defaultdict(list)
        for i,p in enumerate(points):
            tag=o.vertex_groups[raw.vertices[i].groups[0].group].name
            if tag in ('腕与前臂','掌心'):continue
            near,n,f,d=ref.find_nearest(p)
            outside=key=='Seal' and (p.y>ymax or math.hypot(p.x,p.z)>radial)
            groups[tag].append(1000*d*(-1 if not outside and (p-near).dot(n)<0 else 1))
        report[key][tier]={tag:{'closest_mm':round(min(ds),4),'pads_lt_1mm':len([v for v in ds if abs(v)<1])} for tag,ds in groups.items()}
    print(key,report[key])
    # Reduced lids are used only on the table, not while grasped.
    assert report[key]['self']==0
    for level in (['high'] if key=='Seal' else ['high','low']):
        assert len(report[key][level])==5
        for tag,m in report[key][level].items():
            assert m['pads_lt_1mm']>=1 and -.32<=m['closest_mm']<.6,(tag,key,m)
(base/'work'/'measured-hands.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')
