'use strict';
// Offline address book. No network access or profile changes.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const book=path.resolve(__dirname,'../../实机预览/00_10.4_城市手册.html');
const out=path.resolve(process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'city-album104-')));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 let browser;const errors=[];
 try{
   browser=await require('./launchCheck10.cjs')(chromium,{headless:true,
    executablePath:process.env.CHROME_BIN,channel:!process.env.CHROME_BIN&&process.platform==='darwin'?'chrome':undefined,
    args:['--disable-background-networking','--disable-component-update']});
   for(const [width,height]of [[1440,920],[1024,768],[844,390],[390,844],[320,640]]){
      const p=await browser.newPage({viewport:{width,height},hasTouch:width<981,offline:true});
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(8000);
      await p.goto(pathToFileURL(book).href);
      const snap=name=>p.screenshot({path:path.join(out,name+width+'.jpg'),quality:92});
      await p.locator('#rail button').first().waitFor({state:'attached'});
      await p.waitForFunction(()=>document.getElementById('picture').naturalWidth>640);
      const summary=await p.evaluate(()=>({
       pages:pictures.length,entries:book.length,levels:book.reduce((a,v)=>a+v[5].length,0),
       unique:new Set(book.map(e=>e[0])).size,personal:book.some(v=>v[1]===8),wide:document.documentElement.scrollWidth,
       broken:pictures.filter(([src,id,n])=>!src.startsWith('data:image/jpeg;base64,')||!entries.has(id)||n&&!entries.get(id)[5].some(f=>f[0]===n)).length
      }));
      assert.deepEqual(summary,{pages:60,entries:1256,levels:3841,unique:1256,personal:false,wide:width,broken:0});await snap('index');
      const click=s=>width<981?p.locator(s).first().tap():p.locator(s).first().click();
      await click('#next');assert.match(await p.innerText('#counter'),/^02/);await click('#prev');
      await click('#large');await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>document.getElementById('poster').naturalWidth>640);
      await click('#dismiss');
      for(let j=0;j<60;j++){
        await p.evaluate(i=>{openPage(i);return document.getElementById('picture').decode()},j);
        if(j<24){
          await p.evaluate(async()=>{
              const s=document.getElementById('wipe');s.value=51;s.dispatchEvent(new Event('input'));
              await document.getElementById('prior').decode()
          });
          assert(await p.evaluate(()=>!$('divide').hidden&&$('prior').naturalWidth===$('picture').naturalWidth&&$('prior').naturalHeight===$('picture').naturalHeight));
          if(!j)await snap('compare')
        }else assert(await p.locator('#compareBar').isHidden());
        const q=await p.locator('#go').getAttribute('href');assert(q.startsWith('../双莓岛_一起度假.html#city='));
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,'photo '+j)
      }
      for(const [test,amount] of [['风织原野 B馆 二楼 内街',20],['风织原野 B馆 2F 中庭',3],['风织原野 B馆 2F 牧场乳坊 3号亭',1]]){
         await p.fill('#find',test);
         const a=p.locator('.storeList a');assert.equal(await a.count(),amount,test);
         assert.match(await a.first().getAttribute('href'),/floor=2&wing=B&shop=/)
      }
      await p.fill('#find','风织原野 B馆 2F 原麦长棍');
      assert(await p.getByText('麦穗烘焙',{exact:false}).count()>0);
      await p.fill('#find','风织原野 B1');assert.equal(await p.locator('.entry').count(),2);
      await p.fill('#find','蓝礁 25F');await p.locator('#result details').first().waitFor({state:'attached'});
      await click('#result details summary');assert(await p.locator('#result a[href*="floor=25"]').count()>=2);
      await p.fill('#find','分行');assert.equal(await p.locator('.entry').count(),2);
      await p.fill('#find','购房中心');assert.equal(await p.locator('.entry').count(),1);
      await p.fill('#find','<b>');assert.equal(await p.locator('.entry').count(),0);await click('#clear');
      await p.selectOption('#type','1');assert.equal(await p.locator('.entry').count(),4);
      await p.locator('#addresses').scrollIntoViewIfNeeded();await snap('search');
      await click('#clear');await click('#pageNext');assert.match(await p.innerText('#current'),/^2 /);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      if(!process.env.SKIP_VIDEO){
        await click('#movie');await p.waitForFunction(()=>document.querySelector('video').currentTime>.14);
        assert(await p.evaluate(()=>{const v=document.querySelector('video');return v.duration>40&&v.videoWidth>=1280&&v.videoHeight>=720}));
        await click('#dismiss');assert(await p.evaluate(()=>document.querySelector('video').paused))
      }
      console.log('通过',width,height,summary.entries,summary.levels);await p.close()
   }
   assert.deepEqual(errors,[])
 }finally{await browser?.close()}
})().catch(e=>{console.log(e.stack);process.exitCode=1});
