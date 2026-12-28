// Fine shadows for moving characters use their posed mesh every frame.
// This leaves the larger sun map cached while people wave and walk.
const characterShadows=(()=>{
 const enabled=ren.capabilities.isWebGL2;
 const depthSize=liteDevice?768:1280;
 const camera=new T.OrthographicCamera(-8,8,8,-8,.1,64);
 const stamp=new T.MeshDepthMaterial({side:T.DoubleSide,depthPacking:T.BasicDepthPacking});
 const target=new T.WebGLRenderTarget(depthSize,depthSize,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 if(enabled)target.depthTexture=new T.DepthTexture(depthSize,depthSize,T.UnsignedIntType);
 const uniforms={peopleDepth:{value:target.depthTexture||null},peopleMatrix:{value:new T.Matrix4()},peopleRadius:{value:0},peopleTexel:{value:1./depthSize}};
 const roster=people.map(p=>p.model).concat(partnerModels);
 camera.layers.set(4);
 for(let a of roster)a.root.traverse(o=>{
   if(o.isMesh&&o.material.name!=='')o.layers.enable(4);
   if(o.isMesh&&o.name.includes('hairMesh'))o.layers.enable(4)
 });
 const v=new V(),spot=new V();let count=0;
 function update(q,force){
  uniforms.peopleRadius.value=0;
  if(!enabled||!q||game.subsea())return;
  const nearest=roster.filter(m=>m.root.visible&&m.root.position.distanceToSquared(cam.position)<(q===2?23*23:14*14))
    .sort((a,b)=>a.root.position.distanceToSquared(cam.position)-b.root.position.distanceToSquared(cam.position));
  if(!nearest.length)return;
  const pos=nearest[0].root.position;
  spot.copy(pos);spot.y+=.78;
  let side=pos.distanceTo(cam.position)<5?3.95:6.9;
  if(nearest.length>1&&nearest[1].root.position.distanceTo(pos)<21){
   const b=nearest[1].root.position;spot.lerp(v.copy(b).addScaledVector(Y,.78),.5);
   side=max(side,spot.distanceTo(pos)+3.4)
  }
  if(nightMix.value>.67)side+=1.07;
  camera.position.copy(fx.dir.value).multiplyScalar(31).add(spot);camera.lookAt(spot);
  camera.left=camera.bottom=-side;camera.right=camera.top=side;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  uniforms.peopleMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const oldTarget=ren.getRenderTarget(),wasDirty=ren.shadowMap.needsUpdate,former=scene.overrideMaterial;
  try{
   scene.overrideMaterial=stamp;ren.shadowMap.needsUpdate=false;
   ren.setRenderTarget(target);ren.clear();ren.render(scene,camera)
  }finally{
   ren.setRenderTarget(oldTarget);ren.shadowMap.needsUpdate=wasDirty;scene.overrideMaterial=former
  }
  uniforms.peopleRadius.value=side;count++
 }
 const shader=enabled?`
 uniform sampler2D peopleDepth;
 uniform mat4 peopleMatrix;
 uniform float peopleRadius,peopleTexel;
 float avatarShade(vec3 spot,vec3 face){
  if(peopleRadius<.01)return 1.;
  vec3 p=(peopleMatrix*vec4(spot+face*(peopleRadius*.00114),1.)).xyz*.5+.5;
  float limit=max(abs(p.x-.5),abs(p.y-.5));
  if(limit>.5||abs(p.z-.5)>.5)return 1.;
  float offset=peopleTexel;
  float bias=.000059+.000013*peopleRadius;
  #ifdef PORTRAIT_9
  // Smooth hat and eyelash shadows on the moving character atlas. Use
  // the projected centre of each texel so the kernel translates continuously.
  if(distance(cameraPosition,spot)<5.6){
    vec2 at=p.xy/offset-.5;
    vec2 center=floor(at+.5);
    float area=.0,power=.0;
    for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
      vec2 tap=center+vec2(float(x),float(y));
      vec2 d=tap-at;
      float w=max(.0,1.-dot(d,d)*.144);
      w*=w;
      float depth=texture2D(peopleDepth,(tap+.5)*offset).x;
      power+=w*smoothstep(-.000078,.000128,p.z-bias-depth);
      area+=w;
    }
    return 1.-.96*(1.-smoothstep(.413,.493,limit))*power/max(.001,area);
  }
  #endif
  float under=texture2D(peopleDepth,p.xy).x;
  float mask=.0;
  float softness=clamp((p.z-under)*64./peopleRadius*.06,.0,.00495);
  vec2 uv=p.xy+(vec2(.5)-fract(p.xy/offset))*offset*.46;
  for(int i=0;i<9;i++){
   float k=float(i),a=k*2.4;
   vec2 st=uv+vec2(cos(a),sin(a))*(offset*1.7+softness)*sqrt(k*.125);
   float depth=texture2D(peopleDepth,st).x;
   mask+=step(depth+bias,p.z);
  }
  return 1.-(1.-smoothstep(.413,.493,limit))*mask*(1./9.);
 }`:`float avatarShade(vec3 point,vec3 face){return 1.;}`;
 return {uniforms,shader,update}
})();

// Estimate local occlusion from geometry in view space. The output carries linear
// depth with the obscurance so the full-size pass can discard samples across a silhouette.
function makeContactPass(){
 const rt=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false});
 const sc=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={clip100:{value:new T.Vector2(.085,.085/5000)},linearStep:{value:new T.Vector2()},tanView:{value:new T.Vector2()},deep:{value:null},stepsAO:{value:1}};
 const m=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 coords;void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 coords;uniform vec2 linearStep,tanView,clip100;uniform highp sampler2D deep;uniform float stepsAO;
   float depthAt(vec2 p){return clip100.x/max(clip100.y,1.-texture2D(deep,p).r*(1.-clip100.y));}
   vec3 point(vec2 query){
    vec2 tick=(floor(query/linearStep)+.5)*linearStep;
    return vec3((tick*2.-1.)*tanView,-1.)*depthAt(tick);
   }
   vec3 tangent(vec3 p,vec2 d){
    vec2 tick=(floor(coords/linearStep)+.5)*linearStep;
    vec3 a=point(tick+d)-p,b=p-point(tick-d);
    return abs(a.z)<abs(b.z)?a:b;
   }
   void main(){
    vec3 p=point(coords);
    float z=-p.z;
    if(z>62.){gl_FragColor=vec4(1.);return;}
    vec3 dx=tangent(p,vec2(linearStep.x,0.));
    vec3 dy=tangent(p,vec2(0.,linearStep.y));
    vec3 N=normalize(cross(dx,dy)+vec3(0.,0.,1.e-11));
    float width=clamp(.413+z*.038,.38,1.59);
    vec2 radii=min(vec2(.182),.5*width/(z*tanView));
    float r=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float phi=r*6.2831853;
    vec2 d=vec2(cos(phi),sin(phi));
    float contact=0.;
    for(int i=0;i<20;i++){
     if(float(i)>=stepsAO)break;
     float t=(.46+float(i))/stepsAO;
     vec2 uv=coords+d*radii*(.031+.969*t*t);
     vec3 q=point(uv)-p;
     float h=dot(q,q),occ=max(0.,dot(q,N)-.0026-z*.00028)*inversesqrt(h+.000027);
     float falloff=clamp(1.-h/(width*width),0.,1.);
     contact+=max(.0,occ-.035)*falloff;
     d=mat2(-.737369,.67549,-.67549,-.737369)*d;
    }
    float close=1.-smoothstep(27.,62.,z);
    float value=clamp(1.-2.18*contact/stepsAO*close,.27,1.);
    float packedZ=log2(1.+z)*.16;
    gl_FragColor=vec4(value,floor(packedZ*255.)/255.,fract(packedZ*255.),1.);
   }`});
 sc.add(new T.Mesh(new T.PlaneGeometry(2,2),m));
 function draw(buffer,camera,quality,shot){
  const high=quality===2,ratio=shot?.75:high?.609:.47;
  const w=buffer.width,h=buffer.height;
  rt.setSize(max(2,Math.floor(w*ratio)),max(2,Math.floor(h*ratio)));
  const tangent=Math.tan(camera.fov*rad*.5);
  uniforms.clip100.value.set(camera.near,camera.near/camera.far);
  uniforms.linearStep.value.set(1/w,1/h);uniforms.tanView.value.set(camera.aspect*tangent,tangent);
  uniforms.stepsAO.value=high?20:12;uniforms.deep.value=buffer.depthTexture;
  ren.setRenderTarget(rt);ren.render(sc,eye);ren.setRenderTarget(null)
 }
 return {rt,draw}
}
