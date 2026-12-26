(()=>{
 const input=['peak','hall','wheel','race','cave','coral','cable','high','middle','lodge','zipLift','falls','zip'];
 let bad=[],blocked={},cases=0;
 const pick=n=>R8.hash(n,834),ran=(a,b)=>R8.hash(a*431+b,678);
 const f=n=>+n.toFixed(3),pt=()=>[f(P.x),f(P.y),f(P.z)];
 state.ride=null;state.started=true;state.modal='';state.peer=null;
 let dt=1/180;
 for(let j=0;j<346;j++){
   let site=input[j%input.length];
   keys.clear();warpTo(site);
   P.yaw=pick(3*j)*TAU;
   if(j%3===0)toggleTravel();
   keys.add('KeyW');keys.add('ShiftLeft');
   for(let i=0;i<914;i++){
    if(i%83===0)P.yaw+=ran(i,j)*1.33-.665;
    if(i%174===0&&j%2)jumpQueue=.18;
    let old=P.y;state.time+=dt;seek(dt);
    if(i%9===2)Trips.cast(state.time,.05);
    let v=solidAtFoot(P.x,P.z,P.y),d=P.y-old;
    cases++;
    if(v||d>.43&&old>.133){
      const id=site+' '+(v?.kind||v||'height');
      if(!blocked[id]){
        let a=[site,j,i,f(old),pt(),v?.kind||v,v?.x,v?.z,v?.top,v?.bottom,Cladding.top(P.x,P.z),f(Ridge.height(P.x,P.z)),state.travel];
        bad.push(a)
      }
      blocked[id]=(blocked[id]||0)+1
    }
   }
   keys.clear()
 }
 return JSON.stringify({cases,blocked,bad})
})()
