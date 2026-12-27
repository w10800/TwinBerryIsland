// Exercise only the shipped interface. Each screen size gets a new local
// context: no real account, network traffic, or saved photo is required.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const assert=require('node:assert/strict');
const out=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'island-guest-'));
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
     for(let k of ['pilotBag','vehicle','jump','perspective','wings','radar','help'])assert(await $('#'+k).isVisible(),k);
     await shot('start');await tap('#radar');await shot('atlas');
     await tap('#overfly10');await p.waitForSelector('body[data-activity="survey10"]');await shot('islands');
     await act('KeyC');await p.mouse.move(width*.54,height*.418);await p.mouse.down();
     await p.mouse.move(width*.59,height*.523,{steps:8});await p.mouse.up();
     await p.keyboard.down('KeyW');await p.waitForTimeout(520);await p.keyboard.up('KeyW');
     await shot('flight');await act('KeyR');await p.waitForTimeout(520);await act('KeyQ');
     await p.waitForSelector('#experience',{state:'hidden'});
     await tap('#civil');await p.getByRole('button',{name:/选一家度假酒店/}).click();await shot('hotels');
     const ledger=await $('[data-stat9="wallet"]').textContent();
     for(const [id,n] of [['tide',24],['palm',12],['crescent',16],['laguna',12],['brisa',4],['ibis',4]]){
        await tap('[data-hotel="'+id+'"]');
        assert.equal(await p.locator('[data-room]').count(),n);
        assert.equal(await p.locator('[data-peekroom]').count(),n);
        await p.evaluate(async()=>{for(const o of document.querySelectorAll('img')){o.loading='eager';await o.decode()}});
        await shot(id);
        const j=id==='tide'?14:id==='palm'?8:Math.min(n,5);
        await tap('[data-peekroom="'+j+'"]');await p.waitForSelector('#lifeBody .viewRoom10');await shot(id+'-picture');
        assert.equal(ledger,await $('[data-stat9="wallet"]').textContent());
        await tap('#returnList10');await p.getByRole('button',{name:'全部酒店',exact:true}).click()
     }
     await tap('#close');await tap('#pilotBag');await shot('bag');await tap('#close');await tap('#help');await shot('menu');
     await tap('[data-command="map"]');
     for(const zone of ['pearl','jadeWest','feiting']){
        await tap('[data-zone="'+zone+'"]');
        await p.waitForSelector(zone==='pearl'?'[data-place="pearlAquarium10"]':zone==='feiting'?'[data-place="sqA1"]':'[data-place="jwP1"]');
        await shot(zone)
     }
     for(const [word,id] of [['飞汀湾','sqA1'],['日轮','riverEast10'],['潮汐帆亭','riverWest10'],['花汀云廊','flowerAxis10'],['海洋馆','pearlAquarium10'],['栖光号','pearlCruiseNorth'],['三泡云岭茶','pbB1'],['灯光秀','pearlAquarium10'],['水镜花园','jwP1'],['流晶西坡','jwA3'],['AERO','citywork_podium'],['星盘','starDial10'],['跨街连桥','citystep_twin'],['镜泉双庭','cityjade_podium'],['云脊号','passCave10'],['栖霞别院','ibis'],['玻璃工坊','lakeGlass10'],['推杆','hoodPutt'],['陶轮','glaze10'],['连山','skyCable'],['潮风航线','azureFlight'],['蓝礁高廊','azureBridge'],['镜山湖','skipStone100'],['望星湖','starLens100'],['帆船泊位','azureYacht'],['机场南门','airportRailHall'],['放映馆','portFilm']]){
        await $('#seek9').fill(word);
        const select='[data-place="'+id+'"]';
        assert.equal(await p.locator(select).count(),1,word);await tap(select)
     }
     await tap('#warp');await p.waitForSelector('#shade',{state:'hidden'});await shot('cinema');
     assert.deepEqual(errors,[]);
     console.log('通过',key,'第一人称、自由航拍、72 间选房照片、地图搜索和传送')
   }catch(e){
     console.error('失败',key,errors, (await p.locator('body').innerText()).slice(0,271));await shot('failed');throw e
   }finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack?.slice(-1311));process.exitCode=1})
