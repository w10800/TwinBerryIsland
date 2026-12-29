// Image colour data and linear scalar data must not share an sRGB transfer.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const sharp=require(require.resolve('sharp',{paths:[__dirname,path.resolve(__dirname,'../光照工具')]}));
sharp.concurrency(1);
const input=path.join(__dirname,'work'),output=path.resolve(__dirname,'../陈设素材');
const read=file=>fs.readFileSync(path.join(input,file));
(async()=>{
  const records=JSON.parse(read('sculpt.json'));
  const maps={};
  for(const name of ['Stone','Orm','Tangent','Contact']){
    let source=sharp(read(name+'.png')).removeAlpha();
    const data=await source.webp(name==='Stone'?{quality:90,smartSubsample:true,effort:5}:
         name==='Orm'?{nearLossless:true,quality:72,effort:5}:{nearLossless:true,quality:88,effort:5}).toBuffer();
    maps[name]=data.toString('base64');console.log(name,data.length)
  }
  for(const k of ['Day','Evening'])maps[k]=read(k+'.webp').toString('base64');
  fs.mkdirSync(output,{recursive:true});
  const script='// Source meshes and reproducible bake in 海镜工坊. Sides share one chair.\nconst WindowSculpt103='+JSON.stringify({...records,maps})+';\n';
  fs.writeFileSync(path.join(output,'bistro103.js'),script);
  console.log('Total',Buffer.byteLength(script))
})().catch(e=>{console.error(e);process.exitCode=1});
