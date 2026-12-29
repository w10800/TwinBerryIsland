(()=>{
 // Offline game closure only, after startup. Does not purchase or save.
 const out={failed:[],walked:0,steps:0,visited:[],stock:[],frames:0,landings:0,paint:[],folios:0};
 if(Trips.active||state.modal||state.ride||state.joined||state.airborne||state.boat||state.travel)throw Error('请在单机静止时运行');
 const old={...P},before={...state},was=sound.enabled,control={...flight};
 const a=cam.position.clone(),q=cam.quaternion.clone(),F=cam.fov;
 const press=k=>keyDown({code:k,target:document.body,preventDefault(){},repeat:false});
 function check(t,...data){if(!t)throw Error(JSON.stringify(data))}
 const move=(x,z)=>{place(x,z,0,0,2.02);state.started=true;state.third=false;state.peer=null;state.nav='';clearKeys()};
 sound.enabled=false;
 try{
  for(const u of Water10.studios){
   let s=byId[u.id],h=Water10.houses[u.id],n=Math.round((u.y-2.02)/4.16);
   function walk(x,z,level=2.02){
    const [a,b]=local(s,x,z),d=()=>hypot(a-P.x,b-P.z),ticks=Math.ceil(d()*19+51);
    keys.add('KeyW');
    for(let j=0;j<ticks&&d()>.053;j++){
     P.yaw=Math.atan2(a-P.x,P.z-b);seek(1/120);state.time+=1/120;out.steps++;
     check(!blocked(P.x,P.z,P.y)&&grounded,'inside',x,z,P.y)
    }
    clearKeys();stopMotion();
    check(d()<.119&&abs(P.y-level)<.107,'walk',x,z,project(s,P.x,P.z),P.y);
    out.walked++
   }
   const visit=h0=>{
     Trips.tick(.059);Trips.lens(state.time,.059);
     check(cam.position.toArray().every(Number.isFinite),'lens');
     check(!solidAtFoot(cam.position.x,cam.position.z,cam.position.y,.017,.032,false),'camera',cam.position.toArray(),h0);
     out.frames++
   };
   try{
    move(...local(s,0,-6.46));walk(0,-4.219);
    if(n){
     walk(-6.4,-4.219);
     for(let j=1;j<=n;j++){
      const y=2.02+j*4.16;
      walk(-6.4,4.652,y);walk(-4.123,4.652,y);
      if(j!==n){walk(-4.123,-4.219,y);walk(-6.4,-4.219,y)}
     }
     if(u.id==='E2'){walk(-3.662,4.652,u.y);walk(-3.662,u.z,u.y)}
     else walk(u.x,4.652,u.y)
    }else if(u.id[0]==='E'){
     walk(.07,2.482);walk(u.x,2.482)
    }else walk(u.x,-4.219);
    walk(u.x,u.z,u.y);
    cam.position.set(P.x,P.y+1.628,P.z);
    discover();check(state.nearest===u.hit,'trigger',state.nearest?.label);press('KeyE');keys.delete('KeyE');
    if(h.counter&&u.y<3){
     check(Trips.active?.kind==='retail10','browse');
     const table=Shopfront10.tables.get(h.counter),goods=Shopfront10.materialize(table);
     Trips.leave(true);check(goods.length===8,'stock length');
     for(const item of goods){
      const [x,z]=project(s,item.x,item.z);walk(u.x,z);
      const origin=new V(P.x,P.y+1.624,P.z);
      const height=Shopfront10.product(item.key).height*item.scale;
      const target=new V(item.x,item.y+height*.529,item.z);
      cam.position.copy(origin);cam.lookAt(target);cam.updateMatrixWorld();Shopfront10.render(cam,2);
      check(Shopfront10.aimAt(cam)===item&&Shopfront10.activate(0,0)&&Trips.active?.item===item,'item pick',item.key);
      visit(item.key);Trips.leave(true);
      cam.position.copy(origin);cam.lookAt(item.cardX,item.cardY,item.cardZ);cam.updateMatrixWorld();Shopfront10.render(cam,2);
      check(item.label&&Shopfront10.aimAt(cam)===item,'tag',item.key);out.stock.push(item.key)
     }
     walk(u.x,u.z)
    }else{
     const t=Trips.active;check(t?.kind==='waterDesk10','desk');
     if(u.label==='画架前赏月'){
      let art;h.root.traverse(o=>{if(o.material?.name==='月轮 · 分层铺色')art=o.material});
      check(art,'art');for(let j=0;j<4;j++){t.buttons[1].element.click();visit(j);out.paint.push(art.uniforms.spread.value)}
      check(new Set(out.paint).size===4,'all layers')
     }
     if(['船模手记','单筒观海','月色写生','潮汐藏书'].includes(u.label)){
       visit('read');
       const x=u.label==='潮汐藏书'?-1.409:u.x-.8;
       const z=u.label==='潮汐藏书'?3.047:4.796;
       for(let a of [-1,1])for(let b of [-1,1]){
        const [u1,v1]=local(s,x+.304*a,z+.166*b),pt=new T.Vector3(u1,u.y+.813,v1).project(cam);
        check(abs(pt.x)<.99&&abs(pt.y)<.99,'reading crop',pt.toArray())
       }
       out.folios++
     }
     const shots=new Set();
     for(let j=0;j<3;j++){visit(j);shots.add($('sessionData').textContent);if(j===0)Trips.press('KeyQ');else t.buttons[0].element.click()}
     check(shots.size===3,'three views');t.buttons.at(-1).element.click()
    }
    check(!Trips.active&&!blocked(P.x,P.z,P.y),'release');
    if(n){
      if(u.id==='E2'){walk(-3.662,u.z,u.y);walk(-3.662,4.652,u.y)}
      else walk(u.x,4.652,u.y);
      walk(-6.4,4.652,u.y);
      for(let j=n-1;j>=0;j--){
       const y=2.02+j*4.16;
       walk(-6.4,-4.219,y);
       if(j){walk(-4.123,-4.219,y);walk(-4.123,4.652,y);walk(-6.4,4.652,y)}
      }
    }else if(u.id[0]==='E'){walk(u.x,2.482);walk(.07,2.482)}
    else walk(u.x,-4.219);
    walk(0,-4.219);walk(0,-6.46);out.visited.push(u.label)
   }catch(e){out.failed.push([u.id,u.label,e.message]);if(Trips.active)Trips.leave(true);clearKeys()}
  }
  // Enter the three wet areas from the door, approach the washstand,
  // then walk the dry return behind the bath or past the pottery niche.
  out.shower=0;
  for(let id of ['E1','E2','E3']){
   const s=byId[id];
   try{
    move(...local(s,0,-6.461));
    const route=[[0,-3.203],[4.851,-3.203],[4.851,-3.891],[4.851,-3.17],[6.31,-3.172],
     ...id==='E3'?[[6.473,-2.614],[9.922,-2.614],[10.082,-3.226]]:[[6.286,-4.239],[9.991,-4.239],[10.078,-3.182]]];
    for(let [x,z] of [...route,...route.slice(0,-1).reverse()]){
     const [u,v]=local(s,x,z),dist=()=>hypot(u-P.x,v-P.z),count=Math.ceil(dist()*21+70);
     keys.add('KeyW');
     for(let k=0;k<count&&dist()>.024;k++){
      P.yaw=Math.atan2(u-P.x,P.z-v);seek(1/120);state.time+=1/120;out.steps++;
      check(!blocked(P.x,P.z,P.y)&&!state.airborne,'wet route',x,z)
     }
     clearKeys();stopMotion();check(dist()<.12&&abs(P.y-2.02)<.056,'wet return',x,z,project(s,P.x,P.z));out.shower++
    }
   }catch(e){clearKeys();out.failed.push([id,e.message])}
  }
  for(const h of Object.values(Water10.houses)){
    const s=byId[h.id];
    for(const [x,z] of [[-.91,.294],[2.93,-.31],[1.37,2.149],[4.56,.875]]){
     const p=local(s,x,z),foot=Flight10.base(...p,47);
     try{
      place(...p,0,0,foot+7.21);toggleWing();toggleWing();
      for(let j=0;j<172&&state.autoLand;j++)seek(.049);
      for(let j=0;j<13;j++)seek(.025);
      check(grounded&&!state.travel&&!blocked(P.x,P.z,P.y)&&abs(P.y-foot)<.179,'land',foot,P.y);
      out.landings++
     }catch(e){out.failed.push([h.id,x,z,e.message])}
    }
  }
 }finally{
  clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,before);Object.assign(flight,control);
  sound.enabled=was;cam.position.copy(a);cam.quaternion.copy(q);cam.fov=F;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return out
})()
