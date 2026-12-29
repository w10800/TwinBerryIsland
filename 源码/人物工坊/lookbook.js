// Inspect the actual exported rig on demand. No island, network, saved
// wardrobe, post-processing, auto-rotation or background simulation.
async function inspectCast(){
 ren.shadowMap.enabled=true;sun.castShadow=true;
 ren.shadowMap.autoUpdate=false;ren.shadowMap.type=T.PCFShadowMap;sun.shadow.radius=4.6;
 sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-1.22,right:1.22,top:1.22,bottom:-1.22,near:2,far:9});
 sun.shadow.bias=-.00036;sun.shadow.normalBias=.0031;sun.shadow.camera.updateProjectionMatrix();
 sun.target.position.set(0,1.05,0);
 scene.background=null;scene.fog=null;
 ren.setClearColor(0,0);
 sun.position.set(-2.91,4.4,4.33);sun.color.set(0xfff5ee);
 sun.intensity=1.738;hemi.intensity=1.938;
 hemi.color.set(0xfffcff);hemi.groundColor.set(0xe8e5f5);
 const rim=new T.DirectionalLight(0xf1faff,2.947);
 rim.position.set(1.78,1.28,-3.6);scene.add(rim);
 const stage=$('stage'),play=$('play'),change=$('change'),motion=$('motion');
 const custom=$('custom'),panel=$('adjust'),subject=$('subject'),feature=$('feature'),option=$('option');
 const drafts={red:{},blue:{}},outfits={red:0,blue:0};
 const seats=new WeakMap();
 const rack=new Map(),shadows=Pedestrian10.shadows(scene,2,'脚底投影');
 let actors=[],who='pair',lens='full',visitor=0,yaw=0;
 let playing=false,last=0,pending=0,t=1.9,distance=0,down=null;
 let w=1,h=1;
 const looks=[
   [{},{}],
   [{top:'tee',bottom:'shorts',hat:'straw',hair:'tail',body:'regular',fabric:'sky',denim:'sand',detail:'sun'},
    {top:'resort',bottom:'trousers',hat:'bare',hair:'wind',body:'regular',fabric:'pine',denim:'ink'}],
   [{top:'sailor',bottom:'skirt',hat:'bare',hair:'bob',glasses:'gold',body:'soft',denim:'ink',fabric:'cream'},
    {top:'tee',bottom:'shorts',hat:'cap',hair:'crop',body:'slim',denim:'moss',fabric:'cream'}]
 ];
 const tourists=[
   ['host',['#f6e6d3','#bf6670','#a75e60',.973]],
   ['ranger',['#7bbebe','#22515b','#344661',1.022]],
   ['guide',['#e99467','#fcf7d9','#497770',1.003]],
   ['coach',['#3e6e7f','#e7d394','#ad8966',1.051]]
 ];
 function styleOf(key){
   const seat=Number(key==='blue');
   return Outfit9.resolve({...looks[outfits[key]][seat],...drafts[key]},seat)
 }
 function options(){
   if(panel.hidden)return;
   const choices=civicSpec.appearance[feature.value];
   option.replaceChildren(...Object.entries(choices).map(([id,name])=>new Option(name,id)));
   option.value=styleOf(subject.value)[feature.value]
 }
 function customize(on){
   panel.hidden=!on;custom.setAttribute('aria-pressed',String(on));
   options()
 }
 function get(key){
   if(!rack.has(key)){
      const actor=key.startsWith('guest')?makeActor(...tourists[visitor%tourists.length],'visitor'):makeActor(key);
      actor.root.traverse(o=>{
         if(o.isMesh&&!o.material.transparent)o.castShadow=true
      });
      rack.set(key,actor)
   }
   return rack.get(key)
 }
 function fit(){
   for(const a of actors){
      scene.remove(a.root);
      if(seats.has(a))scene.remove(seats.get(a).holder)
   }
   actors=(who==='pair'?['red','blue']:[who==='guest'?'guest'+visitor%tourists.length:who]).map(get);
   for(const a of actors){
      if(a.type==='red'||a.type==='blue')a.appearance(styleOf(a.type));
      if(who==='guest')a.identify(47+visitor);
      scene.add(a.root)
   }
   change.disabled=!['red','blue','pair','guest'].includes(who);
   custom.disabled=!['pair','red','blue'].includes(who);
   if(custom.disabled)customize(false);
   subject.disabled=who!=='pair';
   if(!custom.disabled&&who!=='pair')subject.value=who;
   options();
   change.textContent=who==='guest'?'换位游客':'换一套';
   pose(true)
 }
 function sitDown(a,now,drink){
   if(!seats.has(a)){
      const holder=Cafe103.seat(),prop=Cafe103.portable('cup');
      holder.add(prop);
      const lane={item:'cup',i:8,seed:Cafe103.hash(21,47),sit:.49,side:actors.indexOf(a)?1:-1};
      seats.set(a,{holder,prop,lane,actor:a,slot:0,x:0,y:0,z:0,yaw:0,velocity:0,focus:1,talk:0,
               skin:a.root.getObjectByName(a.type+' · skin')})
   }
   const s=seats.get(a),p=s.lane;
   s.holder.position.set(0,0,0);s.holder.rotation.y=0;
   if(!s.holder.parent)scene.add(s.holder);
   s.holder.visible=true;s.prop.visible=drink;
   s.sip=drink?(playing?(.5-.5*cos(now*1.832)):1):0;
   const phase=now+p.seed*11.23;
   const step=Pedestrian10.pose(s,p,now,0,0,0,0,a.scale,Pedestrian10.style(a.type),p.seed,0,p.sit,1,false);
   Pedestrian10.sync(a,step);
   a.pose(phase,0,false,'休息',.036*sin(phase*.833)-s.sip*.111);
   Pedestrian10.finish(a,step,false,false);
   a.bones[3].rotation.y+=.143*sin(phase*.891);
   if(drink)Cafe103.carry(s,now)
 }
 function pose(prime=false){
   const moving=motion.value==='walk',wave=motion.value==='wave',talk=motion.value==='talk',drink=motion.value==='drink',sit=motion.value==='sit'||drink;
   const speed=moving?1.14:0;
   for(const a of actors){
      if(prime)delete a.pedestrian10;
      if(!sit&&seats.has(a))seats.get(a).holder.visible=false;
      for(let n=prime?5:0;n>=0;n--){
         const now=t-n*.1;
         if(sit)sitDown(a,now,drink);
         else if(talk)a.pose(now,0,false,'',0,true);
         else Pedestrian10.walk(a,now,0,0,distance-n*.1*speed,0,speed,wave,true)
      }
   }
   requestDraw()
 }
 function press(group,id){
    for(const button of $(group).querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.id===id))
 }
 function turn(degrees){
   yaw=((degrees%360)+360)%360;
   $('angle').textContent=Math.round(yaw)%360+'°';press('view',String(yaw));requestDraw()
 }
 function size(){
   const scale=min(1.75,devicePixelRatio||1,1560/max(1,canv.clientWidth),1440/max(1,canv.clientHeight));
   w=max(2,Math.round(canv.clientWidth*scale/2)*2);h=max(2,Math.round(canv.clientHeight*scale));
   ren.setSize(w,h,false);requestDraw()
 }
 function frame(){
   // Split close-ups into two equal viewports. Both faces stay at the
   // same zoom, with the actual difference in stature in the full view.
   const duo=actors.length===2,close=lens==='head',half=lens==='half',sitting=motion.value==='sit'||motion.value==='drink';
   const greeting=motion.value==='wave';
   const parts=duo&&close?2:1,aspect=w/parts/h;
   const spread=greeting?.453:sitting?.452:.317;
   const room=(duo?spread:0)+(greeting?.493:.382);
   const span=close?max(.466,.409/aspect):max(half?1.058:sitting?1.766:2.018,room*2/aspect);
   const d=span*(close?2.52:2.76),elevation=close?0:half?.034:.064;
   const angle=yaw*rad,s=sin(angle),c=cos(angle);
   shadows.reset();
   actors.forEach((a,i)=>{
      const x=duo&&!close?(i?spread:-spread):0;
      a.root.position.set(x,0,0);a.root.rotation.set(0,angle,0);a.root.visible=true;
      if(sitting){
         const chair=seats.get(a).holder;
         chair.position.copy(a.root.position);chair.rotation.y=angle
      }
      a.root.updateMatrixWorld(true);
      const feet=[a.bones[9],a.bones[15]].map(b=>{
         const v=b.getWorldPosition(new V()),gap=max(0,v.y-.099*a.scale);
         return {x:v.x+.033*s,z:v.z+.033*c,roll:0,h:0,clear:gap}
      });
      shadows.draw({x,y:0,z:0,a:angle,scale:a.scale,feet})
   });
   shadows.flush();
   cam.aspect=aspect;cam.fov=2*Math.atan(.5*span/d)/rad;cam.updateProjectionMatrix();
   ren.setScissorTest(true);
   for(let i=0;i<parts;i++){
      if(parts>1)actors.forEach((a,j)=>{
         a.root.visible=i===j;
         if(sitting)seats.get(a).holder.visible=i===j
      });
      const a=actors[i],height=duo?1.033:a.scale;
      const ctr=close?a.bones[3].getWorldPosition(new V()):new V(0,half?1.331*height-(sitting?.401:0):sitting?.731:.89*height,0);
      if(close){ctr.y+=.004;ctr.z+=.024*c;ctr.x+=.024*s}
      cam.position.set(ctr.x,ctr.y+elevation*d,ctr.z+d);cam.lookAt(ctr);
      ren.setScissor(i*w/parts,0,w/parts,h);ren.setViewport(i*w/parts,0,w/parts,h);
      ren.shadowMap.needsUpdate=true;ren.render(scene,cam)
   }
   ren.setScissorTest(false);
   $('state').hidden=true
 }
 function requestDraw(){
   if(!pending&&!document.hidden)pending=requestAnimationFrame(draw)
 }
 function draw(now){
   if(playing&&last&&now-last<41){pending=requestAnimationFrame(draw);return}
   if(playing){
      const dt=last?min(.085,(now-last)*.001):0;
      t+=dt;last=now;
      if(motion.value==='walk')distance+=dt*1.14;
      if(motion.value==='talk'&&Math.floor((t-dt)/4)!==Math.floor(t/4)){
         for(const a of actors)a.pose(t-.001)
      }
      pose()
   }
   pending=0;frame();
   if(playing)requestDraw()
 }
 function run(on){
   playing=on;last=0;
   play.textContent=on?'暂停动作':'播放动作';play.setAttribute('aria-pressed',String(on));requestDraw()
 }
 await Promise.all(mapLoad);
 for(const name of ['cast','lens','view'])for(const b of $(name).querySelectorAll('button')){
   b.onclick=()=>{
      const value=b.dataset.id;
      press(name,value);
      if(name==='cast'){who=value;fit()}
      if(name==='lens'){lens=value;requestDraw()}
      if(name==='view')turn(+value)
   }
 }
 play.onclick=()=>run(!playing);
 motion.onchange=()=>{t+=1;pose(true)};
 change.onclick=()=>{
   if(who==='guest')visitor++;
   else for(const {type} of actors){outfits[type]=(outfits[type]+1)%looks.length;drafts[type]={}}
   fit()
 };
 custom.onclick=()=>customize(panel.hidden);
 $('done').onclick=()=>customize(false);
 $('undo').onclick=()=>{drafts[subject.value]={};outfits[subject.value]=0;fit()};
 subject.onchange=feature.onchange=options;
 option.onchange=()=>{
    const v=drafts[subject.value];
    v[feature.value]=option.value;
    if(feature.value==='hair')v.hat='bare';
    fit()
 };
 canv.onpointerdown=e=>{canv.setPointerCapture(e.pointerId);down={x:e.clientX,angle:yaw,id:e.pointerId}};
 canv.onpointermove=e=>{if(down?.id===e.pointerId)turn(down.angle+(e.clientX-down.x)*210/min(680,stage.clientWidth))};
 canv.onlostpointercapture=()=>{down=null};
 canv.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){
      e.preventDefault();turn(e.key==='Home'?0:yaw+(e.key==='ArrowLeft'?-15:15))
   }
 };
 if($('openRef'))$('openRef').onclick=()=>{run(false);$('reference').showModal()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)run(false);else requestDraw()});
 canv.addEventListener('webglcontextrestored',requestDraw);
 new ResizeObserver(size).observe(canv);
 size();fit();turn(0)
}
