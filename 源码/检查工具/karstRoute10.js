(()=>{
 // Inject in a stopped main loop, in an isolated test profile. Boardings
 // use the active route's real E interaction. Never warp between legs.
 const guide=Connections10,net=IslandLines10,K=Karst10,errors=[],runs=[];
 const flags=new Set(),fmt=v=>Number.isFinite(v)?+v.toFixed(3):null;
 const pose=(p=P)=>[p.x,p.y??p.level,p.z].map(fmt);
 const original={...P},saved={time:state.time,seat:state.seat,joined:state.joined,peer:state.peer,nav:state.nav,
   started:state.started,nearest:state.nearest},eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov,soundOn=sound.enabled;
 let checks=0;
 function check(ok,tag,...details){
   checks++;
   if(!ok&&!flags.has(tag)){flags.add(tag);errors.push([tag,...details])}
   return !!ok
 }
 const label=a=>typeof a?.label==='function'?a.label():a?.label;
 const description=e=>[e.from.id,e.to.id,e.line?.kind||'walk'];
 const base=['cable','coveBridge','cove10','karstEast','karstWest'];
 if(Trips.active||state.ride||state.modal||guide.active||state.travel||state.boat)return {errors:[['请在空闲步行状态运行']],runs};
 function here(id,seat){
    clearKeys();guide.cancel();stopMotion();state.seat=seat;
    const p=warpSite(id,seat);
    if(!check(p,'地面落点 '+id+'/'+seat))return false;
    place(p.x,p.z,p.yaw,p.pitch,p.y);
    return check(!blocked(P.x,P.z,P.y)&&!state.swim,'起点 '+id+'/'+seat,pose())
 }
 function play(route,seat){
   const from=route[0],to=route.at(-1),name=from+'→'+to+' / '+seat;
   if(!here(from,seat))return;
   const goal=net.objective(to);
   if(!check(guide.start(to)&&guide.active,'规划 '+name))return;
   const legs=guide.active.plan.legs,actual=legs.map(description);
   const expected=route.slice(1).map((id,j)=>{
      const kind=[id,route[j]].includes('karstWest')?'karst10':[id,route[j]].includes('middle')?'cable':'walk';
      return [route[j],id,kind]
   });
   if(!check(JSON.stringify(actual)===JSON.stringify(expected),'换乘顺序 '+name,actual,expected)){guide.cancel();return}
   let idle=0,feet=0,metres=0,lowest=Infinity,highest=-Infinity,mid=0,crossings=0,priorBlend=false;
   let recorded=-1,rides=[],steps=0,pause=0,lastS=null,prior=0,clockSkip=0;
   const landed=[],progress=[];
   const observe=()=>{
     const active=guide.active;
     if(active&&active.index!==recorded){recorded=active.index;progress.push([recorded,pose()])}
   };
   const endRide=s=>{
     const id=s.kind==='karst10'?K.stops[s.to].id:['cable','middle','high'][s.to],p=net.objective(id);
     check(net.gap(P,p)<3.28&&abs(P.y-p.y)<.419&&!blocked(P.x,P.z,P.y),'出站高度 '+name+'/'+id,pose(),pose(p));
     landed.push([id,pose()]);
     if(s.kind==='karst10')check(s.mode===2&&s.d>=K.route.length-.012&&s.done===1,'必须正常靠岸 '+name,s.mode,s.d);
     lastS=null;prior=0
   };
   while(++steps<18566&&(guide.active||Trips.active||state.nav)){
     if(Trips.active){
        const s=Trips.active;
        if(s.kind==='cable'){
          // The live LAN clock does not advance with synchronous simulated
          // frames. Only use the cabin's ordinary direct-arrival button.
          state.time+=.081;Trips.tick(.081);
          if(Trips.active&&s.t>1.22){clockSkip++;Trips.press('KeyE')}
        }else if(s.kind==='karst10'){
          if(s.mode===1&&s.gear!==4){Trips.press('KeyW');Trips.press('KeyW')}
          if(!pause&&s.d>K.route.length*.46){Trips.press('Space');pause=1}
          if(pause>0&&pause<58){
             if(pause===52)check(s.hold&&s.speed<.084,'中途驻船 '+name,s.speed);
             if(++pause===58)Trips.press('Space')
          }
          state.time+=.069;Trips.tick(.069);
          if(Trips.active){
            if(s.d>220&&s.view===0||s.d>640&&s.view===1)Trips.press('KeyC');
            Trips.lens(state.time,.069);
            if(!(steps%8))Trips.cast(state.time,.069);
            if(!!s.draw!==priorBlend){priorBlend=!!s.draw;crossings++}
            if(s.blend>.014&&s.blend<.986)mid++;
            const xz=K.route.point(s.at);
            check([P.x,P.z,P.y,cam.position.x,cam.position.y,cam.position.z].every(Number.isFinite)&&cam.position.y>.65,'机位 '+name,pose());
            check(s.d>=prior&&s.d-prior<=1.42&&abs(s.at-(s.from?K.route.length-s.d:s.d))<.02,'航向与连续性 '+name,prior,s.d,s.at);
            if(s.mode===1)check(net.gap(P,xz)<1.36,'游船航道 '+name,pose(),pose(xz));
            prior=s.d
          }
        }else{check(false,'误乘 '+name,s.kind);break}
        if(!Trips.active)endRide(s);
        continue
     }
     guide.update();observe();
     if(!guide.active&&!state.nav)break;
     const a=guide.action();
     if(a){
        clearKeys();stopMotion();discover();
        const displayed=label(state.nearest),expected=label(a);
        if(!check(displayed===expected,'上车按钮 '+name,displayed,expected,pose()))break;
        const leg=guide.active.plan.legs[guide.active.index];
        check(net.gap(P,leg.from)<3.02&&abs(P.y-leg.from.y)<.63,'候船实层 '+name,pose(),pose(leg.from));
        interact();
        if(!check(Trips.active?.kind===leg.line.kind,'上车动作 '+name,displayed,Trips.active?.kind))break;
        const s=Trips.active;
        check(guide.active?.ride===s,'保留行程 '+name,s.kind);
        if(s.kind==='karst10')check(K.stops[s.from].id===leg.from.id&&K.stops[s.to].id===leg.to.id,'游船起讫 '+name,s.from,s.to);
        lastS=s;rides.push(s.kind);continue
     }
     const p=guide.target();
     if(!check(p,'步行目标 '+name,state.nav,guide.active?.index))break;
     const dt=.024;state.time+=dt;cam.position.set(P.x,P.y+1.637,P.z);
     P.yaw=Math.atan2(p.x-P.x,P.z-p.z);P.pitch=-.044;
     keys.add('KeyW');
     const x=P.x,z=P.z,y=P.y;
     seek(dt);feet++;
     const d=hypot(P.x-x,P.z-z);
     metres+=d;idle=d<.006?idle+1:0;
     lowest=min(lowest,P.y);highest=max(highest,P.y);
     if(!check(!state.swim&&P.y>.32&&abs(P.y-y)<.54&&d<.316,'步行与层高 '+name,pose(),y,d))break;
     if(idle>54){
        const u=P.x+.144*sin(P.yaw),v=P.z-.144*cos(P.yaw),q=solidAtFoot(u,v,supportAt(u,v,P.y));
        check(false,'步行卡住 '+name,pose(),pose(p),guide.active?.index,guide.active?.cursor,q?.kind||q||null,q?.x,q?.z,q?.top);break
     }
   }
   check(steps<18566&&!Trips.active&&!guide.active&&!state.nav&&!lastS,'行程完成 '+name,pose(),guide.active?.index,state.nav);
   check(net.gap(P,goal)<2.349&&abs(P.y-goal.y)<.456&&!blocked(P.x,P.z,P.y),'终点 '+name,pose(),pose(goal));
   check(crossings===2&&mid>=13&&pause===58,'通过双门 '+name,crossings,mid,pause);
   check(metres>405&&metres<461&&highest>3.5&&lowest<.94,'实走线 '+name,metres,highest,lowest);
   check(rides.length===expected.filter(e=>e[2]!=='walk').length,'乘次 '+name,rides);
   if(Trips.active)Trips.leave(true);
   guide.cancel();clearKeys();stopMotion();
   runs.push({from,to,seat,feet,metres:fmt(metres),bounds:[fmt(lowest),fmt(highest)],rides,landed,progress,clockSkip,crossings,mid})
 }
 try{
   state.started=true;state.peer=null;state.joined=false;sound.enabled=false;
   for(const seat of [0,1]){
     if(!here('karstEast',seat))continue;
     discover();
     if(!check(label(state.nearest)?.includes('地下河'),'自由上船 E '+seat,pose(),label(state.nearest)))continue;
     interact();
     if(check(Trips.active?.kind==='karst10','自由上船 '+seat,pose())){
       for(let i=0;i<92;i++){state.time+=.079;Trips.tick(.079)}
       Trips.press('KeyE');
       check(!Trips.active&&!blocked(P.x,P.z,P.y)&&net.gap(P,K.stops[0])<2.1,'提前靠岸 '+seat,pose())
     }
   }
   // Leaving early must leave the itinerary on the same embarkation
   // step. Verify the next offered interaction by really boarding again.
   if(here('karstEast',0)&&check(guide.start('karstWest'),'靠岸恢复的初始规划')){
     let previous=null;
     for(let i=0;i<2;i++){
       guide.update();discover();
       const a=guide.action();
       if(!check(a&&label(a)===label(state.nearest),'重登提示 '+i,label(state.nearest)))break;
       interact();
       const s=Trips.active;
       if(!check(s?.kind==='karst10'&&s.from===0&&s!==previous,'重登船次 '+i))break;
       previous=s;
       for(let j=0;j<286&&s.d<72;j++){state.time+=.081;Trips.tick(.081)}
       check(s.mode===1&&s.d>47&&s.d<475,'重登途中 '+i,s.mode,s.d);
       if(i===0)Trips.press('KeyE');else Trips.leave(false);
       guide.update();
       check(!Trips.active&&guide.active&&!guide.active.ride&&guide.next?.to.id==='karstWest'&&
         guide.action()&&!blocked(P.x,P.z,P.y)&&net.gap(P,K.stops[0])<2.14,'退出后保留未完成行程 '+i,pose())
     }
     if(Trips.active)Trips.leave(true);guide.cancel()
   }
   for(const seq of [base,base.slice().reverse()])for(const seat of [0,1])play(seq,seat);
   // In an isolated test profile this also exercises the cable transfer,
   // which can earn the cable stamp through the normal arrival handler.
   play(['middle',...base],0);play([...base.slice().reverse(),'middle'],1)
 }finally{
   if(Trips.active)Trips.leave(true);
   guide.cancel();clearKeys();stopMotion();
   Object.assign(state,saved);sound.enabled=soundOn;
   place(original.x,original.z,original.yaw,original.pitch,original.y);
   state.nearest=saved.nearest;state.nav=saved.nav;
   cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return {checks,errors,runs}
})()
