"""Twin Berry T3. Metric, editable Blender 4.5 body and optics tooling.
Run in an isolated bpy interpreter, never in an open production scene.
The design coordinates are millimetres: local X driver's side, +Z forward.
"""
from pathlib import Path
import math
from math import sin,cos,pi,sqrt,tau
import bpy,bmesh
from mathutils import Vector
if not bpy.app.background:raise RuntimeError('Use an independent background session.')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED';scene.render.threads=1
scene.unit_settings.system='METRIC';scene.unit_settings.length_unit='MILLIMETERS'
bpy.context.preferences.filepaths.save_version=0
HERE=Path(__file__).resolve().parent
def paint(name,rgb,rough,metal=0,route=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    col=[(int(rgb[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1.]
    m.diffuse_color=col;m.metallic=metal;m.roughness=rough
    bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Base Color'].default_value=col
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if route==1:
        m.diffuse_color=col[:3]+[.25]
        bs.inputs['Alpha'].default_value=.22
    if route in (2,3,4,5):
        bs.inputs['Emission Color'].default_value=col
        bs.inputs['Emission Strength'].default_value=.48
    m['channel']=route
    return m
# Channels 1 glass, 2 head, 3 rear, 4 amber, 5 cabin, 6 route,
# 7 plate, 8 textile, 9 timber, 10 side coachwork, 11 rear wordmark.
sea=paint('海青 · 珠光罩漆','0b7d85',.266,.34)
shade=paint('墨青 · 阴面','135663',.333,.22)
mint=paint('潮光 · 薄荷青','76d5c7',.28,.19)
white=paint('沙白 · 烤漆','f4efe2',.278,.147)
rim=paint('铝 · 拉丝','a8bfc0',.329,.844)
bright=paint('铝 · 抛光边','d7dddd',.205,.86)
ink=paint('深蓝 · 搪瓷','133341',.339,.20)
steel=paint('机座 · 氧化钢','4a6270',.428,.412)
coal=paint('导流板 · 玄黑','1b303b',.465,.113)
seal=paint('密封胶条','18212a',.672,.008)
tyre=paint('胎肩 · 天然橡胶','283239',.741)
sidewall=paint('胎壁 · 石墨灰','364048',.635)
beige=paint('浅梣 · 木纹','c6aa80',.6,0,9)
sable=paint('握柄 · 栗木','9e6540',.482,0,9)
brass=paint('艏徽 · 黄铜','daa660',.289,.746)
fabric=paint('织物 · 海沫','a0d0c6',.854,0,8)
plain=paint('织物 · 贝壳','f1eddf',.79,0,8)
seam=paint('座垫 · 滚边','608e8f',.66)
lens=paint('风窗 · 夹层','9cd9e6',.186,.11,1)
clear=paint('灯罩 · 烟水晶','9ab5bd',.203,.24,1)
main=paint('前位灯 · 玉白','e4fbff',.187,.2,2)
red=paint('尾灯 · 石榴','ef261d',.183,.187,3)
orange=paint('侧位灯 · 琥珀','ffac40',.2,.19,4)
bar=paint('内顶灯 · 暖白','fff1cc',.303,.12,5)
ruby=paint('尾灯反光碗','87222c',.25,.333)
destination=paint('T3 线路牌','123e50',.388,.125,6)
permit=paint('行驶编号','155262',.38,.18,7)
word=paint('车身 · 手绘标','f8f0e5',.36,.22,11)
routecard=paint('舱内 · 线路牌','efecdc',.402,.09,12)
def point(p):
    return (p[0]*.001,-p[2]*.001,p[1]*.001)
def station(close):
    global fine,doc,datum,family,objects
    fine=close;name='榕岸 T3 · '+('近看' if close else '巡行')
    doc=bpy.data.collections.new(name)
    scene.collection.children.link(doc);doc['tier']='near' if close else 'street'
    datum=bpy.data.objects.new(name+' · 地坪中心',None);doc.objects.link(datum)
    datum.location=(0 if close else 4.45,0,0)
    datum.empty_display_size=.18;datum['origin']=True
    objects=[];family='body'
def detail(a,b):return a if fine else b
def part(name,pts,faces,mat,smooth=False,angle=59,bevel=0):
    o=bpy.data.objects.new(name,bpy.data.meshes.new(name))
    doc.objects.link(o);o.parent=datum
    o['package']='glass' if mat in [clear,lens] else family
    m=o.data;m.from_pydata([point(p) for p in pts],[],faces);m.update()
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if mat not in [clear,lens] and any(not e.is_manifold for e in bm.edges):raise ValueError(name+' unsealed')
    for e in bm.edges:
        if e.is_manifold and e.calc_face_angle(0)>angle*pi/180:e.smooth=False
    for f in bm.faces:
        if f.calc_area()<1e-11:raise ValueError(name+' zero-area face')
        f.smooth=smooth or bool(bevel)
    bm.to_mesh(m);bm.free()
    m.materials.append(mat)
    if bevel and fine:
        mod=o.modifiers.new('钣金倒圆','BEVEL');mod.width=bevel*.001;mod.segments=2;mod.harden_normals=True
        mod=o.modifiers.new('保留平面','WEIGHTED_NORMAL');mod.keep_sharp=True
    objects.append(o);return o
def join(name,loops,mat,closed=False,smooth=True,angle=59,bevel=0):
    n=len(loops[0])
    assert all(len(u)==n for u in loops)
    faces=[]
    for j in range(len(loops) if closed else len(loops)-1):
        a=j*n;b=((j+1)%len(loops))*n
        for i in range(n):
            v=(i+1)%n;faces.append((a+i,a+v,b+v,b+i))
    if not closed:faces.extend([list(range(n)),list(range((len(loops)-1)*n,len(loops)*n))])
    return part(name,[p for ring in loops for p in ring],faces,mat,smooth,angle,bevel)
def contour(x,z,w,d,r,n):
    assert 0<r<min(w,d)/2,(w,d,r)
    pts=[]
    for side in range(4):
        a=x+(1 if side in [0,3] else -1)*(w/2-r)
        b=z+(1 if side in [0,1] else -1)*(d/2-r)
        for j in range(n+1):
            t=(side+j/n)*pi*.5
            pts.append((a+r*cos(t),b+r*sin(t)))
    return pts
def loft(name,profiles,mat,n=None,move=None,angle=58):
    loops=[]
    for row in profiles:
        y,w,d,r,x,z=row
        loop=[(u,y,v) for u,v in contour(x,z,w,d,r,n or detail(3,1))]
        loops.append(loop if move is None else [move(*p) for p in loop])
    return join(name,loops,mat,angle=angle)
def badge(name,k,x,y,profile,mat,n=None,rake=0,fall=0,roll=0):
    # Convex trim or inset lamp bezel on either end, with optional sweep back.
    loops=[]
    for z,w,h,r in profile:
        def place(u,v):
            return (x+u,y+v+u*roll,k*(z+v*rake-fall*abs((x+u)/920)**2))
        loops.append([place(u,v) for u,v in contour(0,0,w,h,r,n or detail(3,1))])
    return join(name,loops,mat)
def panel(name,x,y,z,w,h,d,mat,bevel=0,tilt=0):
    pts=[]
    for dz in [-d/2,d/2]:
        for dx,dy in [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]:
            pts.append((x+dx,y+dy*cos(tilt)-dz*sin(tilt),z+dz*cos(tilt)+dy*sin(tilt)))
    return part(name,pts,[[0,1,2,3],[4,5,6,7]]+[[i,(i+1)%4,4+(i+1)%4,4+i] for i in range(4)],mat,bevel=bevel)
def turn(name,axis,p,profile,mat,n=16,closed=False,angle=59):
    x,y,z=p
    def sample(d,r,a):
        u,v=r*cos(a),r*sin(a)
        if axis=='x':return x+d,y+u,z+v
        if axis=='y':return x+u,y+d,z+v
        return x+u,y+v,z+d
    return join(name,[[sample(d,r,tau*i/n) for i in range(n)] for d,r in profile],mat,closed,angle=angle)
def tube(name,path,rad,mat,n=None):
    n=n or detail(10,6)
    curve=[Vector(p) for p in path];loops=[];u=Vector((0,1,0))
    for j,p in enumerate(curve):
        if j==0:w=(curve[1]-p).normalized()
        elif j==len(curve)-1:w=(p-curve[j-1]).normalized()
        else:w=((p-curve[j-1]).normalized()+(curve[j+1]-p).normalized()).normalized()
        if abs(u.dot(w))>.96:u=Vector((1,0,0))
        if abs(u.dot(w))>.96:u=Vector((0,0,1))
        u=(u-w*w.dot(u)).normalized();v=w.cross(u)
        loops.append([p+(u*cos(tau*i/n)+v*sin(tau*i/n))*rad for i in range(n)])
    return join(name,loops,mat,angle=68)
def arch(name,side,axle,profile,mat):
    count=detail(16,8)
    angles=[-.246]+[i*pi/count for i in range(count+1)]+[pi+.246]
    loops=[[(side*x,318+r*sin(a),axle*1299+r*cos(a)) for x,r in profile] for a in angles]
    return join(name,loops,mat,angle=57)
def lower():
    # A narrow structural tunnel clears the full lock sweep at the return bay.
    loft('中央电池托盘',[(215,1144,3660,103,0,0),(264,1280,3800,124,0,0),(572,1308,3828,131,0,0)],coal)
    panel('木地板',0,581.5,0,1280,30,3294,beige)
    if fine:
        for s in [-1,1]:
            for j in [1,2,3,4,5]:
                panel('地板 · 压缝',s*(j-.5)*130,597,0,4,1,3262,steel)
    for u in [-1,1]:
        x=u*812
        # Step well stops short of both 352 mm wheel openings.
        loft('门槛 · 挤压梁',[(291,294,1850,54,x,0),(345,305,1878,58,x,0),(545,278,1886,43,x,0),(582,263,1936,37,x,0)],sea,detail(2,1))
        loft('下车 · 踏板',[(247,342,1790,46,x,0),(262,371,1820,58,x,0),(310,371,1820,58,x,0),(323,357,1816,54,x,0)],rim,detail(2,1))
        panel('踏板 · 硬胶嵌条',u*977,324,0,40,4,1680,seal)
        loft('门槛 · 贝白沿',[(530,304,1906,53,x,0),(553,310,1932,53,x,0),(582,304,1958,51,x,0)],white,detail(2,1))
        panel('边地板',u*787.5,586.5,0,295,20,1866,beige)
        if fine:
            panel('门槛 · 纵向防滑条',u*893,597,0,35,2,1835,steel)
            panel('门槛 · 饰线',u*953,448,0,17,24,1852,mint)
            panel('门槛 · 压边',u*965,538,0,8,9,1776,bright)
            for k in [-1,1]:
                badge('踏步 · 反光端帽',k,u*919,286,[(901,91,29,11),(913,84,23,8)],orange,2)
        for k in [-1,1]:
            arch('轮罩内胆',u,k,[(646,353),(947,353),(956,363),(947,382),(653,382),(646,378)],seal)
            arch('轮罩 · 鼓肩',u,k,[(655,377),(947,377),(967,386),(955,399),(924,406),(652,400)],sea)
            if fine:arch('轮罩 · 亮边',u,k,[(945,366),(962,365),(969,370),(968,377),(957,380),(946,377)],rim)
            arch('轮罩 · 内侧封板',u,k,[(642,42),(657,42),(657,371),(642,371)],coal)
    for v in [-1,1]:
        turn('桥 · 横轴','x',(0,318,1299*v),[(-846,48),(846,48)],steel,detail(12,6))
        # The upper and lower skins share a flush shoulder and wrap around
        # the short end. Their deep corner sections leave a clear wheel pocket.
        def end(name,rows,mat):
            loft(name,[(y,w,outer-inner,r,0,v*(inner+outer)*.5) for y,w,inner,outer,r in rows],mat,detail(5,2))
        end('裙角 · 防撞梁',[(229,1612,1683,1852,68),(255,1774,1667,1957,106),(327,1840,1660,1982,110),(474,1858,1660,1983,111),(536,1810,1636,1964,89)],ink)
        end('裙角 · 亮铝',[(333,1836,1662,1977,109),(343,1860,1662,1991,112),(368,1861,1662,1991,112),(379,1844,1662,1979,109)],rim)
        end('端围 · 嵌边',[(485,1854,1626,1971,116),(505,1872,1626,1985,120),(558,1868,1587,1992,131),(579,1831,1573,1988,133)],white)
        end('曲面端围 · 海青',[(552,1819,1604,1963,121),(585,1860,1580,1978,126),(685,1880,1557,1987,139),(891,1886,1551,1989,146),(974,1862,1561,1979,142),(1047,1781,1587,1934,133),(1084,1670,1603,1868,114)],sea)
        end('端围 · 白瓷腰线',[(1016,1812,1572,1951,131),(1042,1805,1575,1949,143),(1074,1762,1589,1924,143),(1097,1706,1603,1889,137)],white)
        end('挡风窗 · 下压沿',[(1092,1700,1614,1888,129),(1102,1687,1614,1875,114),(1112,1660,1614,1846,109)],ink)
def faces():
    # Surface-mounted modules with recessed LED light guides. Brake overlays
    # retain the coordinates of the existing CabinCrew10 control.
    for k in [-1,1]:
        badge('下风口 · 外唇',k,0,418,[(1966,1063,158,60),(1987,1037,143,52),(1997,993,121,46)],steel)
        badge('下风口 · 内胆',k,0,420,[(1988,984,107,37),(2000,952,93,31)],seal)
        if fine:
            for i in [-2,-1,0,1,2]:
                badge('下风口 · 叶片',k,i*161,421,[(1994,8,78,3),(2008,7,76,3)],steel,1)
        for u in [-1,1]:
            badge('端部 · 反光凹座',k,u*704,438,[(1965,211,69,29),(1989,195,59,27),(1994,180,53,25)],coal,detail(3,1),roll=-.05*u)
            badge('端部 · 弧形反光片',k,u*704,438,[(1991,154,41,19),(1999,142,33,16)],red if k<0 else main,detail(3,1),roll=-.05*u)
    # Front fascia. The upper lights have a single polished lens, ring and
    # clear cover. Warm amber turn signal lives in a separate recess.
    for u in [-1,1]:
        x=u*644
        badge('前灯 · 压框',1,x,828,[(1940,415,202,77),(1988,414,197,76),(2004,402,188,74)],rim,roll=.066*u)
        badge('前灯 · 熏黑腔',1,x,828,[(1997,391,180,73),(2008,384,175,72)],ink,roll=.066*u)
        badge('弧眉 · 日行灯带',1,x,874,[(2002,320,28,13),(2013,315,25,11)],main,roll=.066*u)
        if fine:
            turn('透镜 · 聚光碗','z',(u*555,797,0),[(2003,48),(2013,52),(2016,44),(2016,16),(2007,12)],rim,18)
            turn('透镜 · 夜航灯','z',(u*555,797,0),[(2011,33),(2018,36),(2021,25)],main,18)
            for l in range(4):
                badge('指示 · 琥珀光导',1,u*(674+l*27),801+l*2,[(2004,19,34,6),(2016,17,30,6)],orange,1)
            badge('前灯 · 透明外灯罩',1,x,828,[(2003,394,184,72),(2016,391,178,72),(2024,348,147,63)],clear,4,roll=.066*u)
        else:
            badge('透镜 · 夜航灯',1,u*555,798,[(2003,79,76,36),(2019,75,72,35)],main,2)
            badge('指示 · 琥珀光导',1,u*710,804,[(2004,110,34,8),(2014,101,30,7)],orange,1)
        x=690*u
        badge('尾灯 · 银边',-1,x,850,[(1946,330,228,59),(1984,326,224,61),(1994,311,211,58)],rim,roll=.060*u)
        badge('尾灯 · 黑镍凹座',-1,x,850,[(1988,302,202,54),(1998,287,191,49)],seal,roll=.060*u)
        badge('尾灯 · 红玉',-1,x,869,[(1993,263,124,46),(2002,246,115,38)],ruby,roll=.024*u)
        badge('尾灯 · 日行带',-1,x,900,[(1999,207,28,13),(2007,204,25,12)],red,roll=.022*u)
        for j in range(3 if fine else 1):
            w=53 if fine else 177
            badge('尾灯 · 制动导光柱',-1,x+u*((j-1)*62 if fine else 0),859,[(1998,w,38,9),(2005,w-5,35,9)],red,detail(2,1))
        badge('尾灯 · 转向窗',-1,x,790,[(1991,171,32,14),(2005,167,27,13)],orange)
        if fine:badge('尾灯 · 茶晶罩',-1,x,850,[(1990,304,202,55),(2003,289,191,47),(2008,260,159,40)],clear,roll=.060*u)
    badge('前徽 · 海浪徽章',1,0,853,[(1986,221,156,69),(1998,196,146,63)],ink)
    badge('前徽 · 内芯',1,0,853,[(1997,172,122,57),(2004,167,116,53)],brass)
    for v in [-1,1]:
        tube('榕叶车标',[(v*x,844+y,2008) for x,y in [(0,-28),(8,3),(36,22),(55,26),(49,4),(31,-11),(1,-20)]],8,white,detail(8,4))
    badge('前饰 · 进气格',1,0,690,[(1981,737,112,43),(1995,719,103,39),(2001,701,81,32)],ink)
    if fine:
        for j in range(-8,9):
            panel('前饰 · 折叠鳍片',j*37,691,2004,10,66-abs(j),14,rim)
    else:panel('前饰 · 亮格',0,692,2004,617,18,8,rim)
    badge('尾门 · 长圆通风槽',-1,0,810,[(1974,827,210,61),(1996,801,196,58)],shade)
    badge('尾门 · 黑胆',-1,0,812,[(1989,768,184,51),(2001,759,175,48)],seal)
    for j in range(-2,3,detail(1,2)):
        panel('尾门 · 鳍片',0,812+j*30,-2007,708-abs(j)*11,detail(12,16),25,rim,0,.29)
    badge('尾门 · 行驶号牌',-1,0,633,[(1972,430,131,24),(1992,421,122,21),(1996,408,114,16)],bright)
    badge('尾门 · T3编号',-1,0,633,[(1994,392,101,10),(2001,392,101,10)],permit)
    badge('尾门 · 双莓岛',-1,0,963,[(1975,638,62,16),(1990,609,59,15)],word)
def upper():
    # Rolled roof. The seam rolls inward to a separate, vented edge strip.
    loft('顶篷 · 阴角',[(2261,1820,3784,243,0,0),(2278,1918,3896,260,0,0),(2309,1970,3978,265,0,0)],ink,detail(6,2))
    loft('顶篷 · 环抱滴水沿',[(2294,1942,3950,250,0,0),(2314,1998,4001,263,0,0),(2345,2004,4011,260,0,0),(2364,1970,3960,251,0,0)],sea,detail(6,2))
    loft('顶篷 · 抛光嵌带',[(2334,1995,4006,258,0,0),(2342,2013,4021,260,0,0),(2352,2010,4016,255,0,0)],bright,detail(5,2))
    rows=[(2346,1998,4008,260,0,0),(2370,2020,4047,274,0,0),(2413,2016,4048,278,0,0),
          (2457,1968,3999,299,0,0),(2487,1848,3890,312,0,0),(2504,1635,3568,344,0,0)]
    loft('顶篷 · 贝壳白曲面',rows if fine else rows[::2]+[rows[-1]],white,detail(7,3))
    loft('气候顶盖',[(2502,1438,3162,145,0,0),(2514,1408,3135,133,0,0)],ink,detail(3,1))
    if fine:
        for j in range(-7,8):
            panel('上盖 · 隔片',0,2515,j*195,1330,5,7,steel)
        for j in range(-5,6):panel('顶棚 · 白梣板',j*113,2254,0,106,14,3339,beige)
        for j in [-1,1]:
            panel('顶棚 · 嵌灯座',j*692,2255,0,84,23,3340,steel)
            panel('顶棚 · 夜光带',j*692,2241,0,49,9,3290,bar)
    if not fine:
        for j in [-1,1]:panel('顶棚 · 夜光带',j*692,2255,0,49,13,3290,bar)
    for u in [-1,1]:
        for k in [-1,1]:
            x=u*848
            # The glass edges are captured by the oval extrusion and gasket.
            steps=[(987,888,1831,90,96),(1090,871,1812,108,116),(1164,861,1790,94,103),(1917,843,1741,88,98),(2168,839,1719,112,122),(2296,838,1705,145,137)]
            if not fine:steps=[steps[1],steps[3],steps[-1]]
            loft('窗柱 · 端框',[(y,w,d,round(min(w,d)*.37),a*u,b*k) for y,a,b,w,d in steps],sea,detail(3,1))
            tube('风窗 · 黑色压边',[(u*824,1102,k*1803),(u*812,1980,k*1733)],21,ink,detail(8,5))
            if fine:
                tube('立柱 · 磨光沿',[(u*911,1133,k*1804),(u*885,1921,k*1740),(u*896,2162,k*1725)],9,rim,7)
                tube('立柱 · 侧框',[(u*865,1103,k*1748),(u*845,2214,k*1666)],16,ink,7)
        tube('外后视镜 · 鹅颈臂',[(u*854,1633,1763),(u*899,1647,1748),(u*958,1667,1692)],18,steel,detail(9,5))
        badge('后视镜 · 壳',1,u*948,1711,[(1636,134,224,39),(1679,143,236,49),(1712,116,210,48)],sea,n=detail(3,1))
        badge('后视镜 · 铝边',1,u*948,1711,[(1629,132,224,43),(1639,134,227,44)],rim,detail(3,1))
        badge('后视镜 · 镜',1,u*948,1711,[(1626,109,199,33),(1630,116,201,37)],bright,detail(3,1))
    for k in [-1,1]:
        badge('眉额 · 线路框',k,0,2132,[(1659,1600,321,108),(1732,1745,365,109),(1811,1674,346,87),(1821,1590,318,78)],ink)
        badge('眉额 · 钛压条',k,0,2131,[(1813,1539,277,59),(1826,1516,264,57)],rim)
        badge('眉额 · 双语线路牌',k,0,2131,[(1824,1498,250,55),(1831,1487,245,49)],destination)
        if fine:
            badge('眉额 · 舱内线网框',k,0,2131,[(1647,1500,250,41),(1668,1511,266,52)],rim)
            badge('眉额 · 站点导览',k,0,2131,[(1642,1471,221,36),(1651,1478,228,39)],routecard)
        # Open sided cabin, laminated front and rear windscreens.
        n=detail(12,4)
        verts=[]
        for y in (1104,1978):
            for i in range(n+1):
                x=(i/n-.5)*1661
                verts.append((x,y,k*(1805-(y-1122)*.074-8*(x/823)**2)))
        part('夹层 · 曲面风窗',verts,[(i,i+1,i+n+2,i+n+1) for i in range(n)],lens,True)
    badge('尾窗 · 高位制动底座',-1,0,1927,[(1722,819,79,27),(1756,812,74,25),(1761,787,65,24)],ink)
    panel('尾窗 · 制动灯带',0,1927,-1762,777,34,6,ruby)
    # Driver's console reproduces the original rim and pedal installation.
    loft('驾驶台 · 皮革上盖',[(951,589,166,50,397,1683),(1046,696,221,62,397,1684),(1143,676,215,55,397,1689)],ink)
    if fine:
        for u in [-1,1]:
            panel('顶篷 · 扩音板',u*430,2241,-1492,226,25,302,ink,12)
            for j in range(6):panel('顶篷 · 槽',u*430,2229,-1601+j*43,148,6,8,rim)
def cabin():
    for row,z in enumerate([-1098,40,1051]):
        loft('座箱 · 抗扭基座',[(595,1301,365,64,0,z),(704,1442,408,83,0,z),(785,1483,431,75,0,z),(846,1512,457,78,0,z)],shade,detail(3,1))
        loft('坐垫 · 海沫',[(805,1488,467,77,0,z),(832,1588,505,93,0,z),(864,1631,528,91,0,z),(909,1618,516,90,0,z),(933,1576,484,82,0,z),(943,1463,416,77,0,z)] if fine else [(810,1488,465,63,0,z),(871,1631,528,91,0,z),(943,1536,465,71,0,z)],fabric,detail(4,1))
        def lean(x,y,w):return (x,1141+(y-1141)*cos(.139)+(w-z+233)*sin(.139),z-233-(y-1141)*sin(.139)+(w-z+233)*cos(.139))
        loft('靠背 · 珠白',[(927,1490,94,38,0,z-233),(971,1566,126,43,0,z-233),(1287,1594,128,49,0,z-233),(1348,1540,96,43,0,z-233),(1356,1488,68,31,0,z-233)] if fine else [(929,1555,123,41,0,z-233),(1290,1592,128,49,0,z-233),(1354,1488,82,34,0,z-233)],plain,detail(3,1),move=lean)
        if fine:
            loft('坐垫 · 滚边',[(849,1619,525,94,0,z),(857,1642,536,94,0,z),(868,1633,533,92,0,z)],seam,3)
        loft('靠背 · 背板',[(962,1544,64,29,0,z-272),(1266,1554,65,28,0,z-272),(1316,1501,49,20,0,z-272)],sea,detail(3,1),move=lean)
        if fine:
            for j in [-1,1]:
                panel('椅背 · 双明线',j*713,1140,z-170,6,293,7,seam,0,-.139)
                panel('靠背 · 压板',j*441,1128,z-303,362,31,18,rim,0,-.139)
        for u in [-1,1]:
            # Rear post on the fender foot, other two on the threshold.
            post=z-353
            base=678 if row==0 else 596
            sleeve=707 if row==0 else 622
            tube('立杆 · 扶手',[(u*836,base,post),(u*826,2294,post+22)],30,rim,detail(11,6))
            tube('侧臂 · 长圆返弯',[(u*828,1292,post),(u*811,1331,post+13),(u*810,1343,post+47),
                  (u*810,1343,z+93),(u*807,1333,z+126),(u*802,1305,z+141),(u*782,938,z+141),(u*748,893,z+141)],21,sea,detail(9,5))
            if fine:
                tube('侧臂 · 握段',[(u*810,1343,post+104),(u*810,1343,z+57)],24,sable,10)
                tube('侧臂 · 铜圈',[(u*810,1343,z+37),(u*810,1343,z+57)],25,brass,10)
                tube('立杆 · 门框封套',[(u*836,sleeve-32,post),(u*836,sleeve+32,post)],44,steel,9)
                tube('立杆 · 顶梁座',[(u*826,2225,post+22),(u*826,2278,post+22)],48,shade,10)
                tube('立杆 · 扶手挂座',[(u*832,1373,post+10),(u*832,1418,post+10)],39,steel,9)
        tube('横拉杆', [(-832,1390,z-342),(832,1390,z-342)],20,rim,detail(10,6))
        if fine:
            for x in [-492,492]:tube('横拉杆 · 靠背支撑',[(x,1390,z-342),(x,1296,z-306)],14,steel,8)
    panel('驾驶席 · 肩托',397,1348,802,511,307,127,sea,50,-.139)
def wheel():
    global family
    family='wheel';start=len(objects)
    n=detail(32,16)
    # One reusable wheel template about local +X. Tyre does not exceed
    # 318 mm rolling radius or the 111 mm lateral construction allowance.
    turn('轮胎 · 子午线胎肩','x',(0,0,0),[(-108,179),(-109,267),(-102,299),(-86,316),(-74,318),
      (74,318),(86,316),(102,299),(109,267),(108,220),(98,189),(93,179)] if fine else [(-108,193),(-108,283),(-89,318),(89,318),(108,284),(108,193)],tyre,n,True)
    if fine:
        turn('轮胎 · 外侧字环','x',(0,0,0),[(103,236),(110,240),(111,249),(110,255),(103,255)],sidewall,n,True)

    for o in objects[start:]:o['package']='tread'
    turn('轮圈 · 深钢','x',(0,0,0),[(-93,183),(53,188),(86,195),(93,178),(69,156)],steel,n)
    turn('轮圈 · 车削阳极环','x',(0,0,0),[(73,167),(102,180),(111,189),(116,193),(117,205),(112,211),(101,204),(84,196)] if fine else [(94,170),(112,179),(118,209),(97,205)],bright,detail(24,12),True)
    turn('轮毂 · 轴盖','x',(0,0,0),[(57,69),(111,76),(124,69),(131,56)] if fine else [(61,83),(129,78)],rim,detail(20,10))
    turn('轮毂 · 海青徽','x',(0,0,0),[(125,45),(136,41)],sea,detail(16,8))
    if fine:turn('轮毂 · 铜芯','x',(0,0,0),[(135,22),(137,21)],brass,12)
    for j in range(6):
        a=j*tau/6
        def at(x,y,z):return x,cos(a)*y-sin(a)*z,sin(a)*y+cos(a)*z
        loops=[[(at(x,y,z)) for x,z in section] for y,section in [
          (51,[(67,-32),(115,-29),(115,28),(67,31)]),
          (142,[(60,-16),(102,-13),(102,34),(60,37)]),
          (184,[(76,-9),(106,-6),(106,44),(76,47)])]]
        join('轮毂 · 弯叶辐条',loops,rim,smooth=False)
        if fine:turn('轮毂 · 轮栓','x',at(0,87,4),[(100,11),(119,10)],ink,6)
    axle_instances(start)
def axle_instances(start):
    # The Blender preview shows all four linked wheels. Runtime export takes
    # one source wheel and instances it about the four original sockets.
    axle=bpy.data.objects.new('母轮 · 轴心',None);doc.objects.link(axle);axle.parent=datum
    axle.location=point((881,318,1299));axle.empty_display_size=.091;axle['wheelOrigin']=True
    for ob in objects[start:]:ob.parent=axle
    for s,t in [(-1,1),(1,-1),(-1,-1)]:
        g=bpy.data.objects.new('从轮 · 轴心',None);doc.objects.link(g);g.parent=datum;g.empty_display_size=.091
        g.location=point((881*s,318,1299*t));g.rotation_euler.z=pi if s<0 else 0
        for ob in objects[start:]:
            q=ob.copy();q.parent=g;q['package']='instance';doc.objects.link(q)
def distant():
    # The small silhouette retains separate skirting, roof, crown, glass,
    # three fixed seats and true wheel openings. It has no opaque window box.
    global family
    def loop(name,y,w,d,r,h,mat,x=0,z=0):
        loft(name,[(y,w,d,r,x,z),(y+h,w,d,r,x,z)],mat,1)
    def light(name,k,x,y,z,w,h,mat):
        panel(name,x,y,k*z,w,h,14,mat)
    loop('远 · 底部龙骨',221,1287,3760,168,348,coal)
    panel('远 · 门槛',0,418,0,1898,314,1870,sea)
    panel('远 · 地板',0,583,0,1851,27,1880,beige)
    for s in [-1,1]:
        panel('远 · 踏步',949*s,301,0,96,44,1780,rim)
        panel('远 · 水线',944*s,532,0,25,43,1860,white)
        for k in [-1,1]:
            arcs=[]
            for j in range(7):
                a=j*pi/6
                arcs.append([(s*x,318+r*sin(a),1299*k+r*cos(a)) for x,r in [(666,353),(962,353),(962,398),(661,398)]])
            join('远 · 轮眉',arcs,sea,angle=54)
    for k in [-1,1]:
        def end(name,row,mat):
            loft(name,[(y,w,z-1650,124,0,k*(1650+z)*.5) for y,w,z in row],mat,1)
        end('远 · 保险杠',[(232,1718,1930),(308,1855,1983),(532,1850,1968)],ink)
        end('远 · 白釉嵌条',[(485,1864,1986),(577,1868,1985)],white)
        end('远 · 弧形端围',[(553,1859,1972),(887,1889,1992),(1059,1771,1923)],sea)
        end('远 · 压沿',[(1030,1793,1943),(1101,1725,1907)],white)
        light('远 · 风口',k,0,421,1988,1011,127,seal)
        light('远 · 格栅',k,0,771,1996,763,153,ink)
        for j in [-1,1]:
            light('远 · 格线',k,0,771+j*27,2007,710,15,rim)
            light('远 · 头灯框',k,j*678,846,1997,321,162,ink)
            light('远 · 大灯',k,j*681,866,2008,242,69,main if k==1 else red)
            light('远 · 指示灯',k,j*691,800,2007,146,31,orange)
            light('远 · 低位',k,j*700,435,1982,180,42,main if k==1 else red)
            tube('远 · 玻璃框',[(j*862,1039,k*1807),(j*838,2300,k*1710)],55,sea,5)
        verts=[(x,y,k*z) for y,z in [(1101,1802),(1980,1735)] for x in [-833,833]]
        part('远 · 风窗',verts,[(0,1,3,2)],lens)
        badge('远 · 枠',k,0,2132,[(1664,1718,356,91),(1821,1634,322,92)],ink,1)
        light('远 · 双语车标',k,0,2131,1828,1487,245,destination)
    loop('远 · 顶棚下刃',2261,1958,3969,201,83,sea)
    loft('远 · 贝壳白曲面',[(2336,2016,4047,260,0,0),(2428,2020,4048,270,0,0),(2504,1818,3692,275,0,0)],white,2)
    for j in [-1,1]:panel('远 · 夜光带',j*692,2255,0,49,13,3290,bar)
    for i,z in enumerate([-1098,40,1051]):
        panel('远 · 座箱',0,708,z,1401,225,415,shade)
        loop('远 · 坐垫',807,1612,518,82,136,fabric,z=z)
        panel('远 · 靠背',0,1144,z-229,1584,434,129,plain,0,-.139)
        panel('远 · 椅背',0,1134,z-284,1520,357,48,sea,0,-.139)
        foot=667 if i==0 else 596
        for j in [-1,1]:
            panel('远 · 中柱',830*j,(2306+foot)*.5,z-342,56,2306-foot,56,rim)
    family='wheel';start=len(objects)
    turn('远 · 胎肩','x',(0,0,0),[(-104,292),(-89,318),(97,318),(106,278)],tyre,12)
    for ob in objects[start:]:ob['package']='tread'
    turn('远 · 轮毂','x',(0,0,0),[(94,188),(115,198)],rim,12)
    turn('远 · 中心盖','x',(0,0,0),[(109,91),(128,79)],ink,8)
    for j in range(3):
        c=cos(j*tau/3);s=sin(j*tau/3)
        section=[(60,-15),(171,-13),(171,13),(60,15)]
        join('远 · 辐条',[[(x,a*c-b*s,a*s+b*c) for a,b in section] for x in [113,122]],steel,smooth=False)
    axle_instances(start)

for near in [True,False]:
    station(near)
    lower();faces();upper();cabin();wheel()
    print(doc.name,len(objects),'authoring meshes')
station(False)
doc.name='榕岸 T3 · 轮廓';doc['tier']='horizon';datum.location=(8.90,0,0)
distant()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.color_type='MATERIAL'
        view=area.spaces.active.region_3d;view.view_distance=13.6;view.view_location=(4.45,0,1.2)
        view.view_rotation=Vector((.36,-1,-.32)).to_track_quat('-Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'榕岸电车 · T3.blend'),compress=True)
