"""Seaglass lobby. Two continuous silk paintings and two folding screens.
Run without arguments to rebuild the editable Blender master; pass a .blend
as the sole argument to re-export an edited piece. Metres, Blender Z up.
"""
from pathlib import Path
import struct,base64,json,os,sys,math
for k in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS'):
    os.environ[k]='1'
import bpy,bmesh
from mathutils import Vector
from math import cos,sin,pi,tau
here=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
file=here/'海镜 · 双汀屏风.blend'
def rgb(n):
    return [((n>>i&255)/255.)**2.2 for i in (16,8,0)]+[1.]
def material(name,c,r,metal=0.,image=None,alpha=1):
    m=bpy.data.materials.new(name);m.diffuse_color=rgb(c)
    m.roughness=r;m.metallic=metal;m.use_nodes=True
    m['face']=image or ('silk' if alpha<.99 else 'joinery')
    pr=m.node_tree.nodes.get('Principled BSDF')
    for key,val in [('Base Color',rgb(c)),('Roughness',r),('Metallic',metal),('Alpha',alpha)]:
        pr.inputs[key].default_value=val
    if image:
        n=m.node_tree.nodes.new('ShaderNodeTexImage');n.location=(-390,380)
        # Save both packed paintings relative to the public master. Using
        # a short path here also avoids retaining workstation paths inside
        # Blender's packed image metadata.
        filename=image+'.webp';cwd=Path.cwd()
        try:
            os.chdir(here)
            image=bpy.data.images.load(filename)
            image.filepath_raw='//'+filename
            data=(here/filename).read_bytes()
            image.pack(data=data,data_len=len(data))
        finally:
            os.chdir(cwd)
        n.image=image
        m.node_tree.links.new(n.outputs['Color'],pr.inputs['Base Color'])
    if alpha<1:pr.inputs['Sheen Weight'].default_value=.19
    return m
def piece(name,rows,m,wrapped=True,ends=True):
    n,k=len(rows[0]),len(rows)
    pts=[tuple(p)for row in rows for p in row]
    faces=[];uv=[]
    N=n if wrapped else n-1
    for j in range(k-1):
        for i in range(N):
            q=(i+1)%n
            faces.append((j*n+i,j*n+q,(j+1)*n+q,(j+1)*n+i))
            uv.append([(i/N,j/(k-1)),((i+1)/N,j/(k-1)),((i+1)/N,(j+1)/(k-1)),(i/N,(j+1)/(k-1))])
    if ends:
        for a,ii in [(0,range(n-1,-1,-1)),(k-1,range(n))]:
            faces.append(tuple(a*n+i for i in ii))
            uv.append([(.5+.49*cos(i*tau/n),.5+.49*sin(i*tau/n))for i in ii])
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(pts,[],faces);mesh.materials.append(m)
    uvl=mesh.uv_layers.new(name='Silk')
    for f,t in zip(mesh.polygons,uv):
        for a,b in zip(f.loop_indices,t):uvl.data[a].uv=b
        f.use_smooth=len(f.vertices)==4
    if wrapped:
        B=bmesh.new();B.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(B,faces=list(B.faces));B.to_mesh(mesh);B.free()
    mesh.update()
    assert not mesh.validate(verbose=False),name
    o=bpy.data.objects.new(name,mesh);coll.objects.link(o);o.parent=axis
    return o
def tube(name,spine,radius,m,n=8,power=.77,ref=(0.,1.,0.)):
    pts=[Vector(a) for a in spine];rows=[]
    def f(x):return math.copysign(abs(x)**power,x)
    for i,p in enumerate(pts):
        q=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        l=q.cross(Vector(ref)).normalized();h=q.cross(l)
        assert l.length>.99,name
        r=radius[i] if isinstance(radius,list) else radius
        w,d=(r,r) if isinstance(r,float) else r
        rows.append([p+l*w*f(cos(j*tau/n))+h*d*f(sin(j*tau/n)) for j in range(n)])
    return piece(name,rows,m)
def turn(name,x,y,data,m,n=18,depth=1.):
    return piece(name,[[(x+r*cos(j*tau/n),y+r*depth*sin(j*tau/n),z) for j in range(n)] for r,z in data],m)
def shoe(x,y,finish):
    turn('椭圆脚盘',x,y,[(.123,0.),(.139,.009),(.139,.019),(.129,.026),(.082,.035),(.043,.077)],bronze,20,1.47)
    turn('收分足',x,y,[(.051,.035),(.046,.067),(.033,.106),(.032,.229),(.049,.272)],finish,12)
