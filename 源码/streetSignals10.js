// Municipal details for surveyed intersections. Load after traffic10.
// The live gate is the authority for time and stop position. No vehicle,
// parcel, walking surface or route is replaced here.
const StreetSignals10=(()=>{
 'use strict';
 const {abs,sin,cos,hypot,floor,min,max,PI}=Math;
 const towns=Traffic10.cities,lanes=[],groups=[],supports=[],cells=new Map();
 const white=0xf1ebd9,gold=0xe1b35f,pale=0xddd2bb,dark=0x344752;
 const address=(i,j)=>i*1024+j,cellWidth=104;
 function index(p,type){
   const key=address(floor(p.x/cellWidth),floor(p.z/cellWidth));
   let cell=cells.get(key);
   if(!cell)cells.set(key,cell={signals:[],wells:[]});
   cell[type].push(p)
 }
 const coordinate=(r,d,v=0,h=0)=>{
   const u=r.cross+r.bend(d)+v,y=r.grade(d)+h;
   return r.orientation?[d,y,u]:[u,y,d]
 };
 // A strip is parameterised by true station and lateral offsets. Respect
 // every bend and change of grade, including the sloped stop approaches.
 function paint(kit,r,a,b,l,z,y,c,glow=0,endL=l,endZ=z){
   if(abs(b-a)<1e-5)return;
   const low=min(a,b),high=max(a,b),knots=r.points(low,high);
   const at=(d,start,end)=>coordinate(r,d,start+(end-start)*(d-a)/(b-a),y);
   for(let i=1;i<knots.length;i++){
     const u=knots[i-1],v=knots[i];
     const A=at(u,l,endL),B=at(u,z,endZ),C=at(v,z,endZ),D=at(v,l,endL);
     if(r.orientation)kit.face(A,B,C,D,c,-1,1,1,glow);
     else kit.face(B,A,D,C,c,-1,1,1,glow)
   }
 }
 function plate(kit,r,d,k,w,l,h,c,glow=0){paint(kit,r,d-l/2,d+l/2,k-w/2,k+w/2,h,c,glow)}
 const face=(kit,p,q,d,lo,hi,c)=>{
   const a=[p[0],p[1]+lo,p[2]],b=[q[0],q[1]+lo,q[2]],u=[q[0],q[1]+hi,q[2]],v=[p[0],p[1]+hi,p[2]];
   if(d>0)kit.face(a,v,u,b,c,-1);else kit.face(b,u,v,a,c,-1)
 };
 // Ramps here are part of the existing flush footway. There is no
 // additional raised collision edge on any crossing or traffic island.
 function landing(kit,t,side){
   const {r,walk:d,R,span}=t;
   const k=side*R,m=side*(R+.318),outside=side*(R+.967);
   const at=(l,p,y)=>coordinate(r,d+l,p,y);
   const width=span*.5;
   const ramp=(a,b,y0,y1)=>{
     const lo=at(-width,a,y0),hi=at(width,a,y0),back=at(-width,b,y1),front=at(width,b,y1);
     if((r.orientation?1:-1)*side>0)kit.face(lo,back,front,hi,pale,-1);
     else kit.face(hi,front,back,lo,pale,-1)
   };
   // The marble edge line ends at the sloping apron on each side.
   const flush=side*(R-.094);
   ramp(side*(R-min(.51,max(.18,R-t.tip-.032))),flush,.013,.049);
   ramp(flush,m,.049,.049);
   // An inlaid ochre warning field behind the low lip and a clear
   // diagonal return, not a line of bollards on the pedestrian axis.
   plate(kit,r,d,side*(R+.616),.613,span-.187,.051,gold);
   for(let j=-3;j<=3;j++)plate(kit,r,d+.284*j,side*(R+.616),.473,.037,.055,0xae8347);
   for(let dir of [-1,1]){
     const end=d+dir*(width+.463),start=d+dir*width;
     paint(kit,r,start,end,min(k,outside),max(k,outside),.048,0xb8ae9e,0,min(k,m),max(k,m));
     const a=at(dir*width,k,.0),b=at(dir*(width+.463),k,.0);
     face(kit,a,b,side*dir*(r.orientation?1:-1),.011,.047,0x8b857b);
     plate(kit,r,end,side*(R+.222),.286,.511,.052,0x605f57);
     for(let i=-1;i<=1;i++)plate(kit,r,end+i*.157,side*(R+.222),.24,.035,.054,0x928d7e)
   }
 }
 function arrow(kit,t){
   const {r,s,n,R,dir,side,gate}=t;
   // Existing pair junctions and ordinary approaches already draw lane
   // arrows. Offset roads put only forward markings at mid-block.
   if(t.ink||n.doubleWay||s.b-s.a<24)return;
   const outer=n.edges.filter(u=>u.motor&&u!==s);
   const through=outer.some(u=>u.road===r);
   const toRight=outer.some(u=>u.road!==r&&(u.prev===n?1:-1)===side);
   const turn=gate?gate.turn:!through||s.shift10&&toRight;
   const d=t.stop-dir*4.772;
   if(d<s.a+2.25||d>s.b-2.25||s.openings?.some(g=>g.a<d+2.37&&g.b>d-2.37))return;
   // A four-lane fallback already has paired chevrons at station 11.4.
   // Add only a missing directional movement, away from those chevrons.
   if(!r.j&&!s.shift10&&!turn)return;
   const centre=R*(R>5?.737:.51);
   const draw=(offset,k)=>{
      const seg=(u,v,l,w,e=l,f=w)=>{
        const a=side*(offset+l),b=side*(offset+w),A=side*(offset+e),B=side*(offset+f);
        paint(kit,r,d+dir*u,d+dir*v,min(a,b),max(a,b),.032,white,1,min(A,B),max(A,B))
      };
      if(k===2){
         // Layout follows a folded return service: stem to the driver's
         // right, return arrow on the median side, no right-turn cue.
         seg(-1.364,.544,.327,.526);
         seg(.544,.912,.327,.526,.08,.247);
         seg(.544,.912,-.526,-.327,-.247,-.08);
         seg(.912,1.08,-.247,.247);
         seg(.045,.544,-.526,-.327);
         seg(-.75,.045,-.451,-.404,-.878,.035)
      }else if(!k){
         seg(-1.48,.158,-.094,.094);seg(.158,1.298,-.472,.472,-.034,.034)
      }else{
         const a=(u,v,l,w,e=l,f=w)=>seg(u,v,k*l,k*w,k*e,k*f);
         a(-1.33,.083,-.491,-.271);a(.083,.371,-.491,-.271,-.27,-.05);
         a(.371,.591,-.27,.187,-.083,.187);
         a(.073,.479,.187,.204,.187,.901);a(.479,.868,.187,.901,.187,.204)
      }
      t.addedArrows++
   };
   if(t.folded&&turn){
      draw(R>5?R*.255:centre,2);
      if(s.shift10&&R>5&&through)draw(centre,0)
   }else{
      draw(centre,turn?(toRight?1:-1):0);
      if(s.shift10&&R>5)draw(R*.247,0)
   }
 }
 function stripe(kit,t){
   const {r,s,side,walk:d,stop,R,ink,n}=t;
   const pair=n.doubleWay&&t.existing,shifted=s.shift10;
   if(s.broad&&t.existing){
      t.span=!n.h.j&&!n.v.j?2.836:2.61;
      t.island=true;return
   }
   if(pair){
      // DoubleWay already supplies a 2.534 m zebra and tactile returns.
      // Its outside stop edge sits 7 mm short of the control point.
      t.span=2.534;return
   }
   const base=ink?(ink.hub ? .932 : 1.096):shifted?1.103:1.096;
   // Reuse the original strip centres. Extend only the two exposed ends
   // so existing ink is never covered with a second coplanar surface.
   const spacing=ink ? .866 : shifted ? .818 : .871,bar=ink ? .418 : shifted ? .366 : .384;
   const N=ink?max(2,floor((R-.286)/spacing)):shifted?4:floor((R-.215)/spacing);
   const color=ink?white:shifted?0xf4edd8:0xede5ca;
   const height=ink?(ink.hub ? .032 : .026):.027;
   const half=min(1.406,abs(stop-d)-.394);
   t.span=half*2;t.tip=N*spacing+bar/2;
   for(let j=-N;j<=N;j++){
      const offset=j*spacing;
      if(!t.existing)plate(kit,r,d,offset,bar,t.span,height,color,1);
      else for(let k of [-1,1])plate(kit,r,d+k*(base+half)/2,offset,bar,half-base,height,color,ink?1:0)
   }
   if(!t.existing)s.zebras.push(d);
   if(!t.existing||shifted){
      plate(kit,r,stop,side*R*.5,R-.322,.304,.035,white,1)
   }else if(!ink&&t.gate){
      // The short non-standard fallback line ended 28 cm after the
      // traffic control point. Extend its upstream edge right to the gate.
      const tip=d-t.dir*1.818;
      if((tip-stop)*t.dir>.004)plate(kit,r,(stop+tip)*.5,side*R*.51,R-.308,abs(tip-stop),.031,0xede5ca,1)
   }
   // Both opposing streams keep their original axle centres. The small
   // median waiting area is flush so a folded turning service can pass.
   if(R>=5.32&&!shifted){
      // 0.91 m of contrast and scored paving without a post at its
      // entrance. Keep both ends flush with the carriageway.
      plate(kit,r,d,0,.796,t.span,.041,0xaca995);
      for(let k of [-1,1]){
         plate(kit,r,d,.408*k,.092,t.span,.046,gold,1);
         plate(kit,r,d+k*(half-.063),0,.893,.105,.048,gold,1);
         for(let j=-2;j<=2;j++)plate(kit,r,d+j*.456,.202*k,.231,.083,.047,0x827d6f)
      }
      t.island=true
   }
   for(let k of [-1,1])landing(kit,t,k);
   arrow(kit,t)
 }
 function collect(city,kit){
   const {q}=city,links=new Map(),junctions=q.slow10?.nodes||[];
   for(const l of city.loops)for(const g of l.gates){
     const p=Traffic10.pose(l,g.d,{});
     links.set([g.x,g.z,+g.h,g.s].join('/'),{gate:g,folded:l.folded,station:g.h?p.x:p.z})
   }
   for(const n of junctions){
     const arms=n.edges.filter(s=>s.motor);
     // Apply to all main T/cross junctions and any central turnaround
     // which actually has an unseen Traffic10 control point. Roundabouts
     // have their own tooth markings and island crossing geometry.
     const hub=!n.h.j&&!n.v.j;
     if(!n.main||n.junction10||arms.length<3&&(!hub||!arms.some(s=>
         links.has([n.x,n.z,+s.road.orientation,s.prev===n?-1:1].join('/')))))continue;
     const group={q,n,city,legs:[]};groups.push(group);
     for(const s of arms){
       const r=s.road,h=r.orientation,prev=s.prev===n,dir=prev?-1:1,side=h?dir:-dir;
       const center=h?n.x:n.z,edge=prev?s.a:s.b,ink=prev?s.inkA:s.inkB;
       const control=links.get([n.x,n.z,+h,dir].join('/'));
       const original=s.zebras.find(z=>abs(z-edge)<5);
       const walk=original??edge-dir*1.98;
       const stop=control?.station??ink?.stop??edge-dir*3.978;
       const gate=control?.gate;
       const source=gate||{shift:24*R8.hash(n.x|0,n.z|0)+(h?0:12),h,centre40:n.centre40};
       const t={q,city,n,r,s,dir,side,center,edge,walk,stop,gate,source,ink,existing:original!==undefined,
           R:s.radius?s.radius(walk):s.driveWidth*.5,folded:!!control?.folded,span:0,addedArrows:0,island:false};
       stripe(kit,t);group.legs.push(t);lanes.push(t)
     }
   }
 }

 // Repeaters face upstream on the far side of the junction. The post
 // stands behind the landing strip, never in the median or coach envelope.
 // Leave the two-sided directory and both arrival points free.
 const occupied=(x,z,y,r,h)=>{
   for(const b of walls.get(locKey(x,z))||blank){
     if(b.top<y+.071||b.bottom>=y+h||!hit(b,x,z,r))continue;
     return true
   }
   return Skins10.overlaps(x,z,y+.146,y+h,r)
 };
 function install(t,legs){
   const {n,r,q,dir,side,center,edge,R}=t,h=r.orientation;
   const opposite=legs.find(v=>v.r===r&&v!==t);
   const half=abs(center-edge),roadside=opposite?.R||R;
   const yaw=h?dir*PI/2:dir>0?0:PI;
   // In order of preference: a clear patch beyond the opposite zebra,
   // then the outer corner on the near side of an offset junction.
   const attempts=opposite?
      [4.81,5.78,7.24,8.74,10.14,11.74,13.62,15.02,16.46,18,20,22,24,27,31].map(k=>half+k):[];
   attempts.push(-half+1.59,-half+.96);
   for(let k of [5.29,6.82,8.2,9.46,10.98,12.32,13.94,15.5,18,21,24,27,31])attempts.push(-half-k);
   for(let u of attempts){
      const radius=u>0?roadside:R,station=center+dir*u;
      if(station<r.a||station>r.b)continue;
      for(let inset of [.631,.962,.421,1.117]){
         const foot=SlowStreets10.half(q,r,station)-inset;
         if(Boulevard10.doorway(q,r,station,side*foot))continue;
         const [x,y,z]=coordinate(r,station,side*foot);
         if(!r.j&&abs(foot-SlowStreets10.pavement(q,r,station))<1.31)continue;
         if(abs(x-q.x-22.4)<3.32&&abs(z-q.z-22.4)<4.877)continue;
         if(abs(x-q.x)<21.31&&abs(z-q.z)<21.31)continue;
         if(legs.some(v=>abs((v.r.orientation?x:z)-v.walk)<v.span/2+.718&&
            abs((v.r.orientation?z:x)-v.r.cross-v.r.bend(v.walk))<v.R+1.614))continue;
         if(legs.some(v=>{
            const line=v.r,d=line.orientation?x:z,w=SlowStreets10.pavement(q,line,d);
            return abs(abs((line.orientation?z:x)-line.cross-line.bend(d))-w)<.94
         }))continue;
         if((q.trees||[]).some(([a,b])=>(x-a)**2+(z-b)**2<3.12))continue;
         if(q.lights.some(([a,b])=>hypot(x-a,z-b)<2.15))continue;
         if(q.buildings.some(b=>b.street===r&&abs((h?b.x:b.z)-station)<3.585))continue;
         if((q.civicSites||[]).some(a=>abs(a.x-x)<4.57&&abs(a.z-z)<q.sz*.5))continue;
         const ground=surfaceAt(x,z,y);
         if(abs(ground-y)>.081||occupied(x,z,y,.62,6.71))continue;
         // Avoid spans through overhead road decks or existing sign panels.
         const reach=foot-max(1.78,radius*.476);
         let blocked=false;
         for(let f=0;f<=reach+.72;f+=.68){
           const a=x+f*cos(yaw),b=z-f*sin(yaw);
           if(occupied(a,b,y+4.914,.354,1.571)){blocked=true;break}
         }
         if(blocked)continue;
         const base={x,y:ground,z,yaw,reach,dir,station,t};
         const head={x:x+reach*cos(yaw),y:ground+5.334,z:z-reach*sin(yaw)};
         base.head=head;
         block(x,z,.237,.237,0,ground-.073,ground+6.211,'post');
         block((x+head.x)/2,(z+head.z)/2,reach+1.823,.371,yaw/rad,ground+5.814,ground+6.143,'beam');
         block(head.x,head.z,1.693,.427,yaw/rad,head.y-.341,head.y+.529,'signal');
         supports.push(base);index(base,'signals');t.post=base;return
      }
   }
 }
 for(const city of towns){
   const q=city.q;
   if(q.marine||!q.slow10)continue;
   const kit=streetKit10(q.near,q.trim?.material||R8.plain,q.name+' · 行人过街');
   collect(city,kit);kit.end();
   // Recessed sockets sit just below Nature10's detailed tree grates,
   // so the trunk is rooted when the much finer grate leaves its LOD.
   for(const [x,z,h] of q.trees){
     const y=q.streetY(x,z),r=max(.734,min(.969,h*.061+.236));
     index({x,y,z,r},'wells')
   }
 }
 for(const g of groups)for(const lane of g.legs)install(lane,g.legs);
 // Signal heads can share meshes even when their local aspect differs.
 // Static placements and a single coloured active lens are separate.
 const root=R8.group('街口 · 高位信号与树池',scene);
 const metal=R8.phong('路口 · 石墨灰',0xffffff,32,0x343f47,{vertexColors:true});
 function unit(build){
   const g=new T.Group(),m=R8.model(g,false);build(m);m.end();
   return g.children[0].geometry
 }
 const poleGeometry=unit(m=>{
   m.disc(0,3.022,0,.085,6.161,dark,metal,9);
   m.disc(0,.138,0,.178,.353,0x48565c,metal,10);
   m.disc(0,.474,0,.118,.447,0x536369,metal,9);
   m.disc(0,5.921,0,.138,.409,dark,metal,9);
   m.disc(0,6.176,0,.104,.092,0xbac8c4,metal,9);
   for(let h of [.573,.684])m.disc(0,h,0,.122,.071,h>.6?0xf4b654:0xe4ded0,metal,9)
 });
 const housing=unit(m=>{
   m.panel(0,.422,0,.091,.454,.112,dark,metal);
   m.panel(0,0,0,1.664,.631,.217,0x222d31,metal);
   // Rear service covers are visible at walking height on the far
   // approach. Press a bevel round each one and tie the centre cover to
   // the riser. Back plates carry no colour that could read as a signal.
   const rim=(x,r,d)=>[
      [x-r,d,.143],[x+r,d,.143],[x+r,-d,.143],[x-r,-d,.143]
   ];
   for(let i=-1;i<=1;i++){
      const u=.532*i,a=rim(u,.246,.26),b=rim(u,.224,.234);
      for(let j=0;j<4;j++){
         a[j][2]=.107;
         const k=(j+1)%4;
         const lo=[a[k][0],a[k][1],.107];
         m.face(a[j],b[j],b[k],lo,[0x65777c,0x334446,0x253539,0x4f6467][j],metal)
      }
      m.face(b[3],b[2],b[1],b[0],0x44565a,metal);
      if(i)for(let k=-1;k<=1;k++){
         m.panel(u,.063*k,.152,.304,.021,.023,0x29393d,metal);
         m.panel(u,.063*k+.012,.151,.307,.006,.026,0x87958f,metal)
      }
      for(let k of [-1,1])m.pole([u+k*.189,.196,.14],[u+k*.189,.196,.158],.014,0xa0ada9,metal,6)
   }
   m.panel(0,.107,.157,.087,.614,.065,0x344649,metal);
   for(let h of [-.142,.193])m.panel(0,h,.184,.177,.047,.04,0x899692,metal);
   for(let k of [-1,1]){
     m.panel(0,.288*k,-.115,1.597,.023,.018,0xe4cc93,metal);
     m.panel(.787*k,0,-.115,.023,.584,.018,0xe4cc93,metal)
   }
   for(let i=-1;i<=1;i++){
     const x=i*.517;
     m.pole([x,0,-.094],[x,0,-.142],.211,0x354045,metal,12);
     m.pole([x,0,-.139],[x,0,-.159],.169,0x121b21,metal,12);
     m.panel(x,.209,-.216,.441,.037,.23,0x212d35,metal);
     for(let k of [-1,1])m.panel(x+.19*k,.152,-.221,.041,.117,.197,dark,metal,0,[0,0,-k*.456])
   }
 });
 const skirt=unit(m=>{
   const p=(j,r,h)=>[r*sin(j*PI/8),h,r*cos(j*PI/8)];
   for(let j=0;j<16;j++){
     m.face(p(j,1.016,-.163),p(j+1,1.016,-.163),p(j+1,1.016,.042),p(j,1.016,.042),0x6b6861,metal);
     m.face(p(j,.84,.049),p(j+1,.84,.049),p(j+1,1.016,.042),p(j,1.016,.042),j%4?0xb7ab96:0xa4998a,metal);
     m.face(p(j,.001,.048),p(j+1,.001,.048),p(j+1,.84,.048),p(j,.84,.048),0x374040,metal)
   }
 });
 function batch(name,geometry,material,cap,tinted=false){
   const m=new T.InstancedMesh(geometry,material,max(1,cap));
   if(tinted)m.setColorAt(0,new T.Color());
   m.name=name;m.count=0;m.visible=false;m.frustumCulled=false;
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   if(tinted)m.instanceColor.setUsage(T.DynamicDrawUsage);
   m.receiveShadow=!material.isMeshBasicMaterial;root.add(m);return m
 }
 const cap=supports.length;
 const mast=batch('路口 · 立杆',poleGeometry,metal,cap);
 const arm=batch('路口 · 挑臂',new T.BoxGeometry(),new T.MeshPhongMaterial({color:dark}),cap);
 const head=batch('路口 · 信号灯板',housing,metal,cap);
 const lamp=batch('路口 · 通行灯芯',new T.CircleGeometry(.163,18).rotateY(PI),new T.MeshBasicMaterial(),cap,true);
 const tree=batch('铺装 · 树穴基环',skirt,metal,320);
 const colors=[new T.Color(2.24,.034,.018),new T.Color(2.185,.84,.027),new T.Color(.017,1.641,.31)];
 const matrix=new T.Matrix4(),scale=new V(),active=[];
 function put(m,x,y,z,a,w=1,h=1,d=1){
   if(m.count>=m.instanceMatrix.count)return;
   matrix.makeRotationY(a).scale(scale.set(w,h,d)).setPosition(x,y,z);
   m.setMatrixAt(m.count++,matrix)
 }
 function write(m){
   m.visible=m.count>0;
   if(!m.visible)return;
   for(const b of [m.instanceMatrix,m.instanceColor])if(b){
     b.clearUpdateRanges?.();b.addUpdateRange?.(0,b.itemSize*m.count);b.needsUpdate=true
   }
 }
 const aspect=({city,source})=>{const f=Traffic10.phase(source,city.clock);return f<9?2:f<11?1:0};
 let lastX=Infinity,lastY=Infinity,lastZ=Infinity,lastQuality=-1;
 const prev=[];
 function refresh(camera,quality=1,force=false){
   const {x,y,z}=camera.position;
   let update=force||quality!==lastQuality||(x-lastX)**2+(z-lastZ)**2+(y-lastY)**2>.747;
   if(update){
     const lightRange=quality===0?154:quality===1?208:253,treeRange=quality===0?69:quality===1?94:114;
     lastX=x;lastY=y;lastZ=z;lastQuality=quality;
     active.length=0;mast.count=arm.count=head.count=tree.count=0;
     const i=floor(x/cellWidth),j=floor(z/cellWidth),pad=Math.ceil(lightRange/cellWidth);
     for(let a=i-pad;a<=i+pad;a++)for(let b=j-pad;b<=j+pad;b++){
       const cell=cells.get(address(a,b));if(!cell)continue;
       for(const u of cell.signals){
         if((x-u.x)**2+(z-u.z)**2+(y-u.head.y)**2>lightRange**2)continue;
         const A=u.yaw,X=cos(A),Z=-sin(A),c=u.head,mid=(u.reach+.89)*.5;
         active.push(u);put(mast,u.x,u.y,u.z,A);
         put(arm,u.x+X*mid,u.y+5.941,u.z+Z*mid,A,u.reach+.89,.184,.158);
         put(head,c.x,c.y,c.z,A)
       }
       if(abs(i-a)>2||abs(j-b)>2)continue;
       for(const p of cell.wells){
         if((x-p.x)**2+(z-p.z)**2+(y-p.y)**2<=treeRange**2)put(tree,p.x,p.y,p.z,0,p.r,1,p.r)
       }
     }
     write(mast);write(arm);write(head);write(tree)
   }
   let dirty=update;lamp.count=0;
   for(const post of active){
      const k=lamp.count,id=aspect(post.t);
      if(!update&&prev[k]===id){lamp.count++;continue}
      const c=post.head,a=post.yaw,r=(1-id)*.517;
      put(lamp,c.x+r*cos(a)-.169*sin(a),c.y,c.z-r*sin(a)-.169*cos(a),a);
      lamp.setColorAt(k,colors[id]);dirty=true;prev[k]=id
   }
   if(dirty)write(lamp);
   root.visible=lamp.count+tree.count>0
 }
 detailCallbacks.push(refresh);
 return {groups,lanes,supports,root,aspect,refresh,active,tree,lamp}
})();
