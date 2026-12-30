"""Offline glTF to r160. Preserve tangent handedness and all material regions."""
from pathlib import Path
import json,hashlib,struct,math,base64
here=Path(__file__).resolve().parent
out=here/'work'
out.mkdir(exist_ok=True)
colors=json.loads((out/'palette.json').read_text())
def read(path):
    file=path.read_bytes()
    magic,v,total,n,t=struct.unpack_from('<4sIII4s',file)
    assert (magic,v,total,t)==(b'glTF',2,len(file),b'JSON')
    g=json.loads(file[20:20+n]);buf=file[28+n:]
    assert struct.unpack_from('<I4s',file,20+n)==(len(buf),b'BIN\0')
    assert len(g['meshes'])==len(g['nodes'])==1 and not set(g['nodes'][0])&{'matrix','scale','rotation','translation'}
    def values(k):
        a=g['accessors'][k];b=g['bufferViews'][a['bufferView']]
        kind={5123:'H',5121:'B',5125:'I',5126:'f'}[a['componentType']]
        fmt='<'+kind*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        size=struct.calcsize(fmt);stride=b.get('byteStride',size)
        start=b.get('byteOffset',0)+a.get('byteOffset',0)
        assert start+(a['count']-1)*stride+size<=min(len(buf),b.get('byteOffset',0)+b['byteLength'])
        arr=[struct.unpack_from(fmt,buf,start+j*stride) for j in range(a['count'])]
        if a.get('normalized'):arr=[tuple(x/((1<<(8*struct.calcsize(kind)))-1) for x in r) for r in arr]
        return arr
    for part in g['meshes'][0]['primitives']:
        assert part.get('mode',4)==4
        tag=g['materials'][part['material']]['name'].split('_')[1]
        attrs=[values(part['attributes'][k]) for k in ['POSITION','NORMAL','TEXCOORD_0','TANGENT','COLOR_0']]
        index=[v[0] for v in values(part['indices'])]
        assert len(set(map(len,attrs)))==1 and min(index)>=0 and max(index)<len(attrs[0]) and len(index)%3==0
        yield list(colors).index(tag),list(zip(*attrs)),index
def oct8(n):
    x,y,z=[f/sum(map(abs,n)) for f in n]
    if z<0:x,y=math.copysign(1-abs(y),x),math.copysign(1-abs(x),y)
    return [round(127*f) for f in (x,y)]
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def area(a,b,c):
    d=[x-y for x,y in zip(a,b)];e=[x-y for x,y in zip(a,c)]
    return math.sqrt(max(0,dot(d,d)*dot(e,e)-dot(d,e)**2))/2
def compact(bs):
    # The glass, threads and spoon profiles have many regular rings.
    # Encode byte planes using short literal runs and local back-references.
    table={};dst=bytearray();literals=bytearray();i=0
    def flush():
        if literals:dst.append(len(literals)-1);dst.extend(literals);literals.clear()
    while i<len(bs):
        key=bs[i:i+4];start=table.get(key,-1);table[key]=i
        if start<0 or i-start>=65536:
            literals.append(bs[i]);i+=1
            if len(literals)==128:flush()
            continue
        j=4
        while i+j<len(bs) and j<131 and bs[start+j]==bs[i+j]:j+=1
        flush()
        dst.extend(struct.pack('<BH',128+j-4,i-start))
        for n in range(i+1,i+j):table[bs[n:n+4]]=n
        i+=j
    flush()
    return base64.b64encode(dst).decode()
