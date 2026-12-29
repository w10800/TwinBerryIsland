"""Author the two hands from the island host and fit them against the existing kitchen.
Run only to rebuild the original poses. Export reads the saved, editable scene instead.
Coordinates in the working math are Y-up metres; Blender is Z-up, front -Y.
"""
import bpy,sys,json,struct,base64,math,collections
from math import cos,sin,pi,hypot,exp
from pathlib import Path
from mathutils import Vector as V,Matrix
from mathutils.bvhtree import BVHTree
D=Path(__file__).resolve().parent
scale=.52
data=Path(sys.argv[1]) if len(sys.argv)>1 else D.parent/'people.js'
host=json.loads(data.read_text().split('const casts=')[1].split(';')[0])['host']
raw,faces,bind,*_=host['human']
def get(fmt,s):return list(struct.iter_unpack(fmt,base64.b64decode(s)))
src=get('<6H',raw);faces=get('<3H',faces);bind=get('<5B',bind)
bpy.ops.wm.open_mainfile(filepath=str(D/'果丘保藏工房.blend'),load_ui=False,use_scripts=False)
bpy.context.preferences.edit.use_global_undo=False
bpy.context.preferences.filepaths.save_version=0
s=bpy.context.scene;s.render.threads_mode='FIXED';s.render.threads=1
s.name='双莓厨房 · 握勺、封盖与活动袖'
def smooth(a,b,x):
    t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def cv(v):return V((v[0],-v[2],v[1]))
def local(v):return V((v.x,v.z,-v.y))
def collection(name):
    c=bpy.data.collections.new(name);s.collection.children.link(c);return c
tool=collection('00 | 贴合参照 · 等比量勺与旋盖')
A=collection('01 | 双手 · 原岛民网格及皮肤 UV')
B=collection('02 | 右袖样版 · 双折、滚边与扣子')
orig=[c for c in s.collection.children if 'key42' in c]
refs={}
for c in orig:
    key=c['key42']
    if key not in ['Scoop','Seal']:continue
    shift=V((0,0,0)) if key=='Scoop' else V((.39,0,.17))
    verts=[];fs=[]
    for o in c.objects:
        if o.type!='MESH' or o.hide_render:continue
        copy=o.copy()
        copy.matrix_world=Matrix.Translation(shift)@Matrix.Scale(scale,4)@Matrix.Translation(-V(c['anchor42']))@o.matrix_world
        tool.objects.link(copy)
        start=len(verts)
        verts.extend(copy.matrix_world@v.co-shift for v in copy.data.vertices)
        fs.extend([start+j for j in f.vertices] for f in copy.data.polygons)
    refs[key]=(verts,fs,BVHTree.FromPolygons(verts,fs),shift)
for c in orig:bpy.data.collections.remove(c)
colors={}
def dye(key,name,hex,rough):
    rgb=[int(hex[k:k+2],16)/255 for k in (0,2,4)]
    rgb=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb]
    mat=bpy.data.materials.new(key+' · '+name);colors[key]=mat
    mat['code45']=key;mat.diffuse_color=(*rgb,1);mat.use_nodes=True
    bs=mat.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    if key=='SK':
        bs.inputs['Subsurface Weight'].default_value=.067
    else:
        tree=mat.node_tree
        uv=tree.nodes.new('ShaderNodeTexCoord');uv.location=(-760,80)
        grain=tree.nodes.new('ShaderNodeTexNoise');grain.location=(-550,80)
        grain.inputs['Scale'].default_value=137;grain.inputs['Detail'].default_value=2.4
        b=tree.nodes.new('ShaderNodeBump');b.location=(-290,10)
        b.inputs['Distance'].default_value=.00032;b.inputs['Strength'].default_value=.273
        tree.links.new(uv.outputs['UV'],grain.inputs['Vector'])
        tree.links.new(grain.outputs['Fac'],b.inputs['Height']);tree.links.new(b.outputs[0],bs.inputs['Normal'])
