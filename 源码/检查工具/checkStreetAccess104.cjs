// Run with node --single-threaded checkStreetAccess104.cjs [assembly/.../源码] [r03/源码]
// Use only the common road fixture, never initialize the page or the game.
// Both layouts replay the same GalleriaApron10 survey and collision boxes.
'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const harness=fs.readFileSync(path.join(__dirname,'checkStreetOrder104.cjs'),'utf8');
const fixture=harness.slice(0,harness.indexOf('const {J,A,T10,L,F,G,S,nightScene'));
const {body,src,take,T,districts}=new Function('require','__dirname','process',
  fixture+'\nreturn {body,src,take,T,districts}')(require,__dirname,process);
const core=body.slice(0,body.indexOf('const GalleriaDesign10='));
const road=body.slice(body.indexOf('const Liner100='),body.indexOf('const StreetSignals10='));
// Gather boulevard furniture from the same live station spacings as
// the renderer. Retain just the sockets, with no tree or lamp meshes.
const verges=[
  `{const {doorway,bays104}=Boulevard10,bridges=Footbridge10,sides=[-1,1];
    const space=(q,r)=>(d,v,y)=>r.orientation?[d,q.G+y,r.cross+v]:[r.cross+v,q.G+y,d];
    for(const q of plan.towns){
       const a=q.avenue,h=q.G,colors=[0,1];a.spans=q.slow10.segments.filter(s=>s.broad);
       const put=(r,d,v,k)=>{const [x,y,z]=space(q,r)(d,v,.034);(k===6?a.lights:a.trees).push({x,y,z})};`,
  take('boulevard10','       function ready(r,d,v,size','       const put=(r,d,v,kind'),
  take('boulevard10','       for(const [id,s] of a.spans.entries())','       for(const [i,b] of swales.entries()'),
  '}}'
].join('\n');
const apron=[
  src('qingchuan10'),src('galleriaDesign10'),src('galleriaPassage10'),
  'const GalleriaShops10={plan:()=>({})};',
  take('galleriaApron10','',' // Tree character'),take('galleriaApron10',' const raise=',' // No fixture owns'),
  `for(const q of plan.towns){
    const m=q.mall;GalleriaDesign10.prepare(m);GalleriaPassage10.plan(m);
    const f=m.forecourt={sites:[]};
    for(const c of m.cells){
       const s=makeSurvey(m,c);f.sites.push(s);
       for(const e of s.edges)paving(s,e,{face(){}},()=>{})
    }
  }
  return {entries}})();`
].join('\n');
const runner=`
 let customSpot=null;
 function navigateTo(k){if(k!=='pin')throw Error('Point destination expected')}
 function directions(){
   const result=[];
   for(const b of Footbridge10.bridges)for(const u of b.access104){
      P.x=u.x;P.z=u.z;customSpot=null;
      const rows=Footbridge10.guide(b.q);
      rows[0][2]();const want=u.exit?(u.level||b.access104[0]):u;
      result.push({id:b.id,mode:u.mode,ok:!!customSpot&&Math.hypot(want.x-customSpot.x,want.z-customSpot.z)<.001})
   }
   return result
 }
 const Galleria10={malls:plan.towns.map(q=>q.mall)};
 const closure=StreetShelters104.reservations?(${src('检查工具/checkStreetAccess104')}):null;
 return {closure,D:directions(),A:partial9.streetOrder104,S:StreetShelters104,L:Liner100,
   F:Footbridge10,G:GalleriaPassage10,J:StreetSignals10,hit,plan,SlowStreets10};`;
