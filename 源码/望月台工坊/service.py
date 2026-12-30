"""等月来信 · 两人茶席 / Editable Blender 4.5 authoring forms.
The island uses +Y up and +Z looking out to sea. Design dimensions here
are mm. Blender coordinates (x,-z,y) are metres. Origin = star chart top.
An explicit --create is required to build a new mother file.
"""
from pathlib import Path
import math,sys,os,json
from math import pi,tau,sin,cos,sqrt,exp,hypot
from random import Random
import bpy, bmesh, numpy as np
from mathutils import Vector as V
from mathutils.geometry import interpolate_bezier
ROOT=Path(__file__).resolve().parent
MASTER=ROOT/'等月来信·双莓茶席.blend'
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
def basis(a):return X*cos(a)+Z*sin(a)
def blender(v):return V((v[0]*.001,-v[2]*.001,v[1]*.001))
def lin(x):
    c=x/255
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def srgb(v):
    c=max(0,min(1,v))
    return round(255*(c*12.92 if c<=.0031308 else 1.055*c**(1/2.4)-.055))
def settings():
    s=bpy.context.scene
    s.render.threads_mode='FIXED';s.render.threads=1
    s.unit_settings.system='METRIC';s.unit_settings.length_unit='MILLIMETERS'
    bpy.context.preferences.filepaths.save_version=0
def stock(tag,hex_value,code,rough,metal=0.0,noise=.0):
    rgb=tuple(lin(v) for v in bytes.fromhex(hex_value))+(1.0,)
    m=bpy.data.materials.new(tag);m.use_nodes=True
    m.diffuse_color=rgb;m.roughness=rough;m.metallic=metal;m['teaID47']=code
    nt=m.node_tree;nodes=nt.nodes
    bs=nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    bs.inputs['IOR'].default_value=1.345 if code==1 else 1.486
    if code==0:bs.inputs['Coat Weight'].default_value=.34;bs.inputs['Coat Roughness'].default_value=.113
    if code in (2,3,10,11):
        bs.inputs['Subsurface Weight'].default_value=.065 if code==3 else .034
        bs.inputs['Subsurface Scale'].default_value=.0018
    def add(kind,name,p):
        n=nodes.new(kind);n.name=name;n.label=name;n.location=p;return n
    dye=add('ShaderNodeRGB','釉与胎 · Pigment',(-752,481));dye.outputs[0].default_value=rgb
    paint=add('ShaderNodeVertexColor','手工着色 · Brush',(-752,208));paint.layer_name='Tint47'
    mix=add('ShaderNodeMixRGB','分层颜色',(-404,460));mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
    nt.links.new(dye.outputs[0],mix.inputs[1]);nt.links.new(paint.outputs[0],mix.inputs[2])
    nt.links.new(mix.outputs[0],bs.inputs['Base Color'])
    if noise:
        tc=add('ShaderNodeTexCoord','实物纹理',(-1024,-156))
        grain=add('ShaderNodeTexNoise','细孔',(-760,-135));grain.inputs['Scale'].default_value=88
        grain.inputs['Detail'].default_value=2.3
        bump=add('ShaderNodeBump','釉面起伏',(-373,-78));bump.inputs['Strength'].default_value=noise;bump.inputs['Distance'].default_value=.00026
        nt.links.new(tc.outputs['UV'],grain.inputs['Vector'])
        nt.links.new(grain.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs[0],bs.inputs['Normal'])
    return m
def palette():
    global milk,red,blue,topaz,gold,dark,ink,teal,steel,cream,berry,fruit,skin,seed,bloom,blueberry,biscuit,nut,mint,leaf,amber,wine,petal,peach,wood,shade
    milk=stock('象牙白 · 硬瓷','f6ebd8',0,.174,0,.037)
    red=stock('绯釉 · 草莓','b74345',0,.199,0,.053)
    blue=stock('钴釉 · 蓝莓','365485',0,.189,0,.052)
    teal=stock('青碧 · 主壶釉','255969',0,.174,0,.065)
    topaz=stock('蜜釉 · 描边','dd9762',0,.19)
    gold=stock('窑金 · 口沿','edb460',4,.219,.906,.023)
    steel=stock('浅金 · 点描','f8d18c',4,.265,.841)
    ink=stock('壶嘴 · 内壁','162e37',9,.399)
    amber=stock('洛神花 · 蜜茶','a13b20',1,.081)
    wine=stock('桑椹蓝莓 · 花果茶','76243e',1,.065)
    petal=stock('干红玫瑰 · 迎风瓣','e58c84',13,.326)
    peach=stock('桂花 · 金粟','ffd485',13,.345)
    wood=stock('花梨木 · 壶提','773f26',7,.351,0,.207)
    cream=stock('香草籽 · 鲜奶油','fff3df',3,.579,0,.131)
    biscuit=stock('甜酥皮 · 杏仁粉','d48741',5,.67,0,.292)
    nut=stock('烤酥 · 焦糖棱','be6129',5,.61,0,.239)
    berry=stock('覆盆子 · 透明果胶','a20d23',2,.19,0,.071)
    skin=stock('红颜 · 带籽外皮','e12228',11,.263,0,.104)
    fruit=stock('草莓 · 切面果肉','fa6650',2,.247,0,.095)
    seed=stock('红颜 · 瘦果','f5b658',12,.388)
    blueberry=stock('蓝莓 · 自然果霜','51679b',10,.393,0,.14)
    bloom=stock('蓝莓 · 花冠凹口','2e3666',10,.46,0,.107)
    mint=stock('留兰香 · 折叶','689440',6,.441,0,.15)
    leaf=stock('深绿 · 果萼','466732',6,.474,0,.143)
    shade=stock('红颜 · 籽窝','981620',11,.298,0,.07)
