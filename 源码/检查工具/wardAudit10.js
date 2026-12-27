(()=>{
 // Disposable districts.cjs page. Inspect ordinary buildings only. No
 // purchases, borrowed account state, rendered frames or actor generation.
 const city=Boroughs10,home={...P},seat=state.seat,peer=state.peer,nav=state.nav;
 const failed=[],examples={},issues={},profiles=new Set(),seen=new Set(),shapes={},displays={},interiors={};
 const roomsByKind=Array(7).fill(0),salonsByKind=Array(8).fill(0),nooksByKind=Array(12).fill(0),clearances=[];
 const counts={buildings:0,mirrored:0,floors:0,portals:0,lifts:0,actions:0,nooks:0,seats:0,windows:0,steps:0,checks:0,plans:0,reachable:0,cellProbes:0,panes:0};
 const r=n=>Math.round(n*1000)/1000;
 const h=(x,z)=>hypot(x,z);
 const desk=(b,u,v)=>{const p=b.shopPose?.(u,v)||{x:u,z:v};return [p.x,p.z]};
 const check=(ok,id,b,k,...what)=>{
    counts.checks++;
    if(ok)return true;
    issues[id]=(issues[id]||0)+1;
    const detail=[id,b?.index,b?.town?.key,k,b?.kind,b?.form,b?.hand,...what];
    if(!(id in examples))examples[id]=detail;
    if(failed.length<32)failed.push(detail);
    return false
 };
 const profile=(b,k)=>k===b.n?'roof':k?'upper':'shop';
 const before=(b,k,u,v)=>{const p=b.at(u,v,b.level[k]);P.x=p.x;P.z=p.z;P.y=p.y;P.yaw=-b.a;return p};
 function walk(b,k,path,atY=b.level[k],tag='walk'){
    const p=b.at(...path[0],atY);
    place(p.x,p.z,-b.a,-.089,atY);
    for(let i=1;i<path.length;i++){
       let q=b.at(...path[i]),u=P.x,v=P.z,n=Math.ceil(h(q.x-u,q.z-v)/.192);
       for(let j=1;j<=n;j++){
          let x=u+(q.x-u)*j/n,z=v+(q.z-v)*j/n;
          counts.steps++;
          const local=(x-b.x)*b.s+(z-b.z)*b.c;
          const apron=!k&&local>b.d;
          const t=clamp((local-b.d-1.73)/max(.1,b.dist-b.d-2.526),0,1);
          const expected=apron?b.G+(b.kerb-b.G)*t:b.level[k];
          if(!traverseGround(x,z)||!grounded||abs(P.y-expected)>(k?.13:.391)){
             const f=supportAt(x,z,P.y),o=solidAtFoot(x,z,f);
             return check(false,tag,b,k,path[i],r(x),r(z),r(P.y),r(f),o?.kind||o)
          }
       }
    }
    return true
 }
 // Build a walkable component at shoulder width in each distinct physical
 // plan. A second, finer grid is only needed for a narrow approach. Walk
 // the selected polyline using traverseGround instead of relying on probes.
 function grid(b,k,step){
    const w=Math.ceil(b.w/step),d=Math.ceil(b.d/step),pitch=w*2+1,size=(d*2+1)*pitch;
    const y=b.level[k],queue=new Int32Array(size),prev=new Int32Array(size).fill(-1);
    const index=(u,v)=>w+Math.round(u/step)+(d+Math.round(v/step))*pitch;
    const uv=i=>[((i%pitch)-w)*step,((i/pitch|0)-d)*step];
    const probe=(x,z)=>{
       const p=b.at(x,z,y); counts.cellProbes++;
       return !solidAtFoot(p.x,p.z,y,min(.342,bodyRadius+.12*step),1.848,false)
    };
    let cursor=0,len=1,root=index(0,0);
    prev[root]=queue[0]=root;
    while(cursor<len){
       const t=queue[cursor++];
       for(const shift of [1,-1,pitch,-pitch]){
          const j=t+shift;
          if(j<0||j>=size||prev[j]!==-1)continue;
          const x=(j%pitch-w)*step,z=((j/pitch|0)-d)*step;
          if(abs(x)>=b.w-.24||abs(z)>=b.d-.24||!probe(x,z)){prev[j]=-2;continue}
          prev[j]=t;queue[len++]=j
       }
    }
    function route(x,z){
       const target=index(x,z);let j=-1,gap=1.2;
       for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
          const i=target+du+dv*pitch;if(i<0||i>=size||prev[i]<0)continue;
          const [a,c]=uv(i),s=h(x-a,z-c);
          if(s<gap&&probe((a+x)*.5,(c+z)*.5)){j=i;gap=s}
       }
       if(j<0)return null;
       let path=[[x,z]],last=0,cur=j;
       while(cur!==root){
          const next=prev[cur];
          if(last!==next-cur)path.push(uv(cur));
          last=next-cur;cur=next
       }
       path.push([0,0]);return path.reverse()
    }
    return {route,area:len*step*step}
 }
 const edgeAt=(edge,z)=>{
    for(let j=1;j<edge.length;j++){
       const [x0,z0]=edge[j-1],[x1,z1]=edge[j];
       if(z<=z0&&z>=z1)return x0+(x1-x0)*(z-z0)/(z1-z0)
    }
    throw Error('window outside plan')
 };
 function probe(b,k){
    counts.floors++;
    const y=b.level[k],roof=k===b.n,first=!k,program=(b.variant+k-1)%7;
    const targets=[];
    const run=(u,v,title,id,standing=y,o=.368)=>{
       const p=before(b,k,u,v);p.y=P.y=standing;
       const lift=surfaceAt(p.x,p.z,p.y),obstacle=solidAtFoot(p.x,p.z,lift,o,1.842,false);
       check(!obstacle&&abs(lift-standing)<.204,'blocked-'+id,b,k,r(u),r(v),r(standing),r(lift),obstacle?.kind||obstacle);
       if(title){
          const action=city.forPlayer();
          check(action&&String(action.label).includes(title)&&(id==='entry'?h(action.x-p.x,action.z-p.z)<1.14:h(action.x-p.x,action.z-p.z)<.022),'trigger-'+id,b,k,title,action?.label,r(u),r(v));
          counts.actions++
       }
       if(abs(v)<b.d&&id!=='hall'&&id!=='door')targets.push([u,v,id])
    };
    run(0,0,null,'hall');run(5.3,-4.63,'电梯','lift');counts.lifts++;
    check(city.relative(b,y)===k&&city.lotAt(P.x,P.z,3.24)===b,'identity',b,k);
    const local=[[0,0],[0,-4.63],[5.3,-4.63]];
    walk(b,k,local,y,'walk-to-lift');walk(b,k,local.slice().reverse(),y,'leave-lift');
    if(first){
       counts.portals++;salonsByKind[b.kind]++;
       run(0,b.d+1.41,'店铺与楼层','entry',b.G+.018);
       run(0,b.d,null,'door');
       for(let u of [-1.669,1.669])run(u,b.d,null,'door',y,.31);
       const path=[[0,b.dist+1.126],[0,b.d+.326],desk(b,0,5.31),desk(b,-5.53,5.31)];
       run(...desk(b,-5.57,1.85),null,'shopkeeper',y,.276);
       if((b.no+b.town.index)%3!==1){
          for(let n=0;n<=27;n++){
            const p=b.at(.314+.106*n/27,5.292-8.582*n/27),f=solidAtFoot(p.x,p.z,y,.261,1.786,false);
            if(f){check(false,'customer',b,k,n,f?.kind||f);break}
          }
       }
       walk(b,k,path,b.kerb,'street-to-till');walk(b,k,path.slice().reverse(),y,'till-to-street');
       for(let a of city.salons[b.kind].actions)run(...desk(b,a.x,a.z),a.label,'rack')
    }else if(roof){
       run(-5.68,.227,'天空花园','roof-seat');
       run(0,7.211,'露台','roof-photo');
       const path=[[5.3,-4.63],[0,-4.63],[0,7.211],[0,.227],[-5.68,.227]];
       walk(b,k,path,y,'roof-route')
    }else{
       roomsByKind[program]++;
       run(-3.537,1.048,['坐下休息','翻阅风景册','查看手作','试用相机','取用设备','下午茶','花房选购'][program],'main');
       run(3.96,.46,'茶点','tea');run(4.036,4.726,'直接选购','tea-order');
       run(0,-5.948,'存取行李','luggage');run(-2.653,-6.284,'旅人画册','album');
       run(5.736,4.773,'窗边落座','seat');counts.seats++;
       if(program===1||program===3)run(-6.6,-3.477,'挑选','gift');
       if(program===1)run(-8.431,-3.442,'写明信片','post')
    }
    const nook=Frontage10.nook(b,k),spec=roof?null:Fitout10.boxes(nook.theme,!first),ac=spec?.action;
    if(!roof){
       nooksByKind[nook.theme]++;counts.nooks++;
       if(check(ac,'missing-nook',b,k,nook.theme)){
          const x=nook.x-nook.side*ac.x,z=nook.z-nook.side*ac.z;
          run(x,z,ac.label,'nook');
          const eye=b.at(nook.x-nook.side*ac.eye[0],nook.z-nook.side*ac.eye[2],y+ac.eye[1]);
          const contact=solidAtFoot(eye.x,eye.z,eye.y,.028,.042,false);
          check(!contact,'nook-camera',b,k,nook.theme,ac.label,contact?.kind||contact);
          const mark=ac.label+'_'+b.hand+'_'+nook.side+'_'+Number(!first);
          if(!seen.has(mark)){
             seen.add(mark);
             const f=city.forPlayer();if(f?.label===ac.label){
                f.fn();check(Trips.active?.kind==='townSeat','nook-session',b,k);
                if(Trips.active){
                   Trips.tick(.016);Trips.lens(0,.016);
                   check(cam.position.distanceTo(new V(eye.x,eye.y,eye.z))<.006,'nook-view',b,k,ac.label);
                   Trips.press('KeyE');check(!Trips.active,'nook-exit',b,k)
                }
             }
          }
       }
    }
    const shell=Frontage10.shape(b);
    for(let e of [-1,1]){
       const pts=e<0?shell.l:shell.r;
       for(let z of [-6.22,0,6.22]){
          const u=edgeAt(pts,z),p=b.at(u,z,y+.087);
          const glass=solidAtFoot(p.x,p.z,p.y,.057,.613,false);
          check(!!glass,'side-wall',b,k,e,z);
          counts.panes++
       }
       const z=e<0?-6.26:6.26,u=edgeAt(pts,z)-e*.981;
       run(u,z,null,'side-window',y,.315);
       counts.windows++;
       if(!roof&&e!==nook.side){
          run(edgeAt(pts,0)-e*.939,0,null,'clear-window',y,.344);
          counts.windows++
       }
    }
    if(k>0){
       const p=b.at(0,b.d,y+.127);
       check(!!solidAtFoot(p.x,p.z,p.y,.045,.653,false),'front-wall',b,k)
    }
    const key=[profile(b,k),b.form,first?[b.kind,b.shopAngle,...desk(b,0,0)].join(','):0,roof?b.style:nook.side,roof?0:nook.theme].join('/');
    const physical=[key,b.hand,first?b.kind:program].join('/');
    interiors[physical]=(interiors[physical]||0)+1;
    if(profiles.has(key))return;
    profiles.add(key);counts.plans++;
    const coarse=grid(b,k,.423);let fine;
    const area=shell.ring.reduce((s,a,j,t)=>s+a[0]*t[(j+1)%t.length][1]-a[1]*t[(j+1)%t.length][0],0);
    if(!roof)clearances.push([b.form,abs(area)/2,coarse.area]);
    for(let [x,z,id] of targets){
       const path=coarse.route(x,z)||(fine??=grid(b,k,.237)).route(x,z);
       const ok=check(path,'no-path-'+id,b,k,nook.theme,r(x),r(z));
       if(ok){
          counts.reachable++;
          if(id==='side-window'||id==='nook'||id==='rack')walk(b,k,path,y,'route-'+id)
       }
    }
 }
 const camBefore=cam.position.clone(),quat=cam.quaternion.clone(),fov=cam.fov;
 try{
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();state.peer=null;state.seat=0;state.nav='';clearKeys();stopMotion();
    for(const q of city.towns)for(const b of q.buildings){
       counts.buildings++;if(b.hand<0)counts.mirrored++;
       shapes[b.form]=(shapes[b.form]||0)+1;
       for(let k=0;k<=b.n;k++)probe(b,k)
    }
 }finally{
    if(Trips.active)Trips.leave(true);
    if(state.modal)closeSheet();clearKeys();state.seat=seat;state.peer=peer;state.nav=nav;
    place(home.x,home.z,home.yaw,home.pitch,home.y);
    cam.position.copy(camBefore);cam.quaternion.copy(quat);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 const average=a=>r(a.reduce((sum,e)=>sum+e,0)/a.length);
 const area=Array.from({length:8},(_,j)=>{
    const p=clearances.filter(a=>a[0]===j);
    return [j,r(p[0][1]),average(p.map(a=>a[2])),p.length]
 });
 return JSON.stringify({...counts,roomsByKind,salonsByKind,nooksByKind,shapes,area,
    scenes:Object.keys(interiors).length,nookSessions:seen.size,issues,examples,failed})
})()
