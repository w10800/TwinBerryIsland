"""Crescent joinery and repoussé inlays. Metres, Z up in Blender.
A positive U runs to the right when walking up to the panel from the
east. In the game frame this is negative Z. Keep the four origins and
the bay/depth attributes while editing, then re-export with --file.
"""
from pathlib import Path
import argparse,base64,struct,math,os,sys,json
for k in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS'):
    os.environ[k]='1'
import bpy,bmesh
from math import pi,tau,sin,cos,sqrt
from mathutils import Vector
here=Path(__file__).resolve().parent
file=here/'湾心 · 眠屿隔扇.blend'
args=argparse.ArgumentParser()
args.add_argument('--file',type=Path)
args.add_argument('--write',action='store_true')
cmd=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])
if not cmd.file and file.exists() and not cmd.write:args.error('已有工程。另存后用 --write 重建，或用 --file 读取可编辑模型。')
def rgb(col):
    return [((col>>n&255)/255.)**2.2 for n in (16,8,0)]
def mat(name,col,kind,rough=.55,metal=0.):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb(col),1.)
    m.use_nodes=True;m.roughness=rough;m.metallic=metal
    m['finish']=kind
    pr=m.node_tree.nodes.get('Principled BSDF')
    for k,v in (('Base Color',m.diffuse_color),('Roughness',rough),('Metallic',metal)):
        pr.inputs[k].default_value=v
    return m
def begin(tag,title,i):
    global coll,pivot
    coll=bpy.data.collections.new(title)
    scene.collection.children.link(coll)
    pivot=bpy.data.objects.new(title+' · 榫位',None)
    pivot.empty_display_size=.1;coll.objects.link(pivot)
    pivot['bay']=tag
    pivot.location=(i%3*4.,i//3*5,0)
def shape(name,vs,faces,m,normals=True,soft=False):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vs,[],faces)
    mesh.materials.append(m)
    mesh.update()
    if normals:
        tree=bmesh.new()
        tree.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(tree,faces=list(tree.faces))
        tree.to_mesh(mesh);tree.free()
    assert not mesh.validate(verbose=False),name
    uv=mesh.uv_layers.new(name='Workpiece')
    for f in mesh.polygons:
        f.use_smooth=soft and len(f.vertices)==4
        # Grain follows the long edge along the height of the panel.
        normal=f.normal
        for j in f.loop_indices:
            p=mesh.vertices[mesh.loops[j].vertex_index].co
            uv.data[j].uv=(p.y+.09*p.x,p.z) if abs(normal.x)>.65 else (p.x+.126*p.z,p.z+.93*p.y)
    o=bpy.data.objects.new(name,mesh)
    coll.objects.link(o);o.parent=pivot
    return o
def grid(name,rows,m,wrap=True,close=True,soft=True):
    w=len(rows[0]);h=len(rows)
    vs=[tuple(p) for row in rows for p in row];faces=[]
    for j in range(h-1):
        for i in range(w if wrap else w-1):
            k=(i+1)%w
            faces.append((j*w+i,j*w+k,(j+1)*w+k,(j+1)*w+i))
    if wrap and close:
        faces += [tuple(range(w-1,-1,-1)),tuple(range((h-1)*w,h*w))]
    return shape(name,vs,faces,m,wrap,soft)
def signed(x,k):
    return math.copysign(abs(x)**k,x)
def pipe(name,pts,r,m,n=7,axis=(1,0,0),power=1.):
    line=list(map(Vector,pts));rows=[]
    for j,p in enumerate(line):
        t=(line[min(j+1,len(line)-1)]-line[max(j-1,0)]).normalized()
        u=t.cross(Vector(axis)).normalized()
        if u.length<.99:u=t.cross(Vector((0,0,1))).normalized()
        v=u.cross(t).normalized()
        d=r[j] if isinstance(r,list) else r
        a,b=d if isinstance(d,tuple) else (d,d)
        rows.append([p+a*signed(cos(k*tau/n),power)*u+b*signed(sin(k*tau/n),power)*v for k in range(n)])
    return grid(name,rows,m)
