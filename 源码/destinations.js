// Each named arrival has a floor, a preferred sightline and a safe radius.
// Named stair destinations use their real upper level even when reached from the sea.
const facing=id=>PI-byId[id].rotation*rad;
function siteSpot(id,name,bld,u,v,desc,h=2,r=3.9){
 const [x,z]=local(byId[bld],u,v);
 const s=game.poi(id,name,x,z,desc,r);s.level=h
}
game.poi('start','月牙湾起点',1.523,-23.619,'海底入口旁的沙滩。适合练习起飞，或者找小满聊聊。',3.7);
siteSpot('lookout','主宅观景台','A',0,7.15,'主宅三层，铜色罗盘朝向内湾。可以从这里启动喷射背包。',levels.lookout);
siteSpot('terrace','落日露台','D',0,7.31,'落日水院二层。朝西看，晚霞和海面倒影就在眼前。',levels.sunset);
siteSpot('flume','二层滑梯','F',-9.85,7.26,'顺着白色滑道滑进泳池。楼梯在泳池西侧。',levels.slide);
game.poi('tower','海湾滑梯',-31.36,62,'浮桥赛终点旁的高塔，滑道一路弯进海里。',3).level=4.49;
siteSpot('J','林荫书房','J',0,2.5,'在书架间歇一歇。往西北走，就到林间飞瀑。',2.2);
siteSpot('C1','椰林东院','C1',0,3.41,'蓝莓岛南郊住宅区，林荫回廊通向私人泳池。',2.2);
siteSpot('C2','椰林西院','C2',0,3.41,'南郊靠海的独立住宅，向北走到手作街。',2.2);
bySpot('A').desc='三层主宅。面朝内湾，沿泳池右边的木梯上二层，绕到背面可上观景台。';
bySpot('D').desc='走到水院右侧，沿外梯上二层。日落时可以看到海面的彩霞。';
bySpot('F').desc='走到泳池西侧，从木楼梯上二层，在白色滑道前按互动键。';
const atlasOrder=[...village,'lookout','terrace','flume','start','zip','cape','lounge','woodswing','swing','reef','float','tower','A','D','P','F','H','L','E','G','J','C1','C2'];
const entries={
 start:[1.523,-23.619,1.622,PI-.185,-.099],
 suite:[-5,2.787,-6.35,PI,-.056],lounge:[-7.9,-5,-6.35,-PI/2,.003],
 falls:[-143.44,-24.57,1.62,-.116,.107],
 spring:[132.22,-36.46,2.061,-.267,-.147],
 park:[-22,44,.56,PI/2,-.154],
 paddle:[21.96,31,.51,-1.25,-.358],
 tea:[218.45,48.354,2,1.612,-.15],
 zip:[-117.901,-37.594,26,2.986,-.203],
 woodswing:[-132.83,-14.97,1.622,-.245,-.136],
 swing:[-37.01,8,-1.15,-PI/2,.04],
 reef:[31.18,75.93,.73,-.405,-.078],
 float:[18.68,55.6,.518,PI-.21,-.023],
 tower:[-30.45,61.95,4.49,-PI/2,-.245],
 H:[57.04,15.028,2,-1.613,-.09],
 P:[-.21,-36.4,2,3.09,-.074],
 G:[-34.39,169,2,PI,-.08],
 L:[10.94,-112.08,2,-.199,-.114],
 cape:[1.75,91,groundY(1.75,91),-1.29,.017],
 A:[...local(byId.A,1.5,3.6),2.2,facing('A'),-.087],
 D:[...local(byId.D,1.63,3.08),2.2,-1.469,-.079],
 E:[...local(byId.E2,0,2.76),2.2,facing('E2'),-.076],
 F:[...local(byId.F,1.76,1.94),2.2,-.046,-.126],
 lookout:[...local(byId.A,0,7.15),levels.lookout,facing('A'),-.185],
 terrace:[...local(byId.D,0,7.31),levels.sunset,-1.806,.039],
 flume:[...local(byId.F,-9.85,7.26),levels.slide,-.145,-.272]
};
for(let key of ['C1','C2','J']){
 const pt=bySpot(key);entries[key]=[pt.x,pt.z,pt.level,facing(key),-.09]
}
let customSpot=null;
function warpSite(id,seat=state.seat){
 let arrival=entries[id],other=state.peer;
 if(id==='pin'&&customSpot)arrival=[customSpot.x,customSpot.z,customSpot.level,customSpot.yaw??P.yaw,-.06];
 if(id==='peer'){
   if(!other||!permitted9(other.x,other.y,other.z))return null;
   if(other.mode==='飞行翼'){
     // A companion flying through a doorway must stay on that floor.
     for(let spacing of [2.48,1.46,3.65])for(let turn of [PI/2,-PI/2,PI,0]){
        const yaw=other.yaw,x=other.x+spacing*sin(yaw+turn),z=other.z-spacing*cos(yaw+turn),y=other.y;
        if(Flight10.fit(x,y,z))return {x,y,z,yaw,pitch:other.pitch??-.131,flying:true}
     }
   }
   let h=other.y;
   if(h>18||other.mode==='飞行翼'||other.mode==='跳跃'||other.mode==='休息')h=surfaceAt(other.x,other.z,h);
   if(other.boat||other.mode==='电动冲浪板')h=surfaceAt(other.x,other.z,.19);
   arrival=[other.x,other.z,h,other.yaw,-.131]
 }
 if(!arrival)return null;
 const [x,z,y,yaw,pitch]=arrival;
 // Offset the second player before attempting the same landing. This works
 // even if both clients warp on the same network tick.
 for(let offset of seat||id==='peer'?[1.32,-1.32,0]:[0]){
   const a=safeSite(x+offset*cos(yaw),z+offset*sin(yaw),y,false,offset?.896:id==='peer'?8:3.42,other);
   if(a)return {...a,yaw:id==='peer'?Math.atan2(x-a.x,a.z-z):yaw,pitch}
 }
 return null
}
function warpTo(id,options={}){
 if(id==='peer'&&((Trips.peer()?.lock&&['home','lodge'].includes(Trips.peer().kind))||(state.peer&&!permitted9(state.peer.x,state.peer.y,state.peer.z)))){
   const error='同伴的房门已锁，请等邀请。';let field=$('moveError');
   if(field){field.hidden=false;field.textContent=error}else toast(error);return false
 }
 if(Trips.active)Trips.leave(true);
 if(id==='peer'&&Trips.canJoin())return Trips.join();
 const site=warpSite(id);
 if(!site){
  const target=$('moveError');if(target){target.hidden=false;target.textContent=id==='peer'&&!state.peer?'同伴还没上岛。':'这个位置暂时没有合适的落点，请换个地方。'}
  else toast('这个位置暂时没有合适的落点，请换个地方。');
  return false
 }
 const label=id==='peer'?peerNow()+'身边':id==='pin'?'自选落点':bySpot(id).name;
 return arriveAt103(id,site,label,options)
}
function arriveAt103(id,site,label,options={}){
 if(state.ride){const ride=state.ride;state.ride=null;ride.done?.()}
 const alreadySeen=state.seen.has(id);
 game.cancelRace?.();partial9.connections?.cancel();state.nav='';clearKeys();closeTalk();
 place(site.x,site.z,site.yaw,site.pitch,site.y);
 introDone();closeSheet();optics.reset();flight.aim=null;flight.unfold=0;
 if(site.flying){
   state.travel='wing';Flight10.reset();flight.oldYaw=P.yaw;flight.alt=P.y;flight.launchAge=1;flight.unfold=3;state.swim=false
 }
 miniTime=-1000;
 // Let genuine proximity and activity triggers award the stamps.
 for(const update of ticks)update(state.time,0);
 discover();if(!options.silent&&(alreadySeen||!village.includes(id)||id==='paddle'))toast('已到达 · '+label,1.9);
 return true
}
function stairTarget(id){
 function guide(build,u,v,title){let [x,z]=local(byId[build],u,v);return {id,x,z,name:title}}
 if(id==='lookout'){
   const [u,v]=project(byId.A,P.x,P.z);
   if(P.y<levels.house-.14){
     if(u>26.22&&u<29.2&&v<17.54&&v>3.54&&(P.y>2.53||v>14.36))return guide('A',27.76,2.49,'沿木阶上二层');
     return guide('A',27.76,16.74,'主宅泳池旁的楼梯')
   }
   if(P.y<levels.lookout-.11){
     if(u>26.09)return guide('A',25.48,2.46,'进入右廊');
     if(u>23.91&&v> -9.93)return guide('A',25.48,-10.22,'右廊尽头');
     if(u>8.03&&v< -8.51)return guide('A',6.71,-10.21,'沿后廊向前');
     if(u> -5.46&&u<8.11&&v< -11.19)return guide('A',-6.76,-11.96,'沿木阶上三层');
     if(u< -5.46&&v< -10.71)return guide('A',-6.77,-9.87,'转入观景台');
     return guide('A',6.68,-11.96,'后廊楼梯')
   }
   if(v< -10.6)return guide('A',-6.72,-9.71,'转入观景台');
 }
 if(id==='terrace'){
   const [u,v]=project(byId.D,P.x,P.z);
   if(P.y<levels.sunset-.16){
    if(u>15.19&&u<17.89&&v> -6.74&&v<8.2)return guide('D',16.4,8.33,'沿木阶上露台');
    return guide('D',16.41,-5.13,'水院右侧楼梯')
   }
   if(u>9.31&&v>5.61)return guide('D',.37,8.33,'沿露台前往西侧')
 }
 if(id==='flume'&&P.y<levels.slide-.19){
   const [u,v]=project(byId.F,P.x,P.z);
   if(abs(u-14.44)<1.27&&v>8.411&&v<17.23)return guide('F',14.44,7.43,'沿木阶上二层');
   return guide('F',14.44,16.61,'泳池西侧楼梯')
 }
 if(id==='tower'&&P.y<4.16)return {x:P.y>1.?-30.41:-24.12,z:62,id,name:'海湾滑梯木阶'};
 if(id==='zip'&&P.y<25.71)return {x:-118,z:-34.7,id,name:'林梢升降梯'};
 return null
}
