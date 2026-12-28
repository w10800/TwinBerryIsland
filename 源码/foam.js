// A hydrofoil sheds a narrow, arcing stream of bubbles. Store recent points in
// world coordinates so the older part of the wake does not turn with the rider.
function waterTrail(){
 const n=42,g=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(n*6),3);
 coords.setUsage(T.DynamicDrawUsage);g.setAttribute('position',coords);
 const ix=[],uv=[];
 for(let j=0;j<n;j++){
  let k=j*2;uv.push(-1,j/(n-1),1,j/(n-1));
  if(j)ix.push(k-2,k-1,k,k-1,k+1,k)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const strength={value:0};
 const water=new T.Mesh(g,new T.ShaderMaterial({
  depthWrite:false,transparent:true,side:T.DoubleSide,
  uniforms:{grain:{value:lut},volume:strength,moment:waveTime,night:nightMix},
  vertexShader:`varying vec2 trail,channel;
   uniform float moment;
   void main(){
    vec3 p=position;vec2 w=p.xz;
    p.y+=.028*sin(2.21*w.y+w.x+1.6*moment)+.012*sin(3.41*w.x-.9*w.y-3.1*moment);
    p.y+=.034*sin(1.27*w.x+1.32*w.y+1.4*moment);
    trail=uv;channel=w;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec2 trail,channel;uniform sampler2D grain;uniform float volume,night,moment;
   void main(){
    vec3 rind=texture2D(grain,channel*.281+moment*.015).rgb;
    vec3 small=texture2D(grain,channel*1.73+rind.xy*.063).rgb;
    float crosswise=abs(trail.x)+.12*(rind.x-.5);
    float foam=1.-smoothstep(.008,.18+.136*rind.g,abs(crosswise-.683));
    float churn=1.-smoothstep(.08,.62,crosswise);
    float alpha=(.762*foam+.614*churn)*volume;
    alpha*=smoothstep(.0,.076,trail.y)*(1.-smoothstep(.32,.978,trail.y));
    alpha*=clamp(.34+1.796*(rind.r-.39)+1.55*(small.b-.398),.04,1.34);
    gl_FragColor=vec4(mix(vec3(.86,.985,.955),vec3(.906,.714,.809),night),alpha);
   }`
 }));
 const sprayG=new T.BufferGeometry(),drops=[];
 for(let j=0;j<126;j++){
  const d=t=>.5+.5*sin(t*j*41.731+15.445*j+4.145);
  drops.push(d(12),d(11),d(23))
 }
 sprayG.setAttribute('position',new T.Float32BufferAttribute(drops,3));
 const spray=new T.Points(sprayG,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{volume:strength,moment:waveTime,night:nightMix,screen:{value:0}},
  vertexShader:`varying float a; uniform float volume,moment,screen;
   void main(){
    float t=fract(moment*2.78+position.z);
    float dir=sign(position.x-.5),s=abs(2.*position.x-1.);
    vec3 p=vec3(dir*(.016+(.152+.79*s)*t),.044+4.*t*(1.-t)*(.053+.51*position.y)*volume,-.48-volume*t*(.979+2.39*position.y));
    vec4 pt=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*pt;
    gl_PointSize=clamp((.009+.019*s)*screen/max(.25,-pt.z),1.,10.);
    a=.62*volume*sin(t*3.141593);
   }`,
  fragmentShader:`varying float a;uniform float night;void main(){
    float s=1.-smoothstep(.134,.49,distance(gl_PointCoord,vec2(.5)));
    gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.803,.74),night),s*a);
   }`
 }));
 water.renderOrder=3;spray.renderOrder=4;water.frustumCulled=spray.frustumCulled=false;
 scene.add(water,spray);water.visible=spray.visible=false;
 mirrorExcluded.push(water.material,spray.material);
 const history=[];let last=null;
 return (t,enabled,x,z,yaw,speed)=>{
  const drive=R8.smooth(9,44,speed);
  const amount=enabled?.631*clamp((speed-.21)/11,0,1)+.369*drive:0;
  if(!enabled||amount<.01||game.subsea()){
   water.visible=spray.visible=false;last=null;history.length=0;return
  }
  const sx=sin(yaw),sz=-cos(yaw);
  x-=sx*.47;z-=sz*.47;
  if(!last||hypot(last.x-x,last.z-z)>max(7.4,speed*.31)||t-last.t>.42||last.t>t){
    history.length=0;
    for(let i=0;i<n;i++)history.push({x:x-sx*i*.182,z:z-sz*i*.182})
  }
  let p=history[0],distance=hypot(x-p.x,z-p.z);
  if(distance>=.14){
   const steps=clamp(Math.round(distance/(.154+.146*drive)),1,n-1);
   for(let j=1;j<=steps;j++)history.unshift({x:p.x+(x-p.x)*j/steps,z:p.z+(z-p.z)*j/steps});
   history.length=n
  }
  last={x,z,t};
  for(let i=0;i<n;i++){
   let a=i?history[i]:last,b=history[max(0,i-1)],c=history[min(n-1,i+1)];
   const dx=b.z-c.z,dz=c.x-b.x,len=hypot(dx,dz)||1;
   let spread=(.21+i*(.031+.021*drive))*(.47+.53*amount);
   for(let k=0;k<2;k++)coords.setXYZ(2*i+k,a.x+(2*k-1)*spread*dx/len,.044,a.z+(2*k-1)*spread*dz/len)
  }
  coords.needsUpdate=true;strength.value=amount;water.visible=spray.visible=true;
  spray.material.uniforms.screen.value=canv.height;spray.position.set(x+sx*.47,0,z+sz*.47);spray.rotation.y=PI-yaw
 }
}
const wakeFX=[waterTrail(),waterTrail()];

