"""Seven planting stocks for Double Berry's boulevard beds.
Blender local coordinates in metres, Z up. Leaves, calyces and ray florets
have their own curved silhouettes. No alpha cards or image dependencies.
"""
from math import pi,sin,cos,tau,sqrt
import numpy as np

def vec(p):return np.asarray(p,dtype=float)
X,Y,Z=np.eye(3)
def polar(a):return X*cos(a)+Y*sin(a)
def normalize(q):return q/np.linalg.norm(q)
def rgb(x):return vec([(x>>16)&255,(x>>8)&255,x&255])
def tone(col,k):return np.minimum(255,rgb(col)*k)
def seq(a,b,n):return np.linspace(a,b,n)
def frame(normal):
    v=normalize(normal)
    x=normalize(np.cross(Y if abs(v[1])<.86 else X,v))
    return x,np.cross(v,x),v
def fan(a):return polar(a),polar(a+pi/2)
stocks=[
    ('hosta','玉簪 · 折脉宽叶','779353'),
    ('strap','沿阶草 · 弧带叶','88a661'),
    ('carpet','蔓草 · 匍匐小叶','578454'),
    ('ray','波斯菊 · 舌状花冠','fca8a6'),
    ('spike','鼠尾草 · 对生轮伞','ae90f7'),
    ('lily','萱草 · 喉斑与长蕊','ffb85a'),
    ('cluster','繁星花 · 聚伞花序','ffd2c3')
]

