// Half-angle solar haze integrated against scene depth. A quarter-sized
// target is sufficient because this pass contributes only broad shafts.
function airLight9(){
 const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const scene9=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uv={value:new T.Vector2()},pixel={value:new T.Vector2()},strength={value:0};
 const material=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,
  uniforms:{towards:uv,step9:pixel,depths:{value:null}},
  vertexShader:'varying vec2 xy9;void main(){xy9=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 xy9;
   uniform highp sampler2D depths;
   uniform vec2 towards,step9;
   void main(){
     vec2 ray=towards-xy9;
     float spatial=dot(ray*vec2(step9.y/step9.x,1.),ray*vec2(step9.y/step9.x,1.));
     float j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     float intensity=0.,density=0.;
     for(int i=0;i<22;i++){
       float t=(float(i)+j)/22.;
       vec2 p=xy9+t*ray;
       float sky9=smoothstep(.999969,.999998,texture2D(depths,p).r);
       float w=1.-t*.814;
       intensity+=sky9*w;density+=w;
     }
     float openRay=texture2D(depths,xy9).r;
     float near9=smoothstep(.884,.99987,openRay);
     float glow=pow(max(intensity/density,0.),1.76)*exp(-4.05*spatial)*near9;
     gl_FragColor=vec4(glow,0.,0.,1.);
   }`
 });
 scene9.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
 const point=new V();
 function draw(buffer,always,quality,forward){
   strength.value=0;
   const alt=solar9.value.y;
   if(quality!==2||alt<-.024||alt>.857||game.inside()||forward.dot(solar9.value)<.38)return;
   point.copy(cam.position).addScaledVector(solar9.value,2600).project(cam);
   if(abs(point.x)>1.06||abs(point.y)>1.04)return;
   const inside=1-R8.smooth(.94,1.045,max(abs(point.x),abs(point.y)));
   const fade=R8.smooth(-.025,.058,alt)*(1-R8.smooth(.55,.857,alt));
   strength.value=inside*fade*(.057+nightMix.value*.04)*(always||fxPreference==='ultra'?1.18:1);
   uv.value.set(point.x*.5+.5,point.y*.5+.5);
   const ratio=always?.394:.283;
   rt.setSize(max(2,Math.round(buffer.width*ratio)),max(2,Math.round(buffer.height*ratio)));
   pixel.value.set(1/rt.width,1/rt.height);material.uniforms.depths.value=buffer.depthTexture;
   ren.setRenderTarget(rt);ren.clear();ren.render(scene9,eye);ren.setRenderTarget(null)
 }
 return {rt,strength,draw,uniforms:{lightVolume:{value:rt.texture},airStrength:strength,airStep:pixel}}
}