// Hoisted: ship constructors run before foam.js. Boats own their wake;
// no extra scene tick, effect on passengers, or changes to waterTrail().
function transom10(m,small){
 const offset=small?.496:1.54,y=small?-.061:-.073;
 const r=small?.129:.278,back=small?-3.695:-11.924;
 const metal=R8.brushed,body=R8.plain;
 for(let s of [-1,1]){
  const x=s*offset,plate=small?-3.606:-11.491;
  // Recessed paired waterjets: a flared shroud, anti-ventilation lip,
  // dark throat, flow stator and central bearing inside the transom.
  m.panel(x,y+.24*r,plate,2.29*r,2.11*r,.088,0x40535a,body);
  m.panel(x,y+1.23*r,(plate+back)/2,2.49*r,.135*r,plate-back+.004,0x899995,metal);
  const pt=(i,R,z)=>[x+R*r*Math.cos(i*Math.PI/12),y+R*r*Math.sin(i*Math.PI/12),z];
  for(let i=0;i<24;i++){
   const j=i+1;
   m.face(pt(i,1.04,plate),pt(j,1.04,plate),pt(j,.96,back),pt(i,.96,back),0x536262,metal);
   m.face(pt(i,.96,back),pt(j,.96,back),pt(j,.787,back),pt(i,.787,back),0xb8c1b7,metal);
   m.face(pt(i,.787,back),pt(j,.787,back),pt(j,.751,back+.37*r),pt(i,.751,back+.37*r),0x172930,body);
   if(i%3===0)m.face(pt(i,.25,back+.072*r),pt(i+.78,.76,back+.101*r),
      pt(i+1.11,.76,back+.176*r),pt(i+.35,.25,back+.165*r),0x788788,metal)
  }
  m.pole([x,y,back+.352*r],[x,y,back+.379*r],.773*r,0x081a22,body,20);
  m.pole([x,y,back+.031*r],[x,y,back+.34*r],.246*r,0x647673,metal,12)
 }
}

