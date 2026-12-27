(()=>{
 const step=(dt,view=true)=>{
  state.time+=dt;
  if(Trips.active)Trips.tick(dt);
  ticks.forEach(f=>f(state.time,dt));
  if(view){moveView(state.time,dt);actorsUpdate(state.time,dt)}
  Trips.cast(state.time,dt);
  if(view){lighting(state.time,dt);discover();updateHUD(performance.now())}
 };

  const dock=(id,from)=>{
  if(id==='crescent')return {x:-41,y:Gateway10.levels[from-1],z:-85.16};
  if(id==='bayClub')return {x:-19.3,y:[2,7.4,12.8][from-1],z:-102.27};
  if(id==='mall')return {x:75,y:1.9+5.5*(from-1),z:-335.7};
  return Resort9.landings.filter(q=>q.id===id).sort((a,b)=>a.y-b.y)[from-1]
 };
 const prepareLift=(id,from,third=false)=>{
  sound.enabled=false;introDone();if(state.modal)closeSheet();if(Trips.active)Trips.leave(true);clearKeys();state.third=third;state.peer=null;
  const p=dock(id,from);if(!p)throw Error('missing '+id+' '+from);
  place(p.x,p.z,0,-.061,p.y);state.time=7;IslandClock.send({minutes:844,rate:0},false,true);IslandClock.light(state.time);

  for(let i=0;i<4;i++)step(.038);
  discover();return state.nearest?.label
 };
 const board=(id,from,to,third=false)=>{
  const label=prepareLift(id,from,third);
  interact();const target=Array.from(document.querySelectorAll('.outingRows button')).find(b=>b.textContent.trim().startsWith(to+'F'));
  if(!target)return {ok:false,label,why:$('sheet').textContent.slice(0,157)};
  target.click();const s=Lift10.state;
  if(!s)return {ok:false,label,why:$('toast').textContent};
  return {ok:true,label,seconds:s.seconds,from:s.from,to:s.to}
 };

 const records=[],bad=[];let checks=0,frames=0,served=0,pointers=0;
 // A lift's direction used to collide with the optional pointer-up handler.
 // Exercise both signs, low movement taps, full drags and lost capture.
 function releasePointer(s){
  const pitch=s.tilt,pan=s.pan;
  for(const [pointerType,type,motion] of [['mouse','pointerup',false],['touch','pointerup',true],['pen','pointercancel',true],['mouse','lostpointercapture',false]]){
   const send=(event,x)=>canv.dispatchEvent(new PointerEvent(event,{pointerId:31,pointerType,bubbles:true,clientX:x,clientY:160}));
   send('pointerdown',246);if(motion)send('pointermove',270);send(type,motion?270:246);pointers++;
   check($('err').hidden&&Lift10.state===s&&mouseId===null&&downSpot===null,'pointer release',[s.phase,pointerType,type])
  }
  s.pan=pan;s.tilt=pitch
 }
 const check=(b,key,meta)=>{checks++;if(!b&&bad.length<48)bad.push({key,meta,P:[P.x,P.y,P.z]})};
 const stairs=[['tide',18],['dawn',10],['folio',10],['palm',4],['cedar',10],['crescent',20],['mall',13],['bayClub',3],['hospital',3]];
 const position=()=>[P.x,P.y,P.z];
 const close=(p,q,d=.24)=>hypot(p.x-q.x,p.z-q.z,p.y-q.y)<d;
 for(let [id,n] of stairs){
  const floors=[],sequence=[1,n,1,...Array.from({length:n-2},(_,i)=>i+2)];
  for(let i=1;i<sequence.length;i++){
   const a=sequence[i-1],b=sequence[i],q=dock(id,a),u=dock(id,b);
   if(!q||!u){check(false,'missing landing',[id,a,b]);continue}
   check(!blocked(q.x,q.z,q.y),'blocked start',[id,a]);
   const test=board(id,a,b,i%2===0),s=Lift10.state;
   check(test.ok&&s?.to===b&&s?.from===a,'menu',[id,a,b,test]);if(!test.ok)continue;
   check(close(P,q),'no instantaneous move',id);
   const phases=new Set(),levels=new Set(),peak=0;
   let last={...P},maxJump=0,wrong=0,opened=false,closed=false,landingOpen=false,j=0;
   while(Lift10.active&&j++<850){
    state.time+=.041;Trips.tick(.041);
    if(j%14===0||!Lift10.active){moveView(state.time,.041);Trips.cast(state.time,.041)}
    phases.add(s.phase);levels.add(s.floor);
    if(i<=2&&(j===2||j===Math.ceil((s.cruise+s.duration/2)/.041)||j===Math.ceil(s.release/.041)))releasePointer(s);
    if(s.phase==='opening'&&s.door>.25&&s.door<.94)opened=true;
    if(s.phase==='closing'&&s.door>.25&&s.door<.94)closed=true;
    if(s.phase==='arriving'&&s.door>.25&&s.door<.94)landingOpen=true;
    if((P.y-last.y)*(u.y-q.y)<-.001)wrong++;
    maxJump=max(maxJump,hypot(P.x-last.x,P.y-last.y,P.z-last.z));
    if(abs(P.y-last.y)>.01&&s.door>.003)check(false,'vertical movement with door open',[id,s.phase,s.door]);
    if(!Number.isFinite(P.y+P.x+P.z+P.yaw+P.pitch))check(false,'nonfinite',id);
    last={...P};frames++
   }
   check(!Lift10.active&&!Trips.active&&s.finished,'arrive',[id,a,b]);
   check(maxJump<.81&&!wrong,'continuous path',[id,a,b,maxJump,wrong]);
   check(!!opened&&!!closed&&!!landingOpen,'door sequence',[id,a,b]);
   check(levels.size===Math.abs(b-a)+1,'passed every level',[id,a,b,[...levels]]);
   check(close(P,u)&&!blocked(P.x,P.z,P.y)&&abs(P.y-u.y)<.044,'safe exit',[id,b,u]);
   check(phases.size>=9,'all phases',[id,a,b,[...phases]]);
   check(!state.travel&&!state.boat&&!state.modal&&grounded,'recover',id);
   if(i===1)records.push({id,from:a,to:b,seconds:s.seconds,phases:[...phases],levels:[...levels],maxJump,finish:position()});
   floors.push(b);served++
  }
  check(new Set(floors).size===n,'floor coverage',[id,floors])
 }
 return JSON.stringify({checks,served,frames,pointers,bad,records})
})()
