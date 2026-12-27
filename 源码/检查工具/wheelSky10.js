(()=>{
 // Inspect both faces of the 110 m wheel at every 0.25 degree. A rotating
 // cabin may meet the loading platform, never a neighbouring solid.
 const W=MoonWheel,[X,Y,Z]=Ridge.wheel,raw=W.radius;
 const R={checks:0,steps:0,ways:0,seconds:0,poses:0,views:0,holes:0,held:0,clearance:Infinity,apex:W.seat(60).y+1.471,failed:[]};
 const backup={...P},prev={seat:state.seat,peer:state.peer,started:state.started,nav:state.nav,time:state.time};
 const eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov,clock=Trips.clock;
 const assert=(ok,...k)=>{R.checks++;if(!ok&&R.failed.length<27)R.failed.push(k)};
 const f=n=>+n.toFixed(3),fmt=p=>[f(p.x),f(p.y),f(p.z)];
 try{
    state.peer=null;state.started=true;state.nav='';clearKeys();stopMotion();
    assert(W.cars.length===W.count&&W.count===32&&raw===55,'轮体尺寸');
    assert(W.seat(0).y>4.95&&W.seat(60).y>=115,'轮顶',fmt(W.seat(60)));
    // The rim sweep is hollow. At the two thirds stations a player can
    // pass between the outriggers, behind either face of the spokes.
    for(let j=0;j<1440;j++){
       const a=j*TAU/1440,mid=W.seat(j/12);
       assert(abs(hypot(mid.x-X,mid.y-Y,mid.z-Z)-raw)<.001,'半径',j);
       assert(partial9.wheelGuard(mid.x,mid.z,mid.y-.849,.27,1.82),'座舱实体',j);R.held++;
       const p=W.xyz(31*cos(a),Y+31*sin(a),0);
       if(!partial9.wheelGuard(p.x,p.z,p.y-.849,.27,1.82))R.holes++;
       // Fixed frame members sit outside the cabin ring. A small margin
       // above the loading deck is intended for bearing contact.
       if(mid.y>7.822){
         for(const b of walls.get(locKey(mid.x,mid.z))||[]){
            if(b.top<mid.y-1.23||b.bottom>mid.y+1.48)continue;
            if(hit(b,mid.x,mid.z,1.321))assert(false,'运行扫掠',j,fmt(mid),b.kind,[f(b.x),f(b.z),f(b.bottom),f(b.top)])
         }
       }
       if(j%12===0){
          const sec=j/12;
          W.rotate(sec);
          for(let i=0;i<W.count;i++){
            const car=W.cars[i],other=W.cars[(i+1)%W.count];
            const q=W.xyz(car.position.x,car.position.y+Y,car.position.z),actual=W.seat(sec+i*120/W.count);
            R.clearance=min(R.clearance,other.position.distanceTo(car.position)-2.942);
            R.poses++;assert(q.distanceTo(actual)<.001,'茶舱相位',sec,i)
          }
       }
    }
    assert(R.clearance>7.8&&R.holes>1400,'开敞间距',R.clearance,R.holes);
    const routes=groundRoutes[26].segments,junction=routes.findIndex(p=>p.x>-53.8);
    const common=W.xyz(0,1.764,12.497),toe=W.xyz(7.3,0,12.497);
    toe.y=groundY(toe.x,toe.z);
    const west=MoonBay10.bridges.find(s=>s.title==='西引桥');
    const fromBay=Array.from({length:61},(_,i)=>new V(...west.point(1-i/60)));
    for(const [name,route] of [
       ['沙滩',[toe]],['西边栈道',routes],['南向亭廊',groundRoutes[27].segments.slice().reverse().concat(routes.slice(junction))],['西引桥',fromBay]
    ])for(const reverse of [false,true]){
       const path=route.concat([common,W.land]);if(reverse)path.reverse();
       const start=path[0];
       place(start.x,start.z,0,0,supportAt(start.x,start.z,start.y));
       reportPath:for(let j=1;j<path.length;j++){
          const a=path[j-1],b=path[j],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.131);
          for(let i=1;i<=n;i++){
             const u=a.x+(b.x-a.x)*i/n,v=a.z+(b.z-a.z)*i/n;
             const foot=walkSupport10(u,v,P.y,bodyRadius);
             R.steps++;
             if(!traverseGround(u,v)||!grounded||abs(foot-P.y)>.301){
                const obj=solidAtFoot(u,v,foot);
                assert(false,name,reverse,j,i,f(u),f(v),f(foot),obj?.kind||obj);
                break reportPath
             }
          }
       }
       R.ways++
    }
    let now=clock();
    Trips.clock=()=>now;
    for(let seat of [0,1]){
       state.seat=seat;
       const p=W.xyz(0,1.764,11.16);
       place(p.x,p.z,-W.angle,0,p.y);
       for(let k=0;k<=100;k++){
          const q=W.xyz(0,0,11.16+(4.515-11.16)*k/100);
          assert(traverseGround(q.x,q.z)&&grounded,'茶座入口',k,fmt(P));R.steps++
       }
       discover();
       assert(abs(P.y-3.753)<.03&&state.nearest?.label.includes('摩天轮'),'登轮',fmt(P),state.nearest?.label);
       interact();
       if(Trips.active?.kind!=='wheel'){assert(false,'茶舱未启动');break}
       const s=Trips.active;
       for(let t=0;t<120;t+=.25){
          now=s.start+t;s.tick(.25,{h:0,v:0});
          const q=W.seat(t);R.seconds+=.25;
          assert(hypot(q.x-P.x,q.z-P.z,q.y-P.y-.972)<.008,'玩家位置',seat,t);
          if(t%15===0)for(let view of [0,1,2]){
             s.view=view;s.lens();R.views++;
             assert(cam.position.toArray().every(Number.isFinite)&&cam.fov>45,'机位',view);
             if(view===2)for(let i=0;i<120;i+=2){
                const v=W.seat(i).project(cam);
                assert(abs(v.x)<.963&&abs(v.y)<.963&&abs(v.z)<1,'舱外取景',i,v.x,v.y)
             }
          }
       }
       now=s.start+120.01;Trips.tick(.01);
       assert(!Trips.active&&grounded&&abs(P.y-W.land.y)<.1&&hypot(P.x-W.land.x,P.z-W.land.z)<2.1,'落客',seat,fmt(P))
    }
    if(Trips.active)Trips.leave(true);
    Trips.play('baySky');Trips.press('KeyD');Trips.lens(state.time,.01);R.terrace=0;
    for(let i=0;i<120;i++){
       const v=W.seat(i).project(cam);
       if(abs(v.x)<1&&abs(v.y)<1&&abs(v.z)<1)R.terrace++
    }
    if(cam.aspect>1.51)assert(R.terrace===120,'观海台全景',R.terrace);
    Trips.press('KeyC');Trips.lens(state.time,.01);
    const centre=new V(X,Y,Z).project(cam);
    assert(cam.fov<44&&abs(centre.x)<.08&&abs(centre.y)<.08,'变焦中心',fmt(centre))
 }finally{
    if(Trips.active)Trips.leave(true);
    Trips.clock=clock;Object.assign(state,prev);place(backup.x,backup.z,backup.yaw,backup.pitch,backup.y);
    cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 R.clearance=f(R.clearance);
 return R
})()
