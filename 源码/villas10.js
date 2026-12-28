// 双莓岛 · 岬湾四宅 / Three r160. Insert after nightfall and before physics.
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
   if(!rooms.has(key))rooms.set(key,lod(title+' · '+h+'m',wing*18,h,wing?2:3,r<=57?57:82));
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
  function plate(k,x,y,z,w,d,h,r,col,mat,underside=col,back=mat){
   let path=outline(x,z,w,d,r);ring(k,path,y-h,h,col,mat);
   for(let i=0;i<path.length;i++){
    let [u,v]=path[i],[p,q]=path[(i+1)%path.length];
    k.face([x,y,z],[p,y,q],[u,y,v],[x,y,z],col,mat);
    k.face([x,y-h,z],[u,y-h,v],[p,y-h,q],[x,y-h,z],underside,back)
   }
  }
  function slab(x,y,z,w,d,r,deck=false){
   plate(m,x,y,z,w,d,.465,r,lime,stone,cork,wood);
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
  function wallPanel(x,y,z,w,h,d,col=lime,mat=stone){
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
     part(m,u,t+H/2,.089,W,H,depth,col,stone);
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
       updates.push(dt=>{g.scale.x+=((settings.drawn?1:k<0?.204:.159)-g.scale.x)*(1-Math.exp(-3.5*dt))})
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
  function fronds(k,x,y,z,size,count=13,drop=0){
   const cols=[0x416951,0x668455,0x819955,0x486e45,0x325c4b];
   for(let i=0;i<count;i++){
    let q=hash(i+37,Math.round(x*21+z*15)),a=i*2.4+x,e=size*(.54+.46*q),h=e*(.84-.46*q),r=e*(.34+.46*q);
    const v=(t,j)=>{let w=j*e*(.008+.092*sin(PI*t));
     return [x+cos(a)*r*t+w*sin(a),y+h*sin(t*2.14)-drop*t*t-.22*abs(w),z+sin(a)*r*t-w*cos(a)]};
    for(let j=0;j<3;j++)k.face(v(j/3,-1),v(j/3,1),v((j+1)/3,1),v((j+1)/3,-1),cols[(i+(j===2?1:0))%5],R8.plain)
   }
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
  function studyWall(){
   const tex=R8.canvasTexture(1024,224,(p,w,h)=>{
    const palette=A?['#e6d9ba','#dc9368','#a1bbaf','#537674','#224848']:D?['#e7c39e','#c66547','#ce9576','#9b6558','#704841']:east?['#ebdfc4','#f1d099','#b0c7be','#6f9398','#43717c']:['#eaebd7','#d4ae66','#aec09a','#627e65','#35483f'];
    p.fillStyle=palette[0];p.fillRect(0,0,w,h);
    p.fillStyle=palette[1];p.beginPath();p.arc(D?704:326,h*.45,h*.33,0,TAU);p.fill();
    for(let j=0;j<3;j++){
     p.beginPath();p.moveTo(0,h);
     for(let i=0;i<=300;i++){
      let t=i/300,x=t*w;
      p.lineTo(x,106+38*j+26*sin(t*10+j*1.36)+15*cos(t*19+j*.87)+.98*sin(i*13.19))
     }
     p.lineTo(w,h);p.closePath();p.fillStyle=palette[j+2];p.fill();
     p.strokeStyle='#fbe7bd';p.lineWidth=2;p.stroke()
    }
    for(let i=0;i<34;i++){
     let u=153+21*i,v=95-24*sin(i*.3)+19*cos(i*.55);
     if(i%5>1)continue;
     p.beginPath();p.moveTo(u-8,v);p.quadraticCurveTo(u-2,v-5,u,v+2);p.quadraticCurveTo(u+4,v-6,u+9,v);p.lineWidth=1.25;p.strokeStyle=palette[4];p.stroke()
    }
    for(let i=0;i<29000;i++){
     p.fillStyle=i%2?'rgba(129,73,26,.15)':'rgba(255,238,208,.21)';
     p.fillRect(w*hash(i,17),h*hash(732,i),1.29,1.49)
    }
   },site.name+' · 岬湾版画');
   const mat=R8.phong('岬湾版画',0xffffff,6,0x14100e,{map:tex});
   const y=high-.464-(H>4.5?1.031:.41),d=H>4.5?1.198:.531,w=H>4.5?5.317:4.874;
   const k=fine(-8.63,2,-6.01);
   k.panel(-8.659,y,-6.393,w+.113,d+.118,.152,brass,metal);
   const o=R8.draw(k.parent,plane10,mat,'岬湾版画',false);o.position.set(-8.659,y,-6.311);o.scale.set(w,d,1);
   for(let s of [-1,1])k.panel(-8.659+s*w*.211,y,-6.285,.041,d,.033,ash,wood)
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
  function placeSettings(x,y,z){
   const k=fine(x,y,z);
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
   k.disc(x,y+.137*s,z,.114*s,.274*s,ivory,stone,14);
   k.disc(x,y+.284*s,z,.095*s,.024*s,brass,metal,14);
   for(let j=0;j<5;j++){
    let u=x+.18*s*cos(j*2.4),v=z+.17*s*sin(j*2.4),h=y+s*(.51+.14*sin(j*1.61));
    k.pole([x,y+.26*s,z],[u,h,v],.007*s,0x658364,plaster,5);
    k.bulb(u,h,v,.046*s,.074*s,.046*s,j%2?clay:ivory,cloth,[.3,0,j*.73])
   }
  }
  function salon(x,y,z,primary=false){
   const k=room('弧背沙发与茶具',x,y,z);
   if(primary)upholstery(x,y,z);
   wrapSeat(k,x,y,z);
   rug(k,x,y,z+.71,5.46,3.34,0xdacdb3);
   shadow(x,y+.003,z,5.21,2.3);shadow(x,y+.003,z+1.621,2.747,1.368);
   plate(k,x,y+.28,z,4.16,1.22,.229,.489,umber,wood);
   k.panel(x,y+.38,z,4.17,.257,1.19,D?0xdac3ad:west?0x9daea4:linen,cloth,.128);
   k.panel(x,y+.64,z-.451,4.11,.762,.32,D?0xd5bda6:west?0x8aa596:foam,cloth,.153,[-.093,0,0]);
   for(let s of [-1,1]){
    k.panel(x+s*1.91,y+.571,z,.33,.425,1.07,D?0xdac3ad:west?0x819688:ivory,cloth,.141);
    const q=hash(Math.floor(x*24+y*6),s+6),shift=s===(east||D?-1:1);
    k.panel(x+s*(1.462+.058*q),y+.769+.038*q,z-.167+.061*q,.579,.519,.258,s<0?accent:clay,cloth,.123,[-.153-.158*q,-.21*s-.146*q,.197*s*q]);
    if(!shift)k.panel(x+s*.94,y+.697,z-.037,.533,.354,.232,pale,cloth,.112,[-.279,.117*s,-s*.079])
   }
   wall(x,z,4.1,1.133,y,.98,'seat');
   let t=z+1.62;
   plate(k,x,y+.391,t,2.07,.87,.096,.423,ivory,stone);
   plate(k,x,y+.292,t,1.51,.63,.262,.312,ash,wood);wall(x,t,2,.84,y,.392,'seat');
   jug(k,x-.666,y+.39,t,.74);
   if(!primary){k.disc(x+.271,y+.415,t,.365,.042,umber,wood,24);
   for(let s of [-1,1]){
    k.disc(x+.271+s*.156,y+.462,t+.073,.084,.088,ivory,stone,16);
    k.disc(x+.271+s*.156,y+.507,t+.073,.069,.006,bronze,metal,16)
   }
   }
   rest('sofa',primary?'在客厅坐一会儿':'坐看海风',x,y,z+.344,x+1.7,z+1.15);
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
   const suite=D?'sunset':east?'tide':west?'dune':y===2?'gallery':x<0?'garden':'reef';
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
      for(let j=0;j<4;j++)field(-1.435,1.681,1.924,.131+.005*j,
        [0xadced8,0x8fbacb,0x4d849d,0x315974][j],plaster,
        t=>2.506-.129*j+.071*cos(t*7.61+j*.439)+.065*sin(t*4.41-j*.961));
      rect(.123,2.805,.149,3.32,.059,.092,brass,metal)
   }else if(suite==='dune'){
      // West courtyard. An offset limestone relief and an ebonised end
      // screen form a reading corner, with a thin illuminated shelf.
      rect(-.408,2.208,.079,3.43,1.245,.127,0xbaa787,wood);
      rect(-.408,2.208,.152,3.343,1.16,.03,0xf7f6ed,plaster);
      moon(-1.173,2.416,.221,.174,0xcc8d55,metal);
      for(let l=0;l<3;l++)field(-2.026,1.205,1.688,.182+.012*l,
        [0x9bb6bd,0x6b8ca5,0x424f60][l],stone,
        t=>2.203-.158*l+.167*sin(4.22*t+.414*l-.88)+.093*cos(t*7.71+l*1.72));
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
      rect(0,1.904,.072,4.46,1.839,.068,0xddd4bd,stone);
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
  function bedroom(x,y,z,w=7.1){
   const k=room('缎面寝具与软包',x,y,z),back=z-1.381;
   sleeping(x,y,z);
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
   let k=room('藏书墙',x,y,z,52);
   wallPanel(x,y,z,w,3.21,.344,umber,wood);
   for(let j=0;j<6;j++){
    const h=y+.521+j*.444;
    k.panel(x,h,z+.171,w,.054,.489,ash,wood);
    k.panel(x,h-.032,z+.359,w-.104,.012,.018,ivory,light);
    for(let s=0;s<3;s++){
     let u=x+w*((s+.5)/3-.5);
     if((j+2*s)%5===0){k.disc(u,h+.143,z+.237,.121,.219,ivory,stone,10);continue}
     for(let i=-4;i<=4;i++){
      let l=.22+hash(i+j*31,s*73)*.171;
      k.panel(u+i*.098,h+.029+l*.5,z+.246,.087,l,.214,[ivory,accent,clay,lead,cork,ash][(i+j*3+s+10)%6],plaster);
      if(i%2)k.panel(u+i*.098,h+.071+l*.52,z+.355,.068,.016,.005,cork,metal)
     }
    }
   }
   for(let j=0;j<4;j++)k.panel(x+w*(j/3-.5),y+1.58,z+.185,.077,3.14,.445,ash,wood);
   wall(x,z+.233,w,.372,y,3.19)
  }
  function desk(x,y,z){
   const k=room('手稿与台灯',x,y,z);
   plate(k,x,y+.789,z,2.897,1.073,.108,.177,cork,wood);
   for(let s of [-1,1])k.panel(x+1.136*s,y+.36,z,.102,.68,.923,brass,metal);
   k.disc(x-1,y+.821,z,.162,.05,bronze,metal,16);
   k.pipe([[x-1,y+.828,z],[x-1,y+1.27,z],[x-.75,y+1.414,z]],.027,brass,metal,7);
   k.disc(x-.75,y+1.392,z,.142,.113,ivory,light,18);jug(k,x+1,y+.793,z,.79);
   for(let s of [-1,1])k.panel(x+s*.163,y+.82,z,.327,.043,.463,ivory,cloth,0,[0,0,.061*s]);
   const marks=group('墨迹',home,x,y+.846,z);
   const sheet=plane(marks,.165,.009,0,.302,.439,pageMat);sheet.rotation.y=.061;
   k.pole([x-.486,y+.826,z+.134],[x-.429,y+.826,z-.154],.013,brass,metal,10);
   k.pole([x-.486,y+.826,z+.134],[x-.491,y+.826,z+.168],.008,ink,metal,10);
   updates.push(()=>marks.visible=settings.read);marks.visible=false;
   wall(x,z,2.9,1.07,y,.798);toggle('read',x,y,z+.918,'写一页旅行手记','翻到空白页',1.41)
  }
  function dining(x,y,z,h){
   const k=room('日常餐桌',x,y,z);
   placeSettings(x,y,z);
   shadow(x,y,z,5.799,3.881);
   plate(k,x,y+.784,z,3.662,1.384,.108,.616,east?cork:west?0x879286:ivory,east?wood:stone);
   for(let s of [-1,1]){
    k.disc(x+.979*s,y+.356,z,.299,.678,ash,wood,24);
    k.disc(x+.979*s,y+.049,z,.338,.062,brass,metal,24)
   }
   wall(x,z,3.55,1.32,y,.78);
   for(let i of [-1,0,1])for(let j of [-1,1]){
    let u=x+i*1.147,v=z+1.034*j;
    k.disc(u,y+.437,v,.348,.128,D?clay:A?glaze:east?linen:0xbfcdb0,cloth,18);
    for(let s of [-1,1])for(let t of [-1,1])k.pole([u+.243*s,y,v+.22*t],[u+.183*s,y+.4,v+.182*t],.025,umber,wood,6);
    for(let l=0;l<9;l++){
     let p=(l-4)*.277;
     k.pole([u+.332*sin(p),y+.422,v+j*.314*cos(p)],[u+.377*sin(p),y+.89,v+j*.358*cos(p)],.017,ash,wood,5)
    }
    k.pipe([-1,-.5,0,.5,1].map(t=>[u+.38*sin(t*1.12),y+.884,v+j*.361*cos(t*1.12)]),.036,ash,wood,6);
    wall(u,v,.68,.68,y,.91,'seat');
    k.disc(u,y+.801,z+j*.404,.212,.022,accent,cloth,20);
    k.disc(u,y+.82,z+j*.404,.168,.024,ivory,stone,20);
    k.panel(u+.216,y+.803,z+j*.41,.019,.013,.229,brass,metal)
   }
   jug(k,x,y+.791,z,.928);chandelier(x,y,z,h,1.06);
   const plates=group('水果与法式吐司',home,x,y+.861,z),food=model(plates,false);
   for(let i of [-1,0,1])for(let j of [-1,1]){
    food.panel(i*1.147,0,j*.404,.183,.052,.167,0xd69e58,plaster,.021,[0,.13,0]);
    for(let t=0;t<4;t++)food.primitive(stoneG,i*1.147+.048*cos(t*1.8),.052,j*.404+.049*sin(t*1.8),.026,.026,.026,t%2?0xa5353c:0x344373,plaster)
   }
   plates.visible=false;food.end();updates.push(()=>plates.visible=settings.meal)
  }
  function kitchen(x,y,z){
   const k=room('开放餐厨',x,y,z);
   k.panel(x,y+.489,z,6.81,.88,.964,ash,wood);wall(x,z,6.81,.989,y,1.01);
   k.panel(x,y+.979,z,6.886,.098,1.032,ivory,stone,.036);
   for(let i=-4;i<=4;i++){
    let u=x+i*.742;
    k.panel(u,y+.498,z+.494,.729,.821,.031,cork,wood);
    k.panel(u,y+.833,z+.528,.361,.023,.037,bronze,metal);
    k.panel(u,y+2.514,z-.133,.731,1.152,.489,i<1?foam:ash,i<1?stone:wood);
    k.panel(u,y+1.914,z+.043,.731,.027,.044,ivory,light)
   }
   k.panel(x+1.617,y+1.036,z,1.31,.025,.658,lead,metal);
   for(let i of [-1,1]){
    k.hoop(x+1.617+i*.322,y+1.056,z,.207,.014,brass,metal,'y',20)
   }
   k.disc(x+1.288,y+1.16,z,.236,.171,bronze,metal,18);
   k.disc(x+1.288,y+1.26,z,.249,.03,brass,metal,18);
   k.disc(x+1.288,y+1.302,z,.056,.059,ink,metal,12);
   k.panel(x-1.59,y+1.034,z,1.131,.028,.627,0x727a75,metal,.012);
   k.panel(x-1.59,y+1.051,z,.968,.022,.529,lead,metal);
   k.pipe([[x-1.59,y+1.031,z-.351],[x-1.59,y+1.41,z-.36],[x-1.59,y+1.511,z-.251],[x-1.59,y+1.36,z]],.027,brass,metal,8);
   jug(k,x-2.8,y+1.031,z,1.28);
   k.panel(x,y+1.07,z,.702,.077,.5,ash,wood,.035);
   for(let i=-2;i<=2;i++)k.bulb(x+.105*i,y+1.185,z+.12*sin(i*2.6),.087,.086,.083,i%2?clay:0xd19336,plaster);
   const u=x+3.95;
   k.panel(u,y+1.347,z,1.047,2.695,.927,bronze,metal,.037);
   for(let s of [-1,1]){
    k.panel(u+s*.257,y+1.606,z+.474,.502,2.007,.036,0x948778,metal);
    k.panel(u+s*.048,y+1.48,z+.522,.024,.786,.057,brass,metal)
   }
   k.panel(u,y+.327,z+.474,1.023,.512,.036,0x958677,metal);
   k.panel(u,y+.418,z+.512,.753,.031,.052,brass,metal);
   wall(u,z,1.053,1.023,y,2.693);
   toggle('meal',x+1.44,y,z+1.262,'做好早餐并摆盘','收拾早餐餐具',1.74)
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
    varying vec3 world10;
    varying vec2 xy10;
    varying mat3 frame10;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      xy10=position.xz;
      world10=p.xyz; frame10=mat3(modelMatrix);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
   fragmentShader:`
    varying vec3 world10;
    varying vec2 xy10;
    varying mat3 frame10;
    uniform sampler2D stone10;
    uniform float time10,sky10,depth10,pour10,lit10;
    uniform vec3 sun10;
    void main(){
     vec2 p=xy10;
     vec2 q=p+vec2(0.,.427);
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
     float edges=length(vec2(max(0.,abs(p.x)-.693),p.y));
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


  function bath(x,y,z){
   const k=room('凿石浴缸与铜花洒',x,y,z);
   let outer=outline(x,z,2.92,1.542,.737,9),inner=outline(x,z,2.607,1.23,.61,9);
   ring(k,outer,y,.72,ivory,stone);ring(k,inner,y+.07,.65,lime,stone);
   for(let i=0;i<outer.length;i++){
    let j=(i+1)%outer.length,u=p=>[p[0],y+.72,p[1]];
    k.face(u(outer[i]),u(outer[j]),u(inner[j]),u(inner[i]),ivory,stone)
   }
   plate(k,x,y+.092,z,2.693,1.316,.081,.641,foam,stone);
   wall(x,z,2.8,1.49,y,.711);
   k.pipe([[x,y,z-.819],[x,y+1.01,z-.819],[x,y+1.127,z-.791],[x,y+1.098,z-.427]],.036,brass,metal,9);
   const fill=group('浴池水面',home,x,y+.099,z),g=model(fill,false);
   const edge=outline(0,0,2.606,1.23,.611,9);
   for(let i=0;i<edge.length;i++){
    let [u,v]=edge[i],[p,q]=edge[(i+1)%edge.length];
    g.face([0,0,0],[p,0,q],[u,0,v],[0,0,0],ivory,springMat)
   }
   g.end();
   const jet=group('浴缸出水',home,x,y+1.1,z-.427),j=model(jet,false);
   j.disc(0,-.5,0,.022,1,0xd1ffff,runner,10);j.end();jet.visible=fill.visible=false;
   let p=0;
   updates.push(dt=>{
    p=clamp(p+(settings.tub?1:-1)*dt*.39,0,1);jet.visible=settings.tub&&p<1;jet.scale.y=1-.491*p;
    fill.visible=p>.005;fill.position.y=y+.1+.491*p;
    bathHeight.value=p;pouring.value=jet.visible?1:0
   });
   toggle('tub',x,y,z+1.229,'给浴缸放水','排空浴缸',1.62);
   const w=x+2.266;
   k.panel(w,y+.47,z,.868,.861,1.224,ash,wood,.076);
   k.disc(w,y+.96,z,.38,.156,ivory,stone,24);k.disc(w,y+1.04,z,.298,.012,0xb4b5a6,stone,24);
   k.pipe([[w,y+.89,z-.43],[w,y+1.351,z-.43],[w,y+1.348,z-.116]],.026,brass,metal);
   wall(w,z,.867,1.22,y,1.21);
   k.disc(x-1.99,y+.406,z,.316,.743,cork,wood,16);wall(x-1.99,z,.61,.61,y,.87);
   for(let j=0;j<3;j++)k.panel(x-1.99,y+.82+.099*j,z,.566,.097,.319,j===1?accent:ivory,cloth,.043)
  }
  function elevator(){
   const x=-3.81,z=-5.335,{heights}=homes[id],titles=A?['起居厅','寝居层','观景台','空中花园']:['起居厅','寝居层','屋顶花园'];
   for(let i=0;i<heights.length;i++){
    const y=heights[i],h=(heights[i+1]??(y+3.38))-y-.465;
    plate(m,x,y+h,z,2.662,2.14,h,.176,lime,stone);
    wall(x,z,2.648,2.13,y,h);
    b.panel(x,y+1.475,z+1.089,2.217,2.95,.087,umber,wood);
    for(let s of [-1,1]){
     b.panel(x+s*.468,y+1.331,z+1.15,.923,2.664,.046,bronze,metal);
     for(let j=0;j<4;j++)f.panel(x+s*(.632+.058*j),y+1.334,z+1.18,.018,2.593,.015,brass,metal)
    }
    b.panel(x+1.154,y+1.33,z+1.092,.179,.412,.054,ink,metal);
    f.pole([x+1.154,y+1.34,z+1.124],[x+1.154,y+1.34,z+1.14],.056,ivory,light,12);
    b.panel(x,y+2.793,z+1.151,1.829,.031,.023,ivory,light);
    R8.plaque(home,x,y+2.37,z+1.196,'电梯　'+(i+1)+'F','L I F T',.91,0,{bg:'#48453f',rim:'#bea47b'});
    action('lift',x,y,z+2.015,'乘电梯 · 选择楼层',()=>{
     const btn=heights.map((h,j)=>['Digit'+(j+1),(j+1)+'F '+titles[j],()=>{
      const [u,v]=plan(x,z+2.069);
      Trips.leave(true,{...P});
      return Lift10.ride({id:'villa'+id,title:site.name,levels:heights,from:i+1,to:j+1,
        x:u,z:v,yaw:PI-a,pitch:-.09,depth:.996,half:.936,clearance:7.38})
     }]).filter((o,j)=>j!==i);
     btn.push(['KeyE','返回',()=>Trips.leave()]);
     Trips.begin({kind:'villa10Lift',title:site.name+' · 电梯',buttons:btn,
      tick(){Trips.status('所在楼层　'+(i+1)+'F','按数字键或选择楼层')},
      lens(){Trips.gaze(pt(x,y+1.59,z+3.62),pt(x,y+1.48,z+1),68)}
     })
    },1.385,()=>project(site,P.x,P.z)[1]>z+1.23)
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
  for(let s of [-1,1]){
   wallPanel(s*7.109,2,-6.697,9.342,H,.407);
   reeds(s*7.109,-7.017,8.965,2,H,0,.289);
   column(2.376*s,-6.649,2,H,.263);
   glassWall(s*12.07,-4.089,5.274,2,H,PI/2);
   glassWall(s*12.07,4.09,5.177,2,H,PI/2);
   glassWall(s*8.551,6.721,7.145,2,H,0,true);
   if(!D)reeds(s*11.194,7.164,1.843,2,east?H-.938:H,0,.238);
   column(4.829*s,6.677,2,H,.207);
   fig(3.427*s,2,7.139,.437,2.635);
   garden(7.349*s,2,-7.657,6.123);
   f.panel(s*2.49,3.378,-6.403,.171,.32,.066,bronze,metal);
   f.panel(s*2.49,3.387,-6.362,.128,.049,.026,ivory,light)
  }
  toggle('lamps',2.16,2,-5.792,'开启室内灯','关闭室内灯',1.82);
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
  salon(-7.881,2,2.986,true);dining(7.736,2,3.816,H);
  kitchen(7.676,2,-5.894);bookcase(-8.726,2,-6.199,5.59);desk(-8.712,2,-3.923);
  // Kitchen island with stone waterfall ends and a shadow reveal.
  plate(b,7.654,2.994,-2.294,5.163,1.124,.118,.097,ivory,stone);
  b.panel(7.654,2.462,-2.294,4.952,.853,1.02,ash,wood);
  for(let i=-15;i<=15;i++)f.panel(7.654+i*.151,2.471,-1.766,.077,.8,.059,cork,wood);
  wall(7.654,-2.294,5.157,1.126,2,.991);
  jug(f,5.981,2.997,-2.285,1.466);
  for(let i=-1;i<=1;i++){
   b.pole([7.66+i*1.402,high-.454,-2.289],[7.66+i*1.402,4.53,-2.289],.017,bronze,metal);
   b.disc(7.66+i*1.402,4.452,-2.289,.236,.283,cork,wood,20);
   f.disc(7.66+i*1.402,4.319,-2.289,.213,.039,ivory,light,18)
  }
  // Keep the continuous public floor datum. A suspended mineral ceiling
  // and short returns make each sleeping bay its own room in section.
  const suiteDetail=[];
  homes[id].rooms=suiteDetail;
  function quietRoom(x,y,z0,z1,w,h,bathroom=false){
    const ceiling=bathroom?3.121:A?3.542:D?3.429:east?3.375:3.346;
    const mid=(z0+z1)*.5,d=z1-z0,depth=min(.172,h-ceiling-.019);
    const Y=y+ceiling,skin=bathroom?foam:ivory;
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
    b.panel(x,Y-.043,mid,w-.697,.079,d-.688,skin,plaster);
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
   wallPanel(x,y,z-1.606,5.87,h,.379);
   reeds(x+2.931,z,2.91,y,h,PI/2,.175);
   glassWall(x-2.86,z-.029,2.841,y,h,PI/2,false,-1,true);
   reeds(x+1.268,z+1.67,3.188,y,h,0,.179);
   bath(x,y,z);
   const k=room('净室镜灯',x,y,z);
   k.pole([x+1.879,y+1.916,z-1.405],[x+1.879,y+1.916,z-1.362],.621,0x83a6a3,metal,32);
   k.hoop(x+1.879,y+1.916,z-1.326,.643,.029,ivory,light,'z',32);
   k.panel(x-.79,y+1.849,z-1.406,2.391,1.37,.054,ash,wood);
   for(let i=0;i<11;i++)k.panel(x-1.889+.217*i,y+1.849,z-1.362,.113,1.382,.057,cork,wood)
  }
  function suiteBay(x,y,h,w){
   let z=y===2?3.481:1.432;
   let extent=w/2;
   quietRoom(x,y,-.275,A?6.15:4.436,w-.076,h);
   for(let s of [-1,1])returnPier(x+s*extent,y,h,.177,2.092,s);
   for(let sign of [-1,1])glassWall(x+sign*(w/4+.628),6.142,w/2-1.256,y,h,0,true,1,true);
   for(let i of [-1,1]){
    column(x+i*extent,6.125,y,h,.167);
    glassWall(x+i*extent,4.131,4.11,y,h,PI/2,false,i,true)
   }
   if(A||west||x<0)reeds(x+extent*.732,6.565,w*.219,y,A?h:h-.602,0,.201);
   bedroom(x,y,z,w*.683)
  }
  if(A){
   for(let s of [-1,1]){
    let x=s*18.855;
    column(s*24.694,8.687,2,H,.295);column(s*24.694,-8.252,2,H,.295);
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
    column(s*8.518,7.333,high,h,.227)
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
   column(1.7,-6.59,high,h);column(-11.074,-6.414,high,h);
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
   column(-4.65,3.557,loft,h);column(-16.691,3.422,loft,h);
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
  const gx=A?-10.262:east?5.813:west?-7.917:4.856;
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
      const l=v+j*d*.312;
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
    let u=x+s*2.052;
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
    column(4.719*s,8.134,high,h,.175);
    b.panel(4.719*s,high+h/2,8.325,.072,h-.372,.066,brass,metal);
    f.panel(4.719*s,high+h/2,8.363,.035,h-.474,.014,ivory,light)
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
  for(let item of [...home.children]){
   if(['墨迹','水果与法式吐司','浴池水面','浴缸出水','弧形出水','手冲茶雾'].includes(item.name)){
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
