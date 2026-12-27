(()=>{
 // Offline survey, including the actual grade at both shop thresholds.
 if(Trips.active||state.modal||state.joined)return {failed:['请在离线测试页关闭活动和菜单']};
 const F=FlowerAxis10,old={...P},eye=cam.position.clone(),look=cam.quaternion.clone(),fov=cam.fov;
 const saved={time:state.time,started:state.started,nav:state.nav,seat:state.seat,peer:state.peer,warp:state.warp,nearest:state.nearest};
 const failed=[],gaps=[],spots=[],f=n=>Math.round(n*1000)/1000,pt=p=>[f(p.x),f(p.y),f(p.z)];
 const check=(ok,...a)=>{if(!ok&&failed.length<22)failed.push(a)};
 const {abs,max,hypot,ceil}=Math;
 let steps=0,joins=0,stops=0,mesh=0,tris=0,maxGap=0,maxRise=0,longest=0,trails=0;
 const D=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 function walk(name,pts,off=0){
    let p=pts[0];place(p.x,p.z,0,0,supportAt(p.x,p.z,p.y,.266));
    check(!solidAtFoot(P.x,P.z,P.y,.266,1.822,false),'起点',name,pt(P));
    let length=0;
    for(let j=1;j<pts.length;j++){
       let q=pts[j],s=D(p,q),n=max(1,ceil(s/.13));
       length+=s;P.yaw=Math.atan2(q.x-p.x,p.z-q.z);
       for(let k=1;k<=n;k++){
          const u=k/n,x=p.x+(q.x-p.x)*u,z=p.z+(q.z-p.z)*u,y=p.y+(q.y-p.y)*u,h=P.y;
          const ok=traverseGround(x,z);
          if(!ok||!grounded||abs(P.y-y)>.194||hypot(P.x-x,P.z-z)>.028){
             const r=supportAt(x,z,y,.266),a=solidAtFoot(x,z,r,.266,1.822,false);
             check(false,'步行',name,j,off,pt(P),pt({x,y,z}),f(r),a?.kind||a,a?.x&&[f(a.x),f(a.z)]);
             return false
          }
          steps++;maxGap=max(maxGap,abs(P.y-y));maxRise=max(maxRise,abs(P.y-h))
       }
       p=q
    }
    trails++;longest=max(length,longest);return true
 }
 function node(id){
    const p=entries[id];check(p,'站点缺失',id);
    if(!p)return {id,x:0,y:0,z:0};
    return {id,x:p[0],z:p[1],y:p[2]}
 }
 function pair(a,b,pts,label){
    const all=[a];for(let p of pts)if(D(p,all.at(-1))>.18&&D(p,b)>.18)all.push(p);
    all.push(b);walk(label,all);walk('返程 '+a.id,all.slice().reverse());joins++;
    gaps.push([a.id,b.id,all.length,f(all.slice(1).reduce((k,p,i)=>k+D(p,all[i]),0))])
 }
 function checkView(){
    Trips.lens(state.time,.04);const p=cam.position;
    const body=solidAtFoot(p.x,p.z,p.y-.12,.138,.24,false);
    check(Number.isFinite(p.x+p.y+p.z+cam.fov)&&!body,'相机遮挡',pt(p),body?.kind||body);
    spots.push(pt(p))
 }
 try{
    state.started=true;state.peer=null;state.seat=0;state.nav='';clearKeys();
    for(let r of F.routes){
       const line=r.pts;
       for(let p of line)check(F.reserved(p.x,p.z,0),'缺树木预留',r.id,pt(p));
       walk(r.id,line);walk(r.id+' 返',line.slice().reverse());
       for(let k of [-.862,.862])walk(r.id+' 侧',line.map(p=>({...p,x:p.x+k*p.nx,z:p.z+k*p.nz})),k)
    }
    F.navigation(node('wardaero'),pair,node);
    let lines=0;
    F.map((p,w,c)=>{check(p?.length>=2&&w>0&&c?.startsWith('#'),'地图路径');lines++},()=>{},()=>true);
    check(lines>=F.routes.length&&joins===3,'进出路径',lines,joins);
    F.root.traverse(o=>{
       if(!o.geometry)return;
       const a=o.geometry.getAttribute('position');
       check(a.array.every(Number.isFinite),'数值异常',o.name);
       const idx=o.geometry.index;
       check(!idx||idx.array.every(i=>i<a.count),'越界',o.name);mesh++;tris+=(idx?.count||a.count)/3
    });
    check(F.trees.length>=85&&F.lights.length>=23&&F.blooms.length>90,'花木与照明',F.trees.length,F.lights.length,F.blooms.length);
    for(let a of F.actions){
       place(a.x,a.z,0,0,a.y);discover();
       const p={...P},hit=solidAtFoot(P.x,P.z,P.y,.266,1.822,false);
       check(!hit&&abs(supportAt(P.x,P.z,P.y,.266)-P.y)<.119,'活动站位',a.label,pt(P),hit?.kind||hit);
       check(state.nearest===a,'操作选择',a.label,state.nearest?.label);
       a.fn();const s=Trips.active;
       check(!!s,'活动开始',a.label);
       if(!s)continue;
       stops++;
       Trips.tick(.05);checkView();
       if(F.control.live===s){
          Trips.press('Space');check(s.score===0,'提前击发');
          let guard=0;
          while(s.score<3&&++guard<387){
             Trips.tick(.05);F.clock(s.t);
             if(abs(s.t%3.18-2.523)<.028)Trips.press('Space')
          }
          check(s.score===3,'合瓣完成',s.score);
          Trips.press('KeyC');checkView();Trips.press('KeyC');checkView();
          Trips.press('Space');check(!s.score,'重新开始')
       }else{
          Trips.press('KeyC');checkView();check(s.zoom===1,'观景调焦',a.label)
       }
       Trips.press('KeyE');check(!Trips.active&&D(P,p)<.011&&abs(P.y-p.y)<.124,'正常结束',a.label,pt(P));
       if(Trips.active)Trips.leave(true)
    }
    check(stops>=3&&F.control.live===null,'活动与恢复',stops);
 }finally{
    if(Trips.active)Trips.leave(true);
    clearKeys();state.peer=null;place(old.x,old.z,old.yaw,old.pitch,old.y);
    Object.assign(state,saved);cam.position.copy(eye);cam.quaternion.copy(look);cam.fov=fov;
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 return {failed,steps,stops,joins,gaps,spots,maxGap:f(maxGap),maxRise:f(maxRise),longest:f(longest),trails,
    routes:F.routes.length,metres:f(F.routes.reduce((a,r)=>a+r.len,0)),mesh,tris,trees:F.trees.length,blooms:F.blooms.length,lights:F.lights.length,bodies:F.bodies.length}
})()
