'use strict';
// Use the shipped skeleton and the exact moving fabric panels. Scene-wide
// checks in checkCounterRoles103.js also query the live counters for collisions.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(src,n+'.js'),'utf8');
const T=require(path.join(src,'three.min.js'));
const crowd=read('crowd10');
const fragment=(s,from,to)=>{
    const i=s.indexOf(from),j=s.indexOf(to,i);
    assert(i>=0&&j>i,'Missing code: '+from);return s.slice(i,j)
};
const P={x:.58,y:0,z:1.41};
const code=[
 read('scene').split('const canv=')[0],read('models').split('function modelMap')[0],
 read('people').split('const makeup=')[0],
 'const makeup=new Proxy({},{get(){return null}}),islandTextures={},lut=null,supportAt=(x,z,y,r)=>y;',
 'const shortAngle=t=>Math.atan2(sin(t),cos(t));',
 read('style103'),read('portrait103'),read('人物素材/islanders103'),read('faceArt103'),read('atelier103'),read('actors'),read('wardrobe'),read('pedestrian10'),
 fragment(crowd,' function dutyPose103(',' function drawOne('),
 fragment(crowd,' const outfits=[',' const standby='),
 'return {V,garmentPatterns10,makeActor,Pedestrian10,CounterWear103,dutyPose103,outfits}'
].join('\n;\n');
const {V,garmentPatterns10,makeActor,Pedestrian10:B,CounterWear103:W,dutyPose103:pose,outfits}=
 new Function('THREE','P',code)(T,P);
const helpers=fs.readFileSync(path.join(__dirname,'garmentPose10.cjs'),'utf8');
const {geometry,overlaps}=new Function('V',fragment(helpers,'function geometry(','function inFront(')+
 '\nreturn {geometry,overlaps}')(V);
const R={roles:W.all.length-1,types:0,cycles:0,poses:0,ordinary:0,shapes:0,panels:0,
    hands:0,sleeves:0,legs:0,aprons:0,grill:0,tipHeight:[9,-9],tipDepth:[9,-9],
    guestTriangles:0,maxServiceTriangles:0,failures:[]};
