"""Laguna made-to-measure upholstery. All lengths in metres; editing is
on quad cages, the game gets independent smooth subdivision meshes."""
import bpy,bmesh,sys,math,os,json,hashlib
from pathlib import Path
from math import sin,cos,pi,exp,hypot
ROOT=Path(__file__).resolve().parent
MASTER=ROOT/'月澜_回湾扶手与坐榻.blend'
OUT=ROOT/'work'
OUT.mkdir(exist_ok=True)
def threads():
    s=bpy.context.scene;s.render.threads_mode='FIXED';s.render.threads=1
    s.unit_settings.system='METRIC';s.unit_settings.length_unit='CENTIMETERS'
    bpy.context.preferences.filepaths.save_version=0

def material(name,color,velvet=False):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    tree=m.node_tree;nodes=tree.nodes
    p=nodes.get("Principled BSDF")
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=.627 if velvet else .744
    p.inputs['Sheen Weight'].default_value=.268
    p.inputs['Specular IOR Level'].default_value=.291
    uv=nodes.new('ShaderNodeTexCoord');uv.location=(-1022,21)
    wave=[]
    for i,ax in enumerate('XY'):
        w=nodes.new('ShaderNodeTexWave');w.wave_type='BANDS';w.bands_direction=ax
        w.inputs['Scale'].default_value=20.1 if i==0 else 22.1
        w.inputs['Distortion'].default_value=1.781
        w.inputs['Detail'].default_value=1.3
        w.location=(-781,196-356*i)
        tree.links.new(uv.outputs['UV'],w.inputs['Vector']);wave.append(w)
    cross=nodes.new('ShaderNodeMath');cross.operation='MULTIPLY';cross.location=(-501,6)
    for i,w in enumerate(wave):tree.links.new(w.outputs['Fac'],cross.inputs[i])
    bump=nodes.new('ShaderNodeBump');bump.location=(-288,-36)
    tree.links.new(cross.outputs[0],bump.inputs['Height'])
    bump.inputs['Strength'].default_value=.184;bump.inputs['Distance'].default_value=.00063
    tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
    return m

def newMesh(name,col,verts,faces,coord,ids,mats):
    g=bpy.data.meshes.new(name+' · pattern')
    g.from_pydata([(x,-z,y) for x,y,z in verts],[],faces);g.update()
    if g.validate(verbose=False):raise ValueError(name)
    for mat in mats:g.materials.append(mat)
    uv=g.uv_layers.new(name='Linen 96mm')
    for f,chart,tag in zip(g.polygons,coord,ids):
        f.material_index=tag;f.use_smooth=True
        for k,p in zip(f.loop_indices,chart):
            # The textile map is tiled in physical 96 mm repeats. Leave
            # trim detection to the material slot, not a painted screen.
            uv.data[k].uv=(p[0]/.096,1-p[1]/.096)
    b=bmesh.new();b.from_mesh(g)
    bmesh.ops.recalc_face_normals(b,faces=list(b.faces))
    assert all(e.is_manifold for e in b.edges)
    b.to_mesh(g);b.free();g.update()
    ob=bpy.data.objects.new(name,g);col.objects.link(ob)
    sub=ob.modifiers.new('Roll and tension','SUBSURF')
    sub.subdivision_type='CATMULL_CLARK';sub.levels=2;sub.render_levels=2;sub.quality=3;sub.uv_smooth='PRESERVE_BOUNDARIES'
    return ob

