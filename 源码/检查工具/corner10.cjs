// Single-tab, off-line acceptance test on a disposable copy of the full game.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../光照工具')]}));
const base=path.resolve(process.env.PROJECT||(fs.existsSync(path.join(__dirname,'replay/源码'))?path.resolve(__dirname,'replay'):path.resolve(__dirname,'../..')));
const out=process.env.OUT&&path.resolve(process.env.OUT);
const read=f=>fs.readFileSync(f,'utf8'),inChecks=f=>read(path.join(base,'源码','检查工具',f+'.js'));
const names=['activities','arrivals','roads9'];
function make(file){
 let game=read(path.join(base,'双莓岛_一起度假.html'));
 const end='})();</script></body>';
 assert.equal(game.split(end).length,2);
 assert(game.includes('const BlockLife10='));
 const verify=read(path.join(__dirname,'checkBlockLife10.js'));
 const run=read(path.join(__dirname,'cornerViews10.js'));
 const common=process.env.CHECK_COMMON?names.map(n=>'window.'+n+'=()=>'+inChecks(n)+';\n').join(''):'';
 game=game.replace('return {homes,visit,directory,finish,apartment,row,court,gardenFloor,pools}',
 'return {homes,visit,directory,finish,apartment,row,court,gardenFloor,pools,blocks,doors,approach,point,shells,suites,stream,slide}')
 .replace('return {root,homes:D10.homes','return {D10,root,homes:D10.homes');
 const scan=fs.existsSync(path.join(base,'源码','检查工具','routeScan.js'))?'window.sweep=()=>'+inChecks('routeScan')+';\n':'';
 const doc=game.replaceAll('requestAnimationFrame(run);','').replace('network();','')
   .replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true')
   .replace(end,()=>'\n;sound.enabled=false;window.cornerCheck=()=>'+verify+';\n'+common+scan+run+'\n'+end);
 fs.writeFileSync(file,doc)
}
async function main(){
 const fileRoot=fs.mkdtempSync(path.join(os.tmpdir(),'neighbourhood-')),file=path.join(fileRoot,'test.html');
 const errors=[];let b;
 try{
   if(out)fs.mkdirSync(out,{recursive:true});
   make(file);
   b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||
      (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
      args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader']});
   const width=Number(process.env.W||1104),height=Math.round(width*9/16);
   const p=await b.newPage({viewport:{width,height},offline:true,deviceScaleFactor:1});
   p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1379));errors.push(m.text().slice(-170))}});
   p.on('pageerror',m=>{errors.push(m.message);console.error(m.stack)});
   await p.goto(pathToFileURL(file).href,{timeout:100000});
   await p.waitForFunction(()=>document.body.dataset.ready==='true'||!document.querySelector('#err').hidden,null,{timeout:92000});
   assert.deepEqual(errors,[]);
   const result=await p.evaluate(()=>{window.atCorner('hoodPutt');return JSON.parse(window.cornerCheck())});
   console.log('街坊验收',JSON.stringify(result));
   if(result.failed.length)errors.push('街坊检查未通过');
   const homes=await p.evaluate(()=>window.sweep&&JSON.parse(window.sweep()));
   if(homes){console.log('住宅',homes.cases,homes.failed.slice(0,5));if(homes.failed.length)errors.push('住宅通行')}
   if(process.env.CHECK_COMMON)for(const key of names){
     const v=await p.evaluate(name=>JSON.parse(window[name]()),key),issues=v.failed??v.bad;
     console.log(key,v.total??v.actions??v.cases,issues.slice(0,6));
     if(issues.length)errors.push(key)
   }
   if(out){
    const selected=process.argv.slice(2);
    for(let key of selected.length?selected:['corner','locker','kitchen','green','family','putt']){
      const q=await p.evaluate(([key,quality])=>window.cornerPicture(key,quality),[key,process.env.MODE||'high']);
      fs.writeFileSync(path.join(out,key+'.jpg'),Buffer.from(q.image,'base64'));
      console.log(key,q.details)
    }
   }
   const go=id=>p.evaluate(id=>window.atCorner(id),id);
   const state=()=>p.evaluate(()=>window.cornerState());
   const click=q=>p.locator(q).click({timeout:4300});
   const photo=async name=>{if(out)await p.screenshot({path:path.join(out,name+'.jpg'),quality:91})};
   await go('hoodPantry');const old=await state();
   await p.keyboard.press('KeyE');
   await p.locator('[data-pickup10="meal"]').waitFor({state:'visible',timeout:3900});
   await photo('menu');await click('[data-pickup10="meal"]');
   await p.waitForFunction(()=>window.cornerState().meal>0,null,{timeout:4100});
   const bought=await state();
   assert.equal(bought.cash,old.cash-bought.mealPrice);assert.equal(bought.meal,old.meal+1);
   await go('hoodParcel');await p.keyboard.press('KeyE');
   await click('#choice0');await click('[data-action="stash"][data-item="meal"]');
   await p.waitForFunction(()=>window.cornerState().locker>0,null,{timeout:4400});
   const stored=await state();assert.equal(stored.cash,bought.cash-5);assert.equal(stored.meal,old.meal);
   await click('[data-action="reclaim"][data-item="meal"]');
   await p.waitForFunction(()=>window.cornerState().locker===0,null,{timeout:4400});
   const final=await state();assert.equal(final.meal,bought.meal);assert.equal(final.cash,stored.cash);
   await go('hoodPutt');await p.keyboard.press('KeyE');await click('#choice0');
   for(const [width,height] of [[1024,560],[1260,708],[926,428],[788,376],[650,383],[320,568],[389,821],[430,832],[770,943]]){
     await p.setViewportSize({width,height});
     const failures=await p.evaluate(()=>{
       const a=window.validatePutt();
       document.querySelector('#sessionButtons [data-key="KeyC"]').click();
       const b=window.validatePutt();
       document.querySelector('#sessionButtons [data-key="KeyC"]').click();
       return a.concat(b)
     });
     if(failures.length)errors.push({width,height,failures})
   }
   await p.setViewportSize({width,height});
   await p.evaluate(()=>window.drawPutt());await photo('controls');
   await p.setViewportSize({width:788,height:376});await p.evaluate(()=>window.drawPutt());
   await photo('short');await click('#sessionButtons [data-key="KeyC"]');
   await p.setViewportSize({width:389,height:821});await p.evaluate(()=>window.drawPutt());
   await photo('tall');
   const target=await p.evaluate(()=>window.projectPutt());
   await p.mouse.click(target.x,target.y);
   await click('#sessionButtons [data-key="Space"]');
   await p.evaluate(()=>window.finishPutt());
   const score=await state();
   assert.equal(score.index,1);assert.equal(score.total,1);
   console.log('菜单购买、寄取、再领取与窄屏控球验证通过。');
   if(out)fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({result,homes,errors},null,2));
   assert.deepEqual(errors,[])
 }finally{if(b)await b.close();fs.rmSync(fileRoot,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1})
