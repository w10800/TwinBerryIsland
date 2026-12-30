// 岛币账簿 · 10.4. A view on Citizen's single save, with no second wallet.
// Local edits and hosted requests both pass through Citizen.act.
const Wealth104=(()=>{
 'use strict';
 const policy=Citizen.catalog.wealth,plans=policy.plans,MAX=1000000000;
 const labels={home:'我的岛币',deposit:'存入活期',withdraw:'取回钱包',save:'定期存款',transfer:'同伴转账',statement:'岛币账单'};
 const short={deposit:'存入',withdraw:'取出',save:'定存',transfer:'转账',statement:'账单'};
 const money=n=>n.toLocaleString('zh-CN');
 const signed=n=>(n>0?'+':n<0?'−':'')+money(Math.abs(n));
 const time=t=>new Date(t*1000).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const identity=p=>esc(p.name)+' <span class="serial">#'+p.id+'</span>';
 const net=r=>(r.delta||0)+(r.bankDelta||0)+(r.fixedDelta||0);
 const opening=r=>r.label==='初到双莓岛';
 const type=r=>opening(r)?'start':net(r)>0?'in':net(r)<0?'out':'move';
 // Direction still uses the three balances. Only game-authored labels may
 // refine it. A counterparty name, note or signboard is never a category.
 const jobs=new Set(Object.values(Citizen.catalog.jobs||{}).map(j=>'完成 · '+j.name));
 const services=new Set(Object.values(Citizen.catalog.services||{}).map(s=>s.name));
 let titles;
 function category(r,k=type(r)){
   if(k==='start')return '期初余额';
   if(k==='move')return r.fixedDelta>0?'活期 → 定存':r.fixedDelta<0?'定存 → 活期':r.delta>0?'活期 → 钱包':'钱包 → 活期';
   const label=String(r.label||''),i=label.indexOf(' · '),op=i<0?'':label.slice(0,i);
   if((op==='退房'&&k==='in')||(op==='购房'&&k==='out')){
     titles??=new Set(Object.values(Citizen.catalog.apartments||{}).map(a=>a[1]));
     if(titles.has(label.slice(i+3)))return k==='in'?'房款退回':'购房付款'
   }
   if(k==='in'){
     if(jobs.has(label))return '委托报酬';
     if(op==='转入')return '同伴转入';
     if(op==='到期支取'&&r.fixedDelta<0)return '定存利息';
     if(op==='收取营业款')return '营业结算';
     if(op==='出售')return '出售物品';
     if(op==='退还地块')return '地块退款';
     return '其他流入'
   }
   if(op==='转出')return '同伴转出';
   if(op==='入住')return '酒店住宿';
   if(op==='购入')return '购买物品';
   if(op==='开工'||op==='烹饪')return '加工费用';
   if(/^[ABC]0[1-8]$/.test(op))return '玩家商店';
   if(/^(新建住宅|新建商铺|新建工厂|升级|换装)$/.test(op))return '地块建设';
   if(op==='寄存行李'||services.has(label))return '岛上服务';
   return '其他流出'
 }
 function summary(p=Citizen.profile){
   const ready=!!p?.id&&(p!==Citizen.profile||Citizen.ready);
   const cash=ready?p.cash:0,bank=ready?p.bank:0,available=cash+bank;
   let fixed=0,interest=0,matured=0,income=0,expense=0;
   if(ready){
     const now=Citizen.now();
     for(const t of p.terms||[]){
       fixed+=t.amount;interest+=t.interest;if(t.until<=now)matured++
     }
     for(const r of p.ledger||[])if(!opening(r)){
       const n=net(r);
       if(n>0)income+=n;else expense-=n
     }
   }
   return Object.freeze({ready,cash,bank,fixed,available,total:available+fixed,interest,matured,income,expense})
 }
 const icons={
   deposit:'M3 13v6h18v-6M12 3v11m-5-5 5 5 5-5',
   withdraw:'M3 13v6h18v-6M12 14V3M7 8l5-5 5 5',
   save:'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9Zm0 4v5l3 2M5 3 2 6m17-3 3 3',
   transfer:'M3 8h17l-5-5m6 13H4l5 5',
   statement:'M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 8h6m-6 4h4',
   in:'M18 6 6 18m0-10v10h10',out:'M6 18 18 6M8 6h10v10',
   start:'M2 17h20M7 20h10M6 14a6 6 0 1 1 12 0M12 2v2M5 7 3 5m16 2 2-2',
   back:'M15 5 8 12l7 7'
 };
 const icon=k=>'<svg class="wi" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
 // Original, editable harbour vignette. No texture, external font or renderer.
 const harbour=`<svg class="vista" viewBox="0 0 288 148" fill="none" aria-hidden="true">
 <defs>
  <linearGradient id="w104t" x1="0" x2="1" y1="0" y2=".2"><stop stop-color="#165650" stop-opacity="0"/><stop offset=".7" stop-color="#37847d"/><stop offset="1" stop-color="#72a995"/></linearGradient>
  <linearGradient id="w104s" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffe6ad"/><stop offset="1" stop-color="#ed9a67"/></linearGradient>
 </defs>
 <path fill="url(#w104t)" d="M0 0h288v148H0z"/>
 <circle cx="177" cy="71" r="40" fill="url(#w104s)"/>
 <g stroke="#fff0c9" opacity=".25" stroke-width=".7"><circle cx="177" cy="71" r="46"/><circle cx="177" cy="71" r="52"/>
 <path d="M13 69h74m-34-5h62m35-18h66m-19-4h45M88 29h34"/></g>
 <path fill="#5b9482" d="M39 102q21-3 42-13l22-6 20 3q10-1 19-7l23-5 8-5 9 2 16 11 30 2v28H39"/>
 <path fill="#255f59" d="m0 105 68-6 22-6 14 2 9-3 14-5 23 9 25 1 15 4 31-10 34-1 33-29v87H0"/>
 <path fill="#31796d" d="m141 100 33-9 37-2 19-12 29-1 29-8v37"/>
 <path fill="#154a47" d="m181 103 18-5 10-7 20-2 12-7 28-3 19-8v37"/>
 <g fill="#134541"><path d="m233 83 4-22 3 22m-12 0 2-13 2 13m35-4 5-28 6 28m-3 0 6-33 6 33m-25 1 4-17 3 17"/>
 <path d="M242 82h20v4h-20z"/></g>
 <path fill="#ffebbe" d="M249 51h7l3 31h-13z"/><path fill="#df9861" d="m253 51 3 1 3 30h-5zm-5 7h9l.7 5H247zm-1 11h11l.7 5h-12z"/>
 <path fill="#153e3c" d="m245 45 7.5-6 7.5 6h-2v6h2v2h-15v-2h2v-6z"/>
 <path stroke="#163f3d" d="M252.5 42V34"/><path fill="#fff0aa" d="M249 46h7v4h-7z"/>
 <path fill="#ffe4a2" opacity=".28" d="m248 47-88-16-3 9 91 9"/>
 <path fill="#1b605e" d="m0 103 288-1v46H0z"/>
 <path fill="#ffce8c" opacity=".85" d="M140 103h74l-15 2h-55zm8 5h61l-9 2h-40zm19 5h27l-7 2h-24zm0 5h19l-4 2h-18zm3 5h10v1h-10zm-1 6h5v1h-5z"/>
 <path stroke="#8ad1bb" opacity=".68" d="M104 106h21m95 1h51m-139 6h19m44 1h31m26 4h30M34 118h67m46 3h11m-44 8h37m35 1h44m-54 7h17m31 3h41"/>
 <path fill="#124644" d="m93 115 53-1-8 7h-32z"/><path stroke="#ffd59a" d="M96 115h49m-21 0V61"/>
 <path fill="#fff1d3" d="M122 68q-9 23-25 43l25-4z"/><path fill="#efa477" d="m127 83 15 27h-15z"/>
 <path stroke="#ffebc1" stroke-width="1.5" stroke-linecap="round" d="M91 46q4-1 7 3 2-5 7-6m-29-8q3 0 5 2 1-3 5-4m48 20q3 0 5 3 1-4 5-5"/>
 </svg>`;
 const css=`<style>
 #sheet.w104sheet{width:min(94vw,580px);background:#f8f6ed;scrollbar-width:thin;color:#183e3b}
 #sheet.w104sheet header{background:#f8f6ed;padding:18px 24px 10px}
 #sheet.w104sheet #content{padding:4px 24px 24px}
 #w104{--ink:#174944;--jade:#156659;--quiet:#536e6a;--line:#d8e2d9;font:14px/1.55 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
 #w104 *{min-width:0}
 #w104 .wi{display:inline-block;width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
 #w104 button{min-height:42px;padding:9px 14px;color:var(--ink);border-radius:12px;line-height:1.45;font-weight:600;font-size:14px;background:#e2ede4;transition:background .16s}
 #w104 button:hover{background:#c9e5da}
 #w104 :focus-visible{outline:3px solid #b87835;outline-offset:2px}
 #w104 button.main,#w104 button[aria-pressed=true]{background:var(--jade);color:#fffdf5}
 #w104 button.main:hover,#w104 button[aria-pressed=true]:hover{background:#104d48}
 #w104 button:disabled{cursor:default;color:#59706b;background:#dce3dc}
 #w104 button.link{padding:0 2px;background:none;min-height:38px;font-size:13px;color:#186758;gap:2px}
 #w104 button.link:hover{text-decoration:underline}
 #w104 h3{font-size:16px;font-weight:650;margin:0}
 #w104 small,#w104 .muted{color:var(--quiet);font-size:12px}
 #w104 .serial{font:500 .91em ui-monospace,monospace;opacity:.85}
 #w104 .line{display:flex;justify-content:space-between;align-items:center;gap:9px}
 #w104 .box{padding:16px;border:1px solid var(--line);border-radius:16px;background:#fffdf6}
 #w104 .gap{margin-top:14px}
 #w104 .top{margin:0 0 9px}
 #w104 .card{color:#fff9e7;overflow:hidden;border-radius:18px;background:#165650;position:relative;isolation:isolate;box-shadow:inset 0 0 0 1px #ffffff20}
 #w104 .vista{height:147px;width:auto;position:absolute;right:0;top:0;z-index:-2;mask-image:linear-gradient(90deg,transparent,#000 28%)}
 #w104 .sky{padding:18px 20px 14px;min-height:137px;background:linear-gradient(93deg,#165650 12%,#16565000 68%)}
 #w104 .sky small{color:#cdf0e1;display:block;letter-spacing:1px}
 #w104 .sky strong{display:block;color:#fff9df;font:600 clamp(27px,6vw,38px)/1.35 Georgia,serif;font-variant-numeric:lining-nums tabular-nums;letter-spacing:.015em;margin:3px 0 5px}
 #w104 .owner{font-size:12px;max-width:64%;color:#e8f5e9}
 #w104 .parts,#w104 .plans{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
 #w104 .parts{background:#124946;padding:12px 17px 14px;border-top:1px solid #ffeec433}
 #w104 .parts span{color:#cae8de;font-size:12px}
 #w104 .parts span:before{content:'';display:inline-block;vertical-align:2px;margin-right:6px;width:6px;height:6px;border-radius:50%;background:var(--t)}
 #w104 .parts span strong{display:block;font-size:clamp(13px,3.4vw,18px);font-weight:580;line-height:1.35;margin-top:3px;color:#fff8e5}
 #w104 .nav{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:14px 0}
 #w104 .nav button{gap:6px;background:#fffcf5;border:1px solid var(--line);border-radius:14px;flex-direction:column;padding:11px 1px 9px;font-size:13px}
 #w104 .nav button:hover{background:#dcece3}
 #w104 .nav button .wi{color:#216e64}
 #w104 .nav button:nth-child(3) .wi{color:#a7572a}
 #w104 .notice{padding:11px 14px;background:#e1efe3;color:#166053;border-radius:12px;margin-bottom:10px}
 #w104 .notice.warn{background:#ffead6;color:#8e4321}
 #w104 .panel{border-radius:15px;background:#fffdf6;border:1px solid var(--line);padding:0 14px}
 #w104 details+details{border-top:1px solid #e0e5dc}
 #w104 summary{display:flex;align-items:center;gap:11px;cursor:pointer;list-style:none;padding:12px 0}
 #w104 summary::-webkit-details-marker{display:none}
 #w104 summary>i{display:inline-flex;align-items:center;justify-content:center;flex:0 0 32px;height:32px;border-radius:50%;background:#f1e6cf;color:#8c6532}
 #w104 summary>i.in{background:#dcf1e6;color:#176553}
 #w104 summary>i.out{background:#fae6dc;color:#a74c30}
 #w104 summary .wi{width:17px;height:17px}
 #w104 summary>span{flex:1;line-height:1.5}
 #w104 summary>span small{display:block}
 #w104 summary>strong{font-size:15px;text-align:right;max-width:46%}
 #w104 summary:after{content:'';width:6px;height:6px;border-right:1.5px solid #608379;border-bottom:1.5px solid #608379;transform:rotate(45deg);margin:0 2px 3px;flex-shrink:0}
 #w104 details[open] summary:after{transform:rotate(225deg);margin-bottom:-2px}
 #w104 .entry{padding:2px 0 13px;color:var(--quiet);font-size:12px}
 #w104 .entry .line{line-height:1.85}
 #w104 .out{color:#a64327}
 #w104 .in{color:#126751}
 #w104 .move,#w104 .start{color:#86602e}
 #w104 .metric{font-size:19px;font-weight:600;display:block}
 #w104 .box.book{padding-block:11px}
 #w104 .lookup{margin-top:6px}
 #w104 .lookup small{flex-shrink:0;text-align:right;line-height:1.35}
 #w104 #w104search{font-size:16px;line-height:20px;font-weight:400;margin:0;padding:6px 9px}
 #w104 #w104search::placeholder{font-size:13px;color:var(--quiet)}
 #w104 .groups{display:flex;gap:7px}
 #w104 .groups>*{flex:1}
 #w104 .groups button{padding:8px 4px;min-height:38px;font-size:13px}
 #w104 .plans button{display:block;padding:10px 2px}
 #w104 .plans button span{display:block;font-size:12px;font-weight:400;margin-top:2px}
 #w104 .plans button span+span{font-weight:600}
 #w104 label{display:block;font-size:13px;font-weight:600}
 #w104 input{padding:9px 12px;color:#163c37;font-size:23px;font-weight:580;background:white;margin:6px 0 10px;border:1px solid #a9c3b8;border-radius:10px}
 #w104 .hint{padding:11px 0;font-size:13px;line-height:1.7}
 #w104 .wide{width:100%;min-height:46px}
 #w104 .pair{padding:10px 0;border-bottom:1px dashed #cedbcf}
 #w104 .pair>strong{text-align:right}
 #w104 .pair>span{flex-shrink:0;color:var(--quiet)}
 #w104 .ticket{border:1px solid #dccfae;background:#fffbef;border-radius:14px;margin-top:10px;padding:13px 15px}
 #w104 .ticket progress{height:6px;width:100%;accent-color:#197c69;display:block;margin:12px 0}
 #w104 .ticket button{padding:7px 11px;font-size:13px;flex-shrink:0}
 #w104 .band{background:#f4ead3;padding:8px 13px;border-radius:12px;color:#76552f}
 #w104 .band button.link{color:#755322;flex-shrink:0}
 @media(max-width:520px){
 #sheet.w104sheet header{padding:13px 15px 8px}
 #sheet.w104sheet #content{padding:4px 14px 15px}
 #sheet.w104sheet #heading{font-size:22px}
 #w104 .sky{padding:14px;min-height:125px;background:linear-gradient(95deg,#165650 21%,#16565000 78%)}
 #w104 .vista{height:128px;right:-1%}
 #w104 .parts{padding:10px 12px}
 #w104 .parts span.large strong{font-size:clamp(10px,2.95vw,15px)}
 #w104 .box{padding:12px}
 #w104 .panel{padding:0 10px}
 #w104 .nav{gap:4px}
 #w104 summary{gap:7px;font-size:13px}
 #w104 summary>strong{font-size:13px}
 #w104 .metric{font-size:16px}
 #w104 .line{gap:6px}
 #w104 .owner{font-size:11px}
 }
 @media(max-width:350px){
 #w104 .vista{right:-4%}
 #w104 .nav button,#w104 .groups button{font-size:12px}
 #w104 .ticket{padding:10px}
 #w104 .ticket .line{flex-wrap:wrap}
 #w104 summary>i{display:none}
 }
 </style>`;

 const control=(id,text,cl='',more='')=>`<button type="button" data-w104="${id}" class="${cl}" ${more}>${text}</button>`;
 const pair=(caption,value)=>`<div class="line pair"><span>${caption}</span><strong>${value}</strong></div>`;
 const notice=(msg,warn=false)=>`<div class="notice${warn?' warn':''}" role="status">${esc(msg)}</div>`;
 const remaining=t=>{
   const n=Math.max(0,Math.ceil(t-Citizen.now()));
   return n?(n>=60?Math.floor(n/60)+' 分 ':'')+n%60+' 秒':'已到期'
 };
 function entries(rows){
   if(!rows.length)return '<div class="box muted">这里暂时没有记录。</div>';
   return '<div class="panel">'+rows.map(r=>{
     const k=type(r),value=net(r),move=k==='move',n=Math.abs(r.delta||r.bankDelta||0);
     const label=category(r,k);
     const detail=[['钱包',r.delta,r.cash],['活期',r.bankDelta,r.bank],['定存',r.fixedDelta||0,r.fixed||0]]
       .map(([name,delta,end])=>`<div class="line"><span>${name}　${delta?signed(delta):'不变'}</span><span>余额 ${money(end)}</span></div>`).join('');
     return `<details><summary><i class="${k}">${icon(move?'transfer':k)}</i>
       <span>${esc(r.label)}<small>${time(r.at)} · ${label}</small></span>
       <strong class="${k}">${move?'⇄ '+money(n):signed(value)}</strong></summary>
       <div class="entry">${detail}</div></details>`
   }).join('')+'</div>'
 }
 function home(v,p,s){
   const pieces=[['钱包',s.cash,'#facb81'],['活期',s.bank,'#9ce2ca'],['定存',s.fixed,'#a8c6ef']];
   const parts=pieces.map(([key,value,hue])=>`<span class="${value>=10000000?'large':''}" style="--t:${hue}">${key}<strong>${money(value)}</strong></span>`).join('');
   return `<div class="card">${harbour}<div class="sky"><small>岛币总额</small><strong>${money(s.total)}</strong>
    <div class="owner">${identity(p)} · ${Citizen.online?'双人房':'单机'}</div></div>
    <div class="parts">${parts}</div></div>
    <nav class="nav" aria-label="银行服务">${Object.entries(short).map(([id,label])=>control(id,icon(id)+label)).join('')}</nav>
    ${s.fixed?`<div class="line band"><span>${s.matured?s.matured+' 笔已到期':'最近到期 '+time(Math.min(...p.terms.map(t=>t.until)))} · 已备利息 ${money(s.interest)}</span>${control('save','看存单 ›','link')}</div>`:''}
    ${typeof partial9!=='undefined'&&partial9.residence104?'<div class="line band"><span>'+partial9.residence104.summary()+'</span>'+control('homes','房产与看房 ›','link')+'</div>':''}
    <div class="line"><h3>最近动账</h3>${control('statement','全部账单 ›','link')}</div>
    ${entries(p.ledger.slice(0,3))}
    <div class="line gap muted"><span>${esc(v.name)} · 仅限游戏内使用</span>${v.back?control('back','返回','link'):control('work','赚取岛币 ›','link')}</div>`
 }
 const filters={all:'全部',in:'流入',out:'流出',move:'调拨'};
 // Exact category searches take precedence over identically named players.
 const searchKinds=new Set(('期初余额 房款退回 购房付款 委托报酬 定存利息 同伴转入 同伴转出 营业结算 出售物品 '+
   '地块退款 购买物品 酒店住宿 加工费用 玩家商店 地块建设 岛上服务 其他流入 其他流出').split(' '));
 function results(v,p){
   const query=v.query.trim().toLowerCase().replace(/[,，]/g,'');
   const rows=p.ledger.filter(r=>{
     const k=type(r);
     if(v.filter!=='all'&&k!==v.filter)return false;
     if(!query)return true;
     const name=category(r,k);
     if(searchKinds.has(query))return name===query;
     if(['流入','流出','调拨'].includes(query))return filters[k]===query;
     const n=k==='move'?Math.abs(r.delta||r.bankDelta||0):net(r);
     return [name,filters[k]||'',r.label,time(r.at),n].join(' ').toLowerCase().includes(query)
   });
   return query&&!rows.length?'<div class="box muted" role="status">当前分类中没有匹配的账目。</div>':entries(rows)
 }
 function statement(v,p,s){
   return `<div class="box book">
    <div class="line"><div><small>流入</small><strong class="in metric">${money(s.income)}</strong></div>
     <div><small>流出</small><strong class="out metric">${money(s.expense)}</strong></div>
     <div><small>净变化</small><strong class="metric">${signed(s.income-s.expense)}</strong></div></div>
    <div class="line lookup"><input type="search" id="w104search" value="${esc(v.query)}" autocomplete="off" maxlength="64" aria-label="搜索账目、类别或金额" placeholder="搜索账目或类别">
     <small title="最多保留 80 笔，搜索不改变统计。展开可核对每笔余额。">近 ${p.ledger.length} 笔合计<br>不含期初和调拨</small></div></div>
    <div class="groups gap" role="group" aria-label="账单分类">${Object.entries(filters).map(([id,name])=>control('filter-'+id,name,'','aria-pressed="'+(v.filter===id)+'"')).join('')}</div>
    <div id="w104rows" class="gap">${results(v,p)}</div>`
 }
 function tickets(p){
   if(!p.terms.length)return '';
   return `<div class="line gap"><h3>我的存单</h3><small>${p.terms.length} / ${policy.maxTerms}</small></div>`+
     [...p.terms].sort((a,b)=>a.until-b.until).map(t=>{
       const due=t.until<=Citizen.now(),id=t.id;
       return `<section class="ticket">
        <div class="line"><strong>${esc(plans[t.plan]?.name||'存单')} · ${money(t.amount)} 岛币</strong><span class="serial">#${id}</span></div>
        <small>${time(t.until)} 到期 · 本期利息 ${t.interest} / ${t.ceiling}</small>
        <progress aria-label="定存进度" data-start="${t.opened}" data-due="${t.until}" value="${Math.max(0,Citizen.now()-t.opened)}" max="${t.until-t.opened}"></progress>
        <div class="line"><span data-left="${t.until}">${remaining(t.until)}</span>${control('redeem-'+id,due?'取回本息':'提前支取',due?'main':'')}</div>
       </section>`
     }).join('')
 }
 function limit(v,s){
   if(v.page==='withdraw')return Math.min(s.bank,MAX-s.cash);
   if(v.page==='deposit')return Math.max(0,Math.min(s.cash,MAX-s.bank-s.fixed-s.interest));
   return v.page==='save'?s.bank:s.cash
 }
 function quote(v,p,s){
   const n=Number(v.amount),cap=limit(v,s),min=v.page==='save'?policy.minimum:1;
   const invalid=!/^[1-9][0-9]{0,9}$/.test(v.amount)||n<min||n>cap;
   const q={invalid,n,cap};
   if(invalid){
     q.note=cap<min?'当前可用额度不足。':v.amount?'请输入 '+money(min)+' 至 '+money(cap)+' 的整数。':'可用 '+money(cap)+' 岛币';
     return q
   }
   if(v.page==='save'){
     const plan=plans[v.plan];
     q.ceiling=Math.min(policy.maxBonus,Math.floor(n*plan.percent/100));
     const now=Citizen.now(),ahead=p.terms.reduce((n,t)=>n+(t.opened<=now&&now<t.until?t.ceiling-t.interest:0),0);
     q.funded=Math.max(0,Math.min(q.ceiling,Math.floor(p.interestCredit/policy.spendPerCoin)-ahead,MAX-s.bank-s.fixed-s.interest-ahead));
     q.note='活期余 '+money(s.bank-n)+' · 已备利息 '+q.funded+'，本期最多 '+q.ceiling
   }else if(v.page==='transfer')q.note='转出后钱包余 '+money(s.cash-n)+'，同伴收到 '+money(n);
   else{
     const d=v.page==='deposit'?n:-n;
     q.note='办理后　钱包 '+money(s.cash-d)+' · 活期 '+money(s.bank+d)
   }
   return q
 }
 function form(v,p,s){
   const save=v.page==='save',transfer=v.page==='transfer',peer=Citizen.companion;
   let head='',foot='',list='';
   if(transfer){
     if(!Citizen.online||p.guest||!peer){
       const solo=!Citizen.online;
       const words=solo?'单机存档单独保存。要互赠岛币，请在同一个双人房登录两个不同的岛民账户。'
         :p.guest?'请先登录岛民账户。双方都登录后，才能向在线同伴转账。':'等待同伴入岛并登录另一个账户。两人同时在线时，这里会显示收款人。';
       return `<div class="box"><h3>${solo?'单机旅程':p.guest?'以岛民身份转账':'还没有可收款的同伴'}</h3>
        <div class="hint">${words}</div><div class="groups">${control('save','去定存')}${control(!solo&&p.guest?'profile':'room',!solo&&p.guest?'登录账户':'邀请同伴','main')}</div></div>`
     }
     head=pair('从我的钱包',identity(p))+pair('到同伴钱包',identity(peer))+'<div class="hint">只转给当前同伴。下一步可再次核对双方和金额。</div>'
   }
   if(save){
     list=tickets(p);
     const full=p.terms.length>=policy.maxTerms;
     foot=`<div class="muted gap">岛上商店购物、收费服务和酒店住宿每花 ${policy.spendPerCoin} 岛币，可抵 1 岛币利息。还有 ${money(Math.floor(p.interestCredit/policy.spendPerCoin))} 可分配。存期内按开单先后补足，每笔最多 ${policy.maxBonus}，受存款额度限制。</div>`;
     if(full||s.bank<policy.minimum){
       return `${list}<div class="box line gap"><span>${full?'存单已满，取回后可再存。':'活期不足 '+policy.minimum+' 岛币。'}</span>${full?'':control('deposit','存入活期','main')}</div>${foot}`
     }
     head=`<div class="plans" role="group" aria-label="定存期限">${Object.entries(plans).map(([id,spec])=>
       control('plan-'+id,esc(spec.name)+'<span>'+spec.seconds/60+' 分钟</span><span>最高 '+spec.percent+'%</span>','','aria-pressed="'+(v.plan===id)+'"')).join('')}</div>
       <div class="hint">按实际时间计。到期可取回本息，提前只取本金。</div>`;
   }
   const q=quote(v,p,s),src=save||v.page==='withdraw'?'活期':'钱包';
   const quick=[['100','100'],['500','500'],['half','一半'],['all','全部']];
   const text=transfer?'核对转账':save?'核对存单':labels[v.page];
   return `${list}${list?'<h3 class="gap">新开存单</h3>':''}<div class="box${list?' gap':''}">${head}
     <div class="line"><label for="w104amount">金额 · 岛币</label><small>${src}余额 ${money(src==='活期'?s.bank:s.cash)}</small></div>
     <input inputmode="numeric" autocomplete="off" id="w104amount" maxlength="10" placeholder="${save?policy.minimum+' 起存':'输入正整数'}" value="${esc(v.amount)}" aria-describedby="w104quote">
     <div class="groups">${quick.map(([n,text])=>control('fill-'+n,text,'',(n==='half'?q.cap/2:n==='all'?q.cap:+n)<(save?policy.minimum:1)||+n>q.cap?'disabled':'')).join('')}</div>
     <div class="hint" id="w104quote" role="status">${q.note}</div>
     ${control('review',text,'main wide',q.invalid?'disabled':'')}
    </div>${foot}`
 }


 const requestId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 function review(v,id){
   const p=Citizen.profile,s=summary(),q=quote(v,p,s);
   let action=v.page,args={revision:p.revision},body='',button='',note='';
   if(id!==undefined){
     const t=p.terms.find(t=>t.id===id);
     if(!t)return;
     action='termRedeem';args={...args,id,early:Citizen.now()<t.until};
     const interest=args.early?0:t.interest;
     button=args.early?'确认提前支取':'确认取回本息';
     body=pair('存单',esc(plans[t.plan]?.name||'定存')+' #'+id)+pair('定存本金',money(t.amount))+pair('本次利息',money(interest))+
       pair('转入活期',money(t.amount+interest)+' 岛币');
     note=args.early?'这笔存单将在 '+time(t.until)+' 到期。现在支取只拿回本金。':'取回后，存单即结清。'
   }else{
     if(q.invalid)return;
     args.amount=q.n;
     if(v.page==='transfer'){
       const peer=Citizen.companion;
       if(!peer||p.guest||peer.id===p.id)return;
       args.to=peer.id;args.name=peer.name;
       body=pair('付款人',identity(p))+pair('收款人',identity(peer))+pair('转给同伴',money(q.n)+' 岛币')+
         pair('转出后钱包',money(s.cash-q.n));
       note='请核对收款人和岛民编号。确认后立即转入对方钱包，无法撤回。';button='确认转账'
     }else if(v.page==='save'){
       action='termOpen';args.plan=v.plan;
       const plan=plans[v.plan];
       body=pair('活期转定存',money(q.n)+' 岛币')+pair('存期',esc(plan.name)+' · '+plan.seconds/60+' 分钟')+
         pair('已备利息',q.funded+' / '+q.ceiling)+pair('存入后活期',money(s.bank-q.n));
       note='到期后可取回本金和已备利息。未备足的部分可在存期内消费补足。';button='确认定存'
     }else{
       const deposit=v.page==='deposit';
       body=pair('账户',identity(p))+pair(deposit?'钱包 → 活期':'活期 → 钱包',money(q.n)+' 岛币');
       note=q.note;button=deposit?'确认存入':'确认取出'
     }
   }
   v.message='';v.draft={actor:p.id,ticket:requestId(),action,args,body,button,note};
   render(v)
 }
 function confirmView(v){
   const d=v.draft;
   return `<div class="box"><h3>请核对这笔操作</h3>${d.body}<div class="hint">${esc(d.note)}</div>
    <div class="groups">${control(d.unknown?'statement':'edit',d.unknown?'去核对账单':'返回修改','',v.busy?'disabled':'')}
    ${control('commit',v.busy?'正在办理…':d.unknown?'按原编号重试':d.button,'main',v.busy?'disabled':'')}</div></div>`
 }
 let current=null,timer;
 const active=v=>v&&v===current&&v.root.isConnected&&state.modal==='wealth104';
 function key(v){
   const p=Citizen.profile,peer=Citizen.companion;
   return [p.id,p.revision,Citizen.ready,Citizen.expired,v.page==='transfer'?peer?.id:0,summary().matured].join('/')
 }
 function render(v,keep=false){
   if(!active(v))return;
   const p=Citizen.profile,s=summary(),root=v.root,scroll=$('sheet').scrollTop;
   const field=keep&&document.activeElement;
   const focus=field&&['w104amount','w104search'].includes(field.id)&&field.id;
   const pos=focus&&[field.selectionStart,field.selectionEnd];
   v.stamp=key(v);
   $('heading').textContent=labels[v.page];
   let html=v.message?notice(v.message,v.warn):'';
   if(!s.ready){
     if(Citizen.expired)html=notice('登录已过期，请重新登录后再查账。',true)+control('profile','重新登录','main wide');
     else html+=v.warn?control('refresh','重新读取','main wide'):notice('正在读取岛民存档…')
   }else if(!Array.isArray(p.terms)){
     html=notice('请用同一版本的房间服务和游戏页面重新开房。余额未更改。',true)
   }else{
     if(v.page!=='home')html=`<div class="line top">${control('home',icon('back')+'总览','link',v.busy?'disabled':'')}<small>${identity(p)} · ${Citizen.online?'双人房':'单机'}</small></div>`+html;
     if(!Citizen.persistent)html+=notice('浏览器未允许保存。离开页面后，这次进度会丢失。',true);
     html+=v.draft?confirmView(v):v.page==='home'?home(v,p,s):v.page==='statement'?statement(v,p,s):form(v,p,s)
   }
   root.innerHTML=html;
   $('sheet').scrollTop=keep?scroll:0;
   if(focus&&$(focus)){
     $(focus).focus({preventScroll:true});$(focus).setSelectionRange(...pos)
   }
   clearTimeout(timer);
   if(!v.busy&&(v.page==='transfer'&&Citizen.online&&!p.guest||s.fixed&&(v.page==='home'||v.page==='save')))
     timer=setTimeout(()=>tick(v),900)
 }
 function update(v){
   if(!active(v)||v.busy||key(v)===v.stamp)return;
   const p=Citizen.profile,d=v.draft;
   if(v.actor&&p.id!==v.actor){
     v.amount='';v.draft=null;v.message='账户已更改，请重新核对。';v.warn=true;v.page='home'
   }else if(d&&!d.unknown&&(p.revision!==d.args.revision||d.action==='transfer'&&d.args.to!==Citizen.companion?.id)){
     v.draft=null;v.warn=true;v.message='余额或同伴已更新，请重新核对。'
   }else if(d?.action==='termRedeem'&&d.args.early&&!d.unknown&&p.terms?.some(t=>t.id===d.args.id&&t.until<=Citizen.now())){
     v.draft=null;v.warn=false;v.message='这笔存单已到期，可以取回本息。'
   }
   v.actor=p.id;
   render(v,true)
 }
 function tick(v){
   if(!active(v)||v.busy)return;
   if(v.page==='transfer'&&Citizen.online&&!v.draft?.unknown&&performance.now()>v.nextPoll){
     refresh(v)
   }
   if(key(v)!==v.stamp){update(v);return}
   for(const el of v.root.querySelectorAll('[data-left]'))el.textContent=remaining(+el.dataset.left);
   for(const el of v.root.querySelectorAll('progress[data-start]'))el.value=Math.max(0,Citizen.now()-Number(el.dataset.start));
   timer=setTimeout(()=>tick(v),900)
 }
 function navigate(v,page){
   v.page=page;v.networkProblem=false;v.draft=null;v.amount='';v.filter='all';v.query='';v.warn=false;v.message='';render(v);
   if(Citizen.online&&(page==='transfer'||page==='statement'))refresh(v)
 }
 async function refresh(v){
   v.nextPoll=performance.now()+3400;
   const source=v.page,warning=v.message;
   const r=await Citizen.refresh();
   if(!active(v)||v.busy||source!==v.page||v.message!==warning)return;
   if(!r.ok){
     v.warn=true;v.networkProblem=true;v.message=r.message;render(v,true)
   }else if(!v.draft&&v.networkProblem&&v.stamp===key(v)){
     v.networkProblem=false;
     v.message='';v.warn=false;render(v,true)
   }
 }
 async function commit(v){
   const d=v.draft;
   if(!d||v.busy||d.actor!==Citizen.profile.id||!Citizen.ready)return;
   v.busy=true;v.networkProblem=false;render(v,true);
   const result=await Citizen.act(d.action,d.args,d.ticket);
   v.busy=false;
   if(!active(v))return;
   if(Citizen.profile.id!==d.actor){update(v);return}
   v.message=result.message;v.warn=!result.ok;
   if(result.ok){
     v.draft=null;v.amount='';
     v.message=(result.replayed?'已核对原回执 · ':'')+result.message+
       (d.action==='termOpen'?'　'+money(d.args.amount)+' 岛币':'');
     if(d.action!=='termOpen'&&d.action!=='termRedeem')v.page='home'
   }else if(result.code==='NETWORK'){
     d.unknown=true;v.message='房间未回执。请按原编号重试或核对账单，避免重复转出。'
   }else{
     v.draft=null;
     if(['STALE','PEER','TERM','EARLY'].includes(result.code))Citizen.refresh()
   }
   render(v)
 }
 function change(v){
   const q=quote(v,Citizen.profile,summary());
   v.root.querySelector('[data-w104="review"]').disabled=q.invalid;
   $('w104quote').textContent=q.note
 }
 function click(v,event){
   const el=event.target.closest('[data-w104]');
   if(!el||el.disabled||!active(v)||v.busy||!v.root.contains(el))return;
   const [id,arg]=el.dataset.w104.split('-');
   if(id==='profile')return Life9.open('profile');
   if(id==='refresh')return refresh(v);
   if(!Citizen.ready)return;
   if(Object.hasOwn(labels,id))return navigate(v,id);
   if(id==='homes')return partial9.residence104?.open();
   if(id==='work')return Life9.open('work');
   if(id==='room')return showRoom();
   if(id==='back')return v.back?.();
   if(id==='edit'){v.draft=null;v.message='';render(v);return}
   if(id==='review'||id==='redeem')return review(v,arg===undefined?undefined:Number(arg));
   if(id==='commit')return commit(v);
   if(id==='fill'){
     const cap=limit(v,summary());
     v.amount=String(arg==='half'?Math.floor(cap*.5):arg==='all'?cap:Number(arg));
     $('w104amount').value=v.amount;change(v);return
   }
   if(id==='plan')v.plan=arg;
   if(id==='filter')v.filter=arg;
   render(v,true);
   v.root.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 }
 function open({id='bank',service='home',name='',back=null}={}){
   if(state.full||state.modal==='build9')return false;
   if(!state.started&&typeof introDone==='function')introDone();
   const page=typeof service==='string'&&Object.hasOwn(labels,service)?service:'home';
   if(!back&&['player','profile'].includes(id)&&typeof Player104!=='undefined')back=()=>Player104.open();
   sheet('wealth104',labels[page],css+'<div id="w104"></div>');$('sheet').className='w104sheet';
   const v=current={root:$('w104'),actor:Citizen.profile.id,page,amount:'',filter:'all',query:'',plan:'tide',nextPoll:0,
     name:name||(typeof bySpot==='function'&&bySpot(id)?.name)||'双莓银行',back:typeof back==='function'?back:null};
   v.root.onclick=e=>click(v,e);
   v.root.oninput=e=>{
     if(e.target.id==='w104search'){
       v.query=e.target.value;$('w104rows').innerHTML=results(v,Citizen.profile);return
     }
     if(e.target.id!=='w104amount')return;
     v.amount=e.target.value;change(v)
   };
   v.root.onkeydown=e=>{
     if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&e.target.id==='w104amount'){
       e.preventDefault();review(v)
     }
   };
   render(v);
   if(!Citizen.expired&&(!Citizen.ready||Citizen.online))refresh(v);
   return true
 }
 Citizen.on(()=>{if(active(current))update(current);else current=null});
 return Object.freeze({open,summary})
})();
