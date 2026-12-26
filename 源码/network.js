const NET=window.ROOM||null,sessionToken=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(36)).join('');
let poll=0,lastPulse=0,pendingDusk=null,pendingScreen=null,lastResponse=null;
const skyNames=['晴昼','桃粉晚霞','紫云暮色','金色落日'];
function setDusk(dark,local=false,preset=state.sky){
 const kind=[1,2,3].includes(preset)?preset:1;
 state.dark=dark;state.sky=kind;
 const name=skyNames[dark?kind:0];
 $('night').classList.toggle('on',dark);$('night').querySelector('span').textContent=dark?['','粉霞','紫霞','金霞'][kind]:'晚霞';
 $('night').setAttribute('title',name+' · N 切换日落 · B 换晚霞');
 if(local){pendingDusk=[dark,kind];toast(dark?name+' · 西边的海面映着霞光':'晴昼 · 月牙湾',2.1)}
}
function switchSky(i){setDusk(i!==0,true,i||state.sky)}
function skyMenu(){
 const hints=['海水清透，适合看清水下的珊瑚','绯红的薄云，海平线泛着暖金色','淡紫的天空，积云边缘染上玫红','琥珀色的夕阳，廊灯映在水面上'];
 sheet('sky','晴昼与晚霞','<div class="skies">'+skyNames.map((n,i)=>'<button data-sky="'+i+'" class="'+((state.dark?state.sky:0)===i?'focus':'')+'"><img alt="" class="weather" src="'+skyThumbnails[i]+'"><span><strong>'+n+'</strong><small>'+hints[i]+'</small></span></button>').join('')+'</div><p>按 <kbd>N</kbd> 切换晴昼和日落，按 <kbd>B</kbd> 轮换晚霞。双人房间会同步天空和水面。</p><div class="row"><button id="sunGo">传送到落日露台</button><button id="west" class="principal">转向落日</button></div>');
 for(const button of document.querySelectorAll('[data-sky]'))button.onclick=()=>{switchSky(+button.dataset.sky);closeSheet()};
 $('sunGo').onclick=()=>{if(!state.dark)switchSky(state.sky);warpTo('terrace')};
 $('west').onclick=()=>{
  if(!state.dark)switchSky(state.sky);
  P.yaw=-1.822;P.pitch=state.travel==='wing'?-.058:.083;closeSheet()
 }
}
function setBadge(text){
 if($('net').textContent!==text)$('net').textContent=text;
 if($('roomStatus'))$('roomStatus').textContent=text
}
function broadcast(msg){
 closeSheet();state.chat=msg.trim().slice(0,40);if(!state.chat)return;
 state.chatId=Date.now().toString(36);state.chatUntil=performance.now()+4700;state.wave=performance.now()+2000;
 toast(state.chat,2);chime();
}
async function network(){
 if(!NET||state.stopping)return;
 const tm=performance.now();
 if(game.screenOn&&game.screenOn()!==state.localPrevScreen){
  pendingScreen=state.localPrevScreen=game.screenOn()
 }
 const pkt={id:sessionToken,x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch,speed:state.speed,boat:state.boat,parked:!!state.paddled,bx:myBoat.x,bz:myBoat.z,byaw:myBoat.yaw,
  trip:Trips.net(),wave:state.wave>tm,chat:state.chatUntil>tm?state.chat:'',seq:state.chatId,mode:travelMode(),warp:state.warp,open:flight.unfold,bank:state.bank,vy:fall,stamps:Array.from(state.seen)};
 const sentDusk=pendingDusk;if(sentDusk!==null)[pkt.dark,pkt.sky]=sentDusk;
 if(pendingScreen!==null)pkt.screen=pendingScreen;
 const ac=new AbortController(),timeout=setTimeout(()=>ac.abort(),2300);
 try{
  const res=await fetch('./sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pkt),signal:ac.signal});
  if(!res.ok)throw Error('房间无响应');
  const s=await res.json();lastResponse=s;
  if(s.full){
   setBadge('房间已满');state.full=true;state.peer=null;
   if(!state.modal)showRoom();
  }else{
   if(state.full){state.full=false;if(state.modal==='room')closeSheet()}
   if(!state.joined||state.seat!==s.seat)setSeat(s.seat);
   if(s.peer&&!state.peer)toast(peerNow()+'已到岛上 · T 键打招呼',3);
   if(!s.peer&&state.peer)toast('同伴暂时离开了岛。');
   state.peer=s.peer;state.ping=performance.now()-tm;
   state.timeDiff=s.time-state.time;Trips.sync(s.time,state.ping);Trips.seenRemote();
   if(pendingDusk===sentDusk)pendingDusk=null;
   if(pendingScreen===pkt.screen)pendingScreen=null;
   if(pendingDusk===null)setDusk(s.dark,false,s.sky);
   if(pendingScreen===null&&game.screenOn&&game.screenOn()===state.localPrevScreen&&game.screenOn()!==s.screen){
    game.setScreen(s.screen);state.localPrevScreen=s.screen
   }
   for(let id of s.stamps)stamp(id,true);
   state.joined=true;
   setBadge(s.peer?'双人在线':'邀请同伴');
   if(s.peer&&s.peer.wave&&state.wave>performance.now()&&rangeOf(s.peer)<6)stamp('pair')
  }
 }catch(e){
  setBadge('重新连接中');state.joined=false;state.peer=null
 }finally{
  clearTimeout(timeout);
  if(!state.stopping)poll=setTimeout(network,state.full?1500:!state.joined?800:document.hidden?820:Math.max(18,75-(performance.now()-tm)))
 }
}
window.addEventListener('pagehide',()=>{
 state.stopping=true;clearTimeout(poll);
 if(NET&&state.joined&&navigator.sendBeacon)navigator.sendBeacon('./sync',JSON.stringify({id:sessionToken,leave:true}))
});
window.addEventListener('pageshow',()=>{if(state.stopping){state.stopping=false;network()}});
function showRoom(){
 let display=NET?NET.url:'';
 sheet('room',state.full?'两位岛主都到了':'双人房间',state.full?'<p>房间已有两位玩家。空出位置后会自动加入。</p>':NET?
 '<p>你是 <b>'+roleNow()+'</b>　<span id="roomStatus">'+$('net').textContent+'</span></p>'+
 (NET.qr?'<img src="./room.svg" alt="在另一台设备上扫码加入">':'')+
 '<p>另一台设备连上同一个 Wi-Fi，用相机扫码或在浏览器打开这个地址。保留开房的终端窗口。</p><input id="link" readonly aria-label="房间地址" value="'+display+'"><div class="row"><button id="copy">复制地址</button><button id="call" class="principal">向同伴招手</button></div><p>可以分头集章，或在彼此 6 米以内同时招手，获得双人纪念。按 Y 或点「云瀑山」，选「加入」就能同乘、一起点亮铜标或拼礁。房间内的灯光和窗帘也会同步。</p>':
 '<p>当前打开的是单机版，可自由游玩。要邀请同伴，请在 Mac 的游戏文件夹双击 <b>开双人房.command</b>，在新打开的网页里点左上角的邀请按钮。</p><p>同伴连接同一 Wi-Fi 后，扫码入岛即可。</p><div class="row"><button class="principal" id="solo">继续探索</button></div>');
 if($('link')){$('link').onclick=()=>$('link').select();
 $('copy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(display);ok=true}catch(e){$('link').select();ok=document.execCommand('copy')}$('copy').textContent=ok?'已复制':'已选中地址，请复制'};
 $('call').onclick=()=>broadcast('我在这里，来一起玩！');
 if(location.hostname==='127.0.0.1'){
  const end=document.createElement('button');end.textContent='关闭本机房间';end.onclick=()=>{
   end.textContent='确认关闭并结束双人游戏';end.onclick=async()=>{
    state.stopping=true;clearTimeout(poll);
    try{const res=await fetch('./stop',{method:'POST',body:'end'});if(!res.ok)throw Error();
    state.peer=null;state.joined=false;setBadge('房间已关');closeSheet();toast('房间已关闭。重新双击启动器可开新房间。',6)}
    catch(e){end.textContent='请在启动终端按 Control + C'}
   }
  };$('content').appendChild(end)
 }
}
 if($('solo'))$('solo').onclick=closeSheet
}
function showChat(){
 sheet('chat','和同伴说句话','<div class="row" id="pings"></div><form id="chatForm" class="row"><input id="chatInput" maxlength="40" placeholder="给同伴留句话…" autocomplete="off"><button class="principal">发送</button></form><p>消息显示在头顶。靠近同伴，一起按 <kbd>G</kbd> 招手，可以点亮双人纪念。</p>');
 for(let q of ['嗨，一起出发！','来我这边','等我一下','去海底看鱼吧','抱抱你 ♥','去看日落']){let b=document.createElement('button');b.textContent=q;b.onclick=()=>broadcast(q);$('pings').appendChild(b)}
 $('chatForm').onsubmit=e=>{e.preventDefault();broadcast($('chatInput').value)}
}

