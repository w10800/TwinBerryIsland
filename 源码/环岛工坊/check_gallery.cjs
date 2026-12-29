// Local CPU check with the game's r160 geometry pool. No page, renderer,
// traffic simulation, external package, or recording of user state.
// node check_gallery.cjs [baseline boulevard10.js]
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(file,'utf8');
const T=require(path.join(dir,'three.min.js'));
const data=JSON.parse(read(path.join(dir,'site.json'))).districts.towns;
const report=JSON.parse(read(path.join(__dirname,'雕塑清单.json')));
const street=read(path.join(dir,'boroughs10.js'));
const moduleText=read(path.join(dir,'boulevard10.js'));
const old=process.argv[2]?read(path.resolve(process.argv[2])):null;
const {abs,hypot,cos,sin,PI,min,max,floor,ceil}=Math;
const pick=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)};
const {streetKit10,streetFace10}=new Function('T','ren',
   pick(street,'function streetFace10(','const Boroughs10=')+
   'return {streetKit10,streetFace10}')(T,{capabilities:{isWebGL2:true}});
function maker(code){
   const solids=[];
   const run=new Function('T','block',pick(code,' const {abs,',' const avenues=')+
       pick(code,' const centres40=',' function offset40(')+
       pick(code,' function horizontal(',' const space=')+
       pick(code,' function centreGarden(',' function circleGuides(')+
       'return {planRotary,centreGarden}')(T,(...r)=>solids.push(r));
   return (row,index,radius)=>{
      solids.length=0;
      const [key,name,x,z,,,style,rise]=row;
      const node={h:{j:0},v:{j:0}};
      const lanes=radius===5.27?[]:[{road:{j:0,orientation:true},a:x-61,b:x+61,folded:radius===4.75}];
      const q={key,name,x,z,G:rise+1.734,index,style,avenue:{},slow10:{nodes:[node],routes:{lanes}}};
      run.planRotary(q);
      assert.equal(node.centre40.radius,key==='sail'?0:radius);
      if(key==='sail'){
         assert.equal(node.h.rotary40,undefined);assert.equal(node.v.rotary40,undefined);return null
      }
      assert.equal(node.h.rotary40,node.v.rotary40);assert.equal(node.h.rotary40,node.centre40);
      const layers=[[],[]];
      run.centreGarden(q,node,...layers.map(g=>({face:(...args)=>g.push(args)})));
      return {layers,solids:solids.slice(),q}
   }
}
const sample=maker(moduleText),baseline=old?maker(old):null;
// Two supported baselines: the old spiral vanes, or the fitted castings.
// Soil retains the same conical course. Only its pigment has changed.
// The new bed uses a separate, view-dependent instancing pool.
const hadSpikes=!!old&&old.includes('The low triangular flower drifts');
const hadCastings=!!old&&old.includes('// BEGIN castings44');
const fixed=[13*64,24*2],prior=[13*64+(hadSpikes?48*12:0),24*2];
const indexOfCity=new Map(data.map((r,i)=>[r[0],i]));
assert.equal(indexOfCity.size,28);
assert.equal(Object.keys(report.cities).length,27);
const counts={towns:27,signal:'sail',radiusTrials:0,streetMeshes:0,near:0,skyline:0,
   compareBaseline:!!baseline,solidPairs:0,fixedGardenFaces:0,soilCourseFaces:0,matchedArtFaces:0,nearLit:0,oldNear:0,oldSkyline:0};
const materials=[streetFace10(),streetFace10()];
const candidates={};
const testResult={minEnvelopeMargin:1e8,minFootInset:1e8,minBaseEngagement:1e8,minWidth:1e8,
   minLodIoU:1,maxPairIoU:0};
