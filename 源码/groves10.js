// Planting on relinquished lots only. gradeTowns10 calls this hoisted
// function while its four-metre earthwork grid is still writable.
function groveFree10(q,x,z,gap){
 const {abs,max,hypot}=Math;
 const near=(p,w=0,d=w)=>p&&abs(p.x-x)<(p.rx||w)+gap&&abs(p.z-z)<(p.rz||d)+gap;
 if(near(q.ravine)||near(q.eastCourt)||near(q.sideSquare))return false;
 if(q.mall&&GalleriaPlan10.reserved(q,x,z,gap))return false;
 for(const b of q.centres)if(near(b,29,24))return false;
 for(const b of q.buildings)if(near(b)||near(b.aw))return false;
 for(const p of q.parks)if(near(p,8.82))return false;
 for(const p of q.courts||[])if(near(p,q.sx*.5,q.sz*.5))return false;
 for(const r of q.streets){
    const u=r.orientation?x:z,v=r.orientation?z:x;
    if(u<r.a-gap||u>r.b+gap)continue;
    if(abs(v-r.cross-r.bend(u))<r.width*.5+gap)return false
 }
 if(typeof Elevated10!=='undefined'&&Elevated10.reserved(x,z,gap))return false;
 if(typeof TownWays10==='function'&&TownWays10.reserved(x,z,gap))return false;
 return true
}
function gradeGroves10(q,change){
 const {abs,min,max,hypot,sin,cos,floor,round,PI}=Math;
 const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
 const hill=(u,v,a,b,r,d,tilt=0)=>{
    const x=(u-a+tilt*(v-b))/r,z=(v-b)/d;
    return max(0,1-x*x-z*z)**2
 };
 for(const plot of q.groves||[]){
    const {x,z,rx,rz,shape}=plot;
    const seed=round(x*43)+round(z*71)+q.index*727;
    const rnd=t=>{let i=Math.imul(seed+t*31337,0x6c8e9cf5);i=Math.imul(i^(i>>>16),0x7feb352d);return ((i^(i>>>15))>>>0)/4294967296};
    const urban=q.dense,outer=hypot((x-q.x)/q.w,(z-q.z)/q.d);
    const open=outer<.481||rnd(31)<(urban?.145:.093);
    const woods=!open&&(q.style===7||outer>.672&&rnd(3)>.12);
    const meadow=open||(!woods&&rnd(51)<.43);
    // Local u runs along a frontage, v looks back to its nearer street.
    let c=rx>=rz?1:0,s=c?0:1,front=Infinity;
    for(const r of q.streets){
       if(!!r.orientation!==!!c)continue;
       const t=c?x:z,d=r.cross+r.bend(t)-(c?z:x);
       if(t<r.a||t>r.b||abs(d)>=front)continue;
       front=abs(d);if(c)c=d<0?-1:1;else s=d<0?-1:1
    }
    const a=max(rx,rz),b=min(rx,rz);
    const sign=rnd(7)>.5?1:-1;
    // Longer, asymmetric ridges near the wild edge. In the centre the
    // cross slope is low enough to leave broad sightlines down the street.
    const height=(open?.681:woods?3.88:meadow?1.79:2.754)*(.732+.511*rnd(11));
    const rise=rnd(23)*.67-.334,skew=rnd(62)*.903-.451;
    const arc=(t)=>b*(.241+.167*sin(PI*(t+rise))+.117*sin(2*PI*t+skew));
    const info=plot.relief10={c,s,a,b,seed,open,woods,meadow,outer,rise,skew,sign,top:0,low:0,changed:0};
    const grid=new Map(),stride=8192,off=(u,v)=>round(u*.25)*stride+round(v*.25);
    change(x,z,rx,rz,(X,Z,base)=>{
       // A changed knot influences all four of its neighbours. Keep the
       // entire interpolation footprint inside the relinquished parcel.
       if(abs(X-x)>=rx-4.015||abs(Z-z)>=rz-4.015||!groveFree10(q,X,Z,5.77))return base;
       const u=((X-x)*c-(Z-z)*s)/a,v=((X-x)*s+(Z-z)*c)/b;
       const cx=rise*.769+.097*sign;
       const ridge=hill(u,v,cx,-.168,1.039,.799,skew);
       const second=hill(u,v,-.472*sign,.218,.608,.585,-skew);
       const spur=hill(u,v,.392*sign,.067,.598,.90,.281*sign);
       const glen=hill(u,v,-.131,.177,.779,.421,-.683*sign);
       const toe=hill(u,v,.004,-.092,1.134,.959,0);
       const fold=shape===0?.92*ridge+.358*second:
          shape===1?.76*spur+.924*second+.166*toe-.253*glen:
          shape===2?.838*ridge+.412*spur-.439*glen:
          shape===3?.894*second+.718*spur+.311*ridge-.489*glen:
          shape===4?1.104*ridge+.278*toe-.191*second:.484*ridge+.778*spur+.442*second;
       const edge=smooth((a-abs(u*a)-3.22)/4.81)*smooth((b-abs(v*b)-3.21)/4.393);
       const valley=.146*(1-smooth(abs(v*b-arc(u))/2.731));
       const raw=height*(fold+.147*toe-valley)*edge;
       const lift=max(min(raw,4.672),min(0,.796-q.y-base),-.948);
       grid.set(off(X,Z),{lift});return base
    });
    // Limit a single step between neighbours even when a road reservation
    // clipped a ridge. A change never propagates beyond the private grid.
    for(let i=0;i<3;i++)for(const [id,p] of grid){
       for(const d of [1,-1,stride,-stride]){
          const h=grid.get(id+d)?.lift||0;
          p.lift=max(h-2.48,min(h+2.48,p.lift))
       }
    }
    change(x,z,rx,rz,(X,Z,y)=>{
       const h=grid.get(off(X,Z))?.lift||0;
       if(abs(h)<.012)return y;
       info.changed++;
       info.top=max(info.top,h);info.low=min(info.low,h);
       return y+h
    })
 }
}


