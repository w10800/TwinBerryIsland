(()=>{
 // Inject into the existing disposable walking-test page. The two trips
 // use the production camera, physics, collisions and touch button handlers.
 const home={...P},oldSeat=state.seat,priorPeer=state.peer,wasOn=sound.enabled;
 const reports=[],failed=[];
 let count=0,walked=0,checks=0;
 sound.enabled=false;state.seat=0;state.peer=null;state.started=true;
 const assert=(condition,id,info=null)=>{
    if(!condition)throw Error(JSON.stringify([id,info,[P.x,P.y,P.z].map(v=>+v.toFixed(3))]));
    checks++
 };
 const stop=()=>{clearKeys();stopMotion()};
 const pose=p=>{stop();place(p.x,p.z,0,0,p.y)};
 function step(){
    state.time+=.0125;
    if(Trips.active)Trips.tick(.0125);else seek(.0125);
    count++
 }
 function walk(p){
    const distance=()=>hypot(p.x-P.x,p.z-P.z);
    const d=distance();
    if(d<.144)return;
    let stuck=0,last=1e9;
    keys.add('KeyW');
    for(let k=0;k<d*34+29&&distance()>.123;k++){
       P.yaw=Math.atan2(p.x-P.x,P.z-p.z);step();
       assert(!blocked(P.x,P.z,P.y),'contact',[p.x,p.z]);
       const l=distance();if(abs(last-l)<.0001){stuck++;if(stuck>10)break}else stuck=0;last=l
    }
    stop();
    const m=(walls.get(locKey(P.x,P.z))||[]).filter(o=>o.top>P.y+.01&&o.bottom<P.y+1.84&&hit(o,P.x,P.z,.411));
    assert(distance()<.239,'walk',[p.x,p.z,p.y,m.slice(0,2).map(o=>[o.kind,o.x,o.z,o.top])]);
    walked++
 }
 function inspect(){
   Trips.lens(state.time,.0125);
   assert(cam.position.toArray().every(Number.isFinite)&&Number.isFinite(cam.fov),'camera')
 }
 try{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   for(let [i,site] of LakeWalk100.sites.entries()){
     const row={id:site.start,length:+site.metres.toFixed(2)};reports.push(row);
     try{
       for(let v of [site.entry,site.station]){
          assert(LakeWalk100.reserved(v.x,v.z,0),'unprotected');
          assert(abs(surfaceAt(v.x,v.z,v.y)-v.y)<.147&&!blocked(v.x,v.z,v.y),'arrival',v.y)
       }
       pose(site.entry);discover();assert(state.nearest===site.guide,'guide');
       const path=site.track.filter((_,k)=>k%5===0);
       let rest=false;
       for(let p of path){
         walk(p);
         if(site.extra&&!rest&&hypot(site.extra.x-P.x,site.extra.z-P.z)<4.936){
            walk(site.extra);discover();interact();assert(Trips.active?.kind==='lakeRest100','belvedere');inspect();
            Trips.press('KeyC');inspect();Trips.press('KeyE');walk(p);rest=true
         }
       }
       if(site.extra)assert(rest,'belvedere route');
       walk(site.track[site.track.length-1]);walk(site.station);
       discover();assert(state.nearest===site.trigger,'trigger',state.nearest?.label);interact();inspect();
       if(!i){
          assert(Trips.active?.kind==='lakeLens100','telescope');
          assert(Scope104.ratio===50&&abs(cam.fov-Scope104.field(50))<.00001,'eyepiece');
          Scope104.set(0);inspect();const initial=cam.fov;
          Trips.press('KeyC');step();inspect();assert(cam.fov<initial,'lens zoom');
          Trips.press('KeyQ');Trips.look(.38,.19);step();inspect();assert(Trips.active.target===1,'sky tracking')
       }else{
          const t=Trips.active;assert(t?.kind==='lakeSkip100','skipping');
          Trips.press('KeyA');Trips.press('KeyA');Trips.press('KeyA');
          for(let j=0;j<36;j++)step();
          Trips.press('Space');
          for(let j=0;j<600&&t.mode===1;j++){step();if(j%8===0)inspect()}
          row.jumps=t.jumps;row.distance=+t.distance.toFixed(2);
          assert(t.mode===2&&t.jumps>=3&&t.distance>17,'skip count',row);
          Trips.press('Space');assert(t.mode===0,'retry');Trips.press('KeyC');inspect()
       }
       Trips.press('KeyE');assert(!Trips.active,'exit');
       for(const p of path.reverse())walk(p);
       assert(hypot(P.x-site.entry.x,P.z-site.entry.z)<.321,'return')
     }catch(e){
        failed.push([site.start,e.message]);stop();if(Trips.active)Trips.leave(true)
     }
   }
 }finally{
    if(Trips.active)Trips.leave(true);
    stop();state.seat=oldSeat;state.peer=priorPeer;sound.enabled=wasOn;place(home.x,home.z,home.yaw,home.pitch,home.y)
 }
 return JSON.stringify({count,checks,walked,reports,failed})
})()
