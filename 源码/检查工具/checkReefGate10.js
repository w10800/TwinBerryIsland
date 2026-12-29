(()=>{
 'use strict';
 const q=partial9.reefGate,A=CoastRide10,S=CoastLink100,{X,Z,R,T,outer,inner,centerZ}=q;
 const issues=[],summary={mesh:0,poses:0,tracks:0,chassis:0,walks:0,rolling:0,steps:0,waits:0,release:0,
     tyre:0,kerb:99,border:99,roadError:0,step:0,radii:0,station:0,faces:0};
 const check=(ok,name,...rest)=>{if(!ok&&issues.length<24)issues.push([name,...rest])};
 const prev={...P},save={...state};
 const moving=['traffic','road','greenway','liner','coastRide','riverRide','guests'];
 const copies=moving.map(k=>partial9[k]),actors=people.map(o=>o.act);
 const triangles=[],cameraRows=[];
 const point=v=>+v.toFixed(4);
 const old=CoastLink100.routes.find(r=>r.key==='reef').rows;
 function index(mesh){
    const g=mesh.geometry,p=g.attributes.position,i=g.index?.array,
       marks=g.attributes.roadGuide10,main=g.attributes.zone100;
    check(marks?.count===p.count||main?.count===p.count&&g.attributes.uv?.count===p.count,'路基和磨耗带顶点',mesh.name);
    for(let k=0;k<p.count;k++){
       if(!Number.isFinite(p.getZ(k)+p.getX(k)+p.getY(k)))check(false,'路面坐标',mesh.name,k);
       if(marks&&(!Number.isFinite(marks.getX(k)+marks.getY(k))||marks.getY(k)<2||marks.getY(k)>6.47))check(false,'轨迹坐标',mesh.name,k)
    }
    for(let j=0;j<i.length;j+=3){
        const u=i[j],v=i[j+1],w=i[j+2],x=p.getX(u),y=p.getY(u),z=p.getZ(u);
        if(z<1889)continue;
        const a=p.getX(v)-x,b=p.getZ(v)-z,c=p.getX(w)-x,d=p.getZ(w)-z,k=a*d-b*c;
        check(Number.isFinite(k)&&abs(k)>1e-8,'路床退化',j);
        triangles.push({x,y,z,a,b,c,d,dy:p.getY(v)-y,ey:p.getY(w)-y,k});
        summary.faces++
    }
 }
 function height(x,z){
    for(const t of triangles){
       let u=x-t.x,v=z-t.z,w=(u*t.d-v*t.c)/t.k,r=(v*t.a-u*t.b)/t.k;
       if(w<-.0002||r<-.0002||w+r>1.0002)continue;
       return t.y+w*t.dy+r*t.ey
    }
    return -99
 }
 function roadEdge(x,z){
    const across=abs(x-X);
    if(z>=T){const r=hypot(across,z-T);return min(outer-r,r-inner)}
    if(z>=Z)return min(q.width(z)-across,z>=1930.872?across-q.bed(z):99);
    let i=old.length-1;
    while(i&&z<old[i-1].z)i--;
    const b=old[i],a=old[i-1],f=clamp((z-a.z)/(b.z-a.z),0,1);
    const approach=S.routes.find(r=>r.key==='reef');
    const w=approach.profile(approach.length-(a.d+(b.d-a.d)*f)).w;
    const dx=x-a.x-(b.x-a.x)*f;
    return w-abs(dx)*(a.u+(b.u-a.u)*f)
 }
 function chase(path,v){
    const first=path[0];
    const h=surfaceAt(first[0],first[1],100);
    place(first[0],first[1],0,0,h);state.travel=v?'scooter':'';
    for(let j=1;j<path.length;j++){
       const [x,z]=path[j-1],[u,w]=path[j],n=Math.ceil(hypot(u-x,w-z)/.113);
       P.yaw=atan(u-x,z-w);
       for(let i=1;i<=n;i++){
           const a=x+(u-x)*i/n,b=z+(w-z)*i/n,last=P.y;
           const free=traverseGround(a,b);
           const d=abs(P.y-last);
           summary.step=max(summary.step,d);summary.steps++;
           if(!free||!grounded||d>.179){
              const item=solidAtFoot(a,b,supportAt(a,b,P.y),v?.378:.266,1.93,false);
              check(false,'无障碍',v,j,point(a),point(b),point(P.y),item?.kind||item,point(d));return
           }
       }
    }
    if(v)summary.rolling++;else summary.walks++
 }
 function atan(x,z){return Math.atan2(x,z)}
 try{
   for(const k of moving)if(partial9[k])partial9[k]=null;
   for(const actor of people)actor.act=null;
   state.peer=null;state.boat=false;
   q.base.traverse(o=>{if(o.isMesh&&o.material===q.tar)index(o)});
   S.root.traverse(o=>{if(o.isMesh&&o.material===Boulevard10.finishAsphalt())index(o)});
   for(let j=0;j<=160;j++){
      const z=Z-.4+.0317*j;
      for(let k=-11;k<=11;k++){
         const x=X+k*.517,y=height(x,z),sol=surfaceAt(x,z,q.linkY(z));
         summary.mesh++;const d=abs(sol-y);summary.roadError=max(summary.roadError,d);
         check(d<.039,'桥面接缝',point(x),point(z),point(y),point(sol))
      }
   }
   for(let j=0;j<=100;j++){
      for(const r of [inner+.39,R-1.022,R,R+1.022,outer-.263]){
         const x=X-cos(PI*j/100)*r,z=T+sin(PI*j/100)*r,y=height(x,z),sol=surfaceAt(x,z,4.1);
         summary.mesh++;summary.roadError=max(summary.roadError,abs(sol-y));
         check(abs(sol-y)<.014,'回车实体',j,r,point(y),point(sol))
      }
   }
   const stop=A.routes[2].start,from=stop-13.225,to=stop+A.dwell+6.32;
   const p={};
   for(let i=0;i<=(to-from)/.013;i++){
      A.sample(from+i*.013,p);if(p.z<1901.22||p.z>T+5.5)continue;
      summary.poses++;
      if(p.z>T+.768){
         check(p.s>.071&&abs(hypot(p.x-X,p.z-T)-R)<.022,'回转方向与半径',point(p.x),point(p.z),point(p.s));
         summary.radii++
      }
      if(i%72===0)cameraRows.push([point(p.x),point(p.y),point(p.z),point(p.age)]);
      for(const u of [-3.62,-2.019,0,2.019,3.62]){
         for(const v of [-1.383,-1.087,0,1.087,1.383]){
            const x=p.x+u*p.s+v*p.c,z=p.z-u*p.c+v*p.s,y=p.y+u*Math.tan(p.pitch);
            const edge=roadEdge(x,z),geo=height(x,z),sup=surfaceAt(x,z,y);
            const error=abs(y-geo);
            if(abs(u)===2.019&&abs(v)===1.087){
               summary.tracks++;summary.tyre=max(summary.tyre,error);
               summary.kerb=min(summary.kerb,edge);
               check(edge>.092&&error<.106&&abs(sup-geo)<.05,'轮迹',point(p.age),point(x),point(z),point(edge),point(geo),point(sup))
            }
            if(abs(v)===1.383){
               summary.chassis++;summary.border=min(summary.border,edge);
               const solid=solidAtFoot(x,z,y+.183,.052,3.071,false);
               check(!solid&&edge>-.049,'车身外摆',point(p.age),point(x),point(z),point(edge),solid?.kind||solid)
            }
         }
      }
   }
   const center=[[X,1927.51],[X,1934],[X,1940],[X,1952],[X,1959]];
   const plaza=[[2448.984,1934.1],[2448.984,1956.2],[2440,1956.2],[2440,1960.1]];
   for(let a of [center,plaza,[[X-8.841,centerZ],[X+8.861,centerZ]],...[-1,1].map(k=>[
     [X+k*6.747,1923],[X+k*6.748,1925],[X+k*8.011,1929.13],[X+k*8.949,1934.1]] )]){
      chase(a,false);chase(a.slice().reverse(),false)
   }
   const turn=[[X-4.12,1923]];
   for(let i=0;i<=16;i++)turn.push([X-q.lane(1925+i),1925+i]);
   for(let i=0;i<=100;i++)turn.push([X-R*cos(PI*i/100),T+R*sin(PI*i/100)]);
   for(let i=16;i>=0;i--)turn.push([X+q.lane(1925+i),1925+i]);
   turn.push([X+4.12,1923]);
   chase(turn,true);
   const a=A.stations[2];check(a.id==='coastReef10','码头站点');
   for(let i of [0,1]){
      const u=A.curb(a,i);
      check(!solidAtFoot(u.x,u.z,u.y,.334,1.91,false)&&a.canUse(u),'站台',i,u);summary.station++
   }
   if(typeof Arteries10!=='undefined'){
      const roads=Arteries10.routes;
      summary.joins=0;
      for(const r of roads)for(const end of [0,1]){
         const p=end?r.points.at(-1):r.points[0],port=end?r.portB:r.portA;
         const town=Boroughs10.towns.find(t=>t.key===(end?r.b:r.a)),h=port==='W'||port==='E';
         const arm=town.streets.find(s=>s.orientation===h&&!s.j);
         const u=port==='E'||port==='S'?arm.b:arm.a,v=arm.cross+arm.bend(u);
         check(hypot(p[0]-(h?u:v),p[1]-(h?v:u),p[2]-town.G)<.052,'外环接线',r.id,port);
         summary.joins++
      }
      const r=roads.find(p=>p.a==='work'&&p.b==='reef');
      const sign=Arteries10.boards.find(p=>p.route===r.id&&p.to===r.b);
      summary.sign=abs(sign.z+390);
      check(summary.sign>=51&&abs(sign.x-5469.046)<.013,'进近路牌',sign);
      for(let k of [-8.317,-4.487,-1.57,1.57,4.487,8.317]){
         const path=[];
         for(let d of [1.21,8,25,42,46]){const u=r.at(d,k);path.push([u.x,u.z])}
         chase(path,abs(k)<6)
      }
   }
   if(typeof Nature10!=='undefined'){
      let leaks=0;
      Nature10.forTrees(2840,148,48,(x,y,z)=>{
         if(z>=119&&z<=176&&abs(x-2840)<15.51)leaks++
      });
      check(!leaks,'机场南口禁植',leaks);
      for(const d of [-6.71,-4,-1.82,1.82,4,6.71]){
         const path=[[2840+d,118],[2840+d,146.6],[2840+d,176]];
         chase(path,abs(d)<6);
         chase(path.slice().reverse(),abs(d)<6)
      }
   }


   // Brake from free running. The same centreline is sampled again after
   // the crossing is vacated. Test the near and far sides of the turn.
   for(let dt of [.033,.164])for(let pad of [.366,.912])for(const [x,z,start,stopAfter] of [
       [X-4.69,centerZ,stop-12.6,stop-2.2],[X,T+R,stop-7.043,stop],
       [X+4.133,centerZ,stop-3.52,stop+A.dwell+2.306]
   ]){
      let age=start,p={},halt=false,passed=false;
      const user={x,z,y:4.06};
      for(let i=0;i<780;i++){
          A.sample(age,p);const rate=q.brake(p,user,pad);
          const dx=x-p.x,dz=z-p.z;
          const contact=abs(p.c*dx+p.s*dz)<1.236+pad&&abs(p.s*dx-p.c*dz)<3.561+pad;
          check(!contact,'弯道让行',x,z,point(age),point(rate),dt,pad);
          if(rate<.006){halt=true;break}
          age+=dt*rate;if(age>stopAfter)break
      }
      check(halt,'未停车',x,z,pad,dt,point(age));
      if(halt)summary.waits++;
      user.x=X+11.91;user.z=1943.1;
      for(let j=0;j<640;j++){
          const rate=q.brake(p,user,pad);
          A.sample(age+=dt*rate,p);
          if(age>stopAfter){passed=true;break}
      }
      if(passed)summary.release++;
      else check(false,'过街后未启动',x,z,pad,dt)
   }
   check(summary.waits===12&&summary.release===12&&summary.step<.098,'过街衔接',summary.step,summary.waits,summary.release);
 }finally{
   moving.forEach((k,i)=>{if(copies[i])partial9[k]=copies[i]});
   people.forEach((p,i)=>p.act=actors[i]);stopMotion();Object.assign(P,prev);Object.assign(state,save)
 }
 return {summary,failed:issues,cameraRows}
})()
