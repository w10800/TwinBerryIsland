(()=>{
 // Read the exact authored walking and flight surfaces. No teleport is
 // performed within a route. Every approach is also checked backwards.
 if(Trips.active)return {failed:['检查前请结束当前体验']};
 const B=PearlParks10,f=v=>Math.round(v*1000)/1000,placeOf=p=>[p.x,p.y,p.z].map(f);
 const begin={...P},eye=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov;
 const saved={time:state.time,seat:state.seat,peer:state.peer,joined:state.joined,nav:state.nav};
 const oldAudio=sound.enabled,failed=[],routes=[],channels=[],stops=[],moves=[];
 const check=(ok,...v)=>{if(!ok&&failed.length<28)failed.push(v)};
 let steps=0,passes=0,highest=0,overhead=0,rails=0,topChecks=0,landings=0,actions=0,sessions=0,frames=0,gateCount=0;
 const length=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 function pose(p){clearKeys();place(p.x,p.z,p.yaw||0,p.pitch||0,p.y);cam.position.set(P.x,P.y+1.66,P.z)}
 function trace(name,nodes,mode,side=0,limit=.287){
    const path=side?nodes.map(q=>({x:q.x+side*q.nx,y:q.y,z:q.z+side*q.nz})):nodes;
    for(const dir of [-1,1]){
       const pts=dir===1?path:path.slice().reverse();
       let long=0,peak=0,span=0,ok=true;
       pose(pts[0]);state.travel=mode;
       for(let i=1;i<pts.length&&ok;i++){
         const a=pts[i-1],b=pts[i],d=length(a,b);if(d<.001)continue;
         const n=Math.ceil(d/.181);long+=d;
         P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
         for(let k=1;k<=n;k++){
           const u=k/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=a.y+(b.y-a.y)*u,h=P.y;
           steps++;
           if(!traverseGround(x,z)||hypot(P.x-x,P.z-z)>.068||abs(P.y-h)>.258||abs(P.y-y)>limit){
              const sy=supportAt(x,z,P.y,.378),o=solidAtFoot(x,z,sy,.38,2.019,false)||
                 [-.38,.515].map(t=>solidAtFoot(x+t*sin(P.yaw),z-t*cos(P.yaw),sy,.166,1.22,false)).find(Boolean);
              check(false,'通行',name,mode,dir,side,i,[f(x),f(sy),f(z)],f(h),f(y),o?.kind||o,o?.x,o?.z);
              ok=false;break
           }
           peak=max(peak,abs(P.y-h));span=max(span,abs(P.y-y))
         }
       }
       if(ok)passes++;highest=max(highest,peak);
       if(!side&&dir===1)routes.push([name,mode||'walk',f(long),f(peak),f(span)])
    }
 }
 function fly(p){
    pose(p);const start=Flight10.base(p.x,p.z,p.y+.169);
    check(abs(start-p.y)<.14,'落点表面',placeOf(p),f(start));
    place(p.x,p.z,0,0,start+4.083);toggleWing();
    if(state.travel!=='wing'){check(false,'不允许悬停',placeOf(p));return}
    toggleWing();for(let j=0;j<99&&state.autoLand;j++){state.time+=.028;seek(.028)}
    check(!state.autoLand&&!state.travel&&length(P,p)<.004&&abs(P.y-start)<.134,
       '喷射背包接触',placeOf(p),placeOf(P),f(start),state.travel);
    landings++
 }
 function speed(b,side){
    const p=b.points,i0=side>0?0:p.length-1;
    pose(p[i0]);state.travel='scooter';keys.add('KeyW');keys.add('ShiftLeft');
    let i=i0,peak=0,closest=99,drift=0,dt=.032,ticks=0;
    for(;ticks<495;ticks++){
      const nx=i+side;
      if(nx<0||nx>=p.length)break;
      if(length(P,p[nx])<length(P,p[i]))i=nx;
      const target=p[clamp(i+side*2,0,p.length-1)];
      P.yaw=Math.atan2(target.x-P.x,P.z-target.z);
      closest=min(closest,length(P,p[side>0?p.length-1:0]));
      if(closest<.55)break;
      state.time+=dt;seek(dt);peak=max(peak,state.speed);
      drift=max(drift,length(P,p[i]))
    }
    clearKeys();moves.push([b.id,side,ticks,f(peak),f(closest),f(drift)]);
    check(peak>20.824&&closest<1.957&&ticks<492&&drift<3.21,'全速骑行',b.id,side,placeOf(P),f(drift),f(closest))
 }
 function navigation(b,i){
    const c=B.channels[i],west=i===2;
    let n=0,lowest=1e6,contact=null,boat=1e5,pier=1e5;
    function probe(x,z,real){
      let h=Skins10.underside(x,z,.064,.224,1000);
      for(const w of walls.get(locKey(x,z))||blank){
        if(w.top<-.66||!hit(w,x,z,.24))continue;
        h=min(h,w.bottom)
      }
      if(real){boat=min(boat,h);return}
      n++;if(h<lowest){lowest=h;contact=[f(x),f(z)]}
    }
    for(let w=-c.width*.5;w<=c.width*.5;w+=.618)
    for(let d=-51;d<51;d+=.628)probe(west?c.centre+w:4435+d,west?-989+d:c.centre+w,false);
    const cruise=partial9.pearlCruise;
    if(cruise){
       const voyage=cruise.route(0,0);
       for(let t=0;t<voyage.duration;t+=.084){
          const p=voyage.pose(t,t);
          if(abs(p[c.axis]-c.centre)>29||abs(west?p.z+989:p.x-4435)>65)continue;
          for(let k of [-3.85,0,3.85])for(let d of [-12.55,-6,0,6,12.55]){
             const x=p.x+k*cos(p.yaw)+d*sin(p.yaw),z=p.z+k*sin(p.yaw)-d*cos(p.yaw);
             for(let a of B.piers)pier=min(pier,hypot(a.x-x,a.z-z));
             probe(x,z,true);overhead++
          }
       }
       check(boat>7.5&&boat<100&&pier>18,'实际游船净空',b.id,f(boat),f(pier))
    }
    check(c.width>=40&&lowest>=7.5&&lowest<60,'通航带',b.id,f(lowest),contact);
    channels.push({id:b.id,width:c.width,samples:n,height:f(lowest),contact,boat:f(boat),pier:f(pier)})
 }
 function frame(dt=.052){
   state.time+=dt;Trips.tick(dt);Trips.lens(state.time,dt);frames++;
   const p=cam.position;
   check(Number.isFinite(p.x+p.z+p.y+cam.fov)&&cam.fov>=24&&cam.fov<=96,'镜头',placeOf(p),cam.fov)
 }
 function use(id){
   const p=B.places.find(a=>a.id===id);pose(p);
   const call=Trips.shortcuts[id];check(typeof call==='function','开始入口',id);
   call?.();if(!Trips.active){check(false,'体验未启动',id);return false}
   frame();sessions++;return Trips.active
 }
 function finish(){
   clearKeys();if(Trips.active)Trips.press('KeyE');check(!Trips.active,'退出失败');
   if(Trips.active)Trips.leave(true)
 }
 try{
   sound.enabled=false;state.peer=null;state.joined=false;state.nav='';state.seat=0;
   for(const q of B.walks){
     trace(q.id,q.points,'');
     for(let side of q.bridge?[-3.009,-1.86,0,1.86,3.009]:[-1.182,0,1.182])trace(q.id,q.points,'scooter',side)
   }
   for(let [name,path] of Object.entries(B.routes)){
      trace(name,path,'');trace(name,path,'scooter')
   }
   for(const a of partial9.pearlBanks?.landings||[])if(a.bridge){
      const p=a.north?B.routes.north:B.routes.south;
      trace(a.name,[...a.link,...p],'');trace(a.name,[...a.link,...p],'scooter')
   }
   const stop=partial9.pearlCruise?.stops[1];
   if(stop)trace('海洋馆至浮台',[...B.routes.pier,...stop.access.slice().reverse(),stop.landing],'');
   const A=B.anchors,C={x:4435,y:4.34,z:-1045};
   trace('海洋馆东西',[A.westDoor,C,A.eastDoor],'');trace('海洋馆南北',[A.southDoor,C,A.northDoor],'');
   trace('潮生看台通道',B.stage.tiers.slice().reverse().map(r=>({x:B.stage.x-(r.r1+r.r2)/2,z:B.stage.z,y:r.y})),'');
   for(let [i,b] of B.bridges.entries()){
      speed(b,-1);speed(b,1);navigation(b,i);
      for(let p of b.points){
        for(let k of [.109-p.slow,p.bank-.109]){
           const x=p.x+p.nx*k,z=p.z+p.nz*k;
           const rail=(walls.get(locKey(x,z))||blank).find(w=>w.kind==='rail'&&w.top>p.y+.987&&hit(w,x,z,.18));
           check(rail,'桥边栏杆',b.id,f(x),f(z));rails++
        }
      }
      for(let r of b.crest.slice(2,-2)){
        const h=Skins10.support(r.x,r.z,r.y+.192,.019,-10);
        check(abs(h-r.y)<.122,'拱肋顶面',b.id,placeOf(r),f(h));topChecks++
      }
      fly(b.crest[Math.floor(b.crest.length/2)]);fly(b.at(.5))
   }
   for(let o of B.roofs)fly(o);
   for(let p of B.places){
      const a=warpSite(p.id,0);state.peer=a;
      const b=warpSite(p.id,1);state.peer=null;
      check(a&&b&&abs(a.y-p.y)<.4&&abs(b.y-p.y)<.4&&length(a,b)>1.083,'双人到达',p.id,a,b);
      stops.push([p.id,placeOf(p)])
   }
   for(let a of B.visits){
      const y=supportAt(a.x,a.z,a.y),o=solidAtFoot(a.x,a.z,y,.395,1.863,false);
      pose({...a,y});
      check(!o&&abs(a.y-y)<.181,'互动点',a.label,placeOf(a),f(y),o?.kind||o);
      if(typeof discover==='function'){discover();check(state.nearest===a,'互动优先级',a.label,state.nearest?.label)}
      actions++;
      if(a.label.includes('放飞')||a.label.includes('调度喷泉')||a.label.includes('编排与观演'))continue;
      a.fn();check(Trips.active,'座席',a.label);
      if(Trips.active){
        for(let k=0;k<3;k++){
           frame();const p=cam.position;
           check(cameraClear(p.x,p.y,p.z,.16),'座席镜头',a.label,placeOf(p));
           Trips.press('KeyC')
        }
        sessions++;finish()
      }
   }
   if(use('pearlStage10')){
      const s=B.stage,base=s.state.mode,colour=s.state.palette;
      for(let k=0;k<4;k++){
        Trips.press('Space');Trips.press('KeyF');Trips.press('KeyC');
        for(let i=0;i<33;i++){frame(.031);s.animate(state.time,.031)}
        check(s.state.mode===(base+k+1)%4&&s.state.palette===(colour+k+1)%4,'编排响应',k);
        const p=cam.position;check(cameraClear(p.x,p.y,p.z,.131),'剧场视线',placeOf(p))
      }
      check(s.blades.length===16&&s.blades.some(p=>abs(p.rotation.z)>.04),'机械花幕不动');
      finish();check(!s.state.show,'演出退出')
   }
   if(use('pearlSpring10')){
      const s=B.spring,a=s.engine;
      for(let k=0;k<3;k++){
        Trips.press('Space');Trips.press('KeyF');Trips.press('KeyC');frame();
        s.update(state.time,.073,cam.position);
        check(a.phase===(k+1)%3&&a.power>.17&&a.manual,'喷泉控制',k)
      }
      finish();check(!a.manual,'喷泉退出')
   }
   const flight=use('pearlKite10');
   if(flight){
      Trips.press('Space');check(flight.precise,'风筝稳位');Trips.press('Space');
      for(let j=0;j<1830&&!flight.done;j++){
         const a=flight.aim;
         keys.delete('KeyW');keys.delete('KeyS');keys.delete('KeyA');keys.delete('KeyD');
         for(const [v,l,h] of [[a.x-flight.x,'KeyA','KeyD'],[a.y-flight.y,'KeyS','KeyW']])
            if(abs(v)>1.327)keys.add(v>0?h:l);
         frame(.033);
         check(B.wind.flight.visible&&Number.isFinite(B.wind.bird.position.x),'飞行控制')
      }
      gateCount=flight.score;
      check(flight.done&&gateCount===B.wind.gates.length,'穿环',flight.score);
      Trips.press('Space');check(!flight.done&&!flight.score,'再来一次');finish();
      check(!B.wind.flight.visible,'风筝未收线')
   }
 }finally{
   if(Trips.active)Trips.leave(true);clearKeys();
   Object.assign(state,saved);sound.enabled=oldAudio;pose(begin);
   cam.position.copy(eye);cam.quaternion.copy(rotation);cam.fov=fov;
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return {failed,steps,passes,highest:f(highest),overhead,rails,topChecks,landings,actions,sessions,frames,gateCount,
   count:B.treeCount,flowers:B.flowerCount,lights:B.lights.length,stops,routes,channels,moves}
})()
