(()=>{
 const report={failed:[],entries:0,rooms:0,visible:0,expires:0},data=new Set(),p={...P},orig=Object.getOwnPropertyDescriptor(Citizen,'profile'),me=Citizen.profile;
 let hotel;
 const test=(flag,...x)=>{if(!flag&&report.failed.length<27)report.failed.push(x);return !!flag};
 try{
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...me,hotel})});
   for(const r of Gateway10.rooms){
     hotel={id:r.id,room:r.room,until:Citizen.now()+102};
     test(Resort9.enterHotel(r.id,r.n),'进房',r.code);report.rooms++;
     discover();interact();
     if(test($('choice5'),'活动入口',r.code)){
        data.add($('choice5').textContent);$('choice5').click()
     }
     if(test(Trips.active,'进房活动',r.code)){
        for(let i=0;i<19;i++){Trips.tick(.059);Trips.lens(i*.059,.059)}
        test(Number.isFinite(cam.position.length())&&Gateway10.roomHere(cam.position.x,r.y,cam.position.z)===r,'活动镜头',r.code);
        Trips.leave(true);report.entries++
     }
     if(state.modal)closeSheet();
     const [x,y,z]=r.deskSpot103;
     place(x,z,-.066,-.272,y);discover();
     const a=state.nearest;
     if(!test(a&&abs(a.x-x)<.001&&abs(a.z-z)<.001,'桌旁提示',r.code,a?.label))continue;
     test(!solidAtFoot(x,z,y,.266,1.822,false),'桌旁落点',r.code);
     interact();if(!test(Trips.active,'桌旁 E',r.code))continue;
     Trips.tick(.06);Trips.lens(0,.06);report.visible++;
     hotel=null;Trips.tick(.025);
     if(test(!Trips.active,'房卡失效',r.code))report.expires++;
     if(Trips.active)Trips.leave(true);report.entries++
   }
   test(data.size===16,'活动标题与说明',data.size)
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   Object.defineProperty(Citizen,'profile',orig);place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 return report
})()
