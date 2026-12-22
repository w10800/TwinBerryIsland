// Coastal planting — fronds use a hand-shaped procedural cutout with a second atlas region for bark.
const trees=[],shadows=[],palms=[];
const archipelagoPlants=(()=>{
 const oldSeed=seed;seed=22714;
 const texture=document.createElement('canvas');texture.width=1024;texture.height=1024;
 const c=texture.getContext('2d');
 const fill=(v)=>'rgb('+v+','+v+','+v+')';
 c.fillStyle='#beada0';c.fillRect(0,0,1024,230);
 for(let j=0;j<22;j++){
  let x=0,y=j*10.6,g=c.createLinearGradient(0,y,0,y+10.6);
  g.addColorStop(0,'#675341');g.addColorStop(.17,'#d5bf9d');g.addColorStop(.56,'#b3997a');g.addColorStop(.93,'#8f795d');g.addColorStop(1,'#564835');
  c.fillStyle=g;c.fillRect(0,y,1024,11);
 }
 for(let i=0;i<19000;i++){c.fillStyle=rng(0,1)<.55?'#4b331f30':'#f4d7aa57';c.fillRect(rng(0,1024),rng(0,222),rng(.5,11),rng(.4,3.4))}
 const ym=625;
 for(let side of [-1,1]){
 for(let i=0;i<52;i++){
  const u=i/52,x=13+u*956+rng(-3,3),span=pow(sin((u*.917+.063)*PI),.64);
  let forward=rng(28,74)+112*u,edge=rng(.81,1)*span*side*358;
  if(rng(0,1)<.082)edge*=.56;
  let X=min(x+forward,1016),Y=ym+edge,W=(1-u*.27)*rng(17,27);
  c.fillStyle=fill(Math.floor(rng(188,255)));c.beginPath();c.moveTo(x-W*.5,ym);
  c.quadraticCurveTo(x+forward*.01,Y-edge*.38,X,Y);
  c.quadraticCurveTo(x+W+forward*.04,Y-edge*.47,x+W*.64,ym);c.fill();
  c.strokeStyle='#40542199';c.lineWidth=1.75;c.beginPath();c.moveTo(x,ym);c.quadraticCurveTo(x+W*.32,Y-edge*.39,X,Y);c.stroke();
 }}
 c.fillStyle='#e9e09c';c.beginPath();c.moveTo(0,ym-12);c.lineTo(1024,ym);c.lineTo(0,ym+12);c.fill();
 const map=new T.CanvasTexture(texture);map.flipY=false;map.anisotropy=min(4,ren.capabilities.getMaxAnisotropy());
 leaf.map=map;leaf.alphaTest=.39;leaf.shadowSide=T.DoubleSide;leaf.flatShading=false;
 const shrub=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 function wind(m,type){
  m.customProgramCacheKey=()=>type;
  m.onBeforeCompile=sh=>{
   sh.uniforms.timeFronds=waveTime;
   sh.vertexShader='uniform float timeFronds;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 base=instanceMatrix[3].xyz;
   float phase=dot(base.xz,vec2(.263,.374));
   float bend=sin(timeFronds*1.16+phase)+.53*sin(2.15*timeFronds+phase*.65+position.z*9.);
   ${type==='coconut'?`float spread=smoothstep(.48,1.05,position.y);
      transformed.x+=spread*.012*bend;
      transformed.y+=spread*.012*sin(position.x*15.+phase+timeFronds*2.6)*uv.x;`:`transformed.x+=.022*max(0.,position.y)*bend;`}
   `);
   sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=gl_FrontFacing?vec3(1.):vec3(.9,.98,.7);`)
  }
 }
 wind(leaf,'coconut');wind(shrub,'broadleaf');
 function meshBuilder(){
  const xyz=[],rgb=[],uv=[];
  function tri(p,q,r,c,d=c,e=c){for(let v of [p,q,r]){xyz.push(v[0],v[1],v[2]);uv.push(v[3]??0,v[4]??0)}
   for(let v of [c,d,e])rgb.push(v.r,v.g,v.b)}
  function strip(a,b,c,d,l,h=l){tri(a,b,c,l,l,h);tri(a,c,d,l,h,h)}
  function finish(){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
  return {tri,strip,finish}
 }
 function palmGeo(){
  let {tri,strip,finish}=meshBuilder();
  let lean=rng(.09,.34),h=rng(.87,1.05),sw=rng(-.14,.13);
  function trunk(f,j){let a=j*TAU/8,r=.023-.009*f+.013*exp(-f*25)+.005*exp(-(1-f)*25);return [lean*f*f+cos(a)*r,h*f,sw*sin(f*PI)+sin(a)*r,j/8,(.01+.197*f)]}
  const exp=Math.exp;
  for(let i=0;i<9;i++){
   for(let j=0;j<8;j++){
    let s=i/9,e=(i+1)/9,tone=rng(.91,1.1)*(.65+.45*min(1,s*4))*(1-.48*pow(s,6));
    strip(trunk(s,j+1),trunk(s,j),trunk(e,j),trunk(e,j+1),color('#d4c2b6',tone))
   }}
  for(let j=0;j<19;j++){
   let a=j*2.399+rng(-.23,.23),f=j/18,l=rng(.40,.56)*(.66+.54*sin(PI*f*.86)),X=cos(a),Z=sin(a),curl=rng(-.18,.18),twist=rng(-.44,.44);
   let tint=color(pick(['#80af39','#9aad34','#759b2d','#488331','#72a33a','#9fbc46']),rng(.71,1.1)*(1.14-f*.64));
   if(j===18)tint=color('#b19943',.49);
   const point=(u,k)=>{let d=u*l*(.62+.37*min(1,f*4)),q=k*l*.167,r=q+curl*u*u*l;
    return[lean+X*d+Z*r,h+l*((1.42-.91*f)*u-(.77+.41*f)*u*u)-abs(q)*(.33+.6*u)+q*twist,Z*d-X*r,clamp(u,.005,.995),(.61035+k*.355)]};
   let at=u=>tint.clone().multiplyScalar(.56+.76*u);
   for(let i=0;i<5;i++){let s=i/5,e=(i+1)/5;
    for(let k of [-1,1])strip(point(s,0),point(s,k),point(e,k),point(e,0),at(s),at(e))}
  }
  return finish()
 }
 for(let i=0;i<5;i++)palms.push(palmGeo());
 function leafGeo(style){
  const {tri,strip,finish}=meshBuilder(),flowers=style===2;
  const blades=style===0?11:style===1?18:style===3?9:12;
  const pal=style===0?['#347149','#498344','#387e4a','#86ad42']:style===3?['#245e44','#408438','#57863a']:['#91b551','#5a9549','#6a9e40','#acc34a'];
  for(let i=0;i<blades;i++){
   let q=i/blades,a=i*2.4+rng(-.3,.3),dx=cos(a),dz=sin(a),reach=rng(.60,1)*(.32+.88*q),h=rng(.85,1.36)*(1-q*.59);
   const width=style===1?.047:style===3?.28:.146;
   const curve=(u,k)=>{
    const v=width*sin(u*PI)*k,offset=reach*u;
    return [dx*offset+dz*v,h*(u+.37*sin(PI*u))-abs(v)*.43,dz*offset-dx*v]};
   const hue=color(pick(pal),rng(.8,1.13));
   if(style===1){tri(curve(0,0),curve(.56,1),curve(.56,-1),color('#22411d'),hue,hue);tri(curve(.56,-1),curve(.56,1),curve(1,0),hue,hue,color('#d1c96a'));continue}
   for(let k of [-1,1]){
    let shade=u=>hue.clone().multiplyScalar((.26+.87*u)*(1+k*.11));
    tri(curve(0,0),curve(.38,k),curve(.38,0),shade(0),shade(.38),shade(.38));
    strip(curve(.38,0),curve(.38,k),curve(.72,k),curve(.72,0),shade(.38),shade(.86));
    tri(curve(.72,0),curve(.72,k),curve(1,0),shade(.9),shade(.9),shade(1))
   }
  }
  if(flowers)for(let i=0;i<4;i++){
   let a=i*2.4,X=.45*cos(a),Z=.45*sin(a),h=rng(.85,1.42),v=[X,h,Z];
   strip([0,0,0],[.022,0,.017],[X+.015,h,Z+.018],v,color('#669246'));
   for(let j=0;j<6;j++){
    let u=j*TAU/6,t=[X+cos(u)*.14,h+.07,Z+sin(u)*.14],a=[X+cos(u-.62)*.11,h+.104,Z+sin(u-.62)*.11],b=[X+cos(u+.54)*.11,h+.042,Z+sin(u+.54)*.11],m=color('#ffc04f'),r=color(i===1?'#fff4df':'#f05239');
    tri(v,a,t,m,r,r);tri(v,t,b,m,r,r)
   }
  }
  return finish()
 }
 const shrubs=Array.from({length:4},(_,i)=>leafGeo(i));
 function clump(x,z,y,s,k,rot=rng(0,TAU)){
  put(shrubs[k],color('#ffffff',rng(.75,1.07)),[x,y-.08*s,z],[s,s*rng(.83,1.15),s],new T.Quaternion().setFromAxisAngle(Y,rot),shrub)
 }
 function free(x,z,gap,shore=false){
  if((x>-163-gap&&x<-120+gap&&z>-66-gap&&z<-23+gap)||(x>-146-gap&&x<-105+gap&&z>=-23-gap&&z<1+gap)||(x>116-gap&&x<150+gap&&z>-57-gap&&z<-22+gap)||(x>-11-gap&&x<2+gap&&z>-29-gap&&z<-10+gap))return false;
  if(coast(x,z)>(shore?-3.5:-8.5)-gap)return false;
  if(hypot(x-2,z-91)<5+gap)return false;
  for(let s of data.sites){
   const [u,v]=project(s,x,z),w=halfDeck(s),d=frontEdge(s);
   if(abs(u)<w+gap&&v> -s.d/2-2.4-gap&&v<d+gap)return false;
   if(!shore&&(s.pools.length||['P','L','J','H','Q'].includes(s.id))&&v>0&&v<60&&abs(u)<w*.9+gap)return false
  }
  for(let {segments,width,kind} of groundRoutes)for(let {x:a,z:b} of segments){
   let r=gap+width/2+(kind==='roof'?1.61:.55);
   if(abs(x-a)>r||abs(z-b)>r)continue;
   if((x-a)**2+(z-b)**2<r*r)return false
  }
  return true
 }
 function shadow(x,z,r){if(groundY(x,z)>1.612)shadows.push([x,z,r])}
 function palm(x,z,h,a=rng(0,TAU)){
  put(pick(palms),color('#ffffff',rng(.8,1.09)),[x,groundY(x,z)-.07,z],[h,h,h],new T.Quaternion().setFromAxisAngle(Y,a),leaf);trees.push([x,z]);shadow(x,z,h*.43)
 }
 for(let [x,z,h,r] of [[10,-14.5,8.6,1.97],[13,-14.7,10.8,1.13],[-12,-22.4,9.33,1.95],[-16,-22,11.5,1.64],[29,-6.3,9.5,1.46],[32,-6.4,7.2,1.22],[38,2,10.8,.88],[-58,18,10,.55],[-46,34,8.1,1.44],[-41,40,10.5,1.65],[-26,81,9.6,.73],[4,91,7,1.27],[48,42,10.9,3.07],[49,37,8.5,3.62],[53,50,11,2.97],[65,61,8,2.65],[-15,82,8.55,2.75]]){
  if(coast(x,z)<-2.5&&free(x,z,.3,true))palm(x,z,h,r)
 }
 for(let i=0;i<11800&&trees.length<421;i++){
  let x=rng(-173,164),z=rng(-108,109),h=rng(5.3,14.7),seaside=i%5===0;
  if((x>85&&x<111&&z>-88&&z<-55)||(x>-80&&x<-46&&z>-3&&z<27)||!free(x,z,h*(seaside?.17:.37),seaside)||trees.some(([a,b])=>((x-a)**2+(z-b)**2)<24))continue;
  palm(x,z,h)
 }
 for(let i=0;i<1250;i++){
  let x=rng(-173,164),z=rng(-109,110),h=rng(.67,1.74);
  if(!free(x,z,h*.62))continue;
  clump(x,z,1.62,h,3);shadow(x,z,h*1.25)
 }
 for(let [x,z] of trees){
  const y=groundY(x,z);if(y<.56)continue;
  for(let j=0;j<3;j++){
   let a=rng(0,TAU),r=rng(.35,1.85),u=x+r*cos(a),v=z+r*sin(a);
   clump(u,v,groundY(u,v),rng(.37,1.23),j===0?0:j===1?1:rng(0,1)<.27?2:1)
  }
 }
 for(let [x,z] of [[7.6,-14],[8.4,-16.5],[9.4,-18.2],[12,-14.4],[-12,-23],[24,-8.6],[34,-6.2],[42,3],[-56,7],[51,30],[45,48],[0,93],[-3,88],[-12,87],[-35,32],[-53,27],[-59,-1],[57,-16],[107,0],[33,-28]]){
  for(let k=0;k<13;k++){
   let u=x+rng(-2.4,2.4),v=z+rng(-1.8,1.8);
   if(!free(u,v,.25,true))continue;let s=rng(.36,1.04);clump(u,v,groundY(u,v),s,k%4);shadow(u,v,s)
  }
 }
 flush();
 // Keep a compact near set of understory instances. Rebuild it only after a
 // five-metre move, so distant shrubs consume neither draw calls nor triangles.
 const patches=world.children.filter(m=>m.material===shrub&&m.isInstancedMesh).map(m=>{
   const rgb=m.instanceColor.array.slice(),mat=m.instanceMatrix.array.slice();
   m.frustumCulled=false;
   return (x,z,r)=>{
    const a=m.instanceMatrix.array,c=m.instanceColor.array;
    let slots=0;
    for(let j=0;j<mat.length;j+=16){
      const dx=mat[j+12]-x,dz=mat[j+14]-z;
      if(dx*dx+dz*dz>r*r)continue;
      a.set(mat.subarray(j,j+16),16*slots);
      let col=j/16*3;c.set(rgb.subarray(col,col+3),3*slots);
      slots++;
    }
    m.count=slots;m.visible=slots>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
   }
 });
 let prev=[1e3,1e3,0];
 function update(x,y,z){
   let limit=y>26?560:innerWidth<750?72:105;
   if(prev[2]===limit&&hypot(prev[0]-x,prev[1]-z)<5.)return;
   for(let patch of patches)patch(x,z,limit);prev=[x,z,limit]
 }
 seed=oldSeed;return{clump,shrub,update}
})();
const aoMat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 f;void main(){f=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 f;void main(){gl_FragColor=vec4(.05,.13,.025,.48*pow(max(0.,1.-2.*length(f)),1.4));}'});
const ao=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),aoMat,shadows.length);shadows.forEach(([x,z,r],i)=>ao.setMatrixAt(i,new T.Matrix4().makeScale(r,1,r).setPosition(x,1.649,z)));scene.add(ao);
capturing=false;setFrame();group=world;

