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
          if(key==='west'&&j>581){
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
    return {key,name,start,end,rows,points,n,length:len,width:48,lanes:12,laneWidth:3.25,median:2}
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
  const east=routes.find(r=>r.key==='east').rows[0];
  const valleyCut=12, lakeGate={x:east.x,z:east.z,half:east.w,curb:20.5,cycleIn:20.716,cycleOut:21.861,draw:banyanSocket103};
  return coastalLinks100.cache={routes,lakeGate,valleyCut,check,reserved:(x,z,r=0)=>!!check(x,z,r)}
}
// The 48 m lake boulevard meets a narrow, established neighbourhood.
// The quarter owns the whole flat turning apron, up to the first station.
// Keep the centre of the north/south street clear even by the outer lanes.
function banyanSocket103(surface,x,z,y,X,W,road){
 const {plain,asphalt,travertine}=R8,tar=0x556377,sand=0xe2cead,white=0xf6ebcc,green=0x3e827d;
 const {half,curb,cycleIn,cycleOut}=road;
 for(const k of [-1,1]){
   const p=(a,b)=>[x+a,y,z+b*k];
   const fill=(a,b,c,d,col,mat=plain)=>surface.face(a,b,c,d,col,mat);
   const rect=(a,b,u,v,col,mat)=>fill(p(a,u),p(b,u),p(b,v),p(a,v),col,mat);
   const D=.667*X,inset=.691*X,outer=.814*X,center=4.147;
   // The bicycle crossing continues to the right-hand shoulder on a
   // swept quarter turn. Neither six-lane direction loses a travel lane.
   rect(-X,X,0,D,tar,asphalt);
   rect(-X,W,D,inset,tar,asphalt);
   rect(-X,-W,inset,outer,green);
   const pitch=2*W/5;
   for(let i=0;i<5;i++){
      const a=-W+i*pitch,b=a+.757*pitch;
      rect(a,b,inset,outer,green);
      rect(a,b,outer,outer+.093,white);
      rect(b,a+pitch,inset,outer+.093,tar,asphalt)
   }
   const R=center-inset,r=center-outer;
   const turn=(j,r)=>p(W+r*Math.sin(j*PI/16),center-r*Math.cos(j*PI/16));
   const tri=(a,b,c,col,mat)=>fill(a,b,c,c,col,mat);
   tri(p(W,D),p(X,D),turn(0,R),tar,asphalt);
   for(let j=0;j<8;j++){
      tri(p(W,center),turn(j,r),turn(j+1,r),tar,asphalt);
      fill(turn(j,r),turn(j,R),turn(j+1,R),turn(j+1,r),green);
      tri(p(X,D),turn(j,R),turn(j+1,R),tar,asphalt)
   }
   tri(p(X,D),p(X,center),turn(8,R),tar,asphalt);
   rect(-W,W,outer+.093,center,tar,asphalt);
   // One tangent kerb joins the west walk to the two local approaches.
   const lip=outer+1.52,corner=p(-X,lip),hub=p(-W,outer);
   const fillet=(i,t)=>p(-X+(X-W-t)*Math.sin(i*PI/16),lip-(1.52-t)*Math.cos(i*PI/16));
   for(let j=0;j<8;j++){
      const a=fillet(j,0),b=fillet(j+1,0),c=fillet(j+1,.12),d=fillet(j,.12);
      tri(hub,a,b,tar,asphalt);fill(a,b,c,d,white);tri(corner,c,d,sand,travertine)
   }
   rect(-X,-W-.12,lip,half,sand,travertine);rect(-W-.12,-W,lip,half,white);
   rect(-W,W,center,half,tar,asphalt);
   // Ribbed crossing guide in individual inlays, not paint floating
   // above other stripes. Flare the final strip to full urban gauge.
   const u=W+r,v=W+R,a=X-(cycleOut-curb),b=X-(cycleIn-curb);
   const step=(curb-center)/14;
   for(let i=0;i<14;i++){
      const t=center+i*step,end=t+step;
      const part=(l,h,col)=>{
        const edge=(v,w,d)=>v+(w-v)*R8.smooth(curb-4.7,curb,d);
        const l0=edge(u,a,l),r0=edge(v,b,l),l1=edge(u,a,h),r1=edge(v,b,h);
        fill(p(W,l),p(l0,l),p(l1,h),p(W,h),tar,asphalt);
        fill(p(l0,l),p(r0,l),p(r1,h),p(l1,h),col,col===tar?asphalt:plain);
        fill(p(r0,l),p(X,l),p(X,h),p(r1,h),tar,asphalt)
      };
      if(i===0||i===13)part(t,end,green);
      else{part(t,t+step*.728,green);part(t+step*.728,end,tar)}
   }
   const curl=(j,d)=>p(X-d*Math.cos(j*PI/16),curb+d*Math.sin(j*PI/16));
   const lo=cycleIn-curb,hi=cycleOut-curb;
   tri(p(W,half),p(W,curb),curl(0,hi),sand,travertine);
   for(let j=0;j<8;j++){
      tri(p(X,curb),curl(j,lo),curl(j+1,lo),white);
      fill(curl(j,lo),curl(j,hi),curl(j+1,hi),curl(j+1,lo),green);
      tri(p(W,half),curl(j,hi),curl(j+1,hi),sand,travertine)
   }
   tri(p(W,half),curl(8,hi),p(X,half),sand,travertine)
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
       const A=start(k*(start===north?20.5:5)),B=finish(s*(finish===north?20.5:5));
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
         const edge=t===0?start(k*(start===north?20.716:5.133)):
          t===1?finish(s*(finish===north?20.716:5.133)):mix(p,q,min(.55,r/w));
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
    corner(south,north,-1,1,[-181.64,-518.4],[-164.5,-519.81],true);
    corner(north,west,-1,-1,[-205.5,-518.38],[-215.95,-530]);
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
 const stripes=[1.11,1.13,4.21,4.24,5.42,5.79,6.1,9.82,10.74,11.12,11.214,11.276,11.364,11.49,11.72,14.07];
 for(let j=0;j<7;j++)stripes.push(1.37+j*.419,1.443+j*.419);
 stripes.sort((a,b)=>a-b);
 function inlay(m,r,j,begin,mouth,marks,stations,joins){
   const a=r.rows[j-1],b=r.rows[j],length=r.length;
   const P=span(a,-24),Q=span(b,-24),R=span(b,24),S=span(a,24);
   const V=p=>[p[0]-P[0],p[2]-P[2]];
   const q=V(Q),c=V(R),s=V(S),D=cross(q,c),E=cross(c,s);
   const low=begin?a.d:length-b.d,high=begin?b.d:length-a.d;
   const d0=joins?.medianRise?.(j-1)??1,d1=joins?.medianRise?.(j)??1;
   const open=mouth||d0===0&&d1===0;
   const landing=low<5.79,noLines=open||landing;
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
     const quad=(i,k,l,n)=>{
       m.face(xyz[i],xyz[k],xyz[l],xyz[n],col,mat);
       if(mat!==coaches)return;
       for(const d of [i,k,l,n]){
          const p=points[d],t=a.d+(b.d-a.d)*p[2];
          marks.push(p[3],t);
          stations.push(-2,noLines?-1:t,noLines?-1:length-t)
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
   if(low<14.071)for(const d of stripes)if(d>low+.00001&&d<high-.00001)breaks.push(d);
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
     if(mid>1.13&&mid<4.21){
       let x=-20.5;
       for(let k=-24;k<=24;k++){
         const u=k*.836-.224,v=k*.836+.224;
         band(x,u);band(u,v,ivory);x=v
       }
       band(x,20.5)
     }else if(mid>5.42&&mid<5.79){
       band(-20.5,1.14);band(1.14,20.26,ivory);band(20.26,20.5)
     }else{
       if(planted)band(-.716,.716,j%3?0x497143:0x5c7847,plain,turf);
       else if(mid>6.1&&!open)band(-1,1,0x52744d);
       else band(-1,1);
       for(const dir of [-1,1]){
         const lane=(u,v,col,mat,y)=>band(dir<0?-v:u,dir<0?-u:v,col,mat,y);
         if(planted)lane(.716,1,0xaaa797,plain,stone);
         if(mid>6.1&&!open){
           lane(1,1.054);lane(1.054,1.18,amber)
         }else lane(1,1.18);
         if(dir>0&&mid>9.82&&mid<14.07){
           // Piecewise trapezoids give each arrow one boundary, even
           // where a shaft and its arrowhead share a station.
           let a=1.18,b=1.18;
           for(const [k,w] of Boulevard10.lanes.entries()){
             const turn=socket?(k===0?0:k<3?-1:1):r.key==='west'?(k<3?0:1):k<2?0:-1;
             const x=w-turn*.47;
             function ink(L,H,U=L,V=H){
               band(a,L,tar,coaches,null,b,U);band(L,H,ivory,plain,null,U,V);a=H;b=V
             }
             if(!turn){
               const size=d=>mid<11.49?.017+.502*(d-9.82)/1.67:.132;
               ink(x-size(l),x+size(l),x-size(h),x+size(h))
             }else{
               const head=mid>10.74&&mid<11.72,elbow=mid>=11.12&&mid<=11.364,stem=mid>11.364;
               const tip=d=>.682+.939*Math.min(1,(d-10.74)/.474,(11.72-d)/.444);
               if(turn>0&&stem)ink(x-.132,x+.132);
               if(head){
                 const root=elbow?-.132:.682;
                 if(turn>0)ink(x+root,x+tip(l),x+root,x+tip(h));
                 else ink(x-tip(l),x-root,x-tip(h),x-root)
               }
               if(turn<0&&stem)ink(x-.132,x+.132)
             }
           }
           band(a,20.204,tar,coaches,null,b,20.204)
         }else lane(1.18,20.204);
         lane(20.204,20.352,mouth&&sign*dir<0?tar:ivory);lane(20.352,20.5)
       }
     }
     for(const k of [-1,1]){
       if(mouth&&sign*k<0)continue;
       const strip=(u,v,c,mat=plain)=>band(k<0?-v:u,k<0?-u:v,c,mat,walk);
       strip(20.5,20.716,ivory);strip(20.716,21.861,0x3e827d);
       const paving=0xd9cdb7;
       if(mid>1.11&&mid<4.24){
         // Keep yellow tactile ribs on the stone walk, off the bicycle lane.
         const ridged=mid>=1.37&&mid<4.0&&(mid-1.37)%.419<.073;
         strip(21.861,22.024,paving,R8.travertine);
         strip(22.024,22.794,ridged?0x8d6c47:0xe9b563);
         strip(22.794,24,paving,R8.travertine)
       }else strip(21.861,24,paving,R8.travertine)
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
        riser(k*20.5,null,walk,0xc9cdca);riser(k*24,null,walk,0xa49f90)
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
       inlay(m,path,j,begin,mouth,marks,stations,joins);
       if(key==='reef'&&j===n)for(let k of [-1,1]){
          // ReefGate10 begins with a flush 12 m centre between the two
          // stone apron edges. Close their 34 mm toes outside that centre.
          m.face(span(b,k*6),span(b,k*20.5),span(b,k*20.5,.034),span(b,k*6,.034),0xbab3a7)
       }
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
          if(g.attributes.position.count*2!==marks.length)throw Error('海岸大道断面 '+key);
          g.setAttribute('uv',new T.Float32BufferAttribute(marks,2));
          g.setAttribute('zone100',new T.Float32BufferAttribute(stations,3));
          f.end();m=f=null
       }
    }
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
 const surfaceAt100=(x,z,y)=>road.check(x,z,.039,y??1e5);
 game.surface((x,z,y)=>road.check(x,z,.039,y??1e5,true));
 detailCallbacks.push(()=>{glow.emissiveIntensity=.13+nightMix.value*1.789});
 frame.copy(saved);
 return {...road,surface:surfaceAt100,asphalt:surface,root,lights,piers}
})();
