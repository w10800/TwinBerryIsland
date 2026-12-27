(()=>{
 // Run from districts.cjs on its disposable offline page. Both swimmers
 // and the surfboard move through the real terrain and collision solver.
 const S=TideLandings10,save={...P},peer=state.peer,old=state.time,seat=state.seat;
 const mark=SurfDrive10.mark,snd=sound.enabled,eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov;
 const R={failed:[],steps:0,walking:0,channels:0,runs:[],visits:0,draws:0,triangles:0,checks:0};
 const test=(ok,...why)=>{R.checks++;if(!ok&&R.failed.length<21)R.failed.push(why);return ok};
 const r=x=>+x.toFixed(4),pt=(s,u,v)=>({x:s.X+u,z:s.Z+s.e*v});
 function walk(s,pts,name){
    const a=pts[0];place(a.x,a.z,0,0,surfaceAt(a.x,a.z,2));
    for(let i=1;i<pts.length;i++){
       const a=pts[i-1],b=pts[i],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.105);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let j=1;j<=n;j++){
          const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=P.y;
          const ok=traverseGround(x,z);
          if(!ok||!grounded||abs(y-P.y)>stepLimit+.006||hypot(P.x-x,P.z-z)>.009){
             const h=solidAtFoot(x,z,supportAt(x,z,y),.266,1.82,false);
             test(false,s.id,name,r(x),r(z),r(y),r(P.y),h?.kind||h||'',h?.x,h?.z);
             return false
          }
          R.steps++
       }
    }
    return true
 }
 function throttle(n){for(let i=0;i<12&&SurfDrive10.mark!==n;i++)SurfDrive10.notch(Math.sign(n-SurfDrive10.mark))}
 try{
    clearKeys();sound.enabled=false;state.peer=null;state.seat=0;
    test(S.stops.length===2&&S.benches.length===2,'stops');
    for(const s of S.stops){
       const {x,y,z,yaw,launch:b,aim}=s;
       const gap=hypot(b.x-x,b.z-z);
       test(abs(surfaceAt(x,z,y)-y)<.006&&!solidAtFoot(x,z,y,.4,1.87),s.id,'boarding');
       test(S.reserved(x,z,0)&&S.reserved(s.land.x,s.land.z,1.6),s.id,'shore');
       for(const k of [-1.33,-.67,0,.67,1.33]){
          const a=pt(s,k,-16),b=pt(s,k,22.225);
          if(walk(s,[a,b],'down '+k))test(P.y<-.37,s.id,'water');
          if(walk(s,[b,a],'up '+k))test(P.y>1.49,s.id,'shoreline')
       }
       // Step off the ramp with the normal W key held, get wet, then
       // climb back from deep water without using place() in between.
       const end=pt(s,0,-15.34);place(end.x,end.z,0,0,groundY(end.x,end.z));
       for(let direction of [1,-1]){
          clearKeys();keys.add('KeyW');
          P.yaw=direction*s.e>0?PI:0;
          let frames=0;
          while(direction*((P.z-s.Z)*s.e-(direction===1?22.1:-14.93))<0&&frames++<380){
             state.time+=.032;seek(.032);R.walking++
          }
          test(frames<380&&grounded&&state.swim===(direction===1),s.id,'W',direction,frames,r(P.y),r(P.z))
       }
       clearKeys();stopMotion();
       const pair=safeSite(x+1.32*cos(yaw),z+1.32*sin(yaw),y,false,1.67,{x,y,z});
       test(!!pair&&abs(pair.y-y)<.12,s.id,'companion berth');
       const bench=s.bench;
       if(walk(s,[s,pt(s,0,(bench.z-s.Z)*s.e),bench],'seat')){
          test(bench.seatAction.when()&&hypot(x-bench.x,z-bench.z)>6.8,s.id,'seat prompt');
          bench.seatAction.fn();const trip=Trips.active;
          if(test(trip?.kind==='rest9',s.id,'sitting')){
             trip.lens();for(const k of ['KeyC','KeyF'])trip.buttons.find(b=>b[0]===k)[2]();
             trip.lens();R.visits++;Trips.leave(true)
          }
       }
       if(!test(gap>4&&gap<9&&groundY(b.x,b.z)<-.64&&surfFree(b.x,b.z,b.yaw),s.id,'launch',gap))continue;
       const dir=Math.sign(aim.x-b.x),q=Province.pearl10;
       test(abs(q.at(aim.x).z-aim.z)<.001&&abs(aim.x-b.x)>=30&&abs(aim.x-b.x)<=50,s.id,'heading');
       for(let i=0;i<=160;i++){
          const u=b.x+(aim.x-b.x)*i/160,v=b.z+(aim.z-b.z)*i/160;
          test(surfFree(u,v,b.yaw)&&groundY(u,v)<-.25,s.id,'water gap',i);
          R.channels++
       }
       for(const dt of [.033,.071]){
          clearKeys();place(b.x,b.z,b.yaw,-.04);toggleTravel();
          if(!test(state.travel==='foil',s.id,'mount'))continue;
          throttle(9);keys.add('KeyW');keys.add('ShiftLeft');
          let i=0,dist=0,speed=0;
          while((aim.x+112*dir-P.x)*dir>1&&i++<671){
             const x=P.x,z=P.z,near=hypot(aim.x-x,aim.z-z);
             const t=x+26*dir;
             if(near<23||dir*(x-aim.x)>=0)P.yaw=Math.atan2(t-x,z-q.at(t).z);
             state.time+=dt;seek(dt);
             dist+=hypot(P.x-x,P.z-z);speed=max(speed,state.speed);
             if(!test(state.travel==='foil'&&P.y===.02&&surfFree(P.x,P.z,P.yaw),s.id,'foil',i,r(P.x),r(P.z)))break
          }
          test(i<671&&speed>42&&abs(P.z-q.at(P.x).z)<1.62,s.id,'main course',i,r(P.x),r(P.z));
          R.runs.push([s.id,dt,i,r(dist),r(speed)]);clearKeys();throttle(mark);dismount(false)
       }
    }
    for(let p of S.trees)test(abs(groundY(p.x,p.z)-p.y)<.007,'root',p.x,p.z);
    for(let p of S.roofs)test(Skins10.support(p.x,p.z,100,0,-1)>4.31,'roof',p.x,p.z);
    S.root.traverse(o=>{
       if(!o.isMesh)return;
       const g=o.geometry;R.draws++;R.triangles+=(g.index||g.attributes.position).count/3;
       test(g.attributes.position.array.every(Number.isFinite),'finite',o.name)
    })
 }finally{
    clearKeys();if(Trips.active)Trips.leave(true);
    if(state.travel==='foil'){throttle(mark);dismount(false)}
    state.time=old;state.peer=peer;state.seat=seat;sound.enabled=snd;
    place(save.x,save.z,save.yaw,save.pitch,save.y);
    cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix()
 }
 return R
})()
