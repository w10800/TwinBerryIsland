// Extra doors chapter. Run in an idle, disposable offline acceptance scene.
// It only reads existing route colliders. No service, purchase, lock or lift is operated.
(()=>{
 const D=Doors10,fmt=v=>Number(v.toFixed(4)),errors=[],summary={checks:0,doors:D.all.length,errors};
 const check=(ok,tag,...data)=>{summary.checks++;if(!ok&&errors.length<40)errors.push([tag,...data])};
 const types={};
 const near=(a,b,t=.001)=>Math.abs(a-b)<t;
 const active=new Set();
 for(const r of D.all){
   types[r.kind]=(types[r.kind]||0)+1;
   check(!active.has(r.id)&&D.byId.get(r.id)===r,'重复入口',r.id);active.add(r.id);
   check([r.x,r.y,r.z,r.a,r.w,r.h].every(Number.isFinite)&&r.w>=2.39&&r.h>2.5,'开口数据',r.id);
   const a={...r,open:0},b={...r,open:1};
   const upper=D.coord(r,0,r.track,r.h+.07);
   check((walls.get(locKey(upper.x,upper.z))||blank).some(w=>w.kind==='doorDrive10'&&w.bottom<upper.y&&w.top>upper.y&&hit(w,upper.x,upper.z,.01)),'门机上沿',r.id);
   for(const k of [-1,1]){
     const u=k*Math.min(1.17,r.half-.49);
     const p=D.coord(r,u,r.track);
     check(D.touches(a,p,.32)&&!D.touches(b,p,.39),'闭合与通行',r.id,k);
     for(const v of [-.385,0,.375]){
       const pt=D.coord(r,u,v);
       const o=solidAtFoot(pt.x,pt.z,r.y,.314,1.809,false);
       check(!o,'入口既有碰撞',r.id,u,v,o?.kind||o,fmt(pt.x),fmt(pt.z))
     }
     const fixed=D.coord(r,k*(r.half+.121),r.rear+.045);
     const pocket=(walls.get(locKey(fixed.x,fixed.z))||blank).find(x=>x.kind==='doorPocket10'&&hit(x,fixed.x,fixed.z,.012)&&near(x.bottom,r.y));
     check(!!pocket&&near(pocket.top,r.y+r.h),'收纳侧护',r.id,k);
     if(r.kind==='port'){
        for(const d of [-.098,.098]){
           const handle=D.coord(r,k*(r.half+.215),r.track+d);
           check(!!pocket&&hit(pocket,handle.x,handle.z,0),'拉手须完全进入护槽',r.id,k,d)
        }
     }
     for(let j=0;j<r.n;j++){
        const u=D.motion(r,k,j,1),v=D.depth(r,j);
        const p=D.coord(r,u,v);
        check(Math.abs(u)-r.pitch/2>=r.half+.07&&pocket&&hit(pocket,p.x,p.z,0),'扇入槽',r.id,j,k)
     }
   }
 }
 summary.types=types;
 check(types.street===Boroughs10.lots.length&&types.reef===20&&types.mall===2&&types.hotel===11,'基础入口数量',types);
 check(types.galleria===28&&!types.kite&&types.ripple===14&&types.petal===28,'弧面公共场馆',types);
 let mirrored=0;
 for(const q of Boroughs10.areas)for(const b of q.buildings){
   const r=D.byId.get('street'+b.index);
   if(!r){check(false,'找不到店面',q.name,b.no);continue}
   const p=b.at(0,q.marine?8.283:b.d);
   check(r.no===b.no&&r.name===b.name&&near(p.x,r.x)&&near(p.z,r.z)&&near(r.y,b.F),'门牌/门槛',q.name,b.no);
   check(near(r.c,b.c)&&near(r.s,b.s)&&r.hand===(b.hand||1),'镜像朝向',q.name,b.no);
   if(r.hand<0)mirrored++
 }
 summary.mirrored=mirrored;check(mirrored===Boroughs10.lots.filter(b=>b.hand<0).length,'镜像数量');
 // The 32-venue directory covers nine buildings with public automatic
 // leaves. Locked suites and the open food arcade use different systems.
 function checkBayPanes(){
   const targets=[
     ['mall','mallSouth','mallWest'],['crescent','crescent','crescentNorth'],
     ...['clay10','sail10','paper10'].map(k=>[k,'arcade-'+k]),
     ['portFilm','portFilm_main'],['portPost','portPost_main'],
     ['portMotion','portMotion_main','portMotion_side'],['portBloom','portBloom_main','portBloom_side']
   ];
   const metrics=summary.bay={buildings:0,gates:0,leaves:0,contacts:0,holds:0,closed:0,walks:0,steps:0};
   const old={...P},flags={travel:state.travel,boat:state.boat,airborne:state.airborne,speed:state.speed,peer:state.peer};
   try{
     state.travel='';state.boat=false;state.peer=null;stopMotion();
     for(const [key,...ids] of targets){
       check(BayDirectory103.venues.has(key),'月牙湾建筑索引',key);
       metrics.buildings++;
       for(const id of ids){
          const r=D.byId.get(id);
          check(!!r,'活动门未登记',key,id);if(!r)continue;
          const at=(u,v)=>D.coord(r,u,r.track+v),probe=p=>D.sweep(p.x,p.y,p.z,.266,1.822);
          // Forward and reverse senses must work with the camera away.
          // Drive the normal foot sweep, not the animation variables.
          Object.assign(P,at(0,11));state.time+=1.24;
          const centre=at(.324,0);
          for(const k of [-1,1])for(let j=0;j<r.n;j++){
             const p=D.coord(r,D.motion(r,k,j,0),D.depth(r,j));
             const shut=probe(p)&&r.open<.005&&D.touches(r,p);
             check(shut,'闭合玻璃没有实体',id,j,k);if(shut)metrics.leaves++
          }
          check(!probe({...centre,y:r.y+r.h+.07}),'上层误挡',id);
          for(const side of [1,-1]){
             state.peer=at(.231,side*3.67);
             for(let i=0;i<13;i++){
                state.time+=.05;probe(centre);
                const edge=Math.abs(D.motion(r,1,0))-r.pitch/2;
                for(const u of [0,edge+.14,-edge-.14]){
                   if(abs(u)>r.half+.05)continue;
                   const p=at(u,0);
                   check(probe(p)===D.touches(r,p),'活动扇与物理查询不同步',id,side,i,u,r.open);
                   metrics.contacts++
                }
             }
             check(r.open>.999&&!probe(centre),'同伴靠近未开门',id,side);
             state.peer=at(.23,0);
             for(let j=0;j<12;j++){state.time+=.1;probe(centre)}
             const held=r.open>.999&&!D.touches(r,state.peer,.378,1.99);
             check(held,'同伴防夹',id,side);
             state.peer=null;state.time+=.106;
             const safe=!probe(centre)&&r.open>.99;
             check(safe,'过早关门',id,side);if(held&&safe)metrics.holds++;
             for(let j=0;j<40;j++){state.time+=.05;probe(centre)}
             const shut=probe(centre)&&r.open<.005;
             check(shut,'离开后未恢复实体',id,side);if(shut)metrics.closed++;
             // Enter from a closed, unrendered state. Each substep crosses
             // the real threshold, with the person's previous foot point.
             const start=at(0,side*1.02),end=at(0,-side*1.02);
             Object.assign(P,start,{y:supportAt(start.x,start.z,r.y),yaw:Math.atan2(end.x-start.x,start.z-end.z)});
             stopMotion();
             let ok=true;
             for(let i=1;i<=28;i++){
                const v=side*1.02*(1-2*i/28),p=at(0,v),dt=2.04/28/pace.walk;
                state.time+=dt;const moved=traverseGround(p.x,p.z);riseAndFall(dt);
                if(!moved||!grounded||hypot(P.x-p.x,P.z-p.z)>.006||abs(P.y-r.y)>.261){
                   const o=solidAtFoot(p.x,p.z,supportAt(p.x,p.z,r.y),.266,1.822,false);
                   check(false,'月牙湾双向过门受阻',id,side,i,fmt(v),fmt(P.y),o?.kind||o);
                   ok=false;break
                }
                if(abs(v)<.43)check(r.open>.999&&!D.touches(r,P,.314),'近门夹住行人',id,side,i,fmt(r.open));
                metrics.steps++
             }
             if(ok)metrics.walks++;
             Object.assign(P,at(0,11));state.time+=1.24;
             check(probe(centre)&&r.open<.005,'换向未从闭门开始',id,side)
          }
          metrics.gates++
       }
     }
     check(metrics.buildings===9&&metrics.gates===13&&metrics.leaves===44&&metrics.holds===26&&
        metrics.closed===26&&metrics.walks===26&&metrics.steps===728,'月牙湾活动门覆盖',metrics)
   }finally{Object.assign(P,old);Object.assign(state,flags)}
 }
 const old={x:P.x,y:P.y,z:P.z,t:state.time,peer:state.peer};
 const copy=D.all.map(r=>[r,r.open,r.slide,r.last,r.until]);
 const view=new T.PerspectiveCamera(62,1.7,.05,400);
 let draws=0,triangles=0,scanned=0,scenes=0;
 try{
   state.peer=null;
   const refresh=dt=>{
     state.time+=dt;
     D.refresh(view,2,true);
     draws=Math.max(draws,D.status.draws);
     triangles=Math.max(triangles,D.status.triangles);
     scanned=Math.max(scanned,D.status.tested)
   };
   const held=new Set();
   for(const r of D.all){
     const name=[r.kind,r.n,r.hand,Math.round(r.a*2/PI)].join('/');
     if(held.has(name))continue;
     held.add(name);scenes++;
     const at=(u,v,y=0)=>D.coord(r,u,v,y);
     view.position.copy(at(0,8,1.63));view.lookAt(r.x,r.y+1.63,r.z);
     Object.assign(P,at(0,8));state.peer=null;refresh(.86);
     for(let j=0;j<27;j++){
       const z=5.87-j*.426;
       Object.assign(P,at(-.605,z));state.peer=at(.604,-z-.88);
       refresh(.049);
       check(!D.touches(r,P,.417)&&!D.touches(r,state.peer,.458),'双向进出',r.id,j)
     }
     Object.assign(P,at(0,8));state.peer=at(.51,r.track);
     for(let i=0;i<18;i++)refresh(.108);
     check(r.open>.999,'同行者防夹',r.id);
     state.peer=null;refresh(.106);
     check(r.open>.99,'延时关闭',r.id);
     view.position.copy(at(.28,r.track,1.83));refresh(1.16);
     check(!D.touches(r,view.position,.116,.31)&&r.open>.999,'近摄穿门',r.id)
   }
   checkBayPanes();
   summary.peaks={draws,triangles,scanned,scenes};
   check(draws<=16&&scanned<D.all.length/3&&triangles<75000,'近景预算',draws,scanned,triangles);
   check(D.group.children.every(o=>o.isInstancedMesh),'没有按实例合批')
 }finally{
   Object.assign(P,{x:old.x,y:old.y,z:old.z});state.time=old.t;state.peer=old.peer;
   for(const [r,a,b,c,d] of copy){r.open=a;r.slide=b;r.last=c;r.until=d}
   D.refresh(cam,2,true)
 }
 return summary
})()
