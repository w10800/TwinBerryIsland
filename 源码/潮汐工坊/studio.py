# Blender 4.5 LTS • shop-scale assets • X/right, Y/up, Z/customer in metres.
# Objects are individually named and use live bevels. Native Blender +Z is up.
# Without --create this always reopens the edited master, never overwrites it.
import bpy, bmesh, os, sys, math, struct, base64, json
from pathlib import Path
from math import sin,cos,pi,sqrt,exp,atan2
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
here=Path(__file__).resolve().parent
source=here/'TideDepartments45.blend'
def B(p):return Vector((p[0],-p[2],p[1]))
def G(p):return (p[0],p[2],-p[1])
palette={
 'ebony':(0x29353a,.36,.51,1),'leather':(0x704333,.58,.08,3),'almond':(0xeadbc0,.45,.02,0),
 'wood':(0xba8255,.44,.016,2),'rosewood':(0x75432b,.36,.0,2),'ash':(0xd8ac7b,.41,.03,2),
 'iron':(0x3a4344,.29,.84,1),'bronze':(0xbb8954,.29,.78,1),'rim':(0xe6b766,.24,.76,1),
 'steel':(0xbac3c5,.285,.87,1),'nickel':(0x75818a,.372,.78,1),'gun':(0x1a2932,.34,.62,1),
 'jade':(0x1c6963,.235,.39,0),'red':(0xaa5137,.283,.25,0),'teal':(0x3a9596,.314,.16,0),
 'frost':(0xcde4dd,.28,.04,0),'saffron':(0xd09241,.27,.19,0),'white':(0xf7efdc,.257,.08,0),
 'paper':(0xffefd5,.66,.01,0),'graphite':(0x212627,.68,.015,3),'leaf':(0x387658,.49,.071,3),
 'glass':(0x274c69,.119,.45,4),'glint':(0x7aabbf,.16,.47,4),
 'crust':(0xcb6b26,.56,.0,5),'butter':(0xf2b663,.48,.0,5),'toast':(0x994917,.379,.0,5),
 'almonds':(0xf4ca82,.565,.0,5),'cream':(0xffefcc,.469,.0,5),'berry':(0xaf2642,.32,.03,0),
 'linen':(0xc2cec5,.78,.012,3),'denim':(0x36607a,.76,.0,3),'navy':(0x213745,.69,.0,3)
}
materials={}
TAU=2*pi
linear=lambda x:x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
def material(tag):
    if tag in materials:return materials[tag]
    rgb,r,m,f=palette[tag]
    mat=bpy.data.materials.new(tag)
    mat.diffuse_color=(*[linear(((rgb>>i)&255)/255) for i in (16,8,0)],1)
    mat.roughness=r;mat.metallic=m;mat['surface45']=f
    materials[tag]=mat
    return mat
def asset(key,offset,size=1):
    global col,origin
    col=bpy.data.collections.new(key);bpy.context.scene.collection.children.link(col)
    origin=bpy.data.objects.new('Origin • '+key,None);col.objects.link(origin)
    origin.empty_display_size=.08;origin.location=B(offset);origin.scale=(size,size,size)
    origin['asset45']=key
def mesh(name,verts,faces,pig,pos=(0,0,0),smooth=False,r=0,seg=2):
    geo=bpy.data.meshes.new(name)
    geo.from_pydata([B(p) for p in verts],[],faces);geo.update()
    bm=bmesh.new();bm.from_mesh(geo)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(geo);bm.free()
    geo.materials.append(material(pig))
    for face in geo.polygons:face.use_smooth=smooth
    obj=bpy.data.objects.new(name,geo);col.objects.link(obj);obj.parent=origin
    obj.location=B(pos)
    if r:
        m=obj.modifiers.new('Edge fillet','BEVEL');m.width=r;m.segments=seg;m.limit_method='ANGLE';m.harden_normals=True
        m.angle_limit=.66
    return obj
