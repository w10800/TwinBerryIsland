// The parcel survey is not a road-use map. Only give a carriageway to an
// actual route or a connected service entrance. Units are world metres.
const SlowStreets10=(()=>{
 'use strict';
 const {abs,min,max,hypot,sin,cos,sqrt,PI,ceil,floor}=Math;
 const clip=(x,a,b)=>max(a,min(b,x)),mod=(a,b)=>a-floor(a/b)*b;
 function lanes(town,ports){
 // BEGIN static survey (syncPlanner10.cjs)
 const hash=(a,b)=>{let k=Math.imul(a,0x31bc62f9)^Math.imul(b,0x4b11c67d);k=Math.imul(k^(k>>>16),0x45d9f3b);return ((k^(k>>>14))>>>0)/4294967296};
 const nearStreet=r=>r.j?min(2.055,(r.width*.5-2.9)*.503):2.625;
 const key=(i,j)=>i*64+j;

 function network(q){
   // Never enter a bus approach, including the returning portion of the
   // hairpin near the stop. The campus through route uses both N and S.
   const busy=new Set(ports);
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
   return city
 }
 function survey(city,sides,seed,folded=false,core=false){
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
     const turn=shifted?2.856:road.j?3.17:3.82,sign=h?1:-1;
     const lane=folded?road.cross+sign*s*(shifted?2.146:nearStreet(road)):line;
     function across(d){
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
       for(let k=1;k<=36;k++){
         const u=k/36*PI;
         const d=b+s*turn*sin(u),v=road.cross+sign*s*turn*cos(u);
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
   // Resample at fixed arclength so every vehicle query is O(1).
   const size=ceil(loop.length/.375),stride=6,table=new Float32Array(stride*size);
   loop.step=loop.length/size;loop.table=table;
   for(let j=0,k=0;j<size;j++){
     const d=j*loop.step;
     while(k+1<len&&N[k+1].d<d)k++;
     const a=N[k],b=N[(k+1)%len],f=(d-a.d)/((k===len-1?loop.length:b.d)-a.d);
     let off=stride*j;
     for(const key of ['x','z'])
       table[off++]=a[key]+(b[key]-a[key])*f-(key==='x'?q.x:key==='z'?q.z:0)
   }
   delete loop.knots;
   return loop
 }

 function coreRoute(city){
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


 const city=network(town);
 if(typeof DoubleWay10!=='undefined'&&DoubleWay10.enabled(town))DoubleWay10.route(city,survey);
 const core=city.doubleWay?.stem||coreRoute(city);
 if(core)city.loops.push(core);
 // Only retain the lane spans used for classification, not kinematics.
 const lanes=[];
 for(const l of city.loops)for(const leg of l.legs)
   lanes.push({road:leg.road,a:min(leg.a,leg.b),b:max(leg.a,leg.b),dir:leg.s,seed:l.seed,folded:l.folded,core:l===core});
 return {ports:[...city.busy],lanes,service:!!core,routes:city.loops.length,doubleWay:city.doubleWay}
 // END static survey
 }
 function approaches(q){
   const ports=[];
   for(const l of arterySurvey100()){
     if(l.a===q.key)ports.push(l.portA);
     if(l.b===q.key)ports.push(l.portB)
   }
   return ports
 }
 // Shared by placement, terrain grading, signal controls and the guide.
 function half(q,r,d){
   return r.j||q.marine?r.width/2:Boulevard10.section.half
 }
 function reserved(q,x,z,rx=0,rz=rx,pad=0){
   if(q.marine)return false;
   for(const r of q.streets){
     if(r.j)continue;
     const h=r.orientation,d=h?x:z,l=(h?rx:rz)+pad;
     if(d+l<r.a-.41||d-l>r.b+.41)continue;
     if(abs((h?z:x)-r.cross)<(h?rz:rx)+pad+Boulevard10.section.half)return true
   }
   return false
 }
 function pavement(q,r,d){
   return r.j?r.width/2-2.08:q.marine?7.31:Boulevard10.section.walk
 }
 function at(road,d,offset=0){
   const c=road.cross+(road.bend?.(d)||0)+offset;
   return {x:road.orientation?d:c,z:road.orientation?c:d,y:road.grade(d)}
 }
 function section(q,r,d){
   return q.slow10?.byRoad.get(r)?.find(s=>s.a<=d&&d<=s.b)||null
 }
 function prepare(q){
   if(q.marine)return null;
   if(q.slow10)return q.slow10;
   return q.slow10=classify(q,approaches(q))
 }
 function classify(q,ports){
   const routes=lanes(q,ports),segments=[],nodes=[],byRoad=new Map(),junctions=new Map();
   const spans=new Map(),ends=q.ways10?.ends||[];
   const vert=q.streets.filter(r=>!r.orientation);
   for(const r of q.streets){junctions.set(r,[]);spans.set(r,[])}
   for(const l of routes.lanes)spans.get(l.road).push(l);
   for(const h of q.streets)if(h.orientation)for(const v of vert){
     if(v.cross<=h.a||v.cross>=h.b||h.cross<=v.a||h.cross>=v.b)continue;
     const n={h,v,x:v.cross,z:h.cross,edges:[],cost:Infinity};
     nodes.push(n);
     junctions.get(h).push({d:v.cross,half:half(q,v,h.cross),node:n});
     junctions.get(v).push({d:h.cross,half:half(q,h,v.cross),node:n})
   }
   const terminals=[];
   for(const r of q.streets){
     const spansHere=spans.get(r),list=[],h=r.orientation;
     const cuts=junctions.get(r).sort((a,b)=>a.d-b.d);
     byRoad.set(r,list);
     for(let i=0;i<=cuts.length;i++){
       const prev=cuts[i-1],next=cuts[i];
       const a=prev?prev.d+prev.half:r.a,b=next?next.d-next.half:r.b;
       if(b-a<.001)continue;
       const end=!prev||!next?ends.find(e=>e.r===r&&e.side===(!prev?-1:1)):null;
       const side=h?(a+b)/2<q.x?'W':'E':(a+b)/2<q.z?'N':'S';
       const service=spansHere.filter(l=>min(l.b,b)>max(l.a,a)+.005);
       const bus=!r.j&&routes.ports.includes(side);
       const traffic=bus||!!service.length;
       const frontage=q.buildings.filter(o=>o.street===r&&(h?o.x:o.z)>=a&&(h?o.x:o.z)<=b);
       const s={road:r,a,b,prev:prev?.node,next:next?.node,end:end?.kind||'',traffic,service,bus,
         frontage,kind:!r.j?'main':traffic?'street':'',motor:!r.j||traffic,roomA:a+6.2,roomB:b-6.2};
       if(r===routes.doubleWay?.walk)SailPromenade10.segment(q,r,s);
       segments.push(s);list.push(s);
       for(const n of [s.prev,s.next])if(n)n.edges.push(s);
       if(['parking','drop','overpass','cut','through'].includes(s.end)||
          typeof Elevated10!=='undefined'&&Elevated10.approach(q,r,a,b))terminals.push(s)
     }
   }
   // Work out the least extra paved distance from service ends to the
   // moving network. Keep cross-street links, but don't pave both ends of
   // a whole street just because one remote terminal has parking.
   if(typeof Dogleg10!=='undefined')Dogleg10.plan(q,segments);
   if(typeof Circles10!=='undefined')Circles10.prepare(q,nodes,terminals);
   if(routes.doubleWay)DoubleWay10.retain(routes.doubleWay,segments);
   const todo=new Set(nodes);
   for(const n of nodes)if(n.edges.some(s=>s.motor))n.cost=0;
   while(todo.size){
     let here;
     for(const n of todo)if(!here||n.cost<here.cost)here=n;
     if(!Number.isFinite(here.cost))break;
     todo.delete(here);
     for(const s of here.edges){
       if(s.mall10)continue;
       const dest=here===s.prev?s.next:s.prev;
       const cost=here.cost+s.b-s.a;
       if(dest&&cost<dest.cost){
         dest.cost=cost;dest.via=s;dest.to=here
       }
     }
   }
   for(const s of terminals){
     let part=s,n=s.prev||s.next;
     while(part&&!part.motor){
       part.kind='access';part.motor=true;
       part=n?.via;n=n?.to
     }
   }
   const courtyards=[];
   for(const s of segments){
     const {road:r,a,b,frontage}=s;
     const key=(r.j+8)*37+(r.orientation?17:0)+q.index*113;
     s.seed=mod(key*19+Math.round(a*.31),191);
     if(!s.motor&&!s.mall10){
       const pair=frontage.some(b=>b.c+b.s>0)&&frontage.some(b=>b.c+b.s<0);
       const near=abs(r.j)===1&&abs((a+b)/2-(r.orientation?q.x:q.z))<(r.orientation?q.sx:q.sz)*1.33;
       s.kind=pair?'court':frontage.length>=2||near||frontage.length&&q.dense?'promenade':'grove';
       if(s.roomB-s.roomA>=18&&s.prev&&s.next)courtyards.push(s)
     }
     s.driveWidth=s.kind==='main'?(s.shift10?Dogleg10.width(s):12):s.kind==='street'?min(7.96,r.width-5.76):s.kind==='access'?5.35:0;
     if(!r.j){
        s.broad=true;s.radius=()=>Boulevard10.section.curb;
        s.driveWidth=s.width=2*Boulevard10.section.curb;continue
     }
     s.width=s.sail10?6.44:s.motor?s.driveWidth:s.kind==='grove'?2.66:s.kind==='court'?5.34:4.42
   }
   for(const n of nodes){
     n.motor=n.edges.some(s=>s.motor);n.main=!n.h.j||!n.v.j;
     if(n.edges.some(s=>s.shift10||s.mall10)){n.dogleg10=true;n.main=true}
     n.traffic=n.edges.some(s=>s.traffic);
     n.walk=n.edges.some(s=>!s.motor);
     n.turnHead=n.edges.some(s=>{
        const d=s.road.orientation?n.x:n.z;
        return s.service.some(l=>l.folded&&min(abs(l.a-d),abs(l.b-d))<.1)
     });
     n.shop=n.edges.some(s=>s.kind==='promenade'||s.kind==='court');
     n.seed=mod((n.h.j+7)*31+(n.v.j+5)*13+q.index*37,97)
   }
   const network={segments,nodes,byRoad,junctions,courtyards,terminals,routes};
   if(routes.doubleWay)DoubleWay10.apply(q,network);
   return network
 }
 // All widths are visual. The full surveyed support remains intact for
 // walking, scooter tyres, street-tree grates, porches and the two seats.
 const colors={main:0x47575d,street:0x616e6d,access:0x897c69,
   grove:0xb4a17b,promenade:0xc0997c,court:0xcbb796};
 const greens=[0x748956,0x738655,0x7c905d,0x728657,0x788d5e,0x7d9164];
 const walks=[0xaaa38e,0xaaa693,0x9fa08b,0xb2a994];
 const flowers=[0xffc56b,0xff946d,0xf2d5b7,0xe8a1a5,0xd4adc7];
 const meters=(r,u,v)=>r.points?r.points(u,v):[u,v];
 const along=(r,d)=>r.cross+(r.bend?.(d)||0);
 const Y=(r,d)=>r.grade(d);
 function shape(s,d){
   if(s.sail10)return [0,3.22];
   const t=clip((d-s.a)/(s.b-s.a),0,1),edge=sin(PI*t);
   const side=s.seed%2?1:-1,kind=s.kind;
   if(s.motor){
     const half=s.radius?s.radius(d):s.driveWidth*.5;
     const taper=kind==='access'&&s.end?clip(1-(s.prev?s.b-d:d-s.a)/11,0,1):0;
     return [0,half+taper*(s.road.width*.5-2.9-half)]
   }
   const wave=sin(t*TAU+(s.seed%5)*.86);
   if(kind==='grove')return [edge*(1.55*side+1.62*wave),1.33+edge*(.104+.31*wave)];
   if(kind==='court')return [edge*wave*.64,2.67+edge*(1.28+.61*cos(TAU*t*2))];
   return [edge*(.93*side+1.17*wave),2.21+edge*(.744+.694*cos(TAU*t*2))]
 }
 function slices(s){
   if(s.knots)return s.knots;
   const {road:r,a,b}=s,ds=meters(r,a,b).slice();
   const n=s.motor?(s.kind==='access'&&s.end?5:1):max(4,ceil((b-a)/6.7));
   for(let k=1;k<n;k++)ds.push(a+(b-a)*k/n);
   ds.sort((a,b)=>a-b);
   return s.knots=ds.filter((v,i)=>!i||v-ds[i-1]>.001)
 }
 function pt(r,d,w,h){
   const c=along(r,d)+w,y=Y(r,d)+h;
   return r.orientation?[d,y,c]:[c,y,d]
 }
 // A cross-section loft. The first vertex order is flipped for +Z roads,
 // since the district material only draws outward facing triangles.
 function band(target,r,u,v,la,ra,lb,rb,h,col,style=-2,light=0){
   if(v-u<.0001||max(ra-la,rb-lb)<.0001)return;
   if(!r.orientation){let x=la;la=ra;ra=x;x=lb;lb=rb;rb=x}
   target.face(pt(r,u,ra,h),pt(r,v,rb,h),pt(r,v,lb,h),pt(r,u,la,h),col,style,1,1,light)
 }
 function strip(target,r,u,v,x,w,h,col,style=-2,light=0){
   if(v<=u+.001)return;
   const p=meters(r,u,v);
   for(let i=1;i<p.length;i++)
     band(target,r,p[i-1],p[i],x-w/2,x+w/2,x-w/2,x+w/2,h,col,style,light)
 }
 function paving(q,s,kit,past){
   const {road:r,a,b,kind,seed}=s,half=r.width/2;
   const h=r.orientation,stone=h?-3:-4,green=greens[seed%greens.length];
   const main=kind==='main',access=kind==='access';
   const concrete=walks[seed%4],track=s.doubleWay?DoubleWay10.asphalt(s):colors[kind];
   const openings=s.openings=typeof Elevated10==='undefined'?null:Elevated10.sockets?.(q,s);
   const ds=slices(s),m=r.j?half-2.08:7.31;
   if(openings){
      for(const g of openings)ds.push(g.a,g.b);
      ds.sort((p,q)=>p-q)
   }
   let [x,w]=shape(s,a);
   for(let i=1;i<ds.length;i++){
     const u=ds[i-1],v=ds[i],[z,k]=shape(s,v);
     // A low-contrast planted bed continues the gardens across the
     // original right of way. No added width to either motor lane.
     for(const target of [kit,past]){
       const near=target===kit;
       if(near)band(target,r,u,v,-half,half,-half,half,.001,
         s.motor?(main?0x788069:0x78845f):green,-2);
       band(target,r,u,v,x-w,x+w,z-k,z+k,.009,
         track,s.motor&&!access?-2:stone);
       if(!near)continue;
       if(s.motor){
         const gap=openings?.find(g=>u>=g.a-.0001&&v<=g.b+.0001);
         const edge=half-(s.shift10?.946:main?1.63:1.284);
         for(const dir of [-1,1]){
           if(gap&&(!gap.dir||gap.dir===dir))continue;
           band(kit,r,u,v,dir>0?w:-edge,dir>0?edge:-w,
             dir>0?k:-edge,dir>0?edge:-k,.038,concrete,stone);
           if(!access){
             const lip=main?.143:.097,off=dir*w,p=dir*k;
             band(kit,r,u,v,off-lip*.5,off+lip*.5,p-lip*.5,p+lip*.5,
                .045,main?0xddd0ae:0xb4b5a3,-1,main?1:0)
           }
         }
       }else{
         // Softer parallel paths follow the existing pedestrian survey.
         // A meandering central walk changes width between the shop doors.
         for(const dir of [-1,1]){
           const p=dir*m;
           band(kit,r,u,v,p-.754,p+.754,p-.754,p+.754,.006,
                kind==='grove'?0x819062:0x9c9776,-2);
           const off=x+dir*w,end=z+dir*k,trim=kind==='grove'?.084:.131;
           band(kit,r,u,v,off-trim,off,end-trim,end,.023,
                kind==='grove'?0x988665:0xe2cda5,-2)
         }
       }
     }
     x=z;w=k
   }
   // Restore continuous flush routes from the pre-existing shop thresholds
   // across the verge. Never move a doorway or add a physical curb.
   for(const o of s.frontage){
     const d=h?o.x:o.z,sign=(h?o.z:o.x)<along(r,d)?-1:1;
     const pad=s.motor?half-s.driveWidth*.5:half+.37;
     strip(kit,r,max(a,d-3.28),min(b,d+3.28),sign*(half-pad/2),pad,.042,
       s.motor?concrete:kind==='court'?0xd8bf98:0xb5a187,stone)
   }
 }
 // The circulation graph includes pedestrian edges. Resolve the paved
 // mouths individually, without adding a lane where the opposite arm
 // is a park, gallery, footway, or a street which already turned back.
 function localJunction(q,n){
   if(!n||!n.motor||n.dogleg10||n.doubleWay||n.junction10)return false;
   if(q.key==='sail'&&n.v.j===0)return false;
   if(n.x>=1000&&n.x<=2400&&n.z>=-1800&&n.z<=-1400)return false;
   if(typeof Elevated10!=='undefined'&&Elevated10.enabled(q)&&
      abs(n.x-Elevated10.axis(q))<59&&abs(n.z-q.z)<3*q.sz+22)return false;
   return true
 }
 function streetMouths(q,n,kit,past){
   const {x,z,h,v}=n,y=max(h.grade(x),v.grade(z)),X=half(q,v,z),Z=half(q,h,x);
   const legs=n.edges.filter(s=>s.motor);
   // East, south, west and north. Local coordinates in plan have +Z south.
   const id=s=>(s.road.orientation?0:1)+(s.prev===n?0:2);
   const widths=[0,0,0,0];
   for(const s of legs)widths[id(s)]=s.radius?s.radius(s.road.orientation?x:z):s.driveWidth*.5;
   const [E,S,W,N]=widths,motor=legs.length;
   if(motor===0)return false;
   if(motor===2&&((E&&W&&E===W)||(S&&N&&S===N)))return false;
   const pavement=n.main?colors.main:n.traffic?colors.street:colors.access;
   const pad=n.shop?0xb09d7e:0x9f9e83;
   const at=(p,k)=>[x+p[0],y+k,z+p[1]];
   const area=(p,a,b)=>(a[0]-p[0])*(b[1]-p[1])-(a[1]-p[1])*(b[0]-p[0]);
   function face(m,a,b,c,d,dy,tint,style=-2){
      if(area(a,b,c)>0)m.face(at(c,dy),at(b,dy),at(a,dy),at(d,dy),tint,style);
      else m.face(at(a,dy),at(b,dy),at(c,dy),at(d,dy),tint,style)
   }
   function paint(a,b,w,tint){
      const dx=b[0]-a[0],dz=b[1]-a[1],f=.5*w/max(.001,hypot(dx,dz));
      const edge=(p,s)=>[p[0]-s*f*dz,p[1]+s*f*dx];
      face(kit,edge(a,1),edge(b,1),edge(b,-1),edge(a,-1),.025,tint,-1)
   }
   const stone=0xd9cfb8,ink=0xe7debe;
   for(const m of [kit,past])m.horizontal(x,y+.001,z,2*X,2*Z,pad,-2);
   // Folded shuttles turn across the full width. Keep the turning head
   // inside the plaza, well short of the inactive pedestrian mouths.
   if(n.turnHead&&motor>1){
     const circle=i=>[5.554*cos(i*PI/10),5.554*sin(i*PI/10)];
     for(let j=0;j<20;j++)for(let m of [kit,past])
       face(m,[0,0],circle(j),circle(j+1),[0,0],.019,pavement)
   }
   if(motor===2&&(E||W)&&(N||S)){
      // A two-arm corner is one swept quarter turn. Keep a wider outside
      // shoulder where the shuttle folds back across the local apron.
      const u=E?1:-1,t=S?1:-1;
      const curve=(i,k)=>{
         const a=i*PI/16,f=sin(a),g=cos(a);
         const r=n.turnHead&&k>0?min(1.39,X-W-E,Z-N-S)*sin(2*a)**2:0;
         return [u*(X-(X+k*(N+S)+r)*f),t*(Z-(Z+k*(E+W)+r)*g)]
      };
      n.corner10=Array.from({length:9},(_,j)=>{const p=curve(j,0);return [x+p[0],z+p[1]]});
      for(let i=0;i<8;i++){
        for(let m of [kit,past])face(m,curve(i,-1),curve(i,1),curve(i+1,1),curve(i+1,-1),.011,pavement);
        for(let k of [-.973,.973])if(!n.turnHead||k<0)paint(curve(i,k),curve(i+1,k),.103,stone);
        if(!n.turnHead&&i%2===0)paint(curve(i,0),curve(i+1,0),.083,ink)
      }
      n.mouth10='bend';return true
   }
   const p0=[0,0];
   const triangle=(a,b)=>{
      if(abs(area(p0,a,b))<.00001)return;
      for(let m of [kit,past])face(m,p0,a,b,p0,.011,pavement)
   };
   const tip=(j,k)=>[[X,E*k],[-S*k,Z],[-X,-W*k],[N*k,-Z]][j];
   for(let i=0;i<4;i++)if(widths[i]){
      let skip=1;while(!widths[(i+skip)%4])skip++;
      const j=(i+skip)%4;
      let a=tip(i,1),b=tip(j,-1);
      triangle(tip(i,-1),a);
      if(skip===4){
        // One vehicle approach at a pedestrian entrance: a rounded,
        // flush pickup bay with a striped pedestrian side, no exit arrow.
        const k=n.turnHead?5.723:widths[i],theta=i*PI*.5;
        for(let step=0;step<=10;step++){
          const t=theta+PI*(.5+step*.1),p=[cos(t)*k,sin(t)*k];
          triangle(a,p);paint(a,p,.122,step%2?stone:0xe2ae5f);a=p
        }
        triangle(a,b);paint(a,b,.123,stone);continue
      }
      if(skip===1){
        const corner=i%2?[a[0],b[1]]:[b[0],a[1]],start=a;
        for(let k=1;k<=4;k++){
          const f=k*.25,g=1-f;
          const p=[0,1].map(d=>g*g*start[d]+2*g*f*corner[d]+f*f*b[d]);
          triangle(a,p);if(!n.turnHead||hypot(...p)>5.63)paint(a,p,.102,stone);a=p
        }
      }else{
        triangle(a,b);if(!n.turnHead)paint(a,b,.116,stone)
      }
   }
   n.mouth10=['walk','bay','transition','tee','cross'][motor];
   return true
 }
 // At the town guide, Liner100.access takes the four sides of a
 // 13.876 m walking square. Elsewhere use the two pavement ends.
 function ordinaryArm(q,s,n,dir){
   if(!n?.main||!localJunction(q,n)||n.doubleTurn||s.b-s.a<14)return null;
   if(n.edges.some(p=>p.doubleWay||p.mall10||p.sail10||p.shift10))return null;
   const arms=n.edges.filter(p=>p.motor);
   if(arms.length<3)return null;
   const h=s.road.orientation,edge=dir===1?s.b:s.a,side=h?dir:-dir;
   const hub=!n.h.j&&!n.v.j;
   const into=arms.find(v=>v!==s&&v.road===s.road);
   const right=arms.find(v=>v.road!==s.road&&(v.prev===n?1:-1)===side);
   const left=arms.find(v=>v.road!==s.road&&v!==right);
   const incoming=s.service.filter(l=>l.dir===dir&&l.a<=edge+.03&&l.b>=edge-.03);
   const exit=p=>p&&p.service.some(a=>a.dir===(p.prev===n?1:-1)&&incoming.some(b=>b.seed===a.seed));
   const turn=exit(right),through=exit(into);
   const back=incoming.some(a=>a.folded&&s.service.some(b=>b.seed===a.seed&&b.dir!==dir))&&!through;
   if(!hub&&into&&!s.traffic&&!n.shop)return null;
   if(!!s.road.j&&into&&!incoming.length&&!s.traffic)return null;
   if(s.openings?.some(g=>g.a<edge+12.76&&g.b>edge-12.76))return null;
   const centre=h?n.x:n.z;
   return {n,dir,edge,side,hub,into,right,left,turn,through,back,bus:hub&&s.bus,
      walk:hub?centre-dir*Boulevard10.section.walk:edge-dir*1.98,stop:edge-dir*3.978}
 }
 // Driver coordinates: u increases ahead of the driver, v to their
 // right. Split at the street's own changes of grade, just like the lane.
 function laneArrows(s,m,kit){
   const r=s.road,R=s.driveWidth*.5,all=m.hub&&!r.j;
   const width=!r.j?1.52:R*.497;
   const distance=all&&m.bus?12.472:8.97;
   if(s.b-s.a<distance*2+4.3)return;
   const X=m.edge-m.dir*distance,sign=m.side;
   if(s.openings?.some(g=>g.a<X+2&&g.b>X-2))return;
   const ivory=0xf2ead5;
   function draw(offset,kind){
      if(!kind)return;
      function ribbon(u,w,la,ra,lb=la,rb=ra){
         const a=X+m.dir*u,b=X+m.dir*w;
         const from=min(a,b),to=max(a,b),cuts=meters(r,from,to);
         const across=(d,p,q)=>sign*(offset+p+(q-p)*(d-a)/(b-a));
         for(let j=1;j<cuts.length;j++){
            const c=cuts[j-1],d=cuts[j],x=across(c,la,lb),y=across(c,ra,rb),v=across(d,la,lb),z=across(d,ra,rb);
            band(kit,r,c,d,min(x,y),max(x,y),min(v,z),max(v,z),.025,ivory,-1,1)
         }
      }
      if(kind==='ahead'){
         ribbon(-1.531,.274,-.091,.091);
         ribbon(.274,1.292,-.486,.486,-.025,.025)
      }else if(kind==='back'){
         ribbon(-1.412,.58,.366,.538);
         ribbon(.58,.917,.366,.538,.069,.247);
         ribbon(.58,.917,-.538,-.366,-.247,-.069);
         ribbon(.917,1.026,-.247,.247);
         ribbon(.038,.58,-.538,-.366);
         ribbon(-.839,.038,-.473,-.431,-.873,-.031)
      }else{
         const t=kind==='right'?1:-1;
         const a=(u,w,v1,v2,v3=v1,v4=v2)=>ribbon(u,w,t*v1,t*v2,t*v3,t*v4);
         a(-1.481,.118,-.582,-.394);
         a(.118,.309,-.582,-.394,-.491,-.231);
         a(.309,.501,-.491,.213,-.246,.213);
         a(-.018,.405,.213,.235,.213,.952);
         a(.405,.828,.213,.952,.213,.235)
      }
   }
   const next=m.into?'ahead':m.left?'left':m.right?'right':null;
   const outer=m.turn?'right':m.through?'ahead':m.right?'right':next;
   if(!r.j){
      draw(width,m.back?'back':next);
      draw(4.396,m.bus?'back':outer)
   }else draw(width,m.back?'back':outer)
 }
 function approachMarks(q,s,m,kit){
    const r=s.road,k=m.side,d=m.walk,R=s.radius?s.radius(d):s.driveWidth*.5;
    const N=max(2,floor((R-.286)/.866)),w=m.hub?.932:1.096;
    const base=m.hub?.032:.026;
    for(let i=-N;i<=N;i++)strip(kit,r,d-w,d+w,.866*i,.418,base,0xf1ebd9,-1,1);
    strip(kit,r,m.stop-.119,m.stop+.119,k*R*.5,R-.392,.029,0xf3edd9,-1,1);
    s.zebras.push(d);
    if(m.hub){
       const u=d-m.dir*1.317,v=m.edge-m.dir*4.364;
       for(const i of [-1,1]){
          strip(kit,r,min(u,v),max(u,v),i*.114,.078,.021,0xf2ba58,-1,1);
          for(const k of [1.586,4.317]){
             const a=d-m.dir*k;
             strip(kit,r,a-.464,a+.464,3*i,.116,.023,0xe7e2ce,-1)
          }
       }
       // A terminal coach reverses at station 19.7 on a radius of 4.32.
       // Its swept opening cannot carry a solid centreline.
       if(m.bus){
          const centre=(r.orientation?m.n.x:m.n.z)-m.dir*19.7;
          for(let j=0;j<8;j++){
             const a=.143+j*PI/8,b=a+.127;
             const p=(t,w)=>pt(r,centre+m.dir*w*sin(t),k*w*cos(t),.024);
             kit.face(p(a,4.261),p(a,4.379),p(b,4.379),p(b,4.261),0xe4bb77,-1)
          }
       }
    }
    if(!s.broad||R<7)laneArrows(s,m,kit)
 }
 // A few curved guide dashes stay inside the walking square. No stripe
 // enters a fourth arm, an unpaved shoulder or an upstream bus stop.
 function centreGuides(n,kit){
    const {x,z}=n,y=max(n.h.grade(x),n.v.grade(z));
    const Y=y+.032;
    for(const u of [-1,1])for(const v of [-1,1]){
       const X=x+7.888*u,Z=z+7.888*v;
       // Tactile paving is inlaid, with no duplicate coplanar quads.
       for(let i=-2;i<=2;i++)
          kit.horizontal(X+u*i*.152,y+.024,Z,.122,.753,i%2?0xe0bb74:0xc19450,-1);
       // The 6.32 metre turning radius and the 1.805 m lane offset
       // are the same as Traffic10's swept ninety-degree turn.
       if(n.turnHead)continue;
       const point=(a,r)=>[x+u*(8.125-r*sin(a)),Y,z+v*(8.125-r*cos(a))];
       for(let j=0;j<4;j++){
          const t=.443+j*.189,b=t+.098;
          const A=point(t,6.243),B=point(b,6.243),C=point(b,6.397),D=point(t,6.397);
          if(u*v<0)kit.face(A,B,C,D,0xddd6bd,-1);
          else kit.face(D,C,B,A,0xddd6bd,-1)
       }
    }
    if(n.turnHead)for(const s of n.edges){
       if(!s.motor)continue;
       const m=s.prev===n?s.inkA:s.inkB;if(!m?.back)continue;
       const h=s.road.orientation;
       const p=(a,R)=>h?[x+m.dir*R*sin(a),Y,z+m.dir*R*cos(a)]:
          [x-m.dir*R*cos(a),Y,z+m.dir*R*sin(a)];
       for(let k=0;k<10;k++){
          const a=.058+PI*k/10,b=a+.158;
          kit.face(p(a,3.739),p(a,3.901),p(b,3.901),p(b,3.739),0xf4cf84,-1)
       }
    }
 }

 function crossings(n,s,dir){
   if(!n||n.junction10||!s.motor||s.kind==='access'||s.b-s.a<13)return false;
   if(!n.h.j&&!n.v.j)return true;
   const primary=n.main&&!s.road.j;
   // A street receives a zebra at a crossing to a shopping walk or an
   // important junction. Minor junctions keep the walking route flush.
   if(n.main&&!primary)return false;
   if(!primary&&(!n.shop||!n.traffic))return false;
   const k=(n.seed+(s.road.orientation?12:7))%8;
   return k<(primary?(n.shop?7:4):3)&&dir===(n.seed%2?1:-1)
 }
 function markings(q,s,kit){
   if(s.doubleWay)return DoubleWay10.markings(s,kit);
   const {a,b,road:r,seed,kind}=s,L=b-a;
   if(!s.motor||L<2)return;
   const h=r.orientation,R=s.driveWidth*.5;
   const paint=0xede5ca,amber=0xf2ba58;
   const first=s.inkA=ordinaryArm(q,s,s.prev,-1),last=s.inkB=ordinaryArm(q,s,s.next,1);
   const line=(lo,hi,side,w,y,c,glow=0)=>{
      lo=max(first?a+(first.bus?10.186:4.364):a,lo);hi=min(last?b-(last.bus?10.186:4.364):b,hi);
      // No longitudinal paint on top of a merging lane or zebra.
      if(s.openings)for(const p of s.openings){
         if(hi<=p.a||lo>=p.b)continue;
         if(lo<p.a-.31)strip(kit,r,lo,p.a,side,w,y,c,-1,glow);
         lo=p.b
      }
      if(hi>lo+.032)strip(kit,r,lo,hi,side,w,y,c,-1,glow)
   };
   if(kind==='main'){
      for(const dir of [-1,1]){
        line(a,b,dir*.114,.078,.017,amber,1);
        for(let d=a+3;d<b-2;d+=7.55)line(d,d+2.54,dir*3,.111,.017,paint,1);
        for(let d=a+5;d<b-2;d+=12.38)line(d,d+.27,dir*5.81,.126,.024,0xffdc99,1);
        // A pair of forward lane chevrons points the right way on both
        // sides of the median. East is +X and south is +Z.
        if(L<34||(dir===1?last:first))continue;
        const side=(h?1:-1)*dir;
        const d=dir===1?b-11.4:a+11.4;
        if(s.openings?.some(p=>d>p.a-1.46&&d<p.b+1.46))continue;
        for(const lane of [1.5,4.5]){
          const x=side*lane;
          line(d-1.02,d+1.02,x,.131,.023,paint,1);
          for(const sign of [-1,1]){
             const base=x+sign*.412;
             const u=d+dir*.284,v=d+dir*1.166;
             const left=dir>0?base:x,right=dir>0?x:base;
             band(kit,r,min(u,v),max(u,v),left-.091,left+.091,right-.091,right+.091,.024,paint,-1,1)
          }
        }
      }
   }else if(kind==='street'){
      if(L>24)for(let d=a+6;d<b-5.4;d+=12.78)line(d,d+1.85,0,.078,.021,0xd6c9a4);
      for(const side of [-1,1])
        for(let d=a+3;d<b-2;d+=16.9)line(d,d+.285,side*(R-.146),.081,.028,0xffd08d,1)
   }else if(L>12){
      // Bronze studs indicate a station approach in the shared paving.
      for(let d=a+4;d<b-4;d+=6.25)for(const k of [-1,1])
        line(d,d+.203,k*2.393,.152,.024,0xf7cd7c,1)
   }
   for(const side of [-1,1]){
     const guide=side===1?last:first;
     if(guide){approachMarks(q,s,guide,kit);continue}
     const n=side===1?s.next:s.prev;
     if(n?.doubleWay||n?.edges.some(v=>v.sail10))continue;
     const arms=localJunction(q,n)?n.edges.filter(e=>e.motor):null;
     const stem=arms?.length===3&&!arms.some(e=>e!==s&&e.road===r);
     if(arms?.length===2&&arms[0].road!==arms[1].road)continue;
     if(!(stem&&L>=13)&&!crossings(n,s,side))continue;
     const d=side===1?b-1.98:a+1.98;
     const count=floor((R-.215)/.871);
     for(let k=-count;k<=count;k++)line(d-1.096,d+1.096,k*.871,.384,.027,paint);
     const stop=d-side*1.716;
     line(stop-.102,stop+.102,side*(h?1:-1)*R*.51,R-.308,.031,paint,1);
     s.zebras.push(d)
   }
 }
 function garden(q,s,kit){
   if(s.motor)return;
   const {road:r,a,b,seed,kind}=s,h=r.orientation,span=b-a;
   if(span<15)return;
   const commercial=kind!=='grove';
   // Insets at the openings pick up the colour of the promenade rather
   // than extending driving markings into a car-free block.
   for(const u of [a+1.39,b-1.39]){
     const [x,w]=shape(s,u);
     if(commercial){
       strip(kit,r,u-.16,u+.16,x,2*w-.2,.029,0xb0875c,-2);
       for(const side of [-1,1])strip(kit,r,u-.192,u+.192,x+side*(w-.24),.166,.034,0xffda93,-1,1)
     }
   }
   if(s.shared)return;
   // Low, stepped swaths of ground cover. Their crests are below 17cm.
   // Keep the old ±(half-width - 2.08) crowd lanes, both approaches to
   // the buildings, and the tree and lamp rows clear.
   const rows=r.width*.5-2.08;
   let index=0;
   for(let d=a+8.17+seed%5;d<b-7;d+=commercial?14.12:11.93,index++){
     const [centre,width]=shape(s,d);
     const side=centre>0?-1:1;
     const inner=max(1.84,width+centre*side+.43);
     const outer=rows-.973,w=min(1.392,outer-inner);
     if(w<.65)continue;
     const offset=(inner+w/2)*side,radius=1.52+((index+seed)%4)*.392;
     if(s.frontage.some(o=>abs((h?o.x:o.z)-d)<radius+4.47))continue;
     if([d-radius,d+radius].some(t=>{
       const [c,u]=shape(s,t);
       return u+c*side+.12>inner
     }))continue;
     const tone=(seed+index)%5,k=w*.5;
     const stone=kind==='grove'?0x72835d:0xb19776;
     const plant=[0x496739,0x517543,0x476940,0x4d713f,0x477349][tone];
     const line=(lo,hi,left,right,y,color)=>{
        band(kit,r,d+lo,d+hi,offset-left,offset+left,offset-right,offset+right,y,color,-1)
     };
     const t=radius*.714;
     line(-radius,-t,k*.39,k,.052,stone);
     line(-t,t,k,k,.052,stone);
     line(t,radius,k,k*.39,.052,stone);
     // Creased leaf masses, rather than square raised pedestrian walls.
     for(const dir of [-1,1]){
       const a1=pt(r,d-dir*t,offset-dir*k*.91,.057),a2=pt(r,d+dir*t,offset-dir*k*.91,.057);
       const a3=pt(r,d+dir*t,offset,.127),a4=pt(r,d-dir*t,offset,.152);
       if(h)kit.face(a4,a3,a2,a1,dir===1?plant:0x6e8c43);
       else kit.face(a1,a2,a3,a4,dir===1?plant:0x6e8c43)
     }
     for(let j=0;j<3;j++){
       const t=d+radius*(j-1)*.401,x=offset+((seed+j)%2?.081:-.071);
       strip(kit,r,t-.137,t+.137,x,.225,.162,flowers[(j+tone)%5],-1)
     }
     s.beds.push({d,offset,radius,width:w})
   }
 }
 // A single piece of paving per intersection. Incoming arms determine
 // its silhouette; a footpath never punches a full road-width hole.
 function crossing(q,n,kit,past){
   if(n.doubleWay)return DoubleWay10.crossing(n.doubleWay,kit,past);
   if(n.dogleg10&&Dogleg10.centre(q,n,kit,past))return;
   if(localJunction(q,n)&&streetMouths(q,n,kit,past)){
      if(!n.h.j&&!n.v.j&&n.edges.length===4&&n.edges.every(s=>(s.prev===n?s.inkA:s.inkB)?.hub))
         centreGuides(n,kit);
      return
   }
   const {x,z,h,v}=n,y=max(h.grade(x),v.grade(z));
   const X=half(q,v,z),Z=half(q,h,x);
   const arm=(r,dir)=>n.edges.find(s=>s.road===r&&(dir>0?s.prev:s.next)===n);
   const west=arm(h,-1),east=arm(h,1),north=arm(v,-1),south=arm(v,1);
   const lane=s=>s?.motor?s.radius?s.radius(s.road.orientation?x:z):s.driveWidth*.5:0;
   const W=max(lane(north),lane(south)),D=max(lane(west),lane(east));
   const asphalt=n.main?colors.main:n.traffic?colors.street:colors.access;
   const moss=greens[n.seed%greens.length],stone=n.shop?0xb09d7e:0x9f9e83;
   const pad=n.motor?stone:moss;
   const level=y+.011;
   const paint=(t,u,w,d,tone,k=-2)=>kit.horizontal(x+t,level+.012,z+u,w,d,tone,k);
   for(const target of [kit,past]){
     target.horizontal(x,y+.001,z,2*X,2*Z,pad,-2);
     if(!n.motor){
       // Four independent mouths connect paths of different widths to a
       // central oval. The soft green corners continue through the block.
       const radius=n.shop?3.46:2.09;
       for(const s of n.edges){
         const sign=s.prev===n?1:-1,H=s.road.orientation;
         const dist=H?X:Z,spread=s.width/2;
         const a=sign<0?spread:radius,b=sign<0?radius:spread;
         const origin=H?x:z,edge=origin+sign*dist;
         band(target,s.road,min(origin,edge),max(origin,edge),-a,a,-b,b,H?.012:.015,
              n.shop?0xc0aa8d:colors.grove,H?-3:-4)
       }
       continue
     }
     if(D)target.horizontal(x,level,z,2*X,D*2,asphalt,-2);
     if(W){
       const k=n.traffic&&D?min(2.85,X-W):0;
       for(const side of [-1,1]){
         const lo=z+side*D,hi=z+side*Z;
         const a=side>0?W+k:W,b=side>0?W:W+k;
         band(target,v,min(lo,hi),max(lo,hi),-a,a,-b,b,.011,asphalt)
       }
     }
     if(n.turnHead){
       // Small-town return manoeuvres use the full intersection apron.
       target.horizontal(x,level+.003,z,11.45,11.45,asphalt,-2)
     }
   }
   if(!n.motor){
     if(n.shop&&n.seed%3===0){
       for(let j=0;j<12;j++){
         const v=j*TAU/12,w=v+TAU/12;
         const p=(u,r)=>[x+cos(u)*r,level+.022,z+sin(u)*r];
         kit.face(p(v,1.46),p(w,1.46),p(w,2.18),p(v,2.18),j%2?0xddcca9:0x976447,-1)
       }
       paint(0,0,.445,.445,0xe9b775,-1)
     }
     return
   }
   // The shoulder is unbroken where a minor walk joins the avenue.
   if(n.main&&(!W||!D)){
     const H=D>0,edge=H?D:W;
     if(edge>19.9){
       paint(0,0,H?2*X:1.956,H?1.956:2*Z,0x739353);
       for(const k of [-1,1]){
          paint(H?0:k*1.09,H?k*1.09:0,H?2*X:.104,H?.104:2*Z,0xf0bb6b,-1);
          for(let j=1;j<=5;j++){
            const off=k*(1+j*3.25);
            paint(H?0:off,H?off:0,H?2.74:.128,H?.128:2.74,0xe7e1c8,-1)
          }
       }
       return
     }
     for(const k of [-1,1]){
       paint(H?0:k*.114,H?k*.114:0,H?X*2:.078,H?.078:Z*2,0xf0bb6b,-1);
       paint(H?0:k*3,H?k*3:0,H?2.74:.113,H?.113:2.74,0xe7e1c8,-1)
     }
   }
 }
 function draw(q,kit,past){
   const plan=prepare(q);
   if(!plan)return;
   Boulevard10.start(q);
   // Keep pillars, trunks and old corner lamps out of the new tactile
   // landings. The crosswalk itself is inside the approaching side street.
   const shoulders=plan.nodes;
   const keep=([x,z])=>!(q.key==='riverbend'&&abs(x-q.x)<40&&abs(z-q.z+q.sz)<9)&&
      !shoulders.some(n=>abs(x-n.x)<half(q,n.v,n.z)+4.58&&
      abs(z-n.z)<half(q,n.h,n.x)+4.58);
   q.trees=q.trees.filter(keep);q.lights=q.lights.filter(keep);
   for(const s of plan.segments){
     s.beds=[];s.zebras=[];
     if(s.broad){Boulevard10.pave(q,s,kit,past);continue}
     paving(q,s,kit,past);
     if(s.shift10)Dogleg10.lines(q,s,kit);else markings(q,s,kit);
     garden(q,s,kit)
   }
   for(const n of plan.nodes){
      const X=half(q,n.v,n.z),Z=half(q,n.h,n.x);
      // A bending local road may leave the edge of a new, wider apron.
      // Seat the whole crossing on one slab, including its outer corners.
      if(X>10.001||Z>10.001)block(n.x,n.z,2*X,2*Z,0,q.G-.324,q.G,'slab');
      if(n.main)Boulevard10.junction(q,n,kit,past);
      else if(n.junction10)Circles10.draw(q,n,kit,past);
      else crossing(q,n,kit,past)
   }
   Boulevard10.end(q);
   if(plan.doubleWay)DoubleWay10.signage(plan.doubleWay,kit,past);
   if(plan.doubleWay?.walk)SailPromenade10.finish(q,plan.doubleWay,kit,past)
 }
 const tints={main:'#f6cf85',street:'#e5d4ac',access:'#c6ae86',
   promenade:'#e6ae7f',grove:'#99b889',court:'#e9bc93'};
 function map(q,path){
   if(q.marine){
     for(const r of q.streets)path(r.orientation?[[r.a,r.cross],[r.b,r.cross]]:[[r.cross,r.a],[r.cross,r.b]],r.width,'#e9ddbc');
     return
   }
   const plan=prepare(q);
   if(!plan.lines){
     plan.lines=[];
     // Split the same curved centreline between its two motor edges.
     // The middle station is shared. The mouth is already in slices(s).
     function join(points,s,n,first){
       if(!n)return;
       if(!s.motor||!n.corner10){points.push([n.x,n.z]);return}
       const bend=n.corner10,mid=(bend.length-1)>>1;
       const end=s.road.orientation?0:bend.length-1,step=end<mid?-1:1;
       for(let j=0;j<mid;j++)points.push(bend[mid+step*(first?j:mid-1-j)])
     }
     for(const kind of ['grove','court','promenade','access','street','main'])
       for(const s of plan.segments){
         if(kind!==s.kind)continue;
         const h=s.road.orientation,points=[];
         join(points,s,s.prev,true);
         for(const d of slices(s)){
           const p=at(s.road,d,shape(s,d)[0]);points.push([p.x,p.z])
         }
         join(points,s,s.next,false);
         plan.lines.push({points,width:s.width,color:s.doubleWay?'#f1c379':tints[kind]})
       }
   }
   for(const a of plan.lines)path(a.points,a.width,a.color);
   // Each map line now corresponds to exactly one surveyed section.
 }
 return {lanes,at,prepare,classify,section,draw,map,shape,colors,half,reserved,pavement}
})();
