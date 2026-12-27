// Optional headless checks on a disposable copy. Only the copy has a test entry.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const game=path.resolve(__dirname,'../../双莓岛_一起度假.html');
const source=fs.readFileSync(game,'utf8');
const suites=['paths','arrivals','movement','collision','activities','mountain','ridgeRun','apartments','ropeway','clearance','summit9','harbor','roads9','transit9','lantern','checkOrchard9','sun9','continuity9','jetflight10','foil10','checkSteps10','checkNight10','shuttleCheck10','altitude10','silverCreek','grotto10','checkIslets10','lift10'];
const runner=suites.map(s=>s+':()=>'+fs.readFileSync(path.join(__dirname,s+'.js'),'utf8')).join(',\n');
const marker='})();</script></body>';
assert.equal(source.split(marker).length,2);
const doc=source.replaceAll('requestAnimationFrame(run);','').replace('network();','')
 .replace(marker,()=>'\n;sound.enabled=false;window.suite={'+runner+'};\n'+marker);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'berry-check-')),temp=path.join(dir,'test.html');
(async()=>{
 const errors=[];let browser;
 try{
  fs.writeFileSync(temp,doc);
  browser=await chromium.launch({
   headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
   args:['--disable-background-networking','--no-first-run']
  });
  const page=await browser.newPage({viewport:{width:1024,height:618}});
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败'))errors.push(m.text().slice(-600))});
  await page.goto(pathToFileURL(temp).href,{timeout:120000});
  await page.waitForFunction(()=>document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:90000});
  assert.deepEqual(errors,[]);
  for(let test of suites){
   const raw=await page.evaluate(s=>window.suite[s](),test);
   const a=typeof raw==='string'?JSON.parse(raw):raw;
   const failed=a.failed??a.bad;
   assert.deepEqual(failed,Array.isArray(failed)?[]:0,JSON.stringify({test,failed,ex:a.first?.slice(0,5)}));
   if(test==='paths')assert.equal(a.cases,82);
   if(test==='arrivals'){assert(a.total>=80);assert.equal(a.total,2*a.first.length)}
   if(test==='collision'){assert.deepEqual(a.unsteady,[]);assert(a.swept>80000)}
   if(test==='activities'){assert(a.sites>=40);assert(a.actions>=59)}
   if(test==='ridgeRun')assert.ok(a.cases>300000);
   if(test==='apartments')assert.ok(a.cases>=70);
   if(test==='mountain')assert.equal(Object.keys(a.stamps).length,8);
   if(test==='lift10')assert(a.pointers>=216&&a.served>=90);
   console.log('通过',test,a.cases??a.total??a.count??a.checks??a.samples??a.steps)
  }
  assert.deepEqual(errors,[]);
  console.log('路线、传送、出行、碰撞与活动已检查完毕。')
 }finally{
  if(browser)await browser.close();
  if(fs.existsSync(temp))fs.unlinkSync(temp);fs.rmdirSync(dir)
 }
})().catch(e=>{console.error(e);process.exitCode=1})
