let miniTime=-1,selID='suite';
function navTarget(){
 if(state.nav===partial9.riverRun?.tag)return partial9.riverRun.target;
 if(state.nav==='@line10')return Connections10.target();
 let dest=state.nav==='peer'&&state.peer?{...state.peer,id:'peer',name:peerNow()}:bySpot(state.nav);
 if(state.nav==='pin')return customSpot;
 if(state.travel==='wing')return dest;
 let stair=stairTarget(state.nav);if(stair)return stair;
 if(dest&&['suite','lounge'].includes(dest.id)){
  if(!game.subsea())return {...dest,x:-5,z:-24,name:'海底入口'};
  if(P.z< -11.38)return {...dest,x:-5,z:-9.59,name:'沿楼梯下行'};
  if(dest.id==='suite')return {...dest,x:-5,z:3}
 }
 if(dest&&['peak','hall','race','middle','high'].includes(dest.id)){
   if(P.y<11)return {...dest,x:-164,z:-14.61,name:'先到穿林缆车山下站'};
   if(P.y>11&&P.y<41&&P.x< -148&&P.z< -29)return {...dest,x:-158.18,z:-31.45-Math.round((P.y-14)/6)*3.51-9.6,name:'乘梯到水幕公共层'};
   if(['peak','high'].includes(dest.id)&&P.y<74)return {...dest,x:-166.31,z:-51.31,name:'中站换乘上山'};
   if(['hall','race','middle'].includes(dest.id)&&P.y>=74)return {...dest,x:-148,z:-68.61,name:'上站乘缆车下山'};
   if(dest.id==='peak'&&P.y<81.9)return {...dest,x:-135.1,z:-71.785,name:'沿木阶到观星台'};
   if(dest.id==='hall'&&P.x< -147.43)return {...dest,x:-147.42,z:-59.03,name:'穿过岩门到水幕后'}
 }
 if(dest?.id==='coral'&&P.x>35&&P.z<26)return {...dest,x:33,z:31,name:'从船屋沿折桥向南'};
 return dest
}
function navigateTo(id){Connections10.cancel();state.nav=id;closeSheet();let target=navTarget();if(target)toast('跟随金色指引　·　'+target.name,2.3)}
function renderStamps(){
 const count=village.filter(k=>state.seen.has(k)).length;
 $('progress').textContent=count+' / '+village.length;
 $('dots').innerHTML=village.map(k=>'<i class="'+(state.seen.has(k)?'found':'')+'"></i>').join('')
}
function sheet(id,title,body){
 if(state.modal==='preview'&&id!=='preview')Land9.endPreview();
 if(document.pointerLockElement)document.exitPointerLock();clearKeys();closeTalk();state.modal=id;$('sheet').className=id==='map'?'atlas':'';
 $('heading').textContent=title;$('content').innerHTML=body;$('shade').hidden=false;$('sheet').scrollTop=0
}
function closeSheet(){if(state.modal==='preview')Land9.endPreview();state.modal='';$('shade').hidden=true;$('content').replaceChildren();canv.focus({preventScroll:true})}
function showMap(given){
 if(state.modal==='map'){closeSheet();return}
 if(state.modal==='build9'||state.full)return;
 Connections10.resetPreview();
 if(typeof given==='string'&&(bySpot(given)||given==='pin'&&customSpot))selID=given;
 else if(Connections10.active)selID=Connections10.active.plan.dest.id;
 else if(bySpot(state.nav)||state.nav==='pin'&&customSpot)selID=state.nav;
 else selID=state.travel==='wing'?'crestTop':state.midnight>.5?'peak':'mistLake';
 const {view,draw,fit,focus,viewOf,listed,category,departments}=Chart9;
 fit(given&&typeof given==='string'&&bySpot(given)?category(selID):'whole');
 sheet('map','全岛地图',`<div class="mapbody">
  <div id="plot">
   <div id="chartFrame"><canvas id="atlas" width="1440" height="960" aria-label="全岛地图，点选地标，拖动平移，空白处选落点"></canvas>
    <button id="overfly10" title="在空中查看两座岛"><svg class="ico" viewBox="0 0 24 24"><path d="M4 8l8-4 8 4-8 4-8-4Zm0 4 8 4 8-4M4 16l8 4 8-4"/></svg>航拍</button>
    <div id="chartButtons"><button id="closer" aria-label="放大地图">＋</button><button id="wider" aria-label="缩小地图">−</button>
    <button id="here9" aria-label="定位自己"><svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M1 12h4m14 0h4M12 1v4m0 14v4"/></svg></button>
    <button id="routeButton10" title="前往所选地点的公交与换乘路线"><svg class="ico" viewBox="0 0 24 24"><circle cx="5" cy="19" r="2.3"/><circle cx="19" cy="5" r="2.3"/><path d="M7.3 19H16a3.5 3.5 0 1 0 0-7H8a3.5 3.5 0 1 1 0-7h8.7"/></svg>路线</button></div></div>
   <div id="goal" aria-live="polite"></div><p id="moveError" hidden></p>
   <div id="goto" class="row"><button class="principal" id="warp"><svg class="ico"><use href="#flash"/></svg>立即传送</button><button id="targetGo">开始指引</button><button id="removePin">取消指引</button><button id="tryHere">体验</button></div>
   <div class="row" id="friends"><button id="joinPeer">传到同伴身边</button><button id="follow">跟随同伴</button></div>
  </div>
  <aside id="index9">
   <div id="find9"><input id="seek9" type="search" placeholder="搜索地点、活动或地块号…" maxlength="24" aria-label="搜索地点"><button id="all9">全岛</button></div>
   <div class="districts9">${departments.slice(1).map(([key,label])=>'<button data-zone="'+key+'">'+label+'</button>').join('')}</div>
   <div class="targets"></div>
  </aside>
 </div><p class="note">放大查看公交站、过街天桥、B1 地下通道和斑马线。点图标可指路，点空白处选落点。虚线标出渡船航线。</p>`);
 const atlas=$('atlas'),search=$('seek9'),targets=document.querySelector('#index9 .targets');
 const error=s=>{$('moveError').textContent=s;$('moveError').hidden=false};
 function updateGoal(){
  const p=selID==='pin'?customSpot:bySpot(selID);
  if(!p)return;
  const b=document.createElement('b'),span=document.createElement('span'),desc=document.createElement('div');
  b.textContent=p.name;span.textContent=Math.round(rangeOf(p))+' m'+(p.level>=4?'　↑ '+Math.round(p.level)+' m':'');desc.textContent=p.desc;
  $('goal').replaceChildren(b,span,desc);
  const item104=CityGuide104.lookup(selID);
  if(item104?.way){
     const live=document.createElement('span');
     desc.textContent=CityWalk104.sub(item104);desc.append(live);CityWalk104.watch(live,item104)
  }
  const go=$('targetGo');
  go.classList.remove('lineReady10');go.textContent='开始指引';
  go.onclick=()=>navigateTo(selID);
  const quick=$('tryHere'),lot=selID.startsWith('lot');
  quick.hidden=!lot&&!Trips.shortcuts[selID];quick.textContent=lot?'地块':'体验';
  quick.onclick=()=>lot?Life9.parcel(selID.slice(3)):Trips.play(selID);
  if(item104){
     quick.hidden=false;quick.textContent=item104.way?'路政':item104.retail||item104.mall?'逛店':'导览';
     quick.onclick=()=>CityGuide104.open(item104.retail?item104.name:'',item104.g,item104.parent||item104.id)
  }
  for(let el of targets.querySelectorAll('button')){
   const yes=el.dataset.place===selID;
   el.setAttribute('aria-pressed',String(yes));el.classList.toggle('focus',yes)
  }
  $('moveError').hidden=true;draw(atlas,true)
 }
 function choose(k,move=true){
   Connections10.resetPreview();
   selID=k;if(move)viewOf(k);Stage10.focus(k);
   updateGoal()
 }
 function directory(){
   const source=listed(),panel=document.createDocumentFragment();
   for(let [i,k] of source.entries()){
    const p=bySpot(k);if(!p)continue;
    const el=document.createElement('button'),ico=document.createElement('i'),title=document.createElement('span');
    el.dataset.place=k;el.title=p.name;ico.textContent=String(i+1);title.textContent=p.name;
    const roost=WoodlandGardens10.byId.get(k);
    if(roost&&view.zone==='birds'&&!view.search){
       title.textContent=roost.title+' · '+WoodlandGardens10.names[roost.bird];
       el.setAttribute('aria-label',p.name+' · '+WoodlandGardens10.names[roost.bird])
    }
    el.append(ico,title);
    if(state.seen.has(k)||Trips.book.done[k]||roost&&((Trips.book.woodland10|0)&(1<<roost.bird))){
      const mark=document.createElement('b');mark.textContent='✓';el.append(mark)
    }
    el.onclick=()=>choose(k);
    panel.append(el)
   }
   targets.replaceChildren(panel);targets.scrollTop=0;
   if(!source.length){targets.textContent='未找到相符地点。';$('moveError').hidden=true}
   for(let el of document.querySelectorAll('[data-zone]'))el.classList.toggle('picked',!view.search&&el.dataset.zone===view.zone);
   $('all9').classList.toggle('picked',view.zone==='whole'&&!view.search);
   updateGoal()
 }
 function zone(k,setFirst=true){
  Connections10.resetPreview();
  fit(k);search.value='';
  if(setFirst&&k!=='whole')selID=listed()[0]||selID;
  directory()
 }
 for(let b of document.querySelectorAll('[data-zone]'))b.onclick=()=>zone(b.dataset.zone);
 $('all9').onclick=()=>zone('whole',false);
 search.oninput=()=>{
   Connections10.resetPreview();
   view.search=search.value.trim().toLowerCase();
   if(!view.search)fit(view.zone);
   else{const first=listed()[0];if(first){selID=first;viewOf(first)}}
   directory()
 };
 search.onkeydown=e=>{if(e.code==='Enter'){search.blur();e.preventDefault()}};
 function touch(u,v){
   let entry=view.pins.find(pin=>abs(pin.u-u)<=pin.w&&abs(pin.v-v)<=pin.h);
   if(entry){
     if(entry.way104){
       const o=CityWalk104.get('way104-'+entry.way104);
       if(o)choose(CityGuide104.pin(o),false);
       return
     }
     if(entry.group46){
       focus(entry.x,entry.z,entry.span);draw(atlas,true);return
     }
     if(entry.zone){
       zone(entry.zone);
       if(entry.zone==='north'){
        const isCay=entry.z> -1000;
        focus(entry.x,entry.z,isCay?710:759);choose(isCay?'harborCay':'orchardPick',false)
       }
     }else{
       if(entry.airLabel&&(view.search||view.zone!=='airport'))zone('airport',false);
       choose(entry.id,!!entry.wild);
       if(entry.wild)targets.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
     }
     return
   }
   const x=view.x+(u-atlas.width/2)*view.width/atlas.width,z=view.z+(v-atlas.height/2)*view.width/atlas.width;
   if(!inLagoon(x,z)){error('落点超出游玩范围，请在两岛与近岸海域选择。');return}
   const ground=surfaceAt(x,z,2.19),free=safeSite(x,z,ground,false,5.28,state.peer);
   if(!free){error('这里有建筑或陡坡，请换个位置。');return}
   customSpot={id:'pin',name:'自选落点',x:free.x,z:free.z,level:free.y,r:2.6,desc:free.y<-.1?'水面可以使用电动冲浪板。':'落地会避开障碍物，选择附近的安全位置。'};
   choose('pin',false)
 }
 function project(e){const b=atlas.getBoundingClientRect();return [(e.clientX-b.left)/b.width*atlas.width,(e.clientY-b.top)/b.height*atlas.height]}
 atlas.onpointerdown=event=>{
   const [u,v]=project(event);view.pressed={id:event.pointerId,x:view.x,z:view.z,u,v,drag:false};atlas.setPointerCapture(event.pointerId)
 };
 atlas.onpointermove=event=>{
   const j=view.pressed;if(!j||j.id!==event.pointerId)return;
   const [u,v]=project(event),s=view.width/atlas.width;
   if(hypot(u-j.u,v-j.v)>13)j.drag=true;
   if(j.drag){focus(j.x+(j.u-u)*s,j.z+(j.v-v)*s);draw(atlas,true)}
 };
 atlas.onpointerup=e=>{if(view.pressed?.id===e.pointerId&&!view.pressed.drag)touch(...project(e));view.pressed=null};
 atlas.onlostpointercapture=atlas.onpointercancel=()=>view.pressed=null;
 function zoom(factor,xy=[720,480]){
   const w=clamp(view.width*factor,88,21000),s=(view.width-w)/atlas.width;
   focus(view.x+(xy[0]-720)*s,view.z+(xy[1]-480)*s,w);draw(atlas,true)
 }
 atlas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-90,90)*.0043),project(e))};
 $('closer').onclick=()=>zoom(.625);$('wider').onclick=()=>zoom(1.6);
 $('overfly10').hidden=!!(Trips.active||state.ride||state.boat||state.airborne||game.subsea()||state.travel);
 $('overfly10').onclick=()=>Lookout.survey();
 $('routeButton10').hidden=!!(Trips.active||state.ride||state.full);
 $('routeButton10').onclick=()=>Connections10.open(selID);
 $('here9').onclick=()=>{focus(P.x,P.z,352);draw(atlas,true)};
 $('targetGo').onclick=()=>navigateTo(selID);$('removePin').onclick=()=>navigateTo('');
 $('removePin').hidden=!state.nav;$('warp').onclick=()=>{
    const pin104=CityGuide104.lookup(selID);
    return pin104&&!Trips.active&&!state.ride?CityGuide104.visit(pin104.id):warpTo(selID)
 };
 $('follow').onclick=()=>state.peer?navigateTo('peer'):showRoom();
 $('friends').hidden=!state.peer;
 $('joinPeer').onclick=()=>warpTo('peer');directory();
 if(given&&typeof given==='string')choose(selID)
}

