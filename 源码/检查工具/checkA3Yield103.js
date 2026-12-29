(()=>{
 // Idle solo profile only. Position the real A3 at several points relative
 // to the airport crosswalk. Keep collision detection and the bus clock on.
 if(Trips.active||state.joined||state.peer||state.travel||state.ride||state.boat||state.modal)throw Error('请用单人空闲页');
 const A=CoastRide10,before={...P},ticker=state.time,safe={...state},eye=cam.clone();
 const old=A.buses.map(o=>[{...o.p},o.brake]),result={failed:[],cases:0,steps:0,pauses:0,worst:0};
 const hit=(v,...why)=>{if(!v&&result.failed.length<16)result.failed.push(why);return v};
 try{
   clearKeys();state.started=true;state.time+=.173;
   place(2700,70.15,0,0,1.704);cam.position.set(P.x,3.45,P.z);A.tick(state.time,.031);
   for(const [leg,z,lim,dir] of [[3,43.586,2700,-1],[3,66.913,2700,1],
       [0,2421.125,704.85,1],[0,2421.125,749.15,1],[3,2458.875,704.85,-1],[3,2458.875,749.15,-1]]){
     const p=A.routes[leg],t0=p.start,hall=lim===2700;
     const axis=q=>hall?q.x:q.z,cross=q=>hall?q.z:q.x;
     const row=p.points.find((a,i)=>i&&dir*(axis(a)-lim)>=0&&dir*(axis(p.points[i-1])-lim)<0&&abs(cross(a)-z)<.034);
     if(!hit(row,'airport crossing',z))continue;
     let low=t0+row.time-4,hi=t0+row.time+.01;
     for(let i=0;i<25;i++){
       const mid=(low+hi)*.5;if((axis(A.sample(mid))-lim)*dir<0)low=mid;else hi=mid
     }
     for(const side of [-1,1])for(const delta of [-4.25,-2.94,-1.14,-.71,-.39,-.25,-.13,-.04,.24]){
       const age=(low+hi)*.5+delta;
       for(const vehicle of A.buses)A.sample(age+vehicle.slot*A.interval,vehicle.p);
       const start=z+side*(hall?4.02:3.03);
       state.travel='';
       if(hall)place(lim,start,side>0?0:PI,0,1.704);
       else place(start,lim,-side*PI/2,0,16.734);
       state.time+=.016;
       let wait=0;
       keys.add('KeyW');
       for(let i=0;i<278;i++){
         const dt=.031,prior=cross(P);state.time+=dt;
         cam.position.set(P.x,3.34,P.z);A.tick(state.time,dt);seek(dt);
         if(abs(cross(P)-prior)<.0005)wait++;else wait=0;
         if(wait===2)result.pauses++;
         hit(!A.contact(P.x,P.z,P.y,bodyRadius-.0001,bodyHeight),'overlap',z,side,delta,i,P.x,P.z);
         result.worst=max(wait,result.worst);result.steps++;
         if(side*(cross(P)-z)<-3.6)break
       }
       clearKeys();
       const b=A.buses[0];
       hit(side*(cross(P)-z)<-3.6,'blocked',z,side,delta,P.z,b.p.x,b.p.z,b.brake);
       result.cases++
     }
   }
   hit(result.cases===108&&result.worst<=118,'timing',result.cases,result.worst)
 }finally{
    clearKeys();Object.assign(P,before);Object.assign(state,safe);state.time=ticker;
    cam.copy(eye);cam.updateMatrixWorld(true);
    A.buses.forEach((o,i)=>{Object.assign(o.p,old[i][0]);o.brake=old[i][1]});
    A.tick(ticker,0)
 }
 return result
})()
