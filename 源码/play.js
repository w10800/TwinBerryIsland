const keys=new Set(),stick={x:0,y:0},touchMode=matchMedia('(pointer:coarse)').matches;
let stickId=null,mouseId=null,oldX=0,oldY=0,hintTime=0,requestJump=false,highSpeed=false;
function clearKeys(){keys.clear();stick.x=stick.y=0;stickId=null;mouseId=null;requestJump=false;$('knob').style.transform=''}
function introDone(){if(!state.started){state.started=true;hintTime=performance.now()+5000}unlock()}
function interact(){
 introDone();
 if(dialogueNPC){closeTalk();return}
 if(state.modal||state.ride)return;
 if(state.boat){standDown();return}
 if(state.nearest)state.nearest.fn();else toast('靠近岛民或设施时，会出现互动提示。',1.6)
}
function seek(dt){
 if(state.ride||state.modal||dialogueNPC)return;
 const rot=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*1.95,look=(+keys.has('ArrowUp')-keys.has('ArrowDown'))*dt*1.32;
 P.yaw+=rot;P.pitch=clamp(P.pitch+look,-1.41,1.41);
 const f=+keys.has('KeyW')-keys.has('KeyS')-stick.y,side=+keys.has('KeyD')-keys.has('KeyA')+stick.x,weight=max(1,hypot(f,side));
 highSpeed=keys.has('ShiftLeft')||keys.has('ShiftRight')||hypot(stick.x,stick.y)>.91;
 const run=state.boat?(highSpeed?9:6.8):state.swim?(highSpeed?6.2:3.55):highSpeed?8.75:4.65;
 const limit=run/weight,bearing=P.yaw;
 const dx=(sin(bearing)*f+cos(bearing)*side)*limit,dz=(-cos(bearing)*f+sin(bearing)*side)*limit;
 let smooth=1-Math.exp(-(state.boat?3.4:14)*dt);
 velX+=(dx-velX)*smooth;velZ+=(dz-velZ)*smooth;
 const oldX=P.x,oldZ=P.z;
 const slices=max(1,Math.ceil(hypot(velX,velZ)*dt/.105));
 function move(x,z){
  if(state.boat){
   if(!boatCanGo(x,z))return false;
   myBoat.x=P.x=x;myBoat.z=P.z=z;P.y=-.65;return true
  }
  let y=surfaceAt(x,z);
  if(!Number.isFinite(y)||blocked(x,z,y))return false;
  if(y-P.y>1.13&&P.y>-.2&&!(y<=2.24&&P.y<1.15))return false;
  P.x=x;P.z=z;P.y=y;return true
 }
 for(let i=0;i<slices;i++){
  let x=P.x+velX*dt/slices,z=P.z+velZ*dt/slices;
  if(!move(x,z)){if(abs(velX)>.0001)move(x,P.z);if(abs(velZ)>.0001)move(P.x,z)}
 }
 if(state.boat){myBoat.yaw+=shortAngle(P.yaw-myBoat.yaw)*(1-Math.exp(-6*dt));if(hypot(P.x-20,P.z-31)>10)stamp('paddle')}
 state.swim=P.y<-.12&&!game.inside()&&!state.boat;
 if(requestJump&&!game.inside()&&!state.boat&&!state.swim&&jump<=.005){fall=4.6;tone(216,.15,.036)}
 requestJump=false;jump=max(0,jump+fall*dt);fall=jump>0?fall-13.8*dt:0;
 state.speed=hypot(P.x-oldX,P.z-oldZ)/max(.001,dt);
 const t0=walkTime;walkTime+=state.speed*dt*1.91;
 if(!state.swim&&jump===0&&!state.boat&&Math.floor(t0/PI)!==Math.floor(walkTime/PI))tone(76,.105,.068);
 viewY+=(P.y-viewY)*(1-Math.exp(-dt*(P.y-viewY>1?18:13)));
 if(!game.inside())viewY=max(-1.19,viewY);
 tilt+=(clamp(state.speed/4.3,0,1)-tilt)*smooth;
}
function keyDown(e){
 let k=e.code;
 if(k==='Escape'){if(state.modal&&!state.full)closeSheet();if(dialogueNPC)closeTalk();return}
 if(e.target.matches('input'))return;
 if(k==='KeyM'&&!e.repeat&&!state.full){e.preventDefault();showMap();return}
 if(state.modal)return;
 if(k==='Tab'){e.preventDefault();if(!e.repeat)showPass();return}
 if(!/^(Key[WASDETINGH]|Arrow|Shift|Space|Slash)/.test(k))return;
 e.preventDefault();if(e.repeat)return;
 introDone();keys.add(k);
 switch(k){
  case 'KeyE':interact();break;
  case 'Space':requestJump=true;break;
  case 'KeyN':setDusk(!state.dark,true);break;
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
 P.yaw+=x*sensitivity;P.pitch=clamp(P.pitch-y*sensitivity,-1.45,1.45)
}
canv.oncontextmenu=e=>e.preventDefault();
canv.onpointerdown=e=>{
 if(dialogueNPC){closeTalk();return}
 if(mouseId!==null)return;
 introDone();canv.focus({preventScroll:true});
 oldX=e.clientX;oldY=e.clientY;mouseId=e.pointerId;
 try{canv.setPointerCapture(e.pointerId)}catch(_){}
 if(e.pointerType==='mouse'&&!document.pointerLockElement&&canv.requestPointerLock&&!state.noLock&&e.button===0){
  try{let ret=canv.requestPointerLock();ret?.catch(()=>{state.noLock=true})}catch(_){state.noLock=true}
 }
};
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canv)spin(e.movementX,e.movementY)});
document.addEventListener('pointerlockchange',()=>{clearKeys();if(document.pointerLockElement===canv)$('guide').innerHTML='<kbd>Esc</kbd> 释放鼠标　<kbd>M</kbd> 地图　<kbd>E</kbd> 互动　<kbd>I</kbd> 邀请同伴'});
document.addEventListener('pointerlockerror',()=>{state.noLock=true;toast('按住画面拖动环顾，也可用方向键。',2.3)});
canv.onpointermove=e=>{
 if(mouseId!==e.pointerId||document.pointerLockElement)return;
 spin(e.clientX-oldX,e.clientY-oldY,e.pointerType==='mouse'?.0048:.006);
 oldX=e.clientX;oldY=e.clientY
};
canv.onlostpointercapture=canv.onpointerup=canv.onpointercancel=e=>{if(mouseId===e.pointerId)mouseId=null};
const pad=$('movePad');
pad.onpointerdown=e=>{introDone();stickId=e.pointerId;pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};
pad.onpointermove=e=>{
 if(stickId!==e.pointerId)return;const b=pad.getBoundingClientRect();
 const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,r=max(38,hypot(x,y));stick.x=x/r;stick.y=y/r;$('knob').style.transform='translate('+stick.x*33+'px,'+stick.y*33+'px)'
};
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(stickId===e.pointerId){stickId=null;stick.x=stick.y=0;$('knob').style.transform=''}};
$('jump').onpointerdown=e=>{introDone();requestJump=true};
$('action').onclick=interact;
function discover(){
 let underground=game.inside();state.nearest=null;let score=Infinity;
 if(!state.ride&&!state.boat&&!dialogueNPC){
  for(let a of acts){
   let d=hypot(a.x-P.x,a.z-P.z,a.y-P.y);
   if(d<=a.range&&d<score){score=d;state.nearest=a}
  }
 }
 if(!state.ride&&!state.boat&&!underground){
  for(let p of spots){
   if(['lounge','suite','zip','paddle'].includes(p.id))continue;
   if(rangeOf(p)<p.r){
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
function updateHUD(tm){
 if(state.modal==='map'&&$('atlas')&&tm-miniTime>300)plotMap($('atlas'),true);
 if(tm>state.noticeUntil)$('toast').classList.remove('up');
 if(!state.hud)return;
 if(tm-miniTime>95){
  miniTime=tm;plotMap($('mini'),false);
  if(hintTime&&tm>=hintTime){$('guide').hidden=$('touchguide').hidden=true}
  const nr=spots.filter(p=>!['suite','lounge'].includes(p.id)).map(p=>[rangeOf(p),p]).sort((a,b)=>a[0]-b[0])[0];
  const area=game.inside()?(P.z<-10?'海底长阶':P.z<0?'地下影院':'海底卧室'):
   (nr[0]<max(9,nr[1].r)?nr[1].name:abs(P.x)<53&&P.z>-32&&P.z<83?'月牙湾':coast(P.x,P.z)>5?'外潟湖':P.x<0?'草莓岬':'蓝莓岸');
  if($('region').textContent!==area)$('region').textContent=area;
  let angle=((Math.round(P.yaw/rad)%360)+360)%360;
  $('compass').textContent=compassNames[Math.round(angle/45)%8]+'　'+angle+'°　'+(state.boat?'划艇':state.swim?'游泳':state.dark?'落日':'晴昼')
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
 const inside=game.inside(),night=state.night+=(+state.dark-state.night)*min(1,dt*2.1);
 nightMix.value=night;waveTime.value=t;
 sun.color.setRGB(1,.872-.517*night,.692-.56*night);
 sun.intensity=4.79-night*1.6;hemi.intensity=1.36-night*.57;
 hemi.color.setRGB(.784-.39*night,.901-.44*night,1.-.18*night);
 hemi.groundColor.setRGB(.741-.35*night,.628-.37*night,.484-.18*night);
 lights.visible=night>.01;fairy.opacity=night;torch.intensity=inside?2:night*.28;torch.position.set(P.x,P.y+2.5,P.z);
 scene.fog.color.setRGB(.69-night*.19,.865-night*.50,.914-night*.595);scene.fog.density=game.inside()?.0007:cam.position.y>45?.00104:.00328;
 if(sound.ctx&&sound.enabled){
 let wave=.5+.2*sin(t*.84)+.2*sin(t*1.2),boost=clamp((30-hypot(P.x+143,P.z+34))/27,0,1),co=coast(P.x,P.z);
 sound.filter.frequency.value=inside?180:760+920*wave+boost*1510;
 sound.gain.gain.value=inside?.108:.038+.5*boost+clamp((co+35)/36,.0,1)*(.10+.17*wave)+(state.boat?state.speed*.022:0)
 }
}
let lastTime=0,resFactor=1,measured=0,frameBudget=0;
function resize(){
 let w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.fov=glassLens.ordinary();cam.updateProjectionMatrix();
 let high=fxPreference==='high',low=fxPreference==='light';
 ren.setPixelRatio(min(devicePixelRatio||1,high?2:low?1.2:1.7,sqrt((high?4032000:low?990000:2060000)/(w*h)))*resFactor);
 ren.setSize(w,h,false)
}
function run(tm){
 const elapsed=lastTime?(tm-lastTime)/1000:.016,dt=clamp(elapsed,0,.16);lastTime=tm;
 if(!document.hidden){
 if(!state.modal){
  state.time+=dt;
  if(state.ride){
   const r=state.ride;r.t=min(r.seconds,r.t+dt);r.step(r.t/r.seconds,P);viewY=P.y;
   if(r.t>=r.seconds){state.ride=null;r.done?.();stopMotion()}
  }else seek(dt);
  ticks.forEach(f=>f(state.time,dt))
 }
 let t=state.time;
 let bob=state.ride?0:state.boat?.055*sin(3.6*t):state.swim?.067*sin(2.33*t):sin(2*walkTime)*.029*tilt;
 cam.position.set(P.x,viewY+1.63+jump+bob,P.z);glassLens.view(cam.position,P.yaw,P.pitch,dt);cam.updateMatrixWorld();
 actorsUpdate(t,dt);lighting(t,dt);discover();updateHUD(tm);
 if(!state.modal||state.modal==='camera'||ren.info.render.frame===0)optics.frame();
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
resize();place(3,-24.6,PI-(innerHeight>innerWidth?.367:.18),-.089);
Promise.all(mapLoad).then(()=>{
$('loading').hidden=true;document.body.dataset.ready='true';network();
requestAnimationFrame(run);
});
