"""Crescent suites. Metres, seam-guided cloth and a winding travel clock.
Run in the Blender 4.5 LTS Python environment. Rebuilding overwrites the source
blend in this directory. Use export_linen.py instead after manual sculpting.
"""
from pathlib import Path
from math import sin, cos, pi, sqrt, exp, hypot, atan2, tau
import bpy
from mathutils import Vector
import numpy as np

here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.threads_mode='FIXED'
scene.render.threads=1
bpy.context.preferences.filepaths.save_version=0
scene['工艺说明']='长轴从床头到床脚，织纹用裁片展开米制 UV。裁片、绲条、填芯和时针分件。离线导出使用视口级别，细分保留给精修。'
scene['站位']='床组中心 X=-5.61，双汀两床偏移 ±0.922。柜面 0.691，旅钟轮心距柜面 0.154。'
def clamp(t):return min(1,max(0,t))
def mix(a,b,t):return a+(b-a)*t
def smooth(a,b,t):
    u=clamp((t-a)/(b-a));return u*u*(3-2*u)
def bell(t):return 0 if abs(t)>3.7 else exp(-t*t)
def lin(a,b,n):return [mix(a,b,i/n) for i in range(n+1)]
def world(p):return p[0],-p[2],p[1]
def channel(c):
    x=c/255.
    return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
def make_image(name,data):
    h,w,_=data.shape
    im=bpy.data.images.new(name,width=w,height=h,alpha=True,float_buffer=False)
    im.colorspace_settings.name='Non-Color'
    im.alpha_mode='CHANNEL_PACKED'
    im.pixels.foreach_set((np.clip(np.round(data*255),0,255)/255.).astype('f').ravel())
    im.update();im.pack();im.use_fake_user=True
    return im

def textiles():
    # One tile represents a 72 mm wide linen sample. Alternate over/under,
    # slubs travelling along individual threads and a separate roughness channel.
    n=128
    y,x=np.mgrid[:n,:n]/n
    u=24*x+.04*np.cos(tau*y*3)+.025*np.sin(tau*(y*7-x*2))
    v=24*y-.03*np.sin(tau*x*4)+.018*np.sin(tau*(x*8-y*2))
    p,q=np.cos(tau*u),np.cos(tau*v)
    warp=.5+.5*np.tanh(4*np.cos(pi*u)*np.cos(pi*v))
    nub=np.sin(tau*(3*x+2*y))*.12+np.cos(tau*(x*7+y))*.14
    a=(p+.19*np.cos(tau*(u*2+v)))*warp+(q+.17*np.sin(tau*(2*v-u)))*(1-warp)
    h=.32*a+.105*(p+q)+nub
    dx=np.roll(h,1,1)-np.roll(h,-1,1);dy=np.roll(h,1,0)-np.roll(h,-1,0)
    l=np.sqrt(dx*dx+dy*dy+3.24)
    normals=make_image('平纹 · 法线',np.stack([.5+.5*dx/l,.5+.5*dy/l,.5+.9/l,h*0+1],2))
    rou=make_image('平纹 · 糙度',np.stack([h*0+.96,.87-.080*h-.037*warp,h*0,h*0+1],2))
    # Two colour weft mask, woven tide contours between paired picot borders.
    y,x=np.mgrid[:256,:256]/256
    def stroke(t,w):
        return np.clip((w-abs(t))*256+.5,0.,1.)
    r=np.minimum(y,1-y)
    rim=np.maximum.reduce([stroke(r-.021,.012),stroke(r-.060,.0048),stroke(r-.093,.010)])
    beads=(np.cos(tau*12*x)>.1)*stroke(r-.128,.007)
    a=tau*x
    motif=np.zeros_like(x)
    for i in range(-2,3):
        wave=y-.50-.067*i-.055*np.sin(a+.33*i)-.027*np.sin(2*a+.22*i)
        motif=np.maximum(motif,stroke(wave,.007 if not i else .004)*(1. if not i else .65))
    mirror=np.maximum(stroke(r-.177-.021*np.cos(a*2),.0043),beads)
    m=np.maximum.reduce([rim,mirror*.86,motif*.60])
    brocade=make_image('潮痕 · 提花选纬',np.stack([m,m,m,m*0+1],2))
    return normals,rou,brocade

