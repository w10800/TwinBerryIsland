(()=>{
 // No changes to time, player, geometry or active LOD. Measure the actual
 // incoming falls and pose representative moving triangles at 16 times.
 const M=Massif,mesh=M.cataract.children.find(o=>o.isMesh),g=mesh.geometry;
 const {position:p,detail10:d,course10:f}=g.attributes;
 const failed=[],inlets=[];
 for(const [i,r] of M.catchment11.streams.entries()){
   let low=1e5,dry=0,steps=0,slack=1e5;
   for(let t=i===2?23:6;t<[30,31,74][i];t+=.083){
     const a=r.at(t);
     low=Math.min(low,a.slope);
     for(const k of [-.35,0,.35]){
       const q=M.spot(a.s-k*a.r*r.v,a.k+k*a.r*r.u);
       const h=M.catchment11.waterAt(q.x,q.z),gap=h-M.height(q.x,q.z);
       if(gap<.01)dry++;
       slack=Math.min(slack,gap);steps++
     }
   }
   if(dry||low<.12)failed.push(['intake',i,dry,low]);
   inlets.push({i,low,slack,dry,steps})
 }
 const arr=new Float64Array(p.count*3);
 let samples=0,hits=0,low=1e4;
 const ramp=(a,b,v)=>{const q=Math.max(0,Math.min(1,(v-a)/(b-a)));return q*q*(3-2*q)};
 for(let step=0;step<16;step++){
    const clock=step*1.092;
    for(let i=0;i<p.count;i++){
      const id=d.getX(i);if(id<3||id>5)continue;
      const age=f.getX(i)-clock,k=f.getY(i),x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const t=d.getZ(i),end=1-.49*ramp(.91,1,d.getW(i));
      const amp=(.229+.108*t)*ramp(.028,2.116,t)*end;
      const a=Math.sin(.518*k+3.122*age)+.249*Math.sin(5.612*age+1.539*k);
      const b=.411*(Math.cos(3.517*age-.581*k)+.197*Math.sin(1.916*k-4.956*age));
      arr[3*i]=x+amp*(.915*a-.4034538*b);
      arr[3*i+2]=z+amp*(.4034538*a+.915*b);
      arr[3*i+1]=y+.041*(1-ramp(0,.612,t))*(.62*Math.sin(.413*x+.817*z-2.186*clock)+.38*Math.sin(.738*z-.964*x-1.153*clock))
    }
    for(let j=g.groups[1].start;j<g.index.count;j+=3){
      const a=g.index.array[j];if(d.getX(a)>5)continue;
      const b=g.index.array[j+1],c=g.index.array[j+2];
      for(let q=0;q<2;q++){
        const i=a*3,m=b*3,n=c*3;
        const x=q?(arr[i]+arr[m]+arr[n])/3:arr[i],
          z=q?(arr[i+2]+arr[m+2]+arr[n+2])/3:arr[i+2],
          y=q?(arr[i+1]+arr[m+1]+arr[n+1])/3:arr[i+1];
        const gap=y-M.height(x,z);
        low=Math.min(low,gap);if(gap<-.002)hits++;
        samples++
      }
    }
 }
 if(hits||!samples)failed.push(['jet',hits,samples]);
 const gardens=M.woodland.grove.userData.sprayGardens;
 if(!gardens)failed.push(['garden',gardens]);
 return JSON.stringify({inlets,gardens,samples,hits,low,failed})
})()
