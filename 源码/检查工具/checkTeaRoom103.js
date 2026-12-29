(()=>{
 // For an idle, offline QA page only. The temporary getter presents a
 // room card to that test page and never writes the guest's account.
 const G=Gateway10,desc=Object.getOwnPropertyDescriptor(Citizen,'profile'),person=Citizen.profile;
 if(!desc?.configurable||Citizen.online||!person?.guest||person.hotel||Trips.active||state.joined||state.modal||state.ride||state.boat)
    throw Error('请在空闲的离线测试页使用初始访客。');
 const old={...P},before=cam.clone(),save={time:state.time,started:state.started,third:state.third,peer:state.peer,seat:state.seat,nav:state.nav};
 const data={checks:0,rooms:[],walks:0,teas:0,cups:0,pages:0,imprints:0,menus:0,expired:0,failed:[]};
 const check=(ok,...more)=>{data.checks++;if(!ok&&data.failed.length<24)data.failed.push(more);return !!ok};
 const timer=t=>{
   const n=Math.ceil(t/.067);
   for(let j=0;j<n;j++){state.time+=t/n;Trips.tick(t/n)}
   if(Trips.active)Trips.lens(state.time,.023)
 };
 function walk(x,z){
    const a=P.x,b=P.z,n=Math.ceil(hypot(x-a,z-b)/.058);
    for(let j=1;j<=n;j++)if(!traverseGround(a+(x-a)*j/n,b+(z-b)*j/n))return false;
    return true
 }
 const roomText=()=>document.getElementById('sessionData').textContent;
 let token=null;
 try{
   introDone();clearKeys();stopMotion();state.peer=null;state.third=false;
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...person,hotel:token})});
   for(const r of G.rooms.slice(0,8)){
      const id=r.code,tea=r.lounge===0,[x,y,z]=r.deskSpot103;
      const spot=G.actions.find(a=>hypot(a.x-x,a.y-y,a.z-z)<.003);
      if(!check(spot,'没有桌边入口',id))continue;
      check(!spot.when(),'空房卡',id);
      token={id:r.id,room:r.room,until:Citizen.now()+7200};
      if(!check(G.enterHotel(r.id,r.n),'房卡入室',id))continue;
      if(check(walk(x,z),'到桌边动线',id))data.walks++;
      if(!check(spot.when(),'房内入口',id))continue;
      const names=[],pos={...P};
      const active=()=>Trips.active?.kind==='rest9'&&Trips.active.title.includes(id);
      spot.fn();timer(.44);
      if(!check(active(),'进入活动',id))continue;
      const parent=G.root.getObjectByName(r.label);
      const part=n=>parent?.getObjectByName(n);
      const materials=()=>{
         const unique=new Set();
         parent?.traverse(o=>{if(o.geometry)unique.add(o.material)});
         check(unique.size>1&&[...unique].every(m=>Array.isArray(m)?m.every(v=>v?.isMaterial):m?.isMaterial),'材质类型',id)
      };
      materials();
      if(tea){
         const choices=new Set();
         for(let i=0;i<3;i++){choices.add(roomText());Trips.press('KeyQ');timer(.32)}
         if(check(choices.size===3,'茶样',id))data.teas+=3;
         Trips.press('KeyR');Trips.press('Space');timer(1.169);
         check(part('舒展的茶芽')?.visible&&part('热雾')?.visible,'浸泡',id);
         timer(2.464);
         for(let i=0;i<2;i++){
            Trips.press('Space');timer(1.762);
            check(part('壶口 · 茶线')?.visible&&part('转轴茶壶')?.rotation.z>.5,'出水',id,i);
            timer(1.803);
            let cups=0;parent?.traverse(o=>{if(o.name==='杯中茶汤'&&o.visible)cups++});
            if(check(cups===i+1,'杯中液位',id,cups))data.cups++
         }
         check(Math.abs(part('双盏转盘').rotation.y-PI)<.001,'第二盏到位',id)
      }else{
         Trips.press('Space');timer(2.35);
         for(let j=0;j<3;j++){
            if(j){Trips.press('KeyD');timer(.37);check(part('翻页 · 正')?.visible&&part('翻页 · 背')?.visible,'前后印面',id);timer(.53)}
            names.push(roomText());
            if(check(part('本册右页')?.material?.map?.image?.width>300,'笔记图文',id,j))data.pages++;
            Trips.press('KeyC');timer(.42);Trips.press('Space');timer(1.793);
            if(check(document.getElementById('sessionHint').textContent.includes(j===2?'三印齐全':(j+1)+' / 3'),'藏书章',id,j))data.imprints++
         }
         check(new Set(names).size===3,'不同图版',id);
         Trips.press('KeyA');timer(.82);check(roomText()===names[1],'向前翻阅',id)
      }
      materials();
      check(G.roomHere(cam.position.x,cam.position.y,cam.position.z)===r,'镜头越界',id);
      Trips.press('KeyE');timer(2.364);
      check(!Trips.active&&G.roomHere()===r&&hypot(P.x-pos.x,P.z-pos.z)<.025,'归位',id);
      check(!part(tea?'壶口 · 茶线':'翻页 · 正'),'清理',id);
      place(r.arrival.x,r.arrival.z,r.arrival.yaw,r.arrival.pitch,r.y);
      const menu=G.actions.find(a=>a.label==='套房 · 休息与灯光'&&hypot(a.x-P.x,a.z-P.z,a.y-P.y)<.04);
      if(check(menu,'菜单点',id)){menu.fn();document.getElementById('choice5')?.click()}
      if(check(active(),'第六项',id))data.menus++;
      Trips.press('Space');timer(.43);token=null;timer(.066);
      if(check(!Trips.active&&!part(tea?'热雾':'本册左页'),'失效退场',id))data.expired++;
      if(Trips.active)Trips.leave(true);
      if(state.modal)closeSheet();
      check(Citizen.profile.cash===person.cash&&person.hotel==null,'账户变化',id);
      data.rooms.push(id)
   }
   check(data.walks===8&&data.teas===12&&data.cups===8&&data.pages===12&&data.imprints===12&&data.menus===8&&data.expired===8,'覆盖不足')
 }finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   Object.defineProperty(Citizen,'profile',desc);
   place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,save);cam.copy(before);cam.updateMatrixWorld(true);discover()
 }
 return data
})()
