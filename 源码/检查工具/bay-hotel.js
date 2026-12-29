(async()=>{
const errors=[];let tests=0,visited=0,exercised=0,locations=0;
const check=(ok,key,extra='')=>{tests++;if(!ok&&errors.length<22)errors.push([key,extra,[P.x,P.y,P.z]])};
const wait=async()=>{for(let i=0;i<4;i++)await new Promise(done=>setTimeout(done,6))};
const label=()=>typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
const pick=n=>{let a=$('choice'+n);check(!!a,'choice '+n);if(a)a.click()};
const tick=n=>{for(let j=0;j<n;j++){state.time+=1/60;seek(1/60);Trips.cast(state.time,1/60)}};
sound.enabled=false;introDone();state.peer=null;if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
check(Resort9.visit('crescent'),'前台');
discover();check(label()?.includes('入住'),'前台 E',label());interact();
const button=document.querySelector('[data-room="1"]'),cost=Citizen.profile.cash;
check(!!button,'房间菜单');if(button)await button.onclick();await wait();
check(Citizen.profile.cash===cost-420&&Citizen.profile.hotel?.id==='crescent','扣款与房卡',Citizen.profile.hotel);
check(Resort9.roomHere()?.code==='301'&&!blocked(P.x,P.z,P.y),'入住落点');check(!Resort9.enterHotel('crescent',2),'跨房拒绝');
discover();check(label()?.includes('休息'),'房内 E',label());interact();pick(1);tick(25);check(!Gateway10.rooms[0].lit&&!Gateway10.rooms[0].lighting.visible,'关灯');
discover();interact();pick(2);tick(48);check(Gateway10.rooms[0].curtains.every(p=>p.scale.x>.96),'合帘');
discover();interact();pick(0);await wait();check(Citizen.profile.energy===100,'休息恢复',Citizen.profile.energy);
Life9.service('crescent');await $('checkout9')?.onclick();await $('confirmLeave9')?.onclick();await wait();
check(!Citizen.profile.hotel&&!Resort9.roomHere()&&P.y<3,'退房回大堂');
if(state.modal)closeSheet();
place(-41,-85.16,0,-.061,Gateway10.levels[0]);
for(let i=0;i<20;i++){
 Resort9.lift('crescent');pick(i);waitRide10();discover();check(abs(P.y-Gateway10.levels[i])<.09&&!blocked(P.x,P.z,P.y)&&label()?.includes('电梯'),'电梯 '+(i+1),label())
}
const old=Object.getOwnPropertyDescriptor(Citizen,'profile'),p=Citizen.profile;let hotel=null;
Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...p,hotel})});
try{
 for(const r of Gateway10.rooms){
  const y=r.y,n=r.n;
  check(!permitted9(r.x,y,r.z)&&!permitted9(r.x,y,r.z+10),'锁房 '+n);
  place(r.x,r.z-8.6,PI,0,y);keys.add('KeyW');tick(25);clearKeys();stopMotion();check(P.z<r.z-7.23&&!Resort9.roomHere(),'无卡止步 '+n);
  hotel={id:r.id,room:r.room,until:Citizen.now()+999};tick(23);check(r.lock.top<y+.01,'开门 '+n);
  keys.add('KeyW');tick(36);clearKeys();tick(30);
  check(Resort9.roomHere()===r&&!blocked(P.x,P.z,P.y),'进门 '+n);
  keys.add('KeyW');tick(115);clearKeys();tick(30);
  check(P.z>r.z+8.58&&Resort9.roomHere()===r&&abs(P.y-y)<.08,'阳台 '+n);
  P.yaw=0;keys.add('KeyW');tick(158);clearKeys();tick(30);
  check(!Resort9.roomHere()&&P.z<r.z-7.502&&abs(P.y-y)<.08,'出门 '+n);
  check(Resort9.enterHotel(r.id,n)&&Resort9.roomHere()===r&&!blocked(P.x,P.z,P.y),'直达 '+n);
  check(Resort9.bed(r.id,n)===r.bed&&!blocked(r.bed.x,r.bed.z,r.bed.y),'床侧 '+n);
  place(r.x,r.z-7.83,0,0,y);tick(26);place(r.x,r.z-7.31,0,0,y);
  check(!Resort9.roomHere()&&hit(r.lock,P.x,P.z,bodyRadius),'门槛 '+n);
  hotel=null;tick(1);check(!hit(r.lock,P.x,P.z,bodyRadius)&&!blocked(P.x,P.z,P.y)&&r.lock.top>r.y+2&&P.y<3,'过期 '+n);
  visited++
 }
 for(let a of Gateway10.actions){
  const r=Gateway10.roomHere(a.x,a.y,a.z);hotel=r?{id:r.id,room:r.room,until:Citizen.now()+800}:null;
  let ok=false;
  for(let j=0;j<8&&!ok;j++)for(let k=0;k<(j?19:1)&&!ok;k++){
   const x=a.x+j/8*a.range*cos(k*2.4),z=a.z+j/8*a.range*sin(k*2.4),y=surfaceAt(x,z,a.y);
   if(abs(y-a.y)>.21||solidAtFoot(x,z,y))continue;
   place(x,z,0,0,y);discover();ok=state.nearest===a
  }
  check(ok,'互动不可达',[a.label,a.x,a.y,a.z]);if(!ok)continue;
  locations++;
  const title=label(),warp=state.warp;
  interact();check(Trips.active||state.modal||title?.includes('窗帘')||state.warp!==warp||title?.includes('房卡'),'互动无响应 '+title);
  if(Trips.active){
    Trips.tick(.016);
    if(Trips.active?.kind==='retail10'){
      // E confirms a purchase here. Inspect the real item and leave with
      // Escape, keeping this test independent of the receipt checks.
      const cash=Citizen.profile.cash;
      check(!!Shopfront10.session?.item,'商品未显示 '+title);
      keyDown({code:'Escape',target:document.body,preventDefault(){}});
      check(!Shopfront10.session&&cash===Citizen.profile.cash,'退出不购买 '+title)
    }else Trips.press('KeyE')
  }
  if(state.modal)closeSheet();
  check(!Trips.active,'互动未结束 '+title);exercised++
 }
}finally{Object.defineProperty(Citizen,'profile',old)}
return JSON.stringify({tests,visited,exercised,locations,errors})
})()
