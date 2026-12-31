"""Blender 4.5.18 / bpy. Run as a Python script to export the offline Three library.
Use --studio to also write an editable .blend scene in the working directory.
Authored in metres in Y-up coordinates. Blender's axes are X, -Z, Y.
"""
import bpy, bmesh, sys, json, struct, math, base64
from pathlib import Path
from mathutils import Matrix, Vector
from math import pi, sin, cos, sqrt
bpy.context.scene.render.threads_mode='FIXED'
bpy.context.scene.render.threads=1
studio='--studio' in sys.argv
if studio:
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.scene.unit_settings.system='METRIC'
C=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
def vector(p):return C@Vector(p)
def encoded(v):return base64.b64encode(v).decode('ascii')
def round6(a):return [round(x,6) for x in a]
def mesh(name,pts,faces,smooth=False,bevel=0):
    bm=bmesh.new()
    v=[bm.verts.new(vector(p)) for p in pts]
    for f in faces:bm.faces.new([v[i] for i in f])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if bevel:
        bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=2,profile=.5,affect='EDGES',clamp_overlap=True)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if bm.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    assert all(e.is_manifold for e in bm.edges),name
    bm.normal_update()
    # Smooth split normals for curved parts, preserve planar cap rims.
    for f in bm.faces:f.smooth=smooth or bool(bevel)
    for e in bm.edges:
        e.smooth=bool(bevel) or (smooth and e.calc_face_angle()<1.05)
    me=bpy.data.meshes.new(name)
    bm.to_mesh(me);bm.free();me.update()
    uv=me.uv_layers.new(name='Clinic grain')
    for f in me.polygons:
        n=f.normal
        axis=max(range(3),key=lambda k:abs(n[k]))
        for i in f.loop_indices:
            p=me.vertices[me.loops[i].vertex_index].co
            uv.data[i].uv=(p[(axis+1)%3],p[(axis+2)%3])
    me.calc_loop_triangles()
    return me
shapes={};table=[];example={};catalog={};mats={}
def shape(key,create):
    if key in shapes:return shapes[key]
    me=create();idx=len(table);shapes[key]=idx;example[idx]=me
    coords={};vert=bytearray();faces=bytearray()
    for tri in me.loop_triangles:
        for li in tri.loops:
            p=C.transposed()@me.vertices[me.loops[li].vertex_index].co
            n=C.transposed()@me.corner_normals[li].vector
            uv=me.uv_layers.active.data[li].uv
            assert .98<n.length<1.01,key
            b=struct.pack('<3h3b2h',*(round(i*10000) for i in p),*(round(i*127) for i in n),*(round(i*8000) for i in uv))
            if b not in coords:coords[b]=len(coords);vert.extend(b)
            faces.extend(struct.pack('<H',coords[b]))
    table.append([encoded(vert),encoded(faces)])
    return idx
def loft(name,rings,n=24,soft=True):
    p=[(r*cos(i*2*pi/n),h,r*sin(i*2*pi/n)) for r,h in rings for i in range(n)]
    f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n) for j in range(len(rings)-1)]
    if rings[0]!=rings[-1]:
        f+=[tuple(range(n)),tuple(range(len(p)-n,len(p)))]
    else:
        p=p[:-n];f=[tuple(v%len(p) for v in t) for t in f]
    return mesh(name,p,f,soft)
def block(w,h,d,r):
    return mesh('榫 · %.3f'%w,[(i*w/2,j*h/2,k*d/2) for i in [-1,1] for j in [-1,1] for k in [-1,1]],
                [(0,1,3,2),(4,5,7,6),(0,1,5,4),(2,3,7,6),(0,2,6,4),(1,3,7,5)],False,r)
def rounded(name,w,h,d,gather=0):
    # Superelliptical cross sections with a stitched perimeter, slightly
    # depressed centre and a rolled return at the foot of each cushion.
    n=28;p=[];f=[]
    rings=[(.61,-.43),(.9,-.37),(.984,-.24),(1,-.02),(.99,.13),(.91,.33),(.73,.445),(.4,.487),(.1,.48)]
    curve=lambda v:math.copysign(abs(v)**.43,v)
    for j,(k,t) in enumerate(rings):
        for i in range(n):
            a=2*pi*i/n;x,z=curve(cos(a)),curve(sin(a))
            p.append((w*x*k*.5,h*(t+gather*cos(5*a)*k*(1-k)),d*z*k*.5))
            q=j*n+i;o=j*n+(i+1)%n
            if j:f.append((q,o,o-n,q-n))
    return mesh(name,p,f+[tuple(range(n)),tuple(range(len(p)-n,len(p)))],True)
def extrude(name,path,w,bevel=.008):
    n=len(path)
    return mesh(name,[(s*w/2,y,z) for s in (-1,1) for y,z in path],
       [tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],False,bevel)
