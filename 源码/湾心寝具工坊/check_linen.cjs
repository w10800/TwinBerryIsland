// Lightweight offline verification. No browser, WebGL context, island load,
// credentials or save data. Pass a source directory and patched gateway10.js
// when inspecting a staged module outside the assembled source tree.
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const source=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const T=require(path.join(source,'three.min.js'));
assert.equal(T.REVISION,'160');
const sourceJS=fs.readFileSync(process.argv[3]||path.join(source,'gateway10.js'),'utf8');
const bay=fs.readFileSync(path.join(__dirname,'../bayLinen103.js'),'utf8');
const fragment=sourceJS.slice(sourceJS.indexOf(' function finish('),sourceJS.indexOf(' const stone=finish('));
const hooks={minutes:0,time:n=>String(n),name:()=>'',rate:1};
let session=null,picture=null,armed=true;
const trips={begin:s=>{s.tilt=s.pan=0;session=s},camera:(...args)=>{picture=args},
   status:()=>{},leave:()=>{session=null}};
const eye={aspect:16/9};
const [finish,API]=new Function('T','IslandClock','cam','Trips','P','R8','nightMix','switches',
    fragment+'\n'+bay+'\nreturn [finish,BayLinen103]')(T,hooks,eye,trips,{}, {}, {value:0}, {value:[]});
