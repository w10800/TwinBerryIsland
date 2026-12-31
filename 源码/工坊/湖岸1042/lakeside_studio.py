"""Editable one-metre masters. Build in a blank Blender 4.5 background session.
The local +Z axis faces the customer. The master origin is the supporting
surface. Geometry remains editable, in metres, separate from island placement.
"""
import bpy,importlib.util,sys,math,json,tempfile,os
from pathlib import Path
from math import sin,cos,pi,sqrt,exp
kit=Path(os.environ.get('STATION_KIT',Path(__file__).resolve().parents[1]/'总站104'/'buscraft.py'))
spec=importlib.util.spec_from_file_location('public_furniture',kit)
b=importlib.util.module_from_spec(spec);spec.loader.exec_module(b)
start,pole,solid,rr,box,shell,finish=b.start,b.sweep,b.solid,b.rr,b.panel,b.shell,b.finish
b.palette.update(amber=0xe2993c,cream=0xf4e5c8,malt=0xd29a5a,oiled=0x70402c,reed=0xb17446,cane=0xd7b982,hemp=0xdfceb0,cloth=0x417772,
  darkcloth=0x244f52,pipe=0x8fc0ad,smoke=0x323e3f,green=0x5c8375,patina=0x3a604f,brass=0xc58f49,iron=0x374044,
  clay=0xb5694a,wafer=0xebb45e,glaze=0xfff1d7,rim=0x387872,sea=0x258885,olive=0x597042,basil=0x77a954,berry=0xbf3835,
  plum=0x553559,melon=0xf08851,lemon=0xffcd55,salt=0xfff6de,coffee=0x743d26,sand=0xdac5a0,plaster=0xede5d1)
TAU=pi*2
S=(-1,1)
def arc(n,lo=-pi,hi=pi):return [lo+(hi-lo)*i/n for i in range(n+1)]
def lathe(center,profile,mat,n=20,ripple=0,flutes=12):
 x,y,z=center
 def at(a,h,r):return (x+r*cos(a)*(1+ripple*cos(a*flutes)),y+h,z+r*sin(a)*(1+ripple*cos(a*flutes)))
 solid([[at(i*TAU/n,h,r) for i in range(n)] for h,r in profile],mat)
def torus(center,r,wire,mat,n=24,tilt=0):
 # Tube with a tiny buried scarf at its underside. No duplicate indices.
 x,y,z=center
 pole([(x+r*cos(t),y+tilt*sin(t),z+r*sin(t)) for t in arc(n,-pi*.51,pi*1.493)],wire,mat,6)
def slab(x,y,z,w,d,h,r,colour):
 a=min(h*.19,.009)
 shell((x,y,z),[(-h/2,w-2*a,d-2*a,r-a),(-h/2+a,w,d,r),(h/2-a,w,d,r),(h/2,w-2*a,d-2*a,r-a)],colour,'y',3)
def cord(x,y,z,w,d,r,h,c):
 path=rr(w,d,r,6);pole([(x+u,y,z+v) for u,v in path+[path[0]]],h,c,6)
def petal(x,y,z,a,length,width,height,col):
 def p(f,s):
  t=sin(pi*f);l=f*length;d=width*t*s
  return (x+l*sin(a)+d*cos(a),y+f*height+.012*t-abs(s)*.004,z-l*cos(a)+d*sin(a))
 rows=[]
 for f in [.025,.235,.49,.75,.974]:
  ring=[p(f,s) for s in [-1,0,1]];rows.append(ring+[(u,h-.002,v)for u,h,v in ring[::-1]])
 solid(rows,col)