def collection(name):
    global col
    col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
def grid(n,r):
    # The shared poles close the profile. The UV seams split only on export.
    return [[0]]+[list(range(1+(j-1)*n,1+j*n)) for j in range(1,r-1)]+[[1+(r-2)*n]]
def quads(rings,flip,stops,U):
    polys=[];chart=[];slices=[]
    for j in range(1,len(rings)):
        n=max(len(rings[j-1]),len(rings[j]))
        for i in range(n):
            f=[];t=[]
            for a,b in ((j-1,i),(j,i),(j,i+1),(j-1,i+1)):
                width=len(rings[a]);q=rings[a][b%width]
                if q in f:continue
                f.append(q);t.append((U*(i+.5 if width==1 else b)/n,stops[a]))
            if flip:f.reverse();t.reverse()
            polys.append(f);chart.extend(t);slices.append(j-1)
    return polys,chart,slices
def mesh(name,verts,polys,tex,slots,faces,tints):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],polys);me.update()
    if me.validate(verbose=False):raise ValueError('topology: '+name)
    for m in slots:me.materials.append(m)
    me.polygons.foreach_set('material_index',np.asarray(faces,dtype=np.int32))
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),dtype=bool))
    me.uv_layers.new(name='Braid 96 mm').data.foreach_set('uv',np.asarray(tex,dtype=np.float32).ravel())
    a=me.color_attributes.new(name='Tint47',type='FLOAT_COLOR',domain='POINT')
    a.data.foreach_set('color',np.asarray(tints,dtype=np.float32).ravel())
    me.update()
    return me
def loft(name,kind,n,r,point,material,keep=None,step=2,origin=None,coarse=True):
    # A shared topology for wheel-thrown work and hand-piped profiles.
    # Mid meshes select rows of the actual edited master in bake_service.py.
    rings=grid(n,r);verts=[];tints=[]
    for j,row in enumerate(rings):
        for i in range(len(row)):
            p,c=point(tau*i/n,j)
            if isinstance(c,(float,int)):c=(c,c,c)
            tints.append((*c,1.0));verts.append(V(p))
    if origin is None:origin=sum(verts,V())/len(verts)
    data=[blender(v-origin) for v in verts]
    diameter=max(sum((verts[u]-verts[v]).length for u,v in zip(row,row[1:]+row[:1])) for row in rings)
    U=max(1,round(diameter/96.0))
    stops=[0.]
    for j in range(1,r):
        delta=sum((verts[rings[j][i%len(rings[j])]]-verts[rings[j-1][i%len(rings[j-1])]]).length for i in range(n))/n
        stops.append(stops[-1]+max(delta/96.,.001))
    polys,tex,slices=quads(rings,False,stops,U)
    volume=0.
    for f in polys:
        a,b=(verts[i]-origin for i in f[:2])
        for i in f[2:]:
            c=verts[i]-origin;volume+=a.dot(b.cross(c));b=c
    assert abs(volume)>.00001,(name,volume)
    flip=volume<0.
    if flip:polys,tex,slices=quads(rings,True,stops,U)
    stock=[];ids=[]
    for j in range(r-1):
        m=material(j) if callable(material) else material
        if m not in stock:stock.append(m)
        ids.append(stock.index(m))
    me=mesh(name+' · 原胎',data,polys,tex,stock,[ids[k]for k in slices],tints)
    ob=bpy.data.objects.new(name,me);col.objects.link(ob);ob.location=blender(origin)
    if keep is None:keep=range(0,r,2)
    retain=sorted(set(keep)|{0,r-1}|{j for j in range(1,r-1) if ids[j]!=ids[j-1]})
    assert min(retain)>=0 and max(retain)<r and n%step==0
    ob['tea47']=kind;ob['around47']=n;ob['rows47']=r
    ob['turn47']=flip;ob['tier47']=step;ob['keep47']=retain;ob['mid47']=coarse
    ob['U47']=U;ob['V47']=stops
    return ob

