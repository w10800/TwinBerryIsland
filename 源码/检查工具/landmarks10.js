(()=>{
 // Exercise the offline photo links without launching a fresh WebGL
 // context for every caption. Include the non-photo landmarks as well.
 const original=location.hash,home={...P},failed=[];
 const check=(value,...data)=>{if(!value&&failed.length<20)failed.push(data)};
 let stops=0,views=0;
 const hash=tag=>history.replaceState(null,'',tag);
 const priorSeat=state.seat;
 try{
   state.seat=0;state.peer=null;
   for(let k of atlasOrder){
      const landing=warpSite(k);check(!!landing,'missing',k);
      if(!landing)continue;
      hash('#place='+encodeURIComponent(k));
      Lookout.show();stops++;
      check(hypot(P.x-landing.x,P.y-landing.y,P.z-landing.z)<.05,'location',k);
      check(!blocked(P.x,P.z,P.y)&&!state.modal,'access',k);
      const label=({starLens100:'望星湖',skipStone100:'镜山湖',azureBridge:'高廊',azureDeck:'露台',grottoPool:'天光潭'})[k];
      if(label)check(location10(P.x,P.y,P.z).includes(label),'label',k)
   }
   const last={...P};
   for(let bad of ['peer','pin','__proto__','constructor','not_a_site']){
      hash('#place='+bad);Lookout.show();
      check(hypot(P.x-last.x,P.y-last.y,P.z-last.z)<.001,'invalid redirect',bad)
   }
   for(let k=0;k<Lookout.stations.length;k++){
      const [name,dest]=Lookout.stations[k];
      Lookout.start();Trips.press('KeyR');const b=$('choice'+k);
      check(b?.textContent.includes(name),'station label',name);
      b?.click();check(Trips.active?.id===k&&!state.modal,'choose',name);
      Trips.lens(state.time,.016);
      check(cam.position.toArray().every(Number.isFinite)&&cam.fov>18,'camera',name);
      const p=warpSite(dest);Trips.press('KeyQ');
      check(p&&!Trips.active&&hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.05,'visit',name);
      views++
   }
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   hash(original||'#');place(home.x,home.z,home.yaw,home.pitch,home.y);state.seat=priorSeat
 }
 return {stops,views,failed}
})()
