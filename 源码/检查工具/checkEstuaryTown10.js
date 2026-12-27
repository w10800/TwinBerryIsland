(()=>{
 // Run after buildings, the last garden tree and collision sheets are installed.
 // Temporarily park moving traffic; no street, sign, lamp or tree is hidden.
 const A=EstuaryTown10,B=A.bank,old={...P},save={...state},fail=[],errors={},badges={},stats={};
 const moving=['traffic','road','guests','greenway','liner','coastRide','riverRide'],kept=moving.map(k=>partial9[k]);
 const {min,max,abs,floor,ceil,hypot}=Math,round=x=>Number.isFinite(x)?+x.toFixed(4):String(x);
 let walk=0,rides=0,samples=0,pads=0,doors=0,arcs=0,clear=0,trees=0,roofs=0,tiers=0;
 const test=(ok,key,...detail)=>{
    samples++;
    if(ok)return true;
    errors[key]=(errors[key]||0)+1;
    if(!badges[key])badges[key]=detail;
    if(fail.length<26)fail.push([key,...detail]);
    return false
 };
 const metric=(key,n,p)=>{if(!stats[key]||stats[key].v<n)stats[key]={v:round(n),p}};
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 function go(label,pts,mode=''){
    const head=pts[0],bike=mode==='scooter',k=bike?.378:.266;
    place(head.x,head.z,0,0,head.y);state.travel=mode;
    let clean=true;
    for(let i=1;i<pts.length;i++){
       const a=pts[i-1],b=pts[i],length=dist(a,b),n=ceil(length/(bike?.171:.143));
       P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
       for(let j=1;j<=n;j++){
          const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;
          const was=P.y,ok=traverseGround(x,z);
          if(bike)rides++;else walk++;
          const diff=abs(P.y-y);
          if(!ok||!grounded||diff>.263){
             const h=supportAt(x,z,P.y,k),w=solidAtFoot(x,z,h,k,bike?1.99:1.822,false);
             if(clean)test(false,label+(bike?'骑行':'步行'),ok,i,round(x),round(z),round(y),round(P.y),round(h),round(groundY(x,z)),w?.kind||w,w?.x,w?.z);
             clean=false;place(x,z,P.yaw,0,y);state.travel=mode
          }else{
             clean=true;metric('rise',abs(P.y-was),[label,round(x),round(z)]);
             metric('offset',diff,[label,round(x),round(z)])
          }
       }
    }
    state.travel='';stopMotion()
 }
 const line=(name,pts,scooter=true)=>{
    for(const p of [pts,pts.slice().reverse()]){go(name,p);if(scooter)go(name,p,'scooter')}
 };
 try{
    clearKeys();stopMotion();state.peer=null;state.boat=false;state.travel='';
    for(let id of moving)if(partial9[id])partial9[id]=null;
    test(A.lots.length===8&&A.links.length===9&&A.ramps.length===2,'规模',A.lots.length,A.links.length);
    for(let p of A.junctions){
       test(p.kind==='through'&&p.r.grade(p.z)===A.q.G,'连街',p.x,p.kind,p.r.grade(p.z));
       test(A.q.slow10?.byRoad.get(p.r)?.[0]?.motor,'旧路口车道',p.x,A.q.slow10?.byRoad.get(p.r)?.[0]?.kind)
    }
    for(let [i,b]of A.lots.entries()){
       const p=b.entry;
       test(dist(p,b.at(0,0,b.d*.5))<.001&&dist(b.axis,B.center(b.axis.x,true))<.027,'入口轴线',b.id,p.x,p.z);
       for(let u=-.5;u<=.501;u+=1/14)for(let v=-.5;v<=.501;v+=1/11){
          const o=b.at(b.w*u,0,b.d*v),d=o.y-groundY(o.x,o.z);
          pads++;
          test(d>.105&&d<.49,'场坪',b.id,round(o.x),round(o.z),round(d));
          test(A.reserved(o.x,o.z,.08),'树木避让',b.id,round(o.x),round(o.z))
       }
       for(let u of [-1.32,0,1.32]){
          const p=b.at(u,0,b.d*.5+.14),h=supportAt(p.x,p.z,p.y);
          const w=solidAtFoot(p.x,p.z,h,.269,1.823,false);
          test(abs(h-p.y)<.179&&!w,'入口净空',b.id,u,round(h),w?.kind||w,w?.x,w?.z);doors++
       }
    }
    for(let [i,r]of A.roads.entries())line(r.name,r.pts,!['stairs','door'].includes(r.style));
    for(let l of A.links)line('联络'+l.id,l.pts,false);
    for(let k of [-1,1]){
       const pts=A.carriage.map(p=>({x:p.x+p.nx*k*p.a*.5,y:p.y,z:p.z+p.nz*k*p.a*.5}));
       line('车道'+k,pts);arcs+=pts.length;
       const old=A.q.G;
       for(let r of A.junctions){
          const pts=[];
          for(let z=-869;z>=r.z;z-=1.2)pts.push({x:r.x+r.r.bend(z)+k*1.252,y:r.r.grade(z),z});
          pts.push({x:r.x+k*1.252,y:old,z:r.z});line('旧街'+r.x+' '+k,pts)
       }
    }
    for(let r of A.ramps){
       for(let j=1;j<r.path.length;j++){
          const a=r.path[j-1],b=r.path[j],g=abs(a.y-b.y)/dist(a,b);
          metric('ramp',g,[r.a,j]);test(g<.078,'花坡坡度',r.a,j,g)
       }
    }
    for(let p of B.rows){
       const gap=p.lz-B.LW-Province.pearl10.at(p.x).s;
       test(gap>10.1,'保留江岸',p.x,gap);
       for(let [d,z,y]of [[B.UW,p.uz,p.uy],[B.LW,p.lz,p.ly],...(p.ramp?[[A.U,p.rz,p.ry]]:[])]){
          for(let o of [-.996,0,.996]){
             const g=y-groundY(p.x,z+o*d);clear++;
             test(g>.012,'地面穿入',round(p.x),round(z+o*d),round(y),round(g))
          }
       }
    }
    for(let p of A.carriage){
       for(let k of [-6.51,-3.41,-1.38,0,1.38,3.41,6.51]){
          const x=p.x+p.nx*k,z=p.z+p.nz*k,g=p.y-groundY(x,z);clear++;
          test(g>.012,'车行地面穿入',round(x),round(z),round(g));
          if(abs(k)>4)continue;
          const w=solidAtFoot(x,z,p.y+.033,.41,3.839,false);
          test(!w,'车身净空',round(x),round(z),round(p.y),w?.kind||w,w?.x,w?.z)
       }
    }
    for(const p of A.trees){
       const h=supportAt(p.x,p.z,p.y+.022),y=groundY(p.x,p.z);
       test(abs(p.y-h)<.247||abs(y-p.y)<.165,'树根贴地',round(p.x),round(p.z),round(p.y),round(h),round(y));
       test(A.reserved(p.x,p.z,.33),'种植避让',round(p.x),round(p.z));trees++
    }
    // The old north guardrail is continuous except at the two real
    // cassette bays replaced by the path. Probe both sides of that joint.
    const w=A.garden;
    if(test(w&&w.woods.length>30,'西林径')){
       const edge=(p,u)=>[p.x,p.y,p.z].map((v,i)=>v+abs(u)*(p[u<0?'e0':'e1'][i]-v));
       for(let j=1;j<w.woods.length;j++)for(let u of [-1,-.66,-.38,0,.38,.66,1]){
          const a=edge(w.woods[j-1],u),b=edge(w.woods[j],u),s=abs(a[1]-b[1])/hypot(a[0]-b[0],a[2]-b[2]);
          metric('groveRise',s,[u,j]);test(s<.047,'西林径坡度',u,j,s);
          for(let i=0;i<8;i++){
             const [x,y,z]=a.map((v,k)=>v+(b[k]-v)*i/8),h=supportAt(x,z,y,.378);
             const gap=y-groundY(x,z);clear++;
             test(gap>.028&&abs(y-h)<.055,'西林径路面',round(x),round(z),round(y),round(h),round(gap));
             if(abs(u)>.9)continue;
             const b0=solidAtFoot(x,z,h,.378,1.99,false);
             test(!b0,'西林径净空',round(x),round(z),u,b0?.kind||b0,b0?.x,b0?.z)
          }
       }
       const a=gradePearlBanks10.current.connector;
       for(let j of [-2,-1,0,1])for(let e of [-1,1]){
          const p=a[w.tap+j],q=a[w.tap+j+1],f=(p,k,g)=>(p[k]+e*3.081*p[g]);
          const x=(f(p,'x','nx')+f(q,'x','nx'))*.5,z=(f(p,'z','nz')+f(q,'z','nz'))*.5;
          const rail=(walls.get(locKey(x,z))||blank).some(t=>t.kind==='rail'&&hit(t,x,z,.084));
          test(rail===(e<0||j===-2||j===1),'榕湾桥接头',j,e,rail,round(x),round(z))
       }
    }
    for(let p of A.lights){
       const b=(walls.get(locKey(p.x,p.z))||blank).find(t=>
         t.bottom<p.y+p.h&&t.top>p.y+.13&&hit(t,p.x,p.z,.082)&&hypot(t.x-p.x,t.z-p.z)>.011);
       test(!b,'灯杆净空',round(p.x),round(p.z),b?.kind,b?.x,b?.z)
    }
    for(let p of A.trees)if(p.r){
       const b=(walls.get(locKey(p.x,p.z))||blank).find(t=>
         t.kind==='bench'&&t.bottom<p.y+.679&&t.top>p.y+.048&&hit(t,p.x,p.z,p.r+.021));
       test(!b,'种植池与木坐凳',round(p.x),round(p.z),p.r,b?.x,b?.z)
    }
    if(typeof QuayPlant10!=='undefined'&&QuayPlant10.foliage){
       test(A.cuttings>1052&&A.rooms.length>=12,'花境与前场',A.cuttings,A.rooms.length)
    }

    if(test(A.returns?.length>=12,'东西回坡')){
       for(let [i,pts]of A.returns.entries()){
          line('岸坡接缝 '+i,pts,false);
          for(const a of pts){
             const y=groundY(a.x,a.z),h=surfaceAt(a.x,a.z,a.y+.42);
             const low=solidAtFoot(a.x,a.z,y+.013,.226,1.822,false);
             test(h-y<1.826||!!low,'可钻入坡下',i,round(a.x),round(a.z),round(y),round(h))
          }
       }
    }
    for(let p of A.views){
       const x=p.x,z=p.z+.818;
       const w=solidAtFoot(x,z,p.y,.267,1.822,false);
       test(!w&&abs(supportAt(x,z,p.y)-p.y)<.03,'观景净空',x,z,w?.kind||w)
    }
    for(let p of A.seats){
       const x=p.x,z=p.z-.918;
       const w=solidAtFoot(x,z,p.y,.267,1.822,false),h=surfaceAt(x,z,p.y+12);
       test(!w&&abs(supportAt(x,z,p.y)-p.y)<.033,'座席净空',x,z,w?.kind||w);
       test(h-p.y>2.98&&h-p.y<5.192,'顶棚实体',x,z,h);roofs++
    }
    for(const part of A.root.children)if(part.name.includes('岸线')){test(part.children.length>0,'空远景',part.name);tiers++}
    test(tiers>=5,'分区',tiers);
 }finally{
    for(let j=0;j<moving.length;j++)if(kept[j])partial9[moving[j]]=kept[j];
    clearKeys();Object.assign(state,save);place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return {failed:fail,errors,badges,stats,walk,rides,samples,pads,doors,arcs,clear,trees,roofs,tiers}
})()
