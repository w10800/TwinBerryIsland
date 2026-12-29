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
 // The old lake socket had 49 stripes and six arrows straight into the
 // neighbourhood. Verify the new rotary at the actual tire contact, rather
 // than probing a diameter that is now occupied by a raised garden.
 const ring=CoastLink100.lakeGate,ink=new T.Color();
 const swept={turns:0,returns:0,wheels:0,marked:0,blocked:0};
 const cast=(x,z,point=false)=>{
   samples++;ray.ray.origin.set(x,5,z);
   const hits=ray.intersectObjects(groups,true);
   if(!hits.length){check(false,'hole',x,z);return ''}
   const m=hits[0],g=m.object.geometry,py=surfaceAt(x,z,2.74);
   const hex=ink.fromBufferAttribute(g.attributes.color,m.face.a).getHexString();
   const match=c=>Math.max(...[0,2,4].map(i=>Math.abs(parseInt(hex.slice(i,i+2),16)-parseInt(c.slice(i,i+2),16))))<4;
   const tar=match('556377')||match('6a7476'),line=match('f6ebcc')||match('f8edd1'),bike=match('3e827d')||match('348784');
   const raw=hits.find(t=>{
      const c=t.object.geometry.attributes.color;
      if(!c)return false;
      const c1=ink.fromBufferAttribute(c,t.face.a).getHexString();
      return Math.max(...[0,2,4].map(i=>Math.abs(parseInt(c1.slice(i,i+2),16)-parseInt('556377'.slice(i,i+2),16))))<4
   });
   const dy=m.point.y-py;
   if(tar||point)check(Math.abs(dy)<.001,'support',x,z,dy,hex);
   else check(Math.abs(dy)<.042,'paver/stripe relief',x,z,dy,hex);
   if(raw&&x>gate.x+east.landing+.003){
      const {uv,zone100,position}=raw.object.geometry.attributes;
      check(raw.object.material===Boulevard10.finishAsphalt()&&uv?.count===position.count&&zone100?.count===position.count,'boulevard surface',x,z)
   }
   if(line){white++;return 'stripe'}
   if(bike){cycles++;return 'cycle'}
   if(tar){paint++;return 'asphalt'}
   return hex
 };
 check(ring?.arms?.length===4&&ring.ring>=9.5&&ring.bed>4,'four arms',ring?.ring);
 const as=(arm,u,v)=>(([u1,,v1])=>cast(u1,v1))(arm.pt(u,v));
 for(let f=0;f<4;f++){
   const arm=ring.arms[f];
   for(let t=0;t<4;t++){
     const points=ring.turn(f,t);swept.turns++;
     if(f===t)swept.returns++;
     for(let i=0;i<points.length;i++){
        const b=points[i],dx=b.x-ring.cx,dz=b.z-ring.cz,d=Math.hypot(dx,dz);
        const p=points[i-1];
        if(p){
           const x0=p.x-ring.cx,z0=p.z-ring.cz;
           check(Math.hypot(p.x-b.x,p.z-b.z)<.58,'turn discontinuity',f,t,i);
           check(x0*dz-z0*dx<.006,'wrong direction',f,t,i)
        }
        check(d>ring.bed+2.78&&Math.abs(b.y-1.657)<.001,'garden passage',f,t,i,d);
        const block=solidAtFoot(b.x,b.z,b.y,1.068,2.9,false);
        check(!block,'rotary clearance',f,t,i,block?.kind);swept.wheels++;
        if(i%3===1||i===points.length-1){
           const c=cast(b.x,b.z);
           check(c==='asphalt'||c==='stripe'||c==='cycle','path material',f,t,i,c);
           if(c==='stripe')swept.marked++
        }
     }
   }
   for(const side of [-1,1]){
      for(let i=0;i<16;i++){
         const t=(Math.PI*.5-arm.cut)*(i+.36)/16;
         const [x,,z]=arm.arc(t,side,.64);
         check(cast(x,z)==='cycle','cycle kerb',f,side,i);
         const [a,,b]=arm.arc(t,side,2.11);
         check(!solidAtFoot(a,b,1.69,.345,1.83,false),'walk',f,i,side);passages++
      }
   }
   if(f!==0)for(let j=0;j<8;j++){
      const gap=(2*arm.w-.32)/8,offset=k=>-arm.w+.16+gap*(j+k);
      check(as(arm,15.36,offset(.5))==='stripe','local zebra',f,j);
      check(as(arm,15.36,offset(.03))==='asphalt','local zebra gap',f,j);
      check(as(arm,13.551,offset(.46))==='cycle','local cycle',f,j)
   }
 }
 for(let i=0;i<48;i++){
     const a=2*Math.PI*i/48,x=ring.cx+Math.cos(a)*3.98,z=ring.cz+Math.sin(a)*3.98;
     check(!!solidAtFoot(x,z,1.657,.266,1.83,false),'unprotected planter',i);swept.blocked++
 }
 function station(d,w){
    const a=east.rows.find(p=>p.next&&p.d<=d&&p.next.d>=d),b=a.next,t=(d-a.d)/(b.d-a.d);
    return cast((a.x+w*a.u)*(1-t)+(b.x+w*b.u)*t,(a.z+w*a.v)*(1-t)+(b.z+w*b.v)*t)
 }
 for(const s of [-1,1]){
    const d=east.landing;
    for(let j=0;j<4;j++){
       const at=t=>.757+(4.17-.757)*(j+t)/4;
       check(station(d+2.161,s*at(.49))==='stripe','east zebra',s,j);
       check(station(d+2.161,s*at(.046))==='asphalt','east zebra gap',s,j)
    }
    check(station(d+5.58,s*2.51)===(s===1?'stripe':'asphalt'),'yield',s);
    for(let k=0;k<16;k++){
       const v=d+.079+.5625*k;
       check(station(v,s*(east.profile(v).w+.692))==='cycle','east bicycle',v,s)
    }
 }
 for(let k=0;k<240;k++){
   const d=east.landing+.023+1.102*k,mark=east.profile(d);
   for(const s of [-1,1])for(let w of Boulevard10.lanes){
     const t=east.lateral(d,s*w)*s;
     check(t>1.24&&t<mark.w-1.128,'lane runout',s,w,d,t,mark.w)
   }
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
 check(swept.turns===16&&swept.returns===4&&swept.wheels>1728&&swept.blocked===48,'swept counts',swept);
 check(white>=32&&cycles>=174&&paint>402&&aligned===62&&joins>800&&samples>=650&&passages===128,
    'road coverage',white,cycles,paint,aligned,joins,samples,passages);
 return {ok:failed.length===0,failed,samples,cycles,paint,white,aligned,joins,passages,swept}
})()
