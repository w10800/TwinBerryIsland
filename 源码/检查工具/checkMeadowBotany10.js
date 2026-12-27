// Evaluate this expression inside an idle, disposable single-player game.
// It uses the actual W motor and the same Trips bindings as keyboard/touch.
(()=>{
 if(Trips.active||state.ride||state.modal||state.travel||state.airborne||state.boat||state.joined||dialogueNPC)throw Error('仅在单机静止、无活动或菜单时验收。');
 const before={...P},near=state.nearest,nav=state.nav,enabled=sound.enabled,started=state.started;
 const report={failed:[],lots:[],segments:0,checks:0,wins:0,steps:0,buttons:0,frames:0};
 const sites=[...MeadowParks10.byId.values()].filter(p=>p.lot.group==='Botany').sort((a,b)=>a.lot.index-b.lot.index);
 function test(v,...tag){report.checks++;if(!v)report.failed.push(tag);return !!v}
 function tick(n=1){
  for(let j=0;j<n;j++){
   Trips.tick(1/60);report.frames++
  }
  Trips.lens(state.time,1/60)
 }
 try{
  sound.enabled=false;state.nav='';state.started=true;clearKeys();
  test(sites.length===5,'站点数',sites.length);
  for(let item of sites){
   const {lot,info,id,at}=item,initial=at(0,0,lot.d*.5),rec={id,title:info.title,goals:[],stages:[]};
   report.lots.push(rec);
   const start=()=>{
    clearKeys();place(initial.x,initial.z,-lot.a,0,initial.y);
    test(!solidAtFoot(P.x,P.z,P.y),id,'入口')
   };
   const walk=(x,z)=>{
    const p=at(x,0,z),dist=()=>Math.hypot(p.x-P.x,p.z-P.z),limit=Math.ceil((dist()+3)*16);
    keys.add('KeyW');
    for(let i=0;i<limit&&dist()>.408;i++){
     P.yaw=Math.atan2(p.x-P.x,P.z-p.z);seek(1/60);report.steps++
    }
    clearKeys();for(let i=0;i<28;i++)seek(1/60);
    report.segments++;
    const d=dist();
    rec.goals.push([x,z,+d.toFixed(3)]);
    return test(d<.476&&Math.abs(P.y-p.y)<.128&&!state.airborne&&!blocked(P.x,P.z,P.y),id,'步行',[x,z],d,P.y)
   };
   const press=key=>{
    const b=Trips.active?.buttons.find(r=>r[0]===key);
    if(!test(b,id,'按钮不存在',key))throw Error('活动提前结束');
    report.buttons++;
    // Alternate keyboard dispatch with the actual generated touch button.
    if(report.buttons%2===0&&b.element?.onclick)b.element.onclick();else Trips.press(key)
   };
   try{
    for(let u of [-1.56,0,1.56])for(let i=0;i<=10;i++){
     const a=at(u,0,lot.d/2-i*.293);
     test(!solidAtFoot(a.x,a.z,a.y),id,'入口带',u,i)
    }
    test(info.actions.length>=1,id,'无动作');
    for(const a of info.actions){
     start();if(!walk(0,lot.d*.5-2.746)||!walk(a.x,a.z))continue;
     const foot={...P};discover();
     if(!test(state.nearest?.label===a.label,id,'E 未命中',state.nearest?.label))continue;
     interact();let s=Trips.active;
     if(!test(s?.botany===lot.id,id,'启动失败'))continue;
     tick(3);
     switch(lot.index){
      case 0:
       press('Digit'+((s.pattern[0]+1)%3+1));test(s.stage===0,id,'错误花材');
       for(let k of s.pattern){press('Digit'+(k+1));tick(28);rec.stages.push(s.stage)}
       break;
      case 1:
       press('Space');test(s.ink===1,id,'换色');press('KeyD');test(!s.stage,id,'反向压印');
       for(let j=0;j<6;j++){press(j%2?'KeyD':'KeyA');tick(8);rec.stages.push(s.stage)}
       tick(38);break;
      case 2:
       press('Space');tick(4);press('Space');test(!s.stage&&!s.pouring,id,'少量重斟');
       press('Space');tick(214);test(!s.stage&&!s.pouring,id,'满溢复位');
       for(let target of s.targets){
        press('Space');for(let j=0;j<233&&s.level<target;j++)tick();
        press('Space');tick(3);rec.stages.push(s.stage)
       }
       break;
      case 3:
       press('Space');test(s.stage===0,id,'框外误判');
       for(let j=0;j<3;j++){
        for(let t=0;t<631&&(!s.aligned||s.cool>0);t++)tick();
        press('Space');tick(3);rec.stages.push(s.stage)
       }
       break;
      case 4:
       for(let j=0;j<3;j++){
        press('Space');tick(35);press('Space');
        test(s.stage===j&&s.carry,id,'异色误判',j);
        press('KeyD');tick(37);press('Space');tick(35);rec.stages.push(s.stage)
       }
       break
     }
     if(test(s.won,id,'未完成',s.stage))report.wins++;
     tick(3);press('KeyR');tick(2);test(!s.won&&s.stage===0,id,'重来');
     press('KeyE');test(!Trips.active&&Math.hypot(P.x-foot.x,P.z-foot.z,P.y-foot.y)<.002&&!blocked(P.x,P.z,P.y),id,'离开落点');
     discover();interact();test(Trips.active?.botany===id,id,'二次启动');
     if(Trips.active)Trips.leave(true);walk(0,lot.d*.5-.361)
    }
   }catch(e){report.failed.push([id,e.message])}
   finally{clearKeys();if(Trips.active)Trips.leave(true)}
  }
 }finally{
  clearKeys();if(Trips.active)Trips.leave(true);
  place(before.x,before.z,before.yaw,before.pitch,before.y);
  sound.enabled=enabled;state.nav=nav;state.nearest=near;state.started=started
 }
 return report
})()
