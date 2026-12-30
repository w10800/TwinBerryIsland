"""Woven wind wings of the roof set. Blender 4.5 editable quad controls.
Units are metres. The exported playing surface is a UV-ordered lattice,
including the four rails so the bindings follow any edit to the edge rows."""
import bpy, bmesh, math, base64, struct, json, sys
from math import sin, cos, pi, exp
from pathlib import Path
root=Path(__file__).resolve().parent
master=root/'等月来信·双帆翼.blend'
def setup():
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    scene.render.threads_mode='FIXED'
    scene.render.threads=1
    scene.unit_settings.system='METRIC'
    scene.unit_settings.length_unit='CENTIMETERS'

def material(name,c,rough=.46):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=c
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=c
    p.inputs['Alpha'].default_value=c[3]
    p.inputs['Roughness'].default_value=rough
    p.inputs['Sheen Weight'].default_value=.31
    p.inputs['Sheen Roughness'].default_value=.43
    uv=m.node_tree.nodes.new('ShaderNodeTexCoord')
    uv.location=(-1010,-79)
    w=m.node_tree.nodes.new('ShaderNodeTexWave')
    w.location=(-791,-73);w.inputs['Scale'].default_value=174
    w.inputs['Distortion'].default_value=.7;w.inputs['Detail'].default_value=2
    b=m.node_tree.nodes.new('ShaderNodeBump')
    b.location=(-393,-12);b.inputs['Strength'].default_value=.15;b.inputs['Distance'].default_value=.0004
    m.node_tree.links.new(uv.outputs['UV'],w.inputs['Vector'])
    m.node_tree.links.new(w.outputs['Color'],b.inputs['Height'])
    m.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal'])
    return m
U,V=48,7
def station(u,v,short):
    # A continuous reverse-bent rattan frame follows the arm and back.
    # Slack grows with distance from each welt and between the battens.
    start,corner,radius,tail=.768,1.648,.216,.586
    along=(corner-start+pi/2*radius+tail)*u
    a=max(0.,min(pi/2,(along-corner+start)/radius))
    x=min(corner,start+along)+radius*sin(a)
    z=-.506+radius*(1-cos(a))+max(0.,along-corner+start-pi/2*radius)
    bias=.33 if short else -.23
    rise=(.688 if short else 1.132)
    peak=.99-.271*u+rise*(sin(pi*u)**.817)*(.836+.441*u)
    hem=.248+.034*sin(pi*u)**2
    hang=sin(pi*v)*sin(pi*u)
    phase=24*pi*u+.37*sin(pi*v)+.26*sin(9*u+v*4)+bias
    fold=(.007+.006*v)*sin(phase)+.0032*cos(2*phase)
    roll=.95*fold*(.46+.54*hang)*sin(pi*u)**.39
    tuck=.011*hang*cos(6*u+1.53*v)
    h=hem+(peak-hem)*v-.058*hang*(1.03+.22*sin(4*pi*u))+.007*sin(phase)*v**4
    # Convert to Blender Z up, negative Y facing the bay.
    return (x+(roll+tuck)*sin(a),-(z-(roll+tuck)*cos(a)),h)
def make(short,mats):
    name='曙金 · 矮翼' if short else '月白 · 高翼'
    col=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(col)
    verts=[station(i/U,j/V,short) for j in range(V+1) for i in range(U+1)]
    faces=[]
    for j in range(V):
        for i in range(U):
            a=j*(U+1)+i
            faces.append((a,a+U+1,a+U+2,a+1))
    me=bpy.data.meshes.new(name+' · controls');me.from_pydata(verts,[],faces);me.update()
    assert not me.validate()
    uv=me.uv_layers.new(name='Twill')
    for f in me.polygons:
        f.use_smooth=True
        for k in f.loop_indices:
            t=me.loops[k].vertex_index
            uv.data[k].uv=(t%(U+1)/U,t//(U+1)/V)
    me.materials.append(mats[int(short)])
    ob=bpy.data.objects.new(name,me);col.objects.link(ob)
    ob.location.x=-2.07 if short else 0
    ob['wing46']='low' if short else 'high'
    ob['warp']=U;ob['weft']=V
    for n,ix in [('上口包绳',list(range(V*(U+1),(V+1)*(U+1)))),('下缘嵌槽',list(range(U+1))),('端柱',[i*(U+1)+s for i in range(V+1) for s in (0,U)])]:
        ob.vertex_groups.new(name=n).add(ix,1.0,'REPLACE')
    sub=ob.modifiers.new('顺纹柔化 · 交互细分','SUBSURF')
    sub.quality=3;sub.levels=1;sub.render_levels=2
    sub.boundary_smooth='PRESERVE_CORNERS';sub.uv_smooth='PRESERVE_BOUNDARIES'
    return ob

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True);setup()
    mats=[material('月白绢',(.83,.649,.413,.77)),material('海盐绢',(.319,.634,.671,.72))]
    for s in (False,True):make(s,mats)
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(master),compress=True)

def export():
    bpy.ops.wm.open_mainfile(filepath=str(master),load_ui=False,use_scripts=False);setup()
    deps=bpy.context.evaluated_depsgraph_get()
    result=[];stats=[]
    for label in ['high','low']:
        ob=next(o for o in bpy.data.objects if o.get('wing46')==label)
        g=ob.evaluated_get(deps).to_mesh()
        n=ob['warp']*2;k=ob['weft']*2
        uv=g.uv_layers.active.data;table={}
        for i,l in enumerate(g.loops):
            u,v=uv[i].uv
            key=(round(u*n),round(v*k))
            xyz=tuple(g.vertices[l.vertex_index].co)
            if key in table:assert table[key]==xyz
            table[key]=xyz
        assert len(table)==(n+1)*(k+1)
        buf=bytearray()
        for j in range(k+1):
            for i in range(n+1):
                x,z,y=table[i,j]
                for a in [x,y,-z]:buf.extend(struct.pack('<h',round(a*14000)))
        mesh=bmesh.new();mesh.from_mesh(g)
        assert all(e.is_manifold or e.is_boundary for e in mesh.edges)
        assert all(f.calc_area()>1e-8 for f in mesh.faces)
        stats.append(dict(name=label,grid=[n,k],quads=len(mesh.faces),boundary=sum(e.is_boundary for e in mesh.edges),area=sum(f.calc_area() for f in mesh.faces),bytes=len(buf),limits=[[min(p[i] for p in table.values()),max(p[i] for p in table.values())] for i in range(3)]))
        mesh.free()
        result.append([n,k,base64.b64encode(buf).decode('ascii')])
    (root/'work').mkdir(exist_ok=True)
    (root/'work/veils.json').write_text(json.dumps(result,separators=(',',':')))
    (root/'loft.json').write_text(json.dumps({'blender':bpy.app.version_string,'data':stats},indent=2))
    print(stats)
if 'build' in sys.argv:build()
export()
