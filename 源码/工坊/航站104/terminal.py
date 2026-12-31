"""Cloud shell, 1 BU = 1 m. Reuse the bus workshop's loft and UV tools.
Run in a clean directory with the Blender 4.5 Python interpreter.
"""
import os,sys,json,math,importlib.util
from pathlib import Path
from math import pi,sin,cos
import bpy
kit=Path(os.environ.get('STATION_KIT',Path(__file__).resolve().parents[1]/'总站104'/'buscraft.py'))
spec=importlib.util.spec_from_file_location('station_parts',kit)
b=importlib.util.module_from_spec(spec);spec.loader.exec_module(b)
shell,rr,panel,sweep,start,finish,solid=b.shell,b.rr,b.panel,b.sweep,b.start,b.finish,b.solid
b.palette.update(pearl=0xd8e6e4,fog=0xabc2c1,navy=0x153452,trim=0x426777,linen=0xe6d4b8,
                 suede=0x366784,gold=0xc79d5f,port=0x74dbda,leather=0x315464,terracotta=0xc66a4c)
S=(-1,1)
def knee(x,z,y):
 shell((x,0,z),[(y,.085,.36,.031),(y+.025,.088,.364,.031),(y+.057,.051,.251,.023)],'ink','y',2)
 sweep([(x,y+.043,z),(x,y+.244,z+.037),(x,y+.349,z+.058)],[.022,.028,.033],'edge',7)
def lounge():
 start('flight')
 # Continuous bent seat shell and the split padded back with head bolster.
 path=[(.388,.389,.036,.319),(.363,.431,.042,.339),(.309,.448,.049,.343),(.139,.439,.051,.343),(-.157,.415,.058,.344),(-.248,.442,.06,.345),(-.292,.507,.057,.343),(-.314,.653,.046,.341),(-.351,.902,.046,.332),(-.39,1.038,.039,.298),(-.396,1.066,.028,.281)]
 def pan(seq,y,c):
  rows=[]
  for i,(z,h,d,w) in enumerate(seq):
   p=seq[max(i-1,0)];q=seq[min(i+1,len(seq)-1)];a=math.atan2(q[1]-p[1],p[0]-q[0])
   row=[]
   for u,t in rr(2*w,d,d*.431,2):
    v=t+y+.035*(u/w)**4
    row.append((u,h+v*cos(a),z+v*sin(a)))
   rows.append(row)
  solid(rows,c)
 pan(path,0,'trim');pan(path[1:6],.044,'suede');pan(path[6:-1],.043,'suede')
 shell((0,.952,-.307),[(-.025,.605,.166,.046),(.027,.62,.149,.047),(.043,.588,.126,.041)],'pad','z')
 for j in S:
  x=.353*j
  knee(x,-.07,0)
  sweep([(x,.316,-.021),(x,.453,.017),(x,.601,.127),(x,.657,.182)],[.031,.023,.017,.017],'edge')
  sweep([(x,.637,-.302),(x,.672,-.229),(x,.68,.136),(x,.665,.243)],[.016,.022,.023,.017],'navy')
  sweep([(x,.668,-.24),(x,.687,-.201),(x,.696,.139),(x,.684,.22)],.014,'wood')
  sweep([(x*.95,.392,.261),(x*.95,.362,-.022),(x*.95,.41,-.269)],.023,'edge')
 sweep([(-.377,.344,-.016),(.377,.344,-.016)],.042,'deep')
 # Keep the core pad camber and backrest intact. Fit the pedestal below
 # the arm braces; return the waterfall edge behind the seated calf.
 def fitted(vertex):
  x,depth,height=vertex
  lower=min(1.,max(0.,(height-.05)/.232))
  front=min(1.,max(0.,(-depth-.116)/.272))
  return x,depth+.057*front*front*(3.-2.*front),height-.121*lower
 b.verts[:]=[fitted(vertex) for vertex in b.verts]
 finish()