def arch(name,origin,axes,radii,material,sides=20):
    o=Vector(origin);x,y,z=map(Vector,axes)
    return grid(name,[[o+r*cos(j*tau/sides)*x+r*sin(j*tau/sides)*y+d*z for j in range(sides)]for d,r in radii],material)
# Height and width coordinates on the rolled timber form are measured
# independently from the two faces. Inlay depth is relative to the silk.
def panelP(u,y,t=0):
    d=U*u
    return (-1.802+.062*(1-d*d)+.053*sin(pi*d+.686*style)+t,u-.439,y)
def cutline(u):
    q=u/1.398
    return [
       2.268+.271*cos(.6*pi*q+.241),
       2.181+.37*sqrt(max(0.,1-.85*q*q)),
       2.312+.236*sin(pi*(q+.301))-.063*q,
       2.305+.182*cos(pi*q-.507)+.083*sin(1.5*pi*q)
    ][style]
def foil(name,spine,w,m,t=.072,s=1,steps=20):
    rows=[]
    for k in range(steps+1):
        p=k/steps
        u,h=spine(p)
        a,b=spine(max(0,p-.002));c,d=spine(min(1,p+.002))
        e,f=d-b,a-c
        n=math.hypot(e,f);e/=n;f/=n
        r=max(.0019,w*(sin(pi*p)**.72))
        rows.append([panelP(u+r*e*cos(j*tau/8),h+r*f*cos(j*tau/8),
            s*(t+min(.012,r*.263)*sin(j*tau/8)))for j in range(8)])
    return grid(name,rows,m)
def branch(name,xy,m,t=.079,r=.006,s=1,n=6):
    pipe(name,[panelP(u,h,t*s)for u,h in xy],r,m,n)
def disk(name,u,y,r,m,t=.069,s=1):
    arch(name,panelP(u,y,t*s),((0,1,0),(0,0,1),(s,0,0)),[(-.018,.94*r),(.002,r),(.012,.945*r),(.013,.829*r)],m,30)
def orbit(name,u,y,r,m,t=.082,s=1,rd=.005,low=0,hi=1):
    count=max(14,int(40*(hi-low)))
    path=[(u+r*cos(tau*(low+(hi-low)*k/count)),y+r*sin(tau*(low+(hi-low)*k/count)))for k in range(count+1)]
    branch(name,path,m,t,rd,s)
def petal(u,h,a,length,w,m,t=.084,s=1):
    foil('凿叶',lambda p:(u+length*cos(a+.086*p)*p,h+length*sin(a+.086*p)*p),w,m,t,s,10)
