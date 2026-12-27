(()=>{
 // Isolated offline acceptance of the two levels, the upper intersection,
 // the observation stop and the east head of the existing lake promenade.
 if(Trips.active||state.ride||state.modal||state.travel||state.airborne||state.joined)return {failed:['请在离线测试场景停止活动']};
 const J=JadeWest10,R=J.roads[1],M=R.pts,V=J.overlook,I=J.incline;
 const old={...P},saved={started:state.started,peer:state.peer,nav:state.nav,seat:state.seat,nearest:state.nearest,
   warp:state.warp,time:state.time},eye=cam.position.clone(),look=cam.quaternion.clone(),F=cam.fov;
 const {sin,cos,PI,max,min,abs,ceil,hypot}=Math;
 const failed=[],check=(ok,...a)=>{if(!ok&&failed.length<19)failed.push(a)},legs=[];
 const f=n=>Math.round(n*1000)/1000,pt=p=>[f(p.x),f(p.y),f(p.z)];
 const d=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 let highest=0,steep=0,clearance=1e6,walked=0,driven=0,track=0,spans=0,under=1e6,joins=0;
 const edge=(p,k)=>({x:p.x-k*p.dz,z:p.z+k*p.dx,y:p.y+(p.roll||0)*k});
 const mix=(p,q,k)=>({x:p.x+k*(q.x-p.x),z:p.z+k*(q.z-p.z),y:p.y+k*(q.y-p.y)});
 function survey(name,nodes,drive=false){
    let a=nodes[0],metres=0;
    place(a.x,a.z,0,0,supportAt(a.x,a.z,a.y));
    if(drive)state.travel='scooter';
    for(let i=1;i<nodes.length;i++){
       const b=nodes[i],len=d(a,b),n=ceil(len/.092);metres+=len;
       if(!n){a=b;continue}
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let j=1;j<=n;j++){
          const q=mix(a,b,j/n),Y=P.y,ok=traverseGround(q.x,q.z);
          if(!ok||!grounded||d(P,q)>.029||abs(q.y-P.y)>.294){
             const h=supportAt(q.x,q.z,P.y,drive?.378:.266),hit=solidAtFoot(q.x,q.z,h,drive?.378:.266,drive?1.99:1.822,false);
             check(false,'实走',name,i,j,pt(P),pt(q),hit?.kind||hit,f(h));
             state.travel='';return
          }
          highest=max(highest,abs(P.y-Y));
          if(drive){
             driven++;
             const y0=supportAt(P.x,P.z,P.y,.3),body=solidAtFoot(P.x,P.z,y0,1.13,3.164,false);
             if(body)check(false,'车身占用',name,pt(P),body?.kind||body,body?.x,body?.z)
          }else walked++
       }
       a=b
    }
    state.travel='';legs.push([name,f(metres)])
 }
 try{
    state.started=true;state.peer=null;state.nav='';clearKeys();
    const s=I.top,e=I.bottom,L=d(s,e),tx=(e.x-s.x)/L,tz=(e.z-s.z)/L;
    for(let i=0;i<=776;i++){
       const p=mix(s,e,i/776);
       for(let j=-13;j<=13;j++){
          const x=p.x+.25*j*tz,z=p.z-.25*j*tx,bed=groundY(x,z);
          clearance=min(clearance,p.y-bed);track++;
          check(J.reserved(x,z,0),'轨道树木预留',f(x),f(z));
          check(p.y-bed>1.849,'轨道地面',f(x),f(z),f(p.y-bed));
          const wall=(walls.get(locKey(x,z))||[]).find(a=>J.masks.includes(a)&&a.top>p.y-1.85&&a.bottom<p.y+4.883&&hit(a,x,z,.029));
          check(!wall,'站台净空',i,j,wall?.kind);
          check(!partial9.trees100?.guard(x,z,p.y-1.85,.136,6.74),'树木侵轨',i,j)
       }
    }
    for(let j=1;j<M.length;j++){
       const p=M[j];steep=max(steep,abs(p.y-M[j-1].y)/(p.l-M[j-1].l));
       for(let k=0;k<j;k++){
          const a=M[k];
          if(p.l-a.l<65||d(p,a)>2.33)continue;
          const delta=a.y-p.y;under=min(under,delta);spans++;
          check(delta>7.141&&!solidAtFoot(p.x,p.z,p.y,.297,5.322,false),'分层错位',k,j,f(delta))
       }
    }
    check(spans>0&&steep<.121&&R.length<630,'支线线形',spans,f(steep),f(R.length));
    const h=J.joints[0],q=J.turn,curve=(k,t)=>({
       x:h.x+k*(6.926-5.146*sin(t)),
       z:h.z-6.926+5.146*cos(t),y:h.y
    });
    const driveIn=Array.from({length:15},(_,i)=>curve(1,i*PI/28));
    const driveOut=Array.from({length:15},(_,i)=>curve(-1,PI/2-i*PI/28));
    const ring=Array.from({length:52},(_,i)=>{
       const t=.813+(PI*2-1.626)*i/51;
       return {x:q.x-7.731*sin(t),z:q.z-7.731*cos(t),y:q.y}
    });
    const A=M.map(p=>edge(p,1.78)),B=M.map(p=>edge(p,-1.78)).reverse();
    survey('上口转入、下穿、环岛和返回',[...driveIn,...A,...ring,...B,...driveOut],true);
    const lay=M.map(p=>edge(p,1.819+3.316*(p.stop||0)));
    survey('驶入及驶出下客区',lay.filter((p,i)=>M[i].l>=112&&M[i].l<=225),true);
    const customer={x:5461.763,y:J.lookout.y,z:J.lookout.z};
    const baywalk=[customer,{x:5448.1,y:customer.y,z:customer.z},V.entry];
    survey('下客过街',baywalk);survey('回程接送',baywalk.slice().reverse());
    const J0={x:I.upper.x,y:I.upper.y,z:-3204.086};
    survey('路口横道至斜行梯',[J0,I.upper]);
    const walkout=Array.from({length:10},(_,i)=>{
       const angle=(PI/2)*i/9;
       return {x:q.x-11.975*sin(angle),y:q.y,z:q.z+11.975*cos(angle)}
    });
    const coast=[I.lower,...walkout,...J.paths[2].pts,J.bay,...J.paths[3].pts];
    survey('斜行梯至整段海棠长堤',coast);
    survey('长堤回到回转坪',coast.slice().reverse());
    const passenger=M.map(p=>edge(p,4.417+(p.stop||0)*3.346));
    survey('桥上完整人行道',passenger);survey('桥上人行道返回',passenger.slice().reverse());
    place(V.entry.x,V.entry.z,-1.52,0,V.entry.y);discover();
    check(state.nearest===V.act,'观景台操作',state.nearest?.label);
    V.use();Trips.tick(.05);
    for(let i=0;i<3;i++){
       Trips.lens(state.time,.04);
       check(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'相机',i);
       check(!solidAtFoot(cam.position.x,cam.position.z,cam.position.y-.08,.102,.19,false),'取景穿模',i);
       Trips.press('KeyC')
    }
    Trips.press('Space');check(Trips.active?.zoom,'调焦');
    Trips.press('KeyE');check(!Trips.active&&d(P,V.entry)<.043,'离开观湖台');
    check(J.farSteps>40,'远距星环连接',J.farSteps);
    if(typeof IslandLines10!=='undefined'){
       const net=IslandLines10.survey(),g=net.stops.get(V.id);
       check(g&&g.edges.length>0&&g.edges.some(e=>!e.line),'观湖台导航');
       for(let id of ['wardjade','jwE4','starEast10'])for(let [a,b]of [[id,V.id],[V.id,id]]){
          const route=IslandLines10.find(b,IslandLines10.station(a));
          check(route&&!route.direct,'导航断开',a,b);joins++
       }
    }
 }finally{
    if(Trips.active)Trips.leave(true);
    clearKeys();state.peer=null;place(old.x,old.z,old.yaw,old.pitch,old.y);Object.assign(state,saved);
    cam.position.copy(eye);cam.quaternion.copy(look);cam.fov=F;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 return {failed,walked,driven,track,highest:f(highest),steep:f(steep),clearance:f(clearance),spans,under:f(under),joins,legs}
})()
