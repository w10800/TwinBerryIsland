// Run inside V9/V10's game closure. Starts once per independent trip, then
// drives the normal movement solver by KeyW. Never repairs a failed step.
(()=>{
 let bad=[],walked=0,frames=0,camera=0,operations=0,passed=[],seen=new Set(),arrivals=[],shots=0;
 const f=n=>+n.toFixed(3),fmt=v=>v.map(f);
 const expect=(t,txt,more)=>{if(!t)throw Error(txt+' '+JSON.stringify(more||''))};
 state.started=true;state.modal='';state.ride=null;state.peer=null;dialogueNPC=null;state.seat=0;sound.enabled=false;clearKeys();
 if(Trips.active)Trips.leave(true);introDone();
 for(let id of ['A','D','C1','C2']){
  const s=byId[id],{actions,settings,heights}=Villa10.homes[id],A=id==='A',D=id==='D',[,h,l]=heights,top=heights.at(-1);
  const at=(x,z)=>local(s,x,z),uv=()=>project(s,P.x,P.z),here=()=>fmt([...uv(),P.y]);
  let name='',steps=[],count=0;
  const detail=()=>[here(),...((walls.get(locKey(P.x,P.z))||[]).filter(r=>r.top>P.y+.066&&r.bottom<P.y+bodyHeight&&hit(r,P.x,P.z,.39)).map(r=>[r.kind,...fmt(project(s,r.x,r.z)),f(r.bottom),f(r.top)]))];
  function checkCam(){
   for(let third of [false,true]){
    state.third=third;moveView(state.time,.09);let p=cam.position;
    expect(p.toArray().every(Number.isFinite)&&cameraClear(p.x,p.y,p.z,.051),'camera',[third,fmt(p.toArray()),detail()]);camera++
   }
  }
  function walk(u,v,y=2,dt=1/60){
   const [x,z]=at(u,v),dist=hypot(P.x-x,P.z-z);if(dist<.061){expect(abs(P.y-y)<.21,'height',here());return}
   let stuck=0;
   keys.add('KeyW');
   for(let i=0;i<(dist/pace.walk+1.13)/dt;i++){
    let d=hypot(P.x-x,P.z-z);P.yaw=bearing(x,z);P.pitch=-.136;
    let a={...P};seek(min(dt,d/pace.walk));frames++;
    if(solidAtFoot(P.x,P.z,P.y))throw Error('clip '+JSON.stringify(detail()));
    state.time+=dt;if(i%7===1)checkCam();
    if(hypot(P.x-x,P.z-z)<.071)break;
    if(hypot(a.x-P.x,a.z-P.z)<.0001){if(++stuck>4)break}else stuck=0
   }
   clearKeys();stopMotion();seek(.015);checkCam();
   expect(hypot(P.x-x,P.z-z)<.14&&abs(P.y-y)<.213,'walk '+[u,v,y],detail());
   steps.push([u,v]);walked++
  }
  const frame=(n)=>{for(let i=0;i<n;i++){const dt=.032;state.time+=dt;if(Trips.active)Trips.tick(dt);for(let f of ticks)f(state.time,dt)}};
  function use(key,dest){
   state.third=false;discover();
   const found=actions.find(k=>k.act===state.nearest);
   expect(found?.key===key,'action '+key,[found?.key,here(),state.nearest?.label?.toString().slice(0,54)]);
   const before=settings[key],o=here();interact();
   if(key==='lift'){
    expect(Trips.active?.kind==='villa10Lift','lift UI',here());
    Trips.tick(.02);moveView(state.time,.016);Trips.press('Digit'+dest);waitRide10(true);seek(.016);
    expect(!Trips.active&&abs(P.y-heights[dest-1])<.03,'lift dst',here());checkCam()
   }else if(Trips.active){
    expect(Trips.active.kind==='villa10Rest','unknown trip',Trips.active.kind);
    frame(17);moveView(state.time,.02);
    expect(cam.position.toArray().every(Number.isFinite)&&cameraClear(...cam.position.toArray(),.05),'occupied camera',[key,here(),fmt(project(s,cam.position.x,cam.position.z))]);
    Trips.press('KeyC');moveView(state.time,.016);actorsUpdate(state.time,.016);Trips.cast(state.time,.016);
    expect(partnerModels[state.seat].root.visible,'portrait',here());
    expect(cameraClear(...cam.position.toArray(),.045),'portrait obstruction',[here(),fmt(project(s,cam.position.x,cam.position.z))]);shots++;
    interact();expect(!Trips.active&&here().join()===o.join(),'stand',here());checkCam()
   }else{
    frame(key==='tub'?83:13);
    expect(settings[key]!==before,'switch '+key,here());discover();interact();
    expect(settings[key]===before,'restore '+key,here())
   }
   seen.add(found);operations++
  }
  function trip(label,x,z,y,fn){
   name=label;steps=[];count++;
   try{
    if(Trips.active)Trips.leave(true);clearKeys();place(...at(x,z),0,0,y);seek(.016);
    expect(!blocked(P.x,P.z,P.y)&&abs(P.y-y)<.206,'start',detail());fn();passed.push(id+' '+name)
   }catch(e){bad.push([id,name,steps.at(-1),String(e)]);if(Trips.active)Trips.leave(true);clearKeys()}
  }
  for(let k of [id,'villa10'+id,...(A?['lookout']:D?['terrace']:[])])for(let seat of [0,1]){
   const r=warpSite(k,seat);
   if(!r||blocked(r.x,r.z,r.y))bad.push([id,'warp',k,seat]);else arrivals.push([k,seat,f(r.y)])
  }
  const street=A?[-.39,-15.57]:D?[-.75,-12.8]:id==='C1'?[-4.39,-10.75]:[3.58,-11.73];
  trip('street',...street,2,()=>{
   walk(0,-7);walk(0,-4.41);walk(0,0);walk(0,6.5);walk(0,A?13.31:10.94);walk(0,A?17:14,1.07);walk(0,A?21:17.34);
   if(!D)walk(0,A?24.7:20.8,1.62)
  });
  trip('swim return',0,A?24.81:D?17.56:21.7,D?2:1.62,()=>{
   walk(0,A?17:14,1.07,.068);walk(0,9.25,2,.036);walk(0,0);walk(0,-7.45)
  });
  if(D)trip('sea stairs',13.07,25.31,-1.16,()=>{
   walk(13.07,17.49);walk(13.07,9);walk(0,9);walk(0,1);walk(0,9);walk(13.07,9);walk(13.07,25.31,-1.16)
  });
  if(A)trip('side galleries',-31.56,3.57,2,()=>{
   walk(-25.83,.192);walk(-12.786,-.06);walk(0,-.071);walk(12.659,.011);walk(25.7,-.673);
   walk(31.085,-6.566);walk(25.7,-.673);walk(12.659,.011);walk(0,-.07);
   walk(-12.786,-.06);walk(-25.83,.192);walk(-31.56,3.57)
  });
  trip('gallery',0,-6.891,2,()=>{
   walk(2,-5.69);use('lamps');walk(0,-2.72);walk(-6.229,-2.72);walk(-8.65,-2.753);use('read');
   walk(-8.65,-.121);walk(-10.694,-.121);walk(-10.694,5.362);walk(-8.99,5.362);use('tea');walk(-5.231,5.754);walk(-5.583,4.308);use('sofa');
   walk(-5.29,4.308);walk(-5.29,0);walk(3.748,0);walk(3.748,-4.028);walk(9.091,-4.028);use('meal');walk(3.73,-4.028);walk(3.73,4.111);walk(3.73,.019)
  });
  trip('pool to stair',0,A?12.69:8.822,2,()=>{
   if(A){
    walk(24.1,12.807);walk(24.1,15.222);use('lounger');walk(27.76,16.75);walk(27.76,2.51,h);
    walk(25.44,2.51,h);walk(25.44,-10.23,h);walk(6.81,-10.23,h);walk(6.81,-11.97,h);
    walk(-6.81,-11.97,l);walk(-6.81,-9.53,l);walk(0,-9.53,l);walk(0,7.15,l);
    toggleWing();expect(state.travel==='wing','takeoff');for(let i=0;i<120;i++)seek(1/60);
    expect(P.y>23,'altitude');toggleWing();for(let i=0;i<290;i++)seek(.033);
    expect(!state.travel&&abs(P.y-l)<.1,'landing',here());
    walk(-19.8,7.506,l);walk(-19.8,-4.22,top);walk(-17.16,-4.22,top);walk(-19.8,-4.22,top);walk(-19.8,7.506,l)
   }else{
    walk(D?10.269:10.648,8.82);walk(D?10.269:10.648,12.51);use('lounger');
    walk(12.789,11.286);walk(12.789,-5.24);walk(16.4,-5.24);walk(16.4,8.33,h);walk(0,8.33,h);walk(0,7.31,h);walk(0,8.36,h);walk(-13.895,8.36,h);walk(-13.895,-3.511,top);walk(-11.891,-3.511,top)
   }
  });
  trip('suites',0,0,2,()=>{
   walk(-3.8,-3.14);use('lift',2);walk(0,-3.27,h);walk(0,4.395,h);
   let x=A?17.35:id==='C2'?6.196:6.57;
   if(A){walk(10.761,4.395,h);walk(10.761,7.419,h);walk(x,7.419,h);walk(x,5.449,h)}
   else {walk(1,4.4,h);walk(1,6.999,h);walk(x,6.999,h)}
   walk(x,3.56,h);use('bed');walk(x-2.438,3.56,h);walk(x-2.438,1.87,h);use('drawn');
   const j=A?17.353:7.94,k=A?-4.59:-4.325;
   walk(x-(A?3.95:3.378),1.57,h);walk(x-(A?3.95:3.378),-1.7,h);walk(j-1.36,-1.86,h);walk(j-1.36,k+1.22,h);walk(j,k+1.22,h);use('tub')
  });
  trip('roof stairs',0,0,2,()=>{
   walk(-3.81,-3.166);use('lift',A?3:2);
   const y=A?l:h,x=A?-19.8:-13.895,landing=A?-4.016:-3.519;
   walk(0,-2.92,y);walk(0,7.83,y);walk(x,7.83,y);walk(x,landing,top);walk(x+2.52,landing,top);
   walk(x,landing,top);walk(x,7.83,y)
  });
  trip('lift return',0,0,2,()=>{
   walk(-3.8,-3.1);use('lift',heights.length);use('lift',1);walk(0,-3.38)
  });
  trip('water feature',A?-24:D?-8.7:-6.72,A?13.34:12.44,2,()=>{
   walk(A?-23.72:D?-8.72:-6.72,A?15.67:12.67);use('flow')
  });
  // Independently check every action at its surveyed clear approach to
  // cover other bedrooms, seats and paired switch directions.
  for(let [i,o] of actions.entries()){
   state.seat=i%2;
   trip('fixture '+i+' '+o.key,o.x,o.z,o.y,()=>use(o.key,o.y===2?2:1))
  }
  state.seat=0
 }
 let tris=0,meshes=0,bytes=0;
 Villa10.root.traverse(o=>{if(o.isMesh){meshes++;const g=o.geometry;tris+=(g.index?.count??g.attributes.position.count)/3*(o.count||1);bytes+=(g.index?.array.byteLength||0)+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)}});
 return JSON.stringify({walked,frames,camera,operations,shots,fixtures:seen.size,total:Object.values(Villa10.homes).reduce((s,k)=>s+k.actions.length,0),arrivals,passed:passed.length,bad,meshes,tris,MB:f(bytes/1048576)})
})()
