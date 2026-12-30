'use strict';
const assert=require('node:assert/strict');
const {destination}=require('./config.cjs');
const {load}=require('./load.cjs');
const {CityLand104,Hospital104,clinics,P,solidAtFoot,surfaceAt,stopMotion,traverseGround,riseAndFall}=load();
const rows=[];
let routes=0,steps=0;
const near=(a,b)=>Math.abs(a-b)<.0001;
for(const s of clinics){
 const lot=CityLand104.get(s.id),front=lot.at(0,25,.036);
 const atlas=Hospital104.directory().find(e=>e.id===s.id);
 assert.equal(lot.kind,'hospital');
 assert.equal(atlas.name,lot.title);assert.equal(atlas.region,lot.region);
 assert.equal(s.id,lot.variant?'clinicValley104':'clinicSouth104');
 assert.equal(atlas.levels,lot.variant?3:4);
 assert.equal(s.floors.length,atlas.levels);
 assert(near(atlas.yaw,-lot.angle));
 const verify=(p,q)=>{
  for(const k of ['x','z','y'])assert(near(p[k],q[k]),s.id+' '+k+' '+p[k]+' vs '+q[k]);
  assert(!solidAtFoot(p.x,p.z,p.y));assert(near(surfaceAt(p.x,p.z,p.y),p.y))
 };
 verify(atlas,front);
 for(const f of s.floors){
  verify(f.arrival,lot.at(0,6.777,.096+4.2*f.index));
  for(const l of f.lifts)verify(l.stop,lot.at(l.x,l.front,.096+4.2*f.index))
 }
 verify(s.roof.arrival,lot.at(-4,6.55,.218+4.2*atlas.levels));
 const paths=CityLand104.walks.filter(p=>p.s.id===lot.id);
 assert.deepEqual(paths.map(p=>p.kind).sort(),['emergency','supply','walk']);
 const services=[];
 for(const a of paths){
  const {kind,sections}=a;
  const u={walk:0,emergency:-19,supply:31}[kind];
  const edge=lot.at(u,29);
  assert(near(sections[0].x,edge.x)&&near(sections[0].z,edge.z));
  const apron=kind==='supply'?[[31,27],[31,-24],[19,-24],[19,-13.42]]:[[u,27],[u,20],[u,15],[u,7]];
  const path=[...sections.slice().reverse().map(p=>({...p,y:lot.y+p.h})),...apron.map(([x,z])=>lot.at(x,z,Math.abs(z)>18?.036:.096))];
  for(const line of [path,path.slice().reverse()]){
   stopMotion();Object.assign(P,{x:line[0].x,z:line[0].z,y:line[0].y});
   assert(!solidAtFoot(P.x,P.z,P.y));
   for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i],n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.08);
    for(let j=1;j<=n;j++){
     const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n;
     riseAndFall(.011);steps++;
     assert(traverseGround(x,z),s.id+' '+kind+' collision at '+JSON.stringify([x,z]));
     assert(Math.abs(P.y-lot.y)<.112,s.id+' '+kind+' unsupported');
    }
    assert(Math.abs(P.y-q.y)<.025,s.id+' '+kind+' unexpected height')
   }
   routes++
  }
  services.push({kind,edge:{x:edge.x,z:edge.z},end:sections.at(-1)})
 }
 rows.push({id:s.id,site:[lot.x,lot.y,lot.z],arrival:atlas,roof:s.roof.arrival,services});
 console.log(s.id,'XYZ',lot.x,lot.y,lot.z,'entry',atlas.x,atlas.y,atlas.z,'RF',s.roof.arrival.x,+s.roof.arrival.y.toFixed(3),s.roof.arrival.z)
}
assert.equal(routes,12);console.log({routes,steps});
require('node:fs').writeFileSync(destination('sites.json'),JSON.stringify(rows,null,2))
