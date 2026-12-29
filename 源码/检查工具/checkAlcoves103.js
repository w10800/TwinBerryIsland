(()=>{
 // Check coverage on every level, then flood-fill a shoulder-wide walking
 // grid from the lift. A successful point must win its local prompt as well.
 const out={failed:[],floors:0,stations:0,merchandise:0,screens:0,walkable:0,aisles:0,shortest:1e8};
 const fail=(...s)=>{if(out.failed.length<24)out.failed.push(s)};
 const all=bounds.filter(b=>b.x>-420&&b.x<-235&&b.z<-89&&b.z>-154);
 const pitch=.174,r=.302,shop=Shopfront10;
 for(const a of Arcade10.lots)for(const v of a.levels){
   out.floors++;
   const {w,d,x,z,y}=v,key=a.name+(v.n+1);
   const inside=q=>abs(q.x-x)<w/2&&abs(q.z-z)<d/2;
   const obstacles=all.filter(o=>o.bottom<y+1.822&&o.top>y+.035&&o.kind!=='slab'&&abs(o.x-x)<w/2+1.75&&abs(o.z-z)<d/2+1.75);
   const cloth=obstacles.filter(o=>/paperVeil103|clay103screen|sail103/.test(o.kind)&&o.top>y+1.6);
   let width=0;for(let o of cloth)width+=max(o.w,o.d)*2;
   out.shortest=min(out.shortest,width);out.screens+=cloth.length;
   if(width<6)fail('分隔长度',key,width);
   const cols=Math.ceil(w/pitch),rows=Math.ceil(d/pitch);
   const startX=x-(cols-1)*pitch/2,startZ=z-(rows-1)*pitch/2;
   const pad=new Uint8Array(cols*rows);
   for(let o of obstacles){
      const W=abs(o.c)*o.w+abs(o.s)*o.d+r+.065,D=abs(o.c)*o.d+abs(o.s)*o.w+r+.065;
      for(let i=max(0,Math.floor((o.x-W-startX)/pitch));i<cols&&startX+i*pitch<=o.x+W;i++)
       for(let j=max(0,Math.floor((o.z-D-startZ)/pitch));j<rows&&startZ+j*pitch<=o.z+D;j++)
        if(hit(o,startX+i*pitch,startZ+j*pitch,r))pad[j*cols+i]=1
   }
   const cell=(X,Z)=>Math.round((X-startX)/pitch)+Math.round((Z-startZ)/pitch)*cols;
   const queue=[cell(a.x,a.z-1.618)];
   if(pad[queue[0]])fail('电梯落点',key);
   pad[queue[0]]=2;
   for(let i=0;i<queue.length;i++){
      const k=queue[i];
      for(const h of [k-1,k+1,k-cols,k+cols]){
        if(h>=0&&h<pad.length&&!pad[h]&&abs(h%cols-k%cols)<=1){pad[h]=2;queue.push(h)}
      }
   }
   out.walkable+=queue.length;
   const reach=(X,Z,R,extra)=>{
     const tx=Math.round((X-startX)/pitch),tz=Math.round((Z-startZ)/pitch),n=Math.ceil(R/pitch);
     for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
       if(tx+i<0||tx+i>=cols||pad[(tz+j)*cols+tx+i]!==2)continue;
       const u=startX+(tx+i)*pitch,b=startZ+(tz+j)*pitch;
       if(hypot(X-u,Z-b)<R&&(!extra||extra(u,b)))return true
     }
     return false
   };
   const local=acts.filter(p=>inside(p)&&abs(p.y-y)<.05);
   for(const p of local){
      const ok=reach(p.x,p.z,.965*p.range,(X,Z)=>{
         const cost=hypot(X-p.x,Z-p.z)-(p.weight||0);
         return !local.some(b=>b!==p&&hypot(X-b.x,Z-b.z)<b.range&&hypot(X-b.x,Z-b.z)-(b.weight||0)<cost+.005)
      });
      if(!ok)fail('去设施',key,String(p.label),p.x,p.z);else out.stations++
   }
   for(const table of shop.tables.values())if(inside(table)&&abs(table.y-y)<.025){
      for(const p of shop.materialize(table)){
         const ok=reach(p.x+p.s*1.627,p.z+p.c*1.627,.62);
         if(!ok)fail('去货架',key,p.key,p.x,p.z);else out.merchandise++
      }
   }
   for(const s of [-1,1]){
     if(!reach(a.x+s*.713,a.z+1.131,.182))fail('双向通道',key,s);else out.aisles++
   }
 }
 if(out.floors!==85||out.aisles!==170||out.merchandise<489||out.stations<1047)fail('分区覆盖不足');
 return out
})()
