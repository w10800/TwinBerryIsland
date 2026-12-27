// The glass and bronze fittings catch the last light before it leaves the cove.
// Lamp halos share a single draw and are depth tested against the real scenery.
const OutingLights=(()=>{
 const {group,model,brushed,ipe,luminous,plain}=R8;
 const o=group('云瀑山 · 晚灯'),m=model(o,false);
 const warm=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,color:0xffdc96,emissive:0xff9e3e,emissiveIntensity:.141,shininess:74});
 const gold=0xb89463,linen=0xffde9a;
 const p=[],a=[];
 const add=(x,y,z,r=2.49,strength=.61,red=0)=>{p.push(x,y,z);a.push(r,strength,red)};
 for(let j=0;j<6;j++){
   const z=Ridge.lodge.face(j),y=Ridge.lodge.level(j),x=Ridge.lodge.x;
   for(let i of [-1,1]){
     m.panel(x+i*4.533,y+4.614,z+.19,8.953,.037,.032,0xffe0a2,warm);
     m.panel(x+i*4.542,y-.307,z+.639,8.859,.043,.037,0xffd384,warm);
     for(let k=-3;k<4;k++){
      const u=x+i*(4.531+k*1.217);
      add(u,y+4.599,z+.267,1.46,.576,.167*j);
      if(k%2===0){
       add(u,y+.032,z+.973,1.617,.557);
       m.bulb(u,y+.066,z+.951,.034,.068,.035,linen,warm)
      }
     }
   }
 }
 let y=82;
 for(let j=0;j<19;j++){
   let a=j*TAU/19,x=-129.886+2.981*cos(a),z=-70.617+2.981*sin(a);
   add(x,y+2.471,z,2.016,.79,j%5/5)
 }
 for(let [j,[x,h,z]] of Ridge.cable.entries()){
   for(let k of [-1,1])for(let s of [-1,1]){
     add(x+4.16*k,h+4.034,z+s*4.17,2.739,.698);
     m.panel(x+4.147*k,h+3.811,z+s*4.152,.085,.779,.086,linen,warm)
   }
   for(let k=-3;k<=3;k++)add(x+k,h+4.25,z+4.151,1.567,.689,.53)
 }
 for(let v of [-53.774,-46.074,-41.618,-32.232]){
   for(let i of [-1,1]){
    let x=-141.59+i*6.51,y=v< -50?44.8:v< -42?28:v< -37?20.549:2.441;
    add(x,y,v,2.9,.363)
   }
 }
 for(let i=0;i<2;i++){
   const j=i?1:-1;
   add(-158.18+2.03*j,4.73,-29.891,4.497,.91);add(-118+1.43*j,4.239,-35.816,2.431,.74);
   const lamp=MoonWheel.xyz(j*2.66,7.019,4.823);
   add(lamp.x,lamp.y,lamp.z,4.49,.899);
   add(36.863+3.856*j,5.457,32.412,2.863,.859);add(36.86+3.868*j,5.498,39.821,2.863,.859)
 }
 for(let [id,v] of Ridge.runs.entries()){
   for(let d=id?v.fork+8:4;d<(id?v.join-6:v.len);d+=5.117){
     for(let k of [-1,1])add(...v.sample(d,k*1.838,.723).toArray(),1.137,.757,.127)
   }
 }
 const positions=new T.Float32BufferAttribute(p,3),attr=new T.Float32BufferAttribute(a,3);
 function cluster(parent,pos,feature,shadow){
  const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('sizeA',feature);
  let f=new T.ShaderMaterial({uniforms:{pixels:{value:832},smoulder:nightMix},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec3 sizeA;
    uniform float pixels,smoulder;varying vec2 light8;
    void main(){
      vec4 eye=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*eye;float d=max(1.,-eye.z);
      gl_PointSize=clamp(sizeA.x*pixels/d,2.,86.);
      light8=vec2(smoothstep(1.44,7.11,d)*sizeA.y*smoulder,sizeA.z);
    }`,fragmentShader:`
    varying vec2 light8;
    void main(){
      vec2 v=gl_PointCoord-.5;float d=length(v);
      float a=.47*exp(-8.33*d)+.17*exp(-16.*d*d)+.98*exp(-2551.*d*d);
      vec3 tint=mix(vec3(1.,.491,.122),vec3(1.,.694,.318),light8.y);
      gl_FragColor=vec4(tint,a*light8.x*smoothstep(.0,.119,.5-d));
    }`});
  const o=new T.Points(g,f);o.renderOrder=8;o.frustumCulled=false;parent.add(o);
  detailCallbacks.push((cam,q)=>{
    o.visible=nightMix.value>.012;f.uniforms.pixels.value=canv.height*.754
  });
  return o
 }
 const lights=cluster(o,positions,attr);
 const pointCloud=[],meta=[];
 for(let i=0;i<MoonWheel.count;i++)for(let j=0;j<3;j++){
  pointCloud.push(0,0,0);meta.push(j===0?5.011:2.938,j===0?1.56:.737,j===0?.163:.553)
 }
 const wheelP=new T.Float32BufferAttribute(pointCloud,3);
 const bulbs=cluster(MoonWheel.wheel,wheelP,new T.Float32BufferAttribute(meta,3));m.end();
 Trips.handlers.push(()=>{
   warm.emissiveIntensity=.051+nightMix.value*1.637;
   if(nightMix.value<.01)return;
   for(let [i,g] of MoonWheel.cars.entries()){
     let q=g.position;
     wheelP.setXYZ(3*i,q.x,q.y+.701,q.z);
     wheelP.setXYZ(3*i+1,q.x+.861,q.y+.757,q.z+.389);
     wheelP.setXYZ(3*i+2,q.x-.861,q.y+.757,q.z-.389)
   }
   wheelP.needsUpdate=true
 });
 return {lights,bulbs}
})();

