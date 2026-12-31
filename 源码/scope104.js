// All magnifications below refer to the same naked-eye vertical field and
// change the projection of the scene. No screen scaling or camera dolly.
const Scope104=(()=>{
 'use strict';
 const powers=[0,10,25,50],kinds=new Set(['bayView','peak','shoreBird10','scope10','cayWatch','forestGlass10','lakeLens100','azureScope104','lakeView10','reefHorizon10','summitWatch','orchardLook','airportOverlook10']);
 const label=/望远镜|双筒镜|观景镜|观星镜|观鸟镜|寻星镜|观机手记|望星天文台|海上取景|潮汐观景台|云冠远眺|观水台/;
 let session=null,ratio=0,returnZoom=1,prior=0,spinSum=0;
 const panel=document.createElement('div'),focus=document.createElement('div');
 panel.id='glass104';panel.hidden=focus.hidden=true;focus.id='ring104';focus.setAttribute('aria-hidden','true');
 panel.setAttribute('role','group');panel.setAttribute('aria-label','望远镜倍率');
 const labelAt=n=>n?n+'×':'还原';
 for(let n of [10,25,50,0]){
   let b=document.createElement('button');b.type='button';b.textContent=labelAt(n);
   b.dataset.power=n;b.title=n?'调到 '+n+' 倍':'恢复原视角';b.onclick=()=>set(n);panel.append(b)
 }
 const controls=[...panel.children];$('hud').append(panel,focus);
 const field=(scale,wide=glassLens.ordinary())=>2*Math.atan(Math.tan(wide*rad*.5)/scale)/rad;
 function show(){
   const use=!!session,level=use?ratio:glassLens.zoom>=10?glassLens.zoom:0;
   panel.hidden=!use&&!level;
   focus.hidden=!level;
   for(let b of controls){
      let power=Number(b.dataset.power);
      b.hidden=!power&&!level;
      b.setAttribute('aria-pressed',String(level===power))
   }
 }
 function bind(s,entry){
   const title=typeof entry?.label==='string'?entry.label:'';
   // Do not infer a telescope from a previously selected or unrelated seat.
   // An atlas photograph has its own lens, even if opened from a
   // viewpoint where a telescope happens to be within reach.
   const direct=s.kind!=='scenic'&&entry&&abs(entry.y-P.y)<1.3&&hypot(entry.x-P.x,entry.z-P.z)<entry.range+.08;
   session=(s.scope104||kinds.has(s.kind)||label.test(s.title)||direct&&label.test(title))?s:null;
   if(glassLens.zoom>=10)glassLens.setZoom(returnZoom);
   // Fixed binoculars open at 50×. A tracing or photography challenge
   // starts with its own wide target framing and can switch to 50× as well.
   const guided=s.trackingTarget104||['peak','airportOverlook10','cayWatch','summitWatch','shoreBird10'].includes(s.kind);
   const ocular=['lakeLens100','forestGlass10','azureScope104','scope10'].includes(s.kind)||
      /望远镜|双筒镜|观景镜|寻星镜/.test(s.title)||direct&&/望远镜|双筒镜|观景镜|寻星镜/.test(title);
   ratio=session&&ocular&&!guided?50:0;spinSum=0;show()
 }
 function release(){session=null;ratio=0;spinSum=0;show()}
 function set(power){
   if(!powers.includes(power))return;
   if(Trips.active){
      if(session!==Trips.active)return;
      ratio=power
   }else{
      if(glassLens.zoom<10)returnZoom=glassLens.zoom;
      if(returnZoom===4&&!Citizen.profile.inventory.lens)returnZoom=1;
      glassLens.setZoom(power||returnZoom)
   }
   show();optics.invalidate()
 }
 function apply(active){
   if(!ratio||!active||session!==active)return;
   cam.fov=field(ratio);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function toggle(){
    if(Trips.active&&session!==Trips.active)return false;
    const on=session?ratio:glassLens.zoom>=10;
    set(on?0:50);return true
 }
 function gain(){
    if(Trips.active)return ratio?1.32/ratio:1;
    return glassLens.zoom>=10&&!dialogueNPC?1.32/glassLens.zoom:1
 }
 function isMode(){return !!session&&session===Trips.active}
 function handleButton(s,item){
   if(!ratio||session!==s||!item)return;
   const msg=typeof item[1]==='function'?item[1]():item[1];
   if(/焦|拉近|放大|缩小|远近|广角|倍率|望远|远眺|还原|[×倍]/.test(msg))set(0)
 }
 canv.addEventListener('wheel',e=>{
   if(state.modal||e.ctrlKey||e.metaKey||state.travel||dialogueNPC||(!isMode()&&(Trips.active||glassLens.zoom<10)))return;
   e.preventDefault();
   const now=performance.now();
   if(now-prior>238)spinSum=0;prior=now;
   spinSum-=e.deltaY*(e.deltaMode===1?19:e.deltaMode===2?100:1);
   if(abs(spinSum)<39)return;
   let level=session?ratio:glassLens.zoom;
   set(powers[clamp(powers.indexOf(level)+Math.sign(spinSum),0,powers.length-1)]);spinSum=0
 },{passive:false});
 return {bind,release,set,toggle,apply,handleButton,field,gain,isMode,show,get ratio(){return ratio}}
})();
