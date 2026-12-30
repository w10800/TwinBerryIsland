"""Three editable bank buildings. Run with Blender 4.5's Python module, or
run exporter from Blender after moving linked pieces. All dimensions in metres.
Scene axes are Blender +Z up and entrance facing -Y. Game uses Three +Y up.
"""
import bpy, bmesh, json, sys, os, math, struct, base64
from pathlib import Path
from math import pi, sin, cos, sqrt, atan2, ceil
from mathutils import Matrix, Vector
from contextlib import contextmanager

folder=Path(__file__).resolve().parent
out=folder.parent/'bankMeshes104.js'
axes=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
back=axes.inverted()
def rnd(n):
    n=round(n,5)
    return int(n) if n==int(n) else n
def vec(v):return [rnd(n) for n in v]
def move(x,y,z):return Matrix.Translation((x,y,z))
def turn(a):return Matrix.Rotation(a,4,'Y')
def rot(x,y,z,a):return move(x,y,z)@turn(a)
def pack(a):return json.dumps(a,separators=(',',':'),ensure_ascii=False,allow_nan=False)
def mat_rgb(col):
    return tuple((int(col[i:i+2],16)/255./12.92 if int(col[i:i+2],16)/255.<.04045 else ((int(col[i:i+2],16)/255.+.055)/1.055)**2.4) for i in (0,2,4))

# finish class 0 porcelain, 1 honed limestone, 2 timber, 3 metal, 4 velvet,
# 5 luminous, 6 low iron, 7 acid-etched, 8 floor, 9 terrazzo, 10 loomed wool.
swatch={
'Zinc':('8a908a',3),'RoofBlue':('336583',3),'RidgeZinc':('568192',3),
'Ivory':('ede3cd',1),'Pearl':('f6f0df',0),'Bone':('dfcfb5',1),'Basalt':('254046',1),
'Celadon':('86ad9e',0),'Emerald':('105351',0),'Oxide':('925244',1),'Lagoon':('155678',0),
'Copper':('b7744b',3),'Bronze':('816240',3),'Champagne':('d6af70',3),'Graphite':('29383c',3),
'Pewter':('a6b4b1',3),'Cedar':('c18753',2),'Ash':('ddb88d',2),'Walnut':('875137',2),
'Honey':('ffc66d',5),'Opal':('ffe8bb',5),'Ice':('a2e5da',5),'Ink':('102c33',0),
'Glass':('9fc6ca',6),'Frit':('cae1db',7),'Smoke':('61858d',0),
'Paving':('ddcfbc',8),'Terrazzo':('d2d6c5',9),'SeaSalt':('c3d1d5',8),
'Pine':('225154',4),'Earth':('b35f43',4),'Ocean':('2a6586',4),'Tea':('a1af89',4),
'Rice':('efe1bb',4),'Leaf':('46765b',0),'Buds':('87a963',0),'Fruit':('ef9664',0),
'Carpet':('627f7d',10),'Dune':('c1a585',10),'Twill':('7d92a0',10),
'LCD':('284c50',0),'Status':('72efb1',5),'Brass':('e2c68d',3),'Stone':('aeaaa1',1)}
materials={};masters={};anchor=Matrix.Identity(4);collection=None;manifest=[]
def library():
    for name,(col,k) in swatch.items():
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        shader=m.node_tree.nodes.get('Principled BSDF')
        rgb=mat_rgb(col)+(1.,)
        m.diffuse_color=rgb
        shader.inputs['Base Color'].default_value=rgb
        shader.inputs['Roughness'].default_value={3:.31,5:.28,6:.095,7:.31,4:.85}.get(k,.58)
        if k==3:shader.inputs['Metallic'].default_value=.66
        if k in (6,7):
            shader.inputs['Transmission Weight'].default_value=.92
            shader.inputs['IOR'].default_value=1.5
            m.diffuse_color=rgb[:3]+(.25,)
        if k==5:
            shader.inputs['Emission Color'].default_value=rgb
            shader.inputs['Emission Strength'].default_value=2.4
        m['finish']=k
        materials[name]=m

def master(key,vertices,faces,bevel=0,smooth=False):
    if key in masters:return masters[key]
    g=bpy.data.meshes.new(key)
    g.from_pydata([(x,-z,y) for x,y,z in vertices],[],faces)
    bm=bmesh.new();bm.from_mesh(g)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bevel:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=1 if bevel<.1 else 2,affect='EDGES',clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bm.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
    assert bm.calc_volume(signed=True)>1e-10 and all(e.is_manifold for e in bm.edges),key
    for f in bm.faces:f.smooth=smooth
    if smooth:
        for e in bm.edges:e.smooth=e.calc_face_angle()<.87
    bm.to_mesh(g);bm.free();g.update()
    layer=g.uv_layers.new(name='B104_UV')
    for p in g.polygons:
        axis=max(range(3),key=lambda t:abs(p.normal[t]))
        i,j=((1,2),(0,2),(0,1))[axis]
        for li in p.loop_indices:
            v=g.vertices[g.loops[li].vertex_index].co
            layer.data[li].uv=(v[i],v[j])
    g.materials.append(materials['Ivory']);masters[key]=g
    return g

def prism(key,pts,z0,z1,plane='xz',bevel=0):
    if key in masters:return masters[key]
    n=len(pts)
    points=[(x,h,v) if plane=='xz' else (x,v,h) for h in (z0,z1) for x,v in pts]
    faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n)),tuple(range(n,2*n))]
    return master(key,points,faces,bevel)
def loft(key,rings,smooth=False):
    n=len(rings[0]);k=(len(rings)-1)*n
    faces=[(i+n*j,(i+1)%n+n*j,(i+1)%n+n*(j+1),i+n*(j+1)) for i in range(n) for j in range(len(rings)-1)]
    return master(key,sum(rings,[]),faces+[tuple(range(n)),tuple(range(k,k+n))],smooth=smooth)
def pottery(key,profile,N=20):
    if key in masters:return masters[key]
    return loft(key,[[(r*cos(2*pi*i/N),h,r*sin(2*pi*i/N)) for i in range(N)] for h,r in profile],True)
def corner(w,d,r,n=5):
    return [(sx*(w*.5-r)+r*cos((i+j/n)*pi/2),sz*(d*.5-r)+r*sin((i+j/n)*pi/2))
            for i,(sx,sz) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for j in range(n+1)]
def place(mesh,finish,m,name=''):
    ob=bpy.data.objects.new(name or mesh.name,mesh)
    collection.objects.link(ob)
    ob.material_slots[0].link='OBJECT';ob.material_slots[0].material=materials[finish]
    ob.matrix_world=axes@move(variant*65,0,0)@anchor@m@back
    return ob
@contextmanager
def at(x,y,z,a=0):
    global anchor
    prior=anchor;anchor=anchor@rot(x,y,z,a)
    try:yield
    finally:anchor=prior
def unit(name,c,x,y,z,w=1,h=1,d=1,a=0,label=''):
    return place(masters[name],c,rot(x,y,z,a)@Matrix.Diagonal((w,h,d,1)),label)
def box(x,y,z,w,h,d,c,a=0,r=0,label=''):
    assert min(w,h,d)>.0001
    unit(('软倒角' if r==2 else '细倒角') if r else '直边',c,x,y,z,w,h,d,a,label)
def drum(x,y,z,r,h,c,depth=None,name='圆柱'):
    unit(name,c,x,y,z,r,h,depth or r)
def link(a,b,width,c,depth=None,round=False):
    p,q=Vector(a),Vector(b);v=q-p
    place(masters['圆杆' if round else '直边'],c,move(*((p+q)*.5))@v.to_track_quat('Y','Z').to_matrix().to_4x4()@Matrix.Diagonal((width,v.length,depth or width,1)))
def profile(key,pts,lo,hi,c,plane='xz',b=0):
    place(prism(key,pts,lo,hi,plane,b),c,Matrix.Identity(4))
def ring(key,r,R,h,c,start=0,span=2*pi,n=48):
    # Four separate annular quarters keep the open centre in Blender as well.
    num=max(1,ceil(span/pi))
    for j in range(num):
        angles=[start+span*(j+i/n)/num for i in range(n+1)]
        pts=[(k*cos(a),k*sin(a)) for k,s in [(R,angles),(r,angles[::-1])] for a in s]
        profile(key+str(j),pts,-h*.5,h*.5,c)

def basic():
    for name,b in [('直边',0),('细倒角',.031),('软倒角',.112)]:
        prism(name,[(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)],-.5,.5,'xz',b)
    pottery('圆柱',[(-.5,1),(.5,1)],20)
    pottery('圆杆',[(-.5,.5),(.5,.5)],8)
    pottery('陶钵',[(0,.66),(.045,.78),(.63,.95),(.91,1),(.99,.99),(1,.94),(.95,.85),(.83,.846)])
    pottery('铃罩',[(0,.95),(.09,1),(.16,.99),(.55,.86),(.84,.62),(.96,.38),(1,.2)])
    pottery('水珠',[(-.5,.13),(-.45,.44),(-.32,.77),(0,1),(.32,.77),(.45,.44),(.5,.13)],12)
    pottery('栏杆座',[(0,1),(.32,1),(.57,.78),(.77,.46),(1,.24)],12)
    loft('栀子叶',[[ (x*w,h,z*w+h*h*.41) for x,z in ((-1,0),(0,.16),(1,0),(0,-.17))] for h,w in [(0,.02),(.19,.52),(.5,1),(.7,.81),(.89,.43),(1,.017)]],True)
    loft('弧背椅', [[(x*sz,y,z*sz+offset) for x,z in corner(.83,.755,.203,4)] for y,sz,offset in [(0,.75,0),(.028,.94,0),(.09,1,0),(.16,.98,-.009),(.204,.87,-.014),(.223,.53,-.021)]],True)
    # A bent plywood shell following both armrests and the back.
    loft('卷边椅壳', [[(sin(a)*(.365+y*.089+u),y,cos(a)*(.32+y*.155+u)+.075) for u,angles in [(.054,range(-10,11)),(-.036,range(10,-11,-1))] for a in [i*.178 for i in angles]] for y in [0,.098,.38,.49]],True)

    # Low tessellation siblings. A linked instance changes only the source
    # vertex/index buffer, never its materials, transform or contact outline.
    pottery('LOD_陶钵',[(0,.68),(.91,1),(1,.914),(.83,.837)],9)
    pottery('LOD_铃罩',[(0,.966),(.58,.79),(1,.22)],9)
    pottery('LOD_圆柱',[(-.5,1),(.5,1)],10)
    pottery('LOD_圆杆',[(-.5,.5),(.5,.5)],5)
    loft('LOD_栀子叶',[[ (x*w,h,z*w+h*h*.41) for x,z in ((-1,0),(0,.16),(1,0),(0,-.17))] for h,w in [(0,.02),(.5,1),(1,.017)]],True)
    loft('LOD_弧背椅',[[(x*sz,y,z*sz) for x,z in corner(.83,.755,.203,1)] for y,sz in [(0,.8),(.115,1),(.215,.844)]],True)
    loft('LOD_卷边椅壳',[[(sin(a)*(.365+y*.089+u),y,cos(a)*(.32+y*.155+u)+.075) for u,angles in [(.054,range(-4,5)),(-.036,range(4,-5,-1))] for a in [i*.445 for i in angles]] for y in [0,.49]],True)
    for k,g in masters.items():
        if k.startswith('LOD_'):g.use_fake_user=True
def layer(code):
    global collection
    collection=bpy.data.collections.new(f'{variant} · {code}')
    bpy.context.scene.collection.children.link(collection)
    collection['variant']=variant;collection['stage']=code
