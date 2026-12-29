'use strict';
// Run with node 检查工具/garmentPose10.cjs. Add --gpu for the medium
// crowd shader. These checks are independent of camera angle and colour.
// They exercise Three's actual skinned vertices, not joint AABBs.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const src=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(src,n+'.js'),'utf8');
const T=require(path.join(src,'three.min.js'));
const fixture=[
 read('scene').split('const canv=')[0],read('models').split('function modelMap')[0],
 read('people').split('const makeup=')[0],
 'const makeup=new Proxy({},{get:()=>null}),islandTextures={},lut=null;let slope=0;const supportAt=(x,z,y)=>y+slope*x;',
 read('style103'),read('portrait103'),read('人物素材/islanders103'),read('faceArt103'),read('atelier103'),read('actors'),read('wardrobe'),read('pedestrian10'),read('cabinCrew10'),
 'return {V,casts,garmentPatterns10,makeActor,Pedestrian10,CabinCrew10,Atelier103,setSlope:x=>slope=x};'
].join('\n;\n');
const {V,casts,garmentPatterns10,makeActor,Pedestrian10,CabinCrew10,Atelier103,setSlope}=new Function('THREE',fixture)(T);
const result={samples:0,groundSteps:0,latePoses:0,walking:0,seated:0,idle:0,stillFlex:0,
 rays:0,straps:0,medium:0,triangles:0,tears:0,punctures:0,missed:0,failed:[]};
const flag=(tag,...data)=>{if(result.failed.length<12)result.failed.push([tag,...data])};
function batches(actor){
 const skirt=actor.root.children.find(o=>o.material?.name==='Hand-sewn linen');
 const skin=actor.root.children.find(o=>o.material?.name==='Peach fuzz');
 const cloth=skirt.geometry.attributes,body=skin.geometry.attributes,leg=[],strap=[],torso=[],front=[];
 const pattern=[...garmentPatterns10.values()].find(s=>s.source.attributes.skinIndex===cloth.skinIndex);
 assert(pattern,'shared pattern');
 const wrap=[];
 if(pattern.female){
   for(let i=pattern.start/3;i<pattern.end/3;i++)wrap.push(i);
   assert(wrap.length>=1900);
   assert.notEqual(pattern.source.attributes.position.array,cloth.position.array)
 }
 let upper=true;
 for(let i=0;i<cloth.position.count;i++){
   const layer=cloth.sewing.getX(i);
   if(layer===1||layer===3)upper=false;
   if(upper)torso.push(i);
   if(layer===3&&cloth.color.getX(i)>1.35*cloth.color.getY(i)&&cloth.position.getY(i)>1&&cloth.position.getY(i)<1.493&&Math.abs(cloth.position.getX(i))<.207)strap.push(i)
 }
 for(let i=0;i<body.position.count;i++){
   const k=body.skinIndex.getX(i);
   if(![7,8,13,14].includes(k))continue;
   if(body.position.getY(i)>.684&&body.position.getZ(i)>.034)front.push(leg.length);
   leg.push(i)
 }
 return {skirt,skin,front,wrap,leg,strap,torso}
}
// Check actual surfaces in both directions. In addition to a broad
// phase in a 30 mm by 43 mm grid, use exact triangle-edge crossings.

