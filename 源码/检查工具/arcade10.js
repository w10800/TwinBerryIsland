(()=>{
 // Walk each segment with the normal collision solver. Only a failing case
 // is repositioned before the next independent assertion, so the report can
 // locate more than one blocked path in a single run.
 const a=Arcade10,failed=[],services=[],snapshot={...P},peer=state.peer,seat=state.seat,started=state.started;
 const oldClock=state.time,before=sound.enabled,svc=Life9.service;
 const f=n=>+n.toFixed(3),pose=()=>[f(P.x),f(P.y),f(P.z)];
 let steps=0,cases=0,walked=0,metres=0,rides=0,inspected=0;
 function ok(flag,tag,...details){cases++;if(!flag&&failed.length<42)failed.push([tag,...details])}
 function clear(){
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   game.cancelRace?.();clearKeys();state.ride=null;state.nav='';stopMotion()
 }
 function visit(x,z,y=1.84){
    clear();place(x,z,0,-.039,y);for(let i=0;i<4;i++)seek(1/60);
    ok(!solidAtFoot(P.x,P.z,P.y)&&abs(P.y-y)<.26,'起点实体',x,y,z,pose())
 }
 function walk(x,z,y=1.84,name='步行'){
    const n=hypot(P.x-x,P.z-z),at=pose();
    if(n<.049)return;
    P.yaw=bearing(x,z);keys.add('KeyW');
    let stuck=0,step=1/120;
    for(let k=0;k<120*(n/5.5+.65);k++){
       const p={...P};seek(step);state.time+=step;steps++;
       if(hypot(P.x-x,P.z-z)<.058)break;
       if(hypot(P.x-p.x,P.z-p.z)<.0001)stuck++;else stuck=0;
       if(stuck>9)break
    }
    clearKeys();stopMotion();walked++;
    const pass=hypot(P.x-x,P.z-z)<.177&&abs(P.y-y)<.199;
    if(!pass){
      let fx=P.x+.079*sin(P.yaw),fz=P.z-.079*cos(P.yaw),H=surfaceAt(fx,fz,P.y),r=solidAtFoot(fx,fz,max(H,P.y));
      ok(false,name,at,[f(x),f(y),f(z)],pose(),f(H),r?.kind||r,r?.x,r?.z);
      place(x,z,P.yaw,0,y)
    }else{ok(true);metres+=n}
 }
 function target(match){
    discover();
    const v=state.nearest,s=typeof v?.label==='function'?v.label():v?.label;
    ok(!!s?.includes(match),'提示',match,s,pose());
    return v
 }
 try{
   Guests9.clear();state.peer=null;state.started=true;sound.enabled=false;
   Life9.service=k=>{services.push(k)};
   const line=a.axis;
   // Continue an old route all the way to the open-air mall.
   visit(-211.8,2.945,1.998);walk(-219,4.541,1.998);
   for(let [x,z] of a.canal)walk(x,z,1.925,'拂水桥');
   walk(-226.46,-59.81);walk(-232.42,-59.81);walk(-232.42,-83.6);
   walk(-246.392,-84.702);walk(-246.392,-87.63);
   for(let X of [-267,-282,-306,-326,-345,-360,-366.377])walk(X,-87.63);
   for(let x of [-368,-282]){
      visit(x,-76.374);walk(x,line,8.04,'外梯上楼');walk(x,-76.374,1.84,'外梯下楼')
   }
   visit(-395.83,line,8.04);
   for(let x of [-383,-368,-326,-282,-267,-253.221,-395.883])walk(x,line,8.04,'空中市廊')
   for(let s of a.stores){
      let {x,z,d}=s;
      visit(x,z-d/2-3);walk(x,z);walk(x,z+d/2+2.371);walk(x,z+1.932);
      walk(x-4.469,z+1.932);target(s.name)?.fn?.();
      const session=Shopfront10.session;
      ok(session&&session.table.name.includes(s.name)&&!state.modal,'商店功能',s.name,session?.table.id);
      if(session){
        services.push(session.table.id);
        ok(!!civicSpec.items[session.item.key],'柜面商品',session.item.key);
        Trips.leave(true)
      }
      walk(x,z+1.932);walk(x,z-d/2-3)
   }
   for(let [t,v] of a.lots.entries()){
      const {x,z,levels}=v;
      for(let n of [0,1]){
        let q=levels[n],Z=n===0?q.door+4.344:line;
        visit(x,Z,q.y);walk(x,z-1.396,q.y,'正门到电梯');target('电梯');walk(x,Z,q.y,'从门厅到街上')
      }
      for(let seatID of [0,1]){
         state.seat=seatID;
         visit(x+(seatID===1?.645:-.645),z-1.63,levels.at(-1).y);
         for(let [n,q] of levels.entries()){
            ok(a.go(t,n),'电梯拒载',v.name,n,seatID);
            waitRide10(true);rides++;
            const double=seatID===0?1:-1;
            const u=safeSite(x+double*.66,z-1.63,q.y,false,1.2,P);
            ok(abs(P.y-q.y)<.085&&!solidAtFoot(P.x,P.z,P.y)&&u&&hypot(u.x-P.x,u.z-P.z)>1.15,'双席电梯',v.name,n,seatID,pose());
            target('电梯');
            walk(x,z+1.325,q.y,'中轴');
            walk(x,z+(n===v.n-1?q.d/2+q.z-z-1.19:6.786),q.y,'通向海景');
            walk(x,z-1.599,q.y,'返回电梯');
            if(seatID===0&&!q.top&&n>1){
              for(let theta=0;theta<144;theta+=3){
                const angle=theta/144*TAU;
                const rr=q.r;
                let dx=cos(angle),dz=sin(angle);
                const u=q.x+Math.sign(dx)*(q.w/2-rr)+rr*dx;
                const w=q.z+Math.sign(dz)*(q.d/2-rr)+rr*dz;
                ok(!!solidAtFoot(u,w,q.y,.268,1.82,false),'立面防穿越',v.name,n,f(u),f(w));inspected++
              }
            }
         }
      }
      let e=levels.at(-1);
      visit(x,e.door-.6,e.y);
      target('取景')?.fn?.();
      ok(Trips.active?.kind==='scope10','望远镜',t);
      if(Trips.active){
        Trips.press('KeyC');Trips.look(.4,.13);Trips.tick(.03);Trips.lens(state.time,.034);
        ok(cam.fov<53,'变焦',t,cam.fov);Trips.press('KeyQ')
      }
   }
   visit(-389,-118.41);
   target('绘釉')?.fn?.();
   ok(Trips.active?.kind==='clay10','绘釉');
   if(Trips.active){
     const seen=new Set();
     for(let k=0;k<4;k++){
       for(let j=0;j<6;j++){
          for(let b=0;b<4;b++){
             Trips.press('Space');Trips.tick(.035);Trips.lens(state.time,.035);
             seen.add($('sessionData').textContent)
          }
          Trips.press('KeyC')
       }
       Trips.press('KeyE')
     }
     ok(seen.size===96,'不同器形釉色纹样',seen.size);Trips.press('KeyQ')
   }
   ok(!state.modal&&!Trips.active&&!solidAtFoot(P.x,P.z,P.y),'退出陶舍',pose());

   const stair=a.roofStair;
   visit(stair.x,stair.start-.81);walk(stair.x,stair.finish+1.753,stair.y,'烘豆外梯');
   walk(-353.258,stair.finish+1.753,stair.y,'烘豆平台入口');
   walk(-353.258,-76.52,stair.y,'拱顶露台');walk(-348.34,-76.52,stair.y,'手冲柜前');
   target('手冲')?.fn?.();
   ok(Trips.active?.kind==='roast10','手冲');
   if(Trips.active){
      Trips.press('KeyE');for(let j=0;j<292;j++)Trips.tick(1/60);Trips.press('KeyE');Trips.tick(.016);
      ok($('sessionData').textContent.includes('果香'),'手冲定量',$('sessionData').textContent);
      Trips.press('KeyE');Trips.tick(.016);ok($('sessionData').textContent.includes('0 / 230'),'重来');
      Trips.press('KeyQ')
   }
   walk(-353.258,-76.52,stair.y);walk(-353.258,stair.finish+1.753,stair.y);
   walk(stair.x,stair.finish+1.753,stair.y);walk(stair.x,stair.start-.803,1.84,'烘豆台下楼');
   visit(-306,-74.76);walk(-306,-67.92);walk(-298.74,-67.92);
   for(let f of [1,2,3,0]){
      target('电梯')?.fn?.();const choice=$('choice'+f);
      ok(!!choice,'山风餐台电梯',f);
      if(!choice)continue;
      choice.click();waitRide10(true);
      let y=a.pastryFloors[f];
      ok(abs(P.y-y)<.065&&!solidAtFoot(P.x,P.z,P.y),'餐台落点',f,pose());
      if(f){walk(-303,-67.891,y);walk(-298.732,-67.891,y)}
   }
   for(let lane of Guests9.audit())ok(lane.ok,'游客进出',lane.id,lane.rank);
   // Check reaction to the player's actual presence. A guest may close a
   // direct path briefly, but cannot be spawned inside a moving avatar.
   for(let id of ['cove10','sail10','arcade10','coffee10']){
      warpTo(id);
      for(let k=0;k<122;k++){
        state.time+=1/30;Guests9.update(state.time,1/30);
        if(!(k%5))ok(!Guests9.contact(P.x,P.z,P.y,.23),'游客重叠',id,pose())
      }
      ok(Guests9.count>0,'商街游客',id);
      Guests9.clear()
   }

 }finally{
   Guests9.clear();clear();state.time=oldClock;state.seat=seat;state.peer=peer;state.started=started;
   Life9.service=svc;sound.enabled=before;
   place(snapshot.x,snapshot.z,snapshot.yaw,snapshot.pitch,snapshot.y)
 }
 return JSON.stringify({cases,failed,steps,metres:f(metres),walked,rides,inspected,services})
})()
