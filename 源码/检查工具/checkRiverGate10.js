// Evaluate once inside an idle single-player QA build. No purchase or photo.
(()=>{
 const gate=ShoreVenues10.byId.get('sqA1');
 if(!gate)throw Error('ShoreVenues10 缺 sqA1');
 if(Trips.active||state.modal||state.peer||state.travel||state.airborne||state.ride||dialogueNPC)throw Error('请先切换到空闲的单人步行状态');
 const {info,actions,at,lot}=gate;
 const start={...P},ori=cam.quaternion.clone(),eye=cam.position.clone(),fov=cam.fov,menu=Trips.pick;
 const saved={nav:state.nav,localAvatar:state.localAvatar},axes=[stick.x,stick.y],held=[...keys];
 const result={id:gate.id,walk:0,lifts:[],passed:[],fail:[]};
 const require=(t,n)=>{if(!t)throw Error(n+' @ '+[P.x,P.y,P.z].map(v=>v.toFixed(3)).join(','))};
 function press(s,key){s.buttons.find(a=>a[0]===key)[2]()}
 function tick(s,h=0){
   s.t+=1/45;s.tick(1/45,{h,v:0});
   if(s===Trips.active)s.lens()
 }
 function walk(x,z,y){
   const dest=at(x,y,z),gap=()=>Math.hypot(P.x-dest.x,P.z-dest.z);
   const d=gap();P.yaw=Math.atan2(dest.x-P.x,P.z-dest.z);
   keys.add('KeyW');
   for(let j=0;j<d*15+60&&gap()>.438;j++){
     seek(1/60);result.walk++;
     require(!state.airborne&&!solidAtFoot(P.x,P.z,P.y,.255,1.817,false),'中途碰撞')
   }
   keys.clear();for(let n=0;n<24;n++)seek(1/60);
   require(gap()<.23&&Math.abs(P.y-dest.y)<.119,'无法抵达 '+[x,y,z]);
   cam.position.set(P.x,P.y+1.63,P.z);cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');cam.updateMatrixWorld()
 }
 function prompt(label){
   const action=actions.find(q=>q.label.includes(label)&&Math.hypot(q.x-P.x,q.z-P.z)<.451&&Math.abs(P.y-q.y)<.15&&(!q.when||q.when()));
   require(action,'未找到交互 '+label);action.fn();return Trips.active
 }
 function ride(id,n){
   let list;
   Trips.pick=(title,note,options)=>{list=options};
   try{prompt(id+' 座观景梯')}finally{Trips.pick=menu}
   const row=list?.find(o=>o[0].startsWith(n+'F'));
   require(row,'楼层缺失 '+id+n);row[2]();
   const ride=Trips.active;require(ride?.kind==='lift10','升降失败');
   let last=P.y,cruise=false;
   for(let j=0;j<2700&&Trips.active===ride;j++){
     tick(ride);if(ride.phase==='cruise')cruise=true;
     if(Trips.active===ride){require(Math.abs(last-P.y)<.395,'升降不连续');last=P.y}
   }
   require(cruise&&ride.finished&&!Trips.active&&Math.abs(P.y-gate.y-info.levels[n-1])<.11,'未抵达 '+id+n);
   result.lifts.push(id+n)
 }
 function shop(label){
   const s=prompt(label);require(s?.kind==='retail10','实物挑选');
   const key=s.item.key;press(s,'KeyD');tick(s);require(key!==s.item.key,'柜前换货');
   Trips.leave(true);result.passed.push(label)
 }
 try{
   clearKeys();stick.x=stick.y=0;
   const origin=lot.axis||gate.entry;
   place(origin.x,origin.z,-lot.a,-.063,origin.y);ShoreVenues10.near(gate);
   walk(0,12.147,0);walk(6.837,12.147,0);
   const boat=prompt('微帆竞渡');press(boat,'Space');
   for(let j=0;j<700&&boat.mode==='run';j++){
      const dx=[-1.21,1.147,-1.068,.93,0][boat.gates]-boat.u;
      tick(boat,Math.abs(dx)<.171?0:Math.sign(dx))
   }
   require(boat.mode==='won','旗门未完成');Trips.leave(true);result.passed.push('微帆竞渡');
   walk(0,12.147,0);walk(0,-28.5,0);walk(0,15.272,0);
   walk(-23.083,15.272,0);walk(-23.083,10.498,0);shop('云帆衣舍');
   walk(-23.083,15.272,0);walk(-28.42,15.272,0);walk(-28.42,-5.22,0);
   ride('A',32);
   const y=info.levels[31];
   walk(-28.42,0,y);walk(.008,.346,y);
   const game=prompt('月弦光路');
   for(let i=0;i<2;i++){
     for(let k of ['Space','KeyD','KeyD','Space']){press(game,k);tick(game)}
     require(game.done&&game.lit===4,'引光第 '+(i+1)+' 关');press(game,'Space')
   }
   result.passed.push('镜阵两关');Trips.leave(true);
   walk(28.42,0,y);walk(28.42,-5.22,y);ride('B',43);
   const h=info.levels[42];
   walk(28.42,3.027,h);walk(32.896,3.027,h);shop('上弦餐厅');
   walk(28.42,3.027,h);walk(28.42,-5.22,h);
   ride('B',46);ride('B',32);
   walk(28.42,0,y);for(const [x,z] of info.cross.slice().reverse())walk(x,z,y);
   walk(-28.42,0,y);walk(-28.42,-5.22,y);ride('A',54);
   walk(-28.42,4.789,info.levels[53]);walk(-27.276,4.789,info.levels[53]);
   const scope=prompt('远眺澜江');press(scope,'KeyQ');tick(scope);Trips.leave(true);
   walk(-28.42,-5.22,info.levels[53]);ride('A',1);
   walk(0,-5.22,0);walk(0,lot.axis?37.713:30.715,0);result.passed.push('返街')
 }catch(e){result.fail.push(e.message)}
 finally{
   if(Trips.active)Trips.leave(true);Trips.pick=menu;keys.clear();
   for(const key of held)keys.add(key);[stick.x,stick.y]=axes;
   place(start.x,start.z,start.yaw,start.pitch,start.y);Object.assign(state,saved);
   cam.position.copy(eye);cam.quaternion.copy(ori);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 return {...result,ok:result.fail.length===0}
})()
