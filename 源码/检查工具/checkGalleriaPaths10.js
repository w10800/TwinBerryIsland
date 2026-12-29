(()=>{
 // Flood one real upper floor at a time, from the lift lobby, with a
 // shoulder-wide capsule. Bridge exits and store thresholds are never
 // counted as reachable just because a map pin could teleport to them.
 const home={...P},save={seat:state.seat,peer:state.peer,travel:state.travel,boat:state.boat,started:state.started};
 const moving=['traffic','road','liner','greenway','coastRide','riverRide','guests'],held=moving.map(k=>partial9[k]);
 const out={floors:0,nodes:0,shops:0,links:0,actions:0,boardings:0,walks:0,steps:0,failed:[],counts:{}};
 const fail=(reason,o,k,...info)=>{
    if(out.failed.length<68)out.failed.push([reason,o.key,o.index,k,...info]);
    out.counts[reason]=(out.counts[reason]||0)+1
 };
 function floorPlan(o,k){
   const m=o.town.mall,y=o.ys[k],step=o.leaf?.51:1.02,left=o.l+.62,north=o.t+.62;
   const w=1+Math.floor((o.W-1.24)/step),d=1+Math.floor((o.D-1.24)/step),size=w*d;
   const from=new Int32Array(size),queue=new Int32Array(size);
   from.fill(-1);
   const px=i=>left+i%w*step,pz=i=>north+Math.floor(i/w)*step;
   // An occupied cell at this height is also checked by traverseGround
   // below. Dynamic actors and road vehicles are absent for the survey.
   const valid=(x,z)=>abs(surfaceAt(x,z,y)-y)<.08&&!solidAtFoot(x,z,y,.385,1.863,false);
   function closest(x,z,reach){
      const ix=Math.round((x-left)/step),iz=Math.round((z-north)/step);
      let win=-1,best=3.41;
      for(let j=max(iz-2,0);j<=min(iz+2,d-1);j++)
      for(let i=max(ix-2,0);i<=min(ix+2,w-1);i++){
         const key=j*w+i,gap=(px(key)-x)**2+(pz(key)-z)**2;
         if(gap>best||reach&&from[key]<0||!reach&&!valid(px(key),pz(key)))continue;
         best=gap;win=key
      }
      return win
   }
   const first=o.cores[0].calls[k];
   const start=closest(first.x,first.z,false);
   if(start<0){fail('无法从电梯出发',o,k);return}
   let n=1;
   queue[0]=start;from[start]=start;
   for(let j=0;j<n;j++){
      const a=queue[j];
      for(const b of [a-1,a+1,a+w,a-w]){
        if(b<0||b>=size||from[b]!==-1||abs(a%w-b%w)>1)continue;
        const x=px(b),z=pz(b);
        if(!valid(x,z)){from[b]=-2;continue}
        if(!valid((x+px(a))/2,(z+pz(a))/2))continue;
        queue[n++]=b;from[b]=a
      }
   }
   out.nodes+=n;out.floors++;
   function path(id,point,walk=false){
      let i=closest(point.x,point.z,true);
      if(i<0){
        fail('未连通',o,k,id,point.x,point.z);return
      }
      if(!walk)return;
      const path=[i];while(i!==start){i=from[i];path.push(i)}
      place(px(start),pz(start),0,0,y);
      for(let j=path.length-1;j>0;j--){
        const a=path[j],b=path[j-1];
        for(let s=1;s<=7;s++){
           const x=px(a)+(px(b)-px(a))*s/7,z=pz(a)+(pz(b)-pz(a))*s/7;
           out.steps++;
           if(!traverseGround(x,z)||!grounded||abs(P.y-y)>.117||hypot(P.x-x,P.z-z)>.044){
              const h=solidAtFoot(x,z,y,.27,bodyHeight,false);
              fail('行走受阻',o,k,id,x,z,h?.kind||h,h?.x,h?.z);return
           }
        }
      }
      out.walks++
   }
   for(const c of o.cores)path('电梯 '+c.num,c.calls[k],c.num>1);
   for(const f of o.shops)if(f.k===k){path(f.shop.name,f.ctx.at(0,0,1.46));out.shops++}
   for(const e of m.events)if(abs(e.y-y)<.01&&abs(e.x-o.x)<o.rx&&abs(e.z-o.z)<o.rz){
      path(e.label,e);out.actions++
   }
   for(const b of o.doors)if(b.floor+1===k){
      const x=b.side==='E'?o.rx-1.2:b.side==='W'?-o.rx+1.2:b.offset;
      const z=b.side==='N'?-o.rz+1.2:b.side==='S'?o.rz-1.2:b.offset;
      path('天桥 '+b.side,{x:o.x+x,z:o.z+z},true);out.links++
   }
   for(const c of (o.flight?[...o.cores,o.flight]:o.cores))for(const e of c.belts){
      if(e.floor!==k&&e.floor+1!==k)continue;
      const d=e.floor===k?1:-1;
      path('扶梯 '+e.number+' '+d,e.at(-1.14*d,0,-8.78*d));out.boardings++
   }
 }
 try{
   clearKeys();state.started=true;state.seat=0;state.peer=null;state.travel='';state.boat=false;
   for(const id of moving)partial9[id]=null;
   for(const m of Galleria10.malls)for(const o of m.wings)for(let k=1;k<o.ys.length;k++)floorPlan(o,k)
 }finally{
   moving.forEach((id,j)=>partial9[id]=held[j]);place(home.x,home.z,home.yaw,home.pitch,home.y);
   Object.assign(state,save);clearKeys()
 }
 return out
})()
