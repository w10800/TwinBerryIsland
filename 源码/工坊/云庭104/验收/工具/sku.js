const goodsTest={offers:0,paid:0,desks:0,complete:0,errors:[]};
let account=null;
Life9.tx=(action,body)=>{account={action,body};return true};
for(const r of A.floors){
 if(!r.restaurant)continue;
 const shop=Shopfront10,rec=r.restaurant;
 r.food&&hereFood(r.food);discover();state.nearest.fn();Trips.leave(true);
 const table=shop.tables.get(rec.id);goodsTest.desks++;
 for(let v of shop.materialize(table)){
    const h=shop.product(v.key).height;let sold=false;
    for(let d of [1.456,1.232,1.549,1.991]){
       const x=v.x,z=v.z+d;
       if(solidAtFoot(x,z,r.y,.306,1.83,false))continue;
       place(x,z,0,-.121,r.y);
       cam.position.set(x,r.y+1.632,z);cam.lookAt(v.x,v.y+h*.529,v.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
       shop.render(cam,2);discover();
       if(!shop.point()||shop.aimAt(cam)!==v||!state.nearest||!Interaction10.valid(state.nearest))continue;
       interact();if(shop.session?.item!==v){Trips.leave(true);continue}
       goodsTest.offers++;account=null;Trips.tick(.03);Trips.lens();Trips.press('KeyE');await Promise.resolve();
       if(account?.action==='buy'&&account.body.item===v.key&&account.body.qty===1){sold=true;goodsTest.paid++}
       Trips.leave(true);if(sold)break
    }
    if(!sold)goodsTest.errors.push([r.id,v.key])
 }
}
function hereFood(a){place(a.x,a.z,0,0,a.y)}
let countHome=0;
A.housing(r=>{if(r.sector==='home')countHome++});
for(const r of A.floors.filter(o=>o.name==='购房服务中心')){
 hereFood(r.office);discover();state.nearest.fn();Trips.press('KeyR');
 if(Trips.active)goodsTest.errors.push([r.id,'home exit'])
}
goodsTest.complete=countHome;write('counter',goodsTest);console.log('counter',JSON.stringify({...goodsTest,errors:goodsTest.errors.length}),JSON.stringify(goodsTest.errors.slice(0,6)));
