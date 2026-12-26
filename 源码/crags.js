// The western end was cut back above the old villa. Weathered, split spurs
// bridge that cut to the public roof, leaving a free span over the glass.
const Crags=(()=>{
 R8.seed(67);
 const {lerp:L,smooth:S,noise:N,rnd:R,group,draw}=R8;
 const {height,roadDist,roadLevel,protectedArea,canopy}=Ridge;
 const {stone,crown,grow,coconut,clearTrack}=wildStone;
 const reef=group('玄武岩节理与林冠'),
       shell=new T.BufferGeometry(),pos=[],tint=[],ix=[];
 let seed=161735,nRocks=0;
 const U=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const intersect=(x,y,z,r,h)=>{
   if(!clearTrack(x,y,z,r+.23*h,h))return true;
   if(x-r< -147.89&&x+r> -168.2&&z+r> -61.06&&z-r<-29&&y+h>1.723&&y-h<49.385)return true;
   if(x-r< -132.21&&x+r> -150.7&&z+r> -65.63&&z-r< -56.23&&y+h>43.15&&y-h<49.931)return true;
   if(x-r< -120.75&&x+r> -153.31&&z+r> -77.07&&z-r< -62.06&&y+h>77.31)return true;
   let q=canopy(x,z,r+.347);if(q>-50&&y-h<q+7.45&&y+h>q-.93)return true;
   if(x-r< -163&&x+r> -176.97&&z+r> -60.71&&z-r< -47.86&&y+h>43.066&&y-h<50.77)return true;
   if(x-r< -114&&x+r> -122&&z+r> -46&&z-r<-32.55&&y-h<29.76)return true;
   if(x-r< -132.39&&x+r> -148.16&&z+r> -64.13&&z-r< -33.119&&y-h<63.94)return true;
   if(z+r>-28.23&&y-h<3.86)return true;
   return false
 };
 // An asymmetric profile per buttress. Sharing every ring's vertices ensures
 // continuous normals, except at the three most prominent fracture planes.
 function tor(x,z,bottom,top,w,d,angle=0,lean=.45,dark=.938){
  const detail=top-bottom>12?30:18,levels=top-bottom>15?18:12;
  const base=pos.length/3,phase=U(0,100),waves=U(.3,1.14);
  const leanX=lean*cos(angle),leanZ=lean*sin(angle),rgb=color(U()<.52?0xb8b5a3:0xc8b9a6,dark);
  for(let j=0;j<=levels;j++){
    const f=j/levels;
    const crown=S(.518,1,f);
    const layer=.066*sin(phase+f*11.703)+.063*sin(phase+f*14.29);
    for(let n=0;n<detail;n++){
      const a=n*TAU/detail,t=cos(a),v=sin(a);
      const fold=1.-abs(sin(a*3.+phase+f*.8));
      const broad=N(phase+1.412*t+.24*f,phase+1.375*v+f*.41),cut=N(phase+t*3+f*.689,phase+v*4.119+f*1.136);
      const fine=N(phase+t*8.12-f*2.87,phase-v*5.186+f*4.34);
      let k=1.056+.362*(broad-.5)+.319*(cut-.5)+.153*(fine-.5)-pow(fold,4.)*.198+layer;
      k*=.784+sin(PI*f)*.187-crown*.427;
      if(j===levels)k=.029;if(!j)k=.11;
      const rx=w*k*t,rz=d*k*v;
      let y=L(bottom,top,f);
      if(j>0&&j<levels)y-=(top-bottom)*.163*(.321+.15*fold+.623*cut)*f*f;
      let px=x+rx*cos(angle)+rz*sin(angle)+leanX*(f-.51),pz=z+rz*cos(angle)-rx*sin(angle)+leanZ*(f-.51);
      y=Ridge.ravine(px,pz,y);
      // Preserve the wall of the public gallery, the western resort envelope
      // and the cable-car trough independently of the ridge noise.
      if(y>42.68&&y<50.2&&px< -131.91&&px> -150.3&&pz> -66.021&&pz< -56.284){
        if(bottom>49.2)y=max(50.02,y);
        else px=max(-132.16,px);
      }
      if(bottom>49.12)y=max(bottom,y);
      // Give the mountain station a stone parapet above its eastern eaves.
      // Split projections from the crest recede horizontally away from the track.
      if(bottom>49.12&&pz> -63.9&&pz< -46.82&&px< -165.983)px=-165.983+.113*cos(a+f);
      else if(!Ridge.cableFree(px,y,pz,.219,.13)&&bottom<49.)y=Ridge.clearCableTerrain(px,pz,y);
      if(pz> -60.43&&pz< -48.21&&px>-168.624&&px< -148.81&&bottom>43.121)y=max(49.387,y);
      pos.push(px,y,pz);
      let col=rgb.clone().multiplyScalar((.567+.68*f+.116*fine)*(1.-.17*fold));
      tint.push(col.r,col.g,col.b);
      let id=base+j*detail+n,b=base+j*detail+(n+1)%detail;
      if(j>0)ix.push(id-detail,id,b,b,b-detail,id-detail)
    }
  }
  const tail=base+levels*detail;
  for(let n=1;n<detail-1;n++)ix.push(base,base+n,base+n+1,tail,tail+n+1,tail+n)
 }
 function mat(x,y,z,s){
   const n=3+Math.floor(2*s);
   for(let k=0;k<n;k++){
    let a=U(0,TAU),r=s*U(.16,.92),u=x+r*sin(a),v=z+r*.816*cos(a),w=U(.395,1.513)*s*.561;
    if(!clearTrack(u,y,v,w*1.25,w))continue;
    crown(u,y+U(-.381,.411)*s,v,w*1.15,w*U(.47,1.27));
    if(k%4===0&&w>.9)grow(u,y-.266*s,v,w,U(0,TAU),1.06,k%3,U(.571,.871))
   }
 }
 // Rock crowns on top of the weatherproof roof slab. Openings stay visible.
 for(let [x,z,b,t,w,d,a,k] of [
  [-156.8,-57.9,49.45,64.35,9.371,6.68,.111,2.1],[-151.72,-60.264,49.999,71.611,6.261,5.756,.203,1.732],
  [-156.934,-66.013,46.989,62.317,4.241,4.889,.324,1.106],[-162.39,-55.287,49.561,56.224,2.833,4.018,-.023,1.464],
  [-151.836,-52.669,49.27,57.337,3.176,3.142,.244,1.971],[-158.381,-51.743,49.27,54.154,5.152,2.962,.335,1.546],
  [-148.416,-61.191,50.22,72.784,2.79,3.779,.185,.35],[-134.682,-61.893,49.926,70.651,2.322,3.964,.264,1.592],
  [-128.126,-60.947,33.33,74.757,3.186,5.637,.17,-.824],[-145.966,-64.14,61.87,76.526,3.404,3.657,1.01,1.35],
  [-139.493,-65.883,62.02,79.082,4.936,2.846,.206,.9],[-134.392,-64.154,62.73,79.221,3.17,2.692,.62,.61],
  [-129.269,-73.925,49.164,75.227,5.132,4.39,-.12,1.082],
  [-128.339,-53.19,14.771,47.87,4.077,4.79,.47,.75],[-126.711,-49.06,4.262,36.36,2.626,3.117,.81,.328],
  [-112.142,-45.312,2.041,34.371,2.814,4.72,-.211,2.02],
  [-153.96,-74.67,45.218,73.882,3.035,3.132,-.211,1.62],[-126.128,-74.647,40.145,80.142,3.72,2.611,.44,-.48],
  [-120.37,-71.658,44.94,76.912,4.615,4.116,.84,-1.82],
  [-124.52,-59.207,21.25,57.17,5.41,4.766,-.152,-1.184]
 ]){
   tor(x,z,b,t,w,d,a,k,U(.73,1.134));mat(x+k*.462,t-.762,z,min(w,d)*.678);
   for(let i=0;i<8;i++){
    let phi=U(0,TAU),s=U(.28,.876),u=x+cos(phi)*w*.763,v=z+sin(phi)*d*.724,y=L(b,t,s);
    let r=U(.624,1.692);
    if(y-r*1.41<b||intersect(u,y,v,r,r*1.45))continue;
    stone(u,y,v,r,r*1.45,r*1.15,U(-.19,.17),.037,U(0,TAU),i%3===1?'bank0':null,.846);
    if(i%2)mat(u,y+.551*r,v,min(1.37,r))
   }
 }
 // Vegetation on the top parapet runs in clusters with small views between.
 for(let j=0;j<57;j++){
   let x=U(-166.651,-149.76),z=U(-60.19,-49.401),y=49.381;
   const q=canopy(x,z,1.477);if(q>-40)continue;
   let u=U(.718,1.601);
   stone(x,y+.318*u,z,u*1.262,.631*u,u,U(-.151,.16),.05,U(0,TAU),null,.851);
   grow(x,y+.56*u,z,u*1.124,U(0,TAU),1.166,j%3,.82);
   if(j%2)crown(x,y+u*.853,z,u*1.41,u*.83)
 }
 // Distinct cliff fronts sampled along their contours, with a common scale for
 // shoreline pillars, fluted bedrock and small wet ledges. Keep the driving
 // envelope, the ski-lift clearance and the main windows free.
 function ledge(x,y,z,nx,nz,size,spotted){
   const w=size*U(.62,1.369),d=U(.393,.843)*size,h=U(.964,1.869)*size;
   const angle=Math.atan2(nx,nz),r=max(w,d)+size*.247;
   // Reserve space for the shoulders and helmet at the inner bend.
   // A rider passes below the natural bridge here on both approaches.
   if(z< -66&&z> -105&&x> -174&&x< -112&&roadDist(x,z)<3.02+1.56*r&&
      y<max(48,roadLevel(x,z)+5.47)+h*1.841)return;
   if(intersect(x,y,z,r,h))return;
   const spin=U(-.231,.271),tilt=U(-.06,.17);
   const id=spotted%8<2?'wall0':spotted%4===0?'bank0':null,tr=stone(x,y,z,w,h,d,spin,tilt,angle+U(-.319,.319),id,U(.713,1.136));
   if(!tr)return;nRocks++;
   if(id&&spotted%2===0)Cladding.record(boulders.geo[id+'L'],tr);
   if(spotted%6===2&&U()>.32)tor(x,z,y-h*1.213,y+h*1.119,w*1.24,d*1.31,angle,U(-1.34,1.34));
   let p=x+nx*d*.462,q=z+nz*d*.462;
   if(spotted%5!==1&&!intersect(p,y+h*.64,q,size*.837,1.264)){
    let f=U(.477,1.167)*min(1.91,size);
    crown(p,y+h*.711,q,f*1.283,f*.91);
    if(spotted%3===0){
     grow(p,y+h*.476,q,f,U(0,TAU),.91,spotted%3,.884);
     if(roadDist(p,q)>3.61&&y<71&&Ridge.ravine(p,q,y+h)>(y+h-.193))nursery.fern(p,y+h*.492,q,f*.813,U(0,TAU),spotted%4)
    }
   }
 }
 // Staggered lintels along the deeply cut north and west faces.
 for(let i=0;i<4810;i++){
   let x=U(-202,-90),z=U(-111.36,-28.681);
   if(i<1187){x=U(-163,-119);z=U(-81.43,-72.111)}
   if(i>=1187&&i<2089){x=U(-178.912,-160.081);z=U(-71.12,-34.837)}
   if(i>=2089&&i<2741){x=U(-132.41,-96.84);z=U(-58.7,-39.9)}
   const y=height(x,z);
   if(y<3.1||y>81.579)continue;
   let dx=height(x-.589,z)-height(x+.589,z),dz=height(x,z-.589)-height(x,z+.589),s=hypot(dx,dz);
   if(s<1.648||U()>.291&&s<3.46)continue;
   let r=min(4.235,U(.71,2.41)*pow(s,.274));
   let y0=y+U(-.56,.58)*min(6.69,s);
   if(y0>80.33||y0<2.47)continue;
   ledge(x,y0,z,dx/s,dz/s,r,i)
 }
 // Compound rainforest crowns on the west shoulder. Small trees remain
 // transparent between branches at eye level, with sunk, continuous trunks.
 for(let i=0;i<4536;i++){
   let x=U(-206.19,-91.275),z=U(-123.6,-28.204);
   if(i<2219&&x>-178&&z>-100)continue;
   const y=height(x,z);
   if(y<1.51||y>80.97||coast(x,z)>-4.364||protectedArea(x,z,.63))continue;
   let shade=N(.105*x,.084*z),r=U(.313,1.177)+shade*1.58;
   if(intersect(x,y,z,r,1.183))continue;
   const slope=hypot(height(x+.39,z)-height(x-.39,z),height(x,z+.39)-height(x,z-.39));
   if(i%19===0&&slope<1.458&&roadDist(x,z)>4.64)coconut(x,y,z,U(4.792,8.416),U(0,TAU));
   else if(slope>1.86||i%4===0)crown(x,y+.477*r,z,r*1.13,r*U(.61,1.167));
   else if(i%3===0)grow(x,y-.049,z,r,U(0,TAU),U(.78,1.31),i%6,U(.63,.928))
 }
 // Screen the artificial edges of each garden terrace with varied limestone
 // pockets, cascading foliage and occasional blossom sprays, away from glass.
 const masks=R8.model(group('天然阳台岩槽',reef));
 for(let j=0;j<6;j++){
   let y=Ridge.lodge.level(j),z=Ridge.lodge.face(j);
   for(let k=0;k<35;k++){
     const x=Ridge.lodge.x-8.864+k*.522;
     if(j===0&&abs(x+158.2)<3.02)continue;
     let A=U(.461,1.036),B=U(.236,.349),D=U(.411,.671);
     const u=z+.26+U(-.151,.304);
     stone(x,y-.634,u,A,B,D,.211,.026,U(-.26,.26),k%5?'stone'+(k%5):'bank0',U(.762,.971));
     let height0=U(.364,1.1);
     if(k%4!==2){
       grow(x,y-.413,u+.487,height0,U(0,TAU),.958,k%3,.77);
       if(k%3===1)nursery.fern(x,y-.41,u+.368,height0*1.393,U(0,TAU),k%4)
     }
     if((j===0||k===0||k>=34)&&(k%5===0||k%3===2||k>=34)){
       for(let i=0;i<(k%4)+4;i++){
        const a=U(-.29,.28),l=U(.187,1.24),v=u+.555;
        let V8=[x+a,y-.289,v],p=[x+a+.088,y-.436,v+.139],b=[x+a-.07,y-.49-l,v+.302];
        masks.pipe([V8,p,b],.0091,0x4c5b29,plainLeaf(),4,6);
        for(let n=0;n<8;n++){
          const t=n/8,f=n%2?1:-1,yy=L(p[1],b[1],t),xx=L(p[0],b[0],t)+.1*sin(5*t),zz=L(p[2],b[2],t);
          masks.bulb(xx,yy,zz,.054,.021,.083,n%3?0x567934:0x749038,plainLeaf(),[.57,f*.443,.257*n])
        }
       }
     }
   }
   function plainLeaf(){return R8.plain}
 }
 masks.end();
 function finishShell(){
   for(let [name,data] of [['position',pos],['color',tint]])shell.setAttribute(name,new T.Float32BufferAttribute(data,3));
   shell.setIndex(ix);shell.computeVertexNormals();
   draw(reef,shell,wildStone.mat,'嶙峋断面');Cladding.record(shell)
 }
 finishShell();wildStone.flush();
 return {reef,shell,nRocks}
})();

