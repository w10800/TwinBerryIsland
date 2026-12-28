'use strict';
// Bake only the surroundings seen by the glazing. Four directions are
// surveyed per footprint. The animated sky, sun and indoor lighting are
// evaluated in the game. No player account, shared world or external scene.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const load=name=>require(require.resolve(name,{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const {chromium}=load('playwright'),sharp=load('sharp');
const dir=path.resolve(__dirname,'..'),source=fs.readFileSync(path.resolve(dir,'../双莓岛_一起度假.html'),'utf8');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'twinberry-windows-')),out=path.resolve(process.env.OUT||path.join(tmp,'field'));
const pageFile=path.join(tmp,'survey.html'),marker='})();</script></body>';
function survey(){
  const frames=new Map();
  const output=new T.WebGLRenderTarget(2,2,{type:T.UnsignedByteType,depthBuffer:true});
  const camps=Veranda10.courts;
  window.courtList=()=>{
     state.started=true;state.peer=null;sound.enabled=false;state.hud=false;
     state.time=184.37;state.seat=0;state.travel='';state.third=false;
     fxPreference='high';IslandClock.send({minutes:827,rate:0},false,true);
     for(let j=0;j<31;j++)IslandClock.tick(performance.now(),.199);
     IslandClock.light(state.time);
     return camps.map(({key,x,z,rx,rz,angle,low,high,id,label})=>({key,x,z,rx,rz,angle,low,high,id,label}))
  };
  window.bakeCourt=(i,face,n)=>{
     const {x,z,rx,rz,angle,low,high}=camps[i],h=min(5.36,max(2.39,(high-low)*.277))+low;
     const axis=angle+PI*.5*face;
     const reach=face%2?rx:rz;
     const az=new V(sin(axis),0,cos(axis));
     const eye=cam.position.set(x,h,z).addScaledVector(az,reach+max(1.344,reach*.157));
     cam.up.set(0,1,0);cam.lookAt(eye.clone().add(az));
     cam.aspect=1;cam.fov=2*Math.atan(.5/.474)/rad;
     cam.near=.611;cam.far=653;
     cam.updateProjectionMatrix();cam.updateMatrixWorld();
     place(x,z,PI-axis,-.071,h-1.624);
     if(!face){
        for(const fn of ticks)fn(state.time,.02);
        lighting(state.time,0);
        sun.target.position.set(x,h,z);sun.target.updateMatrixWorld();
        sun.position.copy(fx.dir.value).multiplyScalar(390).add(sun.target.position);
        Object.assign(sun.shadow.camera,{left:-101,right:101,top:101,bottom:-101,near:1,far:835});
        sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.updateProjectionMatrix();
        sun.shadow.normalBias=.018;sun.shadow.bias=-.000045;ren.shadowMap.needsUpdate=true
     }
     for(const fn of detailCallbacks)fn(cam,1,true);
     for(const model of partnerModels)model.root.visible=false;
     scene.background=null;sky.visible=false;fx.bounce.value=offshore.bounce.value=0;
     // Suppress animated pedestrian figures on the static environment map.
     if(!frames.size)scene.traverse(o=>{
        if(o.isSkinnedMesh||o.isSprite||o.isPoints||o.material?.userData?.glassCourt)frames.set(o,true)
     });
     for(const key of frames.keys())key.visible=false;
     packScene9.visibleWorld(scene);
     const active=scene.matrixWorldAutoUpdate;scene.matrixWorldAutoUpdate=false;
     output.setSize(n,n);ren.setClearColor(0,0);
     ren.setRenderTarget(output);ren.clear();ren.render(scene,cam);
     const pixels=new Uint8Array(n*n*4);
     ren.readRenderTargetPixels(output,0,0,n,n,pixels);
     scene.matrixWorldAutoUpdate=active;ren.setRenderTarget(null);
     let raw='';
     for(let j=0;j<pixels.length;j+=16384)raw+=String.fromCharCode(...pixels.subarray(j,j+16384));
     return {height:h,raw:btoa(raw)}
  }
}
assert(source.includes(marker));
const html=source.replaceAll('requestAnimationFrame(run);','').replace('network();','')
 .replace(marker,()=>';('+survey.toString()+')();\n'+marker);
fs.writeFileSync(pageFile,html);fs.mkdirSync(out,{recursive:true});
(async()=>{
 let browser;
 try{
    browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
       args:['--no-first-run','--disable-background-networking']});
    const page=await browser.newPage({offline:true,viewport:{width:860,height:526}});
    const errors=[];page.on('pageerror',e=>errors.push(e.stack.slice(0,620)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,725))});
    await page.goto(pathToFileURL(pageFile).href,{timeout:145000,waitUntil:'commit'});
    await page.waitForFunction(()=>document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:145000});
    assert.deepEqual(errors,[]);
    const list=await page.evaluate(()=>window.courtList()),n=list.length;
    assert(n>0&&n<=256,'No glass courts found or atlas capacity exceeded');
    const across=Math.ceil(Math.sqrt(n)/2),cols=4*across,rows=Math.ceil(n/across);
    const size=Math.min(224,Math.floor(2944/Math.max(cols,rows)/8)*8);
    const w=cols*size,h=rows*size;
    const atlas=Buffer.alloc(w*h*4),surveyPoints=[];
    const tone=Array.from({length:256},(_,v)=>Math.round(255*Math.pow(v/255,1/2.2)));
    console.log(n,'sites,',w,h,'px');
    for(let i=0;i<n;i++){
       const {key,rx,rz,label}=list[i],x0=(i%across)*4,y0=Math.floor(i/across);
       for(let j=0;j<4;j++){
          const {height,raw}=await page.evaluate(a=>window.bakeCourt(...a),[i,j,size]);
          if(errors.length)throw Error(errors.join('\n'));
          const rgba=Buffer.from(raw,'base64');
          assert.equal(rgba.length,size*size*4);
          if(!j)surveyPoints.push([key,x0,y0,+Math.max(24,1.26*(rx+rz)).toFixed(3),+height.toFixed(3)]);
          for(let y=0;y<size;y++)for(let x=0;x<size;x++){
             const u=((size-1-y)*size+x)*4,v=((y+y0*size)*w+x+(x0+j)*size)*4;
             atlas[v]=tone[rgba[u]];atlas[v+1]=tone[rgba[u+1]];atlas[v+2]=tone[rgba[u+2]];atlas[v+3]=rgba[u+3]
          }
       }
       if(i%5===0)console.log(i+1,label)
    }
    const packed=await sharp(atlas,{raw:{width:w,height:h,channels:4}}).webp({quality:86,alphaQuality:93,effort:4}).toBuffer();
    const name=path.join(out,'windowLight10.js');
    await sharp(packed).resize(1272).flatten({background:'#9dbbd6'}).jpeg({quality:93}).toFile(path.join(out,'windows.jpg'));
    fs.writeFileSync(path.join(out,'locations.json'),JSON.stringify(list,null,1));
    fs.writeFileSync(name,'// Exterior radiance for facade reflections. Rebuild with windowField10.cjs.\n'+
       'Veranda10.install('+cols+','+rows+",'"+packed.toString('base64')+"',"+JSON.stringify(surveyPoints)+');\n');
    console.log('Ready',name,packed.length);
 }finally{
    if(browser)await browser.close();
    fs.unlinkSync(pageFile);if(out!==path.join(tmp,'field'))fs.rmdirSync(tmp)
 }
})().catch(e=>{console.error(e.stack?.slice(0,1664)||e);process.exitCode=1})
