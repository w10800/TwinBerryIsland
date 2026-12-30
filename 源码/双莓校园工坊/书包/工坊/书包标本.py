"""Blender 4.5. School experiments. Uses only procedural shapes made for this island."""
from pathlib import Path
from math import pi,sin,cos,sqrt
import sys,json,bpy
sys.path.insert(0,str(Path(__file__).resolve().parent))
edited='--edit-wall' in sys.argv
import 校尺工坊 as a
from 校尺工坊 import mesh,box,tube,rod,sweep,roundrect,begin,export
dst=a.OUT/'书包与标本.blend'
a.pal.update({'navy':('藏青织带','2E4058',.72,0),'teal':('峰色帆布','3A7C80',.89,.01),'cotton':('本白织物','ECE1C5',.91,0),'leaf':('苔痕','61804C',.67,.04),'cedar':('鳞叶','1D564A',.64,.016),'flesh':('琥珀','CF6842',.72,.021),'sky':('晴瓦蓝','38789A',.48,.06)})
def bag():
    begin('Bag104',(-1.52,0,0),'扶手书包 · 帆布与织带',dict(bottom=.2995,seatRef=.443,localZ=.741,contact=[-.116,.117],chairTop=.5315))
    def pouch(name,z,rows,m):
        rings=[]
        for y,w,d,dz in rows:
            rings.append([(x,y,v)for x,v in roundrect(0,z+dz,w,d,min(w,d)*.329,2)])
        sweep(name,rings,m)
    pouch('双层书包',0,[(0,.275,.098,.008),(.018,.329,.134,.008),(.065,.345,.149,.003),(.29,.342,.154,0),(.372,.321,.137,-.002),(.419,.262,.117,-.006),(.435,.142,.086,-.012)],'teal')
    pouch('外袋',.088,[(.039,.247,.039,-.009),(.069,.293,.074,0),(.173,.29,.083,.004),(.208,.251,.071,0)],'honey')
    pouch('外袋翻边',.109,[(.17,.268,.042,.008),(.184,.288,.05,.008),(.21,.261,.047,-.004)],'wheat')
    box('姓名窗',(0,.301,.077),(.122,.044,.007),'cotton',.001,True)
    box('袋盖搭扣',(.086,.169,.146),(.034,.045,.012),'navy',0)
    for j in (-1,1):
        u=.101*j
        # A continuous flat woven loop hugs the original chair back, with the turn above its top.
        path=[(.067,-.043),(.174,-.083),(.32,-.087),(.461,-.117),(.536,-.105),(.548,-.091),(.546,-.057),(.497,-.043),(.361,-.038)]
        rings=[]
        for i,(h,z)in enumerate(path):
            y0,z0=path[max(0,i-1)];y1,z1=path[min(len(path)-1,i+1)]
            w=.005/sqrt((y1-y0)**2+(z1-z0)**2)
            rings.append([(u+sx*.018,h-sz*(z1-z0)*w,z+sz*(y1-y0)*w)for sx,sz in[(-1,-1),(1,-1),(1,1),(-1,1)]])
        sweep('靠背织带',rings,'navy')
        box('插袋',(j*.169,.134,0),(.032,.134,.094),'navy',0)
        rod('拉链线',(j*.17,.185,.031),(j*.16,.363,.028),.005,'navy',6)
    tube('环形提带',[(-.061,.413,-.023),(-.043,.476,-.025),(.036,.476,-.025),(.058,.418,-.023)],.009,'navy',6,.018)
    tube('拉链拱',[(-.16,.363,.028),(-.113,.414,.04),(-.058,.429,.033),(.08,.429,.032),(.124,.412,.036),(.16,.363,.028)],.005,'navy',6)
    box('拉链片',(.092,.406,.049),(.013,.044,.01),'nickel',0,True)
def wall(id,x,label):
    begin(id,(x,0,0),label,dict(width=.873,height=1.15,back=0,front='+Z'))
    box('桦木背板',(0,.575,.013),(.873,1.15,.026),'edge',0)
    box('亚麻裱衬',(0,.575,.028),(.82,1.094,.006),'cotton',0)
    for v in [-1,1]:
        box('侧框',(.418*v,.575,.038),(.037,1.15,.052),'birch',0)
        box('横框',(0,.575+v*.557,.038),(.803,.036,.052),'birch',0)
    for h,width in [(.125,.31),(.092,.21)]:
        box('铅印',(0,h,.033),(width,.012,.004),'slate',0)
    for x in [-.325,.325]:rod('角钉',(x,1.049,.031),(x,1.049,.039),.009,'nickel',8)
