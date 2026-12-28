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
   const maps=await p.locator('.sheets10 a').evaluateAll(rows=>rows.map(a=>a.href));
   assert.equal(maps.length,4);
   for(const map of maps)assert(fs.statSync(url.fileURLToPath(map)).size>200000);
   assert.equal(fs.realpathSync(url.fileURLToPath(checked[2])),fs.realpathSync(path.join(home,'双莓岛_一起度假.html')));
   await cap('start');
   await click('.sky button:last-child');assert.equal((await p.textContent('time')),'20:02');
   await click('#film');await p.waitForFunction(()=>document.querySelector('video').currentTime>.12);await cap('film');
   const vi=await p.evaluate(()=>{const v=document.querySelector('video');return [v.videoWidth,v.videoHeight,v.duration]});
   assert(vi[0]===1920&&vi[1]===1080&&Math.abs(vi[2]-150)<.01);
   await click('.close');
   await click('#classic101');
   await p.waitForFunction(()=>{const v=document.querySelector('video');return v.currentTime>.12&&Math.abs(v.duration-80)<.01});
   await cap('coast');await click('.close');
   await click('#classic10');await p.waitForFunction(()=>{const v=document.querySelector('video');return v.currentTime>.12&&v.duration>250});
   await cap('classic');await click('.close');
   await click('#zones button:nth-child(2)');await cap('architecture');
   assert.equal(await p.locator('.card').count(),40);
   await click('.card');
   await p.waitForFunction(()=>document.querySelector('#big').naturalWidth>1200);
   assert.equal(await p.locator('#is').getAttribute('aria-pressed'),'true');
   await click('#was');
   await p.waitForFunction(()=>document.querySelector('#big').naturalWidth>1200);
   assert.match(await p.locator('#big').getAttribute('src'),/^007_/);
   assert.equal(await p.locator('#was').getAttribute('aria-pressed'),'true');await cap('oldroom');
   await click('#is');
   await p.waitForFunction(()=>document.querySelector('#big').naturalWidth>1200);
   assert.match(await p.locator('#big').getAttribute('src'),/^201_/);
   await cap('newroom');await click('.close');
   await p.locator('#search102').fill('暗房与镜头');
   assert.equal(await p.locator('.card').count(),1);
   await click('.card');
   assert.match(await p.locator('#visit').getAttribute('href'),/#place=wardarts&door=10$/);
   await click('.close');
   await click('#zones button:nth-child(4)');await cap('wild');
   assert.equal(await p.locator('.card').count(),8);
   await click('.card');await p.waitForFunction(()=>document.querySelector('#big').naturalWidth>1200);await cap('view');assert.match(await p.locator('#visit').getAttribute('href'),/#place=valeWing$/);
   await click('.next');assert.equal(await p.textContent('#position'),'02 / 08');
   await p.keyboard.press('ArrowLeft');assert.equal(await p.textContent('#position'),'01 / 08');
   await p.keyboard.press('ArrowLeft');assert.equal(await p.textContent('#position'),'08 / 08');
   await p.keyboard.press('Escape');await p.waitForSelector('dialog',{state:'hidden'});
   await p.locator('#search102').fill('树梢的灯');
   assert.equal(await p.locator('.card').count(),1);
   await click('.card');assert.match(await p.locator('#visit').getAttribute('href'),/#place=valeNest$/);
   await click('.close');
   await p.locator('#search102').fill('镜山湖石漂湾');
   assert(await p.locator('.card').count()>=3);
   await click('.card');
   assert.match(await p.locator('#visit').getAttribute('href'),/#place=skipStone100$/);
   assert.equal(await p.locator('#visit').getAttribute('title'),'前往镜山湖 · 石漂湾');
   await click('.close');
   await p.locator('#search102').fill('镜山湖松涛湾');
   assert(await p.locator('.card').count()>=1,'原来的图鉴地点也应能检索');
   await p.locator('#search102').fill('一张没有匹配的照片');
   assert.equal(await p.locator('.card').count(),0);
   assert.match(await p.locator('.noresult').textContent(),/没有匹配/);
   await click('#zones button:nth-last-child(2)');
   assert.equal(await p.locator('.card').count(),128);
   await click('#zones button:last-child');assert.equal(await p.locator('.card').count(),256);
   if(id==='web'){
     const count=await p.evaluate(async()=>{
      document.querySelector('#zones button:last-child').click();
      const cards=document.querySelectorAll('.card');
      let total=0,unique=new Set(),stops=new Set(),doors=0,comparisons=0;
      for(let el of cards){
       el.click();let pic=document.querySelector('#big');
       await pic.decode();
       if(pic.naturalWidth<1200||pic.naturalHeight<700)throw Error('Image resolution '+pic.alt);
       const here=document.querySelector('#visit');
       const entry=shots.find(q=>q.file===decodeURIComponent(new URL(pic.src).pathname.split('/').pop()));
       if(!entry||here.hash!=='#place='+encodeURIComponent(entry.stop)+(entry.door?'&door='+entry.door:'')||here.title!=='前往'+entry.address)
         throw Error('Missing visit '+pic.alt);
       if(here.pathname!==new URL(document.querySelector('.play').href).pathname)throw Error('Wrong edition '+pic.alt);
       if(entry.door)doors++;
       const versions=document.querySelector('#editions');
       if(versions.hidden===!!entry.pair)throw Error('Wrong comparison state '+entry.id);
       if(entry.pair){
         const vs=document.querySelector(entry.id>128?'#was':'#is');
         vs.click();await pic.decode();
         const other=shots.find(a=>a.id===entry.pair);
         if(!other||pic.alt!==other.name||other.pair!==entry.id)throw Error('Wrong comparison '+entry.id);
         document.querySelector(entry.id>128?'#is':'#was').click();
         await pic.decode();if(pic.alt!==entry.name)throw Error('Wrong return '+entry.id);
         comparisons++
       }
       stops.add(document.querySelector('#visit').hash);unique.add(pic.src);document.querySelector('dialog').close();total++
      }
      return [total,unique.size,stops.size,doors,comparisons]
     });
     assert.deepEqual(count,[256,256,159,16,44]);
   }
   console.log(id,'已核对 256 张照片、22 组新旧对照、16 处街坊入口、4 张地图、3 部短片、筛选、搜索和游戏入口。');
   await p.close()
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
