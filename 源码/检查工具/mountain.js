(()=>{
 const fails=[],results=[];
 const ok=(q,title,details='')=>{if(!q)fails.push([title,details]);else results.push(title)};
 const press=Trips.press,exit=()=>{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();keys.clear()};
 const dt=1/45;
 function advance(seconds){
   for(let i=0;i<Math.ceil(seconds/dt-.00001);i++){
     state.time+=dt;
     if(Trips.active)Trips.tick(dt);else if(!state.modal)seek(dt)
   }
   moveView(state.time,dt);
   Trips.cast(state.time,dt);discover();
   ok([P.x,P.y,P.z,...cam.position.toArray(),...cam.quaternion.toArray()].every(Number.isFinite),'finite position')
 }
 function click(i){
    const e=$('choice'+i);
    if(!e)throw Error('missing choice '+i+' / '+$('heading').textContent);
    e.click()
 }
 function enter(id){
   exit();ok(Trips.play(id),'start '+id)
 }
 function picked(id){
   const a=Trips.active;ok(a&&a.kind===id,'in '+id,a?.kind);
   return a
 }
 function checkPlace(name){ok(!solidAtFoot(P.x,P.z,P.y),'unobstructed '+name,[P.x,P.y,P.z,solidAtFoot(P.x,P.z,P.y)?.kind])}
 state.peer=null;state.joined=false;state.ride=null;state.modal='';state.started=true;state.seat=0;state.time=5;sound.enabled=false;
 for(let [id,title] of Trips.list){
   for(let seat of [0,1]){
    state.seat=seat;ok(warpTo(id),'warp '+title+' / '+seat);advance(.14);ok(!!state.nearest,'interact '+title+' / '+seat);
    checkPlace(id)
   }
 }
 state.seat=0;
 enter('cable');let s=picked('cable');advance(8.47);ok(P.y>15&&P.y<39,'lift intermediate',P.y);press('KeyC');advance(.44);ok(s.external,'lift camera');advance(9);ok(!Trips.active&&abs(P.y-44)<.07,'middle');
 Tram.travel(1,2);advance(5);press('KeyE');advance(.14);ok(abs(P.y-78)<.07,'summit terminal');
 Tram.travel(2,1);advance(14.31);ok(abs(P.y-44)<.07,'return to middle');
 enter('hall');s=picked('hall');let a=s.pick,b=s.remote;press('KeyD');press('KeyQ');advance(.26);ok(s.pick!==a&&s.remote!==b&&s.chosen!==s.pick&&s.chosen!==s.remote,'two map pins');press('KeyE');advance(.6);
 ok(!Trips.active&&state.nav===FallsHall.poi[s.chosen],'waypoint',state.nav);
 enter('cave');click(0);s=picked('cave');
 advance(12.36);ok(s.mark===0&&s.d>=7&&s.d<10,'mark 1 stopped');
 press('KeyE');advance(26);ok(s.mark===1,'first mark');
 keys.add('Space');advance(5.19);keys.clear();press('KeyR');advance(.91);ok(abs(s.d-24)<1.2,'return upriver',s.d);
 press('KeyE');advance(25.47);ok(s.mark===3,'second mark');press('KeyE');advance(16.6);ok(s.mark===7&&s.d>47,'third mark');
 press('KeyE');advance(20);ok(s.open>.96&&s.mode===1,'hidden window');press('KeyE');press('KeyC');advance(19.1);ok(s.docked,'return to berth');press('KeyE');checkPlace('cave');
 enter('cave');click(1);s=picked('cave');keys.add('Space');advance(21);press('KeyE');advance(21);ok(s.docked&&s.route===1,'bright channel');exit();
 for(let line of [0,1]){
    enter('race');click(line);s=picked('race');advance(4.52);press('KeyQ');ok(s.index===1-line,'switch track');press('KeyQ');
    let before=s.v;
    keys.add('Space');advance(.5);keys.clear();ok(s.v<before,'brake');
    keys.add('KeyA');advance(.4);keys.clear();ok(s.x<-.41,'steer');press('KeyC');advance(.1);ok(s.view===1,'driver view');
    advance(9.58);press('KeyQ');ok(s.wipes>0,'restore checkpoint');advance(55);
    ok(s.done&&s.d>Ridge.runs[line].len-.11&&Trips.book.race[line]?.trace?.length>140,'finish and save ghost '+line,s.d);
    press('KeyE');checkPlace('race')
 }
 enter('peak');click(0);s=picked('peak');let night=state.night;
 for(let [n,star] of Zenith.stars.entries()){
   Trips.look((star.yaw-s.yaw-3.2)/52,(star.h-s.elev+.68)/49);press('KeyE');advance(1.797);ok(s.index===n+1,'star '+n)
 }
 ok(Trips.book.stars>0&&state.night===night&&Trips.book.photos.some(p=>p.name.includes('三星')),'printed star chart');press('KeyQ');
 ok(state.travel==='wing','launch wing');advance(2);ok(P.y>85,'launch height',P.y);
 for(let id=0;id<6;id++){
   enter('lodge');click(1+Math.floor(id/2));click(id%2?0:1);advance(.219);let r=Retreat.inside();
   ok(r?.id===id,'terrace room '+id,r?.id);checkPlace('suite '+id);if(r?.id!==id)continue;
   interact();click(0);click(2);advance(.6);ok(r.proj.visible&&r.config.light===2&&r.config.shade,'sleep lights '+id);
   interact();click(1);advance(.21);ok(!r.config.shade,'drapes '+id);
   interact();click(2);advance(1.41);ok(Trips.active?.kind==='lodge','recline '+id);press('KeyE');advance(.16);
   interact();click(3);advance(1.17);ok(Trips.active?.kind==='lodge','window '+id);press('KeyE');advance(.16);
   interact();click(4);click(id%2);click((id>>1)%2);click((id>>2)%2);advance(.19);
   ok(r.config.meal===id+1&&r.dish.visible,'breakfast '+id,r.config.meal);checkPlace('kitchen '+id);
   Retreat.controls(id);click(6);ok(Trips.net()?.invite===1,'room invitation '+id);Retreat.controls(id);click(6)
 }
 enter('wheel');s=picked('wheel');let tea=s.tea;press('KeyE');ok(s.tea!==tea,'new tea');press('KeyR');advance(1.4);ok(s.clock>60&&P.y>39,'rim top');
 press('Space');advance(1);ok(s.view===3&&s.flash>0,'photo pose');advance(3);press('KeyR');advance(.17);checkPlace('wheel');
 enter('coral');s=picked('coral');
 for(let i=0;i<3;i++){
  let round=s.round;
  press('KeyE');ok(s.fixed===0,'reject misaligned piece');
  for(let k=0;k<3;k++){
    for(let j=0;j<Lagoon.turns[round][k];j++)press('KeyQ');
    press('KeyE');advance(.124)
  }
  ok(s.seeing&&s.fixed===7,'underwater '+i);
  if(s.selected===round)press('KeyD');press('KeyE');ok(!s.correct,'wrong fish');
  for(let i=0;i<3&&s.selected!==round;i++)press('KeyD');
  press('KeyE');advance(.18);ok(s.correct,'identify fish '+round);if(i<2)press('KeyR')
 }
 ok(Trips.book.fish===7,'complete fish journal');exit();
 for(let id of ['cable','hall','wheel','coral']){
  enter(id);advance(.4);ok(warpTo('start')&&!Trips.active&&$('experience').hidden&&keys.size===0,'warp during '+id)
 }
 ok(Trips.list.every(([id])=>Trips.book.done[id])&&$('journalCount').textContent==='8/8','eight activities',Trips.book.done);
 for(let [n,v] of Ridge.runs.entries()){
   let minGap=7,overlap=0;
   for(let d=0;d<v.len;d+=.161)for(let offset of [-1.34,0,1.34]){
     const p=Tracks.iso(v,d,offset);minGap=min(minGap,p.y-Ridge.height(p.x,p.z));
     for(let b of walls.get(locKey(p.x,p.z))||blank){
       if(b.kind==='slab'||!hit(b,p.x,p.z,.349)||b.top<=p.y+.26||b.bottom>p.y+1.839)continue;
       overlap++
     }
   }
   ok(minGap>.039&&overlap===0,'track clearance '+n,[minGap,overlap])
 }
 return JSON.stringify({count:results.length,failed:fails,stamps:Trips.book.done,fish:Trips.book.fish,stars:Trips.book.stars})
})()

