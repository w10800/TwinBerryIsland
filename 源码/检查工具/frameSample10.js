// Profiling only. The game build does not include these globals.
let sample10={},active10=null,profileOwner103=null;
const nearCameras103={
 'foyer':[-46.3,-62.98,0.1871,0.1047,2],
 'galleryN':[-33,-82.28,-2.2363,0.053,8.8],
 'ridge5E':[-32.6,-69.73,0.2212,-0.0128,23.7],
 'atWest':[-58.854,-77.216,-0.9177,-0.0177,23.7],
 'arcade-mastHall':[-325.92,-102.03,-0.0497,0.0442,1.84],
 'arcade-siltTen':[-387.268,-118.409,-0.3417,-0.0255,43.64],
 'east-E2Hall':[230.2504,3.8929,1.5644,-0.0325,2.02],
 'east-E3Gallery':[229.2387,89.3552,-0.8294,0.0002,10.34],
 'tideMall-foyer':[75.47,-293.09,-0.0225,0.0733,1.9],
 'tideMall-camera':[100.138,-307.442,1.4775,-0.0078,1.9],
 'laguna-entry':[-68.42,109.53,2.9527,0.0373,2],
 'lagoon-twinDesk':[-99.18,-202.91,0,-0.1867,6.24],
 'dining-Pgate':[-0.718,-28.781,-0.1783,0.01,2],
 'waterclub-juicePrep':[91.607,-29.251,-2.9631,-0.2728,2],
 'study-leafHall':[-70.3897,-33.8258,-0.5736,0.188,2.2],
 'market-nightStreet':[920.82,-502,1.5708,-0.006,1.714],
 'riverstores-skyorder':[1263.47,-273.7,1.5708,-0.021,17.79],
 'bridges-moon':[1145,-451,-2.6162,-0.0222,7.95]
};
function frameStart10(ts){
  sample10={age:0,dt:0,shadow:0,mirror:0,tick:0,hud:0,motion:0};
  if(!active10)return;
  const a=active10;
  if(!a.start)a.start=a.last=ts;
  const elapsed=(ts-a.start)/1000;
  ren.info.reset();
  sample10.dt=ts-a.last;sample10.age=elapsed;a.last=ts;
  if(a.k==='marina'||a.k==='quay')P.yaw=elapsed*.54+.441;
  if(a.k==='turn'||a.k==='business'||a.k==='podium'||a.k==='inn'||a.k==='courtyard')P.yaw=elapsed*.57;
  if(a.k==='riverside')P.yaw=PI*.74+.73*cos(elapsed*.41);
  if(['vale','wild','forest','reef','sail','grove'].includes(a.k)||a.k==='terraces'||a.k==='pearlHouse'||a.k==='pearlPier')P.yaw=a.yaw+.484*elapsed;
  if(a.k==='galleria'||a.k==='galleryCourt')P.yaw=a.yaw+.48*elapsed;
  if(a.k==='bridge')P.yaw=1.475+.28*sin(elapsed*.447);
  if(nearCameras103[a.k])P.yaw=a.yaw+.379*Math.sin(elapsed*.716);
  if(a.k==='jet'){
    P.yaw=2.064+.45*cos(elapsed*.365);P.pitch=-.598+.116*sin(elapsed*.62)
  }
  if(a.k==='flyover'){
    const reverse=elapsed>44;
    P.yaw=(reverse?-1:1)*PI/2;
    // The twin sails now cross the old 171 m test line. Climb with
    // actual controls, stay over the roofs and descend on the return.
    if(P.x>4700&&P.y<251)keys.add('Space');else keys.delete('Space');
    if(reverse&&P.x<4620&&P.y>182)keys.add('KeyQ');else keys.delete('KeyQ');
    if(elapsed>87)keys.delete('KeyW');
    P.pitch=-.398-.174*sin(elapsed*.39)
  }
  if(a.k==='market')P.yaw=PI/2+.156*sin(elapsed*1.2);
  if(a.k==='coast'){
    P.yaw=elapsed*.684+1.412;
  }
}
function record10(ts,cost){
 if(!active10)return;
 const a=active10,s=sample10;
 s.calls=ren.info.render.calls;s.triM=ren.info.render.triangles/1e6;
 s.cpu=cost;s.gl=cost-s.hud-s.clock-s.tick-s.motion-s.details;
 s.q=optics.quality();s.pix=resFactor;s.x=Math.round(P.x);s.z=Math.round(P.z);s.y=Math.round(P.y);
 a.rows.push(s);
 if(s.age>=a.t){active10=null;clearKeys();a.resolve(a.rows)}
}
window.profile10=(k,mode,t)=>new Promise(resolve=>{
 if(state.modal)closeSheet();
 if(Trips.active)Trips.leave(true);
 clearKeys();introDone();state.started=true;state.third=false;state.peer=null;sound.enabled=false;
 fxPreference=mode;resFactor=1;measured=frameBudget=0;resize();
 IslandClock.send({minutes:['market','pearlPier','riverside','pearlCruise'].includes(k)?1218:841,rate:1},false,true);
 if(profileOwner103){
    Object.defineProperty(Citizen,'profile',profileOwner103);profileOwner103=null
 }
 if(nearCameras103[k]){
    if(k==='ridge5E'||k==='atWest'){
       const current=Citizen.profile;
       profileOwner103=Object.getOwnPropertyDescriptor(Citizen,'profile');
       Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...current,hotel:{id:'crescent',room:'3',until:Citizen.now()+180}})})
    }
    if(k==='market-nightStreet')IslandClock.send({minutes:1323,rate:0},false,true);
    place(...nearCameras103[k]);
 }else if(k==='flyover'){
    place(1420,-1010,PI/2,-.39,171);
    toggleWing();state.climbing=false;flight.alt=P.y;
    keys.add('KeyW');keys.add('ShiftLeft')
 }else if(k==='jet'||k==='coast'){
    place(k==='jet'?-822:-405,k==='jet'?-821:244,2.168,-.526,k==='jet'?584:110);
    state.travel='wing';state.climbing=state.autoLand=false;Flight10.reset();flight.alt=P.y;
    keys.add('KeyW');if(k==='jet')keys.add('ShiftLeft')
 }else if(k==='turn'){place(-346,-94,0,.25,1.84)}
 else if(k==='business'){
    place(2155,-773,0,-.22,94.37);state.travel='wing';Flight10.reset();flight.alt=P.y
 }
 else if(k==='podium'||k==='inn'){
    const p=CitySquares10.extensions.find(s=>s.id===(k==='inn'?'ibis':'citywork_podium'));
    place(p.x,p.z+10,0,k==='inn'?-.07:.16,p.y)
 }
 else if(k==='courtyard')warpTo('citystep_walk0',{silent:true});
 else if(k==='marina'){place(2442,2154,.155,-.127,37);state.travel='wing';state.climbing=state.autoLand=false;Flight10.reset();flight.alt=P.y}
 else if(k==='quay')warpTo('azureYacht',{silent:true});
 else if(k==='riverside'){
    place(4519,-998,PI*.7,-.264,82.37);
    state.travel='wing';state.climbing=state.autoLand=false;Flight10.reset();flight.alt=P.y
 }
 else if(k==='terraces')warpTo('jwP1',{silent:true});
 else if(k==='incline'){
    warpTo('inclineRidge10',{silent:true});
    if(!Incline10.ride(0))throw Error('斜梯未启动');
    Trips.press('KeyC');Trips.press('KeyC')
 }
 else if(k==='grove')warpTo('citylake_grove',{silent:true});
 else if(k==='bird'){
    if(!Trips.play('cityjade_grove'))throw Error('未能坐到观鸟长椅');
    Trips.press('KeyC')
 }
 else if(k==='scope'){
    if(!Trips.play('airportOverlook10'))throw Error('观机望远镜未启动');
    Trips.press('KeyQ')
 }
 else if(k==='vale')warpTo('valeWing',{silent:true});
 else if(k==='wild')warpTo('meadowG04',{silent:true});
 else if(k==='sail')warpTo('sailWalk10',{silent:true});
 else if(k==='forest')place(2469.094,-872.218,0,-.19,groundY(2469.094,-872.218));
 else if(k==='reef')warpTo('pearlAquarium10',{silent:true});
 else if(k==='pearlHouse')place(4416.4,-1042.74,PI,.069,4.34);
 else if(k==='pearlPier')warpTo('pearlNorthArch',{silent:true});
 else if(k==='pearlCruise'){
    warpTo('pearlCruiseNorth',{silent:true});
    if(!PearlCruise10.board(0,1))throw Error('游船载入失败');
    Trips.press('KeyC');Trips.press('KeyC');Trips.press('KeyC');Trips.press('KeyF')
 }
 else if(k==='skybridge'){place(2452,2054,-PI*.5,-.12,Azure10.SH);keys.add('KeyW')}
 else if(k==='airport')warpTo('airportHall',{silent:true});
 else if(k==='mall')warpTo('mall',{silent:true});
 else if(k==='galleria'||k==='galleryCourt'){
    const q=Galleria10.malls.find(a=>a.q.key===(k==='galleria'?'step':'fruit'));
    Galleria10.court(q.wings[0],k==='galleria'?1:2)
 }
 else if(k==='galleryBridge'){
    const q=Galleria10.malls.find(a=>a.q.key==='step');
    Galleria10.bridge(q,q.wings[1],q.links[0]);keys.add('KeyW')
 }
 else if(k==='bridge')place(976,-305,1.476,-.046,1.736);
 else if(k==='market'){place(905,-500,PI/2,-.05,1.783);keys.add('KeyW')}
 else place(1.523,-23.619,PI-.18,-.089);
 ren.info.autoReset=false;optics.reset();
 active10={k,t,resolve,start:0,rows:[],last:0,yaw:P.yaw}
})
