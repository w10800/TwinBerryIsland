// Shared local frame for rides. +Z is the nose. Small fitted parts are merged
// into static vertex-colour batches; only the moving hubs and sails are separate.
function islandVehicles(idx){
 const paint=idx?'#11628a':'#c44042',tip=idx?'#5acdd4':'#ff865b',stripe=idx?'#f4b655':'#f8cc70',
   deep=idx?'#123b59':'#71273a',ivory='#fff0d6',rubber='#17252c',steel='#aebdbb',brass='#dc9851',black='#152737';
 const boxShape=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,12,1),rim=new T.CylinderGeometry(1,1,1,28,1),ball=new T.SphereGeometry(1,18,12);
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x594e49,shininess:39});
 const cloth=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x242220,shininess:17});
 cloth.customProgramCacheKey=()=>'sailCloth';
 cloth.onBeforeCompile=s=>{
  s.uniforms.canvasPattern={value:lut};
  s.vertexShader='varying vec3 restWing;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n restWing=position;');
  s.fragmentShader='varying vec3 restWing;uniform sampler2D canvasPattern;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float weave=texture2D(canvasPattern,restWing.xz*vec2(2.8,.71)).r;
   diffuseColor.rgb*=.936+.125*weave;
  `).replace('#include <opaque_fragment>',`
   float fabric=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
   outgoingLight+=diffuseColor.rgb*(.074+.19*fabric);
   #include <opaque_fragment>`);
 };
 metal.name='Anodised frame';cloth.name='Woven canopy';
 let verts=[],norm=[],tint=[];
 const pos=new V(),q=new T.Quaternion(),m=new T.Matrix4(),normalMat=new T.Matrix3(),v=new V();
 function push(g,hue,p,size,rot=null){
  const c=color(hue),a=g.attributes.position,n=g.attributes.normal;
  m.compose(pos.set(...p),rot||q.identity(),v.set(...size));normalMat.getNormalMatrix(m);
  for(let i=0;i<(g.index||a).count;i++){
   const k=g.index?g.index.getX(i):i;
   v.fromBufferAttribute(a,k).applyMatrix4(m);verts.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,k).applyMatrix3(normalMat).normalize();norm.push(v.x,v.y,v.z);
   tint.push(c.r,c.g,c.b)
  }
 }
 const cube=(p,w,h,d,c,a=0,b=0,r=0)=>push(boxShape,c,p,[w,h,d],q.setFromEuler(new T.Euler(a,b,r)));
 const cap=(p,w,h,d,c)=>push(ball,c,p,[w,h,d]);
 function strut(a,b,r,c,heavy=false){
  const dir=new V().subVectors(new V(...b),new V(...a)),l=dir.length();
  if(l>.000001)push(heavy?rim:cyl,c,a.map((n,i)=>(b[i]+n)/2),[r,l,r],q.setFromUnitVectors(Y,dir.normalize()))
 }
 function ring(p,r,w,c,axis='x'){
  const g=new T.TorusGeometry(r,w,9,38);
  push(g,c,p,[1,1,1],q.setFromEuler(new T.Euler(axis==='y'?PI/2:0,axis==='x'?PI/2:0,0)));g.dispose()
 }
 function quadFace(a,b,c,d,hue){
  const k=color(hue),n=new V().crossVectors(new V(...b).sub(new V(...a)),new V(...c).sub(new V(...a))).normalize();
  for(let pt of [a,b,c,a,c,d]){
   verts.push(...pt);norm.push(n.x,n.y,n.z);tint.push(k.r,k.g,k.b)
  }
 }
 function end(parent,mat=metal){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  let obj=new T.Mesh(g,mat);obj.receiveShadow=true;obj.layers.enable(4);parent.add(obj);
  verts=[];norm=[];tint=[];return obj
 }
 function group(parent){let node=new T.Group();parent.add(node);return node}
 function vehicle(name){
  const root=group(scene),frame=group(root);
  root.name=(idx?'蓝莓':'草莓')+' · '+name;root.visible=false;
  return {root,frame,grip:group(frame)}
 }
 const wing=vehicle('飞行翼'),scooter=vehicle('电动滑板车'),foil=vehicle('电动冲浪板');
 // Twin fabric airfoils with an arched leading edge and individually tensioned cells.
 const wings=[],rotors=[],cabin=wing.frame;
 for(const s of [1,-1]){
  const hinge=group(cabin);hinge.position.y=2.54;wings.push(hinge);
  function sail(f,t,offset=0){
   const x=f*3.98,span=1.33-2.23*pow(f,1.49),depth=2.49-.68*f-1.44*pow(f,5.25);
   const billow=.043*pow(abs(sin(PI*12*f)),.76)*sin(PI*t);
   const y=sin(PI*f)*.259-.164*f+.262*pow(f,8)+.297*sin(PI*t)*(.96-.51*f)-t*(.308-.05*f)+billow;
   return [s*x,y+offset,span-t*depth]
  }
  const pattern=[ivory,ivory,ivory,ivory,ivory,ivory,ivory,ivory,ivory,ivory,ivory,tip,paint,deep];
  const tint=(f,t)=>{
    let band=t-.367*sin(f*2.26)-.061*f;
    if(f>.952)return deep;
    if(f>.904)return stripe;
    if(t<.063)return deep;
    if(t<.116)return stripe;
    if(t>.967)return deep;
    if(t>.919)return paint;
    if(band>.261&&band<.296)return stripe;
    if(band>.302&&band<.491)return paint;
    if(band>=.491&&band<.568)return tip;
    if(f<.064)return tip;
    if(f<.095)return paint;
    return f>.86?tip:pattern[Math.floor(f*12)]
  };
  // The diagonal stripes are evaluated at each end of every spanwise strip,
  // avoiding a stair-step on the sweeping line of the sail.
  function chords(f){
    const start=.367*sin(f*2.26)+.061*f;
    return [0,.059,.116,.171,.21,...[.261,.297,.338,.398,.456,.498,.568].map(b=>clamp(start+b,.217,.918)),.919,.967,1]
  }
  for(let j=0;j<96;j++){
   let a=j/96,b=(j+1)/96,l=chords(a),r=chords(b),mid=chords((a+b)*.5);
   for(let k=0;k<l.length-1;k++){
    let c=tint((a+b)*.5,(mid[k]+mid[k+1])*.5);
    quadFace(sail(a,l[k]),sail(b,r[k]),sail(b,r[k+1]),sail(a,l[k+1]),c)
   }
  }
  end(hinge,cloth);
  for(let j=0;j<=12;j++){
   let f=j/12;
   for(let t=0;t<14;t++){
    strut(sail(f,t/14,.002),sail(f,(t+1)/14,.002),j%3?.006:.012,j%3?'#b58c69':deep)
   }
  }
  for(let j=0;j<36;j++)for(let t of [0,1]){
    strut(sail(j/36,t),sail((j+1)/36,t),t?.014:.032,t?deep:rubber)
  }
  strut([0,-.12,-.1],sail(.67,.369,-.045),.026,steel);
  for(let f of [.32,.69,.93]){
   let hub=sail(f,.46,-.018);cap(hub,.055,.042,.056,brass);
   strut([0,-.51,-.269],hub,.008,steel)
  }
  const loc=sail(.968,.17,.018);
  cap(loc,.076,.052,.085,s>0?'#5ffac7':'#ff4d48');
  end(hinge);
  // Twin shrouded motors and stainless hang straps behind the pilot.
  let centre=[s*.53,1.685,-.53];
  strut([s*.062,1.564,-.25],centre,.049,deep);
  strut([s*.061,2.3,-.11],centre,.023,steel);
  ring(centre,.311,.028,paint,'z');ring([centre[0],centre[1],-.58],.309,.012,brass,'z');
  for(let i=0;i<3;i++){
   let a=i*TAU/3;
   strut([s*.53,1.685,-.478],[s*.53+.314*cos(a),1.685+.314*sin(a),-.528],.013,rubber)
  }
  strut([s*.53,1.685,-.404],[s*.53,1.685,-.59],.081,rubber,true);
  cap([s*.53,1.685,-.595],.076,.076,.037,steel);
  strut([s*.32,1.127,.443],[0,2.43,.426],.022,steel);
  strut([s*.32,1.127,.443],[s*.105,.978,-.248],.012,black);
  strut([s*.13,1.231,-.241],[0,2.37,-.112],.027,rubber);
  strut([s*.11,1.362,-.206],[s*.21,1.406,.086],.026,deep);
  end(cabin);
  let rotor=group(cabin);rotor.position.set(...centre);rotors.push(rotor);
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   cube([cos(a)*.17,sin(a)*.17,0],.24,.029,.019,rubber,.24,0,a)
  }
  end(rotor)
 }
 strut([0,2.47,1.25],[0,2.279,-1.193],.046,black);
 cap([0,2.457,1.318],.119,.086,.17,paint);
 cap([0,1.256,-.232],.231,.334,.134,deep);
 cap([0,1.252,-.307],.173,.271,.079,paint);
 cube([0,1.181,-.378],.23,.038,.024,stripe);
 strut([-.366,1.125,.444],[.366,1.125,.444],.024,rubber);
 strut([-.191,1.125,.444],[.191,1.125,.444],.0255,brass);
 wing.grip.position.set(0,1.127,.445);wing.half=.257;
 end(cabin);
 wing.pose=(t,speed,bank,lift)=>{
  cabin.rotation.set(-.023*min(1,speed/12)+.011*sin(t*2),0,bank*.88,'YXZ');
  for(let i=0;i<2;i++){
   let fold=1-clamp((lift-.38)*.48,0,1);
   let amount=clamp(lift/1.416,0,1);
   amount=amount*amount*(3-2*amount);
   wings[i].scale.set(.055+.945*amount,1,.241+.759*amount);
   wings[i].rotation.z=(i?-1:1)*(.014*sin(3.5*t)+.025*min(1,speed/24)+1.408*fold);
   rotors[i].rotation.z=(i?-1:1)*(t*38+speed*.4)
  }
 };
 // Long-base commuter scooter with ventilated hubs, mudguards and brake leads.
 const wheels=[];
 for(let k of [-1,1]){
  const z=k*.617,node=group(scooter.frame);node.position.set(0,.174,z);wheels.push(node);
  ring([0,0,0],.137,.037,rubber);ring([0,0,0],.118,.014,steel);
  strut([-.037,0,0],[.037,0,0],.071,deep,true);
  for(let i=0;i<10;i++){
   let a=i*TAU/10;strut([0,0,0],[0,.114*cos(a),.114*sin(a)],.008,steel)
  }
  end(node);
  for(let j=0;j<14;j++){
   let at=u=>[0,.174+.19*cos(u*.126-.98),z+.19*sin(u*.126-.98)];
   for(let s of [-1,1])strut([s*.018,...at(j).slice(1)],[s*.018,...at(j+1).slice(1)],.023,paint)
  }
  for(let s of [-1,1]){
   let x=s*.055;
   strut([x,.173,z],[x,.159,k*.372],.026,rubber);
   cap([x,.173,z],.016,.038,.038,brass);
   if(k===1)strut([x,.17,z],[x*.37,.484,.534],.024,deep)
  }
  end(scooter.frame)
 }
 cube([0,.128,-.017],.253,.108,.91,deep);cube([0,.18,-.017],.263,.029,.929,paint);
 cube([0,.197,-.023],.222,.018,.861,rubber);
 for(let j=0;j<11;j++)cube([0,.207,-.398+.074*j],.163,.003,.008,'#3a5159');
 strut([0,.128,.335],[0,.523,.536],.052,steel);
 strut([0,.439,.551],[0,1.25,.388],.039,paint);
 strut([0,.852,.467],[0,1.239,.389],.028,rubber);
 strut([0,1.047,.431],[0,1.11,.417],.043,stripe);
 strut([-.357,1.236,.394],[.357,1.236,.394],.022,steel);
 for(let s of [-1,1]){
   strut([s*.18,1.236,.394],[s*.357,1.236,.394],.027,rubber);
   strut([s*.183,1.219,.395],[s*.313,1.17,.461],.009,steel);
   let last=[s*.181,1.22,.4];
   for(let k=1;k<=12;k++){
    const u=k/12,a=[s*(.182*(1-u)+.069*sin(u*PI)),1.22-.76*u,.4+.174*u+.163*sin(u*PI)];
    strut(last,a,.006,rubber);last=a
   }
 }
 cap([0,1.207,.44],.09,.083,.073,rubber);cap([0,1.207,.494],.074,.066,.04,'#ffefb9');
 strut([0,.311,-.736],[0,.348,-.722],.031,deep);
 cap([0,.333,-.748],.046,.023,.021,'#ff5836');cube([0,1.255,.347],.123,.044,.093,black,.18);
 cube([0,1.278,.343],.096,.003,.067,'#72cbbd',.18);
 end(scooter.frame);scooter.grip.position.set(0,1.235,.394);scooter.half=.268;
 let turn=0,clock=0;
 scooter.pose=(t,speed,bank)=>{
  turn+=speed*clamp(t-clock,0,.127)/.174;clock=t;
  scooter.frame.rotation.z=bank*.337;
  for(let wheel of wheels)wheel.rotation.x=turn
 };
 // Surfboard rails, low rocker, nonslip EVA deck pads and a submerged hydrofoil.
 const edge=(f,k,dy=0)=>{
   let z=f*2.13-1.016,w=.321*pow(max(0,1.-pow(abs(2*f-1),2.6)),.43)*(1.06-.2*f);
   return [w*k,.149+.063*(1-k*k)+.217*pow(f,7)+.078*pow(1-f,6)+dy,z]
 };
 for(let i=0;i<46;i++){
   const a=i/46,b=(i+1)/46;
   for(let j=-7;j<7;j++){
    let l=j/7,r=(j+1)/7;
    let hue=j===-7||j===6?tip:i>36?paint:i===35||i===34?stripe:j>=-1&&j<1?ivory:paint;
    if(i>=6&&i<=30&&abs(j+.5)<5)hue=i%3?rubber:'#263d47';
    quadFace(edge(a,l),edge(b,l),edge(b,r),edge(a,r),hue);
    quadFace(edge(a,l,-.136),edge(a,r,-.136),edge(b,r,-.136),edge(b,l,-.136),ivory)
   }
   for(let s of [-1,1]){
     quadFace(edge(a,s),edge(b,s),edge(b,s,-.136),edge(a,s,-.136),deep);
     strut(edge(a,s,-.031),edge(b,s,-.031),.012,stripe)
   }
 }
 cube([0,-.338,-.498],.071,.81,.201,rubber,-.107);
 strut([0,-.661,-.933],[0,-.661,-.042],.059,deep,true);
 cap([0,-.659,-.18],.558,.038,.148,black);
 cap([0,-.66,-.856],.293,.026,.084,stripe);
 ring([0,-.508,-.76],.104,.023,steel,'z');
 end(foil.frame);
 foil.pose=(t,speed,bank)=>{
   foil.frame.rotation.set(-.031+.018*sin(3.2*t),0,.042*sin(2.7*t)+bank);
   foil.frame.position.y=.018*sin(t*3.6)+clamp(speed/16,0,1)*.13
 };
 for(let g of [boxShape,cyl,rim,ball])g.dispose();
 return {wing,scooter,foil}
}
const transportNames={wing:'飞行翼',scooter:'电动滑板车',foil:'电动冲浪板'};
const fleets=[islandVehicles(0),islandVehicles(1)];

