"""Four editable roof pieces for Twinberry Island. No external libraries outside bpy.
--create constructs a new master. --export reads the artists' .blend without saving it.
Everything in metres. Authoring coordinates are game coordinates, transformed to Z-up on write.
"""
import bpy, math, os, base64, json, struct, sys
from mathutils import Vector, Matrix
from math import sin,cos,pi,tau,sqrt,atan2
from pathlib import Path
from collections import defaultdict

ROOT=Path(__file__).absolute().parent
MASTER=ROOT/'SkyCabinet45.blend'
WORK=ROOT/'work'
WORK.mkdir(exist_ok=True)
OFF={'A':(-1.61,1.44,0),'D':(1.52,1.44,0),'C1':(-1.44,-1.44,0),'C2':(1.68,-1.44,0)}
def Z(p):return Vector((p[0],-p[2],p[1]))
def T(p):return (p[0],p[2],-p[1])
def linear(i):return (i/255/12.92 if i<10.314 else ((i/255+.055)/1.055)**2.4)
def srgb(c):return round(255*min(1,max(0,12.92*c if c<.0031308 else 1.055*c**(1/2.4)-.055)))
def mat(tok):
    if tok in mats:return mats[tok]
    m=bpy.data.materials.new(tok);m['sheet']=tok[0];mats[tok]=m
    c=bytes.fromhex(tok[1:]);m.diffuse_color=(*[linear(i) for i in c],1)
    m.metallic={'M':.72,'P':.09,'W':.016}.get(tok[0],.03)
    m.roughness={'M':.27,'P':.326,'W':.53}.get(tok[0],.31)
    m.use_nodes=True;node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=m.diffuse_color
    node.inputs['Metallic'].default_value=m.metallic
    node.inputs['Roughness'].default_value=m.roughness
    return m
def unit(code,label):
    global col,root
    col=bpy.data.collections.new(code+' · '+label);bpy.context.scene.collection.children.link(col)
    col['sky_pack']=code
    root=bpy.data.objects.new(code+' / Mount',None);root.location=OFF[code]
    root.empty_display_size=.092;col.objects.link(root)
    root['origin']='Support plane at local Z=0. Keep children in this collection.'
def mesh(name,verts,faces,pig,smooth=True):
    origin=sum(map(Z,verts),Vector())/len(verts)
    geo=bpy.data.meshes.new(name)
    geo.from_pydata([Z(v)-origin for v in verts],[],faces);geo.update()
    geo.materials.append(mat(pig))
    if smooth:
        for f in geo.polygons:f.use_smooth=True
    o=bpy.data.objects.new(name,geo);col.objects.link(o);o.parent=root;o.location=origin
    return o
def strips(name,rows,pig,smooth=True,close=False):
    W=len(rows[0]);faces=[]
    for j in range(len(rows)-1):
        for k in range(W):
            a=j*W+k;b=j*W+(k+1)%W
            faces.append([a,b,b+W,a+W])
    if close:faces.extend((list(range(W-1,-1,-1)),list(range(W*(len(rows)-1),W*len(rows)))))
    o=mesh(name,[x for r in rows for x in r],faces,pig,smooth)
    if close:
        for i in [-1,-2]:o.data.polygons[i].use_smooth=False
    return o
def plane(d):
    axis=Vector(d).normalized()
    a=axis.cross(Vector((.0,1,.0)) if abs(axis.y)<.891 else Vector((.0,.0,1))).normalized()
    return a,axis.cross(a).normalized()
Y=Vector((0,1,0));X=Vector((1,0,0));F=Vector((0,0,1))
def lat(name,p,profile,pig,n=24,d=Y,close=False,oval=1):
    p=Vector(p);d=Vector(d).normalized();a,b=plane(d)
    return strips(name,[[p+d*h+(a*cos(tau*i/n)+b*oval*sin(tau*i/n))*r for i in range(n)] for r,h in profile],pig,True,close)
