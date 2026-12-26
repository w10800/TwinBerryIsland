(async()=>{
const R={checks:0,failed:[],walk:[],actions:[]};
const check=(pass,msg)=>{R.checks++;if(!pass)R.failed.push(msg)};
const loc=()=>[P.x,P.y,P.z].map(n=>+n.toFixed(2));
const go=(x,z,y)=>{
 let pos=loc(),d=()=>hypot(x-P.x,z-P.z),steps=0,lim=0;
 keys.add('KeyW');while(d()>.309&&++steps<1800){
  P.yaw=Math.atan2(x-P.x,P.z-z);state.time+=1/60;seek(1/60);
  if(state.speed<.075&&++lim>10)break;
  if(solidAtFoot(P.x,P.z,P.y)||state.swim)break
 }
 clearKeys();for(let i=0;i<32;i++)seek(1/60);
 discover();let item={from:pos,wanted:[x,y,z],to:loc(),steps,action:state.nearest?.label};R.walk.push(item);
 const pass=d()<.51&&(!y||abs(P.y-y)<.135)&&!state.swim&&!solidAtFoot(P.x,P.z,P.y);check(pass,item);if(!pass)throw Error('walk failed')
};
const act=title=>{discover();let lab=state.nearest?.label;check(String(lab).includes(title),[title,lab,loc()]);R.actions.push(lab);if(!String(lab).includes(title))throw Error('action mismatch');interact()};
const select=n=>{let b=$('choice'+n);if(!b)throw Error('missing choice');b.click()};
const sector=async fn=>{try{if(Trips.active)Trips.leave(true);if(state.modal)closeSheet();clearKeys();await fn()}catch(e){R.failed.push(e.message)}};
const H=1.841,F=6.281,G=10.721;
await sector(async()=>{
 place(838,-807,0,0);go(826,-807);go(814,-807,H);act('烘热');
 const g=Trips.active;
 const tick=(n,k=[])=>{k.forEach(a=>keys.add(a));for(let i=0;i<n;i++){state.time+=1/60;Trips.tick(1/60)}k.forEach(a=>keys.delete(a))};
 const glass=()=>Lakeside10.root.getObjectByName('热作中的琉璃'),lamp=()=>Lakeside10.root.getObjectByName('手吹彩色琉璃');
 const radius=()=>{let p=glass().geometry.attributes.position,v=0;for(let i=0;i<p.count;i++)v=Math.max(v,p.getX(i));return v};
 check(g?.kind==='shoreGlass10','glass session');
 check(!entries.lakeClay10&&!!entries.glaze10,'distinct pottery POI');
 const before=radius();tick(25,['Space']);check(radius()===before,'cold gate');
 Trips.press('KeyE');check(g.phase==='work','no premature seal');
 tick(99,['KeyW']);let hot=g.heat;
 check(g.tempered&&hot>.76&&glass().parent.position.x<-.55,['charged',hot]);
 tick(57,['Space']);let partial=radius(),first=g.volume;
 check(partial>before+.035&&first>.14,['puff',partial]);
 tick(30);const settled=g.volume;tick(25);check(g.volume-settled<.002,'release puff');
 tick(47,['KeyD']);let rpm=g.rpm,twist=g.twist;
 check(g.turns>.33&&rpm>.74&&g.twist>.72,'twist');
 tick(75);check(g.rpm<.021,'coast to stop');
 tick(432,['KeyD']);check(g.heat<.21,['cools',g.heat]);
 let cooled=g.volume;tick(44,['Space']);check(g.volume===cooled,'cold glass cannot grow');
 tick(117,['KeyW']);tick(88,['Space','KeyD']);check(g.volume>cooled+.03,'reheat to expand');
 const hue=g.hue;Trips.press('KeyC');tick(1);check(g.hue===(hue+1)%6,'pigment');
 R.glass={hot,radiusBefore:before,partial,first,settled,rpm,twist,final:g.volume,turns:g.turns};
 Trips.press('KeyE');check(g.phase==='cool','seal');tick(45);check(g.phase==='cool'&&g.heat>0,'anneal');
 tick(138);check(g.phase==='ready'&&g.heat===0&&lamp().parent.visible,'cooled pendant');
 tick(17,['KeyD']);Trips.press('KeyF');moveView(state.time,.01);actorsUpdate(state.time,.01);Trips.cast(state.time,.01);optics.frame(false);Trips.afterFrame();
 check(Trips.book.photos[0].name.includes('琉璃'),'pendant picture');
 Trips.press('KeyE');check(!Trips.active&&lamp().parent.visible&&!glass().parent.visible,'show display');
 const shape=Array.from(lamp().geometry.attributes.position.array);
 act('烘热');Trips.press('KeyC');tick(86,['KeyW']);tick(122,['Space']);Trips.press('KeyE');tick(192);Trips.leave(true);
 check(shape.every((f,j)=>f===lamp().geometry.attributes.position.array[j]),'cancel preserves previous piece');

 go(815,-807);go(815,-806);go(813,-805);go(812,-804);go(812,-799,H);
 go(800.96,-799);go(800.96,-813.56,F);go(812,-813.56,F);
 go(822.75,-813.56,F);go(822.75,-800.86,G);go(812,-800.86,G);go(812,-811.8,G);act('拍照');go(812,-800.86);go(822.75,-800.86);go(822.75,-813.56,F);go(800.96,-813.56);go(800.96,-799,H)
});
await sector(async()=>{
 place(887,-838,0,0);go(887,-851.42,H);act('观测指南');select(0);
 go(897.43,-860.17,F);go(891.55,-860.17,F);go(887,-859.65,F);act('追踪飞鸟');
 check(Trips.active?.kind==='shoreBird10','viewer');
 for(let i=0;i<3;i++){
  Trips.press('KeyE');Trips.press('KeyF');moveView(state.time,.01);actorsUpdate(state.time,.01);Trips.cast(state.time,.01);optics.frame(false);Trips.afterFrame();
  check(Trips.book.photos[0].name.includes(['白鹭','银鸥','燕鸥'][i]),['bird',i,Trips.book.photos[0].name]);Trips.press('KeyR')
 }
 Trips.press('KeyQ');go(891.48,-860.17);go(897.43,-860.17);go(897.43,-847,H)
});
await sector(async()=>{
 place(840,-807,PI/2,0);go(862,-807,H);
 go(867.4,-803.17);act('更衣');check(Trips.active?.kind==='fitting9','fitting');
 check(bounds.some(r=>r.kind==='shoreFitting10')&&Lakeside10.root.getObjectByName('更衣隔间 · 亚麻门帘').visible,'private screen closed');
 moveView(state.time,1);check(cameraClear(cam.position.x,cam.position.y,cam.position.z,.09),'fitting lens');Trips.leave(true);
 check(!bounds.some(r=>r.kind==='shoreFitting10')&&!Lakeside10.root.getObjectByName('更衣隔间 · 亚麻门帘').visible,'private screen clear');
 for(let [x,z] of [[864.73,-802.9],[870.28,-802.8],[867.4,-800.331],[815.65,-813.35],[797.24,-846.17]]){
   check(!!solidAtFoot(x,z,H),['privacy wall',x,z])
 }

 go(867.4,-809.79);act('补水');await new Promise(f=>setTimeout(f,90));
 go(862,-807);go(856.842,-809.79);act('登记');select(0);check(Trips.active?.kind==='lake10','boat ticket');Trips.leave(true)
});
await sector(async()=>{
 place(787,-834,0,0);go(787,-850,H);act('餐厅');let cash=Citizen.profile.cash;await $('shoreMeal10').onclick({});check(Citizen.profile.cash===cash-civicSpec.services.dining.price,['meal',cash,Citizen.profile.cash]);closeSheet();
 go(787,-859.35);go(793.7,-859.35,H);act('露台');closeSheet()
});
const paths=[
 [[840,-780],[840,-792],[840,-798],[838.3,-807],[840,-815],[842,-823],[842,-840],[842,-859],[842,-884]],
 [[842,-884],[842,-857],[842,-823],[838.3,-807],[840,-798],[840,-780]],
 [[838.3,-807],[824,-807],[814.16,-807]],
 [[838.3,-807],[832,-807],[831,-814],[829,-818],[815,-824],[810,-835],[810,-851],[804,-850],[787,-850]],
 [[838.3,-807],[846,-807],[846,-814],[848,-816],[858,-821],[870,-829],[874,-839],[874,-851],[877,-854],[884,-854]],
 [[812,-817],[809,-821],[793,-826],[787,-833],[787,-840],[787,-850],[787,-861]],
 [[862,-807],[862,-815],[866,-823],[880,-829],[887,-835],[887,-844],[887,-851.72]],
 [[787,-850],[801,-850],[807,-851],[814,-853],[824,-853.4],[839,-856],[842,-856],[842,-884]],
 [[884,-854],[878,-854],[871,-850],[864,-854],[857,-856.66],[850,-858.317],[842,-858.57],[842,-884]]
];
for(let path of paths)await sector(async()=>{
 place(...path[0],0,0);for(let p of path.slice(1))go(...p)
});
R.targets=[];
for(let k of ['lakeGallery10','lakeBoat10','lakeGlass10','lakeTable10','lakeHide10','lakeSail10'])await sector(async()=>{
 for(let n of [0,1]){
  let p=warpSite(k,n);check(p&&!solidAtFoot(p.x,p.z,p.y),['arrival',k,n,p])
 }
 check(warpTo(k),['warp',k]);check(atlasOrder.includes(k),['atlas',k]);
 for(let third of [false,true]){
   state.third=third;ticks.forEach(f=>f(state.time,.025));moveView(state.time,2);moveView(state.time,2);
   const p=cam.position;check(cameraClear(p.x,p.y,p.z,.099),['arrival camera',k,third,p]);
 }
 R.targets.push([k,loc()])
});
R.cost=[];for(let h of [3,85,400,760]){
 cam.position.set(837,h,-826);optics.frame(false);let count=0,triangles=0;
 Lakeside10.root.traverseVisible(o=>{if(o.geometry){triangles+=(o.geometry.index||o.geometry.attributes.position).count/3*(o.count||1);count++}});
 R.cost.push([h,count,triangles])
}
for(let x of [830.26,845.928])await sector(async()=>{
 place(x,-814,0,0);act('廊架');check(Trips.active?.kind==='shoreSeat10','sit');moveView(state.time,.025);Trips.cast(state.time,.025);Trips.press('KeyE');check(!Trips.active&&!solidAtFoot(P.x,P.z,P.y),'leave seat')
});
await sector(async()=>{
 place(812,-813.69,PI,0,F);go(812,-807,F);go(814.78,-805.22,F);act('琉璃展');select(1)
});
R.blocks=[];
for(let [x,z] of [[870,-828.2],[848.7,-856],[871,-829],[860,-844],[853,-856],[842,-856],[850,-853],[849,-860]]){
 let a=bounds.filter(r=>r.bottom<3.5&&r.top>2.055&&hit(r,x,z,2.2));R.blocks.push([x,z,a.map(r=>[+r.x.toFixed(2),+r.z.toFixed(2),r.w,r.d,r.kind])])
}
R.mesh=[];
cam.position.set(837,3,-826);optics.frame(false);
Lakeside10.root.traverseVisible(o=>{if(o.geometry)R.mesh.push([o.name,(o.geometry.index||o.geometry.attributes.position).count/3*(o.count||1)])});
R.mesh.sort((a,b)=>b[1]-a[1]);
return JSON.stringify(R)
})()
