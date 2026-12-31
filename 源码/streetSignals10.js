// Municipal details for surveyed intersections. Load after traffic10.
// The live gate is the authority for time and stop position. No vehicle,
// parcel, walking surface or route is replaced here.
const StreetSignals10=(()=>{
 'use strict';
 const {abs,sin,cos,hypot,floor,min,max,PI}=Math;
 const towns=Traffic10.cities,lanes=[],groups=[],supports=[],cells=new Map();
 const white=0xf1ebd9,gold=0xe1b35f,pale=0xddd2bb,dark=0x344752;
 const address=(i,j)=>i*1024+j,cellWidth=104;
 function index(p,type){
   const key=address(floor(p.x/cellWidth),floor(p.z/cellWidth));
   let cell=cells.get(key);
   if(!cell)cells.set(key,cell={signals:[],wells:[],walks:[],warn:[]});
   cell[type].push(p)
 }
 const coordinate=(r,d,v=0,h=0)=>{
   const u=r.cross+r.bend(d)+v,y=r.grade(d)+h;
   return r.orientation?[d,y,u]:[u,y,d]
 };
 // A strip is parameterised by true station and lateral offsets. Respect
 // every bend and change of grade, including the sloped stop approaches.
 function paint(kit,r,a,b,l,z,y,c,glow=0,endL=l,endZ=z){
   if(abs(b-a)<1e-5)return;
   const low=min(a,b),high=max(a,b),knots=r.points(low,high);
   const at=(d,start,end)=>coordinate(r,d,start+(end-start)*(d-a)/(b-a),y);
   for(let i=1;i<knots.length;i++){
     const u=knots[i-1],v=knots[i];
     const A=at(u,l,endL),B=at(u,z,endZ),C=at(v,z,endZ),D=at(v,l,endL);
     if(r.orientation)kit.face(A,B,C,D,c,-1,1,1,glow);
     else kit.face(B,A,D,C,c,-1,1,1,glow)
   }
 }
 function plate(kit,r,d,k,w,l,h,c,glow=0){paint(kit,r,d-l/2,d+l/2,k-w/2,k+w/2,h,c,glow)}
 const face=(kit,p,q,d,lo,hi,c)=>{
   const a=[p[0],p[1]+lo,p[2]],b=[q[0],q[1]+lo,q[2]],u=[q[0],q[1]+hi,q[2]],v=[p[0],p[1]+hi,p[2]];
   if(d>0)kit.face(a,v,u,b,c,-1);else kit.face(b,u,v,a,c,-1)
 };
 // Ramps here are part of the existing flush footway. There is no
 // additional raised collision edge on any crossing or traffic island.
 function landing(kit,t,side){
   const {r,walk:d,R,span}=t;
   const k=side*R,m=side*(R+.318),outside=side*(R+.967);
   const at=(l,p,y)=>coordinate(r,d+l,p,y);
   const width=span*.5;
   const ramp=(a,b,y0,y1)=>{
     const lo=at(-width,a,y0),hi=at(width,a,y0),back=at(-width,b,y1),front=at(width,b,y1);
     if((r.orientation?1:-1)*side>0)kit.face(lo,back,front,hi,pale,-1);
     else kit.face(hi,front,back,lo,pale,-1)
   };
   // The marble edge line ends at the sloping apron on each side.
   const flush=side*(R-.094);
   ramp(side*(R-min(.51,max(.18,R-t.tip-.032))),flush,.013,.049);
   ramp(flush,m,.049,.049);
   // An inlaid ochre warning field behind the low lip and a clear
   // diagonal return, not a line of bollards on the pedestrian axis.
   plate(kit,r,d,side*(R+.616),.613,span-.187,.051,gold);
   for(let j=-3;j<=3;j++)plate(kit,r,d+.284*j,side*(R+.616),.473,.037,.055,0xae8347);
   for(let dir of [-1,1]){
     const end=d+dir*(width+.463),start=d+dir*width;
     paint(kit,r,start,end,min(k,outside),max(k,outside),.048,0xb8ae9e,0,min(k,m),max(k,m));
     const a=at(dir*width,k,.0),b=at(dir*(width+.463),k,.0);
     face(kit,a,b,side*dir*(r.orientation?1:-1),.011,.047,0x8b857b);
     plate(kit,r,end,side*(R+.222),.286,.511,.052,0x605f57);
     for(let i=-1;i<=1;i++)plate(kit,r,end+i*.157,side*(R+.222),.24,.035,.054,0x928d7e)
   }
 }
 function arrow(kit,t){
   const {r,s,n,R,dir,side,gate}=t;
   // Existing pair junctions and ordinary approaches already draw lane
   // arrows. Offset roads put only forward markings at mid-block.
   if(t.ink||n.doubleWay||s.b-s.a<24)return;
   const outer=n.edges.filter(u=>u.motor&&u!==s);
   const through=outer.some(u=>u.road===r);
   const toRight=outer.some(u=>u.road!==r&&(u.prev===n?1:-1)===side);
   const turn=gate?gate.turn:!through||s.shift10&&toRight;
   const d=t.stop-dir*4.772;
   if(d<s.a+2.25||d>s.b-2.25||s.openings?.some(g=>g.a<d+2.37&&g.b>d-2.37))return;
   // A four-lane fallback already has paired chevrons at station 11.4.
   // Add only a missing directional movement, away from those chevrons.
   if(!r.j&&!s.shift10&&!turn)return;
   const centre=R*(R>5?.737:.51);
   const draw=(offset,k)=>{
      const seg=(u,v,l,w,e=l,f=w)=>{
        const a=side*(offset+l),b=side*(offset+w),A=side*(offset+e),B=side*(offset+f);
        paint(kit,r,d+dir*u,d+dir*v,min(a,b),max(a,b),.032,white,1,min(A,B),max(A,B))
      };
      if(k===2){
         // Layout follows a folded return service: stem to the driver's
         // right, return arrow on the median side, no right-turn cue.
         seg(-1.364,.544,.327,.526);
         seg(.544,.912,.327,.526,.08,.247);
         seg(.544,.912,-.526,-.327,-.247,-.08);
         seg(.912,1.08,-.247,.247);
         seg(.045,.544,-.526,-.327);
         seg(-.75,.045,-.451,-.404,-.878,.035)
      }else if(!k){
         seg(-1.48,.158,-.094,.094);seg(.158,1.298,-.472,.472,-.034,.034)
      }else{
         const a=(u,v,l,w,e=l,f=w)=>seg(u,v,k*l,k*w,k*e,k*f);
         a(-1.33,.083,-.491,-.271);a(.083,.371,-.491,-.271,-.27,-.05);
         a(.371,.591,-.27,.187,-.083,.187);
         a(.073,.479,.187,.204,.187,.901);a(.479,.868,.187,.901,.187,.204)
      }
      t.addedArrows++
   };
   if(t.folded&&turn){
      draw(R>5?R*.255:centre,2);
      if(s.shift10&&R>5&&through)draw(centre,0)
   }else{
      draw(centre,turn?(toRight?1:-1):0);
      if(s.shift10&&R>5)draw(R*.247,0)
   }
 }
 function stripe(kit,t){
   const {r,s,side,walk:d,stop,R,ink,n}=t;
   const pair=n.doubleWay&&t.existing,shifted=s.shift10;
   if(s.broad&&t.existing){
      t.span=!n.h.j&&!n.v.j?2.836:2.61;
      t.island=true;return
   }
   if(pair){
      // DoubleWay already supplies a 2.534 m zebra and tactile returns.
      // Its outside stop edge sits 7 mm short of the control point.
      t.span=2.534;return
   }
   const base=ink?(ink.hub ? .932 : 1.096):shifted?1.103:1.096;
   // Reuse the original strip centres. Extend only the two exposed ends
   // so existing ink is never covered with a second coplanar surface.
   const spacing=ink ? .866 : shifted ? .818 : .871,bar=ink ? .418 : shifted ? .366 : .384;
   const N=ink?max(2,floor((R-.286)/spacing)):shifted?4:floor((R-.215)/spacing);
   const color=ink?white:shifted?0xf4edd8:0xede5ca;
   const height=ink?(ink.hub ? .032 : .026):.027;
   const half=min(1.406,abs(stop-d)-.394);
   t.span=half*2;t.tip=N*spacing+bar/2;
   for(let j=-N;j<=N;j++){
      const offset=j*spacing;
      if(!t.existing)plate(kit,r,d,offset,bar,t.span,height,color,1);
      else for(let k of [-1,1])plate(kit,r,d+k*(base+half)/2,offset,bar,half-base,height,color,ink?1:0)
   }
   if(!t.existing)s.zebras.push(d);
   if(!t.existing||shifted){
      plate(kit,r,stop,side*R*.5,R-.322,.304,.035,white,1)
   }else if(!ink&&t.gate){
      // The short non-standard fallback line ended 28 cm after the
      // traffic control point. Extend its upstream edge right to the gate.
      const tip=d-t.dir*1.818;
      if((tip-stop)*t.dir>.004)plate(kit,r,(stop+tip)*.5,side*R*.51,R-.308,abs(tip-stop),.031,0xede5ca,1)
   }
   // Both opposing streams keep their original axle centres. The small
   // median waiting area is flush so a folded turning service can pass.
   if(R>=5.32&&!shifted){
      // 0.91 m of contrast and scored paving without a post at its
      // entrance. Keep both ends flush with the carriageway.
      plate(kit,r,d,0,.796,t.span,.041,0xaca995);
      for(let k of [-1,1]){
         plate(kit,r,d,.408*k,.092,t.span,.046,gold,1);
         plate(kit,r,d+k*(half-.063),0,.893,.105,.048,gold,1);
         for(let j=-2;j<=2;j++)plate(kit,r,d+j*.456,.202*k,.231,.083,.047,0x827d6f)
      }
      t.island=true
   }
   for(let k of [-1,1])landing(kit,t,k);
   arrow(kit,t)
 }
 function collect(city,kit){
   const {q}=city,links=new Map(),junctions=q.slow10?.nodes||[];
   for(const l of city.loops)for(const g of l.gates){
     const p=Traffic10.pose(l,g.d,{});
     links.set([g.x,g.z,+g.h,g.s].join('/'),{gate:g,folded:l.folded,station:g.h?p.x:p.z})
   }
   for(const n of junctions){
     const arms=n.edges.filter(s=>s.motor);
     // Apply to all main T/cross junctions and any central turnaround
     // which actually has an unseen Traffic10 control point. Roundabouts
     // have their own tooth markings and island crossing geometry.
     const hub=!n.h.j&&!n.v.j;
     if(!n.main||n.junction10||arms.length<3&&(!hub||!arms.some(s=>
         links.has([n.x,n.z,+s.road.orientation,s.prev===n?-1:1].join('/')))))continue;
     const group={q,n,city,legs:[]};groups.push(group);
     for(const s of arms){
       const r=s.road,h=r.orientation,prev=s.prev===n,dir=prev?-1:1,side=h?dir:-dir;
       const center=h?n.x:n.z,edge=prev?s.a:s.b,ink=prev?s.inkA:s.inkB;
       const control=links.get([n.x,n.z,+h,dir].join('/'));
       const original=s.zebras.find(z=>abs(z-edge)<5);
       const walk=original??edge-dir*1.98;
       const stop=control?.station??ink?.stop??edge-dir*3.978;
       const gate=control?.gate;
       const source=gate||{shift:24*R8.hash(n.x|0,n.z|0)+(h?0:12),h,centre40:n.centre40};
       const t={q,city,n,r,s,dir,side,center,edge,walk,stop,gate,source,ink,existing:original!==undefined,
           R:s.radius?s.radius(walk):s.driveWidth*.5,folded:!!control?.folded,span:0,addedArrows:0,island:false};
       stripe(kit,t);group.legs.push(t);lanes.push(t)
     }
   }
 }

 // Repeaters face upstream on the far side of the junction. The post
 // stands behind the landing strip, never in the median or coach envelope.
 // Leave the two-sided directory and both arrival points free.
 const occupied=(x,z,y,r,h)=>{
   for(const b of walls.get(locKey(x,z))||blank){
     if(b.top<y+.071||b.bottom>=y+h||!hit(b,x,z,r))continue;
     return true
   }
   return Skins10.overlaps(x,z,y+.146,y+h,r)
 };
 // All time decisions use the physical gates. The through carriageways
 // have their own loops and queues, even at a junction with no local bus.
 const through104=new Map(Traffic10.boulevards.map(z=>[z.q,z]));
 const banks104=[-1,1],probe104={};
 function bindCrossing104(group){
    const {city,q,legs}=group,zone=through104.get(q);
    const gates=[];
    for(const stream of [city,zone])if(stream)for(const loop of stream.loops)
       for(const g of loop.gates)if(g.x===group.n.x&&g.z===group.n.z)gates.push({g,stream});
    for(const t of legs){
       const h=t.r.orientation;
       t.axes104=gates.filter(a=>a.g.h===h);
       if(!t.axes104.length)continue; // unmetered service exit, retain give-way
       t.movement104=t.axes104.find(a=>a.g.s===t.dir&&a.g===t.gate)||
          t.axes104.find(a=>a.g.s===t.dir);
       if(t.movement104)t.source=t.movement104.g;
       t.zone104=zone;
       t.reserve104=(t.s.broad?t.R:2*t.R)/4.32+.88;
       t.coaches104=Liner100.byTown.get(q.key)||[];
       t.centre104=SlowStreets10.at(t.r,t.walk);
       t.heads104=[];t.edges104=[];
       // A full 41 m crossing takes two stages. A lit pair on either side
       // of the refuge repeats the curb indication without a median post.
       for(const side of banks104){
          for(const v of t.s.broad?[t.R+.108,.842]:[t.R+.116]){
             const [x,y,z]=coordinate(t.r,t.walk,side*v);
             t.edges104.push({x,y:y+.071,z,yaw:h?0:PI/2})
          }
          const pole=corner104(t,side,legs);
          if(pole)t.heads104.push(pole)
       }
    }
 }
 // Locate a small shielded head outside the walk line. If there is no
 // free socket use the flush edge lights alone. No rail across a ramp.
 function corner104(t,side,legs){
    const {q,r,R,walk,dir}=t,h=r.orientation;
    for(const distance of [2.212,2.873,3.615,4.447]){
       const d=walk-dir*distance;
       if(d<r.a+.31||d>r.b-.31||t.s.openings?.some(b=>d>b.a-.63&&d<b.b+.63))continue;
       const verge=SlowStreets10.half(q,r,d)-.47;
       const [x,y,z]=coordinate(r,d,side*verge);
       if(verge<R+.52||abs(verge-SlowStreets10.pavement(q,r,d))<.98)continue;
       if(Boulevard10.doorway(q,r,d,side*verge)||Footbridge10.reserved(x,z,.93))continue;
       if(abs(x-q.x-22.4)<3.46&&abs(z-q.z-22.4)<5.14)continue;
       if(legs.some(u=>u.r!==r&&abs((u.r.orientation?x:z)-u.walk)<2.14&&
         abs((u.r.orientation?z:x)-u.r.cross)<u.R+2.77))continue;
       if((q.trees||[]).some(([a,b])=>hypot(a-x,b-z)<2.62)||q.lights.some(([a,b])=>hypot(a-x,b-z)<2.74))continue;
       if(q.buildings.some(o=>o.street===r&&abs((h?o.x:o.z)-d)<3.66))continue;
       if((q.avenue?.lights||[]).some(p=>hypot(x-p.x,z-p.z)<2.35))continue;
       if((q.avenue?.trees||[]).some(p=>hypot(x-p.x,z-p.z)<2.52))continue;
       if(t.coaches104.some(p=>hypot(p.x-x,p.z-z)<7.32))continue;
       const ground=surfaceAt(x,z,y);
       if(!Number.isFinite(ground)||abs(ground-y)>.078||occupied(x,z,ground,.68,2.81))continue;
       if(supports.some(u=>u.t.q===q&&hypot(u.x-x,u.z-z)<2.01))continue;
       if(legs.some(u=>u.heads104?.some(p=>hypot(x-p.x,z-p.z)<1.97)))continue;
       // A low vehicle repeater is not in the static collision index.
       if(t.axes104.some(({g})=>hypot(g.x-g.s*(g.h?g.back:g.side)-x,g.z+g.s*(g.h?g.side:-g.back)-z)<1.96))continue;
       const yaw=h?side<0?0:PI:-side*PI/2;
       block(x,z,.174,.174,0,ground-.021,ground+2.52,'post');
       return {x,y:ground,z,yaw,side}
    }
 }
 // Project the actual oriented body onto both axes of the zebra. A
 // stopped nose behind the stop line is distinct from an occupied strip.
 function intersects104(t,p,tx,tz,hl,hw){
    const h=t.r.orientation,centre=t.centre104;
    const u=abs((h?p.x:p.z)-t.walk),v=abs((h?p.z:p.x)-(h?centre.z:centre.x));
    const a=abs(h?tx:tz),b=abs(h?tz:tx);
    return abs(p.y-centre.y)<2.76&&u<t.span*.5+.23+hl*a+hw*b&&v<t.R+.24+hl*b+hw*a
 }
 function occupiedWalk104(t){
    const h=t.r.orientation;
    for(let i=0;i<2;i++){
       const stream=i?t.zone104:t.city;if(!stream)continue;
       for(const c of stream.visibleCars){
          if(c.remote104)continue;
          const vel=c.vel||0;
          const reach=vel*(c.meter40?.turn||c.loop?.gates?.[c.gate]?.turn?t.reserve104:1.86);
          if(abs((h?c.x:c.z)-t.walk)>4.85+reach||
             abs((h?c.z:c.x)-(h?t.centre104.z:t.centre104.x))>t.R+3.57+reach)continue;
          const {hl,hw}=c.spec;
          if(intersects104(t,c,c.tx,c.tz,hl,hw))return true;
          if(!c.loop?.gates||c.parked104||vel<.15||abs(c.y-t.centre104.y)>3.1)continue;
          // Sample the real turning spline, including folded movements
          // and traffic already beyond its control point. Ignore a queue
          // approaching a red gate only while it still has room to brake.
          const l=c.loop,g=l.gates[c.gate];
          let limit=reach;
          if(g&&Traffic10.phase(g,stream.clock)>=11){
             const gap=(g.d-c.d+l.length)%l.length-hl;
             if(gap>=0)limit=min(limit,gap)
          }
          for(let d=0;d<limit;){
             d=min(limit,d+1.62);
             const p=Traffic10.pose(l,c.d+d,probe104);
             if(intersects104(t,p,p.tx,p.tz,hl,hw))return true
          }
       }
    }
    const taxi=partial9.car104?.remote;
    if(taxi&&abs((h?taxi.x:taxi.z)-t.walk)<4.86+taxi.vel*1.86){
       for(let k=0,n=max(1,Math.ceil(taxi.vel*1.86/1.56));k<=n;k++){
          const p=k?Traffic10.pose(taxi.loop,taxi.d+taxi.vel*1.86*k/n,probe104):taxi;
          if(intersects104(t,p,p.tx,p.tz,taxi.spec.hl,taxi.spec.hw))return true
       }
    }
    // A3 shares the two campus approaches. Its dwell and progress come
    // from its own real convoy, not from the municipal departure board.
    if(t.q.key==='south'&&CoastRide10)for(const o of CoastRide10.buses){
       const p=o.p;
       if(abs((h?p.x:p.z)-t.walk)>5.49+p.speed*1.86||
          abs((h?p.z:p.x)-(h?t.centre104.z:t.centre104.x))>t.R+4.65+p.speed*1.86)continue;
       if(intersects104(t,p,p.s,-p.c,3.48,1.24))return true;
       if(p.speed>.14)for(let dt=.18;dt<1.9;dt+=.18){
          const v=CoastRide10.sample(p.age+dt,probe104);
          if(intersects104(t,v,v.s,-v.c,3.48,1.24))return true
       }
    }
    for(const a of t.coaches104)for(const car of a.line.cars){
       const p=car.p;
       if(abs((h?p.x:p.z)-t.walk)>4.63+1.86*p.speed||
          abs((h?p.z:p.x)-(h?t.centre104.z:t.centre104.x))>t.R+3.48+1.86*p.speed)continue;
       if(intersects104(t,p,p.s,-p.c,2.59,1.16))return true;
       if(p.speed>.14)for(let dt=.19;dt<=1.91;dt+=.19){
          if(p.t+dt>=p.a.time)break;
          const q=Liner100.alignment(p.a,p.t+dt,probe104);
          if(intersects104(t,q,q.s,-q.c,2.59,1.16))return true
       }
    }
    return false
 }
 function walk104(t){
    // Time to the opposite curb or the next refuge, at the actual curb
    // route's 4.32 m/s. The all-red extension is never counted in advance.
    const reserve=t.reserve104;
    const red=(g,clock)=>{
       const f=Traffic10.phase(g,clock),scale=g.centre40?2:1;
       if((f-11)*scale<.68||(24-f)*scale<reserve)return false;
       const m=g.meter40;
       return !(m?.lock.count&&m.lock.stream===m.stream)
    };
    if(!red(t.source,t.city.clock))return false;
    for(const a of t.axes104)if(!red(a.g,a.stream.clock))return false;
    return !occupiedWalk104(t)
 }

 function install(t,legs){
   const {n,r,q,dir,side,center,edge,R}=t,h=r.orientation;
   const opposite=legs.find(v=>v.r===r&&v!==t);
   const half=abs(center-edge),roadside=opposite?.R||R;
   const yaw=h?dir*PI/2:dir>0?0:PI;
   // In order of preference: a clear patch beyond the opposite zebra,
   // then the outer corner on the near side of an offset junction.
   const attempts=opposite?
      [4.81,5.78,7.24,8.74,10.14,11.74,13.62,15.02,16.46,18,20,22,24,27,31].map(k=>half+k):[];
   attempts.push(-half+1.59,-half+.96);
   for(let k of [5.29,6.82,8.2,9.46,10.98,12.32,13.94,15.5,18,21,24,27,31])attempts.push(-half-k);
   for(let u of attempts){
      const radius=u>0?roadside:R,station=center+dir*u;
      if(station<r.a||station>r.b)continue;
      for(let inset of [.631,.962,.421,1.117]){
         const foot=SlowStreets10.half(q,r,station)-inset;
         if(Boulevard10.doorway(q,r,station,side*foot))continue;
         const [x,y,z]=coordinate(r,station,side*foot);
         if(!r.j&&abs(foot-SlowStreets10.pavement(q,r,station))<1.31)continue;
         if(abs(x-q.x-22.4)<3.32&&abs(z-q.z-22.4)<4.877)continue;
         if(abs(x-q.x)<21.31&&abs(z-q.z)<21.31)continue;
         if(legs.some(v=>abs((v.r.orientation?x:z)-v.walk)<v.span/2+.718&&
            abs((v.r.orientation?z:x)-v.r.cross-v.r.bend(v.walk))<v.R+1.614))continue;
         if(legs.some(v=>{
            const line=v.r,d=line.orientation?x:z,w=SlowStreets10.pavement(q,line,d);
            return abs(abs((line.orientation?z:x)-line.cross-line.bend(d))-w)<.94
         }))continue;
         if((q.trees||[]).some(([a,b])=>(x-a)**2+(z-b)**2<3.12))continue;
         if(q.lights.some(([a,b])=>hypot(x-a,z-b)<2.15))continue;
         if(q.buildings.some(b=>b.street===r&&abs((h?b.x:b.z)-station)<3.585))continue;
         if((q.civicSites||[]).some(a=>abs(a.x-x)<4.57&&abs(a.z-z)<q.sz*.5))continue;
         const ground=surfaceAt(x,z,y);
         if(abs(ground-y)>.081||occupied(x,z,y,.62,6.71))continue;
         // Avoid spans through overhead road decks or existing sign panels.
         const reach=foot-max(1.78,radius*.476);
         let blocked=false;
         for(let f=0;f<=reach+.72;f+=.68){
           const a=x+f*cos(yaw),b=z-f*sin(yaw);
           if(occupied(a,b,y+4.914,.354,1.571)){blocked=true;break}
         }
         if(blocked)continue;
         const base={x,y:ground,z,yaw,reach,dir,station,t};
         const head={x:x+reach*cos(yaw),y:ground+5.334,z:z-reach*sin(yaw)};
         base.head=head;
         block(x,z,.237,.237,0,ground-.073,ground+6.211,'post');
         block((x+head.x)/2,(z+head.z)/2,reach+1.823,.371,yaw/rad,ground+5.814,ground+6.143,'beam');
         block(head.x,head.z,1.693,.427,yaw/rad,head.y-.341,head.y+.529,'signal');
         supports.push(base);index(base,'signals');t.post=base;return
      }
   }
 }
 for(const city of towns){
   const q=city.q;
   if(q.marine||!q.slow10)continue;
   const kit=streetKit10(q.near,q.trim?.material||R8.plain,q.name+' · 行人过街');
   collect(city,kit);kit.end();
   // Recessed sockets sit just below Nature10's detailed tree grates,
   // so the trunk is rooted when the much finer grate leaves its LOD.
   for(const [x,z,h] of q.trees){
     const y=q.streetY(x,z),r=max(.734,min(.969,h*.061+.236));
     index({x,y,z,r},'wells')
   }
 }
 for(const g of groups)for(const lane of g.legs)install(lane,g.legs);
 // Signal heads can share meshes even when their local aspect differs.
 // Static placements and a single coloured active lens are separate.
 const root=R8.group('街口 · 高位信号与树池',scene);
 const metal=R8.phong('路口 · 石墨灰',0xffffff,32,0x343f47,{vertexColors:true});
 function unit(build){
   const g=new T.Group(),m=R8.model(g,false);build(m);m.end();
   return g.children[0].geometry
 }
 const poleGeometry=unit(m=>{
   m.disc(0,3.022,0,.085,6.161,dark,metal,9);
   m.disc(0,.138,0,.178,.353,0x48565c,metal,10);
   m.disc(0,.474,0,.118,.447,0x536369,metal,9);
   m.disc(0,5.921,0,.138,.409,dark,metal,9);
   m.disc(0,6.176,0,.104,.092,0xbac8c4,metal,9);
   for(let h of [.573,.684])m.disc(0,h,0,.122,.071,h>.6?0xf4b654:0xe4ded0,metal,9)
 });
 const housing=unit(m=>{
   m.panel(0,.422,0,.091,.454,.112,dark,metal);
   m.panel(0,0,0,1.664,.631,.217,0x222d31,metal);
   // Rear service covers are visible at walking height on the far
   // approach. Press a bevel round each one and tie the centre cover to
   // the riser. Back plates carry no colour that could read as a signal.
   const rim=(x,r,d)=>[
      [x-r,d,.143],[x+r,d,.143],[x+r,-d,.143],[x-r,-d,.143]
   ];
   for(let i=-1;i<=1;i++){
      const u=.532*i,a=rim(u,.246,.26),b=rim(u,.224,.234);
      for(let j=0;j<4;j++){
         a[j][2]=.107;
         const k=(j+1)%4;
         const lo=[a[k][0],a[k][1],.107];
         m.face(a[j],b[j],b[k],lo,[0x65777c,0x334446,0x253539,0x4f6467][j],metal)
      }
      m.face(b[3],b[2],b[1],b[0],0x44565a,metal);
      if(i)for(let k=-1;k<=1;k++){
         m.panel(u,.063*k,.152,.304,.021,.023,0x29393d,metal);
         m.panel(u,.063*k+.012,.151,.307,.006,.026,0x87958f,metal)
      }
      for(let k of [-1,1])m.pole([u+k*.189,.196,.14],[u+k*.189,.196,.158],.014,0xa0ada9,metal,6)
   }
   m.panel(0,.107,.157,.087,.614,.065,0x344649,metal);
   for(let h of [-.142,.193])m.panel(0,h,.184,.177,.047,.04,0x899692,metal);
   for(let k of [-1,1]){
     m.panel(0,.288*k,-.115,1.597,.023,.018,0xe4cc93,metal);
     m.panel(.787*k,0,-.115,.023,.584,.018,0xe4cc93,metal)
   }
   for(let i=-1;i<=1;i++){
     const x=i*.517;
     m.pole([x,0,-.094],[x,0,-.142],.211,0x354045,metal,12);
     m.pole([x,0,-.139],[x,0,-.159],.169,0x121b21,metal,12);
     m.panel(x,.209,-.216,.441,.037,.23,0x212d35,metal);
     for(let k of [-1,1])m.panel(x+.19*k,.152,-.221,.041,.117,.197,dark,metal,0,[0,0,-k*.456])
   }
 });
 const skirt=unit(m=>{
   const p=(j,r,h)=>[r*sin(j*PI/8),h,r*cos(j*PI/8)];
   for(let j=0;j<16;j++){
     m.face(p(j,1.016,-.163),p(j+1,1.016,-.163),p(j+1,1.016,.042),p(j,1.016,.042),0x6b6861,metal);
     m.face(p(j,.84,.049),p(j+1,.84,.049),p(j+1,1.016,.042),p(j,1.016,.042),j%4?0xb7ab96:0xa4998a,metal);
     m.face(p(j,.001,.048),p(j+1,.001,.048),p(j+1,.84,.048),p(j,.84,.048),0x374040,metal)
   }
 });
 function batch(name,geometry,material,cap,tinted=false){
   const m=new T.InstancedMesh(geometry,material,max(1,cap));
   if(tinted)m.setColorAt(0,new T.Color());
   m.name=name;m.count=0;m.visible=false;m.frustumCulled=false;
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   if(tinted)m.instanceColor.setUsage(T.DynamicDrawUsage);
   m.receiveShadow=!material.isMeshBasicMaterial;root.add(m);return m
 }
 const cap=supports.length;
 const mast=batch('路口 · 立杆',poleGeometry,metal,cap);
 const arm=batch('路口 · 挑臂',new T.BoxGeometry(),new T.MeshPhongMaterial({color:dark}),cap);
 const head=batch('路口 · 信号灯板',housing,metal,cap);
 const lamp=batch('路口 · 通行灯芯',new T.CircleGeometry(.163,18).rotateY(PI),new T.MeshBasicMaterial(),cap,true);
 const tree=batch('铺装 · 树穴基环',skirt,metal,320);
 const colors=[new T.Color(2.24,.034,.018),new T.Color(2.185,.84,.027),new T.Color(.017,1.641,.31)];
 const matrix=new T.Matrix4(),scale=new V(),active=[];
 function put(m,x,y,z,a,w=1,h=1,d=1){
   if(m.count>=m.instanceMatrix.count)return;
   matrix.makeRotationY(a).scale(scale.set(w,h,d)).setPosition(x,y,z);
   m.setMatrixAt(m.count++,matrix)
 }
 function write(m){
   m.visible=m.count>0;
   if(!m.visible)return;
   for(const b of [m.instanceMatrix,m.instanceColor])if(b){
     b.clearUpdateRanges?.();b.addUpdateRange?.(0,b.itemSize*m.count);b.needsUpdate=true
   }
 }
 const aspect=({city,source})=>{const f=Traffic10.phase(source,city.clock);return f<9?2:f<11?1:0};
 // Main island and quays are yield-controlled. Reflectors warn of an
 // approaching shuttle or a turning car but never promise a green phase.
 const yield104=[],rivers104=new Map();
 function watch104(target){
    yield104.push(target);index(target,'warn')
 }
 for(const line of Roads9.routes)if(line.kind==='road'){
    for(const [i,d] of line.crossings.entries()){
       const p=line.at(d),pads=[];
       for(const side of banks104)for(const step of [-1,1]){
          const u=line.at(d+step*.987,side*5.438);
          pads.push({x:u.x,y:u.y+.024,z:u.z,yaw:u.yaw-PI/2})
       }
       watch104({...p,pads,route:line,id:'coast/'+line.id+'/'+i})
    }
 }
 for(const l of BankTraffic10.loops)for(const p of l.crossings||[]){
    let a=rivers104.get(p);
    if(a){a.loops.push(l);continue}
    const v=(p.side-.27)*l.bank.e,x=p.x+p.tz*v,z=p.z-p.tx*v;
    const pads=banks104.map(k=>({x:x+k*.897*p.tx,z:z+k*.897*p.tz,y:p.y+.049,yaw:Math.atan2(-p.tz,p.tx)}));
    a={...p,pads,loops:[l],id:'quay/'+(rivers104.size+1)};
    rivers104.set(p,a);watch104(a)
 }
 function warning104(a){
    const warn=(p,vx,vz,speed,half)=>{
       const x=p.x-a.x,z=p.z-a.z;
       if(abs(x)>42||abs(z)>42||abs(p.y-a.y)>2.53)return false;
       const along=x*a.tx+z*a.tz,across=x*a.tz-z*a.tx;
       if(abs(across)>(a.side||5.12)+2.3)return false;
       const speedOnRoad=(a.tx*vx+a.tz*vz)*speed;
       return abs(along)<half+1.61||along*speedOnRoad<0&&abs(along)<half+1.61+abs(speedOnRoad)*2.03
    };
    if(a.route){
       for(const c of Transit9.fleet){
          const p=c.p;if(p&&warn(p,sin(p.yaw),-cos(p.yaw),c.speed||0,3.22))return true
       }
    }else for(const l of a.loops)for(const car of l.cars)
       if(warn(car,car.tx,car.tz,car.vel,car.spec.hl))return true;
    return false
 }
 const warnPads104=batch('让行 · 来车警示',new T.BoxGeometry(),new T.MeshBasicMaterial(),yield104.length*4,true);
 const nearYield104=[],reflect104=new T.Color(.48,.33,.108);
 function refreshYield104(update){
    let dirty=update;
    if(update)warnPads104.count=0;
    for(const a of nearYield104){
       const alert=warning104(a);
       if(a.alert!==alert){a.alert=alert;dirty=true}
       if(update)for(const p of a.pads)put(warnPads104,p.x,p.y,p.z,p.yaw,.371,.017,.098)
    }
    if(!dirty)return;
    let k=0;
    for(const a of nearYield104)for(const p of a.pads)warnPads104.setColorAt(k++,a.alert?colors[1]:reflect104);
    write(warnPads104)
 }

 // Each corner has one housing with separate stop and stride silhouettes.
 // Flush bars are repeated on both edges even where a post could not fit.
 for(const g of groups)bindCrossing104(g);
 const walkArms104=lanes.filter(t=>t.axes104?.length);
 for(const city of towns)for(const n of city.q.slow10?.nodes||[]){
    if(n.main||n.junction10)continue;
    const legs=[];
    for(const s of n.edges){
       if(!s.motor||!s.zebras?.length)continue;
       const r=s.road,dir=s.prev===n?-1:1,edge=dir<0?s.a:s.b;
       const d=s.zebras.find(u=>abs(u-edge)<4.6);
       if(d===undefined)continue;
       let gate;
       for(const l of city.loops)for(const g of l.gates)
          if(g.x===n.x&&g.z===n.z&&g.h===r.orientation)gate=g;
       if(!gate)continue; // a yield crossing never claims a protected phase
       const t={q:city.q,n,city,s,r,dir,edge,walk:d,span:2.192,local104:true,
          R:s.radius?s.radius(d):s.driveWidth*.5,source:gate,gate};
       legs.push(t);walkArms104.push(t)
    }
    if(legs.length)bindCrossing104({city,q:city.q,n,legs})
 }
 for(const t of walkArms104)index({...t.centre104,t},'walks');
 const housing104=unit(m=>{
    m.disc(0,1.117,0,.062,2.274,dark,metal,8);
    m.disc(0,.184,0,.113,.356,0x43545c,metal,8);
    m.disc(0,.392,0,.083,.047,gold,metal,8);
    m.panel(0,2.032,.042,.476,.891,.222,0x152832,metal);
    for(const s of banks104){
       m.panel(.217*s,2.032,.161,.02,.843,.028,0xe0cf9c,metal);
       m.panel(0,2.032+.417*s,.161,.451,.021,.028,0xe0cf9c,metal);
       m.panel(0,2.032+.196*s,.157,.364,.365,.012,0x0a151b,metal);
       m.panel(0,2.215+.196*s,.216,.38,.018,.14,dark,metal);
       m.panel(.156*s,2.033,-.075,.033,.71,.021,0x4d6471,metal)
    }
 });
 const person104=moving=>unit(m=>{
    const z=.178,y=moving?1.837:2.228;
    const line=(x,h,u,v,w=.034)=>{
       const dx=u-x,dy=v-h;
       m.panel((x+u)*.5,y+(h+v)*.5,z,hypot(dx,dy)+.012,w,.013,0xffffff,metal,0,[0,0,Math.atan2(dy,dx)])
    };
    m.pole([moving?.028:0,y+.116,z-.01],[moving?.028:0,y+.116,z+.009],.034,0xffffff,metal,10);
    line(moving?.017:0,.061,moving?-.019:0,-.036,.067);
    for(const s of banks104){
       if(moving){
          line(.013,.056,.062*s,.021+s*.013);
          line(.062*s,.021+s*.013,.11*s,.007+s*.031);
          line(-.012,-.032,.052*s,-.086);
          line(.052*s,-.086,.104*s,-.144+s*.013)
       }else{
          line(.022*s,.057,.084*s,.004);
          line(.084*s,.004,.084*s,-.042);
          line(.022*s,-.029,.033*s,-.146,.041)
       }
    }
 });
 const capacity104=walkArms104.length*2;
 const case104=batch('过街 · 遮雨灯箱',housing104,metal,capacity104);
 const stop104=batch('过街 · 红色站立',person104(false),new T.MeshBasicMaterial({color:colors[0]}),capacity104);
 const go104=batch('过街 · 绿色行走',person104(true),new T.MeshBasicMaterial({color:colors[2]}),capacity104);
 const edge104=batch('过街 · 路缘与安全岛',new T.BoxGeometry(),new T.MeshBasicMaterial(),capacity104*2,true);
 const near104=[];
 function refreshWalk104(update){
    if(update){
       case104.count=edge104.count=0;
       for(const t of near104){
          for(const p of t.heads104)put(case104,p.x,p.y,p.z,p.yaw);
          for(const p of t.edges104)put(edge104,p.x,p.y,p.z,p.yaw,1.676,.016,.078)
       }
       write(case104)
    }
    let dirty=update;
    for(const t of near104){
       const green=walk104(t);
       if(t.walking104!==green){t.walking104=green;dirty=true}
    }
    if(!dirty)return;
    stop104.count=go104.count=0;
    let i=0;
    for(const t of near104){
       const target=t.walking104?go104:stop104;
       for(const p of t.heads104)put(target,p.x,p.y,p.z,p.yaw);
       for(const p of t.edges104)edge104.setColorAt(i++,colors[t.walking104?2:0])
    }
    write(stop104);write(go104);write(edge104)
 }

 let lastX=Infinity,lastY=Infinity,lastZ=Infinity,lastQuality=-1;
 const prev=[];
 function refresh(camera,quality=1,force=false){
   const {x,y,z}=camera.position;
   let update=force||quality!==lastQuality||(x-lastX)**2+(z-lastZ)**2+(y-lastY)**2>.747;
   if(update){
     const lightRange=quality===0?154:quality===1?208:253,treeRange=quality===0?69:quality===1?94:114;
     lastX=x;lastY=y;lastZ=z;lastQuality=quality;
     nearYield104.length=near104.length=active.length=0;mast.count=arm.count=head.count=tree.count=0;
     const i=floor(x/cellWidth),j=floor(z/cellWidth),pad=Math.ceil(lightRange/cellWidth);
     for(let a=i-pad;a<=i+pad;a++)for(let b=j-pad;b<=j+pad;b++){
       const cell=cells.get(address(a,b));if(!cell)continue;
       const radius=quality===0?56:quality===1?81:105;
       for(const u of cell.warn)if((x-u.x)**2+(z-u.z)**2+(y-u.y)**2<radius*radius)nearYield104.push(u);
       for(const u of cell.walks)if((x-u.x)**2+(z-u.z)**2+(y-u.y)**2<radius*radius)near104.push(u.t);
       for(const u of cell.signals){
         if((x-u.x)**2+(z-u.z)**2+(y-u.head.y)**2>lightRange**2)continue;
         const A=u.yaw,X=cos(A),Z=-sin(A),c=u.head,mid=(u.reach+.89)*.5;
         active.push(u);put(mast,u.x,u.y,u.z,A);
         put(arm,u.x+X*mid,u.y+5.941,u.z+Z*mid,A,u.reach+.89,.184,.158);
         put(head,c.x,c.y,c.z,A)
       }
       if(abs(i-a)>2||abs(j-b)>2)continue;
       for(const p of cell.wells){
         if((x-p.x)**2+(z-p.z)**2+(y-p.y)**2<=treeRange**2)put(tree,p.x,p.y,p.z,0,p.r,1,p.r)
       }
     }
     write(mast);write(arm);write(head);write(tree)
   }
   let dirty=update;lamp.count=0;
   for(const post of active){
      const k=lamp.count,id=aspect(post.t);
      if(!update&&prev[k]===id){lamp.count++;continue}
      const c=post.head,a=post.yaw,r=(1-id)*.517;
      put(lamp,c.x+r*cos(a)-.169*sin(a),c.y,c.z-r*sin(a)-.169*cos(a),a);
      lamp.setColorAt(k,colors[id]);dirty=true;prev[k]=id
   }
   if(dirty)write(lamp);
   refreshYield104(update);refreshWalk104(update);
   root.visible=lamp.count+tree.count+edge104.count+warnPads104.count>0
 }
 detailCallbacks.push(refresh);
 return {groups,lanes,supports,root,aspect,refresh,active,tree,lamp,
   yield104,warning104,warnPads104,walkArms104,walk104,near104,stop104,go104,case104,edge104,intersects104,occupiedWalk104}
})();