def pattern(k):
    if k==0:
        # Folded waves with a cut horizon in two types of anodised brass.
        disk('倒影 · 晨星',.568,1.653,.259,coral)
        orbit('日晕',.568,1.653,.274,brass,.079,rd=.008)
        for i in range(6):
            def pt(p):
                u=2.634*p-1.317
                return (u,.516+i*.139+.145*sin(4.214*p+.942*i)+.225*p*p)
            foil('波峰',pt,.049 if i%2 else .079,[patina,cream,bronze][i%3],.078+i*.003,1,38)
        for i in range(3):
            branch('流金',[(u,1.694+.109*i+.058*cos(u*2.8+i*.443))for u in [-1.29+j*.066 for j in range(20)]],brass,.069,.008)
    elif k==1:
        disk('圆月',-.53,1.52,.328,cream)
        for i in [0,1,2]:
            orbit('月轨',-.53,1.52,.362+i*.056,brass,.078,1,.006,.059*i,1-.142*i)
        for i in range(11):
            u=.095+i*.107
            path=[(u+.103*sin(t*pi+k),.347+t*(.774+.52*sin(i*.4)))for t in [j/14 for j in range(15)]]
            branch('潮间纹',path,[cream,patina,bronze][i%3],.074,.007)
        for u,v,r in [(-1.09,.96,.031),(.161,1.891,.043),(.677,1.543,.022),(.918,1.871,.041),(.225,1.558,.014)]:
            disk('星钉',u,v,r,brass,.07)
    elif k==2:
        # A pair of seabirds outlined in repoussée wire.
        disk('映日',-.651,1.673,.248,coral)
        for j,(u,h,s) in enumerate([(-.427,1.467,.878),(.548,1.246,.703)]):
            mirror=1 if j==0 else -1
            for side in [-1,1]:
                def wing(p):return (u+mirror*side*(.61*p+.046*p*p)*s,h+s*(.39*sin(p*pi*.845)-.071*p+.162*p*(side+1)))
                foil('迎风翼',wing,.063 if side>0 else .082,cream,.091+j*.009)
                branch('翼尖镶边',[(wing(i/20)[0],wing(i/20)[1]+.03*sin(pi*i/20))for i in range(21)],brass,.104+j*.009,.005)
            foil('燕尾',lambda p:(u+mirror*.261*p*s,h+s*(.109*p-.122*sin(p*pi))),.051,cream,.093)
        for j in range(5):
            def ripple(f):return ((f-.5)*(2.311-.241*(j%3)),.536+j*.124+.036*sin(5*pi*f+1.674*j))
            foil('汀上浅纹',ripple,.027,[brass,patina,cream][j%3],.073,1,31)
    else:
        for i in range(3):
            pts=[(-1.278+2.2*f,.432+f*(.713+.321*i)+.083*sin(f*pi*3+i*.86))for f in [k/34 for k in range(35)]]
            branch('枝干',pts,bronze,.073,.013)
            for j in range(5):
                p=pts[4+j*6];petal(*p,.614+1.41*(j%2)+.11*i,.251,.062,patina,.08+.009*i)
        for u,h,r in [(-.683,1.335,.281),(.076,.956,.182),(.624,1.774,.301)]:
            for j in range(6):petal(u,h,pi*j/3+.134,r,.087,cream,.095)
            disk('栀子蕊',u,h,.048,brass,.103)
    # Pressed reed and three simple stems on the private, pillow side.
    for i in [-1,0,1]:
        u=.39*i
        branch('苇秆',[(u+.089*sin(k*.21+i*.52),.407+k*.083)for k in range(15)],brass,.068,.008,-1)
        for k in [3,5,8,12]:
            p=(u+.089*sin(k*.21+i*.52),.407+k*.083)
            petal(*p,.669+(k%3)*.911,.251,.038,bronze if k%2 else patina,.073,-1)

def screen(style):
    # A single steam-bent shoe, matched head rail and double-faced silk
    # lining. The fine bead is held in a recessed groove, not on the fabric.
    col=[0x3d7678,0x465776,0x315b62,0x926047][style]
    wood=[teak,walnut,teak,ash][style]
    lining=mat(['潮色麻','夜缎','黛青织锦','栀子熟绢'][style],col,2,.84)
    base=[(-.086,0),(.086,0),(.091,.037),(.086,.07),(.073,.093),(-.073,.093),(-.088,.066)]
    def shoe(j):
        u=1.446*(j/19-1)
        return [panelP(u,h,t) for t,h in base]
    grid('弧口踢脚',[shoe(j) for j in range(39)],bronze,soft=False)
    for s in [-1,1]:
        pipe('压边 · 地线',[panelP(1.44*(j/19-1),.077,s*.082) for j in range(39)],.006,brass,6)
    left,right=-1.411,1.411
    us=[left+(right-left)*i/38 for i in range(39)]
    for u in (left,right):
        pipe('斜榫站挺',[panelP(u,h)for h in [.046,.103,cutline(u),cutline(u)+.046]],(.062,.081),wood,12,power=.355)
        for z in [.149,cutline(u)-.036]:
            pipe('铸铜卡箍',[panelP(u,h)for h in [z-.021,z+.021]],(.064,.084),brass,12,power=.277)
    bottom=.269 if style%2==0 else .317
    # The padded lining below the rolled rail follows its entire curve.
    for side in [-1,1]:
        for idx in range(2):
            z=lambda u:cutline(u) if idx else bottom
            if side==1:
                pipe('横枨',[panelP(u,z(u)) for u in us],(.044,.065),wood,10,power=.358)
            pipe('弯边嵌金',[panelP(u,z(u)+(.014 if idx else -.011),side*.065)for u in us],.0065,brass,6)
        path=[]
        for j in range(7):
            path.append([panelP(u,bottom+(cutline(u)-bottom)*j/6,side*(.047+.008*sin(pi*j/6))) for u in us])
        grid('长绢 · 国色' if side==1 else '长绢 · 入梦',path if side==1 else path[::-1],lining,False,False)
    # A shallow open light slot below the panel. Individual tenons
    # are centred on the curved shoe, never through its outside lip.
    rods=[6,11,8,9][style]
    for i in range(rods):
        u=-1.316+i*2.632/(rods-1)
        pipe('立芯',[panelP(u,.085),panelP(u,bottom-.032)],.015,brass,7)
    # Fine side rails sit proud of the backing on both surfaces.
    for i in [-1,1]:
        for t in [-.058,.058]:
            u=i*1.309
            pipe('帘边锚线',[panelP(u,bottom,t),panelP(u,cutline(u),t)],.006,brass,6)
    pattern(style)