def section(tag,name,x,y):
    global coll,axis
    coll=bpy.data.collections.new(name);scene.collection.children.link(coll)
    axis=bpy.data.objects.new(name+' · 坐标',None);axis.empty_display_size=.19
    coll.objects.link(axis);axis.location=(x,y,0);axis['model']=tag
def scroll(i):
    section(('herons','wings')[i],('01 · 随潮','02 · 银流')[i],.0,3*i)
    cloth=(east,west)[i];wood=(ash,teak)[i]
    def edge(u):
        s=2*u-1
        return (s*1.862,.146*(1-s*s)+.033*sin(pi*s)*(1-2*i))
    def warp(u,v,face=0):
        x,y=edge(u)
        return (x,y+face+.0077*sin(tau*32*u)*sin(pi*u)**.5*(.32+.68*sin(pi*v)),.297+1.862*v)
    piece('无界长绢',[[warp(j/166,k/8)for j in range(167)]for k in range(9)],cloth,False,False)
    for side in [0,1]:
        tube('压边 · 金丝', [warp(j/58,side)for j in range(59)],.011,bronze,n=7)
        tube('热弯横枨', [warp(j/58,-.022 if not side else 1.022)for j in range(59)],(.041,.039),wood,n=10,power=.5)
        for k in [-1,1]:
            tube('窄吊嵌线',[warp(j/58,-.019 if not side else 1.02,k*.038)for j in range(59)],.0037,bronze,n=6)
    for side in [-1,1]:
        x=side*1.88;shoe(x,0.,wood)
        turn('圆榫 · 竖挺',x,0,[(.052,.18),(.048,.21),(.041,.36),(.039,1.96),(.047,2.169),(.048,2.214)],wood,12)
        for v in [.197,.293,2.221]:
            turn('铜箍',x,0,[(.047,v-.021),(.05,v-.018),(.05,v+.017),(.046,v+.023)],bronze,14)
        turn('垂珠 · 翘梢',x,0,[(.024,2.225),(.035,2.239),(.041,2.263),(.028,2.286),(.005,2.307)],ceramic,14)
        # Slender swept outer batten accepts the short floating rail.
        for j in range(4):
            d=.096+j*.075
            low=.206+.043*j;high=2.157-.056*j
            s=[(x+side*(.014+d*(sin(t*pi)**.49)),-d*.19*sin(pi*t),low+t*(high-low))for t in [k/24 for k in range(25)]]
            tube('双弧梢叶',s,(.011,.015),bronze if j in [0,3] else wood,7)
    for s in [-1,1]:
        x,y=edge((1+.399*s)*.5)
        shoe(x,y,wood)
        turn('榫托',x,y,[(.041,.154),(.047,.211),(.073,.252)],wood,12)
def fold(i):
    section(('reed','linen')[i],('03 · 海雾','04 · 晚汐')[i],5,3*i)
    shade=(hemp,linen)[i]
    # The spindle line follows the folding leaves; hinges share a true axis.
    offset=(-1.72,-.939,.024,.978,1.657)
    knots=((-.269,.012,-.082,.138,-.185),(.231,-.128,.061,-.205,.112))[i]
    heights=((1.522,1.774,2.097,1.888,1.453),(1.944,1.783,1.416,1.629,1.929))[i]
    for j,(x,y,high) in enumerate(zip(offset,knots,heights)):
        shoe(x,y,teak)
        turn('折扇共轴',x,y,[(.044,.145),(.036,.216),(.028,high-.072),(.039,high)],teak,12)
        for z in [.263,.311,high]:
            turn('轴承 · 接环',x,y,[(.043,z-.012),(.045,z-.006),(.043,z+.013)],bronze,10)
    for j in range(4):
        def at(u,v,off=0):
            a=(1-u)*heights[j]+u*heights[j+1]+.058*sin(u*pi)
            x=(1-u)*offset[j]+u*offset[j+1]
            y=(1-u)*knots[j]+u*knots[j+1]+off-.087*sin(u*pi)
            return (x,y,.279+(a-.29)*v)
        for v in [0,1]:
            tube('折扇拱肋',[at(k/16,v)for k in range(17)],(.021,.026),teak,8)
        if (j+i)%3!=0:
            def drape(u,v):return at(u,v,.014*sin(u*tau*8)*(.48+.52*v))
            piece('透光软帘',[[drape(k/64,v/5)for k in range(65)]for v in range(6)],shade,False,False)
            for v in [.02,.039,.957]:
                tube('拷边',[drape(k/64,v)for k in range(65)],.0045,bronze,5)
        else:
            for k in range(1,14):
                t=k/14
                tube('榉木棂',[at(t,v/6,sin(tau*t)*sin(pi*v/6)*.037)for v in range(7)],
                     (.016,.019),ash if k%4 else bronze,6)
            for v in [.19,.729]:
                tube('横向锁扣',[at(k/32,v,sin(tau*k/32)*sin(pi*v)*.037)for k in range(33)],.013,bronze,6)
