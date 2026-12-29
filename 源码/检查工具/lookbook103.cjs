// Offline WebGL acceptance for the single-page wardrobe. No island or room.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const launch=require('./launchCheck10.cjs');
const out=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'hair-'));
fs.mkdirSync(out,{recursive:true});
const file=process.argv[2]||path.join(out,'lookbook.html');
if(!process.argv[2])execFileSync(process.execPath,[path.resolve(__dirname,'../人物工坊/lookbook.cjs'),file]);
(async()=>{
 const host=await launch(chromium,{headless:true,executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args:['--disable-background-networking','--no-first-run','--renderer-process-limit=1']});
 try{
   const page=await host.newPage({viewport:{width:1170,height:935},deviceScaleFactor:1});
   const images=[],errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',e=>{if(e.type()==='error'||/图像解码失败|GL_INVALID|Shader Error/.test(e.text()))errors.push(e.text().slice(-640))});
   page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   await page.goto(pathToFileURL(path.resolve(file)).href);
   await page.waitForFunction(()=>document.querySelector('#state').hidden,null,{timeout:12500});
   const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const click=(name,id)=>page.locator('#'+name+' button[data-id="'+id+'"]').click();
   const size=(width,height)=>page.setViewportSize({width,height});
   const set=(selector,id)=>page.selectOption('#'+selector,id);
   const shot=async(name,ui=false)=>{
      await wait();
      const dest=path.join(out,name+'.png');
      if(ui)await page.screenshot({path:dest});else await page.locator('canvas').screenshot({path:dest});
      assert(fs.statSync(dest).size>20000,name+' blank?');
      images.push(name)
   };
   await shot('试镜页',true);
   if(await page.locator('#openRef').count()){
      await page.click('#openRef');
      await page.waitForFunction(()=>document.querySelector('dialog[open] img')?.naturalWidth>100);
      await page.keyboard.press('Escape')
   }
   await page.addStyleTag({content:'#hint{visibility:hidden}'});
   await click('lens','head');await size(1420,884);await shot('正面');
   for(const [angle,label] of [['40','斜侧'],['90','侧面'],['180','背面']]){
      await click('view',angle);await shot(label)
   }
   await click('view','0');await click('lens','full');await size(790,1260);await shot('双人全身');
   await size(1080,965);await click('view','40');await set('motion','walk');await shot('散步');
   await set('motion','sit');await shot('靠椅');
   await set('motion','drink');await shot('持杯');
   await click('lens','head');await click('view','90');await size(1130,721);await shot('杯口');
   await click('cast','guest');await click('lens','half');await size(590,950);await shot('游客侧面');
   await set('motion','idle');await click('lens','head');await click('view','0');
   for(const [k,label] of [['guide','小满'],['host','葵'],['ranger','阿杉'],['coach','阿浪']]){
      await click('cast',k);await shot(label)
   }
   await click('cast','pair');await size(1010,711);await page.click('#custom');
   const field=async (key,v)=>{await set('feature',key);await set('option',v);await wait()};
   await set('subject','red');await field('hair','wind');await field('tint','tea');
   await set('subject','blue');await field('hair','ribbon');await field('tint','ash');
   await page.click('#done');await shot('互换发型');
   await page.click('#custom');await field('hair','bob');await field('tint','chestnut');
   await field('hat','straw');await field('hat','bare');await page.click('#done');await shot('齐耳短发');
   await size(390,844);await click('cast','red');await page.click('#custom');await page.click('#undo');
   await field('tone','honey');await shot('触屏换装',true);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.click('#done');await set('motion','wave');await page.click('#play');
   await wait();await wait();await page.click('#play');
   assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'false');
   await set('motion','talk');await page.click('#change');await shot('触屏交谈',true);
   console.log(JSON.stringify({images,errors}));assert.deepEqual(errors,[])
 }finally{await host.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
