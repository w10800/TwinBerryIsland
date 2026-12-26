(()=>{
 const a=Express10;
 const fail=[],summary={},fmt=x=>+x.toFixed(3);
 let checks=0,travel=0;
 const check=(q,k,desc)=>{checks++;if(!q&&fail.length<16)fail.push([k,desc])};
 function trace(points,mode,id){
   let [x,y,z]=points[0];place(x,z,0,0,y);state.travel=mode;
   for(let i=1;i<points.length;i++){
     const [u,h,v]=points[i],n=Math.ceil(hypot(u-x,v-z)/.229);
     P.yaw=Math.atan2(u-x,z-v);
     for(let j=1;j<=n;j++){
       const f=j/n,X=x+(u-x)*f,Z=z+(v-z)*f,H=y+(h-y)*f;
       if(!traverseGround(X,Z)||abs(P.y-H)>.285){
         const c=solidAtFoot(X,Z,supportAt(X,Z,P.y),.38,1.988);
         check(false,id,[mode,i,fmt(X),fmt(Z),fmt(H),fmt(P.y),c?.kind,c?.x,c?.z]);return
       }
       checks++
     }
     travel+=hypot(x-u,z-v);x=u;y=h;z=v
   }
   state.travel=''
 }
 const H=9.704,p0=[1266.311,H,-157.086],p1=[2700,H,141.914];
 const line=[p0];
 for(let j=0;j<=Math.ceil(a.length);j++)line.push(a.at(Math.min(a.length,j),7.914));
 line.push(p1);
 const route=[[1272,1.71,-162],[1299.684,1.71,-162],[1299.684,1.704,-153.369],[1298,1.704,-153.369],[1268.49,H,-153.369],[1266.311,H,-153.369],...line,
    [2700,H,126.741],[2700,1.704,80.037],[2700,1.704,76],[2700,1.704,28],[2700,1.704,-15.7]];
 for(let t of ['', 'scooter']){
    trace(route,t,'去机场');trace([...route].reverse(),t,'回城区')
 }
 for(let [j,b] of a.stations.entries()){
   check(!!safeSite(b.x,b.z,H,false,.9),'站台',b.name);
   trace([j?p1:p0,[j?p1[0]:p0[0],H,b.z],[b.x,H,b.z]],'','进站');
 }
 let closest=10000;state.travel='';
 for(let j=0;j<2;j++){
   const b=a.stations[j];place(b.x,b.z,b.yaw,-.05,b.y);
   const s=a.ride(j);if(j)s.buttons.at(-1)[2]();
   for(let n=0;n<4100&&Trips.active;n++){
     state.time+=.035;Trips.tick(.035);Trips.lens(state.time,.035);
     check(Number.isFinite(P.x+P.y+P.z),'列车数值',j);
     const c=a.cars[s.slot],p=c.g.position;
     for(let k of [-1,1]){
        const u=p.x+k*3.871*cos(c.a),v=p.z+k*3.871*sin(c.a);
        const y=groundY(u,v);closest=min(closest,p.y-.621-y);
        const hitBody=(walls.get(locKey(u,v))||[]).find(o=>o.top>H+.041&&o.bottom<H+3.262&&o.kind!=='guideway'&&hit(o,u,v,.962));
        check(!hitBody,'列车净空',hitBody&&[fmt(u),fmt(v),hitBody.kind,hitBody.x,hitBody.z])
     }
   }
   check(!Trips.active&&abs(P.x-a.stations[1-j].x)<1.62,'到达',j)
 }
 let tri=0;a.root.traverse(o=>{if(o.isMesh)tri+=Math.round((o.geometry.index?.count||o.geometry.attributes.position.count)/3)});
 const output={checks,fail,travel:fmt(travel),length:fmt(a.length),run:fmt(a.run),total:fmt(a.total),minGroundClearance:fmt(closest),stations:a.stations,tri};
 return JSON.stringify({...output,failed:fail})
})()