def loc(x,y,z,a=0):
    p=anchor@Vector((x,y,z))
    return vec((*p,atan2(anchor[0][2],anchor[0][0])+a))
def hit(x,z,w,d,y,h,kind='fixture',a=0):
    u,b,v,theta=loc(x,y,z,a)
    plan['blocks'].append([u,v,*vec((w,d,theta,b,b+h)),kind])
def label(x,y,z,w,h,text,sub='',a=0,style=0):
    plan['signs'].append([collection['stage'],*loc(x,y,z,a),rnd(w),rnd(h),text,sub,style])
def action(x,z,task,title='',key='',a=0,r=1.24):
    plan['actions'].append([*loc(x,0,z,a),task,title,key,r])
def room(n,title,kind,x,z,w,d):
    plan['floors'][n]['rooms'].append(dict(title=title,kind=kind,x=rnd(x),z=rnd(z),w=rnd(w),d=rnd(d)))
def staff(x,z,a=0):
    plan['clerks'].append(loc(x,0,z,a))
    hit(x,z,.49,.46,0,1.73,'clerk')


H=4.8
def slab(n,holes):
    # Split only on opening boundaries. Exact oriented rectangles feed the
    # capsule solver, including the mezzanine, stair edges and atrium.
    xx=sorted(set([-W,W]+[x for a,b,c,d in holes for x in (a,b)]))
    for a,b in zip(xx,xx[1:]):
        z=-D
        for s,t in sorted([(c,d) for l,r,c,d in holes if a>=l and b<=r]+[(D,D)]):
            if s>z:
                x=(a+b)/2;v=(s+z)/2
                box(x,-.167,v,b-a,.334,s-z,ground,label='楼板与地坪')
                hit(x,v,b-a,s-z,-.334,.334,'slab')
                if n>0:box(x,-.359,v,b-a,.047,s-z,'Ivory',label='吸声吊顶')
            z=t

def stair(n):
    z0=-D+.55;front=z0+6.34
    with at(S,0,front):
        for s in [-1,1]:
            box(s*2.36,H/2,-3.17,.16,H,6.42,'Bone')
            hit(s*2.36,-3.17,.16,6.42,0,H,'wall')
            if n==0 or n==levels-1:
                k=1 if n==0 else -1
                if s==k:
                    if n==0:
                        box(s*1.14,1.13,-.078,2.25,2.26,.136,wood)
                        hit(s*1.14,-.078,2.25,.136,0,2.26,'wall')
                        label(s*1.14,1.52,.01,1.28,.47,'步梯','UP   ↗')
                    else:
                        box(s*1.14,.56,-.05,2.26,1.12,.09,'Glass')
                        box(s*1.14,1.123,-.05,2.26,.068,.108,'Bronze')
                        hit(s*1.14,-.05,2.26,.11,0,1.16,'wall')
        box(0,H/2,-6.44,4.84,H,.19,'Ivory')
        hit(0,-6.44,4.84,.19,0,H,'wall')
        label(0,3.18,.12,3.07,.56,str(n+1)+'F　安全楼梯','STAIRS     /    '+str(levels)+'   LEVELS')
        box(0,3.18,-.025,3.26,.68,.27,accent)
        for x in [-1.34,1.34]:box(x,3.765,-.026,.025,.5,.025,'Champagne')
        if n==levels-1:return
        box(0,H*.5-.12,-5.34,4.6,.24,2.0,ground)
        hit(0,-5.34,4.6,2,H*.5-.24,.24,'slab')
        label(0,H*.5+1.45,-6.324,1.94,.54,str(n+1)+'F　→　'+str(n+2)+'F','TURN  /  180°')
        for side in [-1,1]:
            for j in range(14):
                x=side*1.145;z=-2.17+side*(j-6.5)*.31;h=H/28*(j+1+(14 if side==1 else 0))
                box(x,h-.122,z,2.29,.244,.31,'Bone',label='踏步')
                box(x,h+.002,z-side*.12,2.25,.009,.035,'Bronze')
                hit(x,z,2.29,.31,h-.24,.24,'stair')
                # A centre newel and open guard, with continuous rails.
                if j%3==0:
                    for xx in [.063*side,2.154*side]:
                        box(xx,h+.485,z,.037,.97,.037,'Bronze')
                hit(side*.064,z,.084,.31,h-.09,1.12,'wall')
            base=0 if side<0 else H*.5
            for xx in [.063*side,2.154*side]:
                for dh in [.51,1.014]:
                    link((xx,base+dh+.086,-2.17-side*2.17),(xx,base+dh+2.486,-2.17+side*2.17),.069 if dh>1 else .024,'Champagne',round=True)
        box(0,1.2,-2.175,.092,2.4,4.34,wood)
        hit(0,-2.175,.092,4.34,0,2.4,'wall')
        plan['stairs'].append(dict(fromFloor=n+1,upX=S-1.145,downX=S+1.145,front=rnd(front),turn=rnd(z0+1.17),rises=28))
def elevator(n):
    f=-D+4.45
    with at(E,0,f):
        hit(0,-2,4.36,4.04,0,H,'shaft')
        box(0,H/2,-2.06,4.36,H,3.94,accent)
        box(0,1.292,-.026,2.16,2.58,.12,'Graphite')
        for s in [-1,1]:
            box(s*.515,1.26,.047,1.018,2.519,.057,'Pewter')
            box(s*.982,1.265,.086,.039,2.527,.026,'Champagne')
            box(s*1.119,1.318,.046,.132,2.636,.269,'Bronze')
            for j in range(9):box(s*(1.26+j*.105),H/2,.01,.034,H,.241,wood)
            box(s*1.126,1.319,.186,.033,2.639,.027,'Opal')
        box(0,2.608,.06,2.35,.15,.285,'Champagne')
        box(1.591,1.28,.165,.29,.716,.09,'Graphite',r=1)
        for s in [-1,1]:box(1.59,1.26+s*.119,.216,.116,.074,.015,'Ice',r=2)
        label(0,2.994,.085,1.86,.466,'电梯　'+str(n+1)+'F','LIFT    /    '+str(levels)+'   LEVELS')
        action(0,1.66,'lift','乘电梯',r=1.73)
        plan['landings'].append(loc(0,0,1.66))
def rail(x,z,length,a):
    with at(x,0,z,a):
        box(0,.57,0,length,1.1,.035,'Glass')
        box(0,.06,0,length,.11,.16,'Bronze')
        box(0,1.141,0,length,.073,.118,'Champagne',r=1)
        box(0,-.188,0,length,.362,.078,'Emerald')
        box(0,-.262,0,length,.019,.096,'Honey')
        hit(0,0,length,.124,0,1.18,'wall')
        N=ceil(length/1.83)
        for j in range(N+1):box((j/N-.5)*length,.56,0,.048,1.13,.059,'Bronze')
def curtain(width,front,side):
    for n in range(levels):
        with at(0,n*H,0):
            for u,v in ([(-width,-2.4),(2.4,width)] if front and not n else [(-width,width)]):
                l=v-u;mid=(v+u)*.5;N=ceil(l/(2.45 if variant!=1 else 1.93))
                hit(mid,0,l,.19,0,H,'glass')
                box(mid,2.15,0,l,3.97,.041,'Glass',label='低铁夹胶窗')
                box(mid,.108,0,l,.216,.274,accent)
                box(mid,H-.361,0,l,.722,.367,wood if variant==1 else 'Ivory')
                box(mid,H-.752,0,l,.081,.303,'Graphite')
                for j in range(N+1):
                    x=u+l*j/N
                    box(x,2.095,0,.084,4.19,.21,'Bronze' if variant==0 else 'Graphite')
                    if variant!=2:box(x,2.095,.124,.037,4.19,.042,'Champagne')
                box(mid,3.375,0,l,.067,.133,'Graphite')
                box(mid,.91,.033,l,.036,.029,'Pewter')
            if not n and front:
                box(0,4.016,0,4.8,1.568,.33,accent)
                box(0,3.202,.069,4.98,.11,.449,'Champagne')
                box(0,3.198,.205,9.965,.13,.138,'Graphite')
                box(0,3.191,.293,9.762,.052,.045,'Honey')
                hit(0,0,4.8,.35,3.15,1.65,'outer')
                for s in [-1,1]:
                    box(2.515*s,1.62,.026,.23,3.24,.313,'Bronze')
                    box(2.49*s,1.645,.195,.041,3.19,.033,'Opal')
        if not side:continue
        # Opaque spandrel panels between the glass panes.
        if n==0:
            for s in [-1,1]:
                box(s*(width-.31),levels*H/2,0,.61,levels*H,.39,accent)
def entrance():
    with at(0,0,D):
        box(0,-.127,1.976,10.2,.25,4,'Paving')
        hit(0,1.976,10.2,4,-.25,.248,'slab')
        for s in [-1,1]:
            for j in range(2):
                x=s*(2.165+.17*j)
                box(x,.003,1.936,.056,.011,3.92,'Champagne')
            with at(s*4.28,0,2.35):
                shrub(.78,True)
        box(0,.003,.052,4.8,.012,.38,'Bronze')
        label(0,3.952,.205,4.54,1.106,'@site','T W I N   B E R R Y     /     B A N K',0,1)
        action(0,2.85,'guide','楼层与服务',r=2)
        for s in [-1,1]:
            layer('door'+str(s))
            with at(1.204*s,0,.213):
                box(0,1.58,0,2.392,3.156,.045,'Glass')
                for k in [-1,1]:box(k*1.172,1.58,.003,.055,3.16,.084,'Bronze')
                for h in [.072,3.08]:box(0,h,.003,2.36,.141,.083,'Bronze')
                for h in [1.12,1.19]:box(0,h,0,2.39,.034,.049,'Brass')
        layer('detail')
# Roof craft. The cap is always geometry. Major joints, lanterns and gutters
# are also part of the single distant draw. No lighting bake or decals.
def framing(name,section,z,rise,top,colour):
    # Circular/elliptical curb. r denotes the inward offset ratio, allowing
    # the two arc lengths to differ without pulling the extrusion out of plane.
    rx,rz,inner=section
    with at(0,z,0):
        for j in [0,1]:
            angles=[pi*(j+i/32) for i in range(33)]
            outline=[(a*cos(t),b*sin(t)) for a,b,values in [(rx,rz,angles),(rx-inner,rz-inner,angles[::-1])] for t in values]
            profile(name+str(j),outline,rise,top,colour)

def scupper(x,z,angle=0):
    with at(x,0,z,angle):
        box(0,.039,0,.991,.076,.518,'Basalt')
        for i in range(7):box((i-3)*.128,.081,0,.048,.023,.431,'Pewter')
        for s in [-1,1]:box(0,.087,.221*s,.967,.028,.046,'Bronze')

def roofHatch(x,z,tint='Copper'):
    # Double-skin access cover, kick flashing, hinges and lifting handle.
    with at(x,0,z):
        box(0,.045,0,2.157,.09,1.774,'Graphite')
        box(0,.166,0,1.931,.291,1.58,'Pewter')
        box(0,.331,0,2.031,.104,1.686,tint,r=1)
        box(0,.389,0,1.847,.023,1.478,'Smoke')
        for s in [-1,1]:
            box(s*.677,.404,-.756,.237,.085,.224,'Bronze')
            box(s*.225,.453,.543,.057,.105,.054,'Pewter')
        box(0,.509,.544,.501,.046,.054,'Pewter')
        hit(0,0,2.031,1.686,0,.384,'slab')