def box(name,p,dim,c,r=.004,seg=2):
    w,h,d=[a*.5 for a in dim]
    v=[(i*w,j*h,k*d) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    return mesh(name,v,[(0,1,3,2),(4,6,7,5),(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6)],c,p,False,min(r,w*.89,h*.89,d*.89),seg)
def strips(name,rings,c,cap=True,smooth=True,closed=False,base=(0,0,0)):
    n=len(rings[0]);v=sum(rings,[]);f=[]
    for j in range(len(rings)-(0 if closed else 1)):
        l=((j+1)%len(rings))*n
        for i in range(n):
            k=(i+1)%n
            f.append((j*n+i,j*n+k,l+k,l+i))
    if cap and not closed:f.extend([tuple(range(n)),tuple(range(len(v)-n,len(v)))])
    return mesh(name,v,f,c,base,smooth)
def turn(name,p,profile,c,axis='y',n=18):
    def point(u,v,h):
        return (u,h,v) if axis=='y' else (u,v,h) if axis=='z' else (h,u,v)
    return strips(name,[[point(r*cos(TAU*i/n),r*sin(TAU*i/n),h) for i in range(n)] for h,r in profile],c,base=p)
def rod(name,a,b,r,c,n=10):
    A,D=Vector(a),Vector(b)-Vector(a);h=D.length
    def nu(z,R):return [(R*cos(TAU*i/n),R*sin(TAU*i/n),z) for i in range(n)]
    o=strips(name,[nu(0,r),nu(h,r)],c,base=a)
    o.rotation_mode='QUATERNION';o.rotation_quaternion=B((0,0,1)).rotation_difference(B(D.normalized()))
    for face in o.data.polygons:
       if len(face.vertices)>4:face.use_smooth=False
    return o
def profile(name,p,outline,th,c,bevel=.003,side=False):
    v=[(s*th*.5,y,x) if side else (x,y,s*th*.5) for s in (-1,1) for x,y in outline];n=len(outline)
    f=[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    return mesh(name,v,f,c,p,False,bevel)
def ring(name,p,r,s,c,axis='z',n=24,k=6):
    def point(a,b):
        d=r+s*cos(b);u,v=d*cos(a),d*sin(a);w=s*sin(b)
        return (u,v,w) if axis=='z' else (u,w,v) if axis=='y' else (w,u,v)
    return strips(name,[[point(i*TAU/n,j*TAU/k) for j in range(k)] for i in range(n)],c,closed=True,base=p)
def tube(name,path,r,c,k=7,loop=False):
    spine=list(map(Vector,path));rings=[]
    for i,p in enumerate(spine):
        t=(spine[(i+1)%len(spine) if loop else min(i+1,len(spine)-1)]-spine[(i-1)%len(spine) if loop else max(i-1,0)]).normalized()
        if not i:left=t.orthogonal().normalized()
        z=t.cross(left).normalized();left=z.cross(t).normalized()
        rings.append([tuple(p+r*(cos(TAU*j/k)*left+sin(TAU*j/k)*z)) for j in range(k)])
    return strips(name,rings,c,closed=loop)
def oval(name,p,r,c,n=12,d=8):
    return strips(name,[[(r[0]*cos(TAU*i/n)*cos(a),r[1]*sin(a),r[2]*sin(TAU*i/n)*cos(a)) for i in range(n)] for a in [-1.534+j*3.068/d for j in range(d+1)]],c,base=p)
def pastry():
    # True swept laminated shells with a sealed tip on both horns.
    asset('crescent',(0,0,0),3)
    point=lambda u,t,sg:(.181*u,.046-.029*u*u+.055*t,.104*u*u+.036*sg)
    def sweep(lo,hi,raised,label,c):
        sections=[]
        for j in range(6):
            t=j/5;u=lo+(hi-lo)*t
            r=max(.026,(1-u*u))**.89
            r*=.934+raised*(.144*sin(t*pi)**.39+.11*(1-t))
            row=[]
            for i in range(16):
                a=i*TAU/16
                h=max(.002,.05-.036*u*u+.039*r*cos(a))
                z=.118*u*u+.055*r*sin(a)
                x=.178*u-.067*u*r*sin(a)+.0017*cos(4*a)*sin(2*t*pi)
                row.append((x,h,z))
            sections.append(row)
        return strips(label,sections,c)
    sweep(-1,1,0,'Honeycomb centre','butter')
    for j in range(9):
        lo=(j-4)*.219
        sweep(lo-.106,lo+.108,1,'Rolled butter layer','crust' if j%2 else 'butter')
        u=lo+.081
        vein=[]
        for n in range(14):
            a=n*.315-1.985;r=max(.034,1-u*u)**.89*1.22
            vein.append((.178*u-.067*u*r*sin(a),max(.003,.05-.036*u*u+.039*r*cos(a)),.118*u*u+.055*r*sin(a)))
        tube('Caramelised seam',vein,.00141,'toast',4)
    for i in range(8):
        u=.57*sin(i*5.4)
        o=oval('Toasted almond',(.178*u,.096-.074*u*u,.118*u*u+.014*cos(i*7.17)),(.0085,.00153,.0043),'almonds',9,4)
        o.rotation_euler.z=i*1.928
    asset('tart',(.92,0,0),3)
    turn('Fluted shell',(0,0,0),[(.001,.057),(.003,.063),(.026,.074),(.034,.076),(.036,.072),(.035,.067),(.016,.057)],'crust',n=28)
    for k in range(24):
        a=TAU*k/24
        rod('Pastry flute',(.063*cos(a),.006,.063*sin(a)),(.075*cos(a),.034,.075*sin(a)),.00296,'butter',5)
    turn('Custard',(0,0,0),[(.014,.058),(.031,.068),(.036,.064),(.041,.046),(.045,.002)],'cream',n=22)
    for i in range(9):
        a=i*2.418;t=.044 if i<6 else .019
        x=t*cos(a);z=t*sin(a)
        oval('Currant',(x,.046,z),(.013,.014,.013),'berry' if i%3 else 'glass',9,5)
        ring('Calyx',(x,.059,z),.003,.00097,'toast','y',8,4)
    for i in range(2):
        o=oval('Mint',(i*.02-.01,.068,.011),(.021,.002,.008),'leaf',10,5)
        o.rotation_euler.z=1.242*i
def board():
    asset('gun',(-2,0,-1.2))
    # Continuous rail, tapered thickness and nose rocker. Deck lamination
    # follows the section, so there is no rectangular decal at the edges.
    def p(u,a,d=0):
        k=(sin(pi*u)*.979+.021)**.57
        w=(.305-.046*u+.014*cos(TAU*u))*k
        r=.048*(1-.7*(2*u-1)**4)*k
        return ((w+d)*cos(a),2.744*u,.139*u**6+.047*(1-u)**6+(r+d)*sin(a))
    strips('Glass cloth and foam core',[[p(j/28,k*TAU/20) for k in range(20)] for j in range(29)],'frost')
    for i,a,b,mat in [(1,.132,.231,'jade'),(2,1.522,1.62,'wood'),(3,2.84,3.066,'jade')]:
        v=[p(j/28,t,.0015) for j in range(1,28) for t in (a,b)]
        mesh('Resin inlay',v,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(26)],mat,smooth=True)
    for i in [0,1,2]:
        v=[p(.113+i*.028+j*.013+.017*cos(a),a,.003) for j in range(2) for a in [k*pi/18 for k in range(19)]]
        mesh('Regatta stripe',v,[(k,k+19,k+20,k+1) for k in range(18)],'saffron' if i==2 else 'jade')
    profile('Centre fin',(0,.173,-.023),[(.02,0),(-.212,-.048),(-.193,.017),(-.071,.177),(.014,.218)],.02,'rosewood',.006,True)
    for s in (-1,1):
        profile('Rail fin',(.119*s,.368,-.011),[(.011,0),(-.137,-.037),(-.12,.009),(-.056,.107),(.011,.156)],.012,'teal',.004,True)
    # Pressure release and leash cup
    for r,z,c in [(.021,.046,'steel'),(.016,.054,'gun'),(.008,.06,'bronze')]:rod('Leash plug',(0,.214,z-.023),(0,.214,z),r,c,12)
    for k in range(5):rod('Voyage index',(-.068+.033*k,2.036,.05),(-.068+.033*k,2.183-.017*abs(k-2),.05),.009,'jade',6)
def mask():
    asset('goggles',(-.91,0,0),4)
    # Centred on the two eye joints. The transparent lens is added in
    # Three; the pressure seal is a curved oval, not a flat billboard.
    for s in (-1,1):
        def rim(r,z):
            return [(s*(.0356+r*.0357*cos(i*TAU/28)),r*.0286*sin(i*TAU/28)+.0023*cos(i*TAU/28),z-.006*cos(i*TAU/28)) for i in range(28)]
        strips('Moulded silicone flange',[rim(1.174,-.002),rim(1.2,.008),rim(1.08,.022),rim(.991,.027),rim(.927,.027),rim(.899,.023),rim(1.09,-.002)],'navy',closed=True)
        tube('Lens clamp',rim(.999,.027),.00214,'teal',6,True)
        box('Quick release',(s*.079,.001,-.004),(.008,.022,.023),'graphite',.0014)
        for j in [-1,1]:box('Ratchet grip',(s*.083,.005*j,-.001),(.002,.002,.009),'steel',.0005)
    box('Nose bridge',(0,.008,.024),(.02,.013,.011),'teal',.003)
    profile('Nose seal',(0,-.022,.029),[(-.017,-.013),(.017,-.013),(.01,.005),(.004,.021),(-.004,.021)],.02,'navy',.003)
    tube('Adjustable strap',[(.084*cos(pi*k/22),.005+.017*sin(pi*k/22),-.002-.193*sin(pi*k/22)) for k in range(23)],.0064,'navy',6)

def optical():
    asset('field',(-1,0,-1))
    # Mahogany bellows camera, twin brass focusing rails, geared draw.
    box('Baseboard',(0,.064,0),(.459,.089,.62),'rosewood',.018)
    for s in (-1,1):
        box('Focusing rail',(.191*s,.125,0),(.049,.033,.588),'bronze',.006)
        box('Sliding way',(.191*s,.144,.066),(.028,.009,.415),'steel',.002,1)
        for i in range(11):box('Engraved scale',(.191*s,.149,.026+i*.021),(.02 if i%5==0 else .011,.0011,.002),'ebony',0)
        rod('Focusing axle',(.19*s,.084,.168),(.263*s,.084,.168),.016,'bronze')
        turn('Focus wheel',(s*.221,.084,.168),[(0,.023),(s*.007,.044),(s*.023,.044),(s*.028,.039),(s*.028,.018),(s*.036,.013)],'rim','x',20)
        for j in range(10):
            a=j*TAU/10
            rod('Knurl',(.228*s,.084+.044*sin(a),.168+.044*cos(a)),(.243*s,.084+.044*sin(a),.168+.044*cos(a)),.0023,'bronze',5)
    for k in (-1,1):
        z=k*.206;w=.21-k*.027;h=.522-k*.043
        box('Lens standard' if k>0 else 'Ground glass standard',(0,.143+h/2,z),(w*2,h,.059),'wood',.009)
        box('Ebonised liner',(0,.143+h/2,z+k*.03),(w*2-.044,h-.053,.015),'ebony',.006)
        for s in (-1,1):
            box('Swing bracket',(s*w,.232,z),(.031,.188,.079),'bronze',.007)
            for v in (.046,h-.046):
                rod('Locking pin',(s*(w-.026),.143+v,z+k*.031),(s*(w-.026),.143+v,z+k*.048),.009,'rim',10)
            if k>0:box('Shutter trim',(s*(w-.033),.411,z+.044),(.018,.232,.009),'bronze',.003)
    frames=[]
    for i in range(27):
        t=i/26
        w=.218-.046*t-.016*(i%2);h=.267-.046*t-.016*(i%2)
        frames.append([(w*cos(a)*1.414,.395+h*sin(a)*1.414,-.184+t*.367) for a in (pi*.25,pi*.75,pi*1.25,pi*1.75)])
    strips('Concertina bellows',frames,'graphite',smooth=False)
    turn('Helicoid',(0,.389,.235),[(0,.116),(.009,.13),(.037,.132),(.039,.108),(.076,.109),(.081,.117),(.092,.118),(.095,.102),(.158,.105),(.163,.12),(.188,.121),(.19,.105),(.161,.09)],'bronze','z',32)
    turn('Hood',(0,.389,.379),[(0,.1),(.009,.111),(.021,.116),(.057,.136),(.067,.134),(.069,.114),(.027,.089)],'gun','z',28)
    turn('Coated objective',(0,.389,.416),[(0,.11),(.009,.099),(.016,.048),(.018,.002)],'glass','z',28)
    ring('Engraved brass ring',(0,.389,.443),.136,.004,'rim','z',32)
    for i in range(17):
        a=pi*i/16
        rod('Aperture marks',(.112*cos(a),.389+.112*sin(a),.317),(.113*cos(a),.389+.113*sin(a),.317+(.017 if i%4 else .029)),.0019,'almond',4)
    for s in (-1,1):
        rod('Handle hook',(.119*s,.672,-.205),(.119*s,.712,-.205),.013,'bronze',8)
    tube('Hand stitched carry grip',[(.121*cos(a),.696+.049*sin(a),-.205) for a in [j*pi/12 for j in range(13)]],.013,'leather',8)
def plane():
    asset('plane',(1.7,0,-1),2)
    # No. 5 style hand plane, fore knob, open tote, lever, frog, sole.
    box('Ground steel sole',(0,.005,0),(.411,.01,.088),'steel',.002)
    box('Cast bed',(0,.016,0),(.413,.017,.087),'iron',.004)
    for s in (-1,1):
        profile('Curved cheek',(0,0,s*.04),[(-.205,.013),(.205,.013),(.205,.023),(.178,.027),(.116,.03),(.067,.041),(.012,.068),(-.03,.078),(-.083,.073),(-.121,.042),(-.167,.033),(-.2,.03)],.009,'iron',.0021)
        box('Bead',(0,.014,s*.044),(.393,.002,.001),'rim',0)
    profile('Tote',(-.14,.019,0),[(-.047,0),(-.049,.017),(-.032,.023),(-.023,.041),(-.022,.074),(-.031,.099),(-.048,.116),(-.041,.127),(.003,.116),(.017,.097),(.014,.077),(.005,.057),(.008,.029),(.037,.016),(.036,0)],.031,'rosewood',.0061)
    turn('Turned rosewood knob',(.142,.021,0),[(0,.025),(.009,.027),(.019,.014),(.034,.013),(.058,.028),(.069,.029),(.079,.025),(.084,.014)],'rosewood',n=22)
    rod('Cap screw',(.142,.105,0),(.142,.109,0),.008,'rim',12)
    profile('Frog',(-.036,.022,0),[(-.064,.001),(.058,0),(-.037,.067),(-.051,.054)],.06,'ebony')
    for x,y,w,d,c in [(0,.051,.147,.008,'steel'),(.001,.06,.142,.004,'iron'),(.015,.065,.109,.009,'bronze')]:
        o=box('Blade and cap',(x,y,0),(w,d,.069),c,.002)
        o.rotation_euler.y=.627
    rod('Lever screw',(-.039,.079,0),(-.029,.106,0),.009,'rim',14)
    box('Toggle',(-.027,.11,0),(.034,.006,.018),'steel',.0018)
    turn('Wheel',(-.071,.06,0),[(0,.01),(-.009,.024),(-.017,.024),(-.022,.014)],'rim','x',16)
    for j in range(4):
        tube('Shaving',[(.094+.041*j+.002*sin(a),.026+.024*sin(a),.086+.024*cos(a)+.003*a) for a in [k*.379 for k in range(21)]],.0021,'ash',5)
def chair():
    asset('sling',(1.72,0,1.27))
    for s in (-1,1):
        x=.379*s
        profile('Back upright',(x,0,0),[(-.283,0),(-.224,0),(-.392,.907),(-.464,.911)],.058,'wood',.009,True)
        profile('Front upright',(x,0,0),[(.321,0),(.38,0),(.243,.607),(.179,.609)],.058,'wood',.009,True)
        rail=box('Bent teak arm',(x,.632,-.061),(.092,.048,.707),'ash',.022,3)
        rail.rotation_euler.x=.087
        rod('Side rail',(x,.416,.257),(x,.389,-.326),.031,'wood',11)
        for h,z in [(.403,.247),(.599,-.372)]:
            rod('Bronze dowel',(x,h,z),(x+.035*s,h,z),.015,'bronze',9)
    for h,z in [(.384,.301),(.873,-.439),(.327,-.309)]:
        rod('Spreader',(-.378,h,z),(.378,h,z),.032,'wood',12)
    def drape(t,k):
        y,z=[(.4,.324),(.407,.222),(.365,.073),(.356,-.017),(.349,-.091),(.355,-.151),(.383,-.207),(.456,-.27),(.546,-.315),(.664,-.355),(.806,-.411),(.871,-.444),(.882,-.459)][t]
        return (k*.341,y-.044*(1-k*k)*sin(pi*t/12),z-.019*(1-k*k)*sin(pi*t/12))
    v=[drape(t,k/6) for t in range(13) for k in range(-6,7)]
    f=[(i,i+1,i+14,i+13) for t in range(12) for i in range(t*13,t*13+12)]
    cloth=mesh('Tensioned sling',v,f,'linen',smooth=True);cloth.modifiers.new('Cloth thickness','SOLIDIFY').thickness=.014
    for k in (-1,1,-.72,.72):tube('Piped selvedge',[drape(t,k) for t in range(13)],.008,'teal',6)
    cushion=box('Support cushion',(0,.622,-.25),(.539,.309,.135),'teal',.061,4)
    cushion.rotation_euler.x=.29
    for i in (-1,1):rod('Button pad',(.122*i,.632,-.203),(.122*i,.632,-.181),.014,'almond',9)
    for i in range(7):rod('Lower braid',(-.267+.089*i,.24,-.249),(-.267+.089*i,.339,-.315),.004,'leather',6)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pastry();board();mask();optical();plane();chair()
    view=bpy.context.scene;view.unit_settings.system='METRIC'
    view['about']='Millimetre construction. Edit inside each named collection. The showcase offsets on Origin empties do not affect export.'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(source),compress=True)

