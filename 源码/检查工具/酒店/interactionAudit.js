
(()=>{
 const result=[],bad=[],R=Resort9;
 const p=Citizen.profile,saved=Object.getOwnPropertyDescriptor(Citizen,'profile'),origin={...P};
 let hotel=null;
 const step=(n=12)=>{for(let i=0;i<n;i++){
   if(Trips.active)Trips.tick(.071);
   R.motion(.071)
 }};
 const assert=(v,k)=>{if(!v)bad.push(k);else result.push(k)};
 const fire=(label,where,idx=0)=>{
   const list=acts.filter(a=>typeof a.label==='string'&&a.label.includes(label)&&where(a));
   const act=list[idx];if(!act){bad.push('no action '+label);return false}
   place(act.x,act.z,PI,-.097,act.y);step();
   if(act.when&&!act.when()){bad.push('condition '+label);return false}
   act.fn();return true
 };
 try{
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...p,hotel})});
   for(let s of R.buildings){
     const h=R.landings.filter(p=>p.id===s.key).sort((a,b)=>a.y-b.y)[0];
     place(h.x,h.z,h.yaw,h.pitch,h.y);
     for(let f=1;f<=s.floors;f++){
       R.lift(s.key);
       const b=[...document.querySelectorAll('.outingRows button')].find(row=>row.textContent.trim().startsWith(f+'F'));
       if(!b){bad.push(s.key+' lift absent '+f);closeSheet();continue}
       b.click();waitRide10();const suitable=abs(P.y-R.levels(s,f))<.14&&abs(P.x-s.x)<1.96&&abs(P.z-s.z+10.321)<1.98;
       assert(suitable&&!blocked(P.x,P.z,P.y),s.key+' elevator '+f)
     }
   }
   for(const id of ['tide','dawn','folio','palm','cedar']){
     const r=R.hotelRooms.find(q=>q.block===id);
     hotel={id:r.id,room:r.room,until:Citizen.now()+90};
     const here=a=>R.roomHere(a.x,a.y,a.z)===r;
     if(fire('沏一壶茶',here)){
       Trips.press('KeyE');step(79);
       assert(Trips.active?.stage===3&&r.tea.cup.visible,id+' tea');
       Trips.press('KeyQ');assert(!Trips.active&&!r.tea.cup.visible,id+' end tea')
     }
     if(fire('客房 · 浴室',here)){
       $('choice1')?.click();step();
       assert(r.rain?.visible===true,id+' shower');r.rain.visible=false
     }
     R.enterHotel(r.id,r.n);
     const tap=acts.find(a=>a.label==='套房 · 休息与灯光'&&here(a));
     tap.fn();$('choice2')?.click();step();
     assert(!r.lit&&r.sw.x<.04,id+' lights');
     tap.fn();$('choice3')?.click();step();
     assert(r.closed&&r.sw.y>.95,id+' curtains');
     place(r.x,r.z-7.832,PI,-.05,r.y);step(9);
     assert(r.lock.top<r.y+.02,id+' lock');
     place(r.x,r.z-7.31,0,0,r.y);
     hotel=null;step(3);
     assert(!R.roomHere()&&!blocked(P.x,P.z,P.y)&&r.lock.top>r.y+2,id+' expiry')
   }
   for(let key of ['无边泳池 · 入水','温泉 · 入浴','云泉 · 入浴','海景单车','静修 · 呼吸','林下茶席 · 斟茶','望远镜']){
     if(!fire(key,a=>abs(a.x)>190&&a.y>5))continue;
     if(Trips.active){step(14);assert(Number.isFinite(Trips.active.t),key);Trips.leave(true)}
     else{bad.push('inactive '+key);if(state.modal)closeSheet()}
   }
 }finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();Object.defineProperty(Citizen,'profile',saved);
   place(origin.x,origin.z,origin.yaw,origin.pitch,origin.y)
 }
 return {passed:result.length,bad}
})()
