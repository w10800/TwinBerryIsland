(()=>{
 // GalleriaPlan10 replaces the 14 department stores and 14 markets. Each
 // retained destination now has one powered gate and open street arcades.
 // Keep the former two-door audit intact for a city with real Kite sites.
 if(typeof Galleria10==='undefined'){
    if(typeof CitySquares10!=='undefined'&&CitySquares10.all.some(s=>s.type==='kite'))return legacy();
    return {failed:[['未找到在用的百货入口']]}
 }
 const D=Doors10,malls=Galleria10.malls,registered=D.all.filter(r=>r.kind==='galleria');
 const result={doors:0,passes:0,checks:0,steps:0,home:0,front:0,close:0,arrivals:0,pairs:0,bookmarks:{kite:0,terrace:0},
    sensor:0,closedPanes:0,groundStops:0,peerHolds:0,walks:0,scooters:0,minimumOpen:1,maxJump:0,failed:[],counts:{}};
 const test=(ok,tag,...why)=>{
    result.checks++;
    if(!ok){
       result.counts[tag]=(result.counts[tag]||0)+1;
       if(result.failed.length<24)result.failed.push([tag,...why])
    }
    return !!ok
 };
 const f=n=>Number.isFinite(n)?+n.toFixed(4):String(n),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const save={...P},before={time:state.time,seat:state.seat,peer:state.peer,travel:state.travel,boat:state.boat,
    started:state.started,third:state.third,warp:state.warp,nearest:state.nearest};
 const states=D.all.map(r=>[r,r.open,r.slide,r.last,r.until]);
 const eye=new T.PerspectiveCamera(62,1.7,.085,5000),seen=new Set(),names=new Set();
 const update=(dt=1/60)=>{
    eye.position.set(P.x,P.y+1.622,P.z);
    state.time+=dt;D.refresh(eye,2)
 };
 const moveTo=(p,yaw=0)=>place(p.x,p.z,yaw,p.pitch??0,p.y);
 const wait=n=>{for(let j=0;j<n;j++)update()};
 function checkClosed(r){
    const id=r.id;
    if(!test(r.open<.005,'无人时未闭合',id,f(r.open)))return;
    result.close++;
    for(const side of [-1,1])for(let j=0;j<r.n;j++){
       const p=D.coord(r,D.motion(r,side,j),D.depth(r,j));
       if(test(D.touches(r,p,.266,1.822)&&D.sweep(p.x,p.y,p.z,.266,1.822),'关闭玻璃缺少实体',id,side,j))result.closedPanes++
    }
    const target=D.coord(r,.324,r.track),prior={...P};
    // Test the live movement hook too, with the player beyond the sensor
    // field. Merely querying an isolated pane does not prove registration.
    const hit=D.sweep(target.x,r.y,target.z,.266,1.822);
    const entered=traverseGround(target.x,target.z);
    if(test(hit&&!entered&&dist(prior,P)<.0001,'关闭时允许进入门扇',id,hit,entered))result.groundStops++;
    test(!D.sweep(target.x,r.y+r.h+.12,target.z,.266,1.822),'门机上空存在玻璃',id)
 }
 function cross(r,u,start,end,mode){
    const speed=mode?pace.scooter:pace.walk,span=abs(end-start),n=Math.ceil(span/.088),dt=span/n/speed;
    const a=D.coord(r,u,r.track+start),b=D.coord(r,u,r.track+end),id=r.id;
    a.y=supportAt(a.x,a.z,r.y);moveTo(a,Math.atan2(b.x-a.x,a.z-b.z));state.travel=mode;
    update(.94);for(let j=0;j<7;j++)update(1/30);
    if(test(r.open>.232,'行进前应从来向感应开门',id,u,f(start),f(r.open)))result.sensor++;
    let traversed=0,jump=0;
    for(let j=1;j<=n;j++){
       const v=start+(end-start)*j/n,p=D.coord(r,u,r.track+v),before=r.open;
       update(dt);
       const ok=traverseGround(p.x,p.z);riseAndFall(dt);
       jump=max(jump,abs(r.open-before));
       if(!ok||!grounded||abs(P.y-r.y)>.192||dist(P,p)>.004){
          const body=solidAtFoot(p.x,p.z,supportAt(p.x,p.z,r.y),mode?.378:.266,mode?1.99:1.822);
          test(false,'双向通行受阻',id,mode||'walk',f(start),u,f(v),f(p.x),f(p.z),f(P.y),body?.kind||body);
          return
       }
       if(abs(v)<.81){
          test(!D.touches(r,P,mode?.378:.31,mode?1.99:1.822)&&r.open>.96,'门扇与人',id,u,f(v),f(r.open));
          result.minimumOpen=min(result.minimumOpen,r.open);traversed++
       }
       result.steps++
    }
    result.maxJump=max(result.maxJump,jump);
    test(jump<.096,'行走中突然跳动',id,u,f(jump));
    if(test(traversed>8&&dist(P,b)<.004,'没有走完全程',id,u,f(start),f(end),traversed)){
       result.passes++;
       if(mode)result.scooters++;else result.walks++
    }
 }
 function checkMall(m){
    const q=m.q,id='arcadeEntry_'+q.key,r=D.byId.get(id),old=m.prior;
    if(!test(r?.kind==='galleria'&&!seen.has(r)&&registered.includes(r),'主入口登记',id))return;
    seen.add(r);result.doors++;
    const site=m.forecourt.sites.find(s=>s.c===m.gate),paths=site?.paths.filter(p=>p.gate);
    if(!test(paths?.length===1&&paths[0].e.d<0&&paths[0].e.h,'前庭步道',id))return;
    const front=paths[0],u=D.local(r,front.street),from=u[1]-r.track,to=D.local(r,m.entry)[1]-r.track;
    if(test(abs(u[0])<.01&&from>4&&to< -1.4&&abs(r.x-m.gate.x)<.001&&abs(r.z-m.gate.t-.34)<.001&&
       abs(r.y-m.G)<.001&&r.n===2&&r.c<-.999&&r.name===m.title,'大门与导览不对齐',id,f(u[0]),f(from),f(to)))result.front++;
    const key='city'+q.key+'_'+old.type;
    if(test((old.type==='kite'||old.type==='terrace')&&key===m.id&&!names.has(key)&&
       Trips.placeList[key]?.id===key&&typeof Trips.shortcuts[key]==='function'&&bySpot(key)?.name===m.name,'原书签未接入新广场',id,key)){
       result.bookmarks[old.type]++;names.add(key)
    }
    // This was the original step/kite north approach, 23 m from the old
    // centre. The avenue now occupies it. The bookmark, not the retired
    // street coordinate, must land at the new East Hall directory.
    if(q.key==='step'){
       const p={x:2066,y:1.758,z:-934};
       moveTo(p,PI);update(1.25);wait(27);
       test(key==='citystep_kite'&&abs(old.x-p.x)<.001&&abs(old.z-23-p.z)<.001&&abs(q.G+.024-p.y)<.001&&
         abs(p.z-q.z)<Boulevard10.section.curb&&dist(p,r)>8.5&&r.open<.005,'晴川原站位错误触发',key,r.x,r.z,r.open);
       result.origin={id:key,was:[p.x,p.y,p.z],title:m.title,entry:[m.entry.x,m.entry.y,m.entry.z].map(f),distance:f(dist(p,r))}
    }
    const seats=[];
    for(const i of [0,1]){
       state.seat=i;state.peer=i?seats[0]:null;
       const p=warpSite(key,i);state.peer=null;
       if(!test(p&&dist(p,m.entry)<1.84&&abs(p.y-r.y)<.112&&!blocked(p.x,p.z,p.y)&&
          abs(shortAngle(p.yaw-PI))<.002,'地图入口落位',id,i,p))continue;
       seats.push(p);moveTo(p,p.yaw);update(1.25);wait(27);
       const action=Galleria10.forPlayer(q);
       if(test(r.open>.71&&!D.touches(r,P,.314)&&action?.label===m.title+' · 查楼层和店铺',
              '落点开门与入口导览',id,i,f(r.open),action?.label)){
          result.arrivals++;
          if(!i&&q.key==='step')result.home++
       }
    }
    if(test(seats.length===2&&dist(...seats)>1.18,'双席落点重叠',id))result.pairs++;
    const clear=D.coord(r,9.2,r.track+from);
    clear.y=supportAt(clear.x,clear.z,r.y);
    const depart=()=>{state.peer=null;moveTo(clear);for(let j=0;j<65;j++)update(1/30)};
    depart();checkClosed(r);
    // Start both outside and inside with a fully closed door. Middle
    // lane retains the old 6.59 m sensor distance in both directions.
    for(const u of [0,-2.211,2.211])for(const sign of [1,-1]){
       const a=u?from:6.59,b=u?to:-6.59;
       cross(r,u,sign>0?a:b,sign>0?b:a,'');depart();
       test(r.open<.005,'行人离开后未复位',id,u,sign,f(r.open))
    }
    for(const sign of [1,-1]){
       cross(r,0,sign>0?from:to,sign>0?to:from,'scooter');depart();
       test(r.open<.005,'骑行离开后未复位',id,sign,f(r.open))
    }
    // The off-axis local player cannot hold the door for the peer.
    state.peer=D.coord(r,-1.11,r.track);update();
    for(let j=0;j<12;j++)update(.098);
    const held=r.open>.999&&!D.touches(r,state.peer,.314);
    state.peer=null;update(.106);
    if(test(held&&r.open>.99,'同伴防夹及延时',id,f(r.open)))result.peerHolds++;
    depart();test(r.open<.005,'同伴离开后未复位',id,f(r.open))
 }
 try{
    clearKeys();stopMotion();state.started=true;state.peer=null;state.third=false;
    for(const m of malls)checkMall(m);
    test(malls.length===28&&registered.length===28&&seen.size===28&&registered.every(r=>seen.has(r))&&
       !D.all.some(r=>r.kind==='kite')&&result.front===28,'购物中心联检缺口',malls.length,registered.length,seen.size);
    test(result.bookmarks.kite===14&&result.bookmarks.terrace===14&&result.home===1&&result.pairs===28&&
       result.arrivals===56,'书签与落点覆盖');
    test(result.walks===168&&result.scooters===56&&result.passes===224&&result.sensor===224,'进出通道覆盖');
    test(result.closedPanes===112&&result.close===28&&result.groundStops===28&&result.peerHolds===28,'实体门及防夹覆盖')
 }finally{
    clearKeys();place(save.x,save.z,save.yaw,save.pitch,save.y);
    Object.assign(P,save);Object.assign(state,before);
    for(const [r,open,slide,last,until] of states)Object.assign(r,{open,slide,last,until});
    D.refresh(cam,2)
 }
 return result;
 function legacy(){
 const result={failed:[],doors:0,passes:0,checks:0,steps:0,home:0,front:0,close:0};
 function test(ok,...msg){result.checks++;if(!ok&&result.failed.length<24)result.failed.push(msg)}
 const D=Doors10,old={...P},time=state.time,peer=state.peer,eye=cam.position.clone();
 const f=x=>+x.toFixed(4);
 const refresh=(dt=1/30)=>{
    cam.position.set(P.x,P.y+1.622,P.z);state.time+=dt;D.refresh(cam,2)
 };
 try{
   state.peer=null;clearKeys();stopMotion();
   for(const r of D.all.filter(t=>t.kind==='kite')){
     result.doors++;if(r.id.endsWith('_front'))result.front++;
     const anchor=D.coord(r,0,r.track+6.59);
     place(anchor.x,anchor.z,r.a+PI,0,r.y);
     refresh(.94);
     for(let n=0;n<7;n++)refresh();
     test(r.open>.232,'到门外先打开',r.id,f(r.open));
     const north=hypot(r.x-2066,r.z+934)<8.5;
     if(north){
        result.home++;
        place(2066,-934,PI,0,1.758);refresh(1.25);
        for(let i=0;i<27;i++)refresh(1/60);
        test(r.open>.71,'浮光百货实测落点',r.id,r.x,r.z,r.open)
     }
     let maxSpeed=0;
     for(const dir of [1,-1]){
        const reach=dir===1?6.59:1.42,target=dir===1?1.42:6.59;
        const steps=dir===1?69:62;
        let crossed=true;
        for(let j=1;j<=steps;j++){
           const v=dir*(reach-(reach+target)*j/steps);
           const p=D.coord(r,0,r.track+v);
           const prev=r.open;
           refresh(1/60);
           maxSpeed=Math.max(maxSpeed,Math.abs(r.open-prev));
           if(abs(v)<.81)test(!D.touches(r,p,.31,1.817)&&r.open>.96,'门扇与人',r.id,f(v),r.open);
           if(!traverseGround(p.x,p.z)||abs(P.y-r.y)>.34){
             const o=solidAtFoot(p.x,p.z,P.y);
             test(false,'进出入口',r.id,f(v),f(p.x),f(p.z),f(P.y),o?.kind||o);
             crossed=false;break
           }
           result.steps++
        }
        if(!crossed)break;
        result.passes++
     }
     test(maxSpeed<.096,'行走中突然跳动',r.id,f(maxSpeed));
     const p=D.coord(r,0,r.track+10);
     place(p.x,p.z,0,0,r.y);
     for(let n=0;n<65;n++)refresh();
     if(r.open<.005)result.close++;
     else test(false,'无人时未闭合',r.id,r.open);
     const closed=D.coord(r,.324,r.track);
     test(D.sweep(closed.x,r.y,closed.z,.266,1.822),'关闭时应有实体玻璃',r.id);
   }
   test(result.doors===28&&result.passes===56&&result.front===14&&result.home===1,'前后门覆盖');
 }finally{
   state.peer=peer;state.time=time;
   place(old.x,old.z,old.yaw,old.pitch,old.y);cam.position.copy(eye);D.refresh(cam)
 }
 return result
 }
})()
