import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path
from collections import Counter,defaultdict
def run():
    hand=next(o for o in bpy.context.scene.objects if o.name.startswith('持壶 · 葵的'))
    skin=hand.data
    def key(vert):return hand.vertex_groups[skin.vertices[vert].groups[0].group].name
    def tree(obj):
        obj.calc_loop_triangles()
        return BVHTree.FromPolygons([v.co[:] for v in obj.vertices],[p.vertices[:] for p in obj.loop_triangles],all_triangles=True)
    B=tree(skin)
    def poly(i):return set(skin.loop_triangles[i].vertices)
    pairs=[(i,j) for i,j in B.overlap(B) if i<j and not (poly(i)&poly(j))]
    def label(i):
        return Counter(key(j) for j in poly(i)).most_common(1)[0][0]
    print('self',len(pairs),Counter(tuple(sorted([label(i),label(j)])) for i,j in pairs))
    for o in bpy.context.scene.objects:
        if o.type!='MESH' or o==hand:continue
        other=tree(o.data);intersect=B.overlap(other)
        if intersect:print('cross',o.name,len(intersect),Counter(label(i) for i,j in intersect))
    for k in set(key(i) for i in range(len(skin.vertices))):
        v=[v.co for v in skin.vertices if key(v.index)==k]
        print(k,[(round(min(row)*1000,1),round(max(row)*1000,1)) for row in zip(*v)])
    positions=defaultdict(set)
    for p in skin.polygons:
        for v in p.vertices:positions[v].add(p.index)
    print('size',len(skin.vertices),len(skin.polygons),sum(1 for p in skin.polygons if p.area<1e-11))
if __name__=='__main__':
    bpy.ops.wm.open_mainfile(filepath=str(Path(__file__).resolve().parent/'珀澜·澄露鹅颈壶.blend'),load_ui=False,use_scripts=False)
    run()
