// Offline fixture for architectural checks. Arguments: source dir, directory for images. No account, remote page or server.
const {stage,src}=require('./stage.cjs'),{chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=path.resolve(process.argv[3]||'proof');
const shots=[
 ['main',0,39,28,52,-.552,-.396],['gate',0,0,1.59,31,0,.145],['entry',0,0,1.59,22,0,.167],
 ['portico',0,1.43,1.59,3.84,-.14,.082],['lobby',0,0,1.59,-8.6,0,.073],
 ['room',0,-22.51,5.79,-16.88,0,-.126],['close',0,-22.82,5.8,-18.15,.526,-.453],
 ['stairs',0,-30.45,1.59,-13.927,.144,.163],['dusk',0,-9.08,1.59,15.5,.274,.218,1],
 ['courtyard',1,35,24,48,-.473,-.38],['walk',1,.21,1.59,24.04,0,.048],
 ['grove',1,-1.58,1.59,9.93,-.46,.042],['gallery',1,-18.92,5.79,9.87,-.027,.004],
 ['desk3',0,-22.79,10,-18.11,.518,-.413],['desk4',0,-22.79,14.2,-18.11,.518,-.413],['lab',1,-20.932,5.79,-17.01,0,-.14],['night',1,-.49,1.59,13,.183,.083,1],
 ['abacus',0,-21.57,5.79,-19.17,-1.06,.008],['rule',0,-23.19,10,-19.241,1.096,.074],['tiles',0,-21.48,14.19,-19.172,-1.06,.087],
 ['fish',1,-20.061,5.79,-18.727,-1.072,.091],['plants',0,-26.83,10,-9.861,2.052,.137],
 ['low',0,0,1.59,22,0,.167,0,0],['lowRoom',0,-22.51,5.79,-16.88,0,-.126,0,0],
 ['shelf',0,-25.58,5.79,-9.36,-2.708,-.161],['counter',0,19.91,1.59,-10.26,3.1,-.27],
 ['wind',1,1.1,5.79,-14.05,3.14,-.127],['gateNight',0,0,1.59,22,0,.167,1],
 ['bag2',0,-23.176,5.01,-17.927,-.558,-.424],['bag3',0,-23.176,9.21,-17.927,-.558,-.398],
 ['bag4',0,-23.176,13.41,-17.927,-.558,-.349],['bagSide',0,-22.82,5.027,-18.627,-1.464,-.37],
 ['bagTop',0,-23.789,5.31,-18.332,.297,-.914],['bagWing',1,-22.80,.849,-7.286,-1.06,-.399],
 ['entrysz',0,0,1.59,27.55,0,.055],['crown',1,8.58,1.59,4.131,.36,.749],
 ['approach',0,0,1.59,28.65,0,.061],['sch0',0,-13.9,47,64.6,.184,-.599],['sch1',1,-12.85,44,63.83,.163,-.594],
 ['hedge',0,10.26,1.59,29.12,.705,-.181],['bark',1,-7.69,1.59,3.231,-.608,.237],
 ['back',0,22.61,1.59,-28.566,-1.521,.11],['back1',1,22.61,1.59,-28.566,-1.521,.11],
 ['distance',0,192,54,252,-.621,-.142,0,0],['street',0,38,12,88,-.346,-.046,0,1]
];
if(process.env.SIGHT==='1'){
  // The tinted cylinder is the 0.39 m occupancy envelope, not an avatar.
  shots.splice(0,shots.length,
    ['former',0,-22.51,5.79,-16.88,0,-.126],
    ['sightMid',0,-22.51,5.79,-16.88,0,-.126],
    ['sightR',0,-19.48,5.79,-18.22,-.44,-.04],
    ['sightL',0,-25.52,5.79,-18.22,.44,-.04],
    ['sightWing',1,-23.12,1.59,-8,-Math.PI/2,-.06])
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const options={headless:true,chromiumSandbox:true,args:['--disable-background-networking','--disable-extensions','--disable-component-update','--disable-sync','--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-first-run','--renderer-process-limit=1']};
 if(process.env.CHROME)options.executablePath=process.env.CHROME;else options.channel='chrome';
 const browser=await chromium.launch(options);
 try{
  const p=await browser.newPage({viewport:{width:960,height:540}});
  p.on('pageerror',e=>console.error(e));p.on('console',s=>{if(s.type()==='error')console.error(s.text())});
  await p.route('**/*',r=>r.abort());
  await p.setContent('<div id="toast"></div><div id="sheet"><div id="content"></div></div>');
  const j=fs.readFileSync(path.resolve(src,'journey.js'),'utf8');
  const ui="function sheet(t,title,h){state.modal=t;$('content').innerHTML=h}function closeSheet(){state.modal='';$('content').innerHTML=''};"+j.slice(j.indexOf(' function menu(title,'),j.indexOf(' function show(id,'))+';Trips.menu=menu;Trips.pick=pick;';
  await p.addScriptTag({path:path.resolve(src,'three.min.js')});
  const maps=fs.readFileSync(path.resolve(src,'textures.js'),'utf8');
  const bark=['bark','barkN'].map(k=>maps.match(new RegExp('"'+k+'":"([^"]+)"'))[1]);
  await p.addScriptTag({content:stage+ui+'\n;('+function setup(){
    const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    ren.setSize(960,540);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
    document.body.appendChild(ren.domElement);
    const pair=[create(0),create(1)],sun=new T.DirectionalLight(0xfff0d5,2),sky=new T.HemisphereLight(0xfffef9,0xffdfbf,1.61);
    root.add(sun,sun.target,sky);
    Object.assign(sun.shadow.camera,{left:-48,right:48,top:39,bottom:-39,near:1,far:180});sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.034;sun.shadow.bias=-.00029;
    const land=new T.Mesh(new T.BoxGeometry(4000,.2,4000),new T.MeshPhongMaterial({color:0x9daa78}));
    land.receiveShadow=true;land.position.y=2.066;root.add(land);
    // Use the actual pick/menu functions on an empty, offline DOM. Never touches browser storage.
    window.uiProof=async()=>{
      const c=pair[0],at=c.outdoor.find(o=>o.kind==='basket');
      c.guide();
      if(!document.querySelector('#content svg')||!document.querySelector('#choice0'))throw Error('无总图');
      $('choice0').click();
      if(!document.querySelector('#content svg')||!$('content').textContent.includes('保健室'))throw Error('无首层平面');
      const guard=c.floors[0].rooms[0];
      guard.at.event.fn();
      if(!$('content').textContent.includes('等候区'))throw Error('无房间菜单');
      $('choice0').click();
      at.event.fn();
      await new Promise((resolve,reject)=>{
        const start=performance.now();
        function frame(){
          let pos=parseFloat($('sch104Meter').style.marginLeft);
          if(pos>42&&pos<56){$('sch104Shoot').click();resolve();return}
          if(performance.now()-start>3800){reject(Error('瞄准超时'));return}
          requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      });
      if(!c.records().basket)throw Error('投篮未登记');
      c.floors[1].rooms[0].at.event.fn();$('choice0').click();
      const answer=['3','4','5'];
      for(const value of answer){
        const row=Array.from(document.querySelectorAll('.outingRows b')).find(o=>o.textContent===value);
        if(!row)throw Error('课堂题缺失');row.closest('button').click()
      }
      if(!c.records()['201'])throw Error('课程未登记');
      return c.records()
    };
    window.recycle=()=>{
      const c=pair[0],data=[];
      for(let i=0;i<3;i++){
        for(let k of [0,1,2,3,-1]){
          const y=k<0?40:1.59+k*4.2;
          const p=c.map(0,y,-14);
          cam.position.set(p.x,p.y,p.z);Object.assign(P,{...p,y:p.y-1.59});
          c.load(cam,i);ren.render(root,cam);
        }
        data.push([c.live.size,ren.info.memory.geometries,ren.info.memory.textures])
      }
      if(data.some(d=>d[0]||d[1]!==data[2][1]||d[2]!==data[2][2]))throw Error('资源增长 '+JSON.stringify(data));
      return data
    };
    const gauge=new T.Mesh(new T.CylinderGeometry(.39,.39,1.879,40),
      new T.MeshBasicMaterial({color:0x27777a,transparent:true,opacity:.78}));
    gauge.name='0.39 m / 1.879 m';gauge.visible=false;root.add(gauge);
    window.shot=([name,i,x,y,z,a,p,night=0,q=2])=>{
      const c=pair[i],pt=c.map(x,y,z);
      gauge.visible=name==='former'||name.startsWith('sight');
      if(gauge.visible){
        const t=name==='former'?c.map(-22.663,4.2,-16.6-8.4+1.549):c.staff.find(t=>t.room===(i?'107':'201'));
        gauge.material.color.setHex(name==='former'?0xb04d32:0x27777a);
        gauge.position.set(t.x,t.y+.9395,t.z)
      }
      cam.position.set(pt.x,pt.y,pt.z);cam.rotation.set(p,-a+c.site.angle,0,'YXZ');
      Object.assign(P,{...pt,y:pt.y-1.59});
      nightMix.value=night;
      root.background=new T.Color(night?0x243951:0xa5d6ed);
      root.fog=new T.FogExp2(root.background,.0022);
      sun.intensity=night?.21:2.01;sky.intensity=night?.386:1.725;
      const light=c.map(-42,66,33);sun.position.set(light.x,light.y,light.z);sun.target.position.set(c.site.x,c.y+1,c.site.z);land.position.set(c.site.x,c.site.y-.101,c.site.z);
      let start=performance.now();
      for(let tick of detailCallbacks)tick(cam,q,true);
      for(let u of pair)if(u!==c)u.root.visible=false;
      const vegetation=root.children.filter(o=>o.name.includes('校园林荫')&&o.visible);
      const crowns=vegetation.map(o=>[o.name,o.count,Math.round(o.count*o.geometry.index.count/3)]);
      let build=performance.now()-start;
      ren.render(root,cam);
      return {name,crowns,build:+build.toFixed(2),floors:Array.from(c.live.keys()),...ren.info.render,...ren.info.memory,data:ren.domElement.toDataURL('image/jpeg',.947)}
    }
  }.toString()+')()'});
  await p.evaluate(async data=>{
    for(let [i,b64] of data.entries()){
      const image=new Image();image.src='data:image/jpeg;base64,'+b64;await image.decode();
      const t=new THREE.Texture(image);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;
      if(!i)t.colorSpace=THREE.SRGBColorSpace;islandTextures[i?'barkN':'bark']=t
    }
  },bark);
  console.log('DOM',await p.evaluate(()=>window.uiProof()));
  const rows=[];
  for(let shot of shots){
    if(process.env.ONLY&&!process.env.ONLY.split(',').includes(shot[0]))continue;
    const {data,...entry}=await p.evaluate(x=>window.shot(x),shot);
    rows.push({...entry,shot});fs.writeFileSync(path.join(out,shot[0]+'.jpg'),Buffer.from(data.split(',')[1],'base64'));console.log(JSON.stringify(entry))
  }
  console.log('Cycles',await p.evaluate(()=>window.recycle()));
  fs.writeFileSync(path.join(out,'views.json'),JSON.stringify(rows,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
