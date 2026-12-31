// 榕荫里 · Blueberry Island. Metres, +Z towards the beach. Installed before physics.
const Quarters9=(()=>{
 const {model,group,plain,brushed,ipe,oak,travertine,softGlass,shadedGlass,hash,visibility,plaque}=R8;
 const ground=1.622, lane=1.68, paving=1.706, ivory=0xece8dd, teak=0x897462, brass=0xb39a76, iron=0x354443;
 const root=group('蓝莓岛 · 榕荫里'),flora=landscapeGroup('榕荫里 · 绿荫');
 const key=(x,z)=>hash(Math.round(x*13),Math.round(z*17));
 const lamp=R8.phong('榕荫里 · 琥珀灯罩',0xffffff,48,0x987449,{vertexColors:true,emissive:0xffb460});
 const light=0xffe8ba,glowSpots=[],groundSpots=[];
 function glow(x,y,z){glowSpots.push(new V(x,y,z));Skyline9.lamp(x,y,z,.67,.095,.934)}
 // The original dusk uniform drives both interior lamps and occupied flats.
 // Facade quads use their own UVs so curtains and joinery survive setbacks.
 // The distant fronds and the distant glazing share the same facade batch.
 // Two masks are painted once. Each sill has a different crop and length.
 const vines=R8.canvasTexture(512,512,(p,w,h)=>{
   const leaf=(x,y,a,l,r,t)=>{
     p.save();p.translate(x,y);p.rotate(a);
     p.fillStyle=t;
     p.beginPath();p.moveTo(0,0);
     p.bezierCurveTo(l*.13,-r,l*.57,-r,l,0);
     p.bezierCurveTo(l*.49,r,l*.19,r,0,0);p.fill();p.restore()
   };
   for(let row=0;row<2;row++){
     const H=h*.5,Y=H*row;
     p.save();p.beginPath();p.rect(0,Y,w,H);p.clip();
     for(let i=0;i<91;i++){
       const k=hash(i+32,row+12),q=hash(i*7,29+row);
       const x=11+(w-22)*hash(i*9+107,row),y=Y+39+k*27;
       const height=30+q*q*(101+68*sin(x*.046+row*2));
       const many=Math.round(height/10);
       const tone=i<47?'#344e39':k<.35?'#577743':k>.66?'#86a55f':'#62854e';
       let a=x,b=y;
       for(let j=0;j<many;j++){
         const v=(j+1)/many,u=x+v*(13*sin(v*6+k*8)+14*(q-.5)),z=y+v*height;
         p.lineWidth=2.3-v;p.strokeStyle=tone;p.beginPath();p.moveTo(a,b);p.lineTo(u,z);p.stroke();
         const c=hash(j+13*i,row);
         leaf(u,z,PI*.5+(j%2?-1:1)*(.64+c*.581),13+14*c-6*v,7+4*k-4*v,tone);
         a=u;b=z
       }
       for(let j=0;j<5;j++)leaf(x,y,-.27-j*.641,25+28*hash(i+9,j),11,tone)
     }
     p.restore()
   }
 },'廊下 · 蕨与垂蔓');
 const windows=R8.phong('榕荫里 · 烟青窗',0xffffff,93,0x597679,{vertexColors:true});
 windows.userData.islandLight=true;
 windows.customProgramCacheKey=()=>'hood-windows-10-banyan';
 windows.onBeforeCompile=sh=>{
   sh.uniforms.hoodDusk=nightMix;sh.uniforms.banyanFronds={value:vines};
   sh.vertexShader='varying vec2 hoodPane;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhoodPane=uv;');
   sh.fragmentShader='varying vec2 hoodPane;uniform float hoodDusk;uniform sampler2D banyanFronds;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 st=hoodPane, ed=min(st,1.-st);
    if(vColor.b>.9){
      float u=vColor.r<.5?st.x:1.-st.x;
      vec4 foliage=texture2D(banyanFronds,vec2(u,(st.y+step(.521,vColor.g))*.493+.004));
      if(foliage.a<.295)discard;
      diffuseColor.rgb=foliage.rgb*(.782+vColor.g*.298);
    }else{
    float h=vColor.r, bays=h>.35?3.:2.;
    float opening=.08+.18*h;
    float pleats=(.62+.2*cos(st.x*119.+h))*(1.-smoothstep(opening-.024,opening,ed.x));
    float footprint=clamp(length(vViewPosition)*.00056,.013,.145);
    float seam=abs(fract(st.x*bays+.5)-.5);
    float mullion=(1.-smoothstep(0.,.026+footprint*1.66,seam))*min(.92,.027/footprint);
    float pane=smoothstep(0.,.015+footprint*.44,ed.x)*smoothstep(.005,.041,ed.y)*(1.-mullion);
    vec3 rayW=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    float sky=smoothstep(-.27,.87,st.y*.33-.49*rayW.y+.19*h);
    float grove=smoothstep(.0,.135,rayW.y+.087*sin(rayW.x*26.+rayW.z*7.)+.039*cos(53.*rayW.z+rayW.x*16.));
    float lit=smoothstep(.36,.45,h)*hoodDusk;
    vec3 dark=vec3(.027,.047,.056);
    vec3 tint=mix(vec3(.028,.077,.102),vec3(.188,.327,.425),sky)+pleats*vec3(.269,.212,.145);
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
    tint=mix(tint,vec3(.031,.083,.084),grove*.45);
    diffuseColor.rgb=mix(dark,tint,pane);
    totalEmissiveRadiance+=pane*(tint*(.24+.28*sky)*(1.-.88*hoodDusk)+lit*vec3(1.,.566,.263)*(.33+pleats+.14*st.y));
    }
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
       o.rotation.set(-PI*.5,PI-bodyYaw,0,'YXZ');
       o.position.set(px+sin(PI-bodyYaw)*1.51*actor.scale,H+1.012,pz+cos(PI-bodyYaw)*1.51*actor.scale);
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
 function exterior10(base,x,z,rx,rz,low,high){
   return typeof Veranda10==='undefined'?base:Veranda10.glass(base,{x,z,rx,rz,angle:0,low,high})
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
 // One top skin per patch of street. Branches end at the kerb returns,
 // and the junction supplies the missing pieces including the crosswalks.
 function districtWays(){
   const main={half:8,road:5,y:lane,ink:0x676e71};
   const side={half:4.43,road:2.85,y:1.657,ink:0x6a7476};
   const lake={half:4.43,road:4.43*.667,y:1.657,ink:0x556377};
   const chalk=0xf6ebcc,brassLine=0xe0b159,cycle=0x3e827d,stone=0xe2cead;
   const top=R8.asphalt;
   const xs=[499,660,838],zs=[-766,-690,-614,-554,-500,-431,-363,-298,-253];
   const across=z=>z===-500?main:z===-614?lake:side;
   const down=x=>x===660?main:side;
   // The full-width arrival has a single owner. Preserve the earlier
   // street geometry when loaded with a narrow coastal connector.
   const gate=typeof coastalLinks100==='function'?coastalLinks100().lakeGate:null;
   const bell=(x,z)=>gate&&Math.abs(x+side.half-gate.x)<.001&&z===gate.z?gate:null;
   // Keep the registration order. Stop the support slabs at the tangent
   // cuts so that no corner of an invisible slab extends into the lawn.
   const northTie=zs[0]-side.half-3.62;
   const slab=(ns,f,a,b,q)=>{
     const t=(a+b)/2,w=2*q.half;
     R8.floor(ns?f:t,ns?t:f,ns?w:b-a,ns?b-a:w,q.y,.096)
   };
   slab(true,660,northTie,-232,main);
   for(const [a,b]of [[480,652],[668,857]])slab(false,-500,a,b,main);
   for(const x of [499,838])for(const [a,b]of [[zs[0]+side.half,-508],[-492,zs.at(-1)-side.half]])slab(true,x,a,b,side);
   for(const z of zs)if(z!==-500){
     slab(false,z,503.43,652,side);
     if(z!==-431)slab(false,z,668,833.57,side)
   }
   // One surface and one contact patch for each swept verge. At the
   // four outside corners the old rectangular slabs would support grass.
   const tread=Skins10.create(0,0,0,.096);
   const panel=(a,b,c,d,colour,material=plain,walk=true)=>{
     if(b[0]===c[0]&&b[1]===c[1]&&b[2]===c[2])c=d;
     const det=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
     if(det>0)[a,c]=[c,a];
     surface.face(a,b,c,d,colour,material);
     if(walk)tread(a,b,c,d)
   };
   const hem=(a,b)=>{
     const low=p=>[p[0],ground-.081,p[2]];
     surface.face(a,b,low(b),low(a),0xb8a991,travertine)
   };
   function outerBend(x,z){
     const i=x===499?1:-1,k=z===-766?1:-1;
     const {half:H,road:W,ink,y}=side;
     const at=(t,r)=>[x+i*(H-r*cos(t)),y,z+k*(H-r*sin(t))];
     // Continue both edge lines and the centre dashes around the turn.
     // The inner pavement is a fan, leaving an uninterrupted walking line.
     const N=24;
     for(let j=0;j<N;j++){
       const a=PI*.5*j/N,b=PI*.5*(j+1)/N;
       const band=(r,s,c,m)=>panel(at(a,r),at(a,s),at(b,s),at(b,r),c,m);
       band(0,H-W-.12,stone,travertine);
       for(const sign of [-1,1]){
         const line=H+sign*(W-.288);
         band(H+sign*W,H+sign*(W+.12),ivory);
         band(H+sign*.049,line,ink,top);
         band(line,line+sign*.073,0xe8d3b5);
         band(line+sign*.073,H+sign*W,ink,top)
       }
       const mark=j%12>=3&&j%12<9;
       band(H-.049,H+.049,mark?brassLine:ink,mark?plain:top);
       band(H+W+.12,2*H,stone,travertine);
       hem(at(a,2*H),at(b,2*H))
     }
   }
   // North garden court. The 15.95 m left beyond the last zebra fits a
   // 7.27 m return, two reverse curves and the original 10 m carriageway.
   // Positive Z points back down the street. The paved rim continues on
   // both sides of the head and doubles as the northern walking route.
   function northCourt(){
     const X=660,Z=-781.5,R=7.27,F=3.777,W=main.road,bed=1.72,lip=2.59;
     const reach=Math.sqrt((R+F)**2-(F+W)**2),cut=Math.atan2(reach,F+W);
     const start=northTie-Z;
     const at=(a,r,h=0)=>[X+r*cos(a),lane+h,Z+r*sin(a)];
     const rim=(p,q,first,last)=>{
       const band=(u,v,c,m)=>panel(p(u),p(v),q(v),q(u),c,m);
       band(-.288,-.215,chalk);band(-.215,0,main.ink,top);
       band(0,.12,ivory);
       panel(p(.12),p(first-.233),q(last-.233),q(.12),stone,travertine);
       panel(p(first-.233),p(first),q(last),q(last-.233),0xc5aa86,travertine);
       hem(p(first),q(last))
     };
     // The radial cuts follow the inner edge of the painted line. This
     // keeps the tapered entrance and the garden apron on the same mesh.
     function sector(p,q){
       const aim=u=>Math.atan2(u[2]-Z,u[0]-X);
       const a=aim(p),b=aim(q),ring=(r,s,h,k,c,m=travertine,walk=false)=>
          panel(at(a,r,h),at(a,s,k),at(b,s,k),at(b,r,h),c,m,walk);
       panel(at(a,lip),p,q,at(b,lip),main.ink,top);
       ring(lip,lip-.117,0,.013,ivory,plain,true);
       ring(lip-.117,bed+.12,.013,.061,0xc59772,travertine,true);
       ring(bed+.12,bed,.061,.092,0xd9c8ac,travertine,true);
       ring(bed,bed,.092,.284,0x365b56);
       ring(bed,bed,.284,.308,0xdba761,plain);
       ring(bed,bed,.308,.369,0x365b56);
       ring(bed,bed-.158,.369,.381,ivory);
       ring(bed-.158,bed-.158,.381,.276,0x806746);
       ring(bed-.158,0,.276,.316,0x546145)
     }
     for(const s of [-1,1]){
       const stem=(u,d)=>[X+s*(W+d),lane,Z+u];
       rim(d=>stem(start,d),d=>stem(reach,d),3,3);
       const a=stem(start,-.288);
       sector([X,lane,Z+start],a);sector(a,stem(reach,-.288));
       const radius=(j,d)=>{
          const t=cut*j/12;
          return [X+s*(W+F-(F-d)*cos(t)),lane,Z+reach-(F-d)*sin(t)]
       };
       const width=j=>3-.48*R8.smooth(0,12,j);
       for(let j=0;j<12;j++){
          rim(d=>radius(j,d),d=>radius(j+1,d),width(j),width(j+1));
          sector(radius(j,-.288),radius(j+1,-.288))
       }
     }
     const turn=j=>cut-(PI+2*cut)*j/64;
     for(let j=0;j<64;j++){
        const p=d=>at(turn(j),R+d),q=d=>at(turn(j+1),R+d);
        rim(p,q,2.52,2.52);sector(p(-.288),q(-.288))
     }
     // Inbound on the east side. Stagger the two arcs of the arrows
     // and keep the centre of the crossing clear of additional paint.
     for(const a of [.047,-PI*.5,-PI-.047]){
        const p=(u,r)=>at(a-u,r,.012);
        for(let j=0;j<7;j++){
           const u=-.285+.053*j;
           panel(p(u,4.693),p(u,4.883),p(u+.053,4.883),p(u+.053,4.693),ivory,plain,false)
        }
        panel(p(.086,4.284),p(.086,5.298),p(.292,4.823),p(.292,4.795),ivory,plain,false)
     }
     for(let j=0;j<16;j++){
        const a=PI*j/8,p=at(a,bed-.174);
        bodyAt(p[0],p[2],.348,.676,lane-.04,lane+.427,'planter',-22.5*j)
     }
     bodyAt(X,Z,2.22,2.22,lane-.04,lane+.51,'planter');
     for(let j=0;j<17;j++){
        const p=at(j*2.4,1.203*Math.sqrt(j/16));
        shrub(p[0],p[2],.539+.089*cos(2.17*j),j%3,lane+.276)
     }
   }
   northCourt();
   // A strip's local +d runs south or east. Every edge is generated
   // from the same interval endpoints. Paint replaces pavement in the
   // mesh, including at the stop bars. There are no coplanar decals.
   function run(ns,f,a,b,q,A,B){
     if(b-a<.001)return;
     const {road:R,half:W,ink,y}=q,L=b-a;
     const limit=A&&B?L*.5:L;
     const cutA=A?Math.min(3.62,limit):0,cutB=B?Math.min(3.62,limit):0;
     const left=a+cutA,right=b-cutB;
     const grade=d=>d<left?A+(y-A)*(d-a)/cutA:d>right?B+(y-B)*(b-d)/cutB:y;
     const at=(d,u)=>ns?[f+u,grade(d),d]:[d,grade(d),f+u];
     const band=(u,v,x,z,c,m=plain)=>{
       if(v-u<.00001||z-x<.00001)return;
       if(ns)surface.face(at(v,x),at(v,z),at(u,z),at(u,x),c,m);
       else surface.face(at(u,z),at(v,z),at(v,x),at(u,x),c,m)
     };
     function edges(u,v){
       for(const s of [-1,1]){
        const fill=(x,z,c,m)=>band(u,v,s>0?x:-z,s>0?z:-x,c,m);
        if(q===lake){
          fill(R,.691*W,chalk);
          fill(.691*W,.814*W,cycle);
          fill(.814*W,W,0xd9cdb7,travertine)
        }else if(!ns&&f===-500&&u<494.57&&s>0){
          // The west tram actually turns through this curb. Match its
          // tangent and leave the transverse pedestrian band continuous.
          if(u<480.5)band(u,min(480.5,v),R,R+.12,ivory);
          if(v>480.5)band(max(480.5,u),v,R,R+.12,stone,travertine);
          fill(R+.12,W,stone,travertine)
        }else{
          fill(R,R+.12,ivory);
          fill(R+.12,W,stone,travertine)
        }
       }
     }
     function regular(u,v){
       if(v-u<.001)return;
       const lip=q===lake?.619*W:R-.288,end=q===lake?.633*W:lip+.073;
       for(const s of [-1,1]){
         band(u,v,s<0?-R:end,s<0?-end:R,ink,top);
         band(u,v,s<0?-end:lip,s<0?-lip:end,q===side?0xe8d3b5:chalk)
       }
       if(q===lake){
         band(u,v,-lip,-.021*W,ink,top);
         band(u,v,-.021*W,-.011*W,brassLine);
         band(u,v,-.011*W,.011*W,ink,top);
         band(u,v,.011*W,.021*W,brassLine);
         band(u,v,.021*W,lip,ink,top)
       }else if(q===main){
         band(u,v,-lip,-.066,ink,top);band(u,v,.066,lip,ink,top);
         const n=Math.max(1,Math.round((v-u)/6)),pace=(v-u)/n;
         for(let i=0;i<n;i++){
           const p=u+i*pace;
           band(p,p+.301*pace,-.066,.066,ink,top);
           band(p+.301*pace,p+.699*pace,-.066,.066,ivory);
           band(p+.699*pace,p+pace,-.066,.066,ink,top)
         }
       }else{
         const N=Math.max(1,Math.round((v-u)/5)),d=(v-u)/N;
         for(let j=0;j<N;j++){
            const a=u+j*d,b=a+d,t=a+d*.512;
            band(a,t,-lip,-.049,ink,top);band(a,t,-.049,.049,brassLine);
            band(a,t,.049,lip,ink,top);band(t,b,-lip,lip,ink,top)
         }
       }
       edges(u,v)
     }
     function crossing(origin,sign){
       const d=t=>origin+sign*t;
       const fill=(a,b,x,z,c,m)=>band(Math.min(d(a),d(b)),Math.max(d(a),d(b)),x,z,c,m);
       const rotary=gate?.ring&&(
         ns&&f===838&&Math.abs(Math.abs(origin+614)-gate.half)<.002||
         !ns&&f===-614&&Math.abs(origin-838+gate.west)<.002);
       const zebra=!rotary&&(q===main||q===lake||A===lane&&sign===1||B===lane&&sign===-1||
         ns&&Math.abs(Math.abs(origin+614)-(bell(f,-614)?.half??lake.half))<.002);
       const n=q===main?11:7,margin=.221,pitch=(2*R-2*margin)/n;
       if(zebra){
         fill(0,.387,-R,R,ink,top);
         fill(.387,2.288,-R,-R+margin,ink,top);
         fill(.387,2.288,R-margin,R,ink,top);
         for(let i=0;i<n;i++){
           const x=-R+margin+i*pitch;
           fill(.387,2.288,x,x+.236*pitch,ink,top);
           fill(.387,2.288,x+.236*pitch,x+.764*pitch,chalk);
           fill(.387,2.288,x+.764*pitch,x+pitch,ink,top)
         }
         fill(2.288,2.912,-R,R,ink,top);
         const stop=(ns?-1:1)*sign;
         const lo=stop>0?.129:-R+.223,hi=stop>0?R-.223:-.129;
         fill(2.912,3.104,-R,lo,ink,top);fill(2.912,3.104,lo,hi,chalk);
         fill(2.912,3.104,hi,R,ink,top);fill(3.104,3.62,-R,R,ink,top)
       }else fill(0,3.62,-R,R,ink,top);
       edges(Math.min(origin,d(3.62)),Math.max(origin,d(3.62)))
     }
     if(A)crossing(a,1);
     if(B)crossing(b,-1);
     regular(left,right)
   }
   // Nodes are non-overlapping rectangles with one owner even when one arm
   // is closed. Use an elliptical corner cut to join unlike pavement widths.
   function junction(x,z){
     const h=across(z),v=down(x),X=v.half,Z=h.half,W=v.road,D=h.road;
     const y=Math.max(h.y,v.y),ink=h===lake?lake.ink:y===lane?main.ink:side.ink;
     const east=(x!==838||h!==side)&&!(x===660&&z===-431),west=x!==499||h===main;
     const north=x===660||z!==zs[0],south=x===660||z!==zs.at(-1);
     const z0=north?-Z:-4,z1=south?Z:4;
     const rect=(a,b,c,d,tint,m=plain)=>quad(surface,x+(a+b)*.5,y,z+(c+d)*.5,b-a,d-c,tint,m);
     const point=(u,d)=>[x+u,y,z+d];
     const fill=(a,b,c,d,tint,m=plain)=>surface.face(a,b,c,d,tint,m);
     // Central clear area. No stripe or sidewalk may bisect this surface.
     rect(-W,W,-D,D,ink,top);
     for(const k of [-1,1]){
       const outer=k<0?z0:z1,lo=k<0?-X:W,hi=k<0?-W:X;
       const v0=k<0?outer:D,v1=k<0?-D:outer;
       const ew=k<0?west:east,ns=k<0?north:south;
       if(ew)rect(lo,hi,-D,D,ink,top);
       else{
        const seam=k*(W+.12),wall=k*W;
        rect(Math.min(k*X,seam),Math.max(k*X,seam),-D,D,stone,travertine);
        rect(Math.min(seam,wall),Math.max(seam,wall),-D,D,ivory)
       }
       if(!ns){
         rect(-W,W,Math.min(outer,k*(D+.12)),Math.max(outer,k*(D+.12)),stone,travertine);
         rect(-W,W,Math.min(k*D,k*(D+.12)),Math.max(k*D,k*(D+.12)),ivory)
       }else if(h!==lake||!west)rect(-W,W,v0,v1,ink,top);
       else{
         // A broken green guide across the two turning paths. The cycle
         // strip runs parallel to the through carriageway, never into a kerb.
         const pass=(a,b,u,d,t,m)=>rect(a,b,k>0?u:-d,k>0?d:-u,t,m);
         const near=.691*Z,far=.814*Z,n=v===main?9:5,pace=2*W/n;
         pass(-W,W,D,near,ink,top);pass(-W,W,far+.093,Z,ink,top);
         for(let i=0;i<n;i++){
           const a=-W+i*pace,b=a+.757*pace;
           pass(a,b,near,far,cycle);pass(a,b,far,far+.093,chalk);
           pass(b,a+pace,near,far+.093,ink,top)
         }
       }
       for(const s of [-1,1]){
        const open=s<0?west:east,edge=Math.abs(outer),span=X-W;
        const p=(u,d)=>point(s*u,k*d);
        const bar=(l,r,a,b,col,mat)=>fill(p(l,a),p(r,a),p(r,b),p(l,b),col,mat);
        let lip=D;
        if(h===lake&&open){
          bar(W,X,D,.691*Z,chalk);
          if(west)bar(W,X,.691*Z,.814*Z,cycle);
          else{
            // The west end is a T. Flare the final strip onto the paved
            // side approach instead of pointing into a closed arm.
            const a=p(W,.691*Z),b=p(X,.691*Z),c=p(X,.814*Z),d=p(W,.814*Z);
            const u=p(W+.446,.691*Z),v=p(W+.152,.814*Z);
            fill(u,b,c,v,cycle);fill(a,u,v,d,stone,travertine)
          }
          lip=.814*Z
        }
        if(!ns||!open){
          bar(W,X,lip,edge,stone,travertine);
          continue
        }
        const cut=(i,border)=>{
          const t=i*PI/12;
          return p(X-(span-border)*cos(t),edge-(edge-lip-border)*sin(t))
        };
        const inner=p(W,lip),corner=p(X,edge);
        for(let j=0;j<6;j++){
          const a=cut(j,0),b=cut(j+1,0),c=cut(j+1,.12),d=cut(j,.12);
          fill(inner,a,b,b,ink,top);fill(a,b,c,d,ivory);fill(corner,c,d,d,stone,travertine)
        }
       }
     }
   }
   for(const x of xs){
     const v=down(x),levels=x===838?zs.filter(z=>z!==-431):zs;
     let lo=x===660?northTie:null,prior=null;
     for(const z of levels){
       const h=across(z),y=Math.max(h.y,v.y);
       const arrival=bell(x,z),cut=arrival?.half??h.half;
       if(lo!==null)run(true,x,lo,z-cut,v,prior,y);
       if(arrival)arrival.draw(surface,x,z,y,v.half,v.road,arrival);
       else if(x!==660&&(z===zs[0]||z===zs.at(-1)))outerBend(x,z);
       else junction(x,z);
       lo=z+cut;prior=y
     }
     if(x===660)run(true,x,lo,-232,v,prior,null)
   }
   for(const z of zs){
     const h=across(z);
     if(h===main)run(false,z,480,499-side.half,h,null,lane);
     run(false,z,499+side.half,652,h,h.y,lane);
     if(z!==-431)run(false,z,668,838-(z===-614&&gate?.ring?gate.west:side.half),h,lane,h.y);
     if(h===main)run(false,z,838+side.half,857,h,lane,null)
   }
 }
 districtWays();
 function alley(x,z0,z1,w=4.7){
  walk(x,(z0+z1)/2,w,z1-z0,1.674,0xd4cec0)
 }
 for(let [a,b] of [[-761.57,-694.43],[-685.57,-618.43],[-609.57,-558.43]])alley(756,a,b,7);
 for(let [a,b] of [[-761.57,-694.43],[-685.57,-671],[-637,-618.43],[-609.57,-558.43],[-549.57,-508]])alley(a===-761.57?554:577,a,b,5);
 for(let [a,b] of [[-492,-435.43],[-426.57,-367.43],[-358.57,-302.43],[-293.57,-257.43]])alley(556,a,b,5);
 walk(556,-240.5,5,17,lane,0xe7ceaa);
 alley(782,-492,-367.43,6);
 for(let x of [750,599])for(let [a,b] of [[-358.57,-302.43],[-293.57,-257.43]])alley(x,a,b,3.8);
 // Reuse the island's actual wind-animated fronds and scanned leaf silhouettes.
 // Separate low-cost crowns remain visible when fine leaves are culled.
 // Shared canopy species also cover the low residential gardens.
 const planted=[],farTrees=new Map(),buildingLimits=[];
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
   const tips=Canopy10.crag[i%3].mid;
   flora.add(tips,Canopy10.leaf,tr,0xdde9bc,19,87,false);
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
   Canopy10.clump(flora.add,matrix,color('#e6efc8',.82+t*.308),Math.floor(5*t),94,27,true)
 }
 function tree(x,z,h=8,palm=false){
   if(coastalLinks100().reserved(x,z,2.96))return;
   if(buildingLimits.some(([u,v,w,d])=>abs(u-x)<w+2.096&&abs(v-z)<d+2.096))return;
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
    Canopy10.plant(flora.add,Canopy10.frame,x,ground-.026,z,h,R,.87+.19*t,t*TAU,
     color('#c4d7a2',.62+t*.339),color('#e2d4c2',.824+t*.223),Math.floor(t*4)%4,33,104,566);
    bodyAt(x,z,.064*h,.064*h,ground-.07,c,'trunk');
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
     shrub(u+.172, v+.095,.669+t*.139,5,ground+h+.083);
     if(i%2===0){
       const fl=local(x,z,true);
       for(let l=0;l<5;l++){
        let a=l*2.4+t*PI,r=.13+.057*l;
        const xx=u+cos(a)*r,zz=v+r*sin(a),yy=ground+h+.43+.15*t+.042*sin(a);
        fl.pole([u,ground+h+.159,v],[xx,yy,zz],.009,0x57763c,plain,4);
        for(let j=0;j<5;j++){
          const dx=.068*cos(j*1.257),dz=.068*sin(j*1.257);
          fl.face([xx,yy,zz],[xx+dx*.69-dz*.41,yy+.025,zz+dz*.69+dx*.41],[xx+dx,yy+.047,zz+dz],
            [xx+dx*.67+dz*.43,yy+.018,zz+dz*.67-dx*.43],t>.57?0xe2ae8e:0xffefcb)
        }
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
   // The lake feeder uses its whole 8.86 m reservation. Stand the
   // lanterns on the grass outside the walk with their original posts.
   if(j%3===0)standard(x+2,z+(j%2?1:-1)*(z===-614?4.923:3.97))
 }
 for(let x of [493.4,843.6])for(let j=0;j<31;j++){
   const z=-763+j*16.73;if(abs(z+500)>14)tree(x,z,6.5+1.4*key(x,j),false)
 }
 // Banyan residential district, V10. Dimensions and collisions are permanent.
 // The silhouettes are resident. Only a small working set of facades and
 // furnished floors is materialised, even with the whole skyline in view.
 const D10=(()=>{
  const homes=[],blocks=[],doors=[],pendingActions=[],first=1.806;
  const F={stone:0xe5e1d6,paper:0xf8f5ed,mist:0xc8ccc6,grey:0xadb1a9,
    dark:0x334246,night:0x283433,steel:0x536465,bronze:0xb29d7c,wood:0x8a7662,
    ash:0xbaab92,linen:0xeee8dc,warm:0xffedc7,glass:0x8ca6a5};
  const greenMat=R8.finish('榕湾 · 庭草',islandTextures.grass,[.35,.35,.35],4.79,.107,11,0x111615,.42);
  const lime=R8.finish('榕湾 · 石灰岩',islandTextures.stone,[.341,.312,.339],3.78,.044,30,0x292522,.97);
  // Materials sampled in metres. The fine aggregate is directional, with
  // small-scale pores rather than repeating square tiles on the ceiling.
  const plaster=R8.phong('榕湾 · 微水泥',0xffffff,17,0x242420,{vertexColors:true});
  plaster.customProgramCacheKey=()=>'banyan-float10';
  plaster.onBeforeCompile=s=>{
    s.uniforms.hoodGrain={value:lut};
    s.vertexShader='varying vec3 stoneP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stoneP=position;');
    s.fragmentShader='uniform sampler2D hoodGrain;varying vec3 stoneP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 mantle=vec2(stoneP.x+stoneP.y*.36,stoneP.z+stoneP.y*.95);
      vec3 grit=texture2D(hoodGrain,mantle*.178).rgb;
      float pores=texture2D(hoodGrain,mantle*2.7).r;
      diffuseColor.rgb*=.921+.108*grit.g+.083*pores-.11*(1.-smoothstep(.05,.28,pores));
    `)
  };
  const walnut=R8.finish('榕湾 · 胡桃',islandTextures.wood,[.742,.167,.431],4.6,.047,19,0x28251f,.76);
  const linen=R8.finish('榕湾 · 亚麻',islandTextures.fabric,[1.668,1.33,1.23],2.47,.107,12,0x181716,.89);
  const bronze=R8.phong('榕湾 · 浅古铜',0xffffff,68,0x656154,{vertexColors:true});
  const lowE=R8.phong('榕湾 · 银灰夹层',0xffffff,105,0xbec6c8,{vertexColors:true,transparent:true,opacity:.2,depthWrite:false});
  lowE.customProgramCacheKey=()=>'banyan-low-e10';
  lowE.onBeforeCompile=sh=>{
    sh.uniforms.glowHood=nightMix;
    sh.fragmentShader='uniform float glowHood;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 tintDir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec3 panelNormal=inverseTransformDirection(normalize(normal),viewMatrix);
      float edge=pow(1.-abs(dot(tintDir,panelNormal)),3.);
      float depth=length(vViewPosition);
      float distant=smoothstep(11.,27.,depth)*.79;
      float strip=smoothstep(.07,.69,-tintDir.y);
      vec3 skyTint=mix(vec3(.032,.078,.087),vec3(.43,.64,.713),strip+.21);
      skyTint=mix(skyTint,vec3(.176,.144,.117),glowHood*.72);
      outgoingLight=mix(outgoingLight,skyTint,.55+.24*edge);
      diffuseColor.a=max(.17+edge*.46,distant);
      #include <opaque_fragment>`)
  };
  // Exterior-only glass. Cache on the address, not a transient shell or
  // floor, so walking back to an unloaded block does not clone more glass.
  const windowBase=R8.phong('榕湾 · 外窗',0xffffff,113,0x9eb8c5,{vertexColors:true,transparent:true,opacity:.25,depthWrite:false});
  function outerGlass(b){
    if(!b.outer){
      b.outer=typeof Veranda10==='undefined'?lowE:Veranda10.glass(windowBase,
        {x:b.x,z:b.z,rx:b.w*.5,rz:b.d*.5,angle:b.angle,low:b.levels[0].y,high:b.record.height+2.96})
    }
    return b.outer
  }
  const zones=[
    ['hoodCape','云岬里','CAPE','逐级收分的湾景公寓，乘内梯登顶层花园。'],
    ['hoodAurora','澜庭','LAGOON','越过玻璃花园看海，楼上有阅读层和观景廊。'],
    ['hoodTerrace','浮光台','TERRACE','庭院两侧都有入口，可上楼挑一间带露台的住处。'],
    ['hoodWalnut','木棉巷','COTTON','推门上楼，沿着木梯走进带小阳台的联排住宅。'],
    ['hoodArcade','林下里','ARCADE','街角店铺背后是公寓大堂。楼顶可眺望北岸。'],
    ['hoodPark','镜湖庭','MIRROR','靠近喷泉公园的起居客厅、茶室和公寓。'],
    ['hoodWillow','白榕坊','BANYAN','两侧都有廊房与花园，西边是老南庭。'],
    ['hoodSeaside','风屿巷','BREEZE','走进海风合院，探访侧院的茶室与独栋套房。']
  ];
  const names=[
    ['云石','榕湾','北岬','栖林','观澜'],
    ['水镜','映汀','听澜','白堤','云岚','雾庭','望岛','东篱'],
    ['蓝径','棕叶','沙洲','雨竹','澄海','月汀','花屿','南桥'],
    ['小汀','麦冬','石竹','含笑','小叶榕','鸢尾','山茶','木樨','白兰','南星','栀子'],
    ['芳庭','云杉','琉璃','烛影','青瓦','木香','听风','归帆'],
    ['云树','一池','海桐','松月','光廊','雨廊','栖鹭','桐荫'],
    ['薄荷','满庭','石泉','观棠','嘉树','流溪','清潭','安澜','鹿鸣','长风','林间'],
    ['山海','晚潮','逐影','青屿','银沙','织浪','桂雨','松风']
  ];
  const counts=zones.map(()=>0);
  const tallTowers=new Map([[527,15],[625,20],[526,14],[627,17],[710,18],[795,16],[797,12]]);
  const tones=[
    [0x49706e,0xadc3b6,0x716953,0xf1ede3],[0x536978,0xbbc5c6,0x92866e,0xe6e3db],
    [0x575c53,0xc3b9a6,0x757869,0xf6f2e9],[0x956e64,0xc7b3a6,0x675e58,0xefe6df],
    [0x39545b,0x98acaf,0x697d7b,0xe3e5df],[0x716d61,0xb5b2a8,0x405450,0xeeeae0]
  ];
  const roman=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
  const fmt=n=>String(n).padStart(2,'0');
  let prevCourt,courtIndex=0;
  function address(type,x,z,w,d,n,theme,angle=0,zone=0){
    const i=counts[zone]++,code=String.fromCharCode(65+zone)+fmt(i+1);
    const index=homes.length;
    let title=names[zone][i%names[zone].length]+(i>=names[zone].length?' '+roman[Math.floor(i/names[zone].length)]:''),name=title;
    if(type==='court')name=prevCourt=names[7][courtIndex++];
    if(type==='side')name=prevCourt+(angle<0?' · 东院':' · 西院');
    if(x===617&&z===-453)name='南庭';
    const record={id:'hood'+code,code,name,type,zone:zones[zone][0],district:zones[zone][1],floors:[]};
    const o={x,z,w,d,n,i:index,zone,theme:theme%6,angle,ss:Math.round(sin(angle)),cc:Math.round(cos(angle)),
      type,record,levels:[],palette:tones[theme%6],tall:n>=12,curve:n>=6&&(x===527||x===526||x===795||x===797&&n>9),
      paletteId:(index*17+theme)%6,door:null,sign:index%2?1:-1};
    buildingLimits.push([x,z,(o.ss?d:w)*.5,(o.ss?w:d)*.5]);
    homes.push(record);blocks.push(o);return o
  }
  function point(f,x,z,h=0,yaw=0){
    const {ss,cc,angle}=f.b;
    return {x:f.x+cc*x+ss*z,z:f.z-ss*x+cc*z,y:f.y+h,yaw:yaw-angle}
  }
  function level(b,type,x,y,z,w,d,h,opts={}){
    const i=b.levels.length;
    const f={b,i,type,x,z,w,d,y,h,e:0,open:0,deck:0,stair:0,port:0,normal:i%3,
      mode:(b.i+3*i)%5,theme:tones[(b.theme+Math.floor(i/2))%6],notes:[],...opts};
    f.level=i+1;
    const text={lobby:['艺术大堂','阅览会客厅','花园前厅','公寓会所','林下接待厅'][f.mode],
      sky:['云端客厅','空中书廊','观海茶会','花园会所','风之回廊'][f.mode],
      suite:['双人露台套房','向阳起居套房','长住公寓','庭景套房','露台工作室'][f.mode],
      row:i===0?'入户客餐厅':i===1?'露台卧室':'画室与书房',
      garden:i?'阁楼卧室':'庭院起居室',annex:['庭院茶室','花房客厅','双人客舍','陶艺书屋','林间浴室'][f.mode],
      roof:'屋顶花园',south:'南庭 101',podium:'商街公寓入口',historic:'榕湾空中花园'}[type];
    f.title=text;
    const entry=point(f,0,0,0,PI);
    f.public={index:i,number:f.level,title:text,...entry};
    // Retain the floor's actual outline for the acoustic pass, even
    // when only the street-facing shell is drawn.
    (b.record.enclosures??=[]).push({x,y,z,w,d,h,type,a:b.angle});
    b.record.floors.push(f.public);b.levels.push(f);return f
  }
  function apartment(x,z,w,d,floors,theme,y0,k,door,side,wing){
    const loft=!door&&z===-523,south=!door&&!loft,heritage=x===578&&z===-743;
    const target=((z< -700||z< -650&&x<640||z< -660&&x===797)&&w>20)?tallTowers.get(x):null;
    let n=target??floors;
    const zone=z<=-645&&x<650?0:z<=-645?1:z<=-558?2:z< -500?4:x<655?6:5;
    if(side)[w,d]=[d,w];
    const a=loft?PI:side*PI/2;
    const o=address('apartment',x,z,w,d,n,theme,a,zone);
    if(o.tall||heritage){
      const sign=['A02','A03','B03'].includes(o.record.code)?-1:1;
      const offset=sign*4.58;
      o.record.mail={x:x+(heritage?-6.27:0)+offset,z:z+d/2+.82,offset,sign}
    }
    o.wing=wing;o.heritage=heritage;o.loft=loft;o.south=south;
    const step=heritage?3.83:o.tall?3.78:k?3.83:3.52;
    if(loft)level(o,'podium',x,1.782,-531.37,5.72,4.54,4.29,{open:1.32,entrySide:-1});
    if(south)level(o,'south',x,1.8,z,w,d,3.95,{open:1.17});
    let H=loft?6.19:south?5.98:first;
    const s=key(x,z)>.51?1:-1;
    let width=w,depth=d,X=x,Z=z;
    for(let j=0;j<n;j++){
      const division=o.tall?Math.floor(n*.32):k;
      // Each setback retains an unbroken outlook. Upper masses shift a little
      // towards the quiet side; their terraces remain inside the original lot.
      if(j&&division&&j%division===0&&j<n-1){
        const dx=min(width-15.8,width*.134),dz=min(depth-12.51,depth*.103);
        if(dx>0){width-=dx;X+=s*dx*.33}
        if(dz>0){depth-=dz;Z-=dz*.32}
      }
      const openSky=(o.tall&&(j===division||j===division*2||j===n-2)&&j<n-1)||j===5&&heritage;
      const type=(!j&&door)?'lobby':openSky?'sky':'suite';
      const groups=side?1:0;
      const deck=(j||!door)?min(3.04,side?1.54:o.tall?(o.curve?2.22:2.58):k?2.37:1.59):0;
      const e=type==='lobby'&&heritage?-6.27:0;
      const f=level(o,type,X,H,Z,width,depth,step,{open:openSky?min(4.2,width*.156):type==='lobby'?1.63:1.26,
        deck,e,groups,step:!!k,tier:j,terrace:!!openSky});
      if(type==='lobby'&&side)f.e=side*.69;
      H+=step
    }
    if(heritage)level(o,'historic',575,44.12,-744.3,28,20,3.72);
    else level(o,'roof',X,H,Z,width+.63,depth+.72,3.37,{tower:true})
  }
  function row(x,z,n,theme){
    const b=address('row',x,z,10.25,14,n,theme,0,3);
    for(let i=0;i<n;i++)level(b,'row',x,first+3.583*i,z,10.25,14,3.583,
      {e:-2.09,open:1.116,deck:i?1.82:0,stair:-3.884})
  }
  function court(x,z,w,d,theme,n,main,side){
    if(side)[w,d]=[d,w];
    const b=address(main?'court':'side',x,z,w,d,n,theme,side*PI/2,7);
    for(let i=0;i<n;i++)level(b,main?'garden':'annex',x,first+3.694*i,z,w,d,3.694,
      {open:main?1.784:min(1.21,w*.197),deck:i?1.27:0,stair:n===2?-3.93:0})
  }
  // All generated meshes share a building-local origin to retain sub-centimetre
  // interior reveals on the far side of the island. Bodies remain in world space.
  // The backs of the lift cores are exposed on the stepped garden floors.
  // The same cedar fins and bronze reveals appear from the street and inside.
  function gardenLift104(place,h){
     const half=2.0815;
     place(0,h*.5,0,half*2,h,.063,0x454f4d);
     for(const sign of [-1,1]){
        place(sign*1.966,h*.5,-.048,.127,h,.085,0x867763);
        place(sign*1.366,h*.5,-.051,.062,h-.276,.077,F.warm);
        place(sign*.68,h*.5,-.044,1.283,h-.302,.068,0x586965)
     }
     for(let i=-6;i<=6;i++)place(i*.197,(h-.32)*.5+.153,-.089,.078,h-.32,.061,0xb69c71);
     for(const y of [.102,h-.102])place(0,y,-.063,3.852,.135,.127,0x88755b)
  }
  function frameFor(f,m){
    const b=f.b,dx=f.x-b.x,dz=f.z-b.z,ox=dx*b.cc-dz*b.ss,oz=dx*b.ss+dz*b.cc,oy=f.y;
    const p=([x,y,z])=>[ox+x,oy+y,oz+z];
    function hit(x,z,w,d,lo,hi,kind='wall',turn=0){
      if(m||w<=0||d<=0||hi<=lo)return;
      if(f.collect&&lo<.51&&hi>.166)f.areas.push([x,z,w,d]);
      if(f.collect&&f.profiles104)f.profiles104.push([x,z,w,d,lo,hi,kind,turn]);
      const pt=point(f,x,z);
      bodyAt(pt.x,pt.z,w,d,oy+lo,oy+hi,kind,(b.angle+turn)/rad)
    }
    function box(x,y,z,w,h,d,c,mat=plain,r=0,rot=null){
      if(m)m.panel(ox+x,oy+y,oz+z,w,h,d,c,mat,r,rot)
    }
    function solid(x,z,w,d,lo,hi,c,mat=plain,kind='wall',r=0){
      hit(x,z,w,d,lo,hi,kind);box(x,(lo+hi)*.5,z,w,hi-lo,d,c,mat,r)
    }
    const face=(a,b,c,d,k,mat)=>{if(m)m.face(p(a),p(b),p(c),p(d),k,mat)};
    const disc=(x,y,z,r,h,c,mat=plain,n=12)=>{if(m)m.disc(ox+x,oy+y,oz+z,r,h,c,mat,n)};
    const pole=(a,b,r,c,mat=plain,n=6)=>{if(m)m.pole(p(a),p(b),r,c,mat,n)};
    const dot=(x,y,z,w,h,d,c,mat=plain,rot)=>{if(m)m.bulb(ox+x,oy+y,oz+z,w,h,d,c,mat,rot)};
    function flat(x,z,w,d,y,c,mat){
      const l=x-w*.5,r=x+w*.5,t=z-d*.5,u=z+d*.5;
      face([l,y,u],[r,y,u],[r,y,t],[l,y,t],c,mat)
    }
    function action(x,z,r,label,fn,yaw=0,priority=.4,extra){
      if(m)return;
      const pt=point(f,x,z,0,yaw);
      f.notes.push({...pt,label});
      pendingActions.push(()=>R8.action(pt.x,pt.y,pt.z,r,label,fn,()=>abs(P.y-pt.y)<.54&&(!extra||extra()),priority))
    }
    function sit(x,z,eye,label,yaw=0,details={}){
      if(m)return;
      const pt=point(f,x,z,0,yaw),pos=point(f,eye[0],eye[2],eye[1]);
      f.notes.push({...pt,label,sit:true});
      let portrait=null;
      if(details.portrait){
        const q=point(f,details.portrait[0],details.portrait[2]);
        portrait=[q.x-pt.x,details.portrait[1],q.z-pt.z]
      }
      pendingActions.push(()=>restSpot(pt.x,pt.y,pt.z,{x:0,z:0,label,eye:[pos.x-pt.x,eye[1],pos.z-pt.z],
       yaw:pt.yaw,r:details.r??1.56,rise:details.rise??.128,portrait,lying:details.lying||false,pitch:details.pitch??-.053}))
    }
    return {f,m,b,box,solid,hit,face,pole,dot,disc,flat,action,sit,ox,oz,oy}
  }


  // Two facade families share mullion gauges, sills and the same collision edge.
  // The garden houses use standing-seam hips. Hill towers have stone piers or a
  // sinuous concrete apron. Wind floors break up the taller silhouettes.
  function undulation(f,u){
    if(!f.b.curve)return f.deck;
    const wave=.714*sin(2*PI*u+f.i*.467)+.273*cos(4*PI*u-f.i*.292);
    const edge=max(0,(abs(u)-.414)/.086);
    return max(1.4,f.deck+.47+wave-.571*edge*edge)
  }
  function segment(c,x,z,u,v,w,y,h,co,mat,kind){
    if(c.m){
      c.box((x+u)*.5,y+h*.5,(z+v)*.5,hypot(u-x,v-z)+.014,h,w,co,mat,0,[0,-Math.atan2(v-z,u-x),0])
    }else if(kind)c.hit((x+u)*.5,(z+v)*.5,hypot(u-x,v-z)+.041,w,y,y+h,kind,-Math.atan2(v-z,u-x))
  }
  function steppedSlab(c,upper,co,mat){
    const {f,solid}=c,A=f.w/2,B=f.d/2,T=.235;
    const rect=(l,r,b,t)=>solid((l+r)*.5,(b+t)*.5,r-l,t-b,-T,0,co,mat,'slab');
    if(!f.stair||!upper)return rect(-A,A,-B,B);
    const W=.851,x=f.stair;
    rect(-A,x-W,-B,B);rect(x+W,A,-B,B);
    rect(x-W,x+W,-B,-3.16);rect(x-W,x+W,3.16,B)
  }
  function stairFlight(c,last,far){
    const {f,m,solid,box,hit,pole}=c;
    const x=f.stair,H=f.h;
    if(!x||far)return;
    const w=1.62;
    if(!last){
      const n=18,h=H/n,d=6.32/n;
      for(let i=0;i<n;i++){
        const y=h*(i+1),z=3.16-d*(i+.5);
        solid(x,z,w,d+.004,y-h-.023,y,i%2?F.ash:0xb4a38b,walnut,'slab');
        box(x,y-.034,z+d*.5,w+.013,.022,.027,F.bronze,bronze);
        if(i%3===0)box(x,y-.089,z+d*.5,w*.67,.016,.019,F.warm,lamp)
      }
      for(const s of [-1,1]){
        const u=x+s*.837;
        solid(u,0,.081,6.332,0,H,F.glass,lowE,'glass');
        pole([u,.99,3.16],[u,H+.99,-3.16],.036,F.wood,walnut,9);
        for(let j=0;j<5;j++){
          let z=3.13-j*1.56;
          box(u,H*.5,z,.084,H,.056,F.bronze,bronze)
        }
      }
    }
    if(f.i){
      for(let sign of [-1,1]){
        const u=x+sign*.835;
        if(last)solid(u,0,.073,6.316,0,1.057,F.glass,lowE,'rail');
        box(u,1.08,0,.101,.068,6.33,F.wood,walnut)
      }
      if(last)solid(x,3.13,1.67,.103,0,1.12,F.glass,lowE,'rail')
    }
  }
  function railRun(c,ax,az,bx,bz,far,stone=false){
    const {box,face,f,m}=c,len=hypot(bx-ax,bz-az);
    if(len<.025)return;
    if(!m){segment(c,ax,az,bx,bz,.108,0,1.272,0,null,'rail');return}
    const k=stone?.363:.138;
    face([ax,k,az],[bx,k,bz],[bx,1.127,bz],[ax,1.127,az],far?0x728e99:0xb4ced8,far?plain:shadedGlass);
    if(stone||!far)segment(c,ax,az,bx,bz,.144,0,k,0xe3dfd4,far?plain:lime);
    if(far)return;
    segment(c,ax,az,bx,bz,.102,1.114,.071,0x997d5c,walnut);
    segment(c,ax,az,bx,bz,.084,k-.028,.038,F.steel,bronze);
    const n=Math.ceil(len/2.19);
    for(let i=0;i<=n;i++){
      if(i===n&&f.b.curve&&len<2.1)continue;
      const t=i/n,u=ax+t*(bx-ax),v=az+t*(bz-az);
      box(u,.621,v,.047,1.107,.052,0x637072,bronze);
      box(u,k+.022,v,.134,.049,.117,0xa8a597,bronze)
    }
  }
  // The original observation lift is an express connection to the public
  // roof. The adjoining balconies now wrap its shaft; they have no lift
  // doors. Both floors and guards are registered in the permanent pass.
  function gardenLink(c,far,start){
    const {f,b,m,box,solid,hit}=c;
    const X=578-f.x,Z=-726.8-f.z,back=Z-1.789;
    const tier=Math.floor(f.i/3),wing=6.19-.491*tier;
    const l=X-wing,r=X+wing,inner=2.168;
    const wrap=f.i%2===1,returnZ=Z+2.127;
    const fore=Z+(wrap?4.268-.161*tier:1.781-tier*.303);
    const mat=far?plain:lime,light=far?plain:walnut;
    const panel=(u,v,w,d)=>{
      solid(u,v,w,d,-.267,0,0xebe5d9,mat,'slab');
      if(m&&!far)box(u,-.303,v,w-.132,.073,d-.03,0xb4977a,walnut);
    };
    panel(X,(back+start)/2,wing*2,back-start);
    if(wrap){
      // Continuous, walkable return on alternate floors, outside the
      // swept lift car. The front slab also shelters the ground landing.
      panel(X,(returnZ+fore)/2,2*inner,fore-returnZ);
      railRun(c,X-inner,fore-.034,X+inner,fore-.034,far,true);
      box(X,-.102,fore,2*inner+.002,.32,.152,F.paper,mat);
      box(X,-.298,fore-.25,2*inner,.104,.376,F.wood,light);
      if(!far){
        box(X,-.342,fore-.339,2*inner,.024,.021,F.warm,lamp);
        box(X,-.31,returnZ+.14,2*inner,.167,.28,F.steel,bronze)
      }
      const len=2.11+.81*hash(f.i,27),p=X+(f.i%4===1?.583:-.526);
      solid(p,fore-.403,len,.627,0,.639,0xe4dfd5,mat,'planter');
      if(!m)hedge(f,p,fore-.403,.644,len,.693);
      else spill(c,p,fore+.111,len,.72,far,31+f.i)
    }
    for(let s of [-1,1]){
      const side=X+s*wing,at=X+s*(wing+inner)*.5,span=wing-inner,depth=fore-back;
      panel(at,(fore+back)/2,span,depth);
      railRun(c,side-s*.044,start,side-s*.044,fore-.039,far,true);
      railRun(c,side,fore-.034,X+s*inner,fore-.034,far,true);
      // Projecting coping, recessed underside and a rain kerf.
      box(side,-.107,(fore+start)*.5,.171,.31,fore-start,F.stone,mat);
      box(at+.061*s,-.102,fore,span+.122,.32,.152,F.paper,mat);
      box(at,-.298,fore-.25,span,.104,.376,F.wood,light);
      if(wrap){
        // Guard the service clearance behind the return. A steel seat
        // connects the overhanging front lintel to the concrete lift side.
        solid(X+s*inner,Z+1.923,.131,.409,0,1.189,F.mist,mat,'rail');
        box(X+s*inner,-.342,Z+2.716,.216,.198,2.859,F.steel,far?plain:bronze)
      }
      const width=span-.581,z=fore-.416;
      if(f.terrace||f.i%2===(s>0?1:0)){
        solid(at,z,width,.613,0,.722,0xe2ddcf,mat,'planter');
        if(!m)hedge(f,at,z,.713,width,.761);
        else spill(c,at,fore+.073,width,.749,far,f.i*41+s)
      }
      if(!far){
        box(at,-.27,fore-.074,span-.078,.021,.061,F.dark,bronze);
        box(at,-.342,fore-.339,span-.28,.024,.021,F.warm,lamp);
        for(let j=0;j<5;j++)box(at+(j-2)*width*.187,-.319,(fore+back)*.5,.042,.053,depth-.303,F.ash,walnut)
      }
      // A paired shear pier straddles the lift's back corners. Sun blades
      // stop on the solid face; neither the cab nor the public bridge is narrowed.
      const px=X+s*2.494;
      solid(px,back+.367,.427,.717,0,f.i===10?3.606:f.h-.244,0xddd8cd,mat,'post');
      if(f.i===10)solid(X+s*2.196,back+.338,1.203,.914,3.517,3.842,0xcfcbc3,mat,'roof');
      if(!far&&m)box(px+s*.221,f.h*.5,back+.371,.031,f.h-.652,.394,0xac9378,bronze);
      if(f.i!==10){
        const height=f.h-.307;
        const near=Z+1.591-(tier+(f.i%3===2?1:0))*.303;
        const distance=near-back-.297;
        solid(X+s*inner,back+distance*.5+.187,.119,distance,.021,height,0xd8d4c8,mat,'wall');
        if(!far){
          box(X+s*(inner+.073),height-.137,back+distance*.5+.17,.038,.048,distance-.151,F.steel,bronze);
          box(X+s*(inner+.095),height-.111,back+distance*.5+.17,.018,.019,distance-.236,F.warm,lamp)
        }
      }
    }
    return [l,r]
  }
  // One draping plant per narrow group, with a high and a low edge.
  // Model the hanging leaves in the local slab frame so a mirrored wing
  // carries its greenery along. Far strips use a continuous broken outline.
  function spill(c,x,z,w,lip,far,seed,slope=0){
    const {face}=c,n=Math.ceil(w/(far?2.891:.512));
    const pt=(u,v,q)=>[x+u,v,z+slope*u+q];
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5),t=hash(seed*37+i,31),v=hash(seed+i*5,74);
      const hue=t>.61?0x829660:t>.28?0x4e7753:0x618467;
      const r=w/n*(far?.54:.512),height=lip+.231+.163*v;
      const bottom=lip-.411-t*t*.863;
      if(far){
        const floor=lip-.72-.63*t;
        face(pt(u-r,floor,.134),pt(u+r,floor,.134),pt(u+r,height,.042),pt(u-r,height,.042),new T.Color(t,v,1),windows);
        continue
      }
      // Broad leaves fold forward from the rim. Avoid a solid sheet behind
      // the tendrils, especially when seen from below or from inside a bay.
      for(let j=0;j<4;j++){
        const k=hash(seed+i*17,j),a=2.4*j+t*1.34,q=u+.179*cos(a),th=.072+.061*k;
        const bx=q+.241*sin(a),dz=k*.164,top=height-.153*hash(i,j);
        const root=pt(q,lip-.071,-.183),tip=pt(bx,top-.124,dz+.05);
        const mid=pt(.43*q+.57*bx,top-.071,dz-.078);
        for(let s of [-1,1]){
          face(root,pt(.72*q+.28*bx+s*th*.68,lip+.083,dz-.171),pt(.41*q+.59*bx+s*th,top-.044,dz-.069),mid,s>0?hue:0x517447);
          face(mid,pt(.41*q+.59*bx+s*th,top-.044,dz-.069),pt(.26*q+.74*bx+s*th*.55,top-.062,dz+.031),tip,s>0?0x769657:hue)
        }
      }
      for(let j=0;j<2;j++){
        const l=u+(v-.5)*.18+.227*(j-.5),drop=lip-(lip-bottom)*((j?.347:.741)+.273*hash(seed+i,j));
        let prev=pt(l,lip+.119,-.222);
        const pairs=j?4:6;
        for(let k=0;k<pairs;k++){
          const a=k/(pairs-1),side=(k+j)%2?-1:1;
          const b=l+.073*sin(a*6+t*4),y=lip+.129-(lip-drop+.129)*a;
          const front=.092+.124*sin(a*2.4)+j*.018;
          const q=pt(b,y,front),out=side*(.161-.064*a);
          face(prev,q,pt(b+.013,y,front),[prev[0]+.013,prev[1],prev[2]],0x355236);
          face(q,pt(b+out*.614,y+.046,front+.094),pt(b+out,y-.114,front+.136),pt(b+out*.363,y-.106,front+.098),k%3===1?0x7c9659:hue);
          prev=q
        }
      }
    }
  }
  function terrace(c,far){
    const {f,b,box,solid,hit,face}=c,A=f.w*.5,B=f.d*.5;
    if(!f.deck)return;
    const steps=b.curve?min(24,max(11,Math.ceil(f.w/1.57))):1;
    const tip=x=>B+undulation(f,x/f.w);
    const sideTop=b.tall&&f.terrace;
    // Stop the long balcony before the adjoining wing's window reveals.
    const cut=b.x+b.wing*(b.w*.5-15.33)-f.x;
    let left=b.wing<0?max(cut,-A):-A,right=b.wing>0?min(cut,A):A;
    if(b.tall&&!b.curve&&!f.terrace){
      // A projecting winter garden occupies one bay. Stone fins on the other
      // half run across the floor joints, emphasising the tower's height.
      const r=min(A*.754,6.04);
      left=max(left,-r);right=min(right,r)
    }
    f.deckL=left;f.deckR=right;
    const link=b.heritage?gardenLink(c,far,B+f.deck):null;
    for(let j=0;j<steps;j++){
      let a=left+(right-left)*j/steps,k=left+(right-left)*(j+1)/steps,z=tip(a),v=tip(k);
      const depth=(z+v)*.5-B;
      if(!far)hit((a+k)/2,B+(depth+abs(z-v)/2)*.5,k-a+.009,depth+abs(z-v)/2+.027,-.227,0,'slab');
      face([a,0,z],[k,0,v],[k,0,B],[a,0,B],F.mist,far?plain:lime);
      face([a,-.241,B],[k,-.241,B],[k,-.241,v],[a,-.241,z],b.curve?0xb5aa98:F.stone,far?plain:walnut);
      segment(c,a,z,k,v,.154,-.264,.316,b.curve?F.paper:F.stone,far?plain:lime);
      if(!far){
        segment(c,a,z+.081,k,v+.081,.023,-.204,.027,b.curve?F.bronze:F.grey,bronze);
        if(f.i%3===1)segment(c,a,z-.134,k,v-.134,.049,-.268,.038,F.warm,lamp)
      }
      if(link){
       railRun(c,a,z-.041,link[0],z-.041,far,true);
       railRun(c,link[1],v-.041,k,v-.041,far,true)
      }else railRun(c,a,z-.041,k,v-.041,far,b.curve&&f.i%3===2);
      if(!far&&!b.curve)box((a+k)*.5,-.232,B+depth*.47,k-a,.094,depth-.21,0xb09676,walnut)
    }
    for(let s of [-1,1]){
      const u=s<0?left:right;railRun(c,u,B,u,tip(u)-.04,far);
      if(s===b.wing||abs(u)<A-.21)continue;
      if(b.tall&&!b.curve&&!sideTop){
        let u=(A-.26)*s;
        solid(u,B+.63,.337,1.28,0,f.h-.241,F.stone,far?plain:lime);
        if(!far)for(let i=0;i<3;i++)box(u-s*(.25+i*.152),(f.h-.228)*.5,B+.67,.051,f.h-.228,1.27,F.wood,walnut)
      }
    }
    // Deep planted ends of the terraces never cross the sliding door.
    if(b.type!=='apartment')return;
    const pocket=b.tall&&!b.curve&&!f.terrace;
    const width=pocket?min(3.776,(right-left)*.311):clamp(f.w*.188,1.46,5.15);
    const s=!pocket&&b.wing?b.wing:((f.i+b.i)%3?1:-1);
    for(let side of f.terrace||b.curve&&f.i%4===1?[-1,1]:[s]){
      const x=(side<0?left:right)-side*(width*.5+(pocket?.481:1.03));
      const z=min(tip(x),tip(x+side*width*.45),tip(x-side*width*.45))-.398;
      if((!pocket&&side===b.wing)||(pocket&&f.i%3===2)||x-width*.5<left||x+width*.5>right||abs(x-f.e)<width*.5+1.43)continue;
      if(link&&x+width*.5>link[0]&&x-width*.5<link[1])continue;
      solid(x,z,width,.581,0,.527,0xcdcabc,far?plain:lime,'planter');
      if(c.m){
        const outer=tip(x),slope=(tip(x+.088)-tip(x-.088))/.176;
        spill(c,x,outer+.109,width*.938,.787,far,b.i*433+f.i*17,slope)
      }
      const n=Math.ceil(width/.676);
      for(let i=0;i<n;i++){
        const u=x-width*.49+(i+.5)*width/n;
        const t=hash(i+17*b.i,f.i+7);
        if(far)continue;
        if(!c.m&&i===0){
           hedge(f,x,z,.523,width*.925,.782)
        }else if(c.m){
           for(let j=0;j<5;j++){
             let a=2.4*j+t*2.9,v=.262*cos(a),k=.237*sin(a),y=.837+t*.392;
             face([u,.593,z],[u+v-k*.39,y-.16,z+k+v*.39],[u+v*1.46,y+.138*cos(a),z+1.46*k],
                  [u+v+k*.39,y-.12,z+k-v*.39],j%2?0x537447:0x87a46a)
           }
        }
      }
    }
  }
  function entrance(c,far){
    const {f,b,box,solid,face,hit,pole}=c;
    const w=f.open,x=f.e,z=f.d*.5,top=f.h-.3;
    if(f.type==='sky')return;
    const high=min(2.79,top-.214),front=f.i===0;
    if(front&&f.type!=='south'&&!b.tall&&!b.heritage){
      const canopy=f.type==='annex'?.84:b.type==='row'?1.62:f.type==='podium'?.72:1.81;
      const breadth=min(2*w+1.68,f.w*.88);
      solid(x,z+canopy*.46,breadth,canopy,high+.06,high+.243,F.wood,far?plain:walnut,'roof');
      if(!far){
       box(x,high+.148,z+canopy*.96,breadth+.092,.183,.074,F.bronze,bronze);
       box(x,high+.036,z+canopy*.68,breadth*.83,.046,.087,F.warm,lamp)
      }
    }
    if(far){
      box(x,high*.5,z-.126,2*w,high,.123,0x38494a);
      box(x,(high+top)*.5,z,2*w,top-high,.245,F.stone);
      return
    }
    solid(x,z,2*w,.249,high,top+.091,F.stone,lime);
    for(const s of [-1,1]){
      const u=x+s*(w+.06);
      box(u,high*.5,z+.022,.123,high,.327,F.bronze,bronze);
      box(u,high*.5,z+.193,.049,high,.014,F.warm,lamp);
      if(!front){
        const t=x+s*(w+min(.38,max(.1,(f.w*.5-w-abs(x))*.279)));
        box(t,high*.5,z-.153,.067,high,.088,F.bronze,bronze)
      }
    }
    box(x,.017,z,2*w+.1,.027,.366,F.bronze,bronze);
    box(x,high-.037,z,2*w,.081,.21,F.dark,bronze)
  }
  // Mineral wall returns, folded aluminium rebates and actual gaps between
  // window bays. All dimensions use this floor's local frame, including the
  // mirrored cross wings. Keep the inside face on the old collision line.
  function glassBand(c,a,b,z,side,h,far,force,seed){
    const {f,face,box,hit}=c,home=f.b,span=b-a;
    if(span<.08)return;
    const dir=Math.sign(z),front=!side&&dir>0,lobby=f.type==='lobby',low=home.type!=='apartment';
    const faceZ=z+dir*.284,inside=z-dir*.113,paneZ=z-dir*.066;
    const paint=home.curve?0xeee7d9:home.heritage?0xe9e4d9:low?0xe7dfd2:0xe1e1da;
    const panel=(u,t,w,d,y,H,tone,mat)=>side?box(t,y,u,d,H,w,tone,mat):box(u,y,t,w,H,d,tone,mat);
    const body=(u,t,w,d,lo,hi,kind)=>side?hit(t,u,d,w,lo,hi,kind):hit(u,t,w,d,lo,hi,kind);
    const pt=(u,t,y)=>side?[t,y,u]:[u,y,t];
    const skin=(l,r,z,y,v,tone,mat)=>face(pt(l,z,y),pt(r,z,y),pt(r,z,v),pt(l,z,v),tone,mat);
    const shell=far?plain:lime;
    const edge=(a,b,z1,z2,y,tone,mat)=>face(pt(a,z1,y),pt(b,z1,y),pt(b,z2,y),pt(a,z2,y),tone,mat);
    // Straight external edge. The glass is recessed by 350 mm. Neither
    // window returns nor the sill overlap the sliding door's clear width.
    const datum=(faceZ+inside)/2,d=.397;
    const single=force||span<.93;
    if(single){
      const dep=home.type==='row'&&side?.215:d;
      panel((a+b)/2,inside+dir*dep/2,span,dep,h*.5,h,paint,shell);
      body((a+b)/2,inside+dir*dep/2,span,dep,0,h,'wall');return
    }
    const sill=lobby?.135:side?.61:front?(low?.28:.248):.51;
    const head=h-(lobby?.342:side?.461:.398);
    const n=max(1,Math.round(span/(lobby?5.97:low?4.08:home.curve?5.23:4.76)));
    const w=span/n,offset=hash(seed+11*home.i,Math.floor(f.i/3)),end=(seed===0||seed===2||seed===4)?0:n-1;
    const ratio=lobby?.168:side?.358:front?(home.curve?.228:.267):.307;
    const left=(a+b)*.5;
    // A continuous stone sill defines the whole footprint. Use one
    // broad-phase body per bay run, independent of mullion count.
    body(left,datum,span,d,0,h,'glass');
    if(!c.m)return;
    if(far){
      skin(a,b,faceZ,0,sill,paint,plain);
      edge(a,b,faceZ,inside,sill,0xbbb5a8,plain);
      skin(a,b,faceZ,head,h,paint,plain);
      edge(a,b,faceZ,inside,head,0x8d8378,plain)
    }else{
      panel(left,datum,span,d,sill/2,sill,paint,lime);
      panel(left,datum,span,d,(h+head)/2,h-head,paint,plaster);
      skin(a,b,inside-dir*.028,.007,.099,0x988979,walnut);
      edge(a,b,inside-dir*.028,inside,.099,0x766557,walnut);
      skin(a,b,inside-dir*.007,.099,.107,0x535358,bronze)
    }
    let previous=a;
    for(let j=0;j<n;j++){
      const start=a+j*w,t=hash(j+seed*17+f.i,37*home.i+(side?11:5));
      const thick=w*clamp(ratio+.076*(offset-.5)+(j===end?.042:0),.135,.45);
      const split=seed%2?.36:.64;
      const l=start+thick*split,r=start+w-thick*(1-split),width=r-l,u=(l+r)/2;
      // Merge the pair of returns at a shared pier. Split jambs stay
      // aligned with the two resident door leaves in the low-rise rows.
      for(let [p,q] of [[previous,l],...(j===n-1?[[r,b]]:[])]){
        const wide=q-p;
        if(far){
          skin(p,q,faceZ,sill,head,paint,plain);
          for(const v of [p,q])face(pt(v,inside,sill),pt(v,faceZ,sill),pt(v,faceZ,head),pt(v,inside,head),0xbcb4a7,plain)
        }else panel((p+q)/2,datum,wide,d,(sill+head)/2,head-sill,paint,shell)
      }
      previous=r;
      const h0=(head+sill)/2,H=head-sill;
      if(far){
        skin(l,r,paneZ,sill,head,new T.Color(t*.79,t*.79,.61),windows);
        if(t>.724){
          const p=point(f,side?paneZ:u,side?u:paneZ,h0);
          Skyline9.lamp(p.x,p.y,p.z,.271*t+.207,.367*(1-t),.937)
        }
      }else{
        skin(l,r,paneZ,sill,head,t<.3?0xa2bac3:0x8aaab7,outerGlass(home));
        // These folded profiles butt directly into the stone and sill. Keep
        // the three exposed faces of each channel, without hidden end caps.
        const inner=paneZ-dir*.035,outer=paneZ+dir*.108;
        const jamb=(x,a,b,y,v,tone)=>face(pt(x,a,y),pt(x,b,y),pt(x,b,v),pt(x,a,v),tone,bronze);
        for(const s of [-1,1]){
          const j=s<0?l:r-.08,t=s<0?sill:head-.08;
          for(const q of [inner,outer]){
            skin(j,j+.08,q,sill,head,0x525e5f,bronze);
            skin(l+.08,r-.08,q,t,t+.08,F.steel,bronze)
          }
          jamb(s<0?l+.08:r-.08,inner,outer,sill+.08,head-.08,0x60696a);
          const hem=s<0?sill+.08:head-.08,shoe=hem-s*.054;
          edge(l+.08,r-.08,inner,outer,hem,0x717c7e,bronze);
          skin(l+.08,r-.08,outer+dir*.006,min(hem,shoe),max(hem,shoe),0x8d968f,bronze);
          edge(l+.08,r-.08,paneZ,outer+dir*.006,shoe,0x4f6062,bronze)
        }
        const leaves=max(1,Math.ceil(width/1.924));
        for(let j=1;j<leaves;j++){
          const l0=l+j*width/leaves-.031,r0=l0+.062;
          for(const v of [inner,outer])skin(l0,r0,v,sill+.08,head-.08,0x526165,bronze);
          for(const v of [l0,r0])jamb(v,inner,outer,sill+.08,head-.08,0x5e6666)
        }
        const nose=faceZ+dir*.025;
        skin(l,r,nose,sill-.061,sill,0xb5b3a8,lime);
        edge(l,r,outer,nose,sill,0xc3c1b7,lime);
        edge(l,r,faceZ,nose,sill-.061,0x999990,lime);
        edge(l+.061,r-.061,z+dir*.152,z+dir*.173,sill+.003,F.steel,bronze)
      }
      // A short ventilated shutter by selected bedrooms. Stop before
      // intersecting walls, access doors and the bronze jambs.
      if(!lobby&&width>1.57&&((home.i+seed+j+Math.floor(f.i/2))%4===0||front&&home.heritage&&j===end)){
        const count=far?3:6,spread=min(.842,width*.367);
        for(let i=0;i<count;i++){
          const v=(seed%2?l:r)+(seed%2?1:-1)*(.096+i*spread/count),t=z+dir*.198;
          const a=(side?PI/2:0)+dir*.468;
          if(far){
            const q=.117;
            face(pt(v-q,t-dir*.078,sill),pt(v+q,t+dir*.078,sill),pt(v+q,t+dir*.078,head),pt(v-q,t-dir*.078,head),0x92765d,plain)
          }else box(side?t:v,h0,side?v:t,.063,H-.023,.182,F.wood,walnut,0,[0,a,0])
        }
        if(!far)for(const k of [-1,1])panel((seed%2?l:r)+(seed%2?1:-1)*(.056+spread/2),z+dir*.167,spread+.09,.129,h0+k*(H-.088)/2,.056,F.steel,bronze)
      }
    }
  }
  function envelope(c,far=false){
    const {b,f,m,solid,hit,box,face,pole}=c,A=f.w*.5,B=f.d*.5,H=f.h-.235;
    if(f.type==='south'||f.type==='historic')return;
    if(f.type==='roof'){roof(c,far);return}
    const garden=b.type==='side'||b.type==='court',low=garden||b.type==='row';
    const sky=f.type==='sky',last=f.i===b.levels.length-1;
    steppedSlab(c,f.i>0,low?0xc6b8a4:F.stone,far?plain:f.type==='lobby'||f.type==='sky'?lime:walnut);
    stairFlight(c,last,far);
    terrace(c,far);
    if(last&&b.type==='row')solid(0,.212,f.w+.015,f.d+.88,f.h-.227,f.h+.098,F.stone,far?plain:lime,'roof');
    if(last&&garden)hip(c,far);
    const pier=low?.292:b.curve?.33:.476;
    for(let s of [-1,1]){
      for(let t of [-1,1]){
        solid(s*(A-pier/2),t*(B-.134),pier,.29,0,H,low?F.wood:F.stone,far?plain:low?walnut:lime)
      }
    }
    const gap=f.open;
    const L=f.e-gap,R=f.e+gap;
    if(!sky){
      const niche=f.type==='lobby'&&b.record.mail;
      for(let [a,d,i] of [[-A+pier,L,0],[R,A-pier,1]]){
        if(niche&&niche.sign===(i?1:-1)){
          const x=f.e+niche.offset;
          // A solid return backs the refrigerated lockers. The two
          // sliding leaves still park behind the wall, clear of the niche.
          glassBand(c,a,x-1.232,B,false,H,far,false,i);
          glassBand(c,x-1.232,x+1.232,B,false,H,far,true,i);
          glassBand(c,x+1.232,d,B,false,H,far,false,i)
        }else glassBand(c,a,d,B,false,H,far,false,i)
      }
      const rearGap=min(A,low?A*.28:1.77);
      glassBand(c,-A+pier,-rearGap,-B,false,H,far,low,2);
      glassBand(c,rearGap,A-pier,-B,false,H,far,low,3);
      solid(0,-B,rearGap*2,.258,0,H,F.stone,far?plain:plaster)
    }else{
      // A through-view from terrace to terrace, with a sheltered service core.
      for(let s of [-1,1]){
        railRun(c,s*A,B,s*A,-B,far);railRun(c,s*A,-B,s*1.51,-B,far);
        for(let x of [.41,.78])solid(s*x*A,-B,.38,.38,0,H,F.stone,far?plain:lime,'post')
      }
    }
    for(let s of [-1,1]){
      if(!sky){
        const solidSide=b.type==='row'||f.type==='podium';
        const stripe=min(1.797,B*.25),t=(b.tall?B*.22:0)*s;
        glassBand(c,-B+.13,t-stripe,s*(A-.078),true,H,far,solidSide,4);
        glassBand(c,t+stripe,B-.13,s*(A-.078),true,H,far,solidSide,5);
        solid(s*(A-.139),t,.267,stripe*2+.026,0,H,F.mist,far?plain:lime);
        box(s*(A+.048),H*.5,t,.087,H,stripe*.87,b.tall?F.wood:F.steel,far?plain:walnut)
      }
      const lowStrip=low?F.ash:F.stone;
      box(0,f.h-.159,s*B,f.w,.282,.233,lowStrip,far?plain:lime);
      box(s*A,f.h-.162,0,.2,.289,f.d,lowStrip,far?plain:lime)
    }
    entrance(c,far);
    if(b.type==='apartment'&&f.type!=='podium')skyline(c,far);
    if(garden){
      for(let s of [-1,1]){
        let u=s*(A-.408);
        if(abs(u-f.e)<gap+.34)continue;
        for(let j=0;j<(far?1:6);j++){
          let x=u-s*j*.176;
          if(abs(x-f.e)<gap+.26)continue;
          box(x,H*.5,B+.199,far?.846:.063,H,.237,F.wood,far?plain:walnut,0,[0,s*.42,0])
        }
      }
    }else if(b.type==='row'){
      const x=2.379;
      for(let s of [-1,1])solid(x+2.106*s,B+.37,.173,.761,0,H,F.mist,far?plain:lime);
      box(x,H-.027,B+.458,4.438,.189,.934,F.mist,far?plain:lime);
      for(let j=0;j<(far?1:8);j++){
        let u=x+(b.i%2?1:-1)*(1.871-j*.151);
        box(u,H*.5,B+.66,far?.75:.062,H-.143,.203,F.wood,far?plain:walnut,0,[0,.436,0])
      }
    }else{
      const span=f.w;
      if(!b.curve){
        // Vertical limestone fins express the changing width of each shoulder.
        for(let s of [-1,1]){
         const x=s*(A-.298);
         for(const z of [B,-B]){
           solid(x,z,.617,.715,0,f.h,F.stone,far?plain:lime,'post');
           if(!far)box(x,H*.5,z+Math.sign(z)*.39,.134,H+.12,.075,F.bronze,bronze)
         }
        }
      }
      const n=max(2,Math.floor(span/(b.tall?6.92:7.53)));
      for(let j=1;j<n;j++){
        const u=-A+j*span/n;
        if(abs(u-f.e)<gap+.622)continue;
        const deep=b.tall&&!b.curve?.72:.338;
        solid(u,B+.092,b.curve?.216:.374,deep,0,H,F.stone,far?plain:lime,'post');
        if(!far){
          box(u,H*.5,B+.099+deep*.5,.117,H,.052,F.bronze,bronze);
          if(!sky&&((j+b.i)%2||f.i%4===0))for(let i=0;i<4;i++){
            const x=u-.338-.146*i;
            if(abs(x-f.e)<gap+.26)continue;
            box(x,H*.5,B+.142,.038,H-.14,.176,F.wood,walnut,0,[0,.37,0])
          }
        }
      }
    }
  }
  function hip(c,far){
    const {f,b,hit,solid,box,face,pole}=c,W=f.w/2+.783,D=f.d/2+.86,y=f.h-.22,R=max(.24,W-.81*D),
          rise=min(2.26,D*.396),co=[0x626a66,0x736f64,0x495959,0x7a7b73][b.theme%4];
    solid(0,0,W*2,D*2,y,y+.191,F.wood,far?plain:walnut,'roof');
    for(let j=0;j<4;j++){
      let k=(j+.42)/4;hit(0,0,2*R*k+2*W*(1-k),2*D*(1-j/4),y+.19,y+.19+rise*(j+1)/4,'roof')
    }
    for(let sign of [-1,1]){
      const a=[-W,y+.19,D*sign],v=[W,y+.19,D*sign],l=[-R,y+.19+rise,0],r=[R,y+.19+rise,0];
      face(a,v,r,l,co);
      face([W*sign,y+.19,-D],[W*sign,y+.19,D],[R*sign,y+.19+rise,0],[R*sign,y+.19+rise,0],co);
      if(!far&&c.m){
        const count=Math.ceil(W/.283);
        for(let i=-count;i<=count;i++)pole([W*i/count,y+.216,D*sign],[R*i/count,y+.216+rise,.001*sign],.023,F.grey,bronze,4);
        pole(a,l,.048,F.ash,bronze);pole(v,r,.048,F.ash,bronze);
        box(0,y-.083,D*sign,2*W,.09,.073,F.bronze,bronze)
      }
    }
    if(!far)pole([-R,y+.219+rise,0],[R,y+.219+rise,0],.081,co,bronze)
  }


  function skyline(c,far){
    const {f,b,m,box,hit,solid,face,pole}=c;
    const A=f.w/2,B=f.d/2,H=f.h,sky=f.type==='sky';
    const tint=b.palette[0],protrusion=b.tall?.867:.34;
    const trim=far?plain:bronze,lith=far?plain:lime;
    if(b.tall&&!b.curve){
      // Pair the corner windows into shaded bays. The shelf tapers with
      // the setbacks; it returns at the side, stopping before a party wall.
      const wing=min(A*.754,6.04),tier=Math.floor(f.i/2);
      for(let s of [-1,1]){
        const width=A-wing+.13,X=s*(wing+width*.5);
        if(width<.86)continue;
        const deep=sky?1.21:(tier+(s===b.sign?1:0))%3===0?2.15:1.612;
        const cheek=s*(wing+.169),end=s*(A-.193);
        if(!sky&&s!==b.wing){
          const reach=deep-.148;
          solid(cheek,B+reach*.5,.358,reach,0,H-.238,F.stone,lith,'post');
          if(!far){
            box(cheek-s*.174,H*.5,B+reach-.12,.043,H-.387,.23,0x93826d,bronze);
            const count=width>4.65?7:4;
            for(let j=0;j<count;j++){
              const shift=((tier+(s<0?1:0))%2)?wing+.517+j*.204:A-.589-j*.204;
              box(s*shift,(H-.246)*.5,B+.537,.086,H-.311,.27,0xaf9272,walnut,0,[0,s*.37,0])
            }
          }
          // Short runs of folded metal flank the afternoon-facing bedroom.
          if(s===b.sign||f.i%3===1){
            const bay=B*.53;
            box(s*(A+.156),H*.5,-B*.296,.423,H-.143,bay,0xd9d7ce,lith);
            if(!far)for(let i=0;i<8;i++){
              const v=-B*.296+bay*(i/8-.44);
              box(s*(A+.424),H*.5,v,.181,H-.356,.083,0x827f74,bronze,0,[0,-s*.297,0])
            }
          }
        }
        if(s===b.wing)continue;
        const r=B+deep*.5;
        // The three-layer soffit follows the real projecting slab.
        solid(X,r,width+.116,deep,H-.286,H+.008,F.paper,lith,'roof');
        box(X,H-.301,r-.041,width-.024,.062,deep-.176,F.wood,far?plain:walnut);
        box(s*(A+.491),H-.147,0,1.067,.259,f.d+.05,F.stone,lith);
        if(!far){
          box(X,H-.333,B+deep-.19,width-.214,.026,.066,F.dark,bronze);
          box(X,H-.264,B+deep+.012,width+.127,.11,.029,0xdddcd6,plaster)
        }
        if(f.i>0&&width>2.83&&((tier+(s<0?0:1))%3===0||sky)){
          const w=min(4.2,width-1.061),x=end-s*width*.49;
          box(x,H+.16,B+deep-.296,w,.34,.592,0xd3d3c5,lith);
          spill(c,x,B+deep+.058,w,H+.376,far,4*b.i+16*f.i+(s+1))
        }
      }
    }
    if(sky){
      // Large outdoor rooms split the upper and lower skyline. Light passes
      // right through the central opening; trees stay inside the floor cut.
      const x=b.curve?-A*.55:A*.59;
      box(0,H-.376,.174,f.w-.344,.119,f.d-.351,F.wood,far?plain:walnut);
      if(!far)for(let i=-6;i<=6;i++){
        box(x,H-.489,i*.431,min(8.931,A*.633),.134,.087,F.ash,walnut)
      }
      for(let s of [-1,1]){
        const u=(A-.858)*s;
        solid(u,0,1.23,f.d*.682,0,.621,0xaaa99b,lith,'planter');
        for(let i=0;i<6;i++){
          const v=B*(i*.204-.509),k=hash(b.i+f.i,i);
          if(!m&&i===0){
            hedge(f,u,0,.649,f.d*.655,.957,'z');
            gardenTree(f,u,-B*.203,1.18);
            gardenTree(f,u,B*.303,1.23)
          }
          if(m&&far){
            m.primitive(stoneG,c.ox+u,c.oy+.926,c.oz+v,.937,.616+k*.378,1.127,k>.58?0x536f53:0x789060);
            if(i===2||i===4){
              pole([u,.59,v],[u+.28*s,2.218,v-.45],.069,F.wood,far?plain:walnut);
              for(let k=0;k<3;k++)m.primitive(stoneG,c.ox+u+.472*cos(k*2.1),c.oy+2.303+.22*k,c.oz+v+.533*sin(k*2.1),
                .843,.727,.997,[0x68835a,0x55794b,0x6e894d][k])
            }
          }
        }
        box(s*(A-.433),H*.5,B-.392,.14,H,.142,F.bronze,trim)
      }
      if(!far)for(let k=0;k<10;k++)box((k-4.5)*.51,H-.53,-B+.48,.096,.23,1.309,F.warm,lamp)
    }
    if(f.type!=='lobby')return;
    if(b.tall||b.heritage){
      // One continuous welcome canopy carries the address and the
      // recessed mail niche. The old observation car still has both stops.
      const west=b.heritage?7.14:7.028,east=b.heritage?3.23:7.028;
      const x=f.e+(east-west)*.5,w=east+west,d=b.heritage?3.42:b.curve?3.732:3.984;
      const y=3.109,u=B+d*.5-.042;
      solid(x,u,w,d,y,y+.266,0xebe7df,lith,'roof');
      box(x,y-.048,u,w-.212,.117,d-.268,0xb7a084,far?plain:walnut);
      box(x,y+.106,B+d-.024,w+.074,.236,.077,0xeeeae0,lith);
      if(!far){
       box(x,y-.122,B+d-.274,w-.364,.052,.092,0x4c504b,bronze);
       box(x,y-.109,B+d-.392,w-.433,.034,.059,F.warm,lamp);
       const count=Math.round(w/.63);
       for(let i=1;i<count;i++)box(x+w*(i/count-.5),y-.144,u-.033,.074,.073,d-.569,F.ash,walnut);
      }
      for(let s of [-1,1]){
        const col=f.e+s*((s<0?west:east)-.592);
        const v=B+d-.56;
        solid(col,v,.384,.421,0,y-.21,0xdad6cb,lith,'post');
        box(col,.204,v,.467,.421,.492,0xb5b3a7,lith);
        box(col,y-.181,v,.501,.246,.53,0xa59379,trim);
        box(col,y-.16,u,.273,.293,d-.278,0x907e6b,far?plain:walnut);
        if(!far){
          box(col,.44,v,.426,.052,.458,F.steel,bronze);
          box(col+s*.118,1.519,v+.213,.035,1.941,.021,F.warm,lamp)
        }
      }
      box(x,y-.194,B+d-.568,w-.232,.256,.253,0x8c8171,far?plain:walnut)
    }
    if(!far&&m&&b.type==='apartment'){
      // Door mat recessed into stone paving. Vertical accent light at the entry.
      c.flat(f.e,B-.83,f.open*1.76,1.276,.018,0x52605b,linen);
      for(let j=0;j<12;j++)box(f.e,.021,B-.35-.086*j,f.open*1.688,.011,.012,0x838c83,bronze)
    }
  }
  function lantern(c,far){
    const {f,b,box,solid,hit,pole}=c;
    const A=f.w*.5,B=f.d*.5;
    const w=min(A*.613,5.574),s=b.sign,x=s*(A-w*.5-1.941),z=-B+1.397;
    const h=b.curve?3.559:4.069+(b.i%4)*.821;
    // A louvred enclosure around the plant overrun terminates the tower,
    // with a deliberately off-centre silhouette and a slim stone cap.
    solid(x,z,w+.136,1.874,.002,h-.167,F.steel,far?plain:plaster,'shaft');
    solid(x,z,w+.721,2.621,h-.144,h+.057,F.stone,far?plain:lime,'roof');
    const n=far?6:15;
    for(let i=0;i<=n;i++){
      const u=x+w*(i/n-.5);
      box(u,h*.5,z+1.014,far?.219:.116,h,.392,F.ash,far?plain:walnut);
      if(!far)box(u,h*.5,z+1.214,.032,h,.021,F.bronze,bronze)
    }
    if(!b.curve){
      const k=s*(A-.817);
      for(let i=0;i<5;i++){
        const v=z+.499+i*.716;
        solid(k,v,.811,.213,0,h+.804-i*.328,F.mist,far?plain:lime,'post')
      }
    }
  }
  function atrium(c,K,s,center,deskZ,C){
    const {b,f,m,box,pole,face,solid,hit,disc,dot}=c;
    const A=f.w/2,B=f.d/2,H=f.h-.235;
    if(A>7.9){
      const X=s*(C+3.941)*.5,Z=deskZ-1.941,w=min(6.42,C-4.181);
      // Fluted joining screen behind the reception island. The brass name
      // panel and the recess below it float clear of the individual fins.
      box(X,H*.5,Z,w,H-.052,.218,F.wood,walnut);
      if(m){
        for(let i=-17;i<=17;i++){
          const u=i/17;
          const bend=.316*u*u;
          box(X+w*u*.478,H*.5,Z+.162+bend,.061,H-.111,.206,0xbba78d,walnut,0,[0,-.36*u,0])
        }
        const y=min(1.973,H*.628);
        box(X,y,Z+.494,3.177,.933,.117,F.bronze,bronze,.042);
        K.plaque(b.record.name+'公寓',zones[b.zone][2]+'   /   '+b.record.code,X,y,Z+.567,3.067);
        box(X,.154,Z+.398,w,.044,.068,F.warm,lamp)
      }
      if(!b.heritage&&B>7.113)for(let q of [-1,1]){
        const x=f.e+q*2.851,z=B-2.061;
        K.pot(x,z,2.667,true)
      }
    }
    if(!m)return;
    // A flush fixing plate, a quiet arc of opal pendants and an
    // uninterrupted sight line through the middle of the entrance.
    const n=b.tall?7:5,z=B*.103;
    const level=H-.117;
    if(b.tall)box(0,level+.012,z,3.281,.096,.896,0xcec7b9,lime,.04);
    for(let j=0;j<n;j++){
      const k=j/(n-1)-.5,a=k*PI*1.51+f.b.i*.541;
      const x=k*(b.tall?2.817:2.139),v=z+.237*sin(a*1.742);
      const y=level-.284-.357*(.5+.5*sin(a)),r=.122+.064*hash(f.b.i,j);
      disc(x,level,v,.069,.079,F.steel,bronze,12);
      pole([x,level,v],[x,y,v],.007,F.steel,bronze,5);
      disc(x,y,v,.037,.077,F.bronze,bronze,12);
      dot(x,y-.126,v,r,r*.926,r,j%3?0xfff0d4:0xf9ebdd,lamp)
    }
  }


  // Planters use the island's existing instanced leaves and greenhouse scans.
  // Distance proxies are built only into the remote silhouette, never beside a seat.
  function hedge(f,x,z,y,length,scale,axis='x'){
    const n=Math.ceil(length/.632);
    for(let j=0;j<n;j++){
      const t=((j+.5)/n-.5)*length,p=point(f,x+(axis==='z'?0:t),z+(axis==='z'?t:0),y);
      const v=hash(f.b.i*31+f.i,j),size=scale*(.718+.419*v);
      const kind=j%6===0?3:j%3===1?1:4;
      const tr=new T.Matrix4().makeRotationY(v*TAU).scale(new V(size,size*(.931+.18*v),size)).setPosition(p.x,p.y-.046,p.z);
      flora.add(archipelagoPlants.shrubs[kind],archipelagoPlants.shrub,tr,0xe8f5df,0,27,false);
      if(j%4===1)shrub(p.x,p.z,size*.834,5,p.y)
    }
  }
  function gardenTree(f,x,z,scale){
    const p=point(f,x,z,.563);
    nursery.boxPlant('fig',p.x,p.y,p.z,min(1.456,scale),TAU*hash(f.i,f.b.i),1.098,'#e5f3d7',true,55)
  }
  function gardenFloor(x,z,w,d,G,gate,wing,side,st){
    const front=z-d*.5+11.785,span=gate-front;
    // A pale path and a shaded crosswalk replace the single uninterrupted
    // concrete forecourt. Broad crowns never share the roof footprint.
    walk(x,z+5.53,w-3.48,d-10.39,1.669,0x9ca780,greenMat);
    walk(x,front+1.379,w-4.677,2.825,1.69,0xd6cfc3,lime);
    walk(G,gate-span*.5,3.368,span+.473,1.689,0xcfc8b9,travertine);
    walk(x,z+5.204,w-3.47,2.487,1.688,0xcebea5,ipe);
    walk(x,z+3.541,max(4.6,2*abs(x-G)+3.37),2.849,1.6893,0xe0d8c4,travertine);
    walk(x,(front+z+3.4)*.5,2.318,z+3.4-front+.261,1.692,0xd6d1c3,travertine);
    const m=local(x,z,true);
    if(w<47&&d>32){
      const X=x+Math.sign(G-x)*10.294,Z=front+4.752;
      verge(X,Z,5.732,2.41,1.672);
      for(let i=0;i<7;i++)nursery.fern(X+.68*(i-3),1.683,Z+.341*sin(i),1.149,i*2.471,i%4);
      tree(X,Z,7.441,false)
    }
    for(let q of [-1,1]){
      const a=G+1.719*q;
      m.panel(a,1.698,gate-span*.5,.062,.037,span,F.bronze,bronze);
      for(let i=0;i<5;i++){
        const b=gate-(i+.55)*span/5;
        m.disc(a,1.712,b,.075,.031,F.warm,lamp,9);
        m.disc(a,1.696,b,.113,.027,F.bronze,bronze,9)
      }
      const away=abs(x-G)>1&&Math.sign(G-x)===q;
      const u=x+q*(away?10.761:6.476);
      const v=front+3.761;
      if(abs(u-wing)>5.744&&abs(u-side)>5.741&&abs(v-z-5.2)>1.776){
        if(abs(u-G)>3.227){
          verge(u,v,4.92,1.536,1.668);
          for(let j=0;j<5;j++){
            const a=u+.783*(j-2),b=v+.253*sin(2.37*j);
            nursery.fern(a,1.67,b,.824+.416*hash(j,st),2.43*j,j%4)
          }
          if(!away&&d>=34){
            const a=u+q*1.24;
            tree(a,v,5.914+hash(x,z)*1.862,st%2===0);
            nursery.boxPlant('palm',u-.962*q,1.668,v,1.681,.69,1,'#f1f5dc',true,65)
          }
        }
      }
      const h=x+q*(w>47?3.564:3.124),k=front+.683;
      nursery.boxPlant(st%2?'fig':'palm',h,1.696,k,1.377+hash(h,k)*.262,hash(h,k)*TAU,1.012,'#f1f4e4',true,58);
      bodyAt(h,k,.793,.784,1.68,2.371,'planter');
      if(d>32&&w>=47){
        const u=x+q*4.117,v=z+.59;
        bed(u,v,4.736,1.317,.467);
        for(let j=0;j<6;j++)nursery.fern(u+.72*(j-2.5),2.211,v,.967,j*2.11,j%4)
      }
    }
  }


  // Azure Baths. A raised tank avoids cutting into the suite below. Stairs
  // climb to its lip on the dry side and descend through the water on the other.
  const pools=[],swimmer=new V(9201,-380,194);
  const water=R8.phong('北岬 · 浅水',0x459998,117,0xe9faf4,{transparent:true,opacity:.72,depthWrite:false});
  water.customProgramCacheKey=()=>'banyan-baths10';
  water.onBeforeCompile=s=>{
    s.uniforms.poolClock=waveTime;s.uniforms.poolNight=nightMix;s.uniforms.bather={value:swimmer};
    const v='varying vec3 bathP; varying float smallWake; uniform vec3 bather; uniform float poolClock,poolNight;\n';
    s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bathP=position;
      float distanceToBody=distance((modelMatrix*vec4(position,1.)).xyz,bather);
      smallWake=sin(distanceToBody*11.-poolClock*5.29)*(1.-smoothstep(.57,2.89,distanceToBody));
      transformed.y+=.028*smallWake;
      transformed.y+=.014*sin(position.x*4.56+poolClock*1.72)+.007*sin(position.z*6.32-poolClock*1.91);
    `);
    s.fragmentShader=v+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 u=bathP.xz;
      float drift=sin(6.62*u.x+1.02*sin(3.08*u.y)+poolClock*2.1);
      float flow=sin(4.116*u.y-1.67*poolClock+.824*drift);
      float fine=cos(u.x*17.11+sin(u.y*17.2)+u.y*13.2+poolClock*2.39);
      vec3 n=normalize(vec3(.073*drift+.021*fine,1.,.045*flow));
      vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec3 r=reflect(-eye,n);
      vec3 sky=mix(vec3(.111,.213,.247),vec3(.811,.901,1.),smoothstep(.06,.31,r.y));
      vec3 water=mix(vec3(.028,.171,.159),vec3(.138,.449,.414),flow*.39+drift*.148+.483);
      float edge=pow(1.-abs(dot(eye,n)),3.);
      float glitter=pow(max(0.,dot(r,normalize(vec3(-.2,.3,-.49)))),89.);
      outgoingLight=mix(water,sky,edge*.81)+glitter*1.077+.051*max(.0,fine);
      outgoingLight=mix(outgoingLight,water*.71+glitter*.378,poolNight);
      outgoingLight+=vec3(.267,.298,.318)*max(.0,smallWake);
      diffuseColor.a=clamp(.51+.36*edge+.11*drift+.13*smallWake,.42,.94);
      #include <opaque_fragment>`)
  };
  function poolFixture(c,far){
    const {b,f,m,box,solid,face,pole,flat}=c;
    const k=-Math.sign(f.shadeX),x=5.575*k,z=1.551,w=6.288,d=10.586;
    const a=x-w*.5,u=x+w*.5,v=z-d*.5,t=z+d*.5,high=1.174;
    if(far){
      box(x,.59,z,w,1.18,d,F.stone);flat(x,z,w-.277,d-.337,1.194,0x539795);return
    }
    if(!m){
      const center=point(f,x,z);
      const p={...center,w,d,h:1.08,id:b.record.id,approach:point(f,x,v-2.411),exit:point(f,x,v-2.621,0,0)};
      pools.push(p);f.public.pool=p;
      c.action(x,v-2.411,1.748,'下水 · 屋顶泳池',()=>swim(p),PI,.728);
      c.action(x,z,2.437,'游泳 · 切换水面视角',()=>swim(p),PI,.679);
      c.action(x,t-.997,1.737,'泳池 · 返回木平台',()=>depart(p),0,.677)
    }
    box(x,.023,z,w-.41,.043,d-.403,0x388d8f,lime);
    for(let i=-9;i<=9;i++)box(x+w*i/21,.051,z,.017,.008,d-.463,0x66b2ae);
    for(let i=-16;i<=16;i++)box(x,.052,z+d*i/35,w-.553,.008,.018,0x79b9b6);
    for(let sign of [-1,1]){
      const U=x+sign*(w-.283)*.5;
      solid(U,z,.281,d,0,high,F.stone,lime,'wall');
      box(U,high,z,.384,.075,d,F.paper,lime,.033);
      box(U+sign*.143,.804,z,.023,.053,d-.126,F.wood,walnut);
      box(U-sign*.144,.886,z,.023,.035,d-.131,F.warm,lamp);
      const width=w/2-1.19,S=x+sign*(1.19+width*.5);
      solid(S,v,width,.359,0,high,F.stone,lime);
      box(S,high,v,width,.071,.446,F.paper,lime,.031);
      const hand=x+sign*1.157;
      for(let j of [-1,1]){
        pole([hand,.045,v+2.03*j],[hand,.904,v+2.03*j],.031,F.bronze,bronze,9);
        pole([hand,.904,v+2.03*j],[hand,2.086,v+.169*j],.031,F.bronze,bronze,9)
      }
      pole([hand,2.086,v-.182],[hand,2.086,v+.182],.031,F.bronze,bronze,9);
      c.hit(hand,v, .069,4.131,.045,2.076,'rail')
    }
    // A clear, laminated overflow weir looks out over the sea.
    solid(x,t,w,.137,0,high,0x9bbbbb,shadedGlass,'glass');
    box(x,high-.016,t,w,.035,.147,F.steel,bronze);
    solid(x,v,2.348,.536,0,high,F.paper,lime,'slab');
    for(let j=1;j<=4;j++)for(let s of [-1,1]){
      const Z=v+s*(.264+.413*(j-.5)),h=high*(1-j/5);
      solid(x,Z,2.328,.417,0,h,s<0?F.ash:0x74b0a9,s<0?walnut:lime,'slab');
      box(x,h+.009,Z+s*.136,2.256,.018,.037,s<0?F.bronze:F.paper,bronze)
    }
    if(m){
      for(let j=0;j<21;j++)for(let i=0;i<35;i++){
        const val=(l,n)=>[a+.145+(w-.291)*l/21,1.082,v+.21+(d-.281)*n/35];
        face(val(j,i),val(j,i+1),val(j+1,i+1),val(j+1,i),0xffffff,water)
      }
    }
  }
  function depart(p){
    const q=safeSite(p.exit.x,p.exit.z,p.exit.y,false,1.606,state.peer);
    if(!q){toast('同伴正在岸边，先沿台阶上岸。');return}
    if(Trips.active)Trips.leave(true);
    place(q.x,q.z,0,-.12,q.y);optics.reset();clearKeys()
  }
  function swim(p){
    const h=p.y+1.409;
    const s={kind:'hoodPool',title:'游泳',pad:true,
      buttons:[['KeyE','上岸',()=>depart(p),'main'],['KeyC','看全景',()=>{s.outside=!s.outside;optics.reset()}],
               ['Space','合影',()=>Trips.snapshot('云端泳池')]]};
    s.enter=()=>{
      s.x=p.x+(state.seat?.859:-.859);s.z=p.z-1.548;
      s.direction=PI;s.pan=0;s.tilt=0
    };
    s.tick=(dt,j)=>{
      s.direction=PI+s.pan;
      const co=cos(s.direction),si=sin(s.direction);
      const v=hypot(j.h,j.v),k=dt*2.496/max(1,v);
      let x=clamp(s.x+k*(si*j.v+co*j.h),p.x-p.w*.5+.766,p.x+p.w*.5-.766);
      let z=clamp(s.z+k*(-co*j.v+si*j.h),p.z-p.d/2+2.774,p.z+p.d/2-.778);
      const peer=state.peer;
      if(!peer||abs(peer.y-p.y)>1.69||hypot(peer.x-x,peer.z-z)>.957){s.x=x;s.z=z}
      swimmer.set(s.x,p.y+1.076,s.z);
      P.x=s.x;P.z=s.z;P.y=p.y-.071;P.yaw=s.direction;P.pitch=-.113+s.tilt;
      Trips.status('云端泳池','WASD 畅游　·　拖动转身　·　C 看全景　·　E 上岸')
    };
    s.lens=t=>{
      if(s.outside)Trips.gaze(new V(p.x-3.879,p.y+3.318,p.z-4.286),new V(P.x,p.y+1.044,P.z),61);
      else Trips.camera(P.x,h+.047*sin(t*2.143),P.z,P.yaw,P.pitch,68)
    };
    s.cast=t=>{
      if(!s.outside)return;
      const actor=partnerModels[state.seat];
      actor.root.visible=true;actor.root.position.set(P.x,p.y-.081,P.z);actor.root.rotation.set(0,PI-P.yaw,0);
      actor.pose(t,2.08,false,'游泳')
    };
    s.free=()=>{partnerModels[state.seat].root.visible=false;swimmer.set(9201,-380,194)};
    s.exit=()=>safeExit(p);Trips.begin(s);s.tick(0,{h:0,v:0})
  }
  function safeExit(p){
    const q=safeSite(p.exit.x,p.exit.z,p.exit.y,false,1.57,state.peer)||p.exit;
    return {...q,yaw:0,pitch:-.053}
  }
  function roofFit(c,K){
    const {b,f,m,solid,box,face,disc,pole,sit,action}=c,A=f.w*.5,B=f.d*.5;
    const J=joinery(c,K),S=Math.sign(f.shadeX),L=f.shadeX;
    const hero=!!f.public.pool;
    // A deck for two under the pergola, with a separate windward garden.
    K.sofa(L,-.521,1,true);
    if(A>8.59)J.easyChair(L+S*1.871,1.458,-S*1.223);
    K.view(.054,B-1.158);
    const deckW=min(8.32,A-.822);
    box(L,.014,.374,deckW,.023,min(B*1.015,6.741),0xb09b83,walnut);
    if(m)for(let j=-9;j<=9;j++){
      const x=L+deckW*j/19;
      box(x,.029,.374,.016,.012,min(B,6.691),0x725f50)
    }
    K.pot(L-S*1.919,-B*.308,2.123,true);
    if(B>7.617&&A>8.107){
      K.table(L,B*.639);
      if(hero){
        const xx=L+S*1.72,Z=-B*.423;
        K.pot(xx,Z,2.778,true)
      }
    }
    if(!hero){
      const x=-L,sg=-S;
      if(b.i%3===0){
        K.table(x,.418);
        K.pot(x-sg*1.769,-1.481,2.087,true);
        if(A>9.08)J.easyChair(x+sg*1.758,-1.528,1.772)
      }else if(b.i%3===1){
        const width=min(4.589,A*.655);
        solid(x,-1.113,width,1.434,0,.583,F.grey,lime,'planter');
        box(x,.604,-1.113,width+.097,.068,1.474,F.stone,lime);
        box(x,.639,-1.113,width-.18,.056,1.273,0x46543d);
        if(!m)hedge(f,x,-1.113,.658,width*.84,.91,true);
        K.sofa(x,1.521,1,true)
      }else{
        const n=A>8?3:2;
        box(x,.026,.128,n*1.682+.334,.037,5.112,F.ash,walnut);
        for(let j=0;j<n;j++){
          const X=x+(j-(n-1)/2)*1.576;
          box(X,.061,.184,1.118,.044,2.682,j%2?f.theme[1]:f.theme[0],linen);
          pole([X-.451,.144,1.327],[X+.455,.144,1.327],.107,F.linen,linen,11);
          disc(X+.384,.227,-1.372,.069,.328,F.steel,bronze,13)
        }
        action(x,-1.935,1.531,'预约瑜伽课',()=>Life9.service('wellness'));
        K.pot(x,-3.32,2.051,true)
      }
      if(A>13.086){
        if(A>16.418)K.desk(x+sg*4.592,-B*.387,false);
        K.table(x+sg*3.465,B*.58,true)
      }
    }
    if(A>=9.391&&B>6.341){
      const x=L,z=B-.699;
      solid(x,z,4.327,.826,0,.565,F.stone,lime,'planter');
      box(x,.576,z,4.168,.024,.706,0x424339);
      if(!m)hedge(f,x,z,.572,4.096,.83,false)
    }
    if(m){
      // Woven shades sag between the battens. Fine copper filaments support
      // frosted globes in each of the three bays.
      for(let l=0;l<3;l++){
        const breadth=min(5.882,B*.844),z=B*.12-breadth*.5+l*breadth/3;
        for(let i=0;i<8;i++){
          const pos=(j,s)=>[L+deckW*.405*s,2.919-.177*sin(j*PI*.125),z+j*breadth*.041];
          face(pos(i,-1),pos(i+1,-1),pos(i+1,1),pos(i,1),l%2?F.linen:f.theme[1],linen)
        }
      }
      for(let j=-4;j<=4;j++){
        const x=L+j*deckW*.103;
        const z=B*.12+min(2.41,B*.358);
        const y=2.727-.25*cos(j*.514);
        pole([x,3.088,z],[x,y,z],.007,F.dark,bronze,4);
        c.dot(x,y,z,.081,.099,.081,F.warm,lamp)
      }
    }
  }


  function joinery(c,K){
    const {b,f,m,box,face,hit,pole,disc,dot,solid,action}=c;
    const [accent,soft,trim,paper]=f.theme,A=f.w/2,B=f.d/2,H=f.h-.239;
    function wall(axis,z,l,r,door=null,gap=1.681,kind='plaster'){
      // Each partition ends against an exterior panel, a second partition,
      // or the jamb of a full-height portal. The head is a true solid.
      const side=axis==='z',thick=.269;
      const board=(u,t,y,w,d,h,col,mat=plain)=>{
        if(side)box(t,y,u,d,h,w,col,mat);else box(u,y,t,w,h,d,col,mat)
      };
      const shape=(u,w,lo,hi)=>{
        if(side)hit(z,u,thick,w,lo,hi);
        else hit(u,z,w,thick,lo,hi)
      };
      const leaf=(a,t)=>{
        const w=t-a,u=(a+t)*.5;
        if(w<.014)return;
        shape(u,w,0,H);
        if(!m)return;
        const wood=kind==='oak',tile=kind==='stone';
        board(u,z,H/2,w,thick,H,wood?F.ash:tile?F.mist:F.paper,wood?walnut:tile?lime:plaster);
        for(let s of [-1,1]){
          board(u,z+s*.149,.053,w,.038,.092,tile?F.grey:0xa69683,tile?lime:walnut);
          board(u,z+s*.146,.104,w,.025,.01,F.steel,bronze);
          // Folded plaster ledge. The light is on top of the lower lip,
          // aimed up into the ceiling, inset from both ends of the board.
          board(u,z+s*.217,H-.126,w,.181,.038,paper,plaster);
          board(u,z+s*.298,H-.098,w,.026,.084,paper,plaster);
          if(w>.45)board(u,z+s*.211,H-.099,w-.18,.043,.018,F.warm,lamp);
          if(wood){
            const n=max(1,Math.ceil(w/.79));
            for(let i=1;i<n;i++)board(a+i*w/n,z+s*.139,H*.5,.011,.017,H-.362,F.dark,bronze)
          }
        }
      };
      if(door==null){leaf(l,r);return}
      const k=min(2.625,H-.277),a=door-gap*.5,t=door+gap*.5;
      leaf(l,a);leaf(t,r);
      shape(door,gap,k,H);
      if(!m)return;
      board(door,z,(k+H)*.5,gap+.005,thick,H-k,paper,plaster);
      for(let s of [-1,1]){
        board(door+.5*gap*s,z,k*.5,.089,.383,k,F.wood,walnut);
        board(door+.5*(gap-.068)*s,z,k*.5,.042,.301,k,F.bronze,bronze);
        board(door+.5*(gap+.182)*s,z+.207,k*.5,.022,.038,k,F.warm,lamp);
      }
      board(door,z,k,gap+.158,.384,.123,F.wood,walnut);
      board(door,z,k-.073,gap-.093,.18,.031,F.bronze,bronze);
      board(door,z,.017,gap,.406,.021,F.bronze,bronze)
    }
    function vase(x,y,z,h=.51,tint=accent){
      if(!m)return;
      const r=h*.227;
      dot(x,y+.382*h,z,r,h*.382,r,tint,lime);
      disc(x,y+h*.82,z,r*.433,h*.338,tint,lime,14);
      disc(x,y+h,z,r*.417,.01,F.dark,plain,10);
      for(let j=0;j<9;j++){
        const angle=2.4*j,x1=x+r*2.53*cos(angle),z1=z+r*1.77*sin(angle),h1=y+h*(1.56+.39*sin(3.731*j));
        if(j%2===0){
          dot(x1,h1,z1,.039,.051,.039,F.bronze,plain);
          for(let i=0;i<6;i++){
            const a=i*PI/3;
            dot(x1+.063*cos(a),h1+.047,z1+.063*sin(a),.05,.032,.037,j%4?0xe0bc9e:F.linen,linen)
          }
        }
        pole([x,y+h,z],[x1,h1,z1],.005,0x486d41,plain,3);
        for(let i of [-1,1]){
          face([x1,h1,z1],[x1+.066*i,h1+.079,z1-.057],[x1+.126*i,h1+.163,z1-.076],[x1+.071*i,h1+.039,z1+.01],
              j%2?0x557453:0x8c9a64)
        }
      }
    }
    function wardrobe(x,z,w,flip=1,drawers=false){
      const high=drawers?.728:H-.188,k=flip;
      solid(x,z,w,.613,0,high,trim,walnut,'cabinet');
      if(!m)return;
      const n=max(2,Math.round(w/.632));
      for(let i=0;i<n;i++){
        const u=x+w*((i+.5)/n-.5);
        box(u,high*.5,z+.323*k,w/n-.015,high-.103,.054,i%4===1?trim:F.ash,walnut);
        box(u+(i%2?-.211:.211),high*.47,z+k*.363,.018,drawers?.157:.699,.033,F.bronze,bronze)
      }
      box(x,high+.033,z,w+.039,.065,.676,paper,lime,.018);
      box(x,.047,z+k*.331,w-.164,.031,.039,F.warm,lamp);
      if(drawers){
        vase(x+.288*w,high+.066,z,.433,paper);
        for(let i=0;i<4;i++)box(x-.248*w,high+.096+i*.049,z,.449,.046,.299,[trim,paper,accent,F.wood][i],linen,0,[0,i*.105,0])
      }
    }
    function loungeWall(x,z,width,desk=false){
      const w=min(width,6.098),middle=min(w*.677,3.673);
      const depth=desk?.597:.478;
      hit(x,z+.265,w,depth,0,.574,'cabinet');
      if(!m)return;
      // Upholstered and walnut panels, removable lower cabinets, a recessed
      // art niche and continuous concealed lighting. Shared island prints.
      box(x,H*.5,z,w,.999*H,.123,soft,linen);
      for(let s of [-1,1]){
        const n=9,stay=(w-middle)*.5;
        for(let i=0;i<n;i++)box(x+s*(middle*.5+stay*(i+.5)/n),H*.5,z+.079,stay/n*.623,H-.057,.107,F.wood,walnut);
        box(x+s*(middle*.5-.031),H*.5,z+.078,.038,H-.293,.107,F.warm,lamp);
        const u=x+s*(w*.5-stay*.5);
        box(u,1.791,z+.155,.056,1.137,.093,F.bronze,bronze);
        box(u,1.794,z+.206,.033,.936,.037,F.warm,lamp)
      }
      box(x,.358,z+.274,w,.394,depth,trim,walnut,.041);
      box(x,.574,z+.272,w+.054,.044,depth+.016,F.stone,lime,.018);
      box(x,.144,z+.296,w-.123,.048,depth-.14,F.warm,lamp);
      for(let i=0;i<6;i++)box(x+w*((i+.5)/6-.5),.345,z+.266+depth*.5,w/6-.016,.351,.062,F.ash,walnut);
      K.wallArt(x,z+.093,middle-.39,1.339);
      vase(x-w*.329,.598,z+.243,.444,paper);
      for(let j=0;j<3;j++){
        box(x+w*.299,.633+j*.061,z+.263,.418,.057,.276,j===1?F.paper:accent,linen,0,[0,.127*j,0])
      }
    }
    function easyChair(x,z,angle){
      const u=cos(angle),v=sin(angle);
      hit(x,z,1.075,1.043,0,.956,'seat',angle);
      if(!m)return;
      const chair=(a,h,b,w,y,d,col,mat,r,rot=0)=>box(x+a*u+b*v,h,z-a*v+b*u,w,y,d,col,mat,r,[rot,angle,0]);
      disc(x,.162,z,.384,.324,F.wood,walnut,16);
      chair(0,.398,0,.992,.261,.995,accent,linen,.129);
      chair(0,.746,-.382,1.084,.689,.261,accent,linen,.121,-.139);
      for(let s of [-1,1])chair(.464*s,.581,-.026,.184,.476,.911,accent,linen,.086);
      chair(0,.771,-.146,.531,.392,.205,F.linen,linen,.09,-.301)
    }
    function readingLamp(x,z){
      hit(x,z,.454,.454,0,.083,'slab');
      if(!m)return;
      disc(x,.083,z,.253,.097,F.dark,bronze,16);
      disc(x,.923,z,.019,1.73,F.bronze,bronze,8);
      disc(x,1.748,z,.271,.338,F.linen,linen,22);
      disc(x,1.571,z,.257,.019,F.warm,lamp,22);
      disc(x,1.917,z,.273,.023,F.bronze,bronze,22)
    }
    function kitchenIsland(x,z,w){
      solid(x,z,w,1.022,0,.972,trim,walnut,'cabinet',.066);
      if(!m)return;
      box(x,.993,z,w+.083,.089,1.084,paper,lime,.041);
      for(let i=0;i<24;i++){
        let u=x+w*((i+.5)/24-.5);
        box(u,.476,z+.52,w/24-.034,.818,.053,F.ash,walnut)
      }
      box(x,.096,z+.531,w-.197,.022,.028,F.warm,lamp);
      disc(x-.716,1.113,z,.257,.116,soft,lime,21);
      for(let i=0;i<6;i++)dot(x-.716+.152*cos(i*2.399),1.219+.047*sin(i),z+.141*sin(i*2.399),.108,.113,.106,
        [0xad603e,0xe0bb6d,0x99a563][i%3]);
      box(x+.711,1.094,z,.697,.094,.403,F.ash,walnut,.037);
      for(let i=0;i<3;i++)disc(x+.594+.116*i,1.155,z+.043*sin(2*i),.082,.038,0xe1c58a,plain,12)
    }
    function chilled(x,z){
      solid(x,z,.847,.941,.019,2.628,F.steel,bronze,'cabinet',.033);
      if(!m)return;
      for(let i of [-1,1]){
        box(x+.202*i,1.612,z+.48,.401,1.946,.027,0x767f7b,bronze,.011);
        box(x+.045*i,1.599,z+.526,.023,.598,.058,F.bronze,bronze)
      }
      box(x,.299,z+.48,.81,.563,.039,0x7f8681,bronze,.018);
      box(x-.207,1.699,z+.499,.159,.259,.022,F.dark,bronze);
      box(x-.207,1.742,z+.513,.119,.037,.011,F.warm,lamp)
    }
    function shower(s,x,z,w){
      // Separate glass walk-in shower, WC and back-lit stone vanity.
      const r=s>0?1:-1;
      const toilet=x+1.927*r;
      solid(toilet,z+.439,.716,.876,.01,.431,F.paper,lime,'fixture',.183);
      box(toilet,.488,z+.716,.672,.726,.218,paper,lime,.083);
      box(toilet,.441,z+.312,.662,.119,.684,F.paper,plain,.049);
      box(toilet,.499,z+.312,.441,.032,.483,F.mist,lime,.015);
      box(toilet,.862,z+.716,.173,.027,.073,F.bronze,bronze);
      const u=x-1.341*r;
      solid(u+r*.974,z,.057,1.677,.028,2.493,0xacc6c9,lowE,'glass');
      box(u,.027,z,1.85,.043,1.71,F.grey,lime);
      box(u+r*.967,2.518,z,.078,.072,1.669,F.bronze,bronze);
      box(u+r*.967,1.263,z-.811,.041,2.518,.033,F.bronze,bronze);
      box(u,1.342,z+.787,.046,2.321,.071,F.bronze,bronze);
      box(u,2.499,z+.447,.038,.044,.74,F.bronze,bronze);
      disc(u,2.451,z+.087,.229,.063,F.dark,bronze,19);
      box(u,.961,z+.716,.493,.097,.173,F.bronze,bronze);
      if(m&&f.type==='suite'){
        // A ribbed ceramic backsplash joins the formerly detached riser to
        // the service wall. Bottle ledge and towel rail face the wet side.
        const v=-.626;
        box(u,1.371,v,1.735,2.642,.065,soft,lime);
        for(let j=-6;j<=6;j++)box(u+j*.129,1.394,v-.044,.026,2.493,.025,F.paper,lime);
        for(const j of [-1,1]){
          box(u+j*.854,1.372,v-.055,.041,2.634,.059,F.bronze,bronze);
          box(u,1.37+j*1.297,v-.082,1.732,.046,.142,F.wood,walnut)
        }
        box(u,2.603,v-.116,1.577,.026,.09,F.warm,lamp);
        for(const y of [1.064,1.968,2.416])pole([u,y,v-.036],[u,y,z+.792],.021,F.bronze,bronze);
        const cx=u+.516;
        box(cx,1.199,v-.136,.538,.049,.244,F.wood,walnut);
        for(let j=-1;j<=1;j++){
          const hi=.164+.041*(1+j);
          disc(cx+j*.15,1.224+hi/2,v-.152,.054,hi,[F.linen,accent,F.steel][j+1],lime,12);
          disc(cx+j*.15,1.24+hi,v-.152,.032,.034,F.bronze,bronze,10)
        }
        const tx=u+1.823;
        for(const j of [-1,1])pole([tx+j*.51,1.67,v+.046],[tx+j*.51,1.67,v-.173],.022,F.bronze,bronze);
        pole([tx-.526,1.67,v-.17],[tx+.526,1.67,v-.17],.026,F.bronze,bronze);
        for(const j of [-1,1]){
          box(tx+j*.208,1.277,v-.186,.391,.802,.078,j<0?accent:F.paper,linen,.029);
          box(tx+j*.208,.99,v-.227,.386,.045,.009,j<0?F.paper:accent,linen)
        }
      }
      for(let i=-2;i<=2;i++)box(u+i*.113,.054,z-.574,.057,.01,.237,F.steel,bronze)
    }
    function closetWall(x,z,w){
      if(!m)return;
      const t=1.776;
      for(let j=0;j<5;j++){
        const u=x-w*.5+(j+.5)*w/5;
        box(u,t,z,w/5-.025,1.744,.053,j===1||j===3?F.mist:F.ash,j%2?linen:walnut);
        box(u+w/10-.01,t,z+.026,.016,1.772,.013,F.bronze,bronze)
      }
    }
    return {wall,vase,wardrobe,loungeWall,easyChair,readingLamp,kitchenIsland,chilled,shower,closetWall}
  }


  const mirrorPane=R8.phong('榕湾 · 雾银',0xffffff,112,0xaab1b4,{vertexColors:true});
  mirrorPane.customProgramCacheKey=()=>'banyan-etched-mirror';
  mirrorPane.onBeforeCompile=s=>{
    s.uniforms.eve10=nightMix;
    s.fragmentShader='uniform float eve10;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      float u=(eye.x+eye.z)*.77;
      vec3 base=mix(vec3(.153,.194,.19),vec3(.541,.567,.518),.5-.5*eye.y);
      vec3 veneer=mix(vec3(.106,.088,.063),vec3(.197,.168,.134),.5+.5*cos(71.*u));
      base=mix(base,veneer,.61*smoothstep(.313,.349,abs(u-.12)));
      base+=.137*vec3(.947,.91,.845)*smoothstep(.49,.616,-eye.y);
      outgoingLight=mix(base,mix(base,vec3(.279,.215,.131),.38),eve10);
      #include <opaque_fragment>
    `)
  };
  function soakingTub(c,x,z,w,pale){
    const {m,hit,face,pole,box,disc}=c;
    const a=w*.199;
    hit(x,z,2*a,1.229,.01,.684,'fixture');
    if(!m)return;
    const n=36,pt=(j,t,y)=>[x+a*t*cos(j*TAU/n),y,z+.63*t*sin(j*TAU/n)];
    for(let i=0;i<n;i++){
      const side=(s,h,t,k,co,mat)=>face(pt(i,s,h),pt(i+1,s,h),pt(i+1,t,k),pt(i,t,k),co,mat);
      side(.81,.013,.936,.215,0xdddbd2,lime);
      side(.936,.215,1,.63,pale,lime);
      side(1,.63,.993,.68,F.paper,plain);
      side(.993,.68,.897,.68,F.paper,lime);
      side(.897,.68,.862,.49,F.stone,plain);
      side(.862,.49,0,.49,0x85bbbb,plain)
    }
    disc(x+a*.572,.549,z-.194,.043,.042,F.bronze,bronze,12);
    box(x-a*.441,.711,z,.38,.051,1.414,F.ash,walnut,.016);
    for(let i of [-1,1]){
      disc(x-a*.441,.824,z+i*.227,.088,.189,i>0?F.paper:F.steel,lime);
      disc(x-a*.441,.935,z+i*.227,.069,.041,F.bronze,bronze,9)
    }
    pole([x,.526,z-.692],[x,.937,z-.692],.023,F.bronze,bronze,9);
    pole([x,.927,z-.692],[x,.927,z-.359],.029,F.bronze,bronze,9);
    pole([x,.91,z-.359],[x,.845,z-.359],.027,F.bronze,bronze,9)
  }
  function morningTray(c,x,y,z){
    const {m,box,dot,disc,pole}=c;
    if(!m)return;
    const ink=0x35524c;
    disc(x,y+.047,z,.27,.031,ink,walnut,23);
    disc(x,y+.064,z,.243,.013,F.paper,lime,23);
    for(let s of [-1,1]){
      const u=x+s*.128,v=z+.041+.016*s;
      disc(u,y+.091,v,.096,.039,F.stone,lime,17);
      disc(u,y+.139,v,.058,.084,s>0?F.paper:ink,plain,15);
      disc(u,y+.183,v,.052,.009,0x815229,plain,12);
      pole([u+s*.044,y+.162,v],[u+s*.093,y+.143,v],.011,F.bronze,bronze,5);
      pole([u+s*.093,y+.143,v],[u+s*.054,y+.111,v],.011,F.bronze,bronze,5)
    }
    const a=x-.021,v=z-.128;
    dot(a,y+.145,v,.089,.078,.085,ink,lime);
    disc(a,y+.218,v,.069,.022,F.bronze,bronze);
    disc(a,y+.244,v,.016,.032,F.wood,walnut);
    pole([a-.054,y+.151,v],[a-.154,y+.221,v],.018,ink,lime);
    for(let i=0;i<9;i++){
      const pt=j=>[a+.081*cos(j*PI/9),y+.179+.116*sin(j*PI/9),v];
      pole(pt(i),pt(i+1),.006,F.ash,walnut,4)
    }
  }
  function petitsFours(c,x,y,z){
    const {m,disc,dot}=c;
    if(!m)return;
    disc(x,y+.016,z,.171,.029,F.linen,lime,22);
    for(let j=0;j<3;j++){
      const u=x+.086*cos(j*TAU/3),v=z+.086*sin(j*TAU/3);
      disc(u,y+.057,v,.067,.051,[0x9e5b38,0xac8344,0xc8915c][j],plain,12);
      disc(u,y+.085,v,.064,.025,0xf4e1c5,plain,12);
      for(let i=0;i<3;i++)dot(u+.022*cos(i*TAU/3),y+.108,v+.021*sin(i*TAU/3),.021,.018,.021,i===2?0x7d253e:0x263550)
    }
  }
  function blankets(c,x,z,dir){
    const {m,f,face,box}=c;if(!m)return;
    const [accent,soft,trim,pale]=f.theme;
    const n=17;
    const path=[[-.213,.51],[.087,.546],[.34,.572],[.443,.589],[.493,.48],[.532,.304],[.564,.146]];
    const v=(i,j)=>{
      const t=i/n,fold=.016*sin(21*t+j*.298)+.008*cos(47*t-1.387);
      return [x-.403+t*.703+.053*sin(j*.463),path[j][1]+fold+.011*sin(11*t)*j/6,
             z+dir*(path[j][0]+fold)]
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<6;j++)face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),j===5?soft:i===2?accent:F.linen,linen);
      const [a,b,d]=v(i,6);
      face([a,b,d],[a+.018,b,d],[a+.027,b-.076,d+.019],[a,b-.067,d+.023],pale,linen)
    }
  }
  function hallPrint(c,K,spine){
    if(!c.m)return;
    const {f,m,ox,oy,oz,box}=c;
    const B=f.d*.5;
    for(let s of [-1,1]){
      const x=s*(spine-.197),z=-1.513;
      let d=min(1.482,B*.423-1.616);
      if(d<.723)continue;
      box(x,1.796,z,.101,1.325,d,F.wood,walnut);
      box(x-s*.052,1.795,z,.039,1.248,d-.058,F.linen,linen);
      const art=R8.printOn(m.parent,artTile(f.i+s+4),ox+x-s*.079,oy+1.793,oz+z,d-.158,1.076,-s*PI*.5,false);
      art.userData.homePrint=true;
      box(x-s*.139,2.593,z,.188,.067,d*.79,F.bronze,bronze);
      box(x-s*.221,2.541,z,.067,.043,d*.746,F.warm,lamp)
    }
  }


  function smallHomes(c,K){
    const {f,b,solid,box,hit,disc,pole,action,flat,m}=c,A=f.w*.5,B=f.d*.5;
    const [accent,soft,trim,pale]=f.theme,J=joinery(c,K);
    if(f.type==='row'){
      // The stair, entrance and upper rooms are served by one clear passage.
      const split=-.716;
      const level=f.i;
      if(level===0){
        K.kitchen(1.634,-B+.722);
        J.chilled(4.233,-B+.704);
        K.table(1.798,-2.927);
        J.wall('x',-.29,split,A-.176,null,0,'oak');
        J.loungeWall(2.16,-.089,5.312);
        K.sofa(1.93,4.031,-1);
        J.wardrobe(2.019,-.759,4.601,-1,true);
        K.pot(4.081,5.833,2.076);
        J.readingLamp(4.297,1.998);
        if(b.i%2===0)J.easyChair(.189,1.514,1.272)
      }else if(level===1){
        J.wall('x',-.27,split,A-.177,.356,1.588,'oak');
        J.wall('z',split,-B+.17,-.268,-4.981,1.556,'oak');
        K.bed(2.068,-B+1.993);
        J.wardrobe(3.073,-.832,3.317,-1,true);
        J.loungeWall(3.059,-.078,3.521);
        K.sofa(1.957,4.197,-1);

        K.pot(4.039,5.592,1.964);
        // En-suite washroom, screened off from the stair landing.
        J.wall('x',-3.048,-2.989,split,-1.886,1.182,'stone');
        J.wall('x',-.267,-2.991,split,null,0,'stone');
        flat(-1.866,-1.676,2.014,2.529,.033,F.mist,lime);
        solid(-1.879,-.867,1.948,.747,.121,.899,F.wood,walnut,'cabinet');
        box(-1.879,.938,-.867,2.004,.094,.782,pale,lime,.038);
        disc(-1.39,1.043,-.867,.245,.125,F.grey,lime,17);
        box(-1.871,1.735,-.468,1.674,1.219,.119,F.steel,bronze);
        box(-1.888,1.754,-.536,1.593,1.176,.035,soft,lowE);
        for(let s of [-1,1])box(-1.885+s*.789,1.759,-.571,.032,1.164,.036,F.warm,lamp);
        pole([-2.703,1.461,-.624],[-2.703,2.375,-.624],.026,F.bronze,bronze);
        pole([-2.703,2.364,-.624],[-2.703,2.364,-1.864],.021,F.bronze,bronze);
        disc(-2.703,2.296,-1.863,.237,.078,F.dark,bronze,16);
        action(-1.955,-1.845,1.27,'清水淋浴',()=>Life9.service('shower'));
        K.view(1.213,B+.817)
      }else{
        K.shelves(1.37,-B+.61,5.3,true);
        K.desk(1.406,-2.43,false);
        J.wall('x',-.234,split,A-.16,null,0,'oak');
        J.loungeWall(2.094,-.041,5.129);
        K.table(1.643,3.275);
        K.pot(3.854,5.554,1.96);
        K.view(1.21,B+.813)
      }
      K.blind(-.373,A-.219,B-.307,.617);
      return
    }
    if(f.type==='annex'){
      if(f.mode===2){
        K.bed(0,-B+1.947);
        if(A>4.871)K.table(-A*.532,B-2.155,true)
      }else if(f.mode===4){
        K.spa(0,-B+1.964,min(4.77,f.w-1.02));
        K.pot(A-1.05,1.049,1.938)
      }else{
        K.shelves(0,-B+.459,min(f.w*.75,4.32),true);
        K.sofa(0,-B+1.95,1,true);
        if(A>4.65)K.pot(-A+1.28,.897,2.182)
      }
      if(A>5.26)K.desk(A-2.404,1.746,false);
      if(A>5.21)K.pot(-A+1.31,-B+1.441,2.17);
      if(A>5.06)J.easyChair(-A+2.112,-1.98,1.193);
      K.blind(-A+.298,A-.298,B-.361,.79);
      return
    }
    // Single-loaded courtyard plan, complete east bedroom and west washroom.
    // The central dining and living areas share an uninterrupted garden view.
    const outer=A-.23,E=max(9.161,outer-7.136),reach=min(E-2.891,7.609);
    for(let s of [-1,1]){
      const x=(E+outer)/2*s,span=outer-E;
      J.wall('z',s*E,-B+.174,2.176,null,0,'stone');
      J.wall('x',2.176,s<0?-outer:E,s<0?-E:outer,x,1.83,'oak');
      if((s>0)!==!!f.i){
        K.bed(x,-B+2.018);
        if(span>6.616)J.wardrobe(x+2.373,1.573,1.517,-1)
      }else{
        K.spa(x,-B+2.127,min(5.47,span-.518));
        J.shower(s,x,.782,span)
      }
    }
    // The arrival gallery separates dining from rest without blocking the
    // hall to either pavilion. An island print is framed by walnut pilasters.
    J.wardrobe(.104,-B+.494,3.405,1,true);
    K.wallArt(.076,-B+.213,2.756,1.222);
    for(let i of [-1,1]){
      const x=i*1.964;
      box(x,1.669,-B+.196,.198,3.275,.177,F.wood,walnut);
      box(x,1.654,-B+.292,.023,2.496,.033,F.warm,lamp)
    }
    if(!f.stair){
      J.wall('z',-3.476,-B+.117,B-.637,-.14,2.31,'oak');
      J.wall('z',2.317,-B+.117,B-.637,.44,2.93,'plaster');
      K.pot(-2.496,-2.524,2.061,true);
      J.readingLamp(-4.224,2.011)
    }
    if(!f.i){
      if(E>11.22)J.easyChair(-reach-2.374,1.021,1.338);
      K.sofa(-reach,-1.45,1);
      J.loungeWall(-reach,-B+.314,min(5.622,E-3.891));
      K.kitchen(5.205,-B+.754);J.chilled(7.881,-B+.724);
      K.table(5.58,1.453);
      if(E>13.51){
        K.shelves(E-2.994,-B+.592,4.13,true);
        K.desk(-E+2.753,-1.267,false);
        J.easyChair(E-2.749,1.938,-1.438)
      }
    }else{
      J.loungeWall(5.647,-B+.311,5.48);
      K.sofa(5.376,-1.249,1);
      K.shelves(-reach,-B+.553,4.01,true);
      K.desk(-reach,-1.845,false);
      if(E>13.51){
        K.shelves(E-2.924,-B+.556,4.072,true);
        K.table(E-2.79,1.031)
      }
      K.view(.32,B-.842)
    }
    K.pot(-A+1.38,B-1.36,2.31,true);
    K.pot(A-1.27,B-1.25,2.062);
    K.blind(-A+.259,A-.259,B-.368,1.192);
    K.halo(0,-.917,2.553,.697)
  }


  // Floor plates become rooms at residential scale. Deep or wide wings add
  // second suites and fitted club rooms rather than scaling up the furniture.
  function floorPlan(c,K){
    const {b,f,m,box,face,solid,pole,disc,action,flat}=c;
    const A=f.w*.5,B=f.d*.5,H=f.h-.237,W=A-.238;
    const [accent,soft,trim,pale]=f.theme,J=joinery(c,K);
    const lobby=f.type==='lobby',sky=f.type==='sky';
    const C=A>=13.87?min(9.318,A-5.16):A-.294;
    const guest=min(5.977,(C+1.719)*.5);
    function portal(s,x,z){
      J.wall('z',s*x,-B+.216,B-.21,z,2.257,'oak');
      for(let i of [-1,1]){
        const v=z+2.291*i;
        box(s*(x-.18),1.61,v,.097,1.341,.124,F.bronze,bronze);
        box(s*(x-.236),1.61,v,.021,1.226,.077,F.warm,lamp);
      }
    }
    function reception(){
      const s=b.heritage?1:b.sign;
      const x=s*min(5.878,guest+.24),z=-B*.285;
      J.wall('x',z-2.077,s===-1?-C:1.72,s===-1?-1.72:C,s*2.873,1.76,'oak');
      K.reception(x,z,s);
      atrium(c,K,s,x,z,C);
      // Two distinct configurations share a clearly visible lift core.
      const rear=-B+.562,w=min(5.81,C-2.909);
      if(B>7.083)K.kitchen(s*guest,rear+.217);else K.shelves(s*guest,rear,w,true);
      K.shelves(-s*guest,rear,w,true);
      J.wall('x',-.784,s===1?-C:1.736,s===1?-1.736:C,null,0,'oak');
      J.loungeWall(-s*guest,-.574,w+.311);
      K.sofa(-s*guest,min(3.724,B*.586),-1);
      const L=B>=7.913;
      const deskX=s*min(C*.62,5.85);
      if(L&&!b.heritage)K.table(deskX,B-2.604);
      else if(!b.heritage)J.easyChair(s*guest,B*.581,2.728*s);
      if(Math.abs(C-guest)>2.961)J.readingLamp(-s*(C-.822),1.228);
      if(!b.heritage&&C>=8.06)K.pot(-s*(C-1.166),B-1.11,2.052,true);
      if(B>=7.024&&C>7.899&&W-C<4.6)J.easyChair(-s*(C-1.269),1.584,1.26*s);
      if(B>=8.982)K.table(-s*guest,-B*.546);
      else if(B>6.19)J.easyChair(-s*guest,-3.191,1.573*s);
      // Concealed joinery follows both side walls. White stone columns mark
      // the passage into the inner quiet room. Never narrow the centre aisle.
      if(C>=7.061){
        const X=2.338*s,Z=H-.539;
        const t=.545;
        for(let sign of [-1,1]){
          const u=X*sign,v=-1.355;
          solid(u,v,t,t,0,H,F.stone,lime,'post',.024);
          for(let j=-2;j<=2;j++)box(u+.085*j,H*.5,v+.293,.032,H-.214,.039,F.wood,walnut);
          box(u,.239,v,t+.042,.432,t+.04,F.bronze,bronze);
          box(u,.444,v,t+.043,.024,t+.043,F.warm,lamp)
        }
      }
      const matWidth=b.heritage?3.24:3.656;
      const start=b.heritage?B*.528:B-.956;
      flat(0,(start-B+.519)*.5,matWidth,B+start-.519,.018,0xd3cab9,linen);
      for(let i of [-1,1]){
        box(i*(matWidth*.5-.121),.026,(start-B+.519)*.5,.017,.009,B+start-.529,F.bronze,bronze);
        box(i*(matWidth*.5-.092),.026,(start-B+.519)*.5,.016,.009,B+start-.529,F.steel,bronze)
      }
      if(A>11.274&&!b.heritage&&B>=8.231)K.halo(0,B*.642,H-.347,.617);
      if(C>=10.162){
        K.pot(s*(C-1.291),B-1.436,2.218,true);
        K.desk(-s*(C-2.075),-B+.834,false)
      }
      if(B>8.313&&!b.heritage){
        J.wardrobe(s*guest,-.264,min(4.49,C-.697),1,true);
        J.vase(s*guest+.256,.823,-.26,.688);
        K.pot(-s*guest,-B+2.092,1.738)
      }
      // Sculpted side lights distinguish this bay from the residential floors.
      if(m)for(let j=0;j<3;j++){
        const q=j/2,t=s*(C-.252);
        box(t,.856+q*H*.536,B*.231,.047,.023,2.334+j*.239,F.bronze,bronze)
      }
    }
    function suite(){
      const spine=1.721,z=-.456;
      const gap=1.853,width=C-spine;
      for(let s of [-1,1]){
        J.wall('z',spine*s,-B+.211,z,-B*.468,gap,s===-1?'oak':'plaster');
        J.wall('x',z,s<0?-C:spine,s<0?-spine:C,null,0,s<0?'oak':'stone');
        const u=s*(spine-.167),v=-B*.468+gap*.5+.295;
        box(u,1.512,v,.062,.247,.125,F.bronze,bronze);
        box(u-s*.034,1.545,v,.01,.053,.076,F.warm,lamp);
        if(m){
          K.plaque(s<0?'卧室':'浴室',s<0?'SLEEP':'BATH',u-s*.024,1.946,v-.077,.625,-s*PI*.5)
        }
      }
      hallPrint(c,K,spine);
      // The bedroom headboard, drawers, bench, wall lighting and book niche
      // relate to the wall grid rather than repeating a freestanding island.
      const bedX=-guest,bedZ=-B+1.935;
      K.bed(bedX,bedZ);
      K.blind(-C+.274,-spine-.231,-B+.417,.766);
      K.blind(spine+.311,C-.304,-B+.31,.659);
      J.wardrobe(bedX,-.954,min(4.598,width-.69),-1,true);
      if(B>7.626){
        J.closetWall(bedX,-.646,min(4.671,width-.61));
        if(width>6.127)K.pot(-C+1.095,-2.185,1.974);
        J.easyChair(-spine-1.083,-2.22,-2.414);
        const L=min(2.019,width*.354);
        solid(bedX,bedZ+2.793,L,.617,0,.36,F.wood,walnut,'seat',.062);
        box(bedX,.431,bedZ+2.793,L+.058,.171,.664,soft,linen,.078)
      }
      if(width>6.698){
        J.wardrobe(-C+.822,-B+1.183,.811,-1);
        J.readingLamp(-C+.722,-B+2.423)
      }
      // Tiled bath behind the second oak jamb, with a real shower screen,
      // tub, sink, towels and a separate water closet.
      const bath=(C+spine)*.5;
      K.spa(bath,-B+2.027,min(6.414,width-.497));
      J.shower(1,bath,-1.886,width);
      flat(bath,(-B+z)*.5,width-.14,B+z-.138,.016,F.mist,lime);
      for(let j=1;j<width;j++)box(spine+j,.019,(-B+z)*.5,.012,.012,B+z-.153,0x797c76);
      if(B>8.721){
        K.pot(C-1.057,-B+4.761,1.951)
      }
      // The living room faces the media wall with a central view to the green
      // balcony. A continuous band of walnut hides both utility risers.
      J.loungeWall(-guest,z+.198,min(6.287,width-.251));
      const sofaZ=min(B*.568,4.569);
      K.sofa(-guest,sofaZ,-1);
      if(width>6.372&&W-C<4.6){
        J.easyChair(-C+.931,1.571,1.013);
        J.readingLamp(-C+.673,2.752)
      }
      if(B>7.002){
        K.pot(-C+1.215,B-1.057,2.06,true);
        J.wardrobe(-guest,sofaZ+.991,min(3.561,width-.821),1,true)
      }
      K.kitchen(guest,.328);
      J.chilled(guest+2.631,.337);
      if(B>7.841)J.kitchenIsland(guest,2.914,3.781);
      K.table(guest,B*.674);
      if(width>6.416&&B>7.082)K.pot(C-.992,B-1.427,2.101,true);
      if(f.deck>1.3){
        const k=b.wing?-b.wing:(f.i+b.i)%3?-1:1;
        const x=k>0?min(A-2.641,f.deckR-1.47):max(-A+2.641,f.deckL+1.47);
        if(abs(x)>2.758)K.balcony(x,B+.746)
      }
      if(m){
        for(let s of [-1,1]){
          box(1.648*s,.084,B*.493,.058,.036,B-.718,F.bronze,bronze);
          box(1.417*s,H-.151,-B*.522,.027,.028,B-.779,F.warm,lamp)
        }
        K.halo(0,-.21,2.706,.29)
      }
    }
    function club(){
      const width=min(A-2.301,7.278);
      K.sofa(-width,-.827,1,true);K.table(width,.677);
      for(let s of [-1,1]){
        K.pot(s*(A-1.693),s*B*.507,2.447,true);
        K.pot(s*2.291,-B+.93,1.761,true)
      }
      if(B>6.778){
        J.easyChair(-width-.489,2.791,-2.443);
        J.readingLamp(-width+1.081,2.682);
        K.desk(width,-B*.657,false)
      }
      if(A>16.589){
        for(let s of [-1,1]){
          K.sofa(s*(A-4.183),-.654,1,true);
          K.pot(s*10.171,B*.423,2.121,true)
        }
      }
      K.view(.09,B-.426)
    }
    function wing(s,idx,x1,x2){
      const span=x2-x1,u=(x2+x1)*.5*s;
      portal(s,x1,2.224);
      const mode=(b.i+idx+f.i+(s>0?2:0))%4;
      if(mode===0){
        K.shelves(u,-B+.556,min(5.093,span-.925),true);
        K.desk(u,-B*.48,false);
        K.sofa(u,.63,1,true);
        if(span>7.556)K.pot(u+s*2.533,-3.681,2.161)
      }else if(mode===1){
        K.bed(u,-B+2.081);
        J.wall('x',-.437,s===-1?-x2:x1,s===-1?-x1:x2,u-s*.974,1.849,'oak');
        K.sofa(u,1.423,1,true)
      }else if(mode===2){
        K.spa(u,-B+2.264,min(span-.613,6.141));
        if(span>=6.481)K.screen(u-1.987*s,-1.383,2.327);
        J.easyChair(u,2.361,.43*s);
        J.readingLamp(u+1.092*s,2.261)
      }else{
        K.kitchen(u,-B+.843);
        K.table(u,-B*.317);
        J.wardrobe(u,.981,min(4.744,span-2.786),1,true);
        K.table(u,B*.589)
      }
      if(span>6.852)K.pot(u-1.85*s,B-1.516,1.932);
      if(span>11.645&&B>9.6){
        K.desk(u+s*(span*.5-1.816),B*.364,false)
      }
    }
    K.lift();
    if(sky){club();return}
    if(lobby)reception();else suite();
    for(const s of [-1,1]){
      const width=W-C;
      if(width<4.616)continue;
      const count=Math.max(1,Math.floor(width/6.113));
      for(let j=0;j<count;j++)wing(s,j,C+width*j/count,C+width*(j+1)/count)
    }
    K.blind(-A+.274,A-.274,B-.363,min(1.343,A*.13));
    if(A>9.11){
      K.blind(-C+.159,C-.159,B-.361,.84);
      if(A>14)K.blind(-A+1.753,A-1.753,-B+.331,.92)
    }
  }


  function roof(c,far){
    const {b,f,solid,box,pole,hit}=c,A=f.w*.5,B=f.d*.5;
    solid(0,0,f.w,f.d,-.259,0,F.stone,far?plain:lime,'slab');
    for(let s of [-1,1]){
      railRun(c,-A,s*(B-.093),A,s*(B-.093),far,true);
      railRun(c,s*(A-.092),-B,s*(A-.092),B,far,true);
    }
    const w=min(8.2,A-.98),d=min(6.5,B*.92),x=(b.i%2?1:-1)*A*.48,z=.12*B;
    if(far)box(0,1.629,-B+1.512,3.711,3.29,2.69,F.grey);
    // A steel frame bears a stone-edged roof over the reading deck.
    solid(x,z,w+.75,d+.28,3.161,3.333,F.stone,far?plain:lime,'roof');
    for(let s of [-1,1]){
      for(let t of [-1,1]){
        const u=x+s*(w*.5-.35),v=z+t*(d/2-.21);
        solid(u,v,.224,.238,0,3.042,F.steel,far?plain:bronze,'post');
        if(!far){
          box(u,.171,v,.256,.342,.267,0xb7b5ab,lime);
          box(u,2.986,v,.307,.179,.321,0x97876f,bronze);
        }
      }
      box(x,3.069,z+s*(d*.5-.21),w+.42,.206,.254,F.steel,far?plain:bronze);
      if(!far)box(x+s*(w*.5-.35),3.078,z,.228,.184,d-.54,F.steel,bronze);
      const xx=s*(A-.89);
      solid(xx,0,1.12,f.d*.66,0,.61,F.mist,far?plain:lime,'planter');
      for(let j=-2;j<=2;j++){
        const k=hash(j+1,b.i);
        if(far)box(xx,.764,j*B*.249,.94,.53+k*.34,B*.293,k>.4?0x5f7052:0x486049);
        else if(!c.m&&j===0){
          hedge(f,xx,0,.63,f.d*.636,1.044,'z');
          for(let t of [-1,1])gardenTree(f,xx,t*B*.427,1.323)
        }
      }
    }
    if(!far&&c.m){
      const n=Math.ceil((w+.28)/.394);
      for(let j=0;j<n;j++)box(x+(w+.22)*((j+.5)/n-.5),3.086,z,.091,.162,d+.209,F.ash,walnut);
      for(let a of [-1,1]){
        pole([x-w*.5,2.96,z+a*d*.353],[x+w*.5,2.96,z+a*d*.353],.018,F.warm,lamp)
      }
    }
    if(b.tall)lantern(c,far);
    f.shadeX=x;
    if(b.record.code==='A03'||b.record.code==='A01'){
      poolFixture(c,far);f.title=f.public.title='屋顶泳池花园'
    }
  }
  // Wind floors, arcade lift lobbies and courtyard annexes. Interiors are
  // surveyed once (m=null) and furnished on demand from exactly the same plan.
  function banyanRooms1042(c,K){
    const {b,f,m,hit,box,solid,pole,disc,dot,face,action,flat,ox,oy,oz}=c;
    const [accent,soft,trim,paper]=f.theme,A=f.w*.5,B=f.d*.5,H=f.h-.239;
    const jade=0x356059,ink=0x213f46,clay=0xb76449,reed=0xd7ac72,edge=0xba945d;
    const art=[jade,clay,0x4b7284,0x947052,0x80709a][f.mode];
    const J=joinery(c,K),pairs=[-1,1],kitItems=new Map();
    const floor=f.type==='roof'?0:.006;
    function target(name,x,z,tx,tz){
       if(m)return;
       const p=point(f,x,z,0,Math.atan2(tx-x,z-tz));
       (f.public.spaces1042??=[]).push({name,...p,pitch:-.144})
    }
    function item(key,x,y,z,yaw=0,k=1){
      if(!m)return;
      if(!kitItems.has(key))kitItems.set(key,[]);
      kitItems.get(key).push({x,y,z,yaw,k})
    }
    function mount(){
      // Bind late: the island loads 云庭104 after this building survey. Both
      // levels share the original authored UVs, split normals and material IDs.
      if(!m||!kitItems.size)return;
      const tier=mode===2?1:0;
      for(const [key,items] of kitItems){
        const geo=TwinFurniture104.geometry(key,tier);
        const mesh=new T.InstancedMesh(geo,TwinFurniture104.material(tier),items.length);
        const base=geo.boundingBox.min.y;
        mesh.name='榕荫里 · '+key;mesh.receiveShadow=true;mesh.userData.banyanKit1042=true;
        items.forEach(({x,y,z,yaw,k},i)=>{
          const mat=new T.Matrix4().makeRotationY(yaw).scale(new V(k,k,k));
          mesh.setMatrixAt(i,mat.setPosition(x+ox,oy+y-base*k,z+oz))
        });
        mesh.computeBoundingSphere();m.parent.add(mesh)
      }
    }
    function vessel(x,y,z,h,c){
      if(!m)return;
      const profile=[[.21,0],[.258,.059],[.343,.466],[.311,.68],[.143,.793],[.144,.942],[.176,.99],[.113,1],[.108,.867]];
      const p=(i,j)=>[x+cos(i*TAU/16)*h*profile[j][0],y+h*profile[j][1],z+sin(i*TAU/16)*h*profile[j][0]];
      for(let i=0;i<16;i++)for(let j=0;j<profile.length-1;j++)
        face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),j===5||j===1?edge:c,j===5||j===1?bronze:lime);
      disc(x,y+h*.893,z,h*.101,.007,ink,plain,12)
    }
    function consoleRun(x,z,w,faceDir,h=.861){
      const d=.712;
      hit(x,z,w+.042,d+.064,0,h,'cabinet');
      box(x,.073,z,w-.183,.134,d-.123,ink,walnut);
      box(x,h*.507,z,w-.071,h-.092,d-.087,trim,walnut);
      const n=Math.max(2,Math.round(w/.566));
      for(let i=0;i<n;i++){
        const u=x+w*((i+.5)/n-.5);
        box(u,h*.508,z+faceDir*(d/2-.027),w/n-.025,h-.201,.053,i%3===0?accent:soft,walnut);
        box(u,h*.759,z+faceDir*(d/2+.015),w/n*.395,.026,.061,edge,bronze)
      }
      box(x,h-.074,z,w,.026,d,edge,bronze);
      box(x,h-.032,z,w+.04,.064,d+.042,paper,lime,.012);
      return h
    }
    function bayWall(x,length,opening,gap,style,z0=0){
      // The upper band spans both jambs. The pass-through and the two end
      // returns remain usable when either resident approaches the lift.
      const head=min(2.523,H-.56),r=length*.5;
      for(const [a,d] of [[z0-r,opening-gap/2],[opening+gap/2,z0+r]]){
        const size=d-a,z=(a+d)/2;if(size<.14)continue;
        const s=style===0?.866:style===1?1.372:.629;
        solid(x,z,.184,size,0,s,style===1?art:F.mist,style===1?walnut:lime,'wall');
        box(x,s+.029,z,.246,.058,size,edge,bronze);
        if(style===2){
          const count=Math.ceil(size/.166);
          for(let j=0;j<count;j++)box(x,(H+s)*.5,a+(j+.5)*size/count,.152,H-s,.053,F.ash,walnut,0,[0,.374,0])
        }else{
          box(x,(H+s)*.5,z,.028,H-s-.051,size-.02,0x92b1af,lowE);
          for(let t=0;t<3;t++)box(x,(H+s)*.5,a+.036+(size-.072)*t/2,.126,H-s,.053,ink,bronze)
        }
        box(x,H-.102,z,.186,.204,size,F.wood,walnut);
        hit(x,z,.185,size,s,H,'glass')
      }
      for(const sign of pairs){
        const v=opening+gap*.5*sign;
        solid(x,v,.252,.116,0,H,F.wood,walnut,'post');
        box(x,head/2,v-sign*.064,.205,head,.017,edge,bronze)
      }
      solid(x,opening,.19,gap,head,H,art,walnut,'wall');
      box(x,head+.026,opening,.262,.068,gap,edge,bronze);
      box(x,head-.017,opening,.12,.022,gap-.13,F.warm,lamp);
      box(x,.014,opening,.346,.016,gap-.12,edge,bronze)
    }
    function miniHall(){
      // Back wall of the shopping arcade. Mail, parcels and folded umbrellas
      // fit inside the two flanks, leaving the entire lift approach free.
      const d=f.mode===1?1:-1,x=2.43*d,z=.208;
      solid(x,z,.478,2.235,0,2.177,trim,walnut,'cabinet');
      box(x,2.212,z,.526,.082,2.289,F.ash,walnut);
      for(let i=0;i<4;i++)for(let j=0;j<5;j++){
        const y=.341+.401*i,u=z+(j-2)*.431;
        box(x-d*.253,y,u,.042,.372,.413,(i+j)%4===1?art:paper,lime);
        box(x-d*.28,y+.094,u,.015,.039,.25,F.night,bronze);
        disc(x-d*.309,y-.036,u+.114,.023,.032,edge,bronze,10);
        box(x-d*.286,y-.063,u-.069,.024,.079,.134,edge,bronze)
      }
      box(x-d*.263,2.059,z,.075,.044,2.103,F.warm,lamp);
      const xx=-d*2.419;
      solid(xx,.149,.522,1.744,0,.395,F.wood,walnut,'seat');
      box(xx,.448,.149,.548,.106,1.798,accent,linen,.047);
      box(xx-d*.215,.891,.149,.091,.87,1.838,trim,walnut);
      for(let j=-5;j<=5;j++)box(xx-d*.156,.912,.149+j*.145,.044,.784,.047,F.ash,walnut);
      box(xx-d*.208,1.894,.149,.132,1.016,1.797,F.wood,walnut);
      K.plaque(b.record.code+'  '+b.record.name,'榕荫里  /  商街公寓',xx-d*.126,1.91,.149,1.599,d*PI*.5);
      const ux=xx,uz=1.354;
      hit(ux,uz,.405,.408,0,1.07,'fixture');
      disc(ux,.314,uz,.191,.616,ink,bronze,18);
      disc(ux,.623,uz,.213,.041,edge,bronze,18);
      for(let i=-1;i<=1;i++){
        disc(ux+.034*i,.727,uz+.101*i,.044,.284,i?clay:accent,linen,9);
        pole([ux+i*.034,.834,uz+i*.101],[ux+i*.034,1.019,uz+i*.101],.013,F.wood,walnut,7);
        for(let j=0;j<7;j++){
          const p=t=>[ux+i*.034+.052*d*(1-cos(t)),1.019+.052*sin(t),uz+i*.101];
          pole(p(PI*j/7),p(PI*(j+1)/7),.012,reed,walnut,6)
        }
      }
      flat(0,.579,2.717,1.637,.014,art,linen);
      for(const t of pairs)box(1.28*t,.018,.579,.019,.006,1.58,paper,linen);
      K.halo(0,.191,2.892,.41);
      target('信报及换鞋厅',0,.826,x,.143)
    }
    function courtyard(){
      const w=f.mode===2?1.987:2.459;
      const split=.452;
      J.wall('x',split,-A+.181,A>6?A-4.046:A-.181,0,w,f.mode===4?'stone':'oak');
      const left=-A+(A<3?.605:.681),bar=1.557;
      solid(left,2.119,.71,bar,0,.822,trim,walnut,'cabinet');
      box(left,.851,2.119,.763,.058,bar+.047,paper,lime,.013);
      for(let j=-1;j<=1;j++){
       box(left+.363,.423,2.119+j*.502,.029,.709,.48,accent,walnut);
       box(left+.397,.536,2.119+j*.502,.041,.118,.027,edge,bronze)
      }
      const x=left+.033;
      if(f.mode===0){
        item('pot',x,.88,1.803,PI/2,.913);
        item('dish',x,.88,2.431,PI/2,.921)
      }else if(f.mode===1){
        J.vase(x, .88,1.867,.533,art);vessel(x,.88,2.588,.394,jade)
      }else if(f.mode===2){
        item('lamp',x,.88,1.739,PI*.5,.731);
        item('book',x,.88,2.432,PI*.5,.931)
      }else if(f.mode===3){
        for(let j=-1;j<=1;j++)vessel(x,.88,2.121+j*.461,.448+.083*j,[clay,accent,paper][j+1])
      }else{
        for(let j=0;j<3;j++)box(x,.937+j*.114,1.932,.487,.112,.688,j%2?paper:soft,linen,.049);
        item('pot',x,.88,2.579,PI*.5,.694)
      }
      K.halo(x,2.119,2.567,.308);
      const label=['茶席','花房','客舍','陶案','浴室'][f.mode];
      K.plaque(label,b.record.code+'   /   '+b.record.name,-w*.5-.691,1.858,split+.148,1.034);
      target(label+'门内',0,2.822,left,1.536);
      const stories=['一壶茶配一碟点心。坐到里间，把窗外的小院也收入镜头。','陶瓶里留着早晨刚剪下的花枝。透过院门能看见植架。','拉开帘子，床头的木格刚好接住海边的光。','三只手拉坯矮瓶，粗陶露胎、青釉和白釉各一件。','小柜里备有叠好的干浴巾，穿过门廊可以淋浴。'];
      action(left+1.172,2.092,1.056,label+' · 看看陈设',()=>Trips.pick(f.title,stories[f.mode],[
        ['留影','拍下这一间',()=>Trips.snapshot(b.record.name+' · '+label)],['继续逛','回到侧院',()=>{}]
      ]),PI/2,-.133);
      target(f.title,1.804,-1.513,0,-2.84);
      if(A>6){
         const a=A-4.046;
         bayWall(a,B+split-.263,-1.863,1.948,(f.mode+1)%3,(split-B+.263)*.5);
         const y=consoleRun(A-1.691,-B+.762,2.379,1,.962);
         item(f.mode===4?'pot':'book',A-1.082,y,-B+.781,0,.85);
         if(f.mode===3)vessel(A-2.262,y,-B+.795,.41,art);
         else item('lamp',A-2.228,y,-B+.771,0,.75);
         target('窗边书房',A-2.089,-1.657,A-1.672,-B+.734)
      }
    }
    // A set of five distinct workshop benches. Residents can turn pages in the
    // same album, but the physical activity, joinery and lighting change by floor.
    function worktop(x,z,w,type){
      const h=consoleRun(x,z,w,1);
      const center=type===1?'书刊交换':type===0?'手作云灯':type===2?'茶器陈列':type===3?'花房育苗':'观风记录';
      if(type===1){
        for(let i=0;i<=3;i++)box(x+(w-.104)*(i/3-.5),1.653,z,.058,1.584,.388,F.wood,walnut);
        for(let r=0;r<4;r++){
          const base=h+.387*r;
          box(x,base+.021,z,w,.042,.493,trim,walnut);
          box(x,base+.008,z+.231,w-.063,.017,.042,F.warm,lamp);
          if(r===3)continue;
          const N=Math.floor((w-.228)/.098);
          for(let j=0;j<N;j++){
            const u=x+.098*(j-(N-1)/2),t=.188+.103*hash(b.i+r*j,f.i+j);
            if(Math.abs(Math.abs(u-x)-(w-.104)/6)<.081||j===4)continue;
            box(u,base+.043+t/2,z,.087,t,.291,[art,paper,jade,reed,trim,clay][(r+5*j)%6],linen);
            box(u,base+.049+t*.72,z+.149,.056,.022,.012,F.bronze,bronze)
          }
        }
        item('book',x,h+.387*3+.042,z,0,.635)
      }else if(type===3){
        for(const s of pairs){
          const u=x+s*(w*.462);
          for(const t of pairs){
            pole([u,h,z+t*.288],[u,h+1.05,z+t*.288],.023,trim,bronze);
            pole([u,h+1.05,z+t*.288],[u,h+1.419,z],.027,trim,bronze)
          }
        }
        for(const n of [-1,0,1])pole([x-w*.465,h+(n?1.05:1.419),z+n*.288],[x+w*.465,h+(n?1.05:1.419),z+n*.288],.019,F.bronze,bronze);
        box(x,h+.757,z,w*.929,.052,.58,F.ash,walnut);
        for(let j=0;j<5;j++){
          const u=x+(j-2)*w*.17;
          J.vase(u,h,z,.301+(j%2)*.052,j%2?jade:clay);
          vessel(u,h+.783,z,.31+.068*hash(b.i,j),j%2?F.paper:jade)
        }
      }else if(type===0){
        const co=[paper,soft,art,F.warm,clay];
        for(let j=0;j<5;j++){
          const u=x+(j-2)*w*.186,v=h+.483+hash(j,b.i)*.464,r=w*.069;
          pole([u,h,z],[u,v,z],.014,edge,bronze);disc(u,h+.017,z,r*.686,.034,ink,bronze,16);
          for(let i=0;i<12;i++){
            const a=t=>[u+cos(t)*r,v+.057*cos(t*3),z+sin(t)*r];
            const f=a(i*PI/6),g=a((i+1)*PI/6);
            face(f,g,[g[0],g[1]+.364,g[2]],[f[0],f[1]+.364,f[2]],co[(i+j)%5],i%3?linen:lamp)
          }
          disc(u,v+.45,z,r*.821,.022,F.bronze,bronze,20)
        }
      }else if(type===2){
        item('pot',x-.632,h,z,0,1.327);item('dish',x+.293,h,z,0,1);
        for(let i=0;i<3;i++)vessel(x+w*.357,h+i*.268,z,.241+i*.008,[accent,clay,paper][i]);
        for(let i=0;i<2;i++){
          disc(x+w*.357,h+.255+i*.268,z,.257,.026,F.ash,walnut,18);
          for(const t of pairs)pole([x+w*.357+.203*t,h+.268*i,z],[x+w*.357+.203*t,h+.26+.268*i,z],.011,edge,bronze)
        }
        J.vase(x-w*.381,h,z,.438,jade)
      }else{
        item('scope',x-w*.249,h,z,0,1.095);
        item('book',x+.055,h,z,0,.952);
        const u=x+w*.286;
        disc(u,h+.044,z,.265,.088,trim,bronze,20);
        pole([u,h+.052,z],[u,h+1.334,z],.024,edge,bronze);
        for(let i=0;i<3;i++){
          const t=i*TAU/3+hash(f.i,b.i)*PI;
          const t1=[u+.342*sin(t),h+1.019,z+.342*cos(t)];
          pole([u,h+1.019,z],t1,.017,F.bronze,bronze);
          dot(...t1,.107,.106,.107,art,bronze)
        }
        disc(u,h+1.318,z,.057,.062,F.warm,lamp,12)
      }
      hit(x,z,w,.724,h,h+(type===1?1.626:1.488),'fixture');
      const notes=['用薄竹篾弯出骨架，再沿细棱贴上透光的染色纸。','靠窗的窄册装着历年的街景速写，厚本里压着邻居采来的叶片。','白釉、青釉与赤陶把同一束窗光留成了三种颜色。','木架下层留给喜阴的小苗，靠近坡顶的上层留给采集的种子。','风杯的开口沿同一方向，风吹过时会绕着中间的铜轴转。'];
      const px=x+.175,pz=z+1.39;
      target(center,px,pz,x,z);
      action(px,pz,1.164,center+' · 查看',()=>Trips.pick(center,notes[type],[
        ['拍下这一角','存入旅行纪念册',()=>Trips.snapshot(b.record.name+' · '+center)],
        ['回到室内','继续参观',()=>{}]
      ]),0,-.125)
    }
    // A reading island with its own ceiling grid. Chairs face the centre and
    // sit on a woven rug, with one clear side facing each doorway.
    function roundTable(x,z,side,type){
      const radius=.883,top=.017+.791*radius;
      disc(x,.0115,z,1.652,.011,soft,linen,36);
      for(const r of [1.497,1.544])for(let i=0;i<28;i++){
        const p=t=>[x+r*cos(t),.018,z+r*sin(t)];
        pole(p(TAU*i/28),p(TAU*(i+1)/28),.007,trim,linen,4)
      }
      item('table',x,.017,z,0,radius);hit(x,z,1.154,1.154,0,top,'table');
      for(const v of pairs){
        item('reader',x,.017,z+v*1.061,v<0?0:PI,.979);
        hit(x,z+v*1.061,.543,.565,0,.984,'seat')
      }
      item(type%2?'book':'dish',x-.161,top,z,-.116,.909);
      item('pot',x+.264,top,z+.059,PI,.624);
      const stop=H-.58;
      for(const j of pairs){
        const u=x+j*1.653;
        pole([u,stop,z-1.467],[u,stop,z+1.467],.035,edge,bronze);
        for(const t of pairs)pole([u,stop,z+t*1.467],[u,H-.159,z+t*1.467],.017,trim,bronze)
      }
      for(let j=0;j<11;j++)box(x,stop+.053,z+(j-5)*.284,3.421,.084,.128,j%3?F.ash:F.wood,walnut);
      K.halo(x,z,2.17,.551);
      target('共读圆桌',x-side*1.47,z-.109,x,z)
    }
    function galleryPrint(x,z,y,w,index){
      if(!m)return;
      const h=w*.5;
      box(x,y,z,w+.086,h+.091,.052,F.wood,walnut);
      box(x,y,z-.034,w+.037,h+.04,.021,paper,linen);
      const o=R8.printOn(m.parent,artTile(index),ox+x,oy+y,oz+z-.047,w,h,PI,false);
      o.userData.homePrint=true
    }
    function salon(){
      const full=A>=16.589,x=min(7.278,A-2.301);
      // The centre stays open all the way from the elevator to the outer rail.
      for(const s of pairs){
        const first=s<0?-1.046:.932;
        const cut=3.816+(f.mode%2)*.316;
        bayWall(s*cut,2*B-2.77,first,2.531,(f.mode+(s+1))%3);
        flat(s*cut,first,.387,2.361,.021,art,linen);
        // Keep the original oblique crossing on both sides of each setback.
        const wingLine=A>22?10.779:A<19?11.538:12.566;
        if(full)bayWall(s*wingLine,2*B-2.923,-.628,2.547,(f.mode+(s>0?1:2))%3);
        const width=min(3.267,A-5.521);
        if(s<0)worktop(-x,-B+1.253,width,f.mode);
        else {
          const zz=B-1.463;
          const h=consoleRun(x,zz,3.151,-1,.832);
          item('lamp',x+.994,h,zz,PI,.815);
          item('book',x,h,zz,PI,.85);
          J.vase(x-1.082,h,zz,.418,art);
          target('朝园长案',x-.873,zz-1.124,x,zz)
        }
        const vz=s<0?-B+1.253:B-1.463;
        K.halo(s*x,vz,H-.863,.381);
        // Pearwood jambs and inset copper lips anchor the activity to the window.
        for(const j of pairs){
          const u=s*x+j*1.774;
          solid(u,vz,.136,.791,0,H-.177,trim,walnut,'post');
          box(u,1.472,vz-s*.398,.039,1.378,.021,F.warm,lamp);
          box(u,.136,vz,.195,.265,.819,edge,bronze)
        }
        box(s*x,H-.489,vz,3.725,.131,1.136,F.wood,walnut);
        box(s*x,H-.566,vz-s*.368,3.312,.03,.039,F.warm,lamp);
        for(let i=0;i<6;i++)box(s*x+(i-2.5)*.566,H-.312,vz,.069,.245,.91,F.ash,walnut);
        flat(s*x,vz-s*.803,3.388,1.167,.012,soft,linen);
        for(const j of pairs)box(s*x+j*1.601,.017,vz-s*.803,.022,.009,1.113,edge,bronze);
        if(!full&&s<0&&B>8.252)roundTable(-x+.854,B-2.258,-1,f.mode);
        // Low, curved-back reading seats below the original timber canopy.
        if(full){
          const out=s*(A-4.183),z=-B+1.328;
          worktop(out,z,3.049,(f.mode+(s>0?1:3))%5);
          K.halo(out,z,H-.717,.369);
          const loungeX=s*((A-4.183+11.538)/2),roomWidth=Math.abs(out)-11.538;
          if(roomWidth>5.493){
            roundTable(loungeX,-1.897,s,f.mode);
          }
          if(roomWidth>5.393){
            const l=roomWidth>9?4.132:2.842;
            J.wall('x',2.513,loungeX-l/2,loungeX+l/2,null,0,'oak');
            const h=consoleRun(loungeX,2.009,l-.267,-1,.788);
            item('book',loungeX,h,2.009,PI,.851);
            for(const n of pairs)vessel(loungeX+n*(l*.339),h,2.001,.365+.06*n,n>0?art:paper);
            galleryPrint(loungeX,2.338,1.753,min(2.564,l-.325),f.mode+b.i);
            box(loungeX,2.607,2.212,l-.219,.07,.331,F.wood,walnut);
            box(loungeX,2.556,2.138,l-.274,.034,.092,F.warm,lamp);
            target('内廊展格',loungeX,.991,loungeX,2.39)
          }
        }else if(A>11.71){
          const u=s*(A-2.33);
          item('cart',u,.006,-.674,s*PI/2,.963);
          hit(u,-.674,.564,1.023,0,1.026,'cabinet');
          target('流动书车',u-s*1.027,-.117,u,-.674)
        }
      }
      for(const s of pairs){
        const x=s*(3.816+(f.mode%2)*.316);
        for(const j of pairs){
          const z=(s<0?-1.046:.932)+j*1.512;
          box(x-s*.142,1.673,z,.057,1.017,.107,ink,bronze);
          box(x-s*.178,1.673,z,.023,.895,.063,F.warm,lamp)
        }
      }
      K.plaque(f.title,b.record.code+'   /   '+f.level+'F',0,2.991,-B+1.697,1.548);
      flat(0,.305,3.126,2*B-4.013,.012,soft,linen);
      for(const n of pairs)box(1.489*n,.016,.305,.023,.007,2*B-4.087,edge,bronze)
    }
    function orchard(){
      const s=Math.sign(f.shadeX);
      for(const n of (A>23.4?[s,-s]:[s])){
        const x=(A-4.33)*n,z=.18;
        // A rain canopy with a stainless frame, slatted sunscreens and a
        // corner reading ledge. It is set in from the original planter line.
        for(const j of pairs)for(const t of pairs){
          solid(x+j*2.045,z+t*2.236,.136,.124,0,2.818,F.wood,walnut,'post');
          box(x+j*2.045,.176,z+t*2.236,.179,.352,.165,edge,bronze)
        }
        solid(x,z,4.445,4.814,2.786,2.935,paper,lime,'roof');
        for(let j=-6;j<=6;j++)box(x+j*.315,2.683,z,.084,.208,4.575,F.ash,walnut);
        for(const j of pairs)box(x,2.589,z+j*2.124,4.373,.043,.069,F.warm,lamp);
        solid(x,z-2.231,3.984,.115,0,2.659,art,walnut,'wall');
        for(let i=-7;i<=7;i++)box(x+i*.251,1.333,z-2.151,.037,2.664,.052,reed,walnut);
        box(x,.014,z,4.391,.026,4.705,F.ash,walnut);
        for(let i=-7;i<=7;i++)box(x+.281*i,.027,z,.007,.002,4.698,F.wood,walnut);
        const h=consoleRun(x,z-1.684,3.481,1,.862);
        item('pot',x+.357,h,z-1.687,0,1.115);
        item('book',x-.584,h,z-1.74,-.127,.918);
        J.vase(x+1.278,h,z-1.659,.397,paper);
        for(const i of pairs){
          item('barstool',x+i*.993,.027,z-.814,PI,.935);
          hit(x+i*.993,z-.814,.481,.466,0,.969,'seat')
        }
        item('telescope',x-1.154,.027,z+1.542,PI,1);
        hit(x-1.154,z+1.542,.517,.756,0,1.714,'fixture');
        target('檐下观景亭',x,z+.946,x,z-1.67);
        action(x,z+.946,1.109,'亭下留影',()=>Trips.snapshot(b.record.name+' · 观景亭'),0,-.169)
      }
    }
    // Opposite the existing print, a fitted wall for the arrival ritual. The
    // shallow cabinet is contained between the jamb and the utility return.
    function suiteEntry(){
      const s=(f.i+b.i)%2?1:-1,x=1.356*s,z=-1.164,d=.728;
      solid(x,z,.414,d,.006,.717,trim,walnut,'cabinet');
      box(x,.749,z,.453,.064,d+.039,paper,lime);
      for(const v of pairs){
        box(x-s*.217,.371,z+v*.171,.033,.552,.321,soft,walnut);
        box(x-s*.248,.467,z+v*.078,.038,.156,.024,edge,bronze)
      }
      const level=.781;
      if(f.mode===0){
        // Key dish, twin keys and an address plaque.
        disc(x,level+.017,z,.161,.034,art,lime,16);
        for(const j of pairs){
          disc(x,level+.047,z+j*.061,.029,.021,edge,bronze,10);
          box(x,level+.046,z+j*.101,.018,.019,.082,F.steel,bronze)
        }
      }else if(f.mode===1)J.vase(x,level,z,.336,jade);
      else if(f.mode===2){
        item('book',x,level,z,PI*.5,.853)
      }else if(f.mode===3){
        item('pot',x,level,z,PI*.5,.733)
      }else{
        for(let j=0;j<3;j++)box(x,level+.022+j*.044,z,.269,.043,.392,[ink,clay,paper][j],linen,0,[0,j*.087,0])
      }
      // Thin cove lights leave the continuous route from lift to terrace clear.
      for(let t of pairs)box(.931*t,.017,.692,.019,.008,2.241,edge,bronze)
    }
    function galleryRow(){
      const x=A-.284,z=2.814;
      box(x,1.836,z,.103,1.756,2.603,trim,walnut);
      box(x-.061,1.836,z,.024,1.59,2.476,paper,linen);
      const w=2.283;
      if(m){
        const art=R8.printOn(m.parent,artTile(b.i+f.i+2),ox+x-.078,oy+1.836,oz+z,w,w*.5,-PI/2,false);
        art.userData.homePrint=true
      }
      box(x-.146,2.778,z,.297,.078,2.672,F.wood,walnut);
      box(x-.214,2.722,z,.118,.037,2.383,F.warm,lamp);
      for(const sign of pairs){
        box(x-.057,1.841,z+1.39*sign,.103,1.813,.063,F.bronze,bronze)
      }
    }
    function arrivalGallery(){
      // The north-facing back of the lounge partition was bare in the original
      // landing view. A shallow picture rail leaves the concierge path clear.
      const C=A>=13.87?min(9.318,A-5.16):A-.294;
      const u=-(b.heritage?1:b.sign)*min(5.977,(C+1.719)*.5);
      const span=min(C-2.493,3.857);
      galleryPrint(u,-.955,1.756,span,f.mode+3);
      box(u,2.879,-1.023,span+.123,.07,.239,F.wood,walnut);
      box(u,2.839,-1.081,span-.063,.013,.062,F.warm,lamp);
      const d=span*.932;
      box(u,.797,-1.076,d,.069,.274,trim,walnut);
      for(const i of pairs)box(u+i*d*.399,.711,-.983,.042,.172,.141,edge,bronze);
      if(B>6.191&&B<8.982){
        const tx=u+(u>0?-1:1)*1.174,tz=-2.841;
        disc(tx,.035,tz,.267,.059,ink,bronze,18);
        disc(tx,.268,tz,.066,.463,edge,bronze,12);
        disc(tx,.517,tz,.409,.056,F.ash,walnut,24);
        hit(tx,tz,.818,.818,0,.62,'table');
        item('book',tx,.545,tz,.119,.847)
      }
    }
    if(f.type==='lobby')arrivalGallery();
    if(f.type==='suite')suiteEntry();
    if(f.type==='row'&&f.i)galleryRow();
    if(f.type==='podium')miniHall();
    if(f.type==='annex')courtyard();
    if(f.type==='sky')salon();
    if(f.type==='roof'&&A>=17.893&&!f.public.pool)orchard();
    mount()
  }

  function interiors(c){
    const {b,f,m,box,hit,flat,solid,action,sit}=c;
    const A=f.w*.5,B=f.d*.5,C=f.theme[0],K=kit(c);
    const H=f.h-.238;
    const lobby=f.type==='lobby',sky=f.type==='sky',wide=A>=11.7;
    if(f.type==='south'){
      // The south suite retains its existing thresholds, prints and seat IDs.
      K.way(1.739,-2.37);
      if(m){
        box(2.879,1.49,-2.258,.067,.364,.194,F.bronze,bronze);
        box(2.843,1.49,-2.258,.014,.242,.132,F.dark,bronze)
      }
      return
    }
    if(f.type==='historic'){
      K.way(1.65,1.43);
      solid(1.65,.75,1.41,.259,.011,1.19,F.wood,walnut,'post');
      if(m)K.plaque('住户电梯','RESIDENCES',1.65,1.01,.885,1.26);
      return
    }
    if(f.type==='roof'){
      K.lift();
      roofFit(c,K);banyanRooms1042(c,K);
      return
    }
    if(f.type==='podium'){
      K.lift();banyanRooms1042(c,K);return
    }
    if(f.type==='garden'||f.type==='annex'||f.type==='row')smallHomes(c,K);
    else floorPlan(c,K);
    if(lobby||sky||f.type==='annex'||f.type==='suite'||f.type==='row')banyanRooms1042(c,K);
    if(!m)return;
    // Recessed plaster soffits, a floating reveal and brushed trim at the sill.
    if(!sky){
      const areas=f.stair?[[-A+.24,f.stair-.924],[f.stair+.924,A-.232]]:[[-A+.287,A-.287]];
      for(const [a,b] of areas){
        if(b-a<.36)continue;
        const n=max(1,Math.ceil((b-a)/10.83));
        for(let i=0;i<n;i++){
          const width=(b-a)/n,x=a+width*(i+.5);
          box(x,H-.043,0,width-.314,.084,f.d-.967,F.paper,plaster);
          for(let s of [-1,1]){
            const edge=x+(width*.5-.156)*s;
            box(edge+s*.063,H-.073,0,.164,.027,f.d-1.021,F.paper,plaster);
            box(edge+s*.129,H-.055,0,.029,.051,f.d-1.022,F.paper,plaster);
            box(edge+s*.063,H-.047,0,.044,.024,f.d-1.257,F.warm,lamp);
            if(width>2.12)for(let z of [-B*.612,B*.652]){
              c.disc(x+width*.295*s,H-.098,z,.072,.024,F.dark,bronze,10);
              c.disc(x+width*.295*s,H-.113,z,.048,.018,F.warm,lamp,10)
            }
          }
        }
      }
    }
    if(lobby){
      for(let s of [-1,1]){
        const x=s*1.345;
        box(x,.013,0,.029,.017,f.d-.312,F.bronze,bronze);
        box(x+s*.091,.013,0,.013,.018,f.d-.312,F.bronze,bronze)
      }
      for(let j=-Math.floor(A/1.603);j<=Math.floor(A/1.603);j++)box(j*1.603,.009,0,.008,.011,f.d-.34,0x8e948f);
      for(let j=-Math.floor(B/1.603);j<=Math.floor(B/1.603);j++)box(0,.011,j*1.603,f.w-.27,.011,.008,0x8c9088)
    }
  }


  // Fit-out. Objects are made in the same pass that defines their footprints,
  // so a sofa can never stop blocking the player when detail is culled.
  const prints=new Map();
  function artTile(seed){
    const k=seed%6;
    if(prints.has(k))return prints.get(k);
    const t=R8.canvasTexture(624,312,(p,W,H)=>{
      const pick=(c,a=1)=>'rgba('+[(c>>16)&255,(c>>8)&255,c&255,a].join(',')+')';
      const [c,d,e,l]=tones[k],g=p.createLinearGradient(0,0,0,H);
      g.addColorStop(0,pick(d));g.addColorStop(.6,pick(l));g.addColorStop(1,pick(e));
      p.fillStyle=g;p.fillRect(0,0,W,H);
      if(k%3===0){
        p.fillStyle=pick(l);p.fillRect(0,0,W,H);
        for(let i=0;i<7;i++){
          const q=i*2.394,x=67+86*i,y=230+48*cos(q);
          p.save();p.translate(x,y);p.rotate(.695*sin(i*2.59+.46));
          const length=142+71*hash(i,k);
          for(let j=0;j<10;j++){
            const y=-length*j/10;
            for(let s of [-1,1]){
              p.fillStyle=pick([c,e,d,0x58746c][(i+j)%4],.85);
              p.beginPath();p.moveTo(0,y);p.bezierCurveTo(s*26,y-30,s*55,y-14,s*69,y-39);
              p.quadraticCurveTo(s*48,y-4,0,y+1);p.fill()
            }
          }
          p.strokeStyle='#ac8c56';p.lineWidth=2;p.beginPath();p.moveTo(0,52);p.lineTo(0,-length);p.stroke();p.restore()
        }
        return
      }
      if(k%3===1){
        p.fillStyle=pick(c);p.fillRect(0,0,W,H);
        for(let i=0;i<38;i++){
          p.lineWidth=i%5===0?2.73:1.13;p.strokeStyle=pick([e,d,l,0xc8ac77][i%4],.88);
          p.beginPath();
          for(let x=-4;x<=W+4;x+=3){
            const y=47+i*5.281+33*sin(x*.012+i*.069)+21*cos(x*.021+i*.057);
            if(x===-4)p.moveTo(x,y);else p.lineTo(x,y)
          }
          p.stroke()
        }
        p.beginPath();p.arc(W*.746,71,35,0,PI*2);p.fillStyle='#f6dec1';p.fill();
        return
      }
      p.fillStyle='#fdf7e3';p.beginPath();p.arc(k%2?184:456,105,43,0,PI*2);p.fill();
      for(let j=0;j<5;j++){
        p.beginPath();p.moveTo(0,H);
        for(let x=0;x<=W;x+=3){
          const h=H*.44+27*j+34*sin(.012*x+1.233*(j+k))+12*sin(x*.035+j*.716)+7*hash(x,j+k);
          p.lineTo(x,h)
        }
        p.lineTo(W,H);p.fillStyle=pick([e,d,c,0x475f5d,0x364748][j],.55+.097*j);p.fill();
      }
      p.fillStyle=pick(l,.57);
      for(let i=0;i<182;i++){
        const x=(k%2?184:456)+(hash(k,i)-.5)*181;
        p.fillRect(x,232+hash(i,13)*78,4+11*hash(i,k+2),.47+hash(i+1,k))
      }
      for(let j=0;j<8;j++){
        const x=82+j*61,y=82+27*sin(k+j);
        p.strokeStyle=pick(c,.83);p.lineWidth=.98;p.beginPath();p.moveTo(x,y);p.lineTo(x+5,y+1.8);p.lineTo(x+11,y-.74);p.stroke()
      }
    },'山水石版 · '+k);
    prints.set(k,t);return t
  }
  function plateTexture(name,sub){
    const t=R8.canvasTexture(384,112,(p,w,h)=>{
      p.fillStyle='#344543';p.fillRect(0,0,w,h);
      p.fillStyle='#c9b892';p.fillRect(15,12,3,88);
      p.fillStyle='#f7f3e7';p.font='500 46px "PingFang SC", sans-serif';p.fillText(name,36,55,323);
      p.fillStyle='#dcccb0';p.font='18px Georgia, "PingFang SC", sans-serif';p.fillText(sub,37,90,320)
    },name);
    return t
  }
  // One reusable, smooth sewn cushion. The two woven faces meet at a
  // pinched flange. Shallow creases emerge from the corners, away from the
  // centre of the filling. The suite batch bakes the resident's turn/scale.
  function cushionPattern(){
    const pos=[],tri=[],nx=10,ny=8;
    for(const side of [-1,1]){
      const start=pos.length/3;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const u=sin(PI*(i/nx-.5)),v=sin(PI*(j/ny-.5));
        const a=1-u*u,b=1-v*v,seam=(a*b)**.368;
        const gather=(.051*sin(19*u+v*3)+.024*cos(33*u+v*2))*v**6+.062*cos(16*v-u)*u**6;
        const puff=seam*(.491+gather-.033*u*v);
        pos.push(u*(.5-.046*b)+.014*v*v*u*v,v*(.5-.033*a)+.012*u*v,side*puff+.011*sin(v*8+u*3)*a);
        if(i===nx||j===ny)continue;
        const k=start+j*(nx+1)+i,r=k+nx+1;
        if(side>0)tri.push(k,k+1,r,r,k+1,r+1);
        else tri.push(k,r,k+1,r,r+1,k+1)
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(tri);
    g.computeVertexNormals();return g
  }
  const cushionMesh=cushionPattern();
  function kit(c){
    const {b,f,m,box,solid,hit,pole,disc,dot,action,sit,face,ox,oy,oz}=c;
    const [accent,soft,trim,pale]=f.theme,A=f.w*.5,B=f.d*.5,H=f.h-.235;
    const taste=hash(b.i*9+7,f.i*11+4),hand=taste>.5?1:-1;
    function cushion(x,y,z,w,h,d,color,rot){
      m.primitive(cushionMesh,x+ox,y+oy,z+oz,w,h,d,color,linen,rot)
    }
    function plaque(title,sub,x,y,z,w,a=0){
      if(!m)return;
      const h=w*112/384;
      const t=plateTexture(title,sub);
      const card=R8.printOn(m.parent,t,ox+x,oy+y,oz+z,w,h,a);
      card.userData.homePlate=true
    }
    function wallArt(x,z,w,h,freestanding=false){
      if(freestanding)solid(x,z-.139,w+.276,.244,0,H-.073,F.wood,walnut);
      if(!m)return;
      const y=min(1.826,H-h/2-.369);
      box(x,y,z,w+.155,h+.159,.083,F.wood,walnut);
      box(x,y,z+.046,w+.078,h+.083,.026,F.bronze,bronze);
      const art=R8.printOn(m.parent,artTile(b.i+f.i),ox+x,oy+y,oz+z+.064,w,h,0,false);
      art.userData.homePrint=true
    }
    function light(x,y,z){
      if(!m)return;
      disc(x,y+.041,z,.185,.063,F.bronze,bronze);
      disc(x,y+.165,z,.064,.216,F.wood,walnut);
      dot(x,y+.276,z,.15,.152,.15,F.warm,lamp);
      disc(x,y+.31,z,.169,.061,pale,linen,14)
    }
    function halo(x,z,y,r=.493){
      if(!m||y>H-.18)return;
      const high=H-.073,h=max(.062,high-y);
      disc(x,high-.022,z,.158,.096,F.dark,bronze,16);
      disc(x,y+h*.5,z,.009,h,F.dark,bronze,6);
      // A turned linen shade with a rolled rim and recessed opal lens.
      const n=28;
      const vertex=(i,w,v)=>[x+r*w*cos(i*TAU/n),y+r*v,z+r*w*sin(i*TAU/n)];
      for(let i=0;i<n;i++){
        for(let [u,v,j,k] of [[.089,.251,.582,.188],[.582,.188,.953,.046],[.953,.046,1,-.102],[1,-.102,.931,-.184]]){
          face(vertex(i,u,v),vertex(i+1,u,v),vertex(i+1,j,k),vertex(i,j,k),F.linen,linen)
        }
      }
      disc(x,y-.107*r,z,r*.927,.023,F.warm,lamp,28);
      disc(x,y+.247*r,z,.057,.046,F.bronze,bronze,16)
    }
    function pot(x,z,h,fan=false){
      const R=h*(fan?.168:.153);
      hit(x,z,R*2,R*2,0,2*R+.036,'planter');
      if(fan||f.type==='lobby'||f.type==='roof'){
        if(!m){
          const pt=point(f,x,z,.013);
          nursery.boxPlant((f.i+b.i)%3===1?'palm':'fig',pt.x,pt.y,pt.z,h*.79,TAU*hash(b.i,f.i),1.009,'#e4f3d6',true,40)
        }
        return
      }
      if(!m)return;
      disc(x,.98*R,z,R,R*1.94,pale,lime,17);
      disc(x,1.931*R,z,R*1.017,.059,F.ash,walnut,16);
      disc(x,1.953*R+.021,z,.94*R,.027,0x493f30,plain,15);
      const n=fan?21:14;
      for(let j=0;j<n;j++){
        const k=hash(j,b.i+f.i),a=j*2.399+.01*x,u=cos(a),v=sin(a);
        const op=.42+.42*k,stop=h*(.581+.387*(1-k)),r=R*(.28+.68*k);
        const root=[x+u*r,stop,z+v*r],leaf=(t,l)=>{
          const len=h*op*.441*t,wide=(.002+sin(t*PI))*l*h*(fan?.046:.043);
          return [root[0]+u*len-v*wide,root[1]+h*.127*t+h*.071*sin(PI*t)+.18*abs(wide),root[2]+v*len+u*wide]
        };
        pole([x,R*1.42,z],root,.007,0x425942,plain,3);
        for(let i=0;i<4;i++)for(let d of [-1,1]){
          face(leaf(i/4,d),leaf(i/4,0),leaf((i+1)/4,0),leaf((i+1)/4,d),[0x486b55,0x799063,0x628566,0x53765b][(j+d+5)%4])
        }
      }
    }
    function blind(left,right,z,w){
      if(!m){if(f.collect&&f.profiles104)(f.curtains104??=[]).push([left,right,z,w]);return}
      for(let s of [-1,1]){
        const x=s<0?left:right,h=H-.097;
        const vertex=(u,v)=>{
          const k=37*u+sin(2.7*v+u)*.39;
          return [x+s*-1*(w*u+.033*v*sin(8*u)),h*(1-v)+.049+.019*v*cos(k),z+.084*cos(k)+.023*sin(k*2.06+v*3)-v*v*.073]
        };
        for(let j=0;j<27;j++)for(let i=0;i<4;i++){
          const a=j/27,t=(j+1)/27;
          face(vertex(a,i/4),vertex(t,i/4),vertex(t,(i+1)/4),vertex(a,(i+1)/4),j%7===0?0xddd8ce:F.linen,linen)
        }
        box(x-s*w*.52,h+.062,z,1.232*w,.058,.114,F.bronze,bronze)
      }
    }
    function screen(x,z,d){
      hit(x,z,.111,d,0,H,'wall');
      if(!m)return;
      const n=Math.round(d/.182);
      for(let j=0;j<n;j++)box(x,H/2,z+d*((j+.5)/n-.5),.121,H,.066,F.wood,walnut,0,[0,.14,0]);
      box(x,.081,z,.182,.162,d,F.wood,walnut);
      box(x,H-.095,z,.192,.19,d,F.wood,walnut)
    }
    function rug(x,z,w,d){
      if(!m)return;
      // Five millimetres of weave above the finished floor. A woven
      // selvedge lies on the textile, with loose threads only at the ends.
      const base=f.type==='roof'?.032:.0066,Y=base+.0058;
      const tone=f.mode%2?soft:0xd3cdc3;
      box(x,base+.0025,z,w,.005,d,tone,linen);
      for(const i of [-1,1]){
        const side=z+i*d*.5;
        for(let j=0;j<2;j++)c.flat(x,side-i*(.087+j*.047),w-.036,j?.008:.021,Y,j?F.linen:trim,linen);
        for(let j=0;j<36;j++){
          const u=x+w*((j+.33)/36-.5),len=.043+.031*hash(j+7,f.i+41);
          face([u,Y,side],[u+.018,Y,side],[u+.031,base+.001,side+i*len],[u+.009,base+.001,side+i*(len+.012)],pale,linen)
        }
      }
    }
    // The duvet surface curves over both edges and the foot. A finer stripe
    // across the folded runner follows the cloth instead of floating above it.
    function bed(x,z){
      const R=1.224;
      solid(x,z,2*R,2.536,0,.444,F.wood,walnut,'seat',.064);
      hit(x,z,2.47,2.552,.444,.756,'seat');
      solid(x,z-1.422,3.911,.159,0,2.708,trim,walnut,'wall');
      for(let s of [-1,1]){
        const u=x+s*1.612;
        solid(u,z-.978,.704,.651,.056,.632,F.ash,walnut,'cabinet',.027);
        light(u-.061*s,.645,z-1.091)
      }
      sit(x+.207,z+1.911,[x,1.138,z-.898],'躺下 · 双人软榻',PI,{portrait:[x+2.052,2.054,z+1.953],lying:true,pitch:.124});
      if(!m)return;
      rug(x,z+.397,4.377,3.62);
      box(x,.224,z+1.271,2.287,.033,.029,F.warm,lamp);
      box(x,.521,z,2.417,.301,2.493,pale,linen,.134);
      // Upholstered wall pad with a recessed reading light, a single
      // bedside book and a cloth bookmark under its cover.
      box(x,1.897,z-1.329,3.736,1.449,.043,0xc9b9a5,walnut);
      box(x,1.445,z-1.232,3.476,.079,.129,0xc7b299,walnut);
      box(x,1.409,z-1.246,3.341,.032,.028,F.warm,lamp);
      box(x,.963,z-1.272,2.699,.884,.131,soft,linen,.059);
      for(let s of [-1,1]){
        const u=x+s*(.568+.036*taste),pull=s===hand;
        cushion(u,.951,z-.982,1.118,.647,.282,F.paper,[-.284,s*.053,.044*s]);
        cushion(u-.024,.891,z-(pull?.659:.733),.916,.418,.266,soft,[-.434-.089*taste,.078*s,pull?.075:-.131]);
        box(x+s*1.612,.624,z-.978,.717,.042,.659,pale,lime,.014)
      }
      const bx=x+hand*1.741,bz=z-.798,angle=[0,.113*hand,0];
      box(bx,.668,bz,.227,.043,.184,0xece5d8,plain,0,angle);
      for(let side of [-1,1])box(bx,.668+side*.023,bz,.235,.005,.19,accent,linen,0,angle);
      box(bx+.049,.671,bz+.098,.017,.002,.051,0xa88255,linen,0,angle);
      const at=(t,r,s)=>{
        const k=max(0,(abs(t)-.85)/.15),edge=max(0,(r-.872)/.128),fold=.013*sin(t*17+4*r)+.008*cos(t*35-13*r);
        const x1=(t*.988+.26*clamp(t*1.46,-1,1))+.034*edge*sin(17*t);
        return [x+x1,.788-.373*k**1.58-.368*edge**1.62+.298*k*edge+fold+abs(t)*.014*sin(t*23+6*r)+s,
                z-.791+2.025*min(1,r/.926)+.091*edge+.027*k*sin(18*r)]
      };
      for(let j=0;j<22;j++){
        const a=j/11-1,d=(j+1)/11-1;
        const stripe=(u,v,c,y)=>face(at(a,u,y),at(d,u,y),at(d,v,y),at(a,v,y),c,linen);
        for(let i=0;i<12;i++)stripe(i/12,(i+1)/12,F.linen,0);
        for(let i=0;i<5;i++)stripe(.53+i*.051,.53+(i+1)*.051,i===0?soft:accent,.008);
        stripe(.136,.188,pale,.018)
      }
      cushion(x+hand*(.348+.236*taste),.945,z-.434,.592,.359,.252,accent,[-.321,hand*.187,-.113*hand]);
      for(let j=0;j<22;j++){
        const a=j/11-1,d=(j+1)/11-1;
        for(let v of [.551,.731])face(at(a,v,.012),at(d,v,.012),at(d,v+.006,.012),at(a,v+.006,.012),pale,linen)
      }
      for(let i=-1;i<=1;i+=2)for(let j=0;j<19;j++){
        const a=at(i,.539+j*.012,.011);
        const k=i*.038;
        face(a,[a[0],a[1],a[2]+.017],[a[0]+k,a[1]-.079,a[2]+.023],[a[0]+k,a[1]-.082,a[2]],F.linen,linen)
      }
      wallArt(x,z-1.271,2.087,.719)
    }
    function books(x,y,z,n=8){
      if(!m)return;
      for(let i=0;i<n;i++){
        const t=hash(i+43+17*f.i,b.i+Math.round(11*y+z)),h=.205+.137*t,u=x+i*.082;
        const v=z+.019*(t-.5);
        box(u,y+h/2,v,.063+.015*t,h,.199,[accent,trim,soft,F.paper,F.wood][(i+b.i+f.i)%5],linen);
        box(u,y+h*(t>.5?.72:.263),v+.101,.042,.012,.005,pale)
      }
    }
    function shelves(x,z,w,wall){
      solid(x,z,w,.464,0,2.621,F.wood,walnut,'cabinet');
      if(!m)return;
      for(let s of [-1,1])box(x+s*(w*.5-.06),1.283,z+.285,.124,2.61,.213,trim,walnut);
      box(x,1.665,z+.239,w-.137,1.697,.043,F.dark,walnut);
      const n=Math.ceil(w/1.437);
      for(let i=0;i<4;i++){
        const y=.804+i*.445;
        box(x,y,z+.325,w,.051,.322,F.ash,walnut);
        for(let j=0;j<n;j++){
          const u=x+w*((j+.5)/n-.5);
          if((i+j)%3!==0)books(u-.293,y+.032,z+.381,5+(i+j)%4);
          else{
            disc(u,y+.138,z+.357,.125,.208,pale,lime,13);
            disc(u,y+.279,z+.358,.076,.085,soft,bronze,13)
          }
        }
      }
      for(let i=0;i<n;i++){
        const u=x+w*((i+.5)/n-.5);
        box(u,.389,z+.254,w/n-.022,.735,.052,i%3?F.ash:trim,walnut);
        box(u+.357,.533,z+.298,.022,.218,.027,F.bronze,bronze)
      }
      box(x,2.593,z+.356,w-.12,.053,.248,F.wood,walnut);
      box(x,2.553,z+.418,w-.19,.027,.042,F.warm,lamp)
    }
    function tea(x,y,z){
      if(!m)return;
      morningTray(c,x+.019*hand,y-.029,z+.057*(taste-.5))
    }
    function sofa(x,z,direction,compact=false){
      const w=compact?2.754:3.431,k=direction,D=z+.07*k;
      hit(x,z,w,1.002,0,1.066,'seat');
      solid(x,D+1.418*k,1.35,.764,.104,.449,F.wood,walnut,'table',.078);
      sit(x+w/2+.572,D+.612*k,[x,1.293,z+.134*k],'坐下 · '+(compact?'庭院长椅':'窗边沙发'),k>0?PI:0,
        {portrait:[x-1.581,1.613,z+2.876*k],rise:.113,r:1.784});
      if(!m)return;
      rug(x,D+.839*k,w+.783,3.02);
      box(x,.233,z,w,.32,1.003,trim,walnut,.093);
      box(x,.681,z-.383*k,w,.824,.224,soft,linen,.102);
      for(let i of [-1,0,1]){
        const u=x+i*(w-.424)/3;
        box(u,.422,z+.08*k,(w-.456)/3,.216,.784,pale,linen,.094);
        box(u,.774,z-.246*k,(w-.426)/3,.547,.262,pale,linen,.118,[.161*k,.032*i,.012*i]);
        if(i){
          box(x+i*(w*.5-.104),.529,z,.209,.62,.987,soft,linen,.093);
          const pull=i===hand;
          cushion(u+i*(pull?.201:.157),pull?.724:.742,z+(pull?.044:-.056)*k,pull?.571:.478,pull?.423:.482,.269,i>0?accent:trim,
            [(.234+.136*taste)*k,-(.191+.139*taste)*i*k,(pull?.191:.074)*i])
        }
      }
      box(x,.443,D+1.418*k,1.411,.056,.817,pale,lime,.021);
      tea(x,.473,D+1.418*k);
      petitsFours(c,x+.418,.476,D+1.472*k);
      blankets(c,x-(compact?.71:.861)+taste*.049,z,k);
      const u=x-.473,v=D+1.447*k,turn=[0,.128*hand,0];
      box(u,.493,v,.317,.037,.214,0xece7db,plain,0,turn);
      box(u,.516,v,.328,.009,.229,accent,linen,0,turn);
      box(u,.521,v-.021,.139,.003,.024,pale,linen,0,turn);
      if(f.type!=='roof'&&f.type!=='sky')halo(x,D+1.361*k,2.143,.438)
    }

    function table(x,z,small=false){
      const r=small?.559:.789;
      hit(x,z,1.71*r,1.71*r,0,.793,'table');
      disc(x,.385,z,r*.347,.729,F.wood,walnut,16);
      disc(x,.722,z,r,.087,F.ash,walnut,24);
      disc(x,.772,z,r-.013,.021,pale,lime,24);
      for(let s of [-1,1]){
        const u=x+s*(r+.326);
        hit(u,z,.566,.616,0,.914,'seat');
        box(u,.46,z,.599,.158,.633,soft,linen,.078);
        box(u+s*.27,.697,z,.118,.601,.637,accent,linen,.057);
        for(let i of [-1,1])for(let j of [-1,1])box(u+i*.228,.198,z+j*.218,.053,.396,.061,F.wood,walnut);
        if(m&&!small){
          disc(x+s*.499,.812,z,.172,.045,F.linen,lime,16);
          disc(x+s*.499,.839,z,.108,.011,trim,plain,16);
          for(let d of [-1,1])box(x+s*.456,.799,z+.212*d,.263,.019,.018,F.bronze,bronze)
        }
      }
      tea(x,.787,z);
      if(f.type!=='sky'&&f.type!=='roof')halo(x,z,2.28,.409);
      else if(f.type==='roof'&&m){
        const t=x+(x>0?.477:-.477);
        pole([t,.763,z],[t,2.891,z],.033,F.wood,walnut,9);
        for(let j=0;j<16;j++){
          const pt=(k,r,y)=>[t+r*cos(k*PI/8),y,z+r*sin(k*PI/8)];
          face(pt(j,.036,2.882),pt(j,1.486,2.358),pt(j+1,1.486,2.358),pt(j+1,.036,2.882),j%4?F.linen:f.theme[1],linen);
          pole(pt(j,.036,2.86),pt(j,1.477,2.333),.011,F.bronze,bronze,5);
          face(pt(j,1.486,2.357),pt(j,1.486,2.27),pt(j+1,1.486,2.27),pt(j+1,1.486,2.357),f.theme[1],linen)
        }
        disc(t,2.919,z,.067,.119,F.wood,walnut)
      }
      action(x,z-1.318,1.397,'准备早餐',()=>Life9.open('service','breakfast'))
    }
    function desk(x,z,art){
      hit(x,z,2.74,.882,0,.878,'table');
      hit(x+.197,z+.884,.638,.622,0,1.012,'seat');
      action(x-.854,z+.919,1.371,'写一张明信片',()=>Life9.service('post'));
      if(!m)return;
      box(x,.791,z,2.718,.087,.871,F.ash,walnut,.028);
      for(let i of [-1,1])box(x+i*1.173,.379,z,.102,.759,.756,F.wood,walnut);
      box(x+.197,.419,z+.884,.672,.119,.639,soft,linen,.058);
      box(x+.197,.767,z+1.18,.644,.541,.136,accent,linen,.067);
      disc(x+.197,.207,z+.884,.152,.413,F.bronze,bronze,10);
      light(x-1.008,.836,z-.126);
      books(x+.661,.839,z-.141,6);
      box(x+.031,.857,z+.141,.588,.043,.376,pale,linen,0,[0,.26,0]);
      box(x+.184,.886,z+.201,.019,.018,.236,F.dark,bronze,0,[0,-.638,0]);
      if(art)wallArt(x,z-.439,1.622,.842,true)
    }
    function kitchen(x,z){
      const w=4.123;
      solid(x,z,w,.941,0,.925,F.wood,walnut,'cabinet');
      hit(x,z-.132,w,.718,1.909,2.771,'cabinet');
      action(x-.473,z+1.186,1.518,'泡一杯咖啡',()=>Life9.open('service','cafe'));
      if(!m)return;
      box(x,.937,z,w+.099,.076,1.044,pale,lime,.024);
      box(x,1.641,z-.48,w+.109,1.526,.167,soft,plaster);
      box(x,2.31,z-.13,w,.896,.713,F.wood,walnut);
      for(let i=-3;i<=3;i++){
        const u=x+i*.578;
        box(u,.479,z+.474,.551,.803,.05,i===-1?F.dark:F.ash,walnut);
        box(u,.768,z+.512,.258,.018,.032,F.bronze,bronze);
        box(u,2.336,z+.236,.557,.827,.045,soft,plaster)
      }
      box(x,1.833,z+.172,w-.119,.046,.088,F.warm,lamp);
      box(x-.729,.979,z,1.116,.023,.682,F.night,bronze,.01);
      for(let s of [-1,1]){
        disc(x-.738+s*.265,.997,z,.203,.011,F.grey,bronze,15);
        disc(x-.738+s*.265,1.004,z,.188,.009,F.steel,bronze,15)
      }
      disc(x-.998,1.109,z,.164,.207,accent,bronze,15);
      disc(x-.998,1.223,z,.177,.028,F.stone,bronze,15);
      box(x+1.107,.981,z,.927,.023,.586,F.steel,bronze);
      box(x+1.107,1.001,z,.849,.017,.504,F.dark,bronze);
      pole([x+1.113,1.004,z-.317],[x+1.113,1.375,z-.317],.019,F.bronze,bronze);
      pole([x+1.113,1.375,z-.328],[x+1.113,1.375,z+.062],.019,F.bronze,bronze);
      for(let i=0;i<4;i++)disc(x-.164+i*.131,1.081,z-.167,.051,.214+i*.027,i%2?pale:accent,plain,9)
    }
    function spa(x,z,w){
      const left=x-w*.257,right=x+w*.235;
      soakingTub(c,left,z-.465,w,pale);
      solid(right,z-1.118,w*.377,.748,.243,.918,F.wood,walnut,'cabinet',.038);
      solid(x,z-1.641,w,.166,0,H,F.mist,plaster);
      box(right,.924,z-1.118,w*.386,.094,.777,pale,lime,.044);
      disc(right,1.048,z-1.066,.304,.174,F.grey,lime,16);
      box(right,1.924,z-1.541,w*.259,1.324,.081,F.bronze,bronze);
      box(right,1.924,z-1.48,w*.236,1.24,.036,0xa2b1b0,mirrorPane);
      pole([right,1.038,z-1.396],[right,1.331,z-1.396],.023,F.bronze,bronze);
      pole([right,1.331,z-1.396],[right,1.331,z-1.109],.019,F.bronze,bronze);
      for(let j=0;j<3;j++){
        disc(right-.401-.114*j,1.082,z-1.113,.036,.234-j*.025,[F.ash,F.steel,F.grey][j],lime,10);
        disc(right-.401-.114*j,1.209-j*.013,z-1.113,.018,.041,F.bronze,bronze,8)
      }
      for(let i=0;i<3;i++)box(right+.57,1.009+.117*i,z-1.116,.279,.114,.476,pale,linen,.048);
      for(let i of [-1,1])box(right+w*.121*i,1.912,z-1.433,.026,1.103,.035,F.warm,lamp);


      action(left,z+.859,1.52,'使用淋浴',()=>Life9.service('shower'));
      if(w>5.37){
        solid(right,z+1.317,w*.416,.142,0,2.87,0xa4bcba,shadedGlass,'glass');
        box(right,2.865,z+1.32,w*.421,.06,.096,F.bronze,bronze)
      }
    }
    function reception(x,z,s){
      const w=min(A*.583,5.584);
      solid(x,z,w,1.147,0,1.02,F.wood,walnut,'cabinet',.117);
      box(x,1.044,z,w+.111,.102,1.249,pale,lime,.042);
      box(x,.167,z+.576,w-.31,.043,.042,F.warm,lamp);
      action(x,z+1.428,1.87,'礼宾台 · 寄存行李',()=>Life9.service('luggage'));
      if(!m)return;
      for(let i=1,n=Math.floor(w/.127);i<n;i++){
        const u=x+w*(i/n-.5);
        box(u,.566,z+.591,.058,.764,.044,F.ash,walnut)
      }
      const u=x-s*.537;
      box(u,1.13,z,.417,.059,.282,F.dark,bronze);
      box(u,1.233,z,.068,.193,.063,F.steel,bronze);
      box(u,1.436,z,.58,.36,.071,F.dark,bronze,0,[-.127,0,0]);
      box(u,1.439,z+.036,.513,.316,.023,accent,plain,0,[-.127,0,0]);
      light(x+s*(w*.5-.39),1.096,z+.038);
      tea(x+s*.297,1.099,z+.105);
      for(let i of [-1,0,1])halo(x+i*w*.315,z,2.367+i*.148,i?.253:.349)
    }
    function view(x,z){
      action(x,z,1.494,'观景 · 调整时间',()=>IslandClock.menu(),PI)
    }
    function balcony(x,z){
      const s=Math.sign(x);
      hit(x,z,1.922,.644,0,.83,'seat');
      box(x,.234,z,1.911,.43,.639,F.ash,walnut,.052);
      box(x,.469,z+.024,1.896,.141,.575,pale,linen,.065);
      box(x,.681,z-.239,1.944,.521,.153,accent,linen,.072);
      sit(x-s*1.47,z,[x,1.273,z+.062],'阳台看海',PI,{portrait:[x-s*1.87,1.435,z+.526],r:1.228})
    }
    function way(x,z){
      const land=point(f,x,z,0,PI);
      Object.assign(f.public,land);f.landing=land;
      action(x,z,1.932,'电梯 · '+b.record.name+' '+f.level+' 层',()=>selectFloor(b,f),0,1.01)
    }
    function lift(){
      const rear=-B,k=f.type==='podium'?.813:1.491;
      const z=rear+k,w=f.type==='podium'?3.454:4.163;
      const height=f.type==='roof'?3.377:H;
      solid(0,rear+k*.5,w,k,0,height,F.mist,lime,'shaft');
      const level=f.level;
      way(0,z+1.29);
      if(!m)return;
      if(f.type==='sky')gardenLift104((x,y,v,w,h,d,c)=>box(x,y,rear+v-.035,w,h,d,c,c===F.warm?lamp:walnut),height);
      box(0,1.344,z+.021,2.357,2.698,.128,F.dark,bronze);
      for(let i of [-1,1]){
        box(i*.522,1.279,z+.119,1.023,2.556,.072,trim,bronze);
        box(i*.066,1.294,z+.157,.014,2.406,.018,F.bronze,bronze);
        box(i*1.149,1.37,z+.104,.054,2.747,.084,F.bronze,bronze);
        box(i*1.321,1.49,z+.047,.039,1.932,.034,F.warm,lamp)
      }
      box(1.476,1.319,z+.094,.142,.421,.087,F.dark,bronze);
      box(1.476,1.303,z+.141,.044,.058,.025,F.warm,lamp);
      plaque(f.type==='roof'?'天台':fmt(level)+' 层',b.record.code+'    /    LIFT',0,2.892,z+.103,1.224);
      if(f.type!=='roof')box(0,2.662,z+.159,2.081,.034,.034,F.warm,lamp)
    }
    return {pot,screen,sofa,bed,tea,table,desk,reception,balcony,lift,way,view,halo,blind,shelves,kitchen,spa,wallArt,plaque}
  }


  function makeDoor(h){
    const f=h.levels[0],w=f.open,threshold=point(f,f.e,f.d*.5);
    const step=f.type==='podium'?1.393:h.type==='side'?1.157:1.94;
    const foot=point(f,f.e,f.d*.5+step);
    // A single shared motion moves the two Low-E leaves AND their two
    // collision rectangles. Both resident avatars can trigger the approach.
    const gate={f,w,pt:threshold,c:0,open:0,hold:0,slides:[],links:null};
    h.door=gate;
    Object.assign(h.record,foot,{door:threshold,height:h.levels.at(-1).y});
    if(!h.south){
      for(let s of [-1,1]){
        // Index the full swept area once. All subsequent motion stays inside it.
        const r=addRect(walls,threshold.x,threshold.z,4.12*w,.119,h.angle/rad,threshold.y,threshold.y+2.79,'hoodDoor');
        r.w=w*.498;
        gate.slides.push({r,s})
      }
      doors.push(gate);slide(gate,0)
    }
    const t=point(f,f.e,f.d*.5+.944);
    pendingActions.push(()=>R8.action(t.x,t.y,t.z,1.816,h.record.code+' · '+h.record.name+' 导览',
      ()=>directory(h.record.id),()=>abs(P.y-t.y)<.534,.037))
  }
  function slide(d,p){
    d.open=p;
    const h=d.f.b,t=d.pt;
    for(let {r,s} of d.slides){
      const offset=s*d.w*(.5+.996*p);
      r.x=t.x+h.cc*offset;r.z=t.z-h.ss*offset
    }
    if(d.links)for(let [g,s] of d.links)g.position.x=d.f.e+s*d.w*(.5+.996*p)
  }
  function approach(dt,instant=false){
    for(const d of doors){
      const t=d.pt;
      const approaching=k=>k&&abs(k.y-t.y)<1.018&&abs(k.x-t.x)<5.34&&abs(k.z-t.z)<5.34&&
       (k.x-t.x)**2+(k.z-t.z)**2<25;
      const wanted=approaching(P)||approaching(state.peer);
      if(wanted)d.hold=.367;else d.hold=max(0,d.hold-dt);
      const target=d.hold>0?1:0;
      if(d.open!==target){
        const delta=dt*(target?4.44:1.656);
        slide(d,instant?target:d.open+clamp(target-d.open,-delta,delta))
      }
    }
  }
  function doorway(h,g){
    const d=h.door,f=d.f,z=f.d/2,w=d.w;
    const a=frameFor(f,model(g)),K=kit(a);
    const H=min(f.h-.514,2.79),side=h.type==='side';
    if(!h.south){
      const plaqueX=f.e+(f.e>0?-1:1)*(w+.863);
      const label=h.record.name;
      const width=side?1.094:1.396;
      if(abs(plaqueX)+width*.51<f.w/2){
        a.box(plaqueX,1.602,z+.31,width+.084,.465,.081,F.bronze,bronze,.019);
        K.plaque(label,h.record.code+'   /   '+zones[h.zone][2],plaqueX,1.602,z+.355,width)
      }else{
        K.plaque(label,h.record.code+'   /   '+zones[h.zone][2],f.e,2.991,z+.226,1.142)
      }
      d.links=[];
      for(let sign of [-1,1]){
        const part=group('入户移门',g,0,f.y,z-.039);
        const m=model(part,false);
        m.panel(0,H*.5,0,w-.058,H-.077,.031,0xb3c7ce,outerGlass(h));
        const mat=side?walnut:bronze;
        for(let k of [-1,1]){
          m.panel((w/2-.024)*k,H*.5,0,.048,H,.073,F.steel,mat);
          m.panel(0,H*.5+k*(H-.073)*.5,0,w,.073,.069,F.steel,mat)
        }
        m.panel(-sign*(w*.5-.124),1.234,.076,.029,.579,.043,F.bronze,bronze);
        m.panel(0,1.034,.023,w-.088,.017,.014,F.stone);
        if(side||h.type==='court'||h.type==='row'){
          m.panel(0,.157,0,w-.073,.239,.079,F.wood,walnut);
          for(let j=0;j<4;j++)m.panel((w*.5-.091-j*.079)*sign,H*.5,.061,.038,H,.068,F.wood,walnut)
        }
        m.end();d.links.push([part,sign])
      }
      slide(d,d.open)
    }else K.plaque('住户电梯','UPPER   /   02 – 05',1.89,1.724,8.086,1.049);
    a.m.end()
  }
  function interiorLight(f,g){
    // Bake each room's contact shadows only while it is resident in the
    // small detail pool. No additional shadow-casting lights or render target.
    const W=120,L=80,field=new Uint8Array(W*L*4),u=W/f.w,v=L/f.d;
    for(let [x,z,w,d] of f.areas){
      const x0=max(0,Math.floor((x-w/2-.75)*u+W/2)),x1=min(W,Math.ceil((x+w/2+.75)*u+W/2));
      const z0=max(0,Math.floor((z-d/2-.75)*v+L/2)),z1=min(L,Math.ceil((z+d/2+.75)*v+L/2));
      for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
        const a=max(0,abs((i+.5-W/2)/u-x)-w*.5),b=max(0,abs((j+.5-L/2)/v-z)-d*.5),at=(i+j*W)*4;
        field[at]=max(field[at],Math.round(255*max(0,1-(a*a+b*b)*1.79)**2))
      }
    }
    const map=new T.DataTexture(field,W,L);
    map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
    const dx=f.x-f.b.x,dz=f.z-f.b.z;
    const origin=new V(dx*f.b.cc-dz*f.b.ss,f.y,dx*f.b.ss+dz*f.b.cc);
    const ext=new V(1/f.w,1/f.h,1/f.d);
    g.userData.lightMap=map;
    for(const mesh of g.children){
      const original=mesh.material;
      if(!original?.isMeshPhongMaterial||!original.vertexColors||original.transparent||original===lamp)continue;
      const mat=original.clone(),compile=original.onBeforeCompile;
      mat.customProgramCacheKey=()=>original.customProgramCacheKey()+'-apt-lightmap-10';
      mat.onBeforeCompile=function(s,...args){
        compile.call(this,s,...args);
        Object.assign(s.uniforms,{aptShade:{value:map},aptOrigin:{value:origin},aptExtent:{value:ext},aptNight:nightMix});
        s.vertexShader='varying vec3 aptXY;uniform vec3 aptOrigin,aptExtent;\n'+s.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n aptXY=(position-aptOrigin)*aptExtent;');
        s.fragmentShader='varying vec3 aptXY;uniform sampler2D aptShade;uniform float aptNight;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          float ao9=1.-.65*texture2D(aptShade,aptXY.xz+.5).r*exp(-19.*max(0.,aptXY.y));
          float gain9=.5+.5*smoothstep(.08,.43,abs(aptXY.z));
          float wash9=(.235+smoothstep(.35,.49,abs(aptXY.x))*.463+.21*gain9);
          vec3 ambient9=mix(vec3(.32,.309,.289),vec3(.498,.354,.194),aptNight);
          reflectedLight.indirectDiffuse=(reflectedLight.indirectDiffuse+diffuseColor.rgb*wash9*ambient9)*ao9;
        `)
      };
      mesh.material=mat;mesh.userData.homeLit=true
    }
  }
  // Apartments are built while walking. Count each material's final vertex
  // and index ranges before writing them, instead of growing four ordinary JS
  // arrays and then copying them into typed arrays for every chair and louvre.
  // Only this district's visual detail uses the streaming builder. The static
  // survey above continues to own every interaction, door and collision.
  const curvedBox=new T.BoxGeometry(1,1,1,5,5,5);
  const orb=new T.SphereGeometry(1,18,12),bud=new T.SphereGeometry(1,9,7);
  const cylinders=new Map(),bevels=new Map();
  function drum(n){
    if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n,1));
    return cylinders.get(n)
  }
  function bevel(w,h,d,r){
    const key=w+'/'+h+'/'+d+'/'+r;
    let f=bevels.get(key);if(f)return f;
    const p=curvedBox.attributes.position.array,b=new Float64Array(p.length*2);
    function edge(s,l){
      const a=abs(s);
      return Math.sign(s)*(a>.405?l*.5:a>.205?l*.5-.306*r:l*.5-r)
    }
    const v=new V();
    for(let i=0;i<p.length;i+=3){
      const x=edge(p[i],w),y=edge(p[i+1],h),z=edge(p[i+2],d);
      const a=clamp(x,r-w*.5,w*.5-r),u=clamp(y,r-h*.5,h*.5-r),c=clamp(z,r-d*.5,d*.5-r);
      v.set(x-a,y-u,z-c).normalize();
      b[i]=a+v.x*r;b[i+1]=u+v.y*r;b[i+2]=c+v.z*r;
      b[i+p.length]=v.x;b[i+p.length+1]=v.y;b[i+p.length+2]=v.z
    }
    // One stencil is about 10 KiB. Keep common upholstery radii, not rooms.
    if(bevels.size>=192)bevels.delete(bevels.keys().next().value);
    bevels.set(key,b);return b
  }
  function suiteBatch(parent,cast=true){
    const sets=new Map();
    function push(mat,obj,n,indices){
      let b=sets.get(mat);
      if(!b)sets.set(mat,b={n:0,indices:0,parts:[]});
      b.n+=n;b.indices+=indices;b.parts.push(obj)
    }
    function primitive(g,x,y,z,w,h,d,c,m=plain,rot=null,r=0){
      if(!(w>0&&h>0&&d>0))return;
      push(m,{g,x,y,z,w,h,d,c,rot,r},g.attributes.position.count,(g.index||g.attributes.position).count)
    }
    function panel(x,y,z,w,h,d,c,m=plain,r=0,rot=null){
      primitive(r?curvedBox:boxG,x,y,z,w,h,d,c,m,rot,min(w*.494,h*.494,d*.494,r))
    }
    function pole(a,b,r,c,m=plain,n=12){
      const v=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length();
      if(l<1e-6)return;
      primitive(drum(n),(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,l,r,c,m,
        new T.Quaternion().setFromUnitVectors(Y,v.normalize()))
    }
    function disc(x,y,z,r,h,c,m=plain,n=40){primitive(drum(n),x,y,z,r,h,r,c,m)}
    function bulb(x,y,z,w,h,d,c,m=plain,rot=null){primitive(max(w,h,d)<.124?bud:orb,x,y,z,w,h,d,c,m,rot)}
    function face(a,b,u,v,c,m=plain){push(m,{verts:[a,b,u,v],c},4,6)}
    const colour=new T.Color(),ev=new T.Euler(),q=new T.Quaternion();
    const na=new V(),nb=new V(),pos=new V(),normal=new T.Matrix3(),tr=new T.Matrix4();
    function* slices(){
      let vertices=0;
      for(const [m,b] of sets){
        const {n}=b,compact=!!partial9.compress&&n>=140;
        const half=compact&&ren.capabilities.isWebGL2&&T.DataUtils?.toHalfFloat;
        const positions=new Float32Array(n*3),normals=compact?new Int16Array(n*3):new Float32Array(n*3);
        const colours=half?new Uint16Array(n*3):new Float32Array(n*3);
        const indices=n>65535?new Uint32Array(b.indices):new Uint16Array(b.indices);
        let write=0,index=0;
        for(const part of b.parts){
          vertices+=part.verts?4:part.g.attributes.position.count;
          if(vertices>=2048){vertices=0;yield}
          colour.set(part.c);
          const tintR=half?half(colour.r):colour.r,tintG=half?half(colour.g):colour.g,tintB=half?half(colour.b):colour.b;
          const start=write/3;
          if(part.verts){
            const [a,k,u]=part.verts;
            na.set(k[0]-a[0],k[1]-a[1],k[2]-a[2]).cross(nb.set(u[0]-a[0],u[1]-a[1],u[2]-a[2])).normalize();
            const nx=compact?Math.round(Math.fround(na.x)*32767):na.x;
            const ny=compact?Math.round(Math.fround(na.y)*32767):na.y;
            const nz=compact?Math.round(Math.fround(na.z)*32767):na.z;
            for(const v of part.verts){
              positions[write]=v[0];positions[write+1]=v[1];positions[write+2]=v[2];
              colours[write]=tintR;colours[write+1]=tintG;colours[write+2]=tintB;
              normals[write]=nx;normals[write+1]=ny;normals[write+2]=nz;write+=3
            }
            indices[index++]=start;indices[index++]=start+1;indices[index++]=start+2;
            indices[index++]=start;indices[index++]=start+2;indices[index++]=start+3;
            continue
          }
          const {g,x,y,z,w,h,d,rot,r}=part;
          const qt=rot?.isQuaternion?rot:rot?q.setFromEuler(ev.set(...rot,'YXZ')):q.identity();
          const length=g.attributes.position.array.length;
          const paint=r?bevel(w,h,d,r):g.attributes.position.array,N=r?paint:g.attributes.normal.array;
          if(!r){
            tr.compose(pos.set(x,y,z),qt,na.set(w,h,d));
            normal.getNormalMatrix(tr)
          }
          const offset=r?length:0;
          for(let i=0;i<length;i+=3){
            pos.fromArray(paint,i);na.fromArray(N,i+offset);
            if(r){
              if(rot){pos.applyQuaternion(qt);na.applyQuaternion(qt)}
              pos.x+=x;pos.y+=y;pos.z+=z
            }else{
              pos.applyMatrix4(tr);na.applyMatrix3(normal).normalize()
            }
            positions[write]=pos.x;positions[write+1]=pos.y;positions[write+2]=pos.z;
            colours[write]=tintR;colours[write+1]=tintG;colours[write+2]=tintB;
            if(compact){
              normals[write]=Math.round(Math.fround(na.x)*32767);
              normals[write+1]=Math.round(Math.fround(na.y)*32767);
              normals[write+2]=Math.round(Math.fround(na.z)*32767)
            }else{
              normals[write]=na.x;normals[write+1]=na.y;normals[write+2]=na.z
            }
            write+=3
          }
          const list=g.index?.array;
          if(list)for(let j=0;j<list.length;j++)indices[index++]=start+list[j];
          else for(let j=0;j<length/3;j++)indices[index++]=start+j
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.BufferAttribute(positions,3));
        g.setAttribute('color',half?new T.Float16BufferAttribute(colours,3):new T.BufferAttribute(colours,3));
        g.setAttribute('normal',new T.BufferAttribute(normals,3,compact));
        g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingSphere();
        R8.draw(parent,g,m,parent.name+' · '+m.name,cast)
      }
      sets.clear();return parent
    }
    return {primitive,panel,pole,disc,bulb,face,slices,parent}
  }
  // Preserve the original silhouette until every near mesh is ready. The
  // session's own room and all still captures always finish synchronously.
  function* mountFacade(b,g){
    const m=suiteBatch(g);
    for(let f of b.levels){envelope(frameFor(f,m));yield}
    yield* m.slices();doorway(b,g)
  }
  function* mountInterior(f,g){
    const m=suiteBatch(g,false),c=frameFor(f,m);
    if(f.type!=='south'&&f.type!=='historic'){
      const lobby=f.type==='lobby'||f.type==='podium'||f.type==='sky'||f.type==='roof';
      const set=(l,r,a,d)=>c.flat((l+r)/2,(a+d)/2,r-l,d-a,.006,lobby?0xd5d1c5:0xc7b69d,lobby?lime:walnut);
      const A=f.w*.5-.015,B=f.d*.5-.015;
      if(f.stair&&f.i){
        set(-A,f.stair-.851,-B,B);set(f.stair+.851,A,-B,B);
        set(f.stair-.851,f.stair+.851,-B,-3.16);set(f.stair-.851,f.stair+.851,3.16,B)
      }else set(-A,A,-B,B)
    }
    interiors(c);
    yield* m.slices();interiorLight(f,g)
  }
  const shells=new Map(),suites=new Map();
  function release(g){
    g.removeFromParent();
    g.traverse(o=>{
      if(!o.isMesh)return;
      if(o.userData.banyanKit1042){o.dispose();return}
      o.geometry.dispose();
      if(o.userData.homePlate)o.material.map.dispose();
      if(o.userData.homePlate||o.userData.homePrint||o.userData.homeLit)o.material.dispose()
    });
    g.userData.lightMap?.dispose()
  }
  const focus=new V(999,999,999);let mode=-1;
  const building=new Map(),jobs=[];
  function drain(everything=false){
    if(!jobs.length)return;
    const until=performance.now()+(mode===0?1.33:2.12);
    while(jobs.length){
      const {item,urgent}=jobs[0],inside=!!item.b;
      if(!urgent&&!everything&&performance.now()>=until)return;
      let task=building.get(item);
      if(!task){
        const b=item.b||item,tag=inside?item.title:'廊与幕墙';
        const g=group(b.record.name+' · '+tag,root,b.x,0,b.z,b.angle);
        g.visible=false;
        task={g,iter:inside?mountInterior(item,g):mountFacade(item,g)};
        building.set(item,task)
      }
      if(task.iter.next().done){
        if(inside)suites.set(item,task.g);
        else{shells.set(item,task.g);item.far.visible=false}
        task.g.visible=true;
        building.delete(item);jobs.shift()
      }
    }
  }
  // A view through the lake-facing windows. The floor plan emits a compact
  // second representation while recording its walls and furniture. Its
  // openings, sides, level and footprints are the real ones. We never add a
  // second collision body or allocate an offscreen room texture.
  const streetRooms104=(()=>{
    const blocksWithWindows=[],base=new T.BoxGeometry(1,1,1);
    const roomMat=new T.MeshLambertMaterial({color:0xffffff});
    roomMat.name='榕荫里 · 窗内进深';
    roomMat.customProgramCacheKey=()=> 'hood-room-depth-104';
    roomMat.onBeforeCompile=sh=>{
      sh.uniforms.hoodDusk=nightMix;
      sh.vertexShader='attribute float roomLight104;varying vec2 roomShade104;\n'+
        sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          roomShade104=vec2(roomLight104,position.y+.5);`);
      sh.fragmentShader='uniform float hoodDusk;varying vec2 roomShade104;\n'+
        sh.fragmentShader.replace('#include <opaque_fragment>',`
          float warm104=max(0.,roomShade104.x);
          float gain104=.66+.25*roomShade104.y;
          vec3 key104=mix(vec3(.24,.29,.32),vec3(1.,.684,.405),min(1.,warm104));
          float lamp104=max(0.,warm104-1.);
          vec3 inside104=diffuseColor.rgb*key104*(.19+1.07*warm104)*gain104;
          outgoingLight=outgoingLight*mix(.73,.57,hoodDusk)+diffuseColor.rgb*.056+
            (inside104+vec3(.632,.486,.257)*lamp104)*hoodDusk;
          #include <opaque_fragment>`)
    };
    const panes=windows.clone();
    panes.name='榕荫里 · 退窗与纱帘';
    panes.transparent=true;panes.depthWrite=false;panes.forceSinglePass=true;
    panes.customProgramCacheKey=()=> 'hood-recess-104';
    panes.onBeforeCompile=sh=>{
       windows.onBeforeCompile(sh);
       sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
          if(vColor.b<.9){
             float edge104=1.-abs(dot(normal,normalize(vViewPosition)));
             float bays104=vColor.r>.35?3.:2.;
             float sx104=abs(fract(hoodPane.x*bays104+.5)-.5);
             float aa104=clamp(fwidth(hoodPane.x)*bays104,.003,.45);
             float line104=(1.-smoothstep(0.,.032+aa104,sx104))*min(1.,.057/aa104);
             float sheer104=1.-smoothstep(.048,.101+vColor.r*.123,min(hoodPane.x,1.-hoodPane.x));
             float horizon104=smoothstep(196.,342.,length(vViewPosition));
             float reflection104=.21+.44*edge104*edge104+.17*sheer104;
             diffuseColor.a=mix(clamp(reflection104+line104,.19,1.),1.,horizon104);
          }else diffuseColor.a=1.;
          #include <opaque_fragment>`)
    };
    const transform=new T.Matrix4(),rgb=new T.Color(),pose=new T.Quaternion(),offset=new T.Vector3(),size=new T.Vector3();
    function make(b){
       const rows=[],ranges=[];
       for(const f of b.levels){
          if(!f.profiles104)continue;
          const u=(f.x-b.x)*b.cc-(f.z-b.z)*b.ss,v=(f.x-b.x)*b.ss+(f.z-b.z)*b.cc;
          const start=rows.length,style=hash(b.i*12+f.i,513),H=f.h-.238;
          const light=f.type==='lobby'?.91:f.type==='sky'?.66:(style>.56?.65+style*.29:.19+.3*style);
          const [accent,soft,trim,pale]=f.theme;
          function piece(x,y,z,w,h,d,col,r=0,shine=light,tilt=0){
             if(w<=.012||d<=.012||h<=.012)return;
             rows.push([u+x,f.y+y,v+z,w,h,d,col,r,shine,tilt])
          }
          // A return lintel is a separate solid in the room plan. The door
          // below remains open; a window sightline can pass into the hall.
          for(const [x,z,w,d,y,t,kind,angle] of f.profiles104){
             const high=t-y,height=(y+t)*.5;
             if(kind==='glass'&&f.type==='sky'){piece(x,t-.038,z,w,.076,d,trim,angle);continue}
             if(kind==='wall'||kind==='shaft'||kind==='post'){
                const hue=kind==='shaft'?F.ash:w<d?(x<0?trim:F.mist):F.paper;
                piece(x,height,z,w,high,d,hue,angle,kind==='shaft'?.117:light);
                if(kind==='shaft'&&f.type==='sky')gardenLift104((u,v,l,W,h,D,col)=>
                  piece(x+u,y+v,z-d*.5+l-.035,W,h,D,col,0,col===F.warm?1.025:.24),high);
                if(high>1.78&&max(w,d)>1.56){
                   const along=w>d;
                   piece(x,t-.156,z,w+(along?0:.094),.072,d+(along?.094:0),F.warm,angle,light+.16)
                }
             }else if(kind==='cabinet'){
                piece(x,height,z,w,high,d,high>1.43?trim:F.ash);
                if(w>1.33)piece(x,t-.024,z,w+.024,.048,d+.068,pale)
             }else if(kind==='table'){
                piece(x,t-.051,z,w,.102,d,F.ash,angle);
                piece(x,height-.052,z,min(w*.35,.39),high-.102,min(d*.38,.362),F.dark,angle);
                if(w>1.12){
                   piece(x+.19*w,t+.149,z,.217,.298,.178,accent);
                   piece(x-.21*w,t+.034,z,.354,.064,.277,pale,-.17)
                }
             }else if(kind==='seat'){
                if(w>2.1&&d>1.9){
                   piece(x,height,z,w,high,d,y>.25?F.linen:F.wood);
                   if(y>.25){
                     piece(x,t+.047,z+.375,w+.056,.095,d*.621,soft);
                     for(const k of [-1,1])piece(x+.51*k,t+.084,z-.767,.87,.154,.416,F.paper)
                   }
                }else{
                   const plush=w>1.82,sg=z<0?-1:1;
                   piece(x,y+high*.31,z,w*.96,high*.42,d*.88,plush?soft:F.wood,angle);
                   piece(x,y+high*.734,z+d*.357*sg,w*.936,high*.514,d*.207,plush?accent:trim,angle);
                   if(plush)for(const k of [-1,1])piece(x+k*w*.421,y+high*.57,z,w*.101,high*.35,d*.92,soft)
                }
             }else if(kind==='planter'){
                piece(x,height,z,w*.762,high,d*.762,pale);
                for(let k=-1;k<=1;k++)piece(x+w*.247*k,t+.347,z+.083*k,.19,.825,.211,k?0x487358:0x635d3d,k*.88,.378,-k*.41)
             }else if(kind==='fixture')piece(x,height,z,w,high,d,F.mist,angle)
          }
          // The room-dependent fixtures stay inside the edge of the slab.
          // A ceiling bounce and two differently sized pendants are read
          // through the front and rear glazing, below the existing soffit.
          const A=f.w/2,B=f.d/2;
          for(const s of [-1,1]){
             const x=s*min(.53*A,5.99),z=B*(s===1?.51:.452),drop=.24+style*.34;
             if(f.type==='suite'||f.type==='lobby'||f.type==='row'||f.type==='garden'||f.type==='annex'){
                piece(x,H-drop*.5,z,.039,drop,.039,F.dark);
                piece(x,H-drop-.104,z,s===1?1.16:.68,.208,.43,F.warm,0,light>.5?1.69:.33);
                if(f.type==='suite'){
                   const w=1.18+.69*style;
                   piece(x,.015,z,3.49,.026,2.86,soft);
                   piece(x-.106,H-.349,z,w,.079,.127,trim)
                }
             }
          }
          for(const [l,r,z,w] of f.curtains104||[]){
             for(let s of [-1,1]){
               const edge=s<0?l:r;
               for(let k=0;k<4;k++){
                 const dx=clamp(edge-s*w*(.11+.237*k),-A+.27,A-.27);
                 piece(dx,.503*H,z+.046*(k%2),w*.249,H-.192,.039,k%2?F.linen:0xc1b9a6,0,light*.682)
               }
             }
          }
          ranges.push({f,start,end:rows.length,hidden:false})
       }
       if(!rows.length)return;
       const geo=base.clone(),lamps=new Float32Array(rows.length);
       geo.setAttribute('roomLight104',new T.InstancedBufferAttribute(lamps,1));
       const o=new T.InstancedMesh(geo,roomMat,rows.length);
       o.name=b.record.name+' · 窗后房间';
       o.position.set(b.x,0,b.z);o.rotation.y=b.angle;
       const turn=new T.Euler();
       for(let i=0;i<rows.length;i++){
          const [x,y,z,w,h,d,tone,a,lit,tilt]=rows[i];
          pose.setFromEuler(turn.set(0,a,tilt,'YXZ'));
          transform.compose(offset.set(x,y,z),pose,size.set(w,h,d));
          o.setMatrixAt(i,transform);rgb.set(tone);o.setColorAt(i,rgb);lamps[i]=lit
       }
       o.computeBoundingSphere();root.add(o);o.visible=false;
       return {o,ranges,packed:o.instanceMatrix.array.slice(),tints:o.instanceColor.array.slice(),bulbs:lamps.slice()}
    }
    function attach(b){
       if(!b.levels.some(f=>f.profiles104))return;
       const glass=[];
       b.far.traverse(o=>{if(o.material===windows)glass.push(o)});
       blocksWithWindows.push({b,glass,scene:null,open:false})
    }

    function sync(camera,q){
       const {x,y,z}=camera.position;
       for(const item of blocksWithWindows){
          const {b}=item;
          const reach=(b.tall?334:b.type==='apartment'?196:93)+(item.open?12:0);
          const wanted=(x-b.x)**2+(z-b.z)**2+max(0,y-b.record.height)**2<reach*reach;
          if(!wanted&&!item.open)continue;
          if(!item.scene&&wanted)item.scene=make(b);
          const render=item.scene;
          if(!render)continue;
          if(wanted!==item.open){
             item.open=wanted;
             for(const o of item.glass)o.material=wanted?panes:windows;
             render.o.visible=wanted
          }
          if(!wanted)continue;
          // Only submit the floors that don't already have their detailed
          // interior. Keep the original building bounds across floor changes.
          const {o,ranges,packed,tints,bulbs}=render;
          if(!ranges.some(g=>suites.has(g.f)!==g.hidden))continue;
          const lighting=o.geometry.getAttribute('roomLight104');
          let n=0;
          for(const range of ranges){
             range.hidden=suites.has(range.f);
             if(range.hidden)continue;
             const {start,end}=range;
             o.instanceMatrix.array.set(packed.subarray(start*16,end*16),n*16);
             o.instanceColor.array.set(tints.subarray(start*3,end*3),n*3);
             lighting.array.set(bulbs.subarray(start,end),n);
             n+=end-start
          }
          o.count=n;
          o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=lighting.needsUpdate=true
       }
    }
    function audit(){
       return blocksWithWindows.map(t=>({id:t.b.record.id,name:t.b.record.name,visible:t.open,windows:t.glass.length,
         levels:t.b.levels.filter(f=>!!f.profiles104).length,instances:t.scene?.o.count||0,
         replaced:t.scene?.ranges.filter(r=>r.hidden).map(r=>r.f.level)||[]}))
    }
    return {sync,attach,audit}
  })();

  function stream(camera,q,always){
    const eye=camera.position;
    if(!always&&mode===q&&eye.distanceToSquared(focus)<.694){if(jobs.length){drain();streetRooms104.sync(camera,q)}return}
    focus.copy(eye);mode=q;
    const visible=[],near=[],cap=q===2?5:q===1?4:3,reach=[19,27,38][q];
    if(eye.x>432&&eye.x<914&&eye.z< -170&&eye.z> -832&&eye.y<135){
      for(let b of blocks){
        const dx=eye.x-b.x,dz=eye.z-b.z;
        const u=max(0,abs(b.cc*dx-b.ss*dz)-b.w*.5);
        const v=max(0,abs(b.ss*dx+b.cc*dz)-b.d*.5);
        const dh=max(0,eye.y-b.record.height-3.78);
        const r=hypot(u,v,dh);
        if(r<reach+(shells.has(b)?2.84:0))visible.push([b,r])
      }
      visible.sort((a,b)=>a[1]-b[1]);
      for(let [b,r] of visible.slice(0,cap)){
        if(r>26.33)continue;
        for(let f of b.levels){
          const h=abs(eye.y-f.y-1.56);
          if(b.type==='apartment'&&r<.051&&h>f.h*.836&&eye.y<b.record.height+2.21)continue;
          const score=r+h*2.41;
          const open=f.i===0||f.type==='sky'||f.type==='roof';
          if(score<(open?27.36:q===0?12.239:18.217))near.push([f,score-(open?1.34:0)])
        }
      }
      near.sort((a,b)=>a[1]-b[1])
    }
    const wanted=new Set(visible.slice(0,cap).map(p=>p[0])),deep=new Set(near.slice(0,cap+2).map(p=>p[0]));
    for(let [f,g] of suites)if(!deep.has(f)){release(g);suites.delete(f)}
    for(let [b,g] of shells)if(!wanted.has(b)){b.door.links=null;release(g);b.far.visible=true;shells.delete(b)}
    for(const [item,task] of building){
      if((item.b?deep:wanted).has(item))continue;
      release(task.g);building.delete(item)
    }
    jobs.length=0;
    // Prioritise the nearest address so crossing a threshold never reveals
    // an incomplete interior. Distant requests can be cancelled while flying.
    for(const [b,r] of visible){
      if(!wanted.has(b))continue;
      if(!shells.has(b))jobs.push({item:b,urgent:r<5.22});
      for(const f of deep)if(f.b===b&&!suites.has(f)){
        jobs.push({item:f,urgent:r<5.22&&abs(eye.y-f.y-1.56)<f.h*.933})
      }
    }
    jobs.sort((a,b)=>+b.urgent-+a.urgent);
    drain(always);streetRooms104.sync(camera,q)
  }
  function resolve(id){
    return blocks.find(b=>b.record.id===id||b.record.code===id||b.record===id)
  }
  function visit(id,index=0){
    const b=resolve(id),f=b?.levels[index];if(!f||state.full||state.modal==='build9')return false;
    if(index)return arrive(f);
    const location=b.record;
    const site=safeSite(location.x,location.z,location.y,false,2.017,state.peer);
    if(!site){toast('门前正有人经过，请稍候。');return false}
    if(Trips.active)Trips.leave(true);
    game.cancelRace?.();state.nav='';state.ride=null;closeSheet();clearKeys();introDone();
    place(site.x,site.z,location.yaw,.028,site.y);approach(.35,true);optics.reset();
    toast(location.district+' · '+location.code+'　'+location.name,2.4);return true
  }
  function arrive(f){
    const p=f.landing||f.public;
    const a=safeSite(p.x,p.z,p.y,false,1.74,state.peer);
    if(!a||abs(a.y-p.y)>.23){toast('请稍候，电梯出口需要一点空位。');return false}
    if(Trips.active)Trips.leave(true);
    game.cancelRace?.();state.nav='';state.ride=null;closeSheet();clearKeys();introDone();
    place(a.x,a.z,p.yaw,-.06,a.y);approach(.35,true);optics.reset();chime();
    toast(f.b.record.name+' · '+floorLabel(f)+'　'+f.title,2.67);return true
  }
  function floorLabel(f){return f.type==='roof'||f.type==='historic'?'天台':f.level+' 层'}
  function selectFloor(b,here){
    const list=b.levels.filter(f=>f!==here);
    const score=f=>f.i===0?-4:f.type==='roof'||f.type==='historic'?-3:f.type==='sky'?-2:0;
    list.sort((a,b)=>score(a)-score(b)||a.i-b.i);
    Trips.pick(b.record.name+' · 选层',b.record.code+'　当前 '+floorLabel(here)+'　'+here.title,
     list.map(f=>[floorLabel(f)+'　'+f.title,f.type==='sky'?'面向海风的开放会所':f.type==='suite'?'卧室、会客厅与开放阳台':b.record.district,
       ()=>Lift10.ride({id:b.record.id,title:b.record.name,stops:b.levels.map(q=>q.landing||q.public),
          to:f.i+1,depth:1.13,half:1.052,clearance:6.114,onArrive:()=>approach(.35,true)}),f.type==='sky'||f.type==='roof']))
  }
  function directory(id){
    const here=resolve(id),zone=here?.zone??zones.findIndex(z=>z[0]===id);
    if(zone<0)return Trips.pick('榕荫里住区','选择街区查看门牌。',zones.map(([key,title,en,text])=>[title,text,()=>directory(key)]));
    const rows=blocks.filter(b=>b.zone===zone);
    const items=rows.map(b=>{
      let h=b.record;
      return [h.code+'　'+h.name,(b.type==='apartment'?'公寓 · '+(b.levels.length-1)+' 层':b.type==='row'?'联排 · 木梯入户':b.type==='side'?'侧院 · '+b.levels[0].title:'合院 · '+(b.n>1?'上下两层':'花园客厅'))+'　到门前',()=>visit(h.id)]
    });
    if(here&&here.type==='apartment')items.unshift(['进入大堂','在楼内电梯选择楼层',()=>arrive(here.levels[0]),true]);
    if(here&&here.type!=='apartment')items.unshift(['走进'+here.record.name,'靠近时门扇自动打开',()=>{
      const f=here.levels[0],p=point(f,f.e,f.d*.5-1.18);
      let s=safeSite(p.x,p.z,p.y,false,.81,state.peer);
      if(s){place(s.x,s.z,p.yaw,-.037,s.y);optics.reset()}else toast('请沿门廊步行入内。')
    },true]);
    items.push(['查看其他住区','榕荫里街区索引',()=>directory()]);
    Trips.pick(zones[zone][1],zones[zone][3],items)
  }
  function finish(){
    for(let h of blocks){
      const far=group(h.record.name+' · 远景轮廓',root,h.x,0,h.z,h.angle),low=model(far,false);
      h.far=far;makeDoor(h);outerGlass(h);
      for(let f of h.levels){
        const blank=frameFor(f,null);
        envelope(blank);
        if(['lobby','suite','sky','row','annex','garden','podium'].includes(f.type))f.profiles104=[];
        f.areas=[];f.collect=true;
        interiors(blank);f.collect=false;
        envelope(frameFor(f,low),true);
        if(!f.landing){
          const p=point(f,f.e,f.d*.5-1.16);
          Object.assign(f.public,p);f.landing=p
        }
      }
      low.end();streetRooms104.attach(h)
    }
    // Keep the original V9 shared seat indices and append all new ones in
    // address order. Detail streaming can never reorder an interaction.
    for(let add of pendingActions)add();
    pendingActions.length=0;
    // Map pins indicate the actual public pavement, not the threshold height.
    const paving=architecture.solids.filter(a=>a[7]==='slab'&&a[0]>475&&a[0]<862&&a[6]<2.16&&a[1]<-229&&a[1]>-797);
    for(const p of homes){
      let y=groundY(p.x,p.z);
      for(const [x,z,w,d,angle,bottom,top] of paving){
        if(top<=y)continue;
        const u=p.x-x,v=p.z-z,co=cos(angle*rad),si=sin(angle*rad);
        if(abs(u*co-v*si)<=w/2+.038&&abs(u*si+v*co)<=d/2+.038)y=top
      }
      p.y=y
    }
    for(let i=0;i<zones.length;i++){
      const [id,title,en,note]=zones[i],first=blocks.find(b=>b.zone===i&&b.type!=='side');
      if(!first)continue;
      const p=first.record;
      Trips.point(id,title,p.x,p.y,p.z,p.yaw,0,note,2.418);
      Trips.shortcuts[id]=()=>directory(id)
    }
    // The reception attendant stays behind the island, clear of the lift axis.
    const north=resolve('A03'),u=north.levels[0];
    const concierge=point(u,-6.778,-u.d*.1425-1.145);
    npc('host','可欣 · 北岬礼宾',concierge.x,concierge.z,0,.342,[
      ['欢迎到北岬。坐正中的电梯上天台，花园里的泳池对两位来客开放。','hoodCape'],
      ['想看看带木梯的联排？向南越过温室就是木棉巷。','hoodWalnut']
    ]);
    const attendant=people[people.length-1];attendant.ground=diskShadow();attendant.act.range=3.265;
    nursery.finish();
    game.tick((t,dt)=>approach(dt));
    detailCallbacks.push(stream)
  }
  return {homes,visit,directory,finish,apartment,row,court,gardenFloor,pools,streetView104:streetRooms104.audit}
 })();


 function apartment(x,z,w,d,floors,style=0,y0=ground,steps=0,door=true,side=0,wing=0){
  D10.apartment(x,z,w,d,floors,style,y0,steps,door,side,wing)
 }
 // Recessed footing, open shadow joint and a single low riser.
 // The street path stays below the entry, including the original lift exit.
 function thresholdGarden(x,t,west,east,d){
   const u=x+(east-west)*.5,w=east+west,v=t+d*.5,m=local(x,t),fine=local(x,t,true);
   m.panel(u,1.659,v,w-.146,.109,d-.104,0x686966,travertine);
   m.panel(u,1.743,v,w,.07,d,0xdedbd1,travertine);
   R8.floor(u,v,w,d,1.778,.151);
   const n=Math.ceil(w/1.65);
   for(let i=1;i<n;i++)fine.panel(x-west+i*w/n,1.779,v,.01,.004,d,0x9b9b90);
   for(let i=1;i<4;i++)fine.panel(u,1.779,t+i*d*.25,w,.004,.009,0xa5a598);
   fine.panel(u,1.705,t+d-.036,w-.34,.011,.012,0xffede0,lamp);
   scatterShadow(u,1.786,v,w*1.46,d*1.292)
 }
 // Western skyline. Tallest terraces sit behind the glass winter garden.
 for(const [x,z,w,d,f,st,k] of [[527,-738,33,22,8,4,2],[578,-743,34,22,11,5,3],[625,-733,33,24,9,4,2],
  [526,-659,31,25,7,5,2],[627,-651,35,24,6,4,2],[523,-534,31,17,5,0,2],[613,-535,46,16,5,4,2]])
 {
   apartment(x,z,w,d,f,st,ground,k);
   const t=z+d/2;
   const bay=x===578;
   const door=bay?571.73:x,front=bay?4.06:4.532;
   thresholdGarden(door,t,7.7,bay?3.94:7.7,front);
   // A continuous walk lands at the street-side steps. The eastern fork
   // of the central walk meets the lift apron at exactly the car datum.
   walk(door,t+(12.62+front)*.5,4.342,12.62-front,1.686,0xd4d0c6);
   if(bay){
     walk(578,t+6.31,4.868,12.62,1.686,0xd0ccc3);
     walk(574.723,t+6.964,2.161,5.811,1.688,0xd9d6ca);
     trail(door,-719.4,580.43,-705.5,1.629,14,1.827)
   }else if(x!==527)trail(x,t+12.62,x+(x===523?-2:2),t< -700?-694.6:t< -600?-618.6:-509.761,1.962,14,2.732);
   for(let s of [-1,1]){
     const u=x+s*w*.32,v=t+8.86;
     const r=key(u,v);
     tree(u,v,8.9,true);
     verge(u,v,4.47+r*2.14,3.247+1.128*r);
     const hedgeX=bay&&s<0?564.96:x+s*11.872;
     bed(hedgeX,t+3.24,5.11+r*1.67,1.438,.393+.237*r);
     const edge=bay&&s>0?583.16:door+s*4.941;
     verge(edge,t+5.814,3.838,1.742)
   }
 }
 // The lawn in front of the tower opens to one shaded path instead of an
 // isolated service island. Leave the sight line from the avenue open.
 verge(584.11,-702.46,4.957,2.497);
 verge(573.941,-701.57,3.938,5.16);
 verge(586.6,-705.19,2.657,3.954);
 for(let z of [-709,-628,-571,-515])for(let x of [512,543,562,589,604,642]){
  if(z===-515&&x===604||z===-628&&x===642)continue;
  tree(x,z,7.7+key(x,z)*2.6,z!==-571)
 }
 // Sea-facing terraced homes have an individual door and an internal stair.
 function row(x,z,n,st){
   walk(x,z+11.34,n*10.28+1.9,11.16,1.683);
   for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*10.28,front=z+6.37+(i%2)*1.1;
    D10.row(u,front-7,i%3===1?3:2,(st+i)%4);
    bed(u+2.56,front+2.58,i%2?3.84:3.21,1.056,.479);
    if(i%3!==1)tree(u+3.218,front+5.66,5.91+1.297*key(i,u),i%2===0);
    if(i%2)verge(u+3.29,front+4.311,3.171,1.373)
   }
 }
 row(534,-592,5,4);row(615,-590,6,5);
 // Semi-enclosed courtyards to the east. Alternate which side frames the entry.
 function cluster(x,z,w,d,n,st,s){
   const back=z-d/2+8.22,side=x+s*(w/2-7.24),front=z+d/2;
   apartment(x,back,w,15.5,n,st,ground,0,true,0,s);
   apartment(side,z+8.56,14.22,d-17.2,max(3,n-1),(st+2)%4,ground,0,true,-s);
   const ix=x-7.7*s,l=w-16.03,cz=z+8.02;
   const entry=back+7.75,depth=front-entry;
   thresholdGarden(x,entry,7.491,7.491,4.531);
   // A shaded cross walk, a direct garden axis and a paved gallery along
   // the turned wing. Green pockets remain as real lawn between the paths.
   walk(ix,entry+3.016,l,5.972,1.684,0xd2cfc5);
   walk(ix,entry+depth*.5,4.778,depth,1.692,0xdad7cf);
   walk(ix,cz-2.089,l,3.97,1.689,0xcfcabf);
   walk(ix+s*(l*.5-1.727),cz+1.991,3.576,depth-5.12,1.683,0xd3d0c9);
   walk(ix,front+4,5,9,1.702,0xdad5cc);
   const m=local(x,z),fine=local(x,z,true);
   for(let a of [-1,1]){
    const cx=ix+a*(l+5)*.25,len=l*.5-2.54,cap=a*s>0?1.187:.871;
    m.panel(cx,ground+cap/2,front,len,cap,.388,0xd4d1c9,travertine);
    m.panel(cx,ground+cap+.05,front,len+.046,.1,.458,0xece9df,travertine);
    m.panel(cx,ground+.081,front,len,.162,.404,0x948d81);
    bodyAt(cx,front,len,.399,ground,ground+cap+.1);
    const u=ix+2.797*a;
    m.panel(u,ground+1.558,front,.633,3.116,.831,0xe0ddd2,travertine);
    bodyAt(u,front,.633,.831,ground,ground+3.116);
    m.panel(u,ground+1.693,front+.423,.092,1.559,.063,iron);
    fine.panel(u,ground+1.71,front+.457,.026,1.429,.012,light,lamp);
    m.panel(u,ground+3.169,front,.389,.203,1.92,0x827c72,brushed);
    const tx=ix+a*l*.286;
    tree(tx,cz+1,7.51+key(a,z)*2.39,a*s<0);
    verge(tx,cz+1.439,l*.284,2.681);
    const bx=ix+a*l*.284,span=l*.257;
    bed(bx,cz+4.592,span,1.453,.46+key(z,a)*.249);
    verge(bx,front-.989,span+.821,1.623)
   }
   m.panel(ix,ground+3.319,front,7.527,.244,2.162,0xe5e1d8,travertine);
   m.panel(ix,ground+3.156,front,7.326,.097,2.062,0xb9a58f,ipe);
   fine.panel(ix,ground+3.095,front+.785,4.916,.038,.05,light,lamp);
   bodyAt(ix,front,7.527,2.162,ground+3.09,ground+3.441,'roof');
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
  const outer=exterior10(softGlass,617,-453,10,8,1.8,5.75);
  const b=m.panel,s=shell.panel,disc=m.disc,ivory=0xf3efe7,teak=0xbba58b,ink=0x424b49,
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
   s(x,y+h*.5,z,w,h,d,c,mat);solid(x,z,w,d,y,y+h,kind);
   if(y===0&&kind==='wall'&&h>.211){
     const a=w>d;
     for(let i of [-1,1]){
       const u=x+(a?0:(w+.022)*.5*i),v=z+(a?(d+.022)*.5*i:0);
       b(u,.047,v,a?w:.033,.09,a?.033:d,0xab9f8f,oak);
       b(u,.098,v,a?w:.021,.012,a?.021:d,0x686763,brushed)
     }
   }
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
   b(x,.0031,z,w,.0054,d,c,wool);
   paper(c===0x7d9499?7:c===pine?4:6,x,.0066,z,w-.035,d-.035);
   for(let i=0;i<42;i++)for(let side of [-1,1]){
    const u=x-w*.5+(i+.5)*w/42,v=z+d*.5*side;
    m.face([u,.0056,v],[u+.027,.0056,v],[u+.041,.001,v+.062*side],[u+.018,.001,v+.068*side],ivory,wool)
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
    wall(x,z,.038,d,0xb4cad3,outer,.39,3.09,'glass');
    for(let j=-2;j<=2;j++)s(x,1.93,z+d*j/4,.13,3.1,.073,ink,brushed)
   }
   for(const z of (side<0?[-7.5,-2.03,.03,6.01]:[2.16,6.17])){
    curtain(side*9.586,z,.709,side)
   }
   wall(1.96*side,7.86,1.52,.28,pine,oak);
   wall(9.46*side,7.86,.64,.28,ivory,stone);
   wall(5.93*side,7.86,6.42,.27,teak,oak,0,.24);
   wall(5.93*side,7.86,6.42,.055,0xb4cbd2,outer,.24,3.17,'glass');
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
    const line=x+w*.5*k;
    b(line+k*.063,3.853,z,.137,.032,d-.025,0xe8e6dc);
    b(line+k*.122,3.889,z,.036,.093,d-.025,0xe8e6dc);
    b(line+k*.058,3.887,z,.039,.034,d-.146,sun,lamp);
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
 const {brushed,travertine,ipe,plain,shadedGlass,hash}=R8;
 const softGlass=exterior10(R8.softGlass,577,-653,22.36,15.57,1.78,18.43);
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
 function shopFit(q,k,shopName,X,H,Z){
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
  // Use the same slab dimensions for modelling, collision and the catalogue.
  const topY=.938,thickness=.099,halfDepth=.51,counterHeight=topY+thickness/2;
  function desk(x,z,w,register=false){
   b(x,.464,z,w-.23,.928,.868,wall,oak);
   for(let i=.22;i<w-.14;i+=.148)b(x-w/2+i,.47,z+.448,.055,.779,.065,ash,oak);
   b(x,.115,z+.45,w-.196,.058,.053,gold,steel);
   b(x,topY,z,w,thickness,2*halfDepth,white,stone);
   hitBox(x,z,w,2*halfDepth,counterHeight);
   if(register){
    b(x+.45,1.017,z,.38,.06,.26,ink,steel);
    b(x+.45,1.139,z,.102,.24,.074,ink,steel);
    b(x+.45,1.255,z,.485,.31,.047,ink,steel,0,[-.22,0,0]);
    b(x+.45,1.26,z+.026,.444,.27,.014,0x95cac8,plain,0,[-.22,0,0]);
    b(x+.45,1.25,z+.041,.268,.041,.011,milk,lamp,0,[-.22,0,0])
   }
  }
  // All shop fronts face +Z. Anchor each run at the floor directly below
  // the stone top. Products, labels and purchases belong to Shopfront10.
  let bouquetStand;
  function showcase(id,title,en,x,z,w,keys){
   const step=w/keys.length;
   const goods=keys.map((key,i)=>({
    key,x:(i-(keys.length-1)/2)*step,y:counterHeight,z:-.065,tagZ:.36
   }));
   const cx=X+x,cz=Z+z;
   const stand=partial9.shopfront?.register({id,name:shopName+' · '+title,x:cx,y:H,z:cz,a:0,goods})??id;
   // Trim stays behind the goods and below the price tags.
   b(x,counterHeight+.034,z-.46,w,.068,.038,gold,steel);
   b(x,.864,z+.483,w-.18,.027,.018,milk,lamp);
   b(x,.53,z+.499,1.97,.528,.032,gold,steel);
   R8.plaque(g,x,.53,z+.517,title,en,1.9,0,{bg:'#'+wall.toString(16).padStart(6,'0')});
   // Feet stand on the customer's side. Matching by nearest article lets
   // the same counter open on a different item after a short sidestep.
   if(partial9.shopfront)for(const item of goods){
    const label=typeof civicSpec==='undefined'?title:civicSpec.items[item.key].name;
    R8.action(cx+item.x,H,cz+1.26,1.04,'挑选 · '+label,
     ()=>partial9.shopfront?.browse(stand,item.key),
     ()=>abs(P.y-H)<.42&&P.z>cz+halfDepth&&P.z<Z+5.94&&abs(P.x-cx)<w/2+.12,.52)
   }
   return stand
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
    if(s>0)showcase('hoodWashCare','洗护用品','LAUNDRY ESSENTIALS',4.55,-.421,4.35,['soap','towel','socks']);
    else{
     // The other island is for folding laundry.
     towels(-3.59,counterHeight,-.34);towels(-4.52,counterHeight,-.43);
     R8.plaque(g,-4.55,.53,.076,'叠衣台','FOLDING TABLE',1.85)
    }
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
    desk(s*4.28,.177,4.36);
    pendant(s*4.28,.21,2.652);
    if(s>0)showcase('hoodBloomGifts','伴手礼','ISLAND GIFTS',4.28,.177,4.36,['jam','tea','lamp']);
    else{
     // Keep a wrapping station and the stepped flower garden as scenery.
     bouquet(-5.68,counterHeight,.177,3);
     for(let i=0;i<3;i++){
      pole([-4.77,1.046,.479-i*.141],[-4.118,1.046,.479-i*.141],.058,i%2?tint:0xcca474,plain,8);
      d(-3.67,1.032+i*.088,.434,.106,.086,[milk,accent,wall][i],wool,8)
     }
     R8.plaque(g,-4.28,.53,.674,'包装台','GIFT WRAP',1.85);
     // Replace the two inner window plinths with a reachable pickup counter.
     desk(-3.46,3.76,3.24);pendant(-3.46,3.76,2.68);
     bouquetStand=showcase('hoodBouquets','鲜花与心意','FLOWERS & CARDS',-3.46,3.76,3.24,['shell','postcard','flowers'])
    }
    for(let j=2;j<4;j++){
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
    // Frosted linen and timber privacy cheeks beside the two shampoo
    // stations. The rear and front ends stay open for staff and visitors.
    const sx=s*5.939;
    b(sx,.413,.04,.117,.826,2.478,wall,oak);
    b(sx,1.386,.04,.044,1.121,2.43,0xb3d4cc,shadedGlass);
    for(let j=-4;j<=4;j++)b(sx,1.394,.04+j*.268,.069,1.098,.047,j%2?ash:gold,oak);
    for(const j of sides)b(sx,1.03,.04+j*1.225,.158,2.06,.127,ash,oak);
    b(sx,1.968,.04,.163,.081,2.551,gold,steel);
    b(sx-s*.082,1.917,.04,.023,.018,2.37,milk,lamp);
    solid(sx,.04,.17,2.57,0,2.068,'partition');
    const x=s*3.934;
    desk(x,2.061,3.04);pendant(x,2.061,2.369);
    if(s<0){
     showcase('hoodSalonCare','居家护理','AFTERCARE',x,2.061,3.04,['oil','soap','sunscreen']);
     continue
    }
    // The east counter, polishes and stools are a working manicure station.
    bottles(x-.97,.988,1.889,6);towels(x+.697,.988,2.116);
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
   // Centre till is for dine-in orders. Each side has its own product run.
   showcase('hoodTableMarket','生鲜与面包','FRESH MARKET',-3.59,-2.676,4.96,['fish','berry','milk','water','bread']);
   showcase('hoodTableTakeout','外带餐点','TAKEAWAY',3.59,-2.676,4.96,['meal','coffee','juice','cake']);
   R8.plaque(g,0,.53,-2.179,'堂食点餐','DINE IN',1.78);
   for(let i=-3;i<=3;i++)pendant(i*1.84,-2.67,2.217);
   for(const s of sides){
    for(let i=0;i<3;i++){
     let x=s*(2.07+i*1.626);
     b(x,1.069,-4.922,.836,.089,.814,ink,steel);
     d(x,1.323,-4.922,.317,.41,0x98988f,steel,16);
     d(x,1.559,-4.922,.34,.066,gold,steel,16);
     d(x,1.64,-4.922,.063,.097,ink,steel,8);
     for(const j of sides)b(x+j*.341,1.439,-4.922,.17,.072,.198,ink);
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
   showcase('hoodFitnessGear','运动补给','TRAINING ESSENTIALS',5.228,3.808,5.885,['water','juice','towel','socks','sun'])
  }
  return bouquetStand
 }

 const flat=room('南庭 · 101',617,1.8,-453,47,'flat');
 showHome(flat);flat.end();
 const greenhouse=room('琉光温室',577,1.78,-653,83,'garden');
 conservatory(greenhouse);greenhouse.end();
 walk(577,-631,47,11.5,1.695);
 for(let s of [-1,1])bed(577+13*s,-634,16,1.4);
 // Low sea-facing houses. Each one wraps a usable court in two or three
 // detached pavilions. The low perimeter wall stops at the open garden gate.
 function pavilion(x,z,w,d,st,f=1,entry=false,side=0){
   D10.court(x,z,w,d,st,f,entry,side)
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
    shrub(u,v,.795,4,H+.083);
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
  shrub(u,v,.589,4,h-.278);
  for(let i=0;i<3;i++){
   const t=a+(i-1)*.822,Y=h-.413+.139*sin(i+st),X=u+.81*cos(t),Z=v+.81*sin(t);
   const A=[X-.18*cos(t),Y+.244,Z-.18*sin(t)],B=[X,Y+.102,Z];
   near.face(A,[X-.098*sin(t),Y+.22,Z+.098*cos(t)],B,[X+.089*sin(t),Y+.197,Z-.089*cos(t)],0x91a341);
   near.bulb(X,Y,Z,.107,.113,.108,fruit)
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
  for(let i=0;i<5;i++)near.bulb(ax+.176*cos(i*1.257),floor+.681,az+.176*sin(i*1.257),.106,.105,.112,i%2?fruit:0xcf5741)
 }
}

 function court(x,z,w,d,st,mirror,twice=false){
   const rear=z-d*.5+6.87,wing=x+mirror*(w/2-6.13),side=x-mirror*(w/2-6.17),gate=z+d/2;
   const m=local(x,z),cx=x-5.62*mirror;
   pavilion(x,rear,w-4.65,9.83,st,twice?2:1,true);
   pavilion(wing,z+5.2,9.22,d-18.74,(st+2)%4,1,false,-mirror);
   if(w>47)pavilion(side,z+4.89,8.99,d-20.94,st,1,false,mirror);
   D10.gardenFloor(x,z,w,d,w>47?x:cx,gate,wing,side,st);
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
   m.panel(G,ground+3.12,gate,5.47,.24,1.91,0x6e5f50);
   for(let i=-5;i<=5;i++)m.panel(G+.484*i,ground+3.31,gate,.204,.193,2.37,0xa5957e);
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
   for(let s of [-1,1]){
     const xx=x+s*(w>47?10.29:9.007);
     const zz=z+(d>30?1.176:.444);
     if(w>47||s===mirror){
       verge(xx,zz,4.814,2.056,1.681);
       shrub(xx+1.297*s,zz,.917,3,1.68);
       shrub(xx-.91*s,zz+.312,1.318,2,1.68)
     }
     if(w>47&&d>30)verge(x+s*11.79,z+10.163,5.99,2.55,1.683)
   }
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
 // bilingual fascia and fitting plan. Leave the centre aisle for services.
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
   const streetGlass=exterior10(softGlass,x,z,9,6,h,h+3.95);
   b.panel(0,-.09,0,17.99,.18,12.33,0xead6b2,i===4?ipe:travertine);
   solid(0,0,18,12.33,-.18,0,'slab');
   b.panel(0,1.975,-5.9,17.99,3.95,.2,ivory);solid(0,-5.9,18,.2,0,3.95);
   for(let side of [-1,1]){
    b.panel(side*8.855,1.975,0,.27,3.95,12,ivory);solid(side*8.855,0,.27,12,0,3.95);
    b.panel(side*5.31,1.54,6,7.18,3.08,.048,0xb5cbd2,streetGlass);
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
   const flowerCounter=shopFit(q,i,title,x,h,z);q.end();
   // Open the restaurant's dine-in service directly. Takeaway purchases
   // use the counters on either side of its till.
   const engage=service==='florist'?()=>partial9.shopfront?.browse(flowerCounter,'flowers'):
    service==='restaurant'?()=>Life9.open('service','restaurant'):()=>Life9.service(service);
   const inAisle=()=>abs(P.y-h)<.49&&abs(P.x-x)<1.62;
   R8.action(x,h,-515.3,3.26,label,engage,inAisle,.35);
   R8.action(x,h,-522.1,3.69,label,engage,inAisle,.24);
   const hint=['右边是洗护用品柜。','左边挑鲜花，右边选伴手礼。','左边是护理用品柜。','两侧可买外带食品，中间点堂食。','进门右手边可挑运动补给。'][i];
   Trips.point('hood'+suffix,title,x,1.71,-513,0,-.045,'从条纹雨棚下进店，按 E '+label+'。'+hint,3.2)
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
   npc(type,name,x,z,0,2.14,lines,'visitor');
   let person=people[people.length-1];person.ground=diskShadow();person.act.range=2.98
 }
 resident('host','阿禾 · 花艺师',709,-509.46,[
   ['进门左手边有海风花束，也有可以夹在花里的明信片。','hoodFlorist'],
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
    for(let k=0;k<4;k++)f.bulb(x+.603*cos(k*2+j),y+1.67+.18*j,z+.6*sin(k*2+j),.09,.115,.09,0xffb849)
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
  // The car remains inside its original swept volume. A broad stone portal
  // at ground level splits into two screened pilasters and a narrow sight slot.
  const shaftTrim=model(visibility(group('榕湾 · 候梯门廊',root),X,23,Z,151));
  const coreGlass=typeof Veranda10==='undefined'?shadedGlass:Veranda10.glass(shadedGlass,
    {x:X,z:Z,rx:2.15,rz:1.78,angle:0,low,high:y+3.98});
  const core=shaftTrim.panel,wide=mass.panel;
  for(const d of [-1,1]){
    const pier=X+d*2.493;
    wide(pier,low+1.828,Z-1.422,.429,3.853,.72,0xd9d5cb);
    core(pier,low+.224,Z-1.422,.519,.497,.849,0xbcb6a8,travertine);
    bodyAt(pier,Z-1.422,.52,.849,ground,low+3.71,'post');
    // A two-piece, ventilated limestone return, rather than a dark metal box.
    wide(X+d*2.007,(low+y+3.62)*.5,Z,.284,h+3.62,3.525,0xe1dccc);
    core(X+d*2.162,low+1.759,Z,.039,3.437,3.426,0xd3cfc6,travertine);
    core(X+d*2.216,low+.127,Z,.131,.253,3.416,0xb5b1a6,travertine);
    for(let j=0;j<7;j++){
      const v=Z-.986+.229*j;
      core(X+d*2.219,low+1.821,v,.118,3.135,.086,0xbaa78c,ipe)
    }
    core(X+d*2.205,low+1.826,Z+.676,.084,2.625,.092,0x6c6e66,brushed);
    core(X+d*2.252,low+1.826,Z+.686,.013,2.453,.049,light,lamp);
    wide(X+d*1.942,low+1.653,Z+1.706,.408,3.31,.411,0xe9e5db);
    core(X+d*1.967,low+1.045,Z+1.932,.114,2.091,.086,0x98836a,brushed);
    for(let k of [-1,1]){
      const x0=X+d*1.884;
      core(x0,(low+y+3.62)*.5,Z+1.724*k,.126,h+3.62,.181,0x827766,brushed)
    }
  }
  for(let j=0;j<=10;j++){
   const a=j===0?low+3.32:1.806+j*3.83;
   const b=j===10?y-.137:1.806+(j+1)*3.83;
   if(b-a<.08)continue;
   const mid=(a+b)*.5,slot=j===0?1.1:1.036+.139*sin(.51*j);
   wide(X,a+.116,Z+1.777,4.486,.235,.293,0xeee9df);
   for(let d of [-1,1]){
    const w=1.967-slot;
    wide(X+d*(slot+w/2),mid,Z+1.752,w,b-a,.164,0xa4a297);
    if(j===0)continue;
    for(let k=0;k<8;k++){
      const u=slot+.058+(w-.063)*k/8;
      core(X+d*u,mid,Z+1.925,.092,b-a-.139,.214,0xbcae98,ipe,0,[0,d*.26,0])
    }
    core(X+d*(slot-.021),mid,Z+1.808,.066,b-a-.021,.174,0xbab3a4,brushed)
   }
   core(X,a+.251,Z+1.903,4.22,.034,.075,0x4d5352,brushed)
  }
  // Broad, flat coping links to the roof lounge; its fascia wraps both
  // landing jambs. Two outriggers carry the overhang behind the bridge.
  wide(X,y+3.726,Z,5.844,.326,5.227,0xede9df);
  wide(X,y+3.487,Z,5.58,.163,4.97,0x957d63);
  bodyAt(X,Z,5.84,5.23,y+3.406,y+3.896,'roof');
  for(let d of [-1,1]){
   core(X,y+3.641,Z+d*2.64,5.814,.056,.047,0x938c7b,brushed);
   core(X,y+3.415,Z+d*2.404,5.338,.041,.053,light,lamp);
   wide(X+d*2.276,y+1.757,Z+.06,.257,3.548,3.535,0xdad5c8);
   bodyAt(X+d*2.276,Z+.06,.257,3.535,y,y+3.545,'wall');
   for(let j=0;j<6;j++)core(X+d*(.933+j*.165),y+1.787,Z+1.793,.088,3.336,.173,0xab9580,ipe)
  }
  shaftTrim.end();

  m.panel(X,low-.06,Z,4.55,.12,3.69,ivory,travertine);
  for(let s of [-1,1]){
    for(let j=1;j<=11;j++){
      const H=j===11?y:1.806+j*3.83;
      m.panel(X,H,Z+1.683*s,4.07,.122,.079,0x756e61)
    }
    m.face([X-1.89,low+3.34,Z+1.68*s],[X+1.89,low+3.34,Z+1.68*s],[X+1.89,y-.01,Z+1.68*s],[X-1.89,y-.01,Z+1.68*s],0x8fabb9,coreGlass);
    car.panel(s*1.77,1.41,0,.101,2.89,2.91,0xcaab83,oak);
    car.panel(s*1.66,1.02,0,.097,.081,2.8,gold,brushed);

    car.panel(0,2.53,s*1.373,3.44,.067,.05,light,lamp);

    for(let [H,side] of [[low,1],[y,-1]]){
      const door=group('层门',lift,s*.802,H,1.764*side),b=model(door,false);
      b.panel(0,1.39,0,1.599,2.78,.067,0x797e7b,brushed);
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
   m.panel(X,H+3.06,Z+1.749*side,4.16,.598,.42,0x535957,brushed);
   plaque(lift,0,H+3.052,side*1.971,side>0?'观景梯 · 空中花园':'观景梯 · 首层','BANYAN   /   '+(side>0?'RF    ↑':'01    ↓'),2.19,a,{bg:'#535957'});
   m.panel(X,H+1.68,Z-1.62*side,3.98,3.29,.067,0xb8dadc,coreGlass)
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
 D10.finish();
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
   lamp.emissiveIntensity=.312+night*1.61;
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
 return {root,homes:D10.homes,directory:D10.directory,visit:D10.visit,streetView104:D10.streetView104};
})();
