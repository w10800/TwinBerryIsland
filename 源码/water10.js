// 月牙湾 · water houses. Coordinates here are metres, +z faces the sea.
// The bridge, the estate and the player use the same rotation as site.json.
const Water10=(()=>{
 const {group,model,plain,brushed,luminous,lerp,hash,visibility}=R8;
 const root=group('月牙湾 · 水上庭院'),houses={},pools10=[];
 const rise=4.16,base=2.02,stairX=-6.4,run=6.6,stepCount=22;
 const stairHole=[-7.65,-5.15,-3,3.6];
 const brass=0xb89a6a,smoke=0x463e38,charcoal=0x393c3a,linen=0xfff8ea,ivory=0xf5eee0,stone=0xe8dfce,
  oak=0xc7ae92,ash=0xdac5ab,walnut=0x987862,gold=0xffdea3;
 const sides=[-1,1],up=(p,y)=>[p[0],y,p[1]];
 // All houses share the same finish programs. Fill from the continuous cove
 // and downlights is local to each storey, including above the old light field.
 function finish(id,tile,scale,gain,shine,tint){
  const m=R8.finish('潮汐 · '+id,tile,scale,gain,.074,shine,0x252423,tint);
  const prev=m.onBeforeCompile;
  m.onBeforeCompile=sh=>{
   prev(sh);sh.uniforms.duskW=nightMix;sh.uniforms.midW=midnight9;
   sh.fragmentShader='uniform float duskW,midW;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 wpW=millP;
    float innerW=(1.-smoothstep(5.,8.3,abs(wpW.z)))*(1.-smoothstep(9.6,12.2,abs(wpW.x)));
    float lampW=pow(.5+.5*cos(1.54*wpW.x),3.)*pow(.5+.5*cos(1.84*wpW.z),3.);
    float edgeW=exp(-3.6*abs(mod(wpW.y-1.65+2.08,4.16)-2.08));
    float bounceW=(.22+.17*lampW+.18*edgeW)*innerW+.033+.12*edgeW;
    outgoingLight+=diffuseColor.rgb*(vec3(.074,.063,.046)*innerW+vec3(1.,.59,.30)*bounceW*(.89*duskW+.58*midW));
    #include <opaque_fragment>`);
  };return m
 }
 const rock=finish('贝灰石',islandTextures.stone,[.34,.32,.36],3.69,32,.88),
  wood=finish('烟熏白橡',islandTextures.wood,[.23,.92,.47],5.35,28,.87),
  fabric=finish('米色苎麻',islandTextures.fabric,[1.76,1.92,1.66],2.39,12,.91);
 const pane=new T.MeshPhongMaterial({name:'隔热夹层玻璃',vertexColors:true,side:T.DoubleSide,transparent:true,
  opacity:.18,depthWrite:false,specular:0xbfd7dd,shininess:94});
 pane.forceSinglePass=true;
 pane.onBeforeCompile=sh=>{
  sh.uniforms.duskW=nightMix;
  sh.fragmentShader='uniform float duskW;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eyeW=normalize(vViewPosition);
   float rimW=pow(1.-abs(dot(eyeW,normal)),3.5);
   vec3 skyW=reflect(-eyeW,normal)*mat3(viewMatrix);
   float bandW=smoothstep(-.17,.07,skyW.y);
   vec3 reflectW=mix(vec3(.015,.15,.16),vec3(.46,.68,.82),bandW);
   outgoingLight=mix(diffuseColor.rgb*.18,reflectW,.63+.28*rimW)+reflectedLight.directSpecular;
   outgoingLight=mix(outgoingLight,vec3(.036,.084,.097),duskW*.85);
   diffuseColor.a=.18+.44*rimW+.12*(1.-bandW);
   #include <opaque_fragment>`);
 };
 // These five detached pavilions face open water. Share the live ocean sky
 // rather than allocating indoor-city light probes for the offshore glass.
 const bayLite=R8.phong('月牙湾 · 低铁外窗',0xffffff,112,0x96b1c1,
   {vertexColors:true,transparent:true,depthWrite:false,opacity:.174});
 bayLite.forceSinglePass=true;
 bayLite.customProgramCacheKey=()=>'water10/sea-skin-04';
 bayLite.onBeforeCompile=sh=>{
  commonSky(sh);
  sh.vertexShader='varying vec2 coastalLocal,coastalEye;varying float coastalAxis;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   coastalLocal=position.xz;
   coastalAxis=step(abs(normal.x),abs(normal.z));
   coastalEye=((cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)).xz;
  `);
  sh.fragmentShader=skyCode+'\nvarying vec2 coastalLocal,coastalEye;varying float coastalAxis;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   {
    vec3 fromGlass=normalize(vViewPosition);
    vec3 specRay=inverseTransformDirection(reflect(-fromGlass,normal),viewMatrix);
    vec3 openWater=pow(max(skyPaint(specRay,0.),vec3(.001)),vec3(2.2));
    float shore=coastalAxis;
    float facing=mix(sign(coastalLocal.x)*(coastalEye.x-coastalLocal.x),
                     sign(coastalLocal.y)*(coastalEye.y-coastalLocal.y),shore);
    float outerPane=smoothstep(-.19,.163,facing);
    float grazing=pow(clamp(1.-abs(dot(fromGlass,normal)),0.,1.),4.);
    float sparkle=pow(max(0.,dot(specRay,solarRay)),193.)*(1.-sundown);
    float cold=smoothstep(-.079,.092,specRay.y);
    vec3 seaCoat=openWater*mix(vec3(.61,.77,.83),vec3(.74,.85,.96),cold)+vec3(.008,.019,.029);
    vec3 insideSky=mix(vec3(.023,.086,.106),seaCoat,.386);
    outgoingLight=mix(insideSky,seaCoat,outerPane)+sparkle*vec3(.628,.523,.395)+.39*reflectedLight.directSpecular;
    float farPane=smoothstep(1.153,15.6,length(vViewPosition));
    float density=mix(.079+.051*farPane,(.283+.479*farPane)*(1.-.661*sundown),outerPane);
    diffuseColor.a=clamp(density+.496*grazing*(1.-density),.054,.94);
   }
   #include <opaque_fragment>`);
 };
 const veil=new T.MeshPhongMaterial({name:'夹绢纱帘',vertexColors:true,side:T.DoubleSide,transparent:true,
  opacity:.68,depthWrite:false,specular:0x151411,shininess:18,emissive:0x534538,emissiveIntensity:.52});
 veil.forceSinglePass=true;
 // One batch of steam wisps above cups and oil diffusers, driven by scene time.
 const wisps=[],teaKits=new Map();
 function steam(p,scale=1){
  for(let j=0;j<14;j++)wisps.push(...p,scale,hash(j,wisps.length))
 }
 function vapor(){
  let g=new T.BufferGeometry(),ib=new T.InterleavedBuffer(new Float32Array(wisps),5);
  g.setAttribute('position',new T.InterleavedBufferAttribute(ib,3,0));
  g.setAttribute('vaporW',new T.InterleavedBufferAttribute(ib,2,3));
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{timeW:waveTime,heightW:{value:600}},
   vertexShader:`uniform float timeW,heightW;
    attribute vec2 vaporW;
    varying float exposureW;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     float t=fract(vaporW.y+.284*timeW);
     float s=vaporW.x;
     p.y+=t*.271*s;
     p.x+=(sin(t*6.34+timeW*1.3+vaporW.y*3.31)*.032*t+sin(vaporW.y*48.)*.012)*s;
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(heightW*s*(.031+.142*t)/max(.25,-p.z),1.,110.);
     exposureW=.164*sin(t*3.14159)*(1.-smoothstep(3.,9.,-p.z));
    }`,
   fragmentShader:`varying float exposureW;
    void main(){
     vec2 p=gl_PointCoord-.5;
     gl_FragColor=vec4(1.,.981,.919,exposureW*exp(-21.*dot(p,p)));
    }`
  });
  let mist=new T.Points(g,m);mist.name='茶雾与熏香';
  mist.onBeforeRender=ren=>{m.uniforms.heightW.value=ren.getRenderTarget()?.height||canv.height};
  root.add(mist);
  detailCallbacks.push(camera=>{
   mist.visible=Object.entries(houses).some(([id])=>{

    let v=byId[id];return (camera.position.x-v.x)**2+(camera.position.z-v.z)**2<420&&camera.position.y<22
   })
  })
 }
 const contactMap=R8.canvasTexture(96,96,(p,w,h)=>{
  const data=p.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=abs((i+.5)/w*2-1),v=abs((j+.5)/h*2-1),r=pow(u**4+v**4,.25);
   data.data[(j*w+i)*4+3]=Math.round(225*(1-R8.smooth(.284,1,r)))
  }
  p.putImageData(data,0,0)
 },'庭院柔影');
 const contact=new T.MeshBasicMaterial({map:contactMap,transparent:true,opacity:.346,depthWrite:false});
 const water=new T.InstancedMesh(boxG,matPool,4);
 water.name='月牙湾 · 溢流池';water.receiveShadow=true;root.add(water);
 // A contour in clockwise plan order. The first edge goes from +x to +z.
 function outline(x0,x1,z0,z1,r,n=9){
  const pts=[];r=min(r,(x1-x0)*.499,(z1-z0)*.499);
  for(let k=0;k<4;k++){
   const x=k===0||k===3?x1-r:x0+r,z=k<2?z1-r:z0+r;
   for(let j=0;j<=n;j++){
    let a=(k+j/n)*PI*.5;pts.push([x+r*cos(a),z+r*sin(a)])
   }
  }
  return pts
 }
 function edges(pts,fn){for(let i=0;i<pts.length;i++)fn(pts[i],pts[(i+1)%pts.length],i)}
 function rim(m,pts,y,h,c,mat){
  edges(pts,(p,q)=>m.face(up(p,y),up(q,y),up(q,y-h),up(p,y-h),c,mat))
 }
 function cap(m,pts,y,c,mat,invert=false,center=null){
  let p=center||pts.reduce((s,q)=>[s[0]+q[0]/pts.length,s[1]+q[1]/pts.length],[0,0]);
  edges(pts,(a,b)=>m.face(up(p,y),up(invert?a:b,y),up(invert?b:a,y),up(p,y),c,mat))
 }
 function curved(m,x,y,z,w,h,d,r,c,mat,n=5){
  let pts=outline(x-w/2,x+w/2,z-d/2,z+d/2,r,n);
  rim(m,pts,y+h/2,h,c,mat);cap(m,pts,y+h/2,c,mat);cap(m,pts,y-h/2,c,mat,true)
 }
 function segment(m,a,b,y,w,h,c,mat,extra=0){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  m.panel((a[0]+b[0])/2,y,(a[1]+b[1])/2,hypot(dx,dz)+extra,h,w,c,mat,0,[0,-Math.atan2(dz,dx),0])
 }
 // Revolved pottery and turned bronze. Profiles run from outside foot to inner lip.
 const moulds=new Map();
 function profile(key,build){
  let g=moulds.get(key);
  if(!g){g=build();moulds.set(key,g)}
  return g
 }
 function vessel(m,x,y,z,points,c,mat=plain,n=20,sx=1,sz=1){
  const g=profile('lathe/'+n+'/'+points.flat().join('/'),()=>new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),n));
  m.primitive(g,x,y,z,sx,1,sz,c,mat)
 }
 // Guest-scale joinery and textiles share the island's deferred shape
 // pool. The solids and the five doorways are available before streaming.
 const studios=[],fixtures=[],nearPool=typeof Forms10==='undefined'?null:Forms10.pool();
 function furnish(home,site,name,y,range,cast=false){
   const g=group(name,home);
   if(!nearPool)return model(visibility(g,site.x,y,site.z,range),cast);
   g.visible=false;fixtures.push({g,x:site.x,y,z:site.z,range});
   return Forms10.model(g,cast)
 }
 if(nearPool)detailCallbacks.push((camera,q)=>{
   const p=camera.position,m=q===0?.81:q===1?.916:1;
   nearPool.begin();
   for(const row of fixtures){
    const d=(p.x-row.x)**2+(p.y-row.y)**2+(p.z-row.z)**2,cut=row.range*m;
    row.g.visible=d<cut*cut;nearPool.mark(row.g,row.g.visible,d,cut)
   }
   nearPool.end()
 });
 // One print plate for the four open journals. All titles and diagrams
 // are original. Its four crops are displayed at the actual curl of a leaf.
 const bookMap=R8.canvasTexture(1536,864,p=>{
  const notes=[
   ['北舍    /    海岸编织','棕绳与白帆','把绳圈留给海风','棕绳绕过桅杆，留一个小圈。','我把末端穿回去，轻轻收紧。','窗前的船模终于立稳了。','余下的细绳刚好够编一块杯垫。','01    交错的经纬','每次越过两股，再从下一股穿回。'],
   ['中舍    /    蓝湾海图','晨汐观测录','从窗前认出海湾','清晨，先认出沙嘴，再找礁石。','正对着窗的浅色水带最先亮起。','白帆经过时，水纹分成了两路。','我在图上点下一枚朱红色的点。','02    月牙湾手绘图','红点是中舍，虚线是观察视线。'],
   ['南舍    /    陶作笔记','月白釉试片','窑边的三种颜色','赭土捏出杯身，指腹抹平杯口。','我留了一道细窄的素坯边。','釉色落进刻纹，像海水漫过礁石。','杯里盛满月光，杯沿仍是暖的。','03    釉色与器形','从左至右，赤陶、月白和青灰。'],
   ['中舍    /    藏书廊','燕尾与潮线','掠过水面的访客','两翼压低，长尾分成两道弧线。','它停在栈桥尽头，等一阵风。','再抬头时，鸟影已经绕过客舍。','羽尖在水面留下一道小小的涟漪。','04    海燕速写','收笔时，窗下的水纹还没有散。']
  ];
  const text=(v,x,y,px,c,b=400)=>{p.font=b+' '+px+'px "PingFang SC","Hiragino Sans GB","Noto Sans CJK SC",sans-serif';p.fillStyle=c;p.fillText(v,x,y,315)};
  function path(pts,c,w=1,fill=false){
   p.beginPath();p.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)p.lineTo(...pts[j]);
   p.strokeStyle=p.fillStyle=c;p.lineWidth=w;fill?p.fill():p.stroke()
  }
  const dot=(x,y,r,c)=>{p.beginPath();p.arc(x,y,r,0,TAU);p.fillStyle=c;p.fill()};
  notes.forEach((a,n)=>{
   p.save();p.translate((n%2)*768,(n>>1)*432);
   const C=['#2e554e','#16476c','#813f2d','#293e55'][n],B='#292b2b';
   const paper=p.createLinearGradient(0,0,768,0);
   for(let [u,c] of [[0,'#e9ddc4'],[.18,'#fff7e7'],[.417,'#fbf3df'],[.493,'#c2b59f'],[.5,'#82715a'],[.518,'#ded2bc'],[.737,'#fff9e9'],[.993,'#f5ead5'],[1,'#d7c6a4']])paper.addColorStop(u,c);
   p.fillStyle=paper;p.fillRect(0,0,768,432);
   p.lineCap='round';text(a[0],34,49,17,C,600);
   path([[34,69],[342,69]],C,1.3);
   text(a[1],33,122,37,C,600);text(a[2],36,166,21,'#9e6b43',500);
   for(let j=0;j<4;j++)text(a[3+j],33,222+j*37,20,B,500);
   text('月牙湾    ·    '+['风帆','晨汐','月轮','晨汐'][n],34,395,16,C);
   text(('0'+(n*2+6)).slice(-2),302,395,17,C);text(a[7],421,57,22,C,600);
   text(a[8],419,357,18,B,500);text(('0'+(n*2+7)).slice(-2),635,395,17,C);
   if(n===0){
    for(let j=0;j<15;j++)for(let k=0;k<17;k++){
     const x=445+16*k,y=92+14*j,r=(k+2*j)%3;
     p.fillStyle=r===0?'#b47849':'#51756c';p.fillRect(x,y,r?14:11,r?10:13);
     path([[x+2,y+2],[x+(r?11:2),y+(r?2:11)]],'#f4d6a7',1.5)
    }
    p.setLineDash([2,4]);path([[430,82],[430,310],[725,310]],C,2);p.setLineDash([])
   }else if(n===1){
    for(let i=0;i<=6;i++)path([[435,85+i*36],[723,85+i*36]],'#adbec2');
    for(let i=0;i<=8;i++)path([[435+i*36,85],[435+i*36,301]],'#adbec2');
    for(let k=5;k>=0;k--){
     let pts=[[437,84]];
     for(let j=0;j<=48;j++)pts.push([465+67*sin(j/16)+21*cos(j/4)+k*17,84+j*4.51]);
     pts.push([437,301]);path(pts,k?'#5683a0':'#c8b589',1.45,!k)
    }
    for(let u of [22,10]){p.beginPath();p.arc(682,126,u,0,TAU);p.strokeStyle=C;p.stroke()}
    path([[682,91],[678,131],[682,125],[686,131]],C,1,true);
    p.setLineDash([7,4]);path([[579,194],[716,163]],'#a15034',2);p.setLineDash([]);
    dot(579,194,5.5,'#b94529');text('中舍',565,219,15,C,600);text('浅滩',661,283,16,C)
   }else if(n===2){
    for(let j=0;j<3;j++){
     const x=479+96*j;
     for(let k of sides){
      p.beginPath();p.moveTo(x,239);p.lineTo(x+26*k,239);
      p.bezierCurveTo(x+47*k,185,x+(30-j*10)*k,166,x+(38-j*7)*k,131);
      p.lineTo(x,131);p.fillStyle=['#a64932','#bfc8be','#527b80'][j];p.fill()
     }
     p.beginPath();p.ellipse(x,131,38-j*7,10,0,0,TAU);p.fillStyle='#713c32';p.fill();p.lineWidth=4;p.strokeStyle='#d8ad88';p.stroke();
     dot(x,281,17,['#a64932','#c4cabd','#527b80'][j]);
     for(let k=0;k<12;k++)dot(x+sin(k*6.9)*27,213+15*sin(k*5.1),1.7,'#e3bf9b')
    }
   }else{
    for(let j=0;j<7;j++){
     const x=437+j*46;path([[x,272],[x+23,268-j%2*7],[x+41,271]],'#48878f',1.9)
    }
    path([[433,135],[537,119],[579,156],[642,118],[714,97],[640,143],[596,173],[583,214],[609,245],[574,228],[547,247],[565,207],[557,172],[513,142]],C,1,true);
    for(let k of sides)for(let j=0;j<7;j++)path([[576,175],[572+k*(74+j*9),123+j]],'#dbd8bb',1.9)
   }
   // A real turned top leaf on the right; its graphite shadow is
   // printed underneath the curl on the page that remains flat.
   for(let t=16;t>0;t--)path([[748-t,361-t*.16],[687-t*.27,422-t],[744-t,427-t]],'rgba(72,54,26,.029)',1,true);
   p.restore()
  })
 },'四册 · 月牙湾海岸手记');
 bookMap.anisotropy=min(8,ren.capabilities.getMaxAnisotropy());
 const bookPaper=new T.MeshPhongMaterial({name:'纸张 · 海岸手记',map:bookMap,emissiveMap:bookMap,
   emissive:0xaaa394,shininess:3,side:T.DoubleSide});
 // One original print plate, in metres on the furniture. Folded silk, spines,
 // maritime plates & rooftop tea notes share one sRGB texture.
 const salons45=[];
 const print45=R8.canvasTexture(1,1,()=>{},'月牙湾 · 手工印版');
 let width45=0;
 function paint45(p){
  const w=2048,h=1024;
  const olive='#385e53',blue='#244e67',gold='#dbaf70',chalk='#ffefd2',clay='#ac644b';
  const line=(pts,c,width=1,fill=false)=>{
   p.beginPath();p.moveTo(...pts[0]);for(const q of pts.slice(1))p.lineTo(...q);
   p.lineWidth=width;p.strokeStyle=p.fillStyle=c;fill?p.fill():p.stroke()
  };
  const oval=(x,y,rx,ry,c,a=0,s=0)=>{
   p.beginPath();p.ellipse(x,y,rx,ry,a,0,TAU);p.lineWidth=s||1;p.strokeStyle=p.fillStyle=c;s?p.stroke():p.fill()
  };
  const word=(s,x,y,sz,c,serif=true)=>{
   p.fillStyle=c;p.font=sz+'px '+(serif?'"Songti SC", "Noto Serif CJK SC",serif':'"PingFang SC",sans-serif');p.fillText(s,x,y)
  };
  const leaf=(x,y,a,L,W,c)=>{
   p.save();p.translate(x,y);p.rotate(a);
   p.beginPath();p.moveTo(0,0);p.bezierCurveTo(.3*L,-W,.64*L,-.58*W,L,0);
   p.bezierCurveTo(.67*L,.07*W,.35*L,.95*W,0,0);p.fillStyle=c;p.fill();
   line([[0,0],[.56*L,-.075*W],[.91*L,0]],'#f4cc8c',.85);
   for(let k=0;k<5;k++)line([[(.25+.1*k)*L,-.03*W],[(.43+.088*k)*L,-W*(.51-.04*k)]],'#f5e7b175',.82);
   p.restore()
  };
  function flower(x,y,L,a){
   p.save();p.translate(x,y);p.rotate(a);
   for(let j=0;j<8;j++){
    p.rotate(.78539);
    p.beginPath();p.moveTo(-.08*L,0);
    p.bezierCurveTo(-.33*L,-.42*L,-.63*L,-.74*L,-.122*L,-.97*L);
    p.bezierCurveTo(.269*L,-1.15*L,.55*L,-.62*L,.14*L,-.089*L);
    p.fillStyle=j%3?'#fff9e4':'#eddfb9';p.fill();p.strokeStyle='#ae764f';p.lineWidth=.92;p.stroke();
    line([[0,-.046*L],[-.112*L,-.488*L],[-.103*L,-.702*L]],'#ce9262',.82)
   }
   oval(0,0,L*.223,L*.194,clay);
   for(let j=0;j<16;j++){
    p.rotate(2.413);let r=L*(.19+.091*sin(j*8.1));
    line([[0,0],[r,0]],'#c27c36',.69);oval(r,0,L*.043,L*.028,'#f4cb77')
   }
   p.restore()
  }
  p.fillStyle='#eee5cf';p.fillRect(0,0,w,h);
  p.save();p.beginPath();p.rect(0,0,960,512);p.clip();
  const wash=p.createLinearGradient(0,0,840,489);
  ['#ede6cd','#eec394','#d59063','#eddab7'].forEach((c,j)=>wash.addColorStop(j/3,c));
  p.fillStyle=wash;p.fillRect(0,0,960,512);
  oval(684,153,119,119,'#fff3cfb0');
  for(let j=0;j<14;j++){
   const row=Array.from({length:99},(_,k)=>[10*k,352+j*13+32*sin(.063*k+.215*j)+12*cos(.133*k-.126*j)]);
   line(row,'#f7d7a8',2.07)
  }
  const twigs=[[[15,544],[94,432],[129,333],[236,263],[301,256],[396,166],[448,103],[584,75],[666,22]],
    [[122,372],[208,377],[252,359],[358,357],[506,269],[615,253],[708,190]],
    [[268,264],[267,211],[200,126],[195,48]],[[1034,501],[871,407],[773,381],[723,335],[618,337]]];
  for(let a=0;a<twigs.length;a++){
   const pts=twigs[a];
   for(let j=1;j<pts.length;j++){
    let t=j/pts.length,[x,y]=pts[j],[u,v]=pts[j-1],d=Math.atan2(y-v,x-u);
    line([[u,v],[x,y]],'#613f36',(a?10:18)*(1.083-t));line([[u+2,v],[x+2,y]],'#af7650',1.55);
    for(let k of [-1,1])leaf(x,y,d+k*(.869+.341*sin(j*1.2+k)),54+23*cos(j+a+k),22+6*sin(j),[olive,'#486d57','#697455','#814f35'][(j+a+k+4)%4])
   }
  }
  for(const [x,y,L,a] of [[122,318,54,.6],[309,272,39,.99],[434,112,57,.2],[537,278,45,1.8],[606,68,29,2.7],[216,132,43,1.3],[737,343,53,.66],[861,412,38,.273]])flower(x,y,L,a);
  for(let j=0;j<1600;j++)oval((j*83.33)%963,(j*69.712)%511,(j%3)*.5+.38,.53,'#fdeaac97');
  for(let j=0;j<960;j+=2)line([[j,0],[j,512]],j%6?'#ffe9cd2b':'#7f54471d',.7);
  p.restore();
  // Bookbinding foil, small diagrams and readable titles face the reader.
  const titles=['湾岸札记','海鸟图志','蓝潮','风向与帆','礁石群','晨汐','云的名字','潮间带','海岛食集','泊舟','星图','远望台'];
  for(let j=0;j<12;j++){
   p.save();p.translate(960+j*48,0);
   p.fillStyle=[blue,'#4c7376','#dfc7a0','#637b8a','#6a4939','#345665'][j%6];p.fillRect(0,0,48,512);
   const c=j%6===2?blue:chalk;
   for(const y of [18,25,368,439,476,483])line([[4,y],[44,y]],gold,2);
   line([[6,27],[6,475]],'#ffffff61',1);line([[44,27],[44,475]],'#27191856',2.4);
   for(let k=0;k<titles[j].length;k++)word(titles[j][k],8,102+k*42,32,c);
   oval(24,403,13,13,c,0,1.3);line([[12,401],[21,398],[25,403],[37,397]],c,1.5);
   word(String(j+1).padStart(2,'0'),12,464,18,c,false);p.restore()
  }
  // A chart in the upper reading suite, with a section of the same soundings
  // on the drawing table. The original island outlines are illustrative.
  p.save();p.translate(0,512);p.beginPath();p.rect(0,0,640,512);p.clip();
  p.fillStyle='#204861';p.fillRect(0,0,640,512);
  for(let a=0;a<=640;a+=44){
   line([[a,0],[a,512]],'#d4eeff3b');line([[0,a],[640,a]],'#d4eeff3b')
  }
  for(const [x,y,r] of [[238,228,71],[421,353,52],[179,326,28]]){
   for(let j=22;j>=0;j--){
    const pts=Array.from({length:108},(_,k)=>{const t=k*TAU/107,R=(r+j*6.53)*(1+.134*cos(t*3)+.123*sin(t*5.01));
     return [x+.78*R*cos(t)+.38*R*sin(t),y+1.134*R*sin(t)]});
    line(pts,j?'#b4e2e087':'#d9bf8d',j%4?.8:1.7,!j)
   }
   line([[x-14,y],[x+14,y]],blue,2);line([[x,y-14],[x,y+14]],blue,2);
  }
  const route=[[75,378],[147,255],[313,160],[413,218],[505,157]];
  line(route,'#f9c480',3.1);
  for(const [x,y] of route)oval(x,y,6,6,chalk);
  for(let j=0;j<40;j++){
   const a=j*TAU/40,x=536,y=97,l=j%5?44:18;
   line([[x+l*cos(a),y+l*sin(a)],[x+51*cos(a),y+51*sin(a)]],chalk,1.46)
  }
  line([[536,42],[523,111],[536,98],[549,111]],chalk,2,true);word('N',529,37,19,chalk);
  word('湾岸测绘录',33,59,31,chalk);word('03    /    T I D A L    A T L A S',36,87,12,chalk,false);
  word('北角',177,103,15,chalk);word('潮门',332,226,16,chalk);word('月牙湾',446,390,16,chalk);
  p.restore();
  // Collectors' cards. Three independent signatures, drawn to fit the volume.
  const chapters=[['风从何处来','帆影贴近东湾','看绳尾指向海面','听檐下的风声'],['沿岸的鸟','白羽掠过沙洲','翅尖贴着潮线','回巢时绕过礁岛'],['焙火与回甘','先看叶脉与汤色','微焙带来花香','深焙留下熟果香']];
  for(let i=0;i<3;i++){
   p.save();p.translate(640+i*298,512);p.fillStyle=['#e9d6b0','#d5e5da','#f4dfb8'][i];p.fillRect(0,0,298,512);
   const c=[blue,olive,clay][i];
   for(let z of [23,465])line([[21,z],[277,z]],c,1.8);
   word('月牙湾  /  0'+(i+1),26,51,17,c,false);word(chapters[i][0],26,99,34,c);
   if(i===0){
    line([[43,244],[242,244],[209,269],[93,269]],clay,2,true);line([[143,124],[143,244]],blue,3);
    line([[132,222],[132,135],[51,227]],blue,2,true);line([[152,137],[238,228],[152,228]],'#fff2d7',2,true);
    for(let j=0;j<3;j++)line(Array.from({length:33},(_,k)=>[36+k*6.5,279+j*7+2*sin(.79*k+j*.3)]),blue,1)
   }else if(i===1){
    for(let j=0;j<3;j++){
     p.save();p.translate(127+j*31,184+j*53);p.scale(1-.24*j,1-.24*j);p.rotate(-.31+.2*j);
     p.beginPath();p.moveTo(1,-7);p.quadraticCurveTo(-42,-48,-110,-20);p.quadraticCurveTo(-43,-33,0,17);
     p.quadraticCurveTo(53,-13,116,-40);p.quadraticCurveTo(46,-36,0,-7);p.fillStyle=blue;p.fill();p.restore()
    }
   }else{
    line([[51,294],[231,141]],olive,4);
    for(let j=0;j<5;j++)leaf(68+j*33,278-28*j,j%2?.192:-1.735,75,43,j%2?olive:'#81905e')
   }
   for(let j=0;j<3;j++)word(chapters[i][j+1],27,348+j*43,26,c);
   word('S H O R E   •   N O T E S',28,489,12,c,false);p.restore()
  }
  // The wind reader is a printed direction dial, not a navigation HUD.
  p.save();p.translate(1792,256);
  p.fillStyle='#26496a';p.fillRect(-256,-256,512,512);
  for(const r of [47,53,151,157,193,197,237])oval(0,0,r,r,r===193?chalk:gold,0,r===47?2:1);
  for(let j=0;j<16;j++){
   const a=j*PI/8,l=j%4===0?170:j%2===0?141:112;
   p.save();p.rotate(a);
   line([[0,-9],[-12,-51],[0,-l]],j%4?olive:gold,1,true);
   line([[0,-9],[12,-51],[0,-l]],j%4?'#7fa6b0':chalk,1,true);
   line([[-12,-51],[0,-l],[12,-51]],'#c7d2cc',.8);p.restore()
  }
  for(let j=0;j<72;j++){
   const a=j*PI/36,l=j%3?208:198;
   line([[l*sin(a),-l*cos(a)],[228*sin(a),-228*cos(a)]],j%9?gold:chalk,j%9?1.9:3)
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   word(['船首','右前','右舷','右后','船尾','左后','左舷','左前'][j],172*sin(a)-22,-172*cos(a)+9,22,chalk)
  }
  p.restore();
  p.save();p.translate(1536,512);p.fillStyle='#e3debb';p.fillRect(0,0,298,512);
  word('茶房  /  04',26,51,17,olive,false);word('四时茶席',26,99,34,olive);
  for(const y of [23,465])line([[21,y],[277,y]],olive,1.4);
  oval(148,268,92,12,'#baa37c');oval(140,208,64,54,olive);
  line([[184,197],[215,172],[236,169],[205,213],[172,238]],olive,2,true);
  oval(138,158,52,9,'#e5b567');oval(138,146,12,9,clay);
  oval(87,203,29,34,olive,0,11);
  for(let j=0;j<3;j++){
   const x=180+j*35;oval(x,255,19,14,clay);oval(x,248,20,6,'#ffe5a6');oval(x,248,15,4,'#9b6839')
  }
  for(let j=0;j<3;j++)word(['春来尝鲜芽','夏日冷泡清香','秋冬炭火煮茶'][j],27,348+j*43,26,olive);
  word('S E A S O N A L   •   T E A',28,489,12,olive,false);p.restore();
  for(let j=0;j<3;j++){
   p.save();p.translate(1941,604+j*163);const c=[olive,clay,'#885134'][j];
   oval(0,0,67,67,c);oval(0,0,62,62,gold,0,3);
   word(['轻焙','中焙','足焙'][j],-40,16,41,chalk);p.restore()
  }
 }
 const plateHouses45=[byId.E2,byId.E3,byId.Q];
 detailCallbacks.push((camera,q)=>{
  const p=camera.position;
  let nearest=Infinity;
  for(const s of plateHouses45)nearest=min(nearest,(p.x-s.x)**2+(p.z-s.z)**2+(p.y-7)**2);
  if(nearest>19600&&width45){
   print45.dispose();width45=0;print45.image.width=print45.image.height=1;print45.needsUpdate=true;return
  }
  if(nearest>9216)return;
  const desired=q===0?1024:q===2&&typeof fxPreference!=='undefined'&&fxPreference==='ultra'?2048:1536;
  if(desired<=width45)return;
  if(width45)print45.dispose();
  const c=print45.image;c.width=desired;c.height=desired/2;
  const ctx=c.getContext('2d');
  ctx.save();ctx.scale(desired/2048,desired/2048);paint45(ctx);ctx.restore();
  width45=desired;print45.needsUpdate=true
 });
 function edition45(name,opacity){
  const material=new T.MeshPhongMaterial({name,map:print45,color:0xffffff,specular:0x191716,shininess:13,
   transparent:opacity<1,opacity,side:T.DoubleSide,depthWrite:opacity===1});
  material.forceSinglePass=true;
  material.onBeforeCompile=sh=>{
   sh.uniforms.lamplight45=nightMix;
   sh.fragmentShader='uniform float lamplight45;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*vec3(.97,.81,.61)*(${opacity<1?'.254':'.056'}+.281*lamplight45);
    #include <opaque_fragment>`)
  };
  material.customProgramCacheKey=()=>'tidal-paper/'+opacity;
  return material
 }
 const paper45=edition45('纸本 · 岛屿小志',1),silk45=edition45('月轮 · 双面夹绢版画',.886);
 function build(id,name,levels,hue,variant,label){
  const s=byId[id],angle=s.rotation*rad,face=PI-angle,tea=id==='Q',spa=id==='G',guest=!tea&&!spa;
  const home=group(name,root,s.x,0,s.z,angle),at=(x,z)=>local(s,x,z);
  const worldAt=(x,y,z)=>{let [a,b]=at(x,z);return [a,y,b]};
  const roofKit36=typeof Cove36==='undefined'?null:Cove36.pavilion(home,s,variant);
  const lodge=houses[id]={id,name,levels,door:worldAt(0,base,-5.52),root:home,actions:[]};
  const layer=(text,d,cast=true)=>model(visibility(group(text,home),s.x,6,s.z,d),cast);
  const shell=layer('檐口和主体',1800),trim=layer('百叶与铜饰',188),room=furnish(home,s,'定制家具',base+rise*(levels-1)*.5,74,true),
   fine=furnish(home,s,'器物与织物',base+rise*(levels-1)*.5,35),leaves=layer('海滨植栽',90,false);
  const patches=[],servings=[];
  const rect=(x,z,w,d,lo,hi,kind='wall',a=0)=>{
   if(kind==='seat'||kind==='pot'||kind==='post'&&lo>0)patches.push([x,lo+.034,z,w,d]);
   block(...at(x,z),w,d,s.rotation+a/rad,lo,hi,kind)
  };
  const line=(a,b,w,lo,hi,kind='rail')=>rect((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])+.012,w,
    lo,hi,kind,-Math.atan2(b[1]-a[1],b[0]-a[0]));
  const lamp=(x,y,z,p=.42)=>Skyline9.lamp(...worldAt(x,y,z),p,.13,.86);
  const lvl=i=>base+i*rise;
  // Each aperture cuts both the ceiling mesh and the support layer. Rounded
  // haunches are sampled as horizontal strips outside the rectangular core.
  function plate(ext,y,h,hole,top,roof=false){
   const [l,r,b,f,k]=ext,pts=outline(...ext,10),mat=top===oak||top===ash?wood:rock;
   rim(shell,pts,y,h,ivory,rock);
   const seam=outline(l-.018,r+.018,b-.018,f+.018,k+.018,10);
   rim(shell,seam,y-.076,.043,brass,brushed);
   rim(shell,seam,y-h+.091,.091,walnut,wood);
   rim(trim,seam,y-h+.124,.023,gold,luminous);
   function fill(faceY,color,m,invert){
    if(!hole){cap(shell,pts,faceY,color,m,invert);return}
    // Two convex, nested polygons are joined by rays through the inner
    // centre, including exact rays to its four corners.
    const [x1,x2,z1,z2]=hole,x=(x1+x2)*.5,z=(z1+z2)*.5,dx=(x2-x1)*.5,dz=(z2-z1)*.5;
    const ring=[];
    edges(pts,(p,q)=>{
     ring.push(p);
     let t=[];
     for(let i of sides)for(let j of sides){
      let ax=dx*i,az=dz*j,den=(q[0]-p[0])*az-(q[1]-p[1])*ax;
      if(abs(den)<1e-7)continue;
      let u=((x-p[0])*az-(z-p[1])*ax)/den;
      if(u>.000001&&u<.999999&&(p[0]+u*(q[0]-p[0])-x)*ax>0)t.push(u)
     }
     for(const u of t.sort((a,b)=>a-b))ring.push([lerp(p[0],q[0],u),lerp(p[1],q[1],u)])
    });
    const inner=p=>{let t=1/max(abs(p[0]-x)/dx,abs(p[1]-z)/dz);return [x+(p[0]-x)*t,z+(p[1]-z)*t]};
    edges(ring,(a,b)=>{
     const set=[inner(a),inner(b),b,a].map(p=>up(p,faceY));
     shell.face(...(invert?set.reverse():set),color,m)
    })
   }
   fill(y,top,mat,false);fill(y-h,ash,wood,true);
   if(hole){
    let [a,c,u,v]=hole;rim(shell,[[a,u],[a,v],[c,v],[c,u]],y,h,stone,rock)
   }
   function part(a,c,u,v){
    if(c-a<.001||v-u<.001)return;
    rect((a+c)*.5,(u+v)*.5,c-a,v-u,y-h,y,roof?'roof':'slab')
   }
   function band(a,c,u,v){
    if(!hole||hole[2]>=v||hole[3]<=u)return part(a,c,u,v);
    part(a,c,u,hole[2]);part(a,c,hole[3],v);
    part(a,hole[0],max(u,hole[2]),min(v,hole[3]));part(hole[1],c,max(u,hole[2]),min(v,hole[3]))
   }
   band(l,r,b+k,f-k);
   for(let j=0;j<12;j++){
    let z=k*(j+.5)/12,i=k-sqrt(k*k-z*z);
    band(l+i,r-i,b+k-(j+1)*k/12,b+k-j*k/12);
    band(l+i,r-i,f-k+j*k/12,f-k+(j+1)*k/12)
   }
   return pts
  }
  function rail(a,b,y,h=1.08,m=shell){
   const length=hypot(a[0]-b[0],a[1]-b[1]);
   if(length<.03)return;
   line(a,b,.056,y-.04,y+h);
   m.face(up(a,y+.035),up(b,y+.035),up(b,y+h-.03),up(a,y+h-.03),0xbad9d7,pane);
   segment(m,a,b,y+h-.012,.061,.046,brass,brushed,.011);
   segment(trim,a,b,y+.062,.078,.091,smoke,brushed,.013);
   for(let i=0,n=Math.ceil(length/1.92);i<n;i++){
    let x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);
    trim.panel(x,y+h*.5,z,.029,h,.029,brass,brushed)
   }
  }
  function fence(ext,y,gap=0){
   const [l,r,b,f,k]=ext,pts=outline(l+.14,r-.14,b+.14,f-.14,k-.14,7);
   edges(pts,(p,q)=>{
    if(p[1]<b+.15&&q[1]<b+.15&&gap>0&&p[0]<-gap&&q[0]>gap){
     rail(p,[-gap,b+.14],y);rail([gap,b+.14],q,y)
    }else rail(p,q,y)
   })
  }
  // A straight stair with a parallel return gallery at every intermediate
  // level. The slab over the gallery always has a real, open stairwell.
  function stairs(y,flight){
   const x=stairX,a=stairHole[2],b=stairHole[3],d=run/stepCount,h=rise/stepCount;
   for(let j=0;j<stepCount;j++){
    let z=a+(j+.5)*d,t=y+(j+1)*h;
    shell.panel(x,t-h*.5,z,2.483,h,d+.001,guest?oak:stone,guest?wood:rock);
    trim.panel(x,t-.026,z-d*.5-.009,2.462,.052,.034,brass,brushed);
    trim.panel(x,t-.068,z-d*.5-.005,2.24,.017,.013,gold,luminous);
    rect(x,z,2.5,d+.001,flight?t-h-.13:y-.02,t,'slab');
    if(!flight&&j>0){
     shell.panel(x,t-h-j*h*.5,z,2.41,j*h,d,ash,wood);
     for(let e of sides)trim.panel(x+e*1.21,t-h-j*h*.5,z,.091,j*h,.07,walnut,wood)
    }
   }
   for(let e of sides){
    let u=x+1.21*e;
    trim.panel(u,y+rise/2+.018,(a+b)/2,.09,.22,hypot(rise,run),smoke,brushed,0,[-Math.atan2(rise,run),0,0]);
    shell.face([u,y,a],[u,y+rise,b],[u,y+rise+1.081,b],[u,y+1.081,a],0xc2dfdf,pane);
    trim.pole([u,y+1.101,a],[u,y+rise+1.101,b],.045,brass,brushed,10);
    for(let j=0;j<=6;j++){
     let z=lerp(a,b,j/6),h0=y+rise*j/6;
     trim.panel(u,h0+.535,z,.043,1.095,.043,brass,brushed);
     if(j<6)rect(u,z+run/12,.088,run/6,h0-.22,h0+rise/6+1.092,'rail')
    }
    rail([u,a],[u,b],y+rise);
   }
   if(flight===levels-2)rail([x-1.21,a],[x+1.21,a],y+rise)
  }
  function column(x,y,z,h,r=.145){
   shell.disc(x,y+h*.5,z,r,h,ash,wood,12);rect(x,z,r*1.87,r*1.87,y,y+h,'post');
   for(let v of [y+.108,y+h-.108])trim.disc(x,v,z,r+.017,.216,brass,brushed,12)
  }
  // A dry joint at sill and jamb. The common dynamic reflection is
  // reserved for exterior glass, never shower screens or pool rails.
  const exterior=bayLite;
  function beam(g,p,q,w,h,c,M=wood){
   const u=q[0]-p[0],v=q[2]-p[2],d=q[1]-p[1];
   g.panel((p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,hypot(u,d,v),h,w,c,M,0,[0,-Math.atan2(v,u),Math.atan2(d,hypot(u,v))])
  }
  const close=furnish(home,s,'门窗与细木作',base+rise*.71,40);
  function frameBay(a,b,y,h,n){
   const L=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,rot=[0,-Math.atan2(dz,dx),0];
   const point=(t,k=0)=>[a[0]+dx*t-k*dz,a[1]+dz*t+k*dx];
   for(let e of sides){
    let [x,z]=point(L*.5,.048*e);
    close.panel(x,y+.074,z,L,.064,.042,brass,brushed,0,rot);
    close.panel(x,y+h-.088,z,L,.036,.053,ash,wood,0,rot)
   }
   for(let j=0;j<n;j++){
    const w=L/n,v=j%2?.023:-.024;
    for(let k of [-1,1]){
     const [x,z]=point(w*(j+.5)+k*(w*.5-.054),v);
     close.panel(x,y+h*.5,z,.036,h-.131,.049,0x849198,brushed,0,rot)
    }
    if(h>2.3&&j%2===0){
     const [x,z]=point(w*j+.089,v);
     close.panel(x,y+1.197,z,.023,.527,.122,brass,brushed,0,rot)
    }
   }
  }
  // Approximate the opposing woven panel, rose or ceramic niches in
  // mirror-local coordinates. No secondary render or camera traversal.
  const lookingGlass=guest?new T.ShaderMaterial({
   uniforms:{painting:{value:variant},oceanDusk:{value:nightMix.value}},
   vertexShader:`
    varying vec3 sampleRoom,fromEye;
    void main(){
     sampleRoom=position;
     vec3 p=(modelMatrix*vec4(position,1.)).xyz;
     fromEye=(p-cameraPosition)*mat3(modelMatrix);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 sampleRoom,fromEye;
    uniform float painting,oceanDusk;
    void main(){
     vec3 v=normalize(fromEye);
     vec3 r=reflect(v,vec3(0.,0.,1.));
     vec3 q=sampleRoom+r*((-2.156-sampleRoom.z)/max(.00001,r.z));

     vec3 c=mix(vec3(.26,.356,.41),vec3(.76,.679,.523),smoothstep(3.24,3.52,q.x));
     c*=.711+.132*smoothstep(2.,5.1,q.y);
     if(q.x>10.64||q.y>5.77)c=vec3(.349,.381,.379);
     if(q.y<2.02)c=vec3(.394,.424,.424);
     if(painting<.5){
       vec2 d=q.xy-vec2(7.72,4.781);
       if(abs(d.x)<1.219&&d.y<.0&&d.y> -1.56+.43*abs(d.x))
         c=mix(vec3(.412,.283,.15),vec3(.751,.591,.369),.5+.5*sin(93.*d.x));
     }else if(painting<1.5){
       vec2 d=q.xy-vec2(7.94,4.072);
       c=mix(c,vec3(.334,.544,.74),.24+.077*sin(q.x*14.8));
       float m=length(d);
       if(m>.741&&m<.846)c=vec3(.894,.813,.629);
       if(m<.69&&m*abs(sin(atan(d.y,d.x)*4.))<.069)c=vec3(.023,.086,.177);
     }else{
       if(q.x>6.01&&q.x<9.381&&q.y<4.81)c*=vec3(1.,.72,.569);
       float u=mod(q.x-6.005,1.117)-.559;
       if(q.x>6.01&&q.x<9.381&&q.y>3.36&&q.y<3.85&&abs(u)<.172)c=vec3(.311,.142,.067);
     }
     float d=painting<.5?min(abs(q.x-4.358),abs(q.x-5.124)):painting<1.5?min(abs(q.x-4.217),abs(q.x-5.586)):abs(q.x-4.726);
     if(d<.283&&abs(q.y-3.545)<.364)c=vec3(.877,.856,.812);
     if(d<.383&&abs(q.y-3.906)<.021)c=vec3(.401,.286,.124);
     float g=pow(max(.0,1.-abs(v.z)),3.);
     c*=.858+.077*smoothstep(.73,.961,cos(3.877*q.x))+.073*sin(q.y*1.46);
     c+=vec3(.274,.213,.156)*exp(-32.*abs(q.y-5.34));
     c=mix(c,vec3(.56,.73,.787),.147+.241*g);
     gl_FragColor=vec4(c*(.88-.283*oceanDusk),1.);
     #include <colorspace_fragment>
    }`
  }):null;
  function studyUV(a,b,c,d,n){
   const j=printP.length/3,v=1-(n*256+2)/768;
   printP.push(...a,...b,...c,...d);
   if(n===3)printUV.push(.003,.995,.497,.995,.497,.606,.003,.606);else printUV.push(.502,v,.998,v,.998,v-.328,.502,v-.328);printI.push(j,j+1,j+2,j,j+2,j+3)
  }
  function picture(x,y,z,w,h,n,a=0){
   const v=(u,q,d)=>[x+u*cos(a)+d*sin(a),y+q,z-u*sin(a)+d*cos(a)];
   room.panel(x,y,z,w+.093,h+.093,.056,variant===1?smoke:walnut,wood,0,[0,a,0]);
   room.panel(...v(0,0,.036),w+.036,h+.036,.021,linen,plain,0,[0,a,0]);
   studyUV(v(-w/2,h/2,.049),v(w/2,h/2,.049),v(w/2,-h/2,.049),v(-w/2,-h/2,.049),n)
  }
  function glazing(a,b,y,h,spacing=2.2,accent=false){
   const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/spacing);
   frameBay(a,b,y,h,n);
   line(a,b,.091,y,y+h,'wall');
   shell.face(up(a,y),up(b,y),up(b,y+h),up(a,y+h),0xbadadf,exterior);
   for(let j=0;j<=n;j++){
    let x=lerp(a[0],b[0],j/n),z=lerp(a[1],b[1],j/n),w=j===0||j===n?.126:.068;
    shell.panel(x,y+h*.5,z,w,h,w,accent?brass:smoke,brushed)
   }
   for(let v of [.055,h-.078,h-.465])segment(shell,a,b,y+v,.107,v>h-.1?.156:.062,smoke,brushed)
  }
  function slats(a,b,y,h,n,t=.094,depth=.189,shade=oak,tilt=.31,solid=true){
   const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   if(solid)line(a,b,depth+.04,y,y+h,'wall');
   for(let j=0;j<n;j++){
    const k=(j+.5)/n,x=lerp(a[0],b[0],k),z=lerp(a[1],b[1],k);
    (j%3?trim:shell).panel(x,y+h*.5,z,t,h,depth,shade,wood,0,[0,yaw+tilt,0])
   }
   for(let v of [.068,h-.068])segment(trim,a,b,y+v,.087,.059,brass,brushed)
  }
  function drape(x,z,y,h,w,turn=0){
   const at=(t,v)=>{
    let u=(t-.5)*w*(1-.29*sin(v*PI))+.052*sin(v*PI),d=.101*sin(t*PI*10+.36*v)+.028*sin(t*PI*28);
    return [x+u*cos(turn)+d*sin(turn),y+.036+(h-.154)*v+.021*cos(t*PI*10)*(1-v),z-u*sin(turn)+d*cos(turn)]
   };
   for(let j=0;j<28;j++)for(let k=0;k<3;k++)trim.face(at(j/28,k/3),at((j+1)/28,k/3),
    at((j+1)/28,(k+1)/3),at(j/28,(k+1)/3),0xfff5db,veil)
  }
  function panelWall(x,y,z,w,h,d,c=stone,m=rock){
   shell.panel(x,y+h/2,z,w,h,d,c,m);rect(x,z,w,d,y,y+h);
   trim.panel(x,y+.058,z,w+.022,.116,d+.022,smoke,brushed)
  }
  function lantern(x,top,z,r=.412,drop=.84){
   let y=top-drop;
   trim.pole([x,top,z],[x,y,z],.012,smoke,brushed,6);
   vessel(trim,x,y,z,[[0,-r*.49],[r*.8,-r*.43],[r,-r*.18],[r,r*.13],[r*.76,r*.46],[r*.12,r*.55],[0,r*.55]],gold,luminous,18);
   for(let j=0;j<16;j++){
    const a=j*PI/8;
    fine.pole([x+cos(a)*r*1.01,y-r*.42,z+sin(a)*r*1.01],[x+cos(a)*r*1.01,y+r*.42,z+sin(a)*r*1.01],.009,walnut,wood,4)
   }
   for(let side of sides)trim.disc(x,y+r*.45*side,z,r*1.05,.038,walnut,wood,24);
   lamp(x,y,z,.5);
   if(drop+r*.5>1.45)rect(x,z,r*1.8,r*1.8,y-.51*r,y+.52*r,'pendant')
  }
  // Narrow entry reveal and deep, partially screened window bays.
  function envelope(y,i){
   const h=rise-.38,upper=i>0,x0=i===2?-9.31:id==='E1'?-10.141:-10.81,x1=upper?(spa?10:i===2?6.842:8.18):10.81,z0=-5.51,z1=upper?5.82:5.91;
   roofKit36?.windowBand(y,i,x0,x1,z1);
   for(let k of sides){
    const x=k<0?x0:x1;
    // Island-facing wet-room wall and headboard return. The rear step
    // remains visible through a high ventilation window, away from passers-by.
    const cut=k<0?(upper?.7281:-.846):upper?-.723:-2.293;
    const reveal=upper?2.137:1.824;
    const dz=cut-z0;
    panelWall(x,y,z0+dz/2,.171,reveal,dz,k===1?ash:stone,k===1?wood:rock);
    glazing([x,z0],[x,cut],y+reveal,h-reveal,1.293);
    glazing([x,cut],[x,z1],y,h);
    shell.panel(x,y+reveal,z0+dz/2,.228,.087,dz,brass,brushed);
    if(upper){
       shell.panel(x,y+.405,(z1+cut)*.5,.121,.81,z1-cut,stone,rock);
       trim.panel(x,y+.82,(z1+cut)*.5,.176,.069,z1-cut,brass,brushed)
    }
    glazing([x,z1],[k*1.84,z1],y,h,2.36);
    if(!upper){
     glazing([x,z0],[k*4.31,z0],y,h,2.15,true);
     panelWall(k*3.03,y,z0,2.6,h,.303,k<0?stone:ash,k<0?rock:wood);
     slats([k*3.32,z0-.226],[k*4.34,z0-.226],y,h,8,.067,.19,walnut,0);
     slats([k*4.62,z0-.26],[x,z0-.26],y,h,guest?30:19,.081,.256,oak,k*.69);
     shell.panel(k*1.71,y+h*.5,z0,.13,h,.45,brass,brushed);
     trim.panel(k*1.858,y+h*.44,z0-.166,.029,h*.784,.067,gold,luminous);
     lamp(k*1.858,y+2.14,z0-.21);
     if(k<0){
      R8.plaque(home,k*2.592,y+1.545,z0-.16,name,label,1.183,PI,{bg:'#373c39',ink:'#fff7dc',rim:'#d6b88c'})
     }
    }else{
       const gap=abs(x)*.51;
       panelWall((x+k*gap)*.5,y,z0,abs(x)-gap,h,.16,stone,rock);
       glazing([k*gap,z0],[0,z0],y,h);
       panelWall(k*gap*.5,y,z0,gap,1.176,.136,ash,wood);
       trim.panel(k*gap*.5,y+1.188,z0,gap,.086,.173,brass,brushed)
    }
    const v=guest?2.4:1.7;
    drape(x-k*.81,z1-.258,y,h,1.04);
    drape(k*2.45,z1-.258,y,h,1.04);
    if(!upper||spa)slats([x+k*.216,z0+.13],[x+k*.216,z0+v+1.83],y,h,22,.079,.216,ash,-k*.635);
    if(guest)slats([x+k*.216,z1-2.1],[x+k*.216,z1-.05],y,h,11,.049,.15,ash,k*.41);
    for(let v of [z1-.28,z0+.28]){
     segment(trim,[x,v],[k*.03,v],y+h-.037,.04,.05,gold,luminous)
    }
    column(k*1.92,y,z1+.086,h,.112)
   }
   for(const x of [-8,-4,0,4,7.46]){
    shell.panel(x,y+h-.075,.12,.184,.15,11.32,oak,wood);
    for(let z of [-3.22,.12,3.4])trim.disc(x,y+h-.154,z,.078,.022,gold,luminous,9)
   }
   if(!upper){
    // A portal with bronze handles outside the 3.3 metre clear opening.
    shell.panel(0,y+h-.31,z0,3.55,.62,.38,ash,wood);
    rect(0,z0,3.55,.38,y+h-.62,y+h,'ceiling');
    shell.panel(0,y+.012,z0,3.39,.024,.32,brass,brushed);
    for(let k of sides){
     trim.pole([k*1.81,y+.59,z0-.305],[k*1.81,y+1.63,z0-.305],.026,brass,brushed,9);
     for(let a of [.7,1.55])trim.pole([k*1.81,y+a,z0-.305],[k*1.81,y+a,z0-.13],.02,brass,brushed,7)
    }
    R8.plaque(home,-6.39,y+1.68,z0+.126,'观景楼梯','STAIRS   /   '+levels+'F',1.11,0,{bg:'#383b34',ink:'#f8edd2',rim:'#d7bc91'})
   }
  }
  // Original folded leaves, with ribs, in a wheel-thrown chamotte planter.
  function plant(x,y,z,r=.47,H=1.44,limit=Infinity){
   rect(x,z,1.79*r,1.79*r,y,y+1.55*r,'pot');
   vessel(room,x,y,z,[[r*.59,0],[r*.79,.077],[r,.32*r],[r,1.32*r],[.936*r,1.47*r],[.788*r,1.47*r],[.79*r,1.25*r]],stone,rock,14);
   room.disc(x,y+r*1.33,z,r*.861,.045,0x453c34,plain,12);
   trim.disc(x,y+r*1.12,z,r*1.009,.023,brass,brushed,14);
   let ground=y+r*1.351;
   for(let j=0;j<19;j++){
    const a=2.4*j+x,k=hash(j*3,7+Math.floor(z*10)),h=H*(.46+.51*k),w=(.16+.25*k)*r;
    const at=(u,v)=>{
     let t=r*(.12+1.68*u*u*(1.24-k*.73)),ll=w*v*sin(u*PI);
     const tip=z+t*sin(a)+ll*cos(a),bend=tip>limit?tip-limit-.16*Math.tanh((tip-limit)/.16):0;
     return [x+t*cos(a)-ll*sin(a),ground+h*(u+.18*sin(PI*u)-.21*u*u*u)-abs(ll)*.445+bend,tip-bend]
    };
    for(let v of sides)for(let i=0;i<4;i++){
     let t=i/4,l=t+.25;
     leaves.face(at(t,0),at(t,v),at(l,v),at(l,0),v>0?[0x487452,0x67835a,0x718653][j%3]:[0x2d5746,0x4c763e,0x466343][j%3],plain)
    }
   }
  }
  // Sessions leave the standing player in a verified free spot. Trips restores
  // the original view and keys on E, the touch exit button, Escape or a warp.
  function use(x,y,z,label,fn,r=1.9,allow=null){
   const act=R8.action(...worldAt(x,y,z),r,label,fn,()=>abs(P.y-y)<1.12&&(!allow||allow(...project(s,P.x,P.z))),.11);
   lodge.actions.push({x,y,z,label,act})
  }
  function rest(x,y,z,title,eye,aim,r=2.1,options={}){
   use(x,y,z,title,()=>{
    const atEye=new V(...worldAt(...eye)),target=new V(...worldAt(...aim)),f=target.clone().sub(atEye);
    const yaw=Math.atan2(f.x,-f.z),pitch=Math.atan2(f.y,hypot(f.x,f.z));
    const buttons=[['KeyE','起身',()=>Trips.leave()]];
    let j=0,focus=0;
    const refresh=()=>Trips.status(typeof options.note==='function'?options.note():options.list?.[j]||name,
      options.help||'拖动环顾四周，按 E 起身。');
    const blind=roofKit36?.control(title,y);
    if(blind)buttons.unshift(['KeyC',blind.label,()=>{blind.press();refresh()}]);
    if(options.list)buttons.unshift(['KeyQ',options.next,()=>{
     j=(j+1)%options.list.length;options.change?.(j);tone(612,.14,.048);refresh()
    }]);
    buttons.unshift(['Space',()=>focus?'看近处':'望海',()=>{focus=1-focus;blind?.look(focus);refresh()}]);
    Trips.begin({kind:'water10',title,buttons,
     enter(){options.change?.(0);refresh()},
     tick(){if(typeof options.note==='function')refresh()},
     lens(t,dt){
      const k=focus?1:0;
      Trips.camera(atEye.x,atEye.y+.012*sin(1.38*this.t),atEye.z,
       yaw+shortAngle(face-yaw)*k+this.pan,lerp(pitch,-.055,k)+this.tilt,options.fov||62)
     },
     free(){blind?.free();options.clear?.()}
    })
   },r,options.allow)
  }
  // Dyed warp, loom and painted silk. A single local atlas per house carries
  // both the flat-weave repeat and its companion landscape / carved frieze.
  const dye=[
    ['#e6dac1','#799492','#486067','#c0a779','#b45337','#c3c7b4'],
    ['#eee8d9','#6e9fbd','#1c476d','#b4c1c4','#d69663','#436881'],
    ['#f2d7b4','#bb775b','#713945','#d7a777','#6c7561','#ecd4ae'],
    ['#e9ce9b','#7c8963','#334b3c','#b69656','#b26334','#87957c'],
    ['#e9ddc8','#79a4a1','#365457','#9aa78b','#c69766','#cee0cd']
  ][variant];
  const ink=dye.map(v=>parseInt(v.slice(1),16));
  const map=R8.canvasTexture(1024,768,(p,W,H)=>{
   function line(pts,c,w=1,fill=false){
    p.beginPath();p.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)p.lineTo(...pts[i]);
    p.lineWidth=w;p.strokeStyle=p.fillStyle=c;fill?p.fill():p.stroke()
   }
   function oval(x,y,rx,ry,c,stroke=0,a=0){
    p.beginPath();p.ellipse(x,y,rx,ry,a,0,TAU);
    p.fillStyle=p.strokeStyle=c;
    if(stroke){p.lineWidth=stroke;p.stroke()}else p.fill()
   }
   p.save();p.beginPath();p.rect(0,0,512,306);p.clip();
   const wash=p.createLinearGradient(0,0,0,300);
   wash.addColorStop(0,dye[5]);wash.addColorStop(1,dye[0]);p.fillStyle=wash;p.fillRect(0,0,W,306);
   if(variant===0||tea){
    oval(348,99,51,51,dye[4]);
    for(let i=0;i<6;i++){
     let path=[[0,320]];
     for(let j=0;j<=128;j++){
      const x=j*4;path.push([x,137+i*27+31*sin(.012*x+i)+11*sin(.027*x+i*4.2)+hash(i,j)*4.2])
     }
     path.push([512,320]);p.globalAlpha=.346+.108*i;line(path,dye[i%2?2:1],1,true)
    }
    p.globalAlpha=1;
    for(let i=0;i<72;i++){
     let x=hash(i,1)*552,y=193+hash(i,8)*110;
     line([[x,y],[x+6+hash(i,2)*88,y]],dye[3],1.3)
    }
    for(let i=0;i<8;i++){
     const x=100+hash(i,63)*140,y=45+hash(i,8)*58;
     line([[x-8,y-2],[x,y+2],[x+6,y-3]],dye[2],1.7)
    }
   }else if(variant===1||spa){
    p.fillStyle=dye[2];p.fillRect(0,0,W,306);
    for(let i=0;i<58;i++){
     let path=[];
     for(let x=-4;x<518;x+=4)path.push([x,29+i*4.57+56*sin(.011*x+i*.039)+20*cos(.023*x+i*.061)]);
     line(path,i%8===0?dye[4]:i%3?dye[1]:dye[3],i%8===0?2.71:1.35)
    }
    for(let r of [68,74,94,98])oval(334,142,r,r,dye[4],1.5)
   }else{
    const motif=[[302,97,69,69,4],[160,163,135,147,1],[188,119,69,78,0],[427,248,118,156,2],[230,315,158,140,3]];
    for(let [x,y,rx,ry,k] of motif)oval(x,y,rx,ry,dye[k]);
    for(let i=0;i<14;i++)oval(306,197,106+i*5,119+i*5,dye[0],1.18);
    for(let i=0;i<9;i++){
     let a=i*.37-.62;
     oval(371+54*sin(a),197-28*cos(a),9,47,dye[4],0,a)
    }
   }
   p.restore();p.fillStyle=dye[0];p.fillRect(0,306,W,462);
   p.save();p.beginPath();p.rect(15,322,482,431);p.clip();
   p.globalAlpha=.724;
   if(variant===0||tea){
    for(let j=0;j<14;j++)for(let i=-1;i<9;i++){
     const x=i*68+(j%2?34:0),y=339+j*34;
     for(let r=5;r<=34;r+=5){
      p.beginPath();p.arc(x,y,r,PI,TAU);p.lineWidth=1.6;p.strokeStyle=r===5||r===30?dye[1]:dye[3];p.stroke()
     }
    }
   }else if(variant===1||spa){
    for(let j=-3;j<=10;j++)for(let i=-3;i<=10;i++){
     const x=12+i*66,y=316+j*66;
     for(let r of [31,24,15,9])line([[x-r,y],[x,y-r],[x+r,y],[x,y+r],[x-r,y]],r===31?dye[2]:dye[1],r===15?3.5:1.8)
    }
    for(let r=34;r<280;r+=6)oval(256,538,r,r,dye[0],2)
   }else{
    for(let j=-1;j<8;j++)for(let i=-1;i<6;i++){
     let x=i*112+(j%2?56:0),y=362+j*62;
     line([[x-54,y],[x,y-61],[x+54,y],[x,y+61]],dye[(j+i+17)%3+1],1,true);
     for(let r of [36,28,19,10])line([[x-r,y],[x,y-r],[x+r,y],[x,y+r],[x-r,y]],dye[0],2)
    }
   }
   p.restore();
   for(let i of [3,5,9,15,19,23,31]){
    p.strokeStyle=dye[i%3===0?3:2];p.lineWidth=i===9||i===23?4:1.7;p.strokeRect(i,306+i,512-2*i,462-2*i)
   }
   // Four non-repeating plates per suite. The left upper tile was the
   // generic frieze. Reuse it for the fourth illustration with no new map.
   function plate(n){
    p.save();
    if(n===3)p.scale(1,306/256);else p.translate(512,256*n);
    p.beginPath();p.rect(0,0,512,256);p.clip();
    function fill(c){p.fillStyle=c;p.fillRect(0,0,512,256);const v=p.createLinearGradient(55,4,452,217);v.addColorStop(0,'rgba(255,244,215,.17)');v.addColorStop(1,'rgba(25,65,98,.27)');p.fillStyle=v;p.fillRect(0,0,512,256)}
    function curve(c,width,x,y,...args){
     p.beginPath();p.moveTo(x,y);
     for(let i=0;i<args.length;i+=6)p.bezierCurveTo(...args.slice(i,i+6));
     if(width){p.lineWidth=width;p.strokeStyle=c;p.stroke()}
     else{p.fillStyle=c;p.fill()}
    }
    function rings(x,y,r,a,c){
     for(let k=1;k<=5;k++)oval(x,y,r*k/5,r*k/5,c,k===5?2:.77);
     for(let k=0;k<16;k++){
      const v=PI*k/8+a,t=PI/16;
      line([[x+r*.26*cos(v-t),y+r*.26*sin(v-t)],[x+r*(k%2?.572:.935)*cos(v),y+r*(k%2?.572:.935)*sin(v)],
        [x+r*.26*cos(v+t),y+r*.26*sin(v+t)],[x,y]],k%2?c:'#a96847',1,true)
     }
    }
    const blue='#143d64',sand='#f7ebd0',coral='#b8624a';
    if(variant===0&&n===2){
     fill('#dae0d4');
     for(let j=0;j<4;j++){
      const h=152+j*28;
      curve(['#9fbeb7','#4a7c82','#d4c7a4','#f6e9c8'][j],0,-1,h,143,h+36,326,h-68,514,h+9,532,300,152,294,-3,277)
     }
     for(let j=0;j<4;j++){
      const x=j*117+48,y=169+22*sin(2*j);
      p.save();p.translate(x,y);p.rotate(.14*j-.199);
      for(let k of [-1,1])line([[k*6,0],[k*9,37],[k*9+11,40]],'#604736',1.52);
      curve('#795e4c',0,-55,-25,-22,-23,4,-44,27,-24,26,10,-24,4,-55,-25);
      curve('#f4e8c8',0,-45,-17,-20,-11,14,-2,23,-44,42,-42,15,31,-45,-17);
      oval(25,-41,12,11,'#846648');oval(29,-44,2.4,2.4,'#101f26');
      line([[35,-43],[72,-36],[35,-39]],'#241e1a',1,true);
      for(let k=0;k<11;k++)line([[-21+k*3,-24],[-34+k*3,-19]],'#cfa891',1);
      p.restore()
     }
    }else if(variant===0){
     fill('#385b65');
     for(let j=0;j<3;j++){
      p.save();p.translate(89+164*j,154-25*j);p.rotate((1-j)*.46);
      for(let i=0;i<33;i++){
       const a=-.998+i*.062,r=115+9*sin(i*2.4);
       line([[0,58],[r*sin(a),54-r*cos(a)],[r*sin(a+.065),54-r*cos(a+.065)]],i%2?'#e8d9bc':'#bc9b73',1,true)
      }
      for(let k=24;k<104;k+=7){p.beginPath();p.arc(0,54,k,-2.48,-.72);p.strokeStyle='#9b794a';p.lineWidth=1;p.stroke()}
      p.restore()
     }
    }else if(variant===1&&n===0){
     const g=p.createLinearGradient(0,0,38,256);g.addColorStop(0,'#b3d5d6');g.addColorStop(1,'#1c5279');fill(g);
     for(let i=0;i<=43;i++)curve('rgba(235,245,246,.35)',1,-6,8*i,173,8*i-96,259,8*i+63,528,8*i-34);
     // A mother and calf beneath the bright surface.
     for(let k of [0,1]){
      p.save();p.translate(k?194:59,k?174:63);p.scale(k?.48:1,k?.48:1);
      curve('#142f4a',0,0,33,46,-45,206,7,278,46,318,69,347,66,371,26,344,93,282,94,210,75,134,58,36,112,0,33);
      curve('#eeedde',0,3,41,47,66,123,30,201,63,153,79,32,104,3,41);
      curve('#1b4767',0,112,51,112,83,173,115,216,102,179,89,164,50,139,35);
      curve('#152e46',0,351,47,354,32,355,1,323,-17,381,0,365,24,415,9,392,27,374,34,370,42);
      oval(64,42,3,2,'#f6d9a2');
      for(let j=0;j<7;j++)curve('#759197',.91,11,46+j*.86,28,65+j*2,45,44+j*3,103,54+j*3);
      p.restore()
     }
    }else if(variant===1&&n===1){
     fill('#d9e8e5');
     for(let k=0;k<17;k++)line([[k*32,0],[k*32,256]],'#95bbbd',.82);
     for(let j=0;j<8;j++)line([[0,31*j],[512,31*j]],'#95bbbd',.82);
     for(let k=10;k>=0;k--){
      let path=[[-3,0]];
      for(let j=-1;j<134;j++)path.push([103+93*sin(j*.061)+22*cos(j*.14)+k*9.113+3*sin(j*.437+k),j*2]);
      path.push([-4,260]);line(path,k?'#638da5':blue,1.29,!k)
     }
     rings(413,91,58,0,'#2c5375');
     p.setLineDash([6,4]);line([[191,81],[324,178],[414,151],[518,227]],coral,2.5);p.setLineDash([]);
     for(let q of [[191,81],[324,178],[414,151]])oval(...q,5,5,coral);
     p.font='600 16px sans-serif';p.fillStyle=blue;p.fillText('N',407,27);
     for(let j=0;j<7;j++)oval(300+j*.58,205,28+j*7,9+4*j,'#7e9c9d',1,-.54)
    }else if(variant===1&&n===2){
     fill('#dae4ec');
     line([[0,219],[140,188],[251,215],[413,165],[512,179],[512,256],[0,256]],blue,1,true);
     for(let i=0;i<9;i++)curve('#89a6bf',2,0,212+8*i,172,150+8*i,417,251+7*i,516,179+7*i);
     line([[211,209],[234,63],[276,63],[293,204]],'#faf8ed',1,true);
     line([[240,63],[279,63],[292,199],[259,200]],'#718aa2',1,true);
     for(let j=0;j<2;j++)line([[230-9*j,95+57*j],[281+7*j,95+57*j],[285+7*j,121+57*j],[225-8*j,121+57*j]],coral,1,true);
     p.fillStyle=blue;p.fillRect(218,53,71,10);p.fillRect(234,26,43,27);
     p.fillStyle='#ffc989';p.fillRect(239,29,29,21);
     line([[229,27],[256,11],[285,27]],blue,1,true);
     for(let k=0;k<4;k++)curve(blue,2,337+25*k,93+17*k,352+25*k,84+17*k,356+25*k,97+17*k,368+25*k,88+17*k)
    }else if(variant===1){
     fill('#153b61');
     for(let k=0;k<4;k++){
      p.save();p.translate(45+k*119,58+54*sin(k*3.168+.52));p.rotate(.317*cos(k));
      for(let j=0;j<12;j++)curve(j%3?'#7cc3ca':sand,1.129,j*7,28,j*4,89,j*10+26,99,j*6-8,143+33*sin(1.4*j));
      curve('#a7d7d6',0,-19,37,-12,-44,88,-64,107,35,61,53,13,36,-19,37);
      for(let j=0;j<12;j++)curve('#41769c',1,j*10-12,33,j*6,8,j*4,4,48,-13);
      p.restore()
     }
    }else if(n===0){
     fill('#ead8bc');p.fillStyle='#bc8c6e';p.fillRect(0,177,512,79);
     curve('#657464',12,264,156,399,103,364,51,437,12);
     for(let j=0;j<8;j++)oval(362+j*9,77-j*8,22,6,'#626644',0,j%2?.49:-1.36);
     for(let k=0;k<3;k++){
      p.save();p.translate([130,276,393][k],[191,201,215][k]);p.scale([.84,1,.53][k],[.68,1,.46][k]);
      oval(-31,8,108,17,'#7e5647');
      for(let a of sides)curve(['#864332','#945a44','#294d57'][k],0,0,7,111,17,103,-64,62*a,-96,a*21,-109,35*a,-168,33*a,-175,0,-175,-1,-175,0,7);
      curve(['#d89a76','#f7e4c9','#36636a'][k],0,-31,-176,-23,-99,-83,-113,-82,-57,-64,8,12,7,26,7,60,-41,37,-116,7,-176);
      oval(0,-175,33,8,'#774332');oval(0,-175,34,9,'#f1c699',2);
      for(let i=0;i<4;i++)line([[-56,-72+i*7],[55,-70+i*7]],'#e9ab71',2);
      p.restore()
     }
    }else if(n===1){
     fill('#ece2cf');
     for(let k=0;k<7;k++){
      p.save();p.translate(37+k*73,251);p.rotate(.36*cos(4.69*k));
      const h=166+51*sin(k+.3);
      curve('#576051',4,0,12,-14,-94,6,-71,0,-h);
      for(let d of sides)curve(d>0?'#767f60':'#38635a',0,0,-37,12*d,-91,79*d,-65,89*d,-146,78*d,-43,24*d,-46,0,-37);
      curve(k%2?'#b15138':'#d18c4d',0,0,-h+49,37,-h+31,39,-h-17,31,-h-41,23,-h-17,-41,-h,-26,-h+18,-17,-h+39,-3,-h+28,0,-h+49);
      curve('#ffe3bb',3,3,-h+29,2,-h,-18,-h+6,-8,-h-9);
      p.restore()
     }
    }else{
     fill('#c77454');
     for(let i=0;i<3;i++){
      p.save();p.translate(100+i*156,142+35*sin(i*2.1));p.rotate(i*.39-.45);
      for(let a of sides){
       curve('#f4dab9',4,0,75,84*a,78,73*a,0,39*a,-14,18*a,-27,25*a,-66,25*a,-85);
       curve('#f4dab9',3,32*a,-15,122*a,-68,78*a,16,61*a,35)
      }
      oval(0,-84,26,9,'#f4dab9',3);
      p.restore()
     }
    }
    p.restore()
   }
   function study(n){
    p.save();p.translate(512,256*n);p.beginPath();p.rect(0,0,512,256);p.clip();
    const dark=['#25485a','#184972','#6c4056','#285043','#255868'][variant];
    const warm=['#e78857','#e9b572','#cb755e','#df9453','#8dbfba'][variant];
    const t=variant*33+n*119,rand=j=>hash(j+937,t);
    const sky=p.createLinearGradient(0,0,0,256);
    sky.addColorStop(0,n===1?'#ecdfc1':n===2?dark:'#b2cbd4');
    sky.addColorStop(.54,n===1?'#f2eddc':n===2?'#9897a9':'#f4dbb7');
    sky.addColorStop(1,n===2?'#e1ada3':'#568895');
    p.fillStyle=sky;p.fillRect(0,0,512,256);
    function leaf(x,y,a,r,width,shade){
     p.save();p.translate(x,y);p.rotate(a);
     p.beginPath();p.moveTo(0,0);p.bezierCurveTo(.31*r,width,r*.69,width*.51,r,0);
     p.bezierCurveTo(r*.76,-width*.76,r*.28,-width,0,0);p.fillStyle=shade;p.fill();
     p.strokeStyle='#f6dfae';p.lineWidth=.71;p.beginPath();p.moveTo(.07*r,0);p.quadraticCurveTo(.39*r,1,r*.897,.04);p.stroke();p.restore()
    }
    if(n===1){
     // Pressed ginger stems, curling leaves and a flower spike.
     for(let j=0;j<7;j++){
      const x=27+j*72+rand(j)*24,H=122+105*rand(j+35),a=.38*(rand(j+31)-.5);
      p.save();p.translate(x,269);p.rotate(a);
      p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(13,-H*.41,-6,-H);p.lineWidth=2.1;p.strokeStyle=dark;p.stroke();
      for(let i=0;i<6;i++){
       const f=i%2?1:-1;
       leaf(3-i,-H*(.114+i*.112),-PI*.5+f*(.621+.472*rand(j*6+i)),52+rand(i+58)*47,19+rand(j+i)*12,i%2?dark:dye[1])
      }
      for(let i=0;i<7;i++)leaf(-5,-H+25-i*7,-PI*.5+(i%2?1:-1)*(.621-i*.071),36-2.4*i,14,i%2?warm:'#c65c41');
      p.restore()
     }
    }else{
     const moon=n===2;
     if(moon)for(let j=0;j<152;j++)oval(rand(j)*512,rand(j+417)*99,j%15?.57:1.32,j%15?.57:1.32,'#f6eacb');
     oval(345-variant*38,65,moon?28:38,moon?28:38,moon?'#fff5c9':warm);
     for(let j=0;j<5;j++){
      let pts=[[-4,263]];
      for(let i=-1;i<130;i++){
       const x=i*4;pts.push([x,115+14*j+17*cos(x*.023+j*1.62+t)+19*sin(.014*x+3*j)+4*rand(i+18*j)])
      }
      pts.push([517,264]);p.globalAlpha=.23+.113*j;line(pts,dark,1,true)
     }
     p.globalAlpha=1;
     for(let j=0;j<108;j++){
      const x=rand(j)*527-13,y=165+rand(j+281)*94;
      line([[x,y],[x+11+rand(j+91)*41,y+.47]],abs(x-343+variant*38)<42?'#fce8b7':dye[1],.34+rand(51+j))
     }
     if(!moon)for(let j=0;j<3;j++){
      const x=93+j*133+18*rand(j+276),y=222-j*17,h=116-27*j;
      line([[x-.3*h,y-7],[x+.41*h,y-8],[x+.27*h,y+1],[x-.18*h,y+1]],dark,1,true);
      line([[x,y-9],[x,y-h]],dark,1.81);
      p.fillStyle='#fff8e3';p.beginPath();p.moveTo(x+2,y-h+2);
      p.quadraticCurveTo(x+.38*h,y-h*.49,x+.28*h,y-17);p.lineTo(x+2,y-13);p.fill();
      line([[x-3,y-.8*h],[x-.234*h,y-17],[x-3,y-20]],j%2?warm:'#ede7d0',1,true)
     }
     for(let j=0;j<9;j++){
      const x=rand(j+61)*213,y=rand(j+294)*61+24;
      p.beginPath();p.moveTo(x-11,y-4);p.quadraticCurveTo(x-4,y-6,x,y+1);p.quadraticCurveTo(x+7,y-7,x+12,y-4);
      p.lineWidth=1.6;p.strokeStyle=moon?'#e8eee4':dark;p.stroke()
     }
    }
    p.restore()
   }
   if(!guest)for(let n=0;n<3;n++)study(n);
   else for(let n=0;n<4;n++){
    if((variant===0&&n<2)||(variant===2&&n===2))study(n);
    else plate(n)
   }
   const im=p.getImageData(0,0,W,H),b=im.data;
   for(let i=0;i<W*H;i++){
    let x=i%W,y=i>>10,c=hash(x,y);
    let d=(y>306?1.04:.65)*((c-.5)*17+((x+y)%3-1)*6+sin(y*2.34)*4);
    for(let j=0;j<3;j++)b[4*i+j]+=d
   }
   p.putImageData(im,0,0)
  },name+' · 织染和壁画');
  if(lookingGlass){
   lookingGlass.uniforms.oceanDusk=nightMix;
   lookingGlass.name='临水浴室 · 镜面折返'
  }
  const pattern=new T.MeshPhongMaterial({map,side:T.DoubleSide,shininess:8,specular:0x181716,emissiveMap:map,emissive:0x66543f});
  const printP=[],printUV=[],printI=[];
  function print(a,b,c,d,art=false){
   let n=printP.length/3,u=art?.994:.594,v=art?.61:.006;
   printP.push(...a,...b,...c,...d);printUV.push(.0035,u,.4965,u,.4965,v,.0035,v);
   printI.push(n,n+1,n+2,n,n+2,n+3)
  }
  function paint(x,y,z,w,h,angle=0){
   const a=[cos(angle),-sin(angle)],d=[sin(angle),cos(angle)];
   const point=(u,v,k=0)=>[x+u*a[0]+k*d[0],y+v,z+u*a[1]+k*d[1]];
   room.panel(x,y,z,w+.083,h+.083,.059,brass,brushed,0,[0,angle,0]);
   room.panel(...point(0,0,.031),w+.031,h+.031,.018,smoke,wood,0,[0,angle,0]);
   print(point(-w/2,h/2,.042),point(w/2,h/2,.042),point(w/2,-h/2,.042),point(-w/2,-h/2,.042),true)
  }
  function spread(x,y,z,w,d){
   print([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2])
  }
  function finishPrinting(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(printP,3));g.setAttribute('uv',new T.Float32BufferAttribute(printUV,2));
   g.setIndex(printI);g.computeVertexNormals();R8.draw(room.parent,g,pattern,'挂画、织锦与真丝饰带',false)
  }
  function rug(x,y,z,w,d){
   curved(room,x,y+.014,z,w,.024,d,.093,ink[3],fabric);
   const n=d/w>3?4:d/w>2?2:1;
   for(let t=0;t<n;t++)spread(x,y+.028,z+(t+.5-n/2)*(d-.106)/n,w-.106,(d-.106)/n);
   for(let e of sides){
    fine.panel(x,y+.027,z+e*(d/2-.017),w-.193,.007,.014,ink[2],fabric);
    for(let i=0,n=Math.ceil(w*18);i<n;i++)fine.face([x-w/2+.075+i*(w-.15)/n,y+.017,z+e*d*.5],
     [x-w/2+.102+i*(w-.15)/n,y+.017,z+e*d*.5],[x-w/2+.105+i*(w-.15)/n,y+.005,z+e*(d*.5+.06)],[x-w/2+.077+i*(w-.15)/n,y+.005,z+e*(d*.5+.06)],ivory,fabric)
   }
  }
  function flowers(x,y,z,size=1,bloom=0xffe4c3){
   let r=.143*size,h=.332*size;
   vessel(room,x,y,z,[[.65*r,0],[r,h*.19],[1.07*r,h*.4],[.48*r,h*.782],[.41*r,h],[.299*r,h],[.265*r,h*.856]],ink[2],brushed,18);
   room.disc(x,y+h-.007,z,r*.444,.014,brass,brushed,14);
   for(let i=0;i<10;i++){
    let a=i*2.4,k=size*(.124+.213*hash(i,7)),u=x+k*cos(a),v=z+k*sin(a),H=y+h+size*(.189+.311*hash(i,3));
    fine.pole([x,y+h,z],[u,H,v],.0036*size,0x466044,plain,4);
    for(let j=1;j<=2;j++){
     let w=.084*size,l=j/3,p=[lerp(x,u,l),lerp(y+h,H,l),lerp(z,v,l)];
     for(let e of sides){
      let t=a+e*1.144;
      leaves.face(p,[p[0]+cos(t)*w,p[1]+.07*size,p[2]+sin(t)*w],[p[0]+cos(t+.5)*w*2,p[1]+size*.11,p[2]+sin(t+.5)*w*2],
       [p[0]+cos(t+1)*w,p[1]+.069*size,p[2]+sin(t+1)*w],j===2?0x789657:0x486543,plain)
     }
    }
    if(i>6)continue;
    for(let j=0;j<6;j++){
     let s=TAU*j/6,r=.059*size;
     leaves.face([u,H,v],[u+r*cos(s-.616),H+.023*size,v+r*sin(s-.616)],
      [u+r*1.32*cos(s),H+.049*size,v+r*1.32*sin(s)],[u+r*cos(s+.616),H+.024*size,v+r*sin(s+.616)],j%2?bloom:linen,plain)
    }
    fine.disc(u,H+.012*size,v,.014*size,.014*size,0xe9b052,plain,6)
   }
  }
  function stool(x,y,z,r=.32){
   let h=.423;
   rect(x,z,r*1.777,r*1.777,y,y+h,'seat');
   vessel(room,x,y,z,[[.72*r,0],[.79*r,.03],[.98*r,.203],[.95*r,.324],[.88*r,.376],[0,.376]],ash,wood,18);
   for(let j=0;j<30;j++){
    let a=j*TAU/30;
    for(let e of sides){
     let p=(u,k)=>[x+k*r*cos(u),y+(k===.78?.041:.324),z+k*r*sin(u)];
     fine.face(p(a,.78),p(a+.064,.78),p(a+e*.54+.064,.984),p(a+e*.54,.984),e===1?ink[3]:0x86674e,fabric)
    }
   }
   vessel(room,x,y,z,[[.9*r,.354],[1.02*r,.398],[.994*r,.45],[.81*r,.478],[0,.488]],ink[1],fabric,24);
   fine.hoop(x,y+.425,z,r*1.008,.009,ivory,fabric,'y',19)
  }
  function candle(x,y,z,r=.071){
   room.disc(x,y+r*.79,z,r,r*1.58,brass,brushed,12);
   room.disc(x,y+.82*r,z,r+.002,r*1.23,0xffdfac,plain,14);
   fine.bulb(x,y+1.77*r,z,.013,.028,.012,gold,luminous)
  }
  function silkShade(x,top,z,drop,r,type=0){
   const y=top-drop;
   trim.pole([x,top,z],[x,y,z],.009,brass,brushed,5);
   trim.disc(x,top-.031,z,.071,.062,brass,brushed,9);
   const along=t=>type?r*(.389+.626*sin(t*PI)):r*(.171+.842*pow(sin(t*PI),.61)),
    H=r*(type?1.928:1.376),a=y-H*.5;
   vessel(room,x,a,z,Array.from({length:13},(_,i)=>[along(i/12),H*i/12]),0xffe8b9,luminous,23);
   for(let i=0;i<=12;i++){
    const R=along(i/12)+.011;
    vessel(fine,x,a+i*H/12,z,[[R,-.008],[R,.008]],i%6?0xc19468:0x795f48,wood,20)
   }
   for(let e of sides)room.disc(x,y+H*.5*e,z,along(0)+.025,.041,walnut,wood,13)
  }
  function flute(x,y,z,w,h,c=ash,n=32){
   for(let j=0;j<n;j++)room.panel(x+(j+.5-n/2)*w/n,y+h*.5,z,w/n*.56,h,.048,c,wood)
  }
  function cove(x,y,z,w,h,c=brass){
   for(let i of sides){
    room.panel(x+i*w*.5,y,z,.043,h,.047,c,brushed);
    room.panel(x,y+i*h*.5,z,w,.043,.047,c,brushed);
    room.panel(x,y+i*(h*.5-.055),z,w-.08,.014,.053,gold,luminous)
   }
  }
  function cabinet(y,h){
   // The short return faces the pier. It shelters the wet-room door behind
   // it, preserving the straight route from the entrance to the sea.
   if(variant===0){
    panelWall(2.242,y,-1.895,2.133,h,.148,0xd7c9ac,rock);
    picture(2.269,y+2.023,-1.989,1.674,1.304,1,PI);
    cove(2.265,y+2.039,-2.012,1.923,1.62);
    for(let k of sides)room.panel(2.259+k*.982,y+h/2,-2.016,.094,h,.143,walnut,wood);
    curved(room,2.245,y+.824,-2.101,2.122,.114,.433,.105,ash,wood);
    rect(2.245,-2.101,2.122,.433,y,y+.92,'seat');
    flowers(1.639,y+.883,-2.095,1.009,0xecad7f);
    candle(2.77,y+.889,-2.097,.086);candle(2.547,y+.889,-2.098,.057);
    flute(2.238,y+.054,-1.985,1.942,.663,oak,28);
    for(let j=0;j<7;j++)room.panel(3.203,y+h/2,-1.47+.46*j,.071,h,.434,0xece5d0,fabric);
    for(let j=0;j<11;j++)room.panel(3.127,y+.143+j*.356,-.108,.083,.027,3.404,walnut,wood);
    for(let j=0;j<10;j++)room.panel(3.115,y+h*.5,-1.813+.381*j,.086,h,.039,walnut,wood);
    // Drawn-back silk and a bent brass curtain rail.
    for(let e of sides){
     let p=(u,v)=>[e*(1.236+1.56*u+.343*sin(v*PI)),y+.063+v*(h-.164),4.998+.31*cos(u*PI)+.105*sin(u*44+.51*v)];
     for(let j=0;j<37;j++)for(let k=0;k<5;k++)
      trim.face(p(j/37,k/5),p((j+1)/37,k/5),p((j+1)/37,(k+1)/5),p(j/37,(k+1)/5),linen,veil);
     trim.pipe([[e*1.09,y+h-.062,5.3],[e*2,y+h-.062,4.984],[e*2.93,y+h-.062,4.691]],.029,brass,brushed,7,12);
     rect(e*2.151,4.993,1.703,.214,y,y+h);
     plant(e*2.939,y,4.293,.381,1.344)
    }
   }else if(variant===1){
    // Blackened brass, sea glass and a back-lit abstract wave.
    for(let j=0;j<4;j++){
     room.panel(3.196,y+1.893,-1.466+.881*j,.123,3.748,.858,j%2?0x527672:0x425b5b,rock);
     trim.panel(3.127,y+1.898,-1.901+.881*j,.041,3.712,.029,brass,brushed)
    }
    for(let a of [.138,.165,2.926,3.561])room.panel(3.112,y+a,-.121,.042,.022,3.601,a>.3?gold:brass,a>.3?luminous:brushed);
    picture(3.093,y+1.766,.013,2.936,1.552,2,-PI/2);
    const x=2.186,z=-1.486;
    rect(x,z,1.884,.948,y,y+2.542,'seat');
    curved(room,x,y+.373,z,1.842,.677,.849,.321,0xf6ebd8,rock,9);
    curved(room,x,y+.081,z,1.868,.035,.857,.324,brass,brushed);
    curved(room,x,y+.721,z,1.908,.069,.927,.336,ink[2],rock);
    const curl=(t,u)=>{
     const a=t*TAU*1.13-1.2,r=.283+.164*sin(PI*t);
     return [x+r*cos(a)+u*.241*sin(a),y+.756+1.711*t+.09*u*sin(t*PI),z+r*.614*sin(a)-u*.132*cos(a)]
    };
    for(let j=0;j<54;j++){
     const a=j/54,v=(j+1)/54;
     for(let q of sides){
      room.face(curl(a,0),curl(a,q),curl(v,q),curl(v,0),q>0?0x6494ad:0x8bc2c4,q>0?pane:brushed);
      beam(close,curl(a,q),curl(v,q),.016,.013,brass,brushed)
     }
    }
    room.pole([x,y+.724,z],[x,y+2.381,z],.024,brass,brushed,9);
    for(let t of [.049,.91])beam(close,[x,y+.756+1.711*t,z],curl(t,0),.023,.023,brass,brushed);
    flowers(1.412,y+.762,z-.164,.808);
    silkShade(1.493,y+h,z,1.173,.211,1);
    silkShade(1.939,y+h,z,.749,.152,1);
    for(let e of sides){
     for(let j=0;j<6;j++)room.panel(e*(2.889+j*.194),y+1.916,5.439,.044,3.761,.154,brass,brushed,0,[0,e*.351,0]);
     plant(e*3.613,y,4.866,.457,1.824)
    }
   }else{
    // Curved cocktail island with a glazed front, hand-thrown pitchers and
    // two woven seats on the lounge side.
    const x=2.13,z=-1.022;
    rect(x,z,2.062,1.523,y,y+1.105,'seat');
    curved(room,x,y+.543,z,1.917,.992,1.326,.443,ink[2],wood);
    curved(room,x,y+1.058,z,2.138,.125,1.548,.518,ivory,rock,9);
    for(let v of [.103,.926])curved(room,x,y+v,z,1.963,.036,1.356,.461,brass,brushed);
    flute(x,y+.123,-1.692,1.13,.791,0xd19d79,22);
    for(let j=0;j<8;j++)room.panel(1.163,y+.541,z-.228+j*.064,.044,.808,.038,ink[1],wood);
    for(let k of sides){
     for(let j=0;j<14;j++){
      const a=j*PI/26;
      room.panel(x+k*(.515+.447*cos(a)),y+.54,z-.222-.451*sin(a),.032,.792,.061,ink[1],wood,0,[0,k*a,0])
     }
    }
    flowers(1.526,y+1.122,-1.332,1.191,0xf79268);
    for(let j=0;j<3;j++){
     const u=2.02+j*.297;
     vessel(room,u,y+1.122,-1.211,[[.067,0],[.093,.029],[.124,.184],[.049,.276],[.057,.37],[.043,.378],[.034,.273]],j===1?ink[1]:ivory,plain,18);
     fine.hoop(u,y+1.42,-1.211,.051,.006,brass,brushed,'y',16)
    }
    stool(1.449,y,.479,.325);stool(2.445,y,.48,.325);
    for(let i=0;i<3;i++)silkShade(1.46+i*.568,y+h,-1.18,1.047+(i%2)*.37,.249,i%2);
    room.panel(3.184,y+h/2,-.136,.088,h,3.451,0xcd9477,rock);
    for(let j=0;j<3;j++){
     let v=y+1.179+j*.689;
     room.panel(2.947,v,-.035,.462,.082,2.882,walnut,wood);
     room.panel(2.763,v-.042,-.036,.034,.021,2.756,gold,luminous);
     for(let i=0;i<6;i++)bottle(2.937,v+.041,-1.134+i*.413,.109+(i%3)*.02,[ink[2],brass,ink[4]][i%3])
    }
    for(let e of sides)plant(3.051*e,y,4.755,.488,2.233)
   }
  }
  function sitting(y,h){
   rug(-2.72,y,.081,3.796,4.539);
   if(!variant){
    for(let k of sides){
     const x=-2.59+k*.781;
     rect(x,-1.182,1.327,.961,y,y+.55,'seat');
     curved(room,x,y+.109,-1.182,1.34,.137,.985,.241,walnut,wood);
     room.panel(x,y+.253,-1.155,1.291,.212,.936,ink[5],fabric,.101);
     room.panel(x,y+.476,-1.519,1.292,.459,.155,ink[2],fabric,.076,[-.232,0,0]);
     room.panel(x,y+.464,-1.323,.836,.39,.21,ink[1],fabric,.096,[-.345,k*.174,0])
    }
    table(-2.573,y,.184,2.718,1.074,.306,wood);
    teaSet(-2.537,y+.307,.204);flowers(-3.624,y+.308,.156,.656);
    for(let i=0;i<3;i++)silkShade(-2.532+i*.673,y+h,.326-.322*i,1.231-i*.218,.298-i*.041);
    stool(-1.38,y,1.392);
   }else if(variant===1){
    // Low cocktail sofa with exposed leather straps on the entrance side.
    sofa(-2.636,y,-1.061,3.541);
    for(let j=-8;j<=8;j++){
     room.panel(-2.636+j*.186,y+.628,-1.597,.094,.663,.039,0x906347,wood,0,[-.071,0,0]);
     fine.panel(-2.636+j*.186,y+.882,-1.627,.058,.044,.019,brass,brushed)
    }
    room.panel(-2.636,y+.362,-1.624,3.304,.063,.052,brass,brushed);
    table(-2.456,y,.447,2.308,1.207,.476);
    teaSet(-2.598,y+.476,.486);flowers(-1.674,y+.479,.591,.68);
    stool(-1.508,y,1.757,.351);stool(-3.826,y,1.438,.362);
    for(let j=0;j<3;j++){
     let r=.474+j*.218;
     trim.hoop(-2.711,y+2.416+j*.251,.177,r,.031,brass,brushed,'y',36);
     trim.hoop(-2.711,y+2.398+j*.251,.177,r-.018,.018,gold,luminous,'y',36);
     for(let i=0;i<3;i++){
      let u=-2.711+r*cos(i*TAU/3+j),v=.177+r*sin(i*TAU/3+j);
      trim.pole([u,y+2.416+j*.251,v],[u,y+h,v],.007,smoke,brushed,4)
     }
    }
   }else{
    const x=-3.616;
    rect(x,-.141,1.182,3.55,y,y+.966,'seat');
    curved(room,x,y+.171,-.141,1.143,.23,3.602,.328,walnut,wood);
    room.panel(x-.481,y+.626,-.141,.246,.72,3.521,ink[1],fabric,.122);
    for(let j=0;j<3;j++){
     let z=-1.302+j*1.152;
     room.panel(x,y+.403,z,1.151,.321,1.141,0xe5bb97,fabric,.157);
     room.panel(x-.282,y+.72,z,.349,.571,1.125,ink[1],fabric,.172,[0,0,.213]);
     room.panel(x-.067,y+.756,z,.249,.522,.566,j%2?ink[4]:ink[0],fabric,.121,[-.191,0,.324])
    }
    table(-2.021,y,-.397,1.884,1.224,.514,wood);
    teaSet(-1.997,y+.517,-.449);
    stool(-2.713,y,1.127,.36);stool(-1.614,y,1.195,.362);
    plant(-1.096,y,-1.662,.376,1.387);
    silkShade(-3.322,y+h,-1.13,1.324,.457);
    silkShade(-3.329,y+h,.438,1.008,.363)
   }
   const pos=variant===2?[-3.522,y+1.234,-.911]:[-2.612,y+(variant?1.283:1.057),-1.017];
   rest(-2.646,y,-1.189,'在客厅小坐',pos,[variant===2?-1.77:-2.566,y+.619,.574],2.07,{allow:(u,v)=>u>-4.85})
  }
  function sofa(x,y,z,w,back=-1){
   const d=.99;
   rect(x,z,w,d,y,y+.845,'seat');
   curved(room,x,y+.172,z,w-.18,.203,d-.13,.19,walnut,wood);
   curved(room,x,y+.292,z,w,.114,d,.206,ash,wood);
   room.panel(x,y+.452,z,w-.092,.246,.97,linen,fabric,.11);
   room.panel(x,y+.702,z+back*.388,w,.583,.247,ivory,fabric,.117,[back*.14,0,0]);
   for(let e of sides){
    room.panel(x+e*(w*.5-.107),y+.5,z,.224,.383,.91,ivory,fabric,.102);
    room.panel(x+e*(w*.5-.524),y+.789,z+back*.115,.561,.539,.234,hue,fabric,.116,[back*.228,.151*e,e*.116]);
    room.panel(x+e*(w*.5-.965),y+.718,z+back*.07,.502,.384,.218,0xd9ba88,fabric,.105,[back*.307,-e*.18,.09])
   }
   fine.panel(x,y+.469,z-back*.486,w-.37,.018,.009,ash,fabric)
  }
  function table(x,y,z,w,d,h,mat=rock){
   rect(x,z,w,d,y,y+h,'seat');
   curved(room,x,y+h-.063,z,w,.126,d,min(.3,d*.46),mat===rock?ivory:oak,mat,8);
   curved(room,x,y+h-.142,z,w-.17,.045,d-.17,min(.226,d*.34),brass,brushed);
   for(let k of sides){
    let xx=x+k*w*.27;
    curved(room,xx,y+(h-.15)*.5,z,w*.143,h-.15,d*.68,.124,walnut,wood);
    curved(room,xx,y+.042,z,w*.15,.084,d*.7,.13,brass,brushed)
   }
  }
  function bottle(x,y,z,r,c){
   vessel(fine,x,y,z,[[0,0],[.89*r,0],[r,.23*r],[r,r*1.98],[r*.58,r*2.27],[r*.51,r*2.57]],c,brushed,14);
   fine.disc(x,y+r*2.7,z,r*.56,r*.42,brass,brushed,14);
   fine.disc(x,y+r*1.225,z,r*1.012,r*.872,ivory,plain,18);
   for(let e of sides)fine.disc(x,y+r*(1.225+e*.346),z,r*1.021,r*.041,brass,brushed,18);
   fine.panel(x,y+r*1.226,z+r*1.017,.333*r,.333*r,.003,brass,brushed,0,[0,0,.785]);
  }
  function towels(x,y,z){
   for(let j=0;j<3;j++){
    let xx=x+(j===2?0:j*.202-.101),v=y+(j===2?.277:.104);
    fine.pole([xx,v,z-.204],[xx,v,z+.204],.098,linen,fabric,12);
    fine.pole([xx,v,z-.072],[xx,v,z+.072],.101,hue,fabric,12);
    for(let side of sides)for(let r of [.031,.065]){
     const ring=profile('pile/'+r,()=>new T.TorusGeometry(r,.004,4,13));
     fine.primitive(ring,xx,v,z+side*.205,1,1,1,0xd0c2a9,fabric)
    }
   }
  }
  function teaSet(x,y,z,live=false){
   if(!live){servings.push([x,y,z]);return}
   return porcelain(fine,x,y,z,true)
  }
  function porcelain(fine,x,y,z,live){
   curved(fine,x,y+.026,z,1.1,.05,.593,.1,walnut,wood);
   curved(fine,x,y+.054,z,1.04,.012,.54,.09,0x655246,wood);
   for(let i=-11;i<=11;i++)fine.panel(x+i*.041,y+.066,z,.031,.013,.47,ash,wood);
   const h=y+.074,c=tea?0xb4d2bf:ivory;
   const fluted=(x,z,h,r,n,H)=>{
    for(let j=0;j<n;j++){
     let a=j*TAU/n;
     fine.panel(x+sin(a)*r,h,z+cos(a)*r,r*.059,H,.0034,brass,brushed,0,[0,a,.236])
    }
   };
   const xx=x-.203,zz=z+.026;
   vessel(fine,xx,h,zz,[[0,0],[.092,0],[.124,.018],[.146,.087],[.139,.123],[.076,.181],[.072,.191],[0,.193]],c,plain,24);
   vessel(fine,xx,h,zz,[[0,.187],[.082,.187],[.085,.193],[.07,.203],[.021,.214],[.014,.222],[.021,.237],[0,.247]],ivory,plain,20);
   fine.hoop(xx,h+.194,zz,.086,.004,brass,brushed,'y',26);
   if(live){
    fine.hoop(xx,h+.083,zz,.147,.004,brass,brushed,'y',29);
    fine.hoop(xx,h+.041,zz,.134,.003,brass,brushed,'y',29);
    fluted(xx,zz,h+.064,.141,28,.032)
   }
   fine.pipe([[xx-.107,h+.114,zz],[xx-.206,h+.145,zz],[xx-.214,h+.042,zz],[xx-.119,h+.054,zz]],.016,c,plain,7,10);
   fine.pipe([[xx+.111,h+.078,zz],[xx+.159,h+.095,zz],[xx+.196,h+.168,zz],[xx+.213,h+.184,zz]],.022,c,plain,9,9);
   fine.disc(xx+.212,h+.186,zz,.019,.004,smoke,plain,12);
   let infusion=null;
   for(let i of sides){
    const u=x+.159+i*.075,v=z+i*.139;
    fine.disc(u,h+.009,v,.097,.016,0xfef2dc,plain,17);
    fine.hoop(u,h+.018,v,.089,.004,brass,brushed,'y',18);
    vessel(fine,u,h+.018,v,[[.032,0],[.033,.012],[.059,.038],[.066,.083],[.062,.084],[.054,.045],[.03,.023],[0,.023]],c,plain,22);
    fine.hoop(u,h+.10,v,.064,.003,brass,brushed,'y',22);
    if(live)fluted(u,v,h+.08,.063,18,.021);
    if(live&&i<0){
     infusion=new T.Mesh(new T.CylinderGeometry(.059,.055,.032,24),new T.MeshPhongMaterial({color:0x794518,shininess:86}));
     steam(worldAt(u,h+.09,v),.921);infusion.name='注茶';home.add(infusion);infusion.position.set(u,h+.069,v);visibility(infusion,...worldAt(u,h,v),31)
    }else fine.disc(u,h+.082,v,.059,.005,0xbb762d,brushed,20)
   }
   for(let k of sides){
    let u=x+.39,v=z+k*.121;
    fine.disc(u,h+.01,v,.091,.018,linen,plain,15);
    for(let j=0;j<(live?8:5);j++){
     let a=j*TAU/(live?8:5);
     fine.bulb(u+.036*cos(a),h+.049,v+.036*sin(a),.027,.029,.027,k<0?0xf7ceb6:0xc8d29c,fabric)
    }
    fine.disc(u,h+.075,v,.021,.014,0xf4c279,plain,10)
   }
   return infusion
  }
  function teaTable(x,y,z,live=false){
   if(tea&&y>5)rug(x,y,z-.071,6.323,4.568);else rug(x,y,z-.358,5.44,3.731);
   table(x,y,z,4.46,1.11,.723,wood);
   if(variant===2&&y>9)studioBench45(x,y,z-1.35);
   else if(roofKit36&&tea&&y>5){
    rect(x,z-1.35,3.82,.99,y,y+.845,'seat');
    roofKit36.batch('Q',[-1.267,0,1.267].map(u=>[x+u,y,z-1.35]))
   }else sofa(x,y,z-1.35,3.82);
   let brew=teaSet(x,y+.723,z-.153,live);
   for(let i of sides){
    fine.panel(x+i*1.43,y+.732,z,.956,.011,.741,0xe3d6bd,fabric);
    teaSet(x+i*1.43,y+.739,z);
    lantern(x+i*1.195,y+rise-.389,z,.318,1.18);
    if(tea&&y>5){
     const u=x+i*1.195,a=Math.atan2((z-.27)/6.554,(u-.628)/11.382),r=hypot((z-.27)/6.554,(u-.628)/11.382);
     let roof=y+3.866+1.72*(1-r)**2+.398*r*r*cos(4*a);
     trim.pole([u,y+rise-.4,z],[u,roof+.018,z],.012,smoke,brushed,6)
    }
   }
   if(live)rest(x,y,z-1.35,'入席品茶',[x+.036,y+1.278,z-1.014],[x,y+.797,z-.061],2.16,{
    next:'换茶',list:['桂花乌龙 · 配莲蓉酥','白桃煎茶 · 配桃花饼','蜜香红茶 · 配桂花糕'],
    change:j=>brew.material.color.set([0x794518,0x626c29,0x482016][j]),
    clear:()=>brew.material.color.set(0x794518),help:'按 Q 换一盏茶，空格望海。',fov:53
   })
  }
  function bedWall(x,y,z){
   const wall=z-1.712;
   if(variant===0){
    // Woven canopy held clear of the walk around the foot of the bed.
    for(let e of sides){
     for(let v of [-1.264,1.38]){
      let u=x+e*1.543;
      room.pole([u,y+.14,z+v],[u,y+2.884,z+v],.036,brass,brushed,8);
      rect(u,z+v,.082,.082,y,y+2.884,'post')
     }
     room.panel(x+e*1.542,y+2.881,z+.056,.081,.071,2.751,walnut,wood);
     room.panel(x,y+2.891,z+.06+e*1.342,3.218,.097,.091,oak,wood);
     const p=(u,v)=>[x+e*(1.538+.072*cos(41*u)+.04*sin(v*PI)),y+.145+v*2.689,z+1.451-u*(1.187-.821*sin(PI*v))];
     for(let j=0;j<29;j++)for(let k=0;k<5;k++)trim.face(p(j/29,k/5),p((j+1)/29,k/5),p((j+1)/29,(k+1)/5),p(j/29,(k+1)/5),0xf6f3e5,veil);
     room.panel(x+e*1.546,y+1.438,z+1.269,.229,.122,.441,ink[1],fabric,.042);
     room.panel(x+e*1.269,y+.931,z-1.363,2.417,1.298,.168,0xe3d8c1,fabric,.081);
     for(let j=0;j<11;j++)room.panel(x+e*(.118+j*.214),y+.871,z-1.269,.029,1.224,.042,ash,wood);
     for(let h of [.334,.949,1.494])room.panel(x+e*1.24,y+h,z-1.245,2.43,.04,.065,walnut,wood)
    }
    picture(x,y+2.312,wall,3.244,1.21,0);
    for(let j=0;j<6;j++)room.panel(x-3.659+j*.158,y+1.841,wall-.018,.065,3.614,.061,ash,wood);
    cove(x,y+2.312,wall,3.47,1.442);
    for(let e of sides)flute(x+2.135*e,y+1.635,wall-.029,.742,1.812,oak,13)
   }else if(variant===1){
    for(let j=-8;j<=8;j++)room.panel(x+j*.258,y+.924,z-1.38,.247,1.353,.124,j%2?0xd8ccb5:0xe9d9c2,fabric,.047);
    picture(x,y+2.476,wall+.04,4.479,1.613,1);
    cove(x,y+2.476,wall+.045,4.697,1.823);
    for(let e of sides){
     room.panel(x+e*2.517,y+1.841,z-1.595,.039,3.64,.058,brass,brushed);
     room.panel(x+e*2.469,y+1.841,z-1.595,.039,3.64,.058,gold,luminous)
    }
   }else{
    for(let e of sides){
     room.panel(x+e*1.127,y+1.141,z-1.356,2.216,1.038,.156,ink[1],fabric,.074);
     room.panel(x+e*.741,y+1.297,z-1.226,1.464,.698,.183,0xe3ba98,fabric,.086)
    }
    // Fan-shaped terracotta sunburst; individual inlaid staves.
    const p=(a,r,d=0)=>[x+cos(a)*r,y+1.61+sin(a)*r,wall+.09+d];
    for(let j=0;j<39;j++){
     const a=PI*j/39,b=PI*(j+1)/39,r=1.644;
     room.face(p(a,.039),p(a,r),p(b,r),p(b,.039),j%2?ink[1]:0xbb7558,rock);
     room.face(p(a,.072,.012),p(a,r,.012),p(a+.009,r,.012),p(a+.009,.072,.012),brass,brushed)
    }
    for(let r of [.489,.523,1.648,1.716])trim.pipe(Array.from({length:24},(_,j)=>p(j*PI/23,r,.015)),.016,r>1.69?gold:brass,r>1.69?luminous:brushed,5,31);
    for(let k of sides)flute(x+2.07*k,y+1.676,wall-.031,.645,1.566,walnut,13)
   }
   if(y===base){
    for(let e of sides){
     trim.panel(3.429,y+1.81,-.118+e*1.547,.028,3.512,.038,brass,brushed);
     trim.panel(3.427,y+1.826+e*1.528,-.118,.036,.04,3.126,brass,brushed)
    }
    if(variant!==2)picture(3.459,y+1.931,-.081,2.54,1.337,variant===0?2:3,PI/2);
    else{
      for(let l of [0,1]){
       let h=y+1.302+l*.621;
       close.panel(3.623,h,-.067,.397,.041,2.512,walnut,wood);
       close.panel(3.777,h-.027,-.067,.034,.017,2.409,gold,luminous);
       for(let j=-2;j<=2;j++){
        const r=.113+.048*cos(l*3+j*2);
        vessel(close,3.614,h+.021,-.069+j*.466,[[.061,0],[r,.097],[r*.821,.194],[.067,.26],[.077,.322],[.054,.323],[.048,.281]],ink[(j+3+l)%6],rock,12)
       }
      }
      rect(3.617,-.067,.411,2.522,y+1.262,y+2.299,'cabinet')
    }
   }
  }
  function bedding(x,y,z){
   if(variant===0){
    spread(x,y+.872,z+.832,2.766,.569);
    for(let e of sides)room.panel(x+.483*e,y+1.03,z-.473,.685,.357,.185,ink[2],fabric,.088,[-.129,0,0]);
   }else if(variant===1){
    for(let j=0;j<7;j++)room.panel(x+(j-3)*.381,y+.869,z+.841,.012,.009,.581,brass,fabric);
    for(let k of sides){
     let u=x+.622*k;
     fine.panel(u,y+1.094,z-.509,.461,.023,.028,ink[3],fabric);
     for(let v of [-.204,.204])fine.panel(u+v,y+.969,z-.258,.014,.191,.039,ink[3],fabric,0,[-.619,0,0])
    }
   }else{
    for(let i=0;i<16;i++){
     let u=x-.659+i*.119;
     room.panel(u,y+.899,z+.861,.147,.059,.887,i%2?0xe3ac8c:0xcf9376,fabric,.027);
     fine.panel(u,y+.931,z+.604,.124,.011,.036,ink[2],fabric)
    }
    for(let e of sides){
     for(let j=0;j<7;j++)fine.panel(x+e*.542+j*.039,y+.932,z-.231,.024,.267,.029,ink[3],fabric,0,[-.347,0,0])
    }
   }
  }
  function stillWater(x,y,z,width=1.134,depth=.629,shape=1){
   const geo=new T.CircleGeometry(1,52);
   if(shape!==1){
    const p=geo.attributes.position;
    for(let k=1;k<p.count;k++){
     const f=v=>Math.sign(v)*pow(abs(v),shape);
     p.setXY(k,f(p.getX(k)),f(p.getY(k)))
    }
    geo.computeBoundingSphere()
   }
   const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clockW:waveTime,duskW:nightMix},
    vertexShader:`varying vec2 xyW;
     void main(){xyW=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xyW;uniform float clockW,duskW;
     void main(){
      vec2 v=xyW*vec2(2.,1.);
      float k=.72*clockW;
      float r=length(xyW);
      float wobble=sin(11.*v.x+k)*cos(v.y*17.-k)+.44*sin(27.*v.y+v.x*7.+k*.7);
      float glint=.032*wobble+.008*sin(41.*v.x-k);
      vec3 col=mix(vec3(.054,.278,.288),vec3(.39,.713,.599),smoothstep(.38,1.,r));
      col+=.18*exp(-18.*abs(sin((v.x+v.y*.66+glint)*5.3+k*.33)))*vec3(.688,1.,.985);
      col+=.093*exp(-3.*abs(sin((v.y+glint)*8.-k*.6)));
      float stripe=smoothstep(.64,.994,cos(7.7*v.x+3.*glint))*smoothstep(-.9,1.,v.y+glint);
      col+=vec3(.172,.228,.238)*stripe;
      col+=.22*smoothstep(.978,1.,r);
      gl_FragColor=vec4(mix(col,col*vec3(.657,.509,.423),duskW),1.);
      #include <colorspace_fragment>
     }`});
   // Reuse the program for each tapered stone tub. Surface stays below the lip.
   const o=R8.draw(room.parent,geo,m,'微澜 · 汤面',false);
   o.position.set(x,y+.615,z);o.rotation.x=-PI/2;o.scale.set(width,depth,1);
   for(let j=0;j<(variant===1?0:variant===2?1:3);j++){
    const u=x+.1+.316*cos(j*2.92+.72),v=z+.256*sin(j*2.92+.72);
    for(let i=0;i<7;i++){
     const a=i*TAU/7;
     fine.bulb(u+cos(a)*.046,y+.624,v+sin(a)*.046,.044,.011,.024,0xffe8cc,plain,[0,-a,0])
    }
    fine.disc(u,y+.632,v,.023,.011,0xffbb54,plain,8)
   }
  }
  // The bath and the passage retain the original approach position. The
  // north room opens to a timber bath, the middle room has a double wash
  // bench, the south room has separate dressing and ceramic wash stations.
  function wetSuite(y){
   const north=variant===0,tide=variant===1,studio=variant===2;
   const metal=tide?0xa9c0ce:north?0xc6a369:0xc98458;
   const clay=0xb2694a,blue=0x225183,silk=0xf9f4df,teal=0x427979;
   const board=(x,h,z,w,H,d,col,M=wood)=>room.panel(x,y+h,z,w,H,d,col,M);
   const face=(x,h,z,w,H,d,col,M=brushed)=>close.panel(x,y+h,z,w,H,d,col,M);
   const foot=(x,z,w,d,h)=>rect(x,z,w,d,y,y+h,'cabinet');
   const upright=(x,h,z,r,t,col,M=brushed,N=13)=>close.disc(x,y+h,z,r,t,col,M,N);
   function dial(x,h,z,r,col){
    close.pole([x,y+h,z-.067],[x,y+h,z],r,col,brushed,17);
    close.pole([x,y+h,z],[x,y+h,z+.007],r*.64,smoke,brushed,14)
   }
   function mirror(x,h,w,H,oval){
    const z=-5.351;
    if(!oval){
     board(x,h,z,w+.084,H+.084,.092,blue,brushed);
     board(x,h,z+.058,w,H,.026,0xc6ced1,lookingGlass);
     for(let a of sides){
      face(x,h+a*H*.5,z+.081,w,.022,.027,linen,luminous);
      face(x+a*w*.5,h,z+.081,.026,H,.043,metal)
     }
    }else{
     const p=(i,t,v)=>[x+w*.5*t*cos(i*TAU/40),y+h+H*.5*t*sin(i*TAU/40),z+v];
     for(let j=0;j<40;j++){
      room.face([x,y+h,z+.063],p(j,1,.063),p(j+1,1,.063),[x,y+h,z+.063],ivory,lookingGlass);
      room.face(p(j,1,.064),p(j+1,1,.064),p(j+1,1.081,.09),p(j,1.081,.09),metal,brushed);
      close.face(p(j,1.081,.081),p(j+1,1.081,.081),p(j+1,1.102,.077),p(j,1.102,.077),gold,luminous)
     }
     board(x,h,z,.377,H*.941,.096,walnut)
    }
   }
   function mixer(x,z,h,type){
    const a=y+h,v=z-.302;
    if(type===1){
     // Brushed waterfall spout with recessed slot and wall plate.
     face(x,h+.304,v-.013,.293,.181,.037,metal);
     face(x,h+.316,v+.146,.158,.042,.316,metal);
     face(x,h+.294,v+.264,.128,.007,.042,smoke);
     dial(x+.256,h+.292,v+.051,.056,metal)
    }else{
     upright(x,h+.014,v,.063,.029,metal);
     close.pipe([[x,a+.025,v],[x,a+.298,v],[x,a+.406,v+.063],
      [x,a+.42,v+.194],[x,a+.336,v+.268],[x,a+.287,v+.269]],.024,metal,brushed,8,22);
     upright(x,h+.276,v+.269,.031,.046,metal);upright(x,h+.254,v+.269,.023,.009,smoke);
     for(let s of sides){
      const u=x+.176*s;
      upright(u,h+.016,v,.052,.032,metal);
      upright(u,h+.067,v,.03,.093,metal);
      face(u+.026*s,h+.124,v,.127,.021,.029,metal);
      upright(u,h+.136,v,.009,.006,s>0?blue:clay,plain,7)
     }
    }
    upright(x,h+.037,z,.039,.007,metal)
   }
   function bowl(x,z,h,r,c){
    vessel(close,x,y+h,z,[[.121,0],[.191,.028],[.271,.086],[.312,.144],[.318,.176],[.301,.184],[.254,.094],[.161,.043],[.108,.03],[0,.029]],c,rock,24,r,.842);
    if(studio)vessel(close,x,y+h,z,[[.312,.138],[.32,.16],[.323,.169]],silk,plain,24,r,.842);
    mixer(x,z,h,variant)
   }
   function woven(x,h,z,w,H){
    board(x,h,z,w,H,.063,0x956e49);
    for(let j=0;j<15;j++){
     const u=x+w*(j/15-.473);
     face(u,h,z+.036,w/24,H*.96,.021,0xe4c393,wood)
    }
    for(let j=0;j<9;j++)face(x,h+(j/9-.45)*H,z+.048,w*.982,H/16,.021,j%3?0xcba670:oak,wood)
   }
   function handTowel(x,z,h,color){
    const pos=(t,v,d)=>[x+.552*(t-.5),y+h-.767*v-.019*sin(PI*t),z-.069-.016*cos(19*t)-d];
    close.pole([x-.358,y+h,z],[x+.358,y+h,z],.018,metal,brushed,10);
    for(let a of sides)close.pole([x+.334*a,y+h,z],[x+.334*a,y+h,-2.024],.022,metal,brushed,9);
    const row=[0,.057,.817,.869,.974,1];
    for(let j=0;j<12;j++)for(let k=1;k<row.length;k++){
     const p=(u,v)=>pos(u/12,row[v],v===0?-.068:0);
     close.face(p(j,k-1),p(j+1,k-1),p(j+1,k),p(j,k),k===3?color:linen,fabric)
    }
   }
   function curtain(x,z,w,h,c,turn=false){
    // Bound hems and stainless eyelets along a recessed curtain track.
    const p=(t,v)=>{
     const u=(t-.5)*w*(1-.156*sin(v*PI)),d=.078*sin(t*14*PI+.314*v)+.023*sin(t*30*PI);
     return [x+(turn?d:u),y+.082+v*h+.022*cos(t*TAU*7)*(1-v),z+(turn?u:d)]
    };
    const rows=[0,.019,.046,.52,.952,1];
    for(let j=0;j<37;j++)for(let k=1;k<rows.length;k++){
     const q=(a,b)=>p(a/37,rows[b]);
     close.face(q(j,k-1),q(j+1,k-1),q(j+1,k),q(j,k),k===2||k===5?c:linen,k===2||k===5?fabric:veil)
    }
    for(let j=0;j<7;j++){
     const a=p((j+.5)/7,1);
     close.pole(a,[a[0],y+h+.215,a[2]],.013,metal,brushed,7)
    }
    face(x,h+.214,z,turn?.092:w+.161,.067,turn?w+.163:.092,metal)
   }
   const tubX=north?8.016:tide?8.116:8.159,tubZ=studio?-3.954:north?-3.15:-3.116;
   const rx=north?1.214:tide?1.21:1.042,rz=north?.76:tide?.722:.967;
   const outer=(t,h,d)=>{
    const f=tide?.478:1;
    return [tubX+rx*d*Math.sign(cos(t))*pow(abs(cos(t)),f),y+h,tubZ+rz*d*Math.sign(sin(t))*pow(abs(sin(t)),f)]
   };
   const h=tide?.709:north?.779:.856;
   const profile=north?[[.02,.913],[.068,.958],[h-.059,.99],[h,1],[h,.891],[h-.052,.868],[.174,.823]]:
    tide?[[.026,.904],[.102,.986],[h-.038,1],[h,1],[h,.91],[h-.032,.907],[.141,.817]]:
    [[.031,.628],[.11,.688],[.297,.916],[.612,1],[h-.049,.943],[h,.914],[h,.811],[h-.087,.823],[.134,.581]];
   const segments=north?48:40;
   for(let j=0;j<segments;j++){
    const a=j*TAU/segments,b=(j+1)*TAU/segments;
    for(let k=1;k<profile.length;k++){
     const c=north?(k>3?ash:j%3===0?oak:0xb49169):tide?(k===2?blue:linen):k<6?clay:0xf3ddbc;
     room.face(outer(a,...profile[k-1]),outer(b,...profile[k-1]),outer(b,...profile[k]),outer(a,...profile[k]),c,north?wood:rock)
    }
    if(north){
     for(let v of [.168,.617])close.face(outer(a,v,1),outer(b,v,1),outer(b,v+.037,1),outer(a,v+.037,1),metal,brushed)
    }else if(studio){
     for(let k=0;k<4;k++){
      let v=.444+.048*k;
      close.face(outer(a,v,1.004),outer(b,v,1.004),outer(b,v+.018,1.004),outer(a,v+.018,1.004),k%3?0xd58864:ivory,rock)
     }
    }else{
     const q=(r)=>outer(a,.127+r*.535,1.004);
     beam(close,q(0),q(1),.015,.016,0xc5d9df,brushed)
    }
   }
   rect(tubX,tubZ,rx*1.966,rz*1.956,y,y+h,'seat');
   const waterH=h-.105;
   stillWater(tubX,y+waterH-.615,tubZ,rx*(north?.863:tide?.894:.827),rz*(north?.863:tide?.894:.827),tide?.478:1);
   steam(worldAt(tubX,y+waterH,tubZ),.932);
   if(north){
    // Outdoor timber soak, a woven return and an open willow shelf.
    board(5.439,.834,-4.945,3.093,.157,.896,0xcba47b);
    foot(5.439,-4.945,3.093,.896,1.081);
    for(let u of [4.464,5.368,6.298]){
     woven(u,.534,-4.592,.824,.443);
     face(u,.667,-4.528,.232,.025,.054,metal)
    }
    board(5.439,.301,-4.96,3.024,.072,.842,walnut);
    bowl(5.206,-4.93,.915,1.129,ivory);
    mirror(5.206,1.989,1.424,1.467,true);
    for(let u of [4.193,6.185])silkShade(u,y+3.78,-5.024,1.787,.153);
    towels(6.349,y+.913,-4.863);
    vessel(close,4.323,y+.914,-4.974,[[.081,0],[.093,.024],[.108,.184],[.091,.181],[.083,.071]],ink[2],plain,13);
    for(let j=0;j<4;j++)beam(close,[4.323,y+1.001,-4.97],[4.301+j*.028,y+1.173+j*.011,-4.997+j*.02],.012,.012,ash);
    for(let j=0;j<2;j++)bottle(4.067+.182*j,y+.914,-4.746,.058,j?ink[1]:metal);
    close.disc(5.871,y+.936,-4.907,.118,.037,0x92aaa6,rock,14);
    close.panel(5.866,y+.978,-4.907,.156,.047,.099,linen,plain,.021,[0,.192,0]);
    for(let j=0;j<13;j++)board(5.794+.251*j,.045,-3.644,.226,.043,3.153,j%2?0xd2b48c:ash);
    for(let l=0;l<2;l++){
     let u=4.358+l*.766;
     handTowel(u,-2.166,1.896,teal)
    }
    // Split reed hanging on oak dowels. Each length is woven over/under.
    const center=7.72;
    close.pole([6.352,y+2.766,-2.146],[9.11,y+2.766,-2.146],.029,walnut,wood,9);
    for(let a of sides)close.pole([center+1.282*a,y+2.766,-2.146],[center+1.282*a,y+2.766,-2.008],.038,metal,brushed,9);
    for(let j=0;j<36;j++){
     const u=center+(j-17.5)*.068,len=1.012+.586*(1-abs((j-17.5)/17.5))+.102*cos(j*.94);
     face(u,2.761-len*.5,-2.145,.047,len,.024,j%3?oak:ivory,fabric);
     for(let k=0;k<4;k++)face(u,2.586-k*.156-.316*abs(sin(.091*j)),-2.169,.071,.058,.022,k===0?teal:walnut,fabric)
    }
    curtain(8.337,-5.172,2.163,2.854,teal);
    plant(9.961,y,-4.827,.376,1.949);
    curtain(9.497,-2.684,1.087,2.387,teal,true);
    const x=tubX-.512;
    for(let v of sides)face(x,h+.025,tubZ+.671*v,.596,.058,.112,walnut,wood);
    for(let i=0;i<7;i++)face(x+.073*(i-3),h+.063,tubZ,.062,.026,1.485,ash,wood);
    candle(x,y+h+.079,tubZ-.24,.076);bottle(x-.115,y+h+.079,tubZ+.123,.073,ink[1]);
    close.pipe([[9.314,y+.071,-2.892],[9.314,y+.981,-2.892],[9.215,y+1.052,-2.892],[8.951,y+1.055,-2.892],[8.88,y+.991,-2.892]],.034,metal,brushed,9,19);
    upright(9.316,.12,-2.892,.092,.113,metal)
   }else if(tide){
    // Double basins at a shared naval washstand, one broad recessed mirror.
    const x=5.401;
    foot(x,-4.922,3.264,.827,1.111);
    board(x,.497,-4.981,3.196,.519,.724,0x294e73);
    board(x,.811,-4.945,3.281,.138,.893,linen,rock);
    for(let j=0;j<4;j++){
     const u=4.206+.797*j;
     face(u,.503,-4.603,.749,.431,.056,0x315b89,wood);
     face(u,.59,-4.548,.18,.028,.061,metal)
    }
    for(let u of [4.662,6.184])bowl(u,-4.919,.884,1.09,silk);
    mirror(x,1.947,3.121,1.321,false);
    board(x,1.102,-5.349,3.411,.413,.122,blue,rock);
    for(let j=0;j<3;j++){
     let u=5.243+.172*j;
     vessel(close,u,y+.883,-4.924,[[.047,0],[.063,.019],[.063,.15],[.024,.166],[.022,.212]],j?ivory:blue,plain,11);
     face(u,1.107,-4.906,.033,.029,.071,metal);
     upright(u,1.023,-4.924,.065,.024,j?blue:ivory,plain,11)
    }
    for(let s of sides)face(x+s*1.676,1.901,-5.216,.036,1.633,.04,metal);
    for(let i=0;i<9;i++)face(4.026+.34*i,1.026,-5.281,.283,.018,.017,gold,luminous);
    for(let j=0;j<16;j++){
     const v=3.655+.424*j;
     board(v,1.803,-2.041,.401,3.493,.061,j%3?0xdbecf3:0xbbd1df,rock)
    }
    for(let r of [.742,.769,.846]){
     close.pipe(Array.from({length:45},(_,j)=>[7.94+r*cos(j*TAU/44),y+2.052+r*sin(j*TAU/44),-2.174]),r<.75?.012:.023,r===.769?linen:metal,r===.769?luminous:brushed,5,44)
    }
    for(let j=0;j<32;j++){
     const a=j*PI/16,p=r=>[7.94+r*cos(a),y+2.052+r*sin(a),-2.184];
     beam(close,p(j%4?.635:.526),p(.731),.023,.023,blue,plain)
    }
    for(let j=0;j<8;j++){
     const a=j*PI/4,p=(u,v)=>[7.94+u*cos(a)+v*sin(a),y+2.052+u*sin(a)-v*cos(a),-2.199];
     const tip=p(j%2?.389:.602,0);
     close.face(p(0,0),p(.149,.088),tip,tip,blue,brushed);
     close.face(p(0,0),tip,p(.149,-.088),p(.149,-.088),j===2?clay:metal,brushed)
    }
    for(let u of [4.217,5.586]){
     handTowel(u,-2.153,1.754,blue);
     face(u,2.121,-2.147,1.026,.073,.282,linen,rock);
     bottle(u-.194,y+2.158,-2.173,.074,blue);bottle(u+.036,y+2.158,-2.173,.059,metal)
    }
    board(8.725,.326,-5.124,2.72,.108,.391,0xcddeed,rock);
    foot(8.725,-5.124,2.72,.391,.413);
    towels(8.061,y+.382,-5.12);
    for(let j=0;j<9;j++)board(7.322+j*.346,1.57,-5.277,.324,2.991,.054,j%2?0xb5caee:linen,rock);
    for(let i=0;i<7;i++)for(let j=0;j<4;j++)face(3.957+i*.418,.029,-2.598-j*.47,.116,.006,.116,blue,rock);
    drape(10.126,-5.064,y,3.694,1.142);
    // Deck-mounted spout returns from the long edge of the bath.
    face(8.167,.306,-2.306,.144,.611,.139,metal);
    face(8.167,.648,-2.312,.434,.128,.381,metal);
    face(8.167,.918,-2.325,.137,.521,.109,metal);
    face(8.167,1.126,-2.544,.342,.068,.539,metal);
    face(8.167,1.088,-2.766,.287,.016,.067,smoke);
    for(let e of sides)dial(8.167+.246*e,1.008,-2.364,.049,metal);
    close.panel(8.843,y+.734,-3.668,.685,.066,.208,ivory,rock);
    candle(9.016,y+.772,-3.663,.072);bottle(8.789,y+.769,-3.661,.061,blue)
   }else{
    // A dressing niche and a separate wheel-thrown basin; the bath is
    // shifted towards the window, leaving a full passage on its other side.
    const x=4.649;
    foot(x,-4.993,1.621,.869,.98);
    curved(room,x,y+.471,-4.976,1.419,.857,.709,.333,clay,rock);
    curved(room,x,y+.891,-4.976,1.684,.12,.891,.327,0xe7c2a7,rock);
    bowl(x,-4.926,.951,1.043,0x8a493a);
    mirror(x,1.894,1.032,1.284,true);
    const vanity=6.156;
    foot(vanity,-5.052,1.204,.69,.789);
    board(vanity,.716,-5.052,1.212,.143,.719,walnut);
    face(vanity,.634,-4.673,1.068,.116,.061,clay,wood);
    face(vanity,.634,-4.624,.174,.022,.041,metal);
    mirror(vanity,1.523,.749,.951,true);
    stool(6.017,y,-4.234,.269);
    for(let j=0;j<3;j++)bottle(5.797+.143*j,y+.795,-4.897,.048+.014*j,j===1?ink[2]:clay);
    for(let a of sides)silkShade(5.371+.405*a,y+3.722,-4.938,1.239+a*.236,.119,1);
    for(let j=0;j<9;j++)board(6.927+.391*j,1.808,-5.373,.376,3.612,.067,j%2?0xddaf94:0xd4a187,rock);
    for(let k=0;k<3;k++){
     const u=6.564+k*1.117,h=1.257+.159*sin(k*4);
     const p=j=>[u+.492*cos(PI*j/24),y+2.197+.495*sin(PI*j/24),-2.176];
     for(let j=0;j<24;j++)beam(close,p(j),p(j+1),.163,.061,clay,rock);
     for(let a of sides)face(u+.492*a,(h+2.224)/2,-2.176,.063,2.224-h,.162,clay,rock);
     face(u,h,-2.143,1.104,.076,.263,ash,wood);
     rect(u,-2.143,1.104,.263,y+h-.042,y+2.665,'cabinet');
     vessel(close,u,y+h+.043,-2.154,[[.116,0],[.188,.072],[.205,.224],[.124,.296],[.067,.371],[.086,.539-k*.07],[.066,.548-k*.07],[.061,.387]],k===1?0x376666:clay,rock,18,1,.611);
     vessel(close,u,y+h+.043,-2.154,[[.201,.176],[.21,.202],[.21,.218]],ivory,plain,18,1,.61);
    }
    handTowel(4.726,-2.149,1.883,clay);
    curtain(10.112,-2.162,1.028,2.412,clay,false);
    curtain(9.071,-5.168,1.083,3.319,ink[2]);
    close.pipe([[7.824,y,-5.113],[7.824,y+1.115,-5.113],[7.898,y+1.16,-5.108],[8.054,y+1.136,-4.527],[8.056,y+1.043,-4.464]],.036,metal,brushed,9,18);
    face(7.831,.093,-5.137,.199,.173,.212,metal);
    vessel(close,7.03,y+.021,-4.447,[[.176,0],[.144,.152],[.146,.394],[.249,.431],[.262,.487],[0,.49]],0x93624a,rock,15);
    for(let v of [0,1])candle(7.034,y+.513,-4.56+.206*v,.079-.011*v);
    foot(7.03,-4.447,.444,.442,.54);
    close.disc(4.071,y+.966,-4.911,.111,.034,clay,rock,12);
    close.panel(4.081,y+1.006,-4.906,.141,.04,.089,ivory,plain,.019);
    bottle(5.207,y+.953,-4.895,.067,teal)
   }
   wetDetails(y);
   rest(6.78,y,-3.28,'泡一缸暖水',[tubX+.621,y+1.27,tubZ+.091],[tubX-.416,y+.83,tubZ-.199],1.57,{allow:(u,v)=>v<-2.05&&u>3.28,fov:63})
  }
  function bed(x,y,z){
   rug(x,y,z+.306,5.031,4.462);
   rect(x,z,2.83,2.78,y,y+.82,'seat');
   panelWall(x,y,z-1.57,5.053,1.63,.29,oak,wood);
   if(y>base)head45(x,y,z);else bedWall(x,y,z);
   curved(room,x,y+.233,z,2.826,.373,2.777,.147,walnut,wood);
   curved(room,x,y+.158,z,2.843,.023,2.793,.157,gold,luminous);
   room.panel(x,y+.504,z,2.746,.311,2.69,linen,fabric,.133);
   room.panel(x,y+.691,z+.354,2.825,.253,2.15,[0xd7e0dc,0xf8f0dd,0xf4d6c4][variant],fabric,.119);
   for(let k of sides){
    room.panel(x+k*.647,y+.861,z-.987,1.241,.339,.745,linen,fabric,.161,[-.41,0,-k*.061]);
    room.panel(x+k*.615,y+.874,z-.631,1.17,.262,.585,ivory,fabric,.128,[-.36,.041*k,.024]);
    room.panel(x+k*.587,y+.927,z-.396,.695,.263,.413,hue,fabric,.124,[-.629,-k*.049,.089*k]);
    let xx=x+k*1.905;
    rect(xx,z-1,.735,.651,y,y+.572,'seat');
    if(variant===0){
     curved(room,xx,y+.345,z-1,.748,.433,.678,.139,ash,wood);
     for(let j=-6;j<=6;j++)close.panel(xx+j*.046,y+.369,z-.649,.028,.269,.021,walnut,wood);
     for(let j=0;j<6;j++)close.panel(xx,y+.252+.046*j,z-.635,.586,.026,.014,ash,wood);
     close.panel(xx,y+.406,z-.617,.206,.031,.026,brass,brushed);
     curved(room,xx,y+.582,z-1,.774,.077,.712,.14,ivory,rock);
     close.panel(xx,y+.123,z-1,.568,.231,.536,walnut,wood)
    }else if(variant===1){
     curved(room,xx,y+.222,z-1,.657,.101,.609,.104,walnut,wood);
     close.panel(xx,y+.352,z-1,.638,.191,.551,ink[2],wood);
     close.panel(xx,y+.338,z-.704,.591,.139,.034,0x4f7798,wood);
     close.pole([xx,y+.338,z-.689],[xx,y+.338,z-.641],.037,brass,brushed,12);
     close.panel(xx,y+.518,z-1,.647,.174,.561,ivory,rock);
     curved(room,xx,y+.591,z-1,.738,.061,.684,.084,linen,rock);
     for(let j of sides)close.panel(xx+.258*j,y+.136,z-1,.043,.272,.439,brass,brushed)
    }else{
     vessel(close,xx,y,z-1,[[.234,.006],[.294,.047],[.277,.211],[.178,.391],[.221,.503],[.356,.539],[.36,.621],[0,.621]],0x985744,rock,22);
     for(let i=0;i<3;i++)close.disc(xx,y+.556+.016*i,z-1,.363,.008,i===1?0x8fa9a3:ivory,plain,21)
    }
    if(y===base){if(variant===1)lantern(xx,y+rise-.38,z-.98,.202,2.35);else silkShade(xx,y+rise-.38,z-.98,2.302,.202,variant===2?1:0)}
    if(k<0)flowers(xx,y+.627,z-.989,.642,ink[3]);else candle(xx,y+.632,z-.978,.091)
   }
   if(y>base)upperLinen45(x,y,z);else{
   room.panel(x,y+.833,z+.832,2.874,.069,.732,hue,fabric,.033);
   for(let k of sides){
    fine.panel(x,y+.869,z+.832+k*.316,2.788,.006,.018,ash,fabric);
    fine.panel(x+k*1.423,y+.641,z+.832,.041,.388,.722,hue,fabric,.019)
   }
   bedding(x,y,z);
   fine.panel(x,y+.821,z-.081,2.814,.081,.347,linen,fabric,.039);
   }
   rest(x,y,z+1.24,'躺下听潮',[x,y+1.282,z-.668],[x,y+1.52,z+6],2.12,{allow:(u,v)=>u>3.3&&v>z-1.29})
  }
  function bath(x,y,z){
   // Deep oval cast-stone surround with a fine return lip and low water line.
   rect(x,z,2.534,1.414,y,y+.717,'seat');
   vessel(room,x,y,z,[[.7,.044],[.76,.099],[.92,.331],[1,.636],[1,.694],[.974,.726],[.903,.732],[.876,.714],[.84,.617],[.663,.226],[0,.224]],linen,rock,36,1.33,.742);
   stillWater(x,y,z);
   const u=x+1.437;
   fine.pipe([[u,y,z],[u,y+.84,z],[u-.062,y+.95,z],[u-.331,y+.95,z],[u-.359,y+.868,z]],.032,brass,brushed,9,14);
   room.disc(u,y+.046,z,.09,.081,brass,brushed,13);
   fine.panel(x-.649,y+.789,z,.49,.047,1.461,ash,wood,.021);
   bottle(x-.677,y+.814,z+.27,.073,0xac6c3f);
   bottle(x-.612,y+.814,z-.027,.061,hue);
  }
  // Reading, painting and shopping are non-residential drop-in visits.
  function encounter(x,y,z,r,title,fn){
   const hit=R8.action(...worldAt(x,y,z),r,title,fn,()=>abs(P.y-y)<.94,.249);
   studios.push({id,x,y,z,label:title,hit})
  }
  function observe(x,y,z,title,frames,mode=null){
   encounter(x,y,z,1.331,title,()=>{
    let j=0;
    const show=()=>Trips.status(mode&&j===0?mode.text():frames[j][0],mode?'R 画画，Q 换景，F 留影，E 起身':'拖动环顾，Q 换景，F 留影，E 起身');
    const a={kind:'waterDesk10',title,buttons:[
     ['KeyQ','换景',()=>{j=(j+1)%frames.length;a.pan=a.tilt=0;show()},'main'],
     ['KeyF','留影',()=>Trips.snapshot(name+' · '+frames[j][0])],['KeyE','起身',()=>Trips.leave(true)]
    ],enter:show,lens(){
     let [,origin,look,fov]=frames[j],p=new V(...worldAt(...origin)),d=new V(...worldAt(...look)).sub(p);
     if(!j&&frames[j][3]===47){
      const a=innerWidth/innerHeight,k=clamp(1.363/a,1,1.783);
      if(k>1)p.addScaledVector(d,1-k);
      fov=clamp(2*Math.atan(.444/(d.length()*k*a))/rad,44,81)-(a<1?11:0)
     }
     Trips.camera(p.x,p.y,p.z,Math.atan2(d.x,-d.z)+a.pan,Math.atan2(d.y,hypot(d.x,d.z))+a.tilt,fov)
    }};
    if(mode){
     a.buttons.splice(1,0,['KeyR',mode.name,()=>{j=0;a.pan=a.tilt=0;mode.run();show()}]);a.free=mode.leave
    }
    Trips.begin(a)
   })
  }
  function chair(x,y,z,c){
   rect(x,z,.614,.656,y,y+.872,'seat');
   for(let a of sides)for(let b of sides)
    beam(close,[x+a*.24,y+.016,z+b*.261],[x+a*.197,y+.428,z+b*.204],.038,.049,walnut);
   curved(close,x,y+.439,z,.605,.115,.548,.151,c,fabric,4);
   const p=(a,h)=>[x+.318*sin(a),y+h,z-.299*cos(a)-.027*h];
   for(let j=-8;j<8;j++){
    let a=j*.176,t=a+.176;
    close.face(p(a,.51),p(a,.832),p(t,.832),p(t,.51),c,fabric);
    beam(close,p(a,.843),p(t,.843),.032,.033,walnut);
    if(j%2===0)beam(close,p(a,.426),p(a,.817),.022,.018,walnut)
   }
  }
  function books(x,y,z,w,d,c,rot=0){
   const q=[0,rot,0];
   close.panel(x,y+.029,z,w,.041,d,ivory,plain,0,q);
   for(let j of [.006,.053])close.panel(x,y+j,z,w+.01,.009,d+.013,c,fabric,0,q);
   close.panel(x-w*.5*cos(rot),y+.029,z+w*.5*sin(rot),.018,.049,d+.01,c,fabric,0,q)
  }
  function notebook(x,y,z,n){
   const w=.368,d=.415,page=variant===1&&n===0?3:n;
   const pos=[],uv=[],ix=[],y0=y+.047;
   const leaf=(t,v)=>[x-t*w,y0+.021*sin(PI*abs(t))+.003*cos(v*PI),z+d*(.5-v)];
   const add=(t,v,p=leaf(t,v))=>{
    pos.push(...p);
    uv.push(((page%2)*768+2+382*(1+t))/1536,1-((page>>1)*432+2+428*v)/864)
   };
   close.panel(x,y+.013,z,w*2+.045,.026,d+.046,ink[2],wood);
   for(let k=0;k<=28;k++){
    const t=k/14-1,j=2*k;
    add(t,0);add(t,1);
    if(!k)continue;
    ix.push(j-2,j-1,j,j,j-1,j+1);
    for(let v of [0,1]){
     const a=leaf(t,v),b=leaf(t-1/14,v);
     close.face(a,b,[b[0],y+.021,b[2]],[a[0],y+.021,a[2]],v?0xd1bc97:ivory,plain)
    }
   }
   for(let side of sides){
    const a=leaf(side,0),b=leaf(side,1);
    close.face(a,b,[b[0],y+.021,b[2]],[a[0],y+.021,a[2]],ivory,plain)
   }
   // Curled corner, ribbon and stacked cut edges. +Z is the page top;
   // from a seated reader's viewpoint local -X is the right-hand page.
   const a=leaf(.81,.992),b=leaf(.993,.817),c=leaf(.843,.848);
   c[1]+=.014;
   close.face(a,b,c,c,0xe2cfae,plain);
   beam(close,a,b,.003,.002,0xf2e7d1,plain);
   for(let k=0;k<3;k++)for(let v of sides)
    close.panel(x+v*.184,y+.031+k*.004,z-d*.5-.0006,.357,.0009,.001,k?0xc6ad83:ink[3],plain);
   close.panel(x-.009,y+.028,z-.238,.015,.002,.133,ink[1],fabric,0,[0,.184,0]);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(ix);g.computeVertexNormals();
   R8.draw(close.parent,g,bookPaper,'手记 · '+page,false);
   close.pole([x+.431,y+.018,z-.131],[x+.491,y+.018,z+.118],.009,ink[2],brushed,8);
   close.pole([x+.433,y+.018,z-.129],[x+.441,y+.018,z-.102],.011,brass,brushed,8);
   close.pole([x+.484,y+.026,z+.089],[x+.472,y+.026,z+.033],.004,brass,brushed,6)
  }
  function writingDesk(x,y,z,kind){
   const w=kind===0?3.221:kind===1?2.832:3.028,h=y+.763;
   const oakDesk=kind===0,observatory=kind===1;
   rect(x,z,w,1.007,y,h,'desk');
   curved(room,x,h-.043,z,w,.086,1.031,oakDesk?.27:.122,oakDesk?oak:observatory?stone:0xc29a82,oakDesk?wood:rock);
   curved(close,x,h-.099,z,w-.081,.033,.936,.11,brass,brushed);
   if(oakDesk){
    for(let a of sides){
     const u=x+1.186*a;
     curved(room,u,y+.355,z,.356,.707,.743,.164,walnut,wood);
     for(let k=0;k<9;k++)close.panel(u+.181,y+.334,z+(k-4)*.053,.021,.588,.027,oak,wood)
    }
   }else if(observatory){
    for(let a of sides)for(let e of sides)
      beam(room,[x+a*1.29,y+.029,z+e*.371],[x+a*.842,y+.665,z+e*.314],.091,.079,smoke,brushed);
    room.panel(x,y+.195,z+.336,2.461,.046,.059,brass,brushed)
   }else{
    curved(room,x+1.041,y+.338,z,.586,.676,.853,.109,ink[2],wood);
    for(let k of [.18,.37,.56]){
     close.panel(x+1.04,y+k,z-.429,.51,.176,.024,walnut,wood);
     close.panel(x+1.041,y+k,z-.457,.153,.019,.029,brass,brushed)
    }
    for(let e of sides)room.panel(x-1.207,y+.353,z+e*.344,.069,.693,.058,brass,brushed)
   }
   chair(x-.126,y,z-.874,kind===2?0xcb947f:ink[1]);
   notebook(x-.134,h,z-.11,kind);
   const u=x-.99,v=z+.162;
   if(oakDesk){
    // A plank-on-frame cutter on a cradle, with a filled jib and mainsail.
    close.panel(u,h+.047,v,.581,.094,.211,smoke,wood);
    const boat=(t,s)=>[u+.413*cos(t),h+.19+.037*cos(t*2),v+.102*s*sin(t)];
    for(let j=0;j<24;j++){
     let a=j*TAU/24,b=(j+1)*TAU/24,A=boat(a,1),B=boat(b,1);
     close.face(A,B,[u+.259*cos(b),h+.083,v+.044*sin(b)],[u+.259*cos(a),h+.083,v+.044*sin(a)],ink[2],wood);
     close.face(A,B,[u,h+.16,v],[u,h+.16,v],oak,wood)
    }
    close.pole([u,h+.102,v],[u,h+.997,v],.011,walnut,wood,7);
    for(let side of sides){
     const point=(q,t)=>[u+side*(.022+(side>0?.302:.247)*q*t),h+1.005-(side<0?.16:0)-q*(side>0?.768:.611),v+.106*q*sin(PI*t)];
     for(let j=0;j<10;j++)close.face(point(.013,j*.1),point(1,j*.1),point(1,(j+1)*.1),point(.013,(j+1)*.1),side>0?ivory:linen,fabric);
     beam(close,[u,h+.964,v],[u+side*.403,h+.227,v],.004,.004,smoke)
    }
    for(let j of [-1,1]){
     beam(close,[u+j*.226,h+.047,v-.101],[u+j*.228,h+.173,v-.074],.032,.033,brass,brushed);
     close.pole([u+j*.163,h+.184,v-.054],[u+j*.163,h+.232,v-.054],.005,brass,brushed,5)
    }
    close.panel(u,h+.067,v-.11,.222,.049,.009,brass,brushed);
    books(x+.915,h,z+.121,.493,.324,ink[2],.136);books(x+.935,h+.058,z+.102,.447,.31,ink[5],-.086)
   }else if(observatory){
    // Short terrestrial refractor on a fork mount. The viewing action
    // uses the optical axis and the far end of this exact barrel.
    for(let j=0;j<3;j++){
     let a=j*TAU/3;
     close.pole([u+.331*cos(a),h,v+.291*sin(a)],[u,h+.434,v],.023,brass,brushed,9)
    }
    close.disc(u,h+.44,v,.103,.07,smoke,brushed,18);
    close.pole([u-.119,h+.574,v],[u+.119,h+.574,v],.04,smoke,brushed,10);
    for(let e of sides)close.panel(u+e*.083,h+.516,v,.031,.151,.082,brass,brushed);
    const q=t=>[u,h+.588+t*.081,v+t];
    for(let [a,b,r,c] of [[-.381,-.264,.038,smoke],[-.264,-.096,.055,brass],[-.096,.244,.082,0xbcc5c2],[.244,.36,.104,smoke],[.355,.373,.097,brass],[.374,.379,.084,0x2c6886]])
     close.pole(q(a),q(b),r,c,brushed,20);
    for(let i=0;i<8;i++)close.pole(q(-.31+i*.011),q(-.304+i*.011),i<4?.041:.058,brass,brushed,12);
    for(let e of sides)close.pole([u+.118*e,h+.574,v],[u+.132*e,h+.574,v],.026,brass,brushed,9);
    beam(close,[u-.032,h+.457,v-.018],[u-.167,h+.287,v-.206],.023,.025,smoke,brushed);
    books(x+.891,h,z+.14,.471,.359,ink[2],-.042)
   }else{
    vessel(close,u,h,v,[[.086,0],[.124,.066],[.107,.211],[.087,.212],[.082,.096]],ink[3],plain,16);
    for(let j=0;j<6;j++){
     let p=t=>[u+(j-2.5)*.091*t,h+.087+t*.415,v+.079*sin(2.4*j)*t];
     close.pole(p(0),p(.878),.008,walnut,wood,6);close.pole(p(.878),p(1),.011,brass,brushed,6);close.pole(p(1),p(1.073),.012,smoke,plain,6)
    }
    vessel(close,x+.794,h,z+.274,[[.066,0],[.078,.014],[.098,.11],[.108,.136],[.095,.144],[.057,.026],[0,.021]],0x8d5640,rock,16);
    close.disc(x+.794,h+.084,z+.274,.081,.009,0x375a64,brushed,16);
    curved(close,x+.856,h+.025,z-.081,.68,.049,.36,.12,ivory,rock);
    for(let j=0;j<6;j++){
     const u=x+.856+(j%3-1)*.186,v=z-.158+.147*(j%2);
     vessel(close,u,h+.049,v,[[.069,0],[.072,.017],[.062,.02],[.055,.012],[0,.011]],ivory,rock,11);
     close.disc(u,h+.062,v,.057,.006,ink[j],plain,13)
    }
   }
   const title=['船模手记','单筒观海','月色写生'][kind];
   observe(x+.666,y,z-.994,title,[
    [title,[x-.134,y+1.411,z-.405],[x-.134,h+.055,z-.11],47],
    [observatory?'沿光轴望海':oakDesk?'白帆与索具':'调色盘',observatory?[u,h+.627,v+.426]:[x+.193,h+.57,z-.647],
     observatory?[u,h+1.437,v+10.426]:[oakDesk?u:x+.856,h+.321,z+.096],observatory?19:49],
    ['窗外的月牙湾',[x-.162,y+1.357,z-.78],[x+(kind===1?-1.904:kind===0?-2.629:.726),y+1.247,z+9.52],64]
   ])
  }
  function linenRoom(y,side,upper=false){
   // Facing the long axis of the mattress. The same cabinet carcass
   // reverses its door stop and garment rail on the opposite wall.
   const x=upper?-10.293:side===1?3.822:10.238,z=upper?.642:.386,depth=.673,w=upper?3.573:3.357;
   const tone=variant===1?0xbabfbd:variant===2?0xb38567:ash;
   const q=(u,h,v)=>[x+side*v,y+h,z-side*u];
   const part=(g,u,h,v,W,H,D,c,M=wood)=>g.panel(...q(u,h,v),D,H,W,c,M);
   rect(x,z,depth,w,y,y+2.934,'cabinet');
   part(room,0,1.51,-.292,w,2.834,.083,walnut);
   part(close,0,.097,0,w-.119,.178,.553,smoke,brushed);
   for(let h of [.219,2.391,2.884]){
    part(room,0,h,0,w,.085,depth,tone);
    part(close,0,h-.048,.271,w-.091,.013,.044,gold,luminous)
   }
   for(let u of [-w/2+.036,-.512,.493,w/2-.036])part(room,u,1.531,0,.069,2.683,depth,tone);
   for(let j=0;j<5;j++){
    const h=.258+j*.411;
    part(close,.252+w*.247,h,0,w*.5-.542,.034,.564,ash);
    if(j<2){
     for(let k of [0,1])part(close,1.036,h+.111+k*.161,.021,.743,.143,.476,k?linen:tone,fabric)
    }else{
     if(j===2){
      part(close,1.032,h+.149,.058,.761,.249,.432,variant===0?oak:ink[2],wood);
      part(close,1.032,h+.274,.059,.779,.017,.443,brass,brushed);
      part(close,1.032,h+.177,.278,.198,.037,.02,brass,brushed)
     }else if(j===4){
      for(let k=0;k<3;k++)part(close,1.112-.047*k,h+.066+.075*k,.026,.573-.037*k,.069,.413,k===1?ink[1]:ivory,fabric)
     }else for(let k=-1;k<=1;k++){
      const v=q(1.044+.261*k,h+.017,.084);
      const m=.096+.012*k;
      vessel(close,...v,[[.061,0],[m,.047],[m,.153],[.058,.178+.04*k],[.037,.217+.049*k],[.061,.238+.049*k],[.032,.238+.049*k]],k===1?ink[3]:ivory,plain,11)
     }
    }
   }
   part(close,.02,2.136,.034,1.005,.03,.027,brass,brushed);
   for(let k=-1;k<=1;k++){
    const u=k*.26;
    const point=(a,h,v)=>q(u+a,h,v);
    close.pole(point(0,2.157,.032),point(0,2.036,.032),.011,brass,brushed,7);
    for(let a of sides)beam(close,point(0,2.038,.032),point(0,1.926,.032+a*.216),.034,.029,oak);
    // Each pleat is tangent to the hanger at the shoulder and relaxes
    // towards the hem. Sleeves and collar are cut separately.
    const cloth=(t,v)=>point(.069*cos(t)+.014*sin(12*t+v),1.988-v*(1.069+.134*k)-.086*abs(sin(t)),.034+.219*sin(t)*(1+.073*v));
    for(let j=0;j<14;j++)for(let t=0;t<2;t++)
     close.face(cloth(j*TAU/14,.5*t),cloth((j+1)*TAU/14,.5*t),cloth((j+1)*TAU/14,.5*t+.5),cloth(j*TAU/14,.5*t+.5),k===0?ink[5]:linen,fabric);
    for(let a of sides)close.face(point(-.058,1.93,a*.182),point(.058,1.93,a*.182),point(.083,1.345,a*.292),point(-.083,1.345,a*.292),k===0?ink[5]:ivory,fabric)
   }
   part(room,-w*.25-.262,1.302,.331,w*.5-.556,2.084,.062,tone);
   for(let j=0;j<12;j++)part(close,-.652-j*.08,1.303,.368,.023,2.063,.019,ash);
   part(close,-.612,1.209,.39,.029,.359,.082,brass,brushed);
   for(let h of [.373,.622]){
    part(room,0,h,.206,.926,.226,.244,tone);
    part(close,0,h+.012,.336,.281,.032,.051,brass,brushed)
   }
   for(let a of sides){
    part(close,a*.697,2.562,.064,1.143,.21,.45,a===1?ink[2]:ink[1],fabric);
    part(close,a*.697,2.582,.291,.181,.039,.019,brass,brushed)
   }
  }
  function wetDetails(y){
   const x=10.108,z=-2.986;
   // The bath faces a shallow shower alcove, not an exterior window.
   room.panel(x,y+.041,z,1.179,.068,1.861,0xe5dfd5,rock);
   for(let k=-5;k<=5;k++)close.panel(x+.091*k,y+.076,z+.774,.039,.007,.146,smoke,brushed);
   for(let j=0;j<8;j++){
    const v=z-.804+j*.237;
    close.panel(10.678,y+1.623,v,.091,3.202,.231,j%3?ink[0]:ivory,rock)
   }
   // Satin glass return, with an open 95 cm approach from the towel bay.
   if(variant===1){
    rect(9.514,-2.671,.069,1.217,y,y+2.467,'glass');
   room.panel(9.514,y+1.255,-2.671,.039,2.396,1.221,0xafd4de,pane);
   for(let v of [-3.296,-2.052])close.panel(9.514,y+1.241,v,.054,2.46,.043,brass,brushed);
   for(let v of [.078,2.432])close.panel(9.514,y+v,-2.671,.065,.035,1.267,brass,brushed);
   }else{
    if(variant===2)rect(10.112,-2.162,1.028,.124,y,y+2.48,'wall');else rect(9.501,-2.684,.098,1.116,y,y+2.484,'wall')
   }
   close.panel(10.378,y+2.271,z,.547,.046,.047,brass,brushed);
   close.disc(x,y+2.217,z,.221,.074,brass,brushed,25);
   close.disc(x,y+2.171,z,.206,.022,smoke,brushed,25);
   for(let j=0;j<17;j++){
    let r=.18*sqrt(j/17),a=j*2.4;
    close.disc(x+r*cos(a),y+2.155,z+r*sin(a),.011,.009,ivory,plain,5)
   }
   for(let d of [-.132,.132]){
    close.panel(10.519,y+1.152,z+d,.057,.151,.028,brass,brushed);
    close.pole([10.53,y+1.178,z+d],[10.499,y+1.178,z+d],.011,d<0?0x3a72a3:0xa7563b,plain,8)
   }
   for(let s of sides)close.pole([10.678,y+1.101,z+.132*s],[10.573,y+1.101,z+.132*s],.061,brass,brushed,12);
   close.pipe([[10.581,y+1.063,z+.132],[10.378,y+.579,z+.144],[10.513,y+.674,z+.463],[10.523,y+1.542,z+.474]],.013,smoke,brushed,6,14);
   close.pole([10.528,y+1.472,z+.47],[10.497,y+1.783,z+.47],.034,brass,brushed,11);
   close.pole([10.517,y+1.783,z+.47],[10.46,y+1.765,z+.47],.072,brass,brushed,12);
   // A pull-out tip of the linen screen leaves the walking line open.
   for(let j=0;j<9;j++){
    const v=-5.336+j*.129;
    close.panel(3.463,y+1.749,v,.089,3.433,.061,variant===1?ink[2]:walnut,wood,0,[0,.283,0])
   }
   close.panel(3.478,y+3.608,-3.692,.138,.107,3.559,smoke,brushed);
   for(let a of sides)close.panel(3.477,y+3.544,-3.692+.67*a,.023,.036,1.561,gold,luminous)
  }
  function shopNook(y){
   const x=-9.79,z=-1.806,w=3.821,h=.987,ang=PI/2,c=tea?0x655842:0x416067;
   const words=tea?'茶房 · 茶点与茶叶':'水疗 · 沐浴与护理';
   const keys=tea?['tea','cake','jam','bun']:['soap','salt','oil','towel'];
   rect(x,z,1.013,w,y,y+h,'shop');
   curved(room,x,y+.488,z,.942,.817,w-.112,.124,c,wood);
   curved(room,x,y+h-.055,z,1.038,.11,w,.147,ivory,rock);
   close.panel(x+.478,y+.832,z,.018,.022,w-.274,gold,luminous);
   for(let j=-9;j<=9;j++)close.panel(x+.475,y+.478,z+j*.178,.057,.656,.083,oak,wood);
   // Full-height cabinet behind the retail rail, with deep reveals.
   panelWall(-10.594,y,z,.142,3.78,3.987,tea?walnut:stone,tea?wood:rock);
   for(let j=0;j<4;j++){
    const u=z+(1.5-j)*.877;
    for(let k=0;k<2;k++){
     let yy=y+1.43+.616*k;
     close.panel(-10.26,yy,u,.521,.054,.833,ash,wood);
     close.panel(-10.021,yy-.035,u,.029,.015,.799,gold,luminous)
    }
    close.panel(-10.337,y+1.973,u-.438,.34,1.969,.041,oak,wood);
    if(tea){
     for(let a of sides){
      const q=u+a*.16;
      vessel(close,-10.268,y+2.079,q,[[.11,0],[.119,.04],[.116,.249],[.064,.288],[.067,.299],[.042,.301]],j%2?ivory:ink[2],plain,12);
      close.disc(-10.268,y+2.391,q,.076,.038,brass,brushed,12)
     }
    }else for(let a of sides)for(let k=0;k<2;k++)close.pole([-10.439,y+2.161+k*.167,u+a*.112],[-10.064,y+2.161+k*.167,u+a*.112],.081,k?ivory:ink[1],fabric,12)
   }
   close.panel(-10.338,y+2.974,z,.393,.132,w,oak,wood);
   const goods=keys.map((key,j)=>({key,x:(j-1.5)*.877,y:h,z:.038,tagZ:.351,scale:.911}));
   // Both rows are selectable. Place the lower lip of the card holder
   // 19 mm ahead of the shelf and use a smaller set of reserve units.
   for(let j=0;j<4;j++)goods.push({key:keys[(j+2)%4],x:(j-1.5)*.877,y:1.457,z:-.47,
     scale:.707,tagZ:.396,tagY:-.086,tagTilt:-.08,pack:false,head:.523});
   const rack={id:'crescent_'+id,name:words,x:0,y,z:0,a:angle+ang,goods};
   [rack.x,rack.z]=at(x,z);
   const sale=partial9.shopfront;
   if(sale){
    sale.register(rack);
    encounter(-8.541,y,z,1.863,words,()=>sale.browse(rack.id));
    lodge.counter=rack.id
   }
  }
  // Steam-bent ash battens, different spacing and ceiling soffits in
  // each pavilion. Low returns stop before the stair and the door jamb.
  function soffit(y,i){
   const top=y+rise-.38;
   if(variant===0||tea){
    const center=tea?1.134:-2.624,w=tea?8.473:4.183;
    for(let j=0;j<15;j++){
     let t=j/14,x=center+(t-.5)*w,d=tea?7.621:6.676;
     const dip=(tea?.171:.293)*sin(PI*t);
     close.panel(x,top-.225-dip,tea?1.13:.682,w/15-.041,.058,d,tea?0xceb08d:ivory,tea?wood:fabric);
     if(j%3===0){
      for(let k of sides)close.panel(x,top-.106-dip*.5,(tea?1.13:.682)+d*.437*k,.036,.223+dip,.034,brass,brushed);
      close.panel(x,top-.255-dip,tea?1.13:.682,.016,.014,d-.21,gold,luminous)
     }
    }
   }else if(variant===1){
    for(let k of sides)for(let j=0;j<2;j++){
     const x=k*(3.913+j*.214);
     close.panel(x,top-.143,.339,.173,.201,9.799,stone,rock);
     close.panel(x,top-.245,.339,.042,.018,9.71,0xffe9bf,luminous)
    }
   }else if(variant===2){
    const x=i===2?1.488:i===1?-1.429:-2.58,z=i===2?1.154:.231;
    const pt=(a,r,h)=>[x+cos(a)*r,top+h,z+sin(a)*r];
    for(let j=0;j<48;j++){
     const a=j*TAU/48,b=(j+1)*TAU/48;
     close.face(pt(a,1.261,-.168),pt(b,1.261,-.168),pt(b,2.019,-.304),pt(a,2.019,-.304),j%2?0xf0e3d1:ivory,rock);
     close.face(pt(a,2.019,-.304),pt(b,2.019,-.304),pt(b,2.019,-.01),pt(a,2.019,-.01),ash,wood);
     close.face(pt(a,1.261,-.168),pt(b,1.261,-.168),pt(b,1.267,-.124),pt(a,1.267,-.124),gold,luminous)
    }
   }else{
    for(let j=0;j<17;j++){
     const z=j*.271-1.46;
     close.panel(5.834,top-.157,z,6.349,.107,.108,i?0xb2a899:oak,wood)
    }
   }
  }
  function refill(x,y,z,n){
   // Stone leaf basin with a hollow centre and a continuous deck-mounted mixer.
   const a=y+.912;
   table(x,y,z,2.782,.937,.912,rock);
   close.panel(x,y+.389,z,2.463,.593,.756,ash,wood);
   for(let k=0;k<3;k++){
    const u=x+(k-1)*.789;
    close.panel(u,y+.406,z+.387,.763,.589,.04,n?oak:ivory,wood);
    close.panel(u,y+.638,z+.426,.372,.019,.036,brass,brushed)
   }
   vessel(close,x,a,z+.047,[[.171,0],[.272,.061],[.368,.157],[.354,.173],[.295,.104],[.237,.032],[0,.027]],ivory,rock,27,1.224,.74);
   close.disc(x,a+.032,z+.047,.037,.008,brass,brushed,14);
   close.pipe([[x,a,z-.266],[x,a+.33,z-.266],[x,a+.346,z-.031],[x,a+.305,z]],.024,brass,brushed,8,12);
   for(let k of sides)close.disc(x+.169*k,a+.042,z-.276,.034,.079,brass,brushed,12);
   for(let j=0;j<2;j++){
    let u=x+.867+.182*j;
    vessel(close,u,a,z,[[.041,0],[.068,.016],[.068,.143],[.036,.172],[.028,.227]],j?ink[2]:0x95694d,brushed,11);
    close.panel(u,a+.225,z+.023,.041,.029,.11,brass,brushed)
   }
   for(let j=0;j<3;j++)close.panel(x-.876,a+.044+.078*j,z,.564,.076,.369,j===2?ink[1]:ivory,fabric)
  }
  // Furniture in each room inherits the existing material and distance groups.
  const editions45=[[],[]],model45=(key,name,y,poses)=>Salon45.set(room.parent,s,y,key,name,poses);
  function page45(a,b,c,d,clip,soft=false){
   editions45[soft?1:0].push({v:[a,b,c,d],clip})
  }
  function flush45(){
   editions45.forEach((items,kind)=>{
    if(!items.length)return;
    const p=[],uv=[],idx=[];
    for(const item of items){
     if(item.points){
      const k=p.length/3;
      for(const [point,x,y] of item.points){
       p.push(...point);uv.push(x/2048,1-y/1024)
      }
      for(let j=2;j<item.points.length;j++)idx.push(k,k+j,k+j-1);
      continue
     }
     const {v,clip:[x,y,w,h]}=item;
     let n=p.length/3,l=x/2048,r=(x+w)/2048,t=1-y/1024,b=t-h/1024;
     p.push(...v.flat());uv.push(l,b,r,b,r,t,l,t);
     idx.push(n,n+1,n+2,n,n+2,n+3)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    R8.draw(room.parent,g,kind?silk45:paper45,kind?'折扇 · 海棠':'印版 · 书背与纸页',false)
   })
  }
  const card45=k=>[k===3?1538:642+298*k,515,294,505];
  function field45(x,h,z,w,d,turn=0){
   const X=cos(turn),Z=sin(turn);
   return (u,v,t)=>[x+u*X+t*Z,h+v,z-u*Z+t*X]
  }
  function run45(x,h,z,count,start,turn=0,scale=1){
   const p=field45(x,h,z,1,1,turn);
   for(let j=0;j<count;j++){
    const k=(start+j)%12,u=(j-(count-1)*.5)*.073*scale,H=(.289+.077*hash(k,7))*scale;
    const w=.066*scale,d=.246*scale;
    close.panel(...p(u,H*.5,0),w,H,d,ink[k%6],fabric,0,[0,turn,0]);
    close.panel(...p(u,H+.001,0),w-.012,.0032,d-.023,linen,plain,0,[0,turn,0]);
    const v=(a,b)=>p(u+w*a,b*H,d*.5+.002);
    page45(v(-.509,0),v(.509,0),v(.509,1),v(-.509,1),[962+k*48,2,44,508])
   }
  }
  function inset45(x,y,z,w,h,clip,angle=0){
   const p=field45(x,y,z,w,h,angle);
   room.panel(x,y,z,w+.111,h+.111,.062,walnut,wood,0,[0,angle,0]);
   close.panel(...p(0,0,.036),w+.056,h+.056,.021,brass,brushed,0,[0,angle,0]);
   const v=(a,b)=>p(a*w,b*h,.048);
   page45(v(-.5,-.5),v(.5,-.5),v(.5,.5),v(-.5,.5),clip)
  }
  function codex45(x,h,z,left,right,dir=1){
   const w=.267,d=.395;
   const q=(u,t)=>[x-dir*w*u,h+.053+.029*sin(abs(u)*PI)+.008*(1-abs(u)),z+dir*d*(t-.5)];
   close.panel(x,h+.009,z,.584,.016,.426,ink[2],fabric,.005);
   for(let k of sides){
    close.panel(x+k*.138,h+.032,z,.261,.033,.39,linen,plain,.006);
    for(let i=0;i<10;i++){
     let a=i/10,b=(i+1)/10,clip=card45(k<0?left:right),u=a+(k<0?-1:0),v=b+(k<0?-1:0);
     clip[0]+=a*clip[2];clip[2]/=10;
     page45(q(u,0),q(v,0),q(v,1),q(u,1),clip)
    }
   }
   fine.panel(x+.024,h+.044,z-dir*.237,.027,.004,.112,ink[4],fabric)
  }
  // An applied foil band is just a strip around the glaze, not a separate
  // high-poly torus. Its radius follows the actual lathe profile.
  function foil45(g,x,h,z,r,dh,c,m,n=16,rx=1,rz=1){
   const p=(a,k)=>[x+r*rx*cos(a),h+dh*k,z+r*rz*sin(a)];
   for(let j=0;j<n;j++){
    const a=j*TAU/n,b=(j+1)*TAU/n;
    g.face(p(a,-.5),p(a,.5),p(b,.5),p(b,-.5),c,m)
   }
  }
  function provision45(x,y,z,r,H,c,cap=false){
   const form=[[.52,0],[.55,.039],[.76,.065],[.93,.247],[1,.477],[.937,.616],[.591,.856],[.414,.921],[.448,.976],[.446,1],[.341,1],[.328,.886],[.533,.67]];
   vessel(room,x,y,z,form.map(([u,v])=>[u*r,H*v]),c,rock,16);
   for(let f of [.251,.289,.319])foil45(close,x,y+f*H,z,.002+r*(.93+(f-.247)*.305),.007,brass,brushed);
   if(cap){
    close.disc(x,y+H+.011,z,.524*r,.023,oak,wood,16);
    close.disc(x,y+H+.031,z,.144*r,.025,brass,brushed,12)
   }
  }
  function teaCups45(x,y,z,n,c,angle=0){
   const p=field45(x,y,z,1,1,angle);
   for(let j=0;j<n;j++){
    const [u,h,w]=p((j-(n-1)*.5)*.254,0,0);
    vessel(close,u,h,w,[[.042,0],[.037,.016],[.061,.038],[.093,.069],[.106,.124],[.096,.123],[.079,.069],[.055,.044],[.029,.026],[0,.026]],j%2?c:ivory,rock,17);
    foil45(fine,u,h+.122,w,.106,.005,brass,brushed,17)
   }
  }
  function elliptic45(x,y,z,a,b,baseColor,trimColor){
   const p=(t,r,h)=>[x+a*r*cos(t),y+h,z+b*r*sin(t)];
   for(let j=0;j<52;j++){
    const phi=TAU*j/52,theta=TAU*(j+1)/52;
    room.face(p(phi,0,.018),p(theta,1,.018),p(phi,1,.018),p(phi,0,.018),baseColor,fabric);
    for(let f of [.861,.917,.969]){
     const g=f+.011;
     close.face(p(phi,f,.022),p(theta,f,.022),p(theta,g,.022),p(phi,g,.022),f===.917?brass:trimColor,fabric)
    }
   }
  }
  function sideboard45(x,y,z,w,h,d,c,m=wood,stop=h){
   rect(x,z,w,d,y,y+stop,'cabinet');
   curved(room,x,y+.086,z,w-.26,.167,d-.126,.092,smoke,brushed);
   curved(room,x,y+.146,z,w-.119,.024,d-.07,.101,gold,luminous);
   curved(room,x,y+.5*(h+.071),z,w-.046,h-.233,d-.038,.108,c,m);
   curved(room,x,y+h-.041,z,w,.084,d,.128,ivory,rock);
   const count=Math.ceil((w-.215)/.737),dx=(w-.226)/count;
   for(let j=0;j<count;j++){
    const u=x+dx*(j+.5-count/2);
    room.panel(u,y+.5*(h+.08),z+d*.5,dx-.021,h-.267,.046,c,m);
    close.panel(u,y+h-.196,z+d*.5+.036,.218,.014,.041,brass,brushed);
    close.panel(u,y+.247,z+d*.5+.027,dx-.062,.012,.014,walnut,wood)
   }
  }
  // Additional scenes use the local trip camera. Original room actions, books,
  // shop cards, landing points and network state are deliberately left alone.
  function salon45(x,y,z,title,range,views,options={}){
   const begin=()=>{
    let current=0;
    const report=()=>Trips.status(views[current][0],options.note||'拖动环顾，按 Q 换景，按 E 起身。');
    const a={
     kind:'water10',title,buttons:[
      ['KeyQ',options.next||'换景',()=>{current=(current+1)%views.length;a.pan=0;a.tilt=0;options.change?.(current);report()}],
      ['KeyE','起身',()=>Trips.leave()]
     ],
     enter(){options.change?.(0);report()},
     tick(){options.tick?.(current,this.t)},
     lens(){
      const [,eye,look,fov]=views[current];
      const p=new V(...worldAt(...eye)),dir=new V(...worldAt(...look)).sub(p);
      // Trips adds eleven degrees in portrait. Reserve the physical width of
      // the folio, compass or tray before framing a close view on a phone.
      let angle=fov||56;
      if(innerWidth<innerHeight&&dir.length()<1.27){
       const slope=1.184*Math.tan(angle*PI/360)*innerHeight/innerWidth;
       angle=clamp(360*Math.atan(slope)/PI-11,angle,78);
       p.addScaledVector(dir,1-clamp(slope/Math.tan(89*PI/360),1,1.6))
      }
      Trips.camera(p.x,p.y,p.z,Math.atan2(dir.x,-dir.z)+a.pan,Math.atan2(dir.y,hypot(dir.x,dir.z))+a.tilt,angle)
     },
     free(){options.clear?.()}
    };
    Trips.begin(a)
   };
   const hit=R8.action(...worldAt(x,y,z),range,title,begin,()=>abs(P.y-y)<.58,.034);
   salons45.push({id,x,y,z,title,hit})
  }
  function bookWing45(y){
   // A continuous rear bay, a returned face and a low shelf at the corner.
   // The narrow strip beside the staircase remains a real through route.
   const anchorX=-.761,Z=-4.866;
   rect(anchorX,Z,4.581,.584,y,y+2.856,'cabinet');
   room.panel(anchorX,y+1.477,Z-.216,4.544,2.735,.085,0x485b58,wood);
   for(let u of [-2.97,-1.861,-.789,.304,1.433])room.panel(u,y+1.47,Z,.088,2.78,.548,oak,wood);
   for(let i=0;i<6;i++){
    const h=y+.402+i*.484;
    room.panel(anchorX,h,Z,4.552,.055,.581,ash,wood);
    if(i>0)close.panel(anchorX,h-.038,Z+.212,4.376,.018,.039,gold,luminous);
    if(i===5)continue;
    for(let j=0;j<4;j++){
     const u=-2.408+j*1.093;
     if(j===1&&i===3||j===2&&i===2){
      const X=u-.166;
      inset45(X,h+.231,Z+.182,.207,.356,card45(j===1?1:0));
      for(let n=0;n<3;n++)books(u+.174,h+.031+n*.062,Z+.036,.339,.248,n%2?ink[2]:ash,.016*n)
     }else if((j*3+i)%5===3){
      provision45(u-.17,h+.03,Z,.126,.314,ivory);
      provision45(u+.148,h+.03,Z,.096,.207,ink[5],true)
     }else if(i===0||j===2&&i===3){
      for(let k=0;k<4;k++)books(u+.036*sin(k*2),h+.029+k*.062,Z+.021,.511,.298,ink[(i+k+j)%6],.024*k)
     }else run45(u+.074*sin(j*5+i*3),h+.028,Z+.058,9+(i+j)%3,j*5+i)
    }
   }
   room.panel(anchorX,y+.196,Z,4.549,.372,.496,oak,wood);
   // A return in the corner, then a separate case that shields the pillow
   // without cutting the foot-of-bed outlook or access to the washroom.
   for(const [X,z,d,dir] of [[-3.28,-3.819,2.378,1],[2.231,-.249,3.553,-1]]){
    let tall=dir<0?2.285:2.841;
    rect(X,z,.498,d,y,y+tall,'cabinet');
    room.panel(X-dir*.217,y+tall*.5,z,.069,tall,d,0x33546a,wood);
    for(let j of [-1,0,1])room.panel(X,y+tall*.5,z+j*(d*.5-.042),.491,tall,.079,ash,wood);
    const n=dir<0?4:5;
    for(let k=0;k<=n;k++){
     const h=y+.355+(tall-.387)*k/n;
     room.panel(X,h,z,.493,.064,d,oak,wood);
     if(k)close.panel(X+dir*.144,h-.043,z,.033,.022,d-.094,gold,luminous);
     if(k===n)continue;
     for(let j of sides){
      const v=z+d*.249*j;
      if(k===1&&j===-1||k===3&&j===1){
       provision45(X,h+.034,v,.143,.365,k===1?ink[1]:ivory)
      }else{
       run45(X+dir*.069,h+.034,v,dir<0?13:9,2*k+5*j+7,dir*PI*.5,1.057)
      }
     }
    }
    room.panel(X,y+.168,z,.457,.325,d-.049,oak,wood);
    if(dir<0){
     // The top ends short of the ceiling. Warm light washes the book edges.
     for(let a of sides){
      const u=X+.16*a;
      trim.panel(u,y+tall+.044,z,.083,.083,d+.041,brass,brushed);
      close.panel(u,y+tall+.087,z,.036,.019,d-.041,gold,luminous)
     }
     room.panel(X+.274,y+1.193,z,.05,2.061,d-.149,ink[2],fabric);
     for(let j of [-1,1])room.panel(X+.31,y+1.191,z+j*1.383,.039,1.921,.043,brass,brushed)
    }
   }
  }
  function reading45(y){
   bookWing45(y);
   const x=-1.834,z=-1.474;
   model45('L','晨汐 · 围读弯榻',y,[[x,z]]);
   rect(x,z,3.333,1.063,y,y+1.334,'seat');
   rect(x-1.145,z+1.306,1.054,1.604,y,y+1.299,'seat');
   elliptic45(-1.313,y,-.24,2.475,2.026,0x8ba0a1,0xd8dccb);
   // Side-lit table with a ceramic foot and two volumes that can be read
   // from the seated trip. Only the arm of the bench faces the aisle.
   const u=-1.165,v=.046;
   rect(u,v,1.702,1.103,y,y+.498,'seat');
   vessel(room,u,y,v,[[.35,.021],[.462,.071],[.326,.136],[.27,.32],[.482,.437]],ink[2],rock,28,1.268,.956);
   curved(room,u,y+.451,v,1.721,.099,1.142,.428,ivory,rock,11);
   curved(room,u,y+.395,v,1.665,.019,1.029,.369,brass,brushed,9);
   codex45(u+.123,y+.501,v,0,1);
   for(let j=0;j<2;j++)books(u-.528,y+.501+.061*j,v+.047,.369,.272,j?ink[4]:ink[2],-.031+j*.167);
   // Two hinged halves of a brass reading lamp in the shape of a page.
   for(let j=0;j<19;j++){
    const a=j/18,b=(j+1)/18;
    const q=(t,s,k)=>[u+1.235*(2*t-1),y+2.572+.298*sin(t*PI)+.041*abs(s)+k,v+.412*s+.169*sin(t*PI*2)];
    room.face(q(a,-1,0),q(b,-1,0),q(b,1,0),q(a,1,0),0xffdc99,luminous);
    for(let sign of sides){
     beam(close,q(a,sign,0),q(b,sign,0),.029,.039,brass,brushed);
     if(j===3||j===15){
      const P=q(a,sign,0);
      close.pole(P,[P[0],y+3.776,P[2]],.008,brass,brushed,5)
     }
    }
   }
   lamp(u,y+2.54,v,.612);
   salon45(.462,y,.183,'围读湾岸小志',1.09,[
    ['沿海小志 · 风与鸟',[u+.123,y+1.356,v-.244],[u+.123,y+.556,v],43],
    ['转角藏书',[.749,y+1.471,1.484],[2.112,y+1.49,.389],57],
    ['坐榻望海',[-2.918,y+1.366,-1.268],[-.044,y+1.635,5.113],68]
   ],{next:'翻看'})
  }
  function folding45(y){
   // Four separate hinged leaves filled by ONE continuous botanical painting.
   const nodes=[[1.714,-2.145],[2.176,-1.126],[1.816,-.136],[2.366,.826],[2.118,1.767]];
   for(let k=0;k<nodes.length;k++){
    const [x,z]=nodes[k],H=k===2?2.857:2.734;
    room.disc(x,y+H*.5,z,.043,H,walnut,wood,10);
    for(let h of [.091,.348,1.247,2.368,2.644]){
     close.disc(x,y+h,z,.053,.094,brass,brushed,10)
    }
    if(!k)continue;
    const [u,v]=nodes[k-1];
    line([u,v],[x,z],.094,y,y+2.714,'wall');
    const P=(t,h)=>[lerp(u,x,t),y+h,lerp(v,z,t)];
    for(let h of [.128,.422,2.597,2.674]){
     beam(room,P(0,h),P(1,h),.048,.063,walnut);
     if(h===.422||h===2.597)beam(close,P(0,h-.036),P(1,h-.036),.052,.009,gold,luminous)
    }
    for(let j=1;j<8;j++)beam(close,P(j/8,.152),P(j/8,.395),.009,.019,brass,brushed);
    page45(P(.024,.433),P(.976,.433),P(.976,2.591),P(.024,2.591),[(k-1)*239+2,3,239,506],true)
   }
   // Vessels on an open shadow shelf. Low returns leave the clear glass
   // between the back counter and the floating shelves.
   sideboard45(-1.325,y,-4.689,4.335,.839,.823,0xb97b5f);
   panelWall(-.754,y,-5.268,3.357,3.745,.124,0xefe1ce,rock);
   const n=43;
   for(let j=0;j<n;j++){
    const a=PI*j/n,b=PI*(j+1)/n;
    const q=(t,r,z)=>[-.755+cos(t)*r,y+1.511+sin(t)*r,-5.186+z];
    room.face(q(a,1.328,0),q(b,1.328,0),q(b,1.456,.045),q(a,1.456,.045),j%2?0xac684f:0xbb7b62,wood);
    beam(close,q(a,1.317,.018),q(b,1.317,.018),.025,.014,gold,luminous)
   }
   for(let j=0;j<2;j++){
    let h=y+1.494+j*.539;
    room.panel(-.75,h,-4.992,2.847-.65*j,.061,.441,walnut,wood);
    close.panel(-.75,h-.044,-4.912,2.686-.65*j,.014,.027,gold,luminous);
    if(!j){
     teaCups45(-.16,h+.031,-4.952,5,0xc98665);
     provision45(-1.649,h+.031,-4.941,.164,.358,0x8f4a37)
    }else for(let k of [-1,0,1])provision45(-.731+k*.496,h+.031,-4.955,.127,.269+.107*(k+1),k?ivory:0xc2785a)
   }
   flowers(-2.864,y+.842,-4.659,1.279,ivory);
   provision45(-1.892,y+.84,-4.653,.213,.54,0x61736c,true);
   teaCups45(-.22,y+.84,-4.559,4,0xbb775b)
  }
  function teaCircle45(y){
   folding45(y);
   const x=-1.23,z=.137;
   elliptic45(x,y,z,2.338,2.375,0xe7cfab,0x834038);
   const chairs=[[-2.87,.387,1.699],[-.922,-1.467,-.18],[.314,.883,-2.052]];
   model45('R','月轮 · 曲木花瓣椅',y,chairs);
   for(const [u,v,a] of chairs)rect(u,v,1.066,1.005,y,y+1.004,'seat',a);
   const r=.809;
   for(let k=0;k<5;k++){
    const v=(k-2)*.304;
    rect(x,z+v,2*sqrt(r*r-v*v),.312,y,y+.558,k===2?'seat':'table')
   }
   vessel(room,x,y,z,[[.333,.017],[.408,.057],[.432,.122],[.297,.325],[.446,.449],[.744,.472],[r,.509],[r,.542],[.777,.559],[0,.559]],ivory,rock,38);
   for(let r of [.732,.779])close.hoop(x,y+.558,z,r,.008,brass,brushed,'y',45);
   teaSet(x,y+.56,z);
   const drink=new T.MeshPhongMaterial({color:0x874a19,shininess:82});
   const cup=new T.Mesh(new T.CircleGeometry(.058,22),drink);
   cup.name='屏前茶汤';cup.rotation.x=-PI/2;cup.position.set(x+.084,y+.721,z-.139);
   fine.parent.add(cup);steam(worldAt(x+.084,y+.734,z-.139),.72);
   // Five curved paper petals lit from below the circular ceiling reveal.
   for(let j=0;j<5;j++){
    let a=j*TAU/5;
    const p=(t,k)=>[x+cos(a)*(.14+.771*t)-sin(a)*k*.263*sin(t*PI),
     y+2.621+.221*t-.198*sin(PI*t)+.094*k*k*sin(PI*t),z+sin(a)*(.14+.771*t)+cos(a)*k*.263*sin(t*PI)];
    for(let k=0;k<10;k++){
     for(let e of sides)room.face(p(k/10,0),p((k+1)/10,0),p((k+1)/10,e),p(k/10,e),j%2?0xffdfb5:0xffefc6,luminous);
     beam(close,p(k/10,0),p((k+1)/10,0),.022,.016,brass,brushed)
    }
    const q=p(.772,0);close.pole(q,[q[0],y+3.775,q[2]],.008,brass,brushed,5)
   }
   room.disc(x,y+2.628,z,.156,.07,brass,brushed,20);lamp(x,y+2.392,z,.684);
   salon45(-1.161,y,1.671,'屏前茶叙',1.064,[
    ['桂花乌龙 · 观汤色',[x+.59,y+1.119,z+.624],[x+.016,y+.73,z],52],
    ['白桃煎茶 · 看海棠夹绢',[-2.712,y+1.179,.343],[2.052,y+1.364,-.111],53],
    ['晚焙红茶 · 窗前小坐',[-.914,y+1.174,-1.398],[-1.472,y+1.11,4.927],61]
   ],{change:i=>drink.color.set([0x8a5422,0xa29137,0x863b1f][i]),clear:()=>drink.color.set(0x794518),next:'换茶'})
  }
  function head45(x,y,z){
   // New full-height backs sit on the room side of the retained service wall.
   const u=z-1.746;
   room.panel(x,y+1.865,u,5.32,3.744,.12,variant===1?0xd4d3c8:0xf1e0c6,rock);
   if(variant===1){
    // A nautical chart, an indigo upholstered half-wall and two reading
    // sconces, independent of the writing gallery on the opposite side.
    for(let j=-4;j<=4;j++){
     const h=1.247+.356*cos(j*.364);
     close.panel(x+.491*j,y+h*.5+.121,z-1.381,.483,h,.186,ink[2],fabric,.081);
     room.panel(x+.491*j,y+h+.134,z-1.373,.419,.013,.063,brass,brushed)
    }
    inset45(x,y+2.58,u+.071,2.094,1.576,[4,516,631,504]);
    for(let a of sides){
     const X=x+1.92*a;
     for(let j=0;j<7;j++)room.panel(X+.123*(j-3),y+2.56,u+.138,.051,2.182,.142,ash,wood);
     close.panel(X,y+3.354,u+.177,.971,.021,.104,gold,luminous);
     room.panel(X,y+1.582,z-1.237,.278,.436,.057,smoke,brushed,.023);
     close.pipe([[X,y+1.517,z-1.22],[X,y+1.523,z-1.035],[X-a*.209,y+1.521,z-.953]],.017,brass,brushed,7,9);
     const bx=X-a*.209;
     vessel(close,bx,y+1.348,z-.953,[[.129,0],[.151,.041],[.073,.187],[.044,.194]],ink[2],brushed,17);
     close.disc(bx,y+1.348,z-.953,.125,.012,gold,luminous,16);
     lamp(bx,y+1.343,z-.953,.244)
    }
   }else{
    // Burnished clay relief with a grazing edge light and an irregular halo.
    porcelain45(x,y+2.256,u+.186);
    const f=(a,r,t)=>[x+cos(a)*r,y+2.256+sin(a)*r,u+t];
    for(let i=0;i<52;i++){
     const a=i*TAU/52,b=(i+1)*TAU/52;
     for(let j=0;j<4;j++){
      const p=(t,j)=>f(t,.021+.247*j,.159-.019*j+.025*sin(3*t+j*.71));
      close.face(p(a,j),p(b,j),p(b,j+1),p(a,j+1),[0xd19a73,0xe0b893,0xc37c60,0x99513c][j],rock)
     }
     beam(close,f(a,1.032,.118),f(b,1.032,.118),.026,.022,gold,luminous);
     beam(close,f(a,1.087,.094),f(b,1.087,.094),.012,.016,brass,brushed)
    }
    for(let a of sides){
     room.panel(x+a*1.083,y+.907,z-1.346,2.129,1.255,.203,ink[1],fabric,.096);
     for(let j=0;j<9;j++){
      let bx=x+a*(1.354+.12*j),h=1.284-.418*cos(j*.686);
      room.panel(bx,y+2.28,u+.107,.084,h,.063,j%3?0xb87454:0xd59771,rock,.024)
     }
     const bx=x+a*1.954,k=z-.999;
     close.pole([bx,y+3.77,k],[bx,y+1.379,k],.008,brass,brushed,6);
     vessel(room,bx,y+1.264,k,[[.07,0],[.166,.054],[.183,.153],[.141,.227],[.059,.333]],0xffdb9c,luminous,18);
     for(let j=0;j<4;j++)close.hoop(bx,y+1.337+j*.041,k,.182,.007,brass,brushed,'y',18);
     lamp(bx,y+1.3,k,.35)
    }
   }
  }
  function landing45(y){
   // A real wing wall separates the rear service passage. Both clearances
   // remain accessible from the western return, including from the stairs.
   panelWall(4.779,y,-2.269,6.681,rise-.38,.174);
   if(variant===1)reading45(y);else teaCircle45(y)
  }
  function ground45(y){
   if(variant===0){
    // The sail canopy is tied to a central wooden spar and two bolt ropes.
    const x=7.85,H=y+2.883;
    for(let j=0;j<31;j++){
     const edge=(t,k)=>[x+1.554*t,H-.003-.147*(1-t*t)+.051*sin(t*8.56),.426*k-.171+.077*cos(t*PI)];
     const a=2*j/31-1,b=2*(j+1)/31-1;
     room.face(edge(a,1),edge(b,1),edge(b,-1),edge(a,-1),j%4?linen:0xe3d4bb,fabric);
     for(const e of sides)beam(close,edge(a,e),edge(b,e),.015,.016,ink[2],fabric)
    }
    for(const e of sides){
     const p=(v,d)=>[x+1.564*e+d,H-.036,1.309+v];
     for(let j=0;j<7;j++){
      let a=j*.035-.105;
      close.pipe([p(a,-.057),[x+1.561*e,y+1.471,1.274+a], [x+1.611*e,y+1.327,1.287+a]],.006,ash,fabric,5,6)
     }
     const u=x+1.543*e;
     for(let j=0;j<4;j++)close.hoop(u,y+1.382+.028*j,1.271,.224,.012,brass,brushed,'y',18);
     close.pole([u+.156*e,y+1.374,1.44],[u+.173*e,y+1.132,1.508],.009,ink[2],fabric,5);
     vessel(close,u+.173*e,y+1.056,1.508,[[.035,0],[.024,.074],[.032,.08],[.017,.123]],ink[2],fabric,10)
    }
   }else if(variant===1){
    // A shallow curving pocket on the reverse of the leather sofa.
    const x=-2.649,z=-1.677;
    for(let j=0;j<22;j++){
     const q=(t,k)=>[x+1.478*t,y+.368+.388*k+.063*t*t,z-.104*(1-t*t)*k];
     let a=j/11-1,b=(j+1)/11-1;
     close.face(q(a,0),q(b,0),q(b,1),q(a,1),0x3b6071,fabric);
     beam(close,q(a,1),q(b,1),.013,.016,brass,brushed);
     if(j%4===1)beam(close,q(a,1),q(a,.015),.02,.016,0xc39768,wood)
    }
    for(let e of sides)close.panel(x+e*1.48,y+.594,z,.028,.42,.127,brass,brushed);
    for(let j=0;j<3;j++){
     const u=x-.763+j*.274;
     close.panel(u,y+.781,z-.005,.238,.353,.039,ink[j+1],fabric,0,[-.138,0,j*.069]);
     close.panel(u,y+.912,z-.044,.159,.009,.006,ivory,plain)
    }
   }else{
    ceramic45(y);
    // Welt around each low seat cushion, conforming to its bevel.
    for(let j=0;j<3;j++){
     const v=-1.302+j*1.152;
     for(let t of sides){
      close.pole([-3.941,y+.558,v+.416*t],[-3.195,y+.558,v+.416*t],.008,0xb7805a,fabric,5);
      const q=a=>[-3.201+.161*sin(a),y+.403+.161*cos(a),v+.416*t];
      for(let i=0;i<9;i++)beam(close,q(i*PI/18),q((i+1)*PI/18),.011,.011,0xb98356,fabric)
     }
     close.panel(-3.042,y+.409,v,.008,.016,.836,0xb7805a,fabric)
    }
    // A restrained, hand-thrown flower frog on the long stone table.
    vessel(close,-2.622,y+.514,-.482,[[.087,0],[.162,.041],[.175,.092],[.131,.121],[.117,.101],[.103,.062]],0x8a4a34,rock,18);
    for(let k of [-1,0,1]){
     const q=(a)=>[-2.622+.196*a*k+.09*sin(a*2),y+.578+a*(.486+.129*k),-.48+.102*a*k];
     close.pipe([q(0),q(.51),q(1)],.005,0x5d7042,plain,5,8);
     for(let t of [-1,1]){
      const p=(a,b)=>{let [u,h,v]=q(.59);return[u+.133*a*t,h+.15*a,v+b*.048*sin(a*PI)]};
      for(let j=0;j<5;j++)close.face(p(j/5,-1),p((j+1)/5,-1),p((j+1)/5,1),p(j/5,1),0x698051,plain)
     }
     close.bulb(...q(1),.028,.055,.029,ivory,rock)
    }
   }
  }
  function upperLinen45(x,y,z){
   // The colours follow the house, but the upstairs runners are cut to the
   // actual edge of the mattress instead of repeating the ground-floor set.
   const sea=variant===1;
   const front=(t,k)=>{
    const h=.825+.009*sin(4.14*t)+.007*sin(k*PI);
    return [x+1.38*t,y+h,z-.17+.347*k+.044*t*t]
   };
   for(let j=0;j<32;j++){
    let a=j/16-1,b=(j+1)/16-1;
    room.face(front(a,0),front(a,1),front(b,1),front(b,0),linen,fabric);
    beam(close,front(a,1),front(b,1),.017,.021,sea?ink[1]:ink[3],fabric)
   }
   if(sea){
    // The seaside quilt folds over both edges. Compression at each stitch
    // keeps the ivory diamonds legible under very oblique light.
    const pt=(t,k)=>[x+1.412*t,y+.841+.016*(.5+.5*cos(t*PI*12)*cos(k*PI*2.5)),z+.714+.417*k+.026*sin(t*4.14)];
    for(let j=0;j<48;j++){
     const a=j/24-1,b=(j+1)/24-1;
     for(let i=0;i<10;i++){
      let c=i/5-1,d=(i+1)/5-1;
      close.face(pt(a,c),pt(a,d),pt(b,d),pt(b,c),0x86adb8,fabric)
     }
     for(let sign of sides){
      for(let f of [.818,.938]){
       const u=pt(a,f*sign),v=pt(b,f*sign);
       u[1]+=.004;v[1]+=.004;
       beam(close,u,v,.01,.008,linen,fabric)
      }
     }
    }
    for(let sign of sides){
     const u=x+1.42*sign;
     room.panel(u,y+.645,z+.718,.038,.405,.855,0x81a5b1,fabric,.018);
     for(let f of [-.389,-.341,.341,.389])close.panel(u+.022*sign,y+.625,z+.718+f,.01,.364,.013,linen,fabric);
     const v=x+.599*sign;
     close.pole([v-.394,y+1.03,z-.357],[v+.394,y+1.03,z-.357],.113,ink[2],fabric,16);
     for(let e of sides)close.pole([v+.318*e,y+1.03,z-.357],[v+.342*e,y+1.03,z-.357],.115,ivory,fabric,16)
    }
   }else{
    const edge=(t,k)=>{
     const s=t<.79?t/.79:1,fall=max(0,(t-.79)/.21);
     return [x-.318+1.745*s+.019*fall,y+.851+.014*cos(k*21+t)-.441*fall,z+.786+.434*k+.184*(s-.45)+.032*sin(4*t)]
    };
    for(let j=0;j<18;j++){
     let a=j/9-1,b=(j+1)/9-1;
     for(let f of [[0,.317],[.317,.639],[.639,.79],[.79,1]]){
      const [u,v]=f;
      close.face(edge(u,a),edge(u,b),edge(v,b),edge(v,a),j%5===0?0xb89669:j%3===0?0x6d7567:0x747e6b,fabric)
     }
     const q=edge(1,a);
     fine.pole(q,[q[0],q[1]-.062,q[2]+.013],.007,ink[3],fabric,5)
    }
    room.panel(x,y+.991,z-.269,1.282,.277,.279,0xb87858,fabric,.113,[-.309,0,0]);
    for(let sign of sides)close.panel(x+sign*.513,y+.977,z-.137,.027,.169,.034,0xebc38a,fabric,0,[-.315,0,0])
   }
  }
  function studioCabinet45(y){
   // Flat files for watercolours, with a slotted drying rack for the larger
   // boards. Frames are individual, their paper floats inside the mouldings.
   const x=-1.581,z=-4.841;
   sideboard45(x,y,z,3.781,.932,.972,0x97735a,wood,2.148);
   for(let j of [-1,0,1])for(let k=0;k<5;k++){
    const u=x+j*1.164,h=y+.246+.128*k;
    close.panel(u,h,z+.512,1.115,.115,.051,k%2?0xbd9171:0xb69071,wood);
    for(let sign of sides)close.panel(u+.348*sign,h+.015,z+.546,.157,.016,.041,brass,brushed)
   }
   for(let j=0;j<8;j++){
    const u=x-1.592+j*.144,ang=.138+.057*sin(j*3.8),h=.806+.314*hash(j,4);
    room.panel(u+.071,y+.933+h*.5,z,.079,h,.732,j%2?0xa36b45:ash,wood,0,[0,0,-ang]);
    close.panel(u+.069,y+.935+h*.5,z+.008,.046,h-.086,.774,linen,fabric,0,[0,0,-ang]);
    room.panel(u,y+.997,z,.047,.132,.922,walnut,wood)
   }
   // A glaze test board, matte to glazed, on an easel rail.
   const a=x+.748;
   room.panel(a,y+1.473,z-.192,1.69,1.093,.116,walnut,wood);
   close.panel(a,y+1.485,z-.123,1.616,1.013,.044,ivory,rock);
   const samples=[0xc69366,0xb05741,0x893931,0x55766e,0x638d91,0x34596c];
   for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const px=a+(i-2.5)*.257,H=y+1.181+.302*j;
    const c=new T.Color(samples[i]).lerp(new T.Color(0xf5e0c8),j*.216).getHex();
    const o=profile('sample45',()=>new T.CylinderGeometry(.099,.103,.038,16));
    close.primitive(o,px,H,z-.075,1,1,1,c,j===0?rock:brushed,[Math.PI/2,0,0]);
    close.panel(px,H-.121,z-.082,.114,.011,.039,brass,brushed)
   }
   for(let j=0;j<4;j++)provision45(a-.57+j*.351,y+.936,z+.233,.108,.172+.059*hash(j,7),samples[j],true);
   // Glaze brushes planted in an actual recessed ceramic cup on the worktop.
   const u=3.499,v=-4.428,H=y+.813;
   vessel(close,u,H,v,[[.059,0],[.084,.017],[.096,.204],[.106,.225],[.089,.225],[.076,.047]],0x874c36,rock,18);
   for(let j=0;j<8;j++){
    const a=j*2.4,h=.382+.139*hash(j,9);
    const p=(t)=>[u+cos(a)*(.013+t*.133),H+t*h,v+sin(a)*(.013+t*.133)];
    close.pole(p(.138),p(.87),.009,j%3?oak:ink[2],wood,6);
    close.pole(p(.87),p(.943),.012,brass,brushed,6);
    close.pole(p(.94),p(1.027),.014,j%2?walnut:ink[4],fabric,7)
   }
   stillLife45(y);
   const bx=4.231;
   curved(close,bx,H,v,.791,.041,.532,.144,0xeaddbd,rock);
   for(let j=0;j<6;j++)close.disc(bx+.213*(j%3-1),H+.029,v+.092*(j<3?-1:1),.079,.027,samples[j],brushed,16)
  }
  function studioBench45(x,y,z){
   // A low, armless settlement bench clears the view towards the easel.
   rect(x,z,3.82,.99,y,y+.845,'seat');
   for(let j of [-1,0,1]){
    const X=x+1.229*j;
    for(let t of sides)beam(room,[X,y+.03,z+.389*t],[X,y+.363,z-.262*t],.093,.118,walnut);
    room.panel(X,y+.458,z,1.207,.212,.916,ink[j?0:1],fabric,.089);
    close.panel(X,y+.466,z+.454,1.141,.014,.016,ink[2],fabric);
    for(let k=0;k<6;k++)close.panel(X-.456+k*.181,y+.593,z-.411,.056,.862,.082,ash,wood,0,[-.13,0,0]);
    room.panel(X,y+.779,z-.269,1.148,.412,.196,j?0xd38f6f:0xa95543,fabric,.071,[-.166,0,0])
   }
   curved(room,x,y+.314,z,3.748,.11,.943,.125,walnut,wood);
   room.panel(x,y+.992,z-.459,3.688,.065,.096,ash,wood);
   close.panel(x,y+.993,z-.413,3.632,.022,.014,brass,brushed)
  }
  // These local moveable pieces have no global clock. They move only during
  // an active session, never write to a profile, and reset on every exit.
  function hinge45(name,x,y,z,draw){
   const g=group(name,home,x,y,z),m=model(g,false);
   draw(m);m.end();visibility(g,...worldAt(x,y,z),28);
   return g
  }
  function rigging45(y){
   // Stretched lampshade follows the pitched contour of the north sail.
   const light=(t,k)=>{
    const u=2*t-1;
    return [.139+u*2.332,y+2.633+.231*u*u+.091*k*sin(t*PI),.323+.286*k*sin(t*PI)+.149*sin(PI*u)]
   };
   for(let j=0;j<21;j++){
    const a=j/21,b=(j+1)/21;
    room.face(light(a,-1),light(b,-1),light(b,1),light(a,1),j%3?0xffe9b8:0xffd8a1,luminous);
    for(let k of sides)beam(close,light(a,k),light(b,k),.046,.03,oak);
    if(j%5===0)beam(close,light(a,-1),light(a,1),.015,.013,brass,brushed)
   }
   for(let t of [.104,.561,.914]){
    const p=light(t,0),u=(p[0]-1.82)/9.202,v=(p[2]+.24)/5.912,r=hypot(u,v);
    close.pole(p,[p[0],y+3.899+.86*(u*u-v*v)+.44*r*r*r,p[2]],.008,brass,brushed,6)
   }
   // The rope never extends into the stair return. Each step is a separate
   // length of the same line on the cleat; the display rebuilds on demand.
   const x=3.204,z=.314,h=y+.741;
   table(x,y,z,1.234,.86,.741,wood);rect(x,z,.696,.409,h,h+.247,'art');

   close.panel(x,h+.025,z,1.045,.048,.678,0x5a706b,fabric,.021);
   for(let e of sides){
    close.disc(x+.161*e,h+.111,z,.038,.136,brass,brushed,14);
    close.disc(x+.161*e,h+.057,z,.064,.023,brass,brushed,14)
   }
   close.pipe([[x-.311,h+.202,z],[x-.188,h+.182,z],[x+.188,h+.182,z],[x+.311,h+.202,z]],.029,brass,brushed,9,13);
   const rope=(u,v,f)=>[u,f,v];
   let route=[rope(-.425,-.216,.062),rope(.198,-.075,.07),rope(.234,0,.077),rope(.196,.076,.081),rope(-.173,.078,.082),rope(-.23,.013,.091),rope(-.209,-.065,.109)];
   const turns=[route,[route.at(-1),[-.128,.201,-.073],[.148,.219,.068],[.228,.169,.067],[.24,.122,-.016],[.175,.155,-.078],[-.172,.237,.074],[-.249,.182,.061],[-.233,.134,-.045]],
    [[-.233,.134,-.045],[-.131,.219,-.087],[.162,.252,.089],[.227,.214,-.012],[.206,.19,-.062],[.044,.203,-.09],[-.101,.254,.081],[-.323,.065,.24]]];
   const knots=turns.map((pts,i)=>hinge45('风帆 · 缆绳第'+(i+1)+'段',x,h,z,m=>{
    const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),false);
    const tube=curve.computeFrenetFrames(76,false);
    for(let k=0;k<3;k++){
     const path=[];
     for(let j=0;j<=76;j++){
      const t=j/76,theta=t*TAU*13+TAU*k/3;
      path.push(curve.getPointAt(t).addScaledVector(tube.normals[j],.0077*cos(theta)).addScaledVector(tube.binormals[j],.0077*sin(theta)).toArray())
     }
     m.pipe(path,.0087,k===2?0xba9564:ivory,fabric,5,77)
    }
   }));
   for(let k of sides)close.panel(x,h+.051,z+.291*k,.917,.007,.011,ink[3],fabric);
   const labels=['绕过缆桩','交叠成八字','回扣收紧'];
   const eye=[x+.228,h+.874,z+.528];
   salon45(3.136,y,1.389,'练习系缆',.934,labels.map((title,i)=>[title,eye,[x,h+.136,z],45]),{
    next:'下一步',change:i=>knots.forEach((o,k)=>{for(let m of o.children)m.visible=k<=i}),clear:()=>knots.forEach(o=>{for(let m of o.children)m.visible=true})
   })
  }
  function windLibrary45(y){
   // Between the two back supports, a shallow elm sideboard leaves the
   // approach to the central chairs and the full sundial route open.
   const x=.92,z=-4.062,h=y+.892;
   sideboard45(x,y,z,8.713,.892,.914,0xb49672);
   const lower=-3.286,upper=-.843;
   rect(-2.064,z,2.567,.576,h,y+2.836,'cabinet');
   rect(2.338,z,5.648,.102,y+2.49,y+3.106,'pendant');
   rect(3.77,z,.762,.766,h,h+.166,'art');
   for(const u of [lower,upper]){
    room.panel(u,y+1.864,z,.127,1.978,.56,oak,wood);
    trim.panel(u-.065,y+1.921,z+.222,.015,1.963,.028,brass,brushed)
   }
   // Library portal and a low reading sill; the centre stays open to the bay.
   for(let a of [1.454,2.791]){
    room.panel((lower+upper)/2,y+a,z,2.5,.092,.576,ash,wood);
    close.panel(-2.079,y+a-.064,z+.224,2.307,.027,.043,gold,luminous)
   }
   room.panel(-2.084,h+.271,z-.191,2.324,.532,.103,ink[2],wood);
   run45(-2.126,h+.003,z+.111,18,4,0,1.122);
   for(let j=0;j<4;j++)books(-2.869,y+1.503+j*.062,z,.481,.281,ink[j],-.23+j*.114);
   provision45(-1.22,y+1.502,z,.16,.402,ink[1]);
   close.panel(-2.075,y+2.938,z,1.966,.031,.188,brass,brushed);
   for(let e of sides)close.panel(-2.075+e*.946,y+3.073,z,.027,.32,.064,brass,brushed);
   // Two articulated reed valances, neither a wall nor a curtain over the view.
   for(let j=0;j<32;j++){
    const u=-.396+(j+.5)*.169,H=.394+.177*sin(j*.324+.5);
    const t=j<17?.093:-.093;
    room.panel(u,y+3.076-H*.5,z-.029,.148,H,.028,j%4?0xe4d4bb:0xb5c4bd,fabric,.011,[t,0,0]);
    close.panel(u,y+3.084-H,z-.029+H*.5*t,.145,.021,.023,brass,brushed)
   }
   room.panel(2.336,y+3.067,z-.026,5.639,.072,.098,walnut,wood);
   // A framed compass card, a turned pivot and balanced brass needle.
   const u=3.77;
   close.disc(u,h+.045,z,.393,.085,walnut,wood,36);
   close.disc(u,h+.093,z,.352,.021,ink[2],brushed,36);
   const points=[[[u,h+.105,z],1792,256]];
   for(let k=0;k<=48;k++){
    const a=TAU*k/48;
    points.push([[u+.303*cos(a),h+.105,z+.303*sin(a)],1792+249*cos(a),256+249*sin(a)])
   }
   editions45[0].push({points});
   // Continue the cardinal labels with engraved notches in the outer bezel.
   for(let k=0;k<64;k++){
    const a=k*TAU/64;
    close.panel(u+.329*sin(a),h+.108,z+.329*cos(a),.007,.009,k%8?.018:.036,k%8?brass:ivory,brushed,0,[0,a,0])
   }
   const needle=hinge45('晨汐 · 罗盘针',u,h+.134,z,m=>{
    m.disc(0,0,0,.034,.062,brass,brushed);m.disc(0,.036,0,.021,.011,ink[2],brushed,14);
    for(let k of sides){
     m.face([-.023,0,0],[0,.011,.171*k],[.023,0,0],[0,.019,.029*k],k<0?0xd86542:ivory,brushed)
    }
   });
   close.hoop(u,h+.1,z,.367,.019,brass,brushed,'y',40);
   codex45(2.678,h,z,1,0,-1);
   for(let j=0;j<2;j++){
    const xx=.516+j*.439;
    provision45(xx,h,z,.157,j?.51:.386,j?0x7a9a9d:ink[2],true)
   }
   teaCups45(1.663,h,z+.009,3,0x738f9c);
   const headings=[0,.75,1.57];
   salon45(3.482,y,-2.941,'转动罗盘找方位',1.124,
    ['船头正前 · 零度','转向左舷 · 四十三度','转向左舷 · 九十度'].map(t=>[t,[u+.031,h+.881,z+.31],[u,h+.123,z],55]),
    {next:'转针',change:j=>needle.rotation.y=headings[j],clear:()=>needle.rotation.y=0});
   // Inlaid deck grain stitches the chaise to the main bay at floor level.
   for(let k=0;k<3;k++){
    const a=2.192+k*.065,b=1.715+.071*k;
    const pt=t=>[4.484+a*cos(t),y+.018,.162+b*sin(t)];
    for(let j=0;j<49;j++)beam(close,pt(TAU*j/49),pt(TAU*(j+1)/49),.012,.017,k===1?0x628392:brass,brushed)
   }
   for(let k of sides){
    let p=4.319+k*.581;
    close.panel(p,y+.494,.87,.057,.012,1.31,ash,fabric)
   }
  }
  function moons45(y){
   // Sculpture installation behind the outer crescent. The oculus, opening
   // over the sofa, western approach and eastern chaise stay unobstructed.
   const pts=[[1.739,-4.295,.736,.348],[2.787,-4.131,.962,.428],[3.921,-3.709,.663,.372]];
   const pieces=[];
   for(let i=0;i<pts.length;i++){
    const [x,z,h,r]=pts[i];
    rect(x,z,2*r,2*r,y,y+h+2.02*r,'art');
    vessel(room,x,y,z,[[.84*r,.004],[r,.082],[.91*r,.177],[.821*r,h-.117],[r,h-.082],[r,h],[0,h]],i===1?walnut:ivory,i===1?wood:rock,22);
    foil45(close,x,y+h-.073,z,r+.003,.014,gold,luminous,22);
    const R=r*1.036;
    const ring=hinge45('月轮 · 烧陶月相',x,y+h+R*.948,z,m=>{
     const pt=(t,k,d)=>[R*k*cos(t)+R*(1-k)*.56,R*k*sin(t),d];
     for(let j=0;j<32;j++){
      const a=TAU*j/32,b=TAU*(j+1)/32;
      for(let k of [.683,.942]){
       m.face(pt(a,k,.048),pt(b,k,.048),pt(b,k+.027,.048),pt(a,k+.027,.048),k<.87?ink[3]:brass,brushed)
      }
      if(j%2===0){
       let mid=(a+b)*.5;
       m.face(pt(a,.785,.049),pt(mid,.89,.049),pt(b,.785,.049),pt(mid,.741,.049),0xe9d6ae,rock)
      }
      for(const v of [-1,1])m.face(pt(a,.587,v*.047),pt(b,.587,v*.047),pt(b,1,v*.047),pt(a,1,v*.047),i===0?ink[1]:i===1?0x9f4938:0xd49a62,rock);
      for(const r of [.587,1])m.face(pt(a,r,-.047),pt(a,r,.047),pt(b,r,.047),pt(b,r,-.047),r===1?ink[1]:brass,brushed)
     }
    });
    ring.rotation.z=-.57+i*.427;
    pieces.push(ring);
    // Socket, journal and a small white-gold inner disc support the mobiles.
    close.disc(x,y+h+.038,z,.12,.092,brass,brushed,14);
    const u=R*.434;
    close.pole([x,y+h,z-.103],[x,y+h+.952*R,z-.103],.014,brass,brushed,6);
    close.pole([x,y+h+.953*R,z-.104],[x,y+h+.953*R,z+.023],.016,brass,brushed,10);
    close.pole([x,y+h+.953*R,z+.014],[x,y+h+.953*R,z+.025],.037,ink[3],brushed,12);
    close.pole([x,y+h+.953*R,z-.146],[x,y+h+.953*R,z-.084],u,ivory,rock,21)
   }
   salon45(3.145,y,-3.008,'排列陶月相',.977,
    ['新月 · 迎向天窗','弦月 · 低悬','满月 · 对齐'].map(n=>[n,[2.826,y+1.576,-1.886],[2.822,y+1.132,-4.11],51]),
    {next:'拨动',change:i=>pieces.forEach((p,j)=>p.rotation.z=i===0?-.57+j*.427:i===1?-1.53-.128*j:PI),clear:()=>pieces.forEach((p,j)=>p.rotation.z=-.57+j*.427)})
  }
  function drying45(y){
   for(let e of sides)stool(1.48+e*1.124,y,2.926,.351);
   // A covered working tea pantry behind the original ceremonial table.
   const z=-3.01,h=y+.87;
   sideboard45(.727,y,z,8.194,.87,1.026,0x60523e);
   const span=(t,h,d=0)=>[.645+5.286*t,y+h,z+.132+.255*t*t+d];
   for(let j=0;j<34;j++){
    let a=j/17-1,b=(j+1)/17-1;
    const v=(t,k)=>span(t,3.153-.327*(1-t*t)+k);
    beam(room,v(a,0),v(b,0),.094,.106,walnut);
    beam(close,v(a,-.052),v(b,-.052),.039,.024,gold,luminous)
   }
   for(let t of [-1,1])beam(room,span(t,3.153),[.628+5.916*t,y+3.223,-3.136],.112,.136,walnut);
   for(let j of [-1,0,1]){
    let t=j*.642,X=span(t,0)[0],Z=span(t,0)[2];
    lantern(X,y+3.153-.327*(1-t*t),Z,.242,.631+j*.106)
   }
   const kx=-1.58;
   rect(kx,z,.772,.574,h,h+.479,'art');
   rect(.819,z,1.346,.322,h,h+.312,'art');
   rect(3.081,z,2.246,.714,h,h+.567,'art');
   curved(close,kx,h+.032,z,.877,.066,.623,.146,ash,wood);
   close.panel(kx,h+.068,z,.703,.009,.496,0xc4b69d,fabric);
   model45('T','茶厅 · 弓柄青釉壶',h+.073,[[kx,z,.798]]);
   codex45(-.624,h,z,2,3,-1);
   // Hinged inspection lids on a separate tray. Only the chosen leaf is open.
   const carrier=group('茶厅 · 茶罐合页',home,0,h+.216,z-.14);
   visibility(carrier,...worldAt(.81,h+.216,z),33);
   const proto=model(new T.Group(),false);
   proto.disc(0,.018,.14,.154,.035,oak,wood,28);
   proto.disc(0,.055,.14,.046,.057,brass,brushed,18);
   for(let f of [-.001,.036]){
    proto.hoop(0,f,.14,.142,.005,brass,brushed,'y',24);
    proto.hoop(0,f,.14,.113,.004,walnut,wood,'y',23)
   }
   const covers=proto.end().children.map(m=>{
    const o=new T.InstancedMesh(m.geometry,m.material,3);
    o.name='茶样提盖';o.receiveShadow=true;carrier.add(o);return o
   });
   const present=i=>{
    for(const m of covers){
     centers.forEach((x,k)=>m.setMatrixAt(k,new T.Matrix4().makeRotationX(i===k?-1.784:0).setPosition(x,0,0)));
     m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()
    }
   };
   const centers=[.321,.813,1.305];
   for(let i=0;i<3;i++){
    const x=centers[i];
    vessel(room,x,h,z,[[.131,0],[.148,.027],[.145,.197],[.139,.215],[.127,.215],[.126,.045]],i===1?ink[1]:0xdbc8a6,rock,20);
    close.disc(x,h+.164,z,.124,.021,0x665034,plain,18);
    for(let j=0;j<53;j++){
     const a=j*2.3999+.618*i,r=.107*sqrt(j/53),t=a+.533*sin(j*2.552);
     const f=(k,e)=>{
      const L=.027*k,C=.0091*(1-k*k)*e+.0032*sin(k*3);
      return [x+cos(a)*r+cos(t)*L-sin(t)*C,h+.181+.0027*e+.007*k*k+.011*sin(j*.648),z+sin(a)*r+sin(t)*L+cos(t)*C]
     };
     for(let k=0;k<3;k++)for(let e of sides){
      const a=k/1.5-1,b=(k+1)/1.5-1;
      fine.face(f(a,0),f(b,0),f(b,e),f(a,e),e>0?[0x69803a,0x79532e,0x503421][i]:[0x99a55b,0x9a7349,0x75503b][i],plain)
     }
    }
    // A cotton label just outside the jar curvature.
    const mark=(a,b)=>[x+.114*a,h+.106+.114*b,z+.149];
    close.panel(x,h+.106,z+.147,.115,.115,.0034,0xefe9d1,plain);
    page45(mark(-.5,-.5),mark(.5,-.5),mark(.5,.5),mark(-.5,.5),[1864,527+163*i,154,154]);
    for(let k of [.036,.179])foil45(fine,x,h+k,z,.149,.009,brass,brushed,20);
   }
   present(-1);
   for(let j=0;j<2;j++){
    const x=2.437+j*1.312;
    curved(room,x,h+.102,z,.971,.204,.714,.118,oak,wood);
    for(let n=0;n<2;n++){
     let H=h+.209+n*.164;
     vessel(close,x,H,z,[[.322,0],[.323,.132],[.337,.153],[.304,.156],[.291,.115],[.29,.019]],ash,wood,24);
     for(let k=-4;k<=4;k++)close.panel(x+.066*k,H+.089,z,.054,.015,2*sqrt(.087-.066*.066*k*k),oak,wood);
     if(n)for(let k=0;k<9;k++){
      let a=k*TAU/9;
      close.bulb(x+.19*cos(a),H+.125,z+.19*sin(a),.073,.064,.062,j?0xe3c893:0xbfc697,fabric)
     }
    }
   }
   flowers(-2.871,h,z,.862,0xffc871);
   const p=i=>[[centers[i]+.123,h+.722,z+.622],[centers[i],h+.208,z-.016],51];
   salon45(.766,y,-2.043,'揭盖看茶样',.921,['轻焙 · 清香','中焙 · 花果香','足焙 · 熟香'].map((q,i)=>[q,...p(i)]).concat([
    ['手作提梁壶',[kx+.146,h+.542,z+.785],[kx-.041,h+.203,z],49],
    ['焙火札记',[-.624,h+.734,z+.314],[-.624,h+.067,z],47]
   ]),{next:'换一盏',change:present,clear:()=>present(-1)});
   // The former row of free stools has a real outward-facing tasting bar.
   rect(-9.427, .064,.846,2.926,y,y+.788,'seat');
   curved(room,-9.427,y+.73, .064,.843,.119,2.926,.206,walnut,wood);
   for(let k of sides){
    room.panel(-9.447,y+.358,.064+1.131*k,.632,.728,.136,ash,wood);
    close.panel(-9.287,y+.129,.064+1.131*k,.107,.021,.145,brass,brushed)
   }
   for(let j=-1;j<=1;j++){
    let v=.064+j*.957;
    close.panel(-9.426,y+.801,v,.693,.017,.711,ink[1],fabric);
    teaCups45(-9.442,y+.811,v,2,0xa7b48d,PI*.5)
   }
  }
  function quiet45(y){
   shells45(y);
   // Three woven platforms. Each mat is contained under its own treatment
   // table; no change in floor surface or raised thresholds in the aisle.
   for(let i=0;i<3;i++){
    let x=-1.22+2.53*i;
    curved(room,x,y+.012,.373,1.89,.022,3.637,.432,0xded8c0,fabric);
    for(let e of sides){
     for(let k=0;k<3;k++){
      room.panel(x+e*(.817+.034*k),y+.026,.373,.017,.006,2.977,k===1?ink[2]:0x759c91,fabric)
     }
     close.panel(x,y+.027,.373+1.677*e,1.411,.006,.029,0x759c91,fabric)
    }
   }
   // A shallow splashback behind the preparation island. The open intervals
   // between its two short wings still frame the horizon from every bed.
   const z=-3.611;
   const wave=(u,k)=>[.527+3.229*u,y+.176+k*(.722+.409*(1-cos(PI*u))+.105*sin(u*6.1)),z+.23*(1-u*u)];
   for(let j=0;j<38;j++){
    const a=j/19-1,b=(j+1)/19-1;
    line([wave(a,0)[0],wave(a,0)[2]],[wave(b,0)[0],wave(b,0)[2]],.123,y,wave((a+b)/2,1)[1],'wall');
    for(const k of [0,.5]){
     const p=(u,k)=>[wave(u,0)[0],y+(wave(u,1)[1]-y)*k,wave(u,0)[2]];
     room.face(p(a,k),p(b,k),p(b,k+.5),p(a,k+.5),j%2?0x92a9a5:0x9eb7af,k>0?veil:rock)
    }
    beam(room,wave(a,1),wave(b,1),.097,.082,ash,wood);
    const glow=u=>{const [x,h,v]=wave(u,1);return[x,h-.071,v+.015]};
    beam(close,glow(a),glow(b),.028,.013,gold,luminous);
    if(j%2===0)close.pole(wave(a,.003),wave(a,1),.022,brass,brushed,6)
   }
   for(let sign of [-1,1]){
    const x=.527+3.229*sign;
    room.disc(x,y+.887,z,.085,1.774,ash,wood,12);
    close.disc(x,y+1.763,z,.097,.125,brass,brushed,15)
   }
   // A foot-wash basin beside the original service table. The spout is
   // integral to the mixer, well clear of the treatment view.
   const bx=-1.977,bz=-2.512;
   rect(bx,bz,1.338,1.108,y,y+.854,'seat');
   vessel(room,bx,y,bz,[[.47,.006],[.537,.076],[.438,.273],[.417,.476],[.534,.528],[.551,.61],[.533,.658],[.476,.65],[.413,.551],[.376,.393]],0xe5d9c5,rock,28,1.214,.918);
   close.disc(bx,y+.402,bz,.042,.021,brass,brushed,14);
   stillWater(bx,y-.046,bz,.529,.401);
   for(let t of [.136,.158])foil45(close,bx,y+t,bz,.484,.011,brass,brushed,28,1.214,.918);
   foil45(close,bx,y+.636,bz,.544,.011,0x7a9994,rock,28,1.214,.918);
   close.pipe([[bx,y+.03,bz-.55],[bx,y+.833,bz-.55],[bx,y+.904,bz-.428],[bx,y+.903,bz-.112],[bx,y+.841,bz-.082]],.023,brass,brushed,8,17);
   for(let a of sides)close.disc(bx+a*.19,y+.691,bz-.442,.039,.114,brass,brushed,12);
   let p=[5.128,6.827];
   const chairs=p.map((x,j)=>[x,.514,(j?-.097:.089)]);
   model45('M','水疗亭 · 蒸弯舒展榻',y,chairs);
   for(let [x,z,a] of chairs)rect(x,z,.924,2.376,y,y+1.056,'seat',a);
   const x=5.979,v=.236,h=y+.594;
   rect(x,v,.652,.673,y,h,'seat');rect(x,v,.382,.382,h,h+.433,'art');
   vessel(room,x,y,v,[[.214,0],[.297,.023],[.163,.254],[.184,.361],[.311,.528],[.337,.577],[.33,.594],[0,.594]],ivory,rock,23);
   close.disc(x,h+.032,v,.214,.061,brass,brushed,22);
   close.disc(x,h+.071,v,.174,.034,smoke,brushed,21);
   close.pole([x,h+.053,v],[x,h+.26,v],.012,brass,brushed,8);
   const pearl=hinge45('潮息 · 呼吸光珠',x,h+.297,v,m=>{
    m.bulb(0,0,0,.108,.108,.108,gold,luminous);
    m.hoop(0,0,0,.146,.009,brass,brushed,'y',27)
   });
   for(const [u,f,a] of chairs){
    const q=field45(u,y,f,1,1,a);
    for(let i=-4;i<=4;i++)room.panel(...q(.126*i,.011,0),.119,.019,2.669,i%2?ash:0xcfb79c,wood,0,[0,a,0]);
    for(let s of sides)beam(close,q(.586*s,.022,-1.332),q(.586*s,.022,1.332),.012,.014,brass,brushed)
   }
   const views=['潮息 · 慢','潮息 · 稍快'].map(t=>[t,[x-.566,h+.711,v+.607],[x,h+.286,v],41]);
   views.push(['舒展 · 看向海面',[5.062,y+1.274,-.319],[4.499,y+1.612,7.241],67]);
   salon45(5.244,y,2.081,'潮息舒展练习',1.101,views,{
    next:'换节奏',note:'观察光珠随潮起伏，按 Q 换节奏或看海，按 E 起身。',
    tick(i,t){
     const pulse=.5-.5*cos(t*TAU/(i?5.6:8.1));
     pearl.scale.setScalar(i===2?1:.741+.551*pulse)
    },clear(){pearl.scale.setScalar(1)}
   })
  }
  function decks45(y){
   if(variant===0)rigging45(y);
   else if(variant===1)windLibrary45(y);
   else if(variant===2)moons45(y);
   else if(tea)drying45(y);else quiet45(y)
  }
  function infuse45(y){
   // Front fittings are confined to the dessert island so a visitor sees
   // the new cut pastry before reaching the existing shop and price labels.
   const x=2.144,z=-1.885;
   for(let j=-1;j<=1;j++){
    const u=x+j*.567,r=j?.16:.207;
    close.hoop(u,y+1.103,z,r+.006,.007,brass,brushed,'y',24);
    fine.disc(u,y+1.107,z,r*.942,.009,linen,plain,21);
    for(let k=0;k<4;k++){
     const a=k*PI*.5+.361;
     const p=(q,f)=>[u+cos(a)*q*r*.93-sin(a)*f*r*.183,y+1.115+.043*sin(q*PI),z+sin(a)*q*r*.93+cos(a)*f*r*.183];
     for(let s of sides)close.face(p(0,0),p(.51,s),p(1,0),p(.51,0),0x78884f,plain)
    }
    fine.hoop(u,y+1.346,z,.046,.009,brass,brushed,'z',17)
   }
   // Twin recessed rails and a fine bar of light on the tea-dyed pelmet.
   for(let h of [2.906,3.669])close.panel(0,y+h,-.793,4.049,.019,.016,brass,brushed);
   close.panel(0,y+2.941,-.791,4.011,.011,.022,gold,luminous);
   const V=(u,k)=>[u,y+2.741+.182*k,-.78];
   for(let j=-3;j<=3;j++){
    const a=.581*j;
    for(let k of [-1,0,1]){
     const X=a+k*.023;
     close.pole(V(X,.434),V(X,1),.0041,0xd9bf8b,fabric,5);
     close.pole(V(X,.184),V(X,.463),.009,ink[3],fabric,5)
    }
    for(let i=0;i<10;i++){
     const angle=i*PI/5;
     close.pole([a+.087*cos(angle),y+3.313+.087*sin(angle),-.794],[a+.111*cos(angle),y+3.313+.111*sin(angle),-.794],.004,gold,luminous,4)
    }
   }
   // On the prep side, tie the body to the actual jar lids. The cotton cord
   // wraps under the shoulder and carries a stamp at the front.
   for(let k=0;k<4;k++)for(let j=0;j<13;j++){
    const z=-3.825+j*.657,r=.137+.055*hash(k,j),v=y+.562+k*.629;
    foil45(close,8.527,v+r*1.679,z,r+.002,.013,0xcda565,fabric,10);
    close.panel(8.514-r,v+r*1.348,z,.006,r*.69,.01,brass,brushed);
    close.panel(8.509-r,v+r,z,.008,.054,.054,(j+k)%2?0x926247:0x315543,plain,0,[.785,0,0])
   }
   for(let j=0;j<3;j++){
    const z=-2.91+2.967*j;
    close.panel(4.779,y+.926,z,.644,.022,.593,0x758264,fabric);
    if(!j)teaCups45(4.774,y+.939,z,2,0x75907a);
    if(j===1)codex45(4.782,y+.938,z,2,1);
    if(j===2)provision45(4.776,y+.936,z,.151,.296,0x995936,true)
   }
  }
  function mineral45(y){
   // Recessed mineral striations around the reception plinth and two narrow
   // brushed collars on its existing top. Nothing projects into the aisle.
   const x=1.878,z=-1.847;
   for(let i=0;i<22;i++){
    const p=(t,k)=>[x+.677*t,y+.26+.167*k+.048*sin(3*t+k),z-.438+.258*pow(abs(t),4)];
    const a=(i-11)/11,b=a+1/11;
    for(let k of [0,1,2])beam(close,p(a,k),p(b,k),.013,.009,k===1?brass:0x8b7663,brushed)
   }
   for(let i of [-1,1]){
    let u=x+.49*i;
    close.disc(u,y+.19,z-.337,.036,.354,brass,brushed,12);
    close.panel(u,y+.407,z-.342,.022,.493,.033,gold,luminous)
   }
   // Light reeds beside the mineral stack are mounted to the inner face
   // of the original slat wall, leaving the ledger and kiosk untouched.
   for(let i=0;i<6;i++){
    const u=2.532,v=-1.245+i*.247;
    const p=(k,t)=>[u-.075*sin(t*PI)+k*.053,y+.173+t*(2.111+.427*sin(i)),v+.069*t];
    for(let j=0;j<11;j++){
     beam(close,p(0,j/11),p(0,(j+1)/11),.013,.015,brass,brushed)
    }
    const [X,H,Z]=p(0,1);
    close.bulb(X,H,Z,.038,.163,.051,0xffe5b3,luminous)
   }
  }
  function mineralUpper45(y){
   // The upper quiet suite uses stone relief instead of a duplicate print.
   // Staggered plaster courses silhouette a disc left open behind a tree.
   const x=5.846,z=-1.376;
   curved(room,x,y+1.988,z,4.203,2.016,.129,.054,0xf1e4d2,rock);
   const d=(u,h,k)=>[x+u,y+h,z+k];
   const cx=.743,H=2.27;
   close.pole(d(cx,H,.079),d(cx,H,.107),.597,0x649189,rock,44);
   const sun=(a,r)=>d(cx+cos(a)*r,H+sin(a)*r,.118);
   for(let j=0;j<47;j++)beam(close,sun(TAU*j/47,.636),sun(TAU*(j+1)/47,.636),.026,.014,gold,luminous);
   for(let r of [.428,.483,.546]){
    for(let i=0;i<33;i++)beam(close,sun(i*TAU/33,r),sun((i+1)*TAU/33,r),.006,.008,brass,brushed)
   }
   for(let j=0;j<7;j++){
    const p=t=>d(t*2.013,1.217+.103*j+.124*sin(t*4.572+j*.419)+.086*cos(t*2.076-j*.332),.181-.007*j);
    for(let k=0;k<22;k++){
     const a=k/11-1,b=(k+1)/11-1;
     beam(close,p(a),p(b),.039,j%3?.058:.021,j%3?0x94afa6:brass,j%3?rock:brushed)
    }
   }
   const twig=(p,q,w)=>{
    beam(close,d(...p,.142),d(...q,.142),w,w,0x715a44,wood);
    const [u,h]=q,a=Math.atan2(q[1]-p[1],q[0]-p[0]);
    for(let j=-2;j<=2;j++){
     const theta=a+.632*j+.183*sin(13*u+7*h),L=.144+.094*cos(j*.715);
     const f=(t,k)=>d(u+L*t*cos(theta)-k*.039*sin(t*PI)*sin(theta),h+L*t*sin(theta)+k*.039*sin(t*PI)*cos(theta),.153+.012*sin(t*PI)+.004*j);
     for(let n=0;n<5;n++){
      const s=n/5,b=(n+1)/5;
      for(let sign of sides)close.face(f(s,0),f(b,0),f(b,sign),f(s,sign),sign>0?0x466451:0x828552,plain);
      if(j%2===0)beam(close,f(s,0),f(b,0),.003,.005,brass,brushed)
     }
    }
   };
   for(const [a,b,w] of [[[-1.368,1.432],[-1.177,2.004],.065],[[-1.177,2.004],[-.684,2.278],.043],[[-.684,2.278],[-.322,2.645],.026],[[-.684,2.278],[-.167,2.294],.024],[[-1.177,2.004],[-1.337,2.522],.034],[[-1.337,2.522],[-1.525,2.726],.014],[[-1.337,2.522],[-.998,2.703],.013]])twig(a,b,w);
   // Quiet changing wall, concave teak slats and robe rails replacing the bookcase.
   sideboard45(-1.689,y,-4.858,3.197,.816,.843,0x728c83);
   for(let j=0;j<22;j++){
    const u=-3.144+.14*j;
    room.panel(u,y+1.825,-5.166,.09,2.391,.148,j%3?ash:oak,wood,0,[0,.35*sin(j*.481),0])
   }
   curved(close,-1.718,y+2.92,-4.831,3.186,.123,.909,.238,ash,wood);
   close.panel(-1.676,y+2.862,-4.616,2.987,.042,.076,gold,luminous);
   for(let k=0;k<3;k++){
    const x=-2.794+k*1.039;
    towels(x,y+.82,-4.761);bottle(x+.264,y+.82,-4.802,.064,k%2?smoke:ink[1])
   }
   room.pole([-2.98,y+2.623,-4.998],[-.378,y+2.623,-4.998],.027,brass,brushed,9);
   for(let j=0;j<3;j++){
    const xx=-2.743+j*.976;
    for(let k=0;k<17;k++){
     const f=(u,t)=>[xx+.713*u,y+2.663-.98*t+.032*sin(j+6*u),-4.985+.059*t+.048*cos(u*29)];
     close.face(f(k/17,0),f(k/17,1),f((k+1)/17,1),f((k+1)/17,0),j===1?ink[1]:linen,fabric)
    }
   }
  }
  function afterBath45(y){
   elliptic45(-1.981,y,-.604,2.044,2.136,0xe1d3b9,0x526e69);
   const beds=[[-2.937,-.532,.18],[-1.182,-.531,-.168]];
   model45('M','水疗亭 · 温石休憩榻',y,beds);
   for(let [u,v,a] of beds)towel45(u,y,v,a,u< -2?0x468180:0x88a79b);
   for(let [u,z,a] of beds)rect(u,z,.915,2.379,y,y+1.032,'seat',a);
   const u=-2.054;
   rect(u,-1.079,.596,.541,y,y+.614,'seat');
   vessel(room,u,y,-1.079,[[.194,.013],[.262,.085],[.255,.18],[.159,.291],[.132,.505],[.276,.551],[.296,.606],[0,.606]],ash,wood,18);
   provision45(u,y+.608,-1.079,.128,.206,0xa1b4a9,true);
   lantern(u,y+3.774,-1.079,.282,1.216)
  }
  // A carved earthen fan fills the entry return in the artist's suite.
  // Each rib starts below the glaze line. The outer edge rests in a rebate.
  function ceramic45(y){
   const x=-3.03,z=-5.244;
   rect(x,z,2.288,.213,y+.47,y+3.17,'art');
   room.panel(x,y+1.824,z-.072,2.281,2.681,.077,0xb19373,wood);
   room.panel(x,y+1.824,z-.017,2.185,2.581,.062,0xf4e3ce,rock,.021);
   const pt=(a,b,h)=>[x+a,y+b,z+h];
   const petal=(a,w,r,t)=>{
    const q=(u,k)=>{
     const j=a+t*u*.29,L=r*u,T=w*k*sin(PI*u);
     return pt(L*cos(j)+T*sin(j),.947+L*sin(j)-T*cos(j),.045+.068*sin(PI*u)-.023*k*k*sin(PI*u))
    };
    for(let j=0;j<12;j++){
     const u=j/12,v=(j+1)/12;
     for(let e of sides)close.face(q(u,e),q(v,e),q(v,0),q(u,0),e<0?0xb97656:0x9f6045,rock);
     beam(close,q(u,0),q(v,0),.009,.011,brass,brushed)
    }
   };
   for(let j=-4;j<=4;j++)petal(PI*.5+j*.182,.112-.006*abs(j),1.955-.202*abs(j),j*.247);
   close.pole(pt(0,1.036,.034),pt(0,1.036,.114),.286,0x58665c,brushed,32);
   close.hoop(x,y+1.036,z+.116,.254,.012,brass,brushed,'z',28);
   room.panel(x,y+3.122,z+.094,2.263,.039,.044,gold,luminous);
   for(let k of sides)room.panel(x+1.093*k,y+1.82,z+.016,.021,2.627,.025,brass,brushed)
  }
  function reedBench45(x,y,z){
   // A curved eastern seat returns toward the oculus. The seat and the
   // timber rails share the same outline, with independent seams and feet.
   rect(x,z,1.217,3.268,y,y+.934,'seat');
   curved(room,x,y+.222,z,1.192,.118,3.186,.547,walnut,wood,9);
   curved(room,x,y+.359,z,1.207,.193,3.187,.514,0xdeb790,fabric,9);
   for(let j of [-1,0,1]){
    const v=z+j*.996;
    for(let e of sides)room.disc(x+e*.331,y+.137,v,.062,.24,brass,brushed,12)
   }
   const shoulder=(t,h)=>[x+.49-.296*t*t,y+h,z+1.34*t];
   for(let j=0;j<37;j++){
    const a=j/18-1;
    beam(close,shoulder(a,.174),shoulder(a,.856-.251*a*a),.05,.055,ash,wood);
    if(j<36){
     let b=(j+1)/18-1;
     beam(room,shoulder(a,.841-.251*a*a),shoulder(b,.841-.251*b*b),.083,.058,walnut,wood);
     beam(close,shoulder(a,.847-.251*a*a),shoulder(b,.847-.251*b*b),.086,.016,brass,brushed)
    }
   }
   for(let j of [-1,0,1]){
    const v=z+.765*j;
    close.panel(x+.303-.118*j*j,y+.623,v,.201,.414,.747,j?0xb8775b:ink[2],fabric,.084,[0,.286*j,-.207]);
    close.panel(x+.209-.118*j*j,y+.641,v,.019,.017,.68,0xead9b5,fabric,0,[0,.286*j,-.208])
   }
   // A curved folded throw, bound to the leading edge without overhang.
   for(let k=0;k<16;k++){
    const q=(t,f)=>[x-.538+.779*t,y+.461+.014*cos(t*17),z+.697+.513*f+.038*sin(t*5)];
    const a=k/16,b=(k+1)/16;
    close.face(q(a,0),q(b,0),q(b,1),q(a,1),k%5===0?0xf3dcb8:ink[4],fabric)
   }
  }
  function bayPlants45(x,y,z,w,d){
   const n=Math.ceil(w*2.77);
   for(let j=0;j<n;j++){
    const u=x+(j/(n-1)-.5)*(w-.87),v=z+.12*sin(j*3.699),h=y+.587;
    for(let i=0;i<9;i++){
     const a=j*1.833+i*2.40,sn=sin(a),cs=cos(a),q=hash(i+4,j+5);
     const height=.31+.38*q,L=.624-.296*q;
     const p=(t,k)=>{
      const r=L*(.303*t+.659*t*t),b=.142*k*pow(sin(PI*t),.88);
      return [u+r*cs-b*sn,h+height*sin(t*1.98)-.066*t*t-.076*abs(b)/.142,v+r*sn+b*cs]
     };
     for(let e of sides)for(let k=0;k<5;k++){
      const b=k/5,c=(k+1)/5;
      leaves.face(p(b,0),p(c,0),p(c,e),p(b,e),e<0?[0x6b8f52,0x54794f,0x7a8d4a][j%3]:[0x375c3c,0x456941,0x43704a][i%3],plain)
     }
    }
    if(j%3===0){
     leaves.pole([u,h,v],[u+.14,h+.651,v+.054],.006,0x57693c,plain,5);
     for(let k=0;k<6;k++)leaves.bulb(u+.14+.034*sin(k*2.4),h+.65+.011*k,v+.054+.034*cos(k*2.4),.03,.042,.033,0xe5bd8e,fabric)
    }
   }
  }
  function towel45(x,y,z,a,col){
   // The throw lies on the curve used to bend the two steam-formed runners.
   const p=field45(x,y,z,.86,2.272,a);
   const surface=(u,t)=>{
    const n=.381+.233*t,h=.317+.479*Math.exp(-(((n-.016)/.232)**2))+.102*Math.exp(-(((n-.68)/.169)**2));
    const v=clamp(u,-1,1),edge=max(0,abs(u)-1);
    return p(v*.419+.012*edge*Math.sign(u),h+.165-.213*edge+.007*sin(PI*u*4),2.272*n-1.136)
   };
   for(let j=0;j<6;j++){
    const t=j/6,b=(j+1)/6;
    for(let k=-9;k<9;k++){
     const a=k/8,c=(k+1)/8;
     close.face(surface(a,t),surface(c,t),surface(c,b),surface(a,b),k===-7||k===6?0xe3d8bc:col,fabric)
    }
    for(let s of sides)close.face(surface(s*1.125,t),surface(s*1.125,b),surface(s*2.09,b),surface(s*2.09,t),col,fabric)
   }
  }
  function stillLife45(y){
   // Page on the original stack of portfolios — pigments, spine, leaf study.
   const p=(u,v,k=0)=>[2.443+.754*u,y+1.002+k+.023*sin(.5*PI*(u+.5)), -4.449+.493*v-.047*u];
   for(let j=0;j<10;j++){
    const a=j*.1-.5,b=a+.1;
    close.face(p(a,-.5),p(b,-.5),p(b,.5),p(a,.5),0xfff7e6,plain)
   }
   for(let j=0;j<5;j++){
    const v=j*.152-.336;
    close.face(p(-.451,v,.002),p(-.37,v,.002),p(-.37,v+.096,.002),p(-.451,v+.096,.002),ink[j],plain)
   }
   for(let j=-1;j<=1;j++){
    const f=(t,k)=>p(.016+.271*t*j+.08*k*sin(t*PI),.421-.794*t+.073*sin(4*t)*j,.004+.002*k);
    for(let k=0;k<9;k++){
     const t=k/9,b=(k+1)/9;
     for(let a of sides)close.face(f(t,0),f(b,0),f(b,a),f(t,a),a===1?0x9e6040:0xc58565,plain);
     beam(close,f(t,0),f(b,0),.003,.003,walnut)
    }
   }
  }
  function porcelain45(x,y,z){
   // Fired gold inlay over the upper moon relief. Cut into asymmetric radial
   // petals; the darker segments sit behind the white ceramic ridges.
   for(let i=0;i<23;i++){
    const a=i*TAU/23,H=.237+.599*(.5+.5*sin(a*1.88+.162));
    const p=(u,k)=>{
     const r=.129+H*u+.026*sin(u*PI);
     const t=a+.081*sin(u*3.1)+k*.096*sin(u*PI);
     return [x+r*cos(t),y+r*sin(t),z+.024*sin(u*PI)-abs(k)*.012]
    };
    for(let j=0;j<7;j++){
     const u=j/7,v=(j+1)/7;
     for(let sign of sides)close.face(p(u,0),p(v,0),p(v,sign),p(u,sign),sign>0?0xe6b786:0xcc8d65,rock);
     if(i%3===1)beam(close,p(u,0),p(v,0),.009,.009,brass,brushed)
    }
   }
   close.pole([x,y,z-.1],[x,y,z+.012],.151,0xe9c7a1,rock,27);
   close.hoop(x,y,z+.016,.143,.009,brass,brushed,'z',28)
  }
  function shells45(y){
   // A suspended wave of porcelain shades above the preparation counter.
   // Suspension wires meet G's real polar roof, well inside the bearing beam.
   const h=(x,z)=>{
    const u=(x-.46)/10.195,v=(z+.254)/6.324,a=Math.atan2(v,u);
    const r=hypot(u,v)/(1+.095*cos(2*a));
    return y+3.881+.683*cos(2*a+.643)*r*r+.79*r*cos(a)+.332*r*r
   };
   const arc=t=>[1.018+3.257*t,y+3.026+.099*cos(t*PI),-1.826-.512*cos(t*PI*.866)];
   for(let i=0;i<28;i++){
    const t=i/14-1,p=arc(t);
    beam(room,p,arc((i+1)/14-1),.049,.048,0x94704f,brushed);
    if(i%9===0){
     const H=h(p[0],p[2]);
     close.pole(p,[p[0],H,p[2]],.009,brass,brushed,6);
     close.disc(p[0],H-.053,p[2],.071,.093,brass,brushed,10)
    }
   }
   for(let j=-4;j<=4;j++){
    const [x,H,z]=arc(j*.222),a=.37*j,r=.228+.054*cos(1.247*j);
    const top=H-.169-.169*(.5+.5*sin(3*a));
    room.pole([x,H,z],[x,top-.045,z],.008,brass,brushed,6);
    room.disc(x,top,z,.045,.041,brass,brushed,10);
    // Tapered scallops, turned a little so both faces catch the skylight.
    const q=(t,k)=>{
     const R=.035+k*r*(.924+.081*cos(9*t));
     return [x+R*cos(t)*cos(a)-R*sin(t)*sin(a)*.694,
       top-r*k*(1.008+.334*cos(t))-.058*sin(PI*k),
       z+R*cos(t)*sin(a)+R*sin(t)*cos(a)*.694]
    };
    for(let n=0;n<27;n++){
     const t=n*TAU/27,b=(n+1)*TAU/27;
     for(let k=0;k<3;k++)room.face(q(t,k/3),q(b,k/3),q(b,(k+1)/3),q(t,(k+1)/3),n%3?0xffe4b6:0xe4d8bc,luminous);
     if(n%3===0)beam(close,q(t,0),q(t,1),.009,.014,brass,brushed)
    }
    room.bulb(x,top-r*.881,z,.052,.073,.052,gold,luminous);
    if(j%4===0)lamp(x,top-r,z,.214)
   }
  }
  function archive(y,i){
   // The upstairs corridor opens behind the headboard: dressing and
   // wash area on the quiet side, a family library on the ocean side.
   const back=-4.773;
   refill(5.58,y,back,i);
   panelWall(5.472,y,-5.352,4.709,2.722,.173,ivory,rock);
   for(let j of sides){
    close.panel(5.627+.708*j,y+1.887,-5.228,1.304,1.374,.059,0x9faeae,brushed);
    close.panel(5.627+1.398*j,y+1.853,-5.205,.027,1.551,.064,gold,luminous)
   }
   panelWall(2.492,y,-4.754,.196,3.257,1.267,ash,wood);
   // The two dedicated salons own this wall and the partition return.
   linenRoom(y,1,true);
   if(variant===1){
    // Window-side writing gallery. Kept away from the stair return.
    table(-1.362,y,3.066,3.178,.828,.747,wood);
    chair(-1.362,y,2.127,ink[1]);notebook(-1.409,y+.747,3.047,0);
    books(-2.492,y+.747,3.011,.561,.348,ink[2],.104);
    silkShade(-2.57,y+3.78,3.121,1.962,.191,0);
    observe(-2.208,y,2.167,'潮汐藏书',[['窗边读本',[-1.409,y+1.398,2.754],[-1.409,y+.802,3.047],47],['临窗书灯',[-1.947,y+1.46,2.223],[-2.519,y+1.706,3.063],51],['海天一线',[-1.397,y+1.331,2.386],[-.447,y+1.417,8.318],57]])
   }
  }
  // A single canvas lookup also supplies the tint of the live easel.
  // The drawing can be re-washed in three passes without regenerating
  // the scene and keeps its state locally until the visitor leaves.
  function washPage(x,y,z){
   const progress={value:1.137},paper=new T.ShaderMaterial({
    uniforms:{inkPage:{value:map},spread:{value:0}},side:T.DoubleSide,
    vertexShader:`
     varying vec2 pageUV;
     void main(){
       pageUV=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader:`
     uniform sampler2D inkPage;
     uniform float spread;
     varying vec2 pageUV;
     void main(){
      vec2 v=vec2(.502+.496*pageUV.x,.004+.326*pageUV.y);
      vec3 current=texture2D(inkPage,v).rgb;
      vec3 mark=texture2D(inkPage,v+vec2(.0019,.0026)).rgb;
      float line=clamp(length(current-mark)*2.19,0.,1.);
      float washLine=pageUV.y+.067*sin(12.7*pageUV.x)+.036*cos(pageUV.x*35.);
      vec3 paper=vec3(.899,.815,.734)*(1.-.731*line);
      vec3 color=mix(paper,current,smoothstep(washLine-.03,washLine+.03,spread));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
     }`
   });
   paper.name='月轮 · 分层铺色';paper.uniforms.spread=progress;
   const mesh=R8.draw(room.parent,new T.PlaneGeometry(1.697,1.061),paper,paper.name,false);
   mesh.position.set(x,y+1.493,z+.393);
   let phase=3;
   return {name:()=>phase===3?'起稿':'铺色',run(){phase=(phase+1)%4;progress.value=[-.15,.374,.719,1.137][phase]},
    text:()=>['铅线 · 起稿','山脊 · 洇染','月光 · 留白','月轮 · 完稿'][phase],leave(){phase=3;progress.value=1.137}}
  }
  function studio(y){
   // North light for a working easel. A dry shelf separates the pigments
   // from the low seats, and the old tea ceremony retains its whole aisle.
   studioCabinet45(y);
   panelWall(3.714,y,-5.258,4.937,3.758,.211,0xd3c6b1,rock);
   picture(3.756,y+2.241,-5.107,4.356,1.863,0);
   table(3.656,y,-4.481,4.197,.907,.811,wood);
   for(let j=0;j<3;j++)books(2.348+.046*j,y+.811+j*.06,-4.452,.783,.533,j%2?ink[3]:ivory,.03*j);
   flowers(4.94,y+.812,-4.446,1.203,0xffc7a3);
   const x=4.836,z=-1.382;
   for(let k of sides){
    beam(room,[x+.646*k,y,z+.547],[x+.21*k,y+2.18,z],.076,.073,walnut);
    beam(room,[x+.481*k,y,z-.481],[x+.21*k,y+2.18,z],.064,.069,oak)
   }
   room.panel(x,y+1.519,z+.152,.117,2.093,.106,walnut,wood);
   room.panel(x,y+.861,z+.361,1.948,.091,.322,walnut,wood);
   room.panel(x,y+1.493,z+.344,1.787,1.151,.078,oak,wood);
   const wash=washPage(x,y,z);
   rect(x,z,1.904,1.136,y,y+2.59,'art');
   close.panel(x-.627,y+.939,z+.469,.464,.056,.154,ivory,plain);
   for(let j=0;j<5;j++)close.disc(x-.801+.087*j,y+.967,z+.468,.034,.009,ink[j],plain,10);
   chair(-1.979,y,1.441,ink[1]);
   plant(-2.978,y,3.352,.53,1.66);
   observe(x,y,.344,'画架前赏月',[['月轮原作',[x-.491,y+1.535,z+2.36],[x,y+1.474,z+.33],48],['颜料与金粉',[x,y+1.273,z+.991],[x-.656,y+.927,z+.447],36],['窗边花笺',[x-.544,y+1.873,-2.292],[4.58,y+1.239,-4.382],44]],wash)
  }
  function infusion(y){
   // Curved screens flank the long table but the western path stays open.
   for(let j=0;j<24;j++){
    const t=j/23,X=-4.766+.222*sin(t*4.6),Z=-2.981+t*5.717;
    const arc=v=>[X+.158*sin(PI*v)*cos(5*t),y+.097+3.531*v,Z+.31*sin(PI*v)*sin(5*t)];
    for(let k=0;k<5;k++)beam(close,arc(k/5),arc((k+1)/5),.034,.063,j%4?oak:walnut)
   }
   rect(-4.709,-.104,.276,5.686,y,y+3.672,'wall');
   for(let j of [-1,1])beam(close,[-4.68,y+1.861+j*1.756,-3.137],[-4.68,y+1.861+j*1.756,2.882],.139,.087,walnut);
   // Dry tea, steam baskets and bamboo whisks use different silhouettes.
   for(let j=0;j<3;j++){
    const z=-2.91+2.966*j,x=6.978;
    if(j===0){
     for(let n=0;n<3;n++){
      let h=y+.967+.111*n;
      close.disc(x,h,z,.233,.103,oak,wood,18);
      close.disc(x,h+.044,z,.24,.016,walnut,wood,20)
     }
     for(let k=-4;k<5;k++)close.panel(x+k*.045,y+1.251,z,.024,.018,2*sqrt(.052-(k*.045)**2),ash,wood)
    }else if(j===1){
     vessel(close,x,y+.914,z,[[.134,0],[.184,.071],[.212,.113],[.182,.109],[.101,.031],[0,.024]],ink[2],plain,24);
     close.disc(x,y+.988,z,.156,.018,0x7e8d56,plain,22);
     for(let k=0;k<19;k++){
      const a=k*TAU/19;
      beam(close,[x+.051*cos(a),y+1.012,z+.051*sin(a)],[x+.014*cos(a),y+1.161,z+.014*sin(a)],.006,.006,ash)
     }
     close.disc(x,y+1.231,z,.031,.166,oak,wood,12)
    }else{
     close.panel(x,y+.927,z,.563,.037,.38,walnut,wood);
     for(let k=-1;k<=1;k++)for(let q of sides)
      close.disc(x+k*.156,y+.979,z+q*.078,.059,.068,k?0xc48750:0xd1c177,fabric,10)
    }
   }
   picture(8.846,y+2.992,-3.266,1.566,.672,1,-PI/2);
   const roof=lvl(1);
   table(6.814,roof,-1.647,3.437,.979,.885,rock);
   teaSet(6.413,roof+.885,-1.647);flowers(7.869,roof+.887,-1.546,.84);
   for(let a of sides)stool(6.716+a*.681,roof,-.637);
   for(let j=0;j<3;j++)stool(-8.446,roof,-.893+.957*j,.384)
  }
  function bathHouse(y,i){
   const rear=-4.771;
   // A changing court on the approach side of the treatment wall.
   refill(4.282,y,rear,i);
   panelWall(4.341,y,-5.368,3.192,3.74,.142,stone,rock);
   picture(4.311,y+2.111,-5.257,2.673,1.224,i?0:1);
   for(let k of sides){
    const x=5.841+k*1.61;
    close.panel(x,y+3.605,.619,.069,.347,3.401,oak,wood);
    for(let z of [-.705,2.125])for(let q of sides)
     beam(close,[x+q*1.229,y+3.221,z],[x+q*1.229,y+3.629,z],.029,.029,brass,brushed)
   }
   // Folding privacy panels with a real plinth on the approach side.
   for(let q of sides){
    let x=5.841+q*1.601;
    curved(close,x,y+.131,-1.413,2.913,.227,.324,.111,oak,wood);
    for(let k=0;k<14;k++){
     const u=x+(k-6.5)*.201,h=.518+.183*cos(k*.429);
     close.panel(u,y+1.947,-1.573,.126,3.404,.124,i?ash:0xd2c1a7,rock,0,[0,q*.214*sin(k*.641),0])
    }
   }
   for(let j=0;j<4;j++){
    const x=5.82+.748*j;
    close.panel(x,y+1.831,-1.476,.032,2.932,.036,gold,luminous)
   }
   if(!i){
    close.panel(5.948,y+.748,-2.119,5.805,.136,.409,ivory,rock);
    for(let a of sides)close.panel(5.95+2.594*a,y+.376,-2.118,.169,.742,.284,ash,wood);
    rect(5.948,-2.119,5.805,.426,y,y+.814,'seat');
    towels(4.527,y+.822,-2.151);bottle(6.083,y+.824,-2.113,.094,ink[1]);
    drape(9.613,-3.561,y,3.78,2.841,PI/2)
   }else{
    mineralUpper45(y);
    linenRoom(y,1,true);
    dripBench(y);
    drape(.166,2.633,y,3.78,1.497);
    // Cast relief above the treatment beds belongs to mineralUpper45.
   }
  }
  function dripBench(y){
   const x=-1.927,z=2.558;
   rect(x,z,2.779,1.168,y,y+.628,'seat');
   curved(room,x,y+.191,z,2.779,.334,1.168,.266,ivory,rock);
   curved(room,x,y+.427,z,2.645,.177,1.044,.293,ash,wood);
   close.panel(x-.746,y+.611,z,.683,.187,.877,ink[1],fabric,.074);
   for(let j=0;j<5;j++)close.panel(x-.846+.06*j,y+.708,z,.021,.006,.871,ivory,fabric);
   observe(-.052,y,2.072,'水疗后的片刻',[['海湾呼吸',[x-.577,y+1.184,z],[x+.133,y+1.281,z+6.1],62],['理疗间',[x-.311,y+1.411,z+.119],[3.816,y+1.064,1.197],63],['望远',[x-.575,y+1.237,z],[x-2.611,y+1.309,z+12.14],39]])
  }
  function insideFinish(){
   for(let i=0;i<levels-1;i++){
    const y=lvl(i);
    soffit(y,i);
    if(guest&&i===1)archive(y,i);
    if(guest&&i===2)studio(y);
    if(spa)bathHouse(y,i);
    if(tea)infusion(y)
   }
   if(!guest)return;
   // Discreet foyer luggage shelves, low bag rests and a recessed key dish.
   const x=-9.042,z=1.768;
   rect(x,z,1.65,2.598,base,base+.592,'seat');
   curved(room,x,base+.231,z,1.641,.363,2.609,.161,oak,wood);
   for(let j=0;j<11;j++)close.panel(x,base+.436,z-1.155+j*.231,1.536,.043,.127,walnut,wood);
   close.panel(x,base+.629,z,1.135,.318,1.984,ink[2],fabric,.116);
   for(let k of sides)close.panel(x+.248*k,base+.794,z,.11,.029,1.987,ash,wood);
   close.panel(x,base+.809,z-.995,.343,.038,.066,brass,brushed);
   for(let k of sides)close.panel(x+k*.16,base+.775,z-.987,.03,.107,.078,brass,brushed);
   const xw=id==='E1'?-10.141:-10.81;
   room.panel(xw+.143,base+2.119,-3.601,.084,1.473,2.338,ash,wood);
   if(!variant)picture(xw+.204,base+2.123,-3.601,2.043,1.172,3,PI/2);
   else for(let j=0;j<3;j++){
    let u=xw+.255,v=-4.273+j*.644;
    close.panel(u,base+2.061,v,.091,.924,.527,variant===1?0x416889:0xa6765e,wood);
    for(let k=0;k<7;k++)close.panel(u+.063,base+2.074,v-.222+k*.074,.046,.791,.023,brass,brushed)
   }
  }
  // At the water edge the furniture stops before the lateral crossing
  // and the 3.5 m gap between rails is unchanged. No extra light objects.
  function tideFurniture(w,d,z){
   const h=base;
   function lanternPot(x,v,r,H,n){
    const p=(a,t)=>[x+r*cos(a)*(.683+.327*sin(PI*t)),h+t*H,v+r*sin(a)*(.683+.327*sin(PI*t))];
    rect(x,v,1.761*r,1.761*r,h,h+H,'seat');
    for(let i=0;i<n;i++){
     const a=i*TAU/n,b=a+TAU/n*.68;
     for(let j=0;j<4;j++)close.face(p(a,j/4),p(b,j/4),p(b,(j+1)/4),p(a,(j+1)/4),variant===0?oak:0xae6352,variant===0?wood:rock)
    }
    close.disc(x,h+H*.478,v,r*.582,H*.736,gold,luminous,12);
    for(let t of [.024,.942])close.disc(x,h+H*t,v,.797*r,H*.065,variant===0?walnut:ink[2],wood,18)
   }
   if(variant===0){
    lanternPot(4.721,9.811,.247,.484,21);lanternPot(4.298,9.814,.193,.361,19);
    const x=-4.047,v=9.799;
    rect(x,v,1.753,.753,h,h+.561,'seat');
    curved(room,x,h+.192,v,1.747,.301,.737,.242,walnut,wood);
    close.panel(x,h+.421,v,1.619,.181,.694,ivory,fabric,.083);
    for(let j=-10;j<=10;j++)close.panel(x+.066*j,h+.217,v-.371,.048,.253,.034,ash,wood,0,[0,0,(j%2?.13:-.13)]);
    for(let j=0;j<2;j++)close.pole([x-.702,h+.603,v-.119+j*.235],[x-.255,h+.603,v-.119+j*.235],.103,j?linen:ink[1],fabric,11);
    for(let a of sides)for(let b of sides){
     const u=8.641*a+b*2.027;
     for(let t of [11.05,13.153]){
      close.panel(u,h+1.409,t,.292,.118,.396,ink[1],fabric,.052);
      close.pole([u,h+1.36,t],[u,h+1.111,t+.044],.019,brass,brushed,7)
     }
    }
   }else if(variant===1){
    // Tensioned marine canvas, cut from four tapered cloth gores.
    const x=-8.524,v=12.26;
    const tent=(a,b)=>[x+2.327*a,h+2.633+.299*a+.428*b+.294*a*b+.112*(a*a+b*b),v+2.139*b];
    const support=Skins10.create(s.x,0,s.z,.061);
    const world=p=>[p[0]*cos(angle)+p[2]*sin(angle),p[1],p[2]*cos(angle)-p[0]*sin(angle)];
    for(let a of sides)for(let b of sides){
     const q=tent(a,b);
     column(q[0],h,q[2],q[1]-h,.081);
     close.disc(q[0],q[1],q[2],.132,.092,brass,brushed,10)
    }
    for(let j=0;j<18;j++)for(let k=0;k<6;k++){
     const a=t=>tent((j+t)/9-1,k/3-1),b=t=>tent((j+t)/9-1,(k+1)/3-1);
     const p=a(0),q=a(1),r=b(1),v=b(0);
     shell.face(p,q,r,v,j%6===1||j%6===2?0x345b8c:0xe6eeec,fabric);support(world(p),world(q),world(r),world(v));
     if(!k||k===5)beam(close,k?v:p,k?r:q,.047,.06,ivory,fabric);
     if(!j||j===17)beam(close,j?q:p,j?r:v,.043,.048,brass,brushed)
    }
    const a=4.109,b=9.885;
    for(let j=0;j<32;j++){
     let t=j*TAU/32;
     const p=(ang,r)=>[a+r*sin(ang),h+.015,b+r*cos(ang)];
     close.face(p(t,.496),p(t+.197,.496),p(t+.197,.45),p(t,.45),ivory,rock);
     if(!(j%2)){
      const q=p(t,j%8?.336:.461);
      close.face(p(t-.23,.14),q,p(t,.009),p(t,.009),j===0?0xbc6452:ink[2],rock);
      close.face(p(t,.009),q,p(t+.23,.14),p(t+.23,.14),ash,wood)
     }
    }
    for(let a of sides){
     const x=-8.412+a*1.016;
     for(let j=0;j<7;j++)close.panel(x-.437+j*.147,h+.56,z+.37,.061,.004,.439,0xe8eff0,fabric)
    }
   }else if(variant===2){
    for(let a of sides){
     const x=a*4.697,v=9.903;
     lanternPot(x,v,.253,.567,22);
     const u=x-.496*a;
     rect(u,v,.386,.372,h,h+.393,'seat');
     vessel(close,u,h,v,[[.157,.021],[.242,.126],[.221,.278],[.122,.373],[.077,.393],[.068,.37],[.086,.182]],0x688281,rock,17);
     close.disc(u,h+.33,v,.09,.014,smoke,rock,10);
     for(let k=0;k<7;k++){
      const angle=2.399*k,reach=.206+.088*sin(k*3.97);
      const p=(t,b)=>[u+reach*cos(angle)*t+b*sin(angle),h+.326+t*(.394+.14*cos(k))-.116*t*t,v+reach*sin(angle)*t-b*cos(angle)];
      for(let s of sides)close.face(p(0,0),p(.416,s*.063),p(1,0),p(.589,0),k%2?0x667a67:0x86916a,plain)
     }
    }
    const x=-8.451,v=14.717;
    rect(x,v,3.532,.851,h,h+.554,'seat');
    curved(room,x,h+.226,v,3.48,.393,.838,.376,0xb6785d,rock);
    curved(room,x,h+.475,v,3.42,.103,.774,.357,linen,fabric);
    for(let j=0;j<3;j++)close.panel(x-1.038+j*.941,h+.688,v,.814,.293,.427,j%2?ink[2]:ink[3],fabric,.119,[.08,.11*j,0])
   }
  }
  function beachLeaves(x,y,z,w,d,vary){
   const count=12;
   for(let j=0;j<count;j++){
    const u=x+(w-.736)*(j/(count-1)-.5),v=z+.093*cos(3*j),height=y+.598;
    for(let k=0;k<8;k++){
     const a=j*1.653+k*2.39,seed=hash(j+vary,k+113),r=.099+.319*seed,h=.132+.427*hash(j+11,k);
     const bend=.521+.672*hash(j+54,k);
     const point=(t,a0)=>{
      const ll=(.031+.049*seed)*a0*sin(PI*pow(t,.76)),run=r*(.544*t+.455*t*t);
      return [u+cos(a)*run+sin(a)*ll,height+h*(1.341*t-bend*t*t)-abs(ll)*.357,v+sin(a)*run-cos(a)*ll]
     };
     for(let l=0;l<4;l++)for(let a0 of sides){
      const p=l/4,q=(l+1)/4;
      leaves.face(point(p,0),point(p,a0),point(q,a0),point(q,0),[0x70885d,0x557358,0x80a279,0x879750,0x508569][(k+j+5)%5],plain)
     }
    }
    if(j%2){
     const spine=t=>[u+.267*t-.168*t*t,height+.415*t-.116*t*t,v+.176*t];
     for(let l=0;l<8;l++){
      const q=spine(l/8),r=spine((l+1)/8);
      beam(close,q,r,.008,.009,0x789159,plain);
      for(let a of sides){
       const x=q[0]+a*.113*(1.15-l*.077);
       leaves.face(q,[x,q[1]+.088,q[2]],[x+.042*a,q[1]+.127,q[2]],[x,q[1]+.042,q[2]+.031],l%2?0x80a874:0x659466,plain)
      }
     }
    }
    if(j%3!==1)continue;
    const stem=[u,height+.298+.077*sin(j),v];
    beam(close,[u,height,v],stem,.009,.008,0x749462,plain);
    for(let k=0;k<6;k++){
     const a=k*TAU/6,p=(t,f)=>[u+t*.062*cos(a)+f*sin(a),stem[1]+t*.034,v+t*.062*sin(a)-f*cos(a)];
     leaves.face(stem,p(.614,.029),p(1,0),p(.581,-.026),k%2?0xf7eac1:ivory,plain)
    }
   }
  }
  function coping(w,d,z){
   // The submerged cladding follows the game's existing 0.91 m walk-in
   // grade. The outer return and all tile rows stop at the waterline.
   const shades=variant===0?[0x5597a2,0x72b7bf]:variant===1?[0x427994,0x618fa7]:
     variant===2?[0x559aab,0x7fbccc]:[0x699c94,0x8ac0b5];
   for(let j=0;j<6;j++){
    const p=(a,b,r)=>[a*(w/2-r),2.145-.91*r,z+b*(d/2-r)];
    for(let k of sides){
     const a=j/6,b=(j+1)/6;
     close.face(p(-1,k,a),p(1,k,a),p(1,k,b),p(-1,k,b),shades[j%2],rock);
     close.face(p(k,-1,a),p(k,1,a),p(k,1,b),p(k,-1,b),shades[1-j%2],rock)
    }
   }
   close.panel(0,1.216,z,w-1.992,.037,d-1.992,shades[0],rock);
   for(let k of sides){
    const v=z+k*(d*.5+.31);
    trim.panel(0,2.048,v,w+.397,.054,.149,0x786f68,brushed);
    for(let j=-19;j<=19;j++){
     const u=j*(w-.116)/38;
     close.panel(u,2.077,v,.043,.005,.132,stone,rock);
     if(j%4===0)close.panel(u,2.207,z+k*(d*.5+.107),.008,.004,.222,0xb9b3a4,plain)
    }
    for(let a of sides){
     const x=a*(w*.5+.295),b=z+k*1.086;
     close.panel(x,2.072,b,.087,.029,1.736,ash,wood);
     close.panel(x,2.083,b,.058,.012,1.521,0xffebb8,luminous)
    }
   }
   // Sloping rails, sleeves and a round flange on both landings. The
   // central stair and both paths to the loungers stay open.
   for(let s of sides){
    const x=s*1.783,v=z-d*.5;
    close.pipe([[x,2.08,v-.418],[x,2.92,v-.418],[x,3.076,v-.277],[x,3.016,v+.119],
      [x,2.252,v+1.176],[x,2.123,v+1.27],[x,1.222,v+1.27]],.036,0xa7b6bd,brushed,9,24);
    close.disc(x,2.069,v-.418,.106,.098,brass,brushed,18);
    for(let j=0;j<6;j++){
     const h=j/6;
     rect(x,v-.347+h*1.726,.079,.299,2.006-.86*h,3.065-.814*h,'rail')
    }
   }
   if(guest)for(let s of sides){
    const x=6.267*s,v=z+1.446;
    if(variant===2)continue;
    rect(x,v,.682,.682,base,base+.441,'seat');
    vessel(close,x,base,v,[[.271,0],[.288,.041],[.16,.309],[.361,.402],[.359,.441],[0,.441]],ivory,rock,17);
    books(x,base+.441,v,.367,.274,ink[2],.197)
   }
  }
  function skySalon(y){
   if(variant===0){
    // Low windbreak pointing away from the sightline to the west stair.
    const p=t=>[3.697+1.447*cos(t),-.071+2.344*sin(t)];
    for(let j=0;j<14;j++){
     const a=p(-1.193+j*.174),b=p(-1.193+(j+1)*.174);
     segment(close,a,b,y+.217,.652,.4,walnut,wood,.022);
     segment(close,a,b,y+.493,.692,.137,ink[5],fabric,.033);
     line(a,b,.623,y,y+.574,'seat')
    }
    books(-.559,y+.431,.652,.428,.311,ink[2],-.168);
    plant(4.337,y,2.672,.516,1.324)
   }else if(variant===1){
    const x=4.512,z=.218;
    curved(room,x,y+.162,z,2.195, .288,2.783,.941,walnut,wood);
    curved(room,x,y+.388,z,2.14,.182,2.768,.91,0xd4e2de,fabric);
    rect(x,z,2.003,2.653,y,y+.578,'seat');
    for(let a of sides)close.panel(x+.464*a,y+.637,z-.698,.862,.333,.527,ink[1],fabric,.135,[.15,.07*a,0]);
    for(let j=0;j<9;j++)close.panel(x-.628+j*.156,y+.489,z+.614,.098,.019,.438,ink[2],fabric);
    // A vertical rain chain at the outboard corner of the pergola.
    for(let j=0;j<14;j++){
     let u=6.317,v=-3.796;
     vessel(close,u,y+.195+j*.227,v,[[.027,0],[.076,.115],[.079,.136],[.069,.139],[.033,.068]],brass,brushed,8)
    }
    close.panel(6.317,y+1.642,-3.796,.013,3.32,.013,brass,brushed);
    beam(close,[6.317,y+3.301,-3.796],[6.682,y+3.301,-3.796],.089,.072,brass,brushed);
    close.disc(6.317,y+.061,-3.796,.203,.122,smoke,brushed,18);
    rect(6.317,-3.796,.166,.166,y,y+3.319,'post')
   }else if(variant===2){
    for(let a of sides){
     const x=3.643*a+.293,z=.373;
     if(a<0)continue;
     reedBench45(x,y,z)
    }
    flowers(1.317,y+.433,.539,.868,0xeaa08b)
   }else if(spa){
    for(let a of sides){
     let x=1.31+a*1.129;
     close.panel(x,y+.305,-1.569,.62,.61,.438,oak,wood);
     close.panel(x,y+.651,-1.569,.673,.078,.479,ivory,rock);
     vessel(close,x,y+.692,-1.569,[[.091,0],[.177,.069],[.195,.172],[.186,.179],[.114,.071]],brass,brushed,18)
    }
   }
  }
  function reveal(){
   // The sign and handle remain completely clear. The varying crowns are
   // stepped and inset to avoid the shared roof of the incoming bridge.
   for(let a of sides){
    const x=a*2.971;
    for(let h of [.15,2.762]){
     close.panel(x,base+h,-5.721,2.47,.032,.091,brass,brushed)
    }
    if(variant===0){
     // A folded linen fin held between the two ends of the brass bracket.
     for(let j=0;j<9;j++){
      let u=x+a*(.425+.082*j);
      const p=(v,k)=>[u+.208*sin(v*PI)*a,base+.293+v*3.263,-5.763-.301*sin(PI*v)-k];
      for(let k=0;k<9;k++){
       let v=k/9,t=(k+1)/9;
       trim.face(p(v,0),p(t,0),p(t,.122),p(v,.122),ivory,fabric)
      }
     }
    }
    if(variant===1||spa){
     const q=a*3.639;
     for(let j=0;j<12;j++){
      const z=-5.758-.083*sin(j*PI/11);
      room.panel(a*(3.032+.089*j),base+1.551,z,.061,2.954,.118,spa?stone:ink[1],rock)
     }
     for(let k of sides)close.panel(q+k*.111,base+1.669,-5.994,.041,2.852,.036,gold,luminous)
    }
    if(variant===2||tea){
     const p=(i,r)=>[a*(1.791+1.382*i/16),base+2.693+.49*sin(PI*i/16),-5.842-r];
     for(let j=0;j<16;j++){
      trim.face(p(j,0),p(j+1,0),p(j+1,.093),p(j,.093),walnut,wood);
      beam(close,p(j,.102),p(j+1,.102),.025,.024,brass,brushed)
     }
    }
   }
   for(let k=1;k<levels-1;k++){
    const y=lvl(k);
    for(let a of sides){
     const end=a<0?(k===2?-9.31:-10.81):(spa?10:k===2?6.842:8.18);
     const mid=end*.753,span=abs(end)*.399,accent=variant===2?0xb58874:ink[2];
     // Inset tropical shutter bays and a rain shadow at every reveal.
     room.panel(mid,y+1.946,-5.626,span,2.639,.114,accent,rock);
     trim.panel(mid,y+3.296,-5.677,span+.132,.145,.243,ash,wood);
     trim.panel(mid,y+.621,-5.677,span+.132,.136,.25,stone,rock);
     for(let j=0;j<15;j++){
      let x=mid+span*(j/15-.468),h=variant===2?.417*sin(j*.402):.087;
      room.panel(x,y+1.961+h*.5,-5.821,.077,2.5-h,.182,variant===1?ivory:ash,wood,0,[0,a*.527,0]);
      close.panel(x,y+.711+h,-5.832,.079,.068,.19,brass,brushed)
     }
     close.panel(mid,y+3.222,-5.75,span-.086,.03,.07,gold,luminous);
     if(variant===2||spa){
      for(let j=0;j<12;j++){
       const x=mid+.156*sin(1.35*j),z=-5.764-.127*cos(j);
       let k=1.77+.143*cos(j*2.337);
       leaves.face([x,y+.712,z],[x+.069,y+.324,z-.094],[x+.234*sin(k*j),y+.138,z-.179],[x-.039,y+.397,z-.164],j%2?0x487465:0x768b60,plain)
      }
     }
    }
   }
   // Recessed wall lamps over the two narrow side galleries.
   for(let a of sides)for(let j=0;j<4;j++){
    let z=-3.824+j*2.941,x=a*(a<0&&variant===0?11.416:11.611);
    if((tea||variant===1)&&j>2)continue;
    room.panel(x,base+.035,z,.069,.049,.442,smoke,brushed);
    room.panel(x,base+.061,z,.039,.012,.341,gold,luminous)
   }
  }
  function outsideFinish(){
   reveal();if(!tea)coping(pw,pd,pz);
   if(guest)tideFurniture(pw,pd,pz);
   skySalon(lvl(levels-1));
   // The long beams are attached to the tops of the dolphin piles.
   for(let k=0;k<levels-1;k++){
    const y=lvl(k);
    for(let a of sides){
     const x=a*(k===0?9.391:k===1?7.435:5.913);
     // Solid soffit returns sit above the head clearance, inside the slab.
     trim.panel(x*.558,y+3.667,5.881,abs(x)*.896,.181,.264,ash,wood);
     trim.panel(x*.558,y+3.561,5.991,abs(x)*.806,.024,.049,gold,luminous);
     trim.panel(x*.564,y+3.675,-5.411,abs(x)*.889,.163,.311,ivory,rock);
     close.panel(a*2.802,y+.019,5.936,1.494,.032,.138,smoke,brushed);
     for(let j=0;j<3;j++)close.panel(a*2.812,y+.039,5.88+j*.047,1.484,.013,.021,brass,brushed)
    }
   }
   for(let x of [-10.18,-4.09,4.09,10.18]){
    const end=tea?9.253:abs(x)<6?9.93:14.826;
    shell.panel(x,1.388,(end-4.926)*.5,.378,.343,4.926+end,walnut,wood);
    for(let v of [-4.73,3.431,tea?9.02:9.71]){
     for(let q of sides)beam(trim,[x,1.038,v],[x,.995+.337,v+q*.945],.128,.151,oak)
    }
   }
   for(let z of [-4.731,3.431,tea?9.05:9.71]){
    for(let a of sides){
     // Beam terminates on the inside edge of a pool where necessary.
     let gap=spa&&z>9?pw/2+.269:0;
     const end=10.487;
     shell.panel(a*(end+gap)*.5,1.381,z,end-gap,.377,.356,walnut,wood)
    }
   }
   const sea=tea?10.788:15.779;
   for(let a of sides)for(let j=0;j<3;j++){
    const x=a*(1.915+j*2.028);
    close.panel(x,base+.013,sea,.577,.025,.128,smoke,brushed);
    close.panel(x,base+.025,sea,.497,.012,.061,0xffdb9a,luminous)
   }
   // A lighter threshold keeps the sea visible between both jambs.
   for(let a of sides){
    const x=1.713*a;
    trim.panel(x,base+1.499,-5.741,.177,2.966,.12,walnut,wood);
    trim.panel(x,base+1.437,-5.809,.026,2.641,.021,gold,luminous);
    if(a>0)for(let z of [-5.951,-6.126,-6.301]){
     close.panel(.01,base+.016,z,3.123,.022,.14,tea||spa?ash:ivory,tea||spa?wood:rock)
    }
   }
   for(let i=0;i<levels-1;i++){
    const y=lvl(i),u=-6.4;
    for(let a of sides){
     const x=u+a*1.201;
     for(let j=0;j<=6;j++){
      const z=-3+j*1.1;
      close.panel(x,y+.234+rise*j/6,z,.118,.071,.071,brass,brushed)
     }
     beam(trim,[x,y+.083,-3],[x,y+rise+.083,3.6],.1,.034,gold,luminous)
    }
   }
  }
  function suite(){
   const y=base,h=rise-.38;
   // The old E2 flank window and west edge of its bed share these clearances.
   let bx=id==='E2'?6.18:id==='E1'?7.85:6.85;
   panelWall(7.04,y,-1.87,7.46,h,.21);
   panelWall(3.316,y,-.119,.183,h,3.588,ash,wood);
   slats([3.31,3.94],[3.31,5.86],y,h,13,.068,.147,walnut);

   panelWall(3.316,y,-4.99,.183,h,1.04,ash,wood);
   wetSuite(y);
   bed(bx,y,0);
   writingDesk([5.719,6.286,5.733][variant],y,4.906,variant);
   linenRoom(y,variant===0?1:-1);
   plant(9.67,y,4.673,.553,2.122,roofKit36?5.566:Infinity);
   if(variant!==2)rug(.121,y,-.22,1.463,7.739);
   else rug(.067,y,-.154,1.533,7.957);
   sitting(y,h);cabinet(y,h);ground45(y);
   // Open luggage and reading niche beside the stair.
   plant(-9.041,y,-4.326,.457,1.965);
   table(-8.914,y,-1.99,1.96,.872,.806,wood);
   bottle(-9.442,y+.806,-1.987,.126,hue);
   for(let j=0;j<3;j++)fine.panel(-8.757,y+.837+j*.057,-1.857,.496,.055,.332,j%2?linen:hue,fabric,0,[0,j*.076,0])
  }
  function teaSalon(y){
   // Curved dessert counter and a frame of translucent tea-dyed linen.
   const x=2.144,z=-1.885;
   rect(x,z,1.909,.989,y,y+1.321,'seat');
   curved(room,x,y+.486,z,1.849,.918,.914,.312,ink[2],wood);
   curved(room,x,y+.956,z,1.936,.112,.989,.334,stone,rock);
   for(let e of sides)flute(x,y+.154,z+e*.469,1.351,.689,ash,23);
   for(let k of [-1,0,1]){
    let u=x+.567*k,r=k===0?.207:.16;
    room.disc(u,y+1.066,z,r,.081,ink[1],brushed,20);
    for(let j=0;j<9;j++){
     let a=j*TAU/9;
     fine.bulb(u+r*.641*cos(a),y+1.141,z+r*.641*sin(a),.043,.04,.044,[0xf3ab73,0xffdb9c,0xc9d885][j%3],fabric)
    }
    vessel(room,u,y+1.108,z,[[r,0],[r,.098],[.91*r,.134],[r*.62,.185],[r*.27,.208],[0,.21]],0xb4dbd6,pane,20);
    fine.disc(u,y+1.339,z,.023,.044,brass,brushed,8)
   }
   for(let e of sides){
    // Two ribbed cedar arches flank the sea opening. Seat access is inboard.
    let x=e*4.781,z=5.485;
    for(let u of [-1,1]){
     room.panel(x+.993*u,y+.936,z,.081,1.872,.087,walnut,wood);
     room.panel(x+.937*u,y+.936,z,.023,1.872,.062,brass,brushed)
    }
    for(let r of [.938,1])room.pipe(Array.from({length:25},(_,i)=>[x+r*cos(PI*i/24),y+1.836+r*sin(PI*i/24),z]),r===1?.049:.014,r===1?walnut:brass,r===1?wood:brushed,7,26);
    line([x-.993,z],[x+.993,z],.134,y,y+2.856);
    for(let i=-7;i<=7;i++){
     let h=1.827+sqrt(.857-(i*.122)**2);
     room.panel(x+i*.122,y+h/2,z,.022,h,.034,ash,wood)
    }
    plant(x,y,z-.633,.447,1.957)
   }
   for(let j=-3;j<=3;j++){
    let u=j*.581;
    room.panel(u,y+3.328,-.757,.553,.862,.029,j%2?ink[2]:ink[1],fabric);
    room.panel(u,y+2.939,-.778,.528,.013,.016,brass,brushed);
    fine.hoop(u,y+3.313,-.783,.131,.009,ink[0],fabric,'z',19);
    for(let e of sides)leaves.face([u,y+3.256,-.786],[u+e*.079,y+3.292,-.786],[u+e*.09,y+3.375,-.786],[u+e*.023,y+3.353,-.786],ink[0],plain)
   }
   // Low continuous crossbar; no hanging sign or text hides the sea horizon.
   room.pole([-2.219,y+3.67,-.761],[2.219,y+3.67,-.761],.039,brass,brushed,8);
   flowers(-3.556,y+.59,-.985,.862,0xf9ae8e);
   for(let i=-5;i<=5;i++)room.panel(i*.288,y+.666,2.084,.081,.552,.052,ash,wood);
   room.panel(0,y+.396,2.055,3.599,.049,.057,brass,brushed);
   silkShade(-2.818,y+3.78,-1.047,1.114,.451,1);
   rug(.046,y,-2.991,1.548,3.673);
   for(let e of sides)flowers(2.061*e,y+.724,4.121,.55,0xe9a29c)
  }
  function wellness(y,i){
   // A mineral display at the reception and a separate therapy alcove.
   if(!i){
    rug(.062,y,-1.598,1.358,5.921);
    curved(room,1.878,y+.361,-1.847,1.346,.683,.866,.381,0xc6b6a2,rock);
    rect(1.878,-1.847,1.346,.866,y,y+2.205,'seat');
    curved(room,1.878,y+.722,-1.847,1.36,.054,.888,.378,brass,brushed);
    for(let j=0;j<5;j++){
     let r=.561-.073*j;
     vessel(room,1.878+.066*sin(j*4),y+.764+j*.209,-1.847,[[.22*r,-.015],[.82*r,.024],[r,.091],[.921*r,.153],[.667*r,.206],[0,.211]],j%2?0x727e75:0x536465,rock,21,1,.61)
    }
    trim.hoop(1.857,y+1.641,-1.639,.788,.032,brass,brushed,'z',44);
    trim.hoop(1.857,y+1.641,-1.648,.752,.012,gold,luminous,'z',44);
    plant(-1.245,y,-2.085,.322,1.382);
    silkShade(-2.453,y+3.78,-.023,1.007,.372);
    flowers(-1.578,y+.495,.652,.748,linen)
   }
   for(let e of sides){
    const u=5.841+e*1.617;
    room.panel(u,y+2.01,-1.534,.036,3.226,.046,gold,luminous);
    silkShade(u,y+3.78,-.864,1.162,.26,1);
    // Folded gauze canopy, with a generous opening at the foot.
    const p=(t,v)=>[u+1.253*t,y+3.299-.272*sin((t+.971)*1.611)+.063*sin(t*36),-.806+v*3.035];
    for(let j=0;j<36;j++)trim.face(p(j/18-1,0),p((j+1)/18-1,0),p((j+1)/18-1,1),p(j/18-1,1),linen,veil);
    for(let t of [-1,1])trim.pole(p(t,0),p(t,1),.028,brass,brushed,6)
   }
   for(let j=0;j<3;j++)candle(3.819+j*.232,y+.029,-1.216,.069+j*.026);
   trim.panel(6.167,y+.134,-1.624,6.729,.048,.059,gold,luminous);
   rug(5.846,y,.482,5.887,3.927);
   plant(8.951,y,-.686,.407,1.607);
   for(let j=0;j<7;j++){
    let x=3.476+j*.818;
    room.panel(x,y+3.307,-1.638,.839,.108,.116,ash,wood)
   }
   flowers(6.333,y+.731,.039,.638,0xfdf4e9)
  }
  function therapy(x,y,z){
   rect(x,z,1.126,2.576,y,y+.926,'seat');
   curved(room,x,y+.307,z,.874,.518,2.141,.249,walnut,wood);
   curved(room,x,y+.59,z,1.111,.147,2.553,.236,ash,wood);
   if(roofKit36&&spa&&y>10){
    towels(x,y+.816,z+.938);
    return
   }
   room.panel(x,y+.711,z,1.13,.204,2.594,linen,fabric,.099);
   room.panel(x,y+.884,z-.876,.738,.162,.448,ivory,fabric,.079);
   room.panel(x,y+.84,z+.476,1.143,.068,.612,hue,fabric,.032);
   towels(x,y+.816,z+.938)
  }
  function sanctuary(y,i){
   wellness(y,i);if(!i)mineral45(y);
   for(let j of [4.25,7.46])therapy(j,y,.78);
   table(5.841,y,.236,1.35,.656,.724,wood);
   towels(5.518,y+.724,.238);
   for(let j=0;j<3;j++)bottle(5.884+.169*j,y+.724,.265,.073,[hue,0x9d7345,0x7b694a][j]);
   panelWall(6.119,y,-1.77,6.78,3.78,.216,stone,rock);
   slats([2.649,-1.74],[2.649,2.282],y,3.78,22,.061,.147,ash,.241);
   drape(9.023,.485,y,3.78,3.58,PI*.5);
   lantern(5.841,y+3.78,.216,.344,1.234);
   bath(7.566,y,-3.78);
   plant(9.41,y,4.406,.475,1.861);
   if(!i)plant(-8.91,y,1.42,.581,2.43);
   if(i)afterBath45(y);else{
    rug(-2.533,y,.127,4.01,4.3);
    sofa(-2.043,y,-.944,3.027);
    table(-2.043,y,.649,2.267,.904,.49);
    towels(-2.032,y+.49,.656);
    bottle(-3.147,y+.49,.558,.117,0xad7846);
   }
   steam(worldAt(6.053,y+1.24,.256),1.301);
   let sticks=group('香气 · 海盐与苦橙',home,6.053,y+.921,.265);
   let a=model(sticks,false);
   for(let j=-3;j<=3;j++)a.pole([0,0,0],[j*.059,.327+.017*cos(j),.112*sin(j*3.8)],.006,ash,wood,5);
   a.end();visibility(sticks,...worldAt(5.981,y,.26),30);
   rest(5.81,y,1.295,'香氛理疗',[5.742,y+1.427,1.369],[5.91,y+.994,.124],1.927,{
    list:['苦橙花 · 吸气四拍','海盐鼠尾草 · 呼气六拍','雪松 · 放松肩颈'],next:'选香',
    change:k=>{sticks.rotation.y=k*1.36},help:'按 Q 转动扩香藤条，空格望海。'
   });
   if(!i)rest(-2.46,y,.12,'松肩小憩',[-2.436,y+1.294,-.762],[-2.439,y+.638,.682],2.41)
  }
  function teaRoom(y){
   teaSalon(y);infuse45(y);
   teaTable(0,y,3.96,true);
   // The long sea table stays at the old seat. A screened preparation room
   // and a run of ceramic storage jars occupy the east wing.
   panelWall(8.991,y,.15,.24,3.78,8.87,ash,wood);
   for(let k=0;k<4;k++){
    let h=y+.522+k*.629;
    room.panel(8.564,h,.15,.673,.078,8.868,walnut,wood);
    room.panel(8.216,h-.06,.15,.046,.03,8.868,gold,luminous);
    for(let j=0;j<13;j++){
     let z=-3.825+j*.657,r=.137+.055*hash(k,j),v=h+.04;
     vessel(room,8.527,v,z,[[0,0],[r*.82,0],[r,.036],[r,1.714*r],[r*.744,1.941*r],[0,1.941*r]],(j+k)%3?ivory:hue,plain,10);
     room.disc(8.527,v+r*2,z,r*.756,.039,brass,brushed,10);
     room.panel(8.524-r,v+r,z,.019,.146,.102,ash,wood)
    }
   }
   rect(8.564,.15,.693,8.88,y,y+3.121,'wall');
   for(let z of [-2.91,.041,3.022]){
    table(5.859,y,z,3.087,1.053,.908,wood);
    teaSet(5.739,y+.909,z);
    lantern(5.86,y+3.78,z,.312,1.197)
   }
   sofa(-2.727,y,-2.573,3.505);
   table(-2.719,y,-.993,2.54,1.065,.576);
   teaSet(-2.731,y+.576,-1.016);
   plant(-9.117,y,2.68,.513,1.925);
   plant(3.479,y,-4.195,.468,1.931);
   rest(5.614,y,-.816,'看茶具与茶点',[5.739,y+1.438,-.618],[5.739,y+.99,.083],1.927,{fov:49})
  }
  // True pool reflection and refracted mosaic shader, with the original
  // walk-in perimeter slope, supported by a cutout rather than a solid floor.
  function pool(x,z,w,d){
   const [wx,wz]=at(x,z);
   water.setMatrixAt(pools10.length,new T.Matrix4().compose(new V(wx,2.154,wz),new T.Quaternion().setFromAxisAngle(Y,angle),new V(w,.04,d)));
   water.setColorAt(pools10.length,new T.Color(1,1,1));pools10.push([wx,wz,w,d,s.rotation]);
   recorded.pools.push(pools10.at(-1));
   game.surface((a,b)=>{
    if(abs(a-wx)>11||abs(b-wz)>11)return;
    const [u,v]=project(s,a,b),e=min(w*.5-abs(u-x),d*.5-abs(v-z));
    if(e>=0)return 2.17-.91*min(e,1)
   });
   shell.panel(x,.792,z,w+.25,.194,d+.264,0x85beba,rock);
   for(let k of sides){
    for(let a of [0,1]){
     const u=a?x:x+k*(w*.5+.107),v=a?z+k*(d*.5+.107):z;
     shell.panel(u,1.521,v,a?w+.43:.214,1.326,a?.214:d+.007,a&&k>0?0x55a5a3:ivory,rock);
     shell.panel(u,2.147,v,a?w+.475:.248,.114,a?.248:d+.018,ivory,rock);
     trim.panel(u,2.206,v,a?w+.416:.024,.008,a?.024:d,brass,brushed)
    }
   }
   rest(x,1.26,z,'在无边池听浪',[x,2.614,z-.813],[x,2.216,z+3.511],min(w*.48,3.541),
    {allow:(u,v)=>abs(v-z)<d*.5-.43&&abs(u-x)<w*.5-.45,help:'池边有浅水台阶。按 E 起身后朝任意一侧走出水面。'})
  }
  function lounger(x,y,z){
   rect(x,z,1.11,2.68,y,y+.59,'seat');
   curved(room,x,y+.279,z,1.125,.171,2.716,.184,oak,wood);
   for(let e of sides)room.panel(x,y+.166,z+e*.928,.862,.238,.161,brass,brushed);
   room.panel(x,y+.42,z+.466,1.076,.176,1.712,linen,fabric,.086);
   room.panel(x,y+.678,z-.82,1.076,.184,1.108,linen,fabric,.089,[.485,0,0]);
   room.panel(x,y+.843,z-.947,.821,.159,.319,hue,fabric,.079,[.485,0,0]);
   room.panel(x,y+.529,z+.76,1.109,.056,.447,hue,fabric,.027)
  }
  function sundial(x,y,z){
   const h=y+.934;
   rect(x,z,1.3,1.3,y,h+.462,'seat');
   vessel(room,x,y,z,[[.437,0],[.509,.064],[.459,.121],[.226,.279],[.217,.642],[.47,.826],[.771,.853],[.774,.909],[0,.909]],ivory,rock,32);
   room.disc(x,h-.017,z,.773,.029,brass,brushed,40);
   room.disc(x,h,z,.728,.015,charcoal,brushed,40);
   for(let r of [.109,.231,.479,.603,.707])fine.hoop(x,h+.009,z,r,.007,brass,brushed,'y',44);
   for(let j=0;j<72;j++){
    let u=j*PI/36-angle,l=j%6?.051:.169;
    fine.panel(x+sin(u)*.632,h+.013,z+cos(u)*.632,.016,.009,l,j%6?brass:linen,plain,0,[0,u,0])
   }
   const a=new V(0,0,-.464).applyAxisAngle(Y,-angle);
   room.face([x,h,z],[x+a.x,h,z+a.z],[x,h+.452,z],[x,h+.445,z],brass,brushed);
   room.pole([x+a.x,h,z+a.z],[x,h+.452,z],.014,brass,brushed,8);
   rest(x,y,z,'读海上日晷',[x+.174,h+1.17,z-.984],[x,h+.062,z],2.12,{
    note:()=>IslandClock.time(IslandClock.minutes)+' · '+IslandClock.name(),
    help:'晴天看铜针的影子，夜间可抬头看星空。',fov:68
   })
  }
  // Stitched radial shells. The two skins, fascia, edge light and battens
  // follow the same surface rather than intersecting a flat ceiling.
  function crown(x,y,z,rx,rz,type){
   const n=64,ring=type===2?.324:type===3?.176:.028;
   const evalPt=(a,r,h=0)=>{
    let w=type===1?1+.13*cos(3*a):type===4?1+.095*cos(2*a):1;
    let d=type===0?.86*cos(a*2)*r*r+.44*r*r*r:
     type===1?1.473*(1-r)+.473*r*r*cos(3*a):
     type===2?.611*(1-r)+.673*r*sin(a):
     type===3?1.72*(1-r)*(1-r)+.398*r*r*cos(4*a):
      .683*cos(2*a+.643)*r*r+.79*r*cos(a)+.332*r*r;
    return [x+w*rx*r*cos(a),y+3.866+d+h,z+w*rz*r*sin(a)]
   };
   const roof=Skins10.create(s.x,0,s.z,.253);
   const hit=(...points)=>roof(...points.map(([x,y,z])=>[x*cos(angle)+z*sin(angle),y,z*cos(angle)-x*sin(angle)]));
   for(let i=0;i<n;i++){
    let a=i*TAU/n,b=(i+1)*TAU/n;
    const p=(t,r,h)=>evalPt(t,r,h);
    for(let j=0;j<6;j++){
     let r=lerp(ring,1,j/6),u=lerp(ring,1,(j+1)/6);
     let c=type===3?0x6c8276:type===2?0x9d8165:type===4?0xdddfd5:ivory;
     const t=p(a,u,.175);hit(p(a,r,.175),p(b,r,.175),p(b,u,.175),t);
     shell.face(p(a,r,.175),p(b,r,.175),p(b,u,.175),t,c,rock);
     shell.face(p(a,r,0),p(a,u,0),p(b,u,0),p(b,r,0),i%2?oak:ash,wood);
     if(i%2===0){
      let c=i%4===0?brass:walnut;
      trim.face(p(a,r,-.071),p(a,u,-.071),p(a,u,.004),p(a,r,.004),c,brushed);
      trim.face(p(a,r,.172),p(a,u,.172),p(a,u,.204),p(a,r,.204),brass,brushed)
     }
    }
    for(let r of [ring,1]){
     shell.face(p(a,r,-.039),p(b,r,-.039),p(b,r,.177),p(a,r,.177),ivory,rock);
     trim.face(p(a,r,-.076),p(b,r,-.076),p(b,r,-.039),p(a,r,-.039),gold,luminous);
     trim.face(p(a,r,.126),p(b,r,.126),p(b,r,.152),p(a,r,.152),brass,brushed)
    }
    if(i%8===0)lamp(...p(a,1,0),.41)
   }
   for(let j=0;j<4;j++){
    let a=PI*.25+j*PI*.5,[u,h,v]=evalPt(a,.735);
    column(u,y,v,h-y+.026,.171);
    trim.disc(u,y+.126,v,.218,.252,smoke,brushed,16);
    trim.disc(u,h-.177,v,.218,.233,walnut,wood,16);
    trim.disc(u,h-.243,v,.227,.058,brass,brushed,16);
    for(let t of [-.169,.169]){
     let q=evalPt(a+t,.77);
     trim.pole([u,h-.757,v],q,.052,brass,brushed,9)
    }
   }
   // A ring beam directly over the four bearings and a tension ring
   // holding the skylight. Both follow the same varying soffit elevation.
   for(let j=0;j<48;j++){
    let a=j*TAU/48,b=(j+1)*TAU/48;
    beam(trim,evalPt(a,.735,-.074),evalPt(b,.735,-.074),.187,.179,ash);
    beam(trim,evalPt(a,ring,-.038),evalPt(b,ring,-.038),.082,.111,brass,brushed)
   }
   // A recessed, walkable laminated skylight fills the oculus.
   const axis=evalPt(0,0,.132);
   for(let j=0;j<n;j++){
    const a=evalPt(j*TAU/n,ring,.132),b=evalPt((j+1)*TAU/n,ring,.132);
    shell.face(axis,a,b,b,0x9ec5d6,pane);hit(axis,a,b)
   }
  }
  function arbor(x,y,z,w,d,h){
   for(let e of sides){
    for(let k of sides)column(x+e*(w/2-.414),y,z+k*(d/2-.441),h,.123);
    shell.panel(x+e*(w/2-.414),y+h-.099,z,.202,.216,d,walnut,wood);
    shell.panel(x,y+h-.162,z+e*(d/2-.441),w,.314,.164,ash,wood);
    for(let a of sides){
     const u=x+a*(w/2-.414),v=z+e*(d/2-.441);
     beam(close,[u,y+h-.732,v],[u-a*.674,y+h-.238,v],.089,.092,walnut);
     close.panel(u,y+h-.468,v,.261,.066,.261,brass,brushed)
    }
   }
   let n=Math.ceil(d/.296);
   for(let j=0;j<=n;j++)shell.panel(x,y+h+.102,z-d/2+j*d/n,w,.239,.094,ash,wood,0,[-.326,0,0]);
   rect(x,z,w,d,y+h-.19,y+h+.25,'roof')
  }
  // The three roof rooms retain the same stair approach and sundial.
  // Their built-in furniture follows the roof: tensioned sail, twin
  // reading bays, or a segmented crescent beneath the oculus.
  function roofSeats(y){
   if(variant===0){
    const x=.227,z=-1.016;
    rug(x,y,.246,6.487,4.113);
    rect(x,z,4.822,1.21,y,y+.927,'seat');
    curved(room,x,y+.157,z,4.791,.233,1.24,.306,walnut,wood);
    for(let k=0;k<18;k++)(roofKit36?room:close).panel(x-2.163+k*.254,y+.261,z,.232,.122,1.323,ash,wood);
    if(!roofKit36){
     for(let e of sides){
      const u=x+1.107*e;
      close.panel(u,y+.42,z,2.19,.201,1.255,linen,fabric,.091);
      close.panel(u,y+.727,z-.461,2.237,.614,.29,0x99b2b2,fabric,.125,[-.183,0,0]);
      close.panel(x+1.839*e,y+.726,z-.12,.561,.481,.206,ivory,fabric,.073,[-.192,.229*e,.162]);
      close.panel(x+2.146*e,y+.617,z,.251,.364,1.154,oak,wood,.063)
     }
    }else roofKit36.batch('A',[[x,y,z]]);
    table(.273,y,.664,2.821,1.159,.419,wood);
    teaSet(.713,y+.419,.64);
    if(!roofKit36)for(let i=0;i<25;i++){
     let a=i/24-.5;
     close.panel(1.68+.741*a,y+.531,-.836,.044,.028,.994,ink[2],fabric);
     close.panel(1.68+.741*a,y+.301,-.359,.044,.451,.033,ink[2],fabric)
    }
   }else if(variant===1){
    rug(.097,y,.052,6.382,5.324);
    roofKit36?.batch('B',[[-.852,y,-1.089],[1.029,y,-1.089]]);
    for(let j=0;j<2;j++){
     const x=-.852+1.881*j,z=-1.089;
     rect(x,z,1.856,1.293,y,y+.941,'seat');
     curved(room,x,y+.204,z,1.874,.326,1.24,.331,0xbcb8ad,rock);
     if(roofKit36)continue;
     close.panel(x,y+.467,z,1.776,.231,1.191,linen,fabric,.114);
     for(let k=0;k<8;k++)close.panel(x-.763+k*.218,y+.796,z-.491,.223,.634,.299,ink[2],fabric,.078,[-.166,0,0]);
     close.panel(x+(.469*j-.24),y+.755,z-.17,.802,.286,.259,ink[0],fabric,.118,[-.326,.096,0])
    }
    for(let j of sides){
     let x=.13+1.141*j,z=.773+j*.133;
     const h=j<0?.419:.479;
     rect(x,z,1.317,1.317,y,y+h,'seat');
     vessel(close,x,y,z,[[.403,0],[.421,.047],[.181,h-.103],[.679,h-.081],[.699,h-.054],[.702,h],[0,h]],ivory,rock,25);
     if(j>0)teaSet(x,y+h,z-.011);else books(x,y+h,z,.514,.353,ink[1],.186)
    }
    for(let j=0;j<3;j++){
     const x=3.066+j*.667;
     silkShade(x,y+3.361,-1.201,1.422+.211*sin(j*2.41),.271,1)
    }
   }else{
    const point=(t,r,h)=>[.149+r*sin(t),y+h,1.817-r*cos(t)];
    roofKit36?.batch('C',Array.from({length:6},(_,j)=>[.149,y,1.817,.9-.36*j]));
    roofKit36?.batch('P',[.857,-.83,-.17].map(a=>[.149,y,1.817,a]));
    for(let k=0;k<32;k++){
     const a=-1.08+k*.0675,b=a+.0675;
     if(!roofKit36){
      const band=(r,t,h,u,c,M)=>room.face(point(a,r,h),point(b,r,h),point(b,t,u),point(a,t,u),c,M);
      band(2.374,2.374,.086,.364,walnut,wood);
      band(2.342,2.342,.338,.573,ink[0],fabric);
      band(2.342,3.301,.573,.573,k%8===0?0xe6c2ac:0xf0dbcb,fabric);
      band(3.301,3.377,.572,.992,0xb87362,fabric);
      band(3.377,3.54,.992,.992,ink[2],wood);
      band(3.54,3.54,.059,.992,ink[2],wood);
     }
     if(k%2===0){
      const v=point(a+.0675,2.933,0);
      rect(v[0],v[2],.436,1.241,y,y+.991,'seat',a+.0675)
     }
     if(roofKit36)continue;
     if(k%7===1){
      const p=point(a,3.067,.789);
      close.panel(...p,.674,.468,.229,k%3?ivory:ink[4],fabric,.095,[-.123,-a,.126])
     }
     if(!k||k===31){
      const t=k?b:a;
      room.face(point(t,2.374,.081),point(t,2.374,.573),point(t,3.54,.989),point(t,3.54,.074),walnut,wood)
     }
    }
    for(let r of [1.884,1.969,2.011])for(let j=0;j<40;j++){
     const pt=t=>[.27+r*cos(t),y+.014,.511+r*.636*sin(t)];
     beam(close,pt(j*TAU/40),pt((j+1)*TAU/40),.015,.012,brass,brushed)
    }
    table(.249,y,.733,2.831,1.298,.431,rock);
    teaSet(.107,y+.432,.736)
   }
   plant([11.02,8.11,6.576][variant],y,1.106,.583,1.933)
  }
  function sky(y,ext){
   const [l,r,b,f]=ext;
   if(variant===0)crown(1.82,y,-.24,9.202,5.912,0);
   if(variant===1){
    arbor(1.044,y,-.539,12.052,8.022,3.364);
    for(let e of sides){
     shell.panel(1.044,y+3.468,-.539+e*4.065,12.241,.293,.159,ivory,rock);
     trim.panel(1.044,y+3.34,-.539+e*4.151,12.133,.031,.027,gold,luminous);
     shell.panel(1.044+e*6.057,y+3.468,-.539,.159,.293,8.126,ivory,rock)
    }
   }
   if(variant===2)crown(.831,y,.365,6.626,5.53,2);
   if(variant===3)crown(.628,y,.27,11.382,6.554,3);
   if(variant===4)crown(.46,y,-.254,10.195,6.324,4);
   if(tea)teaTable(1.48,y,1.69,true);
   else if(spa){
    const beds=[-1.22,1.31,3.84];
    roofKit36?.batch('G',beds.map(u=>[u,y,.451]));
    for(let u of beds)therapy(u,y,.451);
    table(1.31,y,-2.296,4.818,.884,.814,wood);
    towels(1.31,y+.814,-2.293);
    for(let u of [0,2.6])bottle(u,y+.814,-2.264,.11,hue);
    rest(1.34,y,1.609,'海风冥想',[1.306,y+1.145,-.209],[1.306,y+1.633,6.634],2.38)
   }else{
    roofSeats(y);
    rest(.118,y,-1.135,'在观海榻休息',[.104,y+1.287,-.817],[.19,y+.792,1.797],2.45)
   }
   sundial(.126,y,f-1.369);
   plant(l+1.151,y,1.052,.469,1.636);
   if(variant!==2)plant(l+1.368,y,-2.131,.725,2.115);
   for(let k of sides){
    let u=k<0?l+.737:r-.737;
    if(k<0&&l>-10.34)continue;
    slats([u,-3.16],[u,-.302],y,2.558,14,.075,.143,ash,.66)
   }
  }
  // Cantilevered gardens, cut into shorter runs wherever a gallery passes.
  // Palm spears and cascading leaves share a single local, non-shadowing batch.
  function garden(x,y,z,w,d,vary=0){
   const flat=w>d,L=max(w,d),depth=min(w,d);
   rect(x,z,w,d,y,y+.62,'pot');
   curved(shell,x,y+.278,z,w,.52,d,.5*depth,stone,rock);
   curved(trim,x,y+.557,z,w+.029,.059,d+.029,.5*depth,brass,brushed);
   curved(trim,x,y+.581,z,w-.089,.022,d-.089,.425*depth,0x443722,plain);
   if(variant===0&&flat&&y===base){beachLeaves(x,y,z,w,d,vary);return}
   if(tea&&flat&&y>6.4){bayPlants45(x,y,z,w,d);return}
   let n=Math.ceil((L-depth+.28)*3.86);
   for(let j=0;j<n;j++){
    let off=(j/(n-1)-.5)*(L-depth),ax=x+(flat?off:0),az=z+(flat?0:off),h0=y+.592;
    for(let k=0;k<11;k++){
     const q=hash(j+vary,k),a=j*.853+k*2.4,c=cos(a),s=sin(a),r=depth*(.25+q*.452),w=.086+.056*q,
      h=(.618-.328*q)*(.86+.37*sin(j*.612+vary)),dip=k%4===0?.56:.021,
      end=[ax+c*r,h0+h*.561-dip,az+s*r],p=[ax,h0,az],u=[ax+c*r*.732,h0+h,az+s*r*.732];
     for(let e of sides){
      let v=[u[0]-e*s*w,h0+h-.093,u[2]+e*c*w];
      leaves.face(p,v,end,u,e<0?[0x5b8a4a,0x446f41,0x6b954c,0x71934b][k%4]:[0x36573a,0x3d6641,0x3a713e][k%3],plain)
     }
    }
   }
  }
  // Curved solar screens are set clear of the door track. Their spacing,
  // twist and height vary with orientation and the depth of each terrace.
  function screen(x,y,z,rx,rz,a,b,h,n,k=0){
   const point=t=>[x+rx*cos(t),z+rz*sin(t)];
   for(let i=0;i<n;i++){
    let t=lerp(a,b,(i+.5)/n),[u,v]=point(t),a0=lerp(a,b,i/n),a1=lerp(a,b,(i+1)/n);
    let angle=Math.atan2(rz*cos(t),rx*sin(t)),dy=k?.42*(.5+.5*sin(i*PI/n*3.4)):.021;
    shell.panel(u,y+(h+dy)*.5,v,.092,h-dy,.29,k?0xc4b497:ash,wood,0,[0,angle+.27,0]);
    trim.panel(u,y+h-.06,v,.108,.089,.298,brass,brushed,0,[0,angle+.27,0]);
    segment(trim,point(a0),point(a1),y+h-.13,.103,.085,brass,brushed,.023);
    if(i%3===0)line(point(a0),point(lerp(a,b,min(i+3,n)/n)),.269,y,y+h,'wall')
   }
  }
  // Independent perimeter treatments. A bottom track and serviceable head
  // rail carry each array of vertical fins, including the night-light reveal.
  function bay(x,y,z,rx,rz,a,b,h,style,n=30){
   const arc=t=>[x+rx*cos(t),z+rz*sin(t)];
   for(let j=0;j<n;j++){
    const p=arc(lerp(a,b,j/n)),q=arc(lerp(a,b,(j+1)/n));
    let m=style===2?wood:rock;
    segment(shell,p,q,y+.113,.218,.226,ivory,rock,.029);
    segment(shell,p,q,y+h-.143,.29,.286,style===2?walnut:ivory,m,.029);
    segment(trim,p,q,y+h-.309,.205,.039,gold,luminous,.012);
    if(style===1){
     shell.face(up(p,y+.186),up(q,y+.186),up(q,y+h-.204),up(p,y+h-.204),0xc3ebec,exterior);
     if(!(j%3))shell.panel(p[0],y+h*.5,p[1],.092,h,.092,brass,brushed)
    }else{
     let t=lerp(a,b,(j+.5)/n),[u,v]=arc(t),r=Math.atan2(rz*cos(t),rx*sin(t));
     const aperture=id==='E2'&&x>0?1-R8.smooth(1.19,2.019,abs(u-5.296)):0;
     const bottom=max(2.394*aperture,.11+(h-1.05)*(.5+.49*cos(PI*2*j/n+(style===2?1:0)))*.67);
     if(style===2){
      shell.panel(u,y+.5*(h+bottom),v,.114,h-bottom,.379,ash,wood,0,[0,r+.314,0]);
      trim.panel(u,y+bottom,v,.125,.084,.392,brass,brushed,0,[0,r+.314,0])
     }else{
      shell.panel(u,y+h*.5,v,.153,h,.381,ivory,rock,0,[0,r+.692,0]);
      trim.panel(u,y+h*.5,v,.161,h-.523,.119,brass,brushed,0,[0,r+.692,0])
     }
    }
    if(j%3===0)line(p,arc(lerp(a,b,min(j+3,n)/n)),.222,y,y+h)
   }
  }
  function porch(){
   if(id==='G'){
    // Paired glass bays over the terrace, continuous through both levels.
    for(let e of sides){
     for(let i=0;i<2;i++){
      let x=e*6.974,z=5.771,y=lvl(i),r=i?2.904:3.845;
      bay(x,y,z,e*r,i?2.361:2.261,.046,PI-.056,rise-.36,1,35);
      // The caps close the overhanging portion of the ground floor conservatory.
      if(i)for(let v=0;v<20;v++){
       const q=(j,h)=>[x+cos(j*PI/20)*(r+.322),h,z+sin(j*PI/20)*2.656];
       shell.face([x,y+rise-.235,z],q(v+1,y+rise-.235),q(v,y+rise-.235),[x,y+rise-.235,z],ivory,rock);
       shell.face(q(v,y+rise-.235),q(v+1,y+rise-.235),q(v+1,y+rise-.355),q(v,y+rise-.355),brass,brushed)
      }
     }
    }
   }else if(id==='E3'){
    // Pale ceramic vertical shutters on the shaded end of each shrinking deck.
    for(let i=0;i<3;i++){
     const x=i===2?-7.111:-8.204;
     bay(x,lvl(i),4.918,i===2?2.42:2.974,i===2?1.873:2.447,.313,2.975,rise-.38,0,23)
    }
   }else if(id==='E2'){
    // A single continuous ribbon of overhead timber, low on either side.
    for(let k of sides){
     const x=k*7.133;
     bay(x,base,5.615,3.787,2.251,.131,PI-.131,rise-.379,2,33)
    }
   }else if(id==='E1'){
    for(let e of sides){
     let x=8.641*e;
     for(let k of sides){
      drape(x+k*2.027,12.112,base,3.031,3.272,PI*.5);
      line([x+k*2.027,10.534],[x+k*2.027,13.689],.098,base,base+3.03)
     }
    }
   }else{
    // Raised sill meets the two existing oblique timber walks.
    curved(shell,0,2.057,-6.158,3.742,.074,1.347,.295,stone,rock);
    for(let k of sides){
     let x=k*5.865;
     bay(x,base,5.346,k*3.915,1.302,.186,PI-.518,rise-.381,2,27);
     for(let t of [-1,0,1])lantern(x+t*1.197,base+rise-.39,7.879,.312,1.06+.261*cos(t*PI))
    }
   }
  }
  function signature(){
   const y=base,h=rise-.38;
   switch(id){
    case 'E1':
     for(let e of sides){
      garden(5.201*e,y,6.55,4.31,.769,3);
      garden(7.791*e,lvl(1),6.941,4.02,.828,5);
     }
     screen(3.86,lvl(1),-.314,4.403,3.189,-1.992,.861,3.061,41,1);
     plant(6.151,lvl(1),.827,.745,2.48);
     break;
    case 'E2':
     for(let e of sides){
      garden(5.398*e,lvl(1),8.854,5.118,.817,5);
      garden(11.928*e,y,4.541,.92,6.769,9);
      garden(4.628*e,lvl(2),6.84,4.74,.839,1)
     }
     screen(6.59,lvl(1),3.74,3.849,3.174,-.455,1.772,h,28);
     for(let k=0;k<3;k++)plant(9.471,lvl(1),-3.6+1.517*k,.585,1.928);
     break;
    case 'E3':
     // Three vertically staggered banks of brise-soleil around the bedroom.
     for(let j=0;j<3;j++){
      const x=8.557-.973*j,z=3.283+.125*j;
      screen(x,lvl(j),z,2.975,3.226,-.31-j*.132,1.711+.17*j,h,27,1);
      garden(-7.176+j*.517,lvl(j),j===0?6.462:j===1?8.831:7.449,3.41,.702,j)
     }
     garden(4.335,lvl(3),5.36,4.167,.795,1);
     garden(11.738,y,-1.116,.852,5.636,8);
     break;
    case 'Q':
     // The existing paired walkways terminate under the edge of this garden.
     curved(shell,0,lvl(1)+.128,-5.282,6.242,.256,1.367,.28,stone,rock);
     rect(0,-5.282,6.242,1.367,lvl(1),lvl(1)+.256,'pot');
     garden(0,lvl(1)+.256,-5.282,6.194,1.317,1);
     for(let e of sides){
      garden(8.06*e,lvl(1),6.156,4.293,.881,7);
      garden(10.042*e,y,4.212,.829,3.51,8);
      slats([e*10.52,1.384],[e*10.52,-3.244],lvl(1),2.742,19,.092,.32,ash,-.31*e)
     }
     screen(7.61,lvl(1),.027,2.267,3.72,-2.53,1.011,3.201,32);
     plant(7.497,lvl(1),1.599,.604,2.059);
     break;
    case 'G':
     for(let j=0;j<2;j++)for(let e of sides){
      garden(6.774*e,lvl(j),j?6.82:6.973,3.984,.744,2);
      garden(e*(j?11.556:12.755),lvl(j),.276,.65,5.982,4)
     }
     for(let e of sides){
      if(e>0)screen(4.238,lvl(2),.476,3.712,4.168,-1.636,.945,2.844,32,1);
      else screen(-6.372,lvl(2),.172,-3.368,3.966,-.904,.885,2.861,23,1);
      garden(6.99*e,lvl(2),5.956,4.087,.923,7)
     }
     break
   }
  }
  // One alpha batch per house for contact beneath the broad, sheltered
  // furnishings. These soft shadows stay in place when the sun map moves.
  function occlude(){
   const g=new T.BufferGeometry(),p=[],uv=[],ix=[];
   for(let [x,y,z,w,d] of patches){
    const i=p.length/3,u=w*.608+.106,v=d*.616+.113;
    p.push(x-u,y,z-v,x-u,y,z+v,x+u,y,z+v,x+u,y,z-v);
    uv.push(0,0,0,1,1,1,1,0);ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
   visibility(R8.draw(home,g,contact,'漫射投影',false),s.x,5,s.z,75)
  }
  const deck=tea?[-12.28,12.28,-7.42,11.16,3.18]:[variant===0?-12.268:-13.48,13.48,variant===0?-6.954:-7.38,16.18,variant===0?5.14:variant===2?2.65:spa?4.929:3.81];
  const pw=spa?8:id==='E3'?10.94:10,pd=spa?4.82:4.22,pz=12.65;
  plate(deck,base,.469,tea?null:[-pw/2,pw/2,pz-pd/2,pz+pd/2],oak);
  {
    const deckFinish=variant===1||spa?rock:wood,y=base;
    const innerW=id==='E1'?20.83:21.51,x=id==='E1'?.336:0;
    room.panel(x,y+.003,.188,innerW,.006,11.245,variant===1?0xded6bf:spa?0xe1ded3:!variant?0xe7cba7:0xdab197,deckFinish);
    for(let j=-18;j<=18;j++){
     room.panel(x,y+.007,.162+j*.293,innerW-.01,.0013,.005,variant===1||spa?0xbab196:0x96785d,plain)
    }
  }
  fence(deck,base,tea?3.64:2.33);
  // Slim spun concrete dolphin piles with a tidal stain and a bronze collar.
  for(let x of [-10.18,-4.09,4.09,10.18])for(let z of [-4.731,3.431,tea?9.05:9.71,...(tea?[]:[14.61])]){
   if(z>14&&abs(x)<6)continue;
   shell.disc(x,.495,z,.321,2.135,stone,rock,12);
   shell.disc(x,.016,z,.341,.637,0x526a64,rock,12);
   shell.disc(x,1.352,z,.396,.393,walnut,wood,12);
   rect(x,z,.581,.581,-1.51,base-.462,'post')
  }
  for(let e of sides){
   plant(5.416*e,base,-6.46,.491,1.983);
   if(!tea){
    plant(11.793*e,base,12.157,.498,1.721);
    for(let j of [-1,1])lounger(e*(8.412+1.016*j),base,12.232);
    if(spa||variant===0)arbor(8.641*e,base,12.174,5.314,4.779,3.023);
    rest(e*8.412,base,12.288,'在池畔晒太阳',[e*7.396,base+1.054,11.53],[e*6.976,base+.641,14.439],1.684)
   }else{
    plant(10.681*e,base,8.989,.658,2.129);
    sofa(e*6.212,base,7.591,4.124);
    table(e*6.212,base,8.956,3.56,.948,.528,wood);teaSet(e*6.212,base+.53,8.956)
   }
  }
  if(!tea)pool(0,pz,pw,pd);
  for(let i=0;i<levels;i++){
   let y=lvl(i),top=i===levels-1;
   let ext=i===0?deck:!top?[-12.13,variant===2&&i===2?10.12:12.41,-6.12,variant===2&&i===2?8.216:9.613,2.17]:
    [[-12.07,12.38,-6.094,8.493,2.054],[-11.38,9.47,-6.043,8.176,2.039],[-10.182,7.936,-6.208,7.027,1.761],
     [-11.682,11.684,-5.917,8.964,1.813],[-11.978,11.787,-6.115,9.145,2.075]][variant];
   if(i){plate(ext,y,.38,stairHole,stone);fence(ext,y)}
   if(top){sky(y,ext);continue}
   stairs(y,i);envelope(y,i);
   for(let e of sides){
    let x=e*(i?7.65:10.39);
    if(id==='E1'){
     column(x,y,7.209,rise-.38,.173);
     for(let j=0;j<6;j++){
      let u=x-e*(.296+j*.257);
      slats([u-.066,7.214],[u+.066,7.214],y,rise-.38,1,.094,.386,ash,e*.454,true)
     }
    }
   }
   if(!i){
    if(guest)suite();else{shopNook(y);if(spa)sanctuary(y,i);else teaRoom(y)}
   }else if(spa)sanctuary(y,i);
   else if(i===1){
    bed(5.256,y,-.327);
    plant(-8.739,y,3.128,.446,1.678);landing45(y)
   }else{
    teaTable(1.486,y,1.447,true);
    plant(6.714,y,-2.578,.684,1.989)
   }
  }
  signature();porch();insideFinish();outsideFinish();
  decks45(lvl(levels-1));flush45();occlude();finishPrinting();
  const description='从门厅沿木梯上楼，共 '+levels+' 层。'+(tea?'临海长桌品茶，木梯外廊选茶点，屋顶有日晷。':spa?'沿木梯外侧选浴品，去理疗床边选香，或穿过玻璃厅去泡池。':['窗前读帆船手记，穿过纱帘到无边池。','用窗前的单筒镜望海，二楼可以读书。','窗边写生，三楼画架可分层绘出月夜。'][variant]) +
   ['屋顶弯榻边可练习系缆。','二楼围读湾岸小志，顶层后柱间可转动罗盘。','二楼屏前可换茶，顶层有可拨动的陶制月相。','顶层长桌后可揭盖看茶样。','顶层弧形木屏内有潮息练习。'][variant];
  if(id==='E1'||id==='E3')Trips.point(id,name,...worldAt(0,base,-3.61),face,-.089,description,4.13);
  else bySpot(tea?'tea':spa?'G':'E').desc=description;
  use(0,base,-5.386,name+' · 查看楼层',()=>Trips.pick(name,description,[
   [tea?'一层 · 品茶':spa?'一层 · 香氛理疗':'一层 · 海景套房',tea?'从长桌后方入座。':spa?'入门向左，穿过格栅。':'面朝海，左侧卧室，床头墙后为浴室。',()=>toast(description,4)],
   [levels+' 层 · 海上日晷','入门右转，在楼梯尽头沿旁边走廊折回，可继续向上。',()=>toast('沿楼梯到顶层，在临海露台读日晷。',3.7)]
  ]),2.169);
  // Repeated tea services share one copy of each material mesh. Each
  // building keeps its own instance list and distance/frustum culling.
  if(servings.length){
   if(!teaKits.has(tea)){
    let kit=model(new T.Group(),false);
    porcelain(kit,0,0,0,false);teaKits.set(tea,kit.end())
   }
   for(const obj of teaKits.get(tea).children){
    const mesh=new T.InstancedMesh(obj.geometry,obj.material,servings.length);
    servings.forEach((v,i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(...v)));
    mesh.name='刻花小盏';mesh.receiveShadow=true;fine.parent.add(mesh)
   }
  }
  roofKit36?.finish(room.parent);
  for(let m of [shell,trim,room,fine,leaves,close])m.end()
 }
 // At the E2 spur the old curved bridge has two overlapping end rails,
 // two side returns and a pair of uprights directly in the two walking
 // lines. Fit the junction before physics imports the architecture list.
 // Exact local coordinates + section checks isolate these particular parts.
 function fitSpur(){
  const site=byId.E2;
  const ends=[[2.292,-19.639],[2.262,-18.530],[3.238,-18.025],[3.388,-18.643],[1.334,-19.245]];
  const toes=[[2.184,-18.402],[3.178,-17.887],[3.536,-18.617],[1.232,-19.137]];
  const posts=[[1.771,-18.826,.87,-18.799],[3.467,-19.1,3.291,-18.061]];
  const find=(x,z,items)=>{
   if(abs(x-215)>3.4||abs(z-2)>3.4)return;
   const [u,v]=project(site,x,z);
   return items.find(([a,b])=>abs(a-u)<.006&&abs(b-v)<.006)
  };
  const move=(x,z)=>{const p=find(x,z,posts);return p&&local(site,p[2],p[3])};
  // If the junction has already been opened by the bridge builder, leave it alone.
  if(!architecture.solids.some(r=>r[7]==='rail'&&abs(r[2]-.086)<.001&&find(r[0],r[1],ends)===ends[0]))return;
  const removed=new Set();
  for(let r of bounds){
   if(r.kind!=='wall'||r.top>5.41||r.w>.14)continue;
   if(move(r.x,r.z))removed.add(r)
  }
  for(const r of removed){
   const pos=move(r.x,r.z);
   for(const bucket of walls.values()){
    let index=bucket.indexOf(r);if(index!==-1)bucket.splice(index,1)
   }
   bounds.splice(bounds.indexOf(r),1);block(...pos,r.w*2,r.d*2,0,r.bottom,r.top,r.kind)
  }
  for(let a of recorded.walls){
   const pos=move(a[0],a[1]);if(pos&&a[2]<.29&&a[6]<5.41){a[0]=pos[0];a[1]=pos[1]}
  }
  let solids=architecture.solids;
  for(let j=solids.length-1;j>=0;j--){
   let a=solids[j];
   if(a[7]==='rail'&&abs(a[2]-.086)<.001&&find(a[0],a[1],ends))solids.splice(j,1)
  }
  // Compact only the two existing instanced batches. Keep their materials,
  // colours, transforms and previously determined route geometry intact.
  for(let mesh of pathGroup.children){
   if(!mesh.isInstancedMesh||!mesh.instanceColor||![boxG,roundG].includes(mesh.geometry))continue;
   const m=mesh.instanceMatrix.array,c=mesh.instanceColor.array;
   let kept=0;
   for(let j=0;j<mesh.count;j++){
    const k=j*16,x=m[k+12],z=m[k+14],y=m[k+13];
    if(mesh.geometry===roundG&&y>2&&y<2.96&&(find(x,z,ends)||find(x,z,toes)))continue;
    let p=move(x,z);
    if(p&&y<=5.44){m[k+12]=p[0];m[k+14]=p[1]}
    if(kept!==j){m.copyWithin(kept*16,k,k+16);c.copyWithin(kept*3,j*3,j*3+3)}
    kept++
   }
   mesh.count=kept
  }
  // A flush stone threshold sits just above the overlapping timber boards.
  const plate=model(group('中舍 · 栈桥交接台',root,site.x,0,site.z,site.rotation*rad),false);
  curved(plate,2.424,2.014,-19.472,2.79,.045,2.248,.923,stone,rock,9);
  for(let r of [.664,.735])plate.hoop(2.424,2.042,-19.472,r,.011,brass,brushed,'y',30);
  plate.end()
 }
 fitSpur();
 // The bridge generator omits two bay sections beside the old E1 footprint.
 // Continue the *outer* handrail where the new deck curves away from it.
 function railReturn(){
  const s=byId.E1,stream=groundRoutes.find(r=>r.kind==='roof'&&r.segments.some(p=>hypot(p.x-202.78,p.z+37.10)<.05));if(!stream)return;
  const t=model(visibility(group('北舍 · 回廊扶手',root),s.x,2,s.z,144));
  for(let j=1;j<stream.segments.length;j++){
   let a=stream.segments[j-1],b=stream.segments[j],w=stream.width/2-.15;
   for(let k of [-w,w]){
    const A=a.q(k),B=b.q(k),x=(A[0]+B[0])*.5,z=(A[2]+B[2])*.5,[u,v]=project(s,x,z);
    if(u< -13.4||u> -10.59||v> -6.46)continue;
    if(architecture.solids.some(box=>box[7]==='rail'&&hypot(box[0]-x,box[1]-z)<.21))continue;
    block(x,z,.086,hypot(A[0]-B[0],A[2]-B[2])+.031,Math.atan2(B[0]-A[0],B[2]-A[2])/rad,1.998,2.987,'rail');
    for(let h of [.46,.71,.93])t.pole(a.q(k,1.998+h),b.q(k,1.998+h),h===.93?.043:.016,h===.93?0x885c39:0xd9c497,plain,8)
   }
  }
  t.end()
 }
 railReturn();

 build('E1','北舍 · 风帆',2,0x547e86,0,'01   /   SPINNAKER');
 build('E2','中舍 · 晨汐',3,0x315985,1,'02   /   DAYBREAK');
 build('E3','南舍 · 月轮',4,0x9c6558,2,'03   /   LUNA');
 build('Q','海上茶厅',2,0x75846b,3,'TEA   /   CAMELLIA');
 build('G','水疗亭',3,0x628d86,4,'SPA   /   NEREID');
 // Work from the registered bridge cross-sections. Fixings remain outside
 // the handrail and below the finished deck, including the E2 fork.
 function waterWalks(){
  const nodes=Object.values(houses).map(h=>{
    const s=byId[h.id];
    return {s,g:furnish(root,s,'木廊 · '+h.name,3.4,61)}
  });
  for(const route of groundRoutes){
   if(route.kind!=='roof')continue;
   const seg=route.segments,w=route.width*.5;
   for(let i=1;i<seg.length;i++){
    const a=seg[i-1],b=seg[i];if(a.under&&b.under)continue;
    let g,d=29.2;
    for(let node of nodes){
     const r=hypot(a.x-node.s.x,a.z-node.s.z);
     if(r<d){d=r;g=node.g}
    }
    if(!g)continue;
    const side=(k,h,q,t,c,M)=>{
     const A=a.q(k,h),B=b.q(k,h);
     g.panel((A[0]+B[0])/2,h,(A[2]+B[2])/2,hypot(A[0]-B[0],A[2]-B[2])+.008,q,t,c,M,0,[0,-Math.atan2(B[2]-A[2],B[0]-A[0]),0])
    };
    for(let k of sides){
     side(k*(w-.156),a.y-.344,.125,.179,walnut,wood);
     side(k*(w-.05),a.y-.144,.044,.116,ash,wood);
     if(i%3===1)side(k*(w-.026),a.y-.179,.019,.088,gold,luminous);
     if(i%4===0){
      const pt=b.q(k*(w-.146),a.y-.341);
      g.panel(...pt,.341,.312,.321,walnut,wood);
      g.disc(pt[0],a.y-.451,pt[2],.187,.069,brass,brushed,8)
     }
    }
   }
  }
  for(let q of nodes)q.g.end()
 }
 waterWalks();
 moulds.clear();
 water.instanceMatrix.needsUpdate=true;vapor();
 return {root,houses,pools:pools10,studios,salons45}
})();
