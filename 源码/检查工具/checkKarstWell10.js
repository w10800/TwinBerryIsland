(()=>{
 // Inspect actual rendered buffers, not only portal collision boxes.
 // Each sky dome, its shaft and its individual gallery edges must be
 // topologically continuous, even where two visibility sections meet.
 const K=Karst10,failed=[],summary={wells:0,sections:0,rim:0,faces:0,paired:0,anchors:0,waterfalls:0,particles:0,impact:0,shoreEdges:0,portalArcs:0,curtains:0,gap:99,foamArcs:0,pictures:0,checks:0};
 const {abs,min,max,hypot,round,sin,cos}=Math;
 const check=(ok,...meta)=>{
    summary.checks++;if(!ok&&failed.length<16)failed.push(meta);return ok
 };
 const old={...P},mode=state.travel;
 const result=()=>({summary,failed});
 if(!check(!Trips.active&&!state.ride&&!state.joined&&!mode,'单人闲置状态'))return result();
 const id=(p,i)=>round(4096*p.getX(i))+','+round(4096*p.getY(i))+','+round(4096*p.getZ(i));
 const key=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 const copy=(p,i)=>new T.Vector3().fromBufferAttribute(p,i);
 function eachFace(g,fn){
    const p=g.attributes.position,idx=g.index.array;
    for(let i=0;i<idx.length;i+=3)fn(p,idx[i],idx[i+1],idx[i+2])
 }
 try{
    if(!check(Trips.play('karstEast'),'东埠登船'))return result();
    const s=Trips.active,world=K.graphics,R=K.route,{panels,wellSkins,sources}=world;
    if(!check(wellSkins?.length===4&&sources?.length===4,'地下河天井和瀑布数量'))return result();
    for(const w of wellSkins){
       summary.wells++;summary.rim+=w.rim.length;summary.sections+=w.owners.length;
       const incidence=new Map(),top=w.sky.geometry,rock=w.rock.geometry,n=w.anchor;
       const edge=(i,j)=>{const e=key(i,j);incidence.set(e,(incidence.get(e)||0)+1)};
       for(let g of [rock,top]){
          const pos=g.attributes.position;
          const labels=Array.from({length:pos.count},(_,i)=>id(pos,i));
          eachFace(g,(p,i,j,k)=>{
             const a=labels[i],b=labels[j],c=labels[k];
             edge(a,b);edge(b,c);edge(c,a);
             const v=copy(p,i),u=copy(p,j).sub(v),t=copy(p,k).sub(v);
             summary.faces++;check(u.cross(t).lengthSq()>1e-11,'退化面',w.d,i,j,k)
          })
       }
       const outer=new Set(),corners=new Set(),pos=rock.attributes.position;
       for(let i=0;i<n;i++)corners.add(id(pos,i));
       for(let i=0;i<n;i++)outer.add(key(id(pos,i),id(pos,(i+1)%n)));
       check(corners.size===n&&outer.size===n&&w.rim.length>=64,'天井外圈',w.d,n,w.rim.length);
       const match=new Map();
       for(const p of panels)if(w.owners.includes(p.g)){
          const g=p.modelled.geometry,limit=49*(Math.ceil((p.b-p.a)/1.672)+1);
          const labels=Array.from({length:limit},(_,j)=>id(g.attributes.position,j));
          eachFace(g,(_,i,j,k)=>{
             if(max(i,j,k)>=limit)return;
             const a=labels[i],b=labels[j],c=labels[k];
             if(corners.has(a)&&corners.has(b))match.set(key(a,b),(match.get(key(a,b))||0)+1);
             if(corners.has(b)&&corners.has(c))match.set(key(b,c),(match.get(key(b,c))||0)+1);
             if(corners.has(c)&&corners.has(a))match.set(key(c,a),(match.get(key(c,a))||0)+1)
          })
       }
       for(let [e,num]of incidence){
          if(outer.has(e)){
             check(num===1&&match.get(e)===1,'拱顶未缝合',w.d,e,num,match.get(e));summary.anchors++
          }else {
             check(num===2,'井壁接缝',w.d,e,num);summary.paired++
          }
       }
       // No long straight four-sided aperture can satisfy this profile.
       let corner=0;
       for(let i=0;i<w.rim.length;i++){
          const a=w.rim[i],b=w.rim[(i+1)%w.rim.length],c=w.rim[(i+2)%w.rim.length];
          const d1=new T.Vector2(b.x-a.x,b.z-a.z).normalize(),d2=new T.Vector2(c.x-b.x,c.z-b.z).normalize();
          if(d1.dot(d2)<.995)corner++;
          check(a.y>7.5&&abs(a.y-b.y)<4.62,'岩唇断面',w.d,a.y,b.y)
       }
       check(corner>8,'天井轮廓过直',w.d,corner)
    }
    for(let kit of world.drops10)if(kit.door){
       const g=kit.sheet.geometry,p=g.attributes.position,bank=kit.bank;
       const lane=j=>(bank.x-p.getX(j))*bank.dz+(p.getZ(j)-bank.z)*bank.dx;
       for(let i=0;i<p.count;i++){
          const t=g.attributes.uv.getY(i),move=(.146*t+.068)*abs(sin(t*Math.PI));
          summary.gap=min(summary.gap,abs(lane(i))-move)
       }
       let crossed=0;
       eachFace(g,(_,a,b,c)=>{if(lane(a)*lane(b)<=0||lane(c)*lane(a)<=0)crossed++});
       check(crossed===0,'水帘横切航道',kit.d,crossed);summary.curtains++;
       const a=kit.arcs?.geometry,f=kit.outwash?.geometry;
       check(a?.attributes.liftK.count>=800&&f?.attributes.position.count>=300,'门口碎浪',kit.d);
       summary.portalArcs+=(a?.attributes.liftK.count||0)/10;
    }
    check(summary.curtains===4&&summary.gap>2.14,'水帘动态净空',summary.curtains,summary.gap);
    for(let [i,x]of world.exterior.entries()){
       const p=i?panels.at(-1):panels[0],n=Math.ceil((p.b-p.a)/1.672);
       const shell=p.modelled.geometry.attributes.position;
       const agree=(a,j,b,h)=>{
          const e=copy(a,j).distanceTo(copy(b,h));
          check(e<.0002,'洞门接缝',i,j,h,e);summary.shoreEdges++
       };
       const arc=x.arch.geometry.attributes.position,bed=x.bed.geometry.attributes.position;
       for(let j=0;j<=48;j++)agree(shell,j+(i?49*n:0),arc,j);
       for(let j=0;j<=14;j++)agree(shell,49*(n+1)+j+(i?15*n:0),bed,j);
       const water=p.sheet.geometry.attributes.position,out=x.sheet.geometry.attributes.position;
       for(let j=0;j<=24;j++)agree(water,j+(i?0:water.count-25),out,j+out.count-25);
       check(x.jetty?.children.length&&x.horizon?.geometry?.type==='SphereGeometry','回望外埠',x.d)
    }
    for(let [i,f]of sources.entries()){
       const pos=f.sheet.geometry.attributes.position,vel=f.spray.geometry.attributes.velocityK,cycles=f.spray.geometry.attributes.cycleK;
       const counts=[0,0,0],basin=world.pools[i];
       const uv=f.sheet.geometry.attributes.uv;
       for(let j=0;j<pos.count;j++){
          if(uv.getY(j)!==1||j>43+26*44)continue;
          const u=uv.getX(j),t=f.span*(u-.5);
          const delta=basin.y+basin.w*(.268*sin(.897*t)+.119*cos(1.763*t));
          const wet=R.point(basin.x+t,delta,-.114),err=copy(pos,j).distanceTo(wet);
          check(err<.0018,'落水线',i,j,err);summary.impact++
       }
       for(let j=0;j<cycles.count;j++){
          const mode=cycles.getZ(j),life=cycles.getY(j);
          counts[mode]++;
          if(mode===0)check(abs(life*9.81-2*vel.getY(j))<.0015,'水滴抛物线',i,j);
          summary.particles++
       }
       check(counts[0]>=420&&counts[1]>=65&&counts[2]>=24,'喷雾层',i,counts);
       check(f.rock.geometry.attributes.position.count>400,'瀑肩缺失',i);
       const motion=f.arcs.geometry.attributes.liftK,queue=f.arcs.geometry.attributes.dropK;
       check(motion&&queue.count===motion.count&&motion.count>700,'飞溅分层',i);
       for(let j=0;j<motion.count;j+=10){
          check(abs(2*motion.getY(j)-9.81*queue.getX(j))<.0017,'束流轨迹',i,j);
          summary.foamArcs++
       }
       summary.waterfalls++
    }
    for(let w of wellSkins){
       Object.assign(s,{mode:1,gear:2,hold:1,speed:0,d:w.d});
       for(let j of [0,1,2])for(let k of [-1,1]){
          Object.assign(s,{view:j,follow:+(j===1),prow:+(j===2),pan:k>0?.02:3.141,tilt:.716});
          s.tick(0);s.lens();s.cast(state.time);
          const p=cam.position,v=R.point(w.d);
          check(Number.isFinite(p.x+p.y+p.z)&&p.y>.864&&p.y<3.192&&hypot(p.x-v.x,p.z-v.z)<6.06&&s.blend>.999,
             '镜头',w.d,j,k,p.toArray());
          summary.pictures++
       }
    }
 }finally{
    if(Trips.active)Trips.leave(true);
    place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return result()
})()
