(()=>{
 const failed=[],segments=[],before={...P},startTime=state.time;
 let rides=0,checks=0,maxGap=0,reverse=0,leaps=0;
 const where=()=>[P.x,P.y,P.z].map(a=>+a.toFixed(4));
 function check(ok,issue,data){checks++;if(!ok&&failed.length<30)failed.push([issue,where(),data])}
 const go=dt=>{state.time+=dt;seek(dt)};
 const run=(duration,dt)=>{for(let u=0;u<duration-1e-6;u+=dt)go(min(duration-u,dt))};
 const F=n=>1.9+5.5*n;
 if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();state.ride=null;
 Guests9.clear();state.peer=null;sound.enabled=false;state.started=true;
 try{
  for(let n=0;n<5;n++)for(let s of [1,-1]){
    const h=F(s===1?n:n+1),end=F(s===1?n+1:n);
    const x=75+14.15*s,a=-318+(s>0?10.5:-.5),b=a-11*s,theta=s===1?0:PI;
    for(let dt of [1/120,1/60,.041,.103,.159])for(let lane of [0,-1.22,1.22]){
      clearKeys();place(x+lane,a+1.41*s,theta,0,h);
      keys.add('KeyW');run(.238,dt);clearKeys();
      let first=where(),off=null;
      check(s*(a-P.z)>-.3,'did not board',[n,s,dt,lane]);
      for(let j=0;j<Math.ceil(5.41/dt);j++){
        const z0=P.z,y0=P.y;
        go(dt);
        const dz=(z0-P.z)*s;
        if(dz<-.0001||s*(P.y-y0)<-.005)check(false,'backtrack',[s,z0,y0,dt]);
        if(!grounded||solidAtFoot(P.x,P.z,P.y,.259,1.76,false))check(false,'unsupported or blocked',[s,y0,dt]);
        if((a-P.z)*s>1.2&&(P.z-b)*s>1.2){
          const d=11/32,k=(a-P.z)*s/d,r=7.46*state.time;
          if(off==null)off=k-r;
          const gap=abs(k-r-off)*d;maxGap=max(maxGap,gap);
          check(gap<.011,'tread drift',[n,s,lane,dt,gap]);
          if(j*dt>.5)check(state.speed<.02,'idle rider walks',state.speed);
          const phase=(state.time*7.46*s%1+1)%1;
          const tread=Math.floor((-318+10.5-P.z+.0045)/d-phase)+1+phase;
          check(abs(P.y-F(n)-5.5*tread/32-.005)<.012,'feet above step',[s,dt,tread])
        }
      }
      const final=where();
      check(grounded&&abs(P.y-end)<.016&&s*(b-P.z)>.812&&s*(b-P.z)<.91,'step out',[s,n,dt,lane,first,final]);
      run(.61,dt);check(abs(P.z-final[2])<.001,'stationary exit',[s,n,dt,lane]);
      if(lane===0&&dt===.041)segments.push([s,n,first,final]);rides++
    }
    clearKeys();place(x,a+.2*s,theta,0,h);run(1.86,1/60);
    const startZ=P.z;keys.add('KeyS');run(.44,1/60);clearKeys();
    check((P.z-startZ)*s>1.48,'walking against belt',s);reverse++;
    run(.45,1/60);const z=P.z; jumpQueue=.171;go(1/60);run(.28,1/60);
    check(!grounded&&abs(P.z-z)<.075,'jump still bound to belt',[s,z]);
    run(5.15,1/60);check(grounded&&abs(P.y-end)<.021,'jump then resume',s);leaps++;
  }
 }finally{clearKeys();place(before.x,before.z,before.yaw,before.pitch,before.y);state.time=startTime}
 return JSON.stringify({failed,segments,rides,reverse,leaps,maxGap,checks})
})()
