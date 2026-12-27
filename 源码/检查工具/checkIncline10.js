(()=>{
 const A=Incline10,start={...P},old={seat:state.seat,joined:state.joined,peer:state.peer,time:state.time,nav:state.nav,sound:sound.enabled};
 const out={failed:[],frames:0,rides:0,calls:0,partners:0,views:0,track:0,spawns:0,minClearance:100,maxStep:0,maxSlope:0};
 const f=x=>+x.toFixed(4),at=()=>[P.x,P.y,P.z].map(f);
 const check=(ok,...a)=>{if(!ok&&out.failed.length<17)out.failed.push([...a,at()]);return !!ok};
 try{
    clearKeys();sound.enabled=false;state.peer=null;state.joined=false;
    for(let i=0;i<=500;i++)for(let u of [-2.374,-1.307,0,1.307,2.374]){
       const d=A.run*i/500,v=A.at(u,-d*65.4514/A.run,d);
       const gap=v.y-groundY(v.x,v.z);out.minClearance=min(out.minClearance,gap);
       if(i>4&&i<496)check(gap>=1.821,'下穿',i,u,gap);
       out.track++
    }
    for(const p of A.stops){
       state.seat=0;const a=warpSite(p.id,0);state.peer={...a};
       const b=warpSite(p.id,1);state.peer=null;
       if(check(a&&b,'双人落位',p.id)){
          check(hypot(b.x-a.x,b.z-a.z)>1.11,'座位重叠',p.id);
          out.spawns+=2
       }
    }
    for(const dt of [1/60,.07,.146])for(let i of [0,1])for(let seat of [0,1]){
       state.seat=seat;state.joined=true;
       const p=A.stops[i],q=A.stops[1-i];
       check(warpTo(p.id,{silent:true}),'传送',i);
       discover();
       if(!check(String(state.nearest?.label).includes('听岚斜梯'),'E键',p.id,state.nearest?.label))continue;
       interact();const s=Trips.active;
       if(!check(s&&s.kind===A.kind,'车门',i))continue;
       out.calls++;
       let moving=0,phase=0,lens=0;
       for(let j=0;Trips.active&&j<Math.ceil((A.total+1)/dt);j++){
          const y=P.y,x=P.x,z=P.z;
          state.time+=dt;Trips.tick(dt);out.frames++;
          if(!Trips.active)break;
          const age=s.age;
          if(age>3.28&&age<3.17+A.duration){
             const car=A.cars[s.slot],pos=A.at(car.u+(seat?.343:-.343),car.h+.016,car.d);
             check(hypot(P.x-pos.x,P.z-pos.z,P.y-pos.y)<.002,'人车不同步',i,seat,age);
             moving++;check((q.y-p.y)*(P.y-y)>=-.001,'逆向',i,age);
             const step=hypot(P.x-x,P.y-y,P.z-z);out.maxStep=max(step,out.maxStep);
             check(step<dt*12.12,'瞬移',step,dt);
             if(age>5+phase*4&&phase<3){Trips.press('KeyC');phase++}
             if(!(j%9)){
               Trips.lens(state.time,dt);out.views++;
               check([...cam.position.toArray(),...cam.quaternion.toArray()].every(Number.isFinite),'镜头');
               const n=Trips.net();check(n?.from===i&&n.slot===s.slot,'同乘数据');lens|=1<<s.view;
               // Deliberately lag the last remote packet. Verify the visible
               // model itself, not only that both packets name the same car.
               state.peer={trip:{...n,age:age-.296},wave:false};
               const other=partnerModels[1-seat].root;
               other.position.set(P.x,P.y-1,P.z+3);
               A.castCompanion(state.time);
               const beside=A.at(car.u+(seat?-.343:.343),car.h+.016,car.d);
               check(other.visible&&other.position.distanceTo(beside)<.004,'同伴离开车厢',age,s.slot);
               out.partners++;other.visible=false;state.peer=null
             }
          }
       }
       check(moving>90&&lens===7,'巡航/视角',i,moving,lens);
       check(!Trips.active&&hypot(P.x-q.x,P.z-q.z)<1.45&&abs(P.y-q.y)<.061&&!blocked(P.x,P.z,P.y),'站台',q.id);
       out.rides++
    }
    const [p,q]=A.stops,plan=IslandLines10.find(q.id,p);
    check(plan?.services.some(e=>e.line.kind===A.kind),'地图换乘',p.id,q.id);
    warpTo(p.id,{silent:true});A.ride(0);
    for(let j=0;j<140;j++){state.time+=.069;Trips.tick(.069)}
    Trips.leave(true);check(!A.active&&!blocked(P.x,P.z,P.y),'安全中止')
 }finally{
    if(Trips.active)Trips.leave(true);clearKeys();
    Object.assign(state,{seat:old.seat,joined:old.joined,peer:old.peer,time:old.time,nav:old.nav});sound.enabled=old.sound;
    place(start.x,start.z,start.yaw,start.pitch,start.y)
 }
 out.maxStep=f(out.maxStep);out.minClearance=f(out.minClearance);return out
})()
