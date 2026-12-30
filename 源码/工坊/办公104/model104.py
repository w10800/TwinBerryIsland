"""Drift Studio. Original Y-up metre-scale furniture and working instruments.
Blender 4.5 LTS. Regenerates Office104.blend; use export104.py to retain manual edits."""
from pathlib import Path
import bpy,os,math
from mathutils import Vector as V
from math import sin,cos,sqrt,pi
root=Path(__file__).resolve().parent;os.chdir(root)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.render.threads_mode='FIXED';scene.render.threads=1
scene.unit_settings.system='METRIC';bpy.context.preferences.filepaths.save_version=0
materials={}
def pigment(name,tone,r,metal=0,grain=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;m['grain']=grain;materials[name]=m
    def lin(i):return i/3294.6 if i<11 else ((i/255+.055)/1.055)**2.4
    m.diffuse_color=[lin(v) for v in bytes.fromhex(tone)]+[1.]
    graph=m.node_tree
    bs=graph.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=r
    if grain in (1,2):
        uv=graph.nodes.new('ShaderNodeTexCoord');uv.location=(-1100,-120)
        v=graph.nodes.new('ShaderNodeVectorMath');v.location=(-880,-120);v.operation='MULTIPLY'
        v.inputs[1].default_value=(1,1,1) if grain==1 else (.43,21.,1.)
        n=graph.nodes.new('ShaderNodeTexNoise');n.location=(-642,-109);n.inputs['Scale'].default_value=310 if grain==1 else 9
        bump=graph.nodes.new('ShaderNodeBump');bump.location=(-364,-109)
        bump.inputs['Distance'].default_value=.00047;bump.inputs['Strength'].default_value=.29
        for a,b in [(uv.outputs['UV'],v.inputs[0]),(v.outputs[0],n.inputs['Vector']),(n.outputs[0],bump.inputs['Height']),(bump.outputs[0],bs.inputs['Normal'])]:graph.links.new(a,b)
    if grain==4:
        bs.inputs['Emission Color'].default_value=m.diffuse_color;bs.inputs['Emission Strength'].default_value=.48
for attr in [
 ('Dune','cabea3',.77,.02,1),('Surf','50828a',.76,.01,1),('Tide','305362',.79,.02,1),('Roll','9dbbb6',.63,.07,1),
 ('Steel','a5b9bf',.29,.68),('Blue','345869',.32,.47),('Ink','20323e',.46,.19),('Soft','23343a',.79,.02,1),('Seal','121e28',.55,.06),
 ('Bronze','c09a61',.36,.54),('Wood','be9165',.44,.03,2),('Teak','8d6046',.47,.04,2),('Lime','e3e0d2',.49,.06),('Chalk','f2efdf',.7),
 ('Clay','b56449',.56,.04),('Mint','589a84',.53,.08),('Green','378277',.36,.11),('Paper','d8e2dd',.57),
 ('Glass','306b85',.17,.33,3),('Glow','91dfcc',.25,.07,4),('Signal','efa757',.31,.07,4)]:pigment(*attr)
def start(key,x,z,y=0):
    global collection,pivot
    collection=bpy.data.collections.new(key);scene.collection.children.link(collection)
    pivot=bpy.data.objects.new('Axis.'+key,None);pivot.empty_display_type='CIRCLE';pivot.empty_display_size=.05
    collection.objects.link(pivot);pivot.location=(x,-z,y);pivot['anchor104']=key
def part(tag,mat,v,f,uv,loft=False,flat=False):
    g=bpy.data.meshes.new(collection.name+' | '+tag);g.from_pydata([(x,-z,y) for x,y,z in v],[],f);g.update()
    o=bpy.data.objects.new(g.name,g);collection.objects.link(o);o.parent=pivot;g.materials.append(materials[mat])
    tex=g.uv_layers.new(name='StudioUV')
    for poly,tc in zip(g.polygons,uv):
        poly.use_smooth=not flat
        for i,q in zip(poly.loop_indices,tc):tex.data[i].uv=q
    if loft:
        m=o.modifiers.new('Cushion profile','SUBSURF');m.levels=1;m.render_levels=1;m.show_viewport=False
    return o
def skin(tag,mat,rows,cap=True,closed=True,loft=False,flat=False):
    n=len(rows[0]);h=len(rows);p=[V(x)for row in rows for x in row];f=[];uv=[]
    end=rows[h//2];u=[0];v=[0]
    for i in range(n):u.append(u[-1]+max(.0001,(V(end[i])-V(end[(i+1)%n])).length))
    for a,b in zip(rows,rows[1:]):v.append(v[-1]+max(.0001,(V(a[0])-V(b[0])).length))
    for j in range(h-1):
        for i in range(n if closed else n-1):
            a=j*n+i;b=j*n+(i+1)%n
            f.append([a,a+n,b+n,b]);uv.append([(u[i],v[j]),(u[i],v[j+1]),(u[i+1],v[j+1]),(u[i+1],v[j])])
    if cap:
        for j in (0,h-1):
            ids=list(range(j*n,(j+1)*n))
            if j:ids.reverse()
            c=sum((p[i]for i in ids),V())/n;normal=V()
            for a,b in zip(ids,ids[1:]+ids[:1]):normal+=(p[a]-c).cross(p[b]-c)
            t=max(range(3),key=lambda k:abs(normal[k]));x,z=[(2,1),(0,2),(0,1)][t]
            f.append(ids);uv.append([(p[i][x],p[i][z]) for i in ids])
    return part(tag,mat,p,f,uv,loft,flat)
def perimeter(w,d,r,n):
    if n==0:return [(w/2,d/2),(-w/2,d/2),(-w/2,-d/2),(w/2,-d/2)]
    r=min(w*.49,d*.49,r)
    return [(a*(w/2-r)+r*cos((k+i/n)*pi/2),b*(d/2-r)+r*sin((k+i/n)*pi/2)) for k,(a,b)in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])for i in range(n+1)]
