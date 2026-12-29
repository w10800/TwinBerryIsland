'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const os=require('node:os');
const root=path.resolve(__dirname,'..'),src=path.resolve(process.env.SOURCE||root);
const old=!!process.env.ORIGINAL,art=path.resolve(process.env.BUILD||root);
const out=process.env.OUT?path.resolve(process.env.OUT):fs.mkdtempSync(path.join(os.tmpdir(),'galley-check-'));
fs.mkdirSync(out,{recursive:true});
const read=n=>fs.readFileSync(path.join(src,n+'.js'),'utf8'),local=n=>fs.readFileSync(path.join(art,n+'.js'),'utf8');
const {chromium}=require('playwright'),launch=require(path.join(src,'检查工具/launchCheck10.cjs'));
const code=old?fs.readFileSync(path.resolve(process.env.ORIGINAL,'airport10.js'),'utf8'):local('airport10');
const s=read('scene'),tex=read('textures'),raw=tex.split('Object.entries(')[1].split(')){')[0];
const maps=Object.fromEntries(Object.entries(JSON.parse(raw)).filter(([k])=>['fabric','wood','stone','stoneN','woodN','deck','skyDay'].includes(k)));
function part(text,a,b){
 let i=text.indexOf(a),j=text.indexOf(b,i+1);if(i<0||j<0)throw Error(a+' : '+b);return text.slice(i,j)
}
function view(){
 scene.background.set(0xe2d6be);scene.fog=null;
 ren.shadowMap.enabled=false;sun.castShadow=false;sun.position.set(-2,4,3);
 cam.near=.026;cam.far=94;cam.aspect=1280/720;
 ren.setPixelRatio(1);ren.setSize(1280,720,false);
 const y=9.444,z=-48.498;
 window.to=(east,lens,night,q)=>{
    const x=east?2769.117:2630.883;
    const [dx,dy,dz,u,v,w,angle]=lens;
    cam.fov=angle||45;cam.position.set(x+dx,y+dy,z+dz);
    if(w==='pitch')cam.rotation.set(u,0,0,'YXZ');else cam.lookAt(x+u,y+v,z+w);
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    nightMix.value=night;fx.quality.value=q;
    sun.intensity=night?.09:.56;hemi.intensity=night?.372:1.437;
    for(const f of detailCallbacks)f(cam,q,true);
    ren.render(scene,cam);
    return [ren.info.render.calls,ren.info.render.triangles,Shopfront10.drawn];
 };
 window.ready=true;
}
const cavity=[part(code,'const Airport10=',' const piers='),
 'const suspension=()=>U+4.7,hanger=()=>{},occlusion=()=>{};',
 part(code,' function printSign(',' function flightBoard('),
 part(code,' function mould(',' // Claim deck.'),
 part(code,' function carpet(',' function checkin('),
 part(code,' function concourseKiosk(',' function directory('),
 `for(let x of [-69.117,69.117]){coffee(x,-44.867,U);concourseKiosk(x,U,-44.867,4);box(x,U-.118,-44,20,.236,20,pearl,stone)}
 for(const q of batches.values())q.end();
 detailCallbacks.push(()=>{soft.emissiveIntensity=.118+night.value*1.926;light.emissiveIntensity=.163+night.value*1.633});
 return {root}})();`].join('\n;\n');
