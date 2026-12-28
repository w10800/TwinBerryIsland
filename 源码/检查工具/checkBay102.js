(()=>{
 const r={failed:[],trips:[],steps:0,tests:0,frames:0},saved={...P},seat0=state.seat,wasThird=state.third,nav=state.nav,friend=state.peer;
 function test(v,name,data){r.tests++;if(!v)throw Error(name+' '+JSON.stringify(data))}
 try{
  state.nav='';state.peer=null;
  for(const [id,lane] of Object.entries({
    A:[[0,12.789],[18.436,12.789],[18.436,10.762]],
    D:[[0,8.84],[-13.467,8.84],[-13.467,13.685],[-11.528,13.685]],
    C1:[[-3.8,-3.14],'lift',[-.614,-2.889],[-.614,.824],[-7.41,.824]],
    C2:[[0,8.84],[-8.012,8.84],[-8.012,13.762],[-11.223,13.762]]
  })){
    const site=byId[id],home=Villa10.homes[id],uv=()=>project(site,P.x,P.z).map(t=>+t.toFixed(3));
    const act=home.actions.at(-1);
    function walk(p,y){
      const [x,z]=local(site,...p),gap=()=>hypot(P.x-x,P.z-z);
      keys.add('KeyW');
      for(let j=0;j<600&&gap()>.059;j++){
       P.yaw=bearing(x,z);seek(min(.014,gap()/pace.walk));r.frames++;
       test(!solidAtFoot(P.x,P.z,P.y),'穿模',uv())
      }
      clearKeys();stopMotion();seek(.013);
      test(gap()<.111&&abs(P.y-y)<.14,'路线',[p,uv()]);r.steps++
    }
    for(const seat of [0,1]){
      try{
       state.seat=seat;state.third=false;clearKeys();
       place(...local(site,0,-8.6),0,0,2);walk([0,0],2);
       let y=2;
       for(let p of lane){
         if(p==='lift'){
           discover();interact();test(Trips.active?.kind==='villa10Lift','上楼选层',uv());Trips.press('Digit3');
           for(let j=0;j<900&&Lift10.active;j++)Trips.tick(.04);
           y=home.heights.at(-1);test(!Trips.active&&abs(P.y-y)<.08,'升降梯到站',P.y)
         }else walk(p,y)
       }
       discover();test(state.nearest===act.act,'互动优先级',uv());interact();
       test(Trips.active?.kind==='villa10Rest','入座',uv());
       for(let j=0;j<36;j++)Trips.tick(.017);
       for(let i of [0,1]){
        moveView(1,.026);Trips.cast(1,.026);
        const p=cam.position;
        test(cameraClear(p.x,p.y,p.z,.064),'取景遮挡',p.toArray());Trips.press('KeyC')
       }
       Trips.press('KeyE');test(!Trips.active&&!blocked(P.x,P.z,P.y),'起身',uv());
       const path=lane.slice().reverse().slice(1);
       for(let p of path){
         if(p==='lift'){
           walk([-3.81,-3.27],y);discover();interact();Trips.press('Digit1');
           for(let j=0;j<900&&Lift10.active;j++)Trips.tick(.04);
           test(!Trips.active&&abs(P.y-2)<.08,'乘梯返回',P.y);y=2
         }else walk(p,y)
       }
       walk([0,0],2);walk([0,-8.6],2);
       r.trips.push([id,seat,act.act.label])
      }catch(e){r.failed.push([id,seat,e.message]);if(Trips.active)Trips.leave(true);clearKeys()}
    }
  }
 }finally{
  state.seat=seat0;state.third=wasThird;state.nav=nav;state.peer=friend;
  clearKeys();place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y)
 }
 return r
})()
