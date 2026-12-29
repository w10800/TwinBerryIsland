'use strict';
// Black-box check. Real game pages, two browser profiles, one disposable
// loopback room, no in-page hooks, room data or account from the user.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const {randomBytes}=require('node:crypto');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const launch=require('./launchCheck10.cjs');
const folder=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'berry-closet-pair-'));
fs.mkdirSync(folder,{recursive:true});
const server=spawn(process.env.PYTHON||'python3',['-B',path.join(__dirname,'本机房间.py')]);
const room=new Promise((resolve,reject)=>{
  let text='';
  server.stdout.on('data',v=>{
    text+=v;const match=text.match(/http:\/\/127\.0\.0\.1:\d+\/[\w-]+\//);if(match)resolve(match[0])
  });
  server.on('error',reject);server.on('exit',()=>reject(Error('房间未能启动')))
});
let browser,desk,phone;
const latest=new Map(),count=new Map(),errors=[];
const press=(p,q)=>p===phone?p.locator(q).first().tap():p.locator(q).first().click();
const shot=(p,id)=>p.screenshot({path:path.join(folder,id+'.jpg'),quality:96});
const save=p=>press(p,'#save103');
async function sync(p,pred){
 const end=Date.now()+18000;
 while(Date.now()<end){
   const peer=latest.get(p)?.peer;
   if(peer&&pred(peer.appearance,peer.outfit))return peer.appearance;
   await p.waitForTimeout(120)
 }
 throw Error('外观未同步 '+JSON.stringify(latest.get(p)?.peer?.appearance))
}
async function preview(p,model){
 await press(p,'#pilotBag');await press(p,'#looksBag103');
 await p.waitForFunction(()=>document.getElementById('portraitView103')?.height>155);
 await press(p,'[data-slot=model][data-id='+model+']')
}
async function account(p,register,password){
 await press(p,'#civil');await press(p,'[data-tab9=profile]');
 if(register)await press(p,'#pickRegister');
 await p.locator('#resident9').fill('椰青测试');
 await p.locator('#secret9').fill(password);
 await press(p,'#auth9');await p.waitForSelector('#logout9');await press(p,'#close')
}
(async()=>{
 try{
   const url=await room;
   browser=await launch(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
      args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
   desk=await browser.newPage({viewport:{width:1130,height:705}});
   phone=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
   for(const p of [desk,phone]){
     p.setDefaultTimeout(69000);
     await p.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
     p.on('pageerror',e=>errors.push(e.message));
     p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))});
     p.on('response',r=>{if(r.url().endsWith('/sync'))r.json().then(j=>{
        latest.set(p,j);count.set(p,(count.get(p)||0)+1)
     }).catch(()=>{})});
     await p.goto(url,{timeout:130000});await p.waitForSelector('body[data-ready=true]',{timeout:131000});
     console.log(p===desk?'桌面已入岛':'触屏已入岛')
   }
   await sync(phone,v=>v&&Object.keys(v).length===0);await sync(desk,v=>v&&Object.keys(v).length===0);
   const password=randomBytes(16).toString('hex');
   await preview(desk,'blue');await press(desk,'[data-panel="1"]');
   await press(desk,'[data-id=hazel]');await press(desk,'[data-id=round]');
   const start=count.get(phone);
   await sync(phone,v=>count.get(phone)>=start+3&&Object.keys(v).length===0);
   await shot(desk,'01-preview');await save(desk);
   const first=await sync(phone,(v,n)=>v?.model==='blue'&&v.face==='round'&&v.eyes==='hazel'&&!n);
   await press(desk,'#close');
   await preview(phone,'blue');await press(phone,'[data-panel="3"]');
   await press(phone,'[data-id=tee]');await press(phone,'[data-id=pine]');await press(phone,'[data-id=skirt]');
   await shot(phone,'02-mix');await save(phone);
   const second=await sync(desk,v=>v?.model==='blue'&&v.fabric==='pine'&&v.bottom==='skirt');
   assert.notDeepEqual(first,second);
   await press(phone,'#close');
   await account(desk,true,password);
   assert.deepEqual(await sync(phone,v=>v?.model==='blue'),first);
   await press(desk,'#civil');await press(desk,'[data-tab9=profile]');await press(desk,'#logout9');
   await desk.waitForSelector('#auth9');await press(desk,'#close');
   await sync(phone,v=>v&&Object.keys(v).length===0);
   await account(desk,false,password);
   assert.deepEqual(await sync(phone,v=>v?.eyes==='hazel'),first);
   assert.deepEqual(latest.get(desk).peer.appearance,second);
   await preview(desk,'red');await press(desk,'[data-panel="4"]');
   await press(desk,'[data-print=grove]');assert(await desk.locator('#save103').isDisabled());
   await press(desk,'#cancel103');await press(desk,'#close');await desk.waitForTimeout(872);
   assert.deepEqual(latest.get(phone).peer.appearance,first);assert.equal(latest.get(phone).peer.outfit,0);
   await shot(desk,'03-peer');await shot(phone,'04-peer');
   assert.deepEqual(errors,[]);
   console.log('通过 双端同款独立搭配、试穿不外发、未购不可穿、换装保存、游客注册、登出与重登、席位互见')
 }catch(e){
   for(const p of [desk,phone])if(p)await shot(p,p===desk?'err-desk':'err-phone').catch(()=>{});
   console.error(errors.slice(0,3));throw e
 }finally{if(browser)await browser.close();server.kill('SIGTERM')}
})().catch(e=>{console.error(e);process.exitCode=1})
