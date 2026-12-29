"""蝶汀谷。Blender 4.5 LTS，单位米，成组坐标原点为植株或积叶落点。
低负载背景建模，无渲染。build 为原始制版，export 为手工修订后的复导。
"""
import os
for name in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS','NUMEXPR_NUM_THREADS','BLENDER_THREADS'):
    os.environ[name]='1'
from pathlib import Path
import base64, json, struct, sys, math
from math import sin, cos, pi, sqrt
import bpy
from mathutils import Vector, Matrix
D=Path(__file__).resolve().parent
ART=D/'一叶溪·泥汀与露根.blend'
SNAPSHOT=D.parent/'bank103.js'
KEYS=('浅露根','蒲苇须','黄栌叶','青纹砾')
def configure():
    assert bpy.app.version[:2]==(4,5), bpy.app.version_string
    s=bpy.context.scene
    s.render.threads_mode='FIXED'
    s.render.threads=1
    s.unit_settings.system='METRIC'
    s.unit_settings.length_unit='CENTIMETERS'
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.view.show_splash=False
    return s

def linear(c):
    return ((c+.055)/1.055)**2.4 if c>.04045 else c/12.92
def rgb(h):
    return Vector(tuple(linear((h>>i & 255)/255) for i in (16,8,0)))

PAINT={}
def paint(name,h,kind,rough):
    if name in PAINT: return PAINT[name]
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m['class']=kind
    m.diffuse_color=(*rgb(h),1)
    m.roughness=rough
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=rough
    col=m.node_tree.nodes.new('ShaderNodeVertexColor')
    col.layer_name='溪色'
    col.location=(-470,245)
    m.node_tree.links.new(col.outputs['Color'],bs.inputs['Base Color'])
    PAINT[name]=m
    return m

# Each child retains a gridded profile, point colours and explicit flow UVs.
# A one-step preview subdivision is left live on the fairing control cages.
def grid(parent,name,rows,mat,closed=False,fair=False):
    n=len(rows[0]);p=[];f=[];uv=[];c=[]
    for i,row in enumerate(rows):
        assert len(row)==n
        for j,(pt,col) in enumerate(row):
            p.append(pt)
            c.append((*col,1))
            if i and (closed or j+1<n):
                k=i*n+j;b=i*n+(j+1)%n
                f.append((k-n,b-n,b,k))
                m=n if closed else n-1
                uv.extend(((j/m,(i-1)/(len(rows)-1)),((j+1)/m,(i-1)/(len(rows)-1)),
                           ((j+1)/m,i/(len(rows)-1)),(j/m,i/(len(rows)-1))))
    m=bpy.data.meshes.new(name)
    m.from_pydata(p,[],f)
    m.materials.append(mat)
    u=m.uv_layers.new(name='纹理走向')
    for a,b in zip(u.data,uv): a.uv=b
    attr=m.color_attributes.new(name='溪色',type='FLOAT_COLOR',domain='POINT')
    for a,b in zip(attr.data,c): a.color=b
    for poly in m.polygons: poly.use_smooth=True
    m.update()
    ob=bpy.data.objects.new(name,m)
    parent.users_collection[0].objects.link(ob)
    ob.parent=parent
    if fair:
        d=ob.modifiers.new('细分圆润 · 预览','SUBSURF')
        d.levels=d.render_levels=1
        d.show_viewport=d.show_render=False
        d.uv_smooth='PRESERVE_BOUNDARIES'
    return ob