def chair():
 start('CoveChair')
 # Splayed legs, through dowels and paired pegs at the steam-bent rail.
 for s in S:
  for q in S:
   x=s*.226;z=q*.221
   lathe((x,0,z),[(0,.021),(.011,.022),(.018,.025)],'rubber',10)
   pole([(x,.013,z),(s*.214,.116,q*.209),(s*.197,.32,q*.192),(s*.187,.39,q*.184)],[.022,.019,.024,.032],'oiled',10)
  pole([(s*.196,.27,-.183),(s*.196,.27,.19)],.014,'reed',8)
  pole([(s*.189,.289,-.187),(s*.248,.517,-.189),(s*.263,.72,-.201),(s*.26,.84,-.204)],[.026,.028,.023,.022],'oiled',10)
  pole([(s*.214,.36,.19),(s*.267,.512,.169),(s*.299,.641,.101)],.021,'reed',9)
  pole([(s*.299,.641,.151),(s*.302,.651,-.012),(s*.299,.683,-.112),(s*.275,.79,-.192)],[.025,.031,.024,.022],'oiled',9)
 slab(0,.351,0,.536,.507,.057,.106,'oiled')
 shell((0,0,.012),[(.37,.506,.47,.104),(.385,.542,.501,.124),(.408,.546,.5,.117),(.431,.525,.477,.119),(.435,.433,.39,.095)],'cloth','y',6)
 cord(0,.409,.012,.541,.492,.124,.0042,'pipe')
 # Curvature follows the back in both directions. End rails terminate at the arms.
 rows=[]
 for a in arc(20,-1,1):
  x=.291*a
  y=.763-.043*a*a
  z=-.267+.093*a*a
  rows.append([(x,y+v,z+u-.145*v)for u,v in rr(.065*(1-.145*a*a),.262-.021*a*a,.022,4)])
 solid(rows,'darkcloth')
 for h,c,r in [(1,'oiled',.015),(-1,'reed',.012)]:
  pole([(.291*u,.763-.043*u*u+h*(.127-.01*u*u),-.267+.093*u*u-h*.017) for u in arc(22,-1,1)],r,c,8)
 for i in range(-4,5):
  t=i*.188;z=-.267+.093*t*t;h=.763-.043*t*t
  pole([(.291*t,h-.109,z+.048),(.291*t,h,z+.033),(.291*t,h+.109,z+.019)],.0045,'pipe',6)
 finish()
def dining():
 start('ReedTable')
 for x in [-.44,.44]:
  lathe((x,0,0),[(0,.222),(.018,.237),(.042,.214),(.062,.096),(.128,.062),(.602,.041),(.715,.091),(.725,.113)],'iron',20)
  lathe((x,0,0),[(.078,.085),(.097,.075),(.143,.063)],'brass',18)
  lathe((x,0,0),[(.602,.042),(.634,.055),(.695,.082)],'reed',18)
 pole([(-.44,.224,0),(.44,.224,0)],.021,'brass',10)
 slab(0,.721,0,1.364,.711,.038,.122,'oiled')
 slab(0,.753,0,1.57,.84,.051,.171,'reed')
 cord(0,.755,0,1.567,.839,.17,.006,'brass')
 slab(0,.783,0,1.554,.832,.013,.17,'cream')
 finish()
def sofa():
 start('TideSofa')
 # A fluted banquette with four independent pieces of upholstery and real piping.
 for x in [-.97,.97]:
  for z in [-.228,.211]:
   pole([(x,0,z),(x,.16,z)],.047,'smoke',10)
 slab(0,.173,0,2.326,.668,.147,.145,'oiled')
 slab(0,.277,0,2.36,.705,.113,.122,'reed')
 for x in [-.872,-.291,.291,.872]:
  shell((x,.33,.044),[(0,.534,.537,.084),(.019,.568,.566,.08),(.075,.566,.566,.093),(.091,.523,.544,.081),(.103,.396,.461,.061)],'cloth','y',5)
  cord(x,.387,.044,.568,.566,.092,.0047,'pipe')
 for i in range(-6,7):
  x=i*.172;z=-.291+.067*(i/6)**4
  rows=[]
  for t in arc(7,0,1):
   rows.append([(x+u,.293+.776*t,z+v-.104*t+.027*sin(pi*t)) for u,v in rr(.162,.117+.031*sin(pi*t),.037,3)])
  solid(rows,'darkcloth' if i%2 else 'cloth')
 pole([(i*.171,1.071,-.395+.067*(i/6)**4) for i in range(-6,7)],.019,'brass',8)
 for s in S:
  pole([(s*1.109,.258,-.245),(s*1.117,1.062,-.337)],.044,'reed',9)
  pole([(s*1.126,.631,-.264),(s*1.126,.612,.147),(s*1.126,.58,.236),(s*1.126,.311,.248)],.035,'oiled',9)
 finish()
