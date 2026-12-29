(()=>{
 // Walk in from the front corridor, try the wardrobe, cross to both
 // beds and turn over the physical card. Use a temporary local room key.
 const G=Gateway10,K=CrescentJoinery45;
 const saved={...P},view=cam.clone(),moment=state.time,peer=state.peer;
 const owner=Object.getOwnPropertyDescriptor(Citizen,'profile'),me=Citizen.profile;
 let permit=null;
 if(Citizen.online||!owner?.configurable||me.hotel||Trips.active||state.modal)throw Error('请选择离线测试档');
 const out={rooms:0,seats:0,steps:0,checks:0,twins:0,angles:0,expiry:0,looks:0,shields:0,failed:[]};
 const test=(v,...why)=>{out.checks++;if(!v&&out.failed.length<31)out.failed.push(why);return !!v};
 const stop=()=>{clearKeys();stopMotion()};
 const ray=new T.Raycaster(),names=new Set();
 const tick=dt=>{state.time+=dt;Trips.tick(dt);Trips.lens(state.time,dt)};
 function walk(r,x,z){
    const px=r.x+x,pz=r.z+z,ax=P.x,az=P.z,n=Math.ceil(hypot(px-ax,pz-az)/.056);
    for(let j=1;j<=n;j++){
      const u=ax+(px-ax)*j/n,v=az+(pz-az)*j/n;
      out.steps++;state.time+=.01;
      if(!traverseGround(u,v)||Math.abs(P.y-r.y)>.089||solidAtFoot(P.x,P.z,P.y,.264,1.82,false)){
        const b=solidAtFoot(u,v,P.y,.297,1.83,false);
        return test(false,r.code,'步行',x,z,u,v,b?.kind||b,b?.x,b?.z)
      }
    }
    return true
 }
 function target(q){
    discover();
    let a=state.nearest?.label;
    if(typeof a==='function')a=a();
    return test(a?.includes(q),'提示',q,a,P.x,P.z)
 }
 try{
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...me,hotel:permit})});
   clearKeys();state.peer=null;state.third=false;
   test(K.instances.length===16,'装配套数');
   for(const q of K.instances){
      const {r,a,b,glass}=q;
      permit={id:r.id,room:r.room,until:Citizen.now()+360};out.rooms++;
      if(!test(Resort9.enterHotel(r.id,r.n),'进入套房',r.code))continue;
      test(a.parent===b.parent&&a.parent===glass.parent&&glass.material===K.vanity45.pane,'房间归属',r.code);
      a.updateWorldMatrix(true,false);
      for(const [x,z] of [[-.11,.646],[1.087,.041],[3.337,.556]]){
         const p=new V(r.x+x,r.y+1.56,r.z+z),d=new V(r.x-5.61,r.y+.96,r.z+.84).sub(p);
         ray.set(p,d.normalize());
         const results=ray.intersectObject(a,false);
         if(test(results.length>0,'过道直见枕头',r.code,x,z))out.shields++
      }
      test(!solidAtFoot(r.x,r.z-2.887,r.y,.39,1.879,false),'玄关',r.code);
      place(r.x,r.z-6.41,0,-.123,r.y);
      if(!walk(r,-.043,-3.132)||!walk(r,-3.873,-3.132)||!walk(r,-3.873,-4.292))continue;
      target('试穿');
      if(!walk(r,-4.577,-3.094)||!walk(r,-5.977,-2.98))continue;
      if(target('梳妆镜')){
         interact();
         test(state.modal==='closet103'&&$('cancel103'),'衣橱面板',r.code);
         $('cancel103')?.click();
         if(state.modal)closeSheet();out.looks++
      }
      if(!walk(r,-3.877,-3.105)||!walk(r,0,-3.273)||!walk(r,-.122,2.867)||!walk(r,-3.318,2.126))continue;
      if(target('休息'))out.seats++;
      if(r.style!==2)continue;
      const x=r.lounge%2===0?-6.532:-4.688;
      if(!walk(r,-3.292,4.392)||!walk(r,x,4.392)||!target('同行签'))continue;
      const scene=K.instances.find(o=>o.r===r),original={...P};
      interact();
      if(!test(Trips.active?.title==='双汀 · 同行签','皮签打开',r.code))continue;
      tick(.016);const leaf=scene.ticket.leaf;
      test(abs(leaf.rotation.y)<.001,'初态',r.code);
      for(let lap=0;lap<2;lap++){
        Trips.press('KeyR');let last=abs(leaf.rotation.y);
        for(let j=0;j<39;j++){
           tick(.018);const value=abs(leaf.rotation.y);
           test((value-last)*(lap?-1:1)>=-1e-5&&Number.isFinite(cam.position.x+cam.position.z),'折叠步进',r.code,j);
           last=value;out.angles++
        }
        test(lap?last<.001:last>3.109,'开合行程',r.code,lap,last)
      }
      const code=scene.ticket.g.name+':'+r.code;
      test(!names.has(code),'房号',r.code);names.add(code);
      Trips.press('KeyE');out.twins++;
      test(!Trips.active&&hypot(P.x-original.x,P.z-original.z)<.051,'放回',r.code);
      discover();interact();permit=null;
      if(Trips.active)tick(.021);
      if(test(!Trips.active&&abs(leaf.rotation.y)<.001,'房卡到期',r.code))out.expiry++
   }
   test(out.twins===4&&out.angles===312&&out.looks===16&&out.seats===16&&
       out.shields===48&&out.rooms===16&&out.expiry===4,'房间、取景和卡片范围')
   test(Citizen.profile.cash===me.cash,'没有自动购买')
 }finally{
   stop();if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   Object.defineProperty(Citizen,'profile',owner);state.peer=peer;state.time=moment;
   place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);cam.copy(view)
 }
 return out
})()
