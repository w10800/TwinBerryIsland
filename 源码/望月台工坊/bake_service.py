"""Open the saved Blender master. Export measured artists' mesh positions,
per-corner UVs, MikkTSpace frames, numeric surface parameters and baked
occlusion. Medium is a subset of the *edited* loom, never recreated from
recipes. This path never calls create() or saves over the Blender project."""
import os,sys,json,struct,math,hashlib,base64,time,collections
from pathlib import Path
for k in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS','BLIS_NUM_THREADS','TBB_NUM_THREADS'):os.environ[k]='1'
import bpy,numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from service import settings,grid,quads,mesh,srgb,MASTER
WORK=ROOT/'work'
SC=(64000.,128000.,64000.)
def game(v):return V((v.x,v.z,-v.y))
def qxyz(v):return tuple(round(q*s) for q,s in zip(v,SC))
def restore(p):return V(tuple(t/s for t,s in zip(p,SC)))
def octa(n):
    x,y,z=n;d=abs(x)+abs(y)+abs(z)
    if d<.001:raise RuntimeError('degenerate frame')
    x/=d;y/=d
    if z<0:x,y=(1-abs(y))*(-1 if x<0 else 1),(1-abs(x))*(-1 if y<0 else 1)
    return round((x+1)*127.5),round((y+1)*127.5)
def packed(data,steps,indices):
    # Differential 16-bit indices and byte planes as in 甜点工坊.
    buf=np.frombuffer(data,dtype='u1').reshape((-1,steps))
    deltas=np.diff(np.asarray(indices,dtype=np.int32),prepend=0).astype('<u2')
    stream=buf.T.tobytes()+np.frombuffer(deltas.tobytes(),dtype='u1').reshape((-1,2)).T.tobytes()
    out=bytearray();last={};start=i=0
    def emit(end):
        for j in range(start,end,128):
            length=min(128,end-j);out.append(length-1);out.extend(stream[j:j+length])
    while i+3<len(stream):
        seq=stream[i:i+4];p=last.get(seq,-1);last[seq]=i
        if p<0 or i-p>65535:i+=1;continue
        n=4
        while i+n<len(stream) and n<131 and stream[p+n]==stream[i+n]:n+=1
        emit(i);out.append(n+124);out.extend((i-p).to_bytes(2,'little'))
        i+=n;start=i
    emit(len(stream))
    return base64.b64encode(out).decode('ascii')
