// West flank. All profiles use the same X/Z as the seventh edition.
// The former north villa site is now the eastern shoulder of a single basalt ridge.
const Ridge=(()=>{
 const {smooth:S,noise:N,lerp:L}=R8;
 const cable=[[-164,4,-19],[-170,44,-54],[-148,78,-72]];
 // Horizontal terminal rails receive the car above the platform. The two
 // sloping spans are separated by sheaves on the outside of the lodge.
 const guideNodes=[
  [cable[0],[-164,4.336,-25.174],[-170.473,15.796,-29.628],[-173.153,30.841,-39.417],[-170,44,-46.296],cable[1]],
  [cable[1],[-170,44.287,-59.931],[-171.684,53.683,-66.077],[-169.761,64.428,-72.153],[-157.424,78,-72],cable[2]]
 ];
 function spline(pts){
   let nodes=pts.map(q=>new V(...q)),stations=[0];
   for(let i=1;i<nodes.length;i++)stations.push(stations[i-1]+nodes[i].distanceTo(nodes[i-1]));
   const len=stations.at(-1);
   function linear(d){
     d=clamp(d,0,len);
     let i=1;
     while(i<stations.length-1&&d>stations[i])i++;
     const a=nodes[i-1],b=nodes[i],u=(d-stations[i-1])/(stations[i]-stations[i-1]);
     let p=a.clone().lerp(b,u);
     p.y-=.177*S(0,10,abs(a.y-b.y))*sin(PI*u);return p
   }
   function at(t){
     let d=t*len;
     for(let i=1;i<nodes.length-1;i++){
       let r=i===3&&nodes[i].y>60?5.711:i>1?2.507:1.87;
       if(abs(d-stations[i])>=r)continue;
       const a=(d-stations[i]+r)/(2*r);
       return linear(stations[i]-r).multiplyScalar((1-a)**2).addScaledVector(nodes[i],2*a*(1-a)).addScaledVector(linear(stations[i]+r),a*a)
     }
     return linear(d)
   }
   function axis(t){const a=at(t-.017),b=at(t+.017);return Math.atan2(b.x-a.x,b.z-a.z)}
   function socket(t,lane){
     const a=axis(t),p=at(t);
     return p.add(new V(1.158*lane*cos(a),.424,-1.158*lane*sin(a)))
   }
   return {at,axis,socket,nodes,stations,len}
 }
 const guides=guideNodes.map(spline);
 const footprints=[];
 for(let [j,set] of guideNodes.entries())for(let i=1;i<set.length;i++){
   const [x,y,z]=set[i-1],[u,v,w]=set[i],dx=u-x,dy=v-y,dz=w-z;
   footprints.push({x,y,z,dx,dy,dz,scale:1/(dx*dx+dz*dz),j})
 }
 function cableGap(x,z,span=0){
   let hit=Infinity,rise=-50;
   for(let link of footprints){
    const a=x-link.x,b=z-link.z,q=clamp((a*link.dx+b*link.dz)*link.scale,0,1);
    let D=(a-q*link.dx)**2+(b-q*link.dz)**2;
    if(D<hit){hit=D;rise=link.y+q*link.dy}
   }
   return [sqrt(hit)-span,rise]
 }
 function cableFree(x,y,z,r,h,rod=false){
    if(x> -144+r||z< -79-r||z> -13+r||x< -181-r)return true;
    let [d,H]=cableGap(x,z,r);
    if(d>3.392)return true;
    return y+h<(H-1.29-1.661*r)||y-h>H+(rod?6.969:6.739)+1.52*r
 }
 function clearCableTerrain(x,z,y){
    if(x< -181||x> -139||z< -81||z> -14)return y;
    const [d,H]=cableGap(x,z);
    if(d<5.34){
     let grade=min(y,H-.932-2.41*S(.314,3.317,d));
     return L(grade,y,S(3.327,5.335,d))
    }
    return y
 }

 const radio=[-133,82,-69],wheelSpec={radius:55,count:32,yaw:81},wheel=[-53,5+wheelSpec.radius,45];
 const tower=[-118,26,-36.291],base=[-118,2,-34.75];
 const zipEnd=[-113.1,2.21,-6.1];
 const lodge={x:-158.18,face:i=>-31.45-i*3.51,level:i=>14+6*i};
 const stages=[
  {x:-139.503,z:-61.82,l:7.718,hi:62,lo:44,w:7.686,dx:-.492},
  {x:-141.038,z:-51.394,l:9.018,hi:44,lo:20,w:11.371,dx:-1.182},
  {x:-142.208,z:-39.949,l:5.569,hi:20,lo:1.84,w:10.791,dx:-.482}];
 const drops=[[-171,55,-54],[-141,49,-62],[-136,85,-67]];
 const path=(pts)=>{let c=new T.CatmullRomCurve3(pts.map(a=>new V(...a)),false,'centripetal');c.arcLengthDivisions=900;c.updateArcLengths();return c};
 const entry=[[-166.11,44,-60.54],[-164.04,42.99,-65.92],[-159.19,41.019,-72.35],[-153.3,39.38,-76.48],[-148.61,38.1,-78.88]];
 const long=[[-139.51,37.21,-82.43],[-130.06,36.46,-84.318],[-119.42,35.75,-83.1],[-112.28,34.696,-81.4],[-109.11,33.54,-84.63],[-111.97,32.25,-88.72],[-119.78,30.87,-94.2],[-128.85,29.04,-98.89],[-139.25,27.34,-96.47],[-147.31,25.92,-92.11]];
 const short=[[-142.3,37.31,-80.17],[-132.93,34.87,-79.24],[-124.92,32.36,-78.4],[-120.61,30.695,-80.09],[-121.21,29.286,-86.28],[-128.03,28.37,-91.24],[-140.56,26.83,-91.51],[-147.24,25.64,-89.38]];
 const last=[[-152.81,24.51,-86.36],[-157.92,23.11,-81.86],[-162.84,21.34,-75.18],[-168.87,19.18,-64.74],[-173.46,17.32,-53.88],[-174.44,15.37,-45.66],[-171.89,13.41,-38.16],[-171.82,11.56,-32.23],[-174.11,9.26,-25.03],[-174.37,7.11,-18.65],[-173.79,5.36,-13.64],[-171.46,4,-10.12]];
 // Two open chutes diverge before the tunnel and merge before the last descent.
 // Match tangents at the junctions so the player's steering remains continuous.
 const head=path(entry),tail=path(last);
 const runs=[long,short].map(row=>{
  let middle=path([entry.at(-1),...row,last[0]]);
  let fork=head.getLength(),join=fork+middle.getLength(),len=join+tail.getLength();
  const at=(d,v=new V())=>d<=fork?head.getPointAt(clamp(d/fork,0,1),v):d<join?middle.getPointAt((d-fork)/(join-fork),v):tail.getPointAt(clamp((d-join)/(len-join),0,1),v);
  const bearing=d=>{let u=at(d-.66),v=at(d+.66);return Math.atan2(v.x-u.x,u.z-v.z)};
  function sample(d,x=0,h=0){
   const a=bearing(d);return at(d).add(new V(x*cos(a),h,x*sin(a)))
  }
  return {at,sample,bearing,len,fork,join}
 });
 const xStart=-211,zStart=-129,grid=.32,w=403,h=352,num=w*h;
 const topo=new Float32Array(num),distance=new Float32Array(num).fill(100),course=new Float32Array(num),clearance=new Float32Array(num).fill(100),bore=new Float32Array(num);
 function paint(arr1,arr2,x,z,k,r=12){
  const i=(x-xStart)/grid,j=(z-zStart)/grid,s=r/grid;
  for(let b=max(0,Math.ceil(j-s));b<=min(h-1,j+s);b++){
   for(let a=max(0,Math.ceil(i-s));a<=min(w-1,i+s);a++){
    const d2=(b-j)**2+(a-i)**2,best=b*w+a;
    if(d2*grid*grid>=arr1[best]*arr1[best])continue;
    arr1[best]=sqrt(d2)*grid;if(arr2)arr2[best]=k
   }
  }
 }
 for(const [idx,a] of runs.entries()){
  for(let d=idx?a.fork:0;d<=(idx?a.join:a.len)+.12;d+=.17){
   let p=a.at(d);paint(distance,course,p.x,p.z,p.y);if(idx&&d>a.fork+9&&d<a.join-7)paint(clearance,bore,p.x,p.z,p.y,5.4)
  }
 }
 function boxBlend(x,z,a,b,c,d,soft=1.7){
   return S(-soft,0,min(x-a,b-x,z-c,d-z))
 }
 function peak(x,z,u,v,left,right,up,down,power=1.7){
  const k=hypot((x-u)/(x<u?left:right),(z-v)/(z<v?up:down));
  return pow(max(0,1.-k**power),.837)
 }
 // The spring drained a southeast ravine before it cut the three rock steps.
 // Use the same ceiling for the cliff, its exposed ribs and the planted lip.
 function ravine(x,z,y){
   if(x<=-137.41||x>=-87.55||z< -68.11||z> -29.06)return y;
   let valley=-z+.476*(x+139.61);
   let eroded=max(1.58,2.026*(valley-38.568)+.479*sin(.543*x+.5*z)+3.184*(N(.27*x,.17*z)-.59));
   let amount=S(-137.41,-134.217,x)*S(-87.55,-96,x)*S(-68.11,-58.5,z)*S(-29.06,-35.61,z);
   return L(y,min(y,eroded),amount)
 }
 function rocky(x,z,i){
   const coastD=-coast(x,z),y0=groundY(x,z);
   if(coastD<.35||z>=-19.78||x> -85.46)return y0;
   const f=N(.082*x,.072*z),q=N(x*.232,z*.19),t=N(x*.517,z*.49);
   const X=x+3.77*(f-.5)+1.475*(q-.5);
   const Z=z+2.66*(N(x*.068+82,z*.072)-.5)+.846*(q-.5);
   let main=peak(X,Z,-134,-68,46,46,38.17,36,1.541);
   let shoulder=peak(X,Z,-106,-63,24,23,24,31,1.441);
   let knuckle=peak(X,Z,-101,-56,14,14.3,18,17,1.46);
   let west=peak(X,Z,-153,-56,21.8,32,26.5,30,1.73);
   // An eroded horseshoe of secondary summits cradles the more vertical basin.
   let sub=peak(X,Z,-158,-81,35.68,28,25,29,1.322);
   let northwest=peak(X,Z,-168,-70.39,36.82,22,31.75,42.83,1.407);
   let shoulderW=peak(X,Z,-182.116,-58.161,20.51,26.59,31.66,26.884,1.557);
   let spurW=peak(X,Z,-189,-51.7,14.3,16.729,22.41,16.62,1.341);
   let east=peak(X,Z,-102.8,-71.267,20.31,20.39,27.161,32.81,1.692);
   let pointN=peak(X,Z,-129.89,-96.05,27.19,23.34,26.036,19.548,1.51);
   let up=max(85.916*main,53.245*shoulder,43.42*knuckle,56.3*west,49.611*sub,42.3*northwest,32.86*shoulderW,21.71*spurW,46.88*east,29.3*pointN);
   const d1=N(X*.045,Z*.051),d2=N(.173*x+13,.112*z),d3=N(.54*x,.29*z);
   let rough=8.31*(d1-.5)+9.714*(f-.5)+5.598*(q-.5)+6.176*(d2-.5)+2.211*(d3-.5)+.86*(t-.5);
   if(z<-79){
     // Keep a sea view on the outside of the coast curve.
     let crest=clamp(29-(abs(x+132.11)*.34),7,29);
     up=min(up,crest+24*S(-92,-78,z)+6*(d3-.334)+12*(d1-.345))
   }
   // Keep the cable sill at its original level. The rock behind it rises
   // towards the saddle instead of sloping down to a second beach.
   if(z< -75)up=max(up,Cordillera10.at(x,z)*S(-76,-92,z));
   let v=up+(rough*1.277+5.23*(N(X*.33,Z*.046)-.469))*S(1,13,up);
   v+=S(9,37,v)*(.63*sin(.69*v+4*d1)+.31*sin(v*1.36+d2*3.1)+.134*sin(v*3.3));
   v=L(1.56,clamp(v,1.58,81.87),S(1.67,9.28,coastD)*S(-28.04,-38,z)*S(-85.53,-92.17,x));
   // A road cut bounded in two dimensions. Vertical traffic has a separate rail envelope.
   const road=distance[i],at=course[i];
   if(road<11.16&&at>0){
    const shelf=at-.371-.083*min(2.,road);
    const edge=2.286+.342*f;
    if(x<-171&&z>-65&&z<-25&&v>at+1.93)v=L(v,min(v,at-.37+1.749*max(0,road-2.34)),S(-170,-175,x)*S(-68,-61,z));
    if(z< -84&&v>at&&x< -106){
       // The 11.16 m survey limit is not a vertical cut. Keep the inner
       // bed; ease the outer shoulder back into the undisturbed rock.
       const outer=1-S(4.873+.414*q,11.151,road);
       v=L(v,min(v,at-1.02+.817*max(0,road-2.34)),S(-86,-91,z)*S(-106,-118,x)*outer)
    }
    v=L(shelf,v,S(edge,edge+(v>shelf?3.5:8.67)+1.3*q,road))
   }
   if(z< -42&&z> -69&&x< -116&&x> -155){
    const center=-141.6+(z+52)*-.122;
    let bank=1-S(6.37,9.17+q*2.6,abs(x-center));
    let level=L(61.78,43.223,S(-66.05,-65.1,z));
    level=L(level,19.296,S(-51.66,-49.891,z));
    level=L(level,1.51,S(-40.776,-38.758,z));
    const shore=level-1.+.83*t;
    v=L(v,shore,bank*S(-69,-66.9,z));
   }
   // Open the lower step out toward the swimming hole.
   if(z> -47.89&&z< -31){
    let edge=abs(x+144.18);
    let a=1-S(6.89,10.11,edge);
    let b=L(19.4,1.46,S(-40.712,-38.934,z));
    v=L(v,b,a*S(-47.89,-45.92,z)*S(-31,-35,z))
   }
   if(z>-41)v=L(v,1.59,(1-S(.81,1.25,hypot((x+145)/9.5,(z+34.45)/7.33)))*S(-40.951,-38.76,z));
   // Cut back the stone in one continuous pocket. Real room slabs are added separately.
   if(x< -143&&x> -173){
    let ledge=boxBlend(x,z,-168.22,-146.97,-63.47,-27.76,1.294);
    const cap=z> -45?1.565:z> -48.52?13.14:z> -52.1?19.2:z> -55.6?25.1:z> -59?31.13:37.12;
    v=L(v,min(v,cap),ledge)
   }
   const hall=boxBlend(x,z,-150.17,-132.2,-65.48,-55.05,1.601);
   v=L(v,min(v,43.3),hall);
   // An open notch exposes the falls to the east-facing suites.
   if(x<-140)v=L(v,min(v,z>-40.36?1.58:z> -51.58?19.34:43.31),boxBlend(x,z,-149.8,-143.4,-56.5,-32.87,.87));
   v=L(v,min(v,43.48),boxBlend(x,z,-175.24,-164,-59.93,-47.66,1.42));
   // The short summit walk has a planted upper landing.
   if(abs(z+69)<14){
     let r=hypot((x+132.38)/10.88,(z+69.1)/7.42);
     v=L(v,81.71,1-S(.789,1.561,r));
     v=L(v,min(v,77.44),boxBlend(x,z,-153.35,-143,-76.42,-66,.85));
     if(x> -145&&x<-134){
      let a=boxBlend(x,z,-144.6,-135.3,-73.7,-69.69,.52);
      v=L(v,min(v,77.471+4*S(-143.21,-135.6,x)),a)
     }
   }
   // A ragged south-east gully opens the view from the tea cabin.
   if(x> -137.2&&x< -114.6&&z<=-32&&z>-68){
    let line= -z+(x+134.4)*.873-37.13;
    const limit=clamp(2.19*line+2.5+rough*1.05,1.56,75.4);
    let amount=S(-137.2,-133.81,x)*S(-114.6,-121.5,x)*S(-68,-64,z);
    v=L(v,min(v,limit),amount)
   }
   if(z>-61.4&&z<-32&&x>-116&&x< -88){
    v+=S(-116,-108,x)*S(-88,-94,x)*S(-61,-54,z)*S(-34,-41,z)*5.79*(f-.295);
   }
   v=ravine(x,z,v);
   // Side spurs and external landings.
   v=L(v,25.61,boxBlend(x,z,-121.18,-114.51,-45.51,-40.33,2.35));
   v=L(v,min(v,1.59),boxBlend(x,z,-123.346,-114,-40.037,-28,1.43));
   if(z>-41&&x> -134)v=L(v,1.589,S(-41.1,-33.46,z));
   if(z>-40&&z<-23&&x<-155)v=L(v,min(v,1.588),boxBlend(x,z,-168.5,-149.5,-32.12,-23,.6));
   if(z>-27&&x<-158)v=L(v,min(v,3.63),boxBlend(x,z,-169,-158,-25,-14,1.45));
   v=clearCableTerrain(x,z,v);
   if(x<-168.5&&z< -48&&z> -60.21)v=L(v, min(v,43.45),S(-174,-171,x)*S(-60,-58,z)*S(-48,-49.7,z));
   // The crest cantilevers above the glazed gallery. Keep the indoor floor clear.
   v=L(v,min(v,43.18),boxBlend(x,z,-150.17,-132.2,-65.58,-55.05,1.337));
   // Final excavation after grading the summit, including the lower road
   // below the flyover. Neither the tram deck nor a summit skirt can fill it.
   if(road<4.6)v=L(min(v,at-.481),v,S(2.256,4.6,road));
   if(clearance[i]<4.42)v=L(min(v,bore[i]-.471),v,S(2.313,4.42,clearance[i]));
   // Consolidated abutment under the upper station stair. The taper
   // ends at the stair riser, avoiding a head-high pocket under the slab.
   if(x> -148&&x< -142.72&&z< -67&&z> -76.29){
     let q=boxBlend(x,z,-146.838,-143.098,-74.39,-68.16,.938);
     v=L(v,77.71,q)
   }
   if(z> -24.8&&x< -167)v=L(y0,v,S(-19.78,-24.8,z));
   // Let the cove die into the actual sand, also at the coarse rim.
   if(x> -156&&x< -145&&z< -122&&coastD<4.742)
      v=L(v,y0,S(-122,-127,z)*S(-145,-148,x)*(1-S(2.166,4.742,coastD)));
   return max(y0,min(v,81.99))
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=xStart+i*grid,z=zStart+j*grid;
   topo[i+j*w]=rocky(x,z,i+j*w)
 }
 // Diffuse sub-grid sawteeth on the steep sections of the road excavation.
 // The tread, both platform landings and every building footprint stay fixed.
 const filtered=topo.slice();
 for(let pass=0;pass<5;pass++){
   for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
     const n=i+j*w,u=xStart+grid*i,v=zStart+grid*j;
     if(distance[n]>10.78||distance[n]<2.274||clearance[n]<2.274)continue;
     if(v> -65.8&&u> -168||v> -60.16&&u< -164&&u> -176||v> -73.842&&u> -154&&u< -121)continue;
     const q=topo[n],mean=.25*(topo[n-w]+topo[n+w]+topo[n-1]+topo[n+1]);
     filtered[n]=L(q,mean,.716*S(2.28,2.922,distance[n])*S(.087,1.54,abs(q-mean)))
   }
   topo.set(filtered)
 }
 function field(q,x,z,otherwise=0){
  const u=(x-xStart)/grid,v=(z-zStart)/grid;if(u<0||v<0||u>=w-1||v>=h-1)return otherwise;
  const i=u|0,j=v|0,a=u-i,b=v-j,k=i+w*j;
  // Sample the same triangles as the mesh. No bilinear shortcuts across sharp cuts.
  return a>b?q[k]+a*(q[k+1]-q[k])+b*(q[k+w+1]-q[k+1]):q[k]+b*(q[k+w]-q[k])+a*(q[k+w+1]-q[k+w])
 }
 const within=(x,z)=>x>xStart+.2&&x< -83&&z>zStart+.2&&z<-17;
 const height=(x,z)=>within(x,z)?field(topo,x,z,-10):-10;
 const roadDist=(x,z)=>field(distance,x,z,999);
 function mask(x,z,k=.31){
   if(!within(x,z))return -10;
   return max(height(x,z),height(x+k,z),height(x-k,z),height(x,z+k),height(x,z-k))
 }
 function canopy(x,z,k){
   const [gap,rise]=cableGap(x,z,k);
   return gap<3.02?rise:-100
 }
 function protectedArea(x,z,gap=0){
  if(roadDist(x,z)<gap+2.196)return true;
  if(canopy(x,z,gap)>-60)return true;
  if(boxBlend(x,z,-168.21,-147.3,-63.52,-27.45,gap+.34)>.005||boxBlend(x,z,-149.67,-132.7,-65.46,-54.19,gap+.46)>.002)return true;
  if(abs(x+141.69)<6.23+gap&&z< -35&&z> -64)return true;
  if(x>-153-gap&&x< -122+gap&&z> -77-gap&&z< -62.4+gap)return true;
  if(x< -154+gap&&z>-33-gap||x< -164+gap&&x> -176-gap&&z> -60-gap&&z<-48+gap)return true;
  if(abs(x+118)<5+gap&&z>-47-gap&&z<-34+gap||abs(x+116)<4+gap&&z>-44-gap)return true;
  return false
 }
 return {xStart,zStart,grid,w,h,topo,height,ravine,guides,guideNodes,cableFree,cableGap,clearCableTerrain,within,mask,roadDist,roadLevel:(x,z)=>field(course,x,z,-100),lowerLevel:(x,z)=>field(bore,x,z,-100),course,cable,tower,base,wheel,wheelSpec,radio,runs,lodge,stages,path,canopy,protectedArea,zipEnd,entry,tail}
})();