# A variable oval cord loft. Parallel-transport frames hold the fluted ribs in
# place where a taproot turns below the ground. The buried ends stay open.
def cord(par,name,points,h,facets=5,flute=.13,kind=0):
    mat=paint('泥褐 · 湿根' if kind==0 else '芦黄 · 断梗',h,kind,.68 if kind==0 else .77)
    path=[Vector(p[:3])*.001 for p in points]
    rows=[];up=Vector((0,0,1))
    for i,pt in enumerate(path):
        t=i/(len(path)-1);r=points[i][3]*.001
        d=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        x=up.cross(d)
        if x.length<1.e-4: x=Vector((1,0,0))
        x.normalize()
        up=d.cross(x).normalized()
        row=[]
        for j in range(facets):
            a=2*pi*j/facets+.3*sin(t*3.1)+.25
            e=pt+r*(x*cos(a)+up*.87*sin(a))*(1+flute*sin(3*a+3.6*t))
            wet=max(0,min(1,(e.z+.009)/.040))
            tint=rgb(h)*(.44+.64*wet)*(.87+.17*sin(2*a-.75*t)+.096*cos(4*i))
            row.append((e,tint))
        rows.append(row)
    grid(par,name,rows,mat,True,True)

# Unequal blade hems, folded midrib, rolled shoulders and an upturned point.
# Dimensions and paths use millimetres here, independent of unit preferences.
def litter(par,idx,pos,angle,length,width,h,style=0):
    mat=paint(['榛黄 · 落叶','赭石 · 卷叶','灰绿 · 旧叶'][style],h,1,.79)
    tangent=Vector((cos(angle),sin(angle),0));normal=Vector((-sin(angle),cos(angle),0))
    foot=Vector(pos)
    styles=[
       [(-4,1.3,1.8),(-2,6,7),(-1,13,13),(1,18,16),(3,19,14),(6,13,10),(9,7,5),(12,.8,.7)],
       [(0,1.6,1.3),(3,11,8),(6,13,15),(9,9,15),(10,15,12),(9,10,8),(5,5,7),(0,.7,1.1)],
       [(0,2,1.8),(1,5,6),(1,9,8),(0,11,9),(-2,9,8),(-5,7,6),(-10,4,3),(-18,.45,.4)]]
    heights=([1,-1,0,2.5,1.6,3,6,10],[0,2,5.5,9,15,23,31,34],[6,2,1,-.8,0,2,2.5,7])[style]
    rows=[]
    for i,(s,w1,w2) in enumerate(styles[style]):
        t=i/7
        cen=foot+length*t*tangent+normal*s*.7
        cen.z+=heights[i]
        row=[]
        for j,k in enumerate((-1,-.14,0,.14,1)):
            lateral=k*(w1 if k<0 else w2)*width
            twist=(.13+.24*style)*sin(5*t+style)
            lift=abs(lateral)*(.27+.07*sin(7*t))+.28*sin(pi*t)
            a=cen+normal*lateral+tangent*(abs(lateral)*(.22-.63*t))
            a.z+=lateral*twist+lift+.85*(j==2)-.43*(j in (1,3))
            tone=rgb(h)*(.8+.28*t+.11*sin(3*i+j+style))
            if j==2: tone=tone.lerp(rgb(0xdeae63),.39)
            if j==0 or j==4: tone*=.76+.27*sin(t*7)
            row.append((a*.001,tone))
        rows.append(row[::-1]) # reverse side order for upward-facing normals
    grid(par,'皱叶 %02d'%idx,rows,mat,False,True)
    q=foot-19*tangent
    grip=foot-9*tangent+1.5*normal
    stem=[(*q[:2],q.z-3,1.1),(*grip[:2],grip.z+4.3,1.6),
          (*foot[:2],foot.z+max(3.2,heights[0]),1.75),
          (*(foot+length*.16*tangent)[:2],foot.z+heights[1]+.4,.9)]
    cord(par,'叶柄 %02d'%idx,stem,0x9c743f,4,.05,3)

