"""PALM 45. Editable island cinema and optical course, metres, Y-up game convention."""
import bpy, math, os, json
from math import sin, cos, pi, sqrt
from pathlib import Path
from mathutils import Vector as V
out=Path(__file__).resolve().parent;os.chdir(out)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.threads_mode='FIXED';S.render.threads=1
S.unit_settings.system='METRIC';bpy.context.preferences.filepaths.save_version=0
M={}
# sRGB base, roughness, metallic, material family, procedural relief
def material(name,code,rough,metal=0,style=0):
    x=bpy.data.materials.new(name);M[name]=x;x.use_nodes=True
    lin=lambda a:a/3294.6 if a<11 else ((a/255+.055)/1.055)**2.4
    x.diffuse_color=[lin(k) for k in bytes.fromhex(code)]+[1.];x['style45']=style
    nt=x.node_tree;t=nt.nodes.get('Principled BSDF')
    t.inputs['Base Color'].default_value=x.diffuse_color;t.inputs['Roughness'].default_value=rough;t.inputs['Metallic'].default_value=metal
    if style in (1,2,3):
        uv=nt.nodes.new('ShaderNodeTexCoord');uv.location=(-1020,-100)
        v=nt.nodes.new('ShaderNodeVectorMath');v.location=(-781,-100);v.operation='MULTIPLY'
        v.inputs[1].default_value=(1.,1.,1.) if style==1 else (1.,13.,1.) if style==2 else (2.,1.,1.)
        n=nt.nodes.new('ShaderNodeTexNoise');n.location=(-551,-100);n.inputs['Scale'].default_value={1:320,2:23,3:430}[style];n.inputs['Detail'].default_value=2.1
        b=nt.nodes.new('ShaderNodeBump');b.location=(-237,-175);b.inputs['Distance'].default_value=.00072;b.inputs['Strength'].default_value=.27
        for o,i in [(uv.outputs['UV'],v.inputs[0]),(v.outputs[0],n.inputs['Vector']),(n.outputs['Fac'],b.inputs['Height']),(b.outputs['Normal'],t.inputs['Normal'])]:nt.links.new(o,i)
    elif style==5:
        t.inputs['Emission Color'].default_value=x.diffuse_color;t.inputs['Emission Strength'].default_value=.32
for r in [
 ('wine','853638',.74,.01,1),('persimmon','b45444',.78,.0,1),('oxblood','56262c',.79,.0,1),('camel','c79c75',.52,.0,3),
 ('seam','d49862',.59,.05),('oak','975b3a',.44,.02,2),('leather','532927',.57,.01,3),
 ('brass','cca364',.29,.57),('aged','a57d4a',.39,.56),('steel','a9b9bb',.29,.66),('carbon','343e44',.32,.29),('ebony','17212a',.46,.22),
 ('grip','263336',.74,.02,3),('ink','0e1720',.51,.02),('ivory','e9e1cb',.41,.07),('teal','286466',.29,.23),
 ('glass','1b5261',.16,.26,4),('coating','3a6988',.14,.23,4),('flash','ffe4aa',.26,.13,5),
 ('vermilion','ca583c',.38,.21),('blue','285784',.35,.03),('clay','dfc497',.68,.0),('roof','4e4142',.37,.15),
 ('stone','566d76',.78,.01),('basalt','364d59',.75,.03),('pine','437161',.68,.01),('canvas','f3e7ce',.88,.0,1)]:material(*r)
def start(name,x=0,y=0,z=0):
    global coll,origin
    coll=bpy.data.collections.new(name);S.collection.children.link(coll)
    origin=bpy.data.objects.new('anchor.'+name,None);origin.empty_display_type='CIRCLE';origin.empty_display_size=.08
    coll.objects.link(origin);origin.location=(x,-z,y);origin['collection45']=name
def make(name,mat,pts,faces,uv,loft=0,flat=False):
    mesh=bpy.data.meshes.new(coll.name+' | '+name)
    mesh.from_pydata([(x,-z,y) for x,y,z in pts],[],faces);mesh.update()
    ob=bpy.data.objects.new(mesh.name,mesh);coll.objects.link(ob);ob.parent=origin
    mesh.materials.append(M[mat]);tx=mesh.uv_layers.new(name='Physical metres')
    for f,u in zip(mesh.polygons,uv):
        f.use_smooth=not flat
        for j,q in zip(f.loop_indices,u):tx.data[j].uv=q
    if loft:
        md=ob.modifiers.new('Couture · high form','SUBSURF');md.levels=1;md.render_levels=1;md.show_viewport=False
    return ob
