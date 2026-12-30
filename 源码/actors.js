// All six adults use a continuous weighted skin at the elbow, wrist, knee and neck.
// The pose is in metres. Every accessory shares the same local rest frame.
// Mesh buffers are immutable across tourists of the same body type.
const bodyMeshes9=new WeakMap();
function actorGeometry(parts){
 if(bodyMeshes9.has(parts))return bodyMeshes9.get(parts);
 const [packed,ix,bind,morph]=parts,geo=new T.BufferGeometry();
 const data=new Uint16Array(islandBytes(packed)),length=data.length/6;
 const xyz=new Float32Array(length*3),normals=new Float32Array(length*3),uv=new Uint16Array(2*length);
 for(let i=0;i<length;i++){
  let j=i*6;
  xyz[3*i]=data[j]/29000-.8;xyz[3*i+1]=data[j+1]/29000-.2;xyz[3*i+2]=data[j+2]/29000-.8;
  uv[2*i]=data[j+3];uv[2*i+1]=data[j+4];
  let x=(data[j+5]&255)/127.5-1,y=(data[j+5]>>8)/127.5-1,z=1-abs(x)-abs(y);
  if(z<0)[x,y]=[(1-abs(y))*Math.sign(x),(1-abs(x))*Math.sign(y)];
  const k=1/max(.000001,sqrt(x*x+y*y+z*z));
  normals[3*i]=x*k;normals[3*i+1]=y*k;normals[3*i+2]=z*k
 }
 geo.setAttribute('position',new T.BufferAttribute(xyz,3));
 geo.setAttribute('normal',new T.BufferAttribute(normals,3));
 geo.setAttribute('uv',new T.BufferAttribute(uv,2,true));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(islandBytes(ix)),1));
 if(bind){
  const bytes=new Uint8Array(islandBytes(bind)),bones=new Uint8Array(length*4),weights=new Uint8Array(length*4);
  for(let i=0;i<length;i++){
   const l=i*5,n=i*4;
   bones[n]=bytes[l];bones[n+1]=bytes[l+1];bones[n+2]=bytes[l+2];
   weights[n]=bytes[l+3];weights[n+1]=min(255-weights[n],bytes[l+4]);weights[n+2]=255-weights[n]-weights[n+1]
  }
  geo.setAttribute('skinIndex',new T.BufferAttribute(bones,4));geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
 }
 if(morph){
  const ids=new Uint16Array(islandBytes(morph[0])),delta=new Int8Array(islandBytes(morph[1]));
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=['blink','smile','talk'].map((name,j)=>{
   const attr=new T.BufferAttribute(new Float32Array(3*length),3);attr.name=name;
   for(let n=0;n<ids.length;n++){let k=n*9+j*3;attr.setXYZ(ids[n],delta[k]/5200,delta[k+1]/5200,delta[k+2]/5200)}
   return attr
  })
 }
 bodyMeshes9.set(parts,geo);return geo
}
// A shared flex target for the four service/visitor slots only. Other
// avatars keep their original face, paddle grip and pilot controls.
const workingHands103=new WeakMap();
function handPattern103(base,joints){
 const known=workingHands103.get(base);if(known)return known;
 const mesh=new T.BufferGeometry(),{position:p,skinIndex:b}=base.attributes;
 for(const name in base.attributes)mesh.setAttribute(name,base.attributes[name]);
 mesh.setIndex(base.index);mesh.morphTargetsRelative=true;
 const shape=new T.BufferAttribute(new Float32Array(3*p.count),3);
 shape.name='counterGrip';
 for(let i=0;i<p.count;i++){
    const k=b.getX(i);if(k!==6&&k!==12)continue;
    const pivot=joints[k],sign=k===6?-1:1;
    const x=(p.getX(i)-pivot.x)*sign,h=pivot.y-p.getY(i),z=p.getZ(i)-pivot.z;
    if(h<.031)continue;
    const finger=clamp((h-.059)/.076,0,1);
    const thumb=clamp((z-.033)*53,0,1)*clamp((x-.008)*69,0,1);
    const a=clamp((h-.071)/.044,0,2.59);
    const curve=(.040-x+.37*max(0,x-.02)),touch=1-thumb;
    const fold=curve*(1-cos(a))*touch;
    const reach=max(0,h-.071)-curve*sin(a);
    shape.setXYZ(i,sign*(fold-.014*thumb*finger),
       reach*touch+.008*thumb*finger,
       -.31*z*finger*touch-.031*thumb*clamp((h-.035)*14,0,1))
 }
 mesh.morphAttributes.position=[...base.morphAttributes.position.slice(0,4),shape,...base.morphAttributes.position.slice(4)];
 workingHands103.set(base,mesh);return mesh
}
// Keyed in rig space. The first three rows are indexed by vertical speed.
// A second press plays compression, extension and recovery in 290 ms,
// starting from the pose before the velocity changed. The two ankles
// counter-rotate the hip and leg so shoe pitch is measured in world space.
const Leap104=(()=>{
 // Pelvis Y, pelvis/chest X, each thigh/knee/sole X, upper arms, spread, elbows.
 const first=[-.014,.045,.121, .148,.512,.408, -.514,.862,.207, -.706,.368,.348,-.773,-.538];
 const apex=[-.022,.046,.092, .108,.705,.515, -.488,.892,.219, -.486,.245,.458,-.665,-.495];
 const fall=[-.006,.018,.079, -.119,.291,.018, -.244,.37,.012, -.025,.138,.281,-.387,-.322];
 const flex=[-.028,.055,.158, .083,.815,.603, -.435,.879,.272, -.415,.311,.383,-.957,-.733];
 const drive=[-.005,.037,.093, .106,.379,.193, -.611,.955,.167, -.985,.595,.302,-.806,-.455];
 const recover=[-.017,.05,.14, .194,.608,.504, -.567,1.042,.266, -.828,.405,.401,-.834,-.578];
 const clamp01=x=>Math.max(0,Math.min(1,x));
 const ground=new Float32Array(14),kick=new Float32Array(14);
 function tween(out,a,b,u){
   u=clamp01(u);u*=u*(3-2*u);
   for(let i=0;i<out.length;i++)out[i]=a[i]+(b[i]-a[i])*u;
   return out
 }
 const base=v=>v>0?tween(ground,apex,first,v/7.76):tween(ground,apex,fall,-v/7.58);
 function frame(v,t,pre){
    if(t<=0||t>.29)return base(v);
    const dt=.29-t;
    if(dt<.05)return tween(kick,base(pre),flex,dt/.05);
    if(dt<.13)return tween(kick,flex,drive,(dt-.05)/.08);
    if(dt<.208)return tween(kick,drive,recover,(dt-.13)/.078);
    return tween(kick,recover,base(v),(dt-.208)/.082)
 }
 return function(b,h,v,t,pre,shift,breath){
   const k=frame(v,t,pre);
   b[0].position.y=h+k[0];b[0].rotation.set(k[1],.022*shift,0);
   b[1].rotation.set(k[2],-.037,.017*breath);
   b[3].rotation.x-=.6*(k[1]+k[2]);
   for(let i=0;i<2;i++){
     const j=4+i*6,s=i?-1:1,a=3+3*i;
     b[j].rotation.set(k[9+i],-.055*s,s*k[11]);
     b[j+1].rotation.set(k[12+i],.057*s,-.041*s);
     b[j+2].rotation.set(-.046,.093*s,-.033*s);
     b[j+3].rotation.set(k[a],.046*s,.069*s);
     b[j+4].rotation.set(k[a+1],0,0);
     b[j+5].rotation.set(k[a+2]-k[1]-k[a]-k[a+1],.018*s,0)
   }
 }
})();
function makeActor(type,costume=null,role=''){
 if(role==='driver'&&!costume){
   costume=type==='host'?['#e5e7db','#174752','#29394d',.968]:['#244c65','#d8c290','#243744',1.064]
 }
 if(type==='coach'&&!costume&&role==='visitor')costume=['#376274','#e5ce9d','#a98e63',1.064];
 if(type==='coach'&&!costume&&role==='attendant')costume=['#477872','#f0d594','#253c45',1.064];
 const root=new T.Group(),asset=casts[type];root.name=type;
 root.userData.onHoliday=!!costume;
 root.userData.staffRole=role;
 root.userData.flotation=type==='coach'&&!costume;
 const [shirt,accent,shorts,scale]=costume||({
    guide:['#e4ac51','#a4462f','#1f665c',.983],
    ranger:['#6e7955','#704026','#65503b',1.038],
    host:['#f5e8c9','#29796e','#36685f',.968],
    coach:['#214256','#e06a32','#203144',1.064],
    red:['#b63d4a','#fcdfc0','#ecdbb7',.978],
    blue:['#315f92','#e4bd75','#283e55',1.042]
 })[type];
 const guide=type==='guide',host=type==='host',coach=type==='coach',ranger=type==='ranger',red=type==='red',blue=type==='blue';
 const female=guide||host||red,straw=guide||ranger||red,hat=straw||coach||blue;
 const counterLight103={value:new T.Vector4(0,0,0,0)};
 if(red||blue)root.userData.dateLight103=counterLight103.value;
 const hatOcclusion={value:+hat};
 if(role==='counterPool'){root.userData.hatShadow103=hatOcclusion;root.userData.savedHat103=+hat}
 const shade=root.userData.hatShadow103||{value:+hat};
 const iris={value:new T.Color()},rouge={value:0};
 const phase=['guide','host','coach','ranger','red','blue'].indexOf(type)*1.724+.51;
 const joints=asset.joints.map(p=>new V(...p)),parent=[-1,0,1,2,1,4,5,0,7,8,1,10,11,0,13,14],bones=[];
 const names=['pelvis','chest','neck','head','arm.L','forearm.L','wrist.L','thigh.L','shin.L','foot.L','arm.R','forearm.R','wrist.R','thigh.R','shin.R','foot.R'];
 for(let i=0;i<joints.length;i++){
  const n=new T.Bone();bones.push(n);n.name=names[i];
  const p=parent[i];n.position.copy(joints[i]);
  if(p>=0){n.position.sub(joints[p]);bones[p].add(n)}else root.add(n)
 }
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones),[hip,chest,neck,head]=bones;
 const skin=new T.MeshPhongMaterial({map:makeup[asset.skin],color:coach?0xfff6e9:ranger?0xd8c1b2:host?0xfff9fa:0xfff8f8,shininess:32,specular:0x231e1c});
 skin.defines={PORTRAIT_9:1};
 skin.name='Peach fuzz';skin.customProgramCacheKey=()=>'island-portrait-2';
 skin.onBeforeCompile=s=>{

  FaceArt103.neckline(s,type,false);
  Object.assign(s.uniforms,{grainBody:{value:lut},hatBody:shade,counterLight103,toneBody:{value:coach?1.45:1.},clockBody:nightMix,beardTone:{value:ranger?.617:coach?.39:0}});
  s.uniforms.rouge103=rouge;s.uniforms.paint103={value:makeup.studio};
  s.uniforms.lips103={value:FaceArt103.settings[type][0]};
  s.uniforms.shape103={value:new T.Vector3(asset.eyes[0][0],asset.eyes[0][2],female?1:0)};
  s.uniforms.foundation103={value:coach?new T.Color(0x985c43):ranger?new T.Color(0xe5ac8d):
    new T.Color(female?0xffdfcd:0xffceb1)};
  s.uniforms.eyeLine103={value:asset.eyes[0][1]};
  s.vertexShader='attribute vec2 cosmetics103;varying vec2 plateUV103;varying vec3 restBody;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n restBody=position;plateUV103=cosmetics103;');
  s.fragmentShader='varying vec2 plateUV103;uniform sampler2D paint103;varying vec3 restBody;uniform sampler2D grainBody;uniform vec4 counterLight103;uniform vec3 shape103,foundation103;uniform float clockBody,hatBody,toneBody,beardTone,rouge103,lips103,eyeLine103;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 grain=texture2D(grainBody,vMapUv*11.).rgb;
   float face=smoothstep(1.48,1.566,restBody.y);
   float zFace=restBody.z-shape103.y;
   float front=smoothstep(-.045,.006,zFace);
   float browY=restBody.y-eyeLine103;
   vec2 p103=vec2(abs(restBody.x),browY);
   vec2 blush103=(p103-vec2(.043,-.027))*vec2(42.,49.);
   float cheek=exp(-dot(blush103,blush103))*front;
   float shadeUnder=.788+.212*smoothstep(1.444,1.54,restBody.y);
   float shadeAbove=1.-hatBody*.146*smoothstep(1.565,1.673,restBody.y);
   vec3 base103=foundation103*diffuse;
   float luma103=(.25*diffuseColor.r+.55*diffuseColor.g+.2*diffuseColor.b)/max(.01,dot(base103,vec3(.25,.55,.2)));
   vec3 smoothSkin=base103*clamp(.848+.22*luma103,.838,1.092);
   diffuseColor.rgb=mix(diffuseColor.rgb*toneBody,smoothSkin,.49+.147*face);
   diffuseColor.rgb*=mix(1.,shadeUnder,smoothstep(1.32,1.434,restBody.y))*shadeAbove;
   diffuseColor.rgb*=vec3(1.037,1.008,1.039)*(.991+.018*grain.b);
   diffuseColor.rgb*=1.+cheek*vec3(.061,-.082,-.065)*(rouge103>1.5?1.22:.75);
   float hairline103=1.-smoothstep(.036,.070,abs(restBody.x));
   float fringe103=smoothstep(.02,.055,browY+.35*abs(restBody.x));
   diffuseColor.rgb*=1.-vec3(.214,.241,.214)*front*fringe103*(1.-.32*hairline103);
   float eyeX=p103.x-shape103.x;
   float makeupY=browY-.109*eyeX;
   vec2 shadowBand=vec2(eyeX*47.,(makeupY-.004)*113.);
   float lidShadow=exp(-dot(shadowBand,shadowBand))*front;
   diffuseColor.rgb*=1.-lidShadow*vec3(.179,.362,.311);
   vec2 lightBand=vec2(eyeX*60.,(makeupY+.0087)*506.);
   diffuseColor.rgb+=base103*exp(-dot(lightBand,lightBand))*vec3(.058,.092,.11)*front;
   vec2 noseTip=vec2(p103.x*103.,(p103.y+.036)*166.);
   diffuseColor.rgb*=1.+exp(-dot(noseTip,noseTip))*vec3(.067,-.069,-.047)*front;
   vec2 wing103=vec2((eyeX-.016)*91.,(makeupY-.001)*219.);
   diffuseColor.rgb*=1.-exp(-dot(wing103,wing103))*front*vec3(.213,.371,.281);
   if(rouge103>.5 && rouge103<1.5 && cheek>.035){
     vec2 spot=restBody.xy*vec2(171.,187.);
     vec2 id=floor(spot);
     vec2 noise=texture2D(grainBody,(id+.5)/53.).gb;
     float grainSpot=length(fract(spot)-.5-(noise-.5)*.71);
     float aa=clamp(fwidth(grainSpot),.022,.32);
     float freckles=(1.-smoothstep(.094-aa,.157+aa,grainSpot))*smoothstep(.425,.589,noise.x);
     diffuseColor.rgb*=1.-freckles*min(cheek*1.6,1.)*vec3(.33,.47,.52);
   }
   vec2 nostril=vec2((p103.x-.008)*264.,(p103.y+.0421)*531.);
   diffuseColor.rgb*=1.-exp(-dot(nostril,nostril))*.446*front;
   float beardArea=smoothstep(1.481,1.514,restBody.y)*(1.-smoothstep(1.528,1.572,restBody.y-.029*abs(restBody.x)/.09))*smoothstep(.067,.120,restBody.z);
   float mouthDist=length((restBody.xy-vec2(0.,lips103))*vec2(1.,2.17));
   float stubble=beardArea*smoothstep(.018,.031,mouthDist)*beardTone;
   diffuseColor.rgb*=1.-vec3(.43,.365,.28)*stubble*(.81+grain.g*.61);
   float bow=abs(restBody.x)/mix(.0202,.0198,shape103.z);
   float line=restBody.y-lips103-.0033*pow(min(1.,bow),2.);
   float lipHeight=mix(.0057,.0046,step(0.,line))*(1.-.72*pow(min(1.,bow),1.64));
   lipHeight+=.00133*exp(-120.*(bow-.327)*(bow-.327))*step(0.,line);
   float lip=(1.-smoothstep(.77,1.087,bow))*(1.-smoothstep(.47,1.42,abs(line)/max(.0003,lipHeight)))*front;
   vec3 lipstick=mix(vec3(.69,.347,.321),vec3(.846,.216,.278),shape103.z);
   vec3 rouge=base103*lipstick*(1.-.332*smoothstep(-.004,.002,line));
   diffuseColor.rgb=mix(diffuseColor.rgb,rouge,.901*lip);
   float gloss=lip*exp(-pow(abs(line+.0029)*881.,2.))*(1.-smoothstep(.11,.69,bow));
   diffuseColor.rgb*=1.-.296*lip*(1.-smoothstep(.00036,.00136,abs(line)));
   diffuseColor.rgb+=gloss*vec3(.059,.035,.032);
   // The UV plate contributes only skin detail. Elliptical coordinates
   // fade out the iris in the texture, leaving a real moving cornea.
   if(browY>-.126 && browY<.076 && front>.0){
      vec2 makeup103=plateUV103;
      // Raise the inner brow and soften the high outer arch in the
      // relaxed pose. The eyelid opening itself is independently rigged.
      float arch103=smoothstep(.003,.012,browY)*(1.-smoothstep(.027,.045,browY));
      float bridge103=1.-smoothstep(.011,.049,p103.x);
      makeup103.y-=arch103*(bridge103-.355)*mix(.024,.009,shape103.z);
      vec3 plate=texture2D(paint103,makeup103).rgb;
      float amount=front*smoothstep(-.125,-.083,browY)*(1.-smoothstep(.034,.066,browY));
      float jawline103=1.-smoothstep(.036,.076,-browY);
      // The portrait is a front view. Fade off before the far cheek
      // projects onto an ear, hair or the background of the atlas.
      float edgePaint=mix(.038,.059,jawline103);
      amount*=1.-smoothstep(edgePaint-.014,edgePaint+.003,p103.x);
      amount*=smoothstep(-.012,.008,zFace);
      float lidV=browY-.025*eyeX;
      vec2 socket=vec2(eyeX/.0165,lidV/.00691);
      float sockets=smoothstep(.911,1.313,length(socket));
      float cosmetics=mix(.993,.215,step(.01,beardTone));
      float lidMask=mix(.41,.92,smoothstep(-.009,-.002,browY));
      float weight=cosmetics*sockets*mix(lidMask,1.,smoothstep(.012,.023,abs(browY)));
      // Preserve the luminosity of deep skin. On the cheek the art layer
      // is lightly tinted, and rolls continuously into the temple.
      vec3 foundation=plate*diffuse*vec3(1.17,1.31,1.355);
      foundation*=1.+cheek*vec3(.031,-.049,-.032)*(rouge103>1.5?1.14:.57);
      diffuseColor.rgb=mix(diffuseColor.rgb,foundation,amount*weight*(rouge103==1.?.742:1.));
      // Upper crease, lower wet line and fine shadow beneath the lid.
      float tEye=clamp((eyeX+.0157)/.033,0.,1.);
      float widthEye=sin(3.141593*tEye);
      float socketUp=mix(.0044,.00575,shape103.z)*widthEye;
      float socketLow=-.00312-.00394*widthEye+.0039*tEye*tEye;
      float edgeUp=smoothstep(.0,.0034,lidV)*exp(-pow(abs((lidV-socketUp-.0029)*1020.),2.));
      float edgeDown=exp(-pow(abs((lidV-socketLow)*870.),2.));
      float trough=exp(-pow(abs((lidV-socketLow+.0022)*362.),2.));
      float lineMask=front*smoothstep(.0,.43,widthEye);
      diffuseColor.rgb*=1.-lineMask*(vec3(.124,.203,.21)*edgeUp+vec3(.252,.407,.385)*edgeDown+vec3(.044,.084,.091)*trough);
      diffuseColor.rgb+=lineMask*vec3(.009,.008,.006)*exp(-pow(abs((lidV-socketLow+.00135)*1880.),2.));
   }
   float clavicle103=(1.-smoothstep(1.48,1.508,restBody.y))*(1.-smoothstep(.108,.13,abs(restBody.x)))*smoothstep(1.341,1.387,restBody.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,neckline103(foundation103*diffuse,restBody),clavicle103);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+(.021+.012*face)*(grain-.5));
   specularStrength=mix(.34+.18*grain.r+.93*gloss,.026,clavicle103);
  `).replace('#include <opaque_fragment>',`
   vec3 direct103=outgoingLight;
   float rim=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.17);
   // The thin seam at each corner turns inward as the lips move.
   // Keep its grazing highlight soft even against bright beach light.
   float corner103=exp(-pow(abs(abs(restBody.x)-.019)*194.,2.)-pow(abs(restBody.y-lips103-.002)*273.,2.))*front;
   rim*=1.-.941*corner103;
   outgoingLight*=1.-.21*corner103;
   vec3 tintSkin=diffuseColor.rgb*vec3(1.066,.967,.958);
   vec3 softSkin=tintSkin*(.91-.53*clockBody);
   float lowerFace=smoothstep(1.51,1.566,restBody.y)*(1.-smoothstep(1.57,1.625,restBody.y));
   outgoingLight=mix(outgoingLight,softSkin,.19+.079*face);
   float wrap=clamp(dot(normal,normalize(vec3(-.41,.66,.62)))*.5+.5,0.,1.);
   vec3 silkLight=tintSkin*mix(vec3(.51,.407,.51),vec3(1.115,1.064,1.),smoothstep(.371,.89,wrap));
   outgoingLight=mix(outgoingLight,silkLight*(1.-.629*clockBody),.22*face);
   outgoingLight*=1.-.021*lowerFace;
   outgoingLight+=.008*grain.r*face*vec3(1.,.68,.39);
   // Soft tissue and occlusion where the two vermilion edges meet.
   float cleft103=exp(-pow(abs(restBody.y-lips103-.0018)*611.,2.))*front*smoothstep(.013,.019,p103.x)*(1.-smoothstep(.022,.026,p103.x));
   outgoingLight=mix(outgoingLight,min(outgoingLight,vec3(.198,.054,.046)*diffuse),cleft103*.787);

   // Broad counter-top bounce. Measure incident light first, so sunlit
   // faces retain their highlights. Feed a warm direction in world space,
   // not view space, and leave the original skin tone and texture intact.
   if(counterLight103.w>.0){
      vec3 n103=inverseTransformDirection(normal,viewMatrix);
      float flow103=max(0.,dot(n103,counterLight103.xyz));
      float reflect103=dot(tintSkin,vec3(.2126,.7152,.0722));
      float value103=dot(outgoingLight,vec3(.2126,.7152,.0722));
      float shade103=1.-smoothstep(.022,.147,value103);
      float weight103=(.21+.79*flow103)*(.41+.59*smoothstep(1.39,1.55,restBody.y));
      vec3 bounce103=tintSkin*vec3(1.052,1.,.939)/(.054+reflect103);
      outgoingLight+=bounce103*(.115*counterLight103.w*weight103*shade103*(1.-.54*clockBody));
   }

   outgoingLight+=rim*(.18*tintSkin+vec3(.021,.009,.005))*(1.-.63*clockBody);
   outgoingLight=mix(outgoingLight,direct103,clavicle103);
   #include <opaque_fragment>`)
 };
 function dress(g,m,label){
   const model=new T.SkinnedMesh(g,m);
   model.name=type+' · '+label;model.bind(skeleton,new T.Matrix4());
   model.receiveShadow=true;model.frustumCulled=false;
   root.add(model);return model
 }
 const shell=actorGeometry(asset.human);
 FaceArt103.model(type,shell);
 // Blend in the finger curl around the shaft without affecting the open wave.
 if(!shell.morphAttributes.position.some(t=>t.name==='grasp')){
 const rest=shell.attributes.position,indices=shell.attributes.skinIndex,grip=new T.BufferAttribute(new Float32Array(rest.count*3),3);
 for(let i=0;i<rest.count;i++){
  const k=indices.getX(i);if(k!==6&&k!==12)continue;
  const side=k===6?1:-1;
  const t=clamp((joints[k].y-rest.getY(i)-.072)/.084,0,1);
  const bend=sin(t*2.3);
  grip.setXYZ(i,-side*.026*bend,.058*pow(t,1.673),.531*(joints[k].z-rest.getZ(i))*t)
 }
 grip.name='grasp';shell.morphAttributes.position.push(grip)
 }
 // Bend each finger from its knuckle around the short grip. Keep the
 // thumb opposed on the rocker, and leave palms, wrists and other poses
 // unchanged. All dimensions are in the body's local metric rest frame.
 const pilot=red||blue;
 if(pilot&&shell.morphAttributes.position.length===4){
    const rest=shell.attributes.position,weights=shell.attributes.skinIndex;
    const arc=new T.BufferAttribute(new Float32Array(rest.count*3),3);
    const ratio=red?.901:1;
    for(let i=0;i<rest.count;i++){
       const joint=weights.getX(i);
       if(joint!==6&&joint!==12)continue;
       const sign=joint===6?1:-1,o=joints[joint];
       const h=(o.y-rest.getY(i))/ratio,u=(rest.getX(i)-o.x)*sign/ratio,v=(rest.getZ(i)-o.z)/ratio;
       const cross=v-.013;
       if(v>.046&&h>.046&&u<-.022){
          const opp=clamp((h-.046)*18,0,1)*clamp((v-.046)*74,0,1);
          arc.setXYZ(i,-sign*ratio*.009*opp,.005*opp*ratio,-.012*opp*ratio);
          continue
       }
       const start=.094-.17*max(0,-cross-.018);
       if(h<=start)continue;
       const t=(h-start)/.0321,base=-.01-.258*(h-start);
       const lean=(u-base)*.92;
       const curve=.035+lean;
       const angle=min(3.36,t);
       const bent=-.045+curve*cos(angle);
       const lift=h-(start+curve*sin(angle));
       const w=clamp(t*1.894,0,1);
       arc.setXYZ(i,sign*(bent-u)*ratio*w,lift*ratio*w,-v*ratio*.085*w)
    }
    arc.name='pilotGrip';shell.morphAttributes.position.push(arc)
 }
 FaceArt103.shapes(type,shell);
 const person=dress(role==='counterPool'?handPattern103(shell,joints):shell,skin,'skin'),expressions=[person],eyes=[];
 if(role==='counterPool')root.userData.serviceHand103=person.morphTargetInfluences;
 let hairObject,browObject;
 const attach=(g,m,bone,pivot,label)=>{
  const o=new T.Mesh(g,m);o.position.copy(pivot).multiplyScalar(-1);o.name=type+' · '+label;
  o.receiveShadow=true;bone.add(o);return o
 };
 // The pinpoints in the cornea are fixed to the direction of the skylight.
 const eyeMat=new T.MeshPhongMaterial({color:coach?0xb89684:ranger?0xd9c4b2:0xe5cfc5,map:makeup.eye,alphaTest:.34,side:T.DoubleSide,specular:0x493c36,shininess:90});
 eyeMat.defines={PORTRAIT_9:1};
 eyeMat.customProgramCacheKey=()=>'corneal-reflection';
 eyeMat.onBeforeCompile=s=>{

  s.uniforms.eyeNight=nightMix;s.uniforms.iris103=iris;
  s.uniforms.eyeCenter103={value:new T.Vector3(...asset.eyes[0])};
  s.vertexShader='uniform vec3 eyeCenter103; varying vec2 opening103;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    opening103=vec2(abs(position.x)-eyeCenter103.x,position.y-eyeCenter103.y);
  `);
  s.uniforms.pupil103={value:FaceArt103.settings[type][3]/FaceArt103.settings[type][2]};
  s.fragmentShader='varying vec2 opening103;uniform vec3 iris103;uniform float pupil103;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Two UV islands share the atlas. Preserve radial fibres and the
   // natural shading of the sclera without the source map's red cast.
   vec2 locus=vMapUv-(vMapUv.x<.5?vec2(.289,.29):vec2(.706,.701));
   locus.y*=pupil103;
   float radius=length(locus);
   float sclerotic=smoothstep(.102,.114,radius);
   float pupil=smoothstep(.034,.046,radius);
   float angle=atan(locus.y,locus.x);
   float fine=1.-smoothstep(.136,.7,fwidth(angle));
   float fibre=.863+fine*(.127*sin(53.*angle+radius*29.)+.102*cos(73.*angle-radius*117.));
   float crystal=smoothstep(-.006,.063,-locus.y);
   vec3 pigment=iris103*fibre*(.647+crystal*1.972)*(1.-.821*smoothstep(.086,.103,radius));
   pigment+=vec3(.032,.026,.021)*crystal*smoothstep(.049,.078,radius);
   vec3 white=mix(vec3(.21,.125,.129),vec3(.554,.535,.557),1.-smoothstep(.0031,.0147,abs(opening103.x)));
   float topShade=1.-.55*smoothstep(-.0047,.0034,opening103.y-.053*opening103.x);
   float edgeShade=1.-.36*smoothstep(.003,.006,-opening103.y);
   diffuseColor.rgb=mix(mix(vec3(.006,.004,.009),pigment,pupil),white,sclerotic)*topShade*edgeShade;
   float glass=1.-smoothstep(.007,.018,length(locus-vec2(-.031,.023)));
   glass+=.433*(1.-smoothstep(.004,.007,length(locus-vec2(.002,.031))));
   glass+=.19*(1.-smoothstep(.004,.014,length(locus-vec2(.045,-.053))));
  `);
  s.fragmentShader='uniform float eyeNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 lightInEye=reflect(-normalize(vViewPosition),normal);
   float point=max(0.,dot(lightInEye,normalize(vec3(-.36,.47,.807))));
   float rim=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   float glint=pow(point,148.)*.39+pow(point,31.)*.069+glass*1.21;
   outgoingLight+=diffuseColor.rgb*(.133+.068*rim)+vec3(glint)*(1.-eyeNight*.62);
   #include <opaque_fragment>`)
 };
 for(let i=0;i<2;i++){
  const eye=new T.Group(),pos=new V(...asset.eyes[i]);
  head.add(eye);eye.position.copy(pos).sub(joints[3]);eyes.push(eye);
  const [,,sx,sy]=FaceArt103.settings[type];
  eye.scale.set(sx,sy,1);eye.position.y+=female?.00036:.0015;
  attach(actorGeometry(asset['iris'+i]),eyeMat,eye,pos,'iris')
 }
 const tintHair=({ponytail01:0x845d41,bob02:0x654734,short01:0xe1b99a,short04:0xd0a68e,braid01:0xfff0df})[asset.hair];
 for(let [key,map] of [['hairMesh',asset.hair],['lash','lash'],['browMesh',asset.brow]]){
   const hair=key==='hairMesh',m=new T.MeshPhongMaterial({map:makeup[map],side:T.DoubleSide,
    color:hair?tintHair:0x896956,specular:hair?0x222019:0x080604,shininess:hair?29:14,
    transparent:!hair,opacity:hair?1:key==='lash'?(female?.573:.469):blue?.759:.856,alphaTest:hair?.263:.016,depthWrite:hair});
   if(key==='browMesh'){
     m.map=null;m.vertexColors=true;m.opacity=coach||ranger?.761:.114;m.alphaTest=.003;
   }
   if(key==='lash'){m.opacity=female?.915:.677;m.map=null;m.vertexColors=true;m.color.set(0x251422)}
   if(hair){
    m.customProgramCacheKey=()=>'islander-hair';
    m.onBeforeCompile=s=>{
     s.uniforms.hairDark=nightMix;
     s.fragmentShader='uniform float hairDark;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=vec3(.007,.004,.002)*(.83+grazing)*(1.-hairDark*.59);
      #include <opaque_fragment>`)
    }
   }
   const geometry=key==='browMesh'?FaceArt103.brows(shell,type):key==='lash'?FaceArt103.liner(shell,type):actorGeometry(asset[key]);
   const o=attach(geometry,m,head,joints[3],key);
   if(hair)hairObject=o;
   else if(key==='browMesh')browObject=o;
   else expressions.push(o)
 }
 const garments=tailor({root,joints,bones,dress,guide,host,ranger,coach,red,blue,female,straw,shirt,accent,shorts,phase,type});
 const portrait=Portrait103.fit({person,bones,eyes,expressions,type,asset,skin,hair:hairObject,brow:browObject,root,iris,rouge,shade,player:pilot,phase});
 if(!pilot&&role)portrait.identify(++Portrait103.serial);
 root.scale.setScalar(scale);
 let gait=phase,last=-1,hand=0,interest=0,talking=0,attention=0;
 function pose(t,speed=0,wave=false,mode='',look=0,conversation=false,vertical=0,aim=0,boost=0,takeoff=0){
  if(role==='counterPool'||role==='attendant'){
    const v=counterLight103.value,yaw=root.rotation.y;
    if(root.userData.station103)v.set(.86*sin(yaw)-.264*cos(yaw),.438,.86*cos(yaw)+.264*sin(yaw),1);
    else v.w=0
  }
  let dt=last<0?.016:clamp(t-last,0,.13);last=t;
  const sail=mode==='飞行翼',kick=mode==='电动滑板车',surf=mode==='电动冲浪板',leap=mode==='跳跃',sport=sail||kick||surf||leap;
  const drive=mode==='滑车',swim=mode==='游泳',row=mode==='划艇',sit=drive||mode==='合影'||mode==='休息'||mode==='泡汤',idle=swim||row||sit||sport;
  const run=idle?0:clamp((speed-3.6)*.312,0,1),stride=idle?0:clamp(speed**.63*.633,0,1);
  const seed=portrait.seed;
  const relax=1-stride,breath=sin(t*(1.379+.413*seed)+phase+seed*7),shift=sin(t*.824+phase+seed*4);
  hand+=((wave?1:0)-hand)*(1-Math.exp(-6.5*dt));
  interest+=(look-interest)*(1-Math.exp(-8*dt));attention+=(+conversation-attention)*(1-Math.exp(-5*dt));
  talking=conversation?talking+dt:0;
  // Accents separated by quiet closures instead of constant jaw movement.
  const accent=sin(talking*4.42+seed*.73);
  const speech=conversation&&talking<3.85?clamp((.5+.36*sin(t*17.4)+.18*sin(28.44*t+phase))*
     (.58+.42*accent)*min(1,talking*9,(3.85-talking)*6.4),0,1):0;
  gait=root.userData.pedestrianCycle10??(gait+dt*(3.1+stride*6.1+run*2.48));const step=sin(gait),pace=cos(gait);
  const resting=relax*(idle?0:1);
  const settle=resting*sin(.656*t+phase);
  // Hold a resting side for several breaths, then cross smoothly. The
  // shoulders counter the hip, rather than translating the whole body.
  const lean=resting*Math.tanh(2.6*sin(.491*t+seed*21.73));
  const rock=relax*.014*shift+stride*.018*pace+.007*settle;
  hip.position.y=swim?1.14+.044*breath:row||sit?.49:joints[0].y-.006+.0021*breath-(.027*step*step)*stride+.029*run;
  hip.position.x=idle?0:rock+.011*lean;
  hip.rotation.set(swim?1.143:0,swim?.12*breath:step*.098*stride,.019*pace*stride+.011*shift*relax);
  chest.rotation.set(swim?-.29:row?.14*breath:sit?-.104:.015+.051*stride+.076*run+.0085*breath,(row?.31*sin(t*3.8):-.171*step*stride)+.041*shift+.063*lean,.013*breath-.031*pace*stride+.027*lean);
  portrait.animate(t,interest,attention,hand,speech,breath,step,stride,swim,aim);
  if(role==='counterPool')person.morphTargetInfluences[4]=0;
  if(pilot)person.morphTargetInfluences[4]=sail?1:0;
  person.morphTargetInfluences[3]=row?1:hand>.3?0:sit?.339:.443+.039*breath+.301*run;
  for(let i=0;i<2;i++){
   let index=4+6*i,s=i?-1:1;
   const [arm,elbow,wrist,thigh,knee,foot]=bones.slice(index,index+6);
   let swing=max(0,-s*pace),a=s*step;
   const thighAngle=stride*(a*(.395+.14*run)-.043-.201*swing)*(female?.83:1);
   thigh.rotation.set(swim?s*.31*sin(6*t):row?-1.88:sit?-1.48:thighAngle,s*(sit?.009:.059),s*(sit?-.037:.018)-.028*shift*relax);
   knee.rotation.set(0,0,0);foot.rotation.set(0,0,0);
   knee.rotation.x=swim?.26:row?1.014:sit?1.49:.042+swing*stride*(.73+.36*run);
   foot.rotation.x=swim?.54:row?.165:sit?.049:-.037+stride*(.21*swing-.27*a);
   let k=(mode==='合影'&&red?!i:i)?hand:0;
   const gesture=(1-i)*attention*(.24+.42*speech+.105*accent);
   const hang=clamp(.158+(female?.044:.002)+(portrait.clearance-1)*.334,.145,.245);
   const reach=hang+.014*breath+.033*stride+(i&&(guide||ranger)?.063:0);
   let angle=swim?t*3.6+s*1.6:row?-1.21+.26*s*sin(t*3.82):sit?-.63:-a*(.329+.204*run)*stride+.137+.024*shift-.187*gesture+.029*s*breath+.054*s*lean;
   arm.rotation.set(angle*(1-k)-.38*k,s*(gesture*.33-.08),swim?.67*s:s*(reach*(1-k)+1.238*k+.184*gesture)+.012*settle*(1-k));
   elbow.rotation.set((row?-.66:swim?-.43:sit?-.79:-.315-.111*stride-.67*run-.021*shift-.052*s*settle-.116*max(0,s*lean)-.983*gesture)*(1-k)-.211*k,s*.043,s*(k*(1.43+.159*sin(9*t))+(row?.42:-.061)));
   wrist.rotation.set(-.03+gesture*.17,s*(.11+.88*k+gesture*.43),s*(.033*breath+.30*k*sin(t*9.8)+.1*gesture));
   if(sit&&!drive&&k<1){
     // Rest the forearms over the lap. The upper arm hangs below the
     // socket, while elbows turn the wrists inward toward each knee.
     const m=1-k;
     arm.rotation.x+=m*(-.066+.014*breath-arm.rotation.x);
     arm.rotation.z+=m*(s*.061-arm.rotation.z);
     elbow.rotation.x+=m*(-1.054+.022*shift-elbow.rotation.x);
     elbow.rotation.z+=m*(-s*.239-elbow.rotation.z);
     wrist.rotation.x-=m*.24;wrist.rotation.y-=m*s*.87
   }
  }
  portrait.restArms(t,idle?0:1,stride,run,hand,attention);
  if(drive){
    hip.position.y=.41;chest.rotation.set(.051+.018*breath,.013*shift,.013*breath);
    for(let i=0;i<2;i++){
     const [arm,elbow,wrist,thigh,knee,foot]=bones.slice(4+6*i,10+6*i),s=i?-1:1;
     thigh.rotation.set(-1.927,.035*s,.104*s);
     knee.rotation.x=1.048;foot.rotation.x=.25;
     arm.rotation.x=-1.12;elbow.rotation.x=-.682
    }
    person.morphTargetInfluences[3]=1
  }
  if(garments&&root.userData.skirt103!==false&&(row||drive)){
   // In a low cockpit the raised knees rotate the pelvis slightly
   // into the backrest. Counter-rotate the torso and thighs.
   const tuck=drive?.475:.422;
   hip.rotation.x-=tuck;chest.rotation.x+=tuck;
   bones[7].rotation.x+=tuck;bones[13].rotation.x+=tuck
  }
  if(leap){
   Leap104(bones,joints[0].y,vertical,boost,takeoff,shift,breath);
   person.morphTargetInfluences[3]=.156
  }else if(sport){
   const glide=clamp(speed/20,0,1);
   const crouch=sail?.68:kick?.209:.334+.063*glide+.055*breath;
   hip.position.y=joints[0].y-(sail?.041:surf?.117+.017*breath:.047);
   hip.rotation.set(sail?.071:kick?.012:surf?.026:.089,surf?-.176:.022*shift,0);
   chest.rotation.set(sail?.127:kick?.048+.129*glide:surf?.141:.18,surf?-.167:-.037,.017*breath);
   head.rotation.x-=.119;head.rotation.y-=surf?.32:0;
   for(let i=0;i<2;i++){
    let s=i?-1:1;
    const [arm,elbow,wrist,thigh,knee,foot]=bones.slice(4+6*i,10+6*i);
    const f=sail?.112+.054*s+.104*glide:kick?-.139+s*.224:-.376+s*.229;
    thigh.rotation.set(f,s*(surf?.216:kick?.051:.109),s*(surf?.195:.045));
    knee.rotation.x=crouch*(surf?1.72:1);
    foot.rotation.x=sail?.278:-f-knee.rotation.x;
    if(surf){
      arm.rotation.set(-.227+s*.305,-.064*s,s*(1.16+.155*shift));
      elbow.rotation.set(-.215,s*.06,s*.036)
    }
   }
   person.morphTargetInfluences[3]=sail?0:kick?1:.156
  }
  garments?.(t,sport?.636:stride);
 }
 // Analytic two-link reach. The two grip points use the actual animated
 // paddle matrix, including the oscillation of the hull.
 const B=new V(),C=new V(),D=new V(),axis=new V(0,-1,0),Q=new T.Quaternion();
 // Solve in the chain's parent space. A world-space unit vector divided
 // by the root scale loses shoulder width, torso depth and hip width.
 const inverseFrame=new T.Matrix4();
 function segmentGoal(bone,target,a,b,margin){
   bone.parent.updateWorldMatrix(true,false);
   inverseFrame.copy(bone.parent.matrixWorld).invert();
   D.copy(target).applyMatrix4(inverseFrame).sub(bone.position);
   const distance=D.length();
   if(distance<1e-7)D.set(0,-1,0);else D.divideScalar(distance);
   return clamp(distance,abs(a-b)+.001,a+b-margin)
 }
 function pole(v){
   v.transformDirection(root.matrixWorld).transformDirection(inverseFrame);
   v.addScaledVector(D,-v.dot(D));
   if(v.lengthSq()<1e-8)v.set(abs(D.x)<.7?1:0,0,abs(D.x)<.7?0:1).cross(D);
   return v.normalize()
 }
 function rowWith(paddle,offset=.334,one=-1,dy=0,dz=0,blend=1,jet=null){
   for(let i=0;i<2;i++){
    if(one!==-1&&i!==one)continue;
    const side=i?-1:1,j=4+i*6;
    const shoulder=bones[j],elbow=bones[j+1],wrist=bones[j+2];
    const a=elbow.position.length(),b=wrist.position.length()+.067;
    paddle.localToWorld(B.set(offset*side,dy,dz));
    if(blend<1){wrist.getWorldPosition(C);B.lerp(C,1.-blend)}
    const span=segmentGoal(shoulder,B,a,b,.002);
    const along=(a*a-b*b+span*span)/(2*span);
    if(jet===null)C.set(side*.71,-.88,-.27);
    else C.set(side*(.42+.67*jet),-1.+jet*.368,-.151+.066*jet);
    pole(C).multiplyScalar(sqrt(max(.0000001,a*a-along*along)));
    C.addScaledVector(D,along);D.multiplyScalar(span).sub(C);
    shoulder.quaternion.setFromUnitVectors(axis,C.normalize());
    D.normalize().applyQuaternion(Q.copy(shoulder.quaternion).invert());
    elbow.quaternion.setFromUnitVectors(axis,D);wrist.rotation.set(.016,side*.74,-.034*side)
   }
 }
 // Keep both shoe soles on the moulded deck during bank and pitch. Solve
 // against the frame after its animation so the wrists and soles agree.
 const hoof=new V(),legDir=new V(),rotRider=new T.Quaternion(),rotShoe=new T.Quaternion();
 function standOn(frame,isFoil){
  for(let i=0;i<2;i++){
   const s=i?-1:1,k=7+6*i,leg=bones[k],shin=bones[k+1],foot=bones[k+2];
   const a=shin.position.length(),b=foot.position.length();
   const targetX=isFoil?s*.048:s*.053, targetZ=isFoil?(i?.214:-.267):(i?.121:-.256);
   const sole=isFoil?(i?.217:.208):.205;
   frame.localToWorld(hoof.set(targetX,sole+joints[k+2].y*scale-.005,targetZ));
   const span=segmentGoal(leg,hoof,a,b,.001);
   const along=(a*a-b*b+span*span)/(2*span);
   legDir.set(s*(isFoil?.44:.234),0,1);
   pole(legDir).multiplyScalar(sqrt(max(.0000001,a*a-along*along)));
   C.copy(D).multiplyScalar(along).add(legDir);
   D.multiplyScalar(span).sub(C);
   leg.quaternion.setFromUnitVectors(B.copy(shin.position).normalize(),C.normalize());
   D.normalize().applyQuaternion(Q.copy(leg.quaternion).invert());
   shin.quaternion.setFromUnitVectors(B.copy(foot.position).normalize(),D);
   shin.getWorldQuaternion(Q).invert();
   frame.getWorldQuaternion(rotRider);
   rotShoe.setFromEuler(new T.Euler(isFoil?(i?-.047:.017):0,isFoil?(i?.513:.903):s*.027,isFoil?(i?.021:-.143):0,'YXZ'));
   foot.quaternion.copy(Q).multiply(rotRider).multiply(rotShoe)
  }
 }
 pose(0);
 // Vendors and close-range pedestrians may be created after the lighting pass.
 partial9.lantern?.lighting?.actor(root);
 function identify(id){
   // Recycled crowd slots never inherit a smile, raised hand or a
   // half-finished line of dialogue from the previous visitor.
   portrait.identify(id);
   last=-1;hand=interest=talking=attention=0
 }
 return {root,pose,scale,rowWith,standOn,type,appearance:portrait.change,identify,eyeHeight:asset.eyes[0][1]*scale,bones}
}

// Gameplay keeps the same player object, root transform and parent even
// when two room seats choose the same character. Keep the physical scale
// on that root for seat pans, linked hands, paddles and vehicle fixtures.
function playerSlot103(type){
 const root=new T.Group(),variants=new Map();
 const player={root};
 function select(model){
   if(model===player.type)return;
   if(player.type)variants.get(player.type).root.removeFromParent();
   if(!variants.has(model))variants.set(model,makeActor(model));
   const rig=variants.get(model);
   Object.assign(player,rig,{root,select,pedestrian10:null});
   root.name=rig.root.name;root.userData=rig.root.userData;
   root.scale.setScalar(rig.scale);rig.root.scale.setScalar(1);
   rig.root.traverse(m=>{if(m.isMesh&&(m.material.name||m.name.includes('hairMesh')))m.layers.enable(4)});
   root.add(rig.root)
 }
 select(type);return player
}