def bell(x):return exp(-x*x) if abs(x)<4 else 0.
def back(col,tag,w,kind,mats):
    # Cross-sections measured from the lumbar core. This is a continuous
    # padded shell from the left thumb stop over the back to the right arm.
    h=w*.5-.119
    rad=[.328,.294,.259,.224][kind]
    s=h-rad
    arm=[.273,.194,.298,.243][kind]
    z=-.383
    run=s+rad*pi/2+arm-z-rad
    def path(t):
        sign=1 if t>=0 else -1
        a=abs(t)
        if a<=s:return sign*a,z,0.,-1.
        if a<=s+rad*pi/2:
            phi=(a-s)/rad
            return sign*(s+rad*sin(phi)),z+rad*(1-cos(phi)),sign*sin(phi),-cos(phi)
        return sign*h,z+rad+(a-s-rad*pi/2),sign,0.
    # Rows cluster where the arm curls. End sections close around an
    # upholstered nose rather than a fan of triangles across the visible end.
    side=[s*j/(3+kind*2) for j in range(4+kind*2)]
    side += [s+rad*pi*.5*j/6 for j in range(1,7)]
    side += [s+rad*pi*.5+(run-s-rad*pi*.5)*j/5 for j in range(1,6)]
    side += [run+.05,run+.083,run+.104]
    steps=[-v for v in reversed(side[1:])]+side
    section=[(-.036,.013),(.047,.007),(.089,.036),(.099,.176),(.106,.484),
      (.105,.813),(.101,.927),(.082,.985),(.055,1.006),(.032,1.012),
      (.013,1.007),(-.004,.995),(-.031,.969),(-.064,.918),(-.094,.833),
      (-.118,.566),(-.129,.348),(-.106,.138),(-.084,.044)]
    verts=[];faces=[];chart=[];ids=[];arcs=[];n=len(section)
    for i,t in enumerate(steps):
        x,b,dx,dz=path(t)
        g=abs(t)/run
        a=min(1,max(0,(abs(t)-s)/(run-s)))
        end=max(0,(abs(t)-run)/.112)
        squash=max(.17,1-end*end)**.5
        # Different load paths: tub, reading wing, flared loveseat and long crest.
        lo=.172
        top=[.976-.313*a**1.28+.085*bell((a-.243)/.222),
          .925+.157*bell((t+.327)/.459)-.317*a+.052*sin(4*t),
          .936-.273*a+.066*cos(5.17*x),
          .927-.229*a+.084*bell(x/.822)-.019*cos(x*6.88)][kind]
        curve=[]
        for j,(dep,v) in enumerate(section):
            fold=bell((v-.687)/.282)*(.004*cos(33*t+2*v)+.006*sin(14*t-v))
            dart=.011*bell((v-.43)/.126)*bell((g-.38)/.17)
            thickness=(dep+fold+dart)*squash+.04*(v-.46)*(1-a)
            u=x+dx*thickness
            k=b+dz*thickness
            alt=lo+(top-lo)*(.492+(v-.492)*squash)+.005*sin(t*14.2)*v**5
            verts.append((u,alt,k));curve.append((dep,v*(top-lo)))
        d=0;row=[d]
        for j in range(n):
            p,q=curve[j],curve[(j+1)%n];d+=hypot(p[0]-q[0],p[1]-q[1]);row.append(d)
        arcs.append(row)
        if i:
            for j in range(n):
                k=(j+1)%n
                faces.append(((i-1)*n+j,i*n+j,i*n+k,(i-1)*n+k))
                chart.append([(steps[q]+run,arcs[q][t]) for q,t in ((i-1,j),(i,j),(i,j+1),(i-1,j+1))])
                ids.append(1 if j==9 else 2 if j<5 or j==18 else 0)
    for i in [0,len(steps)-1]:
        rows=list(range(i*n,(i+1)*n))
        faces.append(rows);chart.append([(verts[q][0],verts[q][1]) for q in rows]);ids.append(0)
    return newMesh(tag+'Back',col,verts,faces,chart,ids,mats)

def seat(col,tag,width,kind,mats):
    V=[];F=[];U=[];I=[]
    n=32
    parts=2 if width>2.26 else 1
    w=(width-.387)/parts
    # Profile from the bottom panel to the welt and the indented top.
    section=[(.278,.685),(.279,.884),(.295,.967),(.322,.998),(.381,1),
      (.438,.996),(.459,.974),(.467,.963),(.473,.942),(.482,.901),
      (.489,.743),(.481,.506),(.472,.254)]
    def signed(q,k=.431):return math.copysign(abs(q)**k,q)
    for piece in range(parts):
        base=len(V);shift=(piece-(parts-1)*.5)*w
        for j,(y,r) in enumerate(section):
            for i in range(n):
                a=i*2*pi/n;u,v=signed(cos(a)),signed(sin(a),.407)
                sag=.021*bell((u*r+.21)/.483)*bell((v*r-.09)/.638)
                pinch=.006*sin(11*a+5*r+piece)+.005*sin(17*a)
                height=y+pinch*r**4*(j/len(section))-(sag if j>8 else 0)
                x=shift+(w*.5-.003)*u*r
                z=.091+.41*v*r
                if v<0 and (parts==1 or abs(x)>w*.5):z+=.079*u*u*v*v*(r**2)
                V.append((x,height,z))
        for j in range(len(section)-1):
            for i in range(n):
                k=(i+1)%n;idx=base+j*n
                faces=(idx+i,idx+k,idx+k+n,idx+i+n);F.append(faces)
                if j>=8 or j<2:U.append([(V[p][0],V[p][2]) for p in faces])
                else:U.append([(q*(2*w+1.35)/n,section[h][0]) for q,h in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]])
                I.append(1 if j==7 else 0)
        for j in [0,len(section)-1]:
            faces=[base+j*n+i for i in range(n)]
            F.append(faces);U.append([(V[q][0],V[q][2]) for q in faces]);I.append(0)
    return newMesh(tag+'Seat',col,V,F,U,I,mats)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True);threads()
    mats=[material('海岛 · 雪纺亚麻',(.113,.359,.383),True),material('沿绳 · 贝白',(.79,.667,.451)),material('背围 · 茶青',(.073,.195,.212))]
    for i,(name,w) in enumerate(zip(('Cove','Leaf','Dune','Shore'),(1.366,1.981,2.776,3.621))):
        c=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(c)
        for obj in [back(c,name,w,i,mats),seat(c,name,w,i,mats)]:
            obj['width45']=w;obj['kind45']=i;obj['part45']=obj.name
            obj.location=(0,i*1.35,0)
    text=bpy.data.texts.new('说明 · 月澜湾')
    text.write("Blender 正面朝 -Y，米制。四把原型沿 Y 排列，枢轴均在地板中心。编辑控制笼，导出时回到各自枢轴。\\n")
    text.write("靠背、坐垫、包绳保留材质槽和实体厚度。底座与脚架在游戏中按实测宽度与地毯高度装配。\\n")
    bpy.ops.wm.save_as_mainfile(filepath=str(MASTER),compress=True)