def octa(n):
    d=abs(n[0])+abs(n[1])+abs(n[2]) or 1
    x,y,z=[u/d for u in n]
    if z<0:x,y=(1-abs(y))*(1 if x>=0 else -1),(1-abs(x))*(1 if y>=0 else -1)
    return round(x*32767),round(y*32767)
def export():
    deps=bpy.context.evaluated_depsgraph_get();out={};stats={}
    for root in bpy.data.objects:
        if 'asset45' not in root:continue
        name=root['asset45'];faces=[];vtx=[];nrm=[];spec=[];idx=[];unique={}
        for ob in root.children_recursive:
            if ob.hide_render or ob.type!='MESH':continue
            obj=ob.evaluated_get(deps)
            transform=root.matrix_world.inverted()@obj.matrix_world
            M=transform.to_3x3().inverted().transposed()
            geo=obj.to_mesh();geo.calc_loop_triangles()
            points=[transform@p.co for p in geo.vertices]
            for tri in geo.loop_triangles:
                corners=[points[i] for i in tri.vertices]
                if (corners[1]-corners[0]).cross(corners[2]-corners[0]).length<.000000001:continue
                material=geo.materials[tri.material_index]
                properties=list(material.diffuse_color[:3])+[material.roughness,material.metallic,material.get('surface45',0)]
                for v,k in zip(tri.vertices,tri.loops):
                    p=points[v];n=(M@geo.corner_normals[k].vector).normalized()
                    sig=(*[round(t,6) for t in p],*octa(G(n)),material.name)
                    if sig not in unique:
                        unique[sig]=len(vtx);vtx.append(p);nrm.append(n);spec.append(properties)
                    idx.append(unique[sig])
            obj.to_mesh_clear()
        assert 3<len(vtx)<65536
        tri=[idx[i:i+3] for i in range(0,len(idx),3)]
        bvh=BVHTree.FromPolygons(vtx,tri,all_triangles=True)
        lo=[min(G(p)[i] for p in vtx) for i in range(3)];scale=[max(G(p)[i] for p in vtx)-lo[i] for i in range(3)]
        length=min(.24,max(scale)*.29)
        raw=bytearray()
        def q8(x):return max(0,min(255,round(x*255)))
        for j,(p,n,prop) in enumerate(zip(vtx,nrm,spec)):
            ao=0;side=n.orthogonal().normalized();bit=n.cross(side)
            for k in range(10):
                t=(k+.5)/10;a=k*2.39996
                d=n*sqrt(t)+(side*cos(a)+bit*sin(a))*sqrt(1-t)
                ray=bvh.ray_cast(p+n*(length*.0022),d,length)
                if ray[0] is not None:ao+=1-ray[-1]/length
            occ=max(.38,1-.069*ao)
            raw+=struct.pack('<3H2h6B',*[min(65535,max(0,round((G(p)[i]-lo[i])*65535/max(.00001,scale[i])))) for i in range(3)],*octa(G(n)),*[q8((v*occ)**(1/2.2)) for v in prop[:3]],q8(prop[3]),q8(prop[4]),int(prop[5]))
        raw+=struct.pack('<'+'H'*len(idx),*idx)
        out[name]=[len(vtx),[round(x,7) for x in lo],[round(x,7) for x in scale],base64.b64encode(raw).decode()]
        stats[name]=dict(objects=len(root.children_recursive),verts=len(vtx),tris=len(tri),dimensions=out[name][2],bounds=out[name][1],bytes=len(raw))
        print(name,stats[name],flush=True)
    (here/'work').mkdir(exist_ok=True)
    (here/'work/assets.json').write_text(json.dumps(out,separators=(',',':')))
    (here/'measurements.json').write_text(json.dumps(stats,indent=2))
if '--create' in sys.argv:build()
else:bpy.ops.wm.open_mainfile(filepath=str(source),load_ui=False,use_scripts=False)
export()