def cart():
 start('trolley')
 # Nose roller and two rear hubs on a continuous folded sill.
 for j,k in [(-1,-1),(1,-1),(0,1)]:
  x=j*.247;z=k*.321
  sweep([(x-.03,.077,z),(x+.03,.077,z)],.077,'rubber',12)
  sweep([(x-.034,.077,z),(x+.034,.077,z)],.038,'edge',10)
  for s in S:sweep([(x+.036*s,.077,z),(x+.036*s,.181,z-.027)],.013,'deep',6)
  sweep([(x,.161,z-.027),(x,.223,z-.028)],.041,'edge',8)
 shell((0,0,0),[(.183,.609,.863,.06),(.206,.643,.926,.074),(.229,.623,.909,.063)],'edge','y',3)
 for i in range(6):sweep([(-.25,.23,.332-i*.121),(.25,.23,.332-i*.121)],.018,'deep',6)
 for j in S:
  x=j*.283
  sweep([(x,.226,-.359),(x,.673,-.383),(x,.945,-.465),(x,1.016,-.492),(x*.877,1.048,-.5)],.021,'edge')
  sweep([(x,.224,.067),(x,.433,-.244),(x,.636,-.382)],.014,'trim')
  sweep([(x,.231,.386),(x,.32,.435),(x*.821,.341,.435)],.017,'edge')
  sweep([(x,.556,-.347),(x,.731,-.046),(x,.794,-.018),(x,.896,-.018),(x,.902,-.431)],.012,'edge')
 sweep([(-.268,1.048,-.5),(.268,1.048,-.5)],.032,'navy',9)
 sweep([(-.232,.996,-.458),(.232,.996,-.458)],.013,'deep',6)
 sweep([(-.262,.341,.435),(.262,.341,.435)],.017,'edge',7)
 for j in range(4):
  sweep([(-.29,.727+.056*j,-.023),(.29,.727+.056*j,-.023)],.009,'edge',5)
  sweep([(-.29,.738,-.091-.08*j),(.29,.738,-.091-.08*j)],.009,'edge',5)
 for i in range(6):
  x=-.242+i*.097
  sweep([(x,.735,-.397),(x,.735,-.023),(x,.906,-.023)],.007,'edge',5)
 panel((0,.449,-.383),.524,.302,.041,'navy',.035)
 for j in S:sweep([(0,.359,-.406),(.117*j,.509,-.406)],.013,'signal',5)
 finish()
def kiosk():
 start('kiosk')
 shell((0,0,0),[(0,.709,.697,.124),(.033,.713,.699,.116),(.066,.667,.652,.123)],'deep')
 shell((0,0,-.063),[(.065,.592,.512,.094),(.172,.581,.5,.092),(.673,.462,.422,.081),(.804,.556,.477,.098)],'pearl')
 shell((0,0,0),[(.782,.663,.59,.11),(.906,.676,.62,.104),(.939,.666,.609,.097)],'trim')
 shell((0,0,0),[(.937,.668,.612,.095),(.95,.664,.611,.097)],'port')
 shell((0,0,0),[(.947,.663,.609,.096),(1.018,.625,.588,.084)],'navy')
 shell((0,0,.112),[(1.016,.229,.216,.034),(1.027,.224,.209,.036)],'glass2')
 shell((0,0,.112),[(1.027,.19,.177,.026),(1.031,.183,.169,.025)],'window')
 panel((0,.864,.31),.431,.068,.025,'ink')
 panel((0,.85,.337),.369,.023,.074,'edge')
 for j in S:
  x=.216*j
  sweep([(x,.974,-.178),(x,1.156,-.209),(x,1.327,-.218)],.033,'edge')
  for i in range(7):sweep([(j*.245,.491+i*.024,-.147),(j*.245,.491+i*.024,.053)],.006,'deep',4)
 panel((0,1.416,-.162),.843,.591,.132,'navy',.059,4)
 panel((0,1.416,-.092),.793,.54,.015,'ink',.039,3)
 panel((0,1.416,-.081),.759,.493,.015,'glass',.029)
 panel((0,1.708,-.157),.142,.065,.078,'trim',.023)
 sweep([(0,1.717,-.134),(0,1.717,-.11)],.016,'window',12)
 finish()
