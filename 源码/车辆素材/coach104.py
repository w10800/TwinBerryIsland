"""琥珀 04 | Blender 4.5 Python. Rebuild the mesh library alongside this file.
Use --save for a local, optional editable .blend. Coordinates in the shop are
x left, y height, z front. Blender uses (x, -z, y), metres. No texture files.
"""
import sys, os, bpy, bmesh, base64, struct, json, math
from pathlib import Path
from mathutils import Vector
from math import cos,sin,pi
here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.threads_mode='FIXED'
bpy.context.scene.render.threads=1
groups={}; mats={}; batch='Body'; mesh=[]
cream='fcf3d7'; saffron='ffb323'; amber='ef8124'; dark='162e3a'; seal='142128'
pine='12636a'; foam='83dfca'; brass='d7a046'; alloy='abbaae'; red='c53832'
slate='344557'; pane='89bfcc'; warm='fff9cf'; fabric='266068'; leather='b45e45'
def game(p):
    # Raised roof clear of braids and sun hats, seat and wheel sockets fixed.
    h=p[1]
    if batch!='Wheel' and h>1.57:h+=.137*min(1,(h-1.57)/.135)
    return (p[0],-p[2],h)
def emit(name,col,points,faces,bev=0,smooth=False):
    if batch not in groups:
        obj=bpy.data.collections.new(batch);bpy.context.scene.collection.children.link(obj);groups[batch]=[]
        obj['assembly']='Bay cab 104'
    if col not in mats:
        m=bpy.data.materials.new(col);m.diffuse_color=tuple((int(col[j:j+2],16)/255)**2.2 for j in (0,2,4))+((.23 if col==pane else 1),)
        m.roughness=.23 if col in (pane,saffron,cream,alloy) else .56
        m.metallic=.72 if col==alloy else .13
        mats[col]=m
    g=bpy.data.meshes.new(name)
    g.from_pydata([game(p) for p in points],[],faces);g.update()
    bm=bmesh.new();bm.from_mesh(g)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bev:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bev,segments=2,affect='EDGES',profile=.6,clamp_overlap=True)
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bm.normal_update()
    if bm.calc_volume(signed=True)<0:
        bmesh.ops.reverse_faces(bm,faces=list(bm.faces));bm.normal_update()
    if any(not e.is_manifold for e in bm.edges):raise RuntimeError('non-manifold '+name)
    uv=bm.loops.layers.uv.new()
    for f in bm.faces:
        if f.calc_area()<1.e-10:raise RuntimeError('degenerate '+name)
        f.smooth=smooth
        n=f.normal; k=max(range(3),key=lambda i:abs(n[i]))
        for loop in f.loops:
            p=loop.vert.co
            loop[uv].uv=(.5+p[(k+1)%3]/6,.5+p[(k+2)%3]/6)
    bm.to_mesh(g);bm.free();g.update()
    o=bpy.data.objects.new(name,g);bpy.data.collections[batch].objects.link(o)
    g.materials.append(mats[col]);groups[batch].append((o,col))
    return o
def loft(name,col,rows,bevel=0,smooth=False):
    n=len(rows[0]);faces=[list(range(n-1,-1,-1))]
    for j in range(len(rows)-1):
        for i in range(n):
            p=j*n+i;q=j*n+(i+1)%n
            faces.append([p,q,q+n,p+n])
    faces.append([len(rows)*n-n+i for i in range(n)])
    return emit(name,col,sum(rows,[]),faces,bevel,smooth)
def block(name,col,x,y,z,w,h,d,b=0,lean=0):
    loft(name,col,[[(x+i*w*.5,y+j*h*.5,z+k*d*.5+lean*j*.5) for i,k in [(-1,-1),(1,-1),(1,1),(-1,1)]] for j in [-1,1]],b)
def rod(name,col,a,b,r,n=7,taper=1):
    d=(Vector(b)-Vector(a)).normalized();u=d.orthogonal().normalized();v=d.cross(u)
    loft(name,col,[[tuple(Vector(q)+r*k*(u*cos(i*2*pi/n)+v*sin(i*2*pi/n))) for i in range(n)] for q,k in [(a,1),(b,taper)]],smooth=True)
