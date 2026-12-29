// Twinberry Island / KAI — paired, gimballed sightseeing packs.
// Load before vehicles.js. No movement, UI, network, or asset changes.
const Jet10=(()=>{
 const {group,model,phong,canvasTexture}=R8;
 const Ti=0xa1aeae,pearl=0xedece1,carbon=0x253540,lining=0x34424c,ceramic=0xbfc4b9,
  rubber=0x101c25,gold=0xde9952,ink=0x162734,nickel=0xd0d8d3;
 const shell=phong('Kai / bead blasted titanium',0xffffff,57,0x536069,{vertexColors:true});
 shell.customProgramCacheKey=()=>'jet10-titanium';
 shell.onBeforeCompile=sh=>{
  const decl='varying vec3 jetP,jetN;\n';
  sh.vertexShader=decl+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njetP=position;jetN=normal;');
  sh.fragmentShader=decl+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 n10=abs(jetN);
   vec2 uv10=n10.z>n10.y&&n10.z>n10.x?jetP.xy:n10.x>n10.y?jetP.zy:jetP.xz;
   float braid10=step(max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b),.088);
   vec2 mat10=vec2(uv10.x+uv10.y,uv10.x-uv10.y)*182.;
   float dist10=1.-smoothstep(.6,3.3,length(vViewPosition));
   float weave10=.21*sin(3.14159*mat10.x)*cos(3.14159*mat10.y);
   float brush10=sin(uv10.y*1748.+sin(uv10.x*89.)*1.6);
   diffuseColor.rgb*=1.+dist10*mix(.022*brush10,weave10,braid10);
  `).replace('#include <lights_phong_fragment>',`
    #include <lights_phong_fragment>
    material.specularColor*=mix(.77,.22,braid10);
    material.specularShininess=mix(61.,21.,braid10);
  `).replace('#include <opaque_fragment>',`
    float rim10=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
    vec3 env10=reflect(-normalize(vViewPosition),normal);
    float band10=smoothstep(.026,.272,env10.y)*(1.-smoothstep(.47,.693,env10.y));
    float chrome10=mix(.031,.137,step(.237,min(diffuseColor.r,diffuseColor.g)))*(1.-braid10);
    outgoingLight+=chrome10*band10*vec3(.78,.934,1.);
    outgoingLight+=rim10*vec3(.132,.159,.176)*(.44+diffuseColor.rgb)+.054*diffuseColor.rgb;
    #include <opaque_fragment>
  `)
 };
 function graphics(index){
  const tex=canvasTexture(512,768,(p,w,h)=>{
   p.fillStyle='#172d38';p.fillRect(0,0,w,h);
   p.fillStyle=index?'#2cc8d9':'#ff805a';p.fillRect(0,0,w,23);
   // Twin berries, two waves, an island sun. Original little ceramic badge.
   p.strokeStyle='#f4f3e7';p.lineWidth=11;p.beginPath();p.arc(256,181,119,0,TAU);p.stroke();
   for(let j of [-1,1]){p.beginPath();p.arc(256+j*31,164+6*j,31,0,TAU);p.fillStyle=j>0?'#56d4e7':'#ff855e';p.fill()}
   p.fillStyle='#e8df9c';p.beginPath();p.ellipse(260,118,23,9,-.41,0,TAU);p.fill();
   for(let j of [0,1]){
    p.beginPath();p.moveTo(173,218+j*25);p.bezierCurveTo(225,179+j*25,278,255+j*25,339,214+j*25);p.lineWidth=9;p.stroke()
   }
   p.fillStyle='#f3f3e9';p.textAlign='center';p.font='bold 95px Helvetica, sans-serif';p.fillText('K A I',256,406);
   p.font='600 34px Helvetica, sans-serif';p.fillText('T W I N B E R R Y',256,464);
   p.fillStyle='#76a6ac';p.fillRect(44,497,424,4);
   p.fillStyle='#f0c481';p.font='bold 55px Helvetica, sans-serif';p.fillText(index?'T 02   /   海蓝':'T 01   /   珊瑚',256,579);
   p.fillStyle='#a8c6ca';p.font='26px Helvetica, sans-serif';p.fillText('ISLAND  EXCURSIONS',256,632);
   for(let i=0;i<37;i++){const n=4+(i*17%6);p.fillRect(54+i*11,681,n,38)}
  },'双莓岛 · 海风');
  return new T.MeshBasicMaterial({map:tex,side:T.FrontSide})
 }
 // One camera-facing plume and eighteen moving drops per nozzle in a
 // single small dynamic shader. The exhaust axis stays in nozzle space.
 const flowGeometry=(()=>{
  let xyz=[],uv=[],ix=[];
  for(let i=0;i<=18;i++){
   let v=xyz.length/3;
   for(let j of [[-1,0],[1,0],[1,1],[-1,1]]){xyz.push(0,0,0);uv.push(...j,i)}
   ix.push(v,v+1,v+2,v,v+2,v+3)
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('flow',new T.Float32BufferAttribute(uv,3));g.setIndex(ix);return g
 })();
 function exhaust(parent,side,time,thrust){
  let mat=new T.ShaderMaterial({
   uniforms:{jetTime:time,run10:thrust,phase10:{value:side}},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,
   vertexShader:`
    attribute vec3 flow; uniform float jetTime,phase10;uniform vec3 run10;
    varying vec3 v10; varying float glow10;
    void main(){
     vec3 start=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz;
     vec3 along=mat3(modelViewMatrix)*vec3(0.,-1.,0.);
     vec3 side=normalize(cross(along,normalize(-start))+vec3(.00001,0.,0.));
     float id=flow.z,u=flow.y,force=run10.x,t=jetTime;
     float len=.24+.92*force;
     vec3 p;
     if(id<.5){
      float width=.086+.134*u+.043*force*u;
      p=start+along*(len*u-.004)+side*flow.x*width;
      glow10=.95;
     }else{
      float j=fract(sin(17.63*id+phase10*4.3)*43.57);
      float z=fract(j*16.+t*(1.89+1.7*j+force*.81));
      float r=.004+.005*j;
      p=start+along*(len*z*(.47+j*.8)+r*flow.y*3.2)+side*((j-.5)*(.08+.266*z)+flow.x*r);
      p+=normalize(cross(side,along))*.028*cos(id*7.13);
      glow10=(1.-z)*(.34+.5*force);
     }
     v10=flow; gl_Position=projectionMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying vec3 v10; varying float glow10;uniform float jetTime,phase10;uniform vec3 run10;
    void main(){
     float a=v10.x,z=v10.y,force=run10.x;
     if(v10.z>.5){
       float d=dot(vec2(a,z*2.-1.),vec2(a,z*2.-1.));
       gl_FragColor=vec4(mix(vec3(.34,.93,1.),vec3(1.,.632,.219),step(.6,fract(v10.z*.315))),glow10*max(0.,1.-d));return;
     }
     float t=jetTime,thin=.39+.088*sin(z*19.-t*10.+phase10)*sin(z*7.1);
     float r=abs(a+.047*z*sin(z*21.-t*21.+phase10));
     float core=exp(-pow(r/thin,2.)*2.)*exp(-4.9*z);
     float spread=exp(-r*r*3.94)*(1.-smoothstep(.019,1.,z));
     float node=.81+.19*pow(sin(z*22.-t*7.9+phase10),2.);
     vec3 light=mix(vec3(.094,.657,1.),vec3(.113,.9,1.),force);
     light=mix(light,vec3(1.,.57,.193),run10.z*.64*smoothstep(.17,.81,z));
     light=light*spread*node*.87+vec3(.88,1.,1.)*core*2.25;
     float halo=exp(-pow(abs(r-.477+.093*z)*5.4,2.))*(1.-smoothstep(.0,.32+force*.33,z));
     light+=vec3(1.,.427,.088)*halo*(.23+.38*run10.z+.12*run10.y);
     light+=vec3(1.,.537,.084)*exp(-z*15.)*smoothstep(.32,.67,r)*.83;
     gl_FragColor=vec4(light,(1.-smoothstep(.72,1.,r))*(.66+.412*force)*(1.-smoothstep(.71,1.,z)));
    }`
  });
  mat.forceSinglePass=true;
  const o=R8.draw(parent,flowGeometry,mat,'潮汐尾流',false);o.position.y=-.141;o.frustumCulled=false;o.renderOrder=4;
  return o
 }
 function mount(wing,index){
  const {root,frame,grip}=wing;
  const paint=index?0x127aa6:0xdd4939,trim=index?0x4de2df:0xff9662,deep=index?0x144557:0x992d27;
  const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});lamp.name='飞行状态灯';
  root.name=index?'海蓝 · KAI 02':'珊瑚 · KAI 01';
  const k=model(frame,false),micro=group('护网与紧固件',frame),f=model(micro,false);
  const time={value:0},power={value:new V(.41,0,0)},gimbals=[],fans=[],plumes=[];
  const cap=(b,x,y,z,r,h,c,mat=shell,n=24)=>b.disc(x,y,z,r,h,c,mat,n);
  function turned(b,x,y,z,profile,c,n=22,rot=null,mat=shell){
   const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
   b.primitive(g,x,y,z,1,1,1,c,mat,rot);g.dispose()
  }
  // A compound, tapered backplate with continuously varying cross section.
  function fairing(rows,colour){
   const p=(row,i)=>{
    const [y,w,z,r]=row,t=TAU*i/28;
    return [w*Math.sign(cos(t))*pow(abs(cos(t)),.646),y,z+r*Math.sign(sin(t))*pow(abs(sin(t)),.697)]
   };
   for(let j=1;j<rows.length;j++)for(let i=0;i<28;i++){
    k.face(p(rows[j-1],i),p(rows[j],i),p(rows[j],i+1),p(rows[j-1],i+1),Array.isArray(colour)?colour[j-1]:colour,shell)
   }
  }
  fairing([[.923,.042,-.143,.01],[.958,.126,-.166,.055],[1.143,.161,-.176,.062],[1.298,.171,-.174,.067],[1.422,.111,-.124,.046],[1.431,.015,-.127,.006]],carbon);
  fairing([[.967,.037,-.201,.007],[.994,.106,-.225,.055],[1.059,.145,-.236,.063],[1.234,.152,-.234,.071],[1.342,.125,-.211,.069],[1.409,.078,-.176,.04],[1.417,.009,-.171,.011]],[lining,Ti,pearl,pearl,paint,Ti]);
  // Narrow air spine, matte ceramic shoulders and rubber isolation lip.
  k.panel(0,1.193,-.297,.182,.304,.054,rubber,shell,.025);
  k.panel(0,1.199,-.309,.164,.288,.039,Ti,shell,.017);
  k.panel(0,1.202,-.324,.151,.268,.027,lining,shell,.012);
  const brand=R8.draw(micro,new T.PlaneGeometry(.116,.174),graphics(index),'双莓岛 · 航标铭牌',false);
  brand.position.set(0,1.232,-.3381);brand.rotation.y=PI;
  // Live thrust gauge, a lower glow strip with individually tinted cells.
  const display=group('推力表',frame),meter=model(display,false),bars=9;
  for(let j=0;j<bars;j++){
   const x=(j-4)*.014;
   k.panel(x,1.105,-.339,.011,.02,.002,ink,shell);
   meter.panel(x,1.105,-.341,.010,.017,.002,j>6?0xffb848:index?0x5dffff:0x7ffcff,lamp)
  }
  meter.end();const barMesh=display.children[0];
  const barStride=barMesh.geometry.index.count/bars;
  k.panel(0,1.061,-.3,.134,.018,.019,paint,shell,.007);
  // The thumb controls are independent of the engine nacelles. Place each
  // controller relative to the chest and solve the arms to the live grips.
  const controls=[],inputY=0,inputZ=0;
  const P=.225,Q=-.241;
  for(const s of [-1,1]){
   const x=P*s;
   k.panel(s*.142,1.184,-.208,.107,.301,.149,deep,shell,.031);
   k.pole([.121*s,1.276,-.193],[x,1.306,-.229],.036,Ti,shell,10);
   k.pole([.12*s,1.055,-.182],[x,1.05,Q],.034,Ti,shell,10);
   // Curled titanium safety eyelets on the protective shoulder cage.
   k.pipe([[s*.076,1.307,-.296],[s*.122,1.35,-.256],[s*.127,1.418,-.202],[s*.078,1.403,-.177]],.0095,nickel,shell,6,12);
   k.pipe([[s*.078,1.321,-.301],[s*.102,1.261,-.314],[s*.103,1.157,-.309],[s*.084,1.052,-.284]],.009,paint,shell,6,12);
   k.panel(s*.083,1.279,-.323,.009,.064,.007,trim,lamp);
   for(let h of [1.317,1.083])f.pole([s*.066,h,-.334],[s*.066,h,-.342],.004,Ti,shell,6);
   // Split ceramic shrouds, carbon liner, annular intake and stator.
   turned(k,x,0,Q,[[.071,.932],[.081,.956],[.09,1.042],[.09,1.243],[.096,1.286],[.094,1.327],[.073,1.385],[.009,1.422]],rubber);
   turned(k,x,0,Q,[[.089,1.023],[.096,1.04],[.098,1.197],[.094,1.229]],pearl);
   turned(k,x,0,Q,[[.095,1.226],[.1,1.265],[.099,1.343],[.086,1.391],[.057,1.419],[.004,1.43]],paint,28);
   cap(k,x,1.056,Q,.098,.036,paint);
   cap(k,x,1.219,Q,.097,.012,nickel);
   cap(k,x,1.082,Q,.0978,.006,Ti);
   cap(k,x,1.031,Q,.096,.007,gold);
   // Rear intake faces the chase camera, with full impeller and crossed guard.
   const Y=1.308,Z=-.305;
   k.pole([x,Y,Z+.029],[x,Y,Z-.017],.091,carbon,shell,32);
   k.hoop(x,Y,Z-.016,.085,.0068,nickel,shell,'z',28);
   k.hoop(x,Y,Z-.023,.078,.0035,trim,lamp,'z',24);
   const fan=group('进气叶轮',frame,x,Y,Z-.019),blade=model(fan,false);
   for(let i=0;i<12;i++){
    const t=i*TAU/12,p=(r,s,d)=>[r*cos(t+s),r*sin(t+s),d];
    blade.face(p(.015,0,0),p(.073,.36,-.001),p(.074,.625,.003),p(.017,.631,.002),i%2?Ti:0x506068,shell)
   }
   blade.end();fans.push(fan);
   f.pole([x,Y,Z-.016],[x,Y,Z-.034],.019,Ti,shell,16);
   f.pole([x,Y,Z-.034],[x,Y,Z-.036],.009,gold,shell,6);
   for(let l=0;l<8;l++){
    const t=l*TAU/8,u=x+.084*cos(t),v=Y+.084*sin(t);
    f.pole([u,v,Z-.021],[u,v,Z-.025],.0039,Ti,shell,6)
   }
   for(let l=-4;l<=4;l++){
    let dx=l*.0146,h=sqrt(.0748**2-dx*dx);
    f.pole([x+dx,Y+h,Z-.028],[x+dx,Y-h,Z-.028],.0018,lining,shell,4);
    if(!(l%2))f.pole([x+h,Y+dx,Z-.029],[x-h,Y+dx,Z-.029],.0016,lining,shell,4)
   }
   for(let l=0;l<5;l++){
    let y=1.114+.019*l;
    k.panel(x,y,Q-.096,.088,.012,.012,ink,shell,0,[.24,0,0]);
    f.panel(x,y-.005,Q-.103,.085,.002,.005,Ti,shell)
   }
   for(let i=0;i<6;i++)cap(f,x,.961+i*.011,Q,.093+i*.0005,.005,i%2?ceramic:Ti,shell,20);
   for(let side of [-1,1])k.pole([x+s*.047,1.058,Q-.087*side],[x+s*.047,1.219,Q-.087*side],.0045,Ti,shell,6);
   k.panel(x+.096*s,1.15,Q,.01,.102,.044,deep,shell);
   f.panel(x+.102*s,1.15,Q,.003,.073,.014,trim,lamp);
   // Formed cheek plates lock onto the two retaining bands.
   for(let h of [1.104,1.201]){
    f.pole([x+.092*s,h,Q],[x+.104*s,h,Q],.006,Ti,shell,6)
   }
   for(let i=0;i<5;i++){
    const t=i*.103-.206;
    const u=x+s*.097*cos(t),v=Q+.097*sin(t);
    f.panel(u,1.256,v,.018,.032,.004,pearl,shell,0,[.06,-s*t,-s*.32])
   }
   k.pipe([[x+s*.071,1.339,Q-.063],[x+s*.077,1.399,Q-.013],[x+s*.069,1.389,Q+.058],[x+s*.072,1.232,Q+.066]],.0062,Ti,shell,6,9);
   cap(f,x,1.352,Q,.098,.007,deep,shell,22);
   // Dual-axis nozzle mounted below the fixed cooling ring.
   const joint=group('矢量环',frame,x,.938,Q),j=model(joint,false);
   turned(j,0,0,0,[[.056,.023],[.067,-.016],[.062,-.047],[.074,-.085],[.08,-.124],[.075,-.142],[.061,-.141],[.045,-.067]],Ti,24);
   turned(j,0,0,0,[[.067,-.031],[.073,-.055],[.078,-.094],[.079,-.106]],ceramic,20);
   cap(j,0,-.119,0,.082,.012,rubber);cap(j,0,-.133,0,.078,.011,gold);
   cap(j,0,-.139,0,.062,.003,0xa6fcff,lamp);
   for(let i=0;i<12;i++){
    let t=i*TAU/12;
    j.panel(.077*cos(t),-.08,.077*sin(t),.003,.049,.011,Ti,shell,0,[0,-t,.091])
   }
   cap(j,0,-.043,0,.072,.007,deep,shell,20);
   cap(j,0,-.108,0,.081,.008,Ti,shell,20);
   for(let z of [-1,1])j.pole([0,-.006,.05*z],[0,-.006,.073*z],.021,gold,shell,10);
   j.end();plumes.push(exhaust(joint,s,time,power));gimbals.push(joint);
  }
  // Webbing follows the two different shirt contours; front buckles stay
  // clear of the collar. The belt has its own elliptical cross section.
  const w=index?1.115:1,dz=index?.011:0;
  for(let s of [-1,1]){
   const strap=[
    [.111,1.311,-.146],[.115,1.39,-.104],[.112,1.44,-.049],[.112,1.466,-.006],
    [.109,1.453,.046],[.104,1.415,.09],[.102,1.365,.12],[.102,1.306,.14],
    [.104,1.267,.145],[.109,1.203,.128],[.116,1.121,.098],[.122,1.05,.091],
    [.14,1.013,.045],[.153,1.022,-.041],[.134,1.046,-.118]
   ];
   const point=(i,u,l=0)=>{
    let [x,y,z]=strap[i],t=clamp((y-1.38)/.075,0,1);
    return [s*(w*x+u),y+l*t,z*w+dz+Math.sign(z)*((l-u*.67)*(1-t))]
   };
   for(let i=1;i<strap.length;i++){
    const band=(a,b,c,h,batch)=>batch.face(point(i-1,a,h),point(i-1,b,h),point(i,b,h),point(i,a,h),c,shell);
    band(-.025,.025,carbon,0,k);
    band(-.016,.016,lining,.002,f);
    band(-.021,-.017,trim,.004,f);
    band(.016,.021,ceramic,.004,f)
   }
   for(let j of [7,10]){
    let [u,y,z]=point(j,0,.008);
    k.panel(u,y,z,.065,.049,.026,Ti,shell,.006,[j===7?-.13:.103,s*.481,0]);
    f.panel(u+.002*s,y,z+.014,.051,.027,.012,ink,shell,0,[0,s*.481,0]);
    f.panel(u+.006*s,y,z+.021,.025,.012,.006,paint,shell,0,[0,s*.481,0])
   }
   const handle=group('手持推力控制器',grip),lever=model(handle,false),X=0;
   controls[s<0?1:0]=handle;
   // A curved hand guard rests towards the fingers, leaving the wrists
   // and the outside of the hands visible to the following camera.
   lever.pole([X-.057,inputY,inputZ],[X+.057,inputY,inputZ],.018,rubber,shell,10);
   // Thumb throttle and offset knuckle bow wrap the existing grasp target.
   lever.pole([X-s*.032,inputY+.006,inputZ],[X-s*.057,inputY+.049,inputZ+.016],.0185,lining,shell,10);
   lever.pole([X-s*.058,inputY+.047,inputZ+.016],[X-s*.064,inputY+.061,inputZ+.021],.021,Ti,shell,12);
   lever.pole([X-s*.064,inputY+.061,inputZ+.021],[X-s*.065,inputY+.065,inputZ+.022],.014,trim,lamp,10);
   lever.pipe([[X+s*.052,inputY,inputZ],[X+s*.045,inputY+.016,inputZ+.044],[X-s*.005,inputY+.027,inputZ+.061],[X-s*.064,inputY+.023,inputZ+.051],[X-s*.079,inputY+.017,inputZ+.035],[X-s*.058,inputY,inputZ]],.0074,paint,shell,6,12);
   lever.pole([X+s*.038,inputY,inputZ],[X+s*.064,inputY,inputZ],.024,paint,shell,10);
   lever.pole([X-s*.034,inputY,inputZ],[X-s*.062,inputY,inputZ],.023,Ti,shell,10);
   lever.pole([X-s*.049,inputY+.018,inputZ],[X-s*.049,inputY+.027,inputZ],.009,trim,lamp,8);
   for(let j=0;j<5;j++){
    let u=X+(j-2)*.013;
    lever.pole([u-.001,inputY,inputZ],[u+.001,inputY,inputZ],.018,lining,shell,8)
   }
   lever.end()
  }
  for(let i=0;i<34;i++){
   const point=(j,h)=>[.178*w*sin(TAU*j/34),1.026+h,dz+.141*w*cos(TAU*j/34)];
   k.face(point(i,-.024),point(i,.024),point(i+1,.024),point(i+1,-.024),carbon,shell)
  }
  const buckle=dz+.14*w;
  k.panel(0,1.026,buckle+.009,.119,.061,.028,Ti,shell,.011);
  k.panel(0,1.026,buckle+.024,.086,.046,.009,lining,shell);
  f.panel(0,1.026,buckle+.031,.044,.026,.009,paint,shell);
  k.panel(0,1.247,.161*w+dz,.196,.024,.013,carbon,shell);
  k.panel(0,1.247,.17*w+dz,.059,.034,.014,Ti,shell);
  f.panel(0,1.247,.18*w+dz,.034,.023,.008,paint,shell);
  k.end();f.end();
  frame.traverse(o=>{
   if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial)o.layers.enable(4)
  });
  // Relative transform from the chest's rest pivot. Reusing the existing
  // two-link IK and grip ensures the local and remote hands agree.
  const offset=new T.Matrix4(),localM=new T.Matrix4();
  wing.controls=controls;
  wing.pose=(t,speed=0,bank=0,lift=3)=>{
   time.value=t;wing.open=clamp(lift,0,3)
  };
  const restPose=new T.Matrix4(),grips=[.901,1].map(handScale=>[1,-1].map(sign=>{
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(1.43,sign*PI*.5,0,'YXZ'));
    m.setPosition(-sign*.045*handScale,-.094*handScale,-.008*handScale);
    return m.scale(new V(handScale,.887*handScale,.887*handScale))
  }));
  let open=1,previous=-1;
  wing.fit=(avatar,t,speed=0,bank=0,vy=0)=>{
   const blue=avatar.type==='blue',bind=casts[avatar.type].joints,localGrips=grips[+blue];
   offset.makeTranslation(-bind[1][0],-bind[1][1],-bind[1][2]);
   const bones=avatar.bones,hip=bones[0],chest=bones[1];
   const run=clamp(speed/25,0,1),fast=clamp((speed-21)/21,0,1),up=clamp(vy/11,-1,1);
   const roll=clamp(bank,-.4,.4),load=clamp(.401+.216*run+.225*fast+.244*up+.071*abs(roll),.19,1);
   time.value=t;power.value.set(load,run,clamp(fast+.48*max(0,up),0,1));
   const bob=.005*sin(2.81*t+index),angle=.033+.142*run+.046*fast-.021*up;
   // Banking a full-height root around the floor sweeps the pack into
   // the wall beside a door. Roll around the pelvis instead.
   avatar.root.rotation.z=0;
   hip.position.set(0,bind[0][1]+.037+bob,0);hip.rotation.set(angle*.39,0,roll*.082);
   chest.rotation.set(angle*.61,0,.008*sin(1.9*t));
   bones[2].rotation.x=-angle*.334;bones[3].rotation.x=-angle*.508+.022*sin(t*1.96);
   for(let i=0;i<2;i++){
    const s=i?-1:1,j=7+i*6,phase=t*2.1+i*PI+index;
    bones[j].rotation.set(-.118+.143*run+.036*sin(phase),s*.035,s*.012);
    bones[j+1].rotation.set(.296+.217*run+.044*cos(phase),0,0);
    bones[j+2].rotation.set(.108-.131*run,0,.026*s);
    const joint=gimbals[i],splay=(i?1:-1)*(.073+.055*run);
    joint.rotation.set(.069+.111*run+.046*fast-.053*up+.022*roll*s+.006*sin(phase),0,splay-.151*roll,'ZXY');
    fans[i].rotation.z=s*t*(14.+load*39.)
   }
   root.updateWorldMatrix(true,false);chest.updateWorldMatrix(true,false);
   localM.copy(root.matrixWorld).invert().multiply(chest.matrixWorld).multiply(offset);
   localM.decompose(frame.position,frame.quaternion,frame.scale);
   // Fold the arms on approach to a narrow doorway, without expanding
   // the collision capsule or losing the pilot's ability to slip through.
   const p=root.position,nearWall=solidAtFoot(p.x,p.z,p.y+.784,.668,.817,false);
   const elapsed=t-previous;previous=t;
   if(nearWall)open=0;
   else open=elapsed<0||elapsed>.48?1:1.-(1.-open)*Math.exp(-elapsed*9.7);
   let width=(blue?.261:.244)+open*(.269-.028*fast+.005*cos(t*2.4));
   wing.half=width;
   for(let i=0;i<2;i++){
      const s=i?-1:1,stick=controls[i];
      const swing=.007*sin(t*2.31+i*PI)+s*roll*.107;
      stick.position.set(s*(width+open*(s*roll*.026)),
           1.11+open*(-.086+.033*run+.027*up+swing),
           .244+open*(-.123+.046*run-.024*up-s*.087*roll));
      avatar.rowWith(stick,0,i,0,0,1,open);
      // Bind the controller to the solved wrist, not to the abstract
      // target used for the reach. Thus its axis follows the knuckles.
      const wrist=bones[6+6*i];
      wrist.updateWorldMatrix(true,false);
      restPose.copy(grip.matrixWorld).invert().multiply(wrist.matrixWorld).multiply(localGrips[i]);
      restPose.decompose(stick.position,stick.quaternion,stick.scale)
   }
   // Keep the tiny parts and fan rotors out of distant peer views.
   const dist2=cam.position.distanceToSquared(root.position),near=dist2<21*21;
   micro.visible=near;display.visible=near;
   for(let i=0;i<2;i++){fans[i].visible=near;plumes[i].visible=dist2<108*108}
   barMesh.geometry.setDrawRange(0,barStride*max(1,Math.round(load*bars)));
   lamp.color.setScalar(.88+.49*load)
  };
  return wing
 }
 return {mount}
})();
