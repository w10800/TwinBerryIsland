"""A host's right hand, remapped from the island's own MPFB topology.
Place this alongside kettle_source.py. The parent folder contains people.js.
Views: local kettle X right, Y up, +Z towards the guest. Conversion to Blender
is a proper rotation. The wrist and sleeve have their own bend weights.
"""
from pathlib import Path
import sys,json,base64,struct
from math import cos,sin,pi,sqrt,hypot
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import bpy
ROOT=Path(__file__).resolve().parent
def make(col,parent,paint,obj,loft,handle):
    paint('palm','11  葵 · 岛民右手肤色', 'f2c4ad',11,'肤色',.561,.0)
    paint('linen','12  度假制服 · 原白棉麻','f2e4c8',12,'棉麻',.73)
    paint('edge','13  咖啡部 · 青瓷缎边','24605e',13,'罗纹',.574)
    paint('stitch','14  收褶 · 杏色压线','b38b62',14,'棉麻',.593)
    paint('button','15  翻袖 · 贝母扣','f6eedb',15,'贝母',.258,.097)
    paint('shade','16  卷边 · 内折暗部','c3ad8e',16,'棉麻',.747)
    def smooth(a,b,x):
        t=max(0.,min(1.,(x-a)/(b-a)));return t*t*(3-2*t)
    db=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT.parent/'people.js'
    host=json.loads(db.read_text().split('const casts=')[1].split(';')[0])['host']
    raw,idx,joints,*_=host['human']
    unpack=lambda fmt,s:list(struct.iter_unpack(fmt,base64.b64decode(s)))
    src=unpack('<6H',raw);faces=unpack('<3H',idx);joint=unpack('<5B',joints)
    wrist=host['joints'][12]
    v={}
    for i,p in enumerate(src):
        if joint[i][0] not in (11,12):continue
        b,h,z=-(p[0]/29000-.8-wrist[0])*1000,-(p[1]/29000-.2-wrist[1])*1000,(p[2]/29000-.8-wrist[2])*1000
        if h< -201:continue
        v[i]=(b,h,z)
    # Sample the actual elbow of the turned wood, not an approximate cylinder.
    def cx(y):
        for a,b in zip(handle[8:17],handle[9:18]):
            if b[2]<=y:return a[0]+(b[0]-a[0])*(a[2]-y)/(a[2]-b[2])
        return .602
    handleMesh=next(o.data for o in col.objects if o.name.startswith('握把 · 弯木'))
    grip=BVHTree.FromPolygons([p.co for p in handleMesh.vertices],[p.vertices[:] for p in handleMesh.polygons])
    def blender(x,y,z):return Vector((x,-z,y))
    # Reference arm curve in the upright pose. Its proximal tangent is
    # not the spout tangent. During pouring this frame rotates at the wrist.
    def guide(t):
        t=max(0.,t)
        x=.727+t*.806-.045*smooth(.311,.86,t)
        y=-.008+t*.381+.129*smooth(.238,.797,t)
        z=.018+t*.649+.042*smooth(.117,.394,t)
        return Vector((x,y,z))
    def frame(t):
        u=(guide(t+.002)-guide(t-.002)).normalized()
        height=(Vector((0,1,0))-u.y*u).normalized()
        back=height.cross(u).normalized()
        return u,height,back
    def bend(b,h,z):
        # Cupped palm, then fingers: each ray starts bending at its own
        # MCP joint, keeping the shorter pinky above the lower handle boss.
        g=smooth(65.,94.,h);s=smooth(31.,82.,h)
        # Neutral fingers fan apart. Compensate the lateral fan before
        # curling around the oval, without welding tips or nail islands.
        threshold=smooth(43,78,h)
        thumb=smooth(17,32,-b)*smooth(11+24*threshold,32+17*threshold,z)*smooth(14,46,h)*smooth(106,98,h)
        short=smooth(20,45,-z);index=smooth(8,23,z)
        height=z+(smooth(4,-33,z)*.215+smooth(6,-8,z)*.052-index*.169)*max(0,h-96)
        y=(-4.+height*1.054+3.1*g)*.001
        palmShift=1.-smooth(0.,86.,h)
        d=93.-.984*h-.0011*h*h
        f=16.-.829*h+.00241*h*h
        along=smooth(0.,92.,h)
        radial=b+8.8*along+max(0,h-95)*.312
        dd=d+radial*(.684-.54*along)
        ff=f-radial*(.829+.15*along)
        # Curl around the neutral line of the entire hand, then narrow the
        # final two phalanges. The thumb pad approaches from the opposite side.
        shorten=short*14.
        alpha=(h-94.+shorten*.54)/(28.8-4.25*short)
        pad=(radial+4.*short+1.4*index)*.917
        fd=-(28.1+pad)*sin(alpha)
        ff2=-(32.2+pad)*cos(alpha)
        dd=dd*(1-g)+fd*g;ff=ff*(1-g)+ff2*g
        if thumb>0:
            q=max(0.,min(1.,(h-40)/56))
            tr=b+33.+.32*(h-40)
            ty=z-36.-.526*(h-40)
            td=37.-47.*q+tr*.342
            tf=15.4+13.8*sin(q*2.122)-.962*tr
            th=31.+ty*.827-9.*q*q
            dd+=(td-dd)*thumb;ff+=(tf-ff)*thumb;y+=(th*.001-y)*thumb
        x=cx(y)+dd*.001
        # Dorsal contour turns past the first metacarpal without breaking
        # the native hand UV or the perimeter of the radius/ulna.
        at=Vector((x,y,.0015+ff*.001))
        fore=guide(-h*.00109)
        _,A,B=frame(max(0.,-h*.00109))
        follow=fore+.00107*A*z+.00106*B*b
        at=at.lerp(follow,smooth(22.,-8.,h))
        p=blender(*at)
        # Project a few tenths into the pad, so rounding and the ten-sided
        # handle cannot create alternating slivers of daylight in contact.
        if h>30:
            for _ in range(2):
                q,n,idx,dist=grip.find_nearest(p)
                signed=(p-q).dot(n)
                if signed<-.0002 and dist<.027:
                    p+=(-.0002-signed)*n
                else:break
        return p
    chosen=[f for f in faces if all(i in v for i in f)]
    xyz=[];tags=[];remap={};oldToNew={};uv=[];polys=[]
    for f in chosen:
        for i in f:
            if i not in oldToNew:
                if v[i] not in remap:
                    remap[v[i]]=len(xyz)
                    xyz.append(bend(*v[i]));tags.append(v[i])
                oldToNew[i]=remap[v[i]]
        ids=[oldToNew[i] for i in f]
        if len(set(ids))<3:continue
        polys.append(ids)
        uv.extend((src[i][3]/65535,src[i][4]/65535) for i in f)
    hand=obj('持壶 · 葵的右手与前臂',xyz,polys,uv,['palm']*len(polys),sharp=2.36)
    hand['原始网格']='people.js / host.human / 11 + 12 / '+host['skin']
    hand['说明']='掌心近端与前臂保留原 UV，手指接触面按木柄实测校正。'
    # Assign edit groups and record the contact of all five separate rays.
    def group(b,h,z):
        if h<0:return '腕与前臂'
        if z>37 and b< -23 and 40<h<100:return '拇指'
        if h<74:return '掌心'
        if z>10:return '食指'
        if z> -13:return '中指'
        if z> -35-.091*(h-90):return '无名指'
        return '小指'
    import collections
    stats=collections.defaultdict(list)
    for i,tag in enumerate(tags):stats[group(*tag)].append(i)
    report={}
    for key,ids in stats.items():
        hand.vertex_groups.new(name=key).add(ids,1,'REPLACE')
        if key in ('腕与前臂','掌心'):continue
        sd=[]
        for i in ids:
            p=xyz[i];c,n,j,d=grip.find_nearest(p);sd.append(d*(-1 if (p-c).dot(n)<0 else 1))
        report[key]={'closest_mm':round(min(sd)*1000,3),'pads':len([a for a in sd if a<.001]),'vertices':len(ids)}
    (ROOT/'contact.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print('Contact',report)
    # An elliptical cut, eased gusset, cuff and retained hollow. The
    # diameter grows gradually up the forearm instead of scaling a cylinder.
    def ring(t,w,d,fold=.001):
        c=guide(t);_,A,B=frame(t);row=[]
        # A x B = -axis; use B then A for outward winding.
        for j in range(24):
            a=j*pi/12
            wrinkle=fold*(.72*cos(6*a+t*11.34)+.32*sin(9*a-t*8.717)+.53*cos(3*a-11.37*t))
            p=c+B*(w+wrinkle)*cos(a)+A*(d+wrinkle)*sin(a)
            row.append(blender(*p))
        return row
    rolls=[
        (.182,.036,.04,.0009),(.142,.036,.041,.0008),(.122,.037,.041,.0005),(.115,.04,.043,.0004),
        (.114,.046,.049,.0006),(.117,.05,.052,.0012),(.124,.051,.053,.0012),(.128,.051,.053,.0010),
        (.132,.051,.053,.0011),(.135,.0515,.053,.0011),(.14,.0515,.054,.0011),(.149,.051,.054,.0009),
        (.169,.052,.055,.0012),(.179,.052,.055,.0011),(.182,.054,.056,.001),(.191,.056,.057,.0022),
        (.197,.054,.056,.002),(.201,.05,.053,.0015)]
    coat=['shade','shade','linen','linen','linen','linen','edge','edge','linen','stitch','linen','linen','edge','edge','linen','linen','shade']
    loft('持壶 · 双折卷袖与青边',[ring(*row) for row in rolls],coat,False,False,smooth=1.31)
    folds=[(.174,.044,.048,.001),(.195,.047,.05,.002),(.209,.058,.06,.007),(.237,.063,.062,.007),
           (.249,.053,.056,.004),(.266,.061,.064,.009),(.28,.064,.062,.009),(.297,.058,.06,.007),
           (.318,.066,.061,.009),(.356,.074,.072,.008),(.381,.068,.068,.012),(.418,.075,.077,.009),
           (.512,.077,.082,.008),(.689,.085,.086,.009),(.829,.102,.098,.009),(.939,.122,.12,.006), (1.086,.133,.125,.006)]
    loft('持壶 · 棉麻肘褶',[ring(*row) for row in folds],'linen',False,False,smooth=1.63,optional=True)
    # A small pearl button at the outside seam of the turned cuff.
    t=.157;c=guide(t);U,A,B=frame(t);out=(A*.584-B*.812).normalized();V=out.cross(U)
    rings=[]
    for h,r in [(.049,.008),(.052,.009),(.055,.009),(.056,.007)]:
        rings.append([blender(*(c+out*h+r*(cos(pi*i/7)*U+sin(pi*i/7)*V))) for i in range(14)])
    loft('持壶 · 贝母锁扣',rings,'button',False,True)