function check(pass,...args){if(!pass&&R.failures.length<24)R.failures.push(args)}
function extent(pair,n){pair[0]=Math.min(pair[0],n);pair[1]=Math.max(pair[1],n)}
const types=['guide','ranger','host','coach'],count=+process.env.SAMPLES103||24;
for(let i=0;i<4;i++){
   const type=types[i],a=makeActor(type,outfits[i],'counterPool');
   const skin=a.root.children.find(m=>m.name.includes('skin'));
   const uniform=a.root.children.find(m=>m.name.includes('uniform'));
   const pat=[...garmentPatterns10.values()].find(p=>p.source.attributes.uv===uniform.geometry.attributes.uv);
   const u=uniform.geometry,p=u.attributes,b=skin.geometry.attributes,g=a.root.userData;
   const spare=a.root.children.length,ordinary=u.index;
   const guest=makeActor(type,outfits[i],'visitor').root.children.find(m=>m.name.includes('uniform')).geometry;
   assert(pat.crew);R.types++;
   R.guestTriangles+=ordinary.count/3;
   const exact=()=>{
      // An unstaffed visitor must still submit precisely the old triangles
      // and colours after repeatedly using the same slot at a desk.
      assert.equal(u.index,ordinary);
      assert.equal(a.root.children.length,spare);
      assert.deepEqual(ordinary.array,guest.index.array);
      assert.deepEqual(p.color.array.subarray(0,guest.attributes.color.array.length),guest.attributes.color.array);
      R.ordinary++
   };
   const id=joint=>Array.from({length:b.position.count},(_,j)=>j).filter(j=>joint.includes(b.skinIndex.getX(j)));
   const hands=geometry(skin,id([6,12])),left=geometry(skin,id([6])),right=geometry(skin,id([12]));
   const leg=geometry(skin,id([7,8,13,14]));
   const fore=geometry(skin,id([5,11]).filter(j=>b.position.getY(j)<1.056));
   exact();
   for(const kit of W.all.slice(1)){
      if(kit.task==='grill'&&i!==1)continue;
      const n=kit.id;
      g.serviceSet103(kit);
      const selected=u.index;
      check(ordinary!==selected&&selected.count>6000&&a.root.children.length===spare,'pool slot',type,n);
      check(p.color.array.every(Number.isFinite),'palette',type,n);
      const show=new Uint8Array(p.position.count);
      for(const k of selected.array)show[k]=1;
      for(const r of pat.crew.ranges){
         const used=show.subarray(r.a,r.b).some(Boolean);
         if(r.count)check(used===kit.pieces.has(r.cut),'visible range',type,kit.name,r.cut,used);
         R.panels++
      }
      const part=fn=>geometry(uniform,pat.crew.ranges.flatMap(r=>kit.pieces.has(r.cut)?
         Array.from({length:r.b-r.a},(_,j)=>r.a+j).filter(j=>fn(r.cut,r.tone,p.position.getY(j))):[]));
      const torso=part((c,k,y)=>y>.4&&y<1.48&&(c==='all'&&['pants','body'].includes(k)||c!=='all'&&c!=='grill'));
      const pants=part((c,k,y)=>k==='pants'&&y<.92);
      const apron=part((c,k,y)=>c==='wrap'&&y<.942);
      const tongs=part(c=>c==='grill');
      R.maxServiceTriangles=Math.max(R.maxServiceTriangles,selected.count/3);
      R.cycles++;
      const s={l:{wear103:kit,phase:.17,lookType:i},d:0,yaw:0,x:0,y:0,z:0};
      for(let z=0;z<count;z++){
         const t=14*z/count,seed=(.071*z)%1,scale=outfits[i][3]*(.926+.113*seed);
         const yaw=Math.sin(t*.836)*2.9;
         s.room103=(z%8===0?.9:.287+((z*31)%39)*.012);
         s.l.phase=seed;s.l.wait=z%5===2?t+1:0;
         s.d=.85+(z%7)*.719;s.yaw=yaw;
         const r=B.pose(s,s.l,t,0,0,0,yaw,scale,i,seed,0);
         B.sync(a,r);a.pose(t,0,false,'',0,s.l.wait>t);B.finish(a,r,false,false);
         pose(s,t,r,a);
         a.root.updateMatrixWorld(true);skin.skeleton.update();R.poses++;
         const same=(key,x,y)=>{
            const hits=overlaps(x,y);check(!hits,key,type,n,z,hits)
         };
         same('hands',left,right);same('hand on uniform',hands,torso);R.hands++;
         const reach=hands.corner.reduce((far,v)=>Math.max(far,v.z*scale),0);
         if(kit.task!=='grill')check(reach<s.room103,'desk',type,n,z,+s.room103.toFixed(3),+reach.toFixed(3));
         same('low forearm',fore,torso);R.sleeves++;
         same('lower garment',pants,leg);R.legs++;
         if(apron.triangles.length){same('apron over garment',apron,pants);R.aprons++}
         if(tongs.triangles.length){
            tongs.move();
            for(const v of tongs.corner)if(v.z*scale>.651)check(v.y*scale>1.115,'grill slab',z,v.y*scale);
            const target=new V(.036,-.371,.315).applyMatrix4(a.bones[12].matrixWorld).applyAxisAngle(new V(0,1,0),-yaw);
            extent(R.tipHeight,target.y);extent(R.tipDepth,target.z);
            check(target.y>1.118&&target.y<1.293&&target.z>.848&&target.z<1.135&&Math.abs(target.x)<.162,
                  'chef reaches grill rack',z,target.toArray());
            R.grill++
         }
      }
      g.serviceSet103(null);a.pose(.12,0,false,'',0,false);
      check(!skin.morphTargetInfluences[4],'residual grip',type,n);exact();
      g.serviceSet103(kit);assert.equal(u.index,selected);g.serviceSet103(null)
   }
   R.shapes+=pat.crew.options.size
}
for(const [kind,to,id] of [['礼宾','L',1],['明档主厨','P',15],['面包师','bayClub',4],['护士站值班','hospital',7],
  ['茶师','bayView',6],['浮桥教练','reef',8],['制皂师','nightCraft',9],['药房理货','pharmacy',7]]){
   check(W.select({kind,to,post:{}}).id===id,'station',kind)
}
for(const q of ['步行','看橱窗','顾客','观众','结伴逛街','休息'])check(!W.select({kind:q,client:{uniform:false}}),'visitor',q);
check(W.select({kind:'店员',store:7}).id===6&&W.select({kind:'店员',store:0}).id===5,'street staff');
console.log(JSON.stringify(R,null,1));
assert.deepEqual(R.failures,[]);
