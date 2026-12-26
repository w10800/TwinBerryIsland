(()=>{
 const prior={seat:state.seat,time:state.time,started:state.started,env:state.joined,peer:state.peer,p:{...P},aud:sound.enabled,nav:state.nav};
 try{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();state.ride=null;
   state.seat=0;state.joined=false;state.peer=null;state.started=true;sound.enabled=false;
   const approach=JSON.parse((()=>{
 const M=Cable10,failed=[],check=[],F=n=>+n.toFixed(3);
 let cases=0;
 const report=()=>[P.x,P.y,P.z].map(F);
 function walk(path,dt,id,run){
   const [x,y,z]=path[0];
   place(x,z,0,0,y);clearKeys();
   for(let i=1;i<path.length;i++){
     const [u,h,v]=path[i],gap=hypot(P.x-u,P.z-v);
     let dy=0;
     P.yaw=bearing(u,v);
     keys.add('KeyW');if(run)keys.add('ShiftLeft');
     for(let j=0;j<Math.ceil((gap/7+.687)/dt);j++){
       const old=P.y;seek(dt);dy=max(dy,abs(old-P.y));
       if(hypot(P.x-u,P.z-v)<max(.051,dt*(run?7.982:4.293)))break
     }
     clearKeys();stopMotion();
     const d=hypot(P.x-u,P.z-v),c=blocked(P.x,P.z,P.y);
     if(d>.24||abs(P.y-h)>.267||c||dy>.428){
       const X=P.x+.181*sin(P.yaw),Z=P.z-.181*cos(P.yaw),ground=supportAt(X,Z,P.y);
       let q=solidAtFoot(X,Z,ground)||solidAtFoot(P.x,P.z,P.y);
       failed.push({id,i,dt,run,feet:report(),destination:[u,h,v].map(F),next:[X,ground,Z].map(F),gap:F(d),rise:F(dy),hit:q&&[q.kind,q.x,q.z,q.top,q.bottom]});
       break
     }
     cases++
   }
 }
 const walkA=[[-148,78,-68.61],[-144.595,78,-68.724],[-144.595,78,-71.784],...M.access[0]],
 walkB=[[-132.46,82,-68.219],[-134.713,82,-68.531],[-134.713,82,-71.785],[-144.595,78,-71.785],...M.access[0]],
 walkC=[[-670,540,-710],[-672.734,540,-706.427],...M.access[1]],
 walkD=[[-661.63,540,-695],[-669.278,539.71,-695],[-669.278,540,-701.764],...M.access[1]];
 for(let [name,path] of [['station',walkA],['observatory',walkB],['summit',walkC],['train',walkD]]){
   for(let k of [0,1])for(let dt of [1/100,1/60])for(let fast of [false,true]){
     walk(k?path.slice().reverse():path,dt,name+k,fast)
   }
 }
 for(let seat of [0,1])for(let id of ['skyCable','skyCrest']){
    state.seat=seat;
    if(!warpTo(id,{silent:true})){failed.push(['warp',seat,id]);continue}
    for(let j=0;j<12;j++)seek(1/60);discover();
    let label=state.nearest?.label;
    check.push([seat,id,report(),label]);
    if(typeof label!=='string'||!label.includes('连山索道')||blocked(P.x,P.z,P.y))failed.push(check.at(-1));
    else cases++
 }
 state.seat=0;return JSON.stringify({cases,failed,check});
})());
   const travel=JSON.parse((()=>{
 const M=Cable10,saved={clock:Trips.clock,seat:state.seat,joined:state.joined,peer:state.peer,time:state.time,origin:{...P},shot:Trips.snapshot};
 let failed=[],cases=0,now=5517,snapshots=[],notes=[],lower=9999,cliff=9999;
 const fault=(ok,tag,detail=null)=>{cases++;if(!ok&&failed.length<14)failed.push({tag,detail})};
 const fmt=n=>+n.toFixed(3),short=p=>[p.x,p.y,p.z].map(fmt);
 const valid=()=>[P.x,P.y,P.z,P.yaw,P.pitch].every(Number.isFinite);
 const step=(n,t,full=false)=>{
   for(let i=0;i<n;i++){
     if(!Trips.active)break;
     state.time+=t;now+=t;
     Trips.tick(t);
     if(Trips.active&&i%9===0)Trips.lens(state.time,t);
     if(full&&i%4===0)Trips.cast(state.time,t);
     fault(valid(),'position',short(P))
   }
 };
 try{
  if(Trips.active)Trips.leave(true);
  state.started=true;state.joined=false;state.peer=null;clearKeys();
  Trips.clock=()=>now;Trips.snapshot=(label)=>snapshots.push(label);
  for(let k of [-1,1])for(let j=0;j<1200;j++){
    let d=M.D*j/1199;
    const s=M.level(d);
    for(let z of [-2.288,0,2.288])for(let w of [-1.533,1.533]){
      const [x,y,t]=M.across(d+z,k*M.lane+w,s);
      const a=max(groundY(x,t),Ridge.height(x,t),Massif.height(x,t),Cladding.top(x,t));
      cliff=min(cliff,y-.324-a);
      if(x>=-425&&x<=-220)lower=min(lower,y-.324);
      fault(!(x>=-425&&x<=-220&&t>=-150&&t<=-40),'岚湾里范围',[x,y,t]);
      fault(y-a>.331,'舱底地形净空',[k,j,x,y,t,a]);
      const block=solidAtFoot(x,t,y-.297,.114,3.411,false);
      fault(!block,'舱体与其他设施间距',block&&[k,j,...[x,y,t].map(fmt),block.kind,block.x,block.z,block.top])
    }
  }
  fault(lower>150,'山脊段高度',lower);
  for(let i=0;i<2;i++)for(let seat=0;seat<2;seat++){
    const src=M.stops[i],dst=M.stops[1-i];
    state.seat=seat;warpTo(src.id,{silent:true});discover();
    const f=state.nearest;
    fault(typeof f?.label==='string'&&f.label.includes('连山索道'),'入口交互',f?.label);
    f?.fn();let s=Trips.active;
    fault(s?.kind==='skyCable'&&s.from===i&&s.to===1-i,'起站',i);
    if(!s)continue;
    const initial=Trips.net();
    fault(initial.id>0&&initial.u===0,'净荷',initial);
    step(35,.05);fault(M.gates.filter(g=>g.open>.886).length===1,'只开一扇站台门');
    step(66,.05);fault(M.gates.every(g=>g.open<.01),'行进锁门');
    const mark=short(P);Trips.press('KeyC');step(22,.052);
    fault(s.mode===1,'外景模式');Trips.press('Space');step(12,.049);
    fault(s.mode===2,'选景模式');Trips.press('KeyF');Trips.press('KeyC');
    fault(s.mode===0,'返回');
    step(Math.ceil(M.total/.069),.069);
    fault(!Trips.active&&M.gates.every(g=>g.open===0),'到站关门',dst.id);
    fault(!blocked(P.x,P.z,P.y)&&abs(P.y-dst.y)<.031&&hypot(P.x-dst.arrival.x,P.z-dst.arrival.z)<2.898,'出站',short(P));
    notes.push([seat,src.id,s.slot,mark,short(P)]);
    fault(Trips.play(dst.id),'立即体验',dst.id);step(32,.05);Trips.press('KeyE');
    fault(!Trips.active&&abs(P.y-src.y)<.043&&!blocked(P.x,P.z,P.y),'快速到站',short(P));
    fault(Trips.play(src.id),'再次进站');step(39,.043);Trips.leave(true);
    fault(!Trips.active&&M.gates.every(g=>g.open===0)&&abs(P.y-src.y)<.052,'取消乘车')
  }
  fault(snapshots.length===4,'四次拍照',snapshots);
  state.seat=0;Trips.play('skyCable');step(295,.062);
  let peer={...Trips.net()},leader={...P},first=Trips.active;
  Trips.leave(true);state.peer={...leader,mode:'云瀑连山索道',trip:peer};state.joined=true;state.seat=1;
  fault(Trips.canJoin()&&Trips.join(),'同伴上车');
  const current=Trips.active;
  fault(!!current&&current.slot===peer.slot&&abs(current.distance-first.distance)<.005,'舱位同步',Trips.net());
  fault(hypot(P.x-leader.x,P.z-leader.z)>1.911,'分席');
  state.peer.trip.done=1;step(1,.05);
  fault(!Trips.active&&abs(P.y-540)<.012,'同伴直达')
 }finally{
  if(Trips.active)Trips.leave(true);state.joined=saved.joined;state.peer=saved.peer;state.seat=saved.seat;state.time=saved.time;
  Trips.clock=saved.clock;Trips.snapshot=saved.shot;const p=saved.origin;place(p.x,p.z,p.yaw,p.pitch,p.y);clearKeys()
 }
 return JSON.stringify({cases,failed,lower:fmt(lower),cliff:fmt(cliff),notes})
})());
   return JSON.stringify({cases:approach.cases+travel.cases,failed:[...approach.failed,...travel.failed],elevation:travel.lower,clearance:travel.cliff,stops:approach.check,travel:travel.notes})
 }finally{
   if(Trips.active)Trips.leave(true);
   state.seat=prior.seat;state.time=prior.time;state.joined=prior.env;state.peer=prior.peer;state.started=prior.started;sound.enabled=prior.aud;
   const p=prior.p;clearKeys();place(p.x,p.z,p.yaw,p.pitch,p.y);state.nav=prior.nav
 }
})()