const head=[core,'const waveTime={value:0};',verges,apron,road].join('\n');
function layout(source){
  const scene=new Function('T','districts','assert','recorded',[head,source,runner].join('\n'));
  return scene(T,districts,assert,{lamps:[]})
}
function sweep(R){
 const {S,L,A,plan,hit,SlowStreets10}=R;
 const stats={vergeSockets:plan.towns.reduce((n,q)=>n+q.avenue.lights.length+q.avenue.trees.length,0),canopies:S.sites.length,seats:S.sites.reduce((n,s)=>n+s.chairs.length,0),signOnly:S.failed,
    cells:0,doors:0,gates:0,foot:0,scooter:0,camera:0,samples:0,shifts:[],failed:[],headings:0};
 for(const q of plan.towns){
   const sites=S.sites.filter(s=>s.a.q===q);
   for(const site of q.mall.forecourt.sites){
     stats.cells++;
     for(const a of site.paths){
       stats.doors++;if(a.gate)stats.gates++;
       const tag=q.key+'/'+site.c.i+','+site.c.j;
       function traverse(from,to,mode){
          const n=Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/.134);
          const yaw=Math.atan2(to.x-from.x,from.z-to.z);
          for(let i=0;i<=n;i++){
             const t=i/n,x=from.x+t*(to.x-from.x),z=from.z+t*(to.z-from.z),y=from.y+t*(to.y-from.y);stats.samples++;
             for(const s of sites)for(const b of s.boxes){
                if(b.top<y+.02||b.bottom>y+(mode==='camera'?3.21:mode==='scooter'?1.99:1.822))continue;
                let contact=hit(b,x,z,mode==='camera'?.624:mode==='scooter'?.378:.266);
                if(mode==='scooter')for(const f of [-.38,.515])contact||=b.bottom<y+1.22&&hit(b,x+Math.sin(yaw)*f,z-Math.cos(yaw)*f,.166);
                if(contact){stats.failed.push([tag,mode,s.a.index,b.kind,+x.toFixed(3),+z.toFixed(3)]);return false}
             }
          }
          return true
       }
       if(traverse(a.street,a.gatepoint,'foot')&&traverse(a.gatepoint,a.street,'foot'))stats.foot++;
       if(a.gate)for(const delta of [0,-2.211,2.211]){
          const from={...a.street,x:a.street.x+delta},to={...a.gatepoint,x:a.gatepoint.x+delta,z:a.gatepoint.z+1.8};
          if(traverse(from,to,'scooter'))stats.scooter++
       }
       const half=a.gate?8:site.c.garden?2.359:3.136;
       for(const k of [-1,-.5,0,.5,1]){
          const off=p=>({...p,x:p.x+(a.e.h?k*half:0),z:p.z+(a.e.h?0:k*half)});
          if(traverse(off(a.street),off(a.gatepoint),'camera'))stats.camera++
       }
     }
   }
 }
 for(const s of S.sites){
    if(s.d!==50)stats.shifts.push([s.a.index,s.a.q.key,s.d,s.w]);
    if(S.reservations)for(const r of S.reservations(s.a))assert(s.d+s.w*.5<r.lo||s.d-s.w*.5>r.hi,'Reserved '+r.kind+' '+s.a.index)
 }
 if(!S.reservations)return stats;
 assert.deepEqual(R.closure.failed,[]);stats.verifiedClosure=true;
 for(const p of A.points){assert(Number.isFinite(p.yaw),p.id);stats.headings++}
 const facing=(p,x,z)=>assert((x-p.x)*Math.sin(p.yaw)-(z-p.z)*Math.cos(p.yaw)>0,p.id);
 for(const b of R.G.sites)for(const [i,c] of b.ends.entries()){
   const p=A.byId.get(b.m.id+'/B1/'+i);facing(p,c.shaft.x,c.shaft.z);
   assert.equal(p.x,c.lift.x);assert.equal(p.z,c.lift.z)
 }
 for(const b of R.F.bridges)for(const [i,u] of b.access104.entries())facing(A.byId.get(b.id+'/'+i),b.x,u.z);
 for(const q of plan.towns)for(const [i,s] of q.slow10.segments.entries())for(const [j,d] of s.zebras.entries()){
    const p=A.byId.get(q.key+'/walk/'+i+'/'+j),op=SlowStreets10.at(s.road,d,0);
    facing(p,op.x,op.z)
 }
 for(const a of R.J.yield104)if(a.route)facing(A.byId.get(a.id),a.x,a.z);
 for(const a of L.stops){
    const p=A.byId.get('liner/'+a.index),curb=a.at(50,22.15);
    assert.equal(p.x,curb.x);assert.equal(p.z,curb.z);assert.equal(p.yaw,L.curb(a,0).yaw)
 }
 stats.guides=R.D.length;assert(R.D.every(e=>e.ok),JSON.stringify(R.D.filter(e=>!e.ok)));
 return stats
}
const result={};
if(process.argv[3]){
  const before=fs.readFileSync(path.join(process.argv[3],'streetSignals10.js'),'utf8');
  result.before=sweep(layout(before));
}
result.after=sweep(layout(src('streetSignals10')));
console.log(JSON.stringify(result,null,2));
const r=result.after;assert.equal(r.failed.length,0);assert.equal(r.foot,r.doors);
assert.equal(r.gates,28);assert.equal(r.scooter,84);assert.equal(r.camera,r.doors*5);
