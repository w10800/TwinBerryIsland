(()=>{
 // Every article, including clipped tickets, flat shelf strips and
 // refill slots, must remain pickable as the same SKU and at the same
 // price. Do not buy anything or mutate stock in this test.
 const shop=Shopfront10,before={...P},view=cam.clone(),third=state.third;
 const report={bays:0,goods:0,clip:0,strip:0,refills:0,aims:0,failed:[]};
 try{
   state.third=false;
   for(const b of shop.tables.values()){
     if(!b.marketBay)continue;
     report.bays++;
     const rows=shop.materialize(b);
     for(const v of rows){
       const h=shop.product(v.key).height*v.scale,d=civicSpec.items[v.key];
       const tests=[['商品',v.x,v.y+h*.529,v.z]];
       if(v.label)report.clip++;
       else if(v.edgeCard)report.strip++;
       else report.failed.push(['未标价',b.id,v.index]);
       tests.push(['价牌',v.cardX,v.cardY,v.cardZ]);
       if(v.spare){
          const r=v.spare;
          tests.push(['补货',r.x,r.y+(r.h?.48*r.h:.103*r.scale),r.z]);report.refills++
       }
       report.goods++;
       for(const [name,x,y,z] of tests){
         let ok=false,last=null;
         for(const a of [1.782,1.438,1.947,1.24]){
           const u=v.x+v.s*a,w=v.z+v.c*a;
           if(solidAtFoot(u,w,b.y,.273,1.822,false))continue;
           place(u,w,-v.angle,0,b.y);
           cam.position.set(u,b.y+1.628,w);cam.fov=65;cam.lookAt(x,y,z);
           cam.updateProjectionMatrix();cam.updateMatrixWorld();shop.render(cam,2);
           const t=shop.point();last=shop.selection;
           if(t&&last===v&&t.label.includes(d.name)&&t.label.includes(d.price+' 岛币')){
             ok=true;report.aims++;break
           }
         }
         if(!ok&&report.failed.length<40)report.failed.push([b.id,v.index,name,last?.table.id,last?.index])
       }
     }
   }
   if(report.bays!==56||report.goods!==312||report.strip!==156||report.clip!==156||report.refills!==96||
      report.aims!==720)report.failed.push('陈列与选择总数变化')
 }finally{
   state.third=third;place(before.x,before.z,before.yaw,before.pitch,before.y);
   cam.copy(view);shop.render(cam,2);shop.point()
 }
 return report
})()
