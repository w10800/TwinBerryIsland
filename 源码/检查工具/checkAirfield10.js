(()=>{
 // Keep real trees clear of the aircraft's horizontal footprint. The engine's
 // flight path is timed, including taxi, so a uniform step in time could miss
 // a fast approach. Interpolate in distance between the sampled clock times.
 const out={failed:[],samples:0,taxi:0,flying:0,checked:0,nearest:Infinity,minHigh:Infinity,trees:0};
 const ft=AirTour10,N=Nature10,A=AnchorPlants10;
 const grid=new Map(),key=(x,z)=>Math.floor(x/96)*1024+Math.floor(z/96);
 for(let i=0;i<A.used;i++){
    const q=A.sample(i);if(q.model>3)continue;
    const k=key(q.x,q.z);if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(q)
 }
 let p;
 const f=t=>+t.toFixed(3);
 const seen=new Set();
 const fail=(reason,...detail)=>{if(out.failed.length<10)out.failed.push([reason,...detail])};
 function check(x,y,z,h){
    const du=x-p.x,dv=z-p.z,along=du*sin(p.yaw)+dv*cos(p.yaw),
       across=du*cos(p.yaw)-dv*sin(p.yaw);
    const radius=.417*h+1.1;
    const gap=hypot(max(0,abs(along)-18.42),max(0,abs(across)-17.36))-radius;
    if(gap>22)return;
    out.checked++;
    const top=y+1.122*h+1.55,d=p.y-top;
    seen.add(Math.round(x*10)*1e6+Math.round(z*10));
    if(gap<0)out.minHigh=min(out.minHigh,d);
    if(d<0)out.nearest=min(out.nearest,gap);
    if(d<0&&gap<0)fail('树冠侵入飞行路径',f(x),f(z),f(p.x),f(p.z),f(d),f(gap))
 }
 for(let t=0;t<ft.duration;t+=.0375){
    const a=ft.pose(t),b=ft.pose(t+.0375);
    const n=Math.ceil(max(1,hypot(a.x-b.x,a.z-b.z)/2.53));
    for(let i=0;i<n;i++){
       p=ft.pose(t+.0375*i/n);
       out.samples++;
       if(!Number.isFinite(p.x+p.y+p.z+p.yaw))fail('航线坐标',t);
       if(p.altitude<.001)out.taxi++;else out.flying++;
       if(p.y>505)continue;
       N.forTrees(p.x,p.z,57,check);
       const k=key(p.x,p.z);
       for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
          const a=grid.get(k+u*1024+v);
          if(a)for(const r of a)check(r.x,r.y,r.z,r.h)
       }
    }
 }
 out.trees=seen.size;
 out.nearest=Number.isFinite(out.nearest)?f(out.nearest):null;
 out.minHigh=Number.isFinite(out.minHigh)?f(out.minHigh):null;
 return out
})()
