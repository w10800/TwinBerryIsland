// Focal length affects the camera projection itself. Conversation framing
// is temporary, and never changes the player's position or navigation angle.
const glassLens=(()=>{
 let scale=1,requested=1,focus='portrait',framing=0,target=null;
 const subject=new V(),delta=new V();
 let distance=0;
 try{
  let mode=localStorage.getItem('isles.lens.v8');
  if(['off','portrait','center'].includes(mode))focus=mode
 }catch(_){}
 function ordinary(){return innerWidth<innerHeight?74:innerWidth/innerHeight>2?55:59}
 function view(eye,yaw,pitch,dt){
  let amount=1.-Math.exp(-dt*7.51);
  if(dialogueNPC&&focus!=='off')target=dialogueNPC;
  let lit=!!dialogueNPC&&focus!=='off'&&target&&target.model.root.visible;
  scale+=(requested-scale)*amount;
  let f=2*Math.atan(Math.tan(.5*ordinary()*rad)/scale)/rad;
  if(target){
   subject.copy(target.model.root.position);
   subject.y+=target.model.eyeHeight;
   delta.copy(subject).sub(eye);
   distance=delta.length();
   if(distance<.35||distance>4.3)lit=false
  }
  framing+=((lit?1:0)-framing)*amount;
  if(framing>.002&&target){
   const limit=innerWidth<innerHeight?1.356:1.022;
   const wantedFOV=clamp(2.*Math.atan(.54*limit/max(.42,distance))/rad,15,ordinary());
   // Position the eye line above the dialogue panel.
   const gaze=Math.atan2(delta.y-limit*(innerWidth<innerHeight?.168:.21),hypot(delta.x,delta.z));
   let angle=Math.atan2(delta.x,-delta.z);
   yaw+=shortAngle(angle-yaw)*framing;
   pitch+=(gaze-pitch)*framing;
   f+=(wantedFOV-f)*framing;
  }else if(!lit){target=null;framing=0}
  if(abs(cam.fov-f)>.002){cam.fov=f;cam.updateProjectionMatrix()}
  cam.rotation.set(pitch,-yaw,0,'YXZ');
  const amountFocus=focus==='center'?1.:focus==='portrait'?framing:0.;
  optics.focus(amountFocus,framing>.14?max(.44,distance-.074):0.)
 }
 return {view,ordinary,get mode(){return focus},get zoom(){return requested},
   setMode(v){focus=v;try{localStorage.setItem('isles.lens.v8',v)}catch(_){}},
   setZoom(v){if(v>=10||requested>=10)scale=v;requested=v;optics.invalidate()}
 }
})();

