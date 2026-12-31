"""Twin Berry aircraft service exhibits. Metres. Blender Python 4.5.
Uses the project's local manufacturing primitives, not imported meshes."""
import bpy,math,os,sys,tempfile,importlib.util
from math import cos,sin,pi,tau
from pathlib import Path
spec=importlib.util.spec_from_file_location('kit',os.environ.get('STATION_KIT',Path(__file__).resolve().parents[1]/'总站104'/'buscraft.py'))
k=importlib.util.module_from_spec(spec);spec.loader.exec_module(k)
k.palette.update(titan=0x9daeb0,alloy=0x5b757e,tip=0xe3efec,steel=0x3e555e,tyre=0x2b3239,yellow=0xedaf39,oxide=0xa45f40,seal=0x283f47,sheet=0xb4c5c9,teal=0x178486)
S=(-1,1)
start,end,panel,sweep,shell,solid=k.start,k.finish,k.panel,k.sweep,k.shell,k.solid
def tube(a,b,r,m='edge',n=7):sweep([a,b],r,m,n)
def lathe(p,profile,m,axis='z',n=24):
 # Profile in (distance on axis, radius) closes back on itself.
 x,y,z=p
 def at(t,h,r):
  a,b=r*sin(t),r*cos(t)
  if axis=='x':return (x+h,y+a,z+b)
  if axis=='y':return (x+a,y+h,z+b)
  return (x+a,y+b,z+h)
 seg=list(profile)+[profile[0]];base=len(k.verts)
 for i in range(n):k.verts.extend(k.b(at(tau*i/n,h,r)) for h,r in profile)
 for i in range(n):
  for j in range(len(profile)):
   def v(di,dj):return base+(i+di)%n*len(profile)+(j+dj)%len(profile)
   k.faces.append(tuple(v(a,b) for a,b in [(0,0),(0,1),(1,1),(1,0)]));k.slots.append(m)
def engine():
 start('fan')
 Y=1.634;hub=(0,Y,0)
 # Sectioned nacelle lip, inlet, spinner and swept fan blades.
 lathe(hub,[(.852,1.054),(.921,1.11),(.973,1.173),(.946,1.221),(.887,1.249),(.732,1.244),(.731,1.129)],'tip',n=36)
 lathe(hub,[(.869,1.067),(.365,1.055),(.298,1.138),(.738,1.186)],'steel',n=36)
 lathe(hub,[(.754,1.247),(.681,1.277),(.257,1.264),(.162,1.193),(.218,1.099),(.749,1.151)],'blue',n=36)
 lathe(hub,[(.218,1.197),(-.312,1.116),(-.297,1.012),(.256,1.038)],'titan',n=36)
 tube((0,Y,.173),(0,Y,.205),1.065,'ink',36)
 for j in range(22):
  rows=[]
  for r,a,z,w in [(.234,0,.312,.066),(.511,.164,.383,.088),(.833,.236,.49,.111),(1.051,.193,.518,.134)]:
   t=j*tau/22+a
   rows.append([(r*sin(t)+cos(t)*(s*w),Y+r*cos(t)-sin(t)*(s*w),z+s*(.102-.056*r)+d*.011) for s,d in [(1,1),(-1,1),(-1,-1),(1,-1)]])
  solid(rows,'alloy' if j%2 else 'titan')
  tube(rows[-1][1],rows[-2][1],.007,'tip',5)
 sweep([(0,Y,z) for z in [.26,.571,.72,.824,.871]],[.274,.243,.188,.092,.019],'deep',20)
 sweep([(.072*(1+i/16)*sin(i*.422),Y+.072*(1+i/16)*cos(i*.422),.849-.003*i) for i in range(16)],.013,'shell',5)
 for i,(z,r,h,m) in enumerate([(-.39,1.12,.16,'steel'),(-.5,.882,.157,'titan'),(-.81,.693,.521,'alloy'),(-1.12,.711,.117,'edge'),(-1.284,.59,.23,'steel')]):
  tube((0,Y,z-h/2),(0,Y,z+h/2),r,m,24)
 for j in range(16):
  t=j*tau/16
  tube((.699*sin(t),Y+.699*cos(t),-1.091),(.792*sin(t),Y+.792*cos(t),-.48),.031,'bronze',6)
 for j in S:
  x=j*1.136
  panel((x,.262,-.183),.136,.174,2.153,'yellow',.021)
  for a in S:
   v=-.18+a*.813
   tube((x-.058,.109,v),(x+.058,.109,v),.109,'rubber',12)
   tube((x-.064,.109,v),(x+.064,.109,v),.061,'edge',10)
   tube((x,.304,v),(x*1.086,1.35,.393),.066,'yellow')
  tube((x*1.086,1.348,.41),(x*.926,1.398,.41),.113,'steel')
  tube((x,.301,-.963),(x*.46,1.097,-.96),.061,'yellow')
 for z in [-.991,.636]:panel((0,.27,z),2.31,.153,.136,'yellow',.017)
 end()
