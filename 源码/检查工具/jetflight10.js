(()=>{
 const failed=[],start={...P},initial={seat:state.seat,peer:state.peer,started:state.started,t:state.time,sound:sound.enabled},speeds=[],passed=[];
 let checks=0,flights=0,sweeps=0,doors=0;
 const f=x=>+x.toFixed(3),where=()=>[P.x,P.y,P.z].map(f);
 const check=(v,msg,detail)=>{checks++;if(!v&&failed.length<28)failed.push([msg,where(),detail])};
 const simulate=(time,keysDown=[],dt=1/120,probe=false)=>{
   clearKeys();for(let k of keysDown)keys.add(k);
   for(let i=0,n=Math.ceil(time/dt);i<n;i++){
     const q=min(dt,time-i*dt);
     state.time+=q;seek(q);sweeps++;
     if(probe&&state.travel==='wing'&&!Flight10.fit(P.x,P.y,P.z))check(false,'碰撞或侵入',solidAtFoot(P.x,P.z,P.y,.365,1.87,false)?.kind);
   }
   clearKeys()
 };
 const level=n=>{for(let i=0;i<16&&Flight10.mark!==n;i++)Flight10.notch(Math.sign(n-Flight10.mark))};
 function startAt(x,z,y,yaw){
    clearKeys();place(x,z,yaw,0,y);toggleWing();flights++;
    check(state.travel==='wing','启动',solidAtFoot(x,z,y+.009,.366,1.871,false)?.kind);
 }
 function release(){
   const at=[P.x,P.z];
   toggleWing();simulate(15,[],.056);
   check(!state.travel&&abs(P.x-at[0])<.001&&abs(P.z-at[1])<.001&&!blocked(P.x,P.z,P.y),'原地降落',[...at,state.travel])
 }
 function through(x,z,y,yaw,length,destination,tag){
   startAt(x,z,y,yaw);level(0);
   simulate(.16,['KeyX']);
   simulate(.14,['Space'],1/120,true);simulate(.41,[]);
   const foot=P.y;
   simulate(length/3+.2,['KeyW'],1/60,true);
   simulate(.233,['KeyX'],1/60,true);
   const dist=hypot(P.x-x,P.z-z);
   check(abs(dist-length)<.42&&P.y>y+.06&&abs(P.y-foot)<.54,'飞入 '+tag,[dist,length,foot]);
   check(state.speed<.05&&state.travel==='wing','低速悬停',f(state.speed));
   if(destination)check(destination(P),'目标内部 '+tag);
   passed.push([tag,...where(),f(dist)]);
   if(state.travel==='wing')release();doors++
 }
 try{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   sound.enabled=false;state.started=true;state.ride=null;state.peer=null;state.seat=0;
   const old=Flight10.mark;
   for(let dt of [1/120,1/60,.047,.106,.16]){
      startAt(-265,-22,424,0);level(6);
      simulate(1.76,['KeyW'],dt,true);const a=state.speed;
      simulate(1.8,['KeyW','ShiftLeft'],dt,true);const b=state.speed;
      simulate(.25,['KeyX','KeyW'],dt,true);const c=state.speed;
      simulate(.51,['KeyX'],dt,true);const p=where();
      simulate(.77,[],dt);const hover=hypot(P.x-p[0],P.z-p[2]);
      level(1);simulate(1.54,['KeyW'],dt,true);const slow=state.speed;
      check(abs(a-50)<.25&&abs(b-140)<.25&&c<.1&&hover<.02&&abs(slow-6)<.11,'巡航、加速、制动和微速',[a,b,c,hover,slow]);
      speeds.push([f(dt),f(a),f(b),f(c),f(slow)]);
      level(0);check(Flight10.mark===0,'下限');
      level(Flight10.marks.length-1);check(flight.throttle===140&&Flight10.mark===Flight10.marks.length-1,'上限');
      level(6)
   }
   // The old performance flight used to be empty at 171 m. It now
   // meets both sails. Check the real obstructions, then climb past them.
   for(const dt of [1/60,.16]){
      startAt(5240,-1010,171,PI/2);level(11);
      simulate(2.28,['KeyW'],dt,true);
      check(P.x>5403&&P.x<5404.18&&flight.avoiding,'双帆止步',where());
      simulate(.236,['KeyX'],dt,true);
      simulate(1.66,['Space','ShiftLeft'],dt,true);
      simulate(.39,['KeyX'],dt,true);
      check(P.y>246&&P.y<260,'离墙上升',where());
      simulate(2.24,['KeyW'],dt,true);
      check(P.x>5640&&!flight.avoiding,'越过双帆',where())
   }
   for(let t of Arcade10.lots){
      let z=t.levels[0].door;
      through(t.x,z+3.8,1.829,0,10,p=>p.z<z-2.48,t.name);
      through(t.x,z-4.616,1.84,PI,8.4,p=>p.z>z+2.47,t.name+' 出门');
      through(t.x,Arcade10.axis,8.04,0,Arcade10.axis-z+4.24,p=>p.z<z-2.296,t.name+' 二楼');
      // Rush right at a solid side pane. It must still stop the pilot.
      for(let dt of [1/120,.016,.065,.16]){
         startAt(t.x+6.63,z+5.979,2.23,0);level(Flight10.marks.length-1);
         simulate(.579,['KeyW','ShiftLeft'],dt,true);
         check(P.z>=z+.248&&P.z<=z+1.171,'玻璃截停 '+t.name,[z,dt,P.z]);
         check(P.y<3.66,'没有被弹上屋顶',P.y);
         level(6)
      }
   }
   for(let a of Arcade10.stores){
      through(a.x,a.z-a.d/2-3.111,1.829,PI,a.d/2+3.11,p=>p.z<a.z+1&&p.z>a.z-1,a.name);
   }
   for(let id of ['mall','crescent','suite','A','D','P','tea','high','hall']){
     warpTo(id);simulate(.187);const x=P.x,z=P.z,y=P.y,limit=Flight10.ceiling(x,z,y);
     toggleWing();simulate(.223,['Space'],.033,true);
     check(state.travel==='wing'&&P.y<=limit+.033,'当地升空 '+id,[y,limit]);
     if(state.travel==='wing'){
        simulate(.436,['KeyQ'],.033,true);
        check(P.y>=y-.073,'受地面阻挡 '+id,y);
        release()
     }
   }
   // Brake and immediately choose to land, without waiting for the
   // short pulse used to make a quick tap effective at low frame rates.
   startAt(-35,107,96,0);
   flight.brakeUntil=state.time+.178;simulate(.025,['KeyX'],.025);
   toggleWing();simulate(.049,[],.049);
   check(state.autoLand&&P.y<95.93,'松开刹车后立即下降',where());
   simulate(.017,['KeyX'],.017);
   check(!state.autoLand&&state.travel==='wing','主动刹车中断降落');
   flight.brakeUntil=state.time+.169;
   toggleWing();simulate(3.65,[],1/60);
   check(state.travel!=='wing'&&!state.autoLand&&P.y<7,'点刹后原地落水',where());
   const q=Gateway10.hotelRooms[0];
   check(!Flight10.fit(q.x,q.y+.413,q.z),'未持房卡不可飞入');
   startAt(-35,107,513,0);level(old);
   simulate(.8,['KeyW','Equal'],.044);check(flight.throttle>50,'持续加速',flight.throttle);
   simulate(1.56,['KeyW','Minus'],.044);check(flight.throttle<50,'持续减速',flight.throttle);
   level(6);
 } finally{
   clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   state.peer=initial.peer;state.seat=initial.seat;state.started=initial.started;state.time=initial.t;sound.enabled=initial.sound;
   place(start.x,start.z,start.yaw,start.pitch,start.y)
 }
 return JSON.stringify({checks,flights,doors,sweeps,speeds,passed,failed})
})()
