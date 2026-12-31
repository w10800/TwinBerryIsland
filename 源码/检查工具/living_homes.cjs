// One isolated WebGL tab. Run after build.py. No server, account or external assets.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../光照工具')]}));
const root=path.resolve(process.env.PROJECT||(fs.existsSync(path.resolve(__dirname,'replay/源码'))?path.resolve(__dirname,'replay'):path.resolve(__dirname,'../..')));
const read=f=>fs.readFileSync(f,'utf8');
const out=process.env.OUT?path.resolve(process.env.OUT):'';
function copy(dest){
 const game=read(path.join(root,'双莓岛_一起度假.html'));
 const seam='return {root,homes:D10.homes',end='})();</script></body>';
 if(game.split(seam).length!==2||game.split(end).length!==2)throw Error('请先在最新版源码下重新运行 build.py');
 const check=read(path.join(__dirname,'routeScan.js'));
 const camera=read(path.join(__dirname,'housingViews.js'));
 const extras=(process.env.CHECK_COMMON?'activities,arrivals':'').split(',').filter(Boolean);
 const common=extras.map(k=>'window.'+k+'=()=>'+read(path.join(root,'源码','检查工具',k+'.js'))+';').join('\n');
 // Keep the public window audit when exposing the original route fixture.
 const inside='return {homes,visit,directory,finish,apartment,row,court,gardenFloor,pools,';
 if(game.split(inside).length!==2)throw Error('住宅调试接口未找到或不唯一，请核对 quarters9.js 和当前构建。');
 const doc=game.replace(inside,inside+'blocks,doors,approach,point,shells,suites,stream,slide,')
  .replace(seam,'return {D10,root,homes:D10.homes')
  .replaceAll('requestAnimationFrame(run);','').replace('network();','')
  .replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true')
  .replace(end,()=>'\n;sound.enabled=false;'+read(path.join(__dirname,'waitRide10.js'))+'\nwindow.routeScan=()=>'+check+';\n'+camera+'\n'+common+'\n'+end);
 fs.writeFileSync(dest,doc)
}
async function main(){
 let b,errors=[];
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'resident-')),name=path.join(tmp,'test.html');
 try{
   copy(name);
   b=await chromium.launch({
      executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
      headless:true,args:['--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader','--disable-background-timer-throttling']
   });
   const width=+(process.env.W||960),height=Math.round(width*9/16);
   const tab=await b.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true});
   tab.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(-3000))}});
   tab.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
   await tab.goto(pathToFileURL(name).href,{timeout:85000});
   await tab.waitForFunction(()=>document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:110000});
   if(errors.length)throw Error('游戏启动失败');
   const result=await tab.evaluate(()=>{window.enterHood();return JSON.parse(window.routeScan())});
   console.log('住房通行实测',JSON.stringify(result));
   const actions=await tab.evaluate(()=>window.hoodActions());
   console.log('门厅、坐卧和选层',JSON.stringify(actions));
   if(process.env.CHECK_COMMON){
     for(let key of ['activities','arrivals']){
       const r=await tab.evaluate(k=>JSON.parse(window[k]()),key),bad=r.failed??r.bad;
       console.log(key,r.total??r.actions,bad.slice(0,8));
       if(bad.length)errors.push(key+' '+bad.length)
     }
   }
   const names=process.argv.slice(2);
   if(out||names.length){
     if(!out&&names.length)throw Error('指定 OUT 目录保存验收图');
     fs.mkdirSync(out,{recursive:true});
     fs.writeFileSync(path.join(out,'status.json'),JSON.stringify({result,actions},null,2));
     const shots=names.length?names:['towers','lobby','town','courtyard','suite','sky','roof'];
     for(const key of shots){
       const v=await tab.evaluate(([k,q])=>window.hoodShot(k,q),[key,process.env.MODE||'high']);
       console.log(key,v.details);fs.writeFileSync(path.join(out,key+'.jpg'),Buffer.from(v.image,'base64'));
       if(errors.length)break
     }
   }
   if(errors.length||result.failed.length||actions.failed.length)throw Error('请检查以上失败项')
 }finally{
   if(b)await b.close();
   fs.rmSync(tmp,{force:true,recursive:true})
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
