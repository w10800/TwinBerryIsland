// On an idle, offline test scene with RAF paused: window.runTest(source).
// The host has already registered the local Ride actions. No purchases or photos.
(()=>{
 if(Trips.active||state.ride||state.modal||state.boat||state.joined||state.travel||state.airborne||dialogueNPC)
  throw Error('请在静止的单机测试场景中复验');
 const report={failed:[],lots:[],segments:0,activated:0,completed:0};
 const fail=(tag,detail)=>report.failed.push([tag,detail]);
 const saved={p:{...P},state:{...state},sound:sound.enabled,keys:[...keys],stick:{...stick},
   motion:[stepPrep10,waterJump10,accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip,forcedView,highSpeed]};
 const step=n=>{for(let k=0;k<n;k++)Trips.tick(.04)};
 const hitKey=(key,frames=1)=>{Trips.press(key);step(frames)};
 const test=(label)=>{
  const text=()=>$('sessionData').textContent+' '+$('sessionHint').textContent;
  const assert=(key)=>{if(!text().includes(key))fail(label,[key,text()])};
  step(3);
  if(label.includes('上车')){
   for(let j=0;j<114;j++)hitKey(j%2?'KeyD':'KeyA',6);
   assert('两圈完成');hitKey('KeyQ');hitKey('KeyR');assert('第一圈')
  }else if(label.includes('调一瓶')){
   for(let n of [33,37,31]){hitKey('Space',n);if(n!==31)hitKey('Space')}
   assert('配比得分');hitKey('KeyR');assert('柑橘')
  }else if(label.includes('平衡装车')){
   for(let key of ['KeyA','KeyD','KeyA','KeyD'])hitKey(key,17);
   assert('正好平衡');hitKey('KeyQ');assert('炊具包');hitKey('KeyR');assert('赤色帐包')
  }else if(label.includes('调整辐条')){
   for(let k of ['KeyA','KeyA','KeyQ','KeyD','KeyD','KeyQ','KeyA'])hitKey(k);
   hitKey('Space',68);assert('已校正');hitKey('Space');assert('外凸')
  }else if(label.includes('手压旅行卡')){
   for(let j=0;j<3;j++)hitKey('Space',31);
   assert('套印完成');hitKey('KeyQ');hitKey('KeyF');hitKey('KeyR');assert('山路')
  }else{hitKey('KeyQ',13);return}
  report.completed++
 };
 try{
  state.nav='';state.peer=null;sound.enabled=false;
  for(const code of ['G03','G05','G09','G11','G17']){
   const id='meadow'+code,place10=MeadowParks10.byId.get(id);
   if(!place10){fail(id,'站点未注册');continue}
   const {lot,at,info}=place10,record={id,actions:[],width:0};
   report.lots.push(record);
   const A=lot.d*.5;
   const local=()=>[lot.c*(P.x-lot.x)-lot.s*(P.z-lot.z),P.y-lot.y,lot.s*(P.x-lot.x)+lot.c*(P.z-lot.z)].map(n=>+n.toFixed(3));
   function start(){
    clearKeys();const p=at(0,0,A);place(p.x,p.z,-lot.a,0,p.y);
    if(solidAtFoot(p.x,p.z,p.y))fail(id,'入口被挡')
   }
   function walk(u,v){
    const q=at(u,0,v),left=()=>Math.hypot(q.x-P.x,q.z-P.z),limit=60+Math.ceil(15*left());
    const origin=local();
    keys.add('KeyW');
    for(let j=0;left()>.399&&j<limit;j++){
     P.yaw=Math.atan2(q.x-P.x,P.z-q.z);seek(1/60)
    }
    clearKeys();for(let j=0;j<26;j++)seek(1/60);
    report.segments++;
    if(left()>.475||Math.abs(q.y-P.y)>.13||state.airborne||solidAtFoot(P.x,P.z,P.y)){
     fail(id+' 步行',{origin,goal:[u,v],end:local()});return false
    }
    return true
   }
   for(const s of [-1.6,0,1.6])for(let n=0;n<13;n++){
    const p=at(s,0,A-.25*n);
    if(solidAtFoot(p.x,p.z,p.y,.267,1.83,false))fail(id+' 入口带',[s,n]);else record.width++
   }
   start();walk(0,A-3);
   if(info.actions.length<2)fail(id,'动作缺失');
   for(const a of info.actions){
    start();
    const t=lot.index===4?3.146:lot.index===0?7.713:6.352;
    if(!walk(0,t))continue;
    if(Math.abs(a.x)>.05&&!walk(a.x,t))continue;
    if(!walk(a.x,a.z))continue;
    discover();const chosen=state.nearest;
    if(!chosen||chosen.label!==a.label){fail(id+' E选择',[a.label,chosen?.label,local()]);continue}
    record.actions.push({label:a.label,at:local()});
    try{
     interact();if(!Trips.active){fail(id+' 未启动',a.label);continue}
     report.activated++;test(a.label);Trips.press('KeyE');
     if(Trips.active||solidAtFoot(P.x,P.z,P.y)||state.travel)fail(id+' 退出',a.label)
    }catch(e){fail(id+' 活动',String(e.stack||e))}
    finally{if(Trips.active)Trips.leave(true)}
   }
  }
 }finally{
  if(Trips.active)Trips.leave(true);
  clearKeys();Object.assign(P,saved.p);Object.assign(state,saved.state);Object.assign(stick,saved.stick);sound.enabled=saved.sound;
  for(let k of saved.keys)keys.add(k);
  [stepPrep10,waterJump10,accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip,forcedView,highSpeed]=saved.motion
 }
 if(report.activated!==11||report.completed!==5)fail('活动计数',[report.activated,report.completed]);
 return report
})()
