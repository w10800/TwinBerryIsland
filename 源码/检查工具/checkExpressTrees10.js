(()=>{
 // Supplemental read-only audit. Keep express10 and airport clearances as-is.
 const N=Nature10,E=Express10,H=9.704,failed=[],summary={trees:0,checks:0,poses:0,closest:999};
 const {min,max,hypot}=Math;
 N.forTrees(2298,137,461,(x,y,z,h)=>{
    if(x<1896||x>2716||z<102||z>167)return;
    const r=.417*h+1.1;
    const offset=x>=1984?z-134:hypot(x-1984,z-17)-117;
    const a=max(-6.186-offset,offset-9.911,x-2695.669);
    const b=max(2695.629-x,x-2703.708,z-143.931,80.037-z);
    const gap=min(a,b)-r;
    if(gap<0&&failed.length<12)failed.push(['crown',x,y,z,h,gap]);
    summary.closest=min(summary.closest,gap);summary.trees++;summary.checks++
 });
 for(let d=0;d<E.length;d+=.34){
    for(let offset of [0,-1.08,1.08]){
       const [x,y,z]=E.at(d,7.914+offset);
       if(x<1878)continue;
       const h=supportAt(x,z,H,.378);
       if((Math.abs(y-h)>.06||N.guard(x,z,h,.378,1.99))&&failed.length<12)
          failed.push(['greenway',x,y,z,h]);
       summary.poses++;summary.checks++
    }
 }
 if(!summary.trees||!summary.poses)failed.push(['no samples']);
 return {summary,failed}
})()
