"""Double Berry's municipal sculpture yard. Z up, front looking from -Y.
Dimensions in metres in a nominal 5 metre radius court. Each composition
has its own form studies, material palette and near / skyline tooling.
"""
from math import cos, sin, pi, tau, radians, sqrt
from contextlib import contextmanager
import numpy as np

def vec(x): return np.array(x, dtype=float)
X,Y,Z=np.eye(3)
def unit(x): return x / np.linalg.norm(x)
def along(v,i): return v[i] if isinstance(v,(list,tuple)) else v
def detail(a,b): return b if far else a
def steps(a,b): return range(detail(a,b))
def ramp(a,b,n): return np.linspace(a,b,n)
def twist(axis,t):
    x,y,z=unit(axis)
    a=cos(t);b=sin(t);c=1-a
    return vec([[a+x*x*c,x*y*c-z*b,x*z*c+y*b],
                [y*x*c+z*b,a+y*y*c,y*z*c-x*b],
                [z*x*c-y*b,z*y*c+x*b,a+z*z*c]])
@contextmanager
def frame(origin=(0,0,0),rotation=None):
    global base,basis
    save=base,basis
    base=base+basis@vec(origin)
    if rotation is not None:basis=basis@rotation
    try:yield
    finally:base,basis=save

# RGB is display sRGB. Metallic and roughness are for the source atelier.
# 'lit' is baked into StreetKit's existing dusk-light channel in the game.
library={
    'n':('蓝钢', '233b49', .66,.48,0),
    'b':('阴刻铜', '794230', .74,.5,0),
    't':('青铜锈', '286464', .55,.55,0),
    's':('缎镍', 'b2c4c9', .78,.36,0),
    'c':('红铜', 'c17143', .78,.36,0),
    'g':('金铜', 'e6af54', .83,.32,0),
    'G':('透光铜缝', 'ffce78', .64,.27,1),
    'i':('骨瓷', 'fff1d6', .05,.31,0),
    'l':('月石', 'ffefc4', .07,.24,1),
    'm':('海蓝灯芯', '9beadf', .13,.29,1),
    'p':('青石', '829795', .09,.63,0),
}
catalogue={}
def art(key,title,yaw,colours):
    def install(fn):
        palette=library.copy()
        for letter,colour in zip('ABCD',colours.split(),strict=True):
            palette[letter]=(title+' · '+letter,colour,.31 if letter in 'AB' else .15,
                             .42 if letter=='A' else .3,int(letter=='D'))
        catalogue[key]=dict(title=title,yaw=yaw,palette=palette,make=fn)
        return fn
    return install

def build(key,skyline):
    global far,parts,base,basis
    parts=[]
    far=skyline
    base=vec([0,0,0]);basis=np.eye(3)
    catalogue[key]['make']()
    return parts

def shell(title,verts,faces,paint):
    v=vec(verts)@basis.T + base
    if not np.isfinite(v).all():raise ValueError(title+' · 顶点无效')
    if len(v)>255 or len(faces)>255:raise ValueError(title+' · 单件请拆分')
    parts.append((title,v,faces,paint))

# Every swept casting has two end plates unless the path closes on itself.
# Colours are assigned to physical faces so a sculptor can replace one in Edit mode.
def loft(title,rows,coats,ends='g',closed=False):
    m,n=len(rows),len(rows[0])
    assert all(len(row)==n for row in rows) and n>=3
    faces=[];paint=[]
    for k in range(m if closed else m-1):
        for i in range(n):
            a=k*n;b=(k+1)%m*n;j=(i+1)%n
            faces.append([a+i,a+j,b+j,b+i])
            paint.append(coats(k,i) if callable(coats) else along(coats,k))
    if not closed:
        for j,anchor in enumerate([0,(m-1)*n]):
            # Give Blender a single editable polygon across each cap. The
            # exporter packs planar convex caps into successive pairs.
            faces.append(list(range(anchor,anchor+n)))
            paint.append(along(ends,j))
    shell(title,[v for row in rows for v in row],faces,paint)

def ring(title,profile,coats,n,origin=(0,0,0),axis=Z,ends='g',angle=0):
    # Turn a profile (axial station, transverse radius, depth radius).
    w=unit(axis);u=unit(np.cross(Y if abs(w@Y)<.9 else Z,w));v=np.cross(w,u)
    radials=[(cos(angle+tau*i/n)*u,sin(angle+tau*i/n)*v) for i in range(n)]
    rows=[[vec(origin)+w*q[0]+q[1]*a+q[-1]*b for a,b in radials] for q in profile]
    loft(title,rows,coats,ends)

def gem(title,center,r,coat,n=8,axis=Z):
    # Small rounded lens, with broad cut facets and flattened poles.
    ring(title,[(z*r,w*r) for z,w in detail(
        [(-.935,.354),(-.52,.854),(.069,1),(.622,.797),(.944,.33)],
        [(-.84,.48),(0,1),(.84,.48)])],coat,n,center,axis,coat)

def tangents(points,closed):
    m=len(points)
    for i,p in enumerate(points):
        a=unit(p-points[(i-1)%m]) if i or closed else unit(points[1]-p)
        b=unit(points[(i+1)%m]-p) if i<m-1 or closed else a
        yield unit(a+b)

def pipe(title,path,r,colour,n=5,axis=Y,closed=False,ends='g'):
    pts=vec(path);rows=[];d=vec(axis)
    for j,(p,t) in enumerate(zip(pts,tangents(pts,closed))):
        u=unit(np.cross(t,d));v=np.cross(t,u)
        rows.append([p+along(r,j)*(u*cos(tau*i/n)+v*sin(tau*i/n)) for i in range(n)])
    loft(title,rows,colour,ends,closed)

def panel(title,sections,coats,depth=.18,bevel=.05,closed=False,ends='g'):
    # Path in elevation (x, z, half-width, [y, half-depth]). Retain true
    # edge mitres and let the width, trace and forward rake vary separately.
    pts=vec([(a,0,b) for a,b,*_ in sections]);rows=[]
    chamfer=bevel>0 and not far
    for k,(q,t) in enumerate(zip(sections,tangents(pts,closed))):
        x,z,w=q[:3];y=q[3] if len(q)>3 else 0;h=q[4] if len(q)>4 else depth
        e=min(w*.48,h*.48,bevel)
        contour=[(-w+e,-h),(w-e,-h),(w,-h+e),(w,h-e),(w-e,h),(-w+e,h),(-w,h-e),(-w,-h+e)] if chamfer else [(-w,-h),(w,-h),(w,h),(-w,h)]
        c=vec([x,y,z]);normal=np.cross(t,Y)
        if not closed and k in (0,len(sections)-1) and -.051<z<0:
            normal=X*(-1 if t[2]>0 else 1)
        rows.append([c+a*normal+b*Y for a,b in contour])
    def coat(k,i):
        band=[0,3,1,3,0,3,2,3][i] if chamfer else [0,1,0,2][i]
        return coats(k,band) if callable(coats) else coats[band]
    loft(title,rows,coat,ends,closed)