def cut(tag,mat,x,y,z,w,h,d,r=.009,b=.003,n=1,warp=None,loft=False):
    b=min(h*.421,w*.226,d*.226,b);layers=[(-h/2,b),(-h/2+b,0),(h/2-b,0),(h/2,b)] if b else [(-h/2,0),(h/2,0)]
    if b and w>.4 and d>.289:
        layers.insert(0,(-h/2,b+.003));layers.append((h/2,b+.003))
    def transform(u,v,t):
        a=warp(u,v,t)if warp else (u,v,t)
        return (x+a[0],y+a[1],z+a[2])
    return skin(tag,mat,[[transform(u,v,t)for u,t in perimeter(w-2*tap,d-2*tap,max(.00041,r-tap),n)]for v,tap in layers],loft=loft,flat=not n)
def pipe(tag,mat,points,r,n=8):
    p=[V(v)for v in points];a=None;series=[]
    for i,v in enumerate(p):
        t=(p[min(len(p)-1,i+1)]-p[max(0,i-1)]).normalized()
        if a is None:a=V((1,0,0))if abs(t.x)<.91 else V((0,0,1))
        a=(a-t*t.dot(a)).normalized();b=a.cross(t);r0=r if isinstance(r,(int,float))else r[i];rx,ry=r0 if isinstance(r0,tuple)else (r0,r0)
        series.append([v+a*rx*cos(k*2*pi/n)+b*ry*sin(k*2*pi/n)for k in range(n)])
    return skin(tag,mat,series)
def rod(tag,mat,x,y,z,r,d,axis=1,n=9):
    u=[x,y,z];u[axis]+=d;return pipe(tag,mat,[(x,y,z),u],r,n)
