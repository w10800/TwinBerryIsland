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

 const E=Elevated10,Town=SlowStreets10,sim=Traffic10,foot=Footbridge10;
 const stats={bridges:0,landings:0,ramps:0,walk:0,ride:0,paths:0,under:0,piers:0,models:0,deckSamples:0,
   sideMargin:0,crossMerge:0,layers:0,corner:0,wheels:0,groundCars:0,groundWheels:0,cars:0,trials:0,occlusion:0,draws:0,braking:0,arch:0,rail:0};
 const values={},rows=[],fleetIDs=new Set(),both=[-1,1],at=(x,z,y)=>({x,z,y});
 const lo=(name,t)=>values[name]=Math.min(values[name]??Infinity,t);
 const hi=(name,t)=>values[name]=Math.max(values[name]??-Infinity,t);
 let mesh;
 function follow(seq,label,ride=false){
    for(let dir of both){
       const path=dir<0?seq.slice().reverse():seq;
       const start=path[0],y=supportAt(start.x,start.z,start.y+.124);
       place(start.x,start.z,0,-.083,y);state.travel=ride?'scooter':'';
       if(!test(abs(y-start.y)<.171,'start',label,r(y),r(start.y)))continue;
       let reached=true;
       trace:for(let j=1;j<path.length;j++){
          const a=path[j-1],b=path[j];
          const len=hypot(b.x-a.x,b.z-a.z),count=Math.ceil(len/.133);
          P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
          for(let i=1;i<=count;i++){
             const t=i/count,x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z),expected=a.y+t*(b.y-a.y),last=P.y;
             const moved=traverseGround(x,z);
             if(!moved||!grounded||abs(P.y-expected)>.143){
                const top=supportAt(x,z,P.y,ride?.378:.266),wall=solidAtFoot(x,z,top,ride?.378:.266,ride?1.99:1.822,false);
                test(false,'travel',label,dir,j,ride,r(x),r(z),r(expected),r(P.y),r(top),wall?.kind||wall);
                reached=false;break trace
             }
             hi('step',abs(P.y-last));hi('pathError',abs(P.y-expected));stats[ride?'ride':'walk']++
          }
       }
       if(reached)stats.paths++;
       stopMotion();state.travel=''
    }
 }
 function deckSeams(m,path,ramp){
    const {G,X,Z,D}=m;
    for(let i=1;i<path.length;i++){
       const a=path[i-1],b=path[i],u=.5*(abs(a.u)+abs(b.u));
       const join=ramp?u<24:u>D-14.48;
       const lift=.009;
       hi('steep',abs((b.y-a.y)/(b.z-a.z)));
       for(let j=0;j<=4;j++){
          const k=j*.25,z=a.z+(b.z-a.z)*k,y=a.y+(b.y-a.y)*k;
          for(let side of both)for(let offset of [.07,.53,.894]){
             let x=X+side*9.42*offset;
             if(ramp){
                const low=a.sec.x+k*(b.sec.x-a.sec.x),high=a.sec.b+k*(b.sec.b-a.sec.b);
                if(side<0||high-low<.235)continue;
                x=X+ramp.k*(low+offset*(high-low))
             }
             // At the join the deck ends on the real city street.
             // A straight street uses a solid slab, a curved one a skin.
             const support=join?supportAt(x,z,y+.012,.0001):Skins10.support(x,z,y+.012,.0001,-Infinity);
             hi('skinError',abs(y-support));
             test(abs(y-support)<.003,'surface',ramp?.k,i,r(x),r(z),r(y),r(support));
             if(j&&j<4){
                // The flush junction has one wearing course only.
                const driving=mesh(x,z,y+lift,join?undefined:-2);
                const stone=join?mesh(x,z,y+.038,-3):-1e6;
                const paved=join&&abs(stone-y-.038)<abs(driving-y-lift);
                const visual=paved?stone:driving,d=abs(visual-y-(paved?.038:lift));
                hi('meshError',d);
                test(d<.005,'deck drawing',ramp?.k,i,r(x),r(z),r(y+(paved?.038:lift)),r(visual));
                if(y>G+4.47){
                   const h=Skins10.underside(x,z,G+2,.004,1e4);
                   test(abs(h-y+.834)<.01,'soffit',i,r(y-h))
                }
             }
             stats.deckSamples++
          }
       }
    }
 }
 function landing(m){
    const {X,Z,G,D,L,q,deck}=m;
    let minGap=Infinity;
    const plan=Town.prepare(q);
    const through=q.streets.find(v=>v.orientation&&!v.j);
    const ends=both.map(s=>q.streets.find(v=>v.orientation&&v.j===3*s));
    for(let [i,road] of ends.entries()){
       const edge=i?deck.at(-1):deck[0],k=Town.section(q,road,X);
       stats.landings++;
       if(!test(k?.motor&&plan.terminals.includes(k)&&E.approach(q,road,k.a,k.b),'approach',road.j,k?.kind))continue;
       // A whole road skin alone is insufficient. Meet the actual lane
       // centreline and its drawn width, including the bent northern ends.
       for(let x=X-9.39;x<=X+9.392;x+=.33){
          const s=Town.section(q,road,x),p=Town.at(road,x);
          if(!test(s?.motor,'paving class',road.j,r(x),s?.kind))continue;
          const [u,w]=Town.shape(s,x),gap=w-abs(edge.z-p.z-u);
          minGap=min(minGap,gap);lo('approachOverlap',gap);
          test(gap>.36&&abs(p.y-edge.y)<.1,'motor seam',road.j,r(x),r(edge.z),r(p.z),r(gap));
          const atLine=surfaceAt(x,p.z,p.y);
          test(abs(atLine-p.y)<.128,'street connection',r(x),r(p.z),r(atLine-p.y))
       }
       test(abs(edge.z-Town.at(road,X).z)<.027,'end alignment',road.j,r(edge.z),r(Town.at(road,X).z));
       // The nearest paved arm must be connected to the traffic graph.
       const seen=new Set([k]),open=[k];let outlet=false;
       while(open.length){
          const current=open.pop();
          if(current.traffic||!current.road.j){outlet=true;break}
          for(const node of [current.prev,current.next])if(node)for(let e of node.edges)
             if(e.motor&&!seen.has(e)){seen.add(e);open.push(e)}
       }
       test(outlet,'isolated landing',road.j)
    }
    for(let d of [-8.18,-5.12,-1.681,0,1.681,5.12,8.18]){
       const path=deck.map(p=>at(X+d,p.z,p.y));
       for(let [i,road] of ends.entries()){
          const exit=i?1:-1;
          const p=Town.at(road,X+d,exit*(abs(d)>7?road.width*.5-2.07:1.123));
          if(i)path.push(p);else path.unshift(p)
       }
       follow(path,'main '+d,abs(d)<7);
       if(abs(d)===5.12)follow(path,'central strip '+d,false)
    }
    // The outer lanes turn onto the city street in both directions.
    for(let [i,road] of ends.entries())for(let dir of both){
       const s=i?1:-1,tx=X+dir*4.94;
       const line=[at(tx,Z+s*(D-18),m.deckHeight(D-18))];
       for(const p of (i?deck:deck.slice().reverse()))if(s*p.u>D-18)line.push(at(tx,p.z,p.y));
       for(let u=5;u<=28;u+=.72)line.push(Town.at(road,X+dir*u,-s*1.076));
       follow(line,'turn at end '+s+' / '+dir,true)
    }
    for(let ramp of m.ramps){
       const {path,k,s}=ramp;stats.ramps++;
       const id=s+' / '+k;
       for(let offset of [0,-1.18,1.18]){
          const line=path.map(v=>at(v.x+offset,v.z,v.y));
          const mouth=line[0],top=line.at(-1);
          line.unshift(Town.at(through,mouth.x+8*k,3.32*s),Town.at(through,mouth.x+3.5*k,3.32*s),
             Town.at(through,mouth.x+.85*k,4.51*s));
          const u=m.endMerge+9;
          for(const p of (s>0?deck:deck.slice().reverse()))if(s*p.u>m.endMerge&&s*p.u<u)
             line.push(at(top.x,p.z,p.y));
          line.push(at(top.x,Z+s*u,m.deckHeight(u)));
          follow(line,'slip '+id+' / '+offset,true)
       }
       const walk=path.map(p=>at(X+k*(p.sec.b-1.115),p.z,p.y));
       walk.unshift(Town.at(through,walk[0].x,s*4.48));
       for(let p of (s>0?deck:deck.slice().reverse()))if(s*p.u>m.endMerge&&s*p.u<m.endMerge+18)
          walk.push(at(X+k*8.108,p.z,p.y));
       follow(walk,'outer walk '+id);
       deckSeams(m,path,ramp)
    }
    deckSeams(m,deck,null);
    return minGap
 }
 function below(m){
   const {X,G,Z,L,q}=m;
   let cover=1000;
   const inventory=q.streets.filter(r=>r.orientation&&abs(r.j)<3);
   test(inventory.length===5,'cross streets',inventory.length);
   for(const road of inventory){
      stats.under++;
      const h=road.width*.5;
      const route=d=>Town.at(road,d);
      // Probe the occupied lane with the actual road profile at this
      // chainage. Walk strips use the planted pavement's inner half.
      for(let x=X-32.8;x<=X+32.81;x+=.369){
         for(let i=0;i<=20;i++){
            const offset=(i/10-1)*(h-.119),p=Town.at(road,x,offset);
            const motor=abs(offset)<=(road.j?h-2.9:20.5);
            const gap=headroom(p.x,p.z,p.y,.351)+bodyHeight-p.y;
            cover=min(cover,gap);lo('underAll',gap);
            if(!road.j&&motor)lo('underMain',gap);
            test(gap>5.4,'lower clearance',road.j,r(x),r(p.z),r(gap));
            const wall=solidAtFoot(p.x,p.z,p.y+.052,.316,motor?3.47:1.935,false);
            // Root wells and lamps occupy the outermost planted verge.
            // Keep all actual traffic lanes and pedestrian lines clear.
            const verge=h-abs(offset)<1.586&&abs(x-X)>14;
            test(!wall||verge&&['post','trunk'].includes(wall.kind),'under obstacle',road.j,r(x),r(p.z),wall?.kind||wall);
            stats.corner++
         }
      }
      for(let dir of [0,-1,1]){
         const seq=Array.from({length:85},(_,i)=>Town.at(road,X-34+i*68/84,dir*min(2.19,h-3.4)));
         follow(seq,'lower carriage '+road.j+' / '+dir,true)
      }
      for(let e of both){
         const walk=Array.from({length:85},(_,i)=>Town.at(road,X-34+i*68/84,e*(h-2.066)));
         follow(walk,'lower sidewalk '+road.j+' / '+e)
      }
   }
   for(const p of m.piers){
      const a=(walls.get(locKey(p.x,p.z))||blank).filter(o=>o.kind==='pier'&&hit(o,p.x,p.z,.001));
      stats.piers++;
      test(a.length>=4&&min(...a.map(b=>b.bottom))<groundY(p.x,p.z)&&max(...a.map(b=>b.top))>p.top-1.068,'pier',r(p.x),r(p.z),a.length)
   }
   return cover
 }
 function crown(m){
    const {q,X,Z,L}=m,run=.461*L,top=6.28+q.index%4*1.144;
    const center=m.deckHeight(0);
    for(const e of both){
       for(let n=2;n<=22;n++){
          const k=1-(2*n/24-1)**2,x=X+e*(9.476-.331*k),y=center+.42+top*k,z=Z+(2*n/24-1)*run;
          test(!Flight10.fit(x,y,z),'arch collision',e,n,r(x),r(y),r(z));stats.arch++;
          if(n%2===0){
             const t=n/24+(n%4?-.021:.021);
             const bx=X+e*9.41,bz=Z+(2*t-1)*run;
             test(!Flight10.fit(.5*(x+bx),.5*(center+.945+y-.27),.5*(z+bz)),'hanger',e,n)
          }
       }
       for(let p of m.deck){
          const d=abs(p.u);
          if(d>=m.D-17||d>m.joins-2&&d<m.endMerge+2)continue;
          const w=solidAtFoot(X+e*9.275,p.z,p.y+.033,.094,.914,false);
          test(!!w,'parapet',e,r(d));stats.rail++
       }
    }
    const bridge=foot.byTown.get(q.key);
    if(!bridge)return null;
    let delta=1e6;
    for(const rect of bridge.rects){
       const x=clamp(X,rect.l,rect.u),z=clamp(Z,rect.a,rect.b);
       const w=m.section(max(6,abs(z-Z))).b;
       const gap=abs(X-x)-w;delta=min(delta,gap);
       test(gap>2.7&&!E.reserved(x,z,.3),'footbridge clearance',r(gap),r(x),r(z))
    }
    lo('footbridge',delta);return delta
 }

 function margins(m){
    const {G,X,Z,L,deck,D}=m;
    for(const ramp of m.ramps){
       const {s,k,path}=ramp;
       // The lower slip mouth crosses the east-west pavement. The
       // inner curb ends before the collector becomes the through way.
       for(let j=1;j<path.length;j++){
          const p=path[j-1],q=path[j],u=(p.u+q.u)*.5;
          if(u<25.91)continue;
          const z=(p.z+q.z)*.5,y=(p.y+q.y)*.5;
          const outer=(p.sec.b+q.sec.b)*.5,inner=(p.sec.x+q.sec.x)*.5;
          const guard=(x,why)=>{
             const obstacle=solidAtFoot(X+k*x,z,y+.18,.132,.76,false);
             test(!!obstacle,'slip guard',why,k,s,r(u),r(x));stats.rail++
          };
          guard(outer-.119,'outer');
          if(u<m.joins)guard(inner+.119,'inner');
          // There is a full sidewalk on the main bridge even after the
          // ramp itself narrows to a few centimetres.
          const px=X+k*(outer-1.257),h=supportAt(px,z,y+.035);
          const body=solidAtFoot(px,z,h,.373,1.879,false);
          test(!body&&abs(h-y)<.014,'walk margin',k,s,r(u),r(y-h),body?.kind||body);
          stats.sideMargin++
       }
       for(let run of [m.joins+5,m.joins+8]){
          const sec=m.section(run),x=sec.b-1.246;
          const road=[];
          for(let t of [5.08,6.27,8.196,10.84,x])road.push(at(X+k*t,Z+s*run,sec.y));
          follow(road,'sidewalk merge '+k+' / '+s);
          stats.crossMerge++
       }
       for(let p of [path[0],path.at(-1)]){
          for(let x of [-.754,0,.754]){
             const y=p.y,plumb=surfaceAt(p.x+x,p.z,y+.021);
             test(abs(plumb-y)<.015,'ramp landing',r(p.x),r(p.z),r(y-plumb))
          }
       }
    }
    // Probe transitions between the three deck levels, under the
    // centre and under each curving approach. The air gap must remain
    // usable independently of the deck above.
    for(let [index,z] of [-2,-1,0,1,2].entries()){
       const street=m.q.streets.find(t=>t.orientation&&t.j===z);
       for(let u of [-5,0,5]){
          const x=X+u,p=Town.at(street,x),y=m.deckHeight(p.z-Z);
          test(Flight10.fit(x,p.y+.176,p.z)&&!Flight10.fit(x,y-.216,p.z)&&Flight10.fit(x,y+.19,p.z),'vertical separation',index,u);
          stats.layers++
       }
    }
 }

 function tyre(car,upper,d){
    const p=car.spec,c=cos(car.pitch),s=sin(car.pitch),g=sin(car.roll),f=cos(car.roll);
    const tangent=hypot(Math.tan(car.pitch),Math.tan(car.roll)/c);
    hi('pitch',abs(car.pitch)/rad);hi('roll',abs(car.roll)/rad);hi('poseSlope',tangent);
    // A vehicle turning across a sloped landing carries its longitudinal
    // incline into roll. Compare the resultant slope to the surveyed deck.
    test(Number.isFinite(g+c+car.y)&&tangent<.219,'vehicle attitude',upper,r(d),r(tangent));
    for(let side of both)for(let sign of both){
       // Lowest point of each tyre in the YXZ pose used by draw().
       const t=side*(p.side-.077),a=sign*p.axle,u=t*f,v=a*c+t*g*s;
       const x=car.x+car.tx*v+car.tz*u,z=car.z+car.tz*v-car.tx*u,y=car.y+.005-a*s+t*g*c;
       const support=surfaceAt(x,z,y+.044),image=mesh(x,z,support,-2);
       const slip=abs(image-y),gap=abs(support-y);
       hi(upper?'bridgeWheel':'streetWheel',gap);
       hi(upper?'bridgePaint':'streetPaint',slip);
       test(gap<.054&&slip<.063,'tyre support',upper,r(d),r(x),r(z),r(y),r(support),r(image));
       const U=car.x+sign*p.hl*car.tx+side*car.tz*p.hw,V=car.z+sign*p.hl*car.tz-side*car.tx*p.hw;
       const Y=surfaceAt(U,V,y+.289);
       const contact=solidAtFoot(U,V,Y+.079,.058,p.height+.097,false);
       test(!contact,'body corner',upper,r(d),r(U),r(V),contact?.kind||contact);
       stats[upper?'wheels':'groundWheels']++
    }
 }
 function footprints(a,b){
    const x=a.x-b.x,z=a.z-b.z,s=abs(a.tx*b.tz-a.tz*b.tx),c=abs(a.tx*b.tx+a.tz*b.tz),A=a.spec,B=b.spec;
    return max(abs(x*a.tx+z*a.tz)-A.hl-B.hl*c-B.hw*s,abs(x*a.tz-z*a.tx)-A.hw-B.hl*s-B.hw*c,
       abs(x*b.tx+z*b.tz)-B.hl-A.hl*c-A.hw*s,abs(x*b.tz-z*b.tx)-B.hw-A.hl*s-A.hw*c)
 }
 function cars(m){
    const city=sim.cities.find(c=>c.q===m.q);
    if(!test(city?.express===m&&m.cars.length===8&&m.loop>m.D*3,'express assignment'))return;
    const copied=m.cars.map(c=>({...c})),oldLight=nightMix.value;
    try{
       const p={};
       for(let j=0,d=.127;d<m.loop;j++,d+=.361){
          p.spec=m.cars[j%8].spec;
          E.lane(m,d,p);tyre(p,true,d);stats.models++;
          if(abs(p.z-m.Z)<m.L*1.6)test(abs(p.y-m.G)>7.7,'flat crossing',r(d),r(p.y))
       }
       for(let loop of city.loops)for(let j=0,d=.054;d<loop.length;j++,d+=.463){
          p.spec=loop.cars[j%loop.cars.length].spec;
          sim.pose(loop,d,p);
          if(abs(p.x-m.X)>33||abs(p.z-m.Z)>m.D+11)continue;
          tyre(p,false,d);stats.groundCars++;
          if(abs(p.x-m.X)<9&&abs(p.z-m.Z)<m.L*2.5){
             const span=E.lane(m,m.run+(p.z-m.Z),{spec:sim.types[1]});
             lo('vertical',span.y-p.y);
             test(span.y>p.y+p.spec.height+.423,'ground route overlap',r(d));
             stats.occlusion++
          }
       }
       for(const [id,a] of m.cars.entries()){
          test(!fleetIDs.has(a.id)&&city.visibleCars.includes(a),'fleet member',id,a.id);
          fleetIDs.add(a.id);stats.cars++;
          test(sim.contact(a.x,a.z,a.y,.31,1.794)&&sim.ceiling(a.x,a.z)>a.y+a.spec.height,'traffic volume',a.id);
          cam.position.set(a.x+2.96,a.y+2.7,a.z+8.53);cam.lookAt(a.x,a.y+1.02,a.z);cam.updateMatrixWorld(true);
          nightMix.value=id%2;sim.refresh(cam,2);
          let seen=false;
          for(const mesh of a.spec.close){
             const d=mesh.instanceMatrix.array;
             for(let i=0;i<mesh.count;i++){
                const j=i*16;
                if(hypot(d[j+12]-a.x,d[j+13]-a.y-.005,d[j+14]-a.z)>.006)continue;
                seen=true;
                test(abs(d[j+9]+sin(a.pitch))<.00001&&abs(d[j+1]-cos(a.pitch)*sin(a.roll))<.00001,'render attitude',a.id)
             }
          }
          for(let o of sim.batches)test(o.count<=o.instanceMatrix.count,'batch capacity',o.name);
          test(seen,'vehicle not visible',a.id);stats.draws+=+seen
       }
       // Exercise the active service and prevent a false collision with a
       // lower-street car directly beneath it. Preserve every car afterwards.
       const laps=new Map(m.cars.map(a=>[a,0]));
       for(let frame=0;frame<2650;frame++){
          E.move(m,[],.05);stats.trials++;
          for(const a of m.cars){
             laps.set(a,laps.get(a)+a.move);
             for(let b of city.visibleCars){
                if(b===a||abs(a.x-b.x)>12||abs(a.z-b.z)>12)continue;
                const sep=footprints(a,b);
                if(abs(a.y-b.y)>3.2){
                   if(sep<0){lo('stackedVehicles',abs(a.y-b.y));stats.occlusion++}
                }else{
                   lo('bumper',sep);test(sep>.003,'vehicle collision',a.id,b.id,r(sep))
                }
             }
          }
       }
       lo('laps',min(...laps.values())/m.loop);
       test([...laps.values()].every(n=>n>m.loop),'incomplete circuit',r(min(...laps.values())/m.loop));
       const car=m.cars.reduce((a,b)=>abs(a.z-m.Z)<abs(b.z-m.Z)?a:b);
       const probe=E.lane(m,car.d+29.67,{});
       Object.assign(probe,{vx:0,vz:0,r:.387});
       let held=0;
       for(let t=0;t<175;t++){
          E.move(m,[probe],.05);
          if(car.vel<.082)held+=.05;
          test(!sim.contact(probe.x,probe.z,probe.y,.316,1.798),'yield contact',car.id,t)
       }
       test(held>1.8,'failed to yield',car.id,r(held));lo('hold',held);
       const begin=car.d;
       probe.y=m.G;
       for(let j=0;j<130;j++)E.move(m,[probe],.05);
       const gap=(car.d-begin+m.loop)%m.loop;
       test(gap>27,'lower pedestrian blocked bridge',car.id,r(gap));lo('release',gap);stats.braking++
    }finally{
       for(let j=0;j<m.cars.length;j++){
          const src=copied[j],dest=m.cars[j];
          for(const k of Object.keys(dest))if(!(k in src))delete dest[k];
          Object.assign(dest,src)
       }
       nightMix.value=oldLight
    }
 }

 try{
    start();
    for(const m of E.list){
       key=m.q.key;stats.bridges++;
       mesh=scan(m.q.near,o=>o.geometry.attributes.zone100);
       const gap=landing(m),clear=below(m),ped=crown(m);margins(m);
       cars(m);
       rows.push([key,r(m.X),r(m.Z),r(m.deck.at(-1).z-m.deck[0].z),r(gap),r(clear),r(ped)])
    }
    test(E.list.length===5&&stats.landings===10&&stats.ramps===20,'scope');
 }finally{restore();sim.refresh(cam,2)}
 for(let k in values)values[k]=r(values[k]);
 return JSON.stringify({...stats,checks,values,rows,issues,examples,failed})
})()
