// Verify the packed meshes that run in Three.js, not just the Blender originals.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const {source,code}=require('./fixture.cjs'),T=require(path.join(source,'three.min.js'));
const {plans,meshes,colours}=vm.runInNewContext(code+'\n;BankMeshes104',{THREE:T,atob});
const report={meshes:meshes.length,palette:colours.length,triangles:0,sites:[]};
const data=meshes.map(([name,n,scale,encoded])=>{
  const b=Buffer.from(encoded,'base64'),pos=[];
  let signed=0;
  assert.equal((b.length-16*n)%6,0,name);
  for(let j=0;j<n;j++){
    const v=Array.from({length:8},(_,i)=>b.readInt16LE(j*16+i*2)/32767);
    assert(v.every(Number.isFinite)&&Math.abs(Math.hypot(...v.slice(3,6))-1)<.001,name+' normals');
    pos.push(v)
  }
  for(let i=n*16;i<b.length;i+=6){
    report.triangles++;
    const [a,c,d]=[0,1,2].map(j=>pos[b.readUInt16LE(i+j*2)]);
    const u=c.map((v,j)=>v-a[j]),v=d.map((v,j)=>v-a[j]);
    const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    assert(Math.hypot(...normal)>1e-13,name+' collapsed triangle');
    assert(Math.abs(u[6]*v[7]-u[7]*v[6])>1e-13,name+' UV');
    assert(normal.reduce((sum,b,j)=>sum+b*(a[j+3]+c[j+3]+d[j+3]),0)>=0,name+' inverted normal');
    signed+=normal.reduce((sum,b,j)=>sum+b*a[j],0)
  }
  assert(signed>0,name+' orientation');
  return {points:pos.map(a=>new T.Vector3(...a).multiplyScalar(scale)),triangles:(b.length-n*16)/6}
});
const tmp=new T.Vector3(),dummy=new T.Object3D();
for(const plan of plans){
  const bounds=new T.Box3(),stages={};let count=0;
  for(const [stage,parts] of Object.entries(plan.parts)){
    stages[stage]=0;
    for(const r of parts){
       count++;assert(r.every(Number.isFinite)&&r.slice(5,8).every(n=>n>0)&&colours[r[1]]);
       dummy.position.fromArray(r,2);dummy.scale.fromArray(r,5);
       if(r.length===12)dummy.quaternion.fromArray(r,8).normalize();else dummy.quaternion.identity();
       dummy.updateMatrix();assert(dummy.matrix.determinant()>0);
       const master=data[r[0]];stages[stage]+=master.triangles;
       for(const p of master.points)bounds.expandByPoint(tmp.copy(p).applyMatrix4(dummy.matrix))
    }
  }
  const [W,D]=plan.variant?[21,18]:[27,23];
  for(const p of [bounds.min,bounds.max])assert(Math.abs(p.x)<W&&Math.abs(p.z)<D,'out of bounds');
  assert.equal(plan.floors.length,plan.landings.length);
  assert.equal(plan.stairs.length,plan.floors.length-1);
  report.sites.push({variant:plan.variant,parts:count,stages,bounds:[bounds.min,bounds.max].map(p=>p.toArray().map(v=>+v.toFixed(4))),blocks:plan.blocks.length,rooms:plan.floors.map(f=>f.rooms.map(r=>r.title)),actions:plan.actions.length})
}
console.log(JSON.stringify(report,null,2));