const body=[tex.replace(raw,()=>JSON.stringify(maps)),s.slice(0,s.indexOf('const sky=new')).replace("powerPreference:'high-performance'","powerPreference:'low-power'").replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true'),
 part(s,'const N=512','// The same sky function'),s.slice(s.indexOf('T.ShaderChunk.colorspace_fragment=')),read('models').split('function decodeModels')[0],
 `const frame=new T.Matrix4(),Y=new V(0,1,0),boxG=new T.BoxGeometry(),landscapeGroup=()=>({}),bodyAt=()=>{},boulders={paint:{grit:lut,crag:lut}},
    setFrame=()=>{},game={action:()=>({})},fx={quality:{value:1}},state={},P=new V(),Trips={active:null},liteDevice=false,
    civicSpec=${fs.readFileSync(path.join(src,'civic.json'),'utf8')},Citizen={catalog:civicSpec};`,
 ...['precision','ridgekit','pantry10','pour103','goods10','garment10','甜点素材/plated103','patisserie103','shopfront10'].map(read),old?'':local('galley44'),cavity,
 'await Promise.all(mapLoad);('+view.toString()+')()'].join('\n;\n');
const program='(async()=>{'+body+'})().catch(e=>{console.error(e.stack);window.failed=e.message})';
new Function(program);
const file=path.join(out,'local.html');
fs.writeFileSync(file,'<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><canvas></canvas><script>'+read('three.min')+'</script><script>'+program+'</script></body></html>');
const views={
 lite:[false,[0,1.63,6.428,-.265,0,'pitch',59],0,0],
 far:[false,[0,1.62,23,0,1.52,0,29],0,1],
 mid:[false,[0,1.62,12.42,0,1.52,0,36],0,1],
 angled:[true,[5.68,1.78,2.115,3.33,1.44,.083,48],0,2],
 inspection:[false,[.75,1.84,2.198,-.483,1.32,-.025,48],0,2],

 entry:[false,[0,1.63,6.428,-.265,0,'pitch',59],0,1],
 east:[true,[0,1.63,6.428,-.265,0,'pitch',59],0,1],
 pay:[false,[5.334,1.63,5.199,-.22,0,'pitch',59],0,1],
 cooling:[false,[-4.588,1.637,1.974,-4.61,1.676,0,43],0,2],
 coffee:[false,[-2.708,1.696,1.791,-2.377,1.41,0,39],0,2],
 sink:[false,[.214,1.774,1.267,0,1.192,0,52],0,2],
 oven:[false,[2.231,1.618,1.904,2.355,1.57,0,40],0,2],
 hot:[false,[4.208,1.694,1.782,4.526,1.61,0,43],0,2],
 plate:[false,[4.036,1.802,1.101,4.372,1.379,0,40],0,2],
 night:[true,[0,1.63,6.428,-.265,0,'pitch',59],1,2],
 left:[true,[-4.816,1.64,1.504,-4.436,1.515,0,46],1,2],
 near:[true,[4.257,1.615,1.628,4.541,1.47,0,38],1,2]
};
(async()=>{
 const b=await launch(chromium,{headless:true,executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),args:['--disable-background-networking','--no-first-run','--renderer-process-limit=1']});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true,deviceScaleFactor:1});
  const errors=[],log={baseline:old,output:out,frames:{},errors};
  p.on('console',m=>{if(m.type()==='error'||/INVALID|Shader Error|纹理失败|解码失败/.test(m.text())){errors.push(m.text());console.log('error',m.text().slice(-1400))}});
  p.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message.slice(-900))});
  await p.goto(pathToFileURL(file).href);
  await p.waitForFunction(()=>window.ready||window.failed,null,{timeout:12000});
  if(await p.evaluate(()=>!!window.failed))throw Error(errors.join(' '));
  const selected=process.argv.slice(2);
  for(const [id,args] of Object.entries(views)){
   if(selected.length&&!selected.includes(id))continue;
   let stats;for(let i=0;i<2;i++)stats=await p.evaluate(a=>window.to(...a),args);
   log.frames[id]={lens:args,calls:stats[0],triangles:stats[1],stock:stats[2]};
   console.log(id,stats);
   await p.screenshot({path:path.join(out,id+'.jpg'),quality:97});
   if(errors.length)break
  }
  fs.writeFileSync(path.join(out,'log.json'),JSON.stringify(log,null,2));
  if(errors.length)throw Error(errors.length+' errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(-1800));process.exitCode=1})
