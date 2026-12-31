(()=>{
 'use strict';
 const M=Footbridge10,errors=[],stats={routes:0,steps:0,distance:0,maxRise:0,riders:0,checks:0,headroom:999,axis:999,centre:999,fronts:0,clearLine:0,shopWalks:0,approaches:0};
 const mark=(ok,...details)=>{stats.checks++;if(!ok&&errors.length<50)errors.push(details)};
 const axesX={bay:3178,river:6378,pier:3382,arts:4422,south:2593};
 const save={...P},old={time:state.time,peer:state.peer,started:state.started,enabled:sound.enabled,dialogue:dialogueNPC,modal:state.modal,ride:state.ride};
 const fixed=k=>+k.toFixed(4),pos=()=>[P.x,P.y,P.z].map(fixed);
 const bankStats=[];
 const clear=(x,z,y,r=.305)=>abs(supportAt(x,z,y,r)-y)<.096&&!solidAtFoot(x,z,y,r,1.832,false);
 function walk(b,points,name,dt,run){
   const [x,z,h]=points[0];place(x,z,0,0,h);clearKeys();
   if(run)keys.add('ShiftLeft');
   let error=0,travelled=0;
   for(let i=1;i<points.length;i++){
     const [u,v,H]=points[i],len=hypot(P.x-u,P.z-v);
     P.yaw=Math.atan2(u-P.x,P.z-v);keys.add('KeyW');
     for(let j=0;j<(len/5.32+.49)/dt;j++){
       const y0=P.y,x0=P.x,z0=P.z;
       state.time+=dt;seek(dt);M.move(state.time,dt);stats.steps++;
       const step=hypot(P.x-x0,P.z-z0);
       travelled+=step;stats.maxRise=max(stats.maxRise,abs(P.y-y0));
       if(step>dt*15.1+.009||!grounded||abs(P.y-y0)>.462){error=1;break}
       if(hypot(P.x-u,P.z-v)<max(.043,dt*(run?7.59:4.33)))break
     }
     stopMotion();
     const t=solidAtFoot(P.x,P.z,P.y,.266,1.822,false),blocker=solidAtFoot(P.x+.11*sin(P.yaw),P.z-.11*cos(P.yaw),P.y,.266,1.822,false);
     if(t||error||hypot(P.x-u,P.z-v)>.27||abs(P.y-H)>.22){
       mark(false,b.id,name,'segment',i,pos(),[u,v,H].map(fixed),t?.kind||t,blocker?.kind||blocker,dt,run,error);clearKeys();return
     }
   }
   clearKeys();stats.routes++;stats.distance+=travelled
 }
 function ride(b,index){
   const arm=b.arms[index],s=index?1:-1;
   const d=index?.68:b.len-.68;
   const X=b.x+arm*(1.78+d),Z=b.z+s*M.landingOffset;
   place(X,Z,0,0,supportAt(X,Z,b.y+M.height*(1-d/b.len)));
   clearKeys();
   let good=true,n=0;
   for(;n<1040;n++){
     const x=P.x,y=P.y;state.time+=1/60;seek(1/60);M.move(state.time,1/60);
     if(!grounded||abs(P.x-x)>.016||abs(P.y-y)>.073){good=false;break}
     if(index?P.y<b.y+.02:P.y>b.y+M.height-.02)break
   }
   mark(good&&n>720&&n<1040,b.id,'belt',index,n,pos());
   if(good&&n<1040)stats.riders++
 }
 try{
   sound.enabled=false;state.started=true;state.peer=null;state.ride=null;state.modal='';dialogueNPC=null;
   mark(M.bridges.length>=10&&M.bridges.length<=16,'count',M.bridges.length);
   mark(new Set(M.bridges.map(b=>b.q.key)).size>=8,'coverage');
   mark(new Set(M.bridges.map(b=>b.kind)).size>=5,'architectures');
   for(let b of M.bridges){
     const {q,x,z,y,rects}=b;
     const r=q.streets.find(s=>s.j===0&&s.orientation);
     mark(abs(z-r.cross)<.001&&abs(SlowStreets10.half(q,r,x)-Arteries10.half)<.001&&y===q.G,q.key,'main street');
     for(let t of rects){
       const gap=X=>max(t.l-X,X-t.u,0);
       const axis=axesX[q.key];if(axis)stats.axis=min(stats.axis,gap(axis));
       stats.centre=min(stats.centre,gap(q.x));
       mark(!axis||gap(axis)>38,b.id,'interchange',axis,t);
       mark(!q.eastCourt||gap(q.eastCourt.x)>q.eastCourt.rx+3,b.id,'east court');
       mark(t.l>r.a+22&&t.u<r.b-22&&gap(q.x)>100,b.id,'stop');
       for(let e of q.streets)if(!e.orientation&&e.a<z+12&&e.b>z-12)
         mark(gap(e.cross)>e.width*.5+5,b.id,'crosswalk',e.cross);
       for(let [X,Z,h] of q.trees)
         mark(gap(X)>1.38+h*.281||max(t.a-Z,Z-t.b,0)>1.38+h*.281,b.id,'tree',X,Z);
       for(let [X,Z] of q.lights)mark(gap(X)>1.04||max(t.a-Z,Z-t.b,0)>1.2,b.id,'light',X,Z)
     }
     for(let p of q.buildings){
       for(let pt of [p.entry,p.seat,p.at(0,p.dist-.298,p.kerb)])
         mark(!M.reserved(pt.x,pt.z,.46),b.id,'shop',p.name);
       if(p.street===r&&abs(p.x-x)<63){
         const u=p.at(0,p.dist-.298,p.kerb);
         mark(clear(u.x,u.z,p.kerb,.361),b.id,'porch',p.name,u);stats.fronts++
       }
     }
     for(let bld of q.buildings.filter(t=>t.street===r&&abs(t.x-x)<63)){
       const s=-bld.c,kerb=bld.at(0,bld.dist-.298,bld.kerb);
       const arm=b.path[s<0?0:3];
       const from=bld.at(0,bld.d+1.403,bld.G+.018);
       const walkTo=[[from.x,from.z,from.y],[kerb.x,kerb.z,kerb.y],[kerb.x,z+s*Arteries10.walk,y],[arm[0],z+s*Arteries10.walk,y],arm];
       const crosses=q.streets.some(e=>!e.orientation&&e.a<z&&e.b>z&&e.cross>min(kerb.x,arm[0])&&e.cross<max(kerb.x,arm[0]));
       if(!crosses){
         const n=stats.routes;
         walk(b,walkTo,'shop '+bld.no,1/60,false);
         stats.shopWalks+=stats.routes-n
       }
     }
     const zones=b.boxes;
     for(const t of zones){
       mark([t.x,t.z,t.w,t.d,t.bottom,t.top].every(Number.isFinite)&&t.w>0&&t.d>0&&t.top>t.bottom,b.id,'volume',t.kind);
       if(abs(t.z-z)-t.d<Arteries10.curb-.002){
         stats.headroom=min(stats.headroom,t.bottom-y);
         mark(t.bottom>=y+5.80,b.id,'vehicle clearance',t.kind)
       }
     }
     const L=min(...rects.map(t=>t.l)),U=max(...rects.map(t=>t.u));
     for(let X=L;X<U;X+=.281){
       for(let d of [0,...[-1,1].flatMap(k=>[1.06,2.625,5.875,9.125,12.375,15.625,18.875,20.48].map(d=>k*d))]){
         const obstacle=solidAtFoot(X,z+d,y,.024,5.8,false);
         // A live traffic vehicle occupies its own lane. Always test the
         // static road cells too, even when the vehicle was returned first.
         const fixture=(walls.get(locKey(X,z+d))||[]).find(o=>o.bottom<y+5.797&&o.top>y+.012&&hit(o,X,z+d,.024));
         mark((!obstacle||obstacle==='bus')&&!fixture,b.id,'lane',X,d,fixture?.kind||obstacle?.kind||obstacle);
         stats.clearLine++
       }
       for(let s of [-1,1])mark(clear(X,z+s*Arteries10.walk,y,.39),b.id,'footpath',s,X)
     }
     for(let run of [false,true])for(let dt of [1/60,1/30])for(let rev of [false,true]){
       walk(b,rev?b.path.slice().reverse():b.path,rev?'S-N':'N-S',dt,run)
     }
     for(let s of [-1,1]){
       const a=[[L,z+s*Arteries10.walk,y],[U,z+s*Arteries10.walk,y]];
       walk(b,a,'sidewalk',1/60,false);walk(b,a.reverse(),'sidewalk',1/60,true)
     }
     for(let dz of [-.491,.491]){
       const path=b.path.map(([x,z,y])=>[x,z+dz,y]);
       walk(b,path,'offset '+dz,1/60,false);
       walk(b,path.reverse(),'reverse offset '+dz,1/60,true)
     }
     for(let bank of [-1,1]){
       const a=b.path[bank<0?0:3];
       const foot=[a[0],z+bank*Arteries10.walk,y];
       const n=stats.routes;
       walk(b,[foot,a],'public access',1/60,false);
       stats.approaches+=stats.routes-n
     }
     if(b.auto)for(let i=0;i<=1;i++)ride(b,i);
     const map=[];M.map(q,(...v)=>map.push(v),(...v)=>map.push(v));
     mark(map.length===4,b.id,'map');
     // Each bank offers a usable first choice. On the exit-only bank
     // the first route must lead to the crosswalk, never up a down run.
     const keep={x:P.x,z:P.z,y:P.y,yaw:P.yaw,pitch:P.pitch},priorNav=state.nav,priorCustom=customSpot;
     try{
        for(const u of b.access104){
           place(u.x,u.z,u.yaw,-.08,u.y);
           const routes=M.guide(q),bridge=b.access104.find(t=>!t.exit);
           const targets=u.exit?[u.level||bridge]:[u,...(u.level?[u.level]:[])];
           mark(routes.length===targets.length,b.id,'choice count',routes.length,targets.length);
           for(const [j,p] of targets.entries()){
               customSpot=null;state.nav='';
               routes[j]?.[2]();
               const m=customSpot;
               mark(state.nav==='pin'&&m&&hypot(m.x-p.x,m.z-p.z)<.001&&abs(m.level-p.y)<.001,
                  b.id,'crossing target',j,u.mode,m?.x,m?.z);
               mark(!u.exit||m&&hypot(m.x-u.x,m.z-u.z)>1,b.id,'moving exit',u.mode);
               stats.guides=(stats.guides||0)+1
           }
        }
     }finally{place(keep.x,keep.z,keep.yaw,keep.pitch,keep.y);state.nav=priorNav;customSpot=priorCustom}
     bankStats.push({key:q.key,name:b.name,x,z,y,kind:b.kind,span:[L,U],arms:b.arms,path:b.path,auto:b.auto,solids:b.boxes.length})
   }
 }finally{
   clearKeys();place(save.x,save.z,save.yaw,save.pitch,save.y);
   state.time=old.time;state.peer=old.peer;state.started=old.started;state.modal=old.modal;state.ride=old.ride;
   sound.enabled=old.enabled;dialogueNPC=old.dialogue
 }
 for(let k of Object.keys(stats))stats[k]=fixed(stats[k]);
 return {count:M.bridges.length,stats,errors,sites:bankStats,trees:M.held}
})()
