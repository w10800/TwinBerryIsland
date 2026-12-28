// Profiling only. The game build does not include these globals.
let sample10={},active10=null;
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
  if(a.k==='bridge')P.yaw=1.475+.28*sin(elapsed*.447);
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
 if(k==='flyover'){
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
 else if(k==='bridge')place(976,-305,1.476,-.046,1.736);
 else if(k==='market'){place(905,-500,PI/2,-.05,1.783);keys.add('KeyW')}
 else place(1.523,-23.619,PI-.18,-.089);
 ren.info.autoReset=false;optics.reset();
 active10={k,t,resolve,start:0,rows:[],last:0,yaw:P.yaw}
})
