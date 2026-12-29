(()=>{
 // Read-only scene audit for districts.cjs. Probe the actual uploaded
 // geometry, so a correctly placed invisible floor cannot hide a broken road.
 const failed=[],check=(flag,...info)=>{if(!flag&&failed.length<40)failed.push(info)};
 const street=Quarters9.root.getObjectByName('巷路与地坪');
 const coast=CoastLink100.root.getObjectByName('云港滨湖路');
 if(!street||!coast)return {ok:false,failed:['road meshes missing']};
 const groups=[street,coast],direction=new T.Vector3(0,-1,0),ray=new T.Raycaster(new T.Vector3(),direction,0,4);
 for(const o of groups)o.updateWorldMatrix(true,true);
 let samples=0,cycles=0,white=0,paint=0,aligned=0,joins=0,passages=0;
 const east=CoastLink100.routes.find(r=>r.key==='east'),gate=east.rows[0];
 const wide=east.width===48&&gate.w===24;
 check(wide&&east.lanes===12&&east.median===2&&east.laneWidth===3.25,'east section',east.width,gate.w);
 const colours={asphalt:'556377',stripe:'f6ebcc',cycle:'3e827d'};
 const ink=new T.Color();
 function sample(x,z){
   samples++;ray.ray.origin.set(x,5,z);
   const hits=ray.intersectObjects(groups,true);
   check(hits.length>0,'gap',x,z);if(!hits.length)return '';
   const m=hits[0],geometry=m.object.geometry;
   const y=surfaceAt(x,z,2.74);
   check(Math.abs(m.point.y-y)<.001,'height',x,z,m.point.y,y);
   const key=ink.fromBufferAttribute(geometry.attributes.color,m.face.a).getHexString();
   const is=c=>Math.max(...[0,2,4].map(i=>Math.abs(parseInt(key.slice(i,i+2),16)-parseInt(c.slice(i,i+2),16))))<4;
   if(is(colours.asphalt)){
     if(x>gate.x&&wide){
       const {uv,zone100}=geometry.attributes;
       check(m.object.material===Boulevard10.finishAsphalt()&&uv?.count===geometry.attributes.position.count&&zone100?.count===uv?.count,'missing boulevard surface',x,z)
     }
     paint++;return 'asphalt'
   }
   if(is(colours.stripe)){white++;return 'stripe'}
   if(is(colours.cycle)){cycles++;return 'cycle'}
   return key
 }
 // Retain all 137 original stations per direction. Also inspect the
 // longer stop approach up to the midpoint of the directional arrows.
 for(let i=0;i<177;i++){
   const x=829.871+i*.1287;
   for(const off of [-1.531,1.531]){
     const shade=sample(x,-614+off);
     check(shade==='asphalt'||shade==='stripe','through lane',x,off,shade)
   }
 }
 for(const k of [-1,1]){
   for(let i=0;i<5;i++){
     const x=838-2.85+(i+.346)*5.7/5;
     check(sample(x,-614+k*3.321)==='cycle','cycle crossing',x,k)
   }
   // At the outside of the cross street the same physical strip turns
   // to reach the new 20.716..21.861 m lane, rather than riding through
   // incoming traffic at the old 3.312 m offset.
   const strip=21.2885;
   for(const [x,v] of [[831.12,3.312],[834.42,3.312],[841.47,3.62],
         [842.429,strip],[842.431,strip],[844.23,strip],[847.113,strip]])
      check(sample(x,gate.z+k*v)==='cycle','cycle approach',x,v,k);
   for(const x of [831.133,840.192,842.429,842.431,845.011]){
     const z=-614+k*4.021;
     check(!solidAtFoot(x,z,surfaceAt(x,z,2.3),.266,1.822,false),'footway obstruction',x,z);
     passages++
   }
 }
 const initialCycles=cycles;
 for(let k of [-1,1]){
    for(let j=0;j<14;j++){
      const z=4.147+(j+.34)*(20.5-4.147)/14;
      const u=clamp((z-15.8)/4.7,0,1);
      const x=838+3.663875-.022375*u*u*(3-2*u);
      check(sample(x,gate.z+k*z)==='cycle','bend',x,z,k)
    }
    for(const x of [842.429,842.431,844.1,847.08]){
       const z=gate.z+k*22.15;
       check(!solidAtFoot(x,z,surfaceAt(x,z,2.3),.351,1.862,false),'wide walk',x,z);
       passages++
    }
 }
 // Cross-street bars must repeat at the actual 0.836 m pitch. Sample all
 // 49 separate bars, the 48 intervening dark bays, and the stop line.
 function station(d,w){
    const a=east.rows.find(p=>p.next&&p.d<=d&&p.next.d>=d),b=a.next,t=(d-a.d)/(b.d-a.d);
    return sample((a.x+w*a.u)*(1-t)+(b.x+w*b.u)*t,(a.z+w*a.v)*(1-t)+(b.z+w*b.v)*t)
 }
 for(let j=-24;j<=24;j++){
    check(station(2.66,j*.836)==='stripe','zebra',j);
    if(j<24)check(station(2.66,(j+.5)*.836)==='asphalt','zebra gap',j)
 }
 for(const w of Boulevard10.lanes){
   check(station(5.60,w)==='stripe','stop',w);
   check(station(5.60,-w)==='asphalt','free lane',-w)
 }
 const towns=new Map(Boroughs10.towns.map(q=>[q.key,q]));
 for(const route of Arteries10.routes){
   for(const end of [0,1]){
     const key=end?route.b:route.a,port=end?route.portB:route.portA;
     const p=route.row.at(end?-1:0),q=towns.get(key);
     const e=q?.ways10.ends.find(e=>!e.r.j&&e.port===port);
     check(e&&Math.hypot(p.x-e.x,p.z-e.z,p.y-q.G)<.014,'portal',route.id,key,port);
     aligned++
   }
 }
 for(const q of towns.values())for(const n of q.slow10?.nodes||[]){
   check(Math.abs(n.h.grade(n.x)-n.v.grade(n.z))<.032,'cross grade',q.key,n.x,n.z);
   joins++
 }
 check(white>5&&initialCycles===24&&cycles===52&&paint>200&&aligned===62&&joins>800&&samples>=298,'coverage',white,cycles,paint,aligned,joins);
 return {ok:failed.length===0,failed,samples,cycles,paint,white,aligned,joins,passages}
})()
