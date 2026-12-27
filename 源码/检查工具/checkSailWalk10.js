(()=>{
 // World-space measurements on the original street reservation. The test
 // parks moving contacts only while sweeping the fixed public paths.
 const M=SailPromenade10,d=M.site,q=d.q,town=Traffic10.cities.find(t=>t.q===q),street=d.r,dw=town.doubleWay;
 const X=q.x,G=q.G,old={...P},saved={...state},failed=[],ids=new Set();
 const stats={walk:0,scooter:0,lanes:0,frames:0,vehicle:0,tyres:0,doors:0,visits:0,people:0,arms:0,actions:0,seats:0,awnings:0,signs:0,labels:0,observations:0,maxSpeed:0,spawns:0,route:0};
 const actors=['traffic','road','greenway','liner','coastRide','riverRide','guests','passRoad'],retained=actors.map(id=>partial9[id]);
 const r=v=>Number.isFinite(v)?+v.toFixed(4):String(v);
 function expect(ok,key,...extra){
    stats.observations++;
    if(!ok&&!ids.has(key)&&failed.length<32){ids.add(key);failed.push([key,...extra])}
    return ok
 }
 const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const pt=(u,z,y=G)=>({x:X+u,y,z});
 function follow(name,pts,mode=''){
    const p=pts[0],radius=mode?.378:.266;
    place(p.x,p.z,0,0,p.y);stopMotion();state.travel=mode;
    for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],n=Math.ceil(distance(a,b)/.126);
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let i=1;i<=n;i++){
          const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,h=a.y+(b.y-a.y)*i/n;
          const ok=traverseGround(x,z);
          stats[mode?'scooter':'walk']++;
          if(!ok||!grounded||abs(P.y-h)>.216||hypot(P.x-x,P.z-z)>.026){
             const w=solidAtFoot(x,z,supportAt(x,z,P.y,radius),radius,1.879,false);
             expect(false,name+(mode?'骑行':'步行'),r(x),r(z),r(h),r(P.y),w?.kind||w||null,w?.x,w?.z);break
          }
       }
    }
    state.travel='';stopMotion()
 }
 function both(name,pts,ride=false){
    for(let a of [pts,pts.slice().reverse()]){
       follow(name,a);if(ride)follow(name,a,'scooter')
    }
 }
 function still(p,radius=.39){
    const y=supportAt(p.x,p.z,p.y,radius);
    const w=solidAtFoot(p.x,p.z,y,radius,1.879,false);
    return !w&&abs(p.y-y)<.146&&headroom(p.x,p.z,y)>=y-.025
 }
 try{
    state.peer=null;state.nav='';state.boat=false;state.travel='';clearKeys();stopMotion();
    if(!d.lanes.length&&typeof Crowd10!=='undefined'){
       place(X,d.entry.z,0,0,G);state.started=true;Crowd10.update(state.time,.016)
    }
    for(let a of actors)if(partial9[a])partial9[a]=null;
    const m=q.slow10;
    expect(q.key==='sail'&&X===-3910&&q.z===668&&abs(street.a-417.42)<.12&&abs(street.b-897.3)<.12,'原中心和街界',street.a,street.b);
    expect(m.byRoad.get(street).length===7&&m.byRoad.get(street).every(s=>s.sail10&&!s.motor&&s.kind==='promenade'&&!s.service.length),'南北全段步行');
    const main=q.streets.find(r=>r.orientation&&!r.j);
    expect(m.segments.filter(s=>s.kind==='main').every(s=>s.road===main)&&m.byRoad.get(main).every(s=>s.motor&&s.driveWidth===12),'唯一东西贯通主路');
    expect(d.crossings.length===7&&d.crossings.filter(c=>c.motor).length===6,'横街与斑马线',d.crossings.length);
    for(let c of d.crossings){
       const h=q.streets.find(u=>u.orientation&&u.j===c.j);
       expect(h.cross===c.z&&(c.motor?c.marks.length===1&&c.signals.length===4:!c.marks.length),'路缘与标线 '+c.j);
       const lane=h.j?h.width*.5-2.08:7.31;
       for(let side of [-1,1]){
          both('横街 '+c.j+' '+side,[pt(-9.65,c.z+side*lane),pt(9.65,c.z+side*lane)]);
          if(c.motor)both('横向车行 '+c.j+' '+side,[pt(-10.2,c.z+side*1.876),pt(10.2,c.z+side*1.876)],true);
          stats.arms++
       }
    }
    // Check the actual streetKit10 triangles, not a duplicate survey table.
    // Include the old main road itself (j=0), all seven junctions and
    // both flanks of the wood deck. The full 20 m reservation is solid.
    const panels=[],floorCells=new Map();
    q.near.updateWorldMatrix(true,true);
    q.near.traverse(o=>{
       const g=o.geometry,zone=g?.attributes?.zone100;
       if(!zone||!o.isMesh||o.isInstancedMesh)return;
       const p=g.attributes.position,index=g.index,read=(j,t)=>t.fromBufferAttribute(p,index?index.getX(j):j).applyMatrix4(o.matrixWorld);
       const A=new V(),B=new V(),C=new V();
       for(let j=0;j<(index||p).count;j+=3){
          if(zone.getX(index?index.getX(j):j)!==-2)continue;
          read(j,A);read(j+1,B);read(j+2,C);
          if(min(A.x,B.x,C.x)>X+10||max(A.x,B.x,C.x)<X-10)continue;
          const u=B.x-A.x,v=B.z-A.z,w=C.x-A.x,r=C.z-A.z,det=u*r-v*w;
          if(abs(det)<1e-7)continue;
          const f={x:A.x,y:A.y,z:A.z,u,v,w,r,a:B.y-A.y,b:C.y-A.y,inv:1/det};
          for(let i=Math.floor(min(A.z,B.z,C.z)/6);i<=Math.floor(max(A.z,B.z,C.z)/6);i++){
             if(!floorCells.has(i))floorCells.set(i,[]);
             floorCells.get(i).push(f)
          }
          panels.push(f)
       }
    });
    stats.deckRays=0;stats.gradeRays=0;
    function surface(r0,x,z,h,original){
       let smallest=Infinity;
       for(let f of floorCells.get(Math.floor(z/6))||[]){
          const u=x-f.x,v=z-f.z,a=(u*f.r-f.w*v)*f.inv,b=(f.u*v-u*f.v)*f.inv;
          if(a<-.00008||b<-.00008||a+b>1.00008)continue;
          smallest=min(smallest,abs(f.y+f.a*a+f.b*b-h))
       }
       const at=surfaceAt(x,z,h+.097);
       expect(smallest<.042&&abs(at-h)<.063,'连续路基 '+(r0.orientation?'h':'v')+r0.j,r(x),r(z),r(smallest),r(at-h));
       stats.deckRays++;if(original)stats.gradeRays++
    }
    for(let z=street.a+.032;z<street.b-.01;z+=.477)for(let u of [-9.58,-7.31,-4.711,-1.72,0,1.72,4.711,7.31,9.58])
       surface(street,X+u,z,street.grade(z),false);
    for(let r0 of q.streets)if(r0.orientation){
       for(let x=r0.a+.321;x<r0.b-.17;x+=2.071)if(abs(x-X)<10){
          for(let u of [-1.72,0,1.72])surface(r0,x,r0.cross+u+r0.bend(x),r0.grade(x),true)
       }
    }
    expect(stats.deckRays>9000&&stats.gradeRays>=180&&panels.length>20,'路面覆盖',stats.deckRays,stats.gradeRays,panels.length);

    for(let u of [-7.31,-2.527,-1.42,0,1.42,2.527,7.31]){
       // The east walk crosses behind the pre-existing guide at x+8.236.
       // Reach its front and keep a measured 0.65 m clearance at the rear.
       const pinch=u===7.31?[pt(u,672.1),pt(6.311,675.8),pt(6.311,679.343),pt(u,682.1)]:[];
       both('临街纵线 '+u,[pt(u,street.a+.07),...pinch,pt(u,street.b-.075)],abs(u)<3);stats.lanes++
    }
    for(let b of q.buildings)if(b.street===street){
       const side=b.x<X?-1:1;
       for(let dz of [0,-.782,.782])both('沿街住宅 '+b.no,[pt(0,b.z+dz),pt(side*9.737,b.z+dz)]);
       stats.doors++
    }
    expect(stats.doors===6,'保留六处沿街铺面',stats.doors);
    for(let b of q.centres){
       const z=q.z+Math.sign(b.z-q.z)*7.23;
       both('中心入口 '+b.type,[pt(0,z),{x:b.x,y:G,z},b.entry]);stats.visits++
    }
    both('水园入口',[pt(0,q.ravine.z),q.ravine.entry]);stats.visits++;
    for(let s of d.art)if(s.index&&s.index.label.includes('沿街导览')){
       const wall=solidAtFoot(s.x,s.z,G+1.217,.112,.604,false);
       expect(wall?.kind==='sign','导览牌实体',s.x,s.z,wall?.kind);stats.signs++
    }
    for(let c of d.actions){
       const p={x:c.x,y:c.y,z:c.z};stats.actions++;
       expect(still(p,.294),'动作空间 '+c.label,r(c.x),r(c.z));
       expect(typeof c.fn==='function'&&c.range>1,'动作绑定',c.label)
    }
    for(let b of d.seats){
       const seat=solidAtFoot(b.x,b.z,b.y+.062,.114,.552,false);
       expect(seat?.kind==='bench','座凳碰撞',b.x,b.z,seat?.kind);stats.seats++
    }
    for(let a of d.awnings){
       for(let t of [.167,.5,.86]){
          const [x,y,z]=a.at(t,0);
          const h=Skins10.support(x,z,y+.24,.055,-100);
          expect(abs(h-y)<.116,'遮阳蓬实体',r(x),r(z),r(y),r(h));
          stats.awnings++
       }
    }
    for(let [i,l] of d.lanes.entries()){
       const n=max(1,Math.ceil(hypot(l.u-l.x,l.v-l.z)/.271));
       for(let j=0;j<=n;j++){
          const p={x:l.x+(l.u-l.x)*j/n,z:l.z+(l.v-l.z)*j/n,y:G};
          expect(still(p),'行人 '+i,r(p.x),r(p.z));stats.people++
       }
    }
    expect(d.lanes.length===16&&stats.people>2000,'行人路线覆盖',d.lanes.length,stats.people);
    expect(typeof Trips.shortcuts[M.id]==='function','街标导航');
    if(typeof warpSite==='function'){
       const one=warpSite(M.id,0);
       if(one)state.peer={...one,mode:'步行'};
       const two=warpSite(M.id,1);state.peer=null;
       expect(one&&two&&distance(one,two)>1.18&&still(one)&&still(two),'双人落点',one,two);
       stats.spawns=!!one+!!two
    }
    SlowStreets10.map(q,(line,width,col)=>{
       if(line.every(([x,z])=>abs(x-X)<.016)&&width===6.44&&col==='#e6ae7f')stats.labels++
    });
    expect(stats.labels===7,'地图七段',stats.labels);
    const ports=[...(retained[3]?.byTown.get('sail')||[])].map(a=>a.port).sort().join('');
    expect(ports==='EW','城际站与主路',ports);
    expect(dw.cross.cross===X+84&&dw.main.cross===q.z+74&&dw.stem.cars.length===6,'帆影南街支线',dw.cross.cross,dw.main.cross);
    expect(town.cars.length===51&&Traffic10.fleet.length===1098,'保留驾驶员',town.cars.length,Traffic10.fleet.length);
    const body={spec:Traffic10.types[4]};
    for(let l of town.loops){
       expect(l.legs.every(a=>a.road!==street),'禁止纵切',l.seed);stats.route++;
       for(let i=0;i<l.length;i+=.213){
          Traffic10.pose(l,i,body);stats.frames++;
          const {x,z,y,tx,tz}=body;
          if(l===dw.stem){
             stats.maxSpeed=max(stats.maxSpeed,body.limit);
             expect(abs(x-X-84)<3.24&&z>q.z+13.8&&z<q.z+136&&body.limit<=5.161,'支路短程限速',x,z,body.limit)
          }
          if(abs(x-X)>15)continue;
          const c=d.crossings.find(t=>t.motor&&abs(z-t.z)<t.lane);
          expect(c&&abs(tx)>.999&&abs(tz)<.013,'禁止驶入步行街',l.seed,x,z,tx,tz);stats.vehicle++;
          for(let u of [-2.88,2.88])for(let v of [-1.135,1.135]){
             const a=x+tx*u-tz*v,b=z+tz*u+tx*v;
             const w=solidAtFoot(a,b,y+.176,.096,2.514,false);
             expect(!w,'车身转角净空',l.seed,r(a),r(b),w?.kind||w,w?.x,w?.z);
             stats.tyres++
          }
       }
    }
    expect(stats.walk>47000&&stats.scooter>30000&&stats.actions>=16&&stats.vehicle>600&&stats.awnings>14,'覆盖不足');
    stats.maxSpeed=r(stats.maxSpeed)
 }finally{
    for(let j=0;j<actors.length;j++)if(retained[j])partial9[actors[j]]=retained[j];
    clearKeys();Object.assign(state,saved);place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return {summary:stats,failed}
})()
