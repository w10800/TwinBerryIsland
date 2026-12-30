// Sessions belong to the running world. A single, explicit teardown path restores
// the free camera, player bodies and key state after a warp, completed run or exit.
const Trips=(()=>{
 const list=[
 ['cable','穿林缆车','三站换乘','从潭边上车，先到水幕厅，再换乘到云顶。坐完任意一段即可盖章。'],
 ['hall','水幕厅','双人沙盘','走到落水幕后的立体岛图旁。各选一站，看两条发光的路线，约定下一处会合点。'],
 ['cave','瀑后洞河','提灯探洞','选明洞或暗洞。控制船和提灯，照亮三枚铜标开启取景窗。可中途互换角色。'],
 ['race','重力滑车','双线竞速','从 +44 米中站出发，自己转向、收速、选线。和同伴比快，或挑战同时冲线。'],
 ['peak','云顶观星台','观星与飞行','在穹顶里对准三颗星，带一张星图回家。露台上另有喷射背包起点。'],
 ['lodge','崖壁山居','六套可住的家','从住户电梯选楼层。进入房间后能休息、做早餐、调灯、拉帘、换照片。'],
 ['wheel','月牙湾摩天轮','双人茶舱','选择茶饮，在座舱里看落日。升到高处拍一张纪念照，或换外景看整座轮。'],
 ['coral','珊瑚观察站','拼礁识鱼','在船屋外的透明观察台拼合礁块，然后从水下观察窗找到相应的鱼。']
 ];
 const tours=[
 ['一起找路',['cable','hall','cave','wheel','lodge']],
 ['再比一圈',['race','cable','race','peak']],
 ['安静度假',['coral','lodge','wheel','peak']]
 ];
 const shortcuts={},receivers={},placeList={},extras={},handlers=[],sessionButtons=$('sessionButtons'),triggers=$('experience');
 let active=null,buttons=[],shot=null,stored=true,chosen='cable',joined='',lastRemote='',syncNow=0,serverDelta=null;
 const emptyBook=()=>({done:{},photos:[],flats:{},home:0,postcard:-1,stars:0,fish:0,tea:0,clock:0,race:{},southBeach:{}});
 const legacy='twinberry.journal8',adjustBook=new Set();
 let journalKey=legacy,personKey=0;
 const book={...emptyBook(),...openBook()};
 const gallery=()=>book.photos;
 function openBook(){
  try{let obj=JSON.parse(localStorage.getItem(journalKey)||'{}');return obj&&typeof obj==='object'?obj:{}}catch(_){return {}}
 }
 function store(){
   try{localStorage.setItem(journalKey,JSON.stringify(book));stored=true;return true}
   catch(_){if(stored)toast('本机存储空间不足，本次成果暂存在游戏里。');stored=false}
 }
 // A device-local album per resident. Keep the old visitor key so
 // opening the previous game never destroys a visitor's photo collection.
 function useResident(p){
   if(!Citizen.ready)return;
   const name=p.guest?legacy:'twinberry.journal9.'+(NET?'room.':'solo.')+p.id;
   const adopt=journalKey===legacy&&personKey===p.id&&!p.guest;
   personKey=p.id;
   if(name===journalKey)return;
   journalKey=name;
   if(adopt){
     if(store())try{localStorage.removeItem(legacy)}catch(_){}
   }else{
     const next=openBook();
     for(let k of Object.keys(book))delete book[k];
     Object.assign(book,emptyBook(),next)
   }
   shot=null;update();
   for(let fn of adjustBook)fn(book);
   for(let fn of snapshots)fn()
 }
 Citizen.on(useResident);
 function clock(){return serverDelta===null?state.time:performance.now()*.001+serverDelta}
 function sync(time,ping){
   const v=time+min(.089,ping*.00045)-performance.now()*.001;
   serverDelta=serverDelta===null||abs(v-serverDelta)>.28?v:serverDelta*.875+.125*v
 }
 function peer(){return state.joined&&state.peer?.trip?.kind?state.peer.trip:null}
 function count(){return list.filter(([id])=>book.done[id]).length}
 function update(){
   $('journalCount').textContent=count()+'/8';
   $('itinerary').title='旅行手记 · 双莓约会和云瀑八景 · '+count()+' 处已体验 · Y';
 }
 function finish(id,msg='',quiet=false){
   const found=list.find(([k])=>id===k);
   if(found&&!book.done[id]){
     book.done[id]=true;book.clock++;store();update();
     if(!quiet){chime();toast(count()===8?'八处旅程完成 · 今天的纪念留在家中':found[1]+'已点亮　'+count()+' / 8'+(msg?'　·　'+msg:''),3.3)}
   }else if(msg&&!quiet)toast(msg,2.35)
 }
 function point(id,title,x,y,z,yaw,pitch,desc='',r=4){
   entries[id]=[x,z,y,yaw,pitch];
   const poi=bySpot(id)||game.poi(id,title,x,z,desc||list.find(a=>a[0]===id)?.[3]||title,r);
   poi.level=y;
   if(!atlasOrder.includes(id))atlasOrder.push(id);
   placeList[id]={id,x,y,z,yaw,pitch};return poi
 }
 function arrive(id,opts={}){
   const entry=entries[id];if(!entry)return false;
   const [x,z,y,yaw,pitch]=entry;
   let safe=warpSite(id);
   if(!safe)safe=safeSite(x,z,y,false,2,state.peer);
   place(safe?.x??x,safe?.z??z,opts.yaw??yaw,opts.pitch??pitch,safe?.y??y);
   optics.reset();clearKeys();state.nav='';miniTime=-1000;
   return true
 }
 function menu(title,body,events={},type='island'){
  sheet(type,title,body);
  if(type==='island')$('sheet').classList.add('outing');
  for(let [id,fn] of Object.entries(events)){const el=$(id);if(el)el.onclick=fn}
 }
 function pick(title,note,items){
   menu(title,'<p class="outingNote">'+note+'</p><div class="outingRows">'+items.map(([name,help,fn,lit],i)=>'<button id="choice'+i+'" class="'+(lit?'selected':'')+'"><span><b>'+name+'</b><small>'+help+'</small></span><span>↗</span></button>').join('')+'</div>');
   items.forEach(([name,help,fn],i)=>$('choice'+i).onclick=()=>{closeSheet();fn()})
 }
 function show(id,travelGroup=null){
   if(state.full)return;
   if(state.modal==='itinerary'&&id===undefined){closeSheet();return}
   chosen=typeof id==='string'?id:(list.find(x=>!book.done[x[0]])||list[0])[0];
   const payload=peer();
   let label=payload?nameOf(payload.kind):'';
   const html=`<div class="journeyHead"><div><b>草莓岬 · 月牙湾 · 蓝莓岸</b><small>前往后按 E 互动，或选「开始玩」直接体验。</small></div><strong>${count()} / 8</strong></div>
   ${canJoin()?'<button class="principal" id="joinNow">加入'+peerNow()+' · '+label+'</button>':''}
   <div class="bayLinks103"><button id="cityLink104">城市导览 <span>找楼 · 叫车</span></button><button id="moonDatesLink">双莓约会 <span>四处惊喜</span></button>
   <button id="visitBayLink">月牙湾导览 <span>按楼层找</span></button>
   <button id="roadsLink103">道路漫游 <span>70 处</span></button></div>
   <div id="journeyCards">${list.map(([key,title,sub],i)=>'<button data-trip="'+key+'"><i>'+(book.done[key]?'✓':'0'+(i+1))+'</i><span><b>'+title+'</b><small>'+sub+'</small></span></button>').join('')}</div>
   <div id="journeyDetail"><div id="journeyText"></div><div class="row"><button id="tripWalk">指路</button><button id="tripWarp">前往</button><button class="principal" id="tripDo">开始玩　↗</button></div></div>
   <div class="journeyLinks"><button id="tripAlbum">纪念册 · ${book.photos.length}</button><button id="tripViews">实机取景</button><button id="tripRoutes">三条游线</button><button id="mountMap">全岛地图</button></div>`;
   sheet('itinerary','旅行手记',html);$('sheet').className='itinerary';
   function select(k){
    const item=list.find(x=>x[0]===k);if(!item)return;
    chosen=k;
    for(let b of document.querySelectorAll('[data-trip]')){
     let selected=b.dataset.trip===k;b.classList.toggle('focus',selected);b.setAttribute('aria-pressed',String(selected));
    }
    $('journeyText').textContent=item[3];
   }
   document.querySelectorAll('[data-trip]').forEach(el=>el.onclick=()=>select(el.dataset.trip));
   $('tripWalk').onclick=()=>navigateTo(chosen);
   $('tripWarp').onclick=()=>warpTo(chosen);
   $('tripDo').onclick=()=>play(chosen);
   $('mountMap').onclick=()=>showMap(chosen);
   $('tripAlbum').onclick=album;
   $('tripRoutes').onclick=routes;
   $('moonDatesLink').onclick=()=>MoonDate103.browse();
   $('visitBayLink').onclick=()=>BayDirectory103.browse();
   $('cityLink104').onclick=()=>CityGuide104.open();
   $('roadsLink103').onclick=()=>RoadViews103.browse();
   $('tripViews').onclick=()=>Lookout.start();
   if($('joinNow'))$('joinNow').onclick=join;
   select(chosen)
 }
 function routes(){
  menu('三条游线','<p>点击沿途任意一站开始。完成后可从云瀑山手记再选下一站。</p>'+tours.map(([name,arr])=>'<h3>'+name+'</h3><div class="row">'+arr.map(id=>'<button data-dest="'+id+'">'+nameOf(id)+'</button>').join('')+'</div>').join(''));
  for(let b of document.querySelectorAll('[data-dest]'))b.onclick=()=>show(b.dataset.dest)
 }
 function play(id,guest=null){
   if(!shortcuts[id]||state.full)return false;
   if(!warpTo(id,{silent:true}))return false;
   shortcuts[id](guest);return true
 }
 function nameOf(k){
   if(k==='car104')return '琥珀电召车';
   if(k==='moonDate103')return MoonDate103.title(peer());
   if(k==='groveBird10')return partial9.woodlandGardens?.invite(peer())?.title||'林间观鸟';
   if(k==='meadowSport10'||k==='meadowPicnic10'){
      const field=partial9.meadowParks?.byId.get('meadowG'+String(peer()?.route||0).padStart(2,'0'));
      return field?.title||(k==='meadowSport10'?'林野运动场':'林间双人游')
   }
   if(k==='jadeIncline10')return '东湾 · 听岚斜梯';if(k==='pearlCruise10')return '栖光号 · 环岛游船';if(k==='passRoad10')return 'M1 云脊号';if(k==='karst10')return '云瀑地下河';if(k==='riverRide10')return 'T4 银帆线';if(k==='coastRide10')return 'A3 海风号';if(k==='townLiner')return '城际观光接驳';if(k==='airportRail')return '晴川机场快线';if(k==='isletFerry10')return '离岛快艇';if(k==='airTour10')return '双莓航空观光航班';if(k==='lift10')return '观景电梯';if(k==='greenBus')return 'T3 榕岸电车';if(k==='blockPutt10')return '云石三洞推杆园';if(k==='skyCable')return '云瀑连山索道';if(k==='lantern')return '海上灯阵';if(k==='bus9')return '环岛班车';if(k==='harborFerry')return '双莓快船';if(k.startsWith('summit'))return ({summitRail:'山地列车',summitGlide:'高空滑翔',summitHike:'环山徒步',summitWatch:'临海悬廊'})[k]||'山间体验';if(k==='home')return '山居 · 同伴邀请';return list.find(a=>a[0]===k)?.[1]||'山间体验'}
 const snapshots=new Set();
 function snapshot(label,cb=()=>{}){
   shot={label,cb,full:active?.kind==='moonDate103'||active?.wholeFrame===true}
 }
 // Mount tall prints in a paper mat on the fixed landscape frames. The
 // file saved in the journal retains the entire view on the taking device.
 function mountPhoto(img,ratio){
   const w=img.naturalWidth,h=img.naturalHeight;
   if(!(w&&h)||Math.abs(w/h-ratio)<.018)return img;
   const c=document.createElement('canvas');
   c.width=720;c.height=Math.round(c.width/ratio);
   const k=.953*min(c.width/w,c.height/h),x=(c.width-w*k)/2,y=(c.height-h*k)/2;
   const g=c.getContext('2d');
   g.fillStyle='#eee2c9';g.fillRect(0,0,c.width,c.height);
   g.strokeStyle='#ac9272';g.strokeRect(x-2,y-2,w*k+4,h*k+4);
   g.drawImage(img,x,y,w*k,h*k);return c
 }
 function afterFrame(){
   if(!shot)return;let job=shot;shot=null;
   const buffer=document.createElement('canvas'),width=canv.width,height=canv.height;
   if(job.full){
      const scale=min(1,900/max(width,height));
      buffer.width=Math.max(1,Math.round(width*scale));buffer.height=Math.max(1,Math.round(height*scale));
      buffer.getContext('2d').drawImage(canv,0,0,buffer.width,buffer.height)
   }else{
      buffer.width=720;buffer.height=405;
      const k=min(width/720,height/405);
      buffer.getContext('2d').drawImage(canv,(width-720*k)/2,(height-405*k)/2,720*k,405*k,0,0,720,405)
   }
   const v=buffer.toDataURL('image/jpeg',.882);
   keep(job.label,v);job.cb(v)
 }
 function keep(label,url){
   const d=new Date();book.photos.unshift({name:label,stamp:(d.getMonth()+1)+'月'+d.getDate()+'日',jpg:url});
   if(book.fixedPicture)book.postcard++;
   if(book.photos.length>10){
    if(book.postcard===10&&book.fixedPicture){book.photos.splice(9,1);book.postcard=9}
    else book.photos.length=10
   }
   if(!book.fixedPicture)book.postcard=0;
   store();for(let fn of snapshots)fn();
   const message=stored?'已收进纪念册':'设备空间不足，请在离开前下载';
   if(active?.notice)active.notice(message);else toast(label+' · '+message,2.4)
 }
 function album(latest=false){
   let pics=book.photos;
   menu('岛上纪念册',`<p>${count()} / 8 处旅程已点亮。${book.stars?'已记录 '+book.stars+' 组星图。':''}鱼类图鉴 ${[1,2,4].filter(n=>book.fish&n).length} / 3。本机最多保留十张。可以把一张固定在山居和摩天轮茶桌上。</p>
   <div class="stampGrid">${list.map(([id,title])=>'<span class="'+(book.done[id]?'lit':'')+'">'+(book.done[id]?'✓ ':'○ ')+title+'</span>').join('')}</div>
   ${partial9.woodlandGardens?.album()||''}
   ${pics.length?'<div id="journalPics">'+pics.map((p,i)=>'<button data-image="'+i+'"><img alt="游戏纪念照" src=""><span></span></button>').join('')+'</div>':'<p>在摩天轮、洞河、滑车、观星台或观察站留下第一份纪念。也能按 P 保存自己的风景。</p>'}<div class="row"><button id="backToTours">返回八处体验</button><button class="principal" id="fieldGuide">查看鱼类图鉴</button></div>`,{backToTours:()=>show(chosen),fieldGuide:Lagoon.catalogue});
   if(latest===true&&pics.length)requestAnimationFrame(()=>$('journalPics')?.scrollIntoView({block:'nearest'}));
   for(const b of document.querySelectorAll('[data-roost]'))b.onclick=()=>partial9.woodlandGardens.locate(+b.dataset.roost);
   for(let el of document.querySelectorAll('[data-image]')){
    let i=+el.dataset.image,p=pics[i];el.querySelector('span').textContent=(i===book.postcard?'已陈列 · ':'')+p.name;
    el.querySelector('img').src=p.jpg;el.onclick=()=>viewPhoto(i)
   }
 }
 function viewPhoto(i){
   const p=book.photos[i];
   menu('旅行记忆','<img id="bigPhoto" alt="纪念图"><p id="photoInfo"></p><div class="row"><button id="albumBack">返回</button><button id="exportPic">下载</button><button id="placePic" class="principal">放在家中</button></div>',{
    albumBack:album,
    exportPic:()=>{let link=document.createElement('a');link.download='双莓岛_'+p.name+'.jpg';link.href=p.jpg;link.click()},
    placePic:()=>{book.fixedPicture=!(i===book.postcard&&book.fixedPicture);book.postcard=book.fixedPicture?i:0;store();snapshots.forEach(f=>f());closeSheet();toast(book.fixedPicture?'已固定在照片墙和茶桌上':'改为展示最新一张纪念照')}
   });
   $('placePic').textContent=i===book.postcard&&book.fixedPicture?'改为展示最新':'固定在山居';
   $('bigPhoto').src=p.jpg;$('photoInfo').textContent=p.name+'　·　'+p.stamp
 }
 function panel(items){
   // On touch screens the held button can be removed before pointerup.
   for(let [key,,,style] of buttons)if(style==='hold'){
     const old=sessionButtons.querySelector('.hold.pressed[data-key="'+key+'"]');
     if(old){keys.delete(key);old.classList.remove('pressed')}
   }
   buttons=items;sessionButtons.replaceChildren();
   for(let row of items){
     let [key,title,fn,style]=row,b=document.createElement('button');
     b.dataset.key=key;b.className=style||'';
     const abbr=key.replace('Key','').replace('Space','空格').replace('Digit','');
     let k=document.createElement('kbd'),v=document.createElement('span');k.textContent=abbr;v.textContent=typeof title==='function'?title():title;
     b.append(k,v);row.element=b;
     if(style==='hold'){
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);b.classList.add('pressed')};
      b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>{keys.delete(key);b.classList.remove('pressed')}
     }else b.onclick=()=>press(key);
     sessionButtons.appendChild(b)
   }
 }
 function status(text,hint,progress){
   if(Scope104.ratio){
     const ratio=Scope104.ratio+'×';
     if(active?.kind==='forestGlass10')text=text?.replace(/^\d+×/,ratio);
     if(active?.kind==='azureScope104')text=text?.replace(/\d+°$/,ratio)
   }
   for(const [id,a] of [['sessionData',text],['sessionHint',hint]])if(a!=null&&$(id).textContent!==a)$(id).textContent=a;
   $('tripProgress').hidden=progress==null;
   if(progress!=null)$('tripProgress').firstElementChild.style.transform='scaleX('+clamp(progress,0,1)+')';
   for(let row of buttons)if(typeof row[1]==='function'){
    let name=row[1]();if(row.element.lastChild.textContent!==name)row.element.lastChild.textContent=name
   }
 }
 function begin(session){
   if(active)leave(true);
   if(state.modal)closeSheet();if(dialogueNPC)closeTalk();
   if(document.pointerLockElement)document.exitPointerLock();
   partial9.connections?.leaving(session);
   if(['bus9','greenBus','townLiner','coastRide10','riverRide10','pearlCruise10','jadeIncline10','karst10','passRoad10','airportRail','isletFerry10','harborFerry','summitRail','skyCable'].includes(session.kind))session.transferGoal=state.nav;
   const approach104=state.nearest;
   introDone();stopMotion();clearKeys();state.ride=null;state.boat=false;state.swim=false;state.travel='';state.nav='';state.nearest=null;
   game.cancelRace?.();$('toast').classList.remove('up');state.noticeUntil=0;
   session.origin={...P};active=session;Scope104.bind(session,approach104);
   active.t=0;active.pan=0;active.tilt=0;active.token=active.token||max(1,Math.round(clock()*1000)+state.seat);
   $('sessionTitle').textContent=session.title;
   document.body.dataset.activity=session.kind;
   $('hud').classList.add('inSession');$('hud').classList.toggle('usePad',!!session.pad);
   triggers.hidden=false;panel(session.buttons||[]);
   status('准备就绪','');session.enter?.();optics.reset();return session
 }
 function leave(silent=false,spot=null){
   if(!active)return;
   if(!silent&&!spot&&active.requestStop104){active.requestStop104();return}
   const previous=active;active=null;Scope104.release();buttons=[];delete document.body.dataset.activity;
   $('hud').classList.remove('inSession','usePad');
   triggers.hidden=true;sessionButtons.replaceChildren();clearKeys();state.localAvatar=false;stopMotion();
   previous.free?.(silent);
   let target=spot||previous.exit;
   if(typeof target==='function')target=target();
   if(typeof target==='string')arrive(target);
   else{let q=target||previous.origin;place(q.x,q.z,q.yaw,q.pitch,q.y)}
   const goal=previous.transferGoal;
   if(goal&&goal!==target&&(bySpot(goal)||goal==='pin'&&customSpot||goal==='peer'&&state.peer))state.nav=goal;
   partial9.connections?.arrived(previous);
   optics.reset();if(!silent&&previous.endMessage)toast(previous.endMessage)
 }
 function press(key){
  if(!active||state.modal)return;
  const row=buttons.find(v=>v[0]===key);
  if(row&&row[3]!=='hold'){Scope104.handleButton(active,row);row[2]?.(active)}
 }
 function key(e){
   const k=e.code;
   if(['KeyN','KeyB','KeyT','KeyI','KeyG','KeyH','KeyM','KeyP','KeyZ','KeyV','Slash','Tab'].includes(k))return false;
   if(!/^(Key|Arrow|Shift|Digit|Space)/.test(k))return false;
   e.preventDefault();
   if(!e.repeat){keys.add(k);press(k)}
   return true
 }
 function axis(){return {h:clamp(+keys.has('KeyD')-keys.has('KeyA')+stick.x,-1,1),v:clamp(+keys.has('KeyW')-keys.has('KeyS')-stick.y,-1,1)}}
 function look(u,v){
   if(!active)return;
   const gain=Scope104.gain();u*=gain;v*=gain;
   if(active.spin){active.spin(u,v);return}
   active.pan=clamp(active.pan+u,-PI,PI);active.tilt=clamp(active.tilt+v,-1.14,1.14);
 }
 function tick(dt){
   const s=active;if(!s)return;
   look((+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*1.42,(+keys.has('ArrowUp')-keys.has('ArrowDown'))*dt*.92);
   s.t+=dt;
   const input=axis();
   if(Scope104.ratio){const g=Scope104.gain();input.h*=g;input.v*=g}
   s.tick?.(dt,input);viewY=P.y
 }
 function camera(x,y,z,yaw,pitch,fov=63,bank=0){
  cam.position.set(x,y,z);
  cam.rotation.set(clamp(pitch,-1.49,1.49),-yaw,bank,'YXZ');
  cam.fov=innerWidth<innerHeight?min(89,fov+11):fov;
  cam.updateProjectionMatrix();cam.updateMatrixWorld();optics.focus(0,0)
 }
 function gaze(pos,lookAt,fov=60,bank=0){
  const d=new V().subVectors(lookAt,pos);
  camera(pos.x,pos.y,pos.z,Math.atan2(d.x,-d.z),Math.atan2(d.y,hypot(d.x,d.z)),fov,bank)
 }
 function lens(t,dt){state.localAvatar=false;active?.lens(t,dt);Scope104.apply(active)}
 function cast(t,dt){
   if(active?.cast)active.cast(t,dt);
   for(let h of handlers)h(t,dt);
 }
 function canJoin(){
  const p=peer();if(!p||!receivers[p.kind]||!(p.id>0)||p.done)return false;
  if(p.kind==='car104')return !!partial9.car104?.canJoin(p);
  if(p.kind==='moonDate103')return MoonDate103.invite(p);
  if(p.kind==='groveBird10')return !!partial9.woodlandGardens?.invite(p);
  if(p.kind==='home')return !!p.invite&&!p.lock&&Retreat.inside()?.id!==p.room;
  return true
 }
 function join(){
  const p=peer();if(!p||!canJoin()){toast('同伴已离开这段体验');return false}
  // Looking at an invitation must not drop a glider or disembark a rider.
  // Paid transport takes control only once the ticket has been issued.
  if(p.kind==='harborFerry'){receivers[p.kind](p);return true}
  if(active)leave(true);
  if(state.ride){const r=state.ride;state.ride=null;r.done?.()}
  state.boat=false;state.travel='';state.nav='';closeSheet();closeTalk();introDone();$('toast').classList.remove('up');receivers[p.kind](p);
  return true
 }
 function net(){return active?{kind:active.kind,id:active.token,...active.net?.()}:extras.net?.()||null}
 function together(s=active){const a=peer();return a&&s&&a.kind===s.kind&&a.id===s.token?a:null}
 function hiddenPeer(){return !!(active?.draw||active?.cab104&&together(active)||active?.kind==='moonDate103'||['cave','karst10','coral','peak','bus9'].includes(peer()?.kind)||peer()?.kind==='race')}
 function init(){
   $('itinerary').onclick=()=>show();$('exitTrip').onclick=()=>leave();update();
   for(let fn of snapshots)fn()
 }
 function seenRemote(){
   const p=peer();
   if(!p||p.kind==='home'&&!p.invite){lastRemote='';return}
   let stamp=p.kind+p.id;
   if(lastRemote!==stamp&&canJoin()&&!together()&&!state.modal&&!active)toast(peerNow()+'在'+nameOf(p.kind)+(touchMode?' · 打开旅行手记加入':' · 按 Y 加入'),3.6);
   if(together()&&lastRemote!==stamp&&/按 Y 加入|打开旅行手记加入/.test($('toast').textContent))$('toast').classList.remove('up');
   lastRemote=stamp;
   extras.sync?.(p)
 }
 return {get active(){return active},get stored(){return stored},list,shortcuts,receivers,placeList,extras,handlers,book,adjustBook,store,point,arrive,menu,pick,play,show,album,finish,snapshot,mountPhoto,keep,snapshots,afterFrame,begin,leave,panel,status,key,press,axis,look,tick,camera,gaze,lens,cast,net,clock,sync,peer,seenRemote,together,canJoin,join,init,hiddenPeer}
})();
