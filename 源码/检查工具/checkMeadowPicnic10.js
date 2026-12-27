// Game-closure expression for a disposable, idle, single-player page.
// Inputs only: walk, press the registered E actions, use Trips controls.
// No photos, payments, state writes to disk, time changes or networking.
(()=>{
 if(Trips.active||state.ride||state.modal||state.boat||state.joined||state.travel||state.airborne||dialogueNPC)
   throw Error('请在离线步行测试场景静止并关闭界面。');
 const prev={...P},near=state.nearest,nav=state.nav,play=state.started,avatars=state.localAvatar,
   eye=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov,input=[...keys],sx=stick.x,sy=stick.y,audio=sound.enabled;
 const report={failed:[],steps:0,activated:0,frameChecks:0,results:[]};
 const assert=(ok,label)=>{if(!ok)throw Error(label)};
 const inputStep=(seconds)=>{
   for(let left=seconds;left>.000001;){
     const d=Math.min(left,1/60);Trips.tick(d);left-=d
   }
   if(Trips.active){
     Trips.lens(state.time,.016);
     assert(cam.position.toArray().every(Number.isFinite)&&Number.isFinite(cam.fov),'镜头非有限值');
     report.frameChecks++
   }
 };
 const press=k=>Trips.press(k),status=()=>$('sessionData').textContent;
 try{
  sound.enabled=false;state.started=true;clearKeys();
  for(let code of ['G21','G23','G24','G31','G32']){
    const p=MeadowParks10.byId.get('meadow'+code);
    if(!p){report.failed.push([code,'找不到场地']);continue}
    const {at,lot,info}=p;
    function walk(u,v){
      let q=at(u,0,v),dist=()=>Math.hypot(q.x-P.x,q.z-P.z);
      const limit=Math.ceil(60+dist()*18);
      keys.add('KeyW');
      for(let i=0;i<limit&&dist()>.335;i++){
        P.yaw=Math.atan2(q.x-P.x,P.z-q.z);seek(1/60);report.steps++
      }
      clearKeys();for(let i=0;i<25;i++)seek(1/60);
      assert(dist()<.216&&Math.abs(P.y-q.y)<.124&&!state.airborne&&!solidAtFoot(P.x,P.z,P.y),'无法走到 '+[u,v])
    }
    for(let [index,target] of info.actions.entries()){
      try{
        const entry=at(0,0,lot.d*.5);
        place(entry.x,entry.z,-lot.a,0,entry.y);clearKeys();
        assert(!solidAtFoot(P.x,P.z,P.y),'入口占用');
        const detour=code==='G24'&&target.x!==0;
        const z=detour?.837:target.z;
        walk(0,z);if(target.x)walk(target.x,z);if(detour)walk(target.x,target.z);
        const a=acts.filter(a=>!a.when||a.when()).map(a=>[a,Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z)])
           .filter(([a,d])=>d<=a.range).sort(([a,d],[b,e])=>d-(a.weight||0)-e+(b.weight||0))[0]?.[0];
        assert(a&&a.label===target.label,'触点被占 '+a?.label);
        a.fn();assert(Trips.active,'没有进入现场体验');report.activated++;inputStep(.083);
        let solved=true;
        if(target.x!==0){
          press('KeyQ');inputStep(.033);Trips.look(.21,-.14);inputStep(.065)
        }else{
          press('KeyQ');inputStep(.05);
          if(code==='G21'){
            press('Space');press('KeyD');inputStep(.4);press('Space');
            press('KeyD');inputStep(.42);press('Space');inputStep(.45);
            solved=status().includes('都齐')
          }else if(code==='G23'){
            press('Space');press('KeyA');press('KeyW');press('KeyW');inputStep(.721);press('Space');inputStep(.26);
            press('KeyD');press('KeyD');press('KeyW');press('KeyW');inputStep(.721);press('Space');inputStep(.26);
            press('KeyA');press('KeyW');press('KeyW');inputStep(.721);press('Space');inputStep(.22);
            solved=status().includes('谢幕')
          }else if(code==='G24'){
            for(let j of [-1,0,1]){
              for(let i=0;i<4&&j!==-1;i++)press('KeyD');
              if(j===-1)for(let i=0;i<4;i++)press('KeyA');
              press('Space');inputStep(j===0?1.55:.566);press('Space');inputStep(.689);inputStep(.667)
            }
            solved=status().includes('三投 5 分')
          }else if(code==='G31'){
            const seq=[[-1.641,-.778],[1.584,-.785],[.915,-1.376],[-.917,-1.369],[-1.418,-.373],[-.23,1.735],[1.48,-.331]];
            let x=0,y=0;press('Space');
            for(let [u,v] of seq){
               const len=Math.hypot(u-x,v-y);
               stick.x=(u-x)/len;stick.y=(y-v)/len;inputStep(len/1.748);
               stick.x=stick.y=0;press('Space');inputStep(.13);x=u;y=v
            }
            solved=status().includes('已升起')
          }else{
            const ball=p.group.getObjectByName('滚珠'),point=ball.position;
            for(const [u,v] of [[2.46,1.52],[2.52,0],[-2.46,0],[-2.55,-1.52],[2.426,-1.514],[-2.453,-1.523]]){
              let a=point.x,b=point.z;const sat=t=>Math.max(-1,Math.min(1,t));
              for(let n=0;n<405;n++){
                const dx=30*(point.x-a),dz=30*(point.z-b);
                if(Math.hypot(u-point.x,v-point.z)<.111&&Math.hypot(dx,dz)<.153||status().includes('抵港'))break;
                stick.x=sat(2.773*(u-point.x)-2.574*dx);stick.y=sat(2.773*(v-point.z)-2.574*dz);
                a=point.x;b=point.z;inputStep(1/30)
              }
              stick.x=stick.y=0
            }
            solved=status().includes('抵港')
          }
        }
        const msg=status();assert(solved,'未完成 '+msg);
        if(target.x===0){press('KeyQ');inputStep(.072);assert(status()!==msg,'重玩未复位')}
        press('KeyE');assert(!Trips.active&&!solidAtFoot(P.x,P.z,P.y),'离开不安全');
        report.results.push([code,target.label,msg]);
        if(detour)walk(target.x,z);
        if(target.x)walk(0,z);walk(0,lot.d*.5-.317)
      }catch(e){
        clearKeys();if(Trips.active)Trips.leave(true);
        report.failed.push([code,index,target.label,e.message])
      }
    }
  }
 }finally{
  if(Trips.active)Trips.leave(true);
  place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y);
  clearKeys();for(let k of input)keys.add(k);stick.x=sx;stick.y=sy;
  state.nav=nav;state.nearest=near;state.started=play;state.localAvatar=avatars;sound.enabled=audio;
  cam.position.copy(eye);cam.quaternion.copy(rot);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();optics.reset()
 }
 return report
})()