def vessel(name,kind,x,z,profile,mat,changes=None,n=72,keep=None,model=None):
    # A third field sets vertex relief pigment in the wheel direction.
    def point(a,j):
        r,h=profile[j][:2]
        c=profile[j][2] if len(profile[j])>2 else 1.
        if model:r,h,c=model(a,j,r,h,c)
        return (x+r*cos(a),h,z+r*sin(a)),c
    return loft(name,kind,n,len(profile),point,lambda j:(changes or {}).get(j,mat),keep,origin=V((x,0,z)))

def bezier(parts,steps):
    line=[]
    for p in parts:
        t=interpolate_bezier(*(V(q) for q in p),steps+1)
        line.extend(t if not line else t[1:])
    return line

def sweep(name,kind,centres,radii,material,n=16,flat=1.,keep=None):
    # An elliptic section, oriented by the centreline tangent. Taper the
    # hidden tenons and leave smooth, generous fillets at both sockets.
    def point(a,j):
        pt=centres[j];f=(centres[min(j+1,len(centres)-1)]-centres[max(0,j-1)]).normalized()
        up=Z.cross(f).normalized();q=up*cos(a)+Z*(sin(a)*flat)
        return pt+radii[j]*q,1-.058*cos(2*a)
    return loft(name,kind,n,len(centres),point,material,keep)

def floating_petal(x,z,a,l,w,color,idx):
    axis=basis(a);side=basis(a+pi/2);orig=V((x,102.7,z))
    def point(phi,j):
        u=j/8
        f=0 if j in (0,8) else sin(pi*u)**.71
        width=w*f*cos(phi)*(1+.07*sin(9*u))
        lift=.489*sin(phi)*f-.081*abs(width)+.14*abs(u-.5)*l+.147
        return orig+axis*((u-.5)*l)+side*(width+1.36*sin(4*u))+Y*lift,(1+.11*f,.71+.42*u,.82+.24*u)
    loft('留香 · 漂瓣 '+str(idx),'petal',8,9,point,color,[0,2,4,6,8])

def pair(s):
    # Chawan and saucer inherit the traced Ocean Mirror foot, flare and
    # negative-space ear. Both sides reach exactly the original 258 mm.
    c=blue if s>0 else red;label='蓝莓' if s>0 else '草莓'
    x=s*273;z=-246
    collection(('02' if s>0 else '01')+' · '+label+'盏')
    plate=[(0,5),(43,5),(48,4.8),(50,3.9),(50.7,1.0),(51.2,0),
       (56.8,0),(58,1.1),(58.3,4),(62,5.8),(79,7.05),(92,8.9),
       (107,11.8),(122,15.55),(127,17.11),(128.86,18.3),(129,19.41),
       (128.43,20.39),(127.5,21.07),(126.1,21.32),(124.25,21.05),
       (123.1,20.8),(120.6,20.18),(118.84,19.85),(109.4,17.479),
       (97,14.75),(82,13.05),(68,12.35),(61,12.03),(57,11.8),(53,11.8),
       (48,11.8),(43,11.8),(38,11.8),(0,11.8)]
    vessel(label+' · 返口浅碟','saucer',x,z,plate,c,{5:milk,17:gold,18:gold,19:gold,22:steel},72,
       [0,2,4,5,6,7,8,10,12,14,16,18,19,21,23,25,27,29,32,34])
    bowl=[(0,17.8),(31,17.8),(35,17.5),(38,16.4),(38.5,12.7),
       (39,11.8),(44.7,11.8),(45.9,12.1),(46.32,13.6),(46.6,17.8),
       (47.35,20),(49,21.2),(51.6,22.29),(54,24.28),(60.5,30.3),
       (61.5,31.4),(62.7,33.1),(66.35,39),(70.34,47.3),(73.36,56.4),
       (75.55,66.1),(77.05,78.5),(77.54,90),(77.95,103),
       (78.26,109),(78.94,113.2),(79.18,114.2),(79.31,114.92),
       (79.9,117.58),(80.8,121),(81.66,123.8),(82.15,126.074),
       (82.31,127.45),(82.13,128.1),(81.58,128.85),(80.72,129.194),
       (79.73,129.23),(78.72,128.87),(78,128.02),(77.37,126.43),
       (75.61,119.26),(74.24,112.2),(73.59,106.8),(73.42,104.5),
       (73.24,101.6),(72.63,91.6),(72.26,84),(70.4,70),(67.04,58.1),
       (62.2,45.6),(54.42,35.16),(41.92,28.4),(36.6,26.9),(0,26.9)]
    def scallop(a,j,r,h,paint):
        # Subtle thrown facets gather at the lower stem, then disappear
        # below the gilt lip. The inside wall and meniscus stay round.
        if 16<=j<=23:
            f=sin(pi*(h-33.1)/69.9)**2
            r+=.542*(cos(20*a)-.525)*f
            paint*=1-.063*(.5+.5*sin(20*a))*f
        if 40<=j<=49:paint*=1-.128*max(0,min(1,(132-h)/34))
        return r,h,paint
    bands={8:gold,9:c,10:c,11:c,12:c,13:c,14:gold,25:gold,26:gold,27:c,28:c,29:c,30:gold,31:gold,32:gold,33:gold,34:gold,35:gold}
    vessel(label+' · 旋坯花瓣杯','cup',x,z,bowl,milk,bands,80,
      [0,1,3,5,6,8,10,12,14,16,18,20,22,23,24,26,28,30,32,34,36,38,39,41,43,44,47,49,51,53],scallop)
    path=bezier([
     [(76.2,108),(89,109),(105,127),(123,113)],
     [(123,113),(138,102),(138,80),(126,65)],
     [(126,65),(112,48),(79,56),(67.7,46.6)]],10)
    pts=[V((x+s*p.x,p.y,z)) for p in path]
    radii=[0]+[7.63+1.16*sin(pi*j/30)+2.21*exp(-.079*(j-1)**2)+2.1*exp(-.114*(j-29)**2) for j in range(1,30)]+[0]
    sweep(label+' · 桥耳','grip',pts,radii,lambda j:gold if j in (3,26) else c,16,1.118,[0,1,2,3,4,6,8,10,12,14,16,18,20,22,24,26,27,28,29,30])
    # The last 0.07 mm is a deliberate running clearance to the ceramic.
    # A sloping meniscus meets the inner wall at 104.5 mm.
    liquid=[(0,93),(70,93),(72.36,97),(72.82,101),
      (73.35,104.5,.77),(72.97,104.379,.89),(72.23,103.683,.941),
      (71.24,103.12,.961),(69.35,102.79,.945),(66.62,102.7,.974),
      (57,102.7,.977),(46,102.7,.992),(31,102.7),(0,102.7)]
    vessel(label+' · 弯月面','tea',x,z,liquid,wine if s>0 else amber,None,80,
      [0,2,3,4,6,7,9,11,13])
    floating_petal(x+17*s,z+13,.67*s,21.3,5.04,peach,1)
    floating_petal(x+32*s,z+9,-.84*s,20.41,5.56,petal,2)
    floating_petal(x-28*s,z-19,.271,11.741,2.77,peach,3)