def leaf(name,p,q,width,m,k=0):
    X,Y=p;u,v=q[0]-X,q[1]-Y
    l=sqrt(u*u+v*v);rings=[]
    for t,r in [(0,.09),(.16,.59),(.42,1),(.67,.886),(.92,.31),(1,.038)]:
        x=X+u*t-v/l*.012*sin(pi*t);y=Y+v*t+u/l*.012*sin(pi*t)
        z=.045+.008*sin(pi*t)+k
        rings.append([(x-i*v/l*width*r,y+i*u/l*width*r,z+j*.006) for i,j in [(-1,0),(0,-.65),(1,0),(0,1)]])
    sweep(name,rings,m,soft=False)
def fern():
    wall('FernCase104',-.77,'植物观察 · 复叶与果实')
    tube('木质枝柄',[(-.184,.202,.036),(-.11,.478,.039),(.028,.721,.042),(.136,.953,.04)],.008,'edge',6)
    for i,(x,y) in enumerate([(-.133,.381),(-.07,.54),(.016,.699),(.082,.835)]):
        for sign in [-1,1]:
            xx=x+sign*(.192-i*.019)+.036; yy=y+.093+(.054 if sign==1 else 0)
            leaf('细脉复叶',(x,y),(xx,yy),.055-i*.005,'cedar' if (i+sign)%2 else 'leaf')
            rod('叶脉',(x,y,.046),(x+(xx-x)*.79,y+(yy-y)*.79,.056),.0028,'honey',5)
    for x,y in [(0,.295),(.051,.316),(.032,.264)]:
        rod('果荚',(x,y,.033),(x,y,.055),.023,'flesh',9)
def fins():
    wall('ReefCase104',.24,'潮间带 · 鱼鳍与流线')
    for j,(y,s,m) in enumerate([(.82,1,'sky'),(.455,-1,'jade')]):
        rows=[]
        for x,ry in [(-.23,.011),(-.172,.094),(-.075,.124),(.053,.097),(.159,.036),(.201,.026),(.297,.105)]:
            rows.append([(x*s,y+ry*cos(t*pi/4),.052+.017*sin(t*pi/4))for t in range(8)])
        sweep('近岸鱼体',rows,m)
        leaf('胸鳍',(-.079*s,y),(.062*s,y-.048),.031,'wheat',.025)
        leaf('背鳍',(-.069*s,y+.106),(.122*s,y+.145),.036,'honey',.004)
        rod('眼框',(-.151*s,y+.026,.062),(-.151*s,y+.026,.076),.023,'cotton',10)
        rod('眼点',(-.151*s,y+.026,.074),(-.151*s,y+.026,.081),.013,'navy',10)
        rod('装裱支点',(.07*s,y,.032),(.07*s,y,.047),.014,'nickel',7)
def star():
    wall('OrbitCase104',1.25,'天文教具 · 三层轨道')
    box('蓝黑衬纸',(0,.61,.032),(.751,.827,.005),'navy',0)
    for i,r in enumerate([.108,.205,.321]):
        # Thin elliptical inlay with intentionally open ends at the planet.
        a=i*1.913+.21;positions=[(r*cos(a+t*pi*2/27),.61+r*.87*sin(a+t*pi*2/27),.037) for t in range(1,27)]
        tube('公转轨道',positions,.0038,'nickel',5)
        rod('行星',(r*cos(a),.61+r*.87*sin(a),.035),(r*cos(a),.61+r*.87*sin(a),.059),.022+i*.006,['jade','flesh','birch'][i],10)
    rod('主星',(0,.61,.034),(0,.61,.071),.062,'honey',16)
    for x,y in [(-.255,.837),(.23,.347),(.305,.86),(-.29,.396),(.197,.922),(-.204,.305)]:
        rod('背景恒星',(x,y,.034),(x,y,.041),.01,'cotton',6)
if edited:bpy.ops.wm.open_mainfile(filepath=str(dst),load_ui=False)
else:
    bag();fern();fins();star()
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
rows=[export(o) for o in sorted(bpy.context.scene.objects,key=lambda o:o.name) if o.get('model')=='Bag104']
(a.REPORT/'书包构件.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1)+'\n')
