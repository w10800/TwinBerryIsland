// A small world-space irradiance field built from the actual roofs, columns,
// trees and walkable slabs. Red is near-ground occlusion, green shelter,
// blue is evening lamp falloff. No images of the scene are baked into it.
const islandLight=(()=>{
 const W=2048,H=1536,s=4.45,buf=new Uint8Array(W*H*4);
 function circle(x,z,w,d,angle,channel,strength,decay,offset=0){
   const r=angle*rad,c=cos(r),s1=sin(r),r0=(abs(w*c)+abs(d*s1))*.5+decay,r1=(abs(w*s1)+abs(d*c))*.5+decay;
   const x0=(x-r0)*s+W/2,x1=(x+r0)*s+W/2,z0=(z-r1)*s+H/2,z1=(z+r1)*s+H/2;
   for(let j=max(0,z0|0);j<=min(H-1,z1|0);j++){
    const z2=(j+.5-H/2)/s-z;
    for(let i=max(0,x0|0);i<=min(W-1,x1|0);i++){
     const x2=(i+.5-W/2)/s-x,du=max(0,abs(x2*c-z2*s1)-w*.5),dv=max(0,abs(x2*s1+z2*c)-d*.5);
     const d2=(du*du+dv*dv)/(decay*decay);
     if(d2>=1.)continue;
     const ix=(j*W+i)*4+channel;
     const fall=(1.-sqrt(d2)),v=clamp(strength*fall*fall,0,1);
     buf[ix]=roundU(max(buf[ix],v*255)+offset*(255-buf[ix])*v*.5)
    }
   }
 }
 function roundU(x){return min(255,max(0,Math.round(x)))}
 for(let s of data.sites){
   circle(s.x,s.z,s.w-2,s.d-2,s.rotation,1,.99,6.35);
   if(s.id!=='M')circle(s.x,s.z,s.w-1.6,s.d-1.3,s.rotation,2,.32,7.1)
 }
 for(let [x,z,w,d,rot,lo,hi] of recorded.walls){
  if(lo>2.65||hi<1.94)continue;
  circle(x,z,w*.91,d*.91,rot,0,w*d>.6?.80:.64,1.04,.11)
 }
 for(let s of groundRoutes){
  if(s.kind==='roof')for(let p of s.segments)circle(p.x,p.z,s.width*.8,s.width*.8,0,1,.59,2.4)
 }
 for(let [x,z] of trees)circle(x,z,.15,.15,0,0,.86,1.9);
 for(let [x,y,z] of recorded.lamps)circle(x,z,.1,.1,0,2,1.,5.1);
 const texture=new T.DataTexture(buf,W,H);texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
 const patch=mat=>{
  if(!mat||mat.userData.islandLight||mat.isShaderMaterial||!(mat.isMeshLambertMaterial||mat.isMeshPhongMaterial||mat.isMeshStandardMaterial))return;
  mat.userData.islandLight=true;
  const old=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'∶ambient7';
  mat.onBeforeCompile=function(sh,...args){
   old.call(this,sh,...args);
   // A layered material may call a live parent hook after the traversal
   // has patched that parent. One shader can only declare this field once.
   if(sh.uniforms.hotelAmbient&&sh.uniforms.irradianceCache)return;
   Object.assign(sh.uniforms,characterShadows.uniforms,globalField.uniforms);
   sh.uniforms.roomNoise={value:lut};sh.uniforms.uFlats=Haven.light;sh.uniforms.uPoolClock=waveTime;sh.uniforms.hotelAmbient={value:texture};sh.uniforms.hotelEvening=nightMix;
   sh.vertexShader='varying vec3 ambientSpot;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 spotTemp=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    spotTemp=instanceMatrix*spotTemp;
   #endif
   ambientSpot=(modelMatrix*spotTemp).xyz;`);
   sh.fragmentShader=globalField.code+'\n'+characterShadows.shader+'\n'+'varying vec3 ambientSpot;uniform sampler2D hotelAmbient,roomNoise;uniform float hotelEvening,uPoolClock;uniform vec4 uFlats[6];\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 shot=texture2D(hotelAmbient,vec2(.5)+ambientSpot.xz*vec2(.00217285156,.002897135)).rgb;
    if(abs(ambientSpot.x)>229.8||abs(ambientSpot.z)>172.5)shot=vec3(0.);
    float levelA=smoothstep(.6,1.76,ambientSpot.y)*(1.-smoothstep(4.25,7.4,ambientSpot.y));
    float detailA=exp(-1.65*abs(ambientSpot.y-1.95));
    vec3 lightingA=mix(vec3(1.),vec3(.68,.67,.64),shot.g*levelA);
    lightingA*=1.-.61*shot.r*detailA;
    lightingA+=shot.b*levelA*vec3(1.51,.787,.32)*hotelEvening;
    vec3 normalLit=inverseTransformDirection(normal,viewMatrix);
    vec4 field=indirectAt(ambientSpot+normalLit*.172);
    float lightLength=field.r;
    float ember=field.b;
    vec3 upperSky=vec3(.206,.191,.186)+vec3(.836,.91,.975)*lightLength;
    vec3 fromWood=vec3(1.19,.856,.56)*field.g*(.378-hotelEvening*.274);
    vec3 domestic=vec3(1.,.541,.204)*(.41+1.39*hotelEvening)*ember;
    vec3 indirect=reflectedLight.indirectDiffuse*(upperSky+fromWood);
    indirect+=diffuseColor.rgb*(domestic+vec3(.059,.035,.018)*(.4+hotelEvening)*(1.-lightLength));
    indirect*=1.-.22*shot.r*detailA;
    reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse*lightingA,indirect,field.a);

    ${Haven.shadeCode}
    float personShade=avatarShade(ambientSpot,normalLit);
    reflectedLight.directDiffuse*=(1.-.32*shot.r*detailA)*personShade;
    reflectedLight.directSpecular*=personShade;
   `);
  };
 };
 scene.traverse(o=>{
  if(o.isMesh){const list=Array.isArray(o.material)?o.material:[o.material];for(let m of list)if(m!==seaMat&&m!==matPool){
    patch(m);
    if(m?.defines?.PORTRAIT_9||o.name.endsWith(' · hairMesh')||o.geometry?.attributes?.action10)
      partial9.lantern?.lighting?.bind(m,true)
  }}
 });
 return texture
})();
