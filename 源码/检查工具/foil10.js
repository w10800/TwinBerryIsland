(()=>{
 const saved={p:{...P},seat:state.seat,peer:state.peer,started:state.started,sound:sound.enabled,t:state.time,mark:SurfDrive10.mark,flight:Flight10.mark};
 const failed=[],speeds=[],B=SurfDrive10;let cases=0,samples=0;
 const ok=(v,k,extra=null)=>{cases++;if(!v&&failed.length<20)failed.push([k,extra])};
 const n=x=>Math.round(x*100)/100,capture=()=>[state.travel,n(P.x),n(P.y),n(P.z),n(state.speed)];
 function run(t,pressed,dt){
   clearKeys();for(let k of pressed)keys.add(k);
   for(let i=0;i<Math.ceil(t/dt);i++){
     let h=min(dt,t-i*dt);
     if(h<=1e-9)continue;
     state.time+=h;seek(h);
     samples++;
     if(state.travel==='foil')ok(state.speed<=44.05&&Number.isFinite(state.speed)&&P.y===.02&&inLagoon(P.x,P.z),'航行',capture())
   }
   clearKeys()
 }
 function set(n){for(let i=0;B.mark!==n&&i<14;i++)B.notch(Math.sign(n-B.mark))}
 try{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   state.started=true;state.peer=null;state.ride=null;sound.enabled=false;
   for(let dt of [1/120,1/60,1/30,.072,.163]){
     place(90,410,PI,-.156);toggleTravel();
     ok(state.travel==='foil','启动',capture());set(4);
     run(1.93,['KeyW'],dt);
     const cruise=state.speed;ok(abs(cruise-18)<.16,'巡航',capture());
     run(1.732,['KeyW','ShiftLeft'],dt);
     const fast=state.speed;ok(abs(fast-44)<.28,'冲刺',capture());
     const z=P.z;run(.513,['KeyW','KeyX'],dt);
     const brake=state.speed;ok(brake<.02&&abs(P.z-z)<1.38,'刹车',[capture(),P.z-z]);
     run(1.573,['KeyW','Minus'],dt);
     ok(B.mark===0&&state.speed<3.077,'持续降挡',capture());
     run(2.66,['KeyW','Equal'],dt);ok(B.mark===9&&state.speed>43.1,'持续升挡',capture());
     const top=state.speed;
     run(.231,['KeyW','ArrowRight'],dt);ok(state.bank<-.07,'转弯侧倾',capture());
     run(.317,['KeyX'],dt);set(1);mobilityHUD();
     ok(!$('throttle10').hidden&&$('jetValue10').textContent==='6','读数',capture());
     canv.dispatchEvent(new WheelEvent('wheel',{deltaY:-80,cancelable:true}));
     ok(B.mark===2,'滚轮',B.mark);
     ok(Flight10.mark===saved.flight,'空中档位独立不变',Flight10.mark);
     speeds.push([n(dt),n(cruise),n(fast),n(brake),n(top)]);dismount(false);
     ok(state.swim,'收板',capture());
   }
   for(let seat of [0,1]){
     state.seat=seat;place(90,420,PI,0);toggleTravel();
     set(9);run(.78,['KeyW'],1/60);
     const z=P.z+4;
     const remove=liveBlock(P.x,z,9,.06,0,-.11,4,'wall');
     try{
       run(.58,['KeyW'],.145);
       ok(state.travel==='foil'&&P.z<z-1.13&&state.speed<.1,'薄墙拦截',[capture(),z])
     }finally{remove()}
     set(saved.mark);dismount(false)
   }
 }finally{
   clearKeys();state.seat=saved.seat;state.time=saved.t;state.peer=saved.peer;sound.enabled=saved.sound;state.started=saved.started;
   const p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y);mobilityHUD()
 }
 return JSON.stringify({cases,samples,speeds,failed})
})()
