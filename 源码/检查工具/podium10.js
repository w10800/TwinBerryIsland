(async()=>{
 // Real assembled neighbourhoods, including the trees, room and player
 // volumes, physical inventory, action priorities and moving lifts.
 if(Citizen.online||Citizen.profile.hotel)throw Error('只用全新的离线验收档');
 const initial={...P},prev={seat:state.seat,nav:state.nav,peer:state.peer,time:state.time,third:state.third};
 const initialEye=cam.position.clone(),initialRot=cam.quaternion.clone(),fov=cam.fov;
 const report={checks:0,sites:0,doors:0,counters:0,items:0,shops:0,seats:0,lifts:0,
    rides:0,frames:0,steps:0,metres:0,gardens:0,skywalks:0,stairs:0,paid:0,failed:[]};
 let site,at,H,info;
 const fmt=x=>+x.toFixed(3);
 const check=(ok,...detail)=>{
   report.checks++;
   if(!ok&&report.failed.length<23)report.failed.push([site?.id,...detail]);return !!ok
 };
 const floor=p=>!solidAtFoot(p.x,p.z,p.y,.267,1.823,false)&&abs(supportAt(p.x,p.z,p.y)-p.y)<.082;
 function set(p){place(p.x,p.z,0,-.085,p.y);cam.position.set(p.x,p.y+1.632,p.z);cam.rotation.set(-.085,0,0,'YXZ');cam.updateMatrixWorld()}
 function begin(x,y,z){set(at(x,y,z))}
 function walk(x,z,y=0){
    const end=at(x,y,z),length=hypot(end.x-P.x,end.z-P.z);
    const near=()=>hypot(P.x-end.x,P.z-end.z);
    P.yaw=Math.atan2(end.x-P.x,P.z-end.z);
    keys.add('KeyW');
    for(let j=0;j<length*60/7.35+90&&near()>=.438;j++){
       seek(1/60);report.steps++;
       if(state.airborne||solidAtFoot(P.x,P.z,P.y,.247,1.79,false)){
         check(false,'穿模或失足',x,z,fmt(P.y-site.y));break
       }
    }
    clearKeys();for(let j=0;j<23;j++)seek(1/60);
    report.metres+=length;
    return check(near()<.22&&abs(P.y-end.y)<.095,'路线中断',x,z,y,[fmt(P.x-site.x),fmt(P.z-site.z),fmt(P.y-site.y)])
 }
 function ride(t,i,j,fromHere=false){
    if(!fromHere)set(t.stops[i]);
    discover();
    if(!check(state.nearest?.label.startsWith(t.id+' 座观景梯'),'梯门',t.id,i,state.nearest?.label))return false;
    interact();
    const btn=$('choice'+t.open.indexOf(j));
    if(!check(btn&&btn.textContent.includes((j+1)+'F'),'楼层菜单',i,j,btn?.textContent))return false;
    btn.click();
    const trip=Trips.active;
    if(!check(trip?.kind==='lift10','电梯发车',t.id,i,j))return false;
    const phases=new Set();let largest=0,prior=P.y;
    for(let frame=0;frame<1520&&Trips.active;frame++){
       state.time+=1/45;Trips.tick(1/45);report.frames++;phases.add(trip.phase);
       if(Trips.active){
         if(frame%17===0){Trips.lens(state.time,1/45);Trips.cast(state.time,1/45)}
         largest=max(largest,abs(P.y-prior));prior=P.y
       }
    }
    report.rides++;const end=t.stops[j];
    const ok=check(trip.finished&&!Trips.active&&phases.has('cruise')&&largest<.39&&floor(P)&&
       hypot(P.x-end.x,P.z-end.z,P.y-end.y)<.12,'乘梯',t.id,i,j,fmt(largest),[...phases]);
    if(Trips.active)Trips.leave(true);
    return ok
 }
 async function purchase(){
    const S=Shopfront10;
    begin(0,0,23);walk(0,12.975);walk(-16.678,12.975);walk(-16.678,9.528);
    discover();const action=state.nearest;
    if(!check(action?.label.includes('行旅礼品'),'步行到柜前',action?.label))return;
    interact();const session=S.session;
    if(!check(session&&session.table.name.includes('行旅礼品')&&!state.modal,'实物选购'))return;
    const v=session.item,price=civicSpec.items[v.key].price,was=Citizen.profile.cash,n=Citizen.profile.inventory[v.key]||0;
    Trips.press('KeyE');
    for(let j=0;j<100&&session.busy;j++)await new Promise(y=>setTimeout(y,5));
    check(Citizen.profile.cash===was-price&&Citizen.profile.inventory[v.key]===n+1,'付款',v.key,was,price,Citizen.profile.cash);
    report.paid+=price;Trips.leave(true);walk(-16.678,12.975);walk(0,12.975);walk(0,23)
 }
 function shopWindows(){
   const S=Shopfront10;
   for(const rack of site.counters){
     const table=S.tables.get(rack.id),d=rack.name.includes('橱窗')?1.218:rack.name.includes('廊下')?1.434:1.844;
     report.counters++;
     const p={x:rack.x+d*sin(rack.a),z:rack.z+d*cos(rack.a),y:rack.y};
     check(floor(p),'柜前站位',rack.name);
     for(let item of S.materialize(table)){
       set(p);report.items++;
       cam.lookAt(item.x,item.y+S.product(item.key).height*item.scale*.529,item.z);
       cam.updateMatrixWorld();
       for(const quality of [0,2]){
          S.render(cam,quality);
          check(S.drawn>0&&S.aimAt(cam)===item,'瞄准',quality,rack.name,item.key);
       }
       check(S.activate(0,0)&&S.session?.item===item,'点商品',rack.name,item.key);
       if(Trips.active)Trips.leave(true)
     }
   }
 }
 function interactions(){
   for(const action of site.actions){
     set(action);discover();
     check(floor(P)&&state.nearest===action,'交互点',action.label,state.nearest?.label);
     if(action.label.includes('观景梯')){report.lifts++;continue}
     action.fn();
     if(/挑选|选购/.test(action.label)){
        const s=Trips.active,k=s?.item?.key;
        if(check(s?.kind==='retail10'&&!state.modal,'专柜',action.label)){
           Trips.press('KeyD');Trips.press('KeyW');
           check(s.item.key!==k&&s.quantity===2,'切换与数量',action.label);
           report.shops++
        }
     }else{
        check(!!Trips.active,'观景',action.label);report.seats++
     }
     if(Trips.active){
       Trips.tick(.019);Trips.lens(state.time,.019);
       check(cam.position.toArray().every(Number.isFinite),'机位',action.label);
       Trips.leave(true)
     }
     if(state.modal)closeSheet()
   }
 }
 try{
   state.peer=null;state.seat=0;state.third=false;clearKeys();
   for(site of CitySquares10.extensions.filter(p=>p.type==='podium')){
     report.sites++;CitySquares10.near(site);at=site.at;info=site.info;H=info.levels;
     const [A,B]=info.towers,high=info.bridge-1,roof=info.podium;
     for(let seat of [0,1]){
        const p=warpSite(site.id,seat);
        check(p&&floor(p),'入口',seat);report.doors++
     }
     check(roof>=3&&roof<=5&&high>roof,'裙房与连廊',roof,high);
     shopWindows();interactions();
     for(const t of info.towers)for(const i of t.open.slice(1)){ride(t,0,i);ride(t,i,0)}
     for(let i=0;i<roof-1;i++){
       begin(-9.67,H[i],-4.96);walk(9.684,-4.96,H[i+1]);walk(-9.67,-4.96,H[i]);report.stairs+=2
     }
     begin(0,0,23);walk(0,7);walk(0,-22);walk(0,7);walk(0,-2.377);walk(A.x,-2.377);
     if(ride(A,0,high,true)){
       walk(A.x,info.bridgeZ,H[high]);walk(0,info.bridgeZ,H[high]);walk(B.x,info.bridgeZ,H[high]);walk(B.x,-2.377,H[high]);
       if(ride(B,high,B.n-1,true))ride(B,B.n-1,high,true);
       walk(B.x,info.bridgeZ,H[high]);walk(A.x,info.bridgeZ,H[high]);walk(A.x,-2.377,H[high]);ride(A,high,0,true);
       report.skywalks+=2
     }
     if(ride(A,0,roof)){
       for(const [x,z] of [[-12.6,-2.377],[-12.6,6.14],[A.x,6.14],[A.x,14.129],[B.x,14.129],[B.x,6.14],[12.6,6.14],[12.6,-2.377],[B.x,-2.377]])walk(x,z,H[roof]);
       ride(B,roof,0,true);report.gardens++
     }
     for(const t of [A,B]){
        const z=t.z+6.598,x=t.x,top=H[t.n-1],sky=H[t.n-4],u=x-t.s*3.669;
        if(ride(t,0,t.n-1)){
          walk(x,z,top);walk(x-t.s*2.723,z,top);discover();
          check(state.nearest?.label.includes('天台望远镜'),'望远镜',t.id);
          walk(x,z,top);walk(x,-2.377,top)
        }
        if(ride(t,t.n-1,t.n-4,true)){
          walk(u,-2.377,sky);walk(u,4.915,sky);walk(x,4.915,sky);discover();
          check(state.nearest?.label.includes('挑选'),'高层商店',t.id,state.nearest?.label);
          walk(u,4.915,sky);walk(u,-2.377,sky);walk(x,-2.377,sky);ride(t,t.n-4,0,true)
        }
     }
     await purchase()
   }
 }finally{
   if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();Object.assign(state,prev);clearKeys();
   place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y);
   cam.position.copy(initialEye);cam.quaternion.copy(initialRot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   Shopfront10.render(cam,2)
 }
 report.metres=fmt(report.metres);
 return report
})()
