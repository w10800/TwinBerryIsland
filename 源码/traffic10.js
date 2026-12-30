// Town streets are surveyed in metres, east +X, south +Z. A vehicle's local
// +Z is its nose. Each closed itinerary owns the right half of its streets.
const Traffic10=(()=>{
 'use strict';
 const {min,max,abs,hypot,cos,sin,sqrt,PI,floor,ceil}=Math,TAU=2*PI;
 const {hash,group,model,phong}=R8;
 const clip=(x,a,b)=>max(a,min(b,x)),mod=(x,n)=>x-n*floor(x/n);
 const root=group('街区交通 · 岛上日常',scene);
 const cities=[],fleet=[],batches=[];
 const palette=[0xe4e8e1,0x245668,0x648c90,0x9c4437,0xbbc4c8,0xece4ca,0x3e596e,0x397572,0xadb3a6,0x36414e,0xb9d5d1,0x9f6548];
 // Width includes the mirrors. Cabin limits and axles are in local metres.
 const types=[
   ['海岬休旅',4.62,2.11,1.84,.362,1.435,.999,-1.94,1.314,1.726],
   ['流线轿车',4.54,2.00,1.51,.323,1.411,.851,-1.56,1.243,1.468],
   ['琥珀出租',4.44,2.01,2.122,.323,1.361,.91,-1.976,1.769,1.92],
   ['双湾旅行',4.92,2.07,1.89,.349,1.49,.933,-2.173,1.348,1.594],
   ['海蓝接驳',5.76,2.27,2.625,.386,1.806,1.059,-2.788,2.731,2.51]
 ].map(([name,length,width,height,wheel,axle,belt,rear,front,roof],id)=>({
   id,name,hl:length/2,hw:width/2,height,wheel,axle,belt,rear,front,roof,
   side:width/2-.112,bus:id===4,taxi:id===2,wagon:id===3
 }));
 const nearStreet=r=>r.j?min(2.055,(r.width*.5-2.9)*.503):2.625;
 const key=(i,j)=>i*64+j;
 // Timetable for the original seven-car services. They run on pairs
 // of blocks where removing a bend can drop a length-based estimate to
 // six. Preserve the cars and IDs, changing only distance along the lane.
 const sevenCarService=new Set([
   4698,8303,10169,10232,10813,10815,11005,11007,11714,13771,
   15384,15382,15319,18213,21626,21624,21818,21816,23747,24328
 ]);
 function network(q){
   // Never enter a bus approach, including the returning portion of the
   // hairpin near the stop. The campus through route uses both N and S.
   const busy=new Set((partial9.liner?.byTown.get(q.key)||[]).map(a=>a.port));
   if(q.key==='south'){busy.add('N');busy.add('S')}
   const H=q.streets.filter(r=>r.orientation).sort((a,b)=>a.cross-b.cross);
   const V=q.streets.filter(r=>!r.orientation).sort((a,b)=>a.cross-b.cross);
   const cells=new Set(),blocks=[];
   // The two upland centres have a very sparse core between their booked
   // approaches. Keep a return shuttle on a free arm between junctions.
   const core=q.key==='woods'?'S':q.key==='red'?'E':'';
   const main=core==='S'?V:H,cross=core==='S'?H:V;
   const spine=main.find(r=>r.j===0),origin=cross.find(r=>r.j===0),end=cross.find(r=>r.j===1);
   const shuttle=core&&!busy.has(core)&&spine&&origin&&end&&fits(spine,origin.cross,end.cross)
     &&spine.cross>=end.a&&spine.cross<=end.b;
   // If an approach was lengthened, keep the turn on the original street.
   function inside(r,a,b){
     const base=r.wayBase10||r;
     return a>=max(r.a,base.a)&&b<=min(r.b,base.b)
   }
   function fits(r,a,b){
     if(b-a<=45||!inside(r,a,b))return false;
     if(r.j!==0)return true;
     const dir=r.orientation?(a>=q.x?'E':'W'):(a>=q.z?'S':'N');
     return !busy.has(dir)
   }
   for(let i=0;i<V.length-1;i++)for(let j=0;j<H.length-1;j++){
     const west=V[i],east=V[i+1],north=H[j],south=H[j+1];
     if(east.j-west.j!==1||south.j-north.j!==1)continue;
     // A turning head reserves its entire intersection.
     if(shuttle&&west.j<=(core==='E'?1:0)&&east.j>=0&&north.j<=(core==='S'?1:0)&&south.j>=0)continue;
     if(!fits(north,west.cross,east.cross)||!fits(south,west.cross,east.cross)||
        !fits(west,north.cross,south.cross)||!fits(east,north.cross,south.cross))continue;
     const score=(west.j+.5)**2+(north.j+.5)**2+hash(q.index+21,key(i,j))*1.6;
     blocks.push({i,j,score});cells.add(key(i,j))
   }
   // Tile without overlaps. Some circuits span two or four blocks, so
   // through movements and turning traffic share the same signal phases.
   const city={q,busy,loops:[],cars:[],clock:hash(q.index,29)*24};
   if(shuttle)city.loops.push(survey(city,[spine,end,spine,origin],819,true));
   for(const b of blocks.sort((a,b)=>a.score-b.score)){
     let {i,j}=b;
     if(!cells.has(key(i,j)))continue;
     let w=1,h=1;
     const merge=blocks.length>6||blocks.length>2&&hash(q.index+9,key(i,j))<.47;
     if(merge){
       const order=hash(i+q.index,j+21)<.5?[0,1]:[1,0];
       for(const k of order){
         if(w*h>1&&blocks.length<15)break;
         const outward=(k?H[j]:V[i]).j<0?-1:1;
         for(const d of [outward,-outward]){
           const u=i+(k?0:d),v=j+(k?d:0);
           if(!cells.has(key(u,v))||!cells.has(key(u+w-1,v+h-1)))continue;
           if(k){h++;j=min(j,v)}else{w++;i=min(i,u)}
           break
         }
       }
     }
     for(let x=i;x<i+w;x++)for(let z=j;z<j+h;z++)cells.delete(key(x,z));
     const loop=survey(city,[H[j],V[i+w],H[j+h],V[i]],key(i,j));
     city.loops.push(loop);
     if(city.loops.length>=(q.dense?8:6))break
   }
   // A short grid with coaches on all four arms has no complete dry
   // block. Join the two lanes at adjacent, surveyed side intersections.
   if(!city.loops.length){
     for(const r of H.filter(r=>abs(r.j)===1))for(const j of [-2,1]){
       const a=V.find(v=>v.j===j),b=V.find(v=>v.j===j+1);
       if(!a||!b||!fits(r,a.cross,b.cross)||[a,b].some(v=>!inside(v,r.cross,r.cross)))continue;
       city.loops.push(survey(city,[r,b,r,a],key(j,r.j),true))
     }
   }
   // Every district gets all five silhouettes before repeating a model.
   let n=0;
   for(const loop of city.loops){
     const minimum=loop.folded?(loop.legs[0].road.j?3:6):sevenCarService.has(loop.seed)?7:5;
     const count=clip(Math.round(loop.length/(q.dense?67:76)),minimum,11);
     const shift=hash(loop.seed,30);
     for(let k=0;k<count;k++){
       const id=fleet.length,rnd=hash(q.index*321+id,29);
       const spec=types[n<5?(n+q.index)%5:rnd<.25?0:rnd<.57?1:rnd<.73?2:rnd<.926?3:4];
       const space=loop.length/count,dist=mod((k+shift+(hash(id,91)-.5)*.34)*space,loop.length);
       const paint=spec.taxi?0xffb729:spec.bus?0x148aa8:palette[floor(hash(id,39)*palette.length)];
       addCar(city,loop,spec,paint,dist,(spec.bus?7.15:8.1)+hash(id,78)*2.08);
       n++
     }
     orderLane(loop)
   }
   if(typeof DoubleWay10!=='undefined'&&DoubleWay10.enabled(q))DoubleWay10.route(city,survey,{pose,orderLane,initialSpeed});
   cities.push(city)
 }

 function addCar(city,loop,spec,paint,d,cruise){
   const car={id:fleet.length,loop,spec,paint:new T.Color(paint),d,vel:0,cruise,
     spin:0,blinkMetres:0,brake:false,commit:null,gate:0,stopped:0,reason:''};
   pose(loop,d,car);
   car.vel=initialSpeed(car,city.clock);
   loop.cars.push(car);city.cars.push(car);fleet.push(car)
 }
 function orderLane(loop){
   loop.cars.sort((a,b)=>a.d-b.d);
   loop.cars.forEach((c,i)=>c.lead=loop.cars[(i+1)%loop.cars.length])
 }

 // Sample bent streets once on their true longitudinal world coordinates.
 // The resulting arclength table drives movement, occupancy and wheel travel.
 function survey(city,sides,seed,folded=false,core=false,returnRadius=3.17){
   const {q}=city,loop={folded,seed:seed+q.index*901,q,cars:[],legs:[],gates:[],knots:[],length:0};
   // At a right turn even a shuttle's outer front corner must remain
   // inside its own block: R + lane > hypot(R + halfWidth, halfLength).
   const shifted=core&&typeof Dogleg10!=='undefined'&&Dogleg10.enabled(q);
   const cut=t=>shifted?t.cross+(t===sides[3]?1:-1)*Dogleg10.inset(t):
     core&&t.j?t.cross-8.6*Math.sign(t.j):t.cross;
   const R=6.32,N=loop.knots,rows=sides.map((r,i)=>r.cross+nearStreet(r)*(i===0||i===3?1:-1));
   const [north,east,south,west]=rows;
   function point(x,z){
     const prev=N[N.length-1];
     if(prev){
       const gap=hypot(x-prev.x,z-prev.z);
       if(gap<1e-6)return prev;
       loop.length+=gap
     }
     const p={x,z,d:loop.length};N.push(p);return p
   }
   for(let i=0;i<4;i+=folded?2:1){
     const road=sides[i],h=road.orientation,s=i<2?1:-1,line=rows[i];
     const a=folded?cut(sides[i?1:3]):[west,north,east,south][i]+s*R;
     const b=folded?cut(sides[i?3:1]):[east,south,west,north][i]-s*R;
     const turn=shifted?2.856:road.j?returnRadius:2.66,sign=h?1:-1;
     const lane=folded?road.cross+sign*s*(shifted?2.146:nearStreet(road)):line;
     // A local return follows the inside circular track through 180°.
     // Preserve nominal block limits for the network and signal survey.
     const centre=road.rotary40,home=h?q.x:q.z;
     const inbound=folded&&centre&&abs(b-home)<.01;
     const outbound=folded&&centre&&abs(a-home)<.01;
     function across(d){
       if((inbound||outbound)&&abs(d-home)<11.2){
          const p=Boulevard10.atRotary(road,d,lane-road.cross);
          return h?p.z:p.x
       }
       const offset=road.bend?road.bend(d):0;
       const edge=min(abs(d-a),abs(b-d)),f=min(1,edge/4);
       const flare=folded?max(0,1-edge/9.76):0;
       return lane+offset*f*f*(3-2*f)+sign*s*(turn-(shifted?2.146:nearStreet(road)))*flare*flare*(3-2*flare)
     }
     const begin=point(h?a:across(a),h?across(a):a),count=ceil(abs(b-a)/.53);
     const leg={road,a,b,s,line:lane,d:begin.d,first:N.length-1};
     for(let k=1;k<=count;k++){
       const d=a+(b-a)*k/count;
       const v=across(d);
       point(h?d:v,h?v:d)
     }
     leg.end=loop.length;leg.last=N.length-1;loop.legs.push(leg);
     for(const t of q.streets){
       if(h===t.orientation||road.cross<t.a||road.cross>t.b)continue;
       const halfCross=SlowStreets10.half(q,t,road.cross);
       const stop=t.cross-s*(shifted?Dogleg10.inset(t)+4.12:halfCross+3.978);
       if(s*(stop-a)<0||s*(b-stop)<0)continue;
       const u=(stop-a)/(b-a)*count,j=min(count-1,floor(u)),p=N[leg.first+j],r=N[leg.first+j+1];
       const d=p.d+(r.d-p.d)*(u-j);
       const x=h?t.cross:road.cross,z=h?road.cross:t.cross;
       const signal={d,x,z,h,s,turn:t===sides[(i+1)%4],
          shift:24*hash(x|0,z|0)+(h?0:12),side:SlowStreets10.half(q,road,t.cross)-(road.j?2.28:3.32),back:halfCross+.28};
       loop.gates.push(signal)
     }
     if(folded){
       const rad=inbound?centre.first:turn;
       for(let k=1;k<=36;k++){
         const u=k/36*PI;
         const d=b+s*rad*sin(u),v=road.cross+sign*s*rad*cos(u);
         point(h?d:v,h?v:d)
       }
       continue
     }
     const cx=h?b:line-s*R,cz=h?line+s*R:b;
     for(let k=1;k<=28;k++){
       const u=(i+k/28)*PI*.5;
       point(cx+R*sin(u),cz-R*cos(u))
     }
   }
   loop.gates.sort((a,b)=>a.d-b.d);
   N.pop(); // closing point equals the first
   const len=N.length;
   for(let j=0;j<len;j++){
     const p=N[j],a=N[(j+len-1)%len],b=N[(j+1)%len];
     const dx=b.x-a.x,dz=b.z-a.z,inv=1/hypot(dx,dz);
     p.tx=dx*inv;p.tz=dz*inv
   }
   // Signed curvature and forward/backward acceleration envelopes.
   for(let j=0;j<len;j++){
     const p=N[j],a=N[(j+len-2)%len],b=N[(j+2)%len];
     p.k=(a.tx*b.tz-a.tz*b.tx)/hypot(b.x-a.x,b.z-a.z);
     p.limit=min(10.4,sqrt(2.86/max(.0001,abs(p.k))))
   }
   for(const dir of [-1,1])for(let j=0;j<len*2;j++){
     const p=N[mod(dir*j,len)],a=N[mod(dir*(j-1),len)];
     p.limit=min(p.limit,sqrt(a.limit*a.limit+(dir>0?3.47:5.7)*hypot(p.x-a.x,p.z-a.z)))
   }
   // Resample at fixed arclength so every vehicle query is O(1).
   const size=ceil(loop.length/.375),stride=6,table=new Float32Array(stride*size);
   loop.step=loop.length/size;loop.table=table;
   for(let j=0,k=0;j<size;j++){
     const d=j*loop.step;
     while(k+1<len&&N[k+1].d<d)k++;
     const a=N[k],b=N[(k+1)%len],f=(d-a.d)/((k===len-1?loop.length:b.d)-a.d);
     let off=stride*j;
     for(const key of ['x','z','tx','tz','k','limit'])
       table[off++]=a[key]+(b[key]-a[key])*f-(key==='x'?q.x:key==='z'?q.z:0)
   }
   delete loop.knots;
   return loop
 }
 function pose(l,d,p){
   if(l.bank10)return BankTraffic10.at(l,d,p);
   if(l.highway)return highwayPose(l,d,p);
   p.y=l.q.G;
   const a=l.table,k=mod(d,l.length)/l.step,j=floor(k),i=j*6%a.length,n=(i+6)%a.length,u=k-j;
   p.x=l.q.x+a[i]+(a[n]-a[i])*u;p.z=l.q.z+a[i+1]+(a[n+1]-a[i+1])*u;
   const x=a[i+2]+(a[n+2]-a[i+2])*u,z=a[i+3]+(a[n+3]-a[i+3])*u,h=1/sqrt(x*x+z*z);
   p.tx=x*h;p.tz=z*h;p.k=a[i+4]+(a[n+4]-a[i+4])*u;
   p.limit=a[i+5]+(a[n+5]-a[i+5])*u;
   if(l.q.streetY){
      // Fit the body to all four contact patches. On a straight or
      // curved leg the road profile depends only on its longitudinal
      // coordinate. At a turn the two roads share a level landing.
      const half=p.spec?p.spec.side-.077:.834,span=p.spec?.axle||1.224;
      const along=k*l.step;
      let r=l.deck45;
      for(let j=0;!r&&j<l.legs.length;j++){
         const leg=l.legs[j];if(along>=leg.d&&along<=leg.end){r=leg.road;break}
      }
      let fr,fl,rr,rl;
      if(r?.grade){
         if(!r.graded){p.pitch=p.roll=0;return p}
         const u=r.orientation?p.x:p.z;
         const a=(r.orientation?p.tx:p.tz)*span,b=(r.orientation?p.tz:-p.tx)*half;
         fr=r.grade(u+a+b);fl=r.grade(u+a-b);
         rr=r.grade(u-a+b);rl=r.grade(u-a-b)
      }else{
         const a=span*p.tx,b=span*p.tz,x=half*p.tz,z=-half*p.tx,h=l.q.streetY;
         fr=h(p.x+a+x,p.z+b+z);fl=h(p.x+a-x,p.z+b-z);
         rr=h(p.x-a+x,p.z-b+z);rl=h(p.x-a-x,p.z-b-z)
      }
      p.y=.25*(fr+fl+rr+rl);
      p.pitch=Math.atan2(rr+rl-fr-fl,4*span);
      p.roll=Math.atan2((fr+rr-fl-rl)*cos(p.pitch),4*half)
   }
   return p
 }
 // The 48 m central box needs a longer clearance interval. Normalise
 // its twelve-second green and two-second amber to the shared lamps.
 const arrivals104=new WeakMap();
 function phase(g,t){
   if(!g.centre40)return mod(t+g.shift,24);
   const u=mod(t+g.shift+(g.h?0:8)-(arrivals104.get(g.centre40)?.delay||0),40);
   return u<12?u*.75:u<14?u-3:11+(u-14)*.5
 }
 function initialSpeed(c,t){
   // Locate by front bumper, including cars initially inside the last
   // half metre. Subtract the approach allowance only *after* wrapping.
   const l=c.loop,nose=mod(c.d+c.spec.hl,l.length);
   const g=l.gates.findIndex(g=>g.d>=nose);
   c.gate=g<0?0:g;
   const target=l.gates[c.gate],remain=max(0,mod(target.d-nose,l.length)-.54-(target.buffer45||0));
   return min(c.limit,c.cruise,phase(target,t)>=9?max(0,sqrt(5.5*remain+.64)-.8):99)
 }
 for(const q of Boroughs10.towns)if(!q.marine&&q.key!=='blueReef')network(q);

 // Find a free spoke between the square and the first street. A partial
 // arm may already be part of another loop, even without a liner stop.
 function coreRoute(city){
   if(city.doubleWay)return city.doubleWay.stem;
   const q=city.q;
   if(q.key==='woods'||q.key==='red')return null;
   if(typeof Dogleg10!=='undefined'&&Dogleg10.enabled(q))return Dogleg10.service(city,survey,821);
   for(const port of ['W','S','N','E']){
     if(city.busy.has(port))continue;
     const h=port==='W'||port==='E',sign=port==='W'||port==='N'?-1:1;
     const road=q.streets.find(r=>r.orientation===h&&!r.j);
     const origin=q.streets.find(r=>r.orientation!==h&&!r.j);
     const end=q.streets.find(r=>r.orientation!==h&&r.j===sign);
     if(!road||!origin||!end)continue;
     const u=origin.cross,v=end.cross-sign*8.6;
     const border=road.wayBase10||road;
     if(abs(u-v)<45||min(u,v)<max(road.a,border.a)||max(u,v)>min(road.b,border.b))continue;
     // The two turnarounds stay inside the 12 m paved section. Keep
     // more than a shuttle diagonal clear all the way around the head.
     let clear=true;
     outer:for(const l of city.loops){
       const a=l.table;
       for(let i=0;i<a.length;i+=6){
         const x=a[i],z=a[i+1],along=sign*(h?x:z),across=abs(h?z:x);
         if(along> -11&&along<abs(v-u)+10.08&&across<11){clear=false;break outer}
       }
     }
     if(!clear)continue;
     const sides=sign>0?[road,end,road,origin]:[road,origin,road,end];
     const l=survey(city,sides,821,true,true);
     if(l.gates.length===2)return l
   }
   return null
 }

 // Only complete the centre after all original vehicles have been placed.
 // Their IDs, positions and turn timing therefore survive the addition.
 for(const city of cities){
   const l=coreRoute(city);
   if(!l)continue;
   city.loops.push(l);city.core=l;
   const count=6,space=l.length/count,shift=hash(l.seed,83);
   const paintwork=[0xfff6dd,0xcd5539,0xe7eeee,0x62bba5,0xe1cdac,0x417aa3,0xf9ece3,0xba5841];
   for(let j=0;j<count;j++){
     const style=hash(l.seed,j+57);
     const spec=types[j===0?4:j===1?2:style<.24?0:style<.51?1:style<.72?2:style<.91?3:4];
     const paint=spec.taxi?0xffbd28:spec.bus?0x159dbc:paintwork[floor(hash(j+79,l.seed)*8)];
     const d=mod((j+shift+.364*(hash(l.seed,j+17)-.5))*space,l.length);
     addCar(city,l,spec,paint,d,7.35+style*1.93)
   }
   orderLane(l)
 }

 // Elevated service shares the same vehicle materials and visibility
 // budget but keeps its own route and headways clear of the lower street.
 for(const city of cities){
    city.express=typeof Elevated10!=="undefined"?Elevated10.assign(city.q,types):null;
    city.visibleCars=city.express?city.cars.concat(city.express.cars):city.cars
 }
 // The outside lane is reserved for Liner100. Three traffic bands
 // continue across each end of all 31 links on the surveyed carriageway.
 function highwayService(){
   const regions=[];
   if(typeof Arteries10==='undefined')return regions;
   let serial=60000;
   for(const road of Arteries10.routes){
      const rows=road.row;
      let x0=Infinity,z0=Infinity,low=Infinity,x1=-Infinity,z1=-Infinity,high=-Infinity;
      for(const p of rows){
         x0=min(x0,p.x);x1=max(x1,p.x);z0=min(z0,p.z);z1=max(z1,p.z);
         low=min(low,p.y);high=max(high,p.y)
      }
      const q={x:(x0+x1)/2,z:(z0+z1)/2,w:(x1-x0+54)/1.652,d:(z1-z0+54)/1.652,G:(low+high)/2};
      const zone={q,low,high,road,cars:[],loops:[],clock:0};
      const pattern=road.id%2?[2,3,4]:[1,3,5];
      for(let lane of pattern){
         const l=highwayLoop(road,lane,pattern.indexOf(lane));l.zone=zone;
         zone.loops.push(l);
         const cruise=22-.94*lane;
         const count=max(5,Math.round(l.length/(182+hash(road.id,lane)*67)));
         const space=l.length/count,phase=hash(lane,road.id+123);
         for(let j=0;j<count;j++){
            const id=serial++,style=hash(id,239),spec=types[l.band===2&&j%2===0?2:style<.24?0:style<.68?1:style<.762?2:3];
            const paint=spec.taxi?0xecaa1e:palette[floor(hash(id,395)*palette.length)];
            const d=(j+.23+.51*phase+(hash(id,17)-.5)*.45)*space;
            const car={id,loop:l,spec,paint:new T.Color(paint),d,cruise:cruise+hash(id,22)*2.36,
               spin:0,blinkMetres:0,brake:false,gate:0,stopped:0,reason:''};
            highwayPose(l,d,car);
            car.vel=min(car.limit,car.cruise);
            l.cars.push(car);zone.cars.push(car)
         }
         orderLane(l)
      }
      zone.visibleCars=zone.cars;regions.push(zone)
   }
   return regions
 }
 // Route bands are sorted from the median to the kerb. Across a regional
 // joint the same vehicle enters the receiving street. Only a *closed*
 // end has a turn, with straight loading frontage between quarter bends.
 const ports104=new Map(),pending104=[],stands104=[];
 function highwayLoop(road,lane,band){
   const offset=1+(lane-.5)*road.laneWidth,entry=road.entry104;
   const links=entry?entry.map(e=>Arteries10.portMap[e.q.key]?.[e.port]!=null):[true,true];
   const from=links[0]?0:road.turnback||(entry[0].kind==='through'?18.25:15),to=road.length-(links[1]?0:entry[1].kind==='through'||entry[1].kind==='return'?18.25:15);
   const path=[],runs=[],bays=[],cuts=[];
   let length=0;
   function add(d,k,turn=false,seam=false){
      const p=road.at(d,k),last=path.at(-1);
      if(last&&!seam){
         const ds=hypot(last.x-p.x,last.z-p.z);
         if(ds<.0001)return;
         length+=ds
      }
      const y=road.urban?p.y:Arteries10.surface(p.x,p.z,p.y);
      path.push({x:p.x,y:y??p.y,z:p.z,d:length,turn,seam})
   }
   const ease=t=>(t=clip(t,0,1),t*t*(3-2*t));
   // Band 3 uses the free kerb lane between junctions on terminating
   // streets. Coastal and mountain approaches retain their own bus lane.
   function side(d){
      if(!entry){
         const laneAtJoint=[5.875,9.125,15.625][band];
         return laneAtJoint+(offset-laneAtJoint)*ease((min(d,road.length-d)-10)/66)
      }
      if(band!==2)return offset;
      const end=entry[d<road.centre?0:1];
      if(end.gorge)return 15.625-3.25*ease((62-d)/22);
      if(end.kind!=='through'&&end.kind!=='return'){
         let v=0;
         for(const mark of end.stations){
            const u=abs(d-mark);
            v=max(v,1-ease((u-5)/18))
         }
         return 15.625+3.25*v
      }
      return 15.625
   }
   function leg(dir){
      const first=path.length-(dir<0&&!links[1]?1:0),start=dir>0?from:to,finish=dir>0?to:from;
      const previous=dir===1?0:1,exit=1-previous;
      const marks=[];
      if(entry&&band===2)for(const e of entry){
         if(e.kind==='through'||e.kind==='return')continue;
         e.stations.forEach((d,i)=>marks.push({d,e,i}))
      }
      const stops=marks.sort((a,b)=>dir*(a.d-b.d));
      let prev=start;
      add(prev,-dir*side(prev),false,!!(first&&links[previous]));
      function sample(d){
         const near=entry&&(band===2||min(abs(d-road.centre),abs(prev-road.centre))<74);
         const n=ceil(abs(d-prev)/(near?.34:3.8));
         for(let i=1;i<=n;i++){
            const u=prev+(d-prev)*i/n;
            add(u,-dir*side(u))
         }
         prev=d
      }
      const row=road.row;
      for(let j=dir>0?0:row.length-1;j>=0&&j<row.length;j+=dir){
         const d=clip(row[j].d,from,to);
         if((d-prev)*dir<.0001)continue;
         while(stops.length&&(d-stops[0].d)*dir>=0){
            const m=stops.shift();
            sample(m.d);
            bays.push({d:length,e:m.e,local:m.i,dir,kind:'kerb',public:true})
         }
         sample(d)
      }
      runs.push([first,path.length-1]);
      if(links[exit]){
         cuts.push({d:length,dir});
         return
      }
      const e=entry[exit],loading=e.kind!=='through'&&e.kind!=='return';
      const flat=loading?2.875:0,R=side(finish)-flat;
      const bend=(half)=>{
        const n=ceil(PI*.5*R/.39);
        for(let i=1;i<=n;i++){
           const a=PI*.5*(half+i/n);
           add(finish+dir*R*sin(a),-dir*(R*cos(a)+(half?-flat:flat)),true)
        }
      };
      bend(0);
      if(flat)add(finish+dir*R,0,true);
      bays.push({d:length,e,dir,kind:loading?'platform':'transfer',public:loading&&band===2});
      if(flat)add(finish+dir*R,dir*flat,true);
      bend(1)
   }
   leg(1);leg(-1);
   if(!links[0])path.pop();
   const n=path.length,table=new Float32Array(n*9);
   const begin=j=>path[j].seam||!j&&links[0];
   const before=j=>path[begin(j)?j:(j+n-1)%n],after=j=>path[begin((j+1)%n)?j:(j+1)%n];
   for(let j=0;j<n;j++){
      const a=before(j),b=after(j),p=path[j],u=b.x-a.x,v=b.z-a.z;
      const d=hypot(u,v);
      p.tx=u/d;p.tz=v/d;p.pitch=Math.atan2(a.y-b.y,d)
   }
   for(let j=0;j<n;j++){
      const a=before(j),b=after(j),p=path[j];
      p.k=(a.tx*b.tz-a.tz*b.tx)/hypot(a.x-b.x,a.z-b.z);
      p.limit=min(p.turn?6.1:25,sqrt(3.7/max(.0001,abs(p.k))))
   }
   for(const sign of [1,-1])for(let i=0;i<n*2;i++){
      const j=mod(sign*i,n),p=path[j],a=sign>0?before(j):after(j);
      p.limit=min(p.limit,sqrt(a.limit*a.limit+(sign>0?3.41:5.61)*hypot(a.x-p.x,a.z-p.z)))
   }
   for(let i=0;i<n;i++){
      const p=path[i];
      table.set([p.d,p.x,p.y,p.z,p.tx,p.tz,p.pitch,p.k,p.limit],9*i)
   }
   const l={road,lane,band,table,length,n,highway:true,cars:[],gates:[],runs,cuts,bays};
   for(const bay of bays){bay.loop=l;stands104.push(bay)}
   for(const cut of cuts){
      const i=cut.dir>0?1:0;
      const key=(entry?entry[i].q.key+entry[i].port:i?road.b+road.portB:road.a+road.portA)+'/'+band;
      // Compare with the same Float32 station used by highwayPose. A
      // submillimetre rounding difference must never sample the opposite
      // lane before the vehicle crosses the deck joint.
      cut.loop=l;cut.inlet=table[9*runs[i][0]];
      if(i)cut.d=table[9*runs[0][1]];
      const other=ports104.get(key);
      if(other){cut.next=other;other.next=cut}
      else ports104.set(key,cut)
   }
   return l
 }
 function highwayPose(l,d,p){
   const g=l.table;
   d=mod(d,l.length);
   let a=0,b=l.n;
   while(b-a>1){const k=(a+b)>>1;if(g[k*9]>d)b=k;else a=k}
   const i=a*9,j=b===l.n?0:b*9;
   const t=b===l.n&&l.cuts.at(-1)?.dir===-1?0:(d-g[i])/((j?g[j]:l.length)-g[i]);
   const field=k=>g[i+k]+t*(g[j+k]-g[i+k]);
   p.x=field(1);p.y=field(2);p.z=field(3);
   const u=field(4),v=field(5),length=hypot(u,v);
   p.tx=u/length;p.tz=v/length;p.pitch=field(6);p.roll=0;
   p.k=field(7);p.limit=field(8);
   return p
 }
 const highways=highwayService();
 // Dedicated through traffic on the two primary axes. The service loops
 // and coaches turning at the kerb have their own lanes. Cars below use
 // the local intersection clock and the same queues as side-street cars.
 // Recover true arclength at a surveyed signal station. A half lap
 // includes the return arc AND the extra distance around the island.
 function gateDistance(l,h,dir,t){
    const a=l.table,k=h?1:3;
    let [i,j]=l.runs[dir===1?0:1];
    if(dir*(a[j*9+k]-t)<.125)return null;
    if(dir*(t-a[i*9+k])<0){
       // At short mainland terminals the stop lies in the last few
       // metres of the return arc. Invert that actual sampled curve.
       let end=i;
       for(let s=0;s<ceil(l.n*.5);s++){
          const back=mod(end-1,l.n),u=a[back*9+k],v=a[end*9+k];
          if(dir*(v-u)<=0)return null;
          if(dir*(t-u)>=0)return a[back*9]+(t-u)/(v-u)*((end?a[end*9]:l.length)-a[back*9]);
          end=back
       }
       return null
    }
    while(j-i>1){
       const m=(i+j)>>1;
       if(dir*(a[m*9+k]-t)>0)j=m;else i=m
    }
    const u=(t-a[i*9+k])/(a[j*9+k]-a[i*9+k]);
    return a[i*9]+u*(a[j*9]-a[i*9])
 }
 function avenueService(){
   const zones=[];
   let serial=78000;
   for(const city of cities){
      const q=city.q,zone={q,urban:true,clock:city.clock,cars:[],loops:[],parent:city};
      if(!q.avenue||!q.slow10)continue;
      for(const r of q.streets.filter(s=>!s.j)){
         const h=r.orientation,len=r.b-r.a;
         const road={length:len,laneWidth:3.25,urban:true,turnback:r.jadeFlare40?.turn,rotary:r.rotary40,centre:(h?q.x:q.z)-r.a,
            row:Array.from({length:ceil(len/7.3)+1},(_,i)=>({d:min(i*7.3,len)})),
            at:(d,v)=>r.rotary40&&abs(r.a+d-(h?q.x:q.z))<24?Boulevard10.atRotary(r,r.a+d,h?-v:v):
               {x:h?r.a+d:r.cross+v,y:q.G,z:h?r.cross-v:r.a+d}};
         road.entry104=[-1,1].map(side=>{
            const e=q.ways10.ends.find(e=>e.r===r&&e.side===side);
            return {side,port:e.port,kind:e.kind,q,r,end:e,stations:Boulevard10.bays104(q,r,side).map(d=>d-r.a),gorge:!!(side<0&&r.jadeFlare40)}
         });
         for(const [band,lane] of [2,3,5].entries()){
            const l=highwayLoop(road,lane,band);l.zone=zone;
            l.avenue=r;zone.loops.push(l);
            // A guide uses the actual signal's stop coordinate in both
            // directions. The semicircles remain outside the last head.
            for(const a of q.slow10.junctions.get(r)){
               const n=a.node;
               if(!n.edges.some(s=>s.road!==r&&s.motor))continue;
               for(const dir of [-1,1]){
                  const t=a.d-dir*(a.half+3.978);
                  const d=gateDistance(l,h,dir,t);
                  if(d==null)continue;
                  l.gates.push({d,x:n.x,z:n.z,h,s:dir,turn:false,
                     shift:24*hash(n.x|0,n.z|0)+(h?0:12)})
               }
            }
            l.gates.sort((a,b)=>a.d-b.d);
            // Joined traffic now includes arrivals from both neighbour towns.
            const density=(q.dense?88:115)+hash(q.index+791,lane+8*h)*16;
            const n=max(4,Math.round(l.length/density)),span=l.length/n;
            for(let j=0;j<n;j++){
               const id=serial++,type=hash(id,145);
               const spec=types[l.band===2&&j%2===0?2:type<.21?0:type<.626?1:type<.843?2:3];
               const tint=spec.taxi?0xf0ab1c:palette[floor(hash(id,210)*palette.length)];
               let d=(j+.247+.512*hash(id,414))*span;
               for(let g of l.gates){
                  const cross=mod(d-g.d+4.29,l.length);
                  if(cross<23&&phase(g,zone.clock)>=8.17)d=mod(g.d-4.36,l.length)
               }
               const car={id,loop:l,spec,paint:new T.Color(tint),d,cruise:11.73+hash(id,98)*2.93,
                  spin:0,blinkMetres:0,brake:false,gate:0,stopped:0,reason:''};
               highwayPose(l,d,car);car.vel=initialSpeed(car,zone.clock);
               zone.cars.push(car);l.cars.push(car)
            }
            orderLane(l)
         }
      }
      zone.visibleCars=zone.cars;zones.push(zone)
   }
   return zones
 }
 const boulevards=avenueService();
 // A green aspect permits entry only after the previous stream has
 // cleared. The interlock is shared by the block services and both
 // through routes. Travel, including a delayed return, consumes real
 // metres. A pedestrian stop therefore cannot release a conflict early.
 const turns45=new Map();
 // Sampling the timetable once per lane finds the swept coach body on
 // the two distinct halves of its U-turn. Use the actual alignment and
 // cabin length including mirrors. A queue must never form in this box.
 function pocket45(q,l,g,sign){
    if(!l.highway)return;
    const liner=partial9.liner;
    const stop=liner?.byTown.get(q.key)?.find(s=>(g.h?s.dx:s.dz)===sign*g.s);
    const a=stop?.to;if(!a?.data||!liner.alignment)return;
    const line=stop.line,track=sign*Boulevard10.lanes[l.lane-1];
    const p={},dx=stop.dx,dz=stop.dz;
    // Intersect the annulus swept by the full coach with the width of
    // the largest car. Use its 2.55 m end reach and 1.20 m mirror reach.
    const turn=Boulevard10.section.turn,R=Boulevard10.lanes[5],off=abs(track);
    const near=turn-sqrt((hypot(R+1.2,2.55)+.24)**2-(off-1.055)**2);
    const far=turn-sqrt((R-1.2-.24)**2-(off+1.055)**2);
    let first=1e4,last=0;
    for(let t=a.time-13;t<a.time;t+=.04){
       liner.alignment(a,t,p);
       const x=p.x-q.x,z=p.z-q.z,v=dx*z-dz*x;
       const forward=abs(dx*p.s-dz*p.c),side=abs(dx*p.c+dz*p.s);
       if(abs(v-track)>2.55*side+1.2*forward+1.055+.24)continue;
       first=min(first,t);last=t
    }
    if(!last)return;
    const box={line,near,far,first:first+a.start-.1,last:last+a.start+.12,
       dx,dz,x:q.x,z:q.z,track,cars:l.cars};
    if(!turns45.has(a))turns45.set(a,[]);
    turns45.get(a).push(box);
    return box
 }
 // A pedestrian can step out after admission. Only a vehicle actually
 // stopped in the swept lane can detain an arriving coach. The coach
 // stays short of that lane until the rear has physically cleared.
 function coachGate45(p){
    if(p.d<p.a.arc-18)return 1;
    const bays=turns45.get(p.a);if(!bays)return 1;
    let speed=1;
    for(const box of bays){
       const time=box.first-p.a.start-p.t;
       if(time<0||time>2.22)continue;
       for(const c of box.cars){
          if(c.stopped<.1)continue;
          const x=c.x-box.x,z=c.z-box.z,d=box.dx*x+box.dz*z;
          if(abs(box.dx*z-box.dz*x-box.track)>.1)continue;
          if(d+c.spec.hl<box.near||d-c.spec.hl>box.far)continue;
          speed=min(speed,clip((time-.4)/1.82,0,1))
       }
    }
    return speed
 }
 function sweep45(box,c,remaining,list){
    if(!box||remaining<0||remaining>27)return 0;
    // Check the landing before committing. A pedestrian on the far
    // zebra can be outside the short braking horizon of a waiting car.
    for(const a of list){
       if(a.coach45||a.y-c.y>c.spec.height+.095||a.y+1.9<c.y)continue;
       const x=a.x-box.x,z=a.z-box.z,d=box.dx*x+box.dz*z;
       // A zebra on the approach side is covered by the pedestrian
       // sweep. Stopping at the far side would block the very crossing
       // that the driver is trying to leave clear.
       if(box.track>0&&d+a.r+.43<box.near)continue;
       const t=box.dx*z-box.dz*x-box.track,v=box.dx*a.vz-box.dz*a.vx;
       const radius=c.spec.hw+a.r+.43,advance=2*c.spec.hl+3.8+a.r;
       if(d<box.near-advance||d>box.far+advance)continue;
       if(min(t,t+v*1.13)<radius&&max(t,t+v*1.13)>-radius)return 1;
       // Beside an occupied crosswalk, even a waiting pedestrian can
       // step out between two vehicles. Do not follow the first car
       // until there is a full landing beyond the coach turn.
       if(box.track<0&&t+box.track<0&&abs(d-Boulevard10.section.walk)<2+a.r&&
          abs(t+box.track)<Boulevard10.section.half+a.r){
          const gap=gap104(c);
          if(gap<remaining+box.far-box.near+2*c.spec.hl+.85)return 1
       }
    }
    // Time for the back bumper to clear, allowing for a standing start.
    const d=remaining+box.far-box.near+2*c.spec.hl+.85;
    const need=.29+max(d/5.6,(sqrt(c.vel*c.vel+3.8*d)-c.vel)/1.9);
    // A line outside the draw range rejoins the running timetable
    // on first sight. Mirror that clock advance without moving any bus.
    const line=box.line,elapsed=state.time-line.last;
    const warm=line.last==null?Trips.clock?.()||0:elapsed>.36?elapsed:0;
    const ride=Trips.active?.liner;
    for(const bus of line.cars){
       const left=mod(box.last-bus.age-warm,line.cycle);
       // A guest following a partner's ride can catch up by 37.2%.
       const rate=ride?.rider&&ride.vehicle===bus?1.372:1;
       if(left<box.last-box.first+rate*need)return left
    }
    return 0
 }
 function meterCentre(city,through){
    const {q}=city,lock={stream:0,count:0},sample={},cross=new Map();
    if(!q.avenue?.centre40)return;
    arrivals104.set(q.avenue.centre40,{lock,delay:0,held:0,shift:24*hash(q.x|0,q.z|0)});
    // Opposing approaches to the island do not cross one another.
    // A right turn cuts across the outer lanes of its own approach
    // only. Keep the axis locked until every rear bumper has cleared,
    // and protect that crossing separately in each travel direction.
    const turns=Array.from({length:4},()=>({count:0,turn:null,priority:-1}));
    for(const n of q.slow10.nodes){
       // A paired crossing may link two local streets away from the main
       // axes. Both services must still start and clear under one lock.
       if(n.h.j&&n.v.j&&!n.doubleWay||!n.h.j&&!n.v.j)continue;
       if(!n.edges.some(s=>s.road.j&&s.motor))continue;
       cross.set(n.x+'/'+n.z,{stream:0,count:0,n})
    }
    for(const zone of [city,through])for(const l of zone.loops){
       let changed=false;
       for(const g of l.gates){
          if(g.x===q.x&&g.z===q.z){
             // Track the rear through the entire motor carriageway.
             // At the outer edge no perpendicular lane can meet it.
             let exit=31;
             while(exit<105){
                const p=pose(l,g.d+exit,sample);
                if(max(abs(p.x-q.x),abs(p.z-q.z))>=Boulevard10.section.curb)break;
                exit+=.25
             }
             g.centre40=q.avenue.centre40;
             const inbound=pocket45(q,l,g,-1),outbound=pocket45(q,l,g,1);
             if(inbound){
                g.approach45=inbound;
                g.buffer45=max(0,inbound.far-27.978)
             }
             const side=turns[(g.h?0:2)+(g.s>0?1:0)];
             g.meter40={lock,stream:g.h?1:2,exit,side,turn:g.turn&&!l.folded,outbound};
             // The protected right turn stays on the approach side
             // of the centre. Once a through car's rear clears the
             // centreline it cannot obstruct a following right turn.
             if(l.highway&&g.centre40.right){
                const u=g.h?q.x:q.z;
                g.meter40.after=exit-mod(gateDistance(l,g.h,g.s,u+g.s)-g.d,l.length)
             }
             if(outbound){
                const edge=pose(l,g.d+exit,sample);
                const gap=outbound.near-abs(g.h?edge.x-q.x:edge.z-q.z);
                g.meter40.entry45=gap;
                g.meter40.extent45=gap+outbound.far-outbound.near
             }
          }else{
             const arm=cross.get(g.x+'/'+g.z);
             if(!arm)continue;
             const X=arm.n.v.width*.5,Z=arm.n.h.width*.5;
             let exit=1,entered=false;
             while(exit<84){
                const p=pose(l,g.d+exit,sample);
                const inside=abs(p.x-g.x)<X+.34&&abs(p.z-g.z)<Z+.34;
                if(inside)entered=true;
                else if(entered)break;
                exit+=.25
             }
             if(!entered||exit>=84)continue;
             // Drivers in the inner through lane can move on the same
             // green as the rest of the boulevard. Right turns across
             // those lanes and side entries still own separate streams.
             const straight=!g.turn&&!(g.h?arm.n.h:arm.n.v).j;
             g.meter40={lock:arm,stream:l.highway||straight?1:g.h?2:3,exit}
          }
          const exit=g.meter40.exit+(g.meter40.extent45||0);
          // Start each service upstream of the box. Preserve ordering
          // and spacing for the following cars in a short approach.
          const ahead=c=>mod(c.d-g.d+l.length*.5,l.length)-l.length*.5;
          let limit=-.84-(g.buffer45||0),placed=false;
          for(const c of l.cars.slice().sort((a,b)=>ahead(b)-ahead(a))){
             const t=ahead(c),h=c.spec.hl;
             if(t-h>exit)continue;
             if(t+h<=limit)break;
             c.d=mod(g.d+limit-h,l.length);
             limit-=2*h+2.33;
             pose(l,c.d,c);c.vel=initialSpeed(c,zone.clock);
             c.vel=min(c.vel,placed?0:2.15);placed=changed=true
          }
       }
       if(changed)orderLane(l)
    }
 }
 for(const zone of boulevards)meterCentre(zone.parent,zone);
 // The unmetered side streets are not reseeded by meterCentre. If a
 // seeded nose straddles a stop marking, start that car at the normal
 // standstill allowance. This one-time placement never moves a live car.
 for(const city of cities)for(const l of city.loops){
    let changed=false;
    for(const c of l.cars){
       const g=l.gates[c.gate],gap=mod(g.d-c.d-c.spec.hl,l.length);
       if(gap>=.54)continue;
       c.d=mod(c.d-(.56-gap),l.length);
       pose(l,c.d,c);c.vel=0;c.brake=true;c.commit=null;changed=true
    }
    if(changed)orderLane(l)
 }
 // Reserved parking uses the traffic contact and visibility lists, while
 // loading cars remain in the live ordered lane with their brake held.
 const parked104=[];
 for(const zone of boulevards){
    const parked=[];
    for(const e of zone.q.ways10.ends){
       const places=e.court104&&[...e.court104.parking,...e.court104.aux104];
       if(!places)continue;
       for(const [i,p] of places.entries()){
          if(!p.occupied)continue;
          const id=96000+parked104.length;
          const c={...p,id,spec:types[p.model],parked104:true,vel:0,k:0,spin:0,
             power104:p.socket ? .19+.57*hash(id,163) : null,paint:new T.Color(p.paint)};
          p.driver104=c;
          parked104.push(c);parked.push(c)
       }
    }
    zone.parked104=parked;zone.visibleCars=zone.cars.concat(parked)
 }
 for(const city of cities)for(const l of city.loops)if(l.folded){
    // A short local service collects at the curb well before each
    // returning head, keeping the signal box and zebra clear.
    l.bays=[];
    for(const leg of l.legs){
       const d=leg.end-(leg.road.j?20:36);
       if(d-leg.d<13||l.gates.some(g=>abs(g.d-d)<10))continue;
       l.bays.push({loop:l,d,kind:'local',dir:leg.s})
    }
 }
 const activeZones=cities.concat(typeof BankTraffic10==='undefined'?[]:BankTraffic10.attach(types,palette),highways,boulevards);
 // Vehicles use the same oriented footprint for collision and braking.
 function touches(c,p,x,z,r){
   const dx=x-p.x,dz=z-p.z;
   if(abs(dx)>r+3.3||abs(dz)>r+3.3)return false;
   const a=max(0,abs(dx*p.tx+dz*p.tz)-c.spec.hl);
   const b=max(0,abs(dx*p.tz-dz*p.tx)-c.spec.hw);
   return a*a+b*b<=r*r
 }
 function around(q,x,z,margin){
   return abs(q.x-x)<q.w*.826+margin&&abs(q.z-z)<q.d*.826+margin
 }
 function body104(c,x,z,y,r,height){
   if(touches(c,c,x,z,r))return true;
   const t=c.open104;
   if(!t||!c.spec.taxi||y+height<c.y+.285)return false;
   // Same carriage transform as the two instanced slider meshes.
   // Test the leaf and protruding handle separately. This preserves the
   // clear aperture in front of a fully retracted door.
   const dx=x-c.x,dz=z-c.z;
   const u=dx*c.tz-dz*c.tx+.129*min(1,t*5);
   const v=dx*c.tx+dz*c.tz+1.133*clip((t-.08)/.92,0,1);
   const panel=(a,b,w,d)=>max(0,abs(u-a)-w)**2+max(0,abs(v-b)-d)**2<=r*r;
   return y<c.y+1.88&&panel(-.856,-.311,.045,.576)||
      y<c.y+.882&&y+height>c.y+.831&&panel(-.906,.102,.018,.089)
 }
 function contact(x,z,y,radius=.31,height=1.79){
   const guest=partial9.car104?.remote;
   if(guest&&y<guest.y+guest.spec.height&&y+height>guest.y&&body104(guest,x,z,y,radius,height))return true;
   for(const city of activeZones){
     const q=city.q;
     if(!around(q,x,z,radius+4))continue;
     if(city.road?y>city.high+4||y+height<city.low-.24:y>q.G+18||y+height<q.G-12)continue;
     for(const c of city.visibleCars)if(!c.remote104&&y<c.y+c.spec.height+.02&&y+height>c.y-.04){
        if(body104(c,x,z,y,radius,height))return true;
        if(c.socket&&y<c.y+1.17&&y+height>c.y+.33){
           const dx=x-c.socket.x,dz=z-c.socket.z;
           const span=(c.x-c.socket.x)*c.tz-(c.z-c.socket.z)*c.tx;
           const t=(dx*c.tz-dz*c.tx)/span;
           if(t>0&&t<1&&abs(dx*c.tx+dz*c.tz)<radius+.044)return true
        }
     }
   }
   return false
 }
 function ceiling(x,z){
   const guest=partial9.car104?.remote;
   let high=guest&&touches(guest,guest,x,z,3.42)?guest.y+guest.spec.height+.35:0;
   for(const city of activeZones)if(around(city.q,x,z,8))
     for(const c of city.visibleCars)if(!c.remote104&&touches(c,c,x,z,3.42))high=max(high,c.y+c.spec.height+.35);
   return high
 }
 const seen=new Map(),walkers=[],testPose={};
 function pedestrians(city,t){
   const {q}=city;
   walkers.length=0;
   function add(p,key,r){
     if(!p||!city.road&&abs(p.y-q.G)>16.18||!around(q,p.x,p.z,6))return;
     let a=seen.get(key);
     if(!a){a={x:p.x,z:p.z,t,vx:0,vz:0};seen.set(key,a)}
     const dt=t-a.t;
     if(dt>0&&dt<.35&&hypot(a.x-p.x,a.z-p.z)<11*dt){
       a.vx=.45*a.vx+.55*(p.x-a.x)/dt;a.vz=.45*a.vz+.55*(p.z-a.z)/dt
     }else if(dt!==0)a.vx=a.vz=0;
     a.x=p.x;a.z=p.z;a.y=p.y;a.t=t;a.r=r;a.walker45=key==='player'&&r===.405;
     walkers.push(a)
   }
   if(!Trips.active?.cab104?.seated)add(P,'player',state.travel==='scooter'?.91:.405);
   if(state.peer?.trip?.kind!=='car104'||!state.peer.trip.ready)add(state.peer,'peer',.49);
   // The large U-turn pockets are inside lane six. Project approaching
   // coaches before their wheels enter the intersections with lanes 2–5.
   if(city.urban){
      const list=Liner100.byTown.get(q.key);
      if(list)for(let t of list)for(let c of t.line.cars){
         const p=c.p;if(p?.a!==t.to||p.d<p.a.arc-18)continue;
         if(p.d>p.a.arc+PI*18.875+3)continue;
         for(let j of [-2.04,0,2.04]){
            walkers.push({x:p.x+j*p.s,y:p.y,z:p.z-j*p.c,r:1.218,coach45:true,vx:p.s*p.speed*(c.turnPace45??1),vz:-p.c*p.speed*(c.turnPace45??1)})
         }
      }
   }
   if((city.road||abs(P.y-q.G)<18)&&around(q,P.x,P.z,150)){
     if(typeof Crowd10!=='undefined')for(const a of Crowd10.list)add(a,a.lane,.435);
     for(const a of partial9.guests?.travellers||[])add(a,a.name,.445);
     if(typeof people!=='undefined')for(const a of people)if(a.act)add(a.act,a,.431)
   }
   if(seen.size>128)for(const [k,a] of seen)if(t-a.t>2)seen.delete(k);
   return walkers
 }
 // Look along the *curved* path, not a ray tangent to the car. Predict
 // lateral crossings and retain a final swept guard for sudden step-outs.
 function clearAhead(c,list){
   let free=1e5;
   const range=4.3+c.vel*.56+c.vel*c.vel/6.4;
   for(const a of list){
     const dx=a.x-c.x,dz=a.z-c.z;
     if(a.y-c.y>c.spec.height+.095||a.y+1.9<c.y||abs(dx)>range+8||abs(dz)>range+8)continue;
     const side=abs(dx*c.tz-dz*c.tx),s=dx*c.tx+dz*c.tz;
     if(s< -c.spec.hl-a.r-.45||side>range+3.6)continue;
     if(c.loop.bank10&&BankTraffic10.beside(c,a,s,side,testPose,touches))continue;
     // The player may be waiting beside a car that is already across
     // the zebra. Test the full remaining side and tail sweep, as on
     // the riverside lanes, before allowing it to finish passing.
     if(c.loop.avenue&&c.meter40&&a.walker45&&s<c.spec.hl&&
        side>c.spec.hw+bodyRadius+.02&&a.vx*a.vx+a.vz*a.vz<.04){
        let clear=true;
        for(let d=.04;d<c.spec.hl+s+.85;d+=.08){
           const p=pose(c.loop,c.d+d,testPose);
           if(touches(c,p,a.x,a.z,bodyRadius+.02)){clear=false;break}
        }
        if(clear)continue
     }
     if(touches(c,c,a.x,a.z,a.r+.055))return 0;
     if(s<-.35&&side>c.spec.hw+a.r+1)continue;
     // A 0.55m advance is smaller than the bumper's swept guard width.
     const edge=across104(c.loop,c.d),until=edge?mod(edge.d-c.d,c.loop.length):Infinity;
     for(let d=.175;d<range&&d<free+.81;d+=.55){
       const p=d>=until?pose(edge.next.loop,edge.next.inlet+d-until,testPose):pose(c.loop,c.d+d,testPose);
       const time=min(1.13,d/max(2.4,c.vel));
       if(touches(c,p,a.x,a.z,a.r+.245)||
          touches(c,p,a.x+a.vx*time,a.z+a.vz*time,a.r+.405)){
         free=min(free,max(0,d-.79));break
       }
     }
   }
   return free
 }
 // Keep space for the last car to leave before admitting a platoon.
 // Compact blocks have only four or five spaces between stop lines.
 // Count the real body lengths and following gaps down to the next
 // stop, even while that queue is still rolling towards a red light.
 function exitFull(c,g){
    const l=c.loop;
    if(!l.highway)return false;
    const next=l.gates[(c.gate+1)%l.gates.length];
    const span=mod(next.d-g.d,l.length);
    let free=span-g.meter40.exit-(g.meter40.extent45||0)-(next.buffer45||0)-2*c.spec.hl-2;
    if(free<3||free>75)return false;
    for(let a=c.lead;a!==c;a=a.lead){
       if(mod(next.d-a.d,l.length)>span+4+(g.buffer45||0))break;
       free-=2*a.spec.hl+2.14;
       if(free<0)return true
    }
    return false
 }
  // Keep the backward link across the road boundary while approaching it.
 // Lanes are ordered again only after an actual change of street.
 const across104=(l,d)=>{
    const cuts=l.cuts;
    if(!cuts?.length)return null;
    return cuts.length===1||d<cuts[0].d?cuts[0]:cuts[1]
 };
 function gap104(c){
    const l=c.loop,own=c.lead;
    let lead=own,gap=own===c?Infinity:mod(own.d-c.d,l.length);
    const cut=across104(l,c.d);
    if(cut){
       const end=mod(cut.d-c.d,l.length);
       if(gap>=end){
          gap=Infinity;
          if(end<114){
             const target=cut.next,way=target.loop;
             for(const v of way.cars){
                const d=end+mod(v.d-target.inlet,way.length);
                if(d<gap){gap=d;lead=v}
             }
          }
       }
    }
    c.ahead104=lead;
    return gap-c.spec.hl-lead.spec.hl-1.85
 }
 function transfer104(){
    for(const c of pending104){
       const {next}=c.change104,l=c.loop,b=next.loop,d=c.d;
       const remove=list=>list.splice(list.indexOf(c),1);
       remove(l.cars);remove(l.zone.cars);
       if(l.zone.urban)remove(l.zone.visibleCars);
       if(b.zone.urban)b.zone.visibleCars.push(c);
       c.loop=b;c.d=mod(next.inlet+mod(d-c.change104.d,l.length),b.length);
       b.cars.push(c);b.zone.cars.push(c);orderLane(l);orderLane(b);
       pose(b,c.d,c);
       c.gate=0;c.commit=null;
       if(b.gates.length)initialSpeed(c,b.zone.clock);
       c.change104=null;c.nextBay104=null;
       c.crossings104=(c.crossings104||0)+1
    }
    pending104.length=0
 }
 // Book a berth on approach and consume measured travel before opening.
 // Stops are indexed by forward distance, including after a survey seam.
 function berth104(c,dt){
    const l=c.loop,bays=l.bays;
    if(!bays?.length)return Infinity;
    if(c.park104){
       c.pause104=max(0,c.pause104-dt);
       if(c.hold104||c.doorWait104||c.pause104>0||c.open104>.001)return 0;
       if(c.park104.kind==='platform'){
          const b=c.park104;
          b.depart104=(b.depart104||0)+1;b.lastCar104=c.id
       }
       c.lastBay104=c.park104;c.park104=null;c.until104=7
    }
    c.until104=max(0,(c.until104||0)-c.move||0);
    if(!c.nextBay104){
       const cut=across104(l,c.d);
       let range=cut?mod(cut.d-c.d,l.length):l.length;
       for(const b of bays){
          if(b===c.lastBay104&&c.until104||(b.kind==='kerb'||b.kind==='street')&&!c.spec.taxi)continue;
          if(c.booked104&&c.booked104!==b&&b.kind!=='platform'&&b.kind!=='transfer')continue;
          const d=mod(b.d-c.d,l.length);
          if(d<range){c.nextBay104=b;range=d}
       }
    }
    const b=c.nextBay104;
    if(!b)return Infinity;
    const d=mod(b.d-c.d,l.length);
    if(d>.021||c.vel>.16)return d;
    c.park104=b;c.nextBay104=null;
    if(b.kind==='platform')b.calls104=(b.calls104||0)+1;
    if(c.booked104===b)c.hold104=true;
    c.pause104=b.kind==='local'?1.72:b.kind==='transfer'?1.5:b.public&&c.spec.taxi?4.8:2.65+hash(c.id,b.dir)*1.84;
    return 0
 }
 function step(city,list,dt){
   if(city.urban){
      for(const v of city.parked104)if(v.socket&&v.power104<1)v.power104=min(1,v.power104+dt/247);
      // Extend the final all-red interval for the real tails in the
      // box. Both the approach and StreetSignals10 use this same delay.
      // Do not steal the beginning of the next movement's green.
      const h=arrivals104.get(city.q.avenue.centre40);
      if(h){
         const stamp=mod(city.clock+h.shift-h.delay,40);
         const passage=stamp<20?1:2,remain=stamp<20?20-stamp:40-stamp;
         if(remain<.46&&h.lock.count&&h.lock.stream===passage&&h.held<8){
            h.delay+=dt;h.held+=dt
         }else if(remain>1)h.held=0
      }
   }
   city.clock+=dt;
   for(const c of city.cars){
     if(c.change104){c.move=0;continue}
     if(c.spec.taxi){
        const blocked=c.park104?.public&&partial9.car104?.doorBlocked(c);
        const open=c.park104?.public&&(c.pause104>.91||c.door104||blocked&&c.open104>.001);
        c.doorWait104=!!blocked;
        if(blocked&&!c.open104&&c.pause104>0)c.pause104=max(c.pause104,2.39);
        const retract=blocked&&c.open104>=.2&&c.open104<1&&!partial9.car104.doorBlocked(c,true);
        if(!blocked||retract)c.open104=clip((c.open104||0)+(open?1:-1)*dt*1.52,0,1)
     }
     const l=c.loop,hl=c.spec.hl,follow=gap104(c),next=c.ahead104;
     let safe=max(0,follow),goal=min(c.limit,c.cruise,city.urban?13.4:24.5),why='';
     const front=max(0,sqrt(next.vel*next.vel+6.9*safe+6.25)-2.5);
     if(front<goal){goal=front;why='queue'}
     const portal=across104(l,c.d),reach=portal?mod(portal.d-c.d,l.length):Infinity;
     if(reach<98){
        const b=portal.next.loop;
        const speed=b.avenue?min(10.25,b.gates.reduce((v,g)=>min(v,sqrt(5*max(0,mod(g.d-portal.next.inlet,b.length)-hl-2))),12)):19.2;
        goal=min(goal,sqrt(speed*speed+5*reach))
     }
     const bay=berth104(c,dt);
     if(bay<safe){
        safe=bay;
        const speed=max(0,sqrt(6.2*bay+.227)-.476);
        if(speed<goal){goal=speed;why='berth'}
     }
     const target=l.gates[c.gate];
     const gate=target&&mod(target.d-c.d,l.length)<reach?target:null,offset=gate?.buffer45||0;
     const line=gate?mod(gate.d-c.d-hl,l.length):Infinity;
     const remaining=max(0,line-.48-offset);
     const signal=gate?phase(gate,city.clock):0;
     // Nine seconds green, two amber and an all-red interlock. Commit
     // through amber only when a comfortable stop is no longer possible.
     // Leave time for the extra arclength of a return over a through
     // crossing. Drivers inside their braking distance still proceed.
     const extra=gate?.centre40&&l.folded?(gate.meter40.exit-2*Boulevard10.section.half)/c.cruise:0;
     const caution=signal>=9-.75*extra;
     // Amber admission must reach the painted station, not just the
     // upstream queue detector. Account for a decelerating leader and
     // leave one physics step for the actual crossing.
     const timely=signal<9||line+.025<=min(c.vel,goal)*max(0,11-signal-dt);
     if(!caution||!timely||signal>=11||c.vel<.38)c.commit=null;
     else if(remaining<c.vel*c.vel/7+.15*c.vel&&c.vel>.41)c.commit=gate;
     const meter=gate?.meter40;
     // A queue stops upstream of a coach sweep. Admit a car only
     // while there is time to reach the painted line before red.
     const late=offset&&signal<11&&(signal<9?14-signal/.75:11-signal)<
          .2+max((offset+.6)/5.6,(sqrt(c.vel*c.vel+3.8*(offset+.6))-c.vel)/1.9);
     const side=meter?.side,full=meter&&remaining<45&&exitFull(c,gate);
     // A queue still waiting after an entire red period gets first
     // opportunity next green. A driver yielding to a pedestrian cannot
     // reserve an empty crossing indefinitely.
     if(side&&signal>=11&&side.turn!==meter.turn&&!full&&remaining<.4&&c.stopped>26)
        side.priority=city.clock+1.18;
     // The last entrant needs a clear departure window, particularly
     // where two coach services meet. A stalled platoon cannot use the
     // whole opposite green to finish crossing the 48 metre box.
     const window104=meter&&gate.centre40&&l.highway&&signal<11&&
         remaining>c.vel*c.vel/7+.13*c.vel&&
         (signal<9?20-signal/.75:17-signal)<.73+
         (Math.sqrt(c.vel*c.vel+4.08*(meter.exit+offset+remaining+2*hl))-c.vel)/2.04;
     const coach=meter&&!late&&!full&&!window104&&sweep45(gate.approach45,c,remaining,list);
     // The integration step includes its starting instant. On a
     // red-to-green boundary do not backdate motion into the red.
     const opening=gate&&signal<.17&&phase(gate,city.clock-dt)>=11;
     const wait=opening||meter&&(late||window104||full||meter.lock.count&&meter.lock.stream!==meter.stream||
          side&&(side.count?side.turn!==meter.turn:side.priority>city.clock&&side.turn===meter.turn)||
          coach);
     if(wait||caution&&c.commit!==gate){
       // Keep the bumper strictly before the control point, even on
       // an emergency stop. A zero remainder must not wrap to a full lap.
       const available=max(0,remaining-.06);
       safe=min(safe,available);
       const v=max(0,sqrt(6.61*available+.64)-.8);
       if(v<goal){goal=v;why=wait?'yield':'signal'}
     }
     if(c.meter40?.outbound){
        // Pace the exit to arrive behind the coach, keeping the
        // through lanes moving instead of braking inside the island.
        const box=c.meter40;
        const d=c.release40-2*hl-1+box.entry45;
        const wait=sweep45(box.outbound,c,d,list);
        if(wait){
           const space=max(0,d-.06);
           safe=min(safe,space);
           const v=min(space/wait,max(0,sqrt(6.61*space+.64)-.8));
           if(v<goal){goal=v;why='yield'}
        }
     }
     if(list.length){
       const space=clearAhead(c,list);
       if(space<safe){
         safe=space;
         const v=max(0,sqrt(7*space+1.69)-1.3);
         if(v<goal){goal=v;why='yield'}
       }
     }
     // A coach or pedestrian can intervene after reservation. Retest
     // the same signal right up to the actual front-bumper crossing.
     const pending=c.line104;
     if(pending&&(phase(pending,city.clock)>=11||phase(pending,city.clock-dt)>=11)){
        const room=c.vel<.08?0:max(0,c.toLine104-.19);
        safe=min(safe,room);
        const v=max(0,sqrt(6.61*room+.64)-.8);
        if(v<goal){goal=v;why='signal'}
     }
     const dv=clip(goal-c.vel,-dt*4.65,dt*(c.spec.bus?1.55:2.04));
     c.speed=max(0,c.vel+dv);
     c.move=min(safe,dt*(c.vel+c.speed)*.5);
     if(c.move>=safe-1e-7||safe<.022){c.speed=0;c.move=min(c.move,safe)}
     if(portal&&c.move>=reach){c.change104=portal;pending104.push(c)}
     if(c.hold104&&c.park104)c.speed=c.move=0;
     c.reason=c.park104?'berth':why;
     c.brake=c.speed<c.vel-.32*dt||c.speed<.43;
     if(gate?.turn&&remaining<14)c.blinkMetres=l.folded?28:21;
     c.indicator=l.highway?(abs(c.k)>.046?-1:0):c.blinkMetres>0?(l.folded?-1:1):0;
     c.blinkMetres=max(0,c.blinkMetres-c.move);
     if(c.line104&&(c.toLine104-=c.move)<=0)c.line104=null;
     if(c.meter40){
       c.release40-=c.move;
       if(c.cross45&&c.release40<=(c.meter40.after||0)){
          c.meter40.side.count--;c.cross45=false
       }
       if(c.release40<=-max(0,c.meter40.entry45||0)){
          c.meter40.lock.count--;
          c.meter40=null
       }
     }
     if(c.move>0&&c.move>=remaining-1e-7&&!wait&&!(caution&&c.commit!==gate)){
       if(meter){
          meter.lock.count++;meter.lock.stream=meter.stream;
          if(side){side.count++;side.turn=meter.turn;side.priority=-1;c.cross45=true}
          c.meter40=meter;c.release40=meter.exit+2*hl+.02+line-c.move
       }
       if(line>c.move){
          c.line104=gate;c.toLine104=line-c.move
       }
       c.gate=(c.gate+1)%l.gates.length;c.commit=null
     }
   }
   // Resolve motion together after every driver has seen the old headways.
   for(const c of city.cars){
     c.vel=c.speed;c.d=mod(c.d+c.move,c.loop.length);
     c.spin=mod(c.spin+c.move/c.spec.wheel,TAU);
     c.stopped=c.vel<.08?c.stopped+dt:0;
     pose(c.loop,c.d,c)
   }
 }
 function tick(t,dt){
   if(!(dt>0))return;
   const n=ceil(min(.16,dt)/.055),delta=min(.16,dt)/n,eye=cam.position;
   for(const city of activeZones){
     const q=city.q;
     if(!around(q,eye.x,eye.z,min(1104,737+max(0,eye.y-q.G)*1.52))&&!around(q,P.x,P.z,128)&&
        !(state.peer&&around(q,state.peer.x,state.peer.z,128)))continue;
     const actors=pedestrians(city,t);
     if(city.bank10){for(let j=0;j<n;j++)BankTraffic10.move(city,actors,delta,clearAhead);continue}
     for(let j=0;j<n;j++){step(city,actors,delta);if(city.express)Elevated10.move(city.express,actors,delta)}
   }
   transfer104()
 }

 // Coachwork is built once per silhouette. Only the painted surfaces take
 // an instance tint; chrome, interiors, glass and upholstery keep their hue.
 const enamel=phong('海风珠光漆',0xffffff,84,0x788d95,{vertexColors:true});
 const metal=phong('铝饰条与蒙皮',0xffffff,46,0x4b5459,{vertexColors:true});
 const glass=phong('隔热侧窗',0xffffff,113,0xb4d9e5,{vertexColors:true,transparent:true,opacity:.262,depthWrite:false});
 const dark=0x17252d,rubber=0x141a20,steel=0xa9bbc0,cream=0xf6edd9,white=0xffffff;
 const geoLight=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 geoLight.name='线路字牌';
 const lock=new T.Matrix4(),local=new T.Matrix4(),locus=new T.Vector3(),quat=new T.Quaternion();
 const rot=new T.Euler(),ink=new T.Color();
 function batch(g,m,n,name,tinted=false){
   const o=new T.InstancedMesh(g,m,n);
   o.name=name;o.visible=false;o.frustumCulled=false;o.count=0;
   o.receiveShadow=!m.isMeshBasicMaterial;
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   if(tinted){
     o.setColorAt(0,ink.set(white));o.instanceColor.setUsage(T.DynamicDrawUsage)
   }
   root.add(o);batches.push(o);return o
 }
 function show(mesh,matrix,tint){
   if(mesh.count>=mesh.instanceMatrix.count)return;
   const i=mesh.count++;
   mesh.setMatrixAt(i,matrix);if(tint)mesh.setColorAt(i,tint)
 }
 function compile(name,n,draw){
   const g=new T.Group(),m=model(g,false);draw(m);m.end();
   return g.children.map(o=>batch(o.geometry,o.material,n,name+' · '+o.material.name,o.material===enamel))
 }
 // A rounded rectangle loft with a different rake at each end. Hard
 // chines meet the bumpers, while the beltline rolls into the glazing.
 function hull(m,rows,mat,color,near){
   let prior;
   for(const [y,w,back,front,r] of rows){
     const outline=[];
     for(let k=0;k<4;k++){
       const steps=near?4:1,x=k===0||k===3?w-r:r-w,z=k<2?front-r:back+r;
       for(let j=0;j<=steps;j++){
         const u=(k+j/steps)*PI*.5;
         outline.push([x+cos(u)*r,y,z+sin(u)*r])
       }
     }
     if(prior)for(let i=0;i<outline.length;i++){
       const j=(i+1)%outline.length;
       m.face(prior[i],outline[i],outline[j],prior[j],color,mat)
     }
     prior=outline
   }
   const y=rows.at(-1)[0];
   for(let i=0;i<prior.length;i+=2)
     m.face([0,y,0],prior[(i+2)%prior.length],prior[(i+1)%prior.length],prior[i],color,mat)
 }
 // Small backlit type, drawn as geometry so no textures or network access
 // are necessary for the destination board and the two-sided TAXI sign.
 function lettering(m,word,y,z,unit,tone,face=1){
   const glyph={T:'111010010010010',A:'010101111101101',X:'101101010101101',I:'111010010010111',
     0:'111101101101111',2:'111001111100111',B:'110101110101110'};
   for(let k=0;k<word.length;k++){
     const row=glyph[word[k]];
     for(let j=0;j<15;j++)if(row[j]==='1'){
       const x=(k*4+j%3-(word.length*4-2)*.5)*unit*face;
       m.panel(x,y+(2-floor(j/3))*unit,z,unit*.93,unit*.92,.006,tone,geoLight)
     }
   }
 }
 // The skin, eyes, hair and clothing use the same source rigs as the
 // islanders. Fixed seat shells and wheel shafts stay in the vehicle batch.
 CabinCrew10.laminate(glass,true);
 const crew=CabinCrew10.pool('host',true),nearby=[];
 for(const s of types){
   if(s.taxi){
       s.seats=[[.411,.68,.558,.981,1.082,.957,.163,.512,.318,.886]];
       continue
    }
    const x=s.bus?.451:.392,y=s.bus?.87:s.roof-1.038,z=s.bus?1.734:.265;
   s.seats=[[x,y,z,s.bus?1:.924,y+(s.bus?.337:.388),z+(s.bus?.436:.389),s.bus?.192:.163,.512,y-.393,z+.328]];
   if(s.bus)s.seats.push([-x,y,.755,1],[x,y,-.191,1.009]);
   else if(s.wagon||s.id===0||s.taxi)s.seats.push([-x,y,-.758,.922])
 }
 function cockpit(m,s){
   const [x,y,z,,wy,wz]=s.seats[0],t=s.id%2?0x614f45:0x32414a;
   m.panel(x,y+.33,z-.221,.511,.617,.132,t,metal,.049,[-.118,0,0]);
   m.panel(x,y+.696,z-.258,.301,.192,.134,t,metal,.047);
   m.pole([x,wy-.093,wz+.188],[x,wy,wz],.048,dark,metal,9);
   m.panel(x,wy-.039,wz+.196,.438,.111,.133,0x242b30,metal);
   m.panel(x,wy-.017,wz+.124,.264,.043,.012,0x4e8596,metal)
 }
 function coach(m,s,near){
   const {hl:l,side:w,axle:a,wheel:r,belt:b,front:f,rear:v,roof:h,bus,taxi,wagon}=s;
   const tail=v+(bus?.046:wagon?.221:s.id===0?.38:.578),nose=f-(bus?.214:.658);
   const W=w-(bus?.064:.154),B=w-.047,top=h-.087;
   const suv=s.id===0,sedan=s.id===1;
   const base=bus?.227:.189;
   hull(m,[[base,w-.102,-l+.138,l-.141,.158],[base+.111,w-.024,-l+.025,l-.022,.176]],
       metal,rubber,near);
   hull(m,[[base+.1,w-.028,-l+.041,l-.044,.154],
      [b*.6,w-.005,-l,l,bus?.134:.236],[b*.777,w,-l+.015,l-.018,bus?.146:.217],
      [b-.054,w-.014,-l+.065,l-(bus?.058:suv?.157:.296),bus?.119:.238],
      [b,B,v,f,bus?.058:.134]],enamel,white,near);
   hull(m,[[top-.019,W+.026,tail-.05,nose+.017,.078],[h-.016,W-.014,tail-.016,nose-.026,.126],
      [h,W-.132,tail+.114,nose-.101,.134]],bus?metal:enamel,bus?cream:white,near);
   const glassMat=near?glass:metal;
   if(near){
     // Shadowed waist trim, dashboard, passenger cushions and parcel shelf.
     m.panel(0,b+.004,(v+f)*.5,2*B-.042,.018,f-v-.043,0x1a272e,metal);
     m.panel(0,top+.009,(tail+nose)*.5,2*W-.031,.026,nose-tail-.053,0x29353b,metal);
     if(!bus){
       const cushion=sedan||taxi?0x51443c:0x2c424e;
       for(const side of [-1,1]){
         m.panel(side*.397,b+.074,-1.037,.546,.223,.142,cushion,metal);
         m.panel(side*.397,b+.213,-1.032,.266,.155,.126,cushion,metal);
       }
       m.panel(-.392,b+.048,.096,.483,.344,.113,cushion,metal);
       m.panel(-.392,h-.306,.102,.285,.178,.122,cushion,metal,.039);
       m.pole([0,top,nose],[0,top-.089,nose-.05],.017,dark,metal,6);
       m.panel(0,top-.107,nose-.064,.247,.068,.041,dark,metal);
       m.panel(0,b+.026,v+.2,1.372,.068,.387,0x2b373e,metal);
       if(suv||wagon)m.panel(0,h-.061,tail-.074,W*2,.063,.154,0x202e32,metal)
     }
   }
   for(const dir of [-1,1]){
     const x=B*dir,X=W*dir;
     m.face([x,b,v],[X,top,tail],[X,top,nose],[x,b,f],near?0x72bfcf:0x304b56,glassMat);
     if(near){
       const belt=[x,b-.004,v],rim=[X,top,tail];
       m.pole(belt,rim,bus?.064:.087,white,enamel,10);
       m.pole([x,b,f],[X,top,nose],.047,white,enamel,10);
       m.pole([x,b,f],[x,b,v],.027,steel,metal,7);
       m.pole(rim,[X,top,nose],.033,0x253b40,metal,7);
       m.pole([x,b+.048,f-.059],[X,top-.01,nose-.051],.022,rubber,metal,6);
       m.pole([x,b+.015,v],[x,b+.015,f],.036,rubber,metal,6);
       if(!bus){
         const edge=v+(suv?.36:.235);
         m.face([x,b,v],[x,b,edge],[X,top,tail+.168],[X,top,tail],white,enamel);
         m.pole([x,b,edge],[X,top,tail+.168],.031,dark,metal,8);
         m.pole([dir*(w-.004),b-.07,-l+.31],[dir*(w-.004),b-.089,l-.34],.012,steel,metal,6);
         if(!taxi)for(const Z of [-1.176,.916])m.panel((w-.001)*dir,b-.243,Z,.011,.296,.013,0x283737,metal);
         if(suv)m.panel(dir*w,.407,0,.057,.143,1.906,0x303938,metal)
       }
       const pillars=bus?[-1.74,-.768,.19,1.15,1.74]:wagon?[-1.367,-.247]:[-.223];
       for(const z of pillars)m.pole([x,b,z],[X,top,z],bus?.045:.056,dark,metal,8);
       const seam=bus?[1.03,1.755]:[-.23];
       for(const z of seam)m.panel((w-.002)*dir,(b+.32)/2,z,.014,b-.32,.018,dark,metal);
       for(const z of bus?[1.12]:[-1.064,-.084]){
         m.panel(w*dir,b-.137,z,.038,.039,.192,steel,metal,.017)
       }
       m.pole([x,b+.049,f-.188],[dir*(w+.092),b+.113,f-.287],.027,rubber,metal,8);
       m.bulb((w+.024)*dir,b+.143,f-.297,.087,.065,.103,0x252f32,metal);
       m.bulb((w+.031)*dir,b+.151,f-.361,.079,.048,.052,0x9db9c2,metal);
       m.panel(dir*w,base+.151,0,.052,.069,a*2-.85,0x374246,metal);
       // Arched wing surround and a dark recessed wheel well.
       for(const pos of [-a,a]){
         const edge=(t,radius,out)=>[dir*out,r+radius*sin(t),pos+radius*cos(t)];
         for(let k=0;k<16;k++){
           const u=PI*k/16,j=PI*(k+1)/16;
           m.face(edge(u,0,w+.003),edge(u,r+.041,w+.003),edge(j,r+.041,w+.003),edge(j,0,w+.003),rubber,metal);
           m.face(edge(u,r+.039,w+.004),edge(u,r+.07,w+.018),edge(j,r+.07,w+.018),edge(j,r+.039,w+.004),bus||s.id===0?dark:steel,metal)
         }
       }
     }else{
       for(const pos of [-a,a])m.pole([dir*(w-.224),r,pos],[dir*(w+.039),r,pos],r,rubber,metal,8)
     }
     if(taxi){
       m.panel(dir*w,b-.196,0,.022,.129,1.729,0x224648,metal);
       if(near)for(let j=0;j<20;j++)m.panel(dir*(w+.013),b-.225+.061*(j%2),-.81+j*.085,.015,.059,.079,cream,metal)
     }
     if(bus){
       m.panel(dir*w,b-.091,0,.026,.114,l*2-.352,cream,metal);
       m.panel(dir*w,b-.193,0,.031,.06,l*2-.378,0x7adacc,metal);
       if(near&&dir<0){
         m.panel(-w-.013,.795,1.426,.024,.899,.692,0x20343e,metal);
         for(const v of [1.269,1.586])m.panel(-w-.03,.794,v,.022,.686,.243,0x455d67,metal);
         m.panel(-w-.01,.326,1.43,.048,.065,.768,0xffc672,metal);
         m.pole([-.785,1.14,1.1],[-.785,2.207,1.1],.026,0xffc962,metal,7)
       }
       if(near)for(let k=0;k<3;k++)
         m.panel(dir*(w+.011),.613,-.944+k*.24,.023,.294,.146,k===1?0xffc972:cream,metal,0,[.46,0,0])
     }
   }
   for(const dir of [-1,1]){
     const edge=dir>0?f:v,crown=dir>0?nose:tail;
     m.face([-B,b,edge],[B,b,edge],[W,top,crown],[-W,top,crown],near?0x80b2bc:0x3d5b66,glassMat);
     if(near){
       m.pole([-W,top,crown],[W,top,crown],.034,dark,metal,8);
       m.pole([-B,b,edge],[B,b,edge],.031,dark,metal,8);
       m.panel(0,base+.162,dir*(l-.01),w*1.68,.068,.054,steel,metal);
       m.panel(0,base+.247,dir*(l+.012),.406,.119,.029,bus||taxi?0xe6ae48:0xe0e8db,metal,.011);
       for(let k=0;k<6;k++)m.panel(-.137+k*.056,base+.25,dir*(l+.03),.023,k%2?.069:.053,.009,dark,metal);
       for(let side of [-1,1])m.panel(side*w*.617,b*.736,dir*(l-.035),w*.516,.167,.092,dark,metal,.023)
     }
   }
   if(near){
     // Vented grille, brushed blade, badge and wiper arms.
     const mouth=bus?1.27:suv?.812:wagon?.73:.674;
     m.panel(0,b*.699,l-.016,mouth,suv?.271:.172,.057,dark,metal,.026);
     if(suv){
       for(let j=-4;j<=4;j++)m.panel(j*.082,b*.698,l+.019,.029,.226,.018,steel,metal)
     }else if(!sedan){
       for(let j=0;j<(bus?4:2);j++)m.panel(0,b*.648+j*.035,l+.02,mouth-.033,.012,.018,steel,metal)
     }
     if(bus){
       const rear=v+.046;
       m.panel(0,b+.187,v,1.953,.449,.129,0x1d414e,metal);
       m.panel(0,b+.396,v-.047,1.954,.043,.061,steel,metal);
       m.panel(0,b+.171,v-.064,1.218,.277,.029,dark,metal);
       for(let j=0;j<5;j++)m.panel(0,b+.067+.052*j,v-.081,1.152,.017,.024,0x697f88,metal,0,[.285,0,0]);
       m.panel(0,h-.114,rear-.052,.981,.069,.033,0x772029,metal);
       for(let k of [-1,1]){
         m.panel(.844*k,.797,-l-.011,.091,.358,.042,0xb22722,metal);
         m.panel(.759*k,.941,-l-.015,.215,.037,.037,0xe56d35,metal);
         m.panel(.748*k,.663,-l-.016,.113,.036,.021,0xdce0d5,metal)
       }
     }
     m.panel(0,b*.715,-l-.011,1.39,.083,.023,0x27353b,metal);
     m.panel(0,b*.717,-l-.029,.091,.052,.012,steel,metal);
     for(const dir of [-1,1]){
       const u=w*dir;
       m.panel(u*.617,b*.801,l+.015,.371,.025,.024,0xe2f8f9,metal);
       m.pole([u*.81,b*.797,l],[u*.979,b*.834,l-.222],.034,suv?0xffbb64:0xe7f7ff,metal,6);
       m.pole([u*.805,b*.802,-l],[u*.977,b*.851,-l+.218],.045,0xb9241b,metal,7);
       m.panel(u*.614,base+.216,l-.001,.289,.091,.054,0x15252b,metal);
       m.panel(u*.614,base+.226,l+.031,.154,.031,.011,0xe8f6ff,metal);
       if(suv||wagon||bus)m.panel(u*.767,b*.679,-l-.005,.059,.251,.046,0xad291b,metal)
     }
     if(!bus){
        m.panel(0,base+.244,l-.016,1.148,.115,.049,dark,metal);
        m.panel(0,h-.103,tail-.075,.385,.031,.038,0xd33829,metal);
        m.pole([-.194,b+.037,v+.028],[.433,b+.058,v+.037],.009,rubber,metal,6)
     }
     m.panel(0,b*.711,l+.038,.078,.069,.026,cream,metal,0,[0,0,PI*.25]);
     if(bus)CabinCrew10.blades(m,.952,b+.026,f+.022,(f-nose)/(top-b),rubber,metal);
     else for(const x of [-.675,.001]){
       const slope=(f-nose)/(top-b);
       m.pole([x,b+.037,f-.037*slope+.016],[x+.524,b+.061,f-.061*slope+.016],.009,rubber,metal,6)
     }
     m.panel(0,b-.048,f-.234,B*1.94,.166,.416,0x233038,metal);
     cockpit(m,s);
     if(bus){
       for(const x of [-.451,.451])for(let z of [-2.21,-1.212,-.241,.711])
         m.panel(x,1.132,z-.217,.529,.644,.112,0x244356,metal,.051);
       m.panel(0,top-.183,f-.147,1.664,.264,.093,dark,metal);
       lettering(m,'B02',top-.184,f-.091,.04,0xffcc74)
     }
   }
   if(taxi){
     m.panel(0,h+.089,0,.624,.171,.252,0xfff4c5,metal,near?.039:0);
     if(near)for(const j of [-1,1])lettering(m,'TAXI',h+.09,j*.127,.024,0x184549,j)
   }
   if(wagon||s.id===0){
     for(const j of [-1,1]){
       m.panel(j*W*.817,h+.044,-.263,.051,.058,1.634,steel,metal,near?.015:0);
       if(wagon)m.panel(0,h+.092,j*.644-.24,W*1.88,.049,.094,rubber,metal)
     }
     if(wagon){
       if(near)m.bulb(0,h+.175,-.298,.524,.109,1.192,0xf2b56b,metal);
       else m.panel(0,h+.175,-.298,.915,.19,2.127,0xf2b56b,metal);
       if(near)for(const k of [-1,1])m.panel(0,h+.26,k*.593-.309,.78,.026,.072,dark,metal)
     }
   }
   if(bus){
     m.panel(0,h+.051,-.548,1.416,.114,1.62,0xc2d5d6,metal,near?.043:0);
     if(near)for(let j=0;j<9;j++)m.panel(0,h+.112,-1.08+j*.13,.962,.022,.061,0x506168,metal)
   }
 }

 // Fixed-capacity instancing, including spinning spokes and moving shadows.
 // The separate crew pool grows only to the quality limit near the eye.
 // Conservative maximum over overlapping town visibility rectangles.
 // The weighted coverage maximum lies at a pair of lower bounds. Avoid
 // allocating four spinning wheels and four glows for the whole island.
 function capacity(reach,spec){
   const rects=activeZones.map(({q,visibleCars:cars})=>{
     const x=q.w*.826+reach,z=q.d*.826+reach;
     return {x0:q.x-x,x1:q.x+x,z0:q.z-z,z1:q.z+z,n:spec?cars.filter(c=>c.spec===spec).length:cars.length}
   });
   let cap=1;
   for(const {x0:x} of rects)for(const {z0:z} of rects){
     let n=0;
     for(const r of rects)if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)n+=r.n;
     cap=max(n,cap)
   }
   return cap+(spec?52:93)
 }
 const cap=capacity(1080);
 for(const s of types){
   if(s.taxi&&typeof Coach104!=='undefined'){
      const make=(name,mat,r=75)=>batch(Coach104.geometry(name),mat,capacity(r,s),'琥珀 04 · '+name);
      s.close=[make('Body',metal),make('Glass',glass)];
      s.slider104=[make('Slider',metal),make('SliderGlass',glass)];
      s.far=[make('Far',metal,1080)];
      continue
   }
   s.close=compile(s.name+' · 内饰',capacity(86,s),m=>coach(m,s,true));
   s.far=compile(s.name+' · 远景',capacity(1080,s),m=>coach(m,s,false))
 }
 const wheels=typeof Coach104!=='undefined'?
    batch(Coach104.geometry('Wheel'),metal,capacity(86)*4,'轻合金轮毂 · 海风五辐'):compile('轻合金轮毂',capacity(75)*4,m=>{
   m.pole([-.338,0,0],[.338,0,0],1,0x14191e,metal,24);
   for(const d of [-1,1]){
     m.pole([d*.331,0,0],[d*.365,0,0],.704,steel,metal,24);
     m.pole([d*.368,0,0],[d*.373,0,0],.616,0x273138,metal,22);
     m.pole([d*.358,0,0],[d*.417,0,0],.19,0x96a4ad,metal,12);
     for(let i=0;i<5;i++){
       const t=i*TAU/5;
       m.pole([.397*d,.129*cos(t),.129*sin(t)],[.388*d,.644*cos(t+.17),.644*sin(t+.17)],.063,0xc4d2db,metal,6)
     }
   }
 })[0];
 const rim=compile('带转向的驾驶盘',capacity(86),m=>{
   m.hoop(0,0,0,1,.103,rubber,metal,'z',18);
   m.pole([0,0,-.154],[0,0,.188],.348,dark,metal,10);
   m.pole([-.965,0,0],[.965,0,0],.102,steel,metal,7);
   m.pole([0,0,0],[0,-.929,0],.114,dark,metal,7)
 })[0];
 const lights=batch(new T.BoxGeometry(),new T.MeshBasicMaterial(),cap*7,'行车灯 · 制动与转向',true);
 const signalCount=cities.reduce((n,c)=>n+c.loops.reduce((s,l)=>s+l.gates.length,0),0)||1;
 const mast=compile('路口 · 遮光信号灯',signalCount,m=>{
   m.disc(0,1.518,0,.058,3.036,0x344647,metal,8);
   m.disc(0,.161,0,.109,.322,0x43535a,metal,8);
   m.panel(0,2.95,0,.395,.998,.221,0x15252e,metal,.051);
   for(let j=0;j<3;j++){
     m.panel(0,3.384-j*.312,-.147,.332,.038,.192,0x25353d,metal);
     m.pole([0,3.25-j*.312,-.102],[0,3.25-j*.312,-.136],.117,0x364749,metal,10)
   }
 })[0];
 const lens=batch(new T.CylinderGeometry(.105,.105,.024,13).rotateX(PI/2),
    new T.MeshBasicMaterial(),signalCount,'路口 · 通行信号',true);
 function wash(type){
   // Alpha falloff carried by the geometry, no projected shadow map or
   // real-time point lights per car.
   const p=[],colors=[],ix=[];
   const rows=type?[[0,.68,.31],[.12,.935,.51],[.43,1.31,.218],[.81,1.82,.073],[1,2.05,0]]:
      [[-1.09,.875,0],[-.928,.986,.247],[-.66,1.064,.327],[.66,1.064,.327],[.928,.986,.247],[1.09,.875,0]];
   for(const [z,w,alpha] of rows){
     for(const x of [-1.12,-.856,-.46,0,.46,.856,1.12]){
       p.push(x*w,0,z);
       colors.push(1,1,1,alpha*(abs(x)>1?0:abs(x)>.8?.52:type&&!x?.72:1))
     }
   }
   for(let j=0;j<rows.length-1;j++)for(let k=0;k<6;k++){
     const i=j*7+k;
     ix.push(i,i+7,i+1,i+1,i+7,i+8)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(ix);
   const m=new T.MeshBasicMaterial({vertexColors:true,color:type?0xffedbf:0x0c1a22,transparent:true,
     depthWrite:false,blending:type?T.AdditiveBlending:T.NormalBlending,polygonOffset:true,polygonOffsetFactor:-1});
   return batch(g,m,cap,type?'近光 · 路面':'底盘遮蔽')
 }
 const shadow=wash(false),beam=wash(true);
 // One additive lens batch for all distant vehicles. At aerial distances
 // a physical reflector alone can fall between pixels. Project its soft
 // bloom from the real lamp socket and attenuate it from behind.
 function glowDisc(){
   const g=new T.BufferGeometry(),pos=[0,0,0],rgba=[1,1,1,1],idx=[];
   for(let j=0;j<10;j++){
     const a=TAU*j/10;pos.push(cos(a),sin(a),0);rgba.push(1,1,1,0);
     idx.push(0,j+1,1+(j+1)%10)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));g.setIndex(idx);
   return batch(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
      depthWrite:false,blending:T.AdditiveBlending}),cap*4,'夜行 · 灯晕',true)
 }
 const halos=glowDisc();
 const viewRotation=new T.Quaternion(),tint=new T.Color();
 const scale=new T.Vector3();
 function offset(x,y,z,w=1,h=1,d=1,spin=0,steer=0){
   quat.setFromEuler(rot.set(spin,steer,0,'YXZ'));
   return local.compose(locus.set(x,y,z),quat,scale.set(w,h,d)).premultiply(lock)
 }
 function draw(c,dist,near,night,clock,eye){
   const s=c.spec,w=s.side,l=s.hl,r=s.wheel;
   lock.makeRotationFromEuler(rot.set(c.pitch||0,Math.atan2(c.tx,c.tz),c.roll||0,'YXZ'));
   lock.setPosition(c.x,c.y+.005,c.z);
   const paint=near?c.paint:tint.copy(c.paint).multiplyScalar(1.24).addScalar(.018);
   for(const m of near?s.close:s.far)show(m,lock,m.material===enamel?paint:null);
   if(near&&s.slider104){
      const t=c.open104||0;
      offset(-.129*min(1,t*5),0,-1.133*clip((t-.08)/.92,0,1));
      for(const m of s.slider104)show(m,local)
   }
   show(shadow,offset(0,.012,0,w*1.046,1,l));
   if(near){
     const steer=-Math.atan(2*s.axle*c.k),turn=clip(-steer*1.31,-.634,.634);
     const [x,,,,y,z,radius,tilt]=s.seats[0];
     quat.setFromEuler(rot.set(tilt,0,turn,'XYZ'));
     show(rim,local.compose(locus.set(x,y,z),quat,scale.setScalar(radius)).premultiply(lock));
     if(!c.parked104)crew.add(root,s.seats,c.hold104||c.booked104?0:dist,turn,c);
     for(const a of [-s.axle,s.axle])for(const side of [-1,1])
       show(wheels,offset(side*(w-.077),r,a,r,r,r,c.spin,a>0?
          -Math.atan2(2*s.axle*c.k,1+side*(w-.077)*c.k):0))
   }
   if(c.parked104){
      // Bar, status light and periodic pulse live in the common lights
      // batch. The parked cars never illuminate the travel lane.
      if(c.socket&&dist<88**2){
         const p=c.socket,level=c.power104,ready=level>=1;
         local.makeRotationY(Math.atan2(c.tx,c.tz));
         local.scale(scale.set(.13+.193*level,.063,.677));
         show(lights,local.setPosition(p.x,p.y+.078,p.z),ink.setRGB(.065,ready?1.68:1.21,.776));
         const y=ready?1:.76+.24*sin(clock*4+c.id);
         local.makeRotationY(Math.atan2(c.tx,c.tz)).scale(scale.set(.484,.079,.651));
         show(lights,local.setPosition(p.x,p.y+.495,p.z),ink.setRGB(.136,y*1.89,ready?.247:y*1.44))
      }
      return
   }
   if(s.taxi&&c.park104?.public&&c.open104>.72&&!c.booked104&&dist<125**2)
      show(lights,offset(0,2.134,.402,.526,.057,.201),ink.setRGB(.128,1.926,1.186));
   if(night>.044&&dist<835**2){
     const reach=s.bus?10.84:8.84;
     show(beam,offset(0,.035,l-.12,w,1,reach))
   }
   if(dist>155**2&&night<.05&&!c.brake)return;
   const glow=near?.085:.143,m=night*1.555+.722;
   const range=sqrt(dist)+.01;
   const dot=((eye.x-c.x)*c.tx+(eye.z-c.z)*c.tz)/range;
   const radius=clip(.125+range*.0031,.17,2.21);
   if(s.bus&&c.brake&&dist<159**2)
      show(lights,offset(0,s.roof-.114,s.rear-.034,.921,.049,.029),ink.setRGB(2.59,.067,.022));
   for(const side of [-1,1]){
     const x=side*w*.62,y=s.belt*.749;
     show(lights,offset(x,y,s.taxi?2.21:l+.02,.365,glow,.047),ink.setRGB(m,m*.962,m*.874));
     const b=c.brake?2.5:.26+.49*night;
     show(lights,offset(x,y,s.taxi?-2.19:-l-.022,.359,glow,.046),ink.setRGB(b,.035*b,.021*b));
     if(night>.045){
       for(let end of [-1,1]){
         const gain=clip(.49+end*dot,.015,1)*night;
         if(gain<.035)continue;
         locus.set(x,y,end*(l+.082)).applyMatrix4(lock);
         local.compose(locus,viewRotation,scale.set(radius,radius,1));
         if(end>0)ink.setRGB(1,.898,.687);else ink.setRGB(c.brake?1.45:.77,.055,.015);
         show(halos,local,ink.multiplyScalar(gain))
       }
     }
     if((c.indicator===-side||c.park104)&&mod(clock*1.57+c.id*.19,1)<.51&&dist<159**2){
       for(const end of [-1,1])show(lights,offset(side*w*.87,y+.018,end*(l+.021),.089,.107,.05),
         ink.setRGB(2.86,.809,.039))
     }
   }
 }
 let close=0,distant=0;
 const forward=new T.Vector3();
 function refresh(camera,quality=1){
   const eye=camera.position,near=quality===0?37:quality===1?54:69;
   const night=nightMix.value;
   const tangent=Math.tan(camera.fov*PI/360);
   const cut=1/sqrt(1+tangent*tangent*(1+camera.aspect*camera.aspect));
   camera.getWorldDirection(forward);
   camera.getWorldQuaternion(viewRotation);
   close=distant=0;beam.material.opacity=night*1.12;
   nearby.length=0;crew.begin(quality);
   for(const o of batches)o.count=0;
   for(const city of activeZones){
     const q=city.q,dy=q.G-eye.y;
     const reach=quality===0?min(805,554+max(0,-dy)):min(1075,699+max(0,-dy)*1.52);
     if(abs(dy)>reach||!around(q,eye.x,eye.z,reach+3))continue;
     for(const c of city.visibleCars){
       if(c.remote104)continue;
       const x=c.x-eye.x,z=c.z-eye.z,h=c.y-eye.y,d=x*x+z*z+h*h;
       if(d>reach*reach)continue;
       if(d<56**2)nearby.push(c);
       const dot=x*forward.x+z*forward.z+h*forward.y+6.8;
       if(dot<0||dot*dot<d*cut*cut)continue;
       const detail=d<near*near&&(d<34**2||!c.spec.taxi||c.booked104)||
          quality===2&&c.parked104&&d<86**2;
       draw(c,d,detail,night,city.clock,eye);if(detail)close++;else distant++
     }
     if(city.urban||abs(dy)>146)continue;
     for(const l of city.loops)for(const g of l.gates){
       const u=g.x-eye.x,v=g.z-eye.z,d=u*u+v*v+dy*dy;
       if(d>146**2||abs(g.x-q.x)+abs(g.z-q.z)<1)continue; // central wayfinding
       const x=g.x-g.s*(g.h?g.back:g.side),z=g.z+g.s*(g.h?g.side:-g.back);
       lock.makeRotationY(g.h?g.s*PI/2:g.s<0?PI:0).setPosition(x,(q.streetY?.(x,z)??q.G)+.046,z);
       show(mast,lock);
       const f=phase(g,city.clock),id=f<9?2:f<11?1:0;
       const light=id===2?ink.setRGB(.042,1.69,.61):id?ink.setRGB(1.91,.85,.029):ink.setRGB(2.14,.041,.021);
       show(lens,offset(0,3.25-id*.312,-.145),light)
     }
   }
   const guest=partial9.car104?.remote;
   if(guest&&hypot(guest.x-eye.x,guest.y-eye.y,guest.z-eye.z)<94){
      draw(guest,0,true,night,state.time,eye);close++
   }
   crew.end(state.time||0);
   root.visible=close+distant+mast.count>0;
   for(const m of batches){
     m.visible=m.count>0;
     if(!m.count)continue;
     for(const attr of [m.instanceMatrix,m.instanceColor])if(attr){
       attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,m.count*attr.itemSize);
       attr.needsUpdate=true
     }
   }
 }
 game.tick(tick);
 detailCallbacks.push(refresh);
 return {stands104,ports104,parked104,orderLane,contact,ceiling,coachGate45,root,cities,highways,boulevards,fleet,pose,phase,tick,refresh,batches,types,nearby,
   get close(){return close},get distant(){return distant}}
})();
partial9.traffic=Traffic10;
