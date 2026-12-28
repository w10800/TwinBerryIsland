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
 const uniforms={clip100:{value:new T.Vector2(.085,.085/5000)},...air.uniforms,localOcclusion:{value:softContact.rt.texture},aoStep:{value:new T.Vector2()},picture:{value:target.texture},zBuffer:{value:target.depthTexture},pixel:{value:new T.Vector2(1,1)},darkSky:nightMix,cinema:{value:0},eyeFocus:{value:0},grainLevel:{value:1}};
 const postMat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 posUV;void main(){posUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 posUV;
   uniform sampler2D lightVolume;
   uniform float airStrength;uniform vec2 airStep;
   uniform sampler2D picture,localOcclusion; uniform vec2 aoStep;
   uniform highp sampler2D zBuffer;
   uniform vec2 pixel,clip100;
   uniform float darkSky;
   uniform float cinema;
   uniform float eyeFocus;
   uniform float grainLevel;
   float zDist(vec2 v) {
    float depth=texture2D(zBuffer,v).r;
    return clip100.x/max(clip100.y,1.-depth*(1.-clip100.y));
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
  if(partial9.pocketVale?.reflection(camera.position))return 1.942;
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
 const omitted=[];
 function mirrorAt(camera,yNow,mirror,view,w){
  const eye=camera.position;
  mirror.setSize(max(2,w),max(2,Math.round(w/camera.aspect)));
  reflected.copy(camera);
  reflected.aspect=camera.aspect;reflected.fov=camera.fov+6;
  // Once the reflected surface has blended into atmospheric haze the
  // mirror should no longer submit details on the opposite side of the map.
  reflected.far=min(camera.far,max(573,w*.826+eye.y*2.136));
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
  const surface=sea.visible,pool=matPool.visible;
  sea.visible=false;matPool.visible=false;
  for(const item of mirrorExcluded)if(item.visible){item.visible=false;omitted.push(item)}
  try{
   landTiles.userData.reflection(reflected,yNow,omitted);
   ren.setRenderTarget(mirror);ren.clear();ren.render(scene,reflected)
  }finally{
   ren.setRenderTarget(prev);sea.visible=surface;matPool.visible=pool;
   while(omitted.length)omitted.pop().visible=true;
   ren.shadowMap.needsUpdate=shadows
  }
  view.reflection.value=mirror.texture;view.bounce.value=1;view.waterline.value=yNow
 }
 function reflect(camera,yNow,t,quality,always=false){
  const eye=camera.position;
  const hq=quality===2,ultra=fxPreference==='ultra';
  if(!quality||game.subsea()||eye.y<.077||eye.y>689||forward.y>.65){
    fx.bounce.value=offshore.bounce.value=0;lastLevel=-1;return
  }
  const speed=state.speed||0;
  const shore=coast(eye.x,eye.z);
  // Do not render a second copy of an inland street on an invisible
  // sea plane. Near a water's edge, taper to the analytic environment.
  // Swimming pools keep their own plane and their own reflection.
  const near=R8.smooth(-27.5-eye.y*.97,-8.-eye.y*.571,shore);
  // In automatic mode, fade to the sky and wave model while sprinting
  // high above water. A projected mirror re-used across 15 m of motion
  // looks unstable. Restore the live shoreline as soon as the pilot slows.
  const fast=!always&&fxPreference==='auto'&&state.travel==='wing'?
    R8.smooth(51,127,speed)*R8.smooth(72,148,eye.y):0;
  const height=(1-R8.smooth(98,321,eye.y))*(1-fast);
  const coverage=always&&eye.y<498?1:near*height;
  if(yNow===0&&coverage<.002){fx.bounce.value=offshore.bounce.value=0;lastLevel=-1;return}
  const still=prevCam.distanceToSquared(eye)<.001&&prevForward.dot(forward)>.99989;
  const gap=still?(ultra?.063:hq?.142:.246):ultra?.015:hq?(eye.y>57?.091:speed>31?.065:.042):.082;
  const coastGap=shore;
  const oceanVisible=coverage>.001&&(yNow===0||yNow===2.174&&(coastGap> -24||eye.y>4.6));
  const update=always||force||lastLevel!==yNow||abs(nightMix.value-prevNight)>.057;
  if(!update){
     if(oceanVisible&&offshore.bounce.value>0)offshore.bounce.value=coverage;
     if(t-prevTime<gap)return;
     // Permit a single frame of slack so a moving sun and sky reflection
     // do not request both extra scene passes in the same frame.
     if(ren.shadowMap.needsUpdate&&t-prevTime<gap+.024)return
  }
  const w=always?min(2304,canv.width):min(ultra?1784:hq?980:608,max(256,64*Math.round(canv.width*(ultra?.849:hq?.627:.43)/64)));
  if(yNow>0&&eye.y>yNow+.055)mirrorAt(camera,yNow,mirror,fx,w);
  else fx.bounce.value=0;
  if(oceanVisible){
    const secondary=yNow>0;
    if(update||!secondary||!offshore.bounce.value||t-seaTime>(still?.175:hq?.058:.123)){
     mirrorAt(camera,0,lagoonMirror,offshore,w);offshore.bounce.value=coverage;seaTime=t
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
   // A high view used to share a near plane with a person standing
   // 8.5 cm from a wall. Use more of the depth range for distant roads,
   // preserving the close limit inside trains, planes and upper rooms.
   if(Trips.active?.kind!=='survey10'){
      const eye=cam.position;
      const high=eye.y>73;
      const cabin=Trips.active&&(Trips.active.kind!=='airTour10'||Trips.active.view!==0);
      const gap=high&&!cabin?eye.y-airspace.clearance(eye.x,eye.z):0;
      // A lookout with a fixed remote lens sees no foreground cabin.
      // At 1 km the normal walking clip would collapse window and hull
      // depths into one value. Return to the walking range on exit.
      const scope=Trips.active?.kind==='airportOverlook10'?Trips.active:null;
      const near=scope?(scope.index===1?51:scope.index===0?23:8):
         gap>156?2.481:gap>81?1.058:gap>26?.38:.085;
      const limit=eye.y>401?8752:5000;
      if(cam.near!==near||cam.far!==limit){cam.near=near;cam.far=limit;cam.updateProjectionMatrix()}
   }
   uniforms.clip100.value.set(cam.near,cam.near/cam.far);
   const shadowSize=min(ren.capabilities.maxTextureSize,q===0?1536:q===1?2048:4096);
   if(sun.shadow.mapSize.x!==shadowSize){
     sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.map?.dispose();sun.shadow.map=null;force=true
   }
   fx.quality.value=q*.5;
   for(const refresh of detailCallbacks)refresh(cam,q,always);
   sky.position.copy(cam.position);
   fx.disturb.value.set(P.x,P.z,game.subsea()||P.y>2.38||state.travel==='wing'?0:clamp(state.speed*.27,0,state.travel==='foil'?.243:1),t);
   sea.position.set(Math.round(cam.position.x*2)/2,0,Math.round(cam.position.z*2)/2);cam.getWorldDirection(forward);
   // Snap the orthographic shadow camera to the neighbourhood of the player.
   // A smaller frustum greatly improves the visible timber and palm silhouettes.
   // Follow the changing solar altitude through the whole fade. Quantise the
   // shadow refresh, keeping static skies inexpensive on small screens.
   const bins=fxPreference==='ultra'?72:q===2?30:q===1?18:10;
   const phase=IslandClock.shadowKey(bins)+q*100000;
   const shift=cam.position.y>118?60:cam.position.y>51?39:state.travel==='wing'?19:13;
   if(phase!==bakedPhase||bakedAt.distanceToSquared(cam.position)>shift*shift||force||always){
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
   const automatic=scene.matrixWorldAutoUpdate;
   if(automatic)packScene9.visibleWorld(scene);
   try{
   scene.matrixWorldAutoUpdate=false;
   characterShadows.update(q,always);
   reflect(cam,planeY(cam),t,q,always);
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
   }finally{scene.matrixWorldAutoUpdate=automatic}
 }
 // The first coastal view needs six large cliff maps. Decode and upload
 // them one at a time during the existing load, before the player moves.
 function primeTextures(){
   if(!ren.initTexture)return;
   const maps=['wall','bank','wallN','bankN','wallA','bankA'].map(k=>boulders.paint[k]);
   // Warm the two irradiance pages, facade atlas and foliage together.
   // The first trip to a distant city otherwise uploads several large
   // images on the first moving frame.
   maps.push(...globalField.images,Veranda10.texture,QuayPlant10.foliage.map);
   maps.push(...Shopfront10.prepare());
   const portraits=new Set();
   for(const q of partnerModels)q.root.traverse(o=>{
      if(o.material?.defines?.PORTRAIT_9&&o.material.map)portraits.add(o.material.map)
   });
   maps.push(...portraits);
   const loaded=Promise.all(mapLoad);
   mapLoad.push(loaded.then(async()=>{
      for(const t of maps){
        if(startup10.quick)break;
        if(!t?.image||ren.getContext().isContextLost())continue;
        try{
           if(t.image.decode)await t.image.decode();
           ren.initTexture(t)
        }catch(err){/* A normal first draw can retry a deferred image. */}
      }
   }))
 }
 // Link each shader variant once. In particular the two sides of
 // laminated glass and the water and foam groups share a mesh.
 function prime(){
   if(!web2)return;
   if(!startup10.quick)primeTextures();
   if(!ren.extensions.has('KHR_parallel_shader_compile'))return;
   const last=ren.getRenderTarget(),variants=new Set(),used=new WeakMap();
   const representatives=[],shadowVariants=new Set(),silhouettes=new Map(),sunDepth=[];
   function newVariant(m,flags){
     if(!m)return false;
     let known=used.get(m);
     if(!known){known=new Set();used.set(m,known)}
     if(known.has(flags))return false;
     known.add(flags);
     const shader=m.isShaderMaterial?m.id:m.customProgramCacheKey();
     const id=[m.type,flags,m.side,+m.transparent,+m.vertexColors,+m.flatShading,+!!m.forceSinglePass,
               +!!m.map,+!!m.normalMap,+!!m.alphaMap,+!!m.alphaTest,+!!m.emissiveMap,
               +!!m.fog,+!!m.envMap,+!!m.premultipliedAlpha,+!!m.alphaToCoverage,shader].join('/');
     if(variants.has(id))return false;
     variants.add(id);return true
   }
   function inspect(o){
     const g=o.geometry,m=o.material;
     if(!g||!m||(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite))return;
     const batch=o.isInstancedMesh?(o.instanceColor?3:2):o.isSprite?0:1;
     const morph=g.morphAttributes?.position?.length||0;
     const flags=batch+(g.attributes.color?.itemSize===4?4:0)+(g.attributes.tangent?8:0)+(o.isSkinnedMesh?16:0)+32*morph;
     // The character depth camera uses a dedicated layer, without any
     // scene lights. Compile that combination separately from the sun.
     if(o.isMesh&&o.layers.isEnabled(4)&&!silhouettes.has(flags)){
        const material=new T.MeshDepthMaterial({side:T.DoubleSide,depthPacking:T.BasicDepthPacking});
        silhouettes.set(flags,Object.assign(Object.create(o),{material}))
     }
     if(Array.isArray(m)){
       let fresh=false;
       for(const part of m)if(newVariant(part,flags))fresh=true;
       if(fresh)representatives.push(o)
     }else if(newVariant(m,flags))representatives.push(o);
     // A shadow pass can first meet an alpha-cut leaf or a posed player
     // during flight. These permutations are absent from a colour compile.
     if(!o.castShadow||!o.isMesh||Array.isArray(m)||o.customDepthMaterial)return;
     const side=m.shadowSide??(m.side===T.DoubleSide?T.DoubleSide:m.side===T.FrontSide?T.BackSide:T.FrontSide);
     const id=[batch,side,+!!m.map,+!!m.alphaMap,+!!m.alphaTest,+!!o.isSkinnedMesh,morph].join('/');
     if(shadowVariants.has(id))return;
     shadowVariants.add(id);
     const depth=new T.MeshDepthMaterial({side,depthPacking:T.RGBADepthPacking,map:m.map||null,
        alphaTest:m.alphaTest||0,alphaMap:m.alphaMap||null});
     // A representative borrows geometry, rig and instance layout only.
     sunDepth.push(Object.assign(Object.create(o),{material:depth}))
   }
   // These pooled surfaces are constructed lazily. Compile exactly one
   // instance of each layout before the first camera turn into a shop.
   TownRoofs10.establish();
   scene.traverse(inspect);
   partial9.boroughs?.prepareRooms?.(inspect);
   const facades=partial9.boroughs?.streetWindows;
   if(facades)for(const mat of [facades.reveal,facades.clear,HallDetails10.floorMat(0),HallDetails10.floorMat(1)]){
      inspect(new T.Mesh(boxG,mat))
   }
   // Iterate only the representatives, leaving their real parents and
   // visibility unchanged. Three obtains the light list from the scene.
   const set=new T.Group();
   set.traverse=fn=>representatives.forEach(fn);
   try{
      if(quality()>0)ren.setRenderTarget(target);
      ren.compile(set,cam,scene);
      // The shadow atlas has no scene fog. Its first caster can arrive
      // directly after the character pass (no lights) or the colour pass.
      // Both light lists and the fog flag are part of Three's program key.
      const clear=new T.Scene(),unlit=new T.Scene();
      clear.traverseVisible=fn=>scene.traverseVisible(fn);
      set.traverse=fn=>sunDepth.forEach(fn);
      // Depth writes after a contact pass retain shadow mapping but
      // consume no direct illumination. A zero-power generic light
      // supplies that flag to the compiler, never to the playable scene.
      const shadowOnly=new T.Scene(),caster=new T.Light(0,0);
      caster.castShadow=true;shadowOnly.add(caster);
      ren.compile(set,cam,clear);ren.compile(set,cam,shadowOnly);
      if(silhouettes.size){
         unlit.fog=scene.fog;
         set.traverse=fn=>silhouettes.forEach(fn);
         ren.compile(set,cam,unlit)
      }
   }finally{ren.setRenderTarget(last)}
   // This bundled Three.js build resolves active uniforms on first use.
   // Do that work in short batches during loading. Each driver can finish
   // at its own pace. An unfinished or lost context must never block play.
   const queue=ren.info.programs.slice();
   const started=performance.now();
   mapLoad.push(new Promise(resolve=>{
      let next=0;
      function advance(){
         const now=performance.now();
         if(now-started>5120||ren.getContext().isContextLost()){resolve();return}
         try{
            while(next<queue.length&&performance.now()-now<24){
               const p=queue[next];
               if(!p?.program||!p.isReady||!p.getAttributes||!p.getUniforms){next++;continue}
               if(!p.isReady())break;
               p.getAttributes();p.getUniforms();next++
            }
         }catch(error){
            console.warn('延后准备材质',error);resolve();return
         }
         if(next<queue.length)setTimeout(advance,5);
         else resolve()
      }
      setTimeout(advance,0)
   }))
 }
 return {frame,quality,prime,focus:(strength,dist)=>{uniforms.cinema.value=strength;uniforms.eyeFocus.value=dist},invalidate:()=>{force=true},reset:()=>{prevTime=-100;force=true}}
})();

