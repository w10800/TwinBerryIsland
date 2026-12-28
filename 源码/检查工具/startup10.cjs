// Run against the built local page, without rewriting its script or render loop.
// Each browser context is disposable. CDP reads the JS counters, not system RAM.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const dep=name=>require(require.resolve(name,{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const {chromium}=dep('playwright'),sharp=dep('sharp');
const output=process.env.OUT;
const game=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
const cases={desk:[1440,850,2,false],phone:[390,844,3,true],wide:[866,414,2,true]};
const selection=process.argv.slice(2);
const interruptions=(process.env.INTERRUPT10||'').split(',').filter(Boolean).map(Number);
assert(interruptions.every((v,i)=>[8,51,71,92].includes(v)&&(!i||interruptions[i-1]<v)));
const mb=n=>Math.round(n/1048576);
async function sceneShot(page,id) {
  const shot=await page.screenshot({type:'jpeg',quality:90,timeout:23000});
  if(output)fs.writeFileSync(path.join(output,id+'.jpg'),shot);
  // Keep the help bar, joystick, mini-map, splash title and clock out
  // of this sample. A plain canvas behind the HUD must be a failure.
  const sample=await sharp(shot).resize(230,158,{fit:'fill'}).extract({left:65,top:40,width:100,height:74}).greyscale().raw().toBuffer();
  let s=0,s2=0;for(let c of sample){s+=c;s2+=c*c}
  const mean=s/sample.length,spread=Math.sqrt(s2/sample.length-mean*mean);
  assert.ok(spread>5&&mean>9&&mean<251,'画面中心缺少场景 '+mean+' '+spread);
  return [+mean.toFixed(2),+spread.toFixed(2)]
}
(async()=>{
  if(output)fs.mkdirSync(output,{recursive:true});
  const browser=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  try{
    for(const id of selection.length?selection:Object.keys(cases)){
       const [width,height,deviceScaleFactor,mobile]=cases[id];
       const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,offline:true,hasTouch:mobile,isMobile:mobile});
       const session=await p.context().newCDPSession(p),issues=[],samples=[];
       p.on('crash',()=>issues.push('crash'));p.on('pageerror',e=>issues.push(e.message.slice(0,168)));
       p.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败'))issues.push(m.text().slice(-230))});
       p.on('request',r=>{if(/^https?:/i.test(r.url()))issues.push('network')});
       const start=Date.now();
       await p.addInitScript(targets=>{
          const marks=[];
          window.testPhases=marks;
          const resets=window.loadResets10=[];
          let next=0;
          const watch=new MutationObserver(changes=>{
             for(let e of changes)if(e.target.id==='tide')marks.push([+e.target.getAttribute('aria-valuenow'),Math.round(performance.now())])
             if(next===targets.length)return;
             const phase=()=>Number(document.getElementById('tide')?.getAttribute('aria-valuenow'));
             if(phase()!==targets[next])return;
             const view=document.getElementById('view'),row={target:targets[next++]};
             resets.push(row);
             const gl=view.getContext('webgl2'),loss=gl?.getExtension('WEBGL_lose_context');
             if(!loss)throw Error('缺少模拟上下文中断扩展');
             view.addEventListener('webglcontextlost',()=>{
               setTimeout(()=>{
                 row.paused=phase();
                 row.visible=!document.getElementById('graphicsRecovery10').hidden;
                 row.ready=!!document.body.dataset.ready;
                 setTimeout(()=>{
                    row.held=phase();
                    loss.restoreContext()
                 },310)
               },80)
             },{once:true});
             view.addEventListener('webglcontextrestored',()=>{row.restored=true},{once:true});
             loss.loseContext()
          });
          watch.observe(document,{subtree:true,attributes:true,attributeFilter:['aria-valuenow']})
       },interruptions);
       await p.goto(game,{waitUntil:'commit',timeout:90000});
       for(;;){
          const phase=await p.evaluate(()=>{
            const err=document.getElementById('err');
            if(err&&!err.hidden)throw Error(err.innerText);
            return document.body?.dataset.ready?'ready':(document.getElementById('tide')?.getAttribute('aria-valuenow')||'0')
          });
          const data=await session.send('Runtime.getHeapUsage');
          samples.push({t:Date.now()-start,phase,heap:mb(data.usedSize),buffers:mb(data.backingStorageSize),embedded:mb(data.embedderHeapUsedSize)});
          if(phase==='ready')break;
          assert.ok(Date.now()-start<115000,'游戏启动超时');
          await p.waitForTimeout(99)
       }
       await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
       const progress=await p.evaluate(()=>window.testPhases);
       assert(progress.length>20&&progress.at(-1)[0]===100);
       assert(progress.every(([v],i)=>!i||v>=progress[i-1][0]));
       const resets=await p.evaluate(()=>window.loadResets10);
       assert.deepEqual(resets.map(q=>q.target),interruptions);
       for(const q of resets)assert(q.visible&&!q.ready&&q.restored&&q.held===q.paused&&q.held<100,JSON.stringify(q));
       assert(await p.locator('#graphicsRecovery10').isHidden());
       const photo=await sceneShot(p,id+'-arrival');
       const data={id,resets,ms:samples.at(-1).t,stages:progress.length,photo,
         maxHeap:Math.max(...samples.map(s=>s.heap)),maxBuffers:Math.max(...samples.map(s=>s.buffers))};
       if(id==='desk'&&process.env.NO_RESTORE!=='1'){
          // Ask the standard test extension to reset this isolated context.
          // Exercise recovery rather than simply calling the page's listeners.
          data.extension=await p.evaluate(()=>{
             const gl=document.getElementById('view').getContext('webgl2');
             const loss=gl&&gl.getExtension('WEBGL_lose_context');
             if(!loss)return false;
             window.requestRestore10=()=>loss.restoreContext();
             loss.loseContext();return true
          });
          if(data.extension){
             const overlay=p.locator('#graphicsRecovery10');
             await overlay.waitFor({state:'visible',timeout:8000});
             await p.evaluate(()=>window.requestRestore10());
             await overlay.waitFor({state:'hidden',timeout:24500});
             await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
             data.restored=await sceneShot(p,id+'-restored')
          }
       }
       if(output)fs.writeFileSync(path.join(output,id+'.json'),JSON.stringify({data,issues,samples,progress},null,2));
       assert.deepEqual(issues,[]);console.log(JSON.stringify(data));
       await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(-987)||e.message);process.exitCode=1});
