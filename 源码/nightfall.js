// Retain the area of a distant light after its emitting surface becomes
// smaller than a pixel. Sources come from the lamp and facade builders.
// One depth-tested batch, sized for the current framebuffer, including photos.
const Skyline9=(()=>{
 const centers=[],data=[];
 function lamp(x,y,z,strength=.55,cool=.28,spread=1){
   centers.push(x,y,z);data.push(strength,cool,spread)
 }
 let batch=null;
 function finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(centers,3));
   g.setAttribute('lamp9',new T.Float32BufferAttribute(data,3));
   const pixels={value:1};
   const m=new T.ShaderMaterial({
     uniforms:{dusk9:nightMix,mid9:midnight9,pixels9:pixels},
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`attribute vec3 lamp9;
       uniform float dusk9,mid9,pixels9;
       varying vec3 amber9;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         float d=length(p.xyz);
         float energy=smoothstep(94.,242.,d)*(.34*dusk9+1.38*mid9);
         energy*=1.-smoothstep(800.,2460.,d)*.886;
         vec3 lamp=mix(vec3(1.,.485,.165),vec3(.711,.87,1.),lamp9.y);
         amber9=lamp*lamp9.x*energy;
         gl_PointSize=clamp((7.31+774./max(d,147.))*pixels9*lamp9.z,2.4,30.);
         // A small bias keeps the lamp visible against its own housing.
         p.z+=.21;
         gl_Position=projectionMatrix*p;
       }`,
     fragmentShader:`varying vec3 amber9;
       void main(){
         vec2 p=2.*gl_PointCoord-1.;
         float r=dot(p,p);
         float shape=(exp(-26.*r)+.24*exp(-4.22*r))*(1.-smoothstep(.42,1.,r));
         gl_FragColor=vec4(amber9,shape);
       }`
   });
   batch=new T.Points(g,m);batch.renderOrder=8;batch.name='双莓岛 · 远岸灯火';
   batch.onBeforeRender=renderer=>{
     pixels.value=clamp((renderer.getRenderTarget()?.height||canv.height)/1080,.68,3)
   };
   scene.add(batch);
   detailCallbacks.push(()=>{batch.visible=nightMix.value>.014});
   centers.length=data.length=0
 }
 return {lamp,finish,get count(){return batch?.geometry.attributes.position.count||0}}
})();