shapes={}
def pack(f):
    verts=bytearray();index=[];xyz=[]
    for slot,arr,ix in read(f):
        start=len(xyz);index.extend(j+start for j in ix)
        for p,n,st,t,a in arr:
            assert all(math.isfinite(v) for v in (*p,*n,*st,*t,*a))
            assert abs(dot(n,n)-1)<.002 and abs(dot(t,t)-2)<.002 and abs(dot(n,t))<.002 and abs(t[3])==1
            assert min(st)>-.075 and max(st)<1.075 and .48<a[0]<=1
            pos=[round(x*38000) for x in p]
            xyz.append(tuple(k/38000 for k in pos))
            verts.extend(struct.pack('<3h2H4bBB',*pos,*(round((u+.075)*65535/1.15) for u in st),*oct8(n),*oct8(t[:3]),slot+(128 if t[3]<0 else 0),round(a[0]*255)))
    assert len(xyz)<65535 and max(index)<len(xyz)
    areas=[area(*(xyz[i] for i in index[j:j+3])) for j in range(0,len(index),3)]
    assert min(areas)>1e-12,(f,min(areas))
    lo=list(map(min,zip(*xyz)));hi=list(map(max,zip(*xyz)))
    shapes[f.stem]=(xyz,index)
    info=dict(min_m=lo,max_m=hi,n=len(xyz),tri=len(index)//3,min_area_m2=min(areas),sha256=hashlib.sha256(f.read_bytes()).hexdigest())
    raw=b''.join(verts[j::16] for j in range(16))
    delta=struct.pack('<'+'H'*len(index),*[(a-b)&65535 for a,b in zip(index,[0]+index)])
    return info,[len(xyz),len(index),compact(raw+delta[::2]+delta[1::2])]
data={};stats={}
for path in sorted(out.glob('*.glb')):
    rec,d=pack(path);data[path.stem]=d;stats[path.stem]=rec
    print(path.stem,rec['min_m'],rec['max_m'],rec['n'],rec['tri'])
stats['colour_names']=[v[0] for v in colors.values()]
# At rest the spoon is supported by the rolled metal rim. Solve the
# vertical separation on the actual final triangles, not the cage points.
# On each intersection polygon, height difference is affine. Its extreme
# lies at a projected vertex or at an edge crossing.
def clipped(base,clip):
    def half(p,q,t):return (q[0]-p[0])*(t[2]-p[2])-(q[2]-p[2])*(t[0]-p[0])
    d=half(*clip)
    if abs(d)<1.e-13:return
    polygon=list(base)
    for i in range(3):
        p,q=clip[i-1],clip[i]
        into=[]
        for j,b in enumerate(polygon):
            a=polygon[j-1]
            u,v=half(p,q,a)/d,half(p,q,b)/d
            if (u<0)!=(v<0):
                t=u/(u-v)
                into.append(tuple(x+t*(y-x) for x,y in zip(a,b)))
            if v>=0:into.append(b)
        polygon=into
    for p in polygon:
        u=half(clip[1],clip[2],p)/d
        v=half(clip[2],clip[0],p)/d
        y=clip[0][1]*u+clip[1][1]*v+clip[2][1]*(1-u-v)
        yield (y-p[1],p[0],y,p[2])
def contact(tier,theta):
    r=.218;c=math.cos(theta);s=math.sin(theta)
    def triangles(key):
        raw,idx=shapes[key+'_'+tier]
        pts=[((x-r)*c+z*s,y,z*c-(x-r)*s) if key=='Scoop' else (x,y+.1535,z) for x,y,z in raw]
        for j in range(0,len(idx),3):
            face=[pts[k] for k in idx[j:j+3]]
            a,b,h,q=min(x[0] for x in face),max(x[0] for x in face),min(x[2] for x in face),max(x[2] for x in face)
            if key=='Saucepan' and max(v[1] for v in face)<.277:continue
            yield a,b,h,q,face
    bowl=list(triangles('Scoop'));rim=list(triangles('Saucepan'))
    # A conservative x/z binning stage discards unrelated pot faces.
    grab=(-99,);pairs=0
    for a,b,h,q,edge in rim:
        if a>.11 or b<-.749:continue
        for l,r,d,f,wood in bowl:
            if l>b or r<a or d>q or f<h:continue
            pairs+=1
            for p in clipped(wood,edge):grab=max(grab,p)
    assert .42<grab[0]<.6
    print('rolled lip contact',tier,grab,pairs)
    return grab
held={}
for tier in ['high','low']:
    rise=contact(tier,-.541)
    data['Scoop_'+tier].append(rise[0])
    stats['Scoop_'+tier]['restContact']=rise
    pose=contact(tier,-1.161)
    stats['Scoop_'+tier]['heldContact']=pose
    held[tier]=pose[0]
(out/'measure.json').write_text(json.dumps(stats,indent=2,ensure_ascii=False)+'\n')
mats=[[round(x,6) for x in [*c,r,m,k]] for _,c,r,m,k in colors.values()]
module=(here/'kitchen.js.in').read_text().replace('/*MATERIAL42*/',json.dumps(mats,separators=(',',':'))).replace('/*DATA42*/',json.dumps(data,separators=(',',':')))
art=json.loads((out/'grip45.json').read_text())
for k,(n,count,v,i,meta) in list(art['parts'].items()):
    v=base64.b64decode(v);idx=struct.unpack('<%dH'%count,base64.b64decode(i))
    diff=struct.pack('<%dH'%count,*[(a-b)&65535 for a,b in zip(idx,[0]+list(idx))])
    art['parts'][k]=[n,count,compact(b''.join(v[j::15] for j in range(15))+diff[::2]+diff[1::2]),meta]
del art['measure']
art['seat']=held
hands=(here/'operator.js.in').read_text().replace('/*PALM45*/',json.dumps(art,separators=(',',':')))
assert module.count('/*OPERATOR45*/')==1
module=module.replace('/*OPERATOR45*/',hands.rstrip()+'\n\n')
(here.parent/'jam42.js').write_text(module)
print('Module bytes',len(module.encode('utf8')))
