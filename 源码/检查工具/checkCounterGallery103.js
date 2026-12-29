(()=>{
  // The clerk must be visible from the customer side at both counters.
  const failed=[],stations=[],check=(ok,...args)=>{if(!ok)failed.push(args)};
  for(const l of Crowd10.posts.filter(q=>q.to==='portFilm'&&q.h>6)){
     const {x,h:y,z}=l;
     const signs=(walls.get(locKey(x,z))||blank).filter(w=>w.kind==='display'&&w.bottom<y+1&&w.top>y+2&&abs(w.x-x)<.01);
     const desks=(walls.get(locKey(x,z))||blank).filter(w=>w.kind==='counter'&&w.bottom<y+.3&&w.top>y+.82&&abs(w.x-x)<.01&&w.top<y+1.2);
     check(signs.length===1&&desks.length===1,'柜台与展板',l.kind,signs.length,desks.length);
     if(!signs.length||!desks.length)continue;
     const [panel]=signs,[desk]=desks;
     const behind=z-panel.z-panel.d,front=desk.z-z-desk.d;
     check(behind>.396&&front>.592,'岗位净距',l.kind,behind,front);
     check(behind+front>1.025,'员工通道',l.kind,front+behind);
     let clear=0;
     for(const h of [1.34,1.49,1.57,1.634])for(const side of [-.53,-.25,0,.25,.53]){
        const ok=Interaction10.clear(x+side,y+1.59,z+2.89,x,y+h,z);
        check(ok,'柜台遮住店员',l.kind,side,h);clear+=+ok
     }
     stations.push([l.kind,front,behind,clear])
  }
  check(stations.length===2,'覆盖影像书店与镜头柜台');
  return {stations,failed}
})()
