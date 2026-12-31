const keys=new Set(),stick={x:0,y:0},touchMode=matchMedia('(pointer:coarse)').matches;
let downSpot=null,stickId=null,mouseId=null,oldX=0,oldY=0,hintTime=0,highSpeed=false;
function clearKeys(){downSpot=null;keys.clear();stick.x=stick.y=0;stickId=null;mouseId=null;jumpQueue=0;hop104.buffered=false;$('knob').style.transform=''}
function introDone(){if(!state.started){state.started=true;hintTime=performance.now()+5000}unlock()}
function interact(){
 introDone();
 if(dialogueNPC){closeTalk();return}
 if(state.modal||state.ride)return;
 if(Trips.active){Trips.press('KeyE');return}
 if(state.travel==='wing'){toggleWing();return}
 if(state.travel)dismount(false);
 if(state.boat){standDown();return}
 if(state.airborne)return;
 const shown=state.nearest;
 // Keys and taps can arrive after a turn, a warp or a door movement
 // but before the next animation frame. Never substitute another action.
 if(shown){
    if(Interaction10.valid(shown))shown.fn();
    else{state.nearest=null;$('action').hidden=true}
 }else toast('靠近岛民或设施时，会出现互动提示。',1.6)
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
 if(!e.repeat&&k==='KeyU'&&!Trips.active&&!state.full){e.preventDefault();Closet103.open();return}
 if(k==='KeyO'&&!e.repeat&&!Trips.active&&!state.ride){e.preventDefault();CityGuide104.open();return}
 if(k==='KeyY'&&!e.repeat){e.preventDefault();Trips.show();return}
 if(Trips.active&&Trips.key(e))return;
 if((state.travel==='wing'||state.travel==='foil')&&['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(k)){
   e.preventDefault();if(!e.repeat)throttleKey10(k,true);return
 }
 if(k==='Tab'){e.preventDefault();if(!e.repeat)showPass();return}
 if(!/^(Key[WASDETINGHFRQXCJB]|Arrow|Shift|Space|Slash)/.test(k))return;
 e.preventDefault();if(e.repeat)return;
 introDone();keys.add(k);
 switch(k){
  case 'KeyX':if(state.travel==='wing'||state.travel==='foil')throttle10().brakeUntil=state.time+.169;break;
  case 'KeyE':interact();break;
  case 'KeyF':toggleWing();break;
  case 'KeyR':toggleTravel();break;
  case 'KeyC':switchView();break;
  case 'Space': case 'KeyJ':
   if(state.boat)standDown();
   else if(state.travel!=='wing'&&!dialogueNPC&&!state.ride){if(state.travel)dismount(false);requestJump104()}
   break;
  case 'KeyN':setDusk(!state.dark,true);break;
  case 'KeyB':
   if(e.shiftKey)switchSky(state.dark?state.sky%3+1:1);
   else if(!Trips.active&&!state.full)Life9.open('bag');
   break;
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
 sensitivity*=Scope104.gain();
 P.yaw+=x*sensitivity;P.pitch=clamp(P.pitch-y*sensitivity,-1.45,1.45)
}
canv.oncontextmenu=e=>e.preventDefault();
canv.onpointerdown=e=>{
 if(dialogueNPC){closeTalk();return}
 if(mouseId!==null)return;
 introDone();canv.focus({preventScroll:true});
 oldX=e.clientX;oldY=e.clientY;mouseId=e.pointerId;
 downSpot=Trips.active?{x:oldX,y:oldY,trip:Trips.active}:null;
 if(!downSpot&&e.button===0&&!state.modal&&!state.travel&&!state.boat&&!state.ride&&!state.airborne&&!state.swim){
   const locked=document.pointerLockElement===canv;
   const pick=Shopfront10.aimAt(cam,locked?0:oldX/innerWidth*2-1,locked?0:1-oldY/innerHeight*2);
   if(pick)downSpot={x:oldX,y:oldY,pick}
 }
 if(typeof downSpot?.trip?.down==='function')downSpot.trip.down(oldX/innerWidth*2-1,1-oldY/innerHeight*2);
 try{canv.setPointerCapture(e.pointerId)}catch(_){}
 if(!downSpot?.pick&&!Trips.active&&e.pointerType==='mouse'&&!document.pointerLockElement&&canv.requestPointerLock&&!state.noLock&&e.button===0){
  try{let ret=canv.requestPointerLock();ret?.catch(()=>{state.noLock=true})}catch(_){state.noLock=true}
 }
};
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canv)spin(e.movementX,e.movementY)});
document.addEventListener('pointerlockchange',()=>{clearKeys();if(document.pointerLockElement===canv)$('guide').innerHTML='<kbd>Esc</kbd> 释放鼠标　<kbd>M</kbd> 传送　<kbd>C</kbd> 视角　<kbd>N</kbd> 日落'});
document.addEventListener('pointerlockerror',()=>{state.noLock=true;toast('按住画面拖动环顾，也可用方向键。',2.3)});
canv.onpointermove=e=>{
 if(mouseId!==e.pointerId||document.pointerLockElement)return;
 if(downSpot&&Math.abs(downSpot.x-e.clientX)+Math.abs(downSpot.y-e.clientY)>9)downSpot.motion=true;
 if(typeof Trips.active?.drag==='function')Trips.active.drag(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,e.clientX-oldX,e.clientY-oldY);
 else spin(e.clientX-oldX,e.clientY-oldY,e.pointerType==='mouse'?.0048:.006);
 oldX=e.clientX;oldY=e.clientY
};
canv.onlostpointercapture=canv.onpointerup=canv.onpointercancel=e=>{
 if(mouseId!==e.pointerId)return;
 mouseId=null;const q=downSpot;downSpot=null;
 if(q?.pick){
    if(!q.motion&&e.type==='pointerup'&&!Trips.active&&!state.modal&&!state.travel&&!state.airborne)
       Shopfront10.browse(q.pick.table.id,q.pick.index);
    return
 }
 if(q&&q.trip===Trips.active&&!state.modal){
  const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2;
  if(typeof q.trip.up==='function')q.trip.up(x,y,e.type!=='pointerup');
  if(!q.motion&&e.type==='pointerup'&&Trips.active===q.trip&&typeof q.trip.tap==='function')q.trip.tap(x,y)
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
  if(key==='Space')requestJump104()
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  if(active===e.pointerId){keys.delete(key);active=null}
 };
 button.onclick=e=>{if(e.detail===0&&active===null&&key==='Space')requestJump104()}
}
holdControl($('jump'),'Space');holdControl($('descend'),'KeyQ');