# Stream-rounded schist. The heel, eroded notch, sloping top and the pinched
# distal end are lofted from independently keyed contours, without primitives.
def scree(par,idx,x,y,size,yaw,h,family=0):
    mat=paint('水洗 · 云母片岩' if family==0 else '清褐 · 砂砾',h,2,.47 if family==0 else .58)
    outline=([(46,2),(40,15),(27,24),(4,31),(-26,24),(-46,12),(-51,-1),(-38,-20),(-23,-25),(-4,-24),(23,-21),(43,-12)],
             [(39,8),(25,24),(4,26),(-18,24),(-28,20),(-40,3),(-30,-11),(-17,-22),(-4,-28),(20,-19),(29,-12),(36,-9)])[family]
    steps=([(-38,.76,.64,0,5),(-9,1,1,0,0),(12,.99,.92,0,1),(21,.89,.84,-1,3),(28,.64,.62,-5,0),(31,.37,.29,-8,-1)],
           [(-31,.51,.65,-5,1),(-4,1,1,1,0),(13,.95,.91,4,-2),(24,.81,.77,7,-4),(34,.61,.5,10,-5),(37,.28,.31,9,-5)])[family]
    rows=[];scale=size*.001
    for k,(z,c,d,u,v) in enumerate(steps):
        row=[]
        for j,(a,b) in enumerate(outline):
            A=a*c+u+1.68*sin(1.37*j+k*.807)
            B=b*d+v+1.1*sin(k*.47-j)
            H=z+.111*A-.087*B+1.62*sin(j-2*k)
            sx=x*.001+scale*(A*cos(yaw)-B*sin(yaw))
            sy=y*.001+scale*(A*sin(yaw)+B*cos(yaw))
            tone=rgb(h)*(.46+.59*max(0,min(1,(H+7)/33)))*(.97+.115*sin(j+k*.7))
            if k==2: tone=tone.lerp(rgb(0x8f7751),.16)
            row.append(((sx,sy,H*scale),tone))
        rows.append(row)
    # Close the cap with a triangulated fan. The separated bottom is buried.
    ob=grid(par,'滩砾 %02d'%idx,rows,mat,True)
    import bmesh
    mesh=ob.data
    bm=bmesh.new()
    bm.from_mesh(mesh);bm.verts.ensure_lookup_table()
    top=[bm.verts[i] for i in range(len(bm.verts)-len(outline),len(bm.verts))]
    center=bm.verts.new(sum((v.co for v in top),Vector())/len(top)+Vector((0,0,.0012*size)))
    attr=bm.verts.layers.float_color['溪色']
    center[attr]=(*rgb(h)*1.08,1)
    layer=bm.loops.layers.uv['纹理走向']
    for i,a in enumerate(top):
        b=top[(i+1)%len(top)]
        f=bm.faces.new([a,b,center])
        f.smooth=True
        for l in f.loops:
            xy=l.vert.co-center.co
            l[layer].uv=(.5+xy.x/(.062*size),.5+xy.y/(.062*size))
    bm.to_mesh(mesh);bm.free();mesh.update()

