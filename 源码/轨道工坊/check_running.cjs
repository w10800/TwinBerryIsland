// Local CPU geometry + kinematics test. Never starts the island or a browser.
// node check_running.cjs [new source dir] [baseline source dir]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const src=path.resolve(process.argv[2]||path.join(__dirname,'..'));
// The tagged game and source archive do not need another installed game.
// With no argument use the pre-refit commit from this repository.
const baseline=process.argv[3]?path.resolve(process.argv[3]):null;
const T=require(path.join(src,'three.min.js'));
const text=(name,dir=baseline)=>dir?fs.readFileSync(path.join(dir,name+'.js'),'utf8'):
   require('node:child_process').execFileSync('git',['-C',src,'show','a3071bf329e9202e81fa766875c691f6a67ff068:源码/'+name+'.js'],{encoding:'utf8'});
const kit=text('ridgekit');
const {abs,sin,cos,sqrt,hypot,max,min,PI}=Math;
const round=x=>Math.round(x*1e5)/1e5;
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const rawIndex=JSON.parse(fs.readFileSync(path.join(__dirname,'partIndex.json'),'utf8'));
const out={};
function make(dir){
  const geometry=[];
  const record=type=>(...args)=>geometry.push([type,...args]);
  const noop=()=>{},V=T.Vector3;
  const env={T,V,PI,rad:PI/180,cos,sin,abs,sqrt,hypot,min,max,clamp:(a,b,c)=>min(c,max(a,b)),Y:new V(0,1,0),boxG:new T.BoxGeometry(),
     scene:new T.Scene(),frame:new T.Matrix4(),setFrame:noop,partial9:{},nightMix:{value:0},detailCallbacks:[],
     bodyAt:record('bodyAt'),railBody:record('railBody'),block:record('block'),groundY:()=>1.704,recordSlope:record('slope'),canopyAt:record('canopy'),
     Trips:{point:record('point'),handlers:[],receivers:{},shortcuts:{},peer:noop,begin:s=>s},P:{},state:{seat:0},
     JadeWest10:{incline:{top:{x:5384.82,y:90.6314,z:-3221.414},bottom:{x:5393.57,y:25.18,z:-3375.089355386},upper:{x:5384.39,y:90.6314,z:-3213.914},lower:{x:5394,y:25.18,z:-3383}}},
     game:{surface:noop,tick:noop,subsea:()=>false},Skyline9:{lamp:noop},Skins10:{create:()=>noop}};
  const code=kit.slice(kit.indexOf(' const root='),kit.indexOf(' // Continuous triplanar'))+
     kit.slice(kit.indexOf(' function jointMesh'),kit.indexOf(' function canvasTexture'))+
     'return {group,model,lerp,smooth,phong,brushed,luminous,softGlass,plain};';
  const R8=env.R8=new Function(...Object.keys(env),code)(...Object.values(env));
  Object.assign(R8,{visibility:g=>g,plaque:noop,action:noop,floor:record('floor')});
  for(const name of ['oak','wool','ipe','travertine'])R8[name]=R8.phong(name);
  const codeJS=text('express10',dir)+'\n'+text('incline10',dir)+';return [Express10,Incline10]';
  const [e,i]=new Function(...Object.keys(env),codeJS)(...Object.values(env));
  const n=g=>{let tris=0,calls=0;g.traverseVisible(o=>{if(o.isMesh){tris+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1);calls++}});return {tris,calls}};
  const metrics=()=>({allExpress:n(e.root),nearCar:n(e.cars[0].g),incline:n(i.cars[0].g)});
  return {e,i,env,metrics,placements:geometry.length,sha:sha(geometry)}
}
const before=make(baseline);
const {e,i,env,metrics,placements,sha:mark}=make(src);
assert.equal(mark,before.sha,'station or physics chord changed');
assert.equal(e.run,before.e.run);assert.equal(e.total,before.e.total);
out.layout={placements,sha:mark,sameAsBaseline:true,total:e.total,length:e.length};
out.cost={before:before.metrics(),after:metrics()};
env.detailCallbacks[0]({position:new T.Vector3(1290,20,-357)});
env.detailCallbacks[1]({position:new T.Vector3(5610,73,-3293)});
out.cost.far=metrics();
for(const d of [0,e.length])for(const c of e.cars)for(let j=0;j<11;j++){
  const o=before.e.cars[c.i];o.set(d,j/10);c.set(d,j/10);
  assert.ok(c.g.position.equals(o.g.position));
  assert.deepEqual(c.doors.map(d=>d.leaf.position.toArray()),o.doors.map(d=>d.leaf.position.toArray()));
}
const mm=x=>Math.round(x*1e6)/1000;
function points(geometry,begin=0,end=geometry.index.count/3){
 const ps=geometry.attributes.position,seen=new Set(),out=[];
 for(let k=begin*3;k<end*3;k++){
    const id=geometry.index.getX(k);if(seen.has(id))continue;
    seen.add(id);out.push(new T.Vector3().fromBufferAttribute(ps,id))
 }
 return out
}
function component(geometry,key,re){
 return rawIndex[key].filter(([name])=>re.test(name)).flatMap(([,a,b])=>points(geometry,a,b))
}
const range=(pts,f)=>{assert(pts.length>0);const vals=pts.map(f);return [min(...vals),max(...vals)]};
const bogie=e.cars[0].bogies[0],grip=i.cars[0].close.geometry,tire=bogie.wheel.geometry,truck=bogie.frame.geometry;
const kitmesh=[tire,truck,grip];
for(const g of kitmesh){
 assert.ok(g.index.count>0);assert.equal(g.attributes.normal.count,g.attributes.position.count);
 const ps=g.attributes.position;
 for(let j=0;j<ps.count;j++)assert.ok(abs(new T.Vector3().fromBufferAttribute(g.attributes.normal,j).length()-1)<.013);
}
const allParts=points(grip),bar=component(grip,'grip',/一体双回弯|握位|缎面护套/);
const base=component(grip,'grip',/窗裙 · 垫片/),top=component(grip,'grip',/顶梁 · 灯槽压座/);
const inclineChecks=out.incline={
    seats:i.cars.length*2,sharedGrip:i.cars[1].close.geometry===grip,
    glassGap:mm(1.017-range(bar,p=>p.x)[1]),belowGrip:mm(range(bar,p=>p.y)[0]-.988742),
    barEnd:mm(range(bar,p=>p.z)[1]),
    postClampOverlap:mm(range(bar,p=>p.z)[1]-(.519-.037)),
    apronOverlap:mm(range(base,p=>p.x)[1]-1.013),
    roofOverlap:mm(range(top,p=>p.y)[1]-2.6265),
    doorClearance:mm(1.846-.024-range(allParts,p=>abs(p.z))[1]),
    aisleFromCentre:mm(range(allParts,p=>abs(p.x))[0]),
    gripToSeatRoot:mm(range(bar.filter(p=>abs(p.z)<.39),p=>p.x)[0]-.707)
};
assert(inclineChecks.glassGap>=41&&inclineChecks.postClampOverlap>=6&&inclineChecks.roofOverlap>=1&&inclineChecks.apronOverlap>=.9);
assert(inclineChecks.doorClearance>=100&&inclineChecks.gripToSeatRoot>=215);
const near=points(tire),frame=points(truck);
const rim=component(truck,'truck',/轮缘/);
const flat=range(rim.filter(p=>abs(hypot(p.x,p.y)-.218)<.000055),p=>p.z);
const flangeOuter=max(...rim.filter(p=>hypot(p.x,p.y)>.219).map(p=>p.z));
out.assembly={wheelRadius:mm(.218),tread:flat.map(mm),flangeOuter:mm(flangeOuter),deckClear:mm(.118+.144-max(...near.concat(rim).map(p=>hypot(p.x,p.y)))),
   truckDeckGap:mm(.118+.144-max(...frame.map(p=>p.y))),flangeTieGap:mm(.499-.144-max(...near.concat(rim).map(p=>hypot(p.x,p.y))))};