// No terrain overlay, actor or stand-in tree is used to form a hill.
// Short paths are clipped to the province triangulation. The shared
// vegetation pass handles trunks and leaf crowns after the new sites.
const Groves10=(()=>{
 'use strict';
 const city=Boroughs10,{hash,smooth:S,lerp:L,plain,brushed:metal,ipe:wood,oak,travertine:stone,wool,luminous:lit}=R8;
 const root=R8.group('街畔 · 退绿林地',scene),lots=[],stops=[];
 const plants=landscapeGroup('城中林地'),sides=[-1,1];
 const tally={paths:0,trees:0,stones:0,picnics:0,seats:0,understory:0,knots:0};
 const grey=0x344848,brass=0xb99364,teak=0xa6805b,cream=0xe7e1c9,glow=0xffd9a4;
 const earth=[0xc0b399,0xbbac91,0xad9d83,0xc8b89b,0xadac99,0xb4a78d];
 const matrix=(x,y,z,a,scale=1)=>new T.Matrix4().makeRotationY(a).scale(new V(scale,scale,scale)).setPosition(x,y,z);
 const dist=(p,t)=>hypot(p.x-t.x,p.z-t.z);
 function model(tag,construct){
    const root=new T.Group(),m=R8.model(root,false);construct(m);m.end();
    for(const o of root.children)o.geometry.name=tag;
    return root.children
 }
 const scatter=(spec,M,start,end,tint=0xffffff,shadow=false)=>{
    for(const o of spec)plants.add(o.geometry,o.material,M,tint,start,end,shadow)
 };
 const ground=(x,z)=>({x,z,y:groundY(x,z)});
 const axis=(x,z,theta,side,front)=>[x+cos(theta)*side+sin(theta)*front,z-sin(theta)*side+cos(theta)*front];
 // Blades have a folded midrib and a drooping second segment. Flower
 // heads use tapered petals on bent stems, with independent warm tones.
 function clump(style,dense){
    return model(['灯芯草','草甸鸢尾','林下白花','铜叶蕨'][style],m=>{
       const rnd=(i,t)=>hash(i*39+27*t+style,293+style*7);
       const total=dense?style===3?29:21:10;
       const tint=[[0x769053,0x506d35,0xa1a564],[0x648345,0x476641,0x86a159],
          [0x567746,0x7b944f,0x51693b],[0x638555,0x35593b,0x829650]][style];
       for(let j=0;j<total;j++){
          const a=j*2.3997+.46*rnd(j,1),dx=cos(a),dz=sin(a),e=(j+.42)/total;
          const r=(.284+.617*sqrt(e))*(.636+.371*rnd(j,8));
          const h=(.912-.522*e)*(.738+.342*rnd(j,4))*(style===3?1.32:1);
          const width=(style===0?.041:style===3?.165:.108)*(.548+.671*rnd(j,7));
          const p=(u,w,v)=>[dx*r*u-dz*w*width,v*h,dz*r*u+dx*w*width];
          const foot=p(.094,0,-.14),tip=p(1,0,style===0?.817:.55);
          const left=p(.63,-1,.924),right=p(.61,1,.874),vein=p(.592,0,1.058);
          const col=tint[j%3];
          if(dense){
             m.face(foot,left,vein,foot,col);
             m.face(foot,vein,right,foot,col);
             m.face(left,tip,vein,left,col);
             m.face(right,vein,tip,right,col)
          }else m.face(foot,left,tip,right,col)
       }
       const blossom=style===1||style===2;
       if(!blossom)return;
       for(let i=0;i<(dense?8:4);i++){
          const a=i*2.391,x=.37*cos(a),z=.421*sin(a),h=.668+.296*rnd(i,7);
          const c=style===2?[0xffefd0,0xedddb9,0xeed6b6][i%3]:[0xaa739e,0xca817c,0xd396a1][i%3];
          const p=[x,h,z];
          if(dense){
             const b=[.484*x,h*.62,.45*z];
             m.face([.206*x,-.07,.24*z],[b[0]+.018,b[1],b[2]],p,b,0x7d8d47);
             for(let j=0;j<5;j++){
                const t=a+j*TAU/5,dx=.081*cos(t),dz=.081*sin(t);
                m.face(p,[x+.57*dx-.39*dz,h+.028,z+.57*dz+.39*dx],[x+dx,h+.067,z+dz],
                   [x+.613*dx+.31*dz,h+.031,z+.613*dz-.31*dx],c)
             }
          }else m.face([x-.089,h,z],[x,h+.101,z-.045],[x+.096,h,z],[x,h-.03,z+.109],c)
       }
    })
 }
 const tufts=Array.from({length:4},(_,i)=>[clump(i,true),clump(i,false)]);
 const rockMat=new T.MeshPhongMaterial({map:boulders.paint.stone,normalMap:boulders.paint.stoneN,shininess:21,specular:0x343938});
 rockMat.name='城中林地 · 片麻岩';
 const strata=['stone1L','stone3L','stone5L'].map(name=>{
    const g=boulders.geo[name];g.computeBoundingBox();
    return {g,low:horizonLOD9.stone(g),size:g.boundingBox.getSize(new V()),centre:g.boundingBox.getCenter(new V())}
 });
 // One long bench and one compact picnic table. The legs extend into the
 // earth at each end. A landing always stays on the actual garden path.
 function furniture(picnic,detail){
    return model(picnic?'野餐间 · 白瓷与藤编':'松荫座 · 青铜扶手',m=>{
       const plank=(x,y,z,w,h,d,c,mat=wood)=>m.panel(x,y,z,w,h,d,c,mat);
       const x=picnic?-.556:0;
       const w=picnic?1.927:2.776;
       if(!detail){
          for(let e of sides){
             plank(x+e*w*.393,.056,.024,.161,.942,.58,grey,metal);
             plank(x+e*w*.393,.608,-.254,.126,.839,.107,grey,metal)
          }
          plank(x,.447,0,w,.112,.691,teak);
          plank(x,.83,-.318,w,.463,.103,teak);
          if(picnic){
             plank(1.019,.093,.015,.432,1.186,.443,grey,metal);
             plank(1.019,.756,.015,1.019,.157,.923,0xc3aa82,oak)
          }
          plank(x-w*.47,.657,.029,.058,.068,.638,brass,metal);
          plank(x+w*.47,.657,.029,.058,.068,.638,brass,metal);
          plank(x,.381,.279,w*.76,.029,.041,glow,lit);
          return
       }
       for(let j=0;j<6;j++)plank(x,.518,(j-2.5)*.107,w,.029,.098,0xc8a579,wood);
       for(let j=0;j<4;j++)plank(x,.687+j*.109,-.254,w,.097,.029,0xc7a579,wood);
       for(let e of sides){
          m.panel(x+e*w*.243,.596,.052,w*.451,.133,.559,e<0?cream:0x719691,wool,.048);
          m.panel(x+e*w*.243,.826,-.144,w*.432,.437,.167,e<0?0x8b9d76:0xd2c1a1,wool,.064,[-.137,0,0]);
          for(let k of sides)m.pole([x+e*w*.47,.491,.242*k],[x+e*w*.47,.695,.242*k],.02,brass,metal,6)
       }
       if(!picnic)return;
       plank(1.019,.844,.021,.829,.022,.71,cream,wool);
       for(let j of [-1,1]){
          const u=1.069+.201*j;
          m.disc(u,.872,.214,.149,.03,cream,plain,14);
          m.disc(u,.957,.214,.088,.155,0xe3ddd0,plain,16);
          m.disc(u,1.036,.214,.075,.007,0x71503a,plain,14);
          m.hoop(u+.091,.962,.214,.051,.011,cream,plain,'z',12)
       }
       plank(1.023,.97,-.141,.47,.229,.247,teak,oak);
       for(let j=0;j<5;j++)plank(1.023,.873+j*.047,-.141,.484,.017,.261,0xdbc197,oak);
       m.pipe([[.831,1.057,-.142],[.92,1.302,-.142],[1.139,1.302,-.142],[1.219,1.057,-.142]],.017,0xd3a967,wood,5,12);
       for(let j=0;j<3;j++)m.bulb(.907+j*.117,1.105,-.136,.062,.066,.061,j?0xd9834d:0xab545a,plain)
    })
 }
 const benches=[false,true].map(i=>[furniture(i,false),furniture(i,true)]);
 // Clip each garden stone against both halves of the province grid. This
 // keeps paths tangent across a ridge or a hollow, including at dusk.
 const lerpXZ=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 function clip(points,nx,nz,h){
    const out=[];let p=points.at(-1);
    if(!p)return out;
    let last=p[0]*nx+p[1]*nz-h;
    for(const q of points){
       const d=q[0]*nx+q[1]*nz-h;
       if((last>=0)!==(d>=0))out.push(lerpXZ(p,q,last/(last-d)));
       if(d>=0)out.push(q);
       last=d;p=q
    }
    return out
 }
 function drape(kit,q,poly,tone,h=.026){
    let xl=Infinity,xr=-Infinity,zl=Infinity,zr=-Infinity;
    for(const [x,z]of poly){xl=min(xl,x);xr=max(xr,x);zl=min(zl,z);zr=max(zr,z)}
    const pt=([x,z])=>[x-q.x,groundY(x,z)-q.G+h,z-q.z];
    for(let x=Math.floor(xl*.25)*4;x<=xr;x+=4)for(let z=Math.floor(zl*.25)*4;z<=zr;z+=4){
       let cell=clip(clip(clip(clip(poly,1,0,x),-1,0,-x-4),0,1,z),0,-1,-z-4);
       if(cell.length<3)continue;
       for(let e of sides){
          const part=clip(cell,e,-e,e*(x-z));if(part.length<3)continue;
          const a=pt(part[0]);
          for(let j=1;j+1<part.length;j+=2)
            kit.face(a,pt(part[j]),pt(part[j+1]),j+2<part.length?pt(part[j+2]):a,tone,stone)
       }
    }
 }
 function retreat(q,seat){
    const {x,y,z,yaw,aim,tea}=seat,label=q.name+(tea?' · 野餐坡':' · 山风长椅');
    const s={kind:'townSeat',title:label,portrait:false};
    s.buttons=[['KeyC',()=>s.portrait?'远望':tea?'看野餐篮':'看林荫道',()=>{s.portrait=!s.portrait;s.pan=s.tilt=0}],
      ['Space','留影',()=>Trips.snapshot(label),'main'],['KeyE','起身',()=>Trips.leave(true)]];
    s.tick=(dt,a)=>{
       s.pan+=a.h*dt;s.tilt=clamp(s.tilt+a.v*dt,-.95,.851);
       Trips.status(label,'拖动环顾 · C 换取景方向 · 空格留影')
    };
    s.lens=()=>{
       if(!s.portrait)Trips.camera(x,y+1.289,z,yaw+s.pan,-.147+s.tilt,63);
       else Trips.camera(aim.x,aim.y+1.476,aim.z,aim.yaw+s.pan,aim.pitch+s.tilt,tea?48:64)
    };
    return Trips.begin(s)
 }

 const glowPost=model('园径 · 遮光矮灯',m=>{
    m.panel(0,.267,0,.111,.892,.111,grey,metal);
    m.panel(0,.769,0,.141,.133,.144,glow,lit);
    m.panel(0,.851,0,.216,.046,.216,brass,metal);
    m.panel(0,.634,0,.157,.032,.157,brass,metal)
 });
 const mask=new Map(),cellKey=(x,z)=>Math.floor(x/36)*2048+Math.floor(z/36);
 function reserve(x,z,r=0){
    const group=mask.get(cellKey(x,z));
    if(group)for(const p of group)if(abs(x-p.x)<p.rx+r&&abs(z-p.z)<p.rz+r)return true;
    return false
 }
 function garden(q,lot,m){
    const {x,z,rx,rz,relief10:h}=lot;
    if(!h?.changed)return;
    const {a,b,c,s,seed,open,woods,meadow,rise,skew,sign}=h;
    const rand=(i,j=0)=>hash(seed+i*29+47*j,767+i*17+j);
    const pos=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    const place=(u,v)=>ground(...pos(u,v));
    const occupied=[],shrubs=[],trees=[],stones=[],lanterns=[],path=[],spine=[];
    const entry=[];
    const item={q,lot,trees,stones,lanterns,path,spine,entry};lots.push(item);
    tally.knots+=h.changed;
    const key=cellKey(x,z);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
       const k=key+2048*i+j;if(!mask.has(k))mask.set(k,[]);mask.get(k).push(lot)
    }
    const free=(p,pad=1)=>{
       if(abs(p.x-x)>rx-pad||abs(p.z-z)>rz-pad)return false;
       if(!groveFree10(q,p.x,p.z,pad+.842)||Footbridge10.reserved(p.x,p.z,pad+1.115))return false;
       if((walls.get(locKey(p.x,p.z))||blank).some(r=>r.top>p.y+.1&&r.bottom<p.y+2.48&&hit(r,p.x,p.z,pad)))return false;
       return true
    };
    const clear=(p,r)=>!occupied.some(o=>dist(o,p)<o.r+r);
    const passages=p=>spine.every(t=>dist(t,p)>t.w+1.012)&&entry.every(t=>dist(t,p)>2.136);
    const stake=(p,r)=>occupied.push({x:p.x,z:p.z,r});
    const aspect=(p,r=.472)=>{
       const x=p.x,z=p.z;
       const a=groundY(x+r,z)-groundY(x-r,z),b=groundY(x,z+r)-groundY(x,z-r);
       return hypot(a,b)/(r*2)
    };
    // A cross-contour footpath through the clearing. Its endpoints
    // stop before the public pavement. Keep the woodland floor open
    // for a similar walk even where the garden has no hard paving.
    const route=v=>place(a*.876*v,b*(.209+.183*sin(PI*(v+rise))+.128*sin(2*PI*v+skew)));
    const seats=woods?.298:open?.184:.366;
    const ledge=rand(831)<seats,drawPath=ledge||rand(756)<(meadow?.283:.21);
    const steps=Math.ceil(1.754*a/(open?.896:1.124));
    for(let j=0;j<=steps;j++){
       const t=j/steps*2-1,p=route(t),v=route(t-.002),u=route(t+.002);
       p.a=Math.atan2(u.x-v.x,u.z-v.z);
       p.w=(open?.913:.776)+.084*cos(t*4.23+skew);
       spine.push(p)
    }
    // A wooded cul-de-sac can keep part of a former parcel as a verge.
    // Trim the trail at that edge without closing the rest of the slope.
    let lo=0,start=0,end=0;
    for(let j=0;j<=spine.length;j++){
       if(j<spine.length&&free(spine[j],.713))continue;
       if(j-lo>end-start){start=lo;end=j}
       lo=j+1
    }
    spine.splice(end);if(start)spine.splice(0,start);
    if(spine.length){
       const p=spine[spine.length>>1];
       const u=(p.x-x)*c-(p.z-z)*s,v=(p.x-x)*s+(p.z-z)*c;
       for(let i=0;i<8;i++)entry.push(place(u,L(b-.588,v,i/7)))
    }
    if(drawPath&&spine.length>=6){
       const pale=earth[(lot.shape+q.index)%earth.length];
       const tone=new T.Color(pale).multiplyScalar(.953+.099*rand(317));
       for(const p of spine)path.push(p);
       const edge=(p,e)=>axis(p.x,p.z,p.a,p.w*e,0);
       for(let i=0;i<path.length-1;i++){
          const p=path[i],t=path[i+1];
          const u=edge(p,-1),v=edge(p,1),a=edge(t,-1),b=edge(t,1);
          const seam=open?.032:.019;
          drape(m,q,[lerpXZ(u,a,seam),a,b,lerpXZ(v,b,seam)],tone)
       }
       tally.paths++
    }
    // A steep or narrow place stays a garden. Any bench that passes is
    // supported at both ends, with a level, unoccupied standing position.
    if(ledge&&path.length>=9){
       const candidates=[];
       for(let j=4;j<path.length-4;j++)for(let e of [-1,1]){
          const p=path[j],theta=p.a+(e>0?-PI*.5:PI*.5);
          const at=(u,v)=>ground(...axis(p.x,p.z,theta,u,v-1.931));
          const centre=at(0,0);
          if(!free(centre,1.842)||entry.some(t=>dist(t,centre)<2.137))continue;
          const ends=[at(-1.514,.464),at(1.514,.464),at(-1.514,-.471),at(1.514,-.471)];
          const base=min(...ends.map(a=>a.y),centre.y),top=max(...ends.map(a=>a.y),centre.y);
          if(top-base>.638||abs(p.y-centre.y)>.655)continue;
          if(ends.some(a=>!free(a,.349)))continue;
          const score=.22*abs(j/path.length-.5)+.721*(top-base)+.54*abs(p.y-centre.y)+.163*rand(j+341,e);
          candidates.push({p,theta,centre,base,top,score})
       }
       candidates.sort((a,b)=>a.score-b.score);
       if(candidates.length){
          const {p,theta,centre,base,top}=candidates[0],tea=rand(699)<.565;
          const y=L(base,top,.512),M=matrix(centre.x,y,centre.z,theta);
          const [primary,detail]=benches[Number(tea)];
          scatter(primary,M,0,193);scatter(detail,M,0,62);
          const local=(u,v)=>axis(centre.x,centre.z,theta,u,v);
          const [bx,bz]=local(tea?-.556:0,0);
          block(bx,bz,tea?1.948:2.79,.747,theta/rad,base-.126,y+1.064,'bench');
          if(tea){
             const [u,v]=local(1.018,.011);
             block(u,v,1.027,.931,theta/rad,base-.146,y+.844,'table')
          }
          const [a1,a2]=local(tea?-.114:.223,tea?1.012:1.842);
          const [b1,b2]=local(tea?1.023:-3.91,tea?-.077:2.446);
          const aim={x:a1,y,z:a2,yaw:Math.atan2(b1-a1,a2-b2),pitch:tea?-.303:-.119};
          const seat={x:bx,y,z:bz,yaw:PI-theta,aim,tea,p};
          const act=R8.action(p.x,p.y,p.z,2.115,tea?'林间野餐 · 坐下看景':'树下长椅 · 休息留影',()=>retreat(q,seat),()=>abs(P.y-p.y)<.931&&!state.travel,.166);
          item.seat=seat;item.action=act;stops.push(item);
          if(tea)tally.picnics++;else tally.seats++;
          stake(centre,2.198)
       }
    }
    if(path.length){
       for(let j of [2,path.length-3]){
          const u=path[j],e=j===2?1:-1;
          const p=ground(...axis(u.x,u.z,u.a,(u.w+.36)*e,0));
          if(!free(p,.278)||!clear(p,.365)||aspect(p)>.711)continue;
          const M=matrix(p.x,p.y,p.z,u.a);
          scatter(glowPost,M,0,139);stake(p,.582);lanterns.push(p);
          block(p.x,p.z,.153,.154,u.a/rad,p.y-.084,p.y+.876,'post');
          Skyline9.lamp(p.x,p.y+.771,p.z,.341,.173,.722)
       }
    }
    // Bands of different ages follow the two shoulders. Most sites
    // keep a generous sector facing the street entirely free of crowns.
    const count=open?2+Math.floor(rand(13)*2):woods?6+Math.floor(rand(13)*5):4+Math.floor(rand(13)*3);
    for(let j=0;j<63&&trees.length<count;j++){
       const u=rand(j,67)*1.81-.905;
       const v=(j%5===2&&woods?.59+.29*rand(j,91):-.834+.738*rand(j,91));
       const p=place(a*u,b*v);
       if(!passages(p)||!free(p,1.391)||!clear(p,1.92)||aspect(p)>.883)continue;
       // Reject unsuitable sites before staking out a garden, so an
       // approach clearance never leaves an invisible or full-size tree
       // in the planting plan. Try the next position on the same slope.
       const mature=(woods?6.26:open?4.115:5.46)+(woods?6.51:open?2.89:4.273)*rand(j,85);
       const size=Airport10.treeHeight(p.x,p.y,p.z,mature);
       if(!size||!groveFree10(q,p.x,p.z,size*.343+1.53))continue;
       if(q.trees.some(([x,z])=>(x-p.x)**2+(z-p.z)**2<22.89))continue;
       if(q.lights.some(([x,z])=>(x-p.x)**2+(z-p.z)**2<9.73))continue;
       const species=(lot.shape+j+q.index)%4;
       // parkTrunks is the common input to streetTree(), which applies
       // the airfield profile once. Keep its seed height unscaled.
       city.parkTrunks.push([p.x,p.z,mature,species,p.y]);
       trees.push({...p,size,species});tally.trees++;stake(p,1.872+.533*rand(j,86))
    }
    // Weathered outcrops reuse the island scan and its actual UV seams.
    // A lightly buried base follows the gradient instead of balancing on
    // the crest. Tall stones have their own ground-level collision box.
    const nRock=open?0:woods?1+Math.floor(rand(181)*4):Math.floor(rand(134)*3);
    for(let j=0;j<18&&stones.length<nRock;j++){
       const p=place((rand(713,j)-.5)*a*1.532,(rand(411,j)-.52)*b*1.537);
       if(!passages(p)||!free(p,1.327)||!clear(p,.964)||aspect(p)>.528)continue;
       const type=strata[(j+lot.shape)%3],r=.483+.759*rand(j,73),h=r*(.581+.541*rand(33,j));
       const a0=TAU*rand(j+41,18),span=.758+.322*rand(j,974);
       const M=matrix(p.x,p.y+.164*h,p.z,a0);
       M.scale(new V(2*r/type.size.x,1.636*h/type.size.y,2*r*span/type.size.z));
       M.multiply(new T.Matrix4().makeTranslation(-type.centre.x,-type.centre.y,-type.centre.z));
       const tint=color(0xcec4b4,.783+.314*rand(34,j));
       plants.add(type.g,rockMat,M,tint,0,38,false);
       plants.add(type.low,rockMat,M,tint,38,188,false);
       const rx=r*1.581,rz=r*span*1.535;
       block(p.x,p.z,rx,rz,a0/rad,p.y-.526*h,p.y+.816*h,'rock');
       stones.push({...p,rx,rz,h});stake(p,r);tally.stones++
    }
    const want=open?8:woods?18:15;
    for(let j=0;j<46&&shrubs.length<want;j++){
       const stem=trees.length&&j%4===0?trees[j%trees.length]:null;
       const angle=TAU*rand(j,49);
       const p=stem?ground(stem.x+1.16*sin(angle),stem.z+1.16*cos(angle)):
         place((rand(j,68)-.5)*a*1.88,(rand(j,26)-.5)*b*1.844);
       if(!free(p,.731)||aspect(p)>.674||shrubs.some(u=>dist(p,u)<.774))continue;
       if(spine.some(v=>dist(p,v)<v.w+.674)||entry.some(t=>dist(t,p)<.686))continue;
       if(item.seat&&dist(item.seat,p)<1.971||stones.some(o=>dist(o,p)<o.rx*.671))continue;
       const style=meadow&&j%3!==0?1+((j+q.index)%2):woods&&j%3?3:0;
       const size=(open?.442:.562)+(woods?.698:.539)*rand(j,56);
       const M=matrix(p.x,p.y-.051,p.z,angle,size);
       const hue=color(style===3?0xb3d0ba:0xffedde,.763+.329*rand(j,581));
       scatter(tufts[style][0],M,0,29,hue);
       scatter(tufts[style][1],M,29,113,hue);
       shrubs.push(p);tally.understory++
    }
 }
 for(const q of city.towns){
    if(!q.groves?.length)continue;
    const patch=R8.visibility(R8.group(q.name+' · 林间曲径',root,q.x,q.G,q.z),q.x,q.G,q.z,hypot(q.w,q.d)+161);
    const kit=R8.model(patch,false);
    for(const p of q.groves)garden(q,p,kit);
    kit.end()
 }
 const lod=detailCallbacks.length;plants.finish();
 return {root,lots,stops,tally,reserve,update:detailCallbacks[lod]}
})();
partial9.groves=Groves10;