const lever10=$('throttle10'),dial10=$('jetGauge10'),value10=$('jetValue10');
function throttleKey10(code,pressed){
 if(pressed&&!keys.has(code)){
   keys.add(code);
   if(code!=='KeyX')drive10().notch(code==='Equal'||code==='NumpadAdd'||code==='JetPlus'?1:-1)
 }else if(!pressed)keys.delete(code)
}
for(const [id,key] of [['accelerate10','JetPlus'],['decelerate10','JetMinus'],['brake10','JetBrake']]){
 const b=$(id);let hold=null;
 b.onpointerdown=e=>{
   if(hold!==null||state.travel!=='wing'&&state.travel!=='foil'||state.modal)return;
   e.preventDefault();e.stopPropagation();hold=e.pointerId;
   b.setPointerCapture(hold);
   if(key==='JetBrake'){throttle10().brakeUntil=state.time+.169;keys.add(key)}else throttleKey10(key,true);
 };
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
   if(e.pointerId===hold){keys.delete(key);hold=null}
 };
 b.onclick=e=>{
   if(e.detail!==0)return;
   if(key==='JetBrake'){velX=velZ=flight.liftSpeed=0;state.climbing=state.autoLand=false;throttle10().brakeUntil=state.time+.178}
   else drive10().notch(key==='JetPlus'?1:-1)
 }
}
function speedControl10(){
 const ctrl=throttle10(),top=drive10().marks.at(-1);
 const pilot=state.travel==='wing',set=pilot?Flight10.setpoint:ctrl.boost?top:ctrl.throttle;
 const title=pilot&&(state.autoLand||keys.has('KeyQ')||flight.vertical<-.52)?'下降':'巡航';
 if(dial10.firstElementChild.textContent!==title)dial10.firstElementChild.textContent=title;
 if(value10.textContent!==String(set)||dial10.dataset.mode!==state.travel){
    value10.textContent=set;
    dial10.dataset.mode=state.travel;
    dial10.style.setProperty('--power',clamp(set/top,0,1));
 }
 $('brake10').classList.toggle('chosen',!!ctrl.brake);
 dial10.classList.toggle('boost',!!ctrl.boost)
}


