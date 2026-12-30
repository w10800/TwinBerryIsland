// node verify.cjs .. Isolated banking lots, deterministic tests.
const vm=require('vm'),path=require('path'),{source,code}=require('./fixture.cjs');
const errors=[];
function audit(){
 const round=x=>Math.round(x*1000)/1000,stat={doors:0,rooms:0,stops:0,touches:0,walk:0,stairs:0,rides:0,feet:0,services:[]};
 const player=p=>{Object.assign(P,p);stopMotion()};
 const fail=(...args)=>errors.push(args);
 const valid=p=>Math.abs(surfaceAt(p.x,p.z,p.y)-p.y)<.083&&!solidAtFoot(p.x,p.z,p.y);
 function walk(b,points,ref,goal,title){
   player({...b.point(points[0][0],ref,points[0][1])});
   for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[u,v]=points[j],n=Math.max(1,Math.ceil(hypot(u-x,v-z)/.137));
      for(let k=1;k<=n;k++){
         const lx=x+(u-x)*k/n,lz=z+(v-z)*k/n;
         const p=b.point(lx,0,lz);
         if(!traverseGround(p.x,p.z)){
            const r=solidAtFoot(p.x,p.z,P.y);
            fail(b.id,title,'blocked at',round(lx),round(lz),round(P.y-b.y-.06),r?.kind);return false
         }
         riseAndFall(1/60);
         if(!grounded){fail(b.id,title,'airborne',round(lx),round(lz),P.y);return false}
         stat.walk++
      }
   }
   if(abs(P.y-b.y-.06-goal)>.082){fail(b.id,title,'foot height',P.y,goal);return false}
   return true
 }
 function both(b,p,h,next,desc){
    if(walk(b,p,h,next,desc)&&walk(b,p.slice().reverse(),next,h,desc+' return'))return true
 }
 function paths(b,n,start){
   const grid=.18,h=b.plan.floors[n].y,W=Math.floor((b.plan.width/2-.28)/grid),D=Math.floor((b.plan.depth/2-.28)/grid);
   const w=W*2+1,N=w*(D*2+1),seen=new Int32Array(N).fill(-2),queue=[];
   const key=(x,z)=>(Math.round(z/grid)+D)*w+(Math.round(x/grid)+W);
   const coord=i=>[(i%w-W)*grid,(Math.floor(i/w)-D)*grid];
   const source=key(...start);seen[source]=-1;queue.push(source);
   for(let i=0;i<queue.length;i++){
      const at=queue[i];
      for(const k of [at-1,at+1,at-w,at+w]){
         if(seen[k]!==-2||abs(k%w-at%w)>1)continue;
         const [x,z]=coord(k),p=b.point(x,h,z);
         if(!valid(p)||abs(supportAt(p.x,p.z,p.y)-p.y)>.064){seen[k]=-3;continue}
         seen[k]=at;queue.push(k)
      }
   }
   return (x,z,title)=>{
      let end=-1,d=.37;
      const target=b.point(x,h,z);
      if(!valid(target)){const r=solidAtFoot(target.x,target.z,target.y);fail(b.id,n+1,title,'bad anchor',x,z,r?.kind);return false}
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
         const k=key(x,z)+i*w+j;
         if(!Number.isFinite(seen[k])||seen[k]<-1)continue;
         const [u,v]=coord(k),dist=hypot(u-x,v-z);
         if(dist<d){d=dist;end=k}
      }
      if(end<0){fail(b.id,n+1,title,'unreachable',x,z);return false}
      const route=[[x,z]];
      for(let i=end;i>=0;i=seen[i]){
         if(i===end)route.push(coord(i)); if(i!==source&&(seen[i]===source||i-seen[i]!==seen[i]-seen[seen[i]]))route.push(coord(seen[i]))
      }
      return both(b,route,h,h,title)
   }
 }
 for(const b of list){
    const gate=b.plan.depth/2;
    for(const x of [-1.721,0,1.721]){
       const way=[[x,b.plan.arrival[1]],[x,gate-1.14]];
       if(both(b,way,0,0,'door '+x))stat.doors++
    }
    state.peer=b.point(-.51,0,gate);
    if(both(b,[[.51,gate+1.96],[.51,gate-1.17]],0,0,'companion entrance'))stat.doors++;
    state.peer=null;
    for(const s of b.plan.stairs){
       const h=(s.fromFloor-1)*4.8;
       for(const offset of [0,-.405,.405]){
          const stair=[[s.upX+offset,s.front+1.1],[s.upX+offset,s.turn],[s.downX+offset,s.turn],[s.downX+offset,s.front+1.1]];
          if(both(b,stair,h,h+4.8,'stairs '+s.fromFloor+' '+offset))stat.stairs++
       }
    }
    for(const [n,floor] of b.plan.floors.entries()){
       const h=floor.y,[x,,z]=b.plan.landings[n],test=paths(b,n,n?[x,z]:[0,gate-.823]);
       if(test(x,z,'lift'))stat.stops++;
       for(const s of b.plan.stairs){
          if(s.fromFloor===n+1)test(s.upX,s.front+1.1,'up flight');
          if(s.fromFloor===n)test(s.downX,s.front+1.1,'down flight')
       }
       for(const r of floor.rooms){
          if(!r.door)continue;
          const [u,,v,a]=r.door;
          if(test(u-1.13*sin(a),v-1.13*cos(a),r.title+' entry'))stat.rooms++;
          if(both(b,[[u+.89*sin(a),v+.89*cos(a)],[u-.936*sin(a),v-.936*cos(a)]],h,h,r.title+' through'))stat.doors++
       }
       for(const a of b.actions.filter(a=>a.level===n)){
          if(a.task!=='guide'||a.level!==0){if(test(a.u,a.v,a.title))stat.touches++}
          else stat.touches++;
          player(a);
          if(!Interaction10.valid(a.action))fail(b.id,'interaction not valid',a.title,a.u,a.v);
          if(a.task==='service')a.action.fn();
          if(a.task==='lift')for(let j=0;j<b.stops.length;j++){
            if(j===n)continue;
            for(const occupied of [false,true]){
               player(a);state.peer=occupied?b.stops[j]:null;a.action.fn();
               Trips.options[j][2]();const trip=Trips.active;
               if(!trip){fail(b.id,'cannot call Lift10',n,j,log.at(-1));continue}
               let frames=0;
               while(Trips.active&&frames++<1100){
                  trip.t+=1/48;trip.tick(1/48,{h:0,v:0});
                  if(Trips.active&&trip.phase==='cruise'){
                     if(abs(P.y-trip.localY)>.01)fail('cabin feet',b.id,P.y,trip.localY);
                     stat.feet++
                  }
               }
               if(Trips.active||abs(P.y-b.stops[j].y)>.015||solidAtFoot(P.x,P.z,P.y))fail(b.id,'bad stop',n,j,occupied,P.y,log.at(-1));
               else stat.rides++;
               state.peer=null
            }
          }
       }
    }
    for(const a of b.actions.filter(a=>a.task==='counter')){
       const ticket=b.actions.find(o=>o.task==='ticket'),form=b.actions.find(o=>o.task==='form');
       player(form);form.action.fn();Trips.options.find(o=>o[0]===({deposit:'存入岛币',withdraw:'取出岛币',transfer:'转给同伴',statement:'查询账单'})[a.key])[2]();
       player(ticket);ticket.action.fn();Trips.options[0][2]();
       if(!b.ticket||b.ticket.called||b.ticket.service!==a.key)fail(b.id,'ticket',a.title);
       const old=funds.length;player(a);a.action.fn();
       if(funds.length!==old)fail('queue bypass');
       Trips.handlers[0](5.7,5.7);a.action.fn();
       if(b.ticket||funds.length!==old+1||funds.at(-1).service!==a.key||funds.at(-1).id!==b.id)fail(b.id,'cashier',a.key)
    }
    const services=[...new Set(funds.filter(o=>o.id===b.id).map(o=>o.service))].sort();
    if(services.length!==6)fail('missing keys',b.id,services);stat.services.push([b.id,services]);
 }
 console.log(JSON.stringify({stat,errors},null,2))
}
vm.runInNewContext(code+'\n;('+audit.toString()+')();',{THREE:require(path.join(source,'three.min.js')),atob,console,errors,window:{removeEventListener:()=>{},addEventListener:()=>{}}});
if(errors.length)process.exitCode=1;
