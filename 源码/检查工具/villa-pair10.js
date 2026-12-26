(()=>{
 let pairs=0,checks=0,errors=[];state.joined=true;state.started=true;sound.enabled=false;state.third=true;
 const expect=(v,key)=>{checks++;if(!v)errors.push(key)};
 for(let [id,h] of Object.entries(Villa10.homes)){
  for(let f of h.actions.filter(v=>['bed','sofa','lounger','sunset'].includes(v.key))){
   const origin=local(byId[id],f.x,f.z),seats=[];
   for(let i of [1,0]){
    state.peer=null;state.seat=i;clearKeys();place(...origin,0,0,f.y);discover();interact();
    if(!Trips.active){errors.push(id+' no session');break}
    for(let j=0;j<24;j++)Trips.tick(1/30);
    const trip=Trips.net();
    expect(trip.kind==='villa10Rest'&&trip.ready,id+' missing packet');
    seats[i]={...P,trip,mode:Trips.active.title,warp:2,speed:0};
    if(i===1){Trips.leave(true);continue}
    state.peer=seats[1];
    moveView(7,.016);actorsUpdate(7,.016);Trips.cast(7,.016);
    let [a,b]=partnerModels.map(m=>m.root);
    expect(a.visible&&b.visible,id+' actor');
    expect(a.position.distanceTo(b.position)>.87,id+' separation');
    expect(abs(a.rotation.x-b.rotation.x)<.01,id+' posture');
    expect(cameraClear(...cam.position.toArray(),.051),id+' camera');
    Trips.leave(true);expect(!solidAtFoot(P.x,P.z,P.y),id+' stand');
    pairs++;state.peer=null
   }
  }
 }
 state.joined=false;state.third=false;state.peer=null;state.seat=0;
 return JSON.stringify({pairs,checks,errors})
})()