tex=textiles()
materials={}
def mat(name,srgb,rough=.86,metal=.0,colorway=0,pattern=0):
    pigment=tuple(channel(i) for i in bytes.fromhex(srgb))
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*pigment,1)
    m.metallic=metal;m.roughness=rough;m.use_nodes=True
    m['配色']=colorway;m['提花']=pattern
    nt=m.node_tree;p=nt.nodes.get('Principled BSDF')
    p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
    p.inputs['Base Color'].default_value=m.diffuse_color
    if name.startswith('织'):
        def tile(im,x,y):
            t=nt.nodes.new('ShaderNodeTexImage');t.image=im;t.location=x,y
            return t
        uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='Grain';uv.location=-1080,-360
        scale=nt.nodes.new('ShaderNodeVectorMath');scale.operation='SCALE'
        scale.inputs['Scale'].default_value=1/.072;scale.location=-875,-360
        nt.links.new(uv.outputs[0],scale.inputs[0])
        normal=tile(tex[0],-638,-608);roughness=tile(tex[1],-638,-255)
        for t in (normal,roughness):nt.links.new(scale.outputs[0],t.inputs[0])
        nm=nt.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.38
        nm.uv_map='Grain';nm.location=-296,-608
        nt.links.new(normal.outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],p.inputs['Normal'])
        split=nt.nodes.new('ShaderNodeSeparateColor');split.location=-300,-282
        nt.links.new(roughness.outputs[0],split.inputs[0]);nt.links.new(split.outputs[1],p.inputs['Roughness'])
        if pattern:
            grain=nt.nodes.new('ShaderNodeUVMap');grain.uv_map='Motif';grain.location=-870,190
            bar=tile(tex[2],-638,194);nt.links.new(grain.outputs[0],bar.inputs[0])
            mux=nt.nodes.new('ShaderNodeMixRGB');mux.location=-280,196
            mux.inputs[1].default_value=m.diffuse_color;mux.inputs[2].default_value=(.75,.60,.41,1)
            nt.links.new(bar.outputs[0],mux.inputs[0]);nt.links.new(mux.outputs[0],p.inputs['Base Color'])
    materials[name]=m
    return name

sateen=mat('织 · 燕麦棉缎','f9f4e9')
warm=mat('织 · 海盐本白','ede5d6')
edge=mat('织 · 卡其芯线','c6af90')
thread=mat('织 · 砂金绲条','dec19b')
accent=mat('织 · 潮痕提花','8b614c',colorway=1,pattern=1)
weft=mat('织 · 斜纹衬里','875e47',colorway=1)
peach=mat('织 · 珊瑚提花','b37b58',colorway=2,pattern=1)
bench=mat('织 · 鹅卵石粗麻','e3d5be')
case=mat('旅钟 · 海松漆','225055',.36,.10)
gold=mat('旅钟 · 拉丝黄铜','d1a66a',.315,.51)
silver=mat('旅钟 · 束口铜线','f3d19b',.235,.46)
dark=mat('旅钟 · 蓝钢','254049',.29,.29)
ivory=mat('旅钟 · 贝白珐琅','f7edd9',.34,.045)
coral=mat('旅钟 · 朱红漆','b45339',.43,.07)
rubber=mat('旅钟 · 软脚垫','43392f',.82)

def module(name,key,offset):
    global collection,origin
    collection=bpy.data.collections.new(name);collection['export']=key
    scene.collection.children.link(collection)
    origin=bpy.data.objects.new(name+' · 原点',None);origin.location=world(offset)
    origin.empty_display_size=.14;collection.objects.link(origin)
    origin['坐标']='集合原点只负责样品排布，不进入游戏'
    return collection

def mesh(name,points,faces,m,subd=False,smooth_faces=True):
    # Points are authored in the same right handed frame as the game.
    # UVs belong to each cut, without automatic clamping to 0..1.
    coords=[world(p[0]) for p in points]
    me=bpy.data.meshes.new(name)
    me.from_pydata(coords,[],faces);me.update()
    me.materials.append(materials[m])
    for name_uv,idx in [('Grain',1),('Motif',3)]:
        if idx==3 and len(points[0])<4:continue
        uv=me.uv_layers.new(name=name_uv)
        uv.data.foreach_set('uv',[c for loop in me.loops for c in points[loop.vertex_index][idx]])
    me.uv_layers.active_index=0
    attr=me.attributes.new(name='Contact',type='FLOAT',domain='POINT')
    attr.data.foreach_set('value',[p[2] for p in points])
    if smooth_faces:me.polygons.foreach_set('use_smooth',[True]*len(faces))
    ob=bpy.data.objects.new(name,me);ob.parent=origin
    collection.objects.link(ob)
    if subd:
        mod=ob.modifiers.new('缎面精修 · 保留控制网','SUBSURF')
        mod.levels=0;mod.render_levels=1;mod.show_only_control_edges=True
    return ob

def grid(name,cols,rows,point,m,reverse=False,subd=False):
    N=len(cols)
    arr=[point(x,y) for y in rows for x in cols];faces=[]
    for j in range(len(rows)-1):
        for i in range(N-1):
            k=j*N+i;f=(k,k+1,k+1+N,k+N)
            faces.append(f[::-1] if reverse else f)
    return mesh(name,arr,faces,m,subd)

def cord(name,pts,radius,m,sides=5,closed=False):
    # Parallel transport keeps the yarn from rolling at the corners.
    p=[Vector(q) for q in pts];N=len(p)
    tan=[(p[(i+1)%N]-p[i-1]).normalized() if closed else
         (p[min(N-1,i+1)]-p[max(0,i-1)]).normalized() for i in range(N)]
    u=tan[0].orthogonal().normalized();frames=[u]
    for i in range(1,N):
        u=tan[i-1].rotation_difference(tan[i])@u
        frames.append(u)
    drift=0.
    if closed:
        u=tan[-1].rotation_difference(tan[0])@u
        drift=atan2(tan[0].dot(u.cross(frames[0])),u.dot(frames[0]))
    lens=[0]
    for i in range(N-1+int(closed)):lens.append(lens[-1]+(p[(i+1)%N]-p[i]).length)
    def row(i,j):
        k=i%N;a=tau*j/sides+drift*k/N
        u=frames[k];v=tan[k].cross(u)
        return (p[k]+radius*(cos(a)*u+sin(a)*v),(lens[i],tau*radius*j/sides),.92)
    return grid(name,range(len(lens)),range(sides+1),row,m,True)