dye('SK','葵 · 原 UV','F3C6AE',.57)
dye('LI','奶油色棉麻','FFF3DA',.79)
dye('HE','包缝阴面','BE9972',.81)
dye('GR','松叶绿滚边','2A635B',.55)
dye('GO','麦色锁边','CF9D5C',.5)
dye('BU','珍珠贝扣','FFF4D2',.29)
def mesh(col,name,key,points,polys,uv,ink):
    g=bpy.data.meshes.new(name);g.from_pydata(points,[],polys);g.update()
    layer=g.uv_layers.new(name='OperatorUV')
    for i,v in enumerate(uv):layer.data[i].uv=v
    slots=list(dict.fromkeys(ink))
    for k in slots:g.materials.append(colors[k])
    for j,p in enumerate(g.polygons):p.use_smooth=True;p.material_index=slots.index(ink[j])
    o=bpy.data.objects.new(name,g);o['hand45']=key;col.objects.link(o)
    return o
def group(b,h,z):
    if h<0:return '腕与前臂'
    if z>37 and b< -23 and 40<h<100:return '拇指'
    if h<74:return '掌心'
    if z>10:return '食指'
    if z> -13:return '中指'
    if z> -35-.091*(h-90):return '无名指'
    return '小指'
# A frame following the actual swept handle centreline. Local +D is
# toward the wrist, +H is handle-up, F crosses the thumb side.
shaft=[V((x,y,0))*scale for x,y in [(-.319,.142),(-.375,.25),(-.432,.366),(-.47,.459),(-.498,.54)]]
centre=shaft[1].lerp(shaft[2],.668)
h0=(shaft[2]-shaft[1]).normalized();d0=V((-h0.y,h0.x,0));f0=d0.cross(h0)
def basis(y):
    p=centre+h0*y
    for lo,hi in zip(shaft,shaft[1:]):
        if lo.y<=p.y<=hi.y:
            c=lo.lerp(hi,(p.y-lo.y)/(hi.y-lo.y))
            return c
    return p
rw=centre+.088*d0+.014*f0-.006*h0
lw=V((.001,.069,-.064))
axes={'Scoop':(.976*d0+.21*f0).normalized(),'Seal':V((.04,.36,-.931)).normalized()}
def grasp(b,h,z):
    # Curvature changes across the MCP row, and the fifth digit reaches
    # the lower side of the billet rather than sharing the index arc.
    g=smooth(64,95,h);s=smooth(0,92,h)
    thumb=smooth(17,32,-b)*smooth(11+24*smooth(43,78,h),32+17*smooth(43,78,h),z)*smooth(14,46,h)*smooth(106,98,h)
    short=smooth(20,45,-z);index=smooth(8,23,z)
    side=z+(.219*smooth(4,-33,z)+.053*smooth(6,-8,z)-.171*index)*max(0,h-96)
    y=-6+side*1.03+3*g
    q=b+8.8*s+max(0,h-95)*.312
    dd=88.-.947*h-.001*h*h+q*(.59-.50*s)
    ff=14.-.744*h+.0022*h*h-q*(.829+.15*s)
    alpha=(h-94+short*7.1)/(25.4-4.38*short)
    pad=(q+4*short+1.6*index)*.835-.51*smooth(-12,-22,z)*(1-short)
    dd=dd*(1-g)-(23.5+pad)*sin(alpha)*g
    ff=ff*(1-g)-(26.2+pad)*cos(alpha)*g
    if thumb:
        u=max(0,min(1,(h-39)/57));tr=b+33+.32*(h-40);ty=z-36-.526*(h-40)
        dd+=(33.-37.*u+.36*tr-dd)*thumb
        ff+=(12.3+9.8*sin(u*2.04)-.922*tr-ff)*thumb
        y+=(34.6+.85*ty-9.4*u*u-y)*thumb
    at=basis(.001*y)+.001*(dd*d0+ff*f0)
    # Original cross-section of the radius and ulna under the cuff.
    return at.lerp(rw-.00103*h*axes['Scoop']+.00104*(z*h0-b*f0),smooth(22,-5,h))
