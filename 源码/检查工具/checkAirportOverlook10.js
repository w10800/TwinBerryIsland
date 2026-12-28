(()=>{
 const A=partial9.airportOverlook;
 const summary={samples:0,routes:0,rails:0,roofs:0,actions:0,seats:0,links:0,step:0,err:0,checks:0},failed=[];
 const report=()=>({summary,failed});
 const {min,max,hypot,atan2,abs,ceil}=Math,t=n=>Math.round(n*10000)/10000;
 function check(ok,...m){summary.checks++;if(!ok&&failed.length<24)failed.push(m);return ok}
 if(!check(A&&A.stops.length===3&&A.shots.length===3,'object')||!check(!Trips.active&&!state.travel&&!state.joined&&!state.ride,'single'))return report();
 const saved={...P},point=p=>[p.x,p.y,p.z],base=A.path[0];
 const trip=(list,mode,name,rev=false,delta=0)=>{
   const pts=rev?list.slice().reverse():list;
   state.travel=mode;
   place(pts[0][0],pts[0][2],0,0,pts[0][1]);state.travel=mode;
   const r=mode?.378:.266;
   for(let i=1;i<pts.length;i++){
      const [x,y,z]=pts[i-1],[u,h,v]=pts[i],dx=u-x,dz=v-z,d=hypot(dx,dz);
      if(d<.001)continue;
      P.yaw=atan2(dx,-dz);
      const n=ceil(d/.187);
      for(let j=1;j<=n;j++){
         const k=j/n,X=x+k*dx,Z=z+k*dz,H=y+(h-y)*k,old=P.y;
         const moved=traverseGround(X,Z),hit=solidAtFoot(X,Z,P.y,r,1.822+(mode?.168:0),false);
         const step=abs(P.y-old),err=abs(P.y-H);
         summary.samples++;summary.step=max(step,summary.step);summary.err=max(err,summary.err);
         if(!check(moved&&!hit&&Number.isFinite(P.y)&&err<.115&&step<.104&&hypot(P.x-X,P.z-Z)<.005,'route',name,mode||'walk',delta,rev,i,X,H,Z,P.y,hit?.kind||hit))return
      }
   }
   summary.routes++
 };
 try{
    for(let s of [-1,0,1]){
       const off=s*1.279,gate=[A.landing.x,A.landing.y+off*base.slope,A.landing.z+off];
       const path=[gate,...A.path.slice(0,-1).map(q=>A.edge(q,off))];
       for(let reverse of [false,true])for(let mode of ['','scooter'])trip(path,mode,'R31',reverse,off)
    }
    const garden=[...A.garden.map(point),[A.court.x-3.06,A.court.y,A.court.z],[A.court.x-2.77,A.court.y,A.court.z+2.412]];
    for(let rev of [false,true])for(let mode of ['','scooter'])trip(garden,mode,'court',rev);
    state.travel='';
    for(let p of A.path)if(p.j>1)for(let s of [-1,1]){
       const a=A.edge(p,s*(p.w-.079)),hit=solidAtFoot(a[0],a[2],a[1],.083,1.713,false);
       check(!!hit,'rail',p.j,s);summary.rails++
    }
    for(let [x,y,z]of A.roofs){
       const top=supportAt(x,z,y+.968,.097),hit=solidAtFoot(x,z,y-.4,.097,1.23,false);
       check(abs(top-y)<.023&&!!hit,'roof',x,y,z,top,!!hit);summary.roofs++
    }
    for(let a of A.actions){
       const h=supportAt(a.x,a.z,a.y,.282),hit=solidAtFoot(a.x,a.z,h,.283,1.85,false);
       check(abs(h-a.y)<.093&&!hit,'action',a.label,a.x,a.z,a.y,h,hit?.kind||hit);summary.actions++
    }
    for(let p of A.seats){
       check(!!solidAtFoot(p.x,p.z,p.y,.16,1.22,false),'seat',p.x,p.z);
       summary.seats++
    }
    for(let s of [-.64,0,.64]){
       const p=A.entry,x=p.x+s,h=supportAt(x,p.z,p.y,.276),hit=solidAtFoot(x,p.z,h,.276,1.87,false);
       check(!hit&&abs(h-p.y)<.014&&hypot(A.primary.x-x,A.primary.z-p.z)<A.primary.range,'entry',x,h,p.z)
    }
    if(typeof IslandLines10!=='undefined'){
       const g=IslandLines10.survey(),slot=id=>g.stops.get(id);
       for(let [a,b]of [['wardstep','wingGate10'],['wardsouth','wingGate10'],['wingGate10',A.id]]){
          const u=slot(a),v=slot(b),f=(x,y)=>x?.edges?.find(e=>!e.line&&e.to===y);
          if(check(f(u,v)?.metres>100&&f(v,u)?.metres>100,'network',a,b))summary.links++
       }
    }
 }finally{state.travel='';place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y)}
 summary.err=t(summary.err);summary.step=t(summary.step);
 return report()
})()