function geometry(mesh,ids){
 const q=mesh.geometry.attributes.position;
 const bits=new Uint8Array(q.count);
 for(const n of ids)bits[n]=1
 const index=mesh.geometry.index.array.subarray(0,mesh.geometry.drawRange.count)
 const corner=Array.from(ids,k=>new V());
 const p=Array(q.count);
 ids.forEach((n,i)=>p[n]=corner[i]);
 const triangles=[];
 for(let i=0;i<index.length;i+=3){
  let a=index[i],b=index[i+1],c=index[i+2];
  if(bits[a]&&bits[b]&&bits[c])triangles.push({a:p[a],b:p[b],c:p[c],vert:a})
 }
 function move(){
   for(let i=0;i<ids.length;i++)mesh.getVertexPosition(ids[i],corner[i]);
   for(const t of triangles){
    const {a,b,c}=t;t.x=Math.min(a.x,b.x,c.x);t.u=Math.max(a.x,b.x,c.x);
    t.y=Math.min(a.y,b.y,c.y);t.v=Math.max(a.y,b.y,c.y);
    t.z=Math.min(a.z,b.z,c.z);t.w=Math.max(a.z,b.z,c.z);
   }
   return triangles
 }
 return {move,triangles,corner}
}
function segment(A,B,T){
 const {a,b,c}=T;
 const dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z;
 const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z;
 const vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z;
 const mx=dy*vz-dz*vy,my=dz*vx-dx*vz,mz=dx*vy-dy*vx;
 const det=ux*mx+uy*my+uz*mz;
 if(Math.abs(det)<1e-13)return false;
 const ax=A.x-a.x,ay=A.y-a.y,az=A.z-a.z;
 const u=(ax*mx+ay*my+az*mz)/det;
 if(u<0||u>1)return false;
 const qx=ay*uz-az*uy,qy=az*ux-ax*uz,qz=ax*uy-ay*ux;
 const v=(dx*qx+dy*qy+dz*qz)/det;
 if(v<0||u+v>1)return false;
 const w=(vx*qx+vy*qy+vz*qz)/det;
 return w>0&&w<1
}
function crosses(a,b){
 if(a.u<b.x||a.x>b.u||a.w<b.z||a.z>b.w||a.y>b.v||a.v<b.y)return false;
 return segment(a.a,a.b,b)||segment(a.b,a.c,b)||segment(a.c,a.a,b)||segment(b.a,b.b,a)||segment(b.b,b.c,a)||segment(b.c,b.a,a)
}
function overlaps(q,r){
 let count=0
 const first=q.move(),second=r.move();
 const bucket=[];
 let serial=0;
 const index=(t,act)=>{
   for(let j=(t.y*33)|0;j<=((t.v*33)|0);j++){
     for(let k=((t.x+1)*23)|0;k<=(((t.u+1)*23)|0);k++)act(k+j*64)
   }
 }
 for(const s of second){s.last=-1;index(s,k=>{(bucket[k]??=[]).push(s)})}
 for(const t of first){
   serial++;
   index(t,k=>{
     const cell=bucket[k];if(!cell)return
     for(const s of cell){if(s.last===serial)continue;s.last=serial
       if(crosses(t,s))count++;
     }
   })
 }
 return count
}
// Highest outward Z on a front-facing orthographic sample.
function inFront(p,list){
 let height=-Infinity;
 for(const t of list){
    if(p.x<t.x||p.x>t.u||p.y<t.y||p.y>t.v)continue;
    const a=t.a,x=t.b.x-a.x,y=t.b.y-a.y,v=t.c.x-a.x,w=t.c.y-a.y,area=x*w-y*v;
    if(Math.abs(area)<1e-12)continue;
    const r=((p.x-a.x)*w-(p.y-a.y)*v)/area,s=(x*(p.y-a.y)-y*(p.x-a.x))/area;
    if(r<0||s<0||r+s>1)continue;
    height=Math.max(height,a.z+r*(t.b.z-a.z)+s*(t.c.z-a.z))
 }
 return height
}
function checkActor(kind){
 const a=makeActor(kind);
 if(kind==='blue')a.appearance({top:'resort',bottom:'skirt',hat:'bare'});
 const q=batches(a),skirt=geometry(q.skirt,q.wrap),skin=geometry(q.skin,q.leg),
       strap=geometry(q.skirt,q.strap),shirt=geometry(q.skirt,q.torso),female=kind!=='ranger';
 assert(skin.triangles.length>1400);
 if(female)assert(skirt.triangles.length>=3360&&q.front.length>14);
 if(kind==='guide'||kind==='ranger')assert(strap.triangles.length>=170);
 result.triangles+=skirt.triangles.length+skin.triangles.length+strap.triangles.length;
 let raySamples=0;
 function readPose(name,index,cover=false){
    result.samples++;
    a.root.updateMatrixWorld(true);q.skin.skeleton.update();
    if(female){
       const n=overlaps(skirt,skin);
       if(n){result.tears+=n;flag('skirt',kind,name,index,n)}
       if(cover){
          // A hole or disconnected, entirely displaced skirt can pass
          // a pure intersection test. Also require optical coverage.
          for(let j=0;j<q.front.length;j+=5){
             const p=skin.corner[q.front[j]];
             if(inFront(p,skirt.triangles)<=p.z){
                result.missed++;flag('visible',kind,name,index,j)
             }
             result.rays++
          }
       }
       if(index===0){
          const normal=q.skirt.geometry.attributes.normal;
          for(let i of q.wrap)assert(new V().fromBufferAttribute(normal,i).length()>.67,'degenerate fold')
       }
    }
    if(strap.triangles.length){
       const n=overlaps(strap,shirt);
       if(n){result.punctures+=n;flag('strap',kind,name,index,n)}
       if(cover&&index%7===0){
          for(let i=0;i<q.strap.length;i+=7){
             const id=q.strap[i],p=strap.corner[i];
             if(q.skirt.geometry.attributes.position.getZ(id)<.078||Math.abs(p.y-1.209)>.118)continue;
             const z=inFront(p,shirt.triangles);
             if(z===-Infinity)continue;
             if(z>=p.z){result.missed++;flag('buried strap',kind,name,index)}
             result.straps++;raySamples++
          }
       }
    }
 }
 const sample=(i,n,t,speed,mode)=>{
    const v=8*Math.cos(2*Math.PI*i/n);
    a.root.userData.pedestrianCycle10=i*2*Math.PI/n;
    a.pose(t,speed,false,mode,.05,false,v)
 };
 for(const [name,speed,mode] of [['still',0,''],['walk',1.27,''],['run',7.2,''],['jump',5,'跳跃'],
    ['air',64,'飞行翼'],['sit',0,'休息'],['boat',4,'划艇'],['luge',8,'滑车'],['swim',1,'游泳']]){
    for(let i=0;i<24;i++){
       sample(i,24,i*.071,speed,mode);
       readPose(name,i,name==='still'||name==='walk'||name==='run')
    }
 }
 if(female){
    const deck=new T.Group();
    for(const [name,shift,tilt,lean,yaw,foil] of [
        ['surf',.137,.578,.219,.637,true],['sea',.239,.16,.12,.626,true],['scooter',.212,.29,.073,0,false]
    ]){
       for(let i=0;i<96;i++){
          const t=.119*i,speed=4.7*(1.12+Math.sin(t)),dir=Math.sin(.133*i)*1.174;
          const pitch=tilt*Math.sin(1.57*t+.27),bank=lean*Math.cos(.728*t);
          deck.rotation.set(pitch,dir,bank,'YXZ');deck.position.set(2,.32,-1);
          a.root.position.set(2-(foil?0:.084*Math.sin(dir)),shift+.32,-1-(foil?0:.084*Math.cos(dir)));
          a.root.rotation.set(foil?0:.38*pitch,dir+yaw,foil?bank:bank*.33,'YXZ');
          a.pose(t,speed,false,foil?'电动冲浪板':'电动滑板车');
          a.root.updateMatrixWorld(true);
          a.standOn(deck,foil);readPose(name,i);result.latePoses++
       }
    }
    a.root.position.set(0,0,0);
    a.root.rotation.set(0,0,0);
    for(let i=0;i<32;i++){
       const t=i*.17;
       CabinCrew10.passenger(a,t,{x:1,y:0,z:-3,s:0,c:1,pitch:.047*Math.cos(t)},0,.486,0,0);
       readPose('coach seat',i);result.latePoses++
    }
 }
 a.root.rotation.set(0,0,0);
 if(kind!=='red'&&kind!=='blue'){
    for(const slope of [0,-.083,.113]){
       setSlope(slope);
       const holder={};
       let z=0;
       for(let i=0;i<144;i++){
          const t=i*.049,speed=i<53?1.47:0;
          const sat=Math.max(0,Math.min(1,(i-93)/13,(141-i)/13));
          z+=speed*.049;
          const m=Pedestrian10.pose(holder,1,t,0,1.3,z,0,a.scale,Pedestrian10.style(kind),.452,speed,sat?.493:0,sat);
          Pedestrian10.sync(a,m);
          a.pose(t,speed,false,sat>.51?'休息':'',0,i>75&&i<86);
          Pedestrian10.finish(a,m);
          readPose('walk-stop-sit',i,i<92);
          if(i<53)result.walking++;
          if(sat>0)result.seated++;
          if(i>=74&&i<=91){
             // Check the grounded supporting leg on a bank and both
             // planted feet on a flat surface, after deceleration.
             const bends=m.feet.map(f=>(f.shinAngle-f.hipAngle)*180/Math.PI);
             const k=slope?Math.min(...bends):Math.max(...bends);
             if(k>12){flag('idle knee',kind,slope,i,k)}
             result.stillFlex=Math.max(result.stillFlex,k);
             result.idle++;
             for(const f of m.feet)assert(f.clear<.004,'raised sole')
          }
       }
    }
    setSlope(0)
 }
 if(kind==='red'||kind==='blue'){
    let t=26,z=0;
    for(const body of ['slim','soft']){
       a.appearance({body,hat:'bare',top:'resort',bottom:'skirt',hair:kind==='red'?'ribbon':'wind'});
       for(const v of [1.26,7.35,13.8,0]){
          for(let j=0;j<49;j++){
             t+=.019;z+=v*.019;
             a.root.position.set(0,0,z);
             Pedestrian10.walk(a,t,0,0,z,0,v,false,true);
             readPose('player '+body+' '+v,j);
             result.groundSteps++
          }
       }
    }
 }
 if(kind==='guide'||kind==='ranger')assert(raySamples>100);
}


