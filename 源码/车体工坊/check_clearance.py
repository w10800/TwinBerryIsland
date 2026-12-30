"""Swept-tyre clearance check on exact post-quantisation meshes, no rendering."""
import json,struct,base64,math,re,sys
from pathlib import Path
import bpy
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from collections import Counter
HERE=Path(__file__).resolve().parent
PACK=Path(sys.argv[1]) if len(sys.argv)>1 else HERE.parent/'shuttle10.js'
payload=json.loads(re.search(r'/\* T3 \*/ (.*?);\n',PACK.read_text()).group(1))
manifest=json.loads((HERE/'assembly.json').read_text())
def mesh(lod,part):
    n,txt=payload[lod][part];v=base64.b64decode(txt)
    pts=[Vector([a*.0001 for a in struct.unpack_from('<3h',v,i*11)]) for i in range(n)]
    faces=list(struct.iter_unpack('<3H',v[(11*n+1)&~1:]))
    names=['']*len(faces)
    for k,a,b in manifest[lod][part]['parts']:names[a:b]=[k]*(b-a)
    assert all(names)
    return pts,faces,names
out={}
for lod in manifest:
    points,polys,parts=mesh(lod,'body')
    fixed=BVHTree.FromPolygons(points,polys,all_triangles=True)
    sample=out[lod]={'poses':0,'errors':0,'intersections':{},'tyreRoadGapMM':[100,0],'wheelWideMM':0}
    wheel=[mesh(lod,b) for b in ['wheel','tread']]
    # R=3.18 m return loops give the maximum steer angle of the original
    # ±1.05 m tangent survey. Rear axle is never steered.
    for z in [-1,1]:
      for x in [-1,1]:
       for n in (range(-8,9) if z>0 else [0]):
         yaw=n/8*.62*2.10/3.18
         centre=Vector((.881*x,.318,1.299*z))
         for j,(v,fs,names) in enumerate(wheel):
           for spin in ([0,math.pi/12,math.pi/6] if j==0 else [0]):
             M=Matrix.Rotation(yaw,3,'Y')@Matrix.Rotation(spin,3,'X')@Matrix.Rotation(math.pi if x<0 else 0,3,'Y')
             live=[centre+M@p for p in v]
             sample['poses']+=1
             other=BVHTree.FromPolygons(live,fs,all_triangles=True)
             if j==1:
                gap=min(p.y for p in live)*1000
                sample['tyreRoadGapMM'][0]=round(min(gap,sample['tyreRoadGapMM'][0]),4)
                sample['tyreRoadGapMM'][1]=round(max(gap,sample['tyreRoadGapMM'][1]),4)
             sample['wheelWideMM']=max(sample['wheelWideMM'],round(max(abs(v.x) for v in live)*1000,3))
             for a,b in fixed.overlap(other):
               if parts[a].startswith('桥 · 横轴'):continue
               key=parts[a]+' @ '+names[b]
               sample['errors']+=1;sample['intersections'][key]=sample['intersections'].get(key,0)+1
result=json.dumps(out,ensure_ascii=False,indent=2)
print(result)
if len(sys.argv)>2:Path(sys.argv[2]).write_text(result+'\n')
assert all(not m['errors'] and abs(m['tyreRoadGapMM'][0])<.01 and abs(m['tyreRoadGapMM'][1])<.01 and m['wheelWideMM']<1109.419 for m in out.values())