def shell(name,col,seq,n=4):
    out=[]
    for y,w,tail,nose,rad in seq:
        row=[]
        for k,(X,Z) in enumerate([(w-rad,nose-rad),(-w+rad,nose-rad),(-w+rad,tail+rad),(w-rad,tail+rad)]):
            for i in range(n+1):
                a=pi*.5*(k+i/n)
                row.append((X+rad*cos(a),y,Z+rad*sin(a)))
        out.append(row)
    loft(name,col,out,smooth=True)
def glass(x,y,z,w,h,d,shear=0):
    block('laminated',pane,x,y,z,w,h,d,0,shear)
def wing(name,col,sign,points,x0=.845,x1=.895,bev=0):
    loft(name,col,[[(sign*x,y,z) for z,y in points] for x in (x0,x1)],bev)
def seat(x,z,back=False):
    block('slide base',seal,x,.413,z,.388,.282,.388,.027)
    block('seat pan',fabric,x,.607,z+.057,.572,.146,.496,.05)
    block('inset',leather if back else pine,x,.68,z+.052,.415,.018,.371,.007)
    block('shell',fabric,x,.96,z-.216,.555,.714,.139,.046,-.083)
    block('stitched centre',leather if back else pine,x,.99,z-.142,.411,.582,.035,.014,-.065)
    for s in (-1,1):
        rod('headrest stay',alloy,(x+s*.081,1.228,z-.247),(x+s*.081,1.395,z-.268),.011)
        rod('piping',brass,(x+s*.207,.718,z-.119),(x+s*.207,1.261,z-.188),.006,5)
    block('pad',fabric,x,1.462,z-.281,.332,.203,.139,.055,-.024)
    block('belt latch',red,x-math.copysign(.29,x),.689,z,.046,.086,.058,.013)
