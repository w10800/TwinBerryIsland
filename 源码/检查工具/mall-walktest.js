(async()=>{
 const log=[],actions=[],bought=[],trace=[],flights=[],floors=[],route=[],frames=[];
 const X=75,Z=-318,h=n=>1.9+n*5.5;
 const check=(t,m)=>{if(!t)throw Error(m+' '+JSON.stringify({P,nearest:state.nearest?.label,modal:state.modal,ride:state.ride?.label,air:state.airborne,people:Guests9.travellers}))};
 const pos=()=>[P.x,P.y,P.z].map(k=>+k.toFixed(3));
 function key(code,up=false){document.body.dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true,cancelable:true}))}
 function press(code='KeyE'){key(code);key(code,true)}
 function update(){
   let dt=1/60;state.time+=dt;
   if(Trips.active)Trips.tick(dt);
   else if(state.ride){
     let r=state.ride;r.t=min(r.seconds,r.t+dt);r.step(r.t/r.seconds,P);viewY=P.y;
     if(r.t>=r.seconds){state.ride=null;r.done?.();stopMotion()}
   }else seek(dt);
   Guests9.update(state.time,dt);
   frames.push(pos());
   if(!state.ride&&!Trips.active){
     check(!state.airborne,'unexpected fall');
     check(!solidAtFoot(P.x,P.z,P.y,.26,1.81,false),'inside solid');
   }
 }
 function start(x,z,n=0,angle=0){
   let y=surfaceAt(X+x,Z+z,h(n));place(X+x,Z+z,angle,0,y);update();discover();log.push(['start',pos()])
 }
 function walk(x,z,n=null){
   let K=hypot(x+X-P.x,z+Z-P.z)/7.35*60+100;
   P.yaw=Math.atan2(X+x-P.x,P.z-Z-z);key('KeyW');
   for(let i=0;i<K;i++){
     update();
     if(hypot(X+x-P.x,Z+z-P.z)<.436)break
   }
   key('KeyW',true);
   for(let j=0;j<23;j++)update();
   discover();let d=hypot(X+x-P.x,Z+z-P.z);
   check(d<.37,'walk '+x+','+z+', gap '+d);
   if(n!==null)check(abs(P.y-h(n))<.06,'floor '+n);
   route.push([x,z,pos(),state.nearest?.label||'-']);return state.nearest
 }
 function interactAt(expect){
   discover();let a=state.nearest;check(a&&a.label.includes(expect),'expected '+expect);
   actions.push([a.label,pos()]);press()
 }
 async function buy(id,price){
   const p=Citizen.profile;check(!!Shopfront10.session&&!state.modal,'柜台未开启 '+id);
   for(let j=0;j<12&&Shopfront10.selection.key!==id;j++)press('KeyD');
   check(Shopfront10.selection.key===id,'item missing '+id);let cash=p.cash,count=p.inventory[id]||0;
   await snap('counter-'+id);
   press('KeyE');for(let i=0;i<80&&Life9.pending;i++)await new Promise(r=>setTimeout(r,5));
   let now=Citizen.profile;check(now.cash===cash-price&&now.inventory[id]===count+1,'purchase '+id);
   await snap("receipt-"+id);bought.push([id,cash,now.cash,now.inventory[id]]);
   press('Escape');check(!state.modal&&!Trips.active,'close store');update()
 }
 function ride(n){
   check(state.ride,'not riding');let start=pos(),samples=[];
   for(let i=0;i<370&&state.ride;i++){
     update();if(i%50===0)samples.push(pos());
     check(!solidAtFoot(P.x,P.z,P.y+.268,.24,1.68,false),'escalator obstruction')
   }
   check(!state.ride&&abs(P.y-h(n))<.07,'wrong escalator floor');update();flights.push([start,samples,pos()])
 }
 function liftTo(n){
   interactAt('电梯');let b=$('choice'+n);check(b,'lift menu '+n);b.click();waitRide10();update();discover();check(abs(P.y-h(n))<.06,'lift '+n);floors.push([n+1,pos()])
 }
 async function snap(name){
   let t=state.time;
   moveView(t,.32);
   for(let j=0;j<3;j++)actorsUpdate(t,.05);
   Trips.cast(t,.016);lighting(t,.016);discover();updateHUD(performance.now());optics.invalidate();optics.frame();
   await window.snapProof(name)
 }
 sound.enabled=false;introDone();fxPreference='high';state.started=true;state.third=true;
 IslandClock.send({minutes:850,rate:0},false,true);
 clearKeys();state.time=7;
 start(0,37.52);
 walk(0,16.77,0);await snap("entry-E");interactAt('礼宾');await buy('postcard',18);
 walk(4.47,16.76);walk(10.02,16.58);walk(18.253,16.281);walk(18.51,10);walk(26.86,10);
 interactAt('海岬相机');await buy('lens',326);
 walk(18.62,10);walk(18.72,12.42);walk(14.15,12.42);
 interactAt('乘扶梯');ride(1);await snap('landing-2F');
 walk(18.27,-2,1);walk(18.26,-10.13);walk(-18.67,-10.13);walk(-18.66,10);walk(-27.011,10);
 interactAt('中庭咖啡');await buy('coffee',21);
 walk(-18.71,10);walk(-18.411,-2.11);walk(-14.15,-2.14);interactAt('乘扶梯');ride(0);
 walk(-18.38,12.33);walk(-18.66,10);walk(-26.95,10);
 interactAt('南风衣舍');await buy('breeze',128);
 walk(-18.451,10);walk(-18.312,-10.264);walk(0,-10.26);walk(0,-17.7);
 interactAt('电梯');await snap('lift-choices');press('Escape');update();
 for(let n=1;n<=12;n++)liftTo(n);
 walk(0,-9.362,12);interactAt('望远镜');check(Trips.active,'telescope');
 update();moveView(state.time,.05);check(Scope104.ratio===50&&abs(cam.fov-Scope104.field(50))<.00001,'50x');
 Scope104.set(0);update();moveView(state.time,.05);let fov=cam.fov;press('KeyQ');update();moveView(state.time,.05);check(cam.fov<fov,'zoom');await snap('scope');
 press('KeyE');update();check(!Trips.active,'exit telescope');walk(0,-17.72);liftTo(11);
 walk(-6.517,-16.657);walk(-15.91,-17.66);interactAt('望海餐厅');await buy('meal',39);
 walk(-5.68,-16.77);walk(0,-17.712);liftTo(6);
 walk(0,-5.482,6);interactAt('天窗花园');update();press('KeyE');update();
 walk(-18.64,-5.17,6);walk(-18.27,18.56,6);walk(18.01,18.8,6);walk(18.25,-5.09,6);walk(0,-5.12,6);
 walk(0,-17.72);liftTo(0);
 start(-47.71,-13.24,0,Math.PI/2);walk(-36.41,-13.24,0);walk(-36.41,-16.85);walk(-27.14,-17.57);walk(0,-17.68);
 for(let n=0;n<5;n++){
   start(14.15,12.26,n);interactAt('乘扶梯');ride(n+1);
   walk(18.171,-2.082,n+1);walk(18.128,12.737);
   if(n===1||n===3)walk(-18.24,12.721,n+1);
   start(-14.15,-2.09,n+1);interactAt('乘扶梯');ride(n);
   start(14.15,13.613,n);walk(14.15,-3.183,n+1);
   start(-14.15,-2.455,n+1);walk(-14.15,13.52,n)
 }
 for(let name of ['mall','cafe','mallSky','mallGarden']){
   check(Mall10.visit(name),'visit '+name);update();discover();const p=Mall10.landmarks[name];
   check(abs(p.y-P.y)<.01&&state.nearest,'visit target '+name);trace.push([name,pos(),state.nearest.label])
 }
 for(let name of ['mall','cafe']){
   check(Resort9.visit(name),'Resort9 '+name);update();discover();interactAt(name==='mall'?'礼宾':'中庭咖啡');
   check(Shopfront10.session?.table.id.startsWith('tideShop'),'店内柜台');press('Escape');
   Life9.service(name);
   const b=[...document.querySelectorAll('button')].find(v=>v.textContent==='乘电梯逛商场');check(b,'old lift');
   b.click();$('choice8').click();waitRide10(true);update();check(abs(P.y-h(8))<.012,'legacy lift')
 }
 const guests=Guests9.probe();check(guests.every(q=>q[3]),'guest path failed');
 return {pass:true,steps:frames.length,purchases:bought,salesCash:Citizen.profile.cash,walks:route.length,actions:actions.length,flights:flights.length,liftStops:floors.length,guestRoutes:guests.length,log,route,floors,actionsLog:actions,trace,flightsLog:flights}
})()