def kettle():
    collection('03 · 潮青提梁壶')
    x,z=237,88
    profile=[(0,6),(45,6),(51,5.8),(53,3.72),(54,0),(63,0),(66,.73),(67,4.1),
       (67.7,9),(69.2,12),(78.11,15),(92.3,21.34),(105,29.4),(115,38.2),
       (122.04,48.5),(127.9,61.1),(130.04,72.3),(130.3,81.2),
       (129.6,88.4),(128.4,93.6),(127.9,95.1),(127.4,96.4),
       (126.7,98.5),(125.3,102.32),(122.5,108.7),(115.7,118.1),(100,130.76),
       (86.6,138.83),(79.5,144.5),(78.8,147.1),(79.85,150.8),(81.87,152.2),
       (82,154.3),(81.5,155.4),(79.2,156.3),(73.4,156.3),
       (72.42,155.2),(71.36,148.6),(74.6,139),(83.1,132.68),(101.82,119.39),
       (115.3,104.1),(122.8,82.44),(119.46,60),(107,42),(94,31),(79,24.46),(0,18)]
    def lobes(a,j,r,h,c):
        if 9<j<19:
            f=sin(pi*(h-12)/81.6)**2
            r-=.92*(1-cos(24*a))*f
            c*=.995+.062*f*cos(24*a)
        return r,h,c
    vessel('潮青 · 瓜棱瓷壶','kettle',x,z,profile,teal,{7:gold,19:gold,21:gold,22:gold,30:steel,31:steel,33:gold,34:gold},96,
      [0,2,4,5,6,8,10,12,14,16,18,19,21,23,25,27,29,31,33,35,36,38,41,44,46,47],lobes)
    lid=[(0,152),(62,152),(67.6,148.4),(69.1,148.4),(69.93,154.62),
      (71.11,156.3),(76.29,156.3),(77.31,157.21),(77.68,158.6),
      (76.46,159.7),(73.52,160.2),(71.97,160.63),(67.61,163.52),
      (54.46,169.271),(32,173.08),(21,173.54),(15.46,175.12),(14,178.47),
      (15.6,183.1),(21.44,188.11),(23.44,191.6),(23.46,193.12),(21.6,196.38),
      (15.42,199.18),(7,200.59),(0,200.65)]
    vessel('潮青 · 叠肩盖和荷钮','lid',x,z,lid,teal,{6:gold,7:gold,10:steel,15:gold,16:gold,19:gold,20:gold,21:gold},96,
      [0,1,3,4,5,6,8,9,11,13,15,17,19,21,22,24,25])
    path=bezier([[(91.5,129.2),(111.4,137),(146.4,158),(168,140)],
     [(168,140),(201,112),(186,63),(159,51)],
     [(159,51),(149,46),(131,41),(109,45)]],12)
    pts=[V((x-p.x,p.y,z)) for p in path]
    radii=[0]+[11.56-.98*cos(pi*j/18)+4.62*exp(-.077*(j-1)**2)+4.21*exp(-.076*(j-35)**2) for j in range(1,36)]+[0]
    sweep('花梨提手 · 两头包镶','handle',pts,radii,lambda j:gold if j<4 or j>31 else wood,18,1.116,[0,1,3,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,35,36])
    # A continuous bore returns behind the rim. Its inner rings follow
    # the same tangent field as the lip, so no end cap catches the sun.
    path=bezier([[(104,51),(136,53),(153,68),(164,93)],
                 [(164,93),(179,127),(190,158),(236,169)]],15)
    def radius(t):return 13.52+23.25*(1-t)**2+2.92*exp(-166*(1-t)**2)
    bore=[(0.,0.)]+[(j/30,radius(j/30)) for j in range(1,31)]
    bore+=[(1.005,15.92),(1.01,14.5),(1.007,13.22),(1,12.56)]
    bore+=[(j/30,radius(j/30)-3.72) for j in reversed(range(5,30))]+[(.142,0.)]
    def point(a,j):
        t,r=bore[j];i=min(30,round(t*30));base=path[i]
        f=(path[min(i+1,30)]-path[max(0,i-1)]).normalized()
        side=V((-f.y,f.x))
        offset=side*(r*cos(a)*(1+.13*t**4*cos(a)))+f*(167*(t-i/30))
        return (x+base.x+offset.x,base.y+offset.y,z+r*sin(a)*.928),1-.06*(sin(2*a)**2)
    keep=[*range(0,28,2),28,29,30,31,32,33,34,35,36,*range(37,len(bore),3),len(bore)-1]
    loft('流口 · 翻唇和回膛','spout',24,len(bore),point,lambda j:ink if j>33 else gold if j>=28 or j==25 else teal,keep)