def surface(name,mat,rows,cap=True,close=True,loft=0,flat=False,reverse=False):
    n=len(rows[0]);h=len(rows);ps=[V(p) for row in rows for p in row];fs=[];uv=[]
    U=[0];W=[0];ref=rows[h//2]
    for i in range(n):U.append(U[-1]+max(.0002,(V(ref[(i+1)%n])-V(ref[i])).length))
    for a,b in zip(rows,rows[1:]):W.append(W[-1]+max(.0002,(V(a[0])-V(b[0])).length))
    def f(ids,xy):
        fs.append(ids[::-1] if reverse else ids);uv.append(xy[::-1] if reverse else xy)
    for j in range(h-1):
        for i in range(n if close else n-1):
            a=j*n+i;b=j*n+(i+1)%n
            f([a,a+n,b+n,b],[(U[i],W[j]),(U[i],W[j+1]),(U[i+1],W[j+1]),(U[i+1],W[j])])
    if cap:
        for j in (0,h-1):
            ids=list(range(j*n,(j+1)*n))
            if j:ids.reverse()
            centre=sum((ps[k] for k in ids),V())/n;normal=V()
            for a,b in zip(ids,ids[1:]+ids[:1]):normal+=(ps[a]-centre).cross(ps[b]-centre)
            i=max(range(3),key=lambda t:abs(normal[t]));a,b=((2,1),(0,2),(0,1))[i]
            f(ids,[(ps[k][a],ps[k][b]) for k in ids])
    return make(name,mat,ps,fs,uv,loft,flat)
def outline(w,d,r,n):
    if not n:return [(w/2,d/2),(-w/2,d/2),(-w/2,-d/2),(w/2,-d/2)]
    r=min(w*.492,d*.492,r)
    return [(a*(w/2-r)+r*cos((k+j/n)*pi/2),b*(d/2-r)+r*sin((k+j/n)*pi/2)) for k,(a,b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for j in range(n+1)]
def slab(name,mat,centre,size,r=.001,bevel=.0007,n=2,frame=None,loft=False):
    x,y,z=centre;w,h,d=size;b=min(bevel,h*.39,w*.18,d*.18);rows=[]
    frame=frame or (lambda p:p)
    for yy,border in ([(-h/2,b),(-h/2+b,0),(h/2-b,0),(h/2,b)] if b else [(-h/2,0),(h/2,0)]):
        rows.append([frame((x+u,y+yy,z+v))for u,v in outline(w-2*border,d-2*border,max(.0003,r-border),n)])
    return surface(name,mat,rows,loft=loft,flat=not n)
def axle(name,mat,points,r,n=9,cap=True,flat=False):
    p=[V(a) for a in points];a=None;rows=[]
    for i,v in enumerate(p):
        t=(p[min(len(p)-1,i+1)]-p[max(0,i-1)]).normalized()
        if a is None:a=V((1,0,0)) if abs(t.x)<.86 else V((0,0,1))
        a=(a-a.dot(t)*t).normalized();b=a.cross(t)
        R=r if isinstance(r,(int,float)) else r[i]
        u,w=R if isinstance(R,tuple) else (R,R)
        rows.append([v+u*cos(k*2*pi/n)*a+w*sin(k*2*pi/n)*b for k in range(n)])
    return surface(name,mat,rows,cap=cap,flat=flat)
def reelz(name,mat,x,y,z,r,l,n=12):
    return axle(name,mat,[(x,y,z),(x,y,z+l)],r,n)
def tube(name,mat,x,y,z,r,h,n=12):
    return axle(name,mat,[(x,y,z),(x,y+h,z)],r,n)
def lathe(name,mat,x,y,profile,n=24,axis='z',cap=True):
    def at(z,r,a):
        return (x+r*cos(a),y-r*sin(a),z) if axis=='z' else (x+r*cos(a),z,y+r*sin(a))
    return surface(name,mat,[[at(z,r,2*pi*k/n)for k in range(n)]for z,r in profile],cap=cap)
def chair(mid):
    start('SeatM' if mid else 'Seat',-1.37 if mid else 0)
    n=1 if mid else 3
    slab('Pedestal','ebony',(0,.198,.021),(.551,.268,.504),.115,.021,n)
    slab('Rocking saddle','carbon',(0,.336,.028),(.713,.093,.643),.11,.017,n)
    # Upholstery over a rounded shell. Waterfall front and rear depression.
    line=outline(.7,.744,.135,n)
    def seat(r,h):
        return [(x*r,h-.022*math.exp(-((z-.064)/.263)**2-(x/.24)**2)-.079*max(0,-z-.161),.005+z*r)for x,z in line]
    surface('Cushion','wine',[seat(.86,.365),seat(1,.392),seat(1,.471),seat(.919,.511),seat(.562,.522),seat(.191,.518)],loft=not mid)
    if not mid:surface('Rolled welt','persimmon',[seat(1.002,.446),seat(1.008,.452),seat(1.003,.459)],cap=False)
    rim=outline(.763,.19,.079,n)
    def row(r,y,offset=0):
        return [(x*r,y+.019*(1-(x/.384)**2)*max(0,y-.88),.305+.106*(y-.575)-.083*(x/.384)**2+z*r+offset)for x,z in rim]
    surface('Padded back shell','wine',[row(.84,.248),row(1,.347),row(1,.66),row(1,.97),row(.995,1.141),row(.954,1.21),row(.751,1.251)],loft=not mid)
    for label,lo,hi,mat,depth in [('Lumbar',.49,.958,'wine',-.071),('Headroll',.933,1.213,'persimmon',-.074)]:
        surface(label,mat,[row(.685,lo,depth),row(.871,lo+.035,depth),row(.9,(lo+hi)/2,depth-.026),row(.84,hi-.026,depth),row(.662,hi,depth)],loft=not mid)
    if not mid:
        for h in [.446,1.041]:surface('Braid','camel',[row(1.003,h),row(1.018,h+.006),row(1.005,h+.012)],cap=False)
        surface('Map pocket','oxblood',[row(.784,.455,.041),row(.808,.518,.048),row(.81,.738,.052)])
        surface('Pocket edge','leather',[row(.806,.726,.055),row(.83,.758,.055)],cap=False)
        for s in [-1,1]:
            axle('Perimeter seam','persimmon',[(s*.322,.359,.302),(s*.353,.793,.348),(s*.348,1.111,.383),(s*.318,1.195,.394)],.006,5)
    for s in [-1,1]:
        X=.396*s
        slab('Cantilever','oak',(X,.455,.025),(.122,.299,.581),.055,.019,n)
        slab('Palm rest','leather',(X,.606,-.012),(.133,.085,.691),.064,.021,n,loft=not mid)
        if not mid:
            for r,z,c,d in [(.052,.648,'brass',.006),(.046,.652,'ink',.005),(.032,.656,'carbon',.0018)]:
                tube('Cup ring',c,X,z,-.246,r,d,14)
            axle('Fold pivot','aged',[(s*.452,.448,.195),(s*.461,.448,.195)],.052,12)
            axle('Axle cap','carbon',[(s*.46,.448,.195),(s*.465,.448,.195)],.022,8)
    # Flat back plate receives the actual row and number in the game.
    slab('Seat number rim','aged',(0,.863,.438),(.214,.088,.022),.012,.003,n)
def camera():
    start('Camera',1.32,1.071)
    slab('Magnesium body','ebony',(0,.059,0),(.166,.115,.074),.017,.005,3)
    slab('Leather grip','grip',(-.066,.055,.027),(.045,.107,.065),.022,.008,3,loft=True)
    slab('Crown','steel',(0,.114,.001),(.162,.014,.072),.013,.003)
    slab('Tripod plate','carbon',(0,.003,.001),(.122,.006,.061),.009,.001)
    slab('Viewfinder','ebony',(.016,.128,-.007),(.069,.033,.059),.013,.004)
    slab('Eyecup','grip',(.016,.129,-.037),(.039,.027,.019),.009,.002)
    slab('Hot shoe','steel',(.014,.147,-.014),(.027,.006,.029),.004)
    for k in [-1,1]:
        X=.063*k
        tube('Control wheel','carbon',X,.12,-.008,.014,.009,14)
        tube('Index','ebony',X,.129,-.008,.012,.002,14)
        for j in range(12):
            t=j*pi/6
            tube('Knurl','steel',X+.012*cos(t),.121,-.008+.012*sin(t),.0012,.008,4)
        axle('Strap pin','brass',[(k*.08,.084,0),(k*.092,.084,0)],.005,8)
    tube('Shutter release','brass',-.062,.112,.038,.009,.006,12)
    reelz('Bayonet','steel',.008,.062,.032,.052,.012,24)
    reelz('Light seal','ink',.008,.062,.044,.046,.004,24)
    reelz('Registration dot','vermilion',.006,.109,.044,.003,.003,9)
    slab('Rear LCD','glass',(0,.065,-.037),(.106,.072,.005),.004,.001)
def prime():
    start('Prime',1.352,1.386)
    # The exposed rear mount seats against the common camera flange.
    pts=[(0,.041),(.01,.046),(.077,.047),(.085,.055),(.106,.055),(.112,.053),(.114,.048),(.104,.046),(.094,.044)]
    lathe('Lens barrel','ebony',0,0,pts,28,cap=False)
    for z,r,d,c in [(.007,.047,.004,'brass'),(.018,.048,.011,'carbon'),(.03,.049,.033,'grip'),(.067,.049,.005,'steel'),(.078,.053,.004,'vermilion'),(.104,.0555,.002,'aged')]:
        reelz('Aperture ring',c,0,0,z,r,d,24) if z<.09 else lathe('Filter rim',c,0,0,[(z,r),(z+d,r)],28,cap=False)
    for j in range(40):
        a=j*pi/20
        reelz('Focus scallop','carbon',.049*cos(a),.049*sin(a),.033,.00119,.029,4)
    for j in range(24):
        a=j*pi/12
        reelz('Depth mark','ivory',.048*cos(a),.048*sin(a),.021,.00081,.008 if j%3==0 else .004,4)
    # Convex optical surface set behind the lip. Iris leaves and highlights
    # are cut into the dark coating, with no transparent depth sorting.
    lathe('Meniscus','glass',0,0,[(.092,.045),(.098,.043),(.102,.033),(.103,.022)],28,cap=False)
    lathe('Coated element','coating',0,0,[(.103,.022),(.1038,.018),(.104,.012)],24,cap=False)
    reelz('Throat','ink',0,0,.096,.0135,.0085,20)
    for j in range(8):
        t=pi*j/4
        def p(a,r):return (r*cos(a+t),r*sin(a+t),.1046)
        make('Aperture blade','carbon' if j%2 else 'ebony',[p(0,.013),p(.78,.013),p(1.31,.008),p(.54,.008)],[(0,1,2,3)],[[(0,0),(1,0),(1,1),(0,1)]])
    for x,y,r in [(-.018,.017,.0042),(-.026,.012,.0018),(.012,-.015,.0015)]:
        reelz('Coating reflection','steel',x,y,.101,r,.002,9)
def tele():
    start('Converter',1.33,1.748)
    lathe('Floating tube','ivory',0,0,[(0,.044),(.011,.047),(.097,.047),(.146,.051),(.153,.046)],24)
    for z,r,d,c in [(.003,.046,.012,'ebony'),(.028,.048,.035,'grip'),(.064,.048,.003,'aged'),(.092,.049,.019,'carbon'),(.135,.052,.005,'brass')]:
        reelz('Scale drum',c,0,0,z,r,d,24)
    for j in range(17):
        a=j*pi/8.5
        reelz('Tripod collar mark','steel',.049*cos(a),.049*sin(a),.094,.0012,.013,5)
    slab('Tripod collar','carbon',(0,-.058,.086),(.039,.026,.055),.006,.002)
def lantern():
    start('Lantern',2.41)
    # Modern solid-state projector, vented magnesium cabinet, ceiling mount.
    slab('Skirt','ebony',(0,-.126,0),(.723,.061,.566),.065,.011,3)
    slab('Housing','carbon',(0,.007,0),(.75,.228,.597),.071,.02,3)
    slab('Light channel','brass',(0,.111,0),(.744,.018,.592),.06,.005)
    slab('Canopy','ebony',(0,.129,0),(.736,.037,.588),.063,.01)
    slab('Cradle','carbon',(0,.16,0),(.352,.047,.28),.029,.005)
    tube('Pan socket','steel',0,.183,0,.082,.076,14)
    for s in [-1,1]:
        for j in range(13):
            slab('Heat fin','ink',(s*.376,.012,(j-6)*.031),(.012,.126,.012),.003,.002,1)
        for t in [-1,1]:tube('Leveller','grip',s*.287,-.17,t*.216,.027,.025,8)
    for j in range(7):slab('Return','ink',(-.296+j*.021,.018,.298),(.011,.114,.012),.003,.002,1)
    for j in range(3):reelz('Indicator','flash' if j==1 else 'glass',.205+j*.026,-.048,.297,.007,.007,10)
    lathe('Optical mount','ink',0,0,[(.285,.134),(.317,.125),(.339,.125),(.342,.106)],24)
    reelz('Stepped collar','brass',0,0,.342,.101,.016,24)
    lathe('Focus sleeve','carbon',0,0,[(.357,.099),(.41,.103),(.421,.101),(.421,.088),(.391,.086)],24,cap=False)
    lathe('Aspheric front','flash',0,0,[(.384,.09),(.399,.079),(.405,.052),(.408,.011)],20)
def vintage():
    start('Archive',3.63)
    slab('Plinth','ebony',(0,.038,0),(1.119,.076,.484),.063,.011)
    slab('Rail','aged',(0,.092,0),(.992,.036,.394),.042,.005)
    slab('Gearcase','teal',(-.021,.388,0),(.842,.572,.348),.065,.033,3)
    slab('Film gate','carbon',(.227,.399,.189),(.235,.494,.098),.017,.014)
    slab('Front door','ebony',(-.197,.389,.174),(.369,.433,.042),.019,.01)
    slab('Service cover','teal',(-.197,.389,.196),(.347,.415,.022),.012,.01)
    for j in range(7):
        slab('Exhaust','ink',(-.312+j*.037,.46,.209),(.022,.179,.024),.006,.003,1)
    for s in [-1,1]:
        axle('Reel arm','aged',[(s*.201,.625,0),(s*.404,.947,0)],.036,9)
        reelz('Spindle', 'steel',s*.404,.947,-.034,.042,.19,12)
        for z,r in [(.205,.063),(.226,.041),(.241,.019)]:
            reelz('Speed dial','brass' if z==.226 else 'carbon',-.194+s*.087,.274,z,r,.024)
    for i in range(2):
        reelz('Feed guide','steel',.157+i*.139,.592,.241,.037,.022)
        reelz('Gate pivot','aged',.157+i*.139,.252,.24,.027,.026)
    for x,r,d,c in [(.37,.143,.095,'ebony'),(.465,.118,.145,'brass'),(.61,.122,.021,'carbon'),(.63,.106,.04,'aged'),(.671,.085,.001,'coating')]:
        axle('Projection lens',c,[(x,.425,0),(x+d,.425,0)],r,16)
    axle('Pilot lamp','flash',[(.36,.529,.171),(.36,.529,.181)],.021,9)
    # A continuous film strip over the sprockets; the spools turn separately.
    for side in [-1,1]:
        aux=[(side*.404,.947-.176,.116),(side*.391,.705,.133),(.226+side*.07,.67,.201),(.226+side*.07,.593,.25)]
        surface('Film leader','leather',[[(x,y,z-.012),(x,y,z+.012)]for x,y,z in aux],cap=False,close=False)
def spool():
    start('Spool',3.62,1.514)
    reelz('Film windings','leather',0,0,-.036,.219,.072,24)
    for s in [-1,1]:
        z=s*.039
        lathe('Rolled rim','steel',0,0,[(z-.009,.28),(z-.009,.308),(z+.009,.309),(z+.009,.28),(z-.009,.28)],32,cap=False)
        for j in range(5):
            t=j*2*pi/5
            def spin(p):
                x,y,z=p
                return (x*cos(t)-y*sin(t),y*cos(t)+x*sin(t),z)
            slab('Spoke','steel',(.177,0,z),(.251,.057,.018),.005,.002,1,spin)
        reelz('Hub plate','steel',0,0,z-.011,.081,.022,14)
    reelz('Recessed bushing','ink',0,0,-.065,.056,.142)
    reelz('Rewind hub','brass',0,0,.062,.04,.036)
    reelz('Spindle','carbon',0,0,.096,.018,.009,8)
def light():
    start('Beacon',4.84)
    lathe('Pier','basalt',0,0,[(0,.227),(.045,.227),(.083,.199),(.113,.184)],16,'y')
    for k in range(5):
        y=.113+k*.121;r=.164-k*.012
        lathe('Limewash' if k%2==0 else 'Vermilion','ivory' if k%2==0 else 'vermilion',0,0,[(y,r),(y+.121,r-.012)],20,'y')
    for k in range(4):
        h=.113+k*.146;z=.159-.014*k
        slab('Sash','ebony',(0,h+.053,z),(.046,.084,.023),.007,.002)
        if k:slab('Window','flash',(0,h+.053,z+.011),(.032,.064,.01),.003,.001)
    tube('Gallery','roof',0,.712,0,.174,.033,20)
    tube('Light well','flash',0,.743,0,.087,.15,16)
    for k in range(12):
        a=k*pi/6;b=a+pi/6;x=.153*cos(a);z=.153*sin(a)
        tube('Rail post','aged',x,.743,z,.005,.091,5)
        axle('Rail','ebony',[(x,.834,z),(.153*cos(b),.834,.153*sin(b))],.005,5)
        if k%2==0:tube('Mullion','ebony',x*.589,.745,z*.589,.006,.16,6)
    lathe('Copper cap','roof',0,0,[(.89,.117),(.914,.117),(.977,.019),(.991,.017)],18,'y')
    tube('Finial','brass',0,.984,0,.007,.069,7)
def sail():
    start('Sloop',5.87)
    # Tessellated hull stations, transom, sheer and cambered mainsail.
    half=[(-.327,.008,.118),(-.254,.057,.104),(-.133,.091,.093),(.031,.103,.096),(.213,.089,.093),(.3,.068,.101)]
    rings=[]
    for x,w,h in half:
        rings.append([(x,h,w),(x,h*.39,w*.74),(x,.003,0),(x,h*.39,-w*.74),(x,h,-w)])
    surface('Keel','blue',rings,reverse=True)
    for s in [-1,1]:
        axle('Oak rubrail','oak',[(x,h+.003,w*s)for x,w,h in half],.0051,5)
    surface('Planked deck','clay',[[(x,h+.002,-w),(x,h+.002,w)]for x,w,h in half],cap=False,close=False)
    slab('Cabin','ivory',(.083,.13,0),(.194,.073,.132),.013,.007)
    slab('Roof','oak',(.083,.169,0),(.203,.014,.146),.011,.004)
    for s in [-1,1]:
        for i in range(3):reelz('Port','glass',.019+i*.061,.137,s*.065-.004,.013,.009,8)
    tube('Mast','oak',-.036,.094,0,.007,.554,8)
    for sign in [-1,1]:
        def sheet(i,j):
            u=i/6;t=j/7
            return (-.036+sign*(.012+.231*(1-t*.967)*u),.217+t*(.39 if sign>0 else .338)+.011*u,.017+.102*(1-t)*sin(pi*u*.88))
        surface('Cambered jib' if sign<0 else 'Main','canvas' if sign>0 else 'clay',[[sheet(i,j) for i in range(7)]for j in range(8)],False,False)
        axle('Rig','aged',[(-.036,.582,0),(.241*sign-.034,.113,0)],.002,5)
    surface('Pennant','vermilion',[[(-.034,.593,.003),(-.034,.642,.003)],[(.069,.621,.018),(.069,.624,.018)]],False,False)
for mid in [False,True]:chair(mid)
camera();prime();tele();lantern();vintage();spool();light();sail()
S['readme45']='Metres. Collection names and object anchors define pivots for in-game instancing. Local -Y faces the viewer. Seat fronts face +Y. Edit the children; turn on Couture for high form. Export in a clean process.'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Palm45.blend'),compress=True)
exec((out/'export45.py').read_text())
