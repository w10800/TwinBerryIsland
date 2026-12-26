(()=>{
 const failed=[],places=[],levels=[],N=Night10,saved={time:state.time,seat:state.seat,peer:state.peer,started:state.started,
   enabled:sound.enabled,joined:state.joined,p:{...P},shot:Trips.snapshot,visual:Object.getOwnPropertyDescriptor(IslandClock,'visual')};
 let cases=0,sampled=0,pics=0,m=1210;
 function check(v,name,s){cases++;if(!v)failed.push([name,s])}
 function quit(){if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()}
 function walk(x,z){
   let d=hypot(x-P.x,z-P.z);P.yaw=bearing(x,z);keys.add('KeyW');
   for(let i=0;i<Math.ceil((d/pace.walk+1)*60);i++){
     seek(1/60);sampled++;
     if(hypot(P.x-x,P.z-z)<.095)break
   }
   clearKeys();stopMotion();
   check(hypot(P.x-x,P.z-z)<.19&&!blocked(P.x,P.z,P.y),'步道 '+x,[P.x,P.y,P.z])
 }
 try{
   quit();state.started=true;state.peer=null;state.joined=false;state.ride=null;state.seat=0;sound.enabled=false;
   Object.defineProperty(IslandClock,'visual',{get:()=>m,configurable:true});
   Trips.snapshot=label=>{if(label.includes('花信'))pics++};
   for(let t of [0,1080,1092,1105,1110,1118,1170,1320,1407,1416,1425,1439]){
     const v=N.level(t);levels.push([t,v]);check(v>=0&&v<=1&&abs(v-N.level(t+1440))<1e-9,'昼夜渐变',t)
   }
   check(N.level(1110)>.7&&N.level(1180)===1&&N.level(1425)===0&&N.level(540)===0,'时段');
   for(let time of [0,.07,28.3,36,52.2,61.9,72.99,1710.041]){
     check(abs(N.phase(time+73)-N.phase(time))<1e-6&&abs(N.bloom(time)-N.bloom(time+73))<1e-5,'联机相位',time)
   }
   check(N.layers.every(o=>o.material.isShaderMaterial&&!o.material.depthWrite&&o.material.forceSinglePass&&!o.castShadow),'合批');
   for(let seat of [0,1]){
     state.seat=seat;
     for(let k of [N.id,...Lantern9.points.map(p=>p.id)]){
       const q=warpSite(k);
       if(!q){check(false,'无落点',k);continue}
       place(q.x,q.z,q.yaw,q.pitch,q.y);for(let j=0;j<12;j++)seek(.016);
       discover();const a=state.nearest;
       check(!blocked(P.x,P.z,P.y)&&a&&N.actions.includes(a)===(k===N.id),'互动保留 '+k,[seat,label(a)]);
       places.push([seat,k,label(a)])
     }
   }
   function label(a){return typeof a?.label==='function'?a.label():a?.label}
   state.seat=0;place(858,-500,PI/2,0,1.68);
   for(let [x,y,z] of N.stations){
     walk(x,z);discover();check(N.actions.includes(state.nearest),'站位 E',x);
     m=850;discover();check(!N.actions.includes(state.nearest),'白天无提示',x);
     m=1220;discover();if(!N.actions.includes(state.nearest))continue;
     const old={...P};interact();check(Trips.active?.kind===N.id,'步道入场',x);
     for(let key of ['KeyC','KeyQ','KeyF','KeyC']){
       Trips.press(key);Trips.tick(.046);Trips.lens(state.time,.046);actorsUpdate(state.time,.046);Trips.cast(state.time,.046);
       check([...cam.position.toArray(),...cam.quaternion.toArray()].every(Number.isFinite),'观赏镜头',x);
       if(key==='KeyQ')check(partnerModels[state.seat].root.visible,'合影视角',x)
     }
     Trips.press('KeyE');check(!Trips.active&&hypot(old.x-P.x,old.z-P.z,old.y-P.y)<.01&&!blocked(P.x,P.z,P.y),'退场复位',x)
   }
   check(pics===N.stations.length,'照片回调',pics);
   for(let x of [1092,1114,1092,1025,902,858])walk(x,-500);
   m=600;warpTo(N.id,{silent:true});discover();check(!N.actions.includes(state.nearest),'白天地图');
 }finally{
   quit();Object.defineProperty(IslandClock,'visual',saved.visual);Trips.snapshot=saved.shot;
   state.seat=saved.seat;state.peer=saved.peer;state.started=saved.started;state.joined=saved.joined;
   state.time=saved.time;sound.enabled=saved.enabled;let p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 return JSON.stringify({cases,failed,sampled,pics,levels,places})
})()
