// 榕荫里 · Blueberry Island. Metres, +Z towards the beach. Installed before physics.
const Quarters9=(()=>{
 const {model,group,plain,brushed,ipe,oak,travertine,softGlass,shadedGlass,hash,visibility,plaque}=R8;
 const ground=1.622, lane=1.68, paving=1.706, ivory=0xf3ead6, teak=0x995939, brass=0xc99556, iron=0x253f41;
 const root=group('蓝莓岛 · 榕荫里'),flora=landscapeGroup('榕荫里 · 绿荫');
 const key=(x,z)=>hash(Math.round(x*13),Math.round(z*17));
 const lamp=R8.phong('榕荫里 · 琥珀灯罩',0xffffff,48,0x987449,{vertexColors:true,emissive:0xffb460});
 const light=0xffe8ba,glowSpots=[],groundSpots=[];
 function glow(x,y,z){glowSpots.push(new V(x,y,z));Skyline9.lamp(x,y,z,.67,.095,.934)}
 // The original dusk uniform drives both interior lamps and occupied flats.
 // Facade quads use their own UVs so curtains and joinery survive setbacks.
 const windows=R8.phong('榕荫里 · 烟青窗',0xffffff,93,0x597679,{vertexColors:true});
 windows.userData.islandLight=true;
 windows.customProgramCacheKey=()=>'hood-windows-9';
 windows.onBeforeCompile=sh=>{
   sh.uniforms.hoodDusk=nightMix;
   sh.vertexShader='varying vec2 hoodPane;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhoodPane=uv;');
   sh.fragmentShader='varying vec2 hoodPane;uniform float hoodDusk;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 st=hoodPane, ed=min(st,1.-st);
    float h=vColor.r, bays=h>.35?3.:2.;
    float opening=.08+.18*h;
    float pleats=(.62+.2*cos(st.x*119.+h))*(1.-smoothstep(opening-.024,opening,ed.x));
    float pane=smoothstep(0.,.015,ed.x)*smoothstep(.005,.037,ed.y)*smoothstep(.012,.029,abs(fract(st.x*bays+.5)-.5));
    float z=normalize(vViewPosition).y;
    float sky=smoothstep(.08,.87,st.y*.66+.36*z+.24*h);
    float lit=smoothstep(.36,.45,h)*hoodDusk;
    vec3 dark=vec3(.018,.042,.048);
    vec3 tint=mix(vec3(.024,.082,.091),vec3(.26,.44,.51),sky)+pleats*vec3(.269,.212,.145);
    float nearPane=1.-smoothstep(29.,85.,length(vViewPosition));
    if(nearPane>.001){
      vec3 ray=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      float k=st.x+.17*(ray.x+ray.z);
      float height=.4+.062*sin(k*14.+h*7.)+.024*cos(39.*k+11.*h)+.014*sin(k*81.);
      float leafLine=1.-smoothstep(height-.04,height+.018,st.y+.16*ray.y);
      float louvers=.91+.09*cos(95.*st.y);
      float valance=.71+.29*smoothstep(.01,.13,ed.y);
      tint*=mix(1.,valance*mix(1.,louvers,pleats)+.08*ray.x,nearPane);
      tint=mix(tint,vec3(.046,.104,.083),.41*leafLine*nearPane);
      tint+=vec3(.079,.091,.092)*nearPane*smoothstep(.52,.96,abs(ray.x*ray.z)*2.)*sky;
    }
    diffuseColor.rgb=mix(dark,tint,pane);
    totalEmissiveRadiance+=pane*(tint*.14+lit*vec3(1.,.496,.184)*(.43+pleats+.2*st.y));
   `)
 };
 // A single shell for silhouettes. Smaller batches share the same spatial
 // cells across neighbouring residences, and disappear by distance band.
 const mass=model(group('天际线',root)),surface=model(group('巷路与地坪',root),false),cells=new Map();
 function local(x,z,close=false){
  let size=close?71:124,ix=Math.floor((x-480)/size),iz=Math.floor((-232-z)/size),id=[size,ix,iz].join('/');
  let b=cells.get(id);
  if(!b){
   const g=group(close?'门庭小景':'阳台与行道树',root);
   visibility(g,480+(ix+.5)*size,7,-232-(iz+.5)*size,close?95:173);
   b=model(g,!close);cells.set(id,b)
  }
  return b
 }
 // One shared pose description per seat. Keep networking optional, and
 // always use V8's existing two avatars and the session's normal exit path.
 const resting=[];
 function restSpot(X,H,Z,{x,z,label,eye,yaw,pitch=-.08,lying=false,r=1.7,portrait=null,rise=.119}){
   const bodyYaw=Math.round(yaw*2/PI)*PI*.5;
   const index=resting.length;
   function pose(actor,t,px,pz){
     const o=actor.root;
     o.visible=true;
     if(lying){
       // Face up, shoulders on the pillow and shoes towards the toe of the bed.
       actor.pose(t,0,false,'',.035);
       o.rotation.set(-PI*.5,0,0,'YXZ');
       o.position.set(px,H+1.012,pz+1.51*actor.scale);
       actor.bones[1].rotation.x=.216;actor.bones[3].rotation.x=.167
     }else{
       actor.pose(t,0,false,'休息');
       for(let i of [4,10]){
        actor.bones[i].rotation.x=-.25;
        actor.bones[i+1].rotation.x=-.69;
        actor.bones[i+3].rotation.x=-1.59
       }
       o.position.set(px,H+rise,pz);o.rotation.set(0,PI-bodyYaw,0,'YXZ')
     }
   }
   resting.push({pose,x:X+eye[0],z:Z+eye[2]});
   const act=R8.action(X+x,H,Z+z,r,label,()=>{
    const offset=state.seat?.447:-.447;
    const cx=X+eye[0]+offset*cos(bodyYaw),cz=Z+eye[2]+offset*sin(bodyYaw);
    const actor=partnerModels[state.seat];
    let external=false;
    const s={kind:'hoodRest',title:label,pad:true,
     buttons:[['KeyE','起身',()=>Trips.leave(),'main'],['KeyC',()=>external?'回到眼前':'看合影',()=>{external=!external;optics.reset()}],['Space','拍照',()=>Trips.snapshot(label)]]};
    s.tick=(dt,j)=>{
     const f=R8.smooth(0,.48,s.t),p=s.origin;
     s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-1.12,1.12);
     P.x=R8.lerp(p.x,cx,f);P.z=R8.lerp(p.z,cz,f);
     P.y=R8.lerp(p.y,H,f);P.yaw=p.yaw+shortAngle(yaw-p.yaw)*f+s.pan;
     P.pitch=R8.lerp(p.pitch,pitch,f)+s.tilt;
     Trips.status(lying?'靠着软枕':'坐下小憩',external?'空格拍照　·　C 切换视角':'拖动环顾　·　E 起身')
    };
    const photo=portrait?new V(X+portrait[0],H+portrait[1],Z+portrait[2]):
     new V(X+eye[0]+2.11*sin(bodyYaw)+1.64*cos(bodyYaw),H+1.67,Z+eye[2]-2.11*cos(bodyYaw)+1.64*sin(bodyYaw));
    const target=new V(X+eye[0],H+(lying?1.04:.9),Z+eye[2]+(lying?.67:0));
    s.lens=()=>{
     if(external)Trips.gaze(photo,target,54);
     else Trips.camera(P.x,P.y+R8.lerp(1.63,eye[1],R8.smooth(0,.48,s.t))+.006*sin(s.t*1.72),P.z,P.yaw,P.pitch,65)
    };
    s.cast=t=>{if(external)pose(actor,t,cx,cz)};
    s.free=()=>{actor.root.visible=false;actor.root.rotation.set(0,0,0)};
    s.net=()=>({room:index,ready:+(s.t>.47),done:1});
    Trips.begin(s)
   },()=>abs(P.y-H)<.4);
   return act
 }
 Trips.handlers.push(t=>{
   const peer=Trips.peer(),p=state.peer;
   if(peer?.kind!=='hoodRest'||!peer.ready||!p)return;
   const seat=resting[peer.room],actor=partnerModels[1-state.seat];
   if(seat&&actor.root.visible&&hypot(p.x-seat.x,p.z-seat.z)<1.5)seat.pose(actor,t,p.x,p.z)
 });
 // Small, local light maps. Occlusion follows real furniture footprints,
 // and the green channel stores the falloff of ceiling and bedside lamps.
 // Only room-local material copies sample them. No global lights are added.
 function roomLight(parts,boxes,home){
  const N=160,pixels=new Uint8Array(N*N*4);
  function stamp(x,z,w,d,r,channel){
   const x1=max(0,Math.floor((x-w*.5-r+10)*8)),x2=min(N,Math.ceil((x+w*.5+r+10)*8));
   const z1=max(0,Math.floor((z-d*.5-r+10)*8)),z2=min(N,Math.ceil((z+d*.5+r+10)*8));
   for(let j=z1;j<z2;j++)for(let i=x1;i<x2;i++){
    const u=max(0,abs((i+.5)/8-10-x)-w/2),v=max(0,abs((j+.5)/8-10-z)-d/2);
    const k=(j*N+i)*4+channel,f=max(0,1-(u*u+v*v)/(r*r));
    pixels[k]=max(pixels[k],Math.round(255*f*f))
   }
  }
  for(const box of boxes)stamp(...box,.54,0);
  if(home){
   for(let [x,z,r] of [[-5.9,2,3.9],[-8,-6.81,2.4],[-3.9,-6.81,2.4],[6,3,3.5],[6,-6.26,3.1],[0,-1.9,3.4],[0,6,2.5]])stamp(x,z,.5,.4,r,1)
  }else{
   for(let x of [-4.5,4.5])for(let z of [-3.7,0,3.7])stamp(x,z,3.7,.25,3.33,1);
   stamp(0,-5,.3,.3,3,1)
  }
  const field=new T.DataTexture(pixels,N,N);
  field.minFilter=field.magFilter=T.LinearFilter;field.needsUpdate=true;
  let copies=new Map();
  for(let part of parts)for(let mesh of part.children){
   const src=mesh.material;if(!src?.isMeshPhongMaterial||src.transparent||!src.vertexColors||src===lamp)continue;
   if(!copies.has(src)){
    const mat=src.clone(),key=src.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+'-hood-interior';
    const base=src.onBeforeCompile;
    mat.onBeforeCompile=function(shader,...args){
     base.call(this,shader,...args);
     shader.uniforms.aptSunset=nightMix;shader.uniforms.aptField={value:field};
     shader.vertexShader='varying vec3 aptP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n aptP=position;');
     shader.fragmentShader='varying vec3 aptP; uniform float aptSunset; uniform sampler2D aptField;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec2 apt=texture2D(aptField,aptP.xz*.05+.5).rg;
      float baseShade=1.-.54*apt.r*exp(-6.47*max(0.,aptP.y));
      float ceilingGlow=exp(-3.*abs(3.86-aptP.y));
      float down=clamp(.81+.38*inverseTransformDirection(normal,viewMatrix).y,.32,1.26);
      vec3 light9=vec3(1.,.68,.41)*(.127+.301*apt.g+.074*ceilingGlow)*(.51+1.28*aptSunset)*down;
      light9+=vec3(.065,.079,.093)*(1.-aptSunset)*(.5+smoothstep(-3.,7.,aptP.z));
      reflectedLight.indirectDiffuse=(reflectedLight.indirectDiffuse+diffuseColor.rgb*light9)*baseShade;
     `)
    };
    copies.set(src,mat)
   }
   mesh.material=copies.get(src)
  }
 }
 function room(title,X,H,Z,span,kind='shop'){
   const garden=kind==='garden',home=kind==='flat',limit=garden?206:home?130:111;
   const shell=model(visibility(group(title,root,X,H,Z),X,H+3,Z,limit));
   const g=visibility(group(title+' · 室内',root,X,H,Z),X,H+1,Z,span),m=model(g,false),boxes=[];
   const solid=(x,z,w,d,lo,hi,type='wall',a=0)=>{
    if(!garden&&lo<.53&&hi>.12&&type!=='slab')boxes.push([x,z,w,d]);
    bodyAt(X+x,Z+z,w,d,H+lo,H+hi,type,a)
   };
   // Keep a closed ground storey and a glazed silhouette at aerial distances.
   const low=model(visibility(group(title+' · 轮廓',root,X,H,Z),X,H+3,Z,1700,limit),false);
   if(garden){
    for(let k of [-1,0,1]){
     let cx=k*16.77,r=k?5.59:11.18,h=k?5.62:11.4;
     low.panel(cx,2.58,0,r*2,5.32,31.18,0x548887);
     for(let i=0;i<10;i++){
      let p=(j,z)=>[cx-r*cos(PI*j/10),5.23+h*sin(PI*j/10),z];
      low.face(p(i,-15.59),p(i,15.59),p(i+1,15.59),p(i+1,-15.59),i%2?0x80aaa8:0x8fbfbd);
      for(let s of [-15.59,15.59])low.face([p(i,s)[0],5.22,s],p(i,s),p(i+1,s),[p(i+1,s)[0],5.22,s],0x90b5af)
     }
    }
   }else{
    low.panel(0,1.91,0,home?20:18,4.12,home?16:12,0xe8d7bd);
    low.panel(0,1.54,home?8:6,home?18:16.7,3.13,.22,0x3a555b);
    if(!home)low.panel(0,3.55,8,18,.62,4.4,0x53716c)
   }
   low.end();
   return {g,m,solid,shell,lamp,rest:o=>restSpot(X,H,Z,o),end(){
    m.end();shell.end();if(!garden)roomLight([g,shell.parent],boxes,home)
   }}
 }
 function quad(m,x,y,z,w,d,col,mat=plain){
  const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5;
  m.face([l,y,b],[r,y,b],[r,y,a],[l,y,a],col,mat)
 }
 function walk(x,z,w,d,y=paving,c=0xe4ceb2,mat=travertine){
  quad(surface,x,y,z,w,d,c,mat);R8.floor(x,z,w,d,y,.095)
 }
 // Crossings are split at junctions. Paint, gutter and paving use separate
 // heights to avoid coincident surfaces on the long sight lines.
 function avenue(ns,f,a,b,main=false){
   const W=main?10:5.7,pad=main?3:1.58,width=W+pad*2;
   const p=(u,t)=>ns?[f+u,t]:[t,f+u];
   function strip(u,t,w,d,h,c,mat=plain){
    let [x,z]=p(u,t);quad(surface,x,h,z,ns?w:d,ns?d:w,c,mat)
   }
   let mid=(a+b)/2,[cx,cz]=p(0,mid);
   const y=main?lane:1.657;
   R8.floor(cx,cz,ns?width:b-a,ns?b-a:width,y,.096);
   for(let s of [-1,1])strip(s*(W+pad)/2,mid,pad,b-a,y-.009,0xe2cead,travertine);
   strip(0,mid,W,b-a,y,main?0x676e71:0xaa9681,R8.asphalt);
   for(let s of [-1,1]){
    strip(s*(W*.5+.07),mid,.18,b-a,y+.003,ivory);
    strip(s*(W*.5-.25),mid,.065,b-a,y+.007,main?0xf1d699:0xe4ceb0);
    if(main)for(let t=a+2;t<b-1;t+=1.65)strip(s*(W*.5+pad/2),t,pad-.2,.018,y-.003,0x907c64)
   }
   if(!main)return;
   for(let t=a+3;t<b-2;t+=6)if(abs(t-(ns?-500:660))>14)strip(0,t,.13,2.41,y+.008,ivory);
   for(let s of [-1,1]){
    let t=(ns?-500:660)+s*9;
    if(t<a||t>b)continue;
    for(let j=-5;j<=5;j++)strip(.81*j,t,.45,2.81,y+.011,ivory)
   }
 }
 avenue(true,660,-790,-232,true);
 for(const [a,b] of [[480,652],[668,857]])avenue(false,-500,a,b,true);
 quad(surface,660,lane+.004,-500,16,10,0x676e71,R8.asphalt);
 // Side streets are a connected ring with short cross lanes, the centre is pedestrian only.
 for(let x of [499,838])for(let [a,b] of [[-770,-508],[-492,-249]])avenue(true,x,a,b);
 for(let z of [-766,-690,-614,-554,-431,-363,-298,-253]){
  if(z===-431)avenue(false,z,503.43,652);
  else for(let [a,b] of [[503.43,652],[668,833.57]])avenue(false,z,a,b)
 }
 function alley(x,z0,z1,w=4.7){
  walk(x,(z0+z1)/2,w,z1-z0,1.674,0xd9c5a6)
 }
 for(let [a,b] of [[-761.57,-694.43],[-685.57,-618.43],[-609.57,-558.43]])alley(756,a,b,7);
 for(let [a,b] of [[-761.57,-694.43],[-685.57,-671],[-637,-618.43],[-609.57,-558.43],[-549.57,-508]])alley(a===-761.57?554:577,a,b,5);
 for(let [a,b] of [[-492,-435.43],[-426.57,-367.43],[-358.57,-302.43],[-293.57,-257.43]])alley(556,a,b,5);
 walk(556,-240.5,5,17,lane,0xe7ceaa);
 alley(782,-492,-367.43,6);
 for(let x of [750,599])for(let [a,b] of [[-358.57,-302.43],[-293.57,-257.43]])alley(x,a,b,3.8);
 // Reuse the island's actual wind-animated fronds and scanned leaf silhouettes.
 // Separate low-cost crowns remain visible when fine leaves are culled.
 const crownMesh=scene.children.find(o=>o.isInstancedMesh&&o.geometry?.name==='越岭林冠');
 const coreMesh=scene.children.find(o=>o.isInstancedMesh&&o.geometry?.name==='林冠暗部');
 const planted=[],farTrees=new Map();
 // Irregular, planted borders break the wide lawns into rooms. Reuse the
 // original wind-animated shrubs and one inexpensive distant groundcover.
 const groundCover=R8.phong('榕荫里 · 鸭脚木',0xffffff,13,0x1e291b);
 const turfAO=R8.canvasTexture(64,64,p=>{
   const g=p.createRadialGradient(32,32,0,32,32,32);
   for(let [r,a] of [[0,.74],[.22,.52],[.63,.22],[1,0]])g.addColorStop(r,'rgba(18,36,15,'+a+')');
   p.fillStyle=g;p.fillRect(0,0,64,64)
 },'树荫与花境');
 const shadeMat=new T.MeshBasicMaterial({map:turfAO,depthWrite:false,transparent:true,opacity:.77});
 const shadePlane=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const shadowPoses=[];
 function scatterShadow(x,y,z,w,d){
   const mat=new T.Matrix4().makeScale(w,1,d).setPosition(x,y,z);
   shadowPoses.push(mat)
 }
 function verge(x,z,w,d,y=ground,dry=false){
  const col=key(x,z),len=max(w,d),side=min(w,d);
  // Rounded planting pockets taper to clipped ends, just above the turf.
  const ring=(i,s)=>{let a=i*TAU/13,r=(.89+.09*sin(a*3+col*8)+.063*cos(a*5))*s;
    return [x+w*.54*r*cos(a),y+.024+.006*s,z+d*.54*r*sin(a)]};
  for(let i=0;i<13;i++){
   surface.face(ring(i,1),ring(i,.55),ring(i+1,.55),ring(i+1,1),dry?0xad8963:0x627535,travertine);
   surface.face(ring(i,.55),[x,y+.024,z],ring(i+1,.55),ring(i+1,.55),0x715535,travertine)
  }
  scatterShadow(x,y+.039,z,w*1.44,d*1.65);
  for(let i=0,n=Math.ceil(len/1.45);i<n;i++){
   const t=(i+.5)/n-.5,k=key(x+3*i,z-i),a=(k-.5)*side*.43;
   const u=x+(d>w?a:t*len*.89),v=z+(d>w?t*len*.89:a);
   const scale=(.56+.52*k)*min(1,side*.7),h=.29+scale*.29;
   const tr=new T.Matrix4().makeRotationY(k*6.28).scale(new V(scale,h,.99*scale)).setPosition(u,y+.12,v);
   flora.add(coreMesh?.geometry||bushG,coreMesh?.material||groundCover,tr,[0x617d39,0x427346,0x4b7c48,0x789343][i%4],0,87,false);
   if(i%2===0&&crownMesh)flora.add(crownMesh.geometry,crownMesh.material,tr,0xe2f4c4,0,27,false)
   if(i%2===0||n<3)shrub(u,v,scale*1.14,i%5?1:2,y+.09);
   if(i%3===1)shrub(u+.44,v-.44,.57,3,y+.084)
  }
 }
 // Painted stepping stones sit on walkable ground and do not add a new step.
 function trail(x,z,u,v,bend,count,wide=1.8){
   const dx=u-x,dz=v-z,len=hypot(dx,dz),nx=dz/len,nz=-dx/len;
   function at(t,side){
    const a=sin(t*PI)*bend+side;
    return [x+dx*t+a*nx,1.669,z+dz*t+a*nz]
   }
   for(let i=0;i<count;i++){
    const a=(i+.054)/count,b=(i+.946)/count,d=wide*(.42+.14*key(i,x));
    surface.face(at(a,-d),at(a,d),at(b,d),at(b,-d),i%2?0xd4bb96:0xdac8aa,travertine)
   }
 }
 function patio({x,z,st,w,d,G,gate,side,rear,mirror,wing}){
   const edge=gate< -300?-302.45:-257.46;

   const wide=w>47,pack=local(x,z,true),dir=wide?-1:mirror;
   // A timber threshold, bronze inlays and stepping flags lead to the door.
   for(let i of [-1,1]){
     const r=(w/2-2.21+(x-G)*i);
     const u=G+i*(r/2+2.28);
     const borderZ=gate+1.46;
     verge(u,borderZ,r*.81,2.22,ground,st===1);
     if(i===mirror||wide){
       let cx=x+i*(w*.5-13.46);
       if(abs(cx-x)>9.45)verge(cx,z+5.56,2.34,d*.286,1.68)
     }
     if(edge-gate>7){
       const a=G+i*(r*.73+1.74),v=gate+(edge-gate)*.44;
       tree(a,v,6.9+key(i,x)*2.69,st===1&&i===1);
       verge(a,v+1.21,6.99,2.7)
     }
     // Breezeblock fins at the open gates, with a local lantern.
     for(let j=0;j<5;j++){
       const k=G+i*(2.55+j*.22);
       pack.panel(k,ground+1.94,gate,.094,1.51,.237,st%2?0xad6c44:0x68523e,ipe)
     }
     pack.panel(G+2.18*i,ground+2.46,gate+.32,.41,.087,.351,iron);
     pack.panel(G+2.18*i,ground+1.83,gate+.32,.41,.087,.351,iron);
     for(let j of [-1,1])pack.panel(G+2.18*i+j*.131,ground+2.14,gate+.46,.03,.56,.032,iron);
     for(let j of [-1,1])pack.panel(G+i*1.89,1.7,gate+j*.67,.079,.031,1.28,brass);
     const sign=i===1?1:-1;
     // Two narrow gardens under the living-room windows.
     const cx=x+sign*(w*.285),cz=rear+5.696;
     if(abs(cx-wing)>5.9&&(!wide||abs(cx-side)>5.9))verge(cx,cz,5.26,1.07,1.68);
     if(w>47)verge(x+i*7.81,z-1.78,4.9,1.61,1.68)
   }
   const approach=gate-.49,finish=rear+5.29;
   for(let i=0;i<14;i++){
    const pt=(t,b)=>{
     const q=t/14,curve=sin(PI*q)*dir*.48;
     return [R8.lerp(G,x,q)+curve+b,1.701,R8.lerp(approach,finish,q)]
    };
    surface.face(pt(i,-.99),pt(i,.99),pt(i+.93,.99),pt(i+.93,-.99),i%3===2?0xe6ceb0:0xf0dfbe,travertine)
   }
   // Fill only the short grass gaps between existing thresholds and the public lane.
   if(edge-gate>7.97)walk(G,(gate+7.92+edge)*.5,3.32,edge-gate-7.92,1.683,0xe1ceab);
   if(wide){
    const a=x+mirror*(w*.5+2.23);
    if(a>505&&a<833&&abs(a-660)>13){
      for(let f of [-.33,.07,.31]){
       const v=z+d*f;tree(a,v,6.71+key(a,v)*3.46,f===.07);
       verge(a,v+.23,2.43,5.63)
      }
    }
   }
 }

 function shrub(x,z,s=1,k=1,y=ground){
   let t=key(x,z);
   const mat=new T.Matrix4().makeRotationY(t*TAU).scale(new V(s,s*(.86+t*.3),s)).setPosition(x,y-.046*s,z);
   flora.add(archipelagoPlants.shrubs[k],archipelagoPlants.shrub,mat,color('#f5ffe2',.84+.22*t),0,s>1.35?57:34,s>1.3)
 }
 function crown(x,y,z,r,h,t){
   const matrix=new T.Matrix4().makeRotationY(t*TAU).scale(new V(r,h,r*(.79+.37*t))).setPosition(x,y,z);
   if(crownMesh&&coreMesh){
    flora.add(coreMesh.geometry,coreMesh.material,matrix,color(t>.5?'#446828':'#48632a',.81+.32*t),0,94,true);
    flora.add(crownMesh.geometry,crownMesh.material,matrix,color('#efffce',.84+t*.32),0,72,false)
   }else local(x,z).primitive(bushG,x,y,z,r*.82,h*.78,r*.83,0x688537)
 }
 function tree(x,z,h=8,palm=false){
   if(planted.some(([u,v])=>(u-x)**2+(v-z)**2<10))return;
   planted.push([x,z]);
   scatterShadow(x,ground+.033,z,h*.84,h*.921);
   let t=key(x,z),m=local(x,z);
   if(palm){
    const k=t>.47?1:3,mat=new T.Matrix4().makeRotationY(t*TAU).scale(new V(h,h,h)).setPosition(x,ground-.09,z);
    flora.add(palms[k],leaf,mat,0xf0ffed,16,94,true);
    flora.add(pinnate[k],archipelagoPlants.solidLeaf,mat,0xf0ffed,0,16,true);
    const {lean,h:H,sw}=palms[k].userData.trunk;
    function at(f){return new V(lean*f*f,H*f,sw*sin(f*PI)).applyMatrix4(mat)}
    for(let i=0;i<4;i++){
     let a=at(i/4),b=at((i+1)/4);
     bodyAt((a.x+b.x)/2,(a.z+b.z)/2,.04*h+abs(a.x-b.x),.04*h+abs(a.z-b.z),a.y,b.y,'trunk')
    }
    let e=at(1);canopyAt(e.x,e.z,h*.37,e.y-h*.25,e.y+h*.28);
    // Compact palm silhouettes for street vistas beyond the leaflet mesh.
    proxy(k,x,z,t*TAU,h,h,h,0xffffff);
    if(farTrees.get(k).entries.length===1){
    const low=farTrees.get(k).model;
    low.pole([0,0,0],[lean,H,0],.016,0x907454,plain,5);
    const p=new V(lean,H,0);
    for(let j=0;j<15;j++){
     const a=j*2.4,l=.246+.19*sin(.223*j);
     const point=(f,d)=>{
      let r=f*l,w=(.01+.046*sin(f*PI))*d;
      return [p.x+r*cos(a)+w*sin(a),p.y+l*(.68*sin(f*PI*.86)-f*j*.051),p.z+r*sin(a)-w*cos(a)]
     };
     for(let n=0;n<3;n++)low.face(point(n/3,-1),point(n/3,1),point((n+1)/3,1),point((n+1)/3,-1),
       [0x568039,0x709145,0x8b9b43][(n+j)%3])
    }
    }
   }else{
    let R=h*(.39+.09*t),c=ground+h*.67;
    mass.pole([x,ground-.06,z],[x+.19,c,z],.032*h,0x7d6249,plain,6);
    proxy(9,x,z,t*TAU,R,h,R,t>.48?0x708b41:0x537535);
    if(farTrees.get(9).entries.length===1){
      let b=farTrees.get(9).model;
      b.primitive(stoneG,-.37,.704,.14,.83,.228,.96,0xe3f2db);
      b.primitive(stoneG,.39,.792,-.19,.85,.279,.94,0xffffff);
      b.primitive(stoneG,-.18,.849,-.38,.73,.208,.83,0xe4ebce)
    }
    bodyAt(x,z,.064*h,.064*h,ground-.07,c,'trunk');
    for(let i=0;i<3;i++){
     let a=i*TAU/3+t*6,u=x+cos(a)*R*.54,v=z+sin(a)*R*.54,y=c+h*(.093*i-.025);
     m.pole([x+.1,ground+h*.36,z],[u,y,v],h*.015,0x766047,plain,6);
     crown(u,y,v,R*.93,R*(.47+.22*key(u,v)),key(u,v))
    }
    canopyAt(x,z,R,c-.16*h,c+.46*h)
   }
   for(let k=0;k<4;k++)shrub(x+.68*sin(1.57*k),z+.65*cos(k*1.57),.52+.38*key(k,x),k===1&&t>.59?2:1)
 }
 // One far instance per tree. The distance threshold uses the same anchor
 // and quality factor as V8's near vegetation so a crown is never drawn twice.
 function proxy(k,x,z,a,w,h,d,tint){
   if(!farTrees.has(k))farTrees.set(k,{model:model(new T.Group(),false),entries:[]});
   const matrix=new T.Matrix4().makeRotationY(a).scale(new V(w,h,d)).setPosition(x,ground,z);
   farTrees.get(k).entries.push({matrix,x,z,color:new T.Color(tint)})
 }
 function bed(x,z,w,d,h=.52){
   const m=local(x,z),k=Math.max(1,Math.round(max(w,d)/1.35));
   m.panel(x,ground+h/2,z,w,h,d,0xc4ae88);
   m.panel(x,ground+h,z,w+.12,.093,d+.12,ivory);
   m.panel(x,ground+h+.045,z,w-.16,.032,d-.16,0x56492d);
   bodyAt(x,z,w,d,ground,ground+h+.08,'planter');
   for(let i=0;i<k;i++){
     let q=(i+.5)/k-.5,u=x+(w>d?w*q:0),v=z+(w>d?0:d*q);
     const t=key(u,v);
     shrub(u,v,.81+t*.4,i%3?1:2,ground+h+.08);
     m.primitive(stoneG,u,ground+h+.145,v,min(.73,w*.48),.237+t*.21,min(.67,d*.47),t>.556?0x689139:0x527a37);
     if(i%2===0){
       const fl=local(x,z,true);
       for(let l=0;l<5;l++){
        let a=l*2.4+t*PI,r=.13+.057*l;
        fl.primitive(stoneG,u+cos(a)*r,ground+h+.43+.15*t+.042*sin(a),v+r*sin(a),.106,.114,.104,t>.57?0xed7462:0xffca63)
       }
     }
   }
 }
 function standard(x,z){
   const m=local(x,z),y=ground+4.6;
   m.panel(x,y-2.28,z,.115,4.67,.115,iron);
   m.panel(x,ground+.41,z,.23,.84,.23,iron);
   m.panel(x,y+.08,z,.61,.14,.61,iron);
   m.panel(x,y-.23,z,.27,.49,.27,light,lamp);
   m.panel(x,y-.52,z,.36,.08,.36,brass);
   glow(x,y-.31,z);groundSpots.push([x,z,8.3]);bodyAt(x,z,.23,.23,ground,y+.15,'post')
 }
 function bench(x,z,side=1,label='在树荫下歇脚'){
   let m=local(x,z,true),y=1.71;
   for(let u of [-1,1])m.panel(x+u*.99,y+.21,z,.135,.46,.62,iron);
   for(let i=0;i<5;i++)m.panel(x,y+.459,z+.135*(i-2),2.62,.081,.117,0xb97949,ipe);
   for(let i=0;i<3;i++)m.panel(x,y+.61+.149*i,z-side*(.315+.021*i),2.62,.119,.083,teak,ipe);
   bodyAt(x,z,2.64,.79,y-.12,y+.99,'seat');
   restSpot(x,y,z,{x:0,z:side*1.01,label,eye:[.12,1.29,.13*side],yaw:side>0?PI:0,pitch:-.01,r:1.59})
 }
 // Main street, crossings and the side streets share a rhythm of trees and lanterns.
 const lanes=[-766,-690,-614,-554,-500,-431,-363,-298,-253];
 for(let s of [-1,1])for(let j=0;j<35;j++){
   let z=-771+j*15.3;
   if(lanes.some(a=>abs(z-a)<7.8)||abs(z+500)<12||abs(z-(s<0?-466:-655))<5.5)continue;
   tree(660+9.72*s,z,7.6+key(j,s)*3.2,z>-365||j%4===0);
   if(j%2)standard(660+7.35*s,z+1.91)
 }
 for(let j=0;j<22;j++){
   let x=501+j*15.66;
   if(abs(x-660)<13||abs(x-556)<6||abs(x-577)<5||abs(x-782)<5)continue;
   if(x<674||x>770)tree(x,-510,8+2*key(x,j),j%3===0);
   if(abs(x-701)>5&&abs(x-617)>5)tree(x,-489.75,7.55+3*key(x,j),j%3===2);
   if(j%2)for(let s of [-1,1])standard(x+1,-500+s*7.2)
 }
 for(let z of lanes)if(z!==-500)for(let j=0;j<17;j++){
   let x=512+19.35*j;
   if([556,577,599,660,750,782].some(u=>abs(u-x)<5)||abs(x-660)<14||x>651&&z===-431)continue;
   const v=z+(j%2?6.62:-6.63);
   tree(x,v,6.04+key(x,z)*3.17,z>-365||j%4===3);
   if(j%3===0)standard(x+2,z+(j%2?3.97:-3.97))
 }
 for(let x of [493.4,843.6])for(let j=0;j<31;j++){
   const z=-763+j*16.73;if(abs(z+500)>14)tree(x,z,6.5+1.4*key(x,j),false)
 }
 // Common envelope kit. At distance each window is a four-vertex face.
 // The deeper eaves, splays, side piers and roof gardens still cast shadows.
 const palettes=[
  [0xf4eedc,0x957052,0x426962],[0xe5c5a6,0x8d4833,0x355962],
  [0xf0e2ca,0x73918a,0x3a5654],[0xf1d5b4,0xb9674c,0x6a4732],
  [0xf2ecdf,0x48666c,0xaf744e],[0xdfd7ca,0x7d6c5b,0x344948]
 ];
 function pane(m,x,y,z,w,h,v,side=false){
  const a=w*.5,b=h*.5,pt=(u,r)=>side?[x,y+r,z+u]:[x+u,y+r,z];
  if(v>.672)Skyline9.lamp(x,y,z,.271*v+.216,.367*(1-v),.937);
  m.face(pt(-a,-b),pt(a,-b),pt(a,b),pt(-a,b),new T.Color(v,v,.61),windows)
 }
 function porch(x,z,c,width=3.2){
   let m=local(x,z),d=local(x,z,true);
   Skyline9.lamp(x,ground+2.92,z+1.76,.54,.08,.974);
   m.panel(x,ground+1.48,z+.09,width,2.99,.21,c);
   m.panel(x,ground+1.44,z+.21,width*.66,2.88,.076,iron);
   m.panel(x,ground+3.03,z+1.12,width+1.38,.18,2.35,0x70452e);
   d.panel(x,ground+2.929,z+1.79,width+.67,.046,.06,light,lamp);
   for(let s of [-1,1]){
    d.panel(x+s*width*.164,ground+1.42,z+.256,width*.308,2.66,.06,0xa37953,oak);
    d.panel(x+s*.124,ground+1.29,z+.32,.034,.55,.08,brass,brushed);
    d.panel(x+s*(width*.46),ground+1.94,z+.26,.095,.73,.1,light,lamp)
   }
   bodyAt(x,z+.126,width,.38,ground,ground+3);
   bodyAt(x,z+1.16,width+1.29,2.33,ground+2.93,ground+3.13,'roof')
 }
 function apartment(x,z,w,d,floors,style=0,y0=ground,steps=0,door=true){
   const [c,accent,timber]=palettes[style],m=local(x,z),near=local(x,z,true),n=steps?3.83:3.52;
   let X=x,Z=z,W=w,D=d,y=y0,s=key(x,z)>.52?1:-1;
   for(let j=0;j<floors;j++,y+=n){
    if(j&&steps&&j%steps===0){
      W-=min(3.8,W*.13);D-=min(2.32,D*.12);X+=s*1.06;Z-=.78
    }
    let k=Math.round(W/(steps?5.03:4.66)),span=W/k,face=Z+D/2,bk=Z-D/2;
    const deck=steps?2.74:style%2?1.82:1.38;
    const isDoor=j===0&&door,exterior=y0>ground||j>0;
    mass.panel(X,y+n/2,Z,W,n,D,c);
    bodyAt(X,Z,W,D,y,y+n);
    if(exterior){
      const offset=steps?.42*sin(j*1.62):0;
      mass.panel(X+offset,y+.117,Z+deck*.39,W+(steps?3.6:.97),.254,D+deck+1.21,ivory);
      bodyAt(X+offset,Z+deck*.39,W+(steps?3.6:.97),D+deck+1.21,y,y+.254,'roof');
      const tip=face+deck*.89+.51;
      m.panel(X,y+1.25,tip,W+.17,.076,.089,iron);
      m.face([X-W/2,y+.23,tip],[X+W/2,y+.23,tip],[X+W/2,y+1.23,tip],[X-W/2,y+1.23,tip],0x71bac4,shadedGlass);
      if(steps){
       m.panel(X,y+.36,tip,W+.21,.19,.16,0x6a8581);
       m.panel(X,y+.00,tip-.27,W-.93,.043,.06,light,lamp)
      }
    }
    for(let i=0;i<k;i++){
      const u=X-W/2+(i+.5)*span,t=key(3*j+u,z),end=(i===k-1||i===0);
      let a=span*(steps?.94:end?.66:.78),b=n*(steps?.81:.69);
      if(!isDoor||abs(u-X)>span*.64)pane(mass,u,y+n*.5,face+.027,a,b,t);
      pane(mass,u,y+n*.54,bk-.026,a*.82,b*.83,key(u,z+j));
      if(exterior){
       const tip=face+.89*deck+.51;
       m.panel(u-span/2,y+.729,tip,.064,1.04,.062,iron);
       if(t>.61||end&&steps){
        let depth=deck+.29;
        m.panel(u-span*.48,y+n*.5,face+depth/2,.186,n-.09,depth,t>.83?timber:c);
        if(t>.78){
         for(let j=0;j<5;j++)near.panel(u-span*.39+j*.168,y+n*.5,tip-.21,.073,n-.26,.23,timber,ipe,0,[0,.46,0])
        }
       }
       if(t>.57){
        m.panel(u,y+.54,tip-.27,span*.73,.49,.51,t>.77?accent:ivory);
        m.primitive(stoneG,u,y+.812,tip-.25,span*.4,.41,.49,t>.8?0x819a45:0x587945);
        for(let l=-1;l<=1;l++)shrub(u+l*.93,tip-.23,.63,l===0?2:1,y+.78)
       }
       if(t<.29){
        near.panel(u,y+.97,face+.8,.71,.091,.71,teak,ipe);
        near.panel(u,y+.589,face+.8,.113,.76,.112,iron);
        for(let a of [-1,1])near.panel(u+.73*a,y+.48,face+.73,.429,.47,.43,accent)
       }
      }
     }
    for(let u of [-1,1]){
     let side=X+u*W/2;
     for(let a of [-1,1])pane(mass,side+u*.035,y+.52*n,Z+D*.27*a,D*(steps?.4:.26),n*.58,key(y+a,side),true);
     mass.panel(side-u*.53,y+n*.5,Z+u*.071*D,1.39,n+.024,D*.239,accent);
     if(steps&&exterior)for(let a of [-1,1])m.panel(side+u*1.15,y+1.18,Z+a*D*.29,.08,.106,D*.48,iron);
     if(!steps&&exterior&&style!==1){
      m.panel(X+u*(W/2-.12),y+n*.5,face+deck*.47,.273,n,deck+.59,accent)
     }
    }
    if(isDoor)porch(X,face,accent);
   }
   if(x===578&&z===-743)return; // Replaced by the traversable sky deck.
   const roofW=W+(steps?3.81:1.48),roofD=D+3.66;
   mass.panel(X,y+.17,Z+.63,roofW,.34,roofD,ivory);
   bodyAt(X,Z+.63,roofW,roofD,y,y+.34,'roof');
   mass.panel(X-s*W*.19,y+1.09,Z-.63,W*.31,1.53,D*.516,accent);
   bodyAt(X-s*W*.19,Z-.63,W*.31,D*.516,y+.33,y+1.86,'roof');
   m.panel(X-s*W*.19,y+1.95,Z-.63,W*.36,.24,D*.56,c);
   if(steps||style%2){
    for(let i=0;i<7;i++)m.panel(X+s*(.053+.059*i)*W,y+2.56,Z+.68,.192,.176,D*.697,timber);
    for(let a of [-1,1])for(let b of [-1,1])m.panel(X+s*(.242+.17*a)*W,y+1.43,Z+.68+D*.29*b,.179,2.196,.19,iron);
    m.panel(X+s*W*.24,y+2.44,Z+.68,W*.39,.142,D*.615,accent);
    bodyAt(X+s*W*.24,Z+.68,W*.39,D*.66,y+2.32,y+2.66,'roof')
   }
   if(steps){
    for(let u of [-1,1]){
     const cx=X+u*(W*.5+.46);
     m.panel(cx,y+.626,Z+.22,1.13,.61,D*.79,accent);
     for(let j=-2;j<3;j++)m.primitive(bushG,cx,y+1.11,Z+D*j*.15,.78,.61+key(cx,j),D*.15,0x638849)
    }
   }
 }
 // Western skyline. Tallest terraces sit behind the glass winter garden.
 for(const [x,z,w,d,f,st,k] of [[527,-738,33,22,8,4,2],[578,-743,34,22,11,5,3],[625,-733,33,24,9,4,2],
  [526,-659,31,25,7,5,2],[627,-651,35,24,6,4,2],[523,-534,31,17,5,0,2],[613,-535,46,16,5,4,2]])
 {
   apartment(x,z,w,d,f,st,ground,k);
   const t=z+d/2;
   walk(x,t+6.3,w+5,12.6,1.686);
   for(let s of [-1,1]){
    bed(x+s*w*.33,t+4.14,w*.22,1.35);
    tree(x+s*w*.32,t+8.86,8.9,true)
   }
 }
 for(let z of [-709,-628,-571,-515])for(let x of [512,543,562,589,604,642]){
  if(z===-515&&x===604||z===-628&&x===642)continue;
  tree(x,z,7.7+key(x,z)*2.6,z!==-571)
 }
 // Brick-bonded wooden screens, projecting bays and individual stoops.
 function row(x,z,n,st){
   const w=10.28,m=local(x,z),a=local(x,z,true);
   walk(x,z+11.34,n*w+1.9,11.16,1.683);
   for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*w,f=z+6.37+(i%2)*1.1,c=(st+i)%4;
    let [t,b,v]=palettes[c],h=i%3===1?10.85:7.48;
    mass.panel(u,ground+h*.5,f-7,w-.027,h,14,t);
    bodyAt(u,f-7,w,14,ground,ground+h);
    mass.panel(u+1.88,ground+h*.5,f+.18,5.34,h,1.96,b);
    bodyAt(u+1.88,f+.21,5.34,1.99,ground,ground+h);
    mass.panel(u,ground+h+.176,f-6.31,w+.05,.36,16.49,ivory);
    bodyAt(u,f-6.31,w,16.49,ground+h,ground+h+.35,'roof');
    for(let j=0;j<(h>9?3:2);j++){
     let y=ground+1.84+j*3.57;
     pane(mass,u+1.88,y,f+1.19,4.7,2.61,key(u,j));
     pane(mass,u,y,f-14.03,7.83,1.99,key(u,j+1));
     if(j){
      pane(mass,u-2.86,y,f+.03,3.21,2.8,key(u,j+2));
      m.panel(u-2.79,y-1.57,f+.89,4.33,.23,1.88,t);
      for(let j=0;j<3;j++)m.panel(u-2.78,y-1.13+j*.249,f+1.76,4.38,.07,.098,iron)
     }
     if(!j||i%2)for(let k=0;k<9;k++)a.panel(u+3.95-k*.22,y,f+1.39,.105,2.922,.267,v,ipe,0,[0,.42,0])
    }
    porch(u-2.77,f,v,2.87);
    bed(u+1.99,f+2.82,5.8,1.11,.446);
    tree(u+3.67,f+6.18,6.83,!!(i%2))
   }
 }
 row(534,-592,5,4);row(615,-590,6,5);
 // Semi-enclosed courtyards to the east. Alternate which side frames the entry.
 function cluster(x,z,w,d,n,st,s){
   const back=z-d/2+8.22,side=x+s*(w/2-7.24),front=z+d/2;
   apartment(x,back,w,15.5,n,st);
   apartment(side,z+8.56,14.22,d-17.2,max(3,n-1),(st+2)%4);
   const ix=x-7.7*s,l=w-16.03,cz=z+8.02;
   walk(ix,cz,l,d-15.44,1.684,0xd7c4ab);
   walk(ix,front+4,5,9,1.702);
   const m=local(x,z);
   for(let a of [-1,1]){
    let cx=ix+a*(l+5)*.25;
    m.panel(cx,ground+.65,front,l*.5-2.54,1.3,.37,0xe6ccb2);
    bodyAt(cx,front,l*.5-2.54,.37,ground,ground+1.3);
    m.panel(ix+2.77*a,ground+1.81,front,.58,3.62,.58,0x987858);
    bodyAt(ix+2.77*a,front,.58,.58,ground,ground+3.62);
    m.panel(ix+a*2.77,ground+3.55,front,.38,.32,.74,light,lamp);
    tree(ix+a*l*.31,cz+1,7.51+key(a,z)*2.39,a*s<0);
    bed(ix+a*l*.298,cz+4.59,l*.25,1.46)
   }
   m.panel(ix,ground+3.71,front,7.52,.22,2.05,iron);
   bodyAt(ix,front,7.52,2.05,ground+3.56,ground+3.84,'roof');
   if(n>=5)bench(ix+.261*l,cz-2.44,-1,'在内院坐坐')
 }
 cluster(710,-729,61,47,6,2,-1);cluster(795,-729,54,48,5,1,1);
 cluster(710,-653,59,49,5,0,1);cluster(797,-653,56,47,6,3,-1);
 cluster(710,-586,61,40,4,1,-1);cluster(797,-586,55,39,4,2,1);
 apartment(803,-532,47,16,5,3);
 for(let z of [-746,-712,-671,-634,-596,-575])for(let x of [748,762])tree(x,z,7.57+key(x,z)*1.6);
 for(let [x,z,d,n,st] of [[530,-464,38,4,1],[529,-398,38,3,3],[601,-398,42,4,0],[810,-461,39,5,2],[810,-397,41,4,0]]){
   cluster(x,z,x===601?66:39,d,n,st,x>700?1:-1)
 }
 apartment(599,-477,66,12,5,2);
 apartment(578,-455,17,20,4,1);
 apartment(617,-453,20,16,4,0,5.75,0,false);
 walk(607,-442,84,12,1.693);
 for(let [x,z] of [[597,-454],[595,-466],[637,-456],[641,-444]])tree(x,z,9.47,x===637);
 bed(604,-442,12,1.33);bed(630,-442,10,1.33);

 function showHome(q){
  const {m,g,shell,solid,lamp,rest}=q;
  const {plain,oak,wool,brushed,travertine:stone,shadedGlass,softGlass}=R8;
  const b=m.panel,s=shell.panel,disc=m.disc,ivory=0xfff0d7,teak=0xc79867,ink=0x313b39,
    pine=0x316460,sage=0x85a68b,clay=0xc46a4b,sun=0xffdb8b,gold=0xb88753;
  // Shared print blocks for linen, small pictures, the books and kitchen notes.
  // One indexed mesh stores all of the UVs. It follows the flat's lighting and LOD.
  const tau=Math.PI*2,ss=Math.sin,cc=Math.cos;
  const pages=R8.canvasTexture(1024,1024,p=>{
   for(let id=0;id<16;id++){
    p.save();p.translate(id%4*256,Math.floor(id/4)*256);p.beginPath();p.rect(0,0,256,256);p.clip();
    const bar=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,tau);p.fill()};
    const stroke=(x,y,u,v,c,n)=>{p.strokeStyle=c;p.lineWidth=n;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()};
    const caption=(t,x,y,n,c)=>{p.font='500 '+n+'px Georgia, "PingFang SC", sans-serif';p.fillStyle=c;p.fillText(t,x,y)};
    const paper='#fff3d6',sea='#285556',pink='#c36249',ochre='#dbac6f',blue='#3d6577',green='#77a098';
    bar(0,0,256,256,paper);
    if(id<9){
     let hue=['#fffbef','#395977','#c58554','#e3be88','#3b6a61','#ede1c7','#d6a37b','#729297','#f6f0df'][id];
     bar(0,0,256,256,hue);
     if(id===0||id===8){
      for(let i=0;i<28;i++){
       let x=8+(i%7)*39,y=17+Math.floor(i/7)*70+14*(i%2);
       for(let f of [-1,1]){
        stroke(x,y,x+f*3,y-6,'#ddc9a7',1);
        stroke(x,y+2,x+f*3,y+8,'#ffffff',1)
       }
      }
     }
     if(id===1||id===2){
      for(let k of [19,28,34,48,208,222,228,237]){
       bar(0,k,256,k===48||k===208?5:2,k%4?ochre:paper)
      }
      for(let i=0;i<12;i++)for(let j=0;j<3;j++){
       const x=i*24+j%2*12,y=82+j*46;
       for(let k of [-1,1]){
        stroke(x+k*7,y,x,y-13,'#f8ebcf88',1.5);
        stroke(x+k*7,y,x,y+13,'#f8ebcf88',1.5)
       }
      }
     }
     if(id===3||id===4){
      for(let j=0;j<3;j++)for(let i=0;i<=8;i++){
       const x=i*33,y=58+j*74;
       stroke(x-16,y,x,y-17,paper,4);stroke(x,y-17,x+16,y,paper,4);dot(x,y+4,4,ochre);
       bar(x,y+12,1,11,sea)
      }
      for(let k of [24,27,232,235])bar(0,k,256,1,ochre)
     }
     if(id===5){
      for(let x=0;x<=256;x+=32){bar(0,x,256,13,'#7c272747');bar(x,0,13,256,'#a52d2652')}
     }
     if(id===6||id===7){
      for(let i=0;i<256;i+=3)bar(0,i,256,.6,'#64362141');
      for(let i=11;i<=18;i+=4){p.strokeStyle='#f4dab7';p.lineWidth=1;p.strokeRect(i,i,256-2*i,256-2*i)}
      for(let i=0;i<=16;i++)for(let k of [29,227]){
       let x=i*15+8;
       stroke(x-7,k,x,k-6,ochre,2);stroke(x,k-6,x+7,k,ochre,2);
       stroke(x-7,k,x,k+6,paper,1);stroke(x,k+6,x+7,k,paper,1)
      }
      for(let i=0;i<7;i++)for(let j=0;j<5;j++){
       const x=36+31*i+6*(j%2),y=55+36*j;
       for(let k of [-1,1]){
        stroke(x+k*5,y,x,y+8,'#f8eacf79',1.3);stroke(x+k*5,y,x,y-8,'#f8eacf79',1.3)
       }
      }
     }
     for(let i=0;i<256;i+=2){
      bar(i,0,.54,256,'#ffffff2a');bar(0,i,256,.67,'#542d110d')
     }
    }else if(id===9||id===10||id===11||id===12){
     let a=id===9||id===10?12:0;
     p.save();p.translate(a,a);p.scale((256-2*a)/256,(256-2*a)/256);
     bar(0,0,256,256,id===10?'#f2af83':'#dfcf9e');
     dot(165,87,39,paper);
     for(let k=0;k<4;k++)for(let x=0;x<256;x++){
      const y=126+k*25+24*ss(x*.022+k*2+id);
      bar(x,y,1,260-y,[green,sea,blue,'#173840'][k])
     }
     for(let k=0;k<43;k++)bar(126+86*cc(k*73),191+52*ss(k*23),19,1,'#fbe48675');
     if(id===11||id===12){
      bar(0,0,256,74,id===11?sea:pink);bar(0,75,256,3,paper);
      caption(id===11?'海岛植物志':'南岸的夏天',18,38,29,paper);
      caption(id===11?'THE ISLAND HERBARIUM':'SOUTH SHORE    03',19,61,12,paper)
     }else{
      for(let i of [-1,1]){
       let x=71+i*12,y=i>0?132:142;
       dot(x,y,10,'#382c22');bar(x-9,y+8,18,43,i>0?pink:paper);
       for(let k of [-1,1])stroke(x+k*4,y+50,x+k*7,y+80,'#54311b',4)
      }
     }
     p.restore()
    }else if(id===13){
     bar(176,14,57,64,green);dot(204,44,15,paper);
     p.strokeStyle=sea;p.lineWidth=1.6;p.beginPath();p.arc(164,62,24,0,tau);p.stroke();
     caption('给南庭的你',20,58,21,sea);
     for(let i=0;i<4;i++)bar(28,98+29*i,190,1,'#b3967b');
     caption('周六一起去看海吧。',30,123,18,sea);
     caption('我带两杯冰茶。',30,152,17,sea);
     caption('小满',164,212,18,pink)
    }else if(id===14){
     bar(0,0,256,256,'#f6de91');caption('周六早市',26,47,26,sea);
     for(let i=0;i<4;i++){
      p.strokeStyle=sea;p.lineWidth=2;p.strokeRect(31,75+41*i,14,14);
      caption(['鸡蛋','鲜牛奶','蓝莓','迷迭香'][i],62,89+41*i,19,sea);
      if(i<2)stroke(28,83+i*41,50,69+i*41,pink,3)
     }
    }else{
     for(let j=0;j<2;j++){
      let x=15+j*126;caption(j?'岸边':'夏日',x,42,16,sea);
      for(let k=0;k<17;k++)bar(x,55+k*10,k%5===3?54:97,2,'#96836c');
     }
     bar(126,0,4,256,'#cdb994');bar(158,0,10,66,pink)
    }
    p.restore()
   }
  },'南庭 · 棉织与手迹');
  const pts=[],tex=[],colors=[],indices=[];
  function patch(tile,n,k,fn){
   const start=pts.length/3;
   for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    let u=i/n,v=j/k,[x,y,z,shade=1]=fn(u,v,i,j);
    pts.push(x,y,z);colors.push(shade,shade,shade);
    tex.push((tile%4+(3+250*u)/256)/4,1-(Math.floor(tile/4)+(3+250*v)/256)/4);
    if(i&&j){
     const at=start+j*(n+1)+i;
     indices.push(at-n-2,at-1,at,at-n-2,at,at-n-1)
    }
   }
  }
  function paper(tile,x,y,z,w,d,a=0,vertical=false){
   patch(tile,1,1,(u,v)=>{
    const t=(u-.5)*w,r=(.5-v)*d;
    return vertical?[x+t*cc(a)-r*ss(a),y+t*ss(a)+r*cc(a),z]:[x+t*cc(a)-r*ss(a),y,z-t*ss(a)-r*cc(a)]
   })
  }
  function curtain(x,z,w,side=0){
   patch(8,25,4,(u,v)=>{
    const r=u*w+.063*v*v*ss(5.2*u),phase=u*32+.35*ss(v*3.5+2*u),fold=.088*cc(phase)+.03*ss(phase*2+v);
    return [side?x+fold:x+r,3.546-3.49*v+.017*cc(phase)*v,side?z+r:z+fold,.81+.16*ss(phase)]
   })
  }
  function cushion(x,y,z,w,h,d,turn,a,tile){
   // Raised centre, pinched seam allowance and relaxed, asymmetric corners.
   for(let f of [1,-1])patch(tile,10,7,(u,v)=>{
    let i=u*2-1,j=1-v*2,puff=Math.pow(Math.max(0,(1-i*i)*(1-j*j)),.42);
    let U=.5*w*i*(.927+.07*j*j),V=.5*h*j*(.957+.052*i*i)+.021*ss(8*u)*j*j;
    let Z=.5*d*f*puff*(1+.09*cc(14*u+4*v)*j*j),Y=V*.964+Z*.263;
    Z=Z*.964-V*.263;
    let X=U*cc(a)-Y*ss(a);
    return [x+X*cc(turn)+Z*ss(turn),y+U*ss(a)+Y*cc(a),z-X*ss(turn)+Z*cc(turn),.74+.24*puff]
   })
  }
  function snapshot(tile,x,y,z,w,a=0){
   b(x,y+w*.47,z,w,.94*w,.04,0x754e35,oak,0,[0,0,a]);
   paper(tile,x,y+w*.47,z+.024,w*.88,w*.836,a,true)
  }
  const wall=(x,z,w,d,c=ivory,mat=plain,y=0,h=3.95,kind='wall')=>{
   s(x,y+h*.5,z,w,h,d,c,mat);solid(x,z,w,d,y,y+h,kind)
  };
  const fix=(x,z,w,d,h,c,mat=oak,rd=0,base=0)=>{
   b(x,base+h*.5,z,w,h,d,c,mat,rd);solid(x,z,w,d,base,base+h)
  };
  function pendant(x,z,h,r){
   disc(x,(3.94+h)*.5,z,.016,3.96-h,gold,brushed,8);
   disc(x,h+.15,z,.108,.19,ink,brushed,14);
   disc(x,h+.09,z,r*.77,.09,gold,brushed,24);
   disc(x,h,z,r,.12,0xf6dbb5,wool,24);
   disc(x,h-.07,z,r*.92,.027,sun,lamp,24)
  }
  function rug(x,z,w,d,c){
   b(x,.011,z,w,.022,d,c,wool);
   paper(c===0x7d9499?7:c===pine?4:6,x,.025,z,w-.035,d-.035);
   for(let i=0;i<42;i++)for(let side of [-1,1]){
    const u=x-w*.5+(i+.5)*w/42,v=z+d*.5*side;
    m.face([u,.019,v],[u+.027,.019,v],[u+.041,.009,v+.062*side],[u+.018,.009,v+.068*side],ivory,wool)
   }
  }
  function plant(x,z,h=1.6){
   const r=h*.152;
   disc(x,r,z,r,r*2,ivory,stone,16);disc(x,1.94*r,z,r*1.1,.09,teak,oak,16);
   disc(x,2*r+.036,z,r*.94,.024,0x594232,plain,16);
   for(let i=0;i<12;i++){
    let a=i*2.4,u=Math.sin(a),v=Math.cos(a),d=r*(i%4)*.39,top=h*(.65+.026*i);
    const end=[x+u*d,top,z+v*d];
    m.pole([x,r*2,z],end,.009,pine,plain,5);
    let leaf=(l,w,y)=>[end[0]+r*(l*u+w*v),top+y*r,end[2]+r*(l*v-w*u)];
    for(let f of [-1,1])m.face(end,leaf(.48,f*.47,.52),leaf(1.1,f*.37,.52),leaf(1.69,0,.2),[0x436a46,sage,pine][(i+(f+1)/2)%3])
   }
   solid(x,z,r*2,r*2,0,2*r+.06)
  }
  function stacks(x,y,z){
   const n=x< -7?2:3;
   for(let j=0;j<n;j++){
    let a=[0,.11*j-.118,0];
    b(x,y+.032+j*.066,z,.39,.061,.292,ivory,plain,0,a);
    b(x,y+.061+j*.066,z,.416,.012,.305,[pine,clay,ink][j],wool,0,a);
    b(x-.197*cc(a[1]),y+.033+j*.066,z+.197*ss(a[1]),.021,.061,.305,[pine,clay,ink][j],wool,0,a);
   }
   paper(x< -7?12:11,x,y+.066*n+.004,z,.405,.298,.11*(n-1)-.118)
  }
  // Sliding entrance and twin window bays. Internal doors open onto a clear spine.
  wall(0,0,20,16,0xdbb790,oak,-.17,.17,'slab');
  wall(0,-7.89,20,.22);
  for(const side of [-1,1]){
   const x=side*9.89;
   if(side>0)wall(x,-2.89,.22,9.78,0xe5d4be,stone);
   else wall(x,-.8,.22,.72);
   wall(x,7.45,.22,1.1);
   for(const [z,d] of (side>0?[[4.45,4.9]]:[[-4.47,6.62],[3.23,7.34]])){
    wall(x,z,.22,d,teak,oak,0,.39);wall(x,z,.22,d,ink,brushed,3.48,.47);
    wall(x,z,.038,d,0xa9dddd,softGlass,.39,3.09,'glass');
    for(let j=-2;j<=2;j++)s(x,1.93,z+d*j/4,.13,3.1,.073,ink,brushed)
   }
   for(const z of (side<0?[-7.5,-2.03,.03,6.01]:[2.16,6.17])){
    curtain(side*9.586,z,.709,side)
   }
   wall(1.96*side,7.86,1.52,.28,pine,oak);
   wall(9.46*side,7.86,.64,.28,ivory,stone);
   wall(5.93*side,7.86,6.42,.27,teak,oak,0,.24);
   wall(5.93*side,7.86,6.42,.055,0xbbe2df,softGlass,.24,3.17,'glass');
   wall(5.93*side,7.86,6.42,.27,ink,brushed,3.41,.54);
   for(let j=-2;j<=2;j++)s(5.93*side+j*1.59,1.83,7.86,.085,3.21,.16,ink,brushed);
   for(let k of [-1,1])curtain(5.93*side+(k===1?2.14:-3.13),7.602,.989)
   s(side*1.24,1.47,7.82,.14,2.94,.36,teak,oak);
   s(side*1.41,1.42,7.986,.038,.62,.028,gold,brushed);
   for(let j=0;j<7;j++)s(side*(1.91+j*.113),1.95,7.984,.05,3.9,.032,gold,oak)
  }
  wall(0,7.85,2.4,.3,teak,oak,2.92,1.03);
  s(0,2.902,7.85,2.25,.035,.086,sun,lamp);
  R8.plaque(g,0,3.43,8.008,'南庭 · 样板间','NAN TING   /   101',2.06);
  wall(-1,-4.29,.19,6.98);wall(-6.83,-.8,5.9,.18);wall(-1.51,-.8,1.2,.18);
  wall(-3,-.8,1.8,.18,teak,oak,2.8,1.15);
  wall(6.39,-2,6.78,.18,0xece1cc,stone);
  wall(3,-6.45,.18,2.7);wall(3,-2.66,.18,1.5);
  wall(3,-4.25,.18,1.7,teak,oak,2.8,1.15);
  for(let k of [-1,1]){
   b(-3+k*.91,1.4,-.8,.089,2.8,.242,teak,oak);
   b(3,1.4,-4.25+k*.85,.242,2.8,.089,teak,oak)
  }
  // Framed island prints and ceiling reveals.
  const art=R8.canvasTexture(512,320,(p,W,H)=>{
   p.fillStyle='#f8e6c3';p.fillRect(0,0,W,H);
   p.fillStyle='#ce6948';p.beginPath();p.arc(336,110,75,0,Math.PI*2);p.fill();
   for(let i=0;i<5;i++){
    p.fillStyle=['#deb074','#9ba97a','#528577','#35675f','#1b3938'][i];
    p.beginPath();p.moveTo(0,H);
    for(let j=0;j<=W;j++)p.lineTo(j,145+i*32+41*Math.sin(j*.011+2*i)+12*Math.cos(j*.025+2.64*i));
    p.lineTo(W,H);p.fill()
   }
   p.strokeStyle='#fce5ae';p.lineWidth=2;
   for(let k=0;k<6;k++){p.beginPath();p.arc(336,110,86+k*7,3.52,5.65);p.stroke()}
  },'海风手印');
  const leaves=R8.canvasTexture(520,278,(p,w,h)=>{
   p.fillStyle='#1f4847';p.fillRect(0,0,w,h);
   p.fillStyle='#fed9a1';p.beginPath();p.arc(285,113,70,0,2*Math.PI);p.fill();
   for(let j=0;j<11;j++){
    p.save();p.translate((j*217)%552,310);p.rotate(.65*Math.sin(j*1.103));
    let length=85+24*(j%6);
    p.fillStyle=['#527f68','#98b499','#c9855f','#dbc68a','#375e51'][j%5];
    p.beginPath();p.ellipse(0,-length*.5,37,length*.71,0,0,2*Math.PI);p.fill();
    p.strokeStyle='#eedfb8';p.lineWidth=1.76;p.beginPath();p.moveTo(0,0);p.lineTo(0,-length*1.08);
    for(let i=2;i<=8;i++)for(let f of [-1,1]){p.moveTo(0,-i*length*.11);p.lineTo(28*f,-i*length*.11-18)}
    p.stroke();p.restore()
   }
  },'榕叶夜景');
  const tide=R8.canvasTexture(512,288,(p,w,h)=>{
   const grad=p.createLinearGradient(0,0,0,h);
   grad.addColorStop(0,'#142637');grad.addColorStop(.67,'#537e91');grad.addColorStop(1,'#102d39');
   p.fillStyle=grad;p.fillRect(0,0,w,h);
   p.fillStyle='#ffefd2';
   for(let i=0;i<150;i++)p.fillRect((i*223)%w,(i*i*73)%182,i%2+1,1);
   p.beginPath();p.arc(298,124,34,0,Math.PI*2);p.fill();
   p.fillStyle='#153841';p.fillRect(0,179,w,109);
   for(let i=0;i<128;i++){
    p.fillStyle=i%3?'#848767':'#ebd6a8';p.fillRect(292+Math.sin(i*17)*i*.347,179+i*.78,6+i%17,1.05)
   }
   p.fillStyle='#1c3036';
   for(let x=0;x<w;x++)p.fillRect(x,Math.min(179,136+98*Math.sin(Math.PI*x/w)+9*Math.sin(x*.075)),1,52);
  },'卧室屏保 · 海上月升');
  for(const [x,y,z,w] of [[1,2.06,-7.69,3.02],[-6.56,1.92,-.618,3.75]]){
   b(x,y,z,w+.13,w*.625+.13,.126,0x735337,oak);
   R8.printOn(g,x>0?tide:art,x,y,z+.065,w,w*.625,0,false)
  }
  for(const [x,z,w,d] of [[-5.35,3.45,8.5,7.8],[-5.4,-4.35,8.2,6.57],[6.47,2.9,6.25,9.07],[6.47,-4.94,6.25,5.13],[1,-.1,3.43,14.86]]){
   b(x,3.89,z,w,.107,d,ivory);
   for(let k of [-1,1]){
    b(x+w*.47*k,3.827,z,.051,.033,d-.18,sun,lamp);
    for(let i of [-1,1]){
     disc(x+i*w*.33,3.82,z+k*d*.39,.11,.036,ink,brushed,12);
     disc(x+i*w*.33,3.794,z+k*d*.39,.079,.021,sun,lamp,12)
    }
   }
  }
  // Bronze escutcheons at the gallery and kitchen, and a key rail by the door.
  for(const [x,z] of [[-.891,-2.176],[-.891,-5.921],[2.888,-5.48]]){
   b(x,1.657,z,.096,.81,.165,ink,brushed);
   b(x,1.655,z,.114,.615,.131,sun,lamp)
  }
  b(-.878,1.744,-4.103,.052,1.449,2.371,0x77462e,oak);
  R8.printOn(g,art,-.843,1.744,-4.103,2.279,1.359,Math.PI*.5,false);
  b(1.927,1.53,7.646,1.024,.179,.113,teak,oak);
  for(let i=0;i<4;i++)b(1.55+i*.251,1.52,7.544,.047,.101,.138,gold,brushed);
  m.hoop(1.557,1.485,7.536,.055,.009,gold,brushed,'z',11);
  b(1.557,1.371,7.531,.077,.123,.025,pine,oak);
  fix(1,-7.24,3.18,.62,.653,teak,oak,.048,.17);
  for(let j=-2;j<=2;j++)b(1+j*.61,.538,-6.909,.574,.491,.045,pine,oak);
  plant(2.32,-6.43,1.39);stacks(.13,.826,-7.19);
  snapshot(9,1.377,.824,-7.29,.377);
  paper(13,.85,.827,-7.134,.254,.262,.21);
  rug(0,6.65,2.83,1.62,pine);
  // Living room, wrapping chaise and low reading cabinet.
  rug(-5.96,2.51,6.52,4.83,0xbc9472);
  fix(-6.58,-.26,5.55,.66,.53,teak,oak,.03,.095);
  for(let k=-3;k<=3;k++){
   b(-6.58+k*.77,.374,.077,.744,.43,.035,k===3?pine:ivory,oak);
   b(-6.58+k*.77,.41,.106,.12,.025,.03,gold,brushed)
  }
  stacks(-5.02,.63,-.266);plant(-8.99,.87,2.42);
  fix(-6.11,3.61,4.13,1.33,.35,0x274540,wool,.127);
  fix(-7.52,2.41,1.31,1.38,.49,pine,wool,.136);
  b(-6.11,.73,4.07,4.2,.94,.438,pine,wool,.159);
  for(let j=-1;j<=1;j++){
   let x=-6.11+j*1.3;
   b(x,.468,3.41,1.285,.289,1.02,pine,wool,.131);
   b(x,.93,3.84,1.28,.772,.346,0x487b6f,wool,.125,[-.15,0,0]);
   if(j){
    b(-6.11+j*2,.64,3.53,.29,.602,1.44,pine,wool,.112);
    cushion(x+j*.22,.926,3.394,.744,.736,.367,-j*.27,.173*j,j>0?3:8)
   }
  }
  for(const [x,z,r,h] of [[-5.84,1.78,.691,.41],[-4.77,2.04,.421,.525]]){
   disc(x,h*.5,z,r*.65,h,pine,oak,18);disc(x,h,z,r,.089,ivory,stone,28);
   solid(x,z,r*1.72,r*1.72,0,h+.04)
  }
  // Throw tucked behind the left cushion, the fringe hanging down the back.
  const path=[[3.576,.652],[3.605,.948],[3.68,1.23],[3.75,1.323],[3.926,1.356],[4.107,1.332],[4.269,1.249],[4.319,1.106],[4.334,.85],[4.343,.661],[4.361,.494]];
  function throwAt(u,v,i,j){
   let [z,y]=path[j],fold=.036*cc(u*24+v*.6)+.016*ss(11*u+2*v);
   return [-7.426+u*1.018-.242*v+.036*ss(v*3),y+(j>=8?.12*(u-.5)+.024*ss(20*u):0)+fold*ss(v*3.1),z+(j>5?.036+fold:0),.9+fold]
  }
  patch(2,23,path.length-1,throwAt);
  for(let j=0;j<29;j++){
   let [x,y,z]=throwAt(.022+j*.034,1,0,10);
   m.face([x,y,z],[x+.018,y,z],[x+.01,y-.098,z+.021],[x-.006,y-.102,z+.02],j%2?ivory:teak,wool)
  }
  snapshot(9,-7.795,.63,-.263,.424);snapshot(10,-7.369,.63,-.17,.321);
  for(let j=0;j<7;j++){
   const h=.255+.033*(j%4),x=-6.804+.067*j;
   b(x,.631+h/2,-.197,.061,h,.213,[pine,clay,gold,ivory][j%4],wool);
   b(x,.695,-.085,.045,.016,.013,ivory)
  }
  // A letter beside the open field guide, pencils and a pair of spectacles.
  b(-5.98,.48,1.767,.554,.042,.402,pine,wool,0,[0,.193,0]);
  b(-5.98,.513,1.767,.531,.038,.383,ivory,plain,0,[0,.193,0]);
  paper(15,-5.98,.535,1.767,.526,.373,.193);
  paper(13,-5.556,.46,2.041,.272,.314,-.247);
  b(-5.802,.465,2.117,.019,.019,.257,clay,oak,0,[0,.623,0]);
  for(let k of [-1,1]){
   const x=-6.039+k*.078;
   for(let j=0;j<12;j++){
    const a=j*tau/12,c=(j+1)*tau/12;
    m.pole([x+.064*cc(a),.547,1.789+.054*ss(a)],[x+.064*cc(c),.547,1.789+.054*ss(c)],.004,ink,brushed,4)
   }
   b(x+.055*k,.553,1.792,.007,.008,.146,ink,brushed)
  }
  b(-6.039,.55,1.789,.036,.008,.008,ink,brushed);
  paper(12,-4.136,.604,6.546,.421,.312,-.215);
  paper(13,-4.328,.609,6.349,.273,.208,.222);
  Haven.cup(m,-4.74,.57,2.04,clay);
  pendant(-6.05,1.9,2.89,.65);pendant(-5.16,1.94,2.63,.318);
  plant(-8.91,6.42,2.27);
  fix(-5.81,6.53,4.68,.95,.44,teak,oak,.042);
  b(-5.81,.51,6.53,4.71,.174,.961,ivory,wool,.071);
  for(let i=0;i<4;i++)b(-7.45+i*.26,.835,6.73,.253,.571,.285,[pine,clay,sage,pine][i],wool,.1,[-.25,0,0]);
  rest({x:-3.1,z:3.35,label:'坐在客厅沙发上',eye:[-5.82,1.317,3.121],portrait:[-3.53,1.66,.47],rise:.24,yaw:-.39,pitch:-.104,lying:false,r:1.72});
  rest({x:-5.3,z:5.52,label:'坐在窗边看树影',eye:[-5.3,1.316,6.767],portrait:[-2.48,1.52,5.32],rise:.206,yaw:2.79,pitch:.02,lying:false,r:1.35});
  // Suite. Ribbed oak, two-tone padded headboard and a folded indigo runner.
  const bed=-5.95;
  rug(bed,-4.92,5.44,4.63,0x7d9499);
  b(bed,1.83,-7.663,6.98,3.66,.156,0xa17753,oak);
  for(let i=-24;i<=24;i++)b(bed+i*.138,1.83,-7.548,.077,3.63,.085,teak,oak);
  b(bed,1.06,-7.417,5.465,1.96,.176,pine,wool,.075);
  b(bed,2.073,-7.465,5.45,.044,.058,sun,lamp);
  for(let j=-3;j<=3;j++)b(bed+j*.75,1.08,-7.305,.742,1.793,.157,0x4f7c71,wool,.069);
  b(bed,2.99,-7.449,2.79,1.331,.133,gold,brushed);
  R8.printOn(g,leaves,bed,2.99,-7.376,2.715,1.26,0,false);
  fix(bed,-5.685,2.91,3.04,.374,0x765032,oak,.073);
  b(bed,.339,-5.685,2.915,.029,3.051,sun,lamp,.014);
  b(bed,.554,-5.685,2.864,.379,3.012,ivory,wool,.174);
  // The pressed central area retains both avatars' contact heights. The loose
  // edges of the duvet and handloom blanket bend over the three exposed sides.
  function bedding(u,v,layer){
   let t=u*2-1,e=Math.max(0,(Math.abs(t)-.84)/.16),slope=Math.min(.84,Math.abs(t))/.84,
     side=Math.max(0,(Math.abs(t)-.48)/.52),x=Math.sign(t)*(1.39*slope+.129*(1-(1-e)**3)),
     z=layer===1?-5.36+v*1.004+.109*t+.029*ss(5*t+v):layer===2?-6.577+.386*v+.047*ss(6*t): -6.59+Math.min(v,.86)*2.708+.14*(1-(1-Math.max(0,v-.86)/.14)**3),
     toe=layer?0:Math.max(0,(v-.86)/.14),crease=.023*ss(20*t+z*4)+.016*cc(37*t+z*6),
     drop=.469*e**1.36+.426*toe**1.61-.346*e*toe,fold=side*(.048+crease+.025*ss(z*8+t*3)),
     h=.863-drop+fold+.031*ss(22*t)*toe+.003*ss(4*z+9*t);
   if(layer===1)h+=.041+.005*ss(12*v)+.006*side;
   if(layer===2)h+=.017+.052*ss(Math.PI*v)+.013*side;
   if(layer===1)x+=Math.sign(t)*.029*e;
   x+=e*.017*ss(20*z);z+=toe*.022*ss(27*t);
   return [bed+x,h,z,1-.2*e-.23*toe+side*crease]
  }
  patch(0,38,25,(u,v)=>bedding(u,v,0));
  patch(1,38,10,(u,v)=>bedding(u,v,1));
  patch(8,38,5,(u,v)=>bedding(u,v,2));
  for(let k=0;k<25;k++)for(let side of [0,1]){
   const [x,y,z]=bedding(side,.02+k*.039,1);
   m.face([x,y,z],[x,y,z+.017],[x+.01,y-.066-.014*ss(k),z+.031],[x+.01,y-.065-.014*ss(k),z+.02],0xdab483,wool)
  }
  solid(bed,-5.685,3.01,3.08,.374,.89,'seat');
  for(let i of [-1,1]){
   b(bed+i*.694,1.102,-7.018,1.299,.795,.286,ivory,wool,.129,[-.27,i*.07,0]);
   b(bed+i*.674,1.035,-6.845,1.225,.53,.289,0xe5d8bd,wool,.122,[-.34,i*.11,0]);
   cushion(bed+i*1.015,1.081,-6.637,.564,.455,.238,-i*.123,i*.151,i>0?3:4);
   let x=bed+i*2.057;
   fix(x,-6.755,.859,.813,.57,teak,oak,.048,.11);
   b(x,.698,-6.755,.869,.043,.837,ivory,stone);
   b(x,.426,-6.341,.727,.365,.047,0xc4936d,oak);
   b(x,.483,-6.307,.129,.021,.041,gold,brushed);
   pendant(x,-6.816,1.785,.271);
   if(i<0)stacks(x,.72,-6.71);else Haven.cup(m,x,.72,-6.71,pine)
  }
  snapshot(10,bed-2.199,.719,-6.994,.284);
  paper(13,bed+2.269,.725,-6.659,.171,.24,.138);
  fix(-1.58,-4.199,.9,6.011,3.61,0x987050,oak);
  for(let i=-3;i<=3;i++){
   const z=-4.199+.857*i;
   b(-2.062,1.814,z,.092,3.52,.842,i===1?pine:0xd3b085,oak);
   b(-2.121,1.292,z+.306,.04,.841,.031,gold,brushed)
  }
  plant(-8.827,-6.917,2.169);
  fix(-6.459,-1.294,4.435,.677,.71,teak,oak,.034,.129);
  b(-6.459,.852,-1.294,4.511,.048,.705,ivory,stone);
  stacks(-7.927,.881,-1.341);
  for(let j=-1;j<=1;j++){
   const x=-5.09+j*.246,ht=.367+j*.091;
   disc(x,.879+ht*.5,-1.355,.112,ht,[pine,ivory,clay][j+1],stone,14);
   disc(x,.904+ht,-1.355,.062,.058,gold,brushed,12)
  }
  for(let i=0;i<3;i++)b(-6.525,2.165,-.975,3.37-i*.106,1.898-i*.103,.101+i*.009,[ink,gold,0x252e32][i],i===1?brushed:plain);
  R8.printOn(g,tide,-6.525,2.165,-1.044,3.088,1.589,Math.PI,true);
  rest({x:-4.05,z:-4.9,label:'躺下休息',eye:[-5.95,1.28,-6.062],portrait:[-3.64,2.38,-4.44],yaw:-2.971,pitch:.18,lying:true,r:1.64});
  // Family kitchen. Induction hob, sink, island and four place settings.
  function tap(x,y,z){
   m.pipe([[x,y,z],[x,y+.307,z],[x,y+.38,z+.084],[x,y+.387,z+.235],[x,y+.273,z+.313]],.017,gold,brushed,7,11);
   disc(x,y+.016,z,.049,.031,ink,brushed,10)
  }
  function bottle(x,y,z,h,c){
   disc(x,y+h*.49,z,h*.178,h*.98,c,plain,12);
   disc(x,y+h*.606,z,h*.181,h*.381,0xf6debe,plain,12);
   disc(x,y+h*1.102,z,h*.087,h*.246,gold,brushed,10)
  }
  fix(3.81,-1.374,1.206,.972,2.712,ink,brushed,.041);
  for(let i of [-1,1]){
   b(3.81+i*.295,1.615,-.85,.581,2.12,.075,0x63716d,brushed);
   b(3.81+i*.063,1.425,-.792,.029,.893,.04,gold,brushed)
  }
  b(3.81,.302,-.85,1.17,.451,.075,0x63716d,brushed);
  fix(7.05,-1.451,5.159,.813,.926,teak,oak);
  b(7.05,.947,-1.441,5.192,.091,.918,ivory,stone);
  b(7.05,1.536,-1.866,5.16,1.097,.052,0x6b9185,stone);
  b(7.05,2.53,-1.622,5.167,.911,.49,teak,oak);
  for(let i=-3;i<=3;i++){
   const x=7.05+i*.733;
   b(x,.478,-1.034,.715,.825,.049,i===-2?ink:pine,oak);
   b(x,.772,-.998,.365,.019,.035,gold,brushed);
   b(x,2.54,-1.352,.72,.895,.061,ivory,oak)
  }
  b(7.05,2.05,-1.41,5.111,.044,.068,sun,lamp);
  b(5.584,1.009,-1.421,1.226,.028,.681,ink,brushed,.013);
  for(let i of [-1,1]){
   disc(5.584+i*.294,1.029,-1.431,.227,.012,0x6a7671,brushed,22);
   disc(5.584+i*.294,1.037,-1.431,.213,.011,ink,brushed,22)
  }
  disc(5.871,1.163,-1.431,.174,.259,0xc06943,brushed,20);
  disc(5.871,1.31,-1.431,.186,.048,ivory,brushed,20);
  disc(5.871,1.345,-1.431,.059,.048,ink,brushed,10);
  for(let i=0;i<4;i++)bottle(6.59+i*.159,1,-1.59,.297+.055*(i%2),[clay,ink,sage,pine][i]);
  b(8.166,1.006,-1.359,1.127,.03,.587,0x87918c,brushed,.013);
  b(8.166,1.024,-1.359,1.021,.018,.488,ink,brushed);
  tap(8.166,.989,-1.725);
  fix(6.96,1.09,4.22,1.152,1.006,teak,oak);
  for(let j=-15;j<=15;j++)b(6.96+.133*j,.51,1.678,.076,.938,.039,0xd9af85,oak);
  b(6.96,1.035,1.09,4.43,.093,1.311,ivory,stone,.029);
  for(let j=-1;j<=1;j++)pendant(6.96+j*1.603,1.09,2.438,.297);
  disc(8.06,1.109,1.145,.323,.057,pine,stone,21);
  for(let i=0;i<6;i++){
   let a=1.257*i;m.bulb(8.06+(i===5?0:.178)*Math.cos(a),i===5?1.296:1.218,1.145+(i===5?0:.178)*Math.sin(a),.102,.098,.101,i%2?0xe4a041:0xb95439)
  }
  const dx=6.403,dz=4.846;
  rug(dx,dz,5.229,4.406,sage);
  fix(dx,dz,3.243,1.469,.122,teak,oak,.058,.745);
  for(let i of [-1,1]){
   fix(dx+i*1.145,dz,.155,1.086,.75,pine,oak);
   for(let j of [-1,1]){
    const x=dx+i*.828,z=dz+j*1.134;
    fix(x,z,.791,.792,.18,pine,wool,.083,.386);
    b(x,.826,z+j*.324,.784,.669,.173,0x497869,wool,.084,[j*.107,0,0]);
    for(let a of [-1,1])for(let k of [-1,1])b(x+.297*a,.212,z+.31*k,.057,.41,.054,teak,oak);
    solid(x,z,.734,.728,0,1.072,'seat');
    let v=dz+.443*j;
    disc(x,.883,v,.229,.027,ivory,stone,23);disc(x,.902,v,.177,.013,0xcbd3be,plain,21);
    for(let f of [-1,1])b(x+.289*f,.891,v,.031,.023,.369,gold,brushed)
   }
  }
  for(let i of [-1,1])pendant(dx+i*.633,dz,2.187,.476);
  bottle(dx,.875,dz,.497,clay);
  for(let i=0;i<7;i++){
   let a=2.4*i,u=dx+.23*Math.cos(a),v=dz+.23*Math.sin(a),y=1.68+.109*Math.sin(1.729*i);
   m.pole([dx,1.45,dz],[u,y,v],.008,pine,plain,5);
   for(let j=0;j<5;j++){
    let a=j*tau/5,x=u+.043*cc(a),z=v+.043*ss(a);
    m.face([u,y,v],[x-.017*ss(a),y+.029,z+.017*cc(a)],[x+.016*cc(a),y+.047,z+.016*ss(a)],[x+.017*ss(a),y+.029,z-.017*cc(a)],i%2?0xffdeb1:0xde8053)
   }
  }
  plant(8.967,6.277,2.153);
  // Bath suite, shower screen and a tiled privacy wall.
  b(6.401,.012,-4.913,6.625,.025,5.626,0xd1cab6,stone);
  b(6.401,1.961,-7.725,6.627,3.906,.074,0x4f766d,stone);
  fix(4.917,-7.12,3.169,.901,.548,teak,oak,.034,.312);
  b(4.917,.869,-7.12,3.24,.079,.947,ivory,stone,.022);
  for(let j of [-1,1]){
   let x=4.917+.81*j;
   b(x,1.022,-7.043,1.02,.219,.593,ivory,plain,.092);
   b(x,1.132,-7.043,.871,.026,.455,0xc5ccbf,stone,.012);
   tap(x,.911,-7.447);
   for(let i=0;i<3;i++)b(x,2.205,-7.618+.029*i,1.211-.087*i,1.776-.091*i,.109,[sun,gold,0x85aaa5][i],[lamp,brushed,brushed][i],0)
  }
  bottle(4.833,.909,-7.297,.274,clay);bottle(5.042,.909,-7.31,.231,pine);
  wall(6.97,-6.362,.048,2.524,0xc3dfd6,shadedGlass,.025,2.787,'glass');
  wall(7.57,-5.103,1.25,.046,0xc3dfd6,shadedGlass,.025,2.787,'glass');
  for(let z of [-7.59,-5.11])b(6.97,1.406,z,.062,2.805,.061,gold,brushed);
  b(8.416,1.42,-7.59,.045,2.31,.052,gold,brushed);
  b(8.416,2.544,-7.081,.045,.051,1.069,gold,brushed);
  disc(8.416,2.498,-6.583,.257,.063,ink,brushed,16);
  b(8.416,1.096,-7.481,.47,.074,.311,gold,brushed);
  for(let j=0;j<7;j++)b(8.416,.029,-6.486+j*.039,.817,.01,.016,ink,brushed);
  fix(8.19,-3.237,2.919,1.574,.782,ivory,plain,.296);
  b(8.19,.779,-3.237,2.638,.072,1.304,0xb1d8ce,stone,.035);
  tap(8.19,.781,-3.944);
  fix(4.583,-2.727,.822,.946,.447,ivory,plain,.192);
  b(4.583,.714,-2.337,.759,.583,.233,ivory,plain,.081);
  b(4.583,.461,-2.833,.796,.074,.789,0xc8d3c6,plain,.034);
  for(let j=0;j<3;j++)b(5.993,.103+j*.168,-2.595,.889,.177,.591,j%2?pine:ivory,wool,.081)
  // A note, a pair of instant prints held by enamel magnets and a folded towel.
  for(let [id,x,y,a] of [[9,3.526,2.179,.101],[10,4.055,1.821,-.092],[14,3.558,1.623,-.179]]){
   paper(id,x,y,-.807,.294,.335,a,true);
   b(x,y+.155,-.79,.047,.047,.027,id===9?gold:clay,brushed)
  }
  patch(5,12,5,(u,v,i,j)=>{
   let [z,y]=[[1.228,1.09],[1.669,1.09],[1.767,1.096],[1.797,.974],[1.807,.773],[1.827,.647]][j];
   return [5.268+u*.617+.043*ss(3*v),y+.009*ss(21*u)+.016*ss(14*u)*v,z+.026*ss(14*u)*v]
  });
  b(6.139,1.105,1.107,.726,.046,.407,teak,oak,0,[0,-.136,0]);
  b(6.284,1.14,1.239,.283,.019,.064,0xbac1b6,brushed,0,[0,-.12,0]);
  b(6.052,1.146,1.207,.179,.047,.058,pine,oak,0,[0,-.12,0]);
  for(let i=0;i<4;i++){
   let x=5.977+.076*i,z=1.04+.028*ss(i*2);
   disc(x,1.146,z,.081,.034,0xe1a738,plain,14);disc(x,1.168,z,.073,.012,0xffe0a2,plain,14)
  }
  // The washstand glass samples a simplified reflected room in the view
  // direction. No secondary render pass or mirror camera.
  const silver=R8.phong('南庭 · 银镜',0xffffff,94,0x9faeaa,{vertexColors:true});
  silver.customProgramCacheKey=()=>'hood-bath-silver';
  silver.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 mirrorLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mirrorLocal=position;');
   sh.fragmentShader='varying vec3 mirrorLocal;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 dir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
   dir=normalize(vec3(-dir.x,-dir.y,max(dir.z,.01)));
   vec3 span=mix(vec3(3.10,.05,-7.68),vec3(9.75,3.87,-2.13),step(vec3(.0),dir));
   vec3 travel=(span-mirrorLocal)/(dir+vec3(.00001));
   vec3 hit=mirrorLocal+dir*min(travel.z,min(travel.x,travel.y));
   vec3 tint=vec3(.72,.77,.71)*(.7+.25*smoothstep(.1,3.7,hit.y));
   if(hit.y<.07)tint=vec3(.43,.47,.44);
   if(hit.x<3.12&&hit.z< -3.44&&hit.z> -5.09&&hit.y<2.83)tint=vec3(.27,.209,.146);
   if(hit.x>6.89)tint=mix(tint,vec3(.21,.44,.49),.47);
   float groove=abs(fract(hit.y*1.18)-.5);
   tint*=.91+.09*smoothstep(0.,.013,groove);
   float streak=abs(fract((mirrorLocal.x-mirrorLocal.y*.377)*.34+dir.x*.21)-.5);
   diffuseColor.rgb=tint+vec3(.13)*(1.-smoothstep(.013,.098,streak));
   `)
  };
  for(let j of [-1,1])b(4.917+.81*j,2.205,-7.495,1.026,1.586,.008,0xffffff,silver);
  b(9.675,1.671,-4.133,.124,.043,1.117,gold,brushed);
  patch(3,16,4,(u,v)=>[9.585+.029*ss(u*22),1.689-v*.821+.014*ss(22*u),-4.578+u*.729]);
  const printed=new T.BufferGeometry();
  for(const [id,a,n] of [['position',pts,3],['uv',tex,2],['color',colors,3]])printed.setAttribute(id,new T.Float32BufferAttribute(a,n));
  printed.setIndex(indices);printed.computeVertexNormals();printed.computeBoundingSphere();
  R8.draw(g,printed,R8.phong('南庭 · 织物与纸',0xffffff,11,0x151412,{vertexColors:true,map:pages}),'手织软装与旧信',false);
 }

// 琉光温室 · three stepped glass vaults over an open promenade and a lily court.
function conservatory(q){
 const {m,g,solid,lamp,shell:s,rest}=q;
 const {brushed,travertine,ipe,plain,softGlass,shadedGlass,hash}=R8;
 const bronze=0xa57e51,frameTint=0x355952,pale=0xe6dcbe,glow=0xffdda1;
 const eave=5.25,end=15.57,bay=11.18;
 const leaves=[0x205747,0x638b42,0x3e7650,0x8eaa48,0x276a52,0x4a8755];
 const half=[-1,1];
 s.panel(0,-.08,0,45.4,.16,32,0xd3ccaf,travertine);
 solid(0,0,45.4,32,-.16,0,'slab');
 // Barrel vaults. Purlins and end walls share the sampled arcs of the ribs.
 for(let n=-1;n<=1;n++){
  const cx=n*bay*1.5,r=n?bay*.5:bay,rise=n?5.62:11.4,N=n?10:16;
  const arc=Array.from({length:N+1},(_,j)=>[cx-r*cos(PI*j/N),eave+rise*sin(PI*j/N)]);
  for(let j=-4;j<=4;j++){
   const z=end*j/4;
   s.pipe(arc.map(([x,h])=>[x,h,z]),j%2?.094:.163,j%2?bronze:pale,brushed,6,N);
   if(!n&&!(j%2))s.pipe(arc.map(([x,h])=>[x*.989,h-.14,z]),.036,glow,lamp,4,N);
  }
  for(let i=1;i<=N;i++){
   const [x,h]=arc[i-1],[u,v]=arc[i];
   s.face([x,h,-end],[x,h,end],[u,v,end],[u,v,-end],i%3?0x91cbd2:0xb2dfda,shadedGlass);
   s.panel(x,h,0,.098,.102,2*end,frameTint,brushed);
   solid((x+u)/2,0,u-x,2*end,Math.min(h,v)-.08,Math.max(h,v)+.14,'roof');
   for(const d of half){
    const z=d*end;
    s.face([x,eave,z],[x,h,z],[u,v,z],[u,eave,z],0xb0d9d0,softGlass);
    if(i>1)s.panel(x,(eave+h)*.5,z,.073,h-eave,.113,frameTint,brushed);
   }
  }
 }
 for(const d of half){
  const z=d*end;
  for(const a of half){
   const x=a*bay*2;
   if(d===1){
    s.face([x,0,-end],[x,eave,-end],[x,eave,end],[x,0,end],0x95cdbf,softGlass);
    solid(x,0,.32,end*2,0,eave,'glass');
    for(const y of [.26,3.32,eave])s.panel(x,y,0,.2,y===.26?.52:.175,2*end,frameTint,brushed);
    for(let j=-4;j<=4;j++){
     const v=end*j/4;
     s.panel(x,eave/2,v,.24,eave,.19,frameTint,brushed);
     s.panel(x/2,eave/2,v,.27,eave,.26,pale,brushed);
     s.panel(x/2,.36,v,.42,.72,.44,bronze,brushed);
     solid(x/2,v,.4,.42,0,eave);
    }
   }
   const l=d===1?2.45:0,w=bay*2-l;
   s.face([a*l,0,z],[x,0,z],[x,eave,z],[a*l,eave,z],0x93e0d4,softGlass);
   solid(a*(l+w*.5),z,w,.27,0,eave,'glass');
   s.panel(a*(l+w*.5),.265,z,w,.53,.24,frameTint,brushed);
   s.panel(a*(l+w*.5),3.39,z,w,.093,.13,bronze,brushed);
   for(let i=0;i<7;i++)s.panel(a*(l+w*i/7),eave/2,z,.113,eave,.17,frameTint,brushed);
   for(const x0 of [2.58,5.67,8.56,11.5,14.4,17.25,20.12]){
    m.panel(x0*a,1.12,z,2.54,.077,.04,0xb5ac82,brushed);
   }
  }
  s.panel(0,eave,z,4*bay,.28,.31,frameTint,brushed);
  s.panel(0,eave-.135,z-d*.13,4*bay,.045,.065,glow,lamp);
  s.panel(2.57*d,1.97,end,.39,3.94,.71,pale,travertine);
  s.panel(2.39*d,1.97,end+.34,.056,3.94,.046,glow,lamp);
  for(let j of [-3,-1,1,3]){
   const x=d*bay,z=j*end/4;
   for(let k=0;k<3;k++){
    const a=k*2.094+j;
    for(let t=0;t<9;t++){
     const angle=t*2.4+a;
     blade(m,x+.18*cos(a),5.27-.19*t,z+.18*sin(a),angle,.53,-.47,.12,.144,leaves[(t+k)%6],2);
    }
   }
   s.disc(x,3.29,z,.228,.31,glow,lamp,8);
   s.disc(x,3.49,z,.25,.09,bronze,brushed,8);
  }
  s.panel(3.19*d,.005,9,.19,.01,13.95,0x36605b,plain);
  m.panel(3.36*d,.007,9,.043,.01,13.95,bronze,brushed);
  for(let j=-7;j<=7;j++)m.panel(11.24*d,.004,2*j,22.47,.008,.018,0xaa9c84);
 }
 s.panel(0,4.43,end,6,1.53,.74,frameTint,brushed);
 s.panel(0,3.65,end,6,.04,.7,glow,lamp);
 solid(0,end,6,.74,3.63,eave);
 R8.plaque(g,0,4.43,end+.38,'琉 光 温 室','THE PALM HOUSE    /    榕荫里',5.27,0,{bg:'#1f443f'});
 // Folded leaf blades, with an arched midrib and uneven reflex at the tips.
 function blade(batch,x,y,z,a,len,up,bend,w,c,steps){
  const u=cos(a),v=sin(a);
  let l,p,r;
  for(let j=0;j<=steps;j++){
   const t=j/steps,curve=sin(PI*t),h=y+up*t+bend*curve;
   const dx=x+u*len*t,dz=z+v*len*t,b=w*(curve+.017);
   const ll=[dx-v*b,h+b*.24,dz+u*b],pp=[dx,h,dz],rr=[dx+v*b,h+b*.48,dz-u*b];
   if(j){
    batch.face(l,ll,pp,p,c);
    batch.face(p,pp,rr,r,c);
   }
   l=ll;p=pp;r=rr;
  }
 }
 function grove(x,z,h,j){
  const phase=j*2.37,dx=cos(phase),dz=sin(phase);
  const hx=abs(x)<10?x*.768+dx*.24:x+dx*.73,hz=z+dz*.73;
  s.pipe([[x,.5,z],[x+dx*.51,h*.38,z+dz*.51],[hx,h,hz]],.192,0x897347,ipe,7,7);
  for(let i=0;i<12;i++){
   const a=phase+i*2.399,scale=2.15+hash(i,j)*1.39;
   blade(s,hx,h,hz,a,scale,2.1-i*.39,1.19,.43+hash(i+3,j)*.32,leaves[(i+j)%6],6);
   if(i<7)m.pole([hx,h,hz],[hx+cos(a)*scale*.32,h+1.011+(2.1-i*.39)*.32,hz+sin(a)*scale*.32],.033,0xafb876,plain,5);
  }
  // Understory fans beneath taller palms, with a lower band of red heliconias.
  for(let k=0;k<3;k++){
   const phi=2.094*k+phase,px=x+cos(phi)*1.51,pz=z+sin(phi)*1.68;
   const height=1.83+hash(k,j)*1.44;
   for(let t=0;t<8;t++){
    const a=phi+t*2.398;
    blade(s,px,.64,pz,a,.48+t*.217,height+1.36-t*.355,.52,.286,[0x316a55,0x4f945e,0x7ca145,0x367852][(k+t)%4],4);
   }
   for(let t=0;t<7;t++){
    const a=phi+t*2.398;
    blade(m,px+cos(phi)*.56,1.96+t*.075,pz+sin(phi)*.56,a,.262,.292,.018,.115,t%2?0xfa6a40:0xffbc32,2);
   }
   m.pole([px,.64,pz],[px+cos(phi)*.56,2.48,pz+sin(phi)*.56],.025,0x8e9c46,plain,4);
  }
  for(let k=0;k<12;k++){
   const a=phase+2.399*k,b=k<5?1.06:2.16;
   const px=x+cos(a)*b,pz=z+sin(a)*b,scale=.53+hash(j,k)*1.09;
   for(let t=0;t<8;t++){
    const angle=t*2.4+a;
    blade(t<3?s:m,px,.61,pz,angle,scale*(.48+t*.072),scale*(1.68-t*.214),.34,scale*.185,leaves[(j+2*k+t)%6],3);
   }
   if(k%2)continue;
   const top=1.38+scale*.31;
   m.pole([px,.64,pz],[px+.14,top,pz],.018,0x527431,plain,4);
   for(let i=0;i<5;i++)blade(m,px+.14,top,pz,a+1.26*i,.27,.22+hash(k,i)*.3,.018,.092,i%2?0xffaa26:0xe6643d,2);
  }
 }
 // Stone planters with clipped corners. Narrower end slabs follow the cut.
 function pool(x,z,w,d,isWater,j){
  const cut=.94,h=isWater?.52:.67;
  const ring=[[-w+cut,-d],[w-cut,-d],[w,-d+cut],[w,d-cut],[w-cut,d],[-w+cut,d],[-w,d-cut],[-w,-d+cut]];
  const at=(i,y,scale=1)=>[x+ring[i%8][0]*scale,y,z+ring[i%8][1]*scale];
  for(let i=0;i<8;i++){
   s.face(at(i,0),at(i,h),at(i+1,h),at(i+1,0),pale,travertine);
   s.face(at(i,h),at(i,h,.917),at(i+1,h,.917),at(i+1,h),0x986641,ipe);
   s.face(at(i,h,.917),at(i,h-.063,.917),at(i+1,h-.063,.917),at(i+1,h,.917),bronze,brushed);
   s.face(at(i,h-.063,.917),at(i+1,h-.063,.917),[x,h-.063,z],[x,h-.063,z],isWater?0x397f75:0x514936,isWater?brushed:plain);
   m.pole(at(i,.158,1.001),at(i+1,.158,1.001),.02,glow,lamp,4);
  }
  solid(x,z,w*2,d*2-cut*2,0,h,'wall');
  solid(x,z,w*2-cut*2,d*2,0,h,'wall');
  for(const a of half)for(const b of half)solid(x+a*(w-cut*.5),z+b*(d-cut*.5),cut*1.414,.084,0,h,'wall',45*a*b);
  if(!isWater)grove(x,z,abs(x)<10?8.06+j*.31:4.35+hash(j,7)*1.48,j);
 }
 for(const d of half){
  for(const a of half)pool(d*16.62,a*8.31,3.84,4.58,false,(d+1)+(a+1)/2);
  pool(d*6.95,7.44,2.96,3.32,false,d===1?4:5);
  pool(d*6.95,-10.75,2.96,3.11,false,d===1?6:7);
 }
 pool(0,-2.64,3.38,4.87,true,0);
 // A two-tier bronze lotus fountain and suspended light rings on tension wires.
 const f=-2.64;
 s.disc(0,1.28,f,.177,1.77,bronze,brushed,12);
 solid(0,f,2.45,2.45,.44,2.98);
 for(let j=0;j<2;j++){
  const h=1.13+j*.94;
  for(let i=0;i<12;i++){
   const a=i*PI/6+j*.45,l=1.26-j*.56;
   blade(s,0,h,f,a,l,.71,-.16,.162*l,i%2?bronze:0xd5b269,4);
   if(i%2===0)m.pipe([[cos(a)*l,h+.68,f+sin(a)*l],[cos(a)*(l+.22),h+.6,f+sin(a)*(l+.22)],[cos(a)*(l+.42),j?1.56:.46,f+sin(a)*(l+.42)]],.033,0xcdffff,shadedGlass,5,5);
  }
  s.disc(0,h+.36,f,.154,.84,glow,lamp,8);
  const r=2.26+j*1.27,y=7.71+j*1.33;
  s.hoop(0,y,f,r,.092,bronze,brushed,'y',30);
  s.hoop(0,y-.095,f,r,.039,glow,lamp,'y',30);
  for(let k=0;k<4;k++){
   const u=cos(k*PI/2+.785),v=sin(k*PI/2+.785);
   s.pole([r*u,y,f+r*v],[r*u,16.35,v>0?0:-end/4],.022,frameTint,brushed,4);
  }
 }
 for(let i=0;i<26;i++){
  const a=i*2.399,r=.68+.23*hash(i,12),x=3*r*cos(a),z=f+4.48*r*sin(a);
  m.disc(x,.478+i*.0008,z,.12+hash(i,17)*.226,.017,i%2?0x72a858:0x497435,plain,10);
  if(i%3===0)for(let j=0;j<8;j++)blade(m,x,.5,z,j*.785,.155,.12+.06*(j%2),-.036,.061,j%2?0xffbea6:0xffefc4,2);
 }
 // Seats face the lotus pool. Stand-up points keep the cross aisle open.
 for(const d of half){
  const x=d*8.56;
  for(const t of half)m.panel(x,.204,t*1.38,.74,.408,.25,pale,travertine);
  for(let i=-3;i<=3;i++)m.panel(x+i*.119,.465,0,.105,.115,3.92,0xc19367,ipe);
  for(let i=0;i<4;i++)m.panel(x+d*(.413+i*.025),.607+i*.123,0,.11,.107,3.92,0xb68156,ipe);
  for(const t of half)m.panel(x+d*.48,.667,t*1.38,.115,.762,.09,bronze,brushed);
  m.panel(x,.343,0,.72,.057,3.83,glow,lamp);
  solid(x,0,1.04,3.92,0,1.048,'seat');
  rest({x:d*7.31,z:0,label:'坐看睡莲',eye:[x-.185*d,1.35,0],portrait:[d*5.41,1.72,1.49],yaw:-d*1.27,pitch:.057,lying:false,r:1.64});
 }
}


 // The five interiors share a joinery kit but have independent layouts, palettes and signs.
 function shopFit(q,k){
  const {m,g,solid,lamp}=q,{panel:b,disc:d,pole,face}=m;
  const {oak,wool,travertine:stone,brushed:steel,plain,hash}=R8;
  const gold=0xc18a51,milk=0xffefce,ink=0x243737,ash=0xb18158,white=0xf6f2e6;
  const [wall,tint,accent,legend,sub]=[
   [0x2c6572,0xb3dada,0xefab54,'白沫洗衣  /  自助区','01  分类洗涤     02  低温烘干     03  折好带回家'],
   [0x345a49,0xe4d0be,0xeb9789,'今日花束','小雏菊     洋桔梗     香槟玫瑰      ·      每晨新剪'],
   [0x764345,0xefd5b6,0xbd7762,'南风造型室','洗护     ·     修剪     ·     头皮护理     ·     指尖上色'],
   [0x883828,0xf8d899,0xec9b3e,'今日小灶','香煎鲈鱼饭      柚子冷面      椰香南瓜汤      桂花米糕'],
   [0x263b4a,0x79a89d,0xf29b46,'晨光训练室','热身拉伸     /     慢跑     /     自由力量     /     放松']
  ][k],sides=[-1,1];
  const hitBox=(x,z,w,l,h)=>solid(x,z,w,l,0,h,'furniture');
  // Large lettering and a small sunset emblem above the service area.
  b(0,1.96,-5.72,17.24,3.92,.14,wall);
  hitBox(0,-5.62,17.24,.34,3.92);
  b(0,.93,-5.60,17.2,1.86,.11,tint,oak);
  for(const y of [.103,1.86,3.79])b(0,y,-5.506,17.22,.066,.097,gold,steel);
  for(let i=-18;i<=18;i++)b(i*.46,.98,-5.539,.019,1.68,.039,wall);
  const titleTex=R8.canvasTexture(896,208,(p,w,h)=>{
   p.fillStyle='#'+wall.toString(16).padStart(6,'0');p.fillRect(0,0,w,h);
   p.fillStyle='#'+accent.toString(16).padStart(6,'0');
   p.beginPath();p.arc(102,99,60,Math.PI,2*Math.PI);p.fill();
   p.fillStyle='#fee5bb';
   for(let i=0;i<4;i++)p.fillRect(43+9*i,109+i*14,118-18*i,5);
   p.font='600 70px "PingFang SC",sans-serif';p.fillStyle='#fff1d5';
   p.fillText(legend,210,92,640);
   p.font='36px "PingFang SC",sans-serif';p.fillText(sub,210,163,640)
  },legend);
  b(0,3.031,-5.51,5.8,1.373,.17,gold,steel);
  R8.printOn(g,titleTex,0,3.031,-5.414,5.71,1.325);
  for(const s of sides)for(let i=0;i<15;i++)b(s*(3.18+.37*i),2.85,-5.57,.052,1.75,.11,ash,oak);
  b(0,.018,4.95,3.2,.033,1.45,wall,wool);
  for(const s of sides)b(s*1.37,.038,4.95,.042,.008,1.38,tint,wool);
  function pendant(x,z,y){
   d(x,(3.94+y)/2,z,.014,3.94-y,ink,steel,6);
   d(x,y+.14,z,.126,.16,gold,steel,10);
   d(x,y,z,.318,.191,wall,steel,16);
   d(x,y-.098,z,.323,.025,gold,steel,16);
   d(x,y-.122,z,.272,.041,milk,lamp,16)
  }
  function desk(x,z,w,register=false){
   b(x,.464,z,w-.23,.928,.868,wall,oak);
   for(let i=.22;i<w-.14;i+=.148)b(x-w/2+i,.47,z+.448,.055,.779,.065,ash,oak);
   b(x,.115,z+.45,w-.196,.058,.053,gold,steel);
   b(x,.938,z,w,.099,1.02,white,stone);
   hitBox(x,z,w,1.02,.988);
   if(register){
    b(x+.45,1.017,z,.38,.06,.26,ink,steel);
    b(x+.45,1.139,z,.102,.24,.074,ink,steel);
    b(x+.45,1.255,z,.485,.31,.047,ink,steel,0,[-.22,0,0]);
    b(x+.45,1.26,z+.026,.444,.27,.014,0x95cac8,plain,0,[-.22,0,0]);
    b(x+.45,1.25,z+.041,.268,.041,.011,milk,lamp,0,[-.22,0,0])
   }
  }
  function bottles(x,y,z,count){
   for(let i=0;i<count;i++){
    let a=x+i*.159,h=.19+.134*hash(i,k+1),c=[wall,accent,tint,milk][i%4];
    d(a,y+h/2,z,.063,h,c,plain,8);
    d(a,y+h+.033,z,.037,.066,gold,steel,8);
    d(a,y+h*.49,z,.064,.07,white,plain,8)
   }
  }
  function towels(x,y,z){
   for(let j=0;j<4;j++){
    b(x,y+j*.095+.047,z,.642,.094,.374,j%2?tint:white,wool);
    b(x+.21,y+j*.095+.047,z,.03,.096,.38,accent,wool)
   }
  }
  function bench(x,z,side){
   b(x,.21,z,.78,.42,3.26,ash,oak);
   b(x+side*.342,.67,z,.159,.78,3.25,wall,wool);
   for(let i=-1;i<=1;i++){
    b(x-side*.09,.475,z+i*1.075,.689,.16,1.048,tint,wool);
    if(i)b(x+side*.114,.78,z+i*1.199,.216,.457,.455,i>0?accent:milk,wool,.066,[.13,0,side*.21])
   }
   hitBox(x,z,.89,3.26,1.06)
  }
  function discFront(x,y,z,r,len,c,mat=steel,n=16){
   pole([x,y,z-len*.5],[x,y,z+len*.5],r,c,mat,n)
  }
  // Project the painted opposite wall along the reflected view direction.
  // One shared batch per room, no second scene render or frame buffer.
  function silvering(){
   const t=R8.canvasTexture(1024,384,(p,w,h)=>{
    const rect=(x,y,l,r,c)=>{p.fillStyle=c;p.fillRect(x,y,l,r)};
    const grad=p.createLinearGradient(0,0,0,h);
    for(const [v,c] of [[0,'#d4c8ad'],[.35,'#aaa79b'],[.61,'#848578'],[1,'#4d5559']])grad.addColorStop(v,c);
    rect(0,0,w,h,grad);
    for(let i=0;i<8;i++)rect(0,280+i*14,w,2,'#535d6377');
    // Front glazing, tree crowns, striped canopy and street pavement.
    const sky=p.createLinearGradient(0,111,0,252);
    sky.addColorStop(0,'#67a0bb');sky.addColorStop(.53,'#f1efdb');sky.addColorStop(1,'#ebc698');
    rect(234,107,556,150,sky);
    p.save();p.beginPath();p.rect(234,107,556,145);p.clip();
    for(let i=0;i<15;i++){
     const x=232+40*i,y=116+64*hash(i,3);
     rect(x,y,4,201-y,'#62533e');
     for(let j=0;j<40;j++){
      p.fillStyle=['#5d7758','#537046','#8c9d5a','#b6b765'][j%4];
      p.beginPath();p.arc(x+55*hash(i,j)-28,y+36*hash(j,i)-18,3+14*hash(i+1,j),0,Math.PI*2);p.fill()
     }
    }
    rect(234,202,556,10,'#5a6847');rect(234,222,556,12,'#8e928c');
    for(let i=0;i<34;i++)rect(234+17*i,107,17,21,i%2?'#334e53':'#f2dbbd');
    for(let i=0;i<=10;i++)rect(234+55.6*i,107,4,150,'#374248');
    p.restore();
    for(const x of [0,792]){
     rect(x,111,232,144,'#bac0b8');rect(x,200,232,55,'#7d7c72');
     for(let i=0;i<4;i++)rect(x+17+i*53,137,32,47,i%2?'#987969':'#637b78')
    }
    for(let i=0;i<6;i++)rect(17+i*170,67,138,6,'#fff0ce');
    for(const x of [279,626]){
     rect(x,219,126,44,k===2?'#8a5351':'#354855');
     rect(x-4,212,134,8,'#ece3d1');
     for(let j=0;j<11;j++)rect(x+6+j*11,222,3,37,'#ac8e6e');
     for(let j=0;j<6;j++)rect(x+18+j*9,200-7*hash(x,j),6,19,j%2?'#856448':'#e1cf9f')
    }
    const gleam=p.createLinearGradient(0,0,w,h);
    for(let i=0;i<30;i++)gleam.addColorStop(i/29,i%3?'#cee6ee17':'#fffcf856');
    rect(0,0,w,h,gleam)
   },'街景与窗影');
   const a=new T.MeshBasicMaterial({map:t,side:T.DoubleSide});
   a.name='银镜';a.customProgramCacheKey=()=>'hood-silver-9';
   a.onBeforeCompile=shader=>{
    shader.uniforms.mirrorNight=nightMix;
    const vary='varying vec2 paneXY; varying vec3 paneEye;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     paneXY=position.xy;
     paneEye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
    `);
    shader.fragmentShader=vary+'uniform float mirrorNight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 ray=paneEye.xy/max(.4,-paneEye.z);
      vec2 lookup=vec2(.5,.34)+(paneXY+ray*vec2(3.9,5.1))*vec2(.0305,.119);
      vec3 silver=texture2D(map,clamp(lookup,.005,.995)).rgb;
      float sheen=.065+.048*sin((paneXY.x-.4*paneXY.y)*5.+ray.x*9.);
      diffuseColor.rgb=(silver*vec3(.55,.67,.75)+sheen*vec3(.61,.74,.78))*mix(vec3(1.),vec3(.60,.39,.34),mirrorNight);
    `)
   };
   return a
  }
  const mirror=(k===2||k===4)?silvering():null;
  // Shop-specific framed prints at eye level on the two side walls.
  const card=R8.canvasTexture(768,352,(p,w,h)=>{
   const hex=c=>'#'+c.toString(16).padStart(6,'0');
   p.fillStyle='#faead2';p.fillRect(0,0,w,h);
   p.strokeStyle=hex(wall);p.lineWidth=3;p.strokeRect(10,10,w-20,h-20);
   p.fillStyle=hex(wall);p.fillRect(24,24,280,304);
   p.fillStyle=hex(accent);p.beginPath();p.arc(164,133,77,0,Math.PI*2);p.fill();
   for(let j=0;j<6;j++){
    p.fillStyle=j%2?hex(wall):hex(tint);
    p.beginPath();p.moveTo(24,192+j*25);p.bezierCurveTo(129,115+j*26,182,244+17*j,304,160+24*j);
    p.lineTo(304,328);p.lineTo(24,328);p.fill()
   }
   const [title,notes]=[
    ['洗护指南',['深浅衣物请分开洗','柔软织物宜选低温','离开时记得检查滚筒']],
    ['留住花期',['斜剪花茎 2 厘米','去掉水面以下的叶片','每天换水，放在阴凉处']],
    ['南风护理',['01     海盐头皮舒缓','02     椰油发梢养护','03     指尖花瓣色彩']],
    ['时令小碗',['海风鲈鱼  /  新米','鲜柚冷面  /  青葱','南瓜浓汤  /  椰乳']],
    ['本周团课',['07:30    海风晨跑','14:00    核心力量','18:30    日落瑜伽']]
   ][k];
   p.fillStyle=hex(wall);p.font='600 56px "PingFang SC",sans-serif';p.fillText(title,345,97);
   p.fillRect(345,121,350,3);p.font='32px "PingFang SC",sans-serif';
   notes.forEach((note,i)=>p.fillText(note,345,174+i*54,374))
  },legend+' · 小报');
  for(const s of sides){
   b(s*8.601,2.354,-.249,.082,1.694,3.642,ash,oak);
   R8.printOn(g,card,s*8.551,2.354,-.249,3.544,1.612,-s*Math.PI/2,false);
   b(s*8.598,.611,0,.073,1.222,11.45,wall,oak);
   b(s*8.589,1.224,0,.101,.061,11.45,gold,steel);
   b(s*8.594,3.541,0,.094,.125,11.45,wall);
   b(s*8.594,3.469,0,.106,.028,11.45,milk,lamp);
   for(const z of [-4.89,-4.53,-4.17,-3.81,3.42,3.78,4.14,4.5,4.86]){
    face([s*8.562,1.247,z-.055],[s*8.562,3.462,z-.055],[s*8.562,3.462,z+.055],[s*8.562,1.247,z+.055],ash,oak)
   }
  }
  if(k===0){
   // Two banks of stacked washers and dryers with portholes and coin panels.
   for(const s of sides){
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
     let x=s*(1.94+1.312*i),y=.653+1.286*j;
     b(x,y,-4.86,1.294,1.267,1.16,j?tint:white,steel);
     b(x,y+.41,-4.252,1.168,.286,.061,wall);
     b(x+.251,y+.41,-4.214,.378,.164,.025,ink);
     b(x+.252,y+.41,-4.196,.217,.057,.014,(i+j)%3?0x9efaea:accent,lamp);
     discFront(x-.391,y+.41,-4.196,.103,.063,gold,steel,10);
     discFront(x,y-.122,-4.209,.433,.154,0x869899);
     discFront(x,y-.122,-4.12,.336,.054,0x193644);
     discFront(x+.091,y-.048,-4.09,.177,.022,0x366572,steel,10);
     b(x+.391,y-.11,-4.106,.084,.234,.066,white,steel)
    }
    hitBox(s*4.564,-4.77,6.54,1.4,2.58);
    b(s*4.562,2.638,-4.836,6.58,.102,1.34,ash,oak);
    desk(s*4.55,-.421,4.35);
    towels(s*3.59,.988,-.34);towels(s*4.52,.988,-.43);
    bottles(s*5.68-.29,.988,-.6,5);
    pendant(s*4.55,-.42,2.696);
    bench(s*7.76,3.098,s);
    // Shirts drying on the wall rail above the waiting bench.
    pole([s*8.33,2.97,1.98],[s*8.33,2.97,4.9],.034,gold,steel,6);
    for(const j of sides)b(s*8.48,2.97,3.44+j*1.424,.329,.076,.081,gold,steel);
    for(let j=0;j<3;j++){
     const z=2.496+j*.961,x=s*8.33,c=[tint,milk,accent][(j+(s+1))%3];
     b(x,2.867,z,.043,.244,.049,gold,steel);
     b(x,2.333,z,.076,.787,.542,c,wool);
     for(let a of sides){
      b(x,2.622,z+a*.289,.091,.342,.248,c,wool,0,[a*.47,0,0]);
      b(x,2.717,z+a*.172,.052,.057,.423,ash,oak,0,[a*.338,0,0])
     }
     b(x,2.403,z,.089,.603,.018,white,wool)
    }
    // Open weave laundry hamper.
    const x=s*3.18;
    b(x,.093,2.971,1.051,.16,.784,wall);
    for(const a of sides){
     for(let i=-4;i<=4;i++)b(x+i*.122,.476,2.971+a*.366,.042,.65,.043,tint);
     b(x+a*.495,.476,2.971,.049,.65,.721,wall);
     b(x,.795,2.971+a*.369,1.059,.086,.079,ash,oak)
    }
    towels(x,.34,2.971);hitBox(x,2.971,1.08,.816,.837)
   }
   b(0,1.068,-4.92,1.381,2.136,1.072,wall,steel);
   b(0,1.44,-4.37,1.05,.844,.055,ink);b(0,1.44,-4.337,.912,.702,.019,0x7fc3cc);
   b(0,.61,-4.363,.914,.248,.058,ink);b(0,1.46,-4.31,.496,.091,.024,milk,lamp);
   hitBox(0,-4.92,1.381,1.19,2.136)
  }else if(k===1){
   // Fan-shaped leaf pairs and scalloped petal crowns in glazed buckets.
   function bouquet(x,y,z,n){
    const petals=[0xf48686,0xffbd50,0xdd9ec3,0xfff8cf,0xeb563c,0xb5a0ed];
    d(x,y+.242,z,.232,.484,n%2?0x7d9f8f:milk,plain,12);
    d(x,y+.455,z,.249,.071,gold,steel,12);
    d(x,y+.494,z,.218,.012,0x3e4932,plain,12);
    for(let j=0;j<8;j++){
     const a=2.4*j+n,s=Math.sin(a),c=Math.cos(a),r=.14+j*.036;
     let u=x+r*c,v=z+r*s,h=y+1.336-.051*j+.117*hash(n,j),py=y+.482;
     face([x-.012,py,z],[x+.012,py,z],[u+.012,h,v],[u-.012,h,v],0x456643);
     face([x,py,z-.012],[x,py,z+.012],[u,h,v+.012],[u,h,v-.012],0x456643);
     for(let side of sides){
      let t=a+side*.593,dx=.546*Math.cos(t),dz=.546*Math.sin(t);
      face([x,py,z],[x+dx*.61-dz*.165,py+.199,z+dz*.61+dx*.165],
           [x+dx,py+.36+.141*s,z+dz],[x+dx*.61+dz*.165,py+.235,z+dz*.61-dx*.165],side>0?0x47835c:0x709a49)
     }
     const petal=petals[(n+(j%4===0?1:0))%6];
     for(let l=0;l<6;l++){
      let a=l*Math.PI/3,dx=.117*Math.cos(a),dz=.117*Math.sin(a);
      face([u,h-.039,v],[u+dx*.46-dz*.45,h+.012,v+dz*.46+dx*.45],
        [u+dx,h+.078,v+dz],[u+dx*.46+dz*.45,h+.012,v+dz*.46-dx*.45],petal)
     }
     d(u,h+.026,v,.045,.066,0xf3aa34,plain,6)
    }
   }
   desk(0,-3.42,4.151,true);bouquet(-1.239,.988,-3.435,2);
   for(const s of sides){
    pendant(s*1.168,-3.39,2.591);
    for(let j=0;j<3;j++){
     const z=-4.864+j*1.008,y=1.28-j*.41;
     b(s*5.55,y/2,z,5.69,y,1.005,ash,oak);
     b(s*5.55,y-.06,z+.51,5.69,.12,.08,tint);
     hitBox(s*5.55,z,5.69,1.01,y+.5);
     for(let i=0;i<3;i++)bouquet(s*(3.638+1.915*i+.199*(j%2)),y,z,(j*2+i+(s+1))%6)
    }
    desk(s*4.28,.177,4.36);bottles(s*4.28-.46,.988,.2,6);
    for(let j of sides)bouquet(s*4.28+1.406*j,.988,.177,(s+2*j+6)%6);
    pendant(s*4.28,.21,2.652);
    // Ribbon spools and rolled kraft paper.
    for(let i=0;i<3;i++){
     pole([s*4.77,1.046,.479-i*.141],[s*5.333,1.046,.479-i*.141],.058,i%2?tint:0xcca474,plain,8);
     d(s*3.67,1.032+i*.088,.434,.106,.086,[milk,accent,wall][i],wool,8)
    }
    for(let j=0;j<4;j++){
     const x=s*(2.71+1.526*j),z=3.83+.433*(j%2),h=.42+.259*(j%3);
     d(x,h/2,z,.532,h,j%2?wall:tint,stone,10);
     d(x,h-.054,z,.541,.075,gold,steel,10);
     bouquet(x,h,z,(j+s+2)%6);hitBox(x,z,1.008,1.008,h+.54)
    }
   }
  }else if(k===2){
   desk(0,-3.77,3.74,true);bottles(-1.337,.988,-3.71,4);
   for(const s of sides){
    bench(s*7.71,3.055,s);
    for(const a of [3.539,6.608]){
     let x=s*a;
     // Tall mirrors with arched metal surrounds and twin vertical lights.
     discFront(x,2.184,-5.311,.836,.088,gold,steel,28);
     b(x,1.553,-5.298,1.672,1.27,.088,gold,steel);
     discFront(x,2.184,-5.239,.765,.081,white,mirror,28);
     b(x,1.55,-5.226,1.53,1.271,.081,white,mirror);
     for(let j of sides){
      b(x+j*.886,1.88,-5.108,.056,1.556,.085,milk,lamp);
      b(x+j*.886,1.886,-5.164,.099,1.61,.061,gold,steel)
     }
     b(x,.458,-4.971,1.934,.916,.887,ash,oak);
     b(x,.939,-4.94,2.207,.089,1.053,white,stone);
     for(let i=0;i<3;i++){
      b(x,.215+i*.253,-4.49,1.832,.226,.068,tint);
      b(x,.215+i*.253,-4.421,.306,.033,.08,gold,steel)
     }
     hitBox(x,-4.924,2.21,1.06,.983);bottles(x-.872,.986,-4.776,4);
     towels(x+.546,.985,-4.796);
     d(x,.057,-3.21,.435,.093,ink,steel,16);
     d(x,.332,-3.21,.122,.501,gold,steel,12);
     b(x,.586,-3.21,.893,.226,.821,wall,wool,.099);
     b(x,.964,-2.843,.844,.761,.221,accent,wool,.102,[-.107,0,0]);
     for(const j of sides){
      b(x+.431*j,.764,-3.15,.101,.406,.553,gold,steel);
      b(x+.431*j,.998,-3.19,.158,.104,.784,wall,wool)
     }
     b(x,.206,-3.769,.49,.053,.255,gold,steel);
     b(x,.391,-3.633,.042,.376,.052,gold,steel);
     hitBox(x,-3.28,.998,1.214,1.351)
    }
    // Shampoo basin and reclined wash chair.
    const a=s*6.986;
    b(a,.406,-.544,.779,.812,.739,ash,oak);
    d(a,.868,-.544,.494,.211,white,plain,16);
    d(a,.975,-.544,.417,.027,0x709495,steel,16);
    d(a,1.117,-.926,.034,.299,gold,steel,8);
    b(a,1.243,-.814,.058,.073,.29,gold,steel);
    b(a,.273,.426,.736,.546,1.18,wall,wool);
    b(a,.693,.076,.772,.828,.155,accent,wool,.067,[-.42,0,0]);
    hitBox(a,.014,.971,2.024,1.1);
    const x=s*3.934;
    desk(x,2.061,3.04);bottles(x-.97,.988,1.889,6);towels(x+.697,.988,2.116);
    pendant(x,2.061,2.369);
    b(x,1.008,2.342,1.521,.039,.244,wall,oak);
    for(let i=0;i<10;i++){
     const u=x-.636+.142*i;
     b(u,1.071,2.34,.085,.094,.081,[0xf3b1af,0xd84c45,0x862447,0xd77b64,0xba738d][i%5],steel);
     b(u,1.169,2.34,.054,.111,.054,i%2?gold:ink,steel)
    }
    for(const j of sides){
     const z=2.061+j*1.063;
     d(x,.274,z,.154,.548,gold,steel,12);
     d(x,.525,z,.362,.123,accent,wool,16);hitBox(x,z,.707,.707,.589)
    }
   }
  }else if(k===3){
   // Stock pots, an open serving pass and ceramic place settings.
   function bowl(x,y,z,side=0){
    d(x,y+.013,z,.139,.023,white,plain,12);
    d(x,y+.061,z,.097,.088,tint,plain,12);
    d(x,y+.109,z,.115,.027,white,plain,12);
    d(x,y+.125,z,.102,.01,0xd77632,plain,12);
    for(let j of sides){
     if(side)b(x,y+.012,z+side*.177+j*.016,.292,.022,.012,ink,oak);
     else b(x+.177+j*.016,y+.012,z,.012,.022,.292,ink,oak);
     b(x+j*.038,y+.138,z,.055,.015,.024,j>0?0x739b4c:milk)
    }
    d(x-(side?0:.216),y+.074,z-side*.216,.054,.148,wall,plain,8)
   }
   b(0,.475,-4.994,15.594,.95,.932,0x687579,steel);
   b(0,.982,-4.991,15.708,.077,1.047,milk,stone);
   hitBox(0,-4.99,15.71,1.05,1.024);
   desk(0,-2.676,12.61,true);
   for(let i=-3;i<=3;i++)pendant(i*1.84,-2.67,2.217);
   for(const s of sides){
    for(let i=0;i<3;i++){
     let x=s*(2.07+i*1.626);
     b(x,1.069,-4.922,.836,.089,.814,ink,steel);
     d(x,1.323,-4.922,.317,.41,0x98988f,steel,16);
     d(x,1.559,-4.922,.34,.066,gold,steel,16);
     d(x,1.64,-4.922,.063,.097,ink,steel,8);
     for(const j of sides)b(x+j*.341,1.439,-4.922,.17,.072,.198,ink);
     bowl(x,.988,-2.677)
    }
    bottles(s*6.86-.38,1.021,-5.077,6);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     const x=s*(3.17+3.484*i),z=.317+j*3.78;
     d(x,.052,z,.431,.063,ink,steel,10);
     d(x,.411,z,.102,.762,gold,steel,8);
     d(x,.803,z,.672,.086,ash,oak,18);
     d(x,.762,z,.676,.028,gold,steel,18);
     hitBox(x,z,1.268,1.268,.847);
     b(x,.913,z-.356,.219,.124,.117,wall,oak);
     b(x,.998,z-.356,.124,.058,.027,white,wool);
     b(x,.883,z+.315,.204,.068,.146,ash,oak);
     for(let a of sides){
      b(x+a*.05,.975,z+.315,.07,.133,.077,a>0?0x733823:milk,steel);
      b(x+a*.05,1.059,z+.315,.057,.036,.056,gold,steel)
     }
     for(let a of sides){
      bowl(x+.353*a,.847,z,a);
      let u=x+a*.967;
      b(u,.452,z,.535,.126,.562,wall,wool);
      b(u+a*.246,.74,z,.086,.58,.563,ash,oak);
      for(let r of sides)b(u,.215,z+r*.224,.462,.43,.047,ash,oak);
      hitBox(u,z,.579,.562,1.038)
     }
    }
   }
  }else{
   // Fine-jointed rubber flooring around the exercise stations.
   for(const s of sides){
    const x=5.159*s,z=s>0?-1.61:-2.659,l=s>0?6.779:4.647;
    b(x,.009,z,6.674,.018,l,0x393e43,wool);
    for(let j=-3;j<=3;j++)b(x+j*.909,.019,z,.012,.002,l,ink);
    for(let j=-2;j<=2;j++)b(x,.0195,z+j*.89,6.674,.002,.015,ink);
    for(let j of sides)b(x+3.216*j,.021,z,.04,.002,l-.16,accent)
   }
   const display=R8.canvasTexture(640,224,(p,w,h)=>{
    p.fillStyle='#0b2229';p.fillRect(0,0,w,h);
    p.font='bold 58px monospace';p.fillStyle='#bbe9da';p.fillText('00:00',31,115);
    p.font='22px sans-serif';p.fillText('TIME    /    0.00 KM',30,49);
    p.fillStyle='#ffae65';p.fillText('STANDBY',30,192);
    for(let i=0;i<20;i++){
     const val=2+Math.round(7*Math.sin(i*.313)**2);
     p.fillStyle=i<10?'#88dbc3':'#f5c07a';
     for(let v=0;v<val;v++)p.fillRect(255+i*18,177-v*16,12,10)
    }
   },'跑步机 · 训练曲线');
   // Interval timer and a row of numbered bottle cubbies.
   function timerPrint(p,w,h,v){
    p.fillStyle='#132934';p.fillRect(0,0,w,h);
    p.fillStyle='#f9a547';p.font='bold 92px monospace';p.textAlign='center';p.fillText('00:'+String(v).padStart(2,'0'),256,108);
    p.fillStyle='#f6e5bb';p.font='26px sans-serif';p.fillText('INTERVAL   /   循环训练',256,155)
   }
   const clockFace=R8.canvasTexture(512,186,(p,w,h)=>timerPrint(p,w,h,45),'间歇训练');
   const clockBrush=clockFace.image.getContext('2d');
   let shown=45;
   detailCallbacks.push(()=>{
     if(!g.visible)return;
     const left=45-Math.floor(state.time)%45;if(shown===left)return;
     shown=left;timerPrint(clockBrush,512,186,left);clockFace.needsUpdate=true
   });
   b(0,1.613,-5.324,2.267,.849,.18,ink,steel);
   R8.printOn(g,clockFace,0,1.613,-5.224,2.204,.787);
   b(0,.641,-5.375,3.869,.675,.144,ash,oak);
   for(let i=-4;i<=4;i++){
    b(i*.403,.643,-5.292,.37,.495,.024,0x273b39);
    b(i*.403,.489,-5.27,.15,.017,.019,gold,steel)
   }
   for(const s of sides){
    const x=5.612*s;
    b(x,1.706,-5.416,5.09,2.97,.082,white,mirror);
    for(const j of sides){
     b(x+j*2.53,1.706,-5.344,.04,3.113,.079,tint,steel);
     b(x,1.706+j*1.485,-5.351,5.09,.052,.119,milk,lamp);
     b(x+j*.852,1.705,-5.35,.027,2.921,.046,ink,steel)
    }
   }
   // Inclined running decks with rollers, rails, displays and hand grips.
   for(let j=0;j<3;j++){
    const x=-7.143+j*2.155;
    for(let i of sides){
     const u=x+i*.519;
     b(u,.136,-2.683,.154,.215,2.336,ink,steel);
     b(u,.258,-2.683,.093,.037,2.167,accent);
     pole([u,.165,-3.21],[u,1.288,-3.636],.068,0x45585a,steel,8);
     pole([u,1.241,-3.632],[u,1.134,-2.827],.048,ink,steel,8);
     pole([x-.477,.161,-2.681+i*1.031],[x+.477,.161,-2.681+i*1.031],.084,0x697680,steel,10)
    }
    b(x,.174,-2.678,.912,.122,2.069,0x282d31);
    for(let i=-4;i<=4;i++)b(x,.24,-2.681+i*.211,.881,.015,.023,0x48525c);
    b(x,1.386,-3.652,1.151,.434,.15,ink,steel,0,[-.51,0,0]);
    b(x,1.419,-3.573,.898,.324,.033,wall,plain,0,[-.51,0,0]);
    R8.printOn(g,display,x,1.447,-3.529,.867,.303,0,true,-.51);
    // Emergency stop, speed controls, retaining lip, grip sensors and motor hood.
    b(x,1.192,-3.433,1.01,.068,.188,0x4b5765,steel);
    d(x,1.242,-3.41,.071,.055,0xe24833,plain,10);
    b(x,.311,-3.519,.914,.199,.44,0x495661,steel,0,[.206,0,0]);
    for(const s of sides){
     b(x+s*.293,1.232,-3.426,.217,.026,.079,s<0?accent:tint,lamp);
     b(x+s*.519,1.157,-2.993,.105,.101,.153,0xaeb8b5,steel,0,[.133,0,0]);
     b(x+s*.497,.224,-1.621,.156,.087,.144,0x8b989f,steel);
     b(x+s*.476,.374,-3.529,.037,.178,.639,ink,steel)
    }
    if(j===1){
     b(x+.515,1.224,-3.213,.207,.049,.266,milk,wool,0,[.137,0,0]);
     b(x+.599,1.016,-3.211,.046,.424,.274,milk,wool);
     b(x+.627,.871,-3.211,.012,.018,.262,accent,wool)
    }
    hitBox(x,-2.682,1.193,2.35,1.568)
   }
   for(let j=0;j<4;j++){
    const x=-7.343+j*1.683;
    b(x,.023,2.182,1.176,.046,3.35,j%2?tint:wall,wool);
    for(let i of sides)b(x+i*.516,.05,2.186,.044,.012,3.144,accent);
    pole([x-.596,.157,3.906],[x+.596,.157,3.906],.145,accent,wool,12);
    b(x,.133,.78,.396,.175,.24,0xc49866,oak);
    hitBox(x,3.906,1.19,.29,.303);hitBox(x,.78,.396,.24,.221)
   }
   for(let i of sides)b(5.19+i*2.961,.601,-4.151,.119,1.202,.875,ink,steel);
   for(let j=0;j<2;j++){
    let y=.452+j*.541;
    b(5.193,y,-4.151,5.894,.089,.806,0x48525c,steel);
    for(let i=0;i<9;i++){
     let x=2.561+i*.657,r=.122+i*.012;
     pole([x,y+r+.046,-4.483],[x,y+r+.046,-3.824],.045,0xa3a6a9,steel,8);
     for(let a of sides)discFront(x,y+r+.046,-4.151+a*.242,r,.172,i%3?ink:tint,plain,8)
    }
   }
   hitBox(5.196,-4.151,6.046,.876,1.488);
   for(let j=0;j<2;j++){
    const x=3.578+j*3.275;
    for(let a of sides){
     const u=x+a*.923;
     b(u,.789,-1.022,.119,1.578,.123,ink,steel);
     b(u,.079,-1.022,.211,.158,1.203,ink,steel);
     for(let n=0;n<3;n++){
      const v=u+a*(.229+.135*n);
      pole([v-.061,1.382,-.926],[v+.061,1.382,-.926],.379-.071*n,n===0?accent:wall,steel,16)
     }
     b(x,.226,.137+.735*a,.133,.452,.132,ink,steel)
    }
    pole([x-1.567,1.384,-.926],[x+1.567,1.384,-.926],.046,0x9ba7b1,steel,10);
    b(x,.385,.137,.133,.112,2.106,0x586566,steel);
    b(x,.51,-.19,.696,.178,1.509,tint,wool,.061);
    b(x,.51,.914,.696,.178,.615,tint,wool);
    for(const a of sides){
     const u=x+a*.923;
     b(x,.068,.137+.735*a,.714,.099,.117,ink,steel);
     b(x+.312*a,.537,.137,.022,.02,2.037,milk,wool);
     b(u,1.297,-.914,.175,.069,.237,0x94a1a5,steel);
     b(u,1.341,-.822,.162,.117,.041,0x94a1a5,steel);
     b(u,.593,-1.022,.137,.672,.141,0x4a5d61,steel);
     b(u,.917,-1.022,.152,.079,.152,accent);
     pole([u,.084,-.537],[u,.471,-1.022],.042,0x54646b,steel,6);
     pole([x+a*.286,1.384,-.926],[x+a*.639,1.384,-.926],.052,0x445050,steel,8);
     pole([x+a*1.481,1.384,-.926],[x+a*1.532,1.384,-.926],.113,0xacb4ba,steel,12);
     for(let n=0;n<4;n++){
      let t=n*Math.PI/2;
      b(x+a*1.484,1.384+.176*Math.cos(t),-.926+.176*Math.sin(t),.012,.081,.028,tint,steel,0,[t,0,0])
     }
    }
    if(j===0){
     b(x,.629,.974,.741,.053,.326,milk,wool);
     b(x-.374,.446,.974,.048,.407,.327,milk,wool);
     b(x-.4,.32,.974,.014,.025,.329,wall,wool)
    }

    hitBox(x,-.987,3.11,.766,1.779);hitBox(x,.316,.729,1.933,.602)
   }
   desk(5.228,3.808,5.885);
   towels(3.397,.988,3.718);towels(4.297,.988,3.719);
   bottles(5.655,.988,3.847,8);
   // Protein shaker, insulated flask and a folded set of class cards.
   for(let i=0;i<2;i++){
    const u=4.949+i*.273;
    d(u,1.131,3.802,.089,.285,i?tint:wall,steel,10);
    d(u,1.295,3.802,.093,.052,i?ink:accent,steel,10);
    d(u,1.344,3.802,.054,.049,ink,steel,8)
   }
   for(let i=0;i<4;i++)b(5.42+i*.033,1.001+i*.008,4.089,.193,.007,.318,i%2?accent:milk,plain,0,[0,.126*i,0])
  }
 }

 const flat=room('南庭 · 101',617,1.8,-453,47,'flat');
 showHome(flat);flat.end();
 const greenhouse=room('琉光温室',577,1.78,-653,83,'garden');
 conservatory(greenhouse);greenhouse.end();
 walk(577,-631,47,11.5,1.695);
 for(let s of [-1,1])bed(577+13*s,-634,16,1.4);
 // Low sea-facing houses. Each one wraps a usable court in two or three
 // detached pavilions. The low perimeter wall stops at the open garden gate.
 function pavilion(x,z,w,d,st,f=1,entry=false){
   const [c,accent,timber]=palettes[st],m=local(x,z),a=local(x,z,true);
   const h=f*3.7,y=ground+h,front=z+d/2;
   mass.panel(x,ground+h/2,z,w,h,d,c);
   bodyAt(x,z,w,d,ground,y);
   for(let j=0;j<f;j++){
    let H=ground+1.85+j*3.7;
    for(let s of [-1,1]){
     const span=w*(entry?.277:.403),u=x+w*.254*s,pieces=Math.ceil(span/2.72);
     pane(mass,u,H,front+.041,span,2.81,key(x+j,s));
     m.panel(u,H-1.46,front+.16,span+.37,.13,.38,accent);
     m.panel(u,H+1.36,front+.18,span+.49,.18,.54,0x795035);
     for(let k=0;k<=pieces;k++)m.panel(u+span*(k/pieces-.5),H,front+.098,.098,2.79,.133,0x674531);
     m.panel(u,H+.93,front+.111,span,.043,.12,0x4f4938);
     for(let k=0;k<5;k++)a.panel(u-s*(span*.438-k*.136),H,front+.245,.057,2.633,.215,teak,ipe,0,[0,s*.49,0]);
     if(!j&&entry){
       m.panel(u,ground+.12,front+1.31,span+.57,.24,2.15,0x986347,ipe);
       R8.floor(u,front+1.31,span+.57,2.15,ground+.24,.263);
       if(st%2===0)for(let q of [-1,1]){
         const bx=u+q*(span*.5-.19);
         m.panel(bx,ground+1.835,front+1.812,.144,3.297,.144,0x905337,ipe);
         bodyAt(bx,front+1.812,.153,.153,ground,ground+3.6,'post')
       }
       m.panel(u,ground+3.55,front+1.26,span+1.09,.175,2.527,0x835638,ipe);
       bodyAt(u,front+1.26,span+1.09,2.53,ground+3.46,ground+3.66,'roof')
     }
     pane(mass,x+w*.237*s,H,z-d/2-.034,w*.31,2.34,key(z+j,s));
     pane(mass,x+w*.5*s+s*.031,H,z,d*.71,2.45,key(H,s),true);
     for(let i=0;i<4;i++)a.panel(x+s*(w*.445-.22*i),H,front+.25,.094,3.58,.392,timber,ipe,0,[0,s*.54,0])
    }
    if(j)m.panel(x,H-1.73,z+.43,w+.81,.22,d+2.14,0xf3ebd9)
   }
   if(entry)porch(x,front,timber,2.89);
   // Hip roof, projecting fascia, ridge tiles and narrow standing seams.
   const W=w/2+1.18,D=d/2+1.46,R=max(.54,W-D*.82),rise=min(3.26,D*.48);
   const roof=[0x8f503a,0xaf5740,0x48575a,0x9c6646][st];
   mass.panel(x,y+.13,z,W*2,.26,D*2,0x71472e);
   bodyAt(x,z,W*2,D*2,y,y+.31,'roof');
   for(let s of [-1,1]){
    let p=[x-W,y+.25,z+s*D],b=[x+W,y+.25,z+s*D],r=[x+R,y+rise,z],l=[x-R,y+rise,z];
    mass.face(p,b,r,l,roof);
    mass.face([x+W*s,y+.25,z-D],[x+W*s,y+.25,z+D],[x+s*R,y+rise,z],[x+s*R,y+rise,z],roof);
    m.pole(b,r,.099,roof,plain,6);m.pole(p,l,.099,roof,plain,6);
    for(let i=1;i<20;i++){
     let t=i/10-1;
     a.pole([x+t*W,y+.267,z+s*D],[x+R*t,y+rise,z],.029,0xb48062,plain,5)
    }
    for(let k of [-1,1]){
     let X=x+(W-.69)*s,Z=z+(D-.76)*k;
     m.panel(X,ground+h*.5,Z,.173,h,.173,timber);
     bodyAt(X,Z,.18,.18,ground,y,'post')
    }
   }
   for(let j=0;j<4;j++){
    let sc=(j+.5)/4;
    bodyAt(x,z,2*((1-sc)*W+sc*R),2*D*(1-j/4),y+.25,y+.25+(rise-.25)*(j+1)/4,'roof')
   }
   m.pole([x-R,y+rise,z],[x+R,y+rise,z],.126,accent,plain,7);
   m.panel(x,y-.075,front+1.09,w-.53,.05,.068,light,lamp)
 }
// Pergolas follow the bench, even when the gate is off axis. The opposite
// side of the court remains deep enough for a washing line or a tea mat.
const lineDried=R8.wool.clone(),linenShader=R8.wool.onBeforeCompile;
lineDried.name='院落 · 风干棉布';
lineDried.customProgramCacheKey=()=>'hood-wind-linen';
lineDried.onBeforeCompile=function(sh,...args){
 linenShader.call(this,sh,...args);sh.uniforms.terraceTime=waveTime;
 sh.vertexShader='uniform float terraceTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  float looseness=clamp((3.686-position.y)*.76,0.,1.);
  transformed.z+=looseness*(.13*sin(terraceTime*1.61+position.x*1.92)+.053*cos(position.y*6.87+position.x*7.4-terraceTime*2.81));
  transformed.x+=looseness*.049*sin(terraceTime*1.43+position.z*.133);
 `)
};
function courtLife({x,z,w,d,st,mirror,twice,G,gate,rear,wing,side,m}){
 const near=local(x,z,true),wide=w>47,floor=1.68,sign=wide?1:mirror;
 const bx=wide?x-8:side+mirror*2,bz=z+(wide?5.38:6.31);
 const tint=[0x147a75,0xcd6543,0x3d6879,0xd89135][st];
 const timber=st===2?0x664735:0x9c6641,petal=[0xff786f,0xf9cb57,0xffede1,0xd95365][st];
 const vine=(st===0||st===3),sides=[-1,1],H=floor+(twice?3.26:2.97);
 const span=min(2.41,abs(bx-G)-2.57);
 if(span>1.67){
  // Offset trellis over the existing seat. Keep its forward sightline open.
  for(const i of sides){
   const u=bx+i*span;
   for(const j of sides){
    const v=bz+j*1.66;
    m.panel(u,(floor+H)/2,v,.141,H-floor,.141,timber,ipe);
    near.panel(u,floor+.21,v,.206,.42,.206,iron);
    bodyAt(u,v,.182,.182,floor,H,'post')
   }
   m.panel(u,H-.048,bz,.158,.228,3.88,timber,ipe);
   m.panel(bx,H+.025,bz+1.66*i,2*span+.65,.192,.166,timber,ipe)
  }
  for(let i=-4;i<=4;i++)m.panel(bx+i*span/4,H+.166,bz,.108,.148,3.96,timber,ipe);
  bodyAt(bx,bz,2*span+.42,3.89,H-.162,H+.24,'roof');
  if(vine){
   for(let j=0;j<11;j++){
    const u=bx+span*(j%6*.39-.98),v=bz+(j<6?1.31:-1.29)+.175*sin(8*j);
    const hue=j%3?0x537234:0x819544;
    m.primitive(stoneG,u,H+.277,v,.84,.351+hash(j,st)*.172,.657,hue);
    for(let k=0;k<5;k++){
     const X=u+.59*cos(k*2.4+j),Z=v+(j<6?.58:-.58),a=H+.24+.24*sin(k*2.4+j);
     near.face([X-.154,a,Z],[X,a+.149,Z-.033],[X+.123,a,Z],[X,a-.135,Z+.039],petal);
     near.face([X-.062,a,Z-.107],[X,a+.104,Z],[X+.13,a,Z+.131],[X,a-.156,Z],k%2?petal:0xffcc66)
    }
   }
  }else{
   // A slack woven sun screen loops between the timber rafters.
   for(let i=-4;i<4;i++)for(let k=0;k<4;k++){
    const point=(step,j)=>[bx+step*span*.25,H+.23-.319*sin(j*PI*.25),bz-1.68+j*.84];
    m.face(point(i,k),point(i,k+1),point(i+1,k+1),point(i+1,k),i%3?tint:ivory,R8.wool)
   }
  }
  const L=bx-mirror*(span-.47),V0=bz+1.61;
  m.panel(L,H-.279,V0,.031,.403,.031,iron);
  m.disc(L,H-.643,V0,.165,.39,0xffdd96,lamp,7);
  m.panel(L,H-.433,V0,.351,.072,.351,brass);
  glow(L,H-.643,V0);
  for(const i of sides){
   near.panel(bx+i*1.028,floor+.749,bz-.105,.398,.47,.19,i<0?tint:0xe5c58e,R8.wool,0,[-.246,.154*i,-.107*i])
  }
 }
 // Grafted citrus tree. The fruit is shown only in the nearest detail band.
 const fx=x+sign*(wide?5.03:4.75),fz=rear+7.64;
 const y=floor+.553,fruit=st%2?0xf3cb38:0xf59427;
 m.disc(fx,floor+.277,fz,.786,.553,0xc77956,plain,10);
 m.disc(fx,y-.014,fz,.848,.114,0xe9c598,plain,10);
 near.disc(fx,y+.055,fz,.725,.037,0x66543f,plain,10);
 bodyAt(fx,fz,1.5,1.5,floor,y+.057,'planter');
 const top=y+1.82+st*.192;
 m.pole([fx,y,fz],[fx+.174,top,fz-.114],.104,0x68442e,plain,5);
 bodyAt(fx+.065,fz,.368,.334,y,top,'trunk');
 for(let k=0;k<5;k++){
  const a=k*2.4+st,r=k===4?.134:.957,u=fx+r*cos(a),v=fz+r*sin(a),h=top+.246*k;
  m.pole([fx+.1,top-.71,fz-.067],[u,h,v],.058,0x795138,plain,4);
  crown(u,h,v,1.145,.854,hash(k,st));
  m.primitive(stoneG,u,h,v,.689,.487,.777,k%3?0x628331:0x497938);
  for(let i=0;i<3;i++){
   const t=a+(i-1)*.822,Y=h-.413+.139*sin(i+st),X=u+.81*cos(t),Z=v+.81*sin(t);
   const A=[X-.18*cos(t),Y+.244,Z-.18*sin(t)],B=[X,Y+.102,Z];
   near.face(A,[X-.098*sin(t),Y+.22,Z+.098*cos(t)],B,[X+.089*sin(t),Y+.197,Z-.089*cos(t)],0x91a341);
   near.primitive(stoneG,X,Y,Z,.138,.148,.139,fruit)
  }
 }
 // The passage from the main gate to the front door is left clear.
 const ax=x+sign*(wide?6.02:4.34),az=z+min(7.67,d/2-6.38);
 if((st%2===0)===(mirror>0)){
  const h=floor+2.03;
  for(const i of sides){
   const u=ax+2.08*i;
   m.panel(u,h-1.025,az,.083,2.05,.083,iron);
   near.panel(u,floor+.067,az,.278,.134,.675,timber,ipe);
   m.panel(u,h,az,.146,.114,.153,brass)
  }
  m.panel(ax,h,az,4.16,.029,.029,ivory);
  bodyAt(ax,az,4.27,.24,floor,h+.057,'rail');
  for(let i=0;i<4;i++){
   const u=ax+(i-1.5)*.953,len=[1.29,.94,1.46,.889][i],width=[.81,.74,.897,.67][i];
   const dye=[tint,0xf2d5bb,0xfdf2d9,petal][i];
   for(let k=0;k<7;k++){
    const p=(t,f)=>[u+(t/7-.5)*width+.097*f,h-.024-len*f+.024*f*cos(t*1.59),az+.053*sin(t*2.48+i)*f+.122*f*f];
    for(let j=0;j<3;j++){
     const bands=[0,.82,.877,1],lo=bands[j],hi=bands[j+1];
     m.face(p(k,lo),p(k+1,lo),p(k+1,hi),p(k,hi),j===1?(i%2?ivory:tint):dye,lineDried)
    }
   }
   for(const i of sides)near.panel(u+i*width*.336,h-.013,az,.047,.123,.078,0xd3a16a,oak)
  }
 }else{
  const mat=(rx,rz,h,c)=>m.face([ax-rx,h,az-rz],[ax-rx,h,az+rz],[ax+rx,h,az+rz],[ax+rx,h,az-rz],c,R8.wool);
  mat(2.36,1.46,floor+.017,tint);mat(2.19,1.29,floor+.021,ivory);mat(2.13,1.23,floor+.025,0xc89969);
  for(const i of sides){
   m.panel(ax+i*1.4,floor+.154,az,.677,.253,.798,tint,R8.wool);
   near.panel(ax+i*1.4,floor+.281,az,.613,.016,.719,ivory,R8.wool);
   bodyAt(ax+i*1.4,az,.69,.791,floor,floor+.289,'slab');
   m.panel(ax+.63*i,floor+.239,az,.13,.479,.769,timber,ipe);
   near.disc(ax+.52*i,floor+.601,az,.102,.136,ivory,plain,7);
   near.disc(ax+.52*i,floor+.67,az,.079,.011,0x794924,plain,7)
  }
  m.panel(ax,floor+.49,az,1.77,.086,.939,teak,ipe);
  bodyAt(ax,az,1.77,.939,floor,floor+.533,'table');
  near.disc(ax,floor+.559,az,.337,.052,ivory,plain,9);
  for(let i=0;i<5;i++)near.primitive(stoneG,ax+.176*cos(i*1.257),floor+.681,az+.176*sin(i*1.257),.106,.105,.112,i%2?fruit:0xcf5741)
 }
}

 function court(x,z,w,d,st,mirror,twice=false){
   const rear=z-d*.5+6.87,wing=x+mirror*(w/2-6.13),side=x-mirror*(w/2-6.17),gate=z+d/2;
   const m=local(x,z),cx=x-5.62*mirror;
   pavilion(x,rear,w-4.65,9.83,st,twice?2:1,true);
   pavilion(wing,z+5.2,9.22,d-18.74,(st+2)%4);
   if(w>47)pavilion(side,z+4.89,8.99,d-20.94,st);
   walk(x,z+5.53,w-3.48,d-10.39,1.68,[0xd5bc99,0xe0bda6,0xbbb09a,0xd2c1a2][st]);
   const G=w>47?x:cx;
   walk(G,gate+3.79,4.8,8.79,1.695);
   for(let s of [-1,1]){
     let l=w/2+(x-G)*s-2.08,u=G+s*(l/2+2.08);
     m.panel(u,ground+.565,gate,l,1.13,.337,0xead7ab);
     m.panel(u,ground+1.16,gate,l+.09,.14,.46,0x955831);
     bodyAt(u,gate,l,.41,ground,ground+1.23);
     m.panel(G+2.18*s,ground+1.54,gate,.392,3.08,.46,teak);
     m.panel(G+2.18*s,ground+2.14,gate+.31,.31,.562,.27,light,lamp);
     bodyAt(G+2.18*s,gate,.44,.76,ground,ground+3.02,'post');
     tree(G+6.31*s,gate-3.18,7.6+2.8*key(x,s),true);
     bed(G+6.66*s,gate-1.45,5.79,.87,.43)
   }
   m.panel(G,ground+3.12,gate,5.47,.24,1.91,0x643b29);
   for(let i=-5;i<=5;i++)m.panel(G+.484*i,ground+3.31,gate,.204,.193,2.37,0xb48158);
   bodyAt(G,gate,5.47,2.3,ground+3,ground+3.41,'roof');
   glow(G,ground+2.78,gate);groundSpots.push([G,gate,5.2]);
   if(w<47){
    tree(side,z+3,7.89,false);
    bench(side+mirror*2,z+6.31,1,'听院里的风')
   }else{
    tree(x+9,z+2.62,8.7,true);
    bed(x-8,z+3.2,3.81,2.42);
    bench(x-8,z+5.38,1,'在廊前乘凉')
   }
   courtLife({x,z,w,d,st,mirror,twice,G,gate,rear,wing,side,m});
   patio({x,z,st,w,d,G,gate,side,rear,mirror,wing})
 }
 court(529,-332,40,37,0,-1,true);court(612,-336,51,36,2,1);
 court(703,-331,53,35,1,-1,true);court(802,-337,54,38,3,1);
 court(527,-278.5,36,26,1,1);court(596,-274,50,28,3,-1);
 court(716,-279,48,26.5,2,1);court(785,-274.5,51,27.5,0,-1);
 for(let z of [-352,-326,-316,-287,-264])for(let s of [-1,1]){
  tree(556+s*5.98,z,9.22,true);
  if(z!==-316)standard(556+s*3.02,z+.53)
 }
 // Entry furniture. Letter slots, delivery cartons and parked bicycles
 // occupy the edges of the broad forecourts, away from the walking spine.
 function letters(x,z,c){
   let m=local(x,z,true),y=1.705;
   m.panel(x,y+.86,z,2.64,1.72,.46,iron);
   m.panel(x,y+1.78,z,2.82,.12,.61,teak,ipe);
   m.panel(x,y+1.695,z+.242,2.55,.029,.06,light,lamp);
   bodyAt(x,z,2.7,.56,ground,y+1.83,'cabinet');
   for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
     const u=x+i*.514,h=y+.38+.291*j;
     m.panel(u,h,z+.255,.48,.269,.084,(i+j)%4?c:0xdebc8d);
     m.panel(u,h+.058,z+.304,.351,.031,.022,iron);
     m.panel(u-.069,h-.042,z+.304,.176,.06,.022,ivory);
     m.panel(u+.137,h-.044,z+.308,.039,.042,.029,brass)
   }
   for(let j=0;j<3;j++){
     const u=x+.82-.059*j,v=z+.49,h=y+.104+j*.217;
     m.panel(u,h,v,.63-.081*j,.208,.371,0xbd8450,oak);
     m.panel(u-.12,h+.109,v,.064,.013,.384,0xefcca1);
     m.panel(u+.127,h,v+.192,.163,.094,.016,ivory)
   }
   bodyAt(x+.76,z+.48,.79,.42,ground,y+.663,'parcel')
 }
 function bike(x,z,c){
   const m=local(x,z,true),h=1.701;
   const rod=(u,y,v,t,r=.029,hue=c)=>m.pole([x+u,h+y,z],[x+v,h+t,z],r,hue,plain,7);
   for(let s of [-1,1]){
     const u=s*.597;
     m.hoop(x+u,h+.361,z,.325,.033,iron,plain,'z',18);
     m.hoop(x+u,h+.361,z,.29,.014,0xb0aa95,plain,'z',14);
     for(let i=0;i<9;i++)rod(u,.36,u+.31*cos(TAU*i/9),.36+.31*sin(TAU*i/9),.006,iron);
     rod(u,.36,s>0?.434:-.181,s>0?.951:.842)
   }
   rod(-.597,.36,0,.323);rod(0,.323,-.233,.989);rod(0,.323,.47,.823);rod(-.176,.834,.47,.821);
   rod(.436,.95,.431,1.06,.026,iron);
   m.pole([x+.43,h+1.056,z-.272],[x+.43,h+1.056,z+.272],.036,iron,plain,7);
   m.panel(x-.23,h+.991,z,.283,.093,.182,0x75482d,ipe);
   m.panel(x+.683,h+.827,z,.331,.225,.369,0xcc8f4a,ipe);
   m.panel(x+.683,h+.943,z,.301,.015,.311,0x724528);
   m.pole([x,h+.32,z-.11],[x,h+.32,z+.11],.077,iron,plain,10);
   m.pole([x-.13,h+.35,z],[x-.164,h,z+.178],.015,iron,plain,5);
   bodyAt(x,z,1.89,.48,ground,h+1.1,'bicycle')
 }
 letters(608,-444.23,0x598179);letters(621,-576.44,0xad653b);
 bike(611,-443.78,0xc1854d);bike(613.14,-443.69,0x30675f);
 bike(586,-631.4,0xc18349);bike(588.19,-631.46,0x275c64);
 bike(681.61,-509.61,0x228778);bike(683.82,-509.59,0xbb5839);
 bike(762.71,-510.16,0x246876);bike(765,-510.11,0xd4a04d);
 // The shopfronts share a deep colonnade, but each has its own canopy,
 // bilingual fascia and fitting plan. Payments belong to Life9.
 const stores=[
  ['Laundry','白沫自助洗衣','FOAM   /   LAUNDRY','laundry','洗衣与烘干',0x356e80],
  ['Florist','一枝花房','STEM   /   BOTANICALS','florist','挑选一束花',0x36644c],
  ['Beauty','南风沙龙','SIROCCO   /   SALON','beauty','预约造型',0x934f53],
  ['Table','邻里食堂','KITCHEN   /   LOCAL TABLE','restaurant','在食堂点餐',0xaf4e2f],
  ['Gym','晨光健身','RISE   /   FITNESS','wellness','开始健身',0x264557]
 ];
 walk(722,-512.5,94,9.64,1.71);
 for(let [i,[suffix,title,en,service,label,tint]] of stores.entries()){
   let x=686+18*i,z=-523,h=1.8;
   const q=room(title,x,h,z,42),{shell:b,solid,m,g}=q;
   b.panel(0,-.09,0,17.99,.18,12.33,0xead6b2,i===4?ipe:travertine);
   solid(0,0,18,12.33,-.18,0,'slab');
   b.panel(0,1.975,-5.9,17.99,3.95,.2,ivory);solid(0,-5.9,18,.2,0,3.95);
   for(let side of [-1,1]){
    b.panel(side*8.855,1.975,0,.27,3.95,12,ivory);solid(side*8.855,0,.27,12,0,3.95);
    b.panel(side*5.31,1.54,6,7.18,3.08,.048,0xc0d9d6,softGlass);
    solid(side*5.31,6,7.18,.12,0,3.15,'glass');
    for(let j=0;j<5;j++)b.panel(side*(1.695+j*1.777),1.53,6,.086,3.07,.137,iron);
    b.panel(side*5.31,.127,6,7.19,.255,.192,tint);
    b.panel(side*8.1,1.96,8.29,.45,3.93,.46,0xd4b182,travertine);
    b.panel(side*8.1,1.935,8.562,.136,1.43,.115,light,lamp);
    solid(side*8.1,8.29,.47,.53,-.11,3.95,'post');
    m.panel(side*4.53,3.921,.09,5.71,.049,.23,light,lamp);
    for(let j of [-1,1])m.panel(side*4.53,3.912,.09+3.73*j,6.06,.056,.22,light,lamp)
   }
   b.panel(0,3.47,6.38,17.84,.96,1.02,tint);solid(0,6.38,17.84,1.02,2.98,3.95);
   b.panel(0,4.06,1.425,18,.22,15.22,ivory);
   solid(0,1.425,18,15.22,3.95,4.17,'roof');
   b.panel(0,3.968,8.939,17.96,.408,.22,tint);
   b.panel(0,3.74,8.952,17.54,.058,.096,light,lamp);
   b.panel(0,3.51,8.92,5.78,1.36,.31,tint);
   plaque(b.parent,0,3.51,9.088,title,en,5.26,0,{bg:'#'+tint.toString(16),ink:'#fff5da'});
   for(let side of [-1,1])for(let j=0;j<13;j++){
    const u=side*(3.15+j*.45);
    b.panel(u,3.44,9.53,.45,.119,1.61,j%2?tint:ivory,plain,0,[.244,0,0]);
    b.panel(u,3.123,10.29,.449,.264,.083,j%2?tint:ivory)
   }
   glow(x,5.17,z+7.07);groundSpots.push([x,z+9.1,10.2]);
   for(let side of [-1,1]){
    let u=x+side*6.48;
    if(i===1)bed(u,-512.5,4.02,1.6);
    else if(i!==3)bed(u,-512.5,2.11,1.25,.54)
   }
   shopFit(q,i);q.end();
   const engage=()=>Life9.service(service);
   R8.action(x,h,-515.3,3.26,label,engage,()=>abs(P.y-h)<.49,.35);
   R8.action(x,h,-522.1,3.69,label,engage,()=>abs(P.y-h)<.49,.24);
   Trips.point('hood'+suffix,title,x,1.71,-513,0,-.045,'从条纹雨棚下进店，按 E '+label+'。',3.2)
 }
 for(let [x,w,f,s] of [[695,36,3,0],[722,18,4,2],[749,36,3,1]])apartment(x,-523,w-.12,12.12,f,s,5.97,0,false);
 for(let x of [686,706,722,740,757]){
  tree(x,-539,8.53,true);tree(x-5,-545,6.49)
 }
 // The reflecting basin uses the same tiled water and mirror pass as V8.
 const park=local(722,-447),trim=local(722,-447,true);
 walk(722,-480,109,15,1.7);
 walk(722,-449,66,48,1.71,0xf3dabb);
 walk(722,-426,109,6,1.687);
 walk(722,-383,109,7,1.69);
 for(let x of [685,722,759])walk(x,-403,5,39,1.677);
 for(let x of [683,761])walk(x,-451,5,45,1.686);
 const pond=new T.InstancedMesh(boxG,matPool,1);
 pond.name='榕荫镜池';pond.receiveShadow=true;
 pond.setMatrixAt(0,new T.Matrix4().makeScale(39,.043,15).setPosition(722,2.1525,-451));
 recorded.pools.push([722,-451,39,15,0]);root.add(pond);
 park.panel(722,1.891,-451,40.21,.477,16.23,0x257065,travertine);
 bodyAt(722,-451,40.21,16.23,1.654,2.197,'pool');
 for(let s of [-1,1]){
   park.panel(722,2.14,-451+s*7.83,40.37,.148,.666,ivory,travertine);
   park.panel(722+s*19.82,2.14,-451,.64,.15,15.04,ivory,travertine);
   for(let j=-2;j<=2;j++){
    const x=722+7.2*j,z=-451+7.16*s;
    park.disc(x,2.21,z,.153,.16,brass,brushed,10);
    park.disc(x,2.28,z,.134,.047,light,lamp,10);
    trim.pipe([[x,2.31,z],[x,3.97,z-.63*s],[x,4.54,z-1.37*s],[x,4.36,z-2.21*s],[x,2.21,z-3.64*s]],.049,0xbcffff,shadedGlass,5,16);
    glow(x,2.39,z)
   }
 }
 // Three interlaced bronze seed pods and droplets above the water.
 for(let i=0;i<3;i++){
   let a=i*TAU/3;
   const points=[];
   for(let j=0;j<=36;j++){
    const t=TAU*j/36,d=2.3*sin(t)*(.83+.17*cos(t)),r=.37+1.17*(1.-cos(t));
    points.push([722+cos(a)*r-sin(a)*d,2.17+3.36*(1.-cos(t)),-451+sin(a)*r+cos(a)*d])
   }
   park.pipe(points,.217,brass,brushed,8,48);
   park.bulb(722+cos(a)*1.62,5.18,-451+sin(a)*1.62,.72,1.03,.72,i===0?0x307566:0x3d7784,brushed)
 }
 park.disc(722,2.23,-451,3.12,.25,0x225659,travertine);
 park.disc(722,2.39,-451,2.71,.12,light,lamp);
 bodyAt(722,-451,5.75,5.75,2.17,9.16,'sculpture');
 for(let z of [-466,-436])for(let x of [707,722,737]){
   bench(x,z,z===-466?1:-1,'坐看镜池喷泉')
 }
 function pergola(x,z,w){
   const m=local(x,z),n=local(x,z,true);
   m.panel(x,5.714,z,w+.19,.14,5.7,0x507369);
   bodyAt(x,z,w,5.83,5.5,6.12,'roof');
   for(let k of [-1,1]){
    m.panel(x,5.477,z+k*2.42,w+.59,.316,.246,teak,ipe);
    for(let a of [-1,0,1]){
      const X=x+a*(w*.5-.38),Z=z+k*2.41;
      m.panel(X,3.54,Z,.249,3.92,.257,teak,ipe);
      m.panel(X,2.19,Z,.454,.972,.445,0xe9c991,travertine);
      bodyAt(X,Z,.5,.48,ground,5.59,'post');
      n.panel(X,4.83,Z+.193,.144,.56,.093,light,lamp);glow(X,4.89,Z)
    }
    n.panel(x,5.288,z+2.29*k,w,.071,.064,light,lamp)
   }
   for(let j=-12;j<=12;j++)m.panel(x+w*.041*j,5.9,z,.2,.316,6.11,0xb07d4c,ipe)
 }
 for(let s of [-1,1]){
   pergola(s<0?713:745,-480,16);
   bed(s<0?713:745,-484.18,16,1.55);
   bed(722+s*26.4,-451,1.45,17);
   for(let j=0;j<5;j++)tree(722+s*48.06,-471+j*9.43,7.1+key(j,s)*3.53,j%2===0);
   for(let z of [-468,-436])for(let x of [24,33])tree(722+s*x,z,8.4+key(z,x)*3.17,true);
   for(let z of [-472,-431,-387])standard(722+s*25.16,z);
   if(s>0)for(let x of [693,712,733,749])for(let z of [-415,-393]){
     tree(x,z,8+key(z,x)*3.9,false);
     bed(x+2,z+2.57,4.6,1.46)
   }
   for(let j=0;j<5;j++)tree(722+s*44,-416+j*9.52,7.95,j%3===1)
 }
 // Outdoor café tables and bell-shaped parasols, behind the public crossing.
 function cafe(x,z,shade,c){
   const y=1.71,m=local(x,z,true);
   m.disc(x,y+.777,z,.694,.074,0xe3b075,oak,22);
   m.disc(x,y+.35,z,.081,.767,iron,brushed,8);
   m.disc(x,y+.05,z,.387,.096,iron,brushed,12);
   bodyAt(x,z,1.36,1.36,y,y+.81,'table');
   for(let s of [-1,1]){
    m.disc(x+s*.31,y+.837,z,.177,.038,ivory,plain,16);
    m.disc(x+s*.31,y+.923,z,.093,.154,c,plain,12);
    m.disc(x+s*.31,y+1.004,z,.081,.013,0x582d1f,plain,12);
    m.panel(x+s*1.07,y+.484,z,.61,.111,.618,c,R8.wool,.048);
    m.panel(x+s*1.36,y+.761,z,.071,.597,.6,teak,ipe);
    for(let k of [-1,1])for(let j of [-1,1])m.panel(x+s*1.07+k*.249,y+.22,z+j*.249,.048,.48,.049,iron);
    bodyAt(x+s*1.07,z,.7,.66,y,y+1.01,'seat')
   }
   if(shade){
    park.pole([x,y,z],[x,y+3.46,z],.044,teak,plain,8);
    for(let j=0;j<12;j++){
     const pt=(i,r,h)=>[x+r*cos(i*PI/6),y+h,z+r*sin(i*PI/6)],hue=j%2===0?c:ivory;
     park.face(pt(j,.047,3.43),pt(j,1.96,2.54),pt(j+1,1.96,2.54),pt(j+1,.047,3.43),hue);
     park.face(pt(j,1.96,2.54),pt(j,1.96,2.35),pt(j+1,1.96,2.35),pt(j+1,1.96,2.54),hue)
    }
    bodyAt(x,z,3.5,3.5,y+2.35,y+3.43,'roof')
   }
 }
 for(let k of [-1,1]){
   cafe(740+5.22*k,-511.71,false,0xc75539);
   for(let j of [-1,1])cafe((k<0?713:745)+3.67*j,-479.8,false,0x598b7a);
   cafe(722+22.86*k,-430.89,true,0xce724c)
 }
 // Two shaded reading pavilions mark the south lawn.
 for(let x of [703,740]){
   walk(x,-404,20,13,1.708,0xd8a370,ipe);
   pergola(x,-405,14);
   for(let s of [-1,1])bench(x+s*4.2,-405,1,'坐在花架下')
 }
 function sign(x,z,title,en,angle=0){
   const m=local(x,z,true),a=[0,angle,0];
   m.panel(x,3.063,z,3.73,.98,.154,iron,plain,0,a);
   for(let s of [-1,1])m.panel(x+s*1.4*cos(angle),2.55,z-s*1.4*sin(angle),.129,1.81,.151,teak,ipe,0,a);
   bodyAt(x,z,3.72,.21,ground,3.58,'sign',angle/rad);
   plaque(m.parent,x+.09*sin(angle),3.063,z+.09*cos(angle),title,en,3.61,angle)
 }
 sign(726,-484,'榕荫里 · 镜池','BANYAN  /  REFLECTING GARDEN',PI);
 sign(669.67,-482,'榕荫里　·　邻里食堂 →','LAUNDRY    /    FLORIST    /    DINING',-PI/2);
 sign(649.72,-438,'南庭 · 开放参观','SHOW HOME   /   101',PI/2);
 sign(562,-311,'海风合院','COURTYARDS    /    SOUTH',-.68);
 sign(549.44,-247,'贝帆海滩 ↓','SOUTH BEACH    /    556',PI);
 Trips.point('hoodSquare','榕荫里中央公园',701,1.7,-482,2.55,.045,'沿花架走向镜池，在喷泉旁的长椅坐坐。',5);
 Trips.point('hoodHome','南庭样板间',617,1.693,-440,0,.013,'穿过铜色门框，左侧是客厅与卧室，右侧是餐厨和浴室。');
 Trips.point('hoodGarden','琉光温室',577,1.695,-632,0,.14,'沿玻璃拱廊走进热带花园，在莲池两侧小坐。');
 Trips.point('hoodCourt','海风合院',556,1.674,-308,-1.22,.07,'石墙中间的木门通往庭院。向南是通往海滩的步道。');
 // V8's walkers retain their gait, greeting, collision and route callbacks.
 function resident(type,name,x,z,lines){
   npc(type,name,x,z,0,2.14,lines);
   let person=people[people.length-1];person.ground=diskShadow();person.act.range=2.98
 }
 resident('host','阿禾 · 花艺师',709,-509.46,[
   ['今天新到的洋桔梗在门口，可以挑一束带回家。','hoodFlorist'],
   ['我午休常去琉光温室。坐在长椅上就能看见睡莲。','hoodGarden']]);
 resident('guide','小桐 · 社区管家',612,-438.95,[
   ['南庭一〇一开着门。进去向左拐，窗边能看见院子里的树。','hoodHome'],
   ['玻璃温室北边的高楼有一部观景电梯。上去可以看海。','hoodRoof'],
   ['沿大路往东走，过了街就是洗衣店。','hoodLaundry']]);
 resident('coach','阿辰 · 晨跑领队',721,-424.78,[
   ['晨跑先绕镜池一圈，想练力量就去街对面的健身房。','hoodGym'],
   ['跑完步我会去食堂吃饭。条纹顶棚下面有露天座。','hoodTable']]);
 // Informal orchard walks and separate planting groups in the set-backs.
 // Keep both carriageways entirely clear for the island shuttle.
 for(let [x,z,n,r] of [[572,-342,5,6.3],[574,-319,4,7.2],[640,-314,4,5.4],
   [739,-343,3,4.9],[760,-322,4,5.3],[678,-278,5,5.4],[636,-279,5,6.2],
   [822,-277,4,5.8],[567,-285,3,3.3],[826,-314,3,3.8],[513,-354,3,2.9],
   [545,-348,3,3.2],[604,-459,2,2.6],[636,-467,3,3.24],[592,-460,3,3.13],
   [547,-568,2,3.17],[548,-649,3,3.5],[606,-672,3,3.26],[564,-708,3,4.09],[600,-706,3,3.9]]){
   for(let i=0;i<n;i++){
    const a=i*2.37+x,d=i===0?0:r*(.81+.44*key(z,i)),u=x+cos(a)*d,v=z+sin(a)*d;
    if(abs(u-556)<4||abs(u-750)<3.24||abs(u-660)<11||lanes.some(l=>abs(l-v)<5.72))continue;
    tree(u,v,6.39+key(i,z)*4.43,i===2||i===4)
   }
   verge(x,z,r*.95,r*1.26)
 }
 for(let [x,z,u,v,a] of [[558.5,-334,586.5,-311,5],[637,-302.5,652,-327,-5.1],[632,-282,621,-257.5,-3.73],
  [740,-302.5,751,-348,4.81],[782,-303,761,-347,-4],[674,-293.52,681,-257.5,-4],
  [824,-293.52,817,-257.5,-4],[683,-431,713,-384,5.8],[759,-431,738,-385,-4.5],
  [577,-690,578,-720,-3.64],[557,-461,589,-434,-5.6]]){
   trail(x,z,u,v,a,Math.ceil(hypot(u-x,v-z)/1.26),1.69)
 }
 // A curving run of planted islands down either side of the avenue.
 for(let s of [-1,1]){
  for(let i=0;i<28;i++){
   const z=-754+i*18.47,key9=key(i,s);
   if(lanes.some(a=>abs(a-z)<13.2)||abs(z+500)<22||abs(z+482)<11||abs(z+446)<8||abs(z-(s<0?-466:-655))<9)continue;
   const x=660+s*(10.84+.93*sin(i*3.18));
   verge(x,z,2.45+1.33*key9,6.8+key9*4.3);
   if(i%2===0&&abs(z+527)>24)tree(x+2.56*s,z+.73,6.37+key9*3,i%4===0)
  }
 }
 for(let x of [512,532,567,593,637,787,817])for(let s of [-1,1])verge(x,-500+s*10.64,10.43,2.49);
 for(let [x,z] of [[594,-456],[599,-465],[637,-451],[566,-443],[586,-466],[563,-625],[596,-626],[569,-715],[585,-715]]){
   verge(x,z,6.42,2.84);
   tree(x+.47,z-.49,6.67+key(x,z)*3.31,false)
 }
 // Walkable footpath stops and weather screens outside the traffic lanes.
 function shelter(x,z,s,title,legend){
   const m=local(x,z),a=local(x,z,true);
   walk(x,z,4.28,9.62,1.695,0xc7b99d);
   for(let j of [-1,1]){
    const u=x+1.72*s,v=z+j*3.86;
    m.panel(u,3.324,v,.186,3.289,.181,iron);
    m.panel(x,4.88,v,4.61,.169,.178,teak,ipe);
    bodyAt(u,v,.21,.21,ground,5.03,'post');
    m.panel(x-1.98*s,4.551,v,.105,.48,.113,iron);
    m.panel(x-1.98*s,4.35,v,.111,.13,.14,light,lamp);
    glow(x-1.98*s,4.32,v)
   }
   m.panel(x,5.09,z,4.68,.217,8.91,0x3c756c);
   m.panel(x-2.28*s,4.926,z,.069,.081,8.83,light,lamp);
   bodyAt(x,z,4.68,8.88,4.71,5.2,'roof');
   m.panel(x+1.72*s,3.02,z,.065,2.48,7.59,0x9cc6c1,shadedGlass);
   bodyAt(x+1.72*s,z,.129,7.59,ground,4.36,'glass');
   for(let j of [0,1,2]){
    const v=z+1.1*(j-1)+.97;
    a.panel(x+.77*s,2.011,v,.804,.146,.98,j===1?0xd79c59:0x3b696c);
    a.panel(x+1.19*s,2.354,v,.128,.691,.98,teak,ipe);
    a.panel(x+.77*s,1.864,v,.566,.36,.116,iron);
    bodyAt(x+.835*s,v,.89,1,ground,2.71,'seat')
   }
   a.panel(x+1.56*s,3.29,z-2.19,.218,1.97,1.927,0x1c4646);
   for(let j=0;j<5;j++){
    const H=2.63+j*.263;
    a.panel(x+1.434*s,H,z-2.19,.041,.033,1.59,0xdcb985);
    a.panel(x+1.412*s,H,z-2.73+key(j,x)*1.19,.044,.13,.149,light,lamp)
   }
   m.panel(x-2.15*s,4.45,z,.183,.834,3.58,0x1c4646);
   plaque(a.parent,x-2.253*s,4.45,z,title,legend,3.29,-s*PI*.5);
   for(let k=0;k<6;k++){
     const v=z-3.79+1.52*k;
     quad(surface,660+4.46*s,lane+.012,v,.23,.89,0xe7b456)
   }
   groundSpots.push([x,z,8.42])
 }
 shelter(649.31,-466,-1,'南庭公寓','SOUTH COURT   /   01');
 shelter(670.72,-655,1,'琉光温室','PALM HOUSE   /   02');
 // Flush brass utility covers and grating, kerbside only.
 for(let s of [-1,1])for(let i=0;i<21;i++){
   let z=-758+24.56*i,x=660+4.49*s;
   if(lanes.some(v=>abs(z-v)<9.47))continue;
   const m=local(x,z,true);
   quad(m,x,lane+.012,z,.288,.862,0x383f40);
   for(let j=-4;j<=4;j++)quad(m,x,lane+.015,z+j*.092,.257,.021,0x969181)
 }

 // The roof and lift are on the tallest terraced apartment, north of the palm house.
 function roofGarden(){
  const y=44.12,X=578,Z=-726.8,low=1.686;
  const h=y-low,m=model(visibility(group('榕湾 · 云台',root),575,32,-742,235));
  const fine=visibility(group('天台 · 阅览与伸展',root),575,y,-743,72),f=model(fine,false);
  const ivory=0xf6ecd7,pine=0x235c53,gold=0xc49961,wood9=0x9b5e38;
  const panel=(x,z,w,d,base,cap,co,mat=plain,kind='wall')=>{
   m.panel(x,y+(base+cap)/2,z,w,cap-base,d,co,mat);
   bodyAt(x,z,w,d,y+base,y+cap,kind)
  };
  panel(575,-744.3,28,20,-.367,0,ivory,travertine,'slab');
  panel(X,-731.45,4.5,5.84,-.38,0,0xb0865b,ipe,'slab');
  mass.panel(575,y-.331,-744.3,28.21,.24,20.14,ivory);
  mass.panel(X,y-.28,-731.45,4.57,.31,5.84,iron);
  for(let i of [-1,1]){
   m.pole([X+i*1.81,y-5,Z-1.56],[X+i*1.81,y-.39,-733.86],.102,gold,brushed,8);
   m.panel(X+i*1.88,y+.019,-731.45,.059,.022,5.47,light,lamp)
  }
  // Continuous safety rails, including the short bridge to the upper landing.
  function rail(a,b){
    const [x,z]=a,[u,v]=b,l=hypot(x-u,z-v),n=Math.ceil(l/1.92);
    railBody(a,b,.136,y-.06,y+1.37);
    m.face([x,y+.091,z],[u,y+.091,v],[u,y+1.28,v],[x,y+1.28,z],0x91d5cc,shadedGlass);
    m.pole([x,y+1.315,z],[u,y+1.315,v],.042,gold,brushed,7);
    m.pole([x,y+.095,z],[u,y+.095,v],.052,iron,plain,6);
    for(let i=0;i<=n;i++){
     const k=i/n,X=x+(u-x)*k,Z=z+(v-z)*k;
     m.panel(X,y+.68,Z,.063,1.339,.07,iron);
     if(i%3===0)f.panel(X,y+1.24,Z,.092,.111,.09,light,lamp)
    }
  }
  rail([561.15,-754.15],[588.85,-754.15]);
  for(let d of [-1,1]){
   const x=575+13.85*d,u=X+2.17*d;
   rail([x,-754.15],[x,-734.46]);rail([x,-734.46],[u,-734.46]);rail([u,-734.46],[u,-728.48])
  }
  // Low herb beds, native foliage and indirect lights along the garden walls.
  function planter(x,z,w,d){
   panel(x,z,w,d,0,.58,0xc1a788,travertine,'planter');
   m.panel(x,y+.53,z,w+.06,.09,d+.06,ivory);
   m.panel(x,y+.582,z,w-.07,.024,d-.07,0x51432e);
   for(let i=0,n=Math.ceil(max(w,d)/1.17);i<n;i++){
    const t=(i+.5)/n-.5,u=x+(w>d?w*t:0),v=z+(d>w?d*t:0);
    shrub(u,v,.79+key(u,v)*.53,i%3?1:2,y+.61)
   }
  }
  for(let z of [-738.41,-749.27]){
   planter(562.18,z,1.54,5.6);planter(587.91,z,1.36,5.3)
  }
  planter(582.95,-735.55,4.02,1.38);planter(567.37,-735.55,5.99,1.38);
  planter(567.66,-753.31,5.24,1.29);planter(583.9,-753.29,4.12,1.27);
  // Pergola and loose voile shade, draped in three shallow catenaries.
  for(let s of [-1,1]){
   const x=568.5+4.71*s;
   for(let t of [-1,1])panel(x,-743.2+4.9*t,.199,.206,0,3.51,wood9,ipe,'post');
   m.panel(x,y+3.429,-743.2,.23,.24,10.61,iron);
   f.panel(x-s*.12,y+3.32,-743.2,.07,.03,9.96,light,lamp)
  }
  for(let i=0;i<=21;i++)m.panel(568.5,y+3.61,-748.25+i*.481,10.32,.196,.098,teak,ipe);
  for(let j=0;j<3;j++){
   const z=-748.05+3.25*j;
   for(let i=0;i<10;i++){
    const point=(u,k)=>[568.5+u*4.6,y+3.42-.46*sin(k*.1*PI),z+.319*k];
    m.face(point(-1,i),point(-1,i+1),point(1,i+1),point(1,i),j===1?0xe4c68b:0xffefd3,R8.wool)
   }
  }
  bodyAt(568.5,-743.2,10.3,10.4,y+2.94,y+3.71,'roof');
  panel(568.52,-743.24,9.89,10.27,0,.055,0xd59962,ipe,'slab');
  // Reading sofas face opposite horizons. Table and cushion seams stay close-only.
  for(let s of [-1,1]){
   const z=-743.15+s*2.57,seat=568.57;
   panel(seat,z,5.4,1.08,.054,.395,wood9,ipe,'seat');
   panel(seat,z-.437*s,5.41,.22,.39,1.173,pine,plain,'seat');
   bodyAt(seat,z,5.4,1.1,y+.39,y+.65,'seat');
   for(let j of [-1,0,1]){
    f.panel(seat+j*1.73,y+.514,z+.075*s,1.716,.236,.86,ivory,R8.wool,.09);
    f.panel(seat+j*1.73,y+.879,z-.236*s,1.707,.699,.217,ivory,R8.wool,.08,[s*-.13,0,0]);
    if(j)f.panel(seat+j*2.08,y+.918,z+.026*s,.513,.567,.25,j>0?0x388187:0xc96141,R8.wool,.103,[-.09*s,.2*j,.07])
   }
   restSpot(seat,y+.055,z,{x:0,z:1.07*s,label:s<0?'坐看北湾':'坐看玻璃花园',eye:[0,1.29,.24*s],yaw:s<0?0:PI,rise:.202,pitch:-.071,r:1.61});
   for(let k of [-1,1]){
    let u=seat+3.553*k,v=z+.114*s;
    f.disc(u,y+.29,v,.085,.5,gold,brushed,9);
    f.disc(u,y+.56,v,.544,.063,ivory,travertine,20);
    bodyAt(u,v,1.06,1.06,y,y+.611,'table');
    f.panel(u,y+.626,v,.53,.061,.359,k===1?0x405464:0xb85c42,plain,0,[0,.24*k,0]);
    f.disc(u+.18,y+.757,v+.29,.096,.207,pine,plain,10);
    f.disc(u+.18,y+.862,v+.29,.078,.01,0x693727,plain,10)
   }
  }
  // Open exercise court with three cork mats, rolled towels and a stretch barre.
  m.panel(583.01,y+.014,-744.21,6.99,.027,12.79,0x9d6950,ipe);
  for(let i=-1;i<=1;i++){
    const x=583+i*1.67,z=-745.28+i*.33,c=[0x56866f,0xe2ba78,0x59809b][i+1];
    f.panel(x,y+.039,z,1.02,.022,2.52,c,R8.wool);
    for(let a of [-1,1]){
     f.panel(x+.442*a,y+.056,z,.019,.011,2.49,0xf5e9cf);
     f.pole([x-.398,y+.145,z+1.031+.184*a],[x+.401,y+.145,z+1.031+.184*a],.094,ivory,R8.wool,10)
    }
    f.disc(x+.587,y+.198,z-.91,.081,.341,c,brushed,12);
    f.disc(x+.587,y+.38,z-.91,.058,.045,iron,brushed,10)
  }
  for(let z of [-749.41,-745.08,-740.76])panel(586.18,z,.078,.08,.03,1.29,iron,brushed,'post');
  for(let n of [.86,1.24])m.pole([586.18,y+n,-749.41],[586.18,y+n,-740.76],.051,teak,ipe,9);
  bodyAt(586.18,-745.08,.12,8.72,y,y+1.31,'rail');
  // Citrus pots and small globe lanterns strung under the north beam.
  for(let i of [-1,1]){
   const u=575+i*10.48,v=-751.57;
   m.disc(u,y+.359,v,.553,.712,0x9d573d,travertine,10);
   bodyAt(u,v,1.12,1.11,y,y+.76,'planter');
   m.pole([u,y+.67,v],[u,y+2.1,v],.083,0x705539,plain,7);
   for(let j=0;j<4;j++){
    const x=u+.51*cos(2.4*j),z=v+.48*sin(2.4*j);
    crown(x,y+1.94+.21*j,z,.86,.736,hash(j,u));
    for(let k=0;k<4;k++)f.primitive(stoneG,x+.603*cos(k*2+j),y+1.67+.18*j,z+.6*sin(k*2+j),.09,.115,.09,0xffb849)
   }
  }
  for(let s of [-1,1]){
   const at=i=>[563.82+.78*i,y+3.29-.47*sin(i*PI/12),-743.2+4.88*s];
   for(let j=0;j<12;j++){
    f.pole(at(j),at(j+1),.012,iron,plain,5);
    let [a,b,c]=at(j);
    f.primitive(bushG,a,b-.12,c,.092,.134,.092,light,lamp);
    if(j%3===0)glow(a,b-.11,c)
   }
  }
  // Full-height panoramic lift. Only the session moves the cab and landing doors.
  const lift=visibility(group('榕湾 · 观景电梯',root,X,0,Z),X,24,Z,137);
  const cab=group('观景轿厢',lift),car=model(cab,false),doors=[];
  bodyAt(X,Z,4.31,3.56,ground,y+3.98,'shaft');
  mass.panel(X,y+3.77,Z,4.63,.419,3.91,iron);
  m.panel(X,low-.06,Z,4.55,.12,3.69,ivory,travertine);
  for(let s of [-1,1]){
    let x=X+2.052*s;
    mass.panel(x,(low+y+3.62)/2,Z,.195,h+3.62,3.51,0x506966);
    for(let k of [-1,1])mass.panel(x-.149*s,(low+y+3.62)/2,Z+1.712*k,.21,h+3.64,.17,gold);
    for(let j=1;j<=11;j++){
      let H=low+h*j/11;
      m.panel(X,H,Z+1.729*s,4.07,.139,.082,iron)
    }
    m.face([X-1.89,low+3.34,Z+1.68*s],[X+1.89,low+3.34,Z+1.68*s],[X+1.89,y-.01,Z+1.68*s],[X-1.89,y-.01,Z+1.68*s],0x9bccd0,softGlass);
    car.panel(s*1.77,1.41,0,.101,2.89,2.91,0xcaab83,oak);
    car.panel(s*1.66,1.02,0,.097,.081,2.8,gold,brushed);

    car.panel(0,2.53,s*1.373,3.44,.067,.05,light,lamp);

    for(let [H,side] of [[low,1],[y,-1]]){
      const door=group('层门',lift,s*.802,H,1.764*side),b=model(door,false);
      b.panel(0,1.39,0,1.599,2.78,.067,0x455a56,brushed);
      b.panel(s*.702,1.391,.04*side,.079,2.55,.06,gold,brushed);
      b.panel(-s*.64,1.391,.05*side,.032,2.52,.035,light,lamp);
      b.end();doors.push({door,s,H});
      m.panel(X+1.769*s,H+1.56,Z+side*1.77,.39,3.16,.37,iron);
      m.panel(X+1.736*s,H+1.31,Z+side*1.975,.151,.414,.04,gold,brushed);
      m.panel(X+1.736*s,H+1.33,Z+side*2.004,.078,.08,.022,light,lamp)
    }
  }
  for(let [H,side] of [[low,1],[y,-1]]){
   const a=side===1?0:PI;
   m.panel(X,H+3.06,Z+1.749*side,4.16,.598,.42,pine);
   plaque(lift,0,H+3.052,side*1.971,side>0?'观景梯 · 空中花园':'观景梯 · 首层','BANYAN   /   '+(side>0?'RF    ↑':'01    ↓'),2.19,a,{bg:'#235c53'});
   m.panel(X,H+1.68,Z-1.62*side,3.98,3.29,.067,0xb8dadc,softGlass)
  }
  car.panel(0,-.104,0,3.81,.208,3.01,ivory,travertine);
  car.panel(0,2.866,0,3.81,.12,3.01,iron);
  for(let x of [-1.15,1.15])car.panel(x,2.784,0,.187,.05,2.56,light,lamp);
  car.end();cab.position.y=low;
  function reset(){
    for(const {door,s} of doors)door.position.x=s*.802;
    cab.position.y=low
  }
  function ride(up){
    const S=R8.smooth,L=R8.lerp;
    const start=up?low:y,end=up?y:low,side=up?1:-1;
    const u=X+(state.seat?.466:-.466),origin={...P},finish={x:u,y:end,z:up?-731.69:-722.4,yaw:up?0:PI,pitch:-.028};
    const done=()=>Trips.leave(false,finish);
    const s={kind:'hoodLift',title:up?'观景梯 · 空中花园':'观景梯 · 首层',buttons:[['KeyE','直接抵达',done,'main']],free:reset};
    s.tick=()=>{
     const t=s.t,enter=S(.37,1.37,t),exit=S(6.69,7.82,t),progress=S(1.68,6.21,t);
     const turn=up?PI*S(.99,2.14,t)*(1-S(5.69,6.77,t)):0;
     for(let a of doors){
       let f=a.H===start?S(0,.54,t)*(1-S(1.31,1.68,t)):S(6.22,6.68,t);
       a.door.position.x=a.s*(.802+1.589*f)
     }
     cab.position.y=L(start,end,progress);
     P.x=L(origin.x,u,S(0,.78,t));P.z=L(L(origin.z,Z,enter),finish.z,exit);P.y=cab.position.y;
     const dir=up?0:PI;
     P.yaw=origin.yaw+shortAngle(dir-origin.yaw)*S(0,.55,t)+turn+s.pan;
     P.pitch=L(origin.pitch,-.028,enter)-.171*sin(PI*progress)+s.tilt;
     Trips.status((up?'上行':'下行')+'  ·  '+Math.round(P.y)+' 米','拖动环顾　·　E 直接抵达',t/7.82);
     if(t>=7.82)done()
    };
    s.lens=()=>Trips.camera(P.x,P.y+1.63,P.z,P.yaw,P.pitch,68);
    Trips.begin(s)
  }
  R8.action(X,low,-723.6,2.42,'乘观景梯上天台',()=>ride(true),()=>abs(P.y-low)<.42&&P.z>-725.04);
  R8.action(X,y,-730.4,2.43,'乘观景梯回首层',()=>ride(false),()=>abs(P.y-y)<.42&&P.z< -728.55);
  Trips.point('hoodRoof','榕湾空中花园',X,y,-737.45,-.247,.023,'沿玻璃连桥乘观景梯回首层。木廊下能看海，东侧是露天伸展区。',4);
  m.end();f.end()
 }

 roofGarden();
 mass.end();surface.end();
 for(let m of cells.values())m.end();
 for(let batch of farTrees.values()){
  const part=batch.model.end().children[0],obj=new T.InstancedMesh(part.geometry,part.material,batch.entries.length);
  obj.name='榕荫里 · 远树';obj.setColorAt(0,batch.entries[0].color);
  obj.frustumCulled=false;root.add(obj);batch.obj=obj
 }
 const shadeFeet=new T.InstancedMesh(shadePlane,shadeMat,shadowPoses.length);
 shadeFeet.name='户外 · 林下微光';
 shadowPoses.forEach((a,i)=>shadeFeet.setMatrixAt(i,a));root.add(shadeFeet);
 shadowPoses.length=0;
 flora.finish();
 root.traverse(o=>{
  if(o.material!==windows)return;
  const g=o.geometry,n=g.attributes.position.count,uv=new Float32Array(n*2);
  for(let i=0;i<n;i+=4)uv.set([0,0,1,0,1,1,0,1],i*2);
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
 });
 // Compress private vertex buffers only. The shared V8 primitives, actor
 // meshes, wind assets, physical positions and texture coordinates stay intact.
 const packed=new Set();
 root.traverse(o=>{
   const g=o.geometry;
   if(!o.isMesh||o.isInstancedMesh||!g||packed.has(g)||!g.attributes.color)return;
   packed.add(g);
   for(const name of ['normal','color']){
     const attr=g.attributes[name];
     if(!attr||attr.normalized||attr.itemSize!==3||!attr.isBufferAttribute)continue;
     const a=attr.array,unit=name==='normal'?127:255;
     if(name==='color'&&a.some(t=>t<0||t>1))continue;
     const bytes=name==='normal'?new Int8Array(a.length):new Uint8Array(a.length);
     for(let j=0;j<a.length;j++)bytes[j]=Math.round(clamp(a[j],-1,1)*unit);
     g.setAttribute(name,new T.BufferAttribute(bytes,3,true))
   }
 });
 packed.clear();
 const halo=R8.canvasTexture(64,64,p=>{
  const g=p.createRadialGradient(32,32,0,32,32,32);
  for(let [r,a] of [[0,.97],[.08,.55],[.28,.16],[.7,.047],[1,0]])g.addColorStop(r,'rgba(255,191,98,'+a+')');
  p.fillStyle=g;p.fillRect(0,0,64,64)
 },'榕荫里 · 灯晕');
 const stars=new T.Points(new T.BufferGeometry().setFromPoints(glowSpots),new T.PointsMaterial({
   size:2.88,map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 root.add(stars);
 // Single instanced light spill on pavements, depth-tested against buildings.
 const spill=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),
   new T.MeshBasicMaterial({map:halo,color:0xffda9a,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),
   groundSpots.length);
 spill.name='榕荫里 · 檐下灯影';
 for(let i=0;i<groundSpots.length;i++){
   const [x,z,size]=groundSpots[i];
   spill.setMatrixAt(i,new T.Matrix4().makeScale(size,1,size).setPosition(x,1.724,z))
 }
 root.add(spill);
 const prevEye=new V(1e6,0,0);let previousQuality=-1;
 detailCallbacks.push((camera,q,always)=>{
   const p=camera.position,night=nightMix.value;
   const d2=max(0,abs(p.x-668.5)-188.5)**2+max(0,abs(p.z+511)-279)**2;
   root.visible=d2<(p.y>52?1170:470)**2;
   if(!root.visible)return;
   lamp.emissiveIntensity=.093+night*1.61;
   stars.visible=night>.016;stars.material.opacity=night;
   spill.visible=stars.visible;spill.material.opacity=.61*night;
   if(!always&&q===previousQuality&&prevEye.distanceToSquared(p)<2.5)return;
   prevEye.copy(p);previousQuality=q;
   const cutoff=94*(q===2?1:q===1?.78:.53);
   for(let {entries,obj} of farTrees.values()){
    let n=0;
    for(let e of entries){
     if((e.x-p.x)**2+(e.z-p.z)**2+(ground-p.y)**2<cutoff*cutoff)continue;
     obj.setMatrixAt(n,e.matrix);obj.setColorAt(n++,e.color)
    }
    obj.count=n;obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true
   }
 });
 return {root};
})();