def foil(title,rows,offset,colours):
    # A formed sheet, not a double-sided surface. Cut a perimeter and
    # return it to the second skin for a narrow visible edge.
    m,n=len(rows),len(rows[0])
    a=vec(rows).reshape((-1,3));b=a+vec(offset)
    faces=[];paint=[]
    for s in range(2):
        for k in range(m-1):
            for j in range(n-1):
                i=s*m*n+k*n+j
                faces.append([i,i+1,i+n+1,i+n])
                paint.append(colours(s,k,j) if callable(colours) else colours[s])
    order=[*range(n),*range(2*n-1,m*n,n),*range(m*n-2,(m-1)*n-1,-1),*range((m-2)*n,0,-n)]
    for i,j in zip(order,order[1:]+order[:1]):
        faces.append([i,j,j+m*n,i+m*n])
        paint.append(colours(2,i,j) if callable(colours) else colours[2])
    shell(title,np.vstack((a,b)),faces,paint)

def oval(title,x,z,rx,rz,width,coats,count,depth=.16,bevel=.05):
    panel(title,[(x+rx*cos(tau*j/count),z+rz*sin(tau*j/count),width) for j in range(count)],
          coats,depth,bevel,True)

def shoe(title,rx,ry,height,coats='ngA',n=10):
    ring(title,[(-.025,rx,ry),(.09,rx,ry),(.14,.96*rx,.96*ry),(height,.87*rx,.87*ry)] if not far else
         [(-.025,rx,ry),(height,.87*rx,.87*ry)],list(coats) if not far else coats[-1],detail(n,5),ends=['n',coats[-1]])

# ── City commissions ─────────────────────────────────────────────────────
# Two arches approach from opposite banks. The common keystone is cut as
# a circular, suspended sun. Their foundations are offset in plan.
@art('step','两岸初阳',38,'175473 238ca0 71c9c1 ffb065')
def two_banks():
    for s in (-1,1):
        with frame((0,s*.314,0),twist(Z,s*.29)):
            path=[]
            for t in ramp(-1,1,detail(13,7)):
                rise=4.18+(.32*s)
                path.append((0.916*t+.78*sin(pi*t)+s*.428*(1-t*t),-.04+rise*(1-t*t),
                             .19+.149*t*t,-s*.133*(1-t*t),.22))
            panel('拱肋 · '+('南' if s>0 else '北'),path,('A' if s>0 else 'B')+'CnG',.21,.056)
    # Turn the equatorial trim into the sun itself. No coincident caps.
    ring('桥心 · 昼轮',[(4.032,.482),(4.329,.729),(4.527,.776),(4.589,.787),
         (4.862,.741),(5.093,.607),(5.294,.354),(5.364,.112)] if not far else
         [(4.037,.469),(4.632,.797),(5.148,.587),(5.341,.204)],
         detail(['g','D','l','D','D','D','D'],'D'),detail(13,7),ends='D')

@art('bay','展帆',-42,'203a62 2d76ad 91c5dc ffd99f')
def vault():
    # A cambered headsail and a white main set on a swept spar. Their
    # pockets lie on opposite sides of the centreline. The keel and sheer
    # follow a second, lower pair of catenaries.
    panel('压载龙骨',[(.06,-.021,.829,0,.481),(.164,.813,.599,0,.391)],
          'ABng',bevel=.087)
    hull=[]
    profile=[(-2.179,1.427,.104,.115),(-1.619,1.063,.576,.314),(-1.084,.894,.72,.389),
             (-.094,.749,.89,.443),(.871,.834,.762,.393),
             (1.473,.973,.532,.31),(2.059,1.182,.13,.117)]
    for x,z,d,h in (profile if not far else profile[::2]):
        hull.append([(x,y*d,z+f*h) for y,f in detail(
             [(-1,1),(-.995,.746),(-.612,-.31),(.0,-1),(.64,-.332),(.998,.77),(1,1)],
             [(-1,1),(-.461,-.54),(.394,-.677),(1,1)])])
    loft('船壳 · 折线肋',hull,lambda k,i:detail('gBAABgi','ABAg')[i],ends='g')
    panel('桅杆',[(.214,.894,.096),(-.179,5.324,.066)],'ggnG',depth=.089,bevel=.026)
    for s in [-1,1]:
        n=detail(5,3)
        rows=[]
        for t in ramp(0,1,detail(7,4)):
            ridge=.197-.329*t
            width=.09+(1.936 if s==-1 else 1.485)*(1-t)**(.721 if s<0 else 1.237)
            row=[]
            for u in ramp(0,1,n):
                x=ridge+s*width*u
                y=s*(.142*u+.583*sin(pi*u))*(1-t)**.48
                z=1.254+(3.863 if s<0 else 3.132)*t+(.503*u*u-.097*u)*(1-t)
                row.append((x,y,z))
            rows.append(row)
        foil('大帆' if s<0 else '前帆',rows,(0,-s*.081,0),
             lambda side,k,i:'g' if side==2 else
             ('i' if k!=2 or far else 'C') if s<0 else ('B' if k!=1 else 'm'))
        if not far:
            pipe('帆沿', [v[-1] for v in rows],.048,'G' if s>0 else 'B',4)
    if not far:
        foil('风向旗',[[(-.163,.021,5.053),(.195,-.112,5.11),(.771,.13,5.205)],
                    [(-.163,.021,5.311),(.194,-.112,5.382),(.791,.13,5.261)]],
                    (0,.063,0),'ggD')

@art('aero','燕返',43,'263975 547aca b7dcf2 aeeeff')
def glider():
    # Folded aluminium skin split at the keel. A swept-back shoulder on
    # each wing turns the leading edge from azimuth to elevation.
    for s in (-1,1):
        spine=[(.115,-.481,-.03,.086,.23),(.168,-.435,.8,.131,.313),(.274,-.2,1.81,.172,.402),
               (.624,.05,2.74,.322,.535),(1.275,.32,3.65,.715,.727),(1.816,.213,4.82,.483,.437),
               (2.028,-.223,5.71,.038,.027)]
        if far:spine=[spine[i] for i in (0,2,4,5,6)]
        rows=[]
        for x,y,z,w,d in spine:
            rows.append([(s*(x+i*w),y+j*d,z+.22*w*i) for i,j in
                         detail([(-1,0),(-.82,-.14),(.32,-1),(1,-.79),(.78,-.21),(.29,.87),(-.673,.78)],
                                [(-1,0),(.32,-1),(1,-.79),(.29,.87)])])
        loft('机翼 · '+('左' if s<0 else '右'),rows,lambda k,i:detail('gCiABsn','CiAB')[i],ends='s')
    # Needle-thin nose and contrasting underside.
    panel('龙骨朝天',[(0,.44,.112,-.404,.18),(0,2.81,.46,-.61,.25),(0,4.418,.026,-1.46,.06)],
          'DBAg',bevel=.043)
    if not far:
        for s in (-1,1):
            panel('尾迹',[(s*.459,-.022,.188,.171,.158),(s*.399,.838,.137,.128,.134),
                   (s*.251,1.335,.091,-.051,.097),(s*.226,1.802,.067,-.304,.089)],
                  'BCAD',bevel=.029)

@art('work','迎风匣',-43,'333e4e a34d35 eb8651 ffbd72')
def turbine():
    # Cast bearing yoke, cylindrical shroud, swept copper blades and spinner.
    panel('轴承支座',[(0,-.024,.858,0,.614),(-.13,.811,.464,0,.394),
        (-.037,1.153,.529,0,.314),(0,1.588,.711,0,.261)],'AnsC')
    with frame((0,0,3.29),twist(X,.146)):
        oval('进风环',0,0,1.755,1.755,.182,'sABG',detail(22,10),.479,.077)
        for i in range(detail(7,5)):
            with frame(rotation=twist(Y,i*tau/detail(7,5))):
                sec=[(.06,.261,.127,-.12,.121),(.099,.71,.183,-.168,.135),(.326,1.161,.287,-.069,.161),
                     (.741,1.489,.324,.044,.163)]
                panel('弯掠叶片 '+str(i+1),sec if not far else sec[::3],'Cngg',bevel=.043 if i%2==0 else 0)
        ring('整流锥',[(-.418,.284),(.311,.477),(.536,.411),(.789,.177)] if not far else
             [(-.419,.324),(.512,.427),(.763,.178)],detail(['n','g','A'],['n','A']),detail(11,5),axis=-Y,ends='D')

