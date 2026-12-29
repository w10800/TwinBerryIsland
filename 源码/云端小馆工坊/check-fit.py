"""Offline dimensional checks of the saved galley. Does not save any Blender scene."""
from pathlib import Path
import collections,itertools,json,sys,os
for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS'):os.environ[key]='1'
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
base=Path(__file__).resolve().parent
file=Path(sys.argv[1]) if len(sys.argv)>1 else base/'云端小馆·分餐与制饮.blend'
bpy.ops.wm.open_mainfile(filepath=str(file.resolve()),load_ui=False,use_scripts=False)
bpy.context.view_layer.update()
de=bpy.context.evaluated_depsgraph_get()
class Piece:
 def __init__(self,o):
    obj=o.evaluated_get(de);me=obj.to_mesh()
    self.id=o.name;self.name=o.name.split('.')[0];self.key=o.parent.name[:2];self.slot=o.parent['Bay'];self.tier=o['GalleyLayer']
    self.pts=[obj.matrix_world@v.co for v in me.vertices]
    me.calc_loop_triangles()
    self.edges=[tuple(p.vertices)for p in me.loop_triangles]
    self.tree=None;self.min=[min(p[i]for p in self.pts)for i in range(3)];self.max=[max(p[i]for p in self.pts)for i in range(3)]
    obj.to_mesh_clear()
 def bvh(self):
    if self.tree is None:self.tree=BVHTree.FromPolygons(self.pts,self.edges,all_triangles=True)
    return self.tree
items=[Piece(o) for o in bpy.context.scene.objects if o.type=='MESH']
per=collections.defaultdict(list)
for o in items:per[o.key].append(o)
result={'objects':len(items),'units':len(per),'onTop':{},'pairTests':0,'apertureRays':0,'placementChecks':0,'hits':[]}
T=1.0745
for key,block in sorted(per.items()):
    if key in ('00','22','30','51'):continue
    z=min(a.min[2] for a in block);result['onTop'][key]=round(z,6)
    assert abs(z-T)<.00021,(key,z)
def independent(a,b):
    result['pairTests']+=1
    if any(min(a.max[i],b.max[i])-max(a.min[i],b.min[i])<=0 for i in range(3)):return
    if a.bvh().overlap(b.bvh()):result['hits'].append((a.id,b.id))
for a,b in itertools.combinations(items,2):
    u,v=sorted([a.key,b.key])
    if u!=v and u!='00' and (u,v) not in [('21','22'),('50','51')]:
        independent(a,b)
    if u==v and a.name==b.name and a.name in [
        '餐盘 · 圈足','备餐碗 · 足与内壁','海鱼 · 炙烧鱼排','奶油卷 · 七瓣手撕边','法棍 · 收尾橄榄形',
        '月牙酥 · 左右回卷','玻瓶 · 厚肩','罐身 · 缩颈','烘焙纸袋 · 风琴折','便当 · 分餐盒']:
        independent(a,b)
    if u==v=='32' and '餐盘 · 圈足' in (a.name,b.name):independent(a,b)
for o in items:
    if not o.name.startswith(('月牙酥 ·','奶油卷 · 七瓣','法棍 · 收尾','玻瓶 · 厚肩','罐身 · 缩颈','手冲杯 · 温杯器')):continue
    floors={'40':[.208,.43,.652],'10':[.221,.526,.8],'11':[.027],'25':[.019]}
    assert min(abs(o.min[2]-T-h) for h in floors[o.key])<.0001,(o.id,o.min)
    result['placementChecks']+=1
deck=next(o for o in per['00'] if o.name.startswith('石台')).bvh()
basin=next(o for o in per['30'] if o.name.startswith('深槽')).bvh()
for x in (-.27,-.145,.14,.27):
    for f in (-.107,.04,.172):
        origin=(x,-f,1.39)
        assert deck.ray_cast(origin,(0,0,-1),.6)[0] is None
        hit=basin.ray_cast(origin,(0,0,-1),.6)[0]
        assert hit is not None and .86<hit.z<.93,(x,f,hit)
        result['apertureRays']+=1
plans=[]
for side in [0,1]:
    extent={i:[100,-100] for i in range(-2,3)}
    for o in items:
        if o.key=='00':continue
        q=o.slot;offset=[1,3,0,-3,-1][q+2]*2.287*side
        extent[q][0]=min(extent[q][0],o.min[0]+offset)
        extent[q][1]=max(extent[q][1],o.max[0]+offset)
        assert o.min[1]>-.558 and o.max[1]<.558
    order=sorted(extent,key=lambda k:extent[k][0])
    gaps=[round((extent[b][0]-extent[a][1])*1000,3)for a,b in zip(order,order[1:])]
    assert min(gaps)>0
    plans.append(dict(order=order,gaps_mm=gaps))
result['plans']=plans
print(json.dumps(result,ensure_ascii=False))
assert not result['hits']
(base/'fit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
