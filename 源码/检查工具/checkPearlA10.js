// Run in a disposable, idle solo game after boot. No purchase, time changes
// outside the test clock, screenshots, inventory writes or session networking.
(()=>{
 const lots=PearlBanks10.lots.filter(q=>q.group==='A'||q.group==='C');
 const failed=[],stats={walked:0,street:0,entered:0,lifts:0,frames:0,workshops:0,products:0,views:0,crossings:0,wait:0};
 if(lots.length!==12||Trips.active||state.peer||state.modal||state.travel||state.ride||state.boat||dialogueNPC||state.airborne)throw Error('需要空闲的单人步行测试页，加载 A/C 两组地块');
 const pose={...P},saved={time:state.time,started:state.started,third:state.third,nav:state.nav,localAvatar:state.localAvatar};
 const cp=cam.position.clone(),cq=cam.quaternion.clone(),fov=cam.fov,oldSound=sound.enabled;
 const wanted=[...keys],sx=stick.x,sy=stick.y;
 const ensure=(ok,msg)=>{if(!ok)throw Error(msg+' @ '+[P.x,P.y,P.z].map(x=>x.toFixed(3)).join(','))};
 const summary=[];
 try{
   clearKeys();state.started=true;state.third=false;state.nav='';sound.enabled=false;
   for(const lot of lots){
     const {id,at,group,index}=lot;
     let phase='street';
     const floors=(group==='A'?[4,7,5,6,9,4]:[7,11,5,9,6,13])[index]+1;
     const walk=(x,z)=>{
       const X=P.x,Z=P.z,n=Math.ceil(Math.hypot(X-x,Z-z)/.096);
       for(let i=1;i<=n;i++){
         const u=X+(x-X)*i/n,v=Z+(z-Z)*i/n;
         P.yaw=Math.atan2(x-X,Z-z);
         let moved=false;
         for(let wait=0;wait<144;wait++){
            if(phase==='street'){state.time+=.023;partial9.traffic?.tick(state.time,.023)}
            if(traverseGround(u,v)){moved=true;break}
            const hit=solidAtFoot(u,v,supportAt(u,v,P.y),.266,1.822,false);
            ensure(phase==='street'&&hit==='bus','阻挡 '+(hit?.kind||hit||'地形'));
            stats.wait++
         }
         ensure(moved,'等待过街超时');
         riseAndFall(.013);stats.walked++
       }
     };
     const local=(x,z)=>{const p=at(x,0,z);walk(p.x,p.z)};
     const runPoint=label=>{
       const a=acts.find(a=>(!label||String(a.label).includes(label))&&Math.abs(a.y-P.y)<.093&&Math.hypot(a.x-P.x,a.z-P.z)<.147&&(!a.when||a.when()));
       ensure(a,'缺少交互 '+(label||'工作台'));
       Trips.camera(P.x,P.y+1.623,P.z,-lot.a,-.287);a.fn()
     };
     try{
       const bank=PearlBanks10.banks.find(b=>b.e===lot.e);
       const p=lot.axis?bank.footway(lot.axis):at(0,0,lot.d/2);
       if(lot.crossing)stats.crossings++;
       place(p.x,p.z,-lot.a,-.036,p.y);
       cam.position.set(p.x,p.y+1.629,p.z);
       ensure(!blocked(P.x,P.z,P.y),'街侧站位');
       if(lot.axis){local(0,lot.d/2);stats.street++}
       local(0,1.641);stats.entered++;
       phase='counter';local(-6.53,1.641);runPoint('挑选实物');
       ensure(Trips.active?.kind==='retail10','未进入柜面模式');
       const products=new Set();
       for(let j=0;j<4;j++){
         Trips.tick(.033);Trips.lens(state.time,.033);
         products.add(Trips.active.item.key);Trips.press('KeyD')
       }
       ensure(products.size>=3,'实物缺失');stats.products+=products.size;
       Trips.leave(true);
       phase='studio';local(6.53,1.638);runPoint();
       ensure(Trips.active?.kind==='rest9','未进入工作台');
       Trips.tick(.032);Trips.lens(state.time,.032);
       if(Trips.active.buttons.some(b=>b[0]==='Digit1')){
          for(let k of id==='pbC2'?[2,4,1,3]:id==='pbA5'||id==='pbC4'?[1,2]:[1,3])Trips.press('Digit'+k)
       }else for(let j=0;j<640&&!$('sessionData').textContent.includes('4 / 4');j++){
          Trips.tick(.031);if(j%3===0)Trips.press('Space')
       }
       ensure($('sessionData').textContent.includes('4 / 4'),'无法完成工作台');
       stats.workshops++;Trips.leave(true);local(0,1.638);local(0,-3.213);
       for(let i=0;i<floors;i++){
         const to=(i+1)%floors;phase='lift '+(i+1)+'→'+(to+1);
         runPoint('观景梯');
         const button=$('choice'+to);ensure(button,'选层按钮缺失');button.click();
         const trip=Lift10.state;
         ensure(trip?.from===i+1&&trip?.to===to+1,'发车楼层不符');
         let steps=0,cruise=false;
         while(Lift10.active&&steps++<1000){
           state.time+=.041;Trips.tick(.041);stats.frames++;
           if(steps%13===1&&Trips.active)Trips.lens(state.time,.041);
           if(trip.phase==='cruise')cruise=true
         }
         const dest=trip.stops[to];
         ensure(trip.finished&&cruise&&!Trips.active&&!blocked(P.x,P.z,P.y)&&Math.abs(dest.y-P.y)<.07,'未能安全出梯');
         stats.lifts++;
         if(to===floors-1){
           phase='deck';local(0,4.13);runPoint('望远镜');Trips.tick(.04);Trips.press('KeyQ');Trips.lens(state.time,.04);
           ensure(Trips.active&&cam.position.toArray().every(Number.isFinite),'观景相机');
           stats.views++;Trips.leave(true);local(0,-3.213)
         }
       }
       phase='exit';local(0,lot.d/2);
       summary.push({id,floors,products:[...products]})
     }catch(e){
       failed.push({id,phase,reason:e.message});
       if(Trips.active)Trips.leave(true);
       if(state.modal)closeSheet()
     }
   }
 }finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   place(pose.x,pose.z,pose.yaw,pose.pitch,pose.y);
   Object.assign(state,saved);sound.enabled=oldSound;
   cam.position.copy(cp);cam.quaternion.copy(cq);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   clearKeys();for(const k of wanted)keys.add(k);stick.x=sx;stick.y=sy;optics.reset()
 }
 return {failed,stats,summary}
})()
