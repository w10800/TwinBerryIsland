'use strict';
// Independent, deterministic checks of the actual Three.js rig, Blender
// attributes, forward foot travel, expression keys and wardrobe switching.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),T=require(path.join(dir,'three.min.js')),read=k=>fs.readFileSync(path.join(dir,k+'.js'),'utf8');
const civicSpec=JSON.parse(fs.readFileSync(path.join(dir,'civic.json'),'utf8'));
const program=[read('scene').split('const canv=')[0],read('models').split('function modelMap')[0],read('people').split('const makeup=')[0],
 'const makeup=new Proxy({},{get:()=>null}),islandTextures={},lut=null,supportAt=()=>0;',
 ...['人物素材/islanders103','style103','faceArt103','atelier103','portrait103','actors','wardrobe','pedestrian10'].map(read),
 'const partnerModels=[playerSlot103("red"),playerSlot103("blue")],Trips={active:null},state={seat:0,peer:null},Citizen={profile:{wear:"",appearance:{}}};',
 read('outfit9'),'return {artData103,casts,makeActor,Pedestrian10,Portrait103,Atelier103,garmentPatterns10,partnerModels,Outfit9,Citizen,state};'].join('\n;\n');
const {artData103,casts,makeActor,Pedestrian10:walk,Portrait103,Atelier103,garmentPatterns10,partnerModels:players,Outfit9,Citizen,state}=new Function('THREE','civicSpec',program)(T,civicSpec);
const result={actorTypes:0,grips:0,gripError:0,frames:0,swaps:0,fits:0,cycles:0,blink:0,poses:0,maxSole:0,minSole:100,maxBob:0,rests:[],lod:{},errors:[]};
const check=(ok,why,...context)=>{if(!ok&&result.errors.length<25)result.errors.push([why,...context])};
const root=players.map(a=>a.root);
const skinned=(a,name)=>a.root.getObjectByName(a.type+' · '+name);
function rig(a){
 assert.equal(a.bones.length,16);
 a.root.updateMatrixWorld(true);
 for(const b of a.bones)assert(b.matrixWorld.elements.every(Number.isFinite),b.name);
 const face=skinned(a,'skin'),cloth=skinned(a,'uniform');
 face.skeleton.update();
 const morph=face.morphTargetInfluences;
 assert(morph.every(Number.isFinite));
 assert.equal(face.morphTargetDictionary.grasp,3);
 if(['red','blue'].includes(a.type))assert.equal(face.morphTargetDictionary.pilotGrip,4);
 return {face,cloth,morph}
}
for(const id of Object.keys(artData103.cuts)){
 const g=Atelier103.mesh(id);
 const n=g.attributes.position.count;
 assert(g.index.array.every(i=>i<n)&&g.attributes.position.array.every(Number.isFinite),id);
 if(g.attributes.skinIndex){
   assert(g.attributes.skinIndex.array.every(x=>x<16));
   const a=g.attributes.skinWeight.array;
   for(let i=0;i<n;i++)assert.equal(a[i*4]+a[i*4+1],255)
 }
}
for(const type of Object.keys(casts)){
 const a=makeActor(type);
 const {face,morph}=rig(a),v=face.geometry.attributes;
 assert.equal(v.position.count,v.cosmetics103.count);
 assert(Object.hasOwn(face.morphTargetDictionary,'fullCheek'));
 assert(Object.hasOwn(face.morphTargetDictionary,'jawLine'));
 const eyes=a.bones[3].children.filter(q=>q.children.some(m=>m.name.endsWith(' · iris')));
 assert.equal(eyes.length,2);
 let high=0,low=1,before=0;
 for(let i=0;i<900;i++){
    const t=.024*i,still=i>380&&i<510;
    a.pose(t,still?0:1.02,i>100&&i<132,i>516&&i<600?'休息':'',.031,still,0,still?.42:0);
    high=Math.max(high,morph[0]);low=Math.min(low,morph[0]);
    if(morph[0]>.707&&before<=.707)result.blink++;
    before=morph[0];
    assert(Math.abs(eyes[0].rotation.y-eyes[1].rotation.y)<.047);
    assert(morph[0]>=0&&morph[0]<=1&&morph[2]>=0&&morph[2]<=.55);
    if(i%20===0)rig(a);
    result.frames++
 }
 check(high>.718&&low<.079,'blink closure',type,high,low);
 if(type!=='red'&&type!=='blue'){
    const positions=[],colours=[],parts=[],index=[];
    Atelier103.distant(type,positions,colours,parts,index,0xd8a78e,0x322118);
    assert(positions.every(Number.isFinite)&&colours.every(Number.isFinite)&&index.every(i=>3*i<positions.length));
    assert(index.length>720&&index.length<=3600&&parts.length*3===positions.length*2);
    result.lod[type]=index.length/3;
    for(const seed of [0,.351,19.764,15,1.855]){
       a.identify(seed);a.pose(0);rig(a);
       const remembered=morph.slice();
       a.identify(10.9381);a.identify(seed);a.pose(0);rig(a);assert.deepEqual(remembered,morph)
    }
 }
 result.actorTypes++
}
for(let n=0;n<21;n++){
 const type=n%3?'blue':'red';
 Citizen.profile.appearance={model:type,top:'resort',hat:'bare',hair:n%2?'wind':'ribbon'};
 state.peer={appearance:{model:type,top:'tee',hat:'cap',hair:'crop'},outfit:3};
 Outfit9.update();
 for(let i=0;i<2;i++){
   const a=players[i];
   assert.equal(root[i],a.root);assert.equal(a.root.children.length,1);
   assert.equal(a.type,type);rig(a);assert.equal(a.root.scale.x,a.scale)
 }
 const [p,q]=players;
 assert.notEqual(p.bones[3],q.bones[3]);
 const c1=skinned(p,'uniform'),c2=skinned(q,'uniform');
 assert.notEqual(c1.geometry.index,c2.geometry.index);
 assert.notEqual(c1.geometry.attributes.position,c2.geometry.attributes.position);
 assert.notEqual(c1.geometry.attributes.color,c2.geometry.attributes.color);
 assert.equal(p.root.userData.islandShirt9.value,0);assert.equal(q.root.userData.islandShirt9.value,3);
 result.swaps++
}
for(const model of ['red','blue']){
 const a=players[0];a.select(model);
 const figures=civicSpec.appearance;
 const {cloth,face}=rig(a);
 const step=new T.Vector3(),floor=[];
 const attrs=cloth.geometry.attributes;
 for(let i=0;i<attrs.position.count;i++){
   if(attrs.position.getY(i)<.011&&[9,15].includes(attrs.skinIndex.getX(i)))floor.push(i)
 }
 assert(floor.length>=16);
 for(const [slot,entries] of Object.entries(figures)){
   if(slot==='model')continue;
   for(const k in entries){
     const look=Outfit9.resolve({model,[slot]:k},0);
     a.appearance(look);a.pose(2.3);rig(a);
     assert(cloth.geometry.drawRange.count>12000);
     assert(cloth.geometry.drawRange.count<=cloth.geometry.index.count);
     assert(cloth.geometry.index.array.subarray(0,cloth.geometry.drawRange.count).every(j=>j<attrs.position.count));
     assert(attrs.position.array.every(Number.isFinite)&&attrs.color.array.every(Number.isFinite));
     result.fits++
   }
 }
 for(const body of Object.keys(figures.body)){
    const look=Outfit9.resolve({model,body,bottom:'skirt'},0);
    a.appearance(look);a.pedestrian10=null;
    let t=0,z=0,old=0;
    for(const speed of [0,.57,1.22,2.1,7.35,13.8,0]){
       let min=Infinity,max=-Infinity;
       for(let i=0;i<80;i++){
          z+=speed/60;t+=1/60;a.root.position.set(0,0,z);
          const m=walk.walk(a,t,0,0,z,0,speed,false);rig(a);
          let y=Infinity;
          for(let j=0;j<floor.length;j+=4){
             cloth.getVertexPosition(floor[j],step);y=Math.min(y,step.applyMatrix4(cloth.matrixWorld).y)
          }
          if(i>9){
            min=Math.min(min,y);max=Math.max(max,y);
            result.maxBob=Math.max(result.maxBob,Math.abs(m.hip-old));
            check(y>-.044&&y<(speed<=2.1?.079:.347),'sole',model,body,speed,i,y)
          }
          old=m.hip;result.poses++
       }
       if(speed===0)result.rests.push([model,body,+min.toFixed(4),+max.toFixed(4)]);
       result.maxSole=Math.max(max,result.maxSole);result.minSole=Math.min(min,result.minSole)
    }
    for(const mode of ['休息','合影','飞行翼','电动冲浪板','电动滑板车','滑车','游泳','划艇','跳跃']){
       a.pose(t+=.171,1.37,false,mode);rig(a);
       assert.equal(face.morphTargetInfluences[4],+(mode==='飞行翼'));result.cycles++
    }
    // Check a reachable grip after scaling the chest and rotating the
    // player. Both palm centres must land on the actual paddle shaft.
    const target=new T.Group();
    for(let j=0;j<30;j++){
       a.pose(j*.1,2,false,'划艇');
       a.root.position.set(1.2,1.1,3.8);a.root.rotation.y=j*.1;
       target.position.copy(a.bones[1].localToWorld(new T.Vector3(.03*Math.sin(j),.061,.263)));
       target.rotation.y=j*.1+.187;a.rowWith(target,.226);
       for(const s of [-1,1]){
          const wrist=a.bones[s>0?6:12];
          const hand=wrist.parent.localToWorld(wrist.position.clone().add(new T.Vector3(0,-.067,0)));
          const grip=target.localToWorld(new T.Vector3(.226*s,0,0));
          const error=grip.distanceTo(hand);
          result.grips++;result.gripError=Math.max(error,result.gripError);
          check(error<.0001,'grip',model,body,j,s,error)
       }
    }
    a.root.position.set(0,0,0);a.root.rotation.set(0,0,0)
 }
}
console.log(JSON.stringify(result));
assert.deepEqual(result.errors,[]);
