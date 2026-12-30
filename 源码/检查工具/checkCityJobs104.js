// Disposable account only. Four different task interfaces, real inputs,
// shared wallet journal, and one repeat inside the collection interval.
(async()=>{
 const ret={failed:[],rows:[],earnings:0,repeated:0};
 if(!Citizen.ready)await Citizen.init();
 const before=Citizen.profile;
 if(!before.guest||Citizen.online||Object.keys(before.cooldowns).length)throw Error('请在没有领取记录的全新离线临时访客下测试。');
 const check=(v,...message)=>{if(!v)throw Error(JSON.stringify(message))};
 const press=k=>Trips.press(k);
 const enter=(point,kind)=>{
   if(Trips.active)Trips.leave(true);
   const {x,z,y}=point;
   check([x,z,y].every(Number.isFinite),'site',kind,point);
   place(x,z,point.yaw??0,point.pitch??-.05,y);
   moveView(state.time,.08);
   for(const f of ticks)f(state.time,.016);
   discover();
   const selected=state.nearest;
   check(selected,'prompt',kind);
   interact();check(Trips.active?.kind===kind,'interaction',kind,selected?.label,Trips.active?.kind,state.modal);
   return selected.label
 };
 async function run(id,which,job){
   if(Trips.active)Trips.leave(true);
   const cost=Citizen.catalog.jobs[id],p=Citizen.profile;
   try{
     const desk=await job();
     await Citizen.refresh();
     const q=Citizen.profile,delta=q.cash-p.cash;
     ret.rows.push({id,desk,delta,bank:q.bank-p.bank,n:q.quests[id]});
     ret.earnings+=delta;
     check(q.bank===p.bank&&delta===cost.reward,'pay',id,delta);
     check(q.quests[id]===1&&q.ledger[0].label.includes(cost.name),'journal',id);
     check(q.cooldowns[id]>Citizen.now(),'timer',id)
   }catch(error){ret.failed.push([id,which,String(error).slice(0,210)])}
   finally{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet()}
 }
 await run('cityCounter','政府大厅',async()=>{
    const f=TwinOffices104.floors.find(o=>o.id==='citybay_twin-A-2');
    const label=enter(f.office,'twinOffice104');
    for(let stage=0;stage<3;stage++){
      const j=TwinDesk104.sheetFor(f,stage);
      if(!stage){
         const wrong=(j.index+1)%3;
         for(let i=0;i<wrong;i++)press('KeyD');press('Space');
         await Citizen.refresh();check(Citizen.profile.cash===before.cash,'wrong answer');
         press('KeyA')
      }else for(let i=0;i<j.index;i++)press('KeyD');
      press('Space')
    }
    return label
 });
 const ferry=()=>{
    const f=RiverOffices104.records.find(o=>o.id==='A6');
    const label=enter(f.tasks.find(a=>a.key==='desk'),'riverOffice104');
    const p=Trips.active.problem;
    for(let i=0;i<p.count&&p.x!==p.tx;i++)press('KeyD');
    for(let i=0;i<p.other&&p.y!==p.ty;i++)press('KeyQ');
    press('Space');check(p.done,'match');return label
 };
 await run('cityFerry','水上交通',ferry);
 try{
    const p=Citizen.profile;ferry();await Citizen.refresh();
    check(Citizen.profile.cash===p.cash&&Citizen.profile.quests.cityFerry===1,'extra pay');
    ret.repeated=1
 }catch(error){ret.failed.push(['repeat',error.message])}
 await run('cityLab','云翼科技',async()=>{
    const f=PodiumOffices104.directory().find(o=>o.id==='citywork_podium_A_6');
    const label=enter(f.desk,'office104');
    for(let i=0;i<12&&!$('sessionHint').textContent.includes('已分配');i++){press('KeyA');press('KeyE')}
    return label
 });
 await run('cityTour','沿岸旅行社',async()=>{
    const f=TowerKits104.records.find(o=>o.key==='studio-step-30-2');
    check(f&&f.id===5,'studio',f?.id);
    const label=enter(f.actions.find(a=>a.action==='lab'),'townSeat');
    // Rotating and swapping generates all three-stop permutations.
    const walk=[[],['KeyQ'],['KeyQ','KeyQ'],['KeyC'],['KeyC','KeyQ'],['KeyC','KeyQ','KeyQ']];
    for(const seq of walk){
       press('KeyR');for(const k of seq)press(k);press('Space');Trips.tick(.016);
       if($('sessionHint').textContent.includes('测算通过'))break
    }
    return label
 });
 ret.cash=Citizen.profile.cash;
 return ret
})()
