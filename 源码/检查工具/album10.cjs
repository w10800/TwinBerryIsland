// Run against an extracted full release. Never open a user profile.
'use strict';
const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const home=path.resolve(process.argv[2]||path.join(__dirname,'../..')),folder=path.join(home,'实机预览');
const album=path.join(folder,'00_第十版实机图鉴.html');
const dir=process.env.OUT;
(async()=>{
 if(dir)fs.mkdirSync(dir,{recursive:true});
 assert.ok(fs.existsSync(album),'请在完整版目录运行，或指定含有实机预览的双莓岛目录');
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--disable-background-networking','--no-first-run']});
 const errors=[];
 try{
  for(const [id,w,h,mobile] of [['web',1496,986,false],['phone',390,850,true],['wide',824,390,true]]){
   const p=await b.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,offline:true,acceptDownloads:true,reducedMotion:'reduce'});
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-255))});
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network request')});
   const click=async s=>mobile?p.locator(s).first().tap():p.locator(s).first().click();
   const cap=async name=>{if(!dir)return;await p.waitForTimeout(167);await p.screenshot({type:'jpeg',quality:90,path:dir+'/'+id+'-'+name+'.jpg'})};
   p.setDefaultTimeout(24200);
   await p.goto(url.pathToFileURL(album).href);
   const checked=await p.evaluate(async()=>{
     await Promise.all([...document.querySelectorAll('.scene')].map(x=>x.decode()));
     const game=document.querySelector('.play').href;
     const photos=Array.from(document.querySelectorAll('.card img'));
     for(let im of photos){im.loading='eager';await im.decode()}
     return [photos.length,document.documentElement.scrollWidth-innerWidth,game];
   });
   assert.equal(checked[0],128);assert(checked[1]<=1);
   assert.equal(fs.realpathSync(url.fileURLToPath(checked[2])),fs.realpathSync(path.join(home,'双莓岛_一起度假.html')));
   await cap('start');
   await click('.sky button:last-child');assert.equal((await p.textContent('time')),'20:09');
   await click('#film');await p.waitForFunction(()=>document.querySelector('video').currentTime>.12);await cap('film');
   const vi=await p.evaluate(()=>{const v=document.querySelector('video');return [v.videoWidth,v.videoHeight,v.duration]});
   assert(vi[0]===1920&&vi[1]===1080&&Math.abs(vi[2]-80)<.01);
   await click('.close');
   await click('#classic10');await p.waitForFunction(()=>{const v=document.querySelector('video');return v.currentTime>.12&&v.duration>250});
   await cap('classic');await click('.close');
   await click('#zones button:nth-child(3)');await cap('tower');
   assert.equal(await p.locator('.card').count(),8);
   await click('.card');await p.waitForFunction(()=>document.querySelector('#big').naturalWidth>1200);await cap('view');assert.match(await p.locator('#visit').getAttribute('href'),/#place=azureSalon10$/);
   await click('.next');assert.equal(await p.textContent('#position'),'02 / 08');
   await p.keyboard.press('ArrowLeft');assert.equal(await p.textContent('#position'),'01 / 08');
   await p.keyboard.press('ArrowLeft');assert.equal(await p.textContent('#position'),'08 / 08');
   await p.keyboard.press('Escape');await p.waitForSelector('dialog',{state:'hidden'});
   if(id==='web'){
     const count=await p.evaluate(async()=>{
      document.querySelector('#zones button').click();
      const cards=document.querySelectorAll('.card');
      let total=0,unique=new Set(),stops=new Set();
      for(let el of cards){
       el.click();let pic=document.querySelector('#big');
       await pic.decode();
       if(pic.naturalWidth<1200||pic.naturalHeight<700)throw Error('Image resolution '+pic.alt);
       if(!document.querySelector('#visit').hash.startsWith('#place='))throw Error('Missing visit '+pic.alt);
       stops.add(document.querySelector('#visit').hash);unique.add(pic.src);document.querySelector('dialog').close();total++
      }
      return [total,unique.size,stops.size]
     });
     assert.deepEqual(count,[128,128,93]);
   }
   console.log(id,'128 张照片、天色切换、两部短片、楼层筛选、翻页和进入游戏已核对。');
   await p.close()
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
