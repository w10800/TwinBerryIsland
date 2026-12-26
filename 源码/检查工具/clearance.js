(()=>{
 let stations=[],gaps=[],f=n=>+n.toFixed(2),errors={};
 for(let [j,g] of Ridge.guides.entries())for(let k of [-1,1]){
   let minTerrain=200,minRock=200;
   for(let i=0;i<=460;i++){
     let t=i/460,v=g.socket(t,k),a=g.axis(t);
     const add=(type,x,z)=>{let n=j+'/'+k+'/'+type;let q=errors[n];if(!q)errors[n]=[i,i,...[x,v.y,z].map(f)];else q[1]=i};
     for(let u of [-.913,-.454,0,.454,.913])for(let d of [-1.05,-.45,0,.45,1.05]){
       let x=v.x+u*cos(a)+d*sin(a),z=v.z-u*sin(a)+d*cos(a),floor=v.y-.213,ceiling=v.y+2.415;
       let h=Ridge.height(x,z),r=Cladding.top(x,z,ceiling);
       if(h>floor)add('terrain',x,z);
       if(r>floor)add('basalt',x,z);
       minTerrain=min(minTerrain,floor-h);minRock=min(minRock,floor-r);
       for(let wall of walls.get(locKey(x,z))||[]){
         if(wall.kind==='bay'||!hit(wall,x,z,.018)||wall.top<=floor||wall.bottom>=ceiling)continue;
         add(wall.kind+' '+f(wall.x)+' / '+f(wall.z),x,z);
       }
     }
     if(Ridge.height(v.x,v.z)>v.y+2.416||Cladding.body(v.x,v.z,v.y+2.46,3.485))add('hanger / terrain',v.x,v.z);
     for(let w of walls.get(locKey(v.x,v.z))||[]){
       if(w.kind==='bay'||!hit(w,v.x,v.z,.116)||w.top<=v.y+2.415||w.bottom>=v.y+5.894)continue;
       add('hanger '+w.kind+f(w.x)+' '+f(w.z),v.x,v.z)
     }
   }
   gaps.push([j,k,f(minTerrain),f(minRock)])
 }
 for(let i of ['middle','high']){warpTo(i);discover();stations.push([i,P.x,P.y,P.z,state.nearest?.label])}
  const zips=[];
 for(let seat of [0,1]){
   state.seat=seat;
   warpTo('zip');discover();
   if(state.nearest?.label!=='滑向森林空地')errors['zip'+seat]=String(state.nearest?.label);
   else{
     interact();let ride=state.ride;
     for(let n=0;n<=1000;n++){
      ride.step(n/1000,P);
      const k=solidAtFoot(P.x,P.z,P.y,bodyRadius,bodyHeight,false);
      if(k)zips.push([n,k.kind||k])
     }
     state.ride=null;ride.done?.();stopMotion()
   }
 }
 state.seat=0;
 return JSON.stringify({gaps,errors,stations,cases:461*4+2002,zips:zips.slice(0,8),failed:[...Object.keys(errors),...zips.slice(0,8)]})
})()
