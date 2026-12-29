"""A small CPU-only cross-check using Blender's triangle overlap tool.
Run from jam42 after export.py. Uses the same quantization as pack.py.
"""
from pathlib import Path
import bpy,sys,math
sys.path.insert(0,str(Path(__file__).resolve().parent))
from mathutils.bvhtree import BVHTree
from pack import shapes
from math import sin,cos
def mesh(key,keep):
    v,idx=shapes[key]
    allFaces=[tuple(idx[k:k+3]) for k in range(0,len(idx),3)]
    return v,[f for f in allFaces if keep([v[k] for k in f])]
for tier in ['low','high']:
    # The liner rests on the rim. Only the metal skirt and thread lugs are
    # retained here so coplanar seating contact cannot be misread as a clash.
    j,ji=mesh('Flint_'+tier,lambda pts:max(p[1] for p in pts)>=.28)
    cap,faces=mesh('Seal_'+tier,lambda pts:min(p[1] for p in pts)<.03797)
    glass=BVHTree.FromPolygons(j,ji,all_triangles=True)
    worst=0;hits=[]
    for i in range(-12,61):
        q=min(1.,1.-i/60)
        y=.331+.01155*q+.004*max(0,-i)
        a=1.735*.77*q
        r=[(x*cos(a)+z*sin(a),h+y,z*cos(a)-x*sin(a)) for x,h,z in cap]
        lid=BVHTree.FromPolygons(r,faces,all_triangles=True)
        pairs=glass.overlap(lid)
        if pairs:
            worst=max(worst,len(pairs));hits.append(i)
            if len(hits)==1:
                print('first',pairs[:2],[(j[u]) for u in ji[pairs[0][0]]],[(r[u]) for u in faces[pairs[0][1]]])
    print('neck overlap',tier,len(hits),'of 73 positions',worst,hits[:10])
    assert not hits