def rod(name,p,q,r,pig,n=10,end=None,roll=.0):
    p=Vector(p);d=Vector(q)-p;L=d.length;s=r if end is None else end
    t=min(r*.43,s*.43,L*.38,roll)
    profile=[(r,0),(s,L)] if t<=0 else [(r-t,0),(r,t),(s,L-t),(s-t,L)]
    return lat(name,p,profile,pig,n,d,True)
def ring(name,c,r,b,pig,d=Y,n=36,m=5):
    d=Vector(d).normalized();u,v=plane(d);c=Vector(c)
    return strips(name,[[c+(u*cos(tau*i/n)+v*sin(tau*i/n))*(r+b*cos(tau*j/m))-d*b*sin(tau*j/m) for j in range(m)] for i in range(n+1)],pig)
def cord(name,pts,r,pig,n=7,end=None,close=True):
    ps=list(map(Vector,pts));rings=[];old=None
    for j,p in enumerate(ps):
        d=(ps[min(j+1,len(ps)-1)]-ps[max(0,j-1)]).normalized()
        a=plane(d)[0] if old is None else (old-d*old.dot(d)).normalized();old=a
        b=d.cross(a);radius=r if end is None else r+(end-r)*j/(len(ps)-1)
        rings.append([p+(a*cos(tau*i/n)+b*sin(tau*i/n))*radius for i in range(n)])
    return strips(name,rings,pig,True,close)
def bez(p,q,u,v,n):
    return [Vector(p)*(1-i/n)**3+3*Vector(q)*i/n*(1-i/n)**2+3*Vector(u)*(i/n)**2*(1-i/n)+Vector(v)*(i/n)**3 for i in range(n+1)]
def slab(name,p,dim,pig,bev=.004):
    u,v,w=(Vector(dim)*.5);ctr=Vector(p)
    pts=[ctr+Vector((u*a,v*b,w*c)) for c in [-1,1] for b in [-1,1] for a in [-1,1]]
    faces=[[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]]
    obj=mesh(name,pts,faces,pig,False)
    if bev:
        m=obj.modifiers.new('Milled bevel','BEVEL');m.width=bev;m.segments=2;m.harden_normals=True
    return obj
def arc(c,u,v,a,b,n):
    return [Vector(c)+Vector(u)*cos(a+(b-a)*j/n)+Vector(v)*sin(a+(b-a)*j/n) for j in range(n+1)]
