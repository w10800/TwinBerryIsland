const fs=require('fs'),sharp=require('sharp');
const path=require('node:path');process.chdir(path.resolve(process.argv[2]||path.join(__dirname,'work')));
const extra=fs.existsSync('lighting.anchors');
const anchors=extra?JSON.parse(fs.readFileSync('lighting.anchors','utf8')):undefined;
const [width,rawHeight,span,...tiles]=fs.readFileSync('lightfield.txt','utf8').split(/\s+/).filter(Boolean).map(Number);
const source=fs.readFileSync('lightfield.bin');
let height=rawHeight;
if(span!==21||width%span||height%span||width!==4095||height<=0||tiles.length!==65536||
    source.length!==width*height*3||height/span>Math.ceil(65534/195))throw Error('invalid');
const heights=fs.readFileSync("lightfield.levels");if(heights.length!==65536)throw Error("invalid layer count");
const map=new Uint16Array(tiles.map((n,i)=>{
 if(!Number.isInteger(n)||n< -1||n+heights[i]>65534||(n<0)!==(heights[i]===0)||
    n+heights[i]>width*height/(span*span))throw Error('invalid stack '+i);
 return n+1
}));
let pixels=Buffer.alloc(source.length);
for(let n=0;n<height;n++)for(let m=0;m<width;m++){
 const i=(n*width+m)*3;
 for(let k=0;k<3;k++){
  let sum=0,w=0;
  for(let j=-1;j<=1;j++)for(let a=-1;a<=1;a++){
   if(n%span+j<0||n%span+j>=span||m%span+a<0||m%span+a>=span)continue;
   const val=source[i+3*(j*width+a)+k],weight=(j===0?3:1)*(a===0?3:1);
   sum+=weight*val;w+=weight
  }
  pixels[i+k]=Math.round(.38*source[i+k]+.62*sum/w)
 }
}
// Average corresponding perimeter samples after filtering. Horizontal
// links run first, then vertical links so a four-cell corner agrees.
const texel=(layer,u,v)=>((Math.floor(layer/(width/span))*span+v)*width+(layer%(width/span))*span+u)*3;
for(const shift of [1,256])for(let tile=0;tile<tiles.length-shift;tile++){
 const next=tile+shift;
 if(tiles[tile]<0||tiles[next]<0||(shift===1&&tile%256===255))continue;
 const levels=Math.min(heights[tile],heights[next]);
 for(let layer=0;layer<levels;layer++)for(let p=0;p<span;p++){
    const a=texel(tiles[tile]+layer,shift===1?span-1:p,shift===1?p:span-1);
    const b=texel(tiles[next]+layer,shift===1?0:p,shift===1?p:0);
    for(let j=0;j<3;j++)pixels[a+j]=pixels[b+j]=(pixels[a+j]+pixels[b+j]+1)>>1
 }
}
// Reuse only bit-identical stacks, including the filtered perimeter of
// every single layer. Do this *after* joining neighbours. Earlier sharing
// would make one courtyard's boundary average affect a different one.
// Ordinary bakes keep their order and layout exactly.
if(height>4096){
 const rows=Math.floor(4096/span),cols=width/span,limit=rows*cols;
 const assigned=new Map(),dest=Buffer.alloc(width*rows*span*3);
 let offset=0,shared=0,probes=0;
 const run=3*span;
 for(let i=0;i<tiles.length;i++){
    const start=tiles[i],len=heights[i];
    if(start<0)continue;
    const stack=Buffer.allocUnsafe(run*span*len);
    for(let j=0;j<len;j++)for(let v=0;v<span;v++){
       const a=texel(start+j,0,v);
       pixels.copy(stack,(j*span+v)*run,a,a+run)
    }
    // Latin-1 is one-to-one over bytes. Length is part of the key, so
    // the upper floor of a longer stack can never be dropped.
    const key=stack.toString('latin1');
    let slot=assigned.get(key);
    if(slot===undefined){
       if(offset+len>limit)throw Error('unique light stacks exceed 4096 at tile '+i);
       slot=offset;offset+=len;assigned.set(key,slot);
       for(let j=0;j<len;j++)for(let v=0;v<span;v++){
          const a=(j*span+v)*run;
          stack.copy(dest,texel(slot+j,0,v),a,a+run)
       }
    }else shared+=len;
    map[i]=slot+1;
    for(let j=0;j<len;j++)for(let v=0;v<span;v++){
       const a=texel(start+j,0,v),b=texel(slot+j,0,v);
       if(!dest.subarray(b,b+run).equals(pixels.subarray(a,a+run)))throw Error('changed sample in tile '+i);
    }
    probes+=len*span*span
 }
 height=Math.ceil(offset/cols)*span;
 pixels=dest.subarray(0,width*height*3);
 console.log('verified RGB probes',probes,'unique layers',offset,'shared layers',shared)
}
if(Math.max(width,height)>4096||height<=0||pixels.length!==width*height*3)throw Error('mobile atlas limit');
(async()=>{
 const f=await sharp(pixels,{raw:{width,height,channels:3}}).webp({quality:96,smartSubsample:true,effort:6}).toBuffer()
 const heading=extra?'// Local diffuse transfer. 8 m cells, one layer every 50 cm.\nconst courtCache=':
    '// World-space sky visibility, reflected sun and luminaire transfer. 8 m cells, 24 to 40 height layers.\nconst fieldCache=';
 fs.writeFileSync(extra?'courtfield10.js':'lightfield.js',heading+JSON.stringify({width,height,anchors,grid:256,columns:width/span,span,layers:heights.toString('base64'),index:Buffer.from(map.buffer).toString('base64'),value:f.toString('base64')})+';\n')
 console.log('radiance',width,height,f.length)
})()
