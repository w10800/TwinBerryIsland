const fs=require('fs'),sharp=require('sharp');
const path=require('node:path');process.chdir(path.resolve(process.argv[2]||path.join(__dirname,'work')));
const [width,height,...tiles]=fs.readFileSync('lightfield.txt','utf8').split(/\s+/).filter(Boolean).map(Number);
const source=fs.readFileSync('lightfield.bin');
if(tiles.length!==4096||source.length!==width*height*3)throw Error('invalid');
const heights=fs.readFileSync("lightfield.levels");if(heights.length!==4096)throw Error("invalid layer count");
const map=new Uint16Array(tiles.map(i=>i+1));
let pixels=Buffer.alloc(source.length);
for(let n=0;n<height;n++)for(let m=0;m<width;m++){
 const i=(n*width+m)*3;
 for(let k=0;k<3;k++){
  let sum=0,w=0;
  for(let j=-1;j<=1;j++)for(let a=-1;a<=1;a++){
   if(n%22+j<0||n%22+j>=22||m%22+a<0||m%22+a>=22)continue;
   const val=source[i+3*(j*width+a)+k],weight=(j===0?3:1)*(a===0?3:1);
   sum+=weight*val;w+=weight
  }
  pixels[i+k]=Math.round(.38*source[i+k]+.62*sum/w)
 }
}
(async()=>{
 const f=await sharp(pixels,{raw:{width,height,channels:3}}).webp({quality:96,smartSubsample:true,effort:6}).toBuffer()
 fs.writeFileSync('lightfield.js','// World-space sky visibility, reflected sun and luminaire transfer. 8 m cells, 24 to 40 height layers.\nconst fieldCache='+JSON.stringify({width,height,layers:heights.toString('base64'),index:Buffer.from(map.buffer).toString('base64'),value:f.toString('base64')})+';\n')
 console.log('radiance',width,height,f.length)
})()
