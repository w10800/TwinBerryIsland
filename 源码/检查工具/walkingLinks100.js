(()=>{
 const failed=[],links=[],save={...P},wasOn=sound.enabled,peer=state.peer,seat=state.seat;
 let samples=0,count=0;
 if(Trips.active)Trips.leave(true);
 if(state.modal)closeSheet();
 sound.enabled=false;state.peer=null;state.started=true;state.seat=0;
 function walk(p){
   const gap=()=>hypot(P.x-p.x,P.z-p.z),d=gap();
   if(d<.127)return;
   let last=d,stalled=0;
   keys.add('KeyW');
   for(let j=0;j<d*32+28&&gap()>.159;j++){
      P.yaw=Math.atan2(p.x-P.x,P.z-p.z);
      state.time+=.014;seek(.014);samples++;
      let now=gap();if(abs(last-now)<.001){if(++stalled>13)break}else stalled=0;
      last=now
   }
   clearKeys();stopMotion();
   if(gap()>.268||abs(P.y-p.y)>.616||blocked(P.x,P.z,P.y)){
     const m=(walls.get(locKey(P.x,P.z))||[]).filter(o=>o.top>P.y+.01&&o.bottom<P.y+1.86&&hit(o,P.x,P.z,.405));
     throw Error(JSON.stringify([[p.x,p.y,p.z],[P.x,P.y,P.z],m.slice(0,3).map(o=>[o.kind,o.x,o.z,o.top])]))
   }
   count++
 }
 try{
   for(let [i,link] of LakeLinks100.links.entries()){
     try{
        const a=link.points[0],track=link.points.filter((_,j)=>j%4===0),q=LakeWalk100.sites[i];
        const row={id:link.id,metres:link.metres,count:link.points.length,start:a,end:link.points[link.points.length-1]};links.push(row);
        const first=link.points[1],len=hypot(first.x-a.x,first.z-a.z);
        const home={x:a.x-(first.x-a.x)/len*(i?.762:1.58),z:a.z-(first.z-a.z)/len*(i?.762:1.58)};
        home.y=surfaceAt(home.x,home.z,a.y);
        place(home.x,home.z,0,0,home.y);stopMotion();
        if(!link.points.every(p=>Number.isFinite(p.x+p.y+p.z)&&partial9.walk100.reserved(p.x,p.z,0)))throw Error('map path');
        const near=track.reduce((v,p)=>hypot(p.x-link.entryHut.x,p.z-link.entryHut.z)<hypot(v.x-link.entryHut.x,v.z-link.entryHut.z)?p:v,track[0]);
        track.splice(track.indexOf(near)+1,0,link.entryHut,near);
        const route=[...track,row.end,...q.track.filter((_,j)=>j%5===0),q.station];
        for(let p of route)walk(p);
        discover();if(state.nearest!==q.trigger)throw Error('no lakeside activity');
        for(let p of route.reverse())walk(p);
        walk(home)
     }catch(e){failed.push([link.id,e.message]);clearKeys()}
   }
 }finally{
   place(save.x,save.z,save.yaw,save.pitch,save.y);sound.enabled=wasOn;state.peer=peer;state.seat=seat;clearKeys()
 }
 return JSON.stringify({count,samples,links,failed})
})()
