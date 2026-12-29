(()=>{
 'use strict';
 const out={failed:[],prints:0,reliefs:0,albums:0,views:0,shop:0,permissions:0};
 const ck=(a,...data)=>{if(!a&&out.failed.length<16)out.failed.push(data);return !!a};
 const saved=Object.getOwnPropertyDescriptor(Citizen,'profile'),profile=Citizen.profile,old={...P};
 const original=cam.position.clone(),q=cam.quaternion.clone(),f=cam.fov;
 const keys=new Set(),names=new Set();
 const works=Resort9.hotelRooms.filter(r=>r.id==='tide'||r.id==='palm');
 let hotel=null;
 const tick=()=>{Trips.tick(.032);Trips.lens(state.time,.032);Trips.cast(state.time,.032)};
 try{
   introDone();state.peer=null;
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...profile,hotel})});
   for(const r of works){
      if(!ck(r.print103,'未分配作品',r.id,r.n))continue;
      const {key,title,plinth}=r.print103;
      ck(!keys.has(key)&&!names.has(title),'重复作品',r.id,r.n,title);
      keys.add(key);names.add(title);
      hotel={id:r.id,room:r.room,until:Citizen.now()+450};
      ck(Resort9.enterHotel(r.id,r.n),'房卡',r.code);
      plinth.updateWorldMatrix(true,true);
      const art=plinth.getWorldPosition(new V());
      ck(art.distanceTo(new V(r.x-2.42,r.y+2.452,r.z-2.377))<.003,'挂点',r.code,art.toArray());
      if(key<0){
        const node=plinth.getObjectByName('珐琅上的浮雕'),box=new T.Box3().setFromObject(node);
        const p=box.min.sub(art),t=box.max.sub(art);
        ck(p.x> -1.136&&t.x<1.136&&p.y>-.633&&t.y<.633&&t.z<.146,'装裱越界',title,p,t);
        out.reliefs++
      }else{
        const work=plinth.children.find(o=>o.userData.artwork103!=null);
        ck(work?.material?.map?.image?.width===704&&work.material.map.image.height===396,'影像缺失',title);
        out.prints++
      }
      const label='套房 · 休息与灯光',a=acts.find(o=>o.label===label&&Resort9.roomHere(o.x,o.y,o.z)===r);
      if(!ck(a&&a.when(),'床头入口',r.code))continue;
      a.fn();
      const link=[...document.querySelectorAll('.outingRows button')].find(el=>el.textContent.includes('看床头作品'));
      if(!ck(link,'菜单卡片',r.code)){closeSheet();continue}
      link.click();
      if(!ck(Trips.active?.title.includes(title),'观赏会话',r.code,title))continue;
      tick();
      const centre=art.clone().project(cam);
      ck(abs(centre.x)<.03&&abs(centre.y)<.04&&abs(centre.z)<1,'取景',title,centre.toArray());
      const rate=cam.fov;Trips.press('KeyC');tick();ck(cam.fov<rate,'细部取景',title,rate,cam.fov);out.views+=2;
      if(r.n%2===1){hotel=null;Trips.tick(.03);out.permissions++}else Trips.press('KeyE');
      ck(!Trips.active,'还原',r.id,r.code);out.albums++
   }
   for(const key of ['shoalbird','shellpool','yellowpier']){
      const i=Art103.index(key),a=acts.find(o=>o.label==='看画 · '+Art103.title(i));
      if(!ck(a,'版画入口',key))continue;
      place(a.x,a.z,0,0,a.y);discover();
      if(!ck(!blocked(a.x,a.z,a.y)&&state.nearest===a,'版画站位',key,state.nearest?.label))continue;
      interact();
      if(ck(Trips.active?.title?.includes(Art103.title(i)),'近观版画',key)){
         tick();Trips.press('KeyE');out.shop++
      }
   }
   ck(out.prints===24&&out.reliefs===12&&out.albums===36&&out.shop===3,'馆藏覆盖');
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   Object.defineProperty(Citizen,'profile',saved);
   place(old.x,old.z,old.yaw,old.pitch,old.y);cam.position.copy(original);cam.quaternion.copy(q);cam.fov=f;
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return out
})()