@art('river','百川汇',36,'263656 267d91 6ac7bc fac77a')
def confluence():
    # A continuous knotted band with two open lobes. The two passes
    # through the waist have different depths and never touch.
    ribbons=[]
    for i in steps(30,15):
        t=tau*i/detail(30,15)
        ribbons.append((1.286*sin(2*t),2.833-2.459*cos(t),.331+.082*cos(2*t),
                        .816*sin(t),.235+.031*sin(t)))
    panel('汇流 · 无端带',ribbons,lambda k,s:('ABng' if k<detail(15,8) else 'BCng')[s],
          bevel=.081,closed=True)
    # Satin strip returns onto the sunward edge on both levels.
    thread=[(x,y-d,z) for x,z,w,y,d in ribbons]
    pipe('束金线',thread,detail(.058,.089),'G',detail(4,3),Y,True)


@art('east','浪里白',-37,'104569 14879b 6cd3c4 d3fff4')
def breaker():
    # The wave changes from a broad undercut foot to a tight curling crest.
    path=[(-.33,-.03,.766,.04,.674),(-.81,.676,.694,.0,.732),
          (-1.171,1.662,.609,-.094,.795),(-1.253,2.802,.547,-.142,.809),
          (-1.012,3.787,.493,-.075,.861),(-.495,4.604,.461,.05,.839),
          (.329,5.002,.412,.23,.761),(1.038,4.951,.367,.35,.687),
          (1.554,4.497,.31,.42,.574),(1.647,3.793,.26,.307,.425),
          (1.297,3.209,.218,.072,.357),(.672,3.107,.166,-.182,.302),
          (.277,3.516,.115,-.324,.176),(.481,3.912,.074,-.35,.089)]
    panel('主浪 · 内卷',path if not far else [path[i] for i in (0,2,4,5,6,8,9,10,11,13)],
          lambda k,s:('BCiD' if k>detail(4,3) else 'BAng')[s],bevel=.092,ends=['n','i'])
    panel('回涌',[(.614,-.024,.442,-.132,.449),(.164,.601,.438,-.481,.394),
          (-.372,1.069,.374,-.665,.416),(-.883,1.973,.198,-.905,.252),(-.95,2.937,.035,-.931,.045)]
          if not far else [(.614,-.024,.452),(-.372,1.069,.61),(-.87,2.312,.076,-.406,.28)],
          'CAiD',bevel=.058)
    if not far:
        pipe('浪唇 · 白瓷',[(x,y-h,z) for x,z,w,y,h in path[4:]],
             [.047,.087,.134,.153,.126,.11,.094,.083,.063,.019],'i',5)

@art('south','序页',42,'214859 27746b cf7651 ffe2a1')
def folio():
    # A book standing on its spine and opening into a fan. The two
    # covers cast shadow over an actual page block, with a ribbon between.
    shoe('装订座',1.12,.823,.743,'ngA')
    ring('书脊',[(-.901,.458),(-.733,.509),(.733,.509),(.901,.458)] if not far else
         [(-.802,.43),(.801,.43)],detail(['g','B','g'],'B'),detail(9,5),
         (0,0,.935),axis=Y,ends='g')
    for s in (-1,1):
        path=[(.309,1.029,.135),(.655,1.507,.132),(1.043,2.194,.127),
              (1.653,3.109,.124),(2.029,3.854,.12)]
        with frame(rotation=twist(Z,0 if s==1 else pi)):
            panel('布面硬封',path if not far else path[::2],'BAcg',depth=.758,bevel=.045)
            for j in range(detail(3,2)):
                a=j/detail(2,1)
                p=[(.139,1.141,.083),(.371-.058*a,1.661,.09),
                   (.659-.199*a,2.447,.113),(1.097-.33*a,3.376+.281*a,.131),
                   (1.673-.703*a,3.931+.956*a,.084)]
                panel('卷首 · '+str(j+1),p if not far else p[::2],
                      lambda k,i:('iilg' if j!=1 else 'illg')[i],depth=.689-.041*a,bevel=0,ends='g')
    if not far:
        for sign in (-1,1):
            with frame(rotation=twist(Z,0 if sign>0 else pi)):
                for along_page in (-.537,.537):
                    with frame((0,along_page,0)):
                        panel('包角 · 铜脊',[(1.588,2.748,.06),(1.797,3.101,.061),
                                               (2.132,3.785,.066)],'Gggg',depth=.039,bevel=0)
        with frame((0,-.744,0)):
            panel('朱笺',[(.007,1.179,.071),(.047,2.364,.089),
                  (.389,3.081,.081),(.631,3.787,.09),(.883,4.467,.079)],'Cbbg',.041,.023,ends='C')
            # Gilt spine bosses that sit flush with the book block.
            for s in (-1,1):
                ring('绷金书箍',[(-.061,.517),(.061,.517)],'G',9,(0,.737+s*.448,.934),axis=Y,ends='g')

@art('pier','探潮',-44,'173d63 24749d 6ec0c8 98eddc')
def flukes():
    # A gently turning tail stock. The flukes curl upward and narrow to
    # a point. Their trailing edges drop towards a central V-shaped notch.
    stock=[(-.031,.937,.721,0,0),(.74,.802,.658,.225,-.107),
           (1.481,.616,.531,.512,-.119),(2.31,.412,.403,.364,.073),
           (2.917,.437,.318,.037,.091),(3.477,.66,.238,-.062,.045)]
    rows=[[(x+w*cos(tau*i/detail(9,5)),y+d*sin(tau*i/detail(9,5)),z) for i in steps(9,5)]
          for z,w,d,x,y in (stock if not far else [stock[i] for i in (0,2,4,5)])]
    loft('尾柄',rows,lambda k,i:detail('ABBBBngCA','ABBgC')[i],ends='A')
    for s in (-1,1):
        wing=[]
        stations=[(.036,3.303,.591,.181),(.509,3.665,.655,.273),
                  (1.003,3.893,.699,.289),(1.658,4.209,.553,.242),
                  (2.065,4.728,.25,.147),(2.294,5.182,.038,.039)]
        for x,z,w,d in (stations if not far else [stations[i] for i in (0,2,4,5)]):
            wing.append([(s*x-.011,.18*sin(1.84*x)+d*v+s*x*.117,z+w*u+.17*x*s)
                         for u,v in detail([(-1,0),(-.65,-.56),(.211,-1),(1,-.06),(.43,.877),(-.396,.78)],
                                            [(-1,0),(.211,-1),(1,-.06),(.43,.877)])])
        loft('鲸尾 · '+('近舷' if s<0 else '远舷'),wing,
             lambda k,i:detail('CBDAAB','BDAB')[i],ends='C')
    if not far:
        for s in (-1,1):
            panel('飞溅',[(s*.627,-.023,.311,-.139),(s*1.153,.412,.162,-.226),
                          (s*1.334,.871,.13,-.151),(s*1.707,1.224,.031,-.076)],
                         'CDig',depth=.187,bevel=.038)
            with frame(rotation=twist(Z,s*.102)):
                panel('潮沫',[(s*.314,-.027,.234,.358),(s*.749,.269,.162,.501),
                              (s*1.276,.724,.027,.541)],'DBiG',depth=.194,bevel=.024)