def rim(name,p0,p1,material,subd=False):
    # Narrow, independently adjustable facing between two edge loops.
    def point(k,t):
        a=p0[k];b=p1[k]
        return tuple(mix(x,y,t) for x,y in zip(a,b)),(.042*k,.019*t),.81
    grid(name,list(range(len(p0))),[0,1],point,material,False,subd)

def bedding(twin,hi):
    key='twin' if twin else 'king'
    title='双汀' if twin else '湾心'
    width=1.417 if twin else 3.012
    S=width*.5
    col=module(title+(' · 细缎' if hi else ' · 远景'),key+str(int(hi)),(-1.63 if twin else 1.44,0,0 if hi else 5.05))
    col['床架宽']=width;col['床垫顶']=.685
    edge_x=S-.095
    edge_z=2.514
    rx,rz=.143,.151
    # The skirt uses arc length in metres. The two drops meet at a bias
    # gather, not a sum, so the foot corner stops clear of the floor.
    side=[.034,.075,.119,.159,.194,.224,.258,.307,.37,.441,.50,.521] if hi else [.077,.16,.224,.327,.461,.521]
    side=[0]+side
    def radial(t,r):
        a=min(pi/2,t/r)
        return r*sin(a),r*(1.-cos(a))+max(0,t-r*pi/2)
    def sheet(u,l):
        sg=1 if u>=0 else -1
        du=max(0,abs(u)-edge_x);dv=max(0,l-edge_z)
        # A single polar bend, continuous at both tangencies. Pull in the
        # diagonal a little to avoid a long pointed ear. Always move along
        # the local outward vector, so no turned-back normal ridge survives.
        length=hypot(du,dv)
        tx=du/length if length else .0;tz=dv/length if length else .0
        pinch=4*tx*tx*tz*tz
        cloth=length*(1.-.154*pinch*smooth(.10,.38,length))
        rho,h=radial(cloth,rx+(rz-rx)*tz*tz)
        q=h*tx/.44;b=h*tz/.44
        ox=min(edge_x,abs(u))+rho*tx
        beta=atan2(dv,du)
        bias=beta-.89+.095*sin(8*length+sg)
        u0=sg*min(abs(u),edge_x);l0=min(edge_z,l)
        ripple=.009+.012*sin(7.83*l0+.91*sg)+.013*cos(16.2*l0+q)+.016*bell((l0-2.01)/.17)
        tail=.009+.013*cos(13*u0-1.9*b)+.008*sin(25*u0+sg)
        radius=rho+(q*tx*ripple+b*tz*tail)
        radius+=pinch*smooth(.142,.49,length)*(.018*bell((bias+.22)/.32)-.010*bell((bias-.07)/.26)-.007)
        x=min(edge_x,abs(u))+tx*radius
        z=min(edge_z,l)+tz*radius+.012*sin(u0*4.1+l0*.57)*(.3+.7*b)
        # Feather-light crown, displaced fold lips, converging creases pulled
        # from each corner. The long flat centre stays visually quiet.
        t=min(1.,ox/S)
        y=.876+.021*(1.-t**3)-h
        y+=.010*sin(6.3*u+1.51*l)*cos(4.32*l+.26*u)+.004*cos(8.31*u+8.3*l)
        for k,anchor,slant,strength,reach in [(-1,1.19,.40,.027,.37),(1,1.27,.92,.033,.33),
                (-1,1.75,-.9,.022,.47),(1,2.17,-.61,.028,.49),(-1,2.41,.55,.019,.30),
                (1,2.53,.83,.018,.48)]:
            p=edge_x-k*u
            e=(l-anchor-slant*p+.14*p*p)*(.76+.2*cos(6*u))
            y+=strength*bell(p/reach)*(bell(e/.050)-.65*bell((e-.056)/.039))
        # Contact shadow at the edge of the turned-back sheet, under the
        # runner, and across the bearing strip of the front cushion.
        lip=1.156+.019*sin(u*5+.74)+.008*cos(u*11)
        y+=.013*bell((l-lip-.088)/.057)
        y-=.035*bell((l-.766)/.227)
        ao=1.-.16*bell((l-lip)/.063)-.14*bell((l-1.836)/.053)-.16*bell((l-2.401)/.048)
        ao-=.21*bell((l-.836)/.165)+.12*(q+b)+.055*pinch*bell((bias-.05)/.29)
        return (sg*x,y,z),ao
    nc=(27 if twin else 48) if hi else (10 if twin else 18)
    cols=[-edge_x-x for x in side[:0:-1]]+lin(-edge_x,edge_x,nc)+[edge_x+x for x in side[1:]]
    top=lin(.56,1.836,24 if hi else 9)
    stripe=lin(1.836,2.401,11 if hi else 5)
    rows=top+stripe[1:]+lin(2.401,edge_z,3 if hi else 1)[1:]+[edge_z+t for t in side[1:]]
    def bed(u,z):
        p,ao=sheet(u,z)
        return p,(u,z),ao
    grid('羽被 · 三边自然垂布',cols,rows,bed,sateen,True,True)
    # Returning the short edge to the fitted sheet closes the pocket seen
    # obliquely from a nightstand. Fold the ear behind the mattress corner.
    def head_seam(u,t):
        (x,y,z),ao=sheet(u,.56)
        s=1 if u>0 else -1
        fall=smooth(.04,.445,abs(u)-edge_x)
        k=sin(.5*pi*t)
        xx=mix(x,s*min(abs(x),S-.055),1.-cos(.5*pi*t))
        yy=mix(y,min(.675,y-.028),k)
        zz=z-.032*sin(pi*t)+(.069+.024*fall)*t*t
        return (xx,yy,zz),(u,.56-.206*t),ao*(1.-.31*t)
    grid('羽被 · 枕下回折',cols,lin(0,1,5 if hi else 2),head_seam,warm,False,True)
    # Round the lower edge back in, with a contrasting welt on its fold.
    path=[(cols[0],z) for z in rows]+[(u,rows[-1]) for u in cols[1:]]+[(cols[-1],z) for z in rows[-2::-1]]
    hem=[sheet(u,l)[0] for u,l in path]
    lining=[]
    for u,l in path:
        (x,y,z),_=sheet(u,l)
        lining.append((x-.022*(1 if u>0 else -1)*smooth(.17,.49,abs(u)-edge_x),y+.008,z-.019*smooth(.13,.50,l-edge_z)))
    rim('羽被 · 反包暗边',hem,lining,warm)
    if hi:cord('羽被 · 外绲',hem,.006,edge,5)
    # A turned-back cuff with an elliptic lip. The leading edge folds
    # down to the duvet instead of ending in a zero-thickness plane.
    cuff_rows=[(.602,.002),(.638,.046),(.724,.075),(.854,.079),(.955,.063),(1.022,.056),
        (1.068,.061),(1.098,.070),(1.132,.067),(1.153,.055),(1.164,.031),(1.154,.012),(1.133,.002)]
    if not hi:cuff_rows=[cuff_rows[i] for i in (0,2,4,8,10,12)]
    def above(u,l,amp):
        (x,y,z),ao=sheet(u,l)
        a=min(pi/2,max(0,abs(u)-edge_x)/rx)
        extra=smooth(.202,.521,abs(u)-edge_x)
        return (x+(1 if u>0 else -1)*sin(a)*amp,y+amp*cos(a)+extra*.043,z),ao
    def cuff(u,j):
        l,d=cuff_rows[j]
        l+=smooth(.8,1.08,l)*(.019*sin(u*5+.74)+.008*cos(u*11))
        d*=1.-.57*bell((l-.737)/.14)
        d+=.010*cos(14*u+6*l)*smooth(.0,.064,d)
        p,ao=above(u,l,d)
        return p,(u,j*.049),min(.997,ao+.125)
    grid('折返 · 双层被口',cols,range(len(cuff_rows)),cuff,warm,True,True)
    if hi:
        for j in (5,7):cord('折返 · 双滚针',[cuff(u,j)[0] for u in cols],.0046,thread)
    # The woven counterpane shares its cut grid with the sheet underneath.
    # This prevents depth fighting on folds in both quality levels.
    def throw(u,l):
        t=(l-1.836)/.565
        p,ao=above(u,l,.026+.006*cos(3.14*t*4)*cos(5*u))
        x,y,z=p
        end=smooth(.28,.52,abs(u)-edge_x)
        return (x,y-end*.078,z),(u,l),min(1.,.11+ao),(u/.543+.5,t)
    grid('床旗 · 潮痕斜纹',cols,stripe,throw,accent,True,True)
    for sl in (stripe[0],stripe[-1]):
        lip=[throw(u,sl)[0] for u in cols]
        rim('床旗 · 内翻边',lip,[above(u,sl,.001)[0] for u in cols],weft)
        if hi:cord('床旗 · 鱼骨边',lip,.0048,thread,4)
    if hi:
        for u in (cols[0],cols[-1]):
            # Pin each fringe knot to the actual piecewise-linear selvedge.
            for j in range(17):
                idx=(j+.52)/17*11;lo=int(idx)
                a,b=(throw(u,stripe[i])[0] for i in (lo,lo+1))
                x,y,z=[mix(p,q,idx-lo) for p,q in zip(a,b)]
                v=.009*sin(j*12.9)+.004
                cord('旗穗 · 两股捻纱',[(x,y+.001,z),(x+.004,y-.019,z+.002),
                      (x+v,y-.042,z-.003),(x+v*.7,y-.063-.011*cos(j*7),z-.005)],.0045,thread,4)
    # Bedding and weights for pillow crowns. The pillow below the runner
    # is compressed along the lower seam and displaced by its neighbour.
    for hand in ([1] if twin else [-1,1]):
        center=0 if twin else .682*hand
        for layer,(width,height,depth,z,bottom,tilt,skin) in enumerate([
            (1.114 if twin else 1.303,.753,.362,-.001,.655,.333,warm),
            (.975 if twin else 1.162,.658,.313,.294,.657,.358,sateen),
            (.644 if twin else .685,.504,.286,.625,.838,.344,accent if hand==1 else peach)]):
            cx=center if layer<2 else (.029 if twin else .449*hand)
            a=hand*(.059 if layer==2 else -.021)
            lean=hand*(.043 if layer==2 else -.014)
            if twin:lean*=-.79
            def shell(u,v,f):
                edge_weight=max(.0,(1.-abs(u)**3.5)*(1.-abs(v)**2.66))
                fill=edge_weight**.51
                # Pinched corners and short grain-aligned fan folds at the seam.
                uu=abs(u);vv=abs(v)
                corner=uu**3*vv**2
                x=(u*(.948+.052*v*v)+.024*(v*v-.33)*hand)*width*.5
                y=(v*(.919+.081*u*u)+.017*sin(5*u+.52*layer))*height*.5
                gathering=.012*sin(6*u+4*v+hand)*vv**3+.008*sin(5*v-3*u)*uu**2
                tuck=.053*bell((u-.19*hand)/.48)*bell((v-.16)/.41)*fill
                creases=.0
                for sx,sy,sk in [(-1,-1,.66),(1,1,.75),(1,-1,.88),(-1,1,.5)]:
                    dx=1.-sx*u;dy=1.-sy*v
                    e=(dx-(dy+.027)*sk)*1.34
                    creases+=.042*bell(e/.12)*bell((dy-.18)/.34)*smooth(0,.16,dy)
                p=fill*(depth*.5+.009*cos(5*u+v)-creases)
                p-=tuck*(.69 if layer!=2 else .43)
                dz=f*p+gathering+.031*corner*sin(2*u+5*v+layer)
                y0=bottom+height*.5+y*cos(tilt)+dz*sin(tilt)+lean*x
                y0=max(bottom+.009*corner,y0)
                z0=z+dz*cos(tilt)-y*sin(tilt)-a*x
                occl=.69+.31*smooth(-1.,-.30,v)
                occl*=.71+.29*smooth(.0,.31,fill)
                if layer<2 and f>0:
                    occl*=1.-.23*bell((v+.046)/.80)*bell((u+(0 if twin or not layer else .26*hand))/.67)
                if layer==2 and f<0:occl*=.72
                return (cx+x,y0,z0),((u+.5)*width*.5,v*height*.5),occl,(.5+u*.5,.5+v*.5)
            # Sine-spaced rows cluster the control loops at the edge.
            U=[sin(pi*t/2) for t in lin(-1,1,20 if hi else 10)]
            V=[sin(pi*t/2) for t in lin(-1,1,16 if hi else 7)]
            for f in (-1,1):
                grid(('靠枕','睡枕','腰枕')[layer]+(' · 面片' if f>0 else ' · 背片'),U,V,
                     lambda u,v:shell(u,v,f),skin if f>0 or layer<2 else weft,f<0,True)
            if hi:
                seam=[(u,-1) for u in U[:-1]]+[(1,v) for v in V[:-1]]+[ (u,1) for u in U[:0:-1]]+[(-1,v) for v in V[:0:-1]]
                piping=cord('枕边 · 夹芯绲条',[shell(u,v,0)[0] for u,v in seam],.0061 if layer==2 else .0052,thread if layer==2 else edge,5,True)
                if twin and layer==2:piping['腰枕绲边']=True
    # Upholstered foot stool. The wooden serving tray on the king rests
    # on a flat bearing patch. Footing and collision stay in gateway10.
    half=.6455 if twin else 1.406
    mid=3.465 if twin else 3.519
    floor=.187 if twin else .1855;top=.505 if twin else .544
    span=.357 if twin else .3655
    arcs=[];n=5 if hi else 2
    radius=.126
    for i in range(4):
        cx=(1 if i in (0,3) else -1)*(half-radius)
        cz=(1 if i in (0,1) else -1)*(span-radius)
        for j in range(n+1):
            arcs.append((cx,cz,pi*.5*(i+j/n)))
        k=16 if hi else 5
        if i in (0,2):
            for j in range(1,k):
                arcs.append((cx*(1-2*j/k),cz,pi*.5*(i+1)))
    arcs.append(arcs[0])
    tiers=[(floor,-.067),(floor+.034,-.017),(floor+.073,.0),(top-.075,.009),
       (top-.051,.001),(top-.043,-.008),(top-.033,-.005),(top-.014,-.026),(top,-.067)]
    if not hi:tiers=[tiers[i] for i in [0,2,4,8]]
    def stool(i,j):
        x,z,a=arcs[i];y,d=tiers[j];rad=radius+d
        x+=rad*cos(a);z+=rad*sin(a)
        return (x,y,z+mid),(i*.076,y),.67+.27*smooth(floor,top,y)-(.16 if hi and j==5 else 0)
    grid('脚榻 · 浮边软包',range(len(arcs)),range(len(tiers)),stool,bench,True)
    for row in [0,len(tiers)-1]:
        points=[stool(i,row) for i in range(len(arcs)-1)]
        arr=[(v[0],(v[0][0],v[0][2]),v[2]) for v in points]
        arr.append(((0,tiers[row][0],mid),(0,mid),.98))
        faces=[(len(arr)-1,i,(i+1)%(len(arr)-1)) for i in range(len(arr)-1)]
        mesh('脚榻 · 上下裁片',arr,[f[::-1] for f in faces] if row else faces,bench)
    if hi:cord('脚榻 · 缩缝滚边',[stool(j,5)[0] for j in range(len(arcs)-1)],.007,edge,5,True)