def cream_swirl(x,z,i,theta):
    # As in the island pastry workshop, a fluted star nozzle twists and
    # slides as pressure falls. Mids retain each lobe and the lifted tip.
    profile=[(0,0),(.684,.017),(.889,.061),(.991,.146),(1,.236),(.978,.345),
             (.86,.479),(.719,.611),(.525,.743),(.318,.857),(.175,.931),(.075,.981),(0,1)]
    h=39.74+sin(3.56*i)*2.7;r=16.31+cos(7.4*i)*.93
    def point(a,j):
        scale,t=profile[j]
        crease=.197*cos(6*a+.117*sin(2*a))-.024*cos(12*a)+.011*sin(3*a)
        fat=r*scale*(1+crease)
        phi=a+theta+1.294*t
        lean=r*(.092*t+.624*t**3)
        q=V((x,55.42+t*h,z))+basis(phi)*fat+basis(theta+.43)*lean
        q.y+=scale*.69*sin(a+.53)
        shade=.862+.151*t+.329*crease
        return q,(shade,shade*(.932+.068*t),shade*(.879+.121*t))
    loft('香草玫瑰 · 星形花嘴 %02d'%(i+1),'swirl',24,len(profile),point,cream,[0,2,4,6,8,10,12])

def leaflet(base,direction,width,up,tag,ink,shape=1):
    length=direction.length;axis=direction.normalized();side=axis.cross(up).normalized()
    normal=side.cross(axis).normalized()
    def point(a,j):
        t=j/8;f=sin(t*pi)**.721 if 0<j<8 else 0
        w=f*width*cos(a)*(1+.137*sin(t*24))
        lean=f*width*.105*sin(a)+shape*length*.078*sin(t*4.124)+.223*abs(w)
        c=.821+.324*(1-abs(cos(a)))**2+.156*t
        return base+direction*t+side*(w+width*.244*t*t)+normal*lean,(c*1.162,c,c*.961)
    loft(tag,'leaf',8,9,point,ink,[0,2,4,6,8])

