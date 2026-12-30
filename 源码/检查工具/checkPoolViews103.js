(()=>{
 // Exercise the shared registered pool target and the independent sea
 // target through real frame submissions, including immediate camera cuts.
 const old={...P},oldView=cam.clone(),mode=fxPreference,render=ren.render;
 const profile=Object.getOwnPropertyDescriptor(Citizen,'profile'),user=Citizen.profile;
 const out={failed:[],frames:0,photo:0,draws:0,skipped:0,sea:0,views:[]};
 let row;
 const expect=(valid,why)=>{if(!valid)out.failed.push([row.name,why])};
 function shot(name,x,z,foot,yaw,pitch,expected,photo=false,fov=59,aspect=16/9){
   place(x,z,yaw,pitch,foot);
   row={name,expected,photo,draws:0,sea:0};
   const t=state.time+=.016;
   for(const tick of ticks)tick(t,.016);
   actorsUpdate(t,.016);lighting(t,.016);
   cam.position.set(x,foot+1.63,z);
   cam.rotation.set(pitch,-yaw,0,'YXZ');
   cam.fov=fov;cam.aspect=aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   optics.frame(photo);
   const active=fx.bounce.value>.001;
   expect(active===expected,'镜像状态');
   if(expected){
     expect(fx.reflection.value?.isTexture&&abs(fx.waterline.value-2.174)<.0001,'泳池水位');
     expect(row.draws===1,'切镜首帧');
   }else expect(row.draws===0,'画外泳池仍有绘制');
   expect(ren.getRenderTarget()===null&&matPool.visible&&sea.visible,'水面可见性没有恢复');
   // At the inland mirror garden, both lenses see only the raised pond.
   if(name.startsWith('banyan'))expect(row.sea===0,'内陆水庭多画海面');
   else expect(row.sea===1,'海边转场没有更新海面');
   out.frames++;out.photo+=Number(photo);out.draws+=row.draws;out.sea+=row.sea;
   out.skipped+=Number(!expected&&row.draws===0);
   out.views.push(row)
 }
 try{
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...user,
     hotel:{id:'laguna',room:'4',until:Citizen.now()+180}})});
   fxPreference='high';optics.reset();
   ren.render=function(world,eye){
     if(world===scene&&eye!==cam&&eye.isPerspectiveCamera){
        const level=(eye.position.y+cam.position.y)/2;
        if(abs(level-2.174)<.0001)row.draws++;
        if(abs(level)<.0001)row.sea++
     }
     return render.apply(this,arguments)
   };
   const room=(i,delta=0,photo=false)=>shot('suite'+i,-54.905,127.157,21.44,.6975+delta,-.0808,false,photo);
   room(1);
   shot('west-corner',-63.84,140.594,2.235,-.4537856055,-1.1,true,false,59,1440/850);
   room(2,.379);
   shot('west-line',-64.63,142.76,2.235,-.34906585,-.7,true,false,59,1440/850);
   room(3,-.379);
   shot('terrace',-55.19,138.079,2.235,PI,-.413,true);
   shot('terrace-photo',-55.19,138.079,2.235,PI,-.413,true,true,42);
   room(4,0,true);
   shot('east-portrait',-42.435,117.946,2.235,PI,-.46,true,false,75,390/844);
   shot('east-detail',-42.435,117.946,2.235,PI,-.46,true,true,29,390/844);
   room(5);
   shot('banyan',722,-461,2.235,PI,-.32,true);
   shot('banyan-photo',722,-461,2.235,PI,-.32,true,true,67)
 }finally{
   ren.render=render;fxPreference=mode;Object.defineProperty(Citizen,'profile',profile);
   place(old.x,old.z,old.yaw,old.pitch,old.y);
   cam.position.copy(oldView.position);cam.quaternion.copy(oldView.quaternion);
   cam.fov=oldView.fov;cam.aspect=oldView.aspect;cam.near=oldView.near;cam.far=oldView.far;
   cam.updateProjectionMatrix();cam.updateMatrixWorld();optics.reset()
 }
 return out
})()