def closing(b,h,z):
    # Palm faces the embossed lid. The fingers curl over the forward
    # crimped hem, thumb bears on the left. The wrist remains behind it.
    a=smooth(0,80,h)
    x=.001-z*.001067
    dz=-64+h*.973
    y=69-20*a+.86*(b+7*a)
    thumb=smooth(15,33,-b)*smooth(17+19*smooth(47,79,h),32+17*smooth(47,79,h),z)*smooth(15,50,h)*smooth(104,98,h)
    if thumb:
        u=smooth(38,97,h)
        x+=(-.038-.054*u-.00061*(z-34-.511*(h-38))-x)*thumb
        dz+=(-32+.81*(h-38)+(b+34+.37*(h-40))*.44-dz)*thumb
        y+=(34.-17*u+.644*(b+32+.357*(h-40))-y)*thumb
    else:
        short=smooth(18,49,-z);edge=smooth(9,32,z)
        x+=.00018*z*smooth(45,119,h)
        arcStart=132-13*short-7*edge
        reach=smooth(55,arcStart,h)
        run=math.sqrt(max(.001,.0808**2-x*x))*1000
        dz+=(run-17-(-64+arcStart*.973))*reach
        y+=9*reach
        if h>arcStart-8:
            theta=(h-arcStart)/23
            spread=.77*(b+19.+.17*(h-arcStart))
            end=run-17+(21+spread+1.6*edge)*sin(theta)
            height=19+(22+spread)*cos(theta)
            f=smooth(arcStart-8,arcStart+8,h)
            dz+=(end-dz)*f;y+=(height-y)*f
    point=V((x,max(.0053,y*.001),dz*.001))
    return point.lerp(lw-.001*h*axes['Seal']+V((-.001*z,.001*b,.00035*b)),smooth(24,-6,h))
def make(key,id,bend,anchor):
    verts,polys,bvh,offset=refs[key];w=host['joints'][id]
    points=[];ix=[];uv=[];mapping={};bindTags=[];source={}
    for i,p in enumerate(src):
        if bind[i][0] not in (id-1,id):continue
        b=(1 if id==6 else -1)*(p[0]/29000-.8-w[0])*1000
        h=-(p[1]/29000-.2-w[1])*1000;z=(p[2]/29000-.8-w[2])*1000
        if h< -79:continue
        source[i]=(b,h,z)
    for f in faces:
        if not all(i in source for i in f):continue
        for i in f:
            p=source[i]
            if p not in mapping:
                mapping[p]=len(points);points.append(cv(bend(*p)));bindTags.append(p)
        ids=[mapping[source[i]] for i in f]
        if len(set(ids))!=3:continue
        ix.append(ids)
        uv.extend((src[i][3]/65535,src[i][4]/65535) for i in f)
    names=collections.defaultdict(list)
    for i,tag in enumerate(bindTags):names[group(*tag)].append(i)
    def measure(v):
        c,n,idx,r=bvh.find_nearest(v)
        return c,n,r*(-1 if (v-c).dot(n)<0 else 1)
    for i,p in enumerate(points):
        if bindTags[i][1]<21:continue
        for j in range(7):
            c,n,h=measure(p)
            if h>=-.00017 or abs(h)>.03:break
            p+=n*(-.00017-h)
    for name,indices in names.items():
        if name=='腕与前臂':continue
        gaps=[measure(points[i])[2] for i in indices]
        print(key,name,'min',round(min(gaps)*1000,3),'contacts',len([q for q in gaps if abs(q)<.001]),'verts',len(gaps))
    candidate=BVHTree.FromPolygons(points,ix,all_triangles=True)
    cross=[(i,j) for i,j in candidate.overlap(candidate) if i<j and not set(ix[i])&set(ix[j])]
    print('Self intersections:',key,len(cross))
    hand=mesh(A,'持勺 · 右手' if key=='Scoop' else '旋盖 · 左手',key,points,ix,uv,['SK']*len(ix))
    hand.location=offset;hand['wrist45']=list(anchor);hand['axis45']=list(axes[key])
    hand['source']='people.js / host.human / young_asian_female / UV and knuckle topology'
    for label,indices in names.items():hand.vertex_groups.new(name=label).add(indices,1,'REPLACE')
    weights=hand.vertex_groups.new(name='腕部跟随')
    for i,(b,h,z) in enumerate(bindTags):weights.add([i],smooth(11,-39,h),'REPLACE')
    return hand
