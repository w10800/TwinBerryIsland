(()=>{
 // One selected speed applies throughout free flight. Automatic landing
 // owns a local preset and must leave the cruise setting intact.
 const init={...P},saved={mark:Flight10.mark,third:state.third,peer:state.peer,seat:state.seat,time:state.time,nav:state.nav,sound:sound.enabled};
 const f=x=>+x.toFixed(4);
 const R={failed:[],checks:0,frames:0,starts:0,landings:0,maxV:0,drift:0,profiles:[]};
 const point=()=>[P.x,P.y,P.z].map(f);
 const ok=(v,label,...why)=>{R.checks++;if(!v&&R.failed.length<32)R.failed.push([label,point(),...why]);return !!v};
 const frame=dt=>{state.time+=dt;seek(dt);R.frames++;if(state.travel==='wing')R.maxV=max(R.maxV,-flight.vertical)};
 const drive=(duration,dt,list)=>{
    clearKeys();for(const k of list)keys.add(k);
    for(let elapsed=0;elapsed<duration-1e-8;elapsed+=dt)frame(min(duration-elapsed,dt));
    clearKeys()
 };
 function preset(n){for(let j=0;j<18&&Flight10.mark!==n;j++)Flight10.notch(Math.sign(n-Flight10.mark))}
 function start(x=75,z=-311,h=831,n=6){
    clearKeys();place(x,z,0,-.26,h);toggleWing();R.starts++;
    ok(state.travel==='wing','起飞');preset(n);state.climbing=false
 }
 try{
    state.seat=0;state.peer=null;sound.enabled=false;
    for(const dt of [1/120,1/60,.044,.097,.16]){
       start();
       drive(.837,dt,['KeyQ']);const ordinary=-flight.vertical;
       drive(1.063,dt,['KeyQ','ShiftLeft']);const full=-flight.vertical;
       ok(abs(ordinary-50)<.072&&abs(full-140)<.091,'手动下降加速',dt,ordinary,full);
       const foot=P.y;drive(.27,dt,['KeyX','KeyQ']);const rest=foot-P.y;
       ok(abs(flight.liftSpeed)<.035&&rest<2.49,'快速刹停',dt,rest);
       drive(1.68,dt,['KeyQ','Equal']);const fast=-flight.vertical;
       drive(1.86,dt,['KeyQ','Minus']);const slow=-flight.vertical;
       ok(fast>139.88&&slow<8.11,'按住调速',fast,slow);
       preset(6);drive(.231,dt,['KeyX']);toggleWing();
       drive(.881,dt,[]);const landing=-flight.vertical;
       Flight10.notch(1);Flight10.notch(1);drive(.66,dt,[]);
       ok(state.autoLand&&Flight10.setpoint===80&&abs(-flight.vertical-80)<.18&&landing>49.7,'F 降落中调速',landing,-flight.vertical);
       drive(.818,dt,['KeyQ']);ok(-flight.vertical>139.71,'F 触屏速降',-flight.vertical);
       drive(.31,dt,['KeyX']);ok(state.travel==='wing'&&!state.autoLand&&Flight10.mark===6&&abs(flight.liftSpeed)<.057,'打断并保留巡航挡');
       R.profiles.push([dt,ordinary,full,rest,fast,slow,landing].map(f));
       for(const [x,z] of [[75,-311],[4435,-1045],[5444-28.42,-1012],[290,522],[-669.66,-689.13]]){
          start(x,z,812,11);
          const top=Flight10.base(x,z,812),stop=max(.029,top+.029);
          let lowY=P.y,lowSpeed=0;
          keys.add('KeyQ');keys.add('ShiftRight');
          for(let j=0;j<Math.ceil(12/dt);j++){
             frame(dt);lowY=min(lowY,P.y);
             if(P.y-stop<2.6&&P.y-stop>.066)lowSpeed=max(lowSpeed,-flight.liftSpeed);
             if(P.y<stop+.058)break
          }
          clearKeys();drive(.235,dt,[]);
          ok(state.travel==='wing'&&lowY>=stop-.039&&abs(P.y-stop)<.168&&lowSpeed<15,'高速过渡与悬停',x,z,dt,top,lowY,P.y,lowSpeed);
          toggleWing();drive(1.63,dt,[]);
          const pass=(!state.travel&&grounded&&abs(P.y-top)<.438)||(state.travel==='wing'&&!state.autoLand&&Flight10.fit(P.x,P.y,P.z)&&P.y>=top-.027);
          ok(pass,'悬停后收包',x,z,dt,top,P.y);
          start(x,z,812,11);toggleWing();
          const startAt=state.time;
          keys.add('ShiftRight');
          for(let j=0;j<Math.ceil(12/dt)&&state.autoLand;j++)frame(dt);
          clearKeys();
          const arrived=P.y,elapsed=state.time-startAt;
          drive(.63,dt,[]);
          const offset=hypot(P.x-x,P.z-z);
          R.drift=max(R.drift,offset);
          ok(!state.autoLand&&elapsed<8.71&&offset<.01&&P.y>=top-.445&&P.y<=top+.25&&abs(P.y-arrived)<.45,'原地自动速降',x,z,dt,top,P.y,elapsed);
          R.landings++
       }
    }
    ok(R.maxV>139.9&&R.maxV<140.13,'上限',R.maxV)
 }finally{
   clearKeys();state.travel='wing';state.autoLand=false;preset(saved.mark);
   state.peer=saved.peer;state.seat=saved.seat;state.time=saved.time;state.nav=saved.nav;state.third=saved.third;sound.enabled=saved.sound;
   place(init.x,init.z,init.yaw,init.pitch,init.y)
 }
 return R
})()
