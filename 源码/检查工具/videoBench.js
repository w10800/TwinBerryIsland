
// Only injected into the temporary local test response by benchmark.py.
// Exercise the production scene, lighting, animation, water and post passes.
(async()=>{
 const post=(what,payload)=>fetch(what,{method:'POST',body:payload instanceof Blob?payload:JSON.stringify(payload)});
 const frames=[];
 const gl=ren.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
 const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
 const errors=[];
 const previousError=console.error;
 console.error=(...args)=>{errors.push(String(args[0]).slice(-470));previousError(...args)};
 const untilFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 const pixel=new Uint8Array(4);
 const syncGPU=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
 const poses={
  bay:[58,32,51,-94,31,18,49,850],
  foot:[1.523,3.252,-23.619,4.886,2,2.319,72,841],
  court:[-26.484,3.607,-102.446,-25.365,5.776,-115,67,921],
  grove:[-242.323,3.53,-86.69,-235,6.116,-81.32,58,855],
  street:[-318,3.48,-88.5,-341,4,-87,62,825],
  dining:[25.35,3.315,-292.742,28,4,-310,64,851],
  tower:[-204,68,28,-325,39,-119,54,963],
  marketHall:[-326,3.55,-103,-326,4.87,-114,66,814],
  story:[-72,3.865,-32,-71,5,-41,69,917],
  harbour:[-204,74,28,-325,31,-119,52,1247],
  crestRide:[-138.7,83.66,-93.784,-160,86,-113,61,865],
  lake:[817,13,-934,842,24,-847,46,856],
  lakeWalk:[842,3.422,-808,840,7,-830,67,952],
  glassArt:[825,3.483,-807,816,4,-801,67,782],
  reception:[355.334,3.52,-564.788,355,4.483,-579.631,69,853],
  falls:[-427,106,-596,-529,194,-645,77,884],
  peak:[-372,243,-480,-649,286,-703,61,864],
  cave:[-1241,159.207,-708.405,-1219,161,-711.96,67,854],
  azure:[2488,101,2308,2440,69,2018,61,830],
  quay:[2399.67,2.3,2053,2404.2,4.13,2038.2,71,855],
  airfield:[2755,35,99,2690,8,0,58,838],
  terminal:[2696.18,3.55,71,2709.4,6,10,64,786],
  tram:[1272,11.45,-165,1322,12,-164,70,779],
  ward:[1897,86,-722,2071,20,-931,57,824],
  lagoonHotel:[-105,26.6,196,-59,30.9,123.4,53,875],
  canal:[1130,12,-259,1076,18,-304,54,1110],
  crest:[-663,559,-660,-675,538,-714,61,887],
  hospital:[-72.3,3.53,-428,-76,4.12,-451,68,832],
  hotel:[374,8.11,-514,354,19,-577,61,846],
  room:[355.635,10.79,-575.221,350.5,10.16,-581.86,66,960],
  evening:[58,32,51,-94,31,18,49,1080],
  violet:[58,32,51,-94,31,18,49,1111],
  night:[-45.5,4.2,-291,-46,5,-319,58,1320],
  moon:[38,6,-120,147,135,-240,60,1277],
  shore:[548,5,29,555,4.4,7,61,846],
  town:[657,106,-317,665,5,-518,56,850],
  avenue:[671,3.48,-501,702,7.5,-521,72,924],
  crossing:[95,7,-385,10,7,-395,65,820],
  bridge:[200,7,-351,161,7,-390,58,1084],
  coast:[636,88,130,542,4,-16,57,855],
  market:[68,3.56,-436,68,3.3,-459,71,778],
  mall:[72.63,3.55,-302,74.61,6.99,-322.3,65,856],
  orchard:[382,19,-1160,358,11,-1258,57,830],
  harbor:[21,9,-676,-4,5,-751,61,835],
  island:[1016,513,464,0,36,-562,56,873],
  arrival:[1.52,3.251,-23.62,4.94,2.448,1.384,68,540],
  lanterns:[914,3.623,-499,977,5.21,-503,55,1184],
  portrait:[1.379,3.154,-22.102,1.52,2.994,-23.62,39,857],
  overlook:[534,48,-307,589,11,-550,56,1165]
 };
 try{
  while(!document.body.dataset.ready){if(!$('err').hidden)throw Error($('err').textContent);await untilFrame()}
  const started=performance.now();
  sound.enabled=false;state.started=true;
  let quality=benchCfg.quality;
  if(!['auto','light','high','ultra'].includes(quality))throw Error('quality');
  fxPreference=quality;
  const {width,height}=benchCfg;
  function configure(){
   cam.aspect=width/height;ren.setPixelRatio(1);ren.setSize(width,height,false);
   cam.updateProjectionMatrix();ren.info.autoReset=false
  }
  configure();
  const layout={bodies:bounds.length,canopies:architecture.crowns.length,woodland:Massif.woodland.planted,slabs:bounds.filter(b=>b.kind==='slab').length,
    sample:bounds.filter(b=>b.kind==='trunk'&&b.x< -305).slice(0,5).map(b=>[+b.x.toFixed(3),+b.z.toFixed(3),+b.top.toFixed(3)]),compact:liteDevice,groves:Littoral9.profile};
  await post('log',{gpu,width,height,quality,layout,readyMs:Math.round(started)});
  for(const name of benchCfg.scenes){
    const opt=poses[name];if(!opt)throw Error('Unknown benchmark '+name);
    const [x,y,z,u,v,w,f,minute]=opt;
    if(name==='portrait')place(1.523,-23.619,PI-.097,0,1.622);
    else place(x,z,Math.atan2(u-x,z-w),-.081,y-1.63);
    IslandClock.send({minutes:minute,rate:0},false,true);
    const t0=performance.now();
    state.time=8;state.localAvatar=name==='portrait';optics.reset();
    let previous=0;
    function paint(seconds){
      const dt=clamp(seconds-previous,0,.16);previous=seconds;
      state.time=8+seconds;
      cam.position.set(x+.14*sin(seconds*.61),y,z+.113*sin(seconds*.59));
      cam.lookAt(u+.072*sin(seconds)*Math.hypot(u-x,w-z),v,w+.05*sin(seconds*.64)*Math.hypot(u-x,w-z));
      cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld();
      for(const update of ticks)update(state.time,dt);
      actorsUpdate(state.time,dt);Trips.cast(state.time,dt);lighting(state.time,dt);discover();updateHUD(performance.now());
      ren.info.reset();optics.frame()
    }
    for(let i=0;i<8;i++){await untilFrame();paint(0)}
    syncGPU();
    const t1=performance.now();
    if(benchCfg.pictures){
     paint(0);
     const jpeg=await new Promise(done=>canv.toBlob(done,'image/jpeg',.964));
     if(!jpeg)throw Error('JPEG capture failed');
     await post(name+'.jpg',jpeg)
    }
    let stamps=[],calls=0,triangles=0;
    await untilFrame();const first=performance.now();
    let time=first;
    do{
      await untilFrame();const now=performance.now();stamps.push(now-time);time=now;
      paint((now-first)*.001);
      calls+=ren.info.render.calls;triangles+=ren.info.render.triangles;
    }while(time-first<1000*benchCfg.seconds||stamps.length<12);
    syncGPU();
    const stop=performance.now(),sorted=stamps.slice().sort((a,b)=>a-b);
    const pct=q=>Math.round(sorted[Math.min(stamps.length-1,Math.floor(stamps.length*q))]*10)/10;
    const info={scene:name,count:stamps.length,fps:+(stamps.length*1000/(stop-first)).toFixed(1),
     medianMs:pct(.50),p95Ms:pct(.95),warmupMs:Math.round(t1-t0),calls:Math.round(calls/stamps.length),
     triangles:Math.round(triangles/stamps.length),heapMB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576),
     resources:ren.info.memory.geometries,textures:ren.info.memory.textures,gl:gl.getError()};
    frames.push(info);await post('log',info)
  }
  if(!$('err').hidden)errors.push($('err').textContent);
  const hardware=!!gpu&&!/swiftshader|llvmpipe|software|basic render driver/i.test(gpu);
  await post('done',{ok:!!frames.length&&frames.every(f=>f.gl===0)&&!errors.length,gpu,hardware,
    size:[canv.width,canv.height],quality,layout,readyMs:Math.round(started),frames,errors:errors.slice(0,4)})
 }catch(e){
  await post('done',{ok:false,gpu,frames,errors:[String(e?.stack||e).slice(-560),...errors.slice(0,4)]})
 }
})();
