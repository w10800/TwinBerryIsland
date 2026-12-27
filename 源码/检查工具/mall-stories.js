(async()=>{
 const checked=[],captured=[];
 sound.enabled=false;introDone();state.time=43;state.third=false;clearKeys();Guests9.clear();
 const check=(label,v)=>{if(!v)throw Error(label+' '+JSON.stringify([P,state.modal,state.nearest?.label]));checked.push(label)};
 function press(code='KeyE'){for(let type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))}
 function at(label){
   let f=Mall10.features.find(a=>a.label.includes(label));
   place(f.x,f.z,0,0,f.y);discover();check('action '+label,state.nearest===f);press()
 }
 function view(){
   state.time+=.135;if(Trips.active)Trips.tick(.135);
   let t=state.time;for(let f of ticks)f(t,.014);
   moveView(t,.3);actorsUpdate(t,.1);Trips.cast(t,.1);lighting(t,.0167);discover();updateHUD(performance.now());optics.invalidate();optics.frame();Trips.afterFrame()
 }
 async function capture(id){view();await window.snapProof(id);captured.push(id)}
 async function pending(){for(let i=0;i<50&&Life9.pending;i++)await new Promise(r=>setTimeout(r,5))}
 for(let id of ['mall','cafe','mallGarden','mallSky']){
   check('warp '+id,warpTo(id));check('nav '+id,!state.nav&&state.nearest);
   for(let seat of [0,1]){const dest=warpSite(id,seat);check('slot '+seat+' '+id,dest&&abs(dest.y-Mall10.landmarks[id].y)<.09)}
 }
 check('temporary roof save',(await Citizen.save({...P})).ok&&abs(Citizen.profile.position.y-67.9)<.01);
 press();await capture('telescope');press('KeyQ');press('KeyQ');view();check('scope zoom',cam.fov<35);
 press('Space');view();check('photo kept',Trips.book.photos[0]?.name==='潮汐观景台'&&Trips.book.photos[0]?.jpg?.length>1000);press();view();
 at('入座看潮贝');await capture('stage');press('Space');view();check('theatre picture',Trips.book.photos[0]?.name==='潮声小剧场');
 press();view();check('theatre exit',!Trips.active);
 at('切换潮速');let a=$('toast').textContent;press();check('tempo change',a!==$('toast').textContent);
 at('试用观景镜');await capture('lab');press('KeyQ');view();check('lens zoom',cam.fov<47);press();
 at('看画');await capture('art');press();view();check('art exit',!Trips.active);
 at('试穿当季织物');check('shirt rack',Shopfront10.selection?.key==='breeze');press('KeyF');await capture('fitting');
 check('fitting',Trips.active?.kind==='fitting9');press('KeyC');press('KeyQ');view();check('fabric swap',Trips.active.preview!=='breeze');press();
 check('fitting return',!!Shopfront10.session&&!state.modal&&Shopfront10.selection.key==='orchid');press('Escape');
 at('双人桌');$('choice0').click();await capture('dining-seat');press();check('seat exit',!Trips.active);
 at('望海餐厅');check('restaurant',Shopfront10.selection?.key==='meal');press('Escape');
 at('听潮茶座');$('choice1').click();check('tea',Shopfront10.selection?.key==='tea');press('Escape');
 at('东露台');view();press();check('balcony leave',!Trips.active);
 at('俯瞰潮贝庭');await capture('oculus');press();
 at('海岬相机');let stock=Citizen.profile.inventory.lens||0;
 check('lens counter',Shopfront10.selection?.key==='lens');
 if(!stock){press('KeyE');await pending()}
 press('KeyF');check('lens 4x activated',glassLens.zoom===4);press('Escape');glassLens.setZoom(1);
 check('mall warp',warpTo('mall'));press();check('lobby counter',!!Shopfront10.session);press('Escape');
 Life9.service('mall');
 document.querySelector('button[data-travel="cafe"]').click();
 check('legacy to cafe',Life9.route.arg.id==='cafe'&&abs(P.y-7.4)<.09);
 document.querySelector('button[data-travel="mall"]').click();check('legacy to mall',Life9.route.arg.id==='mall'&&abs(P.y-1.9)<.09);press('Escape');
 let patrons=[];
 for(let n=0;n<=12;n++){
   place(75, n<6?-305:-334,0,0,1.9+5.5*n);
   for(let i=0;i<22;i++){state.time+=.099;Guests9.update(state.time,.099)}
   patrons.push([n+1,Guests9.count]);check('guests floor '+(n+1),Guests9.count>0)
 }
 return {checked,captured,patrons}
})()
