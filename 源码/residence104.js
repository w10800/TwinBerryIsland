// 海风住宅 · 同一份实测图、户号与账户。平面图来自楼层碰撞清单。
const Residence104=(()=>{
 const esc=Life9.encode,fmt=n=>Number(n).toLocaleString('zh-CN');
 const courts=new Map(CommunitySites104.courts.map(c=>[c.id,c]));
 const plans=HomeList104.plans;
 const deed=u=>Citizen.deeds[u.id],mine=u=>deed(u)?.owner===Citizen.profile.id;
 const canVisit=u=>!deed(u)?.private||mine(u);
 const status=u=>!deed(u)?'可购':mine(u)?(deed(u).private?'我的家 · 私密':'我的家 · 开放'):canVisit(u)?'已售 · 可参观':'暂不接待';
 const funds=()=>Citizen.profile.cash+Citizen.profile.bank;
 const balance=()=>Citizen.ready?fmt(funds())+' 岛币可用　›':Citizen.expired?'请重新登录':'更新中…';
 const owned=()=>Object.values(Citizen.deeds).filter(d=>d.owner===Citizen.profile.id);
 const summary=()=>{const rows=owned();return rows.length?rows.length+' 套住宅 · 购入 '+fmt(rows.reduce((a,d)=>a+d.price,0))+' 岛币':'海风住宅 · 登记后可购房'};
 let hasLocks=false,view=null;
 const active=v=>v&&v===view&&v.host.isConnected&&state.modal==='residence104';
 function allowed(x,y,z){
    if(!hasLocks)return true;
    const a=Homes104.locate({x,y,z});
    return !a?.unit||canVisit(a.unit)
 }
 function sync(){
    hasLocks=Object.values(Citizen.deeds).some(d=>d.private&&d.owner!==Citizen.profile.id);
    if(hasLocks&&state.started&&!state.ride&&!state.travel&&!state.boat){
       const a=Homes104.locate();
       const shoulder=a?.level.units.find(u=>!canVisit(u)&&Math.abs(P.y-u.door.y)<1.94&&(
         u.hand?Math.abs(a.x-u.hand*1.90)<.37&&Math.abs(a.z-.23)<1.03:
         Math.abs(a.z+.44)<.37&&Math.abs(a.x)<1.18));
       if(shoulder||a?.unit&&!canVisit(a.unit)){
         if(Trips.active)Trips.leave(true);
         if(Homes104.go(a.building.id,a.level.floor)||Homes104.approach(a.building.id))
            toast('住户已暂停接待，已送你回公共区域。')
       }
    }
    const v=view;
    if(!active(v)){view=null;return}
    if(v.busy)return;
    if(v.draft&&(Citizen.profile.id!==v.draft.who||
        !v.draft.unknown&&(Citizen.profile.revision!==v.draft.args.revision||v.draft.owner!==deed(v.unit)?.owner))){
       v.draft=null;v.message='房源或账户已更新，请重新核对。'
    }
    if(v.unit)detail(v);else rows(v)
 }
 // In plan space +z points towards the balconies, +x to the right.
 // Walls and objects above the cut are omitted. Offsets in metres are
 // projected with each building's actual depth/width factors.
 function plan(u,upper=false){
    const floor=Homes104.inspect(u.plotId,u.floor),b=Homes104.building(u.plotId);
    const x0=u.hand===1?1.73:-9.94,x1=u.hand===-1?-1.73:9.94,z0=-6.9,z1=upper?-.60:6.93;
    const W=x1-x0,H=z1-z0,Y=upper?3.25:0;
    const svg=[],rect=(x,z,w,d,color,r=0)=>`<rect x="${x}" y="${z}" width="${w}" height="${d}" fill="${color}" rx="${r}"/>`;
    svg.push(rect(x0,z0,W,H,'#f7edd4'));
    if(!upper)svg.push(rect(x0,4.97,W,2,'#b2d3bf'));
    if(!u.hand)svg.push(rect(-1.89,-6.9,3.78,6.46,'#e2e1d5'));
    if(upper){
       const slab=floor.solids.find(s=>s.kind==='slab'&&u.hand*s.x>0);
       if(slab)svg.push(rect(x0,slab.z+slab.d/2,W,7,'#e2e1d5'))
    }
    const colors={glass:'#60999d',seat:'#ca8c57',fixture:'#cbba9a',stair:'#aa8e62',partition:'#224c48',wall:'#224c48',outer:'#224c48',shaft:'#4e645e'};
    for(const r of floor.solids){
       if(r.t<Y+.01||r.y>Y+1.05||r.kind==='slab'||r.kind==='stair'&&upper)continue;
       const t=r.kind==='stair'?.023:0;
       svg.push(rect(r.x-r.w/2,r.z-r.d/2,r.w,r.d-t,colors[r.kind]||'#6b928d',r.kind==='seat'?.09:.015))
    }
    for(const r of floor.solids){
       if(r.y>=Y+1||r.t<=Y+.025||r.w<1.3||r.w>=2.4||r.d<1.95||r.d>2.34||r.kind!=='fixture')continue;
       const left=r.x-r.w*.5,top=r.z-r.d*.5;
       svg.push(rect(left+.065,top+.078,r.w-.13,r.d-.155,'#fffcf0',.118),
           rect(left+.075,top+.77,r.w-.15,r.d-.861,'#dfb585',.066));
       for(let side of [-1,1])svg.push(rect(r.x+side*r.w*.222-r.w*.179,top+.199,r.w*.358,.38,'#dfd8c8',.075))
    }
    if(!upper)for(const r of floor.doors){
       const w=r.axis?.078:r.width,d=r.axis?r.width:.078;
       svg.push(rect(r.x-w/2,r.z-d/2,w,d,'#bd7138'))
    }
    if(!upper){
       const x=u.hand?u.hand*2.07:0,y=u.hand?.23:-.18;
       svg.push(`<path d="M-.11,-.22L.24,0L-.11,.22Z" fill="#b1382d" transform="translate(${x} ${y}) rotate(${u.hand>0?0:u.hand<0?180:90})"/>`)
    }
    for(const pt of floor.points){
       if(pt.y<Y-.1||pt.y>Y+.68||pt.x<x0+.42||pt.x>x1-.42)continue;
       const name=pt.name.replace(/操作面|桌边/,'').replace(/^卧室 .$/,'卧室').replace('主卧套卫','套卫').replace('楼梯起步','楼梯');
       if(!['起居室','厨房','阳台','公卫','套卫','卧室','阁楼书房','楼梯'].includes(name))continue;
       const x=clamp(pt.x,x0+.88,x1-.88),z=pt.z;
       svg.push(`<text x="${x}" y="${z}" fill="#163f39" font-family="system-ui" stroke="#fff6df" stroke-width=".088" font-size=".564" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${name}</text>`)
    }
    const title=upper?'阁楼书房':'入户层';
    return `<svg class="floor104" viewBox="0 0 ${W*b.sx} ${H*b.sz}" role="img" aria-label="${esc(u.layout+title)}平面，来自楼层实际隔断与家具"><defs><clipPath id="unitClip104"><rect width="${W*b.sx}" height="${H*b.sz}"/></clipPath></defs><g clip-path="url(#unitClip104)"><g transform="scale(${b.sx} ${b.sz}) translate(${-x0} ${-z0})">${svg.join('')}</g></g></svg>`
 }
 const button=(op,label,c='',attrib='')=>`<button type="button" class="${c}" data-house="${op}" ${attrib}>${label}</button>`;
 function open(which,filter={}){
    if(state.full||state.modal==='build9'||state.ride||Trips.active){toast('请先结束当前行程。');return false}
    const u=typeof which==='string'?Homes104.get(which):which?.plotId?which:null;
    sheet('residence104','购房服务中心','<div id="homes104" class="cityPage104"></div>');
    $('sheet').className='citySheet104';
    const v=view={unit:u,host:$('homes104'),q:filter.q||'',mode:filter.mode||'',page:0,upper:false,
      code:filter.code||'',court:filter.court||'',order:'',message:'',draft:null,busy:false};
    v.host.onclick=e=>{
       const el=e.target.closest('[data-house]');if(!el||!v.host.contains(el)||v.busy||el.disabled||!active(v))return;
       const op=el.dataset.house,k=op.indexOf(':'),id=op.slice(k+1);
       if(op==='guide')return CityGuide104.open();
       if(op==='money')return Wealth104.open({back:()=>open(v.unit)});
       if(op==='account')return Player104.open('register');
       if(op==='all'){v.unit=null;v.message='';v.upper=false;v.draft=null;list(v);$('sheet').scrollTop=0;return}
       if(op==='clear'){Object.assign(v,{mode:'',order:'',code:'',court:'',q:'',page:0});list(v);return}
       if(op.startsWith('page:')){v.page=+id;rows(v);$('sheet').scrollTop=0;return}
       if(op.startsWith('unit:')){v.unit=Homes104.get(id);v.upper=false;v.message='';v.draft=null;detail(v,true);return}
       if(op.startsWith('mode:')){v.mode=v.mode===id?'':id;v.page=0;rows(v);return}
       if(!v.unit)return;
       if(op==='floor'){v.upper=!v.upper;detail(v);return}
       if(op==='door')return Homes104.visit(v.unit.id);
       if(op==='outside')return Homes104.approach(v.unit.plotId);
       if(op==='cancel'){v.draft=null;v.message='';detail(v);return}
       if(op==='submit')return confirm(v);
       if(!['buyResidence','lockResidence','returnResidence'].includes(op))return;
       const p=Citizen.profile;
       const args={id:v.unit.id,revision:p.revision};
       if(op==='lockResidence')args.private=!deed(v.unit).private;
       const ticket=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
       v.draft={action:op,who:p.id,owner:deed(v.unit)?.owner,ticket,args};v.message='';detail(v,true)
    };
    if(u)detail(v,true);else list(v);
    return true
 }
 function list(v){
    const choices=(key,data)=>data.map(([val,name])=>`<option value="${esc(val)}" ${val===v[key]?'selected':''}>${esc(name)}</option>`).join('');
    v.host.innerHTML=`<div class="cityTop104">${button('guide','‹ 城市导览','link')}${button('money',balance(),'link')}</div>
      <div class="cityFields104"><input name="q" type="search" placeholder="搜索小区、商场、室号" aria-label="找房" value="${esc(v.q)}">
      <select name="court" aria-label="选择小区">${choices('court',[['','全部小区'],...[...courts.values()].map(c=>[c.id,c.name])])}</select>
      <select name="code" aria-label="户型">${choices('code',[['','全部户型'],...Object.entries(plans).map(([k,[title,r,h,w]])=>[k,title+' · '+r+'室'+h+'厅'+w+'卫'+(k==='F'?' · 阁楼':'')])])}</select>
      <select name="order" aria-label="房源排序">${choices('order',[['','按楼栋'],['price','价格从低到高'],['area','面积从大到小'],['floor','楼层从高到低']])}</select></div>
      <div class="cityTop104 filter">${button('mode:available','可购买')}${button('mode:afford','预算内')}${button('mode:mine','我的家')}<small id="unitTotal104"></small></div>
      <div class="cityGrid104" id="unitRows104"></div><div id="unitPages104" class="cityTop104"></div>`;
    for(const el of v.host.querySelectorAll('input,select'))el.oninput=()=>{v[el.name]=el.value;v.page=0;rows(v)};
    rows(v)
 }
 function rows(v){
    v.host.querySelector('[data-house="money"]').textContent=balance();
    const words=v.q.trim().toLowerCase().split(/\s+/);
    const filtered=Homes104.units().filter(u=>{
       if(v.court&&u.court!==v.court||v.code&&u.plan!==v.code)return false;
       if(v.mode==='mine'&&!mine(u)||v.mode==='available'&&deed(u)||v.mode==='afford'&&(deed(u)||u.price>funds()))return false;
       const c=courts.get(u.court);
       const str=[u.name,u.layout,u.title,u.description,c?.mall,c?.region,u.id].join(' ').toLowerCase();
       return words.every(w=>str.includes(w))
    });
    if(v.order)filtered.sort((a,b)=>v.order==='price'?a.price-b.price:b[v.order]-a[v.order]);
    const pages=Math.max(1,Math.ceil(filtered.length/6));
    v.page=Math.max(0,Math.min(v.page,pages-1));
    for(const el of v.host.querySelectorAll('[data-house^="mode:"]'))el.setAttribute('aria-pressed',el.dataset.house==='mode:'+v.mode);
    $('unitTotal104').textContent=filtered.length+' 套';
    $('unitRows104').innerHTML=filtered.slice(v.page*6,v.page*6+6).map(u=>button('unit:'+u.id,
      `<span class="tag104">${esc(u.title)}　·　${status(u)}</span><b>${esc(u.name)}</b><span>${u.layout}　${u.area} ㎡</span><strong>${fmt(deed(u)?.price||u.price)} 岛币</strong>`,'tile')).join('')||
      `<div class="nothing104">${v.mode==='mine'?'没有符合当前条件的自住房。':'没有匹配的房源。'} ${button('clear','重置筛选','link')}</div>`;
    $('unitPages104').innerHTML=pages<2?'':button('page:'+(v.page-1),'上一页','',v.page?'':'disabled')+'<span>'+(v.page+1)+' / '+pages+'</span>'+button('page:'+(v.page+1),'下一页','',v.page+1<pages?'':'disabled')
 }
 function detail(v,top=false){
    const u=v.unit,p=Citizen.profile,r=deed(u),c=courts.get(u.court),d=v.draft;
    const price=r?.price||u.price;
    let section='',warning='';
    if(d){
       const spend=Math.min(p.cash,price),buy=d.action==='buyResidence',back=d.action==='returnResidence';
       const effect=buy?`从钱包扣 ${fmt(spend)} 岛币${spend<price?'，从活期扣 '+fmt(price-spend)+' 岛币':''}。定存不变。购入后默认可参观。`:
            back?'按购入时的支付比例原路退回 '+fmt(price)+' 岛币。确认后交回钥匙，其他人即可购买。':
            d.args.private?'暂不接待时，访客将回到本层公共区域。':'其他岛民可以进屋参观，房屋仍归你所有。';
       const label=buy?'确认购房':back?'确认退房':d.args.private?'暂停接待':'开放参观';
       section=`<div class="verify104"><b>${label}　·　${u.number} 室</b><p>${effect}</p>
       <div class="cityActions104">${button('cancel','取消','',v.busy?'disabled':'')}${button('submit',v.busy?'核对中…':d.unknown?'重试原申请':label,'primary',v.busy?'disabled':'')}</div></div>`
    }else{
       if(!Citizen.ready)warning='正在读取游戏账户，请稍候。';
       else if(!r&&p.guest)warning='游客可直接看房。购买前请先登记岛民账户。';
       else if(!r&&funds()<price)warning='还差 '+fmt(price-funds())+' 岛币，可去接委托或查看到期的定存。';
       const ops=!Citizen.ready?'':mine(u)?button('lockResidence',r.private?'开放参观':'暂停接待')+button('returnResidence','退房','link'):
            r?'':p.guest?button('account','登记账户'):funds()>=price?button('buyResidence','购买此房'):'';
       section=`<div class="cityActions104">${canVisit(u)?button('door',mine(u)?'回家':'到门前看房','primary'):''}${button('outside','到楼下')}${ops}</div>`
    }
    v.host.innerHTML=`<div class="cityTop104">${button('all','‹ 房源列表','link')}${button('money',balance(),'link')}</div>
     <section class="houseDetail104"><div class="drawing104">${plan(u,v.upper)}<div>${u.loft?button('floor',v.upper?'查看入户层':'查看阁楼','link'):''}<small>${v.upper?'阁楼书房':'红色箭头为入户方向'}</small></div></div>
     <div class="houseInfo104"><span class="tag104">${esc(c?.region)}　/　${status(u)}</span><h3>${esc(u.name)}</h3>
     <b>${esc(u.title)} · ${u.layout}</b><p>${esc(u.description)}。套内约 ${u.area} ㎡${u.loft?'，含阁楼 '+u.loftArea+' ㎡':''}，另有阳台 ${u.balcony} ㎡。</p>
     <strong>${fmt(price)} 岛币</strong><p>${esc(c?.mall)}附近　·　${u.floor}F</p></div></section>
     ${v.message||warning?'<p role="status" class="note104">'+esc(v.message||warning)+'</p>':''}${section}`;
    if(top)$('sheet').scrollTop=0
 }
 async function confirm(v){
    const d=v.draft;
    if(!d||v.busy||!Citizen.ready||Citizen.profile.id!==d.who)return;
    v.busy=true;detail(v);
    const result=await Citizen.act(d.action,d.args,d.ticket);
    v.busy=false;
    if(!active(v))return;
    v.message=result.ok?(result.replayed?'已核对原回执。':'')+result.message:result.message||'请核对房源和账户。';
    if(result.ok&&['buyResidence','returnResidence'].includes(d.action)){
       const sign=n=>(n>0?'+':'')+fmt(n);
       v.message=(result.replayed?'已核对原回执 · ':'')+(d.action==='buyResidence'?'购房':'退回房款')+' '+sign(result.delta+result.bankDelta)+
         ' 岛币　·　钱包 '+sign(result.delta)+'　活期 '+sign(result.bankDelta)
    }
    if(!result.ok&&result.code==='NETWORK'){d.unknown=true;v.message='未收到回执。可用原申请重试，或查看账单。'}
    else v.draft=null;
    detail(v)
 }
 async function rest(u){
    if(!mine(u)||Homes104.locate()?.unit!==u){toast('请回到自己的房间休息。');return}
    const result=await Citizen.act('rest',{id:u.id});
    toast(result.ok?'在家休息　·　体力 '+Citizen.profile.energy+'　饱腹 '+Citizen.profile.hunger:result.message)
 }
 Homes104.setSales({open,status,canVisit,stay:mine,rest});
 TwinOffices104.housing(()=>open());
 Citizen.on(sync);
 const api={open,summary,allowed,canVisit,plan,status};
 partial9.residence104=api;sync();return api
})();
