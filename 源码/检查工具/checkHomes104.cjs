// Run against a source tree, with optional baseline and community source arguments for isolated review.
'use strict';
const path=require('path'),fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=path.resolve(__dirname,'..'),base=path.resolve(process.argv[2]||src),city=path.resolve(process.argv[3]||src);
const input=(name,dir=base)=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)};
const T=require(path.join(base,'three.min.js')),V=T.Vector3;
const defs=`
const {abs,cos,sin,min,max,hypot,sqrt,floor,tan,PI}=Math,TAU=PI*2,rad=PI/180,clamp=(v,a,b)=>min(b,max(a,v));
const Province={bounds:()=>true},groundY=()=>-1.16,Cladding={top:()=>-100,headroom:()=>1000,body:()=>false};
const Ridge={height:()=>-100,within:()=>false,mask:()=>-100},architecture={ramps:[]},partial9={},islandTextures={};
let forcedView=null,fxPreference='ultra',miniTime=0;
const scene=new T.Scene(),nightMix={value:0},optics={reset(){}},clearKeys=()=>{},Trips={active:null,status(){},
 begin(s){this.active=s;s.t=0;s.pan=s.tilt=0;s.enter()},
 leave(unused,p){this.active.free();this.active=null;place(p.x,p.z,p.yaw,p.pitch,p.y)}
};
const shortAngle=t=>Math.atan2(sin(t),cos(t)),detailCallbacks=[],R8={action(){return {}},lerp:(a,b,q)=>a+(b-a)*q};
const cam=new T.PerspectiveCamera(60,16/9,.085,5000),glassLens={ordinary:()=>59},window={addEventListener(){},removeEventListener(){}};
let followDistance=0,lastWarp=0;
const $=()=>({classList:{add(){}},addEventListener(){},removeEventListener(){}}),localStorage={getItem(){}},islandBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
`;
const script=[defs,part(input('engine'),'const walls=new Map','recorded.floors.forEach'),part(input('physics'),'const pace=','function axes('),part(input('travel'),'function safeSite(','function travelMode('),input('communitySites104',city),input('communityPark104',city),input('community104',city),input('lift10'),input('homeList104',src),input('homeCraft104',src),input('homes104',src),
`globalThis.i={Community104,Lift10,HomeList104,Homes104,CommunitySites104,HomeCraft104,P,state,place,scene,bounds,acts,hit,Interaction10,locKey,walkSupport10,safeSite,solidAtFoot,surfaceAt,traverseGround,ground:(v)=>grounded=v,step:()=>riseAndFall(1/120),setFx:v=>fxPreference=v}`].join('\n;\n');
const create=()=>({getContext:()=>new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(o,k)=>o[k]||(()=>{})})});
const env={console,T,V,atob,performance,document:{createElement:create}};
vm.runInNewContext(script,env);
const {Community104:Park,Lift10:Lift,HomeList104:List,Homes104:Homes,CommunitySites104:district,HomeCraft104:Craft,P,state,place,scene,bounds,acts,hit,Interaction10,locKey,walkSupport10,safeSite,solidAtFoot,surfaceAt,traverseGround,step,setFx}=env.i;
const {abs,min,max,hypot,round}=Math;
Park.build();
const parkBlocks=bounds.length,start=performance.now();
Homes.build(district.plots);
const buildMs=performance.now()-start;
assert.equal(Homes.units().length,new Set(Homes.units().map(u=>u.id)).size);
const issues=new Map(),counts={rooms:0,lifts:0,actions:0,doors:0,stairs:0,sites:0,templates:0};
let failures=0;
function fail(msg,...args){failures++;if(issues.has(msg))return;issues.set(msg,args);console.error(msg,...args)}
const seen=new Set();
const trips={rides:0,walks:0,doorTests:0,peerChecks:0,visits:0};
function walk(b,q,x,z,u,v,h=0,label,reverse=true){
 const from=List.point(b,x,q.h+h,z),n=Math.ceil(hypot(x-u,z-v)/.067);
 place(from.x,from.z,from.yaw,0,from.y);let d=1;
 for(let t=0;t<(reverse?2:1);t++){
  for(let j=1;j<=n;j++){
   const a=t?1-j/n:j/n,p=List.point(b,x+(u-x)*a,0,z+(v-z)*a);
   step();
   if(!traverseGround(p.x,p.z)){
    const obs=solidAtFoot(p.x,p.z,P.y);
    fail('walk '+label,b.id,q.floor,[x,z,u,v,h,t,j],P.y-q.y,obs?.kind,obs&&List.local(b,obs));
    return
   }
  }
  if(label==='阁楼'&&abs(P.y-q.y-(t?0:3.25))>.018)fail('stair height '+t,b.id,q.floor,P.y-q.y)
 }
}
function bfs(plan,mark){
 // A 15 cm configuration space, with the same radius and head clearance as engine.js.
 const cols=133,rows=93,cell=.15,at=(i,j)=>i+cols*j,label=new Uint8Array(cols*rows),queue=new Uint16Array(cols*rows);
 const ix=x=>round(x/cell)+66,iz=z=>round(z/cell)+46;
 const paint=(lo,hi,axis)=>[max(0,axis(lo)-1),min((axis===ix?cols:rows)-1,axis(hi)+1)];
 for(const s of plan.solids){
  if(s.t<=.012||s.y>=1.819)continue;
  const [u,U]=paint(s.x-s.w/2-.266,s.x+s.w/2+.266,ix),[v,V]=paint(s.z-s.d/2-.266,s.z+s.d/2+.266,iz);
  for(let i=u;i<=U;i++)for(let j=v;j<=V;j++){
    const dx=max(0,abs((i-66)*cell-s.x)-s.w/2),dz=max(0,abs((j-46)*cell-s.z)-s.d/2);
    if(dx*dx+dz*dz<=.266**2)label[at(i,j)]=1
  }
 }
 let a=0,c=0;queue[c++]=at(ix(0),iz(-1.23));label[queue[0]]=2;
 while(a<c){
   const h=queue[a++],i=h%cols,j=Math.floor(h/cols);
   for(const k of [i>0?h-1:-1,i<cols-1?h+1:-1,j>0?h-cols:-1,j<rows-1?h+cols:-1]){
    if(k>=0&&label[k]===0){queue[c++]=k;label[k]=2}
   }
 }
 for(const p of plan.points){
  if(p.y>1)continue;
  const i=ix(p.x),j=iz(p.z);
  if(![0,1,-1,cols,-cols].some(k=>label[at(i,j)+k]===2))fail('island '+mark+' '+p.name,p.x,p.z)
 }
}
for(const b of Homes.buildings()){
 const check=(p,title)=>{
  if(solidAtFoot(p.x,p.z,p.y,.395,1.897)||abs(surfaceAt(p.x,p.z,p.y)-p.y)>.02||!safeSite(p.x,p.z,p.y,false,0,null))fail('site '+title,b.id,p);
  counts.sites++
 };
 check(b.arrival,'lobby');
 check(b.front,'front '+b.id);
 assert.equal(b.title.includes(b.ordinal+' 栋'),true);
 const [uFront,vFront]=List.local(b,b.front);
 assert(abs(uFront)<1e-6&&vFront>8.6&&vFront<8.9);
 const top=Math.atan2(2.927-1.631,vFront-6.345)-b.front.pitch;
 assert(top<59*Math.PI/360,'lintel cropped: '+b.id);
 walk(b,b.levels[0],0,vFront,0,5.28,0,'入口'+b.id);
 for(const q of b.levels){
  check(q,'lift '+q.units.map(u=>u.plan));counts.lifts++;
  for(const u of q.units)check(u.arrival,'door '+u.plan);
  const plan=Homes.inspect(b.id,q.floor),mark=q.units.map(u=>u.plan).join('')||'lobby';
  if(!seen.has(mark)){bfs(plan,mark);seen.add(mark);counts.templates++}
  for(const d of plan.doors){
    counts.doors++;
    const w=d.axis?.457:0,v=d.axis?0:.457;
    walk(b,q,d.x-w,d.z-v,d.x+w,d.z+v,0,d.name.replace(/[0-9]/g,'')+mark)
  }
  for(const p of plan.points){
   const o=p.world,obs=solidAtFoot(o.x,o.z,o.y);
   if(obs||abs(walkSupport10(o.x,o.z,o.y,.266)-o.y)>.02)fail('station '+mark+' '+p.name,b.id,q.floor,p.x,p.z,obs?.kind,obs&&List.local(b,obs),walkSupport10(o.x,o.z,o.y,.266)-o.y);
   counts.rooms++
  }
  for(const a of plan.actions){
    counts.actions++;
    const o=a.world;
    if(solidAtFoot(o.x,o.z,o.y,.025,1.8))fail('action '+mark+' '+a.title,b.id,q.floor,a.x,a.z)
  }
  if(q.floor===1)walk(b,q,0,6.598,0,-1.23,0,'门厅');
  else for(const k of [-1,1]){
    walk(b,q,5.3*k,4.276,5.3*k,5.989,0,'阳台'+mark);
    if(q.floor!==b.floors)continue;
    walk(b,q,8.95*k,3.56,8.95*k,-3.58,0,'阁楼');
    walk(b,q,8.95*k,-3.65,5.72*k,-3.65,3.25,'书房');counts.stairs++
  }
 }
}
console.log({buildMs:Math.round(buildMs),bounds:bounds.length-parkBlocks,parkBlocks,inventory:Homes.units().length,counts,failures});
for(const court of Park.courts)for(const route of court.routes){
 const b=Homes.building(route.id),points=[...route.path,b.arrival,b.levels[0]];
 // The first point touches the existing public walkway. Sample just inside the seam.
 for(const sequence of [points,points.slice().reverse()]){
   const start=sequence[0];place(start.x,start.z,0,0,start.y);
   for(let j=1;j<sequence.length;j++){
     const a=sequence[j-1],b0=sequence[j],n=Math.ceil(hypot(a.x-b0.x,a.z-b0.z)/.12);
     for(let k=1;k<=n;k++){
       const t=k/n,x=a.x+(b0.x-a.x)*t,z=a.z+(b0.z-a.z)*t;
       step();if(!traverseGround(x,z)){fail('approach '+b.id,j,k,x,z,P.y,solidAtFoot(x,z,P.y)?.kind);break}
     }
   }
   trips.walks++
 }
}
for(const b of Homes.buildings()){
 const levels=b.levels;
 const sequence=[...levels.slice(1),levels[0],levels.at(-1),levels[0]];
 place(levels[0].x,levels[0].z,0,0,levels[0].y);
 for(const v of sequence){
   if(!Homes.ride(b,v.floor)){fail('lift refused '+b.id,v.floor);break}
   const s=Lift.state;
   for(const t of [s.approach,s.open,s.enterTime,s.cruise,(s.cruise+s.land)/2,s.land,s.unseal,s.release,s.walkOut,s.seconds]){
     s.t=t;s.tick(1/60,{h:0,v:0});
     if(!Number.isFinite(P.x+P.y+P.z+P.yaw))fail('invalid lift pose',b.id,v.floor);
   }
   if(!s.finished||Lift.state||abs(P.y-v.y)>.001||hypot(P.x-v.x,P.z-v.z)>.01||solidAtFoot(P.x,P.z,P.y))fail('lift wrong exit '+b.id,v.floor,P.y-v.y);
   trips.rides++
 }
}
if(!process.env.QUICK){
 const courtyard=Homes.building('home104-step-2'),ground=courtyard.levels[0];
 for(const tier of ['ultra','high','light']){
   setFx(tier);
   place(0,0,0,0,1);Homes.update();
   let oldHall;
   for(const x of [2288.18,2288.23,2288.28,2288.23,2288.18]){
     place(x,-898,Math.PI/2,-.064,courtyard.y);Homes.update();
     assert.deepEqual([...Homes.stats().floors],[ground.id]);
     const group=Homes.root.children.find(g=>g.name===courtyard.title+' · '+ground.name);
     assert(group&&(!oldHall||oldHall===group));oldHall=group;
   }
   // Test both sides of the 2.6 m release margin, approaching and leaving.
   for(const [v,on] of [[21.45,true],[21.56,false],[19.04,false],[18.85,true],[19.04,true],[21.56,false]]){
     const t=List.point(courtyard,0,0,v);
     place(t.x,t.z,t.yaw,t.pitch,t.y);Homes.update();
     assert.equal(Homes.stats().floors.includes(ground.id),on,tier+' '+v)
   }
   for(const b of Homes.buildings()){
     const p=b.front;assert(Homes.approach(b.id));
     assert(hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.001);
     assert(abs(P.pitch-p.pitch)<.001&&abs(P.yaw-p.yaw)<.001);
     assert(Homes.stats().floors.includes(b.levels[0].id));
     assert(!solidAtFoot(P.x,P.z,P.y,.395,1.897));
     assert(Homes.root.children.some(g=>g.visible&&g.name===b.title+' · 临街木廊'&&
       g.children.some(o=>o.material?.name==='海风住宅 · adr'+b.name+' · '+b.ordinal+'栋')&&
       g.children.some(o=>o.material?.name==='海风住宅 · num'+b.ordinal)));
     const walkIn=List.point(b,0,0,5.21);
     place(walkIn.x,walkIn.z,walkIn.yaw,walkIn.pitch,walkIn.y);
     assert(acts.some(a=>a.label==='本栋看房导览'&&Interaction10.valid(a)));
     const cab=List.point(b,0,0,-1.23);
     place(cab.x,cab.z,cab.yaw,cab.pitch,cab.y);
     assert(acts.some(a=>a.label==='乘电梯 · 1F'&&Interaction10.valid(a)));
   }
   console.log('fronts and lobbies',tier,Homes.buildings().length,'entrycv round trip and release margin passed')
 }
 for(const u of Homes.units()){
   const a=u.arrival,step=u.hand?0:.30;
   if(!Homes.visit(u.id)||!Homes.stats().floors.includes(u.plotId+'-f'+u.floor)||hypot(P.x-a.x-Math.sin(a.yaw)*step,P.z-a.z+Math.cos(a.yaw)*step)>.01)fail('visit '+u.plan,u.id);
   trips.visits++
 }
 const timings=[],b=Homes.buildings().find(b=>b.floors===24)||Homes.buildings()[0];
 place(0,0,0,0,1);Homes.update();assert.equal(acts.length,0);const before=acts.length;let peak=0;
 for(let cycle=0;cycle<3;cycle++){
  for(const fx of ['ultra','high','light']){
    setFx(fx);
    for(const q of b.levels){
      const start=performance.now();assert(Homes.go(b.id,q.floor));timings.push(performance.now()-start);
      assert(Homes.stats().floors.includes(q.id));peak=max(peak,acts.length-before);
      for(const a of acts){
        if(!a.label.startsWith('合上'))continue;
        place(a.x,a.z,0,0,a.y);
        assert(Interaction10.valid(a));
        const n=bounds.length;a.fn();assert.equal(bounds.length,n);
        // One companion is in the doorway. A request issued from outside must not trap them.
        const d=Homes.inspect(b.id,q.floor).doors.find(d=>{
          const p=List.point(b,d.x,q.h,d.z);return hypot(p.x-a.x,p.z-a.z)<.218
        });assert(d);
        const door=List.point(b,d.x,q.h,d.z),dirx=(a.x-door.x)/.214,dirz=(a.z-door.z)/.214;
        place(door.x+dirx*.61,door.z+dirz*.61,0,0,door.y);
        if(solidAtFoot(P.x,P.z,P.y)||!Interaction10.valid(a))continue;
        state.peer=door;a.fn();assert.equal(bounds.length,n);
        state.peer=null;a.fn();assert.equal(bounds.length,n+1);assert(solidAtFoot(door.x,door.z,door.y));
        assert(Interaction10.valid(a));a.fn();assert.equal(bounds.length,n);
        assert(!solidAtFoot(door.x,door.z,door.y));trips.doorTests++;
      }
    }
  }
  state.peer=b.levels[1];Homes.update();
  assert(Homes.stats().floors.includes(b.levels[1].id));trips.peerChecks++;
  place(0,0,0,0,1);state.peer=null;Homes.update();
  assert.equal(acts.length,before);assert.equal(Homes.stats().floors.length,0);
  console.log('cycle',cycle,Homes.stats())
 }
 timings.sort((a,b)=>a-b);console.log({peakActions:peak,p50:timings[round(timings.length*.5)],p95:timings[round(timings.length*.95)]});
}
console.log({trips,failures});
assert.equal(failures,0);
