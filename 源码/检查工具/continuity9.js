(async()=>{
 const failed=[];let cases=0;
 function verify(value,key,other){cases++;if(!value)failed.push({key,other})}
 const saved={p:{...P},id:selID,view:{...Chart9.view},time:state.time,started:state.started,joined:state.joined,
   peer:state.peer,nav:state.nav,profile:Object.getOwnPropertyDescriptor(Citizen,'profile'),
   pay:Life9.pay,enabled:sound.enabled};
 try{
   state.started=true;state.joined=true;sound.enabled=false;
   Chart9.fit('whole');
   const directory=Chart9.listed();
   for(let id of directory){
     selID=id;verify(Chart9.listed().indexOf(id)===directory.indexOf(id),'地图编号',id)
   }
   let paid=0;
   Life9.pay=async()=>{paid++;return true};
   const invite={kind:'harborFerry',from:0,to:1,start:Trips.clock(),id:2180,u:0,done:0};
   for(let late of [null,{id:2181},{to:2},{done:1},{u:1},{start:invite.start-130}]){
     state.peer=late?{trip:{...invite,...late}}:null;
     verify(!await Harbor9.reserve(0,1,invite)&&!paid&&!Trips.active,'旧票拒付',late)
   }
   state.peer={trip:invite};state.travel='wing';
   verify(Trips.join()&&state.travel==='wing'&&!paid,'购票前保留飞行翼');
   closeSheet();verify(state.travel==='wing'&&!paid,'取消购票');
   state.travel='';state.peer=null;
   state.nav='palm';Harbor9.sail(0,1);Trips.press('KeyE');
   verify(state.nav==='palm'&&!Trips.active,'下船后继续指路');
   Transit9.ride(Transit9.stations[0],Transit9.stations[4]);Trips.press('KeyE');
   verify(state.nav==='palm'&&!Trips.active,'下车后继续指路');
   Trips.play('beachFish');Trips.active.won=true;Trips.press('KeyE');
   verify(!Trips.active.won,'新抛竿重置');
   Trips.panel([['Space','按住收线',null,'hold']]);
   const held=document.querySelector('.hold[data-key="Space"]');
   keys.add('Space');held.classList.add('pressed');Trips.panel([]);
   verify(!keys.has('Space')&&!held.classList.contains('pressed'),'触控收线结束');
   Trips.leave(true);
   Trails.glide();Trips.active.prize=true;Trips.press('KeyQ');
   verify(!Trips.active.prize,'重新起飞');Trips.leave(true);
   const profile=Citizen.profile;
   let hotel=null;
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...profile,hotel})});
   for(const r of Resort9.hotelRooms){
     hotel={id:r.id,room:String(r.n),until:Citizen.now()+100};
     place(r.x,r.z-7.83,0,0,r.y);
     for(let n=0;n<11;n++)Trips.cast(state.time,.05);
     verify(r.lock.top<r.y+.02,'刷卡开门',r.label);
     place(r.x,r.z-7.31,0,0,r.y);
     verify(!Resort9.roomHere()&&hit(r.lock,P.x,P.z,bodyRadius),'门外半步',r.label);
     hotel=null;Trips.cast(state.time,.05);
     verify(!hit(r.lock,P.x,P.z,bodyRadius)&&!blocked(P.x,P.z,P.y)&&r.lock.top>r.y+2,'房卡过期',r.label)
   }
   verify(Skyline9.count>250,'夜景灯组',Skyline9.count)
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
   selID=saved.id;Object.assign(Chart9.view,saved.view);Life9.pay=saved.pay;sound.enabled=saved.enabled;
   Object.defineProperty(Citizen,'profile',saved.profile);
   Object.assign(state,{time:saved.time,started:saved.started,joined:saved.joined,peer:saved.peer,nav:saved.nav});
   const p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y);clearKeys()
 }
 return JSON.stringify({cases,failed})
})()