@art('arts','取景',39,'622541 e35345 4ca3ad ffc764')
def prism():
    # Staggered gallery frames. The opening turns through 40 degrees in
    # plan. The skewed coloured planes remain visible from both avenues.
    def square(title,h,k,w,coats,yaw,rake,cx=0):
        with frame((cx,0,h),twist(Z,yaw)@twist(Y,rake)):
            # Close a square sweep with a constant cross-section at the corners.
            z=[]
            for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]:
                z.append([(x*(k+a),b,y*(k+a)) for a,b in
                          detail([(-w+.042,-.196),(w-.042,-.196),(w,-.147),(w,.147),
                                  (w-.042,.196),(-w+.042,.196),(-w,.147),(-w,-.147)],
                                 [(-w,-.184),(w,-.184),(w,.184),(-w,.184)])])
            loft(title,z,lambda j,i:coats[detail([0,3,1,3,0,3,2,3],[0,1,0,2])[i]],closed=True)
    square('画框 · 朱红',2.426,1.597,.204,'BAbg',-.183,.686)
    square('画框 · 绿松',2.382,1.257,.122,'Cits',.59,.224)
    square('画框 · 细金',2.933,.961,.097,'gibG',-.413,.539)
    # Fold two opposing corners. An integral root fixes the innermost
    # bronze frame to the footing.
    panel('折页 · 承托',[(-.312,-.022,.586,-.059,.478),(-.062,.728,.431,.093,.398),
          (.193,1.316,.282,.042,.322),(.339,1.944,.096,0,.125)],'AgnC',bevel=.068)
    if not far:
        for s in (-1,1):
            with frame((0,0,2.426),twist(Z,-.183)@twist(Y,.686)):
                panel('截角 · 珊瑚',[(s*1.571,s*.788,.096),(s*.788,s*1.571,.093)],'Dimn',.178,.034)

@art('reef','珠贝',-42,'9c4a46 de8165 f7c8aa fff1cd')
def scallop():
    # A shell with radial fluting and a scalloped edge. The upright fan
    # is concave on the pearl side, and convex around the hinge.
    shoe('贝铰',.953,.701,.693,'gbA',9)
    n=detail(14,8)
    rows=[]
    for u in detail([0,.39,.76,1],[0,.62,1]):
        row=[]
        for i in range(n+1):
            a=i/n*2-1
            w=sin(pi*.5*a)
            lip=.147*(i%2)
            x=(.472+.71*sin(u*pi)+1.585*u)*w
            z=.487+u*(4.23-.922*a*a+lip)
            y=.229+.791*sin(u*pi*.671)-(.082+.937*u)*a*a-(i%2)*(.066+.113*u)
            row.append((x,y,z))
        rows.append(row)
    foil('辐肋壳瓣',rows,(0,.21,0),lambda s,k,i:'g' if s==2 else
         ('AC' if s else 'BC')[i%2] if not far else ('AC' if s else 'CB')[i%2])
    gem('含珠',(0,-.402,2.136),1.023,'D',detail(11,6))
    if not far:
        panel('嵌口 · 黄铜托',[(0,.349,.423,-.143,.442),(0,.796,.294,-.379,.288),
                               (0,1.422,.499,-.503,.314)],'Agbg',bevel=.069)
    else:
        panel('珠托',[(0,.493,.436,-.167,.424),(0,1.342,.464,-.511,.303)],'Agbg')

def leaf(title,spine,coat):
    # A folded lenticular section with a raised midrib.
    rows=[]
    for path in spine:
        point,wing,ridge=map(vec,path)
        rows.append([point+a*wing+b*ridge for a,b in
                     detail([(-1,0),(-.623,-.366),(-.005,-1),(.732,-.172),(1,0),(.051,.67)],
                            [(-1,0),(0,-1),(1,0),(0,.67)])])
    loft(title,rows,lambda j,i:coat[detail([0,1,2,1,3,3],[1,2,3,3])[i]],ends=coat[0])

@art('grove','清荫',43,'164a43 45885e 96ba54 d3e67b')
def runners():
    track=[(.117,-.04,.377,-.171),(-.196,.872,.306,-.202),(-.34,1.409,.241,-.093),
           (-.204,2.232,.184,.13),(.37,3.012,.168,.29),(.399,3.64,.146,.149),
           (.156,4.138,.091,-.022),(-.176,4.528,.051,-.164)]
    panel('引蔓',track if not far else [track[i] for i in (0,2,4,5,7)],'ABng',.206,.052)
    for k,(s,x,y,z,w,a) in enumerate([(-1,-.127,-.15,.513,1.884,-.135),(1,-.291,-.103,1.427,2.11,.268),
                         (-1,.237,.262,2.904,1.652,-.438),(1,.297,.121,3.83,1.39,-.335),
                         (-1,-.049,-.164,4.267,.91,.029)]):
        with frame((x,y,z),twist(Z,a)):
            spine=[]
            for t in ramp(0,1,detail(6,3)):
                width=w*(.027+.273*sin(t*pi)**.852)
                p=(s*w*t,.141*sin(pi*t),w*(.656*t+.207*sin(3.2*t)+.21*t*t))
                spine.append((p,vec([s*.108,.814,-.61])*width,vec([s*.012,.171,.243])*width))
            leaf('心叶 '+str(k+1),spine,'gCBt' if k%2 else 'iCBA')
            if not far:
                pipe('叶脉',[vec(p)-vec(v) for p,u,v in spine[:5]],[.041,.044,.03,.024,.012],'D',4,Y)


@art('lake','仰星',45,'1b417a 347ba9 82c4dc f4cf73')
def meridian():
    # A hollow armillary dial on a flared bearing. The golden polar axis
    # intersects two different planes and carries the central star.
    ring('极轴座',[(-.024,1.058),(.123,1.019),(.237,.678),(.983,.337),(1.276,.414)]
         if not far else [(-.021,1.03),(1.351,.36)],detail(['A','g','B','g'],'B'),detail(11,5),ends='n')
    with frame((0,0,3.066),twist(Y,.398)):
        oval('子午环',0,0,1.928,1.928,.099,'BCnG',detail(21,10),.123,0)
        with frame(rotation=twist(X,-.793)):
            oval('黄道',0,0,1.861,1.861,.112,'GAng',detail(19,8),.091,0)
        pipe('天轴',[(0,0,-1.988),(0,0,2.415)],.082,'g',detail(7,4))
        gem('北辰',(0,0,2.347),.212,'D',detail(7,4))
        # Cut four elongated star points around a lenticular sapphire.
        n=8
        rows=[]
        for size,depth in [(.066,-.492),(1,0),(.066,.492)]:
            rows.append([(size*(1.131 if i%2==0 else .411)*cos(tau*i/n),depth,
                          size*(1.296 if i%2==0 else .411)*sin(tau*i/n)) for i in range(n)])
        loft('星芒',rows,lambda k,i:'GD'[i%2],ends='D')

