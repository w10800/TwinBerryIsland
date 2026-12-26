(()=>{
 const F=ForestWalk10,f=n=>+n.toFixed(3);
 const fail=[],endpoints=[],tooHigh=[],test=(v,...rest)=>{if(!v)fail.push(rest)};
 const g=F.walks;
 let steps=0,checks=0,metres=0,footError=0,worst=null;
 const reset=()=>{stopMotion();state.started=true;state.modal='';state.peer=null;state.ride=null;state.travel='';sound.enabled=false};
 reset();
 function checkPath(r,dir,side){
   const l=r.length,d0=dir<0?l:0,a=r.at(d0,side);
   const level=supportAt(a.x,a.z,a.y+.085);
   place(a.x,a.z,0,0,level);
   let last=null;
   const N=Math.ceil(l/.091);
   for(let j=1;j<=N;j++){
     const d=(dir>0?j:N-j)*l/N,p=r.at(d,side);
     let hit=null;
     const prev=P.y,q=supportAt(p.x,p.z,P.y);
     if(!traverseGround(p.x,p.z,P.y)){
       hit=solidAtFoot(p.x,p.z,q);
       const key=hit?.kind||hit||'height';
       if(key!==last)fail.push([r.id,dir,side,f(d),key,...p.toArray().map(f),f(prev),f(q),hit?.x,hit?.z,hit?.bottom,hit?.top]);
       place(p.x,p.z,0,0,p.y);last=key
     }else{last=null;metres+=l/N}
     riseAndFall(.091/pace.walk);steps++;
     if(abs(P.y-p.y)>footError){footError=abs(P.y-p.y);worst=[r.id,side,f(d),f(P.y),f(p.y)]}
     if(abs(P.y-p.y)>.346&&tooHigh.length<5)tooHigh.push(worst)
   }
   checks++
 }
 for(const r of g)for(const dir of [1,-1])for(const offset of [0,-.4,.4])checkPath(r,dir,offset);
 function connect(a,b,title){
   const n=Math.ceil(a.distanceTo(b)/.083);
   place(a.x,a.z,0,0,supportAt(a.x,a.z,a.y));
   for(let i=1;i<=n;i++){
      let p=a.clone().lerp(b,i/n);
      if(!traverseGround(p.x,p.z)){
         const c=solidAtFoot(p.x,p.z,supportAt(p.x,p.z,P.y));
         fail.push([title,c?.kind||c||'height',...p.toArray().map(f),f(P.y)]);break
      }
      steps++;riseAndFall(.083/pace.walk)
   }
 }
 if(typeof Arcade10!=='undefined'){
   const p=new V(-407,1.829,-112),q=g[0].at(4);
   connect(p,q,'岚湾里→栈桥');connect(q,p,'栈桥→岚湾里')
 }
 const m=Massif.rim,q=g.at(-1).at(g.at(-1).length-4);
 for(const d of [F.tie-4,F.tie+4]){connect(m.at(d),q,'山脊→西麓');connect(q,m.at(d),'西麓→山脊')}
 for(const id of F.points)for(let seat of [0,1]){
    if(typeof warpSite!=='function')continue;
    const p=warpSite(id,seat);test(p,id,'NO LAND');if(!p)continue;
    place(p.x,p.z,p.yaw,p.pitch,p.y);const body=solidAtFoot(P.x,P.z,P.y);
    test(!body,id,seat,body?.kind||body);
    for(let i=0;i<5;i++)riseAndFall(.019);
    test(abs(P.y-p.y)<.14,id,seat,'changed');
    endpoints.push([id,seat,...[p.x,p.y,p.z].map(f)])
 }
 const total=g.reduce((s,r)=>s+r.length,0);
 return JSON.stringify({checks,steps,metres:f(metres),length:f(total),footError:f(footError),worst,tooHigh,trees:F.trees,lights:F.lights.length,solids:F.solidCount,endpoints,bad:fail.length,fail:fail.slice(0,36)})
})()
