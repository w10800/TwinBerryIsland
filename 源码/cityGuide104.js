// 城市导览 · 搜索建筑、楼层与用处，所有坐标来自现场实例。
// Large places such as the office towers are indexed on first use. The
// ordinary minimap never iterates over all floors or over the taxi queue.
const CityGuide104=(()=>{
 const groups=['选一站','上学就医','银行','交通','社区','办公','连廊与餐厅','地下河','山头','商场','艺廊街坊','路政'];
 const icons=[
   'M3 20V8l9-5 9 5v12H3zm4 0v-8h10v8M7 8h10',
   'M3 19V5l9 2 9-2v14l-9 2-9-2zm9-12v14',
   'M3 8l9-5 9 5v1H3zm2 4v6m5-6v6m4-6v6m5-6v6M3 21h18',
   'M3 16V11l3-6h12l3 6v5l-2 1H5l-2-1zM4 10h16M6 14h2m8 0h2M5 17v3m14-3v3',
   'M2 12l10-9 10 9m-17-1v9h14v-9m-10 9v-6h6v6',
   'M4 21V5l10-2v18M8 8h2M8 12h2M8 16h2m4-6h6v11H2',
   'M2 17h20M4 4v17m16-17v17M4 6q8 13 16 0M8 11v6m8-6v6',
   'M2 13C4-1 19-1 22 13M7 7l2 4 2-7m3 1 1 4 2-3M3 16q3-2 6 0t6 0q3-2 6 0M3 20q3-2 6 0t6 0q3-2 6 0',
   'M2 20L11 4l4 8 2-3 5 11H2zM8 10l3 1 2-2',
   'M4 10v10h16V10M2 10l2-6h16l2 6q-2 4-5 0-2 4-5 0-2 4-5 0-3 4-5 0M9 20v-6h6v6',
   'M3 5h18v14H3zM3 17l6-6 5 4 3-3 4 4M15 9h.1',
   'M6 3l-4 18m16-18 4 18M12 3v3m0 4v4m0 4v3'
 ];
 const icon=g=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[g]}"/></svg>`;
 const esc=Life9.encode;
 const {fold,parts,mallHits}=CityWalk104;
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
    if(o.mall)Object.defineProperty(o,'mall',{value:o.mall,enumerable:false});
    const aliases=[
      [/网络|数据开放|科创/,'互联网 软件 信息技术'],[/旅行社|文旅|研学旅行/,'旅游 旅行 导游 游览'],
      [/购房|迁居|不动产/,'置业 房产 房屋'],[/清洁能源|风能|水电/,'电力 能源'],[/水电|供水/,'水利'],
      [/银行/,'金融 财富'],[/支行/,'分行'],[/购房服务中心/,'购房中心 房地产'],[/汽车总站/,'交通管理 长途汽车 大巴'],[/政府办公/,'市政 市民服务'],
      [/图书馆/,'借阅 读书'],[/综合医院|社区医院/,'看病 挂号 就诊 医疗中心'],[/学校|分校/,'校园 教学楼']
    ];
    o.tags=tags+' '+aliases.filter(([re])=>re.test(name)).map(([,v])=>v).join(' ');
    o.flat=fold([name,o.region,o.description,o.tags,groups[g],...o.levels.map(f=>[f.n+'F',f.title,f.info].join(' '))].join(' '));
    if(o.flatIndex){o.flat+=' '+o.flatIndex;delete o.flatIndex}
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
    for(const b of Quarters9.homes){
       const list=b.floors.map(f=>level(f.number,f.title,f,f.pool?'泳池花园':''));
       add({...b,region:'榕荫里 · '+b.district,name:b.district+' '+b.code+' · '+b.name,
          description:(b.type==='apartment'?'从门厅乘梯，到住所和屋顶花园。':'沿街走近门廊，穿过门厅入户。')},4,list,
          '住宅 街区 榕荫里 '+(b.type==='apartment'?'公寓':'院落'),{hood:true})
    }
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
    for(const p of Waterfront104.directory())add(p,6,p.levels,'蓝礁湾 海上商圈 '+p.tags);
    for(const p of PearlRooms104.directory())add(p,6,records(p),'南岸 滨江 江景 天台');
    const offices=new Map(TowerKits104.list().map(o=>[o.key,o]));
    for(const b of Boroughs10.directory104()){
       const hasWork=b.id.startsWith('studio-');
       for(const f of b.levels){
          const work=offices.get(b.id+'-'+f.n);
          if(!work)continue;
          f.title=work.label||work.team;
          f.info=Array.from(new Set([work.department,work.task,...work.rooms.map(r=>r.purpose),...f.rooms].filter(Boolean))).join(' · ')
       }
       add(b,hasWork?5:10,b.levels,(hasWork?shopping:'街坊 沿街 商业')+' '+b.store,{block:true})
    }
    const rooms=Lake10.studios.destinations();
    add({...rooms[0],id:'lakeGallery10',name:'汐花艺廊',region:'星湾湖',
      description:'一楼书店领集印册。沿双侧工坊体验造纸、织席、船模和蓝晒，到顶层临湖点茶。'},
      10,rooms.map(r=>level(r.floor,r.name.replace(/^\d+F[\s·]*/i,''),r,r.description)),'艺术馆 美术馆 工艺 工坊 展厅 画廊');
    for(const p of AirConcourse104.points){
       const office=p.id==='cloudWork104',hall=['cloudMeetE104','cloudMeetW104'].includes(p.id);
       add(p,3,[],'双莓国际机场 航站楼 机场 '+p.level+'F'+(office?' 办公长台 坐下':hall?' 会合厅 候机座 坐下':''),{air:p.level})
    }
    for(const b of Orchard9.villageRooms){
       const levels=b.levels.map((p,i)=>level(i+1,b.mill?(i?'楼上工间':'磨坊入口'):b.building,p.entry,p.check));
       add({...b.levels[0].entry,id:b.id,name:b.building,region:'风车果丘',description:b.levels[0].check},
           10,levels,'田园小村 村舍 村屋 风车村 '+(b.mill?'磨坊':''),{inside1042:true})
    }
    for(const p of AirService1042.points)add(p,3,[],'机务 机库 机场 后场',{inside1042:true});
    const lake=ShoreStudio1042.sections;
    for(const [name,begin,end] of [['星湾玻璃工坊',0,3],['白帆船务馆',3,4],['汀畔餐厅',4,5],['苇影观鸟屋',5,7]]){
       const levels=lake.slice(begin,end).map((p,i)=>level(i+1,p.places.map(t=>t.name).filter((v,j,a)=>a.indexOf(v)===j).join(' · '),p.places[0],p.interactive.map(t=>t.txt).join('　')));
       add({...levels[0].point,id:'atelier-'+lake[begin].id,name,region:'星湾湖',description:levels[0].title},10,levels,'星湾里',{inside1042:true})
    }
    for(const id of ['hoodPantry','hoodParcel']){
       const p=Trips.placeList[id],name=id==='hoodPantry'?'稻禾鲜食自提':'榕荫里寄取站';
       add({...p,id,name,region:'榕荫里',description:id==='hoodPantry'?'进门右手是早餐小间和自提架。':'邮筒旁的廊下书桌可以写明信片。'},10,[],'便民坊',{inside1042:true})
    }
    CityWalk104.squares(add,level);
    for(const p of Car104.places())add(p,3,[],(p.id.endsWith('_P')?'停车场 换乘 ':'')+'乘车 出租车 电召车 上车 琥珀',{cab:true});
    for(const id of [top?.id,'citynorth_kite','lakeGallery10','cloudWest104','cab104_river_W_P','karstEast','court104-step','azureBridge','centralBank104','sch0','clinicSouth104','citystep_twin-A','busHall104','riverGate104-B','court104-bay']){
       if(byId.has(id))picks.push(byId.get(id))
    }
 }
 function match(q,group=null,mode=''){
    prepare();
    const words=parts(q);
    if(!words.length&&!group)return picks;
    const all=group===11?CityWalk104.street():!group?catalog.concat(CityWalk104.street()):catalog;
    const filtered=all.filter(o=>{
       if(group&&o.g!==group||mode&&o.way?.kind!==mode)return false;
       if(!group&&o.way&&words.length===1&&/^(医院|学校|分行|银行|总行)$/.test(words[0]))return false;
       if(!words.length)return true;
       if(o.mall){
          const key=CityWalk104.unitQuery(o,words);
          return key.every(w=>o.flat.includes(w))&&!!mallHits(o,key).length
       }
       return words.every(w=>o.flat.includes(w))
    });
    if(words.length||group===3||group===9||group===11){
       const scored=filtered.map(o=>{
          const name=fold(o.name),region=fold(o.region);
          const rank=words.reduce((v,w)=>v+(name===w?90:name.includes(w)?30:region.includes(w)?10:0),0);
          return {o,rank,d:distance(o.addr)}
       });
       scored.sort((a,b)=>b.rank-a.rank||a.d-b.d);
       return scored.map(t=>t.o)
    }
    return filtered
 }
 const get=id=>byId.get(id)||CityWalk104.get(id)||pins.get('city104_'+id);
 function pin(o){
    const key='city104_'+o.id;
    if(!pins.has(key)){
       const p=o.addr;
       const marker={id:key,name:o.name,desc:o.description,x:p.x,z:p.z,level:p.y,r:3.5,indoor10:true};
       entries[key]=[p.x,p.z,p.y,p.yaw,p.pitch];spotIndex10.set(key,marker);pins.set(key,o)
    }
    return key
 }
 function mapRecord(o,q){
    if(!o.mall)return o;
    const hits=mallHits(o,parts(q));
    const stores=[];
    for(const h of hits)if(h.filtered){
       for(const unit of h.units)if(fold(q).includes(fold(unit.name))||h.units.length===1||unit.goods.some(s=>fold(q).includes(fold(s))))
          stores.push({v:h.v,unit,d:Math.hypot(P.x-unit.point.x,P.z-unit.point.z,2*(P.y-unit.point.y))})
    }
    if(stores.length){
       stores.sort((a,b)=>a.d-b.d);
       return CityWalk104.arrival(o,stores[0].v,stores[0].unit)
    }
    return hits.length===1?CityWalk104.arrival(o,hits[0].v):o
 }
 function search(q){
    if(!q.trim())return [];
    const key=fold(q);
    return match(q).slice(0,32).map(v=>{
       const o=mapRecord(v,q);
       const id=!o.retail&&(o.air||o.mall)&&atlasOrder.includes(o.id)?o.id:pin(o);
       return [id,fold(o.name)===key?-.3:o.retail?-.2:fold(o.name).includes(key)?.15:1.842]
    })
 }
 function landing(record,index=-1){
    const a=record;
    if(!a)return null;
    const aim=index<0?a.addr:a.levels[index]?.point;
    if(!aim)return null;
    if(a.door)return CityWalk104.doorSite(aim,a.booth);
    if(a.cab)return Car104.landing(Car104.byId.get(a.id),state.seat,state.peer);
    // Use the same capsule and floor as walking. Avoid selecting the adjacent
    // storey, a private unit, or the other player when both arrive together.
    const site=cityLanding104(aim,index<0?3.15:1.71,.36);
    return site&&Math.abs(site.y-aim.y)<.36?{...aim,...site}:null
 }
 function visit(id,index=-1,action=''){
    prepare();const record=get(id);
    if(!record)return false;
    if(Trips.active||state.ride){toast('先结束当前行程，再前往下一站。');return false}
    const p=landing(record,index);
    if(!p){const hint=$('cityNote104');const info='落点有人或空间不足，可先指路到楼下。';if(hint)hint.textContent=info;else toast(info);return false}
    const label=record.name+(index>=0?' · '+(record.levels[index].line||record.levels[index].n+'F'):'');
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
    function subtitle(r){
       if(r.way)return CityWalk104.sub(r);
       return r.region+' · '+(r.mall?r.mall.wings.length+' 馆':r.air?r.air+'F':r.levels.length>1?r.levels.length+' 层':r.cab?'琥珀电召':groups[r.g])
    }
    let page=0,chosen=get(pick),floors=[],records=[],savedScroll=0,mode='',shown=[];
    function index(){
       root.innerHTML=`<div class="cityTop104 indexTop104">${btn('journal','‹ 海岛手记','link')}
        <div>${btn('estate','购房中心','link')}${btn('self','岛民名片','link')}${btn('money','我的账本','link')}</div></div>
        <div class="cityFind104"><input id="cityQuery104" type="search" maxlength="50" placeholder="搜地名、企业、楼层或房间" aria-label="搜地点、楼层或房间" value="${esc(query)}">${btn('reset','重置')}</div>
        <nav class="cityTabs104" aria-label="游览分类">${groups.map((s,i)=>i===8&&!SummitVisit104.entry?'':btn('group:'+i,s)).join('')}</nav>
        <div class="cityTabs104" id="roadTypes104"></div>
        <div class="cityTop104"><small id="cityCount104"></small>${btn('near','附近乘车','link')}</div>
        <div id="cityList104" class="cityGrid104"></div><div id="cityPager104" class="cityTop104"></div>`;
       $('cityQuery104').oninput=e=>{query=e.target.value;page=0;results()};
       $('cityQuery104').onkeydown=e=>{if(e.code==='Enter'){e.preventDefault();e.target.blur();if(records.length===1)detail(records[0])}};
       results();$('sheet').scrollTop=savedScroll
    }
    function results(){
       records=match(query,group,mode);
       $('roadTypes104').innerHTML=group!==11?'':[['','附近全部'],...Object.entries(CityWalk104.kinds)].map(([k,v])=>btn('kind:'+k,v,'','aria-pressed="'+(k===mode)+'"')).join('');
       for(const b of root.querySelectorAll('[data-city^="group:"]'))b.setAttribute('aria-pressed',b.dataset.city==='group:'+group);
       const n=records.length,pages=Math.max(1,Math.ceil(n/6));
       page=Math.min(Math.max(0,page),pages-1);
       $('cityCount104').textContent=(group===0&&!query.trim()?'推荐行程':group?groups[group]:'搜索结果')+'　·　'+n+' 处';
       $('cityList104').innerHTML=records.slice(page*6,page*6+6).map(r=>btn('view:'+r.id,
         `<span class="cityEmblem104">${icon(r.g)}</span><span class="cityLabel104"><b>${esc(r.name)}</b><span>${esc(subtitle(r))}</span></span><small>${meter(r.addr)}</small>`,'point104')).join('')||
         `<div class="nothing104">未找到匹配的地点。 ${btn('any','在全岛搜索','link')}</div>`;
       $('cityPager104').innerHTML=pages<=1?'':btn('page:'+(page-1),'上一页','',page?'':'disabled')+`<small>${page+1} / ${pages}</small>`+btn('page:'+(page+1),'下一页','',page+1<pages?'':'disabled')
    }
    function stores(r){
       // Search within one wing and one floor. A cafe downstairs must not
       // make an unrelated upstairs address match the same query.
       const box=$('levelQuery104'),rows=$('levels104');
       box.value=CityWalk104.unitQuery(r,parts(query)).join(' ');
       box.placeholder='搜馆层、内街或店名，如 B馆 2F';
       let selected=r.mall.q.key==='north'?r.levels.findIndex(f=>f.line==='B馆 2F'):-1;
       const choose=()=>{
          const w=parts(box.value).flatMap(key=>/^\d+$/.test(key)?[key+'f']:[key]);
          const hits=mallHits(r,w);
          if(!hits.length){
             shown=[];rows.innerHTML='<p>这层没有符合的店铺或活动室。'+btn('allWings','查看全部馆层','link')+'</p>';return
          }
          let active=hits.find(h=>h.i===selected)||hits.find(h=>h.units.length&&h.units.some(a=>a.zone.includes('内街')))||
             hits.find(h=>h.units.length)||hits[0];
          selected=active.i;
          const {v,i,units}=active;
          const wingButtons=hits.map(({v,i})=>btn('wing:'+i,v.line,'','aria-pressed="'+(selected===i)+'"')).join('');
          let list='';
          shown=[];
          for(const [title,filter] of [
             ['内街',a=>a.zone.includes('内街')],['中庭岛亭',a=>a.zone==='中庭岛亭'],
             ['免费空间',a=>a.free],['沿边店铺',a=>!a.free&&!a.zone.includes('内街')&&a.zone!=='中庭岛亭']]){
             const group=units.filter(filter);if(!group.length)continue;
             list+='<section><div class="cityShopTitle104"><b>'+title+'</b><small>'+group.length+' 处</small></div><div class="cityRetail104">';
             for(const [j,a] of group.entries()){
                const id=shown.push(CityWalk104.arrival(r,v,a))-1;
                const product=a.goods.find(s=>w.some(t=>fold(s).includes(t)));
                const unit=title==='中庭岛亭'?v.line+' · '+a.no+' 号亭':product||(a.reader?a.type+' · 可翻书':a.type);
                list+=btn('shop:'+id,`<span><b>${esc(a.name)}</b><small>${esc(unit)}</small></span><i>↗</i>`,'serve104')
             }
             list+='</div></section>'
          }
          rows.innerHTML=`<div class="cityTabs104 wingPick104">${wingButtons}</div>
             <div class="cityShopTitle104"><div><b>${esc(v.title)}</b><small>${esc(v.info)}</small></div></div>
             <div class="cityActions104">${btn('walk:'+i,'看本层平面图')}${btn('level:'+i,'到 '+v.line,'primary')}</div>
             ${list||'<p>本层为通行厅，可在平面图查看扶梯和过道。</p>'}`;
       };
       box.oninput=()=>{selected=-1;choose()};
       choose();
       return n=>{selected=n;if(n===-1)box.value='';choose()}
    }
    let pickWing=null,seats=[];
    function seating(r){
       seats=[];
       const hall=r.id==='cloudMeetE104'?1:r.id==='cloudMeetW104'?-1:0;
       if(hall||r.id==='cloudWork104'){
          seats=AirConcourse104.site.extraSeats.filter(v=>hall?!v.desk&&(v.target.x-2700)*hall>0:v.desk)
             .map(v=>({name:v.index+' 号',p:v.portal,a:v.action,occupied:v.occupied}))
       }else if(r.way?.id.startsWith('liner/')){
          seats=Platform104.places.filter(t=>'liner/'+t.s.a.index===r.way.id).map((t,i)=>({
             name:(i+1)+' 号',p:{...t.front,yaw:-t.s.yaw},a:t.prompt,occupied:()=>!Platform104.seatFree(t)
          }))
       }
       if(!seats.length)return '';
       return '<div class="cityTabs104 seatPick104"><b>选座坐下</b>'+seats.map((t,i)=>{
          const taken=t.occupied();
          return btn('sit:'+i,taken?t.name+' · 有人':t.name,'',taken?'disabled':'')
       }).join('')+'</div>'
    }
    function sitAt(t){
       if(!t||state.ride||Trips.active)return;
       if(t.occupied())return detail(chosen);
       const p=t.p,q=safeSite(p.x,p.z,p.y,false,.254,null);
       if(!q||abs(q.y-p.y)>.153){$('cityNote104').textContent='椅前有人，换一个座位试试。';return}
       arriveAt103(pin(chosen),{...p,...q,pitch:-.14},chosen.name,{silent:true});
       if(!t.occupied()&&Interaction10.valid(t.a))t.a.fn();
       else toast('已到座位前。靠近空椅，按 E 坐下。')
    }
    function detail(r){
       if(!chosen)savedScroll=$('sheet').scrollTop;
       chosen=r;
       const copy=r.way?[r.description,r.way.kind==='crossing'?(r.description.includes('有信号')?'跟随路边行人灯，留意转弯车。':'观察两侧来车后过街。'):''].filter(Boolean).join('　'):r.description;
       const extra=r.alternative?btn('ground','平层过街',r.outOnly?'primary':''):r.mallID?btn('browse','逛这座商场'):r.art?btn('lens','山巅取景','primary'):r.cab?btn('board','到站叫车','primary'):r.court||r.building||r.house?btn('estates','选一套看房','primary'):r.bank?btn('money','查账'):'';
       root.innerHTML=`<div class="cityTop104">${btn('back','‹ 返回导览','link')}<small>${esc(r.region)}　·　${meter(r.addr)}</small></div>
       <section class="cityHero104"><div>${icon(r.g)}<h3>${esc(r.name)}</h3></div><p>${esc(copy)}${r.way?'<span id="roadLive104"></span>':''}</p></section>
       <div class="cityActions104">${extra}${btn('nav','沿路指引')}${btn('go',r.art?'走上山脊':r.cab?'去站台':r.outOnly?'到下行出口':r.mall?'到正门':'前往',r.art||r.cab||r.outOnly?'':'primary')}</div>
       ${seating(r)}<p id="cityNote104" role="status"></p>
       ${r.levels.length>1?`<div class="cityFind104"><input type="search" id="levelQuery104" placeholder="输入楼层数字或房间名" aria-label="查楼层"><small>${r.mall?r.mall.wings.length+' 馆':r.levels.length+' 层'}</small></div><div id="levels104"></div>`:''}`;
       if(r.way)CityWalk104.watch($('roadLive104'),r);
       if(r.mall)pickWing=stores(r);
       else if($('levelQuery104')){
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
       if(op.startsWith('kind:')){mode=i;page=0;results();return}
       if(op==='reset'||op==='any'||op==='near'){mode='';if(op!=='any')query='';group=op==='near'?3:0;page=savedScroll=0;index();return}
       if(op.startsWith('group:')){group=+i;mode='';page=0;results();return}
       if(op.startsWith('page:')){page=+i;results();$('sheet').scrollTop=0;return}
       if(op.startsWith('view:'))return detail(get(i));
       if(op==='back'){chosen=null;index();return}
       if(!chosen)return;
       if(op==='nav')return navigateTo(pin(chosen));
       if(op.startsWith('sit:'))return sitAt(seats[+i]);
       if(op==='ground')return visit(chosen.alternative);
       if(op==='browse')return open('',9,chosen.mallID);
       if(op==='allWings')return pickWing(-1);
       if(op.startsWith('wing:'))return pickWing(+i);
       if(op.startsWith('shop:')){
          const unit=shown[+i];if(!unit)return;
          pin(unit);return visit(unit.id)
       }
       if(op.startsWith('walk:')){
          const f=chosen.levels[+i],m=chosen.mall;
          return Galleria10.guide(m,m.wings[f.wingIndex],f.n-1,true)
       }
       if(op.startsWith('level:'))return visit(chosen.id,Number(i));
       if(['go','board','lens'].includes(op))visit(chosen.id,-1,op)
    };
    if(chosen)detail(chosen);else index();return true
 }
 const api={open,search,match,landing,visit,pin,lookup:k=>pins.get(k),records(){prepare();return catalog},get:id=>{prepare();return get(id)}};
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
