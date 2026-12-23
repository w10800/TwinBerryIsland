// Local high-resolution capture and quality controls. No HUD or display art is baked into a photo.
function changeGraphics(pref,notify=true){
 if(!['auto','light','high'].includes(pref))pref='auto';
 fxPreference=pref;
 try{localStorage.setItem('isles.graphics.v5',pref)}catch(_){}
 resFactor=1;measured=0;frameBudget=0;optics.invalidate();resize();optics.frame();
 if(notify)toast(({light:'流畅模式 · 降低镜面与阴影开销',high:'精细模式 · 高清倒影与接触阴影',auto:'自动模式 · 根据设备调节画质'})[pref])
}
let takingPhoto=false;
function photograph(){
 if(takingPhoto||state.ride&&state.ride.t===0)return;
 closeSheet();takingPhoto=true;
 const currentPixel=ren.getPixelRatio();
 const maxPixels=liteDevice?3260000:6400000;
 let setRatio=min((liteDevice?2224:3200)/max(innerWidth,innerHeight),sqrt(maxPixels/(innerWidth*innerHeight)),ren.capabilities.maxTextureSize/max(innerWidth,innerHeight));
 let label=$('region').textContent||'月牙湾';
 try{
  ren.setPixelRatio(setRatio);ren.setSize(innerWidth,innerHeight,false);optics.frame(true);
  let w=canv.width,h=canv.height;
  canv.toBlob(blob=>{
   takingPhoto=false;
   if(!blob){toast('浏览器暂时无法导出照片。');return}
   let url=URL.createObjectURL(blob),link=document.createElement('a');
   link.href=url;link.download='双莓岛_'+label+'_'+(state.dark?'日落':'晴昼')+'_'+Date.now()+'.png';
   document.body.appendChild(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   tone(660,.103,.065);toast('海岛照片 · '+w+' × '+h+' px',2)
  },'image/png')
 }catch(e){takingPhoto=false;toast('导出未完成，请切换画质后重试。');console.error(e)}
 finally{ren.setPixelRatio(currentPixel);ren.setSize(innerWidth,innerHeight,false);optics.invalidate();optics.frame()}
}
function showCamera(){
 sheet('camera','画质与拍照','<div class="row" id="mode"><button data-fx="auto">自动</button><button data-fx="high">精细</button><button data-fx="light">流畅</button></div><p id="modehint"></p><p>照片只保留游戏场景与人物。按 <kbd>P</kbd> 可直接保存当前视角，<kbd>H</kbd> 隐藏或显示界面，<kbd>N</kbd> 切换晴昼与日落。</p><div class="row"><button id="viewBack">继续探索</button><button id="snap" class="principal">保存照片</button></div>');
 const select=k=>{document.querySelectorAll('[data-fx]').forEach(b=>b.classList.toggle('focus',b.dataset.fx===k));
 $('modehint').textContent=({auto:'按设备和帧率调节清晰度，保留动态水面、光影与倒影。',high:'细看近处纹理、海面倒影与叶影。适合图形性能较好的设备。',light:'减少实时反射和后期处理。若转身或划艇时卡顿，可先用此档。'})[k]};
 select(fxPreference);document.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{changeGraphics(b.dataset.fx,false);select(fxPreference)});
 $('viewBack').onclick=closeSheet;$('snap').onclick=photograph;
}
$('photo').onclick=showCamera;
document.addEventListener('keydown',e=>{
 if(e.repeat||e.target.tagName==='INPUT'||state.modal||dialogueNPC)return;
 if(e.code==='KeyP'){e.preventDefault();photograph()}
 if(e.code==='KeyV'){e.preventDefault();showCamera()}
});

