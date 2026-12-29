'use strict';
// Live loopback acceptance with separate, ephemeral desktop and touch clients.
// The only data read is the game UI and this test room's own position packets.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const dir=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'moon-couple-'));
fs.mkdirSync(dir,{recursive:true});
const room=spawn(process.env.PYTHON||'python3',['-B',path.join(__dirname,'本机房间.py')]);
const started=new Promise((resolve,reject)=>{
 let buf='';
 room.stdout.on('data',v=>{buf+=v;const x=buf.match(/http:\/\/127\.0\.0\.1:\d+\/[a-zA-Z0-9_-]+\//);if(x)resolve(x[0])});
 room.on('error',reject);room.on('exit',()=>reject(Error('房间提前关闭')));
 room.stderr.on('data',v=>console.error(v.toString().slice(-240)))
});
(async()=>{
 const report={visits:0,postcards:0,poses:0,invitations:0,confirmed:0,replayed:0,rejects:0,albums:0,skew:0,errors:[],cases:[]};
 let browser,phase='双人连接';
 const players=[],latest=[null,null],messages=[null,null];
 const trip=i=>latest[1-i]?.peer?.trip;
 const tap=(i,selector)=>i?players[i].locator(selector).tap():players[i].locator(selector).click();
 const key=(i,k)=>tap(i,'#sessionButtons [data-key="'+k+'"]');
 const expect=async(test,msg,time=27000)=>{
    const start=Date.now();
    while(Date.now()-start<time){
       if(await test())return;
       await players[0].waitForTimeout(69)
    }
    throw Error(msg+' '+JSON.stringify([trip(0),trip(1)]))
 };
 const photo=(i,id)=>players[i].screenshot({path:path.join(dir,id+(i?'-touch.jpg':'-desktop.jpg')),quality:90,timeout:29000});
 const ui=async i=>{
    if(i===1){await tap(i,'#help');await tap(i,'[data-command="outing"]')}
    else await players[i].keyboard.press('y');
    await players[i].locator('#moonDatesLink').waitFor()
 };
 const enter=async(i,id)=>{
    await ui(i);await tap(i,'#moonDatesLink');await tap(i,'[data-dateopen="'+id+'"]');
    await expect(()=>trip(i)?.kind==='moonDate103'&&trip(i).route===id,'没有收到邀请')
 };
 const join=async i=>{
    await ui(i);await tap(i,'#joinNow');
    await expect(()=>trip(0)?.kind==='moonDate103'&&trip(0)?.id===trip(1)?.id,'两人没有使用同一张约会卡');
    report.invitations++
 };
 const exit=async()=>{
    for(let i=0;i<2;i++)if(await players[i].locator('#exitTrip').isVisible())await key(i,'KeyE');
    await expect(()=>!trip(0)?.kind&&!trip(1)?.kind,'退出后仍有标记')
 };
 try{
   const url=await started;
   browser=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||
    (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
   for(let i=0;i<2;i++){
     const p=await browser.newPage(i?{viewport:{width:855,height:414},hasTouch:true,isMobile:true}:{viewport:{width:1152,height:706}});
     players.push(p);
     await p.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
     p.setDefaultTimeout(46000);
     p.on('response',r=>{if(r.url().endsWith('/sync'))r.json().then(msg=>{latest[i]=msg;messages[i]=Date.now()}).catch(()=>{})});
     p.on('pageerror',e=>report.errors.push(String(e.message).slice(0,276)));
     p.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败'))report.errors.push(m.text().slice(-230))});
     await p.goto(url,{waitUntil:'commit',timeout:130000});
     await p.waitForFunction(()=>document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:165000});
     assert.deepEqual(report.errors,[]);
     await expect(()=>latest[i]?.seat===i,'座位分配');
     console.log('已连接',i)
   }
   await expect(()=>latest[0].peer&&latest[1].peer,'缺少同伴');
   for(let id of [1,3,4,2]){
     if(id===3)await players[1].setViewportSize({width:407,height:843});
     if(id===4)await players[1].setViewportSize({width:855,height:414});
     phase='约会 '+id;
     const host=[1,4].includes(id)?0:1,guest=1-host;
     await enter(host,id);
     const ticket=trip(host).id;
     await key(host,'KeyD');await key(host,'KeyR');
     await expect(()=>!!trip(host).ready,'发起方确认');
     assert(!trip(host).start);report.rejects++;
     await join(guest);
     await key(guest,'KeyD');await key(guest,'KeyD');await key(guest,'KeyR');
     await expect(()=>trip(host)?.start>0&&trip(guest)?.start>0,'无法共同揭晓');
     const A=trip(0),B=trip(1);
     assert.equal(A.id,ticket);assert.equal(A.host,host);
     assert.equal(B.id,ticket);assert.equal(A.route,B.route);assert.equal(A.cycle,B.cycle);
     assert.equal(A.choice,host===0?1:2);assert.equal(B.choice,host===1?2:3);
     const skew=Math.abs(A.start-B.start);assert(skew<.001);
     report.skew=Math.max(report.skew,skew);report.confirmed++;
     await key(guest,'KeyC');
     await key(guest,'KeyF');
     await expect(()=>trip(guest)?.gear===1&&trip(host)?.gear===1,'牵手动作同步');report.poses++;
     await players[0].waitForTimeout(2219);
     await photo(host,'arrive'+id);
     await key(guest,'Space');
     if(id===3){
        await key(host,'Space');
        await players[host].waitForFunction(()=>{
           const p=JSON.parse(localStorage.getItem('twinberry.journal8')||'{}');
           return p.photos?.[0]?.name?.includes('花的回信')
        });
        report.portrait=await players[host].evaluate(async()=>{
          const i=new Image();i.src=JSON.parse(localStorage.getItem('twinberry.journal8')).photos[0].jpg;await i.decode();
          return [i.naturalWidth,i.naturalHeight]
        });
        assert(Math.abs(report.portrait[0]/report.portrait[1]-407/843)<.018)
     }
     await expect(async()=>await players[0].locator('#sessionData').innerText()===await players[1].locator('#sessionData').innerText()&&
                    (await players[0].locator('#sessionHint').innerText()).includes('合影'),'未走到同一结尾',48000);
     const title=await players[0].locator('#sessionData').innerText();
     await key(host,'KeyF');
     await expect(()=>trip(guest)?.gear===2&&trip(host)?.gear===2,'挥手动作同步');report.poses++;
     await players[host].waitForTimeout(633);
     await photo(guest,'ending'+id);
     report.cases.push({id,host,skew,title});
     if(id===1){
        await key(guest,'KeyR');await expect(()=>trip(host)?.cycle===1&&trip(guest)?.cycle===1&&!trip(host)?.ready&&!trip(guest)?.ready,'再次选择未同步');
        await expect(()=>!trip(host)?.revision&&!trip(guest)?.revision&&!trip(host)?.gear&&!trip(guest)?.gear,'清空上轮动作');
        report.replayed++
     }
     await exit();report.visits++;console.log('双人通过',id,host,title)
   }
   for(let i=0;i<2;i++){
      phase='来信与纪念册 '+i;
      await ui(i);await tap(i,'#moonDatesLink');await photo(i,'journal');await tap(i,'#dateLetter');
      assert.equal(await players[i].locator('.berryLetter li').count(),4);await photo(i,'letter');
      await tap(i,'#dateCompose');
      const p=players[i],ready=()=>p.waitForFunction(()=>document.querySelector('#datePreview canvas')&&document.querySelector('#dateSaveCard')?.disabled===false);
      await ready();
      const checkCard=async name=>{
         const file=p.waitForEvent('download');
         await tap(i,'#dateSaveCard');
         const d=await file;assert(d.suggestedFilename().endsWith('.png'));
         const target=path.join(dir,'postcard'+i+name+'.png');
         await d.saveAs(target);
         const buf=fs.readFileSync(target);
         assert(buf.length>61000&&buf.readUInt32BE(0)===0x89504E47);
         assert([1380,1900].includes(buf.readUInt32BE(16)));
         report.postcards++
      };
      await checkCard('-photo');
      await tap(i,'#datePrevCard');await ready();
      assert((await p.locator('#datePrintInfo').innerText()).includes('潮纹版画馆'));
      await checkCard('-plate');await photo(i,'printpage');
      await tap(i,'#dateReturnLetter');
      await tap(i,'#datePhotos');assert((await players[i].locator('[data-image]').count())>=2);
      await tap(i,'#close');report.albums++
   }
   phase='同伴离开';
   await enter(0,1);await join(1);await key(0,'KeyE');
   await expect(()=>!trip(0)&&!trip(1),'单方退出后未收场');
   assert(!await players[1].locator('#exitTrip').isVisible());
   assert.deepEqual(report.errors,[]);
   console.log('双莓约会通过',JSON.stringify(report))
 }catch(e){
   report.errors.push([phase,e.message.slice(0,495)]);
   console.error(phase,e.stack?.slice(0,714));
   for(let i=0;i<players.length;i++)try{await photo(i,'error');console.error((await players[i].locator('body').innerText()).slice(-378))}catch{}
   process.exitCode=1
 }finally{
   fs.writeFileSync(path.join(dir,'dates.json'),JSON.stringify(report,null,1));
   if(browser)await browser.close();
   room.kill()
 }
})()
