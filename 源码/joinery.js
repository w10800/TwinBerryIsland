// Structural details shared by the main hall, stilt villas and jetties.
const joinery=(()=>{
 const ebony='#523521',teakLight='#af7844',oiled='#764528',band='#9c7740';
 const beamGeometry=new T.BoxGeometry(1,1,1,3,3,3);
 const axes=beamGeometry.attributes.position;
 // The vertex shader applies the radius in world units, independent of the
 // length of each piece. Opposing ends meet on the same cylindrical bevel.
 const beam=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:28,specular:0x30281e});
 beam.name='Teak · structural';
 beam.customProgramCacheKey=()=>'timber-v6-spliced';
 beam.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{stain:{value:islandTextures.wood},openPore:{value:islandTextures.woodN},flecks:{value:lut}});
  const vary='varying vec2 timberUV; varying float weathering;varying vec3 spotTimber;\n';
  s.vertexShader=vary+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   float radius=min(.012,min(min(dims.x,dims.y),dims.z)*.104);
   vec3 signs=sign(position);
   vec3 cornerN=normalize(signs*step(.37,abs(position)));
   objectNormal=normalize(cornerN*dims);`).replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed=(signs*(.5*dims-radius)+radius*cornerN)/dims;
   vec3 scaled=transformed*dims;
   vec3 dir=abs(normal);
   vec2 local=dir.y>.6?scaled.xz:dir.z>.6?scaled.xy:scaled.zy;
   vec2 sizes=dir.y>.6?dims.xz:dir.z>.6?dims.xy:dims.zy;
   timberUV=(sizes.x>sizes.y?local.yx:local)*vec2(1.09,.297)+fract(instanceMatrix[3].xz*.1563);
   weathering=fract(sin(dot(instanceMatrix[3].xz,vec2(1.39,8.13)))*359.732);
   spotTimber=(instanceMatrix*vec4(transformed,1.)).xyz;`);
  s.fragmentShader=vary+'uniform sampler2D stain,openPore,flecks;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 stainA=texture2D(stain,timberUV).rgb;
   vec3 noiseT=texture2D(flecks,timberUV*vec2(3.1,1.34)).rgb;
   vec3 grade=texture2D(openPore,timberUV).rgb;
   float oil=clamp(.53+stainA.r*5.48+stainA.g*4.12+.21*(noiseT.y-.46),.41,1.57);
   float join=1.-smoothstep(.0,.42,abs(spotTimber.y-2.02));
   diffuseColor.rgb*=oil*vec3(.989,.96,.941)*(.889+.207*weathering)*(1.-.19*join);
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+vec3(grade.xy-.5,0.)*.45);
    specularStrength=.25+.33*noiseT.r;`)
 };
 function member(x,y,z,w,h,d,c,turn=0){
  put(beamGeometry,c,[x,y,z],[w,h,d],turn?new T.Quaternion().setFromAxisAngle(Y,turn*rad):null,beam)
 }
 function timber(a,b,w,d,c){
  const u=new V(...a),v=new V(...b),dir=v.clone().sub(u);
  const n=dir.length();if(n<.012)return;
  const pole=dir.clone().normalize();
  let sx=new V(-pole.z,0,pole.x);
  if(sx.lengthSq()<.001)sx.set(1,0,0);
  sx.normalize();
  const m=new T.Matrix4().makeBasis(sx,pole,new V().crossVectors(sx,pole));
  put(beamGeometry,c,u.lerp(v,.5).toArray(),[w,n,d],new T.Quaternion().setFromRotationMatrix(m),beam)
 }
 function capital(x,z,y,top,facing=1,both=true){
  let {cube,cord}=furnishings;
  cube(x,y+.073,z,.379,.14,.38,'#ad906e',.011,17);
  cube(x,y+.242,z,.31,.208,.313,'#c5ac87',.013,17);
  cube(x,y+.371,z,.33,.037,.333,'#4e3623',.008);
  cube(x,y+.409,z,.286,.043,.287,band,.008,13);
  const head=top-.493;
  cube(x,head-.19,z,.278,.202,.31,'#66402a',.016);
  cube(x,head-.106,z,.345,.042,.356,teakLight,.006);
  cube(x,head-.049,z,.61,.083,.285,ebony,.012);
  cube(x,head+.019,z,.833,.083,.311,'#815335',.014);
  // Mortise peg and bracket at the underside of the tie beam.
  for(let k of [-1,1]){
   if(!both&&k*facing<0)continue;
   timber([x+k*.068,head-.697,z],[x+k*.761,head-.042,z],.098,.136,'#71462b');
   for(let dy of [.676,.548]){
    const a=[x+.035*k,head-dy,z+.101*facing];
    cord(0,0,0,[a,[a[0],a[1],a[2]+facing*.049]],.018,band,13,0,0,0,6)
   }
  }
 }
 function spanRoof(x,y,z,w,d,h){
   const v=d*.5,run=max(0,(w-d)*.5);
   member(x,y+h-.215,z,max(.35,2*run+.37),.246,.234,ebony);
   for(let k of [-1,1]){
    member(x,y-.153,z+k*(v-.144),w-.12,.27,.222,ebony);
    member(x+k*(w*.5-.143),y-.155,z,.222,.26,d-.17,ebony);
    for(let side of [-1,1]){
     timber([x+k*(w*.5-.13),y-.153,z+side*(v-.109)],[x+k*run,y+h-.131,z],.191,.204,oiled)
    }
   }
   const joints=Math.ceil(w/.963),pitch=h/v;
   for(let i=1;i<joints;i++){
    const u=x-w*.5+i*w/joints,len=min(v,w*.5-abs(x-u));
    for(let k of [-1,1])timber([u,y-.109,z+k*v],[u,y-.109+len*pitch,z+k*(v-len)],.091,.157,i%3===0?'#824b2b':'#91613a')
   }
   for(let i=1;i<Math.ceil(d/.96);i++){
    const v1=-v+i*d/Math.ceil(d/.96),len=v-abs(v1);
    for(let k of [-1,1])timber([x+k*w*.5,y-.105,z+v1],[x+k*(w*.5-len),y+pitch*len-.112,z+v1],.095,.151,oiled)
   }
   let count=max(2,Math.ceil(w/5.54));
   for(let i=1;i<count;i++){
    const tx=x-w*.5+i*w/count;
    const rise=max(.27,min(v,w*.5-abs(tx-x))*h/v);
    member(tx,y-.29,z,.176,.236,d-.76,ebony);
    member(tx,y+.5*rise-.219,z,.154,rise+.026,.168,oiled);
    for(let k of [-1,1]){
     timber([tx,y-.22,z+k*min(v*.42,rise*.712)],[tx,y+rise*.68-.25,z],.122,.137,'#845131');
     member(tx,y-.388,z+k*(v-1.48),.26,.083,.706,'#a77b51')
    }
   }
 }
 function stiltDeck(x,z,y,w,d){
  const sw=w-1.07,sd=d-1.04,nx=Math.max(1,Math.round(sw/3.76)),nz=Math.max(1,Math.round(sd/3.7));
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   const tx=x-sw*.5+i*sw/nx,tz=z-sd*.5+j*sd/nz;
   bar([tx,-.23,tz],[tx,y-.336,tz],.171,'#694a34');
   if(i&&j&&i<nx&&j<nz)continue;
   for(let [a,b,r,c] of [[y-.63,y-.33,.215,'#7e5f44'],[.149,.183,.186,'#5e6251'],[.19,.505,.175,'#72634b'],[-.15,.185,.179,'#4c5436']])bar([tx,a,tz],[tx,b,tz],r,c);
   for(let k of [-1,1]){
    if(j===0||j===nz){
     if(i===0&&k<0||i===nx&&k>0)continue;
     timber([tx,.626,tz],[tx+.971*k,y-.37,tz],.114,.138,'#886343');
    }else if(i===0||i===nx)timber([tx,.678,tz],[tx,y-.37,tz+.966*k],.105,.137,'#735037')
   }
  }
  member(x,y-.356,z+sd*.5,sw+.861,.247,.26,'#523624');
  for(let i=0;i<=nx;i++)member(x-sw*.5+i*sw/nx,y-.32,z,.234,.181,d-.41,'#5d402a');
  member(x,y-.162,z+d*.5+.025,w,.153,.052,'#996744');
  for(let k of [-1,1])member(x+k*(w*.5+.025),y-.161,z,.054,.16,d,'#996744')
 }
 function coping(x,z,y,w,d){
  const {cube,cord}=furnishings;
  for(let side of [-1,1]){
   let n=Math.round((w+.52)/.768),l=(w+.52)/n;
   for(let i=0;i<n;i++){
    const c=color('#efe3c8',.85+.121*sin(i*94+z));
    cube(x-w*.5-.26+l*(i+.5),y+.167,z+side*(d*.5+.13),l-.003,.093,.257,c,.009,17)
   }
   n=Math.round(d/.768);l=d/n;
   for(let i=0;i<n;i++)cube(x+side*(w*.5+.13),y+.167,z-d*.5+l*(i+.5),.256,.093,l-.003,color('#ebddc3',.93+.08*sin(i*15.11)),.009,17)
  }
  for(let i of [-1,1]){
   const xx=x+w/2-1+i*.291;
   const path=[[xx,y+.156,z-d/2-.127],[xx,y+.493,z-d/2-.127]];
   for(let j=0;j<=12;j++)path.push([xx,y+.493+.212*sin(j*PI/12),z-d/2+.094-.222*cos(j*PI/12)]);
   path.push([xx,y+.128,z-d/2+.316]);
   cord(0,0,0,path,.026,'#ced5d1',13,0,0,0,10);
   furnishings.lathe(xx,y+.199,z-d/2-.127,[[.064,.0],[.059,.032],[.028,.047]],'#b7bdc0',13,20)
  }
 }
 return {member,timber,capital,beamGeometry,beam,spanRoof,stiltDeck,coping}
})();
