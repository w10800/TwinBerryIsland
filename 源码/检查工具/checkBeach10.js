(async()=>{
 // Game-scope check, idle offline QA scene only. Services are observed at
 // their normal API boundary. This expression never charges or saves.
 if(state.joined||state.ride||state.modal||state.airborne||state.travel||state.boat||Trips.active)
   throw Error('请先回到空闲的离线临时场景');
 const bay=MoonBay10,S=Shopfront10,G=bay.shoreOps;
 const old={...P},oldState={seat:state.seat,peer:state.peer,time:state.time,nav:state.nav,warp:state.warp,started:state.started,third:state.third,nearest:state.nearest};
 const snd=sound.enabled,eye=cam.position.clone(),rot=cam.quaternion.clone(),F=cam.fov,open=Life9.open,pay=Life9.pay;
 const result={failed:[],checks:0,actions:[],services:[],profiles:[],legs:0,distance:0,steps:0,itemPicks:0,prices:0,focus:0,views:0,spawns:0};
 const check=(q,...tag)=>{result.checks++;if(!q)throw Error(JSON.stringify(tag))};
 const test=async(name,fn)=>{try{await fn()}catch(e){result.failed.push([name,e.message])}finally{clearKeys();if(Trips.active)Trips.leave(true)}};
 const start=(x,y,z)=>{place(x,z,0,0,y);check(abs(supportAt(x,z,y)-y)<.089&&!solidAtFoot(x,z,y,.267,1.82,false),'出发',x,y,z)};
 function walk(x,z,h){
   const a={...P},d=hypot(x-P.x,z-P.z),n=Math.ceil(d/.071);
   P.yaw=Math.atan2(x-P.x,P.z-z);
   for(let i=1;i<=n;i++){
     const u=a.x+(x-a.x)*i/n,v=a.z+(z-a.z)*i/n;
     const ok=traverseGround(u,v);
     if(!ok)throw Error('阻挡 '+[u,v,solidAtFoot(u,v,P.y,.27,1.826)?.kind]);
     riseAndFall(.012);
     check(grounded&&abs(P.y-h)<.166&&!solidAtFoot(P.x,P.z,P.y,.257,1.81,false),'悬空',u,v,h,P.y);
     result.steps++
   }
   result.legs++;result.distance+=d
 }
 const clearCamera=()=>{check([...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov].every(Number.isFinite)&&!solidAtFoot(cam.position.x,cam.position.z,cam.position.y-.057,.05,.114,false),'镜头',cam.position.toArray());result.views++};
 const dt=t=>{state.time+=t;for(const fn of ticks)fn(state.time,t)};
 try{
   state.started=true;state.peer=null;state.nav='';state.third=false;state.seat=0;sound.enabled=false;
   Life9.pay=async id=>{result.services.push(id);return true};
   Life9.open=id=>{result.services.push(id);return true};
   // Walk from a nearby established circulation point, then return.
   const legs=[
    [[-22,44],[-25.1,44]],
    [[-22,44],[-20.015,43.98]],
    [[-30.45,62],[-30.66,61.308]],
    [[-28.913,62.246],[-31.048,62.246],[-31.048,61.894]],
    [[-31.344,63.491],[-31.344,61.299]],
    [[40.71,68.445],[40.514,70.754],[38.848,71.002]],
    [[38.362,75.155],[38.568,77.116],[39.746,77.43],[40.677,78.603],[40.712,81.96]],
    [[39.553,79.669],[40.327,80.646],[40.263,82.548]],
    [[31.817,78.581],[31.847,80.566]],
    ...bay.settings.slice(2).map(o=>{
      const d=o.x<0?-1:1;
      return [[0,1.721],[d*1.899,1.71]].map(([u,v])=>[o.x+u*cos(o.a)+v*sin(o.a),o.z-u*sin(o.a)+v*cos(o.a)])
    })
   ];
   for(let [i,p] of G.points.entries()){
     const path=legs[i].concat([[p.x,p.z]]);
     await test('walk '+p.label,()=>{
       start(path[0][0],p.y,path[0][1]);
       for(let [x,z] of path.slice(1))walk(x,z,p.y);
       for(let [x,z] of path.slice(0,-1).reverse())walk(x,z,p.y)
     });
     await test('use '+p.label,async()=>{
       start(p.x,p.y,p.z);discover();check(state.nearest===p.handle,'交互优先级',state.nearest?.label);
       const prev=result.services.length;
       await state.nearest.fn();result.actions.push(p.label);
       if(p.kind==='race'){
         check(Trips.active?.kind==='bayCard10','计时台');
         for(let k=0;k<5;k++){Trips.tick(.04);Trips.lens(state.time,.04);clearCamera();Trips.press('KeyD')}
         check(Trips.active.gate===0,'五道门');Trips.press('KeyE')
       }else if(p.kind==='bench'){
         check(Trips.active?.kind==='moonBench10','双人长椅');
         for(let k=0;k<2;k++){Trips.tick(.04);Trips.lens(state.time,.04);clearCamera();Trips.press('KeyC')}
         Trips.press('KeyE')
       }else if(p.kind==='shop'){
         check(Trips.active?.kind==='retail10','实物柜');Trips.press('KeyD');Trips.press('KeyW');
         check(Trips.active.quantity===2,'数量');Trips.leave(true)
       }else{
         check(result.services.length===prev+1&&result.services.at(-1)===p.kind,'服务',p.kind);
         if(p.kind!=='luggage'){
           const op=G.jets.find(j=>j.flow.visible);
           check(op,'出水');const attr=op.flow.geometry.attributes.position;
           const y=attr.getY(1);dt(.032);check(attr.getY(1)!==y&&attr.array.every(Number.isFinite),'水滴');
           for(let n=0;n<94;n++)dt(.064);
           check(!op.flow.visible,'停水');
         }
       }
       check(!Trips.active&&!blocked(P.x,P.z,P.y),'离开')
     })
   }
   for(const p of G.staff){
     await test('staff '+p.name,()=>{
       check(abs(supportAt(p.x,p.z,p.y)-p.y)<.092&&!solidAtFoot(p.x,p.z,p.y,.303,1.835,false),'站位',p.name);
       result.profiles.push(p.name)
     })
   }
   for(const row of G.counters){
    await test('retail '+row.id,()=>{
     const table=S.tables.get(row.id);
     start(...row.customer);
     for(const item of S.materialize(table)){
      const height=S.product(item.key).height*item.scale;
      const x=item.x,z=item.z,y=item.y+.529*height;
      for(let quality of [0,1,2]){
        for(const card of [false,true]){
           cam.position.set(P.x,P.y+1.613,P.z);cam.fov=63;
           cam.lookAt(...(card?[item.cardX,item.cardY,item.cardZ]:[x,y,z]));
           cam.updateProjectionMatrix();cam.updateMatrixWorld();S.render(cam,quality);
           check(S.aimAt(cam)===item&&S.activate(0,0)&&S.session.item===item,'瞄准',quality,card,item.key);
           if(card)result.prices++;else result.itemPicks++;
           Trips.tick(.037);Trips.lens(state.time,.037);clearCamera();
           check($('sessionData').textContent.includes(civicSpec.items[item.key].price+' 岛币'),'价签',item.key);
           Trips.leave(true);result.focus++
        }
      }
     }
    })
   }
   for(let seat of [0,1])for(let [id,tag] of [['park','浮桥赛'],['reef','椰青'],['tower','入海'],['baySky','观景镜'],['bayRun','环湾']]){
     await test(id+'_'+seat,()=>{
       state.seat=seat;
       check(warpTo(id,{silent:true}),'落点');
       cam.position.set(P.x,P.y+1.634,P.z);cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');
       cam.updateMatrixWorld();S.render(cam,1);discover();
       const label=state.nearest?.label;
       check((typeof label==='function'?label():label)?.includes(tag),'优先级',label);
       result.spawns++
     })
   }
 }finally{
   if(Trips.active)Trips.leave(true);
   Life9.pay=pay;Life9.open=open;
   clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,oldState);sound.enabled=snd;
   cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=F;cam.updateProjectionMatrix();cam.updateMatrixWorld();S.render(cam,2)
 }
 result.distance=+result.distance.toFixed(3);return result
})()
