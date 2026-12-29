"""Validate and re-export only the flora islands between the marked lines."""
from pathlib import Path
from base64 import b64encode
import argparse,struct,json
from math import ceil
import bpy
here=Path(__file__).resolve().parent
master=here/'双莓岛·花境母株.blend'
module=here.parent/'boulevard10.js'
codes=['hosta','strap','carpet','ray','spike','lily','cluster']
start='    // BEGIN planting stock 45'
end='    // END planting stock 45'
def require(ok,what):
    if not ok:raise ValueError(what)
def encode(obj):
    mesh=obj.data
    require(not obj.modifiers and obj.type=='MESH',obj.name+' 请先应用修改器')
    require(mesh.attributes.get('pigment45') and mesh.color_attributes.get('Dye') and mesh.uv_layers.get('Midrib'),obj.name+' 丢失着色数据')
    lin=obj.matrix_world.to_3x3()
    require(lin.determinant()>0,obj.name+' 请应用镜像并重查面朝向')
    mesh.calc_loop_triangles()
    uv=[None]*len(mesh.vertices)
    for loop in mesh.loops:
        loc=tuple(mesh.uv_layers['Midrib'].data[loop.index].uv)
        require(uv[loop.vertex_index] in (None,loc),obj.name+' 请拆分 UV 接缝顶点')
        uv[loop.vertex_index]=loc
    vertices=len(mesh.vertices);triangles=len(mesh.loop_triangles)
    require(0<vertices<1024 and 0<triangles<900,obj.name+' 面数或点数不合适')
    raw=bytearray(struct.pack('<HH',vertices,triangles));pos=[]
    for v in mesh.vertices:
        x,y,z=lin@v.co
        q=tuple(round(a*8192) for a in (x,z,-y));pos.append(q)
        rgb=mesh.color_attributes['Dye'].data[v.index].color
        role=mesh.attributes['pigment45'].data[v.index].value
        require(0<=role<=2 and uv[v.index],obj.name+' 无效着色分区')
        s,t=uv[v.index]
        require(0<=s<=1 and 0<=t<=1,obj.name+' UV 范围超限')
        raw.extend(struct.pack('<hhhBBBBB',*q,*(round(max(0,min(1,c))**(1/2.2)*255) for c in rgb[:3]),
                               round(255*s),role*64+round(63*t)))
    fmt='<BBB' if vertices<256 else '<HHH'
    for face in mesh.loop_triangles:
        a,b,c=face.vertices
        u=[pos[b][i]-pos[a][i] for i in range(3)]
        v=[pos[c][i]-pos[a][i] for i in range(3)]
        require(any(u[i]*v[i-1]!=u[i-1]*v[i] for i in range(3)),obj.name+' 量化后有退化面')
        raw.extend(struct.pack(fmt,a,b,c))
    radius=max((x*x+z*z)**.5 for x,y,z in pos)/8192
    low=min(p[1] for p in pos)/8192;high=max(p[1] for p in pos)/8192
    require(-.03<low<-.008 and .081<high<.5 and radius<.335,obj.name+' 母株须有入土的根和合适的冠幅')
    require(any(y<-.008*8192 and abs(x)+abs(z)<.02*8192 for x,y,z in pos),obj.name+' 无中心根')
    info={'stock':obj['stock45'],'tier':obj['tier45'],'points':vertices,
          'triangles':triangles,'radius':round(radius,5),'bottom':low,'height':high}
    return b64encode(raw).decode('ascii'),info

def pack():
    bpy.ops.wm.open_mainfile(filepath=str(master),load_ui=False,use_scripts=False)
    found={}
    for o in bpy.context.scene.objects:
        if 'stock45' not in o:continue
        k=o['stock45'],o['tier45']
        require(k not in found,'重复的母株编号')
        found[k]=o
    require(set(found)=={(name,j) for name in codes for j in range(3)},'花境母株名录不完整')
    pieces=[];detail=[]
    for code in codes:
        layers=[]
        for level in range(3):
            data,info=encode(found[code,level]);detail.append(info);layers.append(data)
        pieces.append('       ['+','.join("'"+s+"'" for s in layers)+']')
    # Keep the placement envelope in step with edited crowns. A slightly
    # generous starting radius protects the curved edge of the bed.
    limits=[(.315,.309),(.316,.352),(.277,.193),(.161,.388),(.149,.452),(.204,.482),(.157,.361)]
    def bounds(component,axis):
        return [max(limits[i][axis],ceil(1000*max(a[component] for a in detail if a['stock']==name)+1)/1000)
                for i,name in enumerate(codes)]
    radius=json.dumps(bounds('radius',0),separators=(',',':'))
    height=json.dumps(bounds('height',1),separators=(',',':'))
    payload='    const stock=[\n'+',\n'.join(pieces)+'\n    ];\n'
    return payload+'    const spans='+radius+';\n    const heights='+height+';',detail

def wrap(text,values):
    require(text.count(start)==1 and text.count(end)==1,'缺少花境导出标记')
    i=text.index(start)+len(start);j=text.index(end)
    require(i<j and text.index('    // END castings44')<i,'导出范围错误')
    nl='\r\n' if text[i:i+2]=='\r\n' else '\n'
    return text[:i]+nl+values.replace('\n',nl)+nl+text[j:]

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    values,info=pack()
    old=module.read_bytes().decode('utf-8');patched=wrap(old,values)
    if args.write:
        if patched!=old:
            temp=module.with_suffix('.bed45.tmp')
            with temp.open('xb') as f:f.write(patched.encode('utf-8'))
            temp.replace(module)
        (here/'花材索引.json').write_text(json.dumps(info,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    else:require(old==patched,'花境模型与模块不同，请确认后用 --write 重导')
    print('模型复导一致' if old==patched else '花境已更新',len(info),'件')
if __name__=='__main__':main()