for far in (False,True):
    batch='Far' if far else 'Body'
    n=1 if far else 5
    # Fixed lower frame with a continuous depressed threshold. Split the
    # waist into two end pieces so there is no opaque core behind the door.
    shell('safety cell',seal,[(.167,.744,-2.09,2.061,.285),(.235,.862,-2.146,2.135,.26),(.291,.861,-2.151,2.141,.273)],n)
    shell('pearl nose',saffron,[(.279,.829,1.131,2.055,.172),(.391,.892,1.131,2.194,.248),(.635,.904,1.131,2.209,.258),(.861,.88,1.131,2.008,.279),(.941,.862,1.131,1.811,.214)],n)
    shell('tailgate',saffron,[(.268,.855,-2.082,-1.011,.147),(.409,.899,-2.171,-1.011,.233),(.779,.9,-2.162,-1.011,.225),(.942,.864,-2.12,-1.011,.202)],n)
    for k in (-1,1):
        block('front door shell',saffron,k*.852,.602,.888,.094,.667,1.226,0 if far else .029)
        block('rear jamb',saffron,k*.85,.604,-1.035,.097,.677,.338)
        if far:continue
        block('door pad',slate,k*.795,.649,.836,.037,.547,1.044,.017)
        block('door pocket',fabric,k*.761,.536,.74,.052,.189,.695,.024)
        block('armrest',leather,k*.751,.791,.785,.061,.091,.557,.027)
        block('seat-back map pocket',leather,k*.411,.952,.264,.449,.221,.051,.021,-.023)
        block('contrast edge',brass,k*.411,1.054,.227,.424,.016,.021)
        for j in range(4):
            block('seam',alloy,k*.411+(j-1.5)*.074,.946,.228,.005,.169,.007,0,-.02)
        rod('belt',seal,(k*.683,.661,.419),(k*.683,1.398,.326),.016)
        rod('return',dark,(k*.683,1.398,.326),(k*.728,1.546,.301),.022)
        block('door shut',dark,k*.901,.613,.307,.013,.616,.014)
    block('deck',slate,0,.273,-.093,1.73,.065,3.348)
    for s in (-1,1):
        if not far and s<0:continue
        block('flank',saffron,s*.855,.603,-.298,.081,.659,1.493)
    shell('cap',cream,[(1.714,.817,-2.027,1.303,.21),(1.77,.829,-2.026,1.284,.246),(1.863,.802,-1.938,1.233,.318),(1.899,.686,-1.821,1.097,.343)],n)
    shell('roof sign',dark,[(1.897,.316,.27,.532,.045),(1.984,.287,.281,.521,.052)],n)
    if far:
        shell('blue green tint','35535e',[(.923,.869,-2.116,1.839,.206),(1.751,.813,-2.013,1.294,.223)],1)
        for k in (-1,1):
            for z in (-1.361,1.361):rod('tire',seal,(k*.721,.323,z),(k*.915,.323,z),.323,9)
            block('glow',warm,0,1.943,.406+k*.13,.453,.062,.009)
        continue
    for s in (-1,1):
        block('belt rail',dark,s*.846,.943,.915,.071,.078,1.316,.018)
        for z,d in [(-1.417,.991),(.922,1.245)]:
            block('sill',pine,s*.893,.772,z,.021,.078,d)
            block('coach line',cream,s*.894,.701,z,.019,.026,d)
        block('B post',dark,s*.815,1.317,.291,.085,.842,.086,.012)
        block('C post',dark,s*.824,1.31,-.91,.083,.816,.066,.009)
        block('D post',cream,s*.791,1.324,-1.931,.134,.824,.149,.028,.071)
        block('A post',cream,s*.765,1.328,1.511,.118,.961,.12,.023,-.553)
        rod('gutter',dark,(s*.826,1.715,-1.937),(s*.826,1.715,1.225),.026)
        rod('drain',alloy,(s*.807,1.751,-1.908),(s*.807,1.751,1.23),.013)
        block('rocker',dark,s*.857,.247,-.012,.086,.111,1.932,.021)
        rod('mirror stay',seal,(s*.813,.955,1.387),(s*.936,1.074,1.287),.025)
        block('mirror',dark,s*.928,1.105,1.28,.152,.13,.139,.038)
        block('mirror foil',pane,s*.929,1.106,1.21,.124,.088,.008)
        block('pull',dark,s*.894,.839,.489,.031,.049,.146,.01)
        # Lamp buckets stay on the rolled outer skins.
        block('fender flare',pine,s*.564,.916,1.869,.467,.026,.055,.012)
        rod('upper strip',alloy,(s*.024,.818,2.041),(s*.642,.818,2.041),.014)
        for i in range(8):
            block('check',cream if i%2 else dark,s*.903,.673+i%2*.064,.417+.072*i,.019,.057,.069)
        block('front mask',seal,s*.524,.674,2.158,.475,.209,.092,.044,-.053)
        block('low beam',warm,s*.524,.683,2.201,.351,.064,.022,.01,-.014)
        block('tail lens',red,s*.571,.706,-2.162,.407,.219,.061,.024)
        block('blade',red,s*.722,1.193,-2.068,.082,.569,.056,.018,.076)
        rod('wiper',seal,(s*.611,.959,1.821),(s*.084,1.022,1.775),.011)
        for z in [-1.361,1.361]:
            # Concentric trim rings are extruded annular sectors.
            rows=[]
            for i in range(17):
                a=pi*(-.051+1.102*i/16)
                rows.append([(s*x,.323+r*sin(a),z+r*cos(a)) for x,r in [(.891,.325),(.891,.382),(.916,.382),(.916,.325)]])
            loft('arch rim',dark,rows,smooth=True)
            rod('wheelhouse',seal,(s*.875,.323,z),(s*.91,.323,z),.334,20)
        if s>0:
            block('pinstripe',pine,.904,.772,-.313,.02,.077,1.245)
            block('trim',cream,.905,.701,-.313,.02,.026,1.245)
        for z in (-1.739,-1.62,-1.501):
            block('vent',dark,s*.891,.844,z,.013,.069,.048,0,-.033)
    block('lower grille',seal,0,.425,2.177,1.318,.166,.065,.022)
    for i in range(3):block('inlet rib',slate,0,.386+i*.036,2.211,1.171,.012,.011)
    block('badge',pine,0,.683,2.186,.389,.176,.052,.024)
    for i in (-1,1):
        rod('berry',cream,(i*.041,.677,2.208),(i*.041,.677,2.222),.039,10)
        rod('leaf',foam,(0,.707,2.218),(i*.045,.741,2.218),.012,7)
    block('rub strip',dark,0,.377,-2.151,1.461,.137,.061,.026)
    block('plate',cream,0,.604,-2.177,.401,.139,.022,.008)
    for i in range(6):
        block('stamp',slate,-.127+i*.05,.606,-2.184,.024,.059 if i%2 else .077,.011)
    for k in (-1,1):
        for i in range(11):block('taxi blocks',warm if i%2 else amber,(i-5)*.044,1.943,.404+k*.13,.041,.064,.008)
    for x in (-.411,.411):
        seat(x,-.653,True);seat(x,.558)
    block('carpet',pine,0,.311,-.158,1.582,.015,2.94)
    block('rear shelf',slate,0,.949,-1.525,1.625,.049,.954,.018)
    block('parcel cover',fabric,0,.988,-1.611,1.418,.048,.589,.023)
    block('waist rail',pine,0,.834,-2.137,1.492,.073,.046,.018)
    block('tail latch',seal,0,.777,-2.161,.248,.038,.041,.011)
    rod('tail wiper',seal,(.04,1.012,-2.122),(.42,1.078,-2.119),.013)
    block('brake',red,0,1.682,-2.034,.729,.037,.039,.013)
    for s in (-1,1):block('rear seam',dark,s*.777,.648,-2.117,.015,.614,.033)
    block('dashboard',dark,0,.933,1.406,1.667,.232,.583,.065)
    block('walnut band',leather,0,.92,1.109,1.53,.066,.027)
    block('display',seal,-.024,1.112,1.178,.342,.177,.036,.016,.026)
    rod('central dial',dark,(.412,1.121,1.231),(.412,1.128,1.121),.109,16)
    rod('dial backlight',foam,(.412,1.128,1.118),(.412,1.128,1.11),.084,16)
    rod('needle',amber,(.412,1.128,1.105),(.461,1.175,1.105),.006,5)
    block('map inset','387583',-.024,1.112,1.156,.308,.148,.014,0,.026)
    for j,w in enumerate([.12,.199,.152]):block('map',cream,-.041,1.086+j*.027,1.134,w,.01,.012)
    rod('column',dark,(.411,.911,1.219),(.411,1.082,.957),.039,12)
    for k in [-1,1]:
        # A continuous grab rail stays over the fixed glazing. At the
        # sliding entrance only two jamb-mounted handholds project into
        # the cab. The middle 752 mm is clear for the passenger's head.
        if k>0:
            rod('grab rail',brass,(.704,1.662,-.862),(.704,1.662,.206),.016)
            for z in [-.831,.178]:rod('stud',alloy,(.704,1.662,z),(.793,1.751,z),.017)
        else:
            for a,b in [(-.862,-.704),(.048,.206)]:
                rod('jamb grip',brass,(-.704,1.674,a),(-.704,1.674,b),.014,12)
                for z in (a+.008,b-.008):
                    rod('grip shoe',alloy,(-.704,1.674,z),(-.779,1.738,z),.012,8)
                    block('grip flange',dark,-.772,1.722,z,.057,.021,.05,.006)
        block('reading lamp',warm,k*.381,1.711,-.336,.063,.018,.351,.006)
    batch='Glass'
    glass(0,1.329,1.564,1.486,.809,.014,-.512)
    glass(0,1.331,-2.061,1.511,.808,.013,.101)
    for s in [-1,1]:
        wing('quarter pane',pane,s,[(-1.918,.936),(-.912,.936),(-.912,1.721),(-1.866,1.721)],.815,.826)
        wing('front pane',pane,s,[(.303,.938),(1.748,.938),(1.237,1.721),(.303,1.721)],.801,.813)
    glass(.815,1.324,-.318,.012,.789,1.141)
    batch='Slider'
    block('sliding leaf',saffron,-.856,.611,-.311,.089,.658,1.151,.029)
    block('door card',slate,-.803,.62,-.311,.026,.579,1.057,.011)
    block('pull',seal,-.906,.851,.102,.035,.049,.177,.014)
    block('pinstripe',pine,-.905,.771,-.311,.017,.078,1.133)
    block('trim',cream,-.905,.701,-.311,.018,.026,1.133)
    for k in [-1,1]:
        block('slider rail',seal,-.852,1.31,-.311+k*.547,.036,.807,.051,.012)
        block('stile',seal,-.854,1.315+k*.371,-.311,.042,.061,1.127,.011)
    batch='SliderGlass'
    glass(-.85,1.314,-.311,.013,.718,1.079)
