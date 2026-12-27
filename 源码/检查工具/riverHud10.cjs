// Verify the shipped map, real launch controls and navigation HUD in
// isolated, offline sessions. No hooks are injected into the player.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const out=process.env.OUT;if(out)fs.mkdirSync(out,{recursive:true});
const file=pathToFileURL(path.resolve(__dirname,'../../双莓岛_一起度假.html')).href;
const profiles={desk:[1440,850],phone:[390,844],wide:[844,390]};
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
   args:['--no-first-run','--disable-background-networking','--disable-background-timer-throttling']});
 try{
   for(let id of process.argv.length>2?process.argv.slice(2):Object.keys(profiles)){
      const [width,height]=profiles[id],touch=id!=='desk',errors=[];
      const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,offline:true});
      p.setDefaultTimeout(23800);
      p.on('pageerror',err=>errors.push(err.message));
      p.on('console',q=>{if(q.type()==='error')errors.push(q.text().slice(0,225))});
      const tap=target=>touch?p.locator(target).tap():p.locator(target).click();
      const snap=async name=>{
        if(!out)return;
        await p.waitForTimeout(255);await p.screenshot({path:path.join(out,id+'-'+name+'.jpg'),quality:94})
      };
      async function open(key,label){
         await tap('#radar');await p.locator('#seek9').fill(label);
         await tap('[data-place="'+key+'"]')
      }
      try{
         await p.goto(file+'#place=riverWest10',{timeout:98000});
         await p.waitForSelector('body[data-ready=true]',{timeout:100000});
         await p.waitForSelector('#action:visible');
         assert.match(await p.locator('#action').innerText(),/穿越澜江/);
         for(let i=0;i<2;i++){
            if(!i)await tap('#action');else {await open('riverEast10','曙湾日轮');await tap('#tryHere')}
            await p.waitForSelector('#choice1:visible');
            assert.match(await p.locator('#choice'+i).innerText(),i?/南水道/:/北水道/);
            await snap('menu'+i);await tap('#choice'+i);
            await p.waitForSelector('#jetGauge10[data-mode=foil]:visible');await p.waitForSelector('#navPoint:visible');
            assert.match(await p.locator('#navPoint').innerText(),i?/南线/:/北线/);
            const gauge=p.locator('#jetGauge10 b'),before=Number(await gauge.innerText());
            await tap('#accelerate10');await p.waitForTimeout(250);assert(Number(await gauge.innerText())>before);
            await tap('#decelerate10');
            await p.keyboard.down('w');await p.waitForTimeout(1420);await p.keyboard.up('w');
            await tap('#brake10');await snap('board'+i);
            const layout=await p.evaluate(()=>{
              const r=document.querySelector('#navPoint').getBoundingClientRect(),q=document.querySelector('#throttle10').getBoundingClientRect();
              return [r.left,r.top,innerWidth-r.right,q.top-r.bottom,innerWidth-q.right,innerHeight-q.bottom]
            });
            assert(layout.every(x=>x>=-1),id+' controls '+JSON.stringify(layout));
            await tap('#vehicle');await p.waitForSelector('#navPoint',{state:'hidden'});
            await p.waitForSelector('#speed',{state:'hidden'})
         }
         await open('sqA1','澜弓双帆');await tap('#warp');await p.waitForSelector('#shade',{state:'hidden'});
         await p.waitForFunction(()=>document.querySelector('#region').textContent.includes('澜弓双帆'));
         await snap('twins');await open('flowerAxis10','花汀云廊');await tap('#warp');await snap('water');
         assert.deepEqual(errors,[]);
         console.log('通过',id,'两端上板、调速与刹车、收板取消指引、双塔与花园入口')
      }catch(err){
         console.error(id,errors,(await p.locator('body').innerText()).slice(0,207));await snap('failed');throw err
      }finally{await p.close()}
   }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