const details=JSON.parse(fs.readFileSync(path.join(__dirname,'mesh-report.json'),'utf8'));
// Signed face orientation in the two exposed foot corners. A fold that
// turns inside-out reads as a rigid strip from the right-hand aisle.
function corners(g){
 const key=g.name.split(' · ')[1];
 if(!/^(twin|king)/.test(key))return null;
 const axis=key.startsWith('twin')?.6135:1.411;
 const pos=g.getAttribute('position'),buf=g.index;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),radial=new T.Vector3();
 let cursor=0,samples=0,least=1;
 for(const [piece,count] of Object.entries(details[key].parts)){
   if(piece==='羽被 · 三边自然垂布'){
    for(let i=cursor;i<cursor+count*3;i+=3){
      a.fromBufferAttribute(pos,buf.getX(i));
      b.fromBufferAttribute(pos,buf.getX(i+1));
      c.fromBufferAttribute(pos,buf.getX(i+2));
      d.copy(a).add(b).add(c).multiplyScalar(1/3);
      if(Math.abs(d.x)<=axis||d.y>=.792||d.z<=2.515)continue;
      radial.set(d.x-Math.sign(d.x)*axis,0,d.z-2.514).normalize();
      const sign=b.sub(a).cross(c.sub(a)).normalize().dot(radial);
      least=Math.min(least,sign);samples++
    }
   }
   cursor+=count*3
 }
 assert(samples>100&&least>.74,'inverted corner '+key+' '+least);
 return {samples,least:+least.toFixed(4)}
}
const measures={},unique=new Set(),report={rooms:0,actions:0,styles:0,lodChecks:0,assets:measures};
const near=(a,b,e=.0007)=>Math.abs(a-b)<e;
const parsed=new Set();
function shader(m,clock){
  assert(m.isMeshStandardMaterial&&m.vertexColors&&m.userData.islandLight);
  const raw=T.ShaderLib.standard;
  const s={vertexShader:raw.vertexShader,fragmentShader:raw.fragmentShader,uniforms:{}};
  m.onBeforeCompile(s);
  assert(s.uniforms.bayNight&&s.uniforms.bayRoom);
  assert(s.vertexShader.includes('instanceMatrix*bayLocal10'));
  assert(s.fragmentShader.includes('vec2 sw10='));
  assert.equal(s.fragmentShader.split('#include <colorspace_fragment>').length,2);
  if(clock){
    assert(s.fragmentShader.indexOf('vec2 sw10=')<s.fragmentShader.indexOf('float window103='));
    assert(s.fragmentShader.includes('metalnessFactor=alloy103.y'));
  }else{
    assert(s.uniforms.bayDye103.value.isColor&&s.uniforms.tideLoom103.value.isTexture);
    assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace);
    assert.equal(m.normalMap.colorSpace,T.NoColorSpace);
    assert.equal(m.normalMap.image.width,128);
    assert(m.roughnessMap.image.data[1]>181);
    assert.equal(s.uniforms.tideLoom103.value.image.width,256);
    parsed.add(s.uniforms.bayDye103.value.getHex());
  }
}
function verify(g){
 if(unique.has(g))return;
 unique.add(g);
 const attr=g.attributes;
 for(const k of ['position','normal','tangent','color','cut103','uv']){
   assert.equal(attr[k].count,attr.position.count);
   assert(attr[k].array.every(Number.isFinite));
 }
 assert(g.index.array.every(i=>i>=0&&i<attr.position.count));
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=attr.position;
 let area=1e4,minPost=100,maxErr=0;
 for(let i=0;i<g.index.count;i+=3){
   a.fromBufferAttribute(p,g.index.getX(i));
   b.fromBufferAttribute(p,g.index.getX(i+1));
   c.fromBufferAttribute(p,g.index.getX(i+2));
   area=Math.min(area,b.sub(a).cross(c.sub(a)).length()*.5)
 }
 assert(area>1e-12,JSON.stringify([g.name,area]));
 for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(attr.normal,i);
   b.fromBufferAttribute(attr.tangent,i);
   maxErr=Math.max(maxErr,Math.abs(a.dot(b)));
   assert(near(a.length(),1,.001)&&near(b.length(),1,.001));
   assert(Math.abs(attr.tangent.getW(i))===1);
   if(g.name.includes('king'))minPost=Math.min(minPost,Math.hypot(Math.abs(p.getX(i))-1.613,p.getZ(i)-2.68));
 }
 assert(maxErr<.035,JSON.stringify([g.name,'tangent mismatch',maxErr]));
 assert(minPost>.078,JSON.stringify([g.name,'canopy clearance',minPost]));
 measures[g.name]={vertices:p.count,triangles:g.index.count/3,maxTangentError:+maxErr.toFixed(6)};
 const turn=corners(g);
 if(turn)measures[g.name].corner=turn;
 if(minPost<100)measures[g.name].postDistance=+minPost.toFixed(4);
}
// Both fixtures fit inside the two plinths from gateway10.js, for
// either bed width. The lit geometry must stop short of the middle aisle.
assert(sourceJS.includes('rounded(l,-5.61+k*.901,.097,1.157,1.021,.037,2.536,.131,warm,lights)'));
assert(!sourceJS.includes('rounded(l,-5.61,.097,1.157,2.823'));
assert(.901+1.021/2<(3.012-.18)/2&&.901-1.021/2>.922-(1.417-.18)/2);
assert(2.536<2.64);
report.clearLightGap=+(.901*2-1.021).toFixed(3);
// Replay the Blender key using the exact packed shader inputs, at both
// levels and all four settled values. The shared mesh remains unmodified.
const fits=[];
function pose(g,amount){
 const key=g.name.split(' · ')[1],attr=g.attributes;
 const all=Object.entries(details[key].parts);
 const zones={},base=attr.position,step=attr.bayOffset103,p=base.clone();
 const v=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3(),q=new T.Vector3();
 assert(step&&attr.bayNormal103&&attr.bayTangent103);
 let cursor=0,changed=0;
 for(const [piece,count] of all){
    const ids=g.index.array.subarray(cursor,cursor+count*3);
    zones[piece]=[...new Set(ids)];cursor+=count*3;
 }
 for(let i=0;i<base.count;i++){
   v.fromBufferAttribute(base,i);w.fromBufferAttribute(step,i);
   if(w.lengthSq()>0)changed++;
   v.addScaledVector(w,amount);p.setXYZ(i,v.x,v.y,v.z);
   assert(g.boundingSphere.containsPoint(v)||g.boundingSphere.distanceToPoint(v)<1e-6);
   n.fromBufferAttribute(attr.normal,i).lerp(q.fromBufferAttribute(attr.bayNormal103,i),amount).normalize();
   w.fromBufferAttribute(attr.tangent,i).lerp(q.fromBufferAttribute(attr.bayTangent103,i),amount);
   w.addScaledVector(n,-n.dot(w)).normalize();assert(Math.abs(n.dot(w))<.001);
 }
 const tr=corners({name:g.name,index:g.index,getAttribute:()=>p});
 function changedPart(k){return zones[k]?.some(i=>w.fromBufferAttribute(step,i).length()>.003)}
 for(const key of ['床旗 · 内翻边','床旗 · 潮痕斜纹','羽被 · 三边自然垂布','羽被 · 反包暗边','腰枕 · 面片','腰枕 · 背片'])assert(changedPart(key),key);
 if(g.name.endsWith('1'))for(const k of ['旗穗 · 两股捻纱','枕边 · 夹芯绲条','羽被 · 外绲','床旗 · 鱼骨边'])assert(changedPart(k),k);
 for(const k of ['睡枕 · 面片','靠枕 · 背片','脚榻 · 上下裁片'])assert(!changedPart(k),k);
 const cushion=zones['腰枕 · 面片'].concat(zones['腰枕 · 背片']);
 const center=(set)=>cushion.reduce((sum,i)=>sum.add(v.fromBufferAttribute(set,i)),new T.Vector3()).divideScalar(cushion.length);
 const dx=center(p).x-center(base).x;
 assert(dx>.035&&dx<.044);
 const left=cushion.reduce((a,b)=>base.getX(a)<base.getX(b)?a:b);
 const right=cushion.reduce((a,b)=>base.getX(a)>base.getX(b)?a:b);
 const axis=set=>new T.Vector3().fromBufferAttribute(set,right).sub(v.fromBufferAttribute(set,left)).normalize();
 const turn=axis(base).angleTo(axis(p))*180/Math.PI;
 assert(turn>3&&turn<5);
 // A vertical ray through the sewn lower edge should enter the folded
 // duvet or turnback. Exclude decorative cords and the pillow itself.
 const parts=new T.BufferGeometry().setAttribute('position',p),idx=[];
 cursor=0;
 for(const [key,count] of all){
   if(key==='折返 · 双层被口'||key==='羽被 · 三边自然垂布')idx.push(...g.index.array.subarray(cursor,cursor+count*3));
   cursor+=count*3
 }
 parts.setIndex(idx);
 const surface=new T.Mesh(parts,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const inner=zones['腰枕 · 面片'].filter(i=>base.getY(i)<.89&&Math.abs(base.getX(i)-.029)<.261);
 const gaps=inner.map(i=>{
    const ray=new T.Raycaster(new T.Vector3(p.getX(i),1,p.getZ(i)),new T.Vector3(0,-1,0));
    return p.getY(i)-ray.intersectObject(surface,false)[0].point.y
 });
 const seat=Math.min(...gaps);
 assert(gaps.length&&seat<-.004,'seat contact');
 parts.dispose();surface.material.dispose();
 // Use the three original rounded-box envelopes as conservative guard
 // volumes for the tail. Test all outer vertices, edge midpoints and centres.
 let clearance=1,unfurl=0;
 const safe=(x,y,z)=>{
   if(z<1.55)return;
   for(const [h,d,u,f,b,r] of [[.284,1.157,1.417,.37,2.924,.124],[.538,1.171,1.337,.294,2.819,.142],[.742,1.58,1.281,.161,1.88,.078]]){
      const m=Math.abs(x)-u/2+r,n=Math.abs(y-h)-f/2+r,w=Math.abs(z-d)-b/2+r;
      const sd=Math.hypot(Math.max(0,m),Math.max(0,n),Math.max(0,w))+Math.min(0,Math.max(m,n,w))-r;
      clearance=Math.min(clearance,sd)
   }
 };
 for(let i=0;i<idx.length;i+=3){
    const a=v.fromBufferAttribute(p,idx[i]),b=w.fromBufferAttribute(p,idx[i+1]),c=n.fromBufferAttribute(p,idx[i+2]);
    for(const [s,t] of [[a,b],[b,c],[c,a]]){
       safe(s.x,s.y,s.z);safe((s.x+t.x)/2,(s.y+t.y)/2,(s.z+t.z)/2)
    }
    safe((a.x+b.x+c.x)/3,(a.y+b.y+c.y)/3,(a.z+b.z+c.z)/3)
 }
 const foot=zones['羽被 · 三边自然垂布'].filter(i=>base.getZ(i)>2.5&&base.getX(i)>.6);
 for(const i of foot)unfurl=Math.max(unfurl,base.getY(i)-p.getY(i));
 assert(unfurl>.025&&unfurl<.067);
 const mm=v=>+(v*1000).toFixed(2);
 const result={key,amount,changed,shiftMM:mm(dx),turn:+turn.toFixed(3),seatMM:mm(seat),footMM:mm(unfurl),clearanceMM:mm(clearance),corner:tr};
 assert(clearance>.004,JSON.stringify(result));
 fits.push(result);
 return {p,base,step}
}
function bothLevels(low,high,amount){
   const a=pose(low,amount),b=pose(high,amount),index=new Map();
   const key=(g,i)=>[g.getX(i),g.getY(i),g.getZ(i)].join(',');
   for(let i=0;i<b.base.count;i++)index.set(key(b.base,i),key(b.p,i));
   let common=0;
   for(let i=0;i<a.base.count;i++){
      const after=index.get(key(a.base,i));if(!after)continue;
      assert.equal(key(a.p,i),after,'LOD target mismatch');common++;
   }
   assert(common>=50);return common
}

const tints=[0x386368,0x686780,0x91715f,0x668478];
for(let i=0;i<16;i++){
 const v=new T.Group(),r={code:(i+3)+'01',x:-46,y:14.4+i*4.65,z:-76,style:i%4,lounge:i>>2};
 const twin=r.style===2;
 v.position.set(r.x,r.y,r.z);
 let dial;const levels=[];
 const update=API.install(v,r,finish,tints[r.style],(x,y,z,name,fn,range,when)=>{dial={x,y,z,name,fn,range,when}},()=>armed);
 assert.equal(v.children.length,0,'eager decode');
 assert(dial.name.includes('旅钟')&&dial.when());
 assert(Math.hypot(dial.x-r.x+3.318,dial.z-r.z-2.126)>dial.range);
 assert(Math.hypot(dial.x-r.x+3.29,dial.z-r.z-2.132)>dial.range);
 assert(dial.z-r.z-.673>.36&&dial.range<.8);
 armed=false;dial.fn();assert(!session);armed=true;
 const p=new T.Vector3(r.x-5.61,r.y+1.72,r.z+4.911);
 for(const [distance,q,tier] of [[3,0,0],[2,1,1],[8.2,1,1],[10.5,1,0],[10.5,2,1],[12.58,2,1],[14,2,0],[4,2,1]]){
   p.z=r.z+distance+1.64;update(p,q);report.lodChecks++;
   const g=v.children[0].geometry;
   assert(g.name.endsWith((twin?'twin':'king')+tier),JSON.stringify([r.code,q,tier,g.name]));
   verify(g);levels[tier]=g
 }
 const [bed,clock,vase]=v.children;
 assert.equal(v.children.length,3);
 verify(vase.geometry);assert.equal(vase.material,clock.children[0].material);
 assert(near(vase.position.y+vase.geometry.boundingBox.min.y,.691));
 assert(vase.geometry.boundingBox.max.y<.72);
 assert(vase.position.x+vase.geometry.boundingBox.max.x < clock.position.x-.124);

 assert.equal(!!bed.isInstancedMesh,twin);
 if(twin)assert.equal(bed.count,2);
 if(twin){
    const shader={...T.ShaderLib.standard,uniforms:{}};
    bed.material.onBeforeCompile(shader);
    assert(shader.vertexShader.includes('transformed+=bayOffset103*settle103'));
    assert(shader.vertexShader.includes('objectNormal=normalize(mix(objectNormal,bayNormal103,settle103))'));
    const m=new T.Matrix4();bed.getMatrixAt(0,m);assert(m.elements[12]<0);
    bed.getMatrixAt(1,m);assert(m.elements[12]>0);
    report.sharedLODVertices=bothLevels(levels[0],levels[1],shader.uniforms.baySettle103.value);
 }
 shader(bed.material,false);shader(clock.children[0].material,true);
 for(const el of clock.children)verify(el.geometry);
 v.updateMatrixWorld(true);
 assert(near(clock.position.y+clock.children[0].geometry.boundingBox.min.y,.691));
 assert(near(clock.position.x+r.x,dial.x));
 assert(Math.hypot(.236,.483-.234)>.124+.13);
 for(const m of [0,215,699,855,1190,1439.98]){
    hooks.minutes=m;update(p,2);
    assert(near(clock.children[1].rotation.z,-m*Math.PI/360,1e-8));
    assert(near(clock.children[2].rotation.z,-m*Math.PI/30,1e-8));
 }
 if(i<4){
    const cast=(x,z)=>{
       const ray=new T.Raycaster(new T.Vector3(r.x-5.61+x,r.y+2,r.z+z),new T.Vector3(0,-1,0));
       return ray.intersectObject(bed,false)[0]
    };
    for(const k of [-1,1]){
       const x=k*(twin?.922:.68);
       const roll=cast(x,1.42),pillow=cast(x,.17),flag=cast(x,2.08),stool=cast(x,twin?3.465:3.519);
       assert(roll.point.y-r.y>.835&&roll.point.y-r.y<.949);
       assert(pillow.point.y-r.y>1.26);
       assert(flag.point.y-r.y>.9&&flag.face.normal.y>.78);
       assert(near(stool.point.y-r.y,twin?.505:.544));
       if(twin)assert.equal(roll.instanceId,k===-1?0:1)
    }
    if(twin)assert(!cast(0,1.42));
 }
 dial.fn();assert(session);session.tick(.016);
 for(const aspect of [16/9,9/16]){
    eye.aspect=aspect;session.lens();
    const [a,b,c,yaw,pitch,fov]=picture;
    const lens=new T.PerspectiveCamera(fov,aspect,.085,5000);
    lens.rotation.set(pitch,-yaw,0,'YXZ');lens.position.set(a,b,c);lens.updateMatrixWorld(true);
    const dial=new T.Box3().setFromObject(clock);
    const centre=clock.getWorldPosition(new T.Vector3()).project(lens);
    assert(Math.hypot(centre.x,centre.y)<.001);
    for(let ix=0;ix<8;ix++){
       const point=new T.Vector3(...['x','y','z'].map((k,n)=>(ix&(1<<n)?dial.max:dial.min)[k])).project(lens);
       assert(Math.abs(point.x)<.96&&Math.abs(point.y)<.96&&point.z<1&&point.z>-1,JSON.stringify({point,aspect}));
    }
 }
 session.buttons[0][2]();assert(!session);
 dial.fn();armed=false;session.tick(.016);assert(!session,'expired card');armed=true;
 report.actions++;report.rooms++
}
assert.equal(unique.size,8);report.styles=parsed.size;
assert.equal(parsed.size,16);
report.poses=fits;console.log(JSON.stringify(report,null,2));
