(()=>{
 const tests=[],bad=[],log=[],fmt=n=>+n.toFixed(2),show=()=>[fmt(P.x),fmt(P.y),fmt(P.z)];
 const ok=(r,name,msg='')=>{if(r)tests.push(name);else bad.push([name,msg])};
 sound.enabled=false;state.time=7;state.modal='';state.ride=null;state.peer=null;state.seat=0;state.third=false;
 const hop=id=>{keys.clear();if(!warpTo(id))throw Error('cannot warp '+id);seek(.0167)};
 function move(dt,count,button,cb){keys.clear();if(button)for(let k of button.split(' '))keys.add(k);
   for(let n=0;n<count;n++){seek(dt);state.time+=dt;cb?.(n)}keys.clear()}
 function launch(){toggleWing();move(.01667,145);return state.travel==='wing'&&P.y>22}
 function land(){toggleWing();move(.0333,336);return !state.travel&&!blocked(P.x,P.z,P.y)&&abs(P.y-surfaceAt(P.x,P.z))<.075}
 for(let id of ['lookout','terrace','flume','start','falls','park','paddle','woodswing','zip','swing','float']){
   hop(id);let a={...P};
   ok(launch(),'lift '+id,[show(),state.travel]);let hi=P.y;ok(land(),'land '+id,[show(),state.travel]);let gap=hypot(P.x-a.x,P.z-a.z);
   ok(gap<3.2&&abs(P.y-a.y)<.75,'home '+id,[gap,show(),fmt(a.y)]);
   log.push([id,fmt(gap),fmt(hi),show()])
 }
 for(let id of ['suite','lounge','A','D','P','tea','E','tower']){
  hop(id);toggleWing();move(.016,60);ok(!state.travel,'indoor '+id,show())
 }
 hop('start');launch();move(1/60,222,'Space ShiftLeft');ok(P.y>128&&P.y<=ceiling9+.01,'climb',P.y);move(1/60,500,'KeyQ ShiftLeft');ok(P.y<=airspace.clearance(P.x,P.z)+.086,'descend',P.y);
 let overlaps=[],worst=0;
 for(let n=0;n<16;n++){
  P.yaw=n*2.393;move(.065,111,'KeyW ShiftLeft KeyQ',j=>{
    if(!inLagoon(P.x,P.z)||!Number.isFinite(P.y))bad.push(['bounds',show()]);
    let y=airspace.clearance(P.x,P.z);worst=min(worst,P.y-y);
    if(P.y+0.075<y&&overlaps.length<6)overlaps.push([show(),fmt(y)]);
  })
 }
 ok(!overlaps.length,'flight terrain',overlaps);ok(land(),'wild land',show());
 for(let id of ['start','A','F','D','suite','spring','lookout','paddle','zip','flume','E']){
  hop('start');launch();let a=entries[id];P.x=a[0];P.z=a[1];ok(land(),'land above '+id,[show(),state.autoLand,state.travel]);
 }
 hop('start');launch();move(1/60,98,'KeyW ShiftLeft');ok(state.speed>35,'boost',state.speed);move(1/60,100);ok(state.speed<.06,'hover',state.speed);
 toggleWing();move(1/60,15);toggleWing();move(1/60,95);ok(state.travel==='wing'&&!state.autoLand,'cancel',show());
 hop('suite');ok(!state.travel&&game.inside(),'warp from wing',show());
 hop('start');P.yaw=3.117;toggleTravel();ok(state.travel==='scooter','mount');
 move(.025,15,'KeyW');ok(state.speed>12,'scooter',state.speed);move(.025,22,'KeyW ShiftLeft');ok(state.speed>20,'boost scooter',state.speed);
 move(.025,48,'KeyW');ok(!state.travel&&state.swim,'coast',show());
 place(6,5,PI);toggleTravel();ok(state.travel==='foil','foil start',[show(),state.travel]);
 move(.032,27,'KeyW ShiftLeft');ok(state.speed>23,'boost foil',state.speed);dismount();ok(state.swim&&P.y<0,'foil stop',[show(),state.swim]);
 hop('start');let old=P.y,maxy=-999;
 move(.0167,23,'KeyW');ok(state.speed>7.25,'walk',state.speed);
 move(.0167,25,'KeyW ShiftLeft');ok(state.speed>13.67,'run',state.speed);
 hop('start');jumpQueue=.17;move(.0333,75,'',i=>{maxy=max(maxy,P.y);if(i===7)jumpQueue=.17;});
 ok(maxy-old>1.49&&maxy-old<1.58&&grounded&&abs(P.y-old)<.024,'jump',[old,maxy,show()]);
 hop('lounge');jumpQueue=.17;move(.012,84);ok(grounded&&game.inside()&&P.y< -5.9,'jump underground',show());
 
 for(let n=0;n<atlasOrder.length;n++){
   const id=atlasOrder[n];hop(id);state.peer={x:P.x,y:P.y,z:P.z,yaw:P.yaw,mode:'',chat:'',speed:0};
   const near=warpSite('peer',1);ok(near&&hypot(P.x-near.x,P.z-near.z)>1.16&&abs(P.y-near.y)<.76,'meet '+id,near);
   state.peer=null
 }
 return JSON.stringify({count:tests.length,bad,worst,log});
})()