@art('jade','泉脉',-42,'155c66 1ca89e a2dac6 d7ffce')
def geode():
    # Oblique crystal prisms with their own cut, cleavage and seating.
    for k,(x,y,height,lean,r,turn) in enumerate([
          (-.123,.229,5.523,-.112,.67,.099),(.532,.312,4.116,.304,.512,.39),
          (-.593,-.035,3.51,-.304,.53,.619),(.154,-.716,2.847,.139,.618,-.155),
          (-.723,-.478,1.742,-.192,.386,-.301)]):
        if far and k==4:continue
        n=detail(6,4);rows=[]
        for h,width,shift in ([(0,.832,0),(.184,1,0),(.787,.988,0),(.853,.847,-.051),
                               (1,.064,.26)] if not far else [(0,.913,0),(.768,.984,0),(1,.09,.18)]):
            row=[]
            for i in range(n):
                t=turn+tau*i/n
                p=sin(t+.44*k)*r*.188 if h>.7 and h<1 else 0
                row.append((x+r*(width*cos(t)+shift)+lean*height*h,
                            y+.88*width*r*sin(t)+.061*height*h*sin(k),height*h-.023+p))
            rows.append(row)
        def cut(row,i):
            p=(i+2*k)%6
            if row==detail(3,1):return 'iDCCBC'[p]
            if not far and row==2:return 'CCBCDC'[p]
            return ('AnBBtB' if row==0 and not far else 'ABtCBC')[p]
        loft('晶柱 '+str(k+1),rows,cut,ends=['n','D'])
    if not far:
        for s in (-1,1):
            with frame(rotation=twist(Z,s*.482)):
                panel('涌泉 · 回流',[(.927*s,-.024,.148,-.525),(.866*s,.68,.139,-.642),
                   (.511*s,1.062,.126,-.911),(.07*s,1.413,.129,-.892),(-.393*s,1.732,.069,-.486)],
                   'CAtg',depth=.142,bevel=.047)

@art('head','归港灯',37,'19385b 2d6790 ce5837 ffc859')
def lighthouse():
    # Turned taper, gallery, Fresnel lens, posts, copper cowl and finial.
    ring('塔身',[(-.029,.988),(.251,.966),(.312,.851),(.81,.788),(1.231,.748),
        (2.196,.585),(2.621,.548),(2.914,.674),(3.12,1.019),(3.266,1.014)]
        if not far else [(-.029,.953),(1.163,.72),(2.223,.582),(2.863,.599),(3.196,1.019)],
        detail(['A','g','i','C','i','A','g','s','A'],['i','C','i','A']),detail(12,6),ends='n')
    ring('折光镜',[(-.061,.594),(.048,.599),(.13,.704),(.775,.674),(.884,.612),(.947,.607)]
         if not far else [(-.068,.641),(.976,.622)],detail(['g','l','D','l','g'],'D'),detail(12,6),
         origin=(0,0,3.252),ends='g')
    if not far:
        for j in range(6):
            t=j*tau/6
            ring('灯室立梃 '+str(j+1),[(-.062,.063),(1.017,.063)],'A',5,(.724*cos(t),.724*sin(t),3.246))
        for i in range(2):
            ring('透镜齿',[(0,.704),(.036,.705)],'l',12,(0,0,3.627+i*.213),ends='D')
    ring('灯盖',[(4.11,1.026),(4.217,1.018),(4.314,.912),(4.605,.455),(4.679,.132),
        (4.852,.179),(5.163,.044)] if not far else [(4.109,1.042),(4.279,.94),(4.711,.163),(5.162,.063)],
        detail(['A','g','C','b','g','g'],['A','C','g']),detail(12,6),ends=['n','G'])
    if not far:
        # Navigation mark set on the public-facing foot of the tower.
        panel('舷窗铜包边',[(0,.094,.191,-.859,.107),(0,.641,.19,-.754,.107),
                           (0,.772,.078,-.736,.109)],'nbbg',bevel=.053)

@art('north','牧野风标',-42,'235453 508b72 d66b37 fdd78a')
def windmark():
    ring('风塔',[(-.021,.797),(.234,.774),(.414,.62),(2.785,.308),(3.249,.413),
        (3.481,.242)] if not far else [(-.021,.797),(3.446,.284)],detail(['A','g','i','A','C'],'i'),
        detail(9,5),ends='A')
    with frame((0,-.434,3.163),twist(Y,.464)):
        ring('轴套',[(-.716,.224),(.192,.376),(.332,.229)] if not far else
             [(-.627,.265),(.336,.254)],detail(['A','g'],'g'),detail(8,4),axis=-Y,ends=['n','D'])
        for j in range(4):
            with frame(rotation=twist(Y,j*pi*.5)):
                panel('风叶 · 外缘',[(0,.129,.062),(.046,.842,.071),(.011,2.215,.079)]
                      if not far else [(0,.129,.08),(.026,2.213,.092)],'Abng',.068,.0)
                rows=[]
                for a in ramp(0,1,detail(6,2)):
                    t=.792+a*1.38;half=.283+.427*a
                    rows.append([(-half*s,.04-(-.071+.293*a)*s-.074*sin(s*pi),t-.184*s)
                                 for s in ramp(0,1,detail(4,2))])
                foil('风叶 · 帆罩',rows,(0,-.062,0),
                     lambda s,k,i:'g' if s==2 else 'C' if not k and not far else ('B' if j%2 else 'D'))
                if not far:
                    for a in [.28,.681]:
                        pipe('风叶 · 楔条',[(0,-.067,.792+1.38*a),(-.28-.427*a,.014-.293*a,.608+1.38*a)],
                             .034,'g',4)

@art('fruit','谷中铃',43,'215a54 8c4ba3 d587ca f9cc72')
def bluebells():
    # Tilted, fluted bluebells with their lips rolled out and gilded inside.
    for k,(s,x,y,h,a,r) in enumerate([(-1,-1.298,.111,3.719,.409,.676),
            (1,.281,-.107,5.328,-.179,.798),(1,1.411,.104,4.219,-.323,.636)]):
        trace=[(s*.344,-.03,.197,-.117),(.124,1.013,.169,.084),(.231*s,2.051,.129,.112),
               (.369*s,h-.491,.108,y*.6),(.811*x,h+.145,.08,y),(x,h,.101,y)]
        if k==1:
            trace=[(.053,-.025,.211,.182),(-.099,1.164,.162,.252),
                   (-.366,2.614,.126,.113),(-.32,4.681,.122,-.064),
                   (-.253,5.178,.107,-.091),(-.044,5.457,.091,-.119),
                   (.166,5.464,.085,-.114),(x,h-.082,.071,y)]
            if far:trace=[trace[i] for i in (0,2,4,6,7)]
        elif far:trace=[trace[i] for i in (0,2,4,5)]
        panel('花梗 '+str(k+1),trace,'tAng',.102,0)
        with frame((x,y,h),twist(Y,a)@twist(X,-.192)):
            n=detail(8,5);rows=[]
            for d,w in detail([(0,.233),(.297,.601),(.816,.711),(1.197,1),(1.148,.847),(.79,.539)],
                              [(0,.181),(.69,.672),(1.137,1)]):
                rows.append([(w*r*cos(i*tau/n),w*r*sin(i*tau/n),-d*(1.05+r*.278)-(.185 if d>1 and i%2 else 0))
                             for i in range(n)])
            loft('垂铃 '+str(k+1),rows,lambda j,i:
                 (['A','B','C','i','g'][j] if not far else 'BC'[j]) if i%2==0 else
                 (['t','B','B','i','D'][j] if not far else 'BB'[j]),ends=['A','D'])
            if not far:
                ring('垂铃 · 瓷蕊',[(-1.983,.073),(-1.794,.126),(-.788,.069)],'D',6,ends='g')
    for s in (-1,1):
        leaf('护叶',[(vec([1.39*s*t,-.451,1.54*t-.028]),vec([.268*s,.347,-.242])*(.106+sin(t*pi)),
                          vec([-.087*s,.129,.131])) for t in ramp(0,1,detail(5,3))],'gBAt')

