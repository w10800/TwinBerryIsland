const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const smoke=process.argv.includes('smoke'),baseline=process.argv.includes('old'),perf=process.argv.includes('perf');
const root=__dirname,project=path.resolve(root,'../../..');
const out=path.resolve(process.env.CAVE_PROOF||'proof'),input=path.resolve(process.env.CAVE_INPUT||project);
fs.mkdirSync(out,{recursive:true});
const read=(name,src=input)=>fs.readFileSync(path.join(src,name),'utf8'),part=(name,a,b)=>read(name+'.js').split('\n').slice(a-1,b).join('\n');
function section(name,a,b){const s=read(name+'.js'),i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<=i)throw Error('Missing section '+name+' '+a);return s.slice(i,j)}
const local=name=>read(name+'.js',baseline?input:project);
const focus=process.env.CAVE_SCENE||'all';
const looks=JSON.parse(process.env.CAVE_LOOKS||'[]');
(async()=>{
 const errors=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--disable-background-networking','--no-first-run','--disable-sync','--disable-extensions','--enable-unsafe-swiftshader','--disable-component-update','--no-default-browser-check','--renderer-process-limit=1']});
 try{
 const page=await browser.newPage({viewport:{width:896,height:504},offline:true});
 page.on('pageerror',e=>errors.push(e.stack));
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('解码失败'))errors.push(m.text());});
 await page.setContent('<canvas width="896" height="504"></canvas>');
 await page.addScriptTag({content:read('three.min.js')});
 const tex=read('textures.js').replace(/"(\w+)":"[^"]{2000,}"/g,(match,key)=>['wood','deck','fabric','stone'].includes(key)?match:'"'+key+'":""').replace(' const texture=new',' if(!b64)continue;const texture=new');
 const code=[
 tex,
 part('scene',1,37).replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true').replace('shadowMap.enabled=true','shadowMap.enabled=false'),
 'cam.aspect=canv.width/canv.height;cam.updateProjectionMatrix();',
 part('scene',66,81),part('scene',330,355).split('// Both grids')[0],
 read('precision.js'),part('models',1,46).split('// A conservative')[0],
 read('boulders.js'),
 read('ridgekit.js'),
 part('volumes',1,24),part('engine',1,61),read('lab.js',root),section('journey',' function camera(x,y,z,',' function lens(t,dt)'),
 read('watershed.js'),read('province.js').split(' const pack=new Uint8Array(W*')[0]+'return {groundY,coast,bounds}}',
 'const data='+read('site.json')+';const Province=surveyIsland9(data),{groundY,coast}=Province;const Ridge={xStart:-211,zStart:-129,height:()=>-100,within:()=>false,mask:()=>-100};',
 part('massif',1,468),
 'for(let r of rails)mark(r,28,corridor,grade);for(const [xA,xB,zA,zB] of [[-1344,-1050,-830,-674],[-494,-386,-226,-108],[-1176,-1034,-332,-208]])for(let z=zA;z<=zB;z+=2)for(let x=xA;x<=xB;x+=2){let i=(z-z0)/2*width+(x-x0)/2;tops[i]=relief(x,z,i)}',
 part('massif',723,743),part('massif',793,809),'return{root,height,rim,mask,protect,contains}})();partial9.massif=Massif;',section('engine','function block(x,z,w,d,','function toast('),section('travel','const Flight10=','function toggleWing('),
 baseline?'':local('cave104'),local('river'),local('karst10'),local('grotto10'),read('physics.js'),
 `packScene9.finish();await Promise.all(mapLoad);window.tier=2;ren.info.autoReset=false;
 const well=()=>`+read('检查工具/checkKarstWell10.js')+';const hydro=()=>'+read('检查工具/checkKarstHydro10.js')+';',
 read('proof.js',root),'const verify=()=>'+read('检查工具/checkCave104.js',project)+';',read('examine.js',root),
 'const pier=()=>JSON.parse('+read('检查工具/karstCheck.js')+');const trail=()=>'+read('检查工具/grotto10.js')+';window.hooks={pier,trail,well,hydro,shot,measure,stats,verify,probe104};return stats();'
 ].join('\n');
 new (require("node:vm").Script)("(async()=>{\n"+code+"\n})()");
 const prepared=await page.evaluate(async js=>new (Object.getPrototypeOf(async function(){}).constructor)(js)(),code);
 fs.writeFileSync(path.join(out,(baseline?'old-':'')+'survey.json'),JSON.stringify(prepared,null,2));
 if(!smoke&&focus==='all'){
   for(const method of ['well','hydro','pier','trail','probe104',...(baseline?[]:['verify'])]){
     const result=await page.evaluate(method=>hooks[method](),method);
     console.log(method,JSON.stringify(result.failed??result.bad??[]));
     fs.writeFileSync(path.join(out,(baseline?'old-':'')+method+'.json'),JSON.stringify(result,null,2));
     if(result.failed?.length||result.err)errors.push(method+' failed');
     if(method==='probe104'&&!baseline&&result.some(probe=>!probe.hit[0]?.[1]))errors.push('hidden host at d=301')
   }
 }
 const catalog=process.argv.includes("checks")?[]:looks.length?looks:JSON.parse(read('shots.json',root));
 const info=[];
 for(const look of catalog){
    if(focus!=='all'&&look[1]!==focus)continue;
    if(!/^[a-zA-Z0-9_-]+$/.test(look[0]))throw Error('Invalid shot label');
    const result=await page.evaluate(params=>hooks.shot(...params),look);
    const pic=result.image;delete result.image;
    fs.writeFileSync(path.join(out,(baseline?'old-':'')+look[0]+'.jpg'),Buffer.from(pic.split(',')[1],'base64'));
    console.log(look[0],result.calls,result.tri);info.push(result);
    if(errors.length)break;
 }
 if(info.length)fs.writeFileSync(path.join(out,(baseline?'old-':'')+'photos-'+focus+'.json'),JSON.stringify(info,null,2));
 if(perf) {
   const result=await page.evaluate(()=>hooks.measure());
   fs.writeFileSync(path.join(out,(baseline?'old-':'')+'perf.json'),JSON.stringify(result,null,2));
   console.log(JSON.stringify(result))
 }
 if(errors.length)throw Error(errors.slice(0,3).join('\n').slice(-3600))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
