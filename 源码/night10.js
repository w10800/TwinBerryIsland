// 汐光集 · 海上花信. All coordinates in world metres. No light sources,
// depth writes, collisions, timers, or edits to the existing market meshes.
const Night10=(()=>{
 const {PI,sin,cos,min,max,abs,hypot}=Math,TAU=2*PI,mid=-500,base=1.714,deck=4.136;
 const smooth=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const wrap=(v,n)=>((v%n)+n)%n;
 function level(minutes=IslandClock.visual){
   if(!Number.isFinite(minutes))return 0;
   const m=wrap(minutes,1440);
   return smooth(1092,1118,m)*(1-smooth(1407,1425,m))
 }
 // Same room clock and period as Lantern9's unattended show. Clock changes
 // affect the daylight envelope only, never restart the choreography.
 const period=73;
 function phase(seconds=Trips.clock()){return Number.isFinite(seconds)?wrap(seconds,period)/period:0}
 function bloom(seconds=Trips.clock()){
   const a=phase(seconds)*period;
   return smooth(35,55,a)*(1-smooth(61,72.9,a))
 }
 const title='汐光花廊',id='nightPetals';
 const stations=[[920,base,mid],[948,base,mid],[977,base,mid],[994,base,mid],[1025,base,mid],[1049,base,mid],[1081,deck,mid]];
 const root=new T.Group();root.name='汐光集 · 海上花信';root.visible=false;scene.add(root);
 const U={tide:{value:0},intensity:{value:0},openPetals:{value:0},farM:{value:0},pixelH:{value:0},harbour:{value:1}};
 const vs=`
 uniform float tide,intensity,openPetals,farM,harbour;
 const float tau=6.28318530718;
 const vec3 champagne=vec3(1.,.638,.268), pearl=vec3(.78,.91,.98);
 const vec3 celadon=vec3(.173,.788,.824), rose=vec3(1.,.362,.39);
 float fadeAt(vec3 p){
   float d=length(cameraPosition-p);
   float pier=mix(1.,harbour,smoothstep(1051.,1084.,p.x));
   return intensity*pier*smoothstep(.55,2.,d)*(1.-smoothstep(.63*farM,farM,d));
 }
 float swell(float x){
   float a=(x-860.)*.0533-tide*2.;
   float crest=.5+.5*cos(a);
   return .15+.24*(.5+.5*cos(a*1.5+.65))+.61*crest*crest*crest;
 }
 vec3 palette(float ink){
   return ink<1.?mix(champagne,celadon,ink):ink<2.?mix(celadon,rose,ink-1.):mix(rose,pearl,ink-2.);
 }
 `;
 // Each batch has one vertex buffer per attribute, shared uniforms and a
 // single draw regardless of how many individual hems and petals it contains.
 function batch(name,vertexShader,fragmentShader,points=false,reflected=false){
   let xyz=[],a=[],b=[],ix=[];
   function add(p,v,w){xyz.push(...p);a.push(...v);b.push(...w);return xyz.length/3-1}
   function face(i,j,k,l){ix.push(i,j,k,i,k,l)}
   function seal(extra=1){
     const g=new T.BufferGeometry();
     for(let [key,data,n] of [['position',xyz,3],['a10',a,4],['b10',b,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
     if(!points)g.setIndex(ix);
     g.computeBoundingSphere();g.boundingSphere.radius+=extra;
     const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
       vertexShader:vs+'attribute vec4 a10;attribute vec2 b10;\n'+vertexShader,fragmentShader});
     m.forceSinglePass=true;m.toneMapped=false;
     const o=points?new T.Points(g,m):new T.Mesh(g,m);
     o.name=name;o.renderOrder=points?6:4;root.add(o);
     if(!reflected)mirrorExcluded.push(m);
     xyz=a=b=ix=null;return o
   }
   return {add,face,seal}
 }
 // Shallow scallop light and trailing filaments. Mode 0 follows masonry,
 // 1 is a suspended strand, 2 its wide diffusion, 3 the broken sea image.
 const line=batch('潮门、檐口与街灯 · 走光',`
   varying vec3 outTint; varying float across;
   void main(){
     vec3 p=position;
     float k=a10.z, f=a10.y,ink=b10.x;
     float rolling=swell(p.x+3.4*f+2.4*(p.z+500.));
     float pulse=.5+.5*cos(tau*f-3.*tide+p.x*.0692);
     float energy=.29+.83*rolling+.22*openPetals;
     if(k>.5&&k<2.5){
       float swing=smoothstep(.0,.16,f)*(.27+.73*sin(3.14159*f));
       p.y+=swing*(.46*sin(tide*2.-p.x*.133+p.z*.14)+openPetals*1.42);
       p.z+=.45*swing*cos(tide*2.+p.x*.21);
       energy*=.71+.61*pulse;
     }
     if(k<.5){
       // Staggered foot-to-crown washes on real posts, then the awnings.
       float stepUp=.5+.5*cos(3.*tide-.20*p.x-1.19*p.y-1.46*sign(p.z+500.));
       energy*=.73+.92*stepUp*stepUp*stepUp;
     }
     if(k>2.5){
       p.x+=.07*sin(tide*9.+p.z*7.);
       p.z+=.23*cos(tide*7.+p.x*3.);
       energy*=.58+.42*pulse;
     }
     outTint=mix(palette(ink),pearl,.17*pulse)*a10.w*energy*fadeAt(p);
     across=a10.x;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,`
   varying vec3 outTint; varying float across;
   void main(){
     float q=1.-abs(across);q*=q;
     gl_FragColor=vec4(outTint,q*(.52+.48*q));
   }`);
 function trace(n,point,axis,width,ink,brightness,kind=0){
   for(let i=0;i<=n;i++){
     const t=i/n,p=point(t),w=typeof width==='function'?width(t):width;
     const d=typeof axis==='function'?axis(t):axis;
     let j;
     for(let sign of [-1,1]){
       const v=p.map((u,k)=>u+sign*w*d[k]);
       j=line.add(v,[sign,t,kind,brightness],[ink,0])
     }
     if(i)line.face(j-3,j-2,j,j-1)
   }
 }
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
 function seam(n,fn,dir,w,c,v,kind=0){
   trace(n,fn,dir,w,c,v,kind);trace(n,fn,dir,w*4.3,c,v*.168,kind===1?2:kind)
 }
 // Street and deck levels exactly follow Lantern9.street / theatre, including
 // the first and last riser. Lighting is broken at every height discontinuity.
 for(let k of [-1,1]){
   for(let [x0,x1,y,d] of [[860,879,1.68,4.71],[879,1056,base,5.87],[1072,1095,deck,5.26],[1108,1115,2.156,2.47]]){
     seam(Math.ceil((x1-x0)/1.21),t=>[x0+(x1-x0)*t,y+.037,mid+k*d],Z,.098,k<0?.82:.08,.474)
   }
   for(let i=0;i<16;i++){
     const y=base+(i+1)*(deck-base)/16;
     trace(1,t=>[1056.04+i,y+.036,mid+k*(2.89+3.87*t)],X,.066,i%4===0?.08:.81,.65)
   }
   for(let i=0;i<12;i++){
     const y=deck+(i+1)*(2.156-deck)/12;
     trace(1,t=>[1095+(i+.874)*13/12,y+.036,mid+k*(1.91+t*1.264)],X,.081,i%3===0?.07:.87,.54)
   }
   // Both curved rims of the real tide gate.
   const arch=t=>{const z=-9.632+19.264*t;return [901+k*(3.396+.224*cos(z*.694)),7.718+.71*cos(z*PI/7.66)+.378*sin(z*.74),mid+z]};
   seam(32,arch,Y,.127,.087,.811);
   for(let s of [-1,1])seam(6,t=>[901+2.26*k-.445,2.39+4.19*t,mid+s*7.19],Z,.09,.85,.76)
 }
 // Six mirrored awnings. The longitudinal profile is the actual 14-piece
 // stall roof. Leave the five-metre centre sign completely legible.
 for(let booth=0;booth<3;booth++)for(let k of [-1,1]){
   const x=938+32*booth,ink=[.95,.09,1.96][(booth+(k>0?1:0))%3];
   for(let sign of [-1,1]){
     seam(8,t=>[x+sign*(2.61+5.28*t),5.347,mid+k*7.105],Y,.073,ink,.66);
     const profile=t=>[x+sign*8.064,6.058+1.438*sin(PI*t)+.287*cos(PI*t),mid+k*(20.417-12.831*t)];
     // Only the street-facing half is in this lighting precinct.
     seam(8,t=>profile((6+8*t)/14),Y,.103,ink,.73);
     trace(6,t=>[x+7.122*sign,1.99+3.61*t,mid+k*8.741],X,.127,ink,.51)
   }
   for(let j=0;j<22;j++){
     if(j>=7&&j<=14)continue;
     trace(4,t=>[x-7.921+.72*(j+t),5.204-.117*sin(t*PI),mid+k*7.108],Y,.044,.103,.871)
   }
   seam(16,t=>[x-7.98+15.96*t,5.858,mid+k*7.562],Y,.106,ink,.51);
   // Fine fan over each valance, floating just above the fabric.
   for(let j=0;j<11;j++)trace(3,t=>[x+(j-5)*1.41,5.402+.953*t,mid+k*(7.122+2.132*t)],X,.376,ink,.147)
 }
 for(let i=0;i<9;i++){
   const x=912+13.998*i,h=7.658+.291*sin(i*1.674);
   for(let k of [-1,1]){
     const z=mid+6.716*k;
     const spine=t=>[x,2.415+(h-2.29)*t,z-k*.11];
     seam(8,spine,X,.098,i%2?.836:.05,.67);
     // Two narrow filaments leading from the lantern finials into the vault.
     for(let s of [-1,1]){
       const u=t=>[x+s*(1.34*t+sin(t*PI)*1.323),h+.161+3.975*sin(t*PI*.5),z-k*6.716*t];
       trace(14,u,Y,.101,s<0?.84:2.57,.356,1)
     }
   }
 }
 // Floating silk grows from a paired wave, splitting towards the two
 // theatre wings instead of covering the aircraft at the centre of the bay.
 for(let k of [-1,1])for(let j=0;j<3;j++){
   const ribbon=t=>{
     const x=889+t*222,q=.135*(x-889)+j*.253;
     const fork=smooth(1024,1090,x);
     return [x,10.66+.86*sin(q+.8*k)+.63*cos(q*.412)+.347*j+2.2*fork,
       mid+k*(3.723+1.542*sin(q*.74)+j*.411+fork*5.4)]
   };
   seam(123,ribbon,Y,.115+j*.019,j===0?.03:j===1?.91:2.61,.492-j*.053,1)
 }
 // Broken colour on the actual water under the open-sided pier. Sea-facing
 // viewers also see the upper flowers reflected through the existing mirror.
 for(let k of [-1,1])for(let j=0;j<39;j++){
   const r=R8.hash(j,k),x=1108.52+6.1*r,z=mid+k*(7.5+5.74*R8.hash(j,44));
   trace(2,t=>[x,.053,z+(t-.5)*(1.03+1.8*r)],X,.071+.086*r,j%2?.833:.09,.273,3)
 }
 const tracery=line.seal(3);
 // Stencils picked out in the paving, cut into nested pearl rings, scalloped
 // lotus petals and a revolving map of the four winds. One batch, no textures.
 const ground=batch('潮汐花窗 · 石面投影',`
    varying vec2 q; varying vec3 warm,cool; varying float power,leaves;
    void main(){
      q=a10.xy;leaves=a10.z;
      float a=tide*b10.x+a10.w;
      q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
      warm=mix(champagne,rose,.39+.27*cos(a10.w+tide));
      cool=mix(celadon,pearl,.32+.13*sin(tide+a10.w));
      power=b10.y*(.38+.78*swell(position.x)+.15*openPetals)*fadeAt(position)*(1.-smoothstep(50.,84.,length(cameraPosition-position)));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,`
    varying vec2 q; varying vec3 warm,cool; varying float power,leaves;
    uniform float tide,openPetals;
    float silk(float x,float w,float blur){
      return 1.-smoothstep(w,w+blur,abs(x));
    }
    void main(){
      float r=length(q),a=atan(q.y,q.x+.00001);
      float b=clamp(fwidth(r)*.8,.006,.046);
      float fan=.5+.5*cos(a*leaves);
      float petal=.265+.476*fan+.047*openPetals;
      float pearl=.145+.263*(.5+.5*cos(a*leaves+3.14159));
      float outer=silk(r-.887,.005,b)+.43*silk(r-.923,.003,b);
      float rim=silk(r-petal,.008,b*1.67)+.47*silk(r-.878*petal,.005,b);
      float bud=silk(r-pearl,.011,b*1.41)+.4*silk(r-.163,.006,b);
      float pool=max(0.,1.-r*r);
      float fingers=(.5+.5*cos(a*leaves*3.+tide*2.))*(1.-smoothstep(.685,.887,r))*smoothstep(.32,.62,r);
      vec3 dye=cool*(.34*rim+pool*pool*.073+.079*fingers)+warm*(.362*bud+.353*outer+.37*max(0.,1.-6.*r));
      gl_FragColor=vec4(dye,power);
    }`);
 function projection(x,y,z,r,leaves,angle,speed,power){
   let j;
   for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])j=ground.add([x+a*r,y+.044,z+b*r],[a,b,leaves,angle],[speed,power]);
   ground.face(j-3,j-2,j-1,j)
 }
 for(let i=0;i<13;i++){
   const x=890+i*13.94;
   projection(x,base,mid,i%3===0?3.088:2.236,i%2?6:8,i*.419,i%2?1:-1,.864)
 }
 for(let x of [938,970,1002])for(let k of [-1,1])projection(x,base,mid+k*4.671,1.939,6,k*x*.016,k,.945);
 for(let x of [1077,1086,1112])projection(x,x===1112?2.156:deck,mid,2.812,8,x*.713,1,.8);
 const carpet=ground.seal();
 // Curved silk petals use real depth. A tapered cross-section bends back
 // at the tip. The small flowers orbit the main blooms on offset ellipses.
 const garden=batch('流光绢花 · 回旋与绽放',`
   varying vec3 tint,edge; varying vec2 uv10; varying float lift;
   void main(){
     float t=a10.x,side=a10.y,a=a10.z,r=a10.w;
     float seed=b10.x,layer=b10.y;
     vec3 p=position;
     float wave=swell(p.x);
     float outwards=.34+.27*wave+.39*openPetals;
     float rot=tide+seed;
     if(layer>1.5){
       p+=vec3(2.42*cos(rot),1.26*sin(2.*rot),3.25*sin(rot));
       rot=-2.*tide+seed;
     }
     float direction=mod(floor(seed*7.),2.)<1.?1.:-1.;
     float theta=a+rot*direction+.37*t*t+.19*sin(tide*2.+seed+t);
     float len=.024+t*(.67+.368*outwards);
     float cut=sin(t*3.141593);
     float halfW=side*(.013+.29*cut+.072*t)*(.68+.32*outwards);
     float roll=.12+.24*cos(seed+tide);
     vec3 left=vec3(sin(roll),.0,cos(roll));
     vec3 up=normalize(vec3(.54+.23*sin(seed+tide),.92,-.06));
     vec3 centre=normalize(cross(left,up));
     vec3 axis=cos(theta)*left+sin(theta)*up;
     vec3 breadth=cos(theta)*up-sin(theta)*left;
     float bowl=.36*t*(1.-outwards)+.255*cut+.132*side*side*t+.132*t*layer;
     float flow=.38*sin(tide*2.+seed);
     p+=r*(axis*len+breadth*halfW+centre*bowl);
     p.y+=flow+.77*openPetals;
     p.z+=sin(seed*4.1+tide)*1.351;
     float aInk=.5+.5*cos(seed+tide+a*.42);
     vec3 silk=mix(celadon,rose,smoothstep(.14,.93,aInk));
     tint=mix(silk,pearl,.13+.37*(1.-t));
     edge=mix(champagne,pearl,.16+.57*aInk);
     float d=length(cameraPosition-position);
     float local=1.-.89*smoothstep(24.,82.,d);
     lift=(.391+.431*wave+.31*openPetals)*fadeAt(p)*local;
     uv10=vec2(t,side);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,`
   varying vec3 tint,edge; varying vec2 uv10; varying float lift;
   void main(){
     float t=uv10.x,x=abs(uv10.y);
     float rim=1.-smoothstep(.008,.133,min(1.-x,1.-t));
     float vein=1.-smoothstep(.0,.073,x);
     float fan=.5+.5*cos(uv10.y*22.142+t*2.);
     float centre=(1.-t)*(1.-t);
     float body=(.113+.042*fan+.104*x*x);
     gl_FragColor=vec4(tint*body+edge*(.384*rim+.177*vein+.145*centre),lift);
   }`,false,true);
 const dust=batch('海萤 · 细蕊与余晖',`
   uniform float pixelH;
   varying vec3 tint;
   void main(){
      vec3 p=position;
      float s=a10.x,move=a10.y,r=a10.z;
      float k=tide+s;
      if(move>.5){
        p.y+=.65*sin(2.*k)+openPetals*1.384;
        p.z+=.72*cos(k);
        p.x+=.84*sin(k);
      }
      float wave=swell(p.x);
      float gate=.66+.34*cos(k*2.+p.x*.261);
      tint=palette(a10.w)*b10.x*gate*(.52+wave*.65+.41*openPetals)*fadeAt(p)*(1.-smoothstep(54.,91.,length(cameraPosition-p)));
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(r*pixelH*projectionMatrix[1][1]/max(1.2,-v.z),1.2,46.);
   }`,`
   varying vec3 tint;
   void main(){
     vec2 u=gl_PointCoord-.5;
     float d=dot(u,u);
     float k=1.-smoothstep(.0,.238,d);
     gl_FragColor=vec4(tint,(.68*exp(-141.*d)+.17*k*k*k)*k);
   }`,true);
 function spark(x,y,z,seed,move,r,c,v){dust.add([x,y,z],[seed,move,r,c],[v,0])}
 function flower(p,r,seed,satellite=false){
   const rows=satellite?5:7,cols=satellite?2:4;
   for(let l=0;l<(satellite?1:2);l++){
     const count=satellite?5:l?6:8;
     for(let i=0;i<count;i++){
       const a=TAU*i/count+l*.492;
       for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
         const v=garden.add(p,[j/rows,2*k/cols-1,a,r*(l?.637:1)],[seed,satellite?2:l]);
         if(j&&k)garden.face(v-cols-2,v-cols-1,v,v-1)
       }
     }
   }
   if(!satellite){
     spark(...p,seed,1,1.821,.314,.869);
     for(let i=0;i<46;i++){
       const a=i*2.399963,b=R8.hash(i,Math.floor(p[0]))*r*1.3;
       spark(p[0]+b*.371*sin(a),p[1]+sin(a)*b,p[2]+cos(a)*b,i*.319,1,.113+.254*R8.hash(i,38),i%4?.036:.937,.83)
     }
   }
 }
 for(let [i,[x,y,z,r]] of [[891,11.34,0,2.7],[919,10.487,0,3.38],[938,11.7,-1.21,3.926],
   [951,11.11,2.36,2.14],[970,12.03,0,4.484],[984,10.359,-1.39,2.822],[1002,11.627,1.19,4.116],
   [1020,11.79,-1.294,3.042],[1040,12.843,0,5.563],[1060,13.354,0,4.408],
   [1080,13.851,-8.6,3.143],[1080,13.851,8.6,3.143],[1109,11.394,-9.77,2.45],[1109,11.394,9.77,2.45]].entries()){
   const p=[x,y,mid+z];
   flower(p,r,i*.781);
   if(r>3.58)for(let a of [-1,1])flower([x+2.8*a,y+.94,mid+z+a*2.656],r*.377,i*.774+a*PI*.5,true)
 }
 for(let j=0;j<9;j++){
   const x=912+j*13.998,h=7.836+.291*sin(j*1.674);
   for(let k of [-1,1]){
     spark(x,h,mid+6.716*k,j+.61*k,0,1.53,.07,.857);
     for(let i=0;i<12;i++){
       const u=R8.hash(j,i);
       spark(x+12.58*u,5.242+3.778*R8.hash(i+8,j),mid+k*(4.47+1.323*cos(i)),i+j,1,.092+.198*u,i%3?.916:.04,.73)
     }
   }
 }
 const petals=garden.seal(9),pollens=dust.seal(3);
 const layers=[tracery,carpet,petals,pollens],view=new T.Vector3();
 // Fast bounds check before reading the network clock. No animation loop,
 // uploads, shader draws or avatar work in daylight or outside this district.
 let lastClock=-1e5,curtain=1;
 function refresh(camera,q){
   const p=camera.position;
   const dx=max(0,860-p.x,p.x-1115),dz=max(0,abs(p.z-mid)-15),dy=max(0,p.y-18);
   const range=q===0?82:q===1?112:149;
   if(dx*dx+dz*dz+dy*dy>=range*range||p.y< -1.63){root.visible=false;U.intensity.value=0;return}
   const strength=level();
   root.visible=strength>.001;U.intensity.value=strength;
   if(!root.visible)return;
   // Reject the whole precinct when all of it is behind the viewer.
   const f=camera.getWorldDirection(view);
   if((987.5-p.x)*f.x+(10.-p.y)*f.y+(mid-p.z)*f.z+128.*abs(f.x)+11.*abs(f.y)+16.*abs(f.z)<0){
     root.visible=false;return
   }
   const clock=Trips.clock(),s=Trips.active;
   U.tide.value=TAU*phase(clock);
   U.openPetals.value=bloom(clock);U.pixelH.value=canv.height*.81;U.farM.value=range;
   const concert=s?.kind==='lantern'||s?.kind==='lanternEdit'||Trips.peer()?.kind==='lantern';
   const dt=clock-lastClock,goal=concert?.043:1;
   curtain+=(goal-curtain)*(dt<0||dt>1?1:1-Math.exp(-dt*3.1));
   lastClock=clock;U.harbour.value=curtain*(.446+.554*U.openPetals.value);
   // Decorative particles and small floor stencils are not required at range.
   const dist=dx*dx+dz*dz+dy*dy;
   carpet.visible=dist<86*86;
   pollens.visible=q>0&&dist<94*94;
   petals.visible=tracery.visible=true
 }
 detailCallbacks.push(refresh);
 function watch(){
   if(level()<.002){toast('汐光花廊每天 18:30 至 23:45 亮灯。');return}
   let selfie=false,wide=false,greet=0;
   const s={kind:'nightPetals',title,buttons:[
     ['KeyC',()=>selfie?'环顾':'合影',()=>{selfie=!selfie;s.pan=s.tilt=0;act=-1;greet=s.t+1.84}],
     ['KeyQ',()=>wide?'近景':'广角',()=>{wide=!wide;act=-1}],
     ['KeyF','留影',()=>Trips.snapshot('汐光集 · 海上花信')],
     ['KeyE','返回步道',()=>Trips.leave(true),'main']
   ]};
   let act=-1;
   s.tick=()=>{
     const age=period*phase(),part=level()<.002?4:age<19?0:age<38.4?1:age<61?2:3;
     if(part!==act){
       Trips.status(['初潮 · 花窗引路','听海 · 逐浪灯阵','花信 · 群花回旋','归帆 · 海萤渐落','今夜已散场'][part],
         part===4?'18:30 再来赏花 · E 返回步道':'拖动环顾 · C 切换合影 · F 收进纪念册');
       act=part
     }
   };
   s.enter=()=>s.tick();
   s.lens=()=>{
     const a=PI/2+s.pan;
     if(!selfie)Trips.camera(P.x,P.y+1.61,P.z,a,.248+s.tilt,wide?83:63);
     else{
       // The camera tracks both real visitors when they are standing
       // together. Do not move a partner or create a copy of the actor.
       const b=state.peer,paired=b&&abs(b.y-P.y)<.41&&hypot(b.x-P.x,b.z-P.z)<3.02;
       const x=paired?(P.x+b.x)*.5:P.x,z=paired?(P.z+b.z)*.5:P.z;
       const dx=-sin(a),dz=cos(a),h=P.y+1.376;
       let r=wide?4.66:paired?4.262:3.856;
       for(let q=.24;q<=r+.139;q+=.14){
         const d=min(q,r);
         if(!cameraClear(x+d*dx,h,z+d*dz,.143)){r=max(.35,d-.21);break}
       }
       Trips.camera(x+r*dx,h,z+r*dz,a,.064+clamp(s.tilt,-.55,.71),wide?70:57)
     }
   };
   s.cast=t=>{
     if(selfie){
       const a=partnerModels[state.seat];
       a.root.visible=true;a.root.position.set(P.x,P.y,P.z);a.root.rotation.set(0,-PI/2-s.pan,0,'YXZ');
       a.pose(t,0,s.t<greet,'',-.018,false);
       ownGround.visible=true;ownGround.position.set(P.x,P.y+.051,P.z)
     }
   };
   s.free=()=>{partnerModels[state.seat].root.visible=false;ownGround.visible=false};
   Trips.begin(s)
 }
 const [u,y,v]=stations[2];
 Trips.point(id,title,u,y,v,PI/2,.262,'每天 18:30 至 23:45，沿汐光集步道向东看群花盛放。按 E 环顾或合影，海台可另行编排无人机。',3.31);
 const actions=stations.map(([x,y,z])=>R8.action(x,y,z,3.24,'汐光花廊 · 赏灯与合影',watch,
   ()=>abs(P.x-x)<3.25&&abs(P.y-y)<.71&&level()>.002,-.318));
 return {root,level,phase,bloom,stations,actions,period,id,layers}
})();
