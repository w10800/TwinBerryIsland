// Use the actual loading screen. The game never reads the test arguments.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const url=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
const output=process.env.OUT,key='isles.graphics.v8';
(async()=>{
 if(output)fs.mkdirSync(output,{recursive:true});
 const b=await require('./launchCheck10.cjs')(chromium,{headless:true,
   executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
   args:['--no-first-run','--disable-background-networking']});
 try{
  const cases=[['desk',1440,850,2,false,'high',true],['phone',390,844,3,true,'auto',true],['wide',866,414,2,true,'high',false]];
  for(const [id,width,height,deviceScaleFactor,mobile,original,quick] of cases){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
    const p=await b.newPage({viewport:{width,height},deviceScaleFactor,hasTouch:mobile,isMobile:mobile,offline:true});
    const issues=[];
    p.on('pageerror',e=>issues.push(e.message));p.on('crash',()=>issues.push('crash'));
    p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(-189))});
    const press=async el=>mobile?el.tap():el.click();
    const picture=async name=>{if(output)await p.screenshot({path:path.join(output,id+'-'+name+'.jpg'),quality:91})};
    await p.addInitScript(([k,s])=>localStorage.setItem(k,s),[key,original]);
    await p.goto(url,{waitUntil:'commit',timeout:90000});
    await p.waitForFunction(()=>!!document.querySelector('#quickBoot10')?.onclick,null,{timeout:46000});
    const button=p.locator('#quickBoot10'),box=await button.boundingBox(),location=await p.locator('#loading .where10').boundingBox();
    assert(box&&location&&box.width>78&&box.height>=39&&box.x>0&&box.y>=0&&box.x+box.width<location.x);
    assert.equal(await button.getAttribute('aria-pressed'),'false');
    await picture('begin');
    await press(button);
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    await picture('choose');
    if(!quick||!mobile){
      await press(button);
      assert.equal(await button.getAttribute('aria-pressed'),'false');
      if(quick)await p.keyboard.press('KeyV')
    }
    assert.equal(await button.getAttribute('aria-pressed'),String(quick));
    await p.waitForFunction(()=>document.body.dataset.ready==='true'||!document.querySelector('#err').hidden,null,{timeout:105000});
    assert(await p.locator('#err').isHidden());
    assert(await button.isHidden());
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))));
    await picture('arrival');
    const size=await p.evaluate(()=>{const v=document.querySelector('#view');return [v.width,v.height]});
    if(quick)assert(size[0]*size[1]<=990000&&size[0]>0&&size[1]>0);
    else assert(size[0]*size[1]>990000);
    if(mobile){
      await press(p.locator('#help'));await press(p.locator('[data-command=camera]'))
    }else await p.keyboard.press('KeyV');
    const current=p.locator('#mode [aria-pressed=true]');
    await current.waitFor({state:'visible',timeout:7500});
    const active=await current.getAttribute('data-fx');
    assert.equal(active,quick?'light':original);
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),original);
    await press(p.locator('#mode [data-fx=auto]'));assert.equal(await current.getAttribute('data-fx'),'auto');
    await press(p.locator('#viewBack'));
    assert(await p.locator('#err').isHidden());assert.deepEqual(issues,[]);
    await p.close();
    console.log(id,JSON.stringify({original,active,size,quick}))
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack?.slice(-1200)||e);process.exitCode=1});
