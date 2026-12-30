const sat=(a,b)=>{
 const dx=a.x-b.x,dz=a.z-b.z,co=abs(a.c*b.c+a.s*b.s),si=abs(a.c*b.s-a.s*b.c);
 return min(a.w+co*b.w+si*b.d-abs(dx*a.c-dz*a.s),a.d+co*b.d+si*b.w-abs(dx*a.s+dz*a.c),
  b.w+co*a.w+si*a.d-abs(dx*b.c-dz*b.s),b.d+co*a.d+si*a.w-abs(dx*b.s+dz*b.c))
};
let counts={},example={},count=0;
for(const r of A.floors){
 const assigned=new Set();
 for(const p of r.parts){
  const a={x:r.x+p.x,z:r.z+p.z,w:p.w/2,d:p.d/2,c:cos(p.a),s:sin(p.a)};
  const bucket=new Set();
  for(let i=-5;i<=5;i+=5)for(let j=-5;j<=5;j+=5)for(let b of walls.get(locKey(a.x+i,a.z+j))||[])bucket.add(b);
  for(const b of bucket){
   if(b.top<r.y+.025||b.bottom>r.y+p.h-.004||b.kind==='slab')continue;
   if(abs(b.x-a.x)+abs(b.z-a.z)+abs(b.w-a.w)+abs(b.d-a.d)<.0001)continue;
   const gap=sat(a,b);if(gap<=.014)continue;
   const type=p.kind+' / '+b.kind;
   counts[type]=(counts[type]||0)+1;count++;
   const row=[r.id,p.kind,p.style,+p.x.toFixed(2),+p.z.toFixed(2),+(b.x-r.x).toFixed(2),+(b.z-r.z).toFixed(2),+gap.toFixed(3)];
   if(!example[type]||example[type].at(-1)<gap)example[type]=row
  }
 }
}
console.log(count,JSON.stringify(counts));write('overlaps',{count,counts,example})
