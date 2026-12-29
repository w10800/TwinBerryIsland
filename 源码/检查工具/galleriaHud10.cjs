// Drive only the compiled offline UI in an isolated Chrome profile.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const out=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'mall-ui-'));
const file=pathToFileURL(process.env.HTML||path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--no-first-run','--disable-background-networking']});
 const targets={desk:[1360,816,false],phone:[390,844,true],wide:[844,390,true]};
 try{
  for(const profile of process.argv.length>2?process.argv.slice(2):Object.keys(targets)){
   const [width,height,touch]=targets[profile],errors=[];
   const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,offline:true});
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-440))});
   const $=s=>p.locator(s).first(),click=s=>touch?$(s).tap():$(s).click();
   const shot=async key=>{await p.waitForTimeout(393);await p.screenshot({path:path.join(out,profile+'-'+key+'.jpg'),quality:94})};
   const open=async(id='citystep_kite',search='晴川环汇')=>{
      await click('#radar');await $('#seek9').fill(search);
      await click('[data-place="'+id+'"]');await click('#tryHere');await $('#gaSearch').waitFor({state:'visible'});
      const over=await $('#sheet').evaluate(o=>o.scrollWidth-o.clientWidth);
      assert(over<3,'商场导览横向溢出 '+over)
   };
   const arrive=async name=>{await $('#shade').waitFor({state:'hidden'});await p.waitForFunction(name=>document.getElementById('region').textContent.includes(name),name,{timeout:14000})};
   try{
    p.setDefaultTimeout(25000);
    await p.goto(file,{timeout:130000});await p.waitForSelector('body[data-ready=true]',{timeout:150000});
    await click('#radar');await $('#seek9').fill('大商场');
    assert.equal(await p.locator('#index9 [data-place^="city"]').count(),28);
    await click('[data-place="citystep_kite"]');await shot('map');
    await click('#tryHere');await shot('guide');
    assert.equal(await p.locator('[data-mall-wing]').count(),2);
    await click('[data-mall-wing="1"]');await click('[data-ga-floor="2"]');
    assert((await $('#gaLine').innerText()).includes('B 馆'));
    await click('#gaPlan');assert.equal(await p.locator('#gaMap [data-shop]').count(),await p.locator('#gaRows button').count());
    await shot('floor');await click('#gaZoom');
    assert.equal(await p.locator('#gaMap [data-shop] text').count(),await p.locator('#gaRows em').count());
    assert.equal(await $('#gaZoom').getAttribute('aria-pressed'),'true');
    assert(await $('.gaEnlarged').evaluate(a=>a.scrollHeight>a.clientHeight&&a.scrollWidth>a.clientWidth));
    await shot('zoom');await click('#gaZoom');await click('#gaPlan');
    assert(await $('#gaZoom').isHidden());
    await $('#gaFilter').selectOption('food');
    assert((await p.locator('#gaRows button').count())>3);
    const first=await $('#gaRows button b').textContent();
    await $('#gaSearch').fill(first);assert((await $('#gaRows button b').textContent())===first);
    await click('#gaRows button');await arrive('晴川环汇');await shot('food');
    await open();await click('[data-mall-wing="1"]');await click('[data-ga-floor="2"]');
    await click('#gaPlan');await click('#gaZoom');await click('#gaMap [data-shop] polygon');
    await arrive('晴川环汇');await shot('mapped');
    await open('cityfruit_terrace','万蕊花穹');await click('#gaMain');await arrive('万蕊花穹');await shot('atrium');
    await open('citybay_terrace','蓝港穹境');await click('#gaSky');await arrive('空中连廊');await shot('bridge');
    await open();await click('#gaEntry');await arrive('晴川环汇');await shot('arrival');
    await click('#action');await $('#gaSearch').waitFor({state:'visible'});
    await click('#gaVisit');await arrive('晴川环汇');
    await click('#action');await $('.outingRows').waitFor({state:'visible'});
    await click('#choice2');await p.waitForSelector('body[data-activity=lift10]',{timeout:8500});
    await shot('lift');await p.waitForSelector('body[data-activity=lift10]',{state:'hidden',timeout:53000});
    await arrive('3F');await shot('upstairs');
    await open('citywork_terrace','地下通道');await click('#gaB1');await arrive('B1');await shot('underpass');
    assert.deepEqual(errors,[]);console.log('通过',profile,'商场搜索 · 导览 · 楼层图 · 餐厅 · 中庭 · 跨街 · 入口 · 乘梯 · B1')
   }catch(e){console.error(profile,errors);await shot('failure');throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
