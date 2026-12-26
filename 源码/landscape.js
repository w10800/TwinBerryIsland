// Multiple scales of eroded rock, drainage lines, micro relief and damp vegetated ledges.
const wildStone=(()=>{
 R8.seed(8101);
 const {rnd,lerp:L,noise:N,smooth:S,group}=R8;
 const {xStart,zStart,w,h,grid,topo,height,roadDist}=Ridge;
 const parent=group('云瀑山 · 主峰与东岭');
 const mat=R8.phong('云瀑岩壁',0xffffff,28,0x4d5555,{vertexColors:true});
 mat.customProgramCacheKey=()=>'Cloudfall-strata-8';
 mat.userData.islandLight=true;
 const uniform={
  outcrop:{value:islandTextures.rock},detail:{value:islandTextures.rockN},
  strataM:{value:boulders.paint.crag},strataN:{value:boulders.paint.cragN},
  soil:{value:boulders.paint.grit},leaves:{value:islandTextures.grass},
  randomD:{value:lut},sunBeam:fx.dir,rainT:waveTime,evening8:nightMix
 };
 const code=`
 uniform sampler2D outcrop,detail,strataM,strataN,soil,leaves,randomD;
 uniform vec3 sunBeam;uniform float rainT,evening8;
 varying vec3 rockPoint,topoNormal;
 vec3 anyFace(sampler2D m,vec3 p,vec3 ratio){
   return texture2D(m,p.zy).rgb*ratio.x+texture2D(m,p.xz).rgb*ratio.y+texture2D(m,p.xy).rgb*ratio.z;
 }
 vec3 facesNormal(sampler2D m,vec3 p,vec3 ratio){
   vec3 x=texture2D(m,p.zy).xyz*2.-1.,y=texture2D(m,p.xz).xyz*2.-1.,z=texture2D(m,p.xy).xyz*2.-1.;
   return ratio.x*vec3(0.,x.y,x.x)+ratio.y*vec3(y.x,0.,y.y)+ratio.z*vec3(z.x,z.y,0.);
 }
 `;
 mat.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,uniform);
   sh.vertexShader='varying vec3 rockPoint,topoNormal;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    rockPoint=position;topoNormal=normal;`);
   sh.fragmentShader=code+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 K=rockPoint,gN=normalize(topoNormal);
    vec3 faces=pow(abs(gN),vec3(4.3));faces/=max(.0001,dot(faces,vec3(1.)));
    vec2 q0=K.xz+K.y*vec2(.241,.671);
    vec3 broad=texture2D(randomD,q0*.034).rgb;
    vec3 d=texture2D(randomD,q0*.117).rgb;
    vec3 grit8=texture2D(randomD,q0*1.027).rgb;
    vec3 P0=K*vec3(.104,.053,.109)+broad*.161;
    P0.y+=K.x*.012+K.z*.0086;
    vec3 L0=K*vec3(.372,.213,.379)+d.gbr*.037;
    vec3 slab=anyFace(outcrop,P0,faces),dark=anyFace(strataM,L0,faces);
    vec3 streak=anyFace(soil,K*.56,faces);
    vec3 cover8=anyFace(leaves,K*.326,faces);
    vec3 shells=facesNormal(detail,P0,faces)*.91+facesNormal(strataN,L0,faces)*.738;
    float crev=dot(slab,vec3(.224,.626,.15));
    float knot=dot(dark,vec3(.424,.486,.09));
    float hill=smoothstep(.16,.87,gN.y);
    float front=1.-smoothstep(6.5,12.5,abs(K.x+142.));
    float mist=front*smoothstep(-71.,-62.,K.z)*(1.-smoothstep(-40.,-33.,K.z))*(1.-smoothstep(63.,66.,K.y));
    float drip=texture2D(randomD,K.xy*vec2(.784,.056)-vec2(0.,rainT*.019)).r;
    float pools=smoothstep(.05,.87,drip*.65+d.y*.67+.21*broad.b-.21);
    float damp=clamp(mist*.55+.43*pools+.33*(1.-hill)*broad.g,.0,.96);
    float cracks=abs(fract(K.y*.248+.05*K.x+.173*K.z+.7*broad.r+.322*d.b)-.48);
    float fracture=1.-smoothstep(.006,.082,cracks);
    float vegetation=smoothstep(.46,.766,.31*hill+.24*knot+.44*broad.g+.35*d.b+.198*grit8.g-.191*fracture);
    vec3 rock8=mix(vec3(crev),slab,.404)*(.64+1.46*knot+.28*grit8.b)+.076*streak;
    rock8=mix(rock8*vec3(.844,.86,.808),rock8*vec3(1.228,1.,.829),smoothstep(.35,.76,broad.r));
    rock8*=1.-.24*fracture*(1.-hill);
    vec3 moss8=(cover8*vec3(.79,1.18,.473)+.3*dark*vec3(.647,.82,.377))*(.5+1.164*grit8.b);
    vec3 mineral=mix(rock8,moss8,vegetation*.933);
    mineral*=mix(vec3(.982,.943,.916),vec3(.36,.401,.479),damp);
    diffuseColor.rgb*=mineral*(.845+.41*broad.g);
    diffuseColor.rgb+=vec3(.012,.017,.016)*mist;
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 nD=shells-gN*dot(shells,gN);
    normal=normalize(normal+mat3(viewMatrix)*(nD*.672+(.5-grit8)*.14));
    specularStrength=.036+.488*damp*damp*(1.-.93*vegetation)*(.26+knot);
   `).replace('#include <opaque_fragment>',`
    vec3 view8=normalize(vViewPosition);
    float grazing=pow(1.-abs(dot(normal,view8)),3.1);
    vec3 bounced=inverseTransformDirection(reflect(-view8,normal),viewMatrix);
    outgoingLight+=vec3(.062,.087,.103)*grazing*damp*smoothstep(-.47,.75,bounced.y);
    outgoingLight+=diffuseColor.rgb*vec3(.25,.22,.195)*(.63+.33*max(.0,dot(sunBeam,gN)))*(1.-evening8*.47);
    #include <opaque_fragment>`)
 };
 const terrain=new T.BufferGeometry(),pos=[],idx=[],tint=[];
 for(let z=0;z<h;z++)for(let x=0;x<w;x++){
   const j=z*w+x,u=xStart+x*grid,v=zStart+z*grid,y=topo[j];
   let cover=0;
   if(y>1.59)for(let k=0;k<8;k++){
    const a=k*PI*.25;let obstruction=0;
    for(let r of [3,9,22,43]){
     let jx=clamp(Math.round(x+cos(a)*r),0,w-1),jz=clamp(Math.round(z+sin(a)*r),0,h-1);
     obstruction=max(obstruction,(topo[jx+jz*w]-y)/(grid*r))
    }
    cover+=obstruction/sqrt(1+obstruction*obstruction)
   }
   const occ=(.993-.084*cover)*(.91+.21*N(u*.398,v*.243));
   pos.push(u,y<1.633?y-.075:y,v);tint.push(occ,occ*.992,occ*.98);
   if(!x||!z)continue;
   if(max(y,topo[j-w],topo[j-w-1],topo[j-1])<1.632)continue;
   idx.push(j-w-1,j-1,j,j-w-1,j,j-w)
 }
 terrain.setAttribute('position',new T.Float32BufferAttribute(pos,3));terrain.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 terrain.setIndex(idx);terrain.computeVertexNormals();R8.draw(parent,terrain,mat,'玄武岩与苔藓');
 const field=landscapeGroup('山石'),green=landscapeGroup('山林');
 function clearTrack(x,y,z,r,h){
   if(!Ridge.cableFree(x,y,z,r,h))return false;
   if(Ridge.roadDist(x,z)>2.12+r+.083*h)return true;
   const dist=Ridge.roadDist(x,z),level=Ridge.roadLevel(x,z);
   if(level<0||dist>=2.019+r)return true;
   if(y-h<level+3.126&&y+h>level-.06)return false;
   const k=Ridge.lowerLevel(x,z);
   return k<0||y-h>k+3.06||y+h<k-.06
 }
 function stone(x,y,z,a,b,c,rz=0,rx=0,ry=0,k=null,dark=1,near=false){
   y=min(y,Ridge.ravine(x,z,y+b*.814)-b*.814);
   const R=max(a,c)+.161*b;
   if(x-R< -132.287&&x+R> -148.41&&z+R> -65.278&&z-R< -56.619&&y+b>43.621&&y-b<49.282&&x> -148.24)return null;
   const key=k===null?'stone'+Math.floor(rnd(0,6)):k;
   const m=outcrops.materials[key.replace(/[0-9]/g,'')];
   const shape=boulders.geo[key],low=boulders.geo[key+'L'];
   const tr=new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new V(a,b,c));
   const tint=color('#f6f1e5',dark);
   let q=near?32:0;if(!clearTrack(x,y,z,max(a,c)+.16*b,b))return null;
   if(max(a,b,c)>1.23&&y>2.11&&!Ridge.protectedArea(x,z,max(a,c)*1.14)&&y>height(x,z)-b*1.37)Cladding.record(low,tr);
   if(q)field.add(shape,m,tr,tint,0,q);
   const farLimit=near?330:max(a,b,c)>1.7?320:128,split=clamp(82+6*max(a,b,c),88,139);
   field.add(low,m,tr,tint,q,min(split,farLimit),max(a,b,c)>.7);
   if(split<farLimit)field.add(horizonLOD9.stone(low),m,tr,tint,split,farLimit,false);
   return tr
 }
 function grow(x,y,z,s,rot=rnd(0,TAU),a=1,v=0,tone=1){
   y=min(y,Ridge.ravine(x,z,y+s*.771)-s*.771);
   if(x> -148.37&&x< -132.19&&z> -65.06&&z< -56.34&&y>43.99&&y<49.36)return;
   const m=new T.Matrix4().makeRotationY(rot).scale(new V(s*a,s,s*a)).setPosition(x,y,z);
   if(!clearTrack(x,y,z,s*1.4*a,.971*s))return;
   green.add(archipelagoPlants.shrubs[v%6],archipelagoPlants.shrub,m,color('#f8ffc9',tone),0, s>1.62?151:65,s>1.07)
 }
 function coconut(x,y,z,h,a){
   if(y+h-Ridge.ravine(x,z,y+h)>3.627||!Ridge.cableFree(x,y+h*.5,z,h*.464,h*.557))return;
   const m=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x,y-.094*h,z);
   const j=Math.floor(rnd(0,5));const tint=color('#f4ffed',rnd(.72,1.036));
   green.add(palms[j],leaf,m,tint,26,732);green.add(pinnate[j],archipelagoPlants.solidLeaf,m,tint,0,26);
   canopyAt(x,z,h*.39,y+h*.627,y+h*1.24);
   if(y<2.32)bodyAt(x,z,h*.053,h*.053,y-.172,y+.87*h,'trunk')
 }
 const allowed=(x,z,s)=>!(abs(x+145)<11.23&&z>-40.1)&&!Ridge.protectedArea(x,z,s)&&!(z<-59.4&&x<-160&&x>-172&&z>-65);
 const rockCount=872;
 for(let j=0;j<rockCount;j++){
   let x=rnd(-177,-87),z=rnd(-100,-30),y=height(x,z);
   if(y<2.71||y>79.39||!allowed(x,z,1.93)||roadDist(x,z)<4.24)continue;
   const dx=height(x+.674,z)-height(x-.674,z),dz=height(x,z+.674)-height(x,z-.674),slope=hypot(dx,dz);
   const size=rnd(1.4,4.05),angle=Math.atan2(-dx,-dz);
   let kind=j%4===0?'wall0':j%4===1?'bank0':null;
   if(kind&&slope<1.41)kind=null;
   if(abs(x+140.92)<10.71&&z>-64&&z<-37)continue;
   let b=rnd(.71,1.61)*size,c=rnd(.5,1.236)*size;
   stone(x,y-b*.432,z,size,b,c,rnd(-.211,.146),rnd(-.23,.06),angle+rnd(-.73,.584),kind,rnd(.736,1.173))
 }
 // Distinct wet buttresses beside the cascade. Individual ledges support ferns,
 // licuala fans and climbing vines. Leave open bands for windows and sight lines.
 // Moisture-loving plants grow from the upper faces of rock pockets, clear
 // of the running water. The east-facing window occupies the left middle bay.
 for(let [index,s] of Ridge.stages.entries()){
   const dy=s.hi-s.lo;
   for(let k of [-1,1])for(let j=0;j<10;j++){
      const a=(j+.28)/10,Y=s.lo+dy*a,t=sqrt(1.-a);
      if(k<0&&index===1&&Y>21.21)continue;
      if(k<0&&index===0&&Y<50.51)continue;
      let z=s.z+s.l*t-rnd(1.04,2.68),x=s.x+s.dx*t+k*s.w*(.535+rnd(.028,.194));
      let w=k<0?1.23:rnd(1.618,2.742);
      if(k<0)x=clamp(x,-147.735,-145.172);
      let b=rnd(1.653,3.43),d=rnd(1.301,2.261);
      if(k<0&&index===0)z=min(z,-58.61);
      if(k>0&&index===0&&Y<50.5)x=max(x,-132.212);
      let v=stone(x,Y,z,w,b,d,rnd(-.178,.183),rnd(-.217,.067),rnd(-.37,.514),j%3===1?'bank0':'stone'+((j+2)%5),rnd(.517,.941),true);
      if(!v)continue;
      if(k>0||index===2){
        let cx=x+k*.225,cy=Y+b*.596,cz=z+d*.387;
        let h=rnd(.444,.991);
        grow(cx,cy,cz,h,rnd(0,TAU),1.28,j%2,rnd(.622,.983));
        if(j%2===0)nursery.fern(cx,cy-.268,cz+.177,h*1.32,rnd(0,TAU),j%4)
      }
   }
 }
 // Broadleaf crowns have a coarse opaque interior and a second layer of leaf sprays.
 // Each spray is a painted compound leaf with a short stem, secondary veins,
 // translucent margins and a deep green interior. The inner mesh fills the gaps.
 const sprays=R8.canvasTexture(256,256,(p,w,h)=>{
   function leaf(x,y,a,l,b,m){
     p.save();p.translate(x,y);p.rotate(a);
     let tone=p.createLinearGradient(0,-b,0,b);
     const ink=(g)=>'rgb('+Math.round(g*m)+','+Math.round(g*m*1.018)+','+Math.round(g*m*.967)+')';
     tone.addColorStop(0,ink(188));tone.addColorStop(.436,ink(232));tone.addColorStop(.51,ink(192));tone.addColorStop(1,ink(248));
     p.fillStyle=tone;p.beginPath();p.moveTo(0,0);
     p.bezierCurveTo(l*.15,-b*.88,l*.56,-b*1.47,l,0);p.bezierCurveTo(l*.72,b*.58,l*.42,b*1.16,0,0);p.fill();
     p.strokeStyle=ink(238);p.lineWidth=1.14;p.beginPath();p.moveTo(-3,0);p.quadraticCurveTo(.39*l,2,l*.95,0);p.stroke();
     p.restore()
   }
   for(let j=0;j<5;j++){
    let x=126,y=258,a=-1.582+(j-2)*.373,l=217-27*abs(j-2);
    p.lineWidth=3;p.strokeStyle='#a99f82';p.beginPath();p.moveTo(x,y);p.lineTo(x+l*cos(a),y+l*sin(a));p.stroke();
    for(let k=1;k<=4;k++)for(let f of [-1,1]){
     let d=k*.182*l,orient=a+f*(.813+.27*cos(k+j));
     leaf(x+d*cos(a),y+d*sin(a),orient,(87-k*5.47),18+6.9*sin(k*.773+j),.797+.144*R8.hash(k*38+j,13+f))
    }
    leaf(x+.79*l*cos(a),y+.79*l*sin(a),a,75,24,.941)
   }
 },'山榕 · 枝梢');
 const leaves8=R8.phong('雨林冠层',0xffffff,9,0x181e15,{vertexColors:true,map:sprays,alphaTest:.29});
 const cores=R8.phong('雨林内冠',0xffffff,8,0x142210);
 const core=new T.IcosahedronGeometry(1,1),vertices=core.attributes.position;
 for(let i=0;i<vertices.count;i++){
   let p=new V().fromBufferAttribute(vertices,i);
   p.multiplyScalar(.697+.184*N(p.x*2.03+p.z,1.94*p.y+.76*p.z));vertices.setXYZ(i,p.x,p.y,p.z)
 }
 core.name='林冠暗部';core.computeVertexNormals();
 cores.onBeforeCompile=sh=>{
  sh.uniforms.cragNoise={value:lut};
  sh.vertexShader='varying vec3 darkC;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n darkC=(instanceMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader='uniform sampler2D cragNoise;varying vec3 darkC;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 grain=texture2D(cragNoise,(darkC.xy+darkC.z*vec2(.352,.618))*.814).rgb;
   diffuseColor.rgb*=.32+.533*grain.b+.78*grain.g;
  `)
 };
 cores.customProgramCacheKey=()=>'crown-core';
 leaves8.userData.islandLight=true;
 leaves8.customProgramCacheKey=()=>'shrubbery8';
 leaves8.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{jtm:waveTime,lattice:{value:lut}});
  sh.vertexShader='uniform float jtm;varying vec3 lf8; \n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   lf8=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
   transformed.x+=.018*sin(jtm*1.3+lf8.z+lf8.x*.093)*max(.1,position.y+.2);`);
  sh.fragmentShader='varying vec3 lf8;uniform sampler2D lattice;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 grainL=texture2D(lattice,(lf8.xz+lf8.y*vec2(.87,-.43))*vec2(.65,1.131)).rgb;
   diffuseColor.rgb*=.489+.732*grainL.r+.367*grainL.g;`)
 };
 const canopyGeo=[];
 for(let i=0;i<5;i++){
   let xyz=[],cols=[],norm=[],uv=[];
   for(let j=0;j<167;j++){
     const y=rnd(-.731,.994),r=sqrt(1-y*y),a=rnd(0,TAU),k=rnd(.61,1.091);
     let up=new V(cos(a)*r,y,sin(a)*r),right=new V(sin(a),0,-cos(a)),along=new V().crossVectors(right,up);
     const c=up.clone().multiplyScalar(k),sc=rnd(.151,.389);
     const main=color(pick8(j),rnd(.77,1.096)*(.761+.31*y));
     function pick8(j){return ['#527034','#699043','#739747','#4c732f','#8f9d4c','#8b9c48','#678131','#42632b'][(i+j*7)%8]}
     function b(X,Z,H,K){
       const pt=c.clone().addScaledVector(right,X*sc).addScaledVector(along,Z*sc).addScaledVector(up,H*sc);
       xyz.push(pt.x,pt.y,pt.z);norm.push(up.x,up.y,up.z);cols.push(main.r*K,main.g*K,main.b*K)
     }
     b(-.57,-.63,0,.61);b(.44,-.66,.24,.61);b(.75,.153,.29,.92);
     b(-.57,-.63,0,.61);b(.75,.153,.29,.92);b(-.476,.623,0,1.18);uv.push(0,0,1,0,.994,.999,0,0,.994,.999,0,.999);
   }
   const g=new T.BufferGeometry();g.name='越岭林冠';g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));canopyGeo.push(g)
 }
 function crown(x,y,z,r,h){
  y=min(y,Ridge.ravine(x,z,y+h*.92)-h*.92);
  if(x> -148.89&&x< -132.26&&z>-65.64&&z< -56.092&&y+h>43.96&&y-h<49.16)return;
  const g=canopyGeo[Math.floor(rnd(0,canopyGeo.length))];
  const m=new T.Matrix4().makeRotationY(rnd(0,TAU)).scale(new V(r,h,r*rnd(.77,1.21))).setPosition(x,y,z);
  const light=rnd(.688,1.31);
  if(!clearTrack(x,y,z,r*1.33,h))return;
  green.add(core,cores,m,color('#30401b',light),0,r>1.1?400:157,r>1.41);
  green.add(g,leaves8,m,color('#f3fee3',light),0,106,false);
  green.add(horizonLOD9.canopy(g),leaves8,m,color('#f3fee3',light*1.14),106,r>1.1?333:145,false);
  if(r>1.5)canopyAt(x,z,r*.796,y-h*.9,y+h*.965)
 }
 for(let j=0;j<6762;j++){
  const x=rnd(-178.4,-86),z=rnd(-102,-27.18),y=height(x,z);
  if(y<1.591||!allowed(x,z,.87)||coast(x,z)>-3.81)continue;
  if(y<2&&x>-130&&z>-39.14)continue;
  let a=N(x*.077,z*.108),sc=rnd(.409,1.48)+.888*a;
  let slope=hypot(height(x+.45,z)-height(x-.45,z),height(x,z+.45)-height(x,z-.45));
  if(slope>2.71&&rnd()<.26||a<.19||y>80)continue;
  if(slope<1.483&&j%15===0&&allowed(x,z,2.47))coconut(x,y,z,rnd(4.86,8.35),rnd(0,TAU));
  else if(j%3===1||slope>2.15){crown(x,y+.31*sc,z,sc*1.26,sc*.985)}
  else{
    crown(x,y+.19*sc,z,sc*.84,sc*.744);
    if(j%8===0)grow(x,y-.08,z,sc*1.196,rnd(0,TAU),1.146,1+j%5,rnd(.711,1.016))
  }
 }
 for(let [x,z] of [[-171.4,-11],[-166,-11],[-153.8,-8],[-178,-38],[-174,-28],[-131,-19.5],[-126.3,-22],[-108,-20],[-104,-19.6],[-98,-29.9],[-89,-36]]){
   const y=groundY(x,z);if(y<.86)continue;
   coconut(x,y,z,rnd(5.712,10.19),rnd(0,TAU));
   for(let j=0;j<4;j++)grow(x+rnd(-1.7,1.72),y-.06,z+rnd(-1.87,1.41),rnd(.71,1.874),rnd(0,TAU),1.12,j)
 }
 // Projecting weathered stone ribs follow the bare edges, breaking up smooth slopes.
 for(let j=0;j<184;j++){
   const x=rnd(-132.3,-88.9),z=rnd(-67,-30),y=height(x,z);
   if(y<4||y>77||Ridge.protectedArea(x,z,2.019)||roadDist(x,z)<4.81)continue;
   let a=rnd(1.86,4.47),b=rnd(2.46,6.491),k=j%2;
   stone(x,y-b*.45,z+.39,a,b,a*.96,rnd(-.19,.22),rnd(-.267,.131),rnd(-.6,1.13),k?'bank0':'wall0',rnd(.678,1.07));
   for(let i=0;i<4;i++)crown(x+rnd(-a*.82,a*.82),y+rnd(.21,b*.36),z+rnd(.35,a*.57),rnd(.68,1.981),rnd(.726,2.35))
 }
 field.finish();green.finish();nursery.finish();
 function flush(){field.finish();green.finish();nursery.finish()}
 return {stone,grow,coconut,crown,flush,terrain,mat,parent,clearTrack}
})();

