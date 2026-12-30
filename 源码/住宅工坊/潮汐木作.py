"""潮汐木作 • Blender 4.5 / bpy. All template dimensions in metres, furniture faces +Z in game.
Run with no options to regenerate ../homeCraft104.js. --blend X.blend also retains the authoring scene.
"""
from pathlib import Path
import argparse,base64,math,json,os,struct,sys
from math import sin,cos,tau,pi,sqrt,exp
import bpy
from mathutils import Vector
args=argparse.ArgumentParser()
args.add_argument('--out',type=Path,default=Path(__file__).resolve().parent.parent/'homeCraft104.js')
args.add_argument('--blend',type=Path)
opts=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.threads_mode='FIXED'
scene.render.threads=1
# broadloom, lathed oak, metal, ceramic, unglazed porcelain, luminous opal
palette=[
 ('烟熏橡木','744B34',1,.54),('暖灰圈绒','EFE1C7',2,.91),('染麻','508B80',2,.86),
 ('姜黄棉绒','DA9154',2,.82),('云白斜纹','FFF6E5',2,.85),('蜂蜜榉木','C28A59',1,.48),
 ('雾金','CFAB6F',3,.34),('黛色釉','314449',4,.26),('温白瓷','F9F6E9',4,.21),
 ('铜绿编线','355856',2,.74),('乳白玻璃','FFE4A5',5,.47),('水蓝釉','95B6BA',4,.18)]
def linear(c):
    v=c/255
    return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
materials=[]
for label,col,k,r in palette:
    m=bpy.data.materials.new(label)
    m.diffuse_color=(*[linear(x) for x in bytes.fromhex(col)],1)
    m.metallic=.72 if k==3 else .02
    m.roughness=r
    m['slot']=len(materials)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Metallic'].default_value=m.metallic
    p.inputs['Roughness'].default_value=r
    materials.append(m)
def world(p):return p[0],-p[2],p[1]
def game(p):return p.x,p.z,-p.y
def signed(v,e):return math.copysign(abs(v)**e,v)
def part(name,rows,mat,reverse=False,cap=True):
    # Closed sections. Keep a true UV seam at the underside and independent cap projections.
    n=len(rows[0]);h=len(rows)
    pts=[world(p) for row in rows for p in row]
    lengths=[0]
    for i in range(1,h):
        lengths.append(lengths[-1]+sum((Vector(a)-Vector(b)).length for a,b in zip(rows[i],rows[i-1]))/n)
    faces=[];uv=[]
    def face(ix,coords):
        faces.append(ix[::-1] if reverse else ix)
        uv.append(coords[::-1] if reverse else coords)
    for j in range(1,h):
        a=lengths[j-1]/lengths[-1];b=lengths[j]/lengths[-1]
        for i in range(n):
            l=j*n+i;r=j*n+(i+1)%n;u=i/n;v=(i+1)/n
            face([l-n,l,r,r-n],[(u,a),(u,b),(v,b),(v,a)])
    for j in ((0,h-1) if cap else ()):
        seq=list(range(n)) if not j else list(reversed(range(n)))
        ring=[(.5+.499*cos(tau*i/n),.5+.499*sin(tau*i/n)) for i in seq]
        mid=len(pts)
        pts.append(tuple(sum(p[k] for p in pts[n*j:n*(j+1)])/n for k in range(3)))
        for i in range(n):
            face([mid,j*n+seq[i-1],j*n+seq[i]],[(.5,.5),ring[i-1],ring[i]])
    g=bpy.data.meshes.new(name)
    g.from_pydata(pts,[],faces)
    if g.validate():raise RuntimeError(name)
    g.update()
    obj=bpy.data.objects.new(name,g)
    group.objects.link(obj)
    obj.parent=root
    g.materials.append(materials[mat])
    layer=g.uv_layers.new(name='经纬')
    for f,coords in zip(g.polygons,uv):
        f.use_smooth=not cap or f.index<len(faces)-2*n
        for i,t in zip(f.loop_indices,coords):layer.data[i].uv=t
    return obj