def gear():
 start('strut')
 # Two wheels, stepped brake stacks, vented hubs and folded torque link.
 for j in S:
  x=j*.393;p=(x,.517,0)
  lathe(p,[(-.179,.293),(-.192,.366),(-.167,.465),(-.118,.517),(.119,.517),(.17,.474),(.192,.368),(.179,.293)],'tyre','x',28)
  for t in [-.09,0,.09]:
   lathe(p,[(t-.007,.506),(t-.007,.517),(t+.007,.517),(t+.007,.506)],'rubber','x',28)
  lathe(p,[(.166,.228),(.192,.272),(.197,.313),(-.193,.313),(-.196,.238)],'titan','x',20)
  tube((x-.156,.517,0),(x+.156,.517,0),.247,'alloy',20)
  tube((x-.205,.517,0),(x+.205,.517,0),.133,'tip',14)
  for l in range(9):
   y=.517+.19*cos(l*tau/9);z=.19*sin(l*tau/9)
   tube((x+j*.153,y,z),(x+j*.176,y,z),.039,'deep')
  for i in range(3):tube((j*(.102+.036*i),.517,0),(j*(.124+.036*i),.517,0),.203,'oxide',18)
 for lo,hi,r,c in [(.423,.679,.14,'alloy'),(.653,1.44,.103,'edge'),(1.218,1.32,.193,'steel'),(1.319,2.34,.156,'shell'),(2.27,2.414,.192,'teal')]:
  tube((0,lo,0),(0,hi,0),r,c,16)
 tube((-.611,.517,0),(.611,.517,0),.083,'steel',12)
 for j in S:
  x=.087*j
  sweep([(x,.917,.054),(x,.854,.321),(x,1.348,.122)],.043,'titan',7)
  sweep([(x*1.6,2.207,-.02),(x*1.95,1.465,-.043),(x*1.94,.931,-.27),(x*2.27,.673,-.314),(x*2.27,.566,-.152)],.022,'rubber',6)
  tube((0,2.164,.04),(.411*j,2.561,.037),.081,'shell',9)
  tube((.337*j,2.561,.037),(.479*j,2.561,.037),.118,'steel',10)
  for a in S:
   panel((j*.382,.061,a*.548),.394,.122,.216,'yellow',.013)
 for h,z in [(.854,.321),(1.348,.122),(.917,.054)]:tube((-.142,h,z),(.142,h,z),.055,'steel',10)
 end()
def pod():
 start('freight')
 # Cutaway lower corner follows the hold contour. Edge extrusions,
 # positive locking bar, riveted frame, door bladder and restraint net.
 profile=[(-.802,.062),(.721,.062),(1.142,.541),(1.142,1.602),(-.802,1.602)]
 solid([[(x,y,z) for x,y in profile] for z in [-.753,.753]],'sheet')
 panel((-.043,.043,0),1.632,.086,1.58,'steel',.023)
 for f in S:
  z=f*.767
  for i,(x,y) in enumerate(profile):
   X,Y=profile[i-1];tube((x,y,z),(X,Y,z),.036,'tip',6)
   tube((x,y,z),(x,y,-z),.03,'alloy',5) if f>0 else None
  if f<0:
   for x in [-.631,-.026,.544,.946]:panel((x,.996,z),.061,1.123,.049,'edge')
   continue
  panel((-.033,.861,z),1.378,1.28,.037,'blue',.044)
  for t in S:
   x=-.033+t*.655;panel((x,.864,z+.037),.051,1.336,.059,'alloy')
   for i in range(8):tube((x,.263+i*.169,.803),(x,.263+i*.169,.845),.014,'tip',5)
   panel((-.033,.86+t*.633,.803),1.361,.068,.039,'steel')
   for i in range(6):
    a=max(-.602,-.602+i*.432-1.211);b=min(.602,-.602+i*.432)
    if a<b:tube((a-.033,.266+(-.602+i*.432-a)*.978,.813),(b-.033,.266+(-.602+i*.432-b)*.978,.813),.012,'stitch',5) if t>0 else tube((-a-.033,.266+(-.602+i*.432-a)*.978,.827),(-b-.033,.266+(-.602+i*.432-b)*.978,.827),.012,'stitch',5)
  tube((-.031,.139,.844),(-.031,1.552,.844),.026,'yellow',7)
  panel((.072,.694,.853),.214,.049,.048,'tip')
  panel((.881,1.177,.773),.336,.249,.032,'tip')
  for j in range(9):panel((.766+j*.026,1.176,.791),.007+.003*(j%3),.136,.008,'ink',.001,1)
 end()
if '--export-open' not in sys.argv:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 for key,v in k.palette.items():
  m=bpy.data.materials.new(key);m.diffuse_color=tuple((a/255)**2.2 for a in k.rgb(v))+(1,);m.roughness=.56
 for construct in [engine,gear,pod]:construct()
 for obj in bpy.context.scene.objects:
  for uv in obj.data.uv_layers.active.data:uv.uv=tuple(.5+(t-.5)*.67 for t in uv.uv)
if '--blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd()/'bay.blend'))
with tempfile.TemporaryDirectory(dir=Path.cwd()) as tmp:
 p=Path(tmp);k.export(p)
 Path('bayKit1042.js').write_text((p/'busCraft104.js').read_text().replace('BusCraft104','BayKit1042').replace('buscraft.py','bay.py'))
 Path('mesh-report.json').write_text((p/'mesh-report.json').read_text())