function vesselWash10(root,vessel,small=false){
 const width=small?1.06:2.91,stern=small?3.695:11.924,stem=small?3.44:12.22;
 const separation=small?.496:1.54;
 const rows=small?54:68,cols=small?13:19,stations=small?23:33,lanes=7;
 const spacing=small?.57:.84,life=small?2.72:5.24,cruise=small?17.8:10.75;
 const water=new T.BufferGeometry(),idx=[],n=rows*cols+2*stations*lanes;
 const position=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
 const wash=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);
 function grid(start,nx,ny){
  for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){
   const k=start+j*nx+i;idx.push(k-nx-1,k-1,k,k-nx-1,k,k-nx)
  }
 }
 grid(0,cols,rows);
 for(let i=0;i<2;i++)grid(rows*cols+stations*lanes*i,lanes,stations);
 water.setIndex(idx);water.setAttribute('position',position);water.setAttribute('wash10',wash);
 const uniforms={uGrain:{value:lut},uCell:{value:seaTiles},uClock:waveTime,uDusk:nightMix,uLate:midnight9,
   uWidth:{value:width},uJets:{value:separation/width},coastmap:{value:beachTex}};
 const shade=`
  uniform float uDusk,uLate;
  vec3 aerated(float crest){
   vec3 milk=mix(vec3(.39,.57,.56),vec3(.93,.952,.916),crest);
   milk*=mix(vec3(1.),vec3(.595,.492,.539),uDusk);
   return milk*mix(1.,.225,uLate);
  }`;
 const mat=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
   uniform sampler2D coastmap;
   uniform float uClock;
   ${coastalGrid10}
   attribute vec4 wash10;
   varying vec2 worldWater;
   varying vec4 stream10;
   varying float wet10;
   void main(){
    vec3 p=position;
    vec2 q=p.xz;
    vec2 cv=atlasCoast10(q).rg;
    float depth=cv.x*510.+cv.y*1.9921875-95.5;
    wet10=smoothstep(.45,3.15,depth);
    float dist=distance(p,cameraPosition);
    // Follow the same local water displacement and distance falloff.
    float sw=.028*sin(2.21*q.y+q.x+1.6*uClock)+.012*sin(3.41*q.x-.9*q.y-3.1*uClock);
    sw+=.034*sin(1.27*q.x+1.32*q.y+1.4*uClock);
    float nearSurf=sin(depth*1.46+uClock*1.29+sin(q.y*.56+q.x*.24)*.32);
    sw=mix(.055*nearSurf,sw,smoothstep(1.,6.,depth));
    p.y+=sw*(1.-smoothstep(25.,68.,dist));
    float billow=sin(q.x*3.4+q.y*1.71-3.49*uClock)*cos(q.y*3.83-q.x*1.03-2.16*uClock);
    p.y+=.014+wash10.z*.019*billow;
    worldWater=q;stream10=wash10;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform sampler2D uGrain,uCell;
   uniform float uClock,uWidth,uJets;
   varying vec2 worldWater;
   varying vec4 stream10;
   varying float wet10;
   ${shade}
   void main(){
    float strength=stream10.z*wet10;
    if(strength<.004)discard;
    float t=uClock;
    vec2 w=worldWater/max(.87,uWidth*.52);
    vec3 curl=texture2D(uGrain,w*.064+vec2(-.017,.023)*t).rgb;
    vec2 eddy=w+1.16*(curl.gb-.5);
    vec4 cells=texture2D(uCell,eddy*.117+vec2(.016,-.027)*t).rgba;
    vec3 lumps=texture2D(uGrain,eddy*.314+cells.rg*.092+vec2(.061,.033)*t).rgb;
    float small=texture2D(uCell,eddy*.544+curl.rg*.156-vec2(.073,.047)*t).b;
    float flecks=clamp(1.24*(lumps.g-.5)+.94*(curl.g-.5)+.596*(cells.a-.5)+.383*cells.b+.487*small, -.77,1.);
    float x=stream10.x,d=stream10.y;
    float broken=smoothstep(-.19,.321,flecks);
    float alpha,crest;
    if(abs(stream10.w)<.5){
     // Interleaved, expanding screw plumes. Their centres wander
     // independently, then coalesce into broken, transverse rollers.
     float v=abs(x),offset=.42*(curl.g-.5)+.223*(lumps.r-.5);
     float centre=uJets*exp(-.28*d)+offset*smoothstep(.0,.59,d);
     float width=.181+.154*d;
     float froth=exp(-pow(abs(v-centre)/width,2.))*exp(-.37*d);
     float boil=exp(-v*v/(.69+.413*d));
     float crossFlow=.5+.5*cos(4.73*d+.84*x*x+6.1*curl.g+1.67*cells.a-.93*t);
     float edge=v-(.893+.311*d+.25*sin(.92*d+1.54*sign(x))+.74*(curl.r-.5));
     float shoulder=1.-smoothstep(.05,.37+.11*d,abs(edge));
     float cap=pow(crossFlow,3.)*shoulder;
     float churn=1.18*froth+boil*(.176+.44*crossFlow+.315*broken);
     float lobe=churn+(.52*cap+.106*shoulder)*broken;
     // Each jet emerges separately. Suppress the otherwise abrupt
     // horizontal seam across the transom between the drive outlets.
     lobe*=mix(smoothstep(.0,.27,d),1.,exp(-62.*(v-uJets)*(v-uJets)));
     crest=clamp(.22+flecks+.686*froth+.39*cap,.0,1.);
     alpha=lobe*(.107+.758*broken+.327*flecks+.14*cells.b);
     alpha*=1.-smoothstep(.763,1.,v/(1.67+.571*d));
    }else{
     // A curling shoulder either side of the stem. Break its crest
     // into scallops before it separates from the widening hull.
     float u=x+.249*(curl.g-.5)+.101*(cells.a-.5);
     float rib=1.-smoothstep(.02,.32,abs(u-.321));
     float plume=1.-smoothstep(.0,.72,abs(u-.29));
     float lace=sin(d*39.+5.7*curl.r+.938*t);
     alpha=(rib*.51+plume*.52)*(.17+.64*broken+.36*flecks+.141*lace);
     alpha*=smoothstep(.0,.129,x)*(1.-smoothstep(.66,1.,x));
     crest=clamp(rib*.531+.31+flecks,0.,1.);
    }
    float a=clamp(alpha*strength,0.,.89);
    if(a<.009)discard;
    gl_FragColor=vec4(aerated(crest),a);
   }`
 });
 mat.forceSinglePass=true;
 const trail=new T.Mesh(water,mat);
 trail.name=small?'乘风号 · 艇首碎浪与尾流':'栖光号 · 船首碎浪与尾流';
 trail.visible=trail.frustumCulled=false;trail.renderOrder=3;root.add(trail);
 // Fleeting salt spray above the rolled crest, one point batch shared
 // by the pair of drives and both shoulders. Seeds never change in flight.
 const sprayGeo=new T.BufferGeometry(),seed=[],count=small?164:336;
 for(let j=0;j<count;j++)seed.push(R8.hash(79,j),R8.hash(j,417),R8.hash(331,j));
 sprayGeo.setAttribute('position',new T.Float32BufferAttribute(seed,3));
 const jet={value:new T.Vector4()},power={value:0};
 const sprayMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{uClock:waveTime,uDusk:nightMix,uLate:midnight9,
   jet,power,pixels:{value:0},shape:{value:new T.Vector4(width,stem,stern,separation)}},
  vertexShader:`
   uniform vec4 jet,shape;uniform float power;
   uniform float pixels,uClock;varying float vAlpha;
   void main(){
    float life=fract(uClock*(1.34+1.18*position.x)+position.z);
    float side=position.y<.5?-1.:1.,j=fract(2.*position.y);
    float zz,xx;
    bool bow=position.z>.547;
    float intensity=power;
    if(bow){
     float k=.23+.48*j;
     zz=shape.y*(1.-k)-life*shape.x*(.884+position.x);
     float hull=shape.x*sqrt(max(.04,1.-pow(1.-k,3.1)));
     xx=side*(hull+life*shape.x*(.174+.62*position.x));
    }else{
     zz=-shape.z-shape.x*(life*(.42+position.x*1.14));
     xx=side*(shape.w+shape.x*(j-.5)*(.241+.471*life));
    }
    float arc=4.*life*(1.-life);
    float yy=.023+arc*intensity*(.036+.167*shape.x*position.x)*(bow?1.:.781);
    vec3 p=vec3(jet.x+jet.z*zz-jet.w*xx,yy,jet.y+jet.w*zz+jet.z*xx);
    vec4 screen=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*screen;
    gl_PointSize=clamp((.015+.009*shape.x)*(.43+.866*j)*pixels/max(.21,-screen.z),1.,9.);
    vAlpha=arc*intensity*(.384+.291*position.x)*(1.-smoothstep(44.,104.,-screen.z));
   }`,
  fragmentShader:`varying float vAlpha;
   ${shade}
   void main(){
    float a=1.-smoothstep(.043,.496,length(gl_PointCoord-.5));
    gl_FragColor=vec4(aerated(.96),vAlpha*a);
   }`
 });
 const spray=new T.Points(sprayGeo,sprayMat);
 spray.name=small?'乘风号 · 浪尖飞沫':'栖光号 · 浪尖飞沫';
 spray.visible=spray.frustumCulled=false;spray.renderOrder=4;root.add(spray);
 mirrorExcluded.push(mat,sprayMat);

 // Store poses by metres travelled, not by render frame. The old water
 // keeps its own orientation, width, age and local drift after a turn.
 const path=new Float64Array(rows*7);
 let head=0,used=0,clock=-Infinity,remainder=0;
 let lastX=0,lastZ=0,oldS=0,oldC=0,oldSpeed=0,turn=0,moving=-Infinity;
 const timeAt=j=>((head-j+rows)%rows)*7;
 const add=(x,z,t,s,c,thrust,bend)=>{
   head=(head+1)%rows;const u=head*7;
   const k=1/max(.01,hypot(s,c));
   path[u]=x;path[u+1]=z;path[u+2]=t;path[u+3]=s*k;path[u+4]=c*k;
   path[u+5]=thrust;path[u+6]=bend;used=min(rows-1,used+1)
 };
 const barrel=new V();
 function reset(){
   used=head=0;clock=moving=-Infinity;turn=remainder=0;
   trail.visible=spray.visible=false
 }
 function run(p,t,remaining=Infinity){
  if(!p||!Number.isFinite(p.x+p.z+p.yaw+p.speed+t)){reset();return}
  const s=sin(p.yaw),c=cos(p.yaw),speed=max(0,p.speed);
  const level=R8.smooth(.17,cruise,speed);
  const drive=.27*R8.smooth(.16,small?3.7:3.15,speed)+.73*level;
  const dt=t-clock;
  // Use the exact centre between the nozzles, transformed by the same
  // pitch and roll as the passengers. Vertical motion belongs to the sea.
  barrel.set(0,small?-.061:-.073,-stern).applyQuaternion(vessel.quaternion);
  const x=p.x+barrel.x,z=p.z+barrel.z;
  let distance=hypot(x-lastX,z-lastZ);
  const behind=s*oldS+c*oldC;
  if(dt<0||dt>.54||behind<.55||(dt===0&&distance>.16)||distance>max(2.4,dt*max(speed,oldSpeed)*(small?5.3:1.9)+.94)){
    reset();distance=0;
    if(drive>.001){add(x,z,t,s,c,drive,0);moving=t}
  }else if(dt>0){
    const rate=Math.atan2(s*oldC-c*oldS,behind)/dt;
    turn+=(clamp(rate*(small?.42:1.37),-1,1)-turn)*(1.-Math.exp(-dt*6.1));
    if(distance>.0004&&drive>.0001){
     moving=t;
     if(!used)add(lastX,lastZ,clock,oldS,oldC,drive,turn);
     const total=remainder+distance;
     const steps=min(rows-1,Math.floor(total/spacing));
     for(let j=0;j<steps;j++){
      const u=((j+1)*spacing-remainder)/distance;
      add(lastX+(x-lastX)*u,lastZ+(z-lastZ)*u,clock+dt*u,oldS+(s-oldS)*u,oldC+(c-oldC)*u,drive,turn)
     }
     remainder=total%spacing
    }
  }
  lastX=x;lastZ=z;oldS=s;oldC=c;oldSpeed=speed;clock=t;
  const elapsed=t-moving;
  if(!used||elapsed>=life){trail.visible=spray.visible=false;used=0;remainder=0;return}
  // A lift in the fairway leaves a slowly ageing eddy. At the terminal
  // the last few metres also fade the water before the hull is parked.
  const berth=R8.smooth(0,small?2.1:2.81,remaining);
  const live=drive*(1.-R8.smooth(.068,.341,elapsed))*berth;
  if(berth===0){reset();return}
  const camRange=(cam.position.x-p.x)**2+(cam.position.z-p.z)**2+cam.position.y**2;
  spray.visible=live>.018&&camRange<104*104;
  if(spray.visible){
   jet.value.set(x+s*stern,z-c*stern,s,-c);power.value=live;
   sprayMat.uniforms.pixels.value=canv.height
  }
  // Lobes have finite lifetimes. Old rows widen and diffuse even as the
  // ship slows down. Leading edges and the two sides drift independently.
  let any=false;
  for(let j=0;j<rows;j++){
    const idx=timeAt(clamp(j-1,0,used-1)),now=j===0;
    const age=now?0:max(0,t-path[idx+2]);
    const length=now?0:spacing*min(j-1,used-1)+remainder;
    const wet=now?live:path[idx+5]*berth;
    const scale=wet*(1-R8.smooth(.04,life,age))*(1-R8.smooth(.31,1,length/(spacing*(rows-2))));
    const strength=j<used?scale:0;
    any=any||strength>.006;
    const cs=now?c:path[idx+4],sn=now?s:path[idx+3],k=now?turn:path[idx+6];
    const X=now?x:path[idx],Z=now?z:path[idx+1];
    const spread=width*1.67+length*.571+age*width*.092;
    const drift=width*(.137*sin(.76*length+age*.78)+k*.356)*R8.smooth(0,3.2,length);
    const d=length/width;
    for(let i=0;i<cols;i++){
     const side=2*i/(cols-1)-1;
     const lateral=side*spread*(1+.123*side*k);
     const wobble=width*.099*sin(2.31*side+.817*length-t*1.71);
     const u=lateral+drift+wobble*R8.smooth(0,2.74,length);
     const bar=abs(lateral)/width;
     const roller=.5+.5*sin(4.73*d+.84*bar*bar+2.1*sin(2*side+age)-t*.93);
     const screw=1/(1+8*(bar-separation/width)**2);
     const crest=1/(1+11*(bar-.893-.311*d)**2);
     const height=(.021+.048*width)*strength*(.17+.82*roller)*(.21+screw+.49*crest)*(1-.71*abs(side));
     const index=j*cols+i;
     position.setXYZ(index,X+cs*u,height,Z+sn*u);
     wash.setXYZW(index,lateral/width,d,strength,0)
    }
  }
  // Waterline intersection of the flared hull. A thin rolling lip rises
  // beside the shoulder then detaches, loses height and breaks to the aft.
  for(let side of [-1,1]){
   const start=rows*cols+(side===1?stations*lanes:0);
   for(let i=0;i<stations;i++){
    const q=i/(stations-1),z0=stem-(stem+stern+.59*width)*q;
    let radius;
    if(small){
     const h=clamp((z0+3.083)/6.577,0,1);
     radius=1.09*(1-.946*pow(h,3.78))*(.949+.055*sin(PI*h))
    }else{
     const bow=R8.smooth(4.1,12.28,z0);
     radius=3.16*(.893+.107*R8.smooth(-12.4,-8,z0))*pow(max(.0003,1-bow),.465)*(.959-.103*bow)
    }
    const A=live*R8.smooth(0,.063,q)*(1-R8.smooth(.276,1,q))*(1-.239*side*turn);
    const wave=width*(.13+.92*sqrt(q)+q*.436)*(.51+.49*live);
    for(let j=0;j<lanes;j++){
      const r=j/(lanes-1),index=start+i*lanes+j;
      const across=side*(radius+wave*(r-.17)+width*q*q*.39+.032*sin(33*q+t*1.84));
      const u=z0-r*r*width*.91;
      const lift=width*.118*A*(.86+.157*sin(q*47-t*4))*Math.exp(-18*(r-.327)**2);
      position.setXYZ(index,p.x+s*u+c*across,lift,p.z-c*u+s*across);
      wash.setXYZW(index,r,q,A,side)
    }
   }
  }
  trail.visible=any;
  if(any){position.needsUpdate=wash.needsUpdate=true}
 }
 return run
}