# The last flag marks optional fittings for the lower LOD.
Y=Vector((0,1,0));I=Matrix.Identity(3)
def start(name,w,d,h):
    global parts,collection,origin
    parts=[];catalog[name]=[w,d,h,parts]
    if studio:
        collection=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(collection)
        origin=vector((((len(catalog)-1)%5)*5,0,((len(catalog)-1)//5)*5))
def unit(id,c,p,S=(1,1,1),R=I,trim=0):
    q=R.to_quaternion()
    parts.append([id,c,*round6(p),*round6(S),*round6((q.x,q.y,q.z,q.w)),trim])
    if studio:
        me=example[id]
        if not me.materials:me.materials.append(None)
        if c not in mats:
            mat=bpy.data.materials.new('%06x'%c)
            mat.diffuse_color=tuple(((c>>i&255)/255)**2.2 for i in (16,8,0))+(1,)
            mat.roughness=.35 if c==metal else .57;mats[c]=mat
        o=bpy.data.objects.new(collection.name,me)
        collection.objects.link(o);o.material_slots[0].link='OBJECT';o.material_slots[0].material=mats[c]
        rot=C@R@C.transposed()
        o.matrix_world=Matrix.LocRotScale(vector(p)+origin,rot.to_quaternion(),(S[0],S[2],S[1]))
def box(x,y,z,w,h,d,c,r=0,trim=0,tilt=0):
    dims=(w,h,d,r) if r else (1,1,1,0)
    unit(shape(dims,lambda:block(*dims)),c,(x,y,z),(1,1,1) if r else (w,h,d),Matrix.Rotation(tilt,3,'X'),trim)
def rod(a,b,r,c,trim=0,n=10):
    D=Vector(b)-Vector(a)
    unit(shape(('pin',n),lambda:loft('金属管',[(1,-.5),(1,.5)],n)),c,(Vector(b)+Vector(a))*.5,
         (r,D.length,r),Y.rotation_difference(D.normalized()).to_matrix(),trim)
def wheel(x,y,z,axis='x'):
    v=Vector((x,y,z));u=Vector((1,0,0)) if axis=='x' else Vector((0,0,1))
    rod(v-.026*u,v+.026*u,.073,rubber,0,14);rod(v-.03*u,v+.03*u,.047,metal,1)
    rod(v-.032*u,v+.032*u,.013,ink,1)
    rod(v+Vector((0,.04,0)),v+Vector((0,.162,.032)),.021,steel,0)
def pillow(x,y,z,w,h,d,c,tilt=0):
    unit(shape('soft',lambda:rounded('围边棉枕',1,1,1,.186)),c,(x,y,z),(w,h,d),Matrix.Rotation(tilt,3,'X'))
def ring(x,y,z,r,depth,c,trim=0):
    profile=[(.68,-.48),(.82,-.5),(.98,-.4),(1,-.19),(1,.19),(.98,.4),(.82,.5),(.68,.48),(.66,.36),(.66,-.36),(.68,-.48)]
    unit(shape('ring',lambda:loft('中空扫描环',profile,44)),c,(x,y,z),(r,depth,r),Matrix.Rotation(pi/2,3,'X'),trim)
cream=0xF1EEE4;white=0xF6F9F7;sea=0x208284;teal=0x176064;mint=0xA0D2C9;blue=0x79ABCA
rubber=0x344754;ink=0x19323F;steel=0x899FA7;metal=0xBED1D1;amber=0xECB069;oak=0xC98F5E
green=0x83E8B0;rose=0xCA7969;linen=0xE6E2D6;navy=0x37576C
def legs(w,d,y,rolling=False):
    for s in (-1,1):
        for t in (-1,1):
            x=s*w*.5;z=t*d*.5
            if rolling:wheel(x,.073,z)
            rod((x,.175 if rolling else 0,z),(x,y,z),.026,metal)
def screen(x,y,z,k=1,chart=False):
    box(x,y,z,.535*k,.364*k,.071*k,ink,.026*k)
    box(x,y+.008*k,z+.035*k,.49*k,.306*k,.012*k,0x173747 if chart else 0xA4D3CF)
    box(x,y-.171*k,z+.036*k,.043*k,.007*k,.003*k,green,0,1)
    for j in range(4):
        box(x-.072*k,y+(.108-j*.067)*k,z+.043*k,(.279-.03*(j%3))*k,.015*k,.004*k,[white,mint,amber,white][j],0,1)
        box(x+.16*k,y+(.108-j*.067)*k,z+.043*k,.081*k,.032*k,.004*k,sea if j%2 else blue,0,1)
    box(x,y,z-.04*k,.27*k,.18*k,.06*k,rubber,.027*k,1)
def headwall():
    box(0,1.41,0,2.54,.202,.123,cream,.043)
    for j in range(2):box(0,1.337+j*.151,.066,2.48,.018,.014,steel,0,1)
    for i,c in enumerate([amber,mint,white,blue,white]):
        x=-.45+i*.21;rod((x,1.41,.06),(x,1.41,.099),.05,navy,1,14);rod((x,1.41,.099),(x,1.41,.11),.038,c,1,14)
    box(-.92,1.425,.067,.31,.08,.02,teal)
    # Articulated reading light, ball joint, diffuser and weighted call lead.
    A=(.944,1.434,.101);B=(.996,1.828,.417);D=(.521,1.794,.684)
    for a,b in ((A,B),(B,D)):rod(a,b,.024,steel)
    for x,y,z in [A,B,D]:rod((x,y,z-.035),(x,y,z+.036),.043,teal,0,14)
    box(.482,1.753,.684,.394,.086,.193,cream,.037)
    box(.482,1.707,.684,.329,.016,.143,0xFFDD91,.007,1)
    box(-.877,1.152,.074,.181,.246,.104,cream,.042)
    rod((-.877,1.177,.108),(-.877,1.177,.143),.066,rose,0,18)
    for w,h in ((.075,.016),(.016,.075)):box(-.877,1.177,.146,w,h,.007,white)
    lead=[(-.719,1.381,.105),(-.681,1.113,.181),(-.696,.962,.201),(-.762,.909,.195),(-.843,.928,.167),(-.877,1.062,.096)]
    for a,b in zip(lead,lead[1:]):rod(a,b,.009,steel,1,6)
start('headwall',2.54,.796,1.88);headwall()
start('bed',1.13,2.31,1.16)
# Swivel yokes, paired wheel treads, axle, front brake and bumper pads.
for a in (-1,1):
    for b in (-1,1):
        x,z=.39*a,.79*b
        for t in (-1,1):
            rod((x+t*.019,.073,z),(x+t*.046,.073,z),.073,rubber,0,16)
            rod((x+t*.044,.073,z),(x+t*.051,.073,z),.049,metal,1,16)
        rod((x-.056,.073,z),(x+.056,.073,z),.016,navy,1)
        rod((x,.073,z),(x,.152,z+.048*b),.017,steel)
        rod((x,.143,z+.048*b),(x,.238,z+.048*b),.034,steel)
        box(x,.146,z+b*.084,.088,.022,.109,rose if b>0 else teal,.008,1,.203*b)
        rod((.491*a,.524,1.036*b),(.491*a,.591,1.036*b),.068,steel,0,14)
box(0,.245,0,.901,.106,1.81,steel,.044)
for s in (-1,1):
    for k in (-1,1):
        x=s*(.267+.042*k)
        rod((x,.25,k*.561),(x,.546,-k*.517),.043,white if k>0 else steel)
        rod((s*.194,.403,0),(s*.384,.403,0),.036,teal,1)
        rod((x,.293,k*.53),(x,.517,-k*.473),.016,steel,1)
    for k in (-1,1):
        box(s*.511,.726,k*.47,.071,.289,.82,cream,.033)
        box(s*.55,.793,k*.47,.01,.071,.635,sea,.004,1)
        for j in (-1,1):
            rod((s*.51,.833,k*.47+j*.327),(s*.51,1.016,k*.47+j*.287),.027,white)
            rod((s*.514,.617,k*.47+j*.29),(s*.548,.617,k*.47+j*.29),.031,steel,1)
        rod((s*.51,1.016,k*.47-.287),(s*.51,1.016,k*.47+.287),.03,teal,0,12)
    box(0,.764,s*1.094,1.01,.438,.089,cream,.043)
    box(0,.78,s*1.139,.825,.18,.017,sea,.008)
    for j in (-1,1):
        rod((j*.379,.935,s*1.093),(j*.34,1.094,s*1.093),.032,cream)
    rod((-.34,1.094,s*1.093),(.34,1.094,s*1.093),.032,teal,0,12)
    for j in range(3):box(-.291+.061*j,.788,s*1.149,.042,.049,.009,[mint,white,amber][j],0,1)
box(0,.528,0,1.037,.105,2.16,navy,.037)
box(0,.663,0,.963,.176,2.09,white,.077)
pillow(0,.823,-.737,.83,.199,.498,white,-.115)
box(0,.769,.285,.953,.137,1.52,mint,.063)
box(0,.838,-.376,.947,.065,.194,cream,.031)
for k in range(3):box(0,.838,.72+k*.049,.923,.011,.015,teal,0,1)
start('trolley',.74,1.984,1.19)
legs(.53,1.498,.284,True)
for y,c in [(.26,steel),(.78,cream)]:box(0,y,0,.68,.101,1.873,c,.043)
for t in (-1,1):
    box(0,.488,t*.592,.225,.502,.201,metal,.042)
    for s in (-1,1):rod((s*.32,.764,t*.632),(s*.32,1.11,t*.632),.019,steel)
    rod((t*.32,1.11,-.632),(t*.32,1.11,.632),.023,amber)
    for z in (-.36,0,.36):rod((t*.32,.764,z),(t*.32,1.11,z),.014,metal,1)
box(0,.873,0,.617,.11,1.916,blue,.051);pillow(0,.98,-.727,.54,.129,.401,white)
start('ct',2.34,1.25,2.35)
box(0,.134,0,2.22,.268,1.243,navy,.099);box(0,.41,0,2.02,.52,.945,white,.126)
ring(0,1.233,0,1.112,1.13,white);ring(0,1.233,.504,.915,.113,teal)
ring(0,1.233,.568,.875,.038,mint,1)
for t in (-1,1):
    box(t*.955,1.102,.492,.267,.408,.154,cream,.064)
    box(t*.955,1.133,.576,.196,.177,.028,ink,.01)
    for s in (-1,1):rod((t*.955+s*.06,1,.578),(t*.955+s*.06,1,.603),.024,amber if s==1 else sea,1)
start('scanTable',.68,2.45,1.09)
box(0,.091,.136,.647,.182,1.778,navy,.062)
box(0,.493,.246,.474,.71,1.152,white,.091);box(0,.637,.246,.49,.072,1.171,sea,.022)
box(0,.913,0,.649,.134,2.428,metal,.059)
box(0,1.001,0,.542,.097,2.422,blue,.046);pillow(0,1.089,-.9,.448,.094,.374,cream)
start('dr',1.74,1.23,2.46)
box(0,.081,0,1.73,.162,1.215,metal,.05)
box(-.632,1.24,-.311,.223,2.44,.267,white,.05);box(-.631,1.19,-.166,.081,2.28,.028,teal)
box(-.239,1.91,-.109,1.071,.279,.244,cream,.059);box(.19,1.86,.181,.315,.344,.413,white,.062)
rod((.188,1.724,.197),(.188,1.586,.197),.13,teal)
box(.199,1.115,-.431,.699,.788,.144,white,.05);box(.199,1.115,-.358,.575,.666,.021,blue)
start('exam',.805,1.951,.936)
legs(.632,1.541,.67);box(0,.629,0,.727,.159,1.813,metal,.045)
box(0,.737,.347,.793,.141,1.25,teal,.06)
box(0,.805,-.622,.793,.142,.684,sea,.054,0,.199)
box(0,.818,.791,.771,.016,.31,white,.007,1)
start('echo',.709,.747,1.73)
legs(.484,.491,.241,True)
box(0,.241,0,.628,.143,.663,navy,.066)
box(0,.583,-.102,.473,.731,.441,cream,.081)
box(0,.991,0,.659,.132,.698,white,.052,0,.098)
for i in range(5):
    x=-.203+i*.101
    rod((x,1.05,.166),(x,1.101,.166),.029,sea if i!=3 else amber,1)
    for j in range(3):box(x,1.062,.022-j*.057,.079,.021,.034,navy,0,1)
rod((0,.917,-.216),(.066,1.298,-.19),.049,steel)
screen(.06,1.427,-.161,1.095,True)
for i in (-1,1):
    rod((i*.271,1.052,.033),(i*.298,1.221,.083),.034,cream)
    for a,b in zip([(.27,.976),(.307,.498),(.24,.317)],[(.307,.498),(.24,.317),(.204,.496)]):
        rod((i*a[0],a[1],.1),(i*b[0],b[1],.1),.009,rubber,1)
start('lounge',.712,.768,.929)
for t in (-1,1):
    for s in (-1,1):rod((t*.29,.004,s*.309),(t*.245,.437,s*.248),.028,oak)
    box(t*.304,.511,0,.095,.291,.686,teal,.045)
pillow(0,.421,0,.601,.198,.681,mint);box(0,.675,-.271,.613,.481,.154,sea,.076,0,-.166)
start('bank',2.211,.733,.902)
box(0,.32,-.017,2.04,.103,.106,metal,.039)
for s in (-1,1):
    box(s*.759,.04,0,.095,.08,.635,steel,.036)
    box(s*.759,.184,0,.071,.28,.1,steel)
for i in [-1,0,1]:
    x=i*.719
    pan=[(.428,.319),(.458,.278),(.42,-.162),(.461,-.228),(.521,-.236),(.821,-.276),(.861,-.33),(.833,-.356),(.513,-.302),(.392,-.254),(.353,-.166),(.388,.285)]
    unit(shape('mould',lambda:extrude('弯曲成型座面',pan,.633)),mint if i==0 else sea,(x,0,0))
    box(x,.632,-.228,.537,.314,.061,teal if i else 0x76B5AB,.029,1,-.131)
    box(x,.451,.032,.572,.069,.498,teal if i else 0x76B5AB,.032,1,-.065)
for i in range(4):
    x=-1.075+i*.717
    rod((x,.318,-.036),(x,.641,-.194),.021,steel)
    rod((x,.617,-.177),(x,.617,.197),.031,oak)
start('station',3.668,1.224,1.075)
# Desk with a curved front and shallow ribbed panels.
for y,h,k,c in [(.057,.114,.935,navy),(.497,.864,.968,teal),(.966,.09,1,cream)]:
    contour=[(-1.73,-.493),(1.73,-.493),(1.81,-.422),(1.81,.125),(1.756,.237),(1.61,.328),(.919,.504),(0,.598),(-.919,.504),(-1.61,.328),(-1.756,.237),(-1.81,.125),(-1.81,-.422)]
    def top():
        path=[(z*k,x*k) for x,z in contour]
        return extrude('弧面前台',path,h,.02)
    unit(shape(('desk',h),top),c,(0,y,0),R=Matrix(((0,0,1),(1,0,0),(0,1,0))))
for i in range(-16,17):
    x=.097*i;z=(.58-.104*min(.9,abs(x))-.254*max(0,abs(x)-.9))
    box(x,.494,z,.031,.808,.035,0x408984,0,1)
box(0,.55,.621,.764,.281,.031,cream,.015)
for w,h in [(.177,.047),(.047,.177)]:box(0,.55,.642,w,h,.014,sea)
start('pc',.624,.349,.509)
box(0,.021,0,.286,.042,.201,steel,.018)
box(0,.144,-.027,.073,.244,.052,steel)
screen(0,.323,.011)
box(0,.023,.116,.423,.028,.108,cream,.01)
for i in range(4):box(0,.037,.078+i*.021,.378,.004,.008,steel,0,1)
start('kiosk',.663,.582,1.793)
box(0,.044,0,.662,.088,.581,steel,.038)
box(0,.813,-.055,.527,1.501,.379,cream,.066)
box(0,.761,.136,.461,.415,.045,teal,.02)
box(0,.803,.168,.313,.079,.075,ink,.024)
box(0,.8,.213,.244,.008,.089,white,0,1)
screen(0,1.4,.126,1.112)
box(0,1.66,-.002,.51,.128,.173,mint,.052)
start('walker',1.17,3.136,1.12)
box(0,.047,0,1.16,.094,3.113,oak,.035)
box(0,.098,0,.748,.02,3.087,0x9FBCA7)
for s in (-1,1):
    for t in (-1,1):
        rod((s*.504,.056,t*1.269),(s*.411,1.07,t*1.269),.036,steel)
        rod((s*.446,.694,t*1.269),(s*.426,.844,t*1.269),.047,teal,1)
    rod((s*.411,1.073,-1.491),(s*.411,1.073,1.491),.043,oak,0,16)
for i in range(-3,4):box(0,.111,i*.361,.191,.005,.018,white,0,1)
start('cycle',.62,1.203,1.298)
for s in (-1,1):
    rod((-.277,.05,s*.481),(.277,.05,s*.481),.05,rubber)
    rod((0,.082,s*.481),(0,.341,.11),.054,metal)
rod((-.1,.339,.116),(.1,.339,.116),.255,cream,0,24)
for s in (-1,1):
    rod((s*.099,.339,.116),(s*.126,.339,.116),.184,teal,1,20)
    rod((s*.126,.339,.116),(s*.159,.339+s*.135,.116),.022,steel)
    box(s*.199,.339+s*.135,.116,.161,.038,.109,rubber)
rod((0,.156,-.299),(0,1.129,-.433),.045,white)
rod((0,.241,.156),(0,.847,.364),.048,steel)
pillow(0,.856,.374,.299,.129,.331,navy)
rod((-.251,1.09,-.441),(.251,1.09,-.441),.034,steel)
for s in (-1,1):rod((s*.241,1.086,-.44),(s*.241,1.16,-.142),.029,rubber)
screen(0,1.201,-.41,.481,True)
start('basin',.711,.542,1.096)
box(0,.378,-.117,.291,.756,.228,cream,.069)
box(0,.768,0,.698,.155,.534,white,.071)
box(0,.843,.041,.529,.022,.337,metal,.01)
rod((0,.83,-.197),(0,1.063,-.197),.031,steel);rod((0,1.051,-.197),(0,1.051,.003),.031,steel)
start('toilet',.469,.778,.866)
box(0,.408,-.243,.455,.816,.24,white,.056)
profile=[(.15,.009),(.164,.084),(.148,.232),(.21,.348),(.205,.405),(.144,.41),(.125,.342)]
unit(shape('bowl',lambda:loft('陶制内胆',profile,20)),white,(0,0,.069),(1,1,1.473))
box(0,.414,.082,.444,.058,.544,cream,.028)
start('cart',.952,.652,1.082)
legs(.756,.476,.941,True)
for j in range(3):
    y=.244+j*.343;box(0,y,0,.934,.072,.638,metal,.031)
    for s in (-1,1):box(0,y+.056,s*.302,.921,.08,.021,steel)
    if j<2:
        for s in (-1,1):box(s*.211,y+.176,0,.369,.231,.47,sea if j else cream,.033)
for s in (-1,1):rod((s*.389,.98,-.24),(s*.389,.98,.24),.021,teal)
start('washer',.943,.964,1.224)
box(0,.61,0,.932,1.22,.811,cream,.048);ring(0,.507,.424,.343,.11,steel)
rod((0,.507,.404),(0,.507,.46),.251,navy,0,24)
box(0,1.033,.414,.741,.126,.035,teal);box(.177,1.033,.437,.24,.065,.012,mint,0,1)
for i in (-1,1):rod((-.204+i*.076,1.036,.432),(-.204+i*.076,1.036,.477),.041,metal,1)
start('surgical',.89,2.08,1.22)
box(0,.125,0,.711,.25,1.076,steel,.064);box(0,.571,0,.425,.728,.624,white,.075)
box(0,.922,0,.766,.127,2.015,metal,.052)
for i in range(-1,2):box(0,1.036,i*.677,.726,.131,.652,teal,.049)
for s in (-1,1):rod((s*.402,.94,-.92),(s*.402,.94,.92),.032,steel)
start('lamp',1.68,1.07,1.826)
rod((0,1.811,0),(0,1.19,0),.053,steel)
for s in (-1,1):
    rod((0,1.19,0),(.572*s,1.19,.26*s),.038,metal)
    rod((s*.572,1.19,.26*s),(.522*s,.249,.21*s),.039,white)
    rod((.522*s,.249,.21*s),(.522*s,.131,.21*s),.311,cream,0,24)
    for i in range(6):
        x=.522*s+.19*cos(i*pi/3);z=.21*s+.19*sin(i*pi/3)
        rod((x,.137,z),(x,.109,z),.082,0xffe8a7,1)
start('scope',.261,.341,.49)
box(0,.024,0,.246,.048,.33,cream,.023)
box(0,.181,-.09,.094,.315,.103,metal,.029)
box(0,.172,.044,.212,.029,.186,navy)
rod((0,.301,.06),(0,.407,-.06),.057,white)
rod((0,.374,-.031),(0,.47,.054),.027,ink)
rod((0,.312,.058),(0,.232,.058),.023,steel)
start('chair',.704,1.024,1.139)
for s in (-1,1):
    # Open-spoke wheel and offset push rim
    spin=Matrix.Rotation(-pi/2,3,'Z')
    prof=[(.93,-.5),(1,-.33),(1,.33),(.93,.5),(.902,.26),(.902,-.26),(.93,-.5)]
    unit(shape('rim',lambda:loft('手轮',prof,24)),rubber,(s*.304,.301,-.183),(.301,.044,.301),spin)
    unit(shapes['rim'],metal,(s*.34,.301,-.183),(.263,.018,.263),spin,1)
    for j in range(5):
        u=.282*cos(j*pi/5);v=.282*sin(j*pi/5)
        rod((s*.306,.301+u,-.183+v),(s*.306,.301-u,-.183-v),.006,metal,1,5)
    wheel(s*.227,.073,.263)
    rod((s*.226,.306,-.184),(s*.227,.18,.263),.019,steel)
    rod((s*.223,.237,-.192),(s*.223,1.037,-.28),.019,steel)
    rod((s*.223,1.037,-.28),(s*.223,1.037,-.457),.027,rubber)
    rod((s*.223,.649,-.24),(s*.223,.649,.211),.029,rubber)
    rod((s*.223,.649,.211),(s*.223,.191,.287),.016,metal)
    box(s*.116,.143,.384,.196,.033,.205,rubber)
    rod((s*.31,.301,-.183),(s*.196,.301,-.183),.041,steel)
box(0,.452,.007,.454,.071,.448,teal,.033);box(0,.713,-.231,.451,.488,.059,sea,.024,0,-.09)
start('mri',2.473,2.14,2.504)
box(0,.195,0,2.274,.39,2.1,metal,.159)
box(0,.396,0,1.828,.574,2.091,white,.134)
ring(0,1.261,0,1.225,2.108,white)
ring(0,1.261,.946,1.043,.254,blue)
ring(0,1.261,1.044,.962,.17,teal,1)
for k in (-1,1):
    rod((k*1.02,1.261,.732),(k*1.02,1.261,.961),.127,cream,0,18)
    rod((k*1.02,1.261,.932),(k*1.02,1.261,.978),.084,steel,1,18)
    box(k*1.189,1.266,-.017,.087,.171,1.097,teal,.039)
start('cabinet',.586,.59,.835)
box(0,.067,0,.505,.134,.5,steel,.038)
box(0,.435,0,.557,.714,.549,cream,.042)
for i in range(2):
    box(0,.283+.31*i,.269,.476,.273,.039,mint,.014)
    rod((-.096,.346+i*.31,.291),(.096,.346+i*.31,.291),.015,steel,1)
box(0,.807,0,.586,.056,.578,oak,.026)
start('books',.42,.276,.118)
for n in range(3):
    a=Matrix.Rotation((n-1)*.126,3,'Y')
    for j in (-1,1):
        unit(shape(('paper',),lambda:block(.311,.006,.211,.002)),(teal,amber,blue)[n],
             (0,n*.039+.0195+j*.0165,0),R=a)
    unit(shape(('page',),lambda:block(.303,.028,.204,.005)),cream,(0,n*.039+.0195,0),R=a)
start('stack',.479,.479,.637)
rod((0,0,0),(0,.042,0),.219,oak,0,22)
rod((0,.034,0),(0,.614,0),.031,cream)
for i in range(5):
    r=.213-.027*i;y=.041+i*.102
    unit(shape('toy',lambda:loft('彩色木环',[(.41,-.465),(.801,-.5),(.991,-.174),(1,.206),(.8,.5),(.38,.5),(.342,.22),(.41,-.465)],20)),[rose,amber,sea,blue,mint][i],(0,y+.051,0),(r,.102,r))
rod((0,.552,0),(0,.623,0),.068,rose,0,18)
start('tray',.472,.342,.198)
box(0,.015,0,.471,.03,.341,oak,.013)
unit(shape('bowlTray',lambda:loft('釉口小碗',[(.051,0),(.098,.066),(.1,.087),(.094,.091),(.082,.07),(.044,.022)],20)),cream,(-.079,.031,.011))
unit(shape('cupTray',lambda:loft('海青釉杯',[(.051,0),(.064,.147),(.057,.159),(.05,.148),(.044,.016)],16)),sea,(.127,.031,-.039))
for j in (-1,1):rod((-.164,.037,.115+j*.012),(.135,.037,.115+j*.012),.006,ink,1,6)
# 10.4.2 · closed rounded pressings for the four food compartments. Each
# shell has an inner floor, side return and a rolled edge in one mesh.
def pressing():
    n=16
    profile=[(.82,0),(.91,.10),(.98,.81),(1,.94),(.97,1),(.89,.94),(.816,.23),(.73,.15)]
    points=[];faces=[]
    sq=lambda a:math.copysign(abs(a)**.36,a)
    for k,(w,h) in enumerate(profile):
        for j in range(n):
            t=j*2*pi/n
            points.append((w*sq(cos(t))*.5,h,w*sq(sin(t))*.5))
            a=k*n+j;b=k*n+(j+1)%n
            if k:faces.append((a,b,b-n,a-n))
    faces.extend([tuple(range(n)),tuple(range(len(points)-n,len(points)))])
    return mesh('翻口分餐格',points,faces,True)
def meal(x,h,z,detail=0):
    box(x,h+.012,z,.516,.024,.366,teal,.011,detail)
    for dx,dz,w,d in [(-.123,0,.23,.337),(.126,-.086,.231,.155),(.064,.084,.11,.157),(.186,.084,.11,.157)]:
        unit(shape('press',pressing),cream,(x+dx,h+.024,z+dz),(w,.043,d),trim=detail)
    for dx,dz,w,d,c in [(-.123,0,.171,.241,white),(.126,-.085,.18,.113,amber),(.064,.084,.082,.102,0x75a05a),(.187,.085,.072,.085,rose)]:
        unit(shape('dishFill',lambda:loft('餐格内芯',[(.403,-.438),(.485,.08),(.33,.413)],10)),c,(x+dx,h+.052,z+dz),(w,.054,d),trim=1)
start('mealPan',.516,.366,.082);meal(0,0,0)
start('servery',2.14,.783,.912)
box(0,.082,0,2.004,.164,.642,navy)
box(0,.512,-.032,2.061,.697,.653,oak,.019)
for i in range(4):
    x=(i-1.5)*.506
    box(x,.519,.309,.495,.667,.063,mint if i<2 else cream,.017)
    for j in range(1 if i<2 else 3):
        y=.768-j*.205
        rod((x-.098,y,.369),(x+.098,y,.369),.017,teal)
        for t in (-1,1):rod((x+t*.09,y,.337),(x+t*.09,y,.369),.012,steel,1)
        if j:box(x,y+.065,.341,.471,.008,.006,steel,0,1)
box(0,.886,0,2.14,.052,.775,linen,.017)
start('mealCart',1.32,.816,1.31)
legs(.929,.588,.244,True)
box(0,.241,0,1.157,.117,.773,navy,.038)
box(0,.687,-.327,1.107,.807,.041,teal)
for i in [-1,0,1]:
    box(i*.537,.684,0,.048,.815,.693,metal)
for i in range(4):
    h=.308+i*.19
    box(.267,h,.007,.511,.027,.678,steel)
    box(.267,h+.034,.061,.468,.04,.556,cream,.012)
    box(.267,h+.063,.061,.473,.021,.567,rose if i%2 else sea)
    box(.267,h+.041,.344,.141,.034,.012,white,0,1)
box(-.269,.687,.323,.506,.764,.057,sea,.026)
for i in range(7):box(-.269,.44+i*.041,.355,.324,.017,.015,teal,0,1)
box(-.269,.881,.365,.307,.115,.031,ink)
box(-.312,.884,.384,.151,.059,.008,amber,0,1)
box(0,1.108,0,1.175,.061,.766,metal,.021)
for j in [-1,1]:
    for k in [-1,1]:rod((j*.512,.922,k*.252),(j*.63,1.019,k*.252),.023,metal)
    rod((j*.63,1.019,-.268),(j*.63,1.019,.268),.029,teal)
    rod((j*.537,1.134,-.311),(j*.537,1.241,-.311),.013,steel)
rod((-.537,1.241,-.311),(.537,1.241,-.311),.013,steel)
meal(.241,1.139,.062,1)
unit(shapes['cupTray'],cream,(-.332,1.139,.044))
# Tall plant-room air handling cassette with return grille and inspection hatch.
start('airHandler',1.477,1.172,2.231)
for j in [-1,1]:box(j*.546,.076,0,.14,.152,1.02,navy)
box(0,1.125,-.031,1.392,1.988,.981,metal,.032)
box(0,1.322,.462,1.261,1.191,.048,ink)
for j in range(13):box(0,.793+j*.088,.505,1.21,.04,.114,steel,0,0,-.339)
for j in [-1,1]:
    box(j*.335,.422,.469,.629,.439,.054,teal)
    box(j*.335,.479,.506,.235,.083,.032,cream,0,1)
    rod((j*.569,.334,.534),(j*.569,.567,.534),.021,steel,1)
    rod((j*.311,2.092,0),(j*.311,2.23,0),.229,navy,0,16)
start('ecgCart',.689,.588,1.344)
for i in (-1,1):
    for j in (-1,1):
        wheel(i*.239,.073,j*.184)
        rod((0,.239,0),(i*.239,.179,j*.184),.031,metal)
rod((0,.2,0),(0,.902,0),.054,steel)
box(0,.61,.039,.502,.091,.417,sea,.021)
box(0,.923,0,.648,.074,.528,metal,.026)
box(0,1.002,0,.57,.11,.413,cream,.037)
box(.109,1.052,.092,.286,.043,.196,teal,.017)
for i in range(4):
    for j in range(3):box(.017+i*.061,1.077,.046+j*.042,.047,.013,.028,white,0,1)
box(-.134,1.197,-.112,.28,.214,.073,navy,.026,0,-.22)
box(-.134,1.194,-.07,.242,.167,.012,blue,0,0,-.22)
box(.141,1.063,-.112,.199,.016,.135,white)
for j in range(3):
    lead=[(-.24+j*.042,1.012,.2),(-.24+j*.042,.754,.273),(-.276+j*.028,.691,.22),(-.29+j*.035,.869,.163)]
    for a,b in zip(lead,lead[1:]):rod(a,b,.007,[rose,navy,teal][j],1,6)
start('changing',1.31,.814,1.138)
box(0,.08,0,1.125,.16,.651,teal)
box(0,.511,0,1.216,.721,.678,oak,.028)
for j in [-1,1]:
    box(j*.292,.497,.338,.562,.625,.043,cream,.021)
    box(j*.292,.71,.373,.196,.048,.024,sea,.009)
    box(j*.59,.986,0,.108,.282,.797,cream,.048)
box(0,.977,-.351,1.241,.281,.094,cream,.046)
pillow(0,.907,.033,1.139,.159,.706,mint)
pillow(-.335,1.01,.023,.249,.086,.432,white)
# Small sealed transfer box and a stack of upright work folders.
start('carrier',.514,.377,.385)
box(0,.119,0,.478,.238,.345,cream,.022)
box(0,.253,0,.508,.068,.373,sea,.029)
for j in [-1,1]:
    box(.165*j,.221,.179,.059,.095,.019,navy)
    rod((j*.109,.282,0),(j*.109,.36,0),.015,teal)
rod((-.109,.36,0),(.109,.36,0),.016,teal)
box(0,.117,.175,.184,.086,.009,blue,0,1)
start('inbox',.481,.32,.374)
box(0,.014,0,.48,.028,.319,teal)
for j in range(5):
    box(-.229+j*.114,.124,-.006,.012,.237,.292,steel)
    if j<4:
        box(-.172+j*.114,.191,-.012,.091,.326,.24,[blue,mint,amber,rose][j])
        box(-.172+j*.114,.227,.111,.052,.137,.009,white)
start('herbs',1.143,.518,.604)
box(0,.048,0,1.127,.096,.492,teal,.021)
for j in [-1,0,1]:
    x=j*.345
    unit(shape('claypot',lambda:loft('育苗盆',[(.104,0),(.144,.159),(.151,.191),(.132,.191),(.123,.148)],14)),[rose,cream,amber][j+1],(x,.096,0))
    for k in range(6):
        a=k*pi/3+j*.16
        h=.456+.076*sin(a+j)
        rod((x,.261,0),(x+.09*cos(a),h,.089*sin(a)),.007,0x437158,0,5)
        R=Matrix.Rotation(-a,3,'Y')@Matrix.Rotation(.575,3,'Z')
        unit(shape('herbLeaf',lambda:mesh('叶片',
             [(-.53,0,0),(-.2,.072,.409),(.216,.104,.444),(.54,.17,0),(.161,.08,-.42),(-.183,.027,-.351),(-.029,.41,0),(0,-.283,0)],
             [(j,(j+1)%6,t) for j in range(6) for t in [6,7]])),0x628b57 if k%2 else 0x89ab56,
             (x+.123*cos(a),h+.013,.123*sin(a)),(.164,.021,.094),R)

# Build output only contains compact public geometry data and the material recipes.
dest=Path(__file__).resolve().parents[1]/'hospitalAssets104.js'
dest.write_text('// Baked from 医院工坊/院内器物.py • Blender 4.5 • metres.\nconst HospitalAssets104='+json.dumps([table,catalog],separators=(',',':'))+';\n',encoding='utf8')
if studio:bpy.ops.wm.save_as_mainfile(filepath=str(Path('双莓岛医院.blend').resolve()),compress=True)
print(len(catalog),'models,',len(table),'indexed forms,',dest.stat().st_size,'bytes')
