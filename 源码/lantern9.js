// Blueberry east shore · daylight stalls and an illuminated evening market.
// The paths, collisions, lanterns and performance all live in world metres.
// Local X points to the ocean, local Z runs along the beach.
const Lantern9=(()=>{
 const {group,draw,model,phong,ipe,oak,wool,plain,brushed,travertine,softGlass,shadedGlass,
        luminous,floor,plaque,action,lerp:L,smooth:S,hash}=R8;
 const root=group('汐光集 · 东海岸'),save=frame.clone();setFrame();
 const sand=0xe9d8b4,chalk=0xf8f1df,ash=0xcfa379,teak=0x955739,cedar=0x6b4737,copper=0xb88759,
  brass=0xe3b77a,grill=0x263639,slate=0x344c53,jade=0x1f635d,blue=0x204c6b,coral=0xbd5136,
  poppy=0xe96b47,plum=0x985470,honey=0xfec36c,nightInk=0x142f3b;
 const road=1.68,base=1.714,deck=1.796,top=4.136,lower=2.156,centre=-500;
 const points=[],lamps=[],glints=[],lights=[],vapor=[],seating=[],dining=[],instances=new Map();
 let seed=13695;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rnd=(a,b)=>L(a,b,random()),pick=a=>a[Math.floor(random()*a.length)];
 const anchors=[['nightSea','朝汐鱼铺',938,-514,0,'farmers',blue,'F I S H   M A R K E T','买鲜鱼、椰子油和海盐，也可以选一篮本地食材。'],
   ['nightCraft','海盐手作',938,-486,PI,'craft',coral,'S A L T   A T E L I E R','在手作台做海盐皂，挑选岛上工坊的材料。'],
   ['nightGrill','炭火小馆',970,-514,0,'restaurant',coral,'C H A R C O A L   G R I L L','烤虾和鲜鱼就在眼前。选一份海鲜套餐，晚点去看表演。'],
   ['nightTea','莓屿茶饮',970,-486,PI,'cafe',jade,'B E R R Y   C A F É','喝咖啡、吃甜点，也可以打包去海边。'],
   ['nightGift','潮玩灯铺',1002,-514,0,'mall',jade,'L I G H T   S H O P','选一盏星图小夜灯或纪念品，带回岛上的家。'],
   ['nightDye','染灯工坊',1002,-486,PI,'dye',plum,'P A P E R   L A N T E R N','亲自为廊下的花灯配色、选纹样，试亮后挂上灯架。']];
 const bulb=phong('汐光集 · 低压灯珠',0xffe7c2,55,0x66543c,{emissive:0xffa951,emissiveIntensity:.115});
 const ceramic=phong('汐光集 · 盐釉',0xffffff,88,0x826f63);
 const pearl=phong('汐光集 · 擦纹黄铜',0xffffff,78,0x928064);
 const matt=phong('汐光集 · 泥坯',0xffffff,19,0x32362b);
 const ice=phong('汐光集 · 碎冰',0xe0fbff,108,0xc5e7f2,{transparent:true,opacity:.745});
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
 function halo(x,y,z,r,p,c=honey){const v=world(x,y,z);glints.push([v.x,v.y,v.z,r,p,c])}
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
 function tie(x,y,z,r,ink=coral,personal=false,baseY=null){
   // All pendants pivot about the attachment point on the real overhead wire.
   const v=world(x,y,z);
   lamps.push([v.x,v.y,v.z,r,ink,personal,random()*TAU]);
   if(baseY!==null)pool(x,baseY,z,2.47*r,2.47*r,ink,.208);
   if(r>.25)halo(x,y-.974*r,z,4.681*r,.771,ink)
 }
 function string(m,A,B,num,sag,colors,scale=1,Y0=null){
   const step=(t)=>[L(A[0],B[0],t),L(A[1],B[1],t)-sag*4*t*(1-t),L(A[2],B[2],t)];
   for(let j=0;j<10;j++)m.pole(step(j/10),step((j+1)/10),.017,grill,plain,5);
   for(let j=0;j<num;j++){
    let p=step((j+.5)/num),r=scale*(j%2?.268:.331);
    tie(...p,r,colors[j%colors.length],false,Y0)
   }
 }
 const tones=[
  ['珊瑚朱',0xf77552,0xffc47e,0xffefd3],['紫藤',0xbe95ff,0xff93c1,0xffdfaf],
  ['青瓷',0x56e0dd,0x80baff,0xb0ffdf],['蜜金',0xffb339,0xffe6ac,0xf68d5c],
  ['双莓',0xff536b,0x6d99ff,0x9bffb3],['珍珠白',0xe8feff,0x8de6ff,0xffead3]
 ];
 const dayBright={value:0},midnight={value:0};
 let pendants;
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
    uniforms:{solar:fx.dir,clock:waveTime,lit:dayBright,dark:midnight,fibre:{value:islandTextures.fabric},chosen:{value:new T.Color(0xf77552)},tiePattern:{value:0},sampleLit:{value:-1}},
    vertexShader:`attribute vec3 cloth;attribute vec2 hueFlag;
     uniform float clock,tiePattern;
     uniform vec3 chosen;
     varying vec3 lightInk,normalA,seedA;
     varying vec2 customA;
     void main(){
       float phase=clock*1.37+hueFlag.x;
       vec3 p=position;
       float sway=.041*sin(phase)+.024*cos(.63*phase);
       p.x+=p.y*sway;
       p.z+=p.y*.027*sin(phase*1.27);
       if(cloth.z>1.5)p.x+=.065*sin(clock*3.+p.y*2.12+hueFlag.x);
       lightInk=mix(instanceColor,chosen,hueFlag.y);
       normalA=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
       seedA=cloth;customA=vec2(hueFlag.y,tiePattern);
       gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.);
     }`,
    fragmentShader:`uniform float lit,dark,sampleLit;uniform vec3 solar;uniform sampler2D fibre;
     varying vec3 lightInk,normalA,seedA;varying vec2 customA;
     void main(){
       vec3 sky=normalize(normalA);
       float sun=.19+.66*max(.0,dot(solar,sky))+.136*sky.y;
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
       vec3 warm=china*(1.24-.36*abs(v-.5))*weave+vec3(.17,.063,.014);
       float glow=sampleLit<.0?lit:mix(lit,sampleLit,customA.x);
       vec3 color=mix(day,warm,glow);
       color*=1.-.256*rib;
       if(k>.53&&k<1.7)color=vec3(.43,.277,.146)*(.66+sun+.422*lit);
       if(k>1.7)color=china*(.32+.38*sun+.39*lit)*(.775+.216*cos(187.*u));
       gl_FragColor=vec4(color*(1.-.126*dark),1.);
     }`
   });
   // One separate sway phase and one player-dye flag for every paper shade.
   const flags=new Float32Array(lamps.length*2);
   const m=new T.InstancedMesh(g,mat,lamps.length);
   lamps.forEach(([x,y,z,r,t,personal,a],i)=>{
     if(i%3===0)Skyline9.lamp(x,y,z,.382,.077,.913);
     flags[2*i]=a;flags[2*i+1]=+personal;
     m.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(x,y,z));m.setColorAt(i,color(t))
   });
   g.setAttribute('hueFlag',new T.InstancedBufferAttribute(flags,2));
   m.name='绢灯与铜扣';m.computeBoundingSphere();root.add(m);pendants=m
 }
 function footlight(){
   const geo=new T.BufferGeometry(),p=[],sizes=[],c=[];
   for(let [x,y,z,r,alpha,tint] of glints){
    p.push(x,y,z);sizes.push(r,alpha);
    const a=new T.Color(tint).lerp(new T.Color(0xffffb5),.383).convertLinearToSRGB();
    c.push(a.r,a.g,a.b)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('power',new T.Float32BufferAttribute(sizes,2));
   geo.setAttribute('lightInk',new T.Float32BufferAttribute(c,3));
   const glow=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{lit:dayBright,pixels:{value:719}},
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`attribute vec2 power;attribute vec3 lightInk;uniform float lit,pixels;
     varying vec3 tint;
     void main(){
       vec4 pt=modelViewMatrix*vec4(position,1.);
       tint=lightInk*power.y*lit*smoothstep(1.014,3.,-pt.z);
       pt.z+=min(.335,power.x*.217);
       gl_Position=projectionMatrix*pt;
       gl_PointSize=clamp(pixels*power.x/max(1.,-pt.z),1.7,119.);
     }`,
    fragmentShader:`varying vec3 tint;
     void main(){
      float d=length(gl_PointCoord-.5);
      float k=(.761*exp(-12.88*d)+.141*exp(-21.317*d*d))*(1.-smoothstep(.36,.49,d));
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
     const c=color(tint).lerp(color(0xffe5ad),.21).convertLinearToSRGB().multiplyScalar(alpha);
     wash.setMatrixAt(i,tr);wash.setColorAt(i,c)
   });
   wash.computeBoundingSphere();wash.renderOrder=2;wash.name='步道 · 灯影';root.add(wash);
   detailCallbacks.push(camera=>{
    const eye=camera.position,r2=(eye.x-1000)**2+(eye.z-centre)**2+eye.y*eye.y;
    root.visible=r2<762**2&&eye.y> -1.9;
    pendants.visible=r2<394**2;
    glow.visible=dayBright.value>.007&&r2<613**2;wash.visible=dayBright.value>.018&&r2<271**2;
    glow.material.uniforms.pixels.value=canv.height*.912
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
   deckAt(m,868,z,22,10,road,R8.asphalt,0x676e71);
   for(let k of [-1,1]){
    deckAt(m,868,z+k*6.5,22,3,road-.009,travertine,0xe2cead);
    n.panel(868,road+.006,z+k*4.772,22,.011,.07,0xf1d69d);
    n.panel(868,road+.003,z+k*5.067,22,.014,.167,chalk);
    for(let i=0;i<13;i++)n.panel(857.98+1.65*i,road-.003,z+6.5*k,.021,.012,2.86,teak);
    for(let i=0;i<5;i++){
     const x=880.374,v=z+k*(2.51+i*1.3);
     n.disc(x,2.233,v,.127,1.054,slate,brushed,10);
     n.disc(x,2.659,v,.136,.108,brass,brushed,10);
     n.disc(x,2.766,v,.148,.149,chalk,bulb,10);
     bodyAt(x,v,.269,.27,road,2.861,'post');
     halo(x,2.781,v,1.761,.71);stain(x,base,v,1.27,1.261)
    }
   }
   for(let i=0;i<4;i++)n.panel(858.72+5.14*i,road+.007,z,2.341,.011,.116,chalk);
   for(let j=-5;j<=5;j++)n.panel(875.953,road+.018,z+j*.821,3.027,.017,.445,chalk);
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
       const v=z+k*6.716,h=7.658+.291*sin(j*1.674);
       m.pole([u,base,v],[u,h,v],.097,slate,brushed,8);
       m.disc(u,base+.324,v,.195,.647,teak,ipe,9);
       n.disc(u,base+.654,v,.205,.065,brass,brushed,9);
       n.disc(u,h,v,.116,.223,copper,brushed,9);
       n.disc(u,h+.178,v,.109,.137,chalk,bulb,9);
       bodyAt(u,v,.254,.254,base,h+.24,'post');stain(u,base,v,1.7,1.71);
       if(j>0){
         string(n,[u-13.998,7.51,v],[u,7.51,v],8,1.321,[poppy,honey,0x5ecbc2,honey],.978)
       }
     }
     const a=[u,7.574,z-6.717],b=[u,7.574,z+6.717];
     string(n,a,b,11,1.294,[coral,honey,0xf1a2c1,honey,0xe65c49],1.03);
     bodyAt(u,z,.173,13.44,5.317,7.576,'wire');
     for(let k of [-1,1])pool(u,base,z+k*2.817,4.431,4.303,k<0?0xf77b6f:0xfbb768,.214)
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
    n.panel(0,6.418,z,5.114,.351,.34,teak,ipe);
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
    for(let v of [-4.572,-5.871,4.572,5.871])tie(k*1.9,section(v)-.459,v,abs(v)>5?.375:.556,abs(v)>5?0x93d3cc:0xf7804a)
   }
   area.end()
 }
 street();arch();
 function post(x,z,y,h,col=teak){
  inst(tube,coaster,x,y+h*.5,z,.118,h,.118,col,null,true,190);
  inst(cylinder,pearl,x,y+.273,z,.187,.546,.187,slate,null,true,127);
  inst(cylinder,pearl,x,y+.571,z,.19,.066,.19,brass);
  bodyAt(x,z,.254,.254,y-.056,y+h,'post')
 }
 function buildStall(a){
   const [id,title,x,z,angle,service,tint,sub,desc]=a;
   const s=region(title,x,z,angle,344,89),{m,n,close}=s,y=deck;
   deckAt(m,0,0,15.771,12.81,y,ipe,0xc59673,.228);
   shelf(m,0,-5.896,14.862,.296,y,3.179,sand,travertine,'wall');
   shelf(m,0,-5.811,14.868,.334,4.96,.343,teak,ipe,'wall');
   for(let k of [-1,1]){
     shelf(m,k*7.153,-1.581,.188,8.527,y,1.073,slate,plain,'wall');
     shelf(m,k*7.153,-1.581,.086,8.503,y+1.074,2.912,0xb6d5cb,shadedGlass,'glass');
     for(let j=0;j<3;j++)post(k*7.122,-5.434+5.284*j,y,4.216);
     n.panel(k*7.15,5.746,-.187,.237,.176,10.96,0x885437,ipe);
     for(let j=0;j<=4;j++){
       let v=-5.763+j*2.092;
       n.panel(k*7.115,4.121,v,.076,2.768,.078,brass,brushed)
     }
     shelf(m,k*6.173,3.844,1.157,.701,y,1.247,teak,oak);
     n.panel(k*6.173,3.046,3.844,1.276,.147,.834,tint,brushed);
     tie(k*6.173,4.786,3.862,.371,k<0?honey:poppy);
     n.pole([k*6.173,4.786,3.862],[k*6.173,6.383,3.862],.023,brass,brushed,7)
   }
   const roof=t=>[6.143+1.438*sin(PI*t)+.287*cos(PI*t),-6.417+12.831*t];
   for(let j=0;j<14;j++){
      const [h1,v1]=roof(j/14),[h2,v2]=roof((j+1)/14);
      m.face([-8.046,h1,v1],[8.046,h1,v1],[8.046,h2,v2],[-8.046,h2,v2],tint,brushed);
      m.face([-8.046,h1-.18,v1],[-8.046,h2-.18,v2],[8.046,h2-.18,v2],[8.046,h1-.18,v1],0xddbd89,oak);
      for(let k of [-1,1]){
        m.face([k*8.046,h1,v1],[k*8.046,h2,v2],[k*8.046,h2-.18,v2],[k*8.046,h1-.18,v1],brass,brushed);
        n.pole([k*7.56,h1-.204,v1],[k*7.56,h2-.204,v2],.102,cedar,ipe,7)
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
       tie(u,5.255,6.086,j===1?.416:.316,j===1?honey:tint,false,y)
      }
      n.panel(k*4.473,5.579,3.452,2.146,.049,.08,chalk,bulb);
      n.panel(k*4.473,5.647,3.452,2.413,.104,.143,teak,ipe)
   }
   const lift=({farmers:.412,restaurant:.357,craft:.321,cafe:.214,mall:.122,dye:0})[service];
   shelf(m,0,4.632,8.191,1.325,y,1.014-lift,tint,plain);
   shelf(n,0,4.632,8.41,1.446,2.807-lift,.118,0xd5b990,oak,'structure',.035);
   for(let j=-15;j<=15;j++)inst(box,coaster,j*.258,2.297-lift*.5,5.307,.131,.87-lift,.048,j%2?ash:teak);
   n.panel(0,2.757-lift,5.341,8.182,.033,.052,brass,brushed);
   n.panel(0,2.717-lift,5.373,8.162,.033,.046,chalk,bulb);
   const goods=({farmers:'码头鲜鱼',restaurant:'海鲜定食',craft:'手作盐皂',cafe:'莓果冰饮',mall:'星图夜灯',dye:'绢灯配色'})[service];
   const price=({farmers:civicSpec.items.fish.price,restaurant:civicSpec.services.restaurant.price,craft:civicSpec.services.craft.price,cafe:civicSpec.items.juice.price,mall:civicSpec.items.lamp.price,dye:0})[service];
   n.panel(3.175,3.596-lift,4.476,1.534,.47,.07,brass,brushed);
   n.pole([3.175,2.822-lift,4.476],[3.175,3.598-lift,4.476],.031,brass,brushed,8);
   plaque(close,3.175,3.596-lift,4.519,goods,price?'T B   /   '+price:'G U E S T    P A S S',1.476,0,
     {bg:'#1a4339',rim:'#e3c491'});
   bodyAt(3.175,4.476,1.54,.108,3.119-lift,3.847-lift,'goods');
   for(let k of [-1,1]){
    n.pole([k*5.913,4.892,-1.781],[k*5.913,6.121,-1.781],.016,brass,brushed,6);
    n.panel(k*5.913,4.593,-1.781,1.472,1.147,.062,tint,wool);
    n.panel(k*5.913,4.161,-1.738,1.297,.027,.026,brass,brushed);
    n.panel(k*5.913,5.067,-1.738,1.307,.025,.026,brass,brushed);
    n.hoop(k*5.913,4.621,-1.729,.289,.023,brass,brushed,'z',24);
    n.disc(k*5.913,4.621,-1.746,.092,.235,brass,brushed,8);
    bodyAt(k*5.913,-1.771,1.481,.103,4.018,5.149,'pendant')
   }
   stain(0,y,4.726,10.4,2.33);
   pool(0,y,5.742,4.317,.95,0xffbe78,.266);
   // The back counter, slat screen and partition remain visible from behind.
   shelf(m,0,-4.589,11.316,1.421,y,.984,teak,ipe);
   n.panel(0,2.842,-4.598,11.513,.13,1.593,0xe0d1af,travertine);
   for(let j=-25;j<=25;j++)inst(box,coaster,j*.28,5.292,-5.902,.102,1.947,.224,
       j%3?0xb58358:0x80503a,null,true,100);
   for(let k of [-1,1]){
     shelf(n,4.057*k,-5.284,3.067,.735,3.785,.096,ash,oak);
     shelf(n,4.057*k,-5.284,3.067,.735,4.631,.096,ash,oak);
     for(let j=-1;j<=1;j++)inst(box,pearl,4.057*k+j*1.44,4.144,-5.644,.041,1.876,.116,brass);
     for(let j=0;j<4;j++){
       const u=k*(2.963+j*.704);
       bottle(u,2.913,-4.824,.76+random()*.294,j%2?tint:chalk);
       bottle(u,3.881,-5.281,.654+random()*.143,j%2?0x965432:0x658a6d)
     }
     tie(4.203*k,5.511,-3.523,.381,honey,false,y);
     n.pole([4.203*k,5.478,-3.523],[4.203*k,6.296,-3.523],.016,brass,brushed,7)
   }
   n.panel(0,4.249,-5.652,3.987,1.237,.128,tint,plain);
   plaque(close,0,4.25,-5.576,title,'T I D A L    /    '+sub,3.774,0,{bg:'#18464a',rim:'#f0d199'});
   display(a,s,lift);
   s.end();
   const dz=angle===0?1:-1;
   name(id,title,x,base,z+8.6*dz,angle,-.125,desc,4.84);
   const visit=()=>service==='dye'?dye():Life9.service(service);
   action(x,base,z+7.336*dz,4.269,title+' · '+(service==='dye'?'给花灯染色':'选购与体验'),visit,()=>abs(P.y-base)<1.076,.612);
   Trips.shortcuts[id]=visit
 }
 function bottle(x,y,z,r,c){
   inst(cylinder,ceramic,x,y+.168*r,z,.116*r,.336*r,.116*r,c);
   inst(cone,ceramic,x,y+.377*r,z,.115*r,.104*r,.115*r,c,[PI,0,0]);
   inst(cylinder,ceramic,x,y+.46*r,z,.052*r,.113*r,.052*r,c);
   inst(cylinder,pearl,x,y+.534*r,z,.063*r,.059*r,.063*r,brass);
   inst(cylinder,matt,x,y+.186*r,z,.119*r,.137*r,.119*r,y>3?0xdfcba6:chalk)
 }
 function crate(x,y,z,w,d){
   for(let k of [-1,1]){
     for(let j of [0,1]){
       inst(box,coaster,x,y+.083+.137*j,z+(d*.5-.034)*k,w,.098,.073,ash);
       inst(box,coaster,x+(w*.5-.034)*k,y+.083+.137*j,z,.072,.098,d,teak)
     }
     for(let i of [-1,1])inst(box,coaster,x+i*(w/2-.11),y+.132,z+k*(d/2-.111),.105,.276,.109,cedar)
   }
   inst(box,coaster,x,y+.053,z,w,.077,d,teak)
 }
 function bowl(x,y,z,r,c=chalk){
   inst(cone,ceramic,x,y+.276*r,z,r,.556*r,r,c);
   inst(ring,ceramic,x,y+.548*r,z,r,.384*r,r,c);
   inst(cylinder,ceramic,x,y+.514*r,z,.973*r,.028*r,.973*r,0x998774)
 }
 // Seafood and household objects are small, reusable solids. The fish has
 // a forked tail and dorsal fin, a darker back, silver lateral line and eyes.
 const catchPaint=phong('朝汐鱼铺 · 银鳞',0xffffff,69,0x887e74,{vertexColors:true});
 const freshFish=(()=>{
   const p=[],ix=[],rgb=[];
   function add(x,y,z,c){
     p.push(x,y,z);rgb.push(c.r,c.g,c.b);
     return p.length/3-1
   }
   for(let i=0;i<=16;i++){
    const u=i/16,x=u*1.676-.676;
    let a=.071*(1-u)+.258*pow(sin(u*PI),.882)*(.76+.45*u);
    for(let j=0;j<12;j++){
     const t=j*TAU/12,shade=.83+.09*sin(9.458*i+6.316*j);
     const tint=color(cos(t)>.31?0x5a8598:cos(t)<-.31?0xf0e7c9:0xd9ebed,shade);
     const index=add(x,cos(t)*a,sin(t)*a*.653,tint);
     if(i>0){
       const b=i*12+(j+1)%12;
       ix.push(index,b,b-12,b-12,index-12,index)
     }
    }
   }
   function fin(a,b,c,tint){
     const i=add(...a,color(tint));add(...b,color(tint));add(...c,color(tint));ix.push(i,i+1,i+2)
   }
   for(let k of [-1,1]){
     fin([-.601,0,0],[-1.027,.248*k,0],[-.913,0,0],0x7c8890);
     fin([.56,0,k*.131],[.117,-.066,k*.264],[.317,-.134,k*.16],0xc6955e)
   }
   fin([.41,.219,0],[.2,.433,0],[-.32,.172,0],0x527483);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(ix);g.computeVertexNormals();return g
 })();
 function fish(x,y,z,l,a,skin){
  inst(freshFish,catchPaint,x,y,z,l,l,l,skin,[-PI*.5,a,0]);
  let u=x+.727*l*cos(a),v=z-.727*l*sin(a);
  inst(round,ceramic,u,y+.117*l,v,.051*l,.022*l,.051*l,0xf3ce82);
  inst(round,ceramic,u,y+.126*l,v,.037*l,.021*l,.037*l,0x253f42)
 }
 function display(a,s,lift){
   const [id,title,x,z,angle,service,tint]=a,{m,n,close}=s,y=2.931-lift;
   if(service==='farmers'){
     for(let j=-1;j<=1;j++){
       const u=j*2.636;
       crate(u,y,4.674,2.456,1.282);
       for(let i=0;i<109;i++){
         const r=rnd(.073,.172);
         inst(chip,ice,u+rnd(-1.1,1.1),3.074-lift+rnd(-.019,.081),4.674+rnd(-.48,.48),r,r*.844,r,
            i%2?0xb4d3db:0xe3f0ee,[random(),random()*TAU,random()],false,37)
       }
       for(let q=-1;q<=1;q++)for(let k of [-1,1]){
        let w=u+k*.578;
        fish(w,3.251-lift-.078*q,4.637+.291*q,rnd(.378,.526),.196+q*.082,
          [0xdef5ff,0xffab94,0xf8cc99][j+1])
       }
     }
     for(let i=0;i<3;i++){
       const u=2.354*(i-1),v=-4.504;
       crate(u,2.916,v,2.196,1.181);
       for(let k=0;k<25;k++){
         inst(round,ceramic,u+rnd(-.923,.923),3.181+rnd(-.061,.147),v+rnd(-.427,.427),.127,.123,.128,
             [0x8eaf56,0xfc9b39,0xc73e42][i],null,true,36)
       }
     }
     bodyAt(0,4.656,7.996,1.296,2.91-lift,3.391-lift,'goods')
   }else if(service==='restaurant'){
     for(let k of [-1,1]){
       const u=2.248*k;
       n.panel(u,3.046-lift,4.624,3.329,.203,1.082,grill,plain,.053);
       n.panel(u,3.176-lift,4.623,3.189,.042,1.032,0xff8535,luminous);
       for(let j=0;j<25;j++){
         const v=u+(j-12)*.127;
         inst(box,pearl,v,3.213-lift,4.623,.043,.052,1.064,grill);
         for(let a=0;a<3;a++){
           inst(chip,matt,v+rnd(-.07,.07),3.19-lift,4.223+a*.37,.141,.055,.186,
            random()<.44?0xe07033:0x512d1d,[.011,random()*4,.138])
         }
       }
       for(let j=-4;j<=4;j++){
        const x=u+j*.344;
        beam([x,3.317-lift,4.118],[x,3.317-lift,5.374],.014,brass,coaster);
        for(let i=0;i<5;i++){
         const c=[0xbb5d2e,0xe6a13f,0x848e3d,0xc34828,0xcc7238][(i+j+5)%5];
         inst(chip,ceramic,x,3.337-lift,4.24+.166*i,.128,.105,.133,c,[.41,rnd(.183,.569),random()])
        }
       }
       const v=world(u,3.395-lift,4.57);vapor.push(v);
       halo(u,3.2-lift,4.789,3.812,.721,0xf88129)
     }
     n.panel(0,3.917,-4.728,4.65,1.019,.553,slate,brushed);
     n.panel(0,3.904,-4.443,4.432,.846,.06,grill,plain);
     for(let i=-6;i<=6;i++){
      n.panel(.301*i,3.846,-4.401,.076,.677,.028,0x6c7971,brushed);
      bowl(.363*i,2.917,-4.268,.172,chalk)
     }
     bodyAt(0,4.686,7.966,1.49,2.916-lift,3.474-lift,'goods')
   }else if(service==='craft'){
     for(let k of [-1,1]){
      const x=k*2.014;
      inst(box,coaster,x,3.017-lift,4.641,3.471,.166,1.171,teak);
      for(let j=-2;j<=2;j++)for(let i=0;i<3;i++){
       const u=x+j*.597,v=4.328+.342*i;
       let c=[0xffe5aa,0xeabab0,0x89bda9,0x967491][(i+j+4)%4];
       inst(box,matt,u,3.173-lift,v,.479,.159,.275,c);
       inst(box,matt,u,3.176-lift,v,.125,.164,.28,chalk);
       inst(round,pearl,u,3.261-lift,v,.046,.009,.041,brass)
      }
     }
     for(let x of [-2.127,0,2.127]){
       bowl(x,2.914,-4.376,.563,0xbab99e);
       for(let j=0;j<33;j++){
         let s=rnd(.05,.113);
         inst(chip,matt,x+rnd(-.293,.293),3.26+rnd(-.04,.123),-4.376+rnd(-.254,.254),s,s,s,0xffeada,[random(),random(),random()],false,32)
       }
     }
     bodyAt(0,4.633,7.526,1.17,y,3.262-lift,'goods')
   }else if(service==='cafe'){
     n.panel(-2.387,3.353-lift,4.561,2.288,.822,.86,jade,brushed,.094);
     n.panel(-2.387,3.432-lift,4.996,2.041,.479,.033,slate,plain);
     for(let i=-2;i<=2;i++){
       const u=-2.387+i*.386;
       inst(cylinder,pearl,u,3.503-lift,5.031,.074,.167,.074,brass,[PI*.5,0,0]);
       inst(cylinder,matt,u,3.279-lift,5.081,.039,.152,.039,grill);
       bottle(u,3.773-lift,4.427,.812,i%2?0x914934:0x2d624d)
     }
     for(let i=0;i<7;i++)for(let k of [0,1,2]){
       const u=.103+i*.574,v=4.217+.367*k;
       const h=.31+random()*.127;
       inst(cone,ceramic,u,y+h*.5,v,.117,h,.117,[0x9b3977,0xff9372,0xeebb5c,0x459c8d][(i+k)%4]);
       inst(cylinder,matt,u,y+h+.018,v,.128,.051,.128,chalk);
       inst(cylinder,matt,u+.032,y+h+.14,v,.014,.249,.014,i%2?jade:poppy,[.179,0,-.163])
     }
     for(let i=-3;i<=3;i++){
       const u=i*.667;
       inst(cylinder,ceramic,u,3.224,-4.429,.224,.627,.224,0x875b48);
       inst(cylinder,pearl,u,3.572,-4.429,.247,.066,.247,brass)
     }
     bodyAt(-2.36,4.611,2.281,.986,y,4.236-lift,'goods');
     bodyAt(1.831,4.651,3.876,1.011,y,3.641-lift,'goods')
   }else if(service==='mall'){
     for(let j=-4;j<=4;j++){
       let u=.833*j,v=4.671;
       inst(cylinder,coaster,u,2.992-lift,v,.287,.13,.287,cedar);
       inst(cylinder,pearl,u,3.097-lift,v,.13,.146,.13,brass);
       tie(u,3.719-lift,v,.265,[honey,0x71ded4,poppy,0xffccaa][(j+4)%4]);
       inst(tube,pearl,u,3.754-lift,v,.044,.099,.044,brass);
       inst(rope,pearl,u,3.857-lift,v,.094,.19,.094,brass,[PI*.5,0,0])
     }
     for(let j=-3;j<=3;j++){
       let u=.669*j;
       n.panel(u,3.09,-4.49,.56,.343,.478,j%2?plum:jade,oak);
       n.panel(u,3.283,-4.49,.582,.036,.497,brass,brushed)
     }
     bodyAt(0,4.661,7.114,.613,y,3.923-lift,'goods')
   }else{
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
     tie(0,4.698,4.676,.469,poppy,true);
     bodyAt(0,4.671,1.937,.903,y,4.896,'goods');
     for(let k of [-1,1])bodyAt(2.579*k,4.611,2.841,1.127,y,3.532,'goods');
     for(let i=0;i<5;i++){
       const u=(i-2)*.89;tie(u,4.294,-4.624,.357,tones[i][2]);
       n.pole([u,4.293,-4.624],[u,5.866,-4.624],.019,brass,brushed,6)
     }
   }
   bodyAt(0,-4.613,11.435,1.443,2.771,3.587,'goods')
 }
 anchors.forEach(buildStall);
 function steam(){
   const g=new T.BufferGeometry(),p=[],a=[];
   for(let o of vapor)for(let j=0;j<154;j++){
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
   detailCallbacks.push(()=>vapour.material.uniforms.pixels.value=canv.height*.76)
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
   inst(tube,pearl,x,y+1.867,z,.053,3.756,.053,brass,null,true,190);
   inst(umbrellaGeometry,wool,x,y+3.114,z,2.741,1.09,2.741,0xfff1dc,null,true,207);
   inst(round,pearl,x,y+3.907,z,.09,.138,.09,copper);
   bodyAt(x,z,.106,.106,y,y+3.872,'post');
   bodyAt(x,z,4.638,4.638,y+2.972,y+4.003,'roof');
   for(let j=0;j<12;j++){
      const a=j*TAU/12;
      beam([x,y+3.831,z],[x+2.692*cos(a),y+3.092,z+2.692*sin(a)],.019,ash,coaster);
      beam([x,y+2.528,z],[x+1.699*cos(a),y+3.301,z+1.699*sin(a)],.017,brass,pearl)
   }
   tie(x,y+2.532,z,.191,0xf5aa55)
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
     string(n,[-11.91,7.284,v],[11.91,7.284,v],17,1.451,[0xe6835c,0xffce7e,0xe17e92],1.068,base)
    }
    for(let i of [-1,0,1])for(let j of [-1,1])table(i*7.52,5.196*j,base,4);
    for(let j of [-1,1]){
      const x=j*13.844;
      shelf(n,x,0,2.02,17.743,base,.596,0xd0c3a4,travertine,'pot');
      n.panel(x,2.336,0,2.119,.08,17.898,ash,oak);
      for(let i=-11;i<=11;i++)for(let l of [-1,1]){
        inst(round,matt,x+l*.389,2.739,i*.746,.349,.61,.266,i%2?0x50815c:0x729445,[.08*i,i*.814,l*.427])
      }
      tie(x,5.118,0,.347,0xffba7c);
      n.pole([x,2.23,0],[x,5.271,0],.056,slate,brushed,9)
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
   s.buttons=[['KeyQ','点海鲜餐',()=>Life9.service('restaurant')],['KeyC','选饮品',()=>Life9.service('cafe')],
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
        string(n,[-16.242,roof-.197,z],[1.902,roof-.197,z],11,.919,[honey,poppy,0xdd898f],.976,top)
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
      n.pole([x,lower+4.051,z],[x,lower+4.051,z-k*1.706],.064,ash,oak,9);
      tie(x,lower+3.952,z-k*1.316,.411,0xff9967,true,lower)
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
   function shrub(x,z,h,style){
    let y=groundY(x,z);
    if(y<.36)return;
    if(typeof eastGarden10==="function"&&eastGarden10(x,z,1.0)||coastalLinks100().reserved(x,z,1.13)){random();random();random();return}
    let tr=new T.Matrix4().makeRotationY(rnd(0,TAU)).scale(new V(h,h*rnd(.77,1.31),h)).setPosition(x,y-.056,z);
    batch.add(archipelagoPlants.shrubs[style%6],archipelagoPlants.shrub,tr,color(0xf1f9d6,rnd(.75,1.14)),0,h>.931?83:44,h>1.27)
   }
   function palm(x,z,h,a){
    if(!inLagoon(x,z)||coast(x,z)>-3.6||trees.some(([u,v])=>(x-u)**2+(z-v)**2<21))return;
    const y=groundY(x,z),j=Math.floor(random()*5),tr=new T.Matrix4().makeRotationY(a).scale(new V(h,h,h)).setPosition(x,y-.071,z);
    trees.push([x,z]);
    const tint=color(0xeaf6e1,rnd(.812,1.06));
    if(!coastalLinks100().reserved(x,z,3.68)&&(typeof eastGarden10!=="function"||!eastGarden10(x,z,2.65))){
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
 function vendors(t){
   const shortlist=[];
   if(P.x>900&&P.x<1041&&abs(P.z-centre)<49&&P.y<13){
    for(const c of counters){
      const d=hypot(P.x-c.x,P.z-c.z);
      if(d<(dayBright.value>.67?27.14:21.21))shortlist.push({c,d})
    }
    shortlist.sort((a,b)=>a.d-b.d);shortlist.length=min(2,shortlist.length)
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
        const actor=makeActor(staff.length?'ranger':'host');
        const shade=diskShadow();root.add(actor.root);root.add(shade);
        slot={actor,shade,c:null,remove:null};staff.push(slot)
      }
      slot.c=c;slot.actor.root.visible=true;
      slot.shade.visible=true;slot.shade.position.set(c.x,deck+.022,c.z);
      slot.remove=liveBlock(c.x,c.z,.461,.423,0,deck-.015,deck+1.721,'shopkeeper')
    }
    const delta=shortAngle(Math.atan2(P.x-c.x,P.z-c.z)-c.a);
    const actor=slot.actor;
    actor.root.position.set(c.x,deck,c.z);
    actor.root.rotation.set(0,c.a+clamp(delta,-.634,.634),0);
    actor.pose(t+c.order*.937,0,d<14&&d>7&&(t+c.order*1.684)%19<2.17,'',0,d<7&&!!state.modal)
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
 function borders(){
    const flora=landscapeGroup('汐光集 · 芳草台');
    for(let i=0;i<6;i++)for(let k of [-1,1]){
      const x=[914.664,926.068,954.124,986.871,1017.023,1034.126][i],z=centre+k*4.769;
      inst(box,coaster,x,2.021,z,3.627,.614,1.116,jade,null,true,154);
      inst(box,coaster,x,2.322,z,3.736,.101,1.185,ash,null,true,145);
      inst(box,coaster,x,2.38,z,3.579,.051,1.005,cedar,null,true,138);
      bodyAt(x,z,3.738,1.193,base,2.744,'pot');
      for(let j=0;j<10;j++){
       const h=.37+.218*hash(i*173,j*27+k),angle=i*.54+j*2.34;
       const tr=new T.Matrix4().makeRotationY(angle).scale(new V(h,h*1.384,h));
       tr.setPosition(x+(j-4.5)*.337,2.301,z+.175*sin(j*1.56));
       flora.add(archipelagoPlants.shrubs[[0,3,1,0,2][j%5]],archipelagoPlants.shrub,tr,0xf1ffc4,0,92,true)
      }
      for(let j of [-1,1]){
       inst(cylinder,pearl,x+1.66*j,2.708,z,.039,.702,.039,brass);
       inst(round,ceramic,x+1.66*j,3.056,z,.117,.123,.117,0xffe5bf);
       halo(x+1.66*j,3.089,z,1.693,.941)
      }
      for(let j=-8;j<=8;j++)inst(box,coaster,x+.203*j,2.036,z-k*.573,.096,.471,.057,j%2?0xa77549:0xb3865d);
      inst(box,bulb,x,1.866,z-k*.607,3.613,.043,.038,chalk);
      pool(x,base,z-k*.916,2.836,1.484,honey,.283);stain(x,base,z,5.886,2.441)
    }
    flora.finish()
 }
 borders();
 // A local bounce approximation avoids installing dozens of unbounded
 // point lights. The equations follow the stall, street and hanger bays.
 function lampLight(){
    const replacements=new Map();
    root.traverse(o=>{
     const source=o.material;
     if(!source?.isMeshPhongMaterial||source===bulb||source.transparent||source===catchPaint)return;
     if(replacements.has(source)){o.material=replacements.get(source);return}
     const m=source.clone(),init=source.onBeforeCompile,key=source.customProgramCacheKey();
     replacements.set(source,m);o.material=m;
     m.userData.islandLight=true;m.customProgramCacheKey=()=>key+'-lantern-front';
     m.onBeforeCompile=(q,...args)=>{
       init.call(m,q,...args);
       q.uniforms.lampClock=dayBright;
       const vary='varying vec3 marketAnchor;\n';
       q.vertexShader=vary+q.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        vec4 marketLocal=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        marketLocal=instanceMatrix*marketLocal;
        #endif
        marketAnchor=(modelMatrix*marketLocal).xyz;
       `);
       q.fragmentShader=vary+'uniform float lampClock;\n'+q.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float marketX=marketAnchor.x,marketZ=abs(marketAnchor.z+500.);
        float distanceA=length(vViewPosition);
        if(distanceA<171.){
          vec3 nn=inverseTransformDirection(normal,viewMatrix);
          vec3 amberL=vec3(1.,.652,.367),flameL=vec3(1.,.501,.234);
          float booth=abs(mod(marketX-922.,32.)-16.);
          float lamps=abs(mod(marketX-905.,14.)-7.);
          float stalls=step(921.,marketX)*(1.-step(1018.,marketX))*smoothstep(5.212,8.14,marketZ)*(1.-smoothstep(21.31,22.87,marketZ));
          float windowL=1.-smoothstep(7.138,8.673,booth);
          float wallL=1.-smoothstep(4.851,7.997,marketAnchor.y);
          float reachL=stalls*windowL*wallL;
          float ceiling=exp(-.077*pow(abs(marketZ-12.7),1.483));
          float lineup=exp(-.24*abs(marketZ-8.79)-.31*abs(marketAnchor.y-3.027));
          float pockets=exp(-.11*pow(abs(booth-4.337),2.));
          float lightwall=exp(-.286*abs(marketZ-18.59)-.291*abs(marketAnchor.y-4.284));
          float cove=exp(-.296*abs(marketZ-7.344)-.247*abs(marketAnchor.y-5.832));
          float pool=exp(-.106*lamps*lamps)*(1.-smoothstep(5.426,8.726,marketZ));
          float canopy=stalls*(1.-windowL)*wallL;
          float plaza=smoothstep(1018.,1025.,marketX)*(1.-smoothstep(1109.,1121.,marketX))*(1.-smoothstep(17.,27.,marketZ));
          float panel=exp(-.124*abs(marketZ-13.)-.18*abs(marketAnchor.y-5.44));
          float rise=(.12+pool*.43)*wallL*step(888.,marketX)*step(marketX,1041.);
          float night=rise+reachL*(.19+.244*ceiling+.38*pockets+.41*lightwall)+.256*canopy+plaza*(.116+.703*panel);
          float cornice=reachL*(.61*lineup+.374*cove);
          float diffuse=(.54+.34*max(nn.y,.0))*(1.-smoothstep(124.,171.,distanceA));
          vec3 indirect=mix(vec3(.107,.095,.072)*reachL,amberL*night+flameL*cornice,lampClock);
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*diffuse*indirect;
          reflectedLight.directSpecular*=1.-.419*reachL;
        }
       `)
     }
    })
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
       const v=1.411+2.261*dayBright.value;
       h.len=L(h.len,v,1-Math.exp(-dt*.338))
     }
    })
 }

 flush();paintLanterns();footlight();lampLight();hosts();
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
    if(dayBright.value>.56&&P.x>912&&P.x<1122&&abs(P.z-centre)<54&&P.y<15){
      for(let table of seating){
        const d=hypot(P.x-table[0].x,P.z-table[0].z);
        if(d<closest&&table.every(q=>hypot(q.x-P.x,q.z-P.z)>.959)){selected=table;closest=d}
      }
    }
    for(let i=0;i<2;i++){
      let s=dining[i],q=selected?.[i];
      if(!s&&!q)continue;
      if(!s){
        const actor=makeActor(i?'guide':'ranger');
        root.add(actor.root);s={actor,q:null,release:null};dining.push(s)
      }
      if(q!==s.q){
        s.release?.();s.release=null;s.q=q;s.actor.root.visible=!!q;
        if(!q)continue;
        s.actor.root.position.set(q.x,q.y+.073,q.z);
        s.actor.root.rotation.set(0,q.a,0);
        s.release=liveBlock(q.x,q.z,.43,.44,0,q.y+.696,q.y+1.556,'visitor')
      }
      if(q)s.actor.pose(t+i*1.671,0,false,'休息',.084,(t+4.591*i)%8.642<2.634)
    }
 }
 function twilight(t){
   const phase=max(IslandClock.visual,1440-IslandClock.visual),lit=dayBright.value=S(984,1101,phase);
   midnight.value=S(1111,1192,phase);
   bulb.emissiveIntensity=.157+lit*1.886;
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
 return {root,points,showMenu,dye,edit,perform,plan,arrangement,pair,sequence,phase,layouts,tones,motions,duration,count};
})();
partial9.lantern=Lantern9;
