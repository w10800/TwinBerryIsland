// Blueberry east shore · daylight stalls and an illuminated evening market.
// The paths, collisions, lanterns and performance all live in world metres.
// Local X points to the ocean, local Z runs along the beach.
const Lantern9=(()=>{
 const {group,draw,model,phong,ipe,oak,wool,plain,brushed,travertine,
        luminous,floor,plaque,action,lerp:L,smooth:S,hash}=R8;
 const root=group('汐光集 · 东海岸'),save=frame.clone();setFrame();
 const sand=0xe9d8b4,chalk=0xf8f1df,ash=0xcfa379,teak=0x955739,cedar=0x6b4737,copper=0xb88759,
  brass=0xe3b77a,grill=0x263639,slate=0x344c53,jade=0x1f635d,blue=0x204c6b,coral=0xbd5136,
  poppy=0xe96b47,plum=0x985470,honey=0xfec36c,nightInk=0x142f3b;
 const road=1.68,base=1.714,deck=1.796,top=4.136,lower=2.156,centre=-500;
 const points=[],fixtures=[],lamps=[],glints=[],lights=[],vapor=[],seating=[],dining=[],instances=new Map();
 let seed=13695;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rnd=(a,b)=>L(a,b,random()),pick=a=>a[Math.floor(random()*a.length)];
 const anchors=[['nightSea','朝汐鱼铺',938,-514,0,'farmers',blue,'F I S H   M A R K E T','买鲜鱼、椰子油和海盐，也可以选一篮本地食材。'],
   ['nightCraft','海盐手作',938,-486,PI,'craft',coral,'S A L T   A T E L I E R','在手作台做海盐皂，挑选岛上工坊的材料。'],
   ['nightGrill','炭火小馆',970,-514,0,'restaurant',coral,'C H A R C O A L   G R I L L','在前台挑便当和饮品，或去左侧点海鲜套餐，晚点再去看表演。'],
   ['nightTea','莓屿茶饮',970,-486,PI,'cafe',jade,'B E R R Y   C A F É','喝咖啡、吃甜点，也可以打包去海边。'],
   ['nightGift','潮玩灯铺',1002,-514,0,'mall',jade,'L I G H T   S H O P','选一盏星图小夜灯或纪念品，带回岛上的家。'],
   ['nightDye','染灯工坊',1002,-486,PI,'dye',plum,'P A P E R   L A N T E R N','亲自为廊下的花灯配色、选纹样，试亮后挂上灯架。']];
 const bulb=phong('汐光集 · 低压灯珠',0xffe7c2,55,0x66543c,{emissive:0xffa951,emissiveIntensity:.115});
 const ceramic=phong('汐光集 · 盐釉',0xffffff,88,0x826f63);
 const pearl=phong('汐光集 · 擦纹黄铜',0xffffff,78,0x928064);
 const matt=phong('汐光集 · 泥坯',0xffffff,19,0x32362b);
 const coaster=phong('汐光集 · 船板',0xffffff,31,0x31322c);
 const box=new T.BoxGeometry(),round=new T.SphereGeometry(1,12,8),chip=new T.IcosahedronGeometry(1,0);
 const cylinder=new T.CylinderGeometry(1,1,1,16),tube=new T.CylinderGeometry(1,1,1,8),cone=new T.CylinderGeometry(1,.613,1,12);
 const ring=new T.TorusGeometry(1,.116,6,20).rotateX(PI/2),rope=new T.TorusGeometry(1,.042,5,20).rotateX(PI/2);
 const tile=new T.PlaneGeometry(1,1).rotateX(-PI/2),origin=new V(),size=new V(),rotation=new T.Quaternion(),euler=new T.Euler();
 const shadow=new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,opacity:.617,depthWrite:false});
 const stageFrame=new T.Matrix4();
 function world(x,y,z){return new V(x,y,z).applyMatrix4(frame)}
 function region(name,x,z,a,r,detail=130){
   const area=group(name,root,x,0,z,a),close=group('近景 · '+name,area);
   R8.visibility(area,x,4,z,r);R8.visibility(close,x,3,z,detail);
   const m=model(area),n=model(close);
   setFrame(x,z,a/rad);
   return {area,close,m,n,end(){m.end();n.end();setFrame()}}
 }
 // Repeated furniture, fruit, crockery and bottles share their geometry.
 // The three spatial buckets keep distant displays out of close views.
 function inst(geo,material,x,y,z,w,h,d,tint,axis=null,cast=true,range=77){
   if(!(w>0&&h>0&&d>0))return;
   const q=axis?.isQuaternion?axis:axis?rotation.setFromEuler(euler.set(...axis,'YXZ')):rotation.identity();
   const tr=new T.Matrix4().compose(origin.set(x,y,z),q,size.set(w,h,d)).premultiply(frame);
   const b=Math.floor((tr.elements[12]-857)/88),key=[geo.id,material.id,b,+cast,range].join('/');
   let entry=instances.get(key);
   if(!entry)instances.set(key,entry={geo,material,transforms:[],colors:[],cast,range});
   entry.transforms.push(tr);entry.colors.push(tint)
 }
 function flush(){
   for(let {geo,material,transforms,colors,cast,range} of instances.values()){
     const m=new T.InstancedMesh(geo,material,transforms.length);
     m.name='汐光集 · '+(material.name||'陈设');m.castShadow=cast&&!material.transparent;
     m.receiveShadow=!material.transparent;
     for(let i=0;i<transforms.length;i++){m.setMatrixAt(i,transforms[i]);m.setColorAt(i,color(colors[i]))}
     m.computeBoundingSphere();root.add(m);
     const b=m.boundingSphere;
     R8.visibility(m,b.center.x,b.center.y,b.center.z,b.radius+range)
   }
   instances.clear()
 }
 function beam(a,b,r,tint,mat=pearl,far=133){
   let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=hypot(dx,dy,dz);if(h<.0001)return;
   const axis=rotation.setFromUnitVectors(Y,origin.set(dx,dy,dz).normalize());
   inst(tube,mat,(b[0]+a[0])*.5,(b[1]+a[1])*.5,(b[2]+a[2])*.5,r,h,r,tint,axis,true,far)
 }
 const stain=(x,y,z,w,d,shade=0x19231e)=>inst(tile,shadow,x,y+.015,z,w,1,d,shade,null,false,117);
 // Small fixtures and the silk lamps are recorded in the same frame as
 // their visible housing. The fixtures list does not include the halos.
 function fixture(x,y,z,r,p,c=honey,d=.5){
   const v=world(x,y,z);fixtures.push([v.x,v.y,v.z,r,p,c,d])
 }
 function halo(x,y,z,r,p,c=honey){
   const v=world(x,y,z);glints.push([v.x,v.y,v.z,r,p,c]);
   fixture(x,y,z,min(5.3,1.97*r),p*1.89,c,.34)
 }
 const suspension=group('汐光集 · 拉索与吊件',root),hangers=model(suspension,false);
 function link(a,b,w=.017,c=grill){
   hangers.pole(world(...a).toArray(),world(...b).toArray(),w,c,plain,6)
 }
 function drop(x,y,z,top){
   link([x,y-.008,z],[x,top,z],.015,cedar);
   link([x,y-.006,z],[x,y+.049,z],.034,brass)
 }
 function pool(x,y,z,w,d,tint=honey,level=.34){
   const tr=new T.Matrix4().makeScale(w,1,d).setPosition(x,y+.026,z).premultiply(frame);
   lights.push([tr,tint,level])
 }
 function shelf(m,x,z,w,d,bottom,height,tint,mat=oak,kind='structure',r=0,a=0){
   m.panel(x,bottom+.5*height,z,w,height,d,tint,mat,r,[0,a,0]);
   bodyAt(x,z,w,d,bottom,bottom+height,kind,a/rad)
 }
 function deckAt(m,x,z,w,d,y,mat=travertine,tint=sand,h=.186){
   m.panel(x,y-h*.5,z,w,h,d,tint,mat);
   floor(x,z,w,d,y,h)
 }
 function rail(m,a,b,y,h=1.039){
   const d=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(d/2.468);
   railBody(a,b,.095,y-.061,y+h+.056);
   for(let i=0;i<=n;i++){
     const x=L(a[0],b[0],i/n),z=L(a[1],b[1],i/n);
     m.panel(x,y+h*.5,z,.075,h,.075,slate,brushed);
     m.panel(x,y+.084,z,.114,.162,.114,copper,brushed)
   }
   for(let j of [.324,.651,1]){
     let a3=[a[0],y+h*j,a[1]],b3=[b[0],y+h*j,b[1]];
     m.pole(a3,b3,j===1?.048:.014,j===1?ash:brass,j===1?ipe:brushed,7)
   }
 }
 function name(id,title,x,y,z,yaw,pitch,desc,r=4){
  Trips.point(id,title,x,y,z,yaw,pitch,desc,r);points.push({id,title,x,y,z,yaw,pitch,desc})
 }
 function tie(x,y,z,r,ink=coral,personal=false){
   // Pivot on the fixed lower end of the suspension pin.
   const v=world(x,y,z);
   lamps.push([v.x,v.y,v.z,r,ink,personal,random()*TAU]);
   if(r>.25)glints.push([v.x,v.y-1.045*r,v.z,6.43*r,.497,ink])
 }
 function string(A,B,num,sag,colors,scale=1){
   const step=(t)=>[L(A[0],B[0],t),L(A[1],B[1],t)-sag*4*t*(1-t),L(A[2],B[2],t)];
   // Make every hanger a vertex of the actual sagging wire. No arc/chord
   // mismatch, and no loose lamps after the near-detail group disappears.
   let last=A;
   for(let j=0;j<num;j++){
    let p=step((j+.5)/num),r=scale*(j%2?.268:.331);
    link(last,p,.019);last=p;
    const [x,y,z]=p;
    drop(x,y-.093,z,y);
    tie(x,y-.093,z,r,colors[j%colors.length])
   }
   link(last,B,.019)
 }
 const tones=[
  ['珊瑚朱',0xf77552,0xffc47e,0xffefd3],['紫藤',0xbe95ff,0xff93c1,0xffdfaf],
  ['青瓷',0x56e0dd,0x80baff,0xb0ffdf],['蜜金',0xffb339,0xffe6ac,0xf68d5c],
  ['双莓',0xff536b,0x6d99ff,0x9bffb3],['珍珠白',0xe8feff,0x8de6ff,0xffead3]
 ];
 const dayBright={value:0},midnight={value:0};
 // Counter shifts wrap at midnight. The assistants have a separate,
 // shorter shift in HouseTeams103. Neither one gates a transaction.
 const shifts36=anchors.map(([id,title,x,z,angle,service],i)=>({
   id,title,x,z,angle,service,open:388+8*i,close:25+2*i
 }));
 const onShift36=(i,m)=>m>=shifts36[i].open||m<shifts36[i].close;
 const work36={north36:{value:new V(1,1,1)},south36:{value:new V(1,1,1)}};
 const lighting36=`
   uniform vec3 north36,south36;
   float taskLight36(vec3 p){
     vec3 column=abs(p.x-vec3(938.,970.,1002.));
     vec3 row=p.z< -500.?north36:south36;
     float depth=abs(p.z+500.);
     return 1.-dot(1.-row,1.-smoothstep(vec3(7.5),vec3(9.),column))*
       smoothstep(6.84,8.03,depth)*(1.-smoothstep(19.,20.8,depth));
   }`;
 const coals36=luminous.clone();
 coals36.name='炭火小馆 · 炉床';
 let marketTraffic=0;
 let pendants,silkNear,silkFar;
 function paintLanterns(){
   // Rolled silk, narrow bamboo ribs, a brass cap and a weighted silk tassel
   // are one indexed mesh, rendered once per group of lanterns.
   const shape=[[0,.057,1],[-.091,.092,1],[-.144,.307,1],[-.246,.336,1],
     [-.307,.322,0],[-.384,.633,0],[-.527,.852,0],[-.786,.974,0],
     [-1.024,1,0],[-1.256,.971,0],[-1.451,.904,0],[-1.632,.776,0],
     [-1.766,.526,0],[-1.826,.338,1],[-1.924,.291,1],[-1.977,.142,1],
     [-2.011,.052,1],[-2.133,.093,2],[-2.192,.125,2],[-2.892,.179,2]];
   const p=[],ink=[],ix=[],n=24;
   for(let j=0;j<shape.length;j++)for(let i=0;i<=n;i++){
     const [y,r,part]=shape[j],a=i/n*TAU,k=j*(n+1)+i,r1=r*(part===0&&i%2?.955:1);
     p.push(cos(a)*r1,y,sin(a)*r1);
     ink.push(i/n,(y+.29)/-1.525,part);
     if(j&&i)ix.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('cloth',new T.Float32BufferAttribute(ink,3));g.setIndex(ix);g.computeVertexNormals();
   const mat=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{...work36,solar:fx.dir,clock:waveTime,lit:dayBright,dark:midnight,fibre:{value:islandTextures.fabric},chosen:{value:new T.Color(0xf77552)},tiePattern:{value:0},sampleLit:{value:-1},wake:{value:new T.Vector2(0,-100)}},
    vertexShader:lighting36+`attribute vec3 cloth;attribute vec2 hueFlag;
     uniform float clock,tiePattern;
     uniform vec3 chosen;uniform vec2 wake;
     varying vec3 lightInk,normalA,seedA;
     varying vec2 customA;
     void main(){
       float phase=clock*1.37+hueFlag.x;
       vec3 p=position;
       float sway=.041*sin(phase)+.024*cos(.63*phase);
       p.x+=p.y*sway;
       p.z+=p.y*.027*sin(phase*1.27);
       if(cloth.z>1.5)p.x+=.065*sin(clock*3.+p.y*2.12+hueFlag.x);
       vec3 bolt=instanceMatrix[3].xyz;
       float run=abs(abs(bolt.x-wake.x)+.375*abs(bolt.z+500.)-wake.y);
       float wash=(1.-smoothstep(1.,11.,run))*(1.-hueFlag.y);
       lightInk=mix(instanceColor,chosen,hueFlag.y+.81*wash)+vec3(.48,.235,.065)*wash;
       lightInk*=mix(taskLight36(bolt),1.,hueFlag.y);
       normalA=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
       seedA=cloth;customA=vec2(hueFlag.y,tiePattern);
       gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.);
     }`,
    fragmentShader:`uniform float lit,dark,sampleLit;uniform vec3 solar;uniform sampler2D fibre;
     varying vec3 lightInk,normalA,seedA;varying vec2 customA;
     void main(){
       vec3 sky=normalize(normalA);
       float sun=.19+(.66-.62*dark)*max(.0,dot(solar,sky))+.136*sky.y;
       float u=seedA.x,v=seedA.y,k=seedA.z;
       vec3 tone=pow(max(vec3(.0001),lightInk),vec3(.45455));
       float rib=smoothstep(.413,.499,abs(fract(u*12.)-.5));
       float weft=texture2D(fibre,seedA.xy*vec2(1.74,.74)).g;
       float weave=.854+.17*weft+.061*cos(v*81.);
       float band=1.-smoothstep(.008,.018,abs(abs(v-.5)-.374));
       float stamp=0.;
       if(customA.x>.5){
         if(customA.y<.5)stamp=smoothstep(.913,.992,cos(v*23.+sin(31.416*u)*2.1));
         else if(customA.y<1.5)stamp=smoothstep(.44,.512,cos(44.*u+v*8.)*cos(v*22.));
         else stamp=smoothstep(.796,.934,cos(u*50.265-.73*cos(v*20.))+sin(v*18.));
       }
       float border=clamp(band+stamp*.82,.0,1.);
       vec3 china=mix(tone,vec3(.972,.778,.354),border);
       vec3 day=china*sqrt(max(.22,sun))*weave;
       float windowSilk=1.-smoothstep(.018,.545,abs(v-.526));
       vec3 warm=china*(.626+.523*windowSilk)*weave+vec3(.134,.073,.031)*windowSilk;
       warm=mix(warm,vec3(1.,.815,.446),.183*windowSilk);
       warm/=1.+.48*max(0.,max(warm.r,max(warm.g,warm.b))-.943);
       float glow=sampleLit<.0?lit:mix(lit,sampleLit,customA.x);
       vec3 color=mix(day,warm,glow);
       color*=1.-.256*rib;
       if(k>.53&&k<1.7)color=vec3(.43,.277,.146)*(.66+sun+.422*lit);
       if(k>1.7)color=china*(.32+.38*sun+.39*lit)*(.775+.216*cos(187.*u));
       gl_FragColor=vec4(color*(1.-.047*dark),1.);
     }`
   });
   // One separate sway phase and one player-dye flag for every paper shade.
   const flags=new Float32Array(lamps.length*2);
   const m=new T.InstancedMesh(g,mat,lamps.length);
   lamps.forEach(([x,y,z,r,t,personal,a],i)=>{
     flags[2*i]=a;flags[2*i+1]=+personal;
     m.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(x,y,z));m.setColorAt(i,color(t))
   });
   g.setAttribute('hueFlag',new T.InstancedBufferAttribute(flags,2));
   // Keep the very same hanging point, dye, tassel and instance buffers
   // on approach. Only the indices change beyond the whole market.
   silkNear=g;silkFar=new T.BufferGeometry();
   for(const [id,attribute] of Object.entries(g.attributes))silkFar.setAttribute(id,attribute);
   const coarse=[],rows=[0,2,4,6,8,10,12,14,16,18,19];
   for(let j=1;j<rows.length;j++)for(let k=0;k<n;k+=2){
     const a=rows[j-1]*(n+1)+k,b=rows[j]*(n+1)+k;
     coarse.push(a,b,b+2,a,b+2,a+2)
   }
   silkFar.setIndex(coarse);silkFar.computeBoundingSphere();
   m.name='绢灯与铜扣';m.computeBoundingSphere();root.add(m);pendants=m
 }
 function footlight(){
   const geo=new T.BufferGeometry(),p=[],sizes=[],c=[];
   for(let [x,y,z,r,alpha,tint] of glints){
    p.push(x,y,z);sizes.push(r,alpha);
    const a=new T.Color(tint).lerp(new T.Color(0xff982a),.446).convertLinearToSRGB();
    c.push(a.r,a.g,a.b)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('power',new T.Float32BufferAttribute(sizes,2));
   geo.setAttribute('lightInk',new T.Float32BufferAttribute(c,3));
   const glow=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{...work36,lit:dayBright,pixels:{value:719}},
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:lighting36+`attribute vec2 power;attribute vec3 lightInk;uniform float lit,pixels;
     varying vec3 tint;
     void main(){
       vec4 pt=modelViewMatrix*vec4(position,1.);
       tint=lightInk*power.y*lit*smoothstep(.62,1.92,-pt.z)*(1.-smoothstep(36.,81.,-pt.z));
       tint*=taskLight36(position);
       pt.z+=min(.55,power.x*.159);
       gl_Position=projectionMatrix*pt;
       gl_PointSize=clamp(pixels*power.x/max(1.,-pt.z),1.,218.);
     }`,
    fragmentShader:`varying vec3 tint;
     void main(){
      float d=length(gl_PointCoord-.5);
      float k=(.37*exp(-92.*d*d)+.244*exp(-20.*d*d))*(1.-smoothstep(.34,.49,d));
      gl_FragColor=vec4(tint,k);
     }`
   }));
   glow.renderOrder=7;glow.name='绢灯透光';root.add(glow);
   const g=new T.PlaneGeometry(2,2).rotateX(-PI*.5);
   const mat=new T.ShaderMaterial({
    uniforms:{lit:dayBright,grit:{value:lut}},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`uniform float lit;varying vec2 uvW; varying vec3 tint;
     varying vec3 pt;
     void main(){uvW=position.xz;pt=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      tint=instanceColor*lit;
      gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
     }`,
    fragmentShader:`uniform sampler2D grit;varying vec2 uvW;varying vec3 tint,pt;
     void main(){
      float f=max(.0,1.-dot(uvW,uvW)),n=texture2D(grit,pt.xz*.47).g;
      gl_FragColor=vec4(tint,f*f*(.76+.423*n));
     }`
   });
   const wash=new T.InstancedMesh(g,mat,lights.length);
   lights.forEach(([tr,tint,alpha],i)=>{
     const c=color(tint).lerp(color(0xffe5ad),.21).convertLinearToSRGB().multiplyScalar(alpha*.28);
     wash.setMatrixAt(i,tr);wash.setColorAt(i,c)
   });
   wash.computeBoundingSphere();wash.renderOrder=2;wash.name='步道 · 灯影';root.add(wash);
   detailCallbacks.push(camera=>{
    const eye=camera.position,r2=(eye.x-1000)**2+(eye.z-centre)**2+eye.y*eye.y;
    root.visible=r2<762**2&&eye.y> -1.9;
    suspension.visible=pendants.visible=r2<196**2;
    if(pendants.visible){
      const dx=max(0,897-eye.x,eye.x-1117),dz=max(0,abs(eye.z-centre)-35);
      const limit=pendants.geometry===silkNear?39:34;
      pendants.geometry=dx*dx+dz*dz+(eye.y-6)**2<limit*limit?silkNear:silkFar
    }
    glow.visible=dayBright.value>.007&&pendants.visible;wash.visible=dayBright.value>.018&&r2<271**2;
    glow.material.uniforms.pixels.value=canv.height*.517*camera.projectionMatrix.elements[5]
   })
 }
 // The headland stays connected to the avenue when viewed from across
 // the bay. Keep piers below the lamps as the nearby shop interiors fade.
 function offshore(){
   function district(x,radius,name){
     return model(R8.visibility(group(name),x,4,centre,3900,radius),false)
   }
   const m=district(970,571,'汐光大道 · 远景');
   m.panel(970.5,1.52,centre,172,.365,16,sand);
   for(let k of [-1,1]){
     m.panel(969.5,1.52,centre+15*k,103,.365,14,ash);
     m.panel(1037.35,1.52,centre+23*k,32.7,.365,30,ash);
     m.panel(1037.35,5.69,centre+23*k,27,.276,25,k<0?sand:chalk)
   }
   for(let [id,name,x,z] of anchors){
     m.panel(x,3.681,z,19.87,4.11,11.54,teak);
     for(let k of [-1,1])m.panel(x,6.19,z+k*3,22.54,.357,7.166,slate,plain,0,[k*.218,0,0])
   }
   m.end();
   const pier=district(1090,643,'逐浪 · 远景');
   pier.panel(1064,2.87,centre,16.187,.73,15.58,ash,plain,0,[0,0,.151]);
   pier.panel(1083.5,3.272,centre,23,1.73,48,teak);
   pier.panel(1101.5,2.913,centre,13.37,.564,48,ash,plain,0,[0,0,-.145]);
   pier.panel(1115.5,1.882,centre,15.26,.56,48,teak);
   for(let k of [-1,1]){
     pier.panel(1083,9.977,centre+14.74*k,20.4,.359,14.96,ash,plain,0,[-k*.133,0,0]);
     for(let j=0;j<4;j++)pier.panel(1074+j*5.622,6.87,centre+17*k,.29,6.2,.29,cedar)
   }
   for(let j=0;j<5;j++)for(let k of [-1,1])
      pier.panel(1096+j*6.41,.643,centre+k*22.64,.419,3.25,.42,slate);
   pier.end()
 }
 offshore();
 // A tiled boulevard lines up with the last 16 metres of Banyan Avenue.
 // There is a clear path down the centre all the way to the sea.
 function street(){
   const district=region('汐光大道',970,centre,0,571,217);
   // Work in world coordinates for the long paving pattern.
   district.area.position.set(0,0,0);setFrame();
   const {m,n}=district,z=centre;
   // Carry the quarter's 10 m carriageway into a return before the
   // lantern posts. Keep the full 16 m frontage pedestrian at x=879.
   Roads9.returnBay({label:'汐光集西门',parent:district.area,x:879,z,tx:-1,tz:0,
      y:road,half:8,lane:5,centre:9.874,radius:5.82,extent:22,theme:coral});
   for(let k of [-1,1]){
    for(let i=0;i<5;i++)n.panel(857.98+1.65*i,road+.003,z+6.895*k,.021,.009,1.78,teak);
    for(let i=0;i<5;i++){
     const x=880.374,v=z+k*(2.51+i*1.3);
     n.disc(x,2.233,v,.127,1.054,slate,brushed,10);
     n.disc(x,2.659,v,.136,.108,brass,brushed,10);
     n.disc(x,2.766,v,.148,.149,chalk,bulb,10);
     bodyAt(x,v,.269,.27,road,2.861,'post');
     halo(x,2.781,v,1.761,.71);stain(x,base,v,1.27,1.261)
    }
   }
   n.panel(861.71,road+.007,z,2.341,.011,.116,chalk);
   // A bronze threshold in the pedestrian apron replaces the zebra
   // that previously lay between vehicle lanes and the shopfronts.
   for(let s of [-1,1])for(let n0=0;n0<8;n0++){
      const p=876.544+s*.226;
      n.panel(p,road+.009,z+(n0-3.5)*1.834,.142,.013,1.79,brass,brushed)
   }
   deckAt(m,967.5,z,177,16,base,travertine,0xe4cfad,.112);
   for(let k of [-1,1]){
    deckAt(m,969.5,z+15*k,103,14,base,travertine,0xceb48f,.112);
    deckAt(m,1037.35,z+23*k,32.7,30,base,travertine,0xdac29d,.111);
    for(let v of [2.678,5.871,7.784]){
      const w=v<5?.057:.127;
      n.panel(967.5,base+.011,z+v*k,176.97,.019,w,v<5?brass:0x745845,v<5?brushed:ipe);
      n.panel(967.5,base+.009,z+k*(v+.162),176.97,.013,.027,0x774835,plain)
    }
    for(let j=0;j<36;j++){
      let u=882.299+4.855*j;
      n.panel(u,base+.018,z+k*3.725,.137,.023,.137,0x577574,plain,0,[0,PI*.25,0]);
      n.panel(u,base+.022,z+k*3.725,.077,.022,.077,brass,brushed,0,[0,PI*.25,0])
    }
   }
   for(let j=0;j<57;j++){
     const u=879.232+j*3.132;
     n.panel(u,base+.007,z,.019,.013,15.921,0x9f8671,plain)
   }
   for(let j=0;j<9;j++){
     const u=912+j*13.998;
     for(let k of [-1,1]){
       const v=z+k*6.716,h=7.805+.184*sin(j*1.674);
       m.pole([u,base,v],[u,h,v],.097,slate,brushed,8);
       m.disc(u,base+.324,v,.195,.647,teak,ipe,9);
       n.disc(u,base+.654,v,.205,.065,brass,brushed,9);
       n.disc(u,h,v,.116,.223,copper,brushed,9);
       n.disc(u,h+.178,v,.109,.137,chalk,bulb,9);
       bodyAt(u,v,.254,.254,base,h+.24,'post');stain(u,base,v,1.7,1.71);
       fixture(u,h+.178,v,4.96,1.36);Skyline9.lamp(u,h+.178,v,.232,.071,.77);
       m.disc(u,7.574,v,.125,.091,brass,brushed,8);
       if(j>0){
         string([u-13.998,7.574,v],[u,7.574,v],8,1.321,[poppy,honey,j<3?0x7bc8b4:j<6?0xffd8a3:0xe9967f,0xffdb9e],.978)
       }
     }
     const a=[u,7.574,z-6.717],b=[u,7.574,z+6.717];
     string(a,b,11,1.294,[coral,0xffdd9c,j<3?0xf1b77e:j<6?0xe77b4d:0xe99895,honey,0xdd5940],1.03);
     bodyAt(u,z,.173,13.44,5.317,7.576,'wire');

   }
   for(let [u,v] of [[902,z],[1025,z]]){
     n.hoop(u,base+.041,v,1.763,.021,brass,brushed,'y',64);
     n.hoop(u,base+.03,v,1.627,.017,brass,brushed,'y',64);
     for(let j=0;j<12;j++){
      let a=TAU*j/12,outer=j%3?1.286:1.513;
      const q=(t,f)=>[u+cos(t)*f,base+.021,v+sin(t)*f];
      n.face(q(a,outer),q(a+.281,.421),q(a,.262),q(a-.281,.421),j%3?0xa38c70:0x37685e,brushed)
     }
   }
   district.end()
 }
 function arch(){
   const area=region('汐光集 · 潮门',901,centre,0,468,154),{m,n,close}=area;
   const section=(v)=>7.862+.71*cos(v*PI/7.66)+.378*sin(v*.74);
   for(let k of [-1,1]){
    const z=k*7.19;
    for(let x of [-2.26,2.26]){
     shelf(m,x,z,.695,.823,base,5.714,0xe9d8b8,travertine,'post',.069);
     n.panel(x-.364,4.219,z,.081,4.982,.193,teak,ipe);
     n.panel(x-.414,4.179,z,.027,4.44,.059,chalk,bulb);
     shelf(m,x,z,1.116,1.227,base,.603,slate,brushed,'post',.081);
     n.panel(x,2.347,z,1.129,.064,1.249,copper,brushed);
     n.pole([x,5.45,z],[x,section(k*4.213)-.377,k*4.213],.126,teak,ipe,9);
     n.pole([x,5.91,z],[x,section(k*8.434)-.378,k*8.434],.111,teak,ipe,9);
     halo(x-.46,4.367,z,3.37,.68);pool(x-.842,base,z,2.239,2.339,honey,.33)
    }
    m.panel(0,6.418,z,5.114,.351,.34,teak,ipe);
    for(let j=-1;j<=1;j++){
      link([j*1.249,6.412,z],[j*1.249,6.412,z-.417*k],.047,teak);
      drop(j*1.249,6.303,z-.417*k,6.412)
    }
    for(let i=-1;i<=1;i++)tie(i*1.249,6.303,z-.417*k,.483,i?poppy:honey)
   }
   for(let j=0;j<32;j++){
    const a=-9.632+19.264*j/32,b=a+19.264/32;
    const c=(z,k,dy=0)=>[k*(3.381+.224*cos(z*.694)),section(z)+dy,z];
    m.face(c(a,-1),c(a,1),c(b,1),c(b,-1),j%2?0x165b58:0x1c615f,brushed);
    m.face(c(a,-1,-.282),c(b,-1,-.282),c(b,1,-.282),c(a,1,-.282),ash,oak);
    n.pole(c(a,-1,-.324),c(a,1,-.324),.075,teak,ipe,7);
    for(let k of [-1,1]){
      m.face(c(a,k),c(b,k),c(b,k,-.286),c(a,k,-.286),teak,ipe);
      n.pole(c(a,k),c(b,k),.046,brass,brushed,8);
      n.pole(c(a,k,-.301),c(b,k,-.301),.023,chalk,bulb,5)
    }
    bodyAt(0,(a+b)*.5,7.06,b-a,section(a)-.459,section(a)+.091,'roof')
   }
   shelf(m,0,0,.427,7.115,5.966,1.827,teak,ipe,'pendant',.041);
   for(let k of [-1,1]){
    n.panel(k*.229,6.862,0,.085,1.685,6.876,brass,brushed);
    plaque(close,.283*k,6.857,0,k<0?'汐　光　集':'榕　荫　里',k<0?'T I D A L   L I G H T S':'B A N Y A N    Q U A R T E R',6.387,k*PI*.5,{bg:'#153d42',rim:'#f6cb86'});
    for(let j=0;j<3;j++)n.pole([0,7.677,(j-1)*2.576],[0,section((j-1)*2.576)-.189,(j-1)*2.576],.048,slate,brushed,7);
    for(let v of [-4.572,-5.871,4.572,5.871]){
      drop(k*1.9,section(v)-.459,v,section(v)-.189);
      tie(k*1.9,section(v)-.459,v,abs(v)>5?.375:.556,abs(v)>5?0x93d3cc:0xf7804a)
    }
   }
   area.end()
 }
 street();arch();
 function post(x,z,y,h,col=teak){
  inst(tube,coaster,x,y+h*.5,z,.118,h,.118,col,null,true,412);
  inst(cylinder,pearl,x,y+.273,z,.187,.546,.187,slate,null,true,127);
  inst(cylinder,pearl,x,y+.571,z,.19,.066,.19,brass);
  bodyAt(x,z,.254,.254,y-.056,y+h,'post')
 }
 // Counter coordinates are in each stall's frame. Register only after
 // region.end() so that the common renderer receives an identity build frame.
 const stallStock={
   farmers:['water','milk','berry','fish','salt','oil','bread'],
   craft:['flowers','wood','salt','glass','soap','oil','shell','postcard','jam'],
   restaurant:['water','milk','fish','bread','meal','juice','berry','coffee','cake'],
   cafe:['loaf','bun','juice','coffee','cake','tea','meal'],
   mall:['postcard','shell','flowers','lamp','jam','soap','tea']
 };
 const extras={farmers:'食材篮',craft:'制皂体验',restaurant:'海鲜套餐',cafe:'手冲体验',mall:'礼品包装'};
 function salesFront(a,goods,back=false){
   const [stall,title,x,z,angle]=a,dir=angle===0?1:-1;
   const id=stall+(back?'Back':'Counter'),name=back?title+' · 里柜':title;
   const centreZ=z+dir*(back?-4.598:4.632);
   partial9.shopfront?.register({id,name,x,y:deck,z:centreZ,a:angle,goods});
   // Each column has an approach on the customer side. At either end of a
   // long counter E should focus the actual object beside the visitor.
   for(const g of goods){
     action(x+dir*g.x,deck,centreZ+dir*1.59,back?1.89:2.79,
       ()=>name+' · '+civicSpec.items[g.key].name,
       ()=>partial9.shopfront?.browse(id,g.key),
       ()=>abs(P.y-deck)<1.076&&(P.z-centreZ)*dir>.63,.612)
   }
   return ()=>partial9.shopfront?.browse(id,goods[Math.floor(goods.length/2)].key)
 }
 // A service island by one window, opposite the approach to the rear cabinet.
 // The helpers keep the full cross aisle at z=-3 and both front openings.
 // Fixed equipment stays after closing. Stock, signs and hours belong to Fair36.
 function workIsland(a,s){
   const [,title,X,Z,angle,service,c]=a,i=anchors.indexOf(a);
   const [x,z,w,name]=[
     [4.44,-.95,3.147,'清洗与沥水'],[-4.249,-.677,2.917,'切皂台'],
     [4.574,-.613,3.234,'串烤备料'],[-4.49,-1.048,3.125,'单杯手冲'],
     [4.18,-.851,2.839,'灯具包装'],[-4.31,-.834,3.396,'糊绢与试色']
   ][i],n=s.n,y=deck,h=y+.929;
   shelf(n,x,z,w,1.154,y,.84,teak,ipe,'structure');
   n.panel(x,h-.046,z,w+.103,.092,1.209,i<3?sand:ash,i<3?travertine:oak);
   n.panel(x,y+.119,z,w+.032,.121,1.175,cedar,ipe);
   for(let k=-1;k<=1;k++){
     const u=x+w*.327*k;
     n.panel(u,y+.501,z+.579,w*.316,.59,.034,k?cedar:c,oak);
     n.panel(u,y+.668,z+.618,w*.123,.032,.064,brass,brushed)
   }
   const g=R8.visibility(group(title+' · '+name,s.close,x,h,z),X+x*cos(angle),h,Z+z*cos(angle),27);
   const q=model(g,false),b=q.panel,d=q.disc,t=q.pole;
   const steel=0x9daaa5;
   function vessel(u,v,path,col,n=12){
     const lathe=new T.LatheGeometry(path.map(([a,y])=>new T.Vector2(a,y)),n);
     q.primitive(lathe,u,0,v,1,1,1,col,brushed);lathe.dispose()
   }
   const band=(u,v,col)=>{d(u,.129,v,.139,.258,col,plain,11);d(u,.263,v,.146,.023,brass,brushed,11);d(u,.289,v,.057,.031,teak,oak,8)};
   let height=.467;
   if(service==='farmers'){
     // Raised fish sink with an open rim and a brass gooseneck, drain and board.
     b(-.458,.029,0,1.743,.058,.94,steel,brushed);
     for(let k of [-1,1]){
       b(-.458,.131,.446*k,1.742,.211,.047,steel,brushed);
       b(-.458+k*.849,.131,0,.047,.212,.889,steel,brushed)
     }
     d(-.384,.062,.05,.096,.012,grill,plain,12);
     for(let k=-2;k<=2;k++)b(-.384+.033*k,.071,.05,.011,.007,.133,steel,brushed);
     q.pipe([[-.703,.21,-.447],[-.703,.625,-.447],[-.703,.741,-.387],[-.703,.738,-.129],[-.703,.636,-.081]],.032,brass,brushed,6,12);
     d(-.703,.614,-.081,.043,.077,steel,brushed,9);
     for(let k=0;k<7;k++)t([.307-k*.117,.245,-.461],[.307-k*.117,.245,.461],.014,steel,brushed,5);
     b(.892,.053,0,.874,.106,.93,teak,oak);
     for(let j=0;j<5;j++)b(.892,.109,-.377+j*.188,.854,.012,.011,ash,oak);
     b(.846,.136,-.139,.444,.032,.166,steel,brushed);
     b(1.186,.137,-.195,.294,.061,.058,cedar,ipe);
     height=.782
   }else if(service==='craft'){
     b(.044,.052,.046,1.583,.104,.671,teak,oak);
     for(let k of [-1,1]){
       b(.044,.131,.046+k*.332,1.585,.101,.039,ash,oak);
       t([-.516,.157,.351*k],[-.28,.756,.351*k],.027,brass,brushed,8)
     }
     t([-.28,.756,-.399],[-.28,.756,.399],.042,cedar,ipe,9);
     t([-.413,.425,-.361],[-.413,.425,.361],.007,steel,brushed,5);
     for(let j=0;j<6;j++)b(-.245+j*.17,.237,.045,.155,.266,.439,j%2?chalk:sand,travertine);
     band(-1.039,.248,blue);band(-1.039,-.173,jade);
     for(let j=0;j<3;j++)b(1.042,.041+.085*j,0,.363,.081,.698,j%2?chalk:ash,wool);
     height=.803
   }else if(service==='restaurant'){
     b(-.332,.043,0,1.799,.086,.949,cedar,ipe);
     for(let k=-1;k<2;k++){
       const v=k*.261;
       t([-1.139,.192,v],[.466,.192,v],.015,ash,oak,6);
       for(let j=0;j<7;j++){
         const u=-1.017+j*.168;
         if((j+k)%2===0){
           // A folded pepper skin, cut across the pod with the wall exposed.
           for(let a=-3;a<3;a++){
             const skin=(p,r)=>[u+p,.143+.106*cos(r*.449),v+.106*sin(r*.449)];
             q.face(skin(-.064,a),skin(.064,a),skin(.064,a+1),skin(-.064,a+1),j%3?jade:coral,plain)
           }
         }else{
           q.bulb(u,.174,v,.095,.084,.113,j===3?sand:0xdf9657,plain,[.065*k,.071*j,-.157]);
           for(let l=-1;l<=1;l++)t([u-.059,.237,v+l*.032],[u+.049,.242,v+.025+l*.032],.008,teak,plain,4)
         }
       }
     }
     for(let s of [-1,1]){
       vessel(1.016,.25*s,[[.133,0],[.249,.191],[.232,.208],[.189,.152],[0,.031]],steel);
       d(1.016,.149,.25*s,.18,.017,s<0?cedar:honey,plain,11);
       t([.929,.143,.25*s],[1.341,.479,.25*s],.022,ash,oak,7)
     }
     height=.512
   }else if(service==='cafe'){
     for(let i=0;i<3;i++){
       const u=-.86+.612*i;
       d(u,.027,0,.228,.054,teak,oak,14);
       t([u,.022,-.193],[u,.532,-.193],.017,brass,brushed,6);
       t([u,.463,-.193],[u,.463,-.113],.019,brass,brushed,6);
       q.hoop(u,.46,0,.119,.014,brass,brushed,'y',11);
       vessel(u,0,[[.118,.054],[.148,.176],[.098,.298],[.128,.339],[.107,.341],[.083,.297],[.136,.182],[0,.081]],i%2?chalk:blue);
       q.hoop(u+.151,.207,0,.073,.017,brass,brushed,'z',9);
       vessel(u,0,[[.044,.369],[.171,.581],[.155,.59],[.034,.391]],ash);
       d(u,.504,0,.109,.015,cedar,plain,12)
     }
     band(.928,-.201,jade);band(1.145,.168,cedar);height=.603
   }else{
     const gift=service==='mall',u=gift?-.241:0;
     for(let k of [-1,1])b(u+.89*k,.478,-.331,.062,.955,.073,cedar,ipe);
     t([u-1.003,.857,-.329],[u+1.003,.857,-.329],.035,brass,brushed,8);
     if(gift){
       t([u-.734,.857,-.329],[u+.736,.857,-.329],.104,sand,wool,14);
       // Paper feeds off the roll, over a blade, onto the packing mat.
       const path=[[-.246,.922],[-.222,.84],[-.147,.094],[-.118,.008],[.501,.008]];
       for(let k=1;k<path.length;k++){
         const [v,y]=path[k-1],[a,h]=path[k];
         q.face([u-.72,y,v],[u+.72,y,v],[u+.72,h,a],[u-.72,h,a],sand,wool)
       }
       b(u,.154,.137,.789,.289,.494,jade,wool);
       b(u,.287,.137,.813,.07,.513,blue,wool);
       b(u,.171,.137,.082,.328,.516,brass,wool);
       b(u,.169,.137,.819,.321,.052,honey,wool);
       for(let j=0;j<3;j++){d(1.077,.089+j*.162,.094,.154,.159,j%2?coral:ash,wool,12);d(1.077,.171+j*.162,.094,.182,.015,brass,brushed,12)}
     }else{
       for(let i=0;i<6;i++){
         const u=(i-2.5)*.263,v=[coral,poppy,honey,jade,blue,plum][i];
         const p=(k,j)=>[u-.102+k*.051,.887-j*.331,-.292+.014*sin(k*2+i+j)+.05*j*j];
         for(let k=0;k<4;k++)for(let j=0;j<2;j++)q.face(p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1),v,wool);
         t([u-.034,.854,-.25],[u-.034,.926,-.347],.016,ash,oak,5);
         vessel(u,.251,[[.071,0],[.121,.114],[.105,.119],[.065,.033],[0,.031]],chalk,9);
         d(u,.087,.251,.085,.019,v,plain,10)
       }
       for(let k=0;k<3;k++)q.hoop(-1.243,.034+.067*k,.142,.223,.032,ash,oak,'y',14)
     }
     height=.999
   }
   bodyAt(x,z,w+.103,1.209,y+.816,h,'goods');
   const width=[1.732,1.46,2.889,2.816,1.984,1.986][i],off=[-.46,.02,.01,0,-.241,0][i];
   bodyAt(x+off,z,width,.997,h,h+height,'goods');
   q.end()
 }

 function buildStall(a){
   const [id,title,x,z,angle,service,tint,sub,desc]=a;
   const s=region(title,x,z,angle,344,89),{m,n,close}=s,y=deck;
   deckAt(m,0,0,15.771,12.81,y,ipe,0xc59673,.228);
   shelf(m,0,-5.896,14.862,.296,y,3.179,sand,travertine,'wall');
   shelf(m,0,-5.811,14.868,.334,4.96,.343,teak,ipe,'wall');
   for(let k of [-1,1]){
     shelf(m,k*7.153,-1.581,.188,8.527,y,1.073,slate,plain,'wall');
     // Open serving windows. All lower walls stay solid. Only the screened
     // preparation bay and the timber head remain above the sill.
     shelf(m,k*7.153,-4.652,.109,2.12,2.869,2.079,cedar,ipe,'wall');
     shelf(m,k*7.153,-1.581,.136,8.503,4.948,.806,teak,ipe,'wall');
     shelf(m,k*7.153,-1.581,.571,8.528,2.869,.082,ash,oak,'structure');
     // A rolled shade leaves a clear view over the sill while keeping
     // the worktop out of the jumping path. No invisible glass collider.
     shelf(m,k*7.153,-1.581,.103,8.503,4.586,.328,0xd2a26e,wool,'awning');
     for(const v of [-3.572,-.15,2.631]){
       if(v!==-.15)shelf(m,k*7.153,v,.156,.134,2.951,2.044,teak,ipe,'post');
       if(v<2)fixture(k*7.153,4.528,v+1.45,3.87,2.59,0xffd095,.89)
     }
     fixture(k*3.96,4.584,-4.887,2.816,1.13,0xffcc87,.73);
     for(let j=0;j<3;j++)post(k*7.122,-5.434+5.284*j,y,4.216);

     shelf(m,k*6.173,3.844,1.157,.701,y,1.247,teak,oak);
     n.panel(k*6.173,3.046,3.844,1.276,.147,.834,tint,brushed);
     tie(k*6.173,4.786,3.862,.371,k<0?honey:poppy);
     drop(k*6.173,4.786,3.862,6.641)
   }
   const roof=t=>[6.143+1.438*sin(PI*t)+.287*cos(PI*t),-6.417+12.831*t];
   // Follow the faceted soffit, not an ideal arc. Tie each pair of side
   // posts to its rafter and the projecting sign back to the front rail.
   const underside=v=>{
     const f=14*clamp((v+6.417)/12.831,0,1),j=min(13,Math.floor(f));
     return L(roof(j/14)[0],roof((j+1)/14)[0],f-j)-.18
   };
   for(let k of [-1,1]){
     const x=7.122*k;
     m.panel(x,5.829,-.184,.22,.221,11.506,cedar,ipe);
     for(let j=0;j<3;j++){
       const z=-5.434+j*5.284,top=underside(z);
       m.panel(x,(5.827+top)*.5,z,.198,top-5.787,.214,teak,ipe);
       m.panel(x,5.947,z,.241,.127,.261,copper,brushed);
       const v=z+(j===2?-1.15:1.15);
       m.pole([x,5.185,z],[x,5.811,v],.086,cedar,ipe,6)
     }
     const u=2.069*k;
     m.pole([u,5.648,6.104],[u,5.648,6.946],.049,brass,brushed,8);
     m.pole([u,5.648,6.155],[u,4.906,6.896],.036,cedar,ipe,7);
     m.panel(u,5.274,6.838,.174,1.166,.107,teak,ipe)
   }
   for(let j=0;j<14;j++){
      const [h1,v1]=roof(j/14),[h2,v2]=roof((j+1)/14);
      m.face([-8.046,h1,v1],[8.046,h1,v1],[8.046,h2,v2],[-8.046,h2,v2],tint,brushed);
      m.face([-8.046,h1-.18,v1],[-8.046,h2-.18,v2],[8.046,h2-.18,v2],[8.046,h1-.18,v1],0xddbd89,oak);
      for(let k of [-1,1]){
        m.face([k*8.046,h1,v1],[k*8.046,h2,v2],[k*8.046,h2-.18,v2],[k*8.046,h1-.18,v1],brass,brushed);
        m.pole([k*7.122,h1-.228,v1],[k*7.122,h2-.228,v2],.117,cedar,ipe,7)
      }
      bodyAt(0,(v1+v2)*.5,16.09,v2-v1,min(h1,h2)-.36,max(h1,h2)+.03,'roof')
   }
   for(let i=0;i<=12;i++){
     const x=-7.785+1.2975*i;
     n.pole([x,5.637,5.98],[x,6.232,-6.144],.062,teak,ipe,7)
   }
   m.panel(0,5.641,6.124,16.078,.373,.232,teak,ipe);
   n.panel(0,5.566,6.249,15.987,.044,.062,brass,brushed);
   // Canvas valance, with a scalloped stitched hem. The taller service
   // opening is clear of the main walk even under a low afternoon sun.
   for(let j=0;j<22;j++){
    let u=-7.921+j*.72,d=u+.72;
    const c=j%2?chalk:tint;
    m.face([u,6.323,4.719],[d,6.323,4.719],[d,5.37,6.851],[u,5.37,6.851],c,wool);
    for(let i=0;i<4;i++){
     let v=t=>[u+.72*t,5.19-.117*sin(PI*t),6.868];
     n.face(v(i/4),v((i+1)/4),[u+.72*(i+1)/4,5.37,6.851],[u+.72*i/4,5.37,6.851],c,wool)
    }
   }
   bodyAt(0,5.823,15.86,2.194,5.086,6.334,'roof');
   m.panel(0,5.268,6.947,5.114,1.359,.162,brass,brushed);
   n.panel(0,5.267,7.034,5.019,1.283,.078,nightInk,plain);
   plaque(close,0,5.267,7.084,title,sub,4.801,0,{bg:'#163e40',rim:'#e6bb79'});
   bodyAt(0,6.977,5.111,.222,4.58,5.941,'pendant');
   for(let k of [-1,1]){
      for(let j=0;j<3;j++){
       const u=k*(3.391+j*1.582);
       drop(u,5.255,6.086,5.529);
       tie(u,5.255,6.086,j===1?.416:.316,j===1?honey:tint)
      }
      for(let j of [-1,1]){
        const u=k*4.473+j*.897;
        link([u,5.657,3.452],[u,6.734,3.452],.016,brass);
        fixture(u,5.55,3.452,5.56,2.25,0xffdfae,1)
      }
      m.panel(k*4.473,5.579,3.452,2.146,.049,.08,chalk,bulb);
      m.panel(k*4.473,5.647,3.452,2.413,.104,.143,teak,ipe)
   }
   const lift=({farmers:.412,restaurant:.357,craft:.321,cafe:.214,mall:.122,dye:0})[service];
   shelf(m,0,4.632,8.191,1.325,y,1.014-lift,tint,plain);
   shelf(n,0,4.632,8.41,1.446,2.807-lift,.118,0xd5b990,oak,'structure',.035);
   for(let j=-15;j<=15;j++)inst(box,coaster,j*.258,2.297-lift*.5,5.307,.131,.87-lift,.048,j%2?ash:teak);
   n.panel(0,2.757-lift,5.341,8.182,.033,.052,brass,brushed);
   n.panel(0,2.717-lift,5.373,8.162,.033,.046,chalk,bulb);
   // The original price pole is reserved for the dye workshop. Sales tags
   // come from the live catalogue. A side sign points to the separate service.
   if(service==='dye'){
     n.panel(3.175,3.596,4.476,1.534,.47,.07,brass,brushed);
     n.pole([3.175,2.822,4.476],[3.175,3.598,4.476],.031,brass,brushed,8);
     plaque(close,3.175,3.596,4.519,'绢灯配色','G U E S T    P A S S',1.476,0,{bg:'#1a4339',rim:'#e3c491'});
     bodyAt(3.175,4.476,1.54,.108,3.119,3.847,'goods')
   }else{
     n.panel(-6.173,2.654,4.212,1.419,.446,.061,brass,brushed,.023);
     plaque(close,-6.173,2.654,4.248,extras[service],'S E R V I C E',1.362,0,{bg:'#193f3c',rim:'#f4c887'})
   }
   for(let k of [-1,1]){
    n.pole([k*5.913,4.892,-1.781],[k*5.913,6.121,-1.781],.016,brass,brushed,6);
    n.panel(k*5.913,4.593,-1.781,1.472,1.147,.062,tint,wool);
    n.panel(k*5.913,4.161,-1.738,1.297,.027,.026,brass,brushed);
    n.panel(k*5.913,5.067,-1.738,1.307,.025,.026,brass,brushed);
    bodyAt(k*5.913,-1.771,1.481,.103,4.018,5.149,'pendant')
   }
   stain(0,y,4.726,10.4,2.33);
   // A thin recessed strip under the counter lip and a separate working
   // light for the vendor, attached to the timber frame rather than the sky.
   for(let u of [-3,-1,1,3])fixture(u,2.717-lift,5.401,2.36,.437,0xffc47c,.74);
   m.panel(0,5.534,4.024,4.39,.117,.174,teak,ipe);
   m.panel(0,5.456,4.024,4.226,.047,.106,chalk,bulb);
   for(let u of [-1.883,1.883])link([u,5.536,4.024],[u,6.548,4.024],.02,brass);
   for(let u of [-1.611,0,1.611])fixture(u,5.422,4.024,5.945,3.39,0xffe7bb,.94)
   // The back counter, slat screen and partition remain visible from behind.
   shelf(m,0,-4.589,11.316,1.421,y,.984,teak,ipe);
   n.panel(0,2.842,-4.598,11.513,.13,1.593,0xe0d1af,travertine);
   for(let j=-25;j<=25;j++)inst(box,coaster,j*.28,5.292,-5.902,.102,1.947,.224,
       j%3?0xb58358:0x80503a,null,true,100);
   for(let k of [-1,1]){
     shelf(n,4.057*k,-5.284,3.067,.735,3.785,.096,ash,oak);
     shelf(n,4.057*k,-5.284,3.067,.735,4.631,.096,ash,oak);
     shelf(n,5.626*k,-4.782,.084,1.268,2.907,1.893,teak,ipe,'partition');
     for(let j=-1;j<=1;j++)inst(box,pearl,4.057*k+j*1.44,4.144,-5.644,.041,1.876,.116,brass);
     // Different pantry runs for fish, soap, grill, coffee, lights and dye.
     // Consume the same random stream so the fittings and lamps keep their phases.
     const order=anchors.indexOf(a);
     for(let j=0;j<4;j++){
       const u=k*(2.963+j*.704+.082*sin(j*2.3+order+k));
       if(service!=='farmers'&&service!=='mall'){
         const scale=.76+random()*.294;
         if(j!==((order+k+4)%4))bottle(u,2.907,-4.783+.046*sin(j+order),scale,j%2?tint:chalk)
       }
       const r=.654+random()*.143;
       if(j<1+(order+2+k)%3)bottle(u,3.881,-5.274,r*(j%2?.918:1.13),j%2?tint:0x658a6d)
     }
     tie(4.203*k,5.511,-3.523,.381,honey);
     drop(4.203*k,5.511,-3.523,7.218)
   }
   if(service!=='restaurant'){
     n.panel(0,4.249,-5.652,3.987,1.237,.128,tint,plain);
     plaque(close,0,4.25,-5.576,title,'T I D A L    /    '+sub,3.774,0,{bg:'#18464a',rim:'#f0d199'})
   }
   const stock=display(a,s,lift);
   workIsland(a,s);
   s.end();
   const dz=angle===0?1:-1;
   name(id,title,x,base,z+8.6*dz,angle,-.125,desc,4.84);
   if(service==='dye'){
     action(x,base,z+7.336*dz,4.269,title+' · 给花灯染色',dye,()=>abs(P.y-base)<1.076,.612);
     Trips.shortcuts[id]=dye
   }else{
     Trips.shortcuts[id]=salesFront(a,stock.front);
     if(stock.back.length)salesFront(a,stock.back,true);
     action(x-6.173*dz,deck,z+5.383*dz,1.61,title+' · '+extras[service],
       ()=>Life9.open('service',service),()=>abs(P.y-deck)<1.076,.52)
   }
 }
 function bottle(x,y,z,r,c){
   inst(cylinder,ceramic,x,y+.168*r,z,.116*r,.336*r,.116*r,c);
   inst(cone,ceramic,x,y+.377*r,z,.115*r,.104*r,.115*r,c,[PI,0,0]);
   inst(cylinder,ceramic,x,y+.46*r,z,.052*r,.113*r,.052*r,c);
   inst(cylinder,pearl,x,y+.534*r,z,.063*r,.059*r,.063*r,brass);
   inst(cylinder,matt,x,y+.186*r,z,.119*r,.137*r,.119*r,y>3?0xdfcba6:chalk)
 }
 function bowl(x,y,z,r,c=chalk){
   inst(cone,ceramic,x,y+.276*r,z,r,.556*r,r,c);
   inst(ring,ceramic,x,y+.548*r,z,r,.384*r,r,c);
   inst(cylinder,ceramic,x,y+.514*r,z,.973*r,.028*r,.973*r,0x998774)
 }
 // Shallow trays make separate bays without covering the individual tags.
 function display(a,s,lift){
   const service=a[5],{n}=s,y=2.931-lift;
   const front=[],back=[];
   if(service!=='dye'){
     const keys=stallStock[service],spacing=7.516/keys.length;
     for(let j=0;j<keys.length;j++){
       const u=(j-(keys.length-1)/2)*spacing,key=keys[j];
       const h=2.925-lift,scale=keys.length>7?1.04:1.16;
       const inlay=service==='farmers'?0xb1ccca:service==='restaurant'?slate:j%2?ash:teak;
       n.panel(u,h+.024,4.647,spacing-.068,.048,1.144,inlay,service==='farmers'?travertine:ipe,.018);
       n.panel(u,h+.027,5.221,spacing-.094,.019,.009,brass,brushed);
       front.push({key,x:u,y:h+.048-deck,z:.021,scale,tagZ:.36,shelf:0})
     }
     bodyAt(0,4.647,7.453,1.144,2.925-lift,2.973-lift+.57*front[0].scale,'goods');
     if(service==='farmers'||service==='mall'){
       const keys=service==='farmers'?['wood','glass','flowers','jam','postcard','shell']:
         ['lens','sun','goggles','socks','breeze','orchid','grove','glass','wood','salt','oil','towel'];
       const slots=service==='farmers'?[-4.45,-2.67,-.89,.89,2.67,4.45]:
         [-4.91,-4.037,-3.164,-2.291,-1.258,0,1.258,2.291,3.028,3.765,4.502,5.239];
       for(let j=0;j<keys.length;j++){
         const u=slots[j],key=keys[j],wear=key==='breeze'||key==='orchid'||key==='grove';
         const scale=wear?.938:service==='farmers'?1.17:.989;
         back.push({key,x:u,y:2.907-deck,z:.08,scale,tagZ:.36,shelf:0});
         if(wear)bodyAt(u,-4.518,1.02,.502,2.91,2.907+1.17*scale,'goods')
       }
     }
   }
   if(service==='restaurant'){
     // Keep the hot grill, extractor and rising embers on the preparation
     // bench. The serving counter in front remains clear for boxed meals.
     n.panel(0,3.015,-4.589,4.812,.216,1.158,grill,plain,.046);
     n.panel(0,3.131,-4.589,4.609,.034,1.064,0xff8535,coals36);
     for(let j=-17;j<=17;j++){
       const u=j*.132;
       inst(box,pearl,u,3.184,-4.589,.042,.052,1.09,grill);
       for(let i=-1;i<=1;i++)inst(chip,matt,u,3.145,-4.589+i*.36,.138,.049,.166,
         hash(i,j)>.51?0x5d3022:0xe67d38,[.011,hash(j,i)*4,.132])
     }
     vapor.push(world(0,3.201,-4.589));halo(0,3.232,-4.577,3.587,.713,0xff893a);
     n.panel(0,4.438,-4.793,4.65,.869,1.318,slate,brushed);
     n.panel(0,4.43,-4.123,4.432,.69,.06,grill,plain);
     for(let i=-13;i<=13;i++)n.panel(.155*i,4.431,-4.072,.077,.612,.039,0x6c7971,brushed);
     n.panel(0,4.016,-4.694,4.519,.064,1.236,copper,brushed);
     n.panel(0,3.974,-4.238,4.052,.035,.099,chalk,bulb);
     for(const k of [-1,1]){
       n.disc(k*1.293,5.733,-4.875,.338,1.824,slate,brushed,16);
       for(let y of [4.967,5.739,6.48])n.disc(k*1.293,y,-4.875,.351,.06,copper,brushed,16)
     }
   }else if(service==='craft'){
     // Salt bowls are workshop tools, not stock on the selling surface.
     for(let u of [-1.827,0,1.827]){
       bowl(u,2.914,-4.449,.503,0xbab99e);
       for(let j=0;j<29;j++){
         let r=rnd(.049,.107);
         inst(chip,matt,u+rnd(-.277,.277),3.224+rnd(-.04,.123),-4.449+rnd(-.227,.227),r,r,r,0xffeada,[random(),random(),random()],false,32)
       }
     }
   }else if(service==='cafe'){
     n.panel(0,3.318,-4.574,2.288,.822,.86,jade,brushed,.094);
     n.panel(0,3.397,-4.139,2.041,.479,.033,slate,plain);
     for(let i=-2;i<=2;i++){
       const u=i*.386;
       inst(cylinder,pearl,u,3.468,-4.104,.074,.167,.074,brass,[PI*.5,0,0]);
       inst(cylinder,matt,u,3.328,-4.054,.033,.196,.033,grill);
       bottle(u,3.731,-4.708,.812,i%2?0x914934:0x2d624d)
     }
     bodyAt(0,-4.574,2.288,.861,2.907,4.202,'goods')
   }else if(service==='dye'){
     n.panel(0,3.03,4.669,1.987,.19,.966,teak,oak,.044);
     n.panel(0,3.123,4.676,1.618,.065,.912,brass,brushed);
     n.panel(0,4.772,4.676,1.619,.091,.107,brass,brushed);
     for(let k of [-1,1]){
       n.pole([k*.77,3.131,4.676],[k*.77,4.788,4.676],.033,brass,brushed,9);
       for(let i=0;i<3;i++){
        const u=k*(1.517+i*.94);
        bowl(u,y,4.823,.339,0xd6c594);
        inst(cylinder,ceramic,u,3.11,4.823,.304,.047,.304,tones[(k<0?3:0)+i][1]);
        for(let j=0;j<5;j++){
          const a=3.534+j*.089;
          beam([u-.07,2.953,4.312],[u+sin(a)*.351,3.671,4.45],.016,ash,coaster)
        }
        inst(cone,ceramic,u,3.103,4.312,.153,.352,.153,jade)
       }
     }
     drop(0,4.698,4.676,6.332);
     tie(0,4.698,4.676,.469,poppy,true);
     bodyAt(0,4.671,1.937,.903,y,4.896,'goods');
     for(let k of [-1,1])bodyAt(2.579*k,4.611,2.841,1.127,y,3.532,'goods');
     for(let i=0;i<5;i++){
       const u=(i-2)*.89;tie(u,4.294,-4.624,.357,tones[i][2]);
       drop(u,4.294,-4.624,6.946)
     }
   }
   bodyAt(0,-4.613,11.435,1.443,2.771,3.587,'goods');
   return {front,back}
 }
 anchors.forEach(buildStall);
 // Isolate the downstream planting and table layout from changes to stock.
 // This is the pre-conversion state at the beginning of the steam pass.
 seed=3929312831;
 function steam(){
   const g=new T.BufferGeometry(),p=[],a=[];
   for(let o of vapor)for(let j=0;j<308;j++){
    p.push(o.x+rnd(-1.504,1.546),o.y,o.z+rnd(-.52,.52));
    a.push(random(),rnd(.71,1.33),rnd(.27,1))
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('simmer',new T.Float32BufferAttribute(a,3));
   const vapour=new T.Points(g,new T.ShaderMaterial({uniforms:{t:waveTime,lit:dayBright,pixels:{value:710}},
    transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 simmer;uniform float t,pixels;varying float alpha;
      void main(){
       float f=fract(t*.427*simmer.y+simmer.x);
       vec3 p=position;
       p.y+=f*1.58*simmer.y;
       p.x+=f*.277*sin(p.z+simmer.z*4.711+t*1.33)+.23*f;
       p.z+=f*.164*cos(simmer.x*7.162+t*.967);
       vec4 q=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*q;
       gl_PointSize=clamp(pixels*(.092+.431*f)*simmer.z/max(.3,-q.z),1.,79.);
       alpha=.112*simmer.z*(1.-smoothstep(.08,.87,f))*smoothstep(.0,.18,f);
      }`,
    fragmentShader:`uniform float lit;varying float alpha;
      void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.97,.93,.87),vec3(1.,.689,.48),lit),alpha*(1.-smoothstep(.013,.493,d)));}`
   }));
   R8.visibility(vapour,970,4,-509,84);root.add(vapour);
   detailCallbacks.push(()=>{
     vapour.material.uniforms.pixels.value=canv.height*.76;
     vapour.visible=vapour.visible&&onShift36(2,IslandClock.visual);
     coals36.color.setScalar(onShift36(2,IslandClock.visual)?1:.025)
   })
 }
 steam();
 // Open-air tables and woven fan chairs, with crockery and hand-cut shade sails.
 const umbrellaGeometry=(()=>{
   const p=[],rgb=[],ix=[];
   for(let j=0;j<12;j++)for(let i=0;i<6;i++){
     let a=(j+i/6)*TAU/12,b=(j+(i+1)/6)*TAU/12;
     const shade=color(j%2?0xfff4cf:0xdd8f60),q=p.length/3;
     p.push(0,.699,0,cos(a),-.083*sin(PI*i/6),sin(a),cos(b),-.083*sin(PI*(i+1)/6),sin(b));
     for(let k=0;k<3;k++)rgb.push(shade.r,shade.g,shade.b);
     ix.push(q,q+1,q+2)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();return g
 })();
 function table(x,z,y,num,awning=false){
  inst(cylinder,coaster,x,y+.045,z,.454,.089,.454,cedar);
  inst(cylinder,pearl,x,y+.423,z,.098,.792,.098,slate);
  inst(cylinder,coaster,x,y+.824,z,.808,.104,.808,ash);
  inst(rope,pearl,x,y+.859,z,.818,.673,.818,copper);
  bodyAt(x,z,1.541,1.542,y-.044,y+.974,'table');
  stain(x,y,z,3.53,3.51);
  if(awning){
   inst(tube,pearl,x,y+1.867,z,.053,3.756,.053,brass,null,true,363);
   inst(umbrellaGeometry,wool,x,y+3.114,z,2.741,1.09,2.741,0xfff1dc,null,true,363);
   inst(round,pearl,x,y+3.907,z,.09,.138,.09,copper);
   bodyAt(x,z,.106,.106,y,y+3.872,'post');
   bodyAt(x,z,4.638,4.638,y+2.972,y+4.003,'roof');
   for(let j=0;j<12;j++){
      const a=j*TAU/12;
      beam([x,y+3.831,z],[x+2.692*cos(a),y+3.092,z+2.692*sin(a)],.019,ash,coaster);
      if(j)beam([x,y+2.528,z],[x+1.699*cos(a),y+3.301,z+1.699*sin(a)],.017,brass,pearl);
      else link([x,y+2.528,z],[x+1.699,y+3.301,z],.017,brass)
   }
   // Hang from a spoke, leaving the umbrella pole clear of the shade.
   drop(x+.691,y+2.532,z,y+2.842);
   tie(x+.691,y+2.532,z,.191,0xf5aa55)
  }else{
   bottle(x,y+.881,z,1.192,pick([jade,plum,blue]));
   for(let q=0;q<7;q++){
    const u=x+rnd(-.161,.183),v=z+rnd(-.171,.171),h=y+rnd(1.554,1.936);
    beam([x,y+1.294,z],[u,h,v],.009,0x647337);
    inst(round,matt,u,h,v,.079,.057,.071,q%2?0xff907d:0xeac750)
   }
  }
  const tableGroup=[];
  for(let j=0;j<num;j++){
    const a=j*TAU/num+.36,s=sin(a),c=cos(a),pt=(l,d=0)=>[x+s*l+c*d,z+c*l-s*d];
    const [u,v]=pt(1.265),[U,V]=pt(.52),[glassX,glassZ]=pt(.476,.261);
    // Free-air dining seats are transformed once; the same position and
    // orientation drive a visitor's hips and the chair collision shape.
    const pos=world(u,y,v);
    if(!awning||num===3)tableGroup.push({x:pos.x,z:pos.z,y,a:PI+a});
    inst(cylinder,ceramic,U,y+.898,V,.207,.042,.207,chalk);
    inst(ring,ceramic,U,y+.921,V,.193,.347,.193,chalk);
    inst(cone,ceramic,glassX,y+.998,glassZ,.073,.232,.073,0xc0d9ce);
    inst(cylinder,ceramic,glassX,y+1.124,glassZ,.067,.019,.067,0xef9d63);
    inst(cylinder,coaster,u,y+.443,v,.356,.091,.356,teak);
    inst(cylinder,matt,u,y+.536,v,.349,.116,.349,j%2?0xe1d9c2:0x5d8f88);
    bodyAt(u,v,.719,.73,y-.037,y+.977,'seat',a/rad);
    for(let k of [-1,1])for(let side of [-1,1]){
      const [u,v]=pt(1.261+.189*k,.191*side),[u1,v1]=pt(1.261+.256*k,.252*side);
      beam([u1,y,v1],[u,y+.446,v],.024,cedar,coaster)
    }
    for(let i=0;i<=8;i++){
      const b=-1.231+i*2.462/8;
      const [u1,v1]=pt(1.265+.368*cos(b),.368*sin(b));
      const [u2,v2]=pt(1.296+.374*cos(b),.374*sin(b));
      beam([u1,y+.436,v1],[u2,y+.941,v2],.018,i%3?ash:teak,coaster);
      if(!i)continue;
      const [q,r]=pt(1.296+.374*cos(b-.30775),.374*sin(b-.30775));
      beam([q,y+.941,r],[u2,y+.941,v2],.026,teak,coaster)
    }
  }
  if(tableGroup.length>1)seating.push(tableGroup)
 }
 function terraces(){
   for(let k of [-1,1]){
    for(let x of [954,986]){
     for(let i of [-1,1])for(let j of [-1,1]){
       table(x+3.369*i,centre+k*(14.751+j*3.417),base,3,i===j)
     }
    }
    const a=region('听潮廊 · 遮阳蓬',1037.35,centre+23*k,0,423,139),{m,n}=a;
    for(let s of [-1,1])for(let j of [-1,0,1]){
      post(s*11.912,10.411*j,base,7.14);
      n.pole([s*11.912,5.891,10.411*j],[s*9.248,7.744,10.411*j],.138,teak,ipe,8);
      n.pole([s*11.912,6.284,10.411*j],[s*12.639,8.172,10.411*j],.076,brass,brushed,7)
    }
    // Double-layer sail roof, each suspended corner at a different height.
    const roof=(u,v)=>[(u-.5)*25.219,9.163+1.121*cos(u*PI)*cos(v*PI)-1.581*sin(u*PI)*sin(v*PI), (v-.5)*23.284];
    for(let i=0;i<12;i++)for(let j=0;j<11;j++){
      const u=i/12,v=j/11,d=(j+1)/11,f=(i+1)/12;
      const A=roof(u,v),B=roof(u,d),C=roof(f,d),D=roof(f,v);
      m.face(A,B,C,D,i%3?0xf4e4c6:0xeedabb,wool);
      if(j===0||j===10){
        n.pole(j===0?A:B,j===0?D:C,.047,teak,ipe,6)
      }
      if(i===0||i===11)n.pole(i===0?A:D,i===0?B:C,.074,teak,ipe,6);
      if(i%3===0)n.pole(A,B,.029,slate,brushed,6);
      if(!(j%3)&&!(i%3)){
        const x=A[0]+3.152,z=A[2]+3.172;
        bodyAt(x,z,6.311,6.36,7.478,9.833,'roof')
      }
    }
    for(let j=0;j<3;j++){
     const v=(j-1)*10.411;
     string([-11.91,7.284,v],[11.91,7.284,v],17,1.451,[0xe6835c,0xffce7e,0xe17e92],1.068)
    }
    for(let i of [-1,0,1])for(let j of [-1,1])table(i*7.52,5.196*j,base,4);
    for(let j of [-1,1]){
      const x=j*13.844;
      shelf(n,x,0,2.02,17.743,base,.596,0xd0c3a4,travertine,'pot');
      n.panel(x,2.336,0,2.119,.08,17.898,ash,oak);
      for(let i=-11;i<=11;i++)for(let l of [-1,1]){
        inst(round,matt,x+l*.389,2.739,i*.746,.349,.61,.266,i%2?0x50815c:0x729445,[.08*i,i*.814,l*.427])
      }
      link([x,2.23,0],[x,5.271,0],.056,slate);
      link([x,5.221,0],[x-.701*j,5.221,0],.045,brass);
      drop(x-.629*j,5.118,0,5.221);
      tie(x-.629*j,5.118,0,.347,0xffba7c)
    }
    a.end();
    const z=centre+23*k-5.196;
    const relax=()=>dinner(k);
    action(1037.35,base,z+2.531,2.039,'听潮廊 · 临海入座',relax,()=>abs(P.y-base)<1.24,.51)
   }
 }
 function dinner(k){
   const z=centre+23*k-5.196;
   const s={kind:'supper',title:'听潮廊 · 海风长桌'};
   const angle=.36;
   s.lens=()=>Trips.camera(1037.35+1.265*sin(angle),base+1.265,z+1.265*cos(angle),-angle+s.pan,-.132+s.tilt,67);
   s.buttons=[['KeyQ','点海鲜餐',()=>Life9.open('service','restaurant')],['KeyC','手冲体验',()=>Life9.open('service','cafe')],
     ['KeyF','拍一张',()=>Trips.snapshot('听潮廊 · 树影与灯')],['KeyE','离座',()=>Trips.leave(true),'main']];
   s.enter=()=>Trips.status('海风长桌','拖动环顾，入夜后灯会亮起来。');
   return Trips.begin(s)
 }
 terraces();
 function theatre(){
  const a=region('逐浪剧场 · 木阶看台',1090,centre,0,643,153),{m,n}=a;
  const length=16,rise=(top-base)/length;
  // Broad stone service stairs rise gradually from the lantern street.
  for(let j=0;j<length;j++){
    const x=-33.5+j,y=base+(j+1)*rise;
    deckAt(m,x,0,1.003,16,y,travertine,j%2?0xeddbb8:sand,y-1.55);
    n.panel(x-.453,y+.009,0,.057,.018,15.982,brass,brushed);
    if(!(j%3))for(let k of [-1,1]){
      n.panel(x-.511,y-.059,5.273*k,.017,.037,3.436,chalk,bulb);
      pool(x,base+j*rise,5.216*k,.651,2.574,honey,.283)
    }
    for(let k of [-1,1]){
      const z=7.751*k;
      bodyAt(x,z,1.025,.119,y-.243,y+1.077,'rail');
      if(!(j%2))n.pole([x,y,z],[x,y+1.065,z],.036,slate,brushed,8)
    }
  }
  for(let k of [-1,1]){
    const v=7.751*k;
    for(let h of [.416,.693,1.085])m.pole([-34,base+h,v],[-18,top+h,v],h>1?.052:.021,h>1?teak:brass,h>1?ipe:brushed,8)
  }
  deckAt(m,-6.5,0,23,48,top,ipe,0xc69265,top-1.553);
  for(let k of [-1,1]){
    rail(n,[-17.901,k*7.878],[-17.901,k*23.78],top);
    rail(n,[-17.901,k*23.78],[4.952,k*23.78],top);
    m.panel(-6.498,2.661,24.018*k,22.993,.727,.118,jade,brushed);
    // Two broad, louvred galleries frame the distant display.
    for(let i=0;i<5;i++){
      const x=-16.213+i*4.535;
      for(let j of [-1,1]){
       const z=(14.676+j*6.491)*k;
       post(x,z,top,j>0?6.625:4.973);
       beam([x,top+3.41,z],[x,top+5.116+j*.793,z-k*j*1.778],.081,teak,coaster);
       inst(tube,pearl,x,top+.727,z,.125,1.407,.125,brass,null,true,144)
      }
      const edge=(t)=>[x,top+4.846+2.048*t+.661*sin(PI*t),k*(7.456+14.702*t)];
      for(let j=0;j<6;j++)n.pole(edge(j/6),edge((j+1)/6),.116,cedar,ipe,8)
    }
    for(let i=0;i<31;i++){
      const v=(i+.5)/31,z=k*(7.456+14.702*v);
      const roof=top+4.846+2.048*v+.661*sin(PI*v);
      m.panel(-7.169,roof,z,20.435,.15,.379,i%3?ash:teak,ipe);
      if(i%6===3){
        for(let u of [-16.242,1.902])link([u,roof-.203,z],[u,roof,z],.038,brass);
        string([-16.242,roof-.197,z],[1.902,roof-.197,z],11,.919,[honey,poppy,0xdd898f],.976)
      }
    }
    bodyAt(-7.169,14.776*k,20.563,14.726,top+4.125,top+7.29,'roof');
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const x=-12.613+i*8.144,z=k*(11.685+6.344*j);
      table(x,z,top,4)
    }
    // The show controls flank the centre, preserving a clear path to the pier.
    const x=2.116,z=k*2.991;
    shelf(n,x,z,1.481,1.747,top,1.055,jade,brushed,'console',.055);
    n.panel(x,top+1.122,z,1.526,.145,1.783,brass,brushed,.048);
    n.panel(x,top+1.244,z,1.347,.096,1.653,grill,plain,.044,[0,0,.111]);
    for(let j=-2;j<=2;j++)for(let l=-1;l<=1;l++){
      inst(cylinder,pearl,x+l*.348,top+1.334+.044*l,z+j*.262,.062,.069,.062,slate);
      inst(cylinder,ceramic,x+l*.348,top+1.376+.044*l,z+j*.262,.053,.018,.053,[0xe7b34f,0xef5e5e,0x86e0ca][l+1])
    }
    plaque(a.close,x-.752,top+.692,z,'逐浪灯阵','DRONE   SHOW',1.421,-PI*.5,{bg:'#174e50',rim:'#fbd795'});
    halo(x,top+1.343,z,2.463,.75,0x6bfad8);
    pool(x,top,z,2.491,2.38,0x72e5cc,.334);
    stain(x,top,z,3.311,3.418)
  }
  for(let j=0;j<12;j++){
   const x=5+(j+.5)*13/12,y=top+(j+1)*(lower-top)/12;
   deckAt(m,x,0,13/12+.002,48,y,ipe,j%2?0xd7ab7c:0xbe9063,.481);
   n.panel(x+.495,y+.016,0,.072,.028,47.886,0xf0c38e,oak);
   for(let k of [-1,1]){
    m.panel(x,y-.396,23.756*k,1.118,.761,.39,slate,brushed);
    const v=23.711*k;
    n.pole([x,y-.127,v],[x,y+1.077,v],.046,teak,ipe,7);
    bodyAt(x,v,1.092,.173,y-.527,y+1.148,'rail');
    if(j%3===1){
      for(let i=0;i<4;i++){
        let z=k*(5.308+4.36*i);
        shelf(n,x,z,.816,3.752,y,.395,0x986441,ipe,'seat');
        for(let l of [-1,1]){
          n.panel(x+.093,y+.431,z+.896*l,.653,.143,1.716,i%2?0xe4d4be:0x70a99d,wool,.064);
          n.panel(x-.332,y+.623,z+.896*l,.127,.394,1.76,i%2?0xe3ab84:0x3e8887,wool,.045,[0,0,.139])
        }
        n.panel(x-.409,y+.541,z,.092,.529,3.693,cedar,ipe);
        bodyAt(x-.383,z,.181,3.748,y+.369,y+.831,'seat');
        n.panel(x+.421,y+.177,z,.029,.061,2.862,chalk,bulb);
        pool(x+.941,y+(lower-top)/12,z,1.436,2.571,honey,.349);
        if(i===0||i===2){
         const worldX=1090+x;
         action(worldX,y,centre+z,2.116,'在露天看台坐下',()=>audience(worldX,y,centre+z),
           ()=>abs(P.y-y)<1.262,.511)
        }
      }
    }
   }
  }
  // Vertical supports follow the real shore. In shallow water the walk is
  // safely above kayaks, while each actual pile remains solid at water level.
  deckAt(m,25.5,0,15,48,lower,ipe,0xd0a174,.404);
  for(let k of [-1,1]){
    for(let h of [.535,1.082])m.pole([5,top+h,23.711*k],[18,lower+h,23.711*k],.036,teak,ipe,8);
    rail(n,[18,23.753*k],[32.786,23.753*k],lower)
  }
  rail(n,[32.786,-23.784],[32.786,23.784],lower);
  for(let j=0;j<5;j++)for(let k=0;k<7;k++){
    let x=6+j*6.411,z=-22.641+k*7.563,y=j<2?top+(x-5)*(lower-top)/13-.431:lower-.172;
    const b=groundY(1090+x,centre+z);
    if(y-b>.06){
      m.panel(x,(y+b)*.5-.327,z,.348,y-b+.65,.348,slate,plain);
      bodyAt(x,z,.341,.341,b-.512,y-.137,'post')
    }
    if(j===4){
      const r=k===3?.077:.224;
      m.pole([x,lower,z],[x,lower+1.227,z],r,slate,brushed,8);
      n.disc(x,lower+1.277,z,r*1.133,.166,honey,bulb,8);
      n.disc(x,lower+1.404,z,r*1.271,.102,copper,brushed,8);
      bodyAt(x,z,r*2,r*2,lower-.06,lower+1.49,'post');
      halo(x,lower+1.284,z,r*13,.62);pool(x-.753,lower,z,2.976,3.136,honey,.432)
    }
  }
  for(let k of [-1,1]){
    for(let j=0;j<3;j++){
      const x=25.556,z=k*(6.719+j*6.812);
      post(x,z,lower,4.037);n.disc(x,lower+4.091,z,.153,.173,copper,brushed,9);
      m.pole([x,lower+4.051,z],[x,lower+4.051,z-k*1.706],.064,ash,oak,9);
      drop(x,lower+3.952,z-k*1.316,lower+4.051);
      tie(x,lower+3.952,z-k*1.316,.411,0xff9967,true)
    }
  }
  a.end();
  name('nightShow','逐浪灯阵',1092,top,centre,PI/2,.244,'选队形、调色、把三幕灯阵排成演出。白天可预演，夜间公演有奖励。',6.168);
  action(1092,top,centre,4.385,'编排海上无人机灯光秀',showMenu,()=>abs(P.y-top)<1.091,.946);
  name('nightPier','灯影海台',1114,lower,centre,PI/2,.033,'看海听风，坐下等候灯阵开演。',7.246);
  action(1114,lower,centre,3.844,'在海台看灯',()=>audience(1114,lower,centre),()=>abs(P.y-lower)<1.106,.594);
  Trips.shortcuts.nightPier=()=>audience(1114,lower,centre);Trips.shortcuts.nightShow=showMenu
 }
 theatre();
 // Existing scanned planting materials are instanced. Only the physical
 // trunk curve and crown bounds are added to the collision index.
 function planting(){
   const batch=landscapeGroup('汐光集 · 沙滩花园'),trees=[];
   // Use the same sampled kerbs as the T4 wearing course and its single
   // inner footway. Test the foliage envelope, not just the root point.
   const loop=typeof Canal10==='undefined'?null:Canal10.streets?.find(e=>e.kind==='transfer');
   const edges=loop?.verges,span=[],settled=[],shifts=[];
   let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
   if(edges){
     const mid=edges[0].map((a,i)=>{
       const b=edges[1][i];
       west=min(west,a.x,b.x);east=max(east,a.x,b.x);
       north=min(north,a.z,b.z);south=max(south,a.z,b.z);
       return {x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,w:.5*hypot(a.x-b.x,a.z-b.z)}
     });
     for(let j=1;j<mid.length;j++){
        const a=mid[j-1],b=mid[j],u=b.x-a.x,v=b.z-a.z,l=hypot(u,v);
        if(l>.001)span.push({x:a.x,z:a.z,w:max(a.w,b.w),u:u/l,v:v/l,l})
     }
   }
   function pavement(x,z,r){
     if(x<west-r-.04||x>east+r+.04||z<north-r-.04||z>south+r+.04)return null;
     let best=Infinity,side=null;
     for(const e of span){
       const f=max(0,min(e.l,(x-e.x)*e.u+(z-e.z)*e.v));
       const a=e.x+e.u*f,b=e.z+e.v*f,d=(x-a)**2+(z-b)**2;
       // 4 cm covers the chord sagitta and Float32 quantisation.
       if(d>=best||d>(e.w+r+.04)**2)continue;
       best=d;side={x:a,z:b,u:e.u,v:e.v,w:e.w}
     }
     return side
   }
   const close=(x,z)=>x>west-5&&x<east+5&&z>north-5&&z<south+5;
   // These bounds include the greatest displacement in botany.js wind().
   // Move a plant across the nearest edge onto free soil. Never advance
   // the generator while trying locations: the next palm and every
   // subsequent collision box must stay in their original positions.
   const reach=[1.04,1.15,1.14,.91,1.12,.93];
   function resite(x,z,r,p){
     const sign=(x-p.x)*p.v-(z-p.z)*p.u<0?-1:1;
     for(const s of [sign,-sign])for(const along of [0,-1.768,1.768,-3.34,3.34]){
        const offset=s*(p.w+r+.211+.389*(1+cos(2.13*x+z)));
        const a=p.x+offset*p.v+along*p.u,b=p.z-offset*p.u+along*p.v;
        if(pavement(a,b,r+.096)||coastalLinks100().reserved(a,b,r)||
           typeof eastGarden10==='function'&&eastGarden10(a,b,r+.081))continue;
        if(settled.some(t=>(t.x-a)**2+(t.z-b)**2<(.74*(r+t.r))**2))continue;
        const y=groundY(a,b);
        if(y<1.47||abs(y-groundY(x,z))>.169)continue;
        return {x:a,z:b,y,r}
     }
   }
   function addShrub(tr,tint,h,style){
     batch.add(archipelagoPlants.shrubs[style%6],archipelagoPlants.shrub,tr,tint,0,h>.931?83:44,h>1.27)
   }
   function shrub(x,z,h,style){
    let y=groundY(x,z);
    if(y<.36)return;
    if(typeof eastGarden10==="function"&&eastGarden10(x,z,1.0)||coastalLinks100().reserved(x,z,1.13)){random();random();random();return}
    let tr=new T.Matrix4().makeRotationY(rnd(0,TAU)).scale(new V(h,h*rnd(.77,1.31),h)).setPosition(x,y-.056,z);
    const tint=color(0xf1f9d6,rnd(.75,1.14));
    if(close(x,z)){
      const r=h*reach[style%6],p=pavement(x,z,r);
      if(p){shifts.push({x,z,r,p,h,style,tr,tint});return}
      settled.push({x,z,r})
    }
    addShrub(tr,tint,h,style)
   }
   function palm(x,z,h,a){
    if(!inLagoon(x,z)||coast(x,z)>-3.6||trees.some(([u,v])=>(x-u)**2+(z-v)**2<21))return;
    const y=groundY(x,z),j=Math.floor(random()*5),tr=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x,y-.071,z);
    trees.push([x,z]);
    const tint=color(0xeaf6e1,rnd(.812,1.06));
    if(!coastalLinks100().reserved(x,z,3.68)&&(typeof eastGarden10!=="function"||!eastGarden10(x,z,2.65))){
    if(close(x,z))settled.push({x,z,r:.046*h});
    batch.add(palms[j],leaf,tr,tint,24,436,true);
    batch.add(pinnate[j],archipelagoPlants.solidLeaf,tr,tint,0,24,true);
    const {lean,h:height,sw}=palms[j].userData.trunk;
    const pt=u=>new V(lean*u*u,height*u,sw*sin(u*PI)).applyMatrix4(tr);
    let p=pt(0);
    for(let i=1;i<=6;i++){
     const q=pt(i/6),w=(.047-.00272*i)*h;
     bodyAt((p.x+q.x)*.5,(p.z+q.z)*.5,w+abs(p.x-q.x),w+abs(p.z-q.z),p.y-.036,q.y+.014,'trunk');
     p=q
    }
    canopyAt(p.x,p.z,h*.34,p.y-h*.196,p.y+h*.249);
    if(y>1.612)stain(x,y,z,h*.679,h*.679);
    }
    for(let i=0;i<4;i++)shrub(x+rnd(-1.534,1.534),z+rnd(-1.534,1.534),rnd(.416,1.629),i%3)
   }
   for(let k of [-1,1]){
     for(let i=0;i<7;i++){
       const x=867.831+i*8.913,z=centre+k*(12.392+1.106*cos(i*2.147));
       palm(x,z,rnd(8.5,14.471),k*1.42)
     }
     for(let j=0;j<15;j++){
       const x=917.39+j*7.113,z=centre+k*rnd(25.278,31.645);
       palm(x,z,rnd(8.71,15.112),rnd(0,TAU))
     }
     for(let i=0;i<7;i++)palm(1059.156+i*.531,centre+k*(13.672+i*7.363),rnd(7.297,12.704),rnd(-.2,.2));
     for(let i=0;i<7;i++)palm(1070.731+i*6.342,centre+k*rnd(30.244,34.176),rnd(8.72,14.33),rnd(0,TAU));
     for(let i=0;i<550;i++){
       let x=rnd(868,1118),z=centre+k*rnd(13.054,k<0?104:76);
       if(abs(z-centre)<(x<914?15:x<1018?24:x<1057?42:28))continue;
       if(i%4===1)palm(x,z,rnd(6.728,14.118),rnd(0,TAU));
       else shrub(x,z,rnd(.316,1.683),i%6)
     }
   }
   // Wait until the existing trunks and ground cover have all been
   // recorded before choosing gaps between them. Keep the original tint,
   // yaw, scale, visibility limits and draw batch.
   for(const {x,z,r,p,h,style,tr,tint} of shifts){
     const spot=resite(x,z,r,p);
     if(!spot)continue;
     settled.push(spot);
     tr.setPosition(spot.x,spot.y-.056,spot.z);
     addShrub(tr,tint,h,style)
   }
   batch.finish()
 }
 planting();
 // A tiny cast is hired on demand. A person is only present and solid when
 // the corresponding counter is in range. Shared anatomy stays in the cache.
 const counters=anchors.map(([id,title,x,z,a],i)=>{
    const k=a===0?1:-1;
    return {id,x:x+k*(i===3?-.407:1.108),z:z+2.987*k,a,order:i}
 });
 const staff=[];
 const marketFeet10=Pedestrian10.shadows(root,6,'汐光集 · 双足接触');
 function vendors(t){
   marketFeet10.reset();
   const shortlist=[];
   if(P.x>900&&P.x<1041&&abs(P.z-centre)<49&&P.y<13){
    for(const c of counters){
      const d=hypot(P.x-c.x,P.z-c.z);
      const m=IslandClock.visual;
      const serving=onShift36(c.order,m);
      if(!serving&&!(state.modal&&staff.some(s=>s.c===c)))continue;
      if(state.peer&&abs(state.peer.y-deck)<1.75&&hypot(state.peer.x-c.x,state.peer.z-c.z)<.727)continue;
      if(d<(marketTraffic>.67?38:32))shortlist.push({c,d})
    }
    shortlist.sort((a,b)=>a.d-b.d);shortlist.length=min(4,shortlist.length)
   }
   for(const slot of staff)if(slot.c&&!shortlist.some(q=>q.c===slot.c)){
    slot.remove?.();slot.remove=null;slot.c=null;slot.actor.root.visible=false;slot.shade.visible=false
   }
   for(let {c,d} of shortlist){
    let slot=staff.find(s=>s.c===c);
    if(!slot){
      if(d<1.293)continue;
      slot=staff.find(s=>!s.c);
      if(!slot){
        const kind=['host','ranger','guide','coach'][staff.length],actor=typeof Crowd10==='undefined'?makeActor(kind,null,'attendant'):Crowd10.reserve103(kind);
        const shade=diskShadow();root.add(actor.root);root.add(shade);
        slot={actor,shade,style:Pedestrian10.style(kind),c:null,remove:null};staff.push(slot)
      }
      slot.c=c;slot.actor.root.visible=true;
      if(typeof Crowd10!=='undefined')Crowd10.assign103(slot.actor,c.id);
      slot.shade.visible=true;slot.shade.position.set(c.x,deck+.022,c.z);
      slot.remove=liveBlock(c.x,c.z,.461,.423,0,deck-.015,deck+1.721,'shopkeeper')
    }
    const delta=shortAngle(Math.atan2(P.x-c.x,P.z-c.z)-c.a);
    const actor=slot.actor;
    const hello=d<14&&d>7&&(t+c.order*1.684)%19<2.17,serving=d<7&&!!state.modal;
    const face=c.a+clamp(delta,-.634,.634);
    const gait=Pedestrian10.pose(slot,c,t,c.x,deck,c.z,face,actor.scale,slot.style,(c.order*.617)%1,0);
    Pedestrian10.sync(actor,gait);
    actor.pose(t+c.order*.937,0,hello,'',0,serving);
    Pedestrian10.finish(actor,gait,d>4,!hello&&!serving);
    if(typeof Crowd10!=='undefined')Crowd10.attend103(actor,t);
    marketFeet10.draw(gait,false)
   }
 }
 function gate(){
    Trips.pick('汐光集 · 东海岸','从榕荫里一直往东。白天选鲜鱼、做海盐皂，傍晚灯笼亮起。海边剧场从 18:30 至次日 05:30 可以公演。',[
      ['海鲜与手作','去朝汐鱼铺，对面就是海盐手作铺。',()=>warpTo('nightSea')],
      ['为灯笼染色','选绢色、画上纹样，挂在海台的灯架上。',()=>Trips.play('nightDye')],
      ['逐浪灯阵','在木阶剧场编排三幕无人机表演。',()=>Trips.play('nightShow'),true],
      ['步行看海','沿中央通道穿过商铺和剧场，去海台。',()=>navigateTo('nightPier')]
    ])
 }
 name('nightGate','汐光集',902,base,centre,PI/2,.019,'向东走是海鲜摊、盐皂工坊、露天茶座和逐浪剧场。昼市入夜即化作灯市。',6.94);
 action(902,base,centre,4.713,'查看汐光集导览',gate);Trips.shortcuts.nightGate=gate;
 // Low planted stands alternate with the entrances, leaving the entire
 // centre lane and both sides of every sales counter accessible.
 const bedXs=[914.664,926.068,954.124,986.871,1017.023,1034.126];
 function borders(){
    const flora=landscapeGroup('汐光集 · 芳草台');
    // Landscape instances are outside the stalls' light volume material.
    // Reuse their wind and leaf normals, evaluating just the nearer globe.
    const plant=archipelagoPlants.shrub,leaf=plant.clone();
    leaf.userData.islandLight=true;
    leaf.customProgramCacheKey=()=>plant.customProgramCacheKey()+'-market-globe';
    leaf.onBeforeCompile=function(sh,...args){
      plant.onBeforeCompile.call(this,sh,...args);
      sh.uniforms.globeHour10=dayBright;
      sh.fragmentShader='uniform float globeHour10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        float bedX10=folP.x<940.?(folP.x<920.3?${bedXs[0]}:${bedXs[1]}):
                     folP.x<1002.?(folP.x<970.?${bedXs[2]}:${bedXs[3]}):
                     (folP.x<1025.?${bedXs[4]}:${bedXs[5]});
        vec3 globe10=vec3(bedX10+sign(folP.x-bedX10)*1.66,3.056,-500.+sign(folP.z+500.)*4.769)-folP;
        float r10=dot(globe10,globe10);
        float fall10=globeHour10*(1.-smoothstep(.015,1.59,r10))/(.091+r10);
        vec3 dir10=globe10*inversesqrt(r10+.0001);
        float facet10=.36+.64*abs(dot(dir10,normalize(folN)));
        outgoingLight+=(diffuseColor.rgb+vec3(.032,.009,.001))*vec3(1.37,.63,.143)*facet10*fall10;
        #include <opaque_fragment>`);
    };
    for(let i=0;i<6;i++)for(let k of [-1,1]){
      const x=bedXs[i],z=centre+k*4.769;
      inst(box,coaster,x,2.021,z,3.627,.614,1.116,jade,null,true,154);
      inst(box,coaster,x,2.322,z,3.736,.101,1.185,ash,null,true,145);
      inst(box,coaster,x,2.38,z,3.579,.051,1.005,cedar,null,true,138);
      bodyAt(x,z,3.738,1.193,base,2.744,'pot');
      for(let j=0;j<10;j++){
       const h=.37+.218*hash(i*173,j*27+k),angle=i*.54+j*2.34;
       const tr=new T.Matrix4().makeRotationY(angle).scale(new V(h,h*1.384,h));
       tr.setPosition(x+(j-4.5)*.337,2.301,z+.175*sin(j*1.56));
       flora.add(archipelagoPlants.shrubs[[0,3,1,0,2][j%5]],leaf,tr,0xf1ffc4,0,92,true)
      }
      for(let j of [-1,1]){
       inst(cylinder,pearl,x+1.66*j,2.708,z,.039,.702,.039,brass);
       inst(round,bulb,x+1.66*j,3.056,z,.117,.123,.117,0xffe5bf);
       halo(x+1.66*j,3.056,z,1.483,1.176,0xffb552)
      }
      for(let j=-8;j<=8;j++)inst(box,coaster,x+.203*j,2.036,z-k*.573,.096,.471,.057,j%2?0xa77549:0xb3865d);
      inst(box,bulb,x,1.866,z-k*.607,3.613,.043,.038,chalk);
      for(let j of [-1,1])fixture(x+j*.91,1.866,z-k*.626,1.91,.6);stain(x,base,z,5.886,2.441)
    }
    flora.finish()
 }
 borders();
 // A compact irradiance volume anchored to the actual hanging points. Two
 // neighbouring RGBA tiles per slice contain flux, guest dye contribution,
 // the signed first angular moment and a shallow stone/wood bounce term.
 // Voxel centres are one metre apart; empty edge cells clip the field.
 function lampLight(){
   const W=256,H=86,D=11,x0=872,y0=1,z0=-543,N=W*H;
   const data=new Uint8Array(N*D*8),work=new Float32Array(N*8);
   const sources=[];
   function source(x,y,z,tint,r,power,dye=false,down=.83){
     const c=color(tint);
     const k=max(.01,c.r,c.g,c.b);
     // A warm bulb still contributes through the uncoloured lower opening.
     const a=dye?0:.37;
     sources.push({x,y,z,r,power,dye,down,
       red:.63+a*c.r/k,green:.459+a*c.g/k,blue:.264+a*c.b/k})
   }
   for(const [x,y,z,r,c,custom] of lamps){
     const wide=y>5.72;
     source(x,y-1.045*r,z,c,wide?6.88:5.83,(wide?4.86:3.73)*r*r/.1024,custom)
   }
   for(const [x,y,z,r,p,c,d] of fixtures)source(x,y,z,c,r,p,false,d);
   // Each cell belongs to the open arcade or the back of one of the six
   // stalls. A light cannot shine through the boarded rear wall. Open
   // side windows admit light above the counter and below the lintel.
   const room=new Int8Array(N),roof=new Float32Array(N);
   for(let [j,[,,x,z,a]] of anchors.entries()){
     for(let u=-7;u<=7;u++)for(let v=-5;v<=6;v++){
       const i=(x+u-x0)+(z+v*(a?-1:1)-z0)*W;
       room[i]=j+1;
       const t=(v+6.417)/12.831;
       roof[i]=5.963+1.438*sin(PI*t)+.287*cos(PI*t)
     }
   }
   for(const l of sources){
     l.room=room[Math.round(l.x-x0)+Math.round(l.z-z0)*W]||0;
     l.left=max(0,Math.ceil(l.x-x0-l.r));l.right=min(W-1,Math.floor(l.x-x0+l.r));
     l.front=max(0,Math.ceil(l.z-z0-l.r));l.back=min(H-1,Math.floor(l.z-z0+l.r))
   }
   // Reuse one scratch slice. No per-frame lamp searches, texture uploads,
   // shadow maps or extra light passes, even when the dye selection changes.
   for(let j=0;j<D;j++){
     work.fill(0);
     const Y=y0+j;
     for(const l of sources){
       const dy=l.y-Y,r2=l.r*l.r;
       if(dy*dy>=r2)continue;
       for(let iz=l.front;iz<=l.back;iz++){
         const Z=z0+iz,dz=l.z-Z,d2=dy*dy+dz*dz;
         if(d2>=r2)continue;
         for(let ix=l.left;ix<=l.right;ix++){
           const dx=l.x-x0-ix,sq=d2+dx*dx;
           if(sq>=r2)continue;
           const idx=ix+iz*W,n=idx*8,booth=room[idx];
           let trans=1;
           if(booth&&l.room!==booth){
             if(abs(l.z-centre)>19.5)continue;
             trans=abs(l.z-centre)>11?(Y>2.95&&Y<4.95&&abs(l.z-centre)<17.55?.8:.22):.76
           }
           if(l.room&&booth!==l.room){
             if(abs(Z-centre)>19.5)continue;
             trans*=abs(Z-centre)>11?(l.y>2.95&&l.y<4.95&&abs(Z-centre)<17.55?.86:.23):.88
           }
           if(booth&&Y>=roof[idx])trans*=.035;
           const inv=1/sqrt(sq+.31),up=dy*inv,edge=1-sq/r2;
           const power=trans*l.power*edge*edge*(1-l.down*.5*(1-up))/(sq+1.88);
           work[n]+=power*l.red;work[n+1]+=power*l.green;work[n+2]+=power*l.blue;
           if(l.dye)work[n+3]+=power;
           work[n+4]+=power*dx*inv;work[n+5]+=power*up;work[n+6]+=power*dz*inv;work[n+7]+=power
         }
       }
     }
     for(let i=0;i<N;i++){
       const n=i*8,flux=work[n+7];
       // A short, low-frequency return from the paving softens the dark gap
       // between cross-spans. Keep it at ground level and out of the shops.
       let returnLight=0;
       if(Y<6&&i%W>33&&i%W<177&&abs(Math.floor(i/W)-43)<8){
         const edge=S(8,4,abs(Math.floor(i/W)-43))*S(34,43,i%W)*S(177,161,i%W);
         returnLight=edge*(6-Y)*.021*(min(1.,work[n-48+7])+min(1.,work[n+48+7])+
           min(1.,work[n-32+7])+min(1.,work[n+32+7]))
       }
       if(flux<.0001&&returnLight<.001)continue;
       const offset=(2*(j*N+i)-i%W)*4,b=offset+4*W;
       const gain=255/(2+.764*flux);
       for(let k=0;k<4;k++)data[offset+k]=min(255,Math.round(work[n+k]*gain));
       for(let k=0;k<3;k++)data[b+k]=Math.round(127.5+127.5*work[n+4+k]/max(.0001,flux));
       data[b+3]=Math.round(255*min(1,flux/(.51+flux)*(room[i]?.96:.68)*S(8.7,1.75,Y)+returnLight))
     }
   }
   const map=new T.DataTexture(data,2*W,H*D,T.RGBAFormat,T.UnsignedByteType);
   map.name='汐光集 · 灯位与檐下漫射';map.minFilter=map.magFilter=T.LinearFilter;
   map.generateMipmaps=false;map.needsUpdate=true;
   const uniforms={...work36,marketMap10:{value:map},marketDye10:pendants.material.uniforms.chosen,
     marketHour10:dayBright,marketDark10:midnight};
   const vary='varying vec3 marketPoint10;\n';
   const header=vary+lighting36+`uniform sampler2D marketMap10;
     uniform float marketHour10,marketDark10;
     uniform vec3 marketDye10;
     vec3 marketFlux10(vec3 pos, vec3 wn, vec3 viewDir, out float mask){
       mask=0.;
       vec3 cell=pos-vec3(${x0}.,${y0}.,${z0}.);
       if(marketHour10<.001 || cell.x<0. || cell.x>${W-1}. || cell.z<0. || cell.z>${H-1}. ||
          cell.y<0. || cell.y>=${D-1}. || dot(viewDir,viewDir)>30976.)return vec3(0.);
       vec2 uv=(cell.xz+vec2(.5,.5+floor(cell.y)*${H}.))/vec2(${2*W}.,${H*D}.);
       vec2 shift=vec2(0.,1./${D}.);
       vec4 light=mix(texture2D(marketMap10,uv),texture2D(marketMap10,uv+shift),fract(cell.y));
       uv.x+=.5;
       vec4 moment=mix(texture2D(marketMap10,uv),texture2D(marketMap10,uv+shift),fract(cell.y));
       vec3 ray=moment.xyz*2.-1.;
       float edge=smoothstep(0.,.62,cell.y)*(1.-smoothstep(${D-2}.,${D-1}.,cell.y));
       float level=edge*marketHour10*(1.-smoothstep(116.,176.,length(viewDir)));
       float peak=max(.01,max(marketDye10.r,max(marketDye10.g,marketDye10.b)));
       vec3 flux=2.*(light.rgb+.37*light.a*marketDye10/peak);
       // The shared directional light can still graze the avenue during
       // the sun/moon transition. Attenuate only the local precinct.
       float inside10=(1.-smoothstep(119.,126.,abs(pos.x-1000.)))*
                      (1.-smoothstep(35.,41.,abs(pos.z+500.)));
       mask=level*max(inside10,smoothstep(.015,.22,max(flux.r,flux.g)));
       float nl=clamp(dot(wn,ray),-1.,1.);
       float envelope=.29+.91*max(0.,nl)+.14*nl;
       vec3 bounce=vec3(1.,.727,.493)*(.23-.126*wn.y)*moment.w;
       return level*(flux*envelope+bounce)*taskLight36(pos);
     }
   `;
   const bound=new WeakSet();
   function bind(m,person=false){
     if(!m||bound.has(m)||!m.isMeshPhongMaterial)return;
     bound.add(m);
     const init=m.onBeforeCompile,key=m.customProgramCacheKey();
     m.customProgramCacheKey=()=>key+'-market-volume-'+(person?1:0);
     m.onBeforeCompile=function(sh,...args){
       init.call(this,sh,...args);
       if(sh.uniforms.marketMap10)return;
       Object.assign(sh.uniforms,uniforms);
       sh.vertexShader=vary+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
         vec4 localMarket10=vec4(transformed,1.);
         #ifdef USE_INSTANCING
          localMarket10=instanceMatrix*localMarket10;
         #endif
         marketPoint10=(modelMatrix*localMarket10).xyz;`);
       sh.fragmentShader=header+sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
         float covered10;
         vec3 marketNN10=inverseTransformDirection(normal,viewMatrix);
         vec3 spill10=marketFlux10(marketPoint10,marketNN10,vViewPosition,covered10);
         float shadeMarket10=covered10*marketDark10;
         reflectedLight.directDiffuse*=1.-.94*shadeMarket10;
         reflectedLight.directSpecular*=1.-.97*shadeMarket10;
         ${person?'':`
         // Compress skylight on low, upward-facing stone and timber only.
         // Keep the lamp volume's true colour and angular falloff on stock,
         // shopkeepers and walls. The moon still catches the tile grain.
         float paving10=(1.-smoothstep(1.84,2.08,marketPoint10.y))*smoothstep(.42,.91,marketNN10.y);
         float lane10=(1.-smoothstep(7.6,17.,abs(marketPoint10.z+500.)))*paving10;
         reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.22,.28,.40),shadeMarket10*lane10);
         float local10=smoothstep(.042,.684,spill10.r);
         spill10*=mix(vec3(1.),vec3(.13,.092,.061)+vec3(.287,.224,.179)*local10,lane10*marketDark10);
         `}
         reflectedLight.indirectDiffuse+=diffuseColor.rgb*spill10*${person?'1.24':'1.'};`)
     }
   }
   function actor(group){group.traverse(o=>{if(o.isMesh)bind(o.material,true)})}
   const replacements=new Map();
   root.traverse(o=>{
     const source=o.material;
     if(!source?.isMeshPhongMaterial||source===bulb||source.transparent)return;
     if(replacements.has(source)){o.material=replacements.get(source);return}
     const m=source.clone();
     m.onBeforeCompile=source.onBeforeCompile;
     const key=source.customProgramCacheKey();
     m.customProgramCacheKey=()=>key;
     m.userData.islandLight=true;
     bind(m);replacements.set(source,m);o.material=m
   });
   return {actor,bind,has:m=>bound.has(m),map,dayBright,midnight,lanterns:lamps.length,fixtures:fixtures.length,
     wake:pendants.material.uniforms.wake,dye:uniforms.marketDye10,pattern:pendants.material.uniforms.tiePattern,bedXs}
 }
 // A resident normally pauses when approached. Their patrol expands in the
 // evening; the width of the lane always leaves room for a passing scooter.
 function hosts(){
    const guest=(role,name,x,z,lines)=>{
      npc(role,name,x,z,0,2.42,lines);
      const guide=people[people.length-1];guide.ground=diskShadow();
      return guide
    };
    const path=guest('guide','小汐 · 市集向导',956.639,-502.529,[
      ['新鲜的鱼刚送到，蓝色棚子是鱼铺。对面能自己做海盐皂。','nightSea'],
      ['我喜欢在落日时染一盏绢灯。选好纹样，灯就会挂在海台上。','nightDye'],
      ['走过前面的白帆凉棚，海边剧场的灯阵可以自己排练。','nightShow']]);
    const engineer=guest('ranger','远帆 · 放飞师',1011.751,-497.039,[
      ['沿中心路往东就到木阶看台。选三幕图案，天黑以后来指挥一场。','nightShow'],
      ['看灯阵要找个开阔的地方。海台离海近，还能看见灯在水上的倒影。','nightPier'],
      ['要去吃晚饭吗？炭火小馆有海鲜套餐。','nightGrill']]);
    Trips.handlers.push((t,dt)=>{
     for(let h of [path,engineer])if(hypot(P.x-h.x,P.z-h.z)>9){
       const v=1.411+2.261*marketTraffic;
       h.len=L(h.len,v,1-Math.exp(-dt*.338))
     }
    })
 }

 hangers.end();flush();paintLanterns();footlight();
 const lighting=lampLight();hosts();
 const evening=m=>m>=1110||m<330;
 const fixed=(v,maxN,d=0)=>Number.isInteger(v)&&v>=0&&v<maxN?v:d;
 function dyeSpec(){let d=Trips.book.paper9;return {color:fixed(d?.color,tones.length),pattern:fixed(d?.pattern,3)}}
 function hue(d){
   const u=pendants.material.uniforms;
   u.chosen.value.set(tones[d.color][1]);u.tiePattern.value=d.pattern
 }
 const restore=()=>hue(dyeSpec());restore();Trips.adjustBook?.add(restore);
 function dye(){
   const d=dyeSpec(),s={kind:'lanternDye',title:'染灯工坊 · 绢灯',exit:'nightDye'};
   const patterns=['潮纹','菱窗','繁花'];
   const u=pendants.material.uniforms;
   const previewLit=()=>u.sampleLit.value<0?dayBright.value>.5:u.sampleLit.value>.5;
   s.buttons=[
     ['KeyC','换绢色',()=>{d.color=(d.color+1)%tones.length;hue(d)}],
     ['KeyQ','换纹样',()=>{d.pattern=(d.pattern+1)%patterns.length;hue(d)}],
     ['KeyF',()=>previewLit()?'看原色':'点亮试试',()=>{u.sampleLit.value=previewLit()?0:1}],
     ['KeyE','挂到海台',()=>{
       Trips.book.paper9={...d};Trips.store();Trips.leave(true);warpTo('nightPier',{silent:true});
       toast(tones[d.color][0]+' · '+patterns[d.pattern]+'绢灯挂好了。左右两侧都能看到。',3.619)
     },'main']
   ];
   s.spin=(x,y)=>{s.pan=clamp(s.pan+x,-1.033,1.033);s.tilt=clamp(s.tilt+y,-.33,.44)};
   s.enter=()=>hue(d);
   s.tick=()=>Trips.status(tones[d.color][0]+'　·　'+patterns[d.pattern],'拖动环顾花灯，试亮不会改变全岛时间。');
   s.lens=()=>{
     let a=s.pan,r=innerWidth<innerHeight?2.413:1.879;
     Trips.gaze(new V(1002+r*sin(a),4.191-s.tilt,-490.676-r*cos(a)),new V(1002,4.091,-490.676),49)
   };
   s.free=()=>{u.sampleLit.value=-1;restore()};
   return Trips.begin(s)
 }
 function audience(x,y,z){
   const s={kind:'nightSeat',title:'逐浪剧场 · 看海'};
   const onDeck=x>1113;
   s.buttons=[
    ['KeyQ','编排灯阵',()=>{Trips.leave(true);Trips.play('nightShow')}],
    ['KeyF','留影',()=>Trips.snapshot('汐光集 · 海台')],
    ['KeyE','起身',()=>Trips.leave(true),'main']
   ];
   s.tick=()=>Trips.status(evening(IslandClock.minutes)?'夜市 · 临海看台':'昼市 · 临海看台','拖动环顾。灯阵可随时预演，夜间也可参加公演。');
   s.lens=()=>Trips.camera(x,y+(onDeck?1.653:1.264),z,PI/2+s.pan,.105+s.tilt,66);
   return Trips.begin(s)
 }
 function patrons(t){
    // The dining room fills after sunset. Two shared rigs follow the nearest
    // table; neither a dormant customer nor a hidden seat can block the way.
    let selected=null,closest=33;
    const hour=IslandClock.visual,lunch=hour>=673&&hour<842,supper=hour>=1021&&hour<1397;
    if((lunch||supper)&&P.x>912&&P.x<1122&&abs(P.z-centre)<54&&P.y<15){
      for(let table of seating){
        const d=hypot(P.x-table[0].x,P.z-table[0].z);
        const score=d-(dining[0]?.q===table[0]?3.61:0);
        if(score<closest&&table.every(q=>hypot(q.x-P.x,q.z-P.z)>.959&&
           (!state.peer||abs(state.peer.y-q.y)>1.86||hypot(state.peer.x-q.x,state.peer.z-q.z)>1.024))){
           selected=table;closest=score
        }
      }
    }
    for(let i=0;i<2;i++){
      let s=dining[i],q=selected?.[i];
      if(!s&&!q)continue;
      if(!s){
        const actor=makeActor(i?'guide':'ranger',null,'visitor');
        root.add(actor.root);s={actor,q:null,release:null};dining.push(s)
      }
      if(q!==s.q){
        s.release?.();s.release=null;s.q=q;s.actor.root.visible=!!q;
        if(!q)continue;
        s.actor.root.position.set(q.x,q.y+.073,q.z);
        s.actor.root.rotation.set(0,q.a,0);
        s.release=liveBlock(q.x,q.z,.43,.44,0,q.y+.696,q.y+1.556,'visitor')
      }
      if(q){
         const speaking=(t+4.591*i)%8.642<2.634;
         const gait=Pedestrian10.pose(s,q,t,q.x,q.y,q.z,q.a,s.actor.scale,i?0:1,.21+i*.541,0,.583);
         Pedestrian10.sync(s.actor,gait);
         s.actor.pose(t+i*1.671,0,false,'休息',.084,speaking);
         Pedestrian10.finish(s.actor,gait,true,false);
         marketFeet10.draw(gait)
      }
    }
    marketFeet10.flush()
 }
 function twilight(t){
   const phase=max(IslandClock.visual,1440-IslandClock.visual),lit=dayBright.value=S(1034,1101,phase);
   marketTraffic=S(984,1101,phase); // Keep vendor and guest schedules.
   midnight.value=S(1076,1135,phase);
   bulb.emissiveIntensity=.106+lit*1.718;
   vendors(t);patrons(t)
 }
 Trips.handlers.push(twilight);
 // ---- Sea theatre -------------------------------------------------------
 // A cue has exactly one waypoint per aircraft. The local coordinates below
 // are screen-right (world +Z), up, and depth over the water (world +X).
 const count=288,seaX=1163,seaY=29.47;
 const layouts=['双莓相遇','鲸跃','心之潮','风帆逐月','八瓣花火','海峡灯塔','潮汐星环','燕鸥掠海'];
 const motions=['微风','流光','回旋'];
 const fills=tones.map(row=>row.slice(1).map(value=>new T.Color(value).convertLinearToSRGB().toArray()));
 const template=[{shape:3,tone:2,motion:0},{shape:1,tone:1,motion:1},{shape:0,tone:4,motion:0}];
 const shapes=new Map();
 const tidy=(c,i)=>({shape:fixed(c?.shape,layouts.length,template[i].shape),tone:fixed(c?.tone,tones.length,template[i].tone),
   motion:fixed(c?.motion,motions.length,template[i].motion)});
 const plan=()=>template.map((c,i)=>tidy(Trips.book.lantern9?.[i],i));
 const persist=cues=>{Trips.book.lantern9=cues.map(tidy);Trips.store()};
 const encode=c=>c.shape+c.tone*8+c.motion*64;
 const decode=(v,i)=>tidy({shape:v%8,tone:(v>>3)%8,motion:v>>6},i);
 function arrangement(key){
   if(shapes.has(key))return shapes.get(key);
   const out=[];
   function put(x,y,ink=0,d=0){
    const x0=d;
    // Where two projected strokes meet, keep them on distinct depth planes.
    // This avoids assigning two aircraft the same spatial target.
    for(let j=0;j<36;j++){
     let clear=true;
     for(let q of out){
      if((x-q.z)**2+(y-q.y)**2+(d-q.x)**2<.975*.975){clear=false;break}
     }
     if(clear)break;
     d=x0+(j%2?1:-1)*(1+Math.floor(j/2))*1.041
    }
    out.push({x:d,y,z:x,ink})
   }
   function trace(n,f,ink=0,closed=false){
    for(let j=0;j<n;j++){
      const u=j/(closed?n:n-1),[x,y,d=0]=f(u);
      put(x,y,typeof ink==='function'?ink(u,j):ink,d)
    }
   }
   function path(n,nodes,ink=0,closed=false,hard=false){
    let p=nodes.map(([x,y,d=0])=>new V(x,y,d));
    if(hard&&closed)p.push(p[0].clone());
    let route;
    if(hard){
      route=new T.CurvePath();
      for(let i=1;i<p.length;i++)route.add(new T.LineCurve3(p[i-1],p[i]))
    }else route=new T.CatmullRomCurve3(p,closed,'centripetal');
    route.arcLengthDivisions=max(150,n*4);
    trace(n,u=>route.getPointAt(u).toArray(),ink,closed)
   }
   const oval=(n,x,y,w,h,ink,d=0)=>trace(n,t=>[x+w*cos(TAU*t),y+h*sin(TAU*t),d],ink,true);
   function star(n,x,y,r,ink,points=4,d=0){
     const p=[];
     for(let j=0;j<2*points;j++){
       let a=PI*.5+PI*j/points,q=(j%2?.385:1)*r;
       p.push([x+q*cos(a),y+q*sin(a),d])
     }
     path(n,p,ink,true,true)
   }
   if(key===-1){
     for(let i=0;i<12;i++)for(let j=0;j<24;j++)put((j-11.5)*2.08,-23.32+i*.082+.827*sin(.473*j),j%3,(i-5.5)*1.972)
   }else if(key===0){
     path(65,[[-11.13,6.62],[-16.31,7.48],[-20.12,4.592],[-19.07,-1.939],[-15.712,-8.41],[-10.71,-12.278],[-5.341,-8.21],[-2.382,-2.14],[-2.363,3.71],[-5.837,7.36]],0,true);
     path(40,[[-11.174,8.098],[-17.982,12.951],[-14.679,12.387],[-11.741,10.977],[-11.921,15.583],[-9.768,11.508],[-4.2,13.756],[-6.283,10.118],[-4.727,8.513]],2,true,true);
     for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){
       const x=-15.837+j*1.732+3.319*i,y=3.728-j*3.531;
       path(3,[[x-.237,y+.483],[x,y-.628],[x+.287,y+.464]],2)
     }
     oval(57,10.804,-2.006,9.857,9.854,1);
     star(24,10.914,2.322,3.481,2,5);
     path(22,[[3.017,-3.037],[5.586,-7.660],[10.548,-9.631],[15.042,-8.139]],1);
     path(17,[[9.843,8.348],[12.013,12.14],[17.448,13.815],[15.336,10.423],[12.336,8.635]],2,true);
     path(13,[[9.151,8.212],[5.331,11.192],[1.537,11.294],[3.213,8.547]],2,true);
     star(10,23.127,9.327,1.995,2);star(10,-23.506,9.316,2.138,2)
   }else if(key===1){
     path(105,[[-12,-5.421],[-6.307,1.821],[2.941,5.266],[12.567,4.696],[18.394,1.659],[18.318,-2.871],
       [11.423,-7.856],[3.213,-9.139],[-5.363,-8.559],[-12.583,-6.736],[-17.836,-6.296],[-22.412,-2.13],
       [-17.962,-2.694],[-16.149,2.981],[-14.018,4.13],[-14.683,-.739]],0,true);
     path(17,[[4.303,-3.114],[-2.071,-6.946],[-2.627,-10.543],[3.124,-8.763],[6.138,-5.239]],1);
     path(19,[[7.754,-4.653],[13.756,-3.693],[17.344,-1.537]],2);
     oval(7,8.391,.386,.792,.798,2);
     for(let k of [-1,1]){
       path(20,[[4.513,5.516],[4.686+k*.702,10.67],[5.208+k*4.651,13.321],[5.173+k*6.826,11.338]],1);
       path(10,[[4.631,5.989],[3.787+k*.861,12.231],[4.361+k*1.821,14.302]],2)
     }
     trace(47,u=>[u*47-23.5,-13.447+.973*sin(17.8*u),-1.086],1);
     trace(33,u=>[u*33-16.5,-16.477+.814*cos(14*u),1.026],2)
   }else if(key===2){
     for(let [n,r,color] of [[96,1.118,0],[76,.829,1],[56,.564,2]]){
      const pts=Array.from({length:60},(_,j)=>{
        const a=j*TAU/60;
        return [16*r*sin(a)**3,1.984+r*(13*cos(a)-5*cos(a*2)-2*cos(a*3)-cos(a*4)),(1-r)*3.481]
      });
      path(n,pts,color,true)
     }
     for(let k of [-1,1]){
       star(12,k*21.47,9.913,2.234,2);star(10,k*22.84,-3.591,1.876,1);
       star(8,k*15.267,-13.214,1.252,2)
     }
   }else if(key===3){
     path(38,[[-15.789,-5.623],[14.097,-5.623],[10.429,-9.518],[-11.884,-9.518]],0,true,true);
     path(44,[[-.667,12.647],[-.667,-3.496],[-13.786,-3.496]],2,true,true);
     path(47,[[1.616,9.942],[8.809,6.313],[14.517,-3.778],[1.61,-3.633],[3.064,2.756]],1,true);
     path(12,[[.097,15.061],[6.558,14.241],[.047,12.654]],0,true,true);
     path(30,[[-14.954,14.558],[-19.64,12.345],[-21.287,7.266],[-18.157,3.618],[-13.724,3.47],
      [-17.132,5.927],[-17.863,9.313]],1,true);
     trace(47,u=>[u*46-23,-12.451+.961*sin(u*18.721)],0);
     trace(38,u=>[u*37-18.5,-15.611+.924*cos(u*17.457)],1);
     for(let [x,y] of [[16.671,10.726],[21.377,6.556]])path(16,[[x-4.1,y+.652],[x-1.83,y+.716],[x,y-1.167],[x+1.882,y+.616],[x+4.23,y+.582]],2)
   }else if(key===4){
     for(let j=0;j<8;j++){
       const a=TAU*j/8;
       trace(23,u=>{
         let b=TAU*u,r=9.658-5.941*cos(b),v=2.652*sin(b);
         return [r*cos(a)-v*sin(a),r*sin(a)+v*cos(a),1.786*cos(b)]
       },j%2,true)
     }
     oval(20,0,0,2.7,2.7,2,-1.583);
     oval(12,0,0,1.465,1.465,1,-2.637);
     trace(72,t=>[23.615*cos(t*TAU),17.735*sin(t*TAU),2.614*cos(3*t*TAU)],u=>Math.floor(u*6)%3,true)
   }else if(key===5){
     path(54,[[-5.349,-12.477],[-2.97,6.821],[3.536,6.821],[5.687,-12.477]],2,true,true);
     path(27,[[-4.96,6.761],[4.829,6.761],[4.829,9.238],[-4.96,9.238]],0,true,true);
     path(24,[[-3.042,9.421],[-3.074,13.142],[3.191,13.142],[3.151,9.423]],2);
     path(19,[[-4.541,13.877],[0,17.292],[4.556,13.877]],0,true,true);
     for(let j=0;j<3;j++)trace(10,t=>[(t-.5)*(8.237-.876*j),-7.214+5.249*j],j%2);
     for(let k of [-1,1]){
       path(21,[[k*3.929,11.438],[k*23.288,13.576]],1);
       path(20,[[k*3.999,10.782],[k*21.646,6.715]],2)
     }
     trace(52,t=>[(t-.5)*51.581,-14.949+.892*cos(t*18.884)],1);
   }else if(key===6){
     for(let k of [-1,1]){
      trace(144,u=>{
       const a=u*TAU;
       return [20.327*cos(a),8.831*sin(2*a)*k+4.63*sin(a),7.811*sin(a)*k+1.347*cos(3*a)]
      },u=>Math.floor(u*5+(k<0?1:0))%3,true)
     }
   }else{
     for(let [cx,cy,k,n] of [[-4.182,4.876,1,102],[9.611,-4.45,.611,67],[-14.093,-7.122,.418,45]]){
      const shape=[[-19.367,1.524],[-12.915,4.113],[-6.622,3.717],[-.107,-.459],[6.382,3.78],[12.916,4.124],[19.391,1.647],
       [11.56,1.916],[4.256,-1.684],[.051,-4.721],[-4.122,-1.762],[-11.611,1.933]];
      path(n,shape.map(([x,y])=>[cx+x*k,cy+y*k]),n===102?2:n===67?1:0,true)
     }
     oval(31,15.941,10.658,4.693,4.697,0);
     trace(43,t=>[(t-.5)*44.641,-13.292+1.123*sin(t*22.841)],1)
   }
   if(out.length!==count)throw Error('灯阵点数错误 '+key+' / '+out.length);
   shapes.set(key,out);return out
 }
 // Greedy matching followed by pairwise improvement. A swapped assignment is
 // strictly better when two linearly interpolated paths would cross. No two
 // drones are ever assigned to the same point in a cue.
 const matching=new Map();
 function pair(a,b){
   const key=(a+1)*16+b+1;
   if(matching.has(key))return matching.get(key);
   let from=arrangement(a),to=arrangement(b),index=new Uint16Array(count);
   const weight=(p,q)=>(p.x-q.x)**2+(p.y-q.y)**2+(p.z-q.z)**2;
   const free=new Uint16Array(count);
   for(let i=0;i<count;i++)free[i]=i;
   for(let i=0;i<count;i++){
     let which=0,best=Infinity;
     for(let j=0;j<count-i;j++){
       const d=weight(from[i],to[free[j]]);
       if(d<best){best=d;which=j}
     }
     index[i]=free[which];free[which]=free[count-1-i]
   }
   for(let pass=0;pass<29;pass++){
     let improved=false;
     for(let i=0;i<count-1;i++)for(let j=i+1;j<count;j++){
       const p=from[i],q=from[j],u=to[index[i]],v=to[index[j]];
       if((p.x-q.x)*(u.x-v.x)+(p.y-q.y)*(u.y-v.y)+(p.z-q.z)*(u.z-v.z)<-.00001){
         const x=index[i];index[i]=index[j];index[j]=x;improved=true
       }
     }
     if(!improved)break
   }
   matching.set(key,index);return index
 }
 function sequence(cues){
   const order=[-1,...cues.map(c=>c.shape),-1],frames=[arrangement(-1)];
   let ids=Uint16Array.from({length:count},(_,i)=>i);
   for(let j=1;j<order.length;j++){
     const matches=pair(order[j-1],order[j]),shape=arrangement(order[j]);
     ids=ids.map(i=>matches[i]);frames.push(Array.from(ids,i=>shape[i]))
   }
   return frames
 }
 const duration=38.4,cueStart=[0,10.8,21.6,32.4],formationTime=6;
 function phase(t){
   const j=t<10.8?0:t<21.6?1:t<32.4?2:3;
   return {j,blend:S(0,formationTime,t-cueStart[j])}
 }
 function airframe(){
   const temporary=new T.Group(),m=model(temporary,false);
   m.panel(0,0,0,.161,.066,.152,0x30454c);
   for(let k of [-1,1]){
    m.pole([k*.154,.022,-.154],[-k*.154,.022,.154],.016,0x6e7b81,plain,5);
    for(let d of [-1,1])m.disc(k*.154,.04,d*.154,.089,.014,0x2a393f,plain,7)
   }
   m.end();
   const frameShape=temporary.children[0].geometry;
   const base=new T.InstancedMesh(frameShape,plain,count);
   base.name='微型飞行器';base.instanceMatrix.setUsage(T.DynamicDrawUsage);
   base.frustumCulled=false;base.visible=false;root.add(base);return base
 }
 const rig=airframe();
 const beams=(()=>{
   const g=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(3*count),3),c=new T.BufferAttribute(new Float32Array(3*count),3);
   xyz.setUsage(T.DynamicDrawUsage);c.setUsage(T.DynamicDrawUsage);
   g.setAttribute('position',xyz);g.setAttribute('lampColor',c);
   const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{height9:{value:720},bright:{value:1},dusk:dayBright,deep:midnight},
    vertexShader:`attribute vec3 lampColor;
      uniform float height9,dusk;varying vec3 hue;
      void main(){
       vec4 pt=modelViewMatrix*vec4(position,1.);
       pt.z+=.269;
       hue=lampColor;
       gl_Position=projectionMatrix*pt;
       gl_PointSize=clamp(height9*projectionMatrix[1][1]*(1.018+.214*dusk)/max(.63,-pt.z),5.,134.);
      }`,
    fragmentShader:`varying vec3 hue;
      uniform float bright,dusk,deep;
      void main(){
       vec2 v=gl_PointCoord-.5;
       float r=length(v);
       float core=1.-smoothstep(.046,.096,r);
       float hood=(1.-smoothstep(.086,.154,r))*(1.-dusk);
       float highlight=1.-smoothstep(.009,.049,r);
       float glow=.721*exp(-10.538*r)+.231*exp(-29.56*r*r);
       float bloom=(.172+.819*dusk)*glow;
       float mask=clamp(core+.921*hood+1.197*bloom,0.,1.)*(1.-smoothstep(.36,.49,r));
       float fleck=.26*exp(-abs(v.x)*72.-abs(v.y)*11.)+.224*exp(-abs(v.y)*82.-abs(v.x)*13.);
       vec3 rgb=hue*(.942+.331*dusk)+highlight*vec3(.324,.344,.362)+fleck*deep;
       rgb=mix(rgb,vec3(.061,.09,.139),hood*(1.-core)*.893);
       if(mask<.004)discard;
       gl_FragColor=vec4(rgb,mask*bright);
      }`
   });
   const o=new T.Points(g,m);o.renderOrder=12;o.frustumCulled=false;o.visible=false;o.name='逐浪 · 288 盏航灯';root.add(o);
   return {o,xyz,c,m}
 })();
 const tr=new T.Matrix4();
 function displayFleet(frames,cues,at,t,solo=-1){
    const {j,blend}=phase(at),a=solo>=0?solo:clamp(j-1,0,2),b=solo>=0?solo:min(j,2);
    const from=solo>=0?frames[solo+1]:frames[j],to=solo>=0?from:frames[j+1];
    const primary=fills[cues[a].tone],secondary=fills[cues[b].tone];
    const energy=solo>=0?1:S(0,1.56,at)*(1-S(duration-1.676,duration,at));
    const drift=L(cues[a].motion===2?.448:.078,cues[b].motion===2?.448:.078,blend);
    const wave=L(cues[a].motion===1?1:0,cues[b].motion===1?1:0,blend);
    // A common rigid-body transform preserves separation in moving pictures.
    const yaw=drift*sin(.665*t),elevation=drift*.31*sin(.946*t),A=sin(yaw),B=cos(yaw),C=sin(elevation),D=cos(elevation);
    const showBody=cam.position.x>1018&&midnight.value<.881;
    const alpha=solo>=0?1:energy;
    rig.visible=showBody&&alpha>.027;beams.o.visible=alpha>.012;
    beams.m.uniforms.height9.value=canv.height;
    beams.m.uniforms.bright.value=alpha;
    const rise=.42*sin(.84*t);
    for(let i=0;i<count;i++){
      const x=L(from[i].x,to[i].x,blend),y=L(from[i].y,to[i].y,blend),z=L(from[i].z,to[i].z,blend);
      const xx=x*B-z*A,zz=z*B+x*A;
      const X=seaX+xx,Y=seaY+rise+y*D-zz*C,Z=centre+zz*D+y*C;
      if(showBody)rig.setMatrixAt(i,tr.makeRotationY(yaw).setPosition(X,Y,Z));
      beams.xyz.setXYZ(i,X,Y,Z);
      const p=primary[from[i].ink],q=secondary[to[i].ink];
      const pulse=.951+.049*cos(3.091*t+i*.481);
      const flare=wave*pow(.5+.5*cos(t*2.46-z*.277+y*.074),9);
      const channel=k=>pulse*L(L(p[k],q[k],blend),1.0,flare*.79);
      beams.c.setXYZ(i,channel(0),channel(1),channel(2))
    }
    if(showBody)rig.instanceMatrix.needsUpdate=true;
    beams.xyz.needsUpdate=beams.c.needsUpdate=true
 }
 const clearFleet=()=>{rig.visible=false;beams.o.visible=false};
 function currentRemote(){
   const p=Trips.peer();
   if(p?.kind!=='lantern'||!p.id||p.done||![1,2].includes(p.mode)||!Number.isFinite(p.start))return null;
   const age=Trips.clock()-p.start;
   if(age<-.5||age>=duration)return null;
   const cues=[p.a,p.b,p.c];
   if(cues.some(k=>!Number.isSafeInteger(k)||k<0||k>191))return null;
   return {token:p.id,start:p.start,cues:cues.map(decode),mode:p.mode}
 }
 let remoteCache=null,ambient=null;
 function sceneShow(){
   const s=Trips.active,now=Trips.clock();
   if(s?.kind==='lanternEdit'){
     displayFleet(s.frames,s.cues,0,s.t,s.which);return
   }
   if(s?.kind==='lantern'){
     if(s.done||s.elapsed>=cueStart[3])displayFleet(s.frames,s.cues,0,s.elapsed+(s.done?max(0,s.t-duration):0),2);
     else displayFleet(s.frames,s.cues,s.elapsed,s.elapsed);
     return
   }
   if(cam.position.x<737||abs(cam.position.z-centre)>331||cam.position.y>176){clearFleet();return}
   const remote=currentRemote();
   if(remote){
     if(!remoteCache||remoteCache.token!==remote.token)remoteCache={...remote,frames:sequence(remote.cues)};
     const age=clamp(now-remote.start,0,duration);
     displayFleet(remoteCache.frames,remoteCache.cues,age,age,age>=cueStart[3]?2:-1);return
   }
   // A free harbour performance repeats on moonlit evenings. No reward or
   // time change accompanies this unattended background activity.
   const age=now%73;
   if(dayBright.value<.89||!evening(IslandClock.visual)||age>=duration){clearFleet();return}
   if(!ambient)ambient=sequence(template);
   displayFleet(ambient,template,age,age);
   beams.m.uniforms.bright.value*=S(1110,1123,max(IslandClock.visual,1440-IslandClock.visual))
 }
 Trips.handlers.push(sceneShow);
 function cameraView(s){
   const close=s.view===1,aerial=s.view===2,reflection=s.view===3;
   const p=close?[1114,3.766,centre]:aerial?[1113.153,15.11,centre-22.491]:reflection?[1124.84,3.266,centre+1.751]:[1092,top+1.637,centre];
   let heading=Math.atan2(seaX-p[0],p[2]-centre);
   const dist=hypot(seaX-p[0],centre-p[2]);
   const pitch=Math.atan2((aerial?27.906:reflection?8.746:25.734)-p[1],dist);
   let fov=clamp(2*Math.atan(34.4/(dist*cam.aspect))/rad,aerial?52:close?57:45,89);
   if(reflection)fov=93;
   if(innerHeight>innerWidth)fov-=11;
   Trips.camera(...p,heading+clamp(s.pan,-.792,.792),pitch+clamp(s.tilt,-.427,.493),fov)
 }
 function edit(){
   const cues=plan();
   let s={kind:'lanternEdit',title:'逐浪灯阵 · 编排室',which:0,cues,frames:sequence(cues),view:0,exit:'nightShow'};
   const cue=()=>cues[s.which],current=()=>layouts[cue().shape]+' · '+tones[cue().tone][0]+' · '+motions[cue().motion];
   const refresh=()=>Trips.status('第 '+(s.which+1)+' 幕　'+current(),
    '逐幕修改，保存后可以随时重演。',(s.which+1)/3);
   const change=(key,n)=>{
      cue()[key]=(cue()[key]+1)%n;
      if(key==='shape')s.frames=sequence(cues);
      refresh()
   };
   s.buttons=[
    ['KeyQ','下一幕',()=>{s.which=(s.which+1)%3;refresh()}],
    ['KeyD','换队形',()=>change('shape',layouts.length)],
    ['KeyC','换配色',()=>change('tone',tones.length)],
    ['KeyR','换动效',()=>change('motion',motions.length)],
    ['Space','保存',()=>{persist(cues);toast('已记下三幕队形和配色。')}],
    ['KeyE',()=>evening(IslandClock.minutes)?'开始公演':'开始彩排',()=>{
       persist(cues);Trips.leave(true);perform(cues,evening(IslandClock.minutes))
    },'main']
   ];
   s.enter=refresh;s.tick=refresh;s.lens=()=>cameraView(s);
   s.free=clearFleet;return Trips.begin(s)
 }
 function perform(cues,publicShow=false,watching=null){
   const live=watching?watching.mode===2:!!publicShow&&evening(IslandClock.minutes);
   const s={kind:'lantern',title:watching?'与同伴看灯':live?'逐浪 · 海上公演':'逐浪 · 灯阵彩排',
     mode:live?2:1,token:watching?.token,start:watching?.start??Trips.clock(),done:false,
     view:0,cues:cues.map(tidy),frames:sequence(cues.map(tidy)),elapsed:0,exit:'nightShow'};
   let end=false;
   function complete(){
    if(end||Trips.active!==s)return;
    end=s.done=true;
    let buttons=[['KeyQ','重新编排',()=>{Trips.leave(true);edit()}],
      ['KeyF','拍下终幕',()=>Trips.snapshot('汐光集 · '+layouts[s.cues[2].shape])],
      ['KeyE','回到看台',()=>Trips.leave(true),'main']];
    Trips.panel(buttons);
    Trips.status(watching?'演出结束':live?'三幕灯阵演出完成':'三幕彩排完成',watching?'留一张照片，或回到看台。':
      live?'可以拍下终幕，或回到看台。':'18:30 至次日 05:30 可以公演。',1);
    if(!watching&&live){
      Trips.book.lanternShows=max(0,Math.floor(Number(Trips.book.lanternShows)||0))+1;
      Trips.store();Life9.award('lantern')
    }
   }
   function update(){
    if(end)return;
    s.elapsed=clamp(Trips.clock()-s.start,0,duration);
    const {j,blend}=phase(s.elapsed);
    if(s.elapsed>=duration){complete();return}
    const text=j===3?'终幕　·　'+layouts[s.cues[2].shape]:(j===0&&blend<1?'升空':'第 '+(j+1)+' 幕')+'　·　'+layouts[s.cues[min(2,j)].shape];
    Trips.status(text+'　'+Math.ceil(duration-s.elapsed)+' 秒',watching?'拖动环顾，随时留影。':
      live?'观赏完整场公演可领取报酬。':'日间也能彩排，彩排不发放报酬。',s.elapsed/duration)
   }
   s.buttons=[
    ['KeyC',()=>['海台近景','空中侧拍','海上倒影','主视角'][s.view],()=>{s.view=(s.view+1)%4;s.pan=s.tilt=0;optics.reset()}],
    ['KeyF','留影',()=>Trips.snapshot('汐光集 · '+layouts[s.cues[min(2,phase(s.elapsed).j)].shape])],
    ['KeyE','提前离场',()=>Trips.leave(true)]
   ];
   s.enter=update;s.tick=update;s.lens=()=>cameraView(s);s.free=clearFleet;
   s.net=()=>({mode:s.mode,start:s.start,a:encode(s.cues[0]),b:encode(s.cues[1]),c:encode(s.cues[2]),done:+!!s.done});
   return Trips.begin(s)
 }
 function showMenu(){
  const cues=plan(),night=evening(IslandClock.minutes),items=[],peer=currentRemote();
  if(peer&&Trips.canJoin())items.push(['与同伴一起看','加入正在进行的演出，不改变当前时间。',()=>Trips.join(),true]);
  items.push(['编排三幕灯阵','为 288 架无人机选择八种队形、六组颜色和三种动态效果。',edit,true]);
  if(night)items.push(['按当前方案公演','看完整场可领取报酬。演出约 38 秒，提前离场不计。',()=>perform(cues,true)]);
  items.push(['在当前天色下彩排','不改变时间，可随时切换镜头、保存照片。',()=>perform(cues)]);
  if(!night)items.push(['调至 20:30 并公演',NET?'会改变双人房双方的时间。完整观演可领取报酬。':'改变岛上时间。看完三幕可领取报酬。',()=>{
    IslandClock.send({minutes:1230});perform(cues,true)
  }]);
  items.push(['去染灯工坊','给看台旁的纸灯笼选一款绢色和花纹。',()=>Trips.play('nightDye')]);
  Trips.pick('逐浪灯阵 · 海上剧场','公演时段为 18:30 至次日 05:30。当前节目是 '+cues.map(c=>layouts[c.shape]).join('、')+'。',items)
 }
 Trips.receivers.lantern=()=>{
   const p=currentRemote();
   if(!p||!warpTo('nightShow',{silent:true})){toast('演出已结束，可以自己编排一场。');return}
   perform(p.cues,false,p)
 };
 frame.copy(save);
 return {root,lighting,points,showMenu,dye,edit,perform,plan,arrangement,pair,sequence,phase,layouts,tones,motions,duration,count,
   counter36:{shifts:shifts36,onShift:onShift36,lights:work36,glsl:lighting36,extras}};
})();
partial9.lantern=Lantern9;
