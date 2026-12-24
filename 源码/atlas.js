const atlasOrder=[...village,'lounge','zip','woodswing','swing','reef','float','A','D','P','F','H','L','E','G','cape'];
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
 for(let j=0;j<3;j++)dot(-145+j*4,-47-j,11-j*.8,['#8e8974','#656858','#aaa388'][j]);
 dot(-144,-31,6,'#65dada');dot(132,-41,7.6,'#b3a480');dot(132,-41,6,'#89dad2');
 chain([[-43,47],[-22,44],[-12,44],[-8,50],[-16,60],[-32,62]]);c.strokeStyle='#edac5c';c.lineWidth=3.4;c.stroke();
 c.fillStyle='#e2bf8c';c.fillRect(12,50,10,7);c.fillRect(24,71,16,13);
 c.lineWidth=.56;c.setLineDash([1.6,1]);chain([[-39,-20],[-21,-10],[-14,5],[-12,22],[-32,37]]);c.strokeStyle='#faf4d0';c.stroke();c.restore()
}
mapShape();
function plotMap(canvas,big){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=big?3:2.43;
 const project=(x,z)=>[w/2+(x-(big?0:P.x))*s,h/2+(z-(big?0:P.z))*s];
 const [mx,mz]=project(-230,-160);
 ctx.fillStyle='#48a3ac';ctx.fillRect(0,0,w,h);ctx.drawImage(mapSource,mx,mz,460*s,320*s);
 function pin(x,z,c,r,txt=''){
  ctx.save();ctx.beginPath();ctx.fillStyle=c;ctx.arc(x,z,r,0,TAU);ctx.fill();ctx.lineWidth=big?3:4;ctx.strokeStyle='#fff9e7';ctx.stroke();
  if(txt){ctx.fillStyle='#fffef4';ctx.font='bold '+(big?20:16)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x,z+1)}
  ctx.restore()
 }
 if(big){
  ctx.fillStyle='#134f4f';ctx.font='bold 32px "Songti SC"';ctx.textAlign='center';
  for(let [x,z,a] of [[-126,-122,'草 莓 岬'],[125,-116,'蓝 莓 岸'],[65,105,'月 牙 湾']])ctx.fillText(a,...project(x,z));
 }
 let dest=navTarget();
 for(let i=atlasOrder.length-1;i>=0;i--){
  let id=atlasOrder[i],p=bySpot(id);if(!p||id==='lounge'&&!big)continue;
  let [x,y]=project(p.x,p.z);if(id==='lounge'&&big){x-=14;y+=13}
  if(dest?.id===id){ctx.beginPath();ctx.arc(x,y,big?28:21,0,TAU);ctx.strokeStyle='#ffcc63';ctx.lineWidth=6;ctx.stroke()}
  if(big||i<6||id===state.nav)pin(x,y,state.seen.has(id)?'#347657':i<6?'#ce674a':'#215554',big?18:i<6?11:8,big?String(i+1):'')
 }
 if(dest&&!big){let [x,y]=project(dest.x,dest.z),a=Math.atan2(y-190,x-190);
 if(hypot(x-190,y-190)>160)pin(190+160*cos(a),190+160*sin(a),'#f6b238',11)}
 if(state.peer)pin(...project(state.peer.x,state.peer.z),state.seat?'#f1585c':'#436eff',big?15:10);
 const [x,y]=project(P.x,P.z);ctx.save();ctx.translate(x,y);ctx.rotate(P.yaw);ctx.lineWidth=4;ctx.fillStyle=state.seat?'#3f70e7':'#ef5056';ctx.strokeStyle='white';ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(14,17);ctx.lineTo(0,11);ctx.lineTo(-14,17);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 ctx.textAlign='center';ctx.fillStyle='#0e4346';ctx.font='bold 30px Arial';ctx.fillText('N',big?46:w/2,big?54:36)
}
function navTarget(){
 let dest=state.nav==='peer'&&state.peer?{...state.peer,id:'peer',name:peerNow()}:bySpot(state.nav);
 if(dest&&['suite','lounge'].includes(dest.id)){
  if(!game.inside())return {...dest,x:-5,z:-24,name:'海底入口'};
  if(dest.id==='suite')return {...dest,x:-5,z:3}
 }
 if(dest&&dest.id==='zip'&&P.y<4)return {...dest,x:-126,z:-36.5,name:'登山木阶'};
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
function showMap(){
 if(state.modal==='map'){closeSheet();return}
 if(!state.nav)selID=village.find(k=>!state.seen.has(k))||'cape';else if(bySpot(state.nav))selID=state.nav;
 const tiles=atlasOrder.map((k,i)=>'<button data-place="'+k+'"><i>'+(state.seen.has(k)?'✓':(i+1))+'</i>'+bySpot(k).name+'</button>').join('');
 sheet('map','岛屿地图','<div class="mapbody"><div><canvas id="atlas" width="1350" height="900"></canvas><div id="goal"></div><div class="row"><button class="principal" id="targetGo">开始指引</button><button id="follow">找同伴</button><button id="removePin">取消指引</button></div></div><div class="targets">'+tiles+'</div></div><p class="note">1—6 是岛屿印章。点击图标或地名，跟着指引走过去。箭头是自己，红色或蓝色的圆点是同伴。</p>');
 const set=k=>{let p=bySpot(k);selID=k;$('goal').innerHTML='<b>'+p.name+'　·　'+Math.round(rangeOf(p))+' m</b><br>'+p.desc;
 document.querySelectorAll('[data-place]').forEach(b=>b.classList.toggle('focus',b.dataset.place===k));
 if(innerWidth<850)$('sheet').scrollTop=0;plotMap($('atlas'),true)};
 $('atlas').onclick=e=>{const b=$('atlas').getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*450,z=((e.clientY-b.top)/b.height-.5)*300;
 let q=spots.reduce((a,p)=>hypot(p.x-x,p.z-z)<hypot(a.x-x,a.z-z)?p:a);set(q.id)};
 for(let b of document.querySelectorAll('[data-place]'))b.onclick=()=>set(b.dataset.place);
 $('targetGo').onclick=()=>navigateTo(selID);$('removePin').onclick=()=>navigateTo('');
 $('follow').onclick=()=>state.peer?navigateTo('peer'):showRoom();set(selID)
}
function showPass(){
 sheet('pass','两个人的海岛手记','<p>两人分头探索也能集齐六枚岛印。进入卧室、靠近飞瀑、走进汤池、登上双旗台、划艇十米、抵达茶厅。点击任意一站可指路。</p><div class="targets">'+village.map((k,i)=>'<button data-go="'+k+'" class="'+(state.seen.has(k)?'focus':'')+'">'+(state.seen.has(k)?'✓':(i+1))+'　'+bySpot(k).name+'</button>').join('')+'</div><p><b>'+(state.seen.has('pair')?'✓ ':'')+'双人纪念</b>　相距 6 米内同时按 G，手机用对话按钮互相打招呼。</p><div class="row"><button id="seeMap">打开地图</button><button id="friend" class="principal">双人房间</button></div>');
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>navigateTo(b.dataset.go));$('seeMap').onclick=showMap;$('friend').onclick=showRoom
}
function help(){
 sheet('help','一起度假','<p><b>电脑</b>　点击游戏环顾，按 Esc 释放鼠标。也能按住鼠标拖动或用方向键转向。</p><p><kbd>WASD</kbd> 移动　<kbd>Shift</kbd> 快跑　<kbd>空格</kbd> 跳跃<br><kbd>E</kbd> 互动或下艇　<kbd>M</kbd> 地图　<kbd>I</kbd> 邀请<br><kbd>G</kbd> 招手　<kbd>T</kbd> 说话　<kbd>N</kbd> 日落<br><kbd>V</kbd> 画质　<kbd>Z</kbd> 镜头倍率　<kbd>P</kbd> 保存照片<br><kbd>H</kbd> 隐藏或显示界面　<kbd>?</kbd> 指引</p><p><b>手机</b>　左手摇杆移动，推到底快跑。右手划动环顾，靠近设施时轻点互动。点相机设置画质或保存照片。</p><p>朝海下水会自动游泳。回到平台或岸边就能上岸。出生点旁的小亭可通往海底卧室。</p><div class="row"><button id="rescue">回到岸边起点</button><button class="principal" id="continue">继续玩</button></div>');
 $('rescue').onclick=()=>{if(state.ride){state.ride.done?.();state.ride=null}place(state.seat?1:3,-24.6,PI-.12,-.075,1.61);state.nav='';closeSheet()};$('continue').onclick=closeSheet
}
$('close').onclick=closeSheet;$('shade').onclick=e=>{if(e.target===$('shade'))closeSheet()};
$('passport').onclick=showPass;$('help').onclick=help;$('invite').onclick=showRoom;$('radar').onclick=showMap;
$('say').onclick=showChat;$('night').onclick=()=>setDusk(!state.dark,true);$('audio').onclick=()=>{
 sound.enabled=!sound.enabled;unlock();if(sound.master)sound.master.gain.value=sound.enabled?.42:0;$('audio').classList.toggle('muted',!sound.enabled)
};
renderStamps();

