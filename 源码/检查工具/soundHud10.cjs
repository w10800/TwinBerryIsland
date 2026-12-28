'use strict';
// Gesture and silence checks. The analyser taps the game's existing master.
// No device audio or microphone is needed. The player profile is disposable.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const home=path.resolve(__dirname,'../..');
const html=fs.readFileSync(path.join(home,'双莓岛_一起度假.html'),'utf8');
const end='})();</script></body>',root=fs.mkdtempSync(path.join(os.tmpdir(),'twinberry-sound-'));
const paged=path.join(root,'soundcheck.html');
function measure(){
 let meter,steps=0;
 const foot=IslandEar10.foot;
 IslandEar10.foot=(...args)=>{if(sound.ctx&&sound.enabled)steps++;return foot(...args)};
 window.soundProbe10={
    place:id=>warpTo(id,{silent:true}),
    status(){
       const ac=sound.ctx;
       if(ac&&!meter){
          meter=ac.createAnalyser();meter.fftSize=4096;
          sound.master.connect(meter)
       }
       let level=0;
       if(meter){
          const sample=new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(sample);
          for(const q of sample)level+=q*q;
          level=Math.sqrt(level/sample.length)
       }
       const q=IslandEar10.hearing();
       return {enabled:sound.enabled,ctx:ac?.state,lines:IslandEar10.metrics?.lines,bytes:IslandEar10.metrics?.bytes,
         steps,level,surface:Shelter10.footing(),fog:scene.fog.density,indoor:q.room,tag:Boroughs10.lotAt(P.x,P.z,4)?.no,
         street:Boroughs10.districtAt(P.x,P.z)?.id,
         at:[P.x,P.y,P.z],inside:game.inside(),card:!!Citizen.profile?.hotel}
    }
 }
}
assert(html.includes(end));fs.writeFileSync(paged,html.replace(end,()=>';('+measure.toString()+')();'+end));
(async()=>{
 let browser;
 try{
   browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
     args:['--disable-background-networking','--mute-audio','--no-first-run']});
   const page=await browser.newPage({offline:true,viewport:{width:1220,height:740}});
   const errors=[],report={};page.on('pageerror',e=>errors.push(e.stack.slice(0,681)));
   page.on('console',s=>{if(s.type()==='error')errors.push(s.text().slice(0,580))});
   const snap=async name=>report[name]=await page.evaluate(()=>window.soundProbe10.status());
   const ready=async()=>page.waitForFunction(()=>document.body.dataset.ready==='true',null,{timeout:125000});
   await page.goto(pathToFileURL(paged).href+'#place=wardarts&door=10',{waitUntil:'commit',timeout:125000});
   await ready();let start=await snap('entry');assert.deepEqual(errors,[]);
   assert.equal(start.tag,10);assert.equal(start.street,'wardarts');assert(!start.card);
   await page.keyboard.down('w');await page.waitForTimeout(809);await page.keyboard.up('w');
   await page.waitForFunction(()=>window.soundProbe10.status().ctx==='running',null,{timeout:5500});
   await page.waitForTimeout(682);
   const inside=await snap('store');assert(inside.steps>0&&inside.enabled&&inside.level>0);
   await page.evaluate(()=>window.soundProbe10.place('falls'));await page.waitForTimeout(958);
   const loud=await snap('cascade');assert(loud.level>.003&&loud.level<.5);
   await page.locator('#audio').click();await page.waitForTimeout(376);
   const quiet=await snap('mute');assert(!quiet.enabled&&quiet.level<.000001);
   await page.locator('#audio').click();await page.waitForTimeout(617);
   const back=await snap('resume');assert(back.enabled&&back.level>.002);
   await page.evaluate(()=>window.soundProbe10.place('mall'));await page.waitForTimeout(598);
   const shop=await snap('mall');assert(shop.indoor==='mall'&&shop.inside&&shop.fog<loud.fog&&shop.level<loud.level);
   assert.equal(typeof shop.bytes,'number');assert(shop.bytes<3800000);
   assert.deepEqual(errors,[]);
   if(process.env.OUT){
      fs.mkdirSync(process.env.OUT,{recursive:true});
      fs.writeFileSync(path.join(process.env.OUT,'soundHud.json'),JSON.stringify(report,null,2))
   }
   console.log('门牌、实走、瀑布、静音、恢复和室内声场',JSON.stringify(report))
 }finally{
   if(browser)await browser.close();
   fs.unlinkSync(paged);fs.rmdirSync(root)
 }
})().catch(e=>{console.error(e.stack?.slice(-1307)||e);process.exitCode=1})
