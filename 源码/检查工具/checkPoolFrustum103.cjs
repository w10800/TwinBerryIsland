'use strict';
/* Read only. Rebuild the 13 records and the actual Float32 instance transforms.
 * No island boot, DOM, renderer, network or third-party packages. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
// Run: node --single-threaded 源码/检查工具/checkPoolFrustum103.cjs [源码目录] [--details]
// --details adds per-pool bounds, explicit viewpoints and simulated pass order to stdout.
// The source directory defaults to the parent of 检查工具. No files are written.
const arg=process.argv.slice(2).find(a=>a!=='--details');
const src=path.resolve(arg||path.join(__dirname,'..'));
const details=process.argv.includes('--details');
const text=f=>fs.readFileSync(path.join(src,f),'utf8').replace(/\r\n/g,'\n');
const T=require(path.join(src,'three.min.js')),V=T.Vector3,M=T.Matrix4;
assert.equal(T.REVISION,'160');
const sites=Object.fromEntries(JSON.parse(text('site.json')).sites.map(s=>[s.id,s]));
const {PI,abs,cos,sin,hypot,min,max}=Math,rad=PI/180;
// Lock the geometry assumptions to the registered constructors. Ignore source wrapping.
const compactSource=s=>s.replace(/\s+/g,'');
function need(file,...phrases){
 const s=compactSource(text(file));
 for(const phrase of phrases)assert(s.includes(compactSource(phrase)),file+' changed. Recheck: '+phrase);
}
need('scene.js',
 'boxG=new T.BoxGeometry()',
 'const matPool=finish(new T.MeshLambertMaterial({side:T.DoubleSide})',
 "const view=k==='lagoon'?offshore:fx;",
 "poolMode?'2.174':'0.'",
 'abs(waterline-height)>.8');
need('villas.js','function local(s,u,v){let t=s.rotation*rad;return[s.x+u*cos(t)+v*sin(t),s.z-u*sin(t)+v*cos(t)]}');
need('water10.js',
 "const pw=spa?8:id==='E3'?10.94:10,pd=spa?4.82:4.22,pz=12.65;",
 'if(!tea)pool(0,pz,pw,pd);',
 'water.setMatrixAt(pools10.length,new T.Matrix4().compose(new V(wx,2.154,wz),new T.Quaternion().setFromAxisAngle(Y,angle),new V(w,.04,d)))',
 'pools10.push([wx,wz,w,d,s.rotation]);',
 'recorded.pools.push(pools10.at(-1))');
need('villas10.js',
 'pool10(-7,17,32,6);pool10(16,16.5,10,5);',
 'pool10(0,14,D?16:12,5);',
 'recorded.pools.push([u,v,w,d,site.rotation]);',
 'water.push(new T.Matrix4().makeRotationY(a).scale(new V(w,.04,d)).setPosition(u,2.154,v))');
need('tide10.js',
 "setup('F');",
 'poolAt(0,2,17.5,22,12);',
 'poolAt(-1.36,roof,-.2,13.16,5.46,true);',
 'if(!high){\n     recorded.pools.push([u,v,w,d,s.rotation]);',
 'frame.clone().multiply(new T.Matrix4().makeTranslation(x,y+.154,z)).multiply(new T.Matrix4().makeScale(w,.04,d))',
 'reflectionAt(wPos,eyeRay,wn,skyHue,wPos.y)');
need('retreat10.js',
 'const X=-59,Z=122.2,F=8,H=4.48',
 'const basin={cx:16.565,cz:2.295,w:2.314,len:7.95,top:2.235};',
 'const cx=3.81,cz=20.56,w=16.839,depth=6.651,bed=.827,top=2.235;',
 'makeScale(w,.04,depth).setPosition(X+cx,2.154,Z+cz)',
 'makeRotationY(PI*.5).scale(new V(basin.len,.04,basin.w)).setPosition(X+basin.cx,2.154,Z+basin.cz)',
 'water.position.set(-X,0,-Z);body.add(water);',
 'recorded.pools.push([x+X,z+Z,w,len,0])',
 'recorded.pools.push([X+cx,Z+cz,w,depth,0])');
need('quarters9.js','makeScale(39,.043,15).setPosition(722,2.1525,-451)','recorded.pools.push([722,-451,39,15,0]);');
need('检查工具/frameSample10.js',"'laguna45':[-54.905,127.157,.6975,-.0808,21.44]",'P.yaw=a.yaw+.379*Math.sin(elapsed*.716)');
need('travel.js','let eye=viewY+1.63+eyeAdd+bob-landingDip');
need('journey.js',"cam.rotation.set(clamp(pitch,-1.49,1.49),-yaw,bank,'YXZ');",'cam.fov=innerWidth<innerHeight?min(89,fov+11):fov;');
need('camera.js','return innerWidth<innerHeight?74:innerWidth/innerHeight>2?55:59','optics.frame(true)');
need('检查工具/framePacing10.cjs','process.env.W||1440','process.env.H||850','process.env.SECONDS10||12');
need('retreat10.js',
 "sit('月澜 · 水院',x,2.63,z,PI-.859,-.052,71)",
 "sit('月澜湾 · 花园泳池',cx,top+.942,16.97,PI,-.187)",
 "sit('水镜池畔',u,top+1.067,cz-.609,PI+k*.226,-.136)");
need('检查工具/laguna10.js','[-4.84,18.394,2.235],[-5.63,20.56,2.235]');
need('water10.js','[x,2.614,z-.813],[x,2.216,z+3.511]');
need('villas10.js',"build('A',","build('D',","build('C1',","build('C2',");
need('tide10.js','roof=12.38','P.yaw=-PI/2-PI*(turnBlend*turnBlend*(3-2*turnBlend))');
const pools=[],Y=new V(0,1,0);
function world(id,u,v){
 const q=sites[id],t=q.rotation*rad;
 return [q.x+u*cos(t)+v*sin(t),q.z-u*sin(t)+v*cos(t)];
}
function register(id,source,record,worldMatrix){
 const [x,z,w,d,r]=record,c=cos(r*rad),s=sin(r*rad);
 // Quantize the same matrix members as Three.InstancedBufferAttribute.
 const m=new M().fromArray(new Float32Array(worldMatrix.elements));
 const pts=[];
 for(const j of [-.5,.5])for(const [i,k]of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
  const pt=new V(i,j,k).applyMatrix4(m);pts.push(pt);
  // The east pool's instance swaps length and width, and rotates through +90°.
  const [u,v]=id==='eastCourt'?[k,-i]:[i,k];
  assert(abs((pt.x-x)*c-(pt.z-z)*s-u*w)<.0001&&abs((pt.x-x)*s+(pt.z-z)*c-v*d)<.0001);
 }
 const errors=pts.map(p=>max(abs(abs((p.x-x)*c-(p.z-z)*s)-w/2),abs(abs((p.x-x)*s+(p.z-z)*c)-d/2)));
 const yMin=min(...pts.map(p=>p.y)),yMax=max(...pts.map(p=>p.y));
 assert(abs(yMax-2.174)<1e-6 && abs(yMin-(id==='banyan'?2.131:2.134))<1e-6);
 assert(max(...errors)<.0001);
 pools.push({id,source,record,pts,c,s,yMin,yMax,maxErrorMM:max(...errors)*1000,instanceDegrees:Math.atan2(m.elements[8],m.elements[10])/rad});
}
for(const id of ['E1','E2','E3','G']){
 const [x,z]=world(id,0,12.65),w=id==='G'?8:id==='E3'?10.94:10,d=id==='G'?4.82:4.22,r=sites[id].rotation;
 register(id,'water10.js:4290–4294',[x,z,w,d,r],new M().compose(new V(x,2.154,z),new T.Quaternion().setFromAxisAngle(Y,r*rad),new V(w,.04,d)));
}
for(const [id,site,u,v,w,d]of [['A1','A',-7,17,32,6],['A2','A',16,16.5,10,5],['D','D',0,14,16,5],['C1','C1',0,14,12,5],['C2','C2',0,14,12,5]]){
 const [x,z]=world(site,u,v),r=sites[site].rotation;
 register(id,'villas10.js:3328–3331',[x,z,w,d,r],new M().makeRotationY(r*rad).scale(new V(w,.04,d)).setPosition(x,2.154,z));
}
{
 const s=sites.F,[x,z]=world('F',0,17.5);
 register('F','tide10.js:448–464',[x,z,22,12,s.rotation],new M().makeRotationY(s.rotation*rad).setPosition(s.x,0,s.z).multiply(new M().makeTranslation(0,2.154,17.5)).multiply(new M().makeScale(22,.04,12)));
}
register('eastCourt','retreat10.js:4273,4301,4712',[-59+16.565,122.2+2.295,2.314,7.95,0],new M().makeRotationY(PI*.5).scale(new V(7.95,.04,2.314)).setPosition(-59+16.565,2.154,122.2+2.295));
register('garden','retreat10.js:4706–4716',[-59+3.81,122.2+20.56,16.839,6.651,0],new M().makeScale(16.839,.04,6.651).setPosition(-59+3.81,2.154,122.2+20.56));
register('banyan','quarters9.js:5598–5601',[722,-451,39,15,0],new M().makeScale(39,.043,15).setPosition(722,2.1525,-451));
assert.equal(pools.length,13);

const cam=new T.PerspectiveCamera(59,1440/850,.085,5000),forward=new V(),vp=new M();
const source=text('optics.js');
const recorded={pools:pools.map(p=>p.record)},partial9={};
const frameStart=source.indexOf('function frame(always='),viewUpdate=source.indexOf('cam.getWorldDirection(forward)',frameStart);
assert(frameStart>=0&&viewUpdate>frameStart&&source.indexOf('reflect(cam,planeY(cam)',frameStart)>viewUpdate,'Camera matrices must update before the pool test');
const start=source.indexOf('const poolClip=');
const end=source.indexOf('const omitted=',start);
assert(start>=0&&end>start&&end-start<5000,'Check pool helper extraction');
const prefix=source.slice(start,end);
assert(start>=0&&prefix.includes('function planeY(')&&prefix.includes('function poolInFrame('), 'Recheck candidate helper names');
// Compile only the short arithmetic helpers from the local file. Never evaluate the island app.
function extract(str,after){
 const scope={T,V,cam,recorded,partial9,forward,rad,max,min,abs,sin,cos,hypot,PI};
 return new Function(...Object.keys(scope),'"use strict";\n'+str+'\n'+after)(...Object.values(scope));
}
// Prior planeY policy is reconstructed from the nearest point on each original OBB.
function original(eye,set){
 if(partial9.pocketVale?.reflection(eye))return 1.942;
 if(hypot(eye.x-132,eye.z+41)<23)return 1.98;
 if(hypot(eye.x+145,eye.z+34.45)<24)return 1.84;
 return eye.y>2.26&&set.some(s=>s.broad)?2.174:0;
}
const candidate=extract(prefix,'return {planeY,prepare(){poolClip.setFromProjectionMatrix(poolVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))},poolInFrame};');
function aim(pose){
 const {x,y,z,yaw,pitch,bank=0,w=1440,h=850,fov=59,near=.085,far=5000}=pose;
 cam.position.set(x,y,z);cam.rotation.set(pitch,-yaw,bank,'YXZ');cam.fov=fov;cam.aspect=w/h;cam.near=near;cam.far=far;
 cam.updateProjectionMatrix();cam.getWorldDirection(forward); // matches optics.frame after near/far update
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
}
// Independent exact clipping: every actual face, all six homogeneous WebGL half-spaces.
// Dividing by w before clipping would be wrong for edge crossings behind the eye.
const faces=[[4,5,6,7],[0,1,2,3],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
const d=[p=>p.w+p.x,p=>p.w-p.x,p=>p.w+p.y,p=>p.w-p.y,p=>p.w+p.z,p=>p.w-p.z];
function clip(poly){
 for(const distance of d){
  const out=[];let a=poly.at(-1),da=distance(a);
  for(const b of poly){
   const db=distance(b);
   if((da>=0)!==(db>=0))out.push(a.clone().lerp(b,da/(da-db)));
   if(db>=0)out.push(b);a=b;da=db;
  }
  if(out.length<3)return 0;
  poly=out;
 }
 let area=0,a=poly.at(-1);
 for(const b of poly){area+=(a.x*b.y-a.y*b.x)/(a.w*b.w);a=b}
 return abs(area)/8; // NDC area fraction
}
function exact(p){
 const pts=p.pts.map(q=>new T.Vector4(q.x,q.y,q.z,1).applyMatrix4(vp));
 if(d.some(fn=>pts.every(q=>fn(q)<0)))return {visible:false,top:0,corners:0};
 const top=clip(faces[0].map(i=>pts[i])),corners=pts.slice(4).filter(q=>d.every(fn=>fn(q)>=0)).length;
 return {top,corners,visible:top>1e-13||faces.slice(1).some(f=>clip(f.map(i=>pts[i]))>1e-13)};
}
function inspect(p,full){
 const [x,z,w,h]=p.record,u=x-cam.position.x,v=z-cam.position.z;
 const dx=max(abs(u*p.c-v*p.s)-w/2,0),dz=max(abs(u*p.s+v*p.c)-h/2,0);
 const distanceSq=dx*dx+dz*dz,dot=u*forward.x+v*forward.z;
 const near=distanceSq<1420,broad=near&&dot> -2.4;
 const accepted=candidate.poolInFrame(p.record,p.c,p.s);
 const result=(full||near)?exact(p):{visible:false,top:0,corners:0};
 assert(!result.visible||accepted,'A clipped water face was rejected: '+p.id);
 return {id:p.id,near,broad,distance:Math.sqrt(distanceSq),dot,accepted,...result};
}
function evaluate(pose,full=false){
 aim(pose);
 const proposed=candidate.planeY(cam);
 candidate.prepare();
 const set=pools.map(p=>inspect(p,full)),initial=original(cam.position,set);
 // A single global reflection is consumed by every pool. Compare all three policies only
 // when the original would already choose the pool plane; preserve every special case.
 const enabled=initial===2.174;
 if(!enabled)assert.equal(proposed,initial);
 else assert.equal(proposed,set.some(s=>s.near&&s.accepted)?2.174:0,'candidate must combine the old trigger with all nearby water faces');
 if(enabled&&set.some(s=>s.near&&s.visible))assert.equal(proposed,2.174,'Lost a visible nearby mirror');
 return {initial,proposed,set,enabled,
  first:enabled&&set.some(s=>s.broad&&s.accepted),
  global:enabled&&set.some(s=>s.accepted),
  exactNear:enabled&&set.some(s=>s.near&&s.visible)};
}
function proofLaguna(){
 need('retreat10.js','m.panel(k*9.851,y+1.972,.462,.416,3.946,11.736,pearl,stone);','m.panel(k*(1.063+w/2),y+1.977,-5.5,w,3.954,.388','const w=W-1.063;','cap(m,q,y,compact?ice:0xccd2d0,compact?plain:stone);','return {width:17.487-tier*2.043-.159*u,front:14.531-1.819*tier-u*.119}');
 // Local frame, room 4. Each test uses the same wall slice for all eight box corners.
 // With a convex rectangular aperture and all targets beyond its plane this covers
 // every point on the box, without inferring occlusion from a few sample rays.
 const eye=new V(-54.905+59,1.63,127.157-122.2);
 const slabs=[
  ['east wall','x',9.851,'z',.462-11.736/2,.462+11.736/2,'y',1.972-3.946/2,1.972+3.946/2],
  ['north right','z',-5.5,'x',1.063,17.01,'y',0,3.954],
  ['north left','z',-5.5,'x',-17.01,-1.063,'y',0,3.954],
  // A subset of the solid fan floor bounded by the -12.35 rear and z=8 front.
  ['room floor','y',0,'x',-10.70,10.70,'z',-12.34,8]
 ];
 const occlusion={};
 for(const pool of pools){
  const pts=pool.pts.map(p=>new V(p.x+59,p.y-21.44,p.z-122.2));
  const blocked=[];
  for(const [name,axis,v,b,lo,hi,c,l,r] of slabs){
   const points=pts.map(p=>{let k=(v-eye[axis])/(p[axis]-eye[axis]);return k>0&&k<1?eye.clone().lerp(p,k):null});
   if(points.every(p=>p&&p[b]>lo&&p[b]<hi&&p[c]>l&&p[c]<r)){
    const minimumClearance=min(...points.map(p=>min(p[b]-lo,hi-p[b],p[c]-l,r-p[c])));
    blocked.push({name,minimumClearance});
   }
  }
  occlusion[pool.id]=blocked;
 }
 return occlusion;
}

// Cases from framePacing10.cjs, Retreat10.sit, Water10.rest, Villas10.rest,
// Tide10.swim, the F flume, Quarters9.restSpot and the original walking probes.
const stats={},views=[],bounds={},overscan={},occlusion=proofLaguna();
const check=assert.ok;
function add(sum,key,v=true){if(v)sum[key]=(sum[key]||0)+1}
function describe(pose){
 const {initial,proposed,set}=evaluate(pose,true);
 return {pose,initial,proposed,oldTriggers:set.filter(s=>s.broad).map(s=>s.id),
  nearby:set.filter(s=>s.near&&s.visible).map(s=>({id:s.id,distance:s.distance,dot:s.dot,topFraction:s.top,corners:s.corners}))};
}
function sample(label,pose,full=false){
 const r=evaluate(pose,full),s=stats[label]??={samples:0,old:0,perPool:0,global:0,candidate:0,exactVisibleNearWithTrigger:0,recovered:0,noCorner:0,lostTriggeredNearby:0};
 add(s,'samples');add(s,'old',r.enabled);add(s,'perPool',r.first);add(s,'global',r.global);
 add(s,'candidate',r.proposed===2.174);add(s,'exactVisibleNearWithTrigger',r.exactNear);
 add(s,'recovered',r.exactNear&&!r.first);
 add(s,'lostTriggeredNearby',r.exactNear&&r.proposed!==2.174);
 add(s,'noCorner',r.enabled&&r.set.some(q=>q.near&&q.top>1e-10&&!q.corners));
 return r;
}
const base={x:-54.905,y:23.07,z:127.157,yaw:.6975,pitch:-.0808,w:1440,h:850,fov:59};
for(let i=0;i<=720;i++){
 const r=sample('laguna45',{...base,yaw:base.yaw+.379*sin(.716*i/60)},true);
 check(r.initial===2.174&&r.proposed===0,'Room 4 should not request a pool mirror');
 check(!r.set.some(s=>s.near&&s.visible),'Unexpected nearby face in room 4 sweep');
 for(const q of r.set)if(q.visible){
  add(overscan,q.id);
  check(occlusion[q.id].length>0,'Distant water ray in room 4 needs review: '+q.id);
 }
}
const guestRise=2.235+1.63;
const left={x:-63.84,y:guestRise,z:140.594,yaw:-26*rad,pitch:-1.1,w:1440,h:850,fov:59};
const side={x:-64.63,y:guestRise,z:142.76,yaw:-20*rad,pitch:-.7,w:1440,h:850,fov:59};
const seatTurn={x:-55.19,y:3.177,z:139.17,yaw:-47*rad,pitch:-.187,w:1440,h:850,fov:64};
for(const p of [left,side,seatTurn]){
 const q=sample('crossPool',p);
 check(!q.first&&q.exactNear&&q.proposed===2.174,'Do not test the centre heading and visible water on the same pool');
 check(q.set.some(s=>s.id==='garden'&&s.visible&&!s.broad),'Need the garden pool at the frame edge');
 check(q.set.some(s=>s.id==='eastCourt'&&s.broad&&!s.accepted),'Need east court only as broad trigger');
 views.push(describe(p));
}
const sizes=[[1440,850],[390,844],[1024,1024],[2560,1080]];
const ordinary=(w,h)=>w<h?74:w/h>2?55:59;
const lens=(w,h,f)=>w<h?min(89,f+11):f;
const panoramic=[
 ['lagunaPool',-57.268,guestRise,137.993,PI-.196,-.214,0],
 ['waterCourt',-42.435,2.63,124.495,PI-.859,-.052,71],
 ['gardenSeat',-55.19,3.177,139.17,PI,-.187,64],
 ['westSteps',-64.63,guestRise,142.76,-.35,-.7,0],
 ['westCoping',-63.84,guestRise,140.594,-.45,-1.1,0],
 ['swim',-55.19,2.89,142.76,0,-.214,0],
 ['lagunaRoof',-59,63.39,128.129,PI-.338,-.252,0]
];
for(const k of [-1,1])for(const j of [-1,1])panoramic.push(['poolLounger',-55.19+k*11.189+j*1.029,3.302,142.151,PI+k*.226,-.136,64]);
// first/perPool requires one basin to satisfy both the old heading and frustum.
// global accepts an intersecting basin at any distance after the old trigger.
// candidate tests the union of all nearby basins after the same old trigger.
for(const [w,h]of sizes){
 for(const [tag,x,y,z,home,pitch,f] of panoramic){
  for(let i=0;i<120;i++){
   const a=i*PI/60;
   const pose={x,y:f?y+.004*sin(a*1.9):y,z,yaw:home+a,pitch,w,h,fov:f?lens(w,h,f):ordinary(w,h)};
   const r=sample('lagunaTurns',pose);
   if(!i&&['waterCourt','gardenSeat','lagunaPool'].includes(tag)){
    check(r.exactNear&&r.proposed===2.174,'Water should be visible when sitting or entering: '+tag);
    if(w===390||w===1440)views.push({tag,...describe(pose)});
   }
  }
 }
 for(const id of ['E1','E2','E3','G']){
  const [x,z]=world(id,0,12.65-.813);
  for(let i=0;i<90;i++){
   const a=i*PI/45,pose={x,y:2.614+.012*sin(a*1.38),z,yaw:PI-sites[id].rotation*rad+a,pitch:Math.atan2(-.398,4.324),w,h,fov:lens(w,h,62)};
   const r=sample('infinitySeats',pose);
   if(!i)check(r.proposed===2.174&&r.exactNear,'Water10 '+id);
  }
 }
 for(const [id,u,v]of [['A',18.436,9.576],['D',-11.528,12.499]]){
  for(const k of [-1,1]){
   const [x,z]=world(id,u+k*.528,v+.171);
   for(let i=0;i<90;i++)sample('villaSeats',{x,y:3.264,z,yaw:PI-sites[id].rotation*rad+i*PI/45,pitch:-.163,w,h,fov:lens(w,h,65)});
  }
 }
 for(const x of [707,722,737])for(const sign of [-1,1])for(const offset of [-.447,.447]){
  const yaw=sign>0?PI:0,z=sign>0?-466:-436;
  for(let k=0;k<72;k++)sample('banyanSeats',{x:x+.12+offset*cos(yaw),y:3+.006*sin(k),z:z+.13*sign,yaw:yaw+k*PI/36,pitch:-.01,w,h,fov:lens(w,h,65)});
 }
 for(let i=0;i<=100;i++){
  const d=i*.25,turn=min(1,max(0,(d-12.5+.669)/1.338)),[x,z]=world('F',-7.65+min(d,25-d),1.05+.117*sin(7*d));
  sample('cloudPoolPOV',{x,y:12.38+.483+.051*sin(5*d),z,yaw:-PI/2-PI*turn*turn*(3-2*turn)+.026*sin(d*3.5),pitch:-.13,w,h,fov:lens(w,h,68),bank:.045*sin(4.6*d)});
  sample('cloudPoolPortrait',{x:x+1.289,y:12.38+2.726,z:z-3.615,yaw:Math.atan2(-1.289,-3.615),pitch:Math.atan2(.293-2.726,hypot(1.289,3.615)),w,h,fov:lens(w,h,46)});
 }
}
need('villas.js','points[0][1]+=.089;points[0][2]+=.058;');
need('tide10.js','shifted(-4.85,0,3.26,0,flume);');
need('engine.js','new V(103,1.26,-47.9)','let k=u*u*(1.58-.58*u)');
const points=JSON.parse(text('villas.js').split('function flume(){')[1].match(/const points=(\[.*?\]);/)[1]);
const slide=+text('volumes.js').match(/,slide:([\d.]+)/)[1];
const centreLine=points.map(([u,y,v],i)=>{
 y+=(slide-6.4)*min(1,max(0,(y-2.44)/3.96));
 const [x,z]=world('F',u-4.85,v+3.26+(i?0:.058));return new V(x,y+(i?0:.089),z);
});
const cv=new T.CatmullRomCurve3([new V(107.85,slide,-38.74),...centreLine,new V(103,1.26,-47.9)]);
for(const [w,h]of sizes)for(let i=0;i<=234;i++){
 const u=i/234,k=u*u*(1.58-.58*u),p=cv.getPointAt(k),d=cv.getTangentAt(k);
 sample('flume',{x:p.x,y:p.y-.54*sin(PI*k)+1.63,z:p.z,yaw:Math.atan2(d.x,-d.z)*min(1,u*4),pitch:-.16-.39*sin(PI*k),w,h,fov:ordinary(w,h)});
}
// Every registered transform, including mirrored headings, portrait, zoom, bank and near changes.
for(const p of pools){
 const [x,z,w0,d0]=p.record;
 bounds[p.id]={record:p.record,source:p.source,instanceDegrees:p.instanceDegrees,yMin:p.yMin,yMax:p.yMax,
  topXZ:p.pts.slice(4).map(v=>[v.x,v.z]),float32ErrorMM:p.maxErrorMM,facesInFrame:0};
 for(const [w,h]of sizes)for(const zoom of [1,1.5,2.5,4])for(let i=0;i<96;i++){
  const a=i*PI/48,u=cos(a)*(w0*.5+max(.4,3*sin(a*3))),v=sin(a)*(d0*.5+max(.4,3*cos(a*5)));
  const U=u*p.c+v*p.s,W=-u*p.s+v*p.c;
  const yaw=Math.atan2(-U,W)+.9*sin(a*4),pitch=-.49-.886*cos(a*3);
  const pose={x:x+U,y:3.8+.74*sin(a*3),z:z+W,yaw,pitch,w,h,bank:.124*sin(a*2),
   fov:2*Math.atan(Math.tan(ordinary(w,h)*rad*.5)/zoom)/rad,near:[.085,.38,1.058,2.481][i%4]};
  const q=sample('perPoolSweep',pose);
  add(bounds[p.id],'facesInFrame',q.set.find(s=>s.id===p.id).visible);
 }
 check(bounds[p.id].facesInFrame>100,p.id+' test did not see enough faces');
}
// Special priorities and exact inequalities. Stub only PocketVale's independent creek query.
for(const [x,z,expected]of [[132,-41,1.98],[109.000001,-41,1.98],[109,-41,2.174],[-145,-34.45,1.84],[-121.000001,-34.45,1.84],[-121,-34.45,0]]){
 const r=sample('specialZones',{x,y:3.5,z,yaw:-1.1,pitch:-.5});
 check(r.proposed===expected,'Special priority '+x+' returned '+r.proposed);
}
partial9.pocketVale={reflection:()=>true};
check(sample('specialZones',{...base,x:-3677.4,y:3.2,z:-60}).proposed===1.942,'Creek override');
delete partial9.pocketVale;
for(const y of [2.259999,2.26,2.260001]){
 const r=sample('specialZones',{...left,x:-55.19,y,z:142.76,pitch:-.45});
 check(r.proposed===(y>2.26?2.174:0),'Eye height threshold');
}

// Exercise the actual scheduling function with a counting mirrorAt. These are CPU
// selection decisions, never a performance measurement or a substitute for rendering.
const cadence=[];
function schedule(){
 const a=source.indexOf('function reflect(camera,'),b=source.indexOf('function quality()',a);
 assert(a>0&&b>a&&b-a<7500,'Check reflect helper extraction');
 const state={speed:0,travel:''},nightMix={value:0},canv={width:1440},ren={shadowMap:{needsUpdate:false}};
 const game={subsea:()=>false},R8={smooth(a,b,x){let t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}};
 const fx={bounce:{value:0}},offshore={bounce:{value:0}},mirror={},lagoonMirror={},prevCam=new V(9999,9999,9999),prevForward=new V();
 const control={coast:1,reuse:false},waterSeen={before:()=>control.reuse};
 const requests=[];
 function mirrorAt(c,y,target,view,w){
  assert.equal(c,cam);assert.equal(target,y?mirror:lagoonMirror);assert.equal(view,y?fx:offshore);
  requests.push([y,w]);view.bounce.value=1;
 }
 const scope={state,nightMix,canv,ren,game,R8,fx,offshore,mirror,lagoonMirror,prevCam,prevForward,forward,waterSeen,mirrorAt,
  coast:()=>control.coast,min,max,abs,cam};
 const loop=new Function(...Object.keys(scope),'"use strict";let prevTime=-30,prevNight=2,prevHeight=1e4,lastLevel=-1000,seaTime=-1e4,force=false,fxPreference,localRoom;\n'+
  source.slice(a,b)+'\nreturn (level,t,q,o)=>{fxPreference=o.preference;localRoom=o.room;force=!!o.reset;reflect(cam,level,t,q,!!o.photo);force=false}')(...Object.values(scope));
 const basin={x:-42.435,y:2.63,z:124.495,yaw:PI-.859,pitch:-.052,fov:71,w:1440,h:850};
 const byWater={x:-55.19,y:3.177,z:139.17,yaw:PI,pitch:-.187,fov:64,w:1440,h:850};
 function frame(label,t,pose,expected,options={}){
  const o={preference:'high',q:2,...options};
  aim(pose);
  const level=candidate.planeY(cam);
  requests.length=0;
  canv.width=o.photo?3200:pose.w||1440;nightMix.value=o.night||0;ren.shadowMap.needsUpdate=!!o.shadow;
  game.subsea=()=>!!o.subsea;control.coast=o.coast??1;control.reuse=!!o.reuse;
  loop(level,t,o.q,o);
  const calls=requests.map(a=>a[0]);
  assert.deepEqual(calls,expected,label+' mirror requests');
  if(level===0||o.q===0||o.subsea)assert.equal(fx.bounce.value,0,label+' stale pool reflection');
  if(o.photo)assert(requests.every(p=>p[1]===2304));
  cadence.push({label,t,level,requests:requests.slice(),poolWeight:fx.bounce.value,seaWeight:offshore.bounce.value});
 }
 const both=[2.174,0],sea=[0],pool=[2.174];
 frame('pool',0,basin,both);
 frame('stationary budget',.02,basin,[]);
 frame('cut to room',.023,base,sea);
 frame('turn back to a different pool',.026,byWater,both);
 frame('cross-pool west step',.032,left,both,{reset:true});
 frame('portrait cut',.036,{...basin,w:390,h:844,fov:82},both,{reset:true});
 frame('4x lens',.041,{...byWater,fov:2*Math.atan(Math.tan(59*rad*.5)/4)/rad},both,{reset:true});
 frame('photo without waiting',.043,basin,both,{photo:true});
 frame('room photo',.044,base,sea,{photo:true});
 frame('pool photo',.045,byWater,both,{photo:true});
 frame('light mode',.046,byWater,[],{q:0,preference:'light'});
 frame('high restored',.047,byWater,both);
 frame('shadow slack',.20,byWater,[],{shadow:true});
 frame('first pool refresh',.216,byWater,pool);
 frame('second pool and sea refresh',.377,byWater,both);
 frame('night change',.379,byWater,both,{night:.1});
 frame('subsea',.382,byWater,[],{subsea:true});
 frame('inland basin',.389,byWater,pool,{coast:-1000});
 frame('inland dry room',.394,base,[],{coast:-1000});
 frame('dry coast',.397,base,sea);
 frame('static sea reuse',.61,base,[],{room:'water10',reuse:true});
 frame('bypass reuse on cut',.612,base,sea,{room:'water10',reuse:true,reset:true});
 frame('bypass reuse on photo',.613,base,sea,{room:'water10',reuse:true,photo:true});
 frame('bypass reuse on pool return',.614,basin,both,{room:'water10',reuse:true});
 frame('ultra stationary',.682,basin,pool,{preference:'ultra'});
 frame('auto moving',.79,byWater,both,{preference:'auto',q:1});
 frame('auto static',.91,byWater,[],{preference:'auto',q:1});
 frame('auto static refresh',1.05,byWater,both,{preference:'auto',q:1});
}
schedule();

const total={};
for(const row of Object.values(stats))for(const [key,value] of Object.entries(row))total[key]=(total[key]||0)+value;
check(total.recovered>=3,'Missing the shared mirror edge cases');
check(total.noCorner>100,'Missing the no-corner-on-screen edge cases');
check(total.candidate<=total.old,'New pool activations');
check(!total.lostTriggeredNearby,'Lost reflections inside the original distance limit');
const compact={pools:pools.length,laguna45:stats.laguna45,total,cadenceChecks:cadence.length,
 maxFloat32ErrorMM:max(...pools.map(p=>p.maxErrorMM))};
const detail={...compact,byScenario:stats,bounds,room4:{occlusion,farPoolsInsideFrustum:overscan},views,cadence};
console.log(JSON.stringify(details?detail:compact,null,2));
