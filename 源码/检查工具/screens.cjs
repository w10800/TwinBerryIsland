const {chromium}=require(require.resolve('playwright',{paths:[__dirname,require('path').resolve(__dirname,'../光照工具')]})),fs=require('fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
const target=process.env.HTML||require('path').resolve(__dirname,'../../双莓岛_一起度假.html');
const out=process.env.OUT||fs.mkdtempSync(require('path').join(require('os').tmpdir(),'berry-ui8-'));fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling']});
 try{
   for(let arg of process.argv.length>2?process.argv.slice(2):['desk','phone','wide']){
    const [width,height,mob]=({desk:[1370,810,false],phone:[390,844,true],wide:[844,390,true],short:[370,650,true],small:[947,546,false],tiny:[664,322,true]})[arg];
    let t=await b.newPage({viewport:{width,height},isMobile:mob,hasTouch:mob});
    let errs=[];
    t.on('pageerror',e=>{console.log("ERROR",e.message);errs.push(e.message)});
    t.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败')){errs.push(m.text());console.log(m.text().slice(-180))}})
    const $=s=>t.locator(s),click=async s=>{let m=$(s);if(mob)await m.tap();else await m.click()},wait=ms=>t.waitForTimeout(ms);
    const snap=async n=>{await wait(228);await t.screenshot({path:out+'/'+arg+'_'+n+'.jpg',quality:90})};
    const start=async k=>{await click('#help');await click('[data-command=outing]');await click('[data-trip='+k+']');if(k==='cable')await snap('menu');await click('#tripDo');await wait(256);};
    const end=async()=>{await click('#exitTrip');await wait(184)};
    const key=k=>click('[data-key="'+k+'"]'),choice=i=>click('#choice'+i);
    try{
     t.setDefaultTimeout(22000);
     await t.goto(pathToFileURL(target).href,{timeout:94000});
     await t.waitForSelector('body[data-ready=true]',{timeout:97000});await wait(945);await snap('first');
     console.log(arg,await $('#region').innerText(),await $('#radar').boundingBox());
     await start("cable");await snap('cable');await key("KeyC");await snap("cable_ext");await key('KeyE');await snap('middle');
     await start("hall");await snap('hall');await key('KeyD');await key('KeyE');await t.waitForSelector('#experience',{state:'hidden'});
     await start("lodge");await snap('lift');await choice(2);await choice(0);await wait(360);await snap('house');await click('#action');await snap('control');await choice(1);await wait(744);await snap('curtain');
     await start("race");await snap('track');await choice(1);await snap('kart');await end();
     await start("peak");await choice(0);await snap('sky');await end();
     await start('cave');await choice(0);await wait(669);await snap('cave');await end();
     await start('wheel');await key('KeyR');await wait(596);await snap('wheel');await key('Space');await wait(3560);await snap('selfie');await end();
     await start('coral');await snap('coral');
     for(let n=0;n<3;n++){
       let count=[1,3,2][n];
       for(let j=0;j<count;j++)await key('KeyQ');await key('KeyE')
     }
     await snap('fish');await key('KeyE');await wait(381);await snap('caught');await end();
     await click('#help');await click('[data-command=outing]');await click('#tripAlbum');await snap('album');await click('#backToTours');await click('#mountMap');await snap('map');await click('[data-place="peak"]');await click('#warp');await snap('peak');
     console.log(arg,'done',await $('#journalCount').textContent(),errs.length);
     assert.equal(errs.length,0)
    }catch(e){console.log(e.message.slice(-620));console.log((await t.locator('body').innerText()).slice(0,544));await snap('FAIL');throw e}
    finally{await t.close()}
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(-330));process.exit(1)})

