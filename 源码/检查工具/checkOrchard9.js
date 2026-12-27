(()=>{
 // check.cjs runs this expression synchronously on its disposable page.
 // Pause ambient simulation during warps, without advancing account time.
 const o=Orchard9,failed=[],services=[],browsed=[],awards=[],photos=[],arrivals=[];
 let cases=0,solids=0,land=0,triangles=0,peak=0,slope=0,edge=0,shoulder=0,steps=0,reject=false;
 function check(ok,label,...info){cases++;if(!ok&&failed.length<20)failed.push([label,...info])}
 const y=(x,z)=>max(groundY(x,z),o.height(x,z));
 function outside(x,z){check(o.height(x,z)===-100,'outside',x,z)}
 function terrain(){
  check(partial9.orchard===o,'registration');
  for(const [x,z,w,d,a,lo,hi] of architecture.solids){
   if(!o.contains(x,z))continue;
   const c=abs(cos(a*rad)),s=abs(sin(a*rad)),u=(w*c+d*s)/2,v=(w*s+d*c)/2;
   check(x-u>=155&&x+u<=755&&z-v>=-1410&&z+v<=-1140&&coast(x,z)<=-14&&Number.isFinite(hi+lo),'body',x,z,w,d);
   solids++
  }
  for(const p of [[0,0],[380,-1136],[380,-1420],[776,-1280],[85,-1265]])outside(...p);
  for(let x=155;x<=755;x+=2){
   outside(x,-1410.001);outside(x,-1139.999);
   for(let z=-1410;z<=-1140;z+=2){
    if(x===155){outside(154.999,z);outside(755.001,z)}
    const h=o.height(x,z),m=o.mask(x,z,.24),c=o.clear(x,z),g=groundY(x,z),a=max(g,h);
    check(Number.isFinite(h+m+c+a)&&m>=h-.00001&&c>=h-.00001,'height, mask, clearance',x,z,h,m,c);
    if(x===155||x===755||z===-1410||z===-1140)edge=max(edge,a-g);
    if(h===-100)continue;
    check(coast(x,z)<=-13.9999,'shore buffer',x,z);
    land++;peak=max(peak,h);shoulder=max(shoulder,m-a);
    if(land%173===1){
     const want=max(h,o.height(x+.24,z),o.height(x-.24,z),o.height(x,z+.24),o.height(x,z-.24));
     check(abs(m-o.mask(x,z))<=.001&&m>=want-.001,'mask radius',x,z);
     check(surfaceAt(x,z,a)>=a-.0001&&airspace.clearance(x,z)>=c+1.314,'engine integration',x,z)
    }
    // Sample both sides of the diagonal, on the higher of turf and orchard.
    if(x<755&&z< -1140)for(const q of [.5,1.5]){
     const u=x+q,v=z+2-q,h0=o.height(u,v);if(h0===-100)continue;
     const grade=2*hypot(y(u+.25,v)-y(u-.25,v),y(u,v+.25)-y(u,v-.25));
     slope=max(slope,grade);triangles++;
     check(grade<=.601&&o.clear(u,v)>=h0-.00001&&o.mask(u,v,.24)>=h0-.00001,'triangle',u,v,h0,grade)
    }
   }
  }
  check(land&&triangles&&solids&&peak>1.622&&edge<=stepLimit&&shoulder<=.455,'terrain',land,triangles,solids,peak,edge,shoulder)
 }
 function access(){
  place(380,-1140,0,0,1.68);check(abs(surfaceAt(P.x,P.z,P.y)-P.y)<.02,'south connection');
  keys.add('KeyW');
  while(P.z> -1182&&steps++<480){
   seek(1/60);
   check(Number.isFinite(P.y)&&!state.swim&&abs(P.x-380)<.01&&!blocked(P.x,P.z,P.y),'entrance',P.x,P.y,P.z)
  }
  clearKeys();check(P.z<=-1182,'northward walk',P.z);
  for(const id of ['Market','Pick','Look','Kids','Kitchen','Village'])check(!!entries['orchard'+id],'missing point',id);
  for(const id of Object.keys(entries).filter(k=>k.startsWith('orchard'))){
   const seats=[];
   for(const seat of [0,1]){
    state.seat=seat;
    check(Trips.placeList[id]&&warpSite(id,seat)&&warpTo(id,{silent:true}),'warp',id,seat);
    for(let n=0;n<8;n++)seek(1/60);
    check(!state.swim&&!blocked(P.x,P.z,P.y)&&abs(surfaceAt(P.x,P.z,P.y)-P.y)<.26,'arrival',id,seat,P.x,P.y,P.z);
    seats.push({...P})
   }
   state.peer=seats[0];const second=warpSite(id,1);state.peer=null;
   check(second&&hypot(second.x-seats[0].x,second.z-seats[0].z)>1.2,'peer spacing',id);arrivals.push(id)
  }
  state.seat=0;
  for(const [x,z,id,key] of [[369.321,-1211.35,'orchardPicnic','berry'],[390.679,-1211.35,'orchardProduce','fish'],
       [369.321,-1220.196,'orchardBakery','loaf'],[390.679,-1220.196,'orchardSoap','soap']]){
    place(x,z,0,-.2,surfaceAt(x,z,6.848));discover();state.nearest?.fn();
    check(browsed.at(-1)===id+'/'+key,'counter selection',id,browsed.at(-1))
  }
  check(browsed.length===4&&!services.length,'no catalogue at counter');
  for(const label of ['农贸集市 · 买食材篮','田野小铺 · 买野餐篮','面包坊 · 下午茶','手作间 · 海盐皂']){
   const a=acts.find(v=>o.contains(v.x,v.z)&&v.label===label);
   check(!!a,'vendor',label);a?.fn()
  }
  check(services.join(',')==='farmers,market,bakery,craft','service routing',services)
 }
 function advance(n){for(let i=0;i<n&&Trips.active;i++)Trips.tick(1/60)}
 function start(id){
  check(Trips.play(id),'play',id);
  if(id==='orchardKitchen')$('choice0')?.onclick();
  const s=Trips.active;
  if(s?.kind!==id)throw Error('Missing session '+id);
  return s
 }
 function finish(id){
  if(Trips.active)Trips.leave(true);
  const p=entries[id];
  check(!Trips.active&&!state.ride&&!keys.size&&$('experience').hidden&&hypot(P.x-p[0],P.z-p[1])<4&&!blocked(P.x,P.z,P.y),'exit',id)
 }
 function activities(){
  let s=start('orchardKitchen');Trips.press('KeyE');check(!s.count,'cold jam');
  for(let n=0;n<900&&!s.done;n++){
   advance(1);const h=.5-.5*cos(s.phase);if(h>.64&&h<.71)Trips.press('KeyE')
  }
  check(s.done&&s.count===3,'three jars',s.count);finish(s.kind);
  s=start('orchardKids');Trips.press('KeyE');advance(481);const mid=s.angle;advance(490);
  check(s.done&&mid>3&&mid<3.3&&abs(s.angle-TAU)<.001,'garden train',mid,s.angle);finish(s.kind);
  s=start('orchardLook');advance(1);s.lens();const wide=cam.fov;
  Trips.press('KeyQ');s.lens();check(cam.fov<42&&cam.fov<wide,'telescope',wide,cam.fov);
  Trips.press('KeyE');check(photos.length===1,'souvenir');finish(s.kind)
 }
 function picking(){
  const id='orchardPick';
  let s=start(id);advance(66);
  // Use the session's projection and tap handler with portrait dimensions.
  // The Playwright version separately drives a real touchscreen viewport.
  const props=['innerWidth','innerHeight'].map(k=>Object.getOwnPropertyDescriptor(window,k));
  const aspect=cam.aspect;
  try{
   if(props.every(p=>p?.configurable)){
    Object.defineProperties(window,{innerWidth:{value:393,configurable:true},innerHeight:{value:812,configurable:true}})
   }
   cam.aspect=innerWidth/innerHeight;s.lens();
   const p=s.fruit.filter(f=>f.ripe&&f.type===s.want).map(f=>f.node.getWorldPosition(new V()).project(cam))
    .find(v=>max(abs(v.x),abs(v.y),abs(v.z))<1);
   check(!!p,'ripe fruit in view');if(p)s.tap(p.x,p.y);advance(72);
   check(s.count===1&&!s.done&&!awards.length,'projected tap',s.count)
  }finally{
   cam.aspect=aspect;
   if(props.every(p=>p?.configurable))Object.defineProperties(window,{innerWidth:props[0],innerHeight:props[1]})
  }
  keyDown({code:'Escape'});check(!Trips.active,'Escape during picking');finish(id);
  for(const failure of [false,true]){
   reject=failure;s=start(id);advance(6);
   const before=awards.length;
   for(let i=-1;i<6;i++){
    for(let j=0;j<s.fruit.length;j++){
     const f=s.fruit[s.index];
     if(!f.picked&&(f.ripe&&f.type===s.want)===(i>=0))break;
     Trips.press('KeyD')
    }
    Trips.press('KeyE');advance(72);
    check(s.count===i+1&&s.done===(i===5)&&!s.busy&&awards.length===before+(i===5?1:0),'pick',failure,i,s.count)
   }
   advance(90);
   check(awards.length===before+1&&awards[before]==='harvest','single redemption',failure);
   if(failure)check(s.report.includes('未确认'),'award failure',s.report);
   finish(id)
  }
 }
 // No synchronous suite can suspend an unrelated running trip safely.
 if(Trips.active||document.pointerLockElement)return JSON.stringify({cases,failed:[['page must be idle']]});
 const prior={state:{...state},p:{...P},flight:{...flight},cam:cam.clone(false),keys:[...keys],stick:{...stick},
  focus:document.activeElement,scroll:$('sheet').scrollTop,ticks:ticks.slice(),
  motion:[accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip,forcedView,miniTime,highSpeed,stickId,mouseId,dialogueNPC]};
 const undo=[];
 function swap(obj,key,value){const old=obj[key];undo.push(()=>obj[key]=old);obj[key]=value}
 function preserve(el,content){
  const attrs=Array.from(el.attributes,a=>[a.name,a.value]),nodes=content?[...el.childNodes]:null;
  undo.push(()=>{
   for(const k of el.getAttributeNames())el.removeAttribute(k);
   for(const [k,v] of attrs)el.setAttribute(k,v);
   if(nodes)el.replaceChildren(...nodes)
  })
 }
 try{
  for(const k of ['hud','experience','tripProgress','sheet','shade','dialogue','action','ride','knob'])preserve($(k));
  for(const k of ['sessionTitle','sessionData','sessionHint','sessionButtons','toast','heading','content'])preserve($(k),true);
  preserve($('action').lastElementChild,true);preserve($('tripProgress').firstElementChild);preserve(document.body);
  const idle=()=>{};
  swap(sound,'enabled',false);swap(game,'cancelRace',idle);swap(Lookout,'dismiss',idle);
  swap(optics,'reset',idle);swap(optics,'focus',idle);swap(Trips,'snapshot',k=>photos.push(k));swap(Trips,'store',idle);
  swap(Life9,'service',k=>services.push('unexpected:'+k));
  swap(Life9,'open',(pg,id)=>services.push(pg==='service'?id:'unexpected:'+pg));
  swap(partial9,'shopfront',Object.create(partial9.shopfront||null,{browse:{value:(id,key)=>browsed.push(id+'/'+key)}}));
  // Throw before the await so the same failure handler can be checked synchronously.
  swap(Life9,'award',k=>{awards.push(k);if(reject)throw Error('offline');return Promise.resolve(true)});
  ticks.length=0;clearKeys();dialogueNPC=null;
  Object.assign(state,{started:true,joined:false,peer:null,seat:0,modal:'',ride:null,full:false,seen:new Set(state.seen)});
  terrain();access();activities();picking()
 }catch(err){check(false,'exception',String(err.stack||err))}
 finally{
  try{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet()}catch(err){check(false,'exit',String(err))}
  for(const restore of undo.reverse())restore();
  ticks.splice(0,ticks.length,...prior.ticks);keys.clear();for(const k of prior.keys)keys.add(k);
  for(const k of Object.keys(state))if(!Object.hasOwn(prior.state,k))delete state[k];
  Object.assign(stick,prior.stick);Object.assign(state,prior.state);Object.assign(P,prior.p);Object.assign(flight,prior.flight);cam.copy(prior.cam,false);
  [accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip,forcedView,miniTime,highSpeed,stickId,mouseId,dialogueNPC]=prior.motion;
  $('sheet').scrollTop=prior.scroll;if(prior.focus===document.body)canv.blur();else prior.focus?.focus({preventScroll:true})
 }
 return JSON.stringify({cases,failed,land,triangles,solids,peak,slope,edge,shoulder,steps,arrivals,services,browsed,awards,photos})
})()