def plantCurb(x,z,colour,slatted=True):
    # Open plenum set on two stone stringers, perforated top, louvred cheeks.
    with at(x,0,z):
        for side in [-1,1]:
            box(0,.112,side*.733,3.168,.224,.278,'Stone')
        box(0,.575,0,2.981,.731,1.874,colour,r=1)
        box(0,.919,0,3.086,.116,1.949,'Pewter')
        box(0,.982,0,2.778,.039,1.677,'Graphite')
        for j in range(13):box(-1.292+j*.215,1.023,0,.108,.078,1.661,'Smoke')
        for k in [-1,1]:
            for j in range(4):box(0,.336+j*.136,k*.935,2.714,.056,.158,'Bronze' if slatted else 'Pewter')
        hit(0,0,3.078,1.964,0,1.059,'wall')

def copperDeck(far=False):
    # Local y=0 follows the actual slab, not the top of the cornice.
    # The four stone spandrels convert the existing square opening into a
    # circular lantern. No membrane is laid across the clear centre.
    y=14.9225 if far else 14.4
    with at(0,y,0):
        if not far:
            for k in range(4):
                with at(0,0,2.275,k*pi/2):
                    xy=[(5.38*cos(i*pi/40),5.38*sin(i*pi/40)) for i in range(-10,11)]
                    profile('铜穹方转圆',xy+[(5.666,5.666),(5.666,-5.666)],-.031,.052,'Bone')
            for s in [-1,1]:
                box(0,.039,s*15.24,38.73,.078,1.357,'Stone')
                box(s*19.24,.039,0,1.358,.078,31.918,'Stone')
                box(0,.08,s*14.624,37.567,.041,.158,'Bronze')
                box(s*18.631,.08,0,.158,.041,29.382,'Bronze')
                for u in [-1,1]:
                    scupper(16.912*u,s*14.389)
                    scupper(18.38*u,s*8.69,pi/2)
            # Cover the lift head and reinstate paving over its slotted front.
            box(-10.85,.072,-13.527,4.81,.144,4.319,'Basalt')
            box(-10.85,.178,-13.527,4.511,.12,4.03,'Bone')
            hit(-10.85,-13.527,4.511,4.03,0,.234,'slab')
            with at(0,.239,0):plantCurb(-10.85,-13.599,'Emerald')
            roofHatch(-16.41,-12.98)
            # Raised, split maintenance pavers lead from the stair to the
            # headhouse, then along the north edge. The centre remains clear.
            for j in range(26):
                box(-16.403+j*1.255,.047,-10.367,1.194,.094,1.548,'Stone' if j%4 else 'Bone')
            for k in [0,1]:box(-16.41,.043,-11.426-k*.568,1.622,.086,.517,'Stone')
            for s in [-1,1]:box(-.707,.051,-10.37+s*.836,32.632,.072,.085,'Bronze')
            # Two recessed north-side intake slots.
            for x in [11.32,15.05]:
                box(x,.055,-12.894,3.139,.109,1.198,'Basalt')
                for j in range(11):box(x-1.35+j*.27,.13,-12.894,.117,.081,1.171,'Pewter')
        for s in [-1,1]:
            # Inboard channel is isolated from the stone arris.
            box(0,.065,s*15.883,39.931,.093,.247,'Basalt')
            box(s*19.863,.065,0,.255,.093,31.66,'Basalt')
            cy=.716 if not far else .073
            for vertical in [True,False]:
                with at(0,0,0,pi/2 if vertical else 0):
                    edge=20 if vertical else 16
                    span=31.936 if vertical else 40.492
                    if not far:
                        # Thin weathering strips divide the exposed coping.
                        for j in range(-int(span/3.74),int(span/3.74)+1):
                            box(j*1.796,.668,s*(edge+1.139),.049,.068,2.152,'Stone')
                    box(0,cy,s*(edge+.176),span,.152,.434,'Emerald')
                    box(0,cy+.097,s*(edge+.176),span,.053,.483,'Copper')
                    box(0,cy-.034,s*(edge+2.058),span,.093,.162,'Bronze')
                    if not far:hit(0,s*(edge+.176),span,.431,0,.813,'wall')
        # The transverse frame and the octagonal field stop clear of the well.
        for x in ([-15.04,-7.52,7.52,15.04] if far else [-15.04,-11.28,-7.52,7.52,11.28,15.04]):
            box(x,.027,0,.098 if far or abs(x)!=11.28 else .054,.047,29.18,'Zinc')
        for z in [-10.32,-5.64,10.19,13.916]:
            box(0,.021,z,37.24,.039,.094,'Zinc')
        for z in [-1.84,2.275,6.39]:
            if far and z!=2.275:continue
            for s in [-1,1]:box(13.071*s,.028,z,11.102,.043,.071,'Zinc')
        for x in [-3.76,0,3.76]:
            box(x,.031,-10.115,.066,.04,8.901,'Zinc')
            box(x,.031,12.357,.066,.04,4.329,'Zinc')
        with at(0,0,2.275):
            for i in range(8):
                with at(0,0,0,i*pi/4):
                    if not far:
                        box(6.175,.055,0,1.253,.087,.075,'Copper')
            for rad,h,wd,col in [(6.834,.094,.106,'Bronze'),(5.935,.125,.306,'Stone'),(5.604,.201,.182,'Copper')]:
                if far and wd==.306:continue
                with at(0,h/2,0):ring(('远' if far else '')+'铜穹泛水'+str(rad),rad-wd,rad,h,col,n=16 if far else 32)
        if far:
            box(-10.85,.489,-13.51,4.242,.83,2.489,'Smoke')
            box(-10.85,.927,-13.51,4.368,.104,2.596,'Pewter')

GABLE=[(-17.04,9.6),(-11.5,12.28),(-5.75,9.94),(.83,13.46),(7.21,9.97),(11.88,11.58),(17.04,9.6)]
def gableSkin(far=False):
    # A monolithic folded sheet would hide the skylights. Each affected
    # slope has real openings separated by a continuous structural strip.
    for j,((a,p),(b,q)) in enumerate(zip(GABLE,GABLE[1:])):
        rise=lambda x:p+.284+(q-p)*(x-a)/(b-a)
        l=a+(b-a)*.291;r=a+(b-a)*.732
        windows={0:[(-7.24,-3.65)],2:[(-8.06,-4.69),(1.39,4.76)],3:[(-8.06,-4.69),(1.39,4.76)],5:[(4.16,7.551)]}.get(j,[])
        # A strip between two ordinates. Each crease is set from the same
        # analytical slope as the gameplay collision sheet.
        def strip(key,x0,x1,z0,z1,lo,hi,c):
            pts=[(x0,rise(x0)+lo),(x1,rise(x1)+lo),(x1,rise(x1)+hi),(x0,rise(x0)+hi)]
            profile('锌折板'+str(j)+key,pts,z0,z1,c,'xy')
        if not far:
            if not windows:
                strip('整',a,b,-13.15,14.52,-.284,0,'Lagoon')
            else:
                strip('左',a,l,-13.15,14.52,-.284,0,'Lagoon')
                strip('右',r,b,-13.15,14.52,-.284,0,'Lagoon')
                last=-13.15
                for i,(u,v) in enumerate(windows):
                    strip('横'+str(i),l,r,last,u,-.284,0,'Lagoon');last=v
                strip('尾',l,r,last,14.52,-.284,0,'Lagoon')
            for z in [-13.15,14.52]:
                strip('山墙盖板'+str(z),a,b,z-.137,z+.137,-.106,.089,'Pewter')
            for t in range(1,28):
                if t%4==0:continue
                z=-13.15+t*.988
                bands=[(a,b)] if not any(u-.171<z<v+.171 for u,v in windows) else [(a,l-.103),(r+.103,b)]
                for x0,x1 in bands:
                    link((x0,rise(x0)+.026,z),(x1,rise(x1)+.026,z),.061,'RoofBlue',.049)
        for t in range(4,28,4):
            z=-13.15+t*.988
            bands=[(a,b)] if not any(u-.171<z<v+.171 for u,v in windows) else [(a,l-.103),(r+.103,b)]
            for x0,x1 in bands:link((x0,rise(x0)+.042,z),(x1,rise(x1)+.042,z),.107,'RidgeZinc',.095)
        for i,(u,v) in enumerate(windows):
            mid=(u+v)*.5;code='天窗'+str(i)
            if far:
                strip('远'+code,l,r,u,v,.01,.126,'Smoke')
            else:
                strip(code,l,r,u,v,-.051,.092,'Glass')
                for x in [l,r]:
                    box(x,rise(x)+.064,mid,.162,.205,v-u+.25,'Pewter')
                for t in [u,v,mid]:
                    strip(code+str(t),l-.071,r+.071,t-.067,t+.067,-.013,.181,'Pewter' if t!=mid else 'Graphite')
                for z in [u-.183,v+.183]:
                    link((l-.093,rise(l-.093)+.027,z),(r+.093,rise(r+.093)+.027,z),.055,'Copper')
                box((l+r)*.5,rise((l+r)*.5)+.125,mid,.063,.1,v-u,'Graphite')
        if far:
            strip('整远',a,b,-13.15,14.52,-.284,0,'Lagoon')
            for z in [-13.15,14.52]:link((a,rise(a)+.036,z),(b,rise(b)+.036,z),.184,'Pewter')
    for j,(x,y) in enumerate(GABLE):
        if j%2:
            # Roll-capped ridges with cleats over the long axis.
            box(x,y+.299,.685,.411,.137,27.911,'RidgeZinc')
            if not far:
                box(x,y+.379,.685,.186,.083,27.984,'Pewter')
                for i in range(8):box(x,y+.409,-13.128+3.94*i,.208,.082,.112,'Copper')
        else:
            # The standing seams turn down into paired valley flashings.
            box(x,y+.338,.685,.469,.112,27.922,'Graphite')
            if not far:
                for s in [-1,1]:box(x+s*.217,y+.417,.685,.057,.077,27.964,'Pewter')
                for z in [-12.896,14.056]:
                    box(x,y+.428,z,.45,.109,.516,'Bronze')
                    for i in [-1,0,1]:box(x,y+.491,z+i*.119,.357,.021,.049,'Graphite')

def waveLoop(key,outer,inner,lo,hi,c):
    # Closed channel / coping loft. Width is measured between the two
    # offset splines, while the crest is evaluated along the original rim.
    n=len(outer);assert n==len(inner)
    pts=[];faces=[]
    for i,((x,z),(u,v)) in enumerate(zip(outer,inner)):
        y0=lo(x,z);y1=hi(x,z)
        pts.extend([(x,y0,z),(u,y0,v),(u,y1,v),(x,y1,z)])
        for j in range(4):faces.append((i*4+j,i*4+(j+1)%4,((i+1)%n)*4+(j+1)%4,((i+1)%n)*4+j))
    place(master(key,pts,faces,smooth=True),c,Matrix.Identity(4))

def waveFlash(line):
    # Keep the visible crest continuous over the wave's double curvature.
    h=lambda x,z:9.6+.773+.383*cos(.242*x+3.28)*sin(.193*z)+.246*sin(.34*z+.16*x)
    waveLoop('潮线压顶',line(1.049),line(.807),lambda x,z:h(x,z)-.038,lambda x,z:h(x,z)+.056,'Lagoon')
    waveLoop('潮线接水槽',line(.549),line(.314),lambda x,z:9.633,lambda x,z:9.685,'Zinc')
    waveLoop('潮线内侧泛水',line(.806),line(.748),lambda x,z:9.633,lambda x,z:9.73,'RidgeZinc')

