// Exercise only the shipped interface. Each screen size gets a new local
// context: no real account, network traffic, or saved photo is required.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const assert=require('node:assert/strict');
const out=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'island-guest-'));
const file=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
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
     const fit=async tag=>{
        const m=await p.evaluate(()=>{
          const box=document.querySelector('#sheet'),r=box.getBoundingClientRect();
          return [box.scrollWidth-box.clientWidth,r.left,r.top,innerWidth-r.right,innerHeight-r.bottom,
             document.querySelector('#routeStart10')?.getBoundingClientRect().bottom-innerHeight||0]
        });
        assert(m[0]<3&&m.slice(1,5).every(x=>x>=-1)&&m[5]<=0,tag+' '+JSON.stringify(m))
     };
     await tap('#radar');await tap('[data-zone=traffic]');await shot('network');
     await $('#seek9').fill('登机口');await tap('[data-place=airportGate]');await shot('select');
     // A gate search should show real skylights and the curb-to-platform
     // axis. Exercise the drawn labels, not just the buttons in the index.
     const painted=await $('#atlas').evaluate(canvas=>{
        const rgba=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
        let shell=0,windows=0;
        for(let j=0;j<rgba.length;j+=4){
           if(rgba[j]===223&&rgba[j+1]===183&&rgba[j+2]===121)shell++;
           if(rgba[j]===103&&rgba[j+1]===157&&rgba[j+2]===172)windows++
        }
        return {shell,windows}
     });
     assert(painted.shell>18000&&painted.windows>5400,'航站楼投影缺失 '+JSON.stringify(painted));
     const mapPoint=async(x,z)=>{
        await $('#atlas').scrollIntoViewIfNeeded();
        const r=await $('#atlas').boundingBox();
        const u=r.x+r.width*(.5+(x-14)/672),v=r.y+r.height*(.5+(z+62)/448);
        assert(u>=0&&u<width&&v>=0&&v<height,'机场标记超出窗口');
        if(touch)await p.touchscreen.tap(u,v);else await p.mouse.click(u,v)
     };
     for(const [id,dx,z] of [
       ['airportRailHall',-105,129],['coastAirport10',192,67],['airportHall',-185,1],
       ['airportTower',257,-89],['airportLounge',-196,-78],['airportGate',-164,-180]
     ]){
        await mapPoint(dx,z);
        assert.equal(await $('#index9 [data-place][aria-pressed="true"]').getAttribute('data-place'),id)
     }
     await shot('terminal');
     await tap('#wider');await tap('#wider');await shot('runway');
     await tap('[data-zone=airport]');await tap('[data-place=airportGate]');
     await tap('#routeButton10');await fit('换乘');
     const steps=()=>p.locator('.lineSteps10 li').allTextContents();
     let route=(await steps()).join(' ');
     for(let k of ['T1','T3','T4','快线'])assert(route.includes(k),route);
     await shot('airport');await tap('#routeMap10');await shot('routeMap');
     assert.equal(await $('#targetGo').textContent(),'开始路线');
     await tap('#targetGo');await p.waitForSelector('#shade',{state:'hidden'});
     await p.waitForFunction(()=>document.querySelector('#navPoint')?.textContent.includes('迎宾湾'));
     await shot('depart');
     await tap('#radar');await tap('#routeButton10');await fit('继续');
     assert.equal(await $('#routeStart10').textContent(),'继续指引');await shot('continue');
     await $('#lineSearch10').fill('燕尾洲码头');await fit('客轮');
     assert((await $('#tripPlan10').textContent()).includes('15 岛币'));await shot('ticket');
     await tap('#routeCancel10');await p.waitForSelector('#navPoint',{state:'hidden'});
     await tap('#civil');await tap('[data-tab9=guide]');await tap('#transitGuide10');await fit('生活');
     await $('#lineSearch10').fill('不存在的目的地');assert((await $('#lineOptions10').innerText()).includes('没有找到'));
     assert(await $('#routeStart10').isDisabled());await $('#lineSearch10').fill('蓝礁高廊');await fit('高廊');await shot('lagoon');
     await tap('#close');await tap('#radar');await $('#seek9').fill('银帆观光线');await tap('[data-place=riverMarket10]');
     await tap('#warp');await tap('#radar');await $('#seek9').fill('双莓国际机场');await tap('[data-place=airportHall]');
     await tap('#routeButton10');await shot('silver');
     route=(await steps()).join(' ');
     assert(route.includes('银帆')&&route.includes('快线'),route);
     await tap('#routeStart10');await p.waitForSelector('#action');
     assert((await $('#action').innerText()).includes('T4'));await shot('platform');
     await tap('#action');await p.waitForSelector('body[data-activity="riverRide10"]');
     await act('KeyF');await shot('riding');await tap('#exitTrip');
     await p.waitForSelector('#experience',{state:'hidden'});
     await tap('#radar');await tap('#removePin');await p.waitForSelector('#navPoint',{state:'hidden'});
     assert.deepEqual(errors,[]);
     console.log('通过',key,'地图、路线、票价、站台、上车、退出和取消');
   }catch(e){
     console.error('失败',key,errors, (await p.locator('body').innerText()).slice(0,271));await shot('failed');throw e
   }finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack?.slice(-1311));process.exitCode=1})
