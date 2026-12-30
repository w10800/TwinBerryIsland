// The short links meet the original resort roads as well as the airport.
// Heights are solved on the final terrain, including the old upper range.
function coastalLinks100(){
  if(coastalLinks100.cache)return coastalLinks100.cache;
  const T=THREE;
  const controls=[
    ['airport','机场迎宾大道',1.704,16.734,
      [[2840,176],[2840,195],[2837,211],[2826,223],[2804,228],[2762,228],[2670,225],[2547,228],[2484,233],[2458,247],[2444,267],[2440,300],[2440,347],[2440,402.31]]],
    ['east','云港滨湖路',1.657,1.734,
      [[842.43,-614],[865,-614],[896,-612],[930,-607],[978,-604],[1048,-608],[1107,-638],[1174,-679],[1247,-691],[1349,-681],[1427,-676],[1494,-713],[1547,-781],[1573,-857],[1602,-909],[1649,-939],[1677,-948],[1707.21,-948]]],
    ['west','西峡景观线',150.734,1.686,
      [[-1130,-1904.04],[-1130,-1868],[-1112,-1828],[-1070,-1801],[-965,-1742],[-885,-1678],[-759,-1627],[-669,-1606],[-501,-1595],[-428,-1569],[-370,-1502],[-285,-1420],[-200,-1358],[-167,-1287],[-160,-1217],[-156,-1153],[-134,-1089],[-137,-1038],[-116,-979],[-119,-923],[-147,-868],[-148,-802],[-161,-748],[-169,-707],[-139,-647],[-145,-602],[-175,-565],[-185,-547],[-185,-526.3]]],
    ['reef','蓝礁湾 · 海门路',16.734,3.982,
      [[2440,1051.69],[2440,1118],[2411,1204],[2366,1341],[2351,1438],[2369,1550],[2411,1662],[2458,1748],[2455,1824],[2440,1879],[2440,1925]]]
  ];
  const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
  const map=new Map();
  const routes=controls.map(([key,name,start,end,pts],id)=>{
    const spline=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
    spline.arcLengthDivisions=1800;
    // The old hairpin at the terminal had a 20 m inside-out radius.
    // Two circular returns now fit the full 48 m section without a fold.
    const runway=key==='airport',R=48,B=95,l1=R*Math.PI/2,l2=B*Math.PI/2;
    const L=runway?4+l1+257+l2+79.31:spline.getLength();
    const n=Math.ceil(L/2.82),rows=[],points=[];
    const airportCurve=d=>{
       if(d<=4)return [2840,176+d,0,1];
       d-=4;
       if(d<l1)return [2792+R*Math.cos(d/R),180+R*Math.sin(d/R),-Math.sin(d/R),Math.cos(d/R)];
       d-=l1;
       if(d<257)return [2792-d,228,-1,0];
       d-=257;
       if(d<l2)return [2535-B*Math.sin(d/B),323-B*Math.cos(d/B),-Math.cos(d/B),Math.sin(d/B)];
       return [2440,323+d-l2,0,1]
    };
    const coords=[];
    for(let j=0;j<=n;j++){
       const p=spline.getPointAt(j/n);
       coords.push([p.x,p.z])
    }
    const survey=j=>{
       if(key==='east'&&j<19){
          const [x,z]=coords[j],t=clamp((x-856)/36,0,1);
          return [x,-614+(z+614)*t*t*(3-2*t)]
       }
       if(key!=='west'||j<581||j>=n)return coords[j];
       // Smooth the last S at the valley portal. Both mountain-road
       // station indices and the original harbour ties stay unchanged.
       const p=coords[j],a=[0,0];
       let w=0;
       for(let k=-19;k<=19;k++){
          const q=coords[j+k]||[2*coords[n][0]-coords[2*n-j-k][0],2*coords[n][1]-coords[2*n-j-k][1]];
          const s=20-Math.abs(k);
          a[0]+=s*q[0];a[1]+=s*q[1];w+=s
       }
       const t=clamp((j-581)/32,0,1),f=t*t*(3-2*t);
       const x=p[0]+(a[0]/w-p[0])*f;
       // Ease the bearing into the perpendicular joint at the depot.
       const entry=Math.sin(Math.PI*.5*clamp((n-j)/18,0,1));
       return [-185+(185+x)*entry,p[1]+(a[1]/w-p[1])*f]
    };
    let len=0;
    for(let j=0;j<=n;j++){
       const t=j/n,last=rows.at(-1);
       const P=runway?airportCurve(t*L):survey(j);
       let [x,z,dx,dz]=P;
       if(!runway){
          const dir=spline.getTangentAt(t);dx=dir.x;dz=dir.z;
          if(key==='west'&&j>581||key==='east'&&j>0&&j<19){
             const u=survey(j-1),v=survey(Math.min(n,j+1)),l=Math.hypot(v[0]-u[0],v[1]-u[1]);
             dx=(v[0]-u[0])/l;dz=(v[1]-u[1])/l
          }
          if(j===0||j===n){dx=key==='east'?1:0;dz=key==='east'?0:1}
       }
       if(last)len+=Math.hypot(x-last.x,z-last.z);
       const r={x,z,dx,dz,u:dz,v:-dx,d:len,w:24,h:0};
       rows.push(r);points.push([r.x,r.z,0]);
      if(last){
        last.next=r;last.length=r.d-last.d;
        const rx=(r.x-last.x)/last.length,rz=(r.z-last.z)/last.length;
        last.rx=rx;last.rz=rz;
        for(let i=Math.floor((r.x-54)/64);i<=Math.floor((r.x+54)/64);i++)
        for(let j=Math.floor((r.z-54)/64);j<=Math.floor((r.z+54)/64);j++){
            const k=i*512+j;if(!map.has(k))map.set(k,[]);
            map.get(k).push(last)
        }
      }
    }
    // Keep the surveyed 48 m right of way intact. A station on the final
    // approach may have fewer live lanes, cycle tracks and wider terraces.
    const first=key==='east'||key==='airport',landing=key==='east'?rows[3].d:0;
    const toEnd=d=>first?d:len-d;
    const profile=station=>{
       const a=key==='east'?14:key==='west'?14:key==='airport'?16:12;
       const b=key==='east'?190:key==='west'?182:key==='airport'?149:157;
       const t=clamp((station-a)/(b-a),0,1),f=t*t*(3-2*t);
       const endWidth=key==='east'?4.17:key==='west'?6.24:key==='reef'?6:5.78;
       const w=endWidth+(20.5-endWidth)*f;
       const verge=w+.216,cycle=verge+1.145;
       const travel=key==='airport'?4+14.875*f:key==='reef'?4.12+14.755*f:w-1.625;
       return {station,f,w,verge,cycle,walk:cycle+1.063,travel,lanes:Math.max(1,Math.round((w-1)/3.25))}
    };
    // Sample one of the original mainline traces on the live road. Work
    // inwards from the outer edge so each disappearing lane merges onto
    // the next open lane. The outside walkway bends with the cycle track.
    const lateral=(d,w)=>{
       const p=profile(toEnd(d)),a=Math.abs(w),side=Math.sign(w);
       if(p.f>=1||!side)return w;
       if(a>=20.5)return side*(p.w+a-20.5);
       const neck=key==='airport'?4:key==='reef'?4.12:key==='west'?3.65:2.51;
       const inside=Math.min(a,neck);
       // A lateral station cannot fall inside the opposing carriageway.
       // The bus trace has a larger minimum turn radius than a car.
       if(Math.abs(a-18.875)<.001&&(key==='airport'||key==='reef'))return side*p.travel;
       return side*Math.max(inside,a+p.w-20.5)
    };
    const entry=profile(0),full=key==='east'?190:key==='west'?182:key==='airport'?149:157;
    return {key,name,start,end,rows,points,n,length:len,width:48,lanes:12,laneWidth:3.25,median:2,first,toEnd,profile,entry,full,landing,lateral,startRow:key==='east'?3:0}
  });
  // Signed side of a surveyed median boundary. Its two ends use
  // different normals on a bend, just like the inlaid strip itself.
  function bank(a,b,x,z,w){
     return (x-a.u*w)*(b.z-a.z+(b.v-a.v)*w)-(z-a.v*w)*(b.x-a.x+(b.u-a.u)*w)
  }
  function check(x,z,r,ref,withIsland=false){
     const row=map.get(Math.floor(x/64)*512+Math.floor(z/64));if(!row)return null;
     let best=1e6,chosen=null;
     for(let a of row){
       const u=x-a.x,v=z-a.z,d=u*a.rx+v*a.rz,k=clamp(d,0,a.length),frac=k/a.length;
       const q=(u-a.rx*k)**2+(v-a.rz*k)**2;
       if(q>best||q>(a.w+(a.next.w-a.w)*frac+r+.074)**2)continue;
       if(ref===undefined)return true;
       // Interpolate the exact two rendered triangles at a bend. The
       // inside and outside radii do not share a perpendicular end plane.
       const b=a.next;
       const ax=a.x-a.u*a.w,az=a.z-a.v*a.w,px=x-ax,pz=z-az;
       const bx=b.x-b.u*b.w-ax,bz=b.z-b.v*b.w-az;
       const cx=b.x+b.u*b.w-ax,cz=b.z+b.v*b.w-az;
       const dx=2*a.u*a.w,dz=2*a.v*a.w;
       let hp;
       const den=bx*cz-bz*cx;
       const m=(px*cz-pz*cx)/den,n=(bx*pz-bz*px)/den;
       if(m>=-.0001&&n>=-.0001&&m+n<=1.0001)hp=m+n;
       else{
         const den2=cx*dz-cz*dx;
         const t=(px*dz-pz*dx)/den2,s=(cx*pz-cz*px)/den2;
         if(t<-.0001||s<-.0001||t+s>1.0001)continue;
         hp=t
       }
       let y=a.h+(b.h-a.h)*hp;
       // A planted island is part of the road surface. Sampling it
       // here avoids a second overhead collider on a steep approach.
       if(withIsland&&q<=1.000001&&a.island10&&bank(a,b,u,v,-1)>=0&&bank(a,b,u,v,1)<=0){
          const turf=bank(a,b,u,v,-.716)>=0&&bank(a,b,u,v,.716)<=0;
          y+=(turf?.153:.122)*(a.island10[0]+a.island10[1]*clamp(hp,0,1))
       }
       if(ref==null||ref>=y-.461){best=q;chosen=y}
     }
     return chosen
  }
  // One surveyed socket, shared with the public quarter before grading.
  const link=routes.find(r=>r.key==='east'),east=link.rows[0];
  const valleyCut=12, lakeGate={x:east.x,z:east.z,half:east.w,curb:link.entry.w,
     cycleIn:link.entry.verge,cycleOut:link.entry.cycle,lip:4.43+link.landing,origin:link.landing,cx:838,cz:-614,
     west:17.72,ring:9.96,bed:4.26,apron:5.03,track:7.42,draw:banyanSocket103};
  return coastalLinks100.cache={routes,lakeGate,valleyCut,check,reserved:(x,z,r=0)=>!!check(x,z,r)}
}
// The 48 m lake boulevard meets a narrow, established neighbourhood.
// The quarter owns the whole flat turning apron, up to the first station.
// The old cross street now bends around a protected central garden.
// Four tangent branches share one flat circular carriageway. The two
// northern and southern footways used to run into a 49-bar crossing.
// Inner island sign for the smaller double-sail roundabout. On this
// flat plate both nested arrows fit with 62 mm end margins and a 32 mm gap.
function banyanSign103(signs,center,angle,iron,plain,lamp){
   const c=cos(angle),s=sin(angle);
   const p=(u,v,d=0)=>[center[0]-u*s+d*c,center[1]+v,center[2]+u*c+d*s];
   signs.pole(p(0,-.32,-.03),p(0,.188,-.03),.026,iron,plain,6);
   const A=p(-.368,-.157),B=p(-.368,.203),C=p(.368,.203),D=p(.368,-.157);
   const E=p(-.368,-.157,-.016),F=p(-.368,.203,-.016),G=p(.368,.203,-.016),H=p(.368,-.157,-.016);
   signs.face(A,B,C,D,0x254958);signs.face(H,G,F,E,0x254958);
   signs.face(E,F,B,A,iron);signs.face(D,C,G,H,iron);signs.face(B,F,G,C,iron);signs.face(D,H,E,A,iron);
   for(const q of [-1,1]){
      const n=.096+q*.161;
      signs.face(p(n-.08,.146,.006),p(n+.049,.146,.006),p(n-.112,.014,.006),p(n-.241,.014,.006),0xffebae,lamp);
      signs.face(p(n-.241,.014,.006),p(n-.112,.014,.006),p(n+.049,-.117,.006),p(n-.08,-.117,.006),0xffebae,lamp)
   }
}
function banyanSocket103(m,x,z,y,X,W,road){
 const {plain,asphalt,travertine,brushed,luminous}=R8;
 const tau=2*PI,R=road.ring,grain=0x556377,sand=0xd5c7ae,white=0xf8edd1;
 const green=0x348784,trim=0xbeb7a1,amber=0xe8b654,bronze=0xb78349,iron=0x324848;
 const bed=road.bed,walk=2.91,skin=Skins10.create(0,0,0,.086);
 const p=(a,r,h=0)=>[x+r*cos(a),y+h,z+r*sin(a)];
 const shift=(pt,d)=>[pt[0],pt[1]+d,pt[2]];
 const area=(a,b,c)=>(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);
 function top(a,b,c,d,tint,mat=plain,support=false){
    if(abs(area(a,b,c))<1e-7){
       if(abs(area(a,c,d))<1e-7)return;
       [a,b,c,d]=[a,c,d,d]
    }
    if(area(a,b,c)>0)[a,b,c,d]=[c,b,a,d];
    m.face(a,b,c,d,tint,mat);
    // Wheel and shoe contacts share one level foundation. The tactile
    // ribs, 17 mm paint ridges and the truck apron are not overhead slabs.
    if(support)skin(...[a,b,c,d].map(t=>[t[0],y,t[2]]))
 }
 function strip(a,b,w,tint,h=.013,mat=plain){
    const u=b[0]-a[0],v=b[2]-a[2],l=hypot(u,v);
    if(l<.0005)return;
    const pt=(a,k)=>[a[0]+k*v/l*w*.5,a[1]+h,a[2]-k*u/l*w*.5];
    top(pt(a,1),pt(b,1),pt(b,-1),pt(a,-1),tint,mat)
 }
 const near=m.parent&&R8.visibility&&typeof landscapeGroup==='function';
 const signs=near?R8.model(R8.visibility(R8.group('榕荫 · 回旋指引',m.parent),x,y,z,284),false):m;
 const lamp=R8.luminous||plain;
 const arms=road.arms=[],sides=[-1,1];
 // u runs away from the island. v is to the right of outbound traffic.
 for(let i=0;i<4;i++){
    const a=i*PI/2,c=cos(a),s=sin(a),w=i===0?road.curb:i===2?2.95481:W;
    const end=i===0?road.lip:i===2?road.west:road.half;
    const radius=i===0?3.84:3.62,centre=w+radius;
    const cut=Math.asin(centre/(R+radius)),run=(R+radius)*cos(cut);
    const pt=(u,v,t=0)=>[x+u*c-v*s,y+t,z+u*s+v*c];
    const arc=(t,e,d)=>pt(run-(radius-d)*sin(t),e*(centre-(radius-d)*cos(t)));
    const straight=(u,e,d)=>pt(u,e*(w+d));
    arms.push({a,pt,w,cut,run,arc,end,straight,walk:i===0?15.23:15.36});
 }
 function kerb(at,bt,da=walk,db=da,ia=.216,ib=ia,ca=1.361,cb=ca){
    const cut=(a,b,c,d,col,mat,h)=>{
       const A=shift(at(a),h),B=shift(bt(c),h),C=shift(bt(d),h),D=shift(at(b),h);
       top(A,B,C,D,col,mat,true)
    };
    cut(0,ia,0,ib,white,plain,.015);
    if(ca>ia||cb>ib)cut(ia,ca,ib,cb,green,plain,.017);
    if(da>ca||db>cb)cut(ca,da,cb,db,sand,travertine,.031);
    m.face(at(0),bt(0),shift(bt(0),.015),shift(at(0),.015),trim);
    m.face(shift(at(da),.031),shift(bt(db),.031),shift(bt(db),-.15),shift(at(da),-.15),trim)
 }
 function radial(a,b,inner,outer,col,mat=plain,h=0,k=h,support=false){
    top(p(a,inner,h),p(b,inner,h),p(b,outer,k),p(a,outer,k),col,mat,support)
 }
 // Divide the annulus at every tangent, including the zero-angle seam.
 const sectors=[];
 for(let i=0;i<4;i++){
    const arm=arms[i],next=arms[(i+1)%4];
    const a=arm.a,b=a+arm.cut,d=a+.5*PI-next.cut,f=a+.5*PI;
    for(const [u,v,type] of [[a,b,1],[b,d,0],[d,f,-1]]){
       for(let j=0;j<10;j++){
          const l=u+(v-u)*j/10,r=u+(v-u)*(j+1)/10;
          sectors.push([l,r]);
          radial(l,r,road.apron,R,grain,asphalt,0,0,true);
          // Paved truck apron rests against a segmented, non-mountable planter.
          radial(l,r,bed,road.apron-.103,j%3?0xc99365:0xd2a77e,travertine,.059,.004,true);
          radial(l,r,road.apron-.103,road.apron,white,plain,.004,0,true);
          if(type===0){
             kerb(d=>p(l,R+d),d=>p(r,R+d));
          }else{
             const origin=type===1?arm:next;
             top(p(l,R),p(r,R),origin.pt(origin.run,0),origin.pt(origin.run,0),grain,asphalt,true)
          }
       }
    }
 }
 const arrow=(a,r)=>{
   const at=(u,v,h=.019)=>p(a-u/r,r+v,h);
   for(let j=0;j<8;j++){
      const u=-1.67+j*.287;
      top(at(u,-.137),at(u+.287,-.137),at(u+.287,.137),at(u,.137),white)
   }
   top(at(.608,-.62),at(1.783,-.005),at(1.783,.005),at(.608,.62),white)
 };
 for(let i=0;i<4;i++){
   const {a,pt,w,cut,run,arc,end,straight}=arms[i];
   arrow(a+PI*.25,road.track);
   for(const e of sides){
      const U=pt(run,0);
      for(let j=0;j<15;j++){
         const l=(PI*.5-cut)*j/15,r=(PI*.5-cut)*(j+1)/15;
         top(U,arc(l,e,0),arc(r,e,0),U,grain,asphalt,true);
         kerb(d=>arc(l,e,d),d=>arc(r,e,d))
      }
      const END=i===0?walk:X-w,t=i===0?0:i===2?1:2;
      const start=t===2?18.39:run;
      if(start>run)kerb(d=>straight(run,e,d),d=>straight(start,e,d));
      const gap=t===1?.691*X-w:t===2?.12:.216;
      const cap=t===1?.814*X-w:t===2?.12:1.361;
      kerb(d=>straight(start,e,d),d=>straight(end,e,d),walk,END,.216,gap,1.361,cap);
      strip(pt(run,e*(w-.266)),pt(end,e*(w-.266)),.096,white);
   }
   top(pt(run,-w),pt(end,-w),pt(end,w),pt(run,w),grain,asphalt,true);
   // Yield teeth on the approach, including the small outer half of
   // the curve. All four entries require the same anticlockwise motion.
   const teeth=i===0?7:5;
   for(let k=0;k<teeth;k++){
      const v=-(i===0?.83:.32)-(w-(i===0?.77:.11))*(.5+k)/teeth;
      const u=run-.641;
      top(pt(u,v-.18,.02),pt(u,v+.18,.02),pt(u+.511,v+.011,.02),pt(u+.511,v-.011,.02),white)
   }
   if(i!==0){
      const d=arms[i].walk,cycle=d-1.809;
      const zstep=(2*w-.32)/8;
      for(let j=0;j<8;j++){
         const v=-w+.16+zstep*(j+.245);
         top(pt(d-1,v,.016),pt(d+1,v,.016),pt(d+1,v+.51*zstep,.016),pt(d-1,v+.51*zstep,.016),white);
         top(pt(cycle-.408,v-.122,.017),pt(cycle+.408,v-.122,.017),
             pt(cycle+.408,v+.532*zstep,.017),pt(cycle-.408,v+.532*zstep,.017),green)
      }
      if(end-d>1.08)for(const s of sides)strip(pt(d+1.084,s*.078),pt(end,s*.078),.062,amber);
      strip(pt(d+1.39,-w+.22),pt(d+1.39,-.166),.18,white);
      for(const e of sides)for(let j=-3;j<=3;j++)
        strip(pt(d+.241*j,e*(w+1.359)),pt(d+.241*j,e*(w+1.788)),.114,amber,.046)
   }
   // A narrow refugial nose leaves the cut-through and tyre path clear.
   const tip=i===0?run+.065:run+.017,endU=i===0?end:13.003;
   const nose=i===0?.757:.226;
   for(let k=0;k<6;k++){
      const point=(t,s,h)=>pt(tip+t*(endU-tip),s*nose*sqrt(t),h);
      let l=k/6,r=(k+1)/6;
      top(point(l,-1,.046),point(r,-1,.046),point(r,1,.046),point(l,1,.046),amber,plain,true);
      for(let e of sides)
         m.face(point(l,e,0),point(l,e,.05),point(r,e,.05),point(r,e,0),white)
   }
   // Reflective porcelain buttons on the outside rim and a chevron
   // facing traffic, both wholly inside the island border.

   for(let j=-1;j<=1;j++){
      const angle=a+.25*j;
      banyanSign103(signs,p(angle,bed-.097,.563),angle,iron,plain,lamp)
   }
 }
 // The planter is a circle in plan, with a separate support for the
 // sculptural pair of hammered bronze sails. Never put a post on a lane.
 const count=24,halfStep=PI/count;
 for(let j=0;j<count/2;j++){
    const a=j*2*halfStep;
    bodyAt(x,z,2*bed*sin(halfStep),2*bed*cos(halfStep),y-.042,y+.82,'planter',a/rad)
 }
 bodyAt(x,z,3.02,3.02,y,y+4.82,'post');
 const rings=[[bed,.07],[bed,.227],[bed-.078,.285],[bed-.23,.285],[bed-.23,.203],[1.88,.203],[1.8,.279],[1.681,.279]];
 const colours=[0x9b8262,0xdac199,0xffe2b4,0xb4a184,0x477543,0xd3bc97,0x987149];
 for(let j=0;j<sectors.length;j++){
    const [l,r]=sectors[j];
    for(let k=0;k<rings.length-1;k++){
       const [a,h]=rings[k],[b,g]=rings[k+1];
       m.face(p(l,a,h),p(r,a,h),p(r,b,g),p(l,b,g),colours[k],
           k===1&&j%3!==0?lamp:k===4?plain:travertine)
    }
 }
 m.disc(x,y+.163,z,1.71,.239,0x4a6266,plain,60);
 m.disc(x,y+.344,z,1.311,.153,0xe6d2ae,travertine,48);
 m.disc(x,y+.462,z,1.127,.093,bronze,brushed,48);
 for(let i=0;i<2;i++){
    const point=(t,s)=>{
       const a=.81+i*PI+1.76*t-.193*s*sin(t*PI);
       const r=(.774+.373*sin(t*3.44))*(1-.519*t)+s*.391*(1-t);
       return [x+r*cos(a),y+.502+(i?3.469:4.221)*t,z+r*sin(a)]
    };
    for(let j=0;j<28;j++){
      const l=j/28,r=(j+1)/28;
      for(let s of [-1,1])m.face(point(l,s),point(r,s),point(r,0),point(l,0),i?0x43878b:0xdbaf69,brushed);
      for(let s of [-1,0,1])m.pole(point(l,s),point(r,s),s?.031:.019,s?0xf4d494:0xfee7a9,s?brushed:lamp,6)
    }
 }
 // Draw the planting through the shared Blender stock, independently
 // of the traffic network. Read the actual finished floor of this bed.
 road.verge47={x,y,z,radius:bed,flat:true,inner:rings[5][0],outer:rings[4][0],level:rings[5][1]};
 if(signs!==m)signs.end();
 // Tangent paths for navigation, survey and low-speed arrivals. From and
 // to count clockwise from east. Traffic circulates counterclockwise.
 road.turn=(from,to)=>{
   if(!Number.isInteger(from)||!Number.isInteger(to)||!arms[from]||!arms[to])throw Error('港口方向无效');
   const points=[],arc=road.track;
   function approach(index,sign){
     const t=arms[index],off=index===0?2.51:t.w*.5;
     const r=4.8,v=off+r,delta=Math.asin(v/(arc+r)),join=(r+arc)*Math.cos(delta);
     const list=[];
     for(let j=0;j<26;j++)list.push(t.pt(t.end+(join-t.end)*j/26,sign*off));
     for(let j=0;j<=24;j++){
       const a=(PI*.5-delta)*j/24;
       list.push(t.pt(join-r*Math.sin(a),sign*(v-r*Math.cos(a))))
     }
     return {delta,list}
   }
   const A=approach(from,-1),B=approach(to,1);
   points.push(...A.list);
   const start=arms[from].a-A.delta,distance=((from-to+4)%4||4)*PI/2-B.delta-A.delta;
   const N=Math.ceil(arc*distance/.241);
   for(let j=1;j<N;j++)points.push(p(start-distance*j/N,arc));
   points.push(...B.list.reverse());
   return points.map(([x,y,z])=>({x,y,z}))
 }
}
function gradeCoast100(route,ground,cliff){
 const {n,rows,start,end,key}=route;
 const grade=.126;
 for(let i=0;i<=n;i++){
   const r=rows[i],middle=ground(r.x,r.z);
   let top=0,low=999;
   for(let k=-8;k<=8;k++){
      const x=r.x+(r.w+.77)*r.u*k/8,z=r.z+(r.w+.77)*r.v*k/8;
      const value=Math.max(ground(x,z),cliff(x,z));top=Math.max(top,value);low=Math.min(low,value)
   }
   r.low=low;r.earth=middle;r.h=key==='west'?Math.max(top+.193,Math.min(14.872+2.86*Math.cos(r.d*.012),end+Math.max(.03,(route.length-r.d-10.4)*.106))):top+.151;
   if(key==='reef')r.h=Math.max(r.h,3.982,Math.min(16.734,end+.1*(route.length-r.d)));
   const limit=Math.min(r.d,route.length-r.d);
   if(limit<4)r.h=(r.d<4?start:end)+limit*.017;
 }
 function fit(){
   for(let d of [1,-1])for(let i=d===1?1:n-1;i>=0&&i<=n;i+=d){
      const q=rows[i],p=rows[i-d];q.h=Math.max(q.h,p.h-Math.abs(q.d-p.d)*grade)
   }
 }
 // Give both M1 mouths a level bell. A crossfall across a 48 m bridge
 // otherwise leaves the downhill side below the adjoining mountain ramp.
 if(key==='west'){
    for(const [index,peak] of [[58,155.19],[477,17.44]]){
       const here=rows[index].d;
       for(const a of rows)a.h=Math.max(a.h,peak-.118*Math.max(0,Math.abs(a.d-here)-14.87))
    }
 }
 fit();
 // Ease curves above abrupt changes, maintaining the surveyed clearance.
 for(let pass=0;pass<3;pass++){
    const alts=rows.map(p=>p.h);
    for(let i=1;i<n;i++){
       let s=0,w=0;
       for(let j=-9;j<=9;j++){
          if(i+j<0||i+j>n)continue;
          const q=10-Math.abs(j);
          s+=q*alts[i+j];w+=q
       }
       const r=rows[i];r.h=Math.max(r.h,r.h+(s/w-r.h)*Math.min(1,i/9,(n-i)/9))
    }
    fit()
 }
 if(key==='airport'){
    for(const t of rows)if(t.z>=315&&t.z<=369)
      t.h=Math.max(t.h,Math.min(16.696,15.015+(t.z-332.045)*.126));
    fit()
 }
 if(key==='west'){
    // Keep the M1 east crossing level across the complete mount.
    const join=rows[477].d;
    for(let i=0;i<=n;i++){
      const t=rows[i],run=Math.max(0,Math.abs(t.d-join)-10.8);
      const limit=.126*(run<4?run*run/8:run-2);
      t.h=Math.min(17.575+limit,Math.max(17.575-limit,t.h));
      const d=route.length-rows[i].d;
      if(d<39)rows[i].h=Math.max(end+.007,Math.min(rows[i].h,end+.042+.121*Math.max(0,d-8.17)))
    }
 }
 if(key==='east'){
    // A level ring shared by the district and the end of the feeder.
    // Past its east tangent, tie the crest back to the existing profile.
    for(const p of rows){
       const d=Math.max(0,p.d-route.landing);
       p.h=d<1e-6?start:Math.min(p.h,start+.1255*(d-Math.min(1.1,d*.22)))
    }
 }
 for(let i=0;i<=n;i++)route.points[i][2]=rows[i].h
}

