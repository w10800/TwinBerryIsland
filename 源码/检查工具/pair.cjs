const fs=require('fs'),{chromium}=require(require.resolve('playwright',{paths:[__dirname,require('path').resolve(__dirname,'../光照工具')]})),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const dir=process.env.OUT||fs.mkdtempSync(require('path').join(require('os').tmpdir(),'berry-duo9-'));fs.mkdirSync(dir,{recursive:true});
const room=spawn(process.env.PYTHON||'python3',['-B',require('path').join(__dirname,'本机房间.py')]);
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
 const trip=async(p,k,i,sub)=>{phase=k;await btn(p,'#help');await btn(p,'[data-command=outing]');await btn(p,'[data-trip='+k+']');await btn(p,'#tripDo');if(i!==undefined)await next(p,i);if(sub!==undefined)await next(p,sub)};
 const joined=async(k,delay=0)=>{await until(()=>data(d).kind===k);await time(delay+297);await btn(d,'#help');await btn(d,'[data-command=outing]');await btn(d,'#joinNow');await until(()=>data(a).kind===k&&data(a).id===data(d).id);console.log('joined',k,data(a).id)};
 const exit=async pg=>{if(await pg.locator('#exitTrip').isVisible())await btn(pg,'#exitTrip')};
 const reset=async()=>{await exit(a);await exit(d);await until(()=>!data(a).kind&&!data(d).kind);await time(180)};
 
 const badge=(p)=>p.locator('#journalCount').innerText();
 try{
  let url=await ready;
  b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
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
    // The first client is already rendering when the second compiles.
    // Wait for the actual ready flag after the document commits. Normal
    // input, network and activity deadlines stay unchanged.
    const began=Date.now();
    await p.goto(url,{timeout:165000,waitUntil:'commit'});
    await p.waitForSelector('body[data-ready=true]',{timeout:200000});
    console.log('游戏就绪',client,Date.now()-began,'ms');
    await p.waitForFunction(()=>['邀请同伴','双人在线'].includes(document.querySelector('#net').textContent),null,{polling:80,timeout:62000});
    await btn(p,'#help');await btn(p,'[data-command=camera]');await btn(p,'[data-fx=light]');await btn(p,'#viewBack')
  }
  await until(()=>pack.get(d)?.seat===1&&pack.get(a)?.peer);console.log('两人进入, 起点',pack.get(a).peer.x,pack.get(d).peer.x);await time(437);
  let enabled=phase=>(!process.env.ONLY||process.env.ONLY.split(',').includes(phase));
  if(process.env.ONLY&&enabled('city104')){
    phase='city104';await require('./cityPair104.cjs')({a,d,btn,screen,until,time,data,pack,session})
  }
  if(enabled('cable')){
    await trip(a,'cable');await joined('cable');
    // Sample both peers during travel. Saving large screenshots can take
    // longer than the remaining ride on a busy graphics device.
    await until(()=>data(a).u>.16&&data(d).u>.16);
    console.log('缆车同步',data(a).u,data(d).u);
    assert(Math.abs(data(a).u-data(d).u)<.064);
    await Promise.all([screen(a,'tram'),screen(d,'tram')]);
    await session(a,'KeyE');await session(d,'KeyE');await reset();assert(Math.abs(pack.get(d).peer.y-44)<.2);console.log('缆车到站',pack.get(a).peer.y,pack.get(d).peer.y)
  }
  if(enabled('hall')){
    await trip(a,'hall');await joined('hall');await session(d,'KeyD');await session(a,'KeyA');await time(495);
    console.log('两人在桌上选点',data(d).pick,data(a).pick);await screen(a,'map');await session(a,'KeyE');await time(1011);await reset()
  }
  if(enabled('wheel')){
    await trip(a,'wheel');await joined('wheel');await session(d,'KeyE');await session(a,'KeyR');
    await until(()=>data(a).age>59.9&&data(d).age>59.9);console.log('轮顶差',Math.abs(data(a).age-data(d).age));await session(a,'KeyF');await until(()=>data(d).toast>0);
    await time(1081);await screen(a,'toast');await time(1897);
    await session(a,'Space');await time(1254);
    await screen(a,'wheel');await screen(d,'wheel');
    await until(()=>!!data(a).start&&data(d).age>67.5);
    await a.waitForFunction(()=>JSON.parse(localStorage.getItem('twinberry.journal8')||'{}').photos?.some(item=>item.name==='月牙湾合影'));
    await d.waitForFunction(()=>JSON.parse(localStorage.getItem('twinberry.journal8')||'{}').photos?.some(item=>item.name==='月牙湾合影'));
    await reset()
  }
  if(enabled('race')){
    await trip(a,'race',0);await joined('race');await session(d,'KeyQ');await until(()=>data(a).index!==data(d).index);await time(4682);
    await screen(a,'race');await screen(d,'race');
    await until(()=>data(d).done&&data(a).done,77000);console.log('分线成绩',data(d).time,data(a).time);await screen(a,'race_end');await reset()
  }
  if(enabled('peak')){
    await trip(a,'peak',0);await joined('peak');await session(d,'KeyE');await until(()=>data(a).sign===1);
    await session(a,'KeyQ');await until(()=>data(a).driver===1&&data(d).driver===1);await screen(d,'star');
    await d.keyboard.down('KeyD');await time(401);await d.keyboard.up('KeyD');await until(()=>data(d).yaw>16);
    for(let [i,[az,alt]] of [[26,34],[67,49],[104,30]].entries()){
       const t0=Date.now();let n=0;
       while(Date.now()-t0<17500&&data(a).index===i){
        const target=data(a);let x=az-target.yaw,y=alt-target.tilt;
        if(Math.hypot(x,y)<5.42){await session(d,'KeyE');await until(()=>data(a).index>i,5300);break}
        const code=Math.abs(x)>Math.abs(y)?x>0?'KeyD':'KeyA':y>0?'KeyW':'KeyS';
        await d.keyboard.down(code);await time(Math.min(1012,Math.max(45,Math.max(Math.abs(x),Math.abs(y))*37.163)));await d.keyboard.up(code);await time(243);n++;
       }
       console.log('定位星',i+1,data(d).index,data(a).index,n);assert(data(a).index>i)
    }
    await until(()=>data(a).done&&data(d).done);await screen(a,'star_end');await reset()
  }
  if(enabled('coral')){
    await trip(a,'coral');await joined('coral');await session(a,'KeyQ');await session(a,'KeyE');await until(()=>data(a).found===1&&data(d).found===1);await screen(d,'reef');
    await session(d,'KeyC');await time(386);
    for(let i=0;i<3;i++)await session(d,'KeyQ');await session(d,'KeyE');await until(()=>data(a).found===3&&data(d).found===3);
    for(let i=0;i<2;i++)await session(a,'KeyQ');await session(a,'KeyE');await until(()=>data(a).found===7&&data(d).found===7);
    if(!data(a).mode)await session(d,'KeyC');await screen(d,'reef_fish');await session(d,'KeyE');await until(()=>data(a).done&&data(d).done);await reset()
  }
  if(enabled('lodge')){
    await trip(a,'lodge',2,0);await until(()=>data(d).kind==='home'&&data(d).room===3);await time(505);
    console.log('房间状态',data(d));assert(data(d).lock===1);await btn(d,'#radar');await btn(d,'#joinPeer');assert((await d.locator('#moveError').innerText()).includes('锁'));await btn(d,'#close');
    await btn(a,'#action');await next(a,6);await until(()=>!!data(d).invite);await joined('home');
    await btn(d,'#action');await next(d,1);await until(()=>data(a).curtain&&data(d).curtain);
    await btn(a,'#action');await next(a,0);await next(a,3);await until(()=>data(a).lamp===3);
    await time(741);await screen(a,'room');await screen(d,'room');
    await btn(a,'#action');await next(a,0);await next(a,2);await until(()=>data(a).lamp===2);
    await btn(a,'#action');await next(a,2);await time(1350);await screen(a,'projection');await session(a,'KeyE');await time(273);
    for(let p of [a,d]){await btn(p,'#help');await btn(p,'[data-command=outing]');await btn(p,'[data-trip=cable]');await btn(p,'#tripWarp')}
    await reset()
  }
  if(enabled('cave')){
    await trip(a,'cave',0);await joined('cave');await session(d,'KeyQ');await until(()=>data(d).driver===1&&data(a).driver===1);
    await time(1198);await screen(a,'river');await screen(d,'river');
    for(let [d0,k] of [[7.024,1],[23.05,3],[39,7]]){
      await d.keyboard.down('Space');await until(()=>data(a).d>=d0,23500);await d.keyboard.up('Space');await time(314);await session(a,'KeyE');await until(()=>data(d).mark===k&&data(a).mark===k);console.log('点亮',k,data(d).d)
    }
    await until(()=>data(a).d>=48.15,18700);await session(d,'KeyE');await d.keyboard.down('Space');await until(()=>data(a).mode===1,16000);await d.keyboard.up('Space');await time(2850);await screen(a,'window');await session(a,'KeyE');await until(()=>data(d).photo>0);await reset()
  }
  console.log('本轮两人手记',await badge(a),await badge(d),'错误',errs.length);assert.equal(errs.length,0);
  if(!process.env.ONLY){assert.equal(await badge(a),'8/8');assert.equal(await badge(d),'8/8');await btn(a,'#help');await btn(a,'[data-command=outing]');await btn(a,'#tripAlbum');await screen(a,'album');await btn(a,'#close')}
  await d.close();await until(()=>!pack.get(a).peer);await a.close()
 }catch(e){
   console.error(phase,client,e.message.slice(-860));
   for(let p of [a,d])if(p&&!p.isClosed())try{await screen(p,'FAIL');console.log((await p.locator('body').innerText()).slice(0,345))}catch{}
   process.exitCode=1
 }finally{if(b)await b.close();room.kill()}
})()

