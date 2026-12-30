// Offline inspection of the four-approach port junction. The plant bed
// comes from the built road, not a 28th regional traffic island.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),T=require(path.join(root,'three.min.js'));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const original=read('coastlink100.js');
const source=original.slice(original.indexOf('function banyanSign103('),original.indexOf('function gradeCoast100('));
let panels=0,signArrows=0,sails=0,bulbs=0;
const shapes=[],triangles=[];
const m={face(a,b,c,d,tint){
   if(tint===0x254958)panels++;
   if(tint===0xffebae)signArrows++;
   if(tint===0x43878b||tint===0xdbaf69)sails++
},disc(){},pole(){},bulb(){bulbs++}};
const R8={plain:1,asphalt:2,travertine:3,brushed:4,luminous:5};
const gate={cx:838,cz:-614,ring:9.96,bed:4.26,apron:5.03,track:7.42,curb:2.95481,west:17.72,half:15.36,lip:20.43};
const links=()=>links.cache;
links.cache={lakeGate:gate};
const draw=new Function('R8','Skins10','bodyAt','const {PI,abs,hypot,cos,sin,max,min,sqrt}=Math,rad=PI/180;'+source+';return banyanSocket103')(
  R8,{create(){return (...p)=>triangles.push(p)}},(...p)=>shapes.push(p));
draw(m,gate.cx,gate.cz,1.657,4.43,2.85,gate);
assert.equal(shapes.length,13);assert.equal(panels,24);assert.equal(signArrows,48);
assert.equal(sails,112);assert.equal(bulbs,0);assert(triangles.length>240);
const B=new Function('T','scene','nightMix','block','coastalLinks100',read('boulevard10.js')+';return Boulevard10')(
  T,new T.Scene(),{value:0},()=>{},links);
const view=new T.PerspectiveCamera(64,1,.085,5000),a=gate.verge47;
assert(a.flat&&a.inner===1.88&&a.level===.203&&a.outer>4);
const result={centre:[a.x,a.y,a.z],plates:panels/2,colliders:shapes.length,sectorSupports:triangles.length,
   oldSpheres:395,oldTriangles:395*new T.SphereGeometry(1,18,12).index.count/3,
   clearanceToPlinth:Infinity,clearanceToCoping:Infinity,clearanceToPlate:Infinity,
   rootDepth:Infinity,crownHeight:0,positions:0,levels:{}};
let reference,objects;
for(const [name,distance] of [['near',6.5],['middle',24],['far',80],['approach',12]]){
   view.position.set(a.x,a.y+1.62,a.z+distance);
   B.refresh(view,2,true);
   const g=B.nearRoot.children.find(e=>e.name==='大道花境 · 当区');
   assert.equal(B.centres40.length,0);
   assert(g.visible&&g.position.distanceTo(new T.Vector3(a.x,a.y,a.z))<.001);
   const active=g.children.filter(e=>e.visible),plants=active.filter(e=>e.isInstancedMesh);
   const M=new T.Matrix4(),v=new T.Vector3(),counts={};
   const total=active.reduce((n,e)=>n+(e.isInstancedMesh?e.count:1)*e.geometry.index.count/3,0);
   assert.equal(plants.length,5);
   assert(total<result.oldTriangles&&active.length<=6);
   const matrices=[];
   for(const o of plants){
      const q=o.geometry.attributes.position;
      counts[o.name.slice(5)]=o.count;
      assert(o.instanceMatrix.count>=o.count&&o.material.vertexColors&&q.count>0);
      for(let j=0;j<o.count;j++){
         o.getMatrixAt(j,M);matrices.push(...M.elements);
         let bottom=1;
         for(let i=0;i<q.count;i++){
            v.fromBufferAttribute(q,i).applyMatrix4(M);
            const r=Math.hypot(v.x,v.z);
            result.clearanceToPlinth=Math.min(result.clearanceToPlinth,r-a.inner);
            result.clearanceToCoping=Math.min(result.clearanceToCoping,a.outer-r);
            result.clearanceToPlate=Math.min(result.clearanceToPlate,a.radius-.097-.016-r);
            result.crownHeight=Math.max(result.crownHeight,v.y);
            bottom=Math.min(bottom,v.y);result.positions++
         }
         result.rootDepth=Math.min(result.rootDepth,a.level-bottom)
      }
   }
   if(!reference){reference=matrices;objects=plants.slice();result.counts=counts}
   else{
      assert.deepEqual(reference,matrices,'tier moved roots');
      assert(plants.every((p,i)=>p===objects[i]),'new batch on LOD switch')
   }
   result.levels[name]={triangles:total,batches:active.length}
}
assert(result.rootDepth>.003&&result.clearanceToPlinth>.03&&result.clearanceToCoping>.07);
assert(result.crownHeight<.78&&result.clearanceToPlate>.17);
view.position.x+=301;B.refresh(view,2,true);
assert(!B.nearRoot.children.find(e=>e.name==='大道花境 · 当区').visible);
for(const k of ['clearanceToPlinth','clearanceToCoping','clearanceToPlate','rootDepth','crownHeight'])result[k]=+result[k].toFixed(5);
console.log(JSON.stringify(result,null,2));
