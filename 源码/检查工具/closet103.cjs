'use strict';
// Real UI, local saves and renderer. Expose assertions only on a temporary
// copy, just as in check.cjs. No real browser session or user save is used.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const launch=require('./launchCheck10.cjs');
const out=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'looks-shots-'));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'looks-page-')),file=path.join(tmp,'scene.html');
const tag='})();</script></body>',src=fs.readFileSync(path.resolve(__dirname,'../../双莓岛_一起度假.html'),'utf8');
assert.equal(src.split(tag).length,2);
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(file,src.replace(tag,()=>`
  window.wardrobeQA={
    state:()=>({profile:Citizen.profile,seat:state.seat,model:partnerModels[state.seat].type,mode:state.modal,
      dye:partnerModels[state.seat].root.userData.islandShirt9.value,frame:ren.info.render.frame}),
    avatar:()=>{state.third=true;state.started=true;state.wave=performance.now()+2431},
    join:()=>{state.peer={x:P.x+2.7,y:P.y,z:P.z+1.4,yaw:0,bank:0,speed:0,mode:'',warp:0,
               appearance:{model:'blue',face:'round',body:'soft',hair:'ribbon',top:'tee'},outfit:1};Outfit9.update();
      const [a,b]=partnerModels;
      const cloth=m=>m.root.getObjectByName(m.type+' · uniform');
      return [a.type,b.type,a.root!==b.root,a.bones[0]!==b.bones[0],cloth(a).geometry.index!==cloth(b).geometry.index,
            a.root.userData.islandShirt9.value,b.root.userData.islandShirt9.value]},
    leave:()=>{state.peer=null;Outfit9.update()},
    purchase:()=>Citizen.act('buy',{item:'breeze'}),
    enroll:()=>Citizen.register('海盐测试','looks-session-103',Citizen.profile.id),
    signout:()=>Citizen.logout(),
    signin:()=>Citizen.login('海盐测试','looks-session-103',Citizen.profile.id)
  };
`+tag));
const profiles={desk:[1420,864,false],phone:[390,844,true],wide:[844,390,true],small:[320,568,true]};
(async()=>{
 let browser;
 try{
   browser=await launch(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run']});
   for(const id of process.argv.length>2?process.argv.slice(2):['desk','phone','wide']){
     const [width,height,touch]=profiles[id];
     const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:true});
     const errors=[];
     p.on('pageerror',e=>{console.error('JS',e.message);errors.push(e.message)});
     p.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败')){
       console.error(m.text().slice(-900));errors.push(m.text().slice(-500))
     }});
     p.setDefaultTimeout(26000);
     const el=s=>p.locator(s).first();
     const tap=async s=>touch?el(s).tap():el(s).click();
     const read=async()=>p.evaluate(()=>wardrobeQA.state());
     const shot=async name=>{
       await p.waitForTimeout(352);
       await p.screenshot({path:path.join(out,id+'-'+name+'.jpg'),quality:96})
     };
     const inspect=async()=>{
       await p.waitForFunction(()=>document.getElementById('portraitView103')?.height>155);
       const issues=await p.evaluate(()=>{
         const bad=[],r=document.getElementById('choices103');
         for(const s of ['#mirror103','#choices103','#tabs103','#save103','#cancel103','#restore103','#close']){
           const e=document.querySelector(s),q=e.getBoundingClientRect();
           if(q.x<-.5||q.y<-.5||q.right>innerWidth+.5||q.bottom>innerHeight+.5||q.height<24)bad.push([s,q.toJSON()]);
         }
         if(r.scrollWidth>r.clientWidth+2)bad.push('sideways scrolling');
         const cv=document.getElementById('portraitView103');
         const pixels=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
         let alpha=0,count=0;
         for(let i=3;i<pixels.length;i+=68){count++;if(pixels[i]>200)alpha++}
         if(alpha<.019*count||alpha>.98*count)bad.push(['empty or opaque preview',alpha,count]);
         return bad
       });
       assert.deepEqual(issues,[])
     };
     try{
       await p.goto(pathToFileURL(file).href,{timeout:120000});
       await p.waitForSelector('body[data-ready=true]',{timeout:160000});
       await p.waitForTimeout(1103);console.log(id,'ready');
       const start=await read();
       if(touch){await tap('#pilotBag');await tap('#looksBag103')}
       else await p.keyboard.press('u');
       await inspect();await shot('01-start');
       await tap('[data-panel="1"]');await tap('[data-slot="face"][data-id="round"]');
       await inspect();await shot('02-head');
       await tap('#left103');await tap('#right103');
       await tap('[data-panel="0"]');await tap('[data-set="1"]');await tap('#pose103');
       await inspect();await shot('03-walk');
       await tap('[data-panel="4"]');await tap('[data-print="orchid"]');
       assert(await el('#save103').isDisabled());await inspect();await shot('04-print');
       assert.deepEqual((await read()).profile.appearance,start.profile.appearance);
       assert.equal((await read()).profile.wear,'');assert.equal((await read()).dye,0);
       await tap('#restore103');assert(await el('#restore103').isDisabled());
       await tap('#cancel103');if(touch)await tap('#close');
       await tap('#civil');await tap('#looksHome103');
       await tap('[data-slot="model"][data-id="blue"]');await inspect();await shot('05-blue');
       await tap('[data-panel="2"]');await tap('[data-slot="glasses"][data-id="gold"]');await inspect();await shot('06-blueHead');
       await tap('[data-panel="3"]');await tap('[data-slot="bottom"][data-id="trousers"]');
       await tap('[data-slot="denim"][data-id="jeans"]');await inspect();await shot('07-blueOutfit');
       await tap('#save103');await p.waitForSelector('#looksHome103');
       const after=await read();assert.equal(after.model,'blue');
       assert.equal(after.profile.cash,start.profile.cash);assert.equal(after.profile.appearance.glasses,'gold');
       assert.equal(after.profile.appearance.bottom,'trousers');assert.equal(after.profile.appearance.denim,'jeans');
       const joined=await p.evaluate(()=>{const items=wardrobeQA.join();wardrobeQA.leave();return items});
       assert.deepEqual(joined,['blue','blue',true,true,true,0,1]);
       await tap('#close');
       if(!touch){
         assert((await p.evaluate(()=>wardrobeQA.purchase())).ok);
         await p.keyboard.press('u');await tap('[data-panel="4"]');await tap('[data-print="breeze"]');
         assert(await el('#save103').isEnabled());await tap('#save103');await p.waitForSelector('#portraitView103',{state:'detached'});
         assert.equal((await read()).dye,1);
         assert((await p.evaluate(()=>wardrobeQA.enroll())).ok);
         assert((await p.evaluate(()=>wardrobeQA.signout())).ok);
         assert.deepEqual((await read()).profile.appearance,{});
         assert((await p.evaluate(()=>wardrobeQA.signin())).ok);
         assert.deepEqual((await read()).profile.appearance,{...after.profile.appearance,top:'shirt'});
         await p.keyboard.press('u');await tap('[data-panel="1"]');await tap('[data-slot="eyes"][data-id="hazel"]');
         await p.keyboard.press('Escape');await p.waitForSelector('#portraitView103',{state:'detached'});
         assert.notEqual((await read()).profile.appearance.eyes,'hazel');
         await p.evaluate(()=>wardrobeQA.avatar());await shot('08-inGame')
       }
       assert.deepEqual(errors,[]);console.log('通过',id,'人物预览、试穿隔离、还原与保存、双角色同款')
     }catch(e){
       await shot('failed').catch(()=>{});
       console.error(id,await p.locator('body').innerText().then(t=>t.slice(-400)).catch(()=>null));
       throw e
     }finally{await p.close()}
   }
 }finally{if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
