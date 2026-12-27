// Run as an expression in the game closure on a disposable, fully loaded,
// RAF-paused single-player test page. No purchase, booking or photo is made.
(()=>{
 const west=partial9.jadeWest||JadeWest10;
 const report={lots:0,levels:0,hinges:0,metres:0,actions:0,rides:0,baths:0,workshops:0,rest:0,shops:0,goods:0,checks:0,errors:[]};
 const old={...P},audio=sound.enabled,third=state.third,started=state.started,
       peer=state.peer,nav=state.nav,time=state.time,agent=state.seat;
 if(Trips.active||state.modal||state.ride||state.travel||state.boat||state.joined)
   throw Error('请用未打开菜单、未乘车且未联机的独立测试场景');
 const check=(q,...args)=>{report.checks++;if(!q&&report.errors.length<80)report.errors.push(args);return q};
 const lens=()=>{moveView(state.time,.041);Trips.cast(state.time,.041)};
 function route(lot,h,points){
   const start=lot.at(points[0][0],h,points[0][1]);
   place(start.x,start.z,-lot.a,-.06,start.y);
   for(let i=1;i<points.length;i++){
    const t=lot.at(points[i][0],h,points[i][1]),x=P.x,z=P.z;
    const d=Math.hypot(t.x-x,t.z-z),n=Math.ceil(d/.083);
    for(let k=1;k<=n;k++){
     const u=x+(t.x-x)*k/n,v=z+(t.z-z)*k/n;
     if(!traverseGround(u,v)){
      const b=solidAtFoot(u,v,P.y);
      return check(false,lot.id,'route',h,points[i],u,v,b?.kind||b)
     }
    }
    check(Math.abs(P.y-t.y)<.081,lot.id,'surface',P.y,t.y);
    report.metres+=d
   }
   return true
 }
 try{
  state.started=true;state.third=false;state.peer=null;sound.enabled=false;clearKeys();
  for(const lot of west.lots.filter(l=>l.group==='A'||l.group==='B')){
   const {x,y,z,id,a}=lot,c=Math.cos(a),s=Math.sin(a);
   report.lots++;
   const local=q=>[(q.x-x)*c-(q.z-z)*s,q.y-y,(q.z-z)*c+(q.x-x)*s];
   const types=/^(观景梯 · |挑选 · |窗边静坐|入座品茶|在日间理疗榻休息|预约日间水疗|在山景露台泡汤|焙一盏山茶|压一枚花皂|手冲慢滤|织一方靛布|双莓果点|扎一盏山灯)| · 入池$/;
   const actions=acts.filter(q=>{
    const [i,h,j]=local(q);
    return Math.abs(i)<14&&h>-.08&&h<34&&Math.abs(j)<9.6&&types.test(q.label)
   });
   const elevators=actions.filter(a=>a.label.startsWith('观景梯 · ')).sort((a,b)=>a.y-b.y);
   const floors=(lot.group==='A'?[5,4,7,5,4,6,5]:[3,2,4,3,2,4])[lot.index];
   check(elevators.length===floors,id,'storeys',elevators.length,floors);
   check(actions.length===floors*3+(lot.group==='A'?2:1),id,'action count',actions.length);
   report.levels+=elevators.length;
   for(const p of [-1.5,0,1.5])if(route(lot,.03,[[p,10.46],[p,6.49],[p,1.12],[p,-2.74]]))report.hinges++;
   for(const act of actions){
    const [u,h,v]=local(act),label=act.label;
    const path=label==='预约日间水疗'?[[0,-2.74],[Math.sign(u)*3.069,-2.74],[Math.sign(u)*3.069,v],[u,v]]:[[0,-2.74],[0,v],[u,v]];
    if(!route(lot,h,path))continue;
    report.actions++;
    check(!solidAtFoot(P.x,P.z,P.y,.35,1.822,false),id,label,'stand');
    lens();discover();
    const counter=label.startsWith('挑选 · ');
    if(!check(state.nearest===act||counter&&!!Shopfront10.selection,id,label,'prompt',state.nearest?.label))continue;
    if(label==='预约日间水疗')continue;
    interact();
    if(elevators.includes(act)){
      const i=elevators.indexOf(act),next=(i+1)%floors;
      const choice=$('choice'+(next===0?0:i));
      if(!check(!!choice,id,'no choice',i)){closeSheet();continue}
      choice.click();
      let ticks=0;
      while(Lift10.active&&ticks++<850){
        state.time+=.041;Trips.tick(.041);
        if(ticks%18===0)lens()
      }
      if(check(!Lift10.active&&Math.abs(P.y-elevators[next].y)<.045&&!solidAtFoot(P.x,P.z,P.y),id,'lift',i,next,P.y))report.rides++;
    }else if(counter){
      if(check(Trips.active?.kind==='retail10',id,'counter',Trips.active?.kind)){
       const unique=new Set(),goal=lot.id==='jwB4'?3:4;
       report.shops++;
       for(let j=0;j<goal;j++){
        unique.add(Trips.active.item.key);Trips.tick(.12);lens();Trips.press('KeyD')
       }
       report.goods+=unique.size;check(unique.size===goal,id,'goods',unique.size);
       Trips.leave(true)
      }
    }else if(Trips.active?.kind==='jadeWork'){
      report.workshops++;Trips.press('KeyQ');
      for(let j=0;j<421&&!$('sessionData').textContent.startsWith('已完成');j++){
       state.time+=.054;Trips.tick(.054);Trips.press('Space')
      }
      check($('sessionData').textContent.startsWith('已完成'),id,'workshop');
      lens();Trips.press('KeyE');
    }else if(['jadeBath','jadeRest'].includes(Trips.active?.kind)){
      if(Trips.active.kind==='jadeBath')report.baths++;else report.rest++;
      for(let i=0;i<25;i++)Trips.tick(.043);
      Trips.press('KeyQ');Trips.press('KeyC');Trips.tick(.061);lens();
      check(cam.position.toArray().every(Number.isFinite),id,label,'pose');
      Trips.press('KeyE');
    }else check(false,id,label,'missing activation');
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    if(!elevators.includes(act))check(Math.hypot(P.x-act.x,P.z-act.z,P.y-act.y)<.085,id,label,'exit');
   }
  }
  check(report.lots===13&&report.rides===54&&report.shops===13&&report.goods===51&&report.actions===182&&report.baths===14&&report.workshops===6&&report.rest===88,'totals');
 }finally{
  if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();
  place(old.x,old.z,old.yaw,old.pitch,old.y);state.started=started;state.third=third;state.nav=nav;
  state.peer=peer;state.seat=agent;state.time=time;sound.enabled=audio;optics.reset()
 }
 report.metres=Math.round(report.metres*100)/100;return report
})()
