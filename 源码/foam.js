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
  if(!enabled||amount<.01||game.inside()){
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
