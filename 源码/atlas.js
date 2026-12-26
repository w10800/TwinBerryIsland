let miniTime=-1,selID='suite';
const mapSource=document.createElement('canvas');mapSource.width=1840;mapSource.height=1280;
const mctx=mapSource.getContext('2d');
function mapShape(){
 let c=mctx;c.save();c.translate(920,640);c.scale(4,4);c.fillStyle='#48a3ac';c.fillRect(-230,-160,460,320);
 function chain(a){c.beginPath();for(let [x,z] of a)c.lineTo(x,z)}
 c.lineJoin=c.lineCap='round';chain(data.shore);c.closePath();
 for(let [w,l] of [[88,'#5ebfbd'],[46,'#82d8cd'],[21,'#9be4d5']]){c.lineWidth=w;c.strokeStyle=l;c.stroke()}
 c.fillStyle='#8fbc78';c.fill();c.strokeStyle='#ffefd0';c.lineWidth=10;c.stroke();
 c.clip();let n=115;for(let i=0;i<3800;i++){n=(n*167+1)%24677;let x=n/55-225;n=(n*131+11)%24677;let z=n/81-150;c.fillStyle=i%3?'#37785145':'#c9d89068';c.beginPath();c.arc(x,z,3.3,0,TAU);c.fill()}c.restore();
 c.save();c.translate(920,640);c.scale(4,4);c.lineJoin=c.lineCap='round';
 for(let r of data.routes){
  chain(r.pts);c.lineWidth=r.width;c.strokeStyle=r.kind==='roof'?'#996846':'#f2d5ae';c.stroke();c.lineWidth=.75;c.strokeStyle='#f5d7aa';c.stroke()}
 for(let s of data.sites){
  c.save();c.translate(s.x,s.z);c.rotate(-s.rotation*rad);
  c.fillStyle='#ffecbb';c.fillRect(-s.w/2-1.4,-s.d/2-1,s.w+2.8,s.d+(s.pools.length?11:2));
  c.fillStyle='#986348';c.fillRect(-s.w/2,-s.d/2,s.w,s.d);c.fillStyle='#bc8860';c.fillRect(-s.w/2,-s.d/2,s.w,s.d/2);
  c.fillStyle='#24b3c1';for(let [i,[w,d]] of s.pools.entries())c.fillRect((s.id==='A'?(i===0?-7:16):0)-w/2,s.d/2+3,w,d);c.restore()}
 function dot(x,z,r,hue){c.fillStyle=hue;c.beginPath();c.arc(x,z,r,0,TAU);c.fill()}
 // Render a shaded-relief plan from the geometry used by the player.
 const reliefPalette=['#85b577','#76ad6a','#67a16b','#518c60','#4e8060','#487360','#436b5a','#4e6654','#5d6f5a','#807961','#9b9070','#bca680','#d4bf99'];
 for(let v=-124;v< -20;v+=.667)for(let u=-208;u< -85;u+=.667){
   let q=Ridge.height(u,v);if(q<2.136)continue;
   let bin=min(12,Math.floor(q/6.501)),s=Ridge.height(u-.45,v-.54);
   c.fillStyle=reliefPalette[bin];c.fillRect(u,v,.776,.776);
   if(Math.floor(s/10)!==Math.floor(q/10)){c.fillStyle='#173f372c';c.fillRect(u,v,.709,.389)}
 }
 for(let pass of Ridge.runs){
   c.beginPath();for(let d=0;d<=pass.len;d+=1.37){let q=pass.at(d);c.lineTo(q.x,q.z)}
   c.strokeStyle='#e3c491';c.lineWidth=1.47;c.stroke();
 }
 chain(Ridge.guideNodes.flat().map(([x,y,z])=>[x,z]));c.strokeStyle='#193f36';c.lineWidth=1.22;c.setLineDash([1.36,1.084]);c.stroke();c.setLineDash([]);
 for(let [x,y,z] of Ridge.cable){c.fillStyle='#ffe1a5';c.fillRect(x-2.5,z-1.98,5,3.96)}
 for(let k=0;k<6;k++){c.fillStyle=k%2?'#b07c48':'#d49e5c';c.fillRect(-167,-32.671-k*3.51,17.518,2.815)}
 for(let sp of Ridge.stages){chain([[sp.x,sp.z-1.92],[sp.x+sp.dx,sp.z+sp.l+1.304]]);c.strokeStyle='#a6ebe9';c.lineWidth=5.74;c.stroke();c.strokeStyle='#f4ffff';c.lineWidth=1.63;c.stroke()}
 dot(-130,-71,3.92,'#ffdda3');
 c.strokeStyle='#ffdeb7';c.lineWidth=1.32;c.beginPath();c.ellipse(-53,52,3.997,18,.148,0,TAU);c.stroke();
 c.fillStyle='#f7dd9f';c.fillRect(32.33,31.94,9.117,8.544);c.fillRect(-58.337,45.13,10.847,14.59);
 dot(-144,-31,6,'#65dada');dot(132,-41,7.6,'#b3a480');dot(132,-41,6,'#89dad2');
 chain([[-43,47],[-22,44],[-12,44],[-8,50],[-16,60],[-32,62]]);c.strokeStyle='#edac5c';c.lineWidth=3.4;c.stroke();
 c.fillStyle='#e2bf8c';c.fillRect(12,50,10,7);c.fillRect(24,71,16,13);
 c.lineWidth=.56;c.setLineDash([1.6,1]);chain([[-39,-20],[-21,-10],[-14,5],[-12,22],[-32,37]]);c.strokeStyle='#faf4d0';c.stroke();c.restore()
}
mapShape();
const mapOffsets={hall:[10,4],cave:[19.2,18.9],woodswing:[-4.1,11.3],falls:[-2.5,-4.1],P:[0,-6],zipLift:[16.3,5.72],zip:[1.3,-4.5],race:[-12,-13],peak:[13,-18],lodge:[-22,3],cable:[-1.24,11.37],middle:[-25,-7],high:[-12,-24],wheel:[-9,3],coral:[10,3],lookout:[14,1],A:[-3,-1],D:[4,-2],terrace:[-11,2],F:[4,3],flume:[5,-9],start:[11.6,.4],suite:[-7.2,0],lounge:[-3,3],tower:[-3,2]};
function pinAt(id){
 const p=bySpot(id),[u,v]=mapOffsets[id]||[0,0];return [p.x+u,p.z+v]
}
function plotMap(canvas,big){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=big?3:2.43;
 const project=(x,z)=>[w/2+(x-(big?0:P.x))*s,h/2+(z-(big?0:P.z))*s];
 const [mx,mz]=project(-230,-160);
 const compact=big&&canvas.clientWidth<489;
 const dotSize=compact?23:19;
 ctx.fillStyle='#48a3ac';ctx.fillRect(0,0,w,h);ctx.drawImage(mapSource,mx,mz,460*s,320*s);
 function pin(x,z,c,r,txt=''){
  ctx.save();ctx.beginPath();ctx.fillStyle=c;ctx.arc(x,z,r,0,TAU);ctx.fill();ctx.lineWidth=big?3:4;ctx.strokeStyle='#fff9e7';ctx.stroke();
  if(txt){ctx.fillStyle='#fffef4';ctx.font='bold '+(big?compact?28:23:16)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x,z+1)}
  ctx.restore()
 }
 if(big){
  ctx.fillStyle='#134f4f';ctx.font='bold 32px "Songti SC"';ctx.textAlign='center';
  for(let [x,z,a] of [[-126,-122,'草 莓 岬'],[125,-116,'蓝 莓 岸'],[65,105,'月 牙 湾']])ctx.fillText(a,...project(x,z));
 }
 let dest=navTarget();
 for(let i=atlasOrder.length-1;i>=0;i--){
  let id=atlasOrder[i],p=bySpot(id);if(!p||id==='lounge'&&!big)continue;
  let [x,y]=big?project(...pinAt(id)):project(p.x,p.z);
  if(big&&mapOffsets[id]){
    const [dx,dy]=project(p.x,p.z);ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(x,y);ctx.strokeStyle='#11453f99';ctx.lineWidth=3;ctx.stroke()
   }
  if((big?selID:dest?.id)===id){ctx.beginPath();ctx.arc(x,y,big?dotSize+10:21,0,TAU);ctx.strokeStyle='#ffcc63';ctx.lineWidth=6;ctx.stroke()}
  if(big||i<6||id===state.nav)pin(x,y,big&&selID===id?'#aa492e':state.seen.has(id)?'#347657':i<6?'#ce674a':'#215554',big?dotSize:i<6?11:8,big?String(i+1):'')
 }
 if(customSpot&&(big?selID==='pin':state.nav==='pin'))pin(...project(customSpot.x,customSpot.z),'#ab4830',big?22:10,big?'★':'');
 if(dest&&!big){let [x,y]=project(dest.x,dest.z),a=Math.atan2(y-190,x-190);
 if(hypot(x-190,y-190)>160)pin(190+160*cos(a),190+160*sin(a),'#f6b238',11)}
 if(state.peer)pin(...project(state.peer.x,state.peer.z),state.seat?'#f1585c':'#436eff',big?15:10);
 const [x,y]=project(P.x,P.z);ctx.save();ctx.translate(x,y);ctx.rotate(P.yaw);ctx.lineWidth=4;ctx.fillStyle=state.seat?'#3f70e7':'#ef5056';ctx.strokeStyle='white';ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(14,17);ctx.lineTo(0,11);ctx.lineTo(-14,17);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 ctx.textAlign='center';ctx.fillStyle='#0e4346';ctx.font='bold 30px Arial';ctx.fillText('N',big?46:w/2,big?54:36)
}
function navTarget(){
 let dest=state.nav==='peer'&&state.peer?{...state.peer,id:'peer',name:peerNow()}:bySpot(state.nav);
 if(state.nav==='pin')return customSpot;
 if(state.travel==='wing')return dest;
 let stair=stairTarget(state.nav);if(stair)return stair;
 if(dest&&['suite','lounge'].includes(dest.id)){
  if(!game.inside())return {...dest,x:-5,z:-24,name:'海底入口'};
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
function navigateTo(id){state.nav=id;closeSheet();let target=navTarget();if(target)toast('跟随金色指引　·　'+target.name,2.3)}
function renderStamps(){
 const count=village.filter(k=>state.seen.has(k)).length;
 $('progress').textContent=count+' / '+village.length;
 $('dots').innerHTML=village.map(k=>'<i class="'+(state.seen.has(k)?'found':'')+'"></i>').join('')
}
function sheet(id,title,body){
 if(document.pointerLockElement)document.exitPointerLock();clearKeys();closeTalk();state.modal=id;$('sheet').className=id==='map'?'atlas':'';
 $('heading').textContent=title;$('content').innerHTML=body;$('shade').hidden=false;$('sheet').scrollTop=0
}
function closeSheet(){state.modal='';$('shade').hidden=true;$('content').replaceChildren();canv.focus({preventScroll:true})}
function showMap(given){
 if(state.modal==='map'){closeSheet();return}
 if(typeof given==='string'&&bySpot(given))selID=given;
 else if(!state.nav)selID=state.dark?'wheel':state.travel==='wing'?'peak':'cable';
 else if(bySpot(state.nav)||state.nav==='pin'&&customSpot)selID=state.nav;
 const tiles=atlasOrder.map((k,i)=>'<button data-place="'+k+'"><i>'+(i+1)+'</i><span>'+bySpot(k).name+'</span>'+(state.seen.has(k)||Trips.book.done[k]?'<b>✓</b>':'')+'</button>').join('');
 sheet('map','地图与传送',`<div class="mapbody">
  <div id="plot"><canvas id="atlas" aria-label="选择目的地，点空白处自选落点" width="1350" height="900"></canvas>
  <div id="goal"></div><p id="moveError" hidden></p>
  <div id="goto" class="row"><button class="principal" id="warp"><svg class="ico"><use href="#flash"/></svg>立即传送</button><button id="targetGo">开始指引</button><button id="removePin">取消指引</button></div>
  <div class="row" id="friends"><button id="joinPeer">传到同伴身边</button><button id="follow">跟随同伴</button></div>
  </div>
  <div class="targets">${tiles}</div>
 </div><p class="note">点编号或地名选择目的地，也可以点地图空白处自选落点。前六站能收集岛印，皮艇印章需要亲自划出十米。</p>`);
 const set=k=>{
  let p=k==='pin'?customSpot:bySpot(k);
  if(!p)return;
  selID=k;$('moveError').hidden=true;
  $('goal').innerHTML='<b>'+p.name+'</b><span>'+Math.round(rangeOf(p))+' m</span><div>'+p.desc+'</div>';
  document.querySelectorAll('[data-place]').forEach(b=>{let yes=b.dataset.place===k;b.classList.toggle('focus',yes);b.setAttribute('aria-pressed',String(yes))});
  if(innerWidth<850)$('sheet').scrollTop=0;plotMap($('atlas'),true)
 };
 $('atlas').onclick=e=>{
  const b=$('atlas').getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*450,z=((e.clientY-b.top)/b.height-.5)*300;
  let dist=Infinity,k='';
  for(let id of atlasOrder){
   const [u,v]=pinAt(id),r=hypot(x-u,z-v);
   if(r<dist){dist=r;k=id}
  }
  if(dist<max(7.45,min(12.68,5080/b.width))){set(k);return}
  if(!inLagoon(x,z)){
   $('moveError').textContent='这里在海岛边界外，请靠近海岸选一个落点。';$('moveError').hidden=false;return
  }
  const level=surfaceAt(x,z,2.19),free=safeSite(x,z,level,false,5.28,state.peer);
  if(!free){$('moveError').textContent='这里被建筑或岩石占了，请换一个落点。';$('moveError').hidden=false;return}
  customSpot={x:free.x,z:free.z,id:'pin',name:'自选落点',level:free.y,r:2.49,desc:free.y<-.12?'这处落点在海上，到达后可以使用冲浪板。':'传送时会避开障碍物，落在选中位置附近。'};
  set('pin')
 };
 for(let b of document.querySelectorAll('[data-place]'))b.onclick=()=>set(b.dataset.place);
 $('targetGo').onclick=()=>navigateTo(selID);$('removePin').onclick=()=>navigateTo('');
 $('removePin').hidden=!state.nav;$('warp').onclick=()=>warpTo(selID);
 $('follow').onclick=()=>state.peer?navigateTo('peer'):showRoom();
 $('friends').hidden=!state.peer;
 $('joinPeer').onclick=()=>warpTo('peer');set(selID);
 const active=document.querySelector('#sheet .targets .focus');
 if(active){const list=active.parentElement;list.scrollTop=max(0,active.offsetTop-list.offsetTop-list.clientHeight*.45)}
}
function showPass(){
 sheet('pass','两个人的海岛手记','<p>两人分头探索也能集齐六枚岛印。进入卧室、靠近飞瀑、走进汤池、登上双旗台、划艇十米、抵达茶厅。点击任意一站可指路。</p><div class="targets">'+village.map((k,i)=>'<button data-go="'+k+'" class="'+(state.seen.has(k)?'focus':'')+'">'+(state.seen.has(k)?'✓':(i+1))+'　'+bySpot(k).name+'</button>').join('')+'</div><p><b>'+(state.seen.has('pair')?'✓ ':'')+'双人纪念</b>　相距 6 米内同时按 G，手机用对话按钮互相打招呼。</p><div class="row"><button id="seeMap">打开地图</button><button id="friend" class="principal">双人房间</button></div>');
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>navigateTo(b.dataset.go));$('seeMap').onclick=showMap;$('friend').onclick=showRoom
}
function help(){
 sheet('help','一起度假','<p><b>云瀑山第八版</b>　点云瀑山或按 <kbd>Y</kbd> 选择八处新体验。点「前往」后靠近设施按 E，也可以直接点「开始玩」。活动中可用 Esc 退出。选择「实机取景」可以换机位看山海，「纪念册」里能找到星图和鱼类图鉴。</p><p><b>移动与跳跃</b>　点击画面环顾，按 Esc 释放鼠标。也能拖动画面或用方向键转向。<br><kbd>WASD</kbd> 移动　<kbd>Shift</kbd> 加速　<kbd>空格</kbd> 跳跃<br><kbd>C</kbd> 切换视角　<kbd>E</kbd> 互动　<kbd>M</kbd> 地图与传送</p><p><b>交通</b>　按 <kbd>F</kbd> 在开阔处起飞。按住空格上升，按住 <kbd>Q</kbd> 下降，再按 F 自动降落。飞行时松开方向就能悬停。<br><kbd>R</kbd> 在陆地骑滑板车，在海面用冲浪板。再按一次收起。皮艇在湾口低平台。</p><p><b>晚霞与拍照</b>　<kbd>N</kbd> 切换日落　<kbd>B</kbd> 换晚霞<br><kbd>V</kbd> 画质　<kbd>Z</kbd> 镜头倍率　<kbd>P</kbd> 保存照片<br><kbd>H</kbd> 隐藏或显示界面　<kbd>?</kbd> 指引</p><p><b>双人</b>　<kbd>I</kbd> 邀请　<kbd>G</kbd> 招手　<kbd>T</kbd> 短句<br>在地图里传送到同伴身边，可以一起飞行。对方开始山间体验后，按 Y 加入。住进山居后，按 E 打开邀请。</p><p><b>手机</b>　左手推摇杆，推到底加速。右手滑动环顾，点右下方的按钮跳跃或使用交通工具。飞行中可按住上升和下降。</p><div class="row"><button id="rescue">回到岸边起点</button><button class="principal" id="continue">继续玩</button></div>');
 $('rescue').onclick=()=>warpTo('start');$('continue').onclick=closeSheet
}
$('close').onclick=closeSheet;$('shade').onclick=e=>{if(e.target===$('shade'))closeSheet()};
$('passport').onclick=showPass;$('help').onclick=help;$('invite').onclick=showRoom;$('radar').onclick=()=>showMap();
$('say').onclick=showChat;$('night').onclick=skyMenu;$('audio').onclick=()=>{
 sound.enabled=!sound.enabled;unlock();if(sound.master)sound.master.gain.value=sound.enabled?.42:0;$('audio').classList.toggle('muted',!sound.enabled)
};
renderStamps();

