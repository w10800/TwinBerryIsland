(()=>{
 // Run in the shipped, RAF-paused, solo test page. Use a genuine support
 // point at each counter. The player can leave without purchasing anything.
 const venue=ShoreVenues10,store=Shopfront10,before={...P},start=Citizen.profile.cash;
 const old={time:state.time,third:state.third,peer:state.peer,seat:state.seat,nav:state.nav,fx:fxPreference};
 const eye=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov;
 const failed=[],shelves=new Set(),items=new Set(),views=Chart9.view,chart={...views};
 const results={places:0,actions:0,levels:0,arrivals:0,racks:0,products:0,pointed:0,labels:0,visible:0,walkups:0,checks:0};
 const ok=(value,...why)=>{results.checks++;if(!value&&failed.length<40)failed.push(why);return !!value};
 const unpack=x=>+x.toFixed(3);
 function choose(p,v){
    const data=civicSpec.items[v.key],product=store.product(v.key);
    results.products++;items.add(v.key);
    for(const off of [0,.635,-.635,1.19,-1.19])for(const distance of [1.616,1.182,2.31,2.893]){
       const x=v.x+v.s*distance+v.c*off,z=v.z+v.c*distance-v.s*off;
       const y=surfaceAt(x,z,v.table.y);
       if(abs(y-v.table.y)>.34||solidAtFoot(x,z,y,bodyRadius,bodyHeight,false))continue;
       place(x,z,-v.angle,0,y);cam.position.set(x,y+1.632,z);
       const target=new V(v.x,v.y+product.height*v.scale*.529,v.z);
       cam.lookAt(target);cam.fov=64;cam.updateProjectionMatrix();cam.updateMatrixWorld();
       venue.update(cam,2);store.render(cam,2);
       const hit=store.point();
       if(!hit||store.selection!==v)continue;
       results.pointed++;
       if(off===0)results.walkups++;
       ok(hit.label.includes(data.name)&&hit.label.includes(String(data.price)),p.id,'价目不一致',v.key);
       ok(v.label&&product.tag.mesh.visible&&product.tag.mesh.count>0,p.id,'价签',v.key,v.index);
       if(v.label)results.labels++;
       ok(p.root.visible&&p.close.visible&&p.main.visible&&!p.distant.visible,p.id,'近景',v.key);
       if(ok(product.detail.every(o=>o.mesh.visible&&o.mesh.count>0),p.id,'柜上模型',v.key))results.visible++;
       if(results.products%2)hit.fn();else store.activate(0,0);
       ok(store.session?.item===v&&Trips.active?.kind==='retail10'&&!state.modal,p.id,'未在现场拿起',v.index,v.key);
       Trips.tick(.028);Trips.lens(state.time,.028);cam.updateMatrixWorld();
       const a=target.project(cam);
       ok(abs(a.x)<.42&&abs(a.y)<.51&&abs(a.z)<1,p.id,'近照视野',v.key,[a.x,a.y,a.z].map(unpack));
       Trips.leave(true);
       return
    }
    ok(false,'无法选取',p.id,v.table.id,v.key,v.index,[v.x,v.y,v.z].map(unpack))
 }
 try{
   clearKeys();stopMotion();state.peer=null;state.seat=0;state.third=false;
   ok(venue.places.length===75,'场地数',venue.places.length);
   for(const p of venue.places){
      results.places++;results.actions+=p.actions.length;
      ok(p.info&&p.desc&&p.title&&p.actions.length,p.id,'活动或导览缺失');
      ok(venue.byId.get(p.id)===p&&bySpot(p.id).name.includes(p.title),p.id,'导览');
      const id=p.lot.id,category=id.startsWith('jw')?'jadeWest':id.startsWith('sq')?'feiting':'pearl';
      ok(Chart9.category(id)===category,p.id,'地图分区');
      Chart9.view.search=p.title.toLowerCase().replace(/\s/g,'');
      ok(Chart9.listed().includes(id),p.id,'搜索');
      for(let i=0;i<2;i++){
         const s=warpSite(id,i);
         if(!ok(s,p.id,'进入站位',i))continue;
         ok(hypot(s.x-p.entry.x,s.y-p.entry.y,s.z-p.entry.z)<2.72,p.id,'入口偏移',i);
         ok(!blocked(s.x,s.z,s.y),p.id,'入口阻挡',i);
         ok(location10(s.x,s.y,s.z).includes(p.title),p.id,'地名',location10(s.x,s.y,s.z));
         results.arrivals++
      }
      const elevated=new Set();
      for(const a of p.actions){
         if(!a.fn||!Number.isFinite(a.x+a.y+a.z))ok(false,p.id,'无效动作');
         elevated.add(Math.round(a.y-p.y))
      }
      results.levels+=elevated.size;
      cam.position.set(p.x,p.y+p.height+1.77,p.z);venue.update(cam,0);
      ok(p.main.visible&&p.close.visible&&p.group.visible,p.id,'高层陈设遗漏');
      for(const desc of p.counters){
         ok(!shelves.has(desc.id),p.id,'重复货架',desc.id);
         shelves.add(desc.id);
         const rack=store.tables.get(desc.id);
         if(!ok(rack&&rack.goods.length,p.id,'空柜',desc.id))continue;
         results.racks++;
         for(const item of store.materialize(rack))choose(p,item)
      }
   }
   ok(Citizen.profile.cash===start,'只试选也产生了扣款');
   ok(results.visible===results.products&&results.pointed===results.products,'陈列或选购未覆盖全部商品');
 }finally{
   if(Trips.active)Trips.leave(true);
   Object.assign(Chart9.view,chart);
   state.time=old.time;state.third=old.third;state.peer=old.peer;state.seat=old.seat;state.nav=old.nav;
   clearKeys();place(before.x,before.z,before.yaw,before.pitch,before.y);
   cam.position.copy(eye);cam.quaternion.copy(rotation);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   venue.update(cam,2);store.render(cam,2)
 }
 return {...results,types:items.size,failed}
})()
