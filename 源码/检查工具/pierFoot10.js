(()=>{
 const A=Arteries10,bad=[],f=n=>Math.round(n*1000)/1000,by=new Map();
 let count=0,deep=0,worst=0;
 for(let [x,z,foot,head,id] of A.columns){
   const near=(walls.get(locKey(x,z))||blank).filter(r=>r.kind==='pier'&&hypot(r.x-x,r.z-z)<.062&&abs(r.bottom-foot)<.133).sort((a,b)=>b.w-a.w);
   if(!near.length)continue;
   const b=near[0];let low=1e3,high=-1e3;
   for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
     const X=x+b.w*b.c*i/4+b.d*b.s*j/4,Z=z-b.w*b.s*i/4+b.d*b.c*j/4,h=groundY(X,Z);
     low=min(low,h-foot);high=max(high,h-foot)
   }
   count++;if(head-foot>48)deep++;
   if(low<-.05){
      if(!by.has(id))by.set(id,[0,0]);
      const t=by.get(id);t[0]++;t[1]=min(t[1],f(low));
      bad.push([id,f(low),f(head-foot),f(x),f(z),f(foot),f(high)])
   }
 }
 if(count<300)bad.push(['coverage',count]);return {failed:bad.slice(0,9),count,deep,overhang:bad.length,by:[...by],worst:bad.sort((a,b)=>a[1]-b[1]).slice(0,15)}
})()
