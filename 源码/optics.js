// Water mirrors are rendered from the actual island; all activity is in world coordinates.
const optics=(()=>{
 const web2=ren.capabilities.isWebGL2;
 const plane=new T.Plane(new V(0,1,0),0),clipping=new T.Vector4(),q=new T.Vector4();
 const reflected=new T.PerspectiveCamera(),aim=new V(),sunBase=new V(-.57,.76,.32).normalize(),sunLow=new V(-.96,.126,.25).normalize();
 const prevCam=new V(9999,9999,9999),prevForward=new V(),forward=new V();
 let mirror=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const postScene=new T.Scene(),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 let prevTime=-30,prevHeight=10000,prevNight=2,bakedPhase=-1,bakedAt=new V(9000,9000,9000),moving=0;
 let mode=0,force=false,cost=0;
 if(web2)target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const uniforms={picture:{value:target.texture},zBuffer:{value:target.depthTexture},pixel:{value:new T.Vector2(1,1)},darkSky:nightMix,cinema:{value:0},eyeFocus:{value:0},grainLevel:{value:1}};
 const postMat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 posUV;void main(){posUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 posUV;
   uniform sampler2D picture;
   uniform sampler2D zBuffer;
   uniform vec2 pixel;
   uniform float darkSky;
   uniform float cinema;
   uniform float eyeFocus;
   uniform float grainLevel;
   float zDist(vec2 v) {
    float depth=texture2D(zBuffer,v).r;
    return .085/max(.000017,1.-depth*.999983);
   }
   float horizon(vec2 q,float centre,float rad){
    float a=(centre-zDist(posUV+q))/rad;
    float b=(centre-zDist(posUV-q))/rad;
    // Opposite samples reject long planar surfaces. Limit influence at silhouettes.
    float aa=smoothstep(.03,.8,abs(a)),bb=smoothstep(.03,.8,abs(b));
    float wa=(1.-smoothstep(.6,2.25,abs(a)));
    float wb=(1.-smoothstep(.6,2.25,abs(b)));
    return clamp((a*wa+b*wb)*2.,0.,1.)*(1.-aa*bb*.7);
   }
   float lum(vec3 c){return dot(c,vec3(.255,.641,.104));}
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
    col=col+.17*(col-soft);
    float salt=fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
    float a=salt*3.141593;
    vec2 d=vec2(cos(a),sin(a));
    float gap=clamp(.20+.023*z,.15,1.23),oc=0.;
    float reach=clamp(.53*gap/max(.3,z),.001,.067);
    vec3 scatter=vec3(0.);
    vec2 aspect=vec2(pixel.x/pixel.y,1.);
    for(int i=0;i<8;i++){
     float f=(float(i)+.8)*.125;
     vec2 radius=d*aspect;
     if(z<74.)oc+=horizon(radius*reach*(.15+.85*f),z,gap);
     vec3 p=texture2D(picture,v+radius*f*.018).rgb;
     scatter+=p*smoothstep(.77,1.,lum(p));
     d=mat2(.527,.850,-.850,.527)*d;
    }
    float ao=clamp(oc*.052,.0,.352)*(1.-smoothstep(27.,74.,z));
    col*=1.-ao*vec3(.95,.98,1.02);
    col+=scatter*(.012+.005*darkSky)*(1.-.80*l);
    vec3 warm=vec3(1.015,.999,.975);
    vec3 cool=vec3(.965,1.001,1.033);
    col*=mix(cool,warm,smoothstep(.12,.85,l));
    // Shoulder and toe for tropical sunlight, keeping whites off hard clipping.
    col=clamp(col,0.,1.05);
    col=mix(col,col*col*(3.-2.*col),.168);
    col=col*(1.047-.081*col);
    col=mix(vec3(lum(col)),col,.942);
    vec2 edge=(v-.5);
    float vignette=dot(edge,edge);
    col*=1.-.35*vignette*vignette;
    col+=vec3(.006,.009,.012)+(salt-.5)*.0065*grainLevel;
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
    if(dx*dx+dz*dz<86&&(x*forward.x+z*forward.z)>-2.4&&cam.position.y>2.26){result=2.174;break}
  }
  return result
 }
 function reflect(camera,yNow,t,quality,always=false){
  const eye=camera.position;
  let show=quality>0&&!game.inside()&&eye.y>yNow+.075&&forward.y<.65;
  if(!show){fx.bounce.value=0;return}
  const hq=quality===2;
  const still=prevCam.distanceToSquared(eye)<.002&&prevForward.dot(forward)>.99983;
  const gap=still?(hq?.12:.21):(hq?.022:.067);
  if(!always&&yNow===prevHeight&&fx.bounce.value>.1&&abs(nightMix.value-prevNight)<.075&&t-prevTime<gap)return;
  const w=always?min(1536,canv.width):min(hq?1024:580,Math.floor(canv.width*(hq?.63:.45)));
  mirror.setSize(max(2,w),max(2,Math.round(w/camera.aspect)));
  reflected.copy(camera);
  reflected.aspect=camera.aspect;reflected.fov=camera.fov+6;
  reflected.position.y=2*yNow-eye.y;
  aim.copy(forward);aim.y*=-1;aim.add(reflected.position);
  reflected.up.set(0,1,0).applyQuaternion(camera.quaternion);reflected.up.y*=-1;
  reflected.lookAt(aim);reflected.updateProjectionMatrix();reflected.updateMatrixWorld();
  fx.matrix.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
  // Oblique near plane conceals geometry below this particular water level.
  plane.normal.set(0,1,0);plane.constant=-yNow-.008;plane.applyMatrix4(reflected.matrixWorldInverse);
  clipping.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  let e=reflected.projectionMatrix.elements;
  q.set((Math.sign(clipping.x)+e[8])/e[0],(Math.sign(clipping.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
  clipping.multiplyScalar(2/clipping.dot(q));
  e[2]=clipping.x;e[6]=clipping.y;e[10]=clipping.z+1.;e[14]=clipping.w;
  fx.bounce.value=0;fx.reflection.value=null;
  const prev=ren.getRenderTarget(),shadows=ren.shadowMap.needsUpdate;
  ren.shadowMap.needsUpdate=false;
  sea.visible=false;matPool.visible=false;
  ren.setRenderTarget(mirror);ren.clear();ren.render(scene,reflected);ren.setRenderTarget(prev);
  sea.visible=true;matPool.visible=true;
  ren.shadowMap.needsUpdate=shadows;fx.reflection.value=mirror.texture;fx.bounce.value=1;
  fx.waterline.value=yNow;prevHeight=yNow;prevCam.copy(eye);prevForward.copy(forward);prevTime=t;prevNight=nightMix.value
 }
 function quality(){
  return fxPreference==='light'?0:fxPreference==='high'?2:liteDevice||resFactor<.8?1:2
 }
 function frame(always=false){
   const t=state.time,night=nightMix.value;
   const q=always?2:quality();
   fx.quality.value=q*.5;
   fx.dir.value.copy(sunBase).lerp(sunLow,night).normalize();
   fx.disturb.value.set(P.x,P.z,game.inside()?0:clamp(state.speed*.27,0,1),t);
   sea.position.set(Math.round(cam.position.x*2)/2,0,Math.round(cam.position.z*2)/2);cam.getWorldDirection(forward);
   // Snap the orthographic shadow camera to the neighbourhood of the player.
   // A smaller frustum greatly improves the visible timber and palm silhouettes.
   const phase=night>.47?1:0;
   if(phase!==bakedPhase||bakedAt.distanceToSquared(cam.position)>22*22||force||always){
    const range=cam.position.y>42?228:q===0?93:75;
    const goal=cam.position.clone();goal.x+=forward.x*10;goal.z+=forward.z*10;goal.y=0;
    sun.target.position.copy(goal);sun.target.updateMatrixWorld();
    sun.position.copy(phase?sunLow:sunBase).multiplyScalar(278).add(goal);
    if(phase)sun.position.y+=68;
    Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:22,far:610});sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias=.036;sun.shadow.bias=-.00019;
    bakedAt.copy(cam.position);bakedPhase=phase;ren.shadowMap.needsUpdate=true;
   }
   if(!game.inside()&&coast(P.x,P.z)<-23&&planeY(cam)===0&&cam.position.y<10&&forward.y<-.05)fx.bounce.value=0;
   else reflect(cam,planeY(cam),t,q,always||force);
   force=false;
   if(!web2||q===0){ren.setRenderTarget(null);ren.render(scene,cam);return}
   const w=canv.width,h=canv.height;
   if(target.width!==w||target.height!==h){
    target.samples=liteDevice&&!always?0:min(2,ren.capabilities.maxSamples||0);
    target.setSize(w,h);uniforms.pixel.value.set(1/w,1/h);
   }
   ren.setRenderTarget(target);ren.clear();ren.render(scene,cam);ren.setRenderTarget(null);
   ren.render(postScene,postCam)
 }
 return {frame,quality,invalidate:()=>{force=true},reset:()=>{prevTime=-100;force=true}}
})();