let priorMotion='';
function mobilityHUD(){
 const mode=state.travel,wing=mode==='wing',board=mode==='foil'||state.swim;
 const second=hop104.available&&!grounded&&!mode&&!state.boat;
 const signature=[mode,state.autoLand,board,state.boat,preferThird(),!!state.ride,second].join('/');
 if(priorMotion!==signature){
  priorMotion=signature;
  const button=(id,label,key,icon)=>{
   const b=$(id);b.querySelector('span').textContent=label;b.querySelector('kbd').textContent=key;
   b.querySelector('use').setAttribute('href','#'+icon);b.title=label+' · '+key;
   b.setAttribute('aria-label',label)
  };
  button('wings',state.autoLand?'取消':wing?'降落':'喷射背包','F','wingIcon');
  button('vehicle',mode?'收起':board?'冲浪板':'滑板车','R',board?'surfer':'sko');
  button('jump',wing?'上升':second?'二段跳':'跳跃','空格','upIcon');
  $('mobility').hidden=!!state.ride;
  $('wings').classList.toggle('chosen',wing);
  $('vehicle').classList.toggle('chosen',!!mode);
  $('vehicle').hidden=wing||state.boat;
  $('jump').hidden=state.boat;
  $('descend').hidden=!wing;
  const cruise=wing||mode==='foil';
  lever10.hidden=!cruise;
  if(wing)button('descend',state.autoLand?'速降':'下降','Q','downIcon');
  lever10.setAttribute('aria-label',wing?'喷射背包调速':'冲浪板调速');
  $('brake10').setAttribute('aria-label',wing?'刹车悬停':'冲浪板刹车');
  $('hud').classList.toggle('air10',cruise);
  $('perspective').classList.toggle('on',preferThird());
  $('perspective').setAttribute('aria-pressed',String(preferThird()));
  $('speed').hidden=!(mode||state.boat);
  $('crosshair').hidden=preferThird()||!!state.ride;
 }
 if(wing||mode==='foil')speedControl10();
 if(mode||state.boat){
  const flag=wing?(state.autoLand?'降落中':flight.brake?'制动':state.climbing?'起飞':flight.avoiding?'近障':flight.boost?'极速':'飞行'):(state.boat?'皮艇':mode==='foil'?(SurfDrive10.ctrl.brake?'制动':SurfDrive10.ctrl.boost?'冲刺':'冲浪板'):transportNames[mode]);
  const vertical=wing?flight.vertical||0:0,descending=vertical<-.5;
  const label=descending&&!flight.brake?(flight.flare?'缓降':flight.boost||-vertical>61?'速降':state.autoLand?'降落中':'下降'):flag;
  const velocity=descending?'↓ '+Math.round(-vertical):wing&&vertical>.5&&state.speed<.44?'↑ '+Math.round(vertical):Math.round(state.speed);
  const now=label+'　'+(wing?'高度 '+max(0,Math.round(P.y))+' m　':'')+velocity+' m/s';
  if($('speed').textContent!==now)$('speed').textContent=now
 }
}
$('action').onclick=interact;
function location10(x,y,z){
  const floor104=CityWalk104.local(x,y,z);if(floor104)return floor104;
  const garden=partial9.woodlandGardens?.location(x,y,z);if(garden)return garden;
  const airside=partial9.airportOverlook?.location(x,y,z);if(airside)return airside;
  const field=partial9.meadowParks?.location(x,y,z);if(field)return field;
  const bank=partial9.shoreVenues?.location(x,y,z);if(bank)return bank;
  // A waiting passenger may stand a few metres across the ward boundary.
  // Prefer the local platform name over the district behind the sign.
  if(x>836&&x<2770&&z> -434&&z<1954){
     for(const s of RiverRide10.platforms)if(abs(s.y-y)<2.64&&hypot(x-s.x,z-s.z)<7.32)return 'T4 · '+s.name;
     for(const s of CoastRide10.platforms)if(abs(s.y-y)<2.64&&hypot(x-s.x,z-s.z)<7.32)return 'A3 · '+s.name;
     for(const s of Express10.stations)if(abs(s.y-y)<2.64&&hypot(x-s.x,z-s.z)<8.64)return '快线 · '+s.name
  }
  if(x>2234&&x<2646&&z>1924&&z<2164){
     if(abs(z-2054)<4.53&&x>2364&&x<2516&&abs(y-Azure10.SH)<2.57)return '蓝礁湾 · 25F 高廊';
     if(z>2137.9&&abs(abs(x-2440)-141)<27)return '蓝礁湾 · 海风露台';
     if(x>2391&&x<2489&&z>2017&&z<2138&&y<2.11)return '蓝礁湾 · 游艇港';
  }
  if(z< -2110&&z> -4682&&((x>2920&&x<5330)||(x< -4294&&x> -5380))){
     const site=LakeWalk100.sites[x>0?0:1];
     if(hypot(x-site.station.x,z-site.station.z)<13.4)return bySpot(site.end).name;
     if(site.sealed(x,z,3)||LakeLinks100.reserved(x,z,2.8))return site.name+' · 林间步道';
     const inLake=x>0?z< -2118:z> -3830&&z< -2741;
     if(inLake&&coast(x,z)>.02)return site.name
  }
  if(x>=-1265&&x<=-1103&&z>=-761&&z<=-671){
     const site=Grotto10.path.byX(x);
     if(abs(site.z-z)<10.4&&abs(site.y-y)<9.7)return abs(x+1178)<9?'潮声石窟 · 天光潭':'潮声石窟'
  }
  const district=Boroughs10.location(x,y,z);if(district)return district;
  const quarter=CivicQuarter10.location(x,y,z);if(quarter)return quarter;
  if(x>1824&&x<4890&&z>-502&&z<99)return z< -154?'双莓国际机场 · 飞行区':'双莓国际机场';
  if(x>848&&x<1356&&z>-418&&z< -39)return '晴川河畔';
  if(x>850&&x<1138&&z> -566&&z< -435)return '汐光集 · 榕岸夜街';
  if(x>-101&&x<-38&&z>85&&z<152)return '月澜湾观景酒店';
  if(Splash10.contains(x,z))return '月牙湾 · 潮汐水庭';
  if(x< -219&&x>-417&&z< -36&&z>-152){
    for(let a of Arcade10.lots){
      if(abs(x-a.x)>a.w/2+1||abs(z-a.z)>a.d/2+1)continue;
      for(let v of a.levels)if(abs(y-v.y)<1.082)return a.name+'　'+(v.n+1)+'F'
    }
    for(let a of Arcade10.stores){
      if(abs(x-a.x)>a.w/2+.61||abs(z-a.z)>a.d/2+.53)continue;
      if(a.id==='bread10')return a.name+'　'+(1+max(0,Arcade10.pastryFloors.findIndex(h=>abs(h-y)<.54)))+'F';
      return a.name+(y>7?'　2F':'')
    }
    return y>6.21&&y<8.869?'岚湾里 · 空中市廊':'岚湾里'
  }
  if(x> -230&&x< -214&&z> -57&&z<3)return '拂水桥';
  if(x>742&&x<938&&z< -792&&z> -931){
    for(let k of ['lakeGlass10','lakeHide10','lakeSail10','lakeTable10']){
      const e=entries[k];if(e&&abs(x-e[0])<18&&abs(z-e[1])<15.66)return bySpot(k).name.split('·').at(-1).trim()
    }
    return coast(x,z)>0?'星湾湖':'星湾里'
  }
  if(x>692&&x<1264&&z< -827&&z> -1317&&coast(x,z)>0)return '星湾湖';
  if(y>14.4&&x>-72&&x< -20&&z> -103&&z< -56)return '湾心酒店';
  if(x>32&&x<118&&z< -289&&z> -349&&y>2.26)return '潮汐商场　'+clamp(1+Math.round((y-1.9)/5.5),1,13)+'F';
  if(x> -345&&x< -200&&z< -244&&z> -366)return '岩木温泉旅馆';
  if(x>265&&x<447&&z<-510&&z> -661)return '海镜大酒店';
  return ''
}
function discover(){
 let underground=game.subsea();state.nearest=null;let score=Infinity;
 if(Trips.active){$('action').hidden=true;$('ride').hidden=true;return}
 if(!state.ride&&!state.boat&&!dialogueNPC&&!state.airborne&&state.travel!=='wing'){
  if(state.nav==='@line10')Connections10.update();
  const streetAction=Boroughs10.forPlayer();
  if(streetAction){
     const d=hypot(streetAction.x-P.x,streetAction.z-P.z,streetAction.y-P.y);
     if(d<=streetAction.range&&Interaction10.street(streetAction)){
        streetAction.reach10=Interaction10.street;
        score=d-streetAction.weight;state.nearest=streetAction
     }
  }
  for(let a of acts){
   if(abs(a.x-P.x)>a.range||abs(a.z-P.z)>a.range||abs(a.y-P.y)>a.range)continue;
   if(a.when&&!a.when())continue;
   let d=hypot(a.x-P.x,a.z-P.z,a.y-P.y);
   if(d<=a.range&&d-(a.weight||0)<score&&(!a.reach10||a.reach10(a))){score=d-(a.weight||0);state.nearest=a}
  }
 }
 if(!state.ride&&!state.boat&&!underground&&state.travel!=='wing'&&!state.airborne){
  if(state.nav==='pin'&&customSpot&&rangeOf(customSpot)<2.5){state.nav='';toast('到达自选落点',1.8)}
  for(let p of spots){
   if(p.id!==state.nav&&(!village.includes(p.id)||state.seen.has(p.id)))continue;
   if(p.id==='lounge'||p.id==='suite'||p.id==='zip'||p.id==='paddle')continue;
   if(rangeOf(p)<p.r&&(!p.level||abs(p.level-P.y)<1.16)&&(!['A','D','F'].includes(p.id)||P.y<3.6)){
    if(village.includes(p.id)&&!state.seen.has(p.id))stamp(p.id);
    if(state.nav===p.id){toast('到达'+p.name+' · '+p.desc,4);state.nav=''}
   }
  }
 }
 const pointAt=Shopfront10.point();
 if(pointAt)state.nearest=pointAt;
 if(state.nav==='@line10'&&!state.modal&&!dialogueNPC)state.nearest=Connections10.action()||state.nearest;
 const near=state.nearest,visible=!!(near||state.boat)&&!state.ride&&!state.modal&&!dialogueNPC;
 $('action').hidden=!visible;
 if(visible){const str=state.boat?'下艇':typeof near.label==='function'?near.label():near.label;if($('action').lastElementChild.textContent!==str)$('action').lastElementChild.textContent=str}
 $('ride').hidden=!state.ride;
 if(state.ride)$('ride').textContent=state.ride.label+'　·　'+Math.ceil(state.ride.seconds-state.ride.t)+' 秒'
}
const compassNames=['北','东北','东','东南','南','西南','西','西北'];
let chartTime9=0;
function updateHUD(tm){
 if((state.modal==='map'||state.modal==='city104')&&tm-chartTime9>300){
   if(state.modal==='map'&&$('atlas'))plotMap($('atlas'),true);
   CityWalk104.refresh();chartTime9=tm
 }
 if(tm>state.noticeUntil)$('toast').classList.remove('up');
 if(!state.hud)return;
 mobilityHUD();
 if(tm-miniTime>95){
  miniTime=tm;plotMap($('mini'),false);
  if((state.boat||state.travel)||(hintTime&&tm>=hintTime)){$('guide').hidden=$('touchguide').hidden=true}
  let closest=Infinity,nearby=null;
  for(let p of spots){
     if(p.id==='suite'||p.id==='lounge'||p.level&&abs(P.y-p.level)>=1.29)continue;
     const dx=p.x-P.x,dz=p.z-P.z;
     if(dx*dx+dz*dz>closest*closest)continue;
     const d=rangeOf(p);if(d<closest){closest=d;nearby=p}
  }
  const room9=Resort9.roomHere(),home9=Land9.containing(P.x,P.z)?.p;
  const live=location10(P.x,P.y,P.z);
  const area=room9?civicSpec.hotels[room9.id].name+' '+room9.code:home9?(home9.blueprint?.name||home9.id+' · '+civicSpec.build[home9.kind].name):Trips.active?Trips.active.title:state.travel==='wing'?'岛屿上空':live?live:game.subsea()?(P.z<-10?'海底长阶':P.z<0?'地下影院':'海底卧室'):
   (nearby&&closest<max(9,nearby.r)?nearby.name:abs(P.x)<53&&P.z>-32&&P.z<83?'月牙湾':coast(P.x,P.z)>5?'外潟湖':P.z< -225&&abs(P.x)<169?'中央港':P.x< -300?'草莓岛':P.x>862&&P.z< -418&&P.z> -616?'汐光集':P.x>446&&P.z< -212&&P.z> -812?'榕荫里':P.x<0?'草莓岬':'蓝莓岸');
  if($('region').textContent!==area)$('region').textContent=area;
  let angle=((Math.round(P.yaw/rad)%360)+360)%360;
  const heading=compassNames[Math.round(angle/45)%8]+'　'+angle+'°　'+(state.boat?'划艇':state.swim?'游泳':IslandClock.name());
  if($('compass').textContent!==heading)$('compass').textContent=heading
 }
 const goal=navTarget(),el=$('navPoint');el.hidden=!goal;
 if(goal){
  let a=shortAngle(bearing(goal.x,goal.z)-P.yaw),d=rangeOf(goal),b=Math.atan(Math.tan(cam.fov*rad*.5)*cam.aspect);
  el.className='waypoint';
  const routeText=(a<-.8*b?'◀　':'')+goal.name+' · '+Math.round(d)+' m'+(a>.8*b?'　▶':'');
  if(el.textContent!==routeText)el.textContent=routeText;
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
// Match fogged distant objects to the sea under the view centre. The
// terrain interpolates per ray. Railings, buildings and tree impostors use
// the engine fog colour so they cannot remain bright through distant haze.
const aerialFog10=(()=>{
 const forward=new V(),base=new T.Color(),deep=new T.Color(),twilight=new T.Color();
 function tint(a,b,c,u){return a*u.x+b*u.y+c*u.z}
 return (y)=>{
    if(y<=64||y>=2580)return;
    const S=R8.smooth,alpha=S(64,195,y)*(1-S(1120,2580,y));
    cam.getWorldDirection(forward);
    const v=solar9.value,u=duskMix.value,k=S(.01,1,nightMix.value),mid=midnight9.value;
    const length=hypot(forward.x,forward.z)*hypot(v.x,v.z);
    const dot=(forward.x*v.x+forward.z*v.z)/max(.021,length);
    const along=(.5+.5*dot)**2,s=1-along;
    base.setRGB(.76+.16*along,.855+.076*along,.937-.012*along);
    const red=tint(.743*s+along,.444*s+.815*along,.701*s+.996*along,u);
    const green=tint(.493*s+.68*along,.336*s+.495*along,.546*s+.705*along,u);
    const blue=tint(.645*s+.605*along,.585*s+.574*along,.558*s+.462*along,u);
    base.lerp(twilight.setRGB(red,green,blue),k).lerp(twilight.setRGB(.169,.228,.348),mid);
    deep.setRGB(.357,.582,.713);
    deep.lerp(twilight.setRGB(tint(.66,.342,.56,u),tint(.361,.209,.354,u),tint(.492,.389,.304,u)),k);
    deep.lerp(twilight.setRGB(.051,.091,.164),mid);
    const limit=min(6200,3730+max(0,y-312)*4.3);
    base.lerp(deep,1-Math.exp(-10*max(0,y/limit-.007)));
    // Direct-to-canvas fog is converted to the output colour space by Three.
    if(!optics.quality())base.convertSRGBToLinear();
    scene.fog.color.lerp(base,alpha);
    const density=.000464-.000133*S(139,638,y);
    scene.fog.density+=(min(density,scene.fog.density)-scene.fog.density)*alpha
 }
})();
function lighting(t,dt){
 const inside=game.subsea(),shelter=Shelter10.advance(dt);
 IslandClock.light(t);
 EstuaryFlow10.update(t);
 const night=state.night,hue=duskMix.value,deep=state.midnight;
 const rose=night*hue.x,indigo=night*hue.y;
 sun.color.setRGB(1,.872-.517*night-.063*rose-.116*indigo,.692-.56*night+.113*rose+.147*indigo);
 sun.intensity=4.79-night*1.6-.27*rose-.68*indigo;hemi.intensity=1.36-night*.57+.088*rose+.017*indigo;
 hemi.color.setRGB(.784-.39*night+.171*rose+.127*indigo,.901-.44*night-.037*rose-.102*indigo,1.-.18*night+.123*rose+.217*indigo);
 hemi.groundColor.setRGB(.741-.35*night+.099*rose,.628-.37*night+.009*rose-.062*indigo,.484-.18*night+.094*rose+.185*indigo);
 sun.color.lerp(IslandClock.moonlight,deep);
 hemi.color.lerp(IslandClock.cobalt,deep);hemi.groundColor.lerp(IslandClock.navy,deep);
 const afterglow=R8.smooth(.009,.156,solar9.value.y);
 sun.intensity=sun.intensity*(1-deep)*(.084+.916*afterglow)+.596*deep;
 hemi.intensity=hemi.intensity*(1-deep)+.91*deep+.24*(1-afterglow)*(1-deep);
 lights.visible=night>.01;fairy.opacity=night;torch.intensity=inside?2:night*.28+deep*3.29;torch.position.set(P.x,P.y+2.5,P.z);
 scene.fog.color.setRGB(.69-night*.19+.19*rose-.023*indigo,.865-night*.50-.032*rose-.148*indigo,.914-night*.595+.179*rose+.189*indigo);
 scene.fog.color.lerp(IslandClock.mist,deep);
 const altitude=R8.smooth(510,1750,cam.position.y);
 scene.fog.density=inside?.0007:((.00146-.00091*clamp((cam.position.y-14)/144,0,1))*(1.-altitude)+min(.000132,.209/max(1400,cam.position.y))*altitude)*(1-.731*shelter);
 if(!inside)aerialFog10(cam.position.y);
 partial9.passRoad?.adapt(cam.position);
 if(altitude>0)sea.scale.setScalar(1.+altitude*max(.7,cam.position.y/1605));else sea.scale.set(1,1,1);
 partial9.foley?.update();
}
let lastTime=0,resFactor=1,measured=0,frameBudget=0;
let slowPeriods10=0,fastPeriods10=0,lastResize10=-5000;
function resize(){
 let w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.fov=glassLens.ordinary();cam.updateProjectionMatrix();
 let ultra=fxPreference==='ultra',high=fxPreference==='high',low=fxPreference==='light';
 const native=devicePixelRatio||1,pixelCap=ultra?8294400:high?4032000:low?990000:2060000;
 ren.setPixelRatio(min(ultra?max(1.275,native):native,ultra?2.5:high?2:low?1.2:1.7,sqrt(pixelCap/(w*h)))*resFactor);
 ren.setSize(w,h,false)
}
graphicsGate10.pause=clearKeys;
graphicsGate10.resume=()=>{
 lastTime=0;ren.shadowMap.needsUpdate=true;optics.reset();resize()
};
// While another game opens on this computer, leave time for the
// driver's shader reflection. Keep input, physics, room updates and the
// HUD live. A change of viewpoint or an action always draws immediately.
const idleView103={last:0,pos:new V(),q:new T.Quaternion(),fov:0};
function shareGraphics103(tm){
 const a=idleView103;
 const idle=NET&&state.joined&&!state.peer&&tm<state.localLoadUntil&&
    !state.modal&&!Trips.active&&!state.ride&&!state.boat&&!state.travel&&!state.airborne&&
    !dialogueNPC&&!keys.size&&mouseId===null&&stickId===null&&state.speed<.02&&state.hud;
 if(!idle){a.last=0;return false}
 if(a.last&&tm-a.last<68&&a.pos.distanceToSquared(cam.position)<.00044&&
    1-abs(a.q.dot(cam.quaternion))<.000002&&abs(a.fov-cam.fov)<.055)return true;
 a.last=tm;a.pos.copy(cam.position);a.q.copy(cam.quaternion);a.fov=cam.fov;
 return false
}
function run(tm){
 const elapsed=lastTime?(tm-lastTime)/1000:.016,dt=clamp(elapsed,0,.16);lastTime=tm;
 if(!document.hidden&&!graphicsGate10.pending){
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
 if(!state.modal||state.modal==='camera'||state.modal==='sky'||state.modal==='preview'||ren.info.render.frame===0){
   if(!shareGraphics103(tm)){optics.frame();Trips.afterFrame()}
 }
 if(elapsed>0&&elapsed<.65&&!state.modal){
  measured++;frameBudget+=min(elapsed,.081);
  if(measured>=45){
    const mean=frameBudget/measured;
    slowPeriods10=mean>.0325?slowPeriods10+1:0;
    fastPeriods10=mean<.018?fastPeriods10+1:0;
    if(fxPreference==='auto'&&tm-lastResize10>3300){
      let target=resFactor;
      if((slowPeriods10>=2||mean>.049)&&resFactor>.65)target=max(.65,resFactor>.9?.854:.724);
      if((slowPeriods10>=2||mean>.049)&&resFactor<.74)target=.65;
      if(fastPeriods10>=5&&resFactor<1)target=resFactor<.8?.854:1;
      if(target!==resFactor){
         resFactor=target;lastResize10=tm;slowPeriods10=fastPeriods10=0;resize()
      }
    }
    measured=0;frameBudget=0
  }
 }
 }
 requestAnimationFrame(run)
}
window.addEventListener('resize',resize);
$('arrivalState10').textContent='正在准备水面、树影和室内灯光…';
await WindowSet103.prepareRoom();
optics.prime();
Stage10.start();
const launchQuality10=fxPreference;
packScene9.finish();
resize();place(1.523,-23.619,PI-(innerHeight>innerWidth?.367:.18),-.089);
Promise.all([...mapLoad,Citizen.init()]).then(async()=>{
while(graphicsGate10.pending)await graphicsGate10.pending;
startup10.changed=null;
if(fxPreference!==launchQuality10)resize();
Trips.init();Lookout.show();startup10('',100);$('loading').hidden=true;document.body.dataset.ready='true';network();
requestAnimationFrame(run);
});