// Install after the foreground walls and tree wells are registered. Only
// the reserved kerb strip is used. The 22.15 m path stays open end-to-end.
const StreetShelters104=(()=>{
 'use strict';
 const {cos,sin,abs,hypot,PI}=Math,sites=[],templates=new Map(),failed=[];
 const metal=R8.phong('海岬 · 候车亭搪瓷',0xffffff,48,0x75817e,{vertexColors:true});
 const glass=R8.phong('海岬 · 防风玻璃',0x90cccd,63,0x93a6a9,{transparent:true,opacity:.243,depthWrite:false});
 glass.forceSinglePass=true;
 const warm=0xffedae,deep=0x193443,ice=0xe0ede8,brass=0xca9353;
 // Reuse the Blender seat from the central coach hall. Its interleaved
 // format is independent of the hall's lazy visibility/geometry pool.
 function seat104(){
    const [count,blob]=BusCraft104.seat,raw=Uint8Array.from(atob(blob),c=>c.charCodeAt(0));
    const view=new DataView(raw.buffer),mesh=new T.BufferGeometry(),tone=new T.Color();
    const p=new Float32Array(count*3),n=new Int8Array(count*3),c=new Uint16Array(count*3);
    for(let i=0,k=0;i<count;i++,k+=20){
       tone.setRGB(raw[k+17]/255,raw[k+18]/255,raw[k+19]/255,T.SRGBColorSpace);
       for(let j=0;j<3;j++){
          p[i*3+j]=view.getInt16(k+j*2,true)/1e4;
          n[i*3+j]=view.getInt8(k+j+6);
          c[i*3+j]=Math.round((j===0?tone.r:j===1?tone.g:tone.b)*65535)
       }
    }
    mesh.setIndex(new T.BufferAttribute(new Uint16Array(raw.buffer.slice(count*20)),1));
    // The oak shell retains the original profile. Shorten only the stem
    // below the cross rail, putting the finished cushion at 0.42 m.
    for(let i=0;i<count;i++){
       const y=p[3*i+1],r=.164/.307;
       if(y<.307){
          const s=1/Math.hypot(n[3*i],n[3*i+1]/(1-r),n[3*i+2]);
          for(let j=0;j<3;j++)n[3*i+j]=Math.round(n[3*i+j]*127*s/(j===1?1-r:1))
       }
       p[3*i+1]-=Math.min(.307,y)*r
    }
    mesh.setAttribute('position',new T.BufferAttribute(p,3));
    mesh.setAttribute('normal',new T.BufferAttribute(n,3,true));
    mesh.setAttribute('color',new T.BufferAttribute(c,3,true));
    mesh.computeBoundingBox();mesh.computeBoundingSphere();return mesh
 }
 const source=seat104();
 function template(tint,w){
    const key=tint+'/'+w;
    if(templates.has(key))return templates.get(key);
    const g=new T.Group(),m=R8.model(g,false);
    for(const k of [-1,1]){
       const x=k*(w*.5-.248);
       m.disc(x,.124,-.313,.123,.238,deep,metal,8);
       m.panel(x,1.345,-.313,.097,2.655,.142,tint,metal);
       m.panel(x,1.412,-.238,.048,2.257,.022,brass,metal);
       m.panel(x,2.541,.473,.102,.128,1.867,deep,metal,0,[-.091,0,0]);
       m.pole([x,2.014,-.31],[x,2.608,.867],.034,brass,metal,8);
       m.panel(x,1.568,-.222,.022,.336,.021,warm,R8.luminous);
       m.panel(k*(w*.5-.049),2.669,.494,.097,.124,2.007,tint,metal,0,[-.091,0,0])
    }
    m.panel(0,1.322,-.389,w-.562,2.264,.029,ice,glass);
    for(const h of [1.129,1.18,1.583])m.panel(0,h,-.36,w-.621,.022,.015,ice,metal);
    m.panel(0,2.685,.496,w,.109,2.01,ice,metal,0,[-.091,0,0]);
    m.panel(0,2.777,1.475,w+.02,.185,.131,tint,metal);
    m.panel(0,2.656,1.417,w-.24,.028,.093,warm,R8.luminous);
    m.panel(0,2.588,-.461,w,.13,.112,deep,metal);
    for(let i=-2;i<=2;i++)m.panel(i*w*.183,2.754,.492,.051,.034,1.887,0x99b5ba,metal,0,[-.091,0,0]);
    // Keep one end as an open wait space. No second station name board.
    const chairs=w>4?[.047,.724,1.401]:[-.124,.553];
    for(const x of chairs){
       m.panel(x,.046,.015,.619,.042,.651,0x64675e,metal);
       m.panel(x,.062,.355,.589,.018,.029,brass,metal)
    }
    m.end();
    const seats=new T.InstancedMesh(source,metal,chairs.length);
    seats.name='总站同款 · 候车椅';seats.receiveShadow=true;
    chairs.forEach((x,i)=>seats.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.067,.014)));
    seats.computeBoundingSphere();g.add(seats);
    const shared={g,chairs};templates.set(key,shared);return shared
 }
 // Open approaches deliberately have NO collision body. Project the live
 // apron survey into the platform frame before testing physical objects.
 // u increases out of town. v points across the sidewalk, away from cars.
 function reservations(a){
    const {q,dx,dz}=a,list=[];
    const u=p=>(p.x-q.x)*dx+(p.z-q.z)*dz;
    const v=p=>(p.z-q.z)*dx-(p.x-q.x)*dz;
    function keep(from,to,pad,kind){
       if(!from||!to)return;
       if(Math.min(v(from),v(to))>24.06+pad||Math.max(v(from),v(to))<21.78-pad)return;
       const lo=Math.min(u(from),u(to))-pad,hi=Math.max(u(from),u(to))+pad;
       if(lo<72&&hi>29)list.push({lo,hi,kind})
    }
    // The full 16 m main entry remains clear, including the scooter
    // approaches and both sightlines. Non-gate widths match paving().
    for(const site of q.mall?.forecourt?.sites||[])for(const path of site.paths){
       const span=path.gate?8.16:site.c.garden?2.359:3.136;
       keep(path.street,path.gatepoint,span+.584,path.gate?'gate':'arcade')
    }
    const road=q.streets.find(r=>!r.j&&!!r.orientation===!!dx);
    if(road){
       const axis=dx?q.x:q.z,dir=dx||dz;
       for(const s of q.slow10.byRoad.get(road)||[])for(const t of s.zebras){
          const d=dir*(t-axis);
          if(d>25&&d<76)list.push({lo:d-3.14,hi:d+3.14,kind:'crossing'})
       }
       for(const j of q.slow10.junctions.get(road)||[]){
          const d=dir*(j.d-axis);
          if(d>22&&d<94)list.push({lo:d-j.half-4.82,hi:d+j.half+4.82,kind:'junction'})
       }
       const entrance=(p,pad)=>{
          if(!p||!Number.isFinite(p.x+p.z)||v(p)<22||v(p)>74)return;
          keep(a.at(u(p),22.15),p,pad,'frontage')
       };
       for(const b of q.buildings)if(b.street===road)entrance(b.entry,3.44);
       for(const c of q.civicSites||[])entrance(c.entry,4.27)
    }
    // Leave the original timetable visible and its two-sided approach
    // unoccupied even when a shelter has to move to the in-town side.
    const sign=Boulevard10.section.stop-4.091;
    list.push({lo:sign-1.19,hi:sign+1.19,kind:'timetable'});
    return list
 }
 function available(a,d,w,held){
    const q=a.q,extent=w*.5+.054;
    if(held.some(o=>d+extent>o.lo&&d-extent<o.hi))return false;
    for(let j=-5;j<=5;j++)for(const v of [21.99,22.69,23.43,23.877]){
       const p=a.at(d+j*w*.1,v),{x,y,z}=p;
       if(abs(surfaceAt(x,z,y)-y)>.115||Footbridge10.reserved(x,z,.431))return false;
       if((q.avenue?.trees||[]).some(t=>hypot(t.x-x,t.z-z)<.97)||
          (q.avenue?.lights||[]).some(t=>hypot(t.x-x,t.z-z)<.71))return false;
       const lo=v<23?2.024:.133;
       if(Skins10.overlaps(x,z,y+lo,y+3.087,.273))return false;
       for(const b of walls.get(locKey(x,z))||blank)
          if(b.top>y+lo&&b.bottom<y+3.087&&hit(b,x,z,.32))return false
    }
    return true
 }
 // Search both directions on this one curb. Prefer three seats close
 // to boarding, then a shorter canopy, without approaching an intersection.
 const candidates=[];
 for(let j=0;j<=72;j++)for(const side of j?[1,-1]:[1]){
    const d=Boulevard10.section.stop+side*j*.25;
    for(const [w,cost] of [[4.47,0],[3.22,1.48],[2.72,3.31]]){
       if(d-w*.5>=32.7)candidates.push([d,w,j*.25+cost])
    }
 }
 candidates.sort((a,b)=>a[2]-b[2]);
 for(const a of Liner100.stops){
    const held=reservations(a),pair=candidates.find(([d,w])=>available(a,d,w,held));
    if(!pair){failed.push(a.index);continue}
    const [d,w]=pair,at=(u,v)=>a.at(d-u,23.407-v);
    const p=at(0,0),yaw=Math.atan2(a.dz,-a.dx);
    const tint=a.q.style===7||a.q.style===8?0x426555:a.q.style===4?0x9f5035:0x126e75;
    const {g,chairs}=template(tint,w);
    const obj=R8.group('候车 · '+a.line.code,Liner100.root,p.x,p.y,p.z,yaw);
    obj.add(g.clone());R8.visibility(obj,p.x,p.y+1.38,p.z,104);
    const boxes=[];
    function body(u,v,width,depth,lo,hi,type){
       const b=at(u,v);
       boxes.push(block(b.x,b.z,width,depth,yaw/rad,b.y+lo,b.y+hi,type))
    }
    body(0,-.37,w-.326,.165,0,2.547,'glass');
    body(0,.49,w,2.02,2.387,2.894,'roof');
    for(const x of chairs)body(x,.02,.619,.613,.001,.908,'seat');
    sites.push({a,d,w,p,yaw,chairs,boxes,obj})
 }
 return {sites,failed,source,templates,reservations}
})();