def returns():
    # Join the two partitions to the real sill and headboard. Open the
    # dressing entry between Z=-4.22 and Z=-1.72, opposite the slider.
    coords=[(-2.553,-.834),(-2.06,-.834)]
    for j in range(1,10):
        a=j*pi/18
        coords.append((-2.06+.302*sin(a),-1.136+.302*cos(a)))
    coords.append((-1.758,-1.723))
    for g in range(2):
        if g:
            coords=[(-2.223,-5.882),(-2.116,-5.882)]+[
                 (-2.116+.356*sin(j*pi/22),-5.526-.356*cos(j*pi/22)) for j in range(1,12)]+[(-1.76,-4.196)]
        top=2.921 if g else 2.747
        spans=[0]
        for a,b in zip(coords,coords[1:]):spans.append(spans[-1]+math.dist(a,b))
        def node(p,z,edge=0):
            span=p*spans[-1]
            j=next((i for i in range(len(spans)-1)if spans[i+1]>=span),len(coords)-2)
            t=(span-spans[j])/(spans[j+1]-spans[j])
            x,v=coords[j]
            dx,dz=coords[j+1][0]-x,coords[j+1][1]-v
            distance=math.hypot(dx,dz)
            return (x+t*dx+edge*dz/distance,-v-t*dz+edge*dx/distance,z)
        for k,(y,w,h,m) in enumerate([(.044,.063,.044,bronze),(.118,.045,.04,ash),
               (.168,.051,.009,brass),(top-.054,.053,.051,teak),(top-.021,.055,.009,brass)]):
            pipe('弧脚' if k<3 else '压顶',[node(j/34,y)for j in range(35)],(w,h),m,8,(0,0,1),.339)
        n=17 if g else 14
        for i in range(n):
            u=i/(n-1)
            pipe('格栅竖杆',[node(u,.119),node(u,top-.083)],(.022,.021),teak,8,power=.49)
            if i%3==0:
                for t in [.243,top-.163]:pipe('格栅铜钉',[node(u,t),node(u,t+.048)],.029,brass,8)
        if g:
            # The plain gathered linen closes the view on entering. The
            # narrow strips are modelled, with a different fold at each end.
            us=range(103)
            def at(i,j,back):
                p=i/102;v=j/6
                roll=.027*sin(tau*16*p+.08*sin(pi*v))+.0023*cos(4*pi*p)
                return node(p,.151+(top-.212)*v,roll+.051+back*.005)
            grid('玄关 · 细褶',[ [at(i,j,0)for i in us]for j in range(7)],gauze,False,False)
            grid('玄关 · 衬布',[ [at(i,j,1)for i in us]for j in range(6,-1,-1)],cream,False,False)
            for i in [0,102]:pipe('垂边',[at(i,0,0),at(i,6,0)],.016,bronze,8)
            for j in [.174,.268,top-.139]:
                pipe('纱缎卷边',[node(i/102,j,.049+.027*sin(16*tau*i/102))for i in us],.007,brass,5,(0,0,1))
        for i in [0,1]:
            pipe('收边立梃',[node(i,.03),node(i,top-.006)],(.047,.051),teak,10,power=.42)
            for j in [.034,top-.066]:pipe('柱脚',[node(i,j),node(i,j+.044)],(.053,.064),brass,8,power=.35)

