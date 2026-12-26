(()=>{
 const local=o=>abs(o.x)<=155&&o.z>=-518&&o.z<=-227;
 const {actions,volumes}=Portside10;
 const body=volumes.map(([x,z,w,d,a,b,t,k])=>({x,z,w:w/2,d:d/2,c:cos(a*rad),s:sin(a*rad),bottom:b,top:t,kind:k}));
 const equal=(a,b)=>abs(a-b)<.00001;
 const same=(a,b)=>a.kind===b.kind&&['x','z','w','d','c','s','bottom','top'].every(k=>equal(a[k],b[k]));
 const existing=bounds.filter(b=>local(b)&&!body.some(r=>same(b,r)));
 const hitbox=(a,b)=>{
   if(a.top<=b.bottom||a.bottom>=b.top)return false;
   for(let u of [a,b])for(let [x,z] of [[u.c,-u.s],[u.s,u.c]]){
     const radius=p=>p.w*abs(p.c*x-p.s*z)+p.d*abs(p.s*x+p.c*z);
     if(abs(x*(a.x-b.x)+z*(a.z-b.z))>=radius(a)+radius(b)-.009)return false
   }return true
 };
 let overlap=[],trim=[];
 for(let r of body)for(let a of existing){
   if(!hitbox(r,a))continue;
   (a.top>1.738?overlap:trim).push([[r.kind,r.x,r.z,r.top],[a.kind,a.x,a.z,a.top]])
 }
 let laneWidth=Infinity;
 for(let b of body)for(let k of [-1,1])for(let m of [-1,1]){
   let x=b.x+k*b.w*b.c+m*b.d*b.s,z=b.z-k*b.w*b.s+m*b.d*b.c;
   laneWidth=min(laneWidth,Roads9.distance(x,z))
 }
 let data=[];
 for(let a of actions){
   place(a.x,a.z,0,0,a.y);discover();
   let err=state.nearest!==a?'other action':solidAtFoot(a.x,a.z,a.y,.27,1.82,false)?.kind;
   if(!err){
     interact();
     if(!Trips.active&&!state.modal)err='no result';
     if(Trips.active){Trips.tick(.032);moveView(.1,.033);if(!cam.position.toArray().every(Number.isFinite))err='camera';Trips.leave(true)}
     if(state.modal)closeSheet()
   }
   data.push([a.label,a.x,a.y,a.z,err||'ok'])
 }
 let errors=data.filter(a=>a[4]!=='ok');
 return {summary:{walkable:data.length-errors.length,all:data.length,errors,laneWidth,overlap:overlap.length,trim:trim.length},overlap,trim,data}
})()
