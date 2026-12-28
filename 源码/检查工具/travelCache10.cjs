// Travel between the same buildings and back in one offline session.
// Resource lifetime, not renderer throughput, is the purpose of this test.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'twin-travel-')),file=path.join(folder,'tour.html');
const out=path.resolve(process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'twin-travel-report-')));
const html=fs.readFileSync(path.resolve(__dirname,'../../双莓岛_一起度假.html'),'utf8');
const marker='})();</script></body>';
// The fixture is appended only in a temporary page. All motion between
// addresses, rendering, clocks and streaming continue to use the game.
function fixture(){
  const fixed=['start','mall','A','D','C1','C2','palm','tide','laguna','crescent','airportHall','nightSea','meadowG04',
    'crestTop','mistLake','karstWest','pearlCruiseNorth','pearlAquarium10','pbA1','jwA1','jwP1','inclineRidge10','valeWing',
    'citystep_walk0','citylake_grove','sailWalk10','citywork_podium','ibis','brisa','start'];
  const list=[...fixed.slice(0,10),...Boroughs10.areas.map(q=>q.id),...fixed.slice(10)];
  let losses=0;
  canv.addEventListener('webglcontextlost',()=>losses++);
  window.tourStops=()=>list;
  window.walkCircuit=async(id,mode)=>{
    sound.enabled=false;state.started=true;
    if(mode!==fxPreference){fxPreference=mode;resFactor=1;resize()}
    IslandClock.send({minutes:821,rate:0},false,true);
    const t=performance.now();
    if(!warpTo(id,{silent:true}))throw Error('该地标没有可用落点 '+id);
    const yaw=P.yaw;
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    await frame();
    const entry=performance.now()-t;
    for(let delta of [.82,-.82,0]){
       P.yaw=yaw+delta;await frame()
    }
    await frame();
    const sign=R8.signCache.stats,m=Forms10.metrics;
    return {id,entry:Math.round(entry),elapsed:Math.round(performance.now()-t),losses,
      textures:ren.info.memory.textures,geometries:ren.info.memory.geometries,programs:ren.info.programs.length,
      signs:sign.bytes,cap:sign.capacity,painted:sign.painted,dropped:sign.dropped,
      loaded:m.builds,evicted:m.releases,standing:m.live,vertices:m.residentBytes,peak:m.peak,
      ok:Number.isFinite(P.x+P.y+P.z)&&!ren.getContext().isContextLost()&&$('err').hidden}
  }
}
assert.equal(html.split(marker).length,2);
fs.writeFileSync(file,html.replace(marker,()=>';('+fixture.toString()+')();\n'+marker));
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const mode=process.env.MODE||'auto',laps=Number(process.env.LAPS||3),issues=[];
  assert(['auto','light','high'].includes(mode)&&Number.isInteger(laps)&&laps>=2&&laps<=8);
  const b=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--no-first-run','--disable-background-networking','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  try{
    const p=await b.newPage({viewport:{width:1200,height:716},offline:true});
    p.on('pageerror',e=>issues.push(e.message));p.on('crash',()=>issues.push('page crash'));
    p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(-182))});
    const session=await p.context().newCDPSession(p);
    await p.addInitScript(k=>localStorage.setItem('isles.graphics.v8',k),mode);
    await p.goto(pathToFileURL(file).href,{waitUntil:'commit',timeout:110000});
    await p.waitForFunction(()=>document.body?.dataset.ready||document.getElementById('err')?.hidden===false,null,{timeout:128000});
    const stops=await p.evaluate(()=>window.tourStops());
    const read=async()=>{const v=await session.send('Runtime.getHeapUsage');return {heap:Math.round(v.usedSize/1048576),backing:Math.round(v.backingStorageSize/1048576)}};
    const rounds=[];
    for(let i=0;i<laps;i++){
      const row=[];
      for(let id of stops){
         const data=await p.evaluate(([id,k])=>window.walkCircuit(id,k),[id,mode]);row.push(data);
         assert.ok(data.ok&&data.losses===0&&data.signs<=data.cap&&data.loaded-data.evicted===data.standing,JSON.stringify(data));
         assert.deepEqual(issues,[])
      }
      const last=row.at(-1),before=await read();
      // Compare live data between rounds. Do not use this run for frame-time results.
      await session.send('HeapProfiler.collectGarbage');const retained=await read();
      const max=key=>Math.max(...row.map(x=>x[key]));
      rounds.push({round:i+1,landings:row.length,before,retained,maxSignBytes:max('signs'),maxResident:max('vertices'),
        geometries:last.geometries,textures:last.textures,programs:last.programs,painted:last.painted,dropped:last.dropped,
        loaded:last.loaded,evicted:last.evicted,home:last.standing});
      console.log(JSON.stringify(rounds.at(-1)));
      fs.writeFileSync(path.join(out,'round'+(i+1)+'.json'),JSON.stringify(row,null,1));
      fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({mode,rounds,issues},null,1))
    }
    const a=rounds.at(-2),z=rounds.at(-1);
    assert(z.loaded>a.loaded&&z.evicted>a.evicted&&z.dropped>a.dropped);
    assert.equal(z.home,a.home);
    assert(z.retained.heap<a.retained.heap+60&&z.retained.backing<a.retained.backing+108,'检查重复换区后的剩余数据');
    assert(z.geometries<a.geometries+200&&z.textures<a.textures+90,'检查远离后的图形回收');
    assert.deepEqual(issues,[]);
    // Release the debugging channel before closing the heavy WebGL
    // context. Otherwise a pending heap notification can outlive the page.
    await session.detach();
    await p.close()
  }finally{await b.close()}
})().catch(e=>{console.error(e.stack?.slice(-1160)||e);process.exitCode=1}).finally(()=>{fs.unlinkSync(file);fs.rmdirSync(folder)});