assert(out.assembly.deckClear>22&&abs(out.assembly.truckDeckGap)<.001&&out.assembly.flangeTieGap>115);
const paths=[0,e.length,1750-1274.4,1750-1274.4+117*PI*.5,1750-1274.4+117*PI*.5+65,1750-1274.4+117*PI+65];
for(let d=0;d<e.length;d+=.167)paths.push(d);
let maxAxleError=0,maxYaw=0,maxSide=0,samples=0,topRail=0,tieBase=0,deck=0;
const H=9.704;
const crowns=[];
let proofRise=[];
e.root.traverse(o=>{
 if(!o.geometry||!o.name.startsWith('机场快线 · 铁道与扶手'))return;
 const g=o.geometry,a=g.attributes.position;
 const xyz=k=>new T.Vector3().fromBufferAttribute(a,k);
 for(let j=0;j<a.count;j++){
    const y=a.getY(j)-H;
    if(abs(y+.594)<1e-5)tieBase++;
    if(abs(y+.362)<1e-5&&abs(a.getY(j+1)-a.getY(j))<1e-7&&abs(a.getY(j+2)-a.getY(j))<1e-7&&abs(a.getY(j+3)-a.getY(j))<1e-7&&
       abs(xyz(j).distanceTo(xyz(j+1))-.062)<.00035){
       const left=xyz(j).lerp(xyz(j+1),.5),right=xyz(j+2).lerp(xyz(j+3),.5);crowns.push([left,right]);
       topRail++;proofRise.push(y)
    }
 }
});
assert(topRail>750&&tieBase>2500);
const sGrid=new Map(),key=(x,z)=>Math.floor(x/5)*1e4+Math.floor(z/5);
for(let [a,b] of crowns){
 const u=b.x-a.x,v=b.z-a.z,L=u*u+v*v;
 for(let x=min(a.x,b.x)-1;x<max(a.x,b.x)+5;x+=5)for(let z=min(a.z,b.z)-1;z<max(a.z,b.z)+5;z+=5){
    const id=key(x,z);if(!sGrid.has(id))sGrid.set(id,[]);
    sGrid.get(id).push({a,u,v,L})
 }
}
const railGap=(x,z)=>{
 let best=100;
 for(const {a,u,v,L} of sGrid.get(key(x,z))||[]){
   const t=max(0,min(1,((x-a.x)*u+(z-a.z)*v)/L));
   best=min(best,hypot(x-a.x-t*u,z-a.z-t*v))
 }
 return best
};
let maxHeightError=0,maxLift=0,maxCut=0;
const lowest=range(rim.filter(p=>abs(p.z)>=.684-.00001&&abs(p.z)<=.813+.00001),p=>p.y)[0];
for(let c of e.cars)for(const d of paths){
 const old=before.e.cars[c.i];old.set(d);c.set(d);
 assert(c.g.position.equals(old.g.position));assert.equal(c.a,old.a);
 for(const truck of c.bogies){
    const base=truck.base,px=base.position.x,pz=base.position.z;
    maxSide=max(maxSide,abs(pz));maxYaw=max(maxYaw,abs(base.rotation.y));
    maxHeightError=max(maxHeightError,abs(base.position.y-.218+.362));
    const spin=truck.wheel.rotation.z;
    assert(abs(spin+(d-c.side*4.49*c.a)/.218)<1e-7);
    maxLift=max(maxLift,lowest+.218);maxCut=max(maxCut,-lowest-.218);
    for(const side of [-1,1]){
       const cx=c.g.position.x+cos(c.a)*px-sin(c.a)*pz-.745*side*sin(c.a-base.rotation.y);
       const cz=c.g.position.z+sin(c.a)*px+cos(c.a)*pz+.745*side*cos(c.a-base.rotation.y);
       const gap=railGap(cx,cz);maxAxleError=max(maxAxleError,gap);
       samples++
    }
 }
}
out.track={crownQuads:topRail,topY:range(proofRise,x=>x).map(mm),samples,maxLateral:mm(maxAxleError),maxAxleSlide:mm(maxSide),maxYawDegrees:round(maxYaw/PI*180),
   maxTreadDatumError:mm(maxHeightError),maxMeshLift:mm(maxLift),maxMeshInset:mm(maxCut),
   minFlangeGap:mm(.745-.036-maxAxleError-flangeOuter),minFlatMargin:mm(min(.745-flat[0],flat[1]-.745)-.036-maxAxleError)};