// Light concrete beams and bronze wayfinding on the four public connectors.
const CoastLink100=(()=>{
 const {group,model,plain,brushed,phong,hash}=R8;
 const saved=frame.clone();setFrame();
 const root=group('海岸环廊 · 机场、晴川和西峡通道'),road=coastalLinks100();
 const chalk=0xd8dedf,blue=0x456b82,steel=0x62777d,slate=0x334354,ivory=0xf6ebcc,amber=0xe0b159;
 const glow=phong('岛路 · 地灯',0xffecce,30,0x382c14,{emissive:0xffbd6a});
 const surface=R8.asphalt;
 const coaches=Boulevard10.finishAsphalt();
 const piers=[],lights=[],slopes=[];
 const meadow103=phong('海岸 · 分流花园草坪',0xffffff,5,0x0a1511,{vertexColors:true});
 meadow103.customProgramCacheKey=()=> 'roadside103-1';
 meadow103.onBeforeCompile=shader=>{
   shader.uniforms.roadNoise103={value:lut};
   shader.vertexShader='varying vec3 garden103;\n'+shader.vertexShader
      .replace('#include <project_vertex>',`#include <project_vertex>
         garden103=(modelMatrix*vec4(transformed,1.)).xyz;`);
   shader.fragmentShader='varying vec3 garden103;uniform sampler2D roadNoise103;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 root103=garden103.xz;
        float cut103=dot(texture2D(roadNoise103,root103*.026).rgb,vec3(.47,.31,.22));
        float moss103=texture2D(roadNoise103,root103*.0052).g;
        diffuseColor.rgb*=vec3(.845,.937,.72)*(.484+.748*cut103+.32*moss103);
        diffuseColor.rgb+=vec3(.068,.053,.006)*smoothstep(.36,.7,moss103)*cut103;
      `)
 };
 const vergeGarden=typeof landscapeGroup==='function'?landscapeGroup('分流岛 · 滨路林荫'):null;
 function border103(r){
    if(!vergeGarden)return;
    const garden=r.key==='east'||r.key==='airport';
    const at=(d,w)=>{
       const i=r.first?d:r.length-d;
       let j=Math.min(r.n-1,Math.floor(i*r.n/r.length));
       while(j>0&&i<r.rows[j].d)j--;
       while(j<r.n-1&&i>r.rows[j+1].d)j++;
       const a=r.rows[j],b=r.rows[j+1],t=clamp((i-a.d)/a.length,0,1);
       const x=R8.lerp(a.x+a.u*w,b.x+b.u*w,t),z=R8.lerp(a.z+a.v*w,b.z+b.v*w,t);
       return [x,road.check(x,z,.06,1e4)+.037,z]
    };
    const start=r.landing+1.4,mid=at(r.full*.44,0);
    const far=model(R8.visibility(group('慢行外街 · '+r.name,root),...mid,582),false);
    const g=model(R8.visibility(group('沿路绿篱 · '+r.name,root),...mid,274),false);
    const wall=(a,b,d,h,col,mat=plain)=>{
       const l=hypot(a[0]-b[0],a[2]-b[2],a[1]-b[1]);
       if(l<.09)return;
       const c=a.map((x,k)=>(x+b[k])*.5),A=Math.atan2(b[0]-a[0],b[2]-a[2]);
       far.panel(c[0],c[1]+h*.5-.019,c[2],d,h,l+.025,col,mat,0,[-Math.asin((b[1]-a[1])/l),A,0])
    };
    const sapling=(point,h,t,palm=false)=>{
       const [x,y,z]=point;
       const R=h*(.242+.075*t);
       Canopy10.plant(vergeGarden.add,Canopy10.frame,x,y-.083,z,h,R,.86+.22*t,t*TAU,
          color('#cbe8a3',.58+.44*t),color('#dbc598',.84+t*.31),Math.floor(t*4)%4,29,91,456);
       bodyAt(x,z,.068*h,.068*h,y-.105,y+h*.726,'trunk');
       canopyAt(x,z,R,y+h*.532,y+h*1.04)
    };
    const hedge=(point,scale,k)=>{
       const [x,y,z]=point;
       const mat=new T.Matrix4().makeRotationY(k*TAU).scale(new V(scale,scale*(.68+k*.35),scale)).setPosition(x,y-.063,z);
       vergeGarden.add(archipelagoPlants.shrubs[k>.81?2:k>.38?1:0],archipelagoPlants.shrub,mat,color('#e4f2c0',1.+k*.17),0,61,false);
    };
    const lamp=(a,L)=>{
       const [x,y,z]=a;
       far.disc(x,y+.376,z,.085,.75,0x314847,plain,8);
       far.disc(x,y+.681,z,.096,.118,0xffe6b2,glow,8);
       if(L)bodyAt(x,z,.192,.192,y-.044,y+.76,'post')
    };
    // At the lake, the two walking ribbons curl into the local pavements.
    // This end sits on the shared flat approach, before the first incline.
    if(r.key==='east'){
       const cx=road.lakeGate.cx+r.landing+4.43,cy=road.lakeGate.cz;
       const H=r.start,outer=7.08,middle=(outer+24)*.5;
       for(const sign of [-1,1]){
          const boundary=(j,k)=>{
             const t=PI*j/40;
             const x=cx-(6.405-1.934*k)*sin(t);
             const z=middle+.299*k-(24-middle-1.981*k)*cos(t);
             return [x,H+.033,cy+sign*z]
          };
          const fan=[cx,H+.033,cy+sign*(middle+.299)];
          for(let j=0;j<40;j++){
             const p=boundary(j,0),a=boundary(j,1),b=boundary(j+1,1),q=boundary(j+1,0);
             const lip=boundary(j,.94),tip=boundary(j+1,.94);
             const orient=(A,B,C,D,col,mat)=>sign>0?far.face(A,B,C,D,col,mat):far.face(D,C,B,A,col,mat);
             orient(p,lip,tip,q,0xd9cdb7,R8.travertine);
             orient(lip,a,b,tip,0x928672,plain);
             if(sign>0)far.face(a,fan,b,b,0x607b48,meadow103);
             else far.face(b,fan,a,a,0x607b48,meadow103);
             far.face(q,p,[p[0],H-.061,p[2]],[q[0],H-.061,q[2]],0xb6a98e)
          }
          // Tangent connection from the arm crosswalk into the garden.
          for(let j=18;j<22;j++){
             const a=boundary(j,0),b=boundary(j+1,0);
             far.face(a,b,[843.76,H+.033,b[2]],[843.76,H+.033,a[2]],0xdbcdb8,R8.travertine)
          }
          sapling([cx-1.999,H+.031,cy+sign*15.67],6.632,.431+sign*.319);
          for(let i=0;i<12;i++){
              const a=TAU*i/12;
              hedge([cx-1.961+1.39*cos(a),H+.034,cy+sign*15.67+3.716*sin(a)],.908+.426*hash(i,73),hash(i,19))
          }
          for(const a of [7,31])lamp(boundary(a,1.18),true)
       }
    }
    // Use two continuous terraces, set back from the 2.14 m footpath.
    for(const sign of [-1,1]){
       const end=r.full*.69;
       for(let j=0;j<34;j++){
          const d=start+(end-start)*j/34,t=start+(end-start)*(j+1)/34;
          const A=r.profile(d),B=r.profile(t);
          const u=A.w+4.06,v=B.w+4.06;
          if(max(u,v)>20)break;
          if(j%13===7||j%13===8)continue;
          wall(at(d,sign*u),at(t,sign*v),.163,.179,0xdbc9a6,R8.travertine);
          if(garden)wall(at(d,sign*21.464),at(t,sign*21.464),.17,.141,0xb19a7a,R8.travertine);
          for(let k=0;k<3;k++){
             const f=(k+.47)/3;
             const M=R8.lerp(u,v,f),a=R8.lerp(d,t,f),b=hash(k+j*4,sign+17);
             if(garden)hedge(at(a,sign*(M+.69+.39*b)),.84+.69*b,b);
             else if(j%4!==0)hedge(at(a,sign*(M+.59+.14*b)),.89+.47*b,b)
          }
       }
       // Two interlaced rows in the reclaimed strip. Curve the planted
       // edge as each of the old inward lanes merges into its neighbour.
       for(let i=0;i<13;i++){
          const d=start+4.9+i*9.36+(sign>0?0:3.042),w=r.profile(d).w+4.46;
          if(w>=18.62||d>end+2.6)break;
          const t=hash(i+341,sign+5);
          let n=0;
          for(let off of [10.75,14.,17.25,20.375]){
             if(w+1.02>off||off>20.9||!garden&&(off<13.8||off>18))continue;
             if(garden&&t>.4&&off===14)continue;
             const l=d+1.61*sin(off*.413+i*.98);
             const u=at(l,sign*off);
             if(garden){
                if(i%3!==1||off===17.25)sapling(u,4.37+2.74*t,hash(i+931,off));
                for(let k=0;k<4;k++){
                   const a=hash(k+i*17,off);
                   hedge(at(l-.91+.62*k,(off+.788*sin(a*TAU))*sign),1.14+.61*a,a)
                }
                for(let j=0;j<3;j++){
                   const b=at(l+.629*(j-1),sign*(off-.83));
                   g.bulb(b[0],b[1]+.21,b[2],.369,.269,.388,j%2?0xd9956b:0xd7b56a,plain)
                }
             }else if(n===0&&i%2===0){
                // The two marine bridges keep clear seats facing the water.
                const L=at(l-.942,sign*off),H=at(l+.942,sign*off);
                const a=Math.atan2(H[0]-L[0],H[2]-L[2]);
                const [x,y,z]=u;
                for(let j=-2;j<=2;j++){
                   const r=off+.121*j,b=at(l,sign*r);
                   g.panel(b[0],y+.522,b[2],.111,.063,1.86,0x997353,R8.ipe,.012,[0,a,0])
                }
                for(let j of [-1,1]){
                   const v=at(l+.633*j,sign*off);
                   g.panel(v[0],y+.214,v[2],.568,.63,.137,0x53666a,plain,.022,[0,a,0])
                }
                bodyAt(x,z,.61,1.86,y-.109,y+.566,'seat',a/rad)
             }
             n++
          }
          if(w<16.76&&i%2===0)lamp(at(d,sign*20.374),true)
       }
    }
    far.end();g.end()
 }

 const span=(r,u,y=0,d=0)=>[r.x+u*r.u+d*r.dx,r.h+y,r.z+u*r.v+d*r.dz];
 const V3=(r,u,y,d=0)=>new V(...span(r,u,y,d));
 // A 48 m throat needs the western road's straight approach, beyond the
 // old 16 m bend. The three real edge frames define one simple polygon.
 function valleyJunction(path,mouth){
    const g=group('西峡入口 · 岚谷路口',root),m=model(g,false),sheet=Skins10.create(0,0,0,.218);
    const line=Roads9.byId.west,n=path.rows.at(-1);
    const a=line.at(mouth[0]),b=line.at(mouth[1]);
    const leg=(p,d,w,h=0)=>[p.x+p.tx*d-p.tz*w,p.y+h,p.z+p.tz*d+p.tx*w];
    const mix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f);
    const at=(p,dy)=>[p[0],p[1]+dy,p[2]];
    const verge=0xd7c7ae;
    const draw=(A,B,C,D,ink,mat)=>{
      sheet(A,B,C,D);m.face(A,B,C,D,ink,mat)
    };
    // Use the existing 5.000 / 5.133 / 8.000 metre valley cross section.
    function mouthBand(p,k){
       // Drop the old 48 mm kerb gradually to a level crossing, so
       // neither tyre meets the vertical lip of an adjoining raised strip.
       const end=3.38;
       const station=(d,w,h=0)=>leg(p,k*d,w,h*(1-d/end));
       const band=(l,r,u,v,col,mat=plain,lo=0,hi=lo)=>draw(station(l,u,lo),station(r,u,lo),station(r,v,hi),station(l,v,hi),col,mat);
       const paint=(l,r,color)=>band(l,r,-5,5,color,surface);
       paint(0,.595,0x627078);paint(.787,1.31,0x627078);paint(3.07,end,0x627078);
       band(.595,.787,-5,-4.57,0x627078,surface);
       band(.595,.787,-4.57,-.19,k<0?ivory:0x627078,k<0?plain:surface);
       band(.595,.787,-.19,.19,0x627078,surface);
       band(.595,.787,.19,4.57,k>0?ivory:0x627078,k>0?plain:surface);
       band(.595,.787,4.57,5,0x627078,surface);
       let prev=-5;
       for(let i=-5;i<=5;i++){
         const off=i*.84;
         band(1.31,3.07,prev,off-.188,0x627078,surface);
         band(1.31,3.07,off-.188,off+.188,ivory);prev=off+.188
       }
       band(1.31,3.07,prev,5,0x627078,surface);
       for(let s of [-1,1]){
         band(0,end,s*5,s*5.133,ivory,plain,0,.048);
         band(0,end,s*5.133,s*8,verge,R8.travertine,.048)
       }
       return (v,h=0)=>station(end,v,h)
    }
    const west=mouthBand(a,1),south=mouthBand(b,-1),north=v=>span(n,v);
    const outline=[];
    function corner(start,finish,k,s,u,v,fence){
       const A=start(k*(start===north?path.entry.w:5)),B=finish(s*(finish===north?path.entry.w:5));
       const C=start(k*(start===north?24:8),start===north?.034:.048);
       const D=finish(s*(finish===north?24:8),finish===north?.034:.048);
       const inner=t=>{
         const r=1-t,H=mix(A,B,t);
         return [H[0]+3*t*r*(r*(u[0]-A[0])+t*(v[0]-B[0]))+(B[0]-A[0])*t*r*(2*t-1),
                 H[1],H[2]+3*t*r*(r*(u[1]-A[2])+t*(v[1]-B[2]))+(B[2]-A[2])*t*r*(2*t-1)]
       };
       const point=t=>{
         const p=inner(t),q=mix(C,D,t);
         const r=.133+.083*(start===north?1-t:finish===north?t:0);
         const w=hypot(q[0]-p[0],q[2]-p[2]);
         const edge=t===0?start(k*(start===north?path.entry.verge:5.133)):
          t===1?finish(s*(finish===north?path.entry.verge:5.133)):mix(p,q,min(.55,r/w));
         edge[1]=p[1];
         return {p,q,edge}
       };
       let a=point(0);outline.push(a.p);
       const paths=[C,a.edge];
       for(let i=1;i<=14;i++){
         const b=point(i/14);outline.push(b.p);
         draw(a.p,b.p,b.edge,a.edge,ivory,plain);
         paths.push(b.edge);
         if(start!==north)m.face(a.q,b.q,at(b.q,-.47),at(a.q,-.47),steel);
         if(fence){
           const l=mix(a.q,a.p,.067),r=mix(b.q,b.p,.067);
           m.pole(at(l,1.105),at(r,1.105),.042,slate,brushed,7);
           m.pole(l,at(l,1.105),.046,slate,brushed,6);
           m.pole(at(l,.511),at(r,.511),.026,steel,brushed,5);
           railBody([l[0],l[2]],[r[0],r[2]],.119,min(l[1],r[1]),max(l[1],r[1])+1.14,'rail')
         }
         a=b
       }
       // The inside of the northwest corner doubles back in plan. Give
       // this concave footway its own boundary, rather than connecting
       // evenly spaced stations on the straight and curved sides.
       paths.push(D);
       if(start===north){
         // On the water side follow the OUTSIDE of the last three
         // unrailed stations. A straight chord would shave the corner
         // off the old shuttle's swept path or draw on top of the bridge.
         let back=D;
         for(let j=3;j>=1;j--){
           const toe=span(path.rows[path.n-j],-24);
           if(j===3)m.face(back,toe,at(toe,-.47),at(back,-.47),steel);
           paths.push(toe);back=toe
         }
       }
       for(const ids of T.ShapeUtils.triangulateShape(paths.map(p=>new T.Vector2(p[0],p[2])),[])){
          const [p,q,r]=ids.map(i=>paths[i]);sheet(p,q,r);m.face(p,q,r,r,verge,R8.travertine)
       }
    }
    corner(west,south,1,1,[-199.5,-520],[-191.85,-518]);
    corner(south,north,-1,1,[-181.64,-518.4],[-178.76,-520.2],true);
    corner(north,west,-1,-1,[-191.24,-517.76],[-215.95,-530]);
    // The entrance is concave, so triangulate the open asphalt instead of
    // projecting a hub fan through a kerb or underneath the incoming road.
    const tris=T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(p[0],p[2])),[]);
    for(const ids of tris){
       const [p,q,r]=ids.map(i=>outline[i]);
       sheet(p,q,r);m.face(p,q,r,r,0x627078,surface);
       m.face(at(r,-.218),at(q,-.218),at(p,-.218),at(p,-.218),slate)
    }
    m.end()
 }
 // One cell complex for the carriageways, median, walks and paint. A
 // mark and its neighbour meet at an edge instead of overlapping. Keep the
 // original signed UVs and crossing control used by the boulevard shader.
 // The 48 m bank can be strongly skewed. Clip in XZ to the very diagonal
 // used by check(), then recover each triangle's own supporting height.
 const cross=(p,q)=>p[0]*q[1]-p[1]*q[0],tar=0x556377;

 function inlay(m,r,j,begin,mouth,marks,stations,joins){
   const a=r.rows[j-1],b=r.rows[j],length=r.length;
   const P=span(a,-24),Q=span(b,-24),R=span(b,24),S=span(a,24);
   const V=p=>[p[0]-P[0],p[2]-P[2]];
   const q=V(Q),c=V(R),s=V(S),D=cross(q,c),E=cross(c,s);
   const low=begin?a.d:length-b.d,high=begin?b.d:length-a.d;
   const d0=joins?.medianRise?.(j-1)??1,d1=joins?.medianRise?.(j)??1;
   const open=mouth||d0===0&&d1===0;
   const taper=low<r.full;
   const landing=low<5.79,noLines=open||landing||taper;
   const sign=begin?1:-1,dy=b.h-a.h;
   const split=(Math.abs(dy)>.000001||d0!==d1)&&Math.abs(D-E)>.000001;
   const unit=(t,v)=>{
     const u=v*sign,W=(24+u)/48,U=1-W;
     const f=begin?(t-low)/(high-low):(high-t)/(high-low);
     return [f*(q[0]*U+c[0]*W)+(1-f)*W*s[0],f*(q[1]*U+c[1]*W)+(1-f)*W*s[1],f,u]
   };
   function emit(points,side,col,mat,offset){
     if(points.length<3)return;
     const xyz=points.map(p=>{
       const t=!split?p[2]:side>0?(cross(p,c)+cross(q,p))/D:cross(p,s)/E;
       return [P[0]+p[0],a.h+dy*t+(offset?offset(p,t):0),P[2]+p[1]]
     });
     // Painted bands replace the asphalt, so keep them in its measured
     // road mesh as well. A finite material code carries the exact dye,
     // not a second coplanar surface that disappears under an oblique ray.
     const dye=offset||mat!==plain?-2:
          col===ivory?-4:col===amber?-5:col===0x348784?-6:col===0x929580?-7:
          col===0xb8ae95?-8:col===0x819372?-9:col===0xe8b654?-5:-2;
     const quad=(i,k,l,n)=>{
       m.face(xyz[i],xyz[k],xyz[l],xyz[n],col,dye< -2?coaches:mat);
       if(mat!==coaches&&dye===-2)return;
       for(const d of [i,k,l,n]){
          const p=points[d],t=a.d+(b.d-a.d)*p[2];
          marks.push(p[3],t);
          stations.push(dye,noLines?-1:t,noLines?-1:length-t)
       }
     };
     const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
     if(points.length===3){
       if(Math.abs(area(...points))>1e-8)quad(0,1,2,2)
     }else if(points.length===4&&Math.abs(area(points[0],points[1],points[2]))>1e-8&&
                Math.abs(area(points[0],points[2],points[3]))>1e-8)quad(0,1,2,3);
     else if(points.length===5&&points.every((v,i)=>Math.abs(area(v,points[(i+1)%5],points[(i+2)%5]))>.000001)){
       quad(0,1,2,3);quad(0,3,4,4)
     }else{
       // Extra knots from a narrower stripe must survive conversion to
       // Float32. A fan preserves each subedge, even along a straight side.
       const count=points.length,centre=[0,0,0,0],mean=[0,0,0];
       for(let i=0;i<count;i++){
         for(let k=0;k<4;k++)centre[k]+=points[i][k]/count;
         for(let k=0;k<3;k++)mean[k]+=xyz[i][k]/count
       }
       points.push(centre);xyz.push(mean);
       for(let i=0;i<count;i++){
          const j=(i+1)%count;
          if(Math.abs(area(centre,points[i],points[j]))>1e-8)quad(count,i,j,j)
       }
     }
   }
   function cut(poly,col=tar,mat=coaches,offset=null){
     if(!split){emit(poly,1,col,mat,offset);return}
     for(const side of [-1,1]){
       const list=[];let p=poly.at(-1),v=side*cross(p,c)/D;
       for(const t of poly){
         const h=side*cross(t,c)/D;
         if(h*v<0){
           const k=v/(v-h);
           list.push(p.map((x,i)=>x+k*(t[i]-x)))
         }
         if(h>=0)list.push(t);
         p=t;v=h
       }
       emit(list,side,col,mat,offset)
     }
   }
   const socket=r.key==='east';
   const level=p=>socket?.034*R8.smooth(8.5,17.4,p.d):r.key==='west'?.034*R8.smooth(6,15,length-p.d):.034;
   const h0=level(a),h1=level(b);
   const walk=p=>h0+(h1-h0)*p[2];
   const rise=t=>d0+(d1-d0)*t;
   const turf=(p,t)=>.153*rise(t),stone=(p,t)=>.122*rise(t);
   // Close every vertical edge on its true, piecewise linear contact.
   function riser(w,h0,h1,col){
     const p=unit(low,w),t=unit(high,w);
     const d=cross(p,c),e=cross(t,c);
     const pts=[p];
     if(split&&d*e<0)pts.push(p.map((x,i)=>x+d/(d-e)*(t[i]-x)));
     pts.push(t);
     const point=(p,h)=>{
       const f=!split?p[2]:cross(p,c)/D>=0?(cross(p,c)+cross(q,p))/D:cross(p,s)/E;
       return [P[0]+p[0],a.h+dy*f+(h?h(p,f):0),P[2]+p[1]]
     };
     for(let k=1;k<pts.length;k++){
       const u=pts[k-1],v=pts[k],a0=point(u,h0),b0=point(v,h0),a1=point(u,h1),b1=point(v,h1);
       if(Math.max(Math.abs(a1[1]-a0[1]),Math.abs(b1[1]-b0[1]))<.000001)continue;
       if(Math.abs(b1[1]-b0[1])<.000001)m.face(a1,a0,b0,b0,col);
       else m.face(a0,b0,b1,a1,col)
     }
   }
   // The median opens beyond the six verge panels, through the stop bars.
   const planted=!open&&min(a.d,length-b.d)>24;
   if(joins&&planted)a.island10=[d0,d1-d0];
   const fine=low<14.071,queue=fine?[]:null,knots=fine?new Map():null;
   const breaks=[low];
   if(taper){
     for(let d of [.23,1.01,1.13,4.21,5.42,5.79,6.1,8.02,13.01,18,23.2]){
        d+=r.landing;
        if(d>low+.00001&&d<high-.00001)breaks.push(d)
     }
     for(let d=Math.floor(low/3+1)*3;d<high-.00001;d+=3)if(d>low+.00001)breaks.push(d);
     breaks.sort((a,b)=>a-b);
     for(let i=breaks.length-1;i>0;i--)if(breaks[i]-breaks[i-1]<.002)breaks.splice(i,1)
   }
   breaks.push(high);
   for(let i=1;i<breaks.length;i++){
     const l=breaks[i-1],h=breaks[i],mid=(l+h)/2;
     const band=(u,v,col=tar,mat=col===tar?coaches:plain,y=null,U=u,V=v)=>{
       if(v-u<=.000001&&V-U<=.000001)return;
       if(!fine)return cut([unit(l,u),unit(h,U),unit(h,V),unit(l,v)],col,mat,y);
       if(!knots.has(l))knots.set(l,new Set());
       if(!knots.has(h))knots.set(h,new Set());
       knots.get(l).add(u).add(v);knots.get(h).add(U).add(V);
       queue.push({l,h,u,v,U,V,col,mat,y})
     };
     if(taper){
       // Taper the live carriageway against the same metric curve as the
       // coach. The parking apron, cycle track and pavement consume the freed
       // width; none of the former six arrows points at a promenade.
       const A=r.profile(l),B=r.profile(h);
       const on=mid-r.landing;
       const crossing=on>1.13&&on<4.21,cyclePass=socket&&on>.23&&on<1.01;
       const hold=on>5.42&&on<5.79;
       const throat=socket||r.key==='reef';
       const central=t=>throat?.757+.243*R8.smooth(5,24,t):
          .134+.866*R8.smooth(4,24,t);
       const M=central(l-r.landing),N=central(h-r.landing);
       if(planted){
           band(-1,-.716,0xaaa797,plain,stone);
           band(-.716,.716,j%3?0x497143:0x5c7847,plain,turf);
           band(.716,1,0xaaa797,plain,stone)
       }else if(crossing){
           band(-M,M,tar,coaches,null,-N,N)
       }else if(on<5.42){
           band(-M,M,throat?0xb8ae95:0xe8b654,plain,null,-N,N)
       }else band(-M,M,0x819372,plain,null,-N,N);
       for(const k of [-1,1]){
          const side=(a,b,c,d,col=tar,mat=col===tar?coaches:plain,y=null)=>{
             if(k<0)band(-b,-a,col,mat,y,-d,-c);
             else band(a,b,col,mat,y,c,d)
          };
          const L=A.w,H=B.w;
          if(cyclePass){
             for(let i=0;i<5;i++){
                const edge=(q,U,v)=>q+(U-q)*(i+v)/5;
                side(edge(M,L,0),edge(M,L,.789),edge(N,H,0),edge(N,H,.789),0x348784);
                side(edge(M,L,.789),edge(M,L,1),edge(N,H,.789),edge(N,H,1))
             }
          }else if(crossing){
             const n=r.key==='airport'?9:r.key==='east'?4:7;
             for(let i=0;i<n;i++){
                const at=(m,w,v)=>m+(w-m)*(i+v)/n;
                side(at(M,L,0),at(M,L,.236),at(N,H,0),at(N,H,.236));
                side(at(M,L,.236),at(M,L,.744),at(N,H,.236),at(N,H,.744),ivory);
                side(at(M,L,.744),at(M,L,1),at(N,H,.744),at(N,H,1))
             }
          }else if(hold&&k>0){
             side(M,M+.1,N,N+.1);
             side(M+.1,L-.21,N+.1,H-.21,ivory);
             side(L-.21,L,H-.21,H)
          }else{
             const amberWidth=on<4.28?0:.133;
             let lower=M+amberWidth,upper=N+amberWidth;
             if(amberWidth)side(M,lower,N,upper,amber);
             const split=(a,b,col=tar)=>{
                const c=max(lower,a),d=max(upper,b);
                side(lower,c,upper,d,col);lower=c;upper=d
             };
             // Keep full-size lanes at the outside of every turn. Inner
             // lanes merge one at a time. No pinched lane over the zebra.
             for(let i=5;i>=1;i--){
                const inA=L-3.25*i,inB=H-3.25*i;
                const rem=.5*(inA+inB-M-N);
                if(rem<.29||on<8)continue;
                const closed=rem<2.02;
                if(closed){
                   const f=((Math.floor(mid/.99)+1)%2);
                   split(inA-.089,inB-.089,f?0x929580:tar)
                }else split(inA-.089,inB-.089);
                split(inA+.076,inB+.076,closed||on<20||Math.floor(mid/3)%2===0?ivory:tar)
             }
             split(L-.225,H-.225);
             split(L-.113,H-.113,ivory);
             split(L,H)
          }
          const paper=0xd9cdb7;
          side(L,A.verge,H,B.verge,ivory,plain,walk);
          side(A.verge,A.cycle,B.verge,B.cycle,0x3e827d,plain,walk);
          const wide=t=>min(24,t.cycle+2.139);
          const tint=crossing?0xd7b06e:paper;
          side(A.cycle,wide(A),B.cycle,wide(B),tint,R8.travertine,walk);
          const wa=wide(A),wb=wide(B),halfA=min(24,wa+.19),halfB=min(24,wb+.19);
          // Deck shoulders become scenic walks. On land retain a broad
          // planted buffer between crossing traffic and the outer lamps.
          const garden=socket||r.key==='airport';
          const finish=garden?0x607b48:0xb9ad9c;
          if(wa<23.99999||wb<23.99999){
             side(wa,halfA,wb,halfB,0x9c987f,plain,walk);
             const end=t=>max(t,21.72);
             side(halfA,end(halfA),halfB,end(halfB),finish,garden?meadow103:R8.travertine,walk);
             side(end(halfA),24,end(halfB),24,paper,R8.travertine,walk)
          }
       }
       continue
     }
     // Away from a terminal the highway remains at its full width.
     if(planted)band(-.716,.716,j%3?0x497143:0x5c7847,plain,turf);
     else band(-1,1,open?tar:0x52744d);
     for(const dir of [-1,1]){
       const lane=(u,v,col,mat,y)=>band(dir<0?-v:u,dir<0?-u:v,col,mat,y);
       if(planted)lane(.716,1,0xaaa797,plain,stone);
       if(!open){lane(1,1.054);lane(1.054,1.18,amber)}
       else lane(1,1.18);
       lane(1.18,20.204);
       lane(20.204,20.352,mouth&&sign*dir<0?tar:ivory);lane(20.352,20.5);
       if(mouth&&sign*dir<0)continue;
       lane(20.5,20.716,ivory,plain,walk);lane(20.716,21.861,0x3e827d,plain,walk);
       lane(21.861,24,0xd9cdb7,R8.travertine,walk)
     }
   }
   if(fine){
     for(const [d,v] of knots)knots.set(d,Array.from(v).sort((a,b)=>a-b));
     for(const {l,h,u,v,U,V,col,mat,y} of queue){
       const row=(d,a,b)=>knots.get(d).filter(t=>t>=a-1e-8&&t<=b+1e-8).map(t=>unit(d,t));
       const p=row(l,u,v),t=row(h,U,V);
       cut([p[0],...t,...p.slice(1).reverse()],col,mat,y)
     }
   }
   for(const k of [-1,1]){
      if(!mouth||sign*k>0){
        if(!taper)riser(k*20.5,null,walk,0xc9cdca);
        riser(k*24,null,walk,0xa49f90)
      }
      if(!planted)continue;
      riser(k*.716,stone,turf,0x8d9284);riser(k,null,stone,0x899093)
   }
   // Cap the short faces of the raised median at a crossing or off-ramp.
   for(let side of [-1,1]){
      if(!planted)break;
      const t=side<0?a:b;
      if((side<0?d0:d1)===0)continue;
      const neighbour=r.rows[side<0?j-2:j+1];
      if(neighbour&&min(neighbour.d,length-neighbour.d)>24&&!joins?.openJunction(j-1+side))continue;
      const end=(u,v,h)=>m.face(span(t,u),span(t,v),span(t,v,h),span(t,u,h),0xa8a89b);
      end(-1,-.716,.122);end(-.716,.716,.153);end(.716,1,.122)
   }
 }
 for(let [id,path] of road.routes.entries()){
    gradeCoast100(path,groundY,Massif.height);
    const {rows,n,length,key,name}=path;
    // Bell mouths on the two M1 arms. Preserve the surveyed centre
    // line and its grade. The travelled surface, guard and map all
    // use the full boulevard section up to each terminal crossing.
    const joins=key==='west'&&typeof mountainPass10==='function'?mountainPass10():null;
    let m=null,f=null,marks,stations,u=0,lastPier=-1e6,lastLamp=-1e6;

    let endpoint=0;
    const gate=key==='west'&&typeof Roads9!=='undefined'&&Roads9.byId?.west?.valleyGate;
    if(gate)valleyJunction(path,gate);
    const begin=key==='airport'||key==='east',finish=n;
    for(let j=1;j<=finish;j++){
       const a=rows[j-1],b=rows[j],x=(a.x+b.x)/2,z=(a.z+b.z)/2,h=.5*(a.h+b.h);
       if(!m){
         endpoint=min(j+118,finish);marks=[];stations=[];
         const mid=rows[(j+endpoint)>>1];
         m=model(R8.visibility(group(name,root),mid.x,mid.h,mid.z,2372+id*252),false);
         f=model(R8.visibility(group(name+' · 细部',root),mid.x,mid.h,mid.z,513))
       }
       const deck=max(a.h-a.low,b.h-b.low)>1.52;
       const width=a.w+b.w,angle=Math.atan2(a.rx,a.rz);
       const strip=(g,l,r,t,c,mix=plain,repeat=1)=>g.face(span(a,l*a.w,t),span(b,l*b.w,t),span(b,r*b.w,t),span(a,r*a.w,t),c,mix);
       const mouth=joins&&joins.openJunction(j-1);
       const stop=joins&&min(abs(j-.5-joins.west.i),abs(j-.5-joins.east.i));
       if(j<=path.startRow)continue;
       inlay(m,path,j,begin,mouth,marks,stations,joins);
       // The terminal's full 12 m live width meets ReefGate10 flush.
       for(let k of [-1,1]){
          const e=k*a.w,v=k*b.w,p0=span(a,e),p1=span(b,v);
          const d=deck?.888:max(.411,h-min(a.low,b.low)+.27);
          if(!mouth||k>0)m.face(p0,p1,span(b,v,-d),span(a,e,-d),deck?chalk:0x847760,plain);
          if(deck&&!(mouth&&k===-1)&&!(key==='west'&&k<0&&b.z> -539.8)){
             const left=span(a,e-k*.117,1.049),right=span(b,v-k*.117,1.049);
             m.face(span(a,e,.116),left,right,span(b,v,.116),0x91b8bd,R8.shadedGlass);
             m.pole(left,right,.062,slate,brushed,5);
             f.pole(span(a,e,.213),span(b,v,.213),.04,slate,brushed,5);
             m.pole(p0,span(a,e,1.063),.048,blue,brushed,5);
             railBody([p0[0],p0[2]],[p1[0],p1[2]],.179,min(a.h,b.h)-.191,max(a.h,b.h)+1.078);
             if(j%4===0)f.pole(span(a,e,.892),span(b,v,.892),.024,ivory,glow,5)
          }
       }
       if(deck){
          strip(m,-1,1,-.897,steel);
          bodyAt(x,z,width-.08,a.length+.12,min(a.h,b.h)-.921,min(a.h,b.h)-.474,'bridge',angle/rad);
          canopyAt(x,z,a.w+2,min(a.h,b.h)-1.151,max(a.h,b.h)+1.183)
       }
       const seaLane=key==='west'&&a.z> -1356&&a.z< -661;
       if(deck&&a.h-a.low>2.593&&a.d-lastPier>(seaLane?72:42)){
          lastPier=a.d;
          // The north launch for island 11 turns west just past the
          // channel fork. Move the support on that span towards the west
          // bearing, leaving the carriageway and ferry alignment intact.
          const bearing=key==='west'&&a.z> -1256&&a.z< -1217?-12.65*Math.sign(a.u):0;
          const [px,,pz]=span(a,bearing);
          const anchor=a.h-1.03,base=groundY(px,pz);
          if(!seaLane||a.x< -145.7||a.z> -835){
            const thick=anchor-base>24?1.081:.811;
            const foot=base-1.497;
            m.disc(px,(anchor+foot)*.5,pz,thick,anchor-foot,steel,plain,10);
            m.disc(px,base+.35,pz,thick*1.55,1.635,chalk,plain,10);
            m.panel(a.x,anchor-.311,a.z,a.w*1.613,.811,1.96,chalk,plain,0,[0,angle,0]);
            for(let k of [-1,1])m.pole(span(a,bearing,max(base-a.h+.89,-7.383)),span(a,k*a.w*.699,-1.491),.381,chalk,plain,6);
            bodyAt(px,pz,thick*2,thick*2,foot,anchor,'pier');
            bodyAt(a.x,a.z,a.w*1.613,1.176,anchor-.771,anchor+.19,'beam',angle/rad);
            piers.push([px,pz,anchor,base])
          }
       }
       if(min(a.d,length-a.d)>12.41&&a.d-lastLamp>34.46&&(!joins||stop>8)){
          lastLamp=a.d;
          const k=++u%2?1:-1,w=k*(a.w-.518),base=span(a,w,.03),top=span(a,w,6.642);
          const roof=span(a,w-k*1.55,6.042);
          m.pole(base,top,.078,steel,brushed,7);
          m.pole(span(a,w,5.62),roof,.087,slate,brushed,6);
          f.pole(span(a,w,6.5),roof,.041,blue,brushed,6);
          m.panel(roof[0],roof[1],roof[2],1.408,.101,.338,ivory,glow,0,[0,angle,0]);
          bodyAt(base[0],base[2],.159,.159,a.h,a.h+6.642,'streetlight');
          lights.push(roof)
       }
       if(j>=endpoint){
          const cluster=m.end();
          const g=cluster.children.find(o=>o.material===coaches).geometry;
          // R8.face emits two index triples even for a clipped triangle.
          // Drop that repeated last corner, and any sub-pixel sliver which
          // rounded to an edge at the Float32 world-coordinate precision.
          const ix=g.index.array,pt=g.attributes.position,faces=[];
          for(let k=0;k<ix.length;k+=3){
             const l=ix[k],b=ix[k+1],c=ix[k+2],x=pt.getX(l),z=pt.getZ(l);
             const area=(pt.getX(b)-x)*(pt.getZ(c)-z)-(pt.getX(c)-x)*(pt.getZ(b)-z);
             if(abs(area)>1e-8)faces.push(l,b,c)
          }
          if(faces.length!==ix.length)g.setIndex(faces);
          if(g.attributes.position.count*2!==marks.length)throw Error('海岸大道断面 '+key);
          g.setAttribute('uv',new T.Float32BufferAttribute(marks,2));
          g.setAttribute('zone100',new T.Float32BufferAttribute(stations,3));
          f.end();m=f=null
       }
    }
    border103(path);
    // The long, pier-free section over the ferry channel is hung from
    // curved steel ribs with vertical stainless-steel hangers.
    if(id===2){
       const from=rows.findIndex(q=>q.z>=-1141),to=rows.findIndex(q=>q.z>=-871);
       if(from>0&&to>from){
          for(let p=from;p<to;p+=27){
             const end=min(to,p+27),mid=rows[(p+end)>>1];
             const frame=model(R8.visibility(group('西峡 · 双肋桥',root),mid.x,mid.h+8,mid.z,4293),false);
             const rise=(j,k)=>span(rows[j],k*(rows[j].w+.315),.24+16.97*(1-((j-p)*2/(end-p)-1)**2));
             for(let sign of [-1,1]){
                for(let j=p;j<end;j++){
                   const a=rise(j,sign),b=rise(j+1,sign);
                   frame.pole(a,b,.274,blue,plain,8);
                   if(j%2===1)frame.pole(a,span(rows[j],sign*rows[j].w,-.272),.052,steel,brushed,5);
                   if((j-p)%6===3){
                      const c=span(rows[j],sign*(rows[j].w+.61),1.162);
                      frame.pole(c,[c[0],c[1]+.133,c[2]],.079,ivory,glow,6)
                   }
                   if(j>p+3&&end-j>3&&j%7===0&&sign===1)frame.pole(a,rise(j,-1),.118,0xb8cacc,plain,8)
                }
             }
             frame.end()
          }
       }
    }
 }
 vergeGarden?.finish();
 const surfaceAt100=(x,z,y)=>road.check(x,z,.039,y??1e5);
 game.surface((x,z,y)=>road.check(x,z,.039,y??1e5,true));
 detailCallbacks.push(()=>{glow.emissiveIntensity=.13+nightMix.value*1.789});
 frame.copy(saved);
 return {...road,surface:surfaceAt100,asphalt:surface,root,lights,piers}
})();
