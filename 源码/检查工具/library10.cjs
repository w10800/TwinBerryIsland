'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../光照工具')]}));
const {pathToFileURL}=require('node:url');
const base=path.resolve(process.env.PROJECT||(fs.existsSync(path.join(__dirname,'replay/源码'))?path.join(__dirname,'replay'):path.resolve(__dirname,'../..')));
const out=process.env.OUT&&path.resolve(process.env.OUT);
const html=path.join(base,'双莓岛_一起度假.html');
const read=file=>fs.readFileSync(file,'utf8');
const local=k=>read(path.join(__dirname,k+'.js'));
function saveBrowserCopy(dest){
 const doc=read(html),end='})();</script></body>';
 assert(doc.includes('const Library10=')&&doc.split(end).length===2,'请先构建含林荫书房的游戏网页。');
 const extras=(process.env.CHECK_COMMON?'activities,arrivals,paths':'').split(',').filter(Boolean);
 const htmlCheck=extras.map(k=>'window.'+k+'=()=>'+read(path.join(base,'源码','检查工具',k+'.js'))+';').join('\n');
 const code=doc.replaceAll('requestAnimationFrame(run);','').replace('network();','')
  .replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true')
  .replace(end,()=>'\n;sound.enabled=false;window.examine=()=>'+local('checkLibrary10')+';window.toLibrary=()=>{state.started=true;warpTo("J");discover()};\n'+local('libraryViews')+'\n'+htmlCheck+'\n'+end);
 fs.writeFileSync(dest,code)
}
async function main(){
 let b,errors=[];
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wood-library-')),page=path.join(tmp,'library.html');
 try{
   saveBrowserCopy(page);if(out)fs.mkdirSync(out,{recursive:true});
   b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||
     (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
     args:['--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader']});
   const width=+(process.env.W||1144),height=Math.round(width*9/16);
   const p=await b.newPage({viewport:{width,height},offline:true,deviceScaleFactor:1});
   p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
   p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(-1100));console.error(errors.at(-1))}});
   await p.goto(pathToFileURL(page).href,{timeout:98000});
   await p.waitForFunction(()=>document.body.dataset.ready==='true'||!document.querySelector('#err').hidden,null,{timeout:99000});
   if(errors.length)throw Error('页面启动失败');
   const result=await p.evaluate(()=>JSON.parse(window.examine()));
   console.log('实体与互动',JSON.stringify(result));if(result.failed.length)errors.push('通行或实体未通过');
   if(process.env.CHECK_COMMON){
    for(let key of ['activities','arrivals','paths']){
      const r=await p.evaluate(k=>JSON.parse(window[k]()),key),bad=r.failed??r.bad;
      console.log(key,r.total??r.actions??r.cases,bad.slice(0,8));
      if(bad.length)errors.push(key+' '+bad.length)
    }
   }
   await p.evaluate(()=>window.toLibrary());
   if(out){
    fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2));
    const list=process.argv.slice(2);
    for(let k of list.length?list:['atrium','loft','books','facade','lounge','lantern']){
      const v=await p.evaluate(([k,q])=>window.LibraryView(k,q),[k,process.env.MODE||'high']);
      console.log(k,v.info);fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v.image,'base64'));
      if(errors.some(x=>x.includes('shader')))throw Error('材质编译失败')
    }
   }
   const press=sel=>p.locator(sel).click({timeout:4500});
   const picture=async k=>{if(out)await p.screenshot({path:path.join(out,k+'.jpg'),quality:93})};
   await p.evaluate(()=>window.toLibrary());
   await p.keyboard.press('KeyE');
   await p.waitForSelector('#folioJ',{timeout:5000});
   const words=[];
   for(let n=1;n<=6;n++){
      const el=p.locator('#folioJ');
      await el.waitFor({state:'visible'});words.push(await p.locator('.textJ h3').textContent());
      await picture('journal'+n);await press('#detailJ');
      assert.equal(await p.locator('#detailJ').getAttribute('aria-expanded'),'true');
      await press('#detailJ');if(n===3)await press('#bookmarkJ');
      await press('#nextJ')
   }
   assert.equal(new Set(words).size,6);
   await press('#close');await p.keyboard.press('KeyE');
   assert.equal(await p.locator('.textJ h3').textContent(),words[2]);
   await p.keyboard.press('ArrowRight');
   assert.equal(await p.locator('.textJ h3').textContent(),words[3]);
   await press('#folioJ');assert.equal(await p.locator('.zoomJ').count(),1);
   await press('#folioJ');await press('#indexJ');
   assert.equal(await p.locator('[data-leaf]').count(),6);await picture('contents');
   await press('[data-leaf="5"]');
   for(const size of [[390,844],[833,394]]){
     await p.setViewportSize({width:size[0],height:size[1]});
     const ok=await p.evaluate(()=>{const el=document.querySelector('#sheet');return el.scrollWidth<=el.clientWidth+1});
     if(!ok)errors.push('窄屏横向溢出 '+size);
     await picture('mobile'+size[0]);await press('#nextJ')
   }
   await press('#exploreJ');
   await p.locator('#atlas').waitFor({state:'visible'});
   const active=await p.locator('.targets [aria-pressed=true]').getAttribute('data-place');assert.equal(active,'harborHub','手帐到地图的目标不符');
   console.log('翻页、图注、书签、目录、采风地和窄屏布局已验证');
   assert.deepEqual(errors,[])
 }finally{
   if(b)await b.close();
   fs.rmSync(tmp,{recursive:true,force:true})
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
