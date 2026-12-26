
const sharp=require('sharp'),fs=require('fs');
async function main(){
 const [path='checks',size='420',out='grid',...files]=process.argv.slice(2);
 const W=+size,H=Math.round(W*.6),cols=files.length>1?2:1;
 const group=files.length?files:Object.keys(JSON.parse(fs.readFileSync('views.json'))).filter(f=>fs.existsSync(path+'/'+f+'.jpg'));
 const v=await Promise.all(group.map(async (f,i)=>({
   input:await sharp(path+'/'+f+'.jpg').resize(W,H).toBuffer(),left:W*(i%cols),top:H*Math.floor(i/cols)
 })));
 await sharp({create:{width:W*cols,height:H*Math.ceil(group.length/cols),channels:3,background:'#242424'}})
  .composite(v).jpeg({quality:94}).toFile(out+'.jpg')
}
main()
