// The island handbook is also the entrance to physical places. All purchases,
// licences and receipts come back through Citizen, including in solo play.
const Life9=(()=>{
 const catalog=Citizen.catalog,{items,hotels,recipes,services,jobs,build}=catalog;
 const pages={},me=()=>Citizen.profile,all=()=>Citizen.plots,inventory=k=>me().inventory[k]||0;
 const encode=s=>String(s??'').replace(/[&<>"']/g,u=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[u]));
 const fmt=n=>Math.round(n||0).toLocaleString('zh-CN'),coins=n=>fmt(n)+' 岛币';
 const clock=()=>Citizen.now(), countdown=t=>max(0,Math.ceil(t-clock()));
 const remain=t=>Math.floor(countdown(t)/60)+'分'+String(countdown(t)%60).padStart(2,'0')+'秒';
 const date=t=>new Date(t*1000).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
 const energy=o=>[o.energy?'精力 '+signed(o.energy):'',o.hunger?'饱腹 '+signed(o.hunger):''].filter(Boolean).join('　');
 const signed=n=>(n>0?'+':'')+n;
 const recipe=(o,own=false)=>Object.entries(o||{}).map(([k,n])=>'<span class="'+(own&&inventory(k)<n?'short':'')+'">'+items[k].name+' × '+n+(own?'（有 '+inventory(k)+'）':'')+'</span>').join(' · ');
 const icons={
   profile:'M8 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M4 21v-2c0-7 16-7 16 0v2',
   home:'M2 12L12 3l10 9M5 10v11h14V10m-9 11v-7h4v7',
   guide:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2ZM9 3v15m6-12v15',
   bag:'M6 9V6a6 5 0 0 1 12 0v3M4 8h16l1 13H3Zm4 3v1m8-1v1',
   money:'M20 9V6H4V4L16 2v4M4 6v14h16v-5m-4-5h6v5h-6a2 2 0 0 1 0-5Z',
   land:'M3 4v16h18V8h-8V4Zm10 4v4m0 4v4M3 13h6M14 3h7v2',
   sun:'M2 17h20M6 20h12M5 14a7 7 0 0 1 14 0M12 1v3M2 5l2 2m18-2-2 2',
   route:'M3 5h12a4 4 0 1 1 0 8H9a3 3 0 1 0 0 6h12m-4-4 4 4-4 4',
   compass:'M4 5l17-2-3 17-4-10Z',
   case:'M3 7h18v14H3Zm5 0V3h8v4M3 13h18m-10-1v3h2v-3Z'
 };
 const icon=id=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
 const nav=[['home','今日'],['guide','去玩'],['bag','背包'],['money','钱包'],['land','建造'],['profile','账号']];
 const bind=[],areas=Land9.areas;
 let route=null,receipt=null,busy=false,lastID=0,lastRefresh=0,pageToken=0;
 const button=(text,fn,cl='',id='',attr='')=>{
   const k=bind.push(fn)-1;
   return '<button type="button" '+(id?'id="'+id+'" ':'')+'data-menu9="'+k+'" class="'+cl+'" '+attr+'>'+text+'</button>'
 };
 const go=(name,title,sub='',arg=null,cl='')=>button('<span>'+title+(sub?'<small>'+sub+'</small>':'')+'</span><em>›</em>',()=>open(name,arg),'destination '+cl);
 const line=(title,note,controls='',cl='')=>'<div class="serviceLine '+cl+'"><div><strong>'+title+'</strong><small>'+note+'</small></div><aside>'+controls+'</aside></div>';
 const block=(title,detail='')=>'<div class="rowTitle"><h3>'+title+'</h3><small>'+detail+'</small></div>';
 const runTo=(id,fn=null)=>{if(warpTo(id,{silent:!!fn}))fn?.()};
 const arrive=(id,label='前往',fn=null)=>button(label,()=>runTo(id,fn),'direction','','data-travel="'+id+'"');
 const goto=(id,serviceKey=id,label='前往')=>arrive(id,label,()=>service(serviceKey));
 const grid=content=>'<div class="civilGrid">'+content+'</div>';
 const row=content=>'<div class="row">'+content+'</div>';
 const note=body=>'<p class="note9">'+body+'</p>';
 const badge=(v,cl='')=>'<span class="chip9 '+cl+'">'+v+'</span>';
 const live=t=>'<span data-remain9="'+t+'">'+remain(t)+'</span>';
 const counter=(desc,field='qty9',n=1,maximum=20,minimum=1)=>`<label class="qty9">${desc}<input id="${field}" type="number" step="1" inputmode="numeric" value="${n}" min="${minimum}" max="${maximum}" autocomplete="off"></label>`;
 const num=(id='qty9')=>+$(id)?.value;
 const serviceRow=(id,title='',next=null)=>{
   let s=services[id];
   return line(title||s.name,[energy(s),recipe(s.give),s.need?'需要 '+recipe(s.need):''].filter(Boolean).join(' · '),button(s.price?coins(s.price):'免费使用',()=>tx('service',{id},next),'pay9','','data-svc9="'+id+'"'))
 };
 function notice(msg,ok=true){
   receipt={msg,ok,until:performance.now()+5200};
   const out=$('receipt9');
   if(out&&(state.modal==='life'||state.modal==='preview')){out.hidden=false;out.className=ok?'':'failed';out.textContent=msg}
   else toast(msg,2.94)
 }
 function flush(){
   if(!receipt)return;
   const el=$('receipt9');
   if(performance.now()>receipt.until){receipt=null;if(el)el.hidden=true}
   else if(el){el.textContent=receipt.msg;el.hidden=false;el.className=receipt.ok?'':'failed'}
 }
 function navigator(tab){
  return `<nav aria-label="岛上生活">${nav.map(([key,label])=>button(icon(key)+label,()=>open(key),tab===key?'selected':'','','data-tab9="'+key+'"')).join('')}</nav>`
 }
 function hud(){
   const p=me();
   if(!p)return;
   $('funds').textContent=Citizen.expired?'登录':fmt(p.cash);
   $('civil').title=p.name+' · 钱包 '+coins(p.cash)+' · 岛上生活 L';
   const text=$('hudName9');if(text)text.textContent=p.name;
   for(const [u,v] of Object.entries({wallet:p.cash,deposit:p.bank,energy:p.energy,hunger:p.hunger})){
     for(const e of document.querySelectorAll('[data-stat9="'+u+'"]'))e.textContent=fmt(v);
     for(const e of document.querySelectorAll('[data-bar9="'+u+'"]'))e.style.width=v+'%'
   }
 }
 function bindUI(){
   const handlers=bind.slice(),token=pageToken;
   for(const el of document.querySelectorAll('#content [data-menu9]')){
     const fn=handlers[+el.dataset.menu9];
     el.onclick=async event=>{
       if(busy||!fn||token!==pageToken)return;
       if(!el.isConnected)return;
       try{await fn(event)}catch(e){
         console.error('岛上生活操作异常',e);notice('这次操作没有完成，请核对背包和账本。',false)
       }
     }
   }
 }
 function open(name='home',arg=null,keep=false){
   if(state.full||state.modal==='build9')return;
   if(Citizen.expired){name='profile';arg=false}
   if(!pages[name])name='home';
   if(!state.started)introDone();
   if(Trips.active&&['land','profile','parcel'].includes(name))Trips.leave(true);
   const oldPage=route?.name;
   const offset=keep?$('sheet').scrollTop:0;
   pageToken++;bind.length=0;
   route={name,arg,stamp:panelStamp(name,arg)};
   const data=pages[name](arg)||{};
   const {title='岛上生活',tab='home',html='',onload}=data;
   if(!keep||oldPage!==name)receipt=null;
   const balance='<div class="currency9">'+icon('money')+'<b data-stat9="wallet">'+fmt(me().cash)+'</b> 岛币</div>';
   const status='<div id="receipt9" role="status" aria-live="polite" hidden></div>';
   const top=`<div class="bookTop"><small>ISLAND JOURNAL　 /　${NET?'双人房':'单机'}</small>${balance}</div>`;
   sheet('life',title,top+navigator(tab)+status+'<div id="lifeBody">'+html+'</div>');
   $('sheet').className='civilBook';
   bindUI();hud();onload?.();flush();
   if(offset)$('sheet').scrollTop=offset;
 }
 function back(){if(route&&state.modal==='life')open(route.name,route.arg,true)}
 function page(name,fn){pages[name]=fn}
 function preview(title,html,onload){
   pageToken++;sheet('preview',title,html);$('sheet').className='construction';
   bindUI();onload?.();flush()
 }
 function prepare(){bind.length=0;receipt=null}
 async function transact(call,next=null,report=notice){
   if(busy)return false;
   busy=true;
   const old=pageToken,modal=state.modal;
   $('sheet').classList.add('working9');let answer;
   try{answer=await call()}finally{busy=false;$('sheet').classList.remove('working9')}
   hud();
   if(!answer?.ok){report(answer?.message||'未能完成。',false);return false}
   if(old===pageToken&&modal===state.modal){
     if(next)await next(answer);else back()
   }
   if(answer.message)report(answer.message,true);
   return true
 }
 const tx=(key,p={},next=null,report=notice)=>transact(()=>Citizen.act(key,p),next,report);
 const saveAt=(report=notice)=>{
   if(state.ride||state.airborne||state.boat||state.travel||Trips.active||state.swim){report('先在岸上停稳，再记录位置。',false);return}
   return transact(()=>Citizen.save({x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch}),null,report)
 };
 function resume(report=notice){
   const s=me().position;if(!s)return;
   if(!permitted9(s.x,s.y,s.z)){report('房卡或权限已变更，当前位置已保留。',false);return}
   const pos=safeSite(s.x,s.z,s.y,false,4.8,state.peer)||Massif.restoredSite(s,state.peer);
   if(!pos){report('记录位置附近没有安全落点。',false);return}
   if(Trips.active)Trips.leave(true);game.cancelRace?.();state.nav='';state.ride=null;
   place(pos.x,pos.z,s.yaw,s.pitch,pos.y);clearKeys();introDone();closeSheet();optics.reset();toast('已回到上次记录的位置。')
 }
 async function award(id){
   if(!jobs[id])return false;
   const r=await Citizen.act('job',{id});
   if(r.ok){chime();notice(jobs[id].name+' · +'+coins(jobs[id].reward)+(jobs[id].give?' · '+Object.keys(jobs[id].give).map(k=>items[k].name+' × '+jobs[id].give[k]).join('、'):''));back()}
   else notice(r.code==='COOLDOWN'?'已完成 · 本轮奖励已领取，下次稍后再来。':r.message,false);
   return !!r.ok
 }
 async function pay(id){return tx('service',{id},()=>{})}
 function fillMeter(k,title,v){return `<div class="vital"><span>${title}</span><i><i style="width:${v}%" data-bar9="${k}"></i></i><b data-stat9="${k}">${v}</b></div>`}
 function stats(){
   return '<div class="stats9">'+fillMeter('energy','精力',me().energy)+fillMeter('hunger','饱腹',me().hunger)+'</div>'
 }
 function roomName(h){
   return Resort9.hotelRooms.find(a=>a.id===h.id&&a.n===Number(h.room))?.code||h.room
 }
 function cardInfo(){
   let p=me(),h=p.hotel;
   return `<div class="residentPass">
     <div class="passID"><span>${p.guest?'访客通行证':'岛民证　#'+p.id}</span><span>${NET?'同岛房间':'本机'}　/　${IslandClock.name()}</span></div>
     <h3 id="hudName9">${encode(p.name)}</h3>
     <div>${h?hotels[h.id].name+'　'+roomName(h)+' 室 · '+live(h.until):p.home?'风铃庭院　'+p.home+' 号':'月牙湾 · 双莓岛'}</div>
     ${stats()}
   </div>`
 }
 page('home',()=>{
   let p=me(),x=p.home,h=p.hotel;
   const p0=all().filter(q=>q.owner===p.id),tasks=Object.values(p.quests).reduce((n,a)=>n+a,0);
   let html=cardInfo();
   html+=line('人物衣橱','调整面容、身形和穿搭',button('更换形象',()=>Closet103.open('home'),'main9','looksHome103'));
   if(p.guest)html+=line('把这次旅行留下来','注册时保留游客的背包、岛币和建筑。',button('登录 / 注册',()=>open('profile'),'main9','beginAccount'));
   if(h)html+=line(hotels[h.id].name+'　'+roomName(h)+' 室','房卡有效至 '+date(h.until),button('回房间',()=>Resort9.enterHotel(h.id,+h.room),'main9')+button('房卡',()=>open('hotel',h.id)));
   if(x)html+=line('回到自己的家',x+' · '+encode(Land9.current(x)?.blueprint?.name||'风铃庭院'),arrive('lot'+x,'回家'));
   html+=block('今天去哪里','已完成 '+tasks+' 次岛上活动');
   html+=row(button('全部玩法',()=>open('guide'),'main9')+button('建房开店',()=>open('land'),'','buildNow9')+button('账号与存档',()=>open('profile')));
   const event=IslandClock.minutes<390||IslandClock.minutes>1134?['nightShow','逐浪灯阵','为海面编排三幕灯光演出']:IslandClock.minutes>982?['terrace','落日露台','正好去看晚霞']:['crestGate','岚谷山门','列车上山，去看银涧瀑布'];
   html+=grid([
     [event[0],event[1],event[2]],['beachClub','贝帆海滩','潜水、冲浪、钓鱼和排球'],['visitor','中央港','购物、寄存和旅行服务'],['hoodHome','榕荫里','走进南庭住宅和玻璃温室']
    ].map(([id,t,n])=>button('<span>'+t+'<small>'+n+'</small></span><em>↗</em>',()=>runTo(id),'destination','','data-trip9="'+id+'"')).join(''));
   html+=block('在岛上生活');
   html+=grid(go('directory','找服务','吃饭、洗衣、看诊、住店')+go('work','接委托','送行李、采购和给旅店送餐')+go('land','建造与经营',p0.length?'管理 '+p0.length+' 处建筑':'挑地块，设计小店和家')+go('hotels','选一家度假酒店','海湾套房、温泉旅馆和两家小客舍'));
   for(const q of p0){
    if(q.batch)html+=line(items[q.batch.item].name+' × '+q.batch.qty,countdown(q.batch.until)?'完工还需 '+live(q.batch.until):'可以收货了',button('去工坊',()=>open('parcel',q.id),'main9'));
    if(q.earnings)html+=line('商铺待结算',coins(q.earnings),button('查看',()=>open('parcel',q.id)))
   }
   return {title:'岛上生活',html}
 });
 page('profile',(register=false)=>{
   let p=me(),online=!!NET,local='当前浏览器的本机存档';
   const source=online?'开房电脑上的存档':local;
   const expired=Citizen.expired;
   let html=expired?block('房间登录已过期','已暂停交易')+
     note('用原岛民名重新登录即可继续。游客进度只在原会话有效，开始新的游客旅程会启用新钱包。'):
     cardInfo()+block('岛上账号',source);
   if(p.guest){
    html+=`<form id="login9" autocomplete="off">
     <div class="choice9">${expired?'':button('登录',()=>open('profile',false),!register?'main9':'','pickLogin')+button('注册新账号',()=>open('profile',true),register?'main9':'','pickRegister')}</div>
     <label>岛民名<input id="resident9" name="resident" autocomplete="off" placeholder="2 至 16 个字" maxlength="32" required></label>
     <label>游戏专用密码<input id="secret9" type="password" autocomplete="new-password" placeholder="至少 8 位，请使用独立密码" maxlength="256" required></label>
     <button class="main9" id="auth9" type="submit">${register?'注册并保留游客进度':'登录我的账号'}</button></form>`;
    if(expired)html+=row(button('以新游客身份开始',()=>transact(()=>Citizen.logout(),()=>open('home')),'','freshGuest9'));
    else html+=note(register?'注册成功会把当前游客资产和建造进度转入新账号。请不要填写真实姓名或常用密码。':(NET?'登录已有账号会结束当前游客身份，清除游客的钱包、物品和明信片，并释放客房。要保留本次进度，请选注册新账号。':'登录已有账号会切换到它的背包、房卡和建筑。游客进度留在原来的游客存档。'))
   }else html+=line('岛民号　'+p.id,'可将岛民号告诉同伴，用于申请共建。',button('退出账号',()=>transact(()=>Citizen.logout(),()=>{warpTo('start',{silent:true});open('profile')}),'','logout9'));
   if(!expired){
     html+=block('旅行记录');
     html+=line(p.position?'已记录位置':'还没有记录位置',p.position?'东向 '+Math.round(p.position.x)+' m · 北向 '+Math.round(-p.position.z)+' m':'站在喜欢的房间或海岸保存，登录后可以回来。',button('记下这里',()=>saveAt(),'','savePos9')+(p.position?button('回到这里',()=>resume(),'main9','resume9'):''));
   }
   html+=line('邀请同伴','两台设备连接同一个可信 Wi-Fi。',button('双人房间',showRoom)+(typeof Player104==='undefined'?'':button('我的名片',()=>Player104.open(),'','myPass104')));
   html+=note(online?'房间使用局域网 HTTP。请只和信任的同伴游玩，使用游戏专用密码。账号跟随这台开房电脑。':'单机与双人房间各自存档。单机请在同一个浏览器、同一网页位置登录。清理网站数据可能清除存档。');
   if(!online&&!Citizen.persistent)html+=note('浏览器无法持久保存这份进度。请允许本机储存或开启双人房间。');
   return {title:'岛民档案',tab:'profile',html,onload:()=>{
     if(!$('login9'))return;
     $('login9').onsubmit=async event=>{
       event.preventDefault();
       const username=$('resident9').value.trim(),secret=$('secret9').value;
       const fn=register?Citizen.register:Citizen.login;
       await transact(()=>fn(username,secret,p.id),()=>{open('profile');chime()})
     }
   }}
 });
 const categories={
   market:['鲜市超市',['market','supply']],pharmacy:['海棠药房',['pharmacy']],bakery:['日出面包房',['bakery','cafe','market']],
   mall:['潮汐商场',['gift','mall','wear','tech','sport','supply']],cafe:['中庭咖啡',['cafe','bakery']],
   restaurant:['海岛餐饮',['cafe','market']],farmers:['农贸集市',['market','supply','gift']],
   outfit:['海滩装备',['sport','pharmacy']],florist:['一枝花房',['gift']],craft:['海盐手作',['supply','gift']]
 };
 const labels={wear:'衣橱',tech:'数码',market:'生鲜',supply:'材料',pharmacy:'补给',bakery:'烘焙',gift:'好礼',mall:'生活',sport:'装备',cafe:'餐饮'};
 const names=Object.keys(items);
 function warehouseRow(k,n,mode='bag'){
   const item=items[k],stock=inventory(k),food=item.hunger||item.energy;
   const desc=mode==='buy'?[energy(item),('背包 '+stock)].filter(Boolean).join(' · '):mode==='bag'?energy(item)||labels[item.group]+' · 每件可售 '+item.sell+' 岛币':mode==='stash'?'每单收取 5 岛币':'取回后放入背包';
   const opts=(label,action,cl='')=>button(label,()=>tx(action,{item:k,qty:mode!=='buy'?min(n,num()):num()}),cl,'','data-item="'+k+'" data-action="'+action+'"');
   let actions=mode==='buy'?opts(coins(item.price),'buy','pay9'):mode==='bag'?(food?opts('使用','use','main9'):'')+opts('出售','sell'):mode==='stash'?opts('寄存','stash'):opts('取回','reclaim');
   let label=desc;
   if(item.cloth&&['buy','bag'].includes(mode)){
     const worn=me().wear===k;
     const tryOn=button('试穿',()=>Outfit9.fitting(k,mode),'','','data-fitting="'+k+'"');
     const equip=button(worn?'换回原装':'换上',()=>tx('wear',{item:worn?'':k}),worn?'':'main9','','data-wear="'+k+'"');
     label=(worn?'已穿上　':'')+(mode==='buy'?desc:'在背包中保留一件即可穿着');
     actions=tryOn+(mode==='buy'&&!stock?'':equip)+actions
   }
   if(k==='lens'&&['buy','bag'].includes(mode)){
     label=mode==='buy'?desc+'件 · 持有时解锁 4× 取景':'按 Z 切换长焦，按 P 保存照片';
     if(stock)actions=button('取景',()=>{glassLens.setZoom(4);showCamera()},'main9','tryLens9')+actions
   }
   const chip=item.cloth?'<i class="weave9 print'+item.cloth+'" style="--shade:'+item.swatch+'"></i>':'';
   return line(chip+'<span class="tagItem tone-'+item.group+'">'+labels[item.group]+'</span>'+item.name+(mode==='buy'?'':' × '+n),label,actions)
 }
 page('bag',()=>{
   let inv=me().inventory;
   const count=Object.values(inv).reduce((a,b)=>a+b,0);
   return {title:'随身背包',tab:'bag',html:stats()+line('人物衣橱','搭配服装与已购印花',button('更换形象',()=>Closet103.open('bag'),'main9','looksBag103'))+block('背包里的物品',count+' / 200 件')+
      counter('每次使用或出售的数量')+note('每笔最多 20 件。数量超过持有件数时只处理现有物品。')+
      (count?Object.keys(inv).filter(k=>inv[k]).map(k=>warehouseRow(k,inv[k])).join(''):note('背包还是空的，可以去超市买些补给。'))+
      row(goto('market','market','去超市')+button('行李寄存',()=>open('luggage'))+button('明信片',()=>open('post')))}
 });
 page('store',({id,category})=>{
  const [title,kinds]=categories[id],cat=kinds.includes(category)?category:kinds[0],offer=services[id];
  let html=stats();
  if(offer&&['cafe','pharmacy','bakery','market','restaurant','farmers','florist','craft'].includes(id))html+=serviceRow(id);
  html+=block('店内选购','标价为单件价格')+'<div class="choice9">'+kinds.map(k=>button(labels[k],()=>open('store',{id,category:k}),cat===k?'main9':'','','data-category="'+k+'"')).join('')+'</div>'+counter('每次购买数量');
  if(cat==='wear')html+=note('可免费试穿。买好后在背包中换上，同房的伙伴也能看到。');
  html+=names.filter(k=>items[k].group===cat).map(k=>warehouseRow(k,0,'buy')).join('');
  html+=row(button('打开背包',()=>open('bag'))+button('找其他服务',()=>open('directory')));
  if(id==='mall'||id==='cafe')html+=row(button('乘电梯逛商场',()=>Resort9.lift('mall'))+(id==='mall'?goto('cafe','cafe','去二楼咖啡馆'):goto('mall','mall','回一楼大厅')));
  return {title,tab:'bag',html,onload:()=>{
    $('qty9').oninput=()=>{
     const n=num();
     for(let el of document.querySelectorAll('[data-action=buy]'))el.textContent=n>0&&n<=20&&Number.isInteger(n)?coins(items[el.dataset.item].price*n):'核对数量'
    }
  }}
 });
 page('luggage',()=>{
   const p=me(),list=o=>Object.entries(o||{}).filter(([,n])=>n);
   return {title:'行李寄存处',tab:'bag',html:note('每单寄存一种物品，费用 5 岛币。凭本账号免费取回。若背包已满，行李会留在这里。')+counter('本次件数，最多 20 件')+
     block('寄存柜')+(list(p.luggage).map(([k,n])=>warehouseRow(k,n,'reclaim')).join('')||note('柜中暂时没有物品。'))+
     block('背包')+(list(p.inventory).map(([k,n])=>warehouseRow(k,n,'stash')).join('')||note('背包已空。'))}
 });
 page('post',()=>{
   const cards=me().postcards||[],n=inventory('postcard');
   return {title:'双莓邮局',tab:'bag',html:`<div class="post9"><small>POSTCARD　/　TWIN BERRY ISLAND</small>
   <label for="postText9">给未来的自己</label>
   <textarea maxlength="60" rows="3" id="postText9" placeholder="写下这一天，留在自己的岛民档案中…"></textarea>
   <small>${date(clock())}　·　${IslandClock.name()}</small></div>`+
   line('云瀑明信片 × '+n,'投递用一张明信片和 4 岛币。',button('买一张 · 18',async()=>{const text=$('postText9').value;if(await tx('buy',{item:'postcard'})&&$('postText9'))$('postText9').value=text},'','buyCard9')+
    button('投递',()=>tx('service',{id:'post',text:$('postText9').value}),'main9','sendCard9'))+
    block('我的邮戳','保留最近 12 张，仅自己可见')+cards.map(c=>line(encode(c.text||'来自双莓岛的一阵海风'),date(c.at))).join('')+note('明信片只存入你的游戏账号，不会发往外部。')}
 });
 page('money',()=>{
   let p=me(),entries=p.ledger||[];
   const card=`<div class="bankCard"><small>TWIN BERRY　 /　 海湾银行</small>
      <div>钱包余额<strong>${fmt(p.cash)}</strong></div><div>银行活期<strong>${fmt(p.bank)}</strong></div></div>`;
   const balance=Wealth104.summary(p);
   let html=card+line('岛币总额 · '+fmt(balance.total),'含定存本金 '+fmt(balance.fixed),
     button('财富管理',()=>Wealth104.open({id:'bank',service:'home',back:()=>open('money')}),'main9','wealthLink104'))+
     block('存取岛币','可用 '+fmt(balance.available));
   html+=`<div class="bankForm">${counter('金额','bankAmount',100,1000000000)}
     ${button('存入',()=>tx('deposit',{amount:num('bankAmount')}),'','saveMoney')}
     ${button('取出',()=>tx('withdraw',{amount:num('bankAmount')}),'main9','takeMoney')}</div>`;
   html+=note('岛币只在这个世界里流通。购物、房费和建设费用从钱包支出。')+
     row(button('去银行',()=>runTo('bank'))+button('赚取岛币',()=>open('work')))+block('近期流水','钱包变化　/　存款变化')+
     '<div class="ledger9">'+entries.map(r=>line(encode(r.label),date(r.at)+' · 钱包 '+fmt(r.cash)+' · 存款 '+fmt(r.bank),'<span class="'+(r.delta<0?'less9':'more9')+'">'+(r.delta?signed(r.delta):'—')+'</span>　/　'+(r.bankDelta?signed(r.bankDelta):'—'))).join('')+'</div>';
   return {title:'钱包与银行',tab:'money',html}
 });
 // The room key stays stable across changes to a wing's floor numbering.
 const lodging10={
   brisa:{title:'碧海湾　 /　 BRISA',desc:'风帆下的早餐和独立阳台。四楼风物小店，五楼望潮露台。',groups:[['南向海风 · 二层',1,2],['书桌与茶席 · 三层',3,4]]},
   ibis:{title:'朱鹭湾　 /　 IBIS',desc:'红铜折檐下的四间客房。四楼茶书馆，五楼晖庭。',groups:[['纸月与小庭 · 二层',1,2],['松影与晚霞 · 三层',3,4]]},
   laguna:{title:'MOON BAY　 /　 LAGUNA',desc:'海上套房朝向南湾。下午在花园泳池游泳，夜里去望月台看星星。',top:['lagunaRoof','去露台'],groups:[['浅湾 · 2 至 5 层',1,4],['远帆 · 6 至 9 层',5,8],['蓝月 · 10 至 13 层',9,12]]},
   crescent:{title:'BAY　 /　 CRESCENT',desc:'空桥连到湾顶餐厅。沿画廊走进酒店，上风庭看月牙湾。',top:['bayRoof','去风庭'],groups:[['茶叙 · 3 至 6 层',1,4],['藏书 · 7 至 10 层',5,8],['对弈 · 11 至 14 层',9,12],['写作 · 15 至 18 层',13,16]]},
   tide:{title:'BLUEBERRY　 /　 SEA GLASS',desc:'通透的海景套房、双床客房与角厅，顶层有露天泳池。',top:['rooftop','去海镜顶层'],groups:[['海镜主楼 · 海景套房',1,6],['主楼高区 · 行政套房',7,13],['晨光翼 · 双床客房',14,19],['蓝水翼 · 转角套房',20,24]]},
   palm:{title:'STRAWBERRY　 /　 STONE GARDEN',desc:'山脚的木廊和温泉水庭。主馆与杉隐楼由步廊相连。',top:['spa','去温泉露台'],groups:[['岩木主馆 · 庭院和室',1,6],['杉隐楼 · 山景窗榻',7,12]]}
 };
 function hotelHeader10(id){
   const info=lodging10[id],h=hotels[id],pic=IslandPhotos10[id];
   return `<div class="hotel9 ${id} ${pic?'photo10':''}" ${pic?'style="--cover:url('+pic+')"':''}><small>${info.title}</small><h3>${h.name}</h3><span>${info.desc}</span></div>`
 }
 function keycard10(h){
   const d=hotels[h.id],name=d.name+'　'+roomName(h)+' 室';
   return line(name,'房卡剩余 '+live(h.until),button('回套房',()=>Resort9.enterHotel(h.id,+h.room),'main9','returnGuest9')+button('退房',()=>open('checkout',h.id),'','checkout9'))
 }
 page('hotels',()=>{
   const h=me().hotel;
   let html=note(Object.keys(hotels).length+' 家酒店共 '+Object.values(hotels).reduce((n,t)=>n+t.rooms.length,0)+' 间客房。房卡与账号绑定，按实际时间保留 30 分钟。');
   if(h)html+=keycard10(h);
   for(const id of Object.keys(lodging10)){
     const a=hotels[id];
     html+=hotelHeader10(id)+
      line(coins(a.price)+' / 次','可订 '+(a.rooms.length-Citizen.rooms.filter(t=>t.id===id&&t.until>clock()).length)+' 间',arrive(id,'去前台')+button('看房间',()=>open('hotel',id),'main9','','data-hotel="'+id+'"'))
   }
   return {title:'度假酒店',tab:'guide',html}
 });
 const checkOut=h=>tx('checkout',{},()=>{if(Resort9.roomHere())Resort9.visit(h.id);open('hotel',h.id)});
 function roomInfo(id,room){
   const p=Resort9.hotelRooms.find(v=>v.id===id&&v.n===+room);
   const floor=id==='crescent'?p.n+2:p.floor;
   const kind=id==='brisa'||id==='ibis'?p.type:id==='crescent'||id==='laguna'?p.label.split('·').at(-1).trim():
     ({ocean:'海景大床',executive:'行政套房',twin:'晨光双床',soaking:'海景浴缸',reading:'山景窗榻',tatami:'庭院和室'})[p.plan];
   const h=me().hotel,mine=h?.id===id&&h.room===room,code=p.code;
   const taken=Citizen.rooms.some(t=>t.id===id&&t.room===room&&t.until>clock());
   const label=mine?'回到房间':taken?'已入住':h?'空房':'入住';
   const check=()=>{
     if(mine)return Resort9.enterHotel(id,+room);
     if(me().hotel||taken)return;
     return tx('checkin',{id,room},()=>{if(!Resort9.enterHotel(id,+room))open('hotel',id)})
   };
   return {code,label,check,kind,floor,disabled:!mine&&(taken||!!h),mine}
 }
 function roomButton(id,room,v,preview=false){
    const text=preview?v.label+(v.disabled||v.mine?'':'　·　'+coins(hotels[id].price)):
      '<strong>'+v.code+'</strong><small>'+v.label+'</small>';
    const status=v.disabled?' disabled':'';
    return button(text,v.check,preview||v.mine?'main9':'','',
      'aria-label="'+v.code+' 室 · '+v.label+'" data-room="'+room+'"'+status)
 }
 page('roomPicture',({id,room})=>{
    const a=hotels[id],v=roomInfo(id,room),pic=IslandPhotos10[id+'-'+room];
    return {title:a.name+' · '+v.code+' 室',tab:'guide',html:
      '<img class="viewRoom10" src="'+pic+'" alt="'+v.kind+'实机预览">'+block(v.kind,v.floor+'F　·　'+coins(a.price))+
      note('实景取自这间客房。入住后房卡保留 30 分钟，按现实时间计算。提前退房不退还房费。')+
      (me().hotel&&!v.mine?keycard10(me().hotel):'')+
      row(button('返回选房',()=>{
         open('hotel',id);
         document.querySelector('[data-peekroom="'+room+'"]')?.scrollIntoView({block:'center'})
      },'','returnList10')+roomButton(id,room,v,true))}
 });
 page('hotel',id=>{
   const hotel=hotels[id],h=me().hotel,info=lodging10[id];
   let html=hotelHeader10(id);
   if(h)html+=keycard10(h);
   html+=block('选择房号',coins(hotel.price)+'　/　实际时间 30 分钟')+note(h?'退还现有房卡后可以换一间客房。':'点照片可放大。点房号旁的「入住」会扣除房费并直接进入客房，提前退房不退还房费。');
   for(const [title,first,last] of info.groups){
     html+='<h4 class="wing10">'+title+'</h4><div class="roomList9 cardGrid10">';
     for(let room of hotel.rooms.slice(first-1,last)){
       const a=roomInfo(id,room);
       const thumb=IslandPhotos10[id+'-'+room];
       const title=a.code+' 室 · '+a.kind;
       if(!thumb&&(id==='brisa'||id==='ibis')){
         html+='<div class="stay10"><span>'+title+'</span>'+roomButton(id,room,a)+'</div>';
         continue
       }
       html+='<div class="stay10">'+
         button('<img loading="lazy" width="420" height="252" alt="'+title+'" src="'+thumb+'"><span>'+a.kind+'</span>',
           ()=>open('roomPicture',{id,room}),'enlarge10','','data-peekroom="'+room+'" aria-label="预览'+title+'"')+
         roomButton(id,room,a)+'</div>'
     }
     html+='</div>'
   }
   html+=row(arrive(id,'到大堂')+(info.top?arrive(...info.top):'')+button('全部酒店',()=>open('hotels')));
   html+=serviceRow('breakfast');
   if(delivery?.to===id)html+=deliverLine();
   else if(!delivery)html+=line('旅店配送委托','从中庭咖啡接单，到海镜大堂交付。',button('查看委托',()=>open('work')));
   return {title:hotel.name,tab:'guide',html}
 });
 page('checkout',id=>({title:'退还房卡',tab:'guide',html:note('退房后将失去 '+hotels[id].name+' 的客房门禁，剩余房费不退。')+
   row(button('保留房卡',()=>open('hotel',id))+button('确认退房',()=>me().hotel?.id===id&&checkOut(me().hotel),'danger9','confirmLeave9'))}));
 const play9={
   sports:['beachBall','挑战五球定点赛'],surf:['beachSurf','开始穿标冲浪'],diving:['beachDive','去潜游摄影'],fishing:['beachFish','去栈桥海钓'],rescue:['beachRescue','开始救生圈训练']
 };
 const moves={laundry:'hoodLaundry',florist:'hoodFlorist',beauty:'hoodBeauty',wellness:'hoodGym',restaurant:'hoodTable',gym:'hoodGym',fishing:'beachFish',sports:'beachBall',diving:'beachDive',surf:'beachSurf',rescue:'beachRescue',refill:'beachWash',shower:'beachWash'};
 const serviceNames={brisa:'风帆客舍',ibis:'栖霞别院',laguna:'月澜湾观景酒店',bank:'海湾银行',visitor:'旅客中心',hospital:'双莓医院',shuttle:'岛际接驳',luggage:'行李寄存',mall:'潮汐商场',crescent:'湾心酒店',tide:'海镜大酒店',palm:'岩木温泉旅馆',market:'鲜市超市',cafe:'中庭咖啡',post:'双莓邮局',pharmacy:'海棠药房',bakery:'日出面包房',spa:'岩木水疗',rooftop:'天际酒廊',restaurant:'邻里食堂',florist:'一枝花房',wellness:'晨光健身',beauty:'南风沙龙',diving:'潜游摄影',surf:'追浪冲浪营',fishing:'栈桥海钓',sports:'沙滩排球',laundry:'白沫洗衣',rescue:'救护站',shower:'海岸淋浴',refill:'公共补水'};
 function service(id){
   if(id==='sleep'){
     const h=me().hotel;
     if(!h||Resort9.roomHere()?.id!==h.id){toast('请先办理入住，回到自己的套房。');return}
     return tx('rest',{id:h.id},()=>{chime();toast('醒来时精神饱满。')})
   }
   if(hotels[id])return open('hotel',id);
   if(id==='bank')return open('money');
   if(id==='visitor')return open('directory');
   if(id==='post'||id==='luggage'||id==='shuttle')return open(id);
   if(id==='shower'||id==='refill')return pay(id);
   if(categories[id])return open('store',{id});
   if(!services[id]){open('directory');return}
   return open('service',id)
 }
 page('service',id=>{
   let s=services[id],html=stats();
   if(id==='hospital')html+=block('休息与补给','游戏内恢复服务')+note('双莓医院提供短时休养。休养后可以继续进行徒步、滑翔和潜游。');
   if(id==='rooftop')html+=row(button('调整时间看日落',skyMenu)+button('拍照',showCamera)+button('坐电梯',()=>Resort9.lift('tide')));
   else if(play9[id]){
    const [dest,title]=play9[id];
    if(id==='rescue')html+=serviceRow('rescue');
    html+=line(title,'到达后可免费使用活动的公用装备。',button('开始',()=>Trips.play(dest),'main9'));
    html+=row(button('补给与装备',()=>open('store',{id:'outfit'}))+button('海岸活动',()=>open('guide','sea')))
   }else html+=serviceRow(id);
   if(id==='hospital')html+=line('海棠药房','日晒护理包和旅行补给包。',goto('pharmacy'));
   if(id==='spa')html+=row(button('回温泉旅馆',()=>Resort9.visit('palm'))+button('查看客房',()=>open('hotel','palm')));
   if(id==='wellness')html+=serviceRow('gym');
   html+=row(button('找其他服务',()=>open('directory'))+button('继续游玩',closeSheet,'main9'));
   return {title:serviceNames[id]||s.name,tab:'guide',html}
 });
 page('directory',()=>{
   const groups=[
    ['中央港 · 公共服务',['visitor','shuttle','luggage','post','bank','hospital','pharmacy']],
    ['餐桌与购物',['market','bakery','mall','cafe','restaurant','florist']],
    ['空港与水岸',['airportHall','airportGate','airportTower','airportLounge','canalNorth','canalSouth','busGreen5']],
    ['蓝礁湾 · 海上商圈',['azurePier','azureBridge','azureFlight','azureBasin']],
    ['岛居与康养',['brisa','ibis','laguna','crescent','palm','tide','spa','rooftop','laundry','beauty','wellness']],
    ['东岸市集',['nightSea','nightCraft','nightDye','nightShow']],
    ['海滩服务',['refill','shower','rescue','fishing','sports','surf','diving']]
   ];
   let html=note('选择一项可直接抵达。到了现场，按 E 与服务台或岛民互动。')+row(button('打开地图',showMap)+button('岛上委托',()=>open('work'))+button('度假酒店',()=>open('hotels')));
   for(const [label,keys] of groups){
     html+=block(label)+grid(keys.map(id=>{
      const k=moves[id]||id,p=bySpot(k);
      if(!p)return '';
      return button('<span>'+encode(serviceNames[id]||services[id]?.name||p.name)+'<small>'+Math.round(rangeOf(p))+' m</small></span><em>↗</em>',()=>runTo(k),'destination','','data-service="'+id+'"')
     }).join(''))
   }
   return {title:'游客服务指南',tab:'guide',html}
 });
 const circuits={
   mountain:['云瀑山',['skyCable','skyCrest','grottoWest','grottoPool','grottoEast','passWest10','passCave10','passEast10','karstEast','karstWest','crestGate','mistLake','crestTop','cliffWalk','slopeTrail','lodge','hall','race','cave','peak']],
   cove:['岚湾里',['cove10','glaze10','roast10','bread10','windDeck10','paper10','sail10','arcade10','sky1arc','bloom10','coveBridge']],
   port:['中央港',['mall','mallGarden','mallSky','cafe','portFilm','portMotion','portPost','portSupper','portBloom','market','bank','visitor','hospital']],
   lake:['星湾湖',['lakeGallery10','lakeBoat10','lakeGlass10','lakeTable10','lakeSail10','lakeHide10']],
   sea:['贝帆海岸',['beachClub','beachSurf','beachDive','beachFish','beachBall','beachKids','beachRescue','beachCove','beachBar','beachWash']],
   fair:['汐光集',['nightGate','nightPier','eastTea','eastInk','eastTable','eastPond','eastInn','eastVeranda','busGreen5','nightSea','nightCraft','nightGrill','nightTea','nightGift','nightDye','nightShow','nightPier']],
   town:['岛居生活',['hoodPutt','hoodFamily','hoodPantry','hoodParcel','hoodSquare','hoodHome','hoodCourt','hoodGarden','hoodRoof','tide','rooftop','palm','spa']],
   bay:['月牙湾',['laguna','lagunaPool','lagunaTable','lagunaRoof','splashFlow10','splashDrift10','splashZip10','crescent','bayClub','bayChapel','baySwim','bayCourt','bayGallery','bayLounge','bayView','J','libraryLoft','bayRun','bayDive','baySky','tidePool','tideLoft','H','wheel','coral','paddle','lookout','terrace','E1','E','E3','G']],
   lakes:['两岛湖径',['starTrail100','starLens100','starFork10','starPier10','starReed10','starDial10','starPine10','starEast10','mirrorTrail100','skipStone100']],azure:['蓝礁湾',[]],wards:['城镇街区',['brisa','ibis']],islets:['近海离岛',[]],canal:['晴川河畔',[]],air:['双莓机场',[]],townArt:['潮汐文化里',[]],
   north:['北部海峡',['harborHub','harborEast','harborCay','harborLab','harborLift','harborWatch']]
 };
 page('guide',(tab='mountain')=>{
   const chosen=circuits[tab]?tab:'mountain';
   let list=circuits[chosen][1];
   const extra={azure:/^(azure|coastReef10)/,wards:/^ward/,north:/^(harbor|orchard)/,port:/^portW/,canal:/^(canal|river(Jade|Rail)10)/,islets:/^(islet|islandTrip|ferry10|outlying)/,
      townArt:/^hoodTide/,air:/^(airport|coastAirport10)/,mountain:/^forest10/,fair:/^(east|riverMarket10)/,bay:/^splash/};
   list=[...new Set([...list,...atlasOrder.filter(id=>extra[chosen]?.test(id))])];
   let html=row(button('生活服务',()=>open('directory'))+button('度假酒店',()=>open('hotels'))+button('岛上委托',()=>open('work'))+button('地图传送',showMap,'main9'));
   html+=row(button('公交与换乘',()=>Connections10.open(),'main9','transitGuide10')+
      button('车站与码头',()=>{showMap();document.querySelector('[data-zone="traffic"]')?.click()}));
   html+=block('游玩分区','可随时退出或换乘');
   html+=`<div class="choice9 tours9">${Object.entries(circuits).map(([k,v])=>button(v[0],()=>open('guide',k),k===chosen?'main9':'','','data-tour="'+k+'"')).join('')}</div>`;
   for(const id of list){
    const s=bySpot(id);if(!s)continue;
    const play=Trips.shortcuts[id]?button('体验',()=>Trips.play(id),'main9','','data-play9="'+id+'"'):'';
    html+=line(encode(s.name),encode(s.desc),arrive(id)+play)
   }
   if(chosen==='bay')html+=row(button('打开云瀑山手记',Trips.show.bind(null,undefined))+button('看纪念册',Trips.album));
   return {title:'度假指南',tab:'guide',html}
 });
 let delivery=null;
 const deliveryKey=()=>('twinberry.job9.'+(NET?'room':'solo')+'.'+me().id);
 function rememberDelivery(){
   try{if(delivery)sessionStorage.setItem(deliveryKey(),JSON.stringify(delivery));else sessionStorage.removeItem(deliveryKey())}catch(_){}
 }
 function deliverLine(){
   if(!delivery)return '';
   let s=bySpot(delivery.to),k=delivery.key,near=s&&rangeOf(s)<12&&abs(P.y-s.level)<2.16;
   if(!s||!jobs[k])return '';
   return line(jobs[k].name+' · 去'+encode(s.name),'抵达后交付 · +'+coins(jobs[k].reward),near?button('确认交付',async()=>{
     if(delivery?.key!==k||rangeOf(s)>=12||abs(P.y-s.level)>=2.16)return;
     if(await award(k)){delivery=null;rememberDelivery();back()}
   },'main9','deliver9'):arrive(s.id,'去交付',()=>open('work')))
 }
 const jobDest={
    porter:['visitor','palm','从旅客中心取行李，交给温泉旅馆。'],
    delivery:['cafe','tide','到中庭咖啡买一份便当，送往海镜。'],
    market:['mall','market','将一份双莓果酱送到鲜市。'],
    recycle:['beachWash','beachRescue','沿海岸巡查，把材料交到救护站。'],
    guide:['crestGate','mistLake','沿岚谷为旅人带路，到银涧站交班。'],
    patrol:['beachClub','beachCove','到日光湾巡检海滩躺椅与遮阳伞。'],
    supply:['market','lotC01','由鲜市超市向工坊区运送备料。']
 };
 page('work',()=>{
   let p=me(),html=stats();
   if(delivery)html+=block('进行中的委托')+deliverLine()+row(button('放弃委托',()=>{delivery=null;rememberDelivery();back()}));
   if(typeof partial9!=='undefined'&&partial9.cityGuide104){
     html+=block('城市工作','在工位完成后自动计入钱包');
     for(const [k,where,desk,n] of [
       ['cityCounter','蓝港政府办公楼 2F · 办结三份预约','citybay_twin-A',2],
       ['cityFerry','澜弓双帆 A6 · 编排渡轮','riverGate104-A',6],
       ['cityLab','云翼商廊 A6 · 分配算力','citywork_podium_A',6],
       ['cityTour','晴川东岸 30 号 2F · 规划导览','studio-step-30',2]
     ]){
       const j=jobs[k],until=p.cooldowns[k]||0;
       if(!j)continue;
       html+=line(j.name+' · +'+j.reward,where+'<br>完成 '+(p.quests[k]||0)+' 次 · '+energy({energy:-j.energy,hunger:-j.hunger})+
         (countdown(until)?' · 领取间隔 '+live(until):''), button('到候梯厅',()=>partial9.cityGuide104.visit(desk,n-1),'pay9','','data-cityjob="'+k+'"'))
     }
   }
   html+=block('旅行服务','接单后可步行、乘车或传送');
   html+=note('选择委托会先到起点。到目的地后打开「岛上生活 → 接委托」确认交付。');
   for(let [k,[start,end,desc]] of Object.entries(jobDest)){
     const j=jobs[k],ready=countdown(p.cooldowns[k]||0);
     let act=ready?badge(live(p.cooldowns[k])):delivery?badge('先交付当前委托'):button('接单 · +'+j.reward,()=>{
      if(warpTo(start,{silent:true})){
       delivery={key:k,to:end};rememberDelivery();state.nav=end;
       toast(desc+' 在「岛上生活」交付。',5)
      }
     },'pay9','','data-job="'+k+'"');
     html+=line(j.name,desc+(j.need?'<br>消耗 '+recipe(j.need,true):''),act)
   }
   html+=block('游玩收入','实际完成后自动到账');
   for(let [job,id] of [['rail','crestGate'],['glide','crestTop'],['hike','slopeTrail'],['cliff','cliffWalk'],['surf','beachSurf'],['reef','beachDive'],['fishing','beachFish'],['rescue','beachRescue'],['lantern','nightShow'],['harvest',atlasOrder.find(k=>k.startsWith('orchard'))]]){
    if(!id||!entries[id])continue;
    const j=jobs[job];if(!j)continue;
    html+=line(j.name+' · +'+j.reward,'完成 '+(p.quests[job]||0)+' 次'+(countdown(p.cooldowns[job]||0)?' · 领取间隔 '+live(p.cooldowns[job]):''),arrive(id))
   }
   return {title:'岛上委托',tab:'money',html}
 });
 page('shuttle',index=>{
   let stops=partial9.road?.stations||[];
   if(!stops.length)return {title:'岛上交通',tab:'guide',html:note('选择目的地，乘坐岛际接驳。')+row(button('查看站点',showMap))};
   const near=stops[index]||partial9.road.nearest();
   let html=block('岛际接驳 · '+near.title,'免费')+note('沿途可以环顾窗外，也可以提前到站。');
   for(let station of stops){
    if(station===near)continue;
    const path=partial9.road.trace(near,station);
    html+=line(station.title,station.desc+'　·　'+Math.round(path.length)+' m　约 '+Math.ceil(path.duration+1.42)+' 秒',button('乘车',()=>partial9.road.ride(near,station),'main9','','data-bus="'+station.id+'"'))
   }
   return {title:'岛内交通',tab:'guide',html}
 });
 // Keep already-open panels current when a peer buys an item, releases
 // a room or changes edit permission. Never replace the editor or a login
 // form with a background refresh, and retain unfinished quantity fields.
 function panelStamp(name,arg){
   const p=me();
   const lot=q=>q?[q.id,q.owner,q.editor,q.level,q.style,q.designRev,q.product,q.price,q.stock,q.earnings,q.sold,q.batch?.until,q.shopOpen]:null;
   if(name==='money')return JSON.stringify([p.id,p.cash,p.bank,p.ledger.length,p.ledger[0]?.at]);
   if(['hotel','hotels','checkout','roomPicture'].includes(name))return JSON.stringify([p.id,p.hotel,Citizen.rooms]);
   if(['home','land'].includes(name))return JSON.stringify([p.id,p.hotel,all().map(lot)]);
   if(['shelf','parcel','recipes','kitchen','partner','demolish'].includes(name)){
     const items=['shelf','recipes','kitchen'].includes(name)?p.inventory:null;
     return JSON.stringify([p.id,lot(Land9.current(arg)),items])
   }
   if(['post','bag','luggage','store'].includes(name))return JSON.stringify([p.id,p.inventory,p.luggage,p.postcards?.length,p.wear]);
   return ''
 }
 function reconcile(){
   if(busy||state.modal!=='life'||!route||!route.stamp||!Citizen.ready)return;
   const {name,arg,stamp}=route;
   if(panelStamp(name,arg)===stamp)return;
   const active=document.activeElement?.id;
   const fields=[...document.querySelectorAll('#lifeBody :is(input:not([type=password]),select,textarea)')]
     .filter(e=>e.id).map(e=>[e.id,e.value]);
   const oldItem=$('goods9')?.value;
   if(name==='demolish'||name==='checkout'){
      if(name==='demolish')open('parcel',arg);else open('hotels');
      notice('状态已改变，请重新确认。',false);return
   }
   back();
   const canKeep=!oldItem||$('goods9')&&[...$('goods9').options].some(o=>o.value===oldItem);
   for(const [key,value] of fields){
     const el=$(key);if(!el||!canKeep&&['goods9','stockQty9','stockPrice9'].includes(key))continue;
     el.value=value;
     if(key==='goods9')el.onchange?.();
     if(el.type==='number'&&el.max&&Number(value)>Number(el.max))el.value=el.max;
     el.oninput?.();
     if(key===active)el.focus({preventScroll:true})
   }
 }
 function tick(){
   const sec=Math.floor(clock());
   if(lastRefresh===sec)return;
   lastRefresh=sec;flush();reconcile();
   if(state.modal!=='life')return;
   let active=false;
   for(const el of document.querySelectorAll('[data-remain9]')){
     const left=countdown(+el.dataset.remain9);
     el.textContent=left?remain(+el.dataset.remain9):'已到期';
     if(!left&&['parcel','work','hotel','hotels'].includes(route?.name))active=true
   }
   if(active&&!busy)back()
 }
 Citizen.on(p=>{
   if(p.id!==lastID){
     lastID=p.id;delivery=null;
     try{let a=JSON.parse(sessionStorage.getItem(deliveryKey()));if(a&&jobDest[a.key]?.[1]===a.to)delivery=a}catch(_){}
   }
   hud();
   if(Citizen.expired){
     if(state.modal==='life')open('profile');
     else toast('房间登录已过期，交易已暂停。按 L 重新登录。',6);
     return
   }
   reconcile()
 });
 $('civil').onclick=()=>open();
 return {open,saveAt,resume,service,pay,award,tick,page,button,back,notice,tx,transact,preview,prepare,me,all,encode,fmt,coins,clock,countdown,live,energy,recipe,inventory,go,line,block,row,grid,note,badge,arrive,goto,runTo,counter,num,areas,hud,stats,roomName,
  parcel:id=>open('parcel',id),useLot:(...args)=>Commerce9.use(...args),get route(){return route},get pending(){return busy}}
})();
