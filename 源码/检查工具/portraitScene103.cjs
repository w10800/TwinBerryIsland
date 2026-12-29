// Reproducible inspection cameras in the built WebGL scene. The extra
// camera and placement controls are only injected into a disposable copy.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
const launch=require('./launchCheck10.cjs');
const out=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'isle-film-'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'isle-actors-')),file=path.join(dir,'studio.html');
const load=k=>fs.readFileSync(path.join(__dirname,k),'utf8');
const code=load('../../双莓岛_一起度假.html'),marker='})();</script></body>';
assert.equal(code.split(marker).length,2);
fs.mkdirSync(out,{recursive:true});
const extra=`
 window.islanderChecks={
  interaction:()=>${load('checkInteraction10.js')},
  posture:()=>${load('checkBeachPosture10.js')}
 };
 window.filmCast103=({type,w,h,t=2.17,yaw=0,day=615,dist=2.7,zoom=27,focus=1.27,wave=false,chat=false})=>{
   clearKeys();if(state.modal)closeSheet();closeTalk();
   if(Trips.active)Trips.leave(true);
   Object.assign(state,{time:t,started:true,hud:false,peer:null,seat:0,swim:false,third:false,localAvatar:false,travel:'',airborne:false,ride:null});
   sound.enabled=false;$('hud').hidden=true;fxPreference='high';
   glassLens.setMode('off');glassLens.setZoom(1);cam.clearViewOffset();ren.setPixelRatio(1);ren.setSize(w,h,false);
   IslandClock.send({minutes:day,rate:0},false,true);IslandClock.tick(performance.now(),.162);IslandClock.light(t);
   const npc=people.find(n=>n.type===type);
   let x=1.523,z=-23.619,r=PI+yaw;
   if(npc){x=npc.x;z=npc.z;r=npc.yaw+yaw}
   place(x+1.77*sin(r),z+1.77*cos(r),-r,-.027);
   const y=surfaceAt(x,z,1.622);optics.reset();moveView(t,.5);
   if(chat)dialogueNPC=npc;
   const camera=()=>{
      const center=npc?npc.model.root.position:new V(x,y,z);
      const at=new V(center.x,center.y+focus,center.z);
      cam.position.copy(at).add(new V(dist*sin(r),.047+(focus<1?.185:0),dist*cos(r)));
      cam.lookAt(at);cam.aspect=w/h;cam.fov=zoom;cam.near=.055;cam.updateProjectionMatrix();cam.updateMatrixWorld();
      optics.focus(type==='street'?0:.66,dist)
   };
   for(let j=0;j<16;j++){
      const tm=t-(15-j)*.052;
      state.time=tm;camera();
      for(const tick of ticks)tick(tm,.052);
      actorsUpdate(tm,.052)
   }
   camera();landTiles.userData.stream(cam,2,true);
   if(!npc&&type!=='street'){
     for(const i of [0,1]){
       const a=partnerModels[i],label=i?'blue':'red';
       if(type!=='duo'&&type!==label)continue;
       a.select(label);a.appearance(Outfit9.resolve({},i));a.root.visible=true;
       const u=x+(type==='duo'?(i?-.432:.432):0);
       a.root.position.set(u,surfaceAt(u,z,y),z);a.root.rotation.set(0,PI+(type==='duo'?(i?-.147:.147):0),0);
       for(let j=0;j<10;j++)Pedestrian10.walk(a,t-(9-j)*.047,u,a.root.position.y,z,a.root.rotation.y,0,wave&&i===0)
     }
   }
   lighting(t,.131);
   optics.frame(true);optics.frame(true);
   const info={eye:cam.position.toArray(),person:npc?.model.root.position.toArray(),crowd:Crowd10.count};
   return {jpeg:canv.toDataURL('image/jpeg',.965).split(',')[1],info}
 };
`;
fs.writeFileSync(file,code.replaceAll('requestAnimationFrame(run);','').replace('network();','').replace(marker,()=>extra+marker));
const frames=[
 ['双莓海岸',{type:'duo',w:1472,h:1392,zoom:35.3,dist:3.18,focus:.906,wave:true}],
 ['晴昼双人',{type:'duo',w:1620,h:1060,zoom:25.41,dist:2.8,focus:1.291,day:849}],
 ['草莓近景',{type:'red',w:986,h:1176,zoom:26.2,dist:1.354,focus:1.457,yaw:.319,day:738}],
 ['蓝莓近景',{type:'blue',w:986,h:1176,zoom:26.2,dist:1.458,focus:1.532,yaw:-.367,day:738}],
 ['向导小满',{type:'guide',t:4.71,w:1000,h:1210,zoom:25.2,dist:1.841,focus:1.376,chat:true}],
 ['山林向导',{type:'ranger',w:920,h:1090,zoom:25.2,dist:1.986,focus:1.434,day:739}],
 ['汤屋主人',{type:'host',w:920,h:1090,zoom:25.2,dist:1.929,focus:1.367,day:867}],
 ['皮艇教练',{type:'coach',w:920,h:1090,zoom:25.2,dist:2.23,focus:1.434,day:948}],
 ['海滩行人',{type:'street',w:1554,h:910,zoom:56,dist:3.25,focus:1.352,day:745}],
 ['晚霞双人',{type:'duo',w:1520,h:963,zoom:26,dist:2.806,focus:1.31,day:1071,t:7.31}]
];
(async()=>{
 let b;
 try{
    b=await launch(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--no-first-run','--disable-background-networking']});
    const p=await b.newPage({viewport:{width:1220,height:782},offline:true});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
    p.on('console',m=>{if(m.type()==='error'){console.warn(m.text().slice(-900));errors.push(m.text().slice(-200))}});
    await p.goto(pathToFileURL(file).href,{timeout:150000});await p.waitForSelector('body[data-ready=true]',{timeout:167000});
    for(const key of ['interaction','posture']){
       const report=await p.evaluate(k=>islanderChecks[k](),key);
       fs.writeFileSync(path.join(out,key+'.json'),JSON.stringify(report));
       console.log(key,JSON.stringify(report).slice(0,264));
       assert.deepEqual(report.failed,[])
    }
    for(const [label,options] of frames){
       if(process.argv[2]&&!process.argv.slice(2).includes(options.type))continue;
       const data=await p.evaluate(opts=>filmCast103(opts),options);
       fs.writeFileSync(path.join(out,label+'.jpg'),Buffer.from(data.jpeg,'base64'));
       console.log(label,data.info)
    }
    assert.deepEqual(errors,[])
 }finally{if(b)await b.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
