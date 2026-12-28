// Exercise only the shipped interface. Each screen size gets a new local
// context: no real account, network traffic, or saved photo is required.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const assert=require('node:assert/strict');
const out=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'island-meadow-'));
const file=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--no-first-run','--disable-background-networking']});
 try{
  const profiles={desk:[1416,834,false],phone:[390,844,true],wide:[844,390,true]};
  for(const key of process.argv.length>2?process.argv.slice(2):Object.keys(profiles)){
   const [width,height,touch]=profiles[key];
   const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,offline:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-349))});
   const $=s=>p.locator(s).first(),tap=async s=>touch?$(s).tap():$(s).click();
   const shot=async n=>{await p.waitForTimeout(278);await p.screenshot({path:path.join(out,key+'-'+n+'.jpg'),quality:94})};
   const act=k=>tap('[data-key="'+k+'"]');
   try{
     p.setDefaultTimeout(21000);
     await p.goto(file,{timeout:90000});await p.waitForSelector('body[data-ready=true]',{timeout:98000});
     await p.waitForTimeout(847);
     assert.equal(await p.locator('#welcome:visible').count(),0);
     await tap('#radar');await tap('[data-zone="wild"]');await shot('wild');
     const parks=await p.locator('#index9 [data-place]').evaluateAll(ts=>ts.map(b=>[b.dataset.place,b.title]));
     assert.equal(parks.length,29);assert.equal(new Set(parks.map(r=>r[0])).size,29);
     assert.equal(parks[0][0],'valeWing');assert.equal(parks.at(-1)[0],'meadowG32');
     await $('#seek9').fill('合作');
     assert.equal(await p.locator('[data-place^=meadowG]').count(),10);
     await tap('[data-zone=birds]');
     const birds=await p.locator('#index9 [data-place]').evaluateAll(rows=>rows.map(b=>[b.dataset.place,b.title]));
     assert.equal(birds.length,21);assert.equal(new Set(birds.map(([k])=>k)).size,21);
     await shot('birds');
     assert.deepEqual(await p.locator('.districts9 button').evaluateAll(buttons=>buttons
        .filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.innerText)),[]);
     await tap('#close');
     let count=0;
     for(let [id,title] of [...parks,...birds]){
        await tap('#radar');
        await $('#seek9').fill(id==='airportOverlook10'?'观机园':id.endsWith('_grove')||id.startsWith('vale')?title.split(' · ').at(-1):id.slice(-3));
        await tap('[data-place="'+id+'"]');
        assert.equal((await $('#goal b').textContent()).trim(),title);
        await tap('#tryHere');await p.waitForSelector('body[data-activity]');
        await p.waitForTimeout(227);
        if(['valeWing','valeDrift','meadowG01','meadowG02','meadowG24','meadowG07','meadowG23','meadowG32'].includes(id))await shot(id);
        const result=await p.evaluate(()=>{
           const issues=[];
           for(const el of document.querySelectorAll('#sessionButtons button,#exitTrip')){
              const b=el.getBoundingClientRect(),x=b.left+.5*b.width,y=b.top+.5*b.height;
              if(b.left<-.4||b.right>innerWidth+.4||b.top<-.4||b.bottom>innerHeight+.4||
                 Math.min(b.width,b.height)<27||!el.contains(document.elementFromPoint(x,y)))
                 issues.push([el.textContent,[b.left,b.top,b.width,b.height].map(Math.round)])
           }
           if(document.documentElement.scrollWidth>innerWidth+1||!document.querySelector('#sessionTitle').textContent)issues.push('版面溢出或活动名缺失');
           if(!document.querySelector('#err').hidden)issues.push('错误页');
           return issues
        });
        if(result.length){await shot('fault-'+id);errors.push([id,result])}
        if(id==='cityjade_grove'){
           await act('KeyC');await p.waitForTimeout(378);await shot('lens');await act('KeyC')
        }
        if(id==='airportOverlook10'){
           const wait=async (where,expected)=>p.locator(where).filter({hasText:expected}).waitFor({state:'visible'});
           const frames=async()=>{
             await p.locator('#journalPics').waitFor({state:'visible'});
             const pics=p.locator('#journalPics button').filter({hasText:'风翼观机园'});
             assert.equal(await pics.count(),3);
             const stats=await pics.locator('img').evaluateAll(async list=>{
                for(const a of list)await a.decode();
                return [new Set(list.map(a=>a.src)).size,list.every(a=>a.naturalWidth===720&&a.naturalHeight===405)]
             });
             assert.deepEqual(stats,[3,true]);await tap('#close')
           };
           await shot(id);
           for(let [index,name] of ['云贝航站楼','双莓客机','南屿海峡'].entries()){
              if(index)await act('KeyQ');
              await wait('#sessionData',name);await wait('#sessionHint','按下快门');
              if(index===1){await act('KeyC');await shot(id+'-lens')}
              await act('KeyE');
              if(index<2)await wait('#sessionData',(index+1)+'/3')
           }
           await wait('#sessionData','已收进纪念册');
           await act('KeyQ');await frames();
           await tap('#radar');await $('#seek9').fill('拍飞机');await tap('[data-place="airportOverlook10"]');
           await tap('#tryHere');await wait('#sessionData','3/3');await act('KeyE');await frames();
        }else await act('KeyE');
        await p.waitForSelector('#experience',{state:'hidden'});count++
     }
     assert.deepEqual(errors,[]);
     console.log('地图与林野活动通过',key,count)
   }catch(e){
     await shot('failure').catch(()=>{});console.error(key,errors.slice(0,10));throw e
   }finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1262)||e.message);process.exitCode=1});