def reduced(obj):
    g=obj.data;n=obj['around47'];rows=obj['rows47'];step=obj['tier47']
    keep=list(obj['keep47'])
    assert len(g.vertices)==2+(rows-2)*n and len(g.polygons)==n*(rows-1),obj.name+' changed grid'
    rings=grid(n,rows)
    ids=[w for j in keep for w in rings[j][::step]]
    links=grid(n//step,len(keep))
    polys,tex,_=quads(links,obj['turn47'],[obj['V47'][j] for j in keep],obj['U47'])
    mats=[g.polygons[j*n+k].material_index for j in keep[:-1] for k in range(0,n,step)]
    dye=g.color_attributes['Tint47'].data
    return mesh(obj.name+' · MID',[g.vertices[i].co for i in ids],polys,tex,list(g.materials),mats,[tuple(dye[i].color) for i in ids]),ids

class Piece:
    def __init__(self,obj,low=None):
        self.name=obj.name;self.kind=obj['tea47'];self.obj=obj
        if low is not None:
            self.g,subset=reduced(obj)
            self.ao=[low.ao[w] for w in subset]
        else:
            self.g=obj.data
        g=self.g;transform=obj.matrix_world
        self.cs=transform.to_3x3()
        assert self.cs.determinant()>0
        self.ns=self.cs.inverted().transposed()
        self.positions=[game(transform@v.co) for v in g.vertices]
        self.points=[restore(qxyz(p))for p in self.positions]
        g.calc_loop_triangles()
        self.tris=[tuple(t.vertices) for t in g.loop_triangles]
        self.box=BVHTree.FromPolygons(self.points,self.tris,all_triangles=True)
    def yrange(self):
        points=[p.y*1000 for p in self.points]
        return [round(min(points),4),round(max(points),4)]

def bake(parts):
    # Local, deterministic ambient occlusion, no scene lights or renderer.
    # The extra support disc, paper tent and lamp foot occlude but never
    # export. Source vertices are unique before the UV and finish seams.
    pts=[];tris=[]
    for p in parts:
        off=len(pts);pts.extend(p.points);tris.extend(tuple(off+j for j in f)for f in p.tris)
    def quad(a,b,c,d):
        i=len(pts);pts.extend([a,b,c,d]);tris.extend([(i,i+1,i+2),(i,i+2,i+3)])
    quad((-.61,0,-.51),(.61,0,-.51),(.61,0,.51),(-.61,0,.51))
    for z,h,v in [(-.3032,.0918,-.21275),(-.1226,.0918,-.21275)]:
        quad((-.131,0,z),(-.131,h,v),(.131,h,v),(.131,0,z))
    line=BVHTree.FromPolygons(pts,tris,all_triangles=True)
    samples=22;points=[]
    for i in range(samples):
        f=(i+.45)/samples;b=i*math.pi*(3-math.sqrt(5))
        points.append((math.sqrt(f)*math.cos(b),math.sqrt(f)*math.sin(b),math.sqrt(1-f)))
    X=V((1,0,0));Y=V((0,1,0))
    report={}
    for p in parts:
        shadows=[];food=p.kind in ('seed','blueberry','section','strawberry','leaf','swirl','stem')
        radius=.019 if food else .072
        for i,v in enumerate(p.points):
            n=game(p.ns@p.g.vertices[i].normal).normalized()
            a=(Y if abs(n.y)<.78 else X).cross(n).normalized();b=n.cross(a)
            start=v+n*(.000051 if food else .000078)
            occ=0.
            for u,w,h in points:
                d=line.ray_cast(start,a*u+b*w+n*h,radius)[3]
                if d is not None:occ+=(1.-d/radius)**2
            shadows.append(occ/samples)
        # A single neighbour pass suppresses sparse-ray sparkle while
        # retaining the deep rim and seating shadows at the foot rings.
        sums=[v*8 for v in shadows];weight=[8]*len(sums)
        for e in p.g.edges:
            a,b=e.vertices[:];sums[a]+=shadows[b];sums[b]+=shadows[a];weight[a]+=1;weight[b]+=1
        strength=.39 if p.kind=='tea' else .732 if food else .77
        p.ao=[round(255*max(.31,1-strength*min(1,t/w)))for t,w in zip(sums,weight)]
        report.setdefault(p.kind,[]).extend(p.ao)
    return {k:[min(a),round(sum(a)/len(a),3),max(a)]for k,a in report.items()}

def contact(parts):
    buckets={}
    for p in parts:
        buckets.setdefault(p.kind,[]).append(p)
        p.centre=sum(p.points,V())/len(p.points)
    for a in buckets.values():
        a.sort(key=lambda p:p.centre.x)
    answer={}
    def nearest(p,key):
        def distance(other):
            c=p.centre-other.centre
            return c.x*c.x+c.z*c.z
        return min(buckets[key],key=distance)
    def measure(p,q):
        near=min(q.box.find_nearest(a)[3]for a in p.points)
        near=min(near,min(p.box.find_nearest(a)[3]for a in q.points))
        hits=p.box.overlap(q.box)
        sy=[p.points[v].y for i,_ in hits for v in p.tris[i]]
        name=lambda a:a.kind+str(buckets[a.kind].index(a))
        result=answer[name(p)+'/'+name(q)]={'gapMM':round(1000*near,5),'overlap':len(hits),
            'crossingHeightMM':[round(1000*t,3)for t in (min(sy),max(sy))] if sy else []}
        return result
    def rests(p,q):
        s=measure(p,q)
        # Exact coplanar support is intentional on foot rings and lid.
        # A 0.05 mm test lift must clear all common triangles.
        check=BVHTree.FromPolygons([v+V((0,.00005,0))for v in p.points],p.tris,all_triangles=True)
        s['after50um']=len(check.overlap(q.box))
        assert s['gapMM']<.033 and s['after50um']==0,(p.name,q.name,s)
    for p in buckets['cup']:
        saucer=nearest(p,'saucer');tea=nearest(p,'tea');ear=nearest(p,'grip')
        rests(p,saucer)
        s=measure(p,tea)
        assert s['overlap']==0 and .012<s['gapMM']<.117,(p.name,tea.name,s)
        assert measure(ear,tea)['overlap']==0
        s=measure(ear,p);lo,hi=s['crossingHeightMM']
        assert lo<63 and hi>96,(ear.name,s)
    kettle=buckets['kettle'][0]
    for part in ('spout','handle'):
        s=measure(buckets[part][0],kettle)
        assert s['overlap']>0
        if part=='handle':
            lo,hi=s['crossingHeightMM']
            assert lo<62 and hi>118,(part,s)
    rests(buckets['lid'][0],kettle)
    rests(buckets['shell'][0],buckets['dish'][0])
    for A,B in [('shell','custard'),('jelly','custard'),('section','jelly'),('strawberry','jelly'),
                ('blueberry','jelly'),('swirl','custard')]:
        for p in buckets[A]:assert measure(p,nearest(p,B))['overlap']>0,p.name
    counts=collections.Counter()
    for p in buckets['petal']:
        t=nearest(p,'tea');counts[t]+=1
        assert measure(p,t)['overlap']>0,(p.name,t.name)
    assert all(counts[p]==3 for p in buckets['tea']),counts
    for kind in ['saucer','kettle','dish']:
        for q in buckets[kind]:assert abs(q.yrange()[0])<.01,(q.name,q.yrange())
    return answer

def export(parts,lower):
    lookup={};attr=[];indices=[];names={};slots={};tc=0;minArea=1;bad=flip=0
    stats={};bs=[];perMat=collections.Counter()
    for piece in parts:
        g=piece.g;g.calc_tangents(uvmap=g.uv_layers.active.name)
        uv=g.uv_layers.active.data;dye=g.color_attributes['Tint47'].data
        materials=[]
        for src in g.materials:
            tree=src.node_tree.nodes
            tint=tree['釉与胎 · Pigment'].outputs[0].default_value[:3]
            p=tree.get('Principled BSDF')
            rough=round(255*p.inputs['Roughness'].default_value);metal=round(255*p.inputs['Metallic'].default_value)
            code=src['teaID47']
            materials.append((tint,code,rough,metal));slots[src.name]=(code,rough,metal)
        loops=[0]*len(g.loops)
        for face in g.polygons:
            tint,code,rough,metal=materials[face.material_index]
            for j in face.loop_indices:
                l=g.loops[j];i=l.vertex_index
                n=game(piece.ns@g.corner_normals[j].vector).normalized()
                t=game(piece.cs@l.tangent).normalized()
                assert n.length>.99 and t.length>.99 and abs(n.dot(t))<.00011,(piece.name,i,n,t)
                rgb=tuple(srgb(tint[k]*dye[i].color[k])for k in range(3))
                raw=struct.pack('<hhhhh11B',*qxyz(piece.positions[i]),*(round(q*2048)for q in uv[j].uv),
                  *octa(n),*octa(t),code+(128 if l.bitangent_sign<0 else 0),*rgb,rough,metal,piece.ao[i])
                loops[j]=lookup.setdefault(raw,len(lookup))
        counts=collections.Counter()
        for tri in g.loop_triangles:
            a,b,c=(piece.points[i]for i in tri.vertices);axis=(b-a).cross(c-a)
            area=axis.length*.5
            if area<1e-14:bad+=1;print("collapsed",piece.name,tri.vertices[:],tuple(a),tuple(b),tuple(c))
            minArea=min(minArea,area)
            if axis.dot(game(piece.ns@tri.normal))<=0:flip+=1
            indices.extend(loops[i] for i in tri.loops)
            for e in tri.edge_keys:counts[e]+=1
            perMat[materials[tri.material_index][1]]+=1
        assert all(v==2 for v in counts.values()),piece.name
        n=len(g.loop_triangles);names[piece.kind]=names.get(piece.kind,0)+n
        y=piece.yrange()
        bs.append([piece.name,piece.kind,tc,n,*y]);tc+=n
        g.free_tangents()
    assert len(lookup)<65535,len(lookup)
    data=packed(b''.join(lookup),21,indices)
    stats.update(objects=len(parts),vertices=len(lookup),triangles=tc,minMm2=round(minArea*1e6,8),
                 flipped=flip,degenerate=bad,groups=names,materials=slots,byMat=dict(perMat),base64=len(data))
    print('mid' if lower else 'near',stats['vertices'],tc,len(data),'flipped/degenerate',flip,bad)
    return [len(lookup),len(indices),data],stats,bs

def main(file=MASTER):
    start=time.perf_counter()
    bpy.ops.wm.open_mainfile(filepath=str(file));settings()
    bpy.context.view_layer.update()
    objects=sorted([o for o in bpy.data.objects if o.type=='MESH'and 'tea47' in o],key=lambda o:o.name)
    near=[Piece(o)for o in objects]
    print('opened',len(near),time.perf_counter()-start,flush=True)
    occlusion=bake(near)
    print('baked',time.perf_counter()-start,flush=True)
    mid=[Piece(p.obj,p)for p in near if p.obj['mid47']]
    payload=[];report={'revision':1,'version':bpy.app.version_string,'master':hashlib.sha256(file.read_bytes()).hexdigest(),'ao':occlusion}
    WORK.mkdir(exist_ok=True)
    for p,tier in [(mid,'mid'),(near,'near')]:
        data,stats,ranges=export(p,tier=='mid')
        assert not stats['flipped'] and not stats['degenerate'],stats
        payload.append(data);report[tier]=stats
        stats['contact']=contact(p)
        (WORK/(tier+'.json')).write_text(json.dumps(ranges,ensure_ascii=False,indent=1))
    blob=json.dumps(payload,separators=(',',':'))
    report['payload']=hashlib.sha256(blob.encode('ascii')).hexdigest()
    (ROOT/'service-proof.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    (WORK/'tea.json').write_text(blob)
    print('export',round(time.perf_counter()-start,3),'s',len(blob))
if __name__=='__main__':
    target=Path(sys.argv[-1]).resolve()if sys.argv[-1].endswith('.blend')else MASTER
    main(target)
