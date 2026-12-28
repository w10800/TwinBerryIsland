(async()=>{
 // Run alone in a fresh, offline districts.cjs page. All purchases and
 // reservations go through the production visitor ledger and UI.
 const C=Citizen,R=Resort9,S=CitySquares10,shop=Shopfront10;
 const rows=S.extensions.filter(s=>s.type==='inn'),hotels=C.catalog.hotels;
 const report={checks:0,inns:0,rooms:0,oldRooms:0,entries:0,counters:0,goods:0,actions:0,
    lifts:0,returns:0,stairs:0,steps:0,metres:0,stays:[],charged:0,purchases:0,photos:0,
    locked:0,expired:0,curtains:0,errors:[],fallback:[]};
 if(C.online||state.joined||state.peer||typeof window.check10!=='function'){
   report.errors.push(['需要 districts.cjs 的独立单机访客页']);return report
 }
 if(Trips.active||state.ride||state.modal||state.travel||state.boat){
   report.errors.push(['请先退出当前活动，再在空闲地面运行']);return report
 }
 const init=await C.init();
 if(!init.ok||!C.profile.guest||C.profile.id!==1||C.profile.hotel||C.rooms.length||
    C.profile.cash!==C.catalog.start.cash||C.profile.ledger.length!==1||C.plots.length){
    report.errors.push(['需要空白访客档，innCheck10 应作为独立测试组运行']);return report
 }
 const saved={p:{...P},time:state.time,seat:state.seat,peer:state.peer,joined:state.joined,nav:state.nav,
   started:state.started,audio:sound.enabled,eye:cam.position.clone(),quaternion:cam.quaternion.clone(),
   fov:cam.fov,third:state.third,avatar:state.localAvatar,clock:C.now()-Date.now()/1000,
   cash:C.profile.cash,bank:C.profile.bank,seen:[...state.seen],nearest:state.nearest};
 const flags=new Set(),fmt=n=>Number.isFinite(n)?+n.toFixed(3):null;
 let phase='',site=null;
 const pose=(p=P)=>[p.x,p.y,p.z].map(fmt);
 const label=a=>typeof a?.label==='function'?a.label():a?.label;
 const local=p=>p?pose({x:p.x-site.x,y:p.y-site.y,z:p.z-site.z}):null;
 const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z,a.y-b.y);
 const check=(ok,key,...details)=>{
    report.checks++;
    const tag=phase+' '+key;
    if(!ok&&report.errors.length<55&&!flags.has(tag)){
       flags.add(tag);report.errors.push([tag,...details,pose()])
    }
    return !!ok
 };
 function need(ok,key,...details){
    if(!check(ok,key,...details))throw Error(key)
 }
 function reset(){
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   clearKeys();stopMotion()
 }
 const clockReset=()=>C.sync({clock:{at:Date.now()/1000+saved.clock}});
 async function settle(){
    const done=await C.refresh();
    await Promise.resolve();
    need(done.ok&&!Life9.pending,'账本刷新',done.code)
 }
 function step(dt=.033){
    state.time+=dt;
    if(Trips.active)Trips.tick(dt);
    Trips.cast(state.time,dt)
 }
 function rest(n=18){for(let i=0;i<n;i++)step(.041)}
 function placeAt(p){
    clearKeys();stopMotion();
    place(p.x,p.z,p.yaw??0,p.pitch??-.02,p.y);
    step()
 }
 function eye(look=null){
    const a=new V(P.x,P.y+1.63,P.z);
    cam.position.copy(a);
    if(look)cam.lookAt(look);
    else cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function focus(term,expected=null,look=null){
    eye(look);discover();
    const action=state.nearest;
    need(action&&label(action)?.includes(term)&&(!expected||action===expected),'E '+term,label(action),local(P));
    interact()
 }
 async function hitButton(selector){
    const el=document.querySelector('#content '+selector);
    need(el?.isConnected&&!el.disabled&&typeof el.onclick==='function','菜单按钮 '+selector,state.modal);
    await el.onclick();
    await Promise.resolve()
 }
 function choice(term){
   const el=Array.from(document.querySelectorAll('#content .outingRows button')).find(v=>v.textContent.trim().startsWith(term));
   need(el&&!el.disabled,'选项 '+term,$('content').textContent.slice(0,82));el.click()
 }
 function safe(position=P,r=bodyRadius){
    return !solidAtFoot(position.x,position.z,position.y,r)&&abs(surfaceAt(position.x,position.z,position.y)-position.y)<.19
 }
 // Advance the real walking solver. A blocked sample is reported instead
 // of moving the player over the obstruction to the next waypoint.
 function path(title,list,fromStart=false){
   let points=list.map(q=>site.at(...q));
   if(fromStart)placeAt(points.shift());
   let dist=0;
   for(let p of points){
     const start={...P},length=hypot(p.x-start.x,p.z-start.z);
     if(length<.006)continue;
     P.yaw=Math.atan2(p.x-start.x,start.z-p.z);
     const count=Math.ceil(length/.077),dt=length/count/pace.walk;
     for(let i=1;i<=count;i++){
       const x=start.x+(p.x-start.x)*i/count,z=start.z+(p.z-start.z)*i/count;
       state.time+=dt;
       // Run the same per-door easing at walking speed. Other districts
       // do not need to advance to test a tread in this building.
       site.info.doors(state.time,dt);riseAndFall(dt);
       const prev=P.y;
       if(!traverseGround(x,z)||hypot(P.x-x,P.z-z)>.052){
         const base=supportAt(x,z,P.y),o=solidAtFoot(x,z,base);
         need(false,'通路 '+title,local({x,y:base,z}),local(P),o?.kind||o||null,fmt(o?.top));return
       }
       check(!state.swim&&abs(P.y-prev)<.432&&headroom(P.x,P.z)>=P.y-.019,'楼板或净高 '+title,local(P),fmt(prev));
       report.steps++
     }
     need(abs(P.y-p.y)<.228&&!blocked(P.x,P.z,P.y),'落点 '+title,local(p),local(P));
     dist+=length
   }
   report.metres+=dist;step(.019)
 }
 function openLift(floor,room=null){
    const landing=site.info.landing(floor-1);
    focus('观景电梯');
    choice(room?'房卡':floor+'F');
    const ride=Lift10.state;
    need(ride&&ride.kind==='lift10'&&ride.to===floor,'电梯启动 '+floor,ride?.to);
    return {ride,landing}
 }
 async function ride(floor,room=null,expire=false){
    const {ride:s,landing}=openLift(floor,room),home=site.info.landing(s.from-1);
    let gap=0,n=0,expired=false;
    while(Lift10.active&&n++<1680){
       const y=P.y;
       if(expire&&!expired&&s.phase==='cruise'){
          await expireCard(room);expired=true
       }
       step(.036);gap=max(gap,abs(P.y-y));
       check([P.x,P.y,P.z].every(Number.isFinite),'电梯位置');
    }
    need(s.finished&&!Trips.active&&!Lift10.active&&n>140&&gap<.48,'电梯到站 '+floor,n,fmt(gap),s.phase);
    if(expire){
       check(expired&&s.returning===true&&s.to===s.from,'房卡中途失效应返程',s.from,s.to);
       report.returns++
    }
    const p=expire?home:landing;
    need(abs(P.y-p.y)<.029&&distance(P,p)<1.492&&safe(),'电梯出口 '+floor,pose(p));
    report.lifts++
 }
 function doorway(r){
    return site.at(r.u,r.base,-8.484)
 }
 function isOpen(r){
    return r.slide>1.81&&r.lock.top<r.y+.016
 }
 function checkLock(r){
    const point=site.at(r.u,r.base,-7.207);
    const patio=site.at(r.u,r.base,13.632);
    const inside=r.arrival;
    need(!R.enterHotel(r.id,r.n)&&!R.allowedAt(r.x,r.y,r.z)&&
      !permitted9(patio.x,patio.y,patio.z)&&!safeSite(inside.x,inside.z,inside.y,false,.87),
      '未授权房间 '+r.code);
    check(r.lock.kind==='innKey10'&&r.lock.top>r.y+3.04&&!isOpen(r)&&
      hit(r.lock,point.x,point.z,bodyRadius),'移门锁体 '+r.code,r.lock?.kind);
    placeAt(doorway(r));rest();
    focus('房卡 · '+r.code);
    need(!R.roomHere()&&!Trips.active&&!state.modal,'无卡 E 不能进入 '+r.code);
    P.yaw=bearing(point.x,point.z);keys.add('KeyW');
    for(let j=0;j<49;j++){seek(.017);step(.017)}
    clearKeys();stopMotion();
    check(!R.roomHere()&&!blocked(P.x,P.z,P.y)&&!isOpen(r)&&
      distance(P,point)>.299&&distance(P,point)<1.091,'步行不可穿锁 '+r.code,local(P));
    report.locked++
 }
 function publicActions(){
    for(const a of site.info.actions){
      const p=site.at(a.x,a.y,a.z);
      if(R.roomHere(p.x,p.y,p.z))continue;
      placeAt(p);eye();discover();
      check(safe(p,.311)&&state.nearest===a.a,'公共触点 '+a.title,label(state.nearest),local(p));report.actions++
    }
 }
 async function counters(){
    const q=site.info;
    S.near(site);
    need(site.counters.length===3&&q.counters.length===3,'柜台数量',site.counters.length);
    for(let i=0;i<q.counters.length;i++){
       const c=q.counters[i],row=site.counters[i],table=shop.tables.get(row.id);
       need(table&&table.name.includes(c.title),'绑定柜台',row.id,c.title);
       const list=shop.materialize(table);
       need(list.length===c.goods.length&&list.length>=4,'实物库存 '+c.title);
       const base=site.at(c.x,c.y,c.z+1.87);
       placeAt(base);
       // Look down at every individual display from its own aisle. The
       // actual point selector takes precedence over the text-only counter.
       for(const item of list){
          const cfg=C.catalog.items[item.key],product=shop.product(item.key);
          need(cfg&&product?.height>0,'实物模型',item.key);
          const p=site.at(c.x+c.goods[item.index].x,c.y,c.z+1.867);
          placeAt(p);
          const gaze=new V(item.x,item.y+product.height*item.scale*.529,item.z);
          eye(gaze);shop.render(cam,1);discover();
          check(shop.selection===item&&label(state.nearest)?.includes(cfg.name),'柜面瞄准 '+item.key,label(state.nearest),local(P));
          report.goods++
       }
       // Enter using the assigned counter's E action and cycle all products.
       placeAt(base);focus('挑选');
       const s=shop.session;
       need(s&&s===Trips.active&&s.table.id===row.id,'货品选择 '+c.title,Trips.active?.kind);
       const seen=new Set();
       for(let j=0;j<list.length;j++){seen.add(s.item.key);Trips.press('KeyD')}
       check(seen.size===list.length,'货架轮选 '+c.title,[...seen]);
       if(i===0){
         const key=s.item.key,price=C.catalog.items[key].price,before=C.profile.cash,qty=C.profile.inventory[key]||0;
         Trips.press('KeyE');await settle();
         check(C.profile.cash===before-price&&C.profile.inventory[key]===qty+1&&!s.busy,'实际收银 '+c.title,key,before,C.profile.cash);
         report.purchases+=price
       }
       Trips.leave(true);
       check(!shop.session&&safe()&&distance(base,P)<.055,'离柜 '+c.title);
       report.counters++
    }
 }
 async function publicHall(){
    const q=site.info;
    for(const seat of [0,1]){
       state.seat=seat;
       const peer=seat?warpSite(site.id,0):null;
       if(peer)state.peer={...peer,mode:''};
       const a=warpSite(site.id,seat);
       need(a&&(!peer||distance(a,peer)>1.14),'双人错位到达',seat,pose(peer||P));
       placeAt(a);
       check(safe()&&abs(P.y-site.y)<.054,'进门安全',seat);
       state.peer=null;
       const x=(a.x-site.x)*cos(site.a)-(a.z-site.z)*sin(site.a);
       path('门厅 '+seat,[[x,0,7.986],[x,0,5.189],[0,0,5.123]]);
       focus('入住与退房');
       check(state.modal==='life'&&$('content').textContent.includes(q.name),'前台菜单 '+seat);
       closeSheet();report.entries++
    }
    state.seat=0;
    path('前台至电梯',[[4.437,0,5.139],[4.98,0,-1.421],[5,0,-12.7]]);
    for(const floor of [5,4,3,2,1]){
       await ride(floor);
       if(floor===5){
         const y=q.levels[4]-site.y;
         path('天台',[[0,y,-8.674],[0,y,13.241]]);
         focus('取景');choice('向海湾望去');
         need(Trips.active?.kind==='rest9','屋顶赏景');step();Trips.lens(state.time,.03);Trips.press('KeyE');
         check(!Trips.active&&safe(),'屋顶退回');
         path('天台回梯',[[0,y,-8.674],[5,y,-12.7]])
       }
    }
    path('楼梯入口',[[0,0,5.14],[-4.421,0,5.139],[-6.51,0,1.461],[-6.51,0,-14.988]],true);
    for(let i=0;i<4;i++)for(let offset of [-.414,0,.414]){
       const h=q.levels[i]-site.y,end=q.levels[i+1]-site.y,m=(h+end)*.5;
       const t=[[-6.51,h,-14.988+offset],[-14.379,m,-14.988+offset],[-14.379,m,-12.612+offset],[-6.51,end,-12.612+offset]];
       path('上楼 '+i,t,true);path('下楼 '+i,t.slice().reverse(),true);report.stairs+=2
    }
    publicActions();await counters()
 }
 function verifyRooms(){
    const expected=new Set(Object.keys(hotels));
    const all=new Set();
    for(const r of R.hotelRooms){
       const key=r.id+'/'+r.room;
       check(!all.has(key),'重复房号 '+key);all.add(key)
    }
    for(const id of expected){
       const h=hotels[id],rooms=R.hotelRooms.filter(r=>r.id===id);
       need(rooms.length===h.rooms.length,'保留原有客房 '+id,rooms.length,h.rooms.length);
       for(const room of h.rooms){
          const r=rooms.find(q=>q.n===+room);
          need(r&&r.id===id,'房卡索引 '+id+'/'+room);
          const p=R.bed(id,+room);
          if(!['brisa','ibis'].includes(id)){
            check(p&&R.roomHere(p.x,p.y,p.z)===r&&!R.allowedAt(p.x,p.y,p.z),'老酒店门禁 '+id+'/'+room,p?pose(p):null);
            report.oldRooms++
          }
       }
    }
 }
 async function expireCard(r){
    const card=C.profile.hotel;
    need(card&&card.id===r.id&&card.room===r.room,'到期前房卡');
    // Use the account clock already used by the game. Do not modify the
    // browser clock or put the tester through a real thirty-minute wait.
    try{
      C.sync({clock:{at:card.until+.63}});
      check(C.now()>card.until&&!R.allowedAt(r.x,r.y,r.z)&&!permitted9(r.arrival.x,r.arrival.y,r.arrival.z),
        '到点立即撤权限');
      await settle();
      need(!C.profile.hotel&&!C.rooms.some(p=>p.id===r.id&&p.room===r.room),'账本释放过期房间');
      report.expired++
    }finally{clockReset()}
 }
 function drape(r,opening){
    focus('客房休息');
    const before=r.draw;
    choice(opening?'拉开卧室窗帘':'合上卧室窗帘');
    step(.066);
    check(opening?r.draw>before&&r.draw<1:r.draw<before&&r.draw>0,'窗帘过渡',opening,r.draw);
    rest(38);
    check(r.closed!==opening&&abs(r.draw-Number(opening))<.003,'窗帘终点',opening,r.draw);
    const cloth=site.group.children.find(o=>o.isInstancedMesh&&o.name.includes('夹绢窗帘'));
    if(check(cloth&&cloth.count===4,'窗帘实例')){
       const mat=new T.Matrix4();cloth.getMatrixAt(r.n-1,mat);
       check(abs(mat.elements[0]-(1-.731*r.draw))<.002,'渲染与状态一致',mat.elements[0]);
       const k=r.n%4;
       cloth.getMatrixAt(k,mat);check(abs(mat.elements[0]-1)<.002,'邻室窗帘独立',k)
    }
    report.curtains++
 }
 async function checkIn(r){
    const {id,room,code}=r,q=site.info,h=hotels[id],price=h.price;
    const other=q.rooms.find(v=>v.n!==r.n&&v.floor===r.floor);
    const far=rows.find(s=>s.id!==id).info.rooms[r.n-1];
    phase=id+' / '+code;
    state.seat=(r.n-1)%2;
    checkLock(r);
    need(R.visit(id)&&safe(),'前台');
    focus('入住与退房');
    const before=C.profile.cash,now=C.now();
    const preview=document.querySelector('#content [data-peekroom="'+room+'"]');
    if(preview){
       await hitButton('[data-peekroom="'+room+'"]');
       check($('content').textContent.includes(r.type)&&
         document.querySelector('#content .viewRoom10')?.getAttribute('src')===IslandPhotos10[id+'-'+room],
         '房型与实景');
       report.photos++
    }else{
       check(!IslandPhotos10[id+'-'+room]&&$('content').textContent.includes(r.type),'无照片时保留正确房型');
       report.fallback.push([id,code])
    }
    await hitButton('[data-room="'+room+'"]');await settle();rest(4);
    const card=C.profile.hotel;
    need(card?.id===id&&card.room===room&&card.until>now+h.seconds-2&&card.until<=C.now()+h.seconds+.02,'生效期限',card);
    need(R.roomHere()===r&&safe()&&distance(P,r.arrival)<.522,'支付直达对应客房',local(P),pose(r.arrival));
    check(C.profile.cash===before-price&&C.profile.ledger[0].delta===-price&&C.profile.ledger[0].label.includes(code)&&
      C.rooms.filter(t=>t.id===id&&t.room===room).length===1,'入账与唯一库存',price,before,C.profile.cash);
    report.charged+=price;
    const duplicate=await C.act('checkin',{id,room:other.room});
    check(!duplicate.ok&&duplicate.code==='ROOM'&&C.profile.cash===before-price,'重复入住不可扣款',duplicate.code);
    const start={...P};
    for(let v of [other,far]){
       check(!R.enterHotel(v.id,v.n)&&!R.allowedAt(v.x,v.y,v.z)&&!permitted9(v.bed.x,v.bed.y,v.bed.z)&&
         distance(P,start)<.001,'不可借卡跨房 '+v.id+'/'+v.code)
    }
    check(R.bed(id,r.n)===r.bed&&safe(r.bed,.347),'床侧站位');
    // The second seat must find a different place when its primary
    // arrival is occupied. This does not grant a second account a key.
    state.peer={...r.arrival,mode:''};
    try{
       need(R.enterHotel(id,r.n)&&R.roomHere()===r&&distance(P,r.arrival)>1.176&&safe(),'双人房内错位',local(P))
    }finally{state.peer=null}
    need(R.enterHotel(id,r.n),'本人回房');rest();
    drape(r,true);drape(r,false);
    focus('客房休息');choice('上床休息');await settle();
    check(C.profile.energy===100&&C.profile.hotel?.id===id&&C.profile.cash===before-price,'休息恢复且无二次扣款');
    focus('客房休息');choice('房卡与退房');
    check(!!$('checkout9')&&document.querySelector('#content [data-room="'+other.room+'"]')?.disabled===true,
      '有卡时禁订其它房');
    await hitButton('#returnGuest9');
    need(R.roomHere()===r,'房卡返回');
    // Downstairs public circulation and private corridor use a single
    // sequence of physical landings, with no warp through a closed leaf.
    focus('客房休息');choice('回前台');
    path('乘梯前',[[4.437,0,5.139],[4.98,0,-1.421],[5,0,-12.7]]);
    await ride(r.floor,r);
    const x=r.u,y=r.base;
    path('房门前',[[5,y,-9.46],[x,y,-9.46],[x,y,-8.484]]);
    rest(13);
    check(isOpen(r)&&!isOpen(other),'只开本人移门',r.slide,other.slide);
    path('步行穿门与阳台',[[x,y,-5.276],[x,y,2.571],[x-2.017,y,2.698],[x,y,4.971],[x,y,13.64],[x+1.519,y,13.211]]);
    check(R.roomHere()===r,'阳台仍在房中');
    focus('阳台 · 观景');step();Trips.lens(state.time,.02);Trips.press('KeyE');
    need(!Trips.active&&R.roomHere()===r&&safe(),'起身留在阳台');
    path('浴室与洗漱台',[[x,y,13.639],[x,y,4.88],[x,y,.474],[x+3.17,y,.474],[x+3.17,y,-3.426],[x+3.791,y,-3.617]]);
    path('沿原路走出',[[x+3.17,y,-3.426],[x+3.17,y,.474],[x,y,.474],[x,y,-5.276],[x,y,-9.598],[x,y,-10.667]]);
    rest(25);
    need(!R.roomHere()&&!isOpen(r)&&r.slide<.001,'离开后门体闭合',r.slide);
    path('持卡再进',[[x,y,-8.484]]);rest();
    focus('房卡 · '+code);
    need(R.roomHere()===r&&safe(),'门口用卡入内');
    for(const a of q.actions){
       const p=site.at(a.x,a.y,a.z);
       if(R.roomHere(p.x,p.y,p.z)!==r)continue;
       placeAt(p);eye();discover();
       check(safe(p,.318)&&state.nearest===a.a,'房内触点 '+a.title,label(state.nearest),local(p));report.actions++
    }
    need(R.enterHotel(id,r.n),'办理离店前回房');rest();
    let action;
    if(r.n===1){
       action='checkout';
       focus('客房休息');choice('房卡与退房');await hitButton('#checkout9');
       check(C.profile.hotel?.room===room,'只打开确认不退房');
       await hitButton('#confirmLeave9');await settle()
    }else if(r.n===2){
       action='threshold';
       placeAt(doorway(r));rest();
       path('停在门槛',[[x,y,-7.322]]);
       check(!R.roomHere()&&hit(r.lock,P.x,P.z,bodyRadius)&&isOpen(r),'门尚在脚下');
       const tx=await C.act('checkout');need(tx.ok,'门槛退房',tx.code)
    }else if(r.n===3){
       action='expiredLift';
       need(R.visit(id),'回前台');
       path('到期前乘梯',[[4.437,0,5.139],[4.98,0,-1.421],[5,0,-12.7]]);
       await ride(r.floor,r,true)
    }else{
       action='expiredInRoom';
       drape(r,true);
       focus('客房休息');choice('临窗小坐');step(.033);
       need(Trips.active?.kind==='rest9'&&R.roomHere()===r,'在房间内休息');
       await expireCard(r)
    }
    rest(48);
    check(!C.profile.hotel&&!C.rooms.some(t=>t.id===id&&t.room===room),'房卡撤回');
    check(!R.roomHere()&&!Trips.active&&!isOpen(r)&&r.closed&&r.draw<.002&&r.slide<.002&&abs(P.y-site.y)<.08&&safe(),
      '退房或到期安全回大厅',action,local(P),r.draw,r.slide);
    check(!permitted9(r.arrival.x,r.arrival.y,r.arrival.z)&&!R.enterHotel(id,r.n)&&C.profile.cash===before-price,
      '退房不退款与旧卡失效',action,C.profile.cash);
    report.stays.push({id,code,action,price,balance:C.profile.cash});report.rooms++;
    reset()
 }
 try{
    state.started=true;state.third=false;sound.enabled=false;state.peer=null;state.joined=false;
    need(rows.length===2&&['brisa','ibis'].every(id=>rows.some(s=>s.id===id)),'两个客栈地块',rows.map(s=>s.id));
    verifyRooms();
    for(const s of rows){
      site=s;phase=site.id+' 公区';
      const q=s.info,h=hotels[s.id];
      need(q.id===s.id&&q.levels.length===5&&q.rooms.length===4&&q.name===h.name,'客栈名与层数');
      need(q.rooms.every(r=>r.code===h.numbers[r.n-1]&&r.room===h.rooms[r.n-1]&&r.id===s.id),'四间实体房号');
      placeAt(s.entry);eye();S.update(cam,2);
      need(site.root.visible&&site.main.visible&&site.close.visible,'近景室内加载');
      await publicHall();
      for(let r of q.rooms)await checkIn(r);
      report.inns++
    }
    phase='总账';
    check(C.profile.cash===saved.cash-report.charged-report.purchases&&C.profile.bank===saved.bank,
      '只收实际费用',C.profile.cash,saved.cash,report.charged,report.purchases);
    check(report.rooms===8&&report.expired===4&&report.returns===2&&report.counters===6&&report.stairs===48&&report.lifts===20,
       '覆盖不足',report.rooms,report.expired,report.returns,report.counters,report.stairs,report.lifts)
 }catch(e){
    if(!report.errors.length||!flags.has(phase+' '+e.message))report.errors.push([phase,String(e.stack||e.message).slice(0,618),pose()])
 }finally{
    clockReset();state.peer=null;reset();
    if(C.profile.guest&&C.profile.hotel)await C.act('checkout');
    rest(47);reset();
    Object.assign(state,{time:saved.time,seat:saved.seat,peer:saved.peer,joined:saved.joined,started:saved.started,
      third:saved.third,nav:saved.nav,localAvatar:saved.avatar});
    state.seen.clear();for(const id of saved.seen)state.seen.add(id);
    sound.enabled=saved.audio;
    const p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y);state.nearest=saved.nearest;state.nav=saved.nav;
    cam.position.copy(saved.eye);cam.quaternion.copy(saved.quaternion);cam.fov=saved.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    S.update(cam,1)
 }
 report.metres=fmt(report.metres);return report
})()
