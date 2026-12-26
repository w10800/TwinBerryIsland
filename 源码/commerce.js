// Cash, stock and land are separate records. Editing a blueprint never
// reissues a land grant. Keep the revision from the moment the editor opened.
const Commerce9=(()=>{
 const {page,open,button:btn,line,go,row,block,grid,note,badge,arrive,runTo,coins,encode:esc,tx,me,all,
        recipe,inventory,counter,num,countdown,live,notice,back,areas}=Life9;
 const {build,recipes,items}=Citizen.catalog;
 const {slots,current,access,ids,buildings}=Land9;
 const styleNames=['原木度假','现代白石','低碳庭院'];
 const options=Object.keys(build),own=p=>p?.owner===me().id;
 const quote=p=>p&&({owner:p.owner,level:p.level,style:p.style,designRev:p.designRev});
 const matches=(p,expected)=>JSON.stringify(quote(p)??null)===JSON.stringify(expected??null);
 function changed(id){
   open('parcel',id);notice('地块有变化，请核对最新设计和费用。',false)
 }
 const title=p=>esc(p.blueprint?.name||p.name+'的'+build[p.kind].name);
 const kindName=id=>build[ids[id].kind].name;
 const lotButton=(id,label='地块管理')=>btn(label,()=>open('parcel',id),'','','data-lot="'+id+'"');
 const available=(k,id)=>!all().some(q=>q.id!==id&&q.kind===k&&own(q));
 const stays=p=>p.kind==='house'||p.kind==='shop'&&p.blueprint?.items.some(q=>q.type==='bed');
 const blueprints=p=>p.blueprint?p.blueprint.cells.length*4+' m² · '+p.blueprint.items.length+' 件陈设 · 版本 '+p.designRev:styleNames[p.style]+' · '+['','标准','扩建','完整'][p.level]+'配置';
 function landLink(p){
  return line(p.id+'　'+title(p),blueprints(p)+(p.editorName?' · 与 '+esc(p.editorName)+' 共建':''),arrive('lot'+p.id)+lotButton(p.id,'管理'))
 }
 page('land',(kind='')=>{
   const list=all().filter(p=>access(p));
   if(!areas[kind])kind=list[0]?.kind||'house';
   const a=areas[kind],price=build[kind].price;
   const locked=!!NET&&me().guest;
   let html=list.length?block('我参与的建筑')+list.map(landLink).join(''):'';
   if(locked)html+=line('在共享世界里建设','登录岛民账号即可认领地块。',btn('登录 / 注册',()=>open('profile'),'main9'));
   html+=block('选择街区','每位岛民可开发每类各一块');
   html+='<div class="choice9">'+options.map(k=>btn(build[k].name+'区',()=>open('land',k),kind===k?'main9':'','','data-zone9="'+k+'"')).join('')+'</div>';
   const message={house:'种花、做饭、摆家具。这里的屋门向你和你的共建伙伴开放。',shop:'设计店面，让游客和其他岛民进店选购。楼上还能留一间自己的卧室。',factory:'从果园和鲜市取材，做果酱、便当、手工皂和小夜灯。'};
   html+=line(a.name+' · '+coins(price),message[kind],arrive('lot'+a.prefix+'01','去看看'));
   html+='<div class="landGrid9">'+slots.filter(s=>s.kind===kind).map(s=>{
     const p=current(s.id);
     const label=p?access(p)?own(p)?'我的':'共建中':p.kind==='shop'&&p.stock?'在售':'已建设':'可建';
     return btn('<span><strong>'+s.id+'</strong>'+badge(label)+'</span><small>'+(p?title(p):'28 × 28 米 · '+(s.f===1?'南向':'北向'))+'</small>',()=>open('parcel',s.id),access(p)?'main9':'','','data-parcel="'+s.id+'"')
   }).join('')+'</div>';
   html+=note('临时茶座、摊车和备料台会在动工时撤走。可以先试摆，满意后再付款。建成后还能改户型、移动家具和邀请同伴共建。');
   return {title:'一起建造',tab:'land',html}
 });
 const editionTitle={house:'私宅',shop:'商店',factory:'生产工坊'};
 function createOptions(slot,existing,style=1){
   const {id,kind}=slot;
   const actions=[
     ['template','从模板开始','先选一栋建筑，再拆改局部。'],
     ['room','按房间组装','客厅、卧室、店铺和工坊可组合。'],
     ['free','自由画户型','铺地基、画墙、装门窗和楼梯。']
   ];
   return block(existing?'继续设计':'自己设计')+actions.map(([mode,h,d])=>line(h,d,btn(existing&&mode==='free'?'编辑':'打开',()=>edit(id,mode,style,quote(existing)),'','','data-studio="'+mode+'"'))).join('')+
    note(existing?(existing.blueprint?'保存后替换本地块当前设计，货架、加工和营业款保留。':'从精装房进入设计器时，会提供对应的可编辑户型。只有点击保存才会替换精装房。'):'按地块类型收取一次建造费。编辑器内可撤销改动、收藏方案、进屋试走，按「保存」才会落地。')
 }
 function shopWork(p){
   const qty=p.stock,earn=p.earnings;
   return block('今日营业','共卖出 '+p.sold+' 件')+
     line(qty?items[p.product].name+' × '+qty:'货架待补货',qty?'每件 '+coins(p.price):'选择背包里的物品和价格。',btn('货架与售价',()=>open('shelf',p.id),'main9','inventory9'))+
     line('营业款 '+coins(earn),'营业款结算后转入钱包。',btn('结算',()=>tx('settle',{id:p.id}),'','settle9',earn?'':'disabled'))
 }
 function factoryWork(p){
   let b=p.batch,k=b?.item;
   return block('工坊生产')+(b?line(items[k].name+' × '+b.qty,countdown(b.until)?'距离完工 '+live(b.until):'可以收取成品。',btn('收取成品',()=>tx('collect',{id:p.id}),'main9','collect9',countdown(b.until)?'disabled':'')):
    line('设备待机','一批一配方。离开工坊后也会继续加工。',btn('选择配方',()=>open('recipes',p.id),'main9','production9')))
 }
 function workshopControls(p){
   const spec=build[p.kind],id=p.id;
   let html=own(p)?(p.kind==='shop'?shopWork(p):p.kind==='factory'?factoryWork(p):''):'';
   if(access(p)&&stays(p))html+=line('岛上的家',p.blueprint?'靠近家具按 E 使用。':'房里有卧室、浴室与厨房。',btn('回家休息',()=>actAt(p,'rest')));
   if(access(p)&&((p.kind==='house'&&!p.blueprint)||p.kind!=='factory'&&p.blueprint?.items.some(i=>i.type==='kitchen')))
    html+=line('厨房','消耗现有食材，亲手准备餐食。',btn('做饭',()=>open('kitchen',p.id)));
   if(!access(p)){
     if(p.kind==='shop')html+=sales(p);
     if(p.kind==='house')html+=note('这是私人住宅，只有业主和获准共建的岛民可进入。');
     return html
   }
   html+=createOptions(ids[id],p,p.style);
   if(own(p)){
     html+=block('一起建设');
     html+=line(p.editor?'共建者 · '+esc(p.editorName):'邀请一位共建者','共建者可以保存新设计，但不能退地或动用商店资产。',btn('管理权限',()=>open('partner',id),'','partner9'));
     html+=block('维护地块');
     if(!p.blueprint)html+=line('更换外观','保留经营记录与设备。',btn('看样式',()=>preview(id,(p.style+1)%3,'redecorate',quote(p))));
     if(p.level<spec.maxLevel&&(!p.blueprint||p.kind!=='house')){
      const effect=p.kind==='house'?'增加廊架或起居家具':p.kind==='shop'?'货架增至 '+(p.level+1)*20+' 件，缩短游客结账时间':'增加生产速度';
      html+=line('扩充设备 · '+coins(spec.upgrade*p.level),effect+(p.blueprint?'，保留现有设计。':'。'),btn('查看扩建',()=>preview(id,p.style,'upgrade',quote(p)),'','improve9'))
     }
     html+=row(btn('退还地块',()=>open('demolish',id),'danger9','release9')+btn('查看其他地块',()=>open('land',p.kind)))
   }else html+=note('你有这处地块的设计权限。营业款、货架和地块处置权归业主。');
   return html
 }
 page('parcel',id=>{
   const s=ids[id],p=current(id),{kind,a}=s,owner=own(p);
   let html=`<div class="lotTitle"><div><small>${a.name}　/　${id}　·　${editionTitle[kind]}</small><h3>${p?title(p):'这里可以建'+kindName(id)}</h3>
   <small>${p?blueprints(p):'784 m²　/　'+coins(build[kind].price)}${p?' · 业主 '+esc(p.name):''}</small></div>${arrive(s.site,'去门前')}</div>`;
   if(p)html+=workshopControls(p);
   else if(!available(kind,id)){
    const owned=all().find(q=>q.kind===kind&&own(q));
    html+=block('已持有同类地块')+landLink(owned)+note('可以继续改造已有建筑，或先退地，再换个位置。')
   }else if(NET&&me().guest)html+=line('请登录后再建造','双人房内的地块属于每个岛民的独立账号。',btn('登录',()=>open('profile'),'main9'));
   else{
    html+=line('一键建造','预览三套精装样式，连同家具和设备一起交付。',btn('实景预览',()=>preview(id,1,'build'),'main9','preview9'));
    html+=createOptions(s,null);
    if(me().cash<build[kind].price)html+=line('钱包还差 '+coins(build[kind].price-me().cash),'可以先从银行取款，或在岛上做委托。',btn('打开钱包',()=>open('money')))
   }
   html+=row(btn('回到'+a.name,()=>open('land',kind)));
   return {title:owner?'我的'+kindName(id):s.a.name+' · '+id,tab:'land',html}
 });
 function preview(id,style,op,original=quote(current(id))){
   Life9.prepare();
   const p=current(id),s=ids[id],kind=s.kind,spec=build[kind];
   if(!matches(p,original))return changed(id);
   if(op==='build'&&p||op!=='build'&&!own(p)){open('parcel',id);notice('地块状态已改变。',false);return}
   const nextLevel=op==='upgrade'?p.level+1:p?.level||1;
   const price=op==='build'?spec.price:op==='redecorate'?spec.redecorate:spec.upgrade*p.level;
   const title=op==='build'?'实景预览':op==='upgrade'?'扩充设备':'更换外观';
   const label=op==='build'?'确认建造':op==='upgrade'?'确认扩建':'确认更换';
   const rotation=delta=>()=>Land9.adjust(delta);
   const changeStyle=op==='upgrade'?'':'<div class="choice9">'+styleNames.map((n,i)=>btn(n,()=>preview(id,i,op,original),i===style?'main9':'','','data-style="'+i+'"'+(p?.style===i?' disabled':''))).join('')+'</div>';
   const tone=op==='upgrade'&&p.blueprint?'保留你的自定义户型。':[
     '柚木立面与深色屋顶，配琥珀灯光。','白石檐口、深色窗框和通透玻璃。','绿荫庭廊，暖木与青石围合成院。'
   ][style];
   let html='<div id="receipt9" role="status" hidden></div>'+changeStyle+'<h3>'+s.id+'　'+s.a.name+' · '+kindName(id)+'</h3>'+note(tone)+
     row(btn('左转',rotation(-.52))+btn('右转',rotation(.52))+btn('俯视',()=>Land9.adjust(0,.64))+btn('平视',()=>Land9.adjust(0,-.67)))+
     '<div class="quote9"><span>钱包 '+coins(me().cash)+'</span><strong>'+coins(price)+'</strong></div>'+
     row(btn('返回',()=>open('parcel',id))+btn(me().cash<price?'去取款':label,()=>{
       if(me().cash<price)return open('money');
       return tx(op,op==='build'?{id,kind,style}:op==='redecorate'?{id,style,quote:original}:{id,quote:original},()=>{
         closeSheet();warpTo(s.site,{silent:true});chime()
       })
     },'main9','commitBuild9'));
   Life9.preview(title,html);
   Land9.appearance(id,style,nextLevel)
 }
 function edit(id,mode,style=1,expected=quote(current(id))){
   const p=current(id),slot=ids[id],user=me().id;
   if(!matches(p,expected))return changed(id);
   if(p&&!access(p)){notice('需要这块地的共建权限。',false);return}
   if(!p&&me().cash<build[slot.kind].price){notice('请先从银行取出建造费用。',false);return}
   const plot=p||{id,kind:slot.kind,level:1,owner:user,name:me().name,style};
   const base=p?.designRev??0;
   const source=plot.blueprint??(p||mode==='template'?Build9.template(plot.kind,style):Build9.template('blank',style));
   if(Trips.active)Trips.leave(true);
   closeSheet();clearKeys();state.modal='build9';
   const done=()=>{state.modal='';clearKeys();resize();optics.reset()};
   try{
     Build9.edit({plot,parent:slot.group,mode,blueprint:source,buildPrice:p?0:build[plot.kind].price,
       residentKey:(NET?'room':'solo')+'-'+user,
       onCancel(){done();open('parcel',id)},
       async onSave(blueprint){
         if(user!==me().id)return {ok:false,message:'账号已变化。请先在设计器内保留本机草稿。'};
         const check=Build9.validate(blueprint);
         if(!check.ok)return check;
         const result=await Citizen.act(p?'design':'build',p?{id,designRev:base,blueprint}:{id,kind:plot.kind,style,blueprint});
         if(!result.ok){
           if(result.code==='CONFLICT'){
             await Citizen.refresh();
             return {ok:false,message:'同伴已更新设计。请先收藏你的草稿，重新打开地块查看新方案。'}
           }
           return result
         }
         done();warpTo(slot.site,{silent:true});toast(blueprint.name+' · 已保存到 '+id,3);chime();
         return {ok:true}
       }
     })
   }catch(e){done();open('parcel',id);throw e}
 }
 page('partner',id=>{
   let p=current(id);
   if(!p||!own(p))return {title:'共建权限',tab:'land',html:note('你不是这片地块的业主。')};
   let html=line('我的岛民号　#'+me().id,'让同伴在「账号」页查自己的岛民号。');
   if(me().guest)html+=line('请先注册','注册后保留本次进度。',btn('注册',()=>open('profile',true)));
   else{
    html+=note((NET?'请输入同一台主机上的岛民号。':'单机仅可授权这个浏览器里的已注册账号。')+'每块地可以邀请一位伙伴，更新授权会替换上一位。');
    html+=`<div class="bankForm"><input id="partnerCode" type="number" min="1" inputmode="numeric" placeholder="对方的岛民号">${btn('确认授权',()=>tx('editor',{id,editor:num('partnerCode')}),'main9','grant9')}</div>`;
    if(p.editor)html+=line('已授权 · '+esc(p.editorName),'岛民号 #'+p.editor,btn('收回权限',()=>tx('editor',{id,editor:null}),'danger9','revoke9'));
    html+=note('双方可分别修改方案。若另一人先保存，系统将保留你的草稿并提示版本变化，不会自动覆盖。')
   }
   return {title:'共建权限 · '+id,tab:'land',html:html+row(lotButton(id)+btn('邀请入岛',showRoom))}
 });
 page('demolish',id=>{
   let p=current(id);if(!own(p))return {title:'地块已变更',tab:'land',html:note('请返回地块列表。')};
   const amount=Math.floor(build[p.kind].price/2);
   return {title:'退还 '+id+' 地块',tab:'land',html:line(title(p),'退地后本处房屋和装修会被移除。系统退还基础建造费的一半，共 '+coins(amount)+'。此操作无法撤销。')+note('请先取回全部商品、结清营业款和收取已完工批次。自定义户型可以先在设计器中收藏。')+row(lotButton(id,'保留建筑')+btn('确认退地',()=>tx('demolish',{id,quote:quote(p)},()=>open('land',p.kind)),'danger9','demolish9'))}
 });
 function shopReady(p){
   if(p.shopOpen===false)return false;
   return !p.blueprint||['counter','shelf'].every(type=>p.blueprint.items.some(i=>i.type===type))
 }
 function sales(p){
   if(!shopReady(p))return note('店铺正在布置。下一次来时再看吧。');
   if(!p.stock)return note('今日商品已售罄，请稍后再来。');
   const {id,stock,product:item,price}=p;
   return block('今日橱窗',stock+' 件在售')+line(items[item].name,coins(price)+' / 件',btn('购买',()=>tx('trade',{id,item,price,qty:num()}),'main9','trade9'))+counter('购买数量','qty9',1,min(stock,20))
 }
 page('shelf',id=>{
   const p=current(id);
   if(!p||p.kind!=='shop')return {title:'商店已调整',tab:'land',html:lotButton(id)};
   if(!own(p))return {title:title(p),tab:'land',html:sales(p)+row(lotButton(id))};
   const sell=Object.keys(me().inventory).filter(k=>inventory(k)>0&&(!p.stock||p.product===k));
   let html=block('展架 · '+title(p),p.stock+' / '+p.level*20+' 件');
   if(!shopReady(p))html+=note('请添置收银台和货架，确保从街上可经门洞、楼梯或升降台到达。');
   if(p.stock)html+=line(items[p.product].name+' × '+p.stock,'标价 '+coins(p.price)+' / 件',btn('取回',()=>tx('unstock',{id,qty:num('takeQty9')}),'','takeStock9'))+counter('取回数量','takeQty9',1,min(20,p.stock));
   if(p.earnings)html+=line('营业款 '+coins(p.earnings),'累计售出 '+p.sold+' 件',btn('结算',()=>tx('settle',{id}),'main9','settle9'));
   if(sell.length&&p.stock<p.level*20){
     let k=sell[0];
     html+=block('从背包上架')+
       '<select id="goods9" aria-label="从背包选择商品">'+sell.map(k=>'<option value="'+k+'">'+items[k].name+'　·　持有 '+inventory(k)+' 件</option>').join('')+'</select>'+
       '<div class="sale9">'+counter('件数','stockQty9',1,min(20,inventory(k)))+counter('单价','stockPrice9',p.stock?p.price:items[k].price,9999)+'</div>'+
       line('上架后可供同伴购买','<span id="suggest9"></span>',btn('上架',()=>tx('stock',{id,item:$('goods9').value,qty:num('stockQty9'),price:num('stockPrice9')}),'main9','stock9'))
   }else html+=note(p.stock?'可以先从货架取回商品，再换一个品种。':'背包中没有可以上架的物品。可以去果园采摘，或在工坊加工。');
   html+=note('单价不高于岛上标价时，游客也会购买。当前约每 '+max(20,Math.floor(60/p.level))+' 秒结账一次。超过标价时，仅其他玩家可以购买。每次上架或取回最多 20 件。');
   html+=row(lotButton(id)+arrive('lot'+id,'到店前')+btn('去采购',()=>runTo('market',()=>Life9.service('market'))));
   return {title:'商店经营',tab:'land',html,onload:()=>{
     const input=$('goods9');if(!input)return;
     input.onchange=()=>{
      const k=input.value;$('stockQty9').value='1';$('stockQty9').max=min(20,inventory(k),p.level*20-p.stock);
      $('suggest9').textContent='岛上标价 '+coins(items[k].price);
      $('stockPrice9').value=p.stock?p.price:items[k].price
     };input.onchange()
   }}
 });
 function recipesPage(id,kitchen=false){
   const p=current(id);
   if(!p||!access(p))return {title:'未获授权',tab:'land',html:lotButton(id)};
   let html=block(kitchen?'用现有食材做饭':'选择本批配方','钱包 '+coins(me().cash));
   if(!kitchen&&p.batch)html+=factoryWork(p);
   else for(const [k,r] of Object.entries(recipes)){
     const craft=['soap','lamp'].includes(k);if(craft&&kitchen)continue;
     const tools=kitchen||!p.blueprint||(craft?p.canGoods:p.canFood);
     const span=kitchen?'即时制作':Math.ceil(r.seconds/(1+.5*(p.level-1)))+' 秒加工';
     const label=tools?(kitchen?'烹饪':'开工')+' · '+r.fee:'缺设备';
     const complete=()=>tx(kitchen?'cook':'produce',{id,item:k},()=>open(kitchen?'kitchen':'parcel',id));
     html+=line(items[k].name+' × '+r.qty+'　'+badge(span),recipe(r.need,true)+(!tools?'<br>需要'+(craft?'木作台':'铜釜')+'或输送带。':''),btn(label,complete,'pay9','','data-recipe="'+k+'"'+(tools?'':' disabled')))
   }
   html+=note('批次只按现实时间计时。每次按清单扣除材料和加工费，制成后在工坊面板收取。');
   if(kitchen)html=html.replace('批次只按现实时间计时。每次按清单扣除材料和加工费，制成后在工坊面板收取。','制作后放入背包。可以直接享用，也可以带到小店上架。');
   html+=row(lotButton(id)+btn('买材料',()=>runTo('market',()=>Life9.service('market')))+btn('去果园',()=>entries.orchardPick?runTo('orchardPick'):open('guide','north')));
   return {title:kitchen?'在家下厨':'加工生产',tab:'land',html}
 }
 page('recipes',id=>recipesPage(id));page('kitchen',id=>recipesPage(id,true));
 function actAt(p,key){
   const id=p.id,b=buildings.get(id),a=b?.unit.actions.find(t=>t.key===key);
   if(!a){notice('这份设计里尚未放置对应家具。',false);return}
   const at=b.slot.pos(a.x,a.z,a.y),s=safeSite(at.x,at.z,at.y,false,1.91,state.peer);
   if(!s){notice('家具附近需要留出站立空间。',false);return}
   if(Trips.active)Trips.leave(true);closeSheet();place(s.x,s.z,b.slot.f===1?0:PI,-.12,s.y);optics.reset();
   return use(id,a,at)
 }
 function relax(act,at){
   const linked=Land9.containing(at.x,at.z)?.p;
   const s={kind:'gardenRest',parcel9:linked?.id,rev9:linked?.designRev,title:act.label,buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['KeyP','拍照',()=>Trips.snapshot(act.label)]]};
   const start={...P};s.lens=t=>Trips.camera(start.x,start.y+1.612-.54*R8.smooth(0,.74,s.t)+.006*sin(1.34*t),start.z,start.yaw+s.pan,start.pitch+s.tilt,64);
   s.tick=()=>Trips.status(act.label,'拖动环顾，按 E 起身');Trips.begin(s)
 }
 function use(id,a,at){
   const p=current(id),q=buildings.get(id);if(!p||!q)return;
   switch(a.key){
    case 'shop':case 'stock':
     if(p.kind==='shop')return open('shelf',id);
     toast('经营柜台需设在商铺地块。');return;
    case 'rest':
     if(!access(p)){toast('请向业主申请共建权限。');return}
     return tx('rest',{id},()=>relax(a,at));
    case 'cook':return access(p)&&p.kind!=='factory'?open('kitchen',id):toast('私家厨房由住户使用。');
    case 'craft':
     if(p.kind==='factory'&&own(p))return open('recipes',id);
     toast(p.kind==='factory'?'生产区开放参观，设备由业主操作。':'请在工坊区开启生产。');return;
    case 'light':
     q.lit=q.lit===false;q.marketing.lit=q.lit;q.unit.update(state.time,q.marketing);
     toast(q.lit?'打开室内灯':'关闭室内灯');return;
    case 'bath':case 'swim':
     return tx('service',{id:'shower'},()=>relax(a,at));
    case 'harvest':return Life9.award('harvest');
    case 'lift':{
     const steps=q.unit.actions.filter(t=>{const pt=q.slot.pos(t.x,t.z,t.y);return t.key==='lift'&&t.id!==a.id&&abs(t.y-a.y)>.9&&Land9.allowed(pt.x,pt.y,pt.z)}).sort((a,b)=>a.y-b.y);
     if(!steps.length){toast('在其他楼层也放置升降台，才能连通。');return}
     Trips.pick('楼层选择','选择要到达的升降台。',steps.map(step=>['前往 '+(Math.round((step.y-.22)/3.6)+1)+' 楼','乘升降台',()=>{
       // Free designs can have offset platforms. Keep both actual anchor
       // points, and recheck the live lot and permission when doors reopen.
       const stops=[a,step].sort((a,b)=>a.y-b.y).map(o=>({
          ...q.slot.pos(o.x,o.z,o.y),yaw:q.slot.f===1?0:PI,pitch:-.096
       }));
       const to=step.y>a.y?2:1,end=stops[to-1],rev=p.designRev;
       return Lift10.ride({id:'lot'+id,title:p.blueprint?.name||'自建升降台',stops,to,
         depth:1.08,half:.93,clearance:9.42,allow:()=>buildings.get(id)===q&&
           current(id)?.designRev===rev&&Land9.allowed(end.x,end.y,end.z)})
     }]));return
    }
    default:relax(a,at)
   }
 }
 return {use,preview,edit,shopReady}
})();