brass='Mbb8951';gold='Me5c17c';bronze='M7a5440';steel='Mbbc5c5';black='M303d41'
pearl='Pfff4da';teal='P296c68';dark='P162d33';wood='Wc58b5a';ins='P183657';copper='Mb86a47'
def brewer():
    unit('A','Cape · Filter coffee')
    # Stovetop kettle with a bent swan neck, thumb-rest and separately spun lid.
    k=Vector((-.517,0,-.018))
    lat('01 kettle · vitreous enamel',k,[(.092,0),(.119,.008),(.128,.023),(.13,.061),(.118,.123),(.096,.182),(.081,.219),(.081,.227)],teal,32,close=True)
    ring('heat band',k+Y*.022,.128,.004,brass)
    lat('spun lid',k,[(.083,.222),(.087,.229),(.081,.235),(.062,.241),(.03,.244)],gold,24,close=True)
    lat('lid pull',k,[(.014,.241),(.012,.253),(.028,.271),(.025,.28)],wood,16,close=True)
    U=Vector((-.868,0,.496))
    arc1=bez(k+U*.113+Y*.054,k+U*.23+Y*.079,k+U*.18+Y*.211,k+U*.244+Y*.226,12)
    arc2=bez(arc1[-1],k+U*.266+Y*.234,k+U*.292+Y*.223,k+U*.308+Y*.2,6)
    cord('swan neck',arc1+arc2[1:],.017,brass,9,.008)
    rod('lip core',arc2[-1],arc2[-1]+U*.002-Y*.002,.005,black,8)
    V=-U
    cord('heat shield',bez(k+V*.078+Y*.197,k+V*.289+Y*.297,k+V*.276+Y*.023,k+V*.119+Y*.05,18),.017,wood,9)
    for j,r in [(.195,.084),(.061,.115)]:rod('copper lug',k+V*r+Y*j,k+V*(r+.043)+Y*j,.023,brass,9)
    # Turned conical filter and a two-post bridge on a walnut plinth.
    c=Vector((-.071,0,.022))
    slab('02 walnut base',c+Y*.013,(.368,.026,.292),wood,.011)
    for i in [-1,1]:
        p=c+X*(i*.138)-F*.062
        rod('foot',p+Y*.024,p+Y*.046,.019,brass,12)
        rod('bridge',p+Y*.03,p+Y*.364,.008,gold,8)
        rod('knuckle',p+Y*.353,c+X*(i*.082)+Y*.353,.008,brass,8)
    ring('dripper cradle',c+Y*.354,.084,.006,gold,n=22)
    lat('porcelain funnel',c,[(.024,.264),(.033,.283),(.037,.294),(.11,.416),(.117,.424),(.115,.431),(.106,.428),(.022,.287)],pearl,26)
    lat('bloom',c,[(.084,.392),(.005,.397)],'P593626',20,close=True)
    for j in range(13):
        t=j*tau/13;U=X*cos(t)+F*sin(t)
        rod('porcelain flute',c+Y*.298+U*.037,c+Y*.417+U*.111,.0031,pearl,5)
    lat('amber server',c,[(.063,.027),(.092,.041),(.097,.063),(.095,.104),(.061,.173),(.064,.212),(.077,.23),(.071,.233),(.061,.22)],'P865433',24)
    ring('jug cuff',c+Y*.18,.063,.011,wood,n=22)
    ring('lip',c+Y*.232,.075,.003,gold,n=22)
    cord('server ear',bez(c+X*.063+Y*.2,c+X*.167+Y*.212,c+X*.172+Y*.069,c+X*.093+Y*.079,10),.009,brass)
    # A palm-sized mill with indexed brass adjustment ring and crank.
    g=Vector((.258,0,-.121))
    lat('03 ceramic burr mill',g,[(.057,0),(.061,.013),(.061,.087),(.049,.095),(.063,.207),(.056,.225)],'P244648',20,close=True)
    for h in [.021,.082,.193,.212]:ring('knurl',g+Y*h,.06,.003,brass,n=18)
    lat('hopper',g,[(.054,.221),(.076,.273),(.073,.286),(.026,.293)],wood,16,close=True)
    rod('axle',g+Y*.284,g+Y*.328,.009,steel)
    rod('arm',g+Y*.319,g+Y*.328+X*.129,.008,brass)
    rod('porcelain knob',g+Y*.319+X*.129,g+Y*.382+X*.129,.018,pearl,12,.026,.008)