def carry():
    # One small clasp-top travel case resting on the western twin stool.
    # Half-turn elliptical handle and two differently sized luggage charms.
    def rim(w,d,r,z):
        rows=[]
        for i in range(4):
            x=(1 if i in [0,3] else -1)*(w/2-r);y=(1 if i in [0,1] else -1)*(d/2-r)
            for j in range(5):
                a=tau*(i+j/4)/4
                rows.append((x+r*cos(a),y+r*sin(a),z))
        return rows
    base=[(.003,.501,.332,.042),(.018,.522,.35,.045),(.061,.535,.362,.048),(.14,.525,.349,.049),
          (.176,.509,.331,.044),(.221,.486,.318,.046),(.239,.451,.28,.054),(.245,.386,.248,.059)]
    grid('手提包 · 植鞣皮',[rim(w,d,r,y)for y,w,d,r in base],ochre)
    for side in [-1,1]:
        for s in [-1,1]:
            arch('包脚',(side*.181,s*.106,0),((1,0,0),(0,1,0),(0,0,1)),[(0,.011),(.004,.013),(.009,.009)],bronze,10)
    grid('围合拉链',[rim(.528,.352,.046,h)for h in [.135,.144]],brass)
    for side in [-1,1]:
        x=side*.161
        spine=[(x,v,h)for v,h in [(-.168,.022),(-.183,.063),(-.174,.174),(-.145,.237),(-.071,.249),(.071,.249),(.145,.237),(.174,.174),(.183,.063),(.168,.022)]]
        pipe('缝边肩袢',spine,(.022,.009),walnut,8,(1,0,0),.37)
        arch('印钉',(x,-.178,.099),((1,0,0),(0,0,1),(0,-1,0)),[(-.008,.011),(.01,.011),(.013,.009)],brass,12)
    for side in [-1,1]:
        sy=side*.039
        def handle(i):
            u=i/22
            return (.109*cos(pi*u),sy+.014*side*sin(pi*u),.241+.079*sin(pi*u)**.58)
        pipe('双层手把',[handle(j)for j in range(23)],(.009,.013),walnut,10,(0,1,0),.56)
        for i in [0,22]:
            x,y,z=handle(i)
            arch('拉环座',(x,y,z),((1,0,0),(0,1,0),(0,0,1)),[(-.009,.014),(.012,.013),(.018,.008)],brass,10)
    for j in [-1,1]:
        x=.075+.025*j;h=.116+.015*j
        pipe('钥匙绳',[(.104,-.045,.264),(x,-.168,.227),(x-.004,-.212,h+.022)],.003,walnut,6)
        arch('莓果双牌',(x,-.214,h),((1,0,0),(0,0,1),(0,-1,0)),[(-.004,.016),(-.002,.024),(.004,.024),(.006,.02)],brass,16)
        arch('珐琅点色',(x,-.214,h),((1,0,0),(0,0,1),(0,-1,0)),[(.005,.018),(.009,.016)],coral if j>0 else lapis,16)
    for j in range(13):
        x=-.218+.036*j
        pipe('压边针脚',[(x,-.176,.157),(x+.017,-.176,.157)],.00155,cream,5,(0,1,0))

