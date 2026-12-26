const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require(require.resolve('playwright',{paths:[__dirname,require('path').resolve(__dirname,'../光照工具')]})),{pathToFileURL}=require('url');
const dir=process.env.OUT||fs.mkdtempSync(require('path').join(require('os').tmpdir(),'berry-photos8-'));fs.mkdirSync(dir,{recursive:true});const file=pathToFileURL(process.env.HTML||require('path').resolve(__dirname,'../../双莓岛_一起度假.html')).href;
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling']});
 let p,error=[],phase='';
 try{
 for(let port of [true,false]){
   const width=port?390:1424,height=port?844:846,nm=port?'v':'pc';
   p=await b.newPage({viewport:{width,height},acceptDownloads:true,hasTouch:port,isMobile:port});
   const click=async s=>{phase=s;return port?p.locator(s).tap():p.locator(s).click()},snap=async n=>{await p.waitForTimeout(320);await p.screenshot({path:dir+'/'+nm+'_'+n+'.jpg',quality:92})};
   p.on('pageerror',e=>{console.error(e.stack);error.push(e.message)});p.on('console',m=>{if(m.type()==='error')error.push(m.text().slice(-170))});
   p.setDefaultTimeout(16000);await p.goto(file,{timeout:98000});await p.waitForSelector('body[data-ready]',{timeout:98000});await p.waitForTimeout(551);
   const act=k=>click('[data-key="'+k+'"]'),start=async k=>{await click('#help');await click('[data-command=outing]');await click('[data-trip='+k+']');await click('#tripDo')};
   await click('#help');await click('[data-command=outing]');await click('#tripViews');await p.waitForSelector('[data-activity=scenic]');await snap('panorama');
   for(let i=1;i<8;i++){
     await act('KeyD');if(i===1||i===4)await act('KeyC');if(!port||i===4||i===5)await snap('panorama'+i);
   }
   await act('KeyE');await p.waitForTimeout(750);await act('KeyQ');await p.waitForSelector('#experience',{state:'hidden'});console.log('real views',nm,await p.locator('#region').innerText());
   await start("coral");await snap('table');
   for(let j=0;j<3;j++){
     for(let k=0;k<3;k++){
       let turns=[[1,3,2],[3,2,1],[2,1,3]][j][k];
       for(let r=0;r<turns;r++)await act('KeyQ');await act('KeyE')
     }
     await p.waitForTimeout(2144);await snap('school'+j);
     for(let k=0;k<j;k++)await act('KeyD');await act('KeyE');await p.waitForTimeout(808);await snap('found'+j);
     if(j<2)await act('KeyR');
   }
   await act('KeyQ');await click('#fieldGuide');await snap('card');
   const rec=await p.evaluate(()=>Array.from(document.querySelectorAll('#specimens img')).map(o=>[o.naturalWidth,o.naturalHeight]));
   console.log('fish',nm,JSON.stringify(rec));assert.equal(rec.length,3);
   await click('#close');await click('#exitTrip');await start('lodge');await click('#choice2');await click('#choice0');await p.waitForTimeout(752);await click('#action');await click('#choice0');await click('#choice2');await p.waitForTimeout(1352);await click('#action');await click('#choice2');await p.waitForTimeout(1032);await snap('stars');
   await act('KeyE');await click('#action');await click('#choice4');await click('#choice1');await click('#choice1');await click('#choice0');await p.waitForTimeout(400);await snap('meal');
   await click('#action');await click('#choice0');await click('#choice0');
   if(!port){let download=p.waitForEvent('download');await p.keyboard.press('KeyP');let f=await download;await f.saveAs(dir+'/capture.png');console.log('export',fs.statSync(dir+'/capture.png').size)}
   await p.reload({timeout:98000});await p.waitForSelector('body[data-ready]',{timeout:98000});await p.waitForTimeout(622);await p.waitForSelector('#radar');await snap('walk');await click('#help');await click('[data-command=outing]');await click('#tripAlbum');await snap('saved');console.log('persisted',nm,await p.locator('#journalCount').innerText(),await p.locator('#journalPics button').count());await p.close()
 }
 assert.equal(error.length,0,error.toString())
 }catch(e){console.error('failed',phase,e.message.slice(-561));if(p&&!p.isClosed())await p.screenshot({path:dir+'/fail.jpg'});process.exitCode=1}finally{await b.close()}
})()
