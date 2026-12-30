(()=>{
 // Run in an idle, offline test session. The grid indexes both actual
 // LODs of the curved wall, never the unwarped Blender template.
 const K=Karst10,R=K.route,G=Grotto10,old={...P},prior={time:state.time,seat:state.seat};
 const failed=[],results={failed,sites:Cave104.sites(),routes:[],triangles:0,abnormalFaces:0,
    meshCount:0,medals:[],rootCount:0,roots:[],hullVertices:0,deckSamples:0,normalZero:0};
 const check=(v,...info)=>{if(!v&&failed.length<24)failed.push(info)};
 if(Trips.active||state.ride||state.joined||state.travel)return {failed:['offline idle session required']};
 const reset=()=>{if(Trips.active)Trips.leave(true);Object.assign(state,prior);place(old.x,old.z,old.yaw,old.pitch,old.y)};
 const grid=new Map(),key=(i,j)=>i*4096+j,scale=4;
 const fl=Math.floor,pt=new V(),test=new T.Triangle(),best=new V();
 const finite=g=>Object.values(g.attributes).every(a=>a.count===g.attributes.position.count&&a.array.every(Number.isFinite));
 function inspect(g,label,add=true){
    const pos=g.attributes.position,idx=g.index.array;
    check(finite(g)&&idx.every(i=>i<pos.count),'buffer',label);
    const formed=!!g.userData.forms104;
    if(formed){
      const n=g.attributes.normal,uv=g.attributes.uv;
      for(let i=0;i<pos.count;i++)if(n.getX(i)**2+n.getY(i)**2+n.getZ(i)**2<.15)results.normalZero++;
      check(uv?.normalized&&uv.itemSize===2,'UV',label)
    }
    results.triangles+=idx.length/3;results.meshCount++;
    for(let k=0;k<idx.length;k+=3){
      const a=idx[k],b=idx[k+1],c=idx[k+2];
      const A=test.a.fromBufferAttribute(pos,a),B=test.b.fromBufferAttribute(pos,b),C=test.c.fromBufferAttribute(pos,c);
      if(formed&&test.getArea()<1e-10)results.abnormalFaces++;
      const low=min(A.y,B.y,C.y),high=max(A.y,B.y,C.y);
      if(!add||low>7.4||high< -3.39)continue;
      const x0=min(A.x,B.x,C.x),x1=max(A.x,B.x,C.x),z0=min(A.z,B.z,C.z),z1=max(A.z,B.z,C.z);
      const row={pos,a,b,c,low,high,x0,x1,z0,z1};
      for(let i=fl(x0/scale);i<=fl(x1/scale);i++)for(let j=fl(z0/scale);j<=fl(z1/scale);j++){
          const id=key(i,j);
          if(!grid.has(id))grid.set(id,[]);
          grid.get(id).push(row)
      }
    }
 }
 // Return distance to the nearest triangle in the search ball. As the
 // sweep proceeds we can safely use smaller balls for the same minimum.
 function distance(v,r){
    let d=r*r;
    for(let i=fl((v.x-r)/scale);i<=fl((v.x+r)/scale);i++)for(let j=fl((v.z-r)/scale);j<=fl((v.z+r)/scale);j++){
       const set=grid.get(key(i,j));if(!set)continue;
       for(const f of set){
          const dx=max(0,f.x0-v.x,v.x-f.x1),dy=max(0,f.low-v.y,v.y-f.high),dz=max(0,f.z0-v.z,v.z-f.z1);
          if(dx*dx+dy*dy+dz*dz>=d)continue;
          test.a.fromBufferAttribute(f.pos,f.a);test.b.fromBufferAttribute(f.pos,f.b);test.c.fromBufferAttribute(f.pos,f.c);
          test.closestPointToPoint(v,best);
          d=min(d,v.distanceToSquared(best))
       }
    }
    return sqrt(d)
 }
 try{
    for(const s of results.sites)check(Number.isFinite(s.x+s.y+s.z+s.yaw+s.pitch),'entry',s.id);
    Trips.play('karstEast');
    const world=K.graphics;
    for(const r of world.panels){
      inspect(r.modelled.geometry,r.a);
      if(!r.formation)continue;
      const f=r.formation;f.select(true);
      inspect(f.far,'far '+r.a);inspect(f.near,'near '+r.a);
    }
    for(const {arch,bed}of world.exterior){inspect(arch.geometry,'return');inspect(bed.geometry,'sill')}
    for(const {rock}of world.sources)inspect(rock.geometry,'waterfall');
    for(const {shore}of K.portals)shore.traverse(o=>{if(o.name==='不规则岩拱与洞门')inspect(o.geometry,'portal')});
    // Resolve the dark aperture under each true shaft separately. These
    // vertical tests are independent of the transverse clearance sweep.
    const roots=new T.Raycaster(),side=new V(),p=new V();
    for(const r of world.panels){
      if(!r.formation)continue;
      const g=r.formation.near,pos=g.attributes.position,starts=new Set(g.userData.attachments104);
      for(const [name,lo,hi,d]of g.userData.forms104){
        if(!['veil','crest','drip'].includes(name))continue;
        const s=R.section(d),wall=name==='veil',sign=wall?Math.sign((s.x-pos.getX(lo))*s.dz+(pos.getZ(lo)-s.z)*s.dx):0;
        const nodes=world.panels.filter(a=>a.a<d+10&&a.b>d-10).map(a=>a.modelled).concat(world.wellSkins.map(w=>w.rock));
        let n=0,embedded=0;
        for(let j=lo;j<hi;j++){
           if(!starts.has(j))continue;
           p.fromBufferAttribute(pos,j);
           if(wall){
              const axis=R.section(d+(p.x-s.x)*s.dx+(p.z-s.z)*s.dz);
              side.set(-axis.dz*sign,0,axis.dx*sign);
              roots.set(new V(axis.x,p.y,axis.z),side)
           }else roots.set(new V(p.x,0,p.z),side.set(0,1,0));
           const touch=roots.intersectObjects(nodes,false)[0];
           n++;
           if(touch&&touch.distance<=p.distanceTo(roots.ray.origin)+.015){embedded++;continue}
           // A buried shoulder can be outside the vertical silhouette.
           let t=d;
           for(let k=0;k<5;k++){const v=R.section(t);t+=(p.x-v.x)*v.dx+(p.z-v.z)*v.dz}
           const foot=R.point(t,0,1.4);
           roots.set(foot,side.copy(p).sub(foot).normalize());
           const meet=roots.intersectObjects(nodes,false)[0];
           if(meet&&meet.distance<=p.distanceTo(foot)+.015)embedded++
        }
        results.rootCount+=n;
        results.roots.push([name,d,n,embedded]);
        check(n>0&&embedded===n,'missing attachment',name,d,n,embedded)
      }
    }
    const hull=[];
    for(let k=-4;k<=4;k++)hull.push([0,.29,k*.813,1.51,'hull']);
    for(const o of K.boat.children)if(o.isMesh){
       const p=o.geometry.attributes.position;
       for(let i=0;i<p.count;i++){
          const v=pt.fromBufferAttribute(p,i);results.hullVertices++;
          check(hull.some(([x,y,z,r])=>(v.x-x)**2+(v.y-y)**2+(v.z-z)**2<=r*r),'hull envelope',i)
       }
    }
    // Cabin covers two seats and 2.27 m above the still-water line.
    const body=[...hull,[0,1.18,.112,1.487,'people'],[0,.943,2.64,.475,'bow'],[0,.873,-2.833,.475,'stern']];
    Trips.leave(true);
    for(const from of [0,1]){
       const s=K.start(from),log={from,steps:0,substeps:0,speed:K.gears.at(-1),minima:{}};
       results.routes.push(log);
       let d=0;
       function scan(type,p,r){
          const prev=log.minima[type]?.gap??(4.061-r);
          const gap=distance(p,prev+r)-r;
          if(gap<prev-1e-7||!log.minima[type])log.minima[type]={gap,d};
          check(gap>.025,'clearance',type,d,gap)
       }
       function pose(u,sub=false){
          d=u;
          if(sub)log.substeps++;else log.steps++;
          state.time=17+d/log.speed;
          Object.assign(s,{mode:1,d:from?R.length-d:d,gear:4,hold:0,speed:log.speed,view:0,pan:0,tilt:0,follow:0,prow:0});
          s.tick(0);
          for(const [x,y,z,r,key]of body){
            pt.set(x,y,z).applyQuaternion(K.boat.quaternion).add(K.boat.position);
            scan(key,pt,r)
          }
          for(const [view,pan,tilt]of [[0,0,0],[2,0,0],[1,-3.14,1.14],[1,3.14,-1.14]]){
             Object.assign(s,{view,pan,tilt,follow:+(view===1),prow:+(view===2)});s.lens();
             scan(['seat','follow','prow'][view],cam.position,.155)
          }
       }
       const count=Math.ceil(R.length/.48);
       for(let j=0;j<=count;j++)pose(R.length*j/count);
       for(const m of Object.values(log.minima))for(let j=-22;j<=22;j++)pose(clamp(m.d+j*.08,0,R.length),true);
       Trips.leave(true)
    }
    for(const {batch}of G.minerals104)for(const g of [batch.near,batch.far])inspect(g,'grotto',false);
    for(const stop of K.stops)for(const k of [-1,1]){
       const a=stop.at(0,0,k*.26);
       place(a.x,a.z,stop.yaw,0,stop.y);
       for(let j=0;j<=84;j++){
         const b=stop.at(-1.544*j/84,0,k*.26);
         check(traverseGround(b.x,b.z,P.y),'landing gate',stop.id,k,j);
         riseAndFall(.01);results.deckSamples++
       }
    }
    const session=River.start(0),kit=River.graphics;
    for(let i=0;i<3;i++){
       const m=River.marks[i];session.d=m.d-3.352;session.v=0;
       session.tick(0,{h:0,v:0});
       const eye=kit.eye.position,target=m.pos,delta=target.clone().sub(eye);
       const ray=new T.Raycaster(eye,delta.clone().normalize(),0,delta.length()-.1);
       for(let q of [false,true]){
          kit.ledges.select(q);
          const hit=ray.intersectObject(kit.ledges.obj,false);
          check(!hit.length,'blocked medal',i,q)
       }
       Trips.press('KeyE');
       for(let j=0;j<85;j++)session.tick(.02,{h:0,v:0});
       results.medals.push(session.mark);
       check(session.mark&(1<<i),'unlit medal',i,session.mark)
    }
    session.d=62.12;session.v=0;
    for(let j=0;j<110;j++)session.tick(.021,{h:0,v:0});
    check(session.mode===1&&session.open>.999,'shutter',session.mode,session.open);
    for(const g of [kit.ledges.far,kit.ledges.near])inspect(g,'lantern',false);
    check(results.abnormalFaces===0&&results.normalZero===0,'collapsed faces or normals',results.abnormalFaces,results.normalZero)
 }finally{reset()}
 return results
})()
