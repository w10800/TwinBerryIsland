(()=>{
 // The disposable page is stationary. Remove dynamic contacts only.
 // Terrain, clipped slabs, screens, railings, posts and trunks stay active.
 const previous={...P},peer=state.peer,seat=state.seat,nav=state.nav,pose=cam.position.clone(),rotation=cam.quaternion.clone(),lens=cam.fov;
 const moving=['traffic','road','greenway','liner','coastRide','riverRide','guests'],saved=moving.map(k=>partial9[k]);
 const failed=[],issues={},examples={};
 let checks=0,key='';
 const r=n=>Number.isFinite(n)?+n.toFixed(5):String(n);
 const test=(ok,id,...detail)=>{
    checks++;
    if(ok)return true;
    const row=[key,id,...detail];
    if(!examples[id])examples[id]=row;
    issues[id]=(issues[id]||0)+1;
    if(failed.length<18)failed.push(row);return false
 };
 function start(){
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    clearKeys();stopMotion();state.peer=null;state.seat=0;state.nav='';state.travel='';state.boat=false;
    for(const id of moving)if(partial9[id])partial9[id]=null
 }
 function restore(){
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();
    for(let j=0;j<moving.length;j++)if(saved[j])partial9[moving[j]]=saved[j];
    state.peer=peer;state.seat=seat;state.nav=nav;clearKeys();
    place(previous.x,previous.z,previous.yaw,previous.pitch,previous.y);
    cam.position.copy(pose);cam.quaternion.copy(rotation);cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function scan(root,keep=()=>true){
   // Index the actual displayed triangles, not a second copy of the survey.
   const cells=new Map(),key=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6);
   root.updateWorldMatrix(true,true);
   root.traverse(o=>{
     const g=o.geometry;if(!g||o.isInstancedMesh||!o.isMesh||!keep(o))return;
     const pos=g.attributes.position,ix=g.index,zone=g.attributes.zone100;
     const A=new V(),B=new V(),C=new V(),load=(p,j)=>p.fromBufferAttribute(pos,ix?ix.getX(j):j).applyMatrix4(o.matrixWorld);
     for(let j=0;j<(ix||pos).count;j+=3){
       const style=zone?.getX(ix?ix.getX(j):j);
       if(zone&&style> -1.5)continue;
       load(A,j);load(B,j+1);load(C,j+2);
       const u=B.x-A.x,v=B.z-A.z,w=C.x-A.x,r=C.z-A.z,d=u*r-w*v;
       if(abs(d)<.000001)continue;
       const f={x:A.x,y:A.y,z:A.z,u,v,w,r,a:B.y-A.y,b:C.y-A.y,inv:1/d,style};
       for(let i=Math.floor(min(A.x,B.x,C.x)/6);i<=Math.floor(max(A.x,B.x,C.x)/6);i++)
       for(let k=Math.floor(min(A.z,B.z,C.z)/6);k<=Math.floor(max(A.z,B.z,C.z)/6);k++){
          const id=i*4096+k;
          if(!cells.has(id))cells.set(id,[]);
          cells.get(id).push(f)
       }
     }
   });
   return (x,z,ref,filter)=>{
     let err=Infinity,y=-1e6;
     const list=cells.get(key(x,z));if(!list)return y;
     for(const f of list){
        if(filter!=null&&filter!==f.style)continue;
        const u=x-f.x,v=z-f.z,dx=(f.r*u-f.w*v)*f.inv,dz=(f.u*v-f.v*u)*f.inv;
        if(dx<-.00008||dz<-.00008||dx+dz>1.00008)continue;
        const h=f.y+f.a*dx+f.b*dz;
        if(abs(h-ref)<err){y=h;err=abs(h-ref)}
     }
     return y
   }
 }

 const C=Boroughs10,summary={towns:0,streets:0,graded:0,roads:0,walk:0,scooter:0,doors:0,stairs:0,ramps:0,drop:0,parking:0,
    cross:0,lane:0,loops:0,signals:0,lamps:0,trees:0,beds:0,vehicles:0,tyres:0,sloping:0,crosswalks:0,aprons:0,links:0,lipContacts:0};
 const sample=[],angles=[],byTown=[],peaks={},averages={};
 const stat=(id,x,meta)=>{
    const d=averages[id]??={n:0,low:1e6,high:-1e6,sum:0};
    d.n++;d.low=min(d.low,x);d.high=max(d.high,x);d.sum+=abs(x);
    if(!peaks[id]||peaks[id][0]<abs(x))peaks[id]=[abs(x),key,meta]
 };
 let mesh,who;
 const pt=(x,y,z)=>({x,y,z});
 const locate=(road,d,offset=0)=>{
    const v=road.cross+road.bend(d)+offset;
    return road.orientation?pt(d,road.grade(d),v):pt(v,road.grade(d),d)
 };
 function drive(a,b,get,id,ride=false,ds=.216,tol=.16){
    const n=Math.ceil(abs(b-a)/ds),start=get(a);
    place(start.x,start.z,0,-.057,start.y);state.travel=ride?'scooter':'';
    for(let j=1;j<=n;j++){
       const p=get(a+(b-a)*j/n),height=P.y;
       P.yaw=Math.atan2(p.x-P.x,P.z-p.z);
       const ok=traverseGround(p.x,p.z),err=P.y-p.y;
       summary[ride?'scooter':'walk']++;
       if(!ok||!grounded||abs(err)>tol){
          const h=supportAt(p.x,p.z,P.y),obj=solidAtFoot(p.x,p.z,h);
          test(false,id,who,r(p.x),r(p.z),r(height),r(p.y),r(h),obj?.kind||obj);
          return false
       }
       if(j%19===0||j===n)stat('foot',err,[who,r(p.x),r(p.z)]);
    }
    state.travel='';return true
 }
 function road(r0,q){
    const r1=r0;who=(r1.orientation?'h':'v')+r1.j;
    const h=r1.orientation;
    summary.streets++;if(r1.graded)summary.graded++;
    const traced=(d,dir)=>q.circles10&&Circles10.through(q,r1,d,dir)||locate(r1,d);
    drive(r1.a+.27,r1.b-.27,d=>traced(d,1),'walk');
    if(r1.graded)drive(r1.b-1.133,r1.a+1.133,d=>traced(d,-1),'scooter',true);
    let best;
    for(let d=r1.a+.321;d<r1.b-.17;d+=2.071){
       for(let shift of [-1.72,0,1.72]){
          const p=locate(r1,d,shift),y=surfaceAt(p.x,p.z,p.y+.097),road=mesh(p.x,p.z,p.y,-2);
          const id=[who,r(p.x),r(p.y),r(p.z)];
          stat('grade',y-p.y,id);stat('asphalt',road-p.y,id);
          // An overlapping link owns a visible .075m landing. Test
          // the upper and lower drawn faces separately at the seam.
          const upper=abs(mesh(p.x,p.z,y,-2)-y)<.011;
          const join=y-p.y>.062&&y-p.y<.093&&(upper||
             (q.ways10?.links||[]).some(l=>[l.row[0],l.row.at(-1)].some(v=>{
                // surfaceAt uses a .062 m foot radius. A centre ray
                // can miss the lip. Project onto its finite segment.
                const d=clamp((p.x-v.x)*v.nx+(p.z-v.z)*v.nz,-l.width*.5,l.width*.5);
                const x=v.x+d*v.nx,z=v.z+d*v.nz;
                return hypot(x-p.x,z-p.z)<=.06201&&abs(v.y-y)<.003&&
                   abs(mesh(x,z,y,-2)-y)<.006&&
                   abs(Skins10.support(p.x,p.z,y+.002,.062,-1e5)-y)<.003
             })));
          if(join&&!upper)summary.lipContacts++;
          if(join)summary.links++;
          test((join||abs(y-p.y)<.063)&&abs(road-p.y)<.042,'road survey',id,r(y-p.y),r(road-p.y));summary.roads++;
          if(!shift){
             const up=locate(r1,d+1),a=(up.y-p.y)/hypot(up.x-p.x,up.z-p.z);
             stat('slope',a,id);if(!best||abs(a)>abs(best.a))best={p,a,d}
          }
       }
    }
    if(best&&abs(best.a)>.035){
       const s=best.a>0?1:-1,t=locate(r1,best.d-s*12.44,h?3.133:-3.133),v=locate(r1,best.d+s*12.45);
       angles.push([q.key,who,r(abs(best.a)),[r(t.x),r(t.y+2.31),r(t.z)],[r(v.x),r(v.y+.51),r(v.z)],59])
    }
 }
 function crossing(a,b){
    if(a.cross<b.a||a.cross>b.b||b.cross<a.a||b.cross>a.b)return;
    summary.cross++;
    const x=b.cross,z=a.cross;
    for(let e of [-1,0,1])for(let f of [-1,0,1]){
       const u=clamp(x+e*b.width*.441,a.a,a.b),v=clamp(z+f*a.width*.441,b.a,b.b);
       const h=a.grade(u),g=b.grade(v),d=h-g,y=surfaceAt(u,v,max(h,g)+.059);
       stat('junction',d,[r(u),r(v)]);test(abs(d)<.026&&abs(y-max(h,g))<.088,'crossing level',r(u),r(v),r(d),r(y-h));
    }
    const gap=min(x-a.a,a.b-x,z-b.a,b.b-z);
    if(gap<2.25)return;
    // Follow the true street normal at a curve. On the wide avenue
    // the crossing is aligned with the through walkway in the central
    // junction, and with the tactile apron at side-street mouths.
    for(let e of [-1,1]){
       const v=z+e*(!a.j&&!b.j?22.15:a.width*.5+1.98);
       if(v<b.a+.12||v>b.b-.12)continue;
       const c=x+b.bend(v),w=b.j?b.width*.5-.43:22.15;
       const start=max(a.a+.071,c-w),end=min(a.b-.071,c+w);
       who=[r(x),r(z),e];
       if(drive(start,end,u=>pt(u,b.grade(v),v),'side crossing',false,.144,.169))summary.lane++
    }
    for(let e of [-1,1]){
       const u=x+e*(!a.j&&!b.j?22.15:b.width*.5+1.98);
       if(u<a.a+.12||u>a.b-.12)continue;
       const c=z+a.bend(u),w=a.j?a.width*.5-.43:22.15;
       const start=max(b.a+.071,c-w),end=min(b.b-.071,c+w);
       who=[r(x),r(z),e];
       if(drive(start,end,v=>pt(u,a.grade(u),v),'vertical side crossing',false,.144,.169))summary.lane++
    }
 }
 function forecourt(b){
   summary.doors++;who=b.index;
   const v0=b.d+1.73,v1=b.dist-.796,hi=b.G+.018,lo=b.kerb+.009;
   const survey=(d,x=0)=>b.at(x,d,d<b.d?b.F:hi+(lo-hi)*clamp((d-v0)/(v1-v0),0,1));
   if(abs(hi-lo)>.025)summary.ramps++;
   for(let side of [0,1,-1]){
      const x=side*.959,inside=b.d-.918,out=b.dist+.923;
      drive(side===-1?inside:out,side===-1?out:inside,d=>survey(d,x),'entry',false,.147,.23);
      for(let k=0;k<=8;k++){
         const d=v0+(v1-v0)*k/8,p=survey(d,x),base=surfaceAt(p.x,p.z,p.y+.1),visual=mesh(p.x,p.z,p.y,-2),diff=base-p.y;
         const id=[b.index,r(p.x),r(p.y),r(p.z)];
         stat('walkway',diff,id);stat('ramp',visual-p.y,id);
         test(abs(diff)<.08&&abs(visual-p.y)<.022,'ramp support',id,r(diff),r(visual-p.y))
      }
   }
   // Stop a scooter on the open threshold. Check travel in both
   // directions without moving the rider through the interior wall.
   drive(b.dist+1.04,b.d+.19,d=>survey(d),'ride-in',true,.133,.17);
   drive(b.d+.46,b.dist+.897,d=>survey(d),'ride-out',true,.129,.17);
   summary.aprons++;
   const s=b.street;
   if(s.j){
      const h=s.orientation,u=h?b.x:b.z,w=s.width*.5-1.926;
      drive(-w,w,d=>locate(s,u,d),'cross street',false,.145,.118);
      summary.crosswalks++
   }
   const p=b.at(0,b.d-.11,b.F);
   test(abs(surfaceAt(p.x,p.z,p.y)-p.y)<.1&&!solidAtFoot(p.x,p.z,p.y,.401,1.911,false),'threshold',b.index);
   summary.stairs++
 }
 function stop(q,e){
    if(!['garden','drop','parking'].includes(e.kind))return;
    const h=e.r.orientation,side=e.side;
    const at=(u,v,y)=>pt(e.x+side*(h?u:-v),y,e.z+side*(h?v:u));
    who=[e.kind,r(e.x),r(e.z)];
    const lane=e.r.width*.5-(e.r.j?2.9:3.5);
    const width=lane+.29,reach=e.kind==='drop'?3.72:e.kind==='garden'?3.31:6.5;
    for(let i of [.04,.55,.874,.997])for(let v of [-1,0,1]){
       const p=at(i*reach,v*(width-.023),q.G);
       const gap=groundY(p.x,p.z)-q.G;
       stat('padEarth',gap,[e.kind,r(p.x),r(p.z)]);
       const pad=(walls.get(locKey(p.x,p.z))||blank).find(o=>o.kind==='slab'&&abs(o.top-q.G-.03)<.002&&hit(o,p.x,p.z,.003));
       test(pad&&pad.bottom<=q.G+gap+.001&&gap<=.031,'pad earth',e.kind,r(p.x),r(p.z),r(gap))
    }
    if(e.kind==='drop'){
       summary.drop++;drive(-3.51,1.36,t=>at(t,0,q.G+.03),'drop stop');
       const p=at(1.36,0,q.G+.03);
       test(!solidAtFoot(p.x,p.z,p.y,.352,1.869,false),'drop handler',who);
    }else if(e.kind==='parking'){
       summary.parking++;
       const n=e.r.width>18?4:3,w=(2*lane-.48)/n;
       for(let j=0;j<n;j++){
          let v=(j+.5-n*.5)*w;
          drive(.43,4.324,u=>at(u,v,q.G+.03),'parking step',false,.127,.199)
       }
    }
    const u=e.kind==='drop'?2.765:e.kind==='parking'?5.91:2.658,p=at(u,-(lane-.154),q.G);
    const list=walls.get(locKey(p.x,p.z))||blank;
    const post=list.find(a=>a.kind==='post'&&hit(a,p.x,p.z,.015)&&a.top>p.y+1.842);
    test(post&&abs(surfaceAt(p.x,p.z,p.y)-post.bottom)<.099,'road sign',who)
 }
 function streetscape(q){
    for(let type of ['lights','trees'])for(let [x,z]of q[type]){
       const light=type==='lights',base=q.streetY(x,z)+(light?0:.047),id=light?'lamps':'trees';
       const y=surfaceAt(x,z,base+.08),gap=base-y;
       stat(id,gap,[r(x),r(z)]);summary[id]++;
       test(gap>=-.083&&gap<.079,'stem '+id,r(x),r(z),r(gap));
       if(light){
          const anchor=(walls.get(locKey(x,z))||blank).find(o=>o.kind==='post'&&abs(o.x-x)+abs(o.z-z)<.011&&o.top-base>4.31);
          test(anchor&&abs(anchor.bottom-base)<.065,'lamp pole',r(x),r(z))
       }
    }
    for(let b of q.ways10?.beds||[]){
       const h=groundY(b.x,b.z),y=surfaceAt(b.x,b.z,h+.481),id=[r(b.x),r(b.z)];
       const box=(walls.get(locKey(b.x,b.z))||blank).find(o=>o.kind==='slab'&&abs(o.x-b.x)+abs(o.z-b.z)<.006&&abs(o.w-.871)<.03);
       summary.beds++;
       test(box&&box.bottom<=h+.044&&box.top>=h-.047,'planter pad',id,box&&r(box.bottom-h),box&&r(box.top-h));
       if(box)stat('padDrop',box.bottom-h,id)
    }
 }
 function fleet(city){
    const q=city.q;
    for(const loop of city.loops){
       summary.loops++;
       const models=Array.from(new Set(loop.cars.map(c=>c.spec)));
       const p={};
       for(const gate of loop.gates){
          const x=gate.x-gate.s*(gate.h?gate.back:gate.side),z=gate.z+gate.s*(gate.h?gate.side:-gate.back);
          const base=q.streetY(x,z)+.046,y=surfaceAt(x,z,base);
          summary.signals++;stat('signal',base-y,[r(x),r(z)]);
          test(abs(y-base)<.092,'signal anchor',r(x),r(z),r(y-base))
       }
       for(let d=.19,j=0;d<loop.length;d+=.763,j++){
          p.spec=models[j%models.length];Traffic10.pose(loop,d,p);summary.vehicles++;
          const c=cos(p.pitch||0),s=sin(p.pitch||0),f=cos(p.roll||0),g=sin(p.roll||0);
          const id=[loop.seed,r(d),r(p.x),r(p.z),p.spec.id];
          stat('pitchDeg',p.pitch/rad,id);stat('rollDeg',p.roll/rad,id);
          if(abs(p.pitch)>.003)summary.sloping++;
          test(Number.isFinite(p.roll+p.pitch+p.y)&&abs(p.pitch)<.369&&abs(p.roll)<.173,'attitude',id);
          for(const end of [-1,1])for(const side of [-1,1]){
             // Bottom of a tyre in the same YXZ mount as Traffic10.draw.
             const t=side*(p.spec.side-.077),a=end*p.spec.axle;
             const u=t*f,v=a*c+t*g*s,x=p.x+p.tx*v+p.tz*u,z=p.z+p.tz*v-p.tx*u;
             const y=p.y+.005-a*s+t*g*c,top=surfaceAt(x,z,y+.076);
             const drawn=mesh(x,z,top,-2);
             const z0=y-top,z1=y-drawn;
             stat('wheelFoot',z0,id);stat('wheelDrawn',z1,id);summary.tyres++;
             test(abs(z0)<.041&&abs(z1)<.041,'wheel contact',id,r(x),r(z),r(y),r(top),r(drawn))
          }
       }
    }
 }
 try{
   start();
   for(let q of C.towns){
      key=q.key;summary.towns++;mesh=scan(q.near,o=>o.geometry.attributes.zone100);
      const begin=summary.doors;
      for(let r of q.streets)if(r.j)road(r,q);
      for(const a of q.streets)if(a.orientation)for(let b of q.streets)if(!b.orientation)crossing(a,b);
      for(let b of q.buildings)forecourt(b);
      for(let e of q.ways10?.ends||[])stop(q,e);
      streetscape(q);
      for(let city of Traffic10.cities)if(city.q===q)fleet(city);
      byTown.push([key,q.streets.filter(r=>r.graded).length,summary.doors-begin]);
   }
 }finally{restore()}
 for(let [id,d]of Object.entries(averages)){
    averages[id]=[d.n,r(d.low),r(d.high),r(d.sum/d.n)];peaks[id][0]=r(peaks[id][0])
 }
 angles.sort((a,b)=>b[2]-a[2]);
 return JSON.stringify({...summary,checks,averages,peaks,byTown,angles:angles.filter((e,i)=>angles.findIndex(a=>a[0]===e[0])===i).slice(0,8),issues,examples,failed})
})()
