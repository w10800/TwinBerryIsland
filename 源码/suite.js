// Moon Bay: a continuous staircase, private screening salon and glazed sleeping gallery.
(()=>{
setFrame();group=world;
const X=-5,B=-6.35,S=1.65,quartz='#fff2cf',brass='#e8b878',mahogany='#73452d',cedar='#bd8656',seaGlass='#207878',ink='#113f48';
const glow=new T.MeshBasicMaterial({color:0xffdb99,toneMapped:false});
const pearl=new T.MeshBasicMaterial({color:0xbefcee,toneMapped:false});
const stairs=z=>S-clamp((z+23)/13,0,1)*8;
const hidden=(x,z)=>x>-15&&x<5&&z>=-10&&z<0.1||x>-10.66&&x<.66&&z>=0&&z<10.45;
const shaft=(x,z)=>Math.abs(x-X)<1.8&&z> -24&&z< -9.9;
game.inside=()=>{let {x,y,z}=game.P;return y< -2.15&&hidden(x,z)||shaft(x,z)&&(z< -15.85||y< -2.15)};
game.surface((x,z)=>{
 if(shaft(x,z)&&(z< -15.85||game.P.y< -2.15))return stairs(z);
 if(game.P.y< -2.15&&hidden(x,z))return B;
 return null
});
// Discard only within the stair enclosure. The rest of the bay remains swimmable.
for(let m of [seaMat,landMat]){
 let old=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'-suite';
 m.onBeforeCompile=function(s,...args){old.call(this,s,...args);
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(abs(wPos.x+5.)<1.81 && wPos.z> -23.04 && wPos.z< -15.68)discard;\n')
 };m.needsUpdate=true
}
const block=(x,z,w,d)=>game.block(x,z,w,d,0,-9,-2.12);
const lamp=(x,y,z,w,h,d,mat=glow)=>box(x,y,z,w,h,d,'#ffffff',0,mat);
const orb=(x,y,z,r,c,m=wood)=>put(bushG,c,[x,y,z],[r,r,r],null,m);
function ring(x,y,z,rx,ry,c,r=.05,arc=PI){
 for(let i=0;i<30;i++){let p=j=>[x+rx*cos(arc*j/30),y+ry*sin(arc*j/30),z];bar(p(i),p(i+1),r,c)}
}
function sign(x,y,z,words,size=3,a=0){
 let c=document.createElement('canvas');c.width=768;c.height=160;
 const g=c.getContext('2d');g.fillStyle='#163f43';g.fillRect(0,0,768,160);g.strokeStyle='#e7c282';g.lineWidth=5;g.strokeRect(6,6,756,148);g.textAlign='center';g.fillStyle='#ffe6ac';g.font='bold 72px "PingFang SC", sans-serif';g.fillText(words,384,105);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 let mesh=new T.Mesh(new T.PlaneGeometry(size,size*160/768),new T.MeshBasicMaterial({map:tex}));mesh.rotation.y=a;mesh.position.set(x,y,z);scene.add(mesh)
}
box(X,1.49,-23.72,5.5,.32,1.46,quartz);
game.floor(X,-23.72,5.5,1.46,0,1.65);
hip(X,4.86,-19.98,6.5,10.5,1.41,cedar);
box(X,4.72,-19.96,4.3,.31,8.4,mahogany);
sign(X,4.16,-24.23,'月下眠   ·   海底套房',3.56,PI);
sign(X,.16,-16.025,'月牙湾  ·  B1',2.37,PI);
for(let k of [-1,1]){
 let x=X+1.88*k;
 box(x,2.11,-19.89,.25,5.58,8.04,cedar);
 game.block(x,-19.89,.25,8.04);
 for(let i=0;i<=12;i++){
  let z=-23.79+i*.644;
  box(x+k*.145,2.33,z,.126,4.87,.113,mahogany);
 }
 box(x,3.16,-24,.33,3.35,.37,mahogany);
 planter(X+2.35*k,-23.91,.51,1.65);
 lamp(x,3.45,-24.32,.29,.45,.25);
 box(x,3.19,-24.32,.34,.08,.29,mahogany);
}
box(X,2.1,-15.81,3.8,5.21,.22,mahogany);game.block(X,-15.81,3.88,.26,0,-.54,7);
for(let j=-8;j<=8;j++)box(X+j*.218,2.69,-15.66,.119,3.94,.091,cedar);
box(X,2.74,-15.562,3.11,2.27,.14,ink);
ring(X,3.02,-15.444,.51,.51,brass,.035,TAU);
orb(X,3.02,-15.406,.316,'#fff',pearl);
for(let i=0;i<14;i++){
 let p=j=>[X-1.24+.177*j,2.70+.046*sin(.87*j),-15.418];
 bar(p(i),p(i+1),.028,brass);
}
sign(X,2.19,-15.468,'海底卧室 · 绕至背面',2.87);
// Ceiling and wall screens slope with the enclosed stair below the sand.
let H=z=>stairs(z)+2.91;
for(let i=0;i<40;i++){
 let z=-23+(i+.5)*13/40,y=stairs(z);
 box(X,y-.109,z,3.67,.217,.328,i%2?cedar:'#c99766');
 box(X,y+.008,z+.142,3.55,.016,.029,brass);
 for(let k of [-1,1]){
  box(X+1.84*k,y+1.23,z,.2,4.01,.34,ink);
  box(X+1.72*k,y+1.38,z,.06,3.18,.09,mahogany);
  if(i%3===0)lamp(X+1.675*k,y+.29,z,.058,.067,.23)
 }
 if(i>22)box(X,y+2.99,z,3.8,.2,.35,cedar)
}
for(let k of [-1,1]){
 game.block(X+k*1.82,-12.96,.29,6.54,0,-8,-1.43);
 bar([X+1.56*k,S+.92,-23],[X+1.56*k,B+.92,-10],.055,brass);
 for(let n=0;n<=10;n++)bar([X+1.56*k,S-.8*n,-23+1.3*n],[X+1.56*k,S+.92-.8*n,-23+1.3*n],.03,brass)
}
for(let i=0;i<5;i++){
 let z=-11.85+i*.45;
 box(X,B+3.56,z,3.62,.16,.58,mahogany)
}
const sub=new T.Group();scene.add(sub);flush();group=sub;
// Main screening salon
box(X,B-.12,-5,20.2,.24,10.2,cedar);
box(X,B+3.62,-5,20.2,.18,10.12,ink);
for(let i=0;i<26;i++)box(X,B+.002,-10+i*.396,20,.006,.014,mahogany);
for(let k of [-1,1]){
 let x=X+k*10;
 box(x,B+1.8,-5,.21,3.6,10,ink);block(x,-5,.21,10);
 for(let z of [-10,0]){
  box(X+5.85*k,B+1.8,z,8.31,3.6,.21,mahogany);block(X+5.85*k,z,8.31,.22);
  for(let i=0;i<26;i++)box(X+k*(1.82+i*.32),B+1.78,z+(z<0?.14:-.14),.1,3.55,.17,cedar)
 }
 for(let z of [-9.7,-.3])lamp(X+k*5.85,B+3.35,z,8.3,.055,.061);
 box(X+1.62*k,B+1.08,0,.11,2.16,.43,brass);
}
ring(X,B+1.9,0,1.62,1.52,brass,.089);
for(let x=X-9.6;x<X+10;x+=2.34)box(x,B+3.45,-5,.18,.19,10,cedar);
for(let x of [-13,-8,0,3]){
 for(let z of [-7.7,-2.2]){bar([x,B+3.56,z],[x,B+3.13,z],.017,brass);orb(x,B+3,z,.19,'#fff',glow)}
}
sign(X,B+3.14,-9.87,'↑   登 岛',2.17);
box(-1.67,B+1.42,-.2,2.78,1.26,.15,ink);sign(-1.67,B+1.45,-.29,'卧室   →',2.15,PI);
box(-8.3,B+1.42,-.2,2.78,1.26,.15,ink);sign(-8.3,B+1.45,-.29,'←   卧室',2.15,PI);
box(-11.9,B+.02,-5,5.85,.039,7.43,seaGlass);
for(let i=0;i<5;i++){
 let z=-7.41+i*1.22;
 box(-10.62,B+.24,z,1.19,.47,1.13,mahogany);
 box(-10.74,B+.54,z,.99,.24,1.04,'#e8a363');
 box(-10.09,B+.764,z,.28,.89,1.03,'#ce754f');
 for(let k of [-1,1])box(-10.68,B+.64,z+k*.555,1.18,.47,.093,brass)
}
block(-10.55,-5,1.48,6.1);
box(-14.74,B+1.72,-5,.29,2.94,5.45,mahogany);
const screen=new T.Mesh(new T.PlaneGeometry(5.15,2.69),new T.ShaderMaterial({
 uniforms:{t:{value:0},show:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float t,show;
 void main(){
 vec2 a=(u-.5)*vec2(1.92,1.);
 float k=t*.14;
 vec3 sun=vec3(1.,.87,.5),col=mix(vec3(1.,.56,.39),vec3(.12,.23,.46),smoothstep(-.1,.48,a.y));
 vec2 p=vec2(.3*sin(k),.1+.16*sin(k*.74));
 col=mix(col,sun,1.-smoothstep(.109,.115,length(a-p)));
 if(a.y< .034+.042*sin(10.*a.x-k)+.02*cos(a.x*19.+1.4*k))col=vec3(.16,.3,.42);
 if(a.y<-.032){col=mix(vec3(.31,.56,.66),vec3(.05,.21,.34),-a.y*1.9);col+=sun*.55*smoothstep(.7,1.,sin(a.y*290.+8.*sin(a.x*3.+t)))*(1.-smoothstep(0.,.28,abs(a.x-p.x)));}
 vec3 moon=vec3(.95,.83,.61);float cres=length(a)<.19&&length(a-vec2(.096,.032))>.178?1.:0.;
 gl_FragColor=vec4(mix(mix(vec3(.06,.19,.22),moon,cres),col,show),1.);}`}));
screen.position.set(-14.582,B+1.72,-5);screen.rotation.y=PI/2;sub.add(screen);
game.screenOn=()=>!!screen.material.uniforms.show.value;
game.setScreen=v=>{screen.material.uniforms.show.value=+!!v};
game.action(-11.1,B,-5,4.38,()=>screen.material.uniforms.show.value?'关闭海岛短片':'播放海岛短片',()=>{screen.material.uniforms.show.value=1-screen.material.uniforms.show.value;game.chime()});
// Tea bar and shelves
box(4.36,B+1.66,-5,.42,3.28,8,ink);
for(let i=0;i<5;i++){
 let ht=B+.66+i*.56;
 box(3.86,ht,-5,1,.084,7.98,cedar);
 lamp(3.37,ht+.053,-5,.05,.035,7.84);
 for(let j=0;j<18;j++){let z=-8.45+j*.409,r=.28+.07*sin(j+i);bar([3.78,ht+.04,z],[3.78,ht+r,z],.085,[seaGlass,quartz,brass][(i+j)%3]);bar([3.78,ht+r,z],[3.78,ht+r+.11,z],.033,quartz)}
}
block(4,-5,.95,8);box(1.16,B+.52,-5,1.23,1.04,6,ink);box(1.16,B+1.08,-5,1.49,.12,6.21,quartz);
for(let j=0;j<4;j++){
 let z=-7.28+j*1.51;bar([.88,B+1.15,z],[.88,B+1.31,z],.078,seaGlass);
 bar([.88,B+1.138,z],[.88,B+1.147,z],.139,brass)
}
block(1.16,-5,1.46,6.21);
for(let i=0;i<4;i++){
 let z=-7.28+i*1.51;
 bar([-.21,B,z],[-.21,B+.67,z],.079,mahogany);
 bar([-.21,B+.67,z],[-.21,B+.84,z],.37,brass);
 block(-.21,z,.57,.55)
}

// Ocean suite: arched glazing, teak floor, fabric details and luminous perimeter.
box(X,B-.17,5.15,11.34,.34,10.36,cedar);
for(let i=0;i<=38;i++)box(X,B+.002,.27*i,11.3,.004,.012,mahogany);
for(let z of [.08,3.16,7.13,10.36]){
 ring(X,B,z,5.6,4.82,'#185159',.119);
 ring(X,B,z,5.49,4.72,brass,.046);
}
for(let k of [-1,1]){
 let x=X+k*5.59;
 box(x,B+.115,5.14,.23,.46,10.42,mahogany);
 lamp(x-k*.13,B+.29,5.14,.08,.062,10.42,pearl);
 block(x-k*.47,5.2,.24,10.38);
 // Fixed panels above the bedroom doorway close the gap at the vault.
 for(let i=0;i<16;i++){
  let q=j=>[X+k*5.64*cos(j*PI/32),B+4.84*sin(j*PI/32),.02],p=q(i),r=q(i+1);
  if(p[1]>B+3.37)quad([p[0],B+3.35,.02],p,r,[r[0],B+3.35,.02],ink);
  else if(r[1]>B+3.37)tri([p[0],B+3.35,.02],r,[r[0],B+3.35,.02],ink)
 }
}
box(X,B+.06,10.34,11.27,.36,.17,mahogany);lamp(X,B+.26,10.33,10.94,.044,.11,pearl);
block(X,10.33,11.33,.22);
const glassy=new T.MeshBasicMaterial({color:0x6ae8ed,transparent:true,opacity:.042,side:T.DoubleSide,depthWrite:false});
const vault=new T.Mesh(new T.CylinderGeometry(1,1,10.2,40,1,true,-PI/2,PI),glassy);
vault.scale.set(5.57,1,4.8);vault.rotation.x=-PI/2;vault.position.set(X,B,5.2);sub.add(vault);
// Reading nook at the flank, rugs and rounded linen on the bed.
const cushG=new T.BoxGeometry(1,1,1,7,5,6);
let vtx=cushG.attributes.position;
for(let j=0;j<vtx.count;j++){
 let v=new V().fromBufferAttribute(vtx,j),q=v.clone().clampScalar(-.38,.38);
 v.sub(q).normalize().multiplyScalar(.12).add(q);vtx.setXYZ(j,v.x,v.y,v.z)
}
cushG.computeVertexNormals();
function pad(dx,dy,z,w,h,d,c,angle=0){put(cushG,c,[X+dx,B+dy,z],[w,h,d],new T.Quaternion().setFromEuler(new T.Euler(angle,0,0)))}
pad(0,.035,5.84,6.87,.045,5.69,'#f7dbaa');
for(let i of [-1,1])for(let j of [.03,.19])box(X,B+.061,5.84+i*(2.69-j),6.57,.009,.062,seaGlass);
pad(0,.185,5.73,3.61,.31,3.23,mahogany);
pad(0,.423,5.84,3.42,.29,2.98,quartz);
pad(0,.683,4.12,3.65,.89,.19,ink);
for(let j=-16;j<=16;j++){
 let x=X+j*.108;box(x,B+.661,4.014,.061,.815,.03,j%2?cedar:mahogany)
}
box(X,B+1.093,3.996,3.51,.045,.044,brass);
pad(0,.617,6.16,3.43,.32,2.22,'#fffdfa');
pad(0,.792,6.613,3.48,.113,.84,seaGlass);
for(let j of [-1,1])box(X,B+.854,6.613+j*.321,3.56,.011,.048,brass);
block(X,5.73,3.52,3.21);
for(let k of [-1,1]){
 pad(k*.86,1,4.52,1.51,.36,.86,quartz,.93);
 pad(k*.83,.88,4.83,.86,.33,.676,k>0?'#ce6b42':'#317480',.82);
 let x=X+2.35*k;
 bar([x,B+.03,4.49],[x,B+.586,4.49],.42,mahogany);
 bar([x,B+.585,4.49],[x,B+.646,4.49],.46,brass);
 bar([x,B+.65,4.49],[x,B+1,4.49],.042,ink);
 orb(x,B+1.07,4.49,.227,'#fff',glow);
 block(x,4.49,.72,.72);
 pad(4*k,.21,7.61,1.03,.32,2.13,mahogany);
 pad(4*k,.46,7.61,1.04,.28,2.12,quartz);
 pad(4*k,.837,6.91,1,.21,1.18,seaGlass,1);
 block(X+4*k,7.61,.84,1.98);
}
for(let i of [-1,1])box(X+i*4.12,B+1.11,1.04,.38,2.22,.29,brass);
flush();
// Independent underwater panorama bounded below the sea mesh.
const waterShell=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
 side:T.BackSide,uniforms:{t:{value:0},night:{value:0}},
 vertexShader:'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}',
 fragmentShader:`varying vec3 pos;uniform float t,night;
 void main(){
 if(pos.z<-.11)discard;
 vec3 n=normalize(pos-cameraPosition);float v=clamp(.4+n.y*.75,0.,1.);
 vec3 c=mix(vec3(.016,.134,.256),vec3(.05,.753,.789),v);
 float r=pos.x*.76+pos.z*.54;
 float rays=pow(abs(sin(r*.57+t*.17+sin(r*.75+t*.11)*.9)),4.);
 c+=vec3(.16,.27,.26)*(.3+.7*rays)*smoothstep(-.24,.87,n.y);
 vec2 p=pos.xz;
 float caustic=abs(sin(p.x*1.2+p.y*.46+sin(p.y*.85+t*.5))+sin(p.y*1.02+sin(p.x+t*.62))-0.21*sin(t*.5+p.x));
 c+=vec3(.26,.24,.21)*smoothstep(.2,.9,n.y)*(1.-smoothstep(.03,.26,caustic));
 gl_FragColor=vec4(c*mix(1.,.57,night),1.);}`
}));
waterShell.position.set(X,B,5);waterShell.scale.set(37,6.17,37);sub.add(waterShell);
const bottomMat=new T.ShaderMaterial({
 uniforms:{t:{value:0},night:{value:0}},vertexShader:'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}',
 fragmentShader:`varying vec3 pos;uniform float t,night;
 void main(){
 vec2 p=pos.xz;float dist=length(pos-cameraPosition);
 float v=abs(sin(p.x*2.7+sin(p.y*1.7+t*.65))+cos(p.y*2.9+sin(p.x*.86+t*.46)));
 vec3 sand=mix(vec3(.47,.85,.78),vec3(.96,.96,.82),1.-smoothstep(.0,.24,v));
 gl_FragColor=vec4(mix(sand,vec3(.028,.32,.46),smoothstep(.0,21.,dist))*mix(1.,.45,night),1.);}`
});
const sandBed=new T.Mesh(new T.PlaneGeometry(68,68),bottomMat);sandBed.position.set(X,-8.64,6);sandBed.rotation.x=-PI/2;sub.add(sandBed);
let gseed=57;
const dice=()=>((gseed=1664525*gseed+1013904223>>>0)/4294967296);
const corals=['#d5424f','#c57eb4','#f3a537','#a1e597','#29ae8b','#5fa9a0','#c75983'];
for(let i=0;i<92;i++){
 const a=dice()*PI*2,d=9+dice()*12,x=X+d*cos(a),z=5+d*sin(a);
 if(z<.5||abs(x-X)<6.72&&z<12.2)continue;
 const sy=.95+dice()*2.56;
 put(stoneG,['#467f76','#388f92','#36949a','#246787'][i%4],[x,-8.62,z],[.87+dice()*2.3,sy,.85+dice()*2.45]);
 const paint=corals[i%corals.length],by=-8.64+sy*.62;
 for(let j=0;j<5;j++){
  let q=[x+dice()-1,by,z+dice()],r=[q[0]+dice()-.5,q[1]+.56+dice()*.85,q[2]+dice()*.4];
  bar(q,r,.096,paint);
  for(let m of [-1,1]){
   let u=[r[0]+m*(.16+dice()*.25),r[1]+.22+dice()*.29,r[2]+dice()*.29];
   bar(r,u,.068,paint);orb(...u,.083,paint)
  }
 }
}
flush();sub.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false}});
const shoals=[];
function shoal(num,hue,w,base,height,depth,span){
 const blended=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const pos=[],rgb=[];
 const fin=(a,b,c,tint)=>{let c0=color(tint);pos.push(...a,...b,...c);for(let j=0;j<3;j++)rgb.push(c0.r,c0.g,c0.b)};
 for(let k of [-1,1]){
  let e=[.12,.046,k*.138],tail=[-.55,0,0],head=[.49,-.03,0],top=[-.16,.32,0],belly=[-.114,-.24,0];
  fin(head,e,top,hue);fin(tail,top,e,color(hue,.6));fin(belly,e,head,'#fff2d2');fin(tail,e,belly,hue);
  fin([.29,.068,k*.082],[.23,.090,k*.091],[.266,.016,k*.095],'#142629');
  fin([-.03,.01,k*.13],[.11,.02,k*.127],[-.21,-.10,k*.22],'#fff3b6')
 }
 fin([-.46,0,0],[-.8,.21,0],[-.75,-.214,0],hue);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const swarm=new T.InstancedMesh(geo,blended,num);swarm.frustumCulled=false;sub.add(swarm);
 const fish=Array.from({length:num},(_,j)=>[j*.168+dice()*.1,dice()-.5,dice()-.5,w*(.59+dice()*.7)]);
 shoals.push({swarm,fish,base,height,depth,span})
}
shoal(13,'#ffe545',.80,.27,-4,14,13);
shoal(16,'#3d91c9',.85,.48,-3.74,18,14);
shoal(12,'#ff7452',.56,.21,-2.33,11.86,15.15);
shoal(7,'#407a8f',.55,.74,-.86,5,8);
const temp=new T.Object3D();
sub.visible=false;
game.poi('suite','海底卧室',X,-23.8,'朝海走下楼梯，穿过影音厅，进入玻璃穹顶下的卧室。',2.6);
game.poi('lounge','地下影院',X-6,-5,'循海底卧室楼梯下到地下一层，向西走可播放海岛短片。',3.4);
game.tick((t,dt)=>{
 let p=game.P;
 sub.visible=game.inside()||hypot(p.x-X,p.z+22)<14;
 if(!sub.visible)return;
 let night=game.dark?1:0;
 for(let mat of [bottomMat,waterShell.material]){mat.uniforms.t.value=t;mat.uniforms.night.value=night}
 screen.material.uniforms.t.value+=dt*screen.material.uniforms.show.value;
 if(p.y<-4.5&&game.inside()){
  if(p.z>-9.65&&p.z<0&&!game.seen.has('lounge'))game.stamp('lounge');
  if(p.z>1&&!game.seen.has('suite'))game.stamp('suite')
 }
 for(let {swarm,fish,base,height,depth,span}of shoals){
  let top=height>-1;
  fish.forEach(([off,dy,dz,w],j)=>{
   let a=t*.19+base*9+off;
   temp.position.set(X+span*cos(a),height+dy*(top?.16:1.47)+sin(t*.64+j)*(top?.052:.146),depth+sin(a)*(top?2.7:1)+dz*(top?.75:.73));
   temp.rotation.set(0,Math.atan2(-cos(a)*(top?2.7:1),-span*sin(a))+.14*sin(t*5+j),.1*sin(a*3));
   temp.scale.setScalar(w);temp.updateMatrix();swarm.setMatrixAt(j,temp.matrix)
  });swarm.instanceMatrix.needsUpdate=true
 }
});
game.action(X,B,5.67,3.36,'躺下看鱼群',()=>{
 let p=game.P,{x,y,z,yaw,pitch}=p,turn=Math.atan2(sin(PI-yaw),cos(PI-yaw));
 game.chime();
 game.ride(7.8,(u,person)=>{
  let a=clamp(min(u,1-u)*6,0,1);a=a*a*(3-2*a);
  person.x=x+(X-x)*a;person.z=z+(4.98-z)*a;
  person.y=y-.46*a+.32*sin(a*PI);
  person.yaw=yaw+(turn+.15*sin(TAU*u))*a;person.pitch=pitch+(.48+.41*sin(PI*u)-pitch)*a
 },()=>{},'躺在穹顶下 · 观鱼')
});
flush();setFrame();group=world;
})();
