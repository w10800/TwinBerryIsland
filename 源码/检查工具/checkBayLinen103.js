(()=>{
 // Run through the existing QA harness on an idle offline guest page.
 // No game frames, account changes or time controls are invoked here.
 const G=Gateway10,d=Object.getOwnPropertyDescriptor(Citizen,'profile'),me=Citizen.profile;
 if(!d?.configurable||Citizen.online||!me?.guest||me.hotel||Trips.active||state.joined||state.modal||state.ride||state.boat)
    throw Error('请在空闲的离线初始访客页使用。');
 const out={rooms:0,walks:0,entered:0,returned:0,expired:0,failed:[]};
 const old={...P},camera=cam.clone(),flags={third:state.third,time:state.time,peer:state.peer,nav:state.nav,seat:state.seat};
 const t=(ok,...more)=>{if(!ok&&out.failed.length<24)out.failed.push(more);return ok};
 let card=null;
 try{
   introDone();clearKeys();stopMotion();state.peer=null;state.third=false;
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...me,hotel:card})});
   for(const r of G.rooms){
      const a=G.actions.find(e=>e.label==='床头旅钟 · 查看岛时'&&Math.abs(e.y-r.y)<.02);
      if(!t(a,'缺少旅钟',r.code))continue;
      card={id:r.id,room:r.room,until:Citizen.now()+720};
      if(!t(G.enterHotel(r.id,r.n),'办理过的房间无法进入',r.code))continue;
      out.rooms++;
      place(r.bed.x,r.bed.z,r.bed.yaw,r.bed.pitch,r.y);discover();
      t(state.nearest?.label==='套房 · 休息与灯光','床侧原入口',r.code,state.nearest?.label);
      let good=true;
      for(let j=1;j<=23;j++){
         const u=j/23;
         if(!traverseGround(r.bed.x+(a.x-r.bed.x)*u,r.bed.z+(a.z-r.bed.z)*u)){good=false;break}
      }
      if(!t(good,'床侧到右柜',r.code,P.x,P.z))continue;
      out.walks++;P.yaw=0;P.pitch=-.83;discover();
      if(!t(a===state.nearest,'柜前入口',r.code,state.nearest?.label))continue;
      interact();
      if(!t(Trips.active?.kind==='rest9','读表',r.code))continue;
      out.entered++;
      Trips.tick(.033);Trips.lens(state.time,.033);
      t($('sessionData').textContent.includes(IslandClock.time(IslandClock.minutes)),'岛时不符',r.code);
      Trips.look(.36,.13);Trips.lens(state.time,.033);
      t(G.roomHere(cam.position.x,r.y,cam.position.z)===r,'读表越界',r.code);
      Trips.press('KeyE');
      if(t(!Trips.active&&Math.hypot(P.x-a.x,P.z-a.z)<.02,'返回位置',r.code))out.returned++;
      discover();interact();
      if(!t(Trips.active?.kind==='rest9','再次读表',r.code))continue;
      card=null;Trips.tick(.033);
      if(t(!Trips.active&&!a.when(),'到期',r.code))out.expired++;
      if(Trips.active)Trips.leave(true)
   }
   t(out.expired===16,'覆盖不足',out.expired);
   t(Citizen.profile.cash===me.cash&&!me.hotel,'访客账户发生变化')
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   Object.defineProperty(Citizen,'profile',d);place(old.x,old.z,old.yaw,old.pitch,old.y);
   Object.assign(state,flags);cam.copy(camera);cam.updateMatrixWorld(true);discover()
 }
 return out
})()
