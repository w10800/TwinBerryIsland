(()=>{
 const initial={...P},start=state.started,peer=state.peer,seat=state.seat,now=state.time;
 const out={towns:0,blocks:0,wings:0,removed:0,shops:0,atriums:0,bridges:0,lifts:0,belts:0,landings:0,visits:0,steps:0,checks:0,failed:[],counts:{},report:[]};
 const fmt=n=>+n.toFixed(3),seen=new Set(),hash=a=>a.map(v=>typeof v==='number'?fmt(v):v);
 const check=(ok,reason,...context)=>{
   out.checks++;if(ok)return true;
   out.counts[reason]=(out.counts[reason]||0)+1;
   const sig=reason+context[0];
   if(out.failed.length<100&&!seen.has(sig)){out.failed.push(hash([reason,...context]));seen.add(sig)}
   return false
 };
 const walk=(a,b,tag,key,info)=>{
   const d=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.17);
   place(a.x,a.z,Math.atan2(b.x-a.x,a.z-b.z),0,a.y);
   for(let i=1;i<=n;i++){
     const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
     out.steps++;
     if(!traverseGround(x,z)||!grounded||hypot(P.x-x,P.z-z)>.029){
       const o=solidAtFoot(x,z,supportAt(x,z,P.y),.276,bodyHeight,false);
       return check(false,tag,key,info,x,z,P.y,o?.kind||o,o?.x,o?.z)
     }
   }
   return check(abs(P.y-b.y)<.222,tag+'标高',key,info,P.x,P.z,P.y,b.y)
 };
 const checkVisit=(p,tag,key,info)=>{
   const h=supportAt(p.x,p.z,p.y),o=solidAtFoot(p.x,p.z,p.y,.372,1.846,false);
   const a=Boroughs10.districtAt(p.x,p.z);
   return check(abs(p.y-h)<.12&&!o&&a?.key===key,tag,key,info,p.x,p.z,p.y,h,o?.kind||o,o?.x,o?.z)
 };
 const movers=['traffic','road','liner','greenway','coastRide','riverRide','guests'],held=movers.map(k=>partial9[k]);
 try{
   clearKeys();state.started=true;state.seat=0;state.peer=null;
   for(const id of movers)partial9[id]=null;
   for(const m of Galleria10.malls){
     const {q,wings,links,cores,cells,shops}=m,{key}=q;
     const inside=wings.reduce((n,w)=>n+w.holes.length,0);
     out.towns++;out.blocks+=cells.length;out.removed+=m.removed;
     out.report.push([key,m.title,cells.length,wings.length,inside,links.length,cores.length,shops.length,q.buildings.length]);
     check(cells.length>=16&&cells.length<=24&&m.connected&&links.some(b=>b.cross)&&cores.length>=2&&inside>=2,'布局',key);
     check(Object.keys(m.counts).length===8,'业态',key,Object.keys(m.counts));
     let drawn=0;
     Galleria10.map(q,()=>{},(points,width)=>{
       const c=links[drawn++],[[x,z],[u,v]]=points;
       check([x,z,u,v,width,c.t,c.b,c.l,c.r].every(Number.isFinite)&&
            abs(hypot(u-x,v-z)-(c.end-c.p))<.01&&abs((x+u)/2-c.x)+abs((z+v)/2-c.z)<.02,'天桥地图坐标',key,drawn)
     });
     check(drawn===links.length,'天桥地图漏画',key,drawn);
     GalleriaLife10.people(q,(id,x,z,u,v,opt)=>{
       if(opt.kind==='散步')check([x,z,u,v,opt.h].every(Number.isFinite)&&hypot(u-x,v-z)>0,'天桥行人路线',key);
       return {}
     },()=>({}));
     for(const s of [0,1]){
       const p=warpSite(m.id,s);
       if(check(p&&hypot(m.entry.x-p.x,m.entry.z-p.z)<2.5,'落点',key,s))checkVisit(p,'到达',key,s)
     }
     for(const c of cells){
       const g=c.core;if(!g)continue;
       check(c.rx>10&&c.rz>10,'地面尺寸',key,c.i,c.j);
       const f=g.p;
       walk(f.at(0,0,-(f.s?c.rx:c.rz)+.3),f.at(0,0,0),'地面街进入',key,[c.i,c.j]);
     }
     for(const o of wings){
       out.wings++;
       for(const h of o.holes){
         out.atriums++;
         const x=o.x+h.x,z=o.z+h.z;
         check(abs(surfaceAt(x,z,o.ys[2])-o.ys[1])<.1,'中庭贯通',key,o.index,x,z);
         check(Flight10.fit(x,o.ys[2]-.18,z),'中庭飞行',key,o.index,h.x,h.z);
         check(!Flight10.fit(x+h.path[0][0]-h.x,o.ys[2]+.17,z+h.path[0][1]-h.z),'护栏',key,o.index)
       }
       for(const c of o.flight?[...o.cores,o.flight]:o.cores){
         if(!c.court)out.lifts++;
         for(let n=0;n<(c.calls?.length||0);n++){
           const a=c.calls[n];
           checkVisit(a,'电梯',key,[o.index,c.num,n]);
           place(a.x,a.z,0,0,a.y);check(Boroughs10.forPlayer()===a,'电梯选层',key);
           walk(c.p.at(.26,a.y-o.G,0),a,'抵达电梯',key,[o.index,c.num,n])
         }
         if(!c.court)for(const e of c.belts){
           const guards=[[-2.35,0],[2.35,0]];
           if(e.floor+1===o.levels)guards.push([0,-7.8]);
           for(const [x,z] of guards){
              const p=e.at(x,e.rise,z);
              const rail=solidAtFoot(p.x,p.z,p.y,.081,1.19,false);
              check(rail?.kind==='rail'&&rail.top>=p.y+1.08,'扶梯洞口保护',key,o.index,c.num,e.floor,x,z)
           }
           out.landings++
         }
         for(const e of c.belts)for(const d of [-1,1]){
           out.belts++;
           const a=e.at(-1.14*d,d>0?0:e.rise,-9.65*d),b=e.at(-1.14*d,d>0?e.rise:0,9.65*d);
           walk(a,b,'扶梯步行',key,[o.index,c.num,e.floor,d]);
           const t=e.at(-1.14*d,d>0?0:e.rise,-8.127*d);
           place(t.x,t.z,0,0,t.y);clearKeys();
           // Drive the same carry used by seek, including both landings.
           for(let j=0;j<309;j++){
              state.time+=.046;seek(.046);
              if(!Galleria10.belt(P.x,P.y,P.z))break
           }
           check(grounded&&abs(P.y-b.y)<.1&&hypot(P.x-b.x,P.z-b.z)<1.07,'扶梯自动运行',key,[o.index,c.num,e.floor,d],P.x,P.z,P.y,b.x,b.z,b.y)
         }
       }
     }
     for(const c of links){
       out.bridges++;
       const pos=u=>({x:c.h?u:c.v,y:c.y,z:c.h?c.v:u});
       for(const d of [-1,1]){
         const a=pos(d>0?c.p-3.2:c.end+3.2),b=pos(d>0?c.end+3.2:c.p-3.2);
         walk(a,b,'连廊通行',key,[c.fromWing.index,c.toWing.index])
       }
     }
     for(const {ctx:f,shop:s,o,k} of shops){
       out.shops++;
       const [u,v]=s.stop,a=f.at(0,0,.93),b=f.at(u,0,v),c=f.at(s.other[0],0,s.other[1]);
       const id=f.id;
       checkVisit(a,'店门',key,id);checkVisit(b,'主柜',key,id);checkVisit(c,'侧席',key,id);
       if(walk(a,b,'进店',key,id)){
          const action=Boroughs10.forPlayer();
          if(check(String(action?.label).includes(s.name),'互动',key,id,s.name,action?.label))out.visits++
       }
     }
   }
 }finally{
   movers.forEach((id,j)=>partial9[id]=held[j]);
   state.started=start;state.seat=seat;state.peer=peer;state.time=now;
   place(initial.x,initial.z,initial.yaw,initial.pitch,initial.y);clearKeys()
 }
 return out
})()