def clock():
    module('床侧 · 铜壳旅钟','clock',(3.38,.845,.49))
    # Dial lies in XY. A profiled body, two concentric chamfered rings,
    # separate crystal seat and stepped plinth support the winding crown.
    def turn(name,profile,m,x=0,y=0,z=0,upright=False,sides=48):
        length=[.0]
        for i in range(1,len(profile)):
            a,b=profile[i-1],profile[i];length.append(length[-1]+hypot(b[0]-a[0],b[1]-a[1]))
        def ring(i,j):
            r,h=profile[j];a=tau*i/sides
            p=(x+r*cos(a),y+h,z-r*sin(a)) if upright else (x+r*cos(a),y+r*sin(a),z+h)
            return p,(a*.073,length[j]),.945
        grid(name,range(sides+1),range(len(profile)),ring,m)
    def disk(name,r,h,m,sides=48,flip=False,x=0,y=0):
        pts=[((x+r*cos(a),y+r*sin(a),h),(r*cos(a),r*sin(a)),.969)
             for a in [tau*i/sides for i in range(sides)]]
        pts.append(((x,y,h),(0,0),.989))
        faces=[(sides,i,(i+1)%sides) for i in range(sides)]
        mesh(name,pts,[f[::-1] for f in faces] if flip else faces,m)
    def rod(name,a,r0,r1,w,h,d,m):
        u,v=sin(a),cos(a)
        pts=[]
        for depth in (h,h+d):
            for r,s in ((r0,-w),(r0,w),(r1,w*.8),(r1,-w*.8)):
                pts.append(((r*u+s*v,r*v-s*u,depth),(s,r+depth),.972))
        faces=[(3,2,1,0),(4,5,6,7)]+[(j,(j+1)%4,4+(j+1)%4,4+j) for j in range(4)]
        mesh(name,pts,faces,m,False,False)
    turn('烟青钟背',[(.089,-.060),(.102,-.059),(.115,-.052),(.120,-.039),(.121,.022),(.116,.032)],case)
    disk('压盖',.089,-.060,dark,flip=True)
    turn('包金斜面',[(.116,.020),(.122,.022),(.124,.025),(.124,.037),(.121,.043),(.114,.049),(.111,.048),(.107,.044),(.107,.033)],gold,sides=64)
    turn('车花圈',[(.109,.044),(.108,.046),(.105,.045),(.104,.032)],silver,sides=64)
    turn('盘缘阴角',[(.105,.036),(.104,.034),(.101,.029)],dark,sides=64)
    disk('贝白盘面',.105,.0308,ivory,sides=64)
    turn('分钟刻度边',[(.089,.0313),(.0884,.0313)],gold,sides=64)
    turn('细金环',[(.080,.0312),(.0794,.0312)],gold,sides=64)
    for i in range(60):
        hr=i%5==0;big=i%15==0
        rod('时标' if hr else '分标',tau*i/60,.078 if big else .083 if hr else .094,.098,
            .0038 if big else .0021 if hr else .00078,.0311,.0019 if hr else .0007,dark if hr else gold)
    # Compass rose and a low relief of the inlet under the hands.
    for j in range(3):
        ps=[(.0035*i,-.043+j*.004+.00138*cos(i*.85+.38*j),.03138) for i in range(-7,8)]
        cord('水波铭牌',ps,.00065,case,4)
    for i in range(4):
        a=i*pi/2;X,Y=sin(a),cos(a)
        pts=[((X*u+Y*v,.049+Y*u-X*v,.03124),(u,v),1.) for u,v in [(.002,-.004),(.002,.004),(.013,.0)]]
        mesh('四芒星',pts,[(0,1,2)],gold)
    for s in [-1,1]:
        x=.061*s
        turn('莲座',[(.030,-.151),(.033,-.146),(.033,-.141),(.023,-.137),(.017,-.129),(.015,-.119),(.020,-.104),(.023,-.096)],gold,x=x,upright=True,sides=24)
        turn('静音脚',[(.029,-.154),(.029,-.150)],rubber,x=x,upright=True,sides=24)
    turn('调时冠',[(.012,.118),(.010,.126),(.017,.129),(.017,.137),(.014,.139),(.001,.139)],gold,upright=True,sides=24)
    turn('轴芯',[(.007,.031),(.006,.040),(.008,.041),(.006,.044),(.001,.044)],gold,sides=24)
    disk('红玛瑙',.003,.0443,coral,sides=20)
    for key,h,length,w,m,pose in [('hour',.0344,.057,.0048,dark,-1.04),('minute',.0377,.079,.0028,case,.93)]:
        module('旅钟 · '+('时针' if key=='hour' else '分针'),key,(3.38,.845,.49))
        origin.rotation_euler.y=pose
        rod('蓝钢指针',0,-.015,length,w,h,.00154,m)
        rod('槽内填金',0,.010,.84*length,w*.34,h+.00155,.00012,silver)
        if key=='minute':rod('珊瑚色计时尖',0,length-.013,length+.004,w*.73,h+.00155,.00012,coral)
