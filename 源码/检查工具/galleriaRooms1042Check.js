(()=>{
 // Offline QA. Start at the actual lift call, not the map pin. A* only
 // proposes routes. Each edge is then walked by the player in both directions.
 const home={...P},fields=['started','seat','travel','boat','peer','nearest','airborne'];
 const old=fields.map(k=>state[k]),suspended=['traffic','road','liner','greenway','coastRide','riverRide','guests'];
 const held=suspended.map(k=>partial9[k]);
 const out={malls:0,wings:0,floors:0,empty:[],routes:0,returned:0,actions:0,doorRuns:0,steps:0,nodes:0,failed:[],ids:[]};
 const {abs,min,max,hypot,round,ceil}=Math;
 const report=(a,reason,p)=>{out.failed.push([a.id,reason,p?.x,p?.z])};
 function run(a){
   const {o,k,p,door,spot}=a,y=p.y;
   const start=o.cores[0].calls[k];
   const clear=(x,z)=>abs(surfaceAt(x,z,y)-y)<.08&&!solidAtFoot(x,z,y,.38,1.864,false);
   const span=(a,b)=>{
      const n=ceil(hypot(b.x-a.x,b.z-a.z)/.314);
      for(let i=1;i<=n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
      return true
   };
   function route(step){
      const left=o.l+.34,top=o.t+.34;
      const w=ceil(o.W/step),d=ceil(o.D/step),n=w*d;
      const x=i=>left+(i%w)*step,z=i=>top+Math.floor(i/w)*step;
      const point=i=>({x:x(i),z:z(i)});
      const cost=new Float32Array(n),prev=new Int32Array(n),ready=new Uint8Array(n),heap=[];
      const h=i=>hypot(x(i)-door.x,z(i)-door.z);
      function push(i,b,v){
         prev[i]=b;cost[i]=v;
         const e={i,s:v+1.038*h(i)};
         let j=heap.length;
         while(j>0){const u=(j-1)>>1;if(heap[u].s<=e.s)break;heap[j]=heap[u];j=u}
         heap[j]=e
      }
      function pop(){
         const first=heap[0],last=heap.pop();
         if(heap.length){
            let j=0;
            for(;;){
               let v=2*j+1;if(v>=heap.length)break;
               if(v+1<heap.length&&heap[v+1].s<heap[v].s)v++;
               if(heap[v].s>=last.s)break;
               heap[j]=heap[v];j=v
            }
            heap[j]=last
         }
         return first.i
      }
      const base=round((start.x-left)/step)+w*round((start.z-top)/step);
      for(const i of [base,base-1,base+1,base-w,base+w])if(i>=0&&i<n&&span(start,point(i)))push(i,-1,.017+hypot(x(i)-start.x,z(i)-start.z));
      const moves=[1,-1,w,-w,w+1,w-1,-w+1,-w-1];
      while(heap.length){
         const i=pop();if(ready[i])continue;
         ready[i]=1;out.nodes++;
         if(h(i)<1.677&&span(point(i),door)){
            const path=[spot,door];
            for(let j=i;j>=0;j=prev[j])path.push(point(j));
            path.push(start);return path.reverse()
         }
         for(let j=0;j<8;j++){
            const b=i+moves[j];
            if(b<0||b>=n||ready[b]||abs(b%w-i%w)>1)continue;
            const c=cost[i]+(j<4?step:step*1.414214);
            if(cost[b]&&cost[b]<=c+.0004)continue;
            if(!clear(x(b),z(b))){ready[b]=1;continue}
            if(!span(point(i),point(b)))continue;
            push(b,i,c)
         }
      }
   }
   function walk(path){
      const t=path[0];place(t.x,t.z,-p.angle,0,y);
      if(!clear(t.x,t.z))return report(a,'起点受阻',t);
      for(let j=1;j<path.length;j++){
         const u=path[j-1],v=path[j],n=ceil(hypot(u.x-v.x,u.z-v.z)/.132);
         for(let i=1;i<=n;i++){
            const x=u.x+(v.x-u.x)*i/n,z=u.z+(v.z-u.z)*i/n;out.steps++;
            if(!traverseGround(x,z)||!grounded||abs(P.y-y)>.116||hypot(P.x-x,P.z-z)>.034)return report(a,'无法行走',{x,z})
         }
      }
      return true
   }
   const path=route(.955)||route(.529);
   if(!path)return report(a,'与梯厅未连通',door);
   if(!walk(path))return;
   out.routes++;
   if(GalleriaDesign10.forPlayer(o.town)!==a.offer||!Interaction10.street(a.offer))return report(a,'动作错配',spot);
   out.actions++;
   if(!walk(path.reverse()))return;
   out.returned++;
   for(const x of [-.52,0,.52]){
      const u=p.at(x,0,a.D+1.36),v=p.at(x,0,a.depth*(a.kind===5?.08:-.01));
      if(walk([u,v,u]))out.doorRuns++
   }
   out.ids.push(a.id)
 }
 try{
   clearKeys();state.started=true;state.seat=0;state.peer=null;state.boat=false;state.travel='';state.airborne=false;
   for(const key of suspended)partial9[key]=null;
   for(const m of Galleria10.malls){
      out.malls++;
      for(const o of m.wings){
         out.wings++;
         for(let k=0;k<=o.levels;k++){
            out.floors++;
            if(!o.shops.some(f=>f.k===k)&&!o.suites1042.some(a=>a.k===k))out.empty.push([m.id,o.index,k])
         }
         for(const a of o.suites1042)run(a)
      }
   }
 }finally{
   suspended.forEach((k,i)=>partial9[k]=held[i]);
   place(home.x,home.z,home.yaw,home.pitch,home.y);
   fields.forEach((k,i)=>state[k]=old[i]);clearKeys()
 }
 return out
})()
