const log={failed:[],floors:A.floors.length,towers:A.towers.length,stands:0};
const ok=(c,...a)=>{if(!c)log.failed.push(a);return c};
for(const r of A.floors){
 for(const p of r.points){
   const h=surfaceAt(p.x,p.z,p.y),hit=solidAtFoot(p.x,p.z,p.y,.358,1.84,false);
   ok(abs(h-p.y)<.023&&!hit,r.id,p.kind,'base',h,p.y,hit?.kind);
   place(p.x,p.z,0,0,p.y);discover();
   ok(state.nearest?.label===p.title,r.id,'priority',p.title,state.nearest?.label);
   log.stands++
 }
 for(const p of r.parts){
   const c=cos(p.a),s=sin(p.a);
   for(const a of [-1,1])for(const b of [-1,1]){
      const x=r.x+p.x+(a*p.w*c+b*p.d*s)/2,z=r.z+p.z+(b*p.d*c-a*p.w*s)/2;
      if(abs(surfaceAt(x,z,r.y)-r.y)>.05)ok(false,r.id,p.kind,'envelope')
   }
 }
}
if(args.includes('--bridges')){
 const result=JSON.parse(eval(check('civicBridges10')));console.log('bridges',result.failed.length,result.failed.slice(0,3));write('bridges',result)
}
write('walk',log);
console.log(log.floors,log.stands,log.failed.length,JSON.stringify(log.failed.slice(0,14)));