def dial():
    unit('D','Sunset · Equatorial dial')
    # Inclined armillary held by an asymmetric bronze fork.
    c=Vector((0,0,0))
    lat('basalt base',c,[(.183,0),(.212,.015),(.213,.043),(.203,.056),(.133,.071),(.101,.093)],'P404949',28,close=True)
    lat('azimuth turntable',c,[(.126,.088),(.146,.098),(.143,.124),(.104,.128),(.077,.157),(.058,.218)],brass,28,close=True)
    for h,r in [(.042,.213),(.09,.126),(.127,.129),(.19,.068)]:ring('turntable lip',Y*h,r,.0046,gold,n=24)
    for j in range(24):
        U=X*cos(j*tau/24)+F*sin(j*tau/24)
        rod('bearing division',U*.121+Y*.127,U*.14+Y*.127,.0025,black,4)
    O=Y*.546
    d=Vector((.242,.548,.799)).normalized()
    U,V=plane(d)
    for i in [-1,1]:
        cord('bronze fork',bez(Y*.19,Y*.218+X*.178*i,O+X*.359*i-Y*.262,O+X*.357*i,11),.024,bronze,8,.017)
        rod('gimbal bearing',O+X*.316*i,O+X*.397*i,.038,brass,14,.027,.006)
    ring('outer meridian',O,.35,.018,bronze,F,48,8)
    ring('meridian inlay',O+F*.016,.35,.004,gold,F,48,5)
    ring('inclination arm',O,.32,.011,brass,X,32,6)
    # Wide hour ring, engraved on both sides.
    def band(i,r,h):
        return O+(U*cos(i*tau/64)+V*sin(i*tau/64))*r+h*d
    strips('engraved hour ring',[[band(j,r,h) for j in range(64)] for r,h in [(.281,-.037),(.294,-.037),(.294,.037),(.281,.037),(.281,-.037)]],brass,False)
    for h in [-.037,.037]:ring('gold piping',O+d*h,.291,.004,gold,d,48,5)
    for i in range(48):
        q=i*64/48
        rod('engraved hour' if i%4==0 else 'quarter hour',band(q,.294,-.028),band(q,.294,.028 if not i%4 else -.007),.003 if i%4==0 else .0018,black,4)
    rod('polar axis',O-d*.448,O+d*.42,.0115,gold)
    for i in [-1,1]:
        lat('declination finial',O,[(.018,.351),(.023,.389),(.038,.402),(.031,.411),(.001,.488)],gold,12,d*i,True)
    lat('sun',O,[(.012,-.069),(.047,-.054),(.065,-.027),(.071,0),(.063,.031),(.047,.053),(.015,.069)],copper,22,d,True)
    ring('sun band',O,.071,.003,gold,d,24,5)

def flora():
    unit('C1','Sunroom · Botanist kit')
    c=Vector((0,0,0))
    lat('oxidised copper can',c,[(.127,0),(.136,.008),(.141,.042),(.127,.206),(.108,.238),(.074,.245),(.07,.236),(.117,.212),(.121,.116)],'P5b9380',28)
    lat('interior',c,[(.119,.114),(.003,.107)],'P304746',18,close=True)
    for y,r in [(.015,.136),(.059,.139),(.221,.12),(.243,.073)]:ring('copper bead',Y*y,r,.0046,copper,n=28)
    cord('arched carry grip',arc(Y*.223,X*.162,Y*.211,-.16,pi+.16,17),.014,copper,8)
    for side in [-1,1]:
        rod('carry loop socket',Y*.191+X*.117*side,Y*.191+X*.162*side,.023,copper,11,.019,.004)
        rod('handle rivet',Y*.191+X*.162*side,Y*.191+X*.173*side,.012,brass,10)
    cord('ash heat grip',arc(Y*.223,X*.162,Y*.211,.839,2.303,12),.021,wood,8)
    for a in [.824,2.321]:
        P=Y*.223+X*(.162*cos(a))+Y*(.211*sin(a))
        axis=(-X*(.162*sin(a))+Y*(.211*cos(a))).normalized()
        rod('ferrule',P-axis*.008,P+axis*.008,.022,brass,12)
    cord('return handle',bez(X*.095+Y*.211,X*.29+Y*.235,X*.288-Y*.018,X*.126+Y*.043,14),.013,copper,9)
    U=Vector((-.935,0,.355))
    a=U*.117+Y*.064;b=U*.414+Y*.321
    cord('tapered spout',bez(a,U*.238+Y*.067,U*.261+Y*.204,b,11),.03,'P5b9380',10,.014)
    d=(U*.68+Y*.79).normalized()
    lat('rose head',b,[(.016,-.009),(.018,.019),(.064,.062),(.066,.076),(.061,.082)],brass,18,d,True)
    A,B=plane(d)
    for r,N in [(.023,7),(.046,13)]:
        for i in range(N):
            p=b+(A*cos(tau*i/N)+B*sin(tau*i/N))*r
            rod('perforation',p+d*.081,p+d*.084,.0031,dark,5)
    # Pivoted snips, with discrete jaws and two finger loops.
    o=Vector((.39,.013,.097))
    for s in [-1,1]:
        d=Vector((s*.351,0,-.936))
        rod('shears',o-d*.095,o+d*.098,.0075,steel,6,.002)
        ring('handle',o-d*.094,.029,.0055,teal,n=16)
    rod('pivot',o-Y*.01,o+Y*.013,.012,brass)
    for j in range(3):
        p=Vector((.287,.012,-.014))+X*.037*j-F*.041
        d=Vector((.71,0,-.58))
        rod('cut stem',p,p+d*.17,.0026,'P496543',5)
        for l in range(4):
            q=p+d*(.111+.018*l)
            rod('flower bud',q,q+d*.017,.013,'P8e70ab' if l%2 else 'Pbba4ce',6,.009)

