const fs=require('fs'),path=require('path');
const {code,src}=require('./load.cjs');
const {chromium}=require('playwright');
const {destination}=require('./config.cjs');
const shots=[
 ['rfSouth',0,1,[-18,50.904,70],[0,4.1,0],53,0,[-.16841992948830806,-.7598300186543683,-.2172069581229195,.589163990282709]],
 ['rfValley',1,1,[-18,50.904,70],[0,4.1,0],53,0,[-.27267938723776164,-.12067910597977591,-.034497638781475985,.9538828114994335]],
 ['rfPark',0,0,[-16.93,1.672,10.408],[-14.143,1.063,1.223],69],
 ['rfGarden',1,0,[12.625,1.672,7.362],[10.039,1.121,1.43],71],
 ['rfPlant',0,0,[.116,1.672,-5.672],[5.702,1.302,-8.614],69],
 ['rfGate',1,0,[1.611,1.672,7.934],[-3.962,1.64,4.543],64],
 ['rfNorth',0,0,[18.835,22.719,-30.013],[-.337,1.422,-2.361],56],
 ['rfDusk',0,0,[-17.619,1.669,9.683],[-7.381,1.12,4.083],74,1],
 ['rfValleyHigh',1,0,[-9,29.591,15.961],[0,1.097,-1.531],68],
 ['exterior',0,1,[20,9.1,52],[0,6.6,11],59],
 ['entrance',0,1,[.2,1.61,26.6],[-.8,2.01,15],70],
 ['lobby',0,1,[1.25,1.591,17.73],[-3.351,1.55,10.7],76],
 ['desk',0,1,[-2.731,1.617,16.593],[-5.43,1.39,13.907],65],
 ['east',0,1,[7.2,1.61,6.7],[21.51,1.825,6.71],69],
 ['ward',0,4,[-11.948,1.61,9.829],[-13.539,1.257,15.077],66],
 ['ct',0,1,[-25.02,1.622,-10.021],[-22.318,1.311,-15.123],66],
 ['stairs',0,1,[-24.293,1.61,7.05],[-24,2.256,2.36],65],
 ['night',0,1,[20,9.1,52],[0,6.6,11],59,1],
 ['community',1,1,[-20,8.122,51],[0,6.303,11],59],
 ['family',1,1,[-.923,1.61,17.49],[2.008,1.54,12.24],71],
 ['gym',1,2,[-24.969,1.631,9.742],[-22.314,1.089,14.814],68],
 ['clinic',1,1,[22.712,1.61,9.468],[22.017,1.51,14.026],65],
 ['nursing',1,3,[6.72,1.61,5.737],[5.21,1.497,.152],65],
 ['surgery',0,3,[-24.43,1.631,9.715],[-22.521,1.569,14.07],63],
 ['stock',0,1,[5.977,1.61,-10.083],[6.15,1.239,-15.662],66],
 ['equipment',0,2,[-10.97,1.632,-3.92],[-11.918,1.51,-.44],67],
 ['waiting',0,1,[6.688,1.603,17.315],[3.321,1.817,10.201],69],
 ['garden',1,3,[23.541,1.597,9.821],[22.112,1.455,15.554],71],
 ['familyTable',1,3,[-3.81,1.609,11.046],[-5.589,1.119,15.473],62],
 ['landing',0,2,[-4.26,1.609,8.535],[-4,1.628,4.67],64],
 ['headwall',1,3,[-20.426,1.564,15.076],[-20.746,1.531,17.744],58],
 ['botanic',1,3,[-21.519,1.597,12.921],[-18.253,1.943,12.653],68],
 ['sail',0,4,[14.773,1.61,12.174],[17.729,1.982,12.725],68],
 ['art',0,4,[-15.637,1.591,12.23],[-17.701,1.879,12.776],69],
 ['bed',1,3,[-23.738,1.611,13.324],[-20.706,1.118,16.477],62],
 ['porch',1,1,[-3.946,1.61,26.1],[1.11,3.06,15.776],66,1],
 ['lobbyNight',0,1,[1.25,1.591,17.73],[-3.351,1.55,10.7],76,1]
];
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:process.env.HOSPITAL_BROWSER==='chromium'?{}:{channel:'chrome'}),headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--enable-unsafe-swiftshader','--renderer-process-limit=1','--no-first-run']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const failures=[];
  page.on('console',m=>{if(m.type()==='error')failures.push(m.text())});
  page.on('pageerror',e=>failures.push(e.stack));
  await page.route('**/*',r=>r.abort());
  await page.setContent('<style>body{margin:0}</style>');
  await page.addScriptTag({content:src('three.min')});
  await page.addScriptTag({content:`globalThis.renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(960,540);document.body.appendChild(renderer.domElement);`});
  await page.addScriptTag({content:code});
  await page.evaluate(()=>{
   const {T,scene,cam}=test;
   test.sky=new T.HemisphereLight(0xfff7ec,0xc1dae8,1.83);
   test.light=new T.DirectionalLight(0xfff1d5,2.113);
   test.light.position.set(-17,31,11);
   scene.add(test.light,test.sky);
   // Local studio floor only. No all-island initialization.
   const ground=new T.Mesh(new T.PlaneGeometry(1700,1700),new T.MeshPhongMaterial({color:0x94a481}));
   ground.rotation.x=-Math.PI/2;test.ground=ground;scene.add(ground);
  });
  const result=[];
  for(const row of shots){
   if(process.env.HOSPITAL_SHOTS&&!process.env.HOSPITAL_SHOTS.split(',').includes(row[0]))continue;
   const [url,stats]=await page.evaluate(([name,i,k,eye,target,fov,t=0,rotation])=>{
    const {T,cam,scene,clinics,P,Hospital104,nightMix,sky,light}=test;
    const s=clinics[i],f=k===0?s.roof:s.floors[k-1],w=p=>{const q=s.toWorld(p[0],p[2]);return new T.Vector3(q.x,f.y+p[1],q.z)};
    test.ground.position.set(s.site.x,s.site.y,s.site.z);cam.position.copy(w(eye));cam.lookAt(w(target));if(rotation)cam.quaternion.fromArray(rotation);cam.fov=fov;cam.updateProjectionMatrix();
    Object.assign(P,{x:cam.position.x,y:cam.position.y-1.61,z:cam.position.z});
    scene.background=new T.Color(t?0x242f4d:0xb9d6e3);
    nightMix.value=t;sky.intensity=t?.28:1.794;light.intensity=t?.07:1.932;
    const start=performance.now();Hospital104.update(cam,2);const ms=performance.now()-start;
    scene.traverse(o=>{
     if(['孔洞石','浅梣木','棉麻细纹'].includes(o.material?.name)){
      o.material.onBeforeCompile=()=>{};o.material.customProgramCacheKey=()=> 'neutral';
      o.material.emissive.setScalar(.012+t*.051)
     }
    });
    renderer.render(scene,cam);
    return [renderer.domElement.toDataURL('image/jpeg',.92),{...renderer.info.render,ms,memory:{...renderer.info.memory}}]
   },row);
   fs.writeFileSync(destination('evidence/'+row[0]+'.jpg'),Buffer.from(url.split(',')[1],'base64'));
   console.log(row[0],stats.calls,stats.triangles);
   result.push([row,stats])
  }
  const stats=await page.evaluate(()=>{
   const {scene,clinics,cam,Hospital104,P,nightMix}=test,summary=[];
   nightMix.value=0;
   for(let q=0;q<3;q++)for(let pass=0;pass<3;pass++){
    const stats=[];
    for(const s of clinics)for(const z of [250,95,25,15,15,15,255]){
     const v=s.toWorld(0,z),b=s.toWorld(0,1);
     cam.position.set(v.x,s.floors[0].y+1.61,v.z);
     cam.lookAt(b.x,s.floors[0].y+1.8,b.z);Object.assign(P,{...v,y:cam.position.y-1.61});
     const start=performance.now();Hospital104.update(cam,q);
     const ms=performance.now()-start;
     renderer.render(scene,cam);
     stats.push({id:s.id,z,ms:+ms.toFixed(3),calls:renderer.info.render.calls,tri:renderer.info.render.triangles,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures})
    }
    summary.push({q,pass,stats})
   }
   return summary
  });
  if(!result.length||result.some(([,s])=>s.calls<1||s.triangles<20))throw Error('空镜头或无图元');
  if(failures.length)throw Error(failures.join('\n'));
  for(const q of [0,1,2]){
   const ends=stats.filter(s=>s.q===q).map(s=>s.stats.at(-1));
   if(ends.length!==3||ends[2].tex>ends[1].tex||ends[2].geo>ends[1].geo)throw Error('资源未回收 '+q)
  }
  fs.writeFileSync(destination('evidence/cycles.json'),JSON.stringify(stats,null,2));
  fs.writeFileSync(destination('evidence/views.json'),JSON.stringify(result,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