def arch():
 start('arch')
 # Portal with a continuous, chamfered outer sleeve. Open centre.
 for j in S:
  x=j*1.075
  shell((x,0,0),[(0,.247,.914,.059),(.092,.247,.914,.067),(.162,.19,.795,.046)],'deep')
  shell((x,0,0),[(.114,.19,.804,.049),(1.782,.172,.798,.049),(2.423,.18,.796,.041),(2.558,.186,.785,.043)],'pearl')
  panel((x,1.371,.399),.126,2.271,.022,'trim',.024)
  for k in range(12):panel((x,.388+.179*k,.412),.046,.132,.012,'port',.014,2)
  for k in range(6):panel((x,.386+.329*k,-.397),.065,.186,.015,'trim',.019)
  sweep([(x,.521,-.366),(x,2.461,-.366)],.014,'gold')
  for t in [.58,1.245,1.91]:sweep([(x-.092*j,t,.23),(x-.104*j,t,.23)],.026,'navy',8)
 shell((0,0,0),[(2.42,2.305,.78,.059),(2.492,2.35,.815,.063),(2.619,2.35,.819,.07),(2.654,2.292,.767,.057)],'navy')
 panel((0,2.539,.403),.765,.183,.027,'ink',.04)
 panel((0,2.539,.419),.587,.042,.019,'port',.017)
 finish()
def scanner():
 start('scanner')
 for j in S:
  x=.558*j
  for z in [-1.238,1.238]:
   sweep([(x,0,z),(x,.051,z)],.063,'rubber',10)
   sweep([(x,.044,z),(x,.672,z)],.033,'edge')
   sweep([(x,.452,z),(x,.653,z*.683)],.021,'trim',6)
  panel((x,.728,0),.096,.152,3.253,'trim',.027)
 shell((0,0,0),[(.176,1.241,1.377,.073),(.288,1.384,1.433,.098),(.671,1.386,1.431,.098)],'navy')
 for j in S:
  x=j*.621
  shell((x,0,0),[(.658,.229,1.482,.056),(1.469,.231,1.482,.058),(1.711,.273,1.483,.056)],'pearl')
  for side in S:
   for i in range(4):panel((x,1.163+i*.086,.747*side),.134,.05,.024,'gold',.011,1)
  sweep([(x,.722,-1.6),(x,.722,1.6)],.031,'edge')
 shell((0,0,0),[(1.672,1.526,1.488,.072),(1.821,1.551,1.464,.087),(1.96,1.411,1.406,.113)],'pearl')
 for s in S:
  for j in range(12):
   panel(((j-5.5)*.082,1.243,.663*s),.078,.907-.011*(j%3),.031,'rubber',.015,1)
  panel((0,1.792,.74*s),1.064,.134,.02,'navy',.022)
  for j in range(8):
   z=(.762+j*.111)*s
   sweep([(-.519,.753,z),(.519,.753,z)],.049,'edge',8)
  panel((.569,1.96,.519*s),.122,.117,.127,'port',.018)
 finish()
def build():
 if bpy.data.filepath:raise RuntimeError('Build in a clean scene')
 bpy.ops.wm.read_factory_settings(use_empty=True)
 for key,col in b.palette.items():
  m=bpy.data.materials.new(key);m.diffuse_color=tuple((v/255)**2.2 for v in b.rgb(col))+(1,)
  m.roughness=.55
 for f in [lounge,cart,kiosk,arch,scanner]:f()
 for obj in bpy.context.scene.objects:
  for v in obj.data.uv_layers.active.data:v.uv=tuple(.5+(t-.5)*.75 for t in v.uv)
def export(out):
 # Reuse the shared byte format. Never write over busCraft104.js.
 import tempfile
 with tempfile.TemporaryDirectory(dir=out) as tmp:
  tmp=Path(tmp);b.export(tmp)
  s=(tmp/'busCraft104.js').read_text().replace('BusCraft104','AirCraft104').replace('buscraft.py','terminal.py')
  (out/'airCraft104.js').write_text(s)
  (out/'mesh-report.json').write_text((tmp/'mesh-report.json').read_text())
if __name__=='__main__':
 if '--export-open' not in sys.argv:build()
 if '--blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd()/'terminal.blend'))
 export(Path.cwd())
