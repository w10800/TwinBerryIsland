// Water mirrors are rendered from the actual island; all activity is in world coordinates.
const optics=(()=>{
 const web2=ren.capabilities.isWebGL2;
 const plane=new T.Plane(new V(0,1,0),0),clipping=new T.Vector4(),q=new T.Vector4();
 const reflected=new T.PerspectiveCamera(),aim=new V();
 const prevCam=new V(9999,9999,9999),prevForward=new V(),forward=new V();
 const mirror=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const lagoonMirror=mirror.clone();
 let seaTime=-1e4,lastLevel=-1000;
 const postScene=new T.Scene(),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 let prevTime=-30,prevHeight=10000,prevNight=2,bakedPhase=-1,bakedAt=new V(9000,9000,9000),moving=0;
 let mode=0,force=false,cost=0;
 if(web2)target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const softContact=makeContactPass(),air=airLight9();
 const uniforms={...air.uniforms,localOcclusion:{value:softContact.rt.texture},aoStep:{value:new T.Vector2()},picture:{value:target.texture},zBuffer:{value:target.depthTexture},pixel:{value:new T.Vector2(1,1)},darkSky:nightMix,cinema:{value:0},eyeFocus:{value:0},grainLevel:{value:1}};
 const postMat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 posUV;void main(){posUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 posUV;
   uniform sampler2D lightVolume;
   uniform float airStrength;uniform vec2 airStep;
   uniform sampler2D picture,localOcclusion; uniform vec2 aoStep;
   uniform highp sampler2D zBuffer;
   uniform vec2 pixel;
   uniform float darkSky;
   uniform float cinema;
   uniform float eyeFocus;
   uniform float grainLevel;
   float zDist(vec2 v) {
    float depth=texture2D(zBuffer,v).r;
    return .085/max(.000017,1.-depth*.999983);
   }
   float localDarkening(vec2 v,float z){
    if(z>61.)return 1.;
    float w=.006,s=.006;
    vec2 seed=floor(v/aoStep)+.5;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
     vec2 offset=vec2(float(i),float(j));
     vec2 uv=(seed+offset)*aoStep;
     vec3 data=texture2D(localOcclusion,uv).xyz;
     float dist=exp2((data.y+data.z/255.)*6.25)-1.;
     float delta=abs(dist-z);
     vec2 diff=seed+offset-v/aoStep;
     float weight=1./(1.+dot(diff,diff)*.72+pow(delta/(.015+z*.009),2.));
     w+=weight;s+=weight*data.x;
    }
    return clamp(s/w,.25,1.);
   }
   float lum(vec3 c){return dot(c,vec3(.255,.641,.104));}
   vec3 defocus(vec2 v,vec3 sharp,float z,float angle){
    float plane=eyeFocus>.02?eyeFocus:zDist(vec2(.5));
    float delta=abs(1.-plane/max(.03,z));
    float coc=smoothstep(.13,.86,delta)*cinema;
    if(coc<.026)return sharp;
    float width=clamp(.0049+.0047/max(plane*.49,.75),.0039,.011);
    vec2 shape=vec2(pixel.x/pixel.y,1.)*width*coc;
    vec2 d=vec2(cos(angle),sin(angle));
    vec3 total=sharp*1.31;float k=1.31;
    for(int j=0;j<24;j++){
     float q=(float(j)+.37)/24.;
     vec2 coord=v+shape*d*sqrt(q);
     float depth=zDist(coord);
     float weight=smoothstep(.031,.48,abs(1.-plane/max(.021,depth)));
     vec3 c=texture2D(picture,coord).rgb;
     weight*=.54+smoothstep(.31,.94,lum(c))*.53;
     total+=c*weight;k+=weight;
     d=mat2(-.737369,.67549,-.67549,-.737369)*d;
    }
    return mix(sharp,total/k,min(1.,2.*coc));
   }
   void main(){
    vec2 v=posUV;
    vec3 col=texture2D(picture,v).rgb;
    float l=lum(col),z=zDist(v);
    vec3 n=texture2D(picture,v+vec2(0.,pixel.y)).rgb;
    vec3 s=texture2D(picture,v-vec2(0.,pixel.y)).rgb;
    vec3 w=texture2D(picture,v+vec2(pixel.x,0.)).rgb;
    vec3 e=texture2D(picture,v-vec2(pixel.x,0.)).rgb;
    vec3 soft=(n+s+w+e)*.25;
    vec2 grad=vec2(lum(n)-lum(s),lum(e)-lum(w));
    float contrast=length(grad);
    vec2 sep=pixel*clamp(grad*1.4,-1.,1.);
    if(contrast>.13){
     vec3 f=(texture2D(picture,v+sep).rgb+texture2D(picture,v-sep).rgb)*.5;
     col=mix(col,f,.42);
    }
    col=col+.116*(col-soft);
    float salt=fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
    float a=salt*3.141593;
    vec2 d=vec2(cos(a),sin(a));
    if(cinema>.02)col=defocus(v,col,z,a);
    float occlusion=localDarkening(v,z);
    vec3 scatter=vec3(0.);
    vec2 aspect=vec2(pixel.x/pixel.y,1.);
    for(int i=0;i<8;i++){
     float f=(float(i)+.8)*.125;
     vec2 radius=d*aspect;

     vec3 p=texture2D(picture,v+radius*f*.018).rgb;
     scatter+=p*smoothstep(.77,1.,lum(p));
     d=mat2(.527,.850,-.850,.527)*d;
    }
    col*=1.-vec3(.73,.794,.81)*(1.-occlusion)*(1.-.43*l);
    col+=scatter*(.012+.005*darkSky)*(1.-.80*l);
    if(airStrength>.0001){
      vec2 feather=airStep*.68;
      float light9=(texture2D(lightVolume,v+feather).r+texture2D(lightVolume,v-feather).r+
        texture2D(lightVolume,v+vec2(-feather.x,feather.y)).r+texture2D(lightVolume,v+vec2(feather.x,-feather.y)).r)*.25;
      vec3 beam=mix(vec3(1.,.901,.728),vec3(1.,.586,.376),darkSky);
      col+=beam*light9*airStrength*(1.-.907*col);
    }
    vec3 warm=vec3(1.015,.999,.975);
    vec3 cool=vec3(.965,1.001,1.033);
    col*=mix(cool,warm,smoothstep(.12,.85,l));
    // Shoulder and toe for tropical sunlight, keeping whites off hard clipping.
    col=clamp(col,0.,1.05);
    col=mix(col,col*col*(3.-2.*col),.226);
    col=col*(1.084-.083*col);
    col=mix(vec3(lum(col)),col,.948);
    vec2 edge=(v-.5);
    float vignette=dot(edge,edge);
    col*=1.-.47*vignette*vignette;
    col+=vec3(.003,.006,.009)+(salt-.5)*.004*grainLevel;
    gl_FragColor=vec4(col,1.);
   }`});
 postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),postMat));
 function planeY(camera){
  if(hypot(camera.position.x-132,camera.position.z+41)<23)return 1.98;
  if(hypot(camera.position.x+145,camera.position.z+34.45)<24)return 1.84;
  // Prefer the adjacent pool while the player is looking down into it.
  let result=0;
  for(let p of recorded.pools){
    let x=p[0]-camera.position.x,z=p[1]-camera.position.z,c=cos(rad*p[4]),s=sin(rad*p[4]);
    let dx=max(0,abs(x*c-z*s)-p[2]/2),dz=max(0,abs(x*s+z*c)-p[3]/2);
    if(dx*dx+dz*dz<1420&&(x*forward.x+z*forward.z)>-2.4&&cam.position.y>2.26){result=2.174;break}
  }
  return result
 }
 function mirrorAt(camera,yNow,mirror,view,w){
  const eye=camera.position;
  mirror.setSize(max(2,w),max(2,Math.round(w/camera.aspect)));
  reflected.copy(camera);
  reflected.aspect=camera.aspect;reflected.fov=camera.fov+6;
  reflected.position.y=2*yNow-eye.y;
  aim.copy(forward);aim.y*=-1;aim.add(reflected.position);
  reflected.up.set(0,1,0).applyQuaternion(camera.quaternion);reflected.up.y*=-1;
  reflected.lookAt(aim);reflected.updateProjectionMatrix();reflected.updateMatrixWorld();
  view.matrix.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
  // Oblique near plane conceals geometry below this particular water level.
  plane.normal.set(0,1,0);plane.constant=-yNow-.008;plane.applyMatrix4(reflected.matrixWorldInverse);
  clipping.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  let e=reflected.projectionMatrix.elements;
  q.set((Math.sign(clipping.x)+e[8])/e[0],(Math.sign(clipping.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
  clipping.multiplyScalar(2/clipping.dot(q));
  e[2]=clipping.x;e[6]=clipping.y;e[10]=clipping.z+1.;e[14]=clipping.w;
  view.bounce.value=0;view.reflection.value=null;
  const prev=ren.getRenderTarget(),shadows=ren.shadowMap.needsUpdate;
  ren.shadowMap.needsUpdate=false;
  sea.visible=false;matPool.visible=false;
  for(let m of mirrorExcluded)m.visible=false;
  try{
   ren.setRenderTarget(mirror);ren.clear();ren.render(scene,reflected)
  }finally{
   ren.setRenderTarget(prev);sea.visible=true;matPool.visible=true;
   for(let m of mirrorExcluded)m.visible=true;
   ren.shadowMap.needsUpdate=shadows
  }
  view.reflection.value=mirror.texture;view.bounce.value=1;view.waterline.value=yNow
 }
 function reflect(camera,yNow,t,quality,always=false){
  const eye=camera.position;
  const hq=quality===2,ultra=fxPreference==='ultra';
  if(!quality||game.inside()||eye.y<.077||forward.y>.65){
    fx.bounce.value=offshore.bounce.value=0;lastLevel=-1;return
  }
  const still=prevCam.distanceToSquared(eye)<.001&&prevForward.dot(forward)>.99989;
  const gap=still?(ultra?.053:hq?.096:.21):(ultra?.012:hq?.027:.06);
  const coastGap=coast(eye.x,eye.z);
  const oceanVisible=yNow===0||yNow===2.174&&(coastGap> -24||eye.y>4.6);
  const update=always||lastLevel!==yNow||abs(nightMix.value-prevNight)>.057;
  if(!update&&t-prevTime<gap)return;
  const w=always?min(2304,canv.width):min(ultra?1896:hq?1280:672,Math.floor(canv.width*(ultra?.862:hq?.704:.445)));
  if(yNow>0&&eye.y>yNow+.055)mirrorAt(camera,yNow,mirror,fx,w);
  else fx.bounce.value=0;
  if(oceanVisible){
    const secondary=yNow>0;
    if(update||!secondary||!offshore.bounce.value||t-seaTime>(still?.175:hq?.058:.123)){
     mirrorAt(camera,0,lagoonMirror,offshore,Math.round(w*(secondary&&!always?.68:1)));seaTime=t
    }
  }else offshore.bounce.value=0;
  lastLevel=yNow;prevHeight=yNow;prevCam.copy(eye);prevForward.copy(forward);prevTime=t;prevNight=nightMix.value
 }
 function quality(){
  return fxPreference==='light'?0:(fxPreference==='high'||fxPreference==='ultra')?2:liteDevice||resFactor<.8?1:2
 }
 function frame(always=false){
   if(Trips.active?.draw){Trips.active.draw(always);return}
   const t=state.time,night=nightMix.value;
   const q=always?2:quality();
   const shadowSize=min(ren.capabilities.maxTextureSize,q===0?1536:q===1?2048:4096);
   if(sun.shadow.mapSize.x!==shadowSize){
     sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.map?.dispose();sun.shadow.map=null;force=true
   }
   fx.quality.value=q*.5;
   for(const refresh of detailCallbacks)refresh(cam,q,always);
   sky.position.copy(cam.position);
   fx.disturb.value.set(P.x,P.z,game.inside()||P.y>2.38||state.travel==='wing'?0:clamp(state.speed*.27,0,state.travel==='foil'?.243:1),t);
   sea.position.set(Math.round(cam.position.x*2)/2,0,Math.round(cam.position.z*2)/2);cam.getWorldDirection(forward);
   // Snap the orthographic shadow camera to the neighbourhood of the player.
   // A smaller frustum greatly improves the visible timber and palm silhouettes.
   // Follow the changing solar altitude through the whole fade. Quantise the
   // shadow refresh, keeping static skies inexpensive on small screens.
   const bins=fxPreference==='ultra'?93:q===2?48:q===1?22:10;
   const phase=IslandClock.shadowKey(bins)+q*100000;
   if(phase!==bakedPhase||bakedAt.distanceToSquared(cam.position)>12*12||force||always){
    const mountainView=cam.position.x< -80&&cam.position.z<15;
    const range=mountainView?(cam.position.y>93?165:81):cam.position.y>42?198:q===0?73:cam.position.y>12?86:58;
    const goal=cam.position.clone();goal.x+=forward.x*10;goal.z+=forward.z*10;goal.y=cam.position.y>120?max(30,cam.position.y-44):max(mountainView?10:0,cam.position.y-4);
    sun.target.position.copy(goal);sun.target.updateMatrixWorld();
    sun.position.copy(fx.dir.value).multiplyScalar(390).add(goal);
    sun.position.y+=15*night;
    Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:1,far:830});sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias=.018;sun.shadow.bias=-.000038;
    bakedAt.copy(cam.position);bakedPhase=phase;ren.shadowMap.needsUpdate=true;
   }
   characterShadows.update(q,always);
   if(!game.inside()&&coast(P.x,P.z)<-23&&planeY(cam)===0&&cam.position.y<10&&forward.y<-.05){offshore.bounce.value=fx.bounce.value=0;lastLevel=-1}
   else reflect(cam,planeY(cam),t,q,always||force);
   force=false;
   if(!web2||q===0){
     // A quality switch releases surfaces from the old path, including
     // full-resolution MSAA buffers retained by a one-off photo.
     if(target.width>2){target.setSize(1,1);mirror.setSize(1,1);lagoonMirror.setSize(1,1);lastLevel=-1}
     ren.setRenderTarget(null);ren.render(scene,cam);return
   }
   const w=canv.width,h=canv.height,ultra=fxPreference==='ultra';
   const samples=min(ren.capabilities.maxSamples||0,always||ultra?4:q===2?2:0);
   if(target.width!==w||target.height!==h||target.samples!==samples){
    if(target.samples!==samples)target.dispose();
    target.samples=samples;
    target.setSize(w,h);uniforms.pixel.value.set(1/w,1/h);
   }
   ren.setRenderTarget(target);ren.clear();ren.render(scene,cam);ren.setRenderTarget(null);
   softContact.draw(target,cam,q,always||ultra);
   air.draw(target,always,q,forward);
   uniforms.aoStep.value.set(1/softContact.rt.width,1/softContact.rt.height);
   ren.render(postScene,postCam)
 }
 return {frame,quality,focus:(strength,dist)=>{uniforms.cinema.value=strength;uniforms.eyeFocus.value=dist},invalidate:()=>{force=true},reset:()=>{prevTime=-100;force=true}}
})();

