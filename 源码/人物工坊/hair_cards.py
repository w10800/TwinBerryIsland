"""Tapered strand cards over the editable solid guides, authored in Blender.

The packed linear map contains depth, fibre value, local bend and coverage.
Curves and strips share the head bind and one visible material batch in game.
"""
from studio import *
from math import sin, cos, pi
from random import Random

NAME='海风 · 发丝遮罩'
LANE=128
HEIGHT=192

def coverage():
    tex=bpy.data.images.get(NAME)
    if tex:return tex
    rng=np.random.default_rng(18177)
    pixels=np.zeros((HEIGHT,4*LANE,4),dtype=np.float32)
    y=np.arange(HEIGHT)[:,None]/(HEIGHT-1)
    x=(np.arange(LANE)[None,:]+.5)/LANE
    for lane,count in enumerate([115,54,17,89]):
        block=pixels[:,lane*LANE:(lane+1)*LANE]
        value=np.zeros((HEIGHT,LANE))
        for i in range(count):
            part=(i%5-2)*.142 if lane==3 else 0.
            root=rng.normal(.5,.143)+part*.44
            tip=np.clip(.53+(root-.5)*1.21+rng.normal(0,.07)+part*.36,.06,.94)
            start=rng.uniform(.0,.1)
            end=rng.uniform(.55 if lane!=2 else .73,1.)
            length=(y-start)/(end-start)
            phase=rng.uniform(-2,3)
            center=root+(tip-root)*y+.054*np.sin(4.3*y+phase)+.013*np.sin(9*y+phase)
            width=rng.uniform(.0045,.0136)*(1-.67*y**2)
            alpha=smooth(.004,-.003,abs(x-center)-width)
            alpha*=smooth(.0,.106,length)*(1.-smooth(.77,1.,length))
            alpha*=smooth(.003,.065,x)*smooth(.997,.935,x)
            value+=alpha
            power=rng.uniform(.16,.95)
            slope=np.clip(.5+(np.gradient(center,axis=0)*HEIGHT)*.9,0,1)
            for j,d in enumerate([power,slope],1):
                block[:,:,j]+=alpha*(d-block[:,:,j])
            block[:,:,3]+=alpha*(1-block[:,:,3])
        block[:,:,0]=1.-np.exp(-.34*value)
    tex=bpy.data.images.new(NAME,width=4*LANE,height=HEIGHT,alpha=True,float_buffer=False)
    tex.colorspace_settings.name='Non-Color'
    tex.alpha_mode='CHANNEL_PACKED'
    tex.pixels.foreach_set(pixels.ravel())
    tex.update();tex.pack()
    return tex

def pack():
    tex=bpy.data.images.get(NAME)
    if not tex:return None
    data=np.empty(tex.size[0]*tex.size[1]*4,dtype=np.float32)
    tex.pixels.foreach_get(data)
    return [*tex.size,encode(np.rint(np.clip(data,0.,1.)*255),'u1')]

def card_material(base):
    label=base.name+' · 细丝'
    if bpy.data.materials.get(label):return bpy.data.materials[label]
    mat=paint(label,base['island_rgb'],'strand',.433,0,.59)
    tree=mat.node_tree;bs=tree.nodes['Principled BSDF']
    image=tree.nodes.new('ShaderNodeTexImage');image.image=coverage()
    image.location=(-415,-110)
    tree.links.new(image.outputs['Alpha'],bs.inputs['Alpha'])
    return mat

