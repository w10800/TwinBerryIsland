const keys=new Set(),stick={x:0,y:0},touchMode=matchMedia('(pointer:coarse)').matches;
let downSpot=null,stickId=null,mouseId=null,oldX=0,oldY=0,hintTime=0,highSpeed=false;
function clearKeys(){keys.clear();stick.x=stick.y=0;stickId=null;mouseId=null;jumpQueue=0;$('knob').style.transform=''}
function introDone(){Lookout.dismiss();if(!state.started){state.started=true;hintTime=performance.now()+5000}unlock()}
function interact(){
 introDone();
 if(dialogueNPC){closeTalk();return}
 if(state.modal||state.ride)return;
 if(Trips.active){Trips.press('KeyE');return}
 if(state.travel==='wing'){toggleWing();return}
 if(state.travel)dismount(false);
 if(state.boat){standDown();return}
 if(state.airborne)return;
 if(state.nearest)state.nearest.fn();else toast('靠近岛民或设施时，会出现互动提示。',1.6)
}
function keyDown(e){
 let k=e.code;
 if(state.modal==='build9')return;
 if(k==='Escape'){if(state.modal&&!state.full)closeSheet();else if(dialogueNPC)closeTalk();else if(Trips.active)Trips.leave();return}
 if(e.target.matches('input,select,textarea,[contenteditable]')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(k==='KeyM'&&!e.repeat&&!state.full){e.preventDefault();showMap();return}
 if(state.modal)return;
 if(!e.repeat&&k==='KeyK'){e.preventDefault();skyMenu();return}
 if(!e.repeat&&k==='KeyL'){e.preventDefault();Life9.open();return}
 if(k==='KeyY'&&!e.repeat){e.preventDefault();Trips.show();return}
 if(Trips.active&&Trips.key(e))return;
 if(k==='Tab'){e.preventDefault();if(!e.repeat)showPass();return}
 if(!/^(Key[WASDETINGHFRQXCJB]|Arrow|Shift|Space|Slash)/.test(k))return;
 e.preventDefault();if(e.repeat)return;
 introDone();keys.add(k);
 switch(k){
  case 'KeyE':interact();break;
  case 'KeyF':toggleWing();break;
  case 'KeyR':toggleTravel();break;
  case 'KeyC':switchView();break;
  case 'Space': case 'KeyJ':
   if(state.boat)standDown();
   else if(state.travel!=='wing'&&!dialogueNPC&&!state.ride){if(state.travel)dismount(false);jumpQueue=.175}
   break;
  case 'KeyN':setDusk(!state.dark,true);break;
  case 'KeyB':switchSky(state.dark?state.sky%3+1:1);break;
  case 'KeyT':showChat();break;
  case 'KeyI':showRoom();break;
  case 'KeyG':broadcast('在这里！');break;
  case 'KeyH':state.hud=!state.hud;$('hud').hidden=!state.hud;break;
  case 'Slash':help();break;
 }
}
addEventListener('keydown',keyDown);addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',clearKeys);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys()});
function spin(x,y,sensitivity=.00245){
 if(state.modal||dialogueNPC||state.ride)return;
 if(Trips.active){Trips.look(x*sensitivity,-y*sensitivity);return}
 P.yaw+=x*sensitivity;P.pitch=clamp(P.pitch-y*sensitivity,-1.45,1.45)
}
canv.oncontextmenu=e=>e.preventDefault();
canv.onpointerdown=e=>{
 if(dialogueNPC){closeTalk();return}
 if(mouseId!==null)return;
 introDone();canv.focus({preventScroll:true});
 oldX=e.clientX;oldY=e.clientY;mouseId=e.pointerId;
 downSpot=Trips.active?{x:oldX,y:oldY,trip:Trips.active}:null;
 if(downSpot)downSpot.trip.down?.(oldX/innerWidth*2-1,1-oldY/innerHeight*2);
 try{canv.setPointerCapture(e.pointerId)}catch(_){}
 if(!Trips.active&&e.pointerType==='mouse'&&!document.pointerLockElement&&canv.requestPointerLock&&!state.noLock&&e.button===0){
  try{let ret=canv.requestPointerLock();ret?.catch(()=>{state.noLock=true})}catch(_){state.noLock=true}
 }
};
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canv)spin(e.movementX,e.movementY)});
document.addEventListener('pointerlockchange',()=>{clearKeys();if(document.pointerLockElement===canv)$('guide').innerHTML='<kbd>Esc</kbd> 释放鼠标　<kbd>M</kbd> 传送　<kbd>C</kbd> 视角　<kbd>N</kbd> 日落'});
document.addEventListener('pointerlockerror',()=>{state.noLock=true;toast('按住画面拖动环顾，也可用方向键。',2.3)});
canv.onpointermove=e=>{
 if(mouseId!==e.pointerId||document.pointerLockElement)return;
 if(downSpot&&Math.abs(downSpot.x-e.clientX)+Math.abs(downSpot.y-e.clientY)>9)downSpot.motion=true;
 if(Trips.active?.drag)Trips.active.drag(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,e.clientX-oldX,e.clientY-oldY);
 else spin(e.clientX-oldX,e.clientY-oldY,e.pointerType==='mouse'?.0048:.006);
 oldX=e.clientX;oldY=e.clientY
};
canv.onlostpointercapture=canv.onpointerup=canv.onpointercancel=e=>{
 if(mouseId!==e.pointerId)return;
 mouseId=null;const q=downSpot;downSpot=null;
 if(q&&q.trip===Trips.active&&!state.modal){
  const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2;
  q.trip.up?.(x,y,e.type!=='pointerup');
  if(!q.motion&&e.type==='pointerup')q.trip.tap?.(x,y)
 }
};
const pad=$('movePad');
pad.onpointerdown=e=>{introDone();stickId=e.pointerId;pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};
pad.onpointermove=e=>{
 if(stickId!==e.pointerId)return;const b=pad.getBoundingClientRect();
 const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,r=max(38,hypot(x,y));stick.x=x/r;stick.y=y/r;$('knob').style.transform='translate('+stick.x*33+'px,'+stick.y*33+'px)'
};
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(stickId===e.pointerId){stickId=null;stick.x=stick.y=0;$('knob').style.transform=''}};
$('wings').onclick=toggleWing;$('vehicle').onclick=toggleTravel;$('perspective').onclick=switchView;
function holdControl(button,key){
 let active=null;
 button.onpointerdown=e=>{
  if(active!==null||state.modal||dialogueNPC||state.ride)return;
  e.preventDefault();introDone();active=e.pointerId;button.setPointerCapture(active);
  if(state.travel==='wing'){keys.add(key);return}
  if(state.boat){standDown();return}
  if(state.travel)dismount(false);
  jumpQueue=.175
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  if(active===e.pointerId){keys.delete(key);active=null}
 };
 button.onclick=e=>{if(e.detail===0&&active===null&&state.travel!=='wing'&&!state.boat)jumpQueue=.175}
}
holdControl($('jump'),'Space');holdControl($('descend'),'KeyQ');
let priorMotion='';
function mobilityHUD(){
 const mode=state.travel,wing=mode==='wing',board=mode==='foil'||state.swim;
 const signature=[mode,state.autoLand,board,state.boat,preferThird(),!!state.ride].join('/');
 if(priorMotion!==signature){
  priorMotion=signature;
  const button=(id,label,key,icon)=>{
   const b=$(id);b.querySelector('span').textContent=label;b.querySelector('kbd').textContent=key;
   b.querySelector('use').setAttribute('href','#'+icon);b.title=label+' · '+key;
   b.setAttribute('aria-label',label)
  };
  button('wings',state.autoLand?'取消':wing?'降落':'飞行翼','F','wingIcon');
  button('vehicle',mode?'收起':board?'冲浪板':'滑板车','R',board?'surfer':'sko');
  button('jump',wing?'上升':'跳跃','空格','upIcon');
  $('mobility').hidden=!!state.ride;
  $('wings').classList.toggle('chosen',wing);
  $('vehicle').classList.toggle('chosen',!!mode);
  $('vehicle').hidden=wing||state.boat;
  $('jump').hidden=state.boat;
  $('descend').hidden=!wing;
  $('perspective').classList.toggle('on',preferThird());
  $('perspective').setAttribute('aria-pressed',String(preferThird()));
  $('speed').hidden=!(mode||state.boat);
  $('crosshair').hidden=preferThird()||!!state.ride;
 }
 if(mode||state.boat){
  const flag=wing?(state.autoLand?'降落中':state.climbing?'起飞中':flight.avoiding?'自动避障':'飞行翼'):(state.boat?'皮艇':transportNames[mode]);
  const now=flag+'　'+(wing?'高度 '+max(0,Math.round(P.y))+' m　':'')+Math.round(state.speed)+' m/s';
  if($('speed').textContent!==now)$('speed').textContent=now
 }
}
$('action').onclick=interact;
function discover(){
 let underground=game.inside();state.nearest=null;let score=Infinity;
 if(Trips.active){$('action').hidden=true;$('ride').hidden=true;return}
 if(!state.ride&&!state.boat&&!dialogueNPC&&!state.airborne&&state.travel!=='wing'){
  for(let a of acts){
   if(a.when&&!a.when())continue;
   let d=hypot(a.x-P.x,a.z-P.z,a.y-P.y);
   if(d<=a.range&&d-(a.weight||0)<score){score=d-(a.weight||0);state.nearest=a}
  }
 }
 if(!state.ride&&!state.boat&&!underground&&state.travel!=='wing'&&!state.airborne){
  if(state.nav==='pin'&&customSpot&&rangeOf(customSpot)<2.5){state.nav='';toast('到达自选落点',1.8)}
  for(let p of spots){
   if(['lounge','suite','zip','paddle'].includes(p.id))continue;
   if(rangeOf(p)<p.r&&(!p.level||abs(p.level-P.y)<1.16)&&(!['A','D','F'].includes(p.id)||P.y<3.6)){
    if(village.includes(p.id)&&!state.seen.has(p.id))stamp(p.id);
    if(state.nav===p.id){toast('到达'+p.name+' · '+p.desc,4);state.nav=''}
   }
  }
 }
 const near=state.nearest,visible=!!(near||state.boat)&&!state.ride&&!state.modal&&!dialogueNPC;
 $('action').hidden=!visible;
 if(visible){const str=state.boat?'下艇':typeof near.label==='function'?near.label():near.label;if($('action').lastElementChild.textContent!==str)$('action').lastElementChild.textContent=str}
 $('ride').hidden=!state.ride;
 if(state.ride)$('ride').textContent=state.ride.label+'　·　'+Math.ceil(state.ride.seconds-state.ride.t)+' 秒'
}
const compassNames=['北','东北','东','东南','南','西南','西','西北'];
let chartTime9=0;
function updateHUD(tm){
 if(state.modal==='map'&&$('atlas')&&tm-chartTime9>350){plotMap($('atlas'),true);chartTime9=tm}
 if(tm>state.noticeUntil)$('toast').classList.remove('up');
 if(!state.hud)return;
 mobilityHUD();
 if(tm-miniTime>95){
  miniTime=tm;plotMap($('mini'),false);
  if((state.boat||state.travel)||(hintTime&&tm>=hintTime)){$('guide').hidden=$('touchguide').hidden=true}
  const nr=spots.filter(p=>!['suite','lounge'].includes(p.id)&&(!p.level||abs(P.y-p.level)<1.29)).map(p=>[rangeOf(p),p]).sort((a,b)=>a[0]-b[0])[0];
  const room9=Resort9.roomHere(),home9=Land9.containing(P.x,P.z)?.p;
  const area=room9?civicSpec.hotels[room9.id].name+' '+room9.code:home9?(home9.blueprint?.name||home9.id+' · '+civicSpec.build[home9.kind].name):Trips.active?Trips.active.title:state.travel==='wing'?'岛屿上空':game.inside()?(P.z<-10?'海底长阶':P.z<0?'地下影院':'海底卧室'):
   (nr[0]<max(9,nr[1].r)?nr[1].name:abs(P.x)<53&&P.z>-32&&P.z<83?'月牙湾':coast(P.x,P.z)>5?'外潟湖':P.z< -225&&abs(P.x)<169?'中央港':P.x< -300?'草莓岛':P.x>862&&P.z< -418&&P.z> -616?'汐光集':P.x>446&&P.z< -212&&P.z> -812?'榕荫里':P.x<0?'草莓岬':'蓝莓岸');
  if($('region').textContent!==area)$('region').textContent=area;
  let angle=((Math.round(P.yaw/rad)%360)+360)%360;
  $('compass').textContent=compassNames[Math.round(angle/45)%8]+'　'+angle+'°　'+(state.boat?'划艇':state.swim?'游泳':IslandClock.name())
 }
 const goal=navTarget(),el=$('navPoint');el.hidden=!goal;
 if(goal){
  let a=shortAngle(bearing(goal.x,goal.z)-P.yaw),d=rangeOf(goal),b=Math.atan(Math.tan(cam.fov*rad*.5)*cam.aspect);
  el.className='waypoint';
  el.textContent=(a<-.8*b?'◀　':'')+goal.name+' · '+Math.round(d)+' m'+(a>.8*b?'　▶':'');
  let w=innerWidth,m=min(w*.32,111);
  el.style.left=clamp(w*(.5+.5*clamp(a/b,-1,1)),m,w-m)+'px';
  el.style.top=(abs(a)>b*.8?'45%':'35%')
 }
}
const glowCtx=document.createElement('canvas');glowCtx.width=glowCtx.height=96;
let lctx=glowCtx.getContext('2d'),g=lctx.createRadialGradient(48,48,0,48,48,47);
g.addColorStop(0,'rgba(255,213,125,1)');g.addColorStop(.22,'rgba(255,176,85,.6)');g.addColorStop(1,'rgba(246,120,51,0)');lctx.fillStyle=g;lctx.fillRect(0,0,96,96);
let fairy=new T.PointsMaterial({size:2.7,map:new T.CanvasTexture(glowCtx),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
let lights=new T.Points(new T.BufferGeometry().setFromPoints(recorded.lamps.map(x=>new V(...x))),fairy);scene.add(lights);
let torch=new T.PointLight(0xffd69a,0,14,1.6);scene.add(torch);
function lighting(t,dt){
 const inside=game.inside();
 IslandClock.light(t);
 const night=state.night,hue=duskMix.value,deep=state.midnight;
 const rose=night*hue.x,indigo=night*hue.y;
 sun.color.setRGB(1,.872-.517*night-.063*rose-.116*indigo,.692-.56*night+.113*rose+.147*indigo);
 sun.intensity=4.79-night*1.6-.27*rose-.68*indigo;hemi.intensity=1.36-night*.57+.088*rose+.017*indigo;
 hemi.color.setRGB(.784-.39*night+.171*rose+.127*indigo,.901-.44*night-.037*rose-.102*indigo,1.-.18*night+.123*rose+.217*indigo);
 hemi.groundColor.setRGB(.741-.35*night+.099*rose,.628-.37*night+.009*rose-.062*indigo,.484-.18*night+.094*rose+.185*indigo);
 sun.color.lerp(IslandClock.moonlight,deep);
 hemi.color.lerp(IslandClock.cobalt,deep);hemi.groundColor.lerp(IslandClock.navy,deep);
 sun.intensity=sun.intensity*(1-deep)+.53*deep;
 hemi.intensity=hemi.intensity*(1-deep)+.64*deep;
 lights.visible=night>.01;fairy.opacity=night;torch.intensity=inside?2:night*.28+deep*3.29;torch.position.set(P.x,P.y+2.5,P.z);
 scene.fog.color.setRGB(.69-night*.19+.19*rose-.023*indigo,.865-night*.50-.032*rose-.148*indigo,.914-night*.595+.179*rose+.189*indigo);
 scene.fog.color.lerp(IslandClock.mist,deep);
 scene.fog.density=inside?.0007:.00146-.00091*clamp((cam.position.y-14)/144,0,1);
 if(sound.ctx&&sound.enabled){
 let wave=.5+.2*sin(t*.84)+.2*sin(t*1.2),boost=clamp((30-hypot(P.x+143,P.z+34))/27,0,1),co=coast(P.x,P.z);
 sound.filter.frequency.value=inside?180:760+920*wave+boost*1510;
 sound.gain.gain.value=inside?.108:.038+.5*boost+clamp((co+35)/36,.0,1)*(.10+.17*wave)+(state.boat?state.speed*.022:0)
 }
}
let lastTime=0,resFactor=1,measured=0,frameBudget=0;
function resize(){
 let w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.fov=glassLens.ordinary();cam.updateProjectionMatrix();
 let ultra=fxPreference==='ultra',high=fxPreference==='high',low=fxPreference==='light';
 const native=devicePixelRatio||1,pixelCap=ultra?8294400:high?4032000:low?990000:2060000;
 ren.setPixelRatio(min(ultra?max(1.275,native):native,ultra?2.5:high?2:low?1.2:1.7,sqrt(pixelCap/(w*h)))*resFactor);
 ren.setSize(w,h,false)
}
function run(tm){
 const elapsed=lastTime?(tm-lastTime)/1000:.016,dt=clamp(elapsed,0,.16);lastTime=tm;
 if(!document.hidden){
 Citizen.tick(dt);IslandClock.tick(tm,dt);Life9.tick();
 if(!state.modal){
  state.time+=dt;
  if(Trips.active){Trips.tick(dt)}else if(state.ride){
   const r=state.ride;r.t=min(r.seconds,r.t+dt);r.step(r.t/r.seconds,P);viewY=P.y;
   if(r.t>=r.seconds){state.ride=null;r.done?.();stopMotion()}
  }else seek(dt);
  ticks.forEach(f=>f(state.time,dt))
 }
 let t=state.time;
 moveView(t,dt);
 actorsUpdate(t,dt);Trips.cast(t,dt);lighting(t,dt);discover();updateHUD(tm);
 if(!state.modal||state.modal==='camera'||state.modal==='sky'||state.modal==='preview'||ren.info.render.frame===0){optics.frame();Trips.afterFrame()}
 if(elapsed>0&&elapsed<.65&&!state.modal){
  measured++;frameBudget+=elapsed;
  if(measured>=40){
   let avg=frameBudget/measured;
   if(fxPreference==='auto'){
    if(avg>.040&&resFactor>.65){resFactor=max(.65,resFactor*.84);resize()}
    else if(avg<.019&&resFactor<1){resFactor=min(1,resFactor+.05);resize()}
   }
   measured=0;frameBudget=0
  }
 }
 }
 requestAnimationFrame(run)
}
window.addEventListener('resize',resize);
packScene9.finish();
resize();place(1.523,-23.619,PI-(innerHeight>innerWidth?.367:.18),-.089);
Promise.all([...mapLoad,Citizen.init()]).then(()=>{
Trips.init();Lookout.show();$('loading').hidden=true;document.body.dataset.ready='true';network();
requestAnimationFrame(run);
});