function readLayer(result,level,radius,prev){
   const {q,solids}=result,{x,z,G,key}=q;
   const rows=result.layers[level],prefix=fixed[level];
   const meta=report.cities[key][level?'skyline':'near'];
   assert.equal(rows.length,prefix+meta.faces,key);
   if(prev){
      const system=prev.layers[level];
      for(let j=0;j<prefix;j++){
         if(!level&&hadSpikes&&j>=7*64&&j<8*64){
            assert.equal(rows[j][4],0x475536);
            assert.equal(system[j][4],j%8<5?0x4f7843:0x648747);
            const copy=system[j].slice();copy[4]=rows[j][4];
            assert.deepEqual(rows[j],copy,key+' · 花床坡面');
            counts.soilCourseFaces++
         }else{
            assert.deepEqual(rows[j],system[j],key+' · 路缘和雕塑座');
            counts.fixedGardenFaces++
         }
      }
      if(hadCastings){
         assert.deepEqual(rows.slice(prefix),system.slice(prior[level]),key+' · 雕塑模型');
         counts.matchedArtFaces+=rows.length-prefix
      }
   }
   const group=new T.Group(),kit=streetKit10(group,materials[level],key,!level);
   for(const args of rows)kit.face(...args);
   const mesh=kit.end();
   assert.equal(group.children.length,1);counts.streetMeshes++;
   assert.equal(mesh.material,materials[level]);
   assert.equal(mesh.geometry.index.count,rows.length*6);
   const {position,normal,color,zone100}=mesh.geometry.attributes;
   assert.equal(position.count,rows.length*4);
   const art=[];
   let minY=Infinity,foot=Infinity,top=0,lit=0,triangles=0;
   for(let i=prefix;i<rows.length;i++){
      const row=rows[i],idx=i*4;
      assert.equal(zone100.getX(idx),-1);
      assert.equal(zone100.getY(idx),row[8]);assert([0,1].includes(row[8]));lit+=row[8];
      assert(hypot(normal.getX(idx),normal.getY(idx),normal.getZ(idx))>.982);
      assert(color.getX(idx)+color.getY(idx)+color.getZ(idx)>.001);
      const points=[];
      for(let j=idx;j<idx+4;j++){
         const a=position.getX(j)-x,b=position.getY(j)-G,c=position.getZ(j)-z;
         const margin=min(.4*radius-max(abs(a),abs(c)),solids[8][6]-G-b,b-.85);
         assert(margin>=0,key+' · 过界');
         testResult.minEnvelopeMargin=min(testResult.minEnvelopeMargin,margin);
         if(b<=1.219){
            const inset=.297*radius-hypot(a,c);
            testResult.minFootInset=min(testResult.minFootInset,inset);
            assert(inset>.002,key+' · 支脚过宽')
         }
         const bed=level?1.217-.945*hypot(a,c)/radius:1.219;
         minY=min(minY,b);top=max(top,b);foot=min(foot,b-bed);
         points.push([a/radius,(b-1.219)/radius,c/radius])
      }
      const [A,B,C,D]=points;
      art.push([A,B,C]);triangles++;
      if(C.some((v,i)=>v!==D[i])){art.push([A,C,D]);triangles++}
   }
   assert.equal(triangles,meta.triangles,key);
   assert(foot<-.002&&minY<1.219&&top>1.219+radius*.76,key+' · 基座');
   testResult.minBaseEngagement=min(testResult.minBaseEngagement,-foot);
   if(!level&&radius===4.75)counts.nearLit+=lit;
   mesh.geometry.dispose();
   return art
}
function mask(art,angle){
   const n=54,buffer=new Set();
   const dir=angle*PI/180;
   let lo=Infinity,hi=-Infinity;
   function map([x,y,z]){
      const p=cos(dir)*x+sin(dir)*z;
      lo=min(lo,p);hi=max(hi,p);return [p*n,y*n]
   }
   for(const tri of art){
      const [[x,y],[u,v],[w,k]]=tri.map(map);
      const det=(u-x)*(k-y)-(v-y)*(w-x);
      if(abs(det)<1e-7)continue;
      for(let j=max(0,floor(min(y,v,k)));j<=ceil(max(y,v,k));j++){
         for(let i=floor(min(x,u,w));i<=ceil(max(x,u,w));i++){
            const a=((i+.5-x)*(k-y)-(j+.5-y)*(w-x))/det;
            const b=((u-x)*(j+.5-y)-(v-y)*(i+.5-x))/det;
            if(a>=0&&b>=0&&a+b<=1)buffer.add(j*128+i)
         }
      }
   }
   return {buffer,width:hi-lo}
}
function IoU(a,b){
   let both=0;
   for(const p of a)if(b.has(p))both++;
   return both/(a.size+b.size-both)
}
for(const [index,row] of data.entries()){
   const [key]=row;
   for(const radius of [4.27,4.75,5.27]){
      const cur=sample(row,index,radius),before=baseline?.(row,index,radius);
      if(key==='sail'){assert.equal(cur,null);continue}
      counts.radiusTrials++;
      assert.equal(cur.solids.length,9);
      assert(cur.solids.slice(0,8).every(s=>s[7]==='island'));
      assert.equal(cur.solids[8][7],'monument');
      if(before){
         assert.deepEqual(cur.solids,before.solids,key+' · 碰撞改动');
         counts.solidPairs+=cur.solids.length
      }
      const arts=[0,1].map(level=>readLayer(cur,level,radius,before));
      if(radius!==4.75)continue;
      counts.near+=cur.layers[0].length-fixed[0];counts.skyline+=cur.layers[1].length-fixed[1];
      if(before){
         counts.oldNear+=before.layers[0].length-prior[0];
         counts.oldSkyline+=before.layers[1].length-prior[1]
      }
      const views=[];
      for(const angle of [0,90]){
         const [near,far]=arts.map(a=>mask(a,angle)),iou=IoU(near.buffer,far.buffer);
         assert(near.buffer.size>85&&far.buffer.size>85,key+' · 轮廓太细');
         if(iou<testResult.minLodIoU){
            testResult.minLodIoU=iou;testResult.minLodView=[key,angle]
         }
         testResult.minWidth=min(testResult.minWidth,near.width);
         views.push(near.buffer)
      }
      for(const [other,masks] of Object.entries(candidates)){
         const mean=(IoU(views[0],masks[0])+IoU(views[1],masks[1]))*.5;
         if(mean>testResult.maxPairIoU){
            testResult.maxPairIoU=mean;testResult.closestPair=[key,other]
         }
      }
      candidates[key]=views
   }
}
assert.equal(counts.radiusTrials,81);
assert.equal(counts.streetMeshes,162);
assert(counts.near<=8640&&counts.skyline<=2160);
assert.deepEqual([counts.near,counts.skyline],report.totals);
if(baseline)assert.deepEqual([counts.oldNear,counts.oldSkyline],hadCastings?report.totals:report.budget);
if(hadCastings)assert.equal(counts.matchedArtFaces,3*(counts.near+counts.skyline));
assert(testResult.maxPairIoU<.85,'重复轮廓');
assert(testResult.minLodIoU>.7,'远档偏离');
for(const k in testResult)if(typeof testResult[k]==='number')testResult[k]=+testResult[k].toFixed(5);
console.log(JSON.stringify({counts,testResult},null,2));
