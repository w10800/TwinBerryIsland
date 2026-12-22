// Small articulated island residents. All details on a rigid part share one mesh.
function makeActor(type){
 const T=THREE,{sin,cos,PI,min,max}=Math,root=new T.Group();
 const [shirt,trim,shorts,skin,hair,accent]=({
  red:['#cf4943','#ffe9bb','#f5d6ae','#e7ac85','#4a2b20','#5d894e'],
  blue:['#3671bd','#c6ebf0','#173454','#e3a479','#2b2427','#f2c665'],
  guide:['#edb840','#fff4d5','#186869','#d7996f','#352728','#da6748'],
  ranger:['#507957','#9db56c','#62462e','#ae6647','#2e241f','#e6c47b'],
  host:['#ebdfbb','#71b4a6','#348779','#eeb78b','#2d1f20','#eb8751'],
  coach:['#184c63','#ff9238','#15344b','#bc7754','#34261a','#ffdc62']
 })[type]||['#32746d','#eee1bd','#203e4a','#d7996f','#332819','#efad47'];
 const guide=type==='guide',host=type==='host',ranger=type==='ranger',coach=type==='coach',red=type==='red',blue=type==='blue',dark='#20232b',white='#fff6dd';
 const cloth=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x242321,shininess:13});
 cloth.customProgramCacheKey=()=> 'islanders';
 cloth.onBeforeCompile=sh=>{
  sh.uniforms.fiber={value:lut};
  sh.vertexShader='varying vec3 wearer;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwearer=position;');
  sh.fragmentShader='uniform sampler2D fiber;varying vec3 wearer;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 coord=wearer.xy+vec2(.71,-.24)*wearer.z;
  vec3 flecks=texture2D(fiber,coord*vec2(2.,3.2)).rgb;
  float clothMix=smoothstep(.012,.10,abs(diffuseColor.g-diffuseColor.r));
  diffuseColor.rgb*=1.+clothMix*(flecks.g-.53)*.21;
  totalEmissiveRadiance+=.086*diffuseColor.rgb;
  `).replace('#include <opaque_fragment>',`
   float rim=pow(1.-max(.0,dot(normalize(vViewPosition),normal)),3.);
   outgoingLight+=rim*vec3(.066,.044,.032)*smoothstep(.04,.94,diffuseColor.r);
   #include <opaque_fragment>
  `)
 };
 // Smooth curved seams while retaining the creases at collars, hats and shoe soles.
 function roundNormals(geom){
  const p=geom.attributes.position,n=geom.attributes.normal,groups=new Map(),old=n.array.slice();
  for(let i=0;i<p.count;i++){
   const key=[p.getX(i),p.getY(i),p.getZ(i)].map(f=>Math.round(f*10000)).join();
   if(!groups.has(key))groups.set(key,[]);groups.get(key).push(i)
  }
  const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
  for(const ids of groups.values())for(const i of ids){
   a.fromArray(old,3*i);d.copy(a);
   for(const j of ids){b.fromArray(old,j*3);if(b.dot(a)>.49)d.add(b)}
   d.normalize();n.setXYZ(i,d.x,d.y,d.z)
  }
 }

 function joint(parent,x,y,z){const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
 let xyz=[],rgb=[];
 function tri(c,...verts){let tint=new T.Color(c);for(let v of verts){xyz.push(...v);rgb.push(tint.r,tint.g,tint.b)}}
 function merge(bone){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();roundNormals(geo);
  const m=new T.Mesh(geo,cloth);m.castShadow=false;m.receiveShadow=true;bone.add(m);xyz=[];rgb=[]
 }
 function loft(x,y,z,sections,c,n=12){
  let ring=null;
  for(let [dy,rx,rz=rx,ox=0,oz=0] of sections){
   const next=[];
   for(let i=0;i<n;i++){let a=PI*2*i/n;next.push([x+ox+rx*sin(a),y+dy,z+oz+rz*cos(a)])}
   if(ring)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    tri(c,ring[i],ring[j],next[i]);tri(c,next[i],ring[j],next[j])
   }
   ring=next
  }
 }
 function oval(x,y,z,rx,ry,rz,c,n=10){loft(x,y,z,[[-ry,0],[-.76*ry,.64*rx,.64*rz],[0,rx,rz],[.76*ry,.64*rx,.64*rz],[ry,0]],c,n)}
 function tube(x,y,z,w,h,d,c,n=10){
  loft(x,y,z,[[0,0],[0,w,d],[h,w,d],[h,0]],c,n)
 }
 function stick(a,b,r,c){
  const u=new T.Vector3(...a),v=new T.Vector3(...b);
  const along=v.clone().sub(u).normalize(),axis=new T.Vector3(Math.abs(along.x)<.88?1:0,Math.abs(along.x)<.88?0:1,0).cross(along).normalize();
  const axis2=along.clone().cross(axis);
  const around=i=>axis.clone().multiplyScalar(r*cos(i*PI/3)).addScaledVector(axis2,r*sin(i*PI/3));
  for(let i=0;i<6;i++){
   let d=around(i),e=around(i+1);
   const a=u.clone().add(d).toArray(),b=u.clone().add(e).toArray(),j=v.clone().add(d).toArray(),k=v.clone().add(e).toArray();
   tri(c,a,b,j);tri(c,j,b,k)
  }
 }
 const hip=joint(root,0,.804,0),chest=joint(hip,0,0,0),head=joint(chest,0,.585,0);
 const arms=[],legs=[];
 // Tapered linen, collar, pocket and two different embroidered fruit badges.
 loft(0,0,0,[[-.07,0],[-.07,.205,.143],[.1,.187,.135],[.386,.231,.14],[.46,.208,.122],[.496,.10,.095],[.5,0]],shirt);
 tube(0,.47,0,.083,.143,.073,skin);
 if(!guide&&!host)tube(0,-.058,0,.211,.024,.149,trim);
 if(guide||host){
  loft(0,0,0,[[-.266,0],[-.265,.266,.186],[.08,.21,.15],[.08,0]],shorts);
  tube(0,.042,0,.223,.046,.16,trim);tube(0,-.257,0,.271,.022,.192,trim)
 }else {
  loft(0,0,0,[[-.136,0],[-.133,.174,.126],[-.061,.196,.14],[-.061,0]],shorts)
 }
 for(let s of [-1,1]){
  tri(trim,[0,.384,.15],[s*.13,.463,.10],[s*.073,.334,.141]);
  tri(trim,[0,.384,.15],[s*.084,.49,.074],[s*.13,.463,.10])
 }
 if(red||blue){
  for(let i=0;i<4;i++)oval(0,.04+.079*i,.144,.009,.01,.006,white,6);
  oval(.111,.292,.123,.053,.054,.014,white);
  if(red){
   loft(.11,.291,.141,[[-.036,0],[-.014,.025,.008],[.013,.034,.008],[.025,.016,.007],[.026,0]],'#ee3640',8);
   for(let j of [-1,0,1])tri(accent,[.11,.309,.148],[.1,.322,.148],[.112+.032*j,.334,.143]);
   for(let [x,y]of [[.121,.295],[.101,.301],[.109,.279]])oval(x,y,.15,.003,.004,.003,white,5)
  }else{
   for(let [x,y] of [[.128,.308],[.105,.281],[.094,.308]])oval(x,y,.143,.021,.022,.011,'#37599c');
   oval(.121,.318,.155,.007,.006,.004,'#aac9ee')
  }
  // Palm-leaf trim around the hem and a patterned back yoke.
  for(let i=0;i<16;i++){
   let a=i*PI/8,pt=(b,h)=>[.206*sin(b),h,.145*cos(b)];
   tri(trim,pt(a-.12,-.027),pt(a,.011),pt(a+.116,.02));
   tri(trim,pt(a-.084,.046),pt(a,.011),pt(a+.12,-.007))
  }
  for(let s of [-1,1])stick([0,.27,-.146],[s*.178,.361,-.093],.013,trim)
 }
 if(coach){
  for(let s of [-1,1]){
   oval(.113*s,.282,.087,.11,.217,.101,trim);
   oval(.106*s,.284,-.09,.113,.2,.091,trim)
  }
  for(let h of [.161,.286])tube(0,h,0,.236,.039,.228,dark)
 }
 if(ranger||guide){
  stick([.155,.465,.106],[.001,.261,.148],.024,ranger?'#6c482e':accent);
  stick([.001,.261,.148],[-.181,.053,.109],.024,ranger?'#6c482e':accent);
  stick([.155,.465,-.108],[.001,.261,-.148],.024,ranger?'#6c482e':accent);
  stick([.001,.261,-.148],[-.181,.053,-.109],.024,ranger?'#6c482e':accent);
  oval(-.16,.094,.093,.106,.097,.06,ranger?trim:'#da6748');
  oval(-.161,.117,.151,.012,.012,.01,white)
 }
 if(host){stick([-.161,.457,.109],[0,.267,.148],.017,trim);stick([0,.267,.148],[.138,.104,.108],.017,trim);oval(.115,.322,.127,.035,.039,.019,accent)}
 if(guide||blue||red||host){
  for(let j of [-1,1])for(let k=0;k<6;k++){
   let a=k*.4+1.9*j,x=j*(.097+.011*k),h=.189+.015*k,r=.145*Math.sqrt(max(.001,1.-Math.pow(x/.218,2.)));
   tri(k%2?trim:white,[x,h,r],[x-.017*cos(a),h+.019,r+.004],[x+.01*j,h+.017,r-.003])
  }
 }
 merge(chest);
 // Faces look down the character's local +Z axis.
 loft(0,0,0,[[-.046,0],[-.03,.12,.121],[.004,.166,.154],[.132,.192,.181],[.236,.178,.163],[.30,.112,.096],[.314,0]],skin,16);
 for(let s of [-1,1]){
  oval(.17*s,.081,0,.035,.048,.039,skin,8);
  oval(.072*s,.115,.165,.016,.023,.012,'#332926',8);
  oval(.068*s,.122,.176,.005,.005,.004,white,6);
  stick([.056*s,.163,.172],[.092*s,.165,.158],.006,hair);
  stick([0,.038,.164],[.033*s,.052,.161],.005,hair);
  if(guide||host)oval(.183*s,.041,.024,.012,.019,.012,accent)
 }
 if(guide||red||host){
   for(let j of [-1,1]){
    oval(.105*j,.076,.144,.027,.0108,.008,'#da8667',10);
    for(let i=0;i<3;i++)oval((.089+.012*i)*j,.089+.004*sin(4*i),.157-.006*i,.002,.002,.002,'#915644',5);
   }
 }
 oval(0,.083,.174,.018,.013,.015,skin,8);
 loft(0,0,0,[[.172,0],[.177,.194,.181,0,-.009],[.249,.198,.184,0,-.01],[.316,.153,.124],[.339,.073,.062],[.34,0]],hair,16);
 oval(0,.139,-.09,.187,.181,.131,hair,14);
 for(let s of [-1,1])oval(s*.166,.186,.012,.034,.094,.103,hair,8);
 if(host||guide||red){
  if(host)oval(0,.275,-.163,.126,.109,.132,hair,12);
  else for(let s of [-1,1])oval(.156*s,.085,-.116,.056,.196,.078,hair,10)
 }
 if(guide||ranger||red){
  let straw=ranger?'#958259':'#f0ce91',r=guide?.364:ranger?.301:.268;
  tube(0,.232,0,r,.025,r*.944,straw,16);
  loft(0,0,0,[[.24,.219,.216],[.344,.19,.18],[.38,.14,.134],[.38,0]],straw);
  tube(0,.26,0,.219,.044,.216,ranger?shorts:shirt);
  if(red||guide)for(let a=0;a<5;a++)oval(.181+cos(1.26*a)*.025,.272+sin(1.26*a)*.025,.135,.022,.023,.017,red?'#eb5f52':white,7)
 }
 if(blue||coach){
  loft(0,0,0,[[.218,.209,.202],[.286,.201,.186],[.335,.146,.134],[.358,0]],shirt);
  oval(0,.218,.168,.197,.018,.151,shirt,14);
  tube(0,.35,0,.031,.022,.03,trim);
  oval(0,.284,.194,.026,.024,.009,trim)
 }
 if(host){
  for(let i=0;i<5;i++)oval(-.17+.032*cos(i*1.256),.23+.032*sin(i*1.256),.086,.025,.023,.022,white,8);
  oval(-.17,.23,.102,.023,.021,.024,'#ffc04f')
 }
 if(guide||ranger||red){
   let r=guide?.364:ranger?.301:.268;
   for(let k=0;k<36;k++){
    let a=2*PI*k/36,b=2*PI*(k+1)/36;
    stick([r*cos(a),.245,r*.944*sin(a)],[r*cos(b),.245,r*.944*sin(b)],.006,'#ab7444');
    if(k%2===0)stick([r*cos(a)*.978,.252,r*.925*sin(a)],[r*cos(b)*.978,.252,r*.925*sin(b)],.003,white)
   }
   for(let k=0;k<3;k++){
    let a=1.34+k*.145;
    for(let j=0;j<4;j++)oval(.222*cos(a)+cos(j*1.57)*.012,.279+.012*sin(j*1.57),.216*sin(a),.009,.009,.008,white,6)
   }
 }
 if(guide||red||host)for(let j of [-1,1])for(let k=0;k<4;k++){
   let off=k*.011;stick([j*(.162-off),.224,.035+off],[j*(.171-off),.15,.068+off],.009,k%2?hair:'#643e32')
 }
 merge(head);
 for(let s of [-1,1]){
  const arm=joint(chest,s*.217,.398,0),elbow=joint(arm,0,-.292,0);
  loft(0,0,0,[[-.303,0],[-.292,.059],[-.165,.077],[.008,.072],[.049,.044],[.05,0]],skin);
  loft(0,0,0,[[-.192,0],[-.192,.091],[0,.087],[.048,.057],[.063,0]],shirt);
  tube(0,-.191,0,.094,.024,.095,trim);
  merge(arm);
  loft(0,0,0,[[-.247,0],[-.243,.048],[-.064,.063],[.015,.058],[.037,0]],skin);
  oval(0,-.277,.012,.052,.079,.062,skin,8);
  oval(-.038*s,-.246,.042,.024,.04,.021,skin,7);
  if(s===1)tube(0,-.225,0,.054,.025,.055,coach?trim:dark);
  if(s===1&&(red||guide||host)){
   for(let i=0;i<10;i++)oval(.054*sin(i*.628),-.20,.054*cos(i*.628),.008,.008,.008,i%2?trim:'#d79047',6)
 }
 merge(elbow);arms.push({arm,elbow,s});
  const thigh=joint(hip,.108*s,-.091,0),knee=joint(thigh,0,-.341,0);
  loft(0,0,0,[[-.36,0],[-.338,.072],[-.19,.083],[0,.09],[.04,0]],skin);
  loft(0,0,0,[[-.22,0],[-.22,.099],[0,.106],[.061,.079],[.068,0]],shorts);
  merge(thigh);
  oval(0,0,0,.071,.076,.069,skin,8);
  loft(0,0,0,[[-.301,0],[-.29,.051],[-.102,.072],[.007,.068],[.044,0]],skin);
  oval(0,-.292,.04,.071,.062,.13,ranger?'#694635':white,9);
  oval(0,-.343,.041,.074,.029,.138,shorts,10);
  oval(0,-.275,.095,.069,.039,.04,shirt,8);
  if(!ranger)for(let j=0;j<3;j++)stick([-.046,-.245-j*.005,.044+j*.026],[.046,-.245-j*.005,.044+j*.026],.004,trim);
  merge(knee);legs.push({thigh,knee,s})
 }
 const phase=['red','blue','guide','ranger','host','coach'].indexOf(type)*.77;
 function pose(t,speed=0,wave=false,mode=''){
  const gait=min(1,max(0,speed*.24)),swim=mode==='游泳',row=mode==='划艇',sit=mode==='休息'||mode==='泡汤',step=t*9.8+phase;
  const breath=sin(t*2+phase),shift=sin(step),ls=Math.abs(shift);
  hip.position.y=swim?1.117+.056*breath:row||sit?.481:.804+.006*breath+.037*ls*gait;
  hip.rotation.x=swim?1.14:0;
  chest.rotation.set(swim?-.23:row?.16*breath:sit?-.13:.052*gait,.103*shift*gait+(row?.35*sin(t*3.8):0),.022*breath);
  head.rotation.set((swim?-.8:0)+.028*breath,.059*sin(t*1.24+phase),.027*breath);
  for(let {thigh,knee,s} of legs){
   const a=s*shift;
   thigh.rotation.x=swim?s*.31*sin(6.3*t):row?-1.39:sit?-1.53:gait*(a*.61-.18);
   knee.rotation.x=swim?.26:row?.59:sit?1.52:.025+max(0,-s*cos(step))*.79*gait;
  }
  for(let {arm,elbow,s} of arms){
   const hello=wave&&s===-1;
   arm.rotation.set(hello?-.4:swim?t*3.4+s*PI*.5:row?-1.16+.32*s*sin(t*3.8):sit?-.69:-s*shift*.54*gait,0,hello?-1.17:swim?.65*s:s*(.107+.032*breath));
   elbow.rotation.set(hello?-.3:row?-.48:swim?-.39:sit?-.78:-.17-gait*.34,0,hello?-1.68+.44*sin(t*10):row?-.49*s:0)
  }
 }
 pose(0);
 return {root,pose}
}
