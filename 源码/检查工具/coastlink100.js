(()=>{
 const failed=[],links=[],S=CoastLink100;
 let steps=0,foot=0,passes=0,highest=0,dist=0;
 const f=x=>Math.round(x*100)/100,issue=(...a)=>{if(failed.length<32)failed.push(a)};
 for(let r of S.routes){
    let lift=0,miss=0;
    const at=(q,k)=>[q.x+q.u*k,q.z+q.v*k,q.h];
    const drive=(q,k)=>at(q,r.lateral(q.d,k));
    for(let [ix,p] of r.rows.entries()){
       const h=p.h;
       for(let k of [-.98,-.632,0,.632,.98]){
          const [x,z]=at(p,k*p.w),y=groundLevel(x,z,h),level=surfaceAt(x,z,h);
          if(abs(y-h)>.162||abs(level-h)>.236||!inLagoon(x,z)){
             if(miss++<6)issue(r.key,'ground',ix,k,f(x),f(z),f(h),f(y),f(level))
          }
       }
       if(ix>0){
          const a=r.rows[ix-1];
          lift=max(lift,abs(h-a.h)/a.length)
       }
    }
    highest=max(highest,lift);
    if(lift>.141)issue(r.key,'grade',lift);
    if(abs(r.rows[0].h-r.start)>.215||abs(r.rows.at(-1).h-r.end)>.215)issue(r.key,'ends');
    for(let k of [0,-.38,.38,-.781,.781]){
       for(let dir of [-1,1]){
         const a=r.rows[dir>0?r.startRow:r.n],b=drive(a,k*a.w);place(b[0],b[1],0,0,b[2]);state.travel=k?'scooter':'';
         let ok=true;
         for(let i=dir>0?r.startRow+1:r.n-1;i>=r.startRow&&i<=r.n&&ok;i+=dir){
            const p=r.rows[i],s=drive(r.rows[i-dir],k*r.rows[i-dir].w),e=drive(p,k*p.w),l=hypot(e[0]-s[0],e[1]-s[1]),n=Math.ceil(l/.153);
            P.yaw=Math.atan2(e[0]-s[0],s[1]-e[1]);
            for(let j=1;j<=n;j++){
                const x=s[0]+j/n*(e[0]-s[0]),z=s[1]+j/n*(e[1]-s[1]),y=s[2]+j/n*(e[2]-s[2]);
                steps++;
                const free=traverseGround(x,z);
                if(!free||abs(P.y-y)>.293||hypot(P.x-x,P.z-z)>.083){
                   const r0=solidAtFoot(x,z,y,.43,1.994,false)||[-.38,.515].map(i=>solidAtFoot(x+i*sin(P.yaw),z-i*cos(P.yaw),y,.166,1.22,false)).find(q=>q);
                   issue(r.key,'travel',f(x),f(z),f(y),f(P.y),k,dir,free,r0?.kind||r0,r0?.x,r0?.z,f(supportAt(x,z,P.y,.378)));
                   ok=false;break
                }
            }
         }
         if(ok){passes++;dist+=r.length-r.landing}
       }
    }
    links.push([r.key,r.n,f(r.length),f(lift*100),miss])
 }
 clearKeys();place(1.523,-23.619,PI,0,1.622);
 return JSON.stringify({steps,passes,dist:f(dist),highest,links,failed})
})()
