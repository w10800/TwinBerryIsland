(()=>{
 // Additional districts.cjs expression. Disposable session. No card
 // changes, purchase or profile mutation. Original bay tests stay intact.
 const saved={...P},peer=state.peer,at=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov;
 const out={checks:0,shops:0,products:0,seats:0,staff:0,failed:[]};
 const expect=(v,...args)=>{out.checks++;if(!v)out.failed.push(args)};
 const enter=(x,y,z)=>{place(x,z,0,-.09,y);cam.position.set(x,y+1.606,z)};
 const tables=['crescent10_dining','crescent10_skybar','bayGrill103','quayBake103','quaySupply103'];
 const spots=[[-3.67,2,-41.53],[4.14,8.8,-39.34],[11.583,2,-42.034],[4.569,2,-97.63],[-60.449,2,-125.899]];
 try{
  state.peer=null;
  for(let i=0;i<tables.length;i++){
   const id=tables[i],table=Shopfront10.tables.get(id),[x,y,z]=spots[i];
   if(!table){expect(false,id,'未注册');continue}
   const q=Gateway10.actions.find(a=>abs(a.x-x)<.01&&abs(a.y-y)<.01&&abs(a.z-z)<.01);
   if(!q){expect(false,id,'柜前触点');continue}
   enter(x,y,z);
   expect(!solidAtFoot(x,z,y,.311,1.869,false)&&abs(surfaceAt(x,z,y)-y)<.06,id,'落位');
   for(let item of Shopfront10.materialize(table)){
     const prod=Shopfront10.product(item.key);
     cam.lookAt(item.x,item.y+prod.height*item.scale*.529,item.z);cam.updateMatrixWorld(true);
     Shopfront10.render(cam,2);const focus=Shopfront10.aimAt(cam);
     expect(focus===item&&prod.height>0&&item.label,id,item.key,'准星',focus?.key);
     out.products++
   }
   q.fn();if(i<2)$('choice1')?.click();
   expect(Shopfront10.session?.table===table,id,'实物菜单');
   if(Shopfront10.session){
    const keys=new Set();for(let row of table.goods){keys.add(Shopfront10.session.item.key);Trips.press('KeyD')}
    expect(keys.size===table.goods.length,id,'逐件查看')
   }
   if(Trips.active)Trips.leave(true);
   out.shops++
  }
  for(const a of Gateway10.actions){
   const label=typeof a.label==='function'?a.label():a.label;
   if(!label.includes('海景餐桌 · 入座')&&!label.includes('浮光 · 落日双人席'))continue;
   enter(a.x,a.y,a.z);a.fn();$('choice0')?.click();
   expect(Trips.active?.kind==='rest9',a.label,'入座');
   if(Trips.active){Trips.tick(.026);Trips.lens(state.time,.026);Trips.press('KeyE')}
   expect(!Trips.active&&!solidAtFoot(P.x,P.z,P.y,.275,1.821,false),a.label,'起身');out.seats++
  }
  for(const p of [[-4.054,2,-33.286],[-.499,2,-45.056],[-4.714,2,-47.538],[11.115,2,-46.916],[13.173,2,-44.978],
     [4.769,8.8,-42.705],[1.288,8.8,-42.704],[4.306,2,-104.046],[19.098,2,-104.012],[5.846,2,-100.514],[-57.743,2,-125.21]]){
    const [x,y,z]=p;
    expect(!solidAtFoot(x,z,y,.351,1.884,false)&&abs(surfaceAt(x,z,y)-y)<.054,p,'工作人员站位');out.staff++
  }
  expect(out.shops===5&&out.products===20&&out.seats===6&&out.staff===11,'覆盖')
 }finally{
  if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
  state.peer=peer;place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);
  cam.position.copy(at);cam.quaternion.copy(rotation);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 return JSON.stringify(out)
})()