def dresser():
    # The reverse of the headboard faces the wardrobe. All distances are
    # measured from its back. The screen and the dressing mirror leave
    # both doorways and the path from the entrance to the terrace intact.
    chalk=mat('白沙微晶',0xede4d3,4,.329,.042)
    lamp=mat('缎面灯管',0xffe5b7,6,.51,.0)
    ink=mat('沉香漆',0x394843,4,.339,.144)
    texture=mat('凳面 · 灰绿呢',0x627a71,2,.831)
    silk=mat('珠白呢',0xe4d6bd,2,.868)
    axis=((1,0,0),(0,1,0),(0,0,1))
    def drum(name,x,u,rr,m,n=18):
        arch(name,(x,u,0),axis,rr,m,n)
    def tray(name,x,u,w,d,h,t,r,m):
        def perimeter(z,k):
            rows=[]
            for i in range(4):
                l=(1 if i in [0,3]else -1)*(w/2-r)
                b=(1 if i in [0,1]else -1)*(d/2-r)
                for j in range(6):
                    a=tau*(i+j/5)/4
                    rows.append((x+l+(r-k)*cos(a),u+b+(r-k)*sin(a),z))
            return rows
        bevel=min(t*.212,.011)
        grid(name,[perimeter(h,bevel),perimeter(h+bevel,0),perimeter(h+t-bevel,0),perimeter(h+t,bevel)],m,soft=False)
    oval=lambda u,r,d,h:[(r*cos(j*tau/48),u,h+d*sin(j*tau/48))for j in range(49)]
    # Three backed rings, the glass is a separate render surface.
    for v,r,d,w,m in [(.039,.716,.918,.036,teak),(.073,.703,.905,.014,brass),(.045,.787,.989,.008,bronze)]:
        pipe('椭圆镜 · 磨边',oval(v,r,d,1.843),w,m,9,(0,1,0))
    arch('椭圆镜 · 背衬',(0,0,1.843),((.72,0,0),(0,0,.92),(0,1,0)),
         [(.001,.99),(.037,1),(.046,.975)],ink,48)
    for side in [-1,1]:
        x=side*.994
        for h in [1.407,2.115]:
            arch('灯座 · 一字螺钉',(x,0,h),((1,0,0),(0,0,1),(0,1,0)),
                 [(.0,.081),(.024,.081),(.037,.036),(.124,.022)],bronze)
        drum('灯芯 · 玉柱',x,.123,[(1.21,.03),(1.24,.055),(1.29,.061),(2.276,.061),(2.323,.051),(2.352,.026)],lamp)
        for j in [1.188,2.296]:
            drum('灯头',x,.123,[(j,.052),(j+.016,.061),(j+.069,.061),(j+.082,.059)],brass)
        # Turned brass ferrules and recessed drawer cabinets.
        for i in [-1,1]:
            for j in [-1,1]:
                drum('铜头脚',side*1.015+i*.238,.301+j*.155,
                   [(0,.024),(.009,.033),(.071,.034),(.084,.026),(.647,.044)],teak,10)
                drum('套靴',side*1.015+i*.238,.301+j*.155,
                   [(0,.026),(.007,.034),(.054,.034),(.069,.037)],brass,10)
        tray('边柜',side*1.012,.316,.713,.486,.31,.441,.096,walnut)
        for j in range(2):
            y=.335+j*.204
            tray('抽屉 · 收纳',side*1.012,.55,.611,.059,y,.189,.024,ash)
            pipe('抽屉 · 弧形拉手',[(side*1.012+.078*cos(k*pi/12),.559+.059*sin(k*pi/12),y+.102)for k in range(13)],.009,brass,8,(0,0,1))
    tray('镜台 · 底唇',0,.299,2.851,.556,.712,.053,.204,teak)
    tray('镜台 · 铜丝',0,.299,2.817,.549,.765,.018,.207,brass)
    tray('镜台 · 石面',0,.313,2.904,.597,.783,.047,.221,chalk)
    # The fluted statement stool tucks in below the floating edge.
    drum('绒凳 · 趾口',0,.862,[(0,.265),(.019,.273),(.046,.273),(.056,.239)],bronze,32)
    drum('绒凳 · 缩腰',0,.862,[(.05,.239),(.076,.268),(.23,.239),(.343,.272),(.39,.305)],texture,36)
    for j in range(22):
        a=tau*j/22
        pipe('绒凳 · 竖绲',[(r*cos(a),.862+r*sin(a),h)for h,r in [(.071,.269),(.222,.241),(.344,.276)]],.0075,patina,5)
    drum('绒凳 · 浮枕',0,.862,[(.351,.264),(.36,.306),(.384,.331),(.45,.33),(.484,.313),(.494,.278),(.501,.181),(.498,.051)],silk,40)
    for h in [.398,.461]:
        pipe('绒凳 · 夹绳',[(.326*cos(j*tau/44),.862+.326*sin(j*tau/44),h)for j in range(45)],.005,brass,5,(0,0,1))
    # Enamel tray, a perfume atomiser and a bottle of hand lotion.
    tray('盥具 · 影青小托',-.924,.348,.589,.298,.83,.025,.109,patina)
    for i,(x,u,r,h,glaze) in enumerate([(-1.096,.346,.061,.122,coral),(-.93,.323,.066,.214,cream),(-.774,.406,.051,.143,ink)]):
        b=.855;top=b+h
        drum('釉瓶',x,u,[(b,.78*r),(b+.013,r),(b+h*.738,r),(top-.02,.781*r),(top,.367*r),(top+.028,.369*r)],glaze,22)
        drum('雾金瓶颈',x,u,[(top,.403*r),(top+.03,.422*r),(top+.034,.32*r)],brass)
        drum('印字腰封',x,u,[(b+h*.271,r+.0009),(b+h*.576,r+.0009)],chalk)
        if i==1:
            drum('提泵',x,u,[(top+.031,.011),(top+.053,.011)],ink,10)
            pipe('出液嘴',[(x,u,top+.054),(x-.053,u,top+.056),(x-.067,u,top+.05)],.009,brass,8,(0,0,1))
        else:drum('盖 · 磨砂石',x,u,[(top+.024,r*.584),(top+.048,r*.59),(top+.061,r*.413)],walnut)
    # Low ring bowl and its two slim, differently coloured rings.
    drum('收戒盘',.822,.311,[(.83,.088),(.843,.126),(.88,.161),(.887,.155),(.85,.117),(.848,.077)],ink,28)
    for j in range(2):
        pipe('对戒',[(.783+j*.065+.024*cos(i*tau/24),.324+.024*sin(i*tau/24),.851) for i in range(25)],
             .0037,brass if j else cream,7,(0,0,1))
    drum('薰香',1.136,.273,[(.83,.079),(.853,.091),(.952,.086),(.983,.051),(.991,.053)],ochre,24)
    for j in range(-3,4):
        pipe('香枝',[(1.136+j*.006,.269,.958),(1.145+.039*j,.26+.066*cos(j),1.223+.031*sin(3*j+.173))],.0029,walnut,5)

