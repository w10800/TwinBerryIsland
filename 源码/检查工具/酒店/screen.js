
window.geometryUsage=()=>{
 const counts={},seen=new Set();let total=0,tris=0,verts=0,malformed=0;
 for(let q of Resort9.root.children){
  let bytes=0,num=0;
  q.traverse(o=>{
   const g=o.geometry;if(!g||seen.has(g))return;seen.add(g);num++;
   for(let a of Object.values(g.attributes)){
     bytes+=a.array.byteLength;
     if(a.array instanceof Float32Array&&!a.array.every(Number.isFinite))malformed++
   }
   bytes+=g.index?.array.byteLength||0;verts+=g.attributes.position.count;
   tris+=Math.round((g.index?.count||g.attributes.position.count)/3)
  });
  total+=bytes;if(bytes>360000)counts[q.name]=[num,(bytes/1048576).toFixed(1)]
 }
 return {totalMB:(total/1048576).toFixed(2),tris,verts,malformed,counts}
};
window.hotelAudit=async()=>{
 if(Citizen.online)throw Error('Requires file-only sandbox');
 const passed=[],bad=[];
 if(!Citizen.profile)await Citizen.register('临湾旅客','hotel-fixture-729!');
 const action=()=>typeof state.nearest?.label==='function'?state.nearest.label():state.nearest?.label;
 let accountNo=0;
 for(let id of Object.keys(Citizen.catalog.hotels)){
   for(let n of Citizen.catalog.hotels[id].rooms.map(Number)){
     if(Citizen.profile.cash<Citizen.catalog.hotels[id].price){
       if(Citizen.profile.guest){
         const reg=await Citizen.register('海镜验收'+(++accountNo),'hotel-fixture-7201!');
         if(!reg.ok){bad.push([id,n,'local profile',reg.message]);break}
       }
       await Citizen.logout();
     }
     const r=Resort9.hotelRooms.find(r=>r.id===id&&r.n===n),hotel=Citizen.catalog.hotels[id];
     if(Citizen.profile.hotel)await Citizen.act('checkout');
     const wallet=Citizen.profile.cash,a=await Citizen.act('checkin',{id,room:String(n)});
     if(!a.ok){bad.push([id,n,'purchase',a.message]);continue}
     const charged=wallet-Citizen.profile.cash;
     if(!Resort9.enterHotel(id,n))bad.push([id,n,'entry']);discover();
     const s=action();
     const owner=Resort9.roomHere()===r;
     const other=Resort9.hotelRooms.find(o=>o!==r&&o.id===id);
     const protectedRoom=!Resort9.allowedAt(other.x,other.y,other.z);
     if(!s?.includes('休息'))bad.push([id,n,'landing control',s]);
     const rest=await Citizen.act('rest',{id});
     if(!rest.ok||!owner||!protectedRoom||charged!==hotel.price||r.code!==hotel.numbers[n-1])bad.push([id,n,'account',charged,owner,rest.ok,protectedRoom,r.code]);
     const checkout=await Citizen.act('checkout');
     Resort9.motion(.06);Trips.cast(state.time,.06);
     if(!checkout.ok||Resort9.roomHere()||blocked(P.x,P.z,P.y))bad.push([id,n,'checkout']);
     else passed.push([id,r.code,charged])
   }
 }
 if(state.modal)closeSheet();return {bad,passed}
};
window.captureHotel=async q=>{
 const prev=Object.getOwnPropertyDescriptor(Citizen,'profile');
 const minute=q.minute||828;state.started=true;
 if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();state.ride=null;
 let spec=null;
 if(q.room){
   const [id,n,closed,dim]=q.room;
   spec=Resort9.hotelRooms.find(o=>o.id===id&&o.n===n);
   const profile=Citizen.profile,until=Citizen.now()+220;
   Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...profile,hotel:{id,room:String(n),until}})});
   spec.closed=!!closed;spec.lit=!dim;
   if(!['tide','palm'].includes(id))Resort9.enterHotel(id,n);
 }
 IslandClock.send({minutes:minute,rate:0},false,true);IslandClock.tick(performance.now(),.13);
 state.time=q.time||8.37;state.speed=0;state.peer=null;
 if(q.relative){
    const [a,b,c,d,e,f]=q.relative;
    q.eye=[spec.x+a,spec.y+b,spec.z+c];
    q.look=[spec.x+d,spec.y+e,spec.z+f]
 }
 let [x,y,z]=q.eye||[spec.arrival.x,spec.arrival.y+1.621,spec.arrival.z];
 place(x,z,spec?.arrival.yaw||0,spec?.arrival.pitch||-.073,q.level??y-1.621);
 for(let i=0;i<7;i++){state.time+=.117;ticks.forEach(fn=>fn(state.time,.116))}
 lighting(state.time,1.235);moveView(state.time,.187);
 cam.position.set(x,y,z);
 if(q.look)cam.lookAt(...q.look);
 else cam.rotation.set(P.pitch,-P.yaw,0,'YXZ');
 cam.fov=q.fov||59;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 actorsUpdate(state.time,.124);Trips.cast(state.time,.222);lighting(state.time,.109);discover();
 for(let i=0;i<12;i++)Resort9.motion(.06);
 // Start with the actual upholstery at this room's eye, including when
 // the caller has jumped several floors or across the island.
 for(let i=0;i<132;i++){
    Upholstery103.update(cam,2);
    if(i>3&&!Upholstery103.usage().preparing)break
 }
 ren.info.autoReset=false;ren.info.reset();optics.reset();optics.frame(true);
 if(q.room&&prev)Object.defineProperty(Citizen,'profile',prev);
 return {img:canv.toDataURL('image/jpeg',.952),draws:ren.info.render.calls,tris:ren.info.render.triangles}
};