def scope():
    unit('C2','West · Refractor')
    c=Vector((0,0,0))
    # Split legs, heel pads, lower braces and triangular eyepiece tray.
    for j in range(3):
        a=tau*(j+.082)/3
        u=X*cos(a)+F*sin(a);v=Y.cross(u)
        p=u*.411;Q=u*.091+Y*.931
        rod('rubber foot',p,p+Y*.048,.039,black,9,.03)
        rod('inner extension',p+Y*.02,Q,.023,steel,9,.032)
        for s in [-1,1]:
            P=p.lerp(Q,.258)+v*.029*s
            rod('tapered ash strut',P,Q+v*.038*s,.023,wood,7,.029)
        for t in [.302,.709,.909]:
            P=p.lerp(Q,t)
            rod('tripod clamp',P-v*.06,P+v*.06,.031,black,9)
            rod('clamp nut',P+v*.059,P+v*.07,.019,brass,7)
        rod('spreader',p.lerp(Q,.43),Y*.361,.012,steel,7)
    lat('tray',Y*.345,[(.15,0),(.18,.014),(.18,.043),(.164,.043),(.164,.02)],black,12,close=True)
    lat('azimuth base',Y*.882,[(.08,0),(.137,.028),(.128,.067),(.098,.079),(.098,.117),(.066,.131)],black,20,close=True)
    ring('azimuth index',Y*.989,.098,.006,gold,n=20)
    d=Vector((-.835,.268,.481)).normalized()
    up=(Y-d*d.dot(Y)).normalized();v=up.cross(d)
    C=Y*1.232
    for s in [-1,1]:
        cord('fork arm',bez(Y*.979,Y*1.061+v*.16*s,C-Y*.11+v*.164*s,C+v*.164*s,6),.028,black,8)
        rod('trunnion',C+v*.103*s,C+v*.211*s,.054,steel,14,.063)
        rod('altitude nut',C+v*.205*s,C+v*.232*s,.034,brass,12)
    lat('fluorite tube',C,[(.079,-.325),(.102,-.303),(.107,-.293),(.107,.287),(.116,.311)],'Pebece9',28,d,True)
    for t in [-.188,.146]:
        rod('tube ring',C+d*t,C+d*(t+.051),.115,black,22)
        ring('clamp lining',C+d*(t+.01),.115,.0037,brass,d,n=24)
    lat('dew shield',C,[(.112,.252),(.124,.261),(.131,.419),(.132,.436),(.119,.446),(.114,.438),(.114,.337)],'Pccdcd6',28,d)
    lat('front lens',C,[(.115,.336),(.084,.341),(.045,.351),(.001,.353)],'M37649e',24,d,True)
    for t in [.335,.374,.404]:ring('optical baffle',C+d*t,.111,.005,black,d,24)
    ring('objective lip',C+d*.435,.128,.008,brass,d,n=28)
    lat('focus mechanism',C,[(.041,-.441),(.062,-.429),(.061,-.391),(.078,-.382),(.081,-.319),(.101,-.317),(.104,-.295)],black,22,d,True)
    rod('draw tube',C-d*.5,C-d*.405,.039,steel,16)
    rod('focus axle',C-d*.383-v*.134,C-d*.383+v*.134,.014,steel,8)
    for s in [-1,1]:
        rod('rack wheel',C-d*.383+v*.111*s,C-d*.383+v*.149*s,.049,brass,14)
    P=C-d*.518
    cord('diagonal',[P+d*.052,P,P+up*.051],.046,black,10)
    lat('ocular',P,[(.033,.031),(.04,.071),(.048,.079),(.041,.129),(.051,.157),(.051,.179)],black,14,up,True)
    ring('ocular rim',P+up*.12,.044,.004,brass,up,n=16)
    q=C+up*.202+v*.037-d*.231
    rod('finder saddle',C+up*.098-d*.23,q,.024,bronze,8)
    rod('finder',q-d*.111,q+d*.178,.032,black,13,.04)
    rod('finder rim',q+d*.168,q+d*.185,.044,brass,14)
    rod('finder glass',q+d*.183,q+d*.189,.036,'M396488',14)
    rod('pan arm',C-v*.155,C-v*.24-d*.54-Y*.157,.009,brass,8)
    rod('pan grip',C-v*.24-d*.54-Y*.157,C-v*.254-d*.669-Y*.188,.024,black,10)


