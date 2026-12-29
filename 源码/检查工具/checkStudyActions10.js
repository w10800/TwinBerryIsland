(()=>{
 // Disposable offline districts.cjs probe. Use the real interactions,
 // actual shop displays and typed keyboard callbacks. Never confirm a sale.
 const report={failed:[],checks:0,lights:0,librarySeats:0,cinemaSeats:0,books:0,rideFrames:0,items:0,weld:0};
 const ck=(test,...why)=>{report.checks++;if(!test&&report.failed.length<24)report.failed.push(why);return !!test};
 const B=-6.35,room=scene.getObjectByName('月下眠 · 海底影院和卧室');
 const part=n=>room.getObjectByName(n),projector=part('影院 · 播放控制'),movie=room.children.find(o=>o.material?.uniforms?.show);
 const u=movie.material.uniforms,light=part('月下眠 · 弧面家具与器物').children[0].material.uniforms;
 const roomTick=ticks.find(f=>f.name==='moonBayRoomTick');
 const old={...P},saved={seat:state.seat,started:state.started,peer:state.peer,joined:state.joined,nav:state.nav,enabled:sound.enabled,
   cam:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,film:game.screenOn(),t:u.t.value,sw:light.bedLight.value.clone(),warp:state.warp};
 let lens,ambient;
 room.traverse(o=>{if(o.material?.name==='影院 · 镜头指示')lens=o.material;if(o.material?.name==='影院 · 遮光灯')ambient=o.material});
 function at(x,z,y=B){place(x,z,0,-.08,y);ck(!blocked(x,z,y),'blocked',x,z,y);discover()}
 const nearest=()=>typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
 function tap(x,z,what,y=B){
    at(x,z,y);
    if(!ck(nearest()?.includes(what),'prompt',x,z,what,nearest()))return false;
    interact();return true
 }
 function tick(dt=.064){roomTick(state.time,dt)}
 function page(){
   ck(state.modal==='libraryJournal'&&!!$('folioJ'),'journal');report.books++;
   if(state.modal)closeSheet()
 }
 function stop(){
    if(state.modal)closeSheet();
    if(Trips.active)Trips.leave(true)
 }
 function checkFilm(on){
    const before=u.t.value;tick(.121);
    ck(game.screenOn()===on&&projector.userData.playing===on,'transport');
    ck(light.film.value===+on&&Math.abs(u.t.value-before-(on?.121:0))<.0001,'playhead',before,u.t.value);
    ck(!!lens&&!!ambient&&lens.color.r>(on?.68:.0)&&(!on?lens.color.r<.16&&ambient.color.r>.95:ambient.color.r<.42),'lens/cove')
 }
 try{
   stop();clearKeys();state.started=true;state.joined=false;state.peer=null;sound.enabled=false;state.ride=null;state.modal='';
   if(!ck(!!roomTick,'suite update missing'))return JSON.stringify(report);
   // The match is on the near terrain, so force the normal local LOD.
   cam.position.set(-7.914,-4.811,3.191);
   landTiles.userData.stream(cam,2,true);
   landTiles.updateMatrixWorld(true);
   const coast=landTiles.children.filter(o=>o.name==='岸线 0/0'||o.name==='岸线 -1/0');
   ck(coast.length===2,'bed tiles');
   const test=new T.Raycaster();
   for(const tile of coast){
      const g=tile.geometry,p=g.attributes.position,n=g.userData.grid;
      ck(n===80,'near survey',n);
      for(let i=(n+1)**2;i<p.count;i++){
         if(p.getX(i)!==0||p.getZ(i)<0||p.getZ(i)>36)continue;
         ck(p.getY(i)>=-1.5001,'skirt',tile.name,p.getZ(i),p.getY(i));report.weld++
      }
   }
   for(let k=0;k<28;k++){
      const z=.35+k*1.12;
      test.set(new V(-2,-2.117,z),new V(1,0,0));test.far=4;
      ck(!test.intersectObjects(coast,false).length,'dry side has sand',z)
   }
   ck(report.weld>=60,'survey coverage');
   tick();
   for(let seat of [0,1]){
      state.seat=seat;
      for(let id of ['suite','lounge','J','libraryLoft']){
        const q=warpSite(id,seat);ck(q&&!blocked(q.x,q.z,q.y),'warp',seat,id)
      }
      for(const s of [-1,1]){
         const x=-5+s*2.35,axis=s<0?'x':'y',other=s<0?'y':'x',prev=light.bedLight.value[axis],q=light.bedLight.value[other];
         const button=part(s<0?'西榻 · 灯键':'东榻 · 灯键');
         const c=button.material.color.getHex();
         tap(x,3.493,'阅读灯');
         ck(light.bedLight.value[axis]===1-prev&&light.bedLight.value[other]===q&&button.material.color.getHex()!==c,'bed light',s);
         tap(x,3.493,'阅读灯');ck(light.bedLight.value[axis]===prev&&button.material.color.getHex()===c,'restore',s);report.lights++
      }
      for(let [x,z,key] of [[-8.013,5.943,'水母'],[-7.367,5.324,'燕鸥'],[-1.943,1.853,'晚霞']]){
         if(tap(x,z,key))page()
      }
      if(tap(-5,2.95,'躺下')){
        const ride=state.ride;
        if(ck(!!ride,'bed ride')){
           for(let j=0;j<=120;j++){
              ride.step(j/120,P);report.rideFrames++;
              ck(game.subsea()&&[P.x,P.y,P.z,P.yaw,P.pitch].every(Number.isFinite),'vault pose',j)
           }
           state.ride=null;ride.done?.();stopMotion();
           ck(abs(P.z-2.95)<.002&&!blocked(P.x,P.z,P.y),'rise from bed')
        }
      }
      game.setScreen(false);checkFilm(false);
      tap(-9.38,-5,'播放');checkFilm(true);tap(-9.38,-5,'关闭');checkFilm(false);
      for(const z of [-8.572,-1.381]){
        if(!tap(-10.193,z,'入座'))continue;
        if(!ck(Trips.active?.kind==='moonSeat10','seat')){stop();continue}
        Trips.tick(.654);Trips.lens(1,.01);
        ck(abs(P.z-(seat?-4.36:-5.58))<.003,'paired position',P.z);
        Trips.press('KeyR');checkFilm(true);
        Trips.press('KeyR');checkFilm(false);
        game.setScreen(true);checkFilm(true);
        game.setScreen(false);checkFilm(false);
        Trips.press('KeyE');ck(!Trips.active&&abs(P.z-z)<.003&&!blocked(P.x,P.z,P.y),'cinema exit');report.cinemaSeats++
      }
      if(tap(2.674,-5.048,'冲泡')){
        tick(.6);const flow=part('茶席 · 水流'),fill=part('茶席 · 茶汤'),valve=part('茶席 · 阀杆'),low=fill.position.y;
        ck(flow.visible&&fill.visible&&valve.rotation.z>.7,'pour');
        tick(2.58);ck(!flow.visible&&fill.visible&&fill.position.y>low+.029,'steep');
        tick(3.15);ck(!flow.visible&&!fill.visible&&valve.rotation.z===0,'reset')
      }
      for(const a of Library10.seats){
        if(!tap(a.x,a.z,'坐下',a.y))continue;
        if(!ck(Trips.active?.kind==='librarySeat','library seat')){stop();continue}
        Trips.tick(.65);Trips.press('KeyC');Trips.lens(1,.04);
        ck(cam.position.toArray().every(Number.isFinite),'camera');
        Trips.press('KeyR');page();Trips.press('KeyE');
        ck(!Trips.active&&hypot(P.x-a.x,P.z-a.z)<.09,'library exit');
        report.librarySeats++
      }
   }
   for(let i=0;i<6;i++){Library10.read(i);page()}
   for(let id of ['jFieldEditions10','subseaRefreshment10']){
     const b=Shopfront10.tables.get(id);if(!ck(!!b,'shelf',id))continue;
     for(let v of Shopfront10.materialize(b)){
       at(v.x+v.s*1.984,v.z+v.c*1.984,b.y);
       const h=Shopfront10.product(v.key).height;
       cam.position.set(P.x,P.y+1.613,P.z);cam.lookAt(v.x,v.y+h*v.scale*.529,v.z);cam.updateMatrixWorld(true);
       Shopfront10.render(cam,2);discover();
       if(ck(Shopfront10.selection?.key===v.key,'price card',v.key)){
          interact();ck(Trips.active?.kind==='retail10'&&Shopfront10.session?.item.key===v.key,'display',v.key);
          stop();report.items++
       }
     }
   }
   ck(report.items===5&&report.librarySeats===6&&report.cinemaSeats===4&&report.rideFrames===242&&report.books===18,'coverage')
 }finally{
   stop();game.setScreen(saved.film);u.t.value=saved.t;
   if(roomTick){place(-5,2.97,0,0,B);tick(0)}
   for(const s of [-1,1]){const k=s<0?'x':'y';if(light.bedLight.value[k]!==saved.sw[k])tap(-5+2.35*s,3.493,'阅读灯')}
   stop();sound.enabled=saved.enabled;state.seat=saved.seat;state.peer=saved.peer;state.started=saved.started;state.joined=saved.joined;state.nav=saved.nav;
   clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);state.warp=saved.warp;
   cam.position.copy(saved.cam);cam.quaternion.copy(saved.q);cam.fov=saved.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   landTiles.userData.stream(cam,2,true)
 }
 return JSON.stringify(report)
})()
