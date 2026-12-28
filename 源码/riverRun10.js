// An optional buoy-to-buoy itinerary. Keep the normal board, steering,
// brakes, wake, free swimming and co-player network while it is active.
// Both directions can be ridden independently, at any speed.
const RiverRun10=(()=>{
 const {stops}=TideLandings10,tag='@reach10';
 const lane=(x,north)=>{
    const p=Province.pearl10.at(x);
    const split=R8.smooth(3670,north?4155:4095,x)*(1-R8.smooth(4611,4903,x));
    return p.z+((north?-1196:-887)-p.z)*split
 };
 const paths=[true,false].map(north=>{
    const a=stops[0].launch,b=stops[1].launch;
    // Curve from the two launch steps to the centre of the navigable
    // channel. The island approaches pass through the high arch openings.
    const head=stops[0].aim?.x??a.x+44,tail=stops[1].aim?.x??b.x-44;
    const track=[{x:a.x,z:a.z}];
    for(let i=0,n=Math.ceil((tail-head)/17);i<=n;i++){
       const x=head+(tail-head)*(i/n);track.push({x,z:lane(x,north)})
    }
    track.push({x:b.x,z:b.z});
    const points=[],map=[],distance=(p,q)=>hypot(p.x-q.x,p.z-q.z);
    let length=0;
    for(let j=0;j<track.length;j++){
       const a=track[j-1],b=track[j];
       const n=a?Math.ceil(distance(a,b)/13.3):1;
       for(let i=1;i<=n;i++){
          let x=a?R8.lerp(a.x,b.x,i/n):b.x,z=a?R8.lerp(a.z,b.z,i/n):b.z;
          const p={x,z,d:0};
          if(points.length)length+=distance(points.at(-1),p);
          p.d=length;points.push(p);
          if(points.length%3===1||i===n&&(j===1||j>=track.length-2))map.push([x,z])
       }
    }
    function point(d){
       let l=0,h=points.length-1;
       while(h-l>1){const m=(l+h)>>1;if(points[m].d<d)l=m;else h=m}
       const p=points[l],q=points[h],f=clamp((d-p.d)/(q.d-p.d),0,1);
       return {x:p.x+(q.x-p.x)*f,z:p.z+(q.z-p.z)*f,yaw:Math.atan2(q.x-p.x,p.z-q.z),d}
    }
    return {north,points,length,map,point}
 });
 // A shallow pair of luminous pennants is drawn only to the player
 // who chose the itinerary. It never becomes an invisible obstruction.
 const arrowRoot=R8.group('澜江 · 水上引导',scene);arrowRoot.visible=false;
 const mark=new T.BufferGeometry();
 mark.setAttribute('position',new T.Float32BufferAttribute([
   -.34,0,2.74,-2.18,0,-1.58,-.23,0,-.23, .34,0,2.74,.23,0,-.23,2.18,0,-1.58
 ],3));
 const material=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.846,side:T.DoubleSide,depthWrite:false});
 const guides=new T.InstancedMesh(mark,material,8);
 guides.frustumCulled=false;guides.renderOrder=4;arrowRoot.add(guides);
 const M=new T.Object3D(),tint=new T.Color();
 let active=null;
 const names=['汀月桥','流云桥'];
 const platform=(id)=>stops.find(q=>q.id===id);
 function select(start,north){
    if(!stops.includes(start)||Trips.active||state.travel||state.ride||state.boat||state.modal)return false;
    const to=stops[0]===start?stops[1]:stops[0],route=paths[north?0:1],sign=to===stops[1]?1:-1;
    const {x,z,yaw}=start.launch;
    // The second board starts beside its companion in the same tide.
    let pos=null;
    for(const width of (state.seat?[2.72,-2.72,0,4.55]:[0,-2.72,2.72,-4.55])){
       const u=x+width*cos(yaw),v=z+width*sin(yaw);
       if(state.peer&&hypot(u-state.peer.x,v-state.peer.z)<2.04)continue;
       if(coast(u,v)>1.26&&surfFree(u,v,yaw)){pos={x:u,z:v};break}
    }
    if(!pos){toast('下水点有人，等一会儿再出发');return false}
    const old={...P};
    clearKeys();Connections10.cancel();place(pos.x,pos.z,yaw,-.098);
    toggleTravel();
    if(state.travel!=='foil'){place(old.x,old.z,old.yaw,old.pitch,old.y);return false}
    state.nav=tag;
    active={route,sign,start,to,warp:state.warp,first:state.time,last:0,
       index:sign>0?0:route.points.length-1,travelled:0,near:false,
       target:{x:pos.x,z:pos.z,y:.02,name:'离埠',id:tag}};
    update(state.time);
    toast('跟随水面箭头，自由掌舵。调速 + / −　刹车 X　收板 R',3.4);
    return true
 }
 function choose(stop){
    const finish=stops[0]===stop?stops[1]:stops[0];
    const option=(p,i)=>[names[i]+(i?' · 南水道':' · 北水道'),
       (p.length/1000).toFixed(2)+' 公里 · 途经'+(i?'风筝岛、流云桥':'云帆花埠、汀月桥')+'，终点在'+finish.name+'。',()=>select(stop,p.north),!i];
    Trips.pick('澜江 · 电动冲浪板',EstuaryFlow10.gauge(0)+'。两端都通海，潮流会换向。沿箭头掌舵，收板结束。全程免费。',
       [option(paths[0],0),option(paths[1],1),['留在码头','继续散步或看风景',()=>{}]])
 }
 function end(){
    if(state.nav===tag)state.nav='';
    active=null;arrowRoot.visible=false
 }
 function update(t){
    const a=active;
    if(!a)return;
    if(state.nav!==tag||state.travel!=='foil'||a.warp!==state.warp||Trips.active){end();return}
    const list=a.route.points,dir=a.sign,total=a.route.length;
    let best=Infinity,who=a.index;
    const scan=(first,last)=>{
       for(let i=first;i<=last;i++){
          const p=list[i],u=(p.x-P.x)**2+(p.z-P.z)**2;
          if(u<best){best=u;who=i}
       }
    };
    scan(max(0,who-4),min(list.length-1,who+4));
    if(best>85**2&&t-a.last>.37){scan(0,list.length-1);a.last=t}
    a.index=who;
    const d=list[who].d,left=dir>0?total-d:d,away=sqrt(best);
    const first=dir>0?d:total-d;
    a.travelled=first;
    // Do not mark a finish on the dry side of a quay or on a different
    // stretch of a winding river. No forced landing or control takeover.
    if(left<25&&hypot(P.x-a.to.launch.x,P.z-a.to.launch.z)<12){
       const sec=max(1,Math.round(t-a.first)),line=a.route.north?'北':'南';
       const label='抵达'+a.to.name+' · '+line+'水道　'+Math.floor(sec/60)+' 分 '+sec%60+' 秒';
       end();toast(label,5.3);return
    }
    if(left<247&&!a.near){a.near=true;toast('前面是码头弯道，减速后转向岸边。',3.17)}
    const delta=away>37?0:clamp(13.72+state.speed*.94,21,52);
    const target=a.route.point(d+dir*delta);
    const name=left<220?a.to.name:(away>63?'回到航线':(a.route.north?'北线':'南线')+' '+Math.floor(100*first/total)+'%');
    const point=a.target;point.x=target.x;point.z=target.z;point.name=name;
    arrowRoot.visible=true;
    let k=0,limit=min(left,185);
    for(let i=0;i<8;i++){
       const offset=14.5+i*22;
       if(i&&offset>limit)break;
       const p=a.route.point(d+dir*min(limit,offset));
       M.position.set(p.x,.389+.067*sin(t*1.98+i),p.z);
       M.rotation.y=(dir>0?PI:0)-p.yaw;
       M.scale.setScalar(.782+.088*i);
       M.updateMatrix();
       guides.setMatrixAt(k,M.matrix);guides.setColorAt(k++,tint.setHex(i<2?0xffd282:0x8affed))
    }
    guides.count=k;guides.instanceMatrix.needsUpdate=true;guides.instanceColor.needsUpdate=true
 }
 for(const stop of stops){
    R8.action(stop.x,stop.y,stop.z,2.92,'电动冲浪板 · 穿越澜江',()=>choose(stop),
       ()=>abs(P.y-stop.y)<.826&&!state.travel&&!state.boat,.842);
    Trips.shortcuts[stop.id]=()=>choose(stop)
 }
 function map(path,stroke,inside,zone,big){
    if(!inside(4435,-1366,4300))return;
    if(active)stroke(active.route.map,3.3,'#ffea82',[9,7]);
    else if(big&&zone==='pearl')for(const r of paths)stroke(r.map,1.65,r.north?'#336884':'#2a7370',[5,7])
 }
 game.tick(update);
 return {paths,tag,lane,choose,platform,map,end,select,update,get current(){return active},get target(){return active?.target}}
})();
partial9.riverRun=RiverRun10;