def create():
    global mats
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats={};scene=bpy.context.scene
    scene.name='Sky Cabinet · 45';scene.unit_settings.system='METRIC'
    for fn in [brewer,dial,flora,scope]:fn()
    scene.render.engine='CYCLES';scene.cycles.samples=8;scene.render.threads_mode='FIXED';scene.render.threads=1
    scene.render.resolution_x=864;scene.render.resolution_y=596;scene.render.resolution_percentage=100
    world=bpy.data.worlds.new('Overcast');scene.world=world
    world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.67,.74,.79,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.61
    studio=bpy.data.collections.new('Studio · not exported');scene.collection.children.link(studio)
    for name,P,E,size in [('Left',(-4,-3,4),510,4),('Top',(2.5,2,6),681,4),('Rim',(5,-2,2),354,3)]:
        li=bpy.data.lights.new(name,'AREA');li.energy=E;li.shape='DISK';li.size=size
        lamp=bpy.data.objects.new(name,li);studio.objects.link(lamp);lamp.location=P
        lamp.rotation_euler=(Vector((0,0,.39))-Vector(P)).to_track_quat('-Z','Y').to_euler()
    for name,(code,L,aim) in zip(['Cape','Dial','Herb','Optical'],[('A',1.98,(-.211,.151,0)),('D',1.655,(0,.456,0)),('C1',1.71,(0,.192,0)),('C2',2.815,(0,.754,0))]):
        lens=bpy.data.cameras.new(name);lens.type='ORTHO';lens.ortho_scale=L
        cam=bpy.data.objects.new(name,lens);studio.objects.link(cam)
        target=Vector(OFF[code])+Z(aim)
        cam.location=target+Vector((.94,-3.4,1.28));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.camera=cam
    scene.view_settings.view_transform='AgX'
    for o in studio.objects:o.hide_set(True)
    readme=bpy.data.texts.new('Read me · 复导')
    readme.write('Edit children inside A, D, C1, C2. Local Z=0 is support plane. A collection has one mount. Materials carry a sheet code in custom properties. Save here, then run sky_studio.py --export. Keep dimensions metric.\n')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(MASTER),compress=True)
