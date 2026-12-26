window.LibraryView=(key,q)=>{
 const views={
   entrance:[-1.441,13.661,3.676,.127,.254,82,861],
   aisle:[6.633,.032,3.77,-1.331,.119,73,868],
   gallery:[-5.488,2.843,9.063,.498,-.107,73,813],
   shelves:[-4.923,-3.071,3.743,-.261,.069,63,882],
   sunset:[1.139,3.078,3.775,-.336,.136,72,1046],
   steps:[-.279,4.261,3.795,1.664,.347,81,841],
   reading:[-2.068,2.351,3.659,-2.117,-.117,75,871],
   desk:[6.184,-2.718,3.681,-.959,-.311,72,844],
   atrium:[-.163,3.614,3.813,-.231,.156,72,867],
   interior:[.113,2.457,3.771,-.157,.099,75,883],
   books:[-5.915,-2.879,3.746,-.017,.038,71,860],
   loft:[-4.14,3.974,8.9,.459,-.226,73,843],
   tree:[3.322,.264,3.672,-1.072,.209,71,826],
   lantern:[-2.277,3.963,8.87,.401,.052,72,1108],
   facade:[1.902,16.947,3.461,-.099,.289,69,849],
   approach:[-6.197,18.321,5.434,.374,.11,68,886],
   glass:[-6.884,-4.417,8.917,2.381,.073,69,863],
   study:[-4.67,2.867,8.91,-2.169,-.085,72,815],
   lounge:[-.479,2.086,3.615,-2.069,-.144,71,842],
   street:[-17.584,3.625,3.847,1.361,.138,73,852],
   folio:[-1.636,2.978,3.749,-.842,-.615,62,836],
   stair:[-.348,1.367,3.773,2.124,.237,73,854],
   interiorDusk:[.621,1.617,3.762,-.321,.151,76,1087],
   outsideDusk:[-2.441,18.381,3.519,.197,.236,71,1092]
 };
 const s=byId.J;if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
 state.time=41;state.started=true;fxPreference=q;state.peer=null;
 const [x,z,h,yaw,pitch,fov,minutes]=views[key],[u,v]=local(s,x,z);
 IslandClock.send({minutes,rate:0},false,true);place(u,v,yaw-s.rotation*rad,pitch,h-1.629);
 Trips.camera(u,h,v,P.yaw,pitch,fov);ticks.forEach(f=>f(41,.017));actorsUpdate(41,.1);Trips.cast(41,.12);lighting(41,.019);
 resFactor=1;ren.setPixelRatio(1);ren.setSize(innerWidth,innerHeight,false);
 optics.reset();ren.info.autoReset=false;ren.info.reset();optics.frame();
 let bytes=0,tri=0;
 Library10.root.traverse(o=>{
   const g=o.geometry;if(!g)return;
   for(let a of [...Object.values(g.attributes),g.index])if(a)bytes+=a.array.byteLength;
   tri+=(g.index||g.attributes.position).count/3
 });
 return {info:[ren.info.render.calls,ren.info.render.triangles,Math.round(tri),Math.round(bytes/1024)],image:canv.toDataURL('image/jpeg',.947).split(',')[1]}
}
