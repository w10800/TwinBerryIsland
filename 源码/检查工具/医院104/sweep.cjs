// Continuous route sampled at <= 5 cm and <= 1.5 degrees. The footprint is
// a full bed envelope plus the person pushing from the short end. In-place
// transverse movement uses the swivel casters. Read both directions.
const {load}=require('./load.cjs');
const {clinics}=load();
const {PI,cos,sin,abs,hypot}=Math;
let samples=0,bad=0,paths=0;
const clearance=.025,halfW=1.13/2+clearance,halfD=2.31/2+clearance,person=.62;
const assert=require('node:assert/strict'),details=[];
let activeSite;
for(const s of clinics){
 const hits=[];activeSite=s.id;
 for(const f of s.floors){
  const obs=s.walls.filter(r=>r.bottom<f.y+1.835&&r.top>f.y+.033).map(r=>{
   const p=s.local(r.x,r.z),a=Math.atan2(r.s,r.c)-f.angle;
   return {...r,...p,c:cos(a),s:sin(a)}
  });
  let boarding=false;
  function clash(x,z,a,w,d,skip){
   const c=cos(a),u=sin(a);
   for(const b of obs){
    if(boarding&&b.kind==="shaft"&&Math.abs(b.x+4)<.01)continue;
    const dx=b.x-x,dz=b.z-z;
    if(abs(dx)>b.w+b.d+2||abs(dz)>b.w+b.d+2)continue;
    if(skip&&hypot(b.x-skip.x,b.z-skip.z)<.004&&abs(b.w-.565)<.01)continue;
    const C=abs(c*b.c+u*b.s),S=abs(u*b.c-c*b.s);
    if(abs(dx*c-dz*u)>=w+b.w*C+b.d*S||abs(dx*u+dz*c)>=d+b.w*S+b.d*C||
      abs(dx*b.c-dz*b.s)>=b.w+w*C+d*S||abs(dx*b.s+dz*b.c)>=b.d+w*S+d*C)continue;
    return [b.kind,b.x.toFixed(2),b.z.toFixed(2),b.w*2,b.d*2]
   }
   return null
  }
  function check(name,list,skip){
   paths++;const start=samples;
   for(let i=1;i<list.length;i++){
    const [x,z,a]=list[i-1],[dx,dz,da]=list[i].map((v,j)=>v-list[i-1][j]);
    const n=Math.ceil(Math.max(hypot(dx,dz)/.05,abs(da)/PI*120,1));
    for(let j=0;j<=n;j++){
     samples++;
     const X=x+dx*j/n,Z=z+dz*j/n,A=a+da*j/n;
     const bed=clash(X,Z,A,halfW,halfD,skip);
     const personHit=clash(X-sin(A)*(1.155+person/2),Z-cos(A)*(1.155+person/2),A,.325,person/2+.024,skip);
     if(bed||personHit){
      bad++;hits.push([name,i,bed?'bed':'staff',X.toFixed(2),Z.toFixed(2),A.toFixed(2),bed||personHit]);return
     }
    }
   }
   details.push({id:activeSite,floor:f.number,name,points:list.map(v=>v.slice()),samples:samples-start})
  }
  // From every parked ward bed to the centre of the public elevator sill.
  for(const r of f.rooms.filter(r=>['icu','single','double'].includes(r.type))){
   const beds=f.facilities.filter(p=>p.name==='bed'&&p.x>r.l&&p.x<r.r&&p.z>r.t&&p.z<r.b);
   for(const bed of beds){
    const d=r.dir,A=d===1?0:PI,Z=d===1?-6.914:6.914;
    const face=r.openBack?0:A,H=r.openBack?6.914:Z;
    const axis=r.openBack?0:Math.sign(r.x)*19.062;
    const rot=(from,to)=>from<to?PI/2:-PI/2;
    const bay=r.z+.766*d;
    const list=[[bed.x,bed.z,face],[bed.x,bay,face],[r.x,bay,face],[r.x,H,face]];
    if(H<0)list.push([r.x,H,rot(r.x,axis)],[axis,H,rot(r.x,axis)],[axis,H,0],[axis,6.914,0]);
    const start=H<0?axis:r.x;
    list.push([start,6.914,rot(start,-4)],[-4,6.914,rot(start,-4)],[-4,6.914,-PI],[-4,6.265,-PI]);
    check('bed '+r.number+' '+bed.x.toFixed(1),list,bed)
   }
  }
  check('door and turn '+f.number,[[-4,6.914,PI/2],[-4,6.914,PI],[-4,6.265,PI]]);
  // Native Lift10 replaces the hall shaft at the sill. Use the narrowest
  // extent of handrails on both sides and the rear in this phase.
  boarding=true;
  const wall=(x,z,w,d)=>obs.push({x,z,w:w/2,d:d/2,s:0,c:1,kind:'car'});
  const z=6.55-1.733;
  for(const side of [-1,1]){
   wall(-4+side*1.464,z-1.59,.06,3.18);
   wall(-4+side*1.363,z,.4,.187)
  }
  wall(-4,z-3.195,2.908,.06);
  const cabin=[[-4,6.265,PI],[-4,z-1.907,PI]];
  check('board '+f.number,cabin);check('leave '+f.number,cabin.reverse());
  obs.splice(-5);boarding=false;
  if(f.index===0){
   check('acute to imaging',[[-19,26,PI],[-19,6.91,PI],[-19,-6.93,PI],[-19,-6.93,1.5*PI],[-22.75,-6.93,1.5*PI],[-22.75,-6.93,PI],[-22.75,-10.54,PI]]);
   check('procedure to public lift',[[-13.45,11.41,PI],[-13.45,6.914,PI],[-13.45,6.914,PI/2],[-4,6.914,PI/2],[-4,6.914,PI],[-4,6.265,PI]])
  }
 }
 console.log(s.id,JSON.stringify(hits))
}
// Lift10: minimum interior is measured between handrails; the rear glazing
// rail is at 3.201 and the threshold remains at zero. Bed faces inward.
const envelope={sillWidth:2*1.163,carWidth:2*(1.477-.043),carDepth:3.201-.036,requiredLength:2.31+person+2*clearance};
console.log({bad,paths,samples,envelope});
require('node:fs').writeFileSync(require('./config.cjs').destination('bed-sweep.json'),JSON.stringify({envelope,halfW,halfD,person,clearance,paths,samples,bad,details}));
assert.equal(paths,50);assert(samples>=27723);assert.equal(details.filter(d=>d.name.startsWith('bed ')).length,25);
if(bad||envelope.requiredLength>envelope.carDepth||envelope.sillWidth<1.13+clearance*2)process.exitCode=1
