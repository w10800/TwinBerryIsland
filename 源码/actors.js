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
 const skin=new T.MeshPhongMaterial({map:makeup[asset.skin],color:coach?0xfff6e9:ranger?0xd8c1b2:host?0xfff9fa:0xfff2ee,shininess:28,specular:0x292022});
 skin.defines={PORTRAIT_9:1};
 skin.name='Peach fuzz';skin.customProgramCacheKey=()=>'human-skin';
 skin.onBeforeCompile=s=>{

  Object.assign(s.uniforms,{grainBody:{value:lut},hatBody:{value:+hat},toneBody:{value:coach?1.45:1.},clockBody:nightMix,beardTone:{value:ranger?.617:coach?.39:0}});
  s.vertexShader='varying vec3 restBody;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n restBody=position;');
  s.fragmentShader='varying vec3 restBody;uniform sampler2D grainBody;uniform float clockBody,hatBody,toneBody,beardTone;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 grain=texture2D(grainBody,vMapUv*11.).rgb;
   float face=smoothstep(1.48,1.61,restBody.y);
   float cheek=exp(-pow(abs(abs(restBody.x)-.043)/.020,2.)-pow(abs(restBody.y-1.584)/.021,2.))*smoothstep(.06,.11,restBody.z);
   float shadeUnder=.66+.34*smoothstep(1.424,1.543,restBody.y);
   float shadeAbove=1.-hatBody*.22*smoothstep(1.559,1.692,restBody.y);
   vec2 underEye=(vec2(abs(restBody.x),restBody.y)-vec2(.031,1.606))*vec2(51.,93.);
   float occluded=exp(-dot(underEye,underEye))*.142*smoothstep(.036,.102,restBody.z);
   diffuseColor.rgb*=1.-occluded*vec3(.77,.94,1.05);
   diffuseColor.rgb*=mix(1.,shadeUnder,smoothstep(1.32,1.434,restBody.y))*toneBody*shadeAbove;
   diffuseColor.rgb*=vec3(1.054,1.028,1.057)*(.97+.056*grain.b);
   diffuseColor.rgb*=1.+cheek*vec3(.128,-.078,-.083);
   float beardArea=smoothstep(1.481,1.514,restBody.y)*(1.-smoothstep(1.528,1.572,restBody.y-.029*abs(restBody.x)/.09))*smoothstep(.067,.120,restBody.z);
   float mouthDist=length((restBody.xy-vec2(0.,1.54))*vec2(1.,2.17));
   float stubble=beardArea*smoothstep(.018,.031,mouthDist)*beardTone;
   diffuseColor.rgb*=1.-vec3(.43,.365,.28)*stubble*(.81+grain.g*.61);
   float lip=(1.-smoothstep(.016,.026,mouthDist))*smoothstep(.089,.113,restBody.z);
   diffuseColor.rgb*=1.+vec3(.051,-.096,-.093)*lip;
   // Warm scattered light follows cheek and ear tissue without bleaching the
   // lips. Keep the recessed oral cavity dark at idle and during speech.
   float zEye=restBody.z-smoothstep(1.525,1.552,restBody.y)*.002;
   float innerLip=smoothstep(.0,.007,mouthDist)*(1.-smoothstep(.014,.024,mouthDist));
   diffuseColor.rgb*=1.-innerLip*.23*step(.092,zEye);

  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+(.035+.028*face)*(grain-.5));
   specularStrength=.34+.42*grain.r;
  `).replace('#include <opaque_fragment>',`
   float rim=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),2.35);
   vec3 tintSkin=diffuseColor.rgb*vec3(1.066,.967,.958);
   vec3 softSkin=tintSkin*(.91-.53*clockBody);
   float lowerFace=smoothstep(1.51,1.566,restBody.y)*(1.-smoothstep(1.57,1.625,restBody.y));
   outgoingLight=mix(outgoingLight,softSkin,.19+.079*face);
   outgoingLight*=1.-.049*lowerFace;
   outgoingLight+=.014*grain.r*face*vec3(1.,.68,.39);
   outgoingLight+=rim*(.18*tintSkin+vec3(.021,.009,.005))*(1.-.63*clockBody);
   #include <opaque_fragment>`)
 };
 function dress(g,m,label){
   const model=new T.SkinnedMesh(g,m);
   model.name=type+' · '+label;model.bind(skeleton,new T.Matrix4());
   model.receiveShadow=true;model.frustumCulled=false;
   root.add(model);return model
 }
 const shell=actorGeometry(asset.human);
 // Blend in the finger curl around the shaft without affecting the open wave.
 if(!shell.morphAttributes.position.some(t=>t.name==='grasp')){
 const rest=shell.attributes.position,indices=shell.attributes.skinIndex,grip=new T.BufferAttribute(new Float32Array(rest.count*3),3);
 for(let i=0;i<rest.count;i++){
  const k=indices.getX(i);if(k!==6&&k!==12)continue;
  const side=k===6?1:-1;
  const t=clamp((joints[k].y-rest.getY(i)-.072)/.084,0,1);
  const bend=sin(t*2.3);
  grip.setXYZ(i,-side*.026*bend,.058*pow(t,1.673),.017*(joints[k].z-rest.getZ(i))*t)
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
 const person=dress(shell,skin,'skin'),expressions=[person],eyes=[];
 const attach=(g,m,bone,pivot,label)=>{
  const o=new T.Mesh(g,m);o.position.copy(pivot).multiplyScalar(-1);o.name=type+' · '+label;
  o.receiveShadow=true;bone.add(o);return o
 };
 // The pinpoints in the cornea are fixed to the direction of the skylight.
 const eyeMat=new T.MeshPhongMaterial({color:coach?0xb89684:ranger?0xd9c4b2:0xe5cfc5,map:makeup.eye,alphaTest:.34,side:T.DoubleSide,specular:0x493c36,shininess:90});
 eyeMat.defines={PORTRAIT_9:1};
 eyeMat.customProgramCacheKey=()=>'corneal-reflection';
 eyeMat.onBeforeCompile=s=>{

  s.uniforms.eyeNight=nightMix;
  s.fragmentShader='uniform float eyeNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 lightInEye=reflect(-normalize(vViewPosition),normal);
   float point=max(0.,dot(lightInEye,normalize(vec3(-.18,.378,.926))));
   vec3 toward=normalize(vViewPosition);
   float rim=max(0.,dot(normal,toward));
   float sheen=pow(1.-rim,3.);
   outgoingLight+=vec3(.081,.071,.063)*sheen;
   float catchlight=pow(point,226.)*.947+pow(point,27.)*.077;
   outgoingLight+=diffuseColor.rgb*.286+vec3(catchlight)*(.94-eyeNight*.62);
   #include <opaque_fragment>`)
 };
 for(let i=0;i<2;i++){
  const eye=new T.Group(),pos=new V(...asset.eyes[i]);
  head.add(eye);eye.position.copy(pos).sub(joints[3]);eyes.push(eye);
  attach(actorGeometry(asset['iris'+i]),eyeMat,eye,pos,'iris')
 }
 const tintHair=({ponytail01:0x845d41,bob02:0x654734,short01:0xe1b99a,short04:0xd0a68e,braid01:0xfff0df})[asset.hair];
 for(let [key,map] of [['hairMesh',asset.hair],['lash','lash'],['browMesh',asset.brow]]){
   const hair=key==='hairMesh',m=new T.MeshPhongMaterial({map:makeup[map],side:T.DoubleSide,
    color:hair?tintHair:0x896956,specular:hair?0x222019:0x080604,shininess:hair?29:14,
    transparent:!hair,opacity:hair?1:key==='lash'?(female?.573:.469):blue?.759:.856,alphaTest:hair?.263:.016,depthWrite:hair});
   if(key==='browMesh'&&blue){
     // Relax the inner eyebrow on the short-haired avatar.
     m.customProgramCacheKey=()=>'brow-relax9';
     m.onBeforeCompile=q=>{
       q.vertexShader=q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y+=.00363*(1.-smoothstep(.016,.042,abs(position.x)))-.00045;')
     }
   }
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
   const o=attach(actorGeometry(asset[key]),m,head,joints[3],key);
   if(!hair)expressions.push(o)
 }
 const garments=tailor({root,joints,bones,dress,guide,host,ranger,coach,red,blue,female,straw,shirt,accent,shorts,phase,type});
 root.scale.setScalar(scale);
 let gait=phase,last=-1,hand=0,interest=0,talking=0,attention=0;
 function pose(t,speed=0,wave=false,mode='',look=0,conversation=false,vertical=0){
  let dt=last<0?.016:clamp(t-last,0,.13);last=t;
  const sail=mode==='飞行翼',kick=mode==='电动滑板车',surf=mode==='电动冲浪板',leap=mode==='跳跃',sport=sail||kick||surf||leap;
  const drive=mode==='滑车',swim=mode==='游泳',row=mode==='划艇',sit=drive||mode==='合影'||mode==='休息'||mode==='泡汤',idle=swim||row||sit||sport;
  const run=idle?0:clamp((speed-3.6)*.312,0,1),stride=idle?0:clamp(speed**.63*.633,0,1);
  const relax=1-stride,breath=sin(t*1.696+phase),shift=sin(t*.967+phase);
  hand+=((wave?1:0)-hand)*(1-Math.exp(-6.5*dt));
  interest+=(look-interest)*(1-Math.exp(-8*dt));attention+=(+conversation-attention)*(1-Math.exp(-5*dt));
  talking=conversation?talking+dt:0;
  const speech=conversation&&talking<3.85?(.51+.31*sin(t*17.4)+.19*sin(28.44*t+phase))*(.65+.35*sin(3.3*t)):0;
  gait=root.userData.pedestrianCycle10??(gait+dt*(3.1+stride*6.1+run*2.48));const step=sin(gait),pace=cos(gait);
  const resting=relax*(idle?0:1);
  const settle=resting*sin(.656*t+phase);
  const rock=relax*.014*shift+stride*.018*pace+.007*settle;
  hip.position.y=swim?1.14+.044*breath:row||sit?.49:joints[0].y-.006+.0021*breath-(.027*step*step)*stride+.029*run;
  hip.position.x=idle?0:rock;
  hip.rotation.set(swim?1.143:0,swim?.12*breath:step*.098*stride,.019*pace*stride+.011*shift*relax);
  chest.rotation.set(swim?-.29:row?.14*breath:sit?-.104:.015+.051*stride+.076*run+.0085*breath,(row?.31*sin(t*3.8):-.171*step*stride)+.045*shift,.014*breath-.031*pace*stride);
  const headYaw=(.057*sin(1.13*t+phase)+.04*step*stride)*(1.-.77*attention);
  const nod=.014*breath+.007*shift+.043*speech+.034*sin(4*t)*attention;
  neck.rotation.set(interest*.32+nod*.5,headYaw*.48,.012*shift);
  head.rotation.set((swim?-.72:0)+nod*.5+interest*.68-.025,headYaw*.52-chest.rotation.y*.76,.018*shift-.073*hand);
  let closed=Math.exp(-1*(((t+phase+.19)%4.07-1.05)/.071)**2);
  closed+=.99*Math.exp(-1*(((t*.91+phase+1.04)%5.73-2.30)/.067)**2);
  for(let o of expressions){
   const w=o.morphTargetInfluences;w[0]=min(1,closed);
   w[1]=.211+.063*shift+.154*attention+.166*hand;
   w[2]=speech*.414
  }
  if(pilot)person.morphTargetInfluences[4]=sail?1:0;
  person.morphTargetInfluences[3]=row?1:hand>.3?0:.19;
  for(let [i,o] of eyes.entries())o.rotation.set((female?.021:.047)+.018*sin(t*2.61)+interest*.115,-headYaw*.43+.039*sin(t*.91+phase)+.014*sin(t*5.4)+.012*(i?1:-1),0);
  for(let i=0;i<2;i++){
   let index=4+6*i,s=i?-1:1;
   const [arm,elbow,wrist,thigh,knee,foot]=bones.slice(index,index+6);
   let swing=max(0,-s*pace),a=s*step;
   const thighAngle=stride*(a*(.395+.14*run)-.043-.201*swing)*(female?.83:1);
   thigh.rotation.set(swim?s*.31*sin(6*t):row?-1.88:sit?-1.48:thighAngle,s*.059,s*(sit?.17:.018)-.028*shift*relax);
   knee.rotation.set(0,0,0);foot.rotation.set(0,0,0);
   knee.rotation.x=swim?.26:row?1.014:sit?1.49:.042+swing*stride*(.73+.36*run);
   foot.rotation.x=swim?.54:row?.165:sit?.049:-.037+stride*(.21*swing-.27*a);
   let k=(mode==='合影'&&red?!i:i)?hand:0;
   const gesture=(1-i)*attention*(.4+.53*speech);
   let angle=swim?t*3.6+s*1.6:row?-1.21+.26*s*sin(t*3.82):sit?-.63:-a*(.37+.17*run)*stride+.112+.026*shift-.157*gesture;
   arm.rotation.set(angle*(1-k)-.38*k,s*(gesture*.33-.08),swim?.67*s:s*(.124+.021*breath+.081*stride+1.11*k+.184*gesture)+.021*settle*(1-k));
   elbow.rotation.set((row?-.66:swim?-.43:sit?-.79:-.268-.12*stride-.67*run-.029*shift-.093*s*settle-.983*gesture)*(1-k)-.211*k,s*.043,s*(k*(1.43+.159*sin(9*t))+(row?.42:-.061)));
   wrist.rotation.set(-.03+gesture*.17,s*(.11+.88*k+gesture*.43),s*(.033*breath+.30*k*sin(t*9.8)+.1*gesture));
  }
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
  if(sport){
   const glide=clamp(speed/20,0,1),hang=clamp(.5-vertical/16,0,1);
   const crouch=leap?.49+.26*sin(hang*PI):sail?.68:kick?.209:.334+.063*glide+.055*breath;
   hip.position.y=joints[0].y-(sail?.041:leap?.031:surf?.117+.017*breath:.047);
   hip.rotation.set(sail?.071:kick?.012:surf?.026:.089,surf?-.176:.022*shift,0);
   chest.rotation.set(sail?.127:kick?.048+.129*glide:surf?.141:.18,surf?-.167:-.037,.017*breath);
   head.rotation.x-=.119;head.rotation.y-=surf?.32:0;
   for(let i=0;i<2;i++){
    let s=i?-1:1;
    const [arm,elbow,wrist,thigh,knee,foot]=bones.slice(4+6*i,10+6*i);
    const f=leap?-.428+s*.434+.187*hang:sail?.112+.054*s+.104*glide:kick?-.139+s*.224:-.376+s*.229;
    thigh.rotation.set(f,s*(surf?.216:kick?.051:.109),s*(surf?.195:leap?.096:.045));
    knee.rotation.x=crouch*(leap?(i?1.194:.835):surf?1.72:1);
    foot.rotation.x=leap||sail?.278:-f-knee.rotation.x;
    if(leap||surf){
      arm.rotation.set(leap?-.237-s*.53:-.227+s*.305,-.064*s,s*(leap?.76+.32*sin(hang*PI):1.16+.155*shift));
      elbow.rotation.set(leap?-.614:-.215,s*.06,s*.036)
    }
   }
   person.morphTargetInfluences[3]=sail?0:kick?1:.156
  }
  garments?.(t,leap?.633:sail?-.22:kick?.288:surf?.531:step*stride,sport?.636:stride,row||sit,swim);
 }
 // Analytic two-link reach. The two grip points use the actual animated
 // paddle matrix, including the oscillation of the hull.
 const A=new V(),B=new V(),C=new V(),D=new V(),axis=new V(0,-1,0),Q=new T.Quaternion();
 function rowWith(paddle,offset=.334,one=-1,dy=0,dz=0,blend=1,jet=null){
   for(let i=0;i<2;i++){
    if(one!==-1&&i!==one)continue;
    const side=i?-1:1,j=4+i*6;
    const shoulder=bones[j],elbow=bones[j+1],wrist=bones[j+2];
    const a=elbow.position.length(),b=wrist.position.length()+.067;
    shoulder.getWorldPosition(A);
    paddle.localToWorld(B.set(offset*side,dy,dz));
    if(blend<1){wrist.getWorldPosition(C);B.lerp(C,1.-blend)}
    D.subVectors(B,A);
    const span=clamp(D.length()/scale,abs(a-b)+.001,a+b-.002);
    D.normalize();
    const along=(a*a-b*b+span*span)/(2*span);
    if(jet===null)C.set(side*.71,-.88,-.27);
    else C.set(side*(.42+.67*jet),-1.+jet*.368,-.151+.066*jet);
    C.applyQuaternion(root.quaternion);C.addScaledVector(D,-C.dot(D)).normalize().multiplyScalar(sqrt(max(.0000001,a*a-along*along)));
    C.addScaledVector(D,along);D.multiplyScalar(span).sub(C);
    shoulder.parent.getWorldQuaternion(Q).invert();C.normalize().applyQuaternion(Q);
    shoulder.quaternion.setFromUnitVectors(axis,C);
    shoulder.getWorldQuaternion(Q).invert();D.normalize().applyQuaternion(Q);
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
   leg.getWorldPosition(A);D.subVectors(hoof,A);
   const span=clamp(D.length()/scale,abs(a-b)+.002,a+b-.001);
   D.normalize();
   const along=(a*a-b*b+span*span)/(2*span);
   legDir.set(s*(isFoil?.44:.234),0,1).applyQuaternion(root.quaternion);
   legDir.addScaledVector(D,-legDir.dot(D)).normalize().multiplyScalar(sqrt(max(.0000001,a*a-along*along)));
   C.copy(D).multiplyScalar(along).add(legDir);
   D.multiplyScalar(span).sub(C);
   leg.parent.getWorldQuaternion(Q).invert();C.normalize().applyQuaternion(Q);
   leg.quaternion.setFromUnitVectors(B.copy(shin.position).normalize(),C);
   leg.getWorldQuaternion(Q).invert();D.normalize().applyQuaternion(Q);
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
 return {root,pose,scale,rowWith,standOn,eyeHeight:asset.eyes[0][1]*scale,bones}
}
