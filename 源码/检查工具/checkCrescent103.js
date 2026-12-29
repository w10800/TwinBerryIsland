(()=>{
 // This diagnostic only runs in an isolated offline profile. It visits both
 // side rooms by walking, never by assigning the player's position there.
 if(Citizen.online||Citizen.profile.hotel||Trips.active)throw Error('请使用空闲的单人测试档');
 const G=Gateway10,D=G.design,old={...P},oldCamera=cam.position.clone(),rotation=cam.quaternion.clone();
 const report={floors:0,art:0,passages:0,seats:0,doors:0,steps:0,sight:0,reading:0,gifts:0,fitted:0,lockout:0,checks:0,failed:[]};
 const check=(ok,...detail)=>{report.checks++;if(!ok&&report.failed.length<36)report.failed.push(detail);return !!ok};
 const saved=Object.getOwnPropertyDescriptor(Citizen,'profile'),profile=Citizen.profile;
 const flags={third:state.third,time:state.time,peer:state.peer,nav:state.nav,seat:state.seat};
 const oldFov=cam.fov,f=n=>+n.toFixed(3);
 let hotel=null;
 const tick=n=>{while(n--){state.time+=1/60;Trips.cast(state.time,1/60)}};
 function walk(r,x,z,label){
    const ax=P.x,az=P.z,n=Math.ceil(hypot(x-ax,z-az)/.076);
    for(let i=1;i<=n;i++){
       const u=ax+(x-ax)*i/n,v=az+(z-az)*i/n;
       tick(1);
       const ok=traverseGround(u,v);
       report.steps++;
       if(!ok||abs(P.y-r.y)>.052||G.roomHere()!==r){
          const o=solidAtFoot(u,v,r.y);
          check(false,label,r.code,f(u),f(v),o?.kind||o,o?.x,o?.z);return false
       }
    }
    return true
 }
 try{
   introDone();state.peer=null;state.third=false;clearKeys();stopMotion();
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...profile,hotel})});
   const paintings=new Set();
   for(const a of D.artwork){
      const mat=a.face.material,img=mat.map.image;
      check(img?.width>=620&&img.height>=348&&mat.side===T.FrontSide,'画芯',a.index,img?.width);
      check(!paintings.has(mat),'展品重复',a.index);paintings.add(mat);
      const front=a.z+(a.a===0?2.011:-2.011);
      place(a.x,front,a.a,0,G.levels[1]);discover();
      check(state.nearest?.label?.includes(Art103.title(a.index)),'画签与展品',a.index,state.nearest?.label);
      interact();check(Trips.active?.title?.includes(Art103.title(a.index)),'近看画作',a.index);
      if(Trips.active){Trips.tick(.05);Trips.lens(state.time,.012);Trips.press('KeyE')}
      report.art++
   }
   check(report.art===6&&D.wings.length===32,'套房和展品数');
   for(const r of G.rooms){
     const x=r.x,y=r.y,z=r.z;
     report.floors++;check(r.salonDoors.length===2,'套房移门',r.code);
     hotel={id:r.id,room:r.room,until:Citizen.now()+500};
     check(Resort9.enterHotel(r.id,r.n),'到房',r.code);
     tick(53);r.closed=(r.n%2===1);
     place(x-3.873,z-4.292,0,0,y);discover();
     const balance=Citizen.profile.cash;
     check(state.nearest?.label?.includes('试穿'),'衣橱提示',r.code);
     interact();
     if(check(Trips.active?.kind==='fitting9','进入衣橱',r.code)){
        const current=Trips.active.preview;
        Trips.press('KeyQ');Trips.lens(state.time,.02);
        check(Trips.active&&Trips.active.preview!==current,'试穿下一件',r.code);
        Trips.press('KeyE');report.fitted++
     }
     check(!Trips.active&&!state.modal&&Citizen.profile.cash===balance,'试穿不扣款',r.code);
     if(Trips.active)Trips.leave(true);
     for(const door of r.salonDoors){
       report.doors++;
       const s=door.s,mid=door.centre;
       const a=x+s*9.916,b=x+s*12.665;
       place(a,mid,s*PI/2,0,y);
       check(!solidAtFoot(a,mid,y),'起点',r.code,s);
       check(!Interaction10.clear(a,y+1.51,mid,b,y+1.51,mid),'闭门有隔断',r.code,s);
       let ok=walk(r,b,mid,'侧厅入口');
       ok=check(door.slide>.998&&abs(door.pane.z-door.leaf.position.z-z)<1e-6,'滑门与玻璃',r.code,s,door.slide)&&ok;
       check(!hit(door.pane,door.x,mid,bodyRadius)&&r.sideShade[s>0?1:0].scale.x<=.119,'门帘让道',r.code,s);
       check(Interaction10.clear(a,y+1.51,mid,b,y+1.51,mid),'开启后视线',r.code,s);
       if(!ok)continue;
       report.passages++;
       const seats=D.seats.filter(q=>q.room===r.n&&q.side===s).sort((u,v)=>v.loc[2]-u.loc[2]);
       check(seats.length>=2,'座位数',r.code,s);
       for(const q of seats){
          const [u,,v]=q.loc;
          if(!walk(r,b,v,'侧厅过道')||!walk(r,u,v,'前往使用位'))break;
          P.yaw=Math.atan2(q.eye[0]-P.x,P.z-q.eye[2]);discover();
          if(!check(state.nearest?.label===q.title,'使用提示',q.title,state.nearest?.label))break;
          interact();
          if(!check(Trips.active?.kind==='rest9','进入会话',q.title,Trips.active?.kind))break;
          Trips.tick(.02);Trips.lens(state.time,.016);
          if(q.title.includes('翻阅岛志')){
             const topics=new Set();
             for(let i=0;i<4;i++){
               Trips.press('KeyD');Trips.tick(.02);Trips.lens(state.time,.016);
               topics.add($('sessionData').textContent.split('　')[0]);
               check(Number.isFinite(cam.position.x+cam.position.y+cam.position.z),'手记镜头',r.code)
             }
             check(topics.size===4,'阅读翻页',r.code,[...topics]);report.reading++;
          }
          if(q.title.includes('螺钿海匣')){
             const box=D.keepsakes.find(o=>o.n===r.n);
             check(box&&Trips.active.wholeFrame,'房卡对应',r.code);
             const art=new Set();
             for(let j=0;j<4;j++){
                Trips.press('KeyQ');Trips.tick(.82);Trips.lens(state.time,.016);
                art.add(box.back.material);check(Number.isFinite(cam.position.length()),'灯塔镜头',r.code);
             }
             check(art.size===4&&box.lid.rotation.x<-1.64&&box.rigs.every(o=>o.rotation.x<.001)&&box.beacon.visible&&
                abs(box.beacon.rotation.z)<.001,'海匣开合',r.code);
             Trips.press('KeyC');Trips.lens(state.time,.016);
             Trips.press('KeyR');check(!box.beacon.visible&&box.lid.rotation.x===0,'合匣',r.code);report.gifts++
          }
          if(q.title.includes('望远镜')){
             let f0=cam.fov;
             for(let j=0;j<2;j++){
                Trips.press('KeyQ');Trips.tick(.02);Trips.lens(state.time,.016);
                check(cam.fov<f0-.25,'变焦',r.code,f0,cam.fov);f0=cam.fov;report.sight++
             }
             Trips.look(.246,.041);Trips.lens(state.time,.016);
             check(Trips.active.pan>0&&Trips.active.tilt>0,'转动镜头',r.code)
          }
          Trips.press('KeyE');
          check(!Trips.active&&hypot(P.x-u,P.z-v)<.016&&!blocked(u,v,y),'起身',q.title);
          report.seats++;
          if(!walk(r,b,v,'回过道'))break
       }
       if(Trips.active)Trips.leave(true);
       if(walk(r,b,mid,'侧厅返程')&&walk(r,a,mid,'返回客房'))report.passages++;
       hotel=null;
       check(!permitted9(b,y,mid),'到期房卡',r.code);report.lockout++;
       place(x,z-8.51,0,0,y);tick(95);
       check(door.slide===0&&hit(door.pane,door.x,mid,.02),'无人后闭合',r.code,s);
       hotel={id:r.id,room:r.room,until:Citizen.now()+500}
     }
   }
   check(report.passages===64&&report.seats===D.seats.length,'侧厅全程',report.passages,report.seats,D.seats.length);
   check(report.sight===32&&report.fitted===16&&report.reading===16&&report.gifts===16,'附件',report.sight,report.fitted,report.reading);
   hotel=null;
   place(-45,-73.571,PI,0,2);discover();check(state.nearest?.label?.includes('导览'),'礼宾导览');
   interact();check($('choice1')?.textContent.includes('湾心画廊'),'导览菜单');
   $('choice1')?.click();check(state.nav==='bayGallery','画廊步行指引');
   state.nav='';
   const ray=new T.Raycaster(),sky=G.levels[18];
   G.root.updateMatrixWorld(true);
   for(let s of [-1,1])for(let dx of [7.83,8.21,8.875,9.301,9.694]){
     for(let z of [-87.6,-88.27]){
       ray.set(new V(-46+s*dx,sky+1.63,z),new V(0,-1,0));ray.far=1.95;
       const hits=ray.intersectObject(G.root,true).filter(h=>h.object.isMesh&&h.object.parent?.name==='湾心 · 立体花园');
       check(!hits.some(h=>h.point.y>=sky-.019),'电梯层穿插',s,dx,z,hits.slice(0,3).map(h=>h.object.name))
     }
   }
 }finally{
    if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
    Object.defineProperty(Citizen,'profile',saved);Object.assign(state,flags);
    place(old.x,old.z,old.yaw,old.pitch,old.y);
    cam.position.copy(oldCamera);cam.quaternion.copy(rotation);cam.fov=oldFov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return report
})()
