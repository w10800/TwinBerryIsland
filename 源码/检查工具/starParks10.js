(()=>{
 // The two islands and the three hillside parks share their world data
 // with the freshwater renderer. Walk the complete survey in both directions,
 // and use a real kayak footprint to check the navigable spans.
 const old={...P},info={seat:state.seat,nav:state.nav,peer:state.peer,joined:state.joined};
 const eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov;
 const snap=Trips.snapshot,heading=myBoat.yaw,W=StarIsle10;
 const report={dry:Province.dry,km:0,walks:0,steps:0,edges:0,launches:0,kayak:0,
    parks:0,locked:0,photos:0,checks:0,trees:W.treePlots.length,failed:[]};
 const f=n=>+n.toFixed(3);
 const check=(ok,...why)=>{report.checks++;if(!ok&&report.failed.length<23)report.failed.push(why);return !!ok};
 function walk(line,tag){
    const start=line[0];
    place(start.x,start.z,0,0,supportAt(start.x,start.z,start.y));
    report.walks++;
    for(let j=1;j<line.length;j++){
       const a=line[j-1],b=line[j],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.17);
       for(let i=1;i<=n;i++){
          const k=i/n,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k,y=a.y+(b.y-a.y)*k;
          report.steps++;
          if(!traverseGround(x,z)||!grounded||abs(P.y-y)>.388){
             const h=supportAt(x,z,P.y),v=solidAtFoot(x,z,h);
             return check(false,'湖径',tag,j,f(x),f(z),f(P.y),f(h),v?.kind||v)
          }
       }
    }
    return true
 }
 const press=k=>{if(k)Trips.press(k);if(Trips.active){Trips.tick(.028);Trips.lens(state.time,.028)}};
 try{
    state.joined=false;state.peer=null;state.seat=0;clearKeys();
    check(abs(Province.dry-1e8)<2000,'全岛干地',Province.dry);
    for(const {id,length,samples:s} of W.routes){
       report.km+=length/1000;
       walk(s,id+'→');walk(s.slice().reverse(),id+'←');
       let crossings=0;
       for(let [i,q] of s.entries()){
          for(let side of [-1,1]){
             const u=side*(q.r-.755);
             const x=q.x+q.nz*u,z=q.z-q.nx*u,y=supportAt(x,z,q.y);
             const b=solidAtFoot(x,z,y,.267,1.822,false);
             check(!b,'路边净空',id,i,f(x),f(z),b?.kind||b);report.edges++
          }
          if(id<5||q.depth<21||i%9===0||q.y<4.9)continue;
          myBoat.yaw=Math.atan2(q.nz,q.nx);
          for(let s=-14;s<=14;s+=.327){
             const x=q.x+s*q.nz,z=q.z-s*q.nx;
             check(boatCanGo(x,z),'桥下水道',id,i,f(x),f(z));report.kayak++
          }
          const h=headroom(q.x,q.z,-.32)+bodyHeight;
          check(h>4.451,'桥下净空',id,i,f(h));crossings++;report.launches++
       }
       if(id>=5)check(crossings>=13,'可划行断面',id,crossings)
    }
    const seam=LakeLinks100.links[0].points.slice(-23).concat(LakeWalk100.sites[0].track.slice(0,60));
    walk(seam,'旧木径');walk(seam.reverse(),'木径回程');
    let shot='';
    Trips.snapshot=title=>{shot=title;report.photos++};
    for(const p of W.waypoints){
       const entry=warpSite(p.key);
       if(!check(!!entry,'地标',p.key))continue;
       place(entry.x,entry.z,entry.yaw,entry.pitch,entry.y);discover();
       check(state.nearest===p.act,'活动入口',p.key,state.nearest?.label);
       interact();press();const s=Trips.active;
       if(!check(!!s,'启动',p.key))continue;
       report.parks++;
       if(p.key==='starDial10'){
          press('Space');check(s.ring===0&&s.message,'错位锁定');
          for(let [k,n] of [['KeyC',3],['KeyQ',4],['KeyC',5]]){
             for(let j=0;j<n;j++)press(k);
             press('Space');report.locked++;check(s.ring===report.locked,'锁定',k,s.ring)
          }
       }else{
          for(let i=0;i<3;i++)press('KeyQ');
          const full=cam.fov;press('KeyC');check(cam.fov<full,'变焦',p.key)
       }
       shot='';press('Space');check(shot===s.title,'留影',p.key,shot);
       press('KeyE');check(!Trips.active,'结束',p.key);
       if(p.key==='starDial10'){
          p.activate();check(Trips.active?.ring===0,'星盘重开');Trips.leave(true)
       }
    }
 }finally{
    Trips.snapshot=snap;myBoat.yaw=heading;
    if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();Object.assign(state,info);
    place(old.x,old.z,old.yaw,old.pitch,old.y);cam.position.copy(eye);cam.quaternion.copy(rot);
    cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 report.km=f(report.km);return report
})()
