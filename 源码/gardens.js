// 山泉游园 · the two islands' outdoor activities.
(()=>{
setFrame();group=world;
const amber='#cd9956',pine='#3c704b',tile='#dcc9a1',basalt=['#6c735f','#737664','#887c66','#585f54','#919379','#526055'];
const plank='#b78053',gold='#ffc867',ebony='#674531',h=1.622;
const localLight=new T.MeshBasicMaterial({color:'#fff3d2'});
game.tick(()=>archipelagoPlants.update(game.P.x,game.P.y,game.P.z));
const gardenTime={value:0},dusk={value:1};
const poolShell=new T.CylinderGeometry(1,1,1,96);
const poolGlass=new T.ShaderMaterial({
 uniforms:{
   time:gardenTime,dusk,foamMap:{value:lut},flowMap:{value:seaTiles},bottom:{value:boulders.paint.grit},
   mirror:fx.reflection,mProj:fx.matrix,mWeight:fx.bounce,waterLevel:fx.waterline,
   sunlight:fx.dir,shade:nightMix,wake:fx.disturb
 },
 vertexShader:`varying vec3 xz;varying vec2 pt;
 void main(){pt=position.xz;vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
 xz=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`varying vec3 xz;varying vec2 pt;
 uniform mat4 mProj;uniform float time,dusk,shade,mWeight,waterLevel;
 uniform vec4 wake;uniform vec3 sunlight;
 uniform sampler2D foamMap,flowMap,mirror,bottom;
 void main(){
  vec2 uv=xz.xz;vec3 eye=normalize(cameraPosition-xz);float pool=step(0.,xz.x);
  vec2 delta=uv-mix(vec2(-145.4,-36.55),vec2(128.55,-43.04),pool);
  float d=length(delta*vec2(mix(.26,1.,pool),1.));
  float edge=smoothstep(.27,.974,length(pt));
  vec3 n=texture2D(foamMap,uv*.088+vec2(.006,-.007)*time).rgb;
  vec4 a=texture2D(flowMap,uv*.146+vec2(.006,.012)*time);
  vec4 b=texture2D(flowMap,mat2(.764,.649,-.649,.764)*uv*.258+vec2(-.017,.011)*time);
  vec3 c=texture2D(flowMap,uv*.462+vec2(.012,-.023)*time).rgb;
  float ring=cos(d*20.4-time*6.11+1.46*n.g+1.38*a.b)*.72+.28*sin(d*33.47-time*4.85+1.4*n.b);
  float impulse=exp(-.83*d);
  vec2 rp=uv-wake.xy;
  float ripples=sin(length(rp)*13.7-time*5.)*wake.z*(1.-smoothstep(.05,2.46,length(rp)));
  vec2 v=(a.rg-.5)*.064+(b.gr-.5)*.04+(c.gr-.5)*.024;
  v+=normalize(delta+.0001)*ring*impulse*.059+normalize(rp+.0001)*ripples*.086;
  v*=mix(2.6,1.,pool);
  vec3 normal=normalize(vec3(v.x,1.,v.y)),reflected=reflect(-eye,normal);
  float fr=.103+.862*pow(1.-clamp(dot(eye,normal),0.,1.),3.81);
  vec3 ambient=mix(vec3(.059,.126,.094),vec3(.70,.91,.99),smoothstep(.08,.69,reflected.y));
  ambient=mix(ambient,vec3(.75,.407,.243),shade*.44);
  vec3 refl=ambient;
  if(mWeight>.0&&abs(waterLevel-xz.y)<.18){
    vec4 t=mProj*vec4(xz,1.);
    vec2 p=t.xy/t.w*.5+.5+v*vec2(.61,1.46)*(.87-.4*eye.y);
    float margin=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
    refl=mix(refl,texture2D(mirror,clamp(p,vec2(.001),vec2(.999))).rgb,mWeight*smoothstep(.0,.06,margin));
  }
  float scars=(a.b*(.22+.63*b.a)+b.b*(.12+.18*a.a));
  vec3 tiles=texture2D(foamMap,(uv*.29+v*.25)).rgb;
  vec3 abyss=mix(vec3(.015,.207,.217),vec3(.069,.292,.285),pool);
  vec3 inner=mix(abyss,vec3(.381,.605,.52),.46*edge+.43*n.x+.18*tiles.y);
  vec3 pebbles=texture2D(bottom,uv*.343+v*.15).rgb;
  inner*=mix(1.,.78+pebbles.g*2.01,.79*smoothstep(.34,.87,length(pt)));
  inner+=scars*(.066+.132*edge)*vec3(.67,1.,.91);
  inner+=.073*exp(-.18*d)*vec3(.0,.782,.678);
  inner*=1.-.56*smoothstep(.92,1.,length(pt));
  vec3 col=mix(inner*dusk,refl,fr);
  float sun=max(dot(sunlight,reflected),0.);
  col+=vec3(1.,.79,.51)*(.51*pow(sun,179.)+1.9*pow(sun,951.));
  float zone=1.-smoothstep(.04,mix(2.30,.36,pool),d+.19*(b.g-.5));
  float foam=smoothstep(.49,.785,tiles.z+.27*zone-.1*(d-.2));
  foam+=.21*b.x*smoothstep(.27,.76,n.y)*zone;
  
  float crest=sin(d*31.5+n.g*4.-time*5.5)*.5+.5;
  float bubble=smoothstep(.37,.64,c.g+.21*a.b)*(1.-smoothstep(.05,mix(1.83,.38,pool),d));
  col=mix(col,vec3(.89,.956,.912)*dusk,clamp(foam*zone+.65*bubble+.17*crest*exp(-2.3*d),0.,.98));
  col+=vec3(.067,.083,.096)*pow(.5+.5*ring,4.)*impulse;
  vec2 lampOffset=(uv-vec2(132.,-45.78))*vec2(1.,.42);
  float pools=pow(max(.0,1.-length(vec2(abs(lampOffset.x)-6.1,lampOffset.y))*.26),3.);
  col+=shade*vec3(1.,.52,.16)*pools*(.83+v.y*3.);
  
  gl_FragColor=vec4(col,1.);
 }`
});


game.tick(t=>{gardenTime.value=t;dusk.value=1.-.30*nightMix.value});
const waterHot=poolGlass,stream=poolGlass;
mirrorExcluded.push(poolGlass);
// The same centres drive activity bounds. The exposed faces use individually
// oriented scan meshes, sorted into two resolutions by distance.
function rock(x,y,z,a,b,c,col=pick(basalt),rough=false){
 if(x < -150&&x>-155&&z>-40&&z<-36&&y>8.9)y-=.9;
 if(z> -48&&z<-35&&x>-140&&x<-128&&a>2)x=min(x,-133.8-a*.49);
 const i=abs(Math.floor(x*19.67+z*6.773+y*15.8))%6;
 const ax=rng(-.19,.19),ay=rng(-.68,.68),az=rng(-.17,.17);
 const light=.84+.30*sin(x*17.3+z*11.4)+.12*cos(1.25*z);
 if(x<0&&a>1.3&&z< -38.4&&z> -45.2&&b>2.3){c*=.82;z-=.35}
 outcrops.boulder(i,x,y,z,a*1.09,b*1.07,c*1.015,ax,ay+(i%2?PI:0),az,light,max(a,b,c)<.25)
}
{ const before=seed;seed=112;outcrops.cliff();seed=before }
function frond(x,z,y,s=1,red=false){
 const k=red?2:Math.floor(abs(x*47+z*13))%2?0:3;
 archipelagoPlants.clump(x,z,y,s,k);
 if(s>.8)archipelagoPlants.clump(x+.25*s,z+.18*s,y,s*.63,1)
}

function glow(x,z,y=h){
 pointLamp(x,y+1.09,z,3.16,1.21);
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
 put(poolShell,col,[x,y-.076,z],[rx,.152,rz],null,mat);
}
function poolBasin(x,z,rx,rz,y,mat,omit){
 // A fitted elliptical stone ring. The walkable surface slopes down inside the coping.
 ring(x,z,rx+.21,rz+.21,y-.047,instWood,'#46483a');ring(x,z,rx,rz,y,mat);
 for(let i=0;i<42;i++){
  let t=TAU*i/42;if(omit(t))continue;
  const ax=x+rx*cos(t),az=z+rz*sin(t);
  rock(ax,y-.097,az,rng(.68,1.09),rng(.31,.63),rng(.72,1.04));
  const save=seed;
  rock(ax+.5*cos(t)-.52*sin(t),y-.21,az+.46*sin(t)+.52*cos(t),rng(.49,.77),rng(.19,.37),rng(.52,.86));
  seed=save;
  if(i%4===1)frond(ax+cos(t)*.45,az+sin(t)*.52,h+.2,rng(.45,1.42),true);
 }
 game.surface((qx,qz)=>{
  let r=hypot((qx-x)/rx,(qz-z)/rz);
  if(r>1.15)return null;
  if(r>1){const a=groundY(qx,qz);return a+(y+.16-a)*(1.15-r)/.15}
  return y+.16-1.20*clamp((1-r)*2.85,0,1);
 });
}
poolBasin(-145,-34.45,8.76,6.56,1.84,stream,t=>t<1.34||t>4.02&&t<5.43||t>2.52&&t<3.54);
game.poi('falls','林间飞瀑',-143,-25.5,'从潭边看三叠瀑，向左到船埠和山居入口，向右去滑索。',8.5);
glow(-135.55,-32);glow(-148.33,-26.34);
const summit=26;
mat(-118,-42.5,5.64,5.04,summit);
function flag(x,z,y,col){
 bodyAt(x,z,.104,.104,y,y+4.212,'post');
 bar([x,y,z],[x,y+4.2,z],.056,ebony);
 for(let i=0;i<3;i++)tri([x,y+4.1-i*.51,z],[x,y+3.66-i*.51,z],[x+1.3-i*.15,y+3.73-i*.51,z+.2],i===1?linen:col);
}
flag(-120.41,-44.71,summit,'#cc543a');
// Rope zipline: the camera follows a sagging cable rather than a straight line.
const start=[-118,summit,-36.291],end=[-113.1,2.21,-6.1],dir=Math.atan2(end[0]-start[0],-(end[2]-start[2])),dx=sin(dir),dz=-cos(dir);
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
game.poi('zip','林梢滑索',start[0],start[2],'在山脚橙旗旁乘升降梯到 +26 米的林梢平台。',2.6);
game.action(...start,2.6,'滑向森林空地',()=>{
 const p0={...game.P};game.stamp('zip');game.chime();
 game.ride(6.8,(u,p)=>{
  let k=soft(u/.16),v=soft((u-.174)/.778),a=point(v);
  p.x=mix(p0.x,a[0],k);p.z=mix(p0.z,a[2],k);p.y=mix(p0.y,a[1]-3.08,k);
  p.yaw=smoothView(p0.yaw,dir,k)+.16*sin(PI*v*2);
  p.pitch=mix(p0.pitch,-.12,k)-.38*sin(PI*v);
 },()=>game.notice('滑索抵达林间空地。往西走是双人秋千。'),'林梢滑索');
});
// Two garden swings on the clearing; while the visitor rides one, its seat and ropes swing in sync.
const swingX=-133,swingZ=-16;
for(let x of [swingX-3.35,swingX+3.35]){
 for(let s of [-1,1]){
  bar([x,h,swingZ+s*1.58],[x,h+4.63,swingZ],.153,ebony);
  game.block(x,swingZ+s*.88,.29,1.53,0,h-.16,h+4.71);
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
 game.block(x,z,1.54,.58,0,1.87,2.51,'seat');
}
for(let j of [-1,1])for(let k of [-1,1]){
 let x=132+j*7.1,z=-32.95+k*2.03;
 bar([x,1.92,z],[x,5.16,z],.16,ebony);game.block(x,z,.29,.29);
}
hip(132,5.37,-32.95,16.21,5.82,1.48,'#9e6940');
for(let j of [-1,1])for(let i=0;i<2;i++){
 let x=132+j*(3.15+1.9*i),z=-32.91;
 bodyAt(x,z,.64,.64,3.98,5.17,'pendant');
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
rock(125.89,2.38,-44.92,1.43,1.31,1.35);
rock(124.51,2.51,-44.52,1.55,1.55,1.69);
game.block(125.36,-44.54,2.48,1.62,0,h,3.71);
springSource();
// Preserve the garden layout when the spout is retessellated.
for(let i=0;i<30;i++)rng();
for(let [x,z] of [[132,-30],[132,-29.03],[132,-28.06],[132,-27.1],[132,-26.2],[132,-25.3],[132,-24.4],[132,-23.5],[132,-22.6],[143.12,-41],[144.14,-41],[145.16,-41]]){
 box(x,h+.045,z,x>140?.82:2.63,.09,x>140?2.51:.75,tile);
}
function bamboo(x,z,scale){
 for(let k=0;k<7;k++){
  let xx=x+rng(-.71,.71),zz=z+rng(-.71,.71),H=rng(2.5,6.9)*scale;
  bar([xx,1.55,zz],[xx,1.55+H,zz],.071,'#70824a');
  for(let i=1;i<7;i++)bar([xx,1.55+H*i/7,zz],[xx,1.55+H*i/7+.057,zz],.092,'#889766');
  let old=seed;
  for(let j=0;j<3;j++){
   const yy=H+1.34-j*H*.18;
   archipelagoPlants.clump(xx,zz,yy,scale*(1.2+.38*sin(j)),4,k+j*.67)
  }
  seed=old;for(let j=0;j<6;j++)rng();
 }
}
for(let [x,z] of [[123,-48],[131,-50],[120,-40],[119,-29],[141,-50],[-140,-19],[-124.9,-32.7],[-118,-10],[-109,-16]])bamboo(x,z,1.02);
// Soft wisps use a single draw call with analytical opacity, no image files.
function vapor(cx,cz,n,w,d,L,origin,rate){
 let geom=new T.BufferGeometry(),coords=[],f=[];
 for(let i=0;i<n;i++){
  let a=rng(0,TAU),r=sqrt(rng(0,1));
  coords.push(cx+cos(a)*r*w,origin,cz+sin(a)*r*d);f.push(rng(0,1),rng(.62,1.4));
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));geom.setAttribute('phase',new T.Float32BufferAttribute(f,2));
 let u={noise:{value:lut},time:{value:0},night:{value:1},L:{value:L},rate:{value:rate},res:{value:500}};
 let m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
 vertexShader:`attribute vec2 phase;uniform float L,time,rate,res;varying float a;varying float off;
 void main(){vec3 p=position;float v=fract(phase.x+time*.45*phase.y*rate);
 p.y+=v*L;p.x+=v*.75+sin(phase.x*37.+time)*v*.24;p.z+=cos(time*.44+phase.x*72.)*v*.38;
 a=sin(3.14159*v)*(rate>1.?.119:.108);off=phase.x*13.+time*.069;
 vec4 q=modelViewMatrix*vec4(p,1.);
 gl_PointSize=clamp(res*(.67+v*1.38)*phase.y/max(-q.z,1.7),1.0,192.0);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying float a,off;uniform float night;uniform sampler2D noise;
 void main(){
  vec2 p=gl_PointCoord;
  vec3 n=texture2D(noise,p*.246+vec2(off*.37,off)).rgb;
  float f=1.-smoothstep(.03,.51,length(p-vec2(.5)+(n.rg-.5)*.135));
  gl_FragColor=vec4(vec3(.87,.951,.95)*night,f*a*clamp(.04+1.57*n.g+.58*n.b-.31,.08,.99));
 }`});
 let obj=new T.Points(geom,m);obj.frustumCulled=false;scene.add(obj);
 game.tick(t=>{obj.visible=hypot(game.P.x-cx,game.P.z-cz)<69;u.time.value=t;u.night.value=game.dark?.62:1;u.res.value=canv.height*.71});
}
vapor(132,-41,103,5.55,4.04,2.32,2.01,.54);vapor(-145,-36.51,278,4.31,1.46,2.89,1.79,1.38);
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
for(let [x,z] of [[-141,-18],[-138,-11],[-124,-17],[-129,-7],[-148,-10],[-126,-20],[119,-27],[125,-54],[137,-52],[142,-26],[128,-27]]){
 const ht=rng(6.2,10.5);
 put(pick(palms),color('#fcffff',.92),[x,h-.07,z],[ht,ht,ht],new T.Quaternion().setFromAxisAngle(Y,rng(0,TAU)),leaf);
 
 for(let i=0;i<6;i++)frond(x+rng(-1.4,1.4),z+rng(-1.1,1.1),h,rng(.65,1.63),i===0)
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
  archipelagoPlants.clump(dx+.55,dz,h+ht-.63*k,rng(1.25,2.46),4);
  archipelagoPlants.clump(dx+.31,dz,h+ht*.61-.63*k,rng(1,1.86),4);
 }
}
outcrops.cover();nursery.jungle();nursery.finish();outcrops.finish();furnishings.finish();houseSkin.end();flush();setFrame();group=world;
})();