def flower_vessel():
    module('床侧 · 汀青釉白兰','porcelain',(3.063,.691,.219))
    glaze=mat('花器 · 汀青积釉','408997',.28,.03,colorway=3)
    milk=mat('花器 · 月白釉','cee0cf',.25,.02,colorway=3)
    ink=mat('花器 · 釉中钴线','2d6574',.27,.02,colorway=3)
    body=mat('花器 · 露胎圈足','a78e79',.74)
    throat=mat('花器 · 内膛','194149',.48)
    twig=mat('白兰 · 柔梗','45673d',.79)
    leaf_colors=[mat('白兰 · 新叶','7f9a61',.65),mat('白兰 · 成叶','3c7058',.64)]
    base=mat('白兰 · 花萼','c49343',.51)
    petals=[mat('白兰 · 暖心','ffebbe',.71),mat('白兰 · 乳白','fff5df',.76)]
    # Each row stores radius, height and glaze depth. The silhouette uses
    # a rounded shoulder, separate foot and a return surface inside the neck.
    def pot(name,profile,skin,n=48,wheel=.0):
        lengths=[0.]
        for i in range(len(profile)-1):
            a,b=profile[i:i+2]
            lengths.append(lengths[-1]+hypot(b[0]-a[0],b[1]-a[1]))
        def point(j,i):
            r,h,c=profile[i]
            u=tau*j/n
            band=sin(tau*h*32+cos(4*u)*.17)
            rr=r*(1+wheel*(.0038*cos(3*u+.7)+.0041*band+.003*cos(5*u+h*18)))
            tone=c*(1+wheel*(.036*band+.022*sin(3*u+.68)*cos(h*17)))
            return (rr*cos(u),h,-rr*sin(u)),(j/n*.624,lengths[i]),tone
        grid(name,range(n+1),range(len(profile)),point,skin,False,True)
    pot('圈足 · 素胎',[(.048,.003,.46),(.053,0,.64),(.060,0,.68),(.062,.003,.81),(.061,.011,.89)],body)
    pot('下腹 · 窑变青',[(.060,.009,.36),(.061,.012,.41),(.068,.015,.447),(.076,.022,.54),
       (.085,.030,.635),(.093,.042,.725),(.099,.057,.778),(.103,.074,.808),(.104,.091,.849),
       (.103,.106,.904),(.098,.12,.932),(.092,.133,.953),(.084,.144,.978),(.076,.153,.991),
       (.065,.162,.975),(.055,.171,.95),(.047,.179,.90),(.042,.186,.86),(.038,.194,.79),
       (.036,.203,.76),(.035,.218,.80),(.035,.231,.89)],glaze,wheel=1)
    pot('肩釉 · 月白收口',[(.0354,.225,.73),(.0354,.229,.81),(.0354,.234,.87),(.0358,.238,.9),
       (.038,.242,.93),(.040,.245,.978),(.040,.248,.976),(.038,.251,.947),
       (.033,.251,.944),(.031,.248,.87),(.030,.242,.661),(.030,.231,.463)],milk)
    pot('口沿 · 金彩',[(.0395,.246,1),(.0406,.247,1),(.0406,.248,.997),(.0395,.249,.985)],gold)
    pot('肩部 · 晕线',[(.0358,.198,.78),(.0375,.2,.97),(.0368,.204,.914),(.0356,.205,.793)],ink)
    pot('瓶口 · 内壁',[(.0301,.233,.63),(.0297,.225,.53),(.030,.206,.28),(.036,.178,.2),(.001,.177,.18)],throat,n=32)
    # Slender branching stems. All leaves begin on a sampled point of the
    # stem and have both a twisted midrib and a curved, tapering margin.
    stems=[
       [(0,.188,.002),(-.011,.246,.003),(-.031,.351,-.008),(-.068,.463,-.023),(-.117,.544,-.037)],
       [(.007,.186,-.002),(.006,.246,.005),(.034,.317,.012),(.068,.385,.053),(.082,.457,.077)],
       [(-.005,.194,0),(.002,.259,-.01),(.009,.36,-.041),(.035,.474,-.07),(.063,.507,-.088)]]
    for idx,path in enumerate(stems):
        cord('白兰 · 弧形花枝',path,.0037 if idx!=2 else .00295,twig,6)
        for n,(node,angle,L,spread,lift) in enumerate([
            (2,idx*2.23+.18,.133,.039,.072),(2,idx*2.14+2.931,.119,.033,.045),
            (3,idx*2.2+3.503,.082,.024,.057)]):
            anchor=Vector(path[node])
            right=Vector((cos(angle),0,sin(angle)))
            across=Vector((-sin(angle),.25*cos(angle),cos(angle)))
            def blade(v,t):
                amp=(.023+.977*sin(pi*t)**.74)*spread
                p=anchor+right*(L*t)+across*amp*v
                p.y+=lift*t+.033*sin(pi*t)-.012*(1.-abs(v))*sin(pi*t)+v*.013*sin(4*t+idx)*sin(pi*t)
                return p,(spread*v,L*t),.64+.23*t+.13*(1.-abs(v))
            grid('白兰 · 披针叶',lin(-1,1,4),lin(0,1,7),blade,leaf_colors[(idx+n)%2],False,True)
            cord('白兰 · 主脉',[blade(0,i/7)[0] for i in range(8)],.00081,leaf_colors[0],4)
        # Six overlapping petals with tips opening toward the window.
        ctr=Vector(path[-1])
        normal=Vector([(-.6,.37,.71),(.31,.28,.88),(.36,.85,.38)][idx]).normalized()
        a=normal.orthogonal().normalized();b=normal.cross(a)
        for j in range(6):
            angle=j*tau/6+idx*.71
            heading=cos(angle)*a+sin(angle)*b
            side=normal.cross(heading)
            size=(.050+.005*sin(j+.61*idx))*(.73 if idx==2 else 1.)
            def petal(t,v):
                breadth=(.055+.945*sin(pi*t)**.68)*size*.385
                q=ctr+heading*(t*size)+side*(v*breadth+t*t*size*.19)
                q+=normal*(size*(.22*t+.393*sin(2.7*t)+.065*sin(j*1.5)*t+.05*v*v+.09*v*sin(pi*t)))
                return q,(size*t,breadth*v),.58+.38*smooth(.03,.68,t)
            grid('白兰 · 花瓣',lin(0,1,6),lin(-1,1,4),petal,petals[int(j%3!=0)],False,True)
        cord('白兰 · 花心',[ctr,ctr+.019*normal,ctr+.025*normal],.0067,base,8)