def profile(name,mat,x,y,z,section,power=1,N=None,warp=None):
    n=N or (32 if hi else 16)
    rings=[]
    for j,(a,h,b) in enumerate(section):
        row=[]
        for i in range(n):
            t=tau*i/n;u=signed(cos(t),power);v=signed(sin(t),power)
            p=(x+a*u,y+h,z+b*v)
            row.append(warp(*p,u,v,j) if warp else p)
        rings.append(row)
    return part(name,rings,mat,cap=name!="缓降座圈")
def turned(name,mat,x,z,seq,depth=1,n=None):
    return profile(name,mat,x,0,z,[(r,y,r*depth) for r,y in seq],1,n)
def sweep(name,mat,path,radius):
    path=list(map(Vector,path));n=8 if hi else 5
    u=Vector((0,0,1)) if name in ("靛青床旗","织边") else Vector((1,0,0));rows=[]
    for i,p in enumerate(path):
        w=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
        if abs(w.dot(u))>.98:u=Vector((0,0,1))
        u=(u-w*u.dot(w)).normalized();v=w.cross(u)
        a,b=radius(i/(len(path)-1)) if callable(radius) else (radius,radius)
        rows.append([p+u*(a*cos(tau*k/n))+v*(b*sin(tau*k/n)) for k in range(n)])
    return part(name,rows,mat,True)
def seat(name,mat,x,y,z,w,h,d,bevel=.04,p=.26,tilt=0,wrinkle=0,roll=0):
    a=w/2;b=d/2;c=h/2;r=min(bevel,a*.8,b*.8,c*.85)
    seq=[(a-r,-c,b-r),(a-r*.24,-c+r*.28,b-r*.24),(a,-c+r,b),(a,c-r,b),(a-r*.24,c-r*.26,b-r*.24),(a-r,c,b-r)]
    if not hi:seq=seq[::2]+[seq[-1]]
    if wrinkle:seq+=[((a-r)*.64,c+wrinkle*.36,(b-r)*.64),((a-r)*.19,c+wrinkle*.5,(b-r)*.19)]
    def deform(X,Y,Z,u,v,j):
        dy=Y-y;dz=Z-z
        ripple=wrinkle*(.41*sin(12*u+4*v)+.22*sin(24*v-3*u)+.28*sin(9*v-7*u))*(.28+.72*abs(u*v))
        if j>0:dy+=ripple*(0 if j==len(seq)-1 else .32 if j==len(seq)-2 else 1)
        dy+=roll*(X-x)
        return X,y+dy*cos(tilt)-dz*sin(tilt),z+dz*cos(tilt)+dy*sin(tilt)
    profile(name,mat,x,y,z,seq,p,40 if hi else 20,deform)
def foot(x,z,y,d=.034):
    sweep('收分榫足',0,[(x,.012,z),(x*.96,y,z*.94)],lambda t:(d*(.67+.33*t),)*2)
    turned('黄铜脚箍',6,x,z,[(d*.61,0),(d*.73,.005),(d*.72,.032)],n=10 if hi else 6)
def sofa():
    for x in [-.95,.95]:
        for z in [-.325,.325]:foot(x,z,.181,.048)
    seat('悬浮木底',0,0,.175,0,2.17,.1,.842,.023)
    seat('环抱靠背',2,0,.538,-.354,2.264,.736,.248,.11,.22,-.11)
    for k in [-1,1]:
        seat('软扶手',2,k*1.026,.436,.004,.234,.542,.962,.105,.35)
        seat('羽绒坐包',1,k*.451,.324,.102,.901,.255,.759,.09,.26,0,.008)
        seat('靠包',1,k*.444,.684,-.176,.9,.5,.252,.108,.3,-.192,.012)
        seat('抱枕',3 if k==1 else 9,.704*k,.66,.063,.414,.414,.196,.09,.39,-.34,.019,.24*k)
        if hi:
            sweep('对色滚边',2,[(.451*k+.43*signed(cos(i*tau/64),.28),.423,.102+.359*signed(sin(i*tau/64),.28)) for i in range(65)],.006)