def tideRoof(far=False):
    deck=9.92 if far else 9.636
    with at(0,deck,0):
        # Control joints follow the front wave instead of forming a grid.
        for row in ([-9,-4,1,6,10] if far else [-9,-6,-3,0,3,6,9,11]):
            bend=lambda x:row+(.196+.036*(row+9)) * cos(.342*x+2.82)
            cuts=[(-16.59,16.59)] if row<-3 or row>3 else [(-16.59,-10.33),(1.79,16.59)]
            for j,(a,b) in enumerate(cuts):
                m=6 if far else 15
                chord=[a+(b-a)*i/m for i in range(m+1)]
                # Quad strips keep narrow curved joints non-degenerate even
                # after quantisation at either end of a 33 m run.
                cross=[[(x,h,bend(x)+off) for h,off in [(.001,-.047),(.051,-.047),(.051,.047),(.001,.047)]] for x in chord]
                name=('远潮' if far else '潮')+'弧缝'+str(row)+'-'+str(j)
                place(loft(name,cross),'Zinc',Matrix.Identity(4))
        for x in [-13.81,-10.33,1.79,6.404,11.033,15.636]:
            if far and x not in (-10.33,1.79,11.033):continue
            box(x,.029,.058,.063,.049,22.954,'Zinc')
        for s in [-1,1]:
            box(s*16.754,.057,0,.494,.107,21.593,'Stone')
            for z in [-10.134,-6.114,-2.094,1.926,5.946,9.966]:
                box(s*16.754,.124,z,.692,.067,.756,'Pewter')
        if not far:
            for x in [-14,0,14]:scupper(x,-12.226)
            for s in [-1,1]:
                for z in [-7.764,7.764]:scupper(s*16.294,z,pi/2)
            roofHatch(-5.67,-8.172,'RidgeZinc')
            plantCurb(-.08,-8.693,'Lagoon',False)
            for i in range(12):
                box(2.113+i*1.104,.054,-8.183,.971,.106,1.22,'Ash' if i%4 else 'Cedar')
            for i in range(9):
                box(14.249,.054,-6.886+i*1.172,.976,.106,1.052,'Ash')
            for j in [-1,1]:
                box(9.774,.087,5.382+j*1.975,7.81,.174,.713,'Stone')
                for k in range(8):
                    box(6.423+k*.961,.187,5.382+j*1.975,.637,.054,.454,'Smoke')
        else:
            box(8.261,.06,-8.183,13.18,.12,1.18,'Ash')
        # Three sweeps register the lantern against the field. A blue glazed
        # cap, short pressure battens and slender transverse astragals.
        with at(-4.27,0,.77):
            if far:
                drum(0,.538,0,3.719,1.067,'Smoke',2.479)
                drum(0,1.104,0,4.124,.131,'Ivory',2.795)
                drum(0,1.208,0,3.651,.087,'Smoke',2.354)
                box(0,1.284,0,7.28,.08,.109,'Bronze')
            for k,(rx,rz,width,y,c) in enumerate([(5.781,4.316,.122,.089,'RidgeZinc'),(5.242,3.838,.376,.114,'Stone'),(4.83,3.427,.104,.127,'Copper')]):
                if far and k>0:continue
                framing('潮窗基环'+str(k),(rx,rz,width),0,.009,y,c)
            if not far:
                framing('潮窗挑沿',(4.163,2.83,.617),0,1.003,1.254,'Ivory')
                framing('潮窗封边',(4.198,2.871,.091),0,1.141,1.286,'RidgeZinc')
                framing('潮窗压条',(3.69,2.362,.158),0,1.211,1.299,'Bronze')
                drum(0,1.144,0,3.593,.077,'Glass',2.266)
                for i in range(-3,4):
                    x=i*.92
                    length=4.537*sqrt(1-(x/3.58)**2)
                    box(x,1.206,0,.067,.086,length,'Pewter')
                box(0,1.227,0,7.175,.096,.061,'Pewter')
                hit(0,0,6.674,4.32,1.079,.18,'slab')


def acropolis():
    # Deep three-centred sandstone arcades, recessed green soffit and
    # concentric bronze reveals. The arcade is independent of the curtain.
    for a,w,z in [(0,20,16),(pi,20,16),(pi/2,16,20),(-pi/2,16,20)]:
        with at(0,0,0,a):
            front=a==0
            N=5 if w==20 else 4
            for j in range(N+1):
                x=-w+j*8
                with at(x,0,z+1.12):
                    if abs(a)==pi/2 and j in [0,N]:continue
                    hit(0,0,1.24,1.35,0,14.65,'pier')
                    for h,t,b,c in [(.21,.42,1.57,'Basalt'),(.53,.22,1.43,'Bronze'),(6.11,10.98,1.11,'Bone'),(11.66,.29,1.37,'Champagne'),(11.92,.23,1.58,'Emerald')]:
                        box(0,h,0,b,t,b,c,r=1)
                    for k in range(6):
                        box((k-2.5)*.17,6.118,.555,.069,10.66,.088,'Ivory')
                    for k in range(1,6):
                        box(0,1.818*k+.677,0,1.132,.045,1.132,'Bronze')
            for j in range(N):
                with at(-w+4+8*j,0,z+1.105):
                    def curve(r,h):
                        return [(r*cos(k*pi/26),11.41+h*sin(k*pi/26)) for k in range(27)]
                    profile('拱腹 · 砂岩',curve(3.51,2.244)+[(-4,11.41),(-4,14.57),(4,14.57),(4,11.41)],-.68,.68,'Ivory','xy',.033)
                    for k,r,t,c in [(0,3.55,.108,'Champagne'),(1,3.702,.063,'Bronze'),(2,3.366,.131,'Emerald')]:
                        h=r-1.266
                        profile('拱券嵌线'+str(k),curve(r,h)+curve(r+t,h+t)[::-1],.686 if k!=2 else -.67,.746 if k!=2 else .657,c,'xy')
                if not front or j!=2:
                    for f in [4.43,9.23]:
                        for k in range(9):box(-w+4+8*j+(k-4)*.732,f,z+.276,.603,.73,.22,'Emerald')
            box(0,14.56,z+1.15,2*w+.7,.308,1.93,'Emerald')
            box(0,14.806,z+1.15,2*w+.89,.18,2.04,'Champagne')
            box(0,14.97,z+1.15,2*w+.96,.156,2.23,'Bone')
            box(0,14.428,z+2.05,2*w+.83,.047,.078,'Honey')
            # Tie beam between corner piers on the return.
            for s in [-1,1]:box(s*(w+.67),12.983,z+1.135,1.34,3.1,1.377,'Ivory')
    for u in [-1,1]:
        for v in [-1,1]:
            box(u*21.14,14.812,v*17.136,2.23,.438,2.226,'Ivory')
            box(u*21.14,14.576,v*17.136,2.21,.128,2.208,'Emerald')
    with at(0,0,D):
        for k,(y,w,d,c) in enumerate([(5.073,10.83,4.41,'Emerald'),(5.3,11.03,4.59,'Champagne'),(5.508,10.64,4.39,'Ivory')]):
            box(0,y,1.987,w,.233,d,c,r=1)
        for s in [-1,1]:
            link((s*3.39,7.84,.05),(s*3.39,5.53,3.78),.073,'Bronze',round=True)
        for j in range(8):box(0,4.947,.33+j*.5,9.83,.061,.127,'Honey' if j in (1,6) else 'Walnut')
    with at(0,levels*H,2.275):
        # Curved cupola, compression ring and oculus over a real 3-storey void.
        for k in range(16):
            with at(0,0,0,k*pi/8):
                r=lambda t:.43+4.986*cos(t*pi*.473)
                h=lambda t:.27+3.421*sin(t*pi*.473)
                for i in range(7):
                    a=i/7;b=(i+1)/7
                    panel=lambda t,theta:loc(r(t)*cos(theta),h(t),-r(t)*sin(theta))[:3]
                    plan['covers'].append([.071,panel(a,0),panel(b,0),panel(b,pi/8),panel(a,pi/8)])
                    link((r(a),h(a),0),(r(b),h(b),0),.127,'Copper',.14)
                # One reusable cast panel between the structural ribs.
                if '穹顶玻璃' not in masters:
                    row=[[(r(j/7)*cos(t),h(j/7)+dh,-r(j/7)*sin(t)) for t,dh in ((0,0),(pi/8,0),(pi/8,-.054),(0,-.054))] for j in range(8)]
                    loft('穹顶玻璃',row,True)
                unit('穹顶玻璃','Glass',0,0,0)
        drum(0,3.69,0,.967,.24,'Bronze')
        hit(0,0,1.65,1.65,3.57,.24,'slab')
        for h,r,c in [(.14,5.59,'Bronze'),(2.093,4.62,'Champagne'),(3.195,2.95,'Copper')]:
            with at(0,h,0):ring('铜脊'+str(r),r-.19,r,.141,c,n=32)
        for k in range(3):
            radius=3.146-.772*k
            with at(0,-2.23-1.39*k,0):
                ring('天平吊灯'+str(k),radius-.159,radius,.215,'Champagne',n=32)
                with at(0,-.131,0):ring('弧光'+str(k),radius-.128,radius-.033,.053,'Opal',n=32)
                for j in range(4):
                    a=j*pi/2+k*pi/7
                    link((radius*cos(a),0,radius*sin(a)),(.392*cos(a),5.86+1.39*k,.392*sin(a)),.024,'Bronze',round=True)
        drum(0,-5.08,0,.59,1.65,'Opal',name='水珠')
        link((0,-4.31,0),(0,3.69,0),.056,'Champagne')


def timber():
    # The ridge line is asymmetric. Clerestories face in opposite directions.
    roof=GABLE
    gableSkin()
    for j,((a,y0),(b,y1)) in enumerate(zip(roof,roof[1:])):
        plan['covers'].append([.284,[a,y0+.284,-13.15],[b,y1+.284,-13.15],[b,y1+.284,14.52],[a,y0+.284,14.52]])
        for s in [-1,1]:
            z=s*D
            profile('楣窗'+str(j),[(a,y0),(b,y1),(b,9.49),(a,9.49)],z-.033,z+.033,'Glass','xy')
            for k in range(5):
                x=a+(b-a)*k/5;y=y0+(y1-y0)*k/5
                box(x,(9.49+y)/2,z,.091,y-9.49,.138,'Cedar')
        for z in [14.52,12.13,7,2,-3,-8,-13.15]:
            link((a,y0-.101,z),(b,y1-.101,z),.26,'Cedar',.22)
            if z==14.52:link((a,y0+.021,z+.114),(b,y1+.021,z+.114),.052,'Opal',.054)
    for s in [-1,1]:
        for i in range(5):
            z=-11.55+i*5.83
            with at(s*15.67,0,z):
                hit(0,0,.58,.46,0,9.74,'pier')
                box(0,4.775,0,.375,9.55,.415,'Walnut')
                for k in [-1,1]:link((0,6.2,0),(0,9.532,k*1.84),.248,'Cedar',.283)
        for j in range(32):
            z=-11.61+j*.748
            box(s*15.38,6.984,z,.524,4.994,.109,'Cedar',s*(.17+.419*cos(j*.39)))
        for z in [12.842,-12.67]:
            for x in [6.059,14.532]:
                with at(s*x,0,z):
                    box(0,4.77,0,.397,9.54,.41,'Walnut',r=1)
                    box(0,.174,0,.529,.35,.54,'Graphite')
                    for k in [-1,1]:link((0,6.05,0),(k*1.848,9.528,0),.258,'Cedar',.246)
                    hit(0,0,.52,.53,0,9.55,'pier')
            for j in range(22):
                x=6.265+j*.41
                box(s*x,6.88,z,.103,4.963,.623,'Cedar',s*(.48+.384*cos(j*.298)),label='转角木格栅')
    with at(0,0,12):
        profile('折纸迎客檐',[(-6.51,4.27),(0,5.47),(6.51,4.27),(6.51,4.545),(0,5.745),(-6.51,4.545)],-.24,4.018,'Walnut','xy')
        for s in [-1,1]:
            link((s*6.51,4.454,4.019),(0,5.643,4.019),.096,'Honey',.05)
            for i in range(11):
                box(s*(i+.5)*.575,5.357-i*.106,1.95,.23,.131,4.086,'Cedar')
            link((s*4.7,6.539,0),(s*4.7,4.77,3.775),.043,'Bronze',round=True)
    # A large warm beam traverses the otherwise transparent gables.
    for z in [-D,D]:
        box(0,9.546,z,32.08,.322,.476,'Walnut')
        box(0,4.48,z,31.43,.492,.63,'Oxide')
    for x,h in roof[1:-1]:
        if h>10.1:
            hit(x,.685,.184,27.56,h-.087,.372,'slab')
    for s in [-1,1]:
        box(s*15,9.55,0,.422,.42,24.95,'Walnut')
        box(s*15,4.48,0,.46,.485,24.93,'Oxide')