# Pigment 0 is a tintable leaf, 1 a tintable petal, 2 a fixed-colour
# organ such as a stem, anther, calyx or disc. UVs follow the midvein.
class Plant:
    def __init__(self,tier):
        self.tier=tier
        self.points=[];self.faces=[];self.uv=[];self.tint=[];self.role=[]
    def add(self,v,lit,s=0,t=0,r=2):
        self.points.append(v)
        self.uv.append(((s+1)*.5,t))
        self.tint.append(lit);self.role.append(r)
        return len(self.points)-1
    def grid(self,rows):
        for a,b in zip(rows,rows[1:]):
            if len(a)==1:
                self.faces.extend((a[0],b[j],b[j+1]) for j in range(len(b)-1))
            elif len(b)==1:
                self.faces.extend((a[j],b[0],a[j+1]) for j in range(len(a)-1))
            else:
                for j in range(len(a)-1):
                    self.faces.append((a[j],b[j],b[j+1],a[j+1]))
    def profile(self,origin,z,w,cols,n,normal=Z,scale=1):
        # Turn small flower centres, anthers and receptacles.
        rows=[];x,y,a=frame(normal)
        for d,r,col in zip(z,w,cols):
            rows.append([self.add(origin+scale*(a*d+r*(x*cos(tau*i/n)+y*sin(tau*i/n))),
                                   tone(col,1+.043*sin(i*1.97))) for i in range(n)])
        for lo,hi in zip(rows,rows[1:]):
            for j in range(n):self.faces.append((lo[j-1],lo[j],hi[j],hi[j-1]))
        self.faces.append(tuple(rows[-1]));self.faces.append(tuple(reversed(rows[0])))
    def stalk(self,points,radii,n,cols):
        rows=[]
        for k,p in enumerate(points):
            direction=points[min(k+1,len(points)-1)]-points[max(0,k-1)]
            x,y,_=frame(direction)
            rows.append([self.add(p+radii[k]*(x*cos(j*tau/n)+y*sin(j*tau/n)),
                                   tone(cols[k],1+sin(j*1.777)*.085)) for j in range(n)])
        for lo,hi in zip(rows,rows[1:]):
            for j in range(n):self.faces.append((lo[j-1],lo[j],hi[j],hi[j-1]))
    def stem(self,top,bend,leaves=True):
        tier=self.tier
        pts=[-.014*Z,top*.337+bend*.71,top*.714+bend,top]
        if tier==2:
            self.stalk([pts[0],pts[-1]],[.009,.004],3,[0x385126,0x719148])
            return
        if tier==0:
            self.stalk(pts,[.0075,.0057,.0045,.0038],4,[0x294321,0x516835,0x738c38,0x7a9743])
        else:self.stalk(pts,[.008,.007,.006,.0045],3,[0x284021,0x516835,0x738c38,0x7a9743])
        if not leaves:return
        for j in range(3 if not tier else 2):
            a=1.232+2.42*j;origin=pts[1]+(pts[2]-pts[1])*(.18+.32*(j%3))
            u,v=fan(a);l=.097+.032*cos(1.882*j)
            rows=[]
            for t in ([0,.374,.699,1] if not tier else [0,.533,1]):
                w=(.001+.018*sin(pi*t)**.75)*(.942+.363*cos(j))
                c=origin+u*l*t+Z*(.031*t+.036*sin(pi*t*.88))
                rows.append([self.add(c+v*w*s+Z*(.006*s*s*t),
                                 tone(0x6d8947,(.69+.38*t)*(.94-.1*s)),s,t) for s in
                                 ([0] if not t or t==1 else [-1,0,1] if not tier else [-1,1])])
            self.grid(rows)
    def crown(self,which):
        tier=self.tier
        count=([10,9,7],[14,12,9],[13,11,8])[which][tier]
        for j in range(count):
            # Golden-angle phyllotaxis. The outermost tips arch downward
            # while the younger leaves stay close to the dark heart.
            a=2.39996323*j+which*.516
            u,v=fan(a);f=j/([10,14,13][which]-1);phase=sin(2.782*j+.97*which)
            if which==0:
                length=.309-.124*f+.031*phase
                rise=.105+.166*f+.023*cos(1.539*j)
                arch=.075+.033*cos(1.119*j)
                width=.093*(.932+.227*phase)
            elif which==1:
                length=.276-.149*f+.043*phase
                rise=.089+.188*f+.047*cos(1.592*j)
                arch=.123+.036*cos(1.074*j)
                width=.029*(1+.29*phase)
            else:
                length=.255-.111*f+.016*phase
                rise=.074+.091*f+.038*cos(1.53*j)
                arch=.043+.012*cos(1.51*j)
                width=.071*(1+.169*phase)
            rows=[]
            times=([0,.174,.336,.498,.66,.789,.912,1],[0,.181,.342,.49,.635,.828,1],
                   [0,.241,.441,.611,.814,.919,.982,1])[which] if not tier else (
                       [0,.398,.737,1] if tier==1 else [0,.611,1])
            if which==2 and tier==1:times=[0,.467,.821,1]
            for t in times:
                p=length*u*t**1.12+v*((.039+.019*which)*sin(3.687*t)*phase)
                p+=Z*(-.014+t*rise+arch*sin(pi*t))
                swell=[sin(pi*t**1.13)**.683, (.452+.616*sin(pi*t))*(1-t**5),sin(pi*t**1.638)**.576][which]
                w=.0024+width*swell
                row=[]
                for s in ([0] if not t or t==1 else [-1,0,1] if not tier and which==0 and j<5 else [-1,1]):
                    edge=.177*s*s*w if which!=2 else -.226*s*s*w
                    turn=phase*s*t*w*.473
                    ripple=.005*sin(13*t+2*j)*s*t
                    tip=p+v*w*s+Z*(edge+turn+ripple)-u*w*s*s*(.129+.157*sin(6*t))
                    k=(.393+.617*t**.586)*(.787+.151*phase+.183*f)
                    k*=1+.056*cos(j*3.072+s*1.27)
                    base=[0xf5ffde,0xfaffeb,0xe9ffa5][which]
                    row.append(self.add(tip,tone(base,k),s,t,0))
                rows.append(row)
            self.grid(rows)
    def blossom(self,lily):
        tier=self.tier
        top=vec([.046,.032,.308]) if not lily else vec([.06,.013,.342])
        self.stem(top,vec([-.037,.014,0]),not lily)
        x,y,a=frame(vec([.385,-.268,.84]) if not lily else vec([.413,-.531,.781]))
        if tier==2:
            n=8 if not lily else 6
            centre=self.add(top,tone(0xfb9a42,1))
            edge=[]
            for j in range(2*n):
                t=tau*j/(2*n)
                height,reach=(.077,.124) if lily else (.026,.101)
                pt=top+(x*cos(t)+y*sin(t))*reach*(1 if j%2 else .619)+a*height*(1 if j%2 else .734)
                edge.append(self.add(pt,tone(0xffefed,1),0,1,1))
            for j,v in enumerate(edge):self.faces.append((centre,edge[j-1],v))
            return
        count=6 if lily else 9
        for j in range(count):
            t=tau*j/count+.053*sin(j*7.334)
            lateral=x*cos(t)+y*sin(t);across=-x*sin(t)+y*cos(t)
            phase=sin(5.31*j)
            width=(.036+.007*phase) if lily else (.028+.004*phase)
            length=(.126 if lily else .087)*(.948+.085*cos(j*1.914))
            rows=[]
            times=([0,.183,.422,.638,.838,1] if lily else [0,.293,.617,.891,1]) if not tier else [0,.607,1]
            for f in times:
                if lily:
                    w=.001+width*(.05+sin(pi*f)**.627)
                    reach=.003+length*f**1.32
                    rise=-.006+.016*f+.089*sin(2.21*f)-.045*f**4+.013*phase*f
                else:
                    w=.003+width*(.218+.873*sin(2.594*f**1.158)**.699)
                    reach=.008+length*f
                    rise=.001+.029*f+.0095*sin(3.79*f)+.009*phase*f
                p=top+lateral*reach+a*rise+across*.007*phase*f*f
                row=[]
                for s in ([0] if not f or lily and f==1 else [-1,0,1] if not tier else [-1,1]):
                    tip=p+across*w*s+a*w*(.287*s*s+.201*s*phase)
                    tip-=lateral*(.003*sin(t+.81)*s*f+.004*f**7*abs(s))
                    if not lily:tip+=lateral*(.0018*s*s*f**6)
                    q=(.713+.308*f)*(.947+.081*phase-.029*s)
                    pigment=tone(0xfff3f6,q) if f>.2 else tone(0xf9c787,q)
                    row.append(self.add(tip,pigment,s,f,1))
                rows.append(row)
            self.grid(rows)
        if lily:
            if not tier:
                for j in range(4):
                    d=(x*cos(1.571*j)+y*sin(1.571*j))*.024
                    o=top+a*(.118+.012*sin(2.33*j))+d
                    self.stalk([top,o],[.0028,.0019],3,[0xd8862b,0xfde897])
                    self.profile(o,[-.008,.009],[.0033,.0036],[0x883221,0xbc6327],4,normal=a)
            else:self.profile(top,[0,.104],[.0065,.0041],[0xe0801e,0xe2a752],4,normal=a)
        else:
            self.profile(top,[-.009,.013,.021] if not tier else [-.007,.019],
                         [.013,.023,.015] if not tier else [.016,.019],
                         [0xbf571f,0xf7a733,0xfec548] if not tier else [0xb7551c,0xffc429],9 if not tier else 5,a)
        if not tier:self.profile(top,[-.017,-.004],[.006,.019],[0x405326,0x7c9149],7,a)
    def spire(self):
        tier=self.tier
        top=vec([.052,.014,.428])
        bend=vec([-.033,.018,0])
        self.stem(top,bend)
        if tier==2:
            # Offset, stepped inflorescence, not an upright point.
            self.profile(top,[-.214,-.107,-.021],[.027,.047,.015],[0x6d789b,0x978cc3,0xb8b8e8],5)
            for i in range(len(self.role)-15,len(self.role)):
                self.role[i]=1;self.tint[i]=tone(0xfff3ff,.78+.011*(i%15))
            return
        for k in range(6 if not tier else 5):
            f=k/(5 if not tier else 4);e=.507+.467*f
            base=top*e+bend*(.72+.28*(e-.337)/.377 if e<.714 else (1-(e-.714)/.286))
            for j in range(3 if not tier else 2):
                b=k*1.809+j*tau/(3 if not tier else 2)
                u,v=fan(b);rows=[]
                bulb=(1-.482*f)*(.987+.147*cos(1.517*k+j*.77))
                for t in ([0,.523,.841,1] if not tier else [0,.805,1]):
                    w=(.003+.021*sin(pi*t**1.22)**.45+.012*t**5)*bulb
                    p=base+u*.057*t*bulb+Z*(.032*t+.015*sin(3.17*t))*bulb
                    row=[]
                    for s in ([0] if not t else [-1,0,1] if not tier else [-1,1]):
                        p0=p+v*s*w+Z*(.023*s*s*bulb*t)
                        row.append(self.add(p0,tone(0xfff9ff,.81+.206*t+.032*cos(k)),s,t,1))
                    rows.append(row)
                self.grid(rows)
        self.profile(top,[-.014,.008],[.009,.006],[0x6f7845,0x94a853],5)
    def umbel(self):
        tier=self.tier
        p=vec([-.039,.013,.266])
        self.stem(p,vec([.029,-.019,0]),True)
        if tier==2:
            self.profile(p,[-.016,.034,.068],[.047,.098,.049],[0xb6c1be,0xfbffff,0xffffff],6)
            for i in range(len(self.role)-18,len(self.role)):self.role[i]=1
            return
        for j in range(7 if tier==0 else 6):
            count=6 if not tier else 5
            d=tau*j/count;direction=polar(d) if j<count else X*0
            o=p+direction*.066+Z*(.025+.006*sin(j*7) if j<count else .065)
            n=normalize(Z+direction*1.034)
            x,y,a=frame(n)
            if not tier:self.stalk([p,o],[.003,.0021],3,[0x729348,0x809747])
            for k in range(5 if not tier else 4):
                t=k*tau/(5 if not tier else 4)+j*.51
                side=-sin(t)*x+cos(t)*y;lobe=x*cos(t)+y*sin(t)
                rows=[]
                for v in [0,.674,1]:
                    w=.002+.021*sin(v*2.939)**.644
                    row=[]
                    for s in ([0] if not v else [-1,1]):
                        pt=o+side*w*s+lobe*.04*v+a*(.019*v+.007*s*v+.002*cos(k)*v)
                        row.append(self.add(pt,tone(0xfffcf4,.849+.142*v-.036*s),s,v,1))
                    rows.append(row)
                self.grid(rows)
            if not tier:self.profile(o,[-.003,.01],[.004,.005],[0xf1a332,0xffdc85],3,a)
            else:
                i=len(self.points)
                for s in [-1,1]:
                    self.add(p+Y*.005*s,tone(0x688c3a,1))
                    self.add(o+Y*.003*s,tone(0xa7a451,1))
                self.faces.append((i,i+1,i+3,i+2))
    def make(self,index):
        if index<3:self.crown(index)
        elif index==3:self.blossom(False)
        elif index==4:self.spire()
        elif index==5:self.blossom(True)
        elif index==6:self.umbel()
        return self
