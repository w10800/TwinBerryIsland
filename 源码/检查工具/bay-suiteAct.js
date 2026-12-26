(async()=>{
 const bad=[],test=(p,n)=>{if(!p)bad.push(n)};
 let count=0;
 const frame=(n)=>{for(let k=0;k<n;k++){seek(1/60);state.time+=1/60;Trips.cast(state.time,1/60)}};
 const walk=(x,z,n)=>{
  keys.add('KeyW');
  let len=hypot(x-P.x,z-P.z);
  for(let k=0;k<240&&len>.439;k++){
   P.yaw=Math.atan2(x-P.x,P.z-z);frame(1);len=hypot(x-P.x,z-P.z)
  }
  clearKeys();frame(35);discover();
  test(hypot(x-P.x,z-P.z)<.49&&!blocked(P.x,P.z,P.y),[n,P.x,P.y,P.z]);
  count++
 };
 const tag=()=>typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
 sound.enabled=false;introDone();state.peer=null;if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
 frame(1);Resort9.visit('crescent');discover();interact();let room=document.querySelector('[data-room="16"]');test(!!room,'room16');await room?.onclick();test(Resort9.roomHere()?.code==='1801','入房');
 walk(-49.39,-73.79,'床边');test(tag()?.includes('休息'),'床边互动');
 walk(-45.92,-72.2,'玄关');walk(-45.91,-76.44,'走廊');
 walk(-45.921,-78.224,'衣帽间');walk(-51.817,-79.38,'柜前');walk(-45.942,-78.271,'衣帽间出口');walk(-45.992,-76.012,'卧室入口');
 walk(-45.321,-75.683,'客厅');walk(-41.264,-75.716,'洗手间门前');walk(-41.26,-78.793,'浴室');walk(-39.684,-78.966,'浴缸');
 test(tag()?.includes('泡浴'),'浴缸 E');interact();test(Trips.active?.kind==='rest9','开始泡浴');Trips.press('KeyE');
 walk(-41.26,-78.92,'浴室出口');walk(-41.26,-75.679,'浴室门口');walk(-45.962,-75.619,'窗帘方向');walk(-46,-70.207,'窗前');
 test(tag()?.includes('窗帘'),'窗帘 E');interact();frame(37);test(Gateway10.rooms[15].closed,'闭帘');discover();interact();frame(41);test(!Gateway10.rooms[15].closed,'开帘');
 walk(-46,-66,'阳台');walk(-41.72,-66.15,'阳台桌旁');test(tag()?.includes('阳台'),'看海 E');interact();test(Trips.active?.kind==='rest9','看海');Trips.press('KeyE');
 walk(-46,-65.489,'阳台回程');walk(-46,-85.147,'从房间步行开门');test(!Resort9.roomHere(),'离开1801');
 walk(-41,-85.199,'电梯');test(tag()?.includes('电梯'),'电梯 E');interact();
 test($('choice0')?.textContent.includes('1801'),'当前房卡楼层');
 $('choice0')?.click();
 test(!Lift10.active&&!Resort9.roomHere()&&abs(P.y-Gateway10.levels[17])<.085,'同层留在候梯厅');
 discover();interact();$('choice1')?.click();test(Lift10.active,'去大堂发车');
 const outward=waitRide10(true);test(outward>55&&P.y<3&&!blocked(P.x,P.z,P.y),'下行抵达大堂');
 discover();test(tag()?.includes('电梯'),'大堂电梯');
 interact();$('choice0')?.click();
 const homeward=waitRide10(true);
 test(homeward>55&&!Resort9.roomHere()&&abs(P.y-Gateway10.levels[17])<.085,'刷卡回到十八层');
 walk(-45.95,-85.147,'走到房门前');walk(-46,-79.38,'借房卡步行开门');
 test(Resort9.roomHere()?.code==='1801','刷卡进房');
 Life9.service('crescent');await $('checkout9')?.onclick();await $('confirmLeave9')?.onclick();test(!Citizen.profile.hotel&&!Resort9.roomHere()&&P.y<3,'退房');if(state.modal)closeSheet();
 const a=Gateway10.rooms[4];
 test(!safeSite(a.x,a.z,a.y,false,2),'非住客禁止直达');
 return JSON.stringify({count,outward,homeward,bad})
})()
