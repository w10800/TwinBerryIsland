(()=>{
 // Follow the same navigation pointer that appears above the player's
 // board, including the turn from open sea back to the opposite landing.
 const A=RiverRun10,stops=TideLandings10.stops;
 const old={p:{...P},time:state.time,started:state.started,seat:state.seat,peer:state.peer,sound:sound.enabled,nav:state.nav,mark:SurfDrive10.mark};
 const out={starts:0,finishes:0,steps:0,km:0,breaks:0,gear:0,stop:0,failed:[],runs:[]};
 const f=x=>+x.toFixed(3),foot=()=>[f(P.x),f(P.y),f(P.z)];
 const check=(v,...reason)=>{if(!v&&out.failed.length<21)out.failed.push([...reason,foot()]);return !!v};
 const step=dt=>{state.time+=dt;seek(dt);A.update(state.time);out.steps++};
 const set=n=>{for(let i=0;i<13&&SurfDrive10.mark!==n;i++)SurfDrive10.notch(Math.sign(n-SurfDrive10.mark))};
 const reset=()=>{
    if(state.modal)closeSheet();A.end();clearKeys();
    if(state.travel==='foil'){set(old.mark);dismount(false)}
 };
 try{
    sound.enabled=false;state.peer=null;state.started=true;
    for(let i=0;i<4;i++){
       reset();const north=i%2===0,dir=i<2?1:-1,a=stops[dir>0?0:1],b=stops[dir>0?1:0];
       state.seat=i%2;
       if(i===0||i===3){
          check(warpTo(a.id,{silent:true}),'落位',a.id);
          discover();check(String(state.nearest?.label).includes('穿越澜江'),'站牌',state.nearest?.label);
          interact()
       }else check(Trips.play(a.id),'地图体验',a.id);
       const item=$('choice'+(north?0:1));
       if(!check(item?.textContent.includes(north?'北水道':'南水道'),'选线',a.id))continue;
       item.click();
       if(!check(state.travel==='foil'&&A.current?.route.north===north&&navTarget()===A.target,'没有上板',a.id))continue;
       out.starts++;let j=0,still=0,travel=0,maxSpeed=0;
       const dt=[1/30,.079,.11,.047][i];
       set(9);keys.add('KeyW');
       while(A.current&&++j<Math.ceil(330/dt)){
          const goal=navTarget(),x=P.x,z=P.z;
          if(!check(goal&&Number.isFinite(goal.x+goal.z),'导航点'))break;
          P.yaw=Math.atan2(goal.x-x,z-goal.z);
          if(j===312){set(5);out.gear++}if(j===410)set(9);
          if(hypot(b.launch.x-x,b.launch.z-z)<164)set(4);
          if(j===515){
             keys.add('KeyX');for(let k=0;k<75;k++)step(.024);keys.delete('KeyX');
             check(state.speed<.112&&!!A.current,'刹车或路线丢失');out.stop++
          }
          step(dt);maxSpeed=max(maxSpeed,state.speed);
          const m=hypot(P.x-x,P.z-z);travel+=m;still=m<.013?still+1:0;
          if(!check(state.travel==='foil'&&(!A.current||state.nav===A.tag),'提前中断',i)||!check(still<92,'停滞',goal.x,goal.z))break
       }
       const distance=hypot(P.x-b.launch.x,P.z-b.launch.z);
       if(check(!A.current&&!state.nav&&state.travel==='foil'&&distance<13&&maxSpeed>43.7,'终点',i,distance,maxSpeed))out.finishes++;
       out.km+=travel*.001;out.runs.push({a:a.id,b:b.id,north,steps:j,metres:f(travel),speed:f(maxSpeed),arrival:f(distance)})
    }
    for(let [i,start] of stops.entries()){
       reset();state.seat=0;warpTo(start.id,{silent:true});
       check(A.select(start,true),'试航');
       if(i===0)toggleTravel();else warpTo('pearlAquarium10',{silent:true});
       A.update(state.time);
       if(check(!A.current&&state.nav!==A.tag&&state.travel!=='foil'&&!A.target,'主动退出'))out.breaks++
    }
 }finally{
    reset();state.peer=old.peer;state.seat=old.seat;state.started=old.started;state.time=old.time;state.nav=old.nav;
    sound.enabled=old.sound;place(old.p.x,old.p.z,old.p.yaw,old.p.pitch,old.p.y)
 }
 out.km=f(out.km);return out
})()