def tidal():
    # Long, cresting eaves swept around radiused returns. Each ribbon
    # follows two offset lines in plan, with a distinct front overhang.
    for level in [1,2]:
        h=level*H
        def line(r):
            pts=corner(34+2*r,24+2*r,1.89+r,9)
            refined=[]
            for (x,z),(u,v) in zip(pts,pts[1:]+pts[:1]):
                num=max(1,ceil(math.hypot(x-u,z-v)/.706))
                for j in range(num):
                    a=x+(u-x)*j/num;b=z+(v-z)*j/num
                    k=(.5+.5*cos(a*.342+level*1.41))
                    refined.append((a,b+((1.74+.116*level)*k if b>10.01 else 0.)))
            return refined
        if level==2:waveFlash(line)
        outer=line(1)
        profile('浪檐底'+str(level),outer,h-.254,h+.036,'Ivory')
        inner=line(.74)
        for k,(r,c,t,hh) in enumerate([(1,'Pearl',.04,.733),(1.04,'Lagoon',-.246,.139),(1.02,'Champagne',-.277,.045)]):
            outer=line(r);inner=line(r-.14);N=len(outer)
            assert N==len(inner)
            vertices=[];faces=[]
            for i,((x,z),(u,v)) in enumerate(zip(outer,inner)):
                rise=.383*cos(.242*x+level*1.64)*sin(.193*z)+.246*sin(.34*z+.16*x)
                low=h+t
                top=low+hh+(rise if k==0 else 0)
                vertices.extend([(x,low,z),(u,low,v),(u,top,v),(x,top,z)])
                for j in range(4):faces.append((i*4+j,i*4+(j+1)%4,((i+1)%N)*4+(j+1)%4,((i+1)%N)*4+j))
            name='潮线'+str(level)+str(k)
            place(master(name,vertices,faces,smooth=True),c,Matrix.Identity(4))
    for s in [-1,1]:
        for i in range(5):
            x=s*(3.23+3.1*i)
            with at(x,0,D+1.025):
                drum(0,4.79,0,.273,9.58,'Ivory')
                drum(0,.093,0,.312,.19,'Lagoon')
                hit(0,0,.58,.58,0,9.62,'pier')
        for i in range(6):
            z=-10.134+i*4.02
            drum(s*16.75,4.89,z,.217,9.79,'Ivory')
            hit(s*16.75,z,.46,.46,0,9.79,'pier')
    for x in [-11.46,12.29]:
        with at(x,4.83,12.52):
            for i in range(21):
                a=i*.1
                box((i-10)*.337,2.211,.635*sin(pi*a*.48),.102,4.431,.47,'Copper' if i%3 else 'Oxide',a*.513-.42)
    for z in [-8,-1.53,5.04]:
        for s in [-1,1]:
            for i in range(11):box(16.82*s,6.967,z+(i-5)*.437,.546,4.498,.144,'Lagoon',s*(.36+.256*sin(i*.45)))
    for i in range(12):
        a=i*.086
        box((i-5.5)*.352,4.456,12.426,.076,.127,2.96+sin(2*pi*a)*.217,'Opal' if i in [1,10] else 'Cedar')
    # Wind cowl rising from an oval roof lantern.
    with at(-4.27,9.649,.77):
        drum(0,.522,0,3.63,1.046,'Smoke',2.42)
        hit(0,0,6.655,4.824,0,1.266,'wall')
        for j in range(36):
            a=j*pi/18
            box(3.64*cos(a),.526,2.418*sin(a),.064,1.068,.088,'Pewter')
    tideRoof()
def distant():
    layer('far')
    box(0,H*levels*.5,0,W*2,H*levels,D*2,'Smoke')
    for n in range(levels+1):
        h=n*H
        if variant==2:
            if n==2:
                def silhouette(r):
                    loop=corner(34+2*r,24+2*r,1.89+r,4)
                    ring=[]
                    for (x,z),(u,v) in zip(loop,loop[1:]+loop[:1]):
                        m=18 if z>12 and abs(x-u)>7 else 1
                        for j in range(m):
                            xx=x+(u-x)*j/m;zz=z+(v-z)*j/m
                            ring.append((xx,zz+(.986+.986*cos(xx*.342+2.82) if zz>10.01 else 0)))
                    return ring
                with at(0,h,0):
                    profile('远景波浪檐',silhouette(1),-.22,.32,'Pearl')
                    waveLoop('远景潮缘',silhouette(1),silhouette(.696),lambda x,z:.276,lambda x,z:.627+.157*cos(x*.232+z*.11),'Lagoon')
            else:
                with at(0,h,0):profile('远景弧板',corner(35.86,26.17,3.24,5),-.22,.32,'Pearl')
        else:box(0,h,0,W*2+.72,.53,D*2+.7,'Ivory' if variant==0 else 'Walnut')
        if n==0:continue
        for s in [-1,1]:
            box(0,h-.816,s*D,2*W,.963,.331,accent)
            box(s*W,h-.816,0,.28,.961,2*D,accent)
    for s in [-1,1]:
        for j in range(6):
            x=(j/5-.5)*W*2
            box(x,H*levels/2,s*(D+.697),.974 if not variant else .366,H*levels,1.28,'Cedar' if variant==1 else 'Bone')
    if variant==0:
        # A 16-sided glazed drum keeps the copper ribs legible at the
        # last transition. The distant batch remains a single opaque draw.
        pottery('远景采光穹',[(0,5.47),(.97,5.175),(2.284,3.986),(3.064,1.987),(3.168,.931)],16)
        with at(0,14.922,2.275):
            unit('远景采光穹','Smoke',0,0,0)
            drum(0,3.22,0,1.061,.164,'Copper')
            for j in range(8):
                with at(0,0,0,j*pi/4):
                    points=[(5.47,0,0),(5.175,.97,0),(3.986,2.284,0),(1.987,3.064,0),(.931,3.168,0)]
                    for p,q in zip(points,points[1:]):link(p,q,.141,'Copper')
        box(0,14.503,0,44.6,.839,36.48,'Ivory')
        copperDeck(True)
    elif variant==1:
        gableSkin(True)
    else:
        tideRoof(True)
        for s in [-1,1]:box(s*11.6,6.94,12.62,6.02,4.211,.46,'Copper')
    box(0,4.26,D+1.96,8.4,.41,4.1,accent)
    box(0,2,D+.088,4.77,4.1,.295,'Ink')
    box(0,3.66,D+.276,4.21,.48,.138,'Honey')
def shrub(scale=1,out=False):
    s=scale
    drum(0,0,0,.545*s,.752*s,'Ivory' if out else 'Bone',name='陶钵')
    drum(0,.651*s,0,.457*s,.054*s,'Basalt')
    drum(0,.595*s,0,.543*s,.041*s,'Champagne')
    hit(0,0,s*.98,s*.98,0,s*.946,'fixture')
    for i in range(13):
        a=i*2.39997;h=(.617+i*.068)*s
        with at(0,.665*s,0,a):
            p=(.036*s,.053*s,.081*s)
            place(masters['栀子叶'],'Leaf' if i%3 else 'Buds',move(*p)@Matrix.Rotation(.942-.114*i,4,'X')@Matrix.Diagonal((s*.118,h,s*.524,1)))
def pendant(x,z,y=2.687,rad=.324):
    with at(x,y,z):
        link((0,.315,0),(0,4.44-y,0),.029,'Bronze',round=True)
        drum(0,0,0,rad,.38,'Copper' if variant else 'Champagne',name='铃罩')
        drum(0,-.017,0,rad*.877,.079,'Opal')
def carpet(x,z,w,d,r=.43):
    with at(x,.008,z):
        profile(f'地毯 {w} {d}',corner(w,d,r),-.007,.007,['Carpet','Dune','Twill'][variant])
        for s in [-1,1]:
            for j in [0,1]:box(0,.009,s*(d*.5-.172-.061*j),w-.49,.005,.024,'Rice')
def chair(x,z,a=0,c=None,canSit=False):
    with at(x,0,z,a):
        colour=c or upholstery
        unit('弧背椅',colour,0,.291,0)
        unit('卷边椅壳',colour,0,.389,0)
        for s in [-1,1]:
            for k in [-1,1]:link((.31*s,0,.287*k),(.251*s,.321,.218*k),.053,'Bronze',round=True)
        hit(0,0,.79,.79,0,.869)
        if canSit:action(-.511,-.934,'seat','就座休息',r=1.1)
def desk(x,z,w=2,d=.94,h=.79,style=0):
    with at(x,0,z):
        box(0,h-.044,0,w,.088,d,'Ivory' if style else wood,r=1)
        for k in [-1,1]:
            box((w*.5-.213)*k,h*.47,0,.133,h*.94,d*.757,'Bronze',r=1)
            box((w*.5-.213)*k,.039,0,.236,.076,d*.886,'Graphite')
        if style:box(0,h*.49,-.303,w-.397,h*.686,.065,wood)
        hit(0,0,w,d,0,h)
def keyboard(x,h,z):
    with at(x,h,z):
        box(0,.014,0,.402,.028,.152,'Graphite',r=1)
        for i in range(4):box(0,.031,(i-1.5)*.033,.387,.009,.021,'Pewter')
        box(.263,.019,0,.058,.034,.096,'Pearl',r=2)
def pc(x,h,z,a=0):
    with at(x,h,z,a):
        box(0,.015,0,.26,.03,.18,'Graphite',r=1)
        box(0,.138,0,.074,.237,.06,'Pewter')
        box(0,.353,0,.589,.359,.053,'Ink',r=1)
        box(0,.356,.029,.551,.319,.014,'LCD')
        box(-.185,.36,.041,.121,.236,.012,'Celadon')
        for i in range(4):
            box(-.083+.072*i,.298+.022*i,.043,.041,.129+.044*i,.01,'Ice')
        box(0,.327,-.032,.089,.064,.018,'Champagne')
def receipt(x,y,z):
    with at(x,y,z,.07):
        box(0,.002,0,.139,.004,.188,'Pearl')
        for j in range(5):box(-.009,.0046,(j-2)*.02,.084+j*.007,.0011,.003,'Smoke')
        box(-.012,.005,.061,.054,.002,.008,accent)
        box(.087,.006,0,.011,.011,.132,'Bronze',-.107)
        box(-.081,.009,-.071,.086,.006,.054,accent,-.144)
        box(-.09,.013,-.072,.013,.002,.01,'Brass')
