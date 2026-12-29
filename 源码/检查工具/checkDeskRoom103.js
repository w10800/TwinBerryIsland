(()=>{
 // This runs on the main team's isolated offline test page. The short
 // room key is a getter on that fixture and never enters the saved account.
 if(Citizen.online||Citizen.profile.hotel||Trips.active||state.modal)throw Error('请在空闲的离线测试页验收');
 const G=Gateway10,old={...P},camera=cam.clone();
 const saved=Object.getOwnPropertyDescriptor(Citizen,'profile'),profile=Citizen.profile;
 const flags={time:state.time,third:state.third,nav:state.nav,seat:state.seat,peer:state.peer};
 const data={checks:0,doors:0,walked:0,boards:0,pages:0,marks:0,protected:0,restored:0,
    rooms:[],failed:[]};
 const check=(yes,...ctx)=>{data.checks++;if(!yes&&data.failed.length<25)data.failed.push(ctx);return !!yes};
 let hotel=null;
 const present=()=>typeof Trips.active?.review103==='function';
 const review=()=>Trips.active.review103();
 function tick(t=1.26){
    const n=Math.ceil(t/.06);
    for(let j=0;j<n;j++){state.time+=t/n;Trips.tick(t/n)}
    Trips.lens(state.time,.028)
 }
 function menuSix(){
    if(present())return true;
    const button=$('choice5');
    if(!button)return false;
    button.click();return present()
 }
 function doR(){
    Trips.press('KeyR');tick();
    return present()
 }
 function tapLine(r){
    const surface=G.root.getObjectByName(r.code+' · '+Trips.active.title.slice(7)+' · 画面');
    if(!surface)return false;
    const s=Trips.active;
    cam.updateMatrixWorld(true);surface.updateWorldMatrix(true,false);
    const pixel=(u,v)=>new V((u-.5)*surface.geometry.parameters.width,(.5-v)*surface.geometry.parameters.height,.007)
       .applyMatrix4(surface.matrixWorld).project(cam);
    const a=pixel(.62,.32),b=pixel(.79,.514);
    s.down(a.x,a.y);s.drag(b.x,b.y);s.up(b.x,b.y,false);tick(.036);
    return review().strokes===1&&review().points>=2
 }
 try{
    introDone();state.peer=null;state.third=false;
    clearKeys();stopMotion();
    Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...profile,hotel})});
    for(const r of G.rooms.slice(8)){
       const board=r.lounge===2;
       check(board||r.lounge===3,'错误组别',r.code);
       hotel={id:r.id,room:r.room,until:Citizen.now()+7200};
       if(!check(G.enterHotel(r.id,r.n),'没有进房',r.code))continue;
       data.doors++;
       const x=r.x+4.03,z=r.z+2.652;
       const walk=(u,v)=>{
          const ax=P.x,az=P.z,n=Math.ceil(hypot(u-ax,v-az)/.074);
          for(let j=1;j<=n;j++){
             const x=ax+(u-ax)*j/n,z=az+(v-az)*j/n;
             if(!traverseGround(x,z))return false
          }
          return true
       };
       // The armchair at 3.376, 3.944 stays solid. Approach the near
       // side by the rug from the bath return, without walking through it.
       const walked=walk(r.x+1.712,z)&&walk(x,z);
       if(check(walked&&hypot(P.x-x,P.z-z)<.035,'到桌前的过道',r.code,P.x,P.z))data.walked++;
       else place(x,z,-.463,-.21,r.y);
       discover();
       const trigger=state.nearest;
       if(!check(!!trigger,'无入口',r.code))continue;
       interact();
       if(!check(menuSix(),'未打开工作桌',r.code,trigger.label,state.modal)){
          if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);continue
       }
       tick(.11);
       const start=review();
       check(start.code===r.code,'编号',r.code,start);
       check(!('history' in Trips.net())&&!('points' in Trips.net()),'内容泄露');
       if(board){
          let j=0;
          while(present()&&!review().done&&j<14){
             if(j%2===1)Trips.press('KeyD');
             if(!doR())break;
             j++
          }
          if(!check(present(),'对弈中断',r.code))continue;
          if(check(review().done&&review().at===13&&review().score.every(Number.isInteger),'未抵港',r.code,review()))data.boards++;
       }else{
          if(check(tapLine(r),'右页笔迹',r.code))data.marks++;
          Trips.press('KeyD');
          for(let j=0;j<5;j++){if(!doR())break}
          if(!check(present(),'手账中断',r.code))continue;
          if(check(review().done&&review().parts===4&&review().strokes===1,'未落印',r.code,review()))data.pages++
       }
       data.rooms.push(review());
       Trips.press('KeyF');check(!review().done,'撤回',r.code);
       doR();check(review().done,'重做',r.code);
       Trips.press('KeyE');
       check(!Trips.active&&G.roomHere()===r&&hypot(P.x-x,P.z-z)<.026,'退回位置',r.code);
       place(r.arrival.x,r.arrival.z,r.arrival.yaw,-.111,r.y);
       discover();interact();
       if(!check(menuSix(),'菜单第六项',r.code)){
          if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);continue
       }
       if(check(review().done,'暂存',r.code))data.restored++;
       Trips.press('KeyQ');check(review().done,'第一次确认不清空',r.code);
       Trips.press('KeyQ');check(!review().done,'重新开始',r.code);
       hotel=null;Trips.tick(.017);
       if(check(!Trips.active,'房卡失效未退出',r.code))data.protected++;
       if(Trips.active)Trips.leave(true);
       check(profile.cash===Citizen.profile.cash,'余额被改动',r.code)
    }
    check(data.doors===8&&data.boards===4&&data.pages===4&&data.marks===4&&data.protected===8,'覆盖不全')
 }finally{
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    Object.defineProperty(Citizen,'profile',saved);
    place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,flags);
    cam.copy(camera);cam.updateMatrixWorld(true);discover()
 }
 return data
})()
