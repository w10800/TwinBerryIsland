window.atCorner=id=>{
  Lookout.dismiss?.();state.started=true;state.peer=null;state.joined=false;state.full=false;
  if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
  warpTo(id,{silent:true});discover()
};
window.cornerState=()=>{
 const p=Citizen.profile;
 return {cash:p.cash,meal:p.inventory.meal||0,mealPrice:Citizen.catalog.items.meal.price,locker:p.luggage?.meal||0,
   index:BlockLife10.current?.index,total:BlockLife10.current?.total}
};
window.drawPutt=()=>{
  resize();resFactor=1;ren.setPixelRatio(1);ren.setSize(innerWidth,innerHeight,false);
  Trips.tick(.027);Trips.lens(42,.017);actorsUpdate(42,.016);Trips.cast(42,.016);lighting(42,.016);
  optics.reset();optics.frame()
};
window.projectPutt=()=>{
 const g=BlockLife10.green,h=BlockLife10.holes[0],v=new V(g.x+h.x,g.feet+.049,g.z+h.z).project(cam);
 return {x:(v.x+1)*.5*innerWidth,y:(1-v.y)*.5*innerHeight}
};
window.finishPutt=()=>{for(let i=0;i<225;i++)Trips.tick(.02)};
window.cornerPicture=(key,mode)=>{
 const shots={
   street:[562,-509.133,4.731,-.296,.03,74,849],
   corner:[558.878,-518.831,3.607,-.221,-.038,72,851],
   evening:[558.063,-519.312,3.438,-.291,-.019,76,1085],
   dusk:[560,-519,3.61,-.174,-.023,72,1134],
   kitchen:[553.074,-530.71,3.381,.089,-.048,72,833],
   counter:[551.601,-533.326,3.467,.68,-.169,69,830],
   fridge:[550.422,-535.697,3.473,-.761,-.179,65,873],
   locker:[564.931,-530.622,3.547,.328,-.053,72,861],
   mail:[568.199,-532.062,3.277,.334,-.124,69,832],
   postDusk:[564.768,-530.411,3.412,.387,-.079,75,1110],
   pod:[623.92,-709.249,3.437,-.472,.064,66,846],
   green:[524.764,-694.805,5.361,-.282,-.203,70,826],
   city:[524.977,-688.551,3.447,.058,.12,64,830],
   family:[530.432,-697.528,3.541,.333,-.066,68,840],
   terrace:[528.762,-702.235,3.426,.64,-.069,72,860],
   lawn:[519.978,-696.803,4.348,.067,-.139,71,883],
   putt:[521.293,-698.54,3.338,0,0,67,863],
   aerial:[533.667,-680.451,21,-.32,-.492,46,838],
   greenDusk:[525.078,-693.021,4.936,.031,-.091,68,1090]
 };
 const [x,z,h,yaw,pitch,fov,time]=shots[key];
 if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();
 IslandClock.send({minutes:time,rate:0},false,true);
 state.time=43;fxPreference=mode;state.peer=null;
 place(x,z,yaw,pitch,h-1.624);Trips.camera(x,h,z,yaw,pitch,fov);
 ticks.forEach(fn=>fn(43,.016));
 if(key==='putt'){BlockLife10.startPutt();Trips.tick(.03);Trips.lens(43,.017)}
 actorsUpdate(43,.08);Trips.cast(43,.016);lighting(43,.016);
 resFactor=1;ren.setPixelRatio(1);ren.setSize(innerWidth,innerHeight,false);
 optics.reset();ren.info.autoReset=false;ren.info.reset();optics.frame();
 let tri=0,bytes=0,total=new Set();
 BlockLife10.root.traverse(o=>{
   if(!o.geometry||total.has(o.geometry))return;
   total.add(o.geometry);tri+=(o.geometry.index||o.geometry.attributes.position).count/3;
   for(const a of [...Object.values(o.geometry.attributes),o.geometry.index])if(a)bytes+=a.array.byteLength
 });
 return {image:canv.toDataURL('image/jpeg',.93).split(',')[1],details:[Math.round(tri),Math.round(bytes/1024)]}
};


// Exercise the same perspective and overhead view in narrow layouts, and
// ensure each flag can really be targeted through the HUD.
window.validatePutt=()=>{
 resize();Trips.tick(.016);Trips.lens(33,.02);
 const g=BlockLife10.green,holes=BlockLife10.holes,messages=[];
 if(!BlockLife10.current)return ['比赛未开始'];
 const layout=BlockLife10.current.overhead?'俯视':'场边';
 const blocks=['tripTitle','sessionHint','sessionButtons','exitTrip','buttons'].map(name=>[name,$(name).getBoundingClientRect()]);
 for(const h of holes)for(let [x,z] of [h.start,[h.x,h.z]]){
    const p=new V(g.x+x,g.feet+.061,g.z+z).project(cam);
    const u=(p.x+1)*innerWidth/2,v=(1-p.y)*innerHeight/2;
    const obstruction=blocks.find(([k,r])=>r.width>0&&r.height>0&&u>=r.left-2&&u<r.right+2&&v>=r.top-2&&v<r.bottom+2);
    if(abs(p.x)>=1||abs(p.y)>=1||obstruction)messages.push([layout,h.name,Math.round(u),Math.round(v),obstruction?.[0]||'不在屏幕内'])
 }
 return messages
};