def chair(low=False,visitor=False):
    start('Brief' if visitor else 'SeatLR' if low else 'Task',-1.4 if low else 1.37 if visitor else 0,1.0)
    n=1 if low or visitor else 3
    if visitor:
        for s in [-1,1]:
            pipe('Loop leg','Teak',[(s*.201,.416,-.187),(s*.245,.06,-.212),(s*.254,.022,-.162),(s*.254,.022,.141),(s*.244,.06,.201),(s*.218,.416,.165)],.021,6)
    else:
        for k in range(5):
            t=k*pi*.4+.14
            def p(r,h,o=0):return (r*sin(t)+o*cos(t),h,r*cos(t)-o*sin(t))
            pipe('Cast spoke','Blue',[p(.013,.164),p(.082,.148),p(.259,.088)],[(.026,.022),(.022,.019),(.016,.014)],6)
            pipe('Fork','Steel',[p(.251,.094),p(.261,.034)],.012,6)
            for s in ([0]if low else [-1,1]):
                w=.027 if low else .012
                pipe('Tyre','Seal',[p(.266,.03,s*.015-w),p(.266,.03,s*.015+w)],.03,8)
                if not low:pipe('Hub','Bronze',[p(.266,.03,s*.026),p(.266,.03,s*.031)],.013,6)
        pipe('Cylinder','Ink',[(0,.083,0),(0,.146,0),(0,.242,0)],[.036,.049,.033],10)
        rod('Piston','Steel',0,.229,0,.023,.138)
        cut('Mechanism','Ink',0,.353,0,.323,.067,.291,.033,.008)
        if not low:pipe('Release','Soft',[(.13,.345,-.017),(.216,.319,-.091),(.241,.318,-.094)],.012)
    w=.516 if not visitor else .463;d=.491 if not visitor else .452
    line=perimeter(w,d,.109,n)
    def ring(k,h):
        return [(x*k,h+.021*(x/.26)**2-.022*math.exp(-((z-.032)/.163)**2-(x/.138)**2)-.14*max(0,-z-.144),z*k-.009)for x,z in line]
    skin('Seat pan','Blue' if not visitor else 'Teak',[ring(.75,.373),ring(.979,.391),ring(1,.414)])
    skin('Rolled seat','Surf' if not visitor else 'Dune',[ring(.937,.398),ring(1,.433),ring(.963,.484),ring(.612,.496),ring(.16,.496)],loft=not low)
    if not low:skin('Piping','Roll',[ring(.994,.432),ring(1.008,.438),ring(.996,.445)],cap=False)
    def spine(s,t,r=0):
        a=.205 if visitor else .185+.074*sin(t*pi*.675)
        return (s*(a-.025*s**8*abs(t-.5)*2),.535+t*(.329 if visitor else .599)-s**6*(t*.062-.019),.217+.071*t-.091*s*s-.043*math.exp(-((t-.31)/.226)**2)+r)
    N=8 if n==1 else 14
    rows=[]
    for t in ([0,.223,.51,.887,1]if n==1 else [0,.042,.19,.303,.48,.72,.87,.957,1]):
        row=[]
        for i in range(2*N+2):
            s=i*2/N-1 if i<=N else (2*N+1-i)*2/N-1
            row.append(spine(s,t,(-1 if i<=N else 1)*(.009+.018*sin(t*pi)*max(0,1-s**6))))
        rows.append(row)
    skin('Suspension','Tide' if not visitor else 'Dune',rows,loft=not low)
    for s in [-1,1]:
        pipe('Bridge','Teak' if visitor else 'Blue',[(s*.073,.366,.028),(s*.151,.395,.208),spine(.687*s,.153,.016),spine(.815*s,.567,.022)],.019,7)
        pipe('Shell rail','Teak' if visitor else 'Steel',[spine(.983*s,k/5)for k in range(6)],.01,6)
        if not visitor:
            pipe('Arm cantilever','Ink',[(s*.145,.374,.024),(s*.246,.374,.108),(s*.273,.438,.124),(s*.272,.648,.064)],.018,6)
            cut('Palm','Soft',s*.271,.658,-.003,.077,.053,.263,.038,.013,n,loft=not low)
    if not low:
        pipe('Back welt','Roll',[spine(k/6,.985,.009)for k in range(-6,7)],.005,5)
        pipe('Lumbar strap','Teak' if visitor else 'Steel',[spine(k/6,.367,.033)for k in range(-5,6)],.012,6)
        for s in [-1,1]:
            u,h,v=spine(s*.79,.521,.028);rod('Socket','Bronze',u,h,v-.021,.019,.044,2)
