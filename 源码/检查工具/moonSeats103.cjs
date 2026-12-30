// Use the deployed game, its ordinary interaction point and both seat
// cameras on a throwaway profile. Do not record or upload a player photo.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../光照工具')]}));
const game=path.resolve(__dirname,'../../双莓岛_一起度假.html');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'berry-seats-')),file=path.join(tmp,'suite.html');
const out=process.env.OUT&&path.resolve(process.env.OUT);
if(out)fs.mkdirSync(out,{recursive:true});
function installSeatChecks(){
 window.onDeck47=(side,phase,minute)=>{
    const floor=61.76,ax=-59+side*3.257,az=122.2+3.685;
    const X=-59+side*5.713;
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    if(phase===0){
       if(Trips.active)Trips.leave(true);
       if(state.modal)closeSheet();
       introDone();clearKeys();stopMotion();
       state.third=false;state.peer=null;state.travel='';state.airborne=false;sound.enabled=false;
       fxPreference='high';resize();place(ax,az,side*PI*.5,-.178,floor);
       moveView(state.time,.08);discover();
       check(state.nearest?.label==='望月台 · 倚海小坐','nearest '+state.nearest?.label);
       interact()
    }else{
       if(phase===5){
          interact();check(!Trips.active&&hypot(P.x-ax,P.z-az)<.29&&abs(P.y-floor)<.06,'exit');
          return {exit:true}
       }
       Trips.press(phase===2||phase===3?'KeyR':'KeyQ')
    }
    check(Trips.active?.title==='望月台 · 海风','seat was not selected');
    const s=Trips.active;
    check(s.buttons.some(b=>b[0]==='KeyQ'),'tea camera not available');
    IslandClock.send({minutes:minute,rate:0},false,true);IslandClock.tick(performance.now(),.08);
    for(let i=0;i<4;i++){
       const t=state.time+=.064;
       for(const tick of ticks)tick(t,.064);
       Trips.tick(.064);Trips.lens(t,.064);actorsUpdate(t,.064);Trips.cast(t,.064);
       lighting(t,.064);optics.frame(true)
    }
    check(abs(cam.position.x-X)<.005&&abs(cam.position.y-floor-1.31)<.006,'eye drift');
    const cards=[],veils=[];
    Retreat10.root.traverseVisible(o=>{
       if(o.name==='等月 · 写给双莓的笺')cards.push(o);
       if(o.material?.name==='等月 · 透光缎')veils.push(o)
    });
    const sheet=cards.find(o=>Math.abs(o.matrixWorld.elements[12]-X)<.01);
    check(sheet?.material.map.image?.width>32,'undrawn card');
    check(veils.length===4&&veils.every(o=>o.material.map.image.width>32),'undrawn sail');
    const uv=[],q=new V();
    function add(p){
       const v=p.project(cam);
       uv.push([(.5+v.x*.5)*innerWidth,(.5-v.y*.5)*innerHeight]);
    }
    const g=sheet.geometry.attributes.position;
    for(let i=0;i<g.count;i++)add(q.fromBufferAttribute(g,i).applyMatrix4(sheet.matrixWorld));
    if(phase===2){
       const width=Math.max(...uv.map(v=>v[0]))-Math.min(...uv.map(v=>v[0]));
       check(width>innerWidth*.34,'letter is too small');
    }
    if(phase!==2)for(const k of [-1,1])for(const x of [.19,.273,.425])for(const h of [.504,.613]){
       add(q.set(X+k*x,floor+h,122.2+4.811-.246))
    }
    const edge=Math.min(...uv.map(([u,v])=>min(u,v,innerWidth-u,innerHeight-v)));
    check(edge>=3,'frame edge '+edge+' '+innerWidth+'x'+innerHeight+' '+side+'/'+phase);
    return {side,phase,minute,edge:+edge.toFixed(2),fov:cam.fov,angle:cam.quaternion.toArray(),
       image:canv.toDataURL('image/jpeg',.946)}
 };
}
(async()=>{
 const end='})();</script></body>',results=[],errors=[];
 let browser;
 try{
    const source=fs.readFileSync(game,'utf8');
    assert(source.includes(end));
    fs.writeFileSync(file,source.replace('network();','').replaceAll('requestAnimationFrame(run);','')
       .replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true')
       .replace(end,()=>';('+installSeatChecks.toString()+')();'+end));
    browser=await require('./launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||
      (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
      args:['--disable-background-networking','--no-first-run']});
    const p=await browser.newPage({viewport:{width:1360,height:765},deviceScaleFactor:1,hasTouch:true,offline:true});
    p.on('pageerror',err=>errors.push(err.message.slice(0,180)));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
    await p.goto(pathToFileURL(file).href,{waitUntil:'commit',timeout:125000});
    await p.waitForFunction(()=>document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:125000});
    assert.deepEqual(errors,[]);
    for(const [w,h] of [[1360,765],[390,844],[360,800],[844,390],[768,1024],[1024,1024]]){
       await p.setViewportSize({width:w,height:h});
       for(const side of [-1,1]){
          let rotate,table;
          for(const phase of [0,1,2,3,4,5]){
             const minute=phase===0?1071:phase===1||phase===2?(side<0?857:1208):1138;
             const a=await p.evaluate(args=>window.onDeck47(...args),[side,phase,minute]);
             const {image,angle,...row}=a;
             results.push({w,h,...row});
             if(!phase)rotate=angle;
             if(phase===1)assert(Math.hypot(...angle.map((v,i)=>v-rotate[i]))>.01);
             if(phase===1)table=angle;
             if(phase===2)assert(Math.hypot(...angle.map((v,i)=>v-table[i]))>.01);
             if(phase===3)assert(Math.hypot(...angle.map((v,i)=>v-table[i]))<.0001);
             if(phase===4)assert(Math.hypot(...angle.map((v,i)=>v-rotate[i]))<.0001);
             if(out&&image){
                const name='seat-'+w+(side<0?'-west-':'-east-')+phase;
                fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'));
                if(w===390||w===1360)await p.screenshot({path:path.join(out,name+'-ui.jpg'),quality:89})
             }
          }
       }
       console.log('passed',w,h,results.length)
    }
    assert.deepEqual(errors,[]);assert.equal(results.length,72);
    if(out)fs.writeFileSync(path.join(out,'numbers.json'),JSON.stringify(results,null,2));
 }finally{
    if(browser)await browser.close();
    if(fs.existsSync(file))fs.unlinkSync(file);
    fs.rmdirSync(tmp)
 }
})().catch(e=>{console.error(e.stack?.slice(-1260)||e.message);process.exitCode=1});
