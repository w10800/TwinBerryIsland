// Real keyboard and pointer actions in a disposable, offline browser.
// The height, vertical speed and throttle are read from the shipped HUD.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const out=process.env.OUT;if(out)fs.mkdirSync(out,{recursive:true});
const url=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
const profiles={desk:[1440,850],phone:[390,844],wide:[844,390]};
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--no-first-run','--disable-background-networking','--disable-background-timer-throttling']});
 try{
   for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(profiles)){
     const [width,height]=profiles[name],touch=name!=='desk',errors=[];
     const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,offline:true});
     p.setDefaultTimeout(21000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,273))});
     const press=target=>touch?p.locator(target).tap():p.locator(target).click();
     const read=async()=>p.locator('#speed').innerText();
     const capture=async file=>{if(out)await p.screenshot({path:path.join(out,name+'-'+file+'.jpg'),quality:93})};
     const point=async sel=>{let r=await p.locator(sel).boundingBox();assert(r,sel);return [r.x+r.width*.5,r.y+r.height*.5]};
     const high=async limit=>p.waitForFunction(y=>+(document.querySelector('#speed').innerText.match(/高度\s*(\d+)/)?.[1]||0)>y,limit);
     const down=async n=>p.waitForFunction(v=>+(document.querySelector('#speed').innerText.match(/↓\s*(\d+)/)?.[1]||0)>=v,n);
     try{
        await p.goto(url+'#place=crestTop',{timeout:110000});await p.waitForSelector('body[data-ready=true]',{timeout:120000});
        await press('#wings');await p.waitForSelector('#descend:visible');
        await p.keyboard.down('Shift');await p.keyboard.down('Space');await high(790);await p.keyboard.up('Space');await p.keyboard.up('Shift');
        await press('#brake10');await p.waitForTimeout(392);
        if(touch){
           for(let i=0;i<6;i++)await press('#accelerate10');
           await p.mouse.move(...await point('#descend'));await p.mouse.down()
        }else{
           await p.keyboard.down('q');await down(48);await p.keyboard.down('Shift')
        }
        await down(134);const manual=await read();await capture('dive');
        if(touch)await p.mouse.up();else {await p.keyboard.up('q');await p.keyboard.up('Shift')}
        await press('#brake10');await p.waitForTimeout(367);const hover=await read();
        assert.match(hover,/0 m\/s/);
        await p.keyboard.down('Shift');await p.keyboard.down('Space');await high(815);await p.keyboard.up('Space');await p.keyboard.up('Shift');
        await press('#wings');
        await p.waitForSelector('#throttle10:visible');
        await p.waitForFunction(()=>document.querySelector('#wings span').textContent==='取消'&&!document.querySelector('#jetGauge10').classList.contains('boost'));
        const previous=+await p.locator('#jetValue10').innerText();
        await press('#decelerate10');
        await p.waitForFunction(v=>+document.querySelector('#jetValue10').innerText<v,previous);
        const speed=+await p.locator('#jetValue10').innerText();
        await press('#accelerate10');
        await p.waitForFunction(v=>+document.querySelector('#jetValue10').innerText>v,speed);
        await p.mouse.move(...await point('#descend'));await p.mouse.down();
        await down(132);const automatic=await read();await p.mouse.up();
        await press('#brake10');await p.waitForTimeout(395);
        assert.equal(await p.locator('#wings span').innerText(),'降落');
        await press('#wings');await p.waitForSelector('#speed',{state:'hidden'});
        await capture('back');assert.deepEqual(errors,[]);
        console.log('通过',name,{manual,hover,automatic})
     }catch(e){console.error(name,errors,await read().catch(()=>''));await capture('error');throw e}
     finally{await p.close()}
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
