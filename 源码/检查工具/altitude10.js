(()=>{
 // Run on a disposable page after the ordered modules have initialised.
 // Uses the production camera/physics closure, with no profile writes.
 const failed=[],f=x=>+x.toFixed(4),ranges={};
 let cases=0;
 const test=(value,...details)=>{cases++;if(!value&&failed.length<30)failed.push(details)};
 const saved={p:{...P},seat:state.seat,started:state.started,peer:state.peer,joined:state.joined,enabled:sound.enabled,time:state.time};
 const M=Massif,C=Cable10,G=Trails.gliding;
 function surveyTrain10({Massif:M,Trails,walls,locKey}, options={}) {
  const {abs,ceil,max,min,hypot,sin,cos,PI} = Math;
  const ds=options.step??.097;
  if(!Number.isFinite(ds)||ds<=0)throw RangeError('step must be positive');
  const train=Trails.train,body=train.cabin;
  const round=v=>Number(v.toFixed(5)), snapshot=[];
  if(body?.traverse)body.traverse(o=>snapshot.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]));
  const checkSolids=!!(walls?.get&&locKey),failures=[],lines=[];
  // The deck at cabin y=0 is 3.184 by 4.354. Roof eaves grow to 3.232
  // across, and top out at y=2.975. The bogie is intentional rail contact.
  const halfX=1.592,halfZ=2.177,roof=2.978;
  function overlap(r,x,z,c,s,w,d) {
    const dx=r.x-x,dz=r.z-z, a=abs(c*r.c-s*r.s), b=abs(s*r.c+c*r.s);
    return abs(dx*c+dz*s)<=w+r.w*a+r.d*b && abs(dz*c-dx*s)<=d+r.w*b+r.d*a &&
      abs(dx*r.c-dz*r.s)<=r.w+w*a+d*b && abs(dx*r.s+dz*r.c)<=r.d+w*b+d*a;
  }
  try {
    for(const [id,r] of M.rails.entries()) {
      const joints=[],pieces=ceil(r.length/72);
      const limits={},counts={},examples={};
      function check(k,v,d,more,worst='min'){
        if(!Number.isFinite(v))throw Error('nonfinite '+k+' line '+id+' d='+d);
        if(!limits[k]||(worst==='min'?limits[k].value>v:limits[k].value<v))
          limits[k]={value:v,d,...more};
      }
      function issue(k,d,m) {
        counts[k]=(counts[k]||0)+1;
        if(!examples[k])examples[k]={d:round(d),...m};
      }
      // Use the drawn rail's straight segments, not its ideal smooth curve.
      // Clips both running rails, rack and deck edges against the carriage.
      for(let j=0;j<pieces;j++){
        const d0=r.length*j/pieces,d1=r.length*(j+1)/pieces,n=ceil((d1-d0)/1.481);
        for(const [w,h,rad] of [[-.912,.006,.079],[.912,.006,.079],[0,.056,.033],[-1.24,-.138,.001],[1.24,-.138,.001]]){
          for(let i=0;i<n;i++){
            const a=d0+(d1-d0)*i/n,b=d0+(d1-d0)*(i+1)/n;
            joints.push({a,b,p:r.at(a,w,h),q:r.at(b,w,h),rad,w});
          }
        }
      }
      joints.sort((a,b)=>a.a-b.a);
      let first=0,steps=ceil(r.length/ds);
      for(let i=0;i<=steps;i++){
        let d=i*r.length/steps;
        const {p,yaw,lift,grade}=train.position(r,d);
        const s=sin(yaw),c=cos(yaw),floor=p.y+lift;
        check('maxGradeDeg',abs(grade)*180/PI,d,{},'max');
        check('maxRoofAboveRail',lift+roof,d,{},'max');
        if(M.clear)check('flightEnvelope',M.clear(p.x,p.z)-floor-roof,d);
        if(i===0||i===steps){
          check('terminalPitchDeg',abs(grade)*180/PI,d,{},'max');
          check('terminalLiftError',abs(lift-.176),d,{},'max');
        }
        if(options.reverse!==false){
          let q=train.position(r,d,true);
          check('reverseMismatch',max(abs(q.lift-lift),abs(q.grade+grade),abs(sin(q.yaw)+s),abs(cos(q.yaw)+c)),d,{},'max');
        }
        for(let side of [-1.592,-.796,0,.796,1.592])for(let dz of [-2.177,-1.0885,0,1.0885,2.177]){
          const x=p.x+c*side-s*dz,z=p.z+s*side+c*dz;
          check('cabinAboveTerrain',floor-M.height(x,z),d,{x,z});
        }
        for(let lane of [-1.24,-.912,0,.912,1.24]){
          const q=r.at(d,lane);
          check('railAboveTerrain',q.y-M.height(q.x,q.z),d,{lane});
        }
        // The local front points toward negative z. Inflated clipping by
        // the rail radius gives a conservative lower bound on vertical gap.
        while(first<joints.length&&joints[first].b<d-12)first++;
        for(let k=first;k<joints.length&&joints[k].a<d+12;k++){
          const {p:a,q:b,rad,w}=joints[k];
          const x=a.x-p.x,z=a.z-p.z,dx=b.x-a.x,dz=b.z-a.z;
          let lo=0,hi=1;
          const clip=(u,v,m)=>{
            if(abs(v)<1e-10)return abs(u)<=m;
            const f=(-m-u)/v,g=(m-u)/v;
            lo=max(lo,min(f,g));hi=min(hi,max(f,g));return hi>=lo;
          };
          if(!clip(c*x+s*z,c*dx+s*dz,halfX+rad)||!clip(c*z-s*x,c*dz-s*dx,halfZ+rad))continue;
          const high=a.y+(b.y-a.y)*(b.y>a.y?hi:lo)+rad;
          check('cabinAboveRack',floor-high,d,{lane:w});
        }
        if(checkSolids){
          const nearby=new Set();
          for(let ddx of [-2.8,0,2.8])for(let ddz of [-2.8,0,2.8])
            for(let rect of walls.get(locKey(p.x+ddx,p.z+ddz))||[])nearby.add(rect);
          for(let r of nearby){
            if(r.kind==='guideway'||r.top<=floor+.002||r.bottom>=floor+roof-.002)continue;
            if(overlap(r,p.x,p.z,c,s,1.616,2.187))issue('solid:'+r.kind,d,{x:round(r.x),z:round(r.z),low:round(r.bottom),high:round(r.top),floor:round(floor)});
          }
        }
      }
      for(let [key,o] of Object.entries(limits)){
        for(let k in o)o[k]=round(o[k]);
        let checkGap=key.endsWith('Terrain')||key==='cabinAboveRack'||key==='flightEnvelope';
        if(checkGap&&o.value<-.001||['reverseMismatch','terminalPitchDeg','terminalLiftError'].includes(key)&&o.value>.001)
          failures.push({id,key,...o});
      }
      for(const [key,count] of Object.entries(counts))failures.push({id,key,count,...examples[key]});
      lines.push({id,length:round(r.length),steps:steps+1,limits});
    }
  } finally {
    for(const [o,p,q,s] of snapshot){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)}
    body?.updateMatrixWorld?.(true);
  }
  return {lines,checkSolids,failures};
}
 const checkFloor=(pos,name,xz,y)=>{
   test(pos&&hypot(pos.x-xz[0],pos.z-xz[1])<4.9&&Math.abs(pos.y-y)<.8&&permitted9(pos.x,pos.y,pos.z)&&!solidAtFoot(pos.x,pos.z,pos.y),name,pos,y)
 };
 try{
   sound.enabled=false;state.peer=null;state.joined=false;state.started=true;
   for(let [name,x,z,y] of [['crestGate',-247,-525,2],['crestTop',-670,-710,540],['slopeTrail',-417,-790,126],['mistLake',-427,-596,101],['cliffWalk',-1361,-748,148]]){
      const p=M.points[name];
      test(p.x===x&&p.y===y&&p.z===z,'survey',name,p);
      for(let seat of [0,1])checkFloor(warpSite(name,seat),name,[x,z],y)
   }
   test(M.height(-670,-710)>539.6&&M.height(-670,-710)<540,'summit foot');
   test(M.brook(147.3)===364.077&&Math.abs(M.brook(57)-418.182)<1e-6&&M.lakeY===100.276,'brook',M.brook(57));
   let minDepth=100;
   for(let i=60;i<144;i+=.25){
     const p=M.spot(i,M.streamCentre(i)),depth=M.brook(i)-M.height(p.x,p.z);
     minDepth=Math.min(depth,minDepth);
     test(depth>0,'stream blocked',f(i),f(depth))
   }
   ranges.minStreamDepth=f(minDepth);
   for(const [i,r] of M.rails.entries()){
     let d=0,high=-1;
     for(;d<=r.length;d+=.071){
       const {x,y,z}=r.at(d);
       test(y>=high-.001,'train grade',i,f(d),f(y),f(high));high=y
     }
   }
   const train=surveyTrain10({Massif,Trails,walls,locKey});
   ranges.train=train.lines;test(!train.failures.length,'train clearance',train.failures);
   let clearance=1e4;
   for(let d=0;d<=C.D;d+=.162){
     const y=C.level(d);
     for(let k of [-1,1])for(let u of [-2.304,0,2.304])for(let v of [-1.536,1.536]){
       const [x,,z]=C.across(d+u,k*C.lane+v,y);
       const gap=y-.324-max(groundY(x,z),Ridge.height(x,z),M.height(x,z),Cladding.top(x,z));
       clearance=min(clearance,gap);
       test(gap>.007,'cabin terrain',d,x,y,z,gap);
       const b=solidAtFoot(x,z,y-.297,.114,3.41,false);
       test(!b,'cabin walls',f(d),f(x),f(y),f(z),b?.kind)
     }
   }
   ranges.cable={length:f(C.length),time:f(C.total),minTerrain:f(clearance)};
   let separation=1e4;
   for(let r of M.rails)for(let d=0;d<r.length;d+=.13){
     const p=r.at(d),[s,v]=C.along(p.x,p.z);
     if(abs(v)<7.3&&s>=0&&s<C.D)separation=min(separation,C.level(s)-p.y-8.487-.324)
   }
   ranges.cable.trainCrossing=f(separation);
   test(separation>2&&separation<1e4,'train cable separation',separation);
   let floorClear=1e4,collision=null,critical;
   for(let d=0;d<=G.length;d+=.25){
     for(let k=-19;k<=19;k+=.5){
       const a=R8.smooth(463,413,d),p=M.spot(d,k*a,G.floor(d)-5.488*a);
       const gap=p.y-M.clear(p.x,p.z);
       if(gap<floorClear){floorClear=gap;critical=[d,k,f(p.y),f(p.x),f(p.z)]}
       if(!collision&&!Flight10.fit(p.x,p.y,p.z))collision=[d,k,p.toArray()];
       cases++
     }
   }
   test(floorClear>4,'wing envelope',floorClear,critical);
   test(!collision,'wing solid',collision);
   ranges.glide={min:f(floorClear),critical,launch:f(G.floor(0)),arrival:f(G.floor(G.length)),gates:G.gates.length};
   test(G.gates.length===8&&G.floor(0)>550&&G.floor(463)<70,'glide profile');
   test(ceiling9===875&&Flight10.fit(-670,875,-710)&&!Flight10.fit(-670,875.1,-710)&&!Flight10.fit(-670,530,-710),'jet altitude');
   test(C.stops[0].y===82&&C.stops[1].y===540,'cable heights');
   test(abs(M.rim.length-991.497034)<.001&&M.rim.at(580).distanceTo(new V(-1038.558,M.rim.at(580).y,-759.143))<.01,'historic chainage');
   let walked=0;
   for(let [i,r] of M.paths.entries())for(let dir of [-1,1])for(let w of [-.78,-.48,0,.48,.78]){
      const p=r.at(dir<0?r.length:0,w),n=Math.ceil(r.length/.091);
      place(p.x,p.z,0,0,supportAt(p.x,p.z,p.y+.114));
      let stopped;
      for(let j=1;j<=n;j++){
         const d=r.length*(dir>0?j:n-j)/n,q=r.at(d,w);
         if(!traverseGround(q.x,q.z,P.y)){
           let b=solidAtFoot(q.x,q.z,supportAt(q.x,q.z,P.y));
           stopped=[i,dir,w,f(d),q.toArray().map(f),b?.kind||b];break
         }
         riseAndFall(.091/pace.walk);walked++
      }
      test(!stopped,'trail traverse',stopped)
   }
   ranges.steps=walked;
   // Areas where old saves are in midair or now under a raised deck.
   for(let [x,y,z] of [[-670,400,-710],[-716,400,-710],[-661.63,400,-695],[-1038.558,196.26,-759.143]]){
     checkFloor(M.restoredSite({x,y,z},null),'previous save',[x,z],y===400?540:M.height(x,z))
   }
   test(!M.restoredSite({x:-145,y:82,z:-99},null),'original Cloudfall unchanged');
 }finally{
   sound.enabled=saved.enabled;state.peer=saved.peer;state.joined=saved.joined;state.seat=saved.seat;state.started=saved.started;state.time=saved.time;
   const p=saved.p;place(p.x,p.z,p.yaw,p.pitch,p.y);clearKeys()
 }
 return JSON.stringify({cases,failed,ranges})
})()
