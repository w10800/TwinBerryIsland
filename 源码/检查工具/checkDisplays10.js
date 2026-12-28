(()=>{
 // Run with the normal camera paused in a disposable visitor save.
 // This probe does not open a till or make a transaction.
 const shop=Shopfront10,report={counters:0,groups:0,spares:0,labels:0,tenantGroups:0,aims:0,failed:[]};
 if(Trips.active||state.modal||state.travel||state.ride||state.airborne||state.boat||state.swim)
   throw Error('请在普通步行状态检查柜台');
 const before={...P},pos=cam.position.clone(),q=cam.quaternion.clone(),fov=cam.fov,third=state.third;
 const fail=(...m)=>{if(report.failed.length<25)report.failed.push(m)};
 try{
   for(const b of shop.tables.values()){
     report.counters++;
     const rows=shop.materialize(b);
     if(rows.length!==b.goods.length)fail(b.id,'行数');
     for(const v of rows){
       report.groups++;
       if(v.label){
         report.labels++;
         if(v.tagW<.08||v.tagW>.1||!Number.isFinite(v.cardX+v.cardY+v.cardZ))fail(b.id,v.index,'卡座')
       }
       if(v.spare){
         report.spares++;
         if(!Number.isFinite(v.spare.x+v.spare.y+v.spare.z+v.spare.scale)||v.spare.y!==v.y)fail(b.id,v.index,'补货')
       }
     }
     if(!b.gallery)continue;
     report.tenantGroups+=rows.length;
     const rack=b.id.includes('rack'),window=b.id.includes('window');
     const v=rack?rows[rows.length-1]:rows.find(v=>v.spare)||rows[0],data=civicSpec.items[v.key];
     const targets=[[v.x,v.y+shop.product(v.key).height*v.scale*.529,v.z],[v.cardX,v.cardY,v.cardZ]];
     if(v.spare)targets.push([v.spare.x,v.y+(v.spare.h?.48*v.spare.h:.103*v.spare.scale),v.spare.z]);
     for(const point of targets){
       let ok=false;
       for(const d of window?[2.81,2.33]:rack?[3.07,2.37,1.67]:[1.782,1.438]){
         const x=v.x+v.s*d,z=v.z+v.c*d;
         place(x,z,-v.angle,0,b.y);state.third=false;
         if(solidAtFoot(x,z,P.y,.26,1.808,false))continue;
         cam.position.set(x,P.y+1.628,z);cam.fov=65;cam.lookAt(...point);
         cam.updateProjectionMatrix();cam.updateMatrixWorld();shop.render(cam,2);
         const hit=shop.point();
         if(hit&&shop.selection===v&&hit.label.includes(data.name)&&hit.label.includes(data.price+' 岛币')){
           ok=true;report.aims++;break
         }
       }
       if(!ok)fail(b.id,v.index,'指向',point)
     }
   }
   if(report.tenantGroups!==1505)fail('店铺陈列',report.tenantGroups)
 }finally{
   state.third=third;place(before.x,before.z,before.yaw,before.pitch,before.y);
   cam.position.copy(pos);cam.quaternion.copy(q);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   shop.render(cam,2);shop.point()
 }
 return report
})()
