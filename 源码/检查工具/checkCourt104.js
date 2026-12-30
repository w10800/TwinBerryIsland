(()=>{
 const T10=Traffic10,A=Car104,{abs,min,max,hypot}=Math;
 const summary={courts:0,berths:0,bays:0,occupied:0,charging:0,trees:0,seats:0,signs:0,
    lights:0,poses:0,checks:0,staticGap:Infinity,bodyGap:Infinity,laneGap:Infinity,river:null};
 const failed=[],issue=(ok,...args)=>{summary.checks++;if(!ok&&failed.length<16)failed.push(args)};
 for(const b of A.courts){
    const e=b.e.end,h=e.r.orientation,a=e.court104;
    const posts=a.posts.filter(p=>p.y<3.2&&p.y+p.d>.096).concat(
       a.trees.map(p=>({u:p.u,v:p.v,a:.286*p.size,b:.286*p.size,kind:'trunk'})),
       a.benches.map(p=>({u:p.u,v:p.v,a:.713,b:2.29,kind:'bench'})));
    const parked=[...a.parking,...a.aux104].filter(p=>p.occupied);
    const obstacles=posts.concat(parked.map(({driver104:c})=>({u:c.u,v:c.v,a:c.spec.hl*2,b:c.spec.hw*2,kind:'vehicle'})));
    summary.courts++;summary.bays+=a.parking.length+a.aux104.length;summary.occupied+=parked.length;
    summary.charging+=parked.filter(p=>p.socket).length;summary.trees+=a.trees.length;
    summary.seats+=a.benches.length;summary.signs+=a.signs.length;summary.lights+=a.glow.length;
    issue(a.parking.length===4&&a.benches.length===2&&a.signs.length>=2&&a.glow.length>=11&&a.trees.length>=6,'配套',b.id);
    const s=A.status104(b);
    issue(s.total===a.parking.length+a.aux104.length&&s.occupied===parked.length&&s.charge.length>=2,'状态',b.id);
    if(b.id==='cab104_river_W_P')summary.river=s;
    // The centre promenade and the twelve longitudinal traces remain
    // open. At a stationary service post the largest trace radius is 1.076.
    for(const p of posts){
       if(p.u-p.a/2>=0)continue;
       const gap=min(...Boulevard10.lanes.map(d=>abs(abs(p.v)-d)-p.b/2-1.076),abs(p.v)-p.b/2-.4);
       summary.laneGap=min(summary.laneGap,gap);
       issue(gap>.01,'通道',b.id,p.u,p.v,gap)
    }
    // Swept rectangle test includes vehicle overhang, so a centreline
    // near a charger, curb or a car is not sufficient to prove clearance.
    const pose={};
    for(const site of T10.stands104.filter(s=>s.e.end===e&&s.kind==='platform')){
       summary.berths++;
       for(let i=-620;i<=620;i++){
          T10.pose(site.loop,site.d+i*.1,pose);
          const u=e.side*(h?pose.x-e.x:pose.z-e.z),v=e.side*(h?pose.z-e.z:e.x-pose.x);
          if(u< -40)continue;
          const x=e.side*(h?pose.tx:pose.tz),z=e.side*(h?pose.tz:-pose.tx),f=abs(x),g=abs(z);
          const L=2.46,W=1.055;
          summary.poses++;
          for(const p of obstacles){
             const du=u-p.u,dv=v-p.v,l=p.a*.5,w=p.b*.5;
             const gap=max(abs(du)-l-L*f-W*g,abs(dv)-w-L*g-W*f,
                abs(du*x+dv*z)-L-l*f-w*g,abs(du*z-dv*x)-W-l*g-w*f);
             const key=p.kind==='vehicle'?'bodyGap':'staticGap';summary[key]=min(summary[key],gap);
             issue(gap>.012,'转弯扫掠',b.id,site.loop.band,p.kind,p.u,p.v,gap,u,v)
          }
       }
    }
 }
 issue(summary.courts===44&&summary.berths===132&&summary.charging>=88&&summary.seats===88,'全网覆盖');
 return {summary,failed}
})()
