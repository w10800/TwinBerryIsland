"""Export evaluated Blender artist data to the game's existing metric rig.

Can also be run directly on a saved .blend. No Blender dependency in build.py.
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import *

def extract_skin(o):
    k=o['model']
    g=o.data
    basis=coord_array(g.shape_keys.key_blocks[0].data)
    # Export the sculpted forearms as well as the face. Never reindex
    # the original hands, knees or the expression vertex groups.
    arms=(basis[:,1]>.861)&(basis[:,1]<1.267)&(np.abs(basis[:,0])>.117)
    ids=np.flatnonzero((basis[:,1]>1.363)|arms)
    assert len(basis)==o['source_vertices']
    uv=np.zeros((len(basis),2))
    for loop,coord in zip(g.loops,g.uv_layers['Makeup'].data):
        uv[loop.vertex_index]=coord.uv
    attributes=np.column_stack((ids,np.rint((basis[ids]+ORIGIN)*29000),np.rint(uv[ids]*65535)))
    assert attributes.max()<=65535 and attributes.min()>=0
    data={'coords':encode(attributes,'<u2'),'keys':{},'landmarks':LANDMARKS[k]}
    for sk in list(g.shape_keys.key_blocks)[1:]:
        delta=coord_array(sk.data)-basis
        diff=np.rint(delta*20000)
        rows=np.flatnonzero(np.any(diff!=0,axis=1))
        data['keys'][sk.name]=[encode(rows,'<u2'),encode(diff[rows],'<i2')]
    return data

def sample(out):
    out.mkdir(parents=True,exist_ok=True)
    objects=bpy.context.scene.objects
    heads={o['model']:extract_skin(o) for o in objects if o.get('part')=='human'}
    assert set(heads)==set(CAST)
    from lod import bake
    packet={'heads':heads,'cuts':{},'distant':bake(objects)}
    from hair_cards import pack
    fibres=pack()
    if fibres:packet['fibres']=fibres
    groups={}
    for obj in objects:
        if 'cut' in obj:
            groups.setdefault(obj['cut'],[]).append(obj)
    if groups:
        from garments_export import collect
        # Retain full garment thickness and strand resolution in the
        # artist file. The game's double-sided sheets only need one skin.
        changed=[]
        try:
            for parts in groups.values():
                for obj in parts:
                    if obj.type=='CURVE':
                        cv=obj.data
                        changed.append((cv,'resolution_u',cv.resolution_u))
                        is_hero=obj.get('cut') in ('ribbon','wind','hostGroom')
                        priority=any(k in obj.name for k in ('刘海','偏分','发际','面侧','马尾','花瓣','海风鬓角'))
                        level=(5 if priority else 3) if is_hero else (3 if priority else 2)
                        cv.resolution_u=min(cv.resolution_u,level if obj.get('profile_size')==8 else 2)
                    for mod in obj.modifiers:
                        if mod.type=='SOLIDIFY' and mod.show_viewport:
                            changed.append((mod,'show_viewport',True));mod.show_viewport=False
            bpy.context.view_layer.update()
            for name,parts in groups.items():
                packet['cuts'][name]=collect(parts)
        finally:
            for obj,attr,value in changed:setattr(obj,attr,value)
            bpy.context.view_layer.update()
    target=out/'islanders103.js'
    target.write_text('// Blender · 双莓岛人物工坊 · see 源码/人物工坊/README.md\nconst artData103='+
                      json.dumps(packet,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
    print('export',target,target.stat().st_size,'bytes',len(groups),'cuts',flush=True)

def write(out):
    # The saved studio opens with a relaxed pose, hidden alternate cuts
    # and a separate NPC collection. Always export in the neutral frame,
    # without persisting any changes to the artist's working state.
    scene=bpy.context.scene
    hidden=[c for c in bpy.data.collections if c.hide_viewport]
    for c in hidden:c.hide_viewport=False
    bpy.context.view_layer.update()
    rigs=[(a,a.pose_position) for a in bpy.data.armatures]
    hidden_cuts=[o for o in scene.objects if 'cut' in o and o.hide_get()]
    for o in hidden_cuts:o.hide_set(False)
    for arm,_ in rigs:arm.pose_position='REST'
    try:
        bpy.context.view_layer.update()
        sample(out)
    finally:
        for a,state in rigs:a.pose_position=state
        for o in hidden_cuts:o.hide_set(True)
        for c in hidden:c.hide_viewport=True
        bpy.context.view_layer.update()

if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
    if args:
        bpy.ops.wm.open_mainfile(filepath=str(Path(args[0]).absolute()))
    write(Path(args[1]).absolute() if len(args)>1 else OUT)
