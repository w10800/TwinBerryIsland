// Fresh offline page. Only fixed scenery, floors, doors and moving lifts
// participate here. Dynamic traffic and avatar avoidance have separate checks.
(async()=>{
 'use strict';
 const H=Homes104,L=HomeList104,{abs,hypot,ceil,round}=Math;
 const routes=new Map(Community104.courts.flatMap(c=>c.routes.map(r=>[r.id,r.path])));
 const report={suite:'home104',failed:[],buildings:[],paused:[]};
 const plans=new Map(),prev={...P},peer=state.peer,nav=state.nav,saved=[];
 const funds=()=>JSON.stringify([Citizen.profile?.cash,Citizen.profile?.bank,Citizen.profile?.terms,Citizen.profile?.ledger]);
 const startFunds=funds(),fmt=x=>+x.toFixed(4),xyz=p=>[p.x,p.y,p.z].map(fmt);
 let b,f,stats,goal,phase,area;
 const world=([x,z,h=0])=>L.point(b,x,f.h+h,z);
 const feet=()=>L.local(b,P).map(fmt);
 function fail(what,p=goal,extra){
   const err=Error(what),r={what,extra};
   if(p){
     const y=walkSupport10(p.x,p.z,p.y,bodyRadius),a=solidAtFoot(p.x,p.z,p.y)||solidAtFoot(p.x,p.z,y);
     Object.assign(r,{try:xyz(p),support:fmt(y),obstacle:a?.kind||a||null});
     if(a?.kind)r.box=[a.x,a.z,a.bottom,a.top,a.w*2,a.d*2].map(fmt);
   }
   err.reason=r;throw err
 }
 function walk(points,stairs=false){
   for(const p of points){
     const a={...P},dx=p.x-a.x,dz=p.z-a.z,d=hypot(dx,dz);
     goal=p;
     if(!Number.isFinite(d+p.y))fail('nonfinite route');
     if(d<.00001)continue;
     P.yaw=Math.atan2(dx,-dz);
     const n=ceil(d/.079);
     for(let i=1;i<=n;i++){
       const x=a.x+dx*i/n,z=a.z+dz*i/n,y=P.y;
       if(!permitted9(x,y,z))fail('private',{x,y,z});
       riseAndFall(1/96);
       if(!traverseGround(x,z)||hypot(P.x-x,P.z-z)>.002)fail('blocked',{x,y,z});
       if(!grounded||state.airborne||!Number.isFinite(P.y)||abs(P.y-y)>.239)fail('fall or excessive rise',P);
       if(!stairs&&abs(P.y-p.y)>.193)fail('wrong level',P);
       stats.steps++;
     }
     if(!stairs&&abs(P.y-p.y)>.123)fail('lost floor');
   }
 }
 function prompt(label){
   discover();
   const a=state.nearest;
   if(!a||a.label!==label||!Interaction10.valid(a))fail('wrong interaction',P,{want:label,actual:a?.label||null});
   stats.prompts++;return a
 }
 function requireRoom(hand,loft=false){
   const u=f.units.find(u=>!u.hand||u.hand===hand),loc=H.locate(P);
   if(!u||loc?.unit?.id!==u.id||loc.loft!==loft)fail('room assignment',P,{expected:u?.id,actual:loc?.unit?.id,loft});
   return u;
 }
 function ride(dest){
   phase='lift';area=f.floor+'F to '+dest.floor+'F';goal=dest;
   const a=prompt('乘电梯 · '+f.floor+'F');a.fn();
   const btn=document.querySelectorAll('#sheet .outingRows button')[dest.floor-1];
   if(!btn||btn.querySelector('b').textContent.trim().split(/\s+/)[0]!==dest.floor+'F')fail('stop unavailable');
   btn.click();
   const s=Trips.active;
   if(s?.kind!=='lift10'||s.to!==dest.floor||s.from!==f.floor)fail('boarding rejected');
   const phases=new Set();
   for(let k=0;k<530&&Trips.active;k++){
     Trips.tick(.051);
     if(!Trips.active)break;
     if(!phases.has(s.phase)){
       H.update();
       const live=H.stats().floors;
       if(!live.includes(f.id)||!live.includes(dest.id))fail('floor unloaded during trip',P,live);
       phases.add(s.phase);
     }
     if(!permitted9(P.x,P.y,P.z)||!Number.isFinite(P.y))fail('invalid cabin pose',P);
     if((s.phase==='enter'||s.phase==='exit')&&s.door<.999)fail('lift door',P);
     if(s.phase==='cruise'&&(s.door>.001||abs(P.y-s.localY)>.01))fail('cabin floor',P);
   }
   if(Trips.active||!s.finished||s.returning||!['enter','cruise','exit'].every(p=>phases.has(p))||
      hypot(P.x-dest.x,P.y-dest.y,P.z-dest.z)>.035||solidAtFoot(P.x,P.z,P.y))fail('landing');
   f=dest;stats.rides++;
   H.update();
   if(!H.stats().floors.includes(f.id))fail('missing apartment');
 }
 // Cache a geometric route per layout and dimensions. The cache never grants movement.
 // Repeat every substep in the actual merged plot, including closed doors and local trees.
 function planFor(){
   const key=(f.units.map(u=>u.plan).join('')||'lobby')+'/'+b.sx+'/'+b.sz;
   if(plans.has(key))return plans.get(key);
   const data=H.inspect(b.id,f.floor);
   const g=.1,W=201,N=W*141;
   const parent=new Int32Array(N).fill(-2),queue=[];
   const ix=x=>round(x/g)+100,iz=z=>round(z/g)+70;
   const index=(x,z)=>ix(x)+iz(z)*W;
   const point=i=>[(i%W-100)*g,(Math.floor(i/W)-70)*g];
   for(const s of data.solids){
     if(s.y>=bodyHeight-.003||s.t<=.012)continue;
     const x0=Math.max(0,ix(s.x-s.w/2)-4),x1=Math.min(200,ix(s.x+s.w/2)+4);
     const z0=Math.max(0,iz(s.z-s.d/2)-4),z1=Math.min(140,iz(s.z+s.d/2)+4);
     for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
       const u=Math.max(0,abs((x-100)*g-s.x)-s.w/2)*b.sx;
       const v=Math.max(0,abs((z-70)*g-s.z)-s.d/2)*b.sz;
       if(u*u+v*v<.281**2)parent[x+z*W]=-3;
     }
   }
   const start=index(0,-1.23);
   if(parent[start]!==-2)fail('inaccessible lift');
   queue.push(start);parent[start]=-1;
   for(let i=0;i<queue.length;i++){
     const k=queue[i];
     for(const j of [k+W,k-W,k-1,k+1]){
       if(parent[j]!==-2||abs(k%W-j%W)>1)continue;
       parent[j]=k;queue.push(j);
     }
   }
   function path(x,z){
     let d=.208,k=-1,t=index(x,z);
     for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
       const v=t+i+j*W;
       if(!(parent[v]>=-1))continue;
       const p=point(v),dist=hypot(p[0]-x,p[1]-z);
       if(dist<d){k=v;d=dist}
     }
     if(k===-1)fail('no path',world([x,z]),key);
     const list=[[x,z]];
     for(let a=-1;k>=0;a=k,k=parent[k])if(a===-1||k===start||a-k!==k-parent[k])list.push(point(k));
     return list.reverse();
   }
   const out=[];
   for(const {name,x,z,y} of data.points){
     if(y||!['入户','阳台','楼梯起步','阅览室','洗衣间','公卫','主卧套卫'].includes(name)&&!/^卧室 [12]$/.test(name))continue;
     out.push({name,hand:Math.sign(x),path:path(x,z)});
   }
   plans.set(key,out);return out;
 }
 function interior(){
   phase='rooms';area=f.name;
   if(!H.stats().floors.includes(f.id))fail('floor not live',P);
   const seen=new Set();
   for(const r of planFor()){
     const k=r.hand,leg=r.path.map(world);
     area=f.floor+'F '+(k<0?'L ':'R ')+r.name;goal=leg.at(-1);
     walk(leg);
     const u=f.floor>1?requireRoom(k):null;
     if(r.name==='入户'){
       seen.add(u.id);
       walk([world([k*3.432,.13])]);
       prompt(u.number+' · 看房资料');
       walk([leg.at(-1)]);
     }
     if(r.name==='阳台'){
       walk([world([k*7.08,5.806])]);prompt('在阳台看风景');
       requireRoom(k);walk([leg.at(-1)]);stats.balconies++;
     }
     if(r.name==='楼梯起步'){
       const upstairs=[world([k*8.95,-3.611,3.25]),world([k*5.674,-3.611,3.25]),
          world([k*5.674,-4.963,3.25]),world([k*3.782,-4.963,3.25])];
       walk(upstairs,true);requireRoom(k,true);prompt('靠窗读书');
       if(abs(P.y-f.y-3.25)>.023)fail('loft height');
       walk([...upstairs.slice(0,-1).reverse(),leg.at(-1)],true);
       if(abs(P.y-f.y)>.023)fail('loft descent');
       stats.lofts++;
     }
     walk([...leg.slice(0,-1).reverse(),f]);stats.stops++;
   }
   if(seen.size!==f.units.length)fail('unit missed',P);
   stats.units+=seen.size;stats.floors++;
 }
 function building(){
   f=b.levels[0];phase='approach';area=b.id;goal=null;
   const street=routes.get(b.id);
   if(!street?.length)fail('missing path');
   const origin=street[0];goal=origin;
   const y=walkSupport10(origin.x,origin.z,origin.y,bodyRadius);
   if(abs(y-origin.y)>.12||!permitted9(origin.x,y,origin.z)||solidAtFoot(origin.x,origin.z,y))fail('unsafe path start');
   place(origin.x,origin.z,0,0,y);
   walk(street.slice(1));H.update();walk([b.arrival]);H.update();
   prompt('本栋看房导览');walk([f]);interior();
   for(const next of b.levels.slice(1)){ride(next);interior()}
   ride(b.levels[0]);phase='exit';area=b.id;
   walk([b.arrival,...street.slice().reverse()]);
   if(hypot(P.x-origin.x,P.z-origin.z,P.y-origin.y)>.128)fail('exit mismatch',origin);
   stats.returned=true;
 }
 try{
   if(Trips.active||state.joined||state.ride)throw Error('Only run in a fresh offline field test');
   clearKeys();introDone();state.time=16;state.joined=false;state.nav='';
   for(const key of ['traffic','road','greenway','liner','coastRide','riverRide','passRoad','guests','plots']){
     const obj=partial9[key],name=key==='plots'?'visitorBlock':'contact';
     if(!obj?.[name])continue;
     saved.push(()=>partial9[key]=obj);partial9[key]=Object.create(obj,{[name]:{value:()=>false}});
     report.paused.push(key+'.'+name);
   }
   const previous=people.splice(0);saved.push(()=>people.splice(0,people.length,...previous));
   for(b of H.buildings()){
     stats={id:b.id,steps:0,rides:0,prompts:0,stops:0,units:0,balconies:0,lofts:0,floors:0,returned:false};
     report.buildings.push(stats);
     try{building()}
     catch(e){
       report.failed.push({id:b.id,floor:f.floor,phase,area,at:xyz(P),local:feet(),target:goal?xyz(goal):null,
          ...(e.reason||{error:String(e.stack||e).slice(0,400)})});
     }finally{
       if(Trips.active?.kind==='lift10')Trips.leave(true);
       if(state.modal)closeSheet();
     }

   }
 }finally{
   for(const undo of saved.reverse())undo();
   if(!Trips.active&&!state.joined&&!state.ride){
     place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y);state.nav=nav;state.peer=peer;H.update();
   }
 }
 const sum={buildings:report.buildings.length,templates:plans.size};
 for(const key of ['steps','rides','prompts','stops','units','balconies','lofts','floors','returned'])
   sum[key]=report.buildings.reduce((s,b)=>s+Number(b[key]),0);
 report.fundsUnchanged=startFunds===funds();
 if(!report.fundsUnchanged)report.failed.push({what:'wallet changed'});
 if(sum.returned!==64||sum.floors!==483||sum.units!==718||sum.balconies!==838||sum.lofts!==128||sum.rides!==483)
   report.failed.push({what:'incomplete route set',counts:sum});
 report.summary={...sum,failures:report.failed.length};
 return report
})()