def redberry(x,z,a,tilt,cut):
    # A strawberry cut lengthwise. The front half is a shallow radial
    # bowl coloured from the pale pith through tissue to the seed line.
    r=22.5 if cut else 21.25
    h=53.8 if cut else 51.41
    form=[(0,0),(.192,.033),(.343,.077),(.473,.141),(.638,.239),
       (.807,.367),(.933,.511),(.997,.638),(.998,.721),(.938,.822),
       (.796,.912),(.576,.976),(.356,1),(.195,.986),(0,.957)]
    rng=Random(57 if cut else 91)
    orig=V((x,71.7,z));vertical=Y*cos(tilt)+basis(a)*sin(tilt)
    lateral=Y.cross(basis(a)).normalized()
    toward=vertical.cross(lateral).normalized()
    # With a=pi/2 and positive lean the fresh cut faces the sitter.
    def spot(phi,j):
        base=min(int(j),len(form)-2);fraction=j-base
        u,t=[a+(b-a)*fraction for a,b in zip(form[base],form[base+1])]
        s=sin(phi);c=cos(phi)
        r0=u*r*(1+.039*sin(3*phi+.61*t)+.027*cos(4*phi-2*t))
        if cut and s<0:
            # Space chords over the open section. Angular spacing alone
            # collapses the last few microns of the two end rings.
            c=.73*(2*(phi-pi)/pi-1)+.27*c
            s=-sqrt(max(0,1-c*c))
            edge=abs(c)
            # A pale tapered pith with small veins radiating to the
            # darker periphery. Neither lighting nor a flat decal creates
            # these fibres. Colour travels with the cut as it is tilted.
            inner=abs(c+.034*sin(8*t-1)-.021*cos(16*t))
            core=exp(-(inner/(.087+.374*t**1.32))**2)*min(1,t*2.8)
            chord=17.24*t+3.317*edge+1.429*sin(3.31*t+1.3*c)
            fibre=(.5+.5*cos(2*chord))**4*exp(-((edge-.589)/.415)**2)
            halo=exp(-((edge-.754)/.101)**2)
            d=-s*(.044-.011*sin(17*phi+.34*j)+.009*fibre-.022*core)
            paint=(.971+.078*core+.07*fibre,.142+4.34*core+1.38*fibre+.516*halo+.261*(1-edge),
                     .168+5.99*core+1.17*fibre+.624*halo+.24*(1-edge))
        else:
            d=-s
            v=.89+.128*cos(3*phi+j*.453)
            paint=(v, .68+.62*t, .58+.482*t)
        q=orig+vertical*(h*t)+lateral*(r0*c+r*.079*t*t)+toward*(r0*d*.943)
        return q,paint
    n=88 if cut else 32
    mult=2 if cut else 1
    ob=loft('红颜 · 鲜切与籽缘' if cut else '红颜 · 蜜肩整果','section' if cut else 'strawberry',
            n,1+(len(form)-1)*mult,lambda a,j:spot(a,j/mult),skin,
            [j*mult for j in (0,2,4,6,7,8,10,11,12,14)],step=4 if cut else 2)
    if cut:
        ob.data.materials.append(fruit)
        for f in ob.data.polygons:
            if f.index%n>=n//2:f.material_index=1
    for j,count in [(3,6),(4,8),(5,9),(6,10),(7,11),(8,10),(9,9),(10,7)]:
        for k in range(count):
            t=tau*((k+.29*j+rng.uniform(-.109,.109))/count)%tau
            if cut and (t>pi-.14 or t<.14):continue
            p=spot(t,j)[0]
            up=(spot(t,j+1)[0]-spot(t,j-1)[0]).normalized()
            side=(spot(t+.044,j)[0]-spot(t-.044,j)[0]).normalized()
            out=up.cross(side).normalized()
            if out.dot(p-(orig+.5*h*vertical))<0:out=-out
            scale=r*rng.uniform(.81,1.1)/38
            def pit(a,i):
                w,h=[(0,-1.93),(1.63,-.69),(1.31,.037),(.84,.31),(.62,.91),(0,1.27)][i]
                return p+(up*(1.442*w*sin(a))+side*(.827*w*cos(a))+h*out)*scale,1
            tuft=loft('花托 · 蜜籽窝','seed',6,6,pit,lambda j:shade if j<=1 else seed,[0,1,3,5],coarse=False)
    tip=spot(0,len(form)-1)[0]
    for i in range(6):
        t=tau*i/6+.124
        vec=(lateral*cos(t)+toward*sin(t))*rng.uniform(14,22)+vertical*rng.uniform(-5.2,3.8)
        if cut and sin(t)>.059:continue
        leaflet(tip,vec,4.4,vertical,'萼片 · 红颜',leaf,1 if i%2 else -1)
    path=[tip+vertical*q+lateral*(q*.129)+toward*.73*sin(q*.147) for q in [-1,.2,2.,5.4,7.1,7.7]]
    sweep('红颜 · 果梗','stem',path,[0,1.92,1.719,1.274,.94,0],leaf,8,1,[0,1,3,4,5])

def bluefruit(x,y,z,r,t):
    # Waxy bloom on the shoulder, a dark iris and five real raised calyx tips.
    top=(Y+basis(t)*.467).normalized();u=basis(t+pi/2);v=u.cross(top).normalized()
    shape=[(0,-.96),(.44,-.878),(.702,-.723),(.898,-.46),(.989,-.201),
           (1,.028),(.976,.267),(.875,.49),(.746,.702),(.528,.82),
           (.424,.864),(.329,.849),(.207,.721),(.089,.696),(0,.687)]
    def point(a,j):
        ratio,h=shape[j]
        f=cos(5*a+.3*t)
        if j in (10,11):
            ratio*=1+.171*f;h+=.066*f
        scale=r*ratio*(1+.021*sin(4*a+2*t))
        p=V((x,y,z))+u*(scale*cos(a))+v*(scale*sin(a))+top*(h*r)
        w=(.752+.37*h+.205*exp(-((h-.61)/.296)**2))*(1+.091*sin(3*a+.23*j))
        return p,(w*.938,w*1.121,w)
    loft('蓝丰 · 果霜和五星萼窝','blueberry',20,len(shape),point,lambda j:bloom if j>=10 else blueberry,
      [0,2,4,5,7,9,10,11,12,14])

