// Browser-only, offline. Test the real flight menu, keyboard or touch
// controls and clearance between the instrument panel and the viewport.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const file=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
const sizes={desk:[1440,850],phone:[390,844],wide:[844,390],compact:[668,330]};
const out=process.env.OUT;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||
   (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
   args:['--no-first-run','--disable-background-networking','--disable-background-timer-throttling']});
 try{
   for(const key of process.argv.length>2?process.argv.slice(2):Object.keys(sizes)){
      const [width,height]=sizes[key],touch=key!=='desk',errors=[];
      const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true});
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-230))});
      p.setDefaultTimeout(12600);
      const press=async k=>touch?p.locator('#'+k).tap():p.locator('#'+k).click();
      const capture=async n=>{if(out)await p.screenshot({path:path.join(out,key+'-'+n+'.jpg'),quality:94})};
      try{
         await p.goto(file+'#place=azureFlight',{timeout:95000});
         await p.waitForSelector('body[data-ready=true]',{timeout:96500});
         await p.waitForSelector('#action:visible');await press('action');await press('choice0');
         await p.waitForSelector('#azureTimer:visible');await p.waitForTimeout(2276);await capture('hover');
         const issues=await p.evaluate(()=>{
           const keys=['azureTimer','speed','throttle10','mobility','radar','tools','navPoint','islandStrip','playerbar','buttons','toast'];
           const used=[],failed=[];
           for(let id of keys){
              const element=document.getElementById(id);
              const r=element.getBoundingClientRect(),style=getComputedStyle(element);
              if(!r.width||!r.height||style.visibility==='hidden'||+style.opacity===0)continue;
              if(r.left< -1||r.top< -1||r.bottom>innerHeight+1||r.right>innerWidth+1)failed.push(['outside',id]);
              for(let [name,t] of used){
                 if(!['azureTimer','speed','throttle10','navPoint'].some(s=>id===s||name===s))continue;
                 const w=Math.min(r.right,t.right)-Math.max(r.left,t.left),h=Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top);
                 if(w>1&&h>1)failed.push([name,id,Math.round(w),Math.round(h)])
              }
              used.push([id,r])
           }
           return failed
         });
         assert.match(await p.locator('#azureTimer').innerText(),/1\s*\/\s*8/);
         assert.equal(await p.locator('#toast.up').count(),0);
         const gauge=p.locator('#jetGauge10 b');
         const initial=Number(await gauge.innerText());
         if(touch)await press('accelerate10');else await p.keyboard.press('=');
         await p.waitForTimeout(226);
         assert(Number(await gauge.innerText())>initial);
         if(touch)await press('decelerate10');else await p.keyboard.press('-');
         await p.keyboard.down('w');
         try{await p.waitForFunction(()=>document.getElementById('azureTimer').textContent.includes('2 / 8'),null,{timeout:8500})}
         finally{await p.keyboard.up('w')}
         await press('brake10');await capture('next');
         await press('wings');await p.waitForSelector('#azureTimer',{state:'hidden'});
         await p.waitForSelector('#speed',{state:'hidden'});
         assert.deepEqual(errors,[]);assert.deepEqual(issues,[],key+' '+JSON.stringify(issues));
         console.log('通过',key,'地图直达、起飞、仪表布局、调速、穿环、降落')
      }finally{await p.close()}
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(-1022));process.exitCode=1})
