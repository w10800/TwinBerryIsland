(()=>{
 // Disposable solo page in the original game closure, with auto frames off.
 if(Trips.active||state.travel||state.joined||state.ride||state.boat||state.airborne||state.modal||dialogueNPC)throw Error('请在静止的单机测试页复验工坊');
 const report={failed:[],sites:[],walks:0,steps:0,played:0,replays:0,pads:0,rest:0};
 const old={...P},before={...state},enabled=sound.enabled;
 const v0=cam.position.clone(),r0=cam.quaternion.clone(),fov=cam.fov;
 const lots=Array.from(MeadowParks10.byId.values()).filter(p=>p.lot.group==='Workshop');
 if(lots.length!==5)report.failed.push(['站点数',lots.length]);
 sound.enabled=false;state.started=true;state.third=false;state.nav='';clearKeys();
 try{
 for(const v of lots){
  const {lot,id,info}=v,{at,index:i}=lot;
  const row={id,title:info.title,done:false};report.sites.push(row);
  let stage='entry';
  const check=(x,...msg)=>{if(!x)throw Error(JSON.stringify([stage,...msg,[P.x,P.y,P.z]]))};
  function walk(x,z){
   const p=at(x,0,z),dist=()=>Math.hypot(P.x-p.x,P.z-p.z),n=Math.ceil(dist()*25+90);
   keys.add('KeyW');
   for(let j=0;j<n&&dist()>.058;j++){
    P.yaw=Math.atan2(p.x-P.x,P.z-p.z);seek(1/120);state.time+=1/120;report.steps++;
    check(!solidAtFoot(P.x,P.z,P.y),'stuck')
   }
   clearKeys();stopMotion();report.walks++;
   check(dist()<.138&&Math.abs(P.y-p.y)<.087&&!state.airborne,'walk',x,z)
  }
  function use(a){
   discover();check(state.nearest?.label===a.label,'nearest',a.label,String(state.nearest?.label));
   keyDown({code:'KeyE',preventDefault(){},target:document.body});keys.delete('KeyE');
   check(Trips.active,'activate');tick(1)
  }
  function tick(n){
   for(let j=0;j<n;j++){
    Trips.tick(.021);state.time+=.021;
    if(v.updates)for(let fn of v.updates)fn(state.time,.021)
   }
   Trips.lens(state.time,.021);check(cam.position.toArray().every(Number.isFinite)&&cam.quaternion.toArray().every(Number.isFinite),'camera')
  }
  function tap(code,pad=false){
   const s=Trips.active,b=s.buttons.find(b=>b[0]===code);check(b,'control',code);
   if(pad){b.element.onclick();report.pads++}else Trips.press(code);
   if(Trips.active)tick(1)
  }
  function play(pad){
   const s=Trips.active,k=code=>tap(code,pad),space=()=>k('Space');
   check(s.kind==='meadowWorkshop'&&!s.done,'initial');
   const [width,centre,depth]=[[.276,1.29,-1.417],[1.387,1.526,-1.574],[1.472,2.228,-1.421],[3.265,4.348,-3.705],[1.14,1.033,-1.639]][i];
   const sides=[-1,1].map(v=>at(v*width,centre,depth).project(cam));
   row.frameX=Math.max(...sides.map(p=>Math.abs(p.x)));
   check(row.frameX<1.001,'horizontal crop',row.frameX);
   check(!solidAtFoot(cam.position.x,cam.position.z,cam.position.y,.022,.031),'inside geometry');
   if(i===0){k('KeyA');space();k('KeyD');space();k('KeyD');space()}
   if(i===1){for(let j=0;j<6;j++){k(j%2?'KeyD':'KeyA');space();tick(26)}}
   if(i===2){for(let j=0;j<1100&&!s.done;j++){if(j%5===0)space();tick(1)}}
   if(i===3){
    space();check(!s.done,'early finish');
    for(let n of [2,-2,3]){for(let j=0;j<Math.abs(n);j++)k(n>0?'KeyD':'KeyA');space()}
   }
   if(i===4){
    space();check(!s.done,'early finish');
    for(let n of [2,-1,-2]){k('KeyQ');for(let j=0;j<Math.abs(n);j++)k(n>0?'KeyD':'KeyA');space();tick(45)}
   }
   check(s.done,'complete');tick(5);row.result=$('sessionData').textContent;
   report.played++
  }
  try{
   const p=at(0,0,lot.d/2);place(p.x,p.z,-lot.a,-.09,p.y);
   const activity=info.actions[1],seat=info.actions[0];
   check(!blocked(P.x,P.z,P.y),'entry');
   stage='work';walk(0,lot.d/2-3.16);walk(activity.x,activity.z);
   use(activity);play(false);tap('KeyR',true);play(true);report.replays++;
   tap('KeyE',true);check(!Trips.active&&!blocked(P.x,P.z,P.y),'exit');
   stage='seat';walk(seat.x,activity.z);walk(seat.x,seat.z);
   use(seat);check(Trips.active.kind==='rest9','seat');tap('KeyQ',true);tap('KeyE');
   check(!Trips.active&&!blocked(P.x,P.z,P.y),'stand');report.rest++;
   stage='return';walk(seat.x,activity.z);walk(0,activity.z);walk(0,lot.d/2);row.done=true
  }catch(e){report.failed.push([id,e.message]);if(Trips.active)Trips.leave(true);clearKeys()}
 }
 }finally{
  clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,before);sound.enabled=enabled;
  cam.position.copy(v0);cam.quaternion.copy(r0);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return report
})()
