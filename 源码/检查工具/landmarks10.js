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
   const all=new Set(atlasOrder);
   check(all.size===atlasOrder.length,'duplicate destinations');
   for(const id of ['coastAirport10','coastCampus10','coastReef10','riverMarket10','riverJade10','riverRail10','airportGate','airportRailCity','airportRailHall','starLens100','skipStone100'])
      check(all.has(id),'required place',id);
   const dates=[...all].filter(id=>/^dateBay[1-4]$/.test(id));
   const terminals=['busHall104','busHall104Ticket','busHall104Check','busHall104Ops'];
   check(terminals.every(id=>all.has(id)&&entries[id]&&Trips.shortcuts[id]),'汽车总站地址与服务',terminals);
   const airport=AirConcourse104.points;
   check(airport.length===18&&new Set(airport.map(p=>p.id)).size===18&&airport.every(p=>all.has(p.id)&&entries[p.id]&&
      abs(entries[p.id][0]-p.x)<.001&&abs(entries[p.id][1]-p.z)<.001&&abs(entries[p.id][2]-p.y)<.001),'航站楼实际落点');
   check(dates.length===4&&all.size-dates.length-terminals.length-airport.length===682,'约会地图与原有地址',dates.length,all.size);
   for(const id of dates){
      const v=MoonDate103.stations.get(+id.slice(7));
      check(v&&v.title===bySpot(id).name,'指引及场景名称',id)
   }
   for(const room of Azure10.rooms){
      check(all.has(room.id)&&bySpot(room.id)?.name.includes((room.floor+1)+'F'),'楼层入口',room.id);
      const [x,z,y]=entries[room.id];
      check(abs(Azure10.west.level[room.floor]-y)<.005&&location10(x,y,z).includes(room.name),'楼层',room.id)
   }
   for(const stop of [...RiverRide10.stations,...CoastRide10.stations]){
      check(location10(stop.x,stop.y,stop.z).includes(stop.name),'车站',stop.id)
   }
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
      check(cam.position.toArray().every(Number.isFinite)&&cam.fov>18&&Scope104.ratio===0,'camera',name);
      const p=warpSite(dest);Trips.press('KeyQ');
      check(p&&!Trips.active&&hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.05,'visit',name);
      views++
   }
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   hash(original||'#');place(home.x,home.z,home.yaw,home.pitch,home.y);state.seat=priorSeat
 }
 return {stops,expected:atlasOrder.length,views,failed}
})()
