// Local, disposable two-seat and file-play fixture. No production world or saves.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..'),ui=process.env.WEALTH_UI_SRC||base;
const root=fs.mkdtempSync(path.join(os.tmpdir(),'wealth104-'));
const page=path.resolve(root,'双莓岛_一起度假.html');
const source=f=>fs.readFileSync(path.resolve(base,f),'utf8');
const original=f=>fs.readFileSync(path.resolve(ui,f),'utf8');
const stamp=()=>crypto.randomBytes(16).toString('hex');
const failures=[];
let browser,host;
function make(){
 const css=['game','journey','galleria10','ninth','connections10','builder9','closet103'].map(f=>original(f+'.css')).join('\n');
 const atlas=original('atlas.js'),layout=original('layout.html');
 const modal=layout.match(/<div id="shade"[\s\S]*?<\/section><\/div>/)[0];
 const sheet=atlas.slice(atlas.indexOf('function sheet(id,title,body)'),atlas.indexOf('function showMap(given)'));
 const js=[
   "const NET=window.ROOM||null,state={started:true,modal:''},$=id=>document.getElementById(id),canv=$('view');",
   "const clearKeys=()=>{},closeTalk=()=>{},showRoom=()=>closeSheet(),Life9={open:()=>closeSheet()};",
   "const civicSpec="+source('civic.json')+";",sheet,source('citizen.js'),source('wealth104.js'),
   "window.C=Citizen;window.W=Wealth104;$('close').onclick=closeSheet;Citizen.init()"
 ].join('\n;\n');
 fs.writeFileSync(page,'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><style>'+css+'</style><body><canvas id="view" tabindex="0"></canvas>'+modal+'<!--ROOM--><script>'+js+'</script></body></html>');
 fs.mkdirSync(path.join(root,'源码'));
 for(const f of ['civic.py','civic.json'])fs.copyFileSync(path.join(base,f),path.join(root,'源码',f));
 fs.copyFileSync(path.resolve(base,'../房间服务.py'),path.join(root,'房间服务.py'))
}
async function start(){
 host=spawn(process.env.PYTHON||'python3',['-B',path.join(root,'房间服务.py'),'--local-only'],{cwd:root,env:{...process.env,TWINBERRY_DATA:path.join(root,'tmp-data')}});
 return new Promise((ok,fail)=>{
   let text='';
   const timeout=setTimeout(()=>fail(Error('room timeout')),10000);
   host.on('error',fail);host.on('exit',()=>{clearTimeout(timeout);fail(Error('room exited'))});
   host.stderr.on('data',d=>console.error(String(d).slice(-500)));
   host.stdout.on('data',d=>{
     text+=String(d);
     const url=text.match(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//);
     if(url){clearTimeout(timeout);ok(url[0])}
   })
 })
}
async function tab(url){
 const p=await browser.newPage({viewport:{width:944,height:870},locale:'zh-CN'});
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>failures.push(e.message));
 await p.goto(url);await p.waitForFunction(()=>window.C?.ready);
 return p
}
const open=(p,service='home')=>p.evaluate(service=>W.open({id:'bankTest',service}),service);
const get=p=>p.evaluate(()=>C.profile);
const sum=p=>p.evaluate(()=>W.summary());
const call=(p,key,...args)=>p.evaluate(([k,a])=>C[k](...a),[key,args]);
async function ok(...args){
 const r=await call(...args);assert.equal(r.ok,true,r.code+' '+r.message);return r
}
const btn=(p,id)=>p.locator('[data-w104="'+id+'"]');
const click=(p,id)=>btn(p,id).click();
const fill=(p,n)=>p.locator('#w104amount').fill(String(n));
async function snap(p,name){
 await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
 const overflow=await p.evaluate(()=>['sheet','w104'].filter(id=>{
   const el=document.getElementById(id);return el.scrollWidth>el.clientWidth+1
 }));
 assert.deepEqual(overflow,[],name);
 if(process.env.WEALTH_EVIDENCE)await p.screenshot({path:path.resolve(process.env.WEALTH_EVIDENCE,name+'.png')})
}
async function submit(p){
 await click(p,'review');
 await btn(p,'commit').waitFor();
 await p.evaluate(()=>{const b=document.querySelector('[data-w104=commit]');b.click();b.click()});
 await p.waitForFunction(()=>!document.querySelector('[data-w104=commit]')&&document.querySelector('#w104 .notice'));
 assert.equal(await p.locator('#w104 .warn').count(),0)
}
let baseline;
async function trace(p){
 const records=[];
 const actions=[
   ['deposit',{amount:311}],['withdraw',{amount:11}],['service',{id:'spa'}],
   ['termOpen',{amount:500,plan:'sail'}],['termOpen',{amount:200,plan:'tide'}],
   ['buy',{item:'tea',qty:3}],['termRedeem',{early:true}],['buy',{item:'water',qty:9}],
   ['withdraw',{amount:70}],['termOpen',{amount:100,plan:'moon'}],
   ['termRedeem',{early:true}],['termRedeem',{early:true}],['service',{id:'luggage',item:'berry',qty:1}],
   ['termOpen',{amount:500,plan:'tide'}],['termRedeem',{early:true}]
 ];
 for(const [action,args] of actions){
   const prior=await get(p);args.revision=prior.revision;
   if(action==='termRedeem')args.id=prior.terms[0].id;
   const {profile,delta,bankDelta,fixedDelta}=await ok(p,'act',action,args);
   const terms=profile.terms.map(({amount,plan,interest,ceiling})=>[amount,plan,interest,ceiling]);
   records.push([profile.cash,profile.bank,profile.interestCredit,profile.revision,terms,delta,bankDelta,fixedDelta,await sum(p)])
 }
 return records
}
async function solo(){
 const p=await tab(pathToFileURL(page).href);
 assert.equal(await open(p),true);
 assert.equal((await sum(p)).total,4000);
 await snap(p,'home');
 await click(p,'deposit');
 for(const n of ['-4','1.2','0','1e2','9999',' 3','abc']){await fill(p,n);assert(await btn(p,'review').isDisabled())}
 await fill(p,'200');await submit(p);
 assert.equal((await get(p)).bank,1000);
 await click(p,'withdraw');await click(p,'fill-100');await submit(p);
 assert.equal((await get(p)).bank,900);
 assert.equal((await sum(p)).income,0);
 await click(p,'transfer');assert.equal(await btn(p,'commit').count(),0);
 await snap(p,'single');
 await click(p,'save');
 await click(p,'plan-sail');await fill(p,300);await submit(p);
 let t=(await get(p)).terms[0];
 assert.equal(t.amount,300);
 assert.equal((await sum(p)).total,4000);
 assert.equal((await sum(p)).expense,0);
 await click(p,'redeem-'+t.id);await click(p,'commit');
 await p.waitForFunction(()=>!C.profile.terms.length);
 assert.equal((await get(p)).bank,900);
 await ok(p,'act','service',{id:'spa'});
 await click(p,'plan-tide');await fill(p,400);await submit(p);
 t=(await get(p)).terms[0];
 assert.equal(t.interest,3);
 assert.equal((await sum(p)).expense,68);
 await snap(p,'terms');
 await open(p);await snap(p,'funded');
 await p.setViewportSize({width:375,height:812});
 await snap(p,'home-phone');
 await p.getByRole('button',{name:'账单',exact:true}).click();await click(p,'filter-move');
 assert.equal(await p.locator('details').count(),5);
 await p.locator('summary').first().click();await snap(p,'entries-phone');
 await click(p,'filter-out');
 assert.equal(await p.locator('details').count(),1);
 await open(p,'save');await snap(p,'terms-phone');
 const pw=stamp();
 await ok(p,'register','雾灯码头',pw);
 await ok(p,'logout');assert.equal((await sum(p)).fixed,0);
 await ok(p,'login','雾灯码头',pw);
 assert.equal((await get(p)).terms[0].id,t.id);
 await p.evaluate(()=>{const old=Date.now;Date.now=()=>old()+121000});
 await open(p,'save');
 await click(p,'redeem-'+t.id);await click(p,'commit');
 await p.waitForFunction(()=>!C.profile.terms.length);
 assert.deepEqual(await sum(p),{ready:true,cash:3032,bank:903,fixed:0,available:3935,total:3935,interest:0,matured:0,income:3,expense:68});
 await ok(p,'logout');
 // Strip only the fields that did not exist before 10.4.
 await p.evaluate(()=>{
   const v=JSON.parse(localStorage.getItem('twinberry.civic9'));
   delete v.guest.terms;delete v.guest.interestCredit;v.guest.cash=2121;v.guest.bank=1121;
   localStorage.setItem('twinberry.civic9',JSON.stringify(v))
 });
 await p.reload();await p.waitForFunction(()=>C.ready);
 assert.equal((await sum(p)).total,3242);assert.deepEqual((await get(p)).terms,[]);
 await ok(p,'login','雾灯码头',pw);assert.equal((await sum(p)).total,3935);
 const denied=await call(p,'act','transfer',{revision:(await get(p)).revision,amount:3,name:'假',to:8});
 assert.equal(denied.code,'PEER');
 await p.setViewportSize({width:320,height:580});await open(p);await snap(p,'narrow');
 await p.close();
 const probe=await tab(pathToFileURL(page).href);baseline=await trace(probe);await probe.close();
 console.log('通过 file 单机按钮、负数和格式、定存与支取、收支统计、双击、游客升级、旧档与换号、320/375 窄屏')
}
async function sync(p,id,leave=false){
 const r=await p.evaluate(async ({id,leave})=>{
   const res=await fetch('./sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,leave,...C.packet()})});
   const packet=await res.json();if(!leave)C.sync(packet);
   return packet
 },{id,leave});
 assert(!/seatKey|cash|ledger|companion|terms|海岛/.test(JSON.stringify(r)));
 return r
}
async function dual(){
 const url=await start(),a=await tab(url),b=await tab(url),pwd=stamp();
 const probe=await tab(url);
 assert.deepEqual(await trace(probe),baseline);
 await probe.close();
 console.log('通过 file / localhost 同一 15 步动作序列逐笔比对账户、三类净变化、利息与财务摘要');
 const from=await ok(a,'register','海岛灯塔',pwd),to=await ok(b,'register','海岛邮差',pwd);
 const x=stamp(),y=stamp();
 await sync(a,x);await sync(b,y);await ok(a,'refresh');
 assert.deepEqual(await a.evaluate(()=>C.companion),{id:to.profile.id,name:to.profile.name});
 await open(a,'transfer');await fill(a,130);await click(a,'review');
 await snap(a,'transfer-review');
 await sync(b,y,true);
 await click(a,'commit');
 await a.waitForFunction(()=>document.querySelector('#w104 .warn'));
 assert.equal((await get(a)).cash,from.profile.cash);
 await sync(a,x);await sync(b,y);await ok(a,'refresh');
 await open(a,'transfer');await fill(a,130);await click(a,'review');
 // Drop the first response *after* the server has committed it.
 let lost=0,reqId;
 await a.route('**/citizen',async r=>{
   const body=r.request().postDataJSON();
   if(body.action==='transfer'){
     if(!lost){reqId=body.requestId;await r.fetch();lost++;return r.abort()}
     assert.equal(body.requestId,reqId);lost++
   }
   return r.continue()
 });
 await click(a,'commit');
 await a.waitForFunction(()=>C.profile.cash===3070);
 assert.equal(lost,2);
 await sync(b,y);
 await b.waitForFunction(()=>C.profile.cash===3330);
 assert.equal((await sum(b)).income,130);assert.equal((await sum(a)).expense,130);
 await open(b,'statement');await snap(b,'transfer-received');
 await a.unroute('**/citizen');
 await open(a,'transfer');await fill(a,99);await click(a,'review');
 await ok(b,'logout');await sync(b,y);await ok(a,'refresh');
 assert.equal(await btn(a,'commit').count(),0);
 await ok(b,'login','海岛邮差',pwd);
 assert.equal((await get(b)).cash,3330);
 await sync(b,y);await sync(a,x);await ok(a,'refresh');
 await ok(a,'act','service',{id:'spa'});
 await open(a,'save');await fill(a,400);await submit(a);
 const p=await get(a),t=p.terms[0];
 assert.equal(t.interest,3);
 await a.evaluate(()=>{const old=Date.now;Date.now=()=>old()+3600000});
 assert.equal((await call(a,'act','termRedeem',{revision:p.revision,id:t.id})).code,'EARLY');
 // Both transport attempts fail after commit. Only an explicit retry
 // with that same request ID may acknowledge the original transfer.
 await sync(b,y);await sync(a,x);await ok(a,'refresh');
 await open(a,'transfer');await fill(a,17);await click(a,'review');
 const ids=[];
 await a.route('**/citizen',async r=>{
   const body=r.request().postDataJSON();
   if(body.action==='transfer'){
     ids.push(body.requestId);
     if(ids.length<=2){await r.fetch();return r.abort()}
   }
   return r.continue()
 });
 await click(a,'commit');
 await a.getByRole('button',{name:'按原编号重试'}).waitFor();
 await click(a,'commit');await a.waitForFunction(()=>C.profile.cash===2985);
 assert.equal(ids.length,3);assert.equal(new Set(ids).size,1);
 await ok(b,'refresh');assert.equal((await get(b)).cash,3347);
 await a.close();await b.close();
 console.log('通过 localhost 实际双席、同伴离线与换号、丢失回执后同号重试、收款侧同步、时间权威、移动包隐私')
}
(async()=>{
 try{
   make();
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,channel:!process.env.CHROME_BIN&&process.platform==='darwin'?'chrome':undefined,args:['--disable-background-networking','--no-first-run']});
   await solo();await dual();
   assert.deepEqual(failures,[])
 }finally{
   if(browser)await browser.close();
   if(host&&host.exitCode===null)host.kill('SIGTERM');
   fs.rmSync(root,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e.stack,failures);process.exitCode=1});
