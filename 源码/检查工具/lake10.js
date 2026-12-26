(async()=>{
 let report={failed:[],checks:0,paths:[],lifts:[],journeys:[],shops:[],clearance:[],screens:[],memory:[]};
 const check=(yes,info)=>{report.checks++;if(!yes)report.failed.push(info)};
 const pt=()=>[P.x,P.y,P.z].map(n=>+n.toFixed(3)),dist=(x,z)=>hypot(P.x-x,P.z-z);
 const walk=(x,z,steps=1400)=>{
   const start=pt(),len=dist(x,z);let i=0,stop=0,minHeight=P.y,maxHeight=P.y,stuck='';
   keys.add('KeyW');
   while(dist(x,z)>.317&&i++<steps){
     P.yaw=Math.atan2(x-P.x,P.z-z);state.time+=1/60;seek(1/60);
     if(P.y<minHeight)minHeight=P.y;if(P.y>maxHeight)maxHeight=P.y;
     if(state.speed<.04&&++stop>=8){stuck='blocked';break}
     if(solidAtFoot(P.x,P.z,P.y)){stuck='inside';break}
     if(state.swim){stuck='swimming';break}
   }
   clearKeys();for(let j=0;j<30;j++)seek(1/60);
   discover();const r={start,end:pt(),target:[x,z],len:+len.toFixed(1),steps:i,range:[+minHeight.toFixed(3),+maxHeight.toFixed(3)],stuck};
   check(dist(x,z)<.48&&!stuck,['walk',r]);report.paths.push(r);return r
 };
 const press=k=>{
    let opts={code:k,key:k.substring(3).toLowerCase(),bubbles:true,cancelable:true};
    canv.dispatchEvent(new KeyboardEvent('keydown',opts));canv.dispatchEvent(new KeyboardEvent('keyup',opts))
 };
 const action=(q)=>{
   discover();let label=state.nearest?.label;
   check(String(label).includes(q),[q,pt(),label]);if(!String(label).includes(q))throw Error('missing '+q+' @ '+pt()+' got '+label);
   press('KeyE')
 };
 const choose=(q)=>{
  let b=[...document.querySelectorAll('[id^=choice]')].find(o=>o.textContent.startsWith(q));
  if(!b)throw Error('no choice: '+q+' '+$('content').innerText);
  b.click()
 };
 const settle=()=>{clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();state.third=false;stopMotion()};
 const arrive=id=>{settle();check(warpTo(id),['warp',id]);check(!solidAtFoot(P.x,P.z,P.y),['warp collision',id])};
 const shot=(title,yaw,pitch,third=true)=>{
   P.yaw=yaw;P.pitch=pitch;state.third=third;
   ticks.forEach(f=>f(state.time,.016));moveView(state.time,2);moveView(state.time,2);
   const {x,y,z}=cam.position,pass=cameraClear(x,y,z,.12);
   report.screens.push([title,pt(),[x,y,z].map(n=>+n.toFixed(3)),pass,state.localAvatar]);
   check(pass,['camera',title,pt()])
 };
 const lift=n=>{
   action('电梯');choose(n+'F　');waitRide10();
   let y=n===1?1.82:8.3+(n-2)*4.12;
   check(abs(P.y-y)<.001&&!solidAtFoot(P.x,P.z,P.y),['lift',n,pt()]);report.lifts.push([n,pt()])
 };
 const buy=async(k,use=false)=>{
  let selector='[data-lake-'+(use?'use':'buy')+'="'+k+'"]';
  const b=document.querySelector(selector);if(!b)throw Error('missing '+selector+' '+$('content').innerText);
  const values=()=>[Citizen.profile.cash,Citizen.profile.inventory[k]||0];
  const [cash,count]=values();await b.onclick({});const [c,n]=values();
  report.shops.push([k,use,cash,c,count,n]);check(use?n===count-1:n===count+1&&cash-c===civicSpec.items[k].price,['buy',k,cash,c,count,n])
 };
 try{
  sound.enabled=false;state.started=true;settle();introDone();state.seat=0;
  const gallery=Lake10.point,pier=Lake10.pier;
  check(!!entries[gallery]&&!!entries[pier]&&atlasOrder.includes(pier)&&atlasOrder.includes(gallery),'point registration');
  Chart9.view.search='星湾湖';check(Chart9.listed().includes(gallery)&&Chart9.listed().includes(pier),'search');Chart9.view.search='';
  for(let i of [0,1])for(let id of [gallery,pier]){let p=warpSite(id,i);check(!!p&&!solidAtFoot(p.x,p.z,p.y),['duo',i,id,p])}
  place(840,-780,0,0);
  for(let [x,z] of [[840,-792],[840,-798],[837.02,-807],[840,-815],[842,-823]])walk(x,z);
  shot('residential entrance',0,.08);
  walk(842,-832);shot('south portal',0,.04,false);
  walk(842,-848);shot('north portal',0,.09);
  walk(842,-865);shot('ramp',0,-.15);
  walk(842,-886);shot('dock',1,-.16,false);action('琉璃');
  check(Trips.active?.kind==='lake10','start from walk');press('KeyQ');check(!Trips.active,'Q');
  walk(842,-823);walk(842,-790);
  walk(842,-886);walk(842,-840);
  shot('lobby',PI/2,.02,false);walk(843.34,-840);lift(12);
  shot('roof arrival',.01,-.19);
  walk(842,-848.31);shot('lookout',.44,-.32);action('拍照');
  check(Trips.active?.kind==='lakeView10','enter view');press('KeyC');moveView(state.time,1);check(cam.fov===24||cam.fov===35,'zoom view');
  press('KeyC');moveView(state.time,1);press('KeyE');
  optics.frame(false);Trips.afterFrame();check(Trips.book.photos[0]?.name?.includes('星湾湖'),'photo');press('KeyQ');check(!Trips.active&&P.y===49.5,'leave view');
  walk(842,-840);walk(838.64,-840);action('点单');await buy('tea');await buy('tea',true);closeSheet();
  walk(843.48,-840);lift(1);walk(838.2,-840);action('纪念品');await buy('postcard');closeSheet();walk(843.44,-840);
  for(let n=2;n<=11;n++){
    lift(n);
    walk(838.74,-840);action('赏画');choose('正对');shot('gallery'+n,-PI/2,0,false);
    walk(842,-840);walk(842,-848.35);shot(n+'F balcony',.12,-.18);walk(842,-831.6);walk(842,-840);walk(843.44,-840)
  }
  lift(1);arrive(gallery);
  walk(836,-823);walk(824,-832);walk(824,-840);walk(826,-846);shot('sculpture',-PI/2,.253,false);action('灯色');
  arrive(pier);walk(842,-891.81);
  keys.add('KeyW');P.yaw=0;for(let i=0;i<45;i++)seek(1/60);clearKeys();check(state.swim,['swim',pt()]);
  P.yaw=PI;keys.add('KeyW');for(let i=0;i<78;i++)seek(1/60);clearKeys();check(!state.swim&&P.y>.5,['reboard',pt()]);
  for(let dt of [1/60,1/30,.16]){
    arrive(pier);action('琉璃');let s=Trips.active;
    if(!s)throw Error('trip enter');
    press('KeyE');check(s.guide,'guide on');
    let stops=[],lowest=999;
    for(let i=0;i<Math.ceil(58/dt);i++){
      const k=s.index;Trips.tick(dt);state.time+=dt;
      lowest=min(lowest,coast(P.x,P.z));
      if(s.index!==k)stops.push([s.index,+s.t.toFixed(2),pt()]);
      if(s.index===5||!s.guide)break
    }
    check(stops.length===5&&lowest>3.65,['auto',dt,stops,lowest,s.edge]);
    report.journeys.push({dt,stops,lowest});
    Trips.press('KeyE');check(s.index===0&&s.guide,'round two');
    press('KeyQ');check(!Trips.active&&!state.swim&&!solidAtFoot(P.x,P.z,P.y)&&dist(842,-884)<.1,['return',pt()])
  }
  check(Trips.play(pier),'shortcut');let s=Trips.active;
  keys.add('KeyW');keys.add('KeyD');let stop=0;
  for(let i=0;i<140;i++){if(i===39)keys.delete('KeyD');Trips.tick(.033);if(s.edge)stop++}
  keys.clear();check(stop>0&&coast(P.x,P.z)>3.65,['shallow',s.edge,pt(),stop]);
  press('KeyE');let guided=s.guide;keys.add('KeyA');Trips.tick(.02);clearKeys();check(guided&&!s.guide,['takeover',guided,s.guide]);
  for(let v of [1,2,0]){press('KeyC');ticks.forEach(f=>f(state.time,.016));moveView(state.time,1);check(s.view===v&&Number.isFinite(cam.position.y)&&(v===1?cam.position.distanceTo(new V(P.x,P.y,P.z))<2:
      [new V(P.x,.41,P.z),new V(P.x+2.8*sin(s.heading),.61,P.z-2.8*cos(s.heading)),new V(P.x-2.8*sin(s.heading),.61,P.z+2.8*cos(s.heading))].every(q=>{
        q.project(cam);return abs(q.x)<.98&&abs(q.y)<.98&&abs(q.z)<1})),['lens',v])}
  press('Escape');check(!Trips.active&&!state.swim&&!state.travel,'escape');
  Trips.play(pier);warpTo(gallery);check(!Trips.active&&!state.travel&&dist(842,-823)<1,'warp leave');
  const parked=()=>bounds.filter(r=>r.kind==='lakeLaunch').length;
  check(parked()===4,'moored collision');arrive(pier);action('琉璃');check(parked()===0,'cast off collision');
  const goals=[[864,-931],[898,-1044],[986,-1085],[1075,-1019],[1009,-948]],stops=[];
  let pilot=Trips.active;
  for(let j=0;j<2100&&pilot.index<5;j++){
    const k=pilot.index,[x,z]=goals[k],delta=shortAngle(Math.atan2(x-P.x,P.z-z)-P.yaw);
    keys.clear();if(abs(delta)<.87)keys.add('KeyW');
    if(abs(delta)>.023)keys.add(delta<0?'KeyA':'KeyD');
    Trips.tick(1/30);
    if(k!==pilot.index)stops.push([pilot.index,+pilot.t.toFixed(3),pt()]);
  }
  clearKeys();check(stops.length===5&&!pilot.guide,['WASD pilot',stops]);report.manual=stops;
  press('KeyF');moveView(state.time,1);ticks.forEach(f=>f(state.time,.01));actorsUpdate(state.time,.01);Trips.cast(state.time,.01);optics.frame(false);Trips.afterFrame();
  check(Trips.book.photos[0]?.name.includes('五瓣齐开'),'fountain photo');press('KeyQ');
  check(parked()===4,'secure launch');place(849.94,-886.6,-PI/2,0,-1.16);action('水中登上');check(Trips.active?.kind==='lake10','board from lake');press('KeyQ');check(parked()===4,'no duplicate hull');
  const railStop=(x,z,yaw,y)=>{place(x,z,yaw,0,y);keys.add('KeyW');for(let i=0;i<130;i++)seek(1/60);clearKeys();check(abs(y-P.y)<.001&&state.speed<1&&!solidAtFoot(P.x,P.z,P.y),['rail',x,y,pt()])};
  for(let n=1;n<12;n++)for(let a of [0,PI])railStop(842,-840,a,8.3+4.12*(n-1));
  for(let h of [0,49.5,800]){let eye=new V(842,h,-840);cam.position.copy(eye);optics.frame(false);
  let tris=0,draw=0;Lake10.root.traverseVisible(o=>{if(o.geometry){tris+=(o.geometry.index||o.geometry.attributes.position).count/3;draw++}});
  report.memory.push({h,draw,tris})}
 }catch(e){report.failed.push(e.stack)}
 return JSON.stringify(report,null,2)
})()