def desk(low=False):
    start('DeskLR'if low else 'Desk',0 if not low else -1.63,0)
    n=1 if low else 3
    cut('Top','Wood',0,.728,0,1.58,.056,.817,.052,.009,n)
    cut('Shadow edge','Teak',0,.694,0,1.533,.016,.774,.041,.005)
    for s in [-1,1]:
        x=s*.649
        cut('Foot','Blue',x,.024,0,.086,.048,.715,.036,.006)
        cut('Leg','Blue',x,.219,0,.055,.363,.129,.022,.003)
        cut('Upper leg','Steel',x,.541,0,.041,.294,.107,.018,.002)
    cut('Cable tray','Ink',0,.586,-.257,1.221,.073,.168,.014,.004)
    cut('Mat','Tide',-.032,.759,.18,.894,.006,.389,.031,.001,n)
    cut('Frame','Ink',0,1.152,-.13,.715,.423,.044,.021,.004,n)
    cut('Rear cover','Blue',0,1.153,-.162,.426,.257,.036,.034,.005,n)
    cut('Trunnion','Steel',0,1.123,-.193,.088,.119,.063,.018,.005)
    cut('Stand','Steel',0,.952,-.217,.052,.369,.044,.009,.004)
    cut('Base','Ink',0,.767,-.199,.287,.022,.199,.025,.004,n)
    cut('Keyboard','Steel',-.068,.772,.193,.404,.02,.129,.012,.004,n)
    if low:cut('Key bed','Lime',-.068,.786,.193,.387,.009,.117,.006,.001)
    else:
        for i in range(5):
            for j in range(14):
                if i==4 and 3<j<10:continue
                wide=i==4 and j==3
                cut('Cap','Clay' if i+j==0 else 'Paper',-.068+(j-6.5+(3 if wide else 0))*.027,.786,.193+(i-2)*.024,.186 if wide else .024,.009,.022,0,0,0)
    cut('Mouse','Lime',.292,.783,.19,.069,.041,.124,.033,.014,n,loft=not low)
    rod('Wheel','Ink',.287,.801,.171,.009,.011,0)
    rod('Eyelet','Ink',.121,.755,-.323,.039,.006)
    pipe('Loom','Soft',[(0,1.071,-.184),(.033,.971,-.253),(.035,.816,-.25),(.12,.806,-.325),(.121,.756,-.323)],.006,6)
    pipe('Loom','Soft',[(.121,.701,-.322),(.134,.612,-.323),(.397,.601,-.297)],.007,6)
    if not low:
        cut('Felt divider','Surf',0,.844,-.393,1.513,.368,.029,.014,.007,n)
        for s in [-1,1]:cut('Clamp','Bronze',s*.482,.746,-.389,.041,.116,.068,.009,.002)
        for k in range(3):cut('Folio',['Teak','Lime','Green'][k],-.583,.769+.028*k,-.113,.268,.028,.331,.009,.004)
        rod('Cup','Lime',.597,.756,-.137,.074,.155,n=14)
        for j in range(4):pipe('Pencil',['Teak','Steel','Bronze','Clay'][j],[(.554+.025*j,.819,-.137),(.531+.041*j,1.023-.016*j,-.129)],.007,6)
def plotter():
    start('Plotter',2.2,0)
    for s in [-1,1]:
        x=s*.537
        cut('Sled','Ink',x,.033,0,.092,.066,.612,.032,.004)
        cut('Upright','Blue',x,.392,0,.094,.686,.134,.018,.004)
        cut('Carriage','Lime',x,.929,-.015,.248,.456,.568,.061,.029,3)
        pipe('Paper collector','Steel',[(x,.711,.059),(x,.582,.227),(x,.486,.259),(x,.466,.186)],.012)
    cut('Enclosure','Ink',0,.864,-.013,1.093,.224,.503,.052,.012)
    cut('Lid','Steel',0,1.092,-.082,1.078,.129,.377,.048,.018,2)
    rod('Feed','Soft',-.526,1.006,.183,.063,1.059,0,16)
    rod('Beam','Blue',-.548,.187,0,.063,1.096,0)
    rod('Rod','Steel',-.549,.482,.247,.019,1.098,0)
    cut('Menu','Glass',.55,.988,.274,.149,.074,.022,.008)
    for j in range(4):cut('Key','Glow' if j==3 else 'Ink',.501+j*.031,.924,.276,.023,.027,.017,.003)
    def p(x,t):return (x,1.031-.521*t+.014*sin(4.32*t),.189+.159*sin(t*pi*.826))
    skin('Vellum','Paper',[[p(-.376,j/14),p(.376,j/14)]for j in range(15)],False,False)
    for j in range(7):
        x=(j-3)*.085
        pipe('Ink line','Blue',[(u,v,z+.003)for u,v,z in [p(x,t/14)for t in range(2,13)]],.0019,4)
        a,b=p(-.291,(j+3)/14),p(.289,(j+3)/14)
        pipe('Grid','Green',[(u,v,z+.003)for u,v,z in [a,b]],.0015,4)
