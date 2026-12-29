(()=>{
 const A=Incline10,old={...P},saved={localAvatar:state.localAvatar,third:state.third,started:state.started,joined:state.joined,seat:state.seat,peer:state.peer,nav:state.nav,time:state.time,warp:state.warp,nearest:state.nearest};
 if(state.joined||state.ride||state.boat||state.modal||Trips.active||state.travel)return {failed:['请在空闲离线新场景运行']};
 const out={failed:[],moves:0,local:0,remote:0,minWall:Infinity,minGap:Infinity,wheels:0,wheelError:0,doors:0,level:0,view:[0,0,0],landed:0};
 const {min,max,abs,sin,cos}=Math,check=(pass,...data)=>{if(!pass&&out.failed.length<20)out.failed.push(data);return pass};
 const lens=cam.fov,eye=cam.position.clone(),rot=cam.quaternion.clone(),sound0=sound.enabled;
 const tmp=new T.Vector3();
 // Outfit switching only changes the active index prefix. Exclude stored
 // spare clothes, but retain every vertex used by the visible triangles.
 const draws=new WeakMap(),combs=new WeakMap();
 function vertices(geo){
   const index=geo.index,{start,count}=geo.drawRange;
   const size=geo.attributes.position.count,end=min(start+count,index?index.count:size);
   const old=draws.get(geo);
   if(old&&old.index===index&&old.version===index?.version&&old.start===start&&old.end===end)return old.ids;
   const used=new Uint8Array(size),ids=[];
   for(let k=start;k<end;k++){
      const id=index?index.getX(k):k;
      if(!used[id]){ids.push(id);used[id]=1}
   }
   draws.set(geo,{index,version:index?.version,start,end,ids});return ids
 }
 // The ponytail is a rigid head attachment with additional vertex motion.
 // Read its live comb uniform once per material, without compiling on GPU.
 function comb(o){
   if(!o.geometry.attributes.finish103)return null;
   const mat=o.material;
   if(!combs.has(mat)){
      const shader={uniforms:{},vertexShader:'',fragmentShader:''};
      mat.onBeforeCompile(shader);
      combs.set(mat,shader.uniforms.comb103)
   }
   return combs.get(mat)?.value
 }
 const smooth=(a,b,x)=>{const q=max(0,min(1,(x-a)/(b-a)));return q*q*(3-2*q)};
 function hairPoint(p,attr,j,wind){
   // Atelier103.locks. Include the entire outer strip before alpha cutout
   // to bound all visible fibres, even at the tips.
   const {x,y,z}=p,t=wind.x;
   const tail=(1-smooth(1.442,1.675,y))*(1-smooth(-.1,-.048,z));
   const w=tail*tail,wave=sin(t*2.03+y*19);
   const air=smooth(.035,.161,abs(x))*sin(31*x+t*2.51+y*17);
   p.x+=w*(.0088*air+.012*wave+.032*wind.y);
   p.y+=w*(.006*air+.006*wave-.008*wind.y);
   p.z-=w*(.016*cos(t*2.54+y*11)+.084*wind.z);
   if(attr.finish103.getX(j)>14.5){
      const u=attr.uv.getY(j),drift=u*u*sin(18.325*z+t*2.294+y*11);
      const wisp=(1-smooth(1.616,1.671,y))*smooth(.064,.105,z);
      p.x+=(.00074+.00112*wisp+.007*w)*drift;
      p.z+=.00092*drift
   }
 }
 const range=()=>[Infinity,-Infinity],record=(r,x)=>{r[0]=min(r[0],x);r[1]=max(r[1],x)};
 const measured=[0,1].map(i=>({model:partnerModels[i].type,profiles:0,seated:0,doors:0,shoes:[range(),range()],cushion:range(),hairWall:Infinity,door:Infinity}));
 Object.assign(out,{sole:range(),seat:range(),measured,minHairWall:Infinity,minDoor:Infinity,seatedGap:Infinity});
 const profile=(index,car,sit,tag,door=null)=>{
   const g=partnerModels[index].root,stats=measured[index];
   g.updateMatrixWorld(true);
   const local=car.g.matrixWorld.clone().invert(),v=new T.Vector3(),fit=[Infinity,Infinity];
   let minU=Infinity,maxU=-Infinity,pelvis=Infinity,hair=0,skin=0,cloth=0,side=0,shoes=0;
   g.traverseVisible(o=>{
      if(!o.isMesh||o.material.visible===false)return;
      const geom=o.geometry,attr=geom.attributes,ids=vertices(geom);
      const isHair=o.name.endsWith(' · hairMesh'),uniform=o.name.endsWith(' · uniform');
      const wind=isHair?comb(o):null;
      if(isHair&&attr.finish103)check(!!wind,'missing hair motion',index,tag);
      const m=new T.Matrix4().multiplyMatrices(local,o.matrixWorld);
      if(o.isSkinnedMesh){
         o.skeleton.update();
         if(uniform)cloth+=ids.length;
         if(o.name.endsWith(' · skin'))skin+=ids.length
      }
      for(const j of ids){
         o.getVertexPosition(j,v);
         if(wind)hairPoint(v,attr,j,wind);
         v.applyMatrix4(m);
         minU=min(minU,v.x);maxU=max(maxU,v.x);
         if(isHair){hair++;side=max(side,abs(v.x))}
         if(door!==null||!o.isSkinnedMesh)continue;
         if(v.y<.125){
            const ankle=attr.skinIndex.getX(j);
            if(ankle===9||ankle===15){
               const foot=ankle===9?0:1;
               if(uniform)shoes|=1<<foot;
               fit[foot]=min(fit[foot],v.y-A.floorY)
            }
         }
         if(v.y>.16&&abs(v.x)>.575&&abs(v.x)<.973&&abs(v.z)<.366)pelvis=min(pelvis,v.y)
      }
   });
   if(!check(skin&&cloth&&hair&&Number.isFinite(minU+maxU),'missing mesh',index,tag,skin,cloth,hair))return null;
   if(door!==null){
      const clearance=door-max(abs(minU),abs(maxU));
      stats.doors++;out.minDoor=min(out.minDoor,clearance);stats.door=min(stats.door,clearance);
      check(Number.isFinite(clearance)&&clearance>0,'door mesh',index,tag,clearance);return
   }
   const gap=1.017-max(abs(minU),abs(maxU)),hairGap=1.017-side;
   stats.profiles++;out.minWall=min(out.minWall,gap);out.minHairWall=min(out.minHairWall,hairGap);
   stats.hairWall=min(stats.hairWall,hairGap);
   check(gap>.017,'side glazing',index,tag,gap,sit);
   check(hairGap>.017,'hair glazing',index,tag,hairGap,sit);
   if(sit===1&&check(Number.isFinite(pelvis),'missing cushion sample',index,tag)){
      check(abs(pelvis-.449)<.012,'cushion',index,pelvis);
      stats.seated++;record(stats.cushion,pelvis);record(out.seat,pelvis)
   }
   check(shoes===3,'missing worn shoe',index,tag,shoes);
   for(let foot=0;foot<2;foot++){
      const floor=fit[foot];
      if(!check(Number.isFinite(floor),'missing sole',index,tag,foot))continue;
      record(out.sole,floor);record(stats.shoes[foot],floor);
      check(floor>=-.0004&&floor<.008,'sole',index,tag,floor,sit)
   }
   return [minU,maxU]
 };
 try{
  sound.enabled=false;state.started=true;state.nav='';state.joined=true;
  for(const from of [0,1])for(const seat of [0,1]){
    state.seat=seat;state.peer=null;
    const start=A.stops[from];place(start.x,start.z,start.yaw,0,start.y);
    check(A.ride(from),'start',from,seat);
    const mode=Trips.active,car=A.cars[mode.slot],other=1-seat;
    let act=0;
    for(let j=0;j<750&&Trips.active;j++){
       state.time+=1/30;Trips.tick(1/30);if(!Trips.active)break;
       if(mode.age>[4,7,10,13,16][act]){Trips.press('KeyQ');act++}
       mode.view=Math.floor(mode.age*1.25)%3;
       Trips.lens(state.time,.033);out.view[mode.view]++;
       if(mode.age>3.25&&mode.age<20.76){
         const peerSit=mode.age>8&&mode.age<15?1:0;
         state.peer={wave:false,trip:{...Trips.net(),age:mode.age-.275,seat:peerSit}};
         Trips.cast(state.time,.033);
       }else state.peer=null;
       A.root.updateMatrixWorld(true);
       const uv=A.inverse(P.x,P.z),pos=car.g.getWorldPosition(tmp).clone();
       check(Math.abs(pos.y-A.at(0,car.h,0).y)<1e-5,'floor origin',j);
       const nz=new T.Vector3(0,1,0).transformDirection(car.g.matrixWorld);
       check(nz.y>.999999,'tilt');out.level++;
       for(const c of A.cars)for(const w of c.wheels){
          const a=w.getWorldPosition(tmp),d=A.inverse(a.x,a.z).d;
          const e=abs((a.y-A.at(0,A.crown-A.fall*d,d).y)*cos(A.pitch)-A.rim);
          out.wheelError=max(out.wheelError,e);out.wheels++;check(e<.0002,'wheel',e)
       }
       if(abs(uv.d-car.d)<2.486&&abs(uv.d-car.d)>1.494){
         const gap=min(...car.doors.filter(o=>o.t*(car.d-uv.d)>0).map(o=>abs(o.door.position.x)-.181));
         check(abs(uv.u-car.u)+.326<gap,'door',from,seat,mode.age,uv.u-car.u,gap);out.doors++;
         // Window view hides the local avatar while crossing the sill.
         // Evaluate the same passenger pose at P, then restore visibility.
         const visible=state.localAvatar,root=partnerModels[seat].root,shown=root.visible;
         try{
            state.localAvatar=true;mode.cast(state.time);profile(seat,car,0,j,gap)
         }finally{root.visible=shown;state.localAvatar=visible}
       }
       if(mode.age>3.27&&mode.age<20.76){
         check(Math.abs(P.y-pos.y-.016)<.0001,'height');out.moves++;
         if(mode.view===2&&state.localAvatar&&j%4===0){
            const mine=profile(seat,car,mode.blend,j),them=profile(other,car,state.peer.trip.seat,j);
            if(!mine||!them)continue;
            const gap=seat?mine[0]-them[1]:them[0]-mine[1];out.minGap=min(out.minGap,gap);
            if(mode.blend===1&&state.peer.trip.seat===1)out.seatedGap=min(out.seatedGap,gap);
            check(gap>.025,'pair clip',gap,mode.age,mode.blend);out.local++;out.remote++
         }
       }
    }
    check(!Trips.active&&!blocked(P.x,P.z,P.y),'exit',from,seat);out.landed++
  }
 }finally{
   if(Trips.active)Trips.leave(true);state.peer=null;clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);
   Object.assign(state,saved);sound.enabled=sound0;cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 for(const [i,s] of measured.entries()){
   check(s.profiles>0&&s.seated>0&&Number.isFinite(s.door),'incomplete passenger samples',i);
 }
 check(Number.isFinite(out.seatedGap),'missing seated pair');
 return out
})()
