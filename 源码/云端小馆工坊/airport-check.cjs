// CPU-only integration using the game's existing airport movement checks.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(process.argv[2]||path.resolve(__dirname,'..')),candidate=path.resolve(process.argv[3]||src);
const originals=process.env.ORIGINAL?path.resolve(process.env.ORIGINAL):src;
const suite=path.join(src,'检查工具'),script=fs.readFileSync(path.join(suite,'airport10.cjs'),'utf8');
const read=f=>fs.readFileSync(f,'utf8');
const test=script.slice(0,script.indexOf('new Function('))
 .replace("fs.existsSync(own('airport10.js'))?read(own('airport10.js')):src('airport10')","prefix,code")
 .replace("read(own('airportRoutes10.js'))","extra,read(own('airportRoutes10.js'))")+';return c';
const prefix=`
const sales=[],invoice=[];
partial9.shopfront={register(o){sales.push(o)},browse(id,key){invoice.push([id,key]);return true}};
const Life9={open(a,b){invoice.push([a,b])}};
`;
function inspect(){
 const dining=sales.filter(d=>d.id.startsWith('airDining')),summary={dining,solids:architecture.solids,lane:0,orders:0};
 assert.equal(dining.length,2);
 for(const d of dining){
   assert.equal(d.goods.length,27);
   const triggers=a.actions.filter(q=>Math.abs(q.y-d.y)<.02&&Math.abs(q.x-d.x)<6&&q.label.includes('云'));
   const buy=triggers.find(q=>q.label.includes('选购')),service=triggers.find(q=>q.label.includes('套餐'));
   assert(buy&&service);assert.equal(service.label,'云端小馆 · 海鲜套餐');
   for(const it of d.goods.slice(0,9)){
      P.x=d.x+it.x;P.y=d.y;P.z=d.z+1.79;
      assert(buy.when());buy.fn();
      assert.deepEqual(invoice.pop(),[d.id,it.key]);summary.orders++
   }
   P.x=service.x;P.y=service.y;P.z=service.z;
   assert(service.when());service.fn();assert.deepEqual(invoice.pop(),['service','restaurant']);summary.orders++;
   P.x=d.x;P.y=d.y;P.z=-46.68;assert(!buy.when()&&!service.when());
   for(let i=-57;i<=57;i++)for(let j=0;j<=8;j++){
      const x=d.x+i*.1,z=-46.23-j*.134;
      assert(!solidAtFoot(x,z,d.y,.426,1.941,false),'blocked '+x+' '+z);
      assert(Math.abs(surfaceAt(x,z,d.y)-d.y)<.001);summary.lane++
   }
 }
 return summary
}
const add='const status=('+inspect.toString()+')();';
function run(mod){
 const lib=mod?read(path.join(candidate,'galley44.js')):'';
 const code=read(path.join(mod?candidate:originals,'airport10.js'));
 const extra=[add,mod?'for(let i of [-1,1])Galley44.update({position:new V(2700+i*69.117,11.074,-42.07)},1);':''].join('\n');
 const c=new Function('require','__dirname','prefix','code','extra',test)(require,suite,prefix+read(path.join(src,'models.js')).split('function modelMap')[0]+lib,code,extra);
 const program=c+';return status';
 return new Function('THREE','data','fs','assert',program)(require(path.join(src,'three.min.js')),{},fs,assert)
}
const old=run(false),now=run(true);
assert.deepEqual(old,now);
console.log(JSON.stringify({identical:true,placements:now.dining.map(x=>x.goods.length),orders:now.orders,aisleSamples:now.lane,solids:now.solids.length}));
