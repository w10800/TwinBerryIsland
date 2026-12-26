(()=>{
 const initialClock=state.time,patrol=people.map(n=>n.patrol);
 const old=Object.getOwnPropertyDescriptor(Citizen,'profile'),p=Citizen.profile,third=state.third;
 let hotel=null,samples=0,shown=0,minD=1e3,first=0,rest=0,bad=[],views=0;
 Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...p,hotel})});
 sound.enabled=false;introDone();state.peer=null;if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);
 const check=(ok,message)=>{if(!ok&&bad.length<40)bad.push({message,x:P.x,y:P.y,z:P.z,yaw:P.yaw,cam:cam.position.toArray()})};
 function frame(){
  state.time+=1/60;moveView(state.time,.22);actorsUpdate(state.time,.016);Trips.cast(state.time,.016);
 }
 function sample(x,y,z,offset=0){
  const h=supportAt(x,z,y);
  place(x,z,0,-.072,h);
  check(!blocked(x,z,h)&&abs(y-h)<.26,'站位无障碍');
  check(headroom(x,z,h)>=h-.001,'头顶净空');
  for(let side=0;side<2;side++){
   state.third=!!side;
   for(let i=0;i<8;i++){
    P.yaw=offset+i*PI/4;P.pitch=[.18,-.07,-.31,.341][i%4];
    frame();views++;
    const avatar=partnerModels[state.seat],visible=avatar.root.visible;
    const d=cam.position.distanceTo(new V(P.x,P.y+avatar.eyeHeight,P.z));
    check([cam.position.x,cam.position.y,cam.position.z,d].every(Number.isFinite),'有限值');
    if(visible){shown++;minD=min(d,minD);check(state.third&&d>.58,'第三人称头部间距')}
    if(!side){first++;check(!visible&&abs(cam.position.y-P.y-1.63)<.026,'第一人称隐藏自身')}
    check(cameraClear(cam.position.x,cam.position.y,cam.position.z,.081),'相机净空')
   }
  }
  samples++
 }
 function restTest(){
  discover();interact();
  if(state.modal&&$('choice3')&&$('choice3').textContent.includes('沙发'))$('choice3').click();
  check(!!Trips.active,'坐下触发');
  if(Trips.active){
   for(let i=0;i<5;i++){
    Trips.look(.613,.073);frame();
    check(!partnerModels[state.seat].root.visible,'入座隐藏自身');
    check(cameraClear(cam.position.x,cam.position.y,cam.position.z,.047),'休息相机净空');rest++
   }
   Trips.press('KeyE')
  }
  if(state.modal)closeSheet()
 }
 try{
  for(let [x,z,y] of [[-5,-24.22,1.65],[-.21,-36.4,2],[-14,-33,3.8],[-14,-42,7.65],[-14,-47,8.8],[-27.41,-52.34,8.8],[-45,-64,2],[-41,-85,2],[-46,-64,95.2],[11,-112,2],[11,-126,2]])sample(x,y,z);
  for(let r of Gateway10.rooms){
   hotel={id:r.id,room:r.room,until:Citizen.now()+200};
   const y=r.y;
   sample(r.arrival.x,y,r.arrival.z);restTest();
   sample(r.bed.x,y,r.bed.z);
   sample(-46,y,-84.61);
   sample(-41.25,y,-75.719);
   sample(-39.751,y,-78.996);restTest();
   sample(-46,y,-70.088);
   sample(-41.854,y,-66.028);restTest()
  }
 }finally{state.time=initialClock;people.forEach((n,i)=>n.patrol=patrol[i]);state.third=third;Object.defineProperty(Citizen,'profile',old);place(-45,-64,0,0,2)}
 return JSON.stringify({samples,views,shown,first,rest,minD,bad})
})()
