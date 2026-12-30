// A separate turntable shares the game's renderer and mesh caches. Drafts
// never touch the live player, the room packet, or a running shop fitting.
const Closet103=(()=>{
 'use strict';
 const spec=civicSpec.appearance,fields=Object.keys(spec),items=civicSpec.items;
 const panels=[
    ['造型',['model','body']],['妆容',['face','tone','eyes','detail']],
    ['发饰',['hair','tint','hat','glasses']],['衣装',['top','fabric','bottom','denim','shoes']],['印花',['print']]
 ];
 const label={model:'基础形象',body:'身形',face:'脸型',tone:'肤色',eyes:'瞳色',detail:'妆面',
    hair:'发型',tint:'发色',hat:'帽子',glasses:'眼镜',top:'上装',fabric:'上装颜色',bottom:'下装',denim:'下装颜色',shoes:'鞋履'};
 const colors={tone:{neutral:'#eab697',ivory:'#ffddc9',honey:'#d89569',bronze:'#ab704f',umber:'#79422f'},
    eyes:{coffee:'#67373a',hazel:'#b47939',moss:'#347667',slate:'#416e9c'},
    tint:{natural:'#473144',ink:'#211f2c',chestnut:'#94563b',tea:'#c6966c',ash:'#a7a8b3'},
    fabric:Style103.fabric,denim:Style103.denim,shoes:Style103.shoes};
 const sets=[
    ['草莓汽水','亚麻 · 假日',null],
    ['晴汀','水手领 · 海风',{top:'sailor',fabric:'cream',bottom:'trousers',denim:'ink',shoes:'white',
          hair:'tail',tint:'chestnut',hat:'bare',glasses:'gold'}],
    ['松屿','短袖 · 山行',{top:'tee',fabric:'pine',bottom:'shorts',denim:'sand',shoes:'brown',
          hair:'crop',tint:'ink',hat:'cap',glasses:'none'}],
    ['晚樱','翻领 · 散步',{top:'shirt',fabric:'violet',bottom:'skirt',denim:'berryred',shoes:'white',
          hair:'bob',tint:'ash',hat:'straw',glasses:'none'}]
 ];
 const ic=(path,size=18)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
 const check=ic('M5 12l4 4L19 6',14),arrow=ic('M15 5l-7 7 7 7',19);
 const palette=[['#fff9eb','#dd6465','#b9454a'],['#fff2d9','#1f3757','#b74742'],
                ['#298576','#dac097','#855338'],['#9982bc','#983749','#f4e3c3']];
 const badge=(i,blue)=>{
   const [base,trim,detail]=!i&&blue?['#8db6e3','#f4f8ff','#2b6397']:palette[i];
   return '<svg class="silhouette103" viewBox="0 0 74 64" aria-hidden="true"><g stroke-linejoin="round">'+
      '<path d="M29 7l-17 6L3 32l13 6 5-8-2 27h36l-2-27 5 8 13-6-9-19-17-6z" fill="'+base+'" stroke="#163c3921"/>'+
      (i===2?'<path d="M22 26h30v7H22Zm0 10h30v2H22Z" fill="'+trim+'"/><path d="M29 7q8 17 16 0" fill="'+trim+'"/>':
        i===1?'<path d="M30 7l7 18 7-18 10 5-17 21-17-21Z" fill="'+trim+'"/><path d="M32 45l5-14 5 14" stroke="'+detail+'" stroke-width="4"/>':
        i===3?'<path d="M28 7l9 15-10-3-4-10 6-3m16 1-8 15 10-3 4-10-6-3M36 22h2v35h-2z" fill="'+trim+'"/>':
        '<path d="M28 7l9 13 8-13 7 4-9 12-6-3-6 3-9-12z" fill="'+trim+'"/><path d="M37 20v36M5 29l12 5M69 29l-12 5" stroke="'+trim+'" stroke-width="1.9"/><circle cx="47" cy="28" r="3" fill="'+detail+'"/><path d="M47 26l-3-3 3 1 2-1-1 3z" fill="#3d7957"/>')+
      '</g></svg>'
 };
 let studio=null;
 function display(){
    const stage=new T.Scene(),camera=new T.PerspectiveCamera(23,1,.035,18),pool={};
    const key=new T.DirectionalLight(0xfff2e5,2.12),rim=new T.DirectionalLight(0xffe4c1,2.04);
    key.position.set(-2,3.2,4.5);rim.position.set(2.2,2.7,-4.2);
    stage.add(new T.HemisphereLight(0xfff9ee,0xc3d9ed,1.91),key,rim);
    const before=new T.Color();
    let a=null;
    function wear(v,print){
       if(a?.type!==v.model){
          a?.root.removeFromParent();
          a=pool[v.model]??=makeActor(v.model,null,'fitting');
          stage.add(a.root)
       }
       a.appearance(v);a.root.visible=true;
       a.root.userData.islandShirt9.value=items[print]?.cloth||0
    }
    function paint(view,now){
       const {canvas,ctx,turn,zoom,walk}=view;
       const cssW=canvas.clientWidth,cssH=canvas.clientHeight;
       if(!cssW||!cssH||ren.getContext().isContextLost())return;
       // Supersample just the small still on Ultra. Other lenses keep their existing budget.
       const ratio=zoom===3&&fxPreference==='ultra'?2.25:min(1.79,max(1.23,devicePixelRatio||1),1010/cssH,902/cssW);
       const w=Math.round(cssW*ratio),h=Math.round(cssH*ratio);
       if(!view.rt||canvas.width!==w||canvas.height!==h){
          view.rt?.dispose();
          // scene.js already applies the display curve in the shader.
          // An sRGB framebuffer would encode the preview a second time.
          view.rt=new T.WebGLRenderTarget(w,h,{samples:min(liteDevice?2:4,ren.capabilities.maxSamples||0)});
          canvas.width=w;canvas.height=h;view.buffer=ctx.createImageData(w,h);
          view.bytes=new Uint8Array(view.buffer.data.buffer)
       }
       const scale=a.scale;
       const t=now*.001;
       a.root.rotation.set(0,turn,0);
       Pedestrian10.walk(a,t,0,0,0,turn,walk?1.33:0,false,true);
       a.root.rotation.y=turn;
       camera.aspect=w/h;
       const face=zoom===2,bust=zoom===1;
       const height=(zoom===3?1.492:face?1.595:bust?1.376:.904)*scale;
       const span=zoom===3?.632*scale:max(face?.393:bust?.977:2.004,(face?.316:bust?.712:.914)/camera.aspect)*scale;
       const d=span*.5/Math.tan(camera.fov*PI/360);
       camera.position.set(0,height+(face?.013:bust?.05:.168),d+.027);
       camera.lookAt(0,height,.027);
       camera.updateProjectionMatrix();
       const old=ren.getRenderTarget(),alpha=ren.getClearAlpha(),shadows=ren.shadowMap.needsUpdate;
       ren.getClearColor(before);
       try{
          ren.shadowMap.needsUpdate=false;ren.setRenderTarget(view.rt);
          ren.setClearColor(0,0);ren.clear();ren.render(stage,camera);
          ren.setRenderTarget(old);
          ren.readRenderTargetPixels(view.rt,0,0,w,h,view.bytes);
          ctx.putImageData(view.buffer,0,0)
       }finally{
          ren.setClearColor(before,alpha);ren.setRenderTarget(old);ren.shadowMap.needsUpdate=shadows
       }
    }
    return {wear,paint}
 }
 // One still in the same private fitting studio. The live actor, clothing
 // draft and scene graph are never borrowed for a player card.
 function portrait(canvas,appearance,print){
    if(state.modal==='closet103'||graphicsGate10.pending||ren.getContext().isContextLost())return false;
    const stage=studio??=display();
    const view={canvas,ctx:canvas.getContext('2d'),turn:-.19,zoom:3,walk:false,rt:null};
    if(!view.ctx)return false;
    try{
       stage.wear(appearance,print);
       stage.paint(view,2170);
       return !!view.rt
    }finally{view.rt?.dispose()}
 }
 function open(from=''){
   if(!Citizen.ready||Citizen.expired){Life9.open('profile');return}
   if(state.full||state.modal==='build9'||Life9.pending)return;
   if(!state.started)introDone();
   const owner=Citizen.profile.id,origin=Citizen.profile;
   const saved=Outfit9.resolve(origin.appearance,state.seat,origin.wear);
   let v={...saved},print=origin.wear||'',tab=0,pending=false;
   const acquired=()=>!print||Citizen.profile.inventory[print]>0;
   const element=(id,title,content=title,more='')=>'<button type="button" id="'+id+'" aria-label="'+title+'" '+more+'>'+content+'</button>';
   const viewPanel='<section id="mirror103" aria-label="试衣镜">'+
      '<div class="water103"></div><canvas tabindex="0" id="portraitView103" aria-label="三维人物，拖动或用左右方向键旋转"></canvas>'+
      '<div id="lenses103">'+['全身','半身','面容'].map((t,i)=>element('lens'+i+'x103',t,t,'data-zoom="'+i+'"')).join('')+'</div>'+
      '<div id="spin103">'+element('left103','向左转',arrow)+element('pose103','试走')+element('right103','向右转',arrow)+'</div>'+
      '</section>';
   const tabs='<nav id="tabs103" aria-label="衣橱分类">'+panels.map(([name],i)=>element('part'+i+'x103',name,name,'data-panel="'+i+'"')).join('')+'</nav>';
   const editor='<div id="editor103">'+tabs+'<div id="choices103"></div>'+
      '<div id="status103" role="status" aria-live="polite"></div><div id="saveBar103">'+
      element('restore103','还原')+element('cancel103','取消')+element('save103','保存形象',check+'保存形象')+'</div></div>';
   sheet('closet103','人物衣橱',viewPanel+editor);
   $('sheet').className='closet103';
   const canvas=$('portraitView103'),ctx=canvas.getContext('2d');
   const view={canvas,ctx,turn:-.143,zoom:0,walk:false,rt:null};
   const mirror=$('mirror103'),options=$('choices103'),current=()=>canvas.isConnected&&state.modal==='closet103';
   const stage=studio??=display();
   let dirty=true,drag=null,prev=0;
   function frame(now){
     if(!current()){view.rt?.dispose();return}
     if(owner!==Citizen.profile.id||Citizen.expired){Life9.open('profile');return}
     if(!document.hidden&&!graphicsGate10.pending&&(dirty||now-prev>(view.walk?32:68))){
       stage.paint(view,now);prev=now;dirty=false
     }
     requestAnimationFrame(frame)
   }
   function lens(n){
     view.zoom=n;dirty=true;mirror.dataset.zone=n;
     for(const b of mirror.querySelectorAll('[data-zoom]'))b.setAttribute('aria-pressed',String(+b.dataset.zoom===n))
   }
   function spin(n){view.turn=shortAngle(view.turn+n);dirty=true}
   canvas.onpointerdown=e=>{
     if(e.button!==0||drag)return;
     canvas.setPointerCapture(e.pointerId);
     drag={x:e.clientX,id:e.pointerId}
   };
   canvas.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     spin((e.clientX-drag.x)*5.3/max(180,canvas.clientWidth));drag.x=e.clientX
   };
   canvas.onlostpointercapture=()=>{drag=null};
   canvas.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight','Home'].includes(e.code))return;
     e.preventDefault();spin(e.code==='Home'?-view.turn:e.code==='ArrowLeft'?-.206:.206)
   };
   $('left103').onclick=()=>spin(-PI/4);$('right103').onclick=()=>spin(PI/4);
   $('pose103').onclick=()=>{
      view.walk=!view.walk;
      const b=$('pose103');b.textContent=view.walk?'站定':'试走';b.setAttribute('aria-label',b.textContent);
      if(view.walk)lens(0);dirty=true
   };
   $('lenses103').onclick=e=>{
      const b=e.target.closest('[data-zoom]');if(b)lens(+b.dataset.zoom)
   };
   function group(k,choices){
      return '<section class="group103"><h3>'+k+'</h3><div class="values103">'+choices+'</div></section>'
   }
   function refresh(reset=false,focus=''){
     const setsForModel=sets.map(([name,info,preset],i)=>{
       const config=preset||Outfit9.resolve({model:v.model},state.seat);
       const on=!print&&['top','fabric','bottom','denim','shoes','hair','tint','hat','glasses'].every(k=>config[k]===v[k]);
       return '<button type="button" class="set103" data-set="'+i+'" aria-pressed="'+on+'">'+badge(i,v.model==='blue')+
          '<span><b>'+(!i&&v.model==='blue'?'蓝莓晴空':name)+'</b><small>'+info+'</small></span></button>'
     }).join('');
     const body=panels[tab][1].map(k=>{
       if(k==='print'){
          const keys=['',...Object.keys(items).filter(u=>items[u].cloth)];
          return group('衬衫印花',keys.map(u=>{
             const item=items[u],owned=!u||Citizen.profile.inventory[u]>0;
             return '<button data-print="'+u+'" class="print103" aria-pressed="'+(u===print)+'" type="button">'+
               (u?'<i class="weave9 print'+item.cloth+'" style="--shade:'+item.swatch+'"></i>':'<i></i>')+
               '<span>'+(item?.name||'素色面料')+'</span><small>'+(owned?u?'已拥有':'免费':'可试穿 · '+item.price+' 岛币')+'</small></button>'
          }).join(''))+'<div class="footnote103">试穿不会扣费。可到潮汐商场的衣橱专柜购买印花衫。</div>'
       }
       return group(label[k],Object.entries(spec[k]).map(([id,name])=>{
          const hue=colors[k]?.[id]||(id==='berry'?(v.model==='red'?(k==='fabric'&&v.top==='resort'?'#fff7e7':'#dd6465'):(k==='denim'?'#e0cbb0':v.top==='resort'?'#92b8e6':'#254874')):id==='canvas'?'#e7e8e2':'');
          const token=(hue?'<i style="--pigment:'+hue+'"></i>':'')+name;
          return '<button type="button" data-slot="'+k+'" data-id="'+id+'" aria-pressed="'+(id===v[k])+'">'+token+'</button>'
       }).join(''))
     }).join('');
     const top=reset?0:options.scrollTop;
     options.innerHTML=body+(tab===0?group('整套搭配',setsForModel)+'<div class="footnote103">拖动人物环顾穿搭。换套装会保留当前脸型、身形和妆容。</div>':'');
     options.scrollTop=top;
     if(focus)options.querySelector(focus)?.focus({preventScroll:true});
     for(const btn of $('tabs103').children)btn.setAttribute('aria-pressed',String(+btn.dataset.panel===tab));
     const can=acquired(),changed=fields.some(k=>v[k]!==saved[k])||print!==origin.wear;
     $('save103').disabled=pending||!can;
     $('restore103').disabled=pending||!changed;
     $('status103').textContent=!can?'试穿中 · 背包里还没有这件印花衫':pending?'正在保存…':
        changed?'仅自己可见，保存后生效':Citizen.persistent?'当前形象 · '+(NET?'双人房':'本机'):'本机储存不可用，形象仅在本次有效';
     stage.wear(v,print);dirty=true
   }
   $('tabs103').onclick=e=>{
      const b=e.target.closest('[data-panel]');if(!b||pending)return;
      tab=+b.dataset.panel;
      lens([0,2,2,0,1][tab]);refresh(true)
   };
   options.onclick=e=>{
      const b=e.target.closest('button');if(!b||pending)return;
      const d=b.dataset;
      if(d.slot){
         if(d.slot==='model'&&d.id!==v.model){
           const old=Outfit9.resolve({model:v.model},state.seat),next=Outfit9.resolve({model:d.id},state.seat);
           for(const k of fields)if(v[k]===old[k])v[k]=next[k];
           v.model=d.id
         }else v[d.slot]=d.id;
         if(d.slot==='top'&&d.id==='resort'||d.slot==='fabric')print='';
         if(d.slot==='hat'&&d.id!=='bare'&&['wind','ribbon'].includes(v.hair))v.hair=v.model==='red'?'tail':'crop';
         if(d.slot==='hair'&&['wind','ribbon'].includes(v.hair))v.hat='bare';
         if(d.slot==='body'||d.slot==='model'||d.slot==='shoes'||d.slot==='bottom'||d.slot==='denim')lens(0);
         if(d.slot==='top'||d.slot==='fabric')lens(1);
         refresh(false,'[data-slot="'+d.slot+'"][data-id="'+d.id+'"]')
      }else if(d.set!==undefined){
         const preset=sets[+d.set][2]||Outfit9.resolve({model:v.model},state.seat);
         for(const k of ['top','fabric','bottom','denim','shoes','hair','tint','hat','glasses'])v[k]=preset[k];
         print='';lens(0);refresh(false,'[data-set="'+d.set+'"]')
      }else if(d.print!==undefined){
         print=d.print;if(print&&v.top==='resort')v.top='shirt';
         lens(1);refresh(false,'[data-print="'+print+'"]')
      }
   };
   $('restore103').onclick=()=>{
     if(pending)return;
     v={...saved};print=origin.wear||'';view.turn=-.143;refresh()
   };
   function done(saved=false){if(typeof from==='function')from(saved);else if(from)Life9.open(from);else closeSheet()}
   $('cancel103').onclick=()=>{if(!pending)done()};
   $('save103').onclick=async()=>{
     if(pending||!acquired()||!current()||owner!==Citizen.profile.id)return;
     pending=true;refresh();
     let next;
     try{next=await Citizen.act('dress',{item:print,appearance:v})}
     catch(_){next={ok:false,message:'保存未完成，请检查房间连接后重试。'}}
     finally{pending=false}
     if(next.ok)Outfit9.update();
     if(!current())return;
     if(next.ok){done(true);if(typeof from!=='function')Life9.notice(Citizen.persistent?'已保存人物与穿搭':'形象已应用，仅在本次有效');return}
     refresh();$('status103').textContent=next.message||'保存未完成，请重试。'
   };
   lens(0);refresh(true);requestAnimationFrame(frame)
 }
 return {open,portrait}
})();
