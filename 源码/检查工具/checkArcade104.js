(()=>{
 'use strict';
 // A backtrack is not a circuit. Integrate integer ray crossings on a
 // connected walking graph; a non-zero fundamental cycle surrounds a well.
 const A=GalleriaArcade104,out={towns:0,wings:0,floors:0,upper:0,shops:0,newShops:0,clerks:0,entrances:0,
    events:0,pairs:0,cords:0,rings:0,nodes:0,steps:0,walks:0,runs:0,reverse:0,cross:0,initial:0,records:[],counts:{},failed:[]};
 const {abs,min,max,sin,cos,PI,floor,ceil,hypot}=Math;
 const hold=['traffic','road','liner','greenway','coastRide','riverRide','guests'],saved=hold.map(k=>partial9[k]);
 const p0={...P},st={peer:state.peer,seat:state.seat,travel:state.travel,boat:state.boat,started:state.started};
 let town='',wing='',floorK=0,tag='';
 const err=(what,...reason)=>{out.counts[what]=(out.counts[what]||0)+1;if(out.failed.length<90)out.failed.push([town,wing,floorK,what,tag,...reason])};
 const ok=(x,z,y,r=.378)=>abs(surfaceAt(x,z,y)-y)<.121&&!solidAtFoot(x,z,y,r,1.846,false);
 const walk=pts=>{
    const start=pts[0];place(start.x,start.z,0,-.04,start.y);
    for(let i=1;i<pts.length;i++){
       const a=pts[i-1],b=pts[i],n=ceil(hypot(a.x-b.x,a.z-b.z)/.156);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let j=1;j<=n;j++){
          const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;out.steps++;
          if(!traverseGround(x,z)||abs(P.y-b.y)>.105||!grounded||hypot(P.x-x,P.z-z)>.004){
             const h=solidAtFoot(x,z,b.y,.268,1.824,false);
             err('walk',+x.toFixed(3),+z.toFixed(3),h?.kind||String(h),h?.x,h?.z);return false
          }
       }
    }
    out.walks++;return true
 };
 function stalls(o,k,units){
    const unique=o.town.mall.shops;
    for(const f of units){
       const t=f.ctx,s=f.shop;tag=t.id;out.shops++;
       if(t.inner104)out.newShops++;
       const door=t.at(0,0,1.46),main=t.at(s.stop[0],0,s.stop[1]),other=t.at(s.other[0],0,s.other[1]);
       for(const p of [door,main,other])if(!ok(p.x,p.z,p.y))err('stand',p.x,p.z,p.y);
       const elbow=t.at(0,0,-2.103),corner=t.at(s.other[0],0,-2.103);
       for(const route of [[door,elbow,main],[door,elbow,corner,other]]){
          if(!walk(route))continue;
          const nearest=GalleriaDesign10.forPlayer(o.town);
          if(!nearest||!nearest.label.includes(s.name)||hypot(P.x-nearest.x,P.z-nearest.z)>.02)err('action',nearest?.label);
          else out.events++;
          if(!walk(route.reverse()))continue;
          out.reverse++
       }
       if(t.inner104){
          for(const hand of [-1,1]){
             const arr=[t.at(.69*hand,0,1.46),t.at(.69*hand,0,-2.103)];
             if(walk(arr)&&walk(arr.reverse()))out.pairs++
          }
          const p=t.at(s.w*.37,0,s.z-1.30);
          if(!ok(p.x,p.z,p.y,.39))err('staff',p.x,p.z);else out.clerks++;
          const K=unique.indexOf(f);if(K<o.town.mall.originalShops104)err('legacy',K)
       }
    }
 }
 function interior(o,k,units,record){
   const y=o.ys[k],X=o.l,Z=o.t;
   const step=.91,w=ceil(o.W/step),h=ceil(o.D/step),n=w*h;
   const xx=i=>X+step*(i%w+.5),zz=i=>Z+step*(floor(i/w)+.5),pos=i=>({x:xx(i),z:zz(i),y});
   const grid=new Uint8Array(n),prev=new Int32Array(n).fill(-1),order=new Int32Array(n),adj=new Uint8Array(n);
   const dx=[1,w,-1,-w];
   for(const f of units){
      const a=max(0,floor((f.x-f.rx-X)/step)),b=min(w-1,ceil((f.x+f.rx-X)/step));
      for(let j=max(0,floor((f.z-f.rz-Z)/step));j<min(h,ceil((f.z+f.rz-Z)/step));j++)
      for(let i=a;i<=b;i++){
         // Curved store rows in Qingchuan have oblique doors. Test the actual
         // oriented shop, not the axis-aligned box around its angled glazing.
         const t=f.ctx,u=xx(j*w+i)-t.x,v=zz(j*w+i)-t.z;
         if(abs(t.c*u-t.s*v)<t.W*.5+.11&&abs(t.s*u+t.c*v+t.D*.5)<t.D*.5+.11)grid[j*w+i]=2
      }
   }
   for(let i=0;i<n;i++){
      if(grid[i])continue;
      const x=xx(i),z=zz(i);
      if(!ok(x,z,y,.398))continue;
      grid[i]=1;out.nodes++;
      for(let a=2;a<4;a++){
         const j=i+dx[a];
         if(grid[j]!==1||a===2&&i%w===0)continue;
         if(!ok((x+xx(j))*.5,(z+zz(j))*.5,y,.398))continue;
         adj[i]|=1<<a;adj[j]|=1<<(a-2)
      }
   }
   function near(p,used=false){
      const a=floor((p.x-X)/step),b=floor((p.z-Z)/step);
      let best=1.75,win=-1;
      for(let j=max(0,b-2);j<=min(h-1,b+2);j++)for(let i=max(0,a-2);i<=min(w-1,a+2);i++){
         const r=i+w*j;if(grid[r]!==1||used&&prev[r]===-1)continue;
         const d=hypot(xx(r)-p.x,zz(r)-p.z);
         if(d<best&&ok((xx(r)+p.x)/2,(zz(r)+p.z)/2,y,.345)){best=d;win=r}
      }
      return win
   }
   const root=near(o.cores[0].calls[k]);if(root===-1){err('no-lobby');return}
   let size=1;order[0]=prev[root]=root;
   for(let l=0;l<size;l++){
      const i=order[l];
      for(let t=0;t<4;t++)if(adj[i]&(1<<t)){
         const j=i+dx[t];if(prev[j]!==-1)continue;
         prev[j]=i;order[size++]=j
      }
   }
   const seen=new Int32Array(n),depth=new Int32Array(n),wind=new Int16Array(n);
   const travel=i=>{const r=[pos(i)];while(prev[i]!==i){i=prev[i];r.push(pos(i))}return r};
   for(const f of units){
      const p=f.ctx.at(0,0,1.46),i=near(p,true);tag=f.ctx.id;
      if(i<0){err('door',p.x,p.z);continue}
      out.entrances++;
      if(f.ctx.inner104){
         const path=travel(i);path.unshift(p);
         if(walk(path)&&walk(path.reverse()))out.runs++
      }
   }
   for(const d of o.doors)if(d.floor+1===k){
      const x=d.side==='E'?o.rx-1.2:d.side==='W'?-o.rx+1.2:d.offset,z=d.side==='N'?-o.rz+1.2:d.side==='S'?o.rz-1.2:d.offset;
      const i=near({x:o.x+x,z:o.z+z},true);tag=d.side;
      if(i<0)err('skyway');else out.cross++
   }
   for(const [j,c] of o.holes.entries()){
      tag='court'+j;out.cords++;
      const x=o.x+c.x,z=o.z+c.z,cut=(i,t)=>xx(i)>x?(zz(i)<=z&&zz(t)>z?1:zz(i)>z&&zz(t)<=z?-1:0):0;
      // Prefer near-boundary closed paths to circuits of the entire floor.
      const seed=order[0];wind[seed]=0;depth[seed]=0;
      let score=1e6,match;
      for(let r=1;r<size;r++){
         const i=order[r],p=prev[i];wind[i]=wind[p]+cut(p,i);depth[i]=depth[p]+1;
      }
      for(let r=0;r<size;r++){
         const i=order[r];
         for(let t=0;t<2;t++)if(adj[i]&(1<<t)){
            const v=i+dx[t];
            if(prev[v]===i||prev[i]===v)continue;
            if(wind[i]+cut(i,v)===wind[v])continue;
            if(depth[i]+depth[v]<score){score=depth[i]+depth[v];match=[i,v]}
         }
      }
      if(!match){
         for(let r=0;r<size&&!match;r++){
            const i=order[r];for(let t=0;t<2;t++)if(adj[i]&(1<<t)){
               const v=i+dx[t];if(wind[i]+cut(i,v)!==wind[v]){match=[i,v];break}
            }
         }
      }
      if(!match){err('loop',x,z);continue}
      let [a,b]=match;const left=[a],right=[b];
      while(a!==b){if(depth[a]>=depth[b]){a=prev[a];left.push(a)}else{b=prev[b];right.push(b)}}
      const ids=left.concat(right.slice(0,-1).reverse(),left[0]);
      const winding=ids.slice(1).reduce((s,v,h)=>s+cut(ids[h],v),0);
      if(abs(winding)!==1){err('winding',winding);continue}
      const line=ids.map(pos);
      if(walk(line)&&walk(line.reverse())){out.rings++;record.loops.push({court:j,metres:+((line.length-1)*step).toFixed(2)})}
   }
 }
 try{
    state.peer=null;state.started=true;state.seat=0;state.travel='';state.boat=false;
    for(const k of hold)partial9[k]=null;
    for(const m of Galleria10.malls){
       town=m.q.key;out.towns++;out.initial+=m.originalShops104;
       const ids=new Set(),names=new Set();
       for(const f of m.shops){
          if(names.has(f.shop.name)||ids.has(f.ctx.id))err('duplicate',f.ctx.id,f.shop.name);
          ids.add(f.ctx.id);names.add(f.shop.name);
          for(const key of f.shop.brand.goods)if(!civicSpec.items[key])err('catalog',key)
       }
       for(const o of m.wings){
          wing=o.index;out.wings++;
          for(let k=0;k<=o.levels;k++){
             floorK=k+1;out.floors++;
             const units=o.shops.filter(f=>f.k===k);
             const a=units.filter(f=>f.ctx.inner104);
             const record={town,wing,floor:floorK,total:units.length,inner:a.length,loops:[],squareMetres:Math.round(a.reduce((s,u)=>s+u.ctx.W*u.ctx.D,0))};
             out.records.push(record);stalls(o,k,units);
             if(k){out.upper++;interior(o,k,units,record)}
          }
       }
    }
 }finally{hold.forEach((k,i)=>partial9[k]=saved[i]);place(p0.x,p0.z,p0.yaw,p0.pitch,p0.y);Object.assign(state,st)}
 return out
})()
