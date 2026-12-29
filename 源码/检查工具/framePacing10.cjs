// The disposable copy alone measures frame intervals. Warm-up on every move is 0.8 s.
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,require('node:path').resolve(__dirname,'../光照工具')]})),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'twinberry-pacing-'));
const out=path.resolve(process.env.OUT||tmp);fs.mkdirSync(out,{recursive:true});
const src=fs.readFileSync(process.env.HTML||path.resolve(__dirname,'../../双莓岛_一起度假.html'),'utf8');
const w=+(process.env.W||1440),h=+(process.env.H||850),tag=process.env.MODE||'auto',T=+(process.env.SECONDS10||12);
const target=path.resolve(tmp,'timing.html');
if(!(T>1&&T<=180))throw Error('SECONDS10 must be between 1 and 180');
let a=src.replace('function run(tm){','function run(tm){\n const t0=performance.now(); frameStart10(tm);');
for(const [text,next] of [
  ['IslandClock.tick(tm,dt);Life9.tick();','sample10.clock=performance.now()-t0;'],
  ['ticks.forEach(f=>f(state.time,dt))',';sample10.tick=performance.now()-t0-sample10.clock;'],
  ['actorsUpdate(t,dt);Trips.cast(t,dt);lighting(t,dt);discover();','sample10.motion=performance.now()-t0-sample10.clock-sample10.tick;'],
  ['updateHUD(tm);','sample10.hud=performance.now()-t0-sample10.clock-sample10.tick-sample10.motion;'],
  ['for(const refresh of detailCallbacks)refresh(cam,q,always);','sample10.details=performance.now()-t0ms10;'],
  ['bakedAt.copy(cam.position);bakedPhase=phase;','sample10.shadow=1;'],
  ['view.reflection.value=mirror.texture;view.bounce.value=1;','sample10.mirror+=1;'],
  ['optics.frame();Trips.afterFrame()',';record10(tm,performance.now()-t0);'],
]){
   if(!a.includes(text))throw Error(text);
   a=a.replace(text,()=>((next.includes('details=')?'const t0ms10=performance.now();':'')+text+next))
}
a=a.replace("packScene9.finish();\nresize();place",()=>fs.readFileSync(path.resolve(__dirname,'frameSample10.js'),'utf8')+'\npackScene9.finish();\nresize();place');
fs.writeFileSync(target,a);
function describe(records){
 const p=(ar,u)=>ar.slice().sort((a,b)=>a-b)[(u*(ar.length-1))|0]||0,mx=(ar)=>Math.max(...ar),r=x=>+x.toFixed(1);
 const rows=records.filter(f=>f.age>.8);let stamps=rows.map(r=>r.dt),s={n:rows.length,ms:[r(p(stamps,.5)),r(p(stamps,.95)),r(p(stamps,.99)),r(mx(stamps))],hitches:rows.filter(f=>f.dt>49.9).length,heavy:rows.filter(f=>f.dt>79).length,shadows:rows.filter(f=>f.shadow).length,mirrors:rows.filter(f=>f.mirror).length};
 const entry=records.filter(f=>f.age<=.8);
 s.entryCPU=entry.length?r(mx(entry.map(f=>f.cpu))):null;
 s.entryDelta=entry.length?r(mx(entry.map(f=>f.dt))):null;
 s.fps=r(rows.length*1000/(stamps.reduce((a,b)=>a+b,0)||1));
 for(const k of ['calls','triM','mainCalls','mainK','geos','maps','programs','heapMiB','cpu','tick','clock','hud','motion','details','gl','q','pix']){
   let a=rows.map(r=>r[k]||0);s[k]=[r(p(a,.5)),r(p(a,.95)),r(mx(a))]
 }
 return s
}
(async()=>{
 let b=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run','--disable-background-timer-throttling']});
 try{
   const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,offline:true});
   let errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
   p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,160))}});
   const boot=Date.now();
   await p.goto(pathToFileURL(target).href,{timeout:98000});
   await p.waitForFunction(()=>document.body.dataset.ready==='true',null,{timeout:100000});
   console.log('Ready',Date.now()-boot,'ms');
   await p.waitForTimeout(1500);
   console.log('Output',out,w,h,tag,T);
   let summary={};
   const scenes=['home','turn','jet','market','bridge','mall','airport','coast','marina','quay','skybridge','business','podium','inn','courtyard','riverside','terraces','pearlHouse','pearlPier','pearlCruise','vale','wild','forest','sail','incline','reef','grove','bird','scope'];
   const chosen=process.argv.length>2?process.argv.slice(2):scenes.slice();
   scenes.push('flyover','foyer','galleryN','ridge5E','atWest','arcade-mastHall','arcade-siltTen','east-E2Hall','east-E3Gallery','tideMall-foyer','tideMall-camera','laguna-entry','lagoon-twinDesk','dining-Pgate','waterclub-juicePrep','study-leafHall','market-nightStreet','riverstores-skyorder','bridges-moon');
   scenes.push('galleria','galleryBridge','galleryCourt');
   scenes.push(...["banyan45","egret45","terminal45","south45","ibis45","return45","hotelTea45","bayMirror45","baySleep45","laguna45","sailClub45","paperTerrace45","cargo45","seaRoom45","cafe45","shelf45","airDining45"]);
   for(let s of chosen){
      if(!scenes.includes(s))throw Error('Unknown scene '+s);
      let records=await p.evaluate(async ([k,mode,t])=>window.profile10(k,mode,t),[s,tag,T]);
      const v=describe(records);
      if(s==='flyover'){
         const a=records[0],z=records.at(-1);
         v.start=[a.x,a.y,a.z];v.end=[z.x,z.y,z.z];v.metres=Math.max(...records.map(e=>e.x))-a.x;
         v.height=[Math.min(...records.map(e=>e.y)),Math.max(...records.map(e=>e.y))];
         if(T>=42&&(v.metres<5400||v.height[1]<250||T>=87&&z.x>1840)){
            fs.writeFileSync(path.resolve(out,'flyover-failed.json'),JSON.stringify(records));
            throw Error('Incomplete flyover '+JSON.stringify(v))
         }
      }
      if(records.some(f=>f.mainCalls<0||f.mainCalls>f.calls||f.mainTriangles<0||f.mainTriangles>f.triM*1e6+.01))
         throw Error('主相机和整帧计数不符 '+s);
      summary[s]=v;console.log(s,JSON.stringify(v));
      fs.writeFileSync(path.resolve(out,s+'.json'),JSON.stringify(records));
      fs.writeFileSync(path.resolve(out,'result.json'),JSON.stringify(summary,null,2));
      if(!v.n||!records.every(f=>Number.isFinite(f.cpu)&&Number.isFinite(f.details)&&f.triM>0))throw Error('No valid frame samples');
      if(errors.length)throw Error(errors[0])
   }
 }finally{await b.close();fs.unlinkSync(target);if(out!==tmp)fs.rmdirSync(tmp)}
})().catch(e=>{console.error(e);process.exitCode=1})