def chair():
    for k in [-1,1]:
        for z in [-.185,.19]:foot(.195*k,z,.417,.026)
    seat('曲木座壳',5,0,.419,0,.493,.064,.476,.025,.59)
    seat('亚麻座包',2,0,.462,.007,.459,.074,.44,.03,.61)
    n=29 if hi else 15
    ts=[-1.67+3.34*i/(n-1) for i in range(n)]
    for a in [-1.51,-.78,.78,1.51]:
        sweep('扶手榫柱',5,[(.21*sin(a),.42,-.18*cos(a)),(.257*sin(a),.787-.13*abs(sin(a))**4,-.248*cos(a))],.017)
    sweep('弧形指接靠背',5,[(.257*sin(a),.824-.152*abs(sin(a))**4,-.248*cos(a)) for a in ts],
          lambda t:(.031+.006*cos(t*pi),.042+.034*sin(pi*t)))
    for a in [-.43,-.32,-.21,-.1,0,.1,.21,.32,.43] if hi else [-.41,-.19,0,.19,.41]:
        sweep('藤编纵丝',0,[(.19*sin(a),.439,-.211*cos(a)),(.255*sin(a),.814,-.249*cos(a))],.007)
def bed():
    for k in [-1,1]:
        for z in [-.89,.88]:foot(k*.795,z,.233,.054)
    seat('榉木床架',5,0,.221,0,1.846,.153,2.148,.05,.19)
    seat('软包床屏',2,0,.576,-1.056,1.874,.951,.134,.045,.21,-.03)
    seat('弹簧床垫',1,0,.396,.016,1.76,.246,2.011,.067,.19)
    for k in [-1,1]:
        seat('褶枕',4,k*.419,.608,-.681,.775,.194,.484,.094,.32,-.168,.016,.039*k)
    seat('绗缝被芯',4,0,.545,.266,1.819,.157,1.58,.061,.17,0,.022)
    seat('折边',1,0,.64,-.373,1.843,.084,.262,.038,.23,0,.015)
    # A catenary runner drops over both edges. The thickness travels with the fabric.
    samples=44 if hi else 22
    path=[(-.933,.354),(-.936,.524),(-.917,.626),(-.866,.658)]
    path+=[(-.84+1.68*i/samples,.669+.009*sin(i*41/samples)) for i in range(samples+1)]
    path+=[(.879,.659),(.925,.618),(.943,.562),(.945,.302)]
    for z,w,mat in [(.72,.191,2),(.571,.014,3),(.597,.006,1),(.859,.019,1)]:
        sweep('靛青床旗' if mat==2 else '织边',mat,[(x,y+(.018 if mat!=2 else 0),z) for x,y in path],lambda t:(w,.016 if mat==2 else .004))
def tea():
    for k in [-1,1]:
        profile('椭圆木脚',0,k*.31,0,0,[(.148,0,.219),(.154,.02,.228),(.117,.302,.188),(.159,.336,.206)],.66)
    seat('茶几铜腰',6,0,.335,0,1.206,.025,.564,.01,.65)
    seat('水磨石台面',8,0,.382,0,1.29,.074,.65,.031,.62)
def light():
    turned('窑变釉',7,0,0,[(.084,0),(.093,.012),(.095,.035),(.134,.138),(.126,.184),(.094,.207),(.054,.22),(.041,.237),(.041,.266)])
    turned('旋压灯座',6,0,0,[(.042,.257),(.043,.279),(.023,.289),(.02,.35)])
    turned('玉兰玻璃',10,0,0,[(.042,.304),(.141,.319),(.177,.34),(.19,.394),(.17,.478),(.116,.53),(.025,.557)])
    turned('灯帽',6,0,0,[(.026,.555),(.027,.566),(.02,.573)])
def wc():
    profile('壁挂盖箱',8,0,0,-.24,[(.159,.189,.083),(.19,.395,.095),(.192,.797,.096),(.178,.809,.087)],.21)
    turned('冲洗钮',6,0,-.227,[(.033,.809),(.033,.816)])
    turned('陶瓷底盆',8,0,.042,[(.124,0),(.136,.021),(.131,.197),(.148,.222),(.182,.265),(.213,.328),(.221,.391),(.211,.41),(.188,.41),(.167,.383),(.135,.299),(.067,.26)],1.304)
    turned('水封',11,0,.042,[(.092,.267),(.099,.279)],1.304)
    turned('缓降座圈',8,0,.045,[(.207,.409),(.217,.423),(.215,.448),(.191,.458),(.153,.454),(.149,.424),(.156,.407)],1.305)
