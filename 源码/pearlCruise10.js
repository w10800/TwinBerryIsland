// 栖光号 | Three-berth passenger launch. X east, Z south, water at Y=0.
// All steering, fares (free), map traces and the co-passenger use one survey.
const PearlCruise10=(()=>{
 'use strict';
 const {group,model,plain,brushed,ipe,oak,travertine,wool,luminous,softGlass,shadedGlass,lerp:L,smooth:S}=R8;
 const K='pearlCruise10',root=group('澜江 · 栖光号',scene),pairs=[-1,1],deck=1.18;
 const shipName='栖光号';
 const ivory=0xfff3d9,alabaster=0xece5d0,nut=0x7e4931,teak=0xc38a56,blue=0x123346,
   jade=0x096c70,glass=0x71bbbf,lagoon=0x2c9798,silk=0xe7d3a6,bronze=0xbd8245,
   gold=0xffcf80,ink=0x17282d,orange=0xf56e3b,red=0xb33830,alloy=0xc5d2d0;
 function terminal(n,id,name,x,z,y,side,reach,heading,street){
   const end=reach-5.5,start=end-8.3,walk=reach-8.66;
   const grade=d=>d<=1.4?y:d>=start?deck:L(y,deck,(d-1.4)/(start-1.4));
   const axis=d=>({x,y:grade(d),z:z+side*d});
   const landing=axis(walk),shore={x,y,z},berth={x,y:0,z:z+reach*side,yaw:heading*PI*.5};
   return {id,key:id,name,n,index:n,landing,shore,berth,street,side,reach,start,end,axis,grade,
     access:[axis(start),axis((start+1.4)*.5),axis(1.4),shore],...landing,yaw:side>0?PI:0}
 }
 const stops=[
   terminal(0,'pearlCruiseNorth','花埠北码头',4060,-1247.264,3.24,1,28,1,{x:4060,y:3.64,z:-1263.264}),
   terminal(1,'pearlCruiseIsle','海洋馆码头',4560,-1101.5,3.10,-1,42,1,{x:4560,y:4.34,z:-1088.5}),
   terminal(2,'pearlCruiseSouth','榕湾南码头',4592,-838.207,3.24,-1,28,-1,{x:4592,y:3.64,z:-822.207})
 ];
 const valid=i=>Number.isInteger(i)&&i>=0&&i<3;
 const indexOf=q=>typeof q==='string'?stops.findIndex(v=>v.id===q):typeof q==='object'?q?.n:q;
 const routes=new Map();
 const control=[
   [[4081,-1219.264],[4108,-1215.2],[4169,-1204],[4230,-1203],[4340,-1203],[4380,-1203],
    [4445,-1203],[4468,-1202],[4486,-1194],[4502,-1166],[4514,-1150],[4528,-1143.5],[4546,-1143.5]],
   [[4576,-1143.5],[4596,-1143.5],[4619,-1149],[4684,-1149],[4723,-1129],[4745,-1094],[4749,-1044],
    [4737,-993],[4707,-955],[4673,-931],[4657,-906],[4642,-880],[4629,-869],[4618,-866.207],[4606,-866.207]],
   [[4578,-866.207],[4560,-866.207],[4543,-877.6],[4523,-884],[4483,-884],[4401,-884],[4342,-884],[4295,-884],
    [4248,-886],[4204,-899],[4176,-921],[4162,-951],[4162,-976],[4162,-1017],[4162,-1056],
    [4140,-1090],[4091,-1110],[4025,-1121],[3987,-1135],[3966,-1159],[3964,-1186],
    [3983,-1209],[4017,-1219.264],[4038,-1219.264]]
 ];
 // One-metre centreline samples and a speed envelope limited by curvature,
 // wash near the landing and acceleration. Time is integrated in both directions.
 function leg(i){
   const a=stops[i],b=stops[(i+1)%3];
   const xy=v=>[v.berth.x,v.berth.z];
   const curve=new T.CatmullRomCurve3([xy(a),...control[i],xy(b)].map(q=>new V(q[0],0,q[1])),false,'centripetal');
   curve.arcLengthDivisions=1450;curve.updateArcLengths();
   const length=curve.getLength(),n=Math.ceil(length),step=length/n;
   const map=new Float64Array((n+1)*2),speed=new Float32Array(n+1),time=new Float32Array(n+1),turn=new Float32Array(n+1);
   for(let j=0;j<=n;j++){
     const v=curve.getPointAt(j/n);map[2*j]=v.x;map[2*j+1]=v.z
   }
   const point=(d,out=new V())=>{
     const t=clamp(d/step,0,n),p=min(n-1,Math.floor(t)),s=t-p;
     return out.set(L(map[2*p],map[2*p+2],s),0,L(map[2*p+1],map[2*p+3],s))
   };
   const v0=new V(),v1=new V();
   function yaw(d){
     point(d-2.6,v0);point(d+2.6,v1);
     return Math.atan2(v1.x-v0.x,v0.z-v1.z)
   }
   for(let j=0;j<=n;j++){
     const d=j*step,bend=yaw(d+4.8)-yaw(d-4.8),k=Math.atan2(sin(bend),cos(bend))/9.6;
     turn[j]=k;
     const distance=min(d,length-d),limit=L(3.45,11.8,S(12,76,distance));
     speed[j]=min(limit,sqrt(1.35/max(.0001,abs(k))))
   }
   speed[0]=speed[n]=0;
   for(let j=n-1;j>0;j--)speed[j]=min(speed[j],sqrt(speed[j+1]**2+step*2.38));
   for(let j=1;j<=n;j++){
     speed[j]=min(speed[j],sqrt(speed[j-1]**2+step*2.24));
     time[j]=time[j-1]+2*step/(speed[j-1]+speed[j])
   }
   function motion(t){
     t=clamp(t,0,time[n]);
     let l=0,r=n;
     while(l+1<r){const j=(l+r)>>1;if(time[j]>t)r=j;else l=j}
     const u=(t-time[l])/(time[r]-time[l]),v=L(speed[l],speed[r],u);
     const d=clamp(l*step+(t-time[l])*(speed[l]+v)*.5,0,length);
     const p=point(d);
     return {x:p.x,z:p.z,d,speed:v,k:L(turn[l],turn[r],u),yaw:yaw(d)}
   }
   return {from:i,to:b.n,length,duration:time[n],at:point,yaw,motion}
 }
 const legs=[0,1,2].map(leg),dwell=6;
 function route(start,finish){
   const from=indexOf(start),to=indexOf(finish);
   if(!valid(from)||!valid(to))return null;
   const key=from*3+to;
   if(routes.has(key))return routes.get(key);
   const parts=[];let length=0,duration=0;
   for(let j=from;parts.length<3;j=(j+1)%3){
     const path=legs[j],t0=duration,t1=t0+path.duration;
     parts.push({path,t0,t1,offset:length});
     duration=t1;length+=path.length;
     if(path.to===to)break;
     duration+=dwell
   }
   function at(d){
     d=clamp(d,0,length);
     const q=parts.find(k=>d<=k.offset+k.path.length)||parts.at(-1);
     return q.path.at(d-q.offset)
   }
   function pose(t,clock=0,scale=1){
     let i=0;while(i+1<parts.length&&t>=parts[i+1].t0)i++;
     const q=parts[i],p=q.path.motion(t-q.t0);
     p.leg=i;p.from=q.path.from;p.to=q.path.to;p.stopped=t>=q.t1;p.end=t>=duration;
     p.docked=p.stopped?p.to:t<=0?from:-1;
     p.distance=q.offset+p.d;p.remaining=q.path.length-p.d;
     p.next=parts[p.leg+1]?.t0??duration;
     p.speed*=scale;
     const wave=clock*1.15+.017*p.x+.024*p.z,g=S(0,9,p.speed);
     p.y=.039*sin(wave)+.014*sin(2.14*wave);
     p.tilt=.006*sin(wave+.497)-.013*g;
     p.roll=.012*cos(.831*wave)+clamp(-p.k*p.speed*p.speed*.021,-.051,.051);
     return p
   }
   const ret={from,to,parts,length,duration,pose,at};routes.set(key,ret);return ret
 }
 // The registration is explicit so the caller can supply stop names for the
 // surrounding rail/bus or park graph without this module depending on them.
 function connect({stop,link,service,walk,links=[],traces}){
   const line=service('游船',shipName,'#087a83',K,0),nodes=stops.map(q=>stop(q.id,q.name,q.landing));
   const edges=[];
   for(let a of stops)for(let b of stops)if(a!==b){
     const r=route(a,b);
     const trace=()=>{
       const out=[[a.x,a.z]],n=Math.ceil(r.length/9);
       for(let i=0;i<=n;i++){let p=r.at(i/n*r.length);out.push([p.x,p.z])}
       out.push([b.x,b.z]);return out
     };
     edges.push(link(nodes[a.n],nodes[b.n],line,r.length,r.duration,()=>board(a.n,b.n),trace,
       {arrival:b.landing,via:r.parts.length>1?stops[r.parts[0].path.to].name:''}));
     if(traces&&r.parts.length===1)traces.push(edges.at(-1))
   }
   if(walk)for(let e of links){
     const d=stops[e.index];if(!d||!e.to)continue;
     walk(d.id,e.to,[...d.access,...(e.points||[])],e.label||'沿栈桥步行换乘',true,e.reverse||'沿亲水步道去游船码头')
   }
   return {line,nodes,edges}
 }
 // Hull construction
 // The reusable master has exactly one axis: +Z towards the stem, +X port.
 // Curved topsides, closed transom, tumblehome, a teak side deck, shadow
 // reveals beneath both brows and the two slim portlights share each station.
 const paint=R8.phong('栖光 · 珠光烤漆',0xffffff,66,0x84817b,{vertexColors:true});
 const brass=R8.phong('栖光 · 香槟拉丝金',0xffffff,92,0x9e8b72,{vertexColors:true});
 const amber=R8.phong('栖光 · 隐藏灯带',0xffffff,61,0x633b21,{vertexColors:true,emissive:0xffa64a,emissiveIntensity:.061});
 const mint=R8.phong('栖光 · 舷缘导光',0xffffff,67,0x1f4242,{vertexColors:true,emissive:0x27f1eb,emissiveIntensity:.061});
 const lens=R8.phong('栖光 · 弧面夹胶玻璃',0xffffff,111,0x6e8f9a,{vertexColors:true,transparent:true,opacity:.218,depthWrite:false});
 const lamps=[];
 function strip(m,a,b,r,c=gold,mat=amber){m.pole(a,b,r,c,mat,6)}
 function station(z){
   const stem=S(4.1,12.28,z),aft=S(-12.4,-8,z);
   return {x:3.16*(.893+.107*aft)*pow(max(.0003,1-stem),.465),rise:.469*stem+.079*(1-aft)}
 }
 function plank(m,x,y,z,w,d,tint,mat=ipe,h=.05){
   m.panel(x,y-h*.5,z,w,h,d,tint,mat)
 }
 function curve(m,fn,r,c,mat,steps){
   const pts=[];
   for(let i=0;i<=steps;i++)pts.push(fn(i/steps));
   m.pipe(pts,r,c,mat,6,steps+3)
 }
 function hull(m){
   const sections=46,skin=[
     [.674,-.88,blue,paint],[.839,-.441,blue,paint],[.94,.052,jade,paint],
     [.969,.211,blue,paint],[.984,.292,gold,brass],[1,.606,blue,paint],
     [1.008,.681,glass,mint],[1.015,.923,jade,paint],[1.009,1.134,ivory,paint],
     [1.023,1.199,ink,plain],[1.02,1.264,gold,brass],[1,1.338,ivory,paint]
   ];
   const keel=(z,s,r,y)=>{let q=station(z);return [s*r*q.x,y+q.rise,z]};
   const ring=(z,s,i)=>keel(z,s,skin[i][0],skin[i][1]);
   for(let s of pairs){
     for(let j=0;j<sections;j++){
       const a=-11.508+j*23.782/sections,b=a+23.782/sections;
       for(let i=1;i<skin.length;i++){
         m.face(ring(a,s,i-1),ring(b,s,i-1),ring(b,s,i),ring(a,s,i),skin[i][2],skin[i][3])
       }
       m.face(keel(a,0,0,1.338),keel(b,0,0,1.338),ring(b,s,11),ring(a,s,11),j%7===0?0xbc8753:0xd59b64,ipe);
       m.face(keel(a,0,0,-.88),ring(a,s,0),ring(b,s,0),keel(b,0,0,-.88),blue,paint);
       for(let f of [.851,.88,.98]){
         const p=z=>keel(z,s,f,1.346);
         strip(m,p(a),p(b),f===.98?.027:.012,f===.98?ivory:nut,f===.98?paint:ipe)
       }
       if(a>4.5||b< -6.45){
         for(let f of [1,2,3,4,5,6,7])strip(m,keel(a,s,f*.106,1.343),keel(b,s,f*.106,1.343),.009,0x815431,ipe)
       }
     }
     for(let i=1;i<skin.length;i++)for(let z of [-11.508,12.274]){
       m.face(ring(z,0,i-1),ring(z,s,i-1),ring(z,s,i),ring(z,0,i),skin[i][2],skin[i][3])
     }
     for(let j=0;j<9;j++){
       const z=-8.65+1.61*j;
       const x=(station(z).x-.018)*s;
       m.panel(x,.858,z,.105,.284,1.131,alloy,brass,.049);
       m.panel(x+s*.038,.858,z,.061,.222,1.057,ink,paint,.028);
       m.panel(x+s*.071,.813,z,.012,.019,.942,0x9ab4aa,plain)
     }
     const sheer=(z,h)=>{let q=station(z);return [s*q.x*.959,1.332+q.rise+h,z]};
     for(let [a,b] of [[-11.3,-1.144],[1.144,11.928]]){
       let count=Math.ceil((b-a)/1.274);
       for(let j=0;j<=count;j++){
         const z=L(a,b,j/count);
         strip(m,sheer(z,-.016),sheer(z,.922),.033,alloy,brushed);
         if(j%2===0)strip(m,sheer(z,.037),sheer(z,.134),.052,bronze,brass)
       }
       for(let h of [.251,.531,.906]){
         curve(m,q=>sheer(L(a,b,q),h),h>.8?.044:.014,h>.8?nut:alloy,h>.8?ipe:brushed,17)
       }
     }
     for(let z of [-10.21,9.267]){
       const p=sheer(z,.091);
       strip(m,[p[0],p[1],z-.211],[p[0],p[1],z+.211],.071,alloy,brushed)
     }
     m.panel(s*1.98,1.008,-11.58,.84,.174,.223,ink,paint,.068);
     m.panel(s*1.98,1.026,-11.697,.731,.094,.025,0xffc781,amber);
     strip(m,[s*2.722,1.405,-11.28],[s*1.031,1.411,-11.28],.041,alloy,brushed)
   }
   for(let h of [.251,.533,.91]){
     strip(m,[-2.749,1.406+h,-11.285],[2.749,1.406+h,-11.285],h>.8?.039:.013,h>.8?nut:alloy,h>.8?ipe:brushed)
   }
   for(let j of [-1,0,1])strip(m,[j*1.381,1.38,-11.285],[j*1.381,2.329,-11.285],.037,alloy,brushed);
   for(let i=0;i<3;i++)m.panel(0,1.267-i*.159,-11.612-.129*i,3.866,.15,.39,teak,ipe,.053)
 }
 // Elliptic forward and aft glazing wraps around the saloon. Mullions
 // follow the side rake, leaving an open doorway at both ends.
 function cabin(m){
   const wall=(i,t,y,side,f=1)=>{
     const w=2.457-.214*t,z=2.872+.239*t;
     return [w*sin(i)*f,1.355+y,z*side+cos(i)*f*(side<0?2.317:2.767)-.281*t]
   };
   for(let end of [0,PI]){
     const n=14;
     for(let j=0;j<n;j++){
       if(j===6||j===7)continue;
       const a=end-PI*.5+j*PI/n,b=a+PI/n;
       const p=(v,y)=>wall(v,y/2.577,y,end===0?1:-1);
       for(let [u,v,col,mat] of [[0,.361,ivory,paint],[.361,.42,bronze,brass],[.42,2.261,glass,lens],[2.261,2.316,gold,amber],[2.316,2.536,blue,paint]]){
         m.face(p(a,u),p(b,u),p(b,v),p(a,v),col,mat)
       }
       if(j%2===0||j===5)strip(m,p(a,-.052),p(a,2.532),.049,alloy,brushed);
       if(j===5||j===8)strip(m,p(j===5?b:a,-.025),p(j===5?b:a,2.476),.063,bronze,brass)
     }
   }
   for(let k of pairs){
     for(let j=-2;j<=2;j++){
       let z=j*1.175;
       const p=(h,v)=>[k*(2.457-.214*h/2.577),1.355+h,v*(2.872+.239*h/2.577)/2.9375-.281*h/2.577];
       for(let [u,v,c,mat] of [[0,.438,ivory,paint],[.438,2.257,glass,lens],[2.257,2.295,gold,amber],[2.295,2.56,blue,paint]]){
         m.face(p(u,z-.5875),p(u,z+.5875),p(v,z+.5875),p(v,z-.5875),c,mat)
       }
       strip(m,p(-.031,z-.5875),p(2.542,z-.5875),.051,ivory,paint);
       if(j===2)strip(m,p(-.031,z+.5875),p(2.542,z+.5875),.051,ivory,paint)
     }
     m.panel(k*2.119,1.801,-.04,.178,.127,5.844,teak,ipe,.043);
     m.panel(k*2.164,3.397,-.022,.073,.052,5.811,gold,amber);
     strip(m,[k*2.083,3.861,-4.016],[k*2.797,1.327,-6.83],.131,ivory,paint);
     strip(m,[k*2.131,3.861,3.866],[k*2.822,1.334,6.272],.118,ivory,paint)
   }
   // Continuous rolled coaming and an inset walnut ceiling.
   const roof=(a,r,h)=>[2.96*r*Math.sign(cos(a))*pow(abs(cos(a)),.63),
     3.95+h+.098*r*r*(.5+.5*cos(2*a)),6.691*r*Math.sign(sin(a))*pow(abs(sin(a)),.692)-.48];
   for(let i=0;i<56;i++){
     const a=i*TAU/56,b=(i+1)*TAU/56;
     for(let [r,s,y,h,col,mat] of [[0,.965,-.26,-.17,teak,ipe],[.965,1,-.17,-.131,bronze,brass],
        [1,1,-.131,-.071,0xffdf95,amber],[1,.99,-.071,.069,ivory,paint],[.99,.965,.069,.083,blue,paint],
        [.965,.961,.083,.098,gold,brass],[.961,0,.098,.098,0xbf8b57,ipe]]){
       if(s===0)m.face(roof(a,r,y),roof(b,r,y),roof(b,s,h),roof(a,s,h),col,mat);
       else m.face(roof(b,r,y),roof(b,s,h),roof(a,s,h),roof(a,r,y),col,mat)
     }
   }
   for(let j=-10;j<=10;j++){
     let x=j*.225,l=6.284*sqrt(max(.01,1-(x/2.91)**2));
     m.panel(x,3.684,-.48,.047,.042,2*l,0x70432e,ipe);
     if(j%4===1)strip(m,[x,3.638,-l-.28],[x,3.638,l-.81],.016,0xffdb88,amber)
   }
   // Upper-deck safety glass has a timber cap and paired brass brackets.
   for(let j=0;j<32;j++){
     let a=j*TAU/32,b=(j+1)*TAU/32;
     if(j===23||j===24)continue;
     m.face(roof(a,.91,.092),roof(b,.91,.092),roof(b,.91,1.026),roof(a,.91,1.026),0x84c6cc,softGlass);
     strip(m,roof(a,.91,1.031),roof(b,.91,1.031),.044,nut,ipe);
     strip(m,roof(a,.91,.125),roof(a,.91,1.031),.022,alloy,brushed)
   }
   for(let k of pairs){
     strip(m,[k*2.31,4.063,-2.687],[k*1.732,5.711,-3.781],.104,ivory,paint);
     strip(m,[k*2.144,4.117,-4.397],[k*1.732,5.711,-3.781],.072,teak,ipe);
     strip(m,[k*1.732,5.711,-3.781],[k*.691,5.93,-3.964],.122,ivory,paint);
     m.panel(k*1.551,5.851,-3.806,.248,.094,.142,k<0?0x43e3ab:0xff5026,luminous,.041)
   }
   m.panel(0,5.902,-3.934,1.877,.137,.583,blue,paint,.059);
   m.disc(0,6.032,-3.934,.187,.173,ivory,paint,20);
   m.disc(0,6.137,-3.934,.182,.042,gold,amber,20);
   for(let i=0;i<10;i++){
     const h=1.515+i*.253,z=-9.98+i*.328;
     m.panel(0,h,z,1.481,.167,.371,teak,ipe,.028);
     m.panel(0,h+.051,z-.181,1.414,.031,.021,0xffdb93,amber)
   }
   for(let k of pairs){
     strip(m,[k*.711,1.319,-10.17],[k*.711,3.923,-6.759],.094,ivory,paint);
     strip(m,[k*.71,2.362,-10.143],[k*.71,4.867,-6.908],.043,nut,ipe);
     for(let j=0;j<5;j++)strip(m,[k*.71,1.463+j*.601,-10.143+j*.801],[k*.71,2.367+j*.601,-10.143+j*.801],.023,alloy,brushed)
   }
 }
 const cushion=R8.finish('栖光 · 亚麻软包',islandTextures.fabric,[2.18,2.02,2.18],2.747,.129,24,0x2c2923,.7);
 function settee(m,x,y,z,w,clr,dir=1){
   m.panel(x,y+.166,z,w,.302,.778,blue,paint,.098);
   m.panel(x,y+.283,z,w+.046,.059,.821,bronze,brass,.029);
   const n=Math.ceil(w/.966),span=w/n;
   for(let j=0;j<n;j++){
     let a=x+(j+.5-n*.5)*span;
     m.panel(a,y+.383,z,span-.013,.184,.812,ivory,cushion,.084);
     m.panel(a,y+.691,z-dir*.354,span-.014,.643,.176,clr,cushion,.084,[dir*-.164,0,0]);
     strip(m,[a-.384*span,y+.384,z+dir*.407],[a+.384*span,y+.384,z+dir*.407],.008,gold,plain);
     for(let k of pairs)strip(m,[a+.304*k*span,y+.581,z-dir*.242],[a+.304*k*span,y+.912,z-dir*.298],.008,0xe9c785,cushion)
   }
   for(let k of pairs){
     const u=x+k*(w*.5-.068);
     m.panel(u,y+.527,z,.159,.283,.844,nut,ipe,.063);
     m.panel(u,y+.684,z,.178,.049,.836,honeyWood,ipe,.023);
     m.panel(x+k*(w*.5-.321),y+.705,z-.092*dir,.395,.411,.164,k>0?0xe2a75b:0x92c5b8,cushion,.078,[-dir*.22,0,k*.209])
   }
 }
 const honeyWood=0xcc8f51;
 function teaTable(m,x,y,z,r){
   m.disc(x,y+.027,z,r*.52,.05,blue,paint,16);
   m.disc(x,y+.329,z,.059,.613,bronze,brass,10);
   m.disc(x,y+.64,z,r,.077,nut,ipe,26);
   m.disc(x,y+.679,z,r-.009,.027,gold,brass,24);
   m.disc(x,y+.704,z,r-.035,.042,ivory,travertine,24);
   for(let k of pairs){
     const u=x+k*.204;
     m.disc(u,y+.743,z,.133,.021,jade,plain,16);m.disc(u,y+.807,z,.079,.116,ivory,paint,14);
     m.disc(u,y+.866,z,.071,.005,0x643a23,plain,14);
     m.hoop(u+k*.084,y+.823,z,.037,.01,gold,brass,'z',12)
   }
   m.disc(x,y+.814,z+.23,.072,.183,blue,paint,12);
   for(let j=0;j<7;j++){
     const p=[x+.086*cos(j*2.4),y+.991+.063*sin(j*3.743),z+.221+.094*sin(j*2.4)];
     strip(m,[x,y+.837,z+.23],p,.006,0x628040,plain);
     m.bulb(...p,.046,.052,.043,j%2?orange:silk,cushion)
   }
 }
 function safetyRing(m,x,y,z){
   m.hoop(x,y,z,.273,.066,orange,plain,'z',26);
   m.hoop(x,y,z,.362,.012,silk,plain,'z',24);
   for(let i=0;i<4;i++){
     const a=i*PI*.5+.785,p=h=>[x+.273*cos(h),y+.273*sin(h),z];
     strip(m,p(a-.219),p(a+.219),.071,ivory,plain)
   }
 }
 function interior(g){
   const m=model(g,false);
   // Two window bays in the lower lounge and two facing the foredeck.
   for(let k of pairs){
     m.panel(1.364*k,1.367,-.233,1.916,.043,6.091,0x977357,cushion,.018);
     for(let z of [-1.511,1.551])settee(m,1.381*k,1.387,z,1.526,jade,z>0?-1:1);
     teaTable(m,1.361*k,1.397,0,.513);
     for(let i=-2;i<=2;i++){
       let z=1.081*i;
       m.disc(1.416*k,3.486,z,.011,.422,bronze,brass,6);
       m.disc(1.416*k,3.265,z,.173,.061,blue,paint,12);
       m.bulb(1.416*k,3.233,z,.114,.082,.113,0xffecc4,amber)
     }
     // Sun lounges just aft of the saloon, with secure bulwark fittings.
     settee(m,k*1.847,1.391,-7.911,1.501,0x286573,-1);
     teaTable(m,k*1.841,1.4,-9.109,.462);
     settee(m,k*1.197,4.118,-1.411,1.949,0x326d73);
     teaTable(m,k*1.188,4.111,-.067,.501);
     safetyRing(m,k*1.943,2.036,-11.334);
     for(let j of [-1,1]){
       let z=4.219*j;
       strip(m,[k*2.98,1.854,z],[k*3.206,1.233,z],.023,ivory,plain);
       m.bulb(k*3.214,1.004,z,.124,.417,.124,0x173646,paint)
     }
     m.panel(k*1.624,4.431,-3.34,1.11,.679,.867,blue,paint,.108);
     m.panel(k*1.624,4.804,-3.34,1.125,.101,.876,ivory,paint,.047);
     m.hoop(k*1.628,4.973,-3.241,.224,.036,nut,ipe,'z',24)
   }
   // Curved bridge console, recessed instrument wells and chart displays.
   m.panel(0,1.892,3.348,3.347,1.074,.916,blue,paint,.141);
   m.panel(0,2.411,3.313,3.33,.104,.952,teak,ipe,.043);
   for(let i=-2;i<=2;i++){
     m.panel(.542*i,2.551,3.436,.477,.29,.053,ink,plain,.024,[.312,0,0]);
     m.panel(.542*i,2.559,3.414,.423,.246,.009,0x31636d,paint,0,[.312,0,0]);
     for(let j=0;j<4;j++)m.panel(.542*i-.132+j*.091,2.55+.034*sin(i+j),3.382,.061,.018,.013,j===2?gold:glass,luminous)
   }
   m.hoop(-.507,2.252,2.764,.316,.034,nut,ipe,'z',28);
   for(let i=0;i<6;i++)strip(m,[-.507,2.252,2.764],[-.507+.329*cos(i*PI/3),2.252+.329*sin(i*PI/3),2.764],.017,bronze,brass);
   strip(m,[-.507,2.252,2.718],[-.507,2.252,3.004],.069,bronze,brass);
   // Flowing ribbon ornament on the foredeck. Safe space remains to either side.
   for(let k of pairs){
     curve(m,t=>[k*(.203+sin(t*PI)*.316),1.496+.94*t,10.355+.16*cos(t*TAU)],.036,bronze,brass,16);
     curve(m,t=>[k*(.138+sin(t*PI)*.183),1.552+.862*t,10.372+.122*cos(t*TAU)],.017,gold,amber,16);
     strip(m,[k*.821,1.381,7.073],[k*.821,1.772,7.073],.048,bronze,brass)
   }
   m.bulb(0,2.442,10.502,.163,.163,.163,ivory,amber);
   m.disc(0,1.582,10.54,.397,.142,blue,paint,20);
   m.end()
 }
 function logo(){
   const tex=R8.canvasTexture(512,144,(p,w,h)=>{
     p.clearRect(0,0,w,h);p.fillStyle='#ffdf9d';p.textAlign='center';
     p.font='600 72px "PingFang SC",sans-serif';p.fillText('栖　光　号',w*.5,79);
     p.font='23px Georgia,serif';p.fillText('P E A R L     R I V E R     /     0 1',w*.5,127);
     p.lineWidth=4;p.strokeStyle='#fcd596';
     for(let s of pairs)for(let k=0;k<3;k++){
       p.beginPath();p.moveTo(w/2+s*169,46+12*k);
       p.quadraticCurveTo(w/2+s*189,48+k*12,w/2+s*214,29+10*k);p.stroke()
     }
   },'栖光号 · 船名');
   return tex
 }
 const vessel=group('栖光号 · 双层游船',root),fine=group('沙龙 · 驾驶台与船具',vessel);
 {
   const m=model(vessel,false);hull(m);cabin(m);m.end();interior(fine);
   const mark=logo();
   for(let s of pairs){
     R8.printOn(fine,mark,3.238*s,.462,-1.049,2.172,.497,s*PI/2);
   }
   R8.printOn(fine,mark,0,.697,-11.524,2.069,.605,PI)
 }
 // Wake is a single indexed strip. Both curling shoulders and prop wash
 // use past stern coordinates rather than rotating a decal with the hull.
 function wash(){
   const n=42,m=7,xyz=new T.BufferAttribute(new Float32Array(n*m*3),3).setUsage(T.DynamicDrawUsage);
   const g=new T.BufferGeometry(),uv=[],ix=[];
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const k=i*m+j;
     uv.push(j/(m-1),i/(n-1));
     if(i&&j)ix.push(k-m-1,k-1,k,k-m-1,k,k-m)
   }
   g.setAttribute('position',xyz);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
   const volume={value:0};
   const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
     uniforms:{uWash:{value:lut},uShift:waveTime,uPower:volume,uDusk:nightMix},
     vertexShader:`varying vec2 flow,coord;
       uniform float uShift;
       void main(){
         vec3 p=position;flow=uv;coord=p.xz;
         p.y+=.028*sin(2.21*p.x+p.z*1.6+uShift)+.024*sin(1.91*p.z-uShift*1.4);
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }`,
     fragmentShader:`varying vec2 flow,coord;
       uniform sampler2D uWash;
       uniform float uShift,uPower,uDusk;
       void main(){
         float f=abs(flow.x*2.-1.);
         vec3 g=texture2D(uWash,coord*.064+uShift*.019).rgb;
         vec3 grain=texture2D(uWash,coord*.41+.1*g.xy).rgb;
         float wave=abs(f-.74+.127*(g.r-.5));
         float spray=.731*(1.-smoothstep(.031,.21,wave))+.39*(1.-smoothstep(.192,.567,f))*grain.g;
         float alpha=spray*smoothstep(.0,.061,flow.y)*(1.-smoothstep(.241,1.,flow.y));
         alpha*=clamp(.4+1.23*(grain.g-.247)+.91*(g.b-.35),.08,1.43)*uPower;
         gl_FragColor=vec4(mix(vec3(.826,.948,.914),vec3(.416,.697,.741),uDusk),alpha);
       }`});
   const o=new T.Mesh(g,mat);o.renderOrder=3;o.frustumCulled=false;root.add(o);o.visible=false;
   if(typeof mirrorExcluded!=='undefined')mirrorExcluded.push(mat);
   const history=Array.from({length:n},()=>new V());let last=NaN;
   return (p,t)=>{
     if(!p||p.speed<.51){o.visible=false;last=NaN;return}
     const u=sin(p.yaw),v=-cos(p.yaw),x=p.x-u*10.39,z=p.z-v*10.39;
     if(!Number.isFinite(last)||t-last>.371||t<last||hypot(history[0].x-x,history[0].z-z)>10){
       for(let j=0;j<n;j++)history[j].set(x-j*u*.11,0,z-j*v*.11)
     }
     last=t;
     const length=hypot(history[1].x-x,history[1].z-z);
     if(length>1.13)for(let j=n-1;j>0;j--)history[j].copy(history[j-1]);
     history[0].set(x,0,z);
     for(let j=0;j<n;j++){
       const a=history[max(0,j-1)],b=history[min(n-1,j+1)],d=max(.01,hypot(a.x-b.x,a.z-b.z));
       const width=3.198+j*.194;
       for(let i=0;i<m;i++){
         const k=(2*i/(m-1)-1)*width;
         xyz.setXYZ(j*m+i,history[j].x+k*(b.z-a.z)/d,.077,history[j].z+k*(a.x-b.x)/d)
       }
     }
     xyz.needsUpdate=true;volume.value=S(.51,7.4,p.speed);o.visible=true
   }
 }
 const wake=wash();
 // A narrow additive caustic under each sheer, modulated by the island wave
 // atlas. The reflected wake shares the vessel transform but stays at sea level.
 function waterGlow(){
   const g=new T.PlaneGeometry(22,37,6,12).rotateX(-PI/2);
   const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    uniforms:{wavePearl:waveTime,nightPearl:nightMix,grainPearl:{value:lut}},
    vertexShader:`varying vec2 pShip,pRiver;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      p.y=.084;
      pShip=position.xz;pRiver=p.xz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:`varying vec2 pShip,pRiver;
    uniform sampler2D grainPearl;
    uniform float wavePearl,nightPearl;
    void main(){
      vec2 w=texture2D(grainPearl,pRiver*.11+wavePearl*vec2(.03,.011)).rg;
      float x=abs(pShip.x)+.76*w.x-.38;
      float d=abs(x-2.99+.13*max(0.,pShip.y-5.));
      float line=1.-smoothstep(6.,12.2,abs(pShip.y));
      float light=exp(-.64*d)*line*(.16+w.x*1.44)*nightPearl;
      float amber=.36+.61*pow(max(0.,cos(pShip.y*2.41+1.61*w.y)),3.);
      gl_FragColor=vec4(mix(vec3(.11,.87,.88),vec3(1.,.493,.094),amber),light*.576);
    }`
   });
   if(typeof mirrorExcluded!=='undefined')mirrorExcluded.push(mat);
   let o=new T.Mesh(g,mat);o.name='栖光 · 水下流光';o.visible=false;o.renderOrder=1;vessel.add(o);return o
 }
 const reflection=waterGlow(),fleet=[],gates=[];
 function dock(d){
   const {x,side,start,end,shore,grade}=d;
   const z=shore.z,local=(u,v)=>[x+side*u,z+side*v],world=(u,h,v)=>[x+side*u,h,z+side*v];
   const o=R8.visibility(group(d.name,root,x,0,z,side===1?0:PI),x,3,z,560);
   const details=R8.visibility(group('泊位 · 细部',o),x,3,d.z,103);
   const m=model(o),f=model(details,false);
   const body=(u,v,w,len,y,h,k='pier')=>bodyAt(...local(u,v),w,len,y,h,k);
   const panel=(u,v,w,len,y,t=.315)=>{plank(m,u,y,v,w,len,teak,ipe,t);body(u,v,w,len,y-t,y,'slab')};
   // 80 mm overlap with the three adjacent promenades, then a continuous
   // triangulated gangway. Deck and foot support use the same vertices.
   panel(0,.66,5.83,1.48,shore.y);
   const skin=Skins10.create(0,0,0,.239),sections=Math.ceil((start-1.4)/.416);
   for(let j=0;j<sections;j++){
     const a=L(1.4,start,j/sections),b=L(1.4,start,(j+1)/sections);
     const corners=[[-2.39,grade(a),a],[-2.39,grade(b),b],[2.39,grade(b),b],[2.39,grade(a),a]];
     m.face(...corners,j%4===2?0xcc985c:0xdbac72,ipe);
     skin(...corners.map(p=>world(...p)));
     strip(f,[-2.38,grade(a)+.004,a],[2.38,grade(a)+.004,a],.008,nut,ipe)
   }
   m.face([-2.39,grade(1.4)-.239,1.4],[2.39,grade(1.4)-.239,1.4],[2.39,deck-.239,start],[-2.39,deck-.239,start],blue,paint);
   function rail(u,a,w,b){
     const l=hypot(w-u,b-a),n=Math.ceil(l/2.13);
     const pos=(i,h)=>{let v=L(a,b,i);return [L(u,w,i),grade(v)+h,v]};
     for(let j=0;j<=n;j++){
       const t=j/n,p=pos(t,0);
       strip(m,pos(t,-.131),pos(t,1.06),.047,alloy,brushed);
       f.disc(p[0],p[1]+.084,p[2],.093,.141,bronze,brass,10);
       if(j%2===0){
         f.disc(p[0],p[1]+1.067,p[2],.077,.137,gold,amber,10);
         const q=world(p[0],p[1]+1.132,p[2]);lamps.push(q)
       }
       if(j<n){
         const c=pos((j+.5)/n,0);body(c[0],c[2],abs(w-u)/n+.088,abs(b-a)/n+.088,c[1]-.219,c[1]+1.132,'rail')
       }
     }
     for(let [h,t,c,mat] of [[.31,.012,alloy,brushed],[.629,.016,alloy,brushed],[.914,.021,gold,amber],[1.037,.051,nut,ipe]]){
       strip(m,pos(0,h),pos(1,h),t,c,mat)
     }
   }
   for(let k of pairs){
     const u=2.267*k;
     m.face([2.39*k,shore.y,1.4],[2.39*k,deck,start],[2.39*k,deck-.245,start],[2.39*k,shore.y-.245,1.4],blue,paint);
     strip(m,[k*2.387,shore.y-.101,1.4],[k*2.387,deck-.101,start],.029,bronze,brass);
     strip(m,[k*1.887,shore.y+.013,1.4],[k*1.887,deck+.013,start],.038,gold,amber);
     rail(u,1.4,u,start);
     for(let v=3.433;v<start;v+=5.037){
       const b=grade(v);
       m.disc(u,(b-2.066)*.5,v,.166,b+1.923,blue,paint,10);
       body(u,v,.334,.334,-2,b-.126)
     }
   }
   const mid=(start+end)/2;
   panel(0,mid,26.646,end-start,deck,.573);
   m.panel(0,.544,mid,26.422,.431,end-start-.133,blue,paint,.136);
   m.panel(0,.706,end,.998*26.6,.082,.105,glass,mint);
   for(let j=-10;j<=10;j++){
     const v=mid+.387*j;
     strip(f,[-13.217,deck+.006,v],[13.217,deck+.006,v],.008,nut,ipe)
   }
   for(let k of pairs){
     rail(2.267*k,start+.092,13.126*k,start+.092);
     rail(13.126*k,start+.107,13.126*k,end-.104);
     rail(13.126*k,end-.104,1.411*k,end-.104);
     for(let j=0;j<3;j++){
       const u=(3.241+j*4.281)*k;
       m.disc(u,.741,end+.035,.143,.927,ink,plain,10);
       f.disc(u,.885,end+.035,.151,.147,silk,plain,10);
       m.panel(u,deck+.128,end-.523,.449,.222,.193,blue,plain,.037);
       strip(f,[u-.291,deck+.251,end-.521],[u+.291,deck+.251,end-.521],.056,bronze,brass)
     }
     const u=k*7.733;
     f.panel(u,deck+.238,mid-.944,4.247,.438,.842,blue,paint,.078);
     f.panel(u,deck+.471,mid-.944,4.299,.136,.879,teak,ipe,.062);
     f.panel(u,deck+.768,mid-1.282,4.29,.483,.121,nut,ipe,.046,[-.117,0,0]);
     body(u,mid-.99,4.317,.91,deck,deck+1.036,'seat');
     for(let i of pairs){
       const t=u+i*3.201;
       m.pole([t,deck-.082,mid-2.748],[t-.414*i,deck+2.966,mid-1.684],.092,blue,paint,12);
       m.pole([t-.139*i,deck+.91,mid-2.41],[t-.414*i,deck+3.291,mid+.419],.047,bronze,brass);
       body(t-i*.112,mid-2.301,.372,1.123,deck,deck+3.346,'post')
     }
     // Thin folded wing canopies over the waiting benches.
     const shade=(a,v)=>[u+(a-.5)*7.615,deck+3.006+.31*sin(a*PI)+.28*v,mid-3.315+4.195*v];
     for(let j=0;j<12;j++){
       const a=j/12,b=(j+1)/12;
       m.face(shade(a,0),shade(a,1),shade(b,1),shade(b,0),j%3===1?ivory:alabaster,wool);
       strip(f,shade(a,1),shade(b,1),.052,gold,amber)
     }
     body(u,mid-1.189,7.642,4.221,deck+2.949,deck+3.638,'roof');
     safetyRing(f,u,deck+.665,start+.176);
     // Portal over the shore approach. A sign faces each direction.
     m.panel(2.624*k,shore.y+1.649,.727,.247,3.326,.271,blue,paint,.039);
     body(k*2.624,.727,.251,.298,shore.y,shore.y+3.502,'post');
     strip(m,[k*2.464,shore.y+.108,.727],[k*2.464,shore.y+3.035,.727],.041,glass,mint)
   }
   m.panel(0,shore.y+3.188,.727,6.28,1.117,.253,blue,paint,.058);
   m.panel(0,shore.y+3.741,.727,6.317,.061,.391,gold,brass,.02);
   body(0,.727,6.314,.402,shore.y+2.623,shore.y+3.792,'sign');
   const english=['FLOWER QUAY','TOWER ISLAND','BANYAN QUAY'][d.n];
   for(let k of pairs)R8.plaque(o,0,shore.y+3.211,.727+.132*k,d.name,'0'+(d.n+1)+'   /   '+english+'   ·   PEARL CRUISE',3.827,k===1?0:PI,{bg:'#123346',rim:'#ffdc97'});
   const u=-3.535;
   f.panel(u,deck+1.17,mid+.433,.197,2.322,.173,blue,paint);
   f.panel(u,deck+1.961,mid+.433,2.292,.699,.139,jade,paint,.045);
   R8.plaque(details,u,deck+1.96,mid+.35,'栖光号 · 登船','RIVER LOOP   /   3 STOPS',2.217,PI);
   body(u,mid+.433,2.304,.189,deck,deck+2.348,'sign');
   for(let j=0;j<3;j++)f.panel(0,deck+.011,d.reach-8.108+j*.248,1.752,.014,.088,gold,brass);
   // A chain across the boarding gate keeps walkers from falling in.
   // Swimming visitors have a dedicated ladder, independent of the ship.
   curve(f,t=>[2.82*t-1.41,deck+.951-.34*sin(PI*t),end-.105],.018,bronze,brass,13);
   body(0,end-.106,2.824,.099,deck,deck+.991,'rail');
   for(let sideRail of pairs){
     const t=mid-.516+sideRail*.445;
     f.pipe([[12.79,deck+.011,t],[13.155,deck+1.217,t],[13.699,deck+1.117,t],[13.802,.177,t],[13.802,-1.25,t]],.043,alloy,brushed,8,17)
   }
   for(let j=0;j<7;j++)strip(f,[13.798,.976-.325*j,mid-.963],[13.798,.976-.325*j,mid-.069],.036,alloy,brushed);
   const [lx,lz]=local(13.869,mid-.516);
   R8.action(lx,-.573,lz,2.273,'登上游船浮台',()=>{
     const [u,v]=local(11.991,mid-.511),p=safeSite(u,v,deck,false,1.27,state.peer);
     if(p)place(p.x,p.z,-side*PI*.5,-.061,p.y)
   },()=>P.y<.144,.981);
   const hatch=group('收放跳板',o,0,deck,end),hm=model(hatch,false);
   hm.panel(0,-.032,.874,2.214,.097,1.901,teak,ipe,.028);
   for(let k of pairs)hm.panel(1.031*k,.027,.887,.068,.037,1.897,gold,amber);
   hm.end();gates.push(hatch);m.end();f.end();
   Trips.point(d.id,d.name,d.x,deck,d.z,d.yaw,-.074,'栖光号环岛游船。可到两岸和海洋馆，途中能停船、换座、拍照，也能邀请同伴同乘。',4.4);
   Trips.shortcuts[d.id]=()=>choose(d.n);
   R8.action(d.x,deck,d.z,4.206,d.name+' · 乘栖光号',()=>choose(d.n),()=>abs(P.y-deck)<.57&&!state.boat,.83);
   const ashore=d.axis(.94);
   R8.action(d.x,ashore.y,ashore.z,2.983,'栖光号 · 查看航线',()=>choose(d.n),()=>abs(P.y-ashore.y)<.816&&!state.boat,.418)
 }
 const save=frame.clone();setFrame();
 for(let d of stops){
   dock(d);
   const clone=vessel.clone(true);
   clone.name=d.name+' · 候船';clone.visible=false;root.add(clone);
   fleet.push({d,node:clone,fine:clone.children[0],glow:clone.children.at(-1)})
 }
 frame.copy(save);vessel.visible=false;
 for(let q of lamps)if(typeof Skyline9!=='undefined')Skyline9.lamp(...q,.341,.093,.669);
 // Activity simulation. One passenger owns the voyage clock, each owns a
 // camera. There is no new socket or persistence channel.
 let active=null,shown=null;
 const rates=[.58,1,1.72],views=['迎风船首','弧窗茶座','露天上层','外景跟拍','同伴合影'];
 const landmarks=[
   {name:'海洋馆',x:4435,y:19.42,z:-1045,range:409},
   {name:'汀月桥',x:4415.5,y:21,z:-1203,range:237},
   {name:'流云桥',x:4455.4,y:21,z:-884,range:256},
   {name:'风筝桥',x:4162,y:14,z:-995,range:181}
 ];
 const minute=()=>IslandClock.visual??IslandClock.minutes??720;
 const dark=()=>minute()<348||minute()>=1110;
 const nearStop=p=>p.stopped||p.remaining<=p.d?p.to:p.from;
 const transportTime=n=>{n=Math.ceil(n);return (n>=60?Math.floor(n/60)+' 分 ':'')+n%60+' 秒'};
 function choose(n){
   n=indexOf(n);
   if(!valid(n))return false;
   const full=route(n,n),start=()=>board(n,n);
   const items=[
     ['环岛一周 · 回到本站','途经另外两座码头，标准航速约 '+transportTime(full.duration)+'。',start,true]
   ];
   for(let i=1;i<=2;i++){
     const to=(n+i)%3,q=route(n,to);
     items.push(['前往'+stops[to].name,(i===1?'直达':'经停'+stops[(n+1)%3].name)+' · '+Math.round(q.length)+' 米 · 约 '+transportTime(q.duration),()=>board(n,to)])
   }
   const warning=typeof NET!=='undefined'&&NET?'双人房同步调整岛上时间。':'会调整岛上时间。';
   for(let [name,m] of [['晴昼环游 · 10:15',615],['灯影夜游 · 20:30',1230]]){
     items.push([name,warning+'全程可调速、停船取景。',()=>{
       IslandClock.send({minutes:m});start()
     }])
   }
   const peer=Trips.peer();
   if(acceptable(peer)&&Trips.canJoin())items.unshift(['加入同伴的栖光号','同船各自取景，航速由领航者控制。',()=>Trips.join(),true]);
   Trips.pick(stops[n].name+' · '+shipName,'免费环岛游船。普通航次沿用当前天色。每站可下船，同行时可以分别换座、拍照。',items);
   return true
 }
 function acceptable(p){
   return p?.kind===K&&p.id>0&&Number.isFinite(p.id)&&!p.done&&valid(p.from)&&valid(p.to)&&
     Number.isFinite(p.age)&&p.age>=0&&p.age<=route(p.from,p.to).duration+1.2&&Number.isFinite(p.rate)
 }
 const remoteTime=p=>p.age+clamp(Number.isFinite(p.time)?Trips.clock()-p.time:0,0,.34)*clamp(p.rate,0,1.72);
 function shipSpace(x,y,z,target=new V()){
   return target.set(x,y,z).applyQuaternion(vessel.quaternion).add(vessel.position)
 }
 function move(o,p){
   o.position.set(p.x,p.y,p.z);o.rotation.set(p.tilt,PI-p.yaw,p.roll,'YXZ')
 }
 function show(p,t){
   shown=p;vessel.visible=!!p;
   if(p){
     move(vessel,p);fine.visible=!!active||hypot(cam.position.x-p.x,cam.position.z-p.z)<87;
     reflection.visible=nightMix.value>.026
   }
   wake(p,t)
 }
 function hangar(i,p){
   const d=stops[i];
   return !p||p.from!==i&&p.to!==i&&hypot(p.x-d.berth.x,p.z-d.berth.z)>44
 }
 function seat(i,mode,target){
   const k=i?1:-1;
   if(mode===0)return shipSpace(k*.846,1.579,8.292,target);
   if(mode===1)return shipSpace(k*1.361,1.361,-1.474,target);
   return shipSpace(k*1.139,4.12,-1.338,target)
 }
 const contactPoint=new V();
 function passenger(i,mode,t,showPerson){
   const avatar=partnerModels[i],point=seat(i,mode,contactPoint);
   avatar.root.visible=showPerson&&point.distanceToSquared(cam.position)>.66;
   if(!avatar.root.visible)return;
   avatar.root.position.copy(point);avatar.root.rotation.copy(vessel.rotation);
   const sit=mode!==0;
   if(sit)avatar.root.position.y+=.45-.489*avatar.scale;
   avatar.pose(t,0,false,sit?'休息':'',-.027);
   if(sit)for(let j of [7,13]){
     avatar.bones[j].rotation.x=-1.391;
     avatar.bones[j+1].rotation.x=1.411
   }
 }
 function platform(i){
   const d=stops[i],k=state.seat?1:-1;
   const x=d.x+(state.joined?k*.913:0);
   const p=safeSite(x,d.z,d.y,false,2.14,state.peer)||warpSite(d.id)||d.landing;
   return {x:p.x,y:p.y,z:p.z,yaw:d.side>0?0:PI,pitch:-.078}
 }
 function cameraFor(s){
   const p=s.p;if(!p)return;
   const k=state.seat?1:-1;
   if(s.aim>=0){
     const q=landmarks[s.aim],eye=shipSpace(0,5.689,2.491),a=Math.atan2(q.x-eye.x,eye.z-q.z);
     const pitch=Math.atan2(q.y-eye.y,hypot(q.x-eye.x,q.z-eye.z));
     Trips.camera(eye.x,eye.y,eye.z,a+s.pan,clamp(pitch+s.tilt,-1.18,1.14),s.aim===0?clamp(5977./max(80.,hypot(q.x-eye.x,q.z-eye.z))+9.,29.,67.):57,-.32*p.roll);
     return
   }
   if(s.view===3){
     // Draw the chase camera close to the longitudinal axis under bridges.
     // The eye cannot swing through an arch foot on a narrow crossing.
     const distN=abs(p.x-4435),distW=abs(p.z+986);
     const bridge=max((1-S(44,92,distN))*(1-S(42,106,min(abs(p.z+1203),abs(p.z+884)))),
       (1-S(45,97,distW))*(1-S(38,96,abs(p.x-4162))));
     const near=S(7,44,min(p.d,p.remaining));
     const d=L(clamp(31.16*innerHeight/innerWidth,29.3,44),26,bridge);
     const a=p.yaw+(.716+s.pan)*(1-bridge)*(.376+.624*near);
     const y=L(clamp(10.31+s.tilt*8.56,2.25,19.65),5.768,bridge);
     const eye=new V(p.x-d*sin(a),y,p.z+d*cos(a));
     Trips.gaze(eye,new V(p.x,2.11,p.z),53);return
   }
   if(s.view===4){
     const eye=shipSpace(0,5.736,3.462);
     Trips.gaze(eye,shipSpace(0,5.074,-1.236),innerWidth<innerHeight?76:48);return
   }
   const t=s.view===0?shipSpace(k*.846,3.076,8.47):s.view===1?shipSpace(k*1.361,2.754,-1.219):shipSpace(k*1.139,5.517,-1.098);
   const bias=s.view===1?-k*.846:0;
   Trips.camera(t.x,t.y,t.z,p.yaw+bias+s.pan,clamp(s.tilt-(s.view===1?.149:.106)-p.tilt*.56,-1.156,1.082),s.view===1?71:67,-.611*p.roll)
 }
 // A postcard challenge is optional. Framing is checked in the actual lens
 // before the journal capture, not merely by selecting the target button.
 const aimVector=new V();
 function inFrame(s,i){
   const q=landmarks[i],distance=hypot(q.x-s.p.x,q.z-s.p.z);
   if(distance>q.range||distance<(i?36:84)||s.view===1||s.view===4)return false;
   const v=aimVector.set(q.x,q.y,q.z).project(cam);
   return v.z> -1&&v.z<1&&abs(v.x)<.656&&abs(v.y)<.54
 }
 const count=flags=>[1,2,4,8].filter(v=>flags&v).length;
 function board(start,finish,peer=null){
   const from=indexOf(start),to=indexOf(finish);
   if(!valid(from)||!valid(to)||active||state.full||peer&&(!acceptable(peer)||peer.from!==from||peer.to!==to))return false;
   const trip=route(from,to);
   const s={kind:K,title:shipName+' · '+(from===to?'环岛游船':stops[to].name),from,to,
     host:peer?(peer.host===0||peer.host===1?peer.host:1-state.seat):state.seat,
     revision:peer?.revision||0,request:false,token:peer?.id,transferGoal:state.nav,follow:!!peer&&peer.host!==state.seat,age:peer?remoteTime(peer):0,hold:!!peer?.hold,
     gear:[0,1,2].includes(peer?.gear)?peer.gear:1,rate:peer?clamp(peer.rate,0,1.72):1,view:0,aim:-1,miss:0,leg:0,brake:-1,
     done:false,marks:0,p:null,endMessage:'已在较近的游船码头下船。'};
   let together=null,statusTime=-1;
   const reset=()=>{s.pan=s.tilt=0;statusTime=-1;optics.reset()};
   function land(i){
     if(s.done||s!==Trips.active)return;
     s.done=true;
     Trips.leave(true,platform(i));
     toast('栖光号已靠岸 · '+stops[i].name+'　沿栈桥向前上岸。',3.2)
   }
   function reserve(){
     if(!s.p||s.done||Trips.active!==s)return;
     if(s.p.stopped){land(s.p.to);return}
     if(s.p.to===to&&(from!==to||s.p.leg===2)){
       if(s.follow){land(to);return}
       // Do not skip the final approach at speed. Show it from the water.
       s.hold=false;s.gear=1;
       s.age=max(s.age,trip.duration-5.7);s.tick(0,{h:0,v:0});reset();return
     }
     s.brake=s.brake===s.p.to?-1:s.p.to;
     toast(s.brake<0?'取消下站下船，继续原航程。':'已预约在'+stops[s.brake].name+'下船。');
     statusTime=-1
   }
   function focus(){
     if(s.aim>=0){s.aim=-1;reset();return}
     let selected=-1,best=Infinity;
     for(let [j,q] of landmarks.entries()){
       const d=hypot(s.p.x-q.x,s.p.z-q.z);
       if(d<(j?36:84)||d>q.range)continue;
       const rank=(s.marks&(1<<j)?2:0)+d/q.range;
       if(rank<best){best=rank;selected=j}
     }
     if(selected<0){toast('镜头范围内暂时没有地标。继续航行，靠近步桥或海洋馆再试。',2.6);return}
     s.aim=selected;s.view=2;reset()
   }
   function photograph(){
     if(!s.p||s.done)return;
     cameraFor(s);
     let i=s.aim;
     if(i<0)i=landmarks.findIndex((q,j)=>inFrame(s,j));
     const validPhoto=i>=0&&inFrame(s,i),label=validPhoto?landmarks[i].name:views[s.view];
     Trips.snapshot('栖光号 · '+label+(dark()?'夜景':'日景'),()=>{
       if(!validPhoto||s.done||Trips.active!==s)return;
       s.marks|=1<<i;statusTime=-1;
       const total=count(s.marks);
       toast(label+'已收入纪念册 · '+(total>=3?'三景巡游完成！':'江上三景 '+total+' / 3'),2.7)
     })
   }
   const skipper=()=>{if(s.follow){toast('申请领航后可以控制船速。');return false}return true};
   const handover=()=>!s.follow&&together?.invite&&together.revision===s.revision;
   function helm(){
     if(s.follow){
       s.request=!s.request;toast(s.request?'已向同伴申请领航。':'已撤回领航申请。');
     }else if(handover()){
       s.host=1-state.seat;s.revision++;s.follow=true;s.miss=0;toast('已交给同伴领航。')
     }else{
       s.gear=(s.gear+1)%3;s.hold=false
     }
     statusTime=-1
   }
   s.buttons=[
     ['KeyC',()=>views[(s.view+1)%views.length],()=>{s.aim=-1;s.view=(s.view+1)%views.length;reset()}],
     ['KeyF',()=>s.follow?(s.request?'撤回申请':'申请领航'):handover()?'交接领航':rates[s.gear]+'× 调速',helm],
     ['KeyQ',()=>s.hold?'续航':'停船',()=>{if(skipper()){s.hold=!s.hold;statusTime=-1}}],
     ['KeyR',()=>s.aim>=0?'自由取景':'找地标',focus],
     ['Space','拍照',photograph],
     ['KeyE',()=>s.p?.stopped?'下船':s.p?.to===to?s.follow?'提前下船':'提前靠岸':s.brake>=0?'取消预约':'下站下船',reserve,'main']
   ];
   s.tick=(dt,axis)=>{
     s.pan=clamp(s.pan+axis.h*1.581*dt,-PI,PI);s.tilt=clamp(s.tilt+axis.v*dt,-1.051,1.051);
     together=Trips.together(s);
     if(s.follow&&acceptable(together)&&together.revision>s.revision&&together.host===state.seat){
       s.revision=together.revision;s.host=state.seat;s.follow=s.request=false;s.miss=0;
       s.gear=[0,1,2].includes(together.gear)?together.gear:1;
       s.age=remoteTime(together);s.rate=clamp(together.rate,0,1.72);s.hold=!!together.hold;
       toast('现在由你领航。');statusTime=-1
     }
     if(s.follow){
       if(acceptable(together)&&together.from===from&&together.to===to&&(together.revision||0)>=s.revision){
         s.miss=0;s.hold=!!together.hold;s.rate=clamp(together.rate,0,1.72);
         if([0,1,2].includes(together.gear))s.gear=together.gear;
         const expected=remoteTime(together);
         const projected=s.age+dt*s.rate,error=expected-projected;
         s.age=abs(error)>.38?expected:projected+error*(1-Math.exp(-dt*8.7))
       }else{
         s.age+=s.rate*dt;s.miss+=dt;
         if(s.miss>.783){
           s.follow=s.request=false;s.host=state.seat;s.revision++;s.gear=1;s.hold=false;
           toast('同伴已离船，你可以接管航速。')
         }
       }
     }else{
       const want=s.hold?0:rates[s.gear],change=clamp(want-s.rate,-.594*dt,.493*dt);
       s.age+=dt*(s.rate+change*.5);s.rate+=change
     }
     // Never miss a booked landing on a slow frame or a skipper's clock jump.
     s.age=clamp(s.age,0,trip.duration);
     if(s.brake>=0){
       const request=trip.parts.find(q=>q.path.to===s.brake);
       if(request&&s.age>=request.t1){land(s.brake);return}
     }
     if(s.age>=trip.duration){land(to);return}
     const p=s.p=trip.pose(s.age,state.time,s.rate);
     if(p.leg!==s.leg){s.leg=p.leg;statusTime=-1}
     show(p,state.time);
     const pos=seat(state.seat,s.view,contactPoint);
     P.x=pos.x;P.y=pos.y;P.z=pos.z;P.yaw=p.yaw;P.pitch=-.098;state.speed=p.speed;
     if(s.aim>=0){
       const a=landmarks[s.aim],r=hypot(a.x-p.x,a.z-p.z);
       if(r>a.range+4||r<(s.aim?32:81)){s.aim=-1;reset()}
     }
     if(s.t>=statusTime){
       statusTime=s.t+.105;
       const stop=stops[p.to].name,remaining=Math.ceil(p.remaining);
       let value=p.stopped?'停靠 '+stop+'　'+(s.hold?'候船':Math.ceil((p.next-s.age)/max(.58,s.rate))+' 秒') :
        (s.hold?'停船取景':'驶向 '+stop)+'　'+remaining+' m　'+Math.round(p.speed*3.6)+' km/h';
       let note=s.aim>=0?'对准'+landmarks[s.aim].name+' · 按快门收进纪念册':
        p.stopped?'可在本站下船，留在船上将继续环岛。':
        (s.follow?'同行 · ':'')+views[s.view]+' · 拖动环顾　'+(s.brake>=0?'下站已预约':count(s.marks)>=3?'江上三景已完成':'找地标拍三景　'+count(s.marks)+' / 3');
       Trips.status(value,note,p.distance/trip.length)
     }
   };
   s.enter=()=>{active=s;s.tick(0,{h:0,v:0})};
   s.lens=()=>cameraFor(s);
   s.cast=t=>{
     const together=Trips.together(s);
     passenger(state.seat,s.view,t,s.view>=3);
     if(together)passenger(1-state.seat,s.view===4?4:together.mode|0,t,true)
   };
   s.exit=()=>platform(s.p?nearStop(s.p):from);
   s.net=()=>({from,to,age:s.age,rate:s.rate,gear:s.gear,time:Trips.clock(),hold:+s.hold,
      driver:+!s.follow,host:s.host,invite:+s.request,revision:s.revision,mode:s.view,leg:s.leg,done:+s.done});
   s.free=()=>{active=null;state.speed=0;show(null,state.time);partnerModels[state.seat].root.visible=false;
     if(Trips.together(s))partnerModels[1-state.seat].root.visible=false};
   return Trips.begin(s)
 }
 Trips.receivers[K]=p=>acceptable(p)&&board(p.from,p.to,p);
 const nearShip=(p,x,z,r)=>{
   if(!p||abs(p.x-x)>13+r||abs(p.z-z)>13+r)return false;
   const u=x-p.x,v=z-p.z,c=cos(p.yaw),s=sin(p.yaw);
   const forward=u*s-v*c,side=abs(u*c+v*s);
   if(forward>12.3+r||forward< -11.96-r)return false;
   return side<=station(clamp(forward,-11.51,12.23)).x+.212+r
 };
 function contact(x,z,y,r=.266,h=1.822){
   if(x<3938||x>4778||z< -1266||z> -832||y>6.47||y+h<-.92)return false;
   if(nearShip(shown,x,z,r))return true;
   for(let q of stops)if(hangar(q.n,shown)&&nearShip(q.berth,x,z,r))return true;
   return false
 }
 const ceiling=(x,z)=>contact(x,z,0,4.3)?7.742:0;
 // Planting and wheel probes use the same 4.78 m gangway corridor.
 function reserved(x,z,r=0){
   if(x<4028-r||x>4624+r||z< -1264-r||z> -819+r)return false;
   for(const d of stops){
     const s=(z-d.shore.z)*d.side,u=abs(x-d.x);
     if(s>=-2-r&&s<=d.start+r&&u<=3.356+r)return true;
     if(s>=d.start-r&&s<=d.reach+4+r&&u<14.11+r)return true
   }
   return false
 }
 function tyre(x,z,y){
   if(!reserved(x,z,.441))return false;
   const surface=supportAt(x,z,y,.166);
   return surface>y&&surface<=y+.137&&!solidAtFoot(x,z,surface,.166,1.22)
 }
 function update(t){
   if(!active){
     const peer=Trips.peer();
     if(acceptable(peer)){
       const p=route(peer.from,peer.to).pose(remoteTime(peer),t,peer.rate);
       if(hypot(cam.position.x-p.x,cam.position.z-p.z)<356){
         show(p,t);passenger(1-state.seat,peer.mode|0,t,true)
       }else if(shown)show(null,t)
     }else if(shown)show(null,t)
   }
   const eye=cam.position;
   const area=eye.x>3500&&eye.x<5210&&eye.z> -1710&&eye.z< -400&&eye.y<561;
   root.visible=area||!!active;
   if(!root.visible)return;
   amber.emissiveIntensity=.081+nightMix.value*1.223;
   mint.emissiveIntensity=.035+nightMix.value*.916;
   for(let {node,d,fine,glow} of fleet){
     const b=d.berth,distance=(eye.x-b.x)**2+(eye.z-b.z)**2+(eye.y-1.5)**2;
     const available=hangar(d.n,shown);
     node.visible=available&&distance<267**2;
     gates[d.n].visible=available||!!shown&&hypot(shown.x-b.x,shown.z-b.z)<.62&&shown.speed<.75;
     if(!node.visible)continue;
     fine.visible=distance<74**2;glow.visible=nightMix.value>.026;
     node.position.set(b.x,.031*sin(t*1.217+d.n),b.z);
     node.rotation.set(.002*cos(t+3*d.n),PI-b.yaw,.0065*sin(1.32*t+d.n),'YXZ')
   }
 }
 Trips.handlers.push(update);
 return {root,vessel,stops,docks:stops,legs,route,connect,board,choose,contact,ceiling,reserved,tyre,landmarks,
   get active(){return active},get shown(){return shown}}
})();
partial9.pearlCruise=PearlCruise10;