// Local high-resolution capture and quality controls. No HUD or display art is baked into a photo.
function changeGraphics(pref,notify=true){
 if(!['auto','light','high','ultra'].includes(pref))pref='auto';
 fxPreference=pref;
 try{localStorage.setItem('isles.graphics.v8',pref)}catch(_){}
 resFactor=1;measured=0;frameBudget=0;optics.invalidate();resize();optics.frame();
 if(notify)toast(({ultra:'极致模式 · 超采样、精细阴影和高分辨率倒影',light:'流畅模式 · 降低镜面与阴影开销',high:'精细模式 · 高清倒影与接触阴影',auto:'自动模式 · 根据设备调节画质'})[pref])
}
let takingPhoto=false;
function photograph(){
 if(takingPhoto||state.ride&&state.ride.t===0)return;
 closeSheet();takingPhoto=true;
 const currentPixel=ren.getPixelRatio();
 const ultra=fxPreference==='ultra',small=liteDevice&&!ultra&&fxPreference!=='high';
 const maxPixels=ultra?8294400:small?3260000:6400000;
 let setRatio=min((ultra?3840:small?2224:3200)/max(innerWidth,innerHeight),sqrt(maxPixels/(innerWidth*innerHeight)),ren.capabilities.maxTextureSize/max(innerWidth,innerHeight));
 let label=$('region').textContent||'月牙湾';
 try{
  moveView(state.time,2);actorsUpdate(state.time,0);Trips.cast(state.time,0);
  ren.setPixelRatio(setRatio);ren.setSize(innerWidth,innerHeight,false);optics.frame(true);
  let w=canv.width,h=canv.height;Trips.snapshot(label);Trips.afterFrame();
  canv.toBlob(blob=>{
   takingPhoto=false;
   if(!blob){toast('浏览器暂时无法导出照片。');return}
   let url=URL.createObjectURL(blob),link=document.createElement('a');
   link.href=url;link.download='双莓岛_'+label+'_'+IslandClock.name()+'_'+Date.now()+'.png';
   document.body.appendChild(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   tone(660,.103,.065);toast('海岛照片 · '+w+' × '+h+' px',2)
  },'image/png')
 }catch(e){takingPhoto=false;toast('导出未完成，请切换画质后重试。');console.error(e)}
 finally{ren.setPixelRatio(currentPixel);ren.setSize(innerWidth,innerHeight,false);optics.invalidate();optics.frame()}
}
function showCamera(){
 sheet('camera','画质与拍照',`
 <div id="cameraPrefs">
  <h3>画面细节</h3>
  <div class="row" id="mode"><button data-fx="auto">自动</button><button data-fx="high">精细</button><button data-fx="ultra">极致</button><button data-fx="light">流畅</button></div>
  <p id="modehint"></p>
  <h3>镜头倍率</h3>
  <div class="row" id="zoomMode"><button data-zoom="1">1×　漫游</button><button data-zoom="1.5">1.5×　标准</button><button data-zoom="2.5">2.5×　特写</button>${Citizen.profile.inventory.lens?'<button data-zoom="4">4×　长焦</button>':''}<button data-zoom="50">50×　望远镜</button></div>
  <h3>景深</h3>
  <div class="row" id="focusMode"><button data-lens="portrait">对话特写</button><button data-lens="center">中心对焦</button><button data-lens="off">全景清晰</button></div>
  <p id="focusHint"></p>
  <p class="note"><kbd>Z</kbd> 切换倍率　<kbd>Shift</kbd> + <kbd>Z</kbd> 望远镜　<kbd>P</kbd> 保存无界面照片　<kbd>H</kbd> 隐藏界面</p>
  <div class="row"><button id="viewBack">继续探索</button><button id="snap" class="principal">保存照片</button></div>
 </div>`);
 const mark=(k,v)=>{for(const b of document.querySelectorAll('[data-'+k+']')){
   const on=b.dataset[k]===String(v);b.classList.toggle('focus',on);b.setAttribute('aria-pressed',String(on))
 }};
 const show=()=>{
  mark('fx',fxPreference);mark('lens',glassLens.mode);mark('zoom',Scope104.ratio||glassLens.zoom);
  $('modehint').textContent=({ultra:'高分辨率倒影、抗锯齿和更细腻的接触阴影。最高约 830 万像素，适合拍照，可能降低帧率。',auto:'根据帧率调整清晰度和远景细节。',high:'精细叶片、人物投影、池水和海面倒影。',light:'减少实时倒影和后期处理，保留角色、织物与建筑模型。'})[fxPreference];
  $('focusHint').textContent=(fxPreference==='light'||!ren.capabilities.isWebGL2?'流畅模式或旧版 WebGL 下，漫游时不虚化背景。':'')+
   ({portrait:'与岛民交谈时拉近镜头，结束后恢复原视角。',center:'随画面中心的远近调整焦点，适合拍花叶和室内摆件。',off:'保持前后景清晰，交谈时也保持当前视角。'})[glassLens.mode]
 };
 for(let b of document.querySelectorAll('#cameraPrefs button'))b.onclick=()=>{
  if(b.dataset.fx)changeGraphics(b.dataset.fx,false);
  if(b.dataset.zoom){
    const z=Number(b.dataset.zoom);
    if(z===50&&(!Trips.active||Scope104.isMode()))Scope104.set(50);
    else if(z===50)toast('结束当前体验后再用随身望远镜。');
    else if(z!==4||Citizen.profile.inventory.lens){if(Scope104.ratio)Scope104.set(0);glassLens.setZoom(z);Scope104.show()}
  }
  if(b.dataset.lens)glassLens.setMode(b.dataset.lens);
  show()
 };
 show();$('viewBack').onclick=closeSheet;$('snap').onclick=photograph
}
Citizen.on(p=>{if(!p.inventory.lens&&glassLens.zoom===4)glassLens.setZoom(1)});
$('photo').onclick=showCamera;
document.addEventListener('keydown',e=>{
 if(e.repeat||e.target.tagName==='INPUT'||state.modal)return;
 if(e.code==='KeyP'){e.preventDefault();photograph()}
 if(dialogueNPC)return;
 if(e.code==='KeyZ'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(Trips.active){if(Scope104.isMode())Scope104.toggle();return}
  if(e.shiftKey){Scope104.toggle();return}
  if(glassLens.zoom>=10){glassLens.setZoom(1);Scope104.show();toast('镜头 1×',1.23);return}
  const v=glassLens.zoom===1?1.5:glassLens.zoom===1.5?2.5:glassLens.zoom===2.5&&Citizen.profile.inventory.lens?4:50;
  if(v===50)Scope104.set(50);
  else{glassLens.setZoom(v);toast('镜头 '+v+'×',1.23)}
 }
 if(e.code==='KeyV'){e.preventDefault();showCamera()}
});

