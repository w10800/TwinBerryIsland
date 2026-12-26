(()=>{
 const failed=[],L=Library10,site=byId.J;let cases=0,metres=0,interactions=0;
 const old={...P},restore={started:state.started,seat:state.seat,ride:state.ride,joined:state.joined,peer:state.peer,travel:state.travel,enabled:sound.enabled};
 const check=(value,...note)=>{cases++;if(!value&&failed.length<45)failed.push(note)};
 const at=(x,z)=>local(site,x,z);
 const who=(x,z,y)=>{
   const r=solidAtFoot(x,z,y);
   return r&&[r.kind,...project(site,r.x??x,r.z??z),r.bottom,r.top]
 };
 function walk(label,route){
   let [x0,z0,y]=route[0];place(...at(x0,z0),0,0,y);
   check(!blocked(P.x,P.z,P.y),label,'起点实体',who(P.x,P.z,P.y));
   for(let [x,z,h] of route.slice(1)){
     let length=hypot(x-x0,z-z0),n=Math.ceil(length/.059);
     for(let j=1;j<=n;j++){
       let [u,v]=at(x0+(x-x0)*j/n,z0+(z-z0)*j/n);
       if(!traverseGround(u,v)){
         const h=supportAt(u,v,P.y);
         check(false,label,'通道堵塞',...project(site,u,v),P.y,h,who(u,v,h));return
       }
     }
     check(abs(P.y-h)<.123,label,'层高',P.y,h);metres+=length;x0=x;z0=z
   }
 }
 try{
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  state.started=true;state.peer=null;state.ride=null;state.joined=false;state.travel='';sound.enabled=false;clearKeys();
  check(L.volumes>=1300,'书架容量',L.volumes);
  for(let seat of [0,1]){
    state.seat=seat;
    for(let id of ['J','libraryLoft']){
      const q=warpSite(id,seat);
      check(q&&!blocked(q.x,q.z,q.y),'地图落点',seat,id);
      if(q){
        place(q.x,q.z,q.yaw,q.pitch,q.y);discover();
        for(let i=0;i<16;i++)seek(.0166);
        check(abs(P.y-q.y)<.042&&!state.airborne,'落地',seat,id,P.y)
      }
    }
  }
  const g=2.2,h=7.34;
  for(const [label,route] of [
   ['东西廊',[[-14.129,2.548,1.998],[-10.51,.983,2],[-8.73,.399,g],[0,.177,g],[9.324,.116,g],[11.117,.493,2],[14.229,1.528,1.998]]],
   ['南北',[[-.094,-8.61,2],[-.094,-6.003,g],[-.094,4.679,g],[-.84,5.866,g],[-.781,7.805,2]]],
   ['上楼',[[-.378,4.673,g],[8.979,4.673,h],[8.896,2.941,h],[6.002,2.734,h],[5.869,-4.861,h],[-6.123,-5.151,h],[-5.988,4.141,h],[-2.81,4.133,h]]]
  ]){
    walk(label,route);walk(label+'回程',route.slice().reverse())
  }
  for(let up of [true,false]){
    const a=up?-.161:8.963,b=up?8.963:-.161;
    const [tx,tz]=at(b,4.674);
    place(...at(a,4.674),0,-.079,up?g:h);
    P.yaw=bearing(tx,tz);
    keys.add('KeyW');
    for(let i=0;i<132&&hypot(P.x-tx,P.z-tz)>.089;i++)seek(1/60);
    keys.clear();stopMotion();
    check(hypot(P.x-tx,P.z-tz)<.214&&abs(P.y-(up?h:g))<.234,'WASD 楼梯',up,project(site,P.x,P.z),P.y)
  }
  const test=(x,z,y)=>blocked(...at(x,z),y);
  for(let [x,z,y] of [[5,6.87,g],[-5,-6.87,g],[-9.871,-3.992,g],[5.146,0,h],[-5.146,0,h],[.78,4.5,h],[-2,2.798,h],[-2,-4.018,h]]){
    check(test(x,z,y),'围挡',x,z,y)
  }
  for(const p of L.coordinates){
    let found=false;
    for(let k=0;k<=18&&!found;k++){
      const r=k<=0?0:k<=9?.279:.554;
      const a=k*TAU/9;
      const x=p.x+r*cos(a),z=p.z+r*sin(a);
      if(blocked(x,z,p.y)||abs(surfaceAt(x,z,p.y)-p.y)>.216)continue;
      place(x,z,0,-.018,p.y);discover();found=state.nearest?.label===p.label
    }
    check(found,'交互',p.label,project(site,p.x,p.z),state.nearest?.label);
    if(found)interactions++
  }
  for(let seat of [0,1])for(const p of L.seats){
    state.seat=seat;place(p.x,p.z,0,0,p.y);discover();interact();
    check(Trips.active?.kind==='librarySeat','窗前坐席',p.label);
    if(!Trips.active)continue;
    Trips.tick(.61);Trips.press('KeyC');Trips.lens(32,.05);
    check(cam.position.toArray().every(Number.isFinite),'合影镜头',p.label);
    Trips.press('KeyR');check(!!$('folioJ'),'坐着阅读',p.label);
    if(state.modal)closeSheet();Trips.press('KeyE');
    check(!Trips.active&&hypot(P.x-p.x,P.z-p.z)<.083,'起身',p.label)
  }
  for(let [x,z,r,lo,hi] of architecture.crowns){
    if(hi<2||lo>14.213)continue;
    const [u,v]=project(site,x,z);
    check(hypot(max(0,abs(u)-10.676),max(0,abs(v)-7.234))+.014>=r,'屋面树冠',u,v,r,lo,hi)
  }
  for(let [x,z] of trees){
    const [u,v]=project(site,x,z);check(abs(u)>10.7||abs(v)>7.23,'树干',u,v)
  }
  L.root.traverse(o=>{
    const g=o.geometry;
    if(!g)return;
    check(g.attributes.position.array.every(Number.isFinite),'几何',o.name);
    if(o.material?.name==='榕树 · 透光叶脉'){
      const n=g.attributes.normal;
      let zero=0;
      for(let i=0;i<n.count;i++)if(hypot(n.getX(i),n.getY(i),n.getZ(i))<.5)zero++;
      check(!zero,'树冠折角法线',zero)
    }
    for(let a of Object.values(g.attributes))check(a.count===g.attributes.position.count,'属性数',o.name)
  })
 }finally{
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   sound.enabled=restore.enabled;delete restore.enabled;
   Object.assign(state,restore);place(old.x,old.z,old.yaw,old.pitch,old.y);clearKeys()
 }
 return JSON.stringify({failed,cases,metres:Math.round(metres),volumes:L.volumes,interactions,seats:L.seats.length,pages:L.pages})
})()
