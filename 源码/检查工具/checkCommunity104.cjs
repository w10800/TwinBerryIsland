// CPU audit, independent of the mutable game world. Uses the same metre vertices
// and normals as the shipped meshes. Canvas paint is exercised by the WebGL test.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const home=path.resolve(__dirname,'..'),dir=path.resolve(process.argv[2]||home);
const T=require(path.join(dir,'three.min.js')),src=n=>fs.readFileSync(path.join(home,n+'.js'),'utf8');
const brush=new Proxy({},{get:(o,k)=>o[k]||(()=>brush)});
const doc={createElement:()=>({getContext:()=>brush})};
const test=[`const {PI,cos,sin}=Math,partial9={},detailCallbacks=[],scene=new T.Scene(),nightMix={value:0},R8={action:()=>({})},Skins10={create:()=>()=>{}};
const block=(...p)=>p;
`,require('../社区工坊/母株.cjs')(dir),...['communitySites104','communityPark104','communityWalk104','community104'].map(src),
'return {A:Community104.build(),K:CommunityPark104,scene};'].join('\n;\n');
const {A,K,scene}=new Function('T','document',test)(T,doc);
const bad=[],issue=(...msg)=>{if(bad.length<12)bad.push(msg)};
const audit={summary:{homes:A.plots.length,courts:A.courts.length,trees:0,benches:0,gardens:0,lights:0,shade:0,tris:0,vertices:0,mixed:0},cases:[]};
const {min,max,hypot,abs}=Math;
const centers=new Set();
assert.equal(A.destinations().length,28);assert.equal(A.plots.length,64);
for(const b of A.courts){
 const report={name:b.name,id:b.id,region:b.region,bounds:[b.x,b.y,b.z,b.rx,b.rz],entry:b.entry,station:b.arrival,doors:b.routes.map(r=>r.path.at(-1)),
 homes:b.ids,garden:b.garden,seats:b.seats.map(s=>s.entry),planters:b.beds.map(p=>p.entry),slide:A.at(b,b.play.pos[0],b.play.pos[1],1.44),lamps:b.lights.length,trees:b.trees.length};
 const q=audit.summary;
 q.trees+=b.trees.length;q.benches+=b.seats.length;q.gardens+=b.beds.length;q.lights+=b.lights.length;q.shade+=b.rest?2:1;
 assert(!centers.has(b.town)&&!b.region.includes('月牙湾'));centers.add(b.town);
 assert(A.reserved(b.entry.x,b.entry.z));assert(A.reserved(b.end.x,b.end.z));
 assert(b.routes.length>=2&&b.routes.length===b.ids.length);
 const homes=A.plots.filter(p=>p.court===b.id);
 const sky=homes.find(p=>p.floors>=12);
 if(sky){
   q.mixed++;assert(sky.floors<=24);
   const sep=homes.filter(o=>o!==sky).map(p=>hypot(max(0,abs(p.x-sky.x)-p.rx-sky.rx),max(0,abs(p.z-sky.z)-p.rz-sky.rz)));
   report.separation=min(...sep);assert(report.separation>=10)
 }
 for(const [i,p] of homes.entries()){
   assert.equal(p.floors,Math.floor(p.floors));
   assert(p.floors>=3&&p.floors<=24);assert.equal(p.door.y,p.y);
   assert.deepEqual(b.routes[i].path.at(-1),p.door);
   assert(p.x>=b.x-b.rx+p.rx&&p.x<=b.x+b.rx-p.rx);
   assert(p.z>=b.z-b.rz+p.rz&&p.z<=b.z+b.rz-p.rz);
   for(const [x,z,w,d,ang,lo,hi,kind] of b.rails){
      if(kind==='slab'&&hi<=b.y+.001)continue;
      const dx=abs(x-p.x)-p.rx-(b.c?w:d)*.5,dz=abs(z-p.z)-p.rz-(b.c?d:w)*.5;
      if(max(dx,dz)<-.001)issue(p.id,'inside home',kind,dx,dz)
   }
 }
 for(const fine of [false,true]){
   const g=K.scenery(b,fine,A.uv);
   const r=report[fine?'near':'far']={calls:0,tris:0,vertices:0};
   g.traverse(o=>{
     if(!o.isMesh)return;
     const {position:p,normal:n,uv}=o.geometry.attributes,k=o.geometry.index;
     r.calls++;q.vertices+=p.count;r.vertices+=p.count;r.tris+=k.count/3;q.tris+=k.count/3;
     for(let i=0;i<p.count;i++){
       const a=p.getX(i),y=p.getY(i),z=p.getZ(i),u=uv.getX(i),v=uv.getY(i);
       if(!Number.isFinite(a+y+z+u+v)||!(abs(hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.0002))issue(b.name,'vertex',i,[a,y,z],o.name);
       if(abs(a)>b.w/2+5||z>b.d/2+b.step+3||z< -b.d/2-4||y>12)issue(b.name,'envelope',i,[a,y,z])
     }
     for(let j=0;j<k.count;j+=3){
        const a=k.getX(j),d=k.getX(j+1),e=k.getX(j+2);
        const x=p.getX(d)-p.getX(a),y=p.getY(d)-p.getY(a),z=p.getZ(d)-p.getZ(a);
        const X=p.getX(e)-p.getX(a),Y=p.getY(e)-p.getY(a),Z=p.getZ(e)-p.getZ(a);
        if(!(hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)>1e-10))issue(b.name,'area',j/3,[a,d,e]);
        const D=(uv.getX(d)-uv.getX(a))*(uv.getY(e)-uv.getY(a))-(uv.getY(d)-uv.getY(a))*(uv.getX(e)-uv.getX(a));
        if(!Number.isFinite(D)||abs(D)<1e-12)issue(b.name,'uv',j/3,D)
     }
   });K.dispose(g)
 }
 audit.cases.push(report);
}
const cam=new T.PerspectiveCamera();let freed=0;
for(let i=0;i<3;i++){
 cam.position.copy(A.courts[0].arrival);A.update(cam,i);
 assert.equal(A.courts.filter(b=>b.fine).length,1);
 for(const b of A.courts)b.group.traverse(o=>{if(o.geometry)o.geometry.addEventListener('dispose',()=>freed++)});
 cam.position.set(0,6500,0);A.update(cam,i);
 assert(A.courts.every(b=>!b.low&&!b.fine&&!b.group.children.length))
}
qRange('near');qRange('far');
function qRange(k){
 const n=audit.cases.map(o=>o[k].tris);
 audit.summary[k]={min:min(...n),max:max(...n),draws:max(...audit.cases.map(o=>o[k].calls))}
}
audit.summary.freed=freed;
console.log(JSON.stringify({summary:audit.summary,bad}));
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(audit,null,2));
assert.equal(bad.length,0);
