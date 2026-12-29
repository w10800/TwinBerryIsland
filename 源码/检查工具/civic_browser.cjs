// Account API test in a blank browser profile and a temporary loopback-only
// service. Neither personal data nor a running room is read or modified.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const base=fs.existsSync(path.join(__dirname,'civic.py'))?__dirname:path.resolve(__dirname,'..');
const root=fs.existsSync(path.join(base,'房间服务.py'))?base:path.resolve(base,'..');
const area=fs.mkdtempSync(path.join(os.tmpdir(),'island-civic-'));
let b,server;
const page=path.join(area,'双莓岛_一起度假.html');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const launch=async()=>{
  let log='';
  server=spawn(process.env.PYTHON||'python3',['-B',path.join(area,'房间服务.py')],{
    cwd:area,env:{...process.env,TWINBERRY_DATA:path.join(area,'data')}
  });
  server.stderr.on('data',d=>console.warn(d.toString().slice(-128)));
  return new Promise((resolve,reject)=>{
    const ref=setTimeout(()=>reject(Error('本机房间启动超时')),15000);
    server.on('error',reject);
    server.on('exit',()=>{clearTimeout(ref);reject(Error('房间启动失败'))});
    server.stdout.on('data',data=>{
     log+=data.toString();
     const room=log.match(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//);
     if(room){clearTimeout(ref);resolve(room[0])}
    })
  })
};
const stop=async()=>{
 if(!server||server.exitCode!==null||server.signalCode!==null)return;
 const done=new Promise(resolve=>server.once('exit',resolve));server.kill('SIGTERM');await done
};
const call=(tab,op,...args)=>tab.evaluate(([f,a])=>window.civic[f](...a),[op,args]);
const ok=async(...args)=>{let s=await call(...args);assert.equal(s.ok,true,s.message+' '+s.code);return s};
const act=(p,k,a,key)=>ok(p,'act',k,a,...(key?[key]:[]));
const denied=async(code,...args)=>{let s=await call(...args);assert.equal(s.ok,false);assert.equal(s.code,code)};
const login=()=>crypto.randomBytes(16).toString('hex');
const outfit={model:'blue',hair:'bob',top:'sailor',bottom:'trousers',face:'square',body:'soft',glasses:'dark'};
const participant=async(tab,u)=>{
 await tab.goto(u);
 await tab.waitForFunction(()=>window.civic?.ready);
 const actor=await tab.evaluate(()=>window.civic.profile);
 assert.equal(actor.guest,true);return actor
};
const useVisitorServices=async p=>{
 const {profile}=await ok(p,'refresh');
 assert.deepEqual(profile.luggage,{});assert.deepEqual(profile.postcards,[]);
 const ticket=login(),arg={item:'berry',qty:3};
 const held=await act(p,'stash',arg,ticket);
 assert.equal(held.delta,-5);assert.equal(held.profile.inventory.berry,profile.inventory.berry-3);
 assert.deepEqual(held.profile.luggage,{berry:3});
 const replay=await act(p,'stash',arg,ticket);
 assert(replay.replayed);assert.deepEqual(replay.profile.luggage,{berry:3});
 await denied('MATERIAL',p,'act','reclaim',{item:'berry',qty:4});
 await denied('UNKNOWN',p,'act','stash',{item:'unknown'});
 await denied('INPUT',p,'act','stash',{item:'berry',qty:-1});
 const back=await act(p,'reclaim',{item:'berry',qty:2});
 assert.equal(back.delta,0);assert.deepEqual(back.profile.luggage,{berry:1});
 await denied('MATERIAL',p,'act','service',{id:'post',text:'缺少明信片'});
 const stock=await act(p,'buy',{item:'postcard',qty:14});
 await denied('INPUT',p,'act','service',{id:'post',text:9});
 await denied('INPUT',p,'act','service',{id:'post',text:'蓝'.repeat(61)});
 const blank=await act(p,'service',{id:'post'});
 assert.equal(blank.profile.postcards[0].text,'');
 const card=login(),letter={id:'post',text:'🍓'.repeat(60)};
 const sent=await act(p,'service',letter,card);
 assert.equal(sent.profile.postcards[0].text,letter.text);
 assert((await act(p,'service',letter,card)).replayed);
 await denied('REPLAY',p,'act','service',{id:'post',text:'改写'},card);
 for(let i=1;i<=12;i++)await act(p,'service',{id:'post',text:'  云瀑的日落 '+i+'  '});
 const final=await ok(p,'refresh');
 assert.equal(final.profile.cash,stock.profile.cash-14*4);
 assert.equal(final.profile.inventory.postcard,undefined);
 assert.equal(final.profile.postcards.length,12);
 assert.equal(final.profile.postcards[0].text,'云瀑的日落 12');
 assert.equal(final.profile.postcards.at(-1).text,'云瀑的日落 1');
 assert(!JSON.stringify(final.profile.ledger).includes('云瀑的日落'));
 return final.profile
};
// Two supported floors, a shop counter downstairs and a bedroom upstairs.
// The larger variant must reach the server through the actual POST size guard.
function plan(name,large=false){
 const cells=[],edges=[],span=large?10:4;
 for(let l=0;l<2;l++){
   for(let x=-span;x<span;x+=2){
     for(let z=-span;z<span;z+=2)cells.push({x,z,l,mat:cells.length%5});
     edges.push({x,z:span,l,axis:'x',type:!l&&x===0?'door':'window',mat:1},
                {x,z:-span,l,axis:'x',type:'wall',mat:0},
                {x:-span,z:x,l,axis:'z',type:'glass',mat:2},
                {x:span,z:x,l,axis:'z',type:l?'rail':'wall',mat:4})
   }
 }
 const items=[['kitchen',-2.75,-1,0],['bed',1,-1,1],['counter',1,1,0],['shelf',-3,3,0],['lift',3,-3,0]]
   .map(([type,x,z,l],i)=>({id:'device_'+i,type,x,z,l,q:i%4,tint:13545972+i}));
 const blueprint={v:1,name,roof:'green',cells,edges,items};
 if(large)assert(Buffer.byteLength(JSON.stringify(blueprint))>8192);
 return blueprint
}
const plot=(result,id)=>result.plots.find(v=>v.id===id);
async function verifyDesign(owner,partner,id,sync){
 const a=(await ok(owner,'refresh')).profile,d=(await ok(partner,'refresh')).profile;
 const initial=plot(await act(owner,'stock',{id,item:'water',qty:1,price:30}),id);
 const designRev=initial.designRev,blueprint=plan('海风双层小铺',true),draft={id,designRev,blueprint};
 assert.equal(initial.blueprint,null);assert.equal(initial.editor,null);
 assert.equal((await call(owner,'act','rest',{id})).ok,false);
 await denied('OWNER',partner,'act','design',draft);
 const granted=plot(await act(owner,'editor',{id,editor:d.name}),id);
 assert.equal(granted.editor,d.id);assert.equal(granted.editorName,d.name);assert.equal(granted.designRev,designRev);
 for(const [action,args] of [['editor',{editor:null}],['settle',{}],['upgrade',{}],['redecorate',{style:2}],
                              ['stock',{item:'water',qty:1,price:1}],['unstock',{qty:1}],['demolish',{}]]){
   await denied('OWNER',partner,'act',action,{id,...args})
 }
 const sample=plan('海边小铺');
 for(const patch of [{cells:Array(241).fill(sample.cells[0])},{edges:Array(361).fill(sample.edges[0])},
                     {items:Array(101).fill(sample.items[0])},{v:2},{name:'莓'.repeat(17)},{roof:'unknown'},{owner:d.id},
                     {name:'<img>'},{name:'葡萄'.repeat(12000)},{cells:[{x:0,z:0,l:1,mat:0}]},
                     {edges:[{...sample.edges[0],axis:'z',z:10}]},{items:[{...sample.items[0],q:true}]},
                     {items:[{...sample.items[0],id:'invalid.item'}]},{items:[{...sample.items[0],tint:16777216}]},
                     {cells:[{x:2,z:0,l:0,mat:5}]},{edges:[{...sample.edges[0],axis:'y'}]},
                     {items:[sample.items[1],sample.items[1]]},{items:[{...sample.items[0],x:1.1}]}]){
   await denied('BLUEPRINT',partner,'act','design',{id,designRev,blueprint:{...sample,...patch}})
 }
 assert.deepEqual(plot(await ok(owner,'refresh'),id),granted);
 const ticket=login(),saved=await act(partner,'design',draft,ticket),built=plot(saved,id);
 assert.equal(saved.delta,0);assert.equal(built.designRev,designRev+1);
 assert.deepEqual(built.blueprint,blueprint);assert.equal(built.owner,a.id);assert.equal(built.name,a.name);
 assert.equal(built.stock,1);assert.equal(built.price,30);
 const again=await act(partner,'design',draft,ticket);
 assert(again.replayed);assert.deepEqual(plot(again,id),built);
 await denied('REPLAY',partner,'act','design',{...draft,blueprint:sample},ticket);
 if(sync){
   const packet=await sync(owner,'forestclock10',{});
   assert.equal(packet.civicRevision,saved.revision);
   assert(!JSON.stringify(packet).includes('blueprint'));assert(!JSON.stringify(packet).includes(blueprint.name))
 }
 // Storage events (file) and civicRevision (LAN) both trigger a fresh read.
 await owner.waitForFunction(([id,rev])=>window.civic.plots.find(v=>v.id===id)?.designRev===rev,[id,built.designRev]);
 await denied('CONFLICT',owner,'act','design',{...draft,blueprint:sample});
 assert.deepEqual(plot(await ok(owner,'refresh'),id),built);
 assert.equal((await act(partner,'rest',{id})).profile.energy,100);
 const recipe=JSON.parse(read('civic.json')).recipes.juice;
 await denied('MATERIAL',partner,'act','cook',{id,item:'meal'});
 const cooked=await act(partner,'cook',{id,item:'juice'});
 assert.equal(cooked.profile.cash,d.cash-recipe.fee);assert.equal(cooked.profile.inventory.juice,recipe.qty);
 for(const [item,n] of Object.entries(recipe.need))assert.equal(cooked.profile.inventory[item],d.inventory[item]-n);
 const held=await ok(owner,'refresh');
 assert.deepEqual(plot(held,id),built);assert.equal(held.profile.cash,a.cash);
 assert.equal(held.profile.inventory.water,a.inventory.water-1);assert.equal(held.profile.inventory.juice,undefined);
 const next={id,designRev:built.designRev,blueprint:sample};
 const updated=plot(await act(owner,'design',next),id);
 assert.equal(updated.designRev,built.designRev+1);assert.deepEqual(updated.blueprint,sample);
 assert.equal(plot(await act(owner,'editor',{id,editor:null}),id).editor,null);
 await denied('OWNER',partner,'act','design',{...draft,designRev:updated.designRev});
 assert.equal((await call(partner,'act','cook',{id,item:'jam'})).ok,false);
 const final=plot(await act(owner,'editor',{id,editor:d.id}),id);
 assert.deepEqual(final,updated);
 // Two real windows race repeatedly. Alternate the submission order so that
 // both writers exercise stale reads and committed saves.
 const rounds=Number(process.env.CIVIC_RACES||(sync?3:12));
 assert(Number.isSafeInteger(rounds)&&rounds>=1&&rounds<=100);
 let current=final;
 // Legacy shops work as before. A custom shop needs two accessible devices.
 assert.equal(initial.shopOpen,true);assert.equal(built.shopOpen,true);assert.equal(current.shopOpen,true);
 const remodel=async (blueprint,open)=>{
   const designRev=current.designRev;
   current=plot(await act(partner,'design',{id,designRev,blueprint}),id);
   assert.equal(current.designRev,designRev+1);assert.equal(current.shopOpen,open)
 };
 const order={id,item:'water',qty:1,price:30};
 const sealed={...sample,edges:sample.edges.map(e=>e.type==='door'?{...e,type:'wall'}:e)};
 const upstairs=sample.items.filter(i=>i.type!=='bed').map(i=>i.type==='shelf'?{...i,l:1}:i);
 for(const closed of [sealed,
    ...['shelf','counter'].map(type=>({...sample,items:sample.items.filter(i=>i.type!==type)})),
    {...sample,items:upstairs.filter(i=>i.type!=='lift')}]){
   await remodel(closed,false);
   await denied('CLOSED',partner,'act','trade',order);
   assert.equal(current.stock,1);assert.equal(current.earnings,0)
 }
 const taken=await act(owner,'unstock',{id,qty:1});
 assert.equal(plot(taken,id).stock,0);assert.equal(taken.profile.inventory.water,a.inventory.water);
 const stairs={id:'upper',type:'stairs',x:1,z:0,l:0,q:0,tint:1};
 const hole=sample.cells.filter(c=>!(c.l===1&&c.x===0&&[-2,0].includes(c.z)));
 const stairShop={...sample,cells:hole,items:[...upstairs.filter(i=>i.type!=='lift'),stairs]};
 await remodel(stairShop,true);
 await remodel({...stairShop,edges:[...sample.edges,{x:0,z:-2,l:1,type:'rail',mat:0,axis:'x'}]},false);
 await remodel({...sample,items:upstairs},false);
 const landing={...upstairs.find(i=>i.type==='lift'),id:'landing',l:1};
 await remodel({...sample,items:[...upstairs,landing,sample.items.find(i=>i.type==='bed')]},false);
 await remodel({...sample,items:[...upstairs,landing]},true);
 await act(owner,'stock',order);
 const sale=await act(partner,'trade',order);
 assert.equal(sale.delta,-30);assert.equal(plot(sale,id).earnings,30);
 await remodel(sealed,false);
 assert.equal(current.earnings,30);
 if(!sync)assert.equal((await act(owner,'settle',{id})).delta,30);
 await remodel(sample,true);
 for(let race=0;race<rounds;race++){
   const before=current,racers=race%2?[partner,owner]:[owner,partner];
   const plans=[plan('潮汐旅舍'+race),plan('浪花旅舍'+race)];
   const writes=await Promise.all(racers.map((tab,i)=>call(tab,'act','design',
     {id,designRev:before.designRev,blueprint:plans[i]})));
   assert.equal(writes.filter(s=>s.ok).length,1);
   assert.equal(writes.filter(s=>s.code==='CONFLICT').length,1);
   current=plot(await ok(owner,'refresh'),id);
   assert.deepEqual(current.blueprint,plans[writes.findIndex(s=>s.ok)]);
   assert.equal(current.designRev,before.designRev+1);
   assert.deepEqual(plot(await ok(partner,'refresh'),id),current);
 }
 console.log((sync?'LAN':'file')+' 同版本并发提交 '+rounds+' 轮通过');
 return current
}
async function runFileDesign(){
 const context=await b.newContext(),a=await context.newPage(),d=await context.newPage();
 const url=pathToFileURL(page).href,password=login(),guest=await participant(a,url);
 const emptyPlan={v:1,roof:'none',name:'空白草稿',cells:[],edges:[],items:[]};
 await denied('BLUEPRINT',a,'act','build',{id:'A01',kind:'house',blueprint:emptyPlan});
 assert.equal((await ok(a,'refresh')).profile.cash,guest.cash);
 const firstPlan=plan('原生双层住宅',true);
 const built=await act(a,'build',{id:'A01',kind:'house',blueprint:firstPlan});
 assert.deepEqual(plot(built,'A01').blueprint,firstPlan);
 assert.equal(built.delta,-JSON.parse(read('civic.json')).build.house.price);
 // Simulate a pre-blueprint file in this disposable context.
 await a.evaluate(()=>{
   const key='twinberry.civic9',data=JSON.parse(localStorage.getItem(key));
   for(const k of ['blueprint','designRev','editor','editorName'])delete data.world.plots[0][k];
   localStorage.setItem(key,JSON.stringify(data))
 });
 const old=plot(await ok(a,'refresh'),'A01');
 assert.equal(old.designRev,0);assert.equal(old.blueprint,null);assert.equal(old.owner,guest.id);
 const oldQuote={owner:old.owner,style:old.style,level:old.level,designRev:0};
 await act(a,'buy',{item:'milk',qty:1});
 const breakfast=await act(a,'cook',{id:'A01',item:'cake'});
 assert.equal(breakfast.profile.inventory.cake,1);
 const price=await act(a,'upgrade',{id:'A01',quote:oldQuote});
 await denied('CONFLICT',a,'act','upgrade',{id:'A01',quote:oldQuote});
 assert.equal((await ok(a,'refresh')).profile.cash,price.profile.cash);
 const revision=plot(price,'A01').designRev;assert(revision>0);
 await denied('CONFLICT',a,'act','design',{id:'A01',designRev:0,blueprint:firstPlan});
 await denied('BLUEPRINT',a,'act','design',{id:'A01',designRev:revision,blueprint:emptyPlan});
 const blueprint=plan('莓莓民宿');
 await act(a,'design',{id:'A01',designRev:revision,blueprint});
 await denied('CONFLICT',a,'act','redecorate',{id:'A01',style:2});
 const meal=await act(a,'cook',{id:'A01',item:'jam'});
 assert.equal(meal.profile.inventory.jam,1);
 const registered=await ok(a,'register','海风民宿',password);
 assert.equal(registered.profile.id,guest.id);assert.equal(registered.profile.cash,meal.profile.cash);
 assert.deepEqual(registered.profile.inventory,meal.profile.inventory);
 assert.equal(plot(registered,'A01').name,registered.profile.name);
 assert.deepEqual(plot(registered,'A01').blueprint,blueprint);
 await act(a,'build',{id:'B01',kind:'shop'});
 const guest2=await participant(d,url);
 assert.equal((await call(a,'act','editor',{id:'B01',editor:guest2.id})).ok,false);
 await ok(d,'register','小溪岛民',login());
 const final=await verifyDesign(a,d,'B01');
 await a.reload();await a.waitForFunction(()=>window.civic?.ready);
 const again=await ok(a,'login','海风民宿',password);
 assert.deepEqual(plot(again,'B01'),final);assert.deepEqual(plot(again,'A01').blueprint,blueprint);
 assert.equal(again.profile.inventory.jam,1);assert.equal(again.profile.inventory.juice,undefined);
 await context.close();console.log('通过 file 旧档升级、游客试建与烹饪、注册继承、双窗口共建与存档隔离')
}
async function runFile(){
 let p=await b.newPage();
 await participant(p,pathToFileURL(page).href);
 assert(await p.evaluate(()=>globalThis.crypto?.subtle!=null));
 const a=login(),b0=login();
 await p.evaluate(()=>{
   const key='twinberry.civic9',v=JSON.parse(localStorage.getItem(key));
   delete v.guest.postcards;delete v.guest.luggage;delete v.guest.appearance;
   localStorage.setItem(key,JSON.stringify(v))
 });
 await act(p,'buy',{item:'milk'});
 await act(p,'withdraw',{amount:400});
 const trip=await useVisitorServices(p);
 await denied('OUTFIT',p,'act','wear',{item:'water'});
 assert.deepEqual((await ok(p,'refresh')).profile.appearance,{});
 await denied('OUTFIT',p,'act','dress',{item:'orchid',appearance:outfit});
 await act(p,'buy',{item:'orchid'});
 const dress=await act(p,'dress',{item:'orchid',appearance:outfit});
 assert.equal(dress.delta,0);assert.equal(dress.profile.wear,'orchid');
 for(const appearance of [null,[],{top:1},{model:'guide'},{wear:'grove'},{face:'toString'}])
   await denied('APPEARANCE',p,'act','dress',{item:'',appearance});
 assert.equal((await ok(p,'refresh')).profile.wear,'orchid');
 assert.equal((await act(p,'stash',{item:'orchid'})).profile.wear,'');
 await act(p,'reclaim',{item:'orchid'});await act(p,'wear',{item:'orchid'});
 const owner=await ok(p,'register','贝贝',a);
 assert.equal(owner.profile.wear,'orchid');
 assert.deepEqual(owner.profile.appearance,outfit);
 assert.deepEqual(owner.profile.postcards,trip.postcards);
 assert.equal(owner.profile.inventory.milk,1);
 await act(p,'build',{id:'B01',kind:'shop',style:2});
 await act(p,'stock',{id:'B01',item:'water',qty:2,price:4});
 await act(p,'checkin',{id:'palm',room:'4'});
 await ok(p,'save',{x:-1200,z:801,y:35.66,yaw:1,pitch:-.2});
 await ok(p,'logout');await p.reload();await p.waitForFunction(()=>window.civic?.ready);
 const visitor=await ok(p,'register','游客2',b0);
 assert.notEqual(visitor.profile.id,owner.profile.id);
 assert.deepEqual(visitor.profile.appearance,{});
 assert.deepEqual(visitor.profile.postcards,[]);assert.deepEqual(visitor.profile.luggage,{});
 await denied('MATERIAL',p,'act','reclaim',{item:'berry',qty:1});

 await denied('OWNER',p,'act','demolish',{id:'B01'});
 await denied('OCCUPIED',p,'act','checkin',{id:'palm',room:'4'});
 await act(p,'trade',{id:'B01',item:'water',price:4,qty:2});
 await ok(p,'logout');
 await denied('LOGIN',p,'login','贝贝',b0);
 const restored=await ok(p,'login','贝贝',a);
 assert.deepEqual(restored.profile.appearance,outfit);
 assert.deepEqual(restored.profile.postcards,trip.postcards);assert.deepEqual(restored.profile.luggage,trip.luggage);
 assert.equal(restored.profile.position.y,35.66);assert.equal(restored.plots[0].earnings,8);
 const settled=await act(p,'settle',{id:'B01'});assert.equal(settled.delta,8);
 // Advance the file game's wall clock in this isolated test browser only.
 await act(p,'build',{id:'C05',kind:'factory',style:0});
 await act(p,'produce',{id:'C05',item:'jam'});
 await denied('WAIT',p,'act','collect',{id:'C05'});
 // Retrofitting an active factory cannot erase its paid batch.
 const factory=plan('海风工坊'),machine={id:'machine',x:1,z:1,l:0,q:0,tint:13545972};
 let works=plot(await ok(p,'refresh'),'C05');
 assert.equal(works.canFood,true);assert.equal(works.canGoods,true);
 const install=async (type,food,goods)=>{
   const blueprint={...factory,items:type?[{...machine,type}]:[]};
   works=plot(await act(p,'design',{id:'C05',designRev:works.designRev,blueprint}),'C05');
   assert.equal(works.canFood,food);assert.equal(works.canGoods,goods)
 };
 const pending=works.batch;
 await install(null,false,false);
 assert.deepEqual(works.batch,pending);
 await p.evaluate(()=>{const realDateNow=Date.now;Date.now=()=>realDateNow()+26000});
 const done=await act(p,'collect',{id:'C05'});assert.equal(done.profile.inventory.jam,1);
 assert.equal(plot(done,'C05').batch,null);
 await denied('FACILITY',p,'act','produce',{id:'C05',item:'jam'});
 await install('lathe',false,true);
 await denied('FACILITY',p,'act','produce',{id:'C05',item:'juice'});
 await install('vat',true,false);
 for(const item of ['lamp','soap'])await denied('FACILITY',p,'act','produce',{id:'C05',item});
 await install('belt',true,true);
 await act(p,'buy',{item:'berry',qty:2});
 const started=await act(p,'produce',{id:'C05',item:'jam'});
 assert.equal(plot(started,'C05').batch.item,'jam');
 const ticket=login();let purchase=await act(p,'buy',{item:'water',qty:2},ticket);
 const repeated=await act(p,'buy',{item:'water',qty:2},ticket);
 assert(repeated.replayed);assert.equal(repeated.profile.cash,purchase.profile.cash);
 await denied('REPLAY',p,'act','buy',{item:'water',qty:3},ticket);
 await denied('INPUT',p,'act','buy',{item:'water',qty:-1});
 await denied('CASH',p,'act','deposit',{amount:100000});
 const after=await ok(p,'refresh');assert.equal(after.profile.cash,purchase.profile.cash);
 const storage=await p.evaluate(()=>localStorage.getItem('twinberry.civic9'));
 assert(!storage.includes(a));assert(!storage.includes(b0));assert(!storage.includes('云瀑的日落'));
 const raw=JSON.parse(storage);assert.equal(raw.profiles.length,2);assert(raw.profiles[0].data);
 assert.equal(raw.profiles[0].cash,undefined);
 await p.close();console.log('通过 file 离线注册、加密存档、换号、交易、客房排他、行李与明信片')
}
async function runHost(){
 const u=await launch(),name='海蓝1',name2='青岛7',pwd=login(),pwd2=login();
 const context=await b.newContext(),a=await context.newPage(),d=await context.newPage();
 const users=await Promise.all([participant(a,u),participant(d,u)]);
 assert.notEqual(users[0].id,users[1].id);
 await denied('REGISTER',a,'act','build',{id:'A02',kind:'house'});
 await act(a,'buy',{item:'milk',qty:2});
 const first=await ok(a,'register',name,pwd);await ok(d,'register',name2,pwd2);
 const trip=await useVisitorServices(a);
 const other=await ok(d,'refresh');
 assert.deepEqual(other.profile.postcards,[]);assert.deepEqual(other.profile.luggage,{});
 assert(!JSON.stringify(other).includes('云瀑的日落'));
 await denied('MATERIAL',d,'act','reclaim',{item:'berry',qty:1});
 assert.equal((await ok(a,'refresh')).profile.name,name);
 assert.equal((await ok(d,'refresh')).profile.name,name2);
 const key=login(),dep=await act(a,'deposit',{amount:58},key),rep=await act(a,'deposit',{amount:58},key);
 assert(rep.replayed);assert.equal(dep.profile.cash,rep.profile.cash);
 await act(a,'withdraw',{amount:50});
 await denied('REPLAY',a,'act','deposit',{amount:59},key);
 await denied('INPUT',a,'act','deposit',{amount:-1});
 await denied('CASH',a,'act','deposit',{amount:999999});
 await act(a,'build',{id:'B02',kind:'shop',style:0});
 await act(a,'stock',{id:'B02',item:'milk',qty:2,price:8});
 await denied('OWNER',d,'act','upgrade',{id:'B02'});
 await act(d,'trade',{id:'B02',qty:2,price:8,item:'milk'});
 await ok(a,'refresh');let prior=await act(a,'settle',{id:'B02'});assert.equal(prior.delta,16);
 await act(a,'checkin',{id:'palm',room:'6'});
 await denied('OCCUPIED',d,'act','checkin',{id:'palm',room:'6'});
 const sync=(p,id,opt)=>p.evaluate(async ([id,opt])=>{
   const x=await fetch('./sync',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({id,...opt,...window.civic.packet()})});
   let s=await x.json();window.civic.sync(s);return s
 },[id,opt]);
 const r1=await sync(a,'forestclock10',{x:-1100,y:408,z:-1460,speed:124,clock:{minutes:1132,rate:0},trip:{kind:'summitGlide',id:11,u:.4}});
 const r2=await sync(d,'oceanclock1701',{});
 assert.equal(r2.clock.minutes,1132);assert.equal(r2.clock.rate,0);
 assert.equal(r2.peer.x,-1100);assert.equal(r2.peer.y,408);assert.equal(r2.peer.z,-1460);
 assert.equal(r2.peer.speed,124);assert.equal(r2.peer.trip.kind,'summitGlide');
 assert.equal(r1.clock.revision,r2.clock.revision);
 const saved=await act(a,'dress',{item:'',appearance:outfit});
 assert.deepEqual(saved.profile.appearance,outfit);
 await sync(a,'forestclock10',{outfit:3,appearance:{...outfit,note:'private',fabric:'bogus',eyes:9},trip:{kind:'beachSurf',speed:9,angle:1.25,id:53}});
 const rider=await sync(d,'oceanclock1701',{outfit:9999,appearance:['red']});
 assert.deepEqual(rider.peer.appearance,outfit);
 assert.equal(rider.peer.outfit,3);
 assert.deepEqual(rider.peer.trip,{kind:'beachSurf',speed:9,angle:1.25,id:53});
 const noLook=(await sync(a,'forestclock10',{})).peer;
 assert.equal(noLook.outfit,0);assert.deepEqual(noLook.appearance,{});
 assert(!JSON.stringify(r2).includes(name));assert(!JSON.stringify(r1).includes(pwd));
 await sync(a,'forestclock10',{clock:{rate:10}});
 const active=await sync(d,'oceanclock1701',{});
 assert.equal(active.clock.rate,10);
 await sync(a,'forestclock10',{trip:{kind:'harborFerry',route:2,u:.5,blueprint:'private'}});
 const ferry=await sync(d,'oceanclock1701',{});
 assert.deepEqual(ferry.peer.trip,{kind:'harborFerry',route:2,u:.5});
 const built=await verifyDesign(a,d,'B02',sync);
 // Unchanged drawings are omitted on the wire and restored by Citizen.
 const [reply,current]=await Promise.all([a.waitForResponse(r=>r.url()===u+'citizen'),ok(a,'refresh')]);
 assert.equal(plot(await reply.json(),'B02').blueprint,undefined);
 assert.deepEqual(plot(current,'B02'),built);
 // Only build/design may exceed the original request limit. The absolute
 // bound applies before parsing even when a drawing action is selected.
 const limits=await a.evaluate(async()=>{
   const client=sessionStorage.getItem('twinberry.tab9');
   const post=async data=>(await fetch('./citizen',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({client,...data})})).status;
   return [await post({op:'state',pad:'x'.repeat(8200)}),
           await post({op:'act',action:'design',args:{blueprint:'x'.repeat(68000)}})]
 });
 assert.deepEqual(limits,[400,400]);
 await a.reload();await a.waitForFunction(()=>window.civic?.ready);
 assert.equal((await ok(a,'refresh')).profile.name,name);
 assert.equal(await a.evaluate(()=>document.cookie),'');
 const cookies=await context.cookies();
 assert(cookies.every(t=>t.httpOnly&&t.sameSite==='Strict'));
 await ok(a,'logout');await denied('LOGIN',a,'login',name,pwd2);
 const back=await ok(a,'login',name,pwd);
 // A running client that loses its room cookie must never create a new
 // guest and debit it as a side effect of a stale interaction.
 await context.clearCookies();
 await denied('SESSION',a,'refresh');
 assert.equal(await a.evaluate(()=>window.civic.expired),true);
 await denied('SESSION',a,'act','buy',{item:'water',qty:1});
 await denied('SESSION',a,'register','不应建立',login());
 const resumed=await ok(a,'login',name,pwd);
 assert.equal(resumed.profile.id,back.profile.id);
 assert.equal(resumed.profile.cash,back.profile.cash);
 assert.equal(await a.evaluate(()=>window.civic.expired),false);
 const purchased=await ok(d,'login',name2,pwd2);
 assert.equal(purchased.profile.inventory.milk,(other.profile.inventory.milk||0)+2);
 await context.close();await stop();
 const v=await launch(),p=await b.newPage();await participant(p,v);
 assert.deepEqual(plot(await ok(p,'refresh'),'B02'),built);
 const again=await ok(p,'login',name,pwd);
 assert.deepEqual(plot(again,'B02'),built);
 assert.deepEqual(again.profile.postcards,trip.postcards);assert.deepEqual(again.profile.luggage,trip.luggage);
 assert.equal(again.profile.cash,prior.profile.cash-JSON.parse(read('civic.json')).hotels.palm.price);
 assert.equal(again.profile.hotel.room,'6');assert.equal(again.profile.id,first.profile.id);
 assert.deepEqual(again.profile.inventory,resumed.profile.inventory);
 await ok(p,'logout');
 const buyer=await ok(p,'login',name2,pwd2);
 assert.equal(buyer.profile.id,purchased.profile.id);
 assert.equal(buyer.profile.cash,purchased.profile.cash);
 assert.deepEqual(buyer.profile.inventory,purchased.profile.inventory);
 assert.deepEqual(plot(buyer,'B02'),built);
 const status=await p.request.post(v+'citizen',{headers:{'Origin':'https://example.invalid'},data:{op:'init'}});
 assert.equal(status.status(),403);
 await p.close();await stop();
 console.log('通过 LAN 同机双席、独立登录、房间时钟、交易、坐标、行李与明信片、大蓝图共建、编辑冲突、渡轮同步、主机重启恢复')
}
(async()=>{
 try{
   fs.mkdirSync(path.join(area,'源码'));
   for(let f of ['civic.json','civic.py'])fs.copyFileSync(path.join(base,f),path.join(area,'源码',f));
   const raw=fs.readFileSync(path.join(root,'房间服务.py'),'utf8');
   assert.equal(raw.split('ip,subnet=address()').length,2);
   fs.writeFileSync(path.join(area,'房间服务.py'),raw.replace('ip,subnet=address()', "ip,subnet='127.0.0.1',ipaddress.IPv4Network('127.0.0.0/8')"));
   fs.writeFileSync(page,'<!doctype html><html><meta charset="utf-8"><body><!--ROOM--><script>const NET=window.ROOM||null;const civicSpec='+read('civic.json')+';\n'+read('citizen.js')+'\nwindow.civic=Citizen;Citizen.init();</script></body></html>');
   b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run']});
   await runFile();await runFileDesign();await runHost()
 }finally{
   if(b)await b.close();
   await stop();
   fs.rmSync(area,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})