def cup(x,y,z):
    with at(x,y,z):
        drum(0,.006,0,.078,.012,'Ivory')
        drum(0,.012,0,.053,.086,'Pearl',name='陶钵')
        drum(0,.09,0,.045,.005,'Walnut')
        box(.058,.055,0,.024,.043,.024,'Ivory',r=1)
def atm(x,z,a,title,key):
    with at(x,0,z,a):
        box(0,1.11,0,1.239,2.22,.783,accent,r=1)
        for s in [-1,1]:
            box(.571*s,1.09,.457,.084,2.174,.66,'Pewter',r=1)
            box(.576*s,1.492,.795,.019,.714,.012,'Ice')
        box(0,.987,.551,1.062,.131,.437,'Graphite',r=1)
        box(0,1.424,.424,.838,.568,.102,'Graphite',r=1)
        label(0,1.421,.482,.729,.456,title,'@atm',0,3)
        label(0,1.955,.417,.968,.246,'自助银行','ATM   /   24 H')
        for i in range(3):
            for j in range(4):box(.037*(i-1),1.065,.571+.037*j,.029,.022,.028,'Status' if i==2 and j==3 else 'Pewter')
        for x in [-.32,.32]:
            box(x,1.112,.462,.195,.089,.141,'Graphite',r=1)
            box(x,1.119,.538,.131,.017,.021,'Status')
        box(0,.754,.414,.486,.144,.084,'Graphite')
        box(0,.779,.461,.365,.034,.014,'Pewter')
        hit(0,.151,1.26,1.22,0,2.23)
        action(0,1.53,'service',title,key,r=1.19)
def ticket(x,z,a=0):
    with at(x,0,z,a):
        box(0,.071,0,.871,.142,.736,'Graphite',r=1)
        box(0,.793,0,.724,1.36,.542,accent,r=1)
        box(0,.896,.277,.513,.186,.109,'Ink',r=1)
        box(0,.936,.341,.329,.031,.02,'Ice')
        box(0,.933,.396,.079,.009,.097,'Ivory')
        box(0,1.395,.096,.857,.739,.429,'Bronze',r=1)
        label(0,1.402,.321,.754,.608,'请取号','@atm',0,3)
        label(0,.597,.283,.622,.254,'取号','TICKET')
        hit(0,0,.87,.767,0,1.79)
        action(0,1.06,'ticket','取号与查叫号',r=1.45)
def counter(x,z,a,services):
    with at(x,0,z,a):
        gap=3.082 if variant else 3.52
        w=len(services)*gap
        box(0,.411,-2.514,w+.095,.822,.384,wood)
        box(0,2.6,-2.514,w+.095,3.556,.231,accent)
        hit(0,-2.514,w+.1,.389,0,4.43,'partition')
        for i in range(int(w/.183)):box(-w/2+.113+i*.183,2.56,-2.362,.047,3.588,.117,wood)
        box(0,2.865,-2.261,min(4.93,w-.22),1.314,.175,'Bronze')
        label(0,2.865,-2.164,min(4.79,w-.32),1.206,'@queue','',0,2)
        for s in [-1,1]:
            box(s*w/2,.91,-1.253,.112,1.82,2.493,'Frit')
            box(s*w/2,1.845,-1.253,.159,.064,2.493,'Champagne')
            hit(s*w/2,-1.253,.119,2.49,0,1.85,'partition')
        for j,(title,key) in enumerate(services):
            with at((j-(len(services)-1)*.5)*gap,0,0):
                low=variant==1 and j==0
                h=.823 if low else 1.056
                box(0,h/2,0,gap-.074,h,.897,wood,r=1)
                box(0,.093,0,gap,.186,.957,'Basalt')
                box(0,h-.057,0,gap,.115,1.106,'Ivory',r=1)
                box(0,h-.142,.48,gap,.027,.03,'Honey')
                for k in range(12):box((k-5.5)*.17,h/2,.452,.059,h-.32,.048,accent)
                # Recessed card reader and a small slotted brass pass tray.
                box(.974,h+.027,.268,.129,.054,.178,'Graphite',r=1)
                box(.974,h+.055,.237,.096,.004,.071,'Ice')
                for row in range(3):
                    box(.974,h+.056,.295+row*.017,.096,.007,.011,'Pewter')
                box(-.067,h+.008,.343,.29,.016,.195,'Bronze',r=1)
                box(-.067,h+.017,.343,.253,.003,.162,'Pine')
                label(0,h*.503,.489,1.566,.362,f'{j+1:02}   {title}','COUNTER   ·   '+str(j+1))
                hit(0,0,gap,1.115,0,h)
                if j:
                    box(-gap/2,1.184,.296,.065,1.227,1.406,'Frit')
                    box(-gap/2,1.82,.296,.078,.054,1.424,'Bronze')
                    box(-gap/2,.566,.296,.081,.052,1.424,'Bronze')
                    box(-gap/2,1.191,1.002,.079,1.286,.037,'Bronze')
                    box(-gap/2,.315,.941,.067,.63,.086,'Bronze')
                    box(-gap/2,.038,.941,.182,.076,.243,'Graphite')
                    for offset in [.226,-.226]:
                        box(-gap/2,1.101,offset,.136,.096,.089,'Champagne',r=1)
                    hit(-gap/2,.296,.126,1.446,0,1.843,'partition')
                pc(.554,h,.031,pi);keyboard(.553,h,-.324)
                receipt(-.471,h,.284);cup(-.865,h,-.29)
                staff(0,-1.038)
                action(0,1.32,'counter',title,key,r=1.32)
                pendant(0,.056,3.21,.294)
                plan['tellers'].append(dict(label=title,service=key,position=loc(0,0,1.32)))
        for j in range(len(services)+1):
            with at((j-len(services)/2)*gap,0,0):
                for s in [2.032,3.718]:
                    drum(0,0,s,.169,.102,'Bronze',name='栏杆座')
                    drum(0,.518,s,.04,.848,'Bronze',name='圆杆')
                    drum(0,.937,s,.061,.113,'Champagne')
                box(0,.916,2.875,.045,.077,1.694,accent)
                hit(0,2.875,.161,1.861,0,.993,'fixture')


def salon(x,z,a,title,task='seat',key='',n=3):
    with at(x,0,z,a):
        width=1.166*n+1.47
        carpet(0,.08,width,4.02)
        for j in range(n):
            chair((j-n*.5+.5)*1.126,1.141,0,upholstery,j==0)
        drum(.269,.236,-.278,.279,.451,'Champagne')
        drum(.269,.501,-.278,.638,.083,'Ivory')
        cup(.398,.543,-.26);receipt(.047,.543,-.357)
        hit(.269,-.278,1.239,1.239,0,.55)
        pendant(.27,-.278,2.63,.39)
        if task!='seat':action(.269,-1.59,task,title,key,pi)
        if n>=3:
            with at(-width/2+.28,0,-.666):shrub(.72)
def writer(x,z,a):
    with at(x,0,z,a):
        desk(0,0,2.58,.983,.972,1)
        for j in [-1,1]:
            receipt(.577*j,.973,.135)
            box(.573*j,.998,-.21,.422,.049,.206,accent,r=1)
            box(.573*j,1.025,-.21,.385,.006,.18,'Pearl')
        box(0,1.303,-.353,1.285,.486,.061,accent)
        label(0,1.308,-.314,1.233,.433,'填单台','FORMS')
        for k in [-1,1]:box(.481*k,1.041,-.353,.033,.139,.033,'Bronze')
        action(0,1.235,'form','填写业务单')
def concierge(x,z,a=0):
    with at(x,0,z,a):
        shape=corner(3.841,1.416,.593,8)
        profile('前台踢脚',shape,0,.117,'Bronze')
        profile('前台曲面',corner(3.746,1.312,.545,8),.117,.984,accent)
        profile('前台石英台面',corner(3.95,1.473,.617,8),.983,1.073,'Ivory')
        for j in range(21):box((j-10)*.124,.543,.653,.047,.827,.054,'Champagne')
        label(0,.556,.704,1.747,.423,'综合服务','RECEPTION')
        hit(0,0,3.853,1.453,0,1.076)
        pc(.621,1.073,-.08,pi);keyboard(.604,1.073,-.416)
        receipt(-.439,1.073,.312)
        staff(0,-1.145)
        action(0,1.533,'service','综合账户服务','home',r=1.363)
def archive(x,z,w,records=False):
    with at(x,0,z):
        box(0,1.088,0,w,2.176,.46,wood)
        hit(0,0,w,.576,0,2.201)
        N=max(2,int(w/.548))
        for k in range(4):
            y=.116+.511*k
            box(0,y,.25,w,.041,.174,'Ivory')
            for j in range(N):
                xx=(j-(N-1)*.5)*w/N
                if records:
                    box(xx,y+.25,.245,w/N-.032,.438,.055,'Pewter',r=1)
                    box(xx,y+.292,.285,.19,.08,.051,'Bronze')
                    box(xx,y+.135,.282,.153,.036,.042,'Graphite')
                else:
                    c=[accent,'Bone','Oxide','Lagoon','Cedar'][(j*3+k)%5]
                    box(xx,y+.216,.24,w/N-.048,.385,.082,c,r=1)
                    box(xx,y+.267,.285,w/N-.123,.059,.024,'Pearl')
                    box(xx+.053,y+.215,.288,.016,.388,.017,'Bronze')
def wc(w,d):
    # Staggered privacy baffles, inward-facing WC and two basins.
    rear=-d/2+.16;left=-w/2+.167
    for j in range(2):
        x=left+1.065+j*(w-.334)*.5
        with at(x,0,rear+.574):
            box(0,.583,-.302,.465,.827,.253,'Pearl',r=2)
            drum(0,0,.217,.25,.421,'Pearl',.368,'陶钵')
            drum(0,.431,.215,.268,.058,'Ivory',.402)
            box(0,1.01,-.302,.126,.026,.081,'Pewter')
            hit(0,.07,.592,1.195,0,.961)
            box(-.631,1.117,-.305,.366,.374,.19,'Pewter',r=1)
            box(-.624,.906,-.272,.156,.164,.087,'Pearl')
            # Offset partial screen fixed to the left jamb. One clear side
            # passage per cubicle, with an opaque return hiding the fixtures.
            box(-.321,1.243,1.565,1.486,2.48,.097,wood)
            box(-.321,2.467,1.565,1.49,.068,.128,'Bronze')
            box(-.321,.058,1.565,1.49,.114,.128,'Bronze')
            box(.378,1.243,1.566,.071,2.48,.14,'Pewter')
            box(.218,1.233,1.636,.047,.39,.055,'Bronze',r=1)
            box(-.321,1.691,1.627,.366,.231,.035,accent,r=1)
            label(-.321,1.691,1.65,.341,.213,'0'+str(j+1),'WC')
            hit(-.321,1.565,1.486,.127,0,2.48,'partition')
        x=left+(j+1)*(w-.334)*.5
        box(x,1.282,rear+1.078,.091,2.564,2.15,'Pine')
        hit(x,rear+1.078,.091,2.15,0,2.56,'partition')
    with at(left+.421,0,.792,pi/2):
        box(0,.433,0,1.732,.864,.774,wood,r=1)
        box(0,.881,0,1.804,.077,.844,'Ivory',r=1)
        hit(0,0,1.814,.864,0,1.013)
        for x in [-.431,.431]:
            drum(x,.918,0,.314,.131,'Pearl',.239,'陶钵')
            box(x,1.055,-.293,.04,.267,.047,'Pewter')
            box(x,1.191,-.191,.04,.039,.239,'Pewter')
        box(0,1.687,-.413,1.749,1.066,.05,'Smoke')
        box(0,2.251,-.387,1.779,.066,.078,'Opal')
        action(0,1.125,'wash','洗手')
    box(0,2.616,rear+2.12,w-.22,.114,.212,'Bronze')
    box(0,2.556,rear+2.12,w-.28,.036,.168,'Opal')
    box(w*.5-.423,1.304,1.259,.495,.54,.326,'Ivory',r=1)
    box(w*.5-.423,1.114,1.434,.221,.089,.053,'Graphite')
