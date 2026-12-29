// 双莓岛 · 岬湾四宅 / Three r160. Keep after Pantry10, Goods10, Garment10 and before physics.
// All plan coordinates are metres in the unchanged site frame. +z faces water.
// Static geometry and its collision plan are emitted together, before culling.
const Villa10=(()=>{
 const {group,model,visibility,lerp,smooth,hash}=R8;
 const root=group('岬湾四宅',scene),homes={},poses=[],water=[],porchSeats=[];
 const lime=0xe3e1d9,ivory=0xf5f3eb,cork=0xc8b29a,ash=0xbba48b,umber=0x76675d,
  brass=0xb19e84,ink=0x404544,bronze=0x655f58,lead=0x374749,foam=0xe1e8e6,linen=0xf1ebe1;
 // Guardrails and tableware retain their light, uncoated sky tint.
 const pane=R8.phong('海青夹胶玻璃',0xffffff,104,0x8ba3a6,{vertexColors:true,transparent:true,depthWrite:false,opacity:.14});
 pane.customProgramCacheKey=()=>'bay10.glazing';
 pane.onBeforeCompile=sh=>{
  commonSky(sh);
  sh.fragmentShader=skyCode+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 rd10=normalize(vViewPosition);
    vec3 ray10=inverseTransformDirection(reflect(-rd10,normal),viewMatrix);
    float fres10=pow(1.-abs(dot(normal,rd10)),3.);
    vec3 sky10=skyPaint(vec3(ray10.x,abs(ray10.y),ray10.z),.0);
    outgoingLight=mix(outgoingLight,pow(max(sky10,vec3(.0)),vec3(2.2)),.47+fres10*.4);
    diffuseColor.a+=.39*fres10;
    #include <opaque_fragment>`)
 };
 const veil=R8.phong('雾面夹绢',0xffffff,32,0x423933,{vertexColors:true,transparent:true,depthWrite:false,opacity:.77});
 const runner=R8.phong('瀑布水膜',0xffffff,95,0x82a8ad,{vertexColors:true,transparent:true,depthWrite:false,opacity:.55,emissive:0x247886,emissiveIntensity:.37});
 // Cast and constrain both residents in the same seat coordinate system.
 Trips.handlers.push(t=>{
  const p=Trips.peer(),b=state.peer;
  if(p?.kind!=='villa10Rest'||!b||!p.ready)return;
  const k=poses[p.room],a=partnerModels[1-state.seat];
  if(k&&a.root.visible&&hypot(b.x-k.x,b.z-k.z)<1.6&&abs(b.y-k.y)<1.25)k.pose(a,t,1-state.seat)
 });
 // Reuse two drawn textures for embroidered fabrics and an open guestbook.
 const plane10=new T.PlaneGeometry(1,1);
 const thread=R8.canvasTexture(1024,512,(p,w,h)=>{
  p.fillStyle='#ede3cc';p.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=3){p.fillStyle=i%2?'#704d2020':'#fff8dd4a';p.fillRect(i,0,1,h)}
  for(let j=0;j<h;j+=3){p.fillStyle=j%2?'#60381118':'#fff2d645';p.fillRect(0,j,w,1)}
  p.lineWidth=2;
  for(let t=0;t<2;t++){
   p.strokeStyle=['#c6ad83','#bca58b','#ac966b','#faf3df'][t%4];
   p.strokeRect(4+t*4,4+t*4,w-8-t*8,h-8-t*8)
  }
  for(let i=0;i<6;i++){
   p.strokeStyle=i%2?'#64868755':'#fdfaf266';p.lineWidth=i<2?4:1;
   p.beginPath();p.moveTo(w*.043,11+i*6);p.lineTo(w*.958,11+i*6);p.stroke()
  }
 },'编织水纹');
 const carpet=R8.phong('编织水纹',0xffffff,8,0x131210,{map:thread});
 const script=R8.canvasTexture(512,768,(p,w,h)=>{
  p.fillStyle='#faf5e7';p.fillRect(0,0,w,h);
  p.fillStyle='#866747';p.font='italic 37px Georgia';p.fillText('Twinberry   /   01',43,83);
  p.font='27px "PingFang SC",sans-serif';p.fillStyle='#524538';
  ['醒来时，海就在窗边。','两杯花茶，一盘浆果。','想和你在这里住久一点。'].forEach((s,j)=>p.fillText(s,44,152+58*j));
  p.fillStyle='#daa576';p.beginPath();p.arc(304,481,81,0,TAU);p.fill();
  p.strokeStyle='#557979';p.lineWidth=4;
  for(let j=0;j<19;j++){p.beginPath();for(let x=0;x<402;x++)p.lineTo(54+x,496+j*8+9*sin(x*.033+j*.33));p.stroke()}
 },'双人手记');
 const pageMat=R8.phong('手记',0xffffff,12,0x141313,{map:script});
 const glowMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{dark10:nightMix,t10:waveTime},
  vertexShader:'varying vec2 st10; void main(){st10=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float dark10,t10;varying vec2 st10;
  void main(){vec2 p=st10-.5;vec2 t=vec2(p.x*5.,p.y);float k=sin(73.*t.y+sin(t.x*14.+t10)+t10*1.3);
    float l=exp(-12.*(.5-abs(p.y)))*(.69+.23*cos(8.*t.x)+.071*k);
    gl_FragColor=vec4(vec3(.023,.42,.463),dark10*(.225+l*.73+.025*k));}`
 });
 const matShadow=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec2 st10; void main(){st10=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 st10;void main(){vec2 d=abs(st10);float a=length(max(vec2(0.),d-vec2(.51,.27))*vec2(2.,1.4));gl_FragColor=vec4(.048,.028,.024,(1.-smoothstep(.0,1.,a))*.35);}`
 });
 // Two new finishes shared across every room. The tiles repeat on exact
 // board courses and reuse the island's triplanar material and lighting.
 function sample(n,paint){
  const t=R8.canvasTexture(512,512,paint,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;return t
 }
 const ashTile=sample('梣木 · 错缝长板',(p,w,h)=>{
   for(let j=0;j<12;j++){
    const v=h*j/12,d=h/12;
    p.save();p.beginPath();p.rect(0,v,w,d);p.clip();
    for(let i=-1;i<2;i++){
     const x=(i+(j*5%12)/12)*w*.5,q=hash(i,j+72)*.07;
     p.fillStyle=['#e8d4ba','#ebd6b9','#f2e0c7','#eeddc1','#e9d5be'][Math.floor(hash(i+131,j)*5)];
     p.fillRect(x,v,w*.5,d);
     for(let n=0;n<52;n++){
      const y=v+d*hash(i*71+n,j+11),a=hash(i-n+83,j+13);
      p.lineWidth=.34+.82*hash(n+2,j);
      p.strokeStyle=n%3?'rgba(126,79,46,'+(.035+q)+')':'#fff6d82c';
      p.beginPath();p.moveTo(x,y);p.bezierCurveTo(x+64,y+8*a,x+168,y-6*a,x+256,y+2*a);p.stroke()
     }
     p.fillStyle='#866a4f99';p.fillRect(x,v,.81,d);p.fillRect(x,v,w*.5,.91);
     p.fillStyle='#fff2dcaa';p.fillRect(x,v+1,256,.78)
    }
    p.restore()
   }
 });
 const tideTile=sample('贝灰 · 磨石',(p,w,h)=>{
   p.fillStyle='#efebe2';p.fillRect(0,0,w,h);
   for(let i=0;i<5800;i++){
    const x=w*hash(i,14),y=h*hash(i,19),r=.44+2.54*pow(hash(i,27),3);
    p.fillStyle=['#b1a99870','#d3c7b56b','#ffffffbf','#9faeaa50','#b1b7ae63'][i%5];
    p.beginPath();
    for(let l=0;l<5;l++){
     let a=(l+hash(i,2))*.4*PI,u=r*(.53+hash(i,l)*.71);
     p.lineTo(x+cos(a)*u,y+sin(a)*u*.8)
    }
    p.fill()
   }
 });
 const parquet=R8.finish('梣木 · 长条拼铺',ashTile,[.273,.409,.398],1.338,.032,28,0x282622,.24);
 const aggregate=R8.finish('贝灰 · 手工水磨石',tideTile,[.394,.394,.394],1.09,.021,37,0x2b2922,.24);
 // A single type and paper atlas for seven bookcases. No per-book
 // object, shader, font download, plaque cache entry or interaction.
 const titles='港湾志 海边的家 白帆 潮汐笔记 近岸图说 拾贝 沿海灯标 夜航 星图 雨水花园 向海而居 云的故乡 散步地图 月湾航线 远岛 海风集 草木图谱 岛上四季 兰与蕨 南方花事 叶脉 棕榈 鸟鸣录 岩岸花园 雨林手记 蓝色洋流 鲸之歌 珊瑚 浅礁 夜潜图鉴 观潮 深海来信 潮间带 海鸟观察 旅途速写 风的形状 白墙与光 庭院图集 木构 织物 漆艺 设计年鉴 构造之美 版画小史 器物 釉的颜色 滨海建筑 玻璃与光'.split(' ');
 const factors=['#355760','#f4e6ce','#829798','#aa604e','#384756','#999561','#dbcdb0','#8c6854','#355347','#e0b882','#89524b','#c2d4cd'];
 const coverNames=['入港','晚灯','林下','同行'];
 const bindings=R8.canvasTexture(1024,512,(p,w,h)=>{
  p.textAlign='center';
  for(let i=0;i<64;i++){
   const x=32*(i%32),y=192*(i>>5),t=titles[i%titles.length],n=(i*7+(i>>2))%12;
   const dark=[0,3,4,7,8,10].includes(n);
   const c=dark?'#f9e9bd':'#283c40';
   p.fillStyle=factors[n];p.fillRect(x,y,32,192);
   p.fillStyle=c;p.fillRect(x+4,y+13,24,1.4);p.fillRect(x+4,y+175,24,1);
   p.font='600 16px "PingFang SC",sans-serif';
   [...t].forEach((a,j)=>p.fillText(a,x+16,y+38+j*19,21));
   p.fillStyle=dark?'#ecd088':'#71523b';p.font='10px Georgia';
   p.fillText(String(i+1).padStart(2,'0'),x+16,y+164);
   if(i%3)for(let j=0;j<3;j++)p.fillRect(x+10+j*4,y+137-j,2,7+j*2);
   const g=p.createLinearGradient(x,y,x+32,y);
   for(let [s,v] of [[0,'#18161088'],[.3,'#fff2cc24'],[.65,'#ffebcd00'],[1,'#16131188']])g.addColorStop(s,v);
   p.fillStyle=g;p.fillRect(x,y,32,192)
  }
  p.fillStyle='#eee4cf';p.fillRect(0,384,w,128);
  for(let j=0;j<110;j++){
   p.fillStyle=j%7?'#896f442e':'#bb926935';p.fillRect(3+j,395,1,110)
  }
 },'岬湾藏书 · 函装与平装');
 const bookMat=R8.phong('书脊 · 书衣 · 页口',0xffffff,16,0x1b1714,{map:bindings});
 // Pantry10 and Goods10 are loaded ahead of this file. Only build a
 // type at first close approach. Repeated copies share the indexed meshes.
 const samples=new Map(),pending=[];
 function sampleAt(parent,name,x,y,z,scale,yaw,near){
   const g=group('自用 · '+name,parent,x,y,z,yaw);g.scale.setScalar(scale);
   visibility(g,near.x,near.y,near.z,12.5);g.visible=false;
   pending.push({g,name,parent})
 }
 detailCallbacks.push(()=>{
   for(let i=pending.length-1;i>=0;i--){
    const {g,name,parent}=pending[i];if(!g.visible||!parent.visible)continue;
    if(!samples.has(name)){
     const source=new T.Group(),k=model(source,false);
     if(!Pantry10.make(k,name)&&!Goods10.make(k,name)){
      // Garment10 provides a shop pedestal. Keep the shirt and wire
      // hanger, omit only its counter stand when using a real clothes rail.
      const rail={...k,disc(){},pole(a,...args){if(a[2]>-.17)k.pole(a,...args)}};
      Garment10.make(rail,name)
     }
     k.end();const minY=new T.Box3().setFromObject(source).min.y;
     for(const m of source.children)m.position.y-=minY;
     samples.set(name,source.children)
    }
    for(const m of samples.get(name))g.add(m.clone(false));
    pending.splice(i,1)
   }
 });
 function build(id,accent,clay,high,top){
  const site=byId[id],A=id==='A',D=id==='D',east=id==='C1',west=id==='C2',a=site.rotation*rad;
  const home=group(site.name,root,site.x,0,site.z,a),loft=A?levels.lookout:top;
  const plan=(x,z)=>local(site,x,z),pt=(x,y,z)=>{let [u,v]=plan(x,z);return new V(u,y,v)};
  const lod=(name,x,y,z,reach,cast=true)=>{
   let g=group(name,home),[u,v]=plan(x,z);visibility(g,u,y,v,reach);return model(g,cast)
  };
  // Plane geometry is shared. Its UVs stay local under room transforms.
  const detail=group('织物与地影',home);visibility(detail,site.x,6,site.z,84);
  function plane(k,x,y,z,w,d,mat){
   let o=R8.draw(k,plane10,mat,mat.name,false);o.position.set(x,y,z);o.rotation.x=-PI/2;o.scale.set(w,d,1);return o
  }
  const textiles=[],occlusion=[];
  function stamp(list,x,y,z,w,d){
   list.push(new T.Matrix4().makeRotationX(-PI/2).scale(new V(w,d,1)).setPosition(x,y,z))
  }
  function printBatch(list,material,title){
   if(!list.length)return;
   let o=new T.InstancedMesh(plane10,material,list.length);
   list.forEach((mat,i)=>o.setMatrixAt(i,mat));
   o.name=title;o.receiveShadow=true;detail.add(o)
  }
  const shadow=(x,y,z,w,d)=>stamp(occlusion,x,y+.008,z,w,d);
  const m=lod('石廊与层板',0,8,2,950),b=lod('立面与遮阳',0,8,2,251),f=lod('嵌灯与扶手',0,7,3,112,false);
  const c=lod('花木与海风',0,7,3,154,false);
  const rooms=new Map(),updates=[],actions=[],lights={value:1},settings={lamps:true,drawn:false,flow:true,meal:false,tub:false,read:false,tea:false};
  homes[id]={home,settings,actions,heights:A?[2,high,loft,top]:[2,high,loft]};
  // Interior batches are split per storey and per wing. Small props use
  // the same material draw as large pieces in that room, including cutlery.
  function room(title,x,h,z,r=73){
   const wing=A&&abs(x)>12?Math.sign(x):0;
   const key=[h,wing,r<=57].join('/');
   if(!rooms.has(key))rooms.set(key,lod(title+' · '+h+'m',wing*18,h,wing?2:3,r<=57?46:70));
   return rooms.get(key)
  }
  // Cloned finishes use one program per surface across the four houses.
  // A room-local warm bounce also reaches C1/C2 beyond the V9 probe field.
  function lit(src){
   const mat=src.clone(),fn=src.onBeforeCompile,key=src.customProgramCacheKey();
   mat.customProgramCacheKey=()=>key+'|bay10';
   mat.onBeforeCompile=function(sh,...args){
    fn.call(this,sh,...args);
    sh.uniforms.halo10=lights;sh.uniforms.even10=nightMix;
    sh.vertexShader='varying vec3 homeP10;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n homeP10=position;');
    sh.fragmentShader='varying vec3 homeP10;uniform float halo10,even10;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 uv10=homeP10.xz;
      float fall10=1.-smoothstep(5.5,10.8,abs(uv10.y));
      float ceiling10=1.-smoothstep(.16,1.42,abs(abs(uv10.x)-2.36));
      float pool10=1.-smoothstep(.65,3.95,length(vec2(abs(uv10.x)-7.87,uv10.y-3.14)));
      float bay10=1.-smoothstep(.44,3.67,length(vec2(abs(uv10.x)-17.5,uv10.y-1.66)));
      float gather10=.092+fall10*(.176+.45*ceiling10+.602*pool10+.528*bay10);
      float room10=smoothstep(4.,5.16,homeP10.y);
      float bedLight10=room10*max(0.,pool10+bay10);
      float paperLight10=.036+bedLight10*.126;
      totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.,.897,.74)*paperLight10*
            (1.-even10)*halo10+vec3(1.,.704,.459)*halo10*(.107+.734*even10)*gather10);
    `)
   };
   return mat
  }
  const stone=lit(R8.travertine),wood=lit(R8.oak),cloth=lit(R8.wool),plaster=lit(R8.plain),metal=R8.brushed;
  const boards=lit(parquet),chips=lit(aggregate);
  // A few millimetres of finish below the existing felt and rugs.
  // Four wings share one pair of material batches, with no new foot planes.
  const wash=A?0xfff9ed:D?0xfff5ea:east?0xf5fbfd:0xf1f5ee;
  const oakTone=A?0xf6ead4:D?0xeccfb3:east?0xfff7e7:0xe2ceb8;
  function field(x,y,z,w,d,tint=oakTone,mat=boards,trim=true){
   const p=(s,t)=>[x+s*w/2,y+.00245,z+t*d/2];
   b.face(p(-1,1),p(1,1),p(1,-1),p(-1,-1),tint,mat);
   if(trim)for(let s of [-1,1]){
     f.panel(x+s*(w*.5-.009),y+.00285,z,.018,.0016,d,brass,metal);
     f.panel(x,y+.00285,z+s*(d*.5-.009),w-.036,.0016,.018,brass,metal)
   }
  }
  const light=new T.MeshBasicMaterial({color:0xffda99,vertexColors:true,side:T.DoubleSide});
  light.name='暖光灯带';
  const wall=(x,z,w,d,y,h,kind='structure',rot=0)=>{
   const [u,v]=plan(x,z);architecture.solids.push([u,v,w,d,site.rotation+rot,y,y+h,kind])
  };
  const floor=(x,z,w,d,y)=>game.floor(...plan(x,z),w,d,site.rotation,y);
  function line(k,p,q,y,h,d,col,mat=metal){
   const dx=q[0]-p[0],dz=q[1]-p[1],w=hypot(dx,dz);
   k.panel((p[0]+q[0])/2,y,(p[1]+q[1])/2,w+.004,h,d,col,mat,0,[0,-Math.atan2(dz,dx),0])
  }
  function action(key,x,y,z,label,fn,r=1.53,when=null){
   const [u,v]=plan(x,z);
   let k=R8.action(u,y,v,r,label,fn,()=>abs(P.y-y)<.59&&(!when||when()),.24);
   actions.push({key,x,y,z,act:k});return k
  }
  function toggle(key,x,y,z,on,off,r,when){
   return action(key,x,y,z,()=>settings[key]?off:on,()=>{
    let v=settings[key]=!settings[key];game.notice((v?on:off)+' · '+site.name,1.8)
   },r,when)
  }
  function lamp(x,y,z,power=.62){
   const v=pt(x,y,z);Skyline9.lamp(v.x,v.y,v.z,power,.19,.86);
   // The V9 bake exports signed 16-bit positions at 128 units per metre.
   if(abs(v.x)<254&&abs(v.z)<254)recorded.accents.push([v.x,v.y,v.z,3.9,power*.82])
  }
  // Filleted plan with a rolled nosing. Top and soffit are independent
  // triangle fans, while each return follows the very same corner stations.
  function outline(x,z,w,d,r,n=6){
   const pts=[];r=min(r,w*.499,d*.499);
   for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
    let t=PI*.5*(j+i/n);
    pts.push([x+(j===0||j===3?1:-1)*(w*.5-r)+r*cos(t),z+(j<2?1:-1)*(d*.5-r)+r*sin(t)])
   }
   return pts
  }
  function ring(k,path,y,h,col,mat){
   for(let i=0;i<path.length;i++){
    let [x,z]=path[i],[u,v]=path[(i+1)%path.length];
    k.face([x,y,z],[x,y+h,z],[u,y+h,v],[u,y,v],col,mat)
   }
  }
  function plate(k,x,y,z,w,d,h,r,col,mat,underside=col,back=mat,face=col,surface=mat){
   let path=outline(x,z,w,d,r);ring(k,path,y-h,h,col,mat);
   for(let i=0;i<path.length;i++){
    let [u,v]=path[i],[p,q]=path[(i+1)%path.length];
    k.face([x,y,z],[p,y,q],[u,y,v],[x,y,z],face,surface);
    k.face([x,y-h,z],[u,y-h,v],[p,y-h,q],[x,y-h,z],underside,back)
   }
  }
  function slab(x,y,z,w,d,r,deck=false){
   const terrace=y===top||A&&y===loft&&x>11;
   plate(m,x,y,z,w,d,.465,r,lime,stone,wash,plaster,terrace?0xe3d3bb:0xf3eee5,terrace?boards:chips);
   ring(b,outline(x,z,w+.014,d+.014,r+.007),y-.424,.069,frameColour,metal);
   ring(b,outline(x,z,w+.022,d+.022,r+.011),y-.393,.014,ivory,light);
   if(!deck){
    // Rounded corners are covered by two rectangles and short stepped returns.
    wall(x,z,w-2*r,d,y-.465,.465,'slab');wall(x,z,w,d-2*r,y-.465,.465,'slab');
    for(let i=1;i<=6;i++)for(let s of [-1,1]){
     let l=w-2*r+2*r*sqrt(1-((i-.4)/6)**2);
     wall(x,z+s*(d*.5-r+r*(i-.5)/6),l,r/6,y-.465,.465,'slab')
    }
    for(let j of [-1,1]){
     let tz=z+j*(d*.5-.51);
     b.panel(x,y-.524,tz,w-r*2,.132,.158,frameColour,metal);
     b.panel(x,y-.491,tz-.091*j,w-r*2-.08,.033,.021,ivory,light);
     b.panel(x,y-.514,tz+.09*j,w-r*2,.118,.068,shellColour,stone)
    }
   }
  }
  function rail(p,q,y,h=1.03){
   const dx=q[0]-p[0],dz=q[1]-p[1],d=hypot(dx,dz),n=Math.ceil(d/1.82);
   if(d<.05)return;
   line(b,p,q,y+h*.5,h-.083,.022,0x9bc3bf,pane);
   line(b,p,q,y+.05,.087,.081,frameColour);line(b,p,q,y+h,.059,.082,west?ash:frameColour,west?wood:metal);
   for(let i=1;i<n;i++){
    const x=p[0]+i*dx/n,z=p[1]+i*dz/n;
    f.panel(x,y+h*.5,z,.036,h,.036,frameColour,metal);
    f.disc(x,y+.036,z,.071,.072,frameColour,metal,8)
   }
   wall((p[0]+q[0])/2,(p[1]+q[1])/2,d,.076,y-.03,h+.052,'rail',-Math.atan2(dz,dx)/rad)
  }
  function balustrade(x,y,z,w,d,r,openings={}){
   let k=outline(x,z,w,d,r,4);
   for(let i=0;i<k.length;i++){
    let p=k[i],q=k[(i+1)%k.length],side=['front','left','rear','right'][i/5|0],gap=openings[side];
    if(i<4&&openings.right&&openings.right[1]>=z+d/2-.04){
     if(!i)rail(k[4],[x+w/2,z+d/2],y);
     continue
    }
    if(i%5!==4||!gap){rail(p,q,y);continue}
    let horiz=side==='rear'||side==='front',axis=horiz?0:1;
    if(p[axis]>q[axis])[p,q]=[q,p];
    const v=t=>horiz?[t,p[1]]:[p[0],t];
    if(gap[0]>p[axis])rail(p,v(gap[0]),y);
    if(gap[1]<q[axis])rail(v(gap[1]),q,y)
   }
  }
  function column(x,z,y,h,r=.213){
   const radius=max(r,.159);
   m.disc(x,y+h*.5,z,radius,h,shellColour,stone,16);
   b.disc(x,y+.124,z,radius+.048,.248,ivory,stone,14);
   b.disc(x,y+.271,z,radius+.018,.058,frameColour,metal,14);
   b.disc(x,y+h-.132,z,radius+.026,.239,frameColour,metal,14);
   b.panel(x,y+h-.046,z,radius*2+.121,.092,radius*2+.12,frameColour,metal);
   f.disc(x,y+h-.24,z,radius+.033,.023,brass,metal,14);
   wall(x,z,radius*1.957,radius*1.957,y,h,'post')
  }
  function wallPanel(x,y,z,w,h,d,col=wash,mat=plaster){
   m.panel(x,y+h*.5,z,w,h,d,col,mat);wall(x,z,w,d,y,h);
   if(w>2)for(let s of [-1,1]){
     const v=z+s*(d*.5+.011);
     b.panel(x,y+.047,v,w,.094,.025,frameColour,metal);
     f.panel(x,y+.105,v,w,.013,.021,lead,metal);
     b.panel(x,y+h-.094,v,w,.184,.067,ivory,stone)
   }
  }
  function reeds(x,z,w,y,h,ang=0,step=.216){
   let n=Math.ceil(w/step);
   for(let i=0;i<n;i++){
    let l=w*((i+.5)/n-.5);
    b.panel(x+cos(ang)*l,y+h/2,z-sin(ang)*l,w/n*.425,h-.126,.181,east?0xa6a9a1:west?ash:cork,wood,0,[0,ang+.301,0])
   }
   for(let q of [.069,h-.069])b.panel(x,y+q,z,w,.12,.199,frameColour,metal,0,[0,ang,0]);
   wall(x,z,w,.218,y,h,'structure',ang/rad)
  }
  // A rectangular opening sits behind the face of a mineral return.
  // Local u follows the sill; v always measures towards the weather side.
  const frameColour=A?0x637371:D?0x81776e:east?0x687e88:0x656f65;
  const shellColour=A?0xe0e2da:D?0xe8e0d5:east?0xe1e6e5:0xdedfd4;
  const basePane=R8.phong('岬湾 · 蓝灰中空外窗',0xffffff,94,0x678098,
    {vertexColors:true,transparent:true,depthWrite:false,opacity:.34});
  const glassBounds={x:site.x,z:site.z,angle:a,rx:A?25.4:12.8,rz:A?9.12:7.2,low:2,high:top};
  const facade=typeof Veranda10==='undefined'?basePane:Veranda10.glass(basePane,glassBounds);
  // A standalone fallback for builds without the island reflection pass.
  // The rail and the shower screen never use the facade material.
  if(typeof Veranda10==='undefined'){
   facade.customProgramCacheKey=()=>'bay10/blue-reveal';
   facade.onBeforeCompile=sh=>{
    commonSky(sh);
    sh.uniforms.villaGlow=lights;
    sh.fragmentShader=skyCode+'\n uniform float villaGlow;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eyeG=normalize(vViewPosition);
      vec3 Rg=inverseTransformDirection(reflect(-eyeG,normal),viewMatrix);
      float fG=pow(clamp(1.-abs(dot(normal,eyeG)),.0,1.),3.);
      float dG=smoothstep(1.25,6.75,length(vViewPosition));
      float outG=gl_FrontFacing?1.:0.;
      float noonG=1.-sundown;
      vec3 skyG=pow(clamp(skyPaint(vec3(Rg.x,abs(Rg.y),Rg.z),0.),.0,1.),vec3(2.2));
      vec3 tintG=vec3(.039,.089,.137);
      float greyG=clamp(.17+.31*fG+outG*(.15+.31*dG)*noonG,.0,.87);
      outgoingLight=mix(tintG,skyG*vec3(.69,.81,.93),greyG)
        +sundown*villaGlow*vec3(.077,.042,.018);
      diffuseColor.a=clamp(.103+.238*fG+outG*(.095+.545*dG*noonG+
        sundown*(1.-villaGlow)*.188),.085,.91);
      #include <opaque_fragment>`)
   }
  }
  facade.forceSinglePass=true;
  const wallStats={wall:0,opaque:0,openings:0};
  homes[id].wallStats=wallStats;
  function glassWall(x,z,w,y,h,ang=0,drape=false,outside=0,bed=false){
   const side=abs(ang)>1.48,wet=side&&z< -1.57,sign=outside||(side?Math.sign(x):Math.sign(z))||1;
   const dx=cos(ang),dz=-sin(ang),rot=[0,ang,0];
   const at=(u,t,n)=>[x+dx*u-dz*n*sign,y+t,z+dz*u+dx*n*sign];
   const part=(k,u,t,n,W,H,D,col,mat)=>k.panel(...at(u,t,n),W,H,D,col,mat,0,rot);
   const body=(u,t,n,W,H,D,kind='wall')=>{
     let [X,Y,Z]=at(u,t,n);wall(X,Z,W,D,Y,H,kind,ang/rad)
   };
   const sill=wet?1.61:side?(y>2?.71:.514):drape?.133:.779;
   const lintel=min(h-.319,bed?3.189:y===2?3.871:3.473);
   const rise=lintel-sill,depth=side?.394:.412;
   const shell=side&&wet?.662:side?.508:drape?.401:.475;
   const end=clamp(w*(1-(1-shell)*h/rise),min(.525,w*.108),w*.353);
   const bias=side?(z<0?-.22:.22):Math.sign(x)*.36;
   const left=-w/2+end*(1-bias)*.5,right=w/2-end*(1+bias)*.5;
   const length=right-left,mid=(right+left)*.5;
   wallStats.wall+=w*h;wallStats.opaque+=w*h-length*rise;wallStats.openings++;
   // Offset piers leave an uninterrupted interior skirting datum and
   // a deep exterior shadow. No opaque pane spans a door or a split bay.
   function pier(u,t,W,H,col){
     part(m,u,t+H/2,.089,W,H,depth,col,plaster);
     body(u,t,.089,W,H,depth);
   }
   pier(0,0,w,sill,shellColour);pier(0,lintel,w,h-lintel,ivory);
   for(const [u,L,s] of [[(left-w/2)/2,left+w/2,-1],[(right+w/2)/2,w/2-right,1]]){
     pier(u,sill,L,rise,shellColour);
     const jamb=s<0?left:right;
     part(b,jamb-s*.024,sill+rise*.5,.117,.048,rise,.344,frameColour,metal);
     part(b,jamb+s*.027,.112,-.121,.009,.194,.023,bronze,metal);
   }
   part(b,0,.061,-.124,w,.094,.038,frameColour,metal);
   part(b,0,.179,.302,w,.032,.032,frameColour,metal);
   part(b,mid,sill+.019,.113,length,.038,.462,frameColour,metal);
   part(b,mid,lintel-.021,.082,length,.042,.39,bronze,metal);
   // One correctly wound face per glazed opening. Specular alpha never
   // accumulates twice through front and back skins of a box.
   const l=sign>0?left:right,r=sign>0?right:left;
   b.face(at(l,sill+.043,-.045),at(r,sill+.043,-.045),at(r,lintel-.043,-.045),at(l,lintel-.043,-.045),
     east?0x88acbe:D?0x8ca5b2:0x91afbe,facade);
   body(mid,sill,-.045,length,rise,.089,'glass');
   const n=Math.max(1,Math.ceil(length/(D?2.67:2.31)));
   for(let i=0;i<=n;i++){
     const u=left+i*length/n;
     part(m,u,sill+rise/2,-.027,.084,rise,.142,frameColour,metal);
     part(f,u+(i===n?-.059:.059),sill+rise/2,.044,.056,rise-.107,.049,foam,metal)
   }
   for(const j of [sill+.068,lintel-.068]){
     part(b,mid,j,-.037,length,.066,.141,frameColour,metal);
     part(f,mid,j,.056,length,.061,.051,foam,metal);
     part(f,mid,j,.142,length,.012,.012,lead,metal)
   }
   if(drape){
     const track=lintel+.024,inside=-.193;
     part(b,mid,track,inside,length+.143,.087,.186,frameColour,metal);
     part(b,mid,track-.059,inside-.089,length+.166,.182,.045,ivory,stone);
     for(let k of [-1,1]){
       const u=mid+k*(length*.5+.018),anchor=at(u,0,inside);
       const g=group('亚麻褶帘',home,...anchor,ang),clothBatch=model(g,false);
       visibility(g,...pt(...anchor).toArray(),101);
       const seg=28,H=track-.109;
       const edge=(i,t)=>{
         const s=i/seg;
         return [-k*s*(length*.5+.023),.061+H*t+.012*(1-t)*sin(21*s),
           sign*(.047*sin(i*PI*.5+.177*t)+.029*sin(i*.53)*(1-t)+.019*sin(PI*t))]
       };
       for(let i=0;i<seg;i++)for(let j=0;j<3;j++){
         const t=j/3;
         clothBatch.face(edge(i,t),edge(i,t+1/3),edge(i+1,t+1/3),edge(i+1,t),i%4<2?ivory:linen,veil)
       }
       clothBatch.end();g.scale.x=k<0?.204:.159;
       const inlet=D&&y===2&&!side&&x>0;
       if(inlet)g.name='落日帘';
       updates.push(dt=>{g.scale.x+=(((inlet?settings.sunshade:settings.drawn)?1:k<0?.204:.159)-g.scale.x)*(1-Math.exp(-3.5*dt))})
     }
   }
  }
  // Treads, underside and both rails derive from one pair of endpoints.
  function stair(x,z,y,u,v,h,w=2.23){
   const length=hypot(u-x,v-z),a=Math.atan2(u-x,v-z),s=sin(a),d=cos(a),n=Math.ceil((h-y)/.172),r=(h-y)/n,l=length/n;
   const p=(i,k=0,t=0)=>[x+s*i*l+d*k,y+i*r+t,z+d*i*l-s*k],start=plan(x,z);
   architecture.ramps.push({x:start[0],z:start[1],l:length,s:sin(a+site.rotation*rad),c:cos(a+site.rotation*rad),lo:y,hi:h,r:w/2});
   for(let i=0;i<n;i++){
    const [a1,g,z1]=p(i+.5);
    m.panel(a1,g-.052,z1,w,r+.1,l+.004,cork,wood,0,[0,a,0]);
    b.panel(...p(i+.04,0,r*.36),w+.019,.066,.076,brass,metal,0,[0,a,0]);
    if(i%3===0)f.panel(...p(i,0,r*.16),w*.77,.023,.019,ivory,light,0,[0,a,0]);
    wall(a1,z1,w,l+.012,g+r/2-.43,.36,'stair',a/rad);
    for(let q of [-1,1]){
     let k=q*(w/2-.055),[tx,,tz]=p(i+.5,k);
     wall(tx,tz,.113,l+.014,g-r/2-.42,1.48+r,'rail',a/rad)
    }
   }
   for(let q of [-1,1]){
    const k=q*(w/2-.055);
    b.face(p(0,k,.04),p(0,k,1),p(n,k,1),p(n,k,.04),0xb5d4d5,pane);
    b.pole(p(0,k,1.04),p(n,k,1.04),.048,ash,wood);
    m.pole(p(0,k,-.167),p(n,k,-.167),.139,bronze,metal,8);
    for(let i=0;i<=n;i+=4)b.pole(p(i,k,-.15),p(i,k,1.06),.027,brass,metal,8)
   }
  }
  // Curved folded leaves, with distinct highlights on the two sides of a midrib.
  // Shared midrib vertices carry a continuous tint and interpolated normal.
  // Split by the host LOD so a hanging pot never stays after its shelf hides.
  const foliage=new Map();
  function fronds(k,x,y,z,size,count=13,drop=0){
   const cols=[0x416951,0x668455,0x809852,0x486e45,0x325c4b];
   if(!foliage.has(k.parent))foliage.set(k.parent,{positions:[],colors:[],index:[]});
   const {positions,colors,index}=foliage.get(k.parent);
   for(let i=0;i<count;i++){
    const q=hash(i+37,Math.round(x*21+z*15)),a=i*2.4+x,e=size*(.54+.46*q),h=e*(.84-.46*q),r=e*(.34+.46*q);
    const c=new T.Color(cols[i%5]);
    for(let j=0;j<=3;j++){
     const t=j/3,mid=t*Math.PI;
     const base=[x+cos(a)*r*t,y+h*sin(t*2.14)-drop*t*t,z+sin(a)*r*t];
     const start=positions.length/3;
     const section=j===0||j===3?0:1;
     for(let s=-section;s<=section;s++){
      const w=s*e*.105*sin(mid);
      positions.push(base[0]+w*sin(a),base[1]-.314*abs(w)+.129*w*sin(a+t*3.5),base[2]-w*cos(a));
      const pigment=(.624+.513*t)*(!s?1.065:.974);
      colors.push(c.r*pigment,c.g*pigment,c.b*pigment)
     }
     if(j===1)index.push(start-1,start,start+1,start-1,start+1,start+2);
     if(j===2)for(let s=0;s<2;s++){
      const n=start+s;index.push(n-3,n,n-2,n-2,n,n+1)
     }
     if(j===3)index.push(start-3,start,start-2,start-2,start,start-1)
    }
   }
  }
  function finishFoliage(){
   for(const [parent,{positions,colors,index}] of foliage){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
    partial9.compress?.(g);
    R8.draw(parent,g,R8.plain,'叶脉 · 连续渐色',false)
   }
   foliage.clear()
  }
  // Low mineral islands step away from the pool path. Each return and
  // its shadow joint are computed from the same asymmetric shoreline.
  function garden(x,y,z,w=3.72,h=.53){
   const side=x>0?1:-1,seed=Math.round((x+z)*19),bias=hash(seed,7)-.5;
   const contour=(inset,H)=>{
      const path=outline(0,0,w-2*inset,.95-2*inset,.42-inset,5);
      return path.map(([u,t])=>{
        const s=u/w;
        return [x+u,H+.035*sin(s*4.28+seed),z+t*(.865+.113*cos(4.69*s+bias))+.074*side*sin(6.13*s)]
      })
   };
   const toe=contour(.076,y+.037),foot=contour(.076,y+.113),belly=contour(0,y+.136);
   const shoulder=contour(0,y+h),rim=contour(.088,y+h),soil=contour(.088,y+h-.068);
   for(let i=0;i<toe.length;i++){
     const j=(i+1)%toe.length;
     const join=(lo,hi,c,mat)=>b.face(lo[i],hi[i],hi[j],lo[j],c,mat);
     join(toe,foot,frameColour,metal);join(foot,belly,lead,metal);join(belly,shoulder,shellColour,stone);
     join(shoulder,rim,ivory,stone);join(rim,soil,frameColour,metal);
     b.face([x,y+h-.081,z],soil[j],soil[i],[x,y+h-.081,z],0x4b4942,plaster)
   }
   wall(x,z,w,.966,y,h+.27,'pot');
   const n=Math.ceil(w/.618);
   for(let j=0;j<n;j++){
     const q=hash(j,seed),p=hash(j+17,seed),u=x+w*((j+.47+(q-.5)*.47)/n-.5);
     const v=z+.231*(p-.5),size=.62+.81*q+.28*sin(j*2.408);
     const H=y+h-.081;
     fronds(c,u,H,v,size,10);
     if(j%3!==2)fronds(c,u+.088*side,H,v+.302,.77+.383*p,8,.32+.561*q);
     if(w>3.4&&j%4===1){
       const [U,V]=plan(u,v-.098);
       nursery.fern(U,H,V,.876+.481*p,x*.91+j,(j+seed)&3);
     }
     if(j%3===0)c.primitive(stoneG,u-.182,H+.048,v-.128,.223,.117,.127,0xb4b1a3,stone,[.07,.43*q,.06])
   }
  }
  function fig(x,y,z,r=.54,H=2.93){
   const [u,v]=plan(x,z);
   nursery.boxPlant(abs(x)>12?'fig':'palm',u,y,v,H*.971,x*.8,.92,0xf4f5e8,true,119);
   wall(x,z,1.69*r,1.69*r,y,1.32,'pot')
  }
  // Endpoints are the upper centrelines of a rectangular structural section.
  // Build inclined webs rather than cylinders or level beams through a curve.
  const lower=(p,h)=>[p[0],p[1]-h,p[2]],along=(p,q,t)=>p.map((x,i)=>lerp(x,q[i],t));
  function member(k,p,q,w,h,col,mat,ends=false){
   const dx=q[0]-p[0],dz=q[2]-p[2],L=hypot(dx,dz);
   if(L<.001)return;
   const edge=(u,s)=>[u[0]+s*.5*w*dz/L,u[1],u[2]-s*.5*w*dx/L];
   const a=edge(p,-1),b=edge(p,1),c=edge(q,1),d=edge(q,-1);
   const e=lower(a,h),f=lower(b,h),g=lower(c,h),l=lower(d,h);
   k.face(a,d,c,b,col,mat);k.face(e,f,g,l,col,mat);
   k.face(a,e,l,d,col,mat);k.face(b,c,g,f,col,mat);
   if(ends){k.face(a,b,f,e,col,mat);k.face(c,d,l,g,col,mat)}
  }
  function sheet(depth){
   const insert=Skins10.create(site.x,0,site.z,depth),C=cos(a),S=sin(a);
   function turn([x,y,z]){return [C*x+S*z,y,C*z-S*x]}
   return (p,q,r,s)=>insert(turn(p),turn(q),turn(r),turn(s))
  }
  function edgeBand(k,p,q,t,h,col,mat){
   k.face(lower(p,t),lower(q,t),lower(q,t+h),lower(p,t+h),col,mat)
  }
  // The roof is an annulus with a genuinely open eye. Windward and inner
  // fascias turn over a recessed gutter and a ring beam on four bearings.
  function crown(x,y,z,w,d,H,n=64,phase=0){
   const profile=(i,t,drop=0)=>{
    const u=TAU*i/n,r=.345+.655*t;
    // At the sunset suite carry the seaward nose out beyond the garden.
    // The bearing ring remains fixed. The upper landing and the rendered
    // fascia both follow this same cantilever, including each rafter.
    const eave=D?.971*max(0,sin(u))**2*smooth(.55,1,t):0;
    return [x+cos(u)*w*.5*r,y+H-drop+.49*sin(2*u+phase)*t+.36*t+.155*cos(u+phase),z+sin(u)*d*.5*r+eave]
   };
   const roof=sheet(.633),lip=west?0xe5ded2:east?0xe8ebea:D?0xe9e3d9:ivory;
   const count=Math.max(24,Math.ceil(PI*(w+d)*.5/.65/4)*4);
   for(let i=0;i<n;i++){
     const A=profile(i,0),B=profile(i+1,0),C=profile(i+1,1),D=profile(i,1);
     m.face(A,B,C,D,lip,stone);roof(A,B,C,D);
     b.face(lower(A,.211),lower(D,.211),lower(C,.211),lower(B,.211),east?foam:cork,east?plaster:wood);
     for(const [p,q] of [[A,B],[D,C]]){
       edgeBand(m,p,q,0,.236,lip,stone);
       edgeBand(b,p,q,.236,.034,lead,metal);
       edgeBand(b,p,q,.27,.055,brass,metal)
     }
     const a=profile(i,.54,.347),b1=profile(i+1,.54,.347);
     member(b,a,b1,.246,.286,west?ash:frameColour,west?wood:metal);
     edgeBand(f,profile(i,.584),profile(i+1,.584),.423,.024,ivory,light);
     member(b,profile(i,.025,.252),profile(i+1,.025,.252),.102,.155,frameColour,metal)
   }
   for(let i=0;i<count;i++){
     const t=i*n/count;
     member(b,profile(t,.004,.193),profile(t,.977,.193),.078,.159,east?ivory:ash,east?plaster:wood,true)
   }
   for(let i=0;i<4;i++){
     const j=n*(.125+i/4),p=profile(j,.54,.618);
     column(p[0],p[2],y,p[1]-y,.188);
     for(let k of [-1,1]){
       const head=profile(j+k*n*.036,.54,.598);
       member(b,lower(p,.543),head,.126,.106,frameColour,metal,true)
     }
   }
   lamp(x,y+H-.53,z,.891)
  }
  // Sessions own the camera only while occupied. Exiting restores the
  // approach point, including after switching between portrait and POV.
  function rest(key,label,x,y,z,ax,az,lying=false,view=0,offset=.48,r=1.58){
   let center=pt(x,y,z),yaw=PI-a-view,index=poses.length;
   const actorAt=seat=>pt(x+(seat?offset:-offset)*cos(view),y,z-(seat?offset:-offset)*sin(view));
   function pose(actor,t,seat){
    const o=actor.root,at=actorAt(seat);
    o.visible=true;o.position.copy(at);o.rotation.set(0,a+view,0,'YXZ');
    if(lying){
     o.position.y+=.882;o.rotation.x=-PI/2;o.translateY(-actor.scale*.883);
     actor.pose(t,0,false,'',.023);actor.bones[1].rotation.x=key==='bed'?.198:.133;actor.bones[3].rotation.x=.163
    }else{
     actor.pose(t,0,false,'休息');o.position.y+=.613-.49*actor.scale;
     for(let i of [4,10]){actor.bones[i].rotation.x=-.28;actor.bones[i+1].rotation.x=-.71;actor.bones[i+3].rotation.x=-1.593;actor.bones[i+4].rotation.x=1.428}
    }
   }
   poses.push({...center,pose});
   action(key,ax,y,az,label,()=>{
    let external=state.third,target=actorAt(state.seat),actor=partnerModels[state.seat];
    const eye=lying?target.clone().addScaledVector(new V(sin(yaw),0,-cos(yaw)),-.695):target;
    const photo=pt(x+1.66*cos(view)+2.38*sin(view),y+(lying?2.59:1.74),z+2.38*cos(view)-1.66*sin(view));
    let s={kind:'villa10Rest',title:label,pad:true,
     buttons:[['KeyE','起身',()=>Trips.leave(),'main'],['KeyC',()=>external?'看风景':'看合影',()=>{external=!external;optics.reset()}],['Space','拍照',()=>Trips.snapshot(label)]],
     tick(dt,j){
      let u=smooth(0,.45,s.t),o=s.origin;
      s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-1.1,1.1);
      P.x=lerp(o.x,target.x,u);P.z=lerp(o.z,target.z,u);P.y=lerp(o.y,y,u);
      P.yaw=o.yaw+shortAngle(yaw-o.yaw)*u+s.pan;P.pitch=lerp(o.pitch,lying?.268:key==='sunset'?.033:-.163,u)+s.tilt;
      Trips.status(lying?'靠着软枕':'并肩小坐','拖动环顾　·　C 切换视角　·　E 起身')
     },
     lens(){
      if(external)Trips.gaze(photo,new V(center.x,y+.96,center.z),53);
      else{
       let u=smooth(0,.47,s.t);
       Trips.camera(lerp(P.x,eye.x,u),P.y+lerp(1.63,lying?1.132:1.264,u),lerp(P.z,eye.z,u),P.yaw,P.pitch,65)
      }
     },
     cast(t){if(external)pose(actor,t,state.seat)},
     exit(){
      const o=s.origin;
      if(!solidAtFoot(o.x,o.z,o.y))return o;
      const safe=safeSite(o.x,o.z,o.y,false,3.1,state.peer);
      return safe?{...o,...safe}:o
     },
     free(){actor.root.visible=false;actor.root.rotation.set(0,0,0)},
     net:()=>({room:index,ready:+(s.t>.45),done:1})
    };
    Trips.begin(s)
   },r)
  }
  function fillet(k,x,y,z,r,h,tint,mat,n=36){
   const path=Array.from({length:n},(_,i)=>[x+cos(TAU*i/n)*r,z+sin(TAU*i/n)*r]);
   ring(k,path,y-h/2,h,tint,mat)
  }
  // Fine millwork and objects share one short-range batch per occupied
  // storey and wing. These meshes never enter the long-range shadow pass.
  const closeRooms=new Map(),glaze=A?0x3b7b77:D?0x936d5f:east?0x79969d:0x536b5d;
  const pale=A?0xcacdbf:D?0xe3bca0:east?0xe5dfc3:0xa4b5a5;
  function fine(x,y,z){
   const wing=A&&abs(x)>12?Math.sign(x):0,code=y+'/'+wing;
   if(!closeRooms.has(code))closeRooms.set(code,lod('手工细部 · '+code,wing*18,y+1.34,2,wing?23:27,false));
   return closeRooms.get(code)
  }
  function lathe(k,x,y,z,profile,col,material,n=14,rx=1,rz=1){
   const g=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u,v)),n);
   k.primitive(g,x,y,z,rx,1,rz,col,material);g.dispose()
  }
  function rim(k,x,y,z,w,d,r,h,col,material){
   ring(k,outline(x,z,w,d,r,5),y,h,col,material)
  }
  function brassArc(k,x,y,z,r,start,end,col,material,w=.02,vertical=true){
   const n=32;
   let v=(i,t)=>{let a=start+(end-start)*i/n;return [x+(r+t)*cos(a),y+(vertical?(r+t)*sin(a):0),z+(vertical?0:(r+t)*sin(a))]};
   for(let i=0;i<n;i++)k.face(v(i,0),v(i,w),v(i+1,w),v(i+1,0),col,material)
  }
  // Ceiling light families: blown-glass leaves, banded alabaster lanterns,
  // woven rattan baskets and twin curling bronze ribbons.
  function fixture(x,y,z,h,R){
   const k=fine(x,y,z),ceiling=y+h-.028,entry=abs(x)<.1,cy=ceiling-(entry?min(h-2.84,1.716):min(1.244,h-2.84));
   lamp(x,cy,z,1.18);
   const low=cy-(west?.556:.398);
   wall(x,z,R*2.37,R*1.573,low,ceiling-low,'pendant');
   if(A){
    const count=entry?24:11;
    k.disc(x,ceiling,z,R*.53,.054,bronze,metal,32);
    for(let i=0;i<count;i++){
     const t=i/count,a=t*TAU*1.67,u=x+R*(.51+.45*t)*sin(a),v=z+R*(.51+.45*t)*cos(a),Y=cy+.493-.711*t;
     k.pole([x+R*.45*sin(a),ceiling,z+R*.45*cos(a)],[u,Y,v],.007,brass,metal,4);
     const q=(j,s)=>{let l=PI*j/8,p=.348*cos(l),w=s*.141*sin(l);
      return [u+p*cos(a)+w*sin(a),Y+.134*sin(l)+p*.276*sin(a*2)+w*.478,v-p*sin(a)+w*cos(a)]};
     for(let j=0;j<8;j++){
      k.face(q(j,-1),q(j,1),q(j+1,1),q(j+1,-1),i%4===0?glaze:i%3?brass:ivory,i%3?metal:light);
      if(j%2===0)k.face(q(j,-.15),q(j,.15),q(j+1,.15),q(j+1,-.15),ivory,light)
     }
     k.pole([u,Y,v],[u,Y+.135,v],.021,brass,metal,6)
    }
    fillet(k,x,cy+.317,z,R*1.017,.043,brass,metal);
    fillet(k,x,cy+.285,z,R*1.017,.023,ivory,light)
   }else if(west){
    const n=49;
    for(let s of [-1,1]){
     const q=(j,t)=>{const a=j/n*TAU,r=R*(.71+.108*cos(3*a));
      return [x+sin(a)*r*1.19,cy+t+.38*s*cos(2*a+.823)+.112*s,z+cos(a)*r*.81]};
     for(let i=0;i<n;i++){
      k.face(q(i,-.054),q(i,.061),q(i+1,.061),q(i+1,-.054),brass,metal);
      k.face(q(i,-.086),q(i,-.054),q(i+1,-.054),q(i+1,-.086),ivory,light);
      if(i%13===0){let v=q(i,.033);k.pole([v[0],ceiling,v[2]],v,.01,brass,metal,4)}
     }
    }
   }else for(let i=-1;i<=1;i++){
    let u=x+i*R*.864,v=z+(i===0?-.288:.266)*R,Y=cy+(i===0?-.09:i<0?.33:.155),r=(i===0?.329:.237)*R;
    k.pole([u,ceiling,v],[u,Y+.187,v],.014,bronze,metal,6);
    k.disc(u,ceiling,v,.099,.073,brass,metal,12);
    if(D){
     lathe(k,u,Y,v,[[.011,-.266],[r*.728,-.196],[r,-.092],[r,.102],[r*.82,.189],[.066,.248]],0xffe0aa,light,23);
     for(let i of [-1,1])fillet(k,u,Y+.114*i,v,r*.975,.049,bronze,metal,22);
     for(let j=0;j<9;j++){
      let a=TAU*j/9;
      k.pole([u+r*sin(a),Y-.125,v+r*cos(a)],[u+r*sin(a),Y+.125,v+r*cos(a)],.011,brass,metal,5)
     }
    }else{
     lathe(k,u,Y,v,[[.033,-.259],[r*.521,-.181],[r*.536,.079],[.068,.316]],ivory,light,18);
     for(let j=0;j<18;j++){
      const a=TAU*j/18;
      const q=(t,s)=>[u+r*sin(a+s)*t[0],Y+t[1],v+r*cos(a+s)*t[0]];
      const P=[[.82,-.294],[1,-.104],[.94,.097],[.53,.248],[.14,.368]];
      for(let j=1;j<P.length;j++)k.face(q(P[j-1],-.06),q(P[j-1],.06),q(P[j],.06),q(P[j],-.06),cork,wood)
     }
     fillet(k,u,Y-.278,v,r*.844,.033,ash,wood,24);
     fillet(k,u,Y-.102,v,r,.016,cork,wood,24)
    }
   }
  }
  // Each inlay is drawn locally once, with no remote or file assets.
  function entryInlay(){
   const tex=R8.canvasTexture(640,896,(g,w,h)=>{
    function arc(x,y,r,start,end,stroke,line){
     g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=stroke;g.lineWidth=line;g.stroke()
    }
    const line=A?'#86a7aa':D?'#dbbb9b':east?'#839daa':'#9ba697';
    g.fillStyle=A?'#d2dad7':D?'#e3d7c8':east?'#e1e7e6':'#cad3c6';
    g.fillRect(0,0,w,h);
    g.fillStyle=line;g.globalAlpha=.56;
    g.beginPath();g.arc(east?w*.34:w*.62,h*.412,D?229:174,0,TAU);g.fill();
    g.globalAlpha=1;
    for(let i=0;i<3;i++)arc(w*.5,h*.5,175+i*12,.032+id.length,.032+id.length+PI,'#f6f5e9',i===0?7:2);
    g.strokeStyle='#ada496';g.lineWidth=3;g.strokeRect(12,12,w-24,h-24);
    for(let j=0;j<h;j+=3){g.fillStyle=j%2?'#614f391e':'#fcfce126';g.fillRect(0,j,w,1)}
    for(let i=0;i<w;i+=3){g.fillStyle=i%2?'#fff9e323':'#46281119';g.fillRect(i,0,1,h)}
   },site.name+' · 门厅织锦');
   const mat=R8.phong(site.name+' · 织纹',0xffffff,9,0x161510,{map:tex});
   const k=fine(0,2,0);
   if(D){
    let o=R8.draw(detail,new T.CircleGeometry(2.666,72),mat,'日轮贝壳嵌花',false);o.position.set(0,2.021,.435);o.rotation.x=-PI/2;
    for(let r of [2.68,2.761,2.984])brassArc(k,0,2.025,.435,r,0,TAU,brass,metal,.039,false)
   }else if(west){
    for(let s of [-1,1]){
     plane(detail,s*1.915,2.017,.626,1.197,8.217,mat);
     for(let j=0;j<3;j++)k.panel(s*(1.112-.043*j),2.012,.624,.016,.014,8.228,brass,metal)
    }
    for(let j=-4;j<=4;j++)k.panel(0,2.015,.626+j*.898,1.971,.024,.868,0x6d7569,stone)
   }else{
    const w=east?3.21:4.375,d=east?8.35:6.266;
    plane(detail,0,2.008,.446,w,d,mat);plate(k,0,2.006,.446,w+.103,d+.091,.005,.04,linen,cloth);
    for(let i=0;i<56;i++)for(let s of [-1,1])k.panel(w*(i/56-.49),2.004,.446+s*(d*.5+.066),.023,.004,.089+(i%3)*.011,linen,cloth)
   }
  }
  function celadon(k,x,y,z,scale,col){
   lathe(k,x,y,z,[[.115,0],[.133,.028],[.226,.211],[.235,.321],[.194,.488],[.084,.571],[.073,.677],[.091,.701],[.063,.714],[.056,.601]].map(([r,h])=>[r*scale,h*scale]),col,plaster,20);
   for(let j of [0,1])fillet(k,x,y+(.685+j*.016)*scale,z,.093*scale,.012*scale,brass,metal,20)
  }
  function cabinet(k,x,y,z){
   // Open two-sided wine gallery, with a central, accessible service shelf.
   plate(k,x,y+.627,z,.556,2.936,.618,.155,umber,wood);
   for(let t of [0,.573,1.287,2.031,2.638]){
    let height=y+.644+t;
    k.panel(x,height,z,.59,.062,2.984,t?ash:ivory,t?wood:stone);
    k.panel(x+.29,height-.036,z,.019,.022,2.855,ivory,light);
    if(t===2.638)continue;
    for(let j=-6;j<=6;j++){
     if(j===0||t===1.287&&j<0||t===.573&&j>0)continue;
     let v=z+j*.197,h=height+.031;
     if(t===.573||t===1.287){
      lathe(k,x,h,v,[[.058,0],[.061,.007],[.013,.019],[.009,.134],[.044,.153],[.07,.218],[.056,.275]],foam,pane,10);
      fillet(k,x,h+.273,v,.056,.009,brass,metal,10)
     }else{
      let size=.368+.078*cos(5*j+t);
      lathe(k,x,h,v,[[.055,0],[.066,.016],[.066,size*.663],[.029,size*.811],[.022,size]],j%3===0?0x4f3931:0x354f3a,metal,10);
      fillet(k,x,h+.154,v,.067,.101,j%3?ivory:clay,cloth,10);
      fillet(k,x,h+size-.025,v,.026,.068,brass,metal,10)
     }
    }
   }
   for(let i of [-1,1])for(let j of [-1,0,1])k.panel(x+i*.238,y+1.687,z+j*1.36,.049,3.326,.047,brass,metal);
   wall(x,z,.592,3.014,y,3.389)
  }
  // Original linework for a four-print series. The panoramic plates also
  // provide the jackets of the illustrated volumes on the shelves below.
  function printPlate(){
   return R8.canvasTexture(1024,224,(p,w,h)=>{
    const sky=p.createLinearGradient(0,0,0,h);
    const palette=A?['#b0cbd0','#f6e5cf','#367f87']:D?['#987a83','#f6c195','#a04a39']:east?['#e5e3d3','#f8f4e7','#d6dccd']:['#123448','#28727d','#0b313f'];
    for(let j=0;j<3;j++)sky.addColorStop([0,.643,1][j],palette[j]);
    p.fillStyle=sky;p.fillRect(0,0,w,h);
    const line=(x,y,u,v,c,d=1)=>{
     p.strokeStyle=c;p.lineWidth=d;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
    };
    const poly=(a,c)=>{p.fillStyle=c;p.beginPath();for(let r of a)p.lineTo(...r);p.closePath();p.fill()};
    const circle=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,TAU);p.fill()};
    const dark='#223d45',bone='#fbf3dc';
    if(east){
     // Individual pinnae branch from a curved central rachis.
     function leaf(x,y,length,ang,colour){
      p.save();p.translate(x,y);p.rotate(ang);p.scale(length/280,length/280);
      const Y=t=>-38*sin(t*PI)+29*t;
      for(let s of [-1,1])for(let i=0;i<34;i++){
       let t=i/34,a=t*250,b=Y(t),l=(21+62*pow(sin(t*PI),.67))*(.83+.21*hash(i+4,s))*s;
       p.beginPath();p.moveTo(a,b);
       p.bezierCurveTo(a+21,b+l*.58,a+42,b+l*.92,a+73,b+l+14*t);
       p.quadraticCurveTo(a+38,b+l*.73,a+11,b+2*s);
       p.fillStyle=colour;p.fill();
       line(a+6,b,a+52,b+l*.81,'#eee8c567',.75)
      }
      for(let j=0;j<40;j++)line(7*j,Y(j/40),7*j+7,Y((j+1)/40),'#a18e62',3-.056*j);
      p.restore()
     }
     leaf(-45,72,274,-.18,'#a8ae8c');leaf(377,235,317,-2.63,'#357372');
     leaf(293,-52,292,.69,'#90a992');leaf(473,249,292,-.93,'#58776b');
     leaf(852,-22,292,2.49,'#315d55');leaf(1090,219,302,-2.67,'#799a89');
     for(let i=0;i<6;i++){
      let x=65+i*156,y=181-131*(i%2);
      for(let j=0;j<5;j++){
       p.save();p.translate(x,y);p.rotate(j*TAU/5+i*1.331);
       p.beginPath();p.moveTo(0,0);p.bezierCurveTo(6,-10,27,-12,31,-1);p.bezierCurveTo(30,14,10,12,0,0);
       p.fillStyle='#fffbed';p.fill();p.restore()
      }
      circle(x,y,5,'#c99f53')
     }
    }else if(west){
     for(let i=0;i<1280;i++)circle(w*hash(i,5),h*hash(i,17),.28+1.72*hash(i,9)**8,i%4?'#d6f1e693':'#fdefc282');
     const whale=(x,y,a,s)=>{
      p.save();p.translate(x,y);p.rotate(a);p.scale(s,s);
      p.beginPath();p.moveTo(-145,0);p.bezierCurveTo(-147,-38,25,-47,139,-7);
      p.bezierCurveTo(135,-30,168,-32,193,-36);p.quadraticCurveTo(177,-6,151,0);
      p.quadraticCurveTo(179,8,193,29);p.quadraticCurveTo(163,33,132,2);
      p.bezierCurveTo(61,-2,21,28,-58,31);p.quadraticCurveTo(-139,25,-145,0);
      p.fillStyle='#102c3a';p.fill();
      for(let i=0;i<10;i++){
       p.beginPath();p.moveTo(-142+i*.91,-4+i*1.99);p.bezierCurveTo(-74,6+i*2.54,-54,25+i*.53,-7,18+i*.39);
       p.lineWidth=1.68;p.strokeStyle='#d4dfd3';p.stroke()
      }
      poly([[-22,-31],[-6,-45],[3,-31]],'#142e3b');
      p.beginPath();p.moveTo(-56,9);p.quadraticCurveTo(-41,44,64,77);p.quadraticCurveTo(15,24,-20,5);
      p.fillStyle='#88b5b3';p.fill();circle(-72,2,2.2,'#ffe298');
      for(let i=0;i<92;i++)circle(-85+142*hash(i,29),-19+11*hash(i,21),.44+hash(i,7)*1.2,'#8ebbb8');
      p.restore()
     };
     whale(332,95,.138,1.21);whale(726,127,-.31,.728);whale(898,54,-.2,.33);
     for(let i=0;i<67;i++){
      const x=1024*hash(i,62),y=176+29*sin(x*.01)+14*hash(i,43);
      poly([[x,y],[x+6,y-2],[x+13,y+1],[x+16,y-3],[x+16,y+4],[x+7,y+2]],'#71c5c2')
     }
    }else{
     const horizon=147;
     circle(D?686:234,D?105:86,D?51:29,D?'#ffda8a':'#fff8da');
     for(let j=0;j<3;j++){
      let points=[[0,151]];
      for(let i=0;i<=w;i+=2){
       const v=i/w,sea=D?1-v:v,t=sea*9+j*1.07;
       points.push([i,horizon-(D?sea:1-sea)*(.61+abs(sin(t)))*(37-8*j)+6*sin(1.714*t)+3*hash(i,j)])
      }
      points.push([w,151]);poly(points,(D?['#d38f72','#966365','#574857']:['#819fa4','#547f89','#3e6162'])[j])
     }
     p.fillStyle=D?'#bd7861':'#598d90';p.fillRect(0,horizon,w,78);
     for(let i=0;i<1107;i++){
      const x=w*hash(i,23),y=horizon+77*hash(i,13);
      line(x,y,x+26*hash(i,18),y,abs(x-(D?686:234))<66*hash(i,14)?'#fff3b4ba':i%3?'#fff3df63':'#23394257',.6+1.1*hash(i,77))
     }
     const sail=(x,y,s)=>{
      p.save();p.translate(x,y);p.scale(s,s);
      poly([[-57,0],[66,-7],[48,9],[-42,13]],dark);
      poly([[-52,0],[65,-7],[61,-4],[-49,3]],'#da8655');
      line(2,-115,2,0,dark,2.6);
      poly([[-48,-12],[-33,-33],[-2,-109],[-2,-14]],bone);
      poly([[5,-106],[17,-71],[54,-17],[6,-15]],'#ead5af');
      line(3,-113,59,-5,dark,.8);line(-50,0,1,-114,dark,.8);
      for(let i=0;i<8;i++)line(-40+i*3,16+4*i,39-i*5,16+4*i,'#24374488',1.53);
      p.restore()
     };
     if(D){
      poly([[0,113],[84,111],[146,124],[237,106],[329,101],[467,131],[555,162],[0,184]],'#463941');
      poly([[289,107],[295,28],[317,28],[324,107]],bone);
      poly([[309,103],[311,28],[317,28],[324,107]],'#b37354');
      for(let j=0;j<3;j++)p.fillStyle=dark,p.fillRect(302,47+j*19,4,8);
      p.fillStyle='#ffcf6b';p.fillRect(295,13,23,15);
      line(286,27,325,27,dark,5);
      for(let x of [294,305,318])line(x,11,x,26,dark,2);
      poly([[288,13],[323,13],[306,3]],dark);sail(779,162,.57);sail(843,158,.32)
     }else{
      for(let j=0;j<19;j++){
       const x=533+25*j,y=115-18*cos(j*.47)+16*hash(j,12);
       p.fillStyle=j%3?'#eaddc2':'#e59c77';p.fillRect(x,y,26,146-y);
       poly([[x-4,y],[x+30,y],[x+9,y-12]],j%4?'#98564b':dark);
       for(let t=0;t<3;t++){p.fillStyle=dark;p.fillRect(x+3+8*t,y+5,4,8)}
      }
      sail(665,177,1.28);sail(471,164,.74);sail(321,159,.35);sail(878,174,.584)
     }
     for(let j=0;j<17;j++){
      const u=366+j*21,v=45-13*sin(j*.31)+14*hash(j,18);
      p.beginPath();p.moveTo(u-7,v);p.quadraticCurveTo(u-4,v-4,u,v+2);p.quadraticCurveTo(u+5,v-5,u+9,v);p.lineWidth=1.31;p.strokeStyle=dark;p.stroke()
     }
    }
    for(let i=0;i<8000;i++){
     p.fillStyle=i%2?'#8f603223':'#ffffea38';p.fillRect(w*hash(i,171),h*hash(737,i),1.31,1.7)
    }
   },site.name+' · '+(A?'入港':D?'晚灯':east?'林下':'同行'))
  }
  const print=R8.phong('岬湾版画',0xffffff,8,0x111110,{map:printPlate()});
  function studyWall(){
   const y=H>4.5?6.027:5.338,d=H>4.5?1.116:1.018,w=H>4.5?5.192:4.716;
   const k=room('书房版画',-8.63,2,-6.01,51);
   k.panel(-8.659,y,-6.445,w+.195,d+.202,.091,brass,metal);
   k.panel(-8.659,y,-6.394,w+.151,d+.158,.014,ivory,plaster);
   const o=R8.draw(k.parent,plane10,print,'岬湾版画',false);o.position.set(-8.659,y,-6.384);o.scale.set(w,d,1)
  }

  // Twin openings keep the living hall and the cross-passage clear.
  // Ribbed glass and framed shelves in A, turned ends in D, perforated
  // screens in C1, folding timber blades in C2. All have a solid foot.
  function screen(x,y,z,width,cap,mode){
   const k=room('屏风与餐边柜',x,y,z,51),d=mode===0?.381:.449,
    t=mode===2?.651:mode===1?.862:.717,bay=width/3;
   const trim=D?0x927560:west?0x5a645d:0xadb0a4;
   wall(x,z,width,d,y,cap);
   k.panel(x,y+.057,z,width-.13,.105,d-.105,trim,metal);
   const radius=D?.176:east?.095:.035;
   plate(k,x,y+t-.043,z,width,d-.029,t-.144,radius,east?0xf3eadb:west?0xa99881:oakTone,wood);
   plate(k,x,y+t,z,width+.036,d,.043,radius,ivory,chips);
   for(let s of [-1,1]){
    const edge=z+s*(d/2-.007);
    k.panel(x,y+t-.056,edge,width-.282,.015,.017,ivory,light);
    for(let j=-1;j<=1;j++){
      const u=x+j*(bay-.117);
      k.panel(u,y+t*.5+.034,edge,bay-.134,t-.218,.021,west||D?oakTone:wash,west||D?wood:plaster);
      k.panel(u,y+t*.607,edge+.016*s,.146,.018,.021,trim,metal)
    }
   }
   if(mode===2){
    // Open-ended hand-turned vases on the low skyline shelf.
    for(let i of [-1,0,1])celadon(k,x+i*width*.216,y+t,z,(i===0?.94:i<0?.496:.635),i===0?glaze:i<0?ivory:pale);
    return
   }
   const L=mode===1?width*.574:width-.183,X=x+(mode===1?width*.178:0),
    low=y+t,head=y+cap-.035,depth=head-low;
   if(mode===1){
    celadon(k,x-width*.312,low,z,.812,glaze);
    celadon(k,x-width*.197,low,z,.441,ivory)
   }
   for(let s of [-1,1])k.panel(X+s*L*.5,low+(depth-(D?.432:0))*.5,z,.063,depth-(D?.432:0),.111,trim,metal);
   if(D){
    const R=L*.5;
    for(let i=0;i<24;i++){
     const at=(j,q)=>[X+(R-q)*cos(j*PI/24),head-.432+(.432-q)*sin(j*PI/24),z];
     k.face(at(i,0),at(i+1,0),at(i+1,.062),at(i,.062),brass,metal);
     if(i%3===0)k.pole(at(i,0),[at(i,0)[0],low,z],.014,brass,metal,5)
    }

    // Two staggered shelves, not a second blind wall.
    for(let j=0;j<2;j++){
     const v=low+depth*(.28+.27*j);
     k.panel(X,v,z,L,.044,.271,ash,wood);
     for(let n=0;n<3;n++)celadon(k,X+L*(j?-.391:.079)+n*.197,v+.022,z,.369+n*.071,n===1?glaze:wash)
    }
   }else{
    k.panel(X,head,z,L+.064,.066,.113,trim,metal);
    if(east){
     // Wet-bent battens with a woven infill and an open clerestory.
     for(let i=1;i<11;i++){
      const u=X+L*(i/11-.5);
      k.panel(u,low+depth*.5,z,.039,depth,.077,oakTone,wood)
     }
     for(let j=1;j<22;j++){
      let y0=low+depth*(.026+j*.04);
      const point=(i,t)=>[X+L*(i/11-.5),y0+t,z+.054*((i+j)%2?1:-1)];
      for(let i=0;i<11;i++)k.face(point(i,0),point(i+1,0),point(i+1,.031),point(i,.031),j%2?linen:cork,cloth)
     }
    }else if(west){
     for(let i=1;i<12;i++){
      const u=X+L*(i/12-.5);
      const turn=(i-6)*.171;
      k.panel(u,low+depth/2,z,.083,depth,.219,oakTone,wood,0,[0,turn,0]);
      k.panel(u+.104*sin(turn),low+depth/2,z+.116*cos(turn),.019,depth,.018,brass,metal)
     }
    }else{
     for(let i=0;i<24;i++){
      const p=(j,v)=>[X+L*(j/24-.5),v,z+(j%2?.046:-.046)];
      k.face(p(i,low),p(i+1,low),p(i+1,head),p(i,head),i%2?0x9facab:0xc2d7d3,pane);
      if(i%6===3)k.panel(p(i,low)[0],low+depth*.5,z,.017,depth,.101,brass,metal)
     }
     k.panel(X,head-.044,z,L,.021,.028,ivory,light)
    }
   }
  }
  function entrance(){
   studyWall();
   const k=fine(0,2,0),Y=high-.472;
   entryInlay();
   if(A){
    // A pair of cast bronze sculptures poised over fluted plinths.
    for(let s of [-1,1]){
     const x=2.698*s,z=2.081;
     wall(x,z,1.072,1.06,2,2.29,'pot');
     k.disc(x,2.533,z,.481,1.053,lime,stone,32);
     for(let i=0;i<26;i++){
      let t=TAU*i/26;
      k.panel(x+.481*sin(t),2.565,z+.481*cos(t),.019,.903,.019,brass,metal)
     }
     k.disc(x,3.057,z,.563,.074,bronze,metal,32);
     for(let j=0;j<2;j++){
      const p=(i,v)=>{let a=TAU*i/44;
       return [x+s*(.498+v)*cos(a)*cos(a*.92)+.15*s*j,3.739+(.589+v)*sin(a)+.331*j,z+(.421+v)*cos(a)*sin(a*.92)+.093*j]};
      for(let i=0;i<44;i++)k.face(p(i,-.106),p(i,.106),p(i+1,.106),p(i+1,-.106),j?brass:glaze,metal)
     }
     k.pole([x,3.066,z],[x,3.389,z],.036,brass,metal,8);
     for(let i=0;i<4;i++){
      const v=1.849+i*.32;
      k.pole([x,Y-.01,v],[x,Y-.384,v],.052,ink,metal,8);
      k.disc(x,Y-.396,v,.046,.015,ivory,light,8)
     }
    }
    for(let j=0;j<2;j++){
     const r=2.56+j*.33;
     fillet(k,0,Y-.128,.6,r,.205,ash,wood,64);
     fillet(k,0,Y-.236,.6,r,.032,ivory,light,64)
    }
   }else if(D){
    cabinet(k,-4.165,2,2.871);
    for(let s of [-1,1]){
     const x=s*3.96;
     // Full-height linen, softly pulled into a braided tie-back.
     const p=(i,j)=>{
      let t=j/12,width=.951-.587*Math.exp(-((t-.342)**2)*38);
      return [x+s*(width*i/26-.185+.267*sin(t*PI)),2.038+(H-.161)*t,5.998+.075*sin(i*1.527+.43*t)+.111*sin(t*PI)]
     };
     for(let i=0;i<26;i++)for(let j=0;j<12;j++)k.face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),i%4<2?linen:0xfff5df,veil);
     k.pole([s*3.33,Y-.117,5.969],[s*4.858,Y-.117,5.969],.032,brass,metal);
     k.disc(x+s*.298,2+H*.343,6.088,.254,.09,brass,metal,24);
     wall(x+s*.292,6.061,.903,.191,2,H-.16)
    }
    for(let s of [-1,1]){
     const x=s*2.93;
     for(let i=0;i<41;i++){
      let v=-6.295+i*.307;
      k.panel(x,Y-.166,v,1.88,.289,.116,ash,wood);
      k.panel(x,Y-.309,v,1.799,.03,.043,cork,wood)
     }
    }
   }else if(east){
    // Softly cambered, backlit linen coffers between bent ash ribs.
    for(let i=0;i<24;i++){
     const z=-6.13+i*.523;
     for(let j=0;j<10;j++){
      const p=(l,t,h=0)=>[-3.62+l*.724,Y-.461+.378*sin(PI*l/10)+h,z+t];
      k.face(p(j,0),p(j,.464),p(j+1,.464),p(j+1,0),i%2?linen:ivory,cloth);
      k.face(p(j,.464),p(j,.464,-.107),p(j+1,.464,-.107),p(j+1,.464),cork,wood);
      k.face(p(j,.464,-.108),p(j,.527,-.108),p(j+1,.527,-.108),p(j+1,.464,-.108),ash,wood)
     }
    }
    for(let s of [-1,1]){
     let x=s*4.469;
     k.panel(x,Y-.516,0,.208,.134,12.84,cork,wood);
     k.panel(x,Y-.589,0,.086,.016,12.81,ivory,light);
     for(let v of [1.898,5.658]){
      k.disc(x,2+(H-.517)/2,v,.104,H-.517,cork,wood,18);
      wall(x,v,.226,.226,2,H-.517,'post');
      for(let j of [0,1,2,3])k.disc(x,2.272+j*.046,v,.113,.019,bronze,metal,18)
     }
     let u=x+s*.34;
     celadon(k,u,2,4.493,1.23,0xc6b99e);fronds(k,u,2.836,4.493,1.26,18);
     celadon(k,u-s*.32,2,4.922,.72,glaze);wall(u-s*.165,4.7,.857,.934,2,1.423,'pot')
    }
   }else{
    // Art glass bay with a low, vented fire bowl below the bronze tracery.
    for(let s of [-1,1]){
     const x=s*4.336;
     k.panel(x,2+H/2,2.963,.049,H-.017,2.82,0x81a09b,pane);
     for(let j=0;j<15;j++){
      const v=1.604+j*.195;
      k.panel(x,2+H*.5,v,.041,H,.027,brass,metal)
     }
     for(let j=0;j<4;j++){

      k.pipe(Array.from({length:17},(_,i)=>[x-s*.057,3.349+.325*j+sin(PI*i/16+.757*j)*.887,1.618+i*.169]),.023,brass,metal,5,16)
     }
     for(let j=0;j<3;j++){
      let z=2.258+j*.634;
      k.pole([x-.049,4.147+.46*cos(2*j),z],[x+.049,4.147+.46*cos(2*j),z],.226,j===1?glaze:brass,metal,20)
     }
     wall(x,2.963,.137,2.792,2,H);
     k.panel(x,Y-.083,0,.323,.147,12.166,ink,metal);
     k.panel(x-s*.141,Y-.169,0,.035,.022,12.119,ivory,light);
     for(let i=0;i<4;i++){
      const start=-5.895+i*2.927;
      k.panel(x*.516,Y-.088,start,3.362,.096,.073,brass,metal);
      k.panel(x*.516,Y-.143,start,3.294,.019,.033,ivory,light)
     }
    }
    let x=2.52,z=3.073;
    k.disc(x,2.026,z,.752,.042,0x4d534b,stone,36);
    k.disc(x,2.058,z,.687,.032,bronze,metal,32);
    fillet(k,x,2.08,z,.635,.029,ivory,light,36);
    lathe(k,x,2,z,[[.46,0],[.414,.041],[.356,.441],[.513,.49],[.574,.642],[.529,.679],[.191,.499]],0x5c564c,stone,36);
    k.disc(x,2.606,z,.472,.025,ink,metal,30);
    fillet(k,x,2.668,z,.559,.039,brass,metal);
    for(let i=0;i<13;i++){
     let t=i*2.4;
     k.primitive(stoneG,x+.396*cos(t),2.634+.023*cos(i*4),z+.389*sin(t),.103,.074,.096,i%2?0x665954:0x3c3736,stone)
    }
    wall(x,z,1.041,1.041,2,.96,'pot');
    const flames=group('壁炉焰心',k.parent,x,2.632,z),fire=model(flames,false);
    for(let j=0;j<18;j++){
     let t=j*2.4,u=.279*sin(t),v=.264*cos(t);
     const p=(i,s)=>[u+s*.059*(1-i)+.052*sin(i*4+t),i*(.22+.16*sin(j*2.28)),v+.074*cos(i*3+t)];
     for(let i=0;i<4;i++)fire.face(p(i/4,-1),p(i/4,1),p((i+1)/4,1),p((i+1)/4,-1),j%3?0xffac46:0xffe5b7,light)
    }
    fire.end();updates.push((dt,t)=>{flames.scale.y=.88+.14*sin(t*8)+.079*sin(13.1*t);flames.rotation.y=.216*sin(2*t)})
   }
  }
  function arrivalArt(){
   const k=fine(A?18:0,high,0);
   if(A){
    const x=23.46;
    // Shelf faces the arrival, leaving the original 2.4 m passage open.
    k.panel(x,high+1.645,.15,.186,3.224,5.976,0x59635d,stone);
    k.panel(x+.117,high+1.645,.147,.066,2.826,5.627,umber,wood);
    wall(x,.15,.31,5.971,high,3.343);
    for(let j=0;j<23;j++){
     const q=j/22-.5;
     let h=1.42+.55*sin(q*TAU+.465)+.276*cos(q*TAU*1.764);
     k.panel(x+.17,high+1.692,q*5.221,.065,h,.161,glaze,metal);
     k.panel(x+.21,high+1.685+.094*cos(q*TAU*2),q*5.221,.031,h*.567,.04,brass,metal)
    }
    for(let j of [-1,1]){
     k.panel(x+.116,high+1.645,.15+2.815*j,.082,2.855,.052,ivory,light);
     k.panel(x+.117,high+1.645+j*1.427,.147,.084,.044,5.661,brass,metal)
    }
    k.panel(x+.271,high+.37,.15,.632,.675,5.896,lime,stone,.086);
    k.panel(x+.304,high+.729,.15,.723,.083,6.033,ash,wood);
    wall(x+.291,.15,.73,6.035,high,.77);
    k.panel(x+.678,high+.691,.15,.017,.029,5.773,ivory,light);
    for(let j=0;j<3;j++)celadon(k,x+.386,high+.771,1.921-j*.502,1.147-.273*j,j===1?brass:j===0?ivory:glaze);
    for(let j=0;j<5;j++)k.panel(x+.428,high+.806+.067*j,-1.931,.334,.063,.653,j%2?glaze:ivory,cloth,0,[0,.077*j,0]);
    const u=23.339;
    for(let j=0;j<5;j++){
     let v=-4.212-j*.76;
     k.panel(u,high+1.83,v,.108,3.653,.133,bronze,metal);
     k.panel(u+.067,high+1.95,v,.019,1.911,.056,ivory,light);
     wall(u,v,.118,.146,high,3.659,'post')
    }
   }else{
    // The long planter shares its footprint with a lantern or sculptural
    // marker. Sight lines to the terrace and the open bedroom remain clear.
    let x=11.836,z=6.98;
    wall(x,z,.589,.584,high+.457,2.131,'post');
    k.disc(x,high+.724,z,.245,.56,ash,wood,20);
    k.disc(x,high+.985,z,.264,.042,brass,metal,20);
    k.disc(x,high+1.206,z,.037,.428,brass,metal,12);
    if(D){
     k.pole([x-.05,high+1.918,z],[x+.05,high+1.918,z],.42,clay,stone,36);
     for(let i=0;i<3;i++)k.hoop(x+.043*i,high+1.918,z,.483+.074*i,.015,i===1?ivory:brass,i===1?light:metal,'x',36);
     for(let i=0;i<20;i++){
      let t=i*TAU/20;
      k.pole([x+.061,high+1.918+.245*sin(t),z+.245*cos(t)],[x+.075,high+1.918+.481*sin(t),z+.481*cos(t)],.009,brass,metal,4)
     }
    }else if(east){
     lathe(k,x,high+1.252,z,[[.081,0],[.165,.055],[.228,.408],[.227,.81],[.164,1.157],[.055,1.229]],ivory,light,20);
     for(let j=0;j<18;j++){
      let a=TAU*j/18;
      const p=t=>[x+cos(a+t*.567)*(.159+.156*sin(PI*t)),high+1.242+t*1.247,z+sin(a+t*.567)*(.159+.156*sin(PI*t))];
      for(let i=0;i<5;i++)k.pole(p(i/5),p((i+1)/5),.013,ash,wood,4)
     }
     for(let y of [1.237,2.494])k.disc(x,high+y,z,.176,.071,cork,wood,18)
    }else{
     for(let i=0;i<3;i++){
      let u=x-.065*cos(i*2),v=z+.1*sin(i*2.41);
      k.hoop(u,high+1.386+.349*i,v,.284,.041,i===1?brass:glaze,metal,'x',32);
      k.pole([u-.062,high+1.386+.349*i,v],[u+.062,high+1.386+.349*i,v],.092,i?ivory:glaze,i?light:metal,16)
     }
    }
    for(let r of [.2,.215])k.disc(x,high+.99+r*.16,z,r,.013,ivory,light,18);
    k.panel(10.32,high+.15,7.397,3.626,.041,.026,brass,metal);
    k.panel(10.32,high+.18,7.398,3.61,.019,.023,ivory,light)
   }
  }


  function chandelier(x,y,z,h,R=1.44){
   if(y===2||!A)return fixture(x,y,z,h,R);
   for(let j=0;j<3;j++){
    let r=R*(1.-j*.216),cy=y+h-1.137-.33*j;
    for(let i=0;i<3;i++){
     let a=i*TAU/3+j*.471,xx=x+cos(a)*r,zz=z+sin(a)*r;
     f.pole([xx,cy,zz],[xx,y+h,zz],.008,bronze,metal,5)
    }
    fillet(b,x,cy,z,r,.071,brass,metal);
    fillet(f,x,cy-.047,z,r+.006,.031,ivory,light)
   }
   lamp(x,y+h-1.8,z,1.46)
  }
  function rug(k,x,y,z,w,d,col){
   // Five-millimetre linen on a felt underlay; the ends are combed in
   // short pairs, with imperfect lengths and a single stitched selvage.
   plate(k,x,y+.006,z,w,d,.005,.126,col,cloth);
   stamp(textiles,x,y+.0076,z,w-.277,d-.288);
   for(let s of [-1,1]){
    const at=z+s*(d/2-.071);
    k.panel(x,y+.0068,at,w-.279,.0019,.021,pale,cloth);
    for(let j=0;j<42;j++){
      const q=hash(j+19,Math.floor(x*71+z*29)+s);
      const u=x+(j/41-.5)*(w-.369),v=z+s*(d*.5-.009),b=v+s*(.036+.044*q);
      k.face([u-.013,y+.006,v],[u+.013,y+.006,v],[u+.038*q,y+.002,b],[u-.017+.022*q,y+.002,b],j%3?linen:ivory,cloth)
    }
   }
  }
  // A linen throw bends over one unused end of the seat. The real seated
  // pair, the teacups and the sightline between them stay clear.
  function wrapSeat(k,x,y,z){
    const side=east||D?-1:1;
    const profile=[[-.071,.521],[.121,.527],[.292,.527],[.467,.518],[.553,.503],[.598,.463],[.621,.361],[.625,.267],[.631,.165]];
    const P=(i,j)=>{
      const t=i/18,v=profile[j],w=sin(8*PI*t+.227*j),fall=j/8;
      return [x+side*(1.28+.493*(t-.5)+.062*fall),y+v[1]+.009*w-.023*fall*fall*sin(4*t),
        z+v[0]+.008*w+.022*t]
    };
    for(let i=0;i<18;i++){
      for(let j=0;j<8;j++){
        k.face(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),i===2||i===15?linen:A?0x94aba9:D?0xc9a389:east?0x8daaba:0x94a695,cloth)
      }
      const p=P(i,8),q=P(i+.48,8);
      const drop=.026+.033*hash(i,Math.round(x*10));
      k.face(p,q,lower(q,drop),lower(p,drop),linen,cloth)
    }
  }
  // Round-shouldered cups with a foot, inner lip, fine gold slip, low
  // lidded teapot and two handles. Turned profiles are in real metres.
  function teaService(k,x,y,t){
   const h=y+.391;
   k.disc(x+.199,h+.018,t,.399,.032,umber,wood,32);
   fillet(k,x+.199,h+.041,t,.397,.031,brass,metal);
   for(let j of [-1,1]){
    let u=x+.273+j*.154,v=t+.102+j*.039;
    lathe(k,u,h+.036,v,[[.047,0],[.11,.009],[.124,.021],[.095,.025],[.039,.019]],ivory,stone,18);
    lathe(k,u,h+.056,v,[[.031,0],[.043,.012],[.059,.03],[.067,.061],[.078,.083],[.072,.089],[.058,.06],[.026,.015]],A?0x95b6a7:ivory,plaster,20);
    fillet(k,u,h+.139,v,.079,.007,brass,metal,18);
    k.disc(u,h+.127,v,.066,.003,0x9c541a,metal,18);
    k.pipe([[u+j*.069,h+.138,v],[u+j*.101,h+.139,v],[u+j*.098,h+.11,v],[u+j*.062,h+.088,v]],.007,brass,metal,5,9)
   }
   const X=x-.029,Z=t-.167,Y=h+.037;
   lathe(k,X,Y,Z,[[.057,0],[.086,.01],[.123,.043],[.142,.096],[.136,.132],[.097,.177],[.103,.192],[.076,.205],[.024,.225],[.021,.233],[.031,.248],[.006,.269]],glaze,plaster,22);
   for(let j of [.177,.194])fillet(k,X,Y+j,Z,.104,.007,brass,metal);
   k.pipe([[X-.12,Y+.082,Z],[X-.202,Y+.144,Z],[X-.24,Y+.205,Z],[X-.279,Y+.217,Z]],.023,glaze,plaster,8,9);
   k.pipe([[X+.11,Y+.159,Z],[X+.206,Y+.193,Z],[X+.217,Y+.098,Z],[X+.115,Y+.048,Z]],.013,brass,metal,7,10);
   k.disc(x+.772,h+.011,t-.004,.131,.018,clay,stone,22);
   for(let j=-1;j<=1;j++){
    k.disc(x+.772+j*.058,h+.037,t+.046*cos(j*3),.052,.037,j?cork:ivory,cloth,12);
    k.disc(x+.772+j*.058,h+.059,t+.046*cos(j*3),.049,.012,j?clay:glaze,cloth,12)
   }
  }
  function upholstery(x,y,z){
   const k=fine(x,y,z);
   // The braided shell of the east court wraps both arms.
   if(east)for(let s of [-1,1]){
    for(let i=0;i<12;i++){
     const h=y+.289+.036*i;
     const q=j=>[x+s*(2.083+.009*sin(j*PI*.5+i*PI)),h,z-.48+.058*j];
     for(let j=0;j<16;j++)k.face(q(j),q(j+1),q(j+1).map((n,t)=>t===1?n+.021:n),q(j).map((n,t)=>t===1?n+.021:n),i%2?ash:cork,wood)
    }
   }
   const lip=east?0xb4aa97:D?0xa88b79:A?0xa4b9aa:0xb99e85;
   for(let dy of [.317,.443])rim(k,x,y+dy,z,4.16,1.191,.121,.008,lip,cloth);
   for(let s of [-1,1]){
    k.panel(x+s*.572,y+.509,z+.117,.009,.004,.904,lip,cloth);
    k.panel(x+s*.572,y+.389,z+.596,.008,.132,.007,lip,cloth);
    for(let j=-2;j<=2;j++){
     k.panel(x+s*(1.49+j*.061),y+.782,z-.024,.016,.295,.012,j%2?ivory:cork,cloth,0,[-.17,-.37*s,.11*s])
    }
   }
   if(east){
    // Alternating reeds on the exposed back, plus steam-bent end arms.
    for(let j=0;j<58;j++){
     const u=x-1.93+j*.0678;
     k.panel(u,y+.567,z-.638,.033,.826,.031,j%3?cork:ash,wood,0,[-.093,0,0])
    }
    for(let j=0;j<12;j++){
     const v=y+.173+j*.072;
     k.panel(x,v,z-.637+(j%2?.016:-.017)-.093*(v-y-.56),4.017,.021,.017,j%2?cork:0xdfbc83,wood)
    }
    for(let s of [-1,1]){
     for(let j=0;j<8;j++){
      let v=z-.454+j*.132;
      k.pole([x+s*2.005,y+.208,v],[x+s*2.09,y+.798,v],.022,cork,wood,6)
     }
     k.pipe([[x+2.007*s,y+.184,z+.52],[x+2.082*s,y+.746,z+.522],[x+2.08*s,y+.814,z+.47],[x+2.08*s,y+.814,z-.47],[x+2.005*s,y+.413,z-.523]],.037,ash,wood,6,14)
    }
   }else{
    for(let j=-11;j<=11;j++){
     let t=j/12,v=z-.629+.047*t*t;
     k.panel(x+t*1.964,y+.631,v,.138,.687,.071,D?0x905d4d:west?glaze:0x9d8973,D?cloth:wood,0,[-.093,0,0])
    }
    k.panel(x,y+.305,z-.654,3.904,.034,.037,brass,metal)
   }
   rim(k,x,y+.325,z+1.62,2.077,.877,.422,.027,brass,metal);
   rim(k,x,y+.101,z+1.62,1.519,.643,.306,.018,brass,metal);
   if(y===2)teaService(k,x,y,z+1.62)
  }
  function placeSettings(x,y,z,R){
   const k=R.batch(fine(x,y,z));
   rim(k,x,y+.687,z,3.67,1.392,.619,.019,brass,metal);
   for(let s of [-1,1])for(let j=0;j<19;j++){
    const t=j/19*TAU;
    k.panel(x+.979*s+.299*sin(t),y+.361,z+.299*cos(t),.037,.562,.041,east?cork:umber,wood,0,[0,t,0])
   }
   for(let j of [-1,1])for(let i=-1;i<=1;i++){
    const u=x+i*1.147,v=z+1.034*j,t=z+.414*j;
    for(let n=0;n<2;n++)fillet(k,u,y+.401+.069*n,v,.351,.012,ivory,cloth,18);
    k.disc(u,y+.357,v,.323,.045,ash,wood,18);
    for(let r=0;r<3;r++){
     const yy=y+.622+r*.081;
     k.pipe([-1,-.5,0,.5,1].map(a=>[u+.373*sin(a*1.11),yy,v+j*.35*cos(a*1.11)]),r===1?.023:.013,east?cork:r===1?accent:brass,east?wood:metal,5,8)
    }
    for(let s of [-1,1]){
     k.pole([u+.22*s,y+.227,v-.209],[u+.22*s,y+.227,v+.213],.013,brass,metal,5);
     k.disc(u+.243*s,y+.026,v-.22,.031,.052,brass,metal,8)
    }
    fillet(k,u,y+.83,t,.166,.008,brass,metal,20);
    k.panel(u-.215,y+.801,t,.022,.011,.217,brass,metal);
    for(let n=-1;n<=1;n++)k.panel(u-.215+n*.009,y+.805,t-j*.121,.004,.012,.044,brass,metal);
    k.panel(u+.309,y+.797,t,.111,.017,.227,D?clay:ivory,cloth,0,[0,.055,0]);
    k.panel(u+.309,y+.817,t,.117,.018,.039,brass,metal);
    lathe(k,u-.266,y+.787,t-j*.264,[[.052,0],[.051,.006],[.008,.011],[.008,.096],[.053,.151],[.046,.207]],foam,pane,10);
    fillet(k,u-.266,y+.987,t-j*.264,.047,.009,brass,metal,10)
   }
  }
  function sleeping(x,y,z){
   const k=fine(x,y,z);
   // Quilt top is sampled on two axes. The thin inset piping follows the
   // mattress perimeter, while the folded edge rolls onto both long sides.
   for(let dy of [.411,.489])rim(k,x,y+dy,z,2.637,2.56,.101,.012,cork,cloth);
   rim(k,x,y+.617,z+.241,2.674,2.051,.116,.014,ivory,cloth);
   if(A&&y===2)rim(k,x,y+.226,z,2.827,2.687,.184,.021,brass,metal);
   for(let i=-10;i<=10;i++){
    const u=x+i*.118;
    for(let j=0;j<4;j++){
     let q=z-.342+.214*j;
     k.panel(u,y+.721,q,.005,.004,.191,0xe0d6bf,cloth,0,[0,.451*(i%2?1:-1),0])
    }
   }
   const p=(i,j)=>{
    let t=i/32*2-1,q=j/8,fall=pow(abs(t),12);
    return [x+t*1.378,y+.746+.011*cos(i*1.41+j*.47)+.007*cos(j*3+t*.41)-.251*fall,z-.482+.31*q+.011*sin(i*.878+.34*j)]
   };
   for(let j=0;j<8;j++)for(let i=0;i<32;i++)k.face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),j===6?pale:ivory,cloth);
   for(let i=0;i<32;i++)for(let j of [0,8]){
    let u=p(i,j),v=p(i+1,j);
    k.face(u,v,[v[0],v[1]-.065,v[2]],[u[0],u[1]-.065,u[2]],j?0xe6dcc8:pale,cloth)
   }

  }

  function jug(k,x,y,z,s=1){
   const profile=A?[[.058,0],[.093,.022],[.112,.14],[.054,.233],[.041,.287],[.031,.287]]:
    east?[[.049,0],[.109,.037],[.127,.111],[.064,.174],[.053,.226],[.041,.226]]:
    D?[[.087,0],[.089,.142],[.039,.197],[.038,.297],[.031,.297]]:
    [[.073,0],[.123,.077],[.118,.186],[.054,.211],[.043,.234],[.039,.234]];
   lathe(k,x,y,z,profile.map(([r,h])=>[s*r,s*h]),west?glaze:D?0xc99472:ivory,plaster,12);
   const L=profile.at(-1)[1]*s;
   for(let j=0;j<3;j++){
    const a=j*2.399+x*.54,r=(.032+j*.048)*s;
    const u=x+r*cos(a),v=z+r*sin(a),h=y+L+s*(.159+.137*cos(a+.21));
    const tip=[u,h,v];
    k.pole([x,y+L-.019*s,z],tip,.0047*s,0x568067,plaster,5);
    const petals=east?6:D?4:5;
    for(let n=0;n<petals;n++){
      const t=TAU*n/petals+a;
      const p=(l,d,b)=>[u+s*(l*sin(t)+d*cos(t)),h+s*(b+.018*sin(t-a)),v+s*(l*cos(t)-d*sin(t))];
      const R=D?.041:.065;
      k.face(tip,p(R*.723,-.025,.013),p(R,.005,.042),p(R*.669,.023,.038),n%2?0xffedd6:D?0xe9b387:ivory,cloth)
    }
    k.disc(u,h+.011*s,v,.018*s,.022*s,0xe3ac56,plaster,6)
   }
   fronds(k,x,y+L-.011*s,z,.251*s,4)
  }
  function salon(x,y,z,primary=false){
   const k=room('弧背沙发与茶具',x,y,z);
   const gardenRoom=y===top||A&&y===loft&&x>12;
   if(primary)upholstery(x,y,z);
   wrapSeat(k,x,y,z);
   rug(k,x,y,z+.71,5.46,3.34,0xdacdb3);
   shadow(x,y+.003,z,5.21,2.3);shadow(x,y+.003,z+1.621,2.747,1.368);
   const low=gardenRoom||A&&y===high;
   const pad=D?0xdac3ad:west?0x9daea4:linen;
   if(low){
    // Outdoor seats use separate slipcovers on a ventilated platform.
    plate(k,x,y+.249,z,4.156,1.237,.119,D?.489:.174,oakTone,wood);
    for(let side of [-1,1]){
     k.panel(x+1.521*side,y+.068,z,.096,.134,1.028,frameColour,metal);
     k.panel(x+1.036*side,y+.378,z,2.046,.257,1.198,pad,cloth,.125)
    }
    const n=east?5:D?3:west?4:2;
    for(let j=0;j<n;j++){
     const q=(j+.5)/n-.5;
     k.panel(x+4.023*q,y+.692,z-.465+(D?.359*q*q:0),4.023/n-.027,.742+.109*cos(q*TAU),.327,j%2?pad:west?pale:east?foam:D?0xe3b69a:0xb6ccc7,cloth,.134,[-.129,-q*.159,0])
    }
    if(east||west){
     for(let i=0;i<31;i++){
      const u=x+(i-15)*.129;
      k.panel(u,y+.549,z-.684,.048,.793,.052,east?oakTone:frameColour,wood)
     }
     k.panel(x,y+.959,z-.684,3.921,.041,.064,brass,metal)
    }
   }else{
    plate(k,x,y+.28,z,4.16,1.22,.229,.489,umber,wood);
   k.panel(x,y+.38,z,4.17,.257,1.19,D?0xdac3ad:west?0x9daea4:linen,cloth,.128);
   k.panel(x,y+.64,z-.451,4.11,.762,.32,D?0xd5bda6:west?0x8aa596:foam,cloth,.153,[-.093,0,0]);
   }
   for(let s of [-1,1]){
    if(low&&(east||A)){
     for(let j of [-1,1])k.panel(x+s*1.981,y+.483,z+j*.397,.062,.45,.077,frameColour,metal);
     plate(k,x+s*1.981,y+.756,z,.237,1.066,.071,.096,oakTone,wood)
    }else k.panel(x+s*1.91,y+.571,z,.33,.425,1.07,D?0xdac3ad:west?0x819688:ivory,cloth,.141);
    const q=hash(Math.floor(x*24+y*6),s+6),shift=s===(east||D?-1:1);
    k.panel(x+s*(1.462+.058*q),y+.769+.038*q,z-.167+.061*q,.579,.519,.258,s<0?accent:clay,cloth,.123,[-.153-.158*q,-.21*s-.146*q,.197*s*q]);
    if(!shift)k.panel(x+s*.94,y+.697,z-.037,.533,.354,.232,pale,cloth,.112,[-.279,.117*s,-s*.079])
   }
   wall(x,z,4.1,1.133,y,.98,'seat');
   let t=z+1.62;
   if(low){
    wall(x,t,2,.86,y,.453,'seat');
    const level=D?.473:east?.393:west?.354:.405;
    if(D||east){
     for(let i of [-1,1]){
      const u=x+i*.454,Y=y+level+(i<0?-.105:0);
      lathe(k,u,y,t,[[.291,0],[.197,.065],[.141,.151],[.233,Y-y-.048]],brass,metal,18);
      k.disc(u,Y-.024,t,.431,.048,i>0?oakTone:wash,i>0?wood:chips,32);
      fillet(k,u,Y-.046,t,.434,.014,bronze,metal,32)
     }
    }else{
     const R=west?.367:.109;
     plate(k,x,y+level-.062,t,1.663,.657,level-.067,R,west?0x879888:0xded9cb,chips);
     plate(k,x,y+level,t,2.02,.871,.062,R,west?0xd6d3b7:oakTone,west?chips:wood);
     for(let j=-6;j<=6;j++)k.panel(x+j*.089,y+level*.461,t+.333,.022,level*.726,.014,brass,metal)
    }
    sampleAt(detail,D?'juice':east?'tea':west?'lamp':y===top?'coffee':'postcard',x+.454,y+level,t,.767,-.237,pt(x,y+.6,t));
    const Y=y+level-(D||east?.105:0);
    if(A||east){
     celadon(k,x-.454,Y,t,.535,glaze);
     fronds(k,x-.454,Y+.359,t,.379,7)
    }else{
     sampleAt(detail,D?'glass':'shell',x-.454,Y,t,.499,.081,pt(x,y+.5,t))
    }
   }else{
   plate(k,x,y+.391,t,2.07,.87,.096,.423,ivory,stone);
   plate(k,x,y+.292,t,1.51,.63,.262,.312,ash,wood);wall(x,t,2,.84,y,.392,'seat');
   jug(k,x-.666,y+.39,t,.74);
   if(!primary){k.disc(x+.271,y+.415,t,.365,.042,umber,wood,24);
   for(let s of [-1,1]){
    k.disc(x+.271+s*.156,y+.462,t+.073,.084,.088,ivory,stone,16);
    k.disc(x+.271+s*.156,y+.507,t+.073,.069,.006,bronze,metal,16)
   }
   }
   }
   rest('sofa',primary?'在客厅坐一会儿':gardenRoom?(D?'在日晷旁等落日':east?'到凉亭喝茶':west?'月庭夜读':y===top?'在天台喝咖啡':'在海风里看明信片'):'坐看海风',x,y,z+.344,x+1.7,z+1.15);
   if(primary){
    const steam=group('手冲茶雾',home,x+.267,y+.52,t+.057),g=model(steam,false);
    for(let j of [-1,1])for(let l of [0,1])g.pipe([[j*.156,0,.06],[j*.18+.035*l,.09,.061],[j*.13,.156,.05*l],[.19*j,.23,.06]],.006,ivory,veil,5,8);
    g.end();steam.visible=false;
    updates.push((dt,time)=>{steam.visible=settings.tea;steam.scale.y=1+.22*sin(time*3.3);steam.rotation.z=.147*sin(time*2)});
    toggle('tea',x-.932,y,t+.832,'冲两杯花茶','收起热茶',1.73)
   }
  }
  // One construction line for the mattresses keeps both players aligned.
  // Millwork, lighting and the upper silhouette are designed by suite.
  function bedJoinery(k,x,y,z,w,cap){
   const v=z-1.381;
   const suite=D?'sunset':east?(x<0?'garden':'tide'):west?(x<0?'tide':'dune'):y===2?'gallery':x<0?'garden':'reef';
   const colour={gallery:0x7b9692,reef:0x244761,garden:0x7a8161,sunset:0xba6749,tide:0x457791,dune:0x708ba6}[suite];
   const trim={gallery:0x665947,reef:0x485557,garden:0x755c47,sunset:0x99664f,tide:0xb7a995,dune:0x514941}[suite];
   const opal=0xfff1d6,quartz=0xe0d9cb;
   const at=(u,h,d)=>[x+u,y+h,v+d];
   const rect=(u,h,d,W,H,D,c,mat,r=0)=>k.panel(...at(u,h,d),W,H,D,c,mat,r);
   const line=(a,b,r,c,m)=>k.pole(at(...a),at(...b),r,c,m,8);
   const moon=(a,b,r,d,col,m)=>{
      const g=[x+a,y+b,v+d];
      const edge=j=>[g[0]+cos(j*TAU/42)*r,g[1]+sin(j*TAU/42)*r,g[2]];
      for(let j=0;j<42;j+=2)k.face(g,edge(j),edge(j+1),edge(j+2),col,m)
   };
   // A recessed channel sits behind the face of the headboard.
   rect(0,.778,.057,w-.045,1.555,.091,trim,wood);
   rect(0,1.532,.115,w-.113,.026,.063,brass,metal);
   rect(0,1.556,.091,w-.184,.013,.033,ivory,light);
   rect(0,.088,.113,w-.02,.085,.023,bronze,metal);
   function arcHead(R,h,middle,col){
      // Each panel is doubly edged. The return bridges the front textile
      // and the timber back even when the top line changes height.
      const shape=t=>middle+h*sqrt(max(0,1-t*t));
      const point=(i,d)=>at((i/32-1)*R,shape(i/32-1),d);
      for(let i=0;i<64;i++){
         const a=point(i,.204),b=point(i+1,.204);
         k.face([a[0],y+.241,a[2]],[b[0],y+.241,b[2]],b,a,col,cloth);
         k.face(a,b,point(i+1,.111),point(i,.111),brass,metal);
         if(i%4===0)line([a[0]-x,.26,.207],[a[0]-x,a[1]-y-.018,.207],.005,trim,cloth)
      }
   }
   function field(left,right,h,d,tint,mat,profile){
     for(let j=0;j<42;j++){
        const pt=i=>at(lerp(left,right,i/42),profile(i/42),d);
        const a=pt(j),b=pt(j+1);
        k.face([a[0],y+h,a[2]],[b[0],y+h,b[2]],b,a,tint,mat)
     }
   }
   if(suite==='sunset'){
      const R=1.317;
      moon(0,1.647,R,.082,0xd7b4a2,plaster);
      brassArc(k,x,y+1.647,v+.105,R,0,PI,brass,metal,.019);
      moon(.334,2.185,.329,.115,0xe4ae70,metal);
      field(-1.214,1.214,1.423,.12,0xc28769,plaster,t=>1.724+.228*sin((t+.183)*TAU)-.12*t);
      arcHead(1.774,.533,1.128,0xce926f)
   }else if(suite==='tide'){
      // Two rows of softly overlapping ceramic leaves.
      for(let i=-4;i<=4;i++){
        const u=.402*i,h=1.456+.173*cos(i*.824);
        rect(u,.518+h*.32,.16,.395,h-.124,.121,i%2?foam:0xb1c9cc,cloth,.048);
        moon(u,.457+h*.831,.196,.226,i%2?foam:0xb1c9cc,cloth)
      }
      rect(.123,2.346,.092,3.243,.903,.072,0xe4e6e0,plaster);
      const image=R8.draw(k.parent,plane10,print,'卧室 · '+(east?'林下':'同行'),false);
      image.position.set(x+.123,y+2.346,v+.134);image.scale.set(3.122,.732,1);
      rect(.123,2.805,.149,3.32,.059,.092,brass,metal)
   }else if(suite==='dune'){
      // West courtyard. An offset limestone relief and an ebonised end
      // screen form a reading corner, with a thin illuminated shelf.
      rect(-.408,2.208,.079,3.43,1.245,.127,0xbaa787,wood);
      rect(-.408,2.208,.152,3.343,1.16,.03,0xf7f6ed,plaster);
      // Hand-set walnut tambour between the two reading pockets.
      for(let j=0;j<15;j++){
       const q=-1.918+j*.214,h=1.013-.234*abs(j/7-1);
       rect(q,2.208,.185,.198,h,.071,j%2?0x98b1b7:0xb2c9cb,cloth)
      }
      for(let j=0;j<13;j++)rect(1.541+j*.071,cap*.5,.074,.047,cap-.032,.091,trim,wood);
      rect(-.431,1.59,.164,3.65,.067,.178,ash,wood);
      for(let j of [-1,1])rect(.773*j,.875,.17,1.526,1.278,.115,0x9bb0be,cloth,.051)
   }else if(suite==='reef'){
      for(let j=-6;j<=6;j++)rect(j*.257,.957,.159,.249,1.481-.308*pow(abs(j)/6,3),.136,
         j%2?0x6f94a4:0x648798,cloth,.058);
      rect(0,2.31,.083,3.562,1.166,.106,ink,metal);
      rect(0,2.31,.147,3.496,1.095,.035,0x21475b,cloth);
      // A brass inlay rises from one cove, reflected in the next.
      for(let j=0;j<8;j++){
         const p=t=>[1.655*(t/15-1),2.043+.066*j+.168*sin(t*.174+j*.14),.174];
         for(let i=0;i<30;i++){
            const a=p(i),b=p(i+1);
            k.face(at(...a),at(...b),at(b[0],b[1]+.011,.174),at(a[0],a[1]+.011,.174),j%3?0xcab690:0x94b8bd,metal)
         }
      }
      moon(.895,2.492,.203,.176,0xe8c98d,metal)
   }else if(suite==='garden'){
      rect(0,1.904,.072,min(w-.083,4.46),1.839,.068,0xddd4bd,stone);
      for(let j=0;j<7;j++){
         const r=.363+j*.115;
         brassArc(k,x,y+1.688,v+.142,r,0,PI,j%2?trim:colour,wood,.026)
      }
      arcHead(1.499,.236,1.226,0xaeb697)
   }else{
      rect(0,1.98,.068,4.414,.814,.089,0xddd4bf,stone);
      for(let j=-5;j<=5;j++)rect(j*.307,.992,.152,.301,1.446,.137,j%2?0x809e93:0x86a194,cloth,.058);
      for(let s of [-1,1])for(let j=0;j<7;j++)rect(s*(1.879+.107*j),1.386,.151,.052,2.772,.056,ash,wood)
   }
   // Pendant cables terminate in the lighting pocket. The tumbler and
   // reading matter share the exact surface of the plinth below them.
   for(const side of [-1,1]){
      const U=side*1.84,u=x+U,q=z-.739;
      const round=suite==='gallery'||D||suite==='garden';
      if(round){
         k.disc(u,y+.317,q,.332,.526,trim,wood,25);
         for(let j=0;j<21;j++){
            const a=j*TAU/21;
            k.panel(u+.334*cos(a),y+.313,q+.334*sin(a),.023,.453,.023,ash,wood)
         }
         k.disc(u,y+.603,q,.373,.053,quartz,stone,28)
      }else{
         k.panel(u,y+.291,q,.528,.527,.51,trim,wood);
         plate(k,u,y+.613,q,.723,.694,.104,.063,ash,wood);
         k.panel(u,y+.618,q,.705,.023,.662,quartz,stone);
         k.panel(u,y+.396,q+.264,.485,.12,.019,cork,wood);
         k.panel(u,y+.403,q+.286,.129,.027,.021,brass,metal)
      }
      if(A&&y===2||suite==='garden'){
         lathe(k,u,y+.63,q,[[.117,0],[.16,.069],[.105,.133],[.045,.176],[.036,.271]],glaze,plaster,20);
         k.disc(u,y+1.012,q,.214,.285,linen,light,26);
         fillet(k,u,y+1.153,q,.219,.015,brass,metal,24)
      }else if(D){
         const H=side===1?1.578:1.868;
         rect(U,H,.193,.128,.379,.158,bronze,metal);
         line([U,H+.082,.191],[U,H+.082,.414],.023,brass,metal);
         k.bulb(x+U,y+H-.057,v+.399,.166,.166,.166,opal,light)
      }else{
         const H=east?1.393:west?1.285:1.434;
         const a=U+(west?.236*side:0),f=.423;
         k.disc(x+a,y+cap-.06,v+f,.11,.107,bronze,metal,16);
         line([a,H+.028,f],[a,cap-.047,f],.011,ink,metal);
         if(east){
            lathe(k,x+a,y+H-.144,v+f,[[.226,0],[.08,.202],[.045,.272]],colour,metal,24);
            k.disc(x+a,y+H-.139,v+f,.217,.021,opal,light,20)
         }else if(west){
            k.disc(x+a,y+H,v+f,.088,.508,brass,metal,22);
            k.disc(x+a,y+H-.215,v+f,.09,.172,ivory,light,22)
         }else{
            k.bulb(x+a,y+H,v+f,.181,.21,.181,opal,light);
            k.disc(x+a,y+H+.194,v+f,.063,.116,brass,metal,16)
         }
      }
      if(!round&&side<0){
         for(let n=0;n<2;n++)k.panel(u-.038+n*.04,y+.653+.046*n,q+.067,.267,.044,.206,n?ivory:colour,cloth,0,[0,n?.189:-.12,0])
      }else if(!round||D){
         k.disc(u+.173,y+.64,q+.193,.071,.018,cork,wood,16);
         k.disc(u+.173,y+.709,q+.193,.056,.118,foam,stone,16);
         k.disc(u+.173,y+.766,q+.193,.048,.009,0x63412d,wood,15)
      }
      wall(u,q,.687,.687,y,1.16);lamp(u,y+1.159,q,.37)
   }
   return colour
  }
  // A folded strip of linen follows the rolled mattress edge. A larger
  // cover turns down over both the front and side of two of the beds.
  // Heights stay below the rest pose, including the rolled hems.
  const bedLinen=lit(R8.wool),baseWeave=bedLinen.onBeforeCompile,baseId=bedLinen.customProgramCacheKey();
  bedLinen.customProgramCacheKey=()=>baseId+'/hem-stitch';
  bedLinen.name='床尾巾 · 棉麻提花';
  bedLinen.onBeforeCompile=function(sh,...args){
    baseWeave.call(this,sh,...args);
    sh.vertexShader='varying vec2 warpVilla;\n'+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nwarpVilla=uv;');
    sh.fragmentShader='varying vec2 warpVilla;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 cord=warpVilla*vec2(32.,47.);
       float filtered=1.-smoothstep(.21,.56,max(fwidth(cord.x),fwidth(cord.y)));
       float zig=abs(fract(cord.x*.185)-.5);
       float weft=.5+.5*cos(6.28318*(cord.y+zig*3.));
       float braid=1.-smoothstep(.052,.172,abs(fract(cord.y*.216+zig)-.5));
       float yarn=.949+.099*weft+.073*braid;
       diffuseColor.rgb*=mix(1.,yarn,filtered);
    `)
  };
  function bedding(k,x,y,z,hue){
    const large=D||west||A&&x<0&&y>2;
    const open=east||A&&x>0;
    const woodFoot=A&&y===2;
    if(woodFoot)plate(k,x,y+.387,z,2.82,2.68,.309,.182,ash,wood);
    else{
       // The shadow line is a real inset leg or plinth, not a painted band.
       if(east||A&&x<0){
          for(const s of [-1,1])for(const d of [-1,1]){
             const u=x+1.129*s,t=z+1.057*d;
             k.pole([u+.064*s,y+.023,t+.06*d],[u,y+.29,t],.05,bronze,metal,8);
             k.disc(u+.064*s,y+.03,t+.06*d,.058,.036,brass,metal,9)
          }
       }else plate(k,x,y+.288,z,2.194,2.146,.279,.11,ink,wood);
       const low=east?.146:D?.197:west?.151:.211;
       const col=D?0xb29179:west?0x827870:east?0xe3ccaf:A&&x>0?0x374e56:0x777c5d;
       plate(k,x,y+.389,z,2.826,2.674,low,D?.286:east?.066:.137,col,east||west?wood:cloth);
       rim(k,x,y+.392-low,z,2.834,2.684,D?.286:east?.066:.137,.017,east||D?brass:bronze,metal)
    }
    // The weave tapers over the front corner. A tiny relief at the edge
    // catches the sidelight rather than relying on a flat diagonal motif.
    const cols=48,rows=large?28:14;
    const left=west?-.384:east?-.025:D?.072:woodFoot?.469:open?.539:.19;
    const right=large?1.614:east?.641:woodFoot?1.134:open?1.026:1.209;
    const surface=(i,j)=>{
      const t=j/rows,u=i/cols*2-1;
      const fold=.5+.5*sin(i*.946+j*.132);
      const q=lerp(left,right,t)+(.021+.016*cos(i*.64))*(1-t)+.014*sin(2*t+u*PI*1.51)+
        (east?.131:west?.08:D?-.091:.024)*u;
      const drop=large?max(0,q-1.168):0;
      const bend=min(1.,drop/.204);
      const roll=.218*(1-pow(1-bend,3));
      const sweep=max(0,abs(u)-.833333)*6;
      const inset=1-sweep;
      const r=.037*sin(5.3*t+4.44*u)+.011*sin(2*i-.429*j);
      const w=sweep>0?Math.sign(u)*(1.194+.197*(1-inset**3)+.043*sweep+.027*fold*sweep):u*1.4328;
      const over=pow(sweep,1.9)*(large?.408:west?.16:east?.432:.337);
      const front=.171*bend*bend+max(0,drop-.204)*.858;
      const fall=max(over,front)+min(over,front)*.137;
      const height=.759+.009*fold+.008*cos(i*.81+j*.531)+.009*sin(u*11-t*9.73)
        +(j===1?.022:0)+.006*cos(i*.289+j*.617)-fall;
      return [x+w+drop*.031*sin(1.78*i),y+height,z+q-drop+roll+drop*r]
    };
    // Index the cloth, not each rectangular patch individually. Shared
    // normals carry the highlights continuously over the foot of the bed.
    const xyz=[],uv=[],rgb=[],index=[],tint=new T.Color(),stride=cols+1;
    const bands=j=>large?(j<4?hue:j===4||j===rows-3?cork:D?0xe8ceba:west?0xc9d2d6:0xe7e0d0):
        (j===2||j===rows-2?linen:hue);
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const p=surface(i,j);
       const h=y+.77-p[1],c=bands(j);
       tint.set(c).multiplyScalar(.975+.037*hash(i+31,j+3)-.487*max(0,h));
       xyz.push(...p);uv.push(i/cols*2.831,j/rows*(right-left));rgb.push(tint.r,tint.g,tint.b);
       if(i===0||j===0)continue;
       const v=xyz.length/3-1,u=v-stride;
       index.push(u-1,v-1,v,u-1,v,u);
       const tuck=(a,b)=>{
          const down=p=>[p[0],p[1]-.018,p[2]];
          k.face(a,b,down(b),down(a),c,cloth)
       };
       if(j===1)tuck(surface(i-1,0),surface(i,0));
       if(j===rows)tuck(surface(i-1,j),p);
       if(i===1)tuck(surface(0,j-1),surface(0,j));
       if(i===cols)tuck(surface(i,j-1),p)
    }
    const g=new T.BufferGeometry();
    for(let [key,a,n]of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,n));
    g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
    R8.draw(k.parent,g,bedLinen,'床尾巾 · 曲折经纬',true);
    if(large)for(let i=0;i<65;i++){
       const t=1+(i+.36*hash(69,i))*(cols-2)/65,d=.055+.034*hash(i,39),f=.034*(hash(126,i)-.5);
       for(let j=0;j<3;j++){
          const a=surface(t+j*.184,rows),b=surface(t+.143+j*.184,rows);
          const tail=p=>[p[0]+f,p[1]-d+.013*hash(j,i),p[2]+.009];
          k.face(a,b,tail(b),tail(a),j===0?linen:cork,cloth)
       }
    }
  }
  // The headboard backs onto the dressing passage. The outer panel
  // travels inside the carcass footprint. No door ever swings into a user.
  // Front is -Z in the dressing passage. Keep bodies, cuffs and handles
  // behind the sliding leaf, on a bronze rail with actual hanger hooks.
  function hanging(k,u,Y,v,h,style,col){
   const dark=style===3,wrap=style===1,placket=dark?0x374e4c:linen;
   const p=(x,t,d)=>[u+x,Y-t,v+d];
   k.pipe([p(-.04,.025,0),p(-.042,-.011,0),p(.007,-.037,0),p(.046,0,0),p(0,.061,0),p(0,.116,0)],.007,brass,metal,5,9);
   for(let s of [-1,1])k.pole(p(0,.097,0),p(s*.254,.186,0),.014,oakTone,wood,7);
   const rows=[[.097,.099,.048],[.183,.244,.085],[.277,.237,.096],[.51,wrap?.176:.222,.084],[h-.024,wrap?.302:dark?.208:.278,.11],[h,wrap?.301:dark?.211:.275,.109]];
   const pt=(i,j)=>{
    const t=i*TAU/20,[z,w,d]=rows[j],drift=sin(i*2.314)*z;
    return p(cos(t)*(w+drift*.009),z+.016*drift,sin(t)*(d+drift*.022))
   };
   for(let j=0;j<5;j++)for(let i=0;i<20;i++)
    k.face(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),j===4?placket:col,cloth);
   for(let s of [-1,1]){
    const L=style===2?.419:wrap?.626:.794;
    const sleeve=(i,t,r)=>p(s*(.189+.116*t+r*cos(i*TAU/9)),.183+t*(L-.183)+.058*cos(TAU*i/9)*s,.013*t+sin(i*TAU/9)*r);
    for(let i=0;i<9;i++)for(const [a,b,r,R] of [[.008,.19,.079,.09],[.19,.941,.09,.061],[.941,1,.061,.059]])
      k.face(sleeve(i,a,r),sleeve(i+1,a,r),sleeve(i+1,b,R),sleeve(i,b,R),b===1?placket:col,cloth);
    k.face(p(0,.129,-.061),p(.093*s,.087,-.024),p(.158*s,.168,-.079),p(.045*s,.254,-.113),placket,cloth)
   }
   if(wrap){
    k.face(p(.109,.113,-.081),p(.13,.128,-.077),p(-.102,.507,-.097),p(-.144,.505,-.096),placket,cloth);
    k.panel(u,Y-.514,v-.095,.382,.051,.022,0xcb936b,cloth);
    k.panel(u+.071,Y-.662,v-.122,.034,.306,.019,0xcb936b,cloth,0,[0,0,.143])
   }else{
    k.panel(u,Y-(h+.194)/2,v-.114,.019,h-.247,.009,placket,cloth);
    for(let j=0;j<5;j++){
     const height=.303+j*.106;
     k.pole(p(0,height,-.119),p(0,height,-.124),.009,brass,metal,6)
    }
    if(!dark)k.face(p(.051,.281,-.103),p(.153,.281,-.091),p(.151,.381,-.09),p(.051,.402,-.104),pale,cloth)
   }
  }
  function luggage(k,x,y,z,tone,soft=false){
   // Squared alloy corners on the hard shell, two seams and a captive
   // telescoping handle. The overnight bag instead has a pinched top.
   const W=soft?.569:.414,H=soft?.318:.608,D=soft?.266:.288;
   const bottom=soft?.015:.084;
   if(!soft)for(let s of [-1,1]){
    for(let t of [-1,1]){
     const u=x+s*.154,v=z+t*.097;
     k.pole([u-.021,y+.041,v],[u+.021,y+.041,v],.041,ink,metal,9);
     k.disc(u,y+.079,v,.021,.04,bronze,metal,8)
    }
    k.panel(x+s*.093,y+.849,z+.112,.019,.381,.016,brass,metal);
    k.panel(x+s*.093,y+1.026,z+.112,.032,.055,.022,lead,metal)
   }
   if(!soft)k.panel(x,y+1.056,z+.112,.216,.036,.04,lead,metal);
   const belt=soft?0x785541:0x696661;
   const cuts=[[0,.049],[.039,.002],[H*.57,0],[H-.043,soft?.049:.001],[H,soft?.088:.037]];
   const path=([l,t])=>outline(x,z,W-t,D-t,.061,3).map(([u,v])=>[u,y+bottom+l,v]);
   let prev=path(cuts[0]);
   for(let j=1;j<cuts.length;j++){
    const curr=path(cuts[j]);
    for(let i=0;i<curr.length;i++){
     const n=(i+1)%curr.length;
     k.face(prev[i],curr[i],curr[n],prev[n],tone,soft?cloth:metal)
    }
    prev=curr
   }
   const t=y+bottom+H;
   for(let j=0;j<prev.length;j++)k.face([x,t,z],prev[(j+1)%prev.length],prev[j],[x,t,z],tone,soft?cloth:metal);
   for(let sign of [-1,1]){
    const u=x+sign*(soft?.155:.068);
    if(soft){
     k.pipe([[u,y+.044,z-.128],[u,t-.127,z-.13],[u,t+.091,z-.066],[x+sign*.08,t+.156,z],[x,t+.166,z]],.014,belt,wood,6,9);
     k.panel(u,t-.119,z-.136,.033,.028,.014,brass,metal)
    }else{
     k.panel(x+sign*(W/2+.003),y+.381,z,.011,.516,.027,belt,metal);
     k.panel(u,t+.013,z,.019,.034,.023,belt,metal)
    }
   }
   if(!soft){
    for(let j=-4;j<=4;j++)k.panel(x+.037*j,y+.375,z-.144,.013,.476,.008,tone,metal);
    k.panel(x,t+.036,z,.159,.018,.024,belt,metal);
    k.panel(x+.057,t-.127,z-.151,.139,.047,.008,bronze,metal);
    k.panel(x+.057,t-.122,z-.157,.096,.009,.003,brass,metal)
   }else{
    k.panel(x,t-.153,z-.138,.23,.108,.015,belt,wood);
    k.panel(x,t-.131,z-.148,.167,.009,.008,brass,metal)
   }
   k.panel(x,t+.002,z,W-.141,.009,.021,belt,metal)
  }
  function beachHat(k,x,y,z,s){
   const P=(i,r,h)=>[x+s*r*cos(i*TAU/24),y+s*(h+.02*sin(i*TAU/12)*r/.234),z+s*.877*r*sin(i*TAU/24)];
   for(let j=0;j<24;j++){
    k.face(P(j,.109,.029),P(j+1,.109,.029),P(j+1,.238,.022),P(j,.238,.022),oakTone,wood);
    k.face(P(j,.234,.024),P(j+1,.234,.024),P(j+1,.24,.021),P(j,.24,.021),glaze,cloth)
   }
   lathe(k,x,y+.026*s,z,[[.116*s,0],[.111*s,.086*s],[.102*s,.108*s],[0,.114*s]],oakTone,wood,16,1,.9);
   lathe(k,x,y+.036*s,z,[[.118*s,0],[.115*s,.029*s]],glaze,cloth,16,1,.9)
  }
  function interiorRobe(x,y,v,r){
   const k=room('衣架与旅行箱',x,y,v,51),q=fine(x,y,v);
   const u=x+r,Z=v-.271,Y=y+.691,rail=y+1.941,far=x<0,alt=far||y===2;
   const partition=x+r*(east?.862:D?1.08:west?.94:1.035),center=(partition+x+2*r)*.5;
   const openWidth=x+2*r-partition;
   k.panel(partition,y+1.363,Z,.031,1.34,.51,oakTone,wood);
   k.pole([x+.014,rail,Z],[partition-.015,rail,Z],.017,brass,metal,10);
   const shape=D?1:west?3:east?2:alt?1:0;
   hanging(q,(x+partition)*.5,rail,Z,D?1.104:east?.815:alt?.989:.932,shape,D?0xd99b79:east?0xe4e6ca:west?0x5c7978:far?0xbfcad4:0xe3dbca);
   if(D){
    // One draped scarf and a soft case. Fold the fabric around the rail;
    // its lower edge falls free of the luggage handles.
    const Y0=rail-.021;
    k.pole([partition+.014,Y0,Z],[x+2*r-.035,Y0,Z],.023,brass,metal,9);
    const P=(j,t)=>[center+.177+.031*j+.022*sin(5*t),Y0-.805*t+.018*sin(.53*j),Z-.037+.031*sin(j*1.87+.774*t)];
    for(let j=-6;j<6;j++)for(let m=0;m<4;m++)
      q.face(P(j,m/4),P(j+1,m/4),P(j+1,(m+1)/4),P(j,(m+1)/4),j===-4||j===4?brass:pale,cloth);
    luggage(q,center-.142,Y,Z,0xa5694e,true)
   }else if(east||far){
    const height=east?.614:.624;
    k.panel(center,Y+height-.021,Z,openWidth-.061,.043,.497,oakTone,wood);
    luggage(q,center,Y,Z,east?0x9b9672:0x769586,true);
    if(!west){
     beachHat(q,center-.108,Y+height,Z,east?1.134:.973);
     sampleAt(detail,'sun',center+.256,Y+height,Z,.411,PI-.225,pt(u,Y+.9,Z))
    }else{
     roll(q,center-.126,Y+height,Z,.122,.359,ivory,-1);
     roll(q,center+.126,Y+height,Z,.122,.359,accent,-1)
    }
   }else{
    if(west){
     k.panel(center,Y+.627,Z,openWidth-.061,.042,.49,oakTone,wood);
     luggage(q,center-.085,Y,Z,0x385963,true);
     sampleAt(detail,'lens',center+.139,Y+.649,Z,.577,PI-.196,pt(center,Y+.83,Z));
     for(let i=0;i<2;i++)notes(q,center-.29,Y+.65+.05*i,Z,.922,i?glaze:ivory)
    }else luggage(q,center,Y,Z,0xc3ad91)
   }
   // The second compartment slides into view. Each side has a changing
   // shelf at the same height as the valance, leaving room for the hook.
   const other=x-r;
   k.panel(other+r*.244,y+1.342,Z,.032,1.314,.515,oakTone,wood);
   for(let i=1;i<=2;i++)k.panel(other+r*.60,Y+.385*i-.018,Z,r*.685,.036,.497,oakTone,wood);
   for(let i=0;i<2;i++){
    for(let j of [-1,1])roll(q,other+r*.59+j*.114,Y+.385*i,Z,.112,.376,(i+j)%2?pale:glaze,-1);
    roll(q,other+r*.59,Y+.385*i+.18,Z,.093,.364,ivory,-1)
   }
   sampleAt(detail,far?'sun':'kit',other+r*.59,Y+.77,Z,.527,PI+.101,pt(x,y+1.238,Z));
   const clothKind=D||y===2?'orchid':west||A&&x<0?'grove':'breeze';
   k.pole([other-r+.039,rail,Z],[other+r*.231,rail,Z],.016,brass,metal,9);
   sampleAt(detail,clothKind,other-r*.38,rail-.982,Z,1,PI,pt(x,y+1.112,Z))
  }
  function dressing(x,y,z,w){
   const k=room('更衣廊',x,y,z,54),v=z-1.7315,L=min(w-.388,4.426),r=L/4,
    title=y===2?'庭院客房':x<0?'西卧室':'东卧室',key='robe'+(y===2?'Patio':x<0?'West':'East');
   const timber=A&&x>0?0x8c969a:east?0xf9ead8:D?0xd4ab92:0xadafa0;
   wall(x,v-.312,L,.624,y,2.42);
   k.panel(x,y+.114,v-.241,L-.121,.228,.436,lead,metal);
   for(let h of [.226,.665,2.061,2.393]){
    k.panel(x,y+h,v-.268,L,.052,.536,oakTone,wood);
    k.panel(x,y+h-.034,v-.466,L-.082,.016,.018,ivory,light)
   }
   for(let i of [-1,0,1])k.panel(x+i*(L*.5-.02),y+1.315,v-.263,.04,2.145,.526,oakTone,wood);
   for(let s of [-1,1]){
    const u=x+s*r;
    k.panel(u,y+.45,v-.285,2*r-.058,.372,.507,timber,plaster);
    k.panel(u,y+.486,v-.551,.31,.019,.024,bronze,metal);
    k.panel(u,y+2.226,v-.275,2*r-.056,.243,.507,oakTone,wood);
    k.panel(u,y+2.149,v-.536,.24,.021,.016,brass,metal)
   }
   interiorRobe(x,y,v,r);
   const door=group('滑门 · '+title,detail,x-r,y,v-.591),leaf=model(door,false);
   leaf.panel(0,1.315,0,2*r-.022,2.169,.044,wash,plaster);
   const U=2*r-.102;
   if(east){
    leaf.panel(0,1.31,-.026,U,1.995,.013,0xdfcda7,cloth);
    for(let j=0;j<18;j++)leaf.panel(0,.362+j*.111,-.04,U,.019,.014,oakTone,wood)
   }else if(D){
    leaf.panel(0,1.31,-.029,U,1.982,.017,0xcca791,plaster);
    for(let j=0;j<3;j++){
     const R=r-.153-j*.045;
     brassArc(leaf,0,1.373,-.042,R,0,PI,brass,metal,.018);
     for(let sign of [-1,1])leaf.panel(sign*(R+.008),.839,-.042,.018,1.079,.014,brass,metal)
    }
   }else if(west){
    leaf.panel(0,1.31,-.027,U,1.989,.016,0x4b6359,plaster);
    for(let s of [-1,1])leaf.panel(.55*r*s,1.31,-.043,.67*r,1.84,.017,0x69867b,cloth)
   }else{
    leaf.panel(0,1.31,-.03,U,1.992,.016,timber,cloth);
    for(let s of [-1,1])leaf.panel((r-.214)*s,1.316,-.041,.033,1.99,.014,brass,metal)
   }
   leaf.panel(r-.146,1.281,-.059,.028,.559,.046,frameColour,metal);
   leaf.panel(r-.143,1.28,-.086,.023,.492,.011,brass,metal);
   leaf.end();visibility(door,...pt(x,y+1.24,v).toArray(),42);
   settings[key]=false;
   updates.push(dt=>{
    const dest=x+(settings[key]?r:-r);door.position.x+=(dest-door.position.x)*(1-Math.exp(-dt*4.6))
   });
   toggle(key,x,y,v-1.287,'拉开'+title+'衣柜','合上'+title+'衣柜',1.622,()=>{
    const [u,b]=project(site,P.x,P.z);return b<v-.62&&b>v-2.174&&abs(u-x)<1.541
   })
  }
  function bedroom(x,y,z,w=7.1){
   const k=room('缎面寝具与软包',x,y,z),back=z-1.381;
   sleeping(x,y,z);dressing(x,y,z,w);
   rug(k,x,y,z+.29,east?4.69:D?4.44:5.13,D?3.84:3.95,east?0xb7c5cb:west?0xb6a998:0xd4c8b4);
   shadow(x,y+.003,z,3.79,4.56);
   const toSoffit=y===2?3.542:A?3.542:D?3.429:east?3.375:3.346;
   wallPanel(x,y,back-.157,w,toSoffit,.383,shellColour);
   const runner=bedJoinery(k,x,y,z,w,toSoffit);
   bedding(k,x,y,z,runner);
   k.panel(x,y+.452,z,2.635,.234,2.558,ivory,cloth,.104);
   k.panel(x,y+.593,z+.24,2.672,.249,2.048,linen,cloth,.108);
   for(let j of [-1,1]){
    const q=hash(Math.round(x*2-y*3),j+7);
    k.panel(x+(.594+.052*q)*j,y+.711,z-.894+.091*q,1.116,.263,.559,ivory,cloth,.126,[.104,.127*q*j,j*.052]);
    k.panel(x+(.61-.079*q)*j,y+.84-.016*q,z-.737+.087*q,.826,.207,.423,j>0?pale:clay,cloth,.1,[.171,-.118*j,.054*q]);
   }
   wall(x,z,2.72,2.53,y,.761,'seat');
   rest('bed','躺下听海',x,y,z+.076,x,z+2.061,true);
   toggle('drawn',x-2.46,y,z+.374,'合上纱帘','拉开纱帘',1.51)
  }
  function bookcase(x,y,z,w=4.4){
   const k=room('藏书墙',x,y,z,52),jacket=A?0:D?1:east?2:3;
   const seed=Math.round(x*391+y*821+z*991)+jacket*967;
   const rows=y===2&&H<4.5?5:6,cols=A?Math.round(w/1.34):west?5:3;
   const openBay=j=>D?j===1:east?j===0:west?j===cols-1:A&&x>12?j===3:A&&y>2&&j===0;
   const bay=w/cols,cap=.488+rows*.413,oak=A?0xe4c8a7:D?0xd4a684:east?0xf5dcb9:0xc9bdb0;
   // Shallow recessed back, a shadow joint over the plinth and flush drawers.
   k.panel(x,y+cap*.5,z-.106,w,cap,.128,west?0x4c6564:east?wash:oak,east||west?plaster:wood);
   k.panel(x,y+.055,z+.101,w-.169,.11,.396,ink,metal);
   k.panel(x,y+.263,z+.149,w,.334,.376,oak,wood);
   for(let b=0;b<cols;b++){
    const u=x-w/2+(b+.5)*bay;
    k.panel(u,y+.271,z+.357,bay-.018,.326,.039,east?wash:oak,east?plaster:wood);
    k.panel(u,y+.377,z+.384,.297,.017,.015,brass,metal)
   }
   for(let j=0;j<=rows;j++){
    const h=y+.473+j*.413;
    for(let l=0;l<cols;l++){
     if(openBay(l)&&j!==rows&&j>0&&!((D||x>12)&&j===2))continue;
     const u=x-w/2+(l+.5)*bay;
     k.panel(u,h-.021,z+.187,bay-.038,.042,.451,oak,wood);
     k.panel(u,h-.017,z+.417,bay-.038,.017,.011,brass,metal);
     if(j>0)k.panel(u,h-.047,z+.374,bay-.078,.011,.024,ivory,light)
    }
   }
   for(let b=0;b<=cols;b++)k.panel(x-w/2+bay*b,y+cap*.5,z+.18,.044,cap,.47,oak,wood);
   for(let l=0;l<cols;l++)if(openBay(l)){
    const u=x-w*.5+bay*(l+.5),v=z+.167,Y=y+.473;
    const upper=D||x>12,base=Y+(upper?.826:0);
    if(upper)for(let i=-1;i<=1;i++){
     const X=u+i*bay*.248;
     celadon(k,X,Y,v,.71-.144*i,i===1?glaze:ivory)
    }
    if(D){
     const R=bay*.439,at=(j,d)=>[u+(R-d)*cos(j*PI/32),base+.693+(R-d)*sin(j*PI/32),z+.347];
     for(let i=0;i<32;i++)k.face(at(i,0),at(i+1,0),at(i+1,.029),at(i,.029),brass,metal);
     for(let s of [-1,1])k.panel(u+s*(R-.014),base+.349,z+.349,.028,.698,.034,brass,metal);
     k.disc(u,base+.123,v,.198,.246,wash,plaster,16);
     celadon(k,u,base+.246,v,.942,0x49706a)
    }else if(east){
     k.panel(u,Y+.292,v,bay-.18,.581,.39,oakTone,wood);
     k.panel(u,Y+.602,v,bay-.211,.04,.34,0x474734,plaster);
     for(let i=-1;i<=1;i++)fronds(k,u+.44*i,Y+.599,v,.655-.125*abs(i),9)
    }else{
     const height=y+cap-.074-base;
     for(let j=0;j<9;j++){
      k.panel(u+bay*(j-4)*.095,base+height/2,z+.021,.04,height,.083,west?0x93ae9d:oakTone,wood)
     }
     for(let j=0;j<2;j++){
      const at=base+j*height*.446;
      if(j>0)k.panel(u,at-.018,v,bay-.048,.036,.418,brass,metal);
      celadon(k,u,at,v,j===0?.876:.69,j===0?ivory:glaze)
     }
    }
   }
   wall(x,z+.122,w+.042,.586,y,cap);
   const ox=126+jacket*111,can=bindings.image,ctx=can.getContext('2d');
   ctx.fillStyle=['#204d5d','#8d4b40','#dce2cf','#223748'][jacket];ctx.fillRect(ox,386,91,124);
   ctx.drawImage(print.map.image,260,0,494,224,ox+5,427,81,42);
   ctx.fillStyle=east?'#244c3d':'#f7e3b7';ctx.textAlign='center';ctx.font='600 18px "PingFang SC",sans-serif';
   ctx.fillText(coverNames[jacket],ox+45,417);ctx.font='8px Georgia';ctx.fillText('TWINBERRY   /   0'+(jacket+1),ox+45,493);
   bindings.needsUpdate=true;
   const pos=[],uv=[],ix=[];
   function quad(a,b,c,d,u,v,X,Y){
    const i=pos.length/3;pos.push(...a,...b,...c,...d);
    for(const [x,y] of [[u,Y],[X,Y],[X,v],[u,v]])uv.push(x/1024,1-y/512);
    ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   // The top face is a page block. The spine has shaded edges and separate
   // side boards. A stack reuses this same binding with a quarter turn.
   function book(u,h,v,t,H,d,angle,n,show=false){
    const C=cos(angle),S=sin(angle),mid=h+max(0,-S*t);
    const p=(a,l,b=0)=>[u+a*C-l*S,mid+a*S+l*C,v-b];
    const U=(n%32)*32+2,V=(n>>5)*192+2,cover=show?[ox+2,388,ox+89,508]:[U,V,U+28,V+188];
    const base=[U+11,V+117,U+15,V+127];
    quad(p(0,0),p(t,0),p(t,H),p(0,H),...cover);
    quad(p(0,0,d),p(0,0),p(0,H),p(0,H,d),...base);
    quad(p(t,0),p(t,0,d),p(t,H,d),p(t,H),...base);
    quad(p(0,H),p(t,H),p(t,H,d),p(0,H,d),5,398,109,499);
    quad(p(0,0,d),p(t,0,d),p(t,0),p(0,0),...base)
   }
   for(let row=0;row<rows;row++)for(let l=0;l<cols;l++){
    if(openBay(l))continue;
    const n=row*cols+l,r=i=>hash(seed+n*29,i),h=y+.473+row*.413;
    const left=x-w*.5+l*bay+.056,right=left+bay-.112;
    const count=(bay>1.6?13:8)+Math.floor(r(1)*8),stack=n%4===1,display=(l+row*3+jacket)%5===0;
    const stop=right-(display?.29:stack?.362:.124);
    let u=left+r(6)*(display?.07:.157);
    for(let j=0;j<count;j++){
     const H=.183+.127*r(70+j),t=.021+.032*r(29+j);
     if(u+t>stop)break;
     const size=.128+H*.237+r(33+j)*.037;
     const angle=j===0&&r(19)>.32?-.202:0;
     book(u,h,z+.327+.05*r(211+j),t,H,size,angle,Math.floor(64*r(124+j)));
     u+=t+.002+(angle?H*.201+.004:0)
    }
    if(display)book(right-.241,h,z+.326,.219,.316,.035,0,jacket*7,true);
    else if(stack){
     let Y=h;
     for(let j=0;j<4;j++){
      const t=.031+.02*r(501+j);
      book(right-.305+.027*r(j+31),Y,z+.346+.015*r(j+23),t,.262-.024*r(j+2),.213,-PI/2,Math.floor(64*r(511+j)));Y+=t+.002
     }
    }else if(n%5===2)celadon(k,right-.12,h,z+.201,.434,glaze);
    else if(n%3===0){
     const t=.083+.045*r(516);
     k.panel(u+.013,h+.092,z+.215,.009,.183,.171,brass,metal);
     k.panel(u+.009+t/2,h+.005,z+.215,t,.01,.172,brass,metal)
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
   const o=R8.draw(home,g,bookMat,'装帧 · '+coverNames[jacket],false);
   visibility(o,...pt(x,y+1.63,z).toArray(),25)
  }
  // The Cape owners keep their coastal field collection at home. Ink studies
  // on a single sheet, also used for the two smaller end-wall prints.
  function cabinetPrints(){
   const atlas=R8.canvasTexture(1152,384,(p,w,h)=>{
    p.fillStyle='#f4ead9';p.fillRect(0,0,w,h);
    p.lineJoin='round';p.lineCap='round';
    function path(points,col,width=1,tint){
     p.beginPath();for(const a of points)p.lineTo(...a);
     if(tint){p.closePath();p.fillStyle=tint;p.fill()}
     p.strokeStyle=col;p.lineWidth=width;p.stroke()
    }
    const circle=(x,y,r,c,l)=>{
     p.beginPath();p.arc(x,y,r,0,TAU);p.strokeStyle=c;p.lineWidth=l;p.stroke()
    };
    // Scallop valves with independently drawn growth rings.
    const shell=(a,f)=>{
      const t=1.966*(a-.5),R=f*(224+5*cos(18*PI*a)-39*t*t);
      return [179+R*sin(t),272-R*cos(t)]
    };
    for(let i=0;i<72;i++){
     const a=i/72;
     path([shell(a,0),shell(a,1),shell(a+1/72,1)],'#904d3066',.67,['#bb6844','#e8af87','#f4d7a6','#d88a63'][Math.floor((i%8)/2)])
    }
    for(let i=0;i<35;i++)path(Array.from({length:75},(_,j)=>shell(j/74,.14+i*.024)),'#fbe9cbba',.77);
    for(let i of [-1,1])path([[179+22*i,251],[179+71*i,281],[179+14*i,275]],'#a15b37',1.8,'#c78862');
    // Chambered nautilus. Its chambers follow the logarithmic spiral.
    const spiral=(a,t=0)=>{
     const r=8.74*Math.exp(.233*a)+t;
     return [568+r*cos(a-.62),199+r*sin(a-.62)]
    };
    for(let j=0;j<39;j++){
     const a=j*.316;
     const f=(i)=>spiral(a+.193*sin(i*PI/17),-i/17*6.77*Math.exp(.233*a));
     path([...Array.from({length:18},(_,i)=>f(i)),spiral(a+.316,-6.77*Math.exp(.233*(a+.316))),spiral(a+.316)],'#355958',1.85,j%3?'#8db2ab':'#689191')
    }
    for(let j=0;j<15;j++)path(Array.from({length:131},(_,i)=>spiral(i*.0948,-j*.33)),'#264648a1',.47);
    // Five-petalled sand dollar, pore pairs and radiating ribs.
    const O=[958,174];circle(...O,126,'#986e44',2);circle(...O,123,'#ba9f78',2);
    for(let i=0;i<128;i++){
     const t=TAU*i/128,r=50+23*cos(5*t+1.63),R=113+8*hash(9,i);
     path([[958+r*cos(t),174+r*sin(t)],[958+R*cos(t),174+R*sin(t)]],'#a6956d91',.84)
    }
    for(let j=0;j<5;j++)for(let s of [-1,1]){
     const a=j*TAU/5-PI/2;
     for(let i=0;i<24;i++){
      const r=i*3.658+7,u=19*s*sin(i*PI/24);
      const X=958+r*cos(a)-u*sin(a),Y=174+r*sin(a)+u*cos(a);
      for(let l of [0,1])circle(X-3*l*s*sin(a),Y+3*l*s*cos(a),1.17,'#80643b',.97)
     }
    }
    p.font='italic 17px Georgia';p.textAlign='center';p.fillStyle='#604f3b';
    for(let j=0;j<3;j++){
     const u=192+384*j;
     p.fillText(['I     /     Pecten','II     /     Nautilus','III     /     Clypeaster'][j],u,345);
     p.strokeStyle='#b59c75';p.lineWidth=1.4;p.strokeRect(u-179,13,358,358)
    }
   },'海岸手稿 · 三枚标本');
   const ink=R8.phong('海岸手稿',0xffffff,8,0x191210,{map:atlas});
   function hang(x,y,z,w,h,angle,panel=-1){
    const k=room('博物素描',x,y,z,54),a=[0,angle,0],geo=new T.PlaneGeometry(w,h);
    if(panel>=0)for(let i=0;i<4;i++)geo.attributes.uv.setX(i,(panel+geo.attributes.uv.getX(i))/3);
    k.panel(x,y,z,w+.097,h+.097,.076,bronze,metal,0,a);
    const img=R8.draw(k.parent,geo,ink,'标本册 · '+panel,false);
    img.position.set(x+.041*sin(angle),y,z+.041*cos(angle));img.rotation.y=angle
   }
   hang(18.821,6.088,-7.775,5.139,1.713,0);
   hang(-12.301,high+1.837,1.177,1.163,1.163,PI/2,1);
   hang(-5.183,3.83,-5.352,.934,.934,-PI/2,0);
   // Daylit window ledge on the kitchen side. Usable walkway to the
   // east wing stays open between the island and the cabinet.
   const k=room('厨房窗台',9.9,2,-3,53),u=11.761,v=-2.904;
   k.panel(u,2.483,v,.382,.763,2.126,oakTone,wood);
   k.panel(u,2.895,v,.424,.061,2.172,wash,chips);
   for(let s of [-1,0,1]){
    k.panel(u-.208,2.484,v+.692*s,.022,.689,.677,0xd7dfdc,plaster);
    k.panel(u-.236,2.708,v+.692*s,.034,.018,.157,brass,metal)
   }
   for(let i=0;i<3;i++)notes(k,u,2.927+i*.058,v-.638,1.047,i%2?clay:lead);
   for(let s of [-1,1]){
    const Z=v+.536+.287*s;
    lathe(k,u,2.927,Z,[[.074,0],[.128,.193],[.123,.216],[0,.197]],s<0?glaze:ivory,plaster,11);
    fronds(k,u,3.123,Z,s<0?.394:.634,9)
   }
   wall(u,v,.414,2.172,2,.934);
  }
  // Joinery is rotated at build time. Furniture, solids and loose props
  // use one centre and heading, with no extra permanent transform nodes.
  function turnRoom(x,z,ang=0){
   const C=cos(ang),S=sin(ang);
   const at=(u,y,v)=>[x+C*(u-x)+S*(v-z),y,z-S*(u-x)+C*(v-z)];
   const point=p=>at(...p);
   const rotation=t=>[t?.[0]||0,(t?.[1]||0)+ang,t?.[2]||0];
   function batch(k){
    if(!ang)return k;
    return {
     panel:(u,h,v,w,b,d,c,m,r,t)=>k.panel(...at(u,h,v),w,b,d,c,m,r,rotation(t)),
     primitive:(g,u,h,v,w,b,d,c,m,t,r)=>k.primitive(g,...at(u,h,v),w,b,d,c,m,rotation(t),r),
     bulb:(u,h,v,w,b,d,c,m,t)=>k.bulb(...at(u,h,v),w,b,d,c,m,rotation(t)),
     disc:(u,h,v,...args)=>k.disc(...at(u,h,v),...args),
     pole:(p,q,...args)=>k.pole(point(p),point(q),...args),
     pipe:(pts,...args)=>k.pipe(pts.map(point),...args),
     face:(a,b,c,d,...args)=>k.face(point(a),point(b),point(c),point(d),...args)
    }
   }
   function block(u,v,w,d,Y,H,kind='structure'){
    const [U,,V]=at(u,Y,v);wall(U,V,w,d,Y,H,kind,ang/rad)
   }
   function prop(name,u,Y,v,s,t){
    const p=at(u,Y,v);sampleAt(detail,name,...p,s,t+ang,pt(...p))
   }
   return {at,batch,block,prop}
  }
  function writersTools(x,y,z,trim){
   const k=trim.batch(fine(x,y,z)),Y=y+.789;
   // Pencil tumbler, folding readers, a cloth-bound field book. The
   // middle of the desktop is reserved for the interactive journal.
   const u=x+.486,v=z-.254;
   if(A||east){
    lathe(k,u,Y,v,[[.058,0],[.072,.136],[.065,.142],[.049,.039],[0,.038]],glaze,plaster,12);
    for(let i=0;i<5;i++){
     const t=TAU*i/5;
     const p=(h,l)=>[u+cos(t)*l,Y+h,v+sin(t)*l];
     const h=.236+.036*sin(t+.28);
     k.pole(p(.026,.015),p(h,.084),.007,i%2?brass:clay,wood,6);
     k.pole(p(h,.084),p(h+.013,.089),.004,ink,metal,5)
    }
   }else notes(k,u,Y,v,.94,west?glaze:clay);
   if(A||west){
    const X=x+.583,Z=z+.243;
    for(let s of [-1,1]){
     const U=X+.062*s;
     const P=(j,r)=>[U+r*.052*sin(j*TAU/14),Y+.007,Z+r*.038*cos(j*TAU/14)];
     for(let i=0;i<14;i++)k.face(P(i,.921),P(i+1,.921),P(i+1,1.039),P(i,1.039),ink,metal);
     k.pipe([[U+.052*s,Y+.008,Z],[U+.037*s,Y+.016,Z-.051],[U-.071*s,Y+.012,Z-.066]],.003,brass,metal,5,5)
    }
    k.panel(X,Y+.008,Z,.026,.005,.007,bronze,metal)
   }else trim.prop(D?'coffee':'tea',x+.616,Y,z+.271,.758,.111);
   // Compact work stool tucked inside the existing desk collision.
   for(let s of [-1,1])for(let t of [-1,1])
    k.pole([x+s*.211,y,z+.236+t*.215],[x+s*.155,y+.382,z+.236+t*.165],.017,frameColour,metal,6);
   k.disc(x,y+.394,z+.237,.268,.052,oakTone,wood,16);
   k.disc(x,y+.458,z+.237,.259,.079,pale,cloth,18);
   fillet(k,x,y+.443,z+.237,.262,.011,accent,cloth,18)
  }
  function desk(x,y,z,heading=0,approach=null){
   const trim=turnRoom(x,z,heading);
   writersTools(x,y,z,trim);
   const k=trim.batch(room('手稿与台灯',x,y,z));
   const stoneTop=D||A&&y===loft,lightAsh=east||A&&x>12;
   plate(k,x,y+.789,z,2.897,1.073,.108,D?.509:west?.057:lightAsh?.317:.179,
     stoneTop?wash:lightAsh?0xffebd1:west?0x6b8278:cork,stoneTop?chips:west?plaster:wood);
   if(D||x>12){
    for(let s of [-1,1])lathe(k,x+s*.955,y,z,[[.28,0],[.212,.033],[.161,.398],[.25,.661],[.268,.681]],0xc69c7c,wood,18);
    const u=x-.957;
    k.disc(u,y+.806,z,.144,.034,brass,metal,16);
    k.disc(u,y+.971,z,.024,.33,bronze,metal,10);
    lathe(k,u,y+1.119,z,[[.215,0],[.204,.077],[.146,.144],[.024,.168]],ivory,light,20);
    fillet(k,u,y+1.121,z,.216,.017,brass,metal)
   }else if(east||west){
    for(let s of [-1,1])for(let j of [-1,1])k.pole([x+s*1.239,y,z+j*.416],[x+s*.956,y+.681,z+j*.337],.045,oakTone,wood,8);
    const u=x-1.077;
    k.disc(u,y+.805,z,.146,.032,frameColour,metal,12);
    if(east){
     lathe(k,u,y+.821,z,[[.113,0],[.137,.061],[.121,.191],[.049,.254],[.041,.328]],glaze,plaster,16);
     lathe(k,u,y+1.122,z,[[.192,0],[.147,.26],[0,.26]],ivory,light,16);
     for(let j of [0,1])fillet(k,u,y+1.122+.258*j,z,.194-.045*j,.013,brass,metal,16)
    }else{
     const mid=[u-.118,y+1.202,z],last=[u+.205,y+1.434,z];
     k.pole([u,y+.818,z],mid,.019,ink,metal,8);k.pole(mid,last,.019,brass,metal,8);
     k.disc(last[0],last[1]-.039,z,.114,.085,frameColour,metal,16);
     k.disc(last[0],last[1]-.086,z,.102,.013,ivory,light,16)
    }
   }else{
    for(let s of [-1,1])k.panel(x+1.136*s,y+.34,z,.102,.68,.923,brass,metal);
    k.disc(x-1,y+.814,z,.162,.05,bronze,metal,16);
    k.pipe([[x-1,y+.828,z],[x-1,y+1.27,z],[x-.75,y+1.414,z]],.027,brass,metal,7);
    k.disc(x-.75,y+1.392,z,.142,.113,ivory,light,18)
   }
   const item=A?(y===loft?'lens':x>12?'wood':y>2?'postcard':'shell'):D?'postcard':east?(y===2?'flowers':'lens'):(y===2?'glass':'wood');
   trim.prop(item,x+.962,y+.789,z-.042,item==='lens'?.43:.558,-.309);
   for(let s of [-1,1])k.panel(x+s*.163,y+.82,z,.327,.043,.463,ivory,cloth,0,[0,0,.061*s]);
   const marks=group('墨迹',home,x,y+.846,z,heading);
   const sheet=plane(marks,.165,.009,0,.302,.439,pageMat);sheet.rotation.y=.061;
   k.pole([x-.486,y+.802,z+.134],[x-.429,y+.802,z-.154],.013,brass,metal,10);
   k.pole([x-.486,y+.802,z+.134],[x-.491,y+.802,z+.168],.008,ink,metal,10);
   updates.push(()=>marks.visible=settings.read);marks.visible=false;
   const [u,v]=approach||[x,z+.918];
   trim.block(x,z,2.9,1.07,y,.798);toggle('read',u,y,v,'写一页旅行手记','翻到空白页',1.41)
  }
  // Both plates and the catalog food refer to a common table frame.
  function servePair(x,z,a,r,Y=2.834,offset=0){
   const plates=group('双人早餐',detail,x,Y,z,a);
   const item=A?'bun':east?'berry':D?'bread':'cake',s=A?.75:east?.69:D?.596:.62;
   for(const j of [-1,1])sampleAt(plates,item,j*offset,0,j*r,s,j>0?0:PI,pt(x,Y,z));
   plates.visible=false;updates.push(()=>plates.visible=settings.meal)
  }
  function china(k,x,y,z,side=1){
   k.disc(x,y+.009,z,.209,.017,accent,cloth,20);
   k.disc(x,y+.031,z,.169,.029,ivory,plaster,20);
   fillet(k,x,y+.046,z,.169,.006,brass,metal,16);
   k.panel(x+.274,y+.017,z,.104,.023,.243,east?0xd9b997:linen,cloth);
   for(let s of [-1,1])k.panel(x+.274+s*.013,y+.035,z,.009,.011,.211,west?0x566557:brass,metal);
   k.panel(x-.214,y+.022,z,.023,.013,.239,brass,metal);
   crock(k,x-.304,y,z-.188*side,.119,glaze,D)
  }
  function shellChair(x,z,ang,col){
   const R=turnRoom(x,z,ang),k=R.batch(room('曲木椅',x,2,z)),q=R.batch(fine(x,2,z));
   for(let s of [-1,1])for(let j of [-1,1])
    k.pole([x+s*.256,2.01,z+j*.232],[x+s*.188,2.414,z+j*.166],.024,frameColour,metal,7);
   k.disc(x,2.418,z,.327,.071,cork,wood,20);
   k.disc(x,2.497,z,.323,.099,col,cloth,20);
   fillet(q,x,2.488,z,.327,.011,linen,cloth,20);
   const p=(i,h,w=0)=>{
    const t=(i/14-.5)*2.731;
    return [x+(.331+w+(h-.45)*.083)*sin(t),2+h,z-(.311+w+(h-.45)*.16)*cos(t)]
   };
   for(let i=0;i<14;i++){
    const height=t=>.932-.135*pow(abs(t/7-1),2);
    const a=height(i),b=height(i+1);
    k.face(p(i,.648),p(i,a),p(i+1,b),p(i+1,.648),east?oakTone:col,east?wood:cloth);
    q.face(p(i,a),p(i,a,.026),p(i+1,b,.026),p(i+1,b),brass,metal);
    k.face(p(i,.648,.026),p(i,a,.026),p(i+1,b,.026),p(i+1,.648,.026),oakTone,wood)
   }
   for(let i of [1,13])k.pole(p(i,.379,.013),p(i,.756,.013),.022,brass,metal,7);
   R.block(x,z,.679,.735,2,.937,'seat')
  }
  function sunsetSupper(){
   // Long banquette and an elliptical table aligned with the western sun.
   const x=7.183,z=4.407,k=room('晚餐弧座',x,2,z);
   const p=(i,r,H)=>[x+r*sin(i*.114),2+H,z+.937-r*cos(i*.114)];
   for(let i=-7;i<7;i++){
    for(const [r,b,t,shade,mat] of [[2.328,.516,1.089,0xbb8667,cloth],[2.507,.08,1.091,cork,wood],[2.511,.589,.614,brass,metal],[1.593,.036,.395,bronze,metal],[1.553,.394,.544,clay,cloth]])
     k.face(p(i,r,b),p(i,r,t),p(i+1,r,t),p(i+1,r,b),shade,mat);
    for(const [h,a,b,col] of [[.539,1.552,2.344,0xf6d6bf],[1.09,2.325,2.514,ash]])
     k.face(p(i,a,h),p(i,b,h),p(i+1,b,h),p(i+1,a,h),col,h>.6?wood:cloth);
    if(!(i%3))k.pole(p(i,1.556,.545),p(i,2.332,.545),.008,ivory,cloth,5);
    if(i===-7||i===6){
     const j=i<0?i:i+1;
     for(const [a,b,l,h] of [[1.556,2.514,.065,.54],[2.328,2.51,.54,1.09]])
      k.face(p(j,a,l),p(j,b,l),p(j,b,h),p(j,a,h),clay,cloth)
    }
    const [u,,v]=p(i+.5,2.031,0);wall(u,v,.287,.967,2,1.091,'seat',-(i+.5)*.114/rad)
   }
   lathe(k,x,2,z,[[.471,0],[.474,.051],[.222,.15],[.208,.601],[.422,.703]],0x94715b,metal,22,1.58,1);
   lathe(k,x,2.69,z,[[0,0],[.721,0],[.784,.042],[.754,.094],[0,.094]],wash,chips,40,1.818,1);
   wall(x,z,2.498,1.435,2,.784);
   for(let j of [-1,1]){
    china(k,x+j*.573,2.784,z+j*.364,j);
    crock(k,x+1.14*j,2.785,z,.19,brass,true);
    shellChair(x+.808*j,z+.973,PI+j*.381,0xd6a490)
   }
   servePair(x,z,0,.364,2.834,.573);
   chandelier(x,2,z,H,.894)
  }
  function teaSupper(){
   const x=9.262,z=3.912,k=room('茶间 · 团聚桌',x,2,z);
   lathe(k,x,2,z,[[.533,0],[.566,.043],[.336,.129],[.246,.411],[.409,.692]],oakTone,wood,22);
   k.disc(x,2.72,z,.928,.105,ivory,chips,40);
   fillet(k,x,2.737,z,.93,.018,brass,metal);
   for(let i=0;i<4;i++){
    const t=PI*.5*i+.35,u=x+.57*sin(t),v=z+.57*cos(t);
    shellChair(x+sin(t)*1.305,z+cos(t)*1.305,t+PI,0x9fb8ab);
    china(turnRoom(u,v,t).batch(k),u,2.773,v)
   }
   for(let i=0;i<10;i++){
    const a=i*TAU/10;
    wall(x+.698*sin(a),z+.698*cos(a),.513,.39,2,.771,'structure',a/rad)
   }
   wall(x,z,1.209,1.209,2,.782);
   servePair(x,z,.35,.57,2.819);
   celadon(k,x,2.774,z,.477,glaze);fronds(k,x,3.071,z,.282,6);
   const Y=high-.986;
   for(const [r,h] of [[2.053,.209],[1.928,.077]]){
    fillet(k,x,Y,z,r,h,oakTone,wood,48);
    fillet(k,x,Y-h/2-.017,z,r,.033,ivory,light,48)
   }
   for(let i=0;i<4;i++){
    const a=i*PI/2+.274;
    k.pole([x+2*sin(a),Y,z+2*cos(a)],[x+2*sin(a),high-.463,z+2*cos(a)],.019,bronze,metal,7)
   }
   chandelier(x,2,z,H,.734)
  }
  function counterSupper(){
   // Compact dining near the cook; keep the sea window clear for tea.
   const x=8.367,z=-1.902,a=-.083,R=turnRoom(x,z,a);
   const k=R.batch(room('窗边备餐桌',x,2,z));
   plate(k,x,2.784,z,2.665,1.206,.081,.208,0xd0b990,wood);
   for(let j of [-1,1]){
    const u=x+j*.876;
    k.panel(u,2.336,z,.096,.677,.901,0x4c675d,metal);
    k.panel(u,2.023,z,.315,.048,1.016,brass,metal);
    china(k,x+j*.727,2.784,z+j*.357,j);
    for(let i of [-1,1]){
     const [X,,Z]=R.at(x+i*.73,2,z+j*.987);
     shellChair(X,Z,a+(j===1?PI:0),0x9caca2)
    }
   }
   R.block(x,z,2.65,1.202,2,.784);
   R.prop('tea',x+.009,2.787,z-.192,.758,.184);R.prop('glass',x+.036,2.786,z+.184,.37,-.249);
   servePair(x,z,a,.357,2.834,.727);chandelier(x,2,z,H,.786)
  }
  function dining(x,y,z,h){
   const R=turnRoom(x,z,PI/2);
   const k=R.batch(room('主宅长桌',x,y,z));
   placeSettings(x,y,z,R);
   shadow(x,y,z,3.881,5.799);
   plate(k,x,y+.784,z,3.662,1.384,.108,.616,east?cork:west?0x879286:ivory,east?wood:stone);
   for(let s of [-1,1]){
    k.disc(x+.979*s,y+.356,z,.299,.678,ash,wood,24);
    k.disc(x+.979*s,y+.049,z,.338,.062,brass,metal,24)
   }
   R.block(x,z,3.55,1.32,y,.78);
   for(let i of [-1,0,1])for(let j of [-1,1]){
    let u=x+i*1.147,v=z+1.034*j;
    k.disc(u,y+.437,v,.348,.128,D?clay:A?glaze:east?linen:0xbfcdb0,cloth,18);
    for(let s of [-1,1])for(let t of [-1,1])k.pole([u+.243*s,y,v+.22*t],[u+.183*s,y+.4,v+.182*t],.025,umber,wood,6);
    for(let l=0;l<9;l++){
     let p=(l-4)*.277;
     k.pole([u+.332*sin(p),y+.422,v+j*.314*cos(p)],[u+.377*sin(p),y+.89,v+j*.358*cos(p)],.017,ash,wood,5)
    }
    k.pipe([-1,-.5,0,.5,1].map(t=>[u+.38*sin(t*1.12),y+.884,v+j*.361*cos(t*1.12)]),.036,ash,wood,6);
    R.block(u,v,.68,.68,y,.91,'seat');
    k.disc(u,y+.801,z+j*.404,.212,.022,accent,cloth,20);
    k.disc(u,y+.82,z+j*.404,.168,.024,ivory,stone,20);
    k.panel(u+.216,y+.803,z+j*.41,.019,.013,.229,brass,metal)
   }
   jug(room('主宅长桌',x,y,z),x,y+.791,z,.928);chandelier(x,2,z,h,1.06);
   servePair(x,z,PI/2,.404);
  }
  // Cook's wall. All cups and bottles share the existing room batches.
  function crock(q,x,y,z,h,c,stem=false){
   if(stem){
    lathe(q,x,y,z,[[.049,0],[.055,.009],[.008,.018],[.008,.125],[.055,.151],[.067,.228],[.058,.266]],foam,pane,10);
    fillet(q,x,y+.264,z,.058,.005,c,metal,10)
   }else{
    const s=h/.144;
    lathe(q,x,y,z,[[.047,0],[.061,.006],[.078,.133],[.074,.144],[.066,.141],[.058,.041],[0,.025]].map(([r,t])=>[r*s,t*s]),c,plaster,10)
   }
  }
  function cooler(x,y,z){
   // Pocket leaves on two tracks. Both guides and handles remain inside
   // the cabinet envelope; no door ever sweeps through the galley.
   const q=room('嵌入式冷藏柜',x,y,z,51),caseC=west?0x637b70:D?0xaf856a:0xe0e6df;
   wall(x,z,.814,1.043,y,2.546);
   q.panel(x,y+1.272,z-.321,.802,2.541,.319,lead,metal);
   for(const side of [-1,1]){
    q.panel(x+side*.382,y+1.27,z+.134,.047,2.54,.66,caseC,metal);
    q.panel(x+side*.349,y+1.512,z+.271,.014,1.522,.041,ivory,light)
   }
   q.panel(x,y+.302,z+.124,.724,.604,.671,caseC,metal);
   q.panel(x,y+.495,z+.478,.551,.032,.029,bronze,metal);
   q.panel(x,y+2.485,z+.103,.741,.115,.697,caseC,metal);
   for(let j=0;j<5;j++){
    const Y=y+.649+j*.354;
    q.panel(x,Y-.022,z+.088,.727,.043,.56,0xc8d8d4,metal);
    q.panel(x,Y-.023,z+.378,.725,.034,.027,brass,metal);
    if(j===1||j===4){
     // Glass jars of preserved fruit and a tray of fresh citrus.
     for(let i=0;i<2;i++){
      const X=x+.081+i*.155;
      q.disc(X,Y+.091,z+.137,.072,.181,i?0x9b423a:0xe3a741,plaster,12);
      q.disc(X,Y+.192,z+.137,.073,.021,brass,metal,12);
      fillet(q,X,Y+.098,z+.137,.073,.064,linen,cloth,12)
     }
    }else if(j===0){
     plate(q,x+.166,Y+.049,z+.192,.329,.272,.047,.042,glaze,plaster);
     for(let i=0;i<4;i++)q.bulb(x+.104+.122*(i%2),Y+.107,z+.13+.104*Math.floor(i/2),.058,.061,.057,i===3?0x9dbb65:0xe5993b,plaster)
    }else for(let i=0;i<3;i++)pump(q,x+.065+i*.107,Y,z+.189,.211+.033*((j+i)%2),[glaze,ivory,clay,0x9f7148][(i+j)%4],ink,false);
    if(j===0||j===4)for(let i=0;i<2;i++)pump(q,x-.242+.144*i,Y,z+.182,.24,i?pale:0xd99142,brass,false);
    else sampleAt(detail,j===1?'water':j===2?(east?'berry':'milk'):D?'juice':'jam',x-.175,Y,z+.139,.737,0,pt(x,y+1.36,z))
   }
   const ice=group('冷藏移门',detail,x-.184,y,z+.48),door=model(ice,false);
   const mainTone=west?0x486758:0xc9cebf;
   q.panel(x+.182,y+1.514,z+.409,.349,1.796,.018,0x75a4a1,pane);
   for(let side of [-1,1]){
    q.panel(x+.182+side*.176,y+1.515,z+.409,.023,1.813,.029,frameColour,metal);
    door.panel(side*.171,1.515,0,.023,1.813,.039,frameColour,metal);
    door.panel(0,1.512+.89*side,0,.344,.037,.039,frameColour,metal)
   }
   door.panel(0,1.513,0,.326,1.761,.021,mainTone,metal);
   door.panel(0,1.482,.019,.294,1.491,.031,mainTone,plaster);
   door.panel(-.11,1.384,.051,.024,.516,.042,brass,metal);
   door.panel(0,2.313,.022,.114,.022,.011,ivory,light);door.end();
   visibility(ice,...pt(x,y+1.61,z).toArray(),39);
   settings.cold=false;
   updates.push(dt=>ice.position.x+=((settings.cold?x+.175:x-.184)-ice.position.x)*(1-Math.exp(-5.8*dt)));
   toggle('cold',x,y,z+1.237,'拉开冷藏柜','合上冷藏柜',1.278,()=>{
    const [u,v]=project(site,P.x,P.z);
    return v>z+.566&&v<z+2.342&&u>x-1.102&&u<x+.65
   })
  }
  function pantryShelf(k,q,x,y,z,skin){
   const X=x-1.854;
   if(A){
    // Glazed breakfast hutch. An open bay of tea tins sits between
    // paired cupboards, over a rail of personally used baking tools.
    for(let i=-1;i<=1;i++){
     const u=X+i*.721;
     for(let j=0;j<3;j++){
      const Y=y+1.961+j*.352;
      k.panel(u,Y-.022,z-.133,.721,.044,.494,oakTone,wood);
      if(i===0){
       for(let n=-1;n<=1;n++){
        const t=u+n*.204,h=.158+.035*((n+j+3)%3);
        q.disc(t,Y+h*.5,z-.093,.087,h,n?0xe1d4c1:glaze,plaster,10);
        q.disc(t,Y+h+.009,z-.093,.092,.018,oakTone,wood,10);
        q.panel(t,Y+.101,z-.004,.066,.047,.008,brass,metal)
       }
      }else{
       if(j===1)for(let n=0;n<4;n++)q.disc(u,Y+.019+n*.042,z-.123,.181,.036,ivory,plaster,16);
       else for(let n of [-1,0,1])crock(q,u+n*.182,Y,z-.119,.161,n?foam:glaze)
      }
     }
     if(i)k.panel(u,y+2.469,z+.133,.664,1.041,.017,0x91b6b1,pane)
    }
    for(let j=0;j<=3;j++)k.panel(X+(j-1.5)*.721,y+2.481,z-.112,.047,1.083,.509,0xb7aa91,wood);
    k.panel(X,y+3.04,z-.111,2.215,.071,.514,oakTone,wood)
   }else if(D){
    // A single low cellar shelf above the stemware, with horizontal
    // cradles rather than identical rows of bottles against the wall.
    k.panel(X,y+2.758,z-.137,2.221,.056,.501,oakTone,wood);
    k.panel(X,y+2.265,z-.137,2.221,.073,.501,oakTone,wood);
    k.panel(X,y+1.907,z-.149,2.221,.044,.469,0xc39b7b,metal);
    for(let side of [-1,1])k.panel(X+side*1.082,y+2.341,z-.142,.064,.889,.484,cork,wood);
    for(let i=-4;i<=4;i++){
     const u=X+.224*i;
     if(i!==1){
      const v=z-.076,h=y+2.404;
      q.pole([u,h,v-.243],[u,h,v+.065],.078,i%3?0x47644f:0x743d30,metal,12);
      q.pole([u,h,v+.064],[u,h,v+.176],.028,brass,metal,8)
     }
     for(let side of [-1,1])q.panel(u+.055*side,y+2.336,z-.128,.045,.072,.344,brass,metal);
     if(i!==-2)crock(q,u,y+1.929,z-.104,0,brass,true)
    }
   }else if(east){
    // A lightly planted breakfast shelf and crockery on the lower rail.
    for(let side of [-1,1])k.panel(X+side*.892,y+2.389,z-.25,.036,.867,.252,brass,metal);
    for(let j=0;j<2;j++){
     const Y=y+1.95+j*.423;
     k.panel(X,Y-.026,z-.135,2.214,.052,.489,oakTone,wood);
     for(let n=-2;n<=2;n++){
      const u=X+n*.416;
      if(j&&n%2!==0){
       lathe(q,u,Y,z-.132,[[.112,0],[.145,.229],[.159,.242],[0,.224]],pale,plaster,11);
       fronds(q,u,Y+.226,z-.131,.421,9,.149)
      }else if(!j&&n>=0)for(let r=0;r<3;r++)lathe(q,u,Y+.045*r,z-.114,[[.049,0],[.118,.051],[.147,.106],[.138,.111],[0,.024]],n===1?glaze:ivory,plaster,12);
      else crock(q,u,Y,z-.077,.182,n?ivory:glaze)
     }
    }
   }else{
    // Dark tea cabinet with a lit opening, divided ceramic cups and tins.
    for(let j=0;j<3;j++)k.panel(X+.73*(j-1),y+2.721,z-.142,.717,.748,.464,skin,plaster);
    k.panel(X,y+1.923,z-.121,2.181,.049,.48,oakTone,wood);
    k.panel(X,y+2.331,z+.116,2.136,.025,.029,ivory,light);
    for(let i=-4;i<=4;i++){
     const u=X+.232*i;
     if(i<0){
      const H=.227-.018*i;
      q.disc(u,y+1.948+H/2,z-.115,.091,H,0xadbca7,metal,12);
      q.disc(u,y+1.963+H,z-.115,.093,.028,brass,metal,12);
      fillet(q,u,y+2.093,z-.115,.093,.071,i===-2?0xd1ac75:glaze,cloth,12)
     }else crock(q,u,y+1.948,z-.1,.181,i%2?pale:ivory)
    }
   }
   if(A||west){
    const v=z-.342;
    q.pole([x+.27,y+1.765,v],[x+1.714,y+1.765,v],.016,brass,metal,8);
    for(let i of [.27,1.714])q.pole([x+i,y+1.765,z-.47],[x+i,y+1.765,v],.018,brass,metal,8);
    for(let j=0;j<5;j++){
     const u=x+.465+j*.232;
     q.pipe([[u,y+1.744,v-.022],[u,y+1.794,v-.01],[u,y+1.759,v+.037],[u,y+1.671,v+.047]],.008,brass,metal,5,7);
     q.pole([u,y+1.673,v+.047],[u,y+1.508,v+.047],.018,j%2?ash:brass,j%2?wood:metal,7);
     if(!j||j===3){
      q.pole([u,y+1.435,v+.033],[u,y+1.435,v+.064],.084,0xabb5ab,metal,14);
      q.pole([u,y+1.435,v+.064],[u,y+1.435,v+.069],.065,lead,metal,14)
     }else q.bulb(u,y+1.467,v+.047,.046,.074,.014,oakTone,wood);
    }
   }
  }
  function cookTap(k,q,x,y,z){
   const v=z-.348,steel=D?brass:west?0x485f58:0xc2cbc7;
   if(west){
    k.panel(x,y+1.213,v,.061,.378,.057,steel,metal);
    k.panel(x,y+1.389,v+.176,.061,.039,.403,steel,metal)
   }else if(D){
    k.disc(x,y+1.269,v,.032,.489,steel,metal,10);
    k.pole([x,y+1.509,v],[x,y+1.509,z],.023,brass,metal,12);
    k.disc(x,y+1.424,z,.025,.177,brass,metal,10);
    k.disc(x-.167,y+1.096,v,.029,.136,brass,metal,8);
    k.pole([x-.234,y+1.154,v],[x-.107,y+1.154,v],.012,brass,metal,8)
   }else k.pipe([[x,y+1.026,v],[x,y+1.366,v],[x,y+(east?1.623:1.481),v+.109],[x,y+(east?1.557:1.472),z-.099],[x,y+1.355,z]],.022,steel,metal,10,16);
   k.disc(x,y+1.339,z,.032,.067,steel,metal,12);
   k.disc(x,y+1.123,v,.048,.19,steel,metal,14);
   k.pole([x+.038,y+1.138,v],[x+.114,y+1.138,v],.026,steel,metal,8);
   k.disc(x+.111,y+1.191,v,.012,.108,steel,metal,9);
   pump(q,x-.602,y+1.029,v+.089,.249,glaze,bronze);
   const water=group('厨房 · 龙头出水',detail,x,y+.861,z),stream=model(water,false);
   stream.disc(0,.224,0,.012,.447,0xcef0f5,runner,9);
   for(let i=0;i<17;i++){
    const p=i*2.357,r=.016+.055*hash(i,24);
    stream.pole([.014*cos(p),.012,.014*sin(p)],[r*cos(p),.014+.019*hash(17,i),r*sin(p)],.003,foam,runner,4)
   }
   stream.end();water.visible=false;settings.rinse=false;
   updates.push((dt,time)=>{water.visible=settings.rinse;if(water.visible)water.rotation.y=time*2.65});
   toggle('rinse',x,y,z+1.282,'打开水槽龙头','关上水槽龙头',1.297,()=>{
    const [u,v]=project(site,P.x,P.z);return v>z+.548&&v<z+2.424&&abs(u-x)<1.135
   })
  }
  function breakfastBar(x,y,z,heading=0){
   const R=turnRoom(x,z,heading);
   const k=R.batch(room('备餐岛与早餐吧',x,y,z)),q=R.batch(fine(x,y,z)),H=y+.994;
   const size=A?4.97:D?4.726:east?4.08:4.503;
   const radius=A?.044:D?.531:east?.261:.097;
   const tone=A?0xf3eade:D?0xf5dfcd:east?0xffeacf:0x7f918a;
   plate(k,x,H,z,size,1.124,.081,radius,tone,east?boards:chips);
   R.block(x,z,size,1.124,y,1.001);
   const coord=(key,u,v,h=0,s=.91,a=.07)=>R.prop(key,x+u,H+h,z+v,s,a);
   const shelf=(u,w)=>{
    const U=x+u;
    k.panel(U,y+.098,z-.009,w,.138,.909,oakTone,wood);
    for(let side of [-1,1])k.panel(U+side*(w/2-.036),y+.491,z,.072,.867,.96,oakTone,wood);
    k.panel(U,y+.509,z,w-.129,.054,.889,oakTone,wood);
    for(let i=-1;i<=1;i++){
     const t=U+i*w*.283;
     if(i===0&&east)for(let j=0;j<3;j++)roll(q,t+j*.161-.161,y+.167,z+.076,.076,.419,j<1?linen:pale);
     else{
      const levels=[.169,.534];
      for(let j=0;j<2;j++){
       if(A&&j===1)continue;
       for(let n=0;n<3;n++)lathe(q,t,y+levels[j]+n*.054,z+.209,[[.069,0],[.161,.041],[.192,.083],[.188,.091],[0,.035]],j?0xc4d2c8:ivory,plaster,12)
      }
     }
    }
   };
   if(A){
    // Two stools are tucked under an unsupported overhang on the lounge
    // side. The end open to the entrance carries the baking collection.
    for(const s of [-1,1])k.panel(x+s*2.43,y+.456,z,.11,.912,1.096,tone,chips);
    k.panel(x,y+.452,z-.183,4.748,.893,.628,oakTone,wood);
    for(let i=-2;i<=2;i++){
     const u=x+i*.907;
     k.panel(u,y+.494,z+.151,.89,.784,.036,wash,plaster);
     q.panel(u,y+.786,z+.179,.219,.022,.022,frameColour,metal)
    }
    for(let side of [-1,1]){
     const u=x+.265+side*.653,v=z+.928;
     for(let s of [-1,1])for(let j of [-1,1])k.pole([u+s*.226,y,v+j*.217],[u+s*.169,y+.587,v+j*.15],.021,cork,wood,6);
     k.disc(u,y+.605,v,.292,.07,ash,wood,18);
     k.disc(u,y+.668,v,.281,.068,glaze,cloth,18);
     for(let s of [-1,1])k.pole([u+.212*s,y+.268,v-.2],[u+.212*s,y+.268,v+.201],.014,brass,metal,7);
     k.pole([u-.224,y+.228,v-.197],[u+.224,y+.228,v-.197],.015,brass,metal,7);
     R.block(u,v,.58,.582,y,.713,'seat')
    }
    plate(q,x-.554,H+.031,z-.053,1.505,.646,.031,.092,0xd7c2a2,wood);
    coord('bread',-.897,-.034,.032,.99,-.185);
    coord('berry',-.251,-.1,.032,1.051,.139);
    coord('milk',.996,.051,0,1.047);coord('coffee',.512,.224,0,.897);
    const u=x-1.803;
    for(let j=0;j<3;j++)q.disc(u,H+.011+.037*j,z,.187,.027,ivory,plaster,18);
    crock(q,u,H+.102,z,.146,glaze);
    for(let j=0;j<2;j++)q.panel(u+.269+.049*j,H+.008,z,.028,.013,.317,brass,metal);
    jug(fine(x,y,z),...R.at(x+1.902,H,z-.102),1.104)
   }else if(D){
    // A curved sunset counter on a copper toe. Stemware, carafe and a
    // citrus cutting board are grouped at one end, not repeated per bay.
    plate(k,x,y+.142,z,4.256,.873,.129,.426,brass,metal);
    plate(k,x,y+.913,z,4.372,.94,.778,.452,0x618786,plaster);
    for(let j=-13;j<=13;j++)q.panel(x+j*.124,y+.528,z+.482,.026,.738,.024,0xb58d6a,metal);
    rim(q,x,y+.837,z,4.415,.997,.475,.029,brass,metal);
    const u=x-.924;
    k.disc(u,H+.023,z,.434,.04,0xb0775d,wood,24);
    fillet(q,u,H+.049,z,.436,.041,brass,metal,24);
    for(let s of [-1,1])crock(q,u+s*.172,H+.043,z+.143,.242,brass,true);
    lathe(q,u,H+.043,z-.117,[[.072,0],[.127,.048],[.119,.14],[.048,.257],[.042,.385],[.054,.411]],0xe7ccac,pane,16);
    lathe(q,u,H+.057,z-.117,[[.072,0],[.122,.036],[.108,.126],[0,.116]],0xc46231,plaster,14);
    plate(q,x+.506,H+.026,z,.822,.457,.026,.111,oakTone,wood);
    for(let i=0;i<5;i++){
     const v=z-.115+i*.052;
     if(i<3){
      q.disc(x+.586+.084*i,H+.038+.019*i,v,.092,.026,0xffba49,plaster,14);
      q.disc(x+.586+.084*i,H+.051+.019*i,v,.077,.004,0xffe68a,plaster,14)
     }else q.bulb(x+.004+i*.09,H+.121+.058*(i-3),v,.089,.094,.084,i===3?0xe99132:0x92af68,plaster)
    }
    coord('juice',1.382,.092);coord('water',1.646,-.135);
    coord('oil',-1.821,-.099,0,.91)
   }else if(east){
    shelf(0,3.557);
    for(let i of [-1,1]){
     const u=x+i*1.407;
     lathe(k,u,H,z,[[.114,0],[.161,.184],[.174,.202],[0,.194]],i<0?wash:glaze,plaster,14);
     fronds(fine(x,y,z),...R.at(u,H+.191,z),i<0?.504:.603,12)
    }
    coord('berry',-.676,.05,0,1.15,-.11);
    coord('juice',.682,-.06,0,1.12);
    lathe(q,x,H,z,[[.107,0],[.118,.043],[.234,.117],[.245,.16],[.229,.155],[.084,.026]],glaze,plaster,18);
    for(let i=0;i<6;i++){
     const a=i*2.397,u=x+.124*sin(a),v=z+.121*cos(a);
     q.bulb(u,H+.132+.024*(i%3),v,.081,.092,.074,i%2?0xe7b145:0x87aa57,plaster,[i*.09,0,.26]);
     q.pole([u,H+.201,v],[u+.041,H+.256,v-.018],.006,0x597647,plaster,5)
    }
   }else{
    for(let s of [-1,1])k.panel(x+1.97*s,y+.463,z,.331,.906,.922,0x72847d,chips);
    k.panel(x,y+.516,z-.064,3.678,.816,.78,0x44534e,plaster);
    k.panel(x,y+.132,z+.344,3.609,.061,.294,0xac9f83,wood);
    for(let j=0;j<3;j++){
     const h=.158+j*.219;
     k.panel(x,y+h+.087,z+.347,3.601,.211,.04,0x7e977d,wood);
     k.panel(x,y+h+.115,z+.378,.173,.012,.023,brass,metal)
    }
    plate(k,x+.809,H+.103,z,2.359,1.164,.103,.129,oakTone,wood);
    teaService(q,x+.617,H-.288,z);
    coord('tea',-.942,-.139,0,1.131);coord('cake',-1.684,.031,0,.931,-.081);
    for(let j=0;j<3;j++)crock(q,x-.626+.197*j,H,z+.172,.109,j===1?glaze:ivory)
   }
   const ceil=high-.465;
   const strand=(u,bottom,v=z)=>k.pole([u,ceil,v],[u,bottom,v],.012,bronze,metal,6);
   if(A||west){
    const cy=y+(A?2.514:2.468);
    for(let s of [-1,1])strand(x+1.46*s,cy);
    k.panel(x,cy,z,3.943,.067,.081,west?ink:brass,metal);
    if(A)for(let j=-2;j<=2;j++){
      const u=x+j*.724,v=cy-.229-.092*cos(j*PI);
      k.disc(u,(cy+v)/2,z,.014,cy-v,brass,metal,8);
      lathe(k,u,v-.128,z,[[.093,0],[.134,.028],[.148,.138],[.111,.241],[.041,.263],[0,.263]],ivory,light,14);
      k.disc(u,v+.132,z,.047,.043,brass,metal,10)
    }else{
      k.panel(x,cy-.037,z,3.913,.011,.061,ivory,light);
      for(let j of [-1,1]){
       const Z=z+j*.184;
       for(let s of [-1,1])strand(x+s*1.215,cy+.168*j,Z);
       k.panel(x,cy+.168*j,Z,3.244,.049,.071,brass,metal);
       k.panel(x,cy+.168*j-.031,Z,3.176,.016,.054,ivory,light)
      }
    }
   }else for(let s of [-1,1]){
    const u=x+s*.918,cy=y+2.201+(D?s*.107:0);
    strand(u,cy+.202);
    if(D){
     lathe(k,u,cy,z,[[.357,0],[.317,.187],[.196,.301],[.061,.357],[.027,.461]],0xb17055,metal,22);
     k.disc(u,cy+.022,z,.348,.033,ivory,light,20)
    }else{
     k.disc(u,cy+.183,z,.134,.259,ivory,light,18);
     for(let j=0;j<18;j++){
      const a=j*TAU/18;
      const p=(t,v)=>[u+(.051+.298*sin(PI*t))*cos(a+v+.262*t),cy+t*.449,z+(.051+.298*sin(PI*t))*sin(a+v+.262*t)];
      for(let t=0;t<6;t++)q.face(p(t/6,0),p(t/6,.129),p((t+1)/6,.129),p((t+1)/6,0),oakTone,wood)
     }
     k.disc(u,cy+.458,z,.062,.041,brass,metal,10)
    }
   }
  }
  // Keep every worktop, pot foot, burner grate and valve registered
  // to the same finished level as the drain and both live controls.
  function hob(k,q,x,y,z){
   const u=x+(D?1.809:west?1.124:1.288),Y=y+1.071;
   const body=west?0x445455:D?0xb35f38:0x808b7c;
   if(A){
    k.disc(u,y+1.16,z,.236,.171,bronze,metal,18);
    k.disc(u,y+1.26,z,.249,.03,brass,metal,18);
    k.disc(u,y+1.302,z,.056,.059,ink,metal,12);
    for(let s of [-1,1])q.pole([u+s*.191,y+1.214,z],[u+s*.315,y+1.214,z],.023,brass,metal,8);
    return
   }
   if(D){
    // Copper extraction hood bell, over a low glazed casserole.
    const X=x+1.855;
    k.panel(X,y+2.902,z-.181,.589,.672,.473,body,metal);
    for(let i=0;i<4;i++){
     const p=(j,r,h)=>[X+([1,1,-1,-1][j%4])*r,y+h,z-.069+([1,-1,-1,1][j%4])*r*.54];
     k.face(p(i,.745,2.211),p(i+1,.745,2.211),p(i+1,.296,2.613),p(i,.296,2.613),0xc58258,metal)
    }
    q.panel(X,y+2.17,z+.266,1.502,.046,.047,brass,metal);
    lathe(k,u,Y,z,[[.187,0],[.264,.048],[.287,.116],[.273,.134],[.283,.164],[.19,.213],[.082,.302],[.081,.349],[0,.349]],body,plaster,22);
    for(let h of [.122,.166])fillet(q,u,Y+h,z,.283,.01,wash,plaster,22);
    for(let s of [-1,1])k.pole([u+s*.238,Y+.096,z],[u+s*.363,Y+.131,z],.027,bronze,metal,8)
   }else if(east){
    lathe(k,u,Y,z,[[.107,0],[.16,.026],[.248,.091],[.297,.167],[.291,.178],[.154,.042],[.051,.023],[0,.023]],0x546c69,metal,20);
    k.pole([u+.256,Y+.151,z],[u+.6,Y+.241,z+.147],.028,bronze,metal,9);
    k.pole([u+.464,Y+.201,z+.089],[u+.757,Y+.289,z+.196],.039,oakTone,wood,10);
    for(let i=0;i<8;i++){
     const a=TAU*i/8;
     q.bulb(u+.117*cos(a),Y+.086,z+.117*sin(a),.054,.046,.047,[0xe3ad4b,0x8ab960,0xb4573a][i%3],plaster)
    }
   }else{
    lathe(k,u,Y,z,[[.122,0],[.178,.05],[.189,.137],[.137,.236],[.09,.251],[.062,.279],[0,.278]],body,metal,23);
    fillet(q,u,Y+.154,z,.187,.017,brass,metal,18);
    k.disc(u,Y+.293,z,.035,.043,oakTone,wood,10);
    k.pipe([[u-.142,Y+.193,z],[u-.151,Y+.381,z],[u,Y+.478,z],[u+.15,Y+.381,z],[u+.151,Y+.191,z]],.017,oakTone,wood,8,17);
    k.pipe([[u+.171,Y+.091,z],[u+.271,Y+.136,z],[u+.328,Y+.22,z],[u+.369,Y+.237,z]],.026,body,metal,9,12)
   }
   const r=D?.272:east?.154:.134;
   fillet(q,u,Y-.01,z,r,.023,bronze,metal,18)
  }
  function lowerCabinet(k,q,x,y,z,skin){
   const pitch=A?.742:D?.948:east?1.108:1.313;
   const n=A?9:D?7:east?6:5;
   for(let i=0;i<n;i++){
    const u=x+pitch*(i-(n-1)*.5);
    if(A){
     k.panel(u,y+.498,z+.494,.729,.821,.031,oakTone,wood);
     k.panel(u,y+.833,z+.528,.361,.023,.037,bronze,metal)
    }else if(east){
     k.panel(u,y+.498,z+.494,pitch-.017,.821,.031,ivory,plaster);
     k.panel(u,y+.486,z+.52,pitch-.169,.616,.021,0xd9e3d5,plaster);
     k.disc(u,y+.828,z+.546,.029,.034,brass,metal,10);
     k.pole([u,y+.828,z+.517],[u,y+.828,z+.559],.032,brass,metal,8)
    }else if(D){
     k.panel(u,y+.506,z+.497,pitch-.016,.831,.04,0xc19879,wood);
     for(let j=-4;j<=4;j++)q.panel(u+.088*j,y+.46,z+.531,.039,.62,.029,oakTone,wood);
     k.panel(u,y+.813,z+.532,.665,.018,.043,brass,metal)
    }else{
     for(let j=0;j<3;j++){
      const v=y+.226+j*.275;
      k.panel(u,v,z+.499,pitch-.021,.262,.045,skin,plaster);
      q.panel(u,v+.108,z+.529,pitch-.146,.017,.044,brass,metal)
     }
    }
   }
  }
  function kitchen(x,y,z,sink){
   const k=room('开放餐厨',x,y,z);
   k.panel(x,y+.412,z,6.81,.738,.964,ash,wood);
   k.panel(x,y+.848,z+.441,6.81,.162,.078,oakTone,wood);
   wall(x,z,6.81,.989,y,1.01);
   const skin=A?0xd4ddd5:D?0xdbb9a4:east?0xf6f1de:0x71877f;
   // Cut a real basin into the worktop and fit its perforated strainer.
   for(const [a,b] of [[-3.443,sink-.485],[sink+.485,3.443]])
    k.panel(x+(a+b)/2,y+.979,z,b-a,.098,1.032,wash,chips);
   for(const s of [-1,1])k.panel(x+sink,y+.979,z+s*.393,.97,.098,.246,wash,chips);
   k.panel(x,y+1.481,z-.52,6.882,.911,.103,skin,plaster);
   const trim=room('厨具五金',x,y,z,54);
   trim.panel(x,y+1.12,z-.46,6.851,.033,.021,brass,metal);
   lowerCabinet(k,trim,x,y,z,skin);
   for(let i=-1;i<=4;i++){
    const u=x+i*.742;
    if((D||east)&&(i===2||i===3))continue;
    if(i>1&&i<4){
     k.panel(u,y+2.649,z-.133,.731,.864,.489,skin,plaster)
    }else k.panel(u,y+2.514,z-.133,.731,1.152,.489,i<1?skin:oakTone,i<1?plaster:wood);
    k.panel(u,y+1.914,z+.043,.731,.027,.044,ivory,light)
   }
   pantryShelf(k,trim,x,y,z,skin);
   trim.panel(x+1.855,y+2.168,z-.061,1.488,.092,.636,0xafb7b4,metal);
   for(let j=0;j<12;j++)trim.panel(x+1.855,y+2.119,z-.226+j*.032,1.267,.008,.012,ink,metal);
   trim.panel(x+1.855,y+2.115,z+.198,1.302,.015,.029,ivory,light);
   k.panel(x+(A||east?1.617:1.486),y+1.036,z,1.31,.025,.658,lead,metal);
   for(let i of [-1,1]){
    const X=A?x+1.617+i*.322:D?x+1.488+i*.321:west?x+1.484+i*.36:x+1.612+i*.323;
    k.hoop(X,y+1.056,z,.207,.014,brass,metal,'y',20)
   }
   hob(k,trim,x,y,z);
   if(east){
    const U=x+1.855;
    k.panel(U,y+2.379,z-.064,1.313,.329,.612,0xe3eddd,plaster);
    k.panel(U,y+2.933,z-.169,.511,.787,.439,0xdde7dc,plaster);
    for(let j=-7;j<=7;j++)trim.panel(U+.079*j,y+2.378,z+.252,.023,.23,.018,oakTone,wood)
   }
   const basin=x+sink;
   k.panel(basin,y+.825,z,.97,.028,.54,0x6f858b,metal);
   for(let s of [-1,1]){
    k.panel(basin+s*.478,y+.934,z,.014,.195,.54,0xb3bdb7,metal);
    k.panel(basin,y+.934,z+s*.264,.956,.195,.013,0xb3bdb7,metal);
   }
   if(east){
    plate(k,basin,y+1.032,z+.478,1.04,.243,.342,.068,ivory,plaster);
    rim(k,basin,y+.988,z+.479,1.042,.245,.061,.012,pale,cloth)
   }else if(D){
    rim(k,basin,y+1.019,z,.994,.561,.038,.032,brass,metal);
    for(let i=0;i<9;i++)trim.panel(basin+.614+i*.058,y+1.035,z,.019,.015,.337,0xba8567,metal)
   }
   trim.disc(basin,y+.844,z,.061,.011,ink,metal,14);
   trim.disc(basin,y+.851,z,.043,.008,0xc9d6d5,metal,14);
   for(let i=-2;i<=2;i++)trim.panel(basin+i*.012,y+.857,z,.005,.004,.049,lead,metal);
   cookTap(k,trim,basin,y,z);
   const X=x-2.782;
   if(east||west){
    sampleAt(detail,east?'flowers':'tea',X,y+1.028,z,.664,-.226,pt(X,y+1,z));
    crock(trim,X+.291,y+1.028,z+.189,.121,glaze)
   }else{
    plate(trim,X,y+1.063,z,.73,.553,.035,.044,oakTone,wood);
    for(let i of [-1,0,1])for(let j=0;j<3;j++)crock(trim,X+i*.205,y+1.064+j*.049,z-.087,.134,j===1?glaze:ivory);
    for(let j=0;j<2;j++)trim.panel(X,y+1.078+j*.017,z+.145,.478,.016,.126,j===1?pale:linen,cloth)
   }
   const prep=D||west?x-1.914:x+.017;
   k.panel(prep,y+1.07,z,.702,.077,.5,ash,wood,.035);
   sampleAt(detail,A?'loaf':D?'oil':east?'berry':'bread',prep,y+1.1085,z,.86,.051,pt(x,y+1,z));
   sampleAt(detail,A?'jam':D?'juice':east?'milk':'coffee',prep+.482,y+1.028,z,.92,-.18,pt(x,y+1,z));
   cooler(x+3.853,y,z);
   toggle('meal',x+1.44,y,z+1.262,A?'烤蓝莓卷早餐':D?'摆上辫子面包':east?'准备双莓果盘':'摆上双莓蛋糕','收拾早餐餐具',1.74)
  }
  // A local reflection model for the bath. Trace a perturbed reflection
  // against the clerestory and its timber fins, then refract into the stone
  // bowl. Small concentric ripples relax once the tap is closed.
  const bathHeight={value:0},pouring={value:0};
  const springMat=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,
   uniforms:{time10:waveTime,sky10:nightMix,depth10:bathHeight,pour10:pouring,
      stone10:{value:islandTextures.stone},sun10:solar9,lit10:lights},
   vertexShader:`
    attribute float shore10; varying float margin10;
    varying vec3 world10;
    varying vec2 xy10;
    varying mat3 frame10;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      xy10=position.xz; margin10=shore10;
      world10=p.xyz; frame10=mat3(modelMatrix);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
   fragmentShader:`
    varying vec3 world10;
    varying vec2 xy10;
    varying mat3 frame10;
    varying float margin10;uniform vec2 impact10;
    uniform sampler2D stone10;
    uniform float time10,sky10,depth10,pour10,lit10;
    uniform vec3 sun10;
    void main(){
     vec2 p=xy10;
     vec2 q=p-impact10;
     float t=time10;
     float l=length(q);
     vec2 wave=.008*vec2(sin(p.x*17.+p.y*6.+t*2.3)+sin(p.y*12.+t*1.791),
                         cos(13.*p.y-p.x*7.+t*1.76)+cos(8.*p.x+3.*p.y-t*.96));
     wave+=.0043*vec2(sin(48.*p.y+t*2.13)+cos(54.*p.x+p.y*29.-t*.94),sin(37.*p.x+26.*p.y+t*1.43));
     wave+=q/(l+.031)*cos(l*48.-t*10.2)*exp(-1.75*l)*(.011+pour10*.072);
     vec3 n=normalize(vec3(wave.x,1.,wave.y));
     vec3 eye=normalize((cameraPosition-world10)*frame10);
     vec3 r=reflect(-eye,n);
     vec2 hit=p+2.77*r.xz/max(.065,r.y);
     vec2 floorUV=p+refract(-eye,n,.752).xz*depth10*.58;
     float edges=margin10*.616;
     float depth=depth10*smoothstep(.0,.241,.616-edges);
     vec3 s=texture2D(stone10,floorUV*.38).rgb;
     float caustic=sin(21.*floorUV.y+t+3.*sin(8.*floorUV.x-t*.359))+sin(17.*floorUV.x+t*.511+sin(9.*p.y+t));
     vec3 bowl=vec3(.48,.52,.483)*(.732+s.g*1.21)+.112*pow(abs(caustic)*.5,7.);
     vec3 color=mix(bowl,vec3(.063,.277,.259),depth*.79);
     float room=smoothstep(.1,.81,abs(hit.y)*.58+.196);
     float mullion=smoothstep(.019,.163,abs(fract(hit.x*.47)-.5));
     float beam=smoothstep(.008,.142,abs(fract(hit.y*.254)-.5));
     vec3 reflection=mix(vec3(.163,.111,.071),vec3(.692,.89,.956),room*beam*mullion);
     float fresnel=.094+.604*pow(1.-abs(dot(eye,n)),2.);
     float sparkle=pow(max(0.,dot(r,sun10*frame10)),47.);
     vec3 base=mix(color,reflection,fresnel)+sparkle*.82;
     base*=1.-.38*smoothstep(.497,.612,edges);
     base+=vec3(.236,.244,.231)*smoothstep(.589,.618,edges);
     base*=mix(vec3(.73,.798,.793),vec3(.118,.172,.219)+lit10*vec3(.371,.236,.105),sky10);
     base+=vec3(1.,.87,.62)*.109*lit10*pow(abs(sin(hit.y*2.47)),48.)*smoothstep(-.68,.82,cos(hit.x*.53));
     base+=pour10*vec3(.58,.69,.74)*exp(-l*9.14)*(.78+.22*sin(27.*l+t*4.));
     gl_FragColor=vec4(base,.19+.646*depth10);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  springMat.name='浴池 · 折射、天光与水纹';


  const silver=R8.phong('浴室 · 雾银镜面',0xffffff,91,0x737876,{vertexColors:true});
  silver.customProgramCacheKey=()=>'villa10/silver';
  silver.onBeforeCompile=sh=>{
   commonSky(sh);
   sh.fragmentShader=skyCode+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 vRef10=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    vec3 reflected10=pow(max(vec3(.0),skyPaint(vec3(vRef10.x,abs(vRef10.y),vRef10.z),.0)),vec3(2.2));
    float slit10=smoothstep(.15,.25,abs(fract(dot(vRef10,vec3(5.9,.0,4.1)))-.5));
    reflected10=mix(vec3(.17,.139,.113),reflected10,slit10*.47+.31);
    outgoingLight=mix(outgoingLight,reflected10,.37);
    #include <opaque_fragment>`)
  };
  // Rolled towelling. The ecru selvedge and the spiral end grain share
  // the same radius, so they stay in register at either viewing angle.
  function roll(k,x,y,z,r,d,tint,dir=1){
   const q=(h,a,R)=>[x+R*cos(a),y+r+R*sin(a),z+dir*h];
   k.pole(q(-d/2,0,0),q(d/2,0,0),r,tint,cloth,12);
   for(let v of [.36,.413])k.pole(q(d*v,0,0),q(d*v+.008,0,0),r+.0018,v>.4?brass:ivory,cloth,12);
   const p=(i,t)=>q(d/2+.001,i*.538,r*(.095+.036*i)+t);
   for(let i=0;i<23;i++)k.face(p(i,0),p(i+1,0),p(i+1,.004),p(i,.004),i%2?cork:pale,cloth)
  }
  function pump(k,x,y,z,h,tint,cap=bronze,up=true){
   const r=h*.223;
   lathe(k,x,y,z,[[r*.811,0],[r,.036*h],[r,.663*h],[r*.898,h*.728],[r*.444,h*.795],[r*.4,h*.848]],tint,plaster,10);
   fillet(k,x,y+h*.437,z,r+.001,h*.254,ivory,cloth,10);
   k.disc(x,y+h*.889,z,r*.48,h*.146,cap,metal,10);
   if(up)k.panel(x+r*.39,y+h*.987,z,r*1.56,h*.054,r*.361,cap,metal)
  }
  // A dry ledge or serving board can carry either a small notebook or
  // the soap dish. Each contact is measured from the finished top.
  function notes(k,x,y,z,s,shade){
   plate(k,x,y+.018*s,z,.312*s,.227*s,.018*s,.016*s,shade,cloth);
   k.panel(x,y+.033*s,z,.301*s,.025*s,.206*s,linen,plaster);
   plate(k,x,y+.052*s,z,.314*s,.227*s,.007*s,.021*s,shade,cloth);
   k.panel(x-.148*s,y+.027*s,z,.016*s,.041*s,.216*s,shade,cloth);
   k.panel(x+.105*s,y+.056*s,z,.008*s,.003*s,.229*s,brass,metal);
   k.panel(x+.033*s,y+.032*s,z+.129*s,.012*s,.002*s,.063*s,accent,cloth)
  }
  // Build the shell and matching wet boundary from the same contour.
  // local x follows the long axis. All fittings stay inside the old bay.
  function bath(x,y,z){
   const k=room('浴室 · 浸浴盆与盥洗台',x,y,z),q=fine(x,y,z);
   const patio=A&&y===2,fern=A&&x<0&&!patio,main=A&&x>0;
   const W=west?.864:D?1.328:east?1.198:fern?1.209:1.35;
   const L=west?.761:east?.704:main?.753:.714;
   const lip=west?.798:D?.702:east?.667:patio?.691:fern?.725:.677;
   const n=west?48:40;
   const c=main?0xeff4f0:D?0xaa6652:west?0xe0b888:east?0xc8e2de:patio?0xeddfcd:0xb8b4a0;
   const hardware=main||east?0xcfd6d1:D?0xd7a76d:west?0x596960:brass;
   const rimWidth=west?.067:east?.097:main?.058:.076;
   const planPower=west?1:D?.946:east?.338:main?.794:patio?.567:.405;
   const signed=a=>Math.sign(a)*pow(abs(a),planPower);
   function profile(i,pad=0){
    const a=i*TAU/n,X=signed(cos(a)),Z=signed(sin(a));
    return [(W-pad)*X,(L-pad)*Z*(D?1-.137*X:1)]
   }
   const reach=(i,pad,h,rise=0)=>{
    const [u,v]=profile(i,pad);
    const roll=D?.186*pow(max(0,-u/W),3):main?.055*pow(abs(u/W),3):0;
    return [x+u,y+h+roll*rise,z+v]
   };
   const join=(a,b,col,mat,mesh=k)=>{
    for(let i=0;i<n;i++)mesh.face(reach(i,...a),reach(i,...b),reach(i+1,...b),reach(i+1,...a),col,mat)
   };
   const heel=east||west?.006:rimWidth-.011;
   join([heel+.025,0],[heel+.025,.065],hardware,metal);
   join([heel,.058],[heel-.012,.097],c,west?wood:plaster);
   join([heel-.012,.097],[.022,lip-.146,.73],c,west?wood:fern?chips:plaster);
   join([.022,lip-.146,.73],[0,lip-.048,1],c,west?wood:plaster);
   join([0,lip-.048,1],[.004,lip-.017,1],west?ash:D?hardware:c,west?wood:D?metal:plaster);
   join([.004,lip-.017,1],[.021,lip,1],west?oakTone:ivory,west?wood:plaster);
   join([.021,lip,1],[rimWidth-.013,lip,1],west?oakTone:ivory,west?wood:plaster);
   join([rimWidth-.013,lip,1],[rimWidth,lip-.018,1],west?oakTone:ivory,west?wood:plaster);
   join([rimWidth,lip-.018,1],[rimWidth,.132],west?0xd0b699:0xf7f9f6,west?boards:plaster);
   join([rimWidth,.132],[rimWidth+.071,.097],west?0xd0b699:ivory,west?boards:plaster);
   for(let i=0;i<n;i++){
    const a=reach(i,rimWidth+.071,.097),b=reach(i+1,rimWidth+.071,.097);
    k.face([x,y+.097,z],b,a,[x,y+.097,z],west?0xe6caa5:0xeaf0ed,west?boards:plaster)
   }
   if(west){
    for(let i=0;i<n;i++){
     const p=(j,h)=>reach(j,-.007,h);
     q.face(p(i+.05,.048),p(i+.05,.748),p(i+.95,.748),p(i+.95,.048),i%3?oakTone:cork,wood)
    }
    for(let h of [.165,.619])join([-.015,h],[-.015,h+.029],0x666a61,metal)
   }
   if(east||fern){
    // One continuous slatted apron and clear end caps at the dry side.
    for(let i=-11;i<=11;i++){
      const u=i*.09,v=L+.009;
      q.panel(x+u,y+lip*.43,z+v,.082,lip*.814,.042,fern?oakTone:0x9abcb8,fern?wood:plaster)
    }
    q.panel(x,y+lip*.851,z+L,2.058,.018,.079,brass,metal)
   }
   const drain=x+W*.407;
   k.disc(drain,y+.105,z,.072,.014,ink,metal,18);
   k.disc(drain,y+.115,z,.061,.011,hardware,metal,18);
   for(let i=0;i<7;i++)q.disc(drain+.049*cos(i*TAU/7),y+.121,z+.049*sin(i*TAU/7),.006,.002,ink,metal,6);
   const tx=x+(main?.129:D?-.261:east?.242:west?0:-.139),tz=z-(D?.521:west?.34:.377);
   const source=y+(D?1.09:east?.959:west?1.019:1.118);
   const post=z-L-.104;
   const steel=(a,b,r=.021,n=10)=>q.pole(a,b,r,hardware,metal,n);
   if(D||fern){
    const w=D?.352:.235;
    k.panel(tx,source+.049,z-1.373,w+.128,.206,.094,hardware,metal);
    k.panel(tx,source+.036,(tz+z-1.33)/2,w,.053,tz-z+1.33,hardware,metal);
    for(let sign of [-1,1])k.panel(tx+sign*(w*.5-.009),source+.089,(tz+z-1.33)/2,.019,.064,tz-z+1.33,hardware,metal);
    q.panel(tx,source+.005,tz,w-.042,.008,.031,ink,metal)
   }else if(west){
    k.panel(tx,y+.541,post,.122,1.082,.104,hardware,metal);
    k.panel(tx,source+.031,(post+tz)/2,.122,.064,tz-post+.092,hardware,metal);
    k.panel(tx,source+.002,tz,.079,.012,.053,lead,metal);
    k.panel(tx+.107,y+.976,post,.109,.026,.067,brass,metal)
   }else{
    k.disc(tx,y+.027,post,.095,.054,hardware,metal,18);
    k.disc(tx,y+.527,post,.044,.951,hardware,metal,14);
    k.pipe([[tx,y+.913,post],[tx,source+.101,post],[tx,source+.161,post+.09],[tx,source+.173,tz-.119],[tx,source+.105,tz],[tx,source,tz]],.033,hardware,metal,10,19);
    k.disc(tx,source+.022,tz,.045,.049,hardware,metal,12);
    steel([tx,y+.873,post],[tx+.148,y+.873,post],.039);
    steel([tx+.132,y+.873,post],[tx+.132,y+.997,post],.014);
    if(main){
     const u=tx-.151;
     q.pipe([[tx,y+.741,post],[tx-.075,y+.323,post-.179],[u-.102,y+.33,post-.12],[u,y+1.027,post]],.012,hardware,metal,6,18);
     steel([tx,y+.939,post],[u,y+.939,post],.019);
     steel([u,y+.83,post],[u,y+1.145,post],.026);
     steel([u,y+1.142,post],[u,y+1.142,post+.038],.068,16)
    }
   }
   if(D||fern||east)for(let side of [-1,1]){
    const u=tx+.461+side*.102;
    steel([u,source+.057,z-1.415],[u,source+.057,z-1.312],.055,16);
    steel([u,source+.057,z-1.299],[u+.036,source+.118,z-1.299],.009)
   }
   // Do not approximate the steam bath with the longer stone bath collider.
   wall(x,z,2*W,2*L,y,lip);
   wall(tx,post,.183,.158,y,source-y+.111);
   const fill=group('浴池水面',home,x,y+.136,z),g=model(fill,false);
   const waterMat=springMat.clone();
   waterMat.uniforms={...springMat.uniforms,impact10:{value:new T.Vector2(tx-x,tz-z)}};
   waterMat.name=springMat.name;
   for(let i=0;i<n;i++){
    const [u,v]=profile(i,rimWidth+.0008),[p,b]=profile(i+1,rimWidth+.0008);
    g.face([0,0,0],[p,0,b],[u,0,v],[0,0,0],ivory,waterMat)
   }
   g.end();
   const geo=fill.children[0].geometry,points=geo.getAttribute('position');
   const shore=new Float32Array(points.count);
   for(let i=0;i<points.count;i++)shore[i]=hypot(points.getX(i),points.getZ(i))>.016?1:0;
   geo.setAttribute('shore10',new T.BufferAttribute(shore,1));
   const jet=group('浴缸出水',home,tx,source,tz),j=model(jet,false);
   if(D||fern){
    const wid=D?.151:.096;
    for(let l=-4;l<4;l++){
     const p=(i,d)=>[i*wid*(.25-.057*d),-d,.021*d+.006*sin(i*3.311+d)];
     j.face(p(l,0),p(l,1),p(l+1,1),p(l+1,0),l%2?0xdafafd:0xa5e2f2,runner)
    }
   }else j.disc(0,-.5,0,.018,1,0xd1ffff,runner,10);
   jet.visible=fill.visible=false;j.end();
   let p=0;
   updates.push(dt=>{
    p=clamp(p+(settings.tub?1:-1)*dt*.39,0,1);
    fill.visible=p>.005;fill.position.y=y+.136+(lip-.228)*p;
    jet.visible=settings.tub&&p<1;jet.scale.y=source-fill.position.y+.006;
    bathHeight.value=p;pouring.value=jet.visible?1:0
   });
   // The wet-side trigger ends at the screen; the robe and bath should
   // never compete across the shared dry dressing passage.
   toggle('tub',x,y,z+1.229,'给浴缸放水','排空浴缸',1.62,()=>{
     const [u,v]=project(site,P.x,P.z);
     return abs(u-x)<1.593&&v<z+1.761&&v>z+.51
   });
   const w=x+2.173,v=z-.663,finish=west?0x50655f:D?0xcc9572:east?0xb3d3ca:0xf0e6cf;
   // The mirror follows the basin, which sits under a shelf on the back
   // wall. The dry side in front of it stays clear of the bath controls.
   const shelfW=west?1.291:1.117;
   if(D||west){
    for(let side of [-1,1]){
     const u=w+side*.444;
     k.panel(u,y+.43,v,.071,.816,.626,finish,wood);
     k.panel(u,y+.267,v,.089,.044,.694,brass,metal)
    }
    plate(k,w,y+.316,v,1.101,.679,.053,.082,oakTone,wood);
    for(let i=-1;i<=1;i++)roll(q,w+i*.251,y+.316,v,.112,.337,i?linen:pale)
   }else{
    plate(k,w,y+.798,v,1.063,.684,.567,.102,main?oakTone:finish,main?wood:plaster);
    for(let j=0;j<2;j++)q.panel(w,y+.36+j*.257,v+.352,.787,.018,.04,hardware,metal)
   }
   plate(k,w,y+.848,v,shelfW,.803,.081,east?.18:D?.239:.079,west?0x93a79c:wash,chips);
   if(main||west||fern){
    plate(k,w,y+.868,v,.591,.389,.019,.088,0xb0c0bf,plaster);
    for(let side of [-1,1]){
     k.panel(w+side*.298,y+.931,v,.032,.131,.424,ivory,plaster);
     k.panel(w,y+.931,v+side*.194,.577,.131,.033,ivory,plaster)
    }
   }else lathe(k,w,y+.848,v,[[.139,0],[.239,.046],[.274,.146],[.263,.161],[.252,.153],[.216,.061],[.101,.023],[0,.019]],east?0xcce1df:ivory,plaster,22,1,.796);
   q.disc(w,y+.876,v,.031,.009,hardware,metal,10);
   const back=z-1.413;
   k.pipe([[w,y+1.246,back],[w,y+1.246,v-.119],[w,y+1.177,v-.103]],.023,hardware,metal,9,10);
   steel([w+.181,y+1.249,back],[w+.181,y+1.249,back+.086],.042);
   sampleAt(detail,'soap',w-.428,y+.85,v+.141,.436,-.022,pt(w,y+1,v));
   pump(q,w+.412,y+.848,v-.138,.227,glaze,hardware);
   wall(w,v,shelfW,.803,y,1.197);
   // A narrow tray over the water holds different objects at each home.
   // The west court leaves its circular soaking bath completely open.
   if(!west){
    const X=x+(east?.821:fern?-.684:.717),H=y+lip+(main?.013:.009),a=east?.145:.168;
    const d=D?1.454:2*L+.056;
    for(let j=-2;j<=2;j++)q.panel(X+a*.412*j,H+.017,z,a*.371,.034,d,east?oakTone:cork,wood);
    for(let side of [-1,1]){
     q.panel(X,H-.005,z+side*(d*.5-.052),a*2,.019,.081,bronze,metal);
     q.panel(X,H+.048,z+side*d*.353,a*2,.026,.027,brass,metal)
    }
    if(main||patio)notes(q,X,H+.035,z+.218,.799,glaze);
    else roll(q,X,H+.035,z+.229,.099,.298,ivory);
    pump(q,X-.064,H+.035,z-.29,.213,D?0x985c3f:lead,hardware);
    pump(q,X+.061,H+.035,z-.169,.14,pale,hardware,false)
   }else{
    for(let j=0;j<2;j++){
     const u=x+1.236+j*.114;
     plate(k,u,y+.471-.225*j,z+.101+j*.434,.653,.423,.461-.225*j,.056,0x85968e,chips);
     for(let i=-2;i<=2;i++)k.panel(u,y+.485-.225*j,z+.101+j*.434+i*.076,.628,.026,.064,oakTone,wood)
    }
    wall(x+1.291,z+.319,.762,.874,y,.506);
    pump(q,x+1.175,y+.498,z+.128,.239,0x435955);
    pump(q,x+1.324,y+.498,z+.104,.197,ivory)
   }
   const SX=x-(west?1.517:2.094),SZ=z-.196;
   if(east||main||patio){
    for(let side of [-1,1])for(let leg of [-1,1])
     q.pole([SX+side*.258,y,SZ+leg*.223],[SX+side*.177,y+.441,SZ+leg*.164],.024,oakTone,wood,7);
    for(let j=-3;j<=3;j++)q.panel(SX+j*.087,y+.455+.009*j*j*.26,SZ,.078,.044,.514,oakTone,wood);
    for(let j of [-1,1])roll(q,SX+j*.124,y+.485,SZ,.116,.373,j<0?ivory:glaze);
    roll(q,SX,y+.679,SZ,.113,.357,linen)
   }else{
    lathe(q,SX,y,SZ,[[.255,0],[.229,.062],[.154,.251],[.284,.412],[.296,.457],[0,.459]],D?0x97564a:oakTone,D?plaster:wood,16);
    roll(q,SX,y+.46,SZ,.153,.402,west?glaze:pale)
   }
   wall(SX,SZ,.612,.554,y,.854);
   // Thin mirror edge and a metal return. Round top over the sunset
   // dressing table, capsule in the east, split leaves in the west.
   const mirror=(cx,cy,W,H,R,kind)=>{
    let path;
    if(kind==='arch'){
     path=[[-W*.5,-H*.5],[W*.5,-H*.5]];
     for(let j=0;j<=24;j++)path.push([W*.5*cos(j*PI/24),H*.5-W*.5+W*.5*sin(j*PI/24)])
    }else if(kind==='oval')path=Array.from({length:36},(_,j)=>[W*.5*cos(TAU*j/36),H*.5*sin(TAU*j/36)]);
    else path=outline(0,0,W,H,R,4);
    const v=back+.089,P=(j,s=1,d=0)=>[cx+path[j][0]*s,cy+path[j][1]*s,v+d];
    for(let i=0;i<path.length;i++){
     const j=(i+1)%path.length;
     k.face([cx,cy,v],P(i),P(j),[cx,cy,v],0xb6cec7,silver);
     k.face(P(i),P(i,1.034),P(j,1.034),P(j),east?ivory:hardware,east?light:metal);
     k.face(P(i,1.034),P(i,1.034,-.089),P(j,1.034,-.089),P(j,1.034),bronze,metal)
    }
   };
   if(west){
    for(let j=-1;j<=1;j++)mirror(w-.211+j*.489,y+2.057,.453,1.311,.041);
    k.panel(w-.211,y+2.777,back+.073,1.453,.043,.102,ivory,light)
   }else if(D){
    mirror(w-.194,y+2.068,1.082,1.331,.19,'arch');
    for(let s of [-1,1]){
     const u=w-.194+s*.685;
     steel([u,y+2.02,back],[u,y+2.02,back+.161],.029);
     k.disc(u,y+2.025,back+.17,.069,.431,ivory,light,14)
    }
   }else if(east)mirror(w-.127,y+2.051,1.035,1.287,.503,'oval');
   else{
    mirror(w-.252,y+2.001,1.419,1.077,main?.144:.381);
    for(let s of [-1,1])k.panel(w-.252+s*.77,y+2.001,back+.062,.029,.988,.081,ivory,light)
   }
   const u=x-.644;
   if(west){
    for(let side of [-1,1])q.pole([u+side*.478,y,back+.306],[u+side*.478,y+2.469,back+.084],.036,oakTone,wood,8);
    for(let i=0;i<6;i++)q.pole([u-.474,y+.574+i*.352,back+.252-i*.032],[u+.474,y+.574+i*.352,back+.252-i*.032],.026,oakTone,wood,8);
    for(let j=0;j<2;j++){
     const U=u+(j?-.215:.205),Y=y+2.359-.354*j;
     q.panel(U,Y-.382,back+.149+.031*j,.369,.806,.056,j?0xa8b8aa:ivory,cloth);
     q.panel(U,Y-.72,back+.18+.031*j,.371,.031,.011,glaze,cloth)
    }
   }else if(east){
    for(let s of [-1,1]){
     const X=u+s*.442;
     q.pole([X,y+2.194,back+.221],[X,y+3.113,back+.221],.009,bronze,metal,6);
     q.pole([X,y+2.194,back+.221],[X+.148*s,y+3.113,back+.348],.009,bronze,metal,6);
     lathe(q,X,y+2.059,back+.227,[[.081,0],[.149,.116],[.172,.243],[.152,.254],[0,.229]],s>0?glaze:ivory,plaster,12);
     fronds(q,X,y+2.263,back+.224,.663,11,.495)
    }
    k.panel(u,y+1.571,back+.14,2.193,.059,.277,oakTone,wood);
    for(let j=0;j<3;j++)roll(q,u-.819+.206*j,y+1.603,back+.129,.096,.238,j===1?glaze:ivory)
   }else{
    const X=u-(D?.137:.001),H=y+(main?1.594:1.711),d=D?.326:.274;
    k.panel(X,H+.462,back+.021,2.667,.917,.036,D?0xb78067:fern?0x92a29c:0x80999e,plaster);
    for(let j=0;j<=9;j++)q.panel(X-1.309+j*.291,H+.46,back+.044,.008,.875,.012,brass,metal);
    for(let j of [0,1]){
     k.panel(X,H+.915*j,back+d/2,2.706,.063,d,wash,chips);
     q.panel(X,H+.915*j-.039,back+d-.044,2.601,.021,.026,ivory,light)
    }
    for(let s of [-1,1])k.panel(X+1.336*s,H+.461,back+d/2,.046,.911,d,wash,chips);
    for(let j=0;j<3;j++)pump(q,X-.773+j*.176,H+.032,back+.151,[.25,.188,.233][j],j===1?ivory:glaze,hardware);
    for(let j of [0,1])roll(q,X+.423+j*.263,H+.032,back+.199,.127,.279,ivory);
    roll(q,X+.551,H+.244,back+.184,.125,.269,pale);
    if(D||fern)celadon(q,X,H+.032,back+.177,.476,ivory)
   }
  }
  function elevator(){
   const x=-3.81,z=-5.335,{heights}=homes[id],titles=A?['起居厅','寝居层','观景台','空中花园']:['起居厅','寝居层','屋顶花园'];
   for(let i=0;i<heights.length;i++){
    const y=heights[i],h=(heights[i+1]??(y+3.38))-y-.465;
    // 2.52 m split leaves, .936 m clear half-width and sill plane match
    // Lift10. Its portal owns all moving geometry during an actual ride.
    const satin=0xb9a895;
    m.panel(x,y+h/2,z-.048,2.662,h,2.044,ivory,plaster);
    wall(x,z+.025,2.662,2.19,y,h);
    b.panel(x,y+1.268,z+1.004,1.879,2.536,.06,ink,metal);
    b.panel(x,y+(h+2.536)*.5,z+1.045,2.662,h-2.536,.142,linen,plaster);
    b.panel(x,y+2.556,z+1.125,1.886,.033,.023,bronze,metal);
    b.panel(x,y+2.555,z+1.139,1.795,.011,.009,ivory,light);
    for(let s of [-1,1]){
     const u=x+s*1.134;
     b.panel(u,y+1.268,z+1.052,.394,2.536,.156,0xc8b09a,wood);
     b.panel(x+s*.962,y+1.268,z+1.14,.047,2.536,.027,0x806f5e,metal);
     b.panel(x+s*.469,y+1.264,z+1.074,.924,2.508,.079,satin,metal);
     for(let off of [.067,.847,.877])f.panel(x+s*off,y+1.266,z+1.116,off===.847?.009:.016,2.502,.005,off===.877?bronze:0xead6b0,metal);
     for(let j=0;j<3;j++){
      const p=(v,t)=>[x+s*(.084+.739*v),y+1.278+.023*j+.062*sin(TAU*v)+t,z+1.116];
      for(let t=0;t<10;t++)f.face(p(t/10,0),p((t+1)/10,0),p((t+1)/10,.006),p(t/10,.006),0x967953,metal)
     }
    }
    b.panel(x,y+.008,z+1.168,1.89,.016,.25,brass,metal);
    for(let z0 of [1.164,1.218])f.panel(x,y+.017,z+z0,1.879,.003,.014,ink,metal);
    // Button face clears the wood reveal by 3 mm. Sign is in the
    // fixed transom so it never straddles either moving door.
    const X=x+1.156;
    b.panel(X,y+1.246,z+1.145,.19,.479,.03,bronze,metal);
    f.panel(X,y+1.246,z+1.164,.167,.45,.008,ink,metal);
    f.pole([X,y+1.167,z+1.168],[X,y+1.167,z+1.177],.056,ivory,light,18);
    f.pole([X,y+1.167,z+1.177],[X,y+1.167,z+1.184],.045,satin,metal,18);
    for(let dir of [-1,1])if(dir<0?i>0:i<heights.length-1)for(let s of [-1,1])
      f.pole([X,y+1.352+.027*dir,z+1.174],[X+.029*s,y+1.352+.004*dir,z+1.174],.004,ivory,light,5);
    R8.plaque(home,x,y+2.737,z+1.12,'电梯　'+(i+1)+'F','L I F T    /    '+titles[i],.994,0,{bg:'#38423f',rim:'#d4bf98'});
    action('lift',x,y,z+2.914,'乘电梯 · 选择楼层',()=>{
     const btn=heights.map((h,j)=>['Digit'+(j+1),(j+1)+'F '+titles[j],()=>{
      const [u,v]=plan(x,z+2.069);
      Trips.leave(true,{...P});
      return Lift10.ride({id:'villa'+id,title:site.name,levels:heights,from:i+1,to:j+1,
        x:u,z:v,yaw:PI-a,pitch:-.09,depth:.996,half:.936,clearance:7.38})
     }]).filter((o,j)=>j!==i);
     btn.push(['KeyE','返回',()=>Trips.leave()]);
     Trips.begin({kind:'villa10Lift',title:site.name+' · 电梯',buttons:btn,
      tick(){Trips.status('所在楼层　'+(i+1)+'F','按数字键或选择楼层')},
      lens(){Trips.gaze(pt(x,y+1.583,z+4.058),pt(x,y+1.434,z+1.116),68)}
     })
    },2.96,()=>{
     const [u,v]=project(site,P.x,P.z);
     // Local, one-sided hall. Never catch the through-route on the
     // central axis, the study, the shaft rear or the entry light.
     return u>=x-1.88&&u<=x+2.08&&v>=z+1.18&&v<=z+4.895
    })
   }
  }
  function pool10(x,z,w,d){
   let [u,v]=plan(x,z);
   recorded.pools.push([u,v,w,d,site.rotation]);
   water.push(new T.Matrix4().makeRotationY(a).scale(new V(w,.04,d)).setPosition(u,2.154,v));
   for(let s of [-1,1]){
    m.panel(x+s*(w/2+.177),2.091,z,.357,.188,d+.658,ivory,stone);
    m.panel(x,2.085,z+s*(d/2+.161),w,.176,.325,ivory,stone);
    b.panel(x,2.176,z+s*(d/2+.031),w,.012,.052,0x387575,stone);
    b.panel(x,2.173,z+s*(d/2+.236),w,.012,.023,bronze,metal);
    for(let j=0;j<w;j++)f.panel(x+j-w/2,2.176,z+s*(d/2+.187),.011,.012,.25,ash,stone)
   }
   plane(home,x,2.179,z,w,d,glowMat);
   // Deck level and submerged shelf have a continuous walking profile.
   game.surface((px,pz)=>{
    if(abs(px-u)+abs(pz-v)>w+d)return null;
    const U=abs((px-u)*cos(a)-(pz-v)*sin(a)),V=abs((px-u)*sin(a)+(pz-v)*cos(a));
    const t=min(w/2-U,d/2-V);if(t<-.36)return null;
    return 2.175-1.105*clamp(t/1.37,0,1)
   });
  }
  function cascade(x,z,s=1){
   const k=room('叠水与溢流口',x,2,z,67);
   for(let j=0;j<3;j++){
    let x1=x+s*(.53+.208*j),h=.766+.42*j;
    k.panel(x1,2+h*.5,z,1.038,h,1.586,0x758178,stone,.036);
    k.panel(x1-s*.42,2+h-.05,z,.582,.069,1.329,brass,metal);
    k.panel(x1,2+h+.003,z,1.032,.012,1.48,0x507674,stone);
    k.panel(x1,2+h-.138,z-.799,.978,.036,.019,brass,metal)
   }
   wall(x+s*.739,z,1.51,1.568,2,1.63);
   const veil=group('弧形出水',home,x,2,z),g=model(veil,false);
   const v=(t,j)=>[s*(.212-.867*t),1.542-1.39*t*t,j*(.635-.111*t)];
   for(let j=0;j<13;j++){
    let q=j/13,r=(j+1)/13;
    g.face(v(q,-1),v(q,1),v(r,1),v(r,-1),0x91e0e0,runner)
   }
   for(let j=0;j<12;j++)g.pipe([0,.25,.5,.75,1].map(t=>v(t,(j-5.5)/5.8)),.009,j%3?ivory:0x97c4c3,runner,4,8);
   g.end();
   updates.push((dt,t)=>{veil.visible=settings.flow;veil.scale.x=1+.033*sin(t*3.8);veil.scale.z=1+.027*cos(t*4.9)});
   toggle('flow',x+s*.72,2,z-1.33,'开启叠水','关闭叠水',1.67)
  }
  function sunbed(x,z){
   const k=room('泳池躺椅',x,2,z,68);
   for(let s of [-1,1]){
    let u=x+.703*s;
    plate(k,u,2.468,z,1.274,2.588,.311,.222,ash,wood);
    k.panel(u,2.59,z,1.237,.257,2.517,ivory,cloth,.124);
    k.panel(u,2.766,z-.844,.946,.181,.47,foam,cloth,.087,[.14,0,0]);
    k.panel(u,2.74,z+.732,1.259,.073,.574,accent,cloth,.033);
    for(let j=0;j<5;j++)k.panel(u,2.781,z+.835+j*.026,1.224,.013,.012,ivory,cloth)
   }
   wall(x,z,2.69,2.564,2,.76,'seat');rest('lounger','躺在池畔',x,2,z,x, z-2.08,true,0,.704,1.62)
  }
  const W=A?27.89:15.43,Z=A?21.5:18,rear=A?12.2:9.5;
  floor(0,(Z-rear)/2,2*W,Z+rear,2);
  slab(0,2,(Z-rear)/2,2*W,Z+rear,D?.958:.694,true);
  if(D){
   for(let i=-3;i<=3;i++)for(let j=0;j<5;j++){
    let x=i*4.926,z=-8.579+j*6.411;
    m.disc(x,.115,z,.279,2.914,0x797569,stone,12);
    wall(x,z,.51,.51,-1.29,2.95,'post')
   }
   for(let i of [-1,1])rail([i*15.26,-9.16],[i*2.035,-9.16],2);
   rail([-15.22,-9.12],[-15.22,17.48],2);
   rail([15.22,-9.12],[15.22,-6.42],2);rail([15.22,-3.78],[15.22,17.48],2);
   // Overwater deck: wide steps with a submerged bottom and a handrail.
   for(let j=0;j<17;j++){
    let z=Z+.179+.359*j,h=2-.178*(j+1);
    m.panel(13.07,h-.089,z,2.787,.178,.367,cork,wood);
    b.panel(13.07,h-.039,z+.153,2.804,.063,.065,brass,metal);
    floor(13.07,z,2.789,.367,h)
   }
   for(let s of [-1,1]){
    let x=13.07+1.351*s;
    b.pole([x,2.968,Z],[x,-.058,Z+6.1],.046,brass,metal);
    for(let i=0;i<=5;i++){
     let z=Z+i*1.22,h=2.968-i*.604;
     b.pole([x,h-1.231,z],[x,h,z],.031,bronze,metal);
     wall(x,z,.091,1.22,h-1.424,1.63,'rail')
    }
   }
  }else{
   m.panel(0,1.18,(Z-rear)/2,W*2-1.078,.749,Z+rear-1.074,0x95958b,stone);
   b.panel(0,1.517,(Z-rear)/2,W*2-.794,.141,Z+rear-.797,lead,metal);
   for(let j=0;j<2;j++){
    let z=Z+.212+j*.43,y=1.857-j*.149;
    m.panel(0,y-.175,z,A?17.35:9.661,.351,.443,cork,wood);
    floor(0,z,A?17.35:9.66,.44,y)
   }
  }
  if(A){
   pool10(-7,17,32,6);pool10(16,16.5,10,5);cascade(-23,17,-1);sunbed(24.022,17.25);
   for(let x of [-18.5,-11.2,15.6])garden(x,2,11.84,4.582);
   fig(-26.23,2,18.79);fig(25.38,2,11.91);
  }else{
   pool10(0,14,D?16:12,5);cascade(D?-8:-6,14,-1);sunbed(D?10.269:10.648,14.67);
   fig(-13.177,2,15.72);garden(-10.694,2,10.096,4.316)
  }
  // A continuous entrance axis runs from the existing covered walk to the
  // pools. The transverse passage remains open to both of A's side bridges.
  const H=high-2-.465;
  // Inlaid public rooms, dry/quiet rooms and open galleries follow the
  // same floor levels as the surrounding marine deck.
  // The dining alcoves and cooking gallery do not share a carpet cut.
  if(A){
   field(-8.126,2,-3.69,7.408,5.538);
   field(-7.963,2,3.699,6.66,5.351,0xfff3e4);
   field(8.587,2,3.73,4.405,5.342);
   field(8.132,2,-3.82,7.363,5.324,0xdfe7e5,chips)
  }else if(D){
   field(-9.377,2,-3.848,4.987,5.213,0xedd2b8);
   field(7.191,2,4.162,5.796,4.422,0xf7e3cd,chips);
   field(7.693,2,-3.575,8.084,5.734,0xf7e2d6,chips)
  }else if(east){
   field(-8.688,2,-3.515,6.26,5.911,0xf6edd9);
   field(9.115,2,3.74,5.377,5.379,0xfff4de);
   field(7.683,2,-3.732,8.008,5.444,0xe9f1ec,chips)
  }else{
   field(-8.597,2,-3.729,6.694,5.414,0xcfded9,chips);
   field(8.039,2,4.16,7.611,4.643,0xe0c7ab);
   field(7.949,2,-3.383,7.551,6.113,0xdbdfd9,chips)
  }
  if(A){
    field(18.819,2,-4.54,10.846,6.47);
    field(18.819,2,4.612,10.846,6.577,0xf1dfc8);
    field(-6.636,high,2.681,6.791,6.674);
    field(6.676,high,3.342,6.806,5.381,0xefe2d0);
    field(-11.193,loft,-1.708,10.913,9.985)
  }else if(D)field(-8.072,high,.149,5.667,6.423,0xf2d3b1);
  else field(-8.205,high,-4.163,5.494,4.213,east?0xfef5e5:0xdac8ac);

  for(let s of [-1,1]){
   wallPanel(s*7.109,2,-6.697,9.342,H,.407);
   reeds(s*7.109,-7.017,8.965,2,H,0,.289);
   // A lined square opening. Terminate the reveal at the wall face.
   wallPanel(2.392*s,2,-6.697,.092,H,.407,frameColour,metal);
   b.panel(s*2.368,2+H*.5,-6.484,.138,H,.019,brass,metal);
   f.panel(s*2.401,2+H*.5,-6.47,.012,H-.011,.009,lead,metal);
   glassWall(s*12.07,-4.089,5.274,2,H,PI/2);
   glassWall(s*12.07,4.09,5.177,2,H,PI/2);
   glassWall(s*8.551,6.721,7.145,2,H,0,true);
   if(!D)reeds(s*11.194,7.164,1.843,2,east?H-.938:H,0,.238);
   wallPanel(4.829*s,2,6.81,.299,H,.412,ivory,plaster);
   b.panel(4.705*s,2+H*.5,6.589,.052,H,.03,frameColour,metal);
   fig(3.427*s,2,7.139,.437,2.635);
   garden(7.349*s,2,-7.657,6.123);
   if(s>0){
    // Single rocker on the right-hand return. A separate flush lens above
    // it washes the entry wall. The left reveal is next to the lift shaft.
    b.panel(2.93,3.178,-6.481,.142,.177,.025,brass,metal);
    f.panel(2.93,3.178,-6.46,.115,.151,.017,ink,metal);
    f.panel(2.93,3.182,-6.446,.091,.122,.012,0xd4c9b3,metal);
    f.panel(2.93,3.216,-6.438,.049,.007,.004,ivory,light);
    b.panel(2.93,3.936,-6.465,.115,.588,.057,frameColour,metal);
    b.panel(2.93,3.936,-6.415,.086,.526,.043,ivory,light);
    for(let j of [-1,1])f.panel(2.93,3.936+.272*j,-6.416,.091,.018,.051,brass,metal)
   }
  }
  toggle('lamps',2.62,2,-5.746,'开启室内灯','关闭室内灯',1.66,()=>{
   let [u,v]=project(site,P.x,P.z);return u>1.067&&v> -6.486
  });
  R8.plaque(home,3.81,3.821,-7.121,site.name,'T W I N   B E R R Y',1.86,PI,{bg:'#534e45',rim:'#cbbba0'});
  elevator();chandelier(0,2,.6,H,1.82);
  // Twin recessed ceiling coves and bronze shadow joints frame the foyer.
  for(let side of [-1,1]){
   let x=2.36*side;
   b.panel(x,high-.528,0,.292,.124,12.819,shellColour,stone);
   b.panel(x-.159*side,high-.596,0,.035,.144,12.846,frameColour,metal);
   f.panel(x-.128*side,high-.603,0,.044,.019,12.768,ivory,light);
   for(let j=0;j<6;j++){
    let z=j*2.273-5.708;
    b.disc(side*7.6,high-.494,z,.169,.058,bronze,metal,12);
    f.disc(side*7.6,high-.533,z,.119,.023,ivory,light,12)
   }
   for(let j=0;j<4;j++)f.panel(side*(2.727+.186*j),high-.506,.08,.065,.072,13.057,cork,wood)
  }
  entrance();arrivalArt();
  function steepAt(k,x,z,ang,ax,az){
   // Steam is attached to the same rotated tray as its two cups.
   const R=turnRoom(x,z,ang),q=R.batch(fine(x,2,z));
   teaService(q,x,2,z);
   const steam=group('手冲茶雾',home,...R.at(x+.267,2.52,z+.057),ang),g=model(steam,false);
   for(let j of [-1,1])for(let l of [0,1])g.pipe([[j*.156,0,.06],[j*.18+.035*l,.09,.061],[j*.13,.156,.05*l],[.19*j,.23,.06]],.006,ivory,veil,5,8);
   g.end();steam.visible=false;
   updates.push((dt,time)=>{steam.visible=settings.tea;steam.scale.y=1+.22*sin(time*3.3);steam.rotation.z=.147*sin(time*2)});
   toggle('tea',ax,2,az,'冲两杯花茶','收起热茶',1.73)
  }
  function sunsetSalon(){
   const x=-8.06,z=2.355,k=room('潮湾 · 弧背长榻',x,2,z);
   const rail=(t,y,n)=>{
    const a=t*.652;
    return [x+(2.754-n)*sin(a),2+y,z+2.754-(2.754-n)*cos(a)]
   };
   const section=[[.035,.475],[.279,.484],[.302,.543],[.423,.556],[.517,.485],[.52,-.263],
     [.93,-.403],[1.017,-.494],[1.009,-.652],[.961,-.711],[.131,-.652],[.035,-.58]];
   for(let i=-12;i<12;i++){
    for(let j=0;j<section.length-1;j++){
     const p=(l,m)=>rail(l/12,...section[m]);
     const tone=j<1||j>8?0xb1765a:j===1?brass:j<5?0xf1d2b2:0xe7b58f;
     k.face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),tone,j===1?metal:j===0||j>8?wood:cloth)
    }
    k.face(rail(i/12,.035,.475),rail((i+1)/12,.035,.475),rail((i+1)/12,.035,-.58),rail(i/12,.035,-.58),bronze,metal);
    if(i%3===0)k.pole(rail(i/12,.53,-.27),rail(i/12,.95,-.406),.007,clay,cloth,5);
    const [u,,v]=rail((i+.5)/12,0,-.04);
    wall(u,v,.23,1.238,2,1.02,'seat',-(i+.5)*.652/12/rad)
   }
   for(let s of [-1,1]){
    for(let j=0;j<section.length-1;j++){
     const a=rail(s,...section[j]),b=rail(s,...section[j+1]),center=rail(s,.416,-.423);
     k.face(a,b,center,a,clay,cloth)
    }
    k.face(rail(s,.035,.475),rail(s,.035,-.58),rail(s,.416,-.423),rail(s,.035,.475),clay,cloth);
    k.panel(...rail(s*.672,.735,.017),.693,.479,.341,s<0?0xab6e56:linen,cloth,.138,[-.212,-.481*s,.216*s])
   }
   const X=x-.046,Z=4.122;
   k.disc(X,2.14,Z,.261,.265,brass,metal,18);
   for(let s of [-1,1])k.disc(X+s*.653,2.198,Z,.198,.338,0xdfbea1,chips,20);
   plate(k,X,2.391,Z,2.069,.899,.089,.441,0xe4dfd9,chips);
   rim(k,X,2.302,Z,2.074,.907,.443,.019,brass,metal);
   wall(X,Z,2.049,.887,2,.399,'seat');
   k.disc(-8.031,2.009,3.081,2.321,.007,0xceb9a9,cloth,48);
   for(let r of [2.131,2.196]){
    const p=(j,n)=>[x+(r+n)*sin(j*TAU/56),2.015,3.081+(r+n)*cos(j*TAU/56)];
    for(let j=0;j<56;j++)k.face(p(j,0),p(j+1,0),p(j+1,.018),p(j,.018),ivory,cloth)
   }
   rest('sofa','在弧榻上等晚霞',x,2,z+.336,-6.143,3.987,false,0,.511);
   steepAt(k,X,Z,0,-8.766,5.125)
  }
  function palmSalon(){
   const x=-7.709,z=2.586,k=room('竹篾对椅与茶盘',x,2,z),q=fine(x,2,z);
   // Two steam-bent reed tubs, each an independent seat on a round base.
   for(let j of [-1,1]){
    const u=x+.831*j,R=turnRoom(u,z,-.188*j),m=R.batch(k);
    lathe(m,u,2,z,[[.491,0],[.494,.071],[.436,.258],[.66,.316],[.66,.389]],0xe5be8f,wood,24);
    lathe(m,u,2.349,z,[[.59,0],[.657,.04],[.668,.126],[.604,.178],[0,.184]],linen,cloth,24);
    const p=(i,t,d=0)=>{
     const a=(i/26-.5)*3.979,v=.651+.047*t+d;
     return [u+v*sin(a),2.331+t*(.596+.175*cos(a)),z-v*cos(a)]
    };
    for(let i=0;i<=26;i++){
     m.pole(p(i,0),p(i,1),.019,oakTone,wood,6);
     if(i===26)continue;
     m.pole(p(i,1),p(i+1,1),.032,cork,wood,7);
     for(let n=0;n<9;n++){
      const a=(l,t)=>p(l,.069+n*.102+t,(l+n)%2?.026:-.026);
      m.face(a(i,0),a(i+1,0),a(i+1,.052),a(i,.052),n===4?glaze:0xe0bf8d,wood)
     }
    }
    m.panel(u,2.752,z-.332,.864,.561,.246,j>0?glaze:0xd7c294,cloth,.108,[-.227,0,.071*j]);
    R.block(u,z,1.376,1.336,2,1.091,'seat')
   }
   const X=-7.903,Z=4.269;
   for(const j of [-1,1])lathe(k,X+j*.481,2,Z,[[.302,.01],[.239,.107],[.203,.226],[.265,.304],[.357,.358]],glaze,plaster,14);
   plate(k,X,2.391,Z,2.042,.921,.056,.214,oakTone,wood);
   wall(X,Z,2.044,.923,2,.395,'seat');
   for(let j=0;j<7;j++)q.panel(X-1.948+j*.649,2.012,3.376,.637,.014,3.492,j%2?0xe5d7bf:0xe8ddcd,cloth);
   rest('sofa','坐进藤椅看花园',x,2,z+.246,-6.124,3.779,false,0,.821);
   steepAt(k,X,Z,0,-8.617,5.249)
  }
  function fireSalon(){
   const x=-9.043,z=3.039,t=PI/2,R=turnRoom(x,z,t);
   const k=R.batch(room('壁炉阅读长椅',x,2,z)),q=R.batch(fine(x,2,z));
   plate(k,x,2.331,z,3.728,1.271,.25,.128,0xa5917e,wood);
   for(let j of [-1,1]){
    k.panel(x+j*1.461,2.082,z,.194,.146,.936,lead,metal);
    k.panel(x+j*.818,2.419,z,1.614,.218,1.192,j>0?0x859891:0x728880,cloth,.106);
    k.panel(x+j*.818,2.747,z-.429,1.603,.781,.361,j>0?0xa9b6ae:0x95aa9e,cloth,.146,[-.106,0,0]);
    k.panel(x+j*1.734,2.591,z,.226,.571,1.211,0x50625d,cloth,.092);
    k.panel(x+j*1.284,2.777,z-.184,.522,.455,.241,j>0?linen:clay,cloth,.114,[-.235,.072,.254*j])
   }
   for(let j=-15;j<=15;j++)q.panel(x+j*.109,2.591,z-.659,.082,.934,.046,ash,wood);
   R.block(x,z,3.731,1.319,2,1.185,'seat');
   const X=-7.286,Z=3.337,T=turnRoom(X,Z,t),m=T.batch(fine(x,2,z));
   plate(m,X,2.391,Z,2.189,.914,.072,.156,0x98aba8,chips);
   for(let s of [-1,1])m.panel(X+s*.78,2.159,Z,.081,.318,.845,frameColour,metal);
   T.block(X,Z,2.191,.92,2,.396,'seat');
   notes(m,X-.565,2.393,Z,1.057,0x485754);
   plate(R.batch(room('壁炉阅读长椅',x,2,z)) ,x,2.011,z+.927,4.432,3.594,.009,.214,0xcdc1a5,cloth);
   rest('sofa','在阅读长椅看向壁炉',x+.31,2,z,-6.142,4.266,false,t,.55);
   steepAt(k,X,Z,t,-8.357,5.335)
  }
  // A sill and a fabric track use the same piecewise footprint. The screen
  // is a folded sheet, not overlapping transparent box faces. It may rise
  // into a valance without exposing any invisible full-height obstacle.
  function fold(path,cap,base,tint,control='',gather=.49,material=veil){
   const [x,z]=path[0],k=room('折帘与圆脚地台',x,2,z,52),q=fine(x,2,z),Y=2+cap;
   const clothGroup=control?group('软隔断 · '+control,detail,0,Y,0):null;
   const sheet=control?model(clothGroup,false):k;
   const y0=control?0:Y;
   let run=0;
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz),w=.214;
    const pivot=(t,h,d=0)=>[a[0]+dx*t-d*dz/L,h,a[1]+dz*t+d*dx/L];
    const [u,,v]=pivot(.5,2);
    const rot=-Math.atan2(dz,dx);
    const B=(t,h,d,c,m)=>k.panel(u,2+t,v,L+.002,h,d,c,m,0,[0,rot,0]);
    B(.063,.12,w-.078,frameColour,metal);
    B(base*.5+.042,base-.102,w,wash,plaster);
    B(base,.057,w+.035,oakTone,wood);
    B(cap+.043,.086,.147,brass,metal);
    q.panel(...pivot(.5,Y-.009),L-.009,.019,.052,ivory,light,0,[0,rot,0]);
    wall(u,v,L+.014,w,2,control?base+.047:cap+.086,'structure',rot/rad);
    if(control)wall(u,v,L+.014,.163,Y-(cap-base)*gather-.023,(cap-base)*gather+.126,'roof',rot/rad);
    const steps=2*Math.ceil(L/.108);
    const P=(j,t)=>{
     const h=cap-base-.061;
     const d=.038*(j%2?1:-1)*(.71+.29*t)+.008*sin((run+j*.045)*14.11+t);
     return pivot(j/steps,y0-t*h,d)
    };
    for(let j=0;j<steps;j++){
     const at=(r,t)=>P(j+r,t);
     sheet.face(at(0,0),at(1,0),at(1,.975),at(0,.975),j%2?tint:linen,material);
     sheet.face(at(0,.975),at(1,.975),at(1,1),at(0,1),j%2?pale:tint,cloth)
    }
    for(let t of i===1?[0,1]:[1]){
     k.disc(...pivot(t,2+(base+cap)*.5),.027,cap-base+.112,brass,metal,8);
     if(control){
      const [U,,V]=pivot(t,2);wall(U,V,.063,.063,2,cap+.063,'structure')
     }
    }
    run+=L
   }
   if(control){
    sheet.end();visibility(clothGroup,...pt(0,2,3).toArray(),46);settings[control]=false;clothGroup.scale.y=gather;
    updates.push(dt=>{
     const to=settings[control]?1:gather;
     clothGroup.scale.y+=(to-clothGroup.scale.y)*(1-Math.exp(-3.76*dt))
    })
   }
  }
  function buffet(x,z,W,a,kind=0){
   const R=turnRoom(x,z,a),k=R.batch(room('餐边木作',x,2,z,54)),q=R.batch(fine(x,2,z));
   const n=Math.max(2,Math.round(W/.641)),bay=(W-.109)/n;
   plate(k,x,2.166,z,W-.196,.429,.143,.093,frameColour,metal);
   plate(k,x,2.886,z,W-.056,.552,.728,.092,oakTone,wood);
   plate(k,x,2.952,z,W,.601,.066,.113,kind===2?0x95aea4:ivory,chips);
   for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*bay;
    k.panel(u,2.518,z+.278,bay-.016,.679,.041,kind===1?0xa76f56:kind===2?0x739286:wash,kind===1?wood:plaster);
    q.panel(u,2.718,z+.309,.142,.021,.023,brass,metal);
    if(kind===1||kind===3)for(let l=-3;l<=3;l++)q.panel(u+bay*l*.121,2.401,z+.303,.026,.381,.013,oakTone,wood)
   }
   q.panel(x,2.858,z+.279,W-.195,.013,.045,ivory,light);
   R.block(x,z,W,.601,2,.96);
   if(kind===1){
    R.prop('juice',x-W*.31,2.953,z,.916,.261);
    for(let j=0;j<4;j++)crock(q,x+.117+j*.207,2.953,z-.039+.116*(j%2),.167,brass,true)
   }else if(kind===2){
    for(let j of [-1,0,1]){
     const u=x+W*.236*j;
     lathe(q,u,2.953,z,[[.107,0],[.136,.191],[.147,.208],[0,.196]],j?glaze:ivory,plaster,14);
     fronds(fine(x,2,z),...R.at(u,3.135,z),j===1?.603:.459,9,.076)
    }
   }else if(kind===3){
    R.prop('lens',x+.307,2.953,z,.411,-.212);
    for(let j=0;j<3;j++)notes(k,x-.386,2.954+.053*j,z,1.014,j%2?clay:lead)
   }
   return {R,k,q}
  }
  // Tapered wall cheek. Its curved top steps down towards the opening,
  // leaving clerestory light above the veneer and the recessed cove.
  function cheek(x,z,W,a,highEnd,lowEnd,tint,d=.284){
   const R=turnRoom(x,z,a),k=R.batch(room('起伏端墙',x,2,z,52));
   const n=Math.ceil(W/.162),at=(i,s,drop=0)=>{
    const t=i/n,j=t*t*(3-2*t);
    return [x+(t-.5)*W,2+lerp(highEnd,lowEnd,j)-drop,z+s*d*.5]
   };
   for(let i=0;i<n;i++){
    for(let s of [-1,1]){
     const p=at(i,s),q=at(i+1,s);
     k.face([p[0],2,p[2]],p,q,[q[0],2,q[2]],tint,plaster);
     k.face(at(i,s*1.009,.066),at(i,s*1.009,.097),at(i+1,s*1.009,.097),at(i+1,s*1.009,.066),brass,metal)
    }
    k.face(at(i,-1),at(i,1),at(i+1,1),at(i+1,-1),ash,wood);
    R.block(x+W*((i+.5)/n-.5),z,W/n+.003,d,2,(at(i,1)[1]+at(i+1,1)[1])*.5-2)
   }
   for(let i of [0,n]){
    const p=at(i,1),q=at(i,-1);
    k.face([p[0],2,p[2]],p,q,[q[0],2,q[2]],wash,plaster)
   }
   k.panel(x,2.046,z,W+.002,.086,d+.016,frameColour,metal)
  }
  // The Cape dining entrance is a double-sided miniature boat gallery.
  // Its sail lies against the mast until the resident hoists it.
  function yachtGallery(){
   const x=5.195,z=2.637,W=3.105;
   const {k,q}=buffet(x,z,W,-PI/2,0);
   for(let j of [-1,1]){
    k.panel(x+j*1.482,4.143,z,.097,2.381,.434,ash,wood);
    k.panel(x+j*1.414,4.136,z,.025,2.214,.129,ivory,light)
   }
   plate(k,x,5.353,z,W+.033,.584,.132,.106,ash,wood);
   k.panel(x,5.276,z,2.719,.017,.161,ivory,light);
   wall(x,z,.55,W,2.952,2.477);
   const base=3.022;
   plate(k,x,base,z,2.663,.424,.069,.079,0x507375,plaster);
   for(let j of [-1,1])k.disc(x+j*.597,base+.086,z,.039,.169,brass,metal,10);
   const hull=(t,p)=>{
    const w=.176*pow(max(.001,1-t*t),.628),g=.128*t*t;
    return [x+1.164*t,base+.131+g+.216*p,z+w*(.452+.548*p)]
   };
   for(let i=0;i<30;i++){
    const T=(u,p,s)=>{const a=hull((i+u)/15-1,p);a[2]=z+s*(a[2]-z);return a};
    for(let s of [-1,1])for(let j=0;j<3;j++){
     const a=[0,.572,.832,1][j],b=[.572,.832,1][j];
     q.face(T(0,a,s),T(1,a,s),T(1,b,s),T(0,b,s),[lead,ivory,brass][j],j===2?metal:plaster)
    }
    q.face(T(0,1,-1),T(0,1,1),T(1,1,1),T(1,1,-1),cork,wood)
   }
   const m=x-.135,y=base+.371;
   k.pole([m,y-.028,z],[m,y+1.676,z],.028,oakTone,wood,9);
   for(let j of [-1,1])k.pole([m,y+1.601,z],[x+1.063*j,y+.099,z],.005,brass,metal,5);
   const sail=group('标本艇 · 升帆',detail,x,y,z,-PI/2),batch=model(sail,false);
   for(let j of [-1,1]){
    const top=j<0?1.186:1.562,L=j<0?.841:1.106;
    const p=(i,t)=>[-.135+j*(.037+L*i*(1-t)),.076+(top-.076)*t+.069*i,.036+.115*sin(PI*i)*(1-t)];
    for(let i=0;i<12;i++)for(let t=0;t<6;t++){
     const f=(u,v)=>p((i+u)/12,(t+v)/6);
     batch.face(f(0,0),f(1,0),f(1,1),f(0,1),t===0?j<0?clay:glaze:t===4?pale:linen,cloth)
    }
    q.pole([m,y+.073,z],[m+j*L,y+.149,z],.011,ash,wood,7)
   }
   batch.end();visibility(sail,...pt(0,2,3).toArray(),46);settings.sail=true;
   updates.push(dt=>sail.scale.y+=((settings.sail?1:.081)-sail.scale.y)*(1-Math.exp(-3.321*dt)));
   toggle('sail',4.227,2,3.261,'升起帆船模型的帆','收起帆船模型的帆',1.171,()=>project(site,P.x,P.z)[0]<4.95)
  }
  function capeGallery(){
   // Welcome gallery, uninterrupted pool axis, library with two bent
   // returns on the landward side. The transverse bridge stays at z=0.
   yachtGallery();
   fold([[5.495,1.168],[6.612,1.168],[7.833,1.494],[8.218,1.494]],3.068,.813,0xa1bdb6);
   cheek(-7.864,1.282,3.661,.029,2.754,1.316,0xd8e2dd);
   fold([[-11.885,-1.896],[-10.763,-1.896],[-9.58,-1.338]],2.991,.648,0xa1b7ae);
   screen(-6.739,2,-1.213,1.337,2.621,0);
   const k=room('主宅收藏与服务台',8.65,2,1.55);
   buffet(11.412,3.411,3.314,-PI/2,2);
   const {k:drawer}=buffet(4.676,-2.237,1.913,PI/2,0);
   for(let i=0;i<3;i++)celadon(drawer,4.152+i*.446,2.953,-2.237,i===0?.864:.639,i===1?glaze:ivory);
   // The hand-coloured pilot chart is derived from the island's own
   // shoreline, path network and named home sites, at one common scale.
   const chart=R8.canvasTexture(832,512,(p,w,h)=>{
    const point=([u,v])=>[416+(u+15)*1.873,253+(v+6)*1.873];
    const stroke=(pts,color,W,back=null)=>{
     p.beginPath();for(const q of pts)p.lineTo(...point(q));
     if(back){p.closePath();p.fillStyle=back;p.fill()}
     p.strokeStyle=color;p.lineWidth=W;p.stroke()
    };
    p.fillStyle='#265860';p.fillRect(0,0,w,h);
    for(let j=0;j<22;j++){
     p.fillStyle='#9bbdb333';p.fillRect(12+j*39,5,1,h-10);p.fillRect(5,12+j*39,w-10,1)
    }
    stroke(data.shore,'#377277',32);
    stroke(data.shore,'#619999',17);
    stroke(data.shore,'#cedbb7',5,'#e4d4ae');
    for(const way of data.paths){
     stroke(way,'#ac8d674d',5);
     stroke(way,'#815e46',1.53)
    }
    for(const site of data.sites){
     const [x,z]=point([site.x,site.z]);
     p.save();p.translate(x,z);p.rotate(-site.rotation*rad);
     p.fillStyle=site.id==='A'?'#a34c36':'#547274';p.fillRect(-8,-5,16,10);
     p.restore()
    }
    p.strokeStyle='#e4bf83';p.lineWidth=2;p.strokeRect(8,8,w-16,h-16);
    for(let i=0;i<32;i++){
     const t=i*TAU/32,R=i%4?21:35;
     p.beginPath();p.moveTo(69+14*sin(t),422+14*cos(t));p.lineTo(69+R*sin(t),422+R*cos(t));p.stroke()
    }
    p.font='italic 22px Georgia';p.fillStyle='#f4deb6';p.fillText('Twinberry    /    Cape Soundings',505,483);
    p.font='16px Georgia';p.fillText('N',63,380)
   },'手绘航图 · 草莓岬');
   const mat=R8.phong('海湾航图',0xffffff,9,0x20201f,{map:chart});
   k.panel(-8.727,3.412,1.133,1.722,1.107,.082,brass,metal,0,[0,.029,0]);
   const o=R8.draw(k.parent,plane10,mat,'草莓岬航图',false);
   o.position.set(-8.728,3.412,1.087);o.scale.set(1.646,1.019,1);o.rotation.y=PI+.029;
   k.panel(-8.727,2.826,1.059,1.782,.047,.214,brass,metal);
   // Close the right workroom at the end away from the veranda.
   fold([[14.06,1.516],[15.23,1.516],[15.869,2.131],[15.869,3.104]],3.126,.59,0xd7c9b1)
  }
  function eveningTerrace(){
   // No partition on the seaward side of the dining arc. A tall pleated
   // return hides the galley from the approach, with a low cocktail ledge.
   fold([[4.402,-3.196],[4.402,-1.647],[4.756,-1.168],[5.623,-.837]],3.215,.864,0xe7bca0);
   // Crescent-shaped service trolley along the inner edge of the drape.
   const kit=room('餐前酒小车',5.116,2,-2.563,51),wheel=fine(5.116,2,-2.563);
   const U=5.204,V=-2.277;
   for(let side of [-1,1])for(let j of [-1,1]){
    const u=U+.237*side,v=V+.527*j;
    kit.pole([u-.021,2.074,v],[u+.021,2.074,v],.073,ink,metal,12);
    kit.pole([u-.029,2.074,v],[u+.029,2.074,v],.037,brass,metal,10);
    kit.disc(u,2.561,v,.023,.957,brass,metal,9)
   }
   for(let Y of [2.216,2.902]){
    plate(kit,U,Y,V,.627,1.316,.057,.191,Y<2.4?oakTone:0xf1e1ce,Y<2.4?wood:chips);
    rim(kit,U,Y+.027,V,.631,1.319,.197,.061,brass,metal)
   }
   for(let i of [-1,0,1]){
    lathe(wheel,U,2.216,V+.298*i,[[.069,0],[.081,.031],[.078,.291],[.024,.347],[.024,.464]],i===1?0x604238:0x324b3e,metal,12);
    fillet(wheel,U,2.413,V+.298*i,.08,.129,ivory,cloth,12)
   }
   kit.pipe([[U-.232,2.949,V-.512],[U-.232,3.071,V-.625],[U+.232,3.071,V-.625],[U+.232,2.949,V-.512]],.019,ash,wood,8);
   sampleAt(detail,'juice',U,2.903,V-.281,.831,.24,pt(U,2.911,V));
   for(const s of [-1,1])crock(wheel,U+.149*s,2.903,V+.229,.207,brass,true);
   wall(U,V,.643,1.324,2,1.131);

   buffet(11.552,3.562,2.711,-PI/2,1);
   cheek(10.012,1.412,3.701,PI+.107,2.824,1.018,0xf4dfcf);
   // Set the framed arch on the inside of the room, with a light
   // service curtain on its outboard leg. No post in the beach path.
   const k=room('黄昏餐庭',7.423,2,2);
   const p=(j,t,r)=>[7.497+(2.488-r)*cos(j*PI/32),4.295+(1.304-r)*sin(j*PI/32),1.789+t];
   for(let i=0;i<32;i++){
    for(const t of [-.092,.092])k.face(p(i,t,0),p(i+1,t,0),p(i+1,t,.146),p(i,t,.146),wash,plaster);
    for(const r of [0,.146])k.face(p(i,-.092,r),p(i,.092,r),p(i+1,.092,r),p(i+1,-.092,r),r?ash:ivory,r?wood:plaster);
    k.face(p(i,-.072,.148),p(i,-.046,.148),p(i+1,-.046,.148),p(i+1,-.072,.148),ivory,light);
    const a=(i+.5)*PI/32;
    wall(7.497+2.411*cos(a),1.789,.159+.075*sin(a),.187,4.188+1.218*sin(a),.218,'roof')
   }
   for(let side of [-1,1]){
    const u=7.497+side*2.414;
    k.panel(u,3.146,1.789,.147,2.295,.187,ivory,plaster);
    k.panel(u,2.113,1.789,.167,.226,.206,brass,metal);
    wall(u,1.789,.166,.204,2,2.295,'post')
   }
   fold([[-11.84,-1.374],[-10.691,-1.374],[-9.796,-1.887]],2.383,.493,0xe3c6aa);
   cheek(-6.893,-1.368,1.487,PI+.369,2.496,.962,0xffe9d3);
   // The glass curtain faces the west inlet. Its controls are independent
   // of the upstairs suite's privacy curtains.
   settings.sunshade=false;
   toggle('sunshade',10.071,2,5.611,'放下落日纱帘','打开西海窗景',1.366)
  }
  function botanicalCourt(){
   // The planted wall wraps only the preparation side. This pocket and
   // the east tea room have independent entrances around the crosswalk.
   // Spur along the kitchen edge. The narrowest point of the herb
   // garden is planted, not an opening through which the player can clip.
   const sill=room('温室矮榻',5.18,2,-2.3,51),u=4.919,v=-2.055;
   plate(sill,u,2.523,v,.703,2.449,.487,.349,0xe2ddd0,chips);
   plate(sill,u,2.543,v,.603,2.304,.028,.296,0x645244,plaster);
   rim(sill,u,2.416,v,.708,2.452,.35,.037,brass,metal);
   wall(u,v,.708,2.432,2,.952,'pot');
   for(let j=0;j<5;j++)fronds(sill,u+.078*sin(3*j),2.547,v+.418*(j-2),.669+.247*cos(2.4*j),8,.157);
   // Staggered laminated ribs rise out of the planting trough and meet
   // the ceiling. An open trellis admits daylight to the preparation bench.
   for(let i=0;i<5;i++){
    const Z=v-.949+i*.337,r=.299+i*.029;
    const P=(j,o)=>[u+.131+(r+o)*(1-cos(j*PI/20)),4.698+.893*sin(j*PI/20),Z];
    sill.panel(u+.131,3.614,Z,.078,2.168,.065,oakTone,wood);
    for(let j=0;j<10;j++)sill.pole(P(j,0),P(j+1,0),.039,oakTone,wood,7);
    const a=P(10,0);
    sill.panel(a[0]+.639,a[1],Z,1.289,.071,.063,oakTone,wood);
    sill.pole([a[0]+1.257,a[1],Z],[a[0]+1.257,high-.466,Z],.014,brass,metal,5);
    wall(u+.131,Z,.073,.067,2.547,2.195,'structure')
   }
   buffet(6.342,-1.588,1.976,0,2);
   const k=room('香草与茶巢',9.09,2,2.67),q=fine(9,2,2);
   for(let i=0;i<3;i++){
    const u=5.426+.663*i,Y=4.212+.128*sin(i*2.154),v=-1.598;
    for(let j of [-1,1])q.pole([u+.192*j,Y+.148,v],[u+.106*j,high-.469,v],.007,brass,metal,5);
    lathe(q,u,Y,v,[[.114,0],[.154,.083],[.189,.196],[.174,.213],[0,.191]],i===1?glaze:ivory,plaster,14);
    fronds(q,u,Y+.189,v,.579,11,.232)
   }
   const arc=Array.from({length:12},(_,j)=>{
    const t=-2.165+.272*j;
    return [9.262+2.121*sin(t),3.912-2.121*cos(t)]
   });
   // Track rises directly into the circular ceiling ring. The ceramic
   // shelf at the foot of the screen remains fixed even when the silk rises.
   fold(arc,H-.552,.604,0xbccbb5,'teaBlind',.426);
   for(let j=0;j<arc.length;j+=3){
    const [u,v]=arc[j];k.disc(u,2.615,v,.043,.123,cork,wood,9)
   }
   toggle('teaBlind',6.246,2,4.048,'降下茶间绢帘','收起茶间绢帘',1.194,()=>project(site,P.x,P.z)[0]<7.098);
   buffet(5.619,2.262,1.896,-PI/2,2);
   cheek(-10.644,-1.264,2.324,-.094,2.381,.796,0xd8e2cd);
   fold([[-6.346,-2.153],[-6.346,-1.273],[-7.317,-.976]],2.641,.788,0xb9cab6);
   // A low-backed plant window behind the two reading chairs.
   buffet(-7.944,1.176,3.211,PI,2)
  }
  function seaStudio(){
   // The west house keeps its whole sea-facing wall open. The return is
   // against the back kitchen wall, with an island for film work beyond.
   buffet(5.166,-2.148,2.174,-PI/2,3);
   cheek(6.113,-2.013,2.545,-PI/2,2.292,.983,0xadbfba,.254);
   fold([[-11.801,-1.549],[-10.768,-1.549],[-9.852,-1.228]],2.295,.963,0xbac7c0);
   buffet(-6.989,-1.59,1.628,-.188,3);
   // This is a return wall, offset from the entrance to the writing desk.
   cheek(-7.412,1.083,2.533,0,2.686,1.36,0xc6d0ca);
   // Two lowered stools along the view counter, away from the fire.
   for(let u of [7.61,9.211])shellChair(u,4.382,0,0x708b80);
   contactDesk()
  }
  // Film-inspection table. One original cyanotype, four hand-drawn
  // negatives, a folding viewer and a switchable transmitted-light panel.
  function contactDesk(){
   const x=7.331,z=1.492;
   const k=room('海洋暗房 · 检片桌',x,2,z,52),q=fine(x,2,z);
   const W=3.762;
   plate(k,x,2.912,z,W,1.146,.103,.166,0x878a7b,wood);
   wall(x,z,W,1.145,2,.929);
   for(let s of [-1,1]){
    const u=x+s*1.491;
    for(let j of [-1,1])k.pole([u+s*.251,2,z+j*.466],[u,2.817,z+j*.407],.034,frameColour,metal,8);
    k.panel(u,2.167,z,.049,.058,.924,brass,metal)
   }
   k.panel(x,2.184,z,3.269,.053,.066,frameColour,metal);
   plate(k,x,2.989,z,2.041,1.013,.082,.079,lead,metal);
   const texture=R8.canvasTexture(768,352,(p,w,h)=>{
    p.fillStyle='#dde5dc';p.fillRect(0,0,w,h);
    for(let row=0;row<2;row++){
     const y0=13+row*166;
     p.fillStyle='#14212e';p.fillRect(12,y0,w-24,159);
     for(let t=0;t<39;t++)for(let s of [0,1]){
      p.fillStyle='#edf1d3';p.fillRect(19+t*19,y0+4+145*s,9,6)
     }
     for(let col=0;col<4;col++){
      const x0=22+col*184;
      p.save();p.beginPath();p.rect(x0,y0+15,174,128);p.clip();
      const G=p.createLinearGradient(0,y0,0,y0+158);
      G.addColorStop(0,'#94c9bc');G.addColorStop(.53,'#285266');G.addColorStop(1,'#102535');
      p.fillStyle=G;p.fillRect(x0,y0,181,169);
      function fan(x,y,a,d,n){
       const X=x+d*cos(a),Y=y+d*sin(a);
       p.lineWidth=n*.875+.43;p.strokeStyle=row?'#c9e7da':'#f7cd9b';
       p.beginPath();p.moveTo(x,y);p.quadraticCurveTo((x+X)*.5-2,(y+Y)*.5,X,Y);p.stroke();
       if(n>0){
        fan(X,Y,a-.381-.09*cos(x),d*.773,n-1);
        fan(X,Y,a+.511+.063*sin(y),d*.729,n-1)
       }
      }
      for(let j=0;j<5;j++)fan(x0+j*37,y0+151,-1.86+.427*hash(j,7+col),22+11*hash(j+1,col),4);
      for(let j=0;j<7;j++){
       const x=x0+139*hash(j+1,col+22*row),y=y0+33+37*hash(j,4+col);
       p.fillStyle='#173345';p.beginPath();p.ellipse(x,y,12,4,-.157,0,TAU);p.fill();
       p.beginPath();p.moveTo(x-7,y+1);p.lineTo(x-17,y-3);p.lineTo(x-17,y+6);p.fill()
      }
      p.restore()
     }
    }
   },'海扇 · 底片');
   const emulsion=new T.MeshBasicMaterial({map:texture,color:0x838679});
   const print=plane(detail,x,2.991,z,1.921,.884,emulsion);
   print.name='透射检片台';visibility(print,...pt(x,2.989,z).toArray(),22);
   for(let s of [-1,1])q.panel(x,2.999,z+s*.451,1.932,.012,.021,brass,metal);
   q.disc(x-.824,3.009,z+.287,.098,.032,ink,metal,18);
   fillet(q,x-.824,3.062,z+.287,.077,.082,frameColour,metal,18);
   q.disc(x-.824,3.103,z+.287,.076,.008,0x99b6c4,pane,18);
   sampleAt(detail,'lens',x+1.388,2.913,z-.091,.645,-.27,pt(x,2.914,z));
   notes(q,x-1.422,2.914,z,.995,0xc39a63);
   q.panel(x-.95,2.963,z+.523,.066,.036,.042,brass,metal);
   settings.contact=false;
   updates.push(()=>emulsion.color.set(settings.contact?0xfffcdf:0x838679));
   toggle('contact',x,2,z+1.123,'点亮海扇底片台','关闭底片台',1.316,()=>project(site,P.x,P.z)[1]>z+.539)
  }
  // Four independent ground plans. The lift, street/pool axis and the
  // two gallery approaches remain in the original survey coordinate frame.
  function capeHouse(){
   cabinetPrints();
   screen(21.501,2,-1.667,4.344,2.757,1);
   screen(-21.609,2,-1.366,4.194,1.401,2);
   screen(-6.832,high,1.362,3.835,1.378,2);
   screen(-14.354,loft,-1.696,3.756,2.67,1);
   salon(-7.927,2,2.954,true);
   dining(8.591,2,3.782,H);
   kitchen(7.676,2,-5.894,-1.59);
   bookcase(-8.726,2,-6.199,5.59);
   desk(-8.313,2,-4.052,-.136);
   breakfastBar(8.138,2,-2.463);
   capeGallery()
  }
  function sunsetHouse(){
   screen(-8.919,high,-1.792,3.876,2.472,1);
   sunsetSalon();
   sunsetSupper();
   kitchen(7.296,2,-5.864,-.604);
   bookcase(-8.164,2,-6.213,5.205);
   desk(-10.447,2,-4.032,PI/2,[-9.421,-3.512]);
   breakfastBar(9.173,2,-1.793,.221);
   eveningTerrace()
  }
  function eastHouse(){
   palmSalon();
   teaSupper();
   kitchen(7.198,2,-5.814,-1.701);
   bookcase(-8.994,2,-6.215,5.653);
   desk(-7.609,2,-4.143,-.328,[-8.071,-3.128]);
   breakfastBar(10.776,2,-1.187,PI/2);
   botanicalCourt()
  }
  function westHouse(){
   fireSalon();
   counterSupper();
   kitchen(7.517,2,-5.869,-.693);
   bookcase(-8.474,2,-6.214,5.303);
   desk(-9.482,2,-4.148,.567,[-8.817,-3.278]);
   breakfastBar(8.344,2,5.498,PI);
   seaStudio()
  }
  if(A)capeHouse();
  else if(D)sunsetHouse();
  else if(east)eastHouse();
  else westHouse();
  // Keep the continuous public floor datum. A suspended mineral ceiling
  // and short returns make each sleeping bay its own room in section.
  const suiteDetail=[];
  homes[id].rooms=suiteDetail;
  function quietRoom(x,y,z0,z1,w,h,bathroom=false){
    const ceiling=bathroom?3.121:A?3.542:D?3.429:east?3.375:3.346;
    const mid=(z0+z1)*.5,d=z1-z0,depth=min(.172,h-ceiling-.019);
    const Y=y+ceiling,skin=bathroom?foam:ivory;
    if(bathroom)field(x,y,mid,w,d,A&&x<0?0xebdfc9:D?0xf7dbc7:east?0xc2dade:0xcad7cd,chips);
    else field(x,y,mid,w,d,x<0?(east?0xdfe8e5:0xe4c9aa):oakTone);
    suiteDetail.push({x,y,z0,z1,w,ceiling,bathroom});
    // Perimeter float joint: the light strip sits above the return of the
    // taller lip. The housing closes the void facing the open galleries.
    b.panel(x,Y+depth*.5,mid,w,depth,d,skin,plaster);
    wall(x,mid,w,d,Y-.091,depth+.091,'roof');
    const cavity=max(.031,h-ceiling-depth);
    for(let sign of [-1,1]){
      const u=x+sign*(w/2-.122),edge=mid+sign*(d/2-.127);
      b.panel(u,Y+depth+cavity*.5,mid,.234,cavity,d,shellColour,stone);
      b.panel(x,Y+depth+cavity*.5,edge,w-.462,cavity,.224,shellColour,stone);
      b.panel(u,Y-.034,mid,.244,.116,d-.023,frameColour,metal);
      f.panel(u-sign*.126,Y-.014,mid,.012,.027,d-.306,linen,light);
      b.panel(x,Y-.042,edge,w-.483,.092,.244,bathroom?foam:ash,bathroom?plaster:wood)
    }
    // Non-loadbearing ceiling raft with a recessed central field.
    const lined=!bathroom&&(x<0||D);
    b.panel(x,Y-.043,mid,w-.697,.079,d-.688,lined?0xffefd3:skin,lined?boards:plaster);
    if(!bathroom){
      for(let j of [-1,1]){
        const u=x+j*1.827;
        f.disc(u,Y-.091,z0+1.071,.097,.033,frameColour,metal,12);
        f.disc(u,Y-.107,z0+1.071,.068,.012,ivory,light,12)
      }
    }
  }
  function returnPier(x,y,h,z0,z1,s){
    const z=.5*(z0+z1),d=z1-z0;
    wallPanel(x,y,z,.381,h,d,shellColour);
    b.panel(x-s*.197,y+.063,z,.026,.092,d,frameColour,metal);
    // A flush recess in the return conceals the bedside switch.
    f.panel(x-s*.21,y+1.07,z,.034,.141,.131,frameColour,metal);
    f.panel(x-s*.231,y+1.071,z,.016,.067,.089,ivory,metal)
  }
  function sanctuary(x,y,z,h){
   quietRoom(x,y,z-1.62,z+1.669,5.826,h,true);
   // Back-lit privacy screen and a separate, open dry passage on the left.
   wallPanel(x,y,z-1.606,5.87,h,.379,D?0xf5d5c3:east?0xc8dfe2:x<0?0xdad0b5:0xbecfc9,chips);
   reeds(x+2.931,z,2.91,y,h,PI/2,.175);
   glassWall(x-2.86,z-.029,2.841,y,h,PI/2,false,-1,true);
   reeds(x+1.268,z+1.67,3.188,y,h,0,.179);
   bath(x,y,z);
  }
  function suiteBay(x,y,h,w){
   let z=y===2?3.481:1.432;
   let extent=w/2;
   quietRoom(x,y,-.275,A?6.15:4.436,w-.076,h);
   for(let s of [-1,1])returnPier(x+s*extent,y,h,.177,2.092,s);
   // The solid window returns themselves carry the corner. Stop each
   // perpendicular frame at the inside face, not through a round column.
   for(let side of [-1,1]){
    const L=extent-1.256+.286;
    glassWall(x+side*(1.256+L/2),6.142,L,y,h,0,true,1,true);
    glassWall(x+side*extent,4.0585,3.933,y,h,PI/2,false,side,true)
   }
   if(A||west||x<0)reeds(x+extent*.732,6.565,w*.219,y,A?h:h-.602,0,.201);
   bedroom(x,y,z,w*.683)
  }
  if(A){
   for(let s of [-1,1]){
    let x=s*18.855;
    column(s*24.694,8.687,2,H,.295);column(s*24.992,-8.546,2,H,.295);
    wallPanel(x,2,-8.022,10.862,H,.402);
    reeds(x,-8.339,9.912,2,s>0?H-1.159:H,0,.269);
    glassWall(s*24.319,-5.174,5.659,2,H,PI/2);
    glassWall(s*24.319,5.192,6.09,2,H,PI/2,false,s,s<0);
    glassWall(x,8.222,11.041,2,H,0,true,1,s<0);
    reeds(x+s*3.581,8.683,3.284,2,H-1.164,0,.241);
    fig(x-s*4.36,2,7.318);garden(x,2,-9.258,8.644);
    if(s>0)chandelier(x,2,4.267,H,1.125);
    else quietRoom(x,2,2.951,8.206,10.844,H)
   }
   bedroom(-18.837,2,4.788,7.52);sanctuary(-19.41,2,-5.253,H);
   bookcase(18.712,2,-7.493,7.991);desk(18.72,2,-4.39);
   salon(18.726,2,3.645);
   slab(0,high,-.23,53.242,21.409,1.353);
   balustrade(0,high,-.227,52.96,21.079,1.366,{right:[.961,3.974],rear:[5.207,8.135]});
   slab(27.721,high,2.461,2.416,3.033,.097);
   floor(27.703,16.895,2.47,2.758,2);
   rail([26.521,.963],[28.866,.963],high);rail([28.866,.963],[28.866,3.934],high);
   stair(27.762,15.55,2,27.762,3.918,high,2.289);
   for(let z of [1.214,3.643])column(28.568,z,2,H,.144);
   for(let s of [-1,1]){
    let y=s>0?high:loft;
    slab(s*6.68,y,-11.974,2.909,2.222,.098);
    rail([s*5.205,-13.014],[s*8.079,-13.014],y);
    rail([s*8.079,-13.014],[s*8.079,-10.76],y);
    for(let x of [5.55,7.86])column(s*x,-12.802,1.61,y-2.075,.132)
   }
   stair(5.25,-11.971,high,-5.25,-11.971,loft,2.21);
  }else{
   const xs=16.4;
   slab(0,high,0,30.604,18.704,1.203);
   balustrade(0,high,0,30.316,18.411,.337,{right:[6.237,9.224]});
   slab(16.352,high,7.767,2.403,3.133,.171);
   slab(16.374,2,-5.112,2.387,2.669,.193,true);
   floor(16.374,-5.112,2.39,2.691,2);
   stair(xs,-3.837,2,xs,6.27,high,2.24);
   rail([17.476,6.248],[17.476,9.221],high);rail([17.476,9.221],[15.158,9.2055],high);
   for(let z of [6.719,8.936])column(17.198,z,D?-1:1.602,high-.465-(D?-1:1.602),.187);
   for(let s of [-1,1])for(let j of [-1,1])column(s*13.7,j*7.717,2,H,.213)
  }
  const h=loft-high-.465;
  if(A){
   // Split footprint on level three keeps the upper gallery open to the sky.
   slab(-6.324,loft,-.239,35.063,21.385,1.473);
   slab(17.785,loft,-.42,13.192,15.461,1.693);
   balustrade(-6.324,loft,-.239,34.742,21.076,1.213,{rear:[-8.141,-5.209],right:[-6.332,5.371]});
   balustrade(17.785,loft,-.42,12.843,15.131,1.624,{left:[-6.332,5.371]});
   for(let s of [-1,1]){
    let x=s*17.353;
    column(s*22.554,-6.962,high,h);
    suiteBay(x,high,h,9.643);
    sanctuary(x,high,-4.59,h);
    garden(x,high,8.94,8.193);
    fig(s*11.36,high,8.621);
    glassWall(s*8.182,-7.804,5.813,high,h);
    column(s*8.518,7.016,high,h,.227)
   }
   salon(-6.788,high,2.968);desk(6.575,high,3.384);bookcase(6.512,high,1.686,5.58);
   chandelier(0,high,3.071,h,1.826);
   garden(0,high,9.29,6.849);rug(f,0,high,2.44,4.227,9.794,0xd6c8b5)
  }else{
   const shift=west?-.374:0;
   slab(-.42,loft,-1.49,24.611,11.948,1.282);
   balustrade(-.42,loft,-1.49,24.282,11.625,1.19,{left:[-4.876,-2.18]});
   suiteBay(6.57+shift,high,h,8.098);
   sanctuary(7.94,high,-4.325,h);
   if(D){
    glassWall(-8.131,-6.477,5.799,high,h);
    glassWall(-11.089,-1.391,9.903,high,h,PI/2);
    salon(-7.964,high,.588);chandelier(-7.964,high,1.957,h,1.009);
    garden(-8.595,high,5.711,6.361);
    for(let x of [-2.114,2.158])f.disc(x,high+.02,7.31,.113,.03,brass,metal,24);
    rug(f,0,high,7.31,4.732,2.729,0xd4bda3)
   }else{
    suiteBay(-8.109,high,h,6.25);
    glassWall(-8.359,-6.407,6.084,high,h);
    desk(-8.366,high,-4.087);
    garden(-9.329,high,6.755,4.314)
   }
   column(1.7,-6.59,high,h);
   garden(10.419,high,6.894,4.351);
   fig(13.499,high,3.9,.486,2.574);
   chandelier(0,high,1.269,h,.965)
  }
  const sy=A?loft:high,sx=A?-19.8:-13.895,finish=A?-2.69:-2.186;
  if(A){
   slab(-10.108,top,-1.685,17.084,12.521,1.086);
   balustrade(-10.108,top,-1.685,16.8,12.219,1.08,{left:[-5.334,-2.667]});
   let h=top-loft-.465;
   glassWall(-11.63,-6.89,10.49,loft,h);
   glassWall(-16.837,-1.368,10.993,loft,h,PI/2);
   column(-4.65,3.557,loft,h);
   salon(-10.637,loft,.025);bookcase(-11.182,loft,-6.233,6.59);desk(-11.141,loft,-4.07);
   chandelier(-10.564,loft,1.809,h,1.275);
   garden(-13.718,loft,9.266,9.793);garden(6.715,loft,9.266,4.754);
   garden(16.334,loft,6.182,7.162);fig(22.041,loft,-5.36);
   crown(17.17,loft,-.688,12.417,11.246,3.809);
   salon(17.269,loft,-1.421);fig(8.548,loft,-6.854);garden(5.088,loft,-9.363,7.365);
   // Compass rosette at V9's actual takeoff point. Leave the launch cone clear.
   m.disc(0,loft+.014,7.15,2.25,.022,lead,stone,72);
   for(let r of [1.856,2.032,2.224])f.hoop(0,loft+.031,7.15,r,.019,brass,metal,'y',72);
   for(let i=0;i<32;i++){
    let t=TAU*i/32,s=sin(t),d=cos(t),p=(l,w)=>[l*s+w*d,loft+.036,7.15+l*d-w*s];
    if(i%4===0)for(let j of [-1,1])f.face(p(0,0),p(.52,j*.224),p(i%8?1.265:1.77,0),p(0,0),j<0?brass:ivory,metal);
    f.panel(...p(2.133,0),.042,.024,.131,ivory,light,0,[0,t,0])
   }
  }
  stair(sx,6.318,sy,sx,finish,top,2.204);
  slab(sx,top,finish-1.333,2.426,2.739,.147);
  rail([sx-1.132,finish],[sx-1.132,finish-2.65],top);
  rail([sx-1.132,finish-2.65],[sx+1.277,finish-2.65],top);
  column(sx-.951,finish-2.349,sy,top-sy-.465,.179);
  const gx=A?-10.262:east?5.813:west?-8.93:4.856;
  if(west){
   crown(gx,top,.035,8.185,7.33,3.621,52,2.22);
   garden(4.683,top,-6.196,9.34);
   fig(9.57,top,1.883);
  }else{
   crown(gx,top,-1.156,A?14.782:D?13.05:9.546,A?10.981:9.018,A?4.04:3.545,64,A?.42:D?1.731:4.122);
   if(!A){garden(-8.21,top,-6.386,6.409);fig(-9.481,top,1.986)}
  }
  salon(gx,top,-.961);
  garden(A?-9.698:west?4.118:5.462,top,3.313,A?9.091:8.995);
  if(A){fig(-16.082,top,2.198);garden(-10.614,top,-6.831,8.914)}
  else garden(-7.24,top,3.138,6.357);
  // A continuous beam on the weather edge and a second beam next to the
  // building carry short transverse rafters. The underside and all bearings
  // follow the actual sweep. Anchor coordinates specify the existing piers.
  function portico(x,y,z,w,d,h,amp=.53,sides=true,tone=ivory,rot=0,bearings=[]){
   const n=Math.ceil(w/.31),curve=t=>h+amp*sin(PI*t)*(.76+.24*cos(TAU*t+rot));
   const p=(t,s,k=0)=>[x+w*(t-.5),y+curve(t)-k,z+(s-.5)*d+amp*.325*sin(t*TAU+rot)];
   const lintel=h<3.4?.243:w>9?.383:.302,drop=.329+lintel,roof=sheet(drop);
   const upperTone=tone===cork?0xdfdbd1:tone,rafter=east?foam:ash;
   for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n,A=p(t,0),B=p(t,1),C=p(u,1),D=p(u,0);
    m.face(A,B,C,D,upperTone,stone);roof(A,B,C,D);
    b.face(lower(A,.188),lower(D,.188),lower(C,.188),lower(B,.188),east?ivory:cork,east?plaster:wood);
    for(let s of [0,1]){
     const a=p(t,s),e=p(u,s);
     edgeBand(m,a,e,0,.223,upperTone,stone);
     edgeBand(b,a,e,.223,.042,lead,metal);
     edgeBand(b,a,e,.265,.052,frameColour,metal);
     const depth=s?.86:.14;
     member(b,p(t,depth,.319),p(u,depth,.319),w>9?.246:.207,lintel,west?ash:frameColour,west?wood:metal);
     // The emitter is set back from the lower lip of the fascia.
     if(s)edgeBand(f,p(t,.935),p(u,.935),.281,.019,ivory,light)
    }
   }
   const pieces=Math.ceil(w/.65);
   for(let i=0;i<=pieces;i++){
    const t=.007+.986*i/pieces;
    member(b,p(t,.009,.181),p(t,.991,.181),.081,.153,rafter,east?plaster:wood,true)
   }
   for(let t of [0,1]){
    edgeBand(m,p(t,0),p(t,1),0,.235,upperTone,stone);
    edgeBand(b,p(t,0),p(t,1),.235,.091,frameColour,metal);
    if(sides){
     const [u,,v]=p(t,.5);
     column(u,v,y,h-drop,.174);
     member(b,p(t,.07,.328),p(t,.93,.328),.247,lintel,frameColour,metal,true);
     for(let j of [-1,1]){
      const l=v+j*d*(A&&y===2&&w===10.251?.232:.312);
      b.panel(u,y+(h-drop)*.5,l,.099,h-drop,.138,ash,wood);
      wall(u,l,.105,.143,y,h-drop,'post')
     }
    }
   }
   for(const [u,v,r] of bearings){
     const t=clamp(.5+(u-x)/w,0,1);
     column(u,v,y,curve(t)-drop+.006,r);
     member(b,p(t,.053,.324),p(t,.947,.324),.309,lintel,frameColour,metal,true)
   }
  }
  // Three centred arches with radial voussoirs, fluted jambs and thin
  // bronze inlays. The ground-floor opening through each bay stays clear.
  function arch(x,y,z,w,h,d,shade){
   const r=w/2,H=Math.min(h*.461,r*.723),spring=h-H;
   for(let side of [-1,1]){
    let u=x+side*(r-.162);
    wallPanel(u,y,z,.318,spring+.01,d,shade,stone);
    for(let j=0;j<3;j++)b.panel(u+(j-1)*.096,y+spring/2,z+d/2+.019,.024,spring,.044,brass,metal)
   }
   const n=30,p=(j,v,k)=>[x+(r-v)*cos(j/n*PI),y+spring+(H-v)*sin(j/n*PI),z+d*k*.5];
   for(let i=0;i<n;i++){
    let j=i+1;
    for(let t of [-1,1]){
     m.face(p(i,0,t),p(j,0,t),p(j,.319,t),p(i,.319,t),shade,stone);
     f.face(p(i,.251,t*1.015),p(j,.251,t*1.015),p(j,.278,t*1.015),p(i,.278,t*1.015),ivory,light)
    }
    for(let v of [0,.319])b.face(p(i,v,-1),p(i,v,1),p(j,v,1),p(j,v,-1),v?ash:shade,v?wood:stone)
   }
   for(let i=0;i<14;i++){
    const u=(i+.5)/14-.5,cap=max(0,(H-.319)*sqrt(max(0,1-(u*w/(r-.319))**2)));
    wall(x+w*u,z,w/14,d,y+spring+cap-.044,H-cap+.084,'structure')
   }
  }
  function beamScreen(x,z,y,h,w,ang){
   let n=Math.round(w/(east?.348:west?.274:.329));
   for(let i=0;i<n;i++){
    let q=i/(n-1),u=x+(q-.5)*w,v=z+.418*sin(q*PI);
    if(i){
     const previous=(i-1)/(n-1),lastZ=z+.418*sin(previous*PI);
     for(let H of [.087,h-.066])
       line(b,[u-w/(n-1),lastZ],[u,v],y+H,.102,.127,frameColour,metal)
    }
    b.panel(u,y+h/2,v,.093,h,.312,west?ash:east?foam:cork,east?plaster:wood,0,[0,ang*(.35+q),0]);
    if(i===0||i+1===n)f.panel(u+.055,y+h/2,v+.017,.014,h,.316,frameColour,metal,0,[0,ang*(.35+q),0])
   }
   wall(x,z+.235,w+.124,.655,y,h)
  }
  // Shade pavilions have linen daybeds and an unobstructed aisle at the sides.
  function canopyBed(x,z,style){
   let h=2.969;
   portico(x,2,z,4.555,3.721,h,style?.61:.29,true,style?lime:ivory,2.13);
   for(let s of [-1,1]){
    let u=x+s*1.938;
    for(let i=0;i<14;i++){
     let y=2+.077,at=i=>[u+.057*cos(i*1.57),y,z+.114*i-.22];
     let p=at(i),q=at(i+1);
     f.face(p,q,[q[0],y+h-.27,q[2]],[p[0],y+h-.27,p[2]],ivory,veil)
    }
    wall(u,z+.564,.128,1.608,2,h-.226);
    lamp(u,4.576,z,.35)
   }
  }
  // A different volume for each waterfront, preserving A's two original
  // flights and keeping D's view of the sun open between the end bays.
  if(A){
   for(let sign of [-1,1]){
    const x=sign*18.393;
    portico(x,2,9.237,13.052,3.51,H-.67,.754,false,ivory,sign*.823,[-1,1].map(i=>[x+i*5.962,9.653,.201]));
    beamScreen(x+sign*3.891,9.017,2,H-1.064,2.1,.68*sign);
    arch(x,high,6.916,10.846,h-.09,.566,lime);

   }
   portico(0,2,7.974,10.251,3.262,H-.723,.742,true,lime,PI);
   for(let i of [-1,1]){
    beamScreen(8.901*i,7.51,high,h-.012,2.293,.72*i);
    garden(4.377*i,high,7.994,2.285);
    fig(6.193*i,loft,3.48,.472,2.96)
   }
   portico(-9.942,loft,4.826,13.371,3.068,top-loft-.612,.289,true,ivory,PI);
   beamScreen(-14.201,4.853,loft,top-loft-1.062,3.111,-.72);
   canopyBed(24.022,17.25,true);
   portico(19.434,2,-9.262,9.543,2.087,H-.684,.536,true,lime);
  }else{
   // Floating roofs close the front glazing and cast fine striped shadows
   // onto the upper bedrooms. A central valley preserves the sunset axis.
   for(let side of [-1,1]){
    if(side<0&&D)continue;
    const u=side>0?(west?6.196:6.57):-8.109,w=side<0?7.6:9.14;
    portico(u,high,5.208,w,4.111,h+.053,.355,false,west?cork:lime,side*PI);
    if(west)arch(u,high,6.497,w-.326,h-.151,.377,cork);
    else if(side>0)beamScreen(u+3.133,6.489,high,h-.631,1.377,.763)
   }
   if(D){
    arch(-7.174,high,4.415,8.878,h-.04,.507,ivory);
    arch(0,2,7.707,9.931,H-.055,.894,ivory);
    for(let s of [-1,1]){
     beamScreen(10.938*s,7.401,2,H-.01,2.72,.691*s);
     fig(13.681*s,2,5.416,.514,3.416)
    }
    portico(-11.581,2,13.231,5.616,4.887,3.352,.746,false,ivory,.62,[
      [-14.146,11.236,.181],[-14.146,15.556,.181],[-9.093,11.234,.181],[-9.093,15.344,.181]
    ])
   }else if(east){
    // C1: cantilevered ivory ribbons and sail canopy over the eastern berth.
    portico(0,2,7.53,24.697,4.025,H-.435,.511,false,ivory,PI,[[-11.683,8.383,.198],[11.683,8.383,.198]]);
    for(let s of [-1,1]){
     beamScreen(7.381*s,7.48,2,H-.894,3.481,.68*s);

    }
    canopyBed(10.648,14.67,true);
    crown(-7.479,top,-.261,8.347,7.458,3.163,44,2.109)
   }else{
    // C2: warm timber arcades with paired, shaded outdoor sitting bays.
    for(let x of [-8.422,0,8.422])arch(x,2,7.627,8.003,H-.07,.61,ivory);
    arch(-8.148,top,2.744,7.524,3.28,.432,lime);
    portico(-11.257,2,12.879,5.161,4.221,3.211,.438,true,cork,.12);
    garden(7.174,top,.746,5.773);fig(5.21,top,-2.263,.627,3.117)
   }
  }
  // Deck inlays delineate the outdoor rooms without a raised lip. A warm
  // non-slip boardwalk joins the bathers' stair to the poolside loungers.
  function inset(x,y,z,w,d){
   plate(b,x,y+.009,z,w,d,.008,.206,west?0xb49b82:D?0xbfa68f:0xc9b59c,R8.ipe);
   for(let j=1;j<Math.floor(d/.183);j++){
    const v=z-d/2+j*.183;
    f.panel(x,y+.011,v,w-.371,.003,.009,umber,wood)
   }
   for(let j of [-1,1])f.panel(x+j*(w*.5-.164),y+.014,z,.019,.005,d-.446,frameColour,metal)
  }
  inset(A?24.002:D?10.415:10.591,2,A?17.26:14.61,A?4.648:D?3.731:5.346,A?5.845:4.915);
  if(!D){
   const front=A?21.5:18;
   for(let j of [-1,1]){
    const x=j*(A?10.69:6.18);
    for(let i of [-1,1]){
     const u=x+i*(A?1.547:.552);
     b.panel(u,2.154,front-.391,.186,.308,.187,bronze,metal);
     f.panel(u,2.342,front-.391,.147,.091,.148,ivory,light);
     b.panel(u,2.412,front-.391,.191,.044,.191,brass,metal);
     wall(u,front-.391,.185,.187,2,.433,'post')
    }
   }
  }else{
   // The bench faces the setting sun rather than the pool's long axis.
   // Keep the original terrace arrival and flight corridor at x = 0 clear.
   const k=room('落日双人长椅',-4.394,high,6.767,87),x=-4.394,z=6.84;
   plate(k,x,high+.325,z,3.56,1.053,.279,.49,ash,wood);
   k.panel(x,high+.418,z,3.347,.224,1.021,linen,cloth,.106);
   k.panel(x,high+.619,z-.421,3.313,.67,.212,clay,cloth,.105,[-.122,0,0]);
   for(let q of [-1,1]){
    k.panel(x+q*1.311,high+.689,z-.211,.533,.417,.263,ivory,cloth,.109,[.07,-q*.23,-q*.18]);
    k.disc(x+q*1.912,high+.257,z,.206,.481,bronze,metal,16);
    k.disc(x+q*1.912,high+.51,z,.292,.068,ivory,stone,20)
   }
   wall(x,z,4.393,.98,high,.894,'seat');
   rest('sunset','并肩看落日',x,high,z+.239,x,7.953,false,.074,.509,1.418);
   // A brass noon line, calibrated for the local orientation of the house.
   const u=-7.128,v=.427;
   m.disc(u,top+.014,v,1.428,.022,0x9c8c71,stone,56);
   f.hoop(u,top+.04,v,1.34,.016,brass,metal,'y',52);
   for(let i=-6;i<=6;i++){
    let az=PI*i/12-a;
    f.panel(u+1.096*sin(az),top+.032,v+1.096*cos(az),i%3?.023:.051,.016,i%3?.218:.369,ivory,stone,0,[0,az,0])
   }
   f.face([u,top+.044,v],[u+.51,top+.893,v-.022],[u+.727,top+.044,v],[u,top+.044,v],brass,metal);
   wall(u+.365,v,.747,.082,top,.843);
   for(let x of [-14.192,14.192]){
    for(let i=0;i<6;i++){
     let z=-6.68+i*4.458;
     m.panel(x,1.261,z,.416,.571,4.459,ash,wood);
     b.panel(x,1.423,z,.439,.042,4.46,brass,metal)
    }
   }
  }
  if(A){
   // A suspended double crescent over a shell-inlaid plinth. Quarter-turns
   // in the bronze strip let its highlights roll through the entire arc.
   const x=5.831,z=-3.281,y=loft;
   plate(m,x,y+.34,z,4.466,1.931,.329,.93,lime,stone);
   wall(x,z,4.273,1.652,y,2.986);
   for(let j of [-1,1]){
    const rib=(t,k)=>{
     const r=1.358+.215*sin(t*2.1)*cos(3.1*t)+k*.186*pow(sin(PI*t),.59);
     return [x+j*(r*cos(t*5.31-1.375)+.308),y+1.759+r*sin(t*5.31-1.375),z+.43*j*sin(TAU*t)+k*.071*cos(t*12.566)]
    };
    for(let i=0;i<72;i++){
     let t=i/72,u=(i+1)/72;
     b.face(rib(t,-1),rib(u,-1),rib(u,1),rib(t,1),j>0?brass:0x93aaa8,metal);
     for(let q of [-1,1])f.pole(rib(t,q),rib(u,q),.014,j>0?brass:ivory,metal,5)
    }
    f.disc(x+j*1.457,y+.358,z+.457,.112,.025,ivory,light,16)
   }
   lamp(x,y+1.47,z,.715);
   // Deep sash to the central upper gallery, aligned with the loft above.
   for(let s of [-1,1]){
    wallPanel(4.719*s,high,8.134,.339,h,.316,ivory,plaster);
    b.panel(4.719*s,high+h/2,8.315,.072,h-.372,.066,brass,metal);
    f.panel(4.719*s,high+h/2,8.355,.035,h-.474,.014,ivory,light)
   }
  }
  // A usable seat under the already surveyed shade of each house. Its
  // approach and the plinth are separate to keep both players' exits clear.
  function seaSeat(x,y,z,width,label){
   const k=room('廊下双人座',x,y,z,71),length=width*.5;
   plate(k,x,y+.211,z,width-.234,.805,.198,.313,frameColour,metal);
   plate(k,x,y+.309,z,width,.947,.098,.346,cork,wood);
   for(let sign of [-1,1]){
     const u=x+sign*length*.5;
     k.panel(u,y+.413,z+.026,length-.023,.216,.854,linen,cloth,.098);
     k.panel(u,y+.667,z-.323,length-.032,.544,.235,west?pale:foam,cloth,.104,[-.154,0,0]);
     k.panel(u,y+.465,z+.447,length-.12,.011,.016,pale,cloth)
   }
   const dir=east||A?1:-1;
   k.panel(x+dir*(length-.389),y+.611,z-.075,.586,.371,.215,accent,cloth,.086,[-.303,-dir*.187,.092]);
   k.panel(x-dir*(length-.398),y+.527,z+.136,.621,.028,.473,pale,cloth,.013,[0,.044,0]);
   k.panel(x-dir*(length-.423),y+.557,z+.118,.621,.04,.342,clay,cloth,.018,[0,-.108,0]);
   wall(x,z,width,.948,y,.927,'seat');
   shadow(x,y,z,width+.461,1.536);
   // Appending the sessions after the four original houses preserves
   // every existing rest-packet room index.
   porchSeats.push(()=>rest('sofa',label,x,y,z+.171,x,y===2?z+1.186:z+1.101,false,0,.528,1.32))
  }
  if(A)seaSeat(18.436,2,9.576,3.238,'在长檐下看泳池');
  else if(D)seaSeat(-11.528,2,12.499,3.067,'在水榭听浪');
  else if(east)seaSeat(-7.41,top,-.277,2.827,'在环顶下看云');
  else seaSeat(-11.223,2,12.576,2.87,'在月廊小坐');

  // Wood extends from the threshold to a stepping line through the
  // planting. Nothing projects into the open path above the floor plane.
  const pad=(u,v,w,d,tint,lift=.012)=>{
    plate(b,u,2+lift,v,w,d,.01,min(.218,d*.34),tint,stone);
  };
  const pathEnd=A?12.912:10.873;
  const width=A?4.332:D?3.061:east?3.534:3.183;
  const length=pathEnd-6.75;
  inset(0,2,6.75+length*.5,width,length);
  for(let s of [-1,1]){
    const z=A?-10.86:-8.611;
    pad(s*1.035,z+.119*s,2.011,1.509,s>0?ivory:lime);
    const lim=A?5:3;
    for(let j=0;j<lim;j++){
      const v=7.422+j*(A?1.16:1.216);
      pad(s*(width/2+.598+.074*cos(2.437*j+s)),v,.862+.112*sin(j+.26),.988,j%2?shellColour:ivory);
    }
  }
  if(A){
    // Side bridge aprons have a flush expansion joint below the landing.
    for(let j of [-1,1])inset(18.646*j,2,-.114,11.362,2.012)
  }else if(D){
    inset(-11.57,2,13.365,4.627,4.029);
    for(let j=0;j<9;j++)pad(13.063,6.439+j*1.247,1.793,1.136,j%2?lime:shellColour)
  }else if(west)inset(-11.257,2,12.976,4.187,3.529);
  // A flush exterior marker at the bottom of each staircase.
  const mark=(x,y,z,ang,n)=>{
   let u=x+.089*sin(ang),v=z+.089*cos(ang);
   b.panel(x,y+.839,z,.728,.783,.093,bronze,metal,0,[0,ang,0]);
   R8.plaque(home,u,y+.947,v,n,'T E R R A C E',.631,ang,{bg:'#423c36',rim:'#e4c88a'});
   wall(x,z,.713,.114,y,1.22,'post',ang/rad);
   b.panel(x,y+.253,z,.086,.502,.091,bronze,metal)
  };
  mark(A?28.803:17.42,2,A?15.892:-4.168,A?0:PI,'↑  2F');
  mark(sx-.98,sy,6.607,0,A?'↑  4F':'↑  3F');
  const roof=pt(A?-5.451:0,top,1.393);
  Trips.point('villa10'+id,({A:'草莓岬空中花园',D:'西海日晷花园',C1:'东院云庭',C2:'西院月庭'})[id],roof.x,top,roof.z,PI-a,-.14,site.name+'屋顶。可乘电梯，或沿露天梯步行上来。',2.5);
  for(let k of [m,b,c,f,...rooms.values(),...closeRooms.values()])k.end();
  finishFoliage();
  for(let item of [...home.children]){
   if(['墨迹','浴池水面','浴缸出水','弧形出水','手冲茶雾'].includes(item.name)){
    detail.add(item)
   }
  }
  printBatch(textiles,carpet,'起居室与卧室 · 编织水纹');
  printBatch(occlusion,matShadow,'家具地影');
  game.tick((t,dt=0)=>{
   if(!home.visible)return;
   let on=settings.lamps;
   lights.value=on?1:.032;
   light.color.set(on?0xffe3ba:0x665e56).multiplyScalar(on?1+nightMix.value*1.18:.55);
   if(hypot(P.x-site.x,P.z-site.z)<155)for(let fn of updates)fn(dt,t)
  })
 }
 build('A',0x557777,0xc19785,levels.house,18.024);
 build('D',0x946958,0xb78c76,levels.sunset,11.953);
 build('C1',0x66869b,0x8ba49e,6.641,10.91);
 build('C2',0x688075,0xb39279,6.482,10.74);
 for(const seat of porchSeats)seat();
 porchSeats.length=0;
 nursery.finish();
 const pools=new T.InstancedMesh(boxG,matPool,water.length);
 water.forEach((a,i)=>pools.setMatrixAt(i,a));pools.name='四宅水庭 · 浅滩与深水';pools.receiveShadow=true;root.add(pools);
 return {root,homes}
})();
