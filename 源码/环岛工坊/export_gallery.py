"""Export the edited Blender assembly to the delimited block in boulevard10.js.
By default compare with the current module. Use --write to update that block.
No network, rendering or saving over the .blend. Requires Blender 4.5 LTS.
"""
from base64 import b64encode
from collections import Counter
from math import hypot
from pathlib import Path
import argparse
import json
import struct

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

here=Path(__file__).resolve().parent
master=here/'双莓岛·城市雕塑.blend'
module=here.parent/'boulevard10.js'
opening='    // BEGIN castings44'
closing='    // END castings44'
budget=(8640,2160)

def check(condition,*message):
    if not condition:raise ValueError(' '.join(map(str,message)))

def pigment(mat):
    def srgb(x):
        check(0<=x<=1,'底色超出 sRGB 范围',mat.name)
        return round((x*12.92 if x<=.0031308 else 1.055*x**(1/2.4)-.055)*255)
    light=mat.get('dusk',0)
    check(light in (0,1),'dusk 可取 0 或 1',mat.name)
    rgb=mat.diffuse_color
    if mat.use_nodes:
        bsdf=[n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED']
        check(len(bsdf)==1,mat.name,'请使用一个原理化 BSDF')
        socket=bsdf[0].inputs['Base Color']
        check(not socket.is_linked,mat.name,'街道色板须使用纯色')
        rgb=socket.default_value
    return bytes([*(srgb(x) for x in rgb[:3]),int(light)])

def encode(p):
    a=round(p.x*250)+512;b=round(p.y*250)+512;c=round(p.z*640)+256
    check(0<=a<1024 and 0<=b<1024 and 0<=c<4096,'坐标溢出',p)
    snapped=Vector(((a-512)/250,(b-512)/250,(c-256)/640))
    return struct.pack('<I',a+(b<<10)+(c<<20)),snapped

def oriented_quad(indices,v):
    # StreetKit uses AC and a single normal from ABC. Choose the better
    # diagonal, putting its larger triangle first. Kinked panels are split.
    def order(q):
        a,b,c,d=(v[i] for i in q)
        n=(b-a).cross(c-a);m=(c-a).cross(d-a)
        if min(n.length_squared,m.length_squared)<1e-16:return (-2,q)
        if n.length_squared<m.length_squared:q=q[2:]+q[:2]
        return n.normalized().dot(m.normalized()),q
    first=order(indices)
    if first[0]>.9998:return [first[1]]
    second=order(indices[1:]+indices[:1])
    score,q=first if first[0]>=second[0] else second
    if score>.655:return [q]
    check(score>=-1,'面片量化退化')
    return [q[:3],[q[0],q[2],q[3]]]

def pieces(mesh,poly,v,normal_matrix):
    q=list(poly.vertices)
    if len(q)==3:return [q]
    if len(q)==4:return oriented_quad(q,v)
    # Preserve Blender's tessellation for concave ends. Pair consecutive
    # triangles on convex caps to reuse the existing quad index stream.
    face_normal=normal_matrix@poly.normal
    for j,i in enumerate(q):
        a,b,c=v[q[j-1]],v[i],v[q[(j+1)%len(q)]]
        if (b-a).cross(c-b).dot(face_normal)<=0:
            return [list(t.vertices) for t in mesh.loop_triangles if t.polygon_index==poly.index]
    out=[]
    for i in range(1,len(q)-1,2):
        group=[q[0],*q[i:i+3]]
        out.extend(oriented_quad(group,v) if len(group)==4 else [group])
    return out

def inspect_object(obj,mesh,transform,palette):
    bm=bmesh.new()
    try:
        bm.from_mesh(mesh)
        check(len(bm.faces)>0 and all(e.is_manifold and e.is_contiguous for e in bm.edges),
              obj.name,'网格须封口，面法线需相邻一致')
        # Joining loose parts in the DCC must not hide a floating detail.
        bm.verts.ensure_lookup_table()
        queue=[bm.verts[0]];connected=set(queue)
        while queue:
            v=queue.pop()
            for e in v.link_edges:
                u=e.other_vert(v)
                if u not in connected:
                    connected.add(u);queue.append(u)
        check(len(connected)==len(bm.verts),obj.name,'请按相连外壳拆分为独立物件')
        check(bm.calc_volume(signed=True)>1e-8,obj.name,'外壳方向反了')
    finally:bm.free()
    raw=bytearray();verts=[]
    for vertex in mesh.vertices:
        data,p=encode(transform@vertex.co);raw.extend(data);verts.append(p)
    check(0<len(verts)<256,obj.name,'请将零件拆成每件最多 255 个顶点')
    tri=[];count=0
    check(transform.to_3x3().determinant()>0,obj.name,'先应用镜像并重新计算外侧')
    normal_matrix=transform.to_3x3().inverted().transposed()
    for poly in mesh.polygons:
        key=pigment(mesh.materials[poly.material_index])
        tint=palette.setdefault(key,len(palette))
        for q in pieces(mesh,poly,verts,normal_matrix):
            if len(q)==3:q=q+[q[-1]]
            raw.extend([*q,tint]);count+=1
            tri.append(q[:3])
            if q[2]!=q[3]:tri.append([q[0],q[2],q[3]])
    check(count<256,obj.name,'单件合批面超出 255')
    edges=Counter()
    for face in tri:
        a,b,c=(verts[i] for i in face)
        check((b-a).cross(c-a).length_squared>1e-16,obj.name,'量化后有零面积面',face)
        for u,w in zip(face,face[1:]+face[:1]):edges[u,w]+=1
    check(all(n==1 and edges[j,i]==1 for (i,j),n in edges.items()),obj.name,'量化后未封口')
    tree=BVHTree.FromPolygons(verts,tri,all_triangles=True)
    crossing=[(a,b) for a,b in tree.overlap(tree) if a<b and set(tri[a]).isdisjoint(tri[b])]
    return {'name':obj.name,'bytes':bytes([len(verts),count])+raw,'tree':tree,
            'vertices':verts,'faces':count,'tri':len(tri),'overlap':[(tri[a],tri[b]) for a,b in crossing]}

def inspect_layer(pivot,deps,palette,style,log):
    key,level=pivot['town'],pivot['lod']
    inv=pivot.matrix_world.inverted()
    check(abs(pivot['radius']-5)<1e-6,'请保留 5 m 基准',pivot.name)
    details=[]
    for obj in sorted(pivot.children_recursive,key=lambda o:o.name):
        if obj.type!='MESH':continue
        work=obj.evaluated_get(deps);mesh=work.to_mesh()
        try:piece=inspect_object(obj,mesh,inv@work.matrix_world,palette)
        except Exception as err:raise ValueError(f'{obj.name} · {err}') from err
        finally:work.to_mesh_clear()
        details.append(piece)
    check(0<len(details)<256,pivot.name,'件数须在 1 至 255 之间')
    # Structural check in the final snapped geometry. Every shell must
    # touch the seat, or meet a shell that has already been supported.
    seated=set();contacts=set()
    for i,part in enumerate(details):
        if part['overlap']:log.append([key,level,part['name'],'自交',len(part['overlap']),part['overlap'][0]])
        for p in part['vertices']:
            r=hypot(p.x,p.y)
            if max(abs(p.x),abs(p.y))>1.995 or p.z>(5.4 if style in (4,7) else 5.95):
                log.append([key,level,part['name'],'超出雕塑碰撞范围']);break
            if p.z<=.001:
                if r>1.456:log.append([key,level,part['name'],'底部超出基座',round(r,4)])
                if not level or p.z<-.191*r-.004:seated.add(i)
        for j in range(i):
            if part['tree'].overlap(details[j]['tree']):contacts.add((i,j))
    reachable=seated.copy()
    while True:
        used=len(reachable)
        for i,j in contacts:
            if i in reachable or j in reachable:reachable.update((i,j))
        if used==len(reachable):break
    for i,part in enumerate(details):
        if i not in reachable:log.append([key,level,part['name'],'未接入基座'])
    summary={'parts':len(details),'seated':len(seated),'joined':len(contacts),
             'faces':sum(p['faces'] for p in details),'triangles':sum(p['tri'] for p in details)}
    return bytes([len(details)])+b''.join(p['bytes'] for p in details),summary

def pack():
    bpy.ops.wm.open_mainfile(filepath=str(master),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
    data=json.loads((here.parent/'site.json').read_text(encoding='utf-8'))['districts']['towns']
    towns={k:(name,s) for k,name,x,z,w,d,s,rise in data if k!='sail'}
    roots={}
    for obj in scene.objects:
        if 'town' not in obj:continue
        key,level=obj['town'],obj['lod']
        check((key,level) not in roots,key,'基准点重复')
        roots[key,level]=obj
    check(set(roots)=={(k,r) for k in towns for r in range(2)},'缺少近远两档或增加了无名路口')
    deps=bpy.context.evaluated_depsgraph_get()
    rows=[];log=[];report={};totals=[0,0]
    for key,(name,style) in towns.items():
        check(key.isascii() and key.isalnum(),key,'非法地名')
        palette={};blob=bytearray();layers=[]
        for level in range(2):
            chunk,counts=inspect_layer(roots[key,level],deps,palette,style,log)
            totals[level]+=counts['faces']
            blob.extend(chunk);layers.append(counts)
        check(len(palette)<256,key,'调色板过大')
        chunk=bytes([len(palette)])+b''.join(palette)+blob
        text=b64encode(chunk).decode('ascii')
        report[key]=dict(name=name,title=roots[key,0]['title'],near=layers[0],skyline=layers[1],bytes=len(text))
        rows.append("       "+key+":'"+text+"'")
    for layer in range(2):
        if totals[layer]>budget[layer]:log.append(['合批超额',layer,totals[layer],budget[layer]])
    return ',\n'.join(rows),{'totals':totals,'budget':budget,'cities':report,'errors':log}

def splice(src,rows):
    check(src.count(opening)==src.count(closing)==1,'导出边界标记应各只有一个')
    a=src.index(opening)+len(opening);b=src.index(closing)
    check(src.index(' function centreGarden(')<a<b<src.index(' function circleGuides('),'导出标记位置错误')
    newline='\r\n' if src[a:a+2]=='\r\n' else '\n'
    return src[:a]+newline+rows.replace('\n',newline)+newline+src[b:]

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--write',action='store_true',help='只更新原模块标记内的模型数据')
    a=p.parse_args()
    rows,summary=pack()
    if summary['errors']:
        for issue in summary['errors']:print(*issue)
        raise SystemExit('雕塑检查未通过，已保留现有模块。')
    src=module.read_bytes().decode('utf-8')
    after=splice(src,rows)
    if not a.write and src!=after:raise SystemExit('模型与模块不同，确认修改后可加 --write 重导。')
    if a.write:
        if src!=after:
            temp=module.with_suffix('.castings44.tmp')
            with temp.open('xb') as f:f.write(after.encode('utf-8'))
            temp.replace(module)
        (here/'雕塑清单.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('复导一致' if src==after else '已更新',len(summary['cities']),'座，近远档面数',summary['totals'])

if __name__=='__main__':main()
