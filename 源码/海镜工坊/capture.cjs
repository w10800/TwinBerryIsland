// Offline only. Compile the game before running. Capture the actual room
// into a temporary cube, undo its display transfer and let r160 convolve
// the roughness levels once. No cube rendering in the shipping frame loop.
'use strict';
const path=require('node:path'),os=require('node:os'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const lib=name=>require(require.resolve(name,{paths:[__dirname,path.join(__dirname,'../光照工具')]}));
const {chromium}=lib('playwright'),sharp=lib('sharp');
const src=path.resolve(__dirname,'..');
const game=fs.readFileSync(path.join(src,'../双莓岛_一起度假.html'),'utf8');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'twinberry-room-'));
const out=path.resolve(process.env.OUT||path.join(__dirname,'work'));fs.mkdirSync(out,{recursive:true});
const main=path.join(temp,'local.html'),marker='})();</script></body>';
if(game.split(marker).length!==2)throw Error('缺少单页结束标志');
function expose(){
  window.captureLobby103=minutes=>{
    if(Trips.active)Trips.leave(true);
    clearKeys();state.third=false;forcedView=null;state.hud=false;state.peer=null;
    state.joined=false;state.swim=false;state.started=true;state.ride=null;
    state.localAvatar=false;fxPreference='ultra';state.time=16;
    sound.enabled=false;document.getElementById('hud').hidden=true;
    place(373.071,-573.896,.1,-.12,1.9);
    IslandClock.send({minutes,rate:0},false,true);
    IslandClock.tick(performance.now(),.166);IslandClock.light(16);
    optics.reset();moveView(16,1);
    cam.position.set(373.091,3.439,-575.319);cam.lookAt(379.658,3.37,-575.319);
    cam.updateMatrixWorld();
    landTiles.userData.stream(cam,2,true);
    for(let fn of ticks)fn(16,.06);
    actorsUpdate(16,.1);lighting(16,.2);
    for(let i=0;i<8;i++)Upholstery103.update(cam,2);
    optics.frame(true);optics.frame(true);
    const size=128,rt=new T.WebGLCubeRenderTarget(size,{generateMipmaps:false});
    const camera=new T.CubeCamera(.08,1200,rt);camera.position.copy(cam.position);
    const dst=ren.getRenderTarget(),auto=ren.autoClear;
    ren.autoClear=true;
    let removed=[];
    scene.traverse(o=>{
      if(o.visible&&(o.userData.windowDetail103||o.isSkinnedMesh)){
        removed.push(o);o.visible=false
      }
    });
    try{camera.update(ren,scene)}finally{for(const item of removed)item.visible=true}
    const faces=[],byte=new Uint8Array(size*size*4),T16=T.DataUtils;
    const linear=n=>n<.04045?n/12.92:Math.pow((n+.055)/1.055,2.4);
    for(let i=0;i<6;i++){
      ren.readRenderTargetPixels(rt,0,0,size,size,byte,i);
      const fp=new Uint16Array(byte.length);
      for(let j=0;j<fp.length;j++)fp[j]=T16.toHalfFloat(j%4===3?1:linear(byte[j]/255));
      const tex=new T.DataTexture(fp,size,size,T.RGBAFormat,T.HalfFloatType);
      tex.needsUpdate=true;faces.push(tex)
    }
    const cube=new T.CubeTexture(faces);cube.type=T.HalfFloatType;
    cube.generateMipmaps=false;cube.minFilter=T.LinearFilter;cube.magFilter=T.LinearFilter;
    cube.colorSpace=T.LinearSRGBColorSpace;cube.needsUpdate=true;
    const gen=new T.PMREMGenerator(ren),packed=gen.fromCubemap(cube);
    const {width:w,height:h}=packed,values=new Uint16Array(w*h*4);
    ren.readRenderTargetPixels(packed,0,0,w,h,values);
    const rgb=new Uint8Array(w*h*3);
    for(let i=0;i<w*h;i++)for(let j=0;j<3;j++){
      const t=T16.fromHalfFloat(values[4*i+j]);
      const d=t<=.0031308?t*12.92:1.055*Math.pow(t,1/2.4)-.055;
      rgb[3*i+j]=Math.round(Math.min(1,Math.max(0,d))*255)
    }
    ren.autoClear=auto;ren.setRenderTarget(dst);
    packed.dispose();gen.dispose();cube.dispose();rt.dispose();
    for(const t of faces)t.dispose();
    let chunks=[];
    for(let i=0;i<rgb.length;i+=16384)chunks.push(String.fromCharCode(...rgb.subarray(i,i+16384)));
    return {minutes,w,h,night:nightMix.value,encoded:btoa(chunks.join(''))}
  };
}
fs.writeFileSync(main,game.replaceAll('requestAnimationFrame(run);','').replace('network();','')
   .replace(marker,()=> '('+expose.toString()+')();'+marker));
(async()=>{
 let b;
 try{
   b=await require('../检查工具/launchCheck10.cjs')(chromium,{headless:true,executablePath:process.env.CHROME_BIN||
       (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
       args:['--disable-background-networking','--no-first-run']});
   const p=await b.newPage({viewport:{width:900,height:548},deviceScaleFactor:1,offline:true});
   let issues=[];p.on('pageerror',e=>issues.push(e.message.slice(0,500)));
   p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,1600))});
   await p.goto(pathToFileURL(main).href,{waitUntil:'commit'});
   await p.waitForFunction(()=>!!window.captureLobby103&&document.body.dataset.ready==='true'||!document.getElementById('err').hidden,null,{timeout:140000});
   for(const [slot,minutes] of [['Day',855],['Evening',1160]]){
     const r=await p.evaluate(t=>window.captureLobby103(t),minutes);
     const data=Buffer.from(r.encoded,'base64');
     const mean=data.reduce((s,v)=>s+v,0)/data.length;
     if(issues.length||r.h!==512||r.w!==384||mean<10||mean>225)throw Error(JSON.stringify([slot,mean,r.w,r.h,issues]));
     console.log(slot,r.minutes,r.night,r.w,r.h,mean);
     await sharp(data,{raw:{width:r.w,height:r.h,channels:3}}).webp({quality:93,smartSubsample:true}).toFile(path.join(out,slot+'.webp'))
   }
 }finally{if(b)await b.close();fs.unlinkSync(main);fs.rmdirSync(temp)}
})().catch(e=>{console.error(e);process.exitCode=1});