def export():
    dg=bpy.context.evaluated_depsgraph_get()
    allData={};stats={}
    for group in bpy.data.collections:
        if 'sky_pack' not in group:continue
        code=group['sky_pack'];objects=list(group.all_objects)
        root=next(o for o in objects if o.type=='EMPTY' and 'origin' in o)
        mats=defaultdict(lambda:[{},[],[]]);aabb=[[1e5,-1e5] for _ in range(3)]
        count=0
        for obj in sorted(objects,key=lambda o:o.name):
            if obj.type!='MESH' or obj.hide_render:continue
            count+=1;ob=obj.evaluated_get(dg);me=ob.to_mesh();me.calc_loop_triangles()
            tr=root.matrix_world.inverted()@ob.matrix_world
            rn=tr.to_3x3().inverted().transposed();normals=me.corner_normals
            for t in me.loop_triangles:
                material=me.materials[t.material_index]
                if material is None:raise ValueError(obj.name)
                sheet=material.get('sheet','P');color=tuple(srgb(m) for m in material.diffuse_color[:3])
                ids,vertices,faces=mats[sheet]
                face=[];P=[]
                for j in t.loops:
                    pos=T(tr@me.vertices[me.loops[j].vertex_index].co)
                    nor=T((rn@normals[j].vector).normalized())
                    for ax,k in zip(aabb,pos):ax[0]=min(ax[0],k);ax[1]=max(ax[1],k)
                    point=tuple(round(m*10000) for m in pos)
                    n=tuple(round(m*127) for m in nor)
                    vert=point+n+color
                    if vert not in ids:ids[vert]=len(vertices);vertices.append(vert)
                    P.append(Vector(point));face.append(ids[vert])
                if (P[1]-P[0]).cross(P[2]-P[0]).length_squared>0:faces.append(face)
            ob.to_mesh_clear()
        rows=[]
        for shader,(ids,verts,faces) in sorted(mats.items()):
            assert len(verts)<65536
            blob=b''.join(struct.pack('<hhhbbbBBB',*v) for v in verts)+b''.join(struct.pack('<HHH',*f) for f in faces)
            rows.append([shader,len(verts),len(faces),base64.b64encode(blob).decode('ascii')])
        allData[code]=rows
        stats[code]={'objects':count,'vertices':sum(r[1] for r in rows),'triangles':sum(r[2] for r in rows),'materials':[r[0] for r in rows],
                     'bounds':[[round(q,5) for q in ax] for ax in aabb]}
    assert sorted(allData)==['A','C1','C2','D']
    (WORK/'sky_parts.json').write_text(json.dumps(allData,sort_keys=True,separators=(',',':')))
    (WORK/'mesh-stats.json').write_text(json.dumps(stats,indent=2))
    print('Blender',bpy.app.version_string,stats,flush=True)

if __name__=='__main__':
    if '--create' in sys.argv:
        if MASTER.exists() and '--replace' not in sys.argv:raise SystemExit('Master exists. Use --export to preserve edits.')
        create()
    elif '--export' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(MASTER),load_ui=False,use_scripts=False)
    else:raise SystemExit('Use --create or --export')
    export()


    if '--preview' in sys.argv:
        # CPU-only contact proofs. Do not save these display changes into the master.
        s=bpy.context.scene;s.cycles.device='CPU';s.cycles.samples=6;s.cycles.use_denoising=True
        s.render.threads_mode='FIXED';s.render.threads=1;s.render.resolution_x=560;s.render.resolution_y=385
        s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
        s.render.use_file_extension=True
        bpy.ops.mesh.primitive_plane_add(size=26,location=(0,0,-.0003))
        board=bpy.context.object;matte=bpy.data.materials.new('Studio');matte.diffuse_color=(.31,.372,.386,1);board.data.materials.append(matte)
        for name,code in [('Cape','A'),('Dial','D'),('Herb','C1'),('Optical','C2')]:
            for c in bpy.data.collections:
                if 'sky_pack' in c:c.hide_render=c['sky_pack']!=code
            s.camera=bpy.data.objects[name]
            s.render.filepath=str(WORK/('proof-'+code+'.png'))
            bpy.ops.render.render(write_still=True)