@art('woods','红杉隙',-43,'173f45 336556 8aa452 ffa05c')
def redwood():
    # Folded branch skirts expose the warm, striated undersides.
    # Every layer draws its own asymmetrical wind-pressed outline.
    for k,(x,y,h,lean) in enumerate([(-.754,-.264,4.037,-.117),(.083,.297,5.176,.035),
                                       (.778,-.381,3.417,.131)]):
        panel('年轮 '+str(k+1),[(x,-.013,.334,y,.291),(x+.28*lean,1.16,.169,y,.186),
                     (x+lean*h*.837,.84*h,.144,y,.157)],'cnbg',bevel=.06 if not far else 0)
        rows=[]
        layers=detail([(.218,.807),(.245,.921),(.436,.548),(.459,.367),
                     (.491,.773),(.641,.464),(.664,.271),(.701,.588),(1,.044)],
                     [(.226,.929),(.463,.429),(.49,.763),(.671,.343),(.714,.599),(1,.046)])
        n=detail(9,5)
        for j,(a,w) in enumerate(layers):
            row=[]
            for i in range(n):
                t=tau*i/n+.214*k+.041*j
                r=w*(1+.119*sin(2*t+.77*k)+.093*cos(t+.413*k))
                offset=.177*sin(a*pi)*(.9 if k==2 else -.841)
                row.append((x+lean*h*a+offset+r*cos(t),
                            y+.81*r*sin(t),h*a+w*(.12*cos(2*t)+.136*sin(t+1.05*k))))
            rows.append(row)
        def needles(j,i):
            if far:return 'A' if j in (0,4) else 'B'
            if j in (0,3,6):return 'nDcngBBgn'[(i+k)%9]
            return ('ABABBCABB','ACBBABABB','ABBABABCB')[k][i]
        loft('林冠 '+str(k+1),rows,needles,ends=['A','g'])
    if not far:
        # Two exposed heartwood splits sweep upward between the trunks.
        for s in (-1,1):
            panel('剖心',[(.261*s,-.023,.11,-.536,.171),(.454*s,.403,.129,-.574,.102),
                (.502*s,1.111,.102,-.502,.138),(.531*s,1.865,.047,-.428,.067)],'Dbcg',bevel=.033)


@art('riverbend','溪上月',41,'20425b 428d9b 81cfce ffcd79')
def crescent():
    # The section is broadest on the dark side of the moon.
    moon=[]
    for u in ramp(0,1,detail(18,9)):
        t=-1.961+u*4.494
        moon.append((.387-1.703*cos(t),3.261+2.055*sin(t),.039+.45*sin(pi*u)**1.189,
                     .246*sin(t),.088+.313*sin(pi*u)))
    panel('半轮',moon,'DGcg',bevel=.091)
    # Two meanders at different elevations support the crescent.
    for s in (-1,1):
        p=[(-.614,-.024,.392),(-.269,.571,.343),(.803,.959,.216),(1.371,1.422,.111),
           (1.494,1.941,.028)]
        with frame((0,-.048,0),twist(Z,.153 if s==1 else pi+.341)):
            panel('溪涧',p if not far else [p[i] for i in (0,2,4)],'BCng' if s>0 else 'ACtg',.362,.067)
    if not far:
        pipe('冷光月白',[(x,y-d,z) for x,z,w,y,d in moon[2:-2]],.043,'l',4)
        pipe('涟漪',[(.341,.91*sin(t),.647+.311*cos(t)+.071*sin(t)) for t in
                     ramp(0,tau,15)[:-1]],.066,'C',4,X,True)

@art('falls','听潮',-38,'4d2447 983b54 d68868 ffcb6f')
def harp():
    # A deeply scooped soundbox, a swan-necked shoulder, a straight
    # pillar and separately tensioned strings make the open space read.
    shoe('琴足',1.115,.71,.46,'nbB',10)
    panel('共鸣箱',[(.363,.329,.512,.0,.553),(-.114,.944,.446,.014,.498),
            (-.623,1.834,.382,.077,.416),(-1.13,2.881,.317,.022,.374),
            (-1.495,3.814,.245,-.034,.298),(-1.719,4.542,.182,-.074,.197)]
            if not far else [(.403,.331,.57),(-.621,1.831,.483),(-1.715,4.523,.232)],
            'Bgnc',bevel=.064)
    panel('琴柱',[(.734,.209,.211),(.897,.761,.208),(1.528,4.793,.147),
              (1.468,5.286,.211)] if not far else [(.734,.149,.264),(1.491,5.286,.213)],
              'Agng',.209,.062)
    neck=[(-1.768,4.434,.136),(-1.466,4.171,.158),(-.89,4.017,.19),
            (-.363,4.039,.193),(.086,4.246,.173),(.65,4.82,.196),
            (1.015,5.063,.229),(1.546,5.098,.217),(1.839,4.947,.133)]
    panel('琴颈',neck if not far else neck[::2],'BgnG',depth=.201,bevel=.067)
    anchors=[(-1.21,4.164,3.155),(-.88,4.095,2.196),(-.56,4.022,1.476),
             (-.244,4.081,1.083),(.074,4.269,.679),(.392,4.608,.346),(.717,4.888,.351),(1.029,5.072,1.37)]
    for j,(x,top,bottom) in enumerate(anchors if not far else anchors[1:7:2]):
        pipe('弦 '+str(j+1),[(x,0,bottom-.041),(x,0,top+.018)],.039 if not far else .061,
             'D' if j%3 else 'g',detail(5,3))
    if not far:
        for j in (2,4,6):
            x,top,btm=anchors[j]
            ring('调弦轴',[(-.257,.069),(.26,.069)],'g',7,(x,0,top),Y,ends='G')

@art('garden','霞关',43,'75393e b95539 e89157 ffd18c')
def mesa():
    # Sandstone strata straddle an arch. Each layer has its own relief and
    # both feet emerge from the same buried base. No flat pasted stripes.
    rows=[]
    sweep=[(-.879,-.025,.426,.44),(-1.146,.687,.552,.463),
           (-1.326,1.643,.615,.611),(-1.203,2.222,.498,.599),
           (-1.228,2.856,.481,.554),(-1.012,3.571,.603,.537),
           (-.614,4.014,.787,.583),(.039,4.223,.908,.683),
           (.811,4.131,.734,.734),(1.383,3.561,.578,.64),
           (1.587,2.672,.462,.537),(1.483,2.057,.528,.594),
           (1.202,1.391,.481,.537),(.982,.728,.472,.451),(.829,-.012,.421,.334)]
    if far:sweep=[sweep[i] for i in (0,2,4,6,7,8,10,11,14)]
    pts=vec([(x,.0,z) for x,z,w,h in sweep])
    for q,t in zip(sweep,tangents(pts,False)):
        x,z,w,h=q
        if z<0:t=Z if x<0 else -Z
        u=np.cross(t,Y)
        row=[]
        for a,b in detail([(-1,-.61),(-.65,-.982),(.25,-1),(.83,-.891),(1,-.56),
                          (.87,.675),(.13,.914),(-.713,1),(-1,.672)],
                          [(-1,-.73),(.81,-.86),(1,.82),(-.84,.93)]):
            row.append(vec([x,b*h+.106*sin(z*1.521),z])+a*w*u)
        rows.append(row)
    loft('岩拱',rows,lambda k,i:('ABCBBCDCCBBACB'[k] if not far else 'ABCBCCBA'[k]) if
         i!=detail(4,1) else 'A',ends='A')
    if not far:
        path=[(-.904,-.024,.11,-.457),(-1.231,.731,.114,-.488),
              (-1.436,1.641,.116,-.575),(-1.262,2.247,.078,-.564),(-1.206,2.773,.086,-.646),
              (-.877,3.547,.091,-.534),(-.531,3.906,.076,-.599),(.019,4.051,.081,-.642),
              (.741,4.004,.104,-.792),(1.246,3.482,.116,-.745),(1.513,2.656,.154,-.652),
              (1.374,2.032,.113,-.548),(1.123,1.384,.079,-.439),(.848,.656,.079,-.324)]
        panel('流纹',path,'Dbcg',.119,.036)

