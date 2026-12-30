(()=>{
 // Single-player QA in a paused scene. No transaction, save or snapshot.
 if(state.peer||Trips.active||state.ride||state.modal||state.airborne||state.travel)throw Error('请在单人步行时验收双帆');
 const gate=ShoreVenues10.byId.get('sqA1'),R=RiverOffices104,T=gate.info.towers;
 const old={...P},nav=state.nav,buttons=[...keys],menu=Trips.pick,flag=sound.enabled,third=state.third,eye=cam.position.clone(),q=cam.quaternion.clone(),fov=cam.fov;
 const out={lobbies:0,menus:0,rides:0,frames:0,walk:0,rooms:0,desks:0,seats:0,play:0,solved:0,wrong:0,labels:[],fail:[]};
 const fail=(id,text,data)=>{if(out.fail.length<40)out.fail.push([id,text,data])};
 const view=()=>{cam.position.set(P.x,P.y+1.625,P.z);cam.updateMatrixWorld();for(const f of detailCallbacks)f(cam,1,false)};
 function move(r,path){
   for(let [u,v] of path){
     const t=r.world(u,0,v),x=P.x,z=P.z,d=Math.hypot(x-t.x,z-t.z),n=Math.ceil(d/.167);
     if(n)P.yaw=Math.atan2(t.x-x,z-t.z);
     for(let j=1;j<=n;j++){
       const a=x+(t.x-x)*j/n,b=z+(t.z-z)*j/n;
       if(!traverseGround(a,b)||Math.abs(P.y-t.y)>.016||solidAtFoot(P.x,P.z,P.y,.266,1.822,false)){
          fail(r.id,'步行受阻',[a,P.y,b,solidAtFoot(a,b,t.y)?.kind]);return false
       }
       out.walk++
     }
   }
   return true
 }
 function use(r,key){
    const expected=r.tasks.find(t=>t.key===key);
    discover();const a=state.nearest;
    if(!a||a.label!==expected.label)return fail(r.id,'触点 '+key,a?.label);
    a.fn();const s=Trips.active;
    if(!s)return fail(r.id,'会话 '+key);
    const cmd=k=>s.buttons.find(b=>b[0]===k)[2]();
    s.tick(.016,{h:0,v:0});s.lens();
    if(!cameraClear(cam.position.x,cam.position.y,cam.position.z,.039))fail(r.id,'视角 '+key,cam.position.toArray());
    if(key==='desk'){
       out.play++;
       if(s.problem.done)cmd('Space');
       cmd('Space');if(s.problem.done)fail(r.id,'初始错误通过');else out.wrong++;
       const p=s.problem;
       for(let k=0;k<p.count&&p.x!==p.tx;k++)cmd('KeyD');
       for(let k=0;k<p.other&&p.y!==p.ty;k++)cmd('KeyQ');
       cmd('Space');if(!p.done)fail(r.id,'未结案');else out.solved++;
       cmd('Space');if(s.problem===p||s.problem.done)fail(r.id,'重开');
    }else out.seats++;
    cmd('KeyE');if(Trips.active)fail(r.id,'退出');
 }
 try{
    sound.enabled=false;clearKeys();state.nav='';state.third=false;
    if(R.records.length!==84||R.places.length!==100)fail('双塔','数量不符');
    for(let t of T){
      const origin=t.stops[0];
      place(origin.x,origin.z,origin.yaw,0,origin.y);
      for(let j=0;j<t.n;j++){
        const stop=t.stops[j],id=t.id+(j+1);
        if(Math.hypot(P.x-stop.x,P.z-stop.z,P.y-stop.y)>.13||blocked(P.x,P.z,P.y))fail(id,'未平层',[P.x,P.y,P.z]);else out.lobbies++;
        const action=gate.actions.find(a=>a.label===t.id+' 座观景梯 · '+(j+1)+'F');
        if(!action?.when())throw Error('电梯触点 '+id);
        let options;
        Trips.pick=(name,note,list)=>{options=list};action.fn();Trips.pick=menu;
        if(options.length!==t.n||!options.every((v,i)=>v[0].startsWith((i+1)+'F')))fail(id,'选层');
        out.menus+=options.length;
        const r=R.records.find(p=>p.id===id);
        if(r){
           view();
           if(!R.live.includes(id))fail(id,'楼层未装配');
           const {hall,meeting,archive,wash,desk,window}=r.rooms;
           const start=()=>place(stop.x,stop.z,stop.yaw,-.06,stop.y);
           for(let p of [wash,archive,meeting]){
              const z=p===meeting?-2.85:-5.742,path=[[0,z],[p[0],z],p];
              if(move(r,path)){
                out.rooms++;
                if(p===meeting)use(r,'meeting');if(p===archive)use(r,'archive');
                if(!move(r,[path[1],path[0],hall]))start()
              }else start()
           }
           if(move(r,[desk])){
              out.desks++;use(r,'desk');
              const path=[[2.942,2.13],[2.942,window[1]],window];
              if(move(r,path)){
                 use(r,'window');
                 if(!move(r,[path[1],path[0],desk,hall]))start()
              }else start()
           }else start()
        }
        options[(j+1)%t.n][2]();
        const ride=Trips.active;if(ride?.kind!=='lift10')throw Error('无法叫梯 '+id);
        let last=P.y,cruise=false;
        for(let k=0;k<3600&&Trips.active===ride;k++){
           ride.t+=1/45;ride.tick(1/45,{h:0,v:0});out.frames++;
           if(ride.phase==='cruise')cruise=true;
           if(Math.abs(P.y-last)>.395)fail(id,'升降跳跃',P.y-last);last=P.y
        }
        if(!ride.finished||Trips.active||!cruise||Math.abs(P.y-t.stops[(j+1)%t.n].y)>.015)throw Error('轿厢无法到达 '+id);
        out.rides++;out.labels.push(id)
      }
    }
 }catch(e){fail('异常',e.message)}
 finally{
    Trips.pick=menu;
    if(Trips.active)Trips.leave(true);
    place(old.x,old.z,old.yaw,old.pitch,old.y);
    state.nav=nav;state.third=third;sound.enabled=flag;
    clearKeys();for(let k of buttons)keys.add(k);
    cam.position.copy(eye);cam.quaternion.copy(q);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    for(const f of detailCallbacks)f(cam,1,false)
 }
 return {...out,ok:out.fail.length===0}
})()
