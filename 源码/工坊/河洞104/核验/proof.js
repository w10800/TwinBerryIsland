function stats(){
 const G=Grotto10,K=Karst10;return {heights:[-1198,-1187,-1178,-1170,-1165,-1158].map(x=>[x,...[-729,-725,-721,-718,-714,-708].map(z=>+Massif.height(x,z).toFixed(2))]),path:G.path.length,entries:G.picks.map(r=>G.path.byX(r.x)),d:K.route.length}
}
function shot(name,type,d,night=0,pan=0,tilt=0,from=0,q=2,view=0,t=17,still=true){
 if(Trips.active)Trips.leave();
 state.time=t;waveTime.value=t;window.tier=q;nightMix.value=night;
 ren.info.reset();const start=performance.now();
 if(type==='K'){
   const K=Karst10,o=K.stops[from];place(o.x,o.z,o.yaw,-.106,o.y);
   const s=K.start(from);
   Object.assign(s,{mode:1,gear:4,hold:1,d:from?K.route.length-d:d,speed:0,view,follow:+(view===1),prow:+(view===2),pan,tilt});
   s.tick(0);s.lens();s.cast(t);
   K.graphics.render(still,d,1)
 }else if(type==='R'){
   const s=River.start(from);
   Object.assign(s,{d,angle:pan,tilt,v:0,...(view===2?{mark:7,mode:1,open:1}:{})});
   s.tick(0,{h:0,v:0});s.lens();s.draw(still)
 }else{
   if(type==='G'){
     const p=Grotto10.path.byX(d),site=Grotto10.picks.find(p=>p.x===d);
     const a=site&&view===0?Grotto10.path.at(p.d,site===Grotto10.picks[1]?(pan>0?1.568:-1.568):-site.side*.36):p;
     Trips.camera(a.x,a.y+(site&&view===0?d===-1178?1.686:1.721:1.63),a.z,Grotto10.path.heading(p.d)+pan,tilt,67)
   }else{
     const s=Karst10.stops[from];
     Trips.camera(s.x,s.y+1.69,s.z,s.yaw+pan,tilt,66)
   }
   for(const cb of detailCallbacks)cb(cam,q,true);
   ren.render(scene,cam)
 }
 const image=canv.toDataURL('image/jpeg',.935);
 return {name,type,d,night,q,t,pan,tilt,from,view,eye:cam.position.toArray(),yaw:-cam.rotation.y,pitch:cam.rotation.x,bank:cam.rotation.z,fov:cam.fov,calls:ren.info.render.calls,tri:ren.info.render.triangles,ms:performance.now()-start,image}
}
async function measure(){
 const memory=()=>[ren.info.memory.geometries,ren.info.memory.textures,ren.info.programs.length];
 const round=x=>Math.round(x*100)/100;
 function fromEast(d){
   const s=Trips.active;
   Object.assign(s,{mode:1,d,gear:4,hold:0,speed:19.977,view:0,pan:.26,tilt:.196,follow:0,prow:0});
   s.tick(0);s.lens();s.cast(state.time);
   ren.info.reset();Karst10.graphics.render(false,d,1)
 }
 let first=performance.now();
 {
   const K=Karst10;
   if(Trips.active)Trips.leave();
   K.start(0);
   first=round(performance.now()-first);
 }
 const r={startMs:first,draw:[],cycles:[]},gl=ren.getContext();
 const pixel=new Uint8Array(4);
 function finish(){gl.readPixels(448,252,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)}
 for(const tier of [0,1,2]){
    window.tier=tier;
    for(const d of [302,442,810]){state.time+=.14;fromEast(d);finish()}
    const frames=[],calls=[],tris=[];
    for(let i=0;i<60;i++){
       const t=performance.now();state.time+=.08;
       fromEast([302,442,810][i%3]+.14*i);
       finish();frames.push(performance.now()-t);calls.push(ren.info.render.calls);tris.push(ren.info.render.triangles)
    }
    frames.sort((a,b)=>a-b);
    r.draw.push({tier,n:frames.length,median:round(frames[30]),p95:round(frames[56]),meanCalls:round(calls.reduce((a,b)=>a+b)/calls.length),meanTriangles:Math.round(tris.reduce((a,b)=>a+b)/tris.length)})
 }
 Trips.leave();
 for(let round=0;round<3;round++){
    Karst10.start(0);
    for(let d of [25,83,125,194,235,298,353,402,442,494,562,636,696,748,810,860,899]){state.time+=.13;fromEast(d);finish()}
    Trips.leave();
    r.cycles.push(memory())
 }
 return r
}
