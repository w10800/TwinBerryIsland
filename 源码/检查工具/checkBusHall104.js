(()=>{
 // Read only. No player movement or changes to activity, wallet or time.
 const h=BusHall104.halls.values().next().value;
 if(!h)return {failed:['总站尚未安装']};
 const report={failed:[],id:h.id,rooms:h.rooms.length,doors:h.doors.length,seats:h.chairs.length,actions:h.actions.length,shifts:h.crew.length,approach:0,validRoutes:0};
 const note=(...args)=>{if(report.failed.length<24)report.failed.push(args)};
 function test(p,name){
   const y=surfaceAt(p.x,p.z,p.y),block=solidAtFoot(p.x,p.z,y,.266,1.822,false);
   if(abs(y-p.y)>.085||block)note(name,p.x,p.z,p.y,y,block?.kind||block,block?.x,block?.z)
 }
 for(const p of [h.place,...h.liftStops,...h.rooms,...h.actions])test(p,p.name||p.label||'电梯');
 for(const p of h.crew)test({x:p.x,y:p.h,z:p.z},p.kind);
 for(const p of h.doors){
    if(p.width<1.8||p.height<2.1)note('净空',p.label);
    for(const s of [-.44,0,.44])test(h.at(p.local[0]+s,p.local[1],p.local[2]),p.label)
 }
 const path=h.anchors;
 for(let k=1;k<path.length;k++){
   const a=path[k-1],b=path[k],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.124);
   for(let i=0;i<=n;i++){
      const t=i/n;test({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t},'站台步廊');report.approach++
   }
 }
 const p=path.at(-1);
 if(hypot(p.x-h.quay.x,p.z-h.quay.z)>.003||!h.quay.canUse(p))note('站台门位');
 const plan=h.planner('coastReef10');
 if(plan.services[0]?.from.id!==h.quay.id||plan.services[0]?.line.kind!=='coastRide10')note('海风号行程');
 for(const v of Liner100.byTown.values()){
    const stop=v[0].q.id,r=h.planner(stop);
    if(!r?.services?.length||!Number.isFinite(r.seconds))note('城际换乘',stop);else report.validRoutes++
 }
 report.eta=h.eta();report.cafe=!!partial9.shopfront.tables?.has(h.id+'Cafe');
 if(!report.cafe)note('未找到柜台商品');return report
})()
