// 云瀑主峰. World-space metres, north = −Z. The sea escarpment, low saddle,
// interior plunge pool, railway and both long traverses share one sampled surface.
const Massif=(()=>{
 const {lerp:L,smooth:S,noise:N,hash,draw,group}=R8;
 const root=group('草莓岛 · 云瀑主峰');
 const range={x0:-1534,x1:-146,z0:-1656,z1:-58};
 const {x0,x1,z0,z1}=range,cell=2;
 const width=(x1-x0)/cell+1,rows=(z1-z0)/cell+1,size=width*rows;
 // Retain the actual surveyed floor until the terrain batches are built.
 // Both samples round to the same float before subtraction.
 let base10=new Float32Array(size);
 const tops=new Float32Array(size),grade=new Float32Array(size).fill(-100);
 const corridor=new Float32Array(size).fill(999);
 const trailBed=new Float32Array(size).fill(-100);
 const trailDist=new Float32Array(size).fill(999);
 const envelope=new Float32Array(size).fill(-100);
 const contains=(x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
 let salt=38092447;
 const rnd=(a=0,b=1)=>a+(b-a)*((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296);
 const between=(a,b,c)=>abs(a-b)<c;
 const points={};
 function point(id,title,x,y,z,yaw,pitch,desc){
   points[id]={id,title,x,y,z,yaw,pitch,desc}
 }
 point('crestGate','岚谷山门',-247,2,-525,-.312,.053,'登观景列车，或沿林间步道去银涧瀑潭。');
 point('mistLake','银涧瀑潭',-427,101,-596,-1.135,.563,'内陆一侧的飞瀑从 364 米处跌入山谷，落差约 264 米。在栈桥上驻足拍照。');
 point('crestTop','云瀑主峰',-670,540,-710,-1.576,-.063,'海拔 540 米。沿北侧探源石径俯瞰银涧山湖，向西可去听涛悬廊，也可借上升气流滑翔。');
 point('cliffWalk','听涛悬廊',-1361,148,-748,-1.566,-.234,'从西崖玻璃步道看海，用望远镜寻找鲸群。');
 point('slopeTrail','照林步道',-417,126,-790,1.327,-.104,'沿东坡走一段林间小径，在路标旁辨认山里的动植物。');
 const C=.915,D=sqrt(1-C*C);
 const local=(x,z)=>[(x+670)*C+(z+710)*D,-(x+670)*D+(z+710)*C];
 const spot=(s,k=0,y=0)=>new V(-670+s*C-k*D,y,-710+s*D+k*C);
 const bends=s=>3.31*sin((s-147)*.047)+1.31*sin((s-147)*.087);
 const lakeY=100.276;
 const terrainWater=(s,k)=>hypot((s-215)/61.2,(k-1.1)/38.4);
 const SILL=147.3,ledgeY=196.718;
 const brook=s=>364.077+28.336*(1-S(62,108,s))+18.348*(1-S(94,111,s))+7.421*(1-S(111,139,s));
 const streamCentre=s=>(bends(s)+7.127*sin(.091*s-.6)*(1-S(95,132,s)))*(1.-S(136,145,s));

 // The cold ravine is cut in the same longitudinal frame used by the
 // water mesh. Each bank has independent shelves, incursions and gravel.
 function streamBank10(s,side){
    const different=side<0?43.68:104.31;
    const pool=(c,w)=>Math.exp(-(((s-c)/w)**2));
    const width=5.27+3.64*S(72,131,s)+pool(68,7.1)*1.23-pool(82,5)*1.284+
       pool(95,5.161)*1.015-pool(103,4.613)*.717+pool(118,7.83)*1.608;
    const dent=2.661*(N(s*.101,different)-.5)+1.497*(N(s*.247,different-17)-.5)+
      .823*(N(s*.574,different+3)-.5)+.924*sin(s*.169+side*1.721);
    const runoff=min(11.843,max(3.49,width+dent));
    return L(runoff,side>0?13.11:13.226,S(126.81,141.316,s))
 }
 const riverRocks10=(()=>{
    const list=[];
    let seed=281071;
    const rand=(a,b)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const stone=(s,k,r,bank=false)=>{
       const a=r*rand(1.47,2.238),b=r*rand(1.279,2.381),c=r*rand(1.486,2.374);
       const angle=-Math.atan2(D,C)+rand(-.83,.83);
       const p=spot(s,k),h=brook(s);
       const y=h-b*rand(bank?-.057:.152,bank?.175:.378);
       const key=(r>1.118&&bank&&rand(0,1)>.72?'bank0':'stone'+Math.floor(rand(0,5.999)));
       const o={s,k,x:p.x,z:p.z,y,a,b,c,rx:a*.528,ry:b*.544,rz:c*.537,r,angle,key,
         shade:rand(.493,.833),bank};
       list.push(o);return o
    };
    for(let side of [-1,1]){
       let s=56.58;
       while(s<144.335){
          const step=rand(1.672,5.337),half=streamBank10(s,side);
          const u=N(s*.062,side*69.331);
          if(u>.187){
            const n=u>.491?3:1;
            for(let k=0;k<n;k++){
               const q=s+rand(-.87,.87),edge=streamBank10(q,side);
               const r=k===0?rand(.637,1.954):rand(.194,.77);
               stone(q,streamCentre(q)+side*(edge+rand(-.739,.916)),r,true)
            }
          }
          s+=step
       }
    }
    for(let [s,u,r] of [[65,.47,1.382],[72,-.54,.835],[79.32,.49,1.28],[83.41,.17,.662],
       [88.32,-.477,1.151],[90.11,-.269,.897],[96.624,.59,1.587],[99.33,-.218,.683],
       [104.71,-.52,1.43],[109.93,.392,.964],[114.79,-.431,1.754],[115.38,-.203,.852],
       [118.147,.52,1.176],[124.73,.617,.94],[129.27,-.466,1.328],[136.581,.536,.971],[139.632,-.711,1.243]]){
       const side=Math.sign(u),k=streamCentre(s)+u*streamBank10(s,side);
       stone(s,k,r);
       if(r>1.192)for(let i=0;i<3;i++)stone(s+rand(.652,2.561),k+rand(-1.36,1.24),rand(.341,.768))
    }
    return list
 })();

 const breakline=k=>SILL-.834+2.9*(N(k*.083,.493)-.547)+1.44*sin(k*.41);
 // Erosion cut a rounded notch through the central basalt buttress.
 // Keep the spill crest gently scalloped but avoid sharp projections
 // when seen from the pool below, almost parallel to the wet floor.
 const throatA=6.306,throatB=14.267;
 const lowerLip=k=>169.631+.087*k+.321*sin(k*.618)+.241*cos(1.148*k-.424)
       +.598*(N(k*.181,.73)-.5);
 const benchWeight=k=>S(-.813,2.48,k)*(1-S(22.15,35.751,k));
 function smoothMax(a,b,d){
   const f=max(0,d-abs(a-b));return max(a,b)+f*f/(4*d)
 }
 function rectangular(x,z,left,right,north,south,pad){
   return 1-S(0,pad,max(0,left-x,x-right,north-z,z-south))
 }
 function route(rows,ride=false,square=false){
   const curve=new T.CatmullRomCurve3(rows.map(a=>new V(...a)),false,'centripetal');curve.arcLengthDivisions=1440;
   curve.updateArcLengths();
   const length=curve.getLength();
   const at=(d,shift=0,h=0)=>{
     let p=curve.getPointAt(clamp(d/length,0,1));
     if(ride){
       p.y=clamp(p.y,rows[0][1],rows[rows.length-1][1]);
       p.y=L(rows[0][1],p.y,S(13,22,d));
       p.y=L(rows[rows.length-1][1],p.y,S(13,22,length-d));
       // Enter the platform square so the overhang cannot scrape its rail.
       const end=rows[rows.length-1];
       if(square)p.z=L(end[2],p.z,S(13.68,24.91,length-d))
     }
     if(shift!==0){const a=heading(d);p.x+=cos(a)*shift;p.z+=sin(a)*shift}
     p.y+=h;return p
   };
   const heading=d=>{let a=at(d-.618),b=at(d+.618);return Math.atan2(b.x-a.x,a.z-b.z)};
   return {length,at,heading,curve}
 }
 const valleyLine=[
  [-247,2,-531],[-264,2,-531],[-285,10,-529],[-317,32,-521],
  [-354,61,-525],[-390,94,-551],[-405,101,-554],[-420,101,-554]
 ];
 const railA=route(valleyLine,true,true);
 // A longer constant-grade run on the exposed face keeps the levelling
 // cradle below its travel limit. The top and bottom retain level tracks.
 const railB=route([
  [-420,101,-554],[-437,101,-554],[-460,124,-551],[-504,181,-548],
  [-554,251,-555],[-605,326,-564],[-643,385,-578],[-678,453,-608],[-685,485,-631],
  [-676,514,-652],[-659,536,-669],[-657,540,-680],[-657,540,-695]
 ],true);
 const trail=route([
  [-417,126,-790],[-402,126,-790],[-390,124,-796],[-376,120,-798],[-367,115,-786],
  [-374,108,-763],[-387,104,-746],[-397,103,-732],[-386,96,-716],
  [-374,91,-701],[-376,91,-684],[-396,98,-676],[-410,102,-660],
  [-416,104,-641],[-406,103,-620],[-420,101,-600],[-427,101,-596]
 ]);
 const ascent=route([
  [-235,1.686,-525],[-237,1.674,-560],[-244,4,-598],[-259,18,-641],
  [-271,27,-670],[-296,33,-691],[-327,39,-705],[-340,47,-721],[-348,59,-748],
  [-337,65,-787],[-341,81,-822],[-363,94,-839],[-386,107,-836],
  [-410,123,-819],[-417,126,-804],[-417,126,-790]
 ]);
 // Retain the original survey chainage (including the west spur junction)
 // and XZ alignment. Grade the walk separately from the surrounding rock.
 const surveyRim=route([
  [-674,399.931,-719],[-689,399.36,-729],[-708,387,-747],[-724,372,-767],[-749,354,-772],
  [-776,340,-765],[-798,328,-756],[-798,315,-734],[-812,304,-715],
  [-840,293,-709],[-867,279,-711],[-887,266.772,-697],[-902,249.613,-672],
  [-920,234.767,-657],[-936,222.247,-674],[-946,213,-702],[-954,206,-725],[-969,199,-758],
  [-981,189.214,-774],[-1008,187,-756],[-1043,198,-761],[-1078,213,-792],[-1108,214,-827],
  [-1153,202,-834],[-1186,201,-822],[-1214,207,-794],[-1266,191,-788],[-1301,172,-804],
  [-1320,162.211,-786],[-1332,153.081,-761],[-1358,147.874,-748]
 ]);
 // The slope budget in traverseGround applies over a run of many steps.
 // Ease into each pitch with a cubic Hermite curve, then remeasure the
 // actual distance in 3D for the map, the hike and the distance markers.
 const rim=(()=>{
   const keys=[[0,539.931,0],[16,539.36,-.104],[52,520.8,-.593],
      [300,372.1,-.59],[408,308.4,-.58],[502,251.7,-.609],
      [553,228.3,0],[630,253.2,.141],[664,254.6,-.061],
      [743,235.7,.003],[797,237.3,-.071],[880,188.9,-.592],
      [945,158.1,-.315],[surveyRim.length,147.874,-.106]];
   const at=(d,w=0,h=0)=>{
     const p=surveyRim.at(d,w);
     d=clamp(d,0,surveyRim.length);
     let i=1;
     while(i<keys.length-1&&d>keys[i][0])i++;
     const [a,y,u]=keys[i-1],[b,z,v]=keys[i],t=(d-a)/(b-a);
     const tread=L(y,z,t*t*(3-2*t))+(b-a)*t*(1-t)*(u*(1-t)-v*t);
     p.y=L(tread,p.y,S(917,939,d))+h;
     return p
   };
   const n=1984,chain=new Float64Array(n+1),step=surveyRim.length/n;
   let prev=at(0);
   for(let i=1;i<=n;i++){
     const p=at(step*i);chain[i]=chain[i-1]+p.distanceTo(prev);prev=p
   }
   function station(d){
     let a=0,b=n;
     while(b-a>1){const mid=(a+b)>>1;if(chain[mid]>d)b=mid;else a=mid}
     return step*(a+clamp((d-chain[a])/(chain[b]-chain[a]),0,1))
   }
   return {at,length:surveyRim.length,heading:surveyRim.heading,
     walk:{length:chain[n],at:(d,w,h)=>at(station(d),w,h),heading:d=>surveyRim.heading(station(d))}}
 })();
 const lakePath=route([[-420,100.89,-560],[-420,100.89,-568],[-431,100.89,-578],[-427,100.89,-596]]);
 const rails=[railA,railB],paths=[trail,ascent,rim.walk,lakePath];
 // Project the closest point on each route to every sample in its band. The
 // interpolation includes Y, so a steep railway span doesn't impose terraces.
 function mark(row,r,nearest,value){
  const n=Math.ceil(row.length/1.05);let u=row.at(0);
  for(let l=1;l<=n;l++){
    const v=row.at(l*row.length/n),dx=v.x-u.x,dz=v.z-u.z,inv=1/max(.001,dx*dx+dz*dz);
    let xA=max(0,Math.floor((u.x-x0-r)*.5)),xB=min(width-1,Math.ceil((u.x-x0+r)*.5));
    let zA=max(0,Math.floor((u.z-z0-r)*.5)),zB=min(rows-1,Math.ceil((u.z-z0+r)*.5));
    for(let j=zA;j<=zB;j++)for(let i=xA;i<=xB;i++){
     let x=x0+cell*i-u.x,z=z0+cell*j-u.z;
     let a=clamp((x*dx+z*dz)*inv,0,1),d2=(x-a*dx)**2+(z-a*dz)**2;
     let at=j*width+i;
     if(d2<nearest[at]*nearest[at]){
       nearest[at]=sqrt(d2);value[at]=L(u.y,v.y,a)
     }
    }
    u=v
  }
 }
 for(let r of paths)mark(r,21,trailDist,trailBed);
 // Closed lava dome and radial buttresses. The west and north profiles keep
 // their shoulders near the sea; their sheltered counterparts erode further.
 const lobes=[
   [-733,-964,298,312,337,.48,1.56],
   [-508,-997,291,276,286,.53,1.453],
   [-611,-1147,254,208,152,.58,1.57],
   [-466,-1116,197,143,157,.31,1.376],
   [-859,-847,272,226,246,.72,1.41],
   [-961,-752,202,139,235,.78,1.67],
   [-837,-517,298,291,302,.57,1.343],
   [-724,-328,222,217,181,.351,1.427],
   [-495,-420,153,245,219,.21,1.41],
   [-662,-352,165,306,220,.18,1.31],
   [-579,-926,213,234,271,.43,1.219],
   [-460,-762,148,173,193,.393,1.54],
   [-477,-397,114,236,232,.279,1.59],
   [-457,-997,111,132,212,.482,1.72],
   // Interlocking spurs run down to the sea and out along the calyx.
   [-1123,-797,215,272,206,.72,1.43],[-1255,-767,185,217,198,.774,1.312],
   [-1162,-635,198,209,266,.74,1.256],[-969,-485,232,295,236,.533,1.384],
   [-1176,-432,191,184,219,.66,1.56],[-1023,-281,136,272,206,.58,1.434],
   [-790,-275,164,292,254,.581,1.469],[-763,-147,99,279,148,.34,1.523],
   [-568,-170,72,181,142,.56,1.68],[-478,-215,88,99,129,.59,1.55],
   [-374,-234,114,132,140,.54,1.37],[-993,-1034,218,344,242,.67,1.38],
   [-1312,-904,143,190,151,.6,1.44],[-839,-1259,157,262,218,.68,1.385],
   [-811,-1451,121,101,178,.51,1.689],[-578,-1325,141,190,206,.647,1.57],
   [-1287,-1073,71,241,82,.63,1.68],[-1211,-1264,99,203,191,.45,1.329],
   [-322,-1107,161,203,236,.53,1.4],[-305,-923,114,113,228,.411,1.352]
 ];
 function relief(x,z,i,original=false){
   let b=groundY(x,z);base10[i]=b;
   if(b<1.616||x> -150||z> -59)return b;
   if(x> -180&&z< -158)return b;
   const e=min(x-x0,x1-x,z-z0,z1-z);
   const lc=-coast(x,z);
   const first=N(x*.00521,z*.00542),second=N(x*.01291,z*.01237);
   const rib=N(x*.03962,z*.0322),chip=N(x*.1133,z*.0793),edge=N(x*.252,z*.257);
   const X=x+41*(first-.46)+16*(second-.5)+3.9*(rib-.5);
   const Z=z+35*(N(x*.00918+47,z*.00532)-.5)+10*(second-.427)+4*(chip-.5);
   const vx=(X+670)/(X< -670?705:523),vz=(Z+710)/(Z> -710?609:655);
   const radius=sqrt(vx*vx+vz*vz),heading=Math.atan2(vz,vx);
   const exposure=1-S(-.69,.47,vx+vz*.49);
   const ridgeA=1-abs(2*(first-.5)),ridgeB=1-abs(2*(second-.5)),ridgeC=1-abs(2*(rib-.5));
   const drainage=sin(heading*8.+5.9*first+1.073*second+radius*3.67)+.63*sin(heading*15.+2.14*first+radius*7.492);
   let score=409.87*pow(max(0,1-pow(radius,1.137+exposure*.253)),1.453-.318*exposure);
   score+=drainage*14.27*S(.041,.28,radius)*S(1.25,.68,radius);
   for(let l=0;l<lobes.length;l++){
     const [u,v,high,w,d,lean,shape]=lobes[l];
     let a=(X-u)/w,c=(Z-v)/d;
     let g=sqrt(a*a+c*c);
     if(g<1){let f=high*pow(1.-pow(g,shape),1.37-.397*lean);score=smoothMax(score,f,min(22.15,.427*f+.005))}
   }
   const ridge10=Cordillera10.at(x,z);
   if(ridge10>0)score=smoothMax(score,ridge10,min(18.9,ridge10*.263));
   const texture=29.471*(ridgeA-.643)+17.421*(ridgeB-.625)+7.648*(ridgeC-.645)+3.24*(chip-.5)+1.727*(edge-.5);
   score+=texture*S(3,36,score)*(.693+.419*exposure);
   // Irregular basalt scarps under the western cap. A bench just inland of
   // this edge carries the transparent perch spanning the drop.
   const westReach=S(-623,-733,z)*S(-969,-778,z);
   const limit=-1377+21*(second-.4)+11*(rib-.5);
   const westRock=(1.527+S(limit-35,limit+25,x)*148.436)*S(-1419,-1382,x)*S(-1218,-1315,x);
   score=max(score,westReach*westRock);
   // Wave-notched ribs under the windward rim. Vary the slope break with
   // elevation as well as distance to shore, keeping the walkable base open.
   if(x< -922||z< -1046){
     const impact=max(S(-922,-1088,x),S(-1046,-1191,z));
     const seep=N((z*.0691+x*.0158)+first*.83,score*.0087+second*.38);
     const vein=N(z*.155+first*.617,x*.051+score*.0288);
     score+=S(5,56,score)*impact*(29.83*(seep-.49)+12.694*(vein-.482)+3.31*sin(.278*score+.109*z+2.473*first))
   }
   score+=S(7,89,score)*(.714*sin(score*.399+first*7)+.303*sin(score*.817+second*4));
   if(score>360)score=360+38.427*(1.-Math.exp(-(score-360)/34.2));
   let longitudinal=(x+670)*C+(z+710)*D,transverse=-(x+670)*D+(z+710)*C;
   const saddleA=(transverse+168+20*(second-.461))/64;
   const saddleB=(transverse-158+20*(first-.518))/57;
   const pass=S(-366,-63,longitudinal)*S(329,136,longitudinal);
   score-=pass*(43.73*Math.exp(-saddleA*saddleA)+44.675*Math.exp(-saddleB*saddleB));
   const lower=N(x*.02191+first*1.92,z*.0232+second*.98);
   const runs=1.-abs(2*lower-1);
   const watershed=S(33,190,score)*(1.-S(335,408,score));
   score+=watershed*((runs-.631)*22.438+(chip-.641)*4.39+(.834*sin(1.3*first+z*.079)+1.267*sin(x*.147+second*3.8))*1.415);
   const waveCut=8.48+12.63*first+7.18*second+2.6*rib;
   const taper=86+65*first+55*S(-1145,-660,x);
   const cliffFront=S(-1231,-1355,x)*S(-925,-817,z)*S(-608,-696,z);
   const headland=S(waveCut*.234,L(taper,waveCut+22.636+19.18*second,cliffFront),lc);
   let y=L(b,min(398.686,max(b,score)),headland*S(3.72,45.879+25.976*rib,e));
   // Wind-sheltered slopes grade out at the actual spa terraces. A
   // distance cap and an eroded shoulder break up the line of excavation.
   if(x> -611&&z> -531){
     const dx=max(-331-x,0,x+168),dz=max(-377-z,0,z+232);
     const r=sqrt(dx*dx+dz*dz);
     const noise10=(second-.5)*.324+(first-.5)*.46+(chip-.5)*.056;
     const slope=(.727+.627*S(-426,-231,z)+noise10);
     const ramp=r*slope*S(0,32,r);
     y=min(y,b+ramp);
   }
   if(x> -695&&z> -398){
     const dx=max(-438-x,0,x+241),dz=max(-149-z,0,z-1);
     const r=hypot(dx,dz);
     const cavern=(1.061+.53*(first-.52)+.39*(second-.5)+.088*(chip-.24))*r;
     y=min(y,b+cavern*S(0,21,r)+11.153*S(0,9,r)*S(126,37,r));
   }
   if(x>-282&&z>-600)y=L(y,b,rectangular(x,z,-268,-170,-536,-513,21));
   // Raise the broad shoulders first, before cutting the gorge and grading
   // the rail and footpaths. Both ends of each blend have zero derivative.
   // Leave the southern foot, west headland and original Cloudfall intact.
   if(!original&&y>105&&x>-1320&&z< -250){
     const h=S(105,400,y),r=hypot(x+670,z+710);
     const shoulder=.62*S(122,238,y)*S(445,186,r);
     y+=140*(h+(1-h)*shoulder)*S(-1320,-1160,x)*S(-250,-456,z)
   }
   if(x>-702&&x< -308&&z>-780&&z< -454){
     let sx=(x+670)*C+(z+710)*D,dx=-(x+670)*D+(z+710)*C;
     let k=dx-streamCentre(sx),wind=abs(k);
     // The upper stream, vertical chute and catchment are one valley.
     const lip=breakline(dx);
     const head=brook(sx)-(original?96:0);
     const cap=sx<lip?head+.166*sin(.167*sx):L(head-1.767,94.441,S(lip-.51,lip+7.83,sx));
     let crease=L(12.314,26.33,S(89,182,sx));
     let blend=(1-S(crease,crease+21.516+11.*second,wind))*S(37,57,sx)*S(291,251,sx);
     if(sx>lip+9.77)blend*=S(286,256,sx);

     const margin=sx<lip+8.5?streamBank10(sx,k<0?-1:1):13.175;
     const rim=wind-margin;
     const shallow=S(-4.973,-.1,rim);
     const depth=1.153+.467*first+.373*N(sx*.071,k*.257);
     const riverbed=cap-depth+.207*(chip-.44)+.596*shallow;
     const toes=cap+.444+(1.029*chip+.897*rib)*S(-1.8,2.781,rim);
     let localBed=L(riverbed,toes,S(-1.773,1.944,rim));
     // The outward sloping shelf is rocky at the cut and covered in
     // shrubs further up. The brink stays below the flow all the way out.
     localBed+=S(1.7,9.34,rim)*(2.71*first+2.12*rib+.887*chip);
     if(sx>lip-2.342&&sx<=lip&&wind<margin-.726) localBed=min(localBed,cap-.647)

     localBed+=1.373*S(122,141,sx)*S(-2.165,.711,rim);
     let bank=S(lip+10,lip+26,sx);
     let canyon=L(localBed,cap,bank);
     y=L(y,canyon,blend);
     const pond=terrainWater(sx,dx);
     const bottom=lakeY-2.517+.138*(chip-.64);
     let shoal=L(bottom,100.78+.46*rib,S(.759,1.014,pond));
     // Meet the plunge face at the back of the pool. Elsewhere feather the
     // banks into natural ground, including a dry access point on the east.
     const room=S(150,162,sx)*S(1.646,1.07,pond);
     y=L(y,shoal,room);
     // One stream is caught on a hard basalt bench halfway down the face.
     // It turns, pools briefly, then spills diagonally into the main basin.
     const apron=lowerLip(dx);
     if(sx>144.21&&sx<apron+13.72&&dx>-2&&dx<37){
        const gate=S(164.26,170.38,sx);
        const span=min(dx-1.63,19.101-dx)-gate*2.15;
        const bankRise=1-S(-1.26,2.784,span);
        const trough=ledgeY-1.54+.341*(chip-.5);
        const shelf=trough+bankRise*(2.21+.61*sin(dx*1.091)+.81*rib);
        const buttress=S(-1.22,3.98,4.66-span);
        const fore=apron-.37+buttress*(2.19+1.43*cos(.52*dx)+.53*chip);
        const ramp=S(fore,fore+L(8.64,12.71,buttress),sx);
        const lipHeight=L(shelf,96.814,ramp);
        y=max(y,L(94.441,lipHeight,benchWeight(dx)*S(144.21,151.7,sx)))
     }
     // Erode staggered courses into the two bowl walls. Warp the actual
     // ground, keeping the rail bed, the lake edge and the water axes fixed.
     if(!original&&sx>143&&sx<258&&abs(dx)>29&&abs(dx)<84&&y>102&&y<374){
       const reach=S(143,164,sx)*S(258,227,sx)*S(29,38,abs(dx))*S(84,66,abs(dx))*
          S(102,139,y)*S(374,323,y)*S(7,18,trailDist[i])*S(8,22,corridor[i]);
       const joint=N(sx*.064+.146*rib,dx*.041+chip*.071);
       const chute=N(sx*.094,dx*.019+.00092*y);
       const shoulder=18.4*(joint-.52)+38.38*(chute-.48)+6.87*(chip-.47);
       const bench=y+shoulder+7.28*sin(sx*.191+dx*.074)+4.29*sin(sx*.337-dx*.071+rib);
       const shear=13.53*sin(.068*sx+.049*dx)+9.9*joint+5.6*chip;
       const f=(bench+shear)/34.417,edge=f-Math.floor(f);
       const courses=bench+34.417*(S(.163,.837,edge)-edge);
       y=L(y,max(lakeY+1.113,courses),reach)
     }
   }
   // Individual trail and rail benches. A narrow cut suffices for each; there
   // is no global height flattening. Surface orientation follows the contour.
   if(trailDist[i]<18.19){
     let d=trailDist[i];
     const h=trailBed[i]-.117-.199*S(1.44,3.69,d);
     y=L(h,y,S(3.157,17.96,d))
   }
   if(corridor[i]<26){
     const h=grade[i]-.619;
     let target=min(y,h);
     y=L(target,y,S(4.967,24.176,corridor[i]))
   }
   // Landing fills stop short of the passenger platforms so the sleeper
   // beds remain visible underneath the rails.
   const pads=[
    [-247,-526,42,21,1.622,17],
    [-420,-557,38,17,100.665,14],
    [-427,-596,21,16,100.745,9],
    [-417,-790,24,21,125.684,14],
    [-1361,-748,24,19,147.738,14],
    [-670,-710,42,48,539.708,23]
   ];
   for(let [cx,cz,w,d,level,flank] of pads){
     if(abs(cx-x)>w*.5+flank+2||abs(cz-z)>d*.5+flank+2)continue;
     const sx=abs(x-cx)/(w*.5),sz=abs(z-cz)/(d*.5),q=pow(sx**3+sz**3,1/3);
     const edge=1+2*flank/max(w,d);
     let a=1-S(.928,edge,q+.044*(first-.38));
     if(level===1.622)a=max(a,rectangular(x,z,cx-w*.5,cx+w*.5,cz-d*.5,cz+d*.5,flank*.542));
     y=L(y,level,a)
   }
   if(trailDist[i]<6.132){
     const d=trailDist[i];
     let road=trailBed[i]-.098;
     if(trailBed[i]<2.1)road=max(1.667,road);
     y=L(road,y,S(2.78,6.112,d))
   }
   let cliff=1-S(8,24,abs(z+748));
   if(cliff>0&&x< -1372)y=L(y,min(y,L(4.83,147.213,S(-1392,-1372,x))),cliff);
   if(corridor[i]<6.713)y=L(min(y,grade[i]-.611),y,S(3.286,6.713,corridor[i]));
   if(x>-340&&z>-386&&z<-223)y=L(y,b,rectangular(x,z,-329,-178,-375,-234,8));
   if(x> -469&&z> -221)y=L(y,b,rectangular(x,z,-438,-241,-149,-5,5));
   if(x> -304&&z< -221)y=L(y,b,rectangular(x,z,-204,-133,-560,-218,18));
   // The upper part of the original climbing circuit is excavated in
   // the same shoulder. Feather through the edge without filling its tunnel.
   if(z> -148&&x> -236){
     const dx=max(0,Ridge.xStart-x),dz=max(0,Ridge.zStart-z);
     if(!dx&&!dz&&x>Ridge.xStart+4.6&&z>Ridge.zStart+4.6)return b;
     const rx=clamp(x,Ridge.xStart+.314,-96);
     const rz=clamp(z,Ridge.zStart+.314,-47);
     const prev=Ridge.height(rx,rz);
     y=L(max(b,prev-.12),y,S(.41,20.61,hypot(dx,dz)))
   }
   // Graded valleys on the hotel side and a short dry path to the bay.
   if(x> -271&&z>-245)y=L(y,b,rectangular(x,z,-226,-147,-255,-191,27));
   // Keep an unbroken bedrock ridge between the last two passes. The
   // protected areas are the actual rear lines of the properties. Offset
   // benches let stone ribs reach the glen on either side of the buildings.
   if(x> -512&&z> -362&&ridge10>0){
      const tephra=(rib-.52)*7.133+(chip-.47)*2.222+sin(.096*x+.13*z+first)*2.431;
      const seaward=S(-372,-276,x);
      const retail=hypot(max(-423-x,0,x+244.372),max(-147.09+7.61*seaward-z,0));
      const garden=hypot(max(-331-x,0,x+170),max(0,z+232));
      const roadCut=hypot(max(0,-214-x),max(0,z+190));
      const shelter=min(S(0,38.414,retail+tephra*S(0,21,retail)),S(0,46,garden),
         S(0,38.24,roadCut),S(-122,-172,x)*S(4,27,lc));
      const inside=hypot(max(0,Ridge.xStart-x),max(0,Ridge.zStart-z));
      const c=(.901+.093*first+.03*cos(x*.112+z*.017));
      const bulge=shelter*(ridge10*c+tephra*1.25)*S(-510,-432,x)*S(-357,-218,z);
      const s=S(.09,4.816,inside);
      if(s>0&&bulge>1)y=smoothMax(y,bulge*s,4.3*s*S(1,12,bulge));
      if(z<-128.8&&z> -135.21&&x> -210&&x< -150){
         const prev=Ridge.height(x,-128.67);
         y=L(max(b,prev-.155),y,S(-128.73,-135.21,z))
      }
   }
   return L(b,clamp(y,b,539.751),S(1.13,18,e)*S(-59,-125,z))
 }
 // At the toe of the gorge the trail cuts, bridge approaches and water
 // blends can lower a tall rock to under 105 m. Freeze the *finished*
 // low banks there. Reuse the survey buffers at build time, with no
 // second height field or duplicate per-frame terrain work.
 {
   const previous=[101,101,117,149,192,244,294,344,368,385,396,400,400];
   mark(route(valleyLine,true),28,corridor,grade);
   mark(route(railB.curve.points.map(({x,z},i)=>[x,previous[i],z]),true),28,corridor,grade);
   for(let z=-868;z<=-482;z+=cell)for(let x=-596;x<=-294;x+=cell){
     const q=(z-z0)/cell*width+(x-x0)/cell;
     if(corridor[q]>27&&trailDist[q]>19&&(z< -690||z> -561||x< -554||x> -366))continue;
     const bank=relief(x,z,q,true);
     if(bank>0&&bank<126)tops[q]=bank
   }
   corridor.fill(999);grade.fill(-100)
 }
 for(let r of rails)mark(r,28,corridor,grade);
 for(let j=0;j<rows;j++)for(let i=0;i<width;i++){
   const q=i+j*width,x=x0+cell*i,z=z0+cell*j;
   const bank=tops[q];
   if(bank>0&&bank<=105)continue;
   const y=relief(x,z,q);
   tops[q]=bank>0?L(bank,y,S(105,126,bank)):y
 }
 // The old Cloudfall outcrop ends on a 32 cm grid. The larger 2 m
 // survey stopped at the sand contour, exposing the cut end of that
 // outcrop just above the north cove. Keep the shoreline and both tram
 // beds fixed; grow the outer mountain up to the existing rock lip.
 if(Ridge.topo&&Ridge.grid){
   const {xStart:X,zStart:Z,topo,w,grid}=Ridge;
   for(let z=Z-19;z<=-84;z+=cell)for(let x=X-17;x<=-148;x+=cell){
      const edge=max(X-x,Z-z);if(edge< -4.5||edge>18)continue;
      const shore=-coast(x,z);if(shore<1.49)continue;
      const i=(x-x0)/cell+(z-z0)/cell*width;
      const pad=Ridge.height(max(X+grid,x),max(Z+grid,z));
      if(pad<1.64)continue;
      const along=S(-4.75,-1.11,edge)*(1-S(1.3,14.9+2.8*N(.09*x,.079*z),edge));
      const dry=x< -179?1:S(1.456,max(3.59,min(8.87,-.813*coast(x,Z))),shore);
      tops[i]=max(tops[i],L(groundY(x,z),pad,along*dry))
   }
   // Spread only the remaining positive shortfall over the parent
   // triangle by its barycentric weights. A modest embed prevents an
   // open crack between two independent sample rates at grazing angles.
   function pin(x,z,y){
      if(y<1.583||x> -148||z> -85)return;
      const u=(x-x0)/cell,v=(z-z0)/cell,a=u-(u|0),b=v-(v|0);
      const i=(u|0)+(v|0)*width,j=i+(a>b?1:width),k=i+width+1;
      const l=1-max(a,b),m=abs(a-b),n=min(a,b);
      const d=y+.062-(l*tops[i]+m*tops[j]+n*tops[k]);
      if(d<=0)return;
      const li=base10[i]>.32?l:0,mj=base10[j]>.32?m:0,nk=base10[k]>.32?n:0;
      const sum=li*li+mj*mj+nk*nk;if(sum<.018)return;
      const step=d/sum;
      tops[i]+=step*li;tops[j]+=step*mj;tops[k]+=step*nk
   }
   for(let side of [0,1])for(let j=0;j<(side?136:197);j++){
      const stride=side?w:1,start=stride*j;
      for(let s of [0,.25,.5,.75]){
         const x=X+(side?0:(j+s)*grid),z=Z+(side?(j+s)*grid:0);
         let edge=L(topo[start],topo[start+stride],s);
         for(let skip of [2,4]){
            const t=j%skip,k=(j-t)*stride;
            edge=max(edge,L(topo[k],topo[k+skip*stride],(s+t)/skip))
         }
         pin(x,z,edge);
         const u=max(X+.214,x),v=max(Z+.214,z);
         pin(u,v,Ridge.height(u,v))
      }
   }
 }

 // The northern shoulder drains through two spring runs into a hanging tarn.
 // In this frame +s points towards the waterfall and -k towards the back
 // of the ridge. Station is projected along each run, not Euclidean distance
 // from its outlet: the hydrologic gradient cannot invert around a bend.
 const catchment11=(()=>{
    const level=476.28,join=58.12,foot=brook(57);
    const X=-748,Z=-856,nx=103,nz=88,size=nx*nz;
    const surface=new Float32Array(size).fill(-100),rim=new Float32Array(size).fill(-100);
    const records=new Array(size),wet=[];
    const index=(x,z)=>((x-X)>>1)+((z-Z)>>1)*nx;
    const inside=(x,z,pad=0)=>x>=X+pad&&x<=X+2*(nx-1)-pad&&z>=Z+pad&&z<=Z+2*(nz-1)-pad;
    function run(name,s,k,u,v,rows){
      const nodes=rows.map(([t,w,h,r])=>({t,w,h,r}));
      // Monotone Hermite grades keep a common, non-zero tangent through
      // consecutive steep reaches. Only the still lake and pools flatten.
      for(let i=0;i<nodes.length;i++){
        const a=nodes[i-1],b=nodes[i],c=nodes[i+1];
        const g=a?(a.h-b.h)/(b.t-a.t):0,h=c?(b.h-c.h)/(c.t-b.t):0;
        b.grade=g*h>0?2*g*h/(g+h):0
      }
      function at(t){
        let i=1;
        while(i<nodes.length-1&&t>nodes[i].t)i++;
        const a=nodes[i-1],b=nodes[i],q=clamp((t-a.t)/(b.t-a.t),0,1);
        const f=S(0,1,q),dt=b.t-a.t;
        const slope=max(0,(a.h-b.h)*6*q*(1-q)/dt+
          a.grade*(1-q)*(1-3*q)+b.grade*q*(3*q-2));
        const bend=(b.w-a.w)*6*q*(1-q)/(b.t-a.t);
        const center=L(a.w,b.w,f),h=L(a.h,b.h,f)+dt*q*(1-q)*(b.grade*q-a.grade*(1-q));
        const r=L(a.r,b.r,f);
        return {s:s+u*t-v*center,k:k+v*t+u*center,h,r,slope,bend,center}
      }
      return {name,s,k,u,v,at,end:nodes.at(-1).t}
    }
    const streams=[
      run('西北泉',-78,-80,1,0,[
        [0,0,494.71,.08],[5,1.3,494.4,3.55],[13,2.91,490.56,3.07],
        [17,2.54,487.73,3.43],[25,-1.42,481.37,2.94],[33,-2.1,level,3.35],[49,2,level,4.16]]),
      run('南支沟',-48,-40,.8,-.6,[
        [0,0,511.16,.09],[5,1.3,510.73,3.61],[12,1.8,503.49,3.08],
        [19,1.18,496.13,3.42],[27,3.06,483.82,3.05],[35,.8,level,3.54],[47,-.2,level,5.14]]),
      run('出湖峡',8,-72,.6,.8,[
        [0,0,level,6.82],[15,-2.9,level,6.64],[22,-4.8,475.28,4.44],
        [31,-2.78,465.43,3.64],[36,-.4,461.56,5.78],[45,-.89,451.03,4.41],
        [51,1.48,445.87,5.83],[61,5.26,431.26,3.89],[67,5.12,426.42,5.16],
        [76,3.14,foot,5.47],[82.72,.54,foot,6.18],[94,-5.34,foot,6.2]])
    ];
    function tarn(s,k){
       const a=(s+10+.123*(k+78))/33.9,b=(k+77.3-2.31*sin(.109*s))/19.28;
       const rho=hypot(a,b),angle=Math.atan2(b,a);
       // A rib separates the two southern chutes from the tarn.
       // The old contour intersected the outside of the bend above water.
       const rib=5.47*(1-S(1.381,14.087,hypot(s+32.471,k+54.376)));
       return -rib+(1-rho+.099*sin(3*angle+.718)+.084*cos(5*angle)+.061*sin(7*angle-.6))*
          21.6+3.37*(N(s*.117,k*.173)-.5)+1.52*(N(s*.236,k*.329)-.5)
    }
    const toes=[[12.6,25.3,33],[12.62,27.5,35.5],[31.4,45.31,61.7,76.41]];
    function profile(s,k){
       const bank=tarn(s,k);
       let edge=bank,h=level,line=k+74,grade=0,mode=0,ds=1,dk=0,impact=0;

       for(let i=0;i<streams.length;i++){
         const reach=streams[i],{u,v}=reach;
         const t=(s-reach.s)*u+(k-reach.k)*v;
         if(t< -23||t>reach.end+17)continue;
         const p=reach.at(t),cross=(k-reach.k)*u-(s-reach.s)*v-p.center;
         const gravel=1.733*(N(s*.276,k*.194)-.5)+.672*sin(.712*t+i*13);
         // Gravel intrudes at the banks only. A protected central race
         // keeps the two-metre bed below its moving surface in every bend.
         const e=min(p.r-abs(cross)+gravel*S(.31,.92,abs(cross)/p.r),t-.219,reach.end-t+1.328);
         if(e<=edge)continue;
         const change=i===2?S(2.87,11.7,t):1-S(reach.end-13,reach.end-4,t);
         // Keep equal level across a rapid. The mouth meets the lake only
         // on the last quiet reach, beyond the foot of its final step.
         const g=S(-3.44,-.515,bank)*(1-S(.01,.83,abs(p.h-level)));
         h=L(p.h,level,g);edge=e;line=cross;
         grade=p.slope*(1-g);mode=change*(1-g);
         ds=u-v*p.bend;dk=v+u*p.bend;
         impact=0;
         for(const j of toes[i]){
            const range=t-j;
            const width=p.r*(range<0?.81:1.127);
            impact=max(impact,(1-S(.04,range<0?3.81:6.37,abs(range)))*
              (1-S(.24,1.24,abs(cross)/width)))
         }
       }
       // Ease out of the bend into the original headwater at equal stage.
       if(s>52&&k> -24){
         const q=S(52,57.5,s)*S(-24,-16,k),line0=k-streamCentre(s);
         const side=streamBank10(s,line0<0?-1:1);
         edge=L(edge,side-abs(line0),q);h=L(h,foot,q);
         line=L(line,line0,q);grade*=1-q;mode=L(mode,1,q);
         ds=L(ds,1,q);dk=L(dk,-.156,q)
       }
       return {s,k,h,bank,edge,line,grade,mode,ds,dk,impact}
    }
    function carve(){
       for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
          const x=X+2*i,z=Z+2*j,[s,k]=local(x,z);
          if(s< -100||s>64||k< -124||k>19)continue;
          const point=profile(s,k),{h,edge,bank,grade}=point;
          if(edge< -24||k>16)continue;
          const row=i+j*nx,cellId=((x-x0)>>1)+width*((z-z0)>>1);
          const old=tops[cellId];
          // Keep the terminal, hiking surfaces and the surveyed saddle fixed.
          if(trailDist[cellId]<11||corridor[cellId]<12||hypot(s,k)<32)continue;
          const rough=N(s*.248,k*.252),chip=N(x*.113,z*.197);
          const tint=N(s*.071,k*.082);
          const shoulder=12.2+9.3*tint;
          const w=S(-shoulder,-2.08,edge)*(1-S(56.81,61.97,s))*S(32,43.91,hypot(s,k))*
             S(15,3,k)*S(-95,-80,s)*S(11,18,trailDist[cellId])*S(12,19,corridor[cellId]);
          const ledge=1.471+.437*tint+.467*grade+.24*rough;
          const depth=L(ledge,6.673+.626*rough,S(1.42,14,bank));
          const change=S(-1.934,1.593,edge);
          const above=1.02+chip*.746+max(0,-edge-1.75)*(.469+.477*rough);
          const cut=h+L(above,-depth,change)+.391*(rough-.5);
          if(w>0)tops[cellId]=L(old,cut,w*S(16.71,1.71,cut-old));
          if(edge< -5.51)continue;
          // The terrain beyond a divide can also lie below lake level.
          // Only the inward-facing side belongs to this drainage basin.
          const depth0=h-tops[cellId];
          if(edge< -2.11&&depth0>-.14)continue;
          point.depth=depth0;point.x=x;point.z=z;
          records[row]=point;surface[row]=h;
          rim[row]=edge;
          if(depth0>0&&s<join+.06)wet.push(point)
       }
    }
    function sample(buf,x,z){
       if(!inside(x,z,2.01))return -100;
       const i=index(x,z),a=(x-X)*.5,b=(z-Z)*.5,u=a-(a|0),v=b-(b|0);
       return buf[i]*(1-max(u,v))+buf[i+nx+1]*min(u,v)+buf[i+(u>v?1:nx)]*abs(u-v)
    }
    function reserved(x,z,r){
       if(!inside(x,z))return false;
       const [s,k]=local(x,z);
       if(s< -94-r||s>61+r||k< -110-r||k>6+r)return false;
       return profile(s,k).edge> -3.9-r
    }
    function waterAt(x,z){
       if(!inside(x,z,2.01)||sample(rim,x,z)<-.624)return -100;
       const s=(x+670)*C+(z+710)*D;
       return s>join?-100:sample(surface,x,z)
    }
    return {level,join,streams,carve,wet,records,nx,nz,waterAt,reserved,profile}
 })();
 catchment11.carve();
 // A small cut into the dry spur connects the north side of the summit
 // terrace to a natural outcrop overlooking both inlets. Do not include
 // this spur in the timed hiking routes or change the survey chainage.
 const lakeSpur11=(()=>{
   const x=-660.12,start=-734.32,y=540,w=2.776;
   const run=.323,rise=.188,n=18,pause=1.26,len=n*run;
   const rows=[],flights=[];
   let z=start,h=y;
   for(let i=0;i<3;i++){
      const a=z,H=h;
      for(let j=0;j<n;j++){
         h-=rise;
         rows.push({z:z-run*.5,h,d:run,i,j});z-=run
      }
      flights.push({a,b:z,H,h});
      if(i<2){rows.push({z:z-pause*.5,h,d:pause,i,j:-1});z-=pause}
   }
   const guide=[[-670,-710],[-668.25,-714.88],[-668.25,-727.57],[x,-727.57],[x,start],[x,z],[x,z-3.934]];
   // Lower only the dry rock under the stair and hide its stringers into
   // the side slopes. No collision plane is suspended above a cliff.
   for(let X=-668;X<=-652;X+=2)for(let Z=-760;Z<=-728;Z+=2){
      const d=abs(X-x),a=S(4.724,1.987,d)*S(4.32,.27,max(Z-start,z-Z));
      if(a<=0)continue;
      let cap=y;
      for(const line of flights)cap-=(line.H-line.h)*clamp((line.a-Z)/len,0,1);
      const i=((X-x0)>>1)+width*((Z-z0)>>1);
      tops[i]=L(tops[i],min(tops[i],cap-.818),a)
   }
   function reserved(X,Z,r){
     if(X< -675-r||X> -650+r||Z> -717+r||Z< -763-r)return false;
     return abs(X-x)<5.111+r&&Z<=-724+r&&Z>=z-8-r||
        Z> -734-r&&Z<=-719+r&&X> -671-r&&X<x+3.88+r
   }
   return {x,start,y,w,run,rise,n,pause,rows,flights,z,h,guide,reserved}
 })();
 const passSurvey=typeof mountainPass10==='function'?mountainPass10(height):null;
 if(passSurvey)passSurvey.cells=passSurvey.cut(tops,x0,z0,width);
 function field(buf,x,z,other){
   if(!contains(x,z))return other;
   const a=(x-x0)*.5,b=(z-z0)*.5,m=min(width-2,a|0),n=min(rows-2,b|0),i=m+n*width;
   const u=a-m,v=b-n;
   return u>v?buf[i]+u*(buf[i+1]-buf[i])+v*(buf[i+1+width]-buf[i+1]):
     buf[i]+v*(buf[i+width]-buf[i])+u*(buf[i+1+width]-buf[i+width])
 }
 function height(x,z){
   const y=field(tops,x,z,-100);
   if(y>391&&y<520){
     // Same shallow wading limit as the plunge pool. Ease onto the
     // original rocky bed before the high stream leaves the bowl.
     const pool=catchment11.waterAt(x,z);
     if(pool>417)return L(max(y,pool-.547),y,S(45,57,(x+670)*C+(z+710)*D))
   }
   if(y>96.8&&y<100&&x>-550&&x< -380&&z> -690&&z< -536){
     const s=(x+670)*C+(z+710)*D,k=-(x+670)*D+(z+710)*C;
     if(terrainWater(s,k)<1.04)return max(y,lakeY-.547)
   }
   return y
 }

 // Bedrock sampled in the same triangles used to render the channel. Keep
 // each original boulder and contact ellipse; extend its submerged foot to
 // the bed before the water and the clearance envelope are generated.
 function seatCreekStone10(rock){
    const {x,z,angle}=rock;
    const base=field(tops,x,z,-100);
    const cap=rock.y+.917*rock.ry;
    const depth=max(.0,cap-base);
    const half=max(rock.ry,depth*.716);
    const rise=min(.423*half,(cap-base)-half);
    rock.y=base+max(-.198*half,rise);
    rock.ry=half;
    rock.b=half/.544;
    // The principal axis follows the measured longitudinal and transverse
    // slopes, with a bounded pitch to avoid rolling a stone onto its side.
    const u=cos(angle),v=sin(angle),d=clamp(rock.r*.664,.27,1.516);
    const slope=(a,b)=>Math.atan2(field(tops,x+a*d,z+b*d,base)-field(tops,x-a*d,z-b*d,base),2*d);
    rock.tiltX=clamp(-.467*slope(v,u),-.357,.357);
    rock.tiltZ=clamp(.44*slope(u,-v),-.415,.415)
 }
 for(const rock of riverRocks10)seatCreekStone10(rock);
 // Jointed side walls, three small overhangs just above the springs and a
 // few low boulders at the pool edges leave the centre open to the water.
 const springStones10=[
    [51.061,-2.518,1.21,1.86,1.879,-.369,'bank0',51.341],
    [50.286,.641,1.343,2.536,2.618,-.531,'wall0',50.614],
    [51.955,2.738,.932,1.628,1.483,-.277,'bank0',52.183],
    [50.093,-5.37,3.61,7.83,3.46,-.391,'wall0'],
    [49.331,4.36,3.67,7.11,3.43,-.293,'bank0'],
    [53.346,-5.481,3.211,5.73,2.931,-.524,'wall0'],
    [53.612,5.527,3.145,6.121,3.235,-.386,'bank0'],
    [54.715,-7.293,3.811,4.832,3.833,-.217,'wall0'],
    [55.983,7.133,4.261,4.836,3.884,-.719,'wall0'],
    [56.571,-5.623,1.73,2.12,2.697,-.577,'stone1'],
    [57.313,5.639,2.431,2.697,2.412,-.314,'stone3'],
    [58.873,-7.816,3.182,3.671,3.871,-.232,'bank0'],
    [60.146,8.729,3.641,4.172,4.88,-.564,'bank0'],
    [60.018,-5.711,1.526,1.387,2.126,-.674,'stone0'],
    [60.655,5.882,2.161,1.726,1.677,-.241,'stone4'],
    [62.376,-7.836,3.526,2.259,3.76,-.11,'stone2'],
    [63.147,8.527,3.489,2.76,4.064,-.633,'stone5']
 ].map(([s,shift,a,b,c,angle,key,cap])=>{
    const k=streamCentre(s)+shift,p=spot(s,k);
    const base=field(tops,p.x,p.z,-100);
    const lid=cap===undefined?base+.187*b:height(spot(cap,k).x,spot(cap,k).z)+.092*b;
    return {s,k,x:p.x,z:p.z,y:min(base+.21*b,lid),a,b,c,angle,key,tiltX:0,tiltZ:cap===undefined?-.158:-.045}
 });

 function mask(x,z,r=.241){
   if(!contains(x,z))return -100;
   return max(height(x,z),height(x+r,z),height(x-r,z),height(x,z+r),height(x,z-r))
 }
 function clear(x,z){
   if(!contains(x,z))return -100;
   const i=Math.round((x-x0)*.5)+Math.round((z-z0)*.5)*width;
   return max(height(x,z),envelope[i])
 }
 function protect(x,z,r,h){
   let A=max(0,Math.floor((x-r-x0)*.5)),B=min(width-1,Math.ceil((x+r-x0)*.5));
   let J=max(0,Math.floor((z-r-z0)*.5)),E=min(rows-1,Math.ceil((z+r-z0)*.5));
   for(let j=J;j<=E;j++)for(let i=A;i<=B;i++){
     const d2=(x0+cell*i-x)**2+(z0+cell*j-z)**2;
     if(d2<=(r+1.438)**2)envelope[i+width*j]=max(envelope[i+width*j],h)
   }
 }
 for(let j=0;j<rows;j++)for(let i=0;i<width;i++){
   const at=j*width+i;
   let h=tops[at];if(h<2.)continue;
   // Reserve a glider wing radius, including neighbouring sharp rock lips.
   let high=h;
   for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)high=max(high,tops[clamp(i+dx,0,width-1)+clamp(j+dz,0,rows-1)*width]);
   envelope[at]=high
 }
 for(let j=0;j<=89;j++){
   const s=58+j,w=streamBank10(s,-1)+streamBank10(s,1);
   for(let k=streamCentre(s)-streamBank10(s,-1);k<=streamCentre(s)+streamBank10(s,1)+.01;k+=w/4){
     const p=spot(s,k);protect(p.x,p.z,3.61,brook(s)+.23)
   }
 }
 for(const p of catchment11.wet)protect(p.x,p.z,2.19,p.h+.34);
 for(let r of rails)for(let d=0;d<=r.length;d+=1.937){
   let p=r.at(d);protect(p.x,p.z,3.014,p.y+8.487)
 }
 // Old saves have world heights and no terrain version. Keep occupied
 // summit decks above open air; sample natural ground only on raised land.
 // The caller still performs the standard ownership and safe landing tests.
 function restoredSite(s,peer){
   if(!contains(s.x,s.z)||s.y<105||s.y>400.65)return null;
   const {x,y,z}=s;
   if(abs(y-400)<.66&&hypot(x+670,z+710)<66){
     const deck=safeSite(x,z,y+140,false,4.8,peer);
     if(deck)return deck
   }
   const ground=height(x,z);
   if(ground<=y+.65||ground>y+142)return null;
   return safeSite(x,z,ground,false,4.8,peer)
 }
 function roadDistance(x,z){return field(corridor,x,z,999)}
 function walkDistance(x,z){return field(trailDist,x,z,999)}
 const west10=forestSurvey10(height,rim);
 function unrestricted(x,z,r=0){
   if(typeof karstReserve10==='function'&&karstReserve10(x,z,r))return false;
   if(passSurvey?.reserved(x,z,r))return false;
   if(grottoReserve10(x,z,r)||coastalLinks100().reserved(x,z,r+3))return false;
   if(west10.clear(x,z,r))return false;
   if(x> -449-r&&x< -225+r&&z> -153-r||x> -330-r&&z>-384-r&&z< -230+r||x> -214-r&&z>-580-r&&z< -155+r)return false;
   if(x> -224-r&&z> -130-r||x> -236-r&&z> -145-r&&z< -130+r)return false;
   if(!contains(x,z)||roadDistance(x,z)<r+4.879||walkDistance(x,z)<r+3.681)return false;
   for(let p of Object.values(points))if(hypot(x-p.x,z-p.z)<r+(p.id==='crestTop'?31:21))return false;
   const [s,k]=local(x,z);
   if(lakeSpur11.reserved(x,z,r)||catchment11.reserved(x,z,r))return false;
   if(s>42-r&&s<169+r&&abs(k)<27+r||terrainWater(s,k)<1.039+r/39)return false;
   if(s>167-r&&s<258+r&&abs(k)<27+r)return false;
   if(x<-1364&&abs(z+748)<26+r)return false;
   return true
 }

 // Tiled terrain shares all border samples, including when one neighbour
 // uses full geometry and the other is drawn at a four-metre step.

 Canopy10.alignRoots(tops,x0,z0,width,rows,cell);
 const sw=width*3,sh=rows*3,shadeTexels=new Uint8Array(sw*sh);
 const undergrowth=new T.DataTexture(shadeTexels,sw,sh,T.RedFormat);
 undergrowth.minFilter=undergrowth.magFilter=T.LinearFilter;
 undergrowth.needsUpdate=true;
 function collarShade(x,z,h,strong=1){
    const U=(x-x0)*3/cell+.5,V=(z-z0)*3/cell+.5;
    const extent=max(2.061,h*.377),r=extent*3/cell;
    for(let j=max(0,Math.floor(V-r));j<min(sh,V+r+1);j++)
    for(let i=max(0,Math.floor(U-r));i<min(sw,U+r+1);i++){
       let d=hypot(i+.5-U,j+.5-V)/r;
       const v=strong*(.26*(1-S(.071,1,d))+.741*(1-S(.09,.451,d)));
       const o=j*sw+i;shadeTexels[o]=min(255,Math.round(shadeTexels[o]+245*v))
    }
 }


 const basalt=R8.phong('风蚀玄武岩 · 湿坡',0xffffff,29,0x404441,{vertexColors:true});
 basalt.userData.islandLight=true;
 basalt.customProgramCacheKey=()=>'massif103:wet-columnar';
 basalt.onBeforeCompile=sh=>{
   const u=sh.uniforms;
   Object.assign(u,{bedNormal10:{value:islandTextures.rockN},root10:{value:undergrowth},terOrigin10:{value:new T.Vector4(x0,z0,width*cell,rows*cell)},lava:{value:boulders.paint.crag},silica:{value:boulders.paint.cragN},beachStone:{value:islandTextures.rock},deepMeadow:{value:islandTextures.grass},stoneDust:{value:lut},rise:fx.dir,nightMass:nightMix,clockMass:waveTime});
   const common='varying vec3 basaltP,basaltN;varying float rockHeight10,bankSeep11;\n';
   sh.vertexShader='attribute float lift10,shore11;\n'+common+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    basaltP=position;basaltN=normal;rockHeight10=lift10;bankSeep11=shore11;`);
   sh.fragmentShader=common+hillside10+`
    uniform sampler2D bedNormal10;
    uniform vec4 terOrigin10;
    uniform sampler2D lava,silica,beachStone,deepMeadow,stoneDust,root10;
    uniform vec3 rise;uniform float nightMass,clockMass;
    vec3 basaltRead(sampler2D tex,vec3 p,vec3 a){
     return texture2D(tex,p.zy).rgb*a.x+texture2D(tex,p.xz).rgb*a.y+texture2D(tex,p.xy).rgb*a.z;
    }
    vec3 basaltRelief(vec3 p,vec3 a){
     vec2 x=texture2D(silica,p.zy).rg*2.-1.,y=texture2D(silica,p.xz).rg*2.-1.,z=texture2D(silica,p.xy).rg*2.-1.;
     return vec3(0.,x.y,x.x)*a.x+vec3(y.x,0.,y.y)*a.y+vec3(z.x,z.y,0.)*a.z;
    }
    `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p9=basaltP,up9=normalize(basaltN);
     // The topographic grid has tall, narrow triangles near the falls.
     // Recover the local face for projection, retaining the smooth normal
     // for lighting. Blend texture samples, never the projection axes.
     #if __VERSION__ >= 300
     vec3 plane103=cross(dFdx(p9),dFdy(p9));
     plane103*=inversesqrt(max(1.e-15,dot(plane103,plane103)));
     #else
     vec3 plane103=up9;
     #endif
     float range103=1.-smoothstep(212.,348.,distance(p9,cameraPosition));
     vec2 gorge103=p9.xz+vec2(670.,710.);
     float s103=dot(gorge103,vec2(.915,.4034538)),k103=dot(gorge103,vec2(-.4034538,.915));
     float basin103=max((1.-smoothstep(63.,97.,abs(k103)))*(1.-smoothstep(98.,132.,abs(s103-155.))),
            (1.-smoothstep(49.,72.,abs(k103+68.)))*(1.-smoothstep(70.,105.,abs(s103+22.))));
     float face103=basin103*range103*(1.-smoothstep(.39,.81,abs(plane103.y)));
     vec3 axis9=pow(mix(abs(up9),abs(plane103),face103*.83),vec3(4.));
     axis9/=max(.001,dot(axis9,vec3(1.)));
     vec3 l0=texture2D(stoneDust,(p9.xz+p9.y*vec2(.31,-.79))*.029713).rgb;
     vec2 base9=vec2(p9.x+p9.y*.421,p9.z+p9.y*.669)+4.017*(l0.rb-.49);
     vec3 coarse9=texture2D(stoneDust,base9*.00981).rgb;
     vec3 wash9=texture2D(stoneDust,(base9+coarse9.rg*17.412)*.002706).rgb;
     vec3 sand9=texture2D(stoneDust,base9*.194).rgb;
     vec3 big9=p9*vec3(.033,.021,.031)+coarse9*.307;
     vec3 small9=p9*vec3(.201,.123,.193)+sand9*.057;
     big9.y+=p9.x*.0056+p9.z*.0049;small9.y+=p9.x*.034+p9.z*.013;
     vec3 rock9=basaltRead(beachStone,big9,axis9);
     vec3 crag9=basaltRead(lava,small9,axis9);
     vec3 moss9=basaltRead(deepMeadow,small9*.731,axis9);
     vec3 bump9=basaltRelief(small9,axis9);
     float steep9=1.-smoothstep(.218,.793,up9.y);
     vec2 stoneCut9=texture2D(stoneDust,base9*.024+wash9.rb*.247).rb;
     float bedding=p9.y*.067-p9.x*.0216+p9.z*.0187+wash9.r*2.41+.76*coarse9.r;
     bedding+=.39*stoneCut9.r+.094*stoneCut9.g+.245*sin(p9.x*.049+p9.z*.025+wash9.r*2.1);
     float seam9=abs(fract(bedding+sand9.b*.087)-.488);
     float flow9=texture2D(stoneDust,vec2(p9.x-p9.z*.547+p9.y*.097,p9.y*.173)*.041).g;
     float fault9=(1.-smoothstep(.008,.078,seam9))*.142*smoothstep(.38,.69,stoneCut9.r)+smoothstep(.524,.749,flow9)*.653;
     float fern9=smoothstep(.229,.587,.823-.614*steep9+.66*(coarse9.g-.427)+.411*(sand9.r-.487)+.508*(flow9-.441)-fault9*.159+.614*(wash9.g-.513));
     vec2 mid9=p9.xz+vec2(670.,710.);
     float long9=dot(mid9,vec2(.915,.40345)),short9=dot(mid9,vec2(-.40345,.915));
     float wet9=(1.-smoothstep(17.,44.,abs(short9)))*smoothstep(86.,146.,long9)*(1.-smoothstep(172.,221.,long9))*(1.-smoothstep(346.,381.,p9.y));
     float wetLine9=(1.-smoothstep(99.35,102.43,p9.y))*(1.-smoothstep(58.,74.,length(vec2(long9-215.,short9*1.49))));
     float beach11=smoothstep(.053,.51,bankSeep11+.16*(sand9.r-.57));
     float seep11=smoothstep(.34,.858,bankSeep11+.193*(sand9.g-.43));
     float wet=clamp(.29*flow9+.76*wet9+.679*wetLine9+.711*seep11,.0,1.);
     fern9*=1.-beach11;
     vec3 stone9=(rock9*.617+crag9*.731)*mix(vec3(.686,.73,.783),vec3(.923,.79,.624),coarse9.b);
     stone9*=clamp(.942+.789*(coarse9.r-.52)+.578*(flow9-.53)-fault9*.441,.19,1.261);
     vec3 soil9=moss9*vec3(.447,.793,.381)+.053*crag9;
     soil9*=mix(vec3(.867,1.059,.937),vec3(1.22,.93,.891),smoothstep(238.,516.,p9.y))*(.623+.65*sand9.g+.21*flow9);
     // Fern runs follow damp gullies; exposed seams cut across the cliff.
     float rib9=smoothstep(.39,.623,texture2D(stoneDust,base9*.027+wash9.rg*.129).b);
     float forest9=clamp(fern9*(.537+.271*rib9)+.31*pow(1.-steep9,.8)+.14*wet9,0.,1.);
     vec3 needle9=texture2D(stoneDust,base9*.082+big9.xz*.307).rgb;
     vec3 leaves9=mix(vec3(.027,.078,.041),vec3(.121,.246,.072),smoothstep(.28,.685,coarse9.r+.343*(wash9.b-.48)));
     leaves9*=.386+1.43*needle9.g+.382*(flow9-.63);
     vec3 stoneTone=stone9*vec3(.689,.801,.889);
     stoneTone*=.882+.226*smoothstep(.0,.118,seam9)+.199*(stoneCut9.r-.5);
     float brightVein=(1.-smoothstep(.012,.032,abs(seam9-.148)))*smoothstep(.436,.648,coarse9.b);
     stoneTone+=vec3(.042,.039,.025)*brightVein*flow9;
     float lowSpur9=smoothstep(-552.,-209.,p9.x)*smoothstep(-381.,-150.,p9.z);
     float chips10=texture2D(stoneDust,base9*.076+coarse9.xy*.17).r;
     float wash10=smoothstep(.168,.718,up9.y+.197*(chips10-.613)+.41*(wash9.r-.6));
     forest9*=.53+.47*wash10;
     stoneTone=mix(stoneTone,stoneTone*1.15+vec3(.017,.014,.015),lowSpur9);
     stoneTone*=.94+.46*(chips10-.453);
     forest9=mix(forest9,clamp(forest9-.15*steep9+.16*(needle9.b-.429),.0,1.),lowSpur9);
     forest9*=1.-.973*beach11;
     stoneTone*=1.+beach11*(.33+.521*chips10)*(1.-seep11);
     // Basalt cooling joints, bedding and seepage use metric coordinates.
     // Vertical projections carry more weight on steep faces. Wet seams and
     // iron-stained lips resolve only in the immediate gorge.
     if(face103>.001){
       vec3 warp103=basaltRead(stoneDust,p9*.0261,axis9);
       vec3 wall103=p9*.116+warp103*.087;
       vec3 chip103=basaltRead(lava,wall103,axis9);
       vec3 grit103=basaltRead(beachStone,wall103*3.138,axis9);
       float joint103=(k103*.216+s103*.092+.016*p9.y)+warp103.g*.41+chip103.r*.089;
       float vein103=abs(fract(joint103)-.5);
       float fault103=(1.-smoothstep(.012,.079,vein103))*smoothstep(.21,.68,warp103.r);
       float strata103=p9.y*.092+.033*k103-.019*s103+.416*warp103.b+.12*chip103.r;
       float lip103=abs(fract(strata103)-.4);
       float strataEdge103=(1.-smoothstep(.012,.127,lip103))*(.49+.51*warp103.r);
       float rust103=smoothstep(.36,.84,warp103.g+.076*grit103.r);
       float flake103=clamp(.27+dot(chip103,vec3(.7,.81,.37))+.84*grit103.r,.38,1.36);
       vec3 rock103=(grit103*.477+chip103*.72+vec3(.026,.029,.031))*
          mix(vec3(.74,.831,.876),vec3(1.,.809,.631),rust103);
       rock103*=flake103*(1.-.47*fault103-.29*strataEdge103);
       rock103+=vec3(.042,.037,.027)*smoothstep(.58,.82,warp103.b)*smoothstep(.32,.53,lip103);
       float seep103=smoothstep(.48,.89,warp103.g+.239*strataEdge103+.181*fault103);
       wet=mix(wet,clamp(.156+.583*wet9+.222*seep103+.314*beach11,.0,.86),face103);
       fern9*=1.-.87*face103;
       forest9=mix(forest9,.264*seep103*strataEdge103,face103);
       stoneTone=mix(stoneTone,rock103,.887*face103);
       bump9=mix(bump9,basaltRelief(wall103,axis9),face103);
     }
     vec3 blend9=mix(stoneTone,mix(soil9,leaves9,.572+.207*steep9),forest9);
     blend9*=1.-.223*lowSpur9*steep9;
     float roots10=texture2D(root10,(p9.xz-terOrigin10.xy+.33333)/terOrigin10.zw).r;
     roots10*=1.-smoothstep(362.,1160.,distance(p9,cameraPosition));
     blend9=mix(blend9,blend9*vec3(.58,.438,.389),min(1.,roots10*(1.293+.51*(chips10-.5))));
     blend9*=mix(vec3(.748,.793,.911),vec3(1.302,1.196,.864),smoothstep(.317,.714,wash9.b));
     blend9*=mix(vec3(1.),mix(vec3(.335,.426,.463),vec3(.521,.583,.62),face103),wet);
     diffuseColor.rgb*=blend9*mix(clamp(.994+.749*(coarse9.g-.5)+.461*(sand9.r-.5),.367,1.49),1.,.91*face103);
     // Fade by the actual measured rise over the shared regional base.
     // New, higher rock keeps its wet gullies and crest occlusion.
     float profile10=smoothstep(.32,37.,rockHeight10);
     float edge10=1.-profile10;
     vec3 borderBump10=vec3(0.);
     if(edge10>.001){
       vec3 soil10=terrainFace10(p9,up9,distance(cameraPosition,p9),beachStone,bedNormal10,deepMeadow,stoneDust,borderBump10);
       soil10*=1.-roots10*.183*profile10;
       diffuseColor.rgb=mix(diffuseColor.rgb,soil10,edge10);
     }
     `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 detail9=bump9-up9*dot(up9,bump9);
      normal=normalize(normal+mat3(viewMatrix)*mix(detail9*.711+(sand9-.472)*.157,borderBump10,edge10));
      specularStrength=profile10*(.036+.33*wet*wet*(1.-.886*fern9));
     `).replace('#include <opaque_fragment>',`
      float rim9=pow(max(.0,1.-abs(dot(normal,normalize(vViewPosition)))),2.187);
      outgoingLight+=vec3(.046,.076,.109)*rim9*wet*profile10;
      outgoingLight+=(.137*diffuseColor.rgb+vec3(.009,.014,.018))*face103*(1.-.84*nightMass);
      outgoingLight+=diffuseColor.rgb*(.179+.092*max(.0,dot(up9,rise)))*(1.-nightMass*.783)*profile10;
      #include <opaque_fragment>
     `)
 };
 const terrainTiles=[],tileSize=70;
 // The last row and column can be shorter than a full tile. Each
 // attribute must have exactly the vertex count of the tile it serves.
 const dryStone11=new Map();
 function dryBank(count){
    if(!dryStone11.has(count))dryStone11.set(count,new T.BufferAttribute(new Uint8Array(count),1,true));
    return dryStone11.get(count)
 }
 function bankMask11(x,z,y){
   if(x< -738||x> -447||z< -842||z> -591)return 0;
   const [s,k]=local(x,z);
   if(s<58.12){
     if(s< -87||k< -112||k>2)return 0;
     const p=catchment11.profile(s,k);
     return S(-6.1,-.38,p.edge)*S(4.1,-.274,y-p.h)
   }
   if(s<151&&abs(k)<27){
     const d=k-streamCentre(s);
     return S(-5.1,.37,streamBank10(s,d<0?-1:1)-abs(d))*S(4.1,-.031,y-brook(s))
   }
   return S(144,153,s)*S(184,168,s)*S(25,14,abs(k-9))*S(6,.1,abs(y-ledgeY))
 }
 function tile(u,v){
   const w=min(tileSize,width-1-u),h=min(tileSize,rows-1-v),stride=w+1;
   const count=stride*(h+1),p=new Float32Array(count*3),n=new Float32Array(count*3),rgb=new Float32Array(count*3);
   const lift10=new Float32Array(count);
   let damp=null;
   let top=-100,bottom=1000;
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     const X=u+i,Z=v+j,idx=X+Z*width,row=(i+j*stride)*3;
     let y=tops[idx];top=max(top,y);bottom=min(bottom,y);
     const px=x0+cell*X,pz=z0+cell*Z;
     const wet=bankMask11(px,pz,y);
     if(wet>0){
       if(!damp)damp=new Uint8Array(count);
       damp[i+j*stride]=Math.round(255*wet)
     }
     const lift=lift10[i+j*stride]=max(0,y-base10[idx]);
     p[row]=px;p[row+1]=y<1.646?y-.031:y;p[row+2]=pz;
     const a=X===0?0:tops[idx-1]-tops[idx],b=X===width-1?0:tops[idx]-tops[idx+1];
     const c=Z===0?0:tops[idx-width]-tops[idx],d=Z===rows-1?0:tops[idx]-tops[idx+width];
     let nx=(a+b)/(cell*2),nz=(c+d)/(cell*2);
     if(lift<4){
        // At the shared edge, match the Province normal. The 96 m tiles
        // use a 4 m derivative at their outermost vertices.
        const sx=px%96===0?4:2,sz=pz%96===0?4:2;
        const dx=sx===2&&X>0&&X+1<width?(base10[idx-1]-base10[idx+1])*.25:
             (groundY(px-sx,pz)-groundY(px+sx,pz))/(2*sx);
        const dz=sz===2&&Z>0&&Z+1<rows?(base10[idx-width]-base10[idx+width])*.25:
             (groundY(px,pz-sz)-groundY(px,pz+sz))/(2*sz);
        const t=S(0,4,lift);
        nx=L(dx,nx,t);nz=L(dz,nz,t)
     }
     const norm=1/sqrt(nx*nx+1+nz*nz);
     n[row]=nx*norm;n[row+1]=norm;n[row+2]=nz*norm;
     let occlusion=0;
     for(let k=0;k<8;k++){
       let xk=cos(k*PI/4),zk=sin(k*PI/4),dist=0;
       for(let r of [2,7,18]){
        let i1=clamp(Math.round(X+xk*r),0,width-1),j1=clamp(Math.round(Z+zk*r),0,rows-1);
        dist=max(dist,(tops[i1+j1*width]-y)/(r*cell))
       }
       occlusion+=dist/sqrt(1+dist*dist)
     }
     const light=(1.064-.079*occlusion)*(.898+.214*N(px*.117,pz*.217));
     rgb[row]=light;rgb[row+1]=light*.966;rgb[row+2]=light*.914
   }
   if(top<1.69)return;
   const hasPortal=passSurvey?.precise(x0+cell*u,z0+cell*v,w*cell,h*cell);
   const gorge=x0+cell*(u+w)>-732&&x0+cell*u< -448&&z0+cell*(v+h)>-840&&z0+cell*v< -581;
   const lip=gorge||x0+cell*(u+w)>=-219&&z0+cell*(v+h)>=-134&&z0+cell*v<=-82;
   function indices(inc){
     const list=[];
     // Retain just the contact line of the 32 cm summit at both distant
     // levels. Stitch the adjacent coarse faces to its 2 m samples.
     function joint(x,y){
        if(x<0||y<0||x>=w||y>=h)return false;
        const l=x0+cell*(u+x),t=z0+cell*(v+y),s=inc*cell;
        if(gorge){
           const [p,q]=local(l+.5*s,t+.5*s);
           if(p>50-s&&p<205+s&&abs(q)<19+s)return true;
           if(p> -82-s&&p<63+s&&q> -110-s&&q<8+s){
             if(catchment11.profile(p,q).edge> -3.57-.89*s)return true
           }
        }
        return l<=-208&&l+s>=-214&&t<=-85&&t+s>=-133||
               l<=-148&&l+s>=-215&&t<=-126&&t+s>=-132
     }
     // The base tile already carries a triangle whose three corners
     // have no uplift. Apply the same ownership test to the LOD fans.
     const add=(a,b,c)=>{if(lift10[a]>0||lift10[b]>0||lift10[c]>0)list.push(a,b,c)};
     for(let y=0;y<h;y+=inc)for(let x=0;x<w;x+=inc){
       let dx=min(inc,w-x),dy=min(inc,h-y),a=x+y*stride,b=a+dy*stride,c=b+dx,d=a+dx;
       if(hasPortal&&passSurvey.omit(x0+(u+x)*cell,z0+(v+y)*cell))continue;
       let s0=u+x+(v+y)*width;
       if(max(tops[s0],tops[s0+dx],tops[s0+dy*width],tops[s0+dy*width+dx])<1.643&&inc===1)continue;
       if(lip&&inc>1&&joint(x,y)){
          for(let j=0;j<dy;j++)for(let i=0;i<dx;i++){
             const q=a+i+j*stride;
             add(q,q+stride,q+stride+1);add(q,q+stride+1,q+1)
          }
          continue
       }
       const left=x===0||lip&&inc>1&&joint(x-inc,y),right=x+dx===w||lip&&inc>1&&joint(x+inc,y);
       const north=y===0||lip&&inc>1&&joint(x,y-inc),south=y+dy===h||lip&&inc>1&&joint(x,y+inc);
       let edge=inc>1&&min(dx,dy)>1&&(left||right||north||south);
       if(!edge){add(a,b,c);add(a,c,d);continue}
       const centre=a+Math.floor(dx/2)+Math.floor(dy/2)*stride;
       const fan=(a,b,k,n,border)=>{
          if(!border)add(a,b,centre);
          else for(let i=0;i<n;i++)add(a+i*k,a+(i+1)*k,centre)
       };
       fan(a,b,stride,dy,left);fan(b,c,1,dx,south);
       fan(c,d,-stride,dy,right);fan(d,a,-1,dx,north)
     }
     return new T.Uint16BufferAttribute(list,1)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
   const fine=indices(1);if(!fine.count)return;
   g.setAttribute('lift10',new T.BufferAttribute(lift10,1));
   g.setAttribute('shore11',damp?new T.BufferAttribute(damp,1,true):dryBank(count));
   const levels=hasPortal?[fine,fine,fine]:[fine,indices(2),indices(5)];g.setIndex(levels[0]);g.computeBoundingSphere();
   const o=draw(root,g,basalt,'云瀑山 · 山体分片',false);
   terrainTiles.push({o,g,levels,px:x0+cell*(u+w*.5),pz:z0+cell*(v+h*.5),w:w*cell/2,d:h*cell/2,top,bottom})
 }
 for(let u=0;u<width-1;u+=tileSize)for(let v=0;v<rows-1;v+=tileSize)tile(u,v);
 base10=null;
 detailCallbacks.push((camera,q,always)=>{
   let eye=camera.position;
   for(let t of terrainTiles){
    const distance=hypot(max(0,abs(eye.x-t.px)-t.w),max(0,abs(eye.z-t.pz)-t.d),max(0,t.bottom-eye.y,eye.y-t.top));
    let i=distance<(q===2?255:q===1?189:121)?0:distance<(q===2?812:q===1?621:491)?1:2;
    if(t.g.index!==t.levels[i])t.g.setIndex(t.levels[i]);
    // At whole-island scale the contact map is smaller than a pixel.
    // Keep the exact ridge silhouette but share the regional land shader.
    t.o.material=eye.y>1536?landMat:basalt;
    t.o.castShadow=distance<147;
    t.o.visible=eye.y>540||distance<max(3136,3930*clamp((eye.y-21)/150,0,1))
   }
 });


 // Silver Creek. Distances across the spillway and downstream are measured
 // in the same rotated frame as the terrain cut, unlike the main bay cataract.
 // A parcel leaving the lip at 5 m/s has just under six seconds of free fall.
 function silverCreek(){
   // Longitudinal distance s and lateral distance k are measured in metres in
   // the mountain frame. The cut, boulders, free surface and jets share this frame.
   const out=group('银涧 · 弯流、两级跌水与冲潭',root);
   const sq=x=>x*x,sat=v=>min(1,max(0,v)),clockAt=[],fluxAt=[];
   const channelStart=catchment11.join,lipY=brook(SILL),gravity=9.81;
   const bed=(s,k)=>field(tops,-670+s*C-k*D,-710+s*D+k*C,-100);
   const bank=(s,dir)=>streamBank10(min(141.316,s),dir);
   // A travel-time coordinate lets a parcel accelerate down the sluice,
   // slow in a wider reach and pass the crest without resetting its phase.
   let travel=0;
   for(let i=0;i<=460;i++){
     const s=39+i*.25,grade=2*(brook(s-.25)-brook(s+.25));
     const turn=2*(streamCentre(s+.25)-streamCentre(s-.25));
     const width=bank(s,-1)+bank(s,1);
     const speed=L(1.47+11.49/width+2.96*grade,5.042,S(131,144,s));
     travel+=.25*sqrt(1+turn*turn+grade*grade)/speed;
     clockAt.push(travel);fluxAt.push(S(.057,1.49,grade))
   }
   function sample(table,s){
     const v=clamp((s-39)*4,0,459.999);
     return L(table[v|0],table[(v|0)+1],v-(v|0))
   }
   // Underwater optics use measured bed depth, rather than a tint keyed to
   // altitude. G is the bow wave, B the stream-function offset, A the wake.
   const W=liteDevice?272:364,H=liteDevice?104:144,ds=115/W,dk=48/H;
   const fields=new Uint8Array(W*H*4),bend=new Float32Array(W*H);
   const centres=new Float32Array(W),rowY=new Float32Array(W);
   const integer=v=>Math.round(255*sat(v));
   for(let x=0;x<W;x++){
     const s=39+(x+.5)*ds,level=rowY[x]=brook(s),centre=centres[x]=streamCentre(s);
     const lo=centre-bank(s,-1),hi=centre+bank(s,1),grade=sample(fluxAt,s);
     for(let z=0;z<H;z++){
       const k=(z+.5)*dk-24,id=(x+W*z)*4;
       let depth=level-bed(s,k);
       if(s>140)depth=min(1.807,depth);
       fields[id]=integer(depth/3.25);
       const fringe=sat(1-abs(min(k-lo,hi-k)+.116)*1.225);
       fields[id+1]=integer(fringe*(.052+.172*grade));
     }
   }
   const wet=[];
   for(let rock of riverRocks10){
     const {s,k,y,rx,ry,rz,angle}=rock;
     const head=brook(s),immersion=clamp((head-y)/ry,-1.1,1.1);
     if(immersion>1.054||immersion< -1.045)continue;
     const r=sqrt(rx*rz)*sqrt(max(.042,1-immersion*immersion));
     const reach=min(12.4,2.53+5.86*r);
     const depthFactor=S(0,.485,r)*S(1.06,.828,abs(immersion));
     const ca=cos(angle),sa=sin(angle),centre=streamCentre(s);
     const drift=2*(streamCentre(s+.25)-streamCentre(s-.25));
     const offset=k-centre;
     const influence=rock.bank?.719:1;
     const fluid=depthFactor*influence;
     if(fluid>.23&&r>.258)wet.push({s,k,r,drift,fluid});
     const end=min(W-1,Math.ceil((s+reach-39)/ds));
     for(let x=max(0,Math.floor((s-39-r*2.6-.784)/ds));x<=end;x++){
       const station=39+(x+.5)*ds,d=station-s;
       const varK=centres[x]+offset+clamp(.094*d*drift,-.59,.59);
       const span=2.379*r+.628+max(0,d)*.19;
       const lower=max(0,Math.floor((min(k,varK)-span+24)/dk));
       const upper=min(H-1,Math.ceil((max(k,varK)+span+24)/dk));
       const behind=S(-.19,.716,d/(r+.175));
       const residual=S(reach+.462,1.014*r,d)*behind;
       const wobble=sin(d*2.124+centre*1.761)*.251+.392*sin(d*.861-s*.246);
       for(let z=lower;z<=upper;z++){
         const line=(z+.5)*dk-24,v=line-k;
         const dx=C*d-D*v,dz=D*d+C*v;
         const px=(dx*ca-dz*sa)/rx,pz=(dx*sa+dz*ca)/rz;
         const dy=(rowY[x]-y)/ry;
         const rho=sqrt(px*px+pz*pz+dy*dy);
         const id=x+W*z,index=id*4;
         // Intercept the bow as the water meets the inclined ellipsoid.
         // The accelerating flanks then form two converging wake filaments.
         const rim=1-S(.08,.528+.161/(r+.139),abs(rho-.978));
         const bow=rim*(.126+.849*S(.992,-.527,d/(.04+r)))*fluid;
         const bankOffset=line-varK-wobble*behind;
         const streamlined=L(v,bankOffset,S(-.254,1.64,d));
         const radius=.21+r*(1-.312*behind)+.082*max(d,0);
         const tailDistance=abs(streamlined)/radius;
         const curls=exp10(-sq((tailDistance-.766)/.467));
         const wake=fluid*residual*(.286*exp10(-sq(tailDistance))+.568*curls);
         const flowSign=streamlined/(abs(streamlined)+.286*r+.087);
         const deflection=exp10(-sq(streamlined/(.487+r*1.54+.072*max(0,d))))*
            (1-S(r*.377,reach*.803,abs(d)))*S(-r*2-.594,0,d);
         bend[id]+=flowSign*deflection*r*.966;
         fields[index+1]=max(fields[index+1],integer(bow));
         fields[index+3]=max(fields[index+3],integer(wake));
         if(abs(dy)<1.07&&px*px+pz*pz<1.37){
           const level=y+ry*sqrt(max(0,1-px*px-pz*pz));
           const cover=integer(max(0,rowY[x]-level)/3.25);
           fields[index]=min(fields[index],Math.round(L(fields[index],cover,1-S(.747,1.293,px*px+pz*pz))))
         }
       }
     }
   }
   function exp10(t){return t< -8.301?0:Math.exp(t)}
   for(let j=0;j<bend.length;j++)fields[j*4+2]=integer(.5-bend[j]/4.926);
   function texture(data,w,h,name,repeat=false){
     const map=new T.DataTexture(data,w,h);
     map.name=name;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
     if(repeat)map.wrapS=T.RepeatWrapping;
     map.generateMipmaps=true;map.needsUpdate=true;
     return map
   }
   const flow=texture(fields,W,H,'银涧 · 水深、压浪与尾流');
   // Project the valley skyline into a very small cylindrical probe. Reuse
   // this along the stream and in both pools without a second scene pass.
   const probes=16,azimuth=96,horizons=new Uint8Array(probes*azimuth*4);
   for(let j=0;j<probes;j++){
     let s=j===12?211:j===11?162:49+j*9.6;
     let k=j===12?1.1:j===11?10.1:streamCentre(s);
     let y=j===12?lakeY:j===11?ledgeY:brook(s);
     if(j>=13){
       const reach=catchment11.streams[2];
       const p=j===13?{s:-10,k:-77,h:catchment11.level}:reach.at(j===14?37:65);
       s=p.s;k=p.k;y=p.h
     }
     for(let i=0;i<azimuth;i++){
       const a=TAU*(i+.5)/azimuth,u=cos(a),v=sin(a);
       let limit=-1,dist=230,ridge=0;
       for(let d=3.3;d<220;d=d*1.232+1.62){
         const h=bed(s+u*d,k+v*d)-y,angle=h/sqrt(h*h+d*d);
         if(angle>limit){limit=angle;dist=d;ridge=N((s+u*d)*.173,(k+v*d)*.173)}
       }
       const p=(j*azimuth+i)*4;
       horizons[p]=integer(limit*.5+.5);horizons[p+1]=integer(dist/220);
       horizons[p+2]=integer(ridge);horizons[p+3]=255
     }
   }
   const horizon=texture(horizons,azimuth,probes,'银涧 · 山脊反射高度',true);


   const fork=.671,left=-bank(SILL,-1),right=bank(SILL,1);
   const crest=(u,stage)=>stage===2?L(throatA,throatB,u):
     (u<=.5?L(left,fork,u*2):L(fork,right,u*2-1));
   const rimS=(k,id)=>id===2?lowerLip(k):breakline(k);
   const startY=id=>id===2?ledgeY:lipY;
   const targetY=id=>id===1?ledgeY:lakeY;
   const flight=id=>sqrt(2*(startY(id)-targetY(id)+.53)/gravity);
   // Required horizontal runs to the three impact zones, in metres.
   // Match the run even when the mountain is resculpted. Following a
   // higher launch point, v0 decreases as time of flight increases.
   const runToPool=[35.43678,15.61576,19.948];
   const speeds=runToPool.map((d,id)=>d/flight(id)+.029*flight(id));
   const lipClock=(s,id)=>id===2?(s-149)*.29:sample(clockAt,s);
   function launch(id,k,t){
     const duration=flight(id),j=S(1.21,duration,t),rim=rimS(k,id);
     // A protruding rib gives a shorter run-up. Adjacent jets converge
     // gently while gravity accelerates only the vertical component.
     const base=id===2?speeds[2]:L(speeds[0],speeds[1],S(-6.2,3.7,k));
     const fluting=id===2?.229*sin(.871*k-.571)+.149*sin(1.292*k):.257*cos(k*.593)+.131*sin(k*1.147);
     const departure=base+fluting+.125*((id===2?172.1:146.49)-rim);
     const spread=id===0?-3.461+.346*sin(k*.413)-.859*S(-3.3,.64,k):
          id===1?3.518+.18*sin(k*.44)+.96*S(3.7,.6,k)-1.23*S(10.2,13.11,k):
          2.91+.74*sin(k*.463+.46)+.146*(k-10.3);
     const s=rim+(departure-.029*t)*t+(id===0?4.39*S(-3.4,.76,k)*j:0);
     const across=k+spread*j+.036*sin(k*1.051)*t;
     return [s,across,startY(id)-.5*gravity*t*t]
   }
   // Copy the wet triangles of the carved DEM including one dry vertex
   // at the shore. The depth test itself draws the waterline. The only
   // clipping plane is the common, level throat of the older reach.
   function upperSheet(positions,courses,details,lips,indices,low){
      const {nx,nz,records,join}=catchment11;
      const edges=new Int32Array(records.length).fill(-1);
      const outletClock=sample(clockAt,join);
      const emit=p=>{
        const index=positions.length/3;
        const {s,k,h,grade,mode,line,ds,dk,depth}=p;
        const norm=max(.01,hypot(ds,dk)),link=S(51.2,join,s);
        // One downstream phase spans both tributaries and the still water.
        // It is constant across the final throat and increases through
        // all bends. Flowing foam stays coherent as the LOD changes.
        const age=outletClock+.336*(s-join)+.067*(k+5.53)*(1-link)-.0371*(h-brook(join));
        const jet=L(sin(.443*s+.757*k)*.078,min(1,grade*.802+.192*S(.04,.39,grade)),mode);
        positions.push(-670+s*C-k*D,h,-710+s*D+k*C);
        courses.push(age,line,clamp(jet,.0,1),depth);
        details.push(9,depth,-2-(p.impact||0),mode);
        lips.push(ds/norm,dk/norm);
        return index
      };
      function at(i){
        if(edges[i]===-1)edges[i]=emit(records[i]);
        return edges[i]
      }
      function cut(i,j){
        const A=records[i],B=records[j];
        const t=(join-A.s)/(B.s-A.s);
        const k=L(A.k,B.k,t);
        return emit({s:join,k,h:brook(join),grade:0,mode:1,line:k-streamCentre(join),ds:1,dk:-.156,
                     depth:L(A.depth,B.depth,t)})
      }
      function tri(a,b,c){
         const A=records[a],B=records[b],C=records[c];
         if(!A||!B||!C||max(A.depth,B.depth,C.depth)<-.102||min(A.s,B.s,C.s)>=join)return;
         if(max(A.s,B.s,C.s)<=join){indices.push(at(a),at(b),at(c));return}
         const row=[];
         for(const [u,v] of [[a,b],[b,c],[c,a]]){
            if(records[u].s<=join)row.push(at(u));
            if((records[u].s<=join)!==(records[v].s<=join))row.push(cut(u,v))
         }
         for(let j=2;j<row.length;j++)indices.push(row[0],row[j-1],row[j])
      }
      // At distance, collapse four co-planar cells in the tarn. All nine
      // samples must belong to one level. Keep the actual rocky throat,
      // spring runs and every rapid at full bed resolution.
      const reduced=low?new Uint8Array(nx*nz):null;
      const flat=i=>records[i]?.h===catchment11.level;
      if(low)for(let j=0;j<nz-2;j+=2)for(let i=0;i<nx-2;i+=2){
         const a=j*nx+i,b=a+nx,c=b+nx;
         if(!flat(a)||!flat(a+1)||!flat(a+2)||!flat(b)||!flat(b+1)||!flat(b+2)||
            !flat(c)||!flat(c+1)||!flat(c+2))continue;
         reduced[a]=reduced[b]=reduced[a+1]=reduced[b+1]=1;
         tri(a,c,c+2);tri(a,c+2,a+2)
      }
      for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
         const a=j*nx+i,b=a+nx;
         if(!records[a]||low&&reduced[a])continue;
         tri(a,b,b+1);tri(a,b+1,a+1)
      }
   }
   function geometry(level){
     const positions=[],courses=[],details=[],lips=[],indices=[];
     const high=level===2,low=level===0,steps=high?116:low?27:61;
     const cols=high?42:low?12:24,half=cols/2;
     const samples=high?34:low?11:22;
     function grid(rows,n,p){
       for(let v=0;v<=rows;v++)for(let u=0;u<=n;u++){
         const [s,k,y,age,line,run,depth,type,side,t,portion,sourceS,sourceK]=p(u/n,v/rows);
         const index=positions.length/3;
         positions.push(-670+s*C-k*D,y,-710+s*D+k*C);
         courses.push(age,line,run,depth);
         details.push(type,side,t,portion);lips.push(sourceS,sourceK);
         if(u&&v)indices.push(index-n-2,index-n-1,index,index-n-2,index,index-1)
       }
     }
     // Hold the bank constant just at the sill, and use the very same
     // launch samples for the last row and the first row of falling water.
     grid(steps,cols,(u,v)=>{
       const q=2*u-1,side=q<0?-1:1,target=crest(u,0);
       const finish=breakline(target),base=L(channelStart,SILL,v);
       const s=base+(finish-SILL)*S(123,145,base);
       const freeze=S(130,141.31,s);
       const k=L(streamCentre(s)+q*(bank(s,side)+1.213),target,freeze);
       const cross=k-streamCentre(s);
       const rim=bank(s,side)-abs(cross);
       const rapid=sample(fluxAt,s);
       const row=min(H-1,max(0,Math.floor((k+24)/dk)));
       const column=min(W-1,max(0,Math.floor((s-39)/ds)));
       const addr=(row*W+column)*4;
       const head=(fields[addr+1]-.422*fields[addr+3])/255;
       const y=brook(s)+(.029+.109*rapid*sin(1.23*s+.417*k)+head*(.165+.044*rapid)+
         (.123+.191*rapid)*(N(s*.481,k*.364)-.51))*(1-freeze)*S(channelStart,channelStart+4.2,s);
       return [s,k,y,sample(clockAt,s),cross,rapid,clamp(y-bed(s,k),0,2.37),0,
          L(rim,min(target-left,right-target),freeze),(s-finish)/4.532,0,finish,target]
     });
     const benchCols=high?26:low?9:18;
     grid(high?28:low?6:15,benchCols,(u,v)=>{
       const k0=crest(u,2),finish=lowerLip(k0);
       // The impact pool fans out under the upper fall and converges
       // through its rock notch. Densify the last metres of the spill.
       const a=1-(1-v)*(1-.35*v);
       const k=k0+(u-.5)*5.81*(1-S(.783,1.,a));
       const s=L(149.712+1.422*cos(k0*.52),finish,a),y=ledgeY+.26*(1-a);
       return [s,k,y,lipClock(s,2),k,0,clamp(y-bed(s,k),.042,1.77),1,
          min(k0-throatA,throatB-k0),(s-finish)/4.932,0,finish,k0]
     });
     // The middle-stage spill collects on the ledge above the lower lake.
     grid(high?27:low?5:15,high?87:low?29:55,(u,v)=>{
        const a=TAU*u,r=v*1.043;
        const s=215+61.2*r*cos(a),k=1.1+38.4*r*sin(a);
        return [s,k,lakeY,0,k,0,clamp(lakeY-bed(s,k),0,3.219),2,(1-r)*41,-5,0,0,0]
     });
     const lowerCount=indices.length;
     upperSheet(positions,courses,details,lips,indices,low);
     const waterIndices=indices.length;
     for(let part=0;part<3;part++){
       const extra=clamp(Math.ceil((flight(part)-[5.86,3.83,4.45][part])*2.75),0,6);
       const steps=samples+(part===0?6:0)+extra,n=part===2?benchCols:half;
       grid(steps,n,(u,v)=>{
         const w=part===2?u:(u+part)*.5,k=crest(w,part);
         const lip=rimS(k,part),t=v*flight(part),[s,line,y]=launch(part,k,t);
         const edge=part===2?min(k-throatA,throatB-k):min(k-left,right-k,abs(k-fork)+3.428*(1-S(1.19,2.891,t)));
         return [s,line,y,lipClock(lip,part)+t,k,0,part===2?1.249:1.578,3+part,edge,t,v,lip,k]
       })
     }
     // Water pulled off the main sheet at the projecting basalt shoulders.
     // These narrow curtains share the same draw and gravity as the core.
     if(!low)for(let id=0;id<3;id++){
       const count=high?8:5;
       for(let j=0;j<count;j++){
          const c=(j+.396+.21*sin(j*9.31))/count;
          const span=(.611+.893*hash(j+1,id+36))/(id===2?15:13);
          const kick=.91+2.783*hash(j+58,id+101),lean=-1.741+3.87*hash(j+354,id+2);
          grid(high?24:13,high?3:2,(u,v)=>{
             const q=clamp(c+span*(u-.5),.009,.991),k=crest(id===2?q:(id+q)*.5,id);
             const t=flight(id)*v,lip=rimS(k,id);
             const [s,line,y]=launch(id,k,t);
             const sep=v*(kick+.545*sin(k*.927+v*5.132)+.283*sin(k*.693+t*1.134));
             return [s+sep,line+v*(lean+.243*sin(k*.583+t*1.836)),y,
               lipClock(lip,id)+t,k,0,0,6+id,min(u,1-u),t,v,lip,k]
          })
       }
     }
     // Barrel-shaped tongues are closed around the tangent to each drop.
     // The cross section narrows as the water accelerates. Deeper in the
     // fall the sides atomise before the remainder reaches the pool.
     const spines=[[0,-9.93,1.63],[0,-3.63,1.32],[1,4.69,1.43],[1,9.43,1.53],
                   [2,7.31,.821],[2,10.83,1.182],[2,13.417,.756]];
     const rings=high?23:low?7:11,segments=high?7:low?4:5;
     for(const [id,k,radius] of spines){
       const duration=flight(id),lip=rimS(k,id);
       grid(rings,segments,(u,v)=>{
         const angle=TAU*u,t=duration*v;
         const [s,line,y]=launch(id,k,t);
         const across=cos(angle),forward=sin(angle);
         const dy=gravity*t,speed=sqrt(dy*dy+speeds[id]*speeds[id]);
         const scale=sqrt(speeds[id]/speed);
         const pulse=.91+.13*cos(t*4.91+k+angle*2)+.103*sin(3*angle-k*.91);
         const depth=pulse*forward*(.28*scale+.297+.421*v)*S(0,.54,t);
         const side=radius*across*(.54+.52*scale)*pulse;
         const shift=sin(t*2.27+k)*.29*S(.21,1.71,t);
         return [s+depth*dy/speed+shift,line+side,y+depth*speeds[id]/speed,
            lipClock(lip,id)+t,k+side*.758,0,0,6+id,2+.51*forward+.17*across,t,v,lip,k]
       })
     }
     const geometry=new T.BufferGeometry();
     for(const [attr,values,dims] of [['position',positions,3],['course10',courses,4],['detail10',details,4],['uv',lips,2]])
       geometry.setAttribute(attr,new T.Float32BufferAttribute(values,dims));
     geometry.setIndex(indices);geometry.userData.headwater=(waterIndices-lowerCount)/3;
     // Horizontal pools occlude geometry below their surface. The aerated
     // curtains can overlap and must not cut one another at triangle edges.
     geometry.addGroup(0,waterIndices,0);
     geometry.addGroup(waterIndices,indices.length-waterIndices,1);
     geometry.computeBoundingSphere();geometry.boundingSphere.radius+=4;
     return geometry
   }


   const uniforms={
     silverTime:waveTime,twilight10:nightMix,moon10:midnight9,sky10:duskMix,sun10:fx.dir,
     riverField:{value:flow},silhouette10:{value:horizon},noise10:{value:lut},ripples10:{value:seaTiles},
     rock10:{value:islandTextures.stone},sand10:{value:islandTextures.sand},
     haze10:{value:scene.fog.color},fog10:{value:scene.fog.density},detailTier:{value:2},
     screenHeight10:{value:624}
   };
   const climate=`
      uniform float silverTime,twilight10,moon10,fog10,detailTier;
      uniform vec3 sun10,sky10,haze10;
      uniform sampler2D noise10;
      const vec2 down10=vec2(.915,.4034538);
      const vec2 across10=vec2(-.4034538,.915);
      vec2 valley10(vec2 d){return vec2(dot(d,down10),dot(d,across10));}
      float unit10(float x){return clamp(x,0.,1.);}
      float power10(float x,float n){return pow(clamp(x,0.,1.),n);}
      vec3 air10(vec3 color,vec3 p){
        float distance10=length(cameraPosition-p)*fog10;
        vec3 dusk=vec3(.298,.239,.373)+vec3(.087,.044,.016)*sky10.x-vec3(.091,.072,.027)*sky10.y;
        color*=mix(vec3(1.),dusk,twilight10);
        color=mix(color,color*vec3(.157,.282,.361)+vec3(.001,.003,.006),moon10);
        return mix(color,haze10,1.-exp(-distance10*distance10));
      }
   `;
   const vary=`
     varying vec3 surface10;
     varying vec4 courseW,phaseW;
     varying vec2 exitW;
   `;
   const liquid=new T.ShaderMaterial({
     name:'银涧 · 折光、流水与冷雾',side:T.DoubleSide,transparent:true,depthWrite:true,uniforms,
     vertexShader:vary+`
       attribute vec4 course10,detail10;
       uniform float silverTime,detailTier;
       void main(){
         vec3 p=position;courseW=course10;phaseW=detail10;exitW=uv;
         float age=course10.x-silverTime,k=course10.y,run=course10.z;
         float dt=max(.0,detail10.z),drop=detail10.w;
         float wave=.62*sin(.413*p.x+.817*p.z-2.186*silverTime)+.38*sin(.738*p.z-.964*p.x-1.153*silverTime);
         p.y+=(1.-smoothstep(.0,.612,dt))*((.041+.036*run)*wave+.037*run*sin(age*6.05+.73*k));
         if(detailTier<.5&&detail10.x>8.5&&abs(position.y-476.28)<.002)p.y=position.y;
         if(detail10.x>2.5){
            // Long undulations follow the accelerating sheet; small droplets
            // detach with the same horizontal velocity as the parent stream.
            float twist=sin(.518*k+age*3.122)+.249*sin(age*5.612+1.539*k);
            float sweep=cos(age*3.517-.581*k)+.197*sin(1.916*k-age*4.956);
            vec2 slip=vec2(.915,.4034538)*twist+vec2(-.4034538,.915)*sweep*.411;
            float contact=1.-.49*smoothstep(.91,1.,drop);
            p.xz+=slip*(.229+dt*.108)*smoothstep(.028,2.116,dt)*contact;
         }
         surface10=p;
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }`,
     fragmentShader:climate+vary+`
       uniform sampler2D ripples10,riverField,silhouette10,rock10,sand10;
       vec2 inField10(vec2 p){return (p-vec2(39.,-24.))/vec2(115.,48.);}
       vec3 reflected10(vec3 ray,vec2 sk,float stage,vec2 wave){
          vec2 d=valley10(ray.xz+vec2(.00001));
          float heading=atan(d.y,d.x)*.1591549431;
          float site=stage>8.5?13.+smoothstep(-68.,-39.,sk.y)+smoothstep(-39.,-12.,sk.y):stage<.5?clamp((sk.x-49.)/9.6,0.,10.):stage<1.5?11.:12.;
          vec3 ridges=texture2D(silhouette10,vec2(heading,(site+.5)/16.)).rgb;
          float ridge=ridges.r*2.-1.+.153*wave.y;
          float skyPart=smoothstep(ridge-.077,ridge+.127,ray.y);
          vec3 sky=mix(vec3(.779,.86,.878),vec3(.173,.473,.731),smoothstep(.05,.946,ray.y));
          sky=mix(sky,vec3(.966,.612,.566)+sky10.y*vec3(-.473,-.298,.26),twilight10*.84);
          vec3 forest=mix(vec3(.014,.039,.026),vec3(.107,.164,.088),ridges.b);
          vec3 stone=vec3(.062,.073,.067)*(.71+ridges.b*.72);
          vec3 wall=mix(forest,stone,smoothstep(.06,.715,ridge));
          vec3 scene10=mix(wall,vec3(.323,.531,.582),ridges.g*.43);
          if(stage>1.5&&stage<2.5&&d.x<-.016){
            // The reflection of the two bright chutes falls in the plunge
            // pool. Distort the projected banks with the same ripples.
            float r=(sk.x-163.)/max(.021,-d.x);
            float bank=sk.y+d.y*r+wave.x*4.65;
            float h=r*ray.y;
            float silhouette=(1.-smoothstep(10.,14.,abs(bank+10.76)))*smoothstep(.0,28.,h)*(1.-smoothstep(130.,169.,h));
            silhouette+=.81*(1.-smoothstep(6.5,9.,abs(bank-11.631)))*smoothstep(.0,19.,h)*(1.-smoothstep(77.,102.,h));
            scene10=mix(scene10,vec3(.569,.675,.711)*(.861+.23*wave.y),unit10(silhouette));
          }
          return mix(scene10,sky,skyPart);
       }
       float roll10(float radius,float clock){return .016*sin(radius*.63-clock*1.832);}
       vec4 stream10(vec2 sk,float stage,vec3 eye,float dist){
          bool alpine=stage>8.5,river=stage<.5,lake=stage>1.5&&(!alpine||phaseW.w<.25);
          float clock=silverTime;
          float run=courseW.z;
          vec4 hydraulic=vec4(.0,.0,.5,.0);
          if(river)hydraulic=texture2D(riverField,inField10(sk));
          float depth=river?hydraulic.r*3.25:courseW.w;
          float deflect=(hydraulic.b-.5)*4.926;
          float edge=phaseW.y;
          float crest=lake?0.:smoothstep(-1.168,.064,phaseW.z);
          vec2 impact=sk-vec2(179.577,-10.211);
          vec2 impactB=sk-vec2(190.541,13.273);
          float inlet=length(impact*vec2(.074,.067));
          float inletB=length(impactB*vec2(.122,.106));
          if(inletB<inlet){impact=impactB;inlet=inletB;}
          if(!alpine&&!river&&!lake){
             impact=sk-vec2(162.144,10.418);
             inlet=length(impact*vec2(.246,.153));
          }
          float turbulence=alpine?run*.325:river?.0:1.-smoothstep(.253,1.692,inlet);
          if(alpine){
             // Small spreading plumes at the two mouths. Keep the centre
             // of the tarn transparent enough to resolve the stone shelf.
             vec2 a=sk-vec2(-42.4,-81.68),b=sk-vec2(-20.13,-59.94);
             impact=dot(a,a)<dot(b,b)?a:b;
             float surge=1.-smoothstep(.387,7.421,length(impact));
             float bore=clamp(-phaseW.z-2.,0.,1.);
             turbulence=max(turbulence,.708*surge*surge)+1.167*bore;
          }
          float radial=length(impact);
          vec2 towards=impact/max(.12,radial);
          float bow=hydraulic.g,wake=hydraulic.a;
          // Keep a trace of the aerated race through the two bends, and
          // entrain air again at the front of the lower sill.
          float race=alpine?smoothstep(.18,.84,run):0.;
          if(!alpine&&!river&&!lake){
             race=smoothstep(154.,168.,sk.x)*smoothstep(.025,.81,edge);
             turbulence=max(turbulence,.42*race);
          }
          float froth=unit10(bow+wake+turbulence+.432*run+.13*crest);
          float age=courseW.x-clock;
          float line=courseW.y+deflect;
          vec2 q=vec2(age*.163,line*.101);
          if(lake)q=sk*.048+vec2(-.0113,.0071)*clock+towards*roll10(radial,clock);
          if(alpine&&lake){
             q+=towards*(.021*sin(radial*2.187-3.826*clock))*(1.-smoothstep(1.,14.,radial));
          }
          vec3 swirl=texture2D(noise10,q*vec2(.429,.864)).rgb;
          vec2 curl=(swirl.gr-.492)*(.131+.217*froth);
          vec4 swell=texture2D(ripples10,q+curl);
          vec4 surface=texture2D(ripples10,q.yx*vec2(2.191,1.186)+.67*curl.yx+vec2(.0,.015)*clock);
          vec3 grains=texture2D(noise10,vec2(q.x*.981,q.y*1.237)+swirl.rg*.088).rgb;
          vec2 ripple=1.516*(swell.rg-.5)+.922*(surface.gr-.5)+.883*(grains.gb-.5);
          float shadow=0.;
          vec3 chops=texture2D(noise10,sk*.192+vec2(-.119,.073)*clock+swell.gr*.112).rgb;
          if(river){
             // A compressed bow and a pair of soft eddies, stirred and
             // deflected independently instead of a ring around the rock.
             vec2 shift=(swirl.rg-.5)*1.939+(grains.gr-.5)*.926+ripple*.387;
             vec4 curlField=texture2D(riverField,inField10(sk+shift));
             bow=mix(bow,curlField.g,.773);
             wake=mix(wake,curlField.a,.682);
             vec2 sunlight=valley10(sun10.xz)/max(.35,sun10.y);
             float headDepth=texture2D(riverField,inField10(sk+sunlight*1.241+.116*ripple)).r;
             shadow=.437*(1.-smoothstep(.0,.372,headDepth))+.187*(1.-smoothstep(.0,2.136,edge));
          }
          // Elliptical wave fronts advect away from the nearer impact.
          // Distortion prevents a regular series of bright concentric rings.
          float wakeBand=0.;
          if(!river){
             float scale10=alpine?.827:lake?.56:.894;
             float orbit=scale10*length(impact*vec2(.96,1.19));
             float waveRoll103=orbit*3.61-clock*4.27+1.3*swirl.g+.93*chops.r;
             float edge10=smoothstep(.73,2.64,orbit)*(1.-smoothstep(3.08,9.51,orbit));
             wakeBand=edge10*smoothstep(.58,.972,sin(waveRoll103));
             ripple+=towards*edge10*.187*cos(waveRoll103);
          }
          float roll=sin(2.127*radial-clock*4.317+swirl.g*2.011);
          ripple+=vec2(.677*chops.g-.339,.781*chops.b-.391)*(.66+.931*froth);
          float bead=sin(3.85*line+.81*grains.g+5.411*age);
          ripple.x+=.102*bead*(bow+run);
          ripple+=towards*roll*(turbulence*.61+(lake?.033:.0));
          ripple.y+=deflect*.253;
          float grade=run*1.227;
          vec2 gradient=down10*(grade+ripple.x*(.386+.813*froth))+across10*ripple.y*(.371+.964*froth);
          if(alpine){
            vec2 along=down10*exitW.x+across10*exitW.y;
            gradient=along*grade*1.267+gradient-down10*grade;
          }
          vec3 normal=normalize(vec3(gradient.x,1.,gradient.y));
          if(dot(normal,eye)<.0)normal=-normal;
          vec3 ray=reflect(-eye,normal);
          float cosV=clamp(dot(normal,eye),.003,1.);
          float fresnel=.047+.87*power10(1.-cosV,4.36);
          vec3 reflection=reflected10(ray,sk,stage,ripple);
          float sunlight=unit10(dot(normal,sun10))*(1.-shadow);
          float sunAlignment=max(0.,dot(ray,sun10));
          float specular=(.226*power10(sunAlignment,66.)+2.691*power10(sunAlignment,615.))*sunlight;
          vec3 deep=lake?vec3(.003,.071,.078):vec3(.004,.071,.069);
          deep*=.333+1.267*swirl.r+.286*chops.r;
          float wash=.109+.592*swirl.g+.348*grains.r;
          deep=mix(deep,vec3(.019,.163,.163),.28*wash);
          vec3 bedColor=vec3(.172,.247,.172);
          if(dist<298.){
            float bedFade=1.-smoothstep(177.,298.,dist);
            // Snell displacement to the measured bed; near the edge the
            // rendered gravel and submerged rock still show through.
            vec3 under=refract(-eye,normal,.7502);
            vec2 shift=under.xz*min(2.51,depth)/max(.419,-under.y);
            vec2 p=surface10.xz+shift+.104*ripple;
            float otherDepth=river?texture2D(riverField,inField10(sk+valley10(shift))).r*3.25:depth;
            float stone=texture2D(rock10,p*.431).g;
            float grain=texture2D(sand10,p*.176).r;
            float coarse=.56*stone+.44*grain;
            float exposed=1.-smoothstep(.07,.955,otherDepth);
            vec3 sand=vec3(.279,.288,.203)*(.227+2.613*coarse);
            vec3 cobble=vec3(.171,.204,.168)*(.141+3.137*stone);
            float caustic=texture2D(ripples10,p*.209+curl*.302+clock*.017).b;
            bedColor=mix(sand,cobble,exposed*.741+.191)*vec3(.794,1.036,.903);
            bedColor*=.62+.38*sunlight+1.632*caustic*sunlight;
            bedColor=mix(vec3(.172,.247,.172),bedColor,bedFade);
            depth=mix(depth,otherDepth,.377*bedFade);
          }
          vec3 absorption=exp(-vec3(1.289,.574,.672)*max(.028,depth)/max(.376,cosV));
          vec3 transmit=mix(deep,bedColor,absorption);
          transmit*=.378+.225*sunlight+.423*swirl.r+.218*grains.r+.241*surface.a+.272*chops.r;
          transmit+=vec3(.006,.023,.026)*(.142+swirl.g)*clamp(depth-.416,.0,1.);
          float mirror=clamp(fresnel*(.841+.463*swirl.r)+.012+.033*run+.042*swell.b,0.,.91);
          vec3 c=mix(transmit,reflection,mirror);
          c+=vec3(1.,.871,.665)*specular;
          // Fine aeration is confined to obstacles, hydraulically steep
          // reaches and landing zones. Glassy water remains between them.
          float drive=.754*bow+.866*wake+.675*turbulence;
          float races=smoothstep(.239,.704,swirl.r+.33*(swell.a-.5));
          float strip=texture2D(noise10,vec2(q.x*.374,q.y*1.153)+curl*.368).g;
          float aeration=drive+.356*run*(.057+.824*races)*(.463+.812*strip);
          aeration+=crest*(.214+.351*strip)+.087*(1.-smoothstep(.0,.294,depth))*run;
          aeration+=.247*run*smoothstep(.372,.801,chops.g+.107*surface.b);
          float lather=swirl.g*.237+surface.b*.567+.349*strip+.261*swell.a+.406*swell.b+.744*(grains.g-.403);
          float bubbles=smoothstep(.306,.91,aeration*(.424+lather));
          float veins=smoothstep(.231,.612,aeration)*smoothstep(.468,.781,strip+.414*swell.b+.137*grains.b);
          float foam=unit10(.57*bubbles+.34*veins+.117*drive);
          if(dist<248.&&froth>.064){
             vec2 rippleSpace=q*vec2(3.16,2.334)+.177*curl.gr+.027*surface.rg;
             vec3 foamBreak=texture2D(noise10,rippleSpace).rgb;
             float flake=smoothstep(.379,.726,foamBreak.g*.728+foamBreak.b*.39);
             float atomized=unit10(.31*run+.73*drive+.17*crest)*(1.-smoothstep(183.,248.,dist));
             float vacant=unit10(1.-abs(foam-.473)*1.44);
             foam=unit10(foam+atomized*vacant*(1.17*flake-.621)+.097*drive*flake);
             foam*=.813+.314*chops.b;
             foam+=unit10(.044+run*.32+drive*.36)*smoothstep(.528,.733,.74*chops.g+.25*foamBreak.g+.32*surface.b)*(1.-smoothstep(183.,248.,dist));
          }
          vec3 white=mix(vec3(.351,.527,.538),vec3(.88,.947,.948),unit10(.346+.434*sunlight+.472*swirl.g-.18));
          c=mix(c,white*(.773+.248*surface.g+.119*chops.b),unit10(foam));
          c*=1.-shadow*(.827-.374*unit10(foam));
          if(!river){
             vec2 runUV=vec2(line*.583+.116*curl.g,age*.387);
             vec3 trail10=texture2D(noise10,runUV+vec2(.052*swirl.g,.044*surface.b)).rgb;
             float streamers=smoothstep(.31,.89,.54*trail10.r+.46*strip+.166*swirl.b);
             float return10=wakeBand*smoothstep(.29,.78,trail10.g+.236*chops.r);
             vec3 churn=mix(vec3(.37,.636,.669),vec3(.851,.937,.933),streamers);
             float suds=.396*return10+(.16+.33*streamers)*turbulence+
                  race*(.091+.32*streamers);
             c=mix(c,churn,clamp(suds,.0,.787));foam=max(foam,clamp(.81*suds,.0,1.));
          }
          float alpha=mix(.306,.771,smoothstep(.016,2.423,depth));
          alpha=unit10(alpha+.56*mirror+.36*foam+.109*run+.113*crest);
          // Sub-pixel shore scallops follow the margin cut into the terrain.
          float fringe=river?smoothstep(-1.129,-.163,edge+(swirl.g-.55)*.327):lake?smoothstep(-1.261,.01,edge):smoothstep(-.581,.131,edge);
          if(alpine){
            c=mix(c,vec3(.034,.175,.179)*(.721+.51*swirl.g),.246*smoothstep(1.7,6.,depth));
            float strike=clamp(-phaseW.z-2.,0.,1.);
            float sheet=clamp(run*.854+.56*strike,0.,1.);
            float threads=smoothstep(.27,.76,.57*strip+.39*swirl.g+.228*surface.g);
            float side=1.-smoothstep(.235,1.429,depth);
            vec3 whiteRock=mix(vec3(.293,.539,.543),vec3(.921,.962,.954),threads);
            c=mix(c,whiteRock,sheet*(.176+.294*threads+.118*strike));
            c*=1.-side*(.138+.111*grains.r);
            alpha=unit10(alpha+sheet*.178);
            fringe=smoothstep(.013,.277,depth+.148*(swirl.r-.527));
          }
          return vec4(c,alpha*fringe);
       }


       // Two low ridges stir up faster streaks under a continuous curtain.
       float rivulet10(float lane,float t,float drift){
          float separation=min(abs(lane-6.447+drift),abs(lane-12.773-.71*drift));
          return (1.-smoothstep(.18,1.57,separation))*(1.-smoothstep(.61,3.57,t));
       }
       vec4 sheet10(vec3 eye){
          float t=phaseW.z,q=phaseW.w,age=courseW.x-silverTime;
          float line=courseW.y,frag=smoothstep(.27,3.86,t);
          // Longitudinal channels persist in the sheet. Faster ribbons
          // stretch apart as they fall and resolve into sprays near the pool.
          float ridge=texture2D(noise10,vec2(.081*line,.0046*silverTime)).r;
          float lane=texture2D(noise10,vec2(.0331*line,.0077*silverTime)).g;
          vec2 p=vec2(.084*line,.067*age);
          vec3 drape=texture2D(noise10,p*vec2(.563,.491)).rgb;
          vec3 cloud=texture2D(noise10,vec2(line*.0341,age*.219)+drape.gr*.062).rgb;
          float drift=(drape.g-.5)*(.016+.091*frag)+.011*sin(p.y*36.+line*.814)+.088*(cloud.g-.5)*frag;
          vec3 strands=texture2D(noise10,vec2(p.x+drift,.048*age)).rgb;
          vec3 lace=texture2D(noise10,vec2(p.x*2.871+drift*1.187,.167*age+.117*drape.g)).rgb;
          vec3 drop=texture2D(ripples10,p*vec2(3.32,4.471)+strands.rg*.112).rgb;
          float ribs=.476*lane+.213*ridge+.263*strands.g+.243*(cloud.g-.477);
          float body=smoothstep(.282,.708,ribs+.216*(drape.g-.5));
          float fine=smoothstep(.263,.786,.41*strands.b+.591*lace.g+.129*drop.b);
          float streak=.358*lace.g+.389*strands.g+.263*drop.g;
          float gloss=power10(dot(eye,normalize(vec3(.62+.21*drop.x,.263,.43+.44*strands.y))),8.);
          float cut=smoothstep(.37,.661,cloud.r*.33+.417*body+.343*streak);
          // Air pockets and rope-like currents share the measured travel
          // time with the lip. Their contrast builds toward the spray zone.
          vec2 runUV=vec2(.32*line+.67*drift,.83*age);
          vec3 boil=texture2D(noise10,runUV+.19*cloud.gr).rgb;
          float breakUp=smoothstep(.18,.91,q);
          float pulse=sin(age*11.32+2.217*line+2.47*drape.g);
          float throat=abs(phaseW.x-5.)<.1?rivulet10(line,t,cloud.r-.5):0.;
          float whitening=unit10(.079+.167*frag+.217*body+.174*streak+.146*fine+.055*gloss+.247*(cloud.g-.433)+
             .183*breakUp*(boil.r-.21)+.046*pulse+.091*throat);
          vec3 c=mix(vec3(.041,.143,.161),vec3(.783,.862,.907),whitening);
          c*=.334+.234*strands.g+.193*ridge+.261*lace.r+.339*cloud.r;
          c+=vec3(.133,.157,.166)*fine*cut;
          float boundary=phaseW.y+(drape.g-.493)*(.921+3.79*q)+(lace.g-.5)*(.316+1.873*frag);
          float secondary=1.-step(.1,abs(phaseW.x-5.));
          float feather=smoothstep(-.067,.448+(2.1-secondary*.843)*frag,boundary);
          float weight=.281+.177*body+.178*streak+.163*fine+.326*cut;
          float alpha=feather*mix(.982,weight,clamp(.777*frag+.12,.0,1.));
          if(phaseW.x>5.5){
             float rim=smoothstep(.0,.189,phaseW.y+.183*(strands.g-.5));
             alpha=rim*smoothstep(.051,.862,t)*(.11+.49*body+.227*fine)*smoothstep(.18,.732,drape.g+.061);
             c+=vec3(.101,.103,.084)*streak;
          }
          if(phaseW.x>5.5&&phaseW.y>1.1){
             float flank=smoothstep(1.33,2.63,phaseW.y);
             c*=.62+.28*flank+.261*streak;
             alpha=smoothstep(.0,.474,t)*(.36+.27*body+.23*fine)*(.56+.34*flank);
          }
          float shred=smoothstep(.216,.712,.44*cloud.g+.31*drape.g+.31*strands.r+.28*body);
          alpha*=mix(1.,.17+.918*shred,frag*.721);
          if(phaseW.x<5.5){
             float wetCore=smoothstep(.46,1.89,phaseW.y);
             alpha=max(alpha,wetCore*(.687-.246*breakUp+.132*boil.g));
             c*=.962+.131*boil.b-.067*throat;
          }
          float atom=texture2D(noise10,vec2(line*.222+drift,age*.767+drape.g*.211)).g;
          c*=.867+.291*atom;
          alpha*=.914+.176*atom;
          // Separate the narrow lower race into twisting tendrils past
          // the rounded lip. No fixed longitudinal alpha cutouts.
          if(secondary>.5){
             float neck=smoothstep(.13,1.17,t);
             float ropes=smoothstep(.12,.93,.43+.34*sin(2.96*line+drift*6.+.49*sin(age*4.47))+.21*boil.g);
             alpha*=1.-neck*.48*(1.-ropes);
             c*=1.-neck*(.238-.257*ropes);
          }
          float impact=smoothstep(.913+.057*boil.b,1.,q);
          c=mix(c,vec3(.784,.869,.871),impact*.471);
          alpha*=1.-.173*impact;
          return vec4(c,unit10(alpha));
       }
       // Beyond the grove only the outline and moving highlights resolve.
       // Avoid the bed, probe and subpixel foam lookups for these fragments.
       vec4 distant10(vec2 sk){
         float mode=phaseW.x,fall=smoothstep(.025,.994,phaseW.z);
         float k=courseW.y,age=courseW.x-silverTime;
         vec3 streak=texture2D(noise10,vec2(k*.087,age*.041)).rgb;
         vec3 broad=texture2D(noise10,sk*.037+vec2(.007*silverTime,.0)).rgb;
         float fade=smoothstep(-.536,.377,phaseW.y);
         float strike;
         if(mode>8.5)strike=clamp(-phaseW.z-2.,0.,1.);
         else if(mode<.5)strike=texture2D(riverField,inField10(sk)).g;
         else if(mode<1.5)strike=1.-smoothstep(1.,8.,length(sk-vec2(162.,10.4)));
         else strike=1.-smoothstep(5.,18.,min(length(sk-vec2(180.,-10.)),length(sk-vec2(191.,13.))));
         float foam=unit10(.84*strike+.54*courseW.z*streak.g);
         vec3 tint=mix(vec3(.012,.121,.117)*(.571+.848*broad.g),vec3(.624,.814,.782),foam);
         vec3 white=vec3(.647,.733,.761)*(.193+.806*streak.g+.332*streak.r);
         if(mode>8.5)tint=mix(tint,white,smoothstep(.08,.917,courseW.z)*.58);
         if(mode<2.5||mode>8.5)return vec4(tint,fade*(.762+.208*streak.g));
         float t=phaseW.z;
         vec3 speck=texture2D(noise10,vec2(k*.283+streak.r*.14,age*.313)).rgb;
         float film=smoothstep(.244,.861,.51*streak.g+.419*speck.g+.341*broad.g);
         float tear=smoothstep(.117,.783,.583*streak.b+.334*speck.r+.364*broad.r);
         float w=phaseW.y+(streak.g-.498)*(.68+phaseW.w*3.287);
         float a=smoothstep(-.246,.527+1.063*fall,w)*(.713+.213*film)*(.52+.537*tear);
         if(abs(mode-5.)<.1)a=max(a,.67*smoothstep(.12,1.84,phaseW.y));
         if(mode>5.5)a*=smoothstep(.061,.596,t)*.657;
         vec3 stem=mix(vec3(.11,.283,.314),white,.27+.61*film);
         stem*=.812+.313*speck.r+.197*streak.b;
         return vec4(mix(tint,stem,smoothstep(0.,.446,t)),a);
       }
       void main(){
          vec2 sk=valley10(surface10.xz+vec2(670.,710.));
          vec3 delta=cameraPosition-surface10;
          float distance10=max(.001,length(delta));
          vec3 view=delta/distance10;
          float mode=phaseW.x;
          vec4 water;
          if(detailTier<.5)water=distant10(sk);
          else if(mode<2.5||mode>8.5)water=stream10(sk,mode,view,distance10);
          else{
             water=sheet10(view);
             if(phaseW.z<.927&&mode<5.5){
               vec4 top=stream10(exitW,step(4.5,mode),view,distance10);
               water=mix(top,water,smoothstep(.0,.927,phaseW.z));
             }
          }
          if(water.a<.026)discard;
          gl_FragColor=vec4(air10(water.rgb,surface10),water.a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
   });
   liquid.forceSinglePass=true;


   // Physical launch arcs. Split off a small fraction as high-ranging
   // microdroplets and lift the slower condensed spray with the valley wind.
   let randomState=914183;
   const rand=(a=0,b=1)=>a+(b-a)*((randomState=(Math.imul(randomState,1664525)+1013904223)>>>0)/4294967296);
   function spindrift(){
     const origin=[],weather=[],flightPath=[],order=[[],[],[]];
     const headwater=[];
     for(const [i,r] of catchment11.streams.entries()){
        for(const t of (i===0?[12.8,24,30]:i===1?[11.7,26,32.6]:[29,43,60,74.5])){
           const p=r.at(t),a=r.at(t+.81);
           const vx=a.s-p.s,vz=a.k-p.k,d=hypot(vx,vz);
           headwater.push({p,vx:vx/d,vz:vz/d,big:i===2})
        }
     }
     const push=(s,k,y,type,w,period,dx,dy,dz,dy1=0)=>{
       const p=spot(s,k,y);
       const id=origin.length/3;
       order[type===2&&w>7?0:type===3||type===2?1:2].push(id);
       origin.push(p.x,p.y,p.z);weather.push(rand(),1/period,type,w);
       flightPath.push(C*dx-D*dz,dy,D*dx+C*dz,dy1)
     };
     for(let id=0;id<3;id++){
       const duration=flight(id),fraction=id===1?.81:id===0?1:.722;
       const count=(liteDevice?424:782)*fraction;
       for(let j=0;j<count;j++){
          const u=rand(),k=crest(id===2?u:(id+u)*.5,id);
          const lip=rimS(k,id),[s,line]=launch(id,k,duration);
          const speed=rand(.948,1.117);
          push(lip,k,startY(id),0,rand(.06,.227),duration*rand(.93,1.09),
            (s-lip)*speed,startY(id)-targetY(id)+.16,line-k+rand(-2.38,2.972));
       }
       for(let j=0;j<(liteDevice?67:139)*fraction;j++){
          const u=rand(),k=crest(id===2?u:(id+u)*.5,id),a=rand(.886,duration-.431);
          const [s,line,y]=launch(id,k,a),w=rand(1.351,4.963),life=rand(.272,.681);
          push(s+rand(-.87,1.164),line+rand(-.642,.621),y,3,w,life,
            life*speeds[id]*rand(.817,1.24),-min(y-targetY(id)-.03,(gravity*a+2)*life),rand(-1.267,1.173))
       }
       for(let j=0;j<count*.683;j++){
          const u=rand(),k=crest(id===2?u:(id+u)*.5,id);
          const [s,line]=launch(id,k,duration);
          const height=rand(.281,5.63)*fraction;
          push(s+rand(-2.41,2.187),line+rand(-2.32,2.327),targetY(id)+.096,
             1,rand(.087,.391),sqrt(8*height/gravity),rand(-2.86,6.71),height,rand(-4.446,4.329))
       }
       for(let j=0;j<(liteDevice?37:69)*fraction;j++){
          const u=rand(),k=crest(id===2?u:(id+u)*.5,id);
          const [s,line]=launch(id,k,duration);
          push(s+rand(-3.41,1.95),line+rand(-3.73,3.52),targetY(id)+rand(.239,2.085),
             2,rand(7.12,18.513)*fraction,rand(3.721,9.145),rand(-2.38,16.702)*fraction,
             rand(5.331,22.681)*fraction,rand(-6.744,9.441)*fraction)
       }
     }
     // A wind-broken plume traces the impact and the two shoulders of
     // the lip, so the intermediary terrace reads even from the lake.
     for(let j=0;j<(liteDevice?85:166);j++){
       const t=rand(-1,1),k=10.28+t*4.19;
       const s=lowerLip(k)-rand(.23,5.22),r=rand(.5,1.71),h=rand(.26,1.95);
       push(s,k,ledgeY+.04,1,rand(.064,.289),sqrt(8*h/gravity),r,h,t*rand(.6,2.15));
       if(j%4===1)push(s-.171,k,ledgeY+.48,2,rand(2.05,5.88),rand(1.07,2.13),
          rand(.8,3.21),rand(.85,3.83),t*rand(.67,3.16))
     }
     // Spray curling over the downstream rim remains visible below the
     // terrace from the much lower viewing deck. Start the fine mist in
     // the whitewater, then send it up and away from the incoming column.
     for(let j=0;j<(liteDevice?34:72);j++){
       const k=rand(6.03,14.59),a=rand(-1,1),u=rand(.24,1.39);
       push(lowerLip(k)-u,k,ledgeY+.145,2,rand(3.17,7.346),rand(1.41,3.42),
          rand(1.37,5.11),rand(2.13,6.43),a*rand(1.93,4.91));
       const h=rand(.417,2.571);
       push(lowerLip(k)-.21,k,ledgeY+.051,1,rand(.083,.252),
          sqrt(8*h/gravity),rand(1.13,3.68),h,a*1.731,-.76)
     }
     // Jet impact throws a fast, low crown in front of the submerged
     // core. Fine vapor rolls outward from the same splash zone.
     for(const [id,k] of [[0,-9.93],[0,-3.63],[1,4.69],[1,9.43],[2,7.31],[2,10.83],[2,13.417]]){
       const [s,k0]=launch(id,k,flight(id)),Y=targetY(id);
       for(let j=0;j<(liteDevice?26:52);j++){
          const a=rand(-2.61,2.61),h=rand(.53,3.48),r=rand(1.939,6.172);
          push(s+rand(-.77,.74),k0+rand(-.92,.94),Y+.044,1,rand(.12,.469),
               sqrt(8*h/gravity),.514+r*cos(a),h,r*sin(a))
       }
       for(let j=0;j<(liteDevice?7:13);j++){
          const a=rand(-2.61,2.61),r=rand(1.839,5.91);
          push(s+rand(-.818,.853),k0+rand(-1.233,1.149),Y+.267,2,rand(3.321,7.61),rand(.82,2.479),
             1.41+r*cos(a),rand(1.474,6.518),r*sin(a))
       }
     }
     for(const {p,vx,vz,big} of headwater){
        for(let j=0;j<(big?48:47);j++){
          const w=rand(-.57,.57)*p.r,run=rand(.361,1.479);
          const u=p.s-vz*w,v=p.k+vx*w;
          const h=catchment11.profile(u,v).h;
          const H=catchment11.profile(u+run*vx,v+run*vz).h;
          const rise=rand(.057,big?.85:.693);
          push(u,v,h+.031,1,rand(.026,.128),sqrt(8*rise/gravity),vx*run,rise,vz*run,min(0,H-h));
          if(j%4===2)push(u,v,h+.401,2,rand(1.429,big?4.31:3.36),rand(.72,1.937),
            vx*1.637,rand(.537,1.409),vz*1.637)
        }
     }
     for(const {s,k,r,drift,fluid} of wet){
       if(r<.353)continue;
       const n=(liteDevice?9:19)*fluid*(.59+r);
       const amount=.274+.525*sample(fluxAt,s);
       for(let j=0;j<n;j++){
          const angle=rand(-2.014,2.127),dx=-r*cos(angle),dz=r*sin(angle),d=rand(.173,.823);
          const h=rand(.061,.436)*amount*sqrt(r);
          push(s+dx,k+dz,brook(s+dx)+.074,1,rand(.023,.117),sqrt(8*h/gravity),d,h,d*drift+.29*dz,brook(s+dx+d)-brook(s+dx))
       }
     }
     const g=new T.BufferGeometry();
     for(const [key,val,dims] of [['position',origin,3],['weather10',weather,4],['launch10',flightPath,4]])
       g.setAttribute(key,new T.Float32BufferAttribute(val,dims));
     g.setIndex(order[0].concat(order[1],order[2]));
     g.userData.haze=order[0].length;g.userData.aerosol=order[0].length+order[1].length;
     g.computeBoundingSphere();g.boundingSphere.radius+=55;
     const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
       vertexShader:`
        attribute vec4 weather10,launch10;
        uniform float silverTime,screenHeight10;
        varying vec4 droplet10;varying vec3 sprayP;
        void main(){
          float t=fract(weather10.x+silverTime*weather10.y);
          float type=weather10.z;
          vec3 p=position;
          float fade=smoothstep(.0,.213,t)*(1.-smoothstep(.614,1.,t));
          p.xz+=launch10.xz*t;
          if(type<.5){p.y-=launch10.y*t*t;fade*=.731;}
          else if(type<1.5){p.y+=launch10.y*4.*t*(1.-t)+launch10.w*t;fade*=.863;}
          else if(type>2.5){p.y+=launch10.y*t;fade*=.145;}
          else{
             p.y+=launch10.y*t+.536*sin(6.181*t+weather10.x*22.);
             p.xz+=vec2(.36,.563)*sin(t*8.+weather10.x*41.671);
             fade*=weather10.w>7.?.197:.346;
          }
          vec4 eye=modelViewMatrix*vec4(p,1.);
          float pixels=.5*projectionMatrix[1][1]*screenHeight10*weather10.w/max(.17,-eye.z);
          if(type>1.5)pixels*=.571+.988*t;
          droplet10=vec4(weather10.x,type,fade*smoothstep(.21,1.238,pixels),t);
          sprayP=p;
          gl_PointSize=clamp(pixels,1.,type>1.5?169.:13.);
          gl_Position=projectionMatrix*eye;
        }`,
       fragmentShader:climate+`
        varying vec4 droplet10;varying vec3 sprayP;
        void main(){
          vec2 p=gl_PointCoord-.5;
          if(droplet10.y<.5)p.x*=1.63;
          float radial=length(p);if(radial>.5)discard;
          float alpha=droplet10.z*(1.-smoothstep(.0,.492,radial));
          if(droplet10.y>1.5){
             vec3 vapor=texture2D(noise10,p*.386+vec2(droplet10.x*4.378,silverTime*.0271)).rgb;
             alpha*=smoothstep(.173,.83,.723*vapor.r+.387*vapor.g);
          }
          if(alpha<.009)discard;
          gl_FragColor=vec4(air10(vec3(.793,.879,.926),sprayP),alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
     });
     const points=new T.Points(g,mat);
     points.name='银涧 · 弓形飞沫与雾羽';points.renderOrder=4;
     points.onBeforeRender=renderer=>{uniforms.screenHeight10.value=renderer.getRenderTarget()?.height||canv.height};
     out.add(points);
     return points
   }
   const levels10=[geometry(0),geometry(1),geometry(2)];
   const curtain=new T.ShaderMaterial({
      name:'银涧 · 破水帘与曳丝',transparent:true,depthWrite:false,side:T.DoubleSide,
      uniforms,vertexShader:liquid.vertexShader,fragmentShader:liquid.fragmentShader
   });
   curtain.forceSinglePass=true;
   const sheet=draw(out,levels10[0],[liquid,curtain],'银涧 · 崖唇与双瀑',false);
   sheet.renderOrder=2;
   const spray=spindrift();
   out.userData.silver={levels:levels10.map(g=>g.index.count/3),boulders:riverRocks10.length,wet:wet.length};
   detailCallbacks.push((camera,q)=>{
      const p=camera.position;
      const heightFromMiddle=abs(p.y-(.5*(lipY+lakeY)+13.8));
      const foot=hypot(p.x+521,max(0,heightFromMiddle-.5*max(0,lipY-lakeY-168)),p.z+647);
      const head=hypot(max(0,abs(p.x+661)-61),max(0,abs(p.y-465)-49),max(0,abs(p.z+751)-59));
      const d=min(foot,head);
      out.visible=d<1670;
      if(!out.visible)return;
      uniforms.fog10.value=scene.fog.density;
      uniforms.haze10.value=scene.fog.color;
      const level=d>(q===0?278:429)?0:d<(q===2?217:q===1?142:92)?2:1;
      if(sheet.geometry!==levels10[level])sheet.geometry=levels10[level];
      uniforms.detailTier.value=level;
      const geom=spray.geometry;
      spray.visible=d<(q===2?781:q===1?647:484);
      if(spray.visible){
         const n=d>(q===2?429:q===1?324:209)?geom.userData.haze:
               d>(q===2?257:q===1?181:131)?geom.userData.aerosol:geom.index.count;
         if(geom.drawRange.count!==n)geom.setDrawRange(0,n)
      }
   });
   return out
 }
 const cataract=silverCreek();
 // All three meshes have now been baked. Only water level lookup and
 // the small observer sample remain live; discard the survey scratch.
 catchment11.records.length=0;
 const sourceSurvey11=Object.freeze({level:catchment11.level,join:catchment11.join,
   streams:catchment11.streams,wet:catchment11.wet,waterAt:catchment11.waterAt});


 // The waterfall amphitheatre has a steep, outward-facing toe. Build
 // overlapping slabs into measured contours, rather than scattering loose
 // boulders against the wall. Local u follows a ledge, v points into air.
 function escarpment103(){
   const apron=group('银涧 · 湿岩承台与峡壁岩带',root);
   const chunks=[],terrain=(s,k)=>field(tops,-670+s*C-k*D,-710+s*D+k*C,-100);
   let serial=9827;
   const rand=(a,b)=>L(a,b,hash(serial++,743));
   const C0=spot(183,3,211);
   const slabForms=[
      [[-1,-.61],[-.97,.13],[-.78,.64],[-.4,.81],[.09,1],[.62,.87],[.93,.59],[1,-.22],[.76,-.81],[.24,-1],[-.52,-.91]],
      [[-.71,-.89],[-1,.01],[-.89,.53],[-.43,.9],[-.07,.87],[.39,1],[.74,.72],[1,.41],[.87,-.43],[.47,-.98],[-.25,-.99]]
   ];
   for(const wall of [-1,1,0]){
     const vertices=[],normals=[],inks=[],lifts=[],shore=[],indices=[],coarse=[];
     let blocks=0;const links=[];
     function triangle(p,q,r,light,tag){
       const a=vertices.length/3;
       const n=new V().crossVectors(new V().subVectors(q,p),new V().subVectors(r,p)).normalize();
       for(const v of [p,q,r]){
         if(!v.sum){v.sum=new V();v.id103=links.length}
         v.sum.add(n);links.push(v.sum);
         vertices.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);
         const m=light*v.shade;
         inks.push(m*(1-.139*v.lichen),m*(.961+.132*v.lichen),m*(.899-.206*v.lichen));
         lifts.push(82);shore.push(tag)
       }
       indices.push(a,a+1,a+2)
     }
     function rib(u,face,top,w,d,h,cap=false){
       const shape=slabForms[serial%2],color=rand(1.21,1.84),lean=rand(-.18,.24);
       const skew=rand(-.11,.11),offset=rand(-.18,.19);
       const slices=[[-1.16,.56,-.98],[-.73,.82,-.19],[-.474,1,0],
          [-.336,.915,-.132],[-.278,1.041,.014],[-.141,.98,.039],[-.049,.902,-.022],[0,.71,-.124]];
       const wet=cap?.38:wall?rand(.03,.204):rand(.18,.38);
       const sample=(i,j)=>{
          const [z,r,front]=slices[j],a=shape[i][0],b=shape[i][1],l=r+rand(-.074,.039);
          let du=w*(a*l+z*lean+b*skew),v=d*(b*l+front+z*offset);
          let y=top+z*h+du*.162-d*.19*b+rand(-.032,.036)*min(21,h)+.063*h*sin(a*2.51+b+skew*8.);
          const k=wall?wall*max(28.6,face-v):cap?max(.67,u+du):Math.sign(u)*max(15.54,abs(u+du));
          let s=wall?u+du:face+v;
          if(cap){
             // Leave the falling stream and its splash margin open. Cap
             // the top of the buttress under the wetted part of the lip.
             y=min(y,abs(k-10.23)<7.35?195.133:198.072);
             if(k>4.25&&k<17.24)s=min(s,169.47+1.081*sqrt(max(0,196.7-y)));
             s=min(s,182.332);
          }
          const p=spot(s,k,y);
          p.shade=rand(.819,1.143)*(.67+.33*S(-.83,-.12,z));
          p.lichen=j>5?max(0,(N(s*.082,k*.156)-.428)*2.271):0;
          return p
       };
       const rings=slices.map((_,j)=>shape.map((p,i)=>sample(i,j)));
       const first=rings[0],last=rings[rings.length-1];
       const centre=spot(wall?u:face,wall?wall*face:u,cap?min(abs(u-10.23)<7.35?195.1:197.94,top+.12):top+min(.24,.03*h));
       centre.shade=1;centre.lichen=rand(.134,.693);
       let embedded=false;
       for(const p of first)if(field(tops,p.x,p.z,-100)>p.y+.25)embedded=true;
       if(!embedded)return;
       const start=indices.length;
       const skin=typeof Skins10==='undefined'?null:Skins10.create(0,0,0,h*.78);
       const cc=centre.toArray();
       for(let i=0;i<shape.length;i++){
          const q=(i+1)%shape.length;
          for(let j=0;j<rings.length-1;j++){
             const a=rings[j][i],b=rings[j][q],c=rings[j+1][q],e=rings[j+1][i];
             const l=color*[.91,.98,.841,.714,.946,1.071,.929][j];
             if(wall!==-1){
               triangle(a,c,b,l,wet);triangle(c,a,e,l,wet)
             }else{
               triangle(a,b,c,l,wet);triangle(c,e,a,l,wet)
             }
             if(j>=5)skin?.(a.toArray(),b.toArray(),c.toArray(),e.toArray())
          }
          const a=last[i],b=last[q];
          if(wall!==-1)triangle(centre,b,a,color,wet);
          else triangle(centre,a,b,color,wet);
          skin?.(cc,a.toArray(),b.toArray())
       }
       for(let j=1;j<first.length-1;j++)triangle(first[0],first[j],first[j+1],color*.69,wet);
       if(cap){
         for(let j=start;j<indices.length;j++)coarse.push(indices[j])
       }else{
         // Reuse the same buffer and the original rim. At distance only
         // the heel, outer face and cap need to contribute to the outline.
         for(let j=0;j<shape.length;j++){
           const k=(j+1)%shape.length;
           for(let t=0;t<2;t++){
             const a=(t?rings[5]:first),b=t?last:rings[5];
             const A=a[j].id103,B=a[k].id103,C=b[k].id103,D=b[j].id103;
             if(wall!==-1)coarse.push(A,C,B,C,A,D);else coarse.push(A,B,C,C,D,A)
           }
           if(wall!==-1)coarse.push(centre.id103,last[k].id103,last[j].id103);
           else coarse.push(centre.id103,last[j].id103,last[k].id103)
         }
         for(let j=1;j<first.length-1;j++)coarse.push(first[0].id103,first[j].id103,first[j+1].id103)
       }
       const angle=wall?-Math.atan2(D,C):Math.atan2(C,D);
       bodyAt(centre.x,centre.z,w*1.54,d*1.61,top-h*.828,top-min(h*.125,2.1),'rock',angle/rad);
       protect(centre.x,centre.z,max(w,d)*1.04,top+.63+.18*w);
       blocks++
     }
     if(wall){
       // Slanted, broken bands interlock with the sloping shore. Only
       // the inward third of a column is exposed over its lower heel.
       for(let j=0;j<6;j++){
         const start=153+rand(-3,8),end=239-j*6+rand(-8,9);
         const axis=rand(-.74,.43),fall=rand(.081,.217);
         for(let s=start;s<end;s+=rand(5.68,11.47)){
           const h=rand(34,66),u=s+rand(-2.1,2.1);
           const top=117.7+j*38.17+axis*(u-start)+8.3*sin(u*fall+j)+rand(-5.4,7.7);
           if(top<107.1||top>348)continue;
           let k=29;
           while(k<71&&terrain(u,wall*k)<top-1.3)k+=.65;
           if(k>=71)continue;
           const w=rand(5.42,12.716),d=rand(4.08,10.88);
           const p=spot(u,k*wall);
           if(roadDistance(p.x,p.z)<w+7||walkDistance(p.x,p.z)<w+5)continue;
           // Adjacent spurs share a fault direction. At sheltered points
           // their flanks die into the rock rather than repeating a column.
           const shoulder=S(.23,.79,N(u*.039,top*.011));
           rib(u,k+(.67-.48*shoulder)*d,top,w*(.92+.39*shoulder),d,h);
           if(rand(0,1)<.66)rib(u+w*.55,k-.097*d,top-h*.268,w*.48,d*.617,h*.77)
         }
       }
     }else{
       // Weld the two reveal faces to the narrowing shore of the actual
       // plunge basin. The first row is submerged; the next crosses its
       // waterline, so neither exposed edge ends in a triangular sheet.
       const bankStart=indices.length;
       for(const sign of [-1,1]){
         const anchor=sign<0?throatA:throatB;
         const skin=typeof Skins10==='undefined'?null:Skins10.create(0,0,0,3.8);
         let previous;
         for(let j=0;j<=34;j++){
           const a=j/32;
           const k=anchor+sign*(2.905*(1-S(.783,1,a))+.312*S(.93,1.,a));
           const s=L(149.712+1.422*cos(anchor*.52),lowerLip(anchor),a);
           const y=ledgeY+.26*(1-a),step=N(.28*s,12+sign)+.46*N(.41*s,6.12);
           const lower=S(.889,1.06,a);
           const shoreAngle=.21*sin(s*.92+.43*sign);
           const bank=[
             [-.58,-1.67],[-.136+shoreAngle*.38,-.149-.68*lower],
             [.023+shoreAngle*.47,.288+.14*step-.66*lower],
             [.227+.62*step,.583+.4*step-1.028*lower],
             [1.79+.47*step,.718+1.29*step-.69*lower],
             [2.23+step,1.01+1.57*step-.26*lower],
             [3.644+step,1.084+.756*step],[4.58+step,-3.46],
             [.75,-8.81],[-.57,-5.9]
           ].map(([d,h],i)=>{
             const line=sign<0?max(.851,k-d):k+d;
             const p=spot(s+(i<3?0:.21*cos(j*.841+i)),line,y+h);
             p.shade=1.01+.141*cos(i*9.6+j*.82);
             p.lichen=i>3&&i<7?.43*step:0;
             return p
           });
           if(previous)for(let i=1;i<bank.length;i++){
             const A=previous[i-1],B=previous[i],C=bank[i],D=bank[i-1];
             const tint=i<4?1.26:1.53;
             if(sign===1){
               triangle(A,B,C,tint,.56);triangle(C,D,A,tint,.56)
             }else{
               triangle(A,C,B,tint,.56);triangle(C,A,D,tint,.56)
             }
             if(i<=6)skin?.(A.toArray(),B.toArray(),C.toArray(),D.toArray())
           }
           previous=bank
         }
       }
       for(let i=bankStart;i<indices.length;i++)coarse.push(indices[i]);
       // The receiving bench sits in the same wall as the sill, with
       // layered wet cheeks, a fractured toe and gently recessed core.
       for(const sign of [-1,1]){
         for(let u=18;u<37;u+=rand(3.7,6.7))for(let y=143;y<349;y+=rand(27.1,55.72)){
            const a=sign*(u+rand(-1.08,1.45));
            let s=165;
            while(s>143&&terrain(s,a)<y)s-=.53;
            if(s<=143)continue;
            rib(a,s-1.76,y+rand(-5,4),min(u-14.93,rand(4.53,8.641)),rand(4.9,8.35),rand(27.7,59.7))
         }
       }
       for(let j=0;j<4;j++){
         for(let i=0;i<6;i++){
            const u=3.22+i*4.23+rand(-.72,.81);
            const y=121+j*23.784+rand(-4.33,4.21);
            const s=176.21-.061*(y-113)+rand(-1.26,1.67);
            rib(u,s,y,min(u-1.38,rand(3.08,5.66)),rand(4.83,8.06),rand(21.7,39.2),true)
         }
       }
       for(const [u,s,y,w,d,h] of [
         [2.89,167.48,197.19,2.26,6.51,16.83],[4.04,170.1,195.38,1.26,4.13,8.88],
         [17.94,167.34,197.39,2.16,8.75,18.33],[20.71,168.38,196.91,3.24,9.46,16.34],
         [23.72,162.13,200.62,5.31,8.34,24.96],[21.83,157.44,202.56,4.24,6.26,19.86]
       ])rib(u,s,y,w,d,h,true)
     }
     // Blend within each physical rock only. Neighbouring columns keep
     // their own shadow gaps; irregular worn edges share a softer normal.
     const detailN=new V();
     for(let i=0;i<links.length;i++){
       detailN.fromArray(normals,3*i).lerp(links[i].normalize(),.616).normalize();
       detailN.toArray(normals,3*i)
     }
     const g=new T.BufferGeometry();
     for(const [key,values,item]of [['position',vertices,3],['normal',normals,3],['color',inks,3],['lift10',lifts,1],['shore11',shore,1]])
       g.setAttribute(key,new T.Float32BufferAttribute(values,item));
     g.setIndex(indices);g.computeBoundingSphere();
     const o=draw(apron,g,basalt,'银涧 · '+(wall===1?'南侧岩带':wall?'北侧岩带':'中段承台'),false);
     o.userData.outcrops=blocks;
     const far=links.length<65536?new T.Uint16BufferAttribute(coarse,1):new T.Uint32BufferAttribute(coarse,1);
     o.userData.faces103=[indices.length/3,coarse.length/3];
     chunks.push({o,g,near:g.index,far})
   }
   detailCallbacks.push((camera,q)=>{
     const d=camera.position.distanceToSquared(C0);
     apron.visible=d<748*748;
     if(!apron.visible)return;
     const split=q===0?202:q===1?268:338;
     for(const {o,g,near,far} of chunks){
       const index=d<split*split?near:far;
       if(g.index!==index)g.setIndex(index);
       o.castShadow=d<235*235
     }
   })
 }
 escarpment103();

 // Trees, rock ribs and wet ledges share distance buckets.
 function forest(){
   setFrame();
   const grove=group('山地常绿林 · 藤本与海崖',root);
   const recipes=new Map(),umbra=new Float32Array(size);
   let planted=0,blocks=0;
   const transform=(x,y,z,a,b,c,ry,rx=0,rz=0)=>new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new V(a,b,c));
   function add(g,m,tr,tint,near,far,cast=false){
     const key=g.id+'/'+m.id+(cast?'s':'n');
     let bucket=recipes.get(key);
     if(!bucket)recipes.set(key,bucket={g,m,cast,entries:[]});
     const e=tr.elements;
     const entry={tr,tint,x:e[12],y:e[13],z:e[14],start:near,end:far};
     if(g===Canopy10.proxy){
       // Fade the mountain nursery into the regional forest. Its camera
       // limit follows the edge of each grove, never a rectangular survey.
       const f=min(entry.x-x0,x1-entry.x,entry.z-z0,z1-entry.z);
       const j=hash(Math.round(entry.x*11),Math.round(entry.z*19));
       const margin=S(0,235,f+(N(entry.x*.012,entry.z*.012)-.5)*177);
       entry.aerial=572+j*412+margin*(752+1156*j)
     }
     bucket.entries.push(entry)
   }
   function rootShade(x,z,r,strength){
     for(let j=max(0,Math.floor((z-r-z0)*.5));j<=min(rows-1,Math.ceil((z+r-z0)*.5));j++)
     for(let i=max(0,Math.floor((x-r-x0)*.5));i<=min(width-1,Math.ceil((x+r-x0)*.5));i++){
       let d=((x0+i*cell-x)**2+(z0+j*cell-z)**2)/(r*r);
       if(d<1)umbra[i+j*width]+=strength*(1-d)**2
     }
   }
   // Spray gardens. A six-sided fractured shelf and its rooting crevice
   // share the same local frame. Z points out of the rock. Stiff shoots
   // rise against gravity, while runners and their small tips hang down.
   function pocketMesh(variant,near){
     const xyz=[],rgb=[],ix=[];
     const seed=i=>hash(variant*547+i,377);
     function point(p,tint,gain=1){
       const t=color(tint,gain);
       rgb.push(t.r,t.g,t.b);xyz.push(...p);
       return xyz.length/3-1
     }
     function blade(a,b,c,d,col,l){
       const i=point(a,col,l*.684),j=point(b,col,l*.927),k=point(c,col,l*1.13),m=point(d,col,l);
       ix.push(i,j,k,i,k,m)
     }
     // Split basalt. Three uneven courses taper into an embedded heel.
     const front=.541+.156*seed(3),outer=[[-.704,-.42],[-.653,.178],[-.323,front-.079],[.187,front],[.571,.45],[.68,-.517]];
     const cap=[0,0,.24],rim=outer.map(([x,z],i)=>[x,.142*(seed(31+i)-.56),z]);
     for(let j=0;j<6;j++){
       const a=rim[j],b=rim[(j+1)%6],t=.71+.342*seed(241+j);
       const l=point(cap,0x554932),m=point(a,0x707650,t),r=point(b,0x65713b,t);
       ix.push(l,m,r);
       const band=(p,i)=>[p[0]*.92,p[1]-.117-.082*seed(72+i),p[2]-.042];
       const low=p=>[p[0]*.617-.037,-.59+.22*p[0],p[2]*.58-.297];
       const c=band(a,j),d=band(b,(j+1)%6);
       blade(a,b,d,c,0x62624d,t);
       blade(c,d,low(b),low(a),0x505556,t);
       const u=point(low(b),0x43453f),v=point(low(a),0x44463f),w=point([0,-.773,-.513],0x323632);
       ix.push(u,w,v)
     }
     // Join the pocket to two split bedding planes. Long sloping flakes
     // run into the wall rather than ending at the plant's root radius.
     for(let sign of [-1,1]){
       const protrusion=seed(sign+510),rise=seed(89+sign);
       const a=[sign*.211,-.087,.043],b=[sign*.541,-.189,.313],
          c=[sign*(.89+.203*rise),.12-.47*protrusion,-.134],
          d=[sign*.867,.39*rise-.146,-.469],
          e=[sign*.53,-.84-.563*protrusion,-.297];
       blade(a,b,c,d,0x73705e,.763);
       blade(c,b,[sign*.46,-.713,-.062],e,0x555951,.733);
       blade(b,a,[.012,-.651,-.218],[sign*.46,-.713,-.062],0x514c3d,.85);
       blade(d,c,e,[sign*.811,-1.04,-.513],0x44443d,.63);
       if(near){
         for(let l=0;l<3;l++){
           const u=(l+1)/4,gain=seed(686+l+sign*13);
           const pt=(t,h)=>[sign*(.23+.634*t),.061+.126*rise*t+h,.126-.287*t];
           const head=pt(u,gain*.152),base=pt(u,-.192);
           const q=pt(u-.247,-.06),nose=pt(u+.02,.003);nose[2]+=.27*gain;
           blade(base,nose,head,q,0x736c5c,.647+.414*gain);
           blade(base,pt(u+.17,-.168),head,nose,0x626053,.66+.241*gain)
         }
       }
     }
     if(near)for(let j=0;j<11;j++){
       const t=j/10,x=L(-.46,.467,t),f=seed(560+j);
       const z=front-.181+.049*sin(j*7.6)-.186*abs(x),y=-.042+.066*seed(j+103);
       const tip=[x+.039,y+.086*f,z];
       const a=[x-.064,y-.026,z-.047],b=[x+.103,y-.009,z-.104];
       const c=[x+.056,y-.019,z+.149],d=[x-.07,y-.073,z+.107];
       blade(a,b,tip,d,0x6c853d,.651+.194*f);
       blade(b,c,d,tip,0x788243,.61+.21*f);
       if(j%2===0){
         const length=.127+f*.138;
         blade([x-.041,y,z+.06],[x+.012,y+.02,z+.119],
           [x+.059,y-length,z+.076],[x-.03,y-length*.69,z+.118],0x829345,.665)
       }
     }
     const leaves=near?10:5;
     for(let j=0;j<leaves;j++){
       const a=-1.69+3.38*(j+.21)/leaves+.32*(seed(47+j)-.44),x=sin(a),z=cos(a);
       const d=.32+.369*seed(j+12),h=.19+.403*seed(j+53),fall=.16+.36*seed(j+32);
       const tint=[0x77a550,0xa6be59,0x6c9053,0x85ad47][(j+variant)%4];
       const stem=t=>[t*x*d,.91*h*sin(1.97*t)-fall*t*t-.025,.24+t*z*d];
       const n=near?6:4;
       for(let k=0;k<n;k++){
         const f=k/n,p=stem(f),q=stem((k+1)/n),w=near?.011:.064*(1-.52*f);
         blade([p[0]+z*w,p[1],p[2]-x*w],[q[0]+z*w,q[1],q[2]-x*w],
           [q[0]-z*w,q[1],q[2]+x*w],[p[0]-z*w,p[1],p[2]+x*w],tint,.93);
         if(near)for(let side of [-1,1]){
           const u=(k+(side<0?.14:.39))/n,start=stem(u),len=.058+.089*sin(PI*u);
           const tip=stem(u+.095),centre=stem(u+.049);
           tip[0]+=side*z*len;tip[1]+=.021;tip[2]-=side*x*len;
           const cx=centre[0]+side*z*len*.46,cz=centre[2]-side*x*len*.46;
           blade(start,[cx+x*.029,centre[1]+.021,cz+z*.029],tip,
             [cx-x*.029,centre[1]+.009,cz-z*.029],tint,.84+.51*f)
         }
       }
     }
     for(let j=0;j<(near?3:2);j++){
       const side=seed(j+98)*.32-.16,drop=.51+.714*seed(j+91);
       const stem=t=>[side+.056*sin(5*t+3*j),-.044-drop*t*t,front+.196*sin(2.74*t)-.061];
       const n=near?9:5;
       for(let k=0;k<n;k++){
         const p=stem(k/n),q=stem((k+1)/n),w=near?.008:.029;
         blade([p[0]-w,p[1],p[2]],[p[0]+w,p[1],p[2]],
           [q[0]+w,q[1],q[2]],[q[0]-w,q[1],q[2]],0x506741,.88);
         if(near){
           const x=p[0],y=p[1],z=p[2],a=k%2?.079:-.079;
           blade(p,[x+a*.94,y-.021,z+.047],[x+a,y-.09,z+.085],[x+a*.27,y-.06,z+.063],0x74954b,.81+.29*seed(k+17*j))
         }
       }
     }
     const g=new T.BufferGeometry();
     g.name=near?'银涧 · 石缝蕨和垂枝':'银涧 · 远坡苔台';
     g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
     g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
     g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
     return g
   }
   function wetGorge(x,z){
     if(x< -813||x> -377||z< -856||z> -528)return false;
     const [s,k]=local(x,z);
     return s>76&&s<260&&abs(k)<104||s> -99&&s<72&&k< -11&&k> -121
   }
   function gardens(){
     const versions=[0,1].map(i=>[pocketMesh(i,true),pocketMesh(i,false)]);
     const mat=R8.finish('银涧 · 雨蚀石与林下蕨',islandTextures.rock,[.55,.51,.563],4.18,.051,21,0x282c21,.826);
     mat.userData.islandLight=true;
     let count=0;
     for(let j=0;j<1260;j++){
       const head=j<406;
       const s=head?L(-88,47,hash(j,5103)):L(110,239,hash(j,136)),
         k=head?L(-109,-24,hash(j,346)):L(-84,84,hash(j,672));
       if(!head&&(abs(k)<29||N(s*.027+.947,k*.063)<.54))continue;
       const {x,z}=spot(s,k),y=field(tops,x,z,-100);
       if(y<(head?477.61:105)||y>(head?524:377)||!unrestricted(x,z,2.1))continue;
       if(N(x*.046,z*.05)+.431*hash(j,110)<.722)continue;
       const rock=(u,v)=>field(tops,u,v,-100);
       const dx=rock(x-.47,z)-rock(x+.47,z),dz=rock(x,z-.47)-rock(x,z+.47);
       const slope=hypot(dx,dz);
       if(slope<1.16)continue;
       const scale=(head?.62:1.03)*(.75+.986*hash(j,72)),u=dx/slope,v=dz/slope;
       const yaw=Math.atan2(u,v),off=scale*.34;
       // The heel must enter rock and the face must project into air.
       // Reject thin ribs, trail cuts and places under a second ledge.
       if(rock(x-u*off,z-v*off)<y+.18*scale||rock(x+u*off,z+v*off)>y-.32*scale)continue;
       const span=scale*(.898+.387*hash(j,353)),depth=scale*(.797+.181*hash(j,634));
       const tr=transform(x,y,z,span,scale,depth,yaw);
       const [a,b]=versions[j%2],tint=color(0xf6ffdf,.89+hash(j,424)*.41);
       add(a,mat,tr,tint,0,42,true);add(b,mat,tr,tint,42,162);
       bodyAt(x+u*.18*depth,z+v*.18*depth,1.11*span,.94*depth,
         y-.484*scale,y+.012,'rock',yaw/rad);
       protect(x,z,1.36*span,y+.71*scale);
       rootShade(x,z,scale*.91,.24);count++
     }
     grove.userData.sprayGardens=count
   }
   gardens();
   function basaltBlock(x,y,z,a,b,c,ry,shade,key='stone0',solid=true,priority=false,support=null){
     const sculpt=boulders.geo[key],low=boulders.geo[key+'L'];
     const m=outcrops.materials[key.replace(/[0-9]/g,'')];
     const rx=rnd(-.116,.131),rz=rnd(-.179,.173);
     // The wet buttresses replace loose face stones. Consume their two
     // lean angles before rejection to keep the rest of the forest stable.
     if(x>-603&&x< -374&&z> -733&&z< -529){
       const [s,k]=local(x,z);
       if(s>144&&s<246&&abs(k)<76&&y>101.3&&y<360.5&&
          (abs(k)>26||s>148&&s<185))return
     }
     const tr=transform(x,y,z,a*.528,b*.544,c*.537,ry,support?.tiltX??rx,support?.tiltZ??rz);
     const tint=color('#ece6d5',shade*1.314),r=max(a,c);
     const range=priority?(key[0]==='s'?r>3.4?491:216:614):r>7?238:r>3?162:85;
     add(sculpt,m,tr,tint,0,Math.min(31,14+r*1.8),true);
     const lodAt=max(74,min(194,r*8));
     add(low,m,tr,tint,Math.min(31,14+r*1.8),min(lodAt,range));
     if(range>lodAt)add(horizonLOD9.stone(low),m,tr,tint,lodAt,range);
     if(solid&&max(a,b,c)>.643){
       bodyAt(x,z,a*.823,c*.876,y-b*.469,y+b*.419,'rock',ry/rad);
       protect(x,z,r*.64,y+b*.69)
     }
     rootShade(x,z,r*.78,.76);
     blocks++
   }
   function bush(x,y,z,scale,variant=0,wide=1){
     let tr=transform(x,y-.081*scale,z,scale*wide,scale,scale*wide,rnd(0,TAU));
     const tint=color('#e5efbd',rnd(.674,1.043));
     if(wetGorge(x,z)){
        const y0=field(tops,x,z,-100);
        const d=.39*scale,edge=max(abs(y0-field(tops,x+d,z,-100)),abs(y0-field(tops,x-d,z,-100)),
          abs(y0-field(tops,x,z+d,-100)),abs(y0-field(tops,x,z-d,-100)));
        if(abs(y-y0)>.34*scale||edge>.397*scale)return;
        tr.elements[13]=y0-.107*scale
     }
     add(archipelagoPlants.shrubs[variant],archipelagoPlants.shrub,tr,tint,0,scale>2.4?120:61,scale>1.26);
     if(scale>.982)rootShade(x,z,scale,.416)
   }
   function palm(x,y,z,h){
     const j=0|rnd(0,5);
     let tr=transform(x,y-.069*h,z,h,h,h,rnd(0,TAU)),tint=color('#ebffd4',rnd(.661,1.119));
     add(pinnate[j],archipelagoPlants.solidLeaf,tr,tint,0,32,true);
     add(palms[j],leaf,tr,tint,32,405);
     const {lean,h:H,sw}=palms[j].userData.trunk;
     const at=t=>new V(lean*t*t,H*t,sw*sin(t*PI)).applyMatrix4(tr);
     let p=at(0);
     for(let i=1;i<=5;i++){
        const q=at(i/5),w=h*(.053-.0043*i);
        bodyAt((q.x+p.x)*.5,(q.z+p.z)*.5,w+abs(q.x-p.x),w+abs(q.z-p.z),p.y-.064,q.y+.054,'trunk');p=q
     }
     collarShade(x,z,h);canopyAt(p.x,p.z,h*.384,p.y-.236*h,p.y+.26*h);
     protect(x,z,h*.377,y+h*1.23);rootShade(x,z,h*.344,.37)
   }

   const hue=new T.Color();
   function tree(x,y,z,h,sloped){
     const angle=rnd(0,TAU),k=h*rnd(.277,.533),depth=rnd(.653,1.322),crownH=h*rnd(.234,.483);
     const high=y+h*.797;
     const colour=color(['#448047','#779452','#4a783d','#80a04d','#588055','#477953','#446d41','#61864a'][planted%8],rnd(.66,1.072));
     const bright=color('#c2db9b',rnd(.61,1.021)).lerp(colour,.526);
     const leafKey=hash(Math.round(x*23),Math.round(z*115));
     const type=sloped?(leafKey>.513?2:3):y>229?(leafKey>.248?2:1):
       (Math.floor(4*leafKey)+Math.floor(4*N(x*.012,z*.015)))%4;
     const aspect=height(x+.793,z)-height(x-.793,z);
     const cast=.754+.343*S(-.58,1.59,aspect)+.072*N(x*.221,z*.199);
     bright.multiplyScalar(cast);
     if(y>114)bright.lerp(color(0x81b098,.346+cast*.116),S(113,328,y)*.512);
     if(type===0&&leafKey>.69)bright.lerp(color(0xd7c88f,.681),.33);
     const woodTone=color('#e9dbbd',rnd(.739,1.11));
     Canopy10.plant(add,transform,x,y-(sloped?.032:.002),z,h,k,depth,angle,bright,woodTone,type,
       h>9?41:34,h>9?138:114,h>8?1417:827);
     let radius=h*.058;
     bodyAt(x,z,radius,radius,y-.087,y+h*.679,'trunk');
     collarShade(x,z,h);rootShade(x,z,k*1.65,.754);protect(x,z,k,max(y+h*1.143,high+crownH*1.22));
     planted++
   }


   // The wet escarpment has irregular patches of climbing plants. A crown
   // there is anchored to a weathered shelf, not a tall vertical trunk.
   function colonise(x,y,z,dx,dz,spread,side){
      const angle=Math.atan2(-dx,-dz),grade=hypot(dx,dz);
      if(wetGorge(x,z)&&grade>.893)return;
      const w=spread*L(1.28,.82,S(.781,2.36,grade));
      const h=spread*(.662+.331*hash(497,side));
      const damp=wetGorge(x,z);
      const t=transform(x,y+(damp?.013:.092)*spread,z,w,h,spread*.933,angle,
          -min(damp?.19:.91,Math.atan(grade)*.786),(damp?.051:.174)*sin(side));
      const bits=Canopy10.crag[side%3];
      const shade=color(side%4===1?0xadbf80:0x99ba78,.616+.504*hash(23,side));
      add(bits.near,Canopy10.leaf,t,shade,0,35);
      add(bits.mid,Canopy10.leaf,t,shade,35,spread>2.5?296:156);
      rootShade(x,z,w*1.273,.556);
      if(w>1.746)protect(x,z,w*.89,y+h*1.031)
   }
   for(let j=0;j<51162;j++){
     salt=(Math.imul(j+31,2654435761)^0x619a2c8d)>>>0;
     const x=rnd(x0+6,x1-7),z=rnd(z0+9,z1-9),y=height(x,z);
     if(y<3.72||y>531||!unrestricted(x,z,2.624))continue;
     const dx=height(x+1,z)-height(x-1,z),dz=height(x,z+1)-height(x,z-1);
     const slope=.5*hypot(dx,dz);
     const humid=N(x*.0183,z*.0167)+.287*N(.0873*x,.0791*z);
     const density=.293+1.04*humid-.471*S(.427,1.687,slope)-.239*S(348,499,y);
     if(slope>1.23&&rnd()<.127||j%13===0&&slope>.765){
       const kind=j%11===0?'wall0':j%11===1?'bank0':'stone'+j%6;
       const r=rnd(3.31,11.819)*(slope>2.4?1.27:.918);
       if(unrestricted(x,z,r*.772))basaltBlock(x,y-r*.166,z,r,r*rnd(.66,1.427),r*rnd(.473,1.038),Math.atan2(-dx,-dz)+rnd(-.68,.73),rnd(.613,1.016),kind);
       continue
     }
     if(slope>1.162||slope>.919&&wetGorge(x,z)){
       if(humid>.339&&rnd()<.747)colonise(x,y,z,dx*.5,dz*.5,rnd(1.077,4.438),j);
       continue
     }
     if(rnd()>density*.903||humid<.27)continue;
     const shelter=S(.23,.993,humid)*S(520,147,y);
     let h=rnd(4.61,13.361)*(1.-.462*S(273,529,y))*(1.-.283*S(.634,1.16,slope))*(.846+.309*shelter);
     if(y<158&&j%16===0&&slope<.816)palm(x,y,z,h);
     else tree(x,y,z,h,slope>.735);
     if(humid>.68&&h>4.67&&j%3===0){
        const X=x+1.33*sin(j),Z=z+1.25*cos(j);
        if(unrestricted(X,Z,1.484))colonise(X,height(X,Z),Z,dx*.5,dz*.5,rnd(.86,2.05),53+j)
     }
   }
   // A broken volcanic face grades into both valleys. Recesses are humid,
   // projecting buttresses carry little more than ferns. Keep the public
   // terraces and both cable corridors above them free.
   for(let j=0;j<3436;j++){
      salt=(Math.imul(j+14,1669263917)^0x1e93738e)>>>0;
      const x=rnd(-509,-214),z=rnd(-258,-111),y=height(x,z);
      if(west10.clear(x,z,5.4))continue;
      if(y<4.2||z< -231&&x> -334||x> -224&&z> -147)continue;
      const Z1=max(0,-149.3-z),X1=max(0,x+241.38);
      if(hypot(X1,Z1)<6.55||hypot(max(-334-x,0),max(z+232,0))<6.99)continue;
      if(x> -225&&z<-178)continue;
      const dx=(height(x+1.3,z)-height(x-1.3,z))/2.6,dz=(height(x,z+1.3)-height(x,z-1.3))/2.6;
      const g=hypot(dx,dz),face=Math.atan2(-dx,-dz);
      const seep=N(.051*x+.117*y,z*.048)+.461*N(x*.021,z*.041);
      if((g>.827&&rnd()<.294)||g>2.37&&rnd()<.614){
         const w=rnd(2.334,8.029),k=rnd(.31,.957);
         const Y=y-(.088+.147*seep)*w;
         basaltBlock(x,Y,z,w,w*rnd(.914,1.867),w*k,face+rnd(-.52,.26),rnd(.813,1.22),
            j%3===0?'bank0':j%2?'wall0':'stone'+j%6,true,true)
      }else if(g<.806&&seep>.391&&rnd()<.338)tree(x,y,z,rnd(3.28,8.144),g>.561);
      else if(seep>.487&&rnd()<.674)colonise(x,y,z,dx,dz,rnd(1.126,3.261),j+10542)
   }

   salt=9171633;
   for(let side of [-1,1]){
     // Irregular vertically jointed ledges support individual patches of ferns.
     const rows=Math.ceil((brook(SILL)-109.11)/20.61);
     for(let column=0;column<14;column++){
       let k=side*(14.15+column*2.334+rnd(-1.113,1.581));
       for(let j=0;j<rows;j++){
         let y=109.11+j*(brook(SILL)-120.11)/(rows-1)+rnd(-4.87,4.46);
         let s=breakline(k)+2.83+.114*column+5.37*S(brook(SILL),107,y)+.897*cos(column*2.13+j*.94);
         const bankK=side*max(abs(k),(side<0?18.874:19.621)+.676*cos(j*1.838+column));
         const p=spot(s-1.28,bankK,y),w=rnd(6.719,11.891),h=rnd(21.671,32.113);
         if(abs(k)>23){
           const original=spot(s,k);
           if(height(original.x,original.z)<y-14)continue
         }
         let a=-Math.atan2(D,C)+rnd(-.431,.368);
         basaltBlock(p.x,y,p.z,w,h,rnd(5.62,10.01),a,rnd(.314,.692),j%3?'wall0':'bank0',true,true);
         if(j<rows-1&&column>1&&rnd()<.39){
           let q=spot(s-1.28+w*.37,bankK,y+h*.342);
           bush(q.x,q.y,q.z,rnd(1.77,3.94),column%5,1.363)
         }
       }
     }
     for(let i=0;i<118;i++){
       let s=rnd(59,145),k=side*rnd(7.24+4.17*S(66,141,s),13.47+5.42*S(64,137,s))+streamCentre(s),q=spot(s,k);
       let y=height(q.x,q.z),r=rnd(.483,3.817);
       if(y>brook(SILL)-3)basaltBlock(q.x,y-.132*r,q.z,r,r*rnd(.486,1.137),r*1.18,rnd(0,TAU),rnd(.644,.973),'stone'+i%6,true,true)
     }
   }
   // Apron of shattered basalt at the plunge bench and a source under
   // the overhanging block at the top of the high stream.
   for(let j=0;j<8;j++)for(let k=0;k<6;k++){
      const side=j*3.02+1.14+rnd(-.67,1.21);
      const y=104.72+14.771*k+rnd(-2.761,2.834);
      // Seat each column against the back of the rock step. Its nose
      // must stay upstream of the descending water at the same height.
      let p=spot(lowerLip(side)-1.73+(196-y)*.057+rnd(-.419,.771),side,y);
      basaltBlock(p.x,y,p.z,rnd(4.67,8.64),rnd(13.41,23.42),rnd(4.65,8.98),-.395+rnd(-.291,.234),rnd(.388,.728),k%3?'wall0':'bank0',true,true)
   }
   for(let k=0;k<72;k++){
      let side=rnd(1.09,21.8),s=lowerLip(side)-rnd(.139,3.671);
      if(side>3.6&&side<16.4&&k%7!==0)continue;
      const w=rnd(.887,5.649);
      side=side<10?min(side,3.43-.511*w):max(side,17.12+.511*w);
      const p=spot(s-1.817-.358*w,side);
      const under=field(tops,p.x,p.z,-100);
      basaltBlock(p.x,min(ledgeY-.949,under+.047*w),p.z,w,w*.83,w*.937,rnd(0,TAU),rnd(.465,.777),'stone'+k%6,true,true)
   }
   for(let r of riverRocks10){
      basaltBlock(r.x,r.y,r.z,r.a,r.b,r.c,r.angle,r.shade,r.key,true,r.r>.62,r)
   }
   for(let i=0;i<64;i++){
      let k=(i%2?1.167:19.233)+rnd(-.47,.526);
      let s=rnd(152.147,lowerLip(k)-.613),p=spot(s,k);
      const r=rnd(1.392,4.326);
      const under=field(tops,p.x,p.z,-100);
      basaltBlock(p.x,min(ledgeY-.371,under+.028*r),p.z,r,r*rnd(.796,1.31),r*rnd(.72,1.351),rnd(0,TAU),rnd(.362,.672),'stone'+i%6,true,true)
   }
   for(const source of springStones10){
      // Preserve the forest placement stream downstream of this reach.
      const sample=rnd(56.422,62.477),k=streamCentre(sample)+rnd(-9.87,10.768);
      const anchor=spot(sample,k);
      const legacy=height(anchor.x,anchor.z)<=brook(sample)+17.818;
      if(legacy){rnd();rnd()}
      const tint=legacy?rnd(.381,.737):.552;
      const prior=salt;
      // Re-seat the stones that once plugged the blind spring beside
      // the visible outflow. Nothing crosses the thalweg at the bend.
      const t=69.74+(source.s-49)*1.017,p=catchment11.streams[2].at(t);
      const side=source.k>streamCentre(source.s)?1:-1;
      const offset=side*(p.r+.392*source.c);
      const q=spot(p.s-.8*offset,p.k+.6*offset);
      const h=field(tops,q.x,q.z,-100);
      basaltBlock(q.x,h-.167*source.b,q.z,source.a,source.b,source.c,
         source.angle,tint,source.key,true,true,source);
      if(!legacy)salt=prior
   }

   // Water-worn basalt at the two intakes, the outlet and the toes
   // of the individual rapids. Use the existing instanced stone batches.
   const oldSalt=salt;
   salt=93465966;
   for(const [id,run] of catchment11.streams.entries()){
     for(const side of [-1,1])for(let t=id===2?14:1;t<(id===2?69:run.end-5);t+=rnd(2.183,5.667)){
        const p=run.at(t),r=rnd(.624,1.672),rise=rnd(1.226,2.723)*r;
        const shift=side*(max(p.r,t<4?3.047:1.09)+r*1.063+(id===0?.611:.281)+rnd(-.128,.619));
        const q=spot(p.s-run.v*shift,p.k+run.u*shift);
        const y=field(tops,q.x,q.z,-100);
        if(y<p.h-1.33||y>p.h+4.881)continue;
        basaltBlock(q.x,y-rise*.162,q.z,2.361*r,rise,r*1.68,
          -Math.atan2(D*run.u+C*run.v,C*run.u-D*run.v)+rnd(-.46,.46),
          rnd(.479,.768),rise>3?'bank0':'stone'+Math.floor(rnd(0,6)),true,true)
     }
   }
   for(let i=0;i<49;i++){
      const t=i*TAU/49,s=-10+33.61*cos(t),k=-77+19.28*sin(t);
      const point=catchment11.profile(s,k);
      if(point.edge>1.089||point.edge< -3.7)continue;
      const q=spot(s,k),h=field(tops,q.x,q.z,-100);
      const r=rnd(.417,1.637);
      // Keep the intakes clear even where the rocky shoreline bends
      // inward. Nearby bank stones already supply their wet edges.
      const mouth=catchment11.streams.some((run,i)=>{
         if(i===2)return false;
         const t=(s-run.s)*run.u+(k-run.k)*run.v;
         const side=(k-run.k)*run.u-(s-run.s)*run.v;
         const p=run.at(t);
         return t>=19&&t<run.end&&abs(side-p.center)<p.r+1.45*r
      });
      const turn=rnd(0,TAU),tone=rnd(.637,.909);
      if(mouth)continue;
      basaltBlock(q.x,h-.118*r,q.z,2.319*r,1.481*r,1.874*r,turn,tone,'stone'+i%6,true,true)
   }
   for(const [k,scale] of [[2.364,.793],[18.417,.917]]){
      for(let i=0;i<4;i++){
         const s=lowerLip(k)-3.541+i*1.027,q=spot(s,k+.297*sin(i*4.87));
         const rise=scale*(2.559+i*.482);
         basaltBlock(q.x,ledgeY+.198*rise,q.z,2.8,rise,1.656+.523*scale,
           -.42+rnd(-.192,.141),rnd(.43,.651),i===3?'bank0':'stone'+i,true,true)
      }
   }
   // Chunky steps tied into the steep shoulder. Bed and emergence
   // use the underlying mesh, never the water or the wading floor.
   for(const [i,run] of catchment11.streams.entries()){
      const right=i===1?-1:1;
      for(const side of [-right,right]){
        const start=i===2?22:4,end=i===2?73:33;
        for(let t=start;t<end;t+=rnd(2.76,5.86)){
           const p=run.at(t);
           const r=rnd(1.09,2.047),u=side*(p.r+r*1.186+(i===0?.463:.114)+rnd(.14,1.16));
           const q=spot(p.s-run.v*u,p.k+run.u*u);
           const h=field(tops,q.x,q.z,-100);
           const wall=i===1&&side<0,dy=wall?r*3.475:r*rnd(1.261,2.737);
           if(h<p.h-1.03||h>p.h+7.5)continue;
           const a=-Math.atan2(D*run.u+C*run.v,C*run.u-D*run.v);
           basaltBlock(q.x,h-.133*dy,q.z,r*2.524,dy,r*1.653,a+rnd(-.4,.4),
             rnd(.536,.716),wall?'wall0':'bank0',true,true);
           if(t>7&&rnd()<.55){
             const x=q.x+.97*side,z=q.z+.782;
             const H=field(tops,x,z,-100);
             if(H>p.h+.82)bush(x,H-.179,z,rnd(.823,1.418),3,1.187)
           }
        }
      }
   }
   salt=oldSalt;
   for(let i=0;i<281;i++){
      let a=rnd(0,TAU),w=rnd(.924,1.234),q=spot(215+61.2*w*cos(a),1.1+38.4*w*sin(a));
      let y=height(q.x,q.z);
      if(y>121||y<99||walkDistance(q.x,q.z)<5||roadDistance(q.x,q.z)<6||hypot(q.x+427,q.z+596)<16)continue;
      let r=rnd(.67,5.482);
      basaltBlock(q.x,y-r*.141,q.z,r,r*rnd(.463,1.28),r*.817,rnd(0,TAU),rnd(.568,.922),'stone'+i%6,true,true);
      if(i%3===0&&w>1.04)bush(q.x,y+.27*r,q.z,rnd(.951,2.86),i%6)
   }
   // Sea stacks follow the coast's measured signed distance. Breaks leave
   // several pocket beaches between the headlands for reaching the water.
   for(let z=-1060;z<=-327;z+=rnd(3.56,9.19)){
      if(N(z*.01271,1.271)<.346||abs(z+749)<19.38)continue;
      let left=-1592,right=-802;
      if(coast(right,z)>0)continue;
      for(let i=0;i<13;i++){let mid=(left+right)*.5;if(coast(mid,z)<0)right=mid;else left=mid}
      const reach=22.437+46.58*N(z*.027,7.913);
      for(let i=0;i<5;i++){
         let t=rnd(),x=right-1.511+reach*t,zz=z+rnd(-5.813,5.162),base=max(height(x,zz),groundY(x,zz));
         if(coast(x,zz)>1.723||base>34.241||!Province.bounds(x,zz))continue;
         let size=rnd(2.34,9.97)*(.58+1.07*t);
         let h=size*(.37+.946*N(x*.044,zz*.037));
         if(i===1||i===3)size*=.51;
         basaltBlock(x,base-.135*h,zz,size,h,size*.74,rnd(-.63,1.336),rnd(.375,.729),'stone'+(0|rnd(0,6)),true,true);
         if(x> x0+5&&base>1.58&&t>.42&&i===4)bush(x,base+h*.219,zz,rnd(1.241,3.632),i%5)
      }
   }
   for(let path of paths){
      for(let d=7;d<path.length-6;d+=rnd(.79,2.847)){
       let side=rnd()>.5?1:-1,offset=rnd(2.483,6.371);
       let q=path.at(d,offset*side),y=height(q.x,q.z);
       if(west10.clear(q.x,q.z,2.44))continue;
       if(grottoReserve10(q.x,q.z,2.64))continue;
       if(walkDistance(q.x,q.z)<2.47||roadDistance(q.x,q.z)<5||Object.values(points).some(p=>hypot(q.x-p.x,q.z-p.z)<11))continue;
       let s=rnd(.635,min(3.04,offset*.579));
       if(d%7<1.12)nursery.fern(q.x,y-.12,q.z,s,rnd(0,TAU),0|rnd(0,4));
       else if(d%7<3.09)basaltBlock(q.x,y-s*.092,q.z,s*1.091,s*.873,s*1.17,rnd(0,TAU),rnd(.65,1.088),'stone'+(0|rnd(0,6)));
       else bush(q.x,y,q.z,s,0|rnd(0,6))
      }
   }
   const seedBeforeWest10=salt;
   forestEdge10(west10,tree,bush,unrestricted);
   salt=seedBeforeWest10;
   nursery.finish();
   for(let tile of terrainTiles){
     const pos=tile.g.attributes.position,c=tile.g.attributes.color;
     for(let i=0;i<pos.count;i++){
       const idx=Math.round((pos.getX(i)-x0)*.5)+Math.round((pos.getZ(i)-z0)*.5)*width;
       let dark=.44+.56*Math.exp(-umbra[idx]*1.87);
       c.setXYZ(i,c.getX(i)*dark,c.getY(i)*dark,c.getZ(i)*dark)
     }
   }
   let patches=[];
   for(let {g,m,cast,entries} of recipes.values()){
      const o=new T.InstancedMesh(g,m,entries.length);
      o.name='望海峰 · '+m.name;o.receiveShadow=true;o.castShadow=cast;
      o.setColorAt(0,hue);o.instanceColor.setUsage(T.DynamicDrawUsage);o.instanceMatrix.setUsage(T.DynamicDrawUsage);
      o.count=0;o.visible=false;grove.add(o);patches.push({o,entries,visible:packScene9.selected(o),range:landscapeRange10(entries,Infinity,patches.length)})
   }
   let previous=new V(1e6,1e6,0),prevQ=-1;const sight=packScene9.horizon();
   detailCallbacks.push((camera,q,always)=>{
     let eye=camera.position;
     if(!sight.moved(camera,always)&&prevQ===q&&previous.distanceToSquared(eye)<11.93)return;
     previous.copy(eye);prevQ=q;
     let f=q===2?1:q===1?.837:.643,scale=1/(f*f);
     const aerial=S(145,592,eye.y)*(1.-S(1110,1790,eye.y));
     for(let j=0;j<patches.length;j++){
       const {o,entries,visible,range}=patches[j];
       let n=0;const overhead=o.geometry===Canopy10.proxy&&aerial>0;
       const k=overhead?entries.length:range.candidate(eye,f,sight,o.castShadow);
       if(!k&&!o.visible&&!o.count)continue;
       const ids=overhead?null:range.ids;
       for(let h=0;h<k;h++){
         const i=ids?ids[h]:h,e=entries[i];
         let dd=((eye.x-e.x)**2+(eye.y-e.y)**2+(eye.z-e.z)**2)*scale;
         const limit=overhead?L(e.end,e.aerial,aerial):e.end;
         if(dd<e.start*e.start||dd>=limit*limit)continue;
         if(sight.outside(e.x-eye.x,e.z-eye.z,18.2,o.castShadow))continue;
         if(visible.set(n,i)){o.setMatrixAt(n,e.tr);o.setColorAt(n,e.tint)}
         n++
       }
       visible.flush(n)
     }
   });
   return {planted,blocks,grove}
 }
 // Identical collision geometry for touch, desktop and host peers. The
 // device-specific number of spray particles must not choose tree positions.
 salt=340157791;
 const woodland=forest();
 function tarnPerch11(){
   setFrame();
   const {x,z,start,h,w,rows,flights}=lakeSpur11;
   const {ipe,brushed,luminous,travertine,plain}=R8;
   const hub=R8.visibility(group('银涧 · 探源石径',root),x,536,-739,356);
   const close=R8.visibility(group('湖源台 · 收边',hub),x,536,-739,119);
   const m=R8.model(hub),fine=R8.model(close,false),steel=0x475653,bronze=0x9c8266;
   const rock=0xaaa997,wood=0xa88968,amber=0xffe0ac;
   function stoneDeck(X,Z,W,D,Y){
      m.panel(X,Y-.215,Z,W,.43,D,rock,travertine);
      R8.floor(X,Z,W,D,Y,.43);
      // The granite curb follows the natural slope on both approaches.
      const n=Math.ceil(D/1.43);
      for(let i=0;i<n;i++){
         const v=Z+D*((i+.5)/n-.5);
         const low=min(field(tops,X,v,-100),field(tops,X-W*.437,v,-100),field(tops,X+W*.437,v,-100))-.531;
         if(low>=Y-.422)continue;
         m.panel(X,(low+Y-.418)*.5,v,W-.196,Y-.418-low,D/n,0x88897c,travertine);
         bodyAt(X,v,W-.196,D/n,low,Y-.419,'wall')
      }
      const along=D>W,count=Math.ceil(max(W,D)/.876);
      for(let j=1;j<count;j++){
        const a=j/count-.5;
        fine.panel(X+(along?0:a*W),Y+.002,Z+(along?a*D:0),along?W-.083:.016,.006,along?.016:D-.083,0x757872,plain)
      }
      for(const sign of [-1,1]){
         const t=sign*(min(W,D)/2-.076);
         m.panel(X+(along?t:0),Y+.004,Z+(along?0:t),along?.112:W,.011,along?D:.112,0x7b7868,travertine)
      }
   }
   stoneDeck(-668.25,-724.905,2.882,8.086,540);
   stoneDeck(-664.185,-727.57,5.251,2.756,540);
   stoneDeck(x,-730.256,2.884,8.128,540);
   // A pair of stone waymarkers is visible along the actual walking line.
   for(const [X,Z,ang] of [[-666.262,-723.167,0],[-662.321,-731.948,0]]){
     const B=max(538,height(X,Z)-.18),top=541.302;
     m.panel(X,(top+B)/2,Z,.764,top-B,.409,0x7d8180,travertine);
     m.panel(X,541.122,Z+.15,1.454,.423,.136,steel,brushed);
     R8.plaque(hub,X,541.122,Z+.227,'银涧湖源','TARN LOOKOUT',1.373,ang,{bg:'#34534e',ink:'#f8f0de'});
     fine.panel(X,540.876,Z+.202,.709,.022,.064,amber,luminous);
     bodyAt(X,Z,.773,.493,B,top,'sign');
     bodyAt(X,Z+.154,1.466,.158,540.901,541.343,'sign');
     protect(X,Z,.843,top+.06)
   }
   for(const r of rows){
      const mat=r.j===-1?0xc1bbab:r.j%4?0xb2b4aa:rock;
      m.panel(x,r.h-.149,r.z,w,.298,r.d,mat,travertine);
      bodyAt(x,r.z,w,r.d,r.h-.298,r.h,'stair');
      fine.panel(x,r.h+.002,r.z-r.d*.5+.048,w-.145,.006,.044,0x626961,brushed);
      for(const sign of [-1,1])if(r.j%3===0)
         fine.panel(x+sign*(w/2-.182),r.h-.074,r.z-r.d*.5-.003,.188,.041,.014,amber,luminous);
      protect(x,r.z,w*.61,r.h+1.27)
   }
   function guard(X,Z,Y,U,V,H){
      const l=hypot(U-X,V-Z),n=Math.ceil(l/1.491);
      const a=Math.atan2(U-X,V-Z)/rad;
      for(let i=0;i<n;i++){
         const q=i/n,b=(i+1)/n,A=L(X,U,q),B=L(Z,V,q),F=L(Y,H,q);
         const R=L(X,U,b),D=L(Z,V,b),K=L(Y,H,b);
         m.panel(A,F+.492,B,.067,1.199,.069,steel,brushed);
         fine.disc(A,F+.062,B,.091,.087,bronze,brushed,8);
         bodyAt((A+R)*.5,(B+D)*.5,.098,l/n+.016,min(F,K)-.126,max(F,K)+1.113,'rail',a)
      }
      m.panel(U,H+.492,V,.067,1.199,.069,steel,brushed);
      for(let j=1;j<=4;j++){
        const target=j===4?m:fine,r=j===4?.057:.014;
        target.pole([X,Y+j*.27,Z],[U,H+j*.27,V],r,j===4?wood:steel,j===4?ipe:brushed,7)
      }
   }
   for(const sign of [-1,1]){
      const X=x+sign*(w*.5-.087);
      guard(X,start+3.521,540,X,start,540);
      for(const [i,f] of flights.entries()){
         guard(X,f.a,f.H,X,f.b,f.h);
         if(i<2)guard(X,f.b,f.h,X,flights[i+1].a,f.h);
         m.pole([X,f.H-.264,f.a],[X,f.h-.264,f.b],.15,steel,brushed,6);
         if(i<2)m.pole([X,f.h-.264,f.b],[X,f.h-.264,flights[i+1].a],.15,steel,brushed,6)
      }
   }
   // Found every trestle in the two-metre bed grid. Transverse beams
   // meet the pier shoes and the treads, including both flat landings.
   function pier(X,Z,top,width){
      const base=field(tops,X,Z,-100)-.36,H=top-base;
      if(H<.143)return;
      m.panel(X,base+H*.5,Z,width,H,width,steel,brushed);
      m.panel(X,base+H*.222,Z,width+.201,H*.445,width+.201,0x7c8177,travertine);
      fine.panel(X,top-.133,Z,width+.104,.234,width+.128,bronze,brushed);
      bodyAt(X,Z,width+.2,width+.2,base,top,'post')
   }
   for(let i=0;i<rows.length;i+=5){
      const r=rows[i];
      m.panel(x,r.h-.384,r.z,w,.237,.193,steel,brushed);
      for(const k of [-1,1])pier(x+k*1.052,r.z,r.h-.423,.166)
   }
   const W=7.214,D=5.427,Z=z-D/2;
   m.panel(x,h-.224,Z,W,.332,D,steel,brushed);
   R8.floor(x,Z,W,D,h,.39);
   for(let j=0;j<24;j++){
      const v=z-D*(j+.5)/24;
      m.panel(x,h-.041,v,W-.013,.082,D/24-.008,j%3?0xa98866:0xaf9273,ipe);
      for(let k of [-1,1])fine.disc(x+k*(W*.5-.121),h+.002,v,.011,.005,steel,brushed,6)
   }
   const rim=W/2-.084;
   for(const s of [-1,1]){
      guard(x+s*(w*.5-.087),z,h,x+s*rim,z,h);
      guard(x+s*rim,z,h,x+s*rim,z-D+.094,h);
      m.panel(x+s*rim,h-.266,Z,.139,.487,D,bronze,brushed)
   }
   // A clear laminated parapet on the viewing edge. The stepped
   // hillside drops steeply here: keep the sight line below the rail
   // free of cables. The opaque channel is buried in the deck fascia.
   const glassZ=z-D+.046;
   m.panel(x,h-.046,glassZ,2*rim,.184,.104,steel,brushed);
   for(let j=0;j<5;j++){
      const a=x-rim+j*2*rim/5+.006,b=a+2*rim/5-.012;
      m.face([a,h,glassZ],[a,h+1.186,glassZ],[b,h+1.186,glassZ],[b,h,glassZ],0xc7e0dc,R8.softGlass);
      fine.panel((a+b)/2,h+1.182,glassZ,b-a,.009,.024,0x91b2af,R8.softGlass);
      for(const k of [-1,1])fine.panel((a+b)/2+.467*k,h+.063,glassZ,.098,.146,.091,bronze,brushed)
   }
   bodyAt(x,glassZ,2*rim,.084,h-.076,h+1.193,'rail');
   for(let k of [-1,1]){
      const X=x+k*2.934;
      m.panel(X,h-.741,Z,.237,.274,D-.217,steel,brushed);
      bodyAt(X,Z,.242,D-.217,h-.881,h-.346,'beam');
      for(let j of [0,1]){
         const a=z-.618-j*2.066,b=a-2.066;
         const A=[X,h-.845,a],B=[X,max(field(tops,X,b,-100)+.034,h-4.191),b];
         m.pole(A,B,.085,steel,brushed,7);
         for(let i=0;i<5;i++){
            const v=L(A[2],B[2],(i+.5)/5),low=L(A[1],B[1],(i+1)/5),high=L(A[1],B[1],i/5);
            bodyAt(X,v,.164,abs(a-b)/5+.077,min(low,high)-.071,max(low,high)+.071,'beam')
         }
      }
   }
   for(const t of [-.618,-2.684,-4.815]){
      m.panel(x,h-.566,z+t,W-.357,.422,.32,steel,brushed);
      bodyAt(x,z+t,W-.357,.321,h-.777,h-.358,'beam');
      for(const k of [-1,1]){
         const X=x+2.934*k;
         pier(X,z+t,h-.671,.287);
         if(t< -2){
            const base=field(tops,X,z+t,-100);
            const P=[X,max(base+.221,h-2.921),z+t],Q=[X-1.682*k,h-.716,z+t];
            m.pole(P,Q,.107,bronze,brushed,6);
            for(let j=0;j<4;j++){
               const X=L(P[0],Q[0],(j+.5)/4),a=L(P[1],Q[1],j/4),b=L(P[1],Q[1],(j+1)/4);
               bodyAt(X,z+t,.496,.214,min(a,b)-.1,max(a,b)+.1,'beam')
            }
         }
      }
   }
   protect(x,Z,4.673,h+1.292);
   R8.action(x,h,Z,2.539,'湖源台 · 留影',()=>Trips.snapshot('银涧 · 湖源台'),()=>abs(P.y-h)<1.468,.486);
   m.end();fine.end()
 }
 tarnPerch11();

 return {lakeSpur11:lakeSpur11.guide,catchment11:sourceSurvey11,height,mask,clear,restoredSite,contains,unrestricted,range,brook,streamCentre,streamBank10,riverRocks10,breakline,points,paths,trail,ascent,rim,lakePath,rails,railA,railB,roadDistance,walkDistance,spot,local,route,lakeY,rnd,protect,root,woodland,cataract,terrainTiles}
})();
partial9.massif=Massif;
