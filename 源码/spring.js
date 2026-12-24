// Hollow bamboo with a mitred opening. The water follows a free jet, narrowing
// continuously as it accelerates. Detached droplets scatter at the point of impact.
function springSource(){
 const seed0=seed;seed=93017;
 const start=new V(125.35,3.721,-44.36),end=new V(128.136,3.338,-43.146);
 const axis=end.clone().sub(start).normalize();
 const side=new V().crossVectors(axis,Y).normalize(),up=new V().crossVectors(side,axis).normalize();
 const length=start.distanceTo(end);
 let p=[],uv=[],ix=[],rgb=[];
 const rawBamboo=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x392d17,shininess:21});
 rawBamboo.customProgramCacheKey=()=>'bamboo-tube';
 rawBamboo.onBeforeCompile=s=>{
  s.uniforms.bambooNoise={value:lut};
  s.vertexShader='varying vec2 pipeUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pipeUV=uv;');
  s.fragmentShader='varying vec2 pipeUV;uniform sampler2D bambooNoise;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 pore=texture2D(bambooNoise,pipeUV*vec2(1.432,.112)).rgb;
    float fiber=.85+.053*sin(pipeUV.x*334.+.82*sin(pipeUV.y*5.3))+.122*(pore.g-.5)+.18*pore.b;
    diffuseColor.rgb*=fiber;
   `)
 };
 function barrel(origin,ax,W,V,profile,n,clip=false){
  const faces=p.length/3;
  for(let i=0;i<profile.length;i++){
   const [t,r,tint]=profile[i],c=color(tint);
   for(let j=0;j<=n;j++){
    let a=TAU*j/n,trim=clip?.091*cos(a)*clamp((t-length+.225)*11,0,1):0;
    const pos=origin.clone().addScaledVector(ax,t+trim).addScaledVector(W,sin(a)*r).addScaledVector(V,cos(a)*r);
    const f=.94+.07*sin(11*a+.39*t);
    p.push(...pos.toArray());uv.push(j/n,t);rgb.push(c.r*f,c.g*f,c.b*f);
    const k=faces+i*(n+1)+j;if(i&&j)ix.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
   }
  }
 }
 const cane='#bd9557',node='#8f6937',base='#6e532d';
 const rings=[[0,.149,cane]];
 for(let i=1;i<=5;i++){
   const t=i*.516+.09*cos(i*.85);
   rings.push([t-.12,.137,cane],[t-.029,.146,cane],[t-.018,.149,base],[t-.01,.158,node],[t+.001,.158,'#e2ba7b'],[t+.018,.146,'#c7a76d'],[t+.041,.141,cane])
 }
 rings.push([length-.125,.136,cane],[length-.013,.135,'#c59e64'],[length,.131,'#ddba80'],[length,.104,'#f0cc8c'],[length-.016,.101,base],[length-.297,.1,'#312315'],[length-.303,.0,'#1c130e']);
 barrel(start,axis,side,up,rings,42,true);
 for(let t of [.71,1.98]){
  let mount=start.clone().addScaledVector(axis,t),l=mount.y-1.63;
  for(let sign of [-1,1]){
   let foot=mount.clone().addScaledVector(side,.194*sign);foot.y=1.59;
   barrel(foot,Y,new V(1,0,0),new V(0,0,1),[[0,.076,base],[l*.39,.078,node],[l*.41,.087,cane],[l*.425,.073,base],[l+.067,.077,node],[l+.107,.074,cane],[l+.109,.056,'#ac8b56'],[l-.065,.052,base]],22);
  }
  const u=mount.clone().addScaledVector(side,-.325);u.y-=.18;
  barrel(u,side,axis,up,[[0,.063,base],[.667,.063,node],[.668,.043,cane],[.661,0,base]],22);
  for(let i=-2;i<=2;i++){
   const at=mount.clone().addScaledVector(axis,i*.0167),cord=[];
   for(let j=0;j<=30;j++){
    const a=j*TAU/30;
    cord.push(at.clone().addScaledVector(side,sin(a)*.289).addScaledVector(up,cos(a)*.214-.053).toArray())
   }
   furnishings.cord(0,0,0,cord,.0092,i%2?'#593925':'#876038',0)
  }
 }
 const bambooG=new T.BufferGeometry();
 for(let [k,u,n] of [['position',p,3],['uv',uv,2],['color',rgb,3]])bambooG.setAttribute(k,new T.Float32BufferAttribute(u,n));
 bambooG.setIndex(ix);bambooG.computeVertexNormals();
 let pipe=new T.Mesh(bambooG,rawBamboo);pipe.castShadow=pipe.receiveShadow=true;pipe.name='竹引水';world.add(pipe);
 const fall=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,transparent:true,
  uniforms:{clock:waveTime,evening:nightMix,dye:{value:lut}},
  vertexShader:`varying vec2 uvP;uniform float clock;varying vec3 place;
   void main(){
    uvP=uv;
    float a=uv.x*6.2831853,t=uv.y;
    float k=t-clock*1.934;
    float r=mix(.079,.045,sqrt(t))*(1.+(.028+.193*t)*sin(k*31.+6.*a)+.072*sin(a*3.+k*22.));
    vec3 p=vec3(128.016+.529*t,3.317-.131*t-1.317*t*t,-43.19+.152*t);
    vec3 T=normalize(vec3(.529,-.131-2.634*t,.152)),X=normalize(cross(T,vec3(.0,.0,1.)));
    vec3 Z=cross(T,X);
    p+=r*(X*sin(a)+Z*cos(a));
    p.x+=.011*t*sin(28.*k+2.*t);p.z+=.014*t*cos(35.*k+t);
    place=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`uniform float clock,evening;uniform sampler2D dye;varying vec2 uvP;varying vec3 place;
   void main(){
    float a=uvP.x*6.2831853,t=uvP.y;
    vec2 st=vec2(cos(a)*.057+.024*sin(14.*t),.117*(t-1.934*clock));
    vec3 g=texture2D(dye,st).rgb;
    vec3 v=normalize(cameraPosition-place);
    vec3 normal=normalize(cross(dFdx(place),dFdy(place)));
    float rim=pow(1.-abs(dot(v,normal)),2.);
    float spark=pow(max(0.,.5+.5*sin(a*9.+g.x*7.+t*6.)),7.);
    float foam=smoothstep(.31,.961,t)*smoothstep(.459,.758,g.b+.15*g.y);
    vec3 c=mix(vec3(.287,.495,.464),vec3(.838,.948,.958),.34+g.g*.55);
    c+=spark*.28+rim*.29+foam*.29;
    gl_FragColor=vec4(c*mix(vec3(1.),vec3(.68,.59,.47),evening),clamp(.31+spark*.46+rim*.41+foam*.38,.31,.92));
   }`
 });
 const geo=new T.PlaneGeometry(.15,1.,32,45);
 const water=new T.Mesh(geo,fall);water.frustumCulled=false;water.renderOrder=4;world.add(water);
 const droplets=new T.BufferGeometry(),data=new Float32Array(3*344);
 for(let i=0;i<data.length;i++)data[i]=rng();
 droplets.setAttribute('position',new T.BufferAttribute(data,3));
 const mist=new T.Points(droplets,new T.ShaderMaterial({uniforms:{t:waveTime,h:{value:800},twilight:nightMix},transparent:true,depthWrite:false,
  vertexShader:`uniform float t,h;varying float fade;
   void main(){
    float u=fract(t*(1.62+position.z*1.4)+position.x);
    float a=6.283185*position.y;
    float w=(.023+.451*u)*(.431+.684*position.z);
    vec3 v=vec3(128.55+w*cos(a),1.98+u*(1.-u)*(.294+.95*position.z),-43.04+w*sin(a));
    vec4 q=modelViewMatrix*vec4(v,1.);
    gl_Position=projectionMatrix*q;gl_PointSize=clamp(h*.017/(max(.3,-q.z)),1.,14.);
    fade=.9*sin(u*3.14159);
   }`,fragmentShader:`uniform float twilight;varying float fade;void main(){vec2 v=gl_PointCoord-.5;gl_FragColor=vec4(vec3(.833,.95,.921)*(1.-.39*twilight),fade*(1.-smoothstep(.04,.48,length(v))));}`
 }));
 mist.renderOrder=5;mist.frustumCulled=false;world.add(mist);
 game.tick(()=>{mist.visible=water.visible=hypot(P.x-128,P.z+43)<58.;mist.material.uniforms.h.value=canv.height});
 seed=seed0
}