def tart():
    x,z=-234,112
    collection('04 · 甜点碟与双莓塔')
    dish=[(0,6),(61,6),(78,5.97),(80,5.3),(81,1.21),(82,0),(88,0),
       (89.5,1.4),(90,4.3),(91,6.1),(97,7.2),(112,9.49),(126,13.74),
       (139,19.4),(156,27),(161.5,29.89),(162,31.07),(161.71,32.64),
       (160.57,33.92),(158.24,34.27),(155.17,33.68),(151.8,32.42),(145,29.51),
       (142,28.07),(140.72,27.55),(133,24.43),(121,19.84),(111,16.45),(99,14.45),
       (93,14.19),(91,14),(85,14),(78,14),(63,14),(0,14)]
    vessel('暖白 · 甜点碟','dish',x,z,dish,milk,{16:gold,17:gold,18:gold,19:gold,23:steel},72,
       [0,2,4,5,6,7,9,12,14,16,18,20,22,24,26,28,30,32,34])
    shell=[(0,14),(69,14),(77,14),(82,15.22),(84,17),(88,23),(92,32),
      (96.3,45),(98,52),(98,55),(96.47,57.3),(93,58.61),(89.1,58.52),
      (85.2,56),(83.11,52.94),(80.4,43.21),(68,33),(0,33)]
    def rib(a,j,r,h,c):
        f=.5+.5*cos(18*a)
        w=sin(74*a+1.68*j)*.331+.431*cos(32*a+2*j)
        if 3<=j<=14:
            r+=(f-.33)*4.92+.62*w;h+=.86*w
            c*=.917+.143*f+.067*w
        return r,h,c
    vessel('杏仁塔坯 · 烘焙褶棱','shell',x,z,shell,biscuit,{4:nut,8:nut,9:nut},108,
        [0,2,3,5,7,8,9,11,12,14,16,17],rib)
    filling=[(0,30),(66,30),(80.5,42.2),(84.71,53),(87.12,56.46),(84,59.22),
             (76.4,60.7),(64.1,62.6),(55,64.2),(44,65.3),(0,65.5)]
    vessel('香草籽 · 甘纳许','custard',x,z,filling,cream,{},48,[0,2,4,5,7,10])
    def ripple(a,j,r,h,c):
        if 2<j<9:
            r+=.441*sin(9*a+.58*j)+.3*cos(6*a+1.459)
            h+=.375*cos(a*5+.82*j)
            c*=1+.14*cos(a*5+.323*j)
        return r,h,c
    jelly=[(0,56),(44,56),(52,59),(61.8,61.7),(62.91,64.31),(61.9,68.4),
           (56.24,71.8),(46,73.2),(34,74.24),(19,74.6),(0,74.8)]
    vessel('覆盆子 · 镜面果胶','jelly',x,z,jelly,berry,{},48,[0,2,3,4,6,8,10],ripple)
    for i in range(11):
        a=tau*i/11+.194;r=75.34+.61*sin(i*2.134)
        cream_swirl(x+r*cos(a),z+r*sin(a),i,a+1.028)
    collection('05 · 当日鲜果')
    redberry(x-17,z-21,pi*.5+.22,.68,True)
    redberry(x+22,z+11,pi*.201,.239,False)
    bluefruit(x+18,88,z-28,16.38,-1.68)
    bluefruit(x-36,88,z+26,16.99,-1.11)
    bluefruit(x,89.17,z+38,18.78,.139)
    for j in range(2):
        leaflet(V((x-36,76,z+6)),V((-22.12,19.5+7.313*j,9.1-21*j)),8.83,Y,'薄荷 · 折叶与中脉',mint)

