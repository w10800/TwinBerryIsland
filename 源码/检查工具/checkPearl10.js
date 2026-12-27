(()=>{
 // Execute in the game closure after the host has installed the tower.
 // No store writes, purchases, pictures or clock changes.
 const ref={
 "lift": [
  {
   "floor": 1,
   "x": 4.5,
   "y": 0,
   "z": 0
  },
  {
   "floor": 46,
   "x": 4.5,
   "y": 186,
   "z": 0
  },
  {
   "floor": 65,
   "x": 4.5,
   "y": 266,
   "z": 0
  },
  {
   "floor": 74,
   "x": 4.5,
   "y": 306,
   "z": 0
  },
  {
   "floor": 75,
   "x": 4.5,
   "y": 314,
   "z": 0
  }
 ],
 "activities": [
  {
   "key": "counter",
   "x": -13.419,
   "y": 0,
   "z": 5.972,
   "r": 1.952,
   "label": "望潮塔文创 · 挑选商品"
  },
  {
   "key": "show",
   "x": 0,
   "y": 0,
   "z": 11.092,
   "r": 1.966,
   "label": "点亮望潮塔 · 潮汐灯阵"
  },
  {
   "key": "survey",
   "x": 0,
   "y": 0,
   "z": -10.836,
   "r": 1.986,
   "label": "江心洲 · 空中环览"
  },
  {
   "key": "lift",
   "x": 4.5,
   "y": 0,
   "z": 0,
   "r": 2.326,
   "label": "望潮塔观景电梯 · 1F"
  },
  {
   "key": "lift",
   "x": 4.5,
   "y": 186,
   "z": 0,
   "r": 2.326,
   "label": "望潮塔观景电梯 · 46F"
  },
  {
   "key": "lift",
   "x": 4.5,
   "y": 266,
   "z": 0,
   "r": 2.326,
   "label": "望潮塔观景电梯 · 65F"
  },
  {
   "key": "lift",
   "x": 4.5,
   "y": 306,
   "z": 0,
   "r": 2.326,
   "label": "望潮塔观景电梯 · 74F"
  },
  {
   "key": "lift",
   "x": 4.5,
   "y": 314,
   "z": 0,
   "r": 2.326,
   "label": "望潮塔观景电梯 · 75F"
  },
  {
   "key": "walk",
   "x": 2.93297,
   "y": 186,
   "z": 5.09835,
   "r": 1.643,
   "label": "透明栈道 · 低头看江"
  },
  {
   "key": "counter",
   "x": -4.312,
   "y": 266,
   "z": -2.915,
   "r": 1.952,
   "label": "云席江景餐厅 · 挑选商品"
  },
  {
   "key": "dine",
   "x": -5.70637,
   "y": 266,
   "z": 3.14967,
   "r": 1.693,
   "label": "西窗入座 · 望夕阳"
  },
  {
   "key": "dine",
   "x": 5.55163,
   "y": 266,
   "z": 3.14967,
   "r": 1.693,
   "label": "东窗入座 · 看潮"
  },
  {
   "key": "photo",
   "x": -2.26443,
   "y": 306,
   "z": 14.21884,
   "r": 1.938,
   "label": "全景窗 · 江面摄影"
  },
  {
   "key": "show",
   "x": -2.26443,
   "y": 314,
   "z": 2.35384,
   "r": 1.966,
   "label": "点亮望潮塔 · 潮汐灯阵"
  },
  {
   "key": "scope",
   "x": -2.26443,
   "y": 314,
   "z": -10.49816,
   "r": 1.71,
   "label": "北向望远镜 · 远山"
  },
  {
   "key": "scope",
   "x": -2.26443,
   "y": 314,
   "z": 12.42384,
   "r": 1.71,
   "label": "南向望远镜 · 江湾"
  }
 ],
 "routes": [
  {
   "label": "望潮塔文创 · 挑选商品",
   "y": 0,
   "xz": [
    [
     4.5,
     0
    ],
    [
     4.5,
     5.972
    ],
    [
     -13.419,
     5.972
    ]
   ]
  },
  {
   "label": "点亮望潮塔 · 潮汐灯阵",
   "y": 0,
   "xz": [
    [
     4.5,
     0
    ],
    [
     0,
     0
    ],
    [
     0,
     11.092
    ]
   ]
  },
  {
   "label": "江心洲 · 空中环览",
   "y": 0,
   "xz": [
    [
     4.5,
     0
    ],
    [
     0,
     0
    ],
    [
     0,
     -10.836
    ]
   ]
  },
  {
   "label": "透明栈道 · 低头看江",
   "y": 186,
   "xz": [
    [
     4.5,
     0
    ],
    [
     2.93297,
     0
    ],
    [
     2.93297,
     5.09835
    ]
   ]
  },
  {
   "label": "云席江景餐厅 · 挑选商品",
   "y": 266,
   "xz": [
    [
     4.5,
     0
    ],
    [
     -4.312,
     0
    ],
    [
     -4.312,
     -2.915
    ]
   ]
  },
  {
   "label": "西窗入座 · 望夕阳",
   "y": 266,
   "xz": [
    [
     4.5,
     0
    ],
    [
     -5.70637,
     0
    ],
    [
     -5.70637,
     3.14967
    ]
   ]
  },
  {
   "label": "东窗入座 · 看潮",
   "y": 266,
   "xz": [
    [
     4.5,
     0
    ],
    [
     5.55163,
     0
    ],
    [
     5.55163,
     3.14967
    ]
   ]
  },
  {
   "label": "全景窗 · 江面摄影",
   "y": 306,
   "xz": [
    [
     4.5,
     0
    ],
    [
     -2.26443,
     0
    ],
    [
     -2.26443,
     14.21884
    ]
   ]
  },
  {
   "label": "点亮望潮塔 · 潮汐灯阵",
   "y": 314,
   "xz": [
    [
     4.5,
     0
    ],
    [
     -2.26443,
     0
    ],
    [
     -2.26443,
     2.35384
    ]
   ]
  },
  {
   "label": "北向望远镜 · 远山",
   "y": 314,
   "xz": [
    [
     4.5,
     0
    ],
    [
     -2.26443,
     0
    ],
    [
     -2.26443,
     -10.49816
    ]
   ]
  },
  {
   "label": "南向望远镜 · 江湾",
   "y": 314,
   "xz": [
    [
     4.5,
     0
    ],
    [
     -2.26443,
     0
    ],
    [
     -2.26443,
     12.42384
    ]
   ]
  },
  {
   "label": "南北通廊",
   "y": 0,
   "xz": [
    [
     0,
     37
    ],
    [
     0,
     7
    ],
    [
     0,
     -37
    ]
   ]
  },
  {
   "label": "东西通廊",
   "y": 0,
   "xz": [
    [
     46,
     0
    ],
    [
     -46,
     0
    ]
   ]
  }
 ],
 "walkRing": {
  "x": 2.93297,
  "z": -2.00065,
  "rx": 7.464,
  "rz": 7.099
 },
 "openings": [
  {
   "from": [
    6.90514,
    56.564,
    20.87766
   ],
   "to": [
    5.84322,
    56.564,
    16.33
   ]
  },
  {
   "from": [
    2.25046,
    113.564,
    14.66822
   ],
   "to": [
    2.50588,
    113.564,
    10.00521
   ]
  },
  {
   "from": [
    1.53358,
    151.564,
    12.32018
   ],
   "to": [
    2.11378,
    151.564,
    7.68636
   ]
  },
  {
   "from": [
    -2.05001,
    220.064,
    15.281
   ],
   "to": [
    -0.9702,
    220.064,
    10.73755
   ]
  },
  {
   "from": [
    -5.87083,
    256.064,
    19.49745
   ],
   "to": [
    -4.48252,
    256.064,
    15.03859
   ]
  },
  {
   "from": [
    -9.2847,
    281.064,
    22.75684
   ],
   "to": [
    -7.66233,
    281.064,
    18.3777
   ]
  }
 ],
 "landing": [
  -11.07943,
  314,
  -2.24916
 ],
 "slopeProbes": [
  [
   20.15437,
   3.15707,
   21.5092
  ],
  [
   -29.45178,
   17.86932,
   -3.76863
  ],
  [
   -19.12708,
   37.16394,
   -16.08893
  ],
  [
   20.36343,
   56.27584,
   13.05255
  ],
  [
   10.46442,
   85.3199,
   10.68078
  ],
  [
   13.37622,
   113.12218,
   -10.58232
  ],
  [
   -7.2134,
   132.38502,
   -11.10347
  ],
  [
   -3.25023,
   152.13027,
   7.31225
  ],
  [
   -5.1852,
   173.452,
   5.42756
  ],
  [
   -8.54375,
   189.96339,
   -1.21501
  ],
  [
   10.1217,
   211.32171,
   5.4076
  ],
  [
   -3.73589,
   237.67906,
   -15.95986
  ],
  [
   4.5171,
   255.65301,
   -18.17007
  ],
  [
   -8.33695,
   269.46228,
   17.67093
  ],
  [
   17.65489,
   281.02638,
   -0.28061
  ],
  [
   16.72052,
   297.05397,
   -12.25463
  ],
  [
   -7.86107,
   309.59314,
   -21.1237
  ],
  [
   4.39936,
   336.78456,
   0.75543
  ]
 ]
};
 const X=4435,Y=4.34,Z=-1045,pos=(x,y,z)=>new V(X+x,Y+y,Z+z);
 const output={checks:0,passages:0,walkSteps:0,walkMetres:0,rides:0,fast:0,dual:0,frames:0,
    actions:0,activities:0,ringMetres:0,flightSamples:0,openings:0,landings:0,slopeProbes:0,failed:[]};
 function expect(test,...msg){
  output.checks++;
  if(!test){output.failed.push(msg);throw Error(msg.join(' '))}
 }
 const prev={...P},old={peer:state.peer,third:state.third,nav:state.nav,time:state.time,seat:state.seat,ride:state.ride,sound:sound.enabled};
 const clear=()=>{clearKeys();if(Trips.active)Trips.leave(true);if(state.modal)closeSheet()};
 const put=(x,y,z)=>{const p=pos(x,y,z);place(p.x,p.z,0,-.062,p.y)};
 const near=q=>hypot(q.x-P.x,q.z-P.z,q.y-P.y);
 const here=()=>[P.x-X,P.y-Y,P.z-Z].map(k=>+k.toFixed(3));
 const floorStable=(p,eps=.037)=>abs(supportAt(p.x,p.z,p.y)-p.y)<eps&&!solidAtFoot(p.x,p.z,p.y,.268,bodyHeight,false)&&headroom(p.x,p.z,p.y)>p.y-.012;
 function walkTo(x,y,z,why){
  const a={...P},b=pos(x,y,z),d=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.099);
  P.yaw=Math.atan2(b.x-a.x,a.z-b.z);
  for(let j=1;j<=n;j++){
   const u=a.x+(b.x-a.x)*j/n,v=a.z+(b.z-a.z)*j/n;
   const ok=traverseGround(u,v);
   riseAndFall(.015);output.walkSteps++;
   expect(ok&&abs(P.y-b.y)<.028&&floorStable(P),why,'blocked',here(),[x,y,z])
  }
  output.walkMetres+=d
 }
 function route({label,y,xz},reverse=false){
  const pts=reverse?xz.slice().reverse():xz;
  put(pts[0][0],y,pts[0][1]);
  for(const [x,z] of pts.slice(1))walkTo(x,y,z,label);
  output.passages++
 }
 const floorNumbers=ref.lift.map(v=>v.floor);
 function action(r){
  const p=pos(r.x,r.y,r.z);
  const a=acts.find(a=>a.label===r.label&&hypot(a.x-p.x,a.y-p.y,a.z-p.z)<.042);
  expect(a&&near(p)<.061&&floorStable(p),'anchor',r.label,here());
  discover();
  expect(state.nearest===a,'wrong nearest',r.label,state.nearest?.label);
  return a
 }
 function ride(i,j,paired=false){
  const a=ref.lift[i],b=ref.lift[j],to=pos(b.x,b.y,b.z);
  put(a.x,a.y,a.z);
  if(paired)state.peer={x:to.x,y:to.y,z:to.z,yaw:0,pitch:0,mode:'步行'};
  action(ref.activities.find(t=>t.key==='lift'&&t.y===a.y)).fn();
  for(let k=0;k<ref.lift.length;k++){
   const el=$('choice'+k);
   expect(el&&el.textContent.trim().startsWith(floorNumbers[k]+'F'),'floor menu',k)
  }
  $('choice'+j).click();
  const car=Lift10.state;
  expect(car&&car.from===a.floor&&car.to===b.floor&&car.stops.length===75,'lift start',i,j);
  for(const stop of ref.lift){
   const p=pos(stop.x,stop.y,stop.z),u=car.stops[stop.floor-1];
   expect(hypot(p.x-u.x,p.y-u.y,p.z-u.z)<.031,'lift datum',stop.floor)
  }
  if((i+j)%2||paired){Trips.press('KeyE');expect(car.fast,'express');output.fast++}
  let door=0,ran=0,hops=0,prior=a.floor;
  while(Lift10.active&&hops++<1300){
   Trips.tick(.05);output.frames++;
   if(Lift10.active){
    if(hops%13===0){car.lens();expect(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'lift view')}
    if(car.phase==='cruise')ran++;
    door=max(door,car.door);
    if(car.floor!==prior){
     expect((car.floor-prior)*(b.floor-a.floor)>0,'floor reversed',prior,car.floor);
     prior=car.floor
    }
   }
  }
  expect(car.finished&&!Trips.active&&door>.95&&ran>10&&abs(P.y-to.y)<.033&&floorStable(P),'lift finish',i,j,here());
  expect(paired?near(to)>1.18&&near(to)<1.72:near(to)<.045,'lift landing',here(),near(to));
  if(paired){state.peer=null;output.dual++}
  output.rides++
 }
 try{
  clear();state.peer=null;state.third=false;state.nav='';state.seat=0;state.ride=null;sound.enabled=false;
  for(const r of ref.routes){route(r);route(r,true)}
  for(const point of ref.activities){
   put(point.x,point.y,point.z);const a=action(point);
   output.actions++;
   if(point.key==='counter'||point.key==='lift')continue;
   a.fn();const t=Trips.active;
   expect(t&&t.kind.startsWith('pearl'),'session',point.label);
   const step=()=>{Trips.tick(.055);t.lens();expect(Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.fov),'lens',t.kind)};
   step();
   for(const row of t.buttons){
    if(!['KeyQ','KeyR','KeyC','Space'].includes(row[0]))continue;
    for(let i=0;i<3;i++){Trips.press(row[0]);step()}
   }
   Trips.press('KeyE');
   expect(!Trips.active&&near(a)<.056&&floorStable(P),'activity exit',point.label);
   output.activities++
  }
  const loop=ref.walkRing,y=ref.lift[1].y;
  for(const direction of [1,-1]){
   put(loop.x,y,loop.z+loop.rz);
   const start=output.walkMetres;
   for(let j=1;j<=96;j++){
    const a=direction*TAU*j/96;
    walkTo(loop.x+loop.rx*sin(a),y,loop.z+loop.rz*cos(a),'环形玻璃道')
   }
   output.ringMetres+=output.walkMetres-start
  }
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i!==j)ride(i,j);
  ride(0,4,true);
  for(const {from,to} of ref.openings){
   for(let j=0;j<=76;j++){
    const p=pos(...from.map((q,k)=>q+(to[k]-q)*j/76));
    expect(Flight10.fit(p.x,p.y,p.z),'lattice aperture',from,to,j);output.flightSamples++
   }
   output.openings++
  }
  for(const sample of ref.slopeProbes){
   const p=pos(...sample),high=Skins10.support(p.x,p.z,p.y+.008,.0001,-99);
   expect(abs(high-p.y)<.009,'beam height',sample,high);
   expect(Skins10.overlaps(p.x,p.z,p.y-.071,p.y+.03,.005)&&!Flight10.fit(p.x,p.y-.073,p.z),'beam penetration',sample);
   output.slopeProbes++
  }
  const land=pos(...ref.landing);
  for(let j=0;j<=60;j++){
   const y=land.y+3.26-j*3.26/60;
   expect(Flight10.fit(land.x,y,land.z),'roof flight',j);
   output.flightSamples++
  }
  expect(floorStable(land)&&abs(Flight10.base(land.x,land.z,land.y+1)-land.y)<.014,'landing point');
  expect(!Flight10.fit(land.x,land.y-.121,land.z),'roof penetrable');
  output.landings++;
  for(const h of [186,266,306,314]){
   const p=pos(4.5,h,0);
   expect(Skins10.overlaps(p.x,p.z,p.y-.149,p.y+.011,.054)&&abs(surfaceAt(p.x,p.z,p.y+.031)-p.y)<.016,'deck',h)
  }
 }catch(err){
  if(!output.failed.length)output.failed.push([err.message,here(),err.stack?.split('\n').slice(0,2)])
 }finally{
  clear();state.peer=old.peer;state.third=old.third;state.nav=old.nav;state.seat=old.seat;state.time=old.time;sound.enabled=old.sound;
  place(prev.x,prev.z,prev.yaw,prev.pitch,prev.y);state.ride=old.ride;
  for(const key of ['walkMetres','ringMetres'])output[key]=+output[key].toFixed(3)
 }
 return JSON.stringify(output)
})()
