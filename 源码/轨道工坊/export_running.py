"""Re-export the edited .blend directly to the inline JS mesh payloads.
--check verifies reproducibility without writing shared source files.
"""
import base64,hashlib,json,math,re,struct,sys
from pathlib import Path
import bpy
from mathutils import Vector
HERE=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(HERE/'晴川轮对与听岚扶手.blend'))
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
deps=bpy.context.evaluated_depsgraph_get()
def export(c):
    origin=next(o for o in c.objects if o.get('fixtureOrigin'))
    mats=[]; vertices={}; idx=[]; bin=bytearray(); info=[]
    for ob in sorted(c.objects,key=lambda o:o.name):
        if ob.type!='MESH' or ob.hide_render: continue
        obj=ob.evaluated_get(deps);mesh=obj.to_mesh()
        mesh.calc_loop_triangles()
        matrix=origin.matrix_world.inverted() @ obj.matrix_world
        matnorm=matrix.to_3x3().inverted().transposed()
        p0=len(idx)//3
        for tri in mesh.loop_triangles:
            mat=mesh.materials[tri.material_index]
            bsdf=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            cRGB=bsdf.inputs['Base Color'].default_value
            rgb=sum(round(max(0,min(cRGB[i],1))**(1/2.2)*255) << (16-8*i) for i in range(3))
            item=(rgb,round(255*bsdf.inputs['Roughness'].default_value),round(255*bsdf.inputs['Metallic'].default_value))
            if item not in mats:mats.append(item)
            m=mats.index(item)
            for lid in tri.loops:
                pos=matrix@mesh.vertices[mesh.loops[lid].vertex_index].co
                nor=(matnorm@mesh.corner_normals[lid].vector).normalized()
                xyz=[round(a*10000) for a in (pos.x,pos.z,-pos.y)]
                n=[round(a*127) for a in (nor.x,nor.z,-nor.y)]
                payload=struct.pack('<3h3bB',*xyz,*n,m)
                if payload not in vertices:
                    vertices[payload]=len(vertices);bin.extend(payload)
                idx.append(vertices[payload])
        info.append([ob.name,p0,len(idx)//3])
        obj.to_mesh_clear()
    bin.extend(struct.pack('<%dH'%len(idx),*idx))
    print(c['asset'],len(info),'objects',len(vertices),'vertices',len(idx)//3,'tris',hashlib.sha256(bin).hexdigest()[:16])
    return [mats,len(vertices),base64.b64encode(bin).decode()],info
assets={};metadata={}
for c in sorted(bpy.data.collections,key=lambda c:c.name):
    if 'asset' in c:assets[c['asset']],metadata[c['asset']]=export(c)
for src,keys in [('express10',['truck','wheel']),('incline10',['grip'])]:
    path=HERE.parent/(src+'.js');text=path.read_text()
    for k in keys:
        value=json.dumps(assets[k],separators=(',',':'))
        text,n=re.subn(r'(/\* rail42:'+k+r' \*/ )\[.*?\](?=;)',lambda m:m[1]+value,text)
        assert n==1,(k,n)
    if '--check' in sys.argv:assert text==path.read_text(),path
    else:path.write_text(text)
if '--check' in sys.argv:assert json.loads((HERE/'partIndex.json').read_text())==metadata
else:(HERE/'partIndex.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=1)+'\n')