// Sparse overhangs at height. Capture the visible cliff triangles as columns.
// A sky landing reads the top; a person in the gallery can walk underneath.
const Cladding=(()=>{
 const {xStart,zStart,grid,w,h}=Ridge;
 const high=new Float32Array(w*h).fill(-100),low=new Float32Array(w*h).fill(200);
 // Distinguish the overhead bridge from low ribs in the cutting.
 // A single bounding span would turn the open tunnel into a solid wall.
 const shelf=new Float32Array(w*h).fill(-100),vault=new Float32Array(w*h).fill(200);
 const identity=new T.Matrix4(),p=new V();let samples=0;
 function record(g,tr=identity,bridge=false){
  const roof=bridge?shelf:high,base=bridge?vault:low;
  const positions=g.attributes.position,idx=g.index?.array;
  const pt=new Float32Array(positions.count*3);
  for(let j=0;j<positions.count;j++){
   p.fromBufferAttribute(positions,j).applyMatrix4(tr);
   pt[j*3]=(p.x-xStart)/grid;pt[j*3+1]=p.y;pt[j*3+2]=(p.z-zStart)/grid
  }
  for(let i=0;i<(idx?idx.length:positions.count);i+=3){
    let a=(idx?idx[i]:i)*3,b=(idx?idx[i+1]:i+1)*3,c=(idx?idx[i+2]:i+2)*3;
    const x=pt[a],y=pt[a+1],z=pt[a+2],dx=pt[b]-x,dz=pt[b+2]-z,ux=pt[c]-x,uz=pt[c+2]-z;
    let det=dx*uz-dz*ux;if(abs(det)<.00001)continue;
    const l=max(0,Math.ceil(x+min(dx,ux,0))),r=min(w-1,Math.floor(x+max(dx,ux,0))),
       top=max(0,Math.ceil(z+min(dz,uz,0))),end=min(h-1,Math.floor(z+max(dz,uz,0)));
    for(let j=top;j<=end;j++)for(let k=l;k<=r;k++){
      const u=((k-x)*uz-(j-z)*ux)/det,v=((j-z)*dx-(k-x)*dz)/det;
      if(u<-.001||v<-.001||u+v>1.001)continue;
      const py=y+u*(pt[b+1]-y)+v*(pt[c+1]-y),key=k+j*w;
      roof[key]=max(roof[key],py);base[key]=min(base[key],py);samples++
    }
  }
 }
 function key(x,z){
   if(!Ridge.within(x,z))return -1;
   return Math.round((x-xStart)/grid)+Math.round((z-zStart)/grid)*w
 }
 function top(x,z,ref=110){
   let i=key(x,z);return i<0?-110:max(ref>=low[i]-.04?high[i]:-110,ref>=vault[i]-.04?shelf[i]:-110)
 }
 function body(x,z,feet,tall){
   let i=key(x,z);
   return i>=0&&(high[i]>feet+.036&&low[i]<feet+tall-.039||shelf[i]>feet+.036&&vault[i]<feet+tall-.039)
 }
 function headroom(x,z,feet,h){
   const i=key(x,z);
   if(i<0)return 1000;
   return min(low[i]>=feet+h-.039&&high[i]>feet+.036?low[i]-h:1000,
     vault[i]>=feet+h-.039&&shelf[i]>feet+.036?vault[i]-h:1000)
 }
 return {record,top,body,headroom,get samples(){return samples}}
})();

