
'use strict';
// Build a disposable copy to inspect the hotels. Never attach the
// mock hotel key to the playable page, and do not read a personal profile.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const cwd=__dirname,srcDir=path.resolve(cwd,'../..');
const {chromium}=require(require.resolve('playwright',{paths:[cwd,path.join(srcDir,'光照工具')]}));
const get=file=>fs.readFileSync(path.resolve(cwd,file),'utf8'),src=name=>get(path.resolve(srcDir,name)),out=(f,s)=>fs.writeFileSync(path.resolve(cwd,f),s);
const args=process.argv.slice(2),requested=args.filter(x=>!x.startsWith('-'));
const outdir=path.resolve(args.find(a=>a.startsWith('--out='))?.slice(6)||fs.mkdtempSync(path.join(os.tmpdir(),'lodgings-')));
const catalog=args.includes('--catalog');
const width=args.includes('--large')?1560:944,height=Math.round(width*.60);
const civic=JSON.parse(src('civic.json')),shots=JSON.parse(get('views.json'));
const deck=catalog?{
   laguna:{eye:[-105,26.6,196],look:[-59,30.9,123.4],fov:53,minute:875},
   tide:{eye:[418.31,46.5,-473.99],look:[352.23,36.812,-576.623],fov:55,minute:999},
   palm:{eye:[-206.83,13.872,-227.61],look:[-267.34,17.77,-309],minute:865,fov:44},
   crescent:{eye:[22,52.76,41.1],look:[-44.63,39.22,-73.48],fov:57,minute:1056}
 }:shots;
if(catalog)for(let [id,hotel] of Object.entries(civic.hotels))for(let n of hotel.rooms){
  const k=Number(n);
  const time=[841,935,1018,752,615,834,908,816,1035,953,738,913];
  const shot={room:[id,k,false,false],minute:time[(k-1)%time.length],fov:(id==='crescent'?64:65)+2*(k%3)};
  if(id==='palm'||id==='tide'){
     const front=[-2.354,1.611,3.768,-2.446,1.409,-1.566,61];
     const left=[-6.816,1.535,1.825,-2.029,1.204,-.812,65];
     const seating=id==='tide'?[k===6?8.447:5.228,1.531,6.429,7.329,1.226,2.316,69]:[1.262,1.472,6.161,5.434,1.107,2.861,62];
     const corner=[.661,1.492,4.183,-3.336,1.415,-1.278,65];
     const shore=[-4.824,1.473,-1.112,-5.163,1.181,4.388,73];
     const custom=id==='palm'?{1:corner,3:seating,5:front,7:corner,8:front,10:left,11:corner,12:shore}:
          {3:front,4:corner,6:seating,8:front,9:left,11:corner,12:seating,13:front,15:corner,17:left,18:front,19:corner,21:corner,23:front};
     if(id==='tide'&&k===24)shot.minute=1069;
     if(custom[k]){
         shot.relative=custom[k];shot.fov=custom[k][6];
         if((id==='tide'&&k===4)||(id==='palm'&&k===11))shot.minute=1069
     }
  }else if(id==='laguna'){
     const y=8+(k-1)*4.48;
     if(k%3===1){
        shot.eye=[-59.643,y+1.583,127.201];shot.look=[-64.313,y+1.135,123.591]
     }else if(k%3===2){
        shot.eye=[-61.388,y+1.592,127.253];shot.look=[-64.261,y+1.135,123.367];shot.fov=73
     }else{
        shot.eye=[-59.47,y+1.566,125.794];shot.look=[-64.015,y+1.135,124.253];shot.fov=72
     }
  }else if(id==='crescent'&&(k%4===0||k%5===0)){
     const y=14.4+(k-1)*4.65;
     shot.eye=[-44.058,y+1.624,-71.038];shot.look=[-37.036,y+.84,-74.657]
  }else if(id==='crescent'&&k%4===2){
     const y=14.4+(k-1)*4.65;
     shot.eye=[-51.69,y+1.62,-69.681];shot.look=[-51.7,y+1.257,-74.831]
  }
  deck[id+'-'+n]=shot
}
if(catalog){
  for(const [id,h] of Object.entries(civic.hotels)){
    for(const key of [id,...h.rooms.map(n=>id+'-'+n)]){
      if(shots[key])deck[key]=shots[key];
      if(!deck[key])throw Error('缺少酒店机位 '+key)
    }
  }
}
const script=src('build.py'),parts=JSON.parse(script.match(/parts=(\[.*?\])/)[1].replaceAll("'",'"'));
const JS=parts.map(key=>{
 let text=['art103','人物素材/islanders103'].includes(key)?
  require('node:child_process').execFileSync(process.env.PYTHON||'python3',['-B',path.resolve(srcDir,'build.py'),'--module',key],{encoding:'utf8',maxBuffer:32*1024*1024}):
  src(key+'.js');
 if(key==='resort')text=text.replace('return {sites,visit,lift,','return {motion:keysAndShades,root:world9,sites,visit,lift,');
 if(key==='play')text=text.replace(/requestAnimationFrame\(run\);?/g,'').replace('network();','window.hotelReady=true;').replace('Lookout.show();','state.started=true;');
 if(key==='scene')text=text.replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true');
 return text
}).join('\n;\n')+'\n;\n'+get('../waitRide10.js')+'\nwindow.auditWalking=()=>'+get('walkvalidation.js')+'\n;\nwindow.verifySessions=()=>'+get('interactionAudit.js')+'\n;\n'+get('screen.js');
const css=['game','journey','galleria10','ninth','connections10','builder9','closet103'].map(f=>src(f+'.css')).join('\n');
const html=src('layout.html').replace('/*styles*/',()=>css).replace('<!--LIB-->',()=>'<script>'+src('three.min.js')+'</script>')
 .replace('/*data*/',()=>src('site.json')).replace('/*catalog*/',()=>JSON.stringify(civic)).replace('/*modules*/',()=>JS);