flower_vessel()

for hi in (True,False):
    for twin in (True,False):bedding(twin,hi)
clock()
def tailor_twin_side():
    # A single shape value drives both independent LOD cuts. The two
    # colourways share GPU geometry. Only the clock-side bed uses the key.
    for c in bpy.data.collections:
        if c.get('export') not in ('twin0','twin1'):continue
        for ob in c.objects:
            if ob.type!='MESH':continue
            pillow=ob.name.startswith('腰枕') or ob.get('腰枕绲边',False)
            drape=ob.name.startswith(('羽被','床旗','旗穗')) and not ob.name.startswith('羽被 · 枕下')
            if not (pillow or drape):continue
            ob.shape_key_add(name='Basis',from_mix=False)
            key=ob.shape_key_add(name='近侧 · 晚潮',from_mix=False)
            key.value=0.
            ob['裁片组']='腰枕' if pillow else '被尾'
            for pt,src in zip(key.data,ob.data.vertices):
                x,y,z=src.co.x,src.co.z,-src.co.y
                if pillow:
                    # Turn toward the centre, let the lower band bear into
                    # the folded cotton. Both faces and the cord share a pivot.
                    a=-.060;b=.056
                    X=x-.029;Y=y-1.09;Z=z-.625
                    u=cos(a)*X+sin(a)*Z;w=cos(a)*Z-sin(a)*X
                    x=.029+.041+u*cos(b)-Y*sin(b)
                    y=1.09-.009+u*sin(b)+Y*cos(b)
                    z=.625+w
                elif z>1.29:
                    # A continuous displacement field over the duvet, welt,
                    # overlay and every fringe end. Keep the support footprint.
                    k=smooth(1.29,2.36,z)
                    w=smooth(-.15,.742,x)
                    lip=x-.328+.56*(z-2.415)
                    crease=.025*bell(lip/.121)-.013*bell((lip+.146)/.092)
                    side=bell((z-1.911-.17*(x-.44))/.226)
                    drape=(.052-.148*w)*max(0,.871-y)
                    y+=k*(drape+crease)-.015*side*w
                    z+=.022*k*w+.013*side*w
                pt.co=world((x,y,z))

tailor_twin_side()

for area in bpy.context.screen.areas if bpy.context.screen else []:
    if area.type=='VIEW_3D':
        for space in area.spaces:
            if space.type=='VIEW_3D':
                space.region_3d.view_location=(0,-2,.58)
                space.region_3d.view_distance=6.75
                space.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(here/'湾心·潮痕寝具与旅钟.blend'),compress=True)
print('Blender',bpy.app.version_string,'| objects',len(bpy.data.objects),'| textures',[(i.name,list(i.size)) for i in tex])
