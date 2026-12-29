const fs=require('fs'),{chromium}=require(require.resolve('playwright',{paths:[__dirname,require('path').resolve(__dirname,'../光照工具')]})),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const dir=process.env.OUT||fs.mkdtempSync(require('path').join(require('os').tmpdir(),'twin-travel-'));fs.mkdirSync(dir,{recursive:true});
const room=spawn(process.env.PYTHON||'python3',['-B',require('path').join(__dirname,'本机房间.py')]);
const roomClosed=new Promise(resolve=>room.once('close',resolve));
const ready=new Promise((resolve,reject)=>{
 let s='';room.stdout.on('data',v=>{s+=v;let m=s.match(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//);if(m)resolve(m[0])});
 room.on('error',reject);room.on('exit',()=>reject(Error("room quit")));room.stderr.on('data',v=>console.error(v.toString().slice(-300)))
});
(async()=>{
 let b,a,d,errs=[],pack=new Map(),phase='room',client='desktop';
 const time=ms=>a.waitForTimeout(ms),data=p=>pack.get(p)?.peer?.trip||{},t=p=>p===a?'desk':'phone';
 const screen=async(p,n)=>p.screenshot({path:dir+'/'+n+'_'+t(p)+'.jpg',quality:93,timeout:11500});
 const until=async(pred,wait=9500)=>{let s=Date.now();while(Date.now()-s<wait){if(pred())return;await time(42)}
   throw Error('未达到预期 '+pred+' '+JSON.stringify([data(a),data(d)]))};
 const btn=(p,sel)=>(client=t(p),p===d?p.locator(sel).tap():p.locator(sel).click());
 const session=(p,k)=>btn(p,'[data-key="'+k+'"]');
 const next=(p,i)=>btn(p,'#choice'+i);
 const joined=async(k,delay=0)=>{await until(()=>data(d).kind===k);await time(delay+297);await btn(d,'#help');await btn(d,'[data-command=outing]');await btn(d,'#joinNow');await until(()=>data(a).kind===k&&data(a).id===data(d).id);console.log('joined',k,data(a).id)};
 const exit=async pg=>{if(await pg.locator('#exitTrip').isVisible())await btn(pg,'#exitTrip')};
 const reset=async()=>{await exit(a);await exit(d);await until(()=>!data(a).kind&&!data(d).kind);await time(180)};


 try{
  let url=await ready;
  b=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  a=await b.newPage({viewport:{width:1216,height:736}});
  d=await b.newPage({viewport:{width:866,height:414},hasTouch:true,isMobile:true});
  for(let p of [a,d]){
    p.setDefaultTimeout(46000);
    // Both isolated clients share one physical GPU. Select the same light
    // preset used below before the first shader compilation as well.
    await p.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
    client=t(p);
    p.on('response',r=>{if(r.url().endsWith('/sync'))r.json().then(msg=>pack.set(p,msg)).catch(()=>{})});
    p.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败')){errs.push(m.text().slice(-281));console.log(errs.at(-1))}});
    p.on('pageerror',m=>{errs.push(m.stack.slice(-347));console.log(m.message)});
    await p.goto(url,{timeout:65000});await p.waitForSelector('body[data-ready]');await p.waitForFunction(()=>['邀请同伴','双人在线'].includes(document.querySelector('#net').textContent),null,{polling:80,timeout:62000});
    await btn(p,'#help');await btn(p,'[data-command=camera]');await btn(p,'[data-fx=light]');await btn(p,'#viewBack')
  }
  await until(()=>pack.get(d)?.seat===1&&pack.get(a)?.peer);console.log('两人进入, 起点',pack.get(a).peer.x,pack.get(d).peer.x);await time(437);
  const list=[];
  const go=async(id,term)=>{
     await btn(a,'#radar');
     await a.locator('#seek9').fill(term);
     await btn(a,'[data-place="'+id+'"]');
     await btn(a,'#tryHere');
  };
  const step=async(k,wait=1420)=>{
     phase=k;
     await joined(k);await time(wait);
     let self=data(d),other=data(a);
     assert.equal(other.kind,k);assert.equal(self.kind,k);
     assert.equal(self.id,other.id);
     if(self.from!==undefined){assert.equal(other.from,self.from);assert.equal(other.to,self.to)}
     if(self.slot!==undefined)assert.equal(other.slot,self.slot);
     list.push([k,self.from,self.to,self.slot]);
     console.log('共同活动',k,self.from,self.to,self.slot);
  };
  const enabled=k=>!process.env.ONLY||process.env.ONLY.split(',').includes(k);
  if(enabled('airportRail')){
    await go('airportRailCity','机场快线');await step('airportRail');
    await session(a,'KeyE');await time(4374);
    await session(a,'KeyE');await until(()=>data(d).gear===1&&data(a).gear===1,13000);
    await until(()=>data(a).age>19&&data(d).age>19,10438);
    assert(Math.abs(data(a).age-data(d).age)<4.24);
    await screen(a,'express');await screen(d,'express');await reset()
  }
  if(enabled('riverRide10')){
    await go('riverMarket10','银帆观光线');await next(a,1);await step('riverRide10',520);
    assert.equal(data(d).from,0);assert.equal(data(d).to,2);
    await session(a,'KeyF');await until(()=>data(a).rate===2&&data(d).rate===2,12000);
    await until(()=>data(d).ready&&data(a).ready,54500);await time(2356);
    await session(a,'KeyC');await session(d,'KeyC');await session(d,'KeyC');
    await until(()=>pack.get(d).peer.x>1043&&pack.get(d).peer.x<1212,93000);
    await screen(d,'silver');await screen(a,'silver');
    assert.equal(data(a).slot,data(d).slot);
    assert(Math.abs(data(a).age-data(d).age)<3.1);
    assert(pack.get(d).peer.y>8.34);
    await until(()=>!data(d).kind&&!data(a).kind,82000);
    for(const p of [a,d])assert(Math.hypot(pack.get(p).peer.x-1304.958,pack.get(p).peer.z+179.57)<4);
    console.log('银帆大桥 · 两人同车抵达晴川东街')
  }
  if(enabled('coastRide10')){
    await go('coastAirport10','海风号');await next(a,1);await step('coastRide10',574);
    assert.equal(data(d).from,0);assert.equal(data(d).to,2);
    await session(a,'KeyF');await until(()=>data(a).rate===2&&data(d).rate===2,12000);
    await until(()=>data(d).ready&&data(a).ready,57000);await time(2784);
    assert.equal(data(a).slot,data(d).slot);
    const error=Math.abs(data(a).age-data(d).age);
    assert(error<3.3);
    await session(d,'KeyC');await session(a,'KeyC');await session(a,'KeyC');await time(644);
    await screen(a,'coast');await screen(d,'coast');
    await session(a,'KeyE');await until(()=>data(a).to===1&&data(d).to===1,12500);
    await until(()=>!data(d).kind&&!data(a).kind,112000);
    for(const p of [a,d]){
       const peer=pack.get(p).peer;
       // The new rotary displaced the former in-road platform. A3
       // southbound now unloads at the west kerb at z=777 m. Check
       // the usable pavement, the alighting span and the raised datum.
       console.log('南屿大学城 · 西站台实测',peer.x,peer.y,peer.z);
       assert(Math.hypot(peer.x-2417.85,peer.z-777)<2.08&&
           peer.x>2416&&peer.x<2419.5&&Math.abs(peer.y-16.734)<.17);
       assert(!/海风号/.test(peer.mode));
    }
    await screen(a,'campus');await screen(d,'campus');
    console.log('海风号 · 共同下车',pack.get(a).peer.x,pack.get(d).peer.x)
  }
  if(enabled('airTour10')){
    await go('airportGate','登机口');await step('airTour10');
    await session(a,'KeyF');await until(()=>data(a).rate===2,12000);
    await session(a,'KeyQ');await until(()=>data(a).hold===1&&data(d).hold===1,13000);
    assert(Math.abs(data(a).age-data(d).age)<.91);
    await session(a,'KeyQ');await until(()=>data(a).hold===0,11000);
    await until(()=>data(a).age>12&&data(d).age>12);
    await session(a,'KeyC');await session(d,'KeyC');await session(d,'KeyC');await time(476);
    await screen(d,'window');await session(a,'KeyC');await session(a,'KeyC');await time(385);
    await screen(a,'cabin');await reset();
    await until(()=>Math.abs(pack.get(a).peer.x-2700)<4&&Math.abs(pack.get(d).peer.x-2700)<4);
  }
  if(enabled('isletFerry10')){
    await go('ferrySouth10','南岸艇埠');await next(a,3);await step('isletFerry10');
    await session(a,'KeyF');await session(d,'KeyC');
    await until(()=>data(a).rate===2&&data(d).rate===2);
    assert.equal(data(a).leg,0);
    await screen(d,'launch');await screen(a,'launch');
    await session(a,'KeyE');await session(d,'KeyE');
    await until(()=>!data(a).kind&&!data(d).kind);
    await until(()=>Math.abs(pack.get(d).peer.z-287)<2&&Math.abs(pack.get(a).peer.z-287)<2);
  }
  if(enabled('greenBus')){
    await go('busGreen0','榕荫里西');await next(a,4);await step('greenBus',1782);
    await until(()=>data(d).ready&&data(a).ready,46700);await time(1719);
    assert.equal(data(a).slot,data(d).slot);
    await screen(d,'T3');await reset();
  }
  if(enabled('townLiner')){
    phase='百川商务区 · 转乘接驳';
    await go('wardriver','百川商务区');
    // Locally featured venues precede the coach on the town directory.
    const transfer=a.locator('.outingRows button').filter({hasText:'城际观光接驳'});
    await transfer.waitFor({state:'visible',timeout:12500});
    assert.equal(await transfer.count(),1);
    await transfer.click();
    const firstLine=a.locator('.outingRows button').filter({hasText:/步行至站台|本站上车/}).first();
    await firstLine.waitFor({state:'visible',timeout:12500});
    await firstLine.click();await step('townLiner',2841);
    await until(()=>data(d).ready&&data(a).ready,68000);await time(1933);
    assert.equal(data(a).slot,data(d).slot);
    await session(a,'KeyC');await session(a,'KeyC');await time(600);
    await screen(a,'city');await screen(d,'city');await reset()
  }
  if(enabled('jet')){
    phase='jet';
    // Use the same street-side start even when running just this phase.
    await btn(a,'#radar');await a.locator('#seek9').fill('百川商务区');
    await btn(a,'[data-place="wardriver"]');await btn(a,'#warp');
    await a.locator('#shade').waitFor({state:'hidden'});
    await a.keyboard.press('KeyF');await time(1280);
    await until(()=>pack.get(d).peer.mode==='飞行翼');
    await btn(d,'#radar');await btn(d,'#joinPeer');
    await until(()=>pack.get(a).peer.mode==='飞行翼');
    await d.locator('.label.friend').filter({hasText:'喷射背包'}).waitFor({state:'attached',timeout:9800});
    // Now the street entrance looks towards the glazed tower. Climb
    // above the tallest roof before testing sustained horizontal speed.
    const floor=pack.get(d).peer.y;
    await a.keyboard.down('ShiftLeft');await a.keyboard.down('Space');
    try{
      await until(()=>pack.get(d).peer.y>floor+199,23000);
      await a.keyboard.up('Space');await a.keyboard.down('KeyW');
      await until(()=>pack.get(d).peer.speed>100,10200);
      const start=pack.get(d).peer;
      await until(()=>{const p=pack.get(d).peer;return Math.hypot(p.x-start.x,p.z-start.z)>148&&p.speed>115},13800);
      console.log('高速越过街区',pack.get(d).peer.speed,'m/s')
    }finally{
      for(const k of ['Space','KeyW','ShiftLeft'])await a.keyboard.up(k)
    }
    await a.keyboard.press('KeyX');await until(()=>pack.get(d).peer.speed<.333,4000);
    console.log('双人飞行与刹车',pack.get(d).peer.y,pack.get(a).peer.y);await screen(a,'jet')
  }
  assert.deepEqual(errs,[]);
  await d.close();await until(()=>!pack.get(a).peer);await a.close();
  console.log('场景与离席通过',JSON.stringify(list))
 }catch(e){
   console.error(phase,client,e.message.slice(-860));
   for(let p of [a,d])if(p&&!p.isClosed())try{await screen(p,'FAIL');console.log((await p.locator('body').innerText()).slice(0,345))}catch{}
   process.exitCode=1
 }finally{
    // Shut down the loopback room independently of the browser. SIGINT
    // lets the Python launcher release its temporary account database.
    if(room.exitCode===null&&room.signalCode===null)room.kill('SIGINT');
    await Promise.all([roomClosed,b?.close()]);
    assert(!b||!b.isConnected(),'浏览器连接仍在使用中')
 }
})().then(()=>{
   console.log('临时房间和浏览器均已关闭');
},e=>{console.error(e);process.exitCode=1})
