(()=>{
 // Use a disposable game closure with no ongoing trip. No network or assets
 // are required for these checks. The local arrival is back at Gate 1.
 const f=AirTour10,o={failed:[],checks:0,phases:[],views:[],seats:0};
 const ok=(q,...p)=>{o.checks++;if(!q&&o.failed.length<28)o.failed.push(p)};
 if(Trips.active)return JSON.stringify({failed:['active trip']});
 const s=Trips.receivers.airTour10({age:0,id:81108});s.follow=false;
 const button=code=>s.buttons.find(e=>e[0]===code)[2]();
 const set=t=>{s.age=t;s.tick(0,{h:0,v:0});f.tree.updateMatrixWorld(true)};
 const find=name=>f.tree.getObjectByName('TB 108 · '+name);
 const doors=[],legs=[];
 f.tree.traverse(n=>{
   if(n.name==='TB 108 · 行李舱 · 上翻门')doors.push(n);
   if(/^TB 108 · (主|前)起落架$/.test(n.name))legs.push(n)
 });
 const Q=new T.Quaternion(),deg=n=>n.quaternion.angleTo(Q)/rad;
 try{
   for(let i=1;i<=17;i++)set(.252*i);
   set(8.63);
   for(let j=0;j<5;j++){
     s.lens();o.views.push(f.views[s.view]);button('KeyC')
   }
   ok(s.view===0&&o.views.length===5,'cycle');
   const c=find('观光客舱'),l=find('左内襟翼'),r=find('右内襟翼'),brake=find('左地面扰流板');
   ok(c&&l&&r&&brake,'required objects');
   c.traverse(v=>{
     if(v.name==='航线屏')o.seats+=v.count;
     if(v.name==='TB 108 · 行李舱 · 上翻门'&&!doors.includes(v))doors.push(v)
   });
   ok(o.seats===60&&doors.length===2&&legs.length===3,'layout');
   ok(find('客舱 · 乘客').children.length===16,'guests');
   set(6.83);ok(doors.every(n=>abs(n.rotation.z)>1.32),'stow open');
   set(8.77);ok(doors.every(n=>abs(n.rotation.z)<.001),'stow closed');
   for(const [t,flaps,gear,spoiler] of [[0,0,'DOWN',0],[f.taxiEnd,13,'DOWN',0],
       [f.wheelsOff,13,'DOWN',0],[f.wheelsOff+.39,13,'TRANSIT',0],
       [f.wheelsOff+10,0,'UP',0],[f.touch-9,12,'UP',0],
       [f.touch-1,29,'DOWN',0],[f.touch+1,29,'DOWN',43],[f.parked,0,'DOWN',0]]){
      set(t);
      const state=f.configuration;
      ok(abs(deg(l)-flaps)<.02&&abs(deg(r)-flaps)<.02,'flaps',t,state);
      ok(abs(deg(brake)-spoiler)<.02,'spoilers',t);
      ok(state.gear===gear&&legs.every(o=>o.visible===(gear!=='UP')),'gear',t,state);
      for(const a of f.parking)ok(deg(a.dock.getObjectByName(l.name))<.001,'parked flap',a.x);
      o.phases.push([s.p.phase,+deg(l).toFixed(2),state.gear])
   }
   set(15);
   const frame=f.tree;
   for(let i=0;i<3;i++)button('KeyC');
   frame.updateMatrixWorld(true);
   // Previously the leading edge of the fin extended through the ceiling.
   for(let slope of [.311,.334,.382,.413,.458]){
      const point=frame.localToWorld(new V(0,3.852,-7.645));
      const dir=new V(0,slope,1).normalize().applyQuaternion(frame.quaternion);
      const first=new T.Raycaster(point,dir).intersectObject(frame,true).find(v=>v.object.visible);
      ok(first&&frame.worldToLocal(first.point).y>4.37,'aft ceiling',slope)
   }
   button('KeyF');button('KeyQ');
   const age=s.age;
   s.tick(.1,{v:0,h:0});
   ok(s.net().rate===2&&s.net().hold===1&&s.age===age,'pause/clock');
   button('KeyQ');s.tick(.1,{v:0,h:0});ok(abs(s.age-age-.2)<.001,'resume');
 }finally{
   if(Trips.active===s)Trips.leave(true,'airportGate')
 }
 ok(!f.active&&f.configuration.gear==='DOWN'&&f.configuration.flaps===0,'reset');
 return JSON.stringify(o)
})()