def furnish(w,d,title,kind):
    large=w>9.1 and d>7.36
    rear=-d/2+.48
    if kind=='wc':
        wc(w,d);return
    if kind in ('meeting','studio'):
        # Briefing suites have a separate table, screen, credenza and chairs.
        N=max(2,min(5,int((w-2.53)/1.17)))
        sz=N*1.17+.33
        carpet(0,0,sz+1.314,3.975)
        desk(0,0,sz,1.219,.814)
        for j in range(N):
            x=(j-(N-1)*.5)*1.17
            for s in [-1,1]:
                chair(x,1.139*s,pi if s<0 else 0,'Rice' if j%2 else upholstery)
                receipt(x,.815,s*.389)
            if j%2==0:cup(x-.219,.815,.107)
        for i in [-1,1]:pendant(i*sz*.278,0,2.748,.314)
        box(0,2.22,rear-.231,3.187,1.74,.133,'Graphite',r=1)
        label(0,2.216,rear-.155,3.077,1.625,'@brief' if kind=='meeting' else '@class','',0,4)
        action(sz/2+.771,0,'brief' if kind=='meeting' else 'learn',title,r=1.238)
        archive(-w/2+1.46,rear,1.843,True)
        with at(w/2-.948,0,-d/2+1.02):shrub(1.121)
        desk(0,rear+.111,3.716,.693,.753,1)
        box(0,.842,rear+.111,.979,.174,.411,'Ink',r=1)
        for i in [-1,1]:box(1.344*i,.916,rear+.111,.194,.33,.241,'Graphite',r=1)
    elif kind in ('office','manager'):
        count=max(1,min(3,int((w-2)/2.49)))
        for row in range(2 if large else 1):
            z=1.344 if row else -.679
            for j in range(count):
                x=(j-(count-1)*.5)*2.463
                desk(x,z,2.293,.936,.81,1)
                pc(x+.125,.811,z+.082,pi);keyboard(x+.125,.811,z-.28);receipt(x-.621,.811,z)
                chair(x,z-.981,pi)
                if not row and j==0:action(x-1.729,z,'service',title,'statement',-pi/2)
        archive(0,rear,min(4.678,w-1.731))
        if large:archive(-w/2+1.407,rear,1.855,True)
        if kind=='manager' or not large:
            for j in [-1,1]:chair(j*.624,.683,0,'Tea')
    elif kind=='records':
        for j in [-1,1]:
            archive(j*(w/4-.23),rear,w*.5-.694,True)
        desk(0,.067,2.316,.817,.922,1);receipt(-.276,.923,.118)
        box(.488,1.066,0,.574,.276,.461,'Graphite',r=1)
        box(.488,1.108,.207,.478,.052,.163,'Pearl')
        action(0,1.265,'service','调阅个人账单','statement')
    elif kind in ('tea','lounge'):
        salon(0,0,0,title,'tea','',3 if w>6 else 2)
        box(0,.516,rear,3.618,1.032,.716,wood)
        hit(0,rear,3.618,.73,0,1.051)
        for i in range(3):
            cup(-.911+i*.331,1.032,rear)
        box(.689,1.344,rear,.523,.633,.431,accent,r=2)
        box(.689,1.296,rear+.211,.368,.368,.165,'Graphite')
        cup(.689,1.115,rear+.234)
    else:
        key={'vip':'home','wealth':'save','wire':'transfer','cash':'deposit'}[kind]
        x=1.786 if large else 0
        with at(x,0,0):
            desk(0,-.285,2.488,1.034,.814,1)
            pc(.556,.814,-.285,pi);receipt(-.286,.815,-.084);cup(.903,.815,-.37)
            chair(0,-1.349,pi)
            for s in [-1,1]:chair(.644*s,.844,0,'Rice' if kind=='vip' else upholstery)
            action(0,1.736,'service',title,key,r=1.31)
            pendant(0,-.232,2.744,.312)
        if w>7.975:archive(w*.5-1.853,rear,2.472,kind=='wire')
        else:
            with at(w*.5-.684,0,-.85,-pi/2):archive(0,0,2.28,kind=='wire')
        with at(-w*.5+.842,0,-d*.5+.956):shrub(.996)
        carpet(x,.126,3.789,3.91)
        box(0,2.167,rear-.276,2.473,1.631,.114,'Bronze')
        label(0,2.167,rear-.201,2.358,1.528,'@art',kind,0,4)
        if large:salon(-2.953,.38,0,title,'seat','',2)
    with at(w*.5-.858,0,d*.5-.891):shrub(.718)
def reveal(w,panel):
    box(0,.43,0,w,.86,.143,wood)
    box(0,.873,.035,w,.067,.269,'Ivory')
    box(0,4.125,0,w,.63,.147,'Bone')
    box(0,3.795,.086,w,.065,.186,'Champagne')
    box(0,3.743,.084,w-.034,.042,.106,'Honey')
    for s in [-1,1]:
        box(s*(w/2-.294),2.303,0,.588,2.944,.16,'Ivory')
        for j in range(4):
            x=s*(w/2-.134*j-.074)
            box(x,2.305,.083,.063,2.939,.147,'Bronze')
    if panel:
        box(0,2.316,-.031,min(3.767,w-.651),3.037,.207,accent)
        for j in range(10):
            box((j-4.5)*.351,2.355,.069,.103,2.954,.046,wood)
    n=ceil(w/1.947)
    for i in range(1,n):
        x=(i/n-.5)*w
        if not panel or abs(x)>1.86:box(x,2.313,0,.057,2.97,.082,'Graphite')
def suite(n,x,z,w,d,a,title,kind):
    room(n,title,kind,x,z,d if abs(sin(a))>.5 else w,w if abs(sin(a))>.5 else d)
    front=d/2
    with at(x,0,z,a):
        # Physical door opening with leaf parked in its side pocket.
        for s in [-1,1]:
            side=w*.5-.067
            px,_,pz,_=loc(s*side,0,0)
            if (W-abs(px)<.93 or D-abs(pz)<.93) and kind not in ('wc','records'):
                # Windows behind the curtain wall face the occupied rooms.
                with at(s*side,0,0,-s*pi/2):
                    reveal(d,False)
            else:
                box(s*side,2.216,0,.134,4.431,d,'Ivory')
                box(s*(side-.071),.158,0,.061,.313,d-.06,wood)
                box(s*(side-.093),.322,0,.028,.021,d-.09,'Champagne')
                for i in range(1,int(d/1.384)+1):
                    zz=(i/(int(d/1.384)+1)-.5)*d
                    box(s*(side-.073),2.28,zz,.02,3.91,.023,'Bone')
                if d>7.3 and (s<0 or kind in ('meeting','studio','office')):
                    with at(s*(side-.096),2.407,0,-s*pi/2):
                        box(0,0,0,2.533,1.688,.042,'Bronze')
                        label(0,0,.029,2.441,1.591,'@botany' if s<0 else '@sail',title,0,4)
            hit(s*side,0,.134,d,0,4.431,'partition')
            l=w/2-1.005;mid=s*(1+l/2)
            if kind in ('wc','records'):
                box(mid,2.216,front,l,4.432,.155,'Ivory')
            else:
                box(mid,.44,front,l,.88,.163,wood)
                box(mid,2.304,front,l,2.87,.039,'Frit')
                box(mid,4.076,front,l,.681,.185,'Bone')
                for y in [1.093,1.239,2.847,3.736]:box(mid,y,front,l,.053,.096,'Bronze')
                for j in range(1,ceil(l/1.877)):box(s*(1+j*l/ceil(l/1.877)),2.294,front,.056,2.955,.107,'Bronze')
            hit(mid,front,l,.155,0,4.424,'partition')
            box(s*1.025,1.463,front,.128,2.92,.273,'Bronze')
            box(s*1.121,1.465,front+.147,.039,2.916,.057,'Opal')
        px,_,pz,_=loc(0,0,-front)
        if (W-abs(px)<.91 or D-abs(pz)<.91) and kind not in ('wc','records'):
            with at(0,0,-front):
                reveal(w,kind in ('meeting','studio','wealth','cash','wire','vip'))
        else:
            box(0,2.248,-front,w,4.496,.134,'Bone')
        hit(0,-front,w,.134,0,4.49,'partition')
        box(0,3.647,front,2.066,1.566,.176,accent)
        hit(0,front,2.066,.187,2.851,1.58,'partition')
        box(0,2.86,front,2.184,.087,.228,'Champagne')
        label(0,3.277,front+.101,1.943,.574,title,{'wc':'WASHROOM','wealth':'WEALTH','vip':'PRIVILEGE','meeting':'BOARDROOM','wire':'TRANSFER','tea':'TEA ROOM','studio':'STUDIO','manager':'MANAGER','office':'OFFICE','lounge':'LOUNGE','cash':'SAVINGS','records':'ARCHIVE'}[kind])
        plan['floors'][n]['rooms'][-1]['door']=loc(0,0,front)
        box(0,4.303,0,min(3.85,w-.477),.13,.39,'Ivory')
        box(0,4.23,0,min(3.76,w-.563),.053,.301,'Opal')
        furnish(w,d,title,kind)

def ceiling(v):
    # The lobby has a purpose-built canopy over each waiting arrangement.
    for x,z,a,width in [
       [(-13.305,1.062,-pi/2,7.1),(13.305,1.062,pi/2,7.1)],
       [(8.933,1.871,.142,6.54)],
       [(-10.578,.911,-pi/2,5.86)]][v]:
        with at(x,4.18,z,a):
            profile('吊楣'+str(v),corner(width,4.628,.98,7),0,.241,wood)
            for j in range(9):
                box(0,-.045,(j-4)*.43,width-.684,.09,.179,'Opal' if j in (1,7) else accent)
            for s in [-1,1]:
                for k in [-1,1]:box(s*(width/2-.711),.25,k*1.677,.077,.262,.077,'Bronze')
    if v==0:
        for s in [-1,1]:
            for j in range(3):
                with at(s*(7.87+j*.293),4.246,9.275):
                    box(0,0,0,.161,.388,11.132,'Walnut' if j!=1 else 'Champagne')
    elif v==1:
        with at(-6.627,4.335,1.256):
            for j in range(13):
                box(.783*(j-6),0,0,.256,.293,6.012,'Cedar')
    else:
        with at(1.1,4.32,3.86):
            for j,k in enumerate([1.32,1.978,2.506]):
                ring('光潮'+str(j),k-.136,k,.245,'Pewter',n=20)
                with at(0,-.137,0):ring('光潮灯'+str(j),k-.104,k-.036,.038,'Opal',n=20)
