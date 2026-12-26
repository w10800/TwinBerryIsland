(()=>{
 // Physical traversal, tidal rope, slide rim and actual invitation checks.
 // The regular game loop remains stopped throughout the test.
 const m=MoonBay10,failed=[],poses=[],services=[];
 const saved={p:{...P},peer:state.peer,seat:state.seat,time:state.time,joined:state.joined,started:state.started,
   audio:sound.enabled,store:Trips.store,record:Trips.book.circuit10,best:m.race.record,service:Life9.service};
 let cases=0;
 const assert=(ok,tag,detail)=>{cases++;if(!ok&&failed.length<20)failed.push({tag,detail})};
 function reset(){if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();game.cancelRace();state.ride=null}
 try{
  reset();state.seat=0;state.peer=null;state.joined=false;state.started=true;sound.enabled=false;
  Trips.store=()=>true;Life9.service=id=>services.push(id);
  m.root.traverse(o=>{
    if(!o.isMesh)return;
    if(o.material.vertexColors)assert(!!o.geometry.getAttribute('color'),'构件缺少颜色通道',o.name);
    if(o.isInstancedMesh){
      assert(o.instanceMatrix.count>=o.count&&(!o.instanceColor||o.instanceColor.count>=o.count),'实例数量',o.name);
      assert(o.instanceMatrix.array.every(Number.isFinite),'实例位置',o.name)
    }
  });
  assert(m.mooring.length===32,'浮标线');
  for(let f of m.mooring){
    if(f.anchor)assert(!!solidAtFoot(f.x,f.z,0,.114),'系桩实体',f);
    else assert(!solidAtFoot(f.x,f.z,surfaceAt(f.x,f.z),.212),'水下通行',f)
  }
  const routes=JSON.parse((()=>{
 const out=[],errors=[],fmt=n=>+n.toFixed(3),show=()=>[fmt(P.x),fmt(P.y),fmt(P.z)],M=MoonBay10;
 function walk(x,z,tag,allowed,run=false){
   const d=hypot(P.x-x,P.z-z);
   if(d<.079)return;
   P.yaw=bearing(x,z);keys.add('KeyW');if(run)keys.add('ShiftLeft');
   let stuck=0,step=1/120,lo=99,hi=-99;
   for(let j=0;j<120*(d/6+.73);j++){
     const a={...P};seek(step);state.time+=step;
     for(let cb of ticks)cb(state.time,step);lo=min(lo,P.y);hi=max(hi,P.y);
     if(hypot(x-P.x,z-P.z)<.093)break;
     if(hypot(P.x-a.x,P.z-a.z)<.001)stuck++;else stuck=0;
     if(stuck>6)break
   }
   clearKeys();stopMotion();
   let gap=hypot(P.x-x,P.z-z),u=P.x+.121*sin(P.yaw),v=P.z-.121*cos(P.yaw);
   const obj=solidAtFoot(u,v,supportAt(u,v,P.y));
   let row=[tag,+gap.toFixed(3),show(),[fmt(lo),fmt(hi)],obj?.kind,obj?.x,obj?.z,obj?.top];
   if(gap>.234||blocked(P.x,P.z,P.y)||lo<(allowed??.05)){errors.push(row);return false}
   out.push(row);return true
 }
 for(const b of M.bridges)for(let k of [0,1]){
   const a=b.point(k);place(a[0],a[2],0,0,a[1]);
   for(let j=1;j<=6;j++){const p=b.point(k?1-j/6:j/6);if(!walk(p[0],p[2],b.title+' '+k+'/'+j))break}
 }
 for(let [id,x,z,y] of [['park',-22,44,.56],['swing',-37.01,8,-1.15]]){
   for(let seat=0;seat<2;seat++){
    state.seat=seat;warpTo(id);for(let j=0;j<50;j++)seek(1/60);discover();
    const post=[id,seat,show(),airspace.open(P.x,P.z,P.y),typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label];
    if(!state.nearest||blocked(P.x,P.z,P.y))errors.push(post);
    out.push(post)
   }
 }
 state.seat=0;
 for(let run of [false,true]){
   warpTo('park');discover();state.nearest.fn();
   for(let [i,g] of M.gates.entries())if(!walk(...g.slice(0,2),'gate '+i,.18,run))break;
   if(M.race.next!==5)errors.push(['race',M.race.next]);
   place(-22,44,PI,0,.56);walk(-22,62,'shortcut',.29,run)
 }
 if(M.settings.length){
  place(-23.92,62,-PI/2,0,.56);walk(-31.36,62,'stairs');walk(-23.92,62,'stairs back')
 }
 for(let seat=0;seat<2;seat++){
  state.seat=seat;
  warpTo('reef');
  for(let j=0;j<12;j++)seek(1/60);discover();
  const label=typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
  out.push(['reef',seat,show(),label]);
  if(!label?.includes('冰椰青')||blocked(P.x,P.z,P.y))errors.push(out.at(-1));
  if(label?.includes('冰椰青')){
    state.nearest.fn();
    const start={...P},r=state.ride;
    if(!r)errors.push(['drink failed']);
    else{
      for(let j=0;j<=120;j++){
       r.step(j/120,P);if(blocked(P.x,P.z,P.y))errors.push(['drink overlap',j,show()])
      }
      state.ride=null;r.done();
      if(hypot(P.x-start.x,P.y-start.y,P.z-start.z)>.012)errors.push(['drink shifted',show()])
    }
  }
 }
 state.seat=0;
 const paths=[
 [[54.38,53.23,1.453],[52.49,56.837],[47.2,63.2],[42.904,65.657],[40.71,67.956],[38.632,69.833],[38.232,75.239],[35.369,75.206],[31.18,75.93],[29.682,75.321]],
 [[29.682,75.321,.73],[29.889,78.716],[29.933,80.327],[28.03,82.92],[29.948,82.942],[31.82,82.937],[31.817,78.581],[31.817,76.388]],
 [[31.18,75.93,.73],[32.841,75.377],[35.607,75.238],[38.44,75.213],[39.734,75.33],[41.395,75.312],[42.641,75.323],[41.173,75.312],[39.279,75.263],[37.14,75.217]],
 [[31.18,75.93,.73],[30.14,77.249],[26.312,78.145],[24.705,76.314],[24.667,74.533],[25.63,74.392]],
 [[49.922,51.916,.984],[51.217,52.151],[54.557,52.143],[54.379,53.239]],
 [[1.523,-23.619,1.622],[1.523,-17.941],[7.227,-13.736],[7.979,-12.934],[7.979,-11.181],[7.979,-8.376],[8.084,-6.201]],
 [[-7.472,-20.891,1.443],[-10.645,-20.719],[-14.741,-20.821],[-14.741,-18.923],[-14.741,-15.643],[-14.741,-13.667]],
 [[51.374,49.148,1.266],[49.844,48.664],[48.512,48.683],[45.695,48.692],[42.86,48.681]]
 ];
 for(let [j,path] of paths.entries()){
   let p=path[0];place(p[0],p[1],0,0,surfaceAt(p[0],p[1],p[2]));
   for(let k=1;k<path.length;k++){
     if(!walk(...path[k],j+'/'+k,-1.26))break
   }
 }
 for(let [j,r] of M.recliners.entries()){
   let x=r.x+1.367*sin(r.a),z=r.z+1.367*cos(r.a);
   place(x,z,0,0,r.y);discover();
   let row=['lounger '+j,show(),state.nearest?.label];
   if(blocked(x,z,r.y)||!row[2]?.includes('躺椅')){errors.push(row);continue}
   state.nearest.fn();
   if(Trips.active?.kind!=='bayLounge'){errors.push(row);continue}
   for(let i=0;i<58;i++)Trips.tick(1/44);Trips.press('KeyC');
   for(let i=0;i<53;i++)Trips.tick(1/44);
   Trips.press('KeyE');
   if(Trips.active||blocked(P.x,P.z,P.y))errors.push(['leave',...row]);
   out.push(row)
 }
 return JSON.stringify({cases:out.length,errors,list:out.filter(r=>r[0]==='reef'||r[0].startsWith('lounger'))})
})());
  cases+=routes.cases;assert(!routes.errors.length,'地面通路',routes.errors);
  const stairs=JSON.parse((()=>{
 const fails=[],passes=[],walks=[],fmt=n=>+n.toFixed(3),here=()=>[P.x,P.y,P.z].map(fmt),pts=[[-22,62,.56],[-24.23,62,.56],[-30.403,62,4.49],[-31.366,62,4.49],[-29.576,62,4.49],[-29.576,65.652,4.49],[-34.576,65.652,6.442],[-34.576,67.811,6.442],[-28.913,67.811,8.394],[-28.913,62.246,8.394],[-31.048,62.246,8.394],[-31.041,59.24,8.394],[-33.596,59.24,8.394]];
 function go(arr,dt){
   const [x,z,y]=arr[0];place(x,z,0,0,y);
   for(let q of arr.slice(1)){
     const [u,v,h]=q;P.yaw=bearing(u,v);
     let gap=hypot(P.x-u,P.z-v),stuck=0;
     keys.add('KeyW');
     for(let i=0;i<(gap/pace.walk+.35)/dt;i++){
       const old={...P};seek(dt);if(hypot(P.x-u,P.z-v)<.074)break;
       if(hypot(P.x-old.x,P.z-old.z)<.001)stuck++;else stuck=0;
       if(stuck>5)break
     }
     clearKeys();stopMotion();
     const dx=hypot(P.x-u,P.z-v),b=blocked(P.x,P.z,P.y);
     if(dx>.181||abs(h-P.y)>.183||b){
       let X=P.x+sin(P.yaw)*.08,Z=P.z-cos(P.yaw)*.08;
       const y1=supportAt(X,Z,P.y);let why=solidAtFoot(X,Z,y1),e={k:why?.kind,x:why?.x,z:why?.z,t:why?.top,b:why?.bottom};
       fails.push({target:q,here:here(),gap:dx,support:y1,blocked:b,why:e,dt});return
     }
     passes.push(q)
   }
 }
 const deck=pts.slice(0,10).concat([[-29.623,60.036,8.394],[-29.559,58.031,8.394],[-29.559,55.381,8.394]]);
 for(let arr of [pts,pts.slice().reverse(),deck,deck.slice().reverse()])for(let dt of [1/105,1/60])go(arr,dt);
 return JSON.stringify({fails,passes:passes.length});
})());
  cases+=stairs.passes;assert(!stairs.fails.length,'楼梯往返',stairs.fails);
  const clearance=JSON.parse((()=>{
 const out=[],colliders=[],cross=[];
 for(let [j,c] of MoonBay10.channels.entries()){
  let lowest=1000,lowestEdge=100,lo=1000,overlap=0,awake=[];
  const who=new Set();
  for(let i=0;i<=600;i++){
    const u=i/600,{p,yaw,edge}=c.section(u);
    const b=MoonBay10.channels[1-j].sections;
    for(let q of b)lowest=min(lowest,q.p.distanceTo(p));
    const near=(x,y,z,r=.296,k='center')=>{
     const hits=(walls.get(locKey(x,z))||[]).filter(q=>q.kind!=='slide'&&q.top>y+.017&&q.bottom<y+1.252&&hit(q,x,z,r));
     for(let q of hits)if(!who.has(q)){
       who.add(q);colliders.push([j,i,k,[x,y,z].map(v=>+v.toFixed(2)),q.kind,...[q.x,q.z,q.top,q.bottom,q.w,q.d].map(v=>+v.toFixed(2))]);
     }
    };
    if(i>20)near(p.x,p.y+.014,p.z);
    if(i>24)for(let k of [-1,1]){
     const [x,y,z]=edge(k*1.56,.152,.014);
     near(x,y-.143,z,.136,'rim')
    }
    const ground=groundY(p.x,p.z);
    lo=min(lo,p.y-ground);
  }
  out.push({length:c.length,duration:c.duration,closest:lowest,ground:lo,end:c.landing,blocked:!!solidAtFoot(c.landing.x,c.landing.z,c.landing.y)});
  for(let seat=0;seat<2;seat++){
   state.seat=seat;const id=j?'bayRun':'tower';
   warpTo(id);discover();const label=state.nearest?.label;cross.push([j,seat,P.x,P.y,P.z,label]);
   if(!label)continue;
   state.nearest.fn();
   for(let k=0;k<480;k++){
    const dt=.025;state.time+=dt;
    if(Trips.active)Trips.tick(dt);else if(state.ride){let r=state.ride;r.t=min(r.t+dt,r.seconds);r.step(r.t/r.seconds,P);if(r.t>=r.seconds){state.ride=null;r.done?.();stopMotion()}}else seek(dt);
   }
   cross.push([j,seat,P.x,P.y,P.z,state.swim,blocked(P.x,P.z,P.y)])
  }
 }
 return JSON.stringify({colliders,out,cross});
})());
  cases+=2*(580+2*576);
  assert(!clearance.colliders.length,'滑槽内净空',clearance.colliders.slice(0,6));
  for(let q of clearance.out){
    assert(!q.blocked&&q.closest>4&&q.ground>1,'滑道间距与落水',q);
    poses.push({length:+q.length.toFixed(2),duration:+q.duration.toFixed(2),separation:+q.closest.toFixed(2),clearance:+q.ground.toFixed(2)})
  }
  assert(clearance.cross.length===8,'双人滑道',clearance.cross);
  for(let i=1;i<clearance.cross.length;i+=2)assert(clearance.cross[i][5]&&!clearance.cross[i][6],'入水实体',clearance.cross[i]);
  const play=JSON.parse((()=>{
 const failed=[],M=MoonBay10;let cases=0;
 const assert=(ok,...why)=>{if(ok)cases++;else failed.push(why)};
 const valid=()=>[P.x,P.y,P.z,P.yaw,P.pitch].every(Number.isFinite);
 const steps=n=>{
   for(let i=0;i<n;i++){
     const dt=1/50;
     if(Trips.active)Trips.tick(dt);
     else if(state.ride){let r=state.ride;r.t=min(r.seconds,r.t+dt);r.step(r.t/r.seconds,P);if(r.t>=r.seconds){state.ride=null;r.done?.();stopMotion()}}
     else seek(dt);
     state.time+=dt;for(let f of ticks)f(state.time,dt);
     assert(valid(),'position',i)
   }
 };
 const nearest=()=>{discover();let l=state.nearest?.label;return typeof l==='function'?l():l};
 for(let seat of [0,1]){
    state.seat=seat;
    for(let [id,q] of [['park','浮桥赛'],['reef','椰青'],['swing','秋千'],['tower','入海'],['bayRun','环湾'],['baySky','观景镜']]){
      if(Trips.active)Trips.leave(true);
      assert(warpTo(id),id,seat,'warp');steps(14);
      let t=nearest();
      assert(t?.includes(q),'nearest',id,seat,t);
      assert(!blocked(P.x,P.z,P.y),id,seat,'collider');
      assert(Trips.play(id),id,seat,'play');
      if(id==='park'){
        assert(M.race.running,'race start');steps(12);
        game.cancelRace();assert(!M.race.running,'race cancel')
      }else if(id==='reef'){
        assert(!!state.ride,'drink starts');
        let count=M.served;steps(291);assert(M.served===count+1&&!state.ride,'drink ends')
      }else if(id==='swing'){
        steps(35);Trips.press('Space');steps(72);Trips.press('KeyC');steps(45);
        assert(Trips.active?.external===true&&abs(M.swings[0].seat.rotation.z)>.003,id,seat,'follow');
        Trips.press('KeyE');assert(!Trips.active&&!M.swings[0].busy,id,seat,'leave')
      }else if(id==='baySky'){
        steps(24);Trips.press('KeyC');Trips.press('KeyD');steps(18);Trips.press('KeyA');
        assert(Trips.active?.index===0,id,seat,'view cycle');
        Trips.press('KeyE');steps(9);assert(!Trips.active,id,seat,'leave')
      }else if(id==='tower'){
        steps(381);assert(!state.ride&&P.y<0,id,seat,'splash')
      }else{
        steps(19);Trips.press('KeyC');steps(25);assert(Trips.active?.external===true,id,seat,'drone cam');
        Trips.press('KeyE');steps(9);assert(!Trips.active&&P.y<0,id,seat,'early splash')
      }
      assert(!blocked(P.x,P.z,P.y),id,seat,'exit',P.x,P.y,P.z);
    }
 }
 state.seat=0;
 for(let r of M.netBeds){
   place(r.x,r.z,-.72,.01,.64);steps(7);
   let l=nearest();assert(l?.includes('网床'),'rest',l);if(!l?.includes('网床'))continue;
   state.nearest.fn();steps(455);
   assert(!state.ride&&!blocked(P.x,P.z,P.y),'finish hammock',r.x)
 }
 return JSON.stringify({cases,failed});
})());
  cases+=play.cases;assert(!play.failed.length,'游玩',play.failed.slice(0,7));
  reset();state.seat=0;
  place(25.61,74.613,0,0,.73);discover();
  assert(state.nearest?.label?.includes?.('点单'),'茶吧点单',state.nearest?.label);
  if(state.nearest?.label?.includes?.('点单'))state.nearest.fn();
  assert(services[0]==='cafe','茶吧服务',services)
 }finally{
   reset();state.peer=saved.peer;state.seat=saved.seat;state.joined=saved.joined;state.time=saved.time;
   Trips.store=saved.store;Life9.service=saved.service;m.race.record=saved.best;
   if(saved.record===undefined)delete Trips.book.circuit10;else Trips.book.circuit10=saved.record;
   const a=saved.p;place(a.x,a.z,a.yaw,a.pitch,a.y);state.started=saved.started;sound.enabled=saved.audio
 }
 return JSON.stringify({cases,failed,slides:poses})
})()
