(()=>{
 // Follow both directions of every visible spur between the sidewalk and the
 // actual activity entrance. Exercise the front and rear wheels independently.
 const result={failed:[],parks:0,walks:0,scooters:0,samples:0,meters:0,pads:0,warps:0,high:0,miss:0};
 const fail=(...args)=>{if(result.failed.length<80)result.failed.push(args)};
 const saved={...P},mode=state.travel,round=h=>Math.round(h*1000)/1000;
 if(state.joined||mode||state.ride||state.boat||Trips.active)return {failed:['请在单人静止状态下运行']};
 function follow(p,move,delta,dir){
    const R=move?.378:bodyRadius;
    const pts=p.profile.map(e=>p.at(e.u+delta,e.h,e.v));
    pts.push(p.at(delta,p.lot.landing.y-p.y,p.span));
    if(dir<0)pts.reverse();
    const q=pts[0];
    place(q.x,q.z,Math.atan2(pts[1].x-q.x,q.z-pts[1].z),0,q.y);
    state.travel=move;
    for(let i=1;i<pts.length;i++){
       const a=pts[i-1],b=pts[i],n=Math.ceil(a.distanceTo(b)/.092);
       for(let j=1;j<=n;j++){
          const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;
          const prev=P.y,ok=traverseGround(x,z),h=walkSupport10(x,z,P.y,R),hit=solidAtFoot(x,z,P.y,R,bodyHeight+(move?.168:0));
          const rise=abs(P.y-prev),gap=abs(h-P.y),err=abs(y-P.y);result.samples++;
          result.high=max(result.high,rise);result.miss=max(result.miss,err);
          if(!ok||hit||!grounded||!Number.isFinite(P.y)||rise>.155||gap>.028||err>.162||hypot(P.x-x,P.z-z)>.003){
             fail('access',p.id,move||'walk',delta,dir,i,j,[x,y,z,P.y,h,prev].map(round),hit?.kind||hit||'',ok,grounded);
             return
          }
       }
    }
    if(move)result.scooters++;else result.walks++
 }
 try{
    for(const p of MeadowParks10.places){
       const {lot,path,entry}=p;
       if(!p.actions.length||!p.title||!p.desc||!p.info.views.length)fail('缺少活动',p.id);
       if(hypot(path[0].x-entry.x,path[0].z-entry.z,path[0].y-entry.y)>.002||
          hypot(path.at(-1).x-lot.landing.x,path.at(-1).z-lot.landing.z,path.at(-1).y-lot.landing.y)>.002)fail('端点',p.id);
       for(let i=1;i<path.length;i++)result.meters+=IslandLines10.gap(path[i-1],path[i]);
       for(let slot=0;slot<=1;slot++){
          const q=warpSite(p.id,slot);
          if(!q||!Number.isFinite(q.x+q.y+q.z)||solidAtFoot(q.x,q.z,q.y)||abs(supportAt(q.x,q.z,q.y)-q.y)>.055||
             hypot(q.x-entry.x,q.z-entry.z)>3.5)fail('落点',p.id,slot,q);
          else result.warps++
       }
       for(let u=.4-lot.w*.5;u<lot.w*.5-.4;u+=.64)for(let v=.4-lot.d*.5;v<lot.d*.5-.4;v+=.64){
          const pt=lot.at(u,0,v),h=groundY(pt.x,pt.z);
          if(!MeadowParks10.reserved(pt.x,pt.z,.19)||h>pt.y+.008)fail('地表侵入',p.id,round(u),round(v),round(h-pt.y));
          result.pads++
       }
       for(const move of ['', 'scooter'])for(const delta of [-.78,0,.78])for(const dir of [1,-1]){
          state.travel='';follow(p,move,delta,dir)
       }
       result.parks++;state.travel=''
    }
    if(result.parks!==25)fail('公园数量',result.parks)
 }finally{
    state.travel=mode;place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y);Object.assign(P,saved)
 }
 for(const k of ['high','miss','meters'])result[k]=round(result[k]);
 return result
})()
