// 城市导览 · 搜索建筑、楼层与用处，所有坐标来自现场实例。
// Large places such as the office towers are indexed on first use. The
// ordinary minimap never iterates over all floors or over the taxi queue.
const CityGuide104=(()=>{
 const groups=['选一站','上学就医','银行','交通','社区','办公','连廊与餐厅','地下河','山头'];
 const icons=[
   'M3 20V8l9-5 9 5v12H3zm4 0v-8h10v8M7 8h10',
   'M3 19V5l9 2 9-2v14l-9 2-9-2zm9-12v14',
   'M3 8l9-5 9 5v1H3zm2 4v6m5-6v6m4-6v6m5-6v6M3 21h18',
   'M3 16V11l3-6h12l3 6v5l-2 1H5l-2-1zM4 10h16M6 14h2m8 0h2M5 17v3m14-3v3',
   'M2 12l10-9 10 9m-17-1v9h14v-9m-10 9v-6h6v6',
   'M4 21V5l10-2v18M8 8h2M8 12h2M8 16h2m4-6h6v11H2',
   'M2 17h20M4 4v17m16-17v17M4 6q8 13 16 0M8 11v6m8-6v6',
   'M2 13C4-1 19-1 22 13M7 7l2 4 2-7m3 1 1 4 2-3M3 16q3-2 6 0t6 0q3-2 6 0M3 20q3-2 6 0t6 0q3-2 6 0',
   'M2 20L11 4l4 8 2-3 5 11H2zM8 10l3 1 2-2'
 ];
 const icon=g=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[g]}"/></svg>`;
 const esc=Life9.encode;
 const fold=x=>String(x??'').toLowerCase().replace(/[\s··•·，。、／—-]/g,'').replace(/(\d+)(?:楼|层)/g,'$1f');
 const labels=q=>(q||[]).map(v=>typeof v==='string'?v:v.name||v.label||v.title||'').filter(Boolean);
 const distance=p=>Math.hypot(p.x-P.x,p.z-P.z);
 const meter=p=>distance(p)>999?(distance(p)/1000).toFixed(1)+' km':Math.round(distance(p))+' m';
 const catalog=[],byId=new Map(),pins=new Map(),picks=[];
 const route=(p,yaw=0)=>p&&[p.x,p.z,p.y].every(Number.isFinite)?
   {x:p.x,y:p.y,z:p.z,yaw:Number.isFinite(p.yaw)?p.yaw:yaw,pitch:Number.isFinite(p.pitch)?p.pitch:-.068}:null;
 const level=(n,text,p,info='',heading)=>({n,title:text||n+' 层',point:route(p,heading),info});
 function add(place,g,levels=[],tags='',options={}){
    const addr=route(place);
    if(!addr||byId.has(place.id))return;
    const {id,name,region,description}=place;
    const o={id,g,name,addr,region:region||'双莓岛',description:description||'',levels:levels.filter(f=>f.point),tags,...options};
    const aliases=[
      [/网络|数据开放|科创/,'互联网 软件 信息技术'],[/旅行社|文旅|研学旅行/,'旅游 旅行 导游 游览'],
      [/购房|迁居|不动产/,'置业 房产 房屋'],[/清洁能源|风能|水电/,'电力 能源'],[/水电|供水/,'水利'],
      [/银行/,'金融 财富'],[/支行/,'分行'],[/购房服务中心/,'购房中心 房地产'],[/汽车总站/,'交通管理 长途汽车 大巴'],[/政府办公/,'市政 市民服务'],
      [/图书馆/,'借阅 读书'],[/综合医院|社区医院/,'看病 挂号 就诊 医疗中心'],[/学校|分校/,'校园 教学楼']
    ];
    o.tags=tags+' '+aliases.filter(([re])=>re.test(name)).map(([,v])=>v).join(' ');
    o.flat=fold([name,o.region,o.description,o.tags,groups[g],...o.levels.map(f=>[f.n+'F',f.title,f.info].join(' '))].join(' '));
    byId.set(id,o);catalog.push(o);
    return o
 }
 function records(q){
    if(!Array.isArray(q.levels))return [];
    return q.levels.filter(n=>typeof n==='object').map((n,i)=>level(n.floor||n.number||i+1,n.name||n.label,n.landing||n.entry||n,labels(n.rooms).join(' · '),n.yaw??q.yaw))
 }
 function prepare(){
    if(catalog.length)return;
    const top=SummitVisit104.entry;
    if(top)add(top,8,[],'双棕榈脊 猫猫 八条 山顶 地标 绕看 原画 拍照',{art:true});
    for(const q of Cave104.sites())add(q,7,[],'游船 地下河 洞穴 石窟 瀑布');
    for(const q of School104.all)add(q.point,1,q.floors.map(f=>level(f.no,f.name,f.lift,labels(f.rooms).join(' · '))),'学校 校园 教室 图书室');
    for(const q of Hospital104.sites)add(q.directory(),1,q.floors.map(f=>level(f.number,f.name,f.arrival,f.description+' · '+labels(f.rooms).join(' · '))),'医院 急诊 病房');
    for(const q of BankHalls104.sites)add(q.destination,2,q.floors.map((f,i)=>level(i+1,f.title,f.landing,labels(f.rooms).join(' · '))),'银行 存款 理财 转账 岛币 总账',{bank:true});
    for(const p of BusHall104.places)add(p,3,records(p),'巴士 汽车总站 客运 调度');
    for(const p of Community104.destinations()){
       const c=CommunitySites104.courts.find(c=>p.id===c.id);
       add(p,4,[],'小区 园林 公园 看房 '+(c?.mall||''),{court:p.id})
    }
    for(const q of Homes104.destinations())add(q,4,records(q),'居民楼 住宅 看房 楼房 公寓',{building:q.id});
    const shopping='上班 开会 办公 写字楼';
    for(const t of TwinOffices104.towers){
       const floors=t.levels.map(f=>level(f.floor,f.label,f.stop,[f.unit,f.task].filter(Boolean).join(' · ')));
       const p=t.stops[0],e=t.entrance;
       const orientation=Math.atan2(p.x-e.x,e.z-p.z);
       add({id:t.id,name:t.name,region:t.city,...e,yaw:orientation,description:'云庭 '+t.key+' 座　·　'+floors.length+' 层。进门到电梯厅可展开全楼层。'},
         5,floors,shopping+' 云庭 '+t.key+'座 '+(t.sector==='home'?'房源 小区 购房':''),{house:t.sector==='home',code:t.key})
    }
    function pairs(source,mapping){
       const map=new Map();
       for(const row of source){const pair=mapping(row);if(!map.has(pair.id))map.set(pair.id,{...pair,levels:[]});map.get(pair.id).levels.push(pair.l)}
       for(const item of map.values()){
          const {id,name,region,levels}=item;
          add({id,name,region,description:'从一层候梯厅出发，可逐层浏览。用楼层表查找企业和空中连廊。',...levels[0].point},6,levels,shopping+' 观景餐厅 连廊')
       }
    }
    pairs(PodiumOffices104.directory(),q=>({id:q.site+'_'+q.tower,name:q.building+' · '+q.tower+' 座',region:q.region,l:level(q.floor,q.name,q.stop,[q.company,q.task,...labels(q.rooms)].filter(Boolean).join(' · '))}));
    pairs(RiverOffices104.places,q=>({id:'riverGate104-'+q.tower,name:'澜弓双帆 · '+q.tower+' 座',region:'澜江口',l:level(q.level,q.name,q,[q.agency,...labels(q.service)].filter(Boolean).join(' · '))}));
    for(const p of Azure10.places)add(p,6,records(p),'蓝礁湾 观景 连廊 空中 高廊');
    for(const p of PearlRooms104.directory())add(p,6,records(p),'南岸 滨江 江景 天台');
    const offices=new Map(TowerKits104.list().map(o=>[o.key,o]));
    for(const b of TowerKits104.sites()){
       const levels=b.landings.map(p=>{
          const record=offices.get(b.id+'-'+p.floor);
          if(!record)return level(p.floor,p.floor===1?'沿街入口':'公共楼层',p,'',b.yaw+Math.PI);
          const roomList=record.rooms.map(r=>r.purpose);
          const info=Array.from(new Set([record.department,record.task,...roomList].filter(Boolean))).join(' · ');
          return level(p.floor,record.label||record.team,p,info,b.yaw+Math.PI)
       });
       add(b,5,levels,shopping)
    }
    for(const p of Car104.places())add(p,3,[],(p.id.endsWith('_P')?'停车场 换乘 ':'')+'乘车 出租车 电召车 上车 琥珀',{cab:true});
    for(const id of [top?.id,'cab104_river_W_P','karstEast','court104-step','azureBridge','centralBank104','sch0','clinicSouth104','citystep_twin-A','busHall104','riverGate104-B','court104-bay']){
       if(byId.has(id))picks.push(byId.get(id))
    }
 }
 function match(q,group=null){
    prepare();
    const words=q.trim().split(/\s+/).map(fold).filter(Boolean);
    if(!words.length&&group===0)return picks;
    const filtered=catalog.filter(o=>(!group||o.g===group)&&words.every(w=>o.flat.includes(w)));
    const rank=o=>words.reduce((v,w)=>v+(fold(o.name)===w?90:fold(o.name).includes(w)?30:fold(o.region).includes(w)?10:0),0);
    if(words.length||group===3)filtered.sort((a,b)=>rank(b)-rank(a)||distance(a)-distance(b));
    return filtered
 }
 function pin(o){
    const key='city104_'+o.id;
    if(!pins.has(key)){
       const p=o.addr;
       const marker={id:key,name:o.name,desc:o.description,x:p.x,z:p.z,level:p.y,r:3.5,indoor10:true};
       entries[key]=[p.x,p.z,p.y,p.yaw,p.pitch];spotIndex10.set(key,marker);pins.set(key,o)
    }
    return key
 }
 function search(q){
    if(!q.trim())return [];
    return match(q).slice(0,32).map(o=>[pin(o),fold(o.name)===fold(q)?-.3:fold(o.name).includes(fold(q))?.15:1.842])
 }
 function landing(record,index=-1){
    const a=record;
    if(!a)return null;
    const aim=index<0?a.addr:a.levels[index]?.point;
    if(!aim)return null;
    if(a.cab)return Car104.landing(Car104.byId.get(a.id),state.seat,state.peer);
    // Use the same capsule and floor as walking. Avoid selecting the adjacent
    // storey, a private unit, or the other player when both arrive together.
    const site=cityLanding104(aim,index<0?3.15:1.71,.36);
    return site&&Math.abs(site.y-aim.y)<.36?{...aim,...site}:null
 }
 function visit(id,index=-1,action=''){
    prepare();const record=byId.get(id);
    if(!record)return false;
    if(Trips.active||state.ride){toast('先结束当前行程，再前往下一站。');return false}
    const p=landing(record,index);
    if(!p){const hint=$('cityNote104');const info='落点有人或空间不足，可先指路到楼下。';if(hint)hint.textContent=info;else toast(info);return false}
    const label=record.name+(index>=0?' · '+record.levels[index].n+'F':'');
    arriveAt103(pin(record),p,label,{silent:!!action});
    if(record.cab&&action==='board')return Car104.menu(record.id);
    if(record.art&&action==='lens')return SummitVisit104.start();
    return true
 }
 const btn=(op,label,css='',attrs='')=>`<button type="button" data-city="${op}" class="${css}" ${attrs}>${label}</button>`;
 function open(query='',group=0,pick=''){
    if(state.modal==='build9'||state.full)return false;
    prepare();
    sheet('city104','城市导览','<div id="cityHub104" class="cityPage104"></div>');
    $('sheet').className='citySheet104';
    const root=$('cityHub104');
    let page=0,chosen=byId.get(pick),floors=[],records=[],savedScroll=0;
    function index(){
       root.innerHTML=`<div class="cityTop104 indexTop104">${btn('journal','‹ 海岛手记','link')}
        <div>${btn('estate','购房中心','link')}${btn('self','岛民名片','link')}${btn('money','我的账本','link')}</div></div>
        <div class="cityFind104"><input id="cityQuery104" type="search" maxlength="50" placeholder="搜地名、企业、楼层或房间" aria-label="搜地点、楼层或房间" value="${esc(query)}">${btn('reset','重置')}</div>
        <nav class="cityTabs104" aria-label="游览分类">${groups.map((s,i)=>i===8&&!SummitVisit104.entry?'':btn('group:'+i,s)).join('')}</nav>
        <div class="cityTop104"><small id="cityCount104"></small>${btn('near','附近乘车','link')}</div>
        <div id="cityList104" class="cityGrid104"></div><div id="cityPager104" class="cityTop104"></div>`;
       $('cityQuery104').oninput=e=>{query=e.target.value;page=0;results()};
       $('cityQuery104').onkeydown=e=>{if(e.code==='Enter'){e.preventDefault();e.target.blur();if(records.length===1)detail(records[0])}};
       results();$('sheet').scrollTop=savedScroll
    }
    function results(){
       records=match(query,group);
       for(const b of root.querySelectorAll('[data-city^="group:"]'))b.setAttribute('aria-pressed',b.dataset.city==='group:'+group);
       const n=records.length,pages=Math.max(1,Math.ceil(n/6));
       page=Math.min(Math.max(0,page),pages-1);
       $('cityCount104').textContent=(group===0&&!query.trim()?'推荐行程':group?groups[group]:'搜索结果')+'　·　'+n+' 处';
       $('cityList104').innerHTML=records.slice(page*6,page*6+6).map(r=>btn('view:'+r.id,
         `<span class="cityEmblem104">${icon(r.g)}</span><span class="cityLabel104"><b>${esc(r.name)}</b><span>${esc(r.region)} · ${r.levels.length>1?r.levels.length+' 层':esc(r.cab?'琥珀电召':groups[r.g])}</span></span><small>${meter(r.addr)}</small>`,'point104')).join('')||
         `<div class="nothing104">未找到匹配的地点。 ${btn('any','在全岛搜索','link')}</div>`;
       $('cityPager104').innerHTML=pages<=1?'':btn('page:'+(page-1),'上一页','',page?'':'disabled')+`<small>${page+1} / ${pages}</small>`+btn('page:'+(page+1),'下一页','',page+1<pages?'':'disabled')
    }
    function detail(r){
       if(!chosen)savedScroll=$('sheet').scrollTop;
       chosen=r;
       const extra=r.art?btn('lens','山巅取景','primary'):r.cab?btn('board','到站叫车','primary'):r.court||r.building||r.house?btn('estates','选一套看房','primary'):r.bank?btn('money','查账'):'';
       root.innerHTML=`<div class="cityTop104">${btn('back','‹ 返回导览','link')}<small>${esc(r.region)}　·　${meter(r.addr)}</small></div>
       <section class="cityHero104"><div>${icon(r.g)}<h3>${esc(r.name)}</h3></div><p>${esc(r.description)}</p></section>
       <div class="cityActions104">${extra}${btn('nav','沿路指引')}${btn('go',r.art?'走上山脊':r.cab?'去站台':'前往',r.art||r.cab?'':'primary')}</div>
       <p id="cityNote104" role="status"></p>
       ${r.levels.length>1?`<div class="cityFind104"><input type="search" id="levelQuery104" placeholder="输入楼层数字或房间名" aria-label="查楼层"><small>${r.levels.length} 层</small></div><div id="levels104"></div>`:''}`;
       if($('levelQuery104')){
          const box=$('levelQuery104');
          const draw=()=>{
             const key=fold(box.value),n=/^(\d+)f?$/.exec(key);
             floors=r.levels.map((v,i)=>({...v,i})).filter(f=>n?f.n===+n[1]:fold(f.title+f.info).includes(key));
             $('levels104').innerHTML=floors.map(f=>btn('level:'+f.i,`<strong>${f.n}F</strong><span><b>${esc(f.title)}</b>${f.info&&f.info!==f.title?'<small>'+esc(f.info)+'</small>':''}</span><i>↗</i>`,'floorButton104')).join('')||'<p>本楼没有匹配楼层。</p>'
          };
          const token=query.split(/\s+/).find(w=>w&&r.levels.some(f=>fold(f.title+f.info).includes(fold(w))||fold(w)===f.n+'f'));
          box.value=token||'';box.oninput=draw;draw()
       }
       $('sheet').scrollTop=0
    }
    root.onclick=e=>{
       const el=e.target.closest('[data-city]');if(!el||el.disabled||!root.contains(el))return;
       const op=el.dataset.city,i=op.substring(op.indexOf(':')+1);
       if(op==='journal')return Trips.show();
       if(op==='self')return Player104.open();
       if(op==='money')return Wealth104.open({back:()=>open(query,group,chosen?.id)});
       if(op==='estate'||op==='estates')return Residence104.open(null,chosen?.court?{court:chosen.court}:chosen?.building?{q:Homes104.building(chosen.building)?.title||''}:{});
       if(op==='reset'||op==='any'||op==='near'){if(op!=='any')query='';group=op==='near'?3:0;page=savedScroll=0;index();return}
       if(op.startsWith('group:')){group=+i;page=0;results();return}
       if(op.startsWith('page:')){page=+i;results();$('sheet').scrollTop=0;return}
       if(op.startsWith('view:'))return detail(byId.get(i));
       if(op==='back'){chosen=null;index();return}
       if(!chosen)return;
       if(op==='nav')return navigateTo(pin(chosen));
       if(op.startsWith('level:'))return visit(chosen.id,Number(i));
       if(['go','board','lens'].includes(op))visit(chosen.id,-1,op)
    };
    if(chosen)detail(chosen);else index();return true
 }
 const api={open,search,match,landing,visit,pin,records(){prepare();return catalog},get:id=>{prepare();return byId.get(id)}};
 // The same assignment may exist on several floors. Its award interval
 // is shared, so reloading, changing floors and repeating a button cannot
 // immediately collect the same reward twice.
 const pending=new Set();
 partial9.cityWork104=async key=>{
    const j=Citizen.catalog.jobs[key],now=Citizen.now();
    if(!j||!Citizen.ready||pending.has(key))return false;
    if(Citizen.profile.cooldowns[key]>now){
      toast('办结记录已保留。本轮报酬已领取。',2.1);return false
    }
    pending.add(key);
    try{return await Life9.award(key)}finally{pending.delete(key)}
 };
 partial9.cityGuide104=api;return api
})();
