// Offline search. One-metre distance raster; exact world metres are exported.
function layout(m,o,k) {
 const {abs,max,min,sin,cos,hypot,floor,ceil,atan2,PI}=Math;
 const wx=floor(o.rx),w=wx*2,wz=floor(o.rz),d=wz*2;
 const cells=new Uint8Array(w*d),base=new Int32Array((w+1)*(d+1));
 const R=(x,z,rx,rz,tag=1)=>{
   let x0=max(0,floor(x-rx+wx)),x1=min(w,ceil(x+rx+wx));
   if(x0>=x1)return;
   for(let j=max(0,floor(z-rz+wz)),n=min(d,ceil(z+rz+wz));j<n;j++)cells.fill(tag,j*w+x0,j*w+x1)
 };
 const box=(p,pad=0)=>R(p.x,p.z,p.rx+pad,p.rz+pad);
 const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
 const edge=(x,z,pad=1.8)=>abs(x)<o.rx-pad&&abs(z)<o.rz-pad&&(o.leaf?o.frames[k-1].has(x,z,-pad)&&o.frames[k].has(x,z,-pad):o.inside(x,z,-pad));
 const goals=o.holes.concat(o.cores);
 const rooms=o.rooms.filter(t=>t.k===k);
 const old=o.shops.filter(f=>f.k===k&&!f.ctx.inner104);
 let gross=0,voids=0;
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){
   const x=i-wx+.5,z=j-wz+.5;
   if(!edge(x,z,0)){cells[j*w+i]=1;continue}
   gross++;
   if(!edge(x,z,3.45))cells[j*w+i]=1;
 }
 for(const p of o.holes){
   const pad=k===1?1.48:3.65;
   // The twelve spectator chords originate from the same ellipse as Crowd10.
   if(k===1)for(let n=0;n<12;n++){
      const a=(n+.5)*PI/6;
      const x=p.x+sin(a)*p.rx*.497,z=p.z+cos(a)*p.rz*.497;
      R(x,z,abs(cos(a))*3.9+.94,abs(sin(a))*3.9+.94)
   }
   for(let j=max(0,floor(p.z-p.rz-pad+wz));j<min(d,ceil(p.z+p.rz+pad+wz));j++)for(let i=max(0,floor(p.x-p.rx-pad+wx));i<min(w,ceil(p.x+p.rx+pad+wx));i++){
      let u=i-wx+.5,v=j-wz+.5;
      let out=-1e4;
      for(const e of p.edges)out=max(out,(e.x-u)*e.nx+(e.z-v)*e.nz);
      if(out<pad)cells[j*w+i]=1;
      if(out<0&&k>1)voids++
   }
 }
 for(const p of o.cores)box(p,3.14);
 for(const p of o.slots)box(p,3.75);
 for(const p of o.columns)box(p,.69);
 for(const r of rooms)R(r.x,r.z,r.r+2.7,r.r+2.7);
 if(o.flight){const b=o.flight,swap=b.angle;R(b.base.x-o.x,b.base.z-o.z,swap?13.8:5.28,swap?5.28:13.8)}
 for(const c of o.doors)if(c.floor+1===k){
   const h='NS'.includes(c.side),sign='ES'.includes(c.side)?1:-1;
   const depth=o.leaf?36:27,a=sign*((h?o.rz:o.rx)-depth/2);
   R(h?c.offset:a,h?a:c.offset,h?c.width/2+1.53:depth/2,h?depth/2:c.width/2+1.53)
 }
 for(const f of old)R(f.x-o.x,f.z-o.z,f.rx+4.61,f.rz+4.61);
 for(let j=0;j<d;j++){
    let n=0;
    for(let i=0;i<w;i++)base[(j+1)*(w+1)+i+1]=base[j*(w+1)+i+1]+(n+=cells[j*w+i])
 }
 const count=(l,t,r,b)=>base[b*(w+1)+r]-base[t*(w+1)+r]-base[b*(w+1)+l]+base[t*(w+1)+l];
 const slots=[],list=[],free=w*d-count(0,0,w,d);
 const perim=old.reduce((s,f)=>s+f.ctx.W*f.ctx.D,0);
 const key=m.q.key+'-'+o.index+'-'+k;
 const sample=key==='north-1-1';
 if(sample){
    // Two separate glazed houses face the kiosk. Physical walls stop
    // under the solid bridge of floor between the first and fourth wells.
    for(const [x,z,W,D,face,code] of [[-7.4,30.66,17.4,8.12,2,"G"],[16.8,30.66,15,8.12,2,"B"]])
       slots.push({x,z,W,D,face,code,rx:W/2,rz:D/2})
 }
 const dims=[[23,13],[20,12],[18,12],[16,11],[15,10],[14,10],[13,10]];
 for(const [W,D] of dims)for(const turn of [0,1]){
   const A=turn?D:W,C=turn?W:D;
   for(let j=0;j+C<=d;j++)for(let i=0;i+A<=w;i++){
      if(count(i,j,i+A,j+C))continue;
      const x=i+A/2-wx,z=j+C/2-wz;
      let best=-1e5,face;
      for(const p of goals){
         const dx=p.x-x,dz=p.z-z,L=hypot(dx,dz)||1;
         const l=turn?dx:dz,offset=abs(turn?dz:dx),distance=hypot(max(abs(dx)-p.rx,0),max(abs(dz)-p.rz,0));
         const score=abs(l)/L*15-abs(distance-D/2-6)*.65-(p.cell?4:0)-offset*.08;
         if(score>best){best=score;face=l>0?turn:turn+2}
      }
      // The shop-front path and both shoulders need to clear the column collar.
      function access(face){
         const [a,b]=dirs[face];
         return !o.columns.some(p=>{
            const u=(p.x-x)*b-(p.z-z)*a,v=(p.x-x)*a+(p.z-z)*b-D/2;
            return v>-.45&&v<3.54&&abs(u)<max(3.08,W*.29+1.04)
         })
      }
      if(!access(face)){face=(face+2)%4;best-=12;if(!access(face))continue}
      const rank=W*D*.137+best-abs(x/o.rx)*1.83-abs(z/o.rz)*1.71+.54*sin(i*3+j*71+k*11);
      list.push({x,z,W,D,rx:A/2,rz:C/2,face,rank})
   }
 }
 list.sort((a,b)=>b.rank-a.rank);
 function feasible(p){
    for(const o of slots){
       const x=abs(p.x-o.x)-p.rx-o.rx,z=abs(p.z-o.z)-p.rz-o.rz;
       if(max(x,z)<5.42)return false
    }
    return true
 }
 for(const p of list)if(feasible(p))slots.push(p);
 return {key,gross,voids,perim,free,units:slots.map(u=>[u.x,u.z,u.W,u.D,u.face,...(u.code?[u.code]:[])]),w,d,area:slots.reduce((s,p)=>s+p.W*p.D,0)}
}
module.exports=layout
