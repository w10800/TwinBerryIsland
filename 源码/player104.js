// Player card. This module owns no world state, identity, saved data or
// network transport. The current sheet is the entire lifetime of a view.
const Player104=(()=>{
 'use strict';
 const escape=Life9.encode;
 const paths={
    closet:'M10 7a2 2 0 1 1 3 1.7L12 10v1L2.8 17a1 1 0 0 0 .6 1.8h17.2a1 1 0 0 0 .6-1.8L12 11',
    bag:'M8 6V5c0-3 8-3 8 0v1M5 17v-6a7 7 0 0 1 14 0v7q0 3-3 3H8q-3 0-3-3ZM5 12H3v5q0 1 2 1m14-6h2v5q0 1-2 1M8 21v-6q0-2 2-2h4q2 0 2 2v6M11 9h2',
    wallet:'M20 10V7H5q-3 0-1-2l12-3v5M3 6v12q0 2 2 2h15v-4m-3-6h4v6h-4a3 3 0 0 1 0-6Zm0 3h.1',
    flag:'M5 21V4m0 1c5-5 9 3 15-1l-2.5 5L20 14c-6 4-10-4-15 1',
    duo:'M8 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8Zm6-7a3.7 3.7 0 0 1 0 7M2 20c0-7 12-7 12 0m2-5q5 0 6 5',
    right:'m9 5 7 7-7 7',
    guide:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5.2-3.8-2.2 5.4-5.4 2.2 2.2-5.4Z',
    map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
    look:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    touch:'M9 14V5a1.5 1.5 0 0 1 3 0v6c0-2 3-2 3 0v1c0-2 3-2 3 0v1c0-2 3-2 3 0v3a6 6 0 0 1-6 6h-1c-3 0-4-1-6-3l-4-5c-1-2 1-3 3-2Zm-4-6a6 6 0 1 1 11-2',
    speak:'M19 17q-3 3-9 2l-5 2 1-4q-4-2-4-7C2 0 22 0 22 10q0 5-3 7ZM8 11h.1m3.9 0h.1m3.9 0h.1',
    back:'M20 12H4m7-7-7 7 7 7'
 };
 const icon=k=>'<svg class="ps-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
 const berry=blue=>'<svg class="ps-fruit" viewBox="0 0 50 50" aria-hidden="true"><use href="#'+(blue?'blue':'red')+'"/></svg>';
 const button=(k,t,cl='',extra='')=>'<button type="button" data-player104="'+k+'" class="'+cl+'" '+extra+'>'+t+'</button>';
 const cash=()=>typeof Wealth104!=='undefined'?Wealth104.open({id:'profile',service:'home'}):Life9.open('money');
 const mode=()=>!NET?'单机离线':state.stopping?'房间已关':state.full?'房间已满':
    !state.joined?($('net').textContent==='重新连接中'?'正在重连':'连接房间中'):state.peer?'双人在线':'房间在线';
 const peer=()=>NET&&state.joined&&!state.full&&!state.stopping?state.peer:null;
 const available=()=>Citizen.ready&&!Citizen.expired&&!state.full;
 const local=()=>NET?'开房电脑':Citizen.persistent?'本机浏览器':'仅本次有效';
 const source=()=>!available()?local():NET?'关页前注册，保留进度':Citizen.persistent?'进度保存在本机':'仅本次有效';
 const today=()=>IslandClock.minutes<340||IslandClock.minutes>1155?'night':
    IslandClock.minutes<435||IslandClock.minutes>990?'dusk':'day';
 const currentId=()=>[Citizen.profile.id,Citizen.profile.guest,Citizen.ready,Citizen.expired,Citizen.persistent].join('/');
 const distance=d=>d<1000?Math.round(d)+' 米':(d/1000).toFixed(1)+' 公里';
 function position(s){
    if(!s)return '站稳后，记下喜欢的地方';
    const d=rangeOf(s);
    if(d<2&&Math.abs(P.y-s.y)<1.6)return '上次就在这里';
    let name=typeof location10==='function'?location10(s.x,s.y,s.z):'';
    if(!name)name=(s.x<0?'西':'东')+Math.abs(Math.round(s.x))+' · '+(s.z>0?'南':'北')+Math.abs(Math.round(s.z));
    return name+' · '+distance(d)
 }
 // Hand-drawn coast in four planes. CSS selects lighting at local island time.
 function coast(){
    return `<svg class="ps-coast" viewBox="0 0 480 162" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
       <linearGradient id="psSky104" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset="1" stop-color="var(--haze)"/></linearGradient>
       <linearGradient id="psSea104" x2=".1" y2="1"><stop stop-color="var(--far)"/><stop offset="1" stop-color="var(--near)"/></linearGradient>
       <linearGradient id="psEdge104"><stop stop-color="#103f43"/><stop offset=".42" stop-color="#103f43" stop-opacity=".95"/><stop offset=".76" stop-color="#103f43" stop-opacity="0"/></linearGradient>
      </defs>
      <path fill="url(#psSky104)" d="M0 0h480v102H0Z"/>
      <circle cx="318" cy="55" r="30" fill="#fff4be" opacity=".2"/><circle cx="318" cy="55" r="22" fill="#fff5ce"/>
      <path fill="#fffbe4" opacity=".55" d="M353 31q11-3 20-2 4-5 9-5 4-9 13-6 8-12 26-3 7 4 9 9 11-2 18 6ZM211 67q5-6 14-4 13-19 27-9 7-1 12 7 9-2 16 6Z"/>
      <path stroke="var(--bird)" fill="none" stroke-width="1.6" stroke-linecap="round" d="M277 34q5-2 9 3 1-4 6-6m3 12q4-2 7 2 1-3 5-5m-44 3q4-1 7 3 0-4 4-5"/>
      <path fill="var(--ridge)" d="M167 91q18-23 37-13 17-10 33-2l10-1 22 10q25 0 40 8 26-12 47-36l11 2q19-17 41 1l26-1 19-14 12 3 15-9v64H167Z"/>
      <path fill="var(--rock)" d="M179 85q49-20 68-9l27 13 14 1 12 9 45-2 39-14 17-6 27 3 19-13 33-10v49H179Z"/>
      <path fill="url(#psSea104)" d="M0 99h480v63H0Z"/>
      <path fill="none" stroke="#fff5c8" stroke-linecap="round" opacity=".7" d="M310 101h14m-20 3h21m-13 3h7m3 3h12m-13 3h4m-23 3h17m10 4h9m-43 2h14m-9 4h23m-38 8h24m2 5h10m-64-19h19m153-13h42m-13 20h20m-179 17h10m-72-33h20m78 7h12"/>
      <g transform="translate(277 75)"><path d="M0 26Q4 13 13 1v25Z" fill="#fff9df"/><path d="m15 7 8 18h-8z" fill="#f8b37f"/><path d="m-2 28 28-1-5 5H2Z" fill="#633e34"/><path d="M1 35h20m-25 4H7m7 2h3" stroke="#ffedd2" opacity=".77"/></g>
      <path fill="#0d4443" d="m480 119-13 3-6 5-19 4-13 9-12 2-39 20h102zM0 97l130-5 86 24 24-1 16 7 15 14 17 3 29 23H0Z"/>
      <path fill="url(#psEdge104)" d="M0 0h480v162H0Z"/>
     </svg>`
 }
 // The cache is one transparent still, invalidated on any change of outfit.
 // No pixels, names, addresses or session tokens are saved outside this view.
 let imageKey='',still=null;
 function picture(root){
    const canvas=root.querySelector('canvas');
    if(!canvas||!available())return;
    const p=Citizen.profile,v=Outfit9.resolve(p.appearance,state.seat,p.wear);
    const key=JSON.stringify([v,p.wear,fxPreference==='ultra']);
    if(canvas.dataset.photo===key)return;
    canvas.parentElement.classList.remove('ps-ready');
    if(key===imageKey&&still){
       canvas.width=still.width;canvas.height=still.height;
       canvas.getContext('2d').drawImage(still,0,0)
    }else{
       if(!Closet103.portrait?.(canvas,v,p.wear))return;
       still=document.createElement('canvas');
       still.width=canvas.width;still.height=canvas.height;
       still.getContext('2d').drawImage(canvas,0,0);imageKey=key
    }
    canvas.dataset.photo=key;canvas.parentElement.classList.add('ps-ready')
 }
 function card(welcome){
    const p=Citizen.profile,visitor=p.guest;
    const nick=available()?(visitor?roleNow():p.name):Citizen.expired?'重新登录':'存档暂不可用';
    const entry=Citizen.expired?button('login','登录原账号','ps-paper'):
      !available()?button('refresh','重试读取','ps-paper'):
      visitor?(NET||Citizen.persistent?button('login','登录','ps-paper')+button('register','注册','ps-glass'):'<small>请允许浏览器保存数据。</small>'):
      button('account','管理账号'+icon('right'),'ps-glass');
    const owner=!available()?'':visitor?'游客':'岛民 #'+p.id;
    return `<div class="ps-cover" data-light="${today()}">${coast()}
      <div class="ps-portrait" aria-hidden="true"><span>${berry(state.seat)}</span><canvas></canvas></div>
      <div class="ps-data">
        <div class="ps-status"><i></i><span data-mode>${mode()}</span>${owner?' · '+owner:''}</div>
        <strong data-nick class="${nick.length>9?'ps-long':''}">${escape(nick)}</strong>
        <div data-source>${escape(available()&&!visitor?roleNow()+' · '+local():source())}</div>
        <div class="ps-entry">${entry}</div>
      </div>
     </div>`+(welcome?guide():dashboard())
 }
 function dashboard(){
    return (available()?`<div class="ps-tools">${button('closet',icon('closet')+'衣橱')}${button('bag',icon('bag')+'背包')}${button('wallet',icon('wallet')+'钱包')}</div>
     <div class="ps-line">
      <div class="ps-label">${icon('flag')}<div><strong>旅行记录</strong><span data-place></span></div></div>
      <div class="ps-buttons">${button('save','记下这里')}${button('resume','回到上次','ps-main','hidden')}</div>
     </div>`:
     `<div class="ps-note">${Citizen.expired?'登录已过期，交易已暂停。重新登录可取回原账号。':'暂时无法读取进度。请检查'+(NET?'房间连接':'浏览器存储权限')+'后重试。'}</div>`)+
     `<div class="ps-line ps-room">
       <div class="ps-label"><span data-symbol></span><div><strong data-friend></strong><span data-range></span></div></div>
       <div class="ps-buttons">${button('chat',icon('speak'),'','aria-label="和同伴说句话" title="和同伴说句话" hidden')}${button('follow','跟随','','hidden')}${button('meet','会合','ps-main','hidden')}${button('room','邀请同伴','ps-main')}</div>
     </div>
     <div class="ps-foot">${button('welcome',icon('guide')+'上岛指南','ps-quiet')}${button('room','房间信息','ps-quiet','data-settings hidden')}${button('close','继续探索'+icon('right'),'ps-quiet')}</div>`
 }
 function guide(){
    const hints=touchMode?[
       ['look','左手移动，右手转身','推左下摇杆，右手拖动画面环顾。'],
       ['touch','走近再互动','靠近岛民或设施，轻点画面上的提示。'],
       ['map','去想去的地方','轻点小地图选目的地，点左上角头像找同伴。']
    ]:[
       ['look','沿海岸散步','用 WASD 移动，拖动鼠标环顾。Esc 释放鼠标。'],
       ['touch','走近再互动','靠近岛民或设施，看到提示后按 E。'],
       ['map','去想去的地方','按 M 打开地图，按 I 邀请同伴。']
    ];
    return '<div class="ps-lessons">'+hints.map(([i,t,b])=>'<div class="ps-label">'+icon(i)+'<div><strong>'+t+'</strong><span>'+b+'</span></div></div>').join('')+
     '</div><div class="ps-pair">'+button('home','我的名片')+button('close','进入双莓岛','ps-main')+'</div>'
 }
 function account(page){
    const p=Citizen.profile,expired=Citizen.expired;
    const back=button('home',icon('back')+'我的名片','ps-quiet');
    if(page==='logout'||page==='fresh')return `<div class="ps-about">${expired?'这次会启用新游客和新钱包。原注册账号仍可重新登录。':'将以游客身份回到起点。'+escape(p.name)+' 的进度保留在'+local()+'。'}${NET?'此操作不会关闭双人房间。':''}</div>
      <div class="ps-pair">${button('home','取消')}${button('confirm',expired?'开始新旅程':'确认退出','ps-danger')}</div>`;
    if(!p.guest&&!expired)return `<div class="ps-about"><strong>${escape(p.name)}</strong><span>岛民号 #${p.id} · ${local()}</span>
     <p>把岛民号告诉同伴，就能在同一存档里申请共建。</p></div>
     <div class="ps-pair">${button('details','账号与存档')}${button('logout','退出账号','ps-danger')}</div>${back}`;
    const reg=page==='register';
    const reason=expired?'重新登录原来的房间账号，继续上次的旅行。':
      reg?'注册会保留当前游客的背包、岛币、造型和旅行记录。':
      NET?'登录后将清除当前游客的物品、岛币和明信片，释放客房。想保留进度，请选注册。':'切换到已有账号，当前游客进度仍留在本机。';
    return `<form class="ps-form" autocomplete="off">
       <div class="ps-note">${reason}</div>
       <label>岛民名<input name="resident" required maxlength="32" autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="2 至 16 个字" aria-describedby="psHint104"></label>
       <label>游戏专用密码<input name="secret" type="password" required maxlength="256" autocomplete="new-password" placeholder="8 至 128 位" aria-describedby="psHint104"></label>
       <div id="psHint104">${NET?'只在可信局域网使用游戏专用密码。账号保存在开房电脑。':'请使用游戏专用密码。在原浏览器、原网页位置登录。'}双人房与单机分别存档。</div>
       ${NET&&!reg&&!expired?'<label class="ps-check"><input type="checkbox" required>我已了解，登录会清除这次游客进度</label>':''}
       <button type="submit" class="ps-main">${reg?'注册并保留游客进度':expired?'重新登录':'登录'}</button>
      </form><div class="ps-foot">${back}${expired?button('fresh','改用新游客','ps-quiet'):reg?button('login','已有账号，去登录','ps-quiet'):button('register','注册新账号','ps-quiet')}</div>`
 }
 let active=null;
 function close(){
    if(active?.live()){active.release();closeSheet()}
 }
 function room(){
    if(state.modal==='build9')return false;
    showRoom();return true
 }
 function open(page='home',message=''){
    if(state.modal==='build9'||state.modal==='closet103'||Trips.active)return false;
    if(state.full||page==='room')return room();
    if(!['home','welcome','account','login','register','logout','fresh'].includes(page))page='home';
    const p=Citizen.profile;
    if(page==='fresh'&&!Citizen.expired||page==='logout'&&p.guest)page='home';
    if(!['home','welcome'].includes(page)){
       if(!Citizen.ready&&!Citizen.expired)page='home';
       else if(Citizen.expired&&page!=='fresh')page='login';
       else if(!p.guest&&page!=='logout')page='account';
       else if(!NET&&!Citizen.persistent)page='home';
       else if(p.guest&&page==='account')page='login'
    }
    active?.release();
    const title={home:'我的名片',welcome:'初到双莓岛',account:'我的账号',login:Citizen.expired?'登录已过期':'登录岛民账号',
       register:'注册岛民账号',logout:'退出当前账号？',fresh:'开始新的游客旅程？'}[page];
    const profile=page==='home'||page==='welcome';
    const body=profile?card(page==='welcome'):account(page);
    sheet('player104',title,'<div id="pass104">'+body+'<div id="moveError" role="status" aria-live="polite" hidden></div></div>');
    const panel=$('sheet'),root=$('pass104'),alert=$('moveError'),shade=$('shade');
    const $in=k=>root.querySelector(k),control=k=>$in('[data-player104="'+k+'"]');
    panel.className='player104';
    const saved=['role','aria-modal','aria-labelledby'].map(k=>[k,panel.getAttribute(k)]);
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','heading');
    const id=currentId(),abort=new AbortController();
    let pending=false,oldState='',oldSeat='',handle=0;
    const live=()=>state.modal==='player104'&&root.isConnected&&!shade.hidden;
    function report(text,ok=false){
       if(!live())return;
       alert.hidden=!text;alert.textContent=text;alert.classList.toggle('ps-good',ok);
       if(text&&ok&&profile)$in('.ps-cover').after(alert);
       if(text)alert.scrollIntoView({block:'nearest'})
    }
    function update(force=false){
       if(!live()){release();return}
       if(state.full){room();return}
       if(pending)return;
       if(currentId()!==id){
          open(Citizen.expired?'login':'home');return
       }
       if(!profile)return;
       const q=peer(),join=q&&Trips.canJoin(),status=mode();
       const token=[status,!!q,join,q?.mode,q&&Math.round(rangeOf(q)),state.seat,today()].join('/');
       if(!force&&token===oldState)return;
       oldState=token;
       $in('[data-mode]').textContent=status;
       const cover=$in('.ps-cover');
       cover.dataset.light=today();
       cover.classList.toggle('ps-live',!!(NET&&state.joined&&!state.stopping));
       if(available()){
          if(p.guest)$in('[data-nick]').textContent=roleNow();
          else $in('[data-source]').textContent=roleNow()+' · '+local();
          if(state.seat!==oldSeat||force){
             cancelAnimationFrame(handle);
             $in('.ps-portrait span').innerHTML=berry(state.seat);
             handle=requestAnimationFrame(()=>{
                if(live())try{picture(root)}catch(e){console.warn('玩家名片暂用席位徽章',e)}
             })
          }
       }
       oldSeat=state.seat;
       if(page==='welcome')return;
       if(available()&&force){
          const s=Citizen.profile.position;
          $in('[data-place]').textContent=position(s);
          control('resume').hidden=!s;
          control('save').textContent=s?'更新位置':'记下这里'
       }
       const symbol=$in('[data-symbol]'),key=q?peerNow():'';
       if(symbol.dataset.face!==key){symbol.dataset.face=key;symbol.innerHTML=q?berry(!state.seat):icon('duo')}
       $in('[data-friend]').textContent=q?peerNow()+' · 在线':!NET?'双人房间':state.joined&&!state.stopping?'等待同伴':status;
       $in('[data-range]').textContent=q?distance(rangeOf(q))+(join?' · 可加入活动':q.mode?' · '+q.mode:''):
          !NET?'连接同一 Wi-Fi，和同伴上岛':state.stopping?'重新打开启动器即可开房':!state.joined?'连接恢复后会自动更新':'分享房间地址或二维码';
       const before=document.activeElement;
       for(const action of ['chat','follow','meet'])control(action).hidden=!q;
       control('meet').textContent=join?'加入活动':'会合';
       control('room').hidden=!!q;
       control('room').textContent=!NET?'如何邀请':state.stopping||!state.joined?'房间信息':'邀请同伴';
       $in('[data-settings]').hidden=!q;
       if(before?.hidden&&root.contains(before))control(q?'meet':'room').focus({preventScroll:true})
    }
    function release(){
       if(abort.signal.aborted)return;
       abort.abort();watch.disconnect();off();clearInterval(timer);cancelAnimationFrame(handle);
       for(const [key,value] of saved){
          if(value===null)panel.removeAttribute(key);else panel.setAttribute(key,value)
       }
       if(active?.live===live)active=null
    }
    const watch=new MutationObserver(()=>{if(!live())release()});
    watch.observe($('content'),{childList:true});watch.observe(shade,{attributes:true,attributeFilter:['hidden']});
    const off=Citizen.on(()=>update(true)),timer=NET?setInterval(update,400):0;
    active={live,release};
    function key(e){
       if(!live()||e.altKey||e.metaKey||e.ctrlKey)return;
       // Let the IME consume Escape before the game's global close handler.
       if(e.isComposing){if(e.code==='Escape')e.stopImmediatePropagation();return}
       if(e.code==='Tab'){
          const choices=[...panel.querySelectorAll('button:enabled,input:enabled')].filter(a=>a.getClientRects().length);
          if(!choices.length)return;
          const n=choices.indexOf(document.activeElement);
          if(n===-1||n===(e.shiftKey?0:choices.length-1)){
             e.preventDefault();(e.shiftKey?choices.at(-1):choices[0]).focus()
          }
          return
       }
       if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return}
       // The world map normally pre-empts a sheet. Preserve IME, typing,
       // native button activation and all of the browser's editing shortcuts.
       if(e.target.matches?.('input,textarea,select,[contenteditable]'))return;
       if(['KeyM','KeyI','KeyU','KeyB','KeyT'].includes(e.code)){
          e.preventDefault();e.stopImmediatePropagation();
          if(!e.repeat&&!pending&&!Life9.pending&&profile){
             if(e.code==='KeyM')showMap();
             else if(e.code==='KeyI')room();
             else if(e.code==='KeyT'&&peer())showChat();
             else if(available()&&e.code==='KeyU')closet();
             else if(available()&&e.code==='KeyB')Life9.open('bag')
          }
       }
    }
    addEventListener('keydown',key,{capture:true,signal:abort.signal});
    function closet(){
       Closet103.open(saved=>{
          closeSheet();open('home',saved?(Citizen.persistent?'已保存形象和穿搭。':'形象仅本次有效。'):'')
       })
    }
    // Never let a response to a dismissed form navigate its successor.
    async function run(task){
       if(!live()||pending||Life9.pending)return;
       pending=true;root.setAttribute('aria-busy','true');
       try{await task()}
       catch(_){report('暂时无法完成，请检查存档或连接后重试。')}
       finally{pending=false;root.removeAttribute('aria-busy');if(live())update(true)}
    }
    function change(call,leave=false){
       return run(async()=>{
          let feedback='';
          const ok=await Life9.transact(call,()=>{},(text,success)=>{
             if(success)feedback=text;else report(text)
          });
          if(!ok||!live())return;
          if(leave)warpTo('start',{silent:true});else chime();
          open('home',feedback)
       })
    }
    const form=$in('form');
    if(form)form.onsubmit=e=>{
       e.preventDefault();
       if(!live()||pending||state.full)return;
       if(Life9.pending){report('正在处理上一个操作，请稍候。');return}
       if(currentId()!==id){update(true);return}
       const name=form.elements.resident.value.trim(),secret=form.elements.secret.value;
       if(!name){report('请填写岛民名。');return}
       form.elements.secret.value='';
       report('');
       change(()=>page==='register'?Citizen.register(name,secret,p.id):Citizen.login(name,secret))
    };
    root.onclick=e=>{
       const b=e.target.closest('[data-player104]');
       if(!b||!live()||pending||b.hidden||!root.contains(b))return;
       if(state.full){room();return}
       if(currentId()!==id){update(true);return}
       const k=b.dataset.player104;
       if(Life9.pending&&k!=='close'){report('正在处理上一个操作，请稍候。');return}
       if(['chat','meet','follow'].includes(k)&&!peer()){
          update(true);report('同伴暂时离开了岛。');return
       }
       report('');
       switch(k){
         case 'close':introDone();close();break;
         case 'closet':closet();break;
         case 'bag':Life9.open('bag');break;
         case 'wallet':cash();break;
         case 'room':room();break;
         case 'chat':showChat();break;
         case 'follow':navigateTo('peer');break;
         case 'meet':warpTo('peer');if(live()&&!alert.hidden)alert.scrollIntoView({block:'nearest'});break;
         case 'save':run(()=>Life9.saveAt((text,ok)=>report(ok&&!Citizen.persistent?'已记下位置，仅本次有效。':text,ok)));break;
         case 'resume':Life9.resume(report);break;
         case 'details':Life9.open('profile');break;
         case 'refresh':run(async()=>{const r=await Citizen.refresh();if(!r.ok)report(r.message)});break;
         case 'confirm':change(()=>Citizen.logout(),true);break;
         default:open(k)
       }
    };
    update(true);
    $('close').focus({preventScroll:true});
    if(message)report(message,true);
    return true
 }
 // Keep I, the plus sign and the original room sheet for invitation, QR,
 // host shutdown and full-room auto-join. Do not enlarge the permanent HUD.
 const entry=$('invite');
 entry.title='我的名片 · Shift + I　邀请同伴 · I';
 entry.setAttribute('aria-label','我的名片与邀请同伴');
 entry.setAttribute('aria-haspopup','dialog');
 entry.setAttribute('aria-describedby','name net');
 entry.onclick=e=>e.target.closest('#joinIcon')?room():open();
 addEventListener('keydown',e=>{
    if(e.code!=='KeyI'||!e.shiftKey||e.repeat||e.isComposing||e.metaKey||e.altKey||e.ctrlKey||
       state.modal||Trips.active||state.full||document.body.dataset.ready!=='true'||
       e.target.matches?.('input,textarea,select,[contenteditable]'))return;
    e.preventDefault();e.stopImmediatePropagation();open()
 },true);
 return {open,close,room}
})();