U=1/1.424
if cmd.file:
    bpy.ops.wm.open_mainfile(filepath=str(cmd.file.resolve()),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.threads_mode='FIXED';scene.render.threads=1
    scene.unit_settings.system='METRIC'
    scene.unit_settings.length_unit='MILLIMETERS'
    scene.render.filepath='//'
    coll=None;pivot=None
    brass=mat('浅金镶边',0xd5aa69,3,.357,.59)
    bronze=mat('烟青古铜',0x745944,3,.471,.489)
    patina=mat('孔雀石绿',0x6aab9f,4,.388,.146)
    cream=mat('贝母白',0xf1e3c7,4,.391,.13)
    coral=mat('珊瑚漆',0xc9583e,4,.434,.12)
    lapis=mat('青金石',0x375b8d,4,.38,.17)
    teak=mat('柚木',0x9c6747,1,.454)
    walnut=mat('胡桃',0x644333,1,.416)
    ash=mat('白蜡木',0xaa8057,1,.489)
    gauze=mat('珠白纱',0xe6d4b9,2,.869)
    ochre=mat('蜜棕牛皮',0xb36b40,5,.523)
    for style,tag in enumerate(['海盐','月帐','双汀','白栀']):
        begin(str(style),tag+' · 床畔屏',style)
        screen(style)
    begin('return','更衣间 · 两面收边',4)
    returns()
    begin('bag','双莓 · 随身箱',5)
    carry()
    begin('dresser','岛影 · 梳妆台',6)
    dresser()
    bpy.context.view_layer.update()
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
ctx=bpy.context
scene.render.threads_mode='FIXED';scene.render.threads=1
ctx.view_layer.update()
palette=[];parts={};meta={}
def material_slot(m):
    t=[*[round(k,5)for k in m.diffuse_color[:3]],round(m.roughness,4),round(m.metallic,4),int(m['finish'])]
    if t not in palette:palette.append(t)
    return palette.index(t)
for axis in sorted([o for o in scene.objects if 'bay' in o],key=lambda q:q['bay']):
    tag=axis['bay']
    # Quantize relative to the hardware, so the two sides of a small
    # clasp or the tips of a petal never collapse to the same point.
    bias,scale=([0,.15,0],[97000,125000,121000]) if tag=='bag' else (
        ([-2.,1.45,-3.36],[48000,20800,11900]) if tag=='return' else
        ([-1.8,1.3,.439],[71100,23200,21100]))
    if tag=='dresser':bias,scale=([0,1.415,-.58],[20200,21100,42000])
    table={};ix=[];lo=[1e5]*3;hi=[-1e5]*3;zero=0
    for ob in sorted(axis.children,key=lambda q:q.name):
        e=ob.evaluated_get(ctx.evaluated_depsgraph_get())
        g=e.to_mesh();g.transform(axis.matrix_world.inverted()@e.matrix_world)
        g.calc_loop_triangles();uv=g.uv_layers['Workpiece'].data
        shade=material_slot(g.materials[0])
        def game(a):return (a.x,a.z,-a.y)
        for t in g.loop_triangles:
            batch=[]
            for n in t.loops:
                a=g.loops[n];xyz=game(g.vertices[a.vertex_index].co)
                for k in range(3):lo[k]=min(lo[k],xyz[k]);hi[k]=max(hi[k],xyz[k])
                coords=[round((v-bias[i])*scale[i])for i,v in enumerate(xyz)]
                assert max(abs(v)for v in coords)<32767,(ob.name,coords)
                packet=struct.pack('<hhhbbbBhh',*coords,*[round(v*127)for v in game(a.normal)],shade,*[round(x*3300)for x in uv[n].uv])
                batch.append((Vector(coords),packet))
            a,b,c=[v[0]for v in batch]
            if (b-a).cross(c-a).length<.12:
                print("Check vertex precision",ob.name,flush=True);zero+=1
                continue
            for _,data in batch:
                if data not in table:table[data]=len(table)
                ix.append(table[data])
        e.to_mesh_clear()
    assert len(ix)>0 and len(table)<65535 and zero==0,(tag,len(ix),len(table),zero)
    buf=b''.join(table)+struct.pack('<%sH'%len(ix),*ix)
    parts[tag]=[len(table),len(ix),bias,scale,base64.b64encode(buf).decode('ascii')]
    meta[tag]=dict(pieces=len(axis.children),vertices=len(table),triangles=len(ix)//3,discard=zero,
                  lo=[round(x,6)for x in lo],hi=[round(x,6)for x in hi])
    print(tag,meta[tag],flush=True)
assert set(parts)=={'0','1','2','3','return','bag','dresser'}
report={'materials':len(palette),'parts':meta}
(here/'profile.json').write_text(json.dumps(report,indent=2)+'\n')
dest=here.parent/'陈设素材';dest.mkdir(exist_ok=True)
(dest/'crescent45.js').write_text('// Editable models and export in 湾心细木工坊. UVs in metres.\nconst CrescentCarvings45='+json.dumps(dict(palette=palette,parts=parts),separators=(',',':'))+';\n')
