(async()=>{
 let bad=[],checks=0;
 const check=(ok,...m)=>{checks++;if(!ok&&bad.length<34)bad.push(m)};
 const C=CivicQuarter10;
 const lanes=Crowd10.survey().filter(([i,x,z,to])=>to?.startsWith('hoodTide'));
 check(lanes.length>=60,'lanes',lanes.length);
 for(let a of lanes)check(a[4],'lane',...a);
 const present=(b,i=0)=>{
   const [x,y,z]=b.locations[i].loc;
   place(x,z,0,-.071,y);discover();
   const a=state.nearest;
   if(!a||!C.actions.includes(a))throw Error(b.id+' no action '+i);
   a.fn();
 };
 const log=[];
 for(const b of C.sites){
   for(let [i,y] of b.floorsY.entries()){
     present(b,i);const title=$('heading').textContent;
     log.push([b.id,i,title]);
     if(b.locations[i].shop){
       check(Shopfront10.session&&!state.modal&&!!civicSpec.items[Shopfront10.selection.key],'商品未显示',b.id,i)
     }else check(state.modal&&title,'no menu',b.id,i);
     check(location10(P.x,P.y,P.z).includes((i+1)+'F'),'hud',b.id,i);
     if(Trips.active)Trips.leave(true);if(state.modal)closeSheet()
   }
   showMap(b.poi);check(state.modal==='map','map',b.poi);closeSheet()
 }
 const initial=Citizen.profile.cash;
 const had=Citizen.profile.inventory.meal||0;
 present(C.sites.find(b=>b.id==='cook'));
 for(let i=0;i<12&&Shopfront10.selection?.key!=='meal';i++)Trips.press('KeyD');
 check(Shopfront10.selection?.key==='meal','挑选便当');Trips.press('KeyE');
 for(let i=0;i<45&&Life9.pending;i++)await new Promise(r=>setTimeout(r,11));
 check(Citizen.profile.cash===initial-civicSpec.items.meal.price&&Citizen.profile.inventory.meal===had+1,'purchase',initial,Citizen.profile.cash);
 Trips.leave(true);
 const chair=C.actions.find(a=>String(a.label).includes('廊下小坐'));
 place(chair.x,chair.z,0,0,chair.y);discover();state.nearest?.fn();check(Trips.active?.kind==='civicSeat','seat');
 Trips.leave(true);check(!blocked(P.x,P.z,P.y)&&abs(P.x-chair.x)<.1,'rise');
 const old=Trips.book.photos.length;
 present(C.sites.find(b=>b.id==='design'),7);$('cqInk').click();$('cqSail').click();$('cqSave').click();
 check(Trips.book.photos.length===Math.min(10,old+1)&&Trips.book.photos[0]?.name.includes('版画'),'album');
 const active=[];
 for(let pos of [[307,3.1,-418],[343,9,-460],[260,4,-448],[156,3,-443],[-722,3,-470]]){
   cam.position.set(...pos);cam.lookAt(319,3,-450);
   C.update(cam,2,true);active.push([pos,C.stats()])
 }
 check(active.at(-1)[1].draws===0,'cull');
 return {checks,bad,lanes:lanes.length,log,active}
})()
