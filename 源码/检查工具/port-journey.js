(async()=>{
 const logs=[],moves=[],entered=[],receipts=[],activity=[],images=[],stops=[];
 const check=(v,label)=>{if(!v)throw Error(label+' '+JSON.stringify({P,a:state.nearest?.label,modal:state.modal,t:Trips.active?.title}))};
 const pos=()=>[P.x,P.y,P.z].map(v=>+v.toFixed(3));
 const key=(code,up=false)=>document.body.dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true,cancelable:true}));
 function press(k='KeyE'){key(k);key(k,true)}
 sound.enabled=false;introDone();state.started=true;clearKeys();state.time=7;state.third=true;fxPreference='high';
 IslandClock.send({minutes:850,rate:0},false,true);
 let steps=0;
 function frame(){
   state.time+=1/60;steps++;
   if(Trips.active)Trips.tick(1/60);
   else if(!state.modal)seek(1/60);
   Guests9.update(state.time,1/60);
   if(!Trips.active&&!state.modal){
     check(!state.airborne,'fall');
     check(!solidAtFoot(P.x,P.z,P.y,.258,1.81,false),'solid')
   }
 }
 function begin(x,z,yaw){
   let h=supportAt(x,z,1.88);place(x,z,yaw,.026,h);frame();discover();logs.push(pos())
 }
 function walk(x,z){
   P.yaw=Math.atan2(x-P.x,P.z-z);key('KeyW');let steps=hypot(x-P.x,z-P.z)*60/7.35+111;
   for(let i=0;i<steps;i++){
     frame();if(hypot(x-P.x,z-P.z)<.441)break
   }
   key('KeyW',true);for(let i=0;i<24;i++)frame();
   check(hypot(x-P.x,z-P.z)<.333,'walk failed '+x+','+z);discover();
   moves.push([x,z,...pos(),state.nearest?.label])
 }
 function use(want){
   discover();check(state.nearest?.label?.includes(want),'E '+want);entered.push([state.nearest.label,...pos()]);press()
 }
 function close(){if(Shopfront10.session)press('Escape');else if(Trips.active)press();if(state.modal)press('Escape');frame();discover();check(!state.modal&&!Trips.active,'exit')}
 function level(i){
   use('电梯');check($('choice'+i),'button');$('choice'+i).click();waitRide10();frame();discover();
   check(state.nearest?.label.includes('电梯'),'landing '+i);stops.push(pos())
 }
 function draw(){
   let t=state.time;for(let f of ticks)f(t,.014);
   moveView(t,.5);moveView(t,.5);
   actorsUpdate(t,.041);Trips.cast(t,.042);lighting(t,.017);discover();updateHUD(performance.now());optics.invalidate();optics.frame();Trips.afterFrame()
 }
 async function capture(name){draw();await window.snapProof(name);images.push(name)}
 async function buy(id,amount,service=false){
   let before=Citizen.profile.cash,qty=Citizen.profile.inventory[id]||0;
   if(service){
      let b=document.querySelector('[data-svc9="'+id+'"]');
      check(b,'service '+id);b.click()
   }else{
      check(Shopfront10.session&&!state.modal,'柜台 '+id);
      for(let n=0;n<14&&Shopfront10.selection.key!==id;n++)press('KeyD');
      check(Shopfront10.selection.key===id,'item '+id);press('KeyE')
   }
   for(let i=0;i<90&&Life9.pending;i++)await new Promise(r=>setTimeout(r,5));
   check(Citizen.profile.cash===before-amount,'cash '+id);
   if(!service)check(Citizen.profile.inventory[id]===qty+1,'bag '+id);
   receipts.push([id,before,Citizen.profile.cash]);await capture('paid-'+id);close()
 }
 function tick(n){for(let i=0;i<n;i++)frame()}
 function photo(label){
   press('Space');draw();check(Trips.book.photos[0]?.name.includes(label)&&Trips.book.photos[0].jpg.length>1000,'snapshot '+label);activity.push(Trips.book.photos[0].name)
 }
 // Independent street starts, never teleport through a door.
 begin(-53,-350.71,PI);walk(-53,-341.014);await capture('play-film-entry');walk(-53,-338.495);
 walk(-45.624,-338.386);use('入座');tick(31);await capture('play-title');
 tick(731);await capture('play-whale');press('KeyQ');tick(5);draw();check($('sessionData').textContent.includes('暂停'),'paused');
 photo('鲸过月湾');press('KeyC');tick(5);draw();check($('sessionData').textContent.includes('放映中'),'restarted');close();
 walk(-53.011,-338.401);walk(-61.913,-337.952);
 for(let i=1;i<8;i++)level(i);
 walk(-67.82,-339.339);use('看港景');tick(2);await capture('play-film-roof');close();
 begin(-80.83,-282.96,0);walk(-80.82,-291.51);walk(-83.237,-292.991);use('明信片');check(Life9.route.name==='post','post');close();
 walk(-75.371,-292.652);level(1);walk(-83.782,-293.111);use('套色');tick(5);press('KeyQ');tick(3);await capture('play-print');photo('套色画');close();
 walk(-75.371,-292.652);level(2);
 begin(-31.651,-275.79,PI);walk(-31.671,-262.39);walk(-31.67,-252.903);
 walk(-30.8,-252.452);use('训练与休息');await buy('gym',16,true);
 walk(-35.012,-252.113);level(1);walk(-29.798,-254.025);use('六次');
 tick(116);press('Space');tick(70);press('Space');tick(3);draw();press('KeyQ');
 for(let n=0;n<6;n++){
   tick(65+n);press('Space');tick(2)
 }
 draw();check($('sessionData').textContent.includes('成绩'),'challenge');activity.push($('sessionData').textContent);await capture('play-motion');close();
 walk(-35.027,-252.079);for(let i=2;i<=5;i++)level(i);
 walk(-31.513,-252.192);use('躺椅');tick(4);await capture('play-sun');close();
 begin(-13.37,-253.045,-PI/2);walk(-23.463,-253.048);
 begin(25.642,-331.214,PI);walk(25.667,-315.637);walk(29.793,-315.603);walk(30.137,-313.565);use('海鲜');await buy('restaurant',56,true);
 walk(29.798,-308.742);use('果子汽水');await buy('juice',26);
 walk(29.798,-301.858);use('面包');await buy('loaf',17);
 walk(29.85,-318.402);walk(30.623,-318.503);level(1);
 walk(30.269,-314.312);walk(30.269,-307.521);walk(30.269,-300.862);use('茶桌');check(!!Shopfront10.session,'upper tea');close();
 begin(86.421,-280.638,PI);walk(86.407,-263.364);walk(94.379,-263.334);walk(94.429,-257.196);use('澜花温室');await buy('flowers',32);
 walk(98.16,-258.21);level(1);walk(91.698,-256.327);use('配花');tick(3);
 press('KeyQ');tick(2);await capture('play-flower');photo('手作花束');close();walk(98.14,-258.227);level(2);
 walk(91.638,-257.931);use('饮品');check(!!Shopfront10.session,'garden tea');close();
 begin(82.451,-256.673,PI/2);walk(91.032,-256.639);
 // Recheck both existing mall routes and the two closest legacy services.
 begin(75,-280.472,0);walk(75,-301.227);use('礼宾');check(Shopfront10.selection?.key==='postcard','mall open');close();
 begin(25.681,-331.264,PI/2);walk(38.59,-331.241);walk(38.59,-334.868);
 for(let id of ['bank','visitor','hospital','mall','cafe']){
   check(warpTo(id),'old warp '+id);discover();check(!!state.nearest,'old action '+id)
 }
 const out={summary:{pass:true,steps,starts:logs.length,walks:moves.length,uses:entered.length,lift:stops.length,purchases:receipts,activity,images},logs,moves,entered,stops};
 return out
})()