@art('resort','朱鹭',-42,'592d46 ce4541 f6977e ffcb7d')
def ibis():
    # An S-shaped neck balances a folded wing. The decurved bill, red
    # face, backward crest, dark legs and tapering tail define this bird.
    for s in [-1,1]:
        panel('鹭足',[(s*.464,-.024,.097,s*.281,.106),(s*.193,.597,.088,s*.233,.091),
                 (s*.207,1.165,.094,s*.169,.103),(s*.261,1.871,.14,s*.167,.134)]
                 if not far else [(s*.463,-.022,.104,s*.261,.112),(s*.201,.643,.104,s*.216,.097),(s*.228,1.927,.137,s*.178,.137)],'Abng',bevel=.021)
    body=[]
    for x,z,r,d in detail([(-2.035,1.147,.073,.131),(-1.286,1.817,.311,.438),
            (-.73,2.122,.641,.597),(.086,2.13,.787,.644),(.671,2.184,.631,.527),(.943,2.413,.308,.271)],
            [(-2.035,1.147,.078,.131),(-.73,2.124,.7,.58),(.312,2.161,.789,.646),(.926,2.416,.31,.28)]):
        body.append([(x,d*cos(tau*i/detail(8,5)),z+r*sin(tau*i/detail(8,5))) for i in steps(8,5)])
    loft('鹭身',body,lambda k,i:('C' if k<1 else 'i') if i<detail(5,3) else 'C',ends='C')
    neck=[(.635,2.201,.429,.0,.334),(.777,2.689,.344,0,.291),
          (.739,3.133,.272,.027,.26),(.484,3.526,.223,.043,.223),(.156,3.911,.206,.069,.211),
          (.041,4.327,.212,.029,.193),(.213,4.682,.246,.0,.203),(.602,4.869,.323,.0,.291),
          (.93,4.853,.26,.0,.25)]
    panel('回首',neck if not far else [neck[i] for i in (0,2,4,5,6,7,8)],lambda k,i:('BCiC' if k>=detail(6,4) else 'iiCi')[i],
          bevel=.133,ends='B')
    bill=[(.756,4.852,.133), (1.226,4.742,.097), (1.713,4.557,.078),
          (2.034,4.279,.053),(2.239,4.001,.024)]
    panel('长喙',bill if not far else bill[::2],'Anbg',.113,0,ends='A')
    for s in (-1,1):
        if not far:
            panel('冠羽',[(.503,5.016,.115,.056*s,.113),(.064,5.019,.112,.102*s,.09),
                  (-.514,4.771,.033,.21*s,.054)],'iCBi',bevel=.029)
            ring('瞳',[(.208,.067),(.33,.078)],'D',7,(.676,0,4.927),s*Y,ends='n')
        spine=[]
        for a in ramp(0,1,detail(6,3)):
            w=.483*sin(a*pi)**.8+.038
            spine.append(((-1.85+2.391*a,(.141+.415*sin(a*2.398))*s,1.39+1.051*a+.324*sin(a*pi)),
                          (-w*.53,0,w),(0,-s*(.153+w*.29),.034)))
        leaf('披羽',spine,'lBCB')
    if far:
        panel('冠羽',[(.503,5.021,.106),(-.452,4.784,.046)],'iCBi',depth=.115)
    else:
        for j,(y,h,tip) in enumerate([(-.106,1.326,1.621),(.166,1.034,1.781)]):
            panel('芦苇 '+str(j+1),[(.829,-.022,.077,y),(.758,.319,.141,y),
                  (1.034,h*.86,.167,y),(tip,h,.021,y)],'mtAg' if j else 'gttG',.101,.029)

@art('quiet','云杉种子',42,'244c47 517660 b36541 f6bd6d')
def cone():
    # A faceted, tapering seed with overlapping shingled scales.
    with frame(rotation=np.diag([.853,.853,1.0])):
        pinecore()

def pinecore():
    shoe('萼片',.937,.784,.441,'nAg')
    ring('种芯',[(.152,.518),(.87,.921),(2.12,1.149),(3.249,1.032),(4.214,.629),(5.051,.116)],
         ['A','c','b','C','g'],detail(9,6),ends='g')
    if not far:
        tiers=[(.472,.718,1.121,.634,1.067),(1.154,.967,1.417,.823,1.167),
               (1.933,1.074,1.546,.862,1.191),(2.713,1.114,1.464,.864,1.149),
               (3.491,.881,1.119,.587,1.038),(4.191,.537,.727,.329,.926)]
        for k,(z,inside,outside,w,h) in enumerate(tiers):
            n=5 if k in (0,5) else 6
            for i in range(n):
                with frame((0,0,z),twist(Z,i*tau/n+k*.579)):
                    rows=[]
                    for t,width,r,d in [(0,.195,inside,.122),(.529,1,outside,.217),
                                        (1,.124,outside*(.487 if k==5 else .892),.136)]:
                        rows.append([(-w*width,-r*(1-.126*width),t*h),
                                     (0,-r-.068,t*h+.074*width),
                                     (w*width,-r*(1-.126*width),t*h),
                                     (0,-r+d,t*h-.083*width)])
                    loft('鳞片 '+str(k+1)+' / '+str(i+1),rows,
                         lambda j,q:('gCbb' if k%2 else 'Gcbb')[q] if j else 'Cbbb'[q],ends='g')
    else:
        for k,(z,r) in enumerate([(1.216,1.293),(2.263,1.631),(3.339,1.484),(4.187,1.138)]):
            ring('鳞片 '+str(k+1),[(z-.644,r*.547),(z+.018,r),(z+.367,r*.927)],
                  ['C','g'],6,angle=k*.491,ends='c')

@art('hearth','水镜',37,'123f56 267c8a 85c6c9 b0fbeb')
def mirror_drop():
    # A drop meeting its reflection. The waist is interrupted by a
    # horizontal ripple, and the hollow lower arch remains open to light.
    lower=[(-.602,-.024,.187),(-1.119,.629,.241),(-1.183,1.26,.264),
           (-.798,1.96,.263),(0,2.409,.239),(.798,1.96,.263),(1.183,1.26,.264),
           (1.119,.629,.241),(.602,-.024,.187)]
    panel('倒影',lower if not far else lower[::2],'ABCg',depth=.361)
    ring('波纹',[(2.289,.577),(2.39,1.737),(2.473,1.734),(2.538,.659)] if not far else
         [(2.301,.47),(2.411,1.691),(2.526,.641)],detail(['n','G','s'],['n','s']),detail(16,8),ends='A')
    with frame((0,0,2.419)):
        if not far:
            with frame(rotation=twist(X,pi*.5+.099)):
                oval('涟漪',0,0,1.79,1.79,.081,'CgBG',18,.051,0)
    rows=[]
    profile=detail([(2.434,.341,0),(2.594,.846,.012),(2.969,1.184,-.022),
                    (3.546,1.219,-.05),(4.209,.843,.033),(4.788,.459,.273),
                    (5.49,.049,.43)],[(2.427,.379,.0),(2.999,1.196,-.022),(3.717,1.173,-.05),(5.471,.072,.432)])
    n=detail(12,6)
    for z,r,x in profile:
        rows.append([(x+r*cos(tau*i/n),.811*r*sin(tau*i/n),z) for i in range(n)])
    loft('悬泉',rows,lambda k,i:detail('ABBCDCBABBCC','ABDCBC')[i],ends='D')


