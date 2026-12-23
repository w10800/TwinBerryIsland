// Articulated adult figures in metres. Mesh strips keep joint seams and fabric folds smooth.
function makeActor(type){
 const T=THREE,{sin,cos,PI,min,max,sqrt,pow,abs}=Math,TAU=2*PI,root=new T.Group();
 const [shirt,trim,shorts,skin,hair,accent,scale]=({
  red:['#c14144','#fce2be','#f6dec1','#e9b18b','#422921','#6b9360',.99],
  blue:['#2864a4','#d3e9ed','#203956','#d69f75','#251b1a','#e6b76c',1.045],
  guide:['#dda347','#fff6d6','#266d6c','#d79b73','#311f1b','#a94a35',.975],
  ranger:['#5c7855','#bfc6a3','#694d38','#b4754d','#33241d','#d4ae52',1.032],
  host:['#f2ebce','#277979','#80b0a6','#e4a37c','#281813','#ce663d',.966],
  coach:['#1d505d','#db6233','#1a3740','#ab6d49','#26191a','#f3ce9f',1.028]
 })[type];
 root.scale.setScalar(scale);
 const guide=type==='guide',host=type==='host',ranger=type==='ranger',coach=type==='coach',red=type==='red',blue=type==='blue';
 const lady=guide||host||red,hat=guide||ranger||red,cap=coach||blue;
 const gold='#d8a552',white='#fff6e2',sole='#453328',brow='#3b2119',taupe='#ab7654';
 const tint=(a,k)=>new T.Color(a).multiplyScalar(k);
 const shadeSkin=tint(skin,.77),hairshine=tint(hair,1.6);
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x1e1914,shininess:18});
 const fabricTex=typeof islandTextures!=='undefined'&&islandTextures.fabric||null;
 mat.customProgramCacheKey=()=> 'islanders5-'+(fabricTex?'cloth':'fiber');
 mat.onBeforeCompile=sh=>{
  sh.uniforms.fiber={value:lut};sh.uniforms.textile={value:fabricTex||lut};
  sh.vertexShader='attribute float materialID;varying vec3 wearer;varying float surfaceType;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwearer=position;surfaceType=materialID;');
  sh.fragmentShader='uniform sampler2D fiber,textile;varying vec3 wearer;varying float surfaceType;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st=wearer.xy+vec2(.50,-.21)*wearer.z;
   vec3 fleck=texture2D(fiber,st*vec2(1.23,1.83)).rgb;
   if(surfaceType>.5&&surfaceType<1.5){
    float tex=texture2D(textile,st*3.57).g;
    diffuseColor.rgb*=.86+tex*.28+.24*(fleck.g-.5);
   }
   if(surfaceType>1.5&&surfaceType<2.5)diffuseColor.rgb*=.79+.47*fleck.r;
   if(surfaceType>2.5)diffuseColor.rgb*=.89+.22*texture2D(fiber,st*vec2(4.,.24)).g;
   totalEmissiveRadiance+=.038*diffuseColor.rgb;
  `).replace('#include <opaque_fragment>',`
   float rim=pow(1.-max(.0,dot(normalize(vViewPosition),normal)),3.);
   outgoingLight+=rim*vec3(.046,.030,.018)*smoothstep(.04,.94,diffuseColor.r);
   if(surfaceType<.5){
    outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.02,.88,.83),.15);
    outgoingLight+=diffuseColor.rgb*vec3(.23,.102,.042)*rim;
   }
   #include <opaque_fragment>
  `)
 };
 const joint=(parent,x,y,z)=>{let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a};
 let xyz=[],rgb=[],mats=[],indices=[];
 function vertex(pt,c,id=1,f=1){let u=xyz.length/3;xyz.push(...pt);rgb.push(c.r*f,c.g*f,c.b*f);mats.push(id);return u}
 function merged(bone){
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setAttribute('materialID',new T.Float32BufferAttribute(mats,1));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=false;mesh.receiveShadow=true;bone.add(mesh);
  xyz=[];indices=[];rgb=[];mats=[]
 }
 function strip(r0,r1,wrap=true){let n=r0.length;for(let i=0;i<(wrap?n:n-1);i++){
   let j=(i+1)%n;indices.push(r0[i],r0[j],r1[i],r1[i],r0[j],r1[j])
 }}
 function loft(x,y,z,sections,c,n=18,id=1,morph=null){
  let ring=null;const base=new T.Color(c);
  for(let [dy,rx,rz=rx,ox=0,oz=0,f=1] of sections){
   const next=[];
   for(let i=0;i<n;i++){
    let a=TAU*i/n;
    const q=[x+ox+max(rx,.00002)*sin(a),y+dy,z+oz+max(rz,.00002)*cos(a)];
    const k=morph?morph(q,dy,a):1;
    next.push(vertex(q,base,id,f*k))
   }
   if(ring)strip(ring,next);
   ring=next
  }
 }
 function ball(x,y,z,rx,ry,rz,c,n=10,id=1){
  const pts=[];for(let i=0;i<=6;i++){let a=(i/6-.5)*PI;pts.push([sin(a)*ry,rx*cos(a),rz*cos(a),0,0,.84+.16*i/6])}
  loft(x,y,z,pts,c,n,id)
 }
 function sleeve(path,width,c,id=1,n=6){
  let last,base=new T.Color(c);
  let frame;
  for(let i=0;i<path.length;i++){
   let p=new T.Vector3(...path[i]),f=new T.Vector3(...path[min(i+1,path.length-1)]).sub(new T.Vector3(...path[max(0,i-1)])).normalize();
   if(!frame)frame=new T.Vector3(abs(f.x)<.84?1:0,abs(f.x)<.84?0:1,0);
   let U=new T.Vector3().crossVectors(f,frame).normalize();frame.crossVectors(U,f).normalize();
   let r=typeof width==='number'?width:width[i],ring=[];
   for(let j=0;j<n;j++){let a=TAU*j/n,q=p.clone().addScaledVector(U,r*sin(a)).addScaledVector(frame,r*cos(a));ring.push(vertex(q.toArray(),base,id))}
   if(last)strip(last,ring);last=ring
  }
 }
 function patch(pts,c){
  let v=pts.map(p=>vertex(p,new T.Color(c)));for(let i=2;i<v.length;i++) indices.push(v[0],v[i-1],v[i])
 }
 function ridge(q,y,a){let v=sin(11*a+y*4)+.49*cos(17*a-6*y)+.23*sin(31*a-y*9);
  q[0]+=.0025*sin(a)*v;q[2]+=.0028*cos(a)*v;return .94+.053*v}
 const phase=['red','blue','guide','ranger','host','coach'].indexOf(type)*.93;
 const hip=joint(root,0,.94,0),chest=joint(hip,0,0,0),head=joint(chest,0,.683,.017);
 const arms=[],legs=[];
 const w=lady?.936:1.04,shoulder=lady?.171:.19;
 // A shaped waist and folds gathering below the natural waist.
 const cut=lady?[[.056,0],[.057,.15,.11],[.082,.155,.116],[.103,.151,.109],[.14,.164,.117],[.145,.157,.114],[.181,.155,.111],[.227,.16,.118],[.288,.177,.127],[.334,.185,.135],[.369,.189,.133],[.409,.193,.127],[.453,.20,.109],[.469,.189,.095],[.482,.157,.087],[.508,.083,.075],[.512,.061,.054],[.511,0]]:[[-.037,.169,.125,0,-.003,.61],[-.031,.181,.135],[.001,.173,.131],[.05,.158,.12],[.103,.151,.109],[.14,.164,.117],[.145,.157,.114],[.181,.155,.111],[.227,.16,.118],[.288,.177,.127],[.334,.185,.135],[.369,.189,.133],[.409,.193,.127],[.453,.20,.109],[.469,.189,.095],[.482,.157,.087],[.508,.083,.075],[.512,.061,.054],[.511,0]];
 const wrinkles=(q,y,a)=>{
  let k=ridge(q,y,a),b=sin(9*a+y*6)*.004*min(1,(.51-y)*10);
  q[0]=q[0]*w+b*sin(a);
  let bust=lady?.021*Math.exp(-Math.pow((y-.34)/.091,2)):.009;
  q[2]+=b*cos(a)+max(0,cos(a))*bust;
  return k*(.89+.11*max(0.,cos(a)))*(1.-max(0,.5-y)*.14);
 };
 loft(0,0,0,cut,shirt,36,1,wrinkles);
 loft(0,0,0,[[.445,.081,.081],[.482,.067,.069],[.538,.053,.056,0,.005,.79],[.589,.051,.063,0,.004,.68],[.637,.056,.071,0,.01,.58],[.643,0]],skin,20,0);
 const sash=host?trim:ranger?taupe:guide?'#ebbe74':tint(shirt,.73);
 loft(0,0,0,[[.046,.164,.13],[.061,.165,.131],[.103,.162,.122],[.11,.149*w,.109]],sash,32);
 let fabric,neutral;
 if(lady){
  merged(chest);
  // Flared wrap skirt, pleated hem, a thin woven border.
  const pleats=(q,y,a)=>{let f=sin(a*22.+y*4.)*.56+cos(a*13.-y*5.)*.46,b=.004-.021*y;
   q[0]+=sin(a)*f*b;q[2]+=cos(a)*f*b;q[1]+=b*cos(a*4.-.67)*.74;return .92+f*.116};
  const L=host?.406:red?.225:.294;
  loft(0,0,0,[[-L,0],[-L,.245,.181],[-L+.016,.247,.182],[-L+.04,.243,.176],[-L*.58,.213,.158],[-.051,.202,.147],[.018,.188,.138],[.060,.161,.125],[.076,.142,.108],[.078,0]],shorts,44,1,pleats);
  loft(0,0,0,[[-L+.017,.249,.184],[-L+.032,.247,.181]],trim,44,1,pleats);
  loft(0,0,0,[[-L+.043,.244,.177],[-L+.049,.244,.177]],trim,44,1,pleats);
  merged(hip);fabric=hip.children[hip.children.length-1].geometry.attributes.position;neutral=fabric.array.slice()
 }else{
  loft(0,0,0,[[-.128,0],[-.1,.157,.106],[-.076,.18,.128],[-.009,.181,.136],[.049,.154,.112]],shorts,28,1,ridge)
 }
 for(let s of [-1,1]){
  let collar=[[0,.37,.164],[s*.064,.49,.101],[s*.119,.461,.112],[s*.087,.366,.148],[s*.043,.332,.154]];
  patch(collar,trim);
  patch([[0,.37,.164],[s*.064,.49,.101],[0,.489,.108]],tint(shirt,.48));
  
  sleeve([[s*.055,.49,.068],[s*.073,.51,.025],[s*.064,.514,-.018],[0,.515,-.073]],.012,trim)
 }
 if(red||blue){
  for(let i=0;i<5;i++){let u=i*.059+.129;ball(0,u,.132+.023*i/4,.006,.007,.003,trim,6)}
  const cx=.084,cz=lady?.147:.131;
  ball(cx,.312,cz,.035,.035,.006,white);
  if(red){
   loft(cx,.312,cz+.007,[[-.024,0],[-.013,.014,.005],[.008,.022,.005],[.015,.011,.005],[.018,0]],'#e12c3f',8);
   for(let j of [-1,0,1])patch([[cx,.322,cz+.013],[cx-.009,.329,cz+.013],[cx+.022*j,.337,cz+.012]],accent);
   for(let j of [-1,0,1])ball(cx+j*.01,.309+.005*abs(j),cz+.014,.002,.002,.002,white,6)
  }else{
   for(let [x,y] of [[.012,-.007],[-.013,-.007],[0,.013]]){ball(cx+x,.312+y,cz+.008,.013,.013,.005,'#355184',9);ball(cx+x+.004,.316+y,cz+.013,.003,.003,.002,'#a2d1e9',6)}
  }
 }
 if(host){
  sleeve([[-.083,.46,.126],[0,.344,.165],[.088,.18,.109],[.124,.09,.071]],.009,trim);
  for(let k=0;k<5;k++)ball(.11+.014*cos(k*TAU/5),.32+.014*sin(k*TAU/5),.13,.011,.011,.008,accent,6)
 }
 if(guide||ranger){
  const strap=[[.141,.47,.097],[.088,.41,.134],[0,.321,.166],[-.076,.19,.108],[-.153,.063,.088]];
  sleeve(strap,.013,ranger?taupe:accent);
  sleeve([[.14,.47,.097],[.152,.48,.026],[.139,.47,-.094],[0,.27,-.131],[-.152,.07,-.081]],.014,accent);
  loft(-.15,.036,.08,[[-.099,0],[-.09,.087,.041],[-.023,.099,.057],[.055,.086,.049],[.063,0]],ranger?taupe:accent);
  sleeve([[-.237,.054,.107],[-.19,.029,.13],[-.15,.02,.14],[-.11,.033,.133],[-.076,.059,.107]],.004,gold);
  ball(-.152,.034,.141,.012,.012,.006,gold,9)
 }
 if(coach){
  for(let s of [-1,1]){
   ball(s*.102,.279,.116,.096,.184,.063,trim,16);
   ball(s*.099,.288,-.106,.093,.192,.059,trim,13);
  }
  for(let y of [.2,.307])loft(0,y,0,[[0,.219,.218],[.025,.219,.218]],'#1c2e36',20);
 }
 merged(chest);

 // Morph the cheeks, brow and jaw directly on the head rather than using a sphere.
 let H=lady?.96:1;
 const face=[[-.115,0,0,0,.05,.60],[-.111,.024,.028,0,.048,.79],[-.104,.039,.042,0,.042,.86],[-.084,.058,.061,0,.024,.96],[-.062,.066,.078,0,.011],[-.042,.072,.085,0,.005],[-.026,.077,.089,0,.003],[-.009,.078,.090,0,0],[.007,.078,.094],[.021,.078,.097],[.048,.08,.096],[.068,.079,.089],[.09,.070,.076],[.108,.051,.054],[.119,.028,.035],[.124,0]];
 loft(0,0,0,face,skin,40,0,(p,y,a)=>{
  const x=abs(p[0]);p[0]*=H;
  let shadow=1;
  if(cos(a)>.0){
   const bump=(a,b,w,h)=>Math.exp(-((x-a)**2/(w*w)+(y-b)**2/(h*h)));
   const socket=bump(.032,.002,.019,.012),cheek=bump(.038,-.029,.031,.022);
   p[2]+=.008*cheek-.006*socket+.004*bump(.015,-.06,.026,.016);
   shadow-=.22*socket;
  }
  return shadow*(hat||cap?.79+.16*cos(19*(y+.059)):.965)
 });
 // Eyelids, lashes, softly shaped brows and irises are placed over the upper cheek.
 for(let s of [-1,1]){
  ball(.073*s,-.02,-.002,.015,.028,.017,skin,10,0);
  ball(.081*s,-.018,.004,.007,.018,.012,shadeSkin,8,0);
  if(lady){
   ball(.079*s,-.047,.006,.005,.007,.005,gold);
   if(guide||red)sleeve([[.08*s,-.048,.006],[.083*s,-.062,.006],[.076*s,-.065,.008],[.074*s,-.053,.007]],.0016,gold)
  }
  const ep=u=>[s*(.014+u*.032),.001+.002*u,.093-.015*u-.002*u*u];
  const eyelid=(u,v)=>{let q=ep(u);q[1]+=sin(PI*u)*v;q[2]+=.0011*sin(PI*u);return q};
  let upper=[],lower=[];
  for(let i=0;i<9;i++){let u=i/8,a=eyelid(u,.0054),b=eyelid(u,-.0048);upper.push(a);lower.push(b)}
  patch([...upper,...lower.reverse()], '#deccbd');
  ball(s*.029,.002,.0878,.0052,.0058,.0029,'#4b3022',9,0);
  ball(s*.028,.001,.0901,.0035,.0042,.0015,'#261b19',8,0);
  ball(s*.029+.0018,.004,.0918,.0012,.0012,.001,white,5);
  sleeve(upper,[.0002,.0009,.0012,.0016,.0016,.0018,.0019,.0012,.0002],brow,3);
  sleeve(lower,.00066,shadeSkin,0);
  sleeve([[s*.012,.016,.096],[s*.023,.019,.095],[s*.039,.021,.088],[s*.048,.018,.080],[s*.052,.015,.076]],[.001,.0024,.0021,.0014,.00024],hair,3,7);
 }
 loft(0,0,0,[[-.046,0,0,0,.091],[-.041,.012,.008,0,.095,.74],[-.035,.011,.011,0,.097],[-.029,.009,.011,0,.096],[-.019,.007,.007,0,.093],[.008,.006,.002,0,.090],[.018,.005,.004,0,.092]],skin,16,0);
 for(let s of [-1,1]){
  ball(s*.01,-.037,.094,.0074,.0061,.007,tint(skin,.946),8,0);
  ball(s*.007,-.041,.102,.0038,.0014,.0011,'#73442f',6,0);
  const lip=lady?'#b35a4d':'#955341';
  sleeve([[0,-.059,.096],[.008*s,-.058,.095],[.018*s,-.057,.092],[.025*s,-.054,.087],[.03*s,-.051,.084]],[.0027,.0037,.0028,.0017,.00055],lip,0,8);
  sleeve([[0,-.064,.096],[.009*s,-.063,.095],[.022*s,-.058,.090]],[.0036,.0034,.0002],lady?'#d98269':'#b96e57',0,8);
  sleeve([[0,-.061,.099],[.012*s,-.060,.096],[.023*s,-.056,.089],[.028*s,-.053,.084]],[.0013,.0014,.00092,.00027],brow,0);
 }
 // Multiple hair locks and a brushed part underneath each hat.
 loft(0,0,0,[[.049,.082,.099,0,-.003],[.079,.087,.094,0,-.003],[.114,.064,.074,0,-.011],[.129,.038,.05,0,-.012],[.135,0]],hair,24,3);
 ball(0,.024,-.053,.085,.107,.069,hair,18,3);
 for(let side of [-1,1]){
  ball(.077*side,.035,.007,.012,.056,.053,hair,12,3);
  for(let j=0;j<7;j++){
   let sign=(k)=>side*k;const o=j*.005;
   sleeve([[sign(.007+o),.112,.033],[sign(.045+o*.48),.078,.075],[sign(.065+o*.59),.038,.057-o],[sign(.074+o*.37),.006,.023-o*.68]],[.006,.015,.010,.002],j%3?hair:hairshine,3);
  }
  if(lady&&!host){
   for(let j=0;j<9;j++){
    let x=.066-j*.007,z=(guide?.014:.021)*sin(j*1.74),l=.053+.031*cos(j*3);
    sleeve([[side*x,.042,-.053],[side*(x+.022),-.011,-.058+z],[side*(x+.019),-.077,-.061+z],[side*(x+.024),-.127-l*.61,-.063+z],[side*(x-.011),-.15-l,-.041+z]],[.013,.023,.021,.016,.002],j%2?hair:tint(hair,1.22),3)
   }
  }
 }
 if(host){
  ball(0,.085,-.104,.064,.062,.071,hair,15,3);
  for(let j=0;j<5;j++)ball(-.083+.013*cos(1.256*j),.051+.013*sin(1.256*j),.042,.01,.012,.008,white);
  ball(-.083,.051,.05,.009,.009,.01,gold,7)
 }
 if(hat){
  let r=guide?.193:ranger?.165:.177,shade=ranger?'#947853':'#dbb87c';
  const hatBend=(p,y,a)=>{p[1]+=sin(2*a+.28)*.007+.004*cos(5*a);return 1};
  loft(0,0,0,[[.052,.087,.097],[.057,r,r],[.063,r,r],[.066,.084,.099]],shade,44,2,hatBend);
  loft(0,0,0,[[.060,.103,.114],[.109,.094,.109],[.137,.089,.095],[.144,.079,.085],[.135,.064,.077],[.129,.0]],shade,28,2);
  loft(0,0,0,[[.062,.106,.117],[.085,.104,.114]],ranger?shorts:shirt,32);
  loft(0,0,0,[[.055,r+.001,r+.001],[.06,r+.001,r+.001]],taupe,44,2,hatBend);
  for(let k=0;k<5;k++)ball(.075+.01*cos(k*TAU/5),.075+.01*sin(k*TAU/5),.079,.007,.008,.007,red?trim:white,6);
  ball(.075,.075,.082,.006,.006,.007,gold)
 }
 if(cap){
  loft(0,0,0,[[.043,.098,.117],[.083,.103,.118],[.127,.082,.082],[.141,.0]],shirt,24,1,ridge);
  ball(0,.046,.107,.090,.006,.073,shirt,24);
  ball(0,.135,0,.014,.007,.014,trim,9);
  ball(0,.077,.117,.016,.013,.005,trim,9)
 }
 merged(head);
 for(let s of [-1,1]){
  const arm=joint(chest,s*shoulder,.415,0),elbow=joint(arm,0,-.296,0);
  loft(0,0,0,[[-.323,0],[-.314,.032,.039],[-.289,.043,.044],[-.212,.049,.054],[-.148,.055,.066],[-.04,.06,.057],[.018,.051,.047],[.042,0]],skin,14,0);
  loft(0,0,0,[[-.183,0],[-.182,.073,.086],[-.149,.076,.082],[-.108,.067,.087],[-.066,.075,.084],[.004,.072,.073],[.035,.056,.061],[.057,.017,.029],[.058,0]],shirt,18,1,ridge);
  loft(0,0,0,[[-.185,.078,.088],[-.178,.076,.09],[-.168,.079,.087]],trim,18);
  merged(arm);
  loft(0,0,0,[[-.256,0],[-.244,.028,.033],[-.225,.029,.031],[-.184,.031,.035],[-.111,.038,.046],[-.064,.043,.053],[-.017,.042,.047],[.023,.037,.037],[.036,0]],skin,15,0);
  loft(0,0,0,[[-.338,0],[-.33,.015,.036],[-.308,.022,.042],[-.274,.019,.042],[-.246,.022,.033],[-.226,.018,.029]],skin,12,0);
  for(let i=0;i<4;i++){
   let z=-.029+.019*i,len=[.051,.072,.079,.067][i];
   sleeve([[0,-.31,z],[.002*s,-.339-len*.16,z],[0,-.342-len*.57,z],[-.011*s,-.326-len,z+.003],[-.013*s,-.326-len,z+.003]],[.009,.0088,.008,.0071,.0014],skin,0,7)
  }
  sleeve([[-.012*s,-.273,.029],[-.016*s,-.293,.054],[-.02*s,-.329,.059],[-.018*s,-.336,.056]],[.014,.012,.009,.001],skin,0,8);
  if(s===1){
   loft(0,0,0,[[-.227,.033,.035],[-.209,.034,.038]],lady?gold:'#54392b',14,2);
   ball(.033,-.218,.003,.006,.016,.016,'#48575a',10)
  }
  merged(elbow);arms.push({arm,elbow,s});
  const thigh=joint(hip,.089*s,-.034,0),knee=joint(thigh,0,-.424,.009),foot=joint(knee,0,-.405,-.010);
  loft(0,0,0,[[-.459,.022,.032],[-.438,.053,.056],[-.4,.062,.071],[-.313,.063,.074],[-.189,.074,.087],[-.162,.068,.078],[-.156,.0]],skin,16,0);
  if(lady){
   loft(0,0,0,[[-.164,.066,.08],[-.052,.071,.086],[.041,.046,.073],[.05,0]],shorts,14);
  }else{
   loft(0,0,0,[[-.277,0],[-.273,.09,.112],[-.258,.092,.117],[-.205,.09,.114],[-.116,.096,.131],[-.08,.097,.14],[.034,.095,.124],[.051,0]],shorts,19,1,ridge);
   loft(0,0,0,[[-.273,.094,.116],[-.265,.095,.117]],tint(shorts,1.24),19)
  }
  merged(thigh);
  loft(0,0,0,[[-.434,.02,.025],[-.404,.036,.047],[-.349,.032,.038,0,-.009],[-.297,.037,.049,0,-.011],[-.201,.046,.061,0,-.014],[-.128,.058,.07,0,-.017],[-.093,.059,.065,0,-.012],[-.053,.054,.061],[-.016,.056,.064],[.014,.051,.061],[.043,0]],skin,15,0);
  merged(knee);
  const boot=ranger?'#72503a':lady?'#e8c389':'#f2e6d6';
  loft(0,0,0,[[-.058,.05,.119,0,.058],[-.044,.057,.136,0,.068],[-.021,.055,.13,0,.067],[.003,.048,.097,0,.031],[.025,.048,.078,0,.007],[.031,.04,.055],[.024,0]],boot,17);
  loft(0,0,0,[[-.079,0],[-.076,.055,.137,0,.067],[-.057,.059,.14,0,.067],[-.047,.056,.137,0,.068]],sole,18);
  for(let j=0;j<4;j++){
   let d=.057+j*.016,y=.019-j*.006;
   sleeve([[-.031,y-.011,d],[0,y+.004,d],[.031,y-.011,d]],.0031,white)
  }
  sleeve([[-.048,-.04,.106],[-.037,-.038,.16],[0,-.033,.179],[.037,-.038,.16],[.048,-.04,.106]],.0044,trim);
  merged(foot);legs.push({thigh,knee,foot,s})
 }

 let gaitClock=phase,previous=-1,hand=0;
 function pose(t,speed=0,wave=false,mode=''){
  let dt=previous<0?1/60:min(.12,max(.0,t-previous));previous=t;
  const run=min(1,max(0,(speed-4.)*.33)),stride=min(1,max(0,speed*.29)),swim=mode==='游泳',row=mode==='划艇',sit=mode==='休息'||mode==='泡汤';
  const breath=sin(2*t+phase),shift=sin(.97*t+phase);
  hand+=((wave?1:0)-hand)*(1-Math.exp(-10*dt));
  gaitClock+=dt*(5.9+2.95*stride+2.86*run);const st=sin(gaitClock),cs=cos(gaitClock);
  hip.position.y=swim?1.155+.046*breath:row||sit?.493:.942+.002*breath+(.009-.036*st*st)*stride+.023*run;
  hip.position.x=swim||sit||row?0:(.013*shift*(1-stride)+.018*cs*stride);
  hip.rotation.set(swim?1.18:0,swim?.11*breath:st*.081*stride,.022*cs*stride);
  chest.rotation.set(swim?-.27:row?.16*breath:sit?-.12:.02+.037*stride+.087*run+.006*breath,(row?.29*sin(t*3.8):-.182*st*stride)+.027*shift,.023*breath-.025*cs*stride);
  if(fabric){
   
   for(let i=0;i<fabric.count;i++){
    const x=neutral[i*3],y=neutral[i*3+1],z=neutral[i*3+2];
    const L=Math.max(0.,-y-.026),bow=st*stride;
    
    let vz=z+L*bow*max(-1.,min(1.,-x*12.))*.40+Math.sign(z)*L*stride*.36+.13*L*stride;
    let vy=y;
    if((row||sit||swim)&&y<0){
     const q=Math.min(1,-y*6),phi=(row?1.27:sit?1.49:-.32)*q;
     vz=cos(phi)*z-sin(phi)*y;vy=cos(phi)*y+sin(phi)*z;
    }
    fabric.setXYZ(i,x,vy,vz)
   }
   fabric.needsUpdate=true;
  }
  head.rotation.set((swim?-.76:0)+.032*breath,.066*sin(t*1.35+phase)+.104*st*stride,.042*shift-.078*hand);
  for(let {thigh,knee,foot,s} of legs){
   let swing=max(0,-s*cs),a=s*st;
   thigh.rotation.set(swim?s*.33*sin(6*t):row?-1.39:sit?-1.51:stride*(a*(.39+.11*run)-.081-.23*swing)*(lady?.79:1),s*.057,s*(sit?.165:.015));
   knee.rotation.x=swim?.26:row?.56:sit?1.49:.052+swing*stride*(.78+.31*run);
   foot.rotation.x=swim?.54:row?.21:sit?.05:stride*(.20*swing-.25*a);
  }
  for(let {arm,elbow,s} of arms){
   let k=s===-1?hand:0,a=s*st;
   let rotation=swim?t*3.6+s*PI*.5:row?-1.21+.29*s*sin(t*3.8):sit?-.67:-a*(.42+.18*run)*stride+.082+.028*shift;
   arm.rotation.set(rotation*(1-k)-.38*k,0,swim?.65*s:s*(.126+.018*breath+.097*stride+1.15*k));
   elbow.rotation.set((row?-.64:swim?-.43:sit?-.79:-.23-.12*stride-.70*run-.02*shift)*(1-k)-.21*k,0,s*(k*(1.67+.371*sin(t*10))+(row?.46:-.047)))
  }
 }
 pose(0);
 return {root,pose}
}