make('Scoop',12,grasp,rw)
make('Seal',6,closing,lw)
# A single twofold chef's sleeve with separate button, saddle stitching
# and gathered inner lining. The armature follows the centreline at runtime.
def loft(title,rows,dyes):
    points=[];faces=[];uv=[];ink=[]
    n=len(rows[0])
    for j,line in enumerate(rows):
        for v in line:points.append(cv(v))
        if not j:continue
        for i in range(n):
            a=(j-1)*n+i;b=(j-1)*n+(i+1)%n
            faces.append([a,b,b+n,a+n]);ink.append(dyes[j-1] if isinstance(dyes,list) else dyes)
            u=i/n;v=(i+1)/n;h=j/len(rows);w=(j-1)/len(rows)
            uv.extend([(u,w),(v,w),(v,h),(u,h)])
    o=mesh(B,title,'Sleeve',points,faces,uv,ink);o.location=(.52,.15,.096)
def ring(t,r,d,w):
    pts=[]
    for i in range(20):
        a=i*pi/10
        ease=1+w*(.75*sin(6*a+t*8.4)+.42*sin(9*a+13*t)+.33*cos(a*3-21*t))
        pts.append((r*ease*cos(a),d*ease*sin(a),t+.0016*cos(2*a+3*t)))
    return pts
cuff=[(.077,.033,.03,.021),(.053,.033,.029,.016),(.044,.033,.029,.016),(.041,.036,.032,.009),
      (.042,.044,.041,.021),(.047,.048,.043,.021),(.051,.048,.044,.028),(.055,.048,.044,.026),
      (.061,.048,.045,.026),(.063,.048,.045,.026),(.086,.052,.048,.03),(.091,.054,.051,.032),
      (.096,.054,.051,.04),(.103,.056,.052,.05),(.107,.055,.051,.053),(.11,.051,.047,.053),(.112,.043,.04,.026)]
loft('双折卷边 · 青缎与锁线',[ring(*s) for s in cuff],['HE','HE','LI','LI','LI','GR','GR','LI','GO','LI','LI','GR','LI','GR','LI','HE'])
sleeve=[(.067,.039,.036,.022),(.1,.045,.044,.031),(.113,.05,.046,.079),(.122,.058,.054,.101),
        (.131,.055,.053,.086),(.146,.056,.058,.122),(.163,.065,.061,.089),(.174,.058,.057,.101),
        (.181,.063,.064,.071),(.194,.059,.063,.133),(.214,.062,.066,.086),(.239,.071,.069,.088),
        (.251,.068,.069,.118),(.263,.073,.073,.102),(.28,.074,.072,.083),(.295,.067,.071,.081),
        (.311,.069,.069,.086),(.33,.071,.068,.062),(.35,.068,.068,.058),(.368,.073,.074,.053),
        (.394,.071,.068,.034),(.411,.067,.065,.021),(.439,.065,.063,.032),(.465,.061,.058,.023)]
loft('棉麻主袖 · 肘褶与接缝',[ring(*s) for s in sleeve],'LI')
for u in [-.0019,.0019]:
    loft('袖口 · 贝母扣' if u<0 else '袖口 · 线眼',
         [[(h,.006+r*sin(i*pi/6),.076+u+r*cos(i*pi/6)) for i in range(12)] for h,r in
          ([(.046,.006),(.05,.009),(.053,.009),(.054,.007),(.054,.0005)] if u<0 else [(.053,.0015),(.055,.0014),(.055,.0004)])],
         'BU' if u<0 else 'GO')
s['说明']='三组局部坐标，工具作等比参考，完整厨师与双臂求解沿用游戏骨架。1 Blender unit = 1 m.'
s['scale45']=scale
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(D/'执勺与旋盖.blend'),compress=True,check_existing=False)