def floorplan(n):
    rear=-D+3.585
    if not n:ceiling(variant)
    # The back of each branch has a different service core.
    suite(n,[-5.561,1.929,5.014][variant],rear,4.963,6.251,0,'洗手间','wc')
    if variant==0:
        rearRooms=[
          [('跨岛汇款','wire'),('贵宾接待','vip')],
          [('财富咨询','wealth'),('客户档案室','records')],
          [('行长室','manager'),('行政办公室','office')]]
        for j,(title,k) in enumerate(rearRooms[n]):
            suite(n,[2.22,13.58][j],rear,[10.366,12.24][j],6.28,0,title,k)
        if n==0:
            counter(0,-3.151,0,[('存款','deposit'),('取款','withdraw'),('汇款','transfer'),('查询','statement')])
            salon(-13.305,1.062,-pi/2,'候客',n=4)
            salon(13.305,1.062,pi/2,'候客',n=4)
            writer(-9.437,7.95,0)
            writer(11.317,7.87,0)
            for i,(txt,key) in enumerate([('存款','deposit'),('取款','withdraw'),('账单','statement')]):
                atm(-18.794,8.506+i*2.293,pi/2,txt,key)
            ticket(-2.575,11.673);concierge(4.427,11.487)
            suite(n,16.566,10.838,8.8,6.127,-pi/2,'财富管理','wealth')
            for s in [-1,1]:
                with at(s*9.55,0,-4.667):shrub(1.228)
                with at(s*7.712,0,11.826):shrub(1.016)
                for i in range(3):box(s*(5.42+i*.108),.006,4.767,.042,.011,7.733,'Champagne')
            with at(0,.008,5.976):
                for i,R in enumerate([2.46,2.693,2.796]):ring('中庭罗盘'+str(i),R-.058,R,.011,'Bronze' if i==0 else 'Champagne',n=38)
        else:
            choices=[
              [('资产规划室','wealth'),('私人会客厅','vip'),('家庭储蓄室','cash'),('茶叙室','tea')],
              [('运营办公室','office'),('董事会议厅','meeting'),('业务研修室','studio'),('职员休息室','lounge')]]
            for j,(title,k) in enumerate(choices[n-1]):
                s=-1 if j<2 else 1
                suite(n,s*14.013,(-.157 if j%2==0 else 10.283),10.38 if j%2==0 else 10.276,11.21,-s*pi/2,title,k)
            salon(0,11.506,0,'候客走廊',n=4)
            with at(-5.295,0,12.859):shrub(1.149)
            with at(5.295,0,12.859):shrub(1.149)
    elif variant==1:
        for j,(title,k) in enumerate([[('贵宾室','vip'),('财富管理','wealth')],[('信贷办公室','office'),('客户档案','records')]][n]):
            suite(n,-11.244+j*6.867,rear,6.815,6.28,0,title,k)
        if n==0:
            counter(-6.627,.217,0,[('存款','deposit'),('取款','withdraw'),('账单','statement')])
            salon(8.933,1.871,.142,'等候区',n=4)
            concierge(8.113,7.944,-.27);ticket(-2.166,8.402)
            writer(-8.169,7.933,.115)
            for i,(txt,key) in enumerate([('账户','home'),('转账','transfer'),('取款','withdraw')]):
                atm(-13.88,3.214+i*2.697,pi/2,txt,key)
            with at(12.345,0,7.763):shrub(1.24)
        else:
            for j,(title,k) in enumerate([('邻里会议室','meeting'),('家庭储蓄室','cash'),('社区茶室','tea')]):
                suite(n,-9.78+j*9.78,6.665,9.741,9.886,pi,title,k)
            for x in [-13.18,13.18]:
                with at(x,0,-2.28):shrub(.912)
    else:
        for j,(title,k) in enumerate([[('跨岛转账','wire'),('贵宾接待','vip')],[('经理办公室','manager'),('账册室','records')]][n]):
            suite(n,[-11.873,11.794][j],rear,[7.387,7.672][j],6.28,0,title,k)
        if n==0:
            counter(10.748,3.967,-pi/2,[('存款','deposit'),('取款','withdraw'),('转账','transfer')])
            ticket(2.051,7.546,-.187);concierge(-4.927,6.971,.219)
            writer(-3.676,1.294,-.22)
            salon(-10.578,.911,-pi/2,'等候区',n=3)
            for i,(txt,key) in enumerate([('存款','deposit'),('取款','withdraw'),('查询','statement')]):
                atm(-14.811,3.349+i*2.586,pi/2,txt,key)
            with at(5.781,0,.291):shrub(.904)
        else:
            suite(n,-9.697,5.339,11.51,10.093,pi,'海景会议厅','meeting')
            suite(n,.391,5.339,8.61,10.093,pi,'财富管理室','wealth')
            suite(n,10.124,5.339,10.795,10.093,pi,'汇兑办公室','office')
    title=plan['floors'][n]['title']
    room(n,title,'hall',0,(D-.8 if not n else -D+8.255),4.28,1.2)
    for s in [-1,1]:
        for j in range(4):
            z=(-D*.8)+j*D*.52
            x=(W*.387 if variant else 6.846)*s
            box(x,4.377,z,.234,.078,3.56,'Bronze')
            box(x,4.319,z,.152,.057,3.496,'Opal')
    for i in [-1,1]:
        x=E+i*1.081
        box(x,.006,-D+6.806,.058,.01,3.983,'Champagne')
    if n==0:
        label(E,3.772,-D+4.647,3.618,.632,'楼上　·　'+plan['floors'][1]['title'],'↑   LIFT    /    STAIRS')
    else:
        action(E+1.736,-D+7.794,'guide','本层导览')


def build(v):
    global W,D,S,E,levels,variant,accent,wood,ground,upholstery,plan
    variant=v
    W,D,S,E,levels,accent,wood,ground,upholstery=[
       (20,16,-16.45,-10.85,3,'Emerald','Walnut','Paving','Pine'),
       (15,12,11.95,6.83,2,'Oxide','Cedar','Terrazzo','Earth'),
       (16,11,-5.67,-.2,2,'Lagoon','Ash','SeaSalt','Ocean')][v]
    titles=[['铜穹营业厅','私人银行与财富规划','行政与会议'],['社区营业厅','邻里会客与办公'],['汇兑营业厅','海景会议与财富管理']][v]
    plan=dict(variant=v,width=2*W,depth=2*D,entrance=[0,D],arrival=[0,[21,16,16][v]],height=H*levels,
              floors=[dict(title=title,rooms=[],y=rnd(n*H)) for n,title in enumerate(titles)],
              covers=[],signs=[],blocks=[],actions=[],clerks=[],landings=[],stairs=[],tellers=[])
    manifest.append(plan)
    layer('skin')
    for n in range(levels+1):
        with at(0,H*n,0):
            holes=[(S-2.3,S+2.3,-D+.55,-D+6.89)] if 0<n<levels else []
            if v==0 and n>0:
                holes.append((-5.3,5.3,-2.55,7.10))
                if n<levels:
                    for s in [-1,1]:
                        rail(s*5.33,2.275,9.724,pi/2)
                        rail(0,2.275+s*4.847,10.66,0)
                else:
                    # A continuous skylight liner closes the four shoulders.
                    box(0,-.049,2.275,10.6,.097,9.65,'Glass')
                    hit(0,2.275,10.6,9.65,-.097,.097,'slab')
            if not (v==1 and n==levels):slab(n,holes)
            else:
                # Suspended light rails, ring beam and acoustic rafts.
                for zz in [-10.06,-5.58,-1.16,3.27,7.695,10.214]:
                    box(0,-.26,zz,30,.188,.268,'Walnut')
                for i in range(18):
                    xx=(i-8.5)*1.658
                    box(xx,-.197,0,1.057,.136,23.937,'Ash' if i%3 else 'Cedar')
                for xx in [-13.01,-6.02,.29,6.96,13.68]:
                    box(xx,-.305,0,.149,.182,23.975,'Walnut')
                box(0,-.342,0,29.93,.037,23.992,'Frit')
            if n<levels:
                stair(n);elevator(n)
    for a,w,z in [(0,W,D),(pi,W,D),(pi/2,D,W),(-pi/2,D,W)]:
        with at(0,0,0,a):
            with at(0,0,z):curtain(w,a==0,abs(a)==pi/2)
    [acropolis,timber,tidal][v]()
    if v==0:copperDeck()
    entrance()
    for n in range(levels):
        layer('F'+str(n+1))
        with at(0,H*n,0):floorplan(n)
    distant()
    bpy.context.scene['layout'+str(v)]=pack(plan)
def encode(mesh):
    # UV seam and hard/soft normals follow the edited Blender loop corners.
    mesh.calc_loop_triangles()
    uv=mesh.uv_layers.active
    index={};faces=[];corners=[]
    for tri in mesh.loop_triangles:
        assert tri.area>1e-10,(mesh.name,tri.index,tri.area)
        for i in tri.loops:
            p=mesh.vertices[mesh.loops[i].vertex_index].co
            n=mesh.corner_normals[i].vector;u=uv.data[i].uv
            assert n.length>.985 and n.length<1.015,mesh.name
            rec=tuple(vec([p.x,p.z,-p.y,n.x,n.z,-n.y,u.x,u.y]))
            if rec not in index:index[rec]=len(corners);corners.append(rec)
            faces.append(index[rec])
    # signed normal, local coords and UV, all bounded in metres.
    scale=max(max(abs(r[i]) for i in (0,1,2,6,7)) for r in corners)
    buffer=bytearray()
    for r in corners:
        buffer+=struct.pack('<8h',*(round(x*32767/(1 if 3<=i<6 else scale)) for i,x in enumerate(r)))
    buffer+=struct.pack('<%dH'%len(faces),*faces)
    return [mesh.name,len(corners),scale,base64.b64encode(buffer).decode('ascii')]
def export():
    plans=[json.loads(bpy.context.scene['layout'+str(i)]) for i in range(3)]
    for p in plans:p['parts']={}
    meshes={};graphics=[];materials={};colours=[]
    for group in bpy.context.scene.collection.children:
        if 'stage' not in group:continue
        v=group['variant'];stage=group['stage']
        pieces=plans[v]['parts'].setdefault(stage,[])
        for ob in group.objects:
            if ob.type!='MESH' or ob.hide_render:continue
            g=ob.data;m=ob.material_slots[0].material
            if g not in meshes:meshes[g]=len(graphics);graphics.append(encode(g))
            if m not in materials:
                materials[m]=len(colours)
                colours.append([m.name,*vec(m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value[:3]),m['finish']])
            mat=move(-65*v,0,0)@back@ob.matrix_world@axes
            assert mat.determinant()>0,ob.name
            pos,q,scale=mat.decompose()
            record=[meshes[g],materials[m],*vec(pos),*vec(scale)]
            if abs(q.w)<.9999999:record+=vec(q[i] for i in [1,2,3,0])
            pieces.append(record)
    lite={}
    for mesh,index in meshes.items():
        alt=bpy.data.meshes.get('LOD_'+mesh.name)
        if alt:
            lite[index]=len(graphics);graphics.append(encode(alt))
    text='// Blender 4.5 LTS · 银行工坊/studio.py · linked masters, placements and physical anchors\nconst BankMeshes104='+pack(dict(colours=colours,meshes=graphics,lite=lite,plans=plans))+';\n'
    out.write_text(text,encoding='utf-8')
    print('export',len(text.encode()),'bytes,',len(graphics),'masters,',len(colours),'materials')
    for p in plans:
        print(p['variant'],{k:len(a) for k,a in p['parts'].items()},'blocks',len(p['blocks']),'touches',len(p['actions']))
if __name__=='__main__':
    if '--edit' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(Path(sys.argv[sys.argv.index('--edit')+1]).resolve()))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version=0
        bpy.context.scene.render.threads_mode='FIXED'
        bpy.context.scene.render.threads=1
        library();basic()
        for v in range(3):build(v)
    bpy.context.view_layer.update()
    export()
    if '--blend' in sys.argv:
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[sys.argv.index('--blend')+1]).resolve()),compress=True)
