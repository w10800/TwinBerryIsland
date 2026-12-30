// Fresh offline page. Only fixed scenery, floors, doors and moving lifts
// participate here. Dynamic traffic and avatar avoidance have separate checks.
(async()=>{
 'use strict';
 const {abs,hypot,ceil,sin,cos,PI}=Math;
 const round=v=>Number.isFinite(v)?+v.toFixed(4):null;
 const xyz=p=>p?[p.x,p.y,p.z].map(round):null;
 const report={suite:'public104',sites:[],failed:[],paused:[],units:'world X,Y,Z / local U,V (metres)'};
 const funds=()=>JSON.stringify([Citizen.profile?.cash,Citizen.profile?.bank,Citizen.profile?.terms,Citizen.profile?.ledger]);
 const original={...P},peer=state.peer,nav=state.nav;
 const saved=[],initial=funds();
 let lot,b,site,task,goal,stage='setup';
 const at=(u,v,y=lot.y)=>({...lot.at(u,v),y});
 const uv=p=>lot.uv(p.x,p.z).map(round);
 function fail(reason,p=goal,detail=null){
   const error=new Error(reason);
   error.portal={reason,detail,at:xyz(p),uv:p?uv(p):null};
   if(p&&[p.x,p.z,p.y].every(Number.isFinite)){
     const h=walkSupport10(p.x,p.z,p.y,bodyRadius);
     const wall=solidAtFoot(p.x,p.z,p.y)||solidAtFoot(p.x,p.z,h);
     error.portal.support=round(h);
     error.portal.obstacle=wall?.kind||wall||(h>p.y+stepLimit?'high step':p.y-h>.43?'drop':'none');
     if(wall?.kind)error.portal.collider={x:round(wall.x),z:round(wall.z),bottom:round(wall.bottom),top:round(wall.top),w:round(wall.w*2),d:round(wall.d*2)};
   }
   throw error;
 }
 function record(e){
   report.failed.push({site:lot?.id,task:task?.name,stage,from:xyz(P),target:xyz(goal),
    ...(e.portal||{reason:String(e.stack||e).slice(0,550),obstacle:'exception'})});
 }
 function run(name,fn){
   task={name,steps:0,m:0};site.routes.push(task);goal=null;stage='start';
   try{fn();task.ok=true}
   catch(e){task.ok=false;record(e)}
   finally{
     task.m=round(task.m);
     if(Trips.active?.kind==='lift10')Trips.leave(true);
     if(state.modal)closeSheet();
   }
 }
 function stand(p,tol=.24){
   goal=p;
   if(!p||![p.x,p.z,p.y].every(Number.isFinite))fail('invalid start',p);
   const y=walkSupport10(p.x,p.z,p.y,bodyRadius),q={...p,y};
   if(!Number.isFinite(y)||abs(y-p.y)>tol)fail('unsupported start',p);
   if(!permitted9(q.x,y,q.z)||solidAtFoot(q.x,q.z,y))fail('blocked start',q);
   place(q.x,q.z,p.yaw??-lot.angle,-.05,y);
 }
 // No corrective warps. A blocked step ends this case; independent cases still run.
 function walk(points,stairs=false,tol=.24){
   for(const q of points){
     goal=q;
     if(!q||![q.x,q.z,q.y].every(Number.isFinite))fail('invalid waypoint',q);
     const a={...P},dx=q.x-a.x,dz=q.z-a.z,d=hypot(dx,dz),n=Math.max(1,ceil(d/.084));
     if(d>.001)P.yaw=Math.atan2(dx,-dz);
     for(let j=1;j<=n;j++){
       const x=a.x+dx*j/n,z=a.z+dz*j/n,prev=P.y;
       const p={x,z,y:prev};
       if(!permitted9(x,prev,z))fail('access denied',p);
       riseAndFall(1/90);
       if(!traverseGround(x,z))fail('obstruction',p);
       if(hypot(P.x-x,P.z-z)>.002)fail('short step',p);
       if(!grounded||state.airborne||!Number.isFinite(P.y)||abs(P.y-prev)>.303)fail('unsafe step',p,{actualY:round(P.y)});
       if(!stairs&&abs(P.y-q.y)>tol)fail('off level',{x,z,y:P.y});
       task.steps++;task.m+=d/n;
     }
   }
 }
 function both(points,stairs=false,tol=.24){
   const first=points[0],last=points.at(-1);
   stand(first,tol);
   stage='out';walk(points.slice(1),stairs,tol);
   if(abs(P.y-last.y)>tol)fail('wrong destination level');
   stage='return';walk(points.slice(0,-1).reverse(),stairs,tol);
   if(abs(P.y-first.y)>tol)fail('wrong return level');
 }
 function local(points,y=lot.y){return points.map(([u,v,h])=>at(u,v,h??y))}
 // Offset both arms of each corner, keeping a continuous line through the bend.
 function lane(pts,delta){
   const normals=pts.slice(1).map(([x,z],i)=>{
     const dx=x-pts[i][0],dz=z-pts[i][1],d=hypot(dx,dz);
     return [-dz/d,dx/d];
   });
   return pts.map(([x,z],i)=>{
     const a=normals[i-1]||normals[0],b=normals[i]||normals.at(-1);
     const d=delta/(1+a[0]*b[0]+a[1]*b[1]);
     return {x:x+(a[0]+b[0])*d,z:z+(a[1]+b[1])*d,y:lot.y};
   });
 }
 function access(kind){
   const r=CityLand104.walks.find(r=>r.s.id===lot.id&&r.kind===kind);
   if(!r||r.pts.length<2)fail('missing sidewalk',null,kind);
   return lane(r.pts,0).reverse();
 }
 function exterior(){
   for(const r of CityLand104.walks.filter(r=>r.s.id===lot.id)){
     for(const m of [-.64,0,.64])run('sidewalk '+r.kind+' '+m,()=>both(lane(r.pts,m).reverse()));
     // Start 0.8 m past the new surface on the real sidewalk. Track each
     // side 0.34 m inside its boundary, including each mitred corner.
     const sections=r.sections;
     if(!sections)continue;
     const length=r.pts.slice(1).reduce((sum,[x,z],i)=>sum+hypot(x-r.pts[i][0],z-r.pts[i][1]),0);
     const profile={kind:r.kind,length:round(length),minWidth:Math.min(...sections.map(a=>a.width)),gate:r.pts[0],curb:r.pts.at(-1)};
     (site.walks??=[]).push(profile);
     for(const side of [-1,0,1])run('edge '+r.kind+' '+side,()=>{
       const path=sections.map(a=>{
          const t=(a.width/2-.34)*side;
          return {x:a.x+a.nx*t,z:a.z+a.nz*t,y:lot.y+a.h};
       });
       const last=path.at(-1),a=sections.at(-2),z=sections.at(-1),l=hypot(z.x-a.x,z.z-a.z);
       const street={x:last.x+.8*(z.x-a.x)/l,z:last.z+.8*(z.z-a.z)/l,y:lot.y-.036};
       const streetGrade=walkSupport10(street.x,street.z,street.y,bodyRadius);
       if(abs(streetGrade-street.y)>.052)fail('no street at connection',street);
       if(!(length>0&&profile.minWidth>=4&&length<=100))fail('bad path length or clear span',last,profile);
       both([...path,street].reverse());
     });
   }
   if(lot.kind==='school'){
     run('street to central lift',()=>both([...access('school'),b.point,b.gate,b.entrance,b.floors[0].lift]));
     run('service entrance',()=>both(local(lot.variant?
       [[34.4,30],[34.4,13.9],[25.75,13.9],[25.75,10.15]]:
       [[34.4,30],[34.4,-7.2],[29.9,-7.2]])));
     run('rear walk',()=>both(local([[-31,-26.236],[31,-26.236],[31,-29.986],[-31,-29.986]])));
   }else if(lot.kind==='hospital'){
     run('main lobby',()=>both([...access('walk'),b.entry,...local([[0,18],[0,7],[-4,7],[-4,6.55]])]));
     run('emergency entrance',()=>both([...access('emergency'),...local([[-19,25],[-19,18],[-19,7],[-19,-7],[-22.75,-7],[-22.75,-10.4]])]));
     run('receiving to goods lift',()=>both([...access('supply'),...local([[31,-24],[19,-24],[19,-18],[19,-7],[14.4,-7],[14.4,-6.55]])]));
   }else if(lot.kind==='bank'){
     const z=b.plan.depth/2;
     run('street to banking hall',()=>both([...access('bank'),b.destination,at(0,z),at(0,z-1.14)]));
     for(const u of [-1.721,1.721])run('entrance '+u,()=>both(local([[u,b.plan.arrival[1]],[u,z-1.14]])));
   }else{
     run('entrance to ticket hall',()=>both(local([[0,lot.d/2],[0,22],[0,17],[0,8.25],[0,-6.1],[-6,-6.1]])));
     run('A3 to lobby via gate',()=>both([...b.anchors.slice().reverse(),...local([[19,9.54],[19,8.25],[0,8.25]])]));
     run('A3 to front court',()=>both([...b.anchors.slice(2).reverse(),b.place]));
   }
 }
 // Keep the interaction test read-only. Invoke only a verified lift action
 // and the button for the requested stop. All other controls stay untouched.
 function hospitalEvent(a){
   return a&&acts.find(e=>e.x===a.x&&e.z===a.z&&e.y===a.y&&e.label===a.label);
 }
 function checkEvent(e){
   if(!e||!Interaction10.valid(e))fail('interaction unavailable',e||goal);
   site.triggers++;
 }
 function ride(stops,from,to){
   const a=stops[from],dest=stops[to];
   stage='lift '+a.label+' > '+dest.label;goal=dest.point;
   if(hypot(P.x-a.point.x,P.z-a.point.z,P.y-a.point.y)>.14)fail('not at lift',a.point);
   checkEvent(a.event);
   if(!/梯/.test(a.event.label)||!permitted9(goal.x,goal.y,goal.z))fail('unauthorized lift');
   a.event.fn();
   const buttons=[...document.querySelectorAll('#sheet .outingRows button')];
   const button=buttons.find(c=>c.querySelector('b')?.textContent.trim().split(/\s+/)[0]===dest.label);
   if(!button)fail('stop not offered',goal,buttons.map(c=>c.querySelector('b')?.textContent));
   button.click();
   const session=Trips.active;
   if(session?.kind!=='lift10'||session.from!==from+1||session.to!==to+1)fail('boarding rejected');
   const phases=new Set();
   for(let n=0;n<720&&Trips.active;n++){
     Trips.tick(1/36);
     if(!Trips.active)break;
     phases.add(session.phase);site.liftFrames++;
     if(![P.x,P.y,P.z].every(Number.isFinite)||!permitted9(P.x,P.y,P.z))fail('invalid lift pose',P);
     if((session.phase==='enter'||session.phase==='exit')&&session.door<.999)fail('closed lift door',P);
     if(session.phase==='cruise'&&(session.door>.001||abs(P.y-session.localY)>.01))fail('bad cabin motion',P);
   }
   if(Trips.active||!session.finished||session.returning||
      !['opening','enter','closing','cruise','arriving','exit'].every(v=>phases.has(v)))fail('incomplete ride',goal,[...phases]);
   if(hypot(P.x-goal.x,P.y-goal.y,P.z-goal.z)>.086||solidAtFoot(P.x,P.z,P.y)||
      abs(walkSupport10(P.x,P.z,P.y,bodyRadius)-P.y)>.075)fail('unsafe lift exit',P);
   site.rides++;
 }
 function lifts(stops,entry,rooms,name='passenger'){
   for(let i=1;i<stops.length;i++)run(name+' from pavement to '+stops[i].label+' and back',()=>{
     const route=entry(),inside=rooms(i);
     stand(route[0]);stage='pavement to lift';walk(route.slice(1));
     ride(stops,0,i);
     stage='lift to room';walk(inside,false,.105);
     stage='room to lift';walk([...inside.slice(0,-1).reverse(),stops[i].point],false,.105);
     ride(stops,i,0);
     stage='return to pavement';walk(route.slice(0,-1).reverse());
   });
 }
 function doors(name,points){
   run(name,()=>{both(points,false,.12);site.rooms++});
 }
 function stairs(name,points){
   run(name,()=>{both(points,true,.064);site.stairs++});
 }
 function schools(){
   const hall=lot.variant?-14.35:-14;
   const stops=b.floors.map(f=>({label:f.no+'F',point:f.lift,event:f.lift.event}));
   const route=(r,f)=>{
     const wing=abs(abs(r.a)-PI/2)<.01;
     const aisle=wing?[[19.25*Math.sign(r.x),hall],[19.25*Math.sign(r.x),r.z]]:[[r.x,hall]];
     return [...local([[0,hall],...aisle],f.y),r.door,r.at];
   };
   lifts(stops,()=>[...access('school'),b.point,b.gate,b.entrance,stops[0].point],i=>{
     const f=b.floors[i];return route(f.rooms.find(r=>r.kind==='class')||f.rooms[0],f);
   });
   for(const [i,f] of b.floors.entries()){
     for(const r of f.rooms)doors(r.no+' '+r.name,[f.lift,...route(r,f)]);
     if(i+1<b.floors.length)for(const side of [-1,1]){
       const x=(lot.variant?27.25:29.25)*side;
       stairs('stairs '+f.no+'F '+side,local([[x-1.35,-15.4],[x-1.35,-22.491],
         [x+1.35,-22.491],[x+1.35,-15.4,b.floors[i+1].y]],f.y));
     }
   }
   run('retained trees',()=>{
     if(!b.planting.length)fail('missing planting');
     for(const t of b.planting)if(solidAtFoot(t.x,t.z,b.y)?.kind!=='trunk')
       fail('campus trunk missing',{x:t.x,z:t.z,y:b.y});
     task.trees=b.planting.length;
   });
 }
 function hospitals(){
   const floors=b.floors,levels=b.roof?[...floors,b.roof]:floors;
   const stops=(arr,dir)=>arr.map(f=>({
     label:f.tag||f.number+'F',point:f.lifts.find(l=>l.dir===dir).stop,
     event:hospitalEvent(b.actions.find(a=>a.info.kind==='lift'&&a.info.which===dir&&a.floor===f.number))
   }));
   const passenger=stops(levels,1),service=stops(floors,-1);
   const route=(r,f)=>{
     const v=r.door<0?-7:7;
     const center=v<0?[[0,7],[0,-7]]:[[0,7]];
     return [...local([...center,[r.x,v],[r.x,r.door]],f.y),r.entrance];
   };
   const garden=f=>local([[0,6.55],[0,-4.629],[0,-15.294],[10.46,-15.294]],f.y);
   lifts(passenger,()=>[...access('walk'),b.entry,...local([[0,7],[-4,7]]),passenger[0].point],
     i=>levels[i]===b.roof?garden(b.roof):route(floors[i].rooms[0],floors[i]));
   lifts(service,()=>[...access('supply'),...local([[31,-24],[19,-24],[19,-7],[14.4,-7]]),service[0].point],
     i=>local([[14.4,-7],[0,-7],[0,7],[-4,7],[-4,6.55]],floors[i].y),'goods lift');
   for(const [i,f] of floors.entries()){
     for(const r of f.rooms)doors(r.number+' '+r.title,[passenger[i].point,...route(r,f)]);
     for(const x of [-19.11,0,19.11])run(f.number+'F cross aisle '+x,()=>both(local([[x,-7],[x,7]],f.y),false,.08));
     if(i+1<floors.length)for(const x of f.stairs)
       stairs('stairs '+f.number+'F '+x,local([[x-1.39,5.33],[x-1.39,-1.571],[x+1.39,-1.571],
        [x+1.39,5.33,floors[i+1].y]],f.y));
   }
   site.roof=!!b.roof;
   if(b.roof){
     const f=b.roof,w=lot.variant?12.5:17.564;
     for(const s of [-1,1])run('roof garden '+s,()=>both([f.arrival,...local([[s*w,6.55],[s*w,1.451]],f.y)],false,.077));
   }
 }
 // The bank layouts have different atria, partitions and queue rails. Build
 // a four-neighbour graph on the current storey, never using the outdoors.
 // Every proposed route still has to pass the actual walking test, both ways.
 function bankMap(f){
   const g=.18,U=Math.floor((b.plan.width/2-.29)/g),V=Math.floor((b.plan.depth/2-.29)/g);
   const W=U*2+1,N=W*(2*V+1);
   const key=(u,v)=>Math.round(u/g)+U+(Math.round(v/g)+V)*W;
   const point=k=>at((k%W-U)*g,(Math.floor(k/W)-V)*g,f.y);
   const parent=new Int32Array(N).fill(-2),queue=[];
   const origin=key(...lot.uv(f.landing.x,f.landing.z));
   parent[origin]=-1;queue.push(origin);
   for(let i=0;i<queue.length;i++){
     const k=queue[i];
     for(const n of [k+1,k-1,k+W,k-W]){
       if(parent[n]!==-2||abs(k%W-n%W)>1)continue;
       parent[n]=-3;
       const {x,y,z}=point(n);
       if(solidAtFoot(x,z,y,.288)||abs(walkSupport10(x,z,y,.288)-y)>.054)continue;
       parent[n]=k;queue.push(n);
     }
   }
   return q=>{
     goal=q;
     const k=key(...lot.uv(q.x,q.z));
     let end=-1,near=.365;
     for(let a=-2;a<=2;a++)for(let d=-2;d<=2;d++){
       const n=k+a*W+d;
       if(n<0||n>=N||parent[n]<-1)continue;
       const p=point(n),dist=hypot(q.x-p.x,q.z-p.z);
       if(dist<near){end=n;near=dist}
     }
     if(end<0)fail('unreachable from bank lift',q);
     const path=[q];
     for(let prev=-1,j=end;j>=0;prev=j,j=parent[j]){
       if(j===end||j===origin||prev-j!==j-parent[j])path.push(point(j));
     }
     path.push(f.landing);return path.reverse();
   };
 }
 function banks(){
   const plans=b.floors.map(bankMap);
   const route=(r,i)=>{
     const [x,h,z,a]=r.door;
     const d=t=>b.point(x+t*sin(a),h,z+t*cos(a));
     return [...plans[i](d(.89)),d(0),d(-1.13)];
   };
   const stops=b.stops.map((point,i)=>({point,label:i+1+'F',event:b.actions.find(a=>a.level===i&&a.task==='lift')?.action}));
   const gate=at(0,b.plan.depth/2+.02,b.floors[0].y);
   const approach=()=>[...access('bank'),b.destination,gate,
      ...plans[0](at(0,b.plan.depth/2-1.14,b.floors[0].y)).reverse()];
   run('entrance sensor',()=>{
     const update=()=>BankHalls104.update({position:{x:P.x,y:P.y+1.62,z:P.z},fov:61},1);
     const start=access('bank')[0];stand(start);update();
     const aperture=()=>b.stages.door1.position.x-b.stages['door-1'].position.x;
     const closed=aperture();walk([b.destination,gate]);update();
     if(aperture()<4.8||aperture()<=closed)fail('sliding entrance did not open',gate);
     walk([b.destination,start]);update();
     if(abs(aperture()-closed)>.02)fail('sliding entrance did not close',start);
   });
   lifts(stops,approach,i=>route(b.floors[i].rooms.find(r=>r.door),i).slice(1));
   for(const [i,f] of b.floors.entries()){
     for(const r of f.rooms)if(r.door)run(i+1+'F '+r.title,()=>{
       both(route(r,i),false,.062);site.rooms++;
     });
     for(const a of b.actions.filter(a=>a.level===i))run(i+1+'F '+a.title+' '+a.task,()=>{
       const route=a.task==='guide'&&!i?[b.destination,a]:plans[i](a);
       stand(route[0]);walk(route.slice(1),false,.092);checkEvent(a.action);
       walk(route.slice(0,-1).reverse(),false,.092);
     });
   }
   for(const s of b.plan.stairs){
     const f=b.floors[s.fromFloor-1];
     stairs('stairs '+s.fromFloor+'F',local([[s.upX,s.front+1.1],[s.upX,s.turn],[s.downX,s.turn],
       [s.downX,s.front+1.1,b.floors[s.fromFloor].y]],f.y));
   }
 }
 function terminal(){
   const stops=b.liftStops.map((point,i)=>({point,label:i+1+'F',event:b.actions.find(a=>a.hallKey==='lift'+i)}));
   const H=stops[1].point.y,F=stops[0].point.y;
   const corridor=[[21,5.62],[15,5.62],[15,-5.842],[15,-5.732],[0,-5.732]];
   const incoming=()=>[...b.anchors.slice().reverse(),...local([[19,9.54],[19,8.25],[15.67,8.25],[15.67,3.32]]),stops[0].point];
   lifts(stops,incoming,()=>local([...corridor,[0,-9.701],[6,-9.701]],H));
   const apron=[[15.67,3.32],[15.67,8.25],[0,8.25]],south=[...apron,[0,-6.1]];
   const west=[...corridor,[-14.51,-5.732]];
   const routes=[
     [...apron,[0,17]],apron,[...south,[-6,-6.1]],[[15.67,3.32],[15.67,8.25],[19,8.25]],
     [[15.67,3.32],[15.67,8.25],[19,8.25],[19,9.54],[19,17]],
     [...south,[-16.4,-6.1],[-16.4,-13.2]],[...south,[-16.4,-6.1],[-16.4,-10.45]],
     [...south,[16.4,-6.1],[16.4,-14.12]],corridor,corridor,
     [...west,[-16.4,-5.732],[-16.4,-12.45]],[...west,[-14.51,5.913],[-19,5.913],[-19,11.341]],
     [[21,5.62],[15,5.62],[15,-5.842],[16.4,-5.842],[16.4,-14.85]],[[19,5.482],[19,9.965],[24.94,9.965]]
   ];
   if(b.rooms.length!==routes.length||b.doors.length!==10)fail('unexpected terminal rooms or doors',b.place);
   for(const [i,r] of b.rooms.entries()){
     const p=stops[r.floor-1].point;
     doors(r.name,[p,...local(routes[i],p.y),r]);
   }
   for(const d of b.doors){
     const [x,z,h]=d.local;
     for(const m of [-.38,0,.38])run(d.label+' '+m,()=>both(local([[x+m,z-.89],[x+m,z+.91]],F+h),false,.071));
   }
   stairs('station staircase',local([[0,8.25],[-21.35,8.25],[-21.35,4.55],[-21.35,-1.5],
     [-18.65,-1.5],[-18.65,4.758],[-18.65,5.913,H]],F));
 }
 function interior(){
   Object.assign(site,{rooms:0,stairs:0,rides:0,liftFrames:0,triggers:0});
   const expected={school:lot.variant?2:4,hospital:lot.variant?3:4,bank:lot.variant?2:3,terminal:2};
   site.floors=lot.kind==='terminal'?b.liftStops.length:b.floors.length;
   if(site.floors!==expected[lot.kind])fail('missing floor',null,expected[lot.kind]);
   ({school:schools,hospital:hospitals,bank:banks,terminal})[lot.kind]();
   if(lot.kind!=='bank')run('interaction anchors',()=>{
     for(const a of b.actions){
       const e=lot.kind==='hospital'?hospitalEvent(a):lot.kind==='school'?a.event:a;
       if(lot.kind==='terminal'&&a.hallKey==='platform'){
         goal=b.quay;if(!b.quay.canUse(b.anchors.at(-1)))fail('A3 gate rejected');
       }else{
         stand(a,.126);checkEvent(e);
       }
     }
   });
 }
 function pause(owner,key,method){
   const v=owner[key];
   if(!v||!v[method])return;
   saved.push(()=>owner[key]=v);
   owner[key]=Object.create(v,{[method]:{value:()=>false}});
   report.paused.push(key+'.'+method);
 }
 const models=()=>({school:School104.get(lot.id),hospital:Hospital104.sites.find(a=>a.id===lot.id),
                     bank:BankHalls104.byId.get(lot.id),terminal:BusHall104.halls.get(lot.id)})[lot.kind];
 try{
   if(Trips.active||state.joined||state.ride)throw Error('Use a fresh, disconnected field test page');
   clearKeys();introDone();state.time=16;state.joined=false;state.nav='';
   for(const k of ['traffic','road','greenway','liner','coastRide','riverRide','passRoad','guests'])pause(partial9,k,'contact');
   pause(partial9,'plots','visitorBlock');
   const originalPeople=people.splice(0);
   saved.push(()=>people.splice(0,people.length,...originalPeople));
   if(CityLand104.sites.length!==8)throw Error('Expected eight public sites');
   for(lot of CityLand104.sites){
     site={id:lot.id,title:lot.title,routes:[]};report.sites.push(site);task=null;
     try{
       b=models();if(!b)throw Error('Site not installed');
       exterior();
       stage='interior';goal=null;task=null;interior();
     }catch(e){record(e)}
     site.steps=site.routes.reduce((s,r)=>s+r.steps,0);
     site.failures=report.failed.filter(r=>r.site===lot.id).length;

   }
 }catch(e){record(e)}
 finally{
   for(const restore of saved.reverse())restore();
   if(!Trips.active&&!state.joined&&!state.ride){
     place(original.x,original.z,original.yaw,original.pitch,original.y);state.peer=peer;state.nav=nav;
   }
 }
 report.fundsUnchanged=initial===funds();
 if(!report.fundsUnchanged)report.failed.push({reason:'wallet, bank, deposit or ledger changed'});
 report.summary={sites:report.sites.length,routes:report.sites.reduce((s,b)=>s+b.routes.length,0),
   steps:report.sites.reduce((s,b)=>s+b.steps,0),failures:report.failed.length};
 for(const key of ['floors','rooms','stairs','rides','triggers','liftFrames'])
   report.summary[key]=report.sites.reduce((sum,x)=>sum+(x[key]||0),0);
 return report
})()