def ribbon(comb,name,guide,normal,tone,lane=0):
    # Piecewise Hermite along the centre. Four vertices across the strip
    # give it a rolled surface so it remains legible in profile.
    source=np.array(guide,dtype=float)
    steps=4 if comb.key in ('red','blue','host') else 3
    t=np.linspace(0,len(guide)-1,(len(guide)-1)*steps+1)
    curve=np.column_stack([cubic_field(t,np.arange(len(guide)),a) for a in source.T])
    xyz=curve[:,:3]
    tan=np.gradient(xyz,axis=0)
    def unit(a):return a/np.maximum(np.linalg.norm(a,axis=1)[:,None],.00001)
    n=np.asarray(normal,dtype=float)
    if n.ndim>1:n=np.column_stack([cubic_field(t,np.arange(len(guide)),a) for a in n.T])
    side=unit(np.cross(tan,n))
    for j in range(1,len(side)):
        if side[j]@side[j-1]<0:side[j]*=-1
    up=unit(np.cross(side,tan))
    uv=[];points=[];faces=[]
    for j in range(len(xyz)):
        for i in range(4):
            w=i/1.5-1
            points.append(comb.pivot+.001*(xyz[j]+curve[j,3]*(side[j]*w+up[j]*(1-w*w)*.27)))
            uv.append(((lane+.01+i*.98/3)*.25,.004+.992*j/(len(xyz)-1)))
            if j and i:
                k=4*j+i
                faces.append((k-5,k-4,k,k-1))
    obj=from_data(comb.wisps,name,np.array(points),faces,card_material(comb.hair[tone]))
    uv_apply(obj,'发丝',np.array(uv))
    comb.add_part(obj)