def protect(obj,layer,dg,ratio,rings=1):
    """Evaluate the unmodified cage first. The weight group only lives
    on this detached copy. Do not mix the subdivision weights across the
    material border. The welt and one full neighbouring edge ring stay put."""
    base=bpy.data.meshes.new_from_object(obj.evaluated_get(dg),depsgraph=dg)
    tag=next(i for i,m in enumerate(base.materials) if '沿绳' in m.name)
    faces=[f for f in base.polygons if f.material_index==tag]
    band={v for f in faces for v in f.vertices}
    assert band and len(band)<len(base.vertices),obj.name
    fixed=band.copy()
    for _ in range(rings):
        fixed.update({v for e in base.edges if any(t in fixed for t in e.vertices) for v in e.vertices})
    copy=bpy.data.objects.new('滚边保护 · 临时采样',base)
    bpy.context.scene.collection.objects.link(copy)
    permitted=copy.vertex_groups.new(name='非滚边 · 允许收边')
    permitted.add([i for i in range(len(base.vertices)) if i not in fixed],1.,'REPLACE')
    dec=copy.modifiers.new('控制区减面','DECIMATE')
    dec.decimate_type='COLLAPSE';dec.ratio=ratio
    dec.vertex_group=permitted.name;dec.vertex_group_factor=1000.
    dec.use_collapse_triangulate=True
    tri=copy.modifiers.new('导出端面三角化','TRIANGULATE');tri.min_vertices=5
    bpy.context.view_layer.update()
    result=bpy.data.meshes.new_from_object(copy.evaluated_get(dg),depsgraph=dg)
    result.calc_loop_triangles()
    protected={tuple(base.vertices[i].co) for i in fixed}
    retained={tuple(v.co) for v in result.vertices}
    tagged={tuple(result.vertices[i].co) for f in result.polygons if f.material_index==tag for i in f.vertices}
    record=dict(fixed=len(protected),lost=len(protected-retained),before=len(band),after=len(tagged),
                materialLost=len({tuple(base.vertices[i].co) for i in band}-tagged),triangles=len(result.loop_triangles),
                minArea=min(t.area for t in result.loop_triangles),ratio=ratio)
    bpy.data.objects.remove(copy,do_unlink=True)
    bpy.data.meshes.remove(base)
    return result,record

def export():
    stamp=hashlib.sha256(MASTER.read_bytes()).hexdigest()
    audit={"master":stamp,"layers":{}}
    bpy.ops.wm.open_mainfile(filepath=str(MASTER),load_ui=False,use_scripts=False)
    threads()
    main=[o for o in bpy.data.objects if o.type=='MESH' and o.get('part45')]
    for obj in main:obj.select_set(False)
    copies=[]
    for layer in ['LOW','NEAR']:
        group=bpy.data.collections.new(layer);bpy.context.scene.collection.children.link(group)
        for obj in main:
            obj.modifiers[0].levels=int(layer=='NEAR')
            bpy.context.view_layer.update()
            dg=bpy.context.evaluated_depsgraph_get()
            # The welt consumes part of the old budget. Keep a little
            # more of the seating surface so it cannot flatten the lumbar
            # contour or change the loaded height near the centre.
            ratio=(.552 if obj['part45'].endswith('Seat') else .521) if layer=='NEAR' else .764
            g,report=protect(obj,layer,dg,ratio)
            assert not report['lost'] and not report['materialLost'],(obj.name,layer,report)
            audit['layers'][obj['part45']+'_'+layer]=report
            vis=bpy.data.objects.new(obj['part45']+'_'+layer,g)
            group.objects.link(vis);vis['width45']=obj['width45'];vis['kind45']=obj['kind45']
            vis.select_set(True);copies.append(vis)
    bpy.context.view_layer.objects.active=copies[0]
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(OUT/'upholstery45.glb'),export_format='GLB',use_selection=True,
      export_normals=True,export_tangents=True,export_texcoords=True,export_yup=True,export_animations=False,
      export_image_format='NONE',export_materials='EXPORT',export_skins=False,export_morph=False,export_extras=True)
    assert stamp==hashlib.sha256(MASTER.read_bytes()).hexdigest()
    (OUT/'protection.json').write_text(json.dumps(audit,indent=1)+'\n')
    print('Number of seats',len(copies))
if __name__=='__main__':
    if sys.argv[1:]==['build']:
        if MASTER.exists():raise FileExistsError('Use export to read the saved master.')
        build()
    elif sys.argv[1:]!=['export']:raise SystemExit('Expected atelier.py export')
    export()
