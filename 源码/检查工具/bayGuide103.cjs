'use strict';
// Drive the final HTML with a fresh profile. Use actual tap/keyboard
// commands and the public gallery links. Never log in or write a room file.
const path=require('path'),fs=require('fs'),os=require('os'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const out=path.resolve(process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'bay-visits-')));
fs.mkdirSync(out,{recursive:true});
const url=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
(async()=>{
 const b=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||
   (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run']});
 const report={pages:0,regions:0,links:0,failures:[]};
 try{
   for(let touch of [false,true]){
      const p=await b.newPage({viewport:touch?{width:403,height:850}:{width:1394,height:840},isMobile:touch,hasTouch:touch,offline:true});
      const click=sel=>touch?p.locator(sel).first().tap():p.locator(sel).first().click();
      const ui=async()=>{if(touch){await click('#help');await click('[data-command="outing"]')}else await p.keyboard.press('y')};
      const snap=async label=>{await p.waitForTimeout(456);await p.screenshot({path:path.join(out,label+'.jpg'),quality:91})};
      p.setDefaultTimeout(39000);
      p.on('pageerror',e=>report.failures.push(e.message.slice(0,200)));
      p.on('console',m=>{if(m.type()==='error')report.failures.push(m.text().slice(-225))});
      await p.addInitScript(()=>localStorage.setItem('isles.graphics.v8','light'));
      try{
         // Both pages begin at a floor in the catalogue, the second on
         // a room for which the guest holds no key.
         const key=touch?'floor128-crescent-05':'floor056-sail10-25';
         await p.goto(url+'#bay='+key,{waitUntil:'commit',timeout:165000});
         await p.waitForFunction(()=>document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:185000});
         assert.deepEqual(report.failures,[]);
         await p.waitForFunction(str=>document.getElementById('location').innerText.includes(str),touch?'湾心酒店':'风帆会馆');
         report.links++;
         const sizes=touch?[['phone',403,850],['landscape',884,412]]:[['desktop',1394,840]];
         for(const [label,width,height] of sizes){
            await p.setViewportSize({width,height});
            await ui();await snap(label+'-trip');
            await click('#visitBayLink');await snap(label+'-guide');
            assert.equal(await p.locator('#baySections button').count(),7);
            for(const tab of ['南口双埠','岚湾里','月牙湾']){
               await click('[data-region="'+tab+'"]');report.regions++
            }
            await p.locator('#bayFind').fill('501');
            if(touch)await p.locator('#bayFind').blur();
            await snap(label+'-rooms');
            const target=p.locator('[data-bay-floor="floor128-crescent-05"]');
            assert(await target.isVisible()&&/去前台/.test(await target.innerText()));
            const checks=await p.evaluate(()=>{
               const s=document.querySelector('#sheet'),box=s.getBoundingClientRect();
               return [s.clientWidth,s.scrollWidth,box.left,box.right]
            });
            assert(checks[0]+1>=checks[1]&&checks[2]>=-.5&&checks[3]<=width+.5,'目录宽度 '+checks);
            await p.locator('#bayFind').fill('没有这一层');assert(await p.locator('#bayVenue').innerText()==='没有找到这个地点');
            await click('#bayAll');await click('[data-region="岚湾里"]');await click('[data-venue="paper10"]');
            assert.equal(await p.locator('#bayStops button').count(),18);
            await click('[data-bay-floor="floor085-paper10-18"]');
            await p.waitForFunction(()=>document.querySelector('#location').innerText.includes('山海书局'));
            await snap(label+'-roof');report.pages++;
            await ui();await click('#moonDatesLink');await snap(label+'-dates');
            await click('#close');
            await ui();await click('#roadsLink103');
            assert.equal(await p.locator('#roadAreas103 button').count(),5);
            await click('#roadReset103');
            assert.equal(await p.locator('#roadStops103 button').count(),70);
            const photos=await p.evaluate(async()=>{
               const entries=Array.from(document.querySelectorAll('#roadStops103 img'));
               for(const e of entries){e.loading='eager';await e.decode()}
               return entries.filter(e=>e.naturalWidth===344&&e.naturalHeight===176).length
            });
            assert.equal(photos,70);
            await snap(label+'-streets');
            await p.locator('#roadSearch103').fill('没有的街道');
            assert.equal(await p.locator('#roadStops103 button').count(),0);
            await p.locator('#roadSearch103').fill('鹭湾');await p.locator('#roadSearch103').blur();
            assert.equal(await p.locator('#roadStops103 [data-road="tinglan"]').count(),1);
            await click('#roadAreas103 button:last-child');
            assert.equal(await p.locator('#roadStops103 button').count(),28);
            await snap(label+'-statues');
            assert(await p.locator('#sheet').evaluate(s=>s.scrollWidth<=s.clientWidth+1));
            await click('#roadBack103');await click('#roadsLink103');
            await click('#roadAreas103 button:first-child');
            const id=touch?'tinglan':'banyan';
            await click('[data-road="'+id+'"]');
            await p.waitForFunction(()=>document.getElementById('shade').hidden);
            await snap(label+'-'+id)
         }
         assert.deepEqual(report.failures,[])
      }catch(e){
         console.error('导览失败',touch,e.stack?.slice(0,357),report.failures,(await p.locator('body').innerText()).slice(-288));
         try{await snap('failure')}catch{}throw e
      }finally{await p.close()}
   }
   console.log('逐层导览通过',JSON.stringify(report))
 }finally{
   fs.writeFileSync(path.join(out,'ui.json'),JSON.stringify(report,null,1));
   await b.close()
 }
})().catch(e=>{console.error(e.message.slice(-400));process.exitCode=1})
