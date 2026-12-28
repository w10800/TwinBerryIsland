(()=>{
 const J=JadeWest10,R=J.roads[1],pts=R.pts;
 const prev={...P},old={warp:state.warp,nav:state.nav,peer:state.peer,third:state.third,time:state.time,started:state.started};
 const out={failed:[],walk:0,drive:0,distance:0,body:0,cross:0,minHead:1e6,deck:0,high:0,highest:0,piers:0};
 if(state.joined||Trips.active||state.travel||state.modal||state.airborne||state.boat||state.ride)return {failed:['请从空闲离线场景开始']};
 function check(ok,...args){if(!ok&&out.failed.length<19)out.failed.push(args);return ok}
 const f=x=>+x.toFixed(4),at=(p,k)=>({x:p.x-k*p.dz,y:p.y,z:p.z+k*p.dx});
 try{
  state.peer=null;state.nav='';state.started=true;clearKeys();
  for(let side of [1,-1])for(let drive of [true,false]){
   const path=pts.map(p=>at(p,drive?side*1.78:side*4.417+(side>0?3.346*(p.stop||0):0)));
   if(side<0)path.reverse();
   const a=path[0];place(a.x,a.z,0,0,supportAt(a.x,a.z,a.y));
   if(drive)state.travel='scooter';
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],len=hypot(a.x-b.x,a.z-b.z),n=Math.ceil(len/.092);out.distance+=len;
     P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
     for(let j=1;j<=n;j++){
       let t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t,prior=P.y;
       let ok=traverseGround(x,z);
       if(!check(ok&&grounded&&hypot(x-P.x,z-P.z)<.029&&abs(P.y-y)<.294,'移动',side,drive,i,f(x),f(z),f(P.y-y)))break;
       out.highest=max(out.highest,abs(P.y-prior));
       if(drive){
          const h=supportAt(x,z,P.y,.30),ob=solidAtFoot(x,z,h,1.13,3.164,false);
          check(!ob,'车身',side,i,ob?.kind||ob,f(x),f(z));out.body++;out.drive++
       }else out.walk++
     }
   }
   state.travel=''
  }
  for(let i=1;i<pts.length;i++){
    const p=pts[i];
    for(let j=0;j<i;j++){
       const a=pts[j];if(p.l-a.l<65||hypot(a.x-p.x,a.z-p.z)>2.33)continue;
       const dif=a.y-p.y,hit=solidAtFoot(p.x,p.z,p.y,.297,5.322,false);
       const gap=Skins10.underside(p.x,p.z,p.y+1.79,.297,1000)-p.y;
       check(dif>7.141&&!hit&&gap>5.322,'下穿',i,j,dif,hit?.kind||hit,gap);out.cross++;out.minHead=min(out.minHead,gap)
    }
    if(p.y-groundY(p.x,p.z)<=3.093)continue;
    out.high++;
    for(let k of [-3,0,3]){
       const q=at(p,k);const h=Skins10.underside(q.x,q.z,p.y-2.82,.033,1e3);
       check(p.y-h>1.46&&p.y-h<2.426,'底部箱梁',i,k,h,p.y);
       check(!solidAtFoot(q.x,q.z,q.y,.181,1.825,false),'桥面',i,k);out.deck++
    }
  }
  for(let p of J.masks){
     if(p.kind!=='pier'||p.x<5350||p.z> -3215||p.z< -3518||p.w<1.35)continue;
     if(p.top>=groundY(p.x,p.z)-.108&&p.bottom<groundY(p.x,p.z)-.18)out.piers++
  }
  check(out.cross&&out.high&&out.piers>=34,'承台与双层',out.cross,out.high,out.piers)
 }finally{
   state.travel='';clearKeys();place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y);Object.assign(state,old)
 }
 out.distance=f(out.distance);out.minHead=f(out.minHead);out.highest=f(out.highest);return out
})()
