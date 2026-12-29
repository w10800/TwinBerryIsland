// Shared materials for pocket watersheds. World coordinates keep the
// ground grain and the angle of the sky consistent across a rotated lot.
const StreamGarden10=(()=>{
 const bank=R8.phong('溪谷 · 苔岸与湿岩',0xffffff,16,0x202824,{vertexColors:true});
 bank.userData.islandLight=true;
 const water=R8.phong('溪谷 · 水底折光',0xffffff,68,0x536374,{vertexColors:true});
 water.userData.islandLight=true;
 const fall=R8.phong('溪谷 · 细水帘',0xffffff,78,0xa2bfd2,
    {vertexColors:true,transparent:true,opacity:.94,depthWrite:false});
 fall.forceSinglePass=true;fall.userData.islandLight=true;
 const values={fairSky10:{value:islandTextures.skyDay},lateSky10:{value:islandTextures.skyGlow},
   gardenGrass10:{value:islandTextures.grass},gardenSand10:{value:islandTextures.sand},
   gardenRock10:{value:boulders.paint.crag},gardenMoss10:{value:boulders.paint.bank},
   gardenStone10:{value:boulders.paint.grit},gardenDetail10:{value:lut},gardenClock10:waveTime,
   gardenNight10:nightMix,gardenSolar10:solar9};
 const header=`varying vec3 parkPoint,parkLocal,parkNormal;
   uniform sampler2D fairSky10,lateSky10,gardenGrass10,gardenRock10,gardenMoss10,gardenSand10,gardenStone10,gardenDetail10;
   uniform float gardenClock10,gardenNight10; uniform vec3 gardenSolar10;
   float gardenNoise(vec2 p){return texture2D(gardenDetail10,p).g;}
   vec3 gardenSample(sampler2D source,vec3 p,vec3 n){
      vec3 blends=pow(abs(n),vec3(3.6));blends/=max(.001,dot(blends,vec3(1.)));
      return texture2D(source,p.zy).rgb*blends.x+texture2D(source,p.xz).rgb*blends.y+texture2D(source,p.xy).rgb*blends.z;
   }`;
 const vert=`varying vec3 parkPoint,parkLocal,parkNormal;`;
 function coat(material,name,paint,final){
    material.customProgramCacheKey=()=>'garden-bank/'+name;
    material.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,values);
       sh.vertexShader=vert+'\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
         parkPoint=(modelMatrix*vec4(position,1.)).xyz;parkLocal=position;
         parkNormal=normalize(mat3(modelMatrix)*normal);`);
       sh.fragmentShader=header+'\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+paint)
         .replace('#include <opaque_fragment>',final+'\n#include <opaque_fragment>')
    }
 }
 coat(bank,'earth',`
    vec3 upG=normalize(parkNormal);
    vec3 wp=parkPoint;
    vec2 groundUV=wp.xz;
    float n00=gardenNoise(groundUV*.011);
    float n01=gardenNoise(groundUV*.039+.08*n00);
    vec3 detail=texture2D(gardenGrass10,groundUV*.138+.02*sin(groundUV*.217)).rgb;
    vec3 grain=texture2D(gardenDetail10,groundUV*.271).rgb;
    vec3 rock=gardenSample(gardenRock10,wp*.169,upG);
    vec3 slate=gardenSample(gardenMoss10,wp*.364,upG);
    vec3 sand=texture2D(gardenSand10,groundUV*.319).rgb;
    float h=parkLocal.y+.962;
    float y=h+(grain.g-.5)*.19+(n01-.5)*.284;
    float steep=1.-smoothstep(.56,.925,abs(upG.y)+.27*(n01-.5)+.092*(detail.r-.16));
    float outcrop=smoothstep(.43,.72,steep*.83+.32*(n00+.4*n01)+vColor.r*.209);
    float wet=1.-smoothstep(.013,.511,y);
    float worn=1.-smoothstep(.01,.131,vColor.g+.041*n01);
    vec3 turf=mix(vec3(.022,.062,.013),vec3(.126,.207,.047),clamp(.153+1.001*n00+.32*(n01-.5)+.144*vColor.b,0.,1.));
    turf*=clamp(.922+2.89*(detail.g-.166)+.557*(grain.r-.48),.524,1.371);
    vec3 riverbed=vec3(.265,.231,.143)*clamp(.932+(sand.r-.13)*2.31+.38*(n00-.451),.49,1.522);
    float strata=.891+.12*sin(5.79*wp.y+2.181*n00+wp.x*.58+wp.z*.194);
    vec3 cliff=mix(rock,slate,.263+.338*n01)*strata*1.313;
    cliff=mix(cliff,cliff*vec3(.566,.814,.395),smoothstep(.517,.816,n00+.19*(1.-steep)));
    vec3 pigment=mix(riverbed,turf,smoothstep(.117,.604,y-.138*n00));
    pigment=mix(pigment,cliff,outcrop)*mix(1.,.57,wet);
    // The path border wears to a mineral shoulder only at the tread.
    pigment=mix(pigment,riverbed*.71,.18*worn);
    float edge=max(abs(parkLocal.x)-24.,abs(parkLocal.z)-55.);
    pigment*=mix(1.,.817,smoothstep(-.715,2.2,edge+.767*(n01-.32)));
    diffuseColor.rgb=pigment;
 `,`outgoingLight+=diffuseColor.rgb*(.032+.034*gardenNight10);`);
 coat(water,'pond',`diffuseColor.rgb=vec3(.033,.118,.112);`,`
    vec2 u=parkPoint.xz;float t=gardenClock10;
    float dCam=distance(cameraPosition,parkPoint);
    float deep=smoothstep(0.,1.,vColor.r);
    float whitewater=vColor.g;
    vec3 viewer=normalize(cameraPosition-parkPoint);
    float n1=gardenNoise(.103*u+vec2(.009,-.021)*t);
    float n2=gardenNoise(.061*u.yx+vec2(.018,.013)*t);
    vec2 r=vec2(sin(dot(u,vec2(1.641,.683))-.97*t+.72*n2),
               sin(dot(u,vec2(-1.12,2.031))+.82*t+.861*n1));
    vec2 micro=texture2D(gardenDetail10,u*.431+vec2(-.011,.059)*t).rg;
    float attenuation=1.-smoothstep(16.,163.,dCam);
    vec2 tilt=(n1-n2)*vec2(.103,-.045)+.028*r+(.083+.194*whitewater)*(micro-.5)*attenuation;
    vec3 N=normalize(vec3(tilt.x,1.,tilt.y));
    vec3 ray=reflect(-viewer,N);
    float reflectance=.038+.75*pow(1.-clamp(dot(viewer,N),0.,1.),4.3);
    vec2 st=vec2(.176+atan(ray.z,ray.x)*.159155,.516+.287*asin(clamp(ray.y,-.99,.99)));
    vec3 env=mix(texture2D(fairSky10,st).rgb,texture2D(lateSky10,st).rgb,gardenNight10);
    env=mix(vec3(.029,.076,.056),env,smoothstep(.057,.22,ray.y+.215*n2-.109));
    float gleam=pow(max(0.,dot(ray,gardenSolar10)),219.);
    vec2 uv=u-.46*deep*viewer.xz+tilt*.619;
    vec3 bed=texture2D(gardenStone10,uv*.187).rgb;
    float clarity=clamp(dot(bed,vec3(.59,1.09,.53))+.318,.413,1.466);
    vec3 bottom=mix(vec3(.232,.324,.193),vec3(.009,.139,.127),smoothstep(.01,.84,deep))*clarity;
    float caustic=pow(max(0.,1.-abs(n1+n2-.996)*8.),3.7);
    bottom+=vec3(.051,.097,.066)*caustic*(1.-deep*.701)*attenuation;
    vec3 colour=mix(bottom,env*.66,reflectance)+vec3(.956,.921,.788)*gleam*.76;
    // Match the underside of the 48 m road bridge, including the outboard
    // capstone. Water continues between the bank piers, even at night.
    float lip=abs(parkLocal.z);
    float shade=mix(.172,1.,smoothstep(23.6,28.7,lip));
    float rim=exp(-4.54*abs(lip-24.82+.085*sin(u.x*5.9+n2)));
    float inner=(1.-smoothstep(20.5,24.,lip))*max(0.,cos(lip*.905));
    colour+=vec3(.73,.41,.184)*gardenNight10*(.678*rim+.147*inner)*(micro.y+.62);
    float crest=smoothstep(.51,.943,micro.r*.51+n2*.366+n1*.222);
    colour=mix(colour,vec3(.764,.891,.854),whitewater*(.072+crest*.81));
    outgoingLight=colour*shade*mix(vec3(1.),vec3(.134,.205,.324),gardenNight10);
    outgoingLight+=vColor.b*vec3(.134,.079,.038)*(.47+.62*micro.y)*gardenNight10;
 `);
 coat(fall,'cascade',`diffuseColor.rgb=vec3(.45,.693,.671);`,`
    float t=gardenClock10;
    vec2 p=vec2(vColor.x*2.24,vColor.y*3.606);
    // v is normalised travel time. Gravity stretches the streams
    // between the two ledges. Thin gaps reveal the wet rock underneath.
    float line=gardenNoise(vec2(p.x*.74,p.y*.184-t*.524));
    float veil=gardenNoise(vec2(p.x*.487,p.y*.391-t*.793)+line*.054);
    float spat=gardenNoise(vec2(p.x*1.73,p.y*1.092-t*1.931));
    float grain=smoothstep(.232,.924,.348*line+.488*veil+.339*spat);
    vec3 body=mix(vec3(.082,.221,.217),vec3(.728,.896,.882),grain*.761+vColor.b*.273+.128);
    outgoingLight=mix(body,outgoingLight,.147)*mix(vec3(1.),vec3(.237,.337,.396),gardenNight10);
    diffuseColor.a=clamp(.36+.528*grain+.275*vColor.b,.19,.947);
 `);
 const stones=['stone1L','stone3L','stone5L'].map(n=>{
   const g=boulders.geo[n];g.computeBoundingBox();
   const size=g.boundingBox.getSize(new V()),c=g.boundingBox.getCenter(new V());
   return {g,size,c}
 });
 const spray=new T.ShaderMaterial({
   uniforms:{pulse10:waveTime,tone10:nightMix},transparent:true,depthWrite:false,
   vertexShader:`attribute vec4 eject10;uniform float pulse10,tone10;varying float fade;
      void main(){
        vec3 p=position;
        float life=.324+eject10.y*.429;
        float t=fract(pulse10/life+eject10.x);
        p.y+=4.905*life*life*t*(1.-t);
        p.x+=eject10.w*(.17+.934*eject10.z)*t;
        p.z+=.71*t*(eject10.x-.5);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((37.+eject10.z*57.)/max(2.,-eye.z),1.472,9.2);
        fade=sin(3.14159*t)*(.772-.614*tone10)*(1.-smoothstep(34.,113.,-eye.z));
      }`,
   fragmentShader:`varying float fade;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        gl_FragColor=vec4(.913,.975,1.,fade*(1.-smoothstep(.15,1.,dot(p,p))));
      }`
 });
 const foam=new T.ShaderMaterial({
   uniforms:{pulse10:waveTime,tone10:nightMix,floss10:{value:lut}},
   depthWrite:false,transparent:true,side:T.DoubleSide,vertexColors:true,
   vertexShader:`varying vec3 f;void main(){
      vec4 P=modelMatrix*vec4(position,1.);
      f=vec3(P.xz,color.g);gl_Position=projectionMatrix*viewMatrix*P;
   }`,
   fragmentShader:`varying vec3 f;uniform float pulse10,tone10;uniform sampler2D floss10;
     void main(){
       float t=pulse10;
       float g=texture2D(floss10,f.xy*.543+vec2(.078,-.124)*t).r;
       float h=texture2D(floss10,f.yx*.361+vec2(.08,.148)*t).g;
       float wave=smoothstep(.214,.562,g*.417+h*.383+.237*f.z);
       gl_FragColor=vec4(mix(vec3(.73,.899,.913),vec3(.193,.325,.411),tone10),clamp(1.467*f.z*wave,0.,.932));
     }`
 });
 foam.forceSinglePass=true;
 const igneous=new T.MeshPhongMaterial({map:boulders.paint.stone,normalMap:boulders.paint.stoneN,
    specular:0x333938,shininess:32});
 igneous.name='溪谷 · 湿花岗片岩';
 const ferns=new T.MeshPhongMaterial({map:flowers.paint.fern,normalMap:flowers.paint.fernN,
    alphaTest:.405,shininess:23,side:T.DoubleSide,specular:0x323b2c});
 ferns.name='岸生蕨';
 return {bank,water,fall,stones,ferns,igneous,spray,foam}
})();