@art('seaside','礁锚',-42,'283c50 944437 dc7351 ffb879')
def anchor():
    # Splayed flukes and the fairlead are nearly edge-on from the
    # promenade. Rotate the stock across the shank for a strong side view.
    shoe('锚冠',.754,.608,.447,'nbC')
    panel('锚干',[(.011,.198,.221),(.041,.961,.302),(.0,3.194,.178),(.0,4.175,.204)]
             if not far else [(0,.194,.311),(0,4.196,.215)],'BgAg',.24,.069)
    oval('锚环',0,4.381,.621,.621,.159,'CAnG',detail(14,8),.226,.053)
    with frame((0,0,3.277),twist(Z,.823)):
        ring('横杆',[(-1.224,.12),(-1.063,.168),(-.945,.131),(.945,.131),(1.063,.168),(1.224,.12)]
             if not far else [(-1.179,.158),(1.179,.158)],detail(['g','B','A','B','g'],'g'),detail(7,4),axis=X)
    for s in (-1,1):
        sec=[(s*.071,.424,.271),(s*.608,.647,.243),(s*1.126,1.011,.189),
             (s*1.457,1.512,.171),(s*1.579,2.162,.143)]
        panel('锚臂',sec if not far else sec[::2],'CAbg',.194,.053)
        panel('锚爪',[(s*1.549,1.739,.471,0,.217),(s*1.746,2.583,.043,0,.067)],
              'CAnG',bevel=.053)
    if not far:
        # A brass hawser wraps the red stock then works down to the crown.
        tether=[]
        for a in ramp(0,1,24):
            t=a*tau*2.096
            r=.436 if 0<a<1 else .213
            tether.append((r*cos(t),r*sin(t),3.31-2.548*a))
        pipe('铜缆',tether,.073,'G',5,X)

@art('forest','初蕨',41,'214b46 3e916e 96bf54 f3d179')
def fern():
    curl=[(-.409,-.017,.299),(-.906,.673,.278),(-1.154,1.489,.243),(-1.157,2.39,.243),
          (-1.013,3.444,.227),(-.658,4.25,.208),(-.073,4.789,.211),(.758,4.822,.204),
          (1.383,4.326,.195),(1.55,3.706,.181),(1.343,3.136,.158),(.768,2.797,.129),
          (.189,2.967,.124),(-.041,3.442,.123),(.151,3.94,.147),(.573,4.074,.178),(.81,3.769,.187)]
    panel('卷芽',curl if not far else [curl[i] for i in (0,2,4,5,6,7,8,9,10,11,12,14,16)],
                  'BCAg',.204,.057,ends='D')
    for k,(x,z,s,a) in enumerate([(-.789,.557,1,1.738),(-1.083,1.182,-1,.96),
            (-1.146,1.331,1,1.579),(-1.141,1.976,-1,.802),(-1.156,2.197,1,.901),
            (-1.109,2.817,-1,.726)]):
        if far and k in [1,4]:continue
        with frame((x,0,z),twist(Z,.357 if s>0 else -.408)):
            spine=[]
            for t in ramp(0,1,detail(5,3)):
                w=.033+sin(t*pi)**.816*.314*a
                spine.append(((a*s*t,t*t*.387*s,.261*t+a*.536*t*t),
                              vec([-.182*s,-.748,.918])*w,vec([-.015,.387,.371])*w))
            leaf('羽片 '+str(k+1),spine,'gCBA')
    if not far:
        pipe('叶轴',[(x,-.19,z) for x,z,w in curl[:-1]],.049,'D',4)

@art('red','织光',-39,'633557 c44357 ec8861 ffcc85')
def weaving():
    # Alternating over / under offsets give each thread its own cast
    # shadow. The ends curve outward to leave a serrated silhouette.
    for i in range(3):
        a=i-1
        path=[(.917*a,-.027,.261,0,.181)]
        for k in range(5):
            z=1.062+k*.907
            path.append((a*.983+.289*sin(.944*k),z,.272,
                        .264 if (i+k)%2 else -.264,.127))
        path.append((a*1.407-.211,5.259+.281*cos(i*2.891),.219,.091*a,.12))
        panel('经线 '+str(i+1),path,
              'Agbc' if i==1 else 'BgAc',bevel=.051)
    for k in range(5):
        path=[]
        for i in range(-1,4):
            h=-.264 if (i+k)%2 else .264
            path.append(((i-1)*.983+.289*sin(.944*k),1.062+k*.907+.237*sin(1.617*i)*(i in (-1,3)),
                         .231,h,.127))
        panel('纬线 '+str(k+1),path[::2] if far and k in (1,3) else path,
              ('CAgD' if k%2 else 'DgAC'),bevel=.041)

@art('lodge','雪线',44,'433952 a43f3f f08a53 ffdb86')
def alpine():
    # Folded mountain faces. The bright snowline steps down the flanks,
    # and a cut of sunlight advances from one crag to the next.
    for k,(x,y,h,lean,r,d) in enumerate([(-.637,.213,3.441,-1.009,1.367,.646),
          (.033,.078,5.319,-.163,1.886,.769),(.647,-.482,3.054,1.026,1.434,.613)]):
        rows=[]
        for f,size in detail([(0,.506),(.201,1),(.427,.849),(.713,.501),(.738,.473),(1,.031)],
                             [(0,.503),(.261,1),(.715,.527),(1,.033)]):
            row=[]
            profile=detail([(-1,.091),(-.6,-.954),(-.187,-.669),
                            (.227,-1),(.714,-.668),(1,-.036),(.593,.588),(-.322,.747)],
                           [(-1,.037),(-.524,-.93),(.39,-.719),(1,-.148),(.03,.678)])
            for i,(u,v) in enumerate(profile):
                z=h*f-.026
                if .701<f<.804:z+=.211*cos(2.937*i+.419*k)
                xx=x+r*size*u+lean*f
                yy=y+d*size*v
                row.append((xx,yy,z))
            rows.append(row)
        loft('山脊 '+str(k+1),rows,lambda j,i:
             ('i' if i%3 else 's') if j==detail(4,2) else
             ('D' if not far and j==3 else ('ABCABbcA','BCbCBBAA','AbCBBCBC')[k][i]),ends='i')
    if not far:
        # Mist continues across the lower saddle and wraps around the ridge.
        panel('云缝',[(-1.734,1.239,.043,-.361),(-1.196,1.538,.132,-.476),
                      (-.659,1.526,.171,-.727),(.043,1.762,.129,-1.071),
                      (.761,1.579,.131,-1.174),(1.379,1.893,.108,-.968),
                      (1.974,1.945,.049,-.913)],'DCbg',.184,.056)
        gem('晨光',(.941,.349,4.026),.719,'D',10)
    else:
        gem('晨光',(.941,.349,4.026),.743,'D',6)
