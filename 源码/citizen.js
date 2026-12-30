// V9 accounts. The hosted room is authoritative. Only file play uses the
// local simulation, with its own saves and no HTTP requests.
const Citizen=(()=>{
 'use strict';
 const cfg=civicSpec, net=typeof NET!=='undefined'&&!!NET;
 const MAX=1000000000,KEY='twinberry.civic9',TAB='twinberry.tab9',rounds=600000;
 const drawingBytes=65536;
 const food=['jam','juice','cake','meal'];
 const fixtures=new Set(('bed sofa table chair kitchen fridge lamp plant books tub counter shelf '+
   'vat belt lathe crate tree farm pool bench media shade flowers stairs lift').split(' '));
 const listeners=new Set(),encoder=new TextEncoder(),decoder=new TextDecoder();
 const copy=o=>JSON.parse(JSON.stringify(o));
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const clientId=()=>{
   const bytes=new Uint8Array(16);
   globalThis.crypto.getRandomValues(bytes);
   return Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('')
 };
 const client=(()=>{
   let key=clientId();
   if(net)try{
    const prior=sessionStorage.getItem(TAB);
    if(prior&&/^[a-f0-9]{32}$/.test(prior))return prior;
    sessionStorage.setItem(TAB,key)
   }catch(_){}
   return key
 })();
 let offset=0,seatKey='',companion=null;
 const now=()=>Date.now()/1000+offset;
 const syncTime=seconds=>{
   if(Number.isFinite(seconds)&&seconds>1000000000)offset=seconds-Date.now()/1000
 };
 function freeze(o){
   if(o&&typeof o==='object'&&!Object.isFrozen(o)){
    Object.freeze(o);for(const v of Object.values(o))freeze(v)
   }
   return o
 }
 function fresh(id,at){
   return {id,name:'游客',guest:true,wear:'',appearance:{},...copy(cfg.start),luggage:{},postcards:[],hotel:null,home:'',quests:{},cooldowns:{},
     position:null,revision:1,terms:[],interestCredit:0,_rested:at,_fed:at,_receipts:[],
     ledger:[{at,label:'初到双莓岛',delta:cfg.start.cash,bankDelta:cfg.start.bank,cash:cfg.start.cash,bank:cfg.start.bank}]}
 }
 function expose(obj){
   return Object.fromEntries(Object.entries(obj).filter(([k])=>!k.startsWith('_')))
 }
 let profile=freeze(expose(fresh(0,0))),plots=freeze([]),rooms=freeze([]),deeds=freeze({});
 let revision=0,ready=false,expired=false,persistent=true,queue=Promise.resolve(),pull=null,refreshAt=Infinity;
 let failures=0,localKey=null,volatileStore=null;
 function changed(){
   for(const cb of listeners){
    try{cb(profile,plots,rooms)}catch(error){console.error('岛民面板刷新失败',error)}
   }
 }
 function reject(message,code='RULE'){
    throw Object.assign(new Error(message),{code,civic:true})
 }
 function need(ok,message,code){if(!ok)reject(message,code)}
 function qty(n,lo=1,hi=MAX){
   need(Number.isSafeInteger(n)&&n>=lo&&n<=hi,'请输入 '+lo+' 到 '+hi+' 的整数。','INPUT');return n
 }
 function text(s,size=64){need(typeof s==='string'&&s.length>=1&&s.length<=size,'请检查输入内容。','INPUT');return s}
 function lookup(table,key){
   text(key);need(own(table,key),'此项目暂不可用，请刷新后再试。','UNKNOWN');
   return table[key]
 }
 // Keep this schema in sync with civic.py and the Build9 v1 editor. No
 // arbitrary properties on drawing primitives cross into the public world.
 function validateBlueprint(bp){
   const check=(ok,why='蓝图格式不正确，请检查后重新保存。')=>need(ok,why,'BLUEPRINT');
   const fields=(o,keys)=>check(o&&typeof o==='object'&&!Array.isArray(o)
     &&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k)));
   const index=(n,hi)=>Number.isInteger(n)&&n>=0&&n<=hi;
   const grid=(n,hi,step)=>Number.isFinite(n)&&n>=-12&&n<=hi&&n%step===0;
   fields(bp,['v','name','roof','cells','edges','items']);
   check(bp.v===1,'暂不支持此蓝图版本。');
   check(typeof bp.name==='string'&&bp.name.trim()&&[...bp.name].length<=16&&
     !/[\x00-\x1f\x7f-\x9f\ud800-\udfff\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>"'&\x60]/u.test(bp.name),
     '招牌请用 1 至 16 个可见字符，避免特殊符号。');
   check(['flat','green','tile','none'].includes(bp.roof));
   for(const [k,n] of [['cells',240],['edges',360],['items',100]])
     check(Array.isArray(bp[k])&&bp[k].length<=n,'蓝图条目不正确或超出数量上限。');
   check(bp.cells.length||bp.edges.length||bp.items.length,'这是空白草稿，请先布置建筑或庭院。');
   const cells=new Set(),edges=new Set(),ids=new Set();
   for(const c of bp.cells){
     fields(c,['x','z','l','mat']);
     const {x,z,l,mat}=c;
     check(grid(x,10,2)&&grid(z,8,2)&&index(l,2)&&index(mat,4));
     const key=[x,z,l].join(',');
     check(!cells.has(key),'同一格不能重复铺地板。');cells.add(key)
   }
   check(bp.cells.every(({x,z,l})=>!l||cells.has([x,z,l-1].join(','))),'上层地板缺少下层支撑。');
   for(const e of bp.edges){
     fields(e,['x','z','l','axis','type','mat']);
     const {x,z,l,axis,type,mat}=e;
     check(['x','z'].includes(axis)&&['wall','door','glass','window','rail'].includes(type));
     check(grid(x,axis==='x'?10:12,2)&&grid(z,axis==='z'?8:10,2)&&index(l,2)&&index(mat,4));
     const key=[x,z,l,axis].join(',');
     check(!edges.has(key),'同一个位置不能重复放置墙段。');edges.add(key)
   }
   for(const o of bp.items){
     fields(o,['id','type','x','z','l','q','tint']);
     check(typeof o.id==='string'&&/^[A-Za-z0-9_-]{1,32}$/.test(o.id)&&!ids.has(o.id),'物件编号不正确或重复。');
     ids.add(o.id);
     check(fixtures.has(o.type)&&grid(o.x,12,.25)&&grid(o.z,10,.25)&&index(o.l,2)&&index(o.q,3)&&index(o.tint,0xffffff))
   }
   check(encoder.encode(JSON.stringify(bp)).length<=drawingBytes,'蓝图超过 64 KiB，请精简后重试。');
   return bp
 }
 const hasFixture=(v,type)=>v.blueprint?.items.some(obj=>obj.type===type);
 // Static 2m grid, including the open ground and one row outside the lot.
 // Walkable doors and adjacent-floor links use the same rule as civic.py.
 function shopAccess(bp){
   const cell=(x,z,l)=>[x,z,l].join(',');
   const privateFrom=Math.min(3,...bp.items.filter(o=>o.type==='bed'&&o.l).map(o=>o.l));
   const upper=new Set(bp.cells.filter(c=>c.l&&c.l<privateFrom).map(c=>cell(c.x,c.z,c.l)));
   const walls=new Set(bp.edges.filter(e=>e.type!=='door').map(e=>[e.x,e.z,e.l,e.axis].join(',')));
   const counters=[],shelves=[],links=new Map();
   function link(a,b){
     const k=cell(...a);
     if(!links.has(k))links.set(k,[]);
     links.get(k).push(b)
   }
   for(const o of bp.items){
     let x=Math.min(10,2*Math.floor(o.x/2)),z=Math.min(8,2*Math.floor(o.z/2));
     const k=cell(x,z,o.l);
     if(o.type==='counter')counters.push(k);
     if(o.type==='shelf')shelves.push(k);
     if(o.type==='lift'){
       for(const dest of bp.items)if(dest.type==='lift'&&dest.l!==o.l){
         link([x,z,o.l],[Math.min(10,2*Math.floor(dest.x/2)),Math.min(8,2*Math.floor(dest.z/2)),dest.l])
       }
     }
     if(o.type==='stairs'){
       let high=[x,z,o.l+1];
       if(!upper.has(cell(...high))){
         // The upper floor has a two-tile opening over the staircase.
         const [dx,dz]=[[0,-1],[-1,0],[0,1],[1,0]][o.q];
         x=2*Math.floor((o.x+dx)/2);z=2*Math.floor((o.z+dz)/2);
         high=[x+2*dx,z+2*dz,o.l+1];
         if(walls.has([Math.max(x,high[0]),Math.max(z,high[1]),o.l+1,dx?'z':'x'].join(',')))continue
       }
       if(upper.has(cell(...high))&&x>=-12&&x<=10&&z>=-12&&z<=8){
         const low=[x,z,o.l];link(low,high);link(high,low)
       }
     }
   }
   if(!counters.length||!shelves.length)return false;
   const queue=[],seen=new Set();
   function visit(x,z,l){
     if(x< -14||x>12||z< -14||z>10)return;
     const k=cell(x,z,l);
     if(seen.has(k)||(l&&!upper.has(k)))return;
     queue.push([x,z,l]);seen.add(k)
   }
   visit(-14,-14,0);
   for(const [x,z,l] of queue){
     for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){
       const edge=[x+Math.max(dx,0),z+Math.max(dz,0),l,dx?'z':'x'].join(',');
       if(!walls.has(edge))visit(x+dx,z+dz,l)
     }
     for(const dest of links.get(cell(x,z,l))||[])visit(...dest)
   }
   return counters.some(k=>seen.has(k))&&shelves.some(k=>seen.has(k))
 }
 function updateFacilities(v,at){
   const bp=v.blueprint;
   if(v.kind==='shop'){
     const open=!bp||shopAccess(bp);
     if(open&&v.shopOpen===false)v.opened=at;
     v.shopOpen=open;v.accessVersion=2
   }else if(v.kind==='factory'){
     const types=new Set(bp?.items.map(o=>o.type));
     v.canFood=!bp||types.has('vat')||types.has('belt');
     v.canGoods=!bp||types.has('lathe')||types.has('belt')
   }
 }
 // Sparse stable IDs allow old saves to inherit new slots. Only the
 // catalogue can name an option. A shop print still belongs to inventory.
 function appearance(raw,strict=false){
   const fields=cfg.appearance,result={};
   const valid=raw&&typeof raw==='object'&&!Array.isArray(raw);
   if(strict)need(valid,'请重新选择人物外观。','APPEARANCE');
   if(valid)for(const [slot,id] of Object.entries(raw)){
     if(own(fields,slot)&&typeof id==='string'&&own(fields[slot],id))result[slot]=id;
     else if(strict)reject('有一项外观已不可用，请重新选择。','APPEARANCE')
   }
   return result
 }
 function update(world,p,at){
   p.wear??='';
   p.appearance=appearance(p.appearance);
   if(!p.luggage)p.luggage={};
   if(!p.postcards)p.postcards=[];
   world.deeds??={};p.terms??=[];p.interestCredit??=0;
   if(!p.guest){
      for(const [key,d] of Object.entries(world.deeds)){
         if(d.owner!==p.id||!own(d,'_wallet')||!own(cfg.apartments||{},key))continue;
         if(Number.isSafeInteger(d._wallet)&&d._wallet>=0&&d._wallet<=d.price){
            p._residencePaid??={};
            if(!own(p._residencePaid,key))p._residencePaid[key]=d._wallet;
            delete d._wallet
         }
      }
   }
   for(const [k,last,step] of [['energy','_rested',75],['hunger','_fed',48]]){
    const elapsed=Math.max(0,at-p[last]);
    if(elapsed>=step){
      p[k]=Math.max(0,p[k]-Math.floor(Math.min(900,elapsed)/step));
      p[last]=at-elapsed%step
    }
   }
   world.rooms=world.rooms.filter(r=>r.until>at);
   if(p.hotel&&p.hotel.until<=at)p.hotel=null;
   for(let shop of world.plots){
    shop.blueprint??=null;shop.designRev??=0;shop.editor??=null;shop.editorName??='';
    if((shop.kind==='shop'&&(shop.accessVersion!==2||!own(shop,'shopOpen')))||
       (shop.kind==='factory'&&(!own(shop,'canFood')||!own(shop,'canGoods'))))updateFacilities(shop,at);
    if(shop.kind!=='shop'||!shop.shopOpen||!shop.stock||!own(cfg.items,shop.product)||shop.price>cfg.items[shop.product].price)continue;
    const secs=Math.max(20,Math.floor(60/shop.level));
    const count=Math.min(shop.stock,Math.floor(Math.max(0,at-shop.opened)/secs));
    if(count&&shop.earnings+count*shop.price<=MAX){
     shop.opened+=count*secs;shop.stock-=count;shop.earnings+=count*shop.price;shop.sold+=count
    }
   }
 }
 // As on the host, only actual NPC spending can fund interest.
 const held=p=>p.terms.reduce((n,t)=>n+t.amount,0);
 const bankRoom=p=>MAX-p.bank-p.terms.reduce((n,t)=>n+t.amount+t.interest,0);
 function fundTerms(p,at,spent=0){
   const unit=cfg.wealth.spendPerCoin;
   p.interestCredit=Math.min(MAX*unit,p.interestCredit+spent);
   for(const t of p.terms)if(t.opened<=at&&at<t.until){
     const n=Math.min(t.ceiling-t.interest,Math.floor(p.interestCredit/unit),Math.max(0,bankRoom(p)));
     t.interest+=n;p.interestCredit-=n*unit
   }
 }
 // Same rules and same catalogue as the Python room. Changes are made on
 // a detached working copy and committed in one storage write after validation.
 function transact(world,p,action,args,at,profiles){
   need(args&&typeof args==='object'&&!Array.isArray(args),'无效的参数。','INPUT');
   const {id,item}=args,items=cfg.items,limits=cfg.limits;
   let result='';
   const prior=p.cash,priorBank=p.bank,priorFixed=held(p),policy=cfg.wealth;
   if(['termOpen','termRedeem','transfer','buyResidence','returnResidence','lockResidence'].includes(action)||
       (['deposit','withdraw'].includes(action)&&own(args,'revision')))
     need(qty(args.revision,1,Number.MAX_SAFE_INTEGER)===p.revision,'账户已更新，请核对后再确认。','STALE');
   const number=()=>qty(args.qty===undefined?1:args.qty,1,limits.order);
   function money(cash,bank=0){
    need(p.cash+cash>=0,'钱包余额不足，可取款或先去完成委托。','CASH');
    need(p.bank+bank>=0,'存款不足。','BANK');
    need(p.cash+cash<=MAX&&bank<=bankRoom(p),'账户额度已满。','LIMIT');
    p.cash+=cash;p.bank+=bank
   }
   function bag(k,n){
    const spec=lookup(items,k),inv=p.inventory;
    need((inv[k]||0)+n>=0,'缺少'+spec.name+'。','MATERIAL');
    need(Object.values(inv).reduce((a,b)=>a+b,0)+n<=limits.inventory,'背包已满，请整理后再试。','CAPACITY');
    inv[k]=(inv[k]||0)+n;if(!inv[k]){delete inv[k];if(p.wear===k)p.wear=''}
   }
   function bundles(spec){
    for(const [k,n] of Object.entries(spec.need||{}))bag(k,-n);
    for(const [k,n] of Object.entries(spec.give||{}))bag(k,n)
   }
   function recover(e,h){
    need(p.energy+e>=0&&p.hunger+h>=0,'先休息或补充食物再出发。','NEEDS');
    p.energy=Math.min(100,p.energy+e);p.hunger=Math.min(100,p.hunger+h)
   }
   function mine(kind,publicVisit=false){
    text(id);
    let v=world.plots.find(v=>v.id===id);
    need(v&&(!kind||v.kind===kind),'这处建筑目前不可用。','PLOT');
    need(publicVisit||v.owner===p.id,'只有地块主人可以进行此操作。','OWNER');
    return v
   }
   function shared(){
    const v=mine(null,true);
    need(p.id===v.owner||p.id===v.editor,'需要地块主人授权才能使用。','OWNER');
    return v
   }
   switch(action==='service'&&id==='luggage'?'stash':action){
    case 'buyResidence':case 'returnResidence':case 'lockResidence':{
      need(!p.guest,'请先注册或登录岛民账户。','REGISTER');
      const [price,title]=lookup(cfg.apartments,id),record=world.deeds[id];
      if(action==='buyResidence'){
        need(Object.keys(args).length===2,'购房价格由房源目录确定。','INPUT');
        need(!record,'这套房已经售出，请重新选房。','OCCUPIED');
        const paid=Math.min(p.cash,price);money(-paid,paid-price);
        p._residencePaid??={};p._residencePaid[id]=paid;
        world.deeds[id]={owner:p.id,price,at,private:false};
        result='购房 · '+title
      }else{
        need(record&&record.owner===p.id,'只有住户可以操作这套房。','OWNER');
        if(action==='returnResidence'){
          need(Object.keys(args).length===2,'请先确认房源。','INPUT');
          const paid=p._residencePaid?.[id];
          need(Number.isSafeInteger(paid)&&paid>=0&&paid<=record.price,'付款记录不完整，房产已保留。','RECORD');
          money(paid,record.price-paid);delete p._residencePaid[id];delete world.deeds[id];result='退房 · '+title
        }else{
          need(typeof args.private==='boolean','请指定开放状态。','INPUT');
          record.private=args.private;result=(record.private?'暂不接待':'开放参观')+' · '+title
        }
      }
      break
    }
    case 'deposit':case 'withdraw':{
      const x=qty(args.amount)*(action==='deposit'?1:-1);
      money(-x,x);result=x>0?'存款':'取款';break
    }
    case 'termOpen':{
      const plan=lookup(policy.plans,args.plan),amount=qty(args.amount,policy.minimum);
      need(p.terms.length<policy.maxTerms,'请先取回一笔定存。','LIMIT');
      money(0,-amount);
      p.terms.push({id:p.revision,plan:args.plan,amount,opened:at,until:at+plan.seconds,interest:0,
        ceiling:Math.min(policy.maxBonus,Math.floor(amount*plan.percent/100))});
      fundTerms(p,at);result='转入定存 · '+plan.name;break
    }
    case 'termRedeem':{
      const key=qty(id,1,Number.MAX_SAFE_INTEGER),t=p.terms.find(v=>v.id===key);
      need(t,'这笔定存已取回或不存在。','TERM');
      const mature=at>=t.until;
      need(mature||args.early===true,'尚未到期，提前支取将放弃利息。','EARLY');
      p.terms.splice(p.terms.indexOf(t),1);
      const interest=mature?t.interest:0;
      money(0,t.amount+interest);
      if(!mature)fundTerms(p,at,t.interest*policy.spendPerCoin);
      result=mature?'到期支取 · 利息 +'+interest:'提前支取 · 仅本金';break
    }
    case 'transfer':
      need(!p.guest,'转账需要双方登录岛民账户。','REGISTER');
      reject('请在双人房内向在线同伴转账。','PEER');break;
    case 'dress':case 'wear':{
      result='换回原装';
      if(item!==''){
        const spec=lookup(items,item);
        need(spec.cloth&&p.inventory[item]>0,'请先把这件衣服放进背包。','OUTFIT');
        result='换上 · '+spec.name
      }
      if(action==='dress'){
        p.appearance=appearance(args.appearance,true);
        result='已保存人物与穿搭'
      }
      p.wear=item;break
    }
    case 'buy':case 'sell':case 'use':{
      const spec=lookup(items,item),n=number();
      if(action==='buy'){money(-n*spec.price);bag(item,n);result='购入'}
      if(action==='sell'){bag(item,-n);money(n*spec.sell);result='出售'}
      if(action==='use'){
       need(spec.energy||spec.hunger,'此物品适合收藏、加工或在商店出售。');
       bag(item,-n);recover(n*(spec.energy||0),n*(spec.hunger||0));result='使用'
      }
      result+=' · '+spec.name+' × '+n;break
    }
    case 'stash':case 'reclaim':{
      if(action==='service'&&item==null){result='请先选择需要寄存的物品。';break}
      const spec=lookup(items,item),n=number(),locker=p.luggage,stored=locker[item]||0;
      if(action!=='reclaim'){
        need(stored+n<=MAX,'此类行李已达到寄存上限。','CAPACITY');
        bag(item,-n);money(-cfg.services.luggage.price);locker[item]=stored+n;result='寄存行李'
      }else{
        need(stored>=n,'寄存的'+spec.name+'数量不足。','MATERIAL');
        bag(item,n);
        if(stored===n)delete locker[item];else locker[item]=stored-n;
        result='取回行李'
      }
      result+=' · '+spec.name+' × '+n;break
    }
    case 'service':{
      const spec=lookup(cfg.services,id);
      const note=args.text===undefined?'':args.text;
      if(id==='post')need(typeof note==='string'&&[...note].length<=60&&!/[\ud800-\udfff]/u.test(note),'明信片最多可写 60 个字。','INPUT');
      money(-spec.price);bundles(spec);
      if(id==='post'){
        p.postcards.unshift({at,text:note.trim()});
        if(p.postcards.length>12)p.postcards.length=12
      }
      recover(spec.energy||0,spec.hunger||0);result=spec.name;break
    }
    case 'job':{
      const j=lookup(cfg.jobs,id),left=(p.cooldowns[id]||0)-at;
      need(left<=0,'请在 '+left+' 秒后再接这项委托。','COOLDOWN');
      recover(-(j.energy??0),-(j.hunger??0));bundles(j);money(j.reward);
      p.cooldowns[id]=at+j.seconds;p.quests[id]=(p.quests[id]||0)+1;
      result='完成 · '+j.name;break
    }
    case 'checkin':{
      const hotel=lookup(cfg.hotels,id),room=text(args.room);
      need(hotel.rooms.includes(room),'这间客房不存在。','ROOM');
      need(!p.hotel,'请先退还现有房卡。','ROOM');
      need(!world.rooms.some(r=>r.id===id&&r.room===room),'这间客房已经有人入住，请换一间。','OCCUPIED');
      money(-hotel.price);p.hotel={id,room,until:at+hotel.seconds};
      world.rooms.push({...p.hotel,_owner:p.id});result='入住 · '+hotel.name+' '+(hotel.numbers||hotel.rooms)[+room-1]+' 室';break
    }
    case 'checkout':{
      need(p.hotel,'当前没有房卡。','ROOM');
      result='退房 · '+cfg.hotels[p.hotel.id].name;
      world.rooms=world.rooms.filter(r=>r._owner!==p.id);p.hotel=null;break
    }
    case 'rest':{
      text(id);
      if(p.hotel&&p.hotel.id===id){recover(100,22);result='客房休息'}
      else if(own(cfg.apartments||{},id)){
        need(world.deeds?.[id]?.owner===p.id,'需要自己的家门钥匙。','OWNER');
        recover(80,8);result='回家休息'
      }else{
        const v=shared();
        need(['house','shop'].includes(v.kind),'这里没有可休息的住所。','PLOT');
        need(v.kind==='house'||hasFixture(v,'bed'),'商铺需要先放置床位。','FACILITY');
        recover(70+10*v.level,v.level*8);result='回家休息'
      }
      break
    }
    case 'cook':{
      const v=shared();
      need(['house','shop'].includes(v.kind)&&(v.kind==='house'&&!v.blueprint||hasFixture(v,'kitchen')),'请先在住宅或商铺里放置厨房。','FACILITY');
      need(food.includes(item),'请选择可在厨房制作的餐饮。','RECIPE');
      const rec=lookup(cfg.recipes,item);
      money(-rec.fee);bundles(rec);bag(item,rec.qty);
      result='烹饪 · '+items[item].name+' × '+rec.qty;break
    }
    case 'build':{
      const {kind}=args,spec=lookup(cfg.build,kind),zone=text(id).match(/^([ABC])0[1-8]$/),style=qty(args.style===undefined?0:args.style,0,2);
      need(zone&&zone[1]===spec.prefix,'请在对应规划区选择地块。','PLOT');
      need(!world.plots.some(v=>v.id===id),'这块地已经有人建设。','OCCUPIED');
      need(world.plots.filter(v=>v.owner===p.id&&v.kind===kind).length<limits[kind+'Plots'],'已达到此类地块的持有上限。','LIMIT');
      const blueprint=args.blueprint==null?null:validateBlueprint(args.blueprint);
      const designRev=(world._nextDesign?.[id]||0)+(blueprint?1:0);
      money(-spec.price);
      world.plots.push({id,kind,owner:p.id,name:p.name,level:1,style,stock:0,product:'',price:0,
                       blueprint,designRev,editor:null,editorName:'',
                       earnings:0,batch:null,sold:0,opened:at});
      updateFacilities(world.plots[world.plots.length-1],at);
      if(kind==='house')p.home=id;result='新建'+spec.name+' · '+id;break
    }
    case 'editor':{
      need(!p.guest,'请先注册或登录，才能授权其他岛民。','REGISTER');
      const v=mine(),target=args.editor;
      if(target===null){
        v.editor=null;v.editorName='';result='已收回协作权限';break
      }
      let resident;
      if(Number.isSafeInteger(target)&&target>0)resident=profiles.find(r=>r.id===target);
      else if(typeof target==='string'&&target.length<=64){
        const name=target.normalize('NFKC').trim();
        if(/^[A-Za-z0-9_\-\u3400-\u9fff]{2,16}$/.test(name))
          resident=profiles.find(r=>r.login===name.toLowerCase())
      }
      need(resident&&resident.id!==p.id,'请指定另一名已注册的岛民。','EDITOR');
      v.editor=resident.id;v.editorName=resident.name||resident.login;
      result='已授权协作 · '+v.editorName;break
    }
    case 'design':{
      const v=shared();
      const expected=qty(args.designRev,0,Number.MAX_SAFE_INTEGER-1);
      need(expected===v.designRev,'设计已更新，请保留草稿并重新读取地块。','CONFLICT');
      v.blueprint=validateBlueprint(args.blueprint);v.designRev++;
      updateFacilities(v,at);
      result='设计已保存 · '+id;break
    }
    case 'redecorate':case 'upgrade':case 'demolish':{
      const v=mine(),spec=cfg.build[v.kind];
      if(own(args,'quote')){
        const q=args.quote;
        need(q&&typeof q==='object'&&['owner','level','style','designRev'].every(k=>q[k]===v[k]),
          '地块有变化，请返回核对当前设计和费用。','CONFLICT')
      }
      if(action==='upgrade'){
       need(v.level<spec.maxLevel,'已升到最高等级。');
       money(-spec.upgrade*v.level);v.level++;v.designRev++;v.opened=at;result='升级'
      }else if(action==='redecorate'){
       need(!v.blueprint,'自定义建筑请在设计器中直接换材质。','CONFLICT');
       const style=qty(args.style,0,2);need(v.style!==style,'已在使用这个外观。');
       money(-spec.redecorate);v.style=style;v.designRev++;result='换装'
      }else{
       need(!v.batch&&!v.earnings&&!v.stock,'请先收取成品、取回货物并结清营业款。','BUSY');
       money(Math.floor(spec.price/2));
       (world._nextDesign??={})[id]=v.designRev+1;
       world.plots=world.plots.filter(a=>a.id!==id);
       if(p.home===id)p.home='';result='退还地块'
      }
      result+=' · '+id;break
    }
    case 'produce':{
      const v=mine('factory'),rec=lookup(cfg.recipes,item);
      need(!v.batch,'上一批商品尚未收取。','BUSY');
      need(food.includes(item)?v.canFood:v.canGoods,
        food.includes(item)?'食品加工需要加工缸或传送带。':'工艺品需要车床或传送带。','FACILITY');
      money(-rec.fee);bundles(rec);
      v.batch={item,qty:rec.qty,until:at+Math.ceil(rec.seconds/(1+.5*(v.level-1)))};
      result='开工 · '+items[item].name;break
    }
    case 'collect':{
      const v=mine('factory'),b=v.batch;
      need(b,'没有正在生产的商品。','EMPTY');
      need(b.until<=at,'本批商品还没完工。','WAIT');
      bag(b.item,b.qty);result='收取 · '+items[b.item].name+' × '+b.qty;v.batch=null;break
    }
    case 'stock':case 'unstock':{
      const v=mine('shop'),n=number();
      if(action==='stock'){
       const spec=lookup(items,item),price=qty(args.price,1,limits.price);
       need(!v.stock||v.product===item,'请先下架原有商品。','STOCK');
       need(v.stock+n<=v.level*limits.order,'货架容量不足。','CAPACITY');
       bag(item,-n);if(!v.stock||price!==v.price)v.opened=at;
       v.stock+=n;v.price=price;v.product=item;result='上架 · '+spec.name
      }else{
       need(v.stock>=n,'库存不足。','STOCK');
       bag(v.product,n);v.stock-=n;result='下架 · '+items[v.product].name
      }
      result+=' × '+n;break
    }
    case 'trade':{
      const v=mine('shop',true);
      need(v.owner!==p.id,'自己的商品可直接下架。','OWNER');
      need(v.shopOpen,'商铺暂停营业，请检查收银台、货架和通道。','CLOSED');
      const n=number(),price=qty(args.price,1,limits.price);
      need(v.stock>=n,'商品已经售罄或库存不足。','STOCK');
      need(price===v.price&&(item==null||item===v.product),'商品或价格已更改，请刷新。','CHANGED');
      need(v.earnings+n*price<=MAX,'店主需要先结算。','LIMIT');
      money(-n*price);bag(v.product,n);v.stock-=n;v.earnings+=n*price;v.sold+=n;
      result=id+' · '+items[v.product].name+' × '+n;break
    }
    case 'settle':{
      const v=mine('shop');need(v.earnings>0,'暂时没有待结算的营业款。','EMPTY');
      money(v.earnings);v.earnings=0;result='收取营业款 · '+id;break
    }
    default:reject('未知操作。','UNKNOWN')
   }
   const delta=p.cash-prior,bankDelta=p.bank-priorBank,fixedDelta=held(p)-priorFixed;
   if(['buy','service','checkin','stash'].includes(action)&&delta<0)fundTerms(p,at,-delta);
   if(delta||bankDelta||fixedDelta){
     p.ledger.unshift({at,label:result,delta,bankDelta,fixedDelta,cash:p.cash,bank:p.bank,fixed:held(p)});
     if(p.ledger.length>80)p.ledger.length=80
   }
   p.revision++;
   const total=['buyResidence','returnResidence'].includes(action)?delta+bankDelta:delta;
   return {message:result+(total?'　'+(total>0?'+':'')+total:''),delta,bankDelta,fixedDelta}
 }
 function positionOf(pos){
   const q={};
   need(pos&&typeof pos==='object','请在岛内地面记录位置。','POSITION');
   for(const [k,min,max] of [['x',-9700,9700],['y',-100,1220],['z',-9700,3550],['yaw',-100000,100000],['pitch',-1.58,1.58]]){
    const v=pos[k]===undefined?0:pos[k];
    need(Number.isFinite(v)&&v>=min&&v<=max,'请在岛内地面记录位置。','POSITION');
    q[k]=Number(v.toFixed(4))
   }
   return q
 }


 // Local browser accounts encrypt the individual save, using a fresh IV per
 // write. The public world and unsigned guest slot are separate from this save.
 const base64=v=>{
    let s='';
    for(let i=0;i<v.length;i+=8192)s+=String.fromCharCode.apply(null,v.subarray(i,i+8192));
    return btoa(s)
 };
 const bytes=s=>{
   const raw=atob(s),v=new Uint8Array(raw.length);
   for(let i=0;i<v.length;i++)v[i]=raw.charCodeAt(i);
   return v
 };
 const randomBytes=n=>globalThis.crypto.getRandomValues(new Uint8Array(n));
 function storageRead(){
   if(persistent)try{return localStorage.getItem(KEY)}catch(_){persistent=false}
   return volatileStore
 }
 // Another renderer can briefly retain a stale localStorage snapshot even
 // after a Web Lock changes hands. Compare write numbers in one serialized
 // IndexedDB transaction. The only record here is a slot ID and a counter.
 let writeGuard;
 function openGuard(){
   return writeGuard??=new Promise(resolve=>{
     try{
       const req=indexedDB.open(KEY+'.writes',1);
       req.onupgradeneeded=()=>req.result.createObjectStore('head');
       req.onerror=req.onblocked=()=>resolve(null);
       req.onsuccess=()=>resolve(req.result)
     }catch(_){resolve(null)}
   })
 }
 // Keep the exact committed string, not a guessed storage revision. Other
 // windows may replace the slot, including while a profile is being decrypted.
 let repeated=null;
 async function storageWrite(expected,data,knownChanged=false){
   if(!knownChanged&&JSON.stringify(data)===expected)return {raw:expected,data};
   if(!persistent){volatileStore=JSON.stringify(data);return {raw:volatileStore,data}}
   const db=await openGuard(),slot=data._slot||clientId(),serial=(data._serial||0)+1;
   const committed={...data,_slot:slot,_serial:serial};
   const next=JSON.stringify(committed);
   function put(head){
     need(!(head?.slot===slot&&head.serial>=serial)&&storageRead()===expected,
          '其他窗口已经修改存档，请刷新后重试。','STALE');
     try{localStorage.setItem(KEY,next)}catch(error){
       if(expected===null&&error.name==='SecurityError'){persistent=false;volatileStore=next;return}
       reject('本机存储空间不足或不可写，操作未保存。','DISK')
     }
   }
   if(!db)put();
   else await new Promise((resolve,fail)=>{
     const tx=db.transaction('head','readwrite'),table=tx.objectStore('head'),read=table.get(KEY);
     let written=false;
     read.onsuccess=()=>{
       try{
         put(read.result);written=true;
         table.put({slot,serial},KEY)
       }catch(e){if(!written)fail(e);tx.abort()}
     };
     tx.oncomplete=()=>resolve();
     // localStorage is authoritative if a browser drops the optional guard.
     tx.onabort=()=>written?resolve():fail(tx.error)
   });
   return {raw:next,data:committed}
 }
 async function makeKey(password,record){
   const api=globalThis.crypto?.subtle;
   need(api,'此浏览器没有可用的离线账户功能，请启动本机房间或继续以游客模式游玩。','LOCAL');
   const secret=await api.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
   return api.deriveKey({name:'PBKDF2',salt:bytes(record.salt),iterations:rounds,hash:'SHA-256'},
       secret,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 function cipher(record){
   return {name:'AES-GCM',iv:bytes(record.iv),additionalData:encoder.encode('twinberry.v9:'+record.id+':'+record.login)}
 }
 async function protect(record,key,p){
   record.iv=base64(randomBytes(12));
   const payload=encoder.encode(JSON.stringify(p));
   record.data=base64(new Uint8Array(await globalThis.crypto.subtle.encrypt(cipher(record),key,payload)))
 }
 async function unlockProfile(record,key){
   try{
    const raw=await globalThis.crypto.subtle.decrypt(cipher(record),key,bytes(record.data));
    const p=JSON.parse(decoder.decode(raw));
    if(p.id!==record.id||p.guest)throw Error();
    return p
   }catch(_){reject('用户名或密码不正确。','LOGIN')}
 }
 async function localOperation(payload){
   const at=Math.floor(now()),before=storageRead();
   // Only the periodic state poll may reuse frozen design objects. update()
   // can advance needs, room expiry and shop sales, never rewrite a drawing.
   // All account changes, saves and trades re-parse the authoritative string.
   const poll=payload.op==='state'&&repeated&&repeated.raw===before;
   let store;
   try{
     if(poll){
       const v=repeated.data;
       store={...v,guest:{...v.guest},profiles:v.profiles.map(a=>({...a})),
         world:{...v.world,plots:v.world.plots.map(a=>({...a})),rooms:v.world.rooms.slice()}}
     }else{
       store=before===null?{v:1,next:2,guest:fresh(1,at),profiles:[],world:{plots:[],rooms:[],revision:1}}:JSON.parse(before)
     }
   }catch(_){reject('存档无法读取，请检查浏览器储存设置。','DISK')}
   need(store?.v===1&&store.guest&&Array.isArray(store.profiles)&&store.world,'存档格式有误。','DISK');
   const {op}=payload,world=store.world;
   const stamp=()=>JSON.stringify(world,poll?(k,v)=>k==='blueprint'?undefined:v:null);
   const prior=stamp();
   let key=op==='logout'?null:localKey,result={},record=null,p;
   if(op==='register'||op==='login'){
     need(persistent,'浏览器没有允许保存账户，请启动本机房间。','DISK');
     const name=text(payload.name).normalize('NFKC').trim(),login=name.toLowerCase();
     need(/^[A-Za-z0-9_\-\u3400-\u9fff]{2,16}$/.test(name)&&name!=='游客','用户名需用 2 至 16 个汉字、字母、数字、连字符或下划线。','NAME');
     const pwd=payload.password;
     need(typeof pwd==='string'&&[...pwd].length>=8&&[...pwd].length<=128&&pwd.trim(),'请设置 8 至 128 位游戏专用密码。','PASSWORD');
     record=store.profiles.find(r=>r.login===login);
     if(op==='register'){
       need(!key,'请先退出当前账户，再注册新账户。','SIGNED_IN');
       need(!record,'用户名已存在，请换一个。','TAKEN');
       p=store.guest;
       need(!payload.actor||p.id===payload.actor,'游客已变更，请重新核对进度再注册。','ACTOR');
       record={login,name,id:p.id,salt:base64(randomBytes(16))};
       key={id:p.id,secret:await makeKey(pwd,record)};
       p.name=name;p.guest=false;p.revision++;
       for(let v of world.plots)if(v.owner===p.id)v.name=name;
       store.profiles.push(record);store.guest=fresh(store.next++,at);
       result.message='已创建本机账户，游客进度已保留。'
     }else{
       need(record,'用户名或密码不正确。','LOGIN');
       key={id:record.id,secret:await makeKey(pwd,record)};
       p=await unlockProfile(record,key.secret);
       record.name=p.name;
       result.message='欢迎回来，'+p.name+'。'
     }
   }else if(key){
     record=store.profiles.find(r=>r.id===key.id);
     need(record,'本机账户不存在，请重新登录。','SESSION');
     p=await unlockProfile(record,key.secret)
   }else p=store.guest;
   const previous=JSON.stringify(p);
   update(world,p,at);
   if(op==='act'||op==='save'){
    need(p.id===payload.actor,'当前账户已更改，请刷新。','ACTOR');
    if(op==='act'){
     const ticket=text(payload.requestId,72);
     need(/^[A-Za-z0-9_-]{12,72}$/.test(ticket),'无效的请求编号。','INPUT');
     const args=payload.args;
     const drawing=['build','design'].includes(payload.action)&&own(args,'blueprint');
     const letter=payload.action==='service'&&args.id==='post';
     const sorted=(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
        ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v;
     let canonical=drawing?JSON.stringify([payload.action,args],sorted)
        :JSON.stringify([payload.action,Object.keys(args).sort().map(k=>[k,args[k]])]);
     // Receipts must not keep a full copy of each design iteration or letter.
     if((letter||drawing)&&globalThis.crypto?.subtle){
       canonical=(letter?'post:':'drawing:')+base64(new Uint8Array(
         await globalThis.crypto.subtle.digest('SHA-256',encoder.encode(canonical))))
     }
     const old=p._receipts.find(t=>t.id===ticket);
     if(old){
       need(old.action===canonical,'请求编号已被使用。','REPLAY');result={...old.result,replayed:true}
     }else{
       result=transact(world,p,payload.action,args,at,store.profiles);
       p._receipts.unshift({id:ticket,action:canonical,result});
       if(p._receipts.length>120)p._receipts.length=120;
       // Guest mode still works without SubtleCrypto. Cap its raw retry log.
       if(!globalThis.crypto?.subtle){
         let left=2*drawingBytes+4096;
         const cut=p._receipts.findIndex(r=>(left-=r.action.length)<0);
         if(cut>=0)p._receipts.length=cut
       }
     }
    }else{
      p.position=positionOf(payload.position);p.revision++;result.message='已经记下你的位置。'
    }
   }else if(op==='logout')result.message='已退出，现在以游客身份参观。';
   const changedProfile=op==='register'||JSON.stringify(p)!==previous;
   if(record&&changedProfile)await protect(record,key.secret,p);
   const changedWorld=stamp()!==prior;
   if(changedWorld)world.revision++;
   if(!poll||changedProfile||changedWorld)repeated=await storageWrite(before,store,!!poll);
   localKey=key;
   return {ok:true,message:'',...result,revision:world.revision,profile:expose(p),plots:world.plots,rooms:world.rooms.map(expose),deeds:Object.fromEntries(Object.entries(world.deeds||{}).map(([k,r])=>[k,expose(r)]))}
 }
 async function local(payload){
    const lock=globalThis.navigator?.locks;
    const run=async()=>{
      try{return await localOperation(payload)}
      catch(e){
        if(e?.code!=='STALE'||payload.action!=='design')throw e;
        // Re-read the winning commit and recheck both ACL and designRev.
        // The submitted version and request ID never change on this retry.
        return localOperation(payload)
      }
    };
    if(!lock)return run();
    let entered=false;
    try{return await lock.request(KEY,()=>{entered=true;return run()})}
    catch(e){
      if(!entered&&e.name==='SecurityError')return run();
      throw e
    }
 }
 async function hosted(payload){
   const ac=new AbortController(),timeout=setTimeout(()=>ac.abort(),11500);
   try{
     // Only acknowledge frozen drawings actually held by this tab. The
     // movement feed remains tiny and all Citizen callers see full plots.
     const known=plots.filter(v=>v.blueprint);
     if(known.length&&['act','save','state'].includes(payload.op))
       payload={...payload,knownDesigns:Object.fromEntries(known.map(v=>[v.id,v.designRev]))};
     const res=await fetch('./citizen',{method:'POST',headers:{'Content-Type':'application/json'},
       credentials:'same-origin',body:JSON.stringify(payload),signal:ac.signal,cache:'no-store'});
     if(!res.ok)throw Error('room unavailable');
     const answer=await res.json();
     if(typeof answer?.ok!=='boolean')throw Error('invalid response');
     if(answer.ok&&payload.knownDesigns){
       for(const v of answer.plots){
         if(!own(v,'blueprint')){
           const saved=known.find(k=>k.id===v.id&&k.designRev===v.designRev);
           if(!saved)throw Error('missing drawing');
           v.blueprint=saved.blueprint
         }
       }
     }
     return answer
   }finally{clearTimeout(timeout)}
 }
 function reloadWindow(){
   refreshAt=now()+16;
   for(let r of rooms)if(r.until>now())refreshAt=Math.min(refreshAt,r.until+.1);
   for(let v of plots){
     if(v.batch?.until>now())refreshAt=Math.min(refreshAt,v.batch.until+.1);
     if(v.kind==='shop'&&v.shopOpen&&v.stock>0&&v.price<=cfg.items[v.product]?.price){
       const next=v.opened+Math.max(20,Math.floor(60/v.level));
       refreshAt=Math.min(refreshAt,Math.max(now()+.73,next+.19))
     }
   }
 }
 function receive(response){
   if(!response.ok){
     if(ready&&['STOCK','CHANGED','OCCUPIED','ACTOR','CONFLICT','OWNER','STALE','CLOSED','FACILITY'].includes(response.code))refreshAt=Math.min(refreshAt,now()+.25);
     return response
   }
   syncTime(response.serverTime);
   revision=response.revision;
   seatKey=response.seatKey||'';
   companion=freeze(response.companion||null);
   profile=freeze(response.profile);
   plots=freeze(response.plots);
   rooms=freeze(response.rooms);deeds=freeze(response.deeds||{});
   expired=false;ready=true;failures=0;reloadWindow();changed();
   return response
 }
 async function execute(payload){
   payload.client=client;
   if(!net)return receive(await local(payload));
   let response;
   try{response=await hosted(payload)}
   catch(e){
    // The first POST may have committed before the response was interrupted.
    // Retry an action only with the same one-use request ID.
    if(payload.op!=='act')throw e;
    response=await hosted(payload)
   }
   if(response.code==='SESSION'){
     // Do not spend on a fresh guest, or bind a stale form to that guest,
     // after a laptop sleeps longer than the room session.
     expired=true;ready=false;refreshAt=Infinity;seatKey='';companion=null;
     profile=freeze({...expose(fresh(0,0)),name:'请重新登录',inventory:{},bank:0,cash:0,ledger:[]});
     changed()
   }
   return receive(response)
 }
 function schedule(payload){
   const task=async()=>{
    try{
     if(expired&&!['login','logout'].includes(payload.op))
       return {ok:false,code:'SESSION',message:'房间登录已过期。请按 L 重新登录或开始新的游客旅程。'};
     if(!ready&&!['init','login','register','logout'].includes(payload.op)){
       const ok=await execute({op:'init'});
       if(!ok.ok)return ok;
       if(payload.op==='state')return ok
     }
     if(payload.op==='init'&&ready)return {ok:true,message:'',profile,plots,rooms,revision};
     if(['act','save'].includes(payload.op)&&!payload.actor)payload.actor=profile.id;
     return await execute(payload)
    }catch(e){
      if(net)refreshAt=Math.min(refreshAt,now()+4);
      if(e.civic)return receive({ok:false,message:e.message,code:e.code});
      return {ok:false,code:net?'NETWORK':'DISK',message:net?'无法确认房间响应，请重新连接后核对账本。':'无法写入本机存档，请检查浏览器储存权限。'}
    }
   };
   const out=queue.then(task,task);
   queue=out.then(()=>{});
   return out
 }
 function refresh(){
   if(pull)return pull;
   pull=schedule({op:'state'}).then(r=>{
    if(!r.ok){failures++;refreshAt=now()+Math.min(60,failures*4)}
    return r
   }).finally(()=>{pull=null});
   return pull
 }
 function tick(){
   if(!expired&&(ready||net)&&!pull&&now()>=refreshAt)refresh()
 }
 function sync(s){
   syncTime(s?.clock?.at);
   if(net&&ready&&!pull&&Number.isSafeInteger(s?.civicRevision)&&s.civicRevision>revision)refresh()
 }
 function act(action,args={},requestId=clientId()){
   try{
     if(action==='editor'&&typeof args?.editor==='number')
       need(Number.isSafeInteger(args.editor),'请指定另一名已注册的岛民。','EDITOR');
     const payload={op:'act',actor:profile.id,action,args:copy(args),requestId};
     need(payload.args&&typeof payload.args==='object'&&!Array.isArray(payload.args),'请检查输入内容。','INPUT');
     if(['build','design'].includes(action)&&args.blueprint!=null){
       need(payload.args.blueprint!=null&&encoder.encode(JSON.stringify(payload.args.blueprint)).length<=drawingBytes
           &&encoder.encode(JSON.stringify(payload)).length<=drawingBytes+1024,'蓝图格式不正确或超过 64 KiB。','BLUEPRINT')
     }else need(JSON.stringify(payload).length<=3500,'请检查输入内容。','INPUT');
     return schedule(payload)
   }catch(e){return Promise.resolve({ok:false,message:e.civic?e.message:'请检查输入内容。',code:e.civic?e.code:'INPUT'})}
 }
 function save(pos){
   try{return schedule({op:'save',actor:profile.id,position:positionOf(pos)})}
   catch(_){return Promise.resolve({ok:false,message:'请在岛内地面记录位置。',code:'POSITION'})}
 }
 if(!net&&typeof addEventListener!=='undefined')addEventListener('storage',e=>{
    if(e.key===KEY&&ready)refresh()
 });
 return {
  get profile(){return profile},get plots(){return plots},get rooms(){return rooms},get deeds(){return deeds},
  get ready(){return ready},get expired(){return expired},get persistent(){return persistent},online:net,
  catalog:freeze(cfg),now,
  on(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
  init:()=>schedule({op:'init'}),refresh,tick,sync,
  get companion(){return companion},
  packet:()=>seatKey?{civicRevision:revision,seatKey}:{civicRevision:revision},
  register:(name,password,actor=profile.id)=>schedule({op:'register',name,password,actor}),
  login:(name,password)=>schedule({op:'login',name,password}),
  logout:()=>schedule({op:'logout'}),
  save,act
 }
})();
