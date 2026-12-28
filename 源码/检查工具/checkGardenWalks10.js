(()=>{
 // The entire way from each neighbourhood into the grove and back.
 // Test both directions, the outside shoulders and real scooter wheels.
 const out={failed:[],sites:0,walks:0,scooters:0,traces:0,metres:0,maxRise:0,maxEdge:0,parks:[]};
 const before={...P},mode=state.travel,peer=state.peer,seat=state.seat;
 const r=n=>+n.toFixed(4);
 if(mode||Trips.active||state.ride||state.joined)return {failed:['请在单机、空闲状态下运行']};
 const failures=new Map(),trace=(q,line,reverse,offset,move)=>{
    const points=reverse?line.slice().reverse():line;
    const pts=points.map(p=>[p.x+offset*p.nx,p.y,p.z+offset*p.nz]);
    const [x,y,z]=pts[0];
    state.travel='';place(x,z,Math.atan2(pts[1][0]-x,z-pts[1][2]),0,y);state.travel=move;
    const radius=move?.378:.266;
    for(let j=1;j<pts.length;j++){
       const [a,b,c]=pts[j-1],[u,v,w]=pts[j],span=hypot(u-a,w-c),n=Math.ceil(span/.124);
       if(span<.0001)continue;
       P.yaw=Math.atan2(u-a,c-w);
       for(let i=1;i<=n;i++){
          const dx=a+(u-a)*i/n,dz=c+(w-c)*i/n,expected=b+(v-b)*i/n;
          const last=P.y,ok=traverseGround(dx,dz);
          const hit=solidAtFoot(dx,dz,P.y,radius,bodyHeight+(move?.168:0),false);
          const step=abs(last-P.y),delta=abs(P.y-expected);
          out.traces++;out.maxRise=max(out.maxRise,step);out.maxEdge=max(out.maxEdge,delta);
          if(!ok||hit||!grounded||step>.162||delta>.178||hypot(P.x-dx,P.z-dz)>.006){
             const id=q.key+'/'+(move||'walk')+'/'+Number(reverse);
             if(!failures.has(id))failures.set(id,[id,offset,j,i,[dx,expected,dz,last,P.y].map(r),hit?.kind||hit||'',ok,grounded]);
             return
          }
       }
    }
    if(move)out.scooters++;else out.walks++
 };
 try{
   state.seat=0;state.peer=null;
   for(const q of Boroughs10.towns){
      const routes=q.ways10?.walks;
      if(!routes?.length)continue;
      if(routes.length!==3||routes[0].spur||!routes[1].spur||!routes[2].spur){
         out.failed.push(['入口不全',q.key]);continue
      }
      const [outer,left,right]=routes.map(t=>t.walk);
      if(!q.ways10.trail||q.ways10.trail.bench!==outer[30])out.failed.push(['缺长椅',q.key]);
      // Keep each lateral sample on the same side of the loop.
      const aisle=[...left,...outer.slice(1),...right.slice(0,-1).reverse().map(p=>({...p,nx:-p.nx,nz:-p.nz}))];
      let span=0;
      for(let i=1;i<aisle.length;i++)span+=hypot(aisle[i].x-aisle[i-1].x,aisle[i].z-aisle[i-1].z);
      out.metres+=span;out.parks.push([q.key,r(span)]);out.sites++;
      for(const reverse of [false,true])for(const offset of [0,.631,-.631])
        for(const move of ['','scooter'])trace(q,aisle,reverse,offset,move)
   }
 }finally{
   state.travel='';place(before.x,before.z,before.yaw,before.pitch,before.y);
   state.peer=peer;state.seat=seat;state.travel=mode
 }
 out.failed.push(...failures.values());out.maxRise=r(out.maxRise);out.maxEdge=r(out.maxEdge);out.metres=r(out.metres);
 return out
})()