// A single survey for M, O and the street-level signs. Never send the
// navigation pin to a traffic lane, a bridge deck or a lift shaft.
partial9.streetOrder104=(()=>{
 'use strict';
 const points=[],look=new Map(),live=new Map(),districts=[];
 const record=(kind,id,name,p,stationId,code,detail,priority,read)=>{
    const {x,y,z}=p;
    if(![x,y,z].every(Number.isFinite)||look.has(id))return;
    const row={kind,id,name,x,y,z,stationId,code,detail,priority};
    if(Number.isFinite(p.yaw))row.yaw=p.yaw;
    points.push(row);look.set(id,row);if(read)live.set(id,read)
 };
 const facing=(p,to)=>Math.atan2(to.x-p.x,p.z-to.z);
 for(const a of Transit9.stations){
    // Use the same direction as Trips.point. entry.yaw is a road tangent.
    const yaw=Math.atan2(-Math.sin(a.angle),Math.cos(a.angle));
    record('bus',a.key,a.title,{...a.entry,yaw},a.key,a.num<13?'T1':'T2',a.desc,83)
 }
 for(const a of Greenway10.stops)record('bus',a.key,a.title,a.entry,a.key,'T3',a.side,81);
 for(const [code,line] of [['T4',partial9.riverRide],['A3',CoastRide10],['M1',PassRoad10]]){
    if(!line)continue;
    for(const a of line.platforms){
       const next=line.stations[line.routes[a.leg].to];
       record('bus',code+'/'+a.leg,a.name,{x:a.x,y:a.y,z:a.z,yaw:line.curb(a,0).yaw},a.id,code,'下一站 · '+next.name,87)
    }
 }
 for(const a of Liner100.stops){
    const details=a.dir+'口 · 往'+a.to.q.name;
    record('bus','liner/'+a.index,a.q.name,{x:a.x,y:a.y,z:a.z,yaw:Liner100.curb(a,0).yaw},a.q.id,a.line.code,details,85,()=>{
       const {eta}=Liner100.next(a);
       return !Number.isFinite(eta)?details:eta<1?'即将停靠':'约 '+Math.ceil(eta)+' 秒'
    })
 }
 for(const b of Footbridge10.bridges)for(const [i,u] of b.access104.entries()){
    record('bridge',b.id+'/'+i,b.name,u,null,'天桥',u.mode+' · '+u.target+' · '+u.route,u.exit?65:76)
 }
 for(const b of GalleriaPassage10.sites)for(const [i,u] of b.access104.entries()){
    record('underpass',b.m.id+'/B1/'+i,b.name,u,b.m.id,'B1',u.from+u.number+'号梯 · '+u.detail,72)
 }
 const J=StreetSignals10,linked=new Map();
 for(const t of J.walkArms104){
    let row=linked.get(t.s);if(!row)linked.set(t.s,row=new Map());
    row.set(t.walk,t)
 }
 for(const q of Boroughs10.areas){
    const kinds={},walks=q.slow10?.segments||[];
    let controlled=0,passive=0;
    for(const [i,s] of walks.entries()){
       kinds[s.kind]=(kinds[s.kind]||0)+1;
       const r=s.road;
       for(const [j,d] of (s.zebras||[]).entries()){
          const t=linked.get(s)?.get(d);
          const v=SlowStreets10.pavement(q,r,d);
          const offset=(t?.side||1)*v,p=SlowStreets10.at(r,d,offset);
          p.yaw=facing(p,SlowStreets10.at(r,d,-offset));
          if(t)controlled++;else passive++;
          record('crossing',q.key+'/walk/'+i+'/'+j,q.name+' · 斑马线',p,null,'过街',
             t?s.broad?'有信号 · 中央安全岛':'有信号 · 路缘灯':'让行过街',t?43:32,
             t?()=>J.walk104(t)?s.broad?'分段通行':'请通行':'等候':null)
       }
    }
    districts.push({key:q.key,name:q.name,kinds,controlled,passive,
       type:q.marine?'港湾步行区':['','商港','会展','滨水','工场','商务','沙湾','山镇','文化'][q.style],
       lamps:q.lights.length+(q.avenue?.lights?.length||0),platforms:Liner100.byTown.get(q.key)?.length||0,
       bridge:Footbridge10.byTown.has(q.key),underpass:!!q.mall?.passage})
 }
 for(const a of J.yield104){
    const entry=a.route?a.route.at(a.d,5.79):{x:a.x,y:a.y,z:a.z};
    const to=a.route?a.route.at(a.d,-5.79):{
       x:a.x+a.tz*a.side*a.loops[0].bank.e,z:a.z-a.tx*a.side*a.loops[0].bank.e};
    entry.yaw=facing(entry,to);
    record('crossing',a.id,a.route?a.route.name+' · 斑马线':'滨岸斑马线',entry,null,'过街','让行过街',32,
       ()=>J.warning104(a)?'注意来车':'让行过街')
 }
 function query({x=0,z=0,r=Infinity,mini=false,px=1}={}){
    const distance=p=>(x-p.x)**2+(z-p.z)**2;
    const result=[],pad=mini?15:21;
    // At island scale the network lines and named towns already carry
    // the map. Co-located directions separate only on the street zoom.
    if(px<(mini?.069:.045))return result;
    const visible=points.filter(p=>distance(p)<=r*r&&
       (p.kind==='bus'||(p.kind==='crossing'?px>=(mini?1.35:.84):px>=.18)));
    visible.sort((a,b)=>b.priority-a.priority||distance(a)-distance(b));
    for(const p of visible){
       if(result.some(v=>((p.x-v.x)**2+(p.z-v.z)**2)*px*px<pad*pad))continue;
       result.push(p);
       if(result.length>=(mini?16:108))break
    }
    return result
 }
 const status=id=>live.get(id)?.()??look.get(id)?.detail??'';
 return {points,districts,query,status,byId:look}
})();