def microphone():
    start('Mic',2.19,-1)
    cut('Shock pad','Ink',0,.016,0,.315,.032,.247,.043,.006,3)
    rod('Swivel','Steel',0,.032,0,.025,.146)
    pipe('Yoke','Blue',[(-.096,.273,0),(-.096,.181,0),(-.076,.159,0),(.076,.159,0),(.096,.181,0),(.096,.273,0)],.01,7)
    rod('Axle','Bronze',-.113,.274,0,.018,.226,0,10)
    pipe('Housing','Ink',[(0,.191,0),(0,.203,0),(0,.299,0),(0,.318,0)],[.044,.065,.066,.061],16)
    pipe('Grille','Steel',[(0,.317,0),(0,.399,0),(0,.43,0),(0,.442,0)],[.062,.061,.046,.029],16)
    for j in range(6):rod('Ring','Blue',0,.321+j*.015,0,.064,.004,n=14)
    cut('Tally','Signal',0,.223,.067,.012,.027,.005,.003,.001)
    pipe('Cable','Soft',[(0,.204,-.06),(.041,.135,-.075),(.051,.051,-.092),(0,.023,-.099)],.006,6)
def scope():
    start('Scope',2.84,-1)
    cut('Casting','Lime',0,.036,0,.389,.072,.471,.083,.017,3)
    cut('Fill','Ink',0,.074,.063,.29,.021,.252,.014,.004)
    rod('Mirror','Glass',0,.095,.077,.067,.013,n=14)
    pipe('Arm','Lime',[(0,.042,-.128),(0,.14,-.147),(0,.26,-.156),(0,.409,-.121),(0,.498,-.074),(0,.512,.062)],[.074,.065,.063,.068,.069,.062],10)
    cut('Stage','Seal',0,.217,.044,.346,.022,.238,.024,.006)
    cut('Slide','Glass',0,.231,.05,.193,.006,.084,.003,.001)
    for s in [-1,1]:
        cut('Clip','Steel',s*.071,.236,.019,.014,.007,.128,.004,.001)
        rod('Knob','Blue',s*.067,.333,-.151,.043,.064*s,0,11)
        rod('Thumb','Bronze',s*.129,.333,-.151,.021,.017*s,0,10)
    rod('Head','Blue',0,.409,.054,.076,.109,n=14)
    for j in range(3):
        a=j*2*pi/3
        pipe('Objective','Steel',[(.038*cos(a),.42,.062+.038*sin(a)),(.061*cos(a),.322-j*.017,.062+.061*sin(a))],.02)
    for s in [-1,1]:
        pipe('Prism','Ink',[(0,.514,.055),(s*.05,.601,.071),(s*.05,.65,.112)],.033,10)
        pipe('Eyepiece','Soft',[(s*.05,.635,.1),(s*.05,.681,.143)],.037,11)
    rod('Switch','Glow',.159,.071,-.12,.011,.006)
def press():
    start('Press',1.32,-1.28)
    cut('Block','Green',0,.044,0,.826,.088,.548,.066,.019,3)
    for s in [-1,1]:
        cut('Cheek','Blue',.307*s,.244,0,.067,.424,.276,.029,.011)
        cut('Heel','Ink',.308*s,.082,0,.114,.058,.373,.051,.007)
    rod('Top roller','Teak',-.312,.376,0,.059,.624,0,16)
    rod('Pressure roller','Steel',-.312,.241,0,.076,.624,0,16)
    rod('Axle','Bronze',-.414,.24,0,.023,.833,0)
    cut('Bed','Steel',0,.15,.003,.528,.028,.692,.019,.003)
    cut('Proof','Chalk',0,.166,.148,.434,.004,.342,.004,.001)
    for n in range(4):cut('Swatch',['Ink','Clay','Green','Signal'][n],-.146+n*.095,.169,.203,.084,.002,.116,0,0,0)
    rod('Handle','Ink',.394,.303,0,.023,.293,1)
    rod('Handle cap','Teak',.393,.592,0,.042,.103,0)
    rod('Hub','Blue',.39,.242,0,.072,.036,0)
for a in [(0,0),(1,0),(0,1)]:chair(*a)
desk();desk(True);plotter();scope();microphone();press()
scene['Readme']='Office 104. Y-up game metres. Desk faces +Z, chairs face -Z. Edit under the anchor empties. SeatLR and DeskLR are the light profiles. Export with export104.py.'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Office104.blend'),compress=True)
exec((root/'export104.py').read_text())