def assemble():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=configure()
    s.name='蝶汀谷 · 一叶溪'
    s['单位']='尺寸为米。每组原点是泥面接触点，根簇对准蒲苇的生长中心。'
    s['方向']='局部 X 为沿岸方向，Y 为水侧，Z 向上。组间距只为方便编辑。'
    for i,key in enumerate(KEYS):
        name='%02d · %s'%(i+1,key)
        c=bpy.data.collections.new(name)
        s.collection.children.link(c)
        p=bpy.data.objects.new(name,None)
        p.empty_display_type='CIRCLE'
        p.empty_display_size=.027
        p.location=(.58*((i%2)-.5),.54*((i//2)-.5),0)
        p['bankId']=i
        c.objects.link(p)
        if i==0:
            cord(p,'带节根茎',[(32,-42,-19,16),(18,-29,7,20),(4,-11,21,23),(-4,7,25,19),(-25,26,19,17),(-57,46,17,14),(-75,66,20,12),(-87,77,13,8),(-107,84,-13,5)],0x866438,7)
            cord(p,'分根 · 长', [(-14,19,12,10),(-42,37,24,9),(-48,63,17,7),(-66,95,12,6),(-65,114,4,4),(-87,139,-8,2)],0xa27a4b)
            cord(p,'分根 · 侧', [(0,-9,18,15),(29,6,12,12),(57,19,15,8),(73,9,11,6),(91,7,-11,4)],0x916844)
            cord(p,'须根 · 湿梢',[(23,0,17,6),(38,32,8,5),(31,49,6,4),(44,66,-6,2)],0xb08a56)
            cord(p,'折茎',[(5,23,-11,9),(10,20,22,7),(19,14,37,6),(38,16,47,5),(45,14,46,4)],0x9f8b50,5,.07,3)
            litter(p,0,(-28,-26,0),2.92,139,1.04,0xb57c37,0)
            scree(p,0,54,-46,.76,-.64,0x7a745d)
        elif i==1:
            cord(p,'风干外鞘',[(-41,-34,-12,12),(-32,-17,10,13),(-16,-9,31,16),(-2,3,36,14),(21,11,22,11),(31,21,16,9),(45,56,5,6),(68,64,-14,3)],0x8b7341,7)
            cord(p,'根茎 · 伏生',[(-1,0,23,15),(-15,19,28,12),(-39,36,15,9),(-73,53,12,6),(-87,83,6,4),(-108,84,-8,3)],0xac834e)
            cord(p,'根须 · 分枝',[(-48,38,16,6),(-76,30,9,4),(-91,19,6,3),(-112,21,-6,2)],0x7c5833)
            cord(p,'根须 · 横条',[(17,9,20,10),(41,9,18,8),(72,-6,8,5),(94,-11,-10,3)],0x947449)
            cord(p,'根须 · 垂梢',[(-2,5,26,9),(2,31,19,6),(-16,56,13,4),(-8,82,8,3),(-11,102,-8,1.5)],0xaa8059)
            litter(p,0,(37,-33,0),-.31,129,.94,0x91823d,2)
            litter(p,1,(61,28,0),.55,112,1.16,0xc48231,1)
        elif i==2:
            litter(p,0,(-67,-21,0),.28,179,1.75,0xce943a,0)
            litter(p,1,(-83,-13,0),1.17,124,1.47,0xa65e30,1)
            litter(p,2,(34,41,.3),2.96,146,1.18,0x938942,2)
            cord(p,'断苇横枝',[(-34,-85,-8,3),(-17,-67,4,4),(36,-23,11,4),(65,-8,15,3.8),(88,12,17,3.4),(136,36,1,2),(152,65,-7,1.5)],0xb28a54,5,.1,3)
            scree(p,0,-2,-73,1.03,-.83,0x948067,1)
            scree(p,1,-68,-72,.6,1.53,0x777465)
        else:
            scree(p,0,-29,13,1.68,.27,0x887e68)
            scree(p,1,64,2,1.1,.49,0x758075,1)
            scree(p,2,-76,-54,.8,2.78,0x897357,1)
            scree(p,3,102,-35,.55,.37,0x9c927b)
            litter(p,0,(-77,69,0),.24,145,1.16,0x97834c,2)
            litter(p,1,(43,-71,0),-2.9,110,.94,0xad6c31,1)
    t=bpy.data.texts.new('关于这份工程.txt')
    t.write('四组原创实物，组偏移仅为编辑。打开材质预览可见溪色顶点层。纹理走向是局部材质坐标，可重复使用，不适合作全局烘焙。\n'
            '溪床当作 Z=0，底部留在泥土下。内圈有序网格保留手工编辑能力。根部预览细分默认关闭。\n'
            '保留 bankId 和相应的材质、顶点色属性，保存后用 studio.py export 复导。')
    for a in bpy.context.screen.areas if bpy.context.screen else ():
        if a.type=='VIEW_3D':
            space=a.spaces.active
            space.region_3d.view_distance=1.35
            space.shading.color_type='VERTEX'
            space.overlay.show_floor=False
            space.clip_start=.001
    bpy.ops.wm.save_as_mainfile(filepath=str(ART),compress=False)

def serialise(group):
    # x,y,z in Blender -> x,z,-y. No reflection. UVs and normals are per corner.
    target=Matrix(((1,0,0),(0,0,1),(0,-1,0)))
    dg=bpy.context.evaluated_depsgraph_get()
    ids={};blob=bytearray();ix=[]
    parts=[];lo=0;hi=0;rad=0
    for ob in sorted(group.children_recursive,key=lambda o:o.name):
        if ob.type!='MESH' or ob.hide_render: continue
        ev=ob.evaluated_get(dg);m=ev.to_mesh()
        a=group.matrix_world.inverted()@ev.matrix_world
        assert a.to_3x3().determinant()>0,ob.name
        nor=target@a.to_3x3().inverted().transposed()
        layer=m.color_attributes['溪色'].data
        uv=m.uv_layers['纹理走向'].data
        start=len(ix)
        m.calc_loop_triangles()
        for tri in m.loop_triangles:
            mat=m.materials[tri.material_index]
            kind=int(mat['class'])
            assert 0<=kind<=3
            rough=max(1,min(63,round(mat.roughness*63)))
            assert tri.area>1.e-11,ob.name
            for j in tri.loops:
                l=m.loops[j];v=l.vertex_index
                p=target@(a@m.vertices[v].co)
                n=(nor@m.corner_normals[j].vector).normalized()
                assert n.length>.999 and max(map(abs,p))<=.32767
                st=uv[j].uv
                assert min(st)>=-1.e-5 and max(st)<=1.00001,(ob.name,st)
                col=layer[v].color_srgb[:3]
                lo=min(lo,p.y);hi=max(hi,p.y);rad=max(rad,math.hypot(p.x,p.z))
                rec=struct.pack('<3h3h2H4B',*(round(100000*t) for t in p),*(round(32767*t) for t in n),
                    *(round(65535*t) for t in st),*(round(255*min(1,max(0,t))) for t in col),kind*64+rough)
                if rec not in ids:
                    ids[rec]=len(ids);blob.extend(rec)
                ix.append(ids[rec])
        parts.append((ob.name,(len(ix)-start)//3))
        ev.to_mesh_clear()
    assert lo<-.006 and .01<hi<.1 and rad<.24 and len(ids)<65535
    b64=lambda b:base64.b64encode(b).decode('ascii')
    name=KEYS[group['bankId']]
    buf=[name,math.ceil(rad*10000)/10000,b64(blob),b64(struct.pack('<%dH'%len(ix),*ix))]
    stat=dict(name=name,n=len(ids),tri=len(ix)//3,lo=round(lo,5),hi=round(hi,5),reach=buf[1],parts=parts)
    return buf,stat

def export():
    configure()
    groups=sorted((ob for ob in bpy.context.scene.objects if 'bankId' in ob),key=lambda o:o['bankId'])
    assert [ob['bankId'] for ob in groups]==list(range(len(KEYS)))
    dat,stats=zip(*(serialise(o) for o in groups))
    stats=dict(version=bpy.app.version_string,groups=stats)
    text=json.dumps(dat,ensure_ascii=False,separators=(',',':'))
    proto=(D/'bank103.template.js').read_text()
    assert proto.count('/*LITTORAL*/[]')==1
    SNAPSHOT.write_text(proto.replace('/*LITTORAL*/[]',text))
    (D/'清单.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n')
    print(stats['version'],[(v['name'],v['n'],v['tri']) for v in stats['groups']])

if __name__=='__main__':
    cmd=sys.argv[-1]
    if cmd=='build':
        assemble()
    elif cmd=='export':
        bpy.ops.wm.open_mainfile(filepath=str(ART),load_ui=False,use_scripts=False)
    else:
        raise SystemExit('studio.py build 或 studio.py export')
    export()