def pendant():
    turned('吊灯顶座',6,0,0,[(.049,.799),(.077,.823),(.077,.86)])
    turned('编织线',0,0,0,[(.009,.234),(.009,.801)],n=8)
    turned('琥珀灯碟',6,0,0,[(.303,.076),(.305,.094),(.24,.131),(.103,.179),(.073,.252),(.042,.264)])
    turned('灯芯',10,0,0,[(.04,0),(.147,.021),(.196,.061),(.178,.09),(.103,.117)])
def table():
    for k in [-1,1]:
        foot(.476*k,-.227,.739,.041);foot(.476*k,.227,.739,.041)
    seat('桌下围板',0,0,.686,0,1.011,.093,.497,.027)
    seat('胡桃餐桌',5,0,.754,0,1.406,.076,.805,.032,.282)
def vessel():
    turned('梅瓶',11,0,0,[(.063,0),(.079,.012),(.097,.154),(.114,.192),(.111,.221),(.083,.245),(.034,.269),(.035,.322),(.041,.33),(.027,.331),(.026,.307)])
    for i in range(6 if hi else 3):
        a=i*2.4;d=.088+.094*(sin(a)**2);y=.48+.17*abs(cos(a*1.54))
        x,z=d*cos(a),d*sin(a)
        sweep('枝梗',9,[(0,.254,0),(.013*cos(a),.341,.013*sin(a)),(x*.66,y*.82,z*.66),(x,y,z)],.004)
        for s in [-1,1]:
            sweep('海桐叶',2,[(x*.65,y*.81,z*.65),(x*.79+s*.045,y*.89,z*.79),(x*.92+s*.073,y*.94,z*.92)],lambda t:(.002+.022*sin(t*pi),.003))
        for k in range(5 if hi else 3):
            t=k*tau/(5 if hi else 3)
            profile('五瓣花',4 if i%2 else 3,x+.019*cos(t),y,z+.019*sin(t),[(.005,0,.005),(.021,.018,.02),(.014,.027,.014)],N=7)
        turned('花蕊',3,x,z,[(.013,y+.008),(.014,y+.036)],n=7)
def export(key):
    out=bytearray();faces=[];codes={};vmin=[10]*3;vmax=[-10]*3
    for ob in group.objects:
        if ob.type!='MESH':continue
        g=ob.data;g.calc_loop_triangles()
        slot=g.materials[0]['slot'];tex=g.uv_layers.active.data
        for tri in g.loop_triangles:
            if tri.area<1e-12:raise RuntimeError('zero area '+ob.name)
            face=[]
            for li in tri.loops:
                p=game(g.vertices[g.loops[li].vertex_index].co)
                normal=game(g.corner_normals[li].vector)
                r=struct.pack('<3h3bB2H',*[round(x*12000) for x in p],*[round(x*127) for x in normal],slot,*[round(x*65535) for x in tex[li].uv])
                if r not in codes:
                    codes[r]=len(codes);out.extend(r)
                    vmin=[min(a,b) for a,b in zip(vmin,p)]
                    vmax=[max(a,b) for a,b in zip(vmax,p)]
                face.append(codes[r])
            faces+=face
    out+=struct.pack('<%dH'%len(faces),*faces)
    print(key,group.name,len(codes),len(faces)//3,[round(x,3) for x in vmin+vmax])
    return [len(codes),len(faces),base64.b64encode(out).decode('ascii')]
assets={}
for n,fn in enumerate([sofa,chair,bed,tea,light,wc,pendant,table,vessel]):
    key=fn.__name__;assets[key]=[]
    for hi in [True,False]:
        group=bpy.data.collections.new(key+(' · 细作' if hi else ' · 轻量'))
        scene.collection.children.link(group)
        root=bpy.data.objects.new(key,None);group.objects.link(root)
        root.location=((n%3)*3.0,(n//3)*3.1+int(not hi)*11,0)
        fn()
        assets[key].append(export(key))
if opts.blend:bpy.ops.wm.save_as_mainfile(filepath=str(opts.blend.resolve()))
data={'pigments':palette,'assets':assets}
opts.out.write_text('// 潮汐木作 · 厘米以下保留 1/12000 米；见住宅工坊/潮汐木作.py\nconst HomeCraft104='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
