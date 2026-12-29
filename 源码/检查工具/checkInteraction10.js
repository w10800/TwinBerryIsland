(()=>{
 // Local offline QA page, with the real floor grid, prompt registry and
 // animated public doors. No shop purchase, construction or save.
 if(state.joined||state.modal||state.travel||state.ride||Trips.active||dialogueNPC)return {failed:['请在离线测试页内静止验收']};
 const old={...P},saved={...state},eye=cam.position.clone(),mute=sound.enabled,seen=state.seen;
 const actor=people.find(n=>n.type==='guide'),said=actor.said;
 const failed=[],groups={},notes=[],check=(v,key,...detail)=>{
   groups[key]=(groups[key]||0)+1;if(!v&&failed.length<32)failed.push([key,...detail])
 };
 const prompt=()=>typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label||'';
 const face=(x,z)=>Math.atan2(x-P.x,P.z-z);
 const put=(p,yaw=0)=>{place(p.x,p.z,yaw,-.05,p.y);cam.position.set(p.x,p.y+1.59,p.z)};
 const action=$('action'),playerLabel=action.lastElementChild.textContent,hide=action.hidden;
 const plates=bounds.length,count=acts.length;
 try{
   Object.assign(state,{started:true,peer:null,nav:'',airborne:false,boat:false,seen:new Set(seen)});
   sound.enabled=false;
   put(actor);actorsUpdate(state.time,.016);
   const a=actor.act;
   let direction=null;
   for(let i=0;i<24;i++){
      const t=i*PI/12;
      const p=safeSite(a.x+sin(t)*1.53,a.z+cos(t)*1.53,a.y,false,.25);
      if(!p)continue;
      put(p);P.yaw=face(a.x,a.z);discover();
      if(state.nearest===a){direction=P.yaw;break}
   }
   check(direction!=null,'guide',prompt(),a.label);
   if(direction!=null){
      notes.push(['guide',P.x,P.y,P.z,direction]);
      const pitch=P.pitch,point={...P};
      for(const d of [-PI,-1.34,1.39,PI]){
         P.yaw=direction+d;discover();check(state.nearest!==a,'back',d,prompt())
      }
      P.yaw=direction;
      for(const t of [-1.25,1.23]){
         P.pitch=t;discover();check(state.nearest!==a,'pitch',t,prompt())
      }
      P.pitch=pitch;discover();check(state.nearest===a,'front',prompt());
      P.yaw+=PI;interact();
      check(!dialogueNPC&&!state.nearest&&action.hidden,'turnAtPress',prompt());
      P.yaw=direction;
      const pane=(u,h,kind,run)=>{
         const drop=liveBlock(P.x+(a.x-P.x)*u,P.z+(a.z-P.z)*u,2.7,.0017,-direction/rad+23.91,
            a.y-.03,a.y+h,kind);
         try{run()}finally{drop()}
      };
      for(const u of [.071,.236,.439,.713,.883]){
         discover();check(state.nearest===a,'reacquire',u,prompt());
         pane(u,2.37,'glass',()=>{
            interact();check(!dialogueNPC&&!state.nearest&&action.hidden,'glassAtPress',u);
            if(dialogueNPC)closeTalk();
            discover();check(state.nearest!==a,'glass',u,prompt())
         })
      }
      pane(.44,.96,'counter',()=>{discover();check(state.nearest===a,'overTill',prompt())});
      const priority=R8.action(P.x,P.y,P.z,1.41,'测试柜台',()=>{},undefined,.4);
      try{discover();check(state.nearest===priority,'priority',prompt())}
      finally{acts.splice(acts.indexOf(priority),1)}
      discover();P.x+=7.43;interact();
      check(!dialogueNPC&&!state.nearest&&action.hidden,'walkAtPress');
      Object.assign(P,point);discover();interact();check(dialogueNPC===actor,'talk',prompt());
      if(dialogueNPC)closeTalk()
   }
   const doors=Doors10;
   for(const r of [doors.byId.get('mallSouth'),doors.all.find(v=>v.kind==='street')]){
      check(!!r,'gateReady');
      if(!r)continue;
      const saved=r.open;
      function sight(u){
         const a=doors.coord(r,u,r.track+.76,1.443),b=doors.coord(r,u,r.track-.84,1.49);
         return Interaction10.clear(a.x,a.y,a.z,b.x,b.y,b.z)
      }
      try{
         r.open=0;check(!sight(.241),'gateClosed',r.id);
         r.open=.38;check(sight(.153)&&!sight(r.half*.78),'gatePartial',r.id);
         r.open=1;check(sight(.18)&&sight(-r.half*.74),'gateOpen',r.id);
         check(!sight(r.half+.27),'gatePocket',r.id)
      }finally{r.open=saved}
   }
   const b=Boroughs10.areas.find(q=>!q.marine&&q.buildings.length)?.buildings[0];
   check(!!b,'streetReady');
   if(b){
      const r=doors.byId.get('street'+b.index);
      const p=doors.coord(r,0,1.48),door=doors.coord(r,0,0);
      put(p);P.yaw=face(door.x,door.z);discover();
      check(prompt().includes('店铺与楼层'),'directory',b.name,prompt());
      P.yaw+=PI;discover();
      check(!prompt().includes('店铺与楼层'),'directoryBack',b.name,prompt());
      put(b.at(5.3,-4.63,b.F));discover();
      check(prompt().includes('电梯'),'lift',b.name,prompt())
   }
   // Slot opening, public nameplate, centre survey mark and the old
   // 11.28 m disk. Test each offset used by the two arrival seats.
   for(const id of ['B01','B05','A01','C05']){
      const slot=Land9.ids[id],inward=slot.f>0?0:PI;
      const matches=()=>prompt().startsWith(id+' · ');
      for(const seat of [0,1]){
         const site=warpSite(slot.site,seat);
         check(!!site,'arrival',id,seat);if(!site)continue;
         put(site,site.yaw);P.pitch=site.pitch;discover();
         check(matches(),'entry',id,seat,prompt());
         P.yaw+=PI;discover();check(!matches(),'entryBack',id,seat,prompt());
      }
      const near=slot.pos(-11.12,14.31);
      put(near,inward);discover();check(matches(),'post',id,prompt());
      P.yaw+=PI;discover();check(!matches(),'postBack',id,prompt());
      if(!Land9.buildings.has(id)){
         put(slot.pos(0,0),inward);discover();check(matches(),'centre',id,prompt());
         for(const [u,v] of [[0,7.56],[8,0],[0,-7.63],[-8,2.2]]){
            put(slot.pos(u,v));P.yaw=face(slot.x,slot.z);discover();
            check(!matches(),'notWholeLot',id,u,v,prompt())
         }
      }
      put(slot.base,inward);discover();
      if(matches()){
         P.x+=8.22;interact();
         check(!state.modal&&!state.nearest&&action.hidden,'lotAtPress',id,prompt());
         if(state.modal)closeSheet()
      }
      put(slot.base,inward);discover();put(slot.pos(9,2));
      check(!state.nearest&&action.hidden,'warpClears',id)
   }
   check(plates===bounds.length&&count===acts.length,'cleanup',plates,bounds.length,count,acts.length)
 }finally{
   if(dialogueNPC)closeTalk();
   sound.enabled=mute;actor.said=said;put(old,old.yaw);Object.assign(P,old);
   const now=state.warp;Object.assign(state,saved,{warp:now});cam.position.copy(eye);
   actorsUpdate(state.time,0);action.hidden=hide;action.lastElementChild.textContent=playerLabel
 }
 return {failed,checks:Object.values(groups).reduce((s,n)=>s+n,0),groups,notes}
})()
