(()=>{
 // Exercise the public interaction methods without making purchases, starting
 // the global animation loop, storing a journal or changing the room clock.
 const failed=[],services=[],browsed=[],photos=[],awards=[],times=[],m=Lantern9;
 const saved={p:{...P},peer:state.peer,seat:state.seat,joined:state.joined,time:state.time,started:state.started,
  enabled:sound.enabled,clock:Trips.clock,store:Trips.store,snapshot:Trips.snapshot,award:Life9.award,service:Life9.service,
  shop:partial9.shopfront,open:Life9.open,minute:Object.getOwnPropertyDescriptor(IslandClock,'minutes'),send:IslandClock.send,
  journal:['paper9','lantern9','lanternShows'].map(k=>[k,Trips.book[k]])};
 let cases=0,minimum=Infinity,elapsed=0,counter=0,hour=891;
 const check=(pass,label,info=null)=>{cases++;if(!pass&&failed.length<20)failed.push({label,info})};
 const spot=()=>[P.x,P.y,P.z].map(x=>+x.toFixed(3));
 const exit=()=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys()};
 function walk(x,z){
   const gap=hypot(x-P.x,z-P.z);
   P.yaw=bearing(x,z);keys.add('KeyW');let stuck=0;
   for(let i=0;i<Math.ceil((gap/pace.walk+1)*60);i++){
     const a=P.x,b=P.z;seek(1/60);
     if(hypot(x-P.x,z-P.z)<.107)break;
     stuck=hypot(a-P.x,b-P.z)<.001?stuck+1:0;
     if(stuck>5)break
   }
   clearKeys();stopMotion();
   check(hypot(P.x-x,P.z-z)<.23&&!blocked(P.x,P.z,P.y),'通路 '+x+'/'+z,spot())
 }
 const tick=t=>{elapsed+=t;state.time+=t;Trips.tick(t);if(Trips.active?.lens)Trips.active.lens(state.time,t)};
 const start=id=>{exit();check(Trips.play(id),'进入 '+id)};
 const choose=i=>{const b=$('choice'+i);check(!!b,'选项 '+i);b?.click()};
 try{
   exit();state.peer=null;state.joined=false;state.started=true;state.seat=0;sound.enabled=false;
   Trips.clock=()=>elapsed;Trips.store=()=>true;Trips.snapshot=v=>photos.push(v);
   Life9.award=k=>awards.push(k);Life9.service=k=>services.push(k);
   Life9.open=(page,id)=>services.push(page+'/'+id);
   partial9.shopfront=Object.create(saved.shop||null,{browse:{value:(id,key)=>browsed.push(id+'/'+key)}});
   IslandClock.send=q=>{times.push(q.minutes);hour=q.minutes};
   Object.defineProperty(IslandClock,'minutes',{get:()=>hour,configurable:true});
   for(let [k] of saved.journal)delete Trips.book[k];
   check(m.points.length===9,'九处地标');
   for(let q of m.points)for(let seat of [0,1]){
     state.seat=seat;const p=warpSite(q.id);
     check(!!p,'落点 '+q.id+' '+seat);
     if(!p)continue;
     place(p.x,p.z,p.yaw,p.pitch,p.y);
     for(let i=0;i<16;i++)seek(.041);
     discover();check(!blocked(P.x,P.z,P.y)&&abs(P.y-p.y)<.101&&!!state.nearest,'落脚 '+q.id+' '+seat,spot())
   }
   state.seat=0;place(857,-500,PI/2,0,1.68);
   walk(902,-500);walk(1024,-500);walk(1092,-500);walk(1114,-500);walk(857.36,-500);
   for(let [id,key] of [['nightSea','fish'],['nightCraft','soap'],['nightGrill','meal'],['nightTea','coffee'],['nightGift','lamp']]){
     const [x,z]=entries[id];place(x,-500,0,0,1.714);walk(x,z);discover();state.nearest?.fn();
     check(browsed.at(-1)===id+'Counter/'+key,id+' 柜前选品',browsed.at(-1))
   }
   check(browsed.length===5&&!services.length,'选品不先开生活页');
   for(let [label,key] of [['朝汐鱼铺 · 食材篮','farmers'],['海盐手作 · 制皂体验','craft'],['炭火小馆 · 海鲜套餐','restaurant'],['莓屿茶饮 · 手冲体验','cafe'],['潮玩灯铺 · 礼品包装','mall']]){
     const a=acts.find(q=>q.label===label);
     a?.fn();check(a&&services.at(-1)==='service/'+key,'独立服务 '+key,services.at(-1))
   }
   start('nightDye');Trips.press('KeyC');Trips.press('KeyQ');Trips.press('KeyF');tick(.16);
   check(times.length===0,'试亮时不改全岛时间');Trips.press('KeyE');
   check(Trips.book.paper9?.color===1&&Trips.book.paper9.pattern===1,'染灯存档');
   check(hypot(P.x-1114,P.z+500)<3,'挂到海台',spot());
   start('nightDye');Trips.press('KeyC');exit();check(Trips.book.paper9?.color===1,'取消染色');
   // A closed-form closest-approach test for each pair of visible aircraft,
   // including launch and return. Rigid motion does not alter these distances.
   for(let a=-1;a<m.layouts.length;a++)for(let b=-1;b<m.layouts.length;b++){
    const A=m.arrangement(a),B=m.arrangement(b),order=m.pair(a,b);
    check(A.length===m.count&&B.length===m.count&&new Set(order).size===m.count,'一对一航迹 '+a+'/'+b);
    let gap=Infinity;
    for(let i=0;i<m.count;i++){
      const p=A[i],u=B[order[i]];
      for(let j=i+1;j<m.count;j++){
       const r=A[j],v=B[order[j]],x=p.x-r.x,y=p.y-r.y,z=p.z-r.z;
       const dx=u.x-v.x-x,dy=u.y-v.y-y,dz=u.z-v.z-z;
       const t=clamp(-(x*dx+y*dy+z*dz)/max(1e-12,dx*dx+dy*dy+dz*dz),0,1);
       gap=min(gap,(x+dx*t)**2+(y+dy*t)**2+(z+dz*t)**2);counter++
      }
    }
    minimum=min(minimum,sqrt(gap));check(gap>.621**2,'航迹净距 '+a+'/'+b,gap)
   }
   start('nightShow');choose(0);check(Trips.active?.kind==='lanternEdit','灯阵编排');
   const original=m.plan();Trips.press('KeyD');Trips.press('KeyQ');Trips.press('KeyC');Trips.press('KeyR');
   Trips.press('Space');tick(.043);
   const next=m.plan();check(next[0].shape!==original[0].shape&&next[1].tone!==original[1].tone&&next[1].motion!==original[1].motion,'三项编辑');
   Trips.press('KeyE');check(Trips.active?.mode===1,'日间彩排');Trips.press('KeyC');Trips.press('KeyF');tick(.27);
   check(photos.length===1&&cam.position.x>1100,'近景拍照');
   tick(m.duration);check(Trips.active?.done&&awards.length===0&&times.length===0,'彩排无领取');
   start('nightShow');choose(2);tick(3.2);
   check(times.length===1&&times[0]===1230,'主动选择 20:30');
   exit();check(awards.length===0,'提前退出不发奖');
   start('nightShow');choose(1);tick(9);const remote=Trips.net();
   check(Trips.active?.mode===2&&remote.kind==='lantern'&&Number.isFinite(remote.a),'公演状态');
   tick(m.duration);tick(2.71);check(awards.length===1&&awards[0]==='lantern','完整演出只领奖一次');
   exit();state.joined=true;state.peer={trip:{...remote,start:elapsed-4},x:1092,z:-500,y:4.136};
   check(Trips.join()&&Trips.active?.kind==='lantern'&&Trips.together()?.id===remote.id,'同伴观演');
   tick(m.duration);check(awards.length===1&&times.length===1,'观众不重复领奖或改时间');
   check([P.x,P.y,P.z,...cam.position.toArray(),...cam.quaternion.toArray()].every(Number.isFinite),'镜头有效')
 }finally{
   exit();partial9.shopfront=saved.shop;Life9.open=saved.open;Trips.clock=saved.clock;Trips.store=saved.store;Trips.snapshot=saved.snapshot;
   Object.defineProperty(IslandClock,'minutes',saved.minute);IslandClock.send=saved.send;
   Life9.award=saved.award;Life9.service=saved.service;
   for(let [k,v] of saved.journal){if(v===undefined)delete Trips.book[k];else Trips.book[k]=v}
   state.peer=saved.peer;state.seat=saved.seat;state.joined=saved.joined;state.started=saved.started;
   state.time=saved.time;sound.enabled=saved.enabled;const p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 return JSON.stringify({cases,failed,closest:+minimum.toFixed(3),pairs:counter,awards,browsed,services})
})()
