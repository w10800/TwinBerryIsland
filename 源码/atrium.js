// The map on the table is a second, miniature rendering of this island,
// with real positions, roads, topography and live route choices from both seats.
const FallsHall=(()=>{
 R8.seed(8061);
 const {group,model,oak,ipe,brushed,plain,travertine,softGlass,luminous,action,plaque,lerp:L,draw}=R8;
 const {warm,cove,copper,stone}=Haven;
 const hall=group('水幕厅'),m=model(hall),x=-141.12,y=44,z=-60.64;
 const metal=0xb28c61,cream=0xf6ecd9,bronze=0xbe955d;
 const portal=-148.68;
 function beam(x1,x2,v,col=cove){
  m.panel((x1+x2)/2,y+4.833,v,x2-x1,.051,.079,col,luminous)
 }
 function coveRing(cx,cy,cz,w,d,r,c,mat){
  const pts=[];
  for(let i=0;i<=112;i++)pts.push([cx+w*cos(i*TAU/112),cy,cz+d*sin(i*TAU/112)]);
  m.pipe(pts,r,c,mat,10,141)
 }
 // A swept suspended ceiling with a second reveal at the roof edge.
 m.panel(-141.02,43.677,-60.87,17.193,.621,8.79,0xb9af9b,stone,.121);
 m.panel(-141.02,43.969,-60.87,17.24,.062,8.813,0xddd8c9,stone);
 R8.floor(-141.02,-60.87,17.24,8.81,44,.716);
 m.panel(-141.02,49.539,-60.792,17.467,.608,8.937,0xf2e5ca,plain,.192);
 bodyAt(-141.02,-60.8,17.382,8.913,49.144,49.928,'ceiling');
 m.panel(-141.06,49.2,-60.735,17.1,.224,8.761,0xe9e0d0,stone,.093);
 coveRing(x,49.047,z,7.866,3.39,.051,cove,luminous);coveRing(x,49.047,z,7.34,3.12,.016,copper,brushed);
 for(let i=-2;i<=2;i++)beam(x-1.549+i*2.81,x+1.024+i*2.81,z-3.382);
 // Tall sea-facing screen. Water and mist remain in world space outside the glass.
 m.panel(x,46.541,-56.687,16.78,5.27,.038,0xd5efeb,softGlass);
 bodyAt(x,-56.687,16.975,.089,43.983,49.24,'glass');
 for(let i=-2;i<=2;i++){
  let u=x+3.536*i;
  m.panel(u,46.46,-56.703,.036,5.187,.073,0x94a29c,brushed);
  m.panel(u,44.09,-56.695,.19,.182,.196,metal,brushed,.022)
 }
 m.panel(x,44.064,-56.733,16.983,.123,.143,metal,brushed,.033);
 m.panel(x,44.129,-56.809,16.975,.036,.051,cove,luminous);
 for(let k=0;k<=12;k++){
   let u=x-7.83+k*1.304;
   m.panel(u,46.604,-65.066,1.298,5.206,.275,0xcdbdaa,travertine,.037);
   if(k%3===0)m.panel(u+.645,46.266,-64.9,.033,4.217,.038,cove,luminous)
 }
 bodyAt(x,-65.04,16.932,.304,44,49.18);
 for(let v of [44.176,48.83])m.panel(x,v,-64.862,16.49,.069,.034,0xffe2aa,luminous);
 // Brushed lift doors.
 m.panel(-136.451,45.786,-64.803,3.482,3.632,.286,0x826646,brushed,.061);
 for(let k of [-1,1]){
  m.panel(-136.451+k*.769,45.671,-64.647,1.526,3.347,.084,0xada897,brushed,.018);
  m.panel(-136.451+k*1.579,45.722,-64.638,.04,3.428,.039,0xffdc87,luminous)
 }
 plaque(hall,-136.451,47.913,-64.824,'乘梯下山','LIFT    /    TO THE FALLS',2.31);
 m.panel(-132.588,46.68,-60.78,.634,5.382,8.76,0xddc7a6,stone,.148);
 bodyAt(-132.65,-60.824,.781,8.894,44,49.19);
 for(let j=-1;j<=1;j++){
  const at=z+2.175*j;
  m.panel(-133.849,44.199,at,1.25,.36,2.161,0xba8651,oak,.093);
  m.panel(-133.847,44.461,at,1.243,.235,2.167,0xc39568,R8.wool,.117);
  m.panel(-133.387,44.848,at,.32,.78,2.17,0xaf7952,R8.wool,.141);
  m.panel(-133.141,46.503,at,.313,4.93,2.159,0xc7ab87,brushed,.118);
  m.panel(-133.637,44.109,at,1.52,.019,2.043,cove,luminous)
 }
 bodyAt(-133.773,z,1.56,6.63,y,45.254,'seat');
 for(let k of [0,1])nursery.pot(-134.981,44.023,k?-63.753:-57.571,.396,'fig');
 // A sealed east-west passage behind the residential roofs.
 m.panel(-149.017,43.701,-59.473,3.271,.556,3.392,0xc9b498,stone);
 R8.floor(-149.017,-59.473,3.271,3.392,44,.35);
 for(let [v,a] of [[-62.821,4.364],[-57.086,1.073]]){
   m.panel(-149.24,46.426,v,.558,4.868,a,0x635446,R8.frameMat);
   bodyAt(-149.24,v,.57,a,44,49.15,'wall')
 }
 for(let [u,v] of [[-149.31,-64.1],[-149.28,-62.637],[-149.362,-56.75]]){
  for(let j=0;j<5;j++){
   wildStone.stone(u+.237*sin(j),43.98+j*1.24,v,1.241,1.414,1.202,.1*j,.11,1.19,'bank0',.718,true);
   if(j%2===0)nursery.fern(u+.481,44.14+j*.783,v+.27,.88,1.04,j%4)
  }
 }
 m.panel(-149.29,47.713,-59.031,.886,2.941,3.09,0x786a59,R8.frameMat);
 m.panel(-149.63,47.141,-59.046,.19,.076,2.699,cove,luminous);
 // Gallery entry from the midpoint. The door faces the public, western lift landing.
 m.panel(-158.31,44.069,-49.258,18.217,.146,.21,0x82583a,ipe);
 bodyAt(-158.31,-49.287,18.27,.137,44.,45.19,'rail');
 R8.fence(m,[-167.39,-49.194],[-148.993,-49.194],44,1.139,false);
 m.panel(-149.17,46.47,-53.459,.291,4.918,7.64,0xd5c4a6,travertine,.071);
 bodyAt(-149.17,-53.46,.371,7.662,44,49.22);

 for(let u of [-166.663,-160.05,-151.178]){
   m.pole([u,y,-49.54],[u,y+4.72,-49.54],.13,bronze,brushed,20);
   bodyAt(u,-49.54,.26,.26,y,48.9)
 }
 plaque(hall,-160.31,46.39,-59.82,'水幕厅　→','WATER GALLERY',2.932);
 plaque(hall,-149.367,45.986,-55.56,'水幕厅　→','BEHIND THE FALLS',2.067,-PI/2);
 plaque(hall,-149.64,46.57,-58.918,'←  中站','CABLE CAR',1.805,PI/2);
 for(let j=0;j<=7;j++){
   const u=-165.76+j*1.924;
   m.panel(u,y+.009,-57.76,.82,.018,.049,0xcfa352,brushed);
   if(j>1&&j%2===0)nursery.pot(u,y+.018,-59.92,.458,j%3?'palm':'fig')
 }
 // The transit arcade. A brass route strip follows the unobstructed central
 // lane. The map recess and waiting bays remain behind the handrails.
 for(let step=0;step<3;step++){
   let u=-163.131+step*5.035;
   m.panel(u,48.589,-53.323,4.771,.153,7.834,0xe2d4bd,stone,.061);
   for(let k of [-1,1]){
     m.panel(u+2.024*k,48.478,-53.214,.081,.033,6.809,cove,luminous);
     m.panel(u+2.143*k,48.519,-53.214,.044,.074,6.986,metal,brushed);
     m.panel(u+1.08*k,48.48,-52.667,.038,.052,5.382,0xa88660,oak)
   }
   for(let k=0;k<6;k++)m.panel(u-1.593+.644*k,48.48,-56.588,.36,.021,.053,bronze,brushed)
 }
 for(let [u,length] of [[-162.588,3.766],[-156.671,4.013],[-152.948,2.381]]){
   const z0=-50.249;
   m.panel(u,44.221,z0,length,.394,1.001,0x775137,ipe,.091);
   m.panel(u,44.471,z0,length,.165,1.009,0xf3dfb8,R8.wool,.079);
   m.panel(u,44.889,z0+.348,length,.889,.211,0xede3d1,R8.wool,.082,[-.117,0,0]);
   m.panel(u,44.154,z0-.536,length*.88,.018,.024,cove,luminous);
   bodyAt(u,z0,length,1.013,44,45.283,'seat');
   for(let k of [-1,1]){
     const a=u+length*.271*k;
     shifted(a,y,z0+.115,180,()=>furnishings.cube(0,.856,0,.533,.548,.191,k>0?'#386568':'#9d4c35',.092,1,-.152,0,.042));
     m.pole([a,48.529,z0+.181],[a,46.826,z0+.181],.008,bronze,brushed);
     m.disc(a,46.778,z0+.181,.125,.096,metal,brushed,18);
     m.bulb(a,46.656,z0+.181,.171,.163,.171,0xffe1a6,luminous)
   }
 }
 const way=R8.canvasTexture(1280,530,(ctx,w,h)=>{
    ctx.fillStyle='#133839';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#dcbf85';ctx.font='35px Georgia';ctx.fillText('C L O U D F A L L      /      44 M',76,82);
    ctx.font='600 62px "PingFang SC",sans-serif';ctx.fillStyle='#ffefd5';ctx.fillText('水幕中站',72,169);
    const row=(i,title,sub,arrow)=>{
      const y=211+i*99;ctx.strokeStyle='#6a8b7c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(74,y);ctx.lineTo(w-74,y);ctx.stroke();
      ctx.fillStyle='#f5ebd7';ctx.font='500 43px "PingFang SC",sans-serif';ctx.fillText(title,81,y+66);
      ctx.fillStyle='#b3dbcb';ctx.font='29px Georgia';ctx.fillText(sub,551,y+62);
      ctx.fillStyle='#ffdb9d';ctx.font='500 51px sans-serif';ctx.fillText(arrow,1114,y+68)
    };
    row(0,'瀑后水幕厅','THE GALLERY','↖');row(1,'滑车双线','GRAVITY RUN','↗');row(2,'缆车与云顶','SUMMIT LIFT','→')
 },'中站导览');
 m.panel(-149.431,46.064,-53.552,.206,2.149,5.042,0xa27b51,brushed,.053);
 R8.printOn(hall,way,-149.549,46.069,-53.552,4.868,2.019,-PI/2,true);
 m.panel(-149.692,44.346,-53.552,.647,.689,4.819,0xb8a28b,travertine,.076);
 m.panel(-149.773,44.781,-53.552,.53,.285,4.67,0x30482c,ipe,.048);
 bodyAt(-149.794,-53.552,.661,4.829,y,45.147,'planter');
 for(let j=0;j<13;j++)wildStone.grow(-149.841,44.846,-55.71+j*.353,.421,j,1.01,j%3,.841);
 for(let i=0;i<9;i++){
   let a=-164.472+i*1.518;
   for(let k of [-1,1])m.pole([a,44.023,-56+.129*k],[a+.171,44.023,-56],.017,0xc7964c,brushed,6)
 }
 m.panel(-157.676,44.012,-56.289,14.492,.021,.028,metal,brushed);
 m.panel(-157.676,44.012,-55.713,14.492,.021,.028,metal,brushed);
 furnishings.finish();flush();setFrame();

 // A soft-edged elliptical model plinth.
 m.bulb(x,44.28,z,2.191,.257,1.381,0x756451,brushed);
 m.bulb(x,44.578,z,2.36,.477,1.477,0xd9c4a8,stone);
 m.bulb(x,44.853,z,2.981,.164,1.91,0xe4d5c1,stone);
 m.bulb(x,44.961,z,2.941,.108,1.874,0xf6efdc,travertine);
 coveRing(x,44.829,z,2.889,1.862,.019,cove,luminous);
 coveRing(x,45.011,z,2.49,1.591,.019,copper,brushed);
 bodyAt(x,z,5.691,3.41,y,45.31,'seat');
 let table=group('立体岛图',hall,x,45.053,z);
 let seaMap=R8.model(table,false);
 seaMap.bulb(0,-.051,0,2.488,.077,1.58,0x3a9eae,brushed);
 const scale=.0104;
 function toTable(u,v,dy=0){return new V(u*scale,.072+max(0,Ridge.height(u,v))*.0079+dy,v*scale)}
 const pts=[],ink=[],idx=[];
 for(let j=0;j<=110;j++)for(let i=0;i<=180;i++){
   let u=(i-90)*2.23,v=(j-55)*2.15,dist=-coast(u,v),p=toTable(u,v);
   let a=j*181+i;
   pts.push(p.x,dist>0?p.y:.003,p.z);
   const c=color(p.y>.201?'#365740':dist<6.4?'#ddbf82':'#79a369',.84+.23*sin(u*.817)*cos(v*.638));ink.push(c.r,c.g,c.b);
   if(i&&j&&dist>-.71)idx.push(a-182,a-1,a,a-182,a,a-181)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(ink,3));g.setIndex(idx);g.computeVertexNormals();draw(table,g,plain,'岛图',false);
 for(let s of data.sites){
  const p=toTable(s.x,s.z);
  seaMap.panel(p.x,p.y+.04,p.z,s.w*scale,.083,s.d*scale,0xb5814a,plain,0,[0,s.rotation*rad,0])
 }
 for(let a of Ridge.stages)seaMap.pole([a.x*scale,.072+a.hi*.0079+.01,a.z*scale],[(a.x+a.dx)*scale,.082+a.lo*.0079,(a.z+a.l)*scale],.026,0x92fff7,luminous);
 seaMap.hoop(-53*scale,.281,52*scale,.192,.011,cove,brushed,'x',28);
 for(let r of data.routes)for(let i=1;i<r.pts.length;i++){
  const a=toTable(...r.pts[i-1],.027),b=toTable(...r.pts[i],.027);
  seaMap.pole(a.toArray(),b.toArray(),.006,0xe3b983,luminous,6)
 }
 seaMap.end();m.end();wildStone.flush();
 const poi=['cable','race','peak','cave','wheel','park','coral','tea','spring','lookout','terrace','lodge','suite'];
 const cases=poi.map((id,i)=>{
   let dot=group('航标',table),kit=model(dot,false);
   kit.disc(0,.058,0,.009,.116,cove,luminous,8);kit.bulb(0,.121,0,.023,.027,.023,0xffc45d,luminous);kit.end();return dot
 });
 const pair=['#ffb96d','#83f5ff'].map(hue=>{
  let obj=group('光路',table);
  let mat=new T.MeshBasicMaterial({color:hue});
  let sphere=draw(obj,new T.SphereGeometry(.052,20,16),mat,'亮点',false);
  let line=draw(obj,new T.BufferGeometry().setFromPoints([new V()]),mat,'路线',false);
  return {obj,sphere,line}
 });
 const heart=new T.Mesh(new T.SphereGeometry(.068,18,12),new T.MeshBasicMaterial({color:0xfbf8d6}));table.add(heart);heart.visible=false;
 let prior=-1;
 function updateMap(){
  for(let [i,k] of poi.entries()){
   const p=bySpot(k);
   if(!p)continue;
   let v=toTable(p.x,p.z);
   v.y=max(v.y,.121+(p.level||.1)*.0075);
   cases[i].position.copy(v)
  }
 }
 function connect(mark,a,b,h){
  const u=a.clone().add(new V(0,.137,0)),v=b.clone().add(new V(0,.168,0)),c=u.clone().lerp(v,.5);c.y+=h;
  mark.line.geometry.dispose();mark.line.geometry=new T.TubeGeometry(new T.QuadraticBezierCurve3(u,c,v),33,.009,7,false);
  mark.sphere.position.copy(u)
 }
 function change(a,b,goal){
  const id=a*10000+b*100+goal;
  if(prior===id)return;
  prior=id;
  for(let [j,i] of [a,b].entries())connect(pair[j],cases[i].position,cases[goal].position,.877+.305*j);
  heart.position.copy(cases[goal].position);heart.position.y+=.175;heart.visible=true
 }
 function meeting(a,b){
  let A=bySpot(poi[a]),B=bySpot(poi[b]),winner=0,best=Infinity;
  for(let [j,k] of poi.entries()){
    if(a===b)return a;
    if(j===a||j===b)continue;
    const q=bySpot(k);
    let cost=hypot((A.x+B.x)*.5-q.x,(A.z+B.z)*.5-q.z);
    if(cost<best){best=cost;winner=j}
  }return winner
 }
 function start(peer=null){
  updateMap();
  const s={kind:'hall',title:'水幕厅 · 立体岛图',token:peer?.id,pick:peer?6:4,remote:peer?.pick??8,chosen:0,pad:true,ok:false};
  function spin(d){
   s.pick=(s.pick+d+poi.length)%poi.length;s.ok=false
  }
  function tick(dt,axis){
   const p=Trips.together(s);
   if(p&&poi[p.pick])s.remote=p.pick;
   s.pan+=axis.h*dt*.71;
   let target=meeting(s.pick,s.remote);
   change(s.pick,s.remote,target);s.chosen=target;
   Trips.status((p?'我选 ':'起点 ')+bySpot(poi[s.pick]).name+'  ×  '+bySpot(poi[s.remote]).name,
     '相约 · '+bySpot(poi[target]).name+(p?'   两端同步选点':'   蓝色是第二处，可切换')+'　·　点航标选站，拖动环顾');
   for(let j=0;j<2;j++)pair[j].sphere.scale.setScalar(1.+.18*sin(state.time*4+j*.72));
   if(p?.ready&&!s.ok){
     const key=poi[p.target]||poi[target];Trips.finish('hall');s.ok=true;
     Trips.snapshot('水幕厅 · 约在'+bySpot(key).name);s.give=key;s.wait=.297
   }
  }
  function confirm(){
    s.ok=true;const id=poi[s.chosen];
    Trips.finish('hall');Trips.snapshot('水幕厅 · 约在'+bySpot(id).name);
    s.give=id;s.wait=.38;
  }
  s.buttons=[['KeyA','上一处',()=>spin(-1)],['KeyD','下一处',()=>spin(1)],['KeyQ',()=>Trips.together(s)?'同步同伴':'换第二站',()=>{if(!Trips.together(s))s.remote=(s.remote+1)%poi.length;else toast('同伴正在选择另一个地点')}],['KeyE','定下会合点',confirm,'main']];
  s.tap=(u,v)=>{
    if(s.give)return;
    let best=.193,selection=-1;
    for(let [i,o] of cases.entries()){
     let q=o.localToWorld(new V(0,.121,0)).project(cam),d=hypot((q.x-u)*cam.aspect,q.y-v);
     if(q.z<1&&d<best){selection=i;best=d}
    }
    if(selection!==-1){s.pick=selection;s.ok=false;chime()}
  };
  s.enter=()=>tick(0,{h:0,v:0});
  s.tick=(dt,j)=>{
   tick(dt,j);
   if(s.give){s.wait-=dt;if(s.wait<=0){const k=s.give;Trips.leave(true);state.nav=k;toast('集合地点 · '+bySpot(k).name+'　按 M 可传送',3.1)}}
  };
  s.lens=()=>{
   const angle=s.pan+.021,h=clamp(3.051+s.tilt*1.31,1.69,3.493),D=innerHeight>innerWidth?2.88:2.269;
   Trips.gaze(new V(x+sin(angle)*D,y+1.137+h,z-cos(angle)*D),new V(x,y+1.17,z),55);
   cam.fov=clamp(2*Math.atan(.72/cam.aspect)/rad,55,128);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  };
  s.net=()=>({pick:s.pick,ready:+s.ok,target:s.chosen});Trips.begin(s)
 }
 function arrive(p=null){Trips.arrive('hall');start(p)}
 Trips.point('hall','瀑后水幕厅',x,44,-63.693,PI,-.103);
 Trips.shortcuts.hall=start;Trips.receivers.hall=arrive;
 action(x,y,z,4.381,'点亮立体岛图',()=>start(Trips.peer()?.kind==='hall'?Trips.peer():null),()=>abs(P.y-44)<1.67);
 action(-136.54,y,-63.617,2.284,'升降梯 · 选择楼层',Retreat.lift,()=>abs(P.y-44)<1.67,.296);
 action(-158.33,y,-52.6,4.797,'山居公共层 · 选择去向',()=>{
  Trips.pick('云瀑山中站','从带顶廊道也可以直接走到水幕厅。',[
   ['水幕厅','在岛图上选路线',()=>Trips.arrive('hall'),true],['住户电梯','六套住宅与公共空间',Retreat.lift],
   ['滑车起点','驾驶自己的重力滑车',()=>Trips.arrive('race')],['穿林缆车','换乘到山顶',()=>Tram.select(1)]
  ])
 },()=>abs(P.y-44)<1.71);
 Trips.handlers.push(()=>{if(prior===-1)updateMap()});
 return {start,hall,table,meeting,poi,cases}
})();

