(()=>{
 const errors=[],walks=[],anchors=[],checks=[],actsTest=[],camera=[];
 const verify=(ok,title,more='')=>{if(!ok)errors.push({title,more,place:[P.x,P.y,P.z]});else checks.push(title)};
 sound.enabled=false;introDone();state.peer=null;clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
 const step=()=>{state.time+=1/60;seek(1/60);Trips.cast(state.time,1/60)};
 const pt=()=>[P.x,P.y,P.z].map(v=>+v.toFixed(3));
 function course(title,initial,...points){
  place(initial[0],initial[1],0,0,initial[2]??2);
  const legs=[];let success=true;
  for(let [x,z,y=2] of points){
   const dist=()=>hypot(x-P.x,z-P.z),duration=110+Math.ceil(10*dist());
   keys.add('KeyW');
   for(let i=0;i<duration&&dist()>.423;i++){P.yaw=Math.atan2(x-P.x,P.z-z);step()}
   keys.clear();for(let i=0;i<27;i++)step();
   const ok=dist()<.53&&abs(y-P.y)<.397&&!blocked(P.x,P.z,P.y);
   verify(ok,title+' 第'+(legs.length+1)+'段',{target:[x,y,z],collider:solidAtFoot(P.x+.111*sin(P.yaw),P.z-.111*cos(P.yaw),P.y),actual:pt()});
   legs.push(pt());if(!ok){success=false;break}
  }
  walks.push({title,success,legs})
 }
 course('K北门至水院',[-46,-85],[-46,-96],[-47.97,-101.23],[-48.23,-106.14],[-48.83,-111.69,1.037],[-54.68,-109.64,1.037],[-54.72,-105.95],[-54.71,-100.45]);
 course('K北门至会所西点房',[-46,-85],[-46,-96.71],[-26.58,-96.69],[-26.58,-102.57],[-26.28,-110.15],[-26.44,-106.23],[-31.39,-106.23],[-35.12,-106.23]);
 course('会所西阶上楼',[-42,-98.24],[-38.194,-98.92],[-38.194,-113.649,7.4],[-34.197,-113.665,7.4],[-34.261,-110.3,7.4],[-30.113,-110.3,7.4],[-29.703,-106.657,7.4],[-26.031,-106.658,7.4],[-25.31,-102.209,7.4]);
 course('会所西阶下楼',[-29.8,-110.33,7.4],[-34.15,-110.33,7.4],[-34.13,-113.653,7.4],[-38.194,-113.656,7.4],[-38.194,-98.292]);
 course('会所一楼至电梯',[-26.58,-102.569],[-26.58,-102.2],[-19.3,-102.27]);
 course('会所二楼电梯至芳疗',[-19.3,-102.27,7.4],[-25.14,-102.264,7.4],[-28.516,-103.322,7.4]);
 course('三楼海景花园',[-19.3,-102.27,12.8],[-24.155,-103.03,12.8],[-24.156,-113.671,12.8],[-24.151,-103.04,12.8],[-19.31,-102.27,12.8]);
 course('东街至花房至北庭',[-27,-75],[-11,-75],[-10.682,-81],[-10.682,-88],[-10.68,-94.989],[-14,-96.92],[-26.6,-96.67],[-26.6,-102.458]);
 course('K南门至茶廊',[-45,-64],[-45,-56],[-46.17,-51.66,1.943],[-48.611,-51.649,1.943],[-48.58,-54.812,1.943],[-55.325,-54.842,1.943],[-55.371,-51.746,1.943],[-56.311,-51.746,1.943]);
 course('补给码头旧桥',[-63,-125],[-63,-118],[-63.4,-109,1.8],[-63,-101,1.77],[-62.834,-95,1.78]);
 course('南北旧后勤径',[-23,-70,1.65],[-18,-66,1.65],[-11,-58,1.65],[-11,-51]);
 for(let id of ['bayClub','baySwim','bayChapel','bayCourt','crescent','bayLounge','bayGallery','bayView','bayRoof','P','L','J',...(entries.libraryLoft?['libraryLoft']:[])]){
  for(let seat of [0,1]){
   const q=warpSite(id,seat);
   verify(q&&!blocked(q.x,q.z,q.y)&&abs(q.y-entries[id][2])<.36,id+' seat '+seat,q);
   anchors.push({id,seat,q})
  }
 }
 for(const a of BayCourt10.actions){
  if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);
  let found=false;
  for(let j=0;j<=10&&!found;j++)for(let i=0;i<(j===0?1:21)&&!found;i++){
   const u=a.x+.09*j*a.range*cos(2.4*i),v=a.z+.09*j*a.range*sin(2.4*i),h=surfaceAt(u,v,a.y);
   if(abs(h-a.y)>.298||solidAtFoot(u,v,h))continue;
   place(u,v,0,0,h);discover();found=state.nearest===a
  }
  const name=typeof a.label==='function'?a.label():a.label;
  verify(found,'可达 '+name,[a.x,a.y,a.z]);if(!found)continue;
  for(let third of [false,true]){
   state.third=third;
   for(let j=0;j<5;j++){
    P.yaw=j*TAU/5;moveView(state.time,.22);actorsUpdate(state.time,.02);
    const d=cam.position.distanceTo(new V(P.x,P.y+1.64,P.z));
    const ok=cameraClear(cam.position.x,cam.position.y,cam.position.z,.069)&&(!state.localAvatar||d>.581);
    if(!ok)camera.push([name,third,pt(),cam.position.toArray()])
   }
  }
  const initial=BayCourt10.fountainOn;interact();
  verify(state.modal||Trips.active||initial!==BayCourt10.fountainOn||name.includes('冲洗'),'E '+name);
  actsTest.push(name);
  if(Trips.active){
   Trips.tick(.016);Trips.lens(state.time,.016);
   verify(cameraClear(cam.position.x,cam.position.y,cam.position.z,.034),'休息视角 '+name,cam.position.toArray());
   if(Shopfront10.session){verify(!!civicSpec.items[Shopfront10.selection.key],'实物 '+name);Trips.leave(true)}
   else Trips.press('KeyE');
   verify(!Trips.active,'离开 '+name)
  }
  if(state.modal)closeSheet()
 }
 state.third=false;verify(camera.length===0,'视角',camera);
 for(let i=0;i<3;i++){
  place(-19.3,-102.27,0,-.087,2);BayCourt10.ride();$('choice'+i).click();waitRide10();verify(abs(P.y-BayCourt10.levels[i])<.088&&!blocked(P.x,P.z,P.y),'电梯 '+i,pt());
  place(-10.682,-88,0,0,2);discover();interact();$('choice'+i).click();
  verify(BayCourt10.scheme===i&&Trips.active,'花艺 '+i);Trips.press('KeyE')
 }
 return JSON.stringify({checks:checks.length,errors,walks,legs:walks.reduce((v,w)=>v+w.legs.length,0),anchors,actions:actsTest,viewCount:actsTest.length*10})
})()