def cup(x,y,z,c):
 lathe((x,y,z),[(0,.041),(.004,.055),(.012,.063),(.069,.078),(.089,.083),(.097,.081),(.096,.075),(.084,.074),(.021,.055)],c,24)
 pole([(x+.073+.044*sin(a),y+.055+.029*cos(a),z) for a in arc(11,0,pi)],.007,c,6)
 lathe((x,y,z),[(.082,.074),(.086,.074)],'coffee',22)
def tableware():
 start('StillService')
 # Turned foot, shallow dish, recessed glaze and a single sea-green inlay.
 lathe((0,0,0),[(0,.107),(.006,.112),(.012,.111),(.015,.134),(.038,.19),(.043,.191),(.045,.186),(.042,.171),(.022,.134),(.02,.126)],'glaze',32)
 torus((0,.0447,0),.182,.0021,'rim',32)
 for n in range(3):
  x=.07*cos(n*TAU/3+.68);z=.07*sin(n*TAU/3+.68)
  lathe((x,.020,z),[(0,.051),(.009,.058),(.044,.056),(.049,.047)],'wafer' if n!=1 else 'clay',20,.069,8)
  lathe((x,.068,z),[(0,.044),(.008,.042),(.012,.028),(.011,.014)],'salt',16,.064,8)
  lathe((x,.079,z),[(0,.011),(.013,.024),(.027,.021),(.041,.008)],'plum' if n!=1 else 'berry',17)
  petal(x,.083,z,.74+n,.035,.014,.025,'olive')
 x=.286
 slab(-.265,.006,0,.073,.386,.012,.02,'hemp')
 pole([(-.266,.022,-.108),(-.266,.027,.095),(-.266,.032,.168)],[.013,.007,.009],'brass',8)
 shell((-.266,.034,-.126),[(-.014,.022,.047,.01),(-.006,.038,.065,.016),(.003,.043,.072,.019)],'edge','y',3)
 cup(x,.001,-.094,'green')
 finish()
def bouquet():
 start('BudJar')
 lathe((0,0,0),[(0,.064),(.006,.07),(.064,.089),(.109,.086),(.165,.057),(.205,.038),(.245,.034),(.251,.041),(.26,.042),(.26,.033),(.223,.028)],'sea',32,.028)
 for i in range(7):
  a=i*2.4;u,v=.134*sin(a),.134*cos(a);h=.434+i*.016
  pole([(0,.203,0),(.025*sin(a),.261,.025*cos(a)),(u*.6,h-.072,v*.6),(u,h,v)],.003,'olive',5)
  petal(u*.42,h-.113,v*.4,a+1,.124,.022,.064,'basil')
  for j in range(5):petal(u,h,v,j*TAU/5+i,.043,.018,.028,'lemon' if i%3 else 'salt')
  lathe((u,h+.01,v),[(0,.018),(.014,.013)],'malt',9)
 finish()


