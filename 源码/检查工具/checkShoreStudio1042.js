// Standalone offline district check. Run from a fresh started visitor, no network.
(()=>{
 const failed=[],R={levels:0,returns:0,passes:0,actions:0,sessions:0,steps:0,failed};
 const anchors=[[5.64,0],[0,-3.928],[0,2.524],[0,0],[0,4.3],[0,2.71],[0,-4.13]];
 const initial={...P},previous=state.seat;
 function clear(x,z,y){
   const h=walkSupport10(x,z,y,bodyRadius);
   return abs(h-y)<.052&&!solidAtFoot(x,z,h,bodyRadius,bodyHeight,false)
 }
 // Search a standing route, then replay it in both directions with the
 // same per-step support, slope, swept-door and obstruction checks as play.
 function route(a,b){
   const gap=.187,closed=new Set([0]),list=[{...a,i:0,j:0}];
   for(let k=0;k<list.length;k++){
     const t=list[k];
     if(hypot(t.x-b.x,t.z-b.z)<gap*.805){
        const chain=[b];for(let v=t;v;v=v.prev)chain.push(v);
        return chain.reverse()
     }
     for(let d=0;d<4;d++){
        const i=t.i+[0,1,0,-1][d],j=t.j+[1,0,-1,0][d],key=i*1024+j;
        if(abs(i)>72||abs(j)>73||closed.has(key))continue;
        closed.add(key);
        const x=a.x+i*gap,z=a.z+j*gap;
        if(clear(x,z,a.y))list.push({x,z,i,j,prev:t})
     }
   }
 }
 function play(path){
   for(const t of path){
     const x=P.x,z=P.z,N=Math.max(1,Math.ceil(hypot(t.x-x,t.z-z)/.095));
     for(let i=1;i<=N;i++){
       if(!traverseGround(x+(t.x-x)*i/N,z+(t.z-z)*i/N)||abs(P.y-path[0].y)>.06)throw Error('walk '+P.x.toFixed(3)+' '+P.z.toFixed(3));
       R.steps++
     }
   }
 }
 function at(p){place(p.x,p.z,p.yaw||0,-.113,p.y)}
 try{
   const zones=ShoreStudio1042.sections;
   if(zones.length!==7)throw Error('shore sections');
   for(let i=0;i<zones.length;i++){
     const z=zones[i],base={x:z.x+anchors[i][0],z:z.z+anchors[i][1],y:z.y};
     R.levels++;
     for(const d of z.doors){
       try{at(d.from);play([d.from,d.point,d.inside,d.point,d.from]);R.passes+=2}
       catch(e){failed.push([z.id,d.name,String(e)])}
     }
     for(const p of [...z.places,...z.interactive]){
       try{
         at(base);
         if(!clear(p.x,p.z,p.y))throw Error('blocked');
         const path=route(base,p);if(!path)throw Error('unreachable');
         play(path);
         if(p.act){
           discover();
           if(state.nearest!==p.act)throw Error('key '+state.nearest?.label);
           R.actions++;
           if(p.txt.includes('小坐')){
              for(const slot of [0,1]){
                state.seat=slot;discover();interact();
                if(Trips.active?.kind!=='lakeBooth1042')throw Error('not sitting');
                for(let k=0;k<62;k++)Trips.tick(1/60);
                Trips.press('KeyC');Trips.lens();Trips.cast(state.time,1/60);
                if(!partnerModels[slot].root.visible||!Number.isFinite(cam.position.y))throw Error('seat view');
                Trips.press('KeyE');
                if(Trips.active||solidAtFoot(P.x,P.z,P.y)||hypot(P.x-p.x,P.z-p.z)>.13)throw Error('exit');
                R.sessions++
              }
           }
         }
         play(path.reverse());R.returns++
       }catch(e){failed.push([z.id,p.txt||p.name,p.x,p.z,String(e)]);if(Trips.active)Trips.leave(true)}
     }
   }
 }finally{state.seat=previous;at(initial)}
 return R
})()
