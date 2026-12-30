// Calibrate both shores and the lake from the same distance field used by
// swimming, paths, shallow-water shading, the printed map and landing tests.
function surveyIsland9(data){
 const cfg=data.districts,[cx,cz]=cfg.center,[rx,rz]=cfg.boundary;
 const X0=-1824,Z0=-1824,step=1.5,W=2432,H=1792;
 const hash=(i,k)=>{let n=Math.imul(i,0x31bc62f9)^Math.imul(k,0x4b11c67d);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>14))>>>0)/4294967296};
 const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const noise=(x,z)=>{let i=Math.floor(x),j=Math.floor(z),a=smooth(0,1,x-i),b=smooth(0,1,z-j),u=hash(i,j)*(1-a)+hash(i+1,j)*a,v=hash(i,j+1)*(1-a)+hash(i+1,j+1)*a;return u*(1-b)+v*b};
function ring(coordinates,idx){
 const curve=new T.CatmullRomCurve3(coordinates.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
 const coast=[];
 for(let i=0;i<coordinates.length;i++){
   const [x,z]=coordinates[i],[u,v]=coordinates[(i+1)%coordinates.length];
   let n=Math.max(2,Math.ceil(Math.hypot(u-x,v-z)*.42));
   for(let j=0;j<n;j++){
    const t=(i+j/n)/coordinates.length,p=curve.getPoint(t);
    const X=p.x,Z=p.z;
    const bay=Math.max(Math.abs(X)/260,Math.abs(Z)/187);
    const protect=Math.min(1,Math.max(0,(bay-1)*3.7));
    const erosion=idx===2?.43:idx>1?.69:X<-1034&&Z< -661&&Z> -784?.27:X>390&&X<783&&Z<106&&Z> -129?0:Z<-228&&Z>-812&&Math.abs(X)<276?.197:protect;
    const dx=.00723*X,dy=.00723*Z;
    const amp=(1-.149*smooth(1830,2921,Math.max(Math.abs(X),Math.abs(Z))))*erosion*(.571+1.06*noise(dx*.836+56,dy*.836+86));
    const q=(a,b)=>((noise(a*1.976,b*1.976)-.5)*18.258+(noise(a*4.89,b*4.89)-.5)*8.713+(noise(a*11.612,b*11.612)-.5)*4.24+(noise(a*25.427,b*25.427)-.5)*1.94)*amp;
    coast.push([X+q(dx,dy),Z+q(dx+87,dy-45)])
   }
 }
 return coast
}
 const landCount=cfg.small.length+2;
 const rocks=[cfg.west,cfg.east,...cfg.small,...cfg.cut].map(ring);
 // The tide corridor and the landscaped lakes share the province distance
 // field. Widths are half spans in metres, sampled along the curve's normal.
 // Do not add coastal erosion to a surveyed lock-free channel.
 const canalSurvey10=(()=>{
   const stations=[
     [1165,-476,18.3],[1141,-427,17.4],[1103,-382,16.6],
     [1081,-347,17.31],[1084,-303,19.2],[1081,-261,18.13],
     [1056,-225,16.3],[1008,-193,16.42],[994,-159,17.63],
     [993,-114,18.43],[979,-78,16.81],[947,-44,16.3],
     [909,-22,19.48],[864,-9,22.68],[816,-3,25.4]
   ];
   const path=new T.CatmullRomCurve3(stations.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
   path.arcLengthDivisions=896;
   const stationsN=stations.length-1,count=Math.ceil(path.getLength()/1.62);
   const axis=[],left=[],right=[];
   for(let i=0;i<=count;i++){
     const t=path.getUtoTmapping(i/count),p=path.getPoint(t),u=path.getTangent(t);
     const k=Math.min(stationsN-1,Math.floor(t*stationsN)),f=smooth(0,1,t*stationsN-k);
     const r=stations[k][2]*(1-f)+stations[k+1][2]*f;
     axis.push({x:p.x,z:p.z,dx:u.x,dz:u.z,r});
     left.push([p.x-u.z*r,p.z+u.x*r]);
     right.push([p.x+u.z*r,p.z-u.x*r])
   }
   const lakes=[
    [[981,-346],[986,-352.3],[997,-350],[1012,-354.1],[1021.9,-350.8],[1025,-344],
     [1018.6,-337.4],[1006,-336.2],[996,-332.8],[984.7,-335.4]],
    [[1135,-221],[1138,-228.2],[1147,-231.9],[1155.8,-227.1],[1156.3,-220],
     [1164.9,-212],[1165.7,-201.5],[1156,-194.3],[1142,-196.8],[1130.7,-202.2],[1129.6,-211.1]],
    [[1049,-108.7],[1057,-121.7],[1075.1,-119.6],[1092.7,-127.39],[1114.2,-127.7],
     [1132.1,-118.32],[1137.9,-106.44],[1131.3,-94.67],[1116.68,-88.86],
     [1105.33,-90.43],[1088.61,-81.52],[1067.8,-84.4],[1060.12,-93.81]]
   ].map(points=>{
      const q=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
      return q.getSpacedPoints(Math.ceil(q.getLength()/1.42)).slice(0,-1).map(p=>[p.x,p.z])
   });
   rocks.push(left.concat(right.reverse()),...lakes);
   return {axis,lakes}
 })();
 Object.defineProperty(rocks,'canal10',{value:canalSurvey10});
 // Leave the existing coast and the night-market floor untouched. The
 // new inland terrace is flat under developed lots and fades into the hills.
 const terrainBefore10=field;
 field=function(x,z){
   if(x<800||x>1408||z< -422||z>21)return terrainBefore10(x,z);
   const margin=max(0,854-x,x-1354,-413-z,z+43);
   if(margin===0)return 0;
   return terrainBefore10(x,z)*max(smooth(0,51,margin),smooth(-413,-422,z))
 };

 // Rasterise rings in bounded grids and merge their signed distances, never
 // adding a false beach at an overlap between the old and the new shoreline.
 // 望星湖 • crescent shelf and its sheltered reed cay. Keep the old
 // ring indices for all public docks. Only add earth *inside* this cut.
 const star10=(()=>{
    const outlines=[
      [[3746,-3291],[3764,-3321],[3760,-3352],[3787,-3378],[3829,-3386],
       [3867,-3420],[3914,-3429],[3949,-3404],[4000,-3397],[4048,-3350],
       [4036,-3317],[4042,-3284],[4020,-3257],[3987,-3253],[3951,-3226],
       [3921,-3227],[3895,-3246],[3861,-3239],[3826,-3204],[3803,-3212],
       [3801,-3243],[3776,-3261]],
      [[3651,-3060],[3658,-3084],[3688,-3097],[3714,-3124],[3749,-3121],
       [3773,-3104],[3784,-3081],[3761,-3064],[3743,-3035],[3711,-3029],
       [3692,-3040],[3666,-3039]]
    ].map(row=>{
      const path=new T.CatmullRomCurve3(row.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
      path.arcLengthDivisions=640;
      return path.getSpacedPoints(Math.ceil(path.getLength()/2.3)).slice(0,-1).map(p=>[p.x,p.z])
    });
    const size=row=>Math.abs(.5*row.reduce((a,[x,z],i)=>{
       const prev=row[(i+row.length-1)%row.length];return a+prev[0]*z-prev[1]*x
    },0));
    // Water displaced by the two cays is returned to three coves, in
    // this same lake. Leave the original town shore and star trail alone.
    const original=rocks[landCount+1],area=outlines.reduce((s,r)=>s+size(r),0);
    const inlet=(x,l,r)=>smooth(l,l+(r-l)*.43,x)*(1-smooth(r-(r-l)*.43,r,x));
    const widen=k=>original.map(([x,z])=>{
       let dz=0;
       if(x>3120&&x<4004&&z< -3810)dz-=inlet(x,3120,4004);
       if(x>4590&&x<5260&&z> -3750&&z< -3026)
          dz+=(z< -3370?-1:1)*inlet(x,4590,5260)*(.74+.26*sin(.031*x));
       if(x<3352&&z< -3320&&z> -3900)x-=k*inlet(z,-3900,-3320);
       return [x,z+k*dz]
    });
    rocks[landCount+1]=widen(area/(size(widen(1))-size(original)));
    // A small summit court and a path across the saddle, with rolling
    // headlands at either side. The coves themselves meet normal beaches.
    function hill(x,z,c){
       if(x<3641||x>4060||z< -3440||z> -3010)return -1;
       if(z> -3168)return smooth(13,34,c)*(2.196+1.348*smooth(18,38,3714-x));
       const creek=noise(.032*x,.032*z)-.5;
       const shelf=22.875*smooth(13,61,c);
       const r= Math.hypot(x-3890,z+3320);
       const peak=12*inlet(x,3914,4044)*inlet(z,-3423,-3276)+8.63*inlet(x,3760,3870)*inlet(z,-3430,-3320);
       return 22.875+(shelf+(peak+creek*5.76)*smooth(16,63,c)-22.875)*smooth(31,53,r)
    }
    return {outlines,area,hill}
 })();
 // The long tidal channel passes through both airport districts' old
 // footprints. Control points have world X, thalweg Z and half span.
 // North and south banks share chainage, so a crossing can be surveyed
 // without flooring the meanders or producing a second, cosmetic water mesh.
 const pearl10=(()=>{
   const knots=[
    [16,-1866,148],[335,-1819,128],[670,-1708,113],[1080,-1547,115],
    [1370,-1508,99],[1760,-1480,103],[2070,-1510,96],[2412,-1548,91],
    [2724,-1631,82],[2976,-1666,81],[3152,-1634,78],[3347,-1461,84],
    [3512,-1299,98],[3672,-1190,120],[3886,-1107,162],[4118,-1045,199],
    [4287,-1028,223],[4450,-1045,236],[4622,-1068,221],[4800,-1098,192],
    [4960,-1149,162],[5161,-1197,138],[5420,-1227,116],[5666,-1191,106],
    [5915,-1150,87],[6130,-1144,79],[6365,-1180,82],[6570,-1211,91],
    [6790,-1317,115],[7050,-1364,139],[7310,-1327,143],[7564,-1359,151],[7930,-1392,171],
    [8128,-1438,190],[8314,-1480,211],[8460,-1513,270],[8672,-1515,322]
   ];
   const axis=[],north=[],south=[],len=knots.length;
   const tangent=(i,c)=>{
      const a=knots[max(i-1,0)],b=knots[min(i+1,len-1)];
      return (b[c]-a[c])/(b[0]-a[0])
   };
   let d=0;
   for(let i=1;i<len;i++){
      const p=knots[i-1],q=knots[i],dx=q[0]-p[0],n=Math.ceil(dx/4);
      for(let j=i===1?0:1;j<=n;j++){
         const t=j/n,s=1-t,x=p[0]+t*dx;
         const blend=c=>p[c]*s*s*(1+2*t)+q[c]*t*t*(3-2*t)+dx*s*t*(s*tangent(i-1,c)-t*tangent(i,c));
         const z=blend(1),w=blend(2);
         const city=smooth(3590,3810,x)*(1-smooth(5130,5590,x));
         const A=(1-.88*city)*(5.66*sin(.0218*x)+2.927*sin(.047*x+.451)+1.768*sin(.078*x+.511));
         const B=(1-.88*city)*(5.351*sin(.0242*x-1.78)-3.621*cos(.0363*x)+1.963*sin(.0912*x));
         const old=axis.at(-1);if(old)d+=hypot(x-old.x,z-old.z);
         axis.push({x,z,d,n:z-w+A,s:z+w+B});north.push([x,z-w+A]);south.push([x,z+w+B])
      }
   }
   const at=x=>{
      let i=0,j=axis.length-1;
      while(j-i>1){const k=(i+j)>>1;if(axis[k].x<x)i=k;else j=k}
      const a=axis[i],b=axis[j],t=max(0,min(1,(x-a.x)/(b.x-a.x)));
      return {x,z:a.z+t*(b.z-a.z),d:a.d+t*(b.d-a.d),n:a.n+t*(b.n-a.n),s:a.s+t*(b.s-a.s)}
   };
   const islets=[
      [[4210,-1002],[4248,-1058],[4303,-1092],[4378,-1119],[4456,-1125],[4544,-1117],
       [4614,-1107],[4660,-1084],[4646,-1053],[4586,-1013],[4493,-973],[4403,-955],
       [4348,-951],[4260,-961],[4221,-980]],
      [[3964,-974],[4009,-1002],[4074,-1008],[4112,-980],[4098,-953],[4020,-939],[3976,-946]]
   ].map(q=>{
      const curve=new T.CatmullRomCurve3(q.map(p=>new T.Vector3(p[0],0,p[1])),true,'centripetal');
      curve.arcLengthDivisions=672;
      return curve.getSpacedPoints(Math.ceil(curve.getLength()/3.55)).slice(0,-1).map(v=>[v.x,v.z])
   });
   const size=q=>.5*abs(q.reduce((v,p,i)=>v+(q[(i+1)%q.length][0]-p[0])*(q[(i+1)%q.length][1]+p[1]),0));
   const isleArea=islets.reduce((v,p)=>v+size(p),0);
   // Restore the area displaced by the river with new headlands on
   // the outer seaboard, keeping homes and every current pier in place.
   const fill=527.440352;
   rocks[1]=rocks[1].map(([x,z])=>{
     const w=smooth(6000,7260,x)*smooth(-5070,-3660,z)*(1-smooth(-1105,259,z));
     return [x+fill*w*(.977+.141*sin(z*.003)+.073*cos(z*.008)),z]
   });
   rocks.push(north.concat(south.slice().reverse()));
   return {axis,north,south,islets,isleArea,at,length:d}
 })();
 const union10=rocks.concat(star10.outlines,pearl10.islets);

 function grid(points,x0,z0,width,height,cell){
   const s=1/cell,B=new Float32Array(width*height).fill(6000);
   const edges=points.map(([x,z])=>[(x-x0)*s,(z-z0)*s]);
   const rows=Array.from({length:height},()=>[]);
   for(let j=0;j<edges.length;j++){
     let [a,b]=edges[j],[c,d]=edges[(j+1)%edges.length],vx=c-a,vz=d-b,dd=vx*vx+vz*vz;
     if(dd<1e-10)continue;
     for(let y=Math.ceil(min(b,d));y<max(b,d);y++)if(y>=0&&y<height)rows[y].push(a+vx*(y-b)/vz);
     for(let y=max(0,Math.floor(min(b,d))-4);y<=min(height-1,max(b,d)+4);y++)
     for(let u=max(0,Math.floor(min(a,c))-4);u<=min(width-1,max(a,c)+4);u++){
       let k=clamp(((u-a)*vx+(y-b)*vz)/dd,0,1),n=y*width+u;
       B[n]=min(B[n],sqrt((u-a-vx*k)**2+(y-b-vz*k)**2))
     }
   }
   const N=width;
   for(let j=1;j<height-1;j++)for(let i=N*j+1;i<N*j+N-1;i++){
     let m=min(B[i],B[i-1]+1,B[i-N]+1,B[i-N-1]+1.41421,B[i-N+1]+1.41421);
     if(j>=2&&i%N>=2&&i%N<N-2)m=min(m,B[i-2*N-1]+2.236,B[i-2*N+1]+2.236,B[i-N-2]+2.236,B[i-N+2]+2.236);
     B[i]=m
   }
   for(let j=height-2;j>0;j--)for(let i=N*j+N-2;i>N*j;i--){
     let m=min(B[i],B[i+1]+1,B[i+N]+1,B[i+N-1]+1.41421,B[i+N+1]+1.41421);
     if(j<height-2&&i%N>=2&&i%N<N-2)m=min(m,B[i+2*N-1]+2.236,B[i+2*N+1]+2.236,B[i+N-2]+2.236,B[i+N+2]+2.236);
     B[i]=m
   }
   for(let j=0;j<height;j++){
     let r=rows[j].sort((a,b)=>a-b);
     for(let k=0;k<r.length-1;k+=2)for(let i=max(0,Math.ceil(r[k]));i<min(N,r[k+1]);i++)B[j*N+i]*=-1
   }
   for(let n=0;n<B.length;n++)B[n]*=cell;
   return B
 }
 // The close and regional grids are stored in the same texture to keep
 // both shaders and surf physics within the mobile sampler budget.
 const outer={x:-9728,z:-9280,w:W,h:1584,step:8};
 const limits=[-9180,9180,-9000,3220];
 function measure(x0,z0,w,h,step,gutter){
   const out=new Float32Array(w*h).fill(2000);
   for(let j=0;j<union10.length;j++){
     const loop=union10[j],lake=j>=landCount&&j<rocks.length;
     let left=1e4,right=-1e4,top=1e4,base=-1e4;
     for(let k=0;k<loop.length;k++){
        const p=loop[k];left=min(p[0],left);right=max(p[0],right);
        top=min(p[1],top);base=max(p[1],base)
     }
     const a=max(0,Math.floor((left-x0-gutter)/step)),b=min(w-1,Math.ceil((right-x0+gutter)/step));
     const c=max(0,Math.floor((top-z0-gutter)/step)),d=min(h-1,Math.ceil((base-z0+gutter)/step));
     if(b<a||d<c)continue;
     const n=b-a+1,part=grid(loop,x0+a*step,z0+c*step,n,d-c+1,step);
     for(let z=c;z<=d;z++)for(let x=a;x<=b;x++){
       const k=z*w+x,r=part[(z-c)*n+x-a];
       out[k]=lake?max(out[k],-r):min(out[k],r)
     }
   }
   return out
 }
 const broad=measure(X0,Z0,W,H,step,460);
 const local=measure(-384,-384,1024,1024,.75,51);
 const distant=measure(outer.x,outer.z,W,outer.h,outer.step,541);
 function read(B,w,h,u,v){
   if(u<1||v<1||u>=w-2||v>=h-2)return 1000;
   let x=u|0,z=v|0,i=z*w+x,a=u-x,b=v-z;
   return (B[i]*(1-a)+B[i+1]*a)*(1-b)+(B[i+w]*(1-a)+B[i+w+1]*a)*b
 }
 function coast(x,z){
   if(max(abs(x),abs(z))<238)return read(local,1024,1024,512+x/.75,512+z/.75);
   const border=max(abs(x)-1734,abs(z+480)-1254);
   if(border<=0)return read(broad,W,H,(x-X0)/step,(z-Z0)/step);
   const wide=read(distant,W,outer.h,(x-outer.x)/outer.step,(z-outer.z)/outer.step);
   if(border>=48)return wide;
   const near=read(broad,W,H,(x-X0)/step,(z-Z0)/step);
   return near+(wide-near)*smooth(0,48,border)
 }
 // Integrate unions across each half-metre horizontal strip. Inlets open
 // to the sea can cross the original shore, so simply subtracting polygon
 // areas would count the river mouths twice.
 function dryArea(){
   const start=limits[2],rows=Array.from({length:(limits[3]-start)*2},()=>[]);
   for(let k=0;k<rocks.length;k++){
     const r=rocks[k],water=k>=landCount;
     let a=r.at(-1);
     for(let b of r){
       if(a[1]!==b[1]){
         const lo=min(a[1],b[1]),hi=max(a[1],b[1]),s=(b[0]-a[0])/(b[1]-a[1]);
         const first=max(0,Math.ceil((lo-start)*2-.5)),last=min(rows.length,Math.ceil((hi-start)*2-.5));
         for(let j=first;j<last;j++)rows[j].push([a[0]+(start+j*.5+.25-a[1])*s,k,water])
       }
       a=b
     }
   }
   let land=0;
   for(const row of rows){
      if(!row.length)continue;
      let landMask=0,lakeMask=0,x0=0;
      row.sort((a,b)=>a[0]-b[0]);
      for(let k=0;k<row.length;k++){
         const [x,id,water]=row[k];
         if(landMask&&!lakeMask)land+=x-x0;
         if(water)lakeMask^=1<<(id-landCount);
         else landMask^=1<<id;
         x0=x
      }
   }
   return Math.round(land*.5)
 }
 const within=(x,z,d)=>x>limits[0]&&x<limits[1]&&z>limits[2]&&z<limits[3]&&d<440;
 const bounds=(x,z)=>within(x,z,coast(x,z));
 const dry=dryArea()+Math.round(star10.area+pearl10.isleArea);
 const side=1825,rows=1345,riseTable=new Float32Array(side*rows),highTiles=new Set();
 // Geological base of the two islands. The highland mesh shares the pads
 // and thresholds below; at the coast it gives way to pocket beaches.
 function field(x,z){
   const c=-coast(x,z);
   if(c<6)return 0;
   if(x>-235&&x<231&&z> -1142&&z<119||x>=-74&&x<86&&z<=-750)return 0;
   const north=z< -1170;
   const first=noise(x*.0091,z*.0074),broad=noise(x*.0043-9,z*.0051+27);
   const X=x+23*(first-.5)+53*(broad-.5),Z=z+27*(noise(x*.008,z*.013-22)-.5);
   function lobe(cx,cz,w,d,h,skew=0){
      const dx=(X-cx+skew*(Z-cz))/w,dz=(Z-cz)/d,q=dx*dx+dz*dz;
      return q>=1?0:h*(1-q)*(1-q)
   }
   const sx=(u,v,s)=>smooth(u,v,s);
   const pad=(l,r,a,b,f)=>sx(0,f,max(0,l-x,x-r,a-z,z-b));
   let h=0;
   if(x<0){
      if(x< -220&&z< -238&&z> -1628)return 0;
      // Overlap the southern foothills with the mountain surface. Both
      // sides of the former tile seam retain the same continuous slope.
      if(z>=-238){
        h=max(lobe(-856,-124,414,219,113,.36),lobe(-658,11,253,166,61,-.38),
           lobe(-524,68,162,167,46,.58),lobe(-772,-79,198,182,72,.67));
        h+=lobe(-619,-5,148,195,23,-.34);
        if(x> -405)h=max(h,lobe(-253,164,121,114,31,-.516),lobe(-130,241,128,139,19,.363));
        h*=sx(-238,-78,z)*pad(-284,207,-130,174,38)*pad(-443,-189,-230,-39,47)
      }
   }else{
      // Keep the inhabited terraces open; the enclosing hill spines vary
      // in strike, aspect and steepness. Reserve the star lake promenade.
      if(x>692){
        h=max(lobe(892,-1369,256,216,87,-.15),lobe(1138,-1251,210,177,91,.52),
              lobe(1272,-1066,187,249,113,-.345),lobe(1355,-920,117,217,88,-.33),
              lobe(1171,-832,192,161,57,.73),lobe(987,-728,203,163,39,.55),
              lobe(747,-1084,146,156,35),lobe(785,-1375,178,159,57,.52));
        h+=lobe(1278,-1008,223,189,27,.67);
        h=max(h,lobe(953,-266,126,171,29,-.46),lobe(1190,-237,263,194,74,.065),
              lobe(1301,-249,195,133,62,.265),lobe(1234,-83,126,172,48,.32),
              lobe(1089,22,171,127,35,.25),lobe(947,89,143,73,23,-.65),
              lobe(873,-88,89,134,26,-.71));
        h*=sx(692,771,x)*pad(476,864,-796,-220,67)*pad(853,1128,-592,-422,51)*pad(370,725,-1145,-966,38)*
           pad(121,764,-1450,-1135,48)*pad(374,808,-174,92,48)
      }else{
        h=max(lobe(179,-1027,117,196,23,.18),lobe(320,-809,128,54,6),
             lobe(199,-649,73,95,13,.29),lobe(192,-1182,51,71,18),
             lobe(359,-34,83,141,14,.52),lobe(353,113,74,113,34,-.62),lobe(530,-1404,103,74,18,-.6));
        h*=sx(695,617,x)*pad(208,734,-1138,-861,41)*pad(107,733,-788,-700,19)*pad(153,730,-1450,-1135,39)*
           pad(370,720,-910,-63,37)*pad(158,366,-270,-62,24)*pad(244,478,-657,-493,38)*
           pad(380,840,-226,206,36)*pad(-198,254,-570,-217,37)
      }
   }
   if(h<.09&&c<61&&((z>100&&(x>428&&x<719||x< -729||x>1064||x>52&&x<192))||z< -1320&&x> -109&&x<153||x>1411&&z> -424)){
      h=max(h,min(24,(c-6)*.24+(first-.26)*11.761))
   }
   h*=pad(-235,231,-1142,119,51);
   const cut=.937+.159*first+.079*(noise(x*.047,z*.035)-.5)+.031*sin(x*.088+z*.106);
   const skirt=x>704&&z< -763?92:67;
   return max(0,h*cut*sx(10,skirt,c))
 }
 const districts=cfg.towns||[],civicTable=new Map();
 const plots=[...districts,['airport','双莓国际机场',3350,-197,1574,357,0],
    ['eastBridge','机场通道',1630,-134,275,61,0],
    // Retain the actual airport and campus connector. The eastern
    // grassland beyond the airfield apron is the foot of the hills.
    ['apron','南坪',3299,160,1486,16,0],['prairie','杏林道',2377,223,554,60,0]];
 // Reserve continuous terraces for construction. The outer skirt blends
 // to the adjacent hill instead of leaving a cylindrical hole or plinth.
 for(const [id,name,x,z,w,d,kind,y=0] of plots){
    for(let a=Math.floor((x-w-624)/512);a<=Math.floor((x+w+624)/512);a++)
    for(let b=Math.floor((z-d-624)/512);b<=Math.floor((z+d+624)/512);b++){
       const id=a*128+b;
       if(!civicTable.has(id))civicTable.set(id,[]);
       civicTable.get(id).push({x,z,w,d,kind,y})
    }
 }
 function civicPad(x,z,natural=1,drift=.5,grain=.5){
    const row=civicTable.get(Math.floor(x/512)*128+Math.floor(z/512));
    if(!row)return natural;
    let best=1,base=0,distance=0,flat=1,margin=0;
    for(let i=0;i<row.length;i++){
       const p=row[i],a=abs(x-p.x),b=abs(z-p.z);
       if(a>p.w+616||b>p.d+616)continue;
       let t,gap;
       if(!p.kind){
          const m=max(a-p.w,b-p.d);
          if(m<=17)return 0;
          gap=m-17;t=smooth(17,298,m);
          // The university access road meets the old flat shoulder at
          // z=344. Keep the crest, including the 8 m survey's last knot.
          if(z>336&&abs(x-2440)<112)
             t+=(1-t)*(1-smooth(27,112,abs(x-2440)))*smooth(336,344,z);
          if(t<flat){flat=t;margin=gap}
          continue
       }else{
          // Flat surveyed city centres stay at precisely their old height.
          const radius=sqrt((a/p.w)**2+(b/p.d)**2);
          gap=(radius-.904)*min(p.w,p.d);
          if(gap<=0)return p.y;
          const variation=(grain-.5)*119+(drift-.5)*174;
          t=smooth(0,317+variation,gap)
       }
       if(t>=1)continue;
       if(best===1||base===p.y){
          if(t<best){best=t;base=p.y;distance=gap}
          continue
       }
       // Partition the zone where both margins meet. The two lone
       // weights reproduce their original mountain profiles. The overlap
       // changes continuously with the two distances, not a winner's ID.
       const f=smooth(0,distance+gap,distance);
       const old=(1-best)*(1-f*(1-t)),next=(1-t)*(best+f*(1-best));
       const weight=next/(old+next);
       base+=(p.y-base)*weight;
       distance+=(gap-distance)*weight;
       best*=t
    }
    if(flat===1)return base+(natural-base)*best;
    if(!base||flat<.008)return natural*min(flat,best);
    // Treat the whole airfield as one formation, even where the
    // runway, approach road and campus shoulder overlap.
    const a=margin/(distance+margin),fan=smooth(0,1,a);
    const fade=fan+(a-fan)*.22*smooth(18,77,base);
    const bridge=natural*flat*best+base*(1-best)*(flat+(1-flat)*fade);
    return natural*flat+(bridge-natural*flat)*smooth(.008,.024,flat)
 }
 // Eroded watersheds, long folded ridges and valley fans. Avoid costly
 // per-frame procedural displacements; the collision grid stores the
 // height of each triangle, including the crest of the broad ridges.
 // Lanjiang, west bluff. Keep the water survey and construction pads
 // intact. Both the terrain renderer and the walking surface consume the
 // same samples; there is no separate skirt or overlaid rock face.
 const groveBluff10=(()=>{
   const route=typeof arterySurvey100==='function'?arterySurvey100()[13]:null;
   const grove=districts.find(t=>t[0]==='grove');
   const bins=new Map(),key=(x,z)=>Math.floor(x/48)*1024+Math.floor(z/48);
   if(route)for(let i=1;i<route.points.length;i++){
     const [x,z,h]=route.points[i-1],[a,b,y]=route.points[i];
     if(z> -1520)continue;
     const u=a-x,v=b-z,e={x,z,h,u,v,s:y-h,k:1/(u*u+v*v)};
     for(let j=Math.floor((x-140)/48);j<=Math.floor((x+140)/48);j++)
       for(let k=Math.floor((z-140)/48);k<=Math.floor((z+140)/48);k++){
         const id=j*1024+k;if(!bins.has(id))bins.set(id,[]);
         bins.get(id).push(e)
       }
   }
   // Gentle linear middle, with a quadratic shoulder at each end.
   const ease=(s,k=.19)=>s<=0?0:s>=1?1:(s<k?s*s/(2*k):s>1-k?1-k-(1-s)*(1-s)/(2*k):s-k/2)/(1-k);
   return function(x,z,old,c){
     if(x<=655||x>=2790||z>=-1530||z<=-2070||!grove||c<=11)return old;
     const edge=pearl10.at(x).n-z;
     if(edge<=10)return old;
     const gap=(hypot((x-grove[2])/grove[4],(z-grove[3])/grove[5])-.923)*min(grove[4],grove[5]);
     if(gap<=0)return old;
     const mask=smooth(655,1030,x)*(1-smooth(2350,2790,x))*smooth(0,18,gap)*
       smooth(-2070,-1845,z)*smooth(10,32,min(edge,c));
     if(mask<=0)return old;
     // Leave the eastern woodland walk, the court entrances and the
     // approach to Lake Road at their original surveyed elevations.
     const keep=1-(1-smooth(52,184,abs(x-1747)))*(1-smooth(-1900,-1800,z));
     if(keep<=0)return old;
     const toe=max(0,.58*edge+.42*c-10);
     const fan=398+31*sin(x*.0081)+17*sin(x*.0174-1.24)+66*(noise(x*.0065,edge*.003)-.5);
     const foot=toe/max(1,min(fan,toe+gap));
     const band=98*ease(foot,.123);
     const recess=smooth(0,.5,foot)*(1-smooth(.55,1,foot));
     const cap=band+recess*(6.1*(noise(.0113*x,.0085*z)-.65)-3.7*abs(sin(.019*x+.026*z)));
     // Irregular low spurs and shallow tributary hollows interrupt the
     // old constant contour. Their slopes vanish at every footprint edge.
     function spur(x0,t0,w,l,rake){
       const a=(x-x0+rake*(toe-t0))/w,b=(toe-t0)/l;
       const f=max(0,1-a*a-b*b);
       return f*f
     }
     const relief=8.6*spur(1046,91,108,81,.52)-6.4*spur(1178,94,98,96,-.37)
        -7.8*spur(1334,61,106,64,.5)+4.2*spur(1514,76,95,87,.41)
        -6.6*spur(1661,90,85,92,-.56)+10.8*spur(1791,81,105,76,-.41)
        -6.3*spur(1888,98,63,88,.47)+12.1*spur(2186,112,104,96,.32)
        -4.9*spur(2291,95,75,78,.35)+9.3*spur(2412,94,81,78,-.49);
     let h=min(old,max(0,cap+relief));
     // The approach folds gently into the hill. Stop the road bed
     // before the water and avoid leaving a false wall at the abutment.
     const local=bins.get(key(x,z));
     if(local){
       let best=134*134,grade=0;
       for(const p of local){
         const dx=x-p.x,dz=z-p.z,t=clamp((dx*p.u+dz*p.v)*p.k,0,1);
         const d=(dx-t*p.u)**2+(dz-t*p.v)**2;
         if(d<best){best=d;grade=p.h+t*p.s}
       }
       if(grade){
         const d=sqrt(best),formation=max(0,grade-2.054);
         const offset=max(0,d-route.width*.5);
         const roll=offset*offset/(offset+6);
         const floor=formation-.777*roll,ceiling=formation+.55*roll;
         h+=(max(floor,min(ceiling,h))-h)*(1-smooth(90,132,d))*ease((edge-12)/104,.26)
       }
     }
     return old+(h-old)*mask*keep
   }
 })();
 function ridgeHeight(x,z,c){
    if(c<=13)return 0;
    const cay=star10.hill(x,z,c);if(cay>=0)return cay;
    if(x>3930&&x<4689&&z> -1140&&z< -903){
       if(x<4160)return .82*smooth(12,28,c);
       return 2.534*smooth(12,28,c)
    }

    const outside=smooth(0,404,max(abs(x)-1406,-z-1410,z-324));
    if(outside<=0)return 0;
    const grain=noise(x*.0071,z*.0093);
    const drift=noise(x*.00176+147,z*.00193+211);
    const px=x+135*(drift-.5)+26*(grain-.5);
    const pz=z+132*(noise(x*.0021+321,z*.0029+71)-.5)-68*(drift-.5);
    function fold(u,v,w,d,az,h){
       const dx=(px-u+az*(pz-v))/w,dz=(pz-v)/d,s=1-dx*dx-dz*dz;
       return s>0?h*s*s:0
    }
    let rise;
    if(x<0){
      rise=max(fold(-3939,-1464,3255,1403,.72,321),
        fold(-5660,-2326,1336,2272,-.53,247),fold(-5732,-5108,1890,1979,.317,209),
        fold(-3540,-4382,2833,1597,-.78,393),fold(-1626,-2990,1445,2134,.13,336),
        fold(-1106,-1903,1192,1108,-.46,182),fold(-3074,1258,1340,1619,.588,164),
        fold(-2421,-3068,1093,3225,-.245,186),fold(-4942,-6001,2629,1368,-.61,108),
        fold(-4147,-6949,1112,1638,.18,195),fold(-6744,-6435,1247,1364,-.316,87))
    }else{
      rise=max(fold(2690,-3337,1348,1966,-.29,193),fold(4679,-3917,2251,1654,.192,174),
          fold(3845,-4816,1862,1379,-.886,189),fold(6313,-3392,1371,2961,-.45,236),
          fold(5682,-1884,1537,868,.69,101),fold(1657,-2124,1332,1268,-.51,125),
          fold(1053,-3736,1072,1574,.476,199),fold(5262,718,2479,1357,-.29,115),
          fold(3569,1176,1739,786,.324,97),fold(7415,-2681,823,2271,.415,106));
    }
    const seam=noise(px*.00356+71,pz*.00387-88),ravine=1-abs(2.*seam-1.);
    const micro=noise(x*.022-151,z*.021+65);
    const across=max(0,33*(drift-.114)+22*(grain-.446)+13*(seam-.32)+7*(micro-.5));
    const texture=.798+.286*drift+.126*(grain-.47)-.166*ravine**4+.037*(micro-.5);
    // The two inland lakes cut through ridges of very different heights.
    // Run the foot of each hill out into a fan. A smooth minimum lets
    // natural valleys survive, and the street terraces retain their datum.
    let land=(rise*texture+across)*outside;
    const basin=x<0?max(abs(x+4833)-589,abs(z+3284)-608):max(abs(x-4121)-1238,abs(z+3390)-1322);
    if(c<853&&basin<425){
       const wet=smooth(0,425,425-basin)*smooth(0,288,853-c);
       const shelf=(c-12)*(.278+.249*drift+.173*seam+.076*(grain-.5));
       const cap=shelf*(.52+.48*smooth(8,105,c))+.83;
       const ratio=land/cap;
       const shaped=land/sqrt(sqrt(1+ratio*ratio*ratio*ratio));
       land+=(shaped-land)*wet
    }
    const hill=civicPad(x,z,land,drift,grain);
    let apron=smooth(12,82,c);
    if(basin<400&&c<82){
       // Moraine spurs and gullies break the edge of a high civic terrace.
       // Retain the exact surveyed beach toe and the buildable plateau.
       const t=apron*(1-apron)*4;
       const ledge=noise(x*.0162+grain*1.87,z*.0179+drift*2.61)-.5;
       const cleft=noise(x*.049+seam,z*.036-2*grain)-.5;
       const disturbed=smooth(12,82,c+(53*ledge+16*cleft+4.7*sin(.156*c+3.8*grain))*t);
       const natural=smooth(8,68,c);
       const bluffs=smooth(24,87,hill);
       apron+=smooth(0,334,400-basin)*(natural-apron+(disturbed-natural)*bluffs)
    }
    let full=hill*apron;
    if(x>1530&&x<4930&&z>-592&&z< -170)full*=smooth(0,129,max(z+281,-z-476));
    // The northern pasture rests on a low shelf behind its landing.
    if(x> -176&&x<96&&z> -2450&&z< -2220)
       full*=smooth(0,77,max(0,-99-x,x-11,-2351-z,z+2265));
    return groveBluff10(x,z,min(x<0?447:278,full),c)
 }
 const isletBounds=cfg.small.slice(1,9).map(q=>{
    const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]);
    return [min(...xs)-16,min(...zs)-16,max(...xs)+16,max(...zs)+16]
 });
 function naturalBase(x,z){
    for(let i=0;i<isletBounds.length;i++){
       const b=isletBounds[i];
       if(x>b[0]&&z>b[1]&&x<b[2]&&z<b[3])return 0
    }
    const border=max(abs(x)-1440,-z-1436,z-342);
    const link=smooth(0,173,border);
    if(link<=0)return field(x,z);
    const h=ridgeHeight(x,z,-coast(x,z));
    return link>=1?h:field(x,z)*(1-link)+h*link
 }
 const regional=new Float32Array(W*outer.h);
 for(let j=0;j<outer.h;j++)for(let i=0;i<W;i++){
   const k=j*W+i;
   if(distant[k]< -12)regional[k]=ridgeHeight(outer.x+i*8,outer.z+j*8,-distant[k])
 }
 if(typeof arterialCuts100==='function')arterialCuts100(regional,outer,cfg.towns);
 // Lower the last cross-row beneath the A3 approach. Both triangles
 // of the sloping deck clear the campus grade break at z = 344.
 for(let x=2400;x<=2480;x+=8){
    const i=(344-outer.z)/8*W+(x-outer.x)/8;
    regional[i]-=.251*(1-smooth(25,40,abs(x-2440)))
 }
 // A graded path follows contour lines without re-routing the existing
 // north street or the old telescope walk. The gap at the very ends
 // straddles LakeLinks100's accessible, unguarded trailhead.
 (function gradeStarTrail(){
   const gate=[3830.5,-2640.19],fork=[3738,-2698],pier=[3754,-2776];
   const west=[3424,-4065],east=[4826,-3102],reed=[3720,-3080],crown=[3890,-3320];
   const rows=[
    [gate,[3821,-2646],[3799,-2656],[3785,-2684],[3769,-2693],fork],
    [fork,[3701,-2675],[3662,-2663],[3578,-2615],[3454,-2578],[3316,-2545],
      [3167,-2531],[3031,-2551],[2930,-2585],[2887,-2708],[2957,-2814],
      [3039,-2928],[3116,-3041],[3228,-3125],[3330,-3169],[3373,-3213],
      [3369,-3272],[3338,-3373],[3248,-3466],[3161,-3577],[3120,-3693],
      [3079,-3810],[3034,-3923],[3049,-4055],[3164,-4073],[3278,-4076],west],
    [west,[3557,-4035],[3659,-4016],[3785,-3990],[3889,-3946],[3954,-3955],
      [4004,-4020],[4073,-4117],[4126,-4242],[4167,-4391],[4208,-4516],
      [4237,-4623],[4269,-4718],[4370,-4736],[4426,-4664],[4420,-4550],
      [4430,-4412],[4431,-4266],[4422,-4143],[4426,-4016],[4448,-3898],
      [4462,-3812],[4481,-3762],[4542,-3735],[4657,-3709],[4758,-3664],
      [4879,-3639],[5032,-3593],[5171,-3536],[5276,-3485],[5364,-3410],
      [5320,-3271],[5208,-3240],[5078,-3181],[4959,-3106],east],
    [east,[4705,-3065],[4629,-3025],[4598,-3007],[4599,-2967],[4651,-2857],
      [4685,-2721],[4684,-2597],[4702,-2460],[4705,-2312],[4662,-2187],
      [4602,-2088],[4468,-2063],[4388,-2142],[4291,-2248],[4191,-2331],
      [4095,-2421],[4017,-2522],[3941,-2623],[3902,-2657],[3876,-2658],
      [3858,-2639],[3844,-2634],[3836,-2637],gate],
    [fork,[3755,-2707],[3774,-2718],[3779,-2734],[3763,-2740],
      [3732,-2738],[3722,-2750],[3732,-2761],pier],
    [pier,[3752,-2797],[3737,-2834],[3705,-2872],[3694,-2912],
      [3708,-2962],[3727,-3014],[3726,-3055],reed],
    [reed,[3727,-3099],[3743,-3117],[3760,-3145],[3773,-3180],
      [3813,-3217],[3846,-3246],[3847,-3287],[3866,-3308],crown]
   ];
   const trails=rows.map((row,id)=>{
      const curve=new T.CatmullRomCurve3(row.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
      curve.arcLengthDivisions=row.length*32;
      return curve.getSpacedPoints(Math.ceil(curve.getLength()/(id>3||!id?2.1:4.64))).map(p=>[p.x,p.z])
   });
   // Work from an immutable centreline survey. The one-cell shoulder
   // becomes the roadbed, with a broad cut and fill on the uphill side.
   const source=([x,z])=>read(regional,W,outer.h,(x-outer.x)/8,(z-outer.z)/8);
   const parks=[pier,reed,crown,west,east],levels=parks.map(source);
   levels[0]=.081;levels[1]=2.196;levels[2]=22.875;
   const heights=trails.map(t=>t.map(source));
   const cells=new Map(),key=(x,z)=>(Math.floor(x/32)+512)*1024+512+Math.floor(z/32);
   for(const [id,line] of trails.entries()){
      const h=heights[id],limit=id<4?.22:.255;
      const delta=(i,j)=>limit*hypot(line[i][0]-line[j][0],line[i][1]-line[j][1]);
      for(let i=1;i+1<h.length;i++){
         let v=0;
         for(let j=-4;j<=4;j++)v+=h[clamp(i+j,0,h.length-1)];
         h[i]=v/9
      }
      for(let i=1;i<h.length;i++)h[i]=clamp(h[i],h[i-1]-delta(i,i-1),h[i-1]+delta(i,i-1));
      for(let i=h.length-2;i>=0;i--)h[i]=clamp(h[i],h[i+1]-delta(i,i+1),h[i+1]+delta(i,i+1));
      for(const [j,p]of line.entries()){
         const [x,z]=p,k=key(x,z);
         if(!cells.has(k))cells.set(k,[]);
         cells.get(k).push([x,z,h[j],id])
      }
   }
   function near(x,z){
      let d=1500,hit=null;
      const key0=key(x,z);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
         const points=cells.get(key0+i*1024+j);
         if(points)for(const p of points){
            const d2=(x-p[0])**2+(z-p[1])**2;
            if(d2<d){hit=p;d=d2}
         }
      }
      return hit?[Math.sqrt(d),hit[2],hit[3]]:null
   }
   const visited=new Set();
   for(const k of cells.keys())for(let i=-3;i<=6;i++)for(let j=-3;j<=6;j++){
      const x=(Math.floor(k/1024)-512)*32+i*8,z=((k%1024)-512)*32+j*8;
      const u=(x-outer.x)/8,v=(z-outer.z)/8,index=u+v*W;
      if(x<2800||x>5500||z< -4900||z> -1950||distant[index]>-15)continue;
      if(x>3793&&x<3868&&z> -2793&&z< -2596)continue;
      if(visited.has(index))continue;
      visited.add(index);
      const n=near(x,z);if(!n)continue;
      const [d,h,id]=n;
      const a=smooth(0,18,25-d)*smooth(15,32,-distant[index]);
      let y=regional[index];
      if(id<=4||id===6)y+=a*(h-y);
      for(let p=0;p<parks.length;p++){
         if(p===1||p===2)continue;
         const dist=hypot(x-parks[p][0],z-parks[p][1]);
         const influence=p?smooth(0,14,35-dist):smooth(0,12,24-dist);
         y+=influence*(levels[p]-y)
      }
      regional[index]=y
   }
   const reserve=(x,z,pad=0)=>{
      if(x<2800||x>5500||z< -4900||z> -1950)return false;
      if(x>3640&&x<4061&&z> -3444&&z< -3012)return true;
      for(const p of parks)if((x-p[0])**2+(z-p[1])**2<(17+pad)**2)return true;
      const q=near(x,z);return q!==null&&q[0]<4.1+pad
   };
   Object.assign(star10,{trails,parks,reserve})
 })();

 function interpolate(table,w,h,u,v){
   if(u<0||u>=w-1||v<0||v>=h-1)return 0;
   const i=u|0,j=v|0,k=j*w+i,a=u-i,b=v-j;
   const y=table[k],m=table[k+1+w];
   return a>b?y*(1-a)+table[k+1]*(a-b)+m*b:y*(1-b)+table[k+w]*(b-a)+m*a
 }
 const broadY=(x,z)=>interpolate(regional,W,outer.h,(x-outer.x)/8,(z-outer.z)/8);
 // Four neighbouring terrain tiles include the exposed scarp below
 // Mirror Lake town. A 2 m survey of the broken cap supplies the same
 // triangle heights to walkers, the jetpack, tree roots and the renderer.
 const esc={x:-5472,z:-3456,n:289,span:576};
 const escarpment=new Float32Array(esc.n*esc.n);
 function carveScarp(){
    const n=esc.n;
    const protection=new Uint8Array(n*n);
    if(typeof arterySurvey100==='function'){
       for(const path of arterySurvey100())for(const [x,z] of path.points){
          const cx=Math.round((x-esc.x)*.5),cz=Math.round((z-esc.z)*.5);
          if(cx< -12||cz< -12||cx>n+12||cz>n+12)continue;
          for(let j=max(0,cz-12);j<min(n,cz+13);j++)
          for(let i=max(0,cx-12);i<min(n,cx+13);i++){
             const k=i+j*n;
             protection[k]=max(protection[k],Math.round(255*(1-smooth(53,144,(cx-i)**2+(cz-j)**2))))
          }
       }
    }
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
       const x=esc.x+i*2,z=esc.z+j*2,k=i+n*j;
       const h=broadY(x,z),depth=-coast(x,z);
       escarpment[k]=h;
       if(h<1||depth<12||depth>113||protection[k]===255)continue;
       const a=broadY(x-6,z)-broadY(x+6,z),b=broadY(x,z-6)-broadY(x,z+6);
       const grade=smooth(3.1,14.7,hypot(a,b));
       const edge=smooth(1,27,min(i,j,n-1-j,n-1-i));
       const weight=grade*smooth(11,29,depth)*(1-smooth(73,113,depth))*edge*(1-protection[k]/255);
       if(weight<=0)continue;
       const fault=noise(.047*x+29,.045*z+74);
       const column=noise(.128*x-12+.81*fault,.136*z+4-.23*fault);
       const strata=sin(h*.274+1.34*fault+.067*x-.023*z);
       const joint=1-abs(2*noise(.082*x+.007*h,.09*z-122)-1);
       const talus=(1-smooth(9,39,h))*(1.5+3.7*column);
       const displacement=(fault-.48)*9.28+(column-.5)*4.36+strata*2.69-4.83*joint**5+talus;
       escarpment[k]=max(.12,h+weight*displacement)
    }
 }
 carveScarp();
 function regionY(x,z){
    if(x>esc.x&&x<esc.x+esc.span&&z>esc.z&&z<esc.z+esc.span)
       return interpolate(escarpment,esc.n,esc.n,(x-esc.x)*.5,(z-esc.z)*.5);
    return broadY(x,z)
 }

 for(let j=0;j<rows;j++)for(let i=0;i<side;i++){
   const x=i*2+X0,z=j*2+Z0;
   let rise=naturalBase(x,z);
   // East shore: cut a continuous shoulder for the six uphill lanes,
   // leaving the level connection to the older garden road at x = 842.
   if(x>820&&x<1115&&z>-685&&z< -565){
      const beyond=max(0,-z-644,z+573);
      const cap=max(0,.101*(x-846)-1.07)+.017*beyond*beyond;
      rise-=max(0,rise-cap)*smooth(820,840,x)*(1-smooth(1030,1115,x))
   }
   // R31 skirts the old 2 m relief patch west of the runway. Cut its
   // shoulder to the same grade as the regional 8 m field. Otherwise the
   // detailed terrain alone would cover the new outside walking lane.
   if(x>1610&&x<1740&&z>-630&&z< -510){
      rise-=max(0,rise-broadY(x,z))*smooth(0,13,min(x-1610,1740-x,z+630,-510-z))
   }
   if(rise>.001){
    riseTable[i+j*side]=rise;
    for(let u of [x-1,x+1])for(let v of [z-1,z+1])highTiles.add(Math.floor(u/96)*64+Math.floor(v/96))
   }
 }
 function riseAt(x,z){
   const border=max(abs(x)-1618,abs(z+576)-1040);
   if(border>=82)return regionY(x,z);
   const y=interpolate(riseTable,side,rows,(x-X0)/2,(z-Z0)/2);
   return border<=0?y:y+(regionY(x,z)-y)*smooth(0,82,border)
 }
 let townTerrain=null;
 // The west campus occupies a shallow corner of a hillside. Ease the
 // excavation back into the original survey outside the school grounds.
 function apron104(x,z,y){
   // Keep the natural hillside for street and crossing selection. The
   // earthworks pass rebuilds these tiles when the road survey is final.
   if(!townTerrain||x< -2898||x> -2780||z< -1084||z> -981||y<=116.60)return y;
   const edge=max(0,abs(x+2840)-39,abs(z+1032)-33);
   return 116.60+(y-116.60)*smooth(0,15,edge)
 }
 function groundY(x,z){
   let d=-coast(x,z);
   const h=d<0?max(-1.5,.17*d):d<8?d*.169:d<11?1.352+(d-8)*.09:1.622+riseAt(x,z);
   return apron104(x,z,h+(townTerrain?townTerrain.delta(x,z):0))
 }
 const pack=new Uint8Array(W*(H+outer.h)*4);
 let water=0;
 for(let k=0;k<pack.length/4;k++){
   const globe=k>=W*H,j=k-W*H;
   let d=globe?distant[j]:broad[k];
   if(globe&&d>=0&&d<440&&within(outer.x+(j%W)*8,outer.z+Math.floor(j/W)*8,d))water+=64;
   const t=Math.round(clamp(d+95.5,0,511)*128);
   pack[k*4]=t>>8;pack[k*4+1]=t&255;pack[k*4+3]=255
 }
 // Alpha is the bank exposure mask. It is not a measure of salinity.
 // The two navigable inlets use the separate reversible tide survey.
 function estuary(x0,z0,spacing,height,start){
    const xmin=max(0,Math.floor((pearl10.axis[0].x-x0)/spacing)),xmax=min(W-1,Math.ceil((pearl10.axis.at(-1).x-x0)/spacing));
    for(let i=xmin;i<=xmax;i++){
       const x=x0+i*spacing,{n,s}=pearl10.at(x);
       const river=smooth(113,925,x)*(1-smooth(7060,8510,x));
       const lo=max(0,Math.floor((n-118-z0)/spacing)),hi=min(height-1,Math.ceil((s+118-z0)/spacing));
       for(let j=lo;j<=hi;j++){
          const z=z0+j*spacing,bank=max(n-z,z-s);
          pack[4*(start+j*W+i)+3]=Math.round(255*(1-river*(1-smooth(32,118,bank))))
       }
    }
 }
 estuary(X0,Z0,step,H,0);estuary(outer.x,outer.z,outer.step,outer.h,W*H);
 const beachTex=new T.DataTexture(pack,W,H+outer.h);
 beachTex.minFilter=beachTex.magFilter=T.LinearFilter;beachTex.needsUpdate=true;

 // The public inlet keeps its centimetre-scale objects and two-metre
 // terrain survey. Offshore tiles share an index buffer and refine only
 // at walking distance. Tile skirts cover mismatched edge subdivisions.
 function mesh(mat){
   const group=new T.Group();group.name='双莓岛 · 海岸及内陆';scene.add(group);
   const indices=new Map(),tiles=[],spare=new Map();
   function empty(n,reuse){
     if(reuse&&spare.get(n)?.length)return spare.get(n).pop();
     const geo=new T.BufferGeometry(),stride=n+1,K=stride*stride,count=K+4*stride;
     if(!indices.has(n)){
       const a=new Uint16Array(n*(n+4)*6);let at=0;
       function quad(x,y,z,w){a[at++]=x;a[at++]=y;a[at++]=z;a[at++]=z;a[at++]=w;a[at++]=x}
       for(let j=0;j<n;j++)for(let i=0;i<n;i++){
         let u=j*stride+i;
         quad(u+stride+1,u+1,u,u+stride)
       }
       for(let i=0;i<n;i++){
          let v=i+K;
          quad(i,i+1,v+1,v);
          v+=stride;quad(K-1-i,K-2-i,v+1,v);
          v+=stride;quad(K-stride-i*stride,K-stride-(i+1)*stride,v+1,v);
          v+=stride;quad(n+i*stride,n+(i+1)*stride,v+1,v)
       }
       indices.set(n,new T.BufferAttribute(a,1))
     }
     geo.setIndex(indices.get(n));
     for(let k of ['position','normal','color']){
        const data=new T.BufferAttribute(k==='color'?new Uint8Array(count*3):new Float32Array(count*3),3,k==='color');
        if(reuse)data.setUsage(T.DynamicDrawUsage);
        geo.setAttribute(k,data)
     }
     geo.userData.grid=n;return geo
   }
   function generate(x0,z0,t,n,reuse=false){
     const geo=empty(n,reuse),{position:pos,color:rgb,normal:norm}=geo.attributes;
     const stride=n+1,K=stride*stride,s=t/n;
     let lo=1000,hi=-200;
     for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
       let p=i+j*stride,x=x0+s*i,z=z0+s*j,d=-coast(x,z);
       let y=d<0?max(-1.5,.17*d):d<8?d*.169:d<11?1.352+(d-8)*.09:1.622+riseAt(x,z);
       if(townTerrain)y+=townTerrain.delta(x,z);
       y=apron104(x,z,y);
       pos.setXYZ(p,x,y,z);rgb.setXYZ(p,1,clamp((d-7.8)/13.4,0,1),1);
       lo=min(lo,y);hi=max(hi,y)
     }
     const skirt=t===96&&n===48?4.26:max(.18,min(17,s*1.01));
     function seam(p,a){
       pos.setXYZ(p,pos.getX(a),pos.getY(a)-skirt,pos.getZ(a));
       rgb.setXYZ(p,1,rgb.getY(a),1);
       norm.setXYZ(p,0,1,0)
     }
     for(let i=0;i<=n;i++){
       seam(K+i,i);seam(K+stride+i,K-1-i);
       seam(K+2*stride+i,K-stride-i*stride);seam(K+3*stride+i,n+i*stride)
     }
     for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
       const p=i+j*stride;
       const x=pos.getX(p),z=pos.getZ(p);
       const a=i&&i<n?(pos.getY(p-1)-pos.getY(p+1))/(s*2):(groundY(x-4,z)-groundY(x+4,z))*.125;
       const b=j&&j<n?(pos.getY(p-stride)-pos.getY(p+stride))/(s*2):(groundY(x,z-4)-groundY(x,z+4))*.125;
       const inv=1/sqrt(1+a*a+b*b);
       norm.setXYZ(p,a*inv,inv,b*inv)
     }
     // Keep the actual extended bounds including the seam below the tile.
     if(!geo.boundingBox)geo.boundingBox=new T.Box3();
     geo.boundingBox.min.set(x0,lo-skirt,z0);
     geo.boundingBox.max.set(x0+t,hi,z0+t);
     if(!geo.boundingSphere)geo.boundingSphere=new T.Sphere();
     geo.boundingSphere.center.set(x0+t/2,(hi+lo)*.5,z0+t/2);
     geo.boundingSphere.radius=hypot(t*.707107,(hi-lo)*.5+17);
     if(reuse){pos.needsUpdate=rgb.needsUpdate=norm.needsUpdate=true}
     return geo
   }
   function tile(i,j,core){
      const t=core?96:288,x=i*t,z=j*t,d=coast(x+t/2,z+t/2);
      if(d>t*.7072+9)return;
      const sandy=abs(d)<t*.78+19;
      const close=core&&x>=-288&&x<288&&z>=-192&&z<192;
      const steep=core&&highTiles.has(i*64+j);
      const n=core?(close?80:steep||sandy?48:8):sandy?18:12;
      const g=generate(x,z,t,n);
      const land=new T.Mesh(g,mat);land.receiveShadow=true;
      land.name=(core?'岸线 ':'群岛 ')+i+'/'+j;group.add(land);
      const h=g.boundingSphere.center.y;
      const scarp=!core&&x>=esc.x&&x<esc.x+esc.span&&z>=esc.z&&z<esc.z+esc.span;
      const entry={x:x+t/2,h,z:z+t/2,a:x,b:z,t,n,core,sandy,scarp,land,g,low:null};
      if(core&&n>16)entry.low=generate(x,z,96,n===80?16:12);
      tiles.push(entry)
   }
   for(let j=-18;j<6;j++)for(let i=-18;i<18;i++)tile(i,j,true);
   for(let j=-31;j<11;j++)for(let i=-30;i<30;i++){
      if(j>=-6&&j<2&&i>=-6&&i<6)continue;
      tile(i,j,false)
   }
   let lastX=-1e5,lastY=-1e5,lastZ=-1e5,dirty=true;
   const waiting=[];
   function recycle(t){
      const prev=t.land.geometry;
      if(prev===t.low||prev===t.g)return;
      const n=prev.userData.grid;
      if(!spare.has(n))spare.set(n,[]);
      spare.get(n).push(prev)
   }
   function update(camera,quality,all){
      const {x,y,z}=camera.position;
      if(!all&&!dirty&&abs(lastX-x)+abs(lastZ-z)+abs(lastY-y)<11)return;
      lastX=x;lastY=y;lastZ=z;dirty=false;waiting.length=0;
      const limit=y>980?1e9:Math.min(6600,4130+max(0,y-312)*4.3);
      for(let j=0;j<tiles.length;j++){
         const e=tiles[j],land=e.land;
         const range=(e.x-x)**2+(e.z-z)**2+(e.h-y)**2;
         land.visible=range<limit*limit;
         if(e.core){
            land.geometry=e.low&&range>(quality===0?301:564)**2?e.low:e.g;
            continue
         }
         const near=range<((land.geometry===e.g?658:738)+(e.scarp?272:0))**2;
         const fine=near&&e.sandy&&range<(land.geometry.userData.grid===72?442:390)**2;
         const close=e.scarp&&range<(quality===0?277:quality===1?555:738)**2;
         const wanted=close?144:e.graded?72:fine||e.scarp&&near?72:near?36:e.n;
         if(wanted===land.geometry.userData.grid)continue;
         if(!near){
           recycle(e);land.geometry=e.g;continue
         }
         e.distance=range;e.wanted=wanted;waiting.push(e)
      }
      if(!waiting.length)return;
      waiting.sort((a,b)=>a.distance-b.distance);
      const then=performance.now();
      for(let i=0;i<waiting.length;i++){
        const q=waiting[i];
        if(!all&&i&&performance.now()-then>1.25&&q.distance>220**2){dirty=true;break}
        recycle(q);
        q.land.geometry=generate(q.a,q.b,q.t,q.wanted,true)
      }
   }
   // Use the final oblique view including its exact clipping planes.
   // A shallow tile has far less height than width. A box is much
   // tighter here than a sphere as wide as the 288 m tile.
   const reflectedFrustum=new T.Frustum(),clipView=new T.Matrix4();
   group.userData.reflection=(camera,waterY,omit)=>{
      reflectedFrustum.setFromProjectionMatrix(clipView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      for(const e of tiles){
         const o=e.land;if(!o.visible)continue;
         const b=o.geometry.boundingBox;
         if(b&&(b.max.y<waterY||!reflectedFrustum.intersectsBox(b))){
            omit.push(o);o.visible=false;
         }
      }
   };
   // City plans depend on the natural survey, then reshape just the
   // affected tiles before the first draw. Every edge uses the same
   // four-metre knots as the collision sampler, even in aerial view.
   group.userData.earthworks=table=>{
      townTerrain=table;
      for(const e of tiles){
         if(!table.contains(e.x,e.z))continue;
         const t=e.t,count=t/4;
         if(e.g.userData.grid===count)e.g=generate(e.a,e.b,t,count,e.g);
         else {e.g.dispose();e.g=generate(e.a,e.b,t,count)}
         if(e.low){e.low.dispose();e.low=null}
         e.n=count;e.land.geometry=e.g;e.graded=true;e.h=e.g.boundingSphere.center.y
      }
   };
   group.userData.stream=update;
   if(typeof detailCallbacks!=='undefined')detailCallbacks.push(update);
   return group
 }
 return {star10,pearl10,rings:rocks,landCount,coast,groundY,riseAt,bounds,beachTex,mesh,rx,rz,cx,cz,
         islands:isletBounds,towns:districts,civicPad,outer,chart:{x:X0,z:Z0,w:W,h:H,step,limits},dry,water,area:dry+water}
}
