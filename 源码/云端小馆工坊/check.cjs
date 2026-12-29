// Verify the actual exported bytes, both layouts and the r160 shader edits.
// The public patch only adds Galley44.fit, Galley44.update and audit().
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const staged=path.resolve(process.argv[3]||src);
const read=(name,dir=src)=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const T=require(path.join(src,'three.min.js'));
const code=[read('scene').split('const canv=')[0],read('models').split('function modelMap')[0],`
const scene=new T.Scene(),ren={capabilities:{getMaxAnisotropy:()=>2,isWebGL2:true}},Y=new V(0,1,0),
 boulders={paint:{}},islandTextures={wood:new T.Texture(),stone:new T.Texture()},lut=null,
 boxG=new T.BoxGeometry(),pen=new Proxy({}, {get:()=>()=>{}}),document={createElement:()=>({getContext:()=>pen})};
`,read('precision'),read('ridgekit'),read('galley44',staged),
'return {scene,Galley44,nightMix,packScene9}'].join('\n;\n');
const {scene,Galley44:G,nightMix,packScene9}=new Function('THREE',code)(T);
const {Vector3:V}=T,root=new T.Group();root.position.set(2700,0,0);scene.add(root);
for(const x of [-69.117,69.117])G.fit(root,2700,x,9.444,-48.498);
packScene9.finish();
const {counters,masters,materials,geometry}=G.audit();
assert.equal(counters.length,2);assert.equal(masters.length,0);assert.equal(materials.length,2);
const report=JSON.parse(fs.readFileSync(path.join(__dirname,'geometry.json'),'utf8'));
const stats={layers:[],counters:0,nearTriangles:0,farTriangles:0,swaps:0,raycasts:0,duplicateBytes:0,geometryBytes:0,marks:0,decals:0,collapses:0,maxDot:0};
const checked=new Set(),memory=a=>{if(checked.has(a))stats.duplicateBytes+=a.array.byteLength;else{stats.geometryBytes+=a.array.byteLength;checked.add(a)}};
const shader={};
for(let k=0;k<materials.length;k++){
 const m=materials[k],sh={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 assert(m.isMeshStandardMaterial);assert.equal(m.transparent,!!k);assert.equal(m.depthWrite,!k);
 assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace);assert.equal(m.normalMap.colorSpace,T.NoColorSpace);assert.equal(m.map.colorSpace,T.SRGBColorSpace);
 m.onBeforeCompile(sh);
 assert(sh.fragmentShader.includes('return44=room44('));assert.equal(sh.uniforms.evening44,nightMix);
 assert(sh.vertexShader.includes('station44=vec4(position,step(2700.'));
 assert(sh.fragmentShader.includes('texture2D(counter44,vec2(-vMapUv.x'));
 assert.equal(sh.uniforms.counter44.value.colorSpace,T.NoColorSpace);
 const {data,width,height}=sh.uniforms.counter44.value.image;
 assert.equal(width,report.contact[0]);assert.equal(height,report.contact[1]);assert.equal(data.length,width*height*4);
 let delta=0;for(let i=0;i<width*80;i++)delta+=Math.abs(data[4*i]-data[4*(i+width*80)]);
 assert(delta>5000);stats.contactDelta=delta;
}
const mt=new T.Vector3(),nt=new T.Vector3(),a0=new V(),b0=new V(),c0=new V();
for(let n=0;n<5;n++){
 let initial;
 for(const east of [false,true]){
   const g=geometry(n,east),t=g.attributes,p=t.position,ix=g.index.array,expected=report.layers[n];
   assert.equal(ix.length,3*expected.triangles);assert.equal(p.count,expected.vertices);
   assert(g.boundingBox.max.x<6.081&&g.boundingBox.min.x> -6.081);
   assert(g.boundingBox.max.z<.5581&&g.boundingBox.min.z>-.5581);
   assert(g.boundingBox.min.y>=-.0001&&g.boundingBox.max.y<2.35);
   assert(ix.every(i=>i<p.count));
   for(const [id,s] of Object.entries(t)){
      assert.equal(s.count,p.count);assert(s.array.every(Number.isFinite));memory(s);
      if(east&&id!=='position')assert.equal(s,initial.attributes[id])
   }
   memory(g.index);if(east)assert.equal(g.index,initial.index);
   for(let j=0;j<p.count;j++){
      nt.fromBufferAttribute(t.normal,j);mt.fromBufferAttribute(t.tangent,j);
      const d=Math.abs(nt.dot(mt));stats.maxDot=Math.max(stats.maxDot,d);
      assert(d<.036);assert(Math.abs(nt.length()-1)<.0001&&Math.abs(mt.length()-1)<.0001);
      assert(Math.abs(t.tangent.getW(j))===1);
      if(n===2)assert.equal(t.equipment44.getZ(j),7);
      else assert.notEqual(t.equipment44.getZ(j),7);
      const x=t.mark44.getX(j),y=t.mark44.getY(j);
      assert(y>=0&&y<=1);if(x<0){stats.marks++;assert(y>.35)}else if(x>0){stats.decals++;assert(y>.071)}
      if(east){
         const dx=(p.getX(j)-initial.attributes.position.getX(j))/2.287;
         assert(Math.abs(dx-Math.round(dx))<.000001);
         assert.equal(p.getY(j),initial.attributes.position.getY(j));assert.equal(p.getZ(j),initial.attributes.position.getZ(j))
      }
   }
   for(let i=0;i<ix.length;i+=3){
     a0.fromBufferAttribute(p,ix[i]);b0.fromBufferAttribute(p,ix[i+1]);c0.fromBufferAttribute(p,ix[i+2]);
     if(b0.sub(a0).cross(c0.sub(a0)).lengthSq()<1e-24)stats.collapses++
   }
   if(!east)initial=g
 }
 stats.layers.push(initial.index.count/3)
}
assert.equal(stats.collapses,0);assert(stats.marks>180&&stats.decals>100);
const camera=new T.PerspectiveCamera(59,16/9,.025,200);
function distance(counter,d,q=1){
 const {x,y,z}=counter;
 camera.position.set(x,y+1.63,z+d);camera.lookAt(x,y+1.44,z);camera.updateMatrixWorld(true);
 G.update(camera,q);
 assert(counter.node.visible);const live=counter.meshes.map(o=>o.visible);
 assert(live[2]);assert.notEqual(live[0],live[4]);assert(!(live[3]&&!live[1]));assert(!(live[1]&&!live[0]));
 let triangles=0;
 for(let i=0;i<live.length;i++)if(live[i]){
   const mesh=counter.meshes[i];
   assert.equal(mesh.geometry,geometry(i,counter.east));
   assert.equal(mesh.material,materials[+(i===2)]);triangles+=mesh.geometry.index.count/3;
 }
 stats.swaps++;return triangles
}
for(const counter of counters){
 stats.counters++;
 for(const q of [0,1,2]){
   for(const d of [1,2.6,4,6.4,8.3,10,11.4,13.9,14.4,16,20,25,35,25,20,16,14.4,13.9,11,9,6.3,4,2,1]){
      const tri=distance(counter,d,q);
      if(d===1){assert.equal(tri,stats.layers.slice(0,4).reduce((a,b)=>a+b));stats.nearTriangles=tri}
      if(d===35){assert.equal(tri,stats.layers[2]+stats.layers[4]);stats.farTriangles=tri}
   }
 }
 const outer=counter.meshes;
 scene.updateMatrixWorld(true);
 function ray(x,z,height,lo,hi,name){
   const rc=new T.Raycaster(new V(counter.x+x,counter.y+height,counter.z+z),new V(0,-1,0),0,4.);
   const hits=rc.intersectObjects(outer.filter(m=>m.visible),false);
   const val=hits[0]?.point.y-counter.y;
   assert(val>=lo&&val<=hi,name+' '+val);stats.raycasts++
 }
 const east=counter.east;
 ray(.116,.132,1.49,.85,.946,'open sink');
 ray(.031,-.043,1.45,.85,.932,'drain');
 ray(.438,.035,1.32,1.078,1.091,'lip');
 ray(5.995,.331,1.32,1.0744,1.0746,'countertop');
 ray((east?-1:-2)*2.287-.09,-.098,3,2.21,2.29,'cold cabinet');
 ray((east?2:-1)*2.287-.04,-.039,3,1.666,1.838,'brew');
 ray((east?-2:1)*2.287-.07,-.163,3,2.01,2.062,'pastry');
 ray((east?1:2)*2.287-.244+.364,-.018,3,2.02,2.16,'heat');
 camera.position.set(0,2,0);G.update(camera,2);assert(!counter.node.visible);
}
assert.equal(masters.length,5);assert.equal(materials.length,2);
console.log(JSON.stringify(stats,null,2));