if(args.includes('--check')){
  new Function(JS);
  console.log('Syntax checked',parts.length,'modules',Buffer.byteLength(JS));
  process.exit(0)
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hotel-audit-'));
const target=path.join(dir,'local.html');
fs.writeFileSync(target,html);fs.mkdirSync(path.resolve(cwd,outdir),{recursive:true});
async function main(){
 const t=Date.now(),errors=[];
 const browser=await require('../launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:[
  '--enable-unsafe-swiftshader','--disable-background-networking','--disable-dev-shm-usage','--no-first-run','--disable-extensions'
 ]});
 try{
  const p=await browser.newPage({offline:true,viewport:{width,height},deviceScaleFactor:1});
  await p.route('http**://**/*',r=>r.abort());
  p.on('pageerror',e=>{errors.push(e.stack?.slice(0,1440)||e.message);console.log('runtime error',errors.at(-1))});
  p.on('console',e=>{if(e.type()==='error'&&errors.length<8){errors.push(e.text().slice(0,1840));console.log('error',errors.at(-1))}});
  p.on('crash',()=>errors.push('page crashed'));
  await p.goto(pathToFileURL(target).href,{waitUntil:'load',timeout:170000});if(errors.length)throw Error(errors[0]);
  await p.waitForFunction(()=>window.hotelReady,null,{timeout:130000});
  let results={loadedMs:Date.now()-t,errors};
  console.log('Loaded in',results.loadedMs,'ms');
  if(!args.includes('--no-test')){
    results.walk=await p.evaluate(()=>window.auditWalking());
    console.log('walk',results.walk.passed,results.walk.walks,results.walk.bad.length,JSON.stringify(results.walk.bad.slice(0,6)).slice(0,1060));
    results.finance=await p.evaluate(()=>window.hotelAudit());
    results.activity=await p.evaluate(()=>window.verifySessions());console.log('activities',results.activity);
    console.log('account',JSON.stringify(results.finance).slice(0,1100));
  }
  results.usage=await p.evaluate(()=>window.geometryUsage());
  console.log('mesh',JSON.stringify(results.usage).slice(0,660));
  out(outdir+'/report.json',JSON.stringify(results,null,2));
  if(!args.includes('--no-draw'))for(let [key,shot] of Object.entries(deck)){
     if(!catalog&&requested.length&&!requested.includes(key))continue;
     const before=Date.now();
     const result=await p.evaluate(shot=>window.captureHotel(shot),shot);
     if(result.img)out(outdir+'/'+key+'.jpg',Buffer.from(result.img.split(',')[1],'base64'));
     console.log('shot',key,Date.now()-before,result.draws,result.tris,result.note||'');
     if(errors.length)break;
  }
  out(outdir+'/report.json',JSON.stringify(results,null,2));
  if(results.usage.malformed||[results.activity,results.walk,results.finance].some(r=>r?.bad?.length))throw Error('酒店验收未通过，见 '+outdir+'/report.json');
  if(results.finance&&results.finance.passed.length!==Object.values(civic.hotels).reduce((k,h)=>k+h.rooms.length,0))throw Error('客房数不符');
  if(errors.length)throw Error(errors[0]);
  // Previews come from the actual furnished room at each address. A preview
  // never uses a player's photos, possessions or saved session.
  if(catalog){
     const sharp=require(require.resolve('sharp',{paths:[__dirname,path.join(srcDir,'光照工具')]}));
     const urls={};
     for(let [key,q] of Object.entries(deck)){
        let input=path.resolve(cwd,outdir,key+'.jpg');
        const img=await sharp(input).resize(q.room?420:825,q.room?252:377,{fit:'cover',position:q.room?'center':'centre'}).webp({quality:q.room?80:87,effort:5}).toBuffer();
        urls[key]='data:image/webp;base64,'+img.toString('base64')
     }
     out(outdir+'/lodging10.js','// In-game photographs from 检查工具/酒店/render.cjs --catalog\nconst IslandPhotos10='+JSON.stringify(urls)+';\n')
  }

 }finally{
   await browser.close();
   if(fs.existsSync(target))fs.unlinkSync(target);fs.rmdirSync(dir)
 }
 if(errors.length)process.exitCode=1
}
main().catch(e=>{console.error(e);process.exitCode=1})
