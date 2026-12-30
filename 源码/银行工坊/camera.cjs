const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const {source,code}=require('./fixture.cjs'),out=path.resolve(process.argv[3]||'.');
const roofOnly=Boolean(process.env.ROOF);
const shots=roofOnly?[0,1,2].flatMap(i=>['high','low','close','far'].map(kind=>{
 const b=['central','willow','tidal'][i];
 const eye=kind==='far'?[-33.5,92,130]:kind==='close'?[[-17,28,-21],[-12,24,17],[19,24,13]][i]:[-18,50.94,70];
 const look=kind==='close'?[[-9,14,-7],[0,10,0],[0,9.7,0]][i]:[0,5.94,0];
 return [b+'-'+kind,i,eye,look,kind==='close'?58:53,0,kind==='low'||kind==='far'?0:2]
})):[


 ['aero-front',0,[19,5.16,49],[0,6.3,8],49],
 ['aero-gate',0,[0,1.63,21],[0,2.1,14],66],
 ['aero-hall',0,[1.02,1.63,14.4],[0,3.28,-1],68],
 ['aero-desk',0,[.12,1.63,3.24],[0,1.62,-3.2],66],
 ['aero-terminal',0,[-1.94,1.63,13.39],[-2.57,1.38,11.67],52],
 ['aero-counter',0,[-1.45,1.63,-.015],[-1.762,1.34,-3.186],55],
 ['aero-call',0,[-1.45,1.63,2.75],[-1.381,1.928,-3.91],59],
 ['aero-skylight',0,[-3.21,1.63,6.438],[.641,11.91,1.9],73],
 ['aero-aerial',0,[26,30,43],[0,6,0],54],
 ['aero-entrance',0,[0,1.63,16.6],[0,1.963,-.32],68],
 ['aero-bridge',0,[-6.86,6.43,7.79],[1.33,6.37,-1.42],70],
 ['aero-stairs',0,[-15.55,1.63,-6.98],[-16.77,1.68,-11.86],65],
 ['aero-office',0,[-9.78,11.23,-.71],[-15,10.79,-.5],65],
 ['aero-meet',0,[-9.38,11.23,10.64],[-16.97,10.97,10.72],69],
 ['aero-wash',0,[-5.423,1.63,-10.31],[-6.31,1.309,-13.11],69],
 ['aero-lift',0,[-10.46,1.63,-6.73],[-10.85,1.62,-11.46],68],
 ['step-front',1,[-18,3.8,38],[0,4.45,6],49],
 ['step-hall',1,[.5,1.63,10.69],[-3.81,1.67,0],70],
 ['step-atm',1,[-11.9,1.63,6.59],[-13.83,1.31,5.86],59],
 ['step-lobby',1,[8.37,1.63,6],[9,1.45,1.8],68],
 ['step-upper',1,[-8.83,6.43,2.673],[-10,6.33,8.82],70],
 ['sail-front',2,[20,5.74,38],[0,4.84,4],50],
 ['sail-hall',2,[0,1.63,10.3],[4.65,1.81,2.04],69],
 ['sail-wealth',2,[1.07,6.43,1.26],[.38,5.95,6.84],66],
 ['aero-night',0,[19,5.16,49],[0,6.3,8],49,1],
 ['sail-night',2,[0,1.63,10.3],[4.65,1.81,2.04],69,1],
 ['step-low',1,[-18,3.8,38],[0,4.45,6],49,0,0],
 ['aero-mid',0,[0,5,210],[0,5,0],29,0,1],['aero-far',0,[0,12,422],[0,6,0],30]
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,channel:process.env.CHROME_BIN?undefined:'chrome',headless:true,
   args:['--disable-background-networking','--disable-component-update','--disable-sync','--use-angle=swiftshader','--enable-unsafe-swiftshader','--renderer-process-limit=1','--disable-crash-reporter','--disable-breakpad','--num-raster-threads=1']});
 try{
 const page=await browser.newPage({viewport:{width:1000,height:625}});let failed=[];
 await page.route('**/*',r=>r.abort());
 page.on('pageerror',e=>{failed.push(String(e));console.error(e)});
 page.on('console',m=>{if(m.type()==='error'){failed.push(m.text());console.error(m.text())}});
 await page.addScriptTag({path:path.join(source,'three.min.js')});
 await page.addScriptTag({content:code+`
 const roofPreview=${JSON.stringify(roofOnly)};
 const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(roofPreview?1320:1000,roofPreview?743:625);
 cam.aspect=roofPreview?1320/743:1.6;
 document.body.appendChild(ren.domElement);
 const hemi=new T.HemisphereLight(0xfffbf3,0xbaced1,1.88),sun=new T.DirectionalLight(0xfff1d5,2.46);
 sun.position.set(-218,303,187);scene.add(sun,hemi);
 const plain=new T.Mesh(new T.PlaneGeometry(620,620),new T.MeshStandardMaterial({color:0xbbb8aa}));
 plain.rotation.x=-PI/2;scene.add(plain);
 window.shot=([name,i,eye,look,fov,dark=0,q=2])=>{
   const b=list[i];plain.position.set(b.x,b.y,b.z);
   nightMix.value=dark;hemi.intensity=dark?.31:1.88;sun.intensity=dark?.17:2.46;
   if(roofPreview){
     sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
     sun.position.set(b.x-19,b.y+27,b.z+24);sun.target.position.set(b.x,b.y+7,b.z);scene.add(sun.target);
     Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:.1,far:90});
     sun.shadow.normalBias=.018;sun.shadow.bias=-.00012;sun.shadow.camera.updateProjectionMatrix();
     ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;plain.receiveShadow=true;
   }
   scene.background=new T.Color(dark?0x132336:0xadd8ed);
   if(roofPreview&&name.endsWith('-low')){
      const away=b.point(0,95,441);cam.position.copy(away);Object.assign(P,away);
      BankHalls104.update(cam,0);
      if(b.stages.skin)throw Error('low shell must be tested from a cold arrival')
   }
   const actual=b.point(...eye);Object.assign(P,actual,{y:actual.y-1.63});
   if(roofPreview&&name.endsWith('-high'))Object.assign(P,{x:b.x,y:b.y,z:b.z});
   cam.position.copy(actual);cam.lookAt(new T.Vector3().copy(b.point(...look)));cam.fov=fov;cam.updateProjectionMatrix();
   const start=performance.now();BankHalls104.update(cam,q);
   const first=performance.now()-start;
   if(name==='aero-call'){
      b.actions.find(a=>a.task==='ticket').action.fn();Trips.options[1][2]();
      Trips.handlers[0](6.1,5.9)
   }
   Trips.handlers[0](8.75,.016);
   ren.render(scene,cam);
   const {calls,triangles}=ren.info.render,mem={...ren.info.memory};
   return {name,eye,look,fov,dark,q,first,calls,triangles,mem,stages:Object.keys(b.stages),image:ren.domElement.toDataURL('image/jpeg',.917).split(',')[1]}
 };
 `});
 if(process.env.CREW){
    await page.addScriptTag({content:require('./crew.cjs')});
    await page.evaluate(()=>window.crewReady)
 }
 const records=[];
 if(fs.existsSync(path.join(out,'楼层图.svg'))){
    const plans=await browser.newPage({viewport:{width:2040,height:1400}});
    await plans.setContent('<body style="margin:0">'+fs.readFileSync(path.join(out,'楼层图.svg'),'utf8'));
    await plans.screenshot({path:path.join(out,'楼层图.png')});
    await plans.close()
 }
 for(const shot of shots){
    if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(shot[0]))continue;
    const data=await page.evaluate(a=>window.shot(a),shot);
    fs.writeFileSync(path.join(out,data.name+'.jpg'),Buffer.from(data.image,'base64')); delete data.image;
    records.push(data);console.log(data.name,data.calls,data.triangles,data.mem);
    if(failed.length)throw Error('shader or runtime error')
 }
 if(roofOnly){
    const levels=await page.evaluate(()=>{
       const checked=[];
       for(const q of [0,1,2])for(const b of list)for(let i=0;i<b.floors.length;i++){
          const distant=b.point(0,62,349);Object.assign(P,distant);cam.position.copy(distant);
          BankHalls104.update(cam,q);
          if(Object.keys(b.stages).length!==1||!b.stages.far.visible)throw Error('incomplete eviction');
          const p=b.stops[i];Object.assign(P,p);cam.position.set(p.x,p.y+1.63,p.z);BankHalls104.update(cam,q);
          const shown=b.floors.map((f,j)=>b.stages['F'+(j+1)]).filter(g=>g?.visible&&g.children.some(o=>o.geometry?.index.count>0));
          if(shown.length!==b.floors.length||!b.stages.skin.visible||b.stages.far.visible)throw Error('missing floor or skin');
          checked.push({variant:b.variant,q,entered:i+1,shown:shown.length,actions:b.actions.filter(a=>a.level===i).length})
       }
       return checked
    });
    fs.writeFileSync(path.join(out,'levels.json'),JSON.stringify(levels,null,2));
    console.log('Loaded all floors on',levels.length,'cold arrivals')
 }
 if(process.env.STRESS){
    const audit=await page.evaluate(()=>{
       cam.fov=62;const report=[],gl=ren.getContext(),pixel=new Uint8Array(4);
       const profile=(index,q,near)=>{
           const b=list[index],p=b.point(0,1.63,near?b.plan.depth/2-1.3:234);
           Object.assign(P,p,{y:p.y-1.63});cam.position.copy(p);
           cam.lookAt(new T.Vector3().copy(b.point(0,2,0)));cam.updateProjectionMatrix();
           const t0=performance.now();BankHalls104.update(cam,q);const prepare=performance.now()-t0;
           Trips.handlers[0](2.8,.017);
           ren.render(scene,cam);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
           const once=performance.now()-t0,times=[];
           if(near)for(let i=0;i<4;i++){
              const begin=performance.now();BankHalls104.update(cam,q);ren.render(scene,cam);
              gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);times.push(performance.now()-begin)
           }
           return {index,near,q,prepare,once,times,triangles:ren.info.render.triangles,calls:ren.info.render.calls,...ren.info.memory}
       };
       // Upload the three permanent far meshes once before comparing cycles.
       // Otherwise their first appearance is counted as growth in the next lot.
       for(let i=0;i<3;i++)profile(i,0,false);
       for(let j=0;j<3;j++)for(let i=0;i<3;i++){
          report.push(profile(i,j,true),profile(i,j,false))
       }
       return report
    });
    fs.writeFileSync(path.join(out,'stress.json'),JSON.stringify(audit,null,2));
    for(const i of [0,1,2])for(const on of [false,true]){
       const r=audit.filter(a=>a.index===i&&a.near===on);
       if(r.at(-1).textures>r[0].textures||r.at(-1).geometries>r[0].geometries)throw Error('resource growth')
    }
 }
 fs.writeFileSync(path.join(out,process.env.CREW?'crew.json':'shots.json'),JSON.stringify(records,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
