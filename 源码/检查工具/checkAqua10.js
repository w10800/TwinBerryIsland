(()=>{
 // In-game closure, offline with automatic frames paused. Save no photo.
 const site=ShoreVenues10.byId.get('pearlAquarium10'),{tanks:t,fauna:f}=site.info;
 const out={failed:[],rays:0,anchored:0,clear:0,upper:[],fishRays:0,jet:0,descents:0};
 const ok=(v,...d)=>{if(!v&&out.failed.length<25)out.failed.push(d)};
 if(Trips.active||state.joined||state.ride||state.travel||state.modal||state.airborne||state.boat)return JSON.stringify({...out,failed:['start in idle offline game']});
 const old={...state},before={...P},mute=sound.enabled,at=site.at,base=at(0,0,0);
 const controls={...flight};
 try{
  sound.enabled=false;state.started=true;state.peer=null;clearKeys();
  const glass=[],caps=[],covers=[];
  site.root.updateMatrixWorld(true);
  site.root.traverse(o=>{
   if(o.material===t.materials.water)glass.push(o);
   if(o.material===t.materials.surface)caps.push(o);
   if(o.material===t.materials.acrylic)covers.push(o)
  });
  ok(glass.length===1&&caps.length===1&&covers.length===1,'batches');
  const ray=new T.Raycaster(),V3=T.Vector3;
  const range=(from,to,list,limit=60)=>{
   ray.set(from,to.clone().sub(from).normalize());ray.near=.0001;ray.far=limit;
   return ray.intersectObjects(list,false)[0]?.distance??Infinity
  };
  const coverage=a=>a.path.z===0&&Math.abs(a.p.z)<t.bore&&a.p.y>6.44;
  ok(t.dimensions.level-t.dimensions.crown>5.45,'headwater');
  for(let s of [-1,1]){
   for(let j=0;j<26;j++)for(let n=0;n<25;n++){
    const x=(6.457+j)*s,a=(n+.17)/25*Math.PI-Math.PI/2;
    const p=at(x,1.84,0),q=at(x,1.84+Math.cos(a),Math.sin(a));
    const v=range(p,q,covers);out.rays++;
    ok(Math.abs(v-4.516)<.0011,'dry sleeve',x,a,v);
    const pt=p.clone().addScaledVector(q.clone().sub(p),4.536);
    ok(!!solidAtFoot(pt.x,pt.z,pt.y,.002,.011,false),'wet-side seal',x,a);out.clear++;
   }
   for(let u of t.bands){
    const x=u*s;
    for(let side of [-1,1]){
     const p=at(x,.84,side*4.438);
     ok(!!solidAtFoot(p.x,p.z,p.y-.102,.112,.301,false),'bearing',u);
     out.anchored++
    }
    for(let z of [-3.44,0,3.44]){
     const p=at(x,2.209,z);
     ok(Flight10.fit(p.x,p.y,p.z),'headroom',x,z);out.jet++;
    }
   }
   const stats={s,min:999,max:0,frames:0,mean:0,centre:0};
   for(let j=0;j<432;j++){
    f.update(.5*j);
    const upper=f.animals.filter(an=>an.side===s&&coverage(an));
    stats.frames++;
    stats.min=Math.min(stats.min,upper.length);stats.max=Math.max(stats.max,upper.length);
    stats.mean+=upper.length;
    if(upper.some(an=>Math.abs(an.p.x-s*19)<4.75))stats.centre++;
    if(j%8)continue;
    const p=at(s*18.6,1.63,.23);
    for(let a of upper){
     const q=at(a.p.x,a.p.y,a.p.z),d=p.distanceTo(q);
     const v=range(p,q,covers,d),w=range(p,q,glass,d);
     // An oblique ray can leave through an open portal only outside
     // this wing. Here, both endpoints are between the same two piers.
     ok(v<d-.36&&w===Infinity,'glass/animal order',s,j,a.id,v,w,d);
     out.fishRays++
    }
   }
   stats.mean=+(stats.mean/stats.frames).toFixed(2);
   ok(stats.min>0,'empty crown',s);out.upper.push(stats);
   for(let x of [9.1,13.27,18.442,24.916,30.17])for(let z of [-3.44,0,3.44]){
    const p=at(s*x,0,z);
    place(p.x,p.z,0,0,p.y+2.13);toggleWing();toggleWing();
    for(let j=0;j<140&&state.autoLand;j++)seek(.037);
    for(let j=0;j<9;j++)seek(.021);
    ok(!state.travel&&grounded&&!blocked(P.x,P.z,P.y)&&Math.abs(P.y-p.y)<.024,'landing',x,z,P.y-p.y);
    out.descents++;
   }
  }
 }catch(e){ok(false,e.stack)}
 finally{
  clearKeys();place(before.x,before.z,before.yaw,before.pitch,before.y);
  Object.assign(state,old);Object.assign(flight,controls);sound.enabled=mute;f.update(state.time)
 }
 return JSON.stringify(out)
})()
