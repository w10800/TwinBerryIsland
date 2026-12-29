(()=>{
 // M1 · T-intersection check. Run after the scene and the physical
 // grid are complete, before the first normal game tick.
 if(Trips.active)return {failed:['检查前请结束当前乘坐或游玩']};
 const Vbus=PassRoad10,A=Vbus.alignment,M=CoastLink100.routes.find(r=>r.key==='west'),R=M.rows;
 const begin={...P},seat=state.seat,peer=state.peer,oldTime=state.time,eye=cam.position.clone(),soundOn=sound.enabled;
 const navigation=state.nav,joined=state.joined,ages=Vbus.buses.map(o=>o.p.age);
 const report={failed:[],endpoints:[],rides:[],steps:0,wheels:0,ticks:0};
 const f=n=>Math.round(n*1e3)/1e3,fp=p=>[p.x,p.y,p.z].map(f);
 const issue=(...a)=>{if(report.failed.length<26)report.failed.push(a)};
 const L=(a,b,u)=>a+(b-a)*u,delta=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const step=(a,b,k)=>({x:L(a.x,b.x,k),y:L(a.y,b.y,k),z:L(a.z,b.z,k)});
 const norm=(a,b)=>{const len=delta(a,b);return {x:(b.x-a.x)/len,z:(b.z-a.z)/len}};
 const cross=(a,b)=>a.x*b.z-b.x*a.z;
 const offset=(p,t,k)=>({x:p.x+t.x*k,z:p.z+t.z*k,y:p.y});
 // The main road is 2 + 2 × 6 × 3.25 m between kerbs, with a 3.5 m
 // walking margin on each side. Test the design independently of the mesh.
 const half=24,kerbAt=20.5,walkAt=22.15,opening=6;
 const laneCentres=Array.from({length:6},(_,i)=>1+3.25*(i+.5));
 const clearBus=()=>{cam.position.set(0,4,0);place(0,-24,0,0,1.822);Vbus.tick(state.time,0)};
 function align(label){
   const join=A[label],mid=R[join.i],sign=label==='west'?1:-1;
   const root=A.at(sign>0?0:A.length);
   const U=-mid.u,V=-mid.v;
   const from=(x,z)=>[(x-mid.x)*mid.dx+(z-mid.z)*mid.dz,(x-mid.x)*U+(z-mid.z)*V];
   const to=(s,w)=>({x:mid.x+s*mid.dx+w*U,z:mid.z+s*mid.dz+w*V,y:mid.h});
   const [x0,d0]=from(root.x,root.z);
   const at=(s,b=0)=>{
     let i=join.i,d=s+mid.d;
     while(d>R[i+1].d)i++;
     while(d<R[i].d)i--;
     const p=R[i],q=R[i+1],u=(d-p.d)/(q.d-p.d);
     return {x:L(p.x-b*p.u,q.x-b*q.u,u),z:L(p.z-b*p.v,q.z-b*q.v,u),y:L(p.h,q.h,u)}
   };
   const spur=(d,k=0)=>A.at(sign>0?d:A.length-d,k*sign);
   const out={name:label,origin:fp({...mid,y:mid.h}),offset:[f(x0),f(d0)],lanes:[],walks:[],scooter:[]};
   report.endpoints.push(out);
   if(abs(x0)>.18||abs(d0-half)>.135)issue(label,'支路起点',x0,d0);
   return {label,mid,sign,at,spur,target:to,from,d0,out}
 }
 // The positive transverse position b points towards the mountain pass.
 // On either end of M1, a positive v points right on the departing branch.
 // Sample the rendered triangles too. A collision-only test cannot tell
 // whether a continuous strip of sidewalk still crosses a branch.
 function pavement(j){
   const bins=new Map(),triangleKinds=new Map(),v=new T.Vector3(),colour=new T.Color();
   const B=4,index=(a,b)=>Math.floor(a/B)*64+Math.floor(b/B);
   // Include the end of the actual branch deck, now 24 m beyond
   // the main axis at its start. Keep the old 43 m search on all sides
   // and widen it for the surveyed rail, including the bent east exit.
   const tie=Vbus.tieIns[j.sign===1?0:1];
   const extent=max(43,half+tie.finish+4,...[-1,1].flatMap(k=>
      tie.rails[k].map(p=>abs(j.from(p.x,p.z)[1])+2)));
   const back=max(17,half+2),range=max(67,hypot(43,extent)+1);
   const apron={triangles:0,steep:0,peak:0};
   let total=0,verts=0;
   for(let root of [Mroot,Vbus.road]){
     root.updateWorldMatrix(true,true);
     root.traverse(o=>{
       if(!o.isMesh||o.isInstancedMesh||!o.geometry?.attributes?.position)return;
       const g=o.geometry,ix=g.index?.array,P=g.attributes.position,C=g.attributes.color;
       if(!g.boundingSphere)g.computeBoundingSphere();
       const sphere=g.boundingSphere;
       v.copy(sphere.center).applyMatrix4(o.matrixWorld);
       if(hypot(v.x-j.mid.x,v.z-j.mid.z)>sphere.radius*o.matrixWorld.getMaxScaleOnAxis()+range)return;
       const src=o.material?.name||o.name,tag=o.parent?.name||'';
       const count=P.count,n=ix?ix.length:count;
       const rows=new Array(count);
       function read(i){
          if(rows[i])return rows[i];
          v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);verts++;
          const [s,w]=j.from(v.x,v.z);return rows[i]={s,w,y:v.y}
       }
       for(let k=0;k<n;k+=3){
          const ia=ix?ix[k]:k,ib=ix?ix[k+1]:k+1,ic=ix?ix[k+2]:k+2;
          const a=read(ia),b=read(ib),c=read(ic);
          const l=min(a.s,b.s,c.s),r=max(a.s,b.s,c.s),m=min(a.w,b.w,c.w),t=max(a.w,b.w,c.w);
          if(r< -43||l>43||m>extent||t< -back||min(a.y,b.y,c.y)>j.mid.h+9||max(a.y,b.y,c.y)<j.mid.h-9)continue;
          const x=b.s-a.s,z=b.w-a.w,y=b.y-a.y,X=c.s-a.s,Z=c.w-a.w,Y=c.y-a.y;
          const denom=x*Z-X*z;
          // Grade is a property of the actual pavement, even for
          // slivers subsequently excluded by the vertical-face filter.
          if(o.material===CoastLink100.asphalt&&tag.startsWith('西峡景观线 · ')&&abs(denom)>1e-7){
             const slope=hypot(y*Z-Y*z,x*Y-X*y)/abs(denom);
             apron.triangles++;apron.peak=max(apron.peak,slope);
             if(slope>.42)apron.steep++
          }
          if(abs(denom)<.0015||abs(y*Z-Y*z)>.42*abs(denom)||abs(x*Y-X*y)>.42*abs(denom))continue;
          const tint=C?colour.fromBufferAttribute(C,ia).getHexString():'';
          const key=tag+' / '+src+' / '+tint;
          triangleKinds.set(key,(triangleKinds.get(key)||0)+1);
          const h={s:a.s,w:a.w,lo:a.y,x,z,y,X,Z,Y,det:1/denom,l,r,m,t,key,src,tint,
             paving:o.material===R8.travertine,kind:tag};
          for(let i=Math.floor(l/B);i<=Math.floor(r/B);i++)for(let q=Math.floor(m/B);q<=Math.floor(t/B);q++){
             const id=i*64+q;let row=bins.get(id);if(!row)bins.set(id,row=[]);row.push(h)
          }
          total++
       }
     })
   }
   function probe(x,z,y,radius=.15){
      const [s,w]=j.from(x,z),all=[];
      for(let a of bins.get(index(s,w))||[]){
         if(s<a.l-.00011||s>a.r+.00011||w<a.m-.00011||w>a.t+.00011)continue;
         const t=s-a.s,u=w-a.w,h=(t*a.Z-u*a.X)*a.det,k=(u*a.x-t*a.z)*a.det;
         if(h<-.00006||k<-.00006||h+k>1.00006)continue;
         const level=a.lo+h*a.y+k*a.Y;
         if(abs(level-y)<radius)all.push({a,level})
      }
      return all
   }
   if(!apron.triangles||apron.steep)issue(j.label,'转角路面局部坡度',apron);
   apron.peak=f(apron.peak);j.out.apron=apron;
   return {probe,triangleKinds,total,verts}
 }
 const Mroot=CoastLink100.root;
 function visual(j){
   const mesh=pavement(j),summary={samples:0,gap:0,high:0,kerb:0,green:0,yellow:0,oldEdge:0,depth:0};
   const once=new Set();
   function bad(reason,p){
      if(once.has(reason))return;
      once.add(reason);issue(j.label,reason,fp(p))
   }
   // Positions cover both driving directions plus the clear width of
   // their mirrors. A raised kerb would be physically small enough for a
   // pedestrian, so also inspect what is drawn on every part of the T.
   for(let v of [-5.631,-4.671,-3.45,-2.85,-.93,0,.93,2.85,3.45,4.671,5.631]){
      for(let w=.21;w<=j.d0+4.29;w+=.247){
         const p=j.target(v,w);p.y=surfaceAt(p.x,p.z,j.mid.h+1.574);
         summary.samples++;
         const rows=mesh.probe(p.x,p.z,p.y,.281);
         if(!rows.length){summary.gap++;bad('路口缺失可见铺装',p);continue}
         const base=min(...rows.map(a=>abs(p.y-a.level)));
         summary.depth=max(summary.depth,base);
         if(base>.075){summary.high++;bad('可见桥面未贴合脚面',p)}
         if(rows.some(v=>v.a.paving&&v.a.kind.startsWith('西峡景观线'))){
            summary.kerb++;bad('主路人行道压住转弯车道',p)
         }
         if(rows.some(v=>v.a.tint==='3e827d'&&v.a.kind.startsWith('西峡景观线'))){
            summary.green++;bad('原慢行带穿过开口',p)
         }
         if(w<.316&&rows.some(v=>v.a.tint==='e0b159')){summary.yellow++;bad('主路中心黄线未停',p)}
         if(w>5.87&&w<6.56&&rows.some(v=>v.a.tint==='f6ebcc'&&v.a.kind==='西峡景观线 · 细部')){
            summary.oldEdge++;bad('原白边线压过路口',p)
         }
      }
   }
   for(let s of [-4.762,-3.021,-1.179,.037,1.451,2.945,4.772]){
      for(let b of [.159,-.159,6.244,6.302]){
         const v=j.at(s,b);
         const entries=mesh.probe(v.x,v.z,v.y,.146).filter(q=>q.a.kind==='西峡景观线 · 细部');
         if(abs(b)<.21&&entries.some(o=>o.a.tint==='e0b159')){
           summary.yellow++;bad('主路中心黄线未停',v)
         }
         if(b>6&&entries.some(o=>o.a.tint==='f6ebcc')){
           summary.oldEdge++;bad('原白边线压过路口',v)
         }
      }
   }
   // Probe the current, inlaid paint as well as the legacy detail mesh.
   // The facing white edge must end at the opening. Check its continuation
   // outside both ends so that a change of material cannot vacuously pass.
   const island={flat:0,raised:0,edge:0,peak:0};
   const station=u=>{
      const a=A[j.label].i+u,i=Math.floor(a);
      return L(R[i].d,R[i+1].d,a-i)-j.mid.d
   };
   for(const k of [-1,1]){
      for(const u of [.17,1.52,2.7,3.8,4.9,5.8,6.3,7.2]){
         const p=j.at(station(k*u),20.278),h=CoastLink100.surface(p.x,p.z,p.y+.25);
         const hits=mesh.probe(p.x,p.z,h,.091).filter(q=>q.a.kind===M.name);
         if(!hits.length||hits.some(q=>q.a.tint==='f6ebcc')!==(u>opening)){
            summary.oldEdge++;bad('主路实线开口位置',p)
         }
         island.edge++
      }
      // Each zebra, the stop bar and the path to it must be flush.
      // Beyond the ramp, test both kerb stones and the complete turf height.
      for(const u of [.5,5.9,6.61,7.145,7.68,8.39,8.98,13.4]){
         for(const w of [-.86,-.6,0,.6,.86]){
            const p=j.at(station(k*u),w),base=CoastLink100.surface(p.x,p.z,p.y+.25);
            const h=surfaceAt(p.x,p.z,p.y+.25),target=base+(u<9?0:abs(w)>.716?.122:.153);
            const hits=mesh.probe(p.x,p.z,target,.211).filter(q=>q.a.kind===M.name);
            const e=max(abs(h-target),...hits.map(q=>abs(q.level-target)));
            if(!hits.length||!Number.isFinite(e)||e>.001)bad(u<9?'过街中分带未放平':'中分带未接地',p);
            island.peak=max(island.peak,e);island[u<9?'flat':'raised']++
         }
      }
   }
   island.peak=Math.round(island.peak*1e6)/1e6;j.out.island=island;
   summary.depth=f(summary.depth);
   j.out.render=summary;
   return mesh
 }
 function trunkSample(j){
   const {mid,at,spur}=j,blocked=[];
   let low=1e5,samples=0;
   Nature10.forTrees(mid.x,mid.z,56,(x,y,z,h,k,u)=>{
      const [s,w]=j.from(x,z),level=surfaceAt(x,z,mid.h+6);
      if(abs(s)>33||w< -half||w>half+34)return;
      if(level<y+.153||level>y+1.027*h) return;
      samples++;
      for(let i=-33;i<=33;i+=1.33)low=min(low,hypot((x-at(i).x),(z-at(i).z))-half);
      for(let i=0;i<=34;i+=1.22)low=min(low,hypot((x-spur(i).x),(z-spur(i).z))-9.1);
      if(level>y+.3&&Nature10.guard(x,z,level+.029,.266,1.872))blocked.push([f(x),f(z),f(level-y)])
   });
   if(blocked.length)issue(j.label,'占道树干',blocked.slice(0,2));
   j.out.tree={samples,clearance:low>9e4?null:f(low)}
 }
 function access(j){
   const q=Vbus.tieIns[j.sign>0?0:1],k=A[j.label].i,line=[];
   if(j.sign>0){
      for(let p=k-12;p<k-6;p++)line.push(j.at(R[p].d-R[k].d,walkAt));
      line.push(...q.walks[-1],j.spur(28,6.31))
   }else{
      for(let p=k+12;p>k+6;p--)line.push(j.at(R[p].d-R[k].d,walkAt));
      const x=q.crossing[1],i=q.walks[1].findIndex(a=>delta(a,x)<.015);
      if(i<0)issue(j.label,'人行横道未接上步行线');
      line.push(...q.walks[1].slice(0,i),...q.crossing.slice().reverse(),...q.walks[-1].slice(i+1),j.spur(28,6.319))
   }
   return line
 }
 // Do not reset the avatar between reaching the stop and boarding.
 // The coach itself turns around beyond the junction, not on the trunk.
 function passenger(j,entrance){
   const from=j.sign===1?0:2,to=2-from;
   const s=Vbus.stations[from],goal=Vbus.stations[to];
   let end=0,miss=Infinity;
   for(let d=0;d<112;d+=.12){
      const gap=delta(j.spur(d,6.615),s);
      if(gap<miss){end=d;miss=gap}
   }
   if(miss>.334)issue(j.label,'站位偏离引道',f(miss),fp(s));
   const walk=entrance.slice();
   for(let d=29;d<end-1;d+=1.07)walk.push(j.spur(d,6.319));
   walk.push(s);
   clearBus();trace(j,'主路步行到站',walk,'');
   if(delta(P,s)>.129||abs(P.y-s.y)>.19){
      issue(j.label,'无法接驳',fp(P),fp(s));return
   }
   const t=state.time;
   state.seat=from?1:0;cam.position.set(P.x,P.y+1.633,P.z);Vbus.tick(t,0);
   const session=Vbus.board(from,to);
   if(!session||Trips.active?.kind!==Vbus.kind){issue(j.label,'不能登车',from,to);return}
   Trips.press('KeyF');
   const phases=new Set(),hops=new Set();
   let n=0,peak=0,step=0,under=0,doors=0;
   for(;n<1381&&Trips.active;n++){
      const dx=P.x,dz=P.z,y=P.y;
      state.time+=.122;Trips.tick(.122);
      cam.position.set(P.x,P.y+1.647,P.z);
      Vbus.tick(state.time,.122);
      const leg=session.passRoad,v=leg.bus.p;
      phases.add(leg.phase);
      step=max(step,hypot(P.x-dx,P.z-dz,P.y-y));
      if(leg.phase!==2)continue;
      peak=max(peak,v.speed);hops.add(v.leg);
      if(Vbus.below(v.x,v.z,v.y+1.5))under++;
      if(v.door>.811)doors++;
   }
   if(Trips.active){issue(j.label,'班车超时',n);Trips.leave(true)}
   if(delta(goal,P)>2.213||abs(goal.y-P.y)>.181||!phases.has(2)||hops.size<2||under<110||doors<4||peak<16||step>5.81)
      issue(j.label,'行程',fp(goal),fp(P),[...hops],under,doors,f(peak),f(step));
   if(solidAtFoot(P.x,P.z,P.y,.27,1.824,false))issue(j.label,'抵达站被占',fp(P));
   report.rides.push({from,to,frames:n,elapsed:f(state.time-t),legs:[...hops],speed:f(peak),maxStep:f(step),inTunnel:under,doorFrames:doors});
   clearBus();trace(j,'从站台返回主路',walk.slice().reverse(),'')
 }
 function spine(){
   const tracks=[];
   for(let sign of [-1,1]){
     // The real track and sidewalk must be continuous beyond the short
     // turning apron, through both portals and over every suspended span.
     for(let side of [3.4,6.11]){
       const n=Math.ceil(A.length/.169),offset=side*sign,p=A.at(sign>0?0:A.length,offset);
       place(p.x,p.z,p.yaw,0,surfaceAt(p.x,p.z,p.y+.57));state.travel='scooter';
       let peak=0,i=1;
       for(;i<=n;i++){
           const d=A.length*(sign>0?i/n:1-i/n),q=A.at(d,offset),h=P.y;
           P.yaw=Math.atan2(q.x-P.x,P.z-q.z);
           report.steps++;
           if(!traverseGround(q.x,q.z)||delta(P,q)>.062||abs(P.y-q.y)>.599){
              issue('北岭公路','双向骑行',sign,side,f(d),fp(q),fp(P));break
           }
           peak=max(peak,abs(P.y-h))
       }
       tracks.push([offset,i-1,f(peak)])
     }
   }
   report.road=tracks
 }
 function passage(j){
   let checked=0,minHeight=1e6,minPier=1e6,minWater=1e6;
   const id=j.mid;
   const under=report.ferry=[];
   for(let code of [1,2,11]){
      const r=Ferry10.route(code);
      let count=0,edge=1e5;
      for(let d=0;d<=r.length;d+=1.262){
         const p=r.at(d);
         if(abs(p.z-id.z)>67||abs(p.x-id.x)>73)continue;
         let skin=Skins10.underside(p.x,p.z,.211,1.785,1000);
         minHeight=min(minHeight,skin);edge=min(edge,abs(p.x-id.x));
         for(let [x,z] of Vbus.piers)minPier=min(minPier,hypot(x-p.x,z-p.z));
         for(let [x,z] of CoastLink100.piers)minPier=min(minPier,hypot(x-p.x,z-p.z));
         const a=r.yaw(d),s=sin(a),c=cos(a);count++;
         for(let k of [-1.973,0,1.973])for(let u of [-4.189,0,4.189]){
            const x=p.x+u*s+k*c,z=p.z-u*c+k*s;
            const sea=max(groundY(x,z),Massif.height(x,z));
            minWater=min(minWater,-sea);checked++;
            if(sea>-.113||Skins10.overlaps(x,z,-.612,3.68,.31)){
               issue('海门','快艇航道',code,f(x),f(z),f(sea));break
            }
            for(let b of walls.get(locKey(x,z))||blank){
               if(b.top<-.681||!hit(b,x,z,.369))continue;
               minHeight=min(minHeight,b.bottom);
               if(b.bottom<4.194)issue('海门','快艇相交',code,b.kind,f(x),f(z),f(b.x),f(b.z))
            }
         }
      }
      under.push([code,count,f(edge)]);
      if(count<70)issue('海门','航道复核缺失',code,count)
   }
   report.water={checked,minPier:f(minPier),water:f(minWater),ceiling:minHeight>999?null:f(minHeight)};
   if(minPier<7.91||minHeight<5.51)issue('海门','桥下净空',f(minPier),f(minHeight))
 }
 // Steering only through keyboard yaw and throttle. The movement solver
 // chooses every intermediate position and support height, including the
 // short connector between the two independent roadway meshes.
 function driven(j,key,path){
   const at=path[0],end=path.at(-1),dist=[0];
   for(let i=1;i<path.length;i++)dist.push(dist.at(-1)+delta(path[i-1],path[i]));
   const total=dist.at(-1);
   function along(d){
      d=clamp(d,0,total);let a=0,b=dist.length-1;
      while(b-a>1){const m=(a+b)>>1;if(d<dist[m])b=m;else a=m}
      return step(path[a],path[b],(d-dist[a])/(dist[b]-dist[a]))
   }
   const dt=.037;
   clearKeys();place(at.x,at.z,0,0,surfaceAt(at.x,at.z,at.y+1.679));state.travel='scooter';
   let d=0,peak=0,swing=0,stopped=0,frames=0,worst=0;
   while(d<total-.39&&frames++<310){
      const p=along(d+3.597);
      P.yaw=Math.atan2(p.x-P.x,P.z-p.z);
      keys.add('KeyW');
      if(d<9||total-d<12)keys.add('ShiftLeft');else keys.delete('ShiftLeft');
      const old=P.y;
      state.time+=dt;seek(dt);report.ticks++;
      let lo=max(0,d-.287),hi=min(total,d+1.693);
      for(let n=0;n<15;n++){
         const i=(lo*2+hi)/3,k=(hi*2+lo)/3;
         if(delta(along(i),P)<delta(along(k),P))hi=k;else lo=i
      }
      d=(lo+hi)/2;
      swing=max(swing,delta(P,along(d)));peak=max(peak,state.speed);worst=max(worst,abs(P.y-old));
      stopped=state.speed<1.83?stopped+1:0;
      if(swing>1.216||stopped>7||state.travel!=='scooter'||worst>.263||!grounded)break
   }
   const miss=delta(end,P);
   if(miss>.907||d<total-.975||peak<19.872||swing>1.216||worst>.263||state.travel!=='scooter')
      issue(j.label,'连续键控',key,fp(P),f(miss),f(peak),f(swing),f(worst));
   clearKeys();j.out.scooter.push([key,frames,f(d),f(peak),f(swing),f(worst)])
 }
 function terminal(j){
   let poses=0,gap=0,maxLift=0,closest=1e6,some=null,active=0;
   const p={};
   for(let t=0;t<Vbus.cycle;t+=.067){
      Vbus.sample(t,p);
      if(delta(p,j.mid)>103)continue;
      poses++;
      closest=min(closest,delta(p,j.mid));
      for(let d of [-3.5,-2.019,0,2.019,3.5])for(let u of [-1.222,0,1.222]){
         const x=p.x+d*p.s+u*p.c,z=p.z-d*p.c+u*p.s,y=p.y+d*sin(p.pitch);
         const h=surfaceAt(x,z,y+.3),o=solidAtFoot(x,z,y+.192,.166,3.139,false);
         const e=abs(h-y);
         gap=max(gap,e);
         if(abs(d)<2.02)maxLift=max(maxLift,e);
         if(!some&&(e>.227||o))some=[p.leg,f(t),f(x),f(y),f(z),f(h),o?.kind||o];
         active++
      }
   }
   if(some||gap>.214||maxLift>.126||poses<100)issue(j.label,'M1 的站前回转',f(gap),f(maxLift),some);
   j.out.fleet={poses,active,closest:f(closest),maxLift:f(maxLift),gap:f(gap)}
 }
 // Follow the actual upper surface outward. A rail must guard every
 // elevated lip, even between rows where a corner return meets a span.
 function guards(j){
   const g={samples:0,lips:0,maxDrop:0,unprotected:0};
   const tested=[],types=new Set();
   const check=(name,fn,lo,hi)=>{
      const q=fn(lo);
      q.y=surfaceAt(q.x,q.z,q.y+1.368);
      let p=q;
      for(let t=lo+.184;t<hi;t+=.184){
         const a=fn(t);
         g.samples++;
         a.y=surfaceAt(a.x,a.z,p.y+.263);
         if(p.y-a.y>.483){
            const drop=p.y-a.y;
            if(drop<1.59)return;
            g.lips++;g.maxDrop=max(g.maxDrop,drop);
            const fence=(walls.get(locKey(p.x,p.z))||blank).find(w=>
               w.bottom<p.y+.764&&w.top>p.y+.837&&hit(w,p.x,p.z,.387)&&
               !['lamp','post','streetlight','trunk','pier','rock','sign','slab'].includes(w.kind));
            if(fence)types.add(fence.kind);
            else{
              g.unprotected++;
              if(tested.length<4)tested.push([name,fp(p),f(drop)])
            }
            return
         }
         p=a
      }
   };
   for(let k of [-1,1]){
      for(let i=-76;i<=76;i++){
         const s=i*.422;
         if(k>0&&abs(s)<19)continue;
         check('干道 '+f(s),w=>j.at(s,k*w),6.88,half+3.5)
      }
      for(let d=6.613;d<=33;d+=.392)check('引道 '+f(d),v=>j.spur(d,k*v),5.692,16.75);
      for(let i=0;i<=43;i++){
         const a=.247+i*1.032/43;
         check('转角 '+f(a),v=>j.target(k*(6.393+cos(a)*v),6.782+sin(a)*v),.15,24)
      }
   }
   g.maxDrop=f(g.maxDrop);g.types=Array.from(types);
   if(g.unprotected||j.label==='east'&&g.lips<140)issue(j.label,'护栏开口',tested,g.lips,g.unprotected);
   j.out.guard=g
 }
 function footprint(j,mesh){
   const g={samples:0,missing:0,high:0,depth:0},first=[];
   const diagnose=(k,p,h)=>{
     g[k]++;
     if(!first.some(v=>v[0]===k))first.push([k,fp(p),f(h)])
   };
   for(let i=-57;i<=57;i++)for(let k=-56;k<=119;k++){
      const s=i*.436+.042,w=k*.436+.037;
      const p=j.target(s,w);
      const line=j.at(s),d=max(0,w-j.d0),branch=j.spur(d);
      const ref=Math.max(line.y,branch.y);
      const h=p.y=surfaceAt(p.x,p.z,ref+1.172);
      // Very near the edge the engine permits a 6 cm contact overhang.
      // Probe only points supported on both sides of that tolerance.
      if(h<=max(groundY(p.x,p.z),Massif.height(p.x,p.z))+.052)continue;
      if(abs(h-ref)>6.37)continue;
      const a=mesh.probe(p.x,p.z,h,.238);
      g.samples++;
      if(!a.length){
        if([[.073,0],[-.073,0],[0,.073],[0,-.073]].every(([x,z])=>
          abs(surfaceAt(p.x+x,p.z+z,h)-h)<.04))diagnose('missing',p,h);
        continue
      }
      const gap=min(...a.map(a=>abs(a.level-h)));
      g.depth=max(g.depth,gap);
      if(gap>.153)diagnose('high',p,gap)
   }
   g.depth=f(g.depth);j.out.roadMesh=g;
   if(first.length)issue(j.label,'可见路面和脚底不符',first)
 }
 // Follow the two newly surveyed corners. Never call a direct curve
 // between a sidewalk and a terminal across the nose of a guard rail.
 function distanceTo(p,line){
   let d=1e8;
   for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i],u=b.x-a.x,v=b.z-a.z,x=p.x-a.x,z=p.z-a.z;
     const t=clamp((x*u+z*v)/max(1e-9,u*u+v*v),0,1);
     d=min(d,(x-u*t)**2+(z-v*t)**2)
   }
   return sqrt(d)
 }
 function dense(line,step=.251){
   const a=[line[0]];
   for(let i=1;i<line.length;i++){
      const p=line[i-1],q=line[i],n=Math.ceil(delta(p,q)/step);
      for(let j=1;j<=n;j++)a.push({x:L(p.x,q.x,j/n),y:L(p.y,q.y,j/n),z:L(p.z,q.z,j/n)})
   }
   return a
 }
 function mouth(j,mesh){
   const q=Vbus.tieIns[j.sign===1?0:1],at=j.at;
   const result=j.out.corners=[];
   j.lips=[];j.paths={};
   if(!q.kerbs||!q.rails||!q.walks){issue(j.label,'尚未交付两侧转角');return}
   if(M.width!==2*half||M.lanes!==12||M.median!==2||M.laneWidth!==3.25||
       abs(j.mid.w-half)>.065||abs(j.d0-half)>.135)issue(j.label,'标准断面',f(j.mid.w),f(j.d0));
   for(let side of [-1,1]){
     const path=q.walks[side],edge=q.rails[side],kerb=q.kerbs[side];
     if(![path,edge,kerb].every(a=>a?.length>=3&&a.every(p=>Number.isFinite(p.x+p.y+p.z)))){
        issue(j.label,'转角坐标',side);continue
     }
     const start=path[0],end=path.at(-1),[s0,w0]=j.from(start.x,start.z),[s1,w1]=j.from(end.x,end.z);
     if(s0*side<6||w1<=w0+1||s1*side<.32&&w1<18)issue(j.label,'转角导向',side,fp(start),fp(end));
     const lip=dense(kerb,.192),rail=dense(edge,.184),people=dense(path,.181);
     j.lips.push(...lip);
     let inner=1e5,outer=1e5,width=1e5,slip=0,ceiling=1e5,maxRise=0,loss=0,breaks=0,posts=0,ledge=-100;
     let first,previous=null;
     for(let p of people){
        inner=min(inner,distanceTo(p,kerb));outer=min(outer,distanceTo(p,edge));
        const h=surfaceAt(p.x,p.z,p.y+.221);
        slip=max(slip,abs(h-p.y));
        if(previous!==null)maxRise=max(maxRise,abs(h-previous));
        previous=h;
        ceiling=min(ceiling,headroom(p.x,p.z,h,.381)-h+bodyHeight);
        if(!mesh.probe(p.x,p.z,h,.096).length){loss++;first=first||fp(p)}
     }
     for(let p of rail){
        width=min(width,distanceTo(p,kerb));
        const h=surfaceAt(p.x,p.z,p.y+.342),ground=max(groundY(p.x,p.z),Massif.height(p.x,p.z));
        ledge=max(ledge,h-ground);
        if(h-ground<1.59)continue;
        posts++;
        const guard=(walls.get(locKey(p.x,p.z))||blank).find(s=>
          hit(s,p.x,p.z,.299)&&s.bottom<h+.825&&s.top>h+.816&&
          !['post','streetlight','sign','slab','pier','rock','beam','trunk'].includes(s.kind));
        if(!guard){breaks++;first=first||fp(p)}
     }
     if(inner<.574||outer<.598||width<1.851||slip>.158||maxRise>.111||ceiling<2.13||loss||breaks)
         issue(j.label,'转角安全',side,f(inner),f(outer),f(width),f(slip),f(maxRise),f(ceiling),loss,breaks,first);
     const angles={side,incoming:[f(s0),f(w0)],outgoing:[f(s1),f(w1)],inner:f(inner),outer:f(outer),
        clear:f(width),foot:f(slip),step:f(maxRise),samples:people.length,guarded:posts,unguarded:breaks,drop:f(ledge)};
     result.push(angles);
     // Rejoin the existing sidewalks in their own frames on either end.
     const line=[],index=A[j.label].i+side*opening;
     const a=abs(R[index].d-j.mid.d),da=kerbAt+(half-kerbAt)*.578,d=q.finish;
     const dd=5.299+(A.width-5.299)*.578;
     for(const [p,w] of [[edge.at(-1),A.width],[kerb.at(-1),5.299],[end,dd]]){
        const v=j.spur(d,-side*w);
        if(delta(p,v)>.038||abs(p.y-v.y)>.057)issue(j.label,'转角末端未接合',side,fp(p),fp(v))
     }
     // Also check the outer half of the rail base between posts.
     let bearing=0;
     for(let i=1;i<edge.length;i++){
        const p=step(edge[i-1],edge[i],.5),a=step(kerb[i-1],kerb[i],.5);
        const t=offset(p,norm(a,p),.041);
        if(!mesh.probe(t.x,t.z,t.y+.034,.015).length)bearing++
     }
     angles.bearings=edge.length-1;
     if(bearing)issue(j.label,'栏杆外缘悬空',side,bearing);
     const ll=max(43,a+9);
     for(let i=ll;i>a+.18;i-=1.411){
        const r=clamp((i-a)/11,0,1);
        line.push(at(i*side,L(da,walkAt,r)))
     }
     line.push(...path);
     for(let i=d+.75;i<max(d+7,34);i+=1.14){
        const u=R8.smooth(d,max(d+7,34),i);
        line.push(j.spur(i,-side*L(dd,6.318,u)))
     }
     angles.chain=[f(a),f(da),f(d),f(dd)];
     j.paths[side]=line;
     trace(j,'人行道转入'+side,line,'');
     trace(j,'人行道转出'+side,line.slice().reverse(),'');
     trace(j,'慢行转入'+side,line,'scooter');
     trace(j,'慢行转出'+side,line.slice().reverse(),'scooter')
   }
 }
 // Check the guide paint on the road triangles themselves. The topmost
 // rendering layer, rather than a POI, must trace the raised sidewalks,
 // the six crossings, and the two directions of traffic through each T.
 function crossings(j,mesh){
    const h=Vbus.tieIns[j.sign===1?0:1],c=h.crossing;
    if(!c||c.length!==2){issue(j.label,'支路无横道');return}
    const marks={branch:0,main:0,stop:0,curb:0,missing:0,height:0};
    const remark=(p,place)=>{
       const y=surfaceAt(p.x,p.z,p.y+.249);
       // Neutral high-albedo paint, also when the colour attribute has
       // been normalized and packed by the renderer's memory pass.
       const seen=mesh.probe(p.x,p.z,y,.091).find(b=>{
          const tag=b.a.tint;
          if(!tag||b.a.kind!=='转向导引')return false;
          const u=parseInt(tag,16);
          return u>>16>=205&&(u>>8&255)>=200&&(u&255)>=185
       });
       if(seen){
          marks[place]++;marks.height=max(marks.height,abs(y-seen.level))
       }else marks.missing++
    };
    for(let side of [-1,1]){
       const r=R[A[j.label].i+side*opening];
       for(let [p,w] of [[h.rails[side][0],half],[h.kerbs[side][0],kerbAt],
            [h.walks[side][0],kerbAt+(half-kerbAt)*.578]]){
          const q={x:r.x-r.u*w,z:r.z-r.v*w,y:r.h};
          if(delta(p,q)>.038||abs(p.y-q.y)>.057)issue(j.label,'转角起端未接合',side,fp(p),fp(q))
       }
       for(let u=0;u<7;u++)remark(j.spur(h.walkS+.213,(.5+u)*.914*side),'branch');
       const axis=side*7.145+ A[j.label].i,p=R[Math.floor(axis)],d=L(p.d,p.next.d,axis-Math.floor(axis))-j.mid.d;
       // The main-road bars have 867 mm pitch from the centreline.
       for(let i=-23;i<=23;i++)remark(j.at(d,.867*i),'main');
       const bar=side*8.385+A[j.label].i,t=R[Math.floor(bar)];
       const atBar=L(t.d,t.next.d,bar-Math.floor(bar))-j.mid.d;
       for(const w of laneCentres)remark(j.at(atBar,-w*side),'stop');
       const stripe=[j.at(d,-walkAt),j.at(d,walkAt)];
       trace(j,'主路横道 '+side,stripe,'');
       trace(j,'主路横道返程 '+side,stripe.slice().reverse(),'scooter');
       const passage=side===1?c:c.slice().reverse();
       trace(j,'支路横道 '+side,passage,'');
       trace(j,'支路横道骑行 '+side,passage,'scooter');
       if(min(...h.walks[side].map(p=>delta(p,side>0?c[1]:c[0])))>.035)issue(j.label,'支路过街错位',side)
    }
    if(marks.missing||marks.main!==94||marks.branch!==14||marks.stop!==12)issue(j.label,'横道线不连续',marks);
    marks.height=f(marks.height);j.out.markings=marks
 }
 function movements(j,side,inbound,near,v,walk=false){
   const {at,spur,d0}=j;
   const sgn=inbound?-1:1;
   const b=near,outer=b>0;
   const run=walk?max(17.82,d0+5.88):max(16.74,d0+5.19);
   const radius=run-b,m0=side*(radius+(outer?1:-1)*v),u0=run-d0;
   const a=at(m0,b),d=spur(u0,sgn*v);
   // Meet the two actual local tangents. The eastern approach curves
   // immediately, so a nominal circle in the street plane misses the lane.
   const s=norm(at(m0+side*.46,b),a),t=norm(d,spur(u0+.46,sgn*v));
   const edge={x:d.x-a.x,z:d.z-a.z},den=cross(s,t);
   const b1=offset(a,s,.5522847498*cross(edge,t)/den);
   const b2=offset(d,t,-.5522847498*cross(s,edge)/den);
   const pts=[];
   function append(n,fn,skip=0){for(let i=skip;i<=n;i++)pts.push(fn(i/n))}
   append(54,u=>at(L(38*side,m0,u),b));
   append(86,u=>{
      const p=step(a,b1,u),q=step(b1,b2,u),r=step(b2,d,u);
      return step(step(p,q,u),step(q,r,u),u)
   },1);
   append(48,u=>spur(L(u0,28,u),sgn*v),1);
   return inbound?pts.reverse():pts
 }
 function trace(j,key,path,kind,car=false){
   const p0=path[0],target=path.at(-1);
   const supporting=p=>surfaceAt(p.x,p.z,p.y+1.223);
   const point=(x,z,y)=>surfaceAt(x,z,y+1.223);
   const pt=(x,z,y)=>[f(x),f(y),f(z)];
   place(p0.x,p0.z,0,0,supporting(p0));state.travel=kind;
   let curb=1e6,minR=1e6,grade=0,maxStep=0,wheel=0,nose=0,slant=0,metres=0,margin=1e6;
   const unique=new Set(),hits=new Set(),points=[],firstError=[];
   function error(what,...rest){
      if(hits.has(what))return;
      hits.add(what);firstError.push([what,...rest]);
      issue(j.label,key,what,...rest)
   }
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],l=delta(a,b);
     if(l<.0001)continue;
     const n=Math.ceil(l/.134);
     P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
     for(let k=1;k<=n;k++){
       const q=step(a,b,k/n),old=P.y;
       report.steps++;metres+=l/n;
       const ok=traverseGround(q.x,q.z);
       if(!ok||delta(P,q)>.036){
         const h=supportAt(q.x,q.z,P.y,.378),b=solidAtFoot(q.x,q.z,h,.397,2.031,false)||
          [-.38,.515].map(v=>solidAtFoot(q.x+sin(P.yaw)*v,q.z-cos(P.yaw)*v,h,.166,1.22,false)).find(a=>a);
         error(kind?'滑板车卡住':'步行卡住',fp({...q,y:h}),f(old),b?.kind||b||null,b?.x,b?.z);break
       }
       const h=abs(P.y-old);maxStep=max(maxStep,h);q.y=P.y;points.push(q);
       if(h>.201)error('接缝高差',fp(q),f(h));
       if(!Number.isFinite(P.y)||P.y<j.mid.h-7.13||P.y>j.mid.h+6.33)error('跌落',fp(q));
     }
     if(firstError.length)break
   }
   if(!firstError.length&&delta(P,target)>.076)error('未到达',fp(P),fp(target));
   const carriage=car&&points.length>30;
   if(carriage)for(let i=3;i<points.length-5;i+=2){
     const p=points[i],a=points[i-3],b=points[i+3],u=norm(a,b),v={x:-u.z,z:u.x};
     const pitch=(b.y-a.y)/delta(a,b);grade=max(grade,abs(pitch));
     const d0=delta(a,b),d1=delta(a,p),d2=delta(p,b);
     const bend=2*abs((p.x-a.x)*(b.z-a.z)-(p.z-a.z)*(b.x-a.x))/(d0*d1*d2);
     if(bend>.0001)minR=min(minR,1/bend);
     const H=(d,w)=>point(p.x+u.x*d+v.x*w,p.z+u.z*d+v.z*w,p.y);
     const row=[];let front=0,rear=0,tilt=0;
     for(let d of [-2.019,2.019])for(let k of [-1,1]){
       const h=H(d,k*1.078);
       if(d>0)front+=h*.5;else rear+=h*.5;
       tilt+=k*h/(4*1.078);
       row.push([d,k*1.078,h]);report.wheels++;
     }
     slant=max(slant,abs(tilt));
     const axis=(front-rear)/4.038,centre=(front+rear)*.5;
     const plan=(d,k)=>centre+d*axis+k*tilt;
     for(let [d,k,h] of row)wheel=max(wheel,abs(plan(d,k)-h));
     for(let d of [-3.591,3.591])for(let k of [-1.266,1.266]){
       const h=H(d,k),x=p.x+d*u.x+k*v.x,z=p.z+d*u.z+k*v.z;
       const gap=abs(h-plan(d,k));nose=max(nose,gap);
       if(gap>.387)error('车角离路',pt(x,z,h),f(gap))
     }
     for(let c of j.lips||[]){
        const dx=c.x-p.x,dz=c.z-p.z;
        if(abs(dx)>8.8||abs(dz)>8.8)continue;
        const X=abs(dx*u.x+dz*u.z)-3.62,Z=abs(dx*v.x+dz*v.z)-1.387;
        const gap=X>0||Z>0?hypot(max(X,0),max(Z,0)):max(X,Z);
        curb=min(curb,gap);
        if(gap<.039)error('车身压到路缘',fp(p),fp(c),f(gap))
     }
     unique.clear();
     for(let x=-5;x<=5;x+=5)for(let z=-5;z<=5;z+=5){
       for(let s of walls.get(locKey(p.x+x,p.z+z))||blank)unique.add(s)
     }
     for(let s of unique){
       const dx=s.x-p.x,dz=s.z-p.z;
       if(abs(dx)>s.w+s.d+6.89||abs(dz)>s.w+s.d+6.89)continue;
       const floor=plan(clamp(dx*u.x+dz*u.z,-3.6,3.6),clamp(dx*v.x+dz*v.z,-1.386,1.386));
       if(s.top<=floor+.136||s.bottom>=floor+3.334)continue;
       let gap=-1e5;
       for(let [i,k] of [[u.x,u.z],[v.x,v.z],[s.c,-s.s],[s.s,s.c]]){
          const r=3.62*abs(i*u.x+k*u.z)+1.387*abs(i*v.x+k*v.z);
          const e=s.w*abs(s.c*i-s.s*k)+s.d*abs(s.c*k+s.s*i);
          gap=max(gap,abs(i*dx+k*dz)-r-e)
       }
       margin=min(margin,gap);
       if(gap<.072)error('整车净距',s.kind,f(gap),fp(p),f(s.x),f(s.z))
     }
   }
   if(carriage&&wheel>.149)error('悬架超差',f(wheel));
   if(carriage&&slant>.169)error('横坡异常',f(slant));
   if(carriage&&grade>.247)error('纵坡异常',f(grade));
   const row=[key,f(metres),f(maxStep)];
   if(carriage)row.push(f(minR),f(grade),f(slant),f(wheel),f(nose),f(margin),f(curb));
   if(firstError.length)row.push(firstError);
   j.out[car?'lanes':'walks'].push(row)
 }
 function test(j){
    const {at,spur}=j;
    // Preserve the original offset sweeps and also turn directly
    // between the actual outer / inner lane centres and the branch.
    for(let [side,inbound,b,id] of [[-1,false,5.64,'顺向右转'],[1,false,-1.88,'逆向左转'],[1,true,5.64,'支路右转'],[-1,true,-1.88,'支路左转']]){
       for(let w of [b,b>0?laneCentres[5]:-laneCentres[0]])for(let v of [2.85,3.4]){
         const path=movements(j,side,inbound,w,v),name=(w===b?'':'车道中心')+id+v;
         trace(j,name,path,'scooter',true);driven(j,name,path)
       }
    }
    for(let k of [-1,1]){
       const main=(s,b)=>at(s*k,b*k);
       for(let b of [1.88,3.3,3.45,5.64,...laneCentres])trace(j,'主路直行'+k*b,Array.from({length:97},(_,i)=>main(-38+i*76/96,b)),'scooter',true);
       for(let b of [7.81,8.51])trace(j,'主路过街'+k*b,Array.from({length:97},(_,i)=>at((-38+i*76/96)*k,b)),'');
       trace(j,'背侧通行带'+k,Array.from({length:97},(_,i)=>at((-38+i*76/96)*k,-8.33)),'');
       trace(j,'背侧步道'+k,Array.from({length:97},(_,i)=>at((-38+i*76/96)*k,-walkAt)),'')
    }
 }
 try{
   clearKeys();state.nav='';state.joined=false;sound.enabled=false;state.peer=null;clearBus();
   for(let label of ['west','east']){
      const j=align(label);
      const mesh=visual(j);guards(j);footprint(j,mesh);mouth(j,mesh);crossings(j,mesh);trunkSample(j);test(j);terminal(j);
      if(label==='east')passage(j);
      passenger(j,access(j))
   }
   clearBus();spine()
 }finally{
    if(Trips.active)Trips.leave(true);
    for(let i=0;i<ages.length;i++)Vbus.sample(ages[i],Vbus.buses[i].p);
    state.nav=navigation;state.joined=joined;state.seat=seat;state.peer=peer;state.time=oldTime;sound.enabled=soundOn;
    clearKeys();place(begin.x,begin.z,begin.yaw,begin.pitch,begin.y);cam.position.copy(eye);Vbus.tick(state.time,0)
 }
 return report
})()