function showPass(){
 sheet('pass','两个人的海岛手记','<p>两人分头探索也能集齐六枚岛印。进入卧室、靠近飞瀑、走进汤池、登上双旗台、划艇十米、抵达茶厅。点击任意一站可指路。</p><div class="targets">'+village.map((k,i)=>'<button data-go="'+k+'" class="'+(state.seen.has(k)?'focus':'')+'">'+(state.seen.has(k)?'✓':(i+1))+'　'+bySpot(k).name+'</button>').join('')+'</div><p><b>'+(state.seen.has('pair')?'✓ ':'')+'双人纪念</b>　相距 6 米内同时按 G，手机用对话按钮互相打招呼。</p><div class="row"><button id="seeMap">打开地图</button><button id="friend" class="principal">双人房间</button></div>');
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>navigateTo(b.dataset.go));$('seeMap').onclick=showMap;$('friend').onclick=showRoom
}
function help(){
 sheet('help','一起度假','<p><b>10.4 · 双岛城市生活</b>　按 <kbd>L</kbd> 打开岛上生活，选择账号、背包、钱包、建造或度假指南。按 <kbd>K</kbd> 调整时间。每 24 分钟为一个岛上日，入住、生产和商店结账按现实时间推进。</p><p><b>城市导览</b>　按 <kbd>O</kbd>，或从海岛手记进入。搜校名、医院、企业或楼层，点楼层可到候梯厅。从「附近乘车」选琥珀电召站，选好目的地后等车到站。购房中心可看实际户型，登记岛民账户后可购房、退房和管理访客。</p><p><b>跨越与远眺</b>　按住前进键，起跳后再按一次空格，或连续轻点跳跃两次，越过矮护栏。落地后恢复。按 Shift + Z 打开 50× 随身望远镜，滚轮调整倍率，Z 还原。</p><p><b>公交与换乘</b>　用 <kbd>M</kbd> 选目的地，点「路线」查步行与乘车顺序。到站按 <kbd>E</kbd>，下车后继续跟随指引。T4 从汐光集过银帆大桥，换快线到机场，再坐 A3 去蓝礁湾。想看展览，可以直接搜「西帆塔」。</p><p><b>探索与建造</b>　在地图搜澜心海洋馆、澜弓双帆、流晶西坡或潮汐商场、星湾湖或云瀑主峰。按 <kbd>B</kbd> 查看背包。到地块前按 E，选择一键建造、按房间组装或自由绘制。登录后可将地块授权给另一位岛民。按 <kbd>Y</kbd> 去双莓约会、月牙湾导览或道路漫游，也可以查看云瀑山的八处体验。点「前往」后靠近设施按 E，也可以直接点「开始玩」。活动中可用 Esc 退出。选择「实机取景」可以换机位看山海，「纪念册」里能找到星图和鱼类图鉴。</p><p><b>移动与跳跃</b>　点击画面环顾，按 Esc 释放鼠标。也能拖动画面或用方向键转向。<br><kbd>WASD</kbd> 移动　<kbd>Shift</kbd> 加速　<kbd>空格</kbd> 跳跃<br><kbd>C</kbd> 切换视角　<kbd>E</kbd> 互动　<kbd>M</kbd> 地图与传送</p><p><b>交通</b>　按 <kbd>F</kbd> 启动喷射背包，可在室内起飞，遇到楼板、实墙、玻璃时会停住。空格上升，<kbd>Q</kbd> 下降，按住 <kbd>Shift + Q</kbd> 速降。松开方向悬停。按 <kbd>＋</kbd> / <kbd>−</kbd>、滚轮或屏幕按钮调速（3 至 140 米/秒）。按住 Shift 极速飞行，<kbd>X</kbd> 刹车。低速过门洞更方便。再按 F 原地降落，途中可按住 Q 速降，临近楼顶或地面会减速。<br><kbd>R</kbd> 在陆地骑滑板车，在海面用冲浪板。冲浪同样能用加减键、滚轮或按钮调速（3 至 44 米/秒），Shift 提速，X 刹车。再按 R 收起。皮艇在湾口低平台。搜「潮汐帆亭」或「曙湾日轮」可沿两条水道穿过蓝莓岛。<br>想试试穿环飞行，在地图搜「潮风航线」。也能从晴川东街搭快线到机场，在航站楼一号门乘观光航班。各镇路口有城际接驳，码头有跨岛快艇。</p><p><b>晚霞与拍照</b>　<kbd>N</kbd> 切换日落　<kbd>Shift + B</kbd> 换晚霞<br><kbd>V</kbd> 画质　<kbd>Z</kbd> 镜头倍率　<kbd>P</kbd> 保存照片<br><kbd>H</kbd> 隐藏或显示界面　<kbd>/</kbd> 指引</p><p><b>双人</b>　<kbd>I</kbd> 邀请　<kbd>G</kbd> 招手　<kbd>T</kbd> 短句<br>在地图里传送到同伴身边，可以一起飞行。对方开始山间体验后，按 Y 加入。住进山居后，按 E 打开邀请。</p><p><b>手机</b>　左手推摇杆，推到底加速。右手滑动环顾，点右下方的按钮跳跃或使用交通工具。飞行中可按住上升和下降。</p><div class="row"><button id="rescue">回到岸边起点</button><button class="principal" id="continue">继续玩</button></div>');
 $('rescue').onclick=()=>warpTo('start');$('continue').onclick=closeSheet
}
$('close').onclick=closeSheet;$('shade').onclick=e=>{if(e.target===$('shade'))closeSheet()};
$('passport').onclick=showPass;$('invite').onclick=showRoom;$('radar').onclick=()=>showMap();
$('say').onclick=showChat;$('night').onclick=skyMenu;$('audio').onclick=()=>{
 soundEnabled10(!sound.enabled)
};
$('audio').classList.toggle('muted',!sound.enabled);
$('audio').setAttribute('aria-pressed',String(sound.enabled));
$('audio').title=sound.enabled?'静音':'打开声音';
renderStamps();


 // Changing the active screen never starts a camera tour. Desktop and
 // touch expose the same destinations, plus the in-world interactions.
 function pilotMenu(){
    if(state.modal||state.full||Trips.active)return;
    const rows=[
      ['map','地图与传送','按区域或名称找目的地　M',()=>showMap()],
      ['bag','背包','物品、补给与换装　B',()=>Life9.open('bag')],
      ['life','岛上生活','账号、钱包、酒店、建造与经营　L',()=>Life9.open()],
      ['partner','邀请同伴','两个人在同一座岛上生活　I',showRoom],
      ['journal','旅行手记','岛屿印章与探索进度　Tab',showPass],
      ['outing','旅行手记',Trips.canJoin()?'同伴正在活动，点此加入　Y':'双莓约会、云瀑八景与纪念册　Y',()=>Trips.show()],
      ['camera','画质与拍照','画质、镜头倍率、景深与照片　V',showCamera],
      ['time','岛上时间','设置天色和时间流速　K',skyMenu],
      ['help','操作指引','移动、载具和岛屿生活　/',help]
    ];
    Trips.pick('游戏菜单',touchMode?'左手移动，右手滑动环顾。走近设施后，轻点屏幕上的互动提示。':'WASD 移动　·　Shift 加速　·　连按空格二段跳　·　E 互动',
      rows.map(([k,n,d,go])=>[n,d,go,k==='outing'&&Trips.canJoin()]));
    $('sheet').classList.add('game10');
    rows.forEach(([key],i)=>$('choice'+i).dataset.command=key)
 }
 $('help').onclick=pilotMenu;
 $('pilotBag').onclick=()=>{if(!state.modal&&!Trips.active&&!state.full)Life9.open('bag')};