if not args:
    bpy.ops.wm.read_factory_settings(use_empty=True);scene=bpy.context.scene
    scene.render.threads_mode='FIXED';scene.render.threads=1
    scene.unit_settings.system='METRIC'
    ash=material('烟熏白蜡',0x946143,.407)
    teak=material('雨梢胡桃',0x624431,.434)
    bronze=material('海砂古铜',0xc3985f,.364,.75)
    ceramic=material('影青收头',0x579388,.291,.13)
    east=material('随潮',0xffffff,.79,image='herons',alpha=.94)
    west=material('银流',0xffffff,.76,image='wings',alpha=.94)
    hemp=material('青灰粗纱',0x417675,.85,alpha=.68)
    linen=material('淡杏亚麻',0xDEBB8A,.86,alpha=.69)
    for i in [0,1]:scroll(i);fold(i)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
else:
    file=Path(args[0]).resolve()
    bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
ctx=bpy.context;scene.render.threads_mode='FIXED';scene.render.threads=1;ctx.view_layer.update()
parts={};report={}
for axis in [o for o in scene.objects if 'model'in o]:
    tag=axis['model']
    output=parts[tag]={};info=report[tag]={'objects':len(axis.children)}
    for group in ['joinery','silk']:
        table={};indices=[];fmt=struct.Struct('<hhhbbbBBBHHBB')
        for item in sorted(axis.children,key=lambda ob:ob.name):
            e=item.evaluated_get(ctx.evaluated_depsgraph_get())
            m=e.data.materials[0]
            if (m['face']=='joinery')!=(group=='joinery'):continue
            g=e.to_mesh();g.transform(axis.matrix_world.inverted()@e.matrix_world)
            g.calc_loop_triangles();coords=g.uv_layers['Silk'].data
            c=[round(v**(1/2.2)*255) for v in m.diffuse_color[:3]]
            def game(a):return [a.x,a.z,-a.y]
            for tri in g.loop_triangles:
                t=[]
                for j in tri.loops:
                    loop=g.loops[j];pos=game(g.vertices[loop.vertex_index].co)
                    v=tuple(round(a*12000)for a in pos)
                    if max(abs(z) for z in v)>32767:raise ValueError('outside screen')
                    u=fmt.pack(*v,*[round(a*127)for a in game(loop.normal)],*c,
                             *[max(0,min(65535,round(uv*65535)))for uv in coords[j].uv],round(m.roughness*255),round(m.metallic*255))
                    t.append((v,u))
                a,b,d=[Vector(w[0])for w in t]
                assert (b-a).cross(d-a).length>.2,(tag,item.name)
                for v,u in t:
                    if u not in table:table[u]=len(table)
                    indices.append(table[u])
            e.to_mesh_clear()
        assert indices and len(table)<65535
        buffer=b''.join(table)+struct.pack('<%sH'%len(indices),*indices)
        output[group]=[len(table),len(indices),base64.b64encode(buffer).decode('ascii')]
        info[group]=[len(table),len(indices)//3,len(buffer)]
# Both sketches of the scroll frame are identical. Keep only one copy.
for key in ['joinery','silk']:
    if parts['herons'][key]==parts['wings'][key]:parts['wings'][key]='herons'
out=here.parent/'陈设素材';out.mkdir(exist_ok=True,parents=True)
for code in ('herons','wings'):parts[code]['image']=base64.b64encode((here/(code+'.webp')).read_bytes()).decode('ascii')
(here/'screens.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
(out/'screens103.js').write_text('// Seaglass: textile, fluting and joint mesh.\nconst SilkMasters103='+json.dumps(parts,separators=(',',':'))+';\n')
print(report,flush=True)
