
(()=>{
  // Use a fresh loaded page with no active trip or modal. No saved stamp,
  // photograph or account is changed by this check.
  const H=FallsHall,failed=[];let count=0;
  const check=(v,key,d=null)=>{if(!v)failed.push([key,d]);else count++};
  const old={p:{...P},t:state.time,peer:state.peer,joined:state.joined,nav:state.nav,
    first:state.started,seat:state.seat,sound:sound.enabled,finish:Trips.finish,photo:Trips.snapshot};
  if(Trips.active||state.modal)return JSON.stringify({count,failed:['请在自由漫游状态运行']});
  const run=dt=>{for(let k=0;k<Math.ceil(dt/.025);k++){state.time+=.025;Trips.tick(.025)}};
  let stamp=false,picture=false,usable=0;
  try{
    sound.enabled=false;state.started=true;state.peer=null;state.joined=false;state.seat=0;
    Trips.finish=k=>{if(k==='hall')stamp=true};
    Trips.snapshot=()=>{picture=true};
    check(warpTo('hall',{silent:true}),'进入水幕厅');
    discover();check(!!state.nearest,'岛图互动');
    H.start();let s=Trips.active;
    check(s?.kind==='hall'&&!s.local,'全岛模式');
    check(H.boards[0].roofs.length>64,'建筑足迹',H.boards[0].roofs.length);
    for(let id of H.poi){
      const ok=!!bySpot(id)&&!!entries[id]&&!!warpSite(id);
      if(ok)usable++;
      check(ok,'站点可落地',id)
    }
    for(let k of ['crestTop','lakeBoat10','tide']){
      let i=H.poi.indexOf(k),p=bySpot(k),v=H.cases[i].position,b=H.boards[0];
      check(hypot((p.x-b.cx)*b.sc-v.x,(p.z-b.cz)*b.sc-v.z)<.002,'站点对齐',k)
    }
    Trips.lens(state.time,.016);
    const left=H.table.localToWorld(new V(-1,0,0)).project(cam),right=H.table.localToWorld(new V(1,0,0)).project(cam);
    check(left.x<right.x,'草莓岛在左');
    const a=s.pick,b=s.remote;
    Trips.press('KeyD');Trips.press('KeyQ');run(.18);
    check(a!==s.pick&&b!==s.remote&&s.chosen!==s.pick&&s.chosen!==s.remote,'双标记与会合点');
    Trips.press('KeyE');run(.61);
    check(!Trips.active&&state.nav===H.poi[s.chosen]&&stamp&&picture,'盖章、照片及目标');
    H.start();Trips.press('KeyC');run(.12);s=Trips.active;
    for(let [k] of Trips.list)check(H.cases[H.poi.indexOf(k)]?.visible,'老湾标记',k);
    Trips.lens(state.time,.015);
    const marker=H.cases[3].localToWorld(new V(0,.076,0)).project(cam);
    s.tap(marker.x,marker.y);check(s.pick===3,'点选标记');
    Trips.press('KeyR');run(.8);check(s.blend>.9,'放大细看');
    Trips.press('KeyC');run(.18);check(!s.local,'返回总览');
    Trips.press('KeyF');check(!!$('choice5'),'导览菜单');$('choice5')?.click();$('choice0')?.click();
    check(H.poi[s.pick]==='lakeBoat10','蓝莓岛导览');
    Trips.press('Space');
    check(!Trips.active&&hypot(P.x-entries.lakeBoat10[0],P.z-entries.lakeBoat10[1])<4.2,'直达寻光码头');
    for(let seat of [0,1]){
      state.seat=seat;state.peer=null;state.joined=false;
      Trips.play('hall');s=Trips.active;
      state.joined=true;state.peer={x:412,y:1.7,z:-507,yaw:PI,trip:{kind:'hall',id:s.token,pick:5,ready:0,target:2}};
      run(.21);check(s.remote===5&&H.playerDots.every(o=>o.visible),'双人位置',seat);
      check(Trips.net()?.target===s.chosen,'同步目标',seat);
      state.peer.trip.ready=1;state.peer.trip.target=4;run(.57);
      check(!Trips.active&&state.nav==='wheel','同步确认',seat)
    }
    for(let b of H.boards)b.root.traverse(o=>{
      const p=o.geometry?.attributes?.position;
      if(p)check(p.array.every(Number.isFinite),'有效顶点',o.name)
    })
  }finally{
    if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);
    Trips.finish=old.finish;Trips.snapshot=old.photo;
    Object.assign(state,{time:old.t,peer:old.peer,joined:old.joined,nav:old.nav,seat:old.seat,started:old.first});
    sound.enabled=old.sound;
    const q=old.p;place(q.x,q.z,q.yaw,q.pitch,q.y);clearKeys();optics.reset()
  }
  return JSON.stringify({count,failed,stations:H.poi.length,usable,models:H.boards.map(o=>[o.name,o.roofs.length])})
})()