def toolrack():
 start('TorchBench')
 for x in [-.831,.831]:
  for z in [-.284,.284]:
   pole([(x,0,z),(x,.892,z)],.042,'iron',8)
  pole([(x,.273,-.284),(x,.273,.284)],.022,'brass',7)
 slab(0,.225,0,1.78,.62,.04,.04,'reed')
 slab(0,.808,0,1.885,.671,.117,.036,'green')
 slab(0,.893,0,1.997,.789,.068,.061,'oiled')
 for i in range(3):
  x=(i-1)*.59
  box((x,.802,.344),.548,.091,.031,'cloth',.013,2)
  pole([(x-.077,.819,.357),(x-.077,.792,.383),(x+.077,.792,.383),(x+.077,.819,.357)],.009,'brass',7)
  for j in range(2):
   u=x+(j*2-1)*.125
   lathe((u,.245,-.017),[(0,.102),(.027,.132),(.251,.135),(.261,.128),(.27,.114)],['green','amber','sea','smoke','plaster','plum'][i*2+j],17)
   lathe((u,.51,-.017),[(0,.129),(.016,.131),(.027,.117)],'hemp',17)
 # Low guard and removable metal work surface. Edge forks support the blowpipe.
 slab(-.215,.932,0,1.38,.692,.012,.032,'edge')
 for x in [-.763,.26]:
  pole([(x,.936,.06),(x,1.122,.06)],.017,'iron',8)
  pole([(x,1.144,-.027),(x,1.121,-.019),(x,1.086,.056),(x,1.121,.156),(x,1.153,.163)],.011,'brass',7)
 pole([(-.975,1.134,.073),(.559,1.134,.073)],.018,'iron',11)
 pole([(-.968,1.134,.073),(-.662,1.134,.073)],.026,'reed',12)
 shell((.506,1.134,.073),[(-.082,.079,.081,.036),(-.041,.134,.134,.062),(.057,.135,.134,.063),(.108,.045,.045,.021)],'amber','x',4)
 for i in range(4):
  u=.658+.072*(i%2);z=(i//2-.5)*.244
  lathe((u,.927,z),[(0,.031),(.093,.037),(.135,.033)],'sand' if i%2 else 'clay',12)
  pole([(u,1.044,z),(u-.069,1.239,z+.037)],.008,'iron',6)
 for i in [-1,1]:
  for j in range(3):
   pole([(-.55+.044*j,.948,-.166+i*.022),(-.376,.952,-.196+i*.049),(-.272,.949,-.174+i*.018)],.006,'iron',6)
 finish()
def kiln():
 start('Annealer')
 for x in [-.473,.473]:
  for z in [-.349,.349]:
   pole([(x,0,z),(x,.407,z)],.058,'iron',8)
   lathe((x,0,z),[(0,.079),(.033,.079)],'rubber',10)
 slab(0,.203,0,1.043,.824,.038,.055,'iron')
 shell((0,0,0),[(.299,1.122,.93,.08),(.331,1.211,1,.116),(1.193,1.211,1,.12),(1.24,1.125,.919,.078)],'smoke','y',4)
 for x in [-.473,.473]:
  box((x,.749,.51),.152,.693,.089,'iron',.019)
  for j in range(5):box((x,.497+j*.066,.561),.113,.034,.016,'edge',.008,1)
 box((0,.746,.523),.783,.686,.124,'clay',.07,4)
 box((0,.787,.594),.672,.406,.034,'iron',.051,4)
 box((0,.787,.618),.624,.362,.018,'copper',.043,4)
 for s in S:
  pole([(s*.369,.479,.56),(s*.368,.476,.721)],.019,'brass',10)
  box((s*.489,1.001,.56),.113,.067,.033,'brass',.009)
 pole([(-.37,.476,.721),(.37,.476,.721)],.027,'oiled',10)
 slab(0,1.238,0,1.14,.945,.034,.057,'hemp')
 for j in [-1,0,1]:
  lathe((j*.32,1.255,-.058),[(0,.087),(.056,.113),(.093,.097),(.124,.063),(.211,.041),(.233,.058),(.233,.05),(.157,.032)],['olive','clay','sea'][j+1],18)
 finish()
def bookshelf():
 start('TideShelf')
 for s in S:
  for z in [-.194,.193]:
   pole([(s*1.075,0,z),(s*1.075,2.101,z)],.031,'oiled',8)
 for i in range(5):
  y=.115+.487*i
  slab(0,y,0,2.21,.446,.044,.036,'reed')
  pole([(-1.039,y+.089,-.133),(1.039,y+.089,-.133)],.01,'brass',7)
  if not i:continue
  h=y-.487+.022
  x=-1.
  for j in range(19):
   w=.055+.051*(.5+.5*cos(7.5*j+4.37*i))
   ht=.252+.139*(.55+.45*sin(j*1.5+i*5.38))
   if j%7==i%6 and x<.4:
    for t in range(3):
     box((x+.184,h+.023+t*.046,.043),.343-t*.031,.046,.262,['hemp','olive','oiled'][t],.003,1)
    x+=.383;continue
   if x+w>1:break
   x+=w/2
   box((x,h+ht*.5,.037),w,ht,.266,['hemp','green','clay','reed','iron','sand','cloth'][(j+i*3)%7],.004,1)
   box((x,h+.157,.172),w*.79,.084,.005,'cream',.003,1)
   if j%3==0:box((x,h+ht-.037,.172),w*.91,.009,.006,'brass',.003,1)
   x+=w/2+.01
 finish()
def scopes():
 start('BirdScope')
 # Rubber eyecup, centre wheel, two braces and a fork rotating on the stem.
 lathe((0,0,0),[(0,.187),(.018,.213),(.039,.21),(.073,.068),(.716,.041),(.805,.064),(.834,.071)],'green',20)
 for s in S:
  pole([(0,.769,0),(s*.151,.908,0),(s*.151,1.071,0)],.019,'brass',9)
  pole([(s*.14,1.077,0),(s*.197,1.077,0)],.049,'iron',16)
 pole([(-.158,1.075,0),(.156,1.075,0)],.033,'iron',10)
 axis=lambda z:(0,1.075-.142*z,z)
 parts=[(-.423,.114),(-.367,.116),(-.245,.091),(.118,.086),(.21,.052),(.29,.045)]
 pole([axis(z) for z,r in parts],[r for z,r in parts],'brass',24)
 for z,r,d,c in [(-.396,.123,.07,'iron'),(-.431,.104,.006,'sea'),(-.193,.093,.042,'iron'),(.119,.088,.041,'oiled'),(.225,.057,.034,'iron'),(.292,.049,.061,'rubber')]:
  pole([axis(z-d*.5),axis(z+d*.5)],r,c,24)
 finish()
def splitglass():
 start('KilnSample')
 # Thin layers of frit in a timber sample chest. Each colour has a different cut.
 slab(0,.021,0,1.15,.558,.042,.041,'oiled')
 for j in range(6):
  for l in range(3):
   cx=(j-2.5)*.174;cz=(l-1)*.166
   t=.049+.019*sin(j*4.73+l)
   shell((cx,.042,cz),[(0,.146,.137,.013),(.011,.154,.147,.014),(t,.154,.147,.019),(t+.005,.146,.139,.016)],
     ['olive','sea','clay','amber','plum','pipe'][(j+l)%6],'y',2)
 finish()
def carafe():
 start('SailCarafe')
 lathe((0,0,0),[(0,.071),(.015,.078),(.093,.075),(.187,.062),(.234,.037),(.297,.027),(.305,.034),(.328,.035),(.328,.026),(.306,.024)],'sea',24,.014)
 lathe((0,.312,0),[(0,.026),(.038,.028),(.048,.026)],'reed',14)
 for i in range(4):
  x=.171+.123*(i%2);z=(i//2-.5)*.135
  lathe((x,0,z),[(0,.034),(.012,.043),(.11,.052),(.111,.046),(.021,.038)],'glaze' if i>1 else 'cream',15)
 finish()
def export(path):
 with tempfile.TemporaryDirectory(dir=path) as d:
  tmp=Path(d);b.export(tmp)
  packed=json.loads((tmp/'busCraft104.js').read_text().split('const BusCraft104=')[1].strip()[:-1])
  (path/'lakeCraft1042.js').write_text('// Blender 4.5 · 湖岸1042 · local metres, linear orientation\nconst LakeCraft1042='+json.dumps(packed,separators=(',',':'))+';\n')
  (path/'mesh-report.json').write_text((tmp/'mesh-report.json').read_text())
def build():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.context.preferences.filepaths.save_version=0
 for key,col in b.palette.items():
  mat=bpy.data.materials.new(key)
  mat.diffuse_color=tuple((v/255)**2.2 for v in b.rgb(col))+(1,)
  mat.roughness=.28 if key in ['sea','glaze','brass','iron','amber'] else .72
  mat.metallic=.67 if key in ['brass','iron'] else 0
 for fn in [chair,dining,sofa,tableware,bouquet,toolrack,kiln,bookshelf,scopes,splitglass,carafe]:fn()
if __name__=='__main__':
 if '--export-open' not in sys.argv:
  if bpy.data.filepath:raise RuntimeError('Start in a blank file or use --export-open')
  build()
 if '--blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd()/'lakeside.blend'))
 export(Path.cwd())
