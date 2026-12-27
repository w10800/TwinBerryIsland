(()=>{
 const M=JadeWest10,errors=[],traces=[],metrics={steps:0,metres:0,drive:0,grades:[],landings:0,coverage:0,terrainMax:-100,trailDelta:0};
 const fmt=x=>+x.toFixed(5),position=()=>[P.x,P.y,P.z].map(fmt),v=p=>[p.x,p.y,p.z];
 const fail=(...args)=>{if(errors.length<64)errors.push(args)};
 const old={...P},peer=state.peer,started=state.started,snd=sound.enabled;
 // This clearance survey probes the occupied traffic lanes. The live
 // simulation and parallel walking audit are in checkBankTraffic10.
 const parked=partial9.traffic;partial9.traffic=null;
 try{
 state.started=true;state.peer=null;sound.enabled=false;clearKeys();
 function walk(name,pts,reverse=false,align=.266){
   if(reverse)pts=pts.slice().reverse();
   const [x,y,z]=pts[0];
   place(x,z,0,-.03,y);stopMotion();let distance=0,k=0,rise=0;
   for(let i=1;i<pts.length;i++){
     const [u,h,w]=pts[i],px=P.x,pz=P.z,d=hypot(u-px,w-pz),n=Math.ceil(d/.102);
     P.yaw=Math.atan2(u-px,pz-w);
     for(let j=1;j<=n;j++){
        let a=px+(u-px)*j/n,b=pz+(w-pz)*j/n,Y=P.y;
        let step=traverseGround(a,b);rise=max(rise,abs(P.y-Y));
        const floor=walkSupport10(a,b,Y,.266);
        const hit=solidAtFoot(a,b,floor,align,1.822,false);
        if(!step||hit||!grounded||abs(Y-P.y)>.4281){
          fail(name,reverse?'rev':'out',i,position(),[a,floor,b].map(fmt),hit&&[hit.kind||hit,hit.x,hit.z,hit.bottom,hit.top],step,grounded);
          return false
        }
        metrics.steps++;k++;
     }
     if(abs(P.y-h)>.262){fail('level',name,i,position(),[u,h,w]);return false}
     distance+=d
   }
   metrics.metres+=distance;traces.push([name,reverse,k,fmt(distance),fmt(rise)]);return true
 }
 const pt=(p,j)=>[p.x-p.dz*j,p.y+(p.roll||0)*j,p.z+p.dx*j];
 const oldStar=StarIsle10.routes[2].samples;
 for(let r of M.rows){
   const road=r.type==='road',P0=r.pts;
   let grade=0,minCurvature=999,maxTerrain=-999;
   for(let i=0;i<P0.length;i++){
     const p=P0[i];
     if(i){
       const last=P0[i-1],l=p.l-last.l;
       grade=max(grade,abs(p.y-last.y)/l);
       minCurvature=min(minCurvature,l/max(.0001,hypot(p.dx-last.dx,p.dz-last.dz)))
     }
     for(let u=-6;u<=6;u++){
       const [x,y,z]=pt(p,p.w*u/6);
       const inc=groundY(x,z)-y;
       maxTerrain=max(maxTerrain,inc);
       if(inc>.024)fail('earth',r.id,i,x,z,inc);
       metrics.coverage++
     }
     if(road)for(let u of [-1.78,1.78]){
       const [x,y,z]=pt(p,u);
       for(let t of [-1.97,0,1.97]){
         const xx=x+t*p.dx,zz=z+t*p.dz;
         if(t!==0&&(i<2||i>P0.length-3))continue;
         const nextY=supportAt(xx,zz,y,.302);
         const a=solidAtFoot(xx,zz,nextY,1.161,3.12,false);
         if(a)fail('vehicle',r.id,i,xx,zz,a.kind||a);
         metrics.drive++
       }
     }
   }
   metrics.grades.push([r.id,fmt(grade),fmt(r.length),fmt(minCurvature),fmt(maxTerrain)]);
   metrics.terrainMax=max(metrics.terrainMax,maxTerrain);
   for(let u of road?[0,-1.84,1.84,-4.914,4.914]:[0,-1.06,1.06]){
     const pts=P0.map(p=>pt(p,u));
     for(let rev of [0,1])walk(r.id+u,pts,rev)
   }
 }
 for(let j of M.joints){
    const {x,z,y}=j;
    walk('junction',[[x,y,z-7.05],[x,y,z],[x+5,y,z]]);
    walk('junction2',[[x-5,y,z],[x,y,z],[x,y,z-7.05]])
 }
 const e=M.roads[0].pts[0];
 for(let lane of [-7.53,-4.07,-1.67,0,1.67,4.07,7.53]){
    const p=pt(e,lane),path=[[p[0]+5,p[1],p[2]],p,[p[0]-5,p[1],p[2]]];
    walk('city'+lane,path);walk('city'+lane,path,true)
 }
 for(let p of oldStar)if(p.x>=4700&&p.z> -3560){
   for(let h of [-2.386,0,2.386]){
      const d=abs(M.delta(p.x+p.nz*h,p.z-p.nx*h));metrics.trailDelta=max(metrics.trailDelta,d);
      if(d>.0001)fail('changed trail',p.x,p.z)
   }
 }
 const interval=oldStar.filter(p=>p.x>=4700&&p.z>=-3560);
 for(let s of [-.99,0,.99]){
    let path=interval.map(p=>[p.x+s*p.nz,p.y,p.z-s*p.nx]);
    for(let rev of [0,1])walk('star route'+s,path,rev)
 }
 for(let [k,a,b] of [[M.mist,M.paths[0].pts.at(-1),M.paths[1].pts[0]],[M.bay,M.paths[2].pts.at(-1),M.paths[3].pts[0]]]){
   for(let rev of [0,1])walk('join '+k.j,[v(a),v(k),v(b)],rev)
 }
 for(let e of M.entrances){
   const b=e.b,depth=b.d*.5;
   for(let u of [-1.6,0,1.6]){
     const A=v(b.at(u,0,depth+.127)),B=v(b.at(u,0,b.front)),C=v(b.at(u,0,b.front+1.327));
     B[1]=e.yAt(B[0],B[2]);C[1]=e.yAt(C[0],C[2]);
     for(let rev of [0,1])walk(b.id+':'+u,[A,B,C],rev)
   }
   if(!b.id.startsWith('jw'))continue;
   metrics.landings++;
   for(let x=-b.w/2;x<=b.w/2;x+=1)for(let z=-b.d/2;z<=b.d/2;z+=1){
     const p=b.at(x,0,z);
     const h=groundY(p.x,p.z);
     if(h>b.y+.002)fail('terrain pad',b.id,h-b.y);
     // A bathing platform or the first stair can be above the pad.
     // Verify the slab itself independently of the highest walkable step.
     const deck=(walls.get(locKey(p.x,p.z))||blank).some(r=>r.kind==='slab'&&
       abs(r.top-b.y)<.002&&r.bottom<=b.y-.38&&hit(r,p.x,p.z,.002));
     const surface=surfaceAt(p.x,p.z,b.y);
     if(!deck||surface<b.y-.002||surface>b.y+stepLimit+.002)fail('foundation',b.id,x,z,surface-b.y,deck);
     metrics.coverage++
   }
 }
 for(let act of M.views)if(blocked(act.x,act.z,act.y))fail('bad view',act.id);
 clearKeys();place(old.x,old.z,old.yaw,old.pitch,old.y);state.peer=peer;state.started=started;sound.enabled=snd;
 metrics.metres=fmt(metrics.metres);
 return {metrics,traces,errors}
 }finally{partial9.traffic=parked}
})()
