const fs=require("fs"),{chromium}=require("playwright"),{pathToFileURL}=require("url");
const path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const annex=process.env.ANNEX_LIGHT==='1';
const output=path.resolve(process.argv[2]||path.join(__dirname,'work'));
fs.mkdirSync(output,{recursive:true});process.chdir(output);

let parts=read('build.py').match(/parts=\[(.*?)\]/)[1].replaceAll("'","").split(",");
const embedded=key=>require('node:child_process').execFileSync(process.env.PYTHON||'python3',['-B',path.resolve(__dirname,'../build.py'),'--module',key],{encoding:'utf8',maxBuffer:32*1024*1024});
let js=parts.filter(k=>k!=='density'&&k!=='understory'&&k!=='mobile').map(f=>['art103','人物素材/islanders103'].includes(f.trim())?embedded(f.trim()):read(f.trim()+'.js')).join('\n;\n');
if(!js.includes('o.count=0;o.visible=false;scene.add(o);patches'))throw Error('请核对 models.js 的实例收集方式');
js=js.replaceAll('requestAnimationFrame(run);','').replace('network();','').replace('o.count=0;o.visible=false;scene.add(o);patches','o.bake=entries;o.count=0;o.visible=false;scene.add(o);patches')+'\n;\n'+fs.readFileSync(path.join(__dirname,annex?'annexExport.js':'lightExport.js'),'utf8');
let doc=read('layout.html').replace('/*catalog*/',()=>read('civic.json')).replace('/*styles*/',()=>read('game.css')+read('journey.css')+read('galleria10.css')+read('ninth.css')+read('connections10.css')+read('builder9.css')+read('closet103.css')).replace('<!--LIB-->',()=>'<script>'+read('three.min.js')+'</script>').replace('/*data*/',()=>read('site.json')).replace('/*modules*/',()=>js);
fs.writeFileSync('lightmap.html',doc);
(async()=>{
const b=await require('../检查工具/launchCheck10.cjs')(chromium,{executablePath:process.env.CHROME_BIN||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),headless:true,args:['--disable-background-networking','--no-first-run']})
try {
 const page=await b.newPage({offline:true,viewport:{width:720,height:460}});
 const file=fs.openSync('lighting.geometry','w')
 await page.exposeFunction('sendSurface',data=>{fs.writeSync(file,Buffer.from(data,'base64'))})
 page.on('pageerror',v=>console.log(v.stack))
 await page.goto(pathToFileURL(process.cwd()+'/lightmap.html').href,{timeout:160000});
 await page.waitForFunction(()=>typeof window.exportSurfaces==='function'||!document.getElementById('err').hidden,null,{timeout:150000});
 let {sites,lights,total,anchors}=await page.evaluate(()=>window.exportSurfaces());
 if(annex)fs.writeFileSync('lighting.anchors',JSON.stringify(anchors));
 fs.closeSync(file);console.log('geometry',total,'fixtures',lights.length,'sites',sites.length);
 const writeRows=(f,a)=>fs.writeFileSync(f,a.map(p=>p.join(' ')).join('\n')+'\n')
 writeRows("lighting.bounds",sites);writeRows("lighting.lamps",lights)
}finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)})
