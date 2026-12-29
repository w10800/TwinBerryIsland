(()=>{
 // Optional districts.cjs supplement. No money, inventory or wardrobe changes.
 const R={failed:[],stations:0,stock:0,steps:0,targets:0},save={...P};
 const verify=(ok,...msg)=>{if(!ok&&R.failed.length<18)R.failed.push(msg)};
 const calibration=cam.clone(),f=x=>+x.toFixed(3);
 const walk=(route,reverse)=>{
   const seq=reverse?route.slice().reverse():route,[x,z]=seq[0];
   place(x,z,0,0,1.807);
   for(const [a,b] of seq.slice(1)){
     const n=Math.ceil(hypot(a-P.x,b-P.z)/.073),u=P.x,v=P.z;
     for(let i=1;i<=n;i++){
        const wx=u+(a-u)*i/n,wz=v+(b-v)*i/n;R.steps++;
        if(!traverseGround(wx,wz)||abs(P.y-1.807)>.14||solidAtFoot(wx,wz,P.y)){
          verify(false,'dry aisle',f(wx),f(wz),f(P.y));return
        }
     }
   }
 };
 if(Trips.active||state.boat||state.travel||state.ride||state.modal){R.failed.push('需要站立空闲状态');return R}
 try{
   R.staff=[];
   for(const [name,x,z,y] of [['aqua',95.919,52.558,1.807],['pool',101.762,-25.04,2],['bar',89.874,-26.02,2],['kayak',51.621,9.005,2]]){
     const stand=surfaceAt(x,z,y);
     verify(abs(stand-y)<.06&&!solidAtFoot(x,z,y,.372,1.947,false),'operator',name,stand);
     R.staff.push(name)
   }
   for(const ev of [...Tide10.services,...Splash10.services]){
      const {x,y,z,range}=ev;
      place(x,z,0,0,y);R.stations++;
      verify(!solidAtFoot(x,z,y)&&ev.when()&&safeSite(x,z,y,false,range-.015),'station',f(x),f(z));
      if(y===1.807)for(let rev of [true,false])walk(z>62?[[100,55.22],[100,z],[x,z]]:[[100,55.22],[x,55.22],[x,z]],rev)
   }
   for(const id of ['aquaShirts103','aquaAfterSwim103','tidePoolKit103']){
     const table=Shopfront10.tables.get(id);
     verify(!!table,'missing display',id);if(!table)continue;
     for(const item of Shopfront10.materialize(table)){
       R.stock++;
       const h=Shopfront10.product(item.key).height*item.scale;
       const x=item.x+item.s*1.63,z=item.z+item.c*1.63;
       place(x,z,0,0,table.y);
       verify(h>.11&&!blocked(P.x,P.z,P.y),'display access',id,item.key);
       calibration.position.set(x,table.y+1.63,z);
       calibration.lookAt(item.x,item.y+h*.529,item.z);
       calibration.updateMatrixWorld(true);Shopfront10.render(calibration,2);
       const hit=Shopfront10.aimAt(calibration);
       verify(hit?.table.id===id&&hit?.key===item.key,'display ray',id,item.key,hit?.key);
       R.targets+=+(hit===item)
     }
   }
   verify(R.stock===10&&R.steps>2100&&R.stations>=18,'coverage',R.stock,R.steps,R.stations)
 }finally{
   place(save.x,save.z,save.yaw,save.pitch,save.y);Shopfront10.render(cam,2)
 }
 return R
})()
