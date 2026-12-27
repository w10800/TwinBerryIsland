// Evaluate this expression once in an idle, unpaused, disposable game.
// It temporarily intercepts only the floor chooser and never confirms a sale.
(()=>{
 const lots=PearlBanks10.lots.filter(q=>q.group==='D'||q.group==='E'),cases=[],failed=[];
 if(Trips.active||dialogueNPC||state.modal||state.travel||state.boat||state.ride||state.peer||state.airborne)throw Error('请用单人测试存档，空闲步行时运行');
 const initial={...P},eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov;
 const saved={nav:state.nav,localAvatar:state.localAvatar,time:state.time},before=Trips.pick,down=[...keys];
 const axis=[stick.x,stick.y];
 const ensure=(ok,note)=>{if(!ok)throw Error(note+' @ '+[P.x,P.y,P.z].map(n=>n.toFixed(3)).join(','))};
 try{
   stick.x=stick.y=0;keys.clear();
   for(let lot of lots){
     const {at,id}=lot;
     const steps={id,walk:0,lifts:0,stock:[]};cases.push(steps);
     const near=(label)=>{
       const a=acts.find(v=>Math.hypot(v.x-P.x,v.z-P.z)<.422&&Math.abs(v.y-P.y)<.101&&(!v.when||v.when())&&String(typeof v.label==='function'?v.label():v.label).includes(label));
       ensure(a,'no action '+label);return a
     };
     function walk(x,y,z){
       const pt=at(x,y,z),gap=()=>Math.hypot(P.x-pt.x,P.z-pt.z);
       const length=gap();P.yaw=Math.atan2(pt.x-P.x,P.z-pt.z);keys.add('KeyW');
       const street=y===0&&z>=lot.d*.5;
       for(let n=0;n<Math.ceil(19*length)+(street?286:64)&&gap()>.438;n++){
         if(street){state.time+=1/60;partial9.traffic?.tick(state.time,1/60)}
         seek(1/60);steps.walk++;
         ensure(!state.airborne&&!solidAtFoot(P.x,P.z,P.y,.25,1.805,false),'blocked')
       }
       keys.clear();for(let k=0;k<24;k++)seek(1/60);
       ensure(gap()<.222&&Math.abs(pt.y-P.y)<.086,'missed waypoint '+[x,y,z]);
       cam.position.set(P.x,P.y+1.637,P.z);
       cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');cam.updateMatrixWorld()
     }
     function visit(label,kind){
       near(label).fn();
       const session=Trips.active;
       ensure(session?.kind===kind,label+' session');
       session.t+=.05;session.tick(.05,{h:0,v:0});session.lens();
       if(kind==='retail10'){
         steps.stock.push(session.item.key);
         const prev=session.item.key;
         session.buttons.find(b=>b[0]==='KeyD')[2]();ensure(session.item.key!==prev,'browse')
       }else{
         session.buttons.find(b=>b[0]==='KeyQ')?.[2]();session.lens()
       }
       Trips.leave(true)
     }
     function lift(index){
       let menu;
       Trips.pick=(_,note,options)=>{menu=options};
       try{near('观景梯').fn()}finally{Trips.pick=before}
       ensure(menu?.length===3,'stops');
       menu[index][2]();
       let s=Trips.active;ensure(s?.kind==='lift10','lift unavailable');
       let y=P.y,cruise=false;
       for(let k=0;Trips.active===s&&k<1200;k++){
         s.t+=1/45;s.tick(1/45,{h:0,v:0});
         if(s.phase==='cruise')cruise=true;
         if(Trips.active===s){s.lens();ensure(Math.abs(P.y-y)<.39,'discontinuity');y=P.y}
       }
       ensure(!Trips.active&&s.finished&&cruise&&!solidAtFoot(P.x,P.z,P.y,.269,1.817,false),'landing');
       steps.lifts++;return P.y-lot.y
     }
     try{
       const start=at(0,0,lot.d/2);
       const bank=PearlBanks10.banks.find(b=>b.e===lot.e);
       const first=lot.axis?bank.footway(lot.axis):start;
       place(first.x,first.z,-lot.a,0,first.y);cam.position.set(P.x,P.y+1.64,P.z);
       ensure(!blocked(P.x,P.z,P.y),'street entrance');
       if(lot.axis){walk(0,0,lot.d/2);steps.street=true}
       ensure(Math.abs(supportAt(P.x,P.z,P.y)-P.y)<.095,'street');
       walk(0,0,1.752);walk(-6.51,0,1.752);walk(-6.51,0,.481);
       visit('挑选','retail10');walk(-6.51,0,1.752);
       walk(6.51,0,1.752);walk(6.51,0,.481);visit('挑选','retail10');
       walk(6.833,0,lot.d/2-6.8);visit('挑选','retail10');
       walk(0,0,lot.d/2-6.8);walk(0,0,-1.76);
       const h=lift(1);ensure(Math.abs(h-(lot.group==='D'?5.46:5.74))<.068,'gallery');
       if(lot.group==='E'||lot.index===5){
          walk(0,h,.081);walk(-6.641,h,.081);walk(-6.641,h,-2.056);
          visit('免费小憩','rest9');walk(-6.641,h,.081);walk(0,h,.081)
       }
       walk(0,h,5.281);walk(0,h,-1.76);
       const high=lift(2);steps.top=+high.toFixed(3);
       walk(0,high,3.669);visit('观江镜','rest9');
       walk(0,high,-1.76);ensure(Math.abs(lift(0))<.07,'ground');
       walk(0,0,lot.d/2-.29);
       if(lot.axis){
         const x=first.x-lot.x,z=first.z-lot.z;
         walk(lot.c*x-lot.s*z,first.y-lot.y,lot.s*x+lot.c*z);steps.returned=true
       }
     }catch(e){failed.push([id,e.message])}
     finally{keys.clear();if(Trips.active)Trips.leave(true)}
   }
 }finally{
   Trips.pick=before;keys.clear();for(let k of down)keys.add(k);
   [stick.x,stick.y]=axis;place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y);Object.assign(state,saved);
   cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return {count:cases.length,cases,failed,ok:cases.length===12&&failed.length===0}
})()