def sculpt(c):
    red=c.key=='red';blue=c.key=='blue';bob=c.key=='host'
    r=Random(497 if red else 909 if blue else 623)
    if not (red or blue or bob):
        for s in [-1,1]:
            for j in range(4):
                u=j/3
                p=[(s*23,52,23,4),(s*49,43,23-27*u,10),(s*64,28,12-34*u,11),
                   (s*72,6,-6-31*u,9),(s*63,-26-24*u,-26-20*u,5)]
                ribbon(c,'帽檐碎发',p,(s*.63,0,1),2+j%2,1 if j%2 else 0)
        return
    for s in (-1,1):
        for i in range(9):
            u=i/8
            # Project broad side-swept sheets over the inner sculpt.
            # A broken parting reveals fine roots at varying heights.
            start=(7 if red else 13 if bob else 4)+s*r.uniform(-3,4)
            drop=r.uniform(-10,8)
            lift=r.uniform(-3,6)
            ends=(67+r.uniform(-4,6)) if red else (82+r.uniform(-2,9))
            p=[(start,49+23*u+lift,14-20*u,3),
               (start+s*12,59+30*u+lift,36-15*u,10),
               (s*(36+20*u)+7,57+33*u+drop*.29,42-32*u,12),
               (s*(57+21*u),33+43*u+drop,25-44*u,13),
               (s*(69+17*u),9+41*u+drop,9-73*u,11),
               (s*ends,-26+74*u+drop,0-122*u,5)]
            if s<0:p[2]=(p[2][0],p[2][1]+4,p[2][2]+6,12)
            if red:
                p[3]=(p[3][0],p[3][1]+8,p[3][2],11)
                p[4]=(s*(70+9*u),22+52*u+drop,-9-64*u,10)
                p[5]=(s*(69-10*u),-16+101*u,-14-120*u,4)
            if blue:
                p[1]=(s*11+4,64+25*u+lift,38-6*u,10)
                p[3]=(p[3][0],p[3][1]+5,p[3][2]+6,14)
                p[5]=(s*(73+24*u+lift),-32+104*u+drop,-22-95*u,7)
            normals=[(0,.2,1),(0,.34,1),(s*.29,.44,1),(s*.7,.38,1),(s,.32,.44),(s,.24,-.12)]
            ribbon(c,'鬓侧弧面',p,normals,r.choice([1,2,2,3,3,4]),[1,0,3,0,1,0,3,0,2][i])
        for j in range(6):
            u=j/5
            # Irregular fine temple hair and a few longer fringe tips.
            side=s*(42+r.uniform(-8,8))
            end=side+s*r.uniform(-1,9)
            if red:
                p=[(17+s*4,66,19,2),(s*39,51,39,7),(s*55,28,20,6),
                   (s*(65+4*u),3,11-4*u,5),(s*(69+8*u),-26,9,5),
                   (s*(62+4*u),-53-r.uniform(-6,7),16,4),(s*(66+8*u),-85+u*22,13,2)]
            elif bob:
                p=[(12,53,28,4),(s*45,61,28,15),(s*63,30,18,12),(s*77,3,0,13),
                   (s*(72+17*u),-48,-9,14),(s*(69+19*u),-111-24*u,-22,10)]
            else:
                shift=1 if s<0 else .4
                p=[(s*13,73,32,4),(s*27,64,49,7),(side,49,39,8),
                   (end+s*6,24+u*11,27,6),(end,8+u*21+shift*7,22,4)]
                if j<2 and s<0:
                    p=[(8,70,29,4),(-7,74,43,9),(-23,48,45,9),(-24,28,36,5),(-12-5*u,7+u*11,26,3)]
            ribbon(c,'薄刘海与绒发',p,(s*.31,.0,1),2+j%3,2 if red or j%2 else 1)
        if blue:
            for i in range(9):
                t=i/8
                y=24+51*t
                p=[(s*45,y+7,4,4),(s*69,y+2,0,13),(s*(79+6*t),y-4,-34,12),
                   (s*(88+5*t),y-4,-58,9),(s*(93+r.uniform(-6,8)),y+r.uniform(-12,18),-92,6)]
                ribbon(c,'耳后挑发',p,(s,.14,1),2+i%3,i%3)
        if red:
            for i in range(12):
                u=i/11
                x=-105+s*(7+24*u)
                z=-153-r.uniform(1,24)
                p=[(-47,106,-152,4),(-72+14*s,135,-155,11),
                   (x+9,89,z-3,14),(x-2,28,z,16),
                   (x+r.uniform(-4,14),-31,z+2,17),
                   (x+r.uniform(-19,3),-76,z+2,15),
                   (x+r.uniform(-10,12),-117,z+4,11),
                   (x-17+r.uniform(-16,14),r.uniform(-179,-133),z+r.uniform(-15,14),7)]
                ribbon(c,'马尾 · 松散发梢',p,(s*.31,0,1),r.choice([2,3,3,4]),[0,3,1,2][i%4])
    # Broken contours over crown and silhouette: the lifted ends overlap
    # at different depths, leaving a few gaps between adjacent wisps.
    for sign in (-1,1):
        for j in range(7 if blue else 4):
            u=j/6
            lift=r.uniform(-10,7)
            arc=[(sign*9,73,35,1),(sign*(24+9*u),85+15*u+lift,44-35*u,7),
                 (sign*(47+12*u),79+16*u+lift,33-36*u,8),
                 (sign*(65+23*u),60+19*u+lift,17-35*u,6),
                 (sign*(83+19*u),49+19*u+lift,-14-35*u,4)]
            if not blue:
                arc[-1]=(sign*(78+9*u),40+23*u,-54-43*u,6)
                arc[1]=(sign*28,82+3*u,34-18*u,6)
            ribbon(c,'发旋 · 起伏',arc,(.35*sign,.33,1),3+j%2,1 if j%3==0 else 2)
        if blue:
            for j in range(6):
                u=j/5
                y=31+41*u
                p=[(sign*61,y+3,1,.16),(sign*76,y-2,-20,2.81),
                   (sign*(84+2*u),y-5,-44,2.1),(sign*(94+r.uniform(-4,2)),y+r.uniform(-6,6),-67,.065)]
                c.path('耳上翘梢',p,2+j%2,(sign,.38,.21),.41,5)
        # Individually curved tips leave a finer silhouette than the
        # textured sheets when seen edge on against the sky.
        for j in range(7):
            t=j/6
            offset=sign*(9+t*47)
            h=r.uniform(-5,4)
            path=[(offset,76+16*(1.-t),-10,.21),
                  (offset+sign*8,111-23*t+h,-26,.61),
                  (offset+sign*11,126-27*t+h,-55,.49),
                  (offset-sign*4,116-26*t+h,-96,.44),
                  (offset-sign*18,92-26*t,-124,.055)]
            c.path('冠部 · 逆光绒发',path,2+j%3,(sign*.36,.75,.6),.63,5)
        for j in range(3):
            u=(j+r.uniform(.05,.95))/3
            root=(5 if blue else 9)+sign*13*u
            h=53-5*u+r.uniform(-1,4)
            path=[(root+sign*26,h+20,26,1.1),(root+sign*12,h+16,34,1.44),
                  (root+sign*4,h+5,30,.72),(root+sign*6,h-1,27,.32),
                  (root+sign*10,h-4,24,.039)]
            c.path('发际 · 毛流',path,2+j%2,(.11*sign,0,1),.42,5)
    if blue:
        for i in range(11):
            side=-1 if i<7 else 1
            u=(i%7)/6
            x=side*(15+23*u)+4*sin(i*3.76)
            fall=r.uniform(-5,11)
            p=[(side*4+7,59,23,1.),(side*(13+17*u),66+fall,46-u*10,2.7),
               (x+side*6,44+fall,40-u*6,2.1),
               (x+side*5,22+u*9+fall,33-7*u,.92),
               (x-side*2,12+u*7+fall,30-5*u,.052)]
            c.path('偏分 · 细梢',p,2+i%3,(side*.16,.14,1),.28,6)
    if bob:
        # Continuous under-layer below the bob; the broad ribbons on
        # the outside provide variation without gaps through to the ear.
        pts=[];faces=[]
        for row,(y,w,d,z) in enumerate([(72,66,82,-68),(43,77,91,-70),(3,80,99,-78),
                                      (-42,84,96,-82),(-83,86,94,-85),(-118,75,81,-81)]):
            for j in range(41):
                a=1.01+j*(2*pi-2.02)/40
                pts.append(c.pivot+.001*np.array((w*sin(a),y+(.0 if row<5 else 6*sin(18*a)),z+d*cos(a))))
                if j and row:
                    q=len(pts)-1;faces.append([q-42,q-1,q,q-41])
        obj=from_data(c.locks,'耳下内层',np.array(pts),faces,c.hair[1])
        modifier(obj,'内层细分','SUBSURF',levels=1,render_levels=1)
        c.add_part(obj)
    # Break up the nape in long, overlapping curves instead of stacking
    # horizontal rows. Tuck each root under the occipital under-layer.
    for j in range(17):
        s=j/8-1
        height=r.uniform(-13,12)
        shift=r.uniform(-7,9)
        if blue:
            p=[(s*52+6,85,-126,1),(s*64+8,56+height,-184+32*s*s,11),
               (s*65-5,16+height,-208+35*s*s,9),(s*62-11,-19+height,-203+38*s*s,11),
               (s*49-6,-68+height,-182+28*s*s,7),(s*50+shift,-92+height,-166+26*s*s,2)]
        elif red:
            p=[(s*43+shift,-68+18*s*s,-155+22*s*s,1.6),(s*51,-45+height,-176+27*s*s,10),
               (s*59,-9+height,-192+31*s*s,13),(s*62-7,33+height,-197+34*s*s,14),
               (s*41-19,70+height,-179+27*s*s,13),(-35,103,-160,3)]
        else:
            continue
        if red:
            # Continue the combed surface down to the nape, leaving
            # sparse ends below the opaque lower rim of the scalp.
            c.path('颈后绒发',p,1+j%3,(s,.02,-1),.395,4)
            p=[(x+shift*.5,y+r.uniform(-6,3),z-4.8,w*.97) for x,y,z,w in p]
        ribbon(c,'后枕碎发',p,(s,.04,-1),[1,2,2,3][j%4],2 if j%3==0 else 1)
    if red:
        # Staggered ribbons peel away from the ponytail. Their tight bend
        # and delayed release make the negative spaces visible in profile.
        for i in range(8):
            u=i/7
            p=[(-66,116,-150,2),(-112,102,-156-35*u,8),
               (-131-5*u,63,-171-25*u,9),(-124-13*u,14,-155-46*u,10),
               (-139-6*u,-31,-144-43*u,8),(-139-16*u,-72,-158-22*u,9),
               (-130-18*u,-106,-171+23*u,6),(-134-17*u,-142+47*u,-171-22*u,2)]
            ribbon(c,'马尾 · 散丝',p,(-.44,0,1),2+i%3,2 if i%2 else 1)
    for i in range(16):
        x=i/7.5-1;u=abs(x)
        y=119-33*u*u+r.uniform(-3,4)
        p=[(x*51+5,56-9*u,22-16*u,4),(x*64+6,96-21*u,13-34*u,12),
           (x*70-2,y,-37-29*u,15),(x*65-8,y-6,-99-21*u,15),
           (x*56-12,96-27*u,-144+21*u,12),(x*38-12,40-18*u,-178+17*u,4)]
        if red:p[-1]=(-36,99,-168,4)
        ribbon(c,'顶发与分缝',p,[(x,.46,1),(x,.92,.57),(x,1,.24),(x,1,-.4),(x,.67,-1),(x,0,-1)],
               r.choice([1,2,3,3,4]),[0,1,3,0][i%4])
