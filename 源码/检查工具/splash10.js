(async()=>{
 const R={tests:0,failed:[],paths:[],reports:{}};
 const check=(ok,v)=>{R.tests++;if(!ok)R.failed.push(v)};
 const pt=()=>[P.x,P.y,P.z].map(k=>+k.toFixed(3));
 const go=(x,z,y=null,swim=false)=>{
  const dist=()=>hypot(x-P.x,z-P.z),q={from:pt(),want:[x,y,z]};let stop=0,step=0;
  keys.add('KeyW');
  while(dist()>.306&&step++<1050){
    P.yaw=Math.atan2(x-P.x,P.z-z);state.time+=1/60;seek(1/60);
    if(state.speed<.08&&++stop>12)break;
    if(solidAtFoot(P.x,P.z,P.y))break
  }
  clearKeys();for(let j=0;j<38;j++)seek(1/60);
  discover();Object.assign(q,{to:pt(),hint:state.nearest?.label,step});R.paths.push(q);
  let ok=dist()<.536&&(y==null||abs(P.y-y)<.15)&&state.swim===swim&&!solidAtFoot(P.x,P.z,P.y);
  check(ok,q);if(!ok)throw Error('walk failed')
 };
 const route=async f=>{try{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();await f()}catch(e){R.failed.push(e.message)}};
 const act=t=>{discover();const lab=state.nearest?.label;check(lab&&String(lab).includes(t),[t,lab,pt()]);if(!lab||!String(lab).includes(t))throw Error('missing action');interact()};
 const Y=.942;
 await route(async()=>{place(100,38,PI,0);go(100,48,1.807);go(100,63,1.807);go(100,83,Y);go(100,101.86,Y);go(96,101.86,Y);go(75,101.86,10.542);go(75,105,10.542);go(75,101.86);go(96,101.86,Y);go(100,101.86,Y);go(100,106,Y)});
 await route(async()=>{place(100,85.046,-PI/2,0,Y);go(91,85.046,-1.16,true);go(100,85.046,Y)});
 await route(async()=>{place(116,106.19,PI,0,Y);go(116,119,-1.16,true);go(116,106,Y)});
 await route(async()=>{place(100,48,PI,0,1.807);go(90.648,48);go(90.648,56.43);act('冲洗');await new Promise(f=>setTimeout(f,54));go(90.648,55.22);go(109.35,55.22);go(109.35,56.39);act('寄存');closeSheet()});
 await route(async()=>{
   place(100,106,PI/2,0,Y);go(123.5,106);go(123.5,101.72,Y);act('逐浪台');
   const g=Trips.active;check(g?.kind==='splashFlow10','flow launch');
   const goals=[[-3,1],[2.83,-1.76],[.33,-3.183],[-3.903,-2.671],[4.035,.71],[0,3.545]];
   for(let j=0;j<1350&&!g.done;j++){
    keys.clear();let [x,z]=goals[g.n];if(abs(g.x-x)>.273)keys.add(g.x>x?'KeyA':'KeyD');if(abs(g.z-z)>.273)keys.add(g.z>z?'KeyW':'KeyS');
    state.time+=1/30;Trips.tick(1/30);
   }
   clearKeys();check(g.done,['flow result',g.n]);R.reports.flow=[g.n,g.clock];Trips.press('KeyC');moveView(state.time,.015);Trips.cast(state.time,.015);Trips.press('KeyE');check(g.n===0,'restart');Trips.press('KeyQ');
   check(!Trips.active&&!solidAtFoot(P.x,P.z,P.y),'flow exit');go(123.5,76);go(123.5,103)
 });
 const press=k=>Trips.press(k);
 const step=(dt=1/30)=>{state.time+=dt;Trips.tick(dt);ticks.forEach(f=>f(state.time,dt))};
 const ready=k=>{check(Trips.play(k),['launch',k]);return Trips.active};
 for(let dt of [1/60,.033,.16])await route(async()=>{
   const s=ready('splashZip10');press('KeyE');keys.add('KeyW');for(let j=0;j<Math.ceil(.89/dt);j++)step(dt);
   const fast=s.v;keys.clear();keys.add('KeyS');for(let j=0;j<Math.ceil(.467/dt);j++)step(dt);check(s.v<fast,['brake',fast,s.v]);
   keys.clear();keys.add('KeyW');let n=0;while(s.phase===1&&n++<650){step(dt);let vy=-s.v*.13;
   const aim=s.z+s.v*(vy+sqrt(vy*vy+37.444*(s.y+.604)))/18.722;
   if(aim>=133-.6*dt*s.v)press('Space')}
   clearKeys();for(let j=0;j<Math.ceil(2.26/dt);j++)step(dt);
   R.reports['zip'+dt]=[s.phase,s.dist,s.z];check(s.phase===3&&s.dist<1.65,['zip accuracy',s.dist]);
   press('KeyR');check(!Trips.active&&state.swim&&!solidAtFoot(P.x,P.z,P.y),'swim exit')
 });
 await route(async()=>{
  const s=ready('splashZip10');press('KeyE');
  for(let i=0;i<320;i++)step();check(s.phase===3,'auto release');press('KeyE');check(s.z<109,'zip replay');press('KeyQ');
  check(!Trips.active&&abs(P.y-10.542)<.031&&!solidAtFoot(P.x,P.z,P.y),'zip back')
 });
 for(let dt of [1/60,.033,.16])await route(async()=>{
  const s=ready('splashDrift10');let j=0;
  while(!s.done&&j++<2800){
   const aim=[1,-1,-1,1,-1,1,1,-1,0][s.n]*1.744;
   keys.clear();const err=aim-s.offset-s.velocity*.19;if(abs(err)>.197)keys.add(err>0?'KeyA':'KeyD');
   if(j<8)keys.add('KeyW');step(dt)
  }
  R.reports['drift'+dt]=[s.score,s.clock];check(s.done&&s.score===8,['drift',s.score]);
  press('KeyE');check(!s.done&&s.n===0,'drift replay');press('KeyQ');check(!Trips.active&&!solidAtFoot(P.x,P.z,P.y),'drift exit')
 });
 for(let x of [69.72,76.77,82.992])await route(async()=>{
   place(x,66,PI,0);go(x,83,-1.16,true);go(x,67)
 });
 await route(async()=>{
   place(100,106.19,-PI/2,0,Y);go(69.31,106.19,Y);go(64.1,106.19,-1.16,true);go(100,106.19,Y);
   discover();for(let j=0;j<3;j++){interact();ticks.forEach(f=>f(state.time,.017));check(Splash10.waterShow===[2,0,1][j],['show',j,Splash10.waterShow])}
   go(116,106.19,Y);go(116,111.62,Y);act('漂流');press('KeyQ');go(116,106,Y);go(124,106,Y);go(124,101.82,Y);act('逐浪台');press('KeyQ')
 });
 for(let id of ['splashGate10','splashFlow10','splashDrift10','splashZip10']){
  for(let n of [0,1]){
    const p=warpSite(id,n);check(p&&!solidAtFoot(p.x,p.z,p.y),['arrival',id,n,p]);
  }
  check(atlasOrder.includes(id)&&!!entries[id],['map',id]);
  warpTo(id);
  for(let third of [false,true]){
   state.third=third;moveView(state.time,2);moveView(state.time,2);
   const {x,y,z}=cam.position;check(cameraClear(x,y,z,.115),['camera',id,third,[x,y,z]])
  }
 }
 for(let [x,y,z,air] of [[100,3,55,true],[75,6,106,true],[74,6,131,true],[100,2.074,106.19,true],[90.648,2,59.153,false],[75,9,122,true],[85,2.2,101.9,true],[123.5,5.3,92,true],[75,10.6,121,false],[112,1.7,107,true]]){
   const free=!solidAtFoot(x,z,y,.188,.527,false);
   check(free===air,['void',x,y,z,free])
 }
 R.budget=[];
 for(let y of [4,72,199,530]){
   cam.position.set(102,y,103);cam.lookAt(102,1,104);cam.updateMatrixWorld();optics.frame(false);
   let tri=0,draw=0;Splash10.root.traverseVisible(o=>{if(o.geometry){if(o.isMesh)tri+=(o.geometry.index||o.geometry.attributes.position).count*(o.count||1)/3;draw++}});
   R.budget.push([y,draw,tri])
 }
 await route(async()=>{
  const s=ready('splashFlow10');press('KeyC');R.sight=[];
  for(let [x,z] of [[0,3.3],[-2,3.32],[-6.49,7.14],[6.49,7.14],[6.49,-4],[0,-5.46]]){
    for(let pan of [-.98,0,.98]){
       s.x=x;s.z=z;s.pan=pan;step(0);moveView(state.time,.04);
       const v=new V(P.x,P.y+.84,P.z).project(cam),p=cam.position;
       let ok=p.z<99.61&&p.x>115.72&&p.x<131.32&&abs(v.x)<.88&&abs(v.y)<.88&&abs(v.z)<1;
       R.sight.push([x,z,pan,p.toArray(),v.toArray()]);
       check(ok,['tracking camera',x,z,pan,p.toArray(),v.toArray()])
    }
  }
  press('KeyQ')
 });
 return JSON.stringify(R)
})()