// Optional: run the shipped medium-distance vertex shader in an empty
// WebGL 2 context. Capture every vertex before rasterization, not a
// screenshot reconstructed from the CPU pose.
async function medium(){
const crowd=read('crowd10')
const gen=new Function('T','root','nightMix','TAU','sin','cos','abs','Atelier103',crowd.slice(crowd.indexOf(' const soft=new T.MeshPhongMaterial'),crowd.indexOf(' for(let i=0;i<4;i++)background.push'))+'\nreturn {silhouette,soft};')
const {silhouette,soft}=gen(T,new T.Group(),{value:0},2*Math.PI,Math.sin,Math.cos,Math.abs,Atelier103)
const sh={vertexShader:'',fragmentShader:'',uniforms:{}};soft.onBeforeCompile(sh);
function input(kind){
 let source=silhouette(kind).geometry,vertices=[],parts=[],idx=[],rows=[],map=new Map()
 for(let j=0;j<source.attributes.position.count;j++){
    const t=source.attributes.cut10.getX(j);if(![7,4,5].includes(Math.abs(t)))continue
    map.set(j,parts.length);parts.push(t);
    vertices.push(...new V().fromBufferAttribute(source.attributes.position,j).toArray())
 }
 for(let k=0;k<source.index.count;k+=3){
    const [a,b,c]=Array.from(source.index.array.subarray(k,k+3))
    if(!map.has(a))continue
    idx.push([a,b,c].map(i=>map.get(i)))
 }
 let hold={},t=0,z=0;
 for(let i=0;i<160;i++){
   const speed=i<36?1.07:i<84?1.74:0,seat=i<102?0:.477,sat=i<102?0:Math.min(1,(i-102)*.035,(160-i)*.045);
   t+=.0472;z+=speed*.0472;
   const r=Pedestrian10.pose(hold,1,t,0,0,z,0,.969,kind,.351,speed,seat,sat,true)
   const [a,b]=r.feet
   rows.push({action10:[r.swing,r.weight,r.seat,4],pelvis10:[r.hip-.011,r.hipX,r.turn,r.nod],
     kneeL10:[a.kneeY,a.kneeZ,a.y,a.front],kneeR10:[b.kneeY,b.kneeZ,b.y,b.front],shoe10:[a.angle,b.angle,r.ankle,r.rest]})
 }
 return {kind,positions:vertices,parts,idx,rows,source:sh.vertexShader}
}
function capture({parts,positions,rows,source}){
 const c=document.createElement('canvas');c.width=16;c.height=16;
 const gl=c.getContext('webgl2');if(!gl)throw Error('WebGL 2 not available')
 function compile(type,text){
  const m=gl.createShader(type);gl.shaderSource(m,'#version 300 es\nprecision highp float;\n'+text);gl.compileShader(m)
  if(!gl.getShaderParameter(m,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(m));
  return m
 }
 const vs=compile(gl.VERTEX_SHADER,'in vec3 position;\n'+source.replaceAll('attribute ','in ')+'\nout vec3 result;void main(){result=posePass10(position,1.);gl_Position=vec4(result,1.);}')
 const fs=compile(gl.FRAGMENT_SHADER,'out vec4 rgb;void main(){rgb=vec4(1.);}')
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);
 gl.transformFeedbackVaryings(program,['result'],gl.INTERLEAVED_ATTRIBS);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 function put(key,n,v){
    const loc=gl.getAttribLocation(program,key);if(loc<0)throw Error(key)
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0)
 }
 put('position',3,positions);put('cut10',2,parts.flatMap(q=>[q,0]));
 const runs=new Float32Array(positions.length*rows.length);
 const target=gl.createBuffer();gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,target);
 gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,runs.byteLength,gl.STREAM_READ);
 gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,target);
 gl.enable(gl.RASTERIZER_DISCARD);
 gl.beginTransformFeedback(gl.POINTS)
 for(const pose of rows){
    for(const [k,v] of Object.entries(pose)){
      const loc=gl.getAttribLocation(program,k);
      if(loc>=0)gl.vertexAttrib4fv(loc,v)
    }
    gl.drawArrays(gl.POINTS,0,parts.length)
 }
 gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);
 gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,runs);
 if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('Readback failed');
 const bytes=new Uint8Array(runs.buffer);let s='';
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 const out=btoa(s);gl.getExtension('WEBGL_lose_context')?.loseContext();return out
}
function analyze(data,bin){
 const {parts,idx,rows,positions,kind}=data
 const bytes=Buffer.from(bin,'base64'),raw=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
 if(raw.length!==positions.length*rows.length||!raw.every(Number.isFinite))throw Error('GPU output')
 const points=parts.map(()=>new V())
 const triangles=idx.map(([i,j,k])=>({a:points[i],b:points[j],c:points[k],vert:i,part:parts[i]}))
 const cloth=triangles.filter(t=>Math.abs(t.part)===7),leg=triangles.filter(t=>Math.abs(t.part)!==7)
 let failures=[],errors=0,min=10
 for(let i=0;i<rows.length;i++){
   for(let k=0;k<points.length;k++)points[k].fromArray(raw,i*positions.length+3*k)
   for(const t of triangles){const {a,b,c}=t;t.x=Math.min(a.x,b.x,c.x);t.u=Math.max(a.x,b.x,c.x);
     t.y=Math.min(a.y,b.y,c.y);t.v=Math.max(a.y,b.y,c.y);t.z=Math.min(a.z,b.z,c.z);t.w=Math.max(a.z,b.z,c.z)}
   const total=overlaps({move:()=>cloth},{move:()=>leg})
   if(total)failures.push(i);errors+=total;
   min=Math.min(min,cloth[0]?.y)
 }

 assert(cloth.length>55&&leg.length>192&&min>0);
 result.medium+=rows.length;
 if(errors){flag('medium',kind,failures.length,errors);result.tears+=errors}
}
 const dir=__dirname;
 const launch=require(path.join(dir,'launchCheck10.cjs'));
 const dep=require.resolve('playwright',{paths:[dir,path.resolve(src,'光照工具')]});
 const {chromium}=require(dep);
 const b=await launch(chromium,{headless:true,executablePath:process.env.CHROME_BIN||
    (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
    args:['--disable-background-networking','--no-first-run']});
 try{
   const p=await b.newPage({offline:true,viewport:{width:16,height:16}});
   for(const kind of [0,2]){
      const data=input(kind);
      analyze(data,await p.evaluate(capture,data))
   }
   await p.close()
 }finally{await b.close()}
}
(async()=>{
 for(const kind of ['red','blue','guide','host','ranger'])checkActor(kind);
 if(process.argv.includes('--gpu'))await medium();
 console.log(JSON.stringify(result));
 assert.deepEqual(result.failed,[]);
 assert(result.rays>1000&&result.straps>100&&result.latePoses>500);
})().catch(e=>{console.error(e.message.slice(-680));process.exitCode=1})
