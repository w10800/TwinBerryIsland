// Run on an idle offline visitor after the 10.3 podium suites. This test
// never drives the economy or saves. It exercises actual player collision.
(()=>{
 const U=PodiumOffices104,old={...P},held=state.peer,failed=[],format=x=>+x.toFixed(4);
 const result={addresses:0,lifts:0,paths:0,samples:0,offices:0,actions:0,rooms:0,companies:[],failed};
 if(Trips.active||state.travel||state.modal||state.ride||state.joined)throw Error('请在离线步行状态复核');
 const check=(c,...a)=>{if(!c&&failed.length<30)failed.push(a);return c};
 const ok=p=>!solidAtFoot(p.x,p.z,p.y,.267,1.822,false)&&abs(supportAt(p.x,p.z,p.y)-p.y)<.032;
 function walk(id,pts){
   const first=pts[0];place(first.x,first.z,0,0,first.y);
   if(!check(ok(P),id,'起步'))return;
   for(let i=1;i<pts.length;i++){
     const a=pts[i-1],b=pts[i],n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.177);
     for(let j=1;j<=n;j++){
       const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
       const moved=traverseGround(x,z);riseAndFall(.0167);result.samples++;
       if(!moved||hypot(x-P.x,z-P.z)>.012||!ok(P)){
         const hit=solidAtFoot(x,z,P.y,.267,bodyHeight,false);
         check(false,id,i,'受阻',format(x),format(z),hit?.kind||hit);return
       }
     }
     if(!check(abs(P.y-b.y)<.021,id,'层差'))return
   }
   result.paths++
 }
 try{
   state.peer=null;
   const ids=new Set();
   for(const row of U.directory()){
    check(!ids.has(row.id)&&!!row.name&&row.name.length>1&&ok(row.stop),row.id,'导览');
    ids.add(row.id);result.addresses++
   }
   const A=U.arrivals();
   for(const a of A)check(ok(a),a.id,'梯厅');
   for(const site of CitySquares10.extensions.filter(s=>s.type==='podium')){
     for(const a of site.actions){check(ok(a),site.id,a.label,'动作脚点');result.actions++}
     const {levels,towers,bridgeZ,bridge}=site.info;
     const points=(ax,y,pairs)=>pairs.map(([u,z])=>site.at(ax+u,y,z));
     const path=(id,x,y,pairs)=>{const pts=points(x,y,pairs);walk(id,pts);walk(id+' 返',pts.reverse())};
     for(let t of towers){
       result.companies.push(t.tenant);
       check(t.open.length===t.n&&t.stops.length===t.n&&t.labels.length===t.n,t.id,'漏层');
       for(let i=0;i<t.n;i++){
         const id=site.id+' '+t.id+(i+1)+'F';
         check(t.open[i]===i&&ok(t.stops[i]),id,'落脚');
         const stop=t.stops[i],peer=safeSite(stop.x,stop.z,stop.y,false,1.045,stop);
         check(!!peer&&ok(peer)&&hypot(peer.x-stop.x,peer.z-stop.z)>1.19,id,'双人到站');
         path(id,t.x,levels[i],[[0,-2.377],[0,-1.187]]);result.lifts++;
         const r=t.offices[i];if(!r)continue;
         result.offices++;
         const h=r.hand,door=.947+.301*(r.index%3);
         check(r.dept&&r.business.name===t.tenant&&ok(r.address),id,'公司铭牌');
         const rooms=[
           [[0,4.18]],[[0,door],[-h*2.253,door],[-h*2.253,3.421],[-h*4.457,3.421]],
           [[3.614*-h,-2.377],[3.614*-h,-5.817]],
           [[6.107*-h,-2.377],[6.107*-h,-5.554]],
           [[4.189*h,-2.377],[4.189*h,-5.824]],
           r.layout===1?[[h*4.718,-2.377],[h*4.718,1.446]]:[[h*2.067,-2.377],[h*2.067,1.746],[h*4.718,1.746]],
           [[0,2.841],[h*1.819,2.841],[h*1.819,5.91],[h*4.376,5.91]],
           [[0,4.817],[-h*1.776,4.817],[-h*1.776,6.872],[-h*4.519,6.872]]
         ];
         for(let j=0;j<rooms.length;j++){
           path(id+'/'+j,t.x,r.y,[[0,-2.377],...rooms[j]]);result.rooms++
         }
       }
       const Z=t.z,top=levels[t.n-1],y=levels[bridge-1],s=t.s;
       path('露台艺术',t.x,top,[[0,-2.377],[0,Z+2.644],[-s*5.076,Z+2.644]]);
       path('露台餐桌',t.x,top,[[0,-2.377],[s*4.256,-2.377],[s*4.256,Z-4.499]]);
       path('望远镜',t.x,top,[[0,-2.377],[0,Z+6.598],[-s*2.723,Z+6.598]]);
       path('临窗餐桌',t.x,y,[[0,-2.377],[0,bridgeZ],[0,3.395],[-s*4.806,3.395]]);
       path('出餐台',t.x,y,[[0,-2.377],[-s*4.431,-2.377],[-s*4.431,-3.904]]);
       path('备餐间',t.x,y,[[0,-2.377],[-s*7.04,-2.377],[-s*7.04,-6.34],[-s*4.431,-6.34]])
     }
     const [a,b]=towers,high=levels[bridge-1];
     for(let z of [bridgeZ,bridgeZ-.631,bridgeZ+.631])path('双向连廊',0,high,[[a.x,-2.377],[a.x,z],[b.x,z],[b.x,-2.377]])
   }
   check(result.offices===119&&result.lifts===183&&ids.size===183&&A.length===8,'覆盖');
 }finally{place(old.x,old.z,old.yaw,old.pitch,old.y);state.peer=held}
 return result
})()
