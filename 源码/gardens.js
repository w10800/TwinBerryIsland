// 山泉游园 · the two islands' outdoor activities.
(()=>{
setFrame();group=world;
const amber='#cd9956',pine='#3c704b',tile='#dcc9a1',basalt=['#6c735f','#737664','#887c66','#585f54','#919379','#526055'];
const plank='#b78053',gold='#ffc867',ebony='#674531',h=1.622;
const localLight=new T.MeshBasicMaterial({color:'#fff3d2'});
game.tick(()=>archipelagoPlants.update(game.P.x,game.P.y,game.P.z));
const gardenTime={value:0},dusk={value:1};
const poolGlass=new T.ShaderMaterial({
 uniforms:{time:gardenTime,dusk,foamMap:{value:lut}},
 vertexShader:`varying vec3 xz;varying vec2 pt;
 void main(){pt=position.xz;vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
 xz=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`varying vec3 xz;varying vec2 pt;uniform float time,dusk;uniform sampler2D foamMap;
 void main(){
  vec2 uv=xz.xz*vec2(.079,.112);
  vec3 n=texture2D(foamMap,uv+vec2(.013,-.009)*time).rgb;
  vec2 sp=texture2D(foamMap,uv*1.38+n.rg*.094+vec2(.005,.016)*time).rg;
  float caustic=pow(1.-abs(sp.x*2.-1.),8.)+.5*pow(1.-abs(sp.y*2.-1.),11.);
  float edge=smoothstep(.42,1.,length(pt));
  float spa=step(0.,xz.x);
  vec2 point=mix(vec2(-145.0,-36.0),vec2(128.5,-43.1),spa);
  vec2 delta=xz.xz-point;
  float d=length(delta*vec2(mix(.38,1.,spa),1.0));
  float rings=.5+.5*sin(17.6*d-6.8*time+1.3*n.g);
  float sun=pow(clamp(dot(normalize(vec3(sp-.5,.22)),normalize(vec3(.5,-.12,.92))),0.,1.),17.);
  vec3 floorTint=mix(vec3(.045,.315,.355),vec3(.093,.468,.432),spa);
  float grout=abs(sin((xz.x+xz.z)*7.4)+sin((xz.x-xz.z)*8.1));
  vec3 rgb=mix(floorTint,vec3(.75,.944,.80),clamp(.39*n.r+.53*edge+.12*caustic+.036*grout,0.,1.));
  vec3 eye=normalize(cameraPosition-xz);
  float grazing=pow(1.-max(eye.y,0.),3.6);
  vec3 reflected=mix(vec3(.1,.24,.17),vec3(.87,.95,.99),smoothstep(.35,.61,sp.x+.3*eye.y));
  float foam=smoothstep(.4,.77,n.x+.35*sp.y+.2*(1.-d));
  rgb=mix(rgb,reflected,grazing*.54);rgb+=.22*sun+.40*pow(sp.g,7.);
  rgb+=vec3(.22,.26,.28)*pow(rings,5.)*exp(-.67*d);
  rgb=mix(rgb,vec3(.93,.996,.96),foam*(1.-smoothstep(.18,3.8-spa*2.69,d)));
  rgb+=spa*vec3(.25,.128,.02)*(1.-dusk)*(.8+n.r)*edge;
  gl_FragColor=vec4(rgb*dusk,1.);

 }`
});
game.tick(t=>{gardenTime.value=t;dusk.value=1.-.30*nightMix.value});
const waterHot=poolGlass,stream=poolGlass;
// Eroded outcrops and smaller worn cobbles. Each instance has a different
// silhouette; pigment and lichen are calculated in world coordinates.
const outcrop=Array.from({length:3},(_,g)=>{
 let b=new T.IcosahedronGeometry(1,g===0?1:3),q=b.attributes.position;
 for(let i=0;i<q.count;i++){
  let x=q.getX(i),y=q.getY(i),z=q.getZ(i),r=1+.052*sin(x*8.+g+y*3)*cos(z*6+y*7)+.035*cos(x*4+y*13-z*6);
  let n=g===0?.88:.70,edge=x=>Math.sign(x)*pow(abs(x),n);
  q.setXYZ(i,r*edge(x)+.085*y,r*edge(y)+.044*x,r*edge(z))
 }
 b.computeVertexNormals();return b
});
const stoneMat=new T.MeshLambertMaterial({side:T.DoubleSide});
stoneMat.customProgramCacheKey=()=>'island-basalt-v4';
stoneMat.onBeforeCompile=s=>{
 s.uniforms.rockMap={value:lut};
 s.vertexShader='varying vec3 rockPt;varying vec3 incline;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  rockPt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  incline=normalize(mat3(instanceMatrix)*normal);`);
 s.fragmentShader='varying vec3 rockPt;varying vec3 incline;uniform sampler2D rockMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 st=(abs(incline.z)>.65?rockPt.xy:rockPt.zy)+vec2(.06,.09)*rockPt.xz;
 vec3 s=texture2D(rockMap,st*.16).rgb;
 vec3 veins=texture2D(rockMap,st*vec2(.21,.58)+.094*s.rg).rgb;
 vec3 bits=texture2D(rockMap,st*1.51).rgb;
 float trough=1.-smoothstep(.0,.095,abs(veins.x-.484));
 float wet=1.-smoothstep(1.85,2.8,rockPt.y+.36*s.y);
 float skirt=smoothstep(.18,.88,incline.y*.5+.5);
 float moss=smoothstep(.53,.67,.55*s.x+.45*veins.z+.084*incline.y);
 diffuseColor.rgb*=.62+.45*(s.x-.5)+.65*(veins.z-.5)+.43*(bits.b-.5)+.64*skirt;
 diffuseColor.rgb*=1.-.36*trough-.29*wet;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.143,.035)*(.57+1.30*bits.g),moss*.94);
 diffuseColor.rgb+=wet*.025*vec3(.55,.84,1.0);`)
};
function rock(x,y,z,a,b,c,col=pick(basalt),rough=false){
 if(z> -48&&z<-35&&x>-140&&x<-128&&a>2)x=min(x,-133.8-a*.49);
 let rank=max(a,b,c)>1.15?1+((Math.floor(x+z)&1)):0;
 put(outcrop[rank],col,[x,y,z],[a,b,c],new T.Quaternion().setFromEuler(new T.Euler(rng(-.19,.19),rng(-.68,.68),rng(-.17,.17))),stoneMat);
}
function frond(x,z,y,s=1,red=false){
 const k=red?2:Math.floor(abs(x*47+z*13))%2?0:3;
 archipelagoPlants.clump(x,z,y,s,k);
 if(s>.8)archipelagoPlants.clump(x+.25*s,z+.18*s,y,s*.63,1)
}

function glow(x,z,y=h){
 box(x,y+.47,z,.21,.94,.21,ebony);
 box(x,y+1.1,z,.36,.42,.36,'#ffebb6',0,localLight);
 for(let a of [-1,1])for(let b of [-1,1])box(x+.165*a,y+1.1,z+.165*b,.034,.45,.034,ebony);
 box(x,y+1.33,z,.50,.08,.50,ebony);
 box(x,y+1.39,z,.35,.064,.35,amber);
}
function postFence(x,z,X,Z,Y=h,cap=Y+1){
 let L=hypot(X-x,Z-z),n=Math.ceil(L/1.9),rot=Math.atan2(X-x,Z-z)/rad;
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n,(Y+cap)/2,z+(Z-z)*i/n,.12,cap-Y+.06,.12,ebony);
 for(let i of [.35,.62,1])bar([x,(1-i)*Y+i*cap,z],[X,(1-i)*Y+i*cap,Z],i===1?.075:.023,i===1?plank:tile);
 game.block((x+X)/2,(z+Z)/2,.13,L,rot,Y-.12,cap+.05);
}
function mat(x,z,w,d,y,c=plank){
 box(x,y-.16,z,w,.32,d,ebony);box(x,y-.032,z,w+.02,.069,d+.02,c);
 for(let k=-d/2+.2;k<d*.5;k+=.2)box(x,y+.005,z+k,w,.004,.007,ebony);
 game.floor(x,z,w,d,0,y);
}
function ring(x,z,rx,rz,y,mat,col='#fff',size=1){
 put(roundG,col,[x,y-.076,z],[rx,.152,rz],null,mat);
}
function poolBasin(x,z,rx,rz,y,mat,omit){
 // A fitted elliptical stone ring. The walkable surface slopes down inside the coping.
 ring(x,z,rx+.6,rz+.6,y-.034,instWood,'#917d60');ring(x,z,rx,rz,y,mat);
 for(let i=0;i<42;i++){
  let t=TAU*i/42;if(omit(t))continue;
  const ax=x+rx*cos(t),az=z+rz*sin(t);
  rock(ax,y-.16,az,rng(.6,1.05),rng(.26,.61),rng(.61,.95));
  if(i%4===1)frond(ax+cos(t)*.45,az+sin(t)*.52,h+.2,rng(.45,1.42),true);
 }
 game.surface((qx,qz)=>{
  let r=hypot((qx-x)/rx,(qz-z)/rz);
  if(r>1.15)return null;
  if(r>1)return y+.16*(1.15-r)/.15;
  return y+.16-1.20*clamp((1-r)*2.85,0,1);
 });
}
for(let x of [-150,-144,-138])for(let k=0;k<3;k++){
 const top=12-.6*k+(x===-144?1:0),z=-46-k*4.0;
 rock(x,6,z,6.7,top*.58,5.35);
 rock(x-1.5,top-1.3,z-1,4,2.1,3.4);
}
for(let side of [-1,1]){
 for(let j=0;j<8;j++){
  let x=-144+side*(7.1+sin(j*2.93)*1.4),z=-39.5-j*2.56;
  let Y=11.5-abs(j-3)*.76+rng(-.65,.95);
  rock(x,Y*.43,z,3.97,Y*.66,3.8);
  for(let k=0;k<2;k++)rock(x+side*2,Y*.31,z+1,3.68,Y*.4,2.36);
  frond(x+side*3.1,z-.8,Y*.57,2.4,j%3===0);
 }
}
for(let i=0;i<36;i++){
 let a=TAU*i/36,xx=-144+cos(a)*12.5,zz=-49+12*sin(a);
 if(zz> -39.25)continue;
 let s=rng(1.2,2.8);
 rock(xx,2.1,zz,s,1.4*s,1.5*s);
 frond(xx+cos(a)*1.6,zz+sin(a)*1.9,2,rng(1.3,2.6),true);
}
game.block(-144,-49,20,17.4,0,-2,10.85);
game.block(-144,-49,24,18,0,-2,6.5);
game.block(-144,-59.8,19.9,3.5,0,-2,7.9);
game.block(-151,-40,5,7,0,-2,9.4);
game.block(-137.7,-40.1,4.1,6.6,0,-2,9.4);
poolBasin(-145,-34.45,6.75,5.75,1.84,stream,t=>t<.74||t>4.7&&t<5.15);
for(let j=0;j<9;j++){
 let x=-149+j*1.24,z=-41.1-.31*sin(j*5),y=11-.4*sin(j*3.2);
 rock(x,y*.47,z,2.2,y*.55,1.8);
 rock(x,y,z,1.6,.77,1.55);
 if(j<2||j>6)frond(x,z+.65,y+.77,1.32);
}
// Two fast falling translucent sheets. Their constant-acceleration trajectory
// flows into a pale foam apron; moving droplets continue through the apron.
const uniforms={time:{value:0},day:{value:1},wMap:{value:lut}};
const sheetMaterial=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms,
 vertexShader:`varying vec2 vUv; uniform float time;
 void main(){vUv=uv;vec3 p=position;
 p.z+=.06*sin(time*4.+uv.x*50.-uv.y*8.)+.035*sin(uv.y*40.-time*12.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 vUv; uniform float day,time;uniform sampler2D wMap;
 void main(){float u=vUv.x;float v=vUv.y;
 float t=time*.81;
 vec3 ribbons=texture2D(wMap,vec2(u*.82-.036*v,v*.083-t*.092)).rgb;
 vec3 streaks=texture2D(wMap,vec2(u*.45+.016*ribbons.r,v*.30-t*.32)).rgb;
 vec3 grain=texture2D(wMap,vec2(u*2.06,v*.97-t*.64)).rgb;
 float f=clamp((streaks.g-.44)*1.65+(ribbons.r-.4)*1.32+.28*(grain.b-.3),.0,1.);
 float mist=smoothstep(.48,.98,v+.15*grain.r);
 vec3 c=mix(vec3(.148,.535,.55),vec3(.87,.982,.969),clamp(.24+f+.17*v,.0,1.));
 c=mix(c,vec3(.875,.98,.967),mist*.59);
 float alpha=(.43+.59*f+.24*mist)*smoothstep(.02,.12,u+.055*(ribbons.b-.45))*smoothstep(.02,.12,1.-u+.055*(grain.b-.45));
 if(alpha<.018)discard;
 gl_FragColor=vec4(c*day,min(1.,alpha));}`
});
for(let j=0;j<8;j++){
 let g=new T.PlaneGeometry(1,1,14,33),attr=g.attributes.position;
 const X=[-149.3,-147.64,-145.5,-143.29,-141.99,-145.88,-143.87,-147.64,-150.44][j];
 const width=[1.28,2.04,1.86,2.63,.94,1.26,1.34,.79,.60][j];
 for(let i=0;i<attr.count;i++){
  let u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i);
  attr.setXYZ(i,X+(u-.5)*width*(1+.28*v)+.16*sin(j+v*2.),11.62+.14*cos(j*6)-9.98*v*v,-41.2+(4.29+j*.19)*v+.14*cos(u*13.8+j)+.19*sin(j));
 }
 let mesh=new T.Mesh(g,sheetMaterial);scene.add(mesh);
}


for(let i=0;i<71;i++){
 let x=rng(-149,-140.92),z=rng(-37.7,-35.2);
 put(bushG,pick(['#ecf9ed','#b9e8de','#e1f6ea']),[x,1.863,z],[rng(.28,.66),rng(.054,.16),rng(.27,.52)]);
}
for(let i=0;i<20;i++){
 let t=rng(0,TAU),d=rng(1,4.5),x=-145+cos(t)*d,z=-34+sin(t)*d*.8;bar([x,1.86,z],[x+.58,1.86,z+.16],.018,'#c6fbf0')
}
const sparks=Array.from({length:591},(_,i)=>[rng(-149.47,-141.12),rng(-.42,.51),rng(.65,1.4),rng(.0,1),rng(-.25,.24),i%3===0]);
const splashG=new T.BufferGeometry(),splashA=new T.BufferAttribute(new Float32Array(sparks.length*3),3);splashG.setAttribute('position',splashA);
const splash=new T.Points(splashG,new T.PointsMaterial({size:.069,color:'#e7ffff',transparent:true,opacity:.76,depthWrite:false}));
splash.frustumCulled=false;scene.add(splash);
game.tick((t)=>{
 const close=hypot(game.P.x+145,game.P.z+36)<104;
 uniforms.time.value=t;uniforms.day.value=1.-.31*nightMix.value;splash.visible=close;
 if(!close)return;
 for(let i=0;i<sparks.length;i++){
  let [x,d,s,f,k,up]=sparks[i],v=(f+t*s*.86)%1;
  splashA.setXYZ(i,x+v*k,up?1.82+v*(1-v)*s*5:11.46-9.64*v*v,-36+d+(up?1.38*v:-4.33*(1-v)));
 }
 splashA.needsUpdate=true;
});
game.poi('falls','林间飞瀑',-143,-25.5,'沿瀑布右侧木阶上山，林间滑索在山顶。',8.5);
glow(-137.4,-31);glow(-146.6,-26.7);


// Hill stairs: two flights with a full-depth landing. The walking surface is
// interpolated between step treads so the first-person camera doesn't jitter.
function flight(x,z,ux,uz,n,base,rise){
 const dx=ux*.4,dz=uz*.4,ox=-uz*1.42,oz=ux*1.42;
 for(let i=0;i<n;i++){
  let px=x+dx*(i+.5),pz=z+dz*(i+.5),y=base+rise*(i+1);
  box(px,y-.115,pz,ux?.413:2.96,.23,uz?.413:2.96,i%3===0?'#bb8858':'#c99862');
  if(i%4===0)for(let j of [-1,1]){
   let xx=px+j*ox,zz=pz+j*oz;
   bar([xx,y-.27,zz],[xx,y+1,zz],.113,ebony,true);
   if(i%8===0)bar([xx,h-.05,zz],[xx,y-.15,zz],.16,ebony,true);
  }
 }
 for(let j of [-1,1]){
  let x1=x+j*ox,z1=z+j*oz,x2=x1+dx*n,z2=z1+dz*n;
  for(let k of [-.23,.53,1.02])bar([x1,base+k,z1],[x2,base+n*rise+k,z2],k<0?.24:.088,k<0?ebony:plank,true);
  game.block((x1+x2)/2,(z1+z2)/2,ux?n*.4:.13,uz?n*.4:.13);
 }
}
const step=.194,landing=h+44*step,summit=landing+22*step;
flight(-126,-37.4,0,-1,44,h,step);
mat(-126,-56.5,3,3,landing);flight(-127.5,-56.5,-1,0,22,landing,step);
mat(-138.65,-50.4,4.9,15.4,summit);
postFence(-124.58,-54.9,-124.58,-58,landing);
postFence(-124.58,-58,-127.5,-58,landing);
postFence(-136.3,-58,-141.0,-58,summit);
postFence(-141,-58,-141,-42.81,summit);
postFence(-136.32,-54.98,-136.32,-42.81,summit);
postFence(-141,-42.81,-136.32,-42.81,summit);
game.block(-138.65,-50.4,4.86,15.3,0,-8,10);
game.block(-126,-56.5,3,3,0,-2,landing-.54);
game.block(-131.9,-56.5,8.78,2.96,0,-2,landing-1);
game.surface((x,z)=>{
 if(abs(x+126)<1.5&&z>=-55&&z<=-37.4)return h+(-37.4-z)*step/.4;
 if(abs(z+56.5)<1.5&&x<=-127.5&&x>=-136.30)return landing+(-127.5-x)*step/.4;
 return null;
});
for(let i of [-1,1])for(let j of [-1,1]){
 const x=-138.6+1.94*i,z=-50+6.4*j;bar([x,h,z],[x,summit,z],.28,ebony,true);
}
for(let z of [-56,-49])glow(-140.54,z,summit);
glow(-127.6,-37.25);glow(-124.4,-37.25);
for(let i of [-1,1]){
 bar([-126,h+.3,-37.8],[-126+1.24*i,h+.3,-36.8],.098,'#d58944');
}
function flag(x,z,y,col){
 bar([x,y,z],[x,y+4.2,z],.056,ebony);
 for(let i=0;i<3;i++)tri([x,y+4.1-i*.51,z],[x,y+3.66-i*.51,z],[x+1.3-i*.15,y+3.73-i*.51,z+.2],i===1?linen:col);
}
flag(-124.1,-37.9,h,'#cc543a');flag(-140.84,-43.26,summit,'#b13432');
// Rope zipline: the camera follows a sagging cable rather than a straight line.
const start=[-138.55,summit,-44.5],end=[-113.1,2.21,-6.1],dir=Math.atan2(end[0]-start[0],-(end[2]-start[2])),dx=sin(dir),dz=-cos(dir);
const mix=(a,b,k)=>a+(b-a)*k,soft=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
const smoothView=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
mat(end[0],end[2],5.5,5.2,end[1]);flag(end[0]+2.6,end[2]-2.24,end[1],'#ce3a38');
for(let i=0;i<3;i++){
 let y=end[1]-(i+1)*.167;box(end[0],y-.12,end[2]+2.8+i*.4,4.11,.24,.42,plank);
 game.floor(end[0],end[2]+2.8+i*.4,4.1,.41,0,y);
}
for(let [x,y,z] of [start,end]){
 for(let j of [-1,1]){
  let xx=x+dz*1.6*j,zz=z-dx*1.6*j;
  bar([xx,y,zz],[xx,y+3.71,zz],.28,ebony,true);
  bar([xx,y+2.55,zz],[x+dz*.45*j,y+3.66,z-dx*.45*j],.16,plank,true);
  game.block(xx,zz,.24,.24,0,y-.12,y+3.74);
 }
 bar([x-dz*1.9,y+3.71,z+dx*1.9],[x+dz*1.9,y+3.71,z-dx*1.9],.33,ebony,true);
 bar([x,y+3.04,z],[x,y+3.74,z],.10,gold);
}
const lineY=t=>mix(start[1],end[1],t)-.78*sin(PI*t);
function point(t){return [mix(start[0],end[0],t),lineY(t)+3.08,mix(start[2],end[2],t)]}
for(let i=0;i<36;i++)bar(point(i/36),point((i+1)/36),.038,'#363e3b');
bar([start[0],start[1]+2.11,start[2]],point(0),.042,pillar);
bar([start[0]-.51,start[1]+2.11,start[2]],[start[0]+.51,start[1]+2.11,start[2]],.076,amber);
game.poi('zip','林梢滑索',start[0],start[2],'从瀑布东侧橙旗旁的木阶上山，走到顶端体验滑索。',2.6);
game.action(...start,2.6,'滑向森林空地',()=>{
 const p0={...game.P};game.stamp('zip');game.chime();
 game.ride(6.8,(u,p)=>{
  let k=soft(u/.16),v=soft((u-.12)/.83),a=point(v);
  p.x=mix(p0.x,a[0],k);p.z=mix(p0.z,a[2],k);p.y=mix(p0.y,a[1]-3.08,k);
  p.yaw=smoothView(p0.yaw,dir,k)+.16*sin(PI*v*2);
  p.pitch=mix(p0.pitch,-.12,k)-.38*sin(PI*v);
 },()=>game.notice('滑索抵达林间空地。往西走是双人秋千。'),'林梢滑索');
});
game.action(-126,h,-36.5,3.0,'沿木阶上山',()=>{
 const origin={...game.P};
 const path=[[origin.x,origin.y,origin.z,origin.yaw,origin.pitch],[-126,h,-37.4,0,.24],[-126,landing,-55,0,.23],[-126,landing,-56.5,-PI/2,0],[-127.5,landing,-56.5,-PI/2,.24],[-136.3,summit,-56.5,-PI/2,.24],[-138.55,summit,-56.5,-PI+.01,-.12],[-138.55,summit,-44.9,dir,-.22]];
 const times=[0,.077,.41,.48,.52,.70,.78,1];
 game.ride(9,(u,p)=>{
  let i=0;while(i<6&&u>times[i+1])i++;
  let t=(u-times[i])/(times[i+1]-times[i]),a=path[i],b=path[i+1];
  p.x=mix(a[0],b[0],t);p.y=mix(a[1],b[1],t);p.z=mix(a[2],b[2],t);
  p.yaw=smoothView(a[3],b[3],soft(t));p.pitch=mix(a[4],b[4],soft(t));
 },()=>game.notice('已到山顶。抓住滑索，出发！'),'攀登观瀑台');
});
// Two garden swings on the clearing; while the visitor rides one, its seat and ropes swing in sync.
const swingX=-133,swingZ=-16;
for(let x of [swingX-3.35,swingX+3.35]){
 for(let s of [-1,1]){
  bar([x,h,swingZ+s*1.58],[x,h+4.63,swingZ],.153,ebony);
  game.block(x,swingZ+s*.88,.23,1.53);
 }
 bar([x,h+1.73,swingZ-1.03],[x,h+1.73,swingZ+1.03],.085,plank);
}
bar([-137,h+4.66,swingZ],[-129,h+4.66,swingZ],.163,plank);
glow(-137,-14);glow(-129,-14);
const swings=[-134.5,-131.5].map((x,i)=>{
 const pivot=new T.Group();pivot.position.set(x,h+4.52,swingZ);scene.add(pivot);
 const ropeMat=new T.MeshLambertMaterial({color:0xf1e1b8}),seatMat=new T.MeshLambertMaterial({color:i?0xd37c65:0x2b747e});
 for(let sign of [-1,1]){
  const line=new T.Mesh(roundG,ropeMat);line.position.set(sign*.99,-1.92,0);line.scale.set(.035,3.84,.035);pivot.add(line);
 }
 let seat=new T.Mesh(boxG,seatMat);seat.scale.set(2.12,.19,.94);seat.position.y=-3.84;pivot.add(seat);
 let anim=false;
 game.action(x,h,swingZ,2.34,'荡秋千',()=>{
  const origin={...game.P};anim=true;
  game.ride(8,(u,p)=>{
   let k=soft(u/.095)*(1-soft((u-.905)/.095)),a=.65*sin((u-.09)*TAU*2.19)*k;
   pivot.rotation.x=a;
   p.x=mix(origin.x,x,k);p.z=mix(origin.z,swingZ-3.89*sin(a),k);
   p.y=mix(origin.y,h+4.29-4*cos(a),k);p.yaw=smoothView(origin.yaw,PI,k);p.pitch=mix(origin.pitch,a*.31,k);
  },()=>{pivot.rotation.x=0;anim=false;game.chime()},'椰林秋千');
 });
 game.tick(t=>{if(!anim)pivot.rotation.x=.036*sin(t*1.52+i*2.21)});
 return pivot;
});
game.poi('woodswing','椰林秋千',-133,-16,'靠近秋千，感受林间的风。',3.0);


// Blueberry forest bath: the pool is stepped down within a stone and timber court.
poolBasin(132,-41,6.32,4.86,1.98,waterHot,t=>t<.31||t>5.96||abs(t-PI*.5)<.25);
mat(132,-33.23,15.8,5.79,1.92);mat(140.41,-41,4.12,11.53,1.92);
for(let i=0;i<3;i++){
 let x=139.06-i*.35,y=1.988+.11*(1-i);
 box(x,y-.18,-41,.45,.36,2.44,tile);
}
for(let side of [-1,1])for(let i=0;i<3;i++){
 let x=132+side*5.78,z=-35.45+i*1.44;
 box(x,2.19,z,1.54,.44,.58,'#bf8456');
 box(x,2.45,z,1.54,.12,.59,i===0?tile:i===1?'#79a8a4':'#c06c4b');
 game.block(x,z,1.54,.58);
}
for(let j of [-1,1])for(let k of [-1,1]){
 let x=132+j*7.1,z=-32.95+k*2.03;
 bar([x,1.92,z],[x,5.16,z],.16,ebony);game.block(x,z,.29,.29);
}
hip(132,5.37,-32.95,16.21,5.82,1.48,'#9e6940');
for(let j of [-1,1])for(let i=0;i<2;i++){
 let x=132+j*(3.15+1.9*i),z=-32.91;
 bar([x,4.02,z],[x,5.34,z],.028,ebony);
 put(bushG,cream,[x,4.52,z],[.32,.53,.32],null,localLight);
 for(let q of [4.08,4.95])box(x,q,z,.39,.09,.39,pillar);
}
for(let x of [124,140]){
 glow(x,-30.1);
 frond(x,-29.24,1.61,.81,true)
}
function privacy(x,z,X,Z){
 let l=hypot(x-X,z-Z),n=Math.ceil(l/.21);
 for(let q=0;q<=n;q++){
  let xx=mix(x,X,q/n),zz=mix(z,Z,q/n),e=rng(3.67,3.85);
  bar([xx,1.58,zz],[xx,e,zz],.099,pick(['#be9863','#c5a572','#bc9258','#d2ad72']));
 }
 for(let j=0;j<=n;j++){
  let xx=mix(x,X,j/n),zz=mix(z,Z,j/n);
  for(let i=0;i<3;i++){let yy=1.90+i*.69+.12*sin(13.4*j);bar([xx,yy,zz],[xx,yy+.041,zz],.109,'#866643')}
 }
 for(let y of [2.1,3.48])bar([x,y,z],[X,y,Z],.137,pillar,true);
 for(let t of [0,.5,1]){
  let xx=mix(x,X,t),zz=mix(z,Z,t);
  bar([xx,h,zz],[xx,3.99,zz],.21,ebony,true);
 }
 game.block((x+X)/2,(z+Z)/2,.38,l,Math.atan2(X-x,Z-z)/rad)
}
privacy(122,-29,122,-49);
privacy(122,-49,137,-50);
privacy(137,-50,142,-47);
glow(141.78,-43.41);glow(141.78,-39.22);
for(let i=0;i<16;i++){
 let x=123.2+i*.94,z=rng(-48.39,-47.1);
 rock(x,h+.26,z,rng(.59,1.62),rng(.84,2.06),rng(.86,1.28));
 frond(x,z+.32,h+.91,rng(.85,1.76),i%4===1);
}
for(let i=0;i<10;i++)frond(rng(122.75,123.87),-47+i*1.72,1.675,rng(.85,1.94),i%3===1);
for(let i=0;i<11;i++){
 let x=119.2+rng(-1,1),z=-31-i*2.22;
 frond(x,z,h,rng(1.16,2.6),i%3===0)
}
// Bamboo spout and a stone backdrop
rock(126.15,2.57,-44.68,1.5,1.6,1.49);
rock(124.51,3.08,-44.32,1.51,2.4,1.9);
game.block(125.36,-44.54,2.9,2.02);
bar([125.51,3.67,-44.29],[128.18,3.32,-43.12],.17,'#d8b677');
bar([126.05,h,-44.2],[126.05,3.87,-44.2],.202,'#907246');
bar([128.16,3.33,-43.11],[128.35,3.01,-43.11],.083,'#b3efeb');
bar([128.35,3.01,-43.11],[128.50,1.96,-43.11],.075,'#d6ffff');
for(let i=0;i<6;i++)rock(128.52+rng(-.2,.2),1.99,-43.11+rng(-.24,.24),.156,.076,.15,'#c5fffb');
for(let [x,z] of [[132,-30],[132,-29.03],[132,-28.06],[132,-27.1],[132,-26.2],[132,-25.3],[132,-24.4],[132,-23.5],[132,-22.6],[143.12,-41],[144.14,-41],[145.16,-41]]){
 box(x,h+.045,z,x>140?.82:2.63,.09,x>140?2.51:.75,tile);
}
function bamboo(x,z,scale){
 for(let k=0;k<7;k++){
  let xx=x+rng(-.71,.71),zz=z+rng(-.71,.71),H=rng(2.5,6.9)*scale;
  bar([xx,1.55,zz],[xx,1.55+H,zz],.071,'#70824a');
  for(let i=1;i<7;i++)bar([xx,1.55+H*i/7,zz],[xx,1.55+H*i/7+.057,zz],.092,'#889766');
  frond(xx,zz,H+.72,scale*.95);
 }
}
for(let [x,z] of [[123,-48],[131,-50],[120,-40],[119,-29],[141,-50],[-157,-56],[-148,-62],[-134,-61],[-141,-19],[-120,-33],[-123,-50],[-157,-40],[-118,-10],[-109,-16]])bamboo(x,z,1.02);
// Soft wisps use a single draw call with analytical opacity, no image files.
function vapor(cx,cz,n,w,d,L,origin,rate){
 let geom=new T.BufferGeometry(),coords=[],f=[];
 for(let i=0;i<n;i++){
  let a=rng(0,TAU),r=sqrt(rng(0,1));
  coords.push(cx+cos(a)*r*w,origin,cz+sin(a)*r*d);f.push(rng(0,1),rng(.62,1.4));
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));geom.setAttribute('phase',new T.Float32BufferAttribute(f,2));
 let u={time:{value:0},night:{value:1},L:{value:L},rate:{value:rate},res:{value:500}};
 let m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
 vertexShader:`attribute vec2 phase;uniform float L,time,rate,res;varying float a;
 void main(){vec3 p=position;float v=fract(phase.x+time*.45*phase.y*rate);
 p.y+=v*L;p.x+=v*.75+sin(phase.x*37.+time)*v*.24;p.z+=cos(time*.44+phase.x*72.)*v*.38;
 a=sin(3.14159*v)*.21;
 vec4 q=modelViewMatrix*vec4(p,1.);
 gl_PointSize=clamp(res*(.67+v*1.38)*phase.y/max(-q.z,1.7),1.0,192.0);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying float a;uniform float night;void main(){float f=1.-smoothstep(.03,.50,length(gl_PointCoord-vec2(.5)));gl_FragColor=vec4(vec3(.92,1.,.99)*night,f*f*a);}`});
 let obj=new T.Points(geom,m);obj.frustumCulled=false;scene.add(obj);
 game.tick(t=>{obj.visible=hypot(game.P.x-cx,game.P.z-cz)<69;u.time.value=t;u.night.value=game.dark?.62:1;u.res.value=canv.height*.71});
}
vapor(132,-41,101,5.55,4.04,2.15,2.01,.57);vapor(-145,-36,179,5.1,1.6,3.2,1.92,1.28);
game.poi('spring','蓝莓温泉',132,-41,'沿石阶踏进温泉，竹篱下可坐泡听泉。',5.4);
game.action(132,1.02,-41,5.06,'坐泡温泉',()=>{
 const origin={...game.P};
 game.ride(7.4,(u,p)=>{
  let k=soft(u/.16)*(1-soft((u-.84)/.16));
  p.x=origin.x;p.z=origin.z;p.y=mix(origin.y,.815+.039*sin(TAU*u*2),k);
  p.yaw=smoothView(origin.yaw,Math.atan2(128.5-p.x,p.z+43.11)+.34*sin(u*TAU),k);
  p.pitch=mix(origin.pitch,.15+.1*cos(u*TAU),k);
 },()=>game.notice('温泉小憩结束，可沿石阶返回。'),'坐泡温泉');
});
game.tick(t=>{localLight.color.set(game.dark?'#ffb34a':'#ffe5aa')});
for(let j of [-1,1])for(let k=0;k<5;k++){
 const x=-144+j*(5.86+k*.88),baseY=1.65+k*.66,z=-38.3-k*.63;
 rock(x,baseY,z,1.88,1.9+k*.22,1.85,basalt[k]);
 frond(x,baseY>2.5?z+.9:z,baseY+1.34,1.46,k===2);
 for(let l=0;l<3;l++){
  rock(x+.5*l,baseY+.51,z+1.19,.84,.63,.8,basalt[4-l]);
  frond(x+.5*l,z+1.37,baseY+.94,.69,l%2===0)
 }
}
for(let [x,z] of [[-157,-33],[-152,-29],[-141,-18],[-138,-11],[-117,-17],[-111,-26],[-129,-7],[-121,-24],[-154,-16],[-148,-10],[-126,-20],[119,-27],[125,-54],[137,-52],[142,-26],[128,-27]]){
 const ht=rng(6.2,10.5);
 put(pick(palms),color('#fcffff',.92),[x,h-.07,z],[ht,ht,ht],new T.Quaternion().setFromAxisAngle(Y,rng(0,TAU)),leaf);
 game.block(x,z,.24,.24,0,h,h+ht*.81);
 for(let i=0;i<6;i++)frond(x+rng(-1.4,1.4),z+rng(-1.1,1.1),h,rng(.65,1.63),i===0)
}

// Small damp rock shelves break up the cliff and support trailing plants.
for(let j of [-1,1])for(let i=0;i<13;i++){
 let k=i%4,xx=-145+j*(5.2+k*1.52+rng(-.4,.56)),zz=-38.03+sin(i*2.23)*.54-k*.32,yy=2.68+(i/4|0)*2.49+rng(-.64,.4);
 rock(xx,yy,zz,1.65,.97,1.67);
 frond(xx,zz+.9,yy+.71,rng(.7,1.38),i%5===1);
 if(i%2===0)for(let p=0;p<4;p++){
   let fx=xx+.33*p,fy=yy+.28,fz=zz+1.56;
   bar([fx,fy+.48,fz-.34],[fx+.12,fy-.81-.12*p,fz],.021,'#385a2e');
   frond(fx+.08,fz,fy-.83-.12*p,.47)
 }
}
for(let i=0;i<31;i++){
 let x=rng(-152.7,-138.8),z=rng(-43,-40.87);
 frond(x,z,11.55+.4*cos(i*.86),rng(.69,2.67),i%6===0)
}
for(let x of [124.1,138.62]){
 let z=-45.78;rock(x,h+1.57,z,.99,.54,.92);
 glow(x,z,h+2.03);
 for(let i=0;i<7;i++)frond(x+rng(-1.1,1.1),z+rng(-.4,.73),h+1.1,rng(.72,1.95),i%2===0)
}
for(let j of [-1,1]){
 const x=132+j*5.8;
 for(let i=0;i<3;i++){
  let z=-35.45+i*1.44;
  for(let d of [-1,1])box(x+d*.61,2.535,z,.035,.017,.57,'#eddbb4');
  bar([x-.36,2.6,z],[x+.36,2.6,z],.111,i<2?'#fff3dd':'#d5e1d8');
  for(let k=0;k<2;k++)bar([x+.208+.31*k,2.53,z-.07],[x+.208+.31*k,2.74,z-.07],.078,'#bfab76')
 }
}
for(let i=0;i<9;i++){
 let x=123.8+i*1.65,z=-50.56+cos(i)*.51;
 let ht=rng(4.15,8.31);
 for(let k=0;k<4;k++){
  let dx=x+rng(-1.08,1.1),dz=z+rng(-.72,.72);
  bar([dx,h,dz],[dx+.57,h+ht-.22*k,dz],.065,'#648450');
  frond(dx+.55,dz,h+ht-.63*k,rng(1.25,2.46));
 }
}
for(let i=0;i<10;i++){
 const f=i/10;
 const a=[125.53+2.65*f,3.67-.35*f,-44.29+1.17*f];
 bar(a,[a[0]+.032,a[1]-.0037,a[2]+.013],.187,'#877446')
}
bar([128.16,3.32,-43.12],[128.22,3.312,-43.09],.135,'#45351d');
for(let k=0;k<7;k++){
 const ang=k*TAU/7;
 for(let j=0;j<5;j++){
  const p=t=>[128.18+.37*t+cos(ang)*.066,3.28-1.38*t*t,-43.11+sin(ang)*.063];
  bar(p(j/5),p((j+1)/5),.018,'#d2fafd')
 }
}


flush();setFrame();group=world;
})();
