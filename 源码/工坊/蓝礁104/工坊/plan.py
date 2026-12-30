"""Write a scale plan and schematic elevation with only Python's standard library."""
from pathlib import Path
from math import cos,pi
from json import loads
P=Path(__file__).resolve().parents[1]
info=loads((P/'楼层与设施.json').read_text())
out=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1540 1000" width="1540" height="1000">
<rect width="1540" height="1000" fill="#f8f5ec"/>
<style>text{font-family:"PingFang SC","Heiti SC","Microsoft Yahei",sans-serif;fill:#173e45} .big{font-size:39px;font-weight:bold}.body{font-size:21px}.sub{font-size:18px}.mid{font-weight:600;font-size:25px}.light{font-size:18px;fill:#ffffff}</style>''']
def T(x,y,txt,style='body',mid='start'):out.append(f'<text x="{x}" y="{y}" class="{style}" text-anchor="{mid}">{txt}</text>')
def line(x,y,u,v,w=2,c='#3b7880'):out.append(f'<path d="M{x} {y}L{u} {v}" stroke="{c}" fill="none" stroke-width="{w}"/>')
def rect(x,y,w,h,c,stroke='#315769'):out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" stroke="{stroke}" stroke-width="1.5"/>')
def xy(x,z):return 770+(x-2440)*7.65,317+(z-2054)*7.65
def box(x,z,w,h,c):
 u,v=xy(x,z);rect(u-w*3.825,v-h*3.825,w*7.65,h*7.65,c)
def dot(x,y,r,c):out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="#173e45" stroke-width="1.1"/>')
def arrow(x,y,u,v):
 line(x,y,u,v,3);dot(x,y,5,'#285c66')
T(60,69,'蓝礁湾   /   双帆塔与 25 层高廊','big')
T(1476,68,'AZURE    10.4      •      +96.982 m','mid','end')
line(60,94,1480,94)
T(60,137,'01   首层进塔 → 观景电梯 → 艺廊 → 跨港步道','mid')
T(1480,137,'北 ↑     −Z     /     单位 m','sub','end')
for i in range(-9,10):line(770+i*76.5,163,770+i*76.5,462,1,'#cedfdc')
for i in range(-2,3):line(60,317+i*76.5,1480,317+i*76.5,1,'#cedfdc')
box(2440,2054,151.48,8.4,'#dbccb1')
for b in info['places'][:2]:
 l=b['levels'][24];x=l['lobby']['x'];x+=4.63 if b['id']=='azureWest' else -4.63
 box(x,2054,16.834,20.78,'#afcece')
 for label in ('shaft','landing','artPoint','seat'):
  p=l[label];dot(*xy(p['x'],p['z']),7,dict(shaft='#234550',landing='#efb953',artPoint='#ce7249',seat='#fff8e9')[label])
 T(xy(x,2054)[0],207,b['name'],'mid','middle')
for side in [-1,1]:
 X=2440+34.083*side;Z=2054+8.254*side;box(X,Z,22.722,8.112,'#8db6a8' if side==-1 else '#e6a26b')
 box(X,2054+4.198*side,7.47,.6,'#f8f5ec')
 for j in [-2.25,-.75,.75,2.25]:
  dot(*xy(X+j*3.787,2054+10.277*side),6,'#eee5d3')
 for j in [-1,1]:box(X+j*7,2054+5.72*side,5.2,1.1,'#234550')
 pts=[xy(2440+i,2054+side*z) for i,z in [(-7.574,4.198),(-5.65,9.728),(5.65,9.728),(7.574,4.198)]]
 out.append('<polygon points="'+' '.join(f'{x},{y}' for x,y in pts)+'" fill="#65a9bb" stroke="#224351"/>')
 dot(*xy(2440+side*2.624,2054+side*7.806),6,'#f6d88f')
 T(xy(X,Z)[0],196 if side==-1 else 455,'汐影茶寮' if side==-1 else '晚帆餐厅','mid','middle')
 T(770,206 if side==-1 else 447,'海港望台' if side==-1 else '外海望台','body','middle')
for r in info['walks']:
 pts=[xy(p['x'],p['z']) for p in r['path']]
 out.append('<polyline stroke="#006c72" stroke-linecap="round" stroke-width="4" fill="none" stroke-dasharray="7 5" points="'+' '.join(f'{x},{y}' for x,y in pts)+'"/>')
for j,(name,col) in enumerate([('电梯井','#234550'),('候梯 / 观景','#efb953'),('楼层版画','#ce7249'),('窗边座位','#fff8e9')]):
 dot(82+174*j,510,7,col);T(99+174*j,516,name,'sub')
T(1479,514,'连廊主体长 151.48   ·   两侧门洞净宽 4.38   ·   木步道宽 3.674','sub','end')
line(60,544,1480,544)
T(60,589,'02   楼层与受力路径','mid')
T(1480,589,'立面示意   /   横纵比例不同','sub','end')
for j,tower in enumerate(info['places'][:2]):
 x=125 if j==0 else 1415;y=911-tower['levels'][-1]['y']*1.817
 rect(x-65,y,130,911-y,'#acc9c9')
 for f in tower['levels']:
  dy=911-1.817*f['y'];line(x-65,dy,x+65,dy,1,'#416573')
 T(x+81 if j==0 else x-81,y+5,f"{tower['name']}  {len(tower['levels'])}F  /  {tower['levels'][-1]['y']:.3f}",'body','start' if j==0 else 'end')
Y=911-1.817*96.982;line(190,Y,1350,Y,9,'#2f6470')
for j in range(-20,20):
 y=lambda i:Y+4+21.28*cos(i*pi/40)
 line(770+29*j,y(j),770+29*(j+1),y(j+1),4)
 line(770+j*29,y(j),770+(j+1)*29,Y,1.5)
 line(770+j*29,y(j),770+j*29,Y,1.5)
T(770,Y-24,'25F    +96.982    /   两塔同标高','mid','middle')
T(770,826,'天窗肋骨 → 边梁与横梁 → 变高度下弦桁架 → 两侧塔身','body','middle')
T(770,875,'西塔 38 个室内层  +  屋顶花园       ·       东塔 33 个室内层  +  屋顶花园','body','middle')
line(60,911,1480,911,3)
T(60,958,'游戏内坐标与构造示意   /   入口与每层锚点详见《楼层与设施.json》','sub')
(P/'总览.svg').write_text('\n'.join(out+['</svg>']),encoding='utf8')
