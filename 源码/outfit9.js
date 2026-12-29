// Each player owns a small local rig pool, independent of seat identity.
// Preserve the actor handle cached by moving shadows, rides and cameras.
const Outfit9=(()=>{
 const items=civicSpec.items;
 const choices=['',...Object.keys(items).filter(k=>items[k].cloth)];
 const name=k=>items[k]?.name||'上岛时的衣服';
 const slots=Object.keys(civicSpec.appearance);
 const last=[null,null];
 function resolve(raw,seat,item=''){
   const model=raw?.model==='red'||raw?.model==='blue'?raw.model:seat?'blue':'red';
   const red=model==='red';
   const v={model,face:red?'heart':'oval',body:red?'slim':'athletic',tone:'neutral',
      eyes:red?'coffee':'slate',hair:red?'ribbon':'wind',tint:'natural',detail:red?'rose':'plain',
      hat:'bare',glasses:'none',top:'resort',fabric:'berry',bottom:red?'skirt':'shorts',denim:'berry',shoes:'canvas'};
   for(const key of slots){
     const id=raw?.[key];
     if(typeof id==='string'&&Object.hasOwn(civicSpec.appearance[key],id))v[key]=id
   }
   if(item&&v.top==='resort')v.top='shirt';
   return v
 }
 function apply(i,raw,dye){
   const actor=partnerModels[i],prev=last[i];
   if(prev&&prev.dye===dye&&(prev.raw===raw||slots.every(k=>raw?.[k]===prev.raw?.[k])))return;
   const appearance=resolve(raw,i,dye);
   actor.select(appearance.model);
   actor.appearance(appearance);
   actor.root.userData.islandShirt9.value=dye;
   last[i]={raw,dye}
 }
 function update(){
   const f=Trips.active;
   const own=f?.kind==='fitting9'?f.preview:Citizen.profile.wear;
   const i=state.seat;
   apply(i,Citizen.profile.appearance,items[own]?.cloth||0);
   apply(1-i,state.peer?.appearance,state.peer?.outfit||0)
 }
 function allowed(){
   return !state.ride&&!state.travel&&!state.boat&&!state.airborne&&!state.swim&&!Trips.active&&
     !blocked(P.x,P.z,P.y)&&grounded&&state.modal!=='build9'
 }
 function fitting(k,source='bag'){
   if(!allowed()){Life9.notice('离开活动或交通工具，在地上站稳后再试穿。',false);return false}
   const h=partnerModels[state.seat].scale;
   const s={kind:'fitting9',title:'海风衣橱 · 试穿',pad:true,tilt:0,pan:0,preview:choices.includes(k)?k:'',close:false};
   const angle=P.yaw,look=new V(),eye=new V();
   function sight(a,floor,extent){
     const dx=sin(a),dz=-cos(a);
     for(let l=.19;l<=extent+.16;l+=.138){
       const t=min(extent,l);
       if(!cameraClear(P.x+dx*t,floor+(.125+.576*s.tilt)*t,P.z+dz*t,.132))return max(.0,t-.191);
       if(t===extent)break
     }
     return extent
   }
   // Choose a clear side of the player before turning on the portrait lens.
   // During the orbit only the camera moves, with the same wall sweep as play.
   let best=-1;
   for(let j of [0,-1,1,-2,2,-3,3,-4,4,-5,5,6]){
     const a=angle+PI*j/6,d=sight(a,P.y+h*.956,3.293);
     if(d>best){s.turn=a;best=d}
     if(d>3)break
   }
   if(best<.807){Life9.notice('这里转不开身，走到开阔一点的地方再试穿。',false);return false}
   const change=by=>{
     s.preview=choices[(choices.indexOf(s.preview)+by+choices.length)%choices.length];
     update()
   };
   const done=()=>{
     const style=s.preview;
     Trips.leave(true);update();
     if(typeof source==='function'){source(style);return}
     if(style&&!(Citizen.profile.inventory[style]>0)){
       Life9.open('store',{id:'mall',category:'wear'});
       Life9.notice('喜欢这款可以选购「'+name(style)+'」，在背包中换上。')
     }else Life9.open(source==='bag'?'bag':'store',{id:'mall',category:'wear'})
   };
   s.buttons=[
     ['KeyQ','下一件',()=>change(1)],
     ['KeyC',()=>s.close?'全身':'近看面料',()=>{s.close=!s.close;optics.reset()}],
     ['KeyF','拍照',()=>Trips.snapshot('海风衣橱 · '+name(s.preview))],
     ['KeyE',()=>source==='bag'?'回背包':'回专柜',done,'main']
   ];
   s.enter=update;
   s.tick=(dt,j)=>{
     s.pan=shortAngle(s.pan+j.h*dt*1.37);
     s.tilt=clamp(s.tilt+j.v*dt*.97,-.52,.678);
     const k=s.preview,worn=Citizen.profile.wear===k;
     Trips.status(name(k),worn?'正在穿 · 拖动环顾':k&&!Citizen.profile.inventory[k]?'试穿 · '+items[k].price+' 岛币，未购买':'已拥有 · 可在背包换装')
   };
   s.lens=()=>{
     const vertical=innerHeight>innerWidth;
     const fraction=s.close?(vertical?1.365:1.43):.956;
     const y=P.y+h*fraction,aim=s.close?1.76:3.293;
     let a=s.turn+s.pan,d=sight(a,y,aim);
     if(d<.65){
       s.pan=s.lastGood??0;s.tilt=s.lastTilt??0;
       a=s.turn+s.pan;d=sight(a,y,aim)
     }
     if(d<.65){
       if(!s.close){Trips.leave(true);toast('请到稍宽敞的地方试穿。');return}
       s.pan=s.tilt=0;s.close=false;
       return s.lens()
     }
     s.lastGood=s.pan;s.lastTilt=s.tilt;
     look.set(P.x,y,P.z);
     eye.set(P.x+d*sin(a),y+d*(.125+.576*s.tilt),P.z-d*cos(a));
     const span=s.close?(vertical?.506:.537):(vertical?1.197:1.39);
     const fov=2*Math.atan(span/d)/rad;
     Trips.gaze(eye,look,clamp(fov,24,88));
     optics.focus(.64,d)
   };
   s.cast=t=>{
     const i=state.seat;
     positionRider(i,P.x,P.y,P.z,s.turn,'',0,t,false,true);
     ownGround.visible=true;ownGround.position.set(P.x,P.y+.037,P.z)
   };
   s.free=()=>{ownGround.visible=false;update()};
   return Trips.begin(s)
 }
 return {update,fitting,resolve}
})();