# Single shared spinning detail, scaled to tyre radius at runtime.
batch='Wheel'
rod('rubber',seal,(-.343,0,0),(.343,0,0),1,28)
for s in [-1,1]:
    rod('alloy',alloy,(s*.341,0,0),(s*.369,0,0),.72,22)
    rod('recess',slate,(s*.367,0,0),(s*.378,0,0),.631,22)
    rod('hub',alloy,(s*.377,0,0),(s*.405,0,0),.176,12)
    for i in range(5):
        a=i*2*pi/5
        rod('spoke',alloy,(s*.389,.129*cos(a),.129*sin(a)),(s*.38,.648*cos(a+.136),.648*sin(a+.136)),.076,5,.78)
# One indexed corner stream per draw group. Blender's split normals and
# projection UVs are preserved, coordinates are quantized to 0.125 mm.
def pack(objs):
    idx={};buf=bytearray();faces=[];mn=1e6
    for ob,c in objs:
        m=ob.data
        rgb=bytes.fromhex(c)
        for f in m.polygons:
            mn=min(mn,f.area)
            for i in f.loop_indices:
                loop=m.loops[i]; x,y,z=m.vertices[loop.vertex_index].co
                a,b,d=m.corner_normals[i].vector;u,v=m.uv_layers.active.data[i].uv
                pt=struct.pack('<hhhbbb3sHH',round(8000*x),round(8000*z),round(-8000*y),
                    round(127*a),round(127*d),round(-127*b),rgb,round(u*65535),round(v*65535))
                if pt not in idx:idx[pt]=len(idx);buf.extend(pt)
                faces.append(idx[pt])
    buf.extend(struct.pack('<%sH'%len(faces),*faces))
    print(len(idx),'verts',len(faces)//3,'tris','min area',round(mn,10))
    return [len(idx),base64.b64encode(buf).decode()]
data={}
for key,objects in groups.items():
    print(key,end=' ');data[key]=pack(objects)
js="""// 琥珀 04 · generated by coach104.py | x left, +Z forward, metres.
const Coach104=(()=>{
 const data="""+json.dumps(data,separators=(',',':'))+""";
 function geometry(key){
    const [n,b64]=data[key],s=atob(b64),g=new T.BufferGeometry();
    const bytes=Uint8Array.from(s,c=>c.charCodeAt(0)),a=new DataView(bytes.buffer);
    const p=[],normal=[],col=[],uv=[],c=new T.Color();
    for(let i=0;i<16*n;i+=16){
       for(let j=0;j<3;j++){
          p.push(a.getInt16(i+2*j,true)/8000);normal.push(a.getInt8(i+6+j)/127)
       }
       c.setRGB(bytes[i+9]/255,bytes[i+10]/255,bytes[i+11]/255,T.SRGBColorSpace);
       col.push(c.r,c.g,c.b);uv.push(a.getUint16(i+12,true)/65535,a.getUint16(i+14,true)/65535)
    }
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,n*16),1));
    for(const [k,v,w] of [['position',p,3],['normal',normal,3],['color',col,3],['uv',uv,2]])
       g.setAttribute(k,new T.Float32BufferAttribute(v,w));
    g.computeBoundingSphere();return g
 }
 return {geometry}
})();
"""
(here/'coach104.js').write_text(js)
if '--save' in sys.argv:
    bpy.ops.wm.save_as_mainfile(filepath=str(here/'coach104.blend'),compress=True)