assert(maxAxleError<.00475&&out.track.minFlangeGap>20&&out.track.minFlatMargin>16);
const cg=e.cars[0].g;
const shell=cg.children.find(p=>p.isMesh&&p.material.name==='机场线 · 拉丝钢').geometry;
const floor=cg.children.find(p=>p.isMesh&&p.material.name==='oak').geometry;
const interior=e.cars[0].detail.children.find(p=>p.isMesh&&p.material.name==='机场线 · 拉丝钢').geometry;
const deckTop=range(points(floor),p=>p.y)[1];
const inside=points(interior),feet=inside.filter(p=>abs(p.y-.2365)<.00001);
const plinths=new Set(feet.map(p=>[Math.sign(p.x),Math.round(abs(p.x)/2),Math.sign(p.z)].join('/')));
let minCycle=1e3,minUpper=1e3;
const ps=shell.attributes.position,ix=shell.index;
const offset=p=>hypot(p.x,117+4.49+abs(p.z))-117-4.49;
for(let j=0;j<ix.count;j+=3){
 const vv=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(ps,ix.getX(j+k)));
 for(let k=0;k<3;k++){
   const a=vv[k],b=vv[(k+1)%3];
   if(a.y<=0)minCycle=min(minCycle,5.969-4.49-offset(a));
   if(a.y<=0&&b.y>0||a.y>0&&b.y<=0)minCycle=min(minCycle,5.969-4.49-offset(a.clone().lerp(b,-a.y/(b.y-a.y))));
   if(a.y<1.18)minUpper=min(minUpper,6.159-.067/2-4.49-offset(a))
 }
}
const basePlate=points(shell).filter(a=>abs(abs(a.x)-4.113)<1e-5&&abs(abs(a.z)-1.4815)<1e-5);
const bottom=range(basePlate,a=>a.y)[0],bolster=range(frame,a=>a.y)[1]-.144;
out.geometry={
  soleTraces:feet.length,seatBoxes:plinths.size,maxFloorGap:mm(max(...feet.map(p=>abs(p.y-deckTop)))),
  deckToBolster:mm(bottom-bolster),beamCrownGap:mm(.362+range(points(shell),a=>a.y)[0]),
  cycleEdgeGap:mm(minCycle),greenwayRailGap:mm(minUpper),
};
assert(near.length>0&&out.geometry.maxFloorGap===0&&plinths.size===8&&minCycle>0&&minUpper>0&&abs(bottom-bolster)<1e-6);

console.log(JSON.stringify(out,null,2))
