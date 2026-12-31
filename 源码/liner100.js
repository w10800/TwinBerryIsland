// Outer islands. The same metre-based curves drive the timetable, car bodies,
// seat sockets, cameras and the two kerbside stops on each road.
const Liner100=(()=>{
 'use strict';
 const {group,model,plaque,smooth:S,lerp:L}=R8;
 const saved=frame.clone();setFrame();
 const root=group('城际观光 · 海岬线'),lines=[],stops=[],byTown=new Map();
 const towns=new Map(Boroughs10.towns.map(q=>[q.key,q]));
 const {stop,turn,walk}=Boulevard10.section,lane=Boulevard10.lanes[5],dwell=5.45,reach=571;
 const cardinal={N:[0,-1,'北'],S:[0,1,'南'],E:[1,0,'东'],W:[-1,0,'西']};
 const mod=(x,y)=>x-y*Math.floor(x/y),angle=t=>Math.atan2(sin(t),cos(t));
 const sky=0xf4f1e2,ink=0x183543,sea=0x117d82,frost=0x91d7ce,coal=0x1b272d,gold=0xf2b55a,metal=0xbbc9c9;
 const paint=R8.phong('海岬 · 珠光搪漆',0xffffff,71,0x75858c,{vertexColors:true});
 const glow=R8.phong('海岬 · 迎宾灯带',0xffffff,43,0x757f86,{vertexColors:true,emissive:0xffedbb,emissiveIntensity:.21});
 function terminal(line,side){
   const r=line.road,q=towns.get(side?r.b:r.a),port=side?r.portB:r.portA;
   const [dx,dz,dir]=cardinal[port],edge=.79*(dx?q.w:q.d),yaw=Math.atan2(dx,-dz);
   const at=(u,v)=>({x:q.x+u*dx-v*dz,z:q.z+u*dz+v*dx,y:q.G});
   const a={index:stops.length,q,side,line,port,at,edge,dir,dx,dz,yaw,...at(stop,walk)};
   let list=byTown.get(q.key);if(!list)byTown.set(q.key,list=[]);
   list.push(a);stops.push(a);return a
 }
 // Relative to the road survey the right-hand lane has negative offset
 // A→B and positive offset B→A. The turning pocket is wholly outside the crossing.
 // Timetable speeds obey both a curve limit and forward/backward braking
 // envelopes. Sampling uses a cubic tangent at each joint, including grades.
 function alignment(a,b){
   const road=a.line.road,nodes=[],r=road.row;
   let length=0;
   function add(p,v){
     const old=nodes[nodes.length-1];
     if(old){
       const dx=p.x-old.x,dz=p.z-old.z,d=hypot(dx,dz);
       if(d<.005)return;
       old.len=d;old.sx=dx/d;old.sz=dz/d;old.sy=(p.y-old.y)/d;length+=d
     }
     nodes.push({x:p.x,y:p.y,z:p.z,d:length,v})
   }
   function inTown(q,from,to,sign){
     const n=Math.ceil(abs(from-to)/7.3);
     for(let i=0;i<=n;i++){
       const u=L(from,to,i/n);
       add(q.at(u,lane*sign),u<71?8.33:13.16)
     }
   }
   inTown(a,stop,a.edge,1);
   for(let j=1;j<r.length-1;j++){
     const p=r[a.side?r.length-1-j:j],k=a.side?lane:-lane;
     const x=p.x+k*p.nx,z=p.z+k*p.nz;
     add({x,z,y:Arteries10.surface(x,z,p.y)??p.y},22.31)
   }
   inTown(b,b.edge,turn,-1);
   const arc=length;
   for(let j=1;j<=56;j++){
     const t=j*PI/56;add(b.at(turn-lane*sin(t),-lane*cos(t)),6.49)
   }
   add(b.at(stop,lane),0);
   const n=nodes.length;
   nodes[0].v=0;
   for(let j=0;j<n;j++){
     const p=nodes[j],u=nodes[max(j-1,0)],v=nodes[min(j,n-2)];
     const bend=abs(u.sx*v.sz-v.sx*u.sz)*2/(u.len+v.len);
     const k=1/hypot(u.sx+v.sx,u.sz+v.sz);
     p.tx=(u.sx+v.sx)*k;p.tz=(u.sz+v.sz)*k;p.ty=(u.sy+v.sy)*.5;
     if(j)p.v=min(p.v,sqrt(3.03/max(.000001,bend)),sqrt(u.v*u.v+5.5*u.len))
   }
   for(let j=n-2;j>=0;j--){
     const p=nodes[j],f=nodes[j+1];p.v=min(p.v,sqrt(f.v*f.v+6.76*p.len))
   }
   // Each knot stores a continuous metre/time coordinate. Hidden routes
   // only advance the timetable, never update suspended scene transforms.
   const data=new Float32Array(n*9);
   let t=dwell;
   for(let j=0;j<n;j++){
     const p=nodes[j];
     data.set([t,p.d,p.x,p.y,p.z,p.tx,p.ty,p.tz,p.v],j*9);
     if(j<n-1)t+=2*p.len/(p.v+nodes[j+1].v)
   }
   a.to=b;a.data=data;a.length=length;a.time=t;a.arc=arc
 }
 function sample(a,t,p={}){
   const g=a.data;let i=0,j=g.length/9-1;
   while(j-i>1){const n=(i+j)>>1;if(g[n*9]>t)j=n;else i=n}
   i*=9;j*=9;
   const dt=clamp(t-g[i],0,g[j]-g[i]),span=g[j+1]-g[i+1];
   const speed=g[i+8]+(g[j+8]-g[i+8])*dt/(g[j]-g[i]);
   const u=clamp((speed+g[i+8])*.5*dt/span,0,1),v=1-u;
   const h=u*u*(3-2*u),w=v*v*u*span,k=-u*u*v*span;
   const dh=6*v*u/span,dw=v*(1-3*u),dk=u*(3*u-2);
   const ex=g[j+2]-g[i+2],ey=g[j+3]-g[i+3],ez=g[j+4]-g[i+4];
   const dx=dh*ex+dw*g[i+5]+dk*g[j+5],dz=dh*ez+dw*g[i+7]+dk*g[j+7];
   const inv=1/sqrt(dx*dx+dz*dz);
   p.x=g[i+2]+h*ex+w*g[i+5]+k*g[j+5];
   p.y=g[i+3]+h*ey+w*g[i+6]+k*g[j+6];
   p.z=g[i+4]+h*ez+w*g[i+7]+k*g[j+7];
   p.s=dx*inv;p.c=-dz*inv;p.yaw=Math.atan2(p.s,p.c);
   p.pitch=Math.atan((dh*ey+dw*g[i+6]+dk*g[j+6])*inv);
   p.d=g[i+1]+span*u;
   if(p.d>a.edge-stop-2&&p.d<a.arc-a.to.edge+turn+2){
     const rear=Arteries10.surface(p.x-p.s*1.572,p.z+p.c*1.572,p.y)??p.y-1.572*sin(p.pitch);
     const front=Arteries10.surface(p.x+p.s*1.572,p.z-p.c*1.572,p.y)??p.y+1.572*sin(p.pitch);
     p.y=.5*(rear+front);p.pitch+=clamp(Math.atan((front-rear)/3.144)-p.pitch,-.012,.012)
   }
   p.speed=speed;p.a=a;p.t=t;p.open=min(S(.08,.59,t),1-S(dwell-.74,dwell-.15,t));
   return p
 }
 function setCar(o,time){
   const l=o.line;
   o.age=mod(time,l.cycle);
   const a=o.age<l.a.time?l.a:l.b;
   return sample(a,o.age-a.start,o.p)
 }
 for(let road of Arteries10.routes){
   const code=(road.id?'R':'H')+String(road.id+1).padStart(2,'0');
   const l={road,code,cars:[],x0:1e8,z0:1e8,x1:-1e8,z1:-1e8,last:null};
   const a=l.a=terminal(l,0),b=l.b=terminal(l,1);
   alignment(a,b);alignment(b,a);
   a.start=0;b.start=a.time;
   for(let p of [...road.row,a.q,b.q]){
     l.x0=min(l.x0,p.x);l.x1=max(l.x1,p.x);l.z0=min(l.z0,p.z);l.z1=max(l.z1,p.z)
   }
   l.cycle=a.time+b.time;
   const n=Math.ceil(l.cycle/19.6);
   l.interval=l.cycle/n;
   for(let slot=0;slot<n;slot++){
     const o={line:l,slot,p:{},age:0,brake:false};
     setCar(o,(slot+R8.hash(road.id,91))*l.interval);
     l.cars.push(o)
   }
   lines.push(l)
 }
 // Shared enamel timetable at the kerb. The mast sits at 21.275 m; the
 // remaining path to the town's planting row is kept clear at foot level.
 const stopTemplate=new T.Group();
 {
   const m=model(stopTemplate,false);
   m.disc(-.954,.135,0,.112,.186,metal,paint,8);
   m.disc(-.954,1.436,0,.075,2.76,sea,paint,8);
   m.panel(-.954,1.351,0,.192,.668,.209,ink,paint,.057);
   for(let j=0;j<4;j++)m.panel(-.851,1.53-j*.129,0,.024,.036,.129,j===0?gold:sky,paint);
   m.panel(0,2.466,0,2.136,.612,.138,ink,paint,.051);
   m.panel(.02,2.821,0,2.203,.074,.548,sea,paint,.031);
   m.panel(.015,2.873,0,1.911,.033,.427,ink,paint);
   m.panel(.02,2.77,.216,2.029,.023,.062,sky,glow);
   m.panel(.02,2.14,.006,2.038,.031,.159,gold,paint);
   // Local -Z points out of town. Align the boarding edge with the
   // coach's real curb point, 4.091 m ahead of the timetable.
   m.panel(-1.413,.069,-2.655,.233,.014,5.123,sea,paint);
   for(let j=0;j<6;j++)m.panel(-1.412,.081,-.431-j*.827,.149,.011,.37,sky,paint);
   m.panel(-1.005,.067,-4.091,.534,.016,2.313,gold,paint);
   for(let j=-3;j<=3;j++)m.panel(-1.005,.08,-4.091+j*.314,.41,.012,.046,ink,paint);
   for(let s of [-1,1]){
     m.panel(-.506,.069,-4.091+s*1.254,1.781,.012,.062,sky,paint);
     m.panel(-.511,.079,-4.091+s*.158,.512,.012,.076,sea,paint,0,[0,-s*.591,0])
   }
   m.end()
 }
 for(let a of stops){
   const p=a.at(stop-4.091,walk+.079),g=group(a.line.code+' · '+a.q.name,root,p.x,p.y,p.z,-a.yaw);
   const post=a.at(stop-4.091,walk-.875);
   g.add(stopTemplate.clone());a.platform104=g;
   R8.visibility(g,p.x,p.y+1.3,p.z,197);
   const style={bg:'#0d444d',ink:'#fffced',rim:'#bae4c8'};
   for(let face of [-1,1])plaque(g,0,2.46,.079*face,a.line.code+'  往'+a.to.q.name,
       a.q.name+' · '+a.dir+'口    /    '+(a.length/1000).toFixed(1)+' KM',2.043,face<0?PI:0,style);
   bodyAt(post.x,post.z,.193,.193,p.y,p.y+2.807,'post');
   bodyAt(p.x,p.z,2.105,.166,p.y+2.137,p.y+2.796,'sign',-a.yaw/rad);
   a.action=R8.action(a.x,a.y,a.z,3.22,'观光接驳 · 往'+a.to.q.name,()=>menu(a.q,a),()=>true,.25)
 }
 frame.copy(saved);

 // Low-floor, panoramic electric coach. Local +Z is the nose, -X the
 // pavement. A shared hull serves all lines; only close vehicles own doors.
 const crew=CabinCrew10.pool('host'),places=[[.516,.986,1.247,undefined,1.318,1.69,.19,.57,.596,1.627],[-.485,.96,-1.586,undefined,.548]];
 const detailed=new T.Group(),door=group('移门',detailed),trim=group('饰面',detailed);
 {
   const m=model(detailed,false),d=model(door,false),q=model(trim,false);
   const glass=CabinCrew10.laminate(R8.softGlass.clone());
   CabinCrew10.blades(q,.94,1.175,2.392,.118,coal,paint);
   CabinCrew10.stopLamp(detailed,2.404,-2.32,.901,.826,[.946,-2.535,.167,.091]);
   CabinCrew10.wheel(trim,q,places[0],ink,paint);
   m.panel(.516,.74,1.228,.461,.338,.408,ink,paint,.043);
   m.panel(.516,.905,1.221,.603,.162,.504,sea,R8.wool,.063);
   m.panel(.516,1.259,.976,.617,.707,.137,sea,R8.wool,.057,[-.091,0,0]);
   q.panel(.516,1.657,.937,.379,.151,.128,sky,R8.wool,.051);
   q.panel(.516,.566,1.64,.656,.064,.417,ink,paint);
   m.panel(.516,1.018,2.038,.82,.26,.425,ink,paint,.065);
   m.panel(0,1.238,-2.339,2.042,.373,.138,sea,paint,.041);
   m.panel(0,1.429,-2.334,2.045,.062,.104,ink,paint);
   m.panel(0,1.078,-2.484,1.237,.169,.064,ink,paint);
   for(let j=0;j<4;j++)q.panel(0,1.015+j*.039,-2.518,1.169,.015,.026,metal,paint,0,[.278,0,0]);
   m.panel(0,2.404,-2.298,.951,.059,.032,0x87262c,paint);
   m.panel(0,.315,0,2.127,.28,4.973,ink,paint,.122);
   m.panel(0,.478,0,2.163,.105,4.896,sea,paint,.048);
   m.panel(0,.534,0,2.048,.027,4.662,0xd5c5a9,R8.oak);
   m.panel(0,2.593,0,2.218,.19,4.884,sky,paint,.094);
   m.panel(0,2.485,0,2.171,.068,4.82,ink,paint,.032);
   m.panel(0,2.709,0,1.761,.068,3.546,ink,paint,.031);
   for(let j=-5;j<=5;j++)q.panel(0,2.747,j*.306,1.714,.012,.024,metal,paint);
   for(let s of [-1,1]){
     m.panel(s*.823,2.428,0,.078,.027,4.41,sky,glow);
     m.panel(0,.832,s*2.257,2.174,.693,.497,sky,paint,.142);
     m.panel(0,.681,s*2.492,1.937,.223,.043,sea,paint,.021);
     m.panel(0,s>0?1.756:1.906,s>0?2.287:-2.269,1.977,s>0?1.348:1.059,.045,frost,glass,0,[-s*.118,0,0]);
     m.panel(0,2.329,s*2.233,2.074,.273,.131,ink,paint,.053);
     for(let k of [-1,1]){
       m.pole([k*1.009,1.009,s*2.36],[k*1.003,2.54,s*2.181],.076,ink,paint,10);
       if(s>0){
         m.panel(k*.695,.928,2.495,.535,.18,.046,ink,paint,.022);
         m.panel(k*.697,.972,2.52,.462,.034,.016,sky,glow);
         for(let x of [.566,.719])q.pole([k*x,.889,2.517],[k*x,.889,2.536],.046,sky,glow,11);
         q.panel(k*.871,.893,2.531,.094,.037,.013,gold,R8.luminous);
         q.pole([k*.962,1.385,2.345],[k*1.123,1.55,2.324],.024,ink,paint,8);
         q.panel(k*1.121,1.575,2.324,.137,.274,.089,ink,paint,.037);
         q.panel(k*1.121,1.577,2.277,.107,.203,.011,metal,paint)
       }else{
         m.panel(k*.848,.96,-2.493,.241,.376,.061,ink,paint,.03);
         m.panel(k*.927,.969,-2.524,.043,.311,.016,0xdd3127,R8.luminous);
         m.panel(k*.826,.946,-2.521,.167,.091,.016,0xbb2d26,paint);
         q.panel(k*.82,1.054,-2.524,.152,.046,.018,gold,paint);
         q.panel(k*.82,.845,-2.524,.142,.034,.018,sky,paint)
       }
     }
     q.panel(0,.87,s*2.517,.507,.128,.027,ink,paint);
     for(let k=-1;k<=1;k++)q.panel(k*.077,.885,s*2.534,.049,.059,.018,k===0?gold:frost,paint);
     if(s>0)q.panel(0,2.332,2.303,1.19,.037,.011,gold,R8.luminous);
     for(let [z,width] of s===1?[[0,4.463]]:[[-1.63,1.204],[1.213,2.042]]){
       m.panel(s*1.025,.805,z,.11,.591,width,sky,paint);
       m.panel(s*1.083,.685,z,.009,.098,width,sea,paint);
       m.panel(s*1.032,1.757,z,.028,1.312,width,frost,glass);
       m.panel(s*1.034,1.068,z,.118,.081,width,ink,paint);
       m.panel(s*1.034,2.357,z,.109,.168,width,sea,paint)
     }
     for(let z of [-1.03,.193,1.53])m.pole([s*1.03,.987,z],[s*1.03,2.459,z],.044,ink,paint,9);
     for(let wx of [-1,1]){
       const g=group('车轮'+wx+' '+s,detailed,wx*1.019,.364,s*1.572),w=model(g,false);
       w.pole([-.131,0,0],[.131,0,0],.361,coal,paint,16);
       w.pole([wx*.133,0,0],[wx*.147,0,0],.219,metal,paint,15);
       w.pole([wx*.149,0,0],[wx*.156,0,0],.084,sea,paint,11);
       for(let j=0;j<5;j++){
         const t=TAU*j/5;
         w.pole([wx*.15,.098*cos(t),.098*sin(t)],[wx*.15,.188*cos(t),.188*sin(t)],.024,ink,paint,6)
       }
       w.end()
     }
     for(let z of [-1.622,-.434]){
       m.panel(s*.485,.698,z,.664,.304,.419,ink,paint,.056);
       m.panel(s*.485,.895,z,.798,.131,.537,0x6ca6a4,R8.wool,.063);
       m.panel(s*.485,1.213,z-.243,.779,.686,.152,0xb5d4c9,R8.wool,.072,[-.139,0,0]);
       q.panel(s*.485,1.541,z-.279,.577,.164,.141,sky,R8.wool,.064);
       q.pole([s*.088,.895,z-.153],[s*.088,1.136,z-.153],.026,metal,paint);
       q.panel(s*.088,1.132,z,.074,.065,.344,ink,paint,.026)
     }
     // The right-side shelf stops short of the driver's footwell.
     if(s<0){
       m.panel(-.659,.736,1.551,.652,.291,.882,sea,paint,.072);
       m.panel(-.659,.918,1.551,.667,.084,.881,0xd8cbb3,R8.oak,.037)
     }
     q.pole([s*.899,.539,1.974],[s*.899,2.404,1.974],.032,metal,paint,9)
   }
   d.panel(-1.082,.773,-.419,.058,.592,1.202,sea,paint,.027);
   d.panel(-1.082,1.72,-.419,.028,1.316,1.202,frost,glass);
   for(let z of [-1,.162])d.panel(-1.094,1.48,z,.063,1.927,.066,ink,paint);
   d.panel(-1.089,1.087,-.419,.067,.057,1.194,sky,paint);
   d.panel(-1.089,2.337,-.419,.064,.16,1.194,sea,paint);
   d.panel(-1.121,.728,-.419,.012,.098,1.194,sky,paint);
   m.end();q.end();d.end()
 }
 const pool=[],batches=[],matrix=new T.Matrix4(),rotation=new T.Quaternion(),angles=new T.Euler(),anchor=new V(),one=new V(1,1,1);
 {
   const prototype=new T.Group(),m=model(prototype,false);
   m.panel(0,.754,0,2.168,.918,4.893,sky,paint);
   m.panel(0,.605,0,2.176,.205,4.941,sea,paint);
   m.panel(0,1.801,0,2.091,1.31,4.627,ink,paint);
   m.panel(0,2.537,0,2.216,.211,4.846,sky,paint);
   for(let s of [-1,1]){
     m.pole([-1.154,.364,s*1.57],[1.154,.364,s*1.57],.36,coal,paint,7);
     m.panel(0,.918,s*2.474,1.921,.092,.036,s>0?sky:0xd44936,R8.luminous);
     m.panel(0,1.819,s*.881,2.109,1.222,.097,sky,paint);
     m.panel(s*1.051,2.099,0,.013,.118,4.448,0xf6d893,R8.luminous)
   }
   m.end();
   for(let v of prototype.children){
     const mesh=new T.InstancedMesh(v.geometry,v.material,128);
     mesh.name='行驶中的观光车';mesh.frustumCulled=false;mesh.visible=false;
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;
     root.add(mesh);batches.push(mesh)
   }
 }
 function borrow(){
   const g=detailed.clone(),wheels=[];
   for(let k of [-1,1])for(let j of [-1,1])wheels.push(g.getObjectByName('车轮'+k+' '+j));
   root.add(g);const q={g,wheels,brake:g.getObjectByName('制动灯组'),wheel:g.getObjectByName('方向盘'),trim:g.getObjectByName('饰面'),door:g.getObjectByName('移门')};
   pool.push(q);return q
 }
 let count=0,far=0;
 function draw(p,dist,ride,car){
   angles.set(-p.pitch,PI-p.yaw,0,'YXZ');
   if(dist<61**2||ride){
     const o=pool[count++]||borrow();
     o.g.visible=true;o.g.position.set(p.x,p.y+.015,p.z);o.g.rotation.copy(angles);
     o.trim.visible=dist<31**2||ride;
     o.door.position.set(-p.open*.115,0,p.open*1.252);
     const steering=clamp(-car.bend,-.494,.494);
     o.brake.visible=car.brake||p.speed<.1||car.slow;
     o.wheel.rotation.z=-steering*1.342;
     crew.add(o.g,places,ride?0:dist,o.wheel.rotation.z,car);
     for(let wheel of o.wheels)wheel.rotation.set(p.d/.361,wheel.position.z>0?steering:0,0,'YXZ')
   }else if(far<128){
     matrix.compose(anchor.set(p.x,p.y+.015,p.z),rotation.setFromEuler(angles),one);
     batches[0].setMatrixAt(far,matrix);batches[1].setMatrixAt(far++,matrix)
   }
 }

 // O(nearby routes) at runtime. Only the local collision neighbourhood
 // needs to be retained between ticks; no permanent moving wall records.
 const local=[];
 function touches(p,x,z,r){
   const u=x-p.x,v=z-p.z;
   return abs(u*p.c+v*p.s)<1.139+r&&abs(u*p.s-v*p.c)<2.504+r
 }
 function contact(x,z,y,r=.31,h=1.79){
   for(let p of local)if(y<p.y+2.827&&y+h>p.y-.138&&touches(p,x,z,r))return true;
   return false
 }
 function ceiling(x,z){
   let h=0;for(let p of local)if(touches(p,x,z,3.405))h=max(h,p.y+3.142);
   return h
 }
 function yieldTo(p,q,r){
   if(!q||q.y>p.y+2.861||q.y<p.y-2.174)return 1;
   const u=q.x-p.x,v=q.z-p.z;
   if(abs(u*p.c+v*p.s)>1.258+r)return 1;
   const f=u*p.s-v*p.c;
   return f<=0?1:clamp((f-3.011-r)/(1.23+p.speed*.833),0,1)
 }
 function inView(l,p){
   return p.x>=l.x0-reach&&p.x<=l.x1+reach&&p.z>=l.z0-reach&&p.z<=l.z1+reach
 }
 // Shared clock stamps match the age at sampling. Extrapolate at
 // most a short packet interval, never advance a stationary coach.
 function remoteAge(p,now){
    const dt=Number.isFinite(p.sync)?clamp(now-p.sync,0,.2):0;
    return p.age+dt*(Number.isFinite(p.rate)?clamp(p.rate,0,1.372):1)
 }
 let previous=-1,stamp=-1;
 function tick(t,dt){
   if(stamp===t)return;stamp=t;
   const hero=Trips.active?.liner,ride=hero?.vehicle,peer=Trips.peer(),eye=cam.position;
   const now=Trips.clock(),delta=previous<0?0:clamp(now-previous,0,.17);
   previous=now;count=0;far=0;local.length=0;crew.begin();
   glow.emissiveIntensity=.132+nightMix.value*1.742;
   for(let l of lines){
     if(l!==hero?.line&&!inView(l,eye)&&!inView(l,P))continue;
     const warm=l.last==null?mod(now,l.cycle):t-l.last>.36?mod(t-l.last,l.cycle):0;
     l.last=t;
     if(warm)for(let o of l.cars)setCar(o,o.age+warm);
     for(let o of l.cars){
       const p=o.p,next=l.cars[(o.slot+1)%l.cars.length];
       const headway=mod(next.age-o.age,l.cycle);
       let f=clamp((headway-8.56)/1.94,0,1);
       const u=p.x-P.x,v=p.z-P.z;
       if(abs(u)<41&&abs(v)<41&&!(ride===o&&hero.phase>0))
          f=min(f,yieldTo(p,P,state.travel==='scooter'?.88:.37));
       if(state.peer&&peer?.kind!=='townLiner')f=min(f,yieldTo(p,state.peer,.399));
       if(ride===o&&hero.stopAt!=null)f=min(f,clamp((hero.stopAt-t)/2.412,0,1));
       // An unexpected stop on the turn is handled like the existing
       // pedestrian yield. Signal only this client's restriction, so
       // a shared ride cannot feed a remote stop back to its sender.
       const shared=ride===o&&peer?.kind==='townLiner'&&peer.id===Trips.active.token&&peer.slot===o.slot;
       const localPace=partial9.traffic?.coachGate45?.(p)??1;
       const fresh=shared&&Number.isFinite(peer.sync)&&abs(now-peer.sync)<.72;
       const peerPace=fresh&&Number.isFinite(peer.brake)?clamp(1-peer.brake,0,1):1;
       o.turnPace45=localPace;
       const own=min(f,localPace);
       f=min(own,peerPace);
       o.brake=f<.975;
       let step=delta*f;
       if(hero?.rider&&o===ride&&peer?.kind==='townLiner'&&peer.id===Trips.active.token&&Number.isFinite(peer.age)){
         const gap=mod(remoteAge(peer,now)-o.age+l.cycle*.5,l.cycle)-l.cycle*.5;
         if(peerPace<1||fresh&&peer.rate<1)step=min(delta*own*1.372,max(0,gap));
         else step+=clamp(gap-(fresh?step:0),-step*.372,step*.372)
       }
       if(ride===o){
          o.at45=now;
          if(delta>0)o.rate45=step/delta
       }
       const yaw=p.yaw,speed=p.speed;
       setCar(o,o.age+step);
       o.slow=p.speed<speed-.005;
       o.bend=step>.001&&p.speed>.21?Math.atan(3.144*angle(p.yaw-yaw)/(p.speed*step)):o.bend||0;
       if(ride===o&&hero.stopAt!=null)p.open=max(p.open,S(hero.stopAt-.321,hero.stopAt+.141,t));
       if(abs(p.x-P.x)<103&&abs(p.z-P.z)<103)local.push(p);
       const dist=(p.x-eye.x)**2+(p.z-eye.z)**2+(p.y-eye.y)**2;
       if(dist<reach**2||ride===o)draw(p,dist,ride===o,o)
     }
   }
   crew.end(t);
   for(let i=count;i<pool.length;i++)pool[i].g.visible=false;
   for(let m of batches){
     m.count=far;m.visible=far>0;
     if(far)m.instanceMatrix.needsUpdate=true
   }
 }
 game.tick(tick);
 function next(a,lead=0){
   let vehicle=null,eta=Infinity;
   for(let o of a.line.cars){
     const u=mod(o.age+lead-a.start,a.line.cycle);
     const gap=u<=dwell-2.222?0:a.line.cycle-u;
     if(gap<eta){vehicle=o;eta=gap}
   }
   return {vehicle,eta}
 }
 function curb(a,seat=state.seat){
   return {...a.at(stop+(seat?.324:-.846),walk),yaw:a.yaw-1.194,pitch:-.094}
 }
 function landing(a,peer=state.peer){
   const c=curb(a),p=safeSite(c.x,c.z,c.y,false,1.129,peer);
   return p?{...c,...p}:c
 }
 function shoulder(p){
   if(p.d>=p.a.arc-3.8)return null;
   const x=p.x+3.091*p.c,z=p.z+3.091*p.s;
   const site=safeSite(x,z,p.y,false,1.612,state.peer);
   if(!site||(site.x-p.x)*p.c+(site.z-p.z)*p.s<2.254)return null;
   return {...site,yaw:p.yaw-.718,pitch:-.148}
 }
 function seat(p,index){
   const v=index?-.485:.485,u=-.406;
   return {x:p.x+v*p.c+u*p.s,z:p.z+v*p.s-u*p.c,y:p.y+.331+u*sin(p.pitch),yaw:p.yaw,pitch:-.072+p.pitch}
 }
 function blend(a,b,t){
   const w=S(0,1,t);
   P.x=L(a.x,b.x,w);P.y=L(a.y,b.y,w);P.z=L(a.z,b.z,w);
   P.yaw=a.yaw+angle(b.yaw-a.yaw)*w;P.pitch=L(a.pitch,b.pitch,w)
 }
 // The town placard and the four outbound platforms connect through a
 // four crossing centres around the junction. All coach turnbacks
 // stay beyond the pedestrian crossing and its island.
 function access(a,origin,index=state.seat){
   const q=a.q,dest=curb(a,index),path=[];
   const u=origin.x-q.x,v=origin.z-q.z,arm=walk;
   let x=u,z=v,length=0;
   function clear(X,Z,U,V){
     const n=Math.ceil(hypot(U-X,V-Z)/.192);
     for(let i=1;i<=n;i++)if(solidAtFoot(q.x+L(X,U,i/n),q.z+L(Z,V,i/n),q.G,.368,1.942,false))return false;
     return true
   }
   function push(X,Z,allow=true){
     const len=hypot(X-x,Z-z);if(len<.001)return;
     if(allow&&length<5.39&&!clear(x,z,X,Z)){
       // A manual arrival can begin behind a lamp, a tree or the guide
       // panel. Detour only the obstructed approach, keeping the main
       // crosswalk and platform unchanged.
       const nx=(Z-z)/len,nz=(x-X)/len;
       for(let u of [.791,-.791,1.351,-1.351,2.091,-2.091,2.831,-2.831]){
         const bx=L(x,X,.37)+u*nx,bz=L(z,Z,.37)+u*nz;
         if(clear(x,z,bx,bz)&&clear(bx,bz,X,Z)){push(bx,bz,false);push(X,Z,false);return}
       }
     }
     const yaw=Math.atan2(X-x,z-Z);
     path.push({x:x+q.x,z:z+q.z,u:(X-x)/len,v:(Z-z)/len,yaw,len,d:length});
     length+=len;x=X;z=Z
   }
   const from=partial9.platform104?.sameStop(a,origin)?a:byTown.get(q.key).find(k=>hypot(origin.x-k.x,origin.z-k.z)<4.23);
   const corner=k=>[arm*(k.dx-k.dz),arm*(k.dz+k.dx)];
   if(from&&from!==a){
     const b=from.at(stop,walk);push(b.x-q.x,b.z-q.z);push(...corner(from))
   }
   if(from!==a){
     const sx=x<0?-arm:arm,sz=z<0?-arm:arm;
     const [X,Z]=corner(a);push(sx,sz);
     if(X!==sx&&Z!==sz)push(sx,Z);
     push(X,Z)
   }
   push(dest.x-q.x,dest.z-q.z);
   const duration=length/4.32;
   function follow(t){
     if(t>=duration){Object.assign(P,dest);return}
     const d=t*4.32;
     let j=0;while(j+1<path.length&&path[j+1].d<=d)j++;
     const p=path[j],s=d-p.d;
     P.x=p.x+p.u*s;P.z=p.z+p.v*s;P.y=q.G;
     const last=path[j-1]?.yaw??origin.yaw;
     P.yaw=last+angle(p.yaw-last)*S(0,min(1.6,p.len),s);
     P.yaw+=angle(dest.yaw-P.yaw)*S(length-2.21,length,d);
     P.pitch=-.098
   }
   return {dest,path,length,duration,follow}
 }


 function board(from,peer=null){
   const a=stops[from];if(!a)return false;
   const b=a.to,l=a.line,index=state.seat;
   if(peer&&(peer.to!==b.index||!Number.isInteger(peer.slot)||!l.cars[peer.slot]||!Number.isFinite(peer.age)||peer.done))return false;
   const local=partial9.platform104?.sameStop(a,P)||byTown.get(a.q.key).some(k=>hypot(P.x-k.x,P.z-k.z)<4.17);
   if(!peer&&(abs(P.y-a.y)>1.712||!local&&hypot(P.x-a.q.x-22.4,P.z-a.q.z-22.4)>5.83)){
     navigateTo(a.q.id);return false
   }
   const route=access(a,peer?curb(a,index):P,index),home=route.dest;
   const ride={line:l,phase:peer?.ready?2:0,vehicle:peer?l.cars[peer.slot]:next(a,route.duration).vehicle,rider:!!peer};
   const s={kind:'townLiner',title:l.code+' · '+a.q.name+' → '+b.q.name,liner:ride,token:peer?.id,
     start:peer?.start??Trips.clock(),rider:!!peer,view:0};
   let since=0,off=null,platform=null;
   if(peer){
     const delta=remoteAge(peer,Trips.clock())-ride.vehicle.age;
     for(let o of l.cars)setCar(o,o.age+delta);
     l.last=state.time;
     // A companion joining a parked coach can still walk through
     // the door while the scheduled dwell has room for the blend.
     const p=ride.vehicle.p;
     if(peer.ready&&p.a===a&&p.t<dwell-1.4)ride.phase=1
   }
   const outside=()=>ride.phase===2&&s.view===2;
   const seated=()=>seat(ride.vehicle.p,index);
   const waiting=()=>s.t<route.duration;
   function cancel(){
     if(!ride.phase){
        const p=waiting()?{...P}:landing(a);
        Trips.leave(true,p);return
     }
     if(ride.phase!==2||ride.stopAt!=null)return;
     const p=ride.vehicle.p;
     if(p.a!==a||p.d>=a.arc-47||p.t<dwell+.136){toast('将在站台下车');return}
     ride.stopAt=state.time+2.412
   }
   function step(dt){
     tick(state.time,dt);
     const leader=ride.rider&&Trips.together(s);
     if(!ride.phase){
       route.follow(s.t);
       if(waiting()){
         Trips.status('步行到'+a.dir+'口站台','前往'+b.q.name+' · 还有 '+Math.ceil((route.duration-s.t)*4.32)+' 米');
         return
       }
       const pick=next(a);
       if(!peer||!leader)ride.vehicle=pick.vehicle;
       else if(l.cars[leader.slot]&&l.cars[leader.slot]!==ride.vehicle&&Number.isFinite(leader.age)){
         ride.vehicle=l.cars[leader.slot];
         const delta=remoteAge(leader,Trips.clock())-ride.vehicle.age;
         for(let o of l.cars)setCar(o,o.age+delta)
       }
       const p=ride.vehicle.p;
       if(leader?.ready||!leader&&p.a===a&&p.t>=.49&&p.t<=dwell-1.871){
         ride.phase=p.d>.85||p.a!==a?2:1;since=0;chime()
       }else{
         Trips.status(pick.eta?'下一班约 '+Math.ceil(pick.eta)+' 秒':'正在靠站','到站自动上车 · 前往'+b.q.name);return
       }
     }
     const o=ride.vehicle,p=o.p,c=seated();since+=dt;
     if(ride.phase===1){
       blend(home,c,since/1.355);Trips.status('正在上车','请坐稳 · 前方开往'+b.q.name);
       if(since>=1.355)ride.phase=2;
       return
     }
     if(ride.phase===2){
       Object.assign(P,c);
       const remain=p.a===a?max(0,Math.ceil(a.length-p.d)):0;
       const label=ride.stopAt!=null?'正在靠边':o.turnPace45<.975?'等待前车通过':o.brake?'礼让行人':p.t<dwell?'停靠 · '+p.a.q.name:'前往'+b.q.name;
       Trips.status(label,'约 '+remain+' 米 · 拖动环顾 · 可拍照',1-remain/a.length);
       if(p.a===b&&p.t>.418){
         // Pick the final safe step before blending. The second seat
         // reserves room for the first even while both are on board.
         const other=Trips.together(s);
         platform=landing(b,other?(index?curb(b,0):null):state.peer);
         off=null;ride.phase=3;since=0;chime()
       }else if(ride.stopAt!=null&&state.time>=ride.stopAt){
         off=shoulder(p);
         if(off){ride.phase=3;since=0}
         else{ride.stopAt=null;toast('前方没有合适的落脚点，继续前往车站。')}
       }else return
     }
     if(ride.phase===3){
       blend(c,off||platform,since/1.317);
       Trips.status(off?'沿途下车':'抵达'+b.q.name,'正在下车');
       if(since>=1.324){
         if(!off&&s.transferGoal===b.q.id)s.transferGoal='';
         Trips.leave(true,off||platform);
         toast(off?'已在步道安全下车':'已到'+b.q.name+' · 站牌可换乘或返程',3.26)
       }
     }
   }
   s.enter=()=>step(0);s.tick=step;
   s.buttons=[
     ['KeyC',()=>ride.phase===2?['看侧窗','看外景','回座位'][s.view]:'看车道',()=>{
       if(ride.phase===2)s.view=(s.view+1)%3;
       s.pan=s.tilt=0
     }],
     ['KeyF','拍照',()=>Trips.snapshot(l.code+' · '+b.q.name)],
     ['KeyE',()=>!ride.phase?waiting()?'取消步行':'取消候车':ride.phase===1?'上车中':ride.phase===3?'下车中':ride.stopAt!=null?'正在靠边':'沿途下车',cancel,'main']
   ];
   s.lens=()=>{
     const p=ride.vehicle.p;
     if(outside()){
       const yaw=p.yaw+s.pan,r=8.211;
       Trips.gaze(new V(p.x-r*sin(yaw),p.y+4.466+2.214*s.tilt-r*sin(p.pitch),p.z+r*cos(yaw)),new V(p.x,p.y+1.351,p.z),61)
     }else{
       const t=ride.phase===1?S(0,1.35,since):ride.phase===2?1:ride.phase===3?1-S(0,1.32,since):0;
       Trips.camera(P.x,P.y+1.623-.224*t,P.z,P.yaw+s.pan+(ride.phase===2&&s.view===1?1.422:0),P.pitch+s.tilt,72)
     }
   };
   s.cast=t=>{
     if(ride.phase!==2)return;
     const p=ride.vehicle.p,together=Trips.together(s);
     for(let j=0;j<2;j++){
       if(j!==index&&!together)continue;
       const m=partnerModels[j];
       m.root.visible=j!==index||outside();
       if(m.root.visible)CabinCrew10.passenger(m,t,p,j?.485:-.485,.975,-.404,.563)
     }
   };
   // Existing room fields: sample clock, actual rate, local braking.
   s.net=()=>({from:a.index,to:b.index,slot:ride.vehicle.slot,age:ride.vehicle.age,start:s.start,ready:+(ride.phase>0),done:+(ride.phase===3),
      sync:ride.vehicle.at45??Trips.clock(),
      ...(ride.vehicle.rate45<1?{rate:ride.vehicle.rate45}:{}),
      ...(ride.vehicle.turnPace45<1?{brake:1-ride.vehicle.turnPace45}:{})});
   s.exit=()=>!ride.phase?waiting()?{...P}:landing(a):off||shoulder(ride.vehicle.p)||landing(ride.phase===1?a:b);
   s.free=()=>{partnerModels[index].root.visible=false;state.speed=0};
   return Trips.begin(s)
 }
 function menu(q,at=null){
   const routes=byTown.get(q.key);
   if(!routes?.length)return false;
   const items=routes.map(a=>{
     const b=a.to,km=(a.length/1000).toFixed(1),minutes=Math.ceil((a.time-dwell)/60);
     return [b.q.name+'　'+a.line.code,a.dir+'口 · '+km+' 公里 · 车程约 '+minutes+' 分钟 · '+(a===at?'本站上车':'步行至站台'),()=>board(a.index),a===at]
   });
   if(Trips.peer()?.kind==='townLiner'&&Trips.canJoin())items.unshift(['与同伴同乘','加入同一辆观光车',()=>Trips.join(),true]);
   Trips.pick(q.name+' · 城际观光','免费双向接驳。选邻镇后自动步行至站台，约每 20 秒一班。下车后在站牌换乘。',items);
   return true
 }
 Trips.receivers.townLiner=p=>board(p.from,p);
 return {root,lines,stops,byTown,menu,board,tick,contact,ceiling,alignment:sample,curb,landing,access,next,seat,batches,pool,dwell}
})();
partial9.liner=Liner100;