def organise():
    """Group the components without changing a single table-space pivot.
    The camera collection references the same two game viewpoints. Studio
    cards, lights and positioning aids deliberately have no tea47 tag.
    """
    from mathutils import Matrix
    def pivot(collection,title,centre):
        ob=bpy.data.objects.new(title,None)
        ob.empty_display_type='PLAIN_AXES';ob.empty_display_size=.022
        ob.location=blender(centre);collection.objects.link(ob)
        return ob
    def child(node,parent):
        node.parent=parent
        node.matrix_parent_inverse=Matrix.Translation(-parent.location)
    def nodes(section):return [obj for obj in section.objects if obj.type=='MESH']
    sections=sorted([q for q in bpy.data.collections if any(obj.get('tea47')for obj in q.objects)],key=lambda q:q.name)
    for k,sec in enumerate(sections):
        if k<2:
            x=-273 if k==0 else 273
            parent=pivot(sec,'红盏 · 移动全组' if k==0 else '蓝盏 · 移动全组',(x,0,-246))
            cup=pivot(sec,'只提杯与茶',(x,11.8,-246));child(cup,parent)
            for ob in nodes(sec):child(ob,parent if ob.get('tea47')=='saucer' else cup)
        elif k==2:
            parent=pivot(sec,'潮青壶 · 移动全组',(237,0,88))
            for ob in nodes(sec):child(ob,parent)
        elif k==3:
            parent=pivot(sec,'双莓塔 · 移动全组',(-234,0,112))
            cake=pivot(sec,'只提挞与鲜果',(-234,14,112));child(cake,parent)
            for ob in nodes(sec):child(ob,parent if ob.get('tea47')=='dish' else cake)
        else:
            tree=None
            for ob in nodes(sec):
                key=ob.get('tea47')
                if key in ('strawberry','section'):
                    tree=pivot(sec,'鲜切 · 皮籽与蒂' if key=='section' else '红颜 · 皮籽与蒂',V((ob.location.x,ob.location.z,-ob.location.y))*1000)
                    child(tree,cake)
                if key=='blueberry':tree=None
                child(ob,tree or cake)
    scene=bpy.context.scene
    scene.world=bpy.data.worlds.new('望月 · 屋顶环境')
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(.217,.287,.379,1.0);bg.inputs[1].default_value=.37
    collection('90 · 试镜灯与镜头 · 不导出')
    def aim(o,a,b):
        o.location=blender(a)
        o.rotation_euler=(blender(b)-o.location).to_track_quat('-Z','Y').to_euler()
    def camera(label,pitch,fov):
        body=bpy.data.cameras.new(label);o=bpy.data.objects.new(label,body)
        col.objects.link(o)
        body.type='PERSP';body.sensor_fit='VERTICAL';body.sensor_height=24
        body.lens=12/math.tan(math.radians(fov)*.5);body.clip_start=.006;body.clip_end=80;body.display_size=.09
        a=V((0,832,-1598));aim(o,a,a+V((0,-1000*math.sin(pitch),1000*math.cos(pitch))))
        return o
    scene.camera=camera('望月 · 同席 41°',2*math.asin(.24358408179418503),41)
    camera('望月 · 手笺 18°',2*math.asin(.26380706661961145),18)
    scene.render.resolution_x=1456;scene.render.resolution_y=819
    scene.render.resolution_percentage=100
    def fill(title,a,b,hue,watts,w,h):
        body=bpy.data.lights.new(title,'AREA');body.shape='RECTANGLE';body.energy=watts
        body.color=hue;body.size=w;body.size_y=h
        o=bpy.data.objects.new(title,body);col.objects.link(o);aim(o,a,b)
    fill('天光 · 海平线',(-45,814,1076),(0,102,0),(.772,.854,1),27,1.84,.71)
    fill('月牙灯 · 暖光',(52,242,404),(0,98,-148),(1,.54,.219),.71,.066,.211)
    fill('绢幕 · 晚风',(-1046,636,-1111),(-130,95,-86),(1,.756,.564),15,.71,.874)
    fill('暖金灯条 · 壶口',(1241,861,-175),(137,113,0),(1,.731,.487),9,.062,.827)
    for o in col.objects:o.hide_set(True)
    for o in bpy.data.collections['00 · 星盘桌定位'].objects:o.hide_set(True)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':continue
            space=area.spaces.active
            space.clip_start=.002;space.clip_end=50
            space.shading.type='SOLID';space.shading.color_type='MATERIAL'
            space.shading.show_cavity=True;space.shading.cavity_type='BOTH'
            space.overlay.show_extras=False
            space.region_3d.view_distance=1.34
            space.region_3d.view_location=(0.,.096,.074)
            space.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
            space.region_3d.view_perspective='PERSP'
    bpy.context.view_layer.update()

def create():
    if MASTER.exists() and '--replace-local' not in sys.argv:
        raise FileExistsError('Mother file exists. Run bake_service.py for normal export.')
    bpy.ops.wm.read_factory_settings(use_empty=True);settings();palette()
    pair(1);pair(-1);kettle();tart()
    scene=bpy.context.scene;scene['title47']='等月来信 · 星历茶席'
    scene['units47']='One metre. Chart normal +Z, sitter on +Y; +X toward teapot.'
    scene['revision47']=1
    # Reference anchors have no runtime geometry.
    collection('00 · 星盘桌定位')
    for title,x,y,z,size in [('星盘中心',0,0,0,.039),('月灯轴',0,0,404,.031),('手折笺',0,0,-258,.021),('坐席眼位',0,832,-1598,.027)]:
        q=bpy.data.objects.new(title,None);q.empty_display_type='CIRCLE';q.empty_display_size=size
        q.location=blender((x,y,z));col.objects.link(q)
    for o in bpy.data.objects:
        if o.type!='MESH':continue
        b=bmesh.new();b.from_mesh(o.data)
        assert all(e.is_manifold for e in b.edges),o.name
        assert b.calc_volume(signed=True)>0,o.name
        b.free()
    organise()
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(MASTER),compress=True)
    print('authored',MASTER,len(bpy.data.objects),bpy.app.version_string)
if __name__=='__main__':
    if '--create' not in sys.argv:raise ValueError('Run bake_service.py to export the existing master.')
    create()
