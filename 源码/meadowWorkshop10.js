// The five meadows share a local frame. The park owns platform, route,
// LOD switches and POIs. Only the hand-made exhibits below move.
function MeadowWorkshop10(ctx){
 'use strict';
 const {lot,m,fine:f,far:d,at,group,box}=ctx,i=lot.index;
 const {sin,cos,hypot,abs,PI,min,max,atan2}=Math,tau=2*PI,B=[-1,1];
 const {oak,brushed:metal,plain,travertine:stone,luminous:lit,wool,softGlass:glass,shadedGlass:shade,hash}=R8;
 const rice=0xf7f2de,slip=0xdccdb4,iron=0x203642,ink=0x243455,sky=0x6eb4ce,celadon=0x74b5b7,lapis=0x3162a1,
  gold=0xbf9862,cedar=0xb28658,bran=0x79523d,clay=0xaf6350,berry=0xc85750,sun=0xffdfa9,ice=0xbbe8f6;
 const [title,desc,surface,work,seat,actionZ,sx,sz]=[
  ['溪月陶场','在陶轮上拉高、收口并为一只手制花器选釉，绕到窑边看烧色。','stone','拉坯上釉','窑边茶歇',.03,6.28,2.56],
  ['晴岚织廊','为山纹小毯逐行选线，投梭织出六道独一无二的彩纹。','wood','织一幅山纹','坐看织廊',.23,-6.18,2.27],
  ['镜羽取景台','对准滑过林隙的折纸飞鸟，等它进入铜环再按快门。','wood','飞羽追焦','望远观山',1.13,3.479,2.39],
  ['赤礁风旋园','转动三层弯曲风叶，让金色翼尖依次对齐，启动整座风雕。','grass','校准风雕','风叶下小坐',2.074,-7.41,3.712],
  ['青藤木版社','对版、选墨、压印，亲手套出远山、松林和落日三层版画。','stone','山景套印','林下看画',.143,7.11,2.831]
 ][i];
 const actions=[],views=[],view=(id,eye,target,fov)=>views.push({id,eye,target,fov});
 function act(x,z,label,fn){
  actions.push({x,y:0,z,r:1.724,label});ctx.action(x,0,z,1.724,label,fn)
 }
 let eye,target,FOV;
 function focus(e,q,v){eye=e;target=q;FOV=v;view('hands',e,q,v)}
 function lens(e,q,v,s){
  const p=at(...e),a=at(...q),dx=a.x-p.x,dz=a.z-p.z;
  Trips.camera(p.x,p.y,p.z,atan2(dx,-dz)+s.pan,atan2(a.y-p.y,hypot(dx,dz))+s.tilt,v)
 }
 function rail(g,p,q,w,h,color,mat=metal){
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
  g.panel((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,hypot(dx,dy,dz),h,w,color,mat,0,[0,-atan2(dz,dx),atan2(dy,hypot(dx,dz))])
 }
 function blockPart(g,x,y,z,w,h,l,c,M=stone,tag='wall',angle=0){
  g.panel(x,y+h/2,z,w,h,l,c,M,0,[0,angle,0]);box(x,z,w,l,y,y+h,tag,angle)
 }
 function mast(x,z,h,r=.121,c=cedar){
  m.disc(x,h/2,z,r,h,c,oak,10);box(x,z,2*r,2*r,0,h,'post');
  f.disc(x,.177,z,r+.032,.354,iron,metal,10);
  for(let y of [.332,h-.331])f.disc(x,y,z,r+.041,.058,gold,metal,10)
 }
 function vase(g,x,y,z,points,c,M=plain,n=15){
  const geo=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n);
  g.primitive(geo,x,y,z,1,1,1,c,M);geo.dispose()
 }
 function mobile(x,y,z,name,draw){
  const root=R8.group(name,group,x,y,z),b=R8.model(root,false);
  draw(b);b.end();return root
 }
 // Variable roof height is represented by the same two triangles used
 // by Skins10. The underside is kept clear of the entry and every action.
 function canopy(nx,nz,pt,depth,palette,wrap=false){
  const add=ctx.skin(depth),low=p=>[p[0],p[1]-depth,p[2]];
  const edge=(a,b)=>{m.face(a,b,low(b),low(a),gold,metal);rail(f,low(a),low(b),.058,.036,sun,lit)};
  for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
   const a=pt(j/nx,k/nz),b=pt((j+1)/nx,k/nz),c=pt((j+1)/nx,(k+1)/nz),e=pt(j/nx,(k+1)/nz);
   const [C,M]=palette(j,k);
   m.face(a,b,c,e,C,M);
   if(!M.transparent)m.face(low(e),low(c),low(b),low(a),i===1?slip:cedar,i===1?wool:oak);
   d.face(a,b,c,e,M.transparent?sky:C,plain);add(a,b,c,e);
   if(!k)edge(a,b);if(k===nz-1)edge(c,e);
   if(!wrap){if(!j)edge(a,e);if(j===nx-1)edge(b,c)}
   if(!(j%2))rail(f,low(a),low(e),.107,.136,bran,oak)
  }
 }
 function foliage(x,z,h,c=0x548176){
  vase(f,x,0,z,[[.247,0],[.362,.341],[.327,.619],[.356,.656],[.297,.656]],i%2?0xb7936a:0xbccac8,stone,12);
  box(x,z,.624,.624,0,.663,'plant');
  f.disc(x,.627,z,.329,.024,bran,oak,12);
  for(let k=0;k<31;k++){
   const a=k*2.399,r=.35+.43*hash(k,18),q=h*(.55+.451*hash(k,26));
   const p=t=>[x+t*r*cos(a),.58+q*(1.79*t-.88*t*t),z+t*r*sin(a)];
   const root=p(0),tip=p(1),v=p(.55);
   for(let s of B)f.face(root,[v[0]+s*.131*sin(a),v[1]-.137,v[2]-s*.131*cos(a)],tip,v,k%4?c:0x84a583,plain)
  }
 }
 function drop(x,h,z,l){
  const y=h-l;
  f.panel(x,h-l*.5,z,.014,l,.014,iron,metal);
  vase(f,x,y,z,[[.127,0],[.154,.16],[.121,.325],[.037,.381]],sun,lit,12);
  f.disc(x,y+.385,z,.082,.05,gold,metal,12);
  for(let j=0;j<7;j++)f.panel(x+.149*cos(tau*j/7),y+.171,z+.149*sin(tau*j/7),.016,.343,.016,bronze,metal)
 }
 const bronze=0x86694a;
 function bench(){
  const x=sx,z=sz+1.256,r=i===2?-.26:i===3?.312:0;
  // Local -Z faces the workshop. The seat eye remains behind the sill.
  const pt=(u,h,v)=>[x+cos(r)*u+sin(r)*v,h,z+cos(r)*v-sin(r)*u];
  for(let a of B){
   const [u,,v]=pt(1.379*a,0,0);
   blockPart(m,u,0,v,.23,.421,.679,iron,metal,'seat',r);
   const p=pt(1.379*a,.296,.306),q=pt(1.379*a,1.044,.419);
   rail(f,p,q,.064,.083,bronze)
  }
  box(x,z,3.48,.936,0,.914,'seat',r);
  for(let j=0;j<6;j++)rail(m,pt(-1.722,.456,-.312+.116*j),pt(1.722,.456,-.312+.116*j),.106,.093,cedar,oak);
  for(let j=0;j<3;j++)rail(f,pt(-1.67,.688+j*.139,.326+j*.037),pt(1.67,.688+j*.139,.326+j*.037),.079,.118,cedar,oak);
  for(let a of B)f.panel(...pt(a*.767,.549,-.029),1.477,.102,.574,i===1?0xc98463:0x87afc5,wool,.044,[0,r,0]);
  const e=pt(0,1.273,-.035),q=i===2?[0,2.288,-1.581]:[0,i===3?3.11:1.428,-1.837];
  view('seat',e,q,62);
  act(sx,sz,seat,()=>{
   let zoom=0;
   const refresh=()=>Trips.status(seat,'拖动环顾 · 变焦看景 · 起身返回');
   Trips.begin({title,kind:'rest9',buttons:[
    ['KeyQ',()=>zoom?'广角':'拉近',()=>{zoom=1-zoom;refresh()}],['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave()]],
    enter:refresh,lens(){lens(e,q,zoom?23:62,this)}
   })
  })
 }
 function trestle(x,z,w,h,l,c=cedar){
  blockPart(m,x,h-.118,z,w,.118,l,c,oak,'desk');
  box(x,z,w-.188,l-.116,0,h-.117,'desk');
  for(let a of B){
   for(let b of B){
    rail(m,[x+a*(w/2-.206),.041,z+l*b*.428],[x+a*(w/2-.356),h-.111,z+b*l*.283],.108,.132,bran,oak);
    f.panel(x+a*(w/2-.206),.071,z+l*b*.422,.129,.123,.131,bronze,metal)
   }
   f.panel(x,h-.082,z+a*l*.5,w-.031,.026,.017,gold,metal);
   f.panel(x,h-.202,z+a*l*.373,w-.421,.182,.071,bran,oak)
  }
 }
 // All stages are ordinary Trips controls. State is kept on the physical
 // exhibit until the next visit; no account, room or save is touched.
 let start;
 // The interaction object must also fit between the edges of a tall
 // phone display. The press is viewed from the high side of its roof.
 function workLens(s){
  if(innerWidth>=innerHeight||i===0)return lens(eye,target,FOV,s);
  const alt=[null,[.071,1.817,3.472],[0,1.883,3.746],[0,4.831,8.691],[-.668,4.169,.323]][i];
  lens(alt,target,67,s)
 }
 function game(make){
  start=()=>{
   const buttons=[],s={kind:'meadowWorkshop',title:work,done:false,buttons,
    lens(){workLens(this)}};
   const render=(line,hint,progress)=>Trips.status(line,hint,progress);
   const done=line=>{s.done=true;render(line,'拖动欣赏 · F 留影 · R 重玩 · E 离开',1)};
   const add=(key,label,fn)=>buttons.push([key,label,()=>{if(!s.done)fn()},key==='Space'?'main':'']);
   const reset=make(s,add,render,done);
   s.enter=()=>{s.done=false;reset()};
   buttons.push(['KeyR','重来',s.enter],['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave()]);
   Trips.begin(s)
  }
 }
 // Mutable exhibits opt out of the scene's half-float packing. Geometry
 // and its buffers are allocated once; moving a tool never allocates a mesh.
 function dynamic(geo,name,x,y,z,mat){
  const colors=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3);
  colors.setUsage(T.DynamicDrawUsage);geo.setAttribute('color',colors);
  const obj=R8.draw(group,geo,mat,name,false);obj.position.set(x,y,z);obj.userData.keepFloats=true;
  return obj
 }
 function clayYard(){
  const z=-1.417;
  // Crescent kiln court. The south quadrant lifts into a high skylight,
  // leaving a round oculus through both roof and collision layer.
  function arch(t,v){
   const a=t*tau,r=1.579+v*5.861;
   return [-1.71+r*cos(a),5.542-1.93*v+.872*cos(a-.83)+.16*sin(3*a),-1.76+.817*r*sin(a)]
  }
  canopy(32,3,arch,.189,(j,k)=>k===0?[0xb9dfea,glass]:[j%4?0x537680:0x74929b,metal],true);
  for(let j of [0,2,5,7,9,11]){
   const p=arch(j/12,.922);
   mast(p[0],p[2],p[1]-.124,.155);
   d.panel(p[0],p[1]/2,p[2],.247,p[1],.247,bronze);
   for(let q of B)rail(f,[p[0],p[1]-1.11,p[2]],arch(j/12+q*.026,.922),.128,.147,cedar,oak)
  }
  // Rounded, corbelled stoneware kiln and small offset flue.
  const kx=-5.91,kz=-2.284;
  const shape=[[1.57,0],[1.644,.463],[1.593,1.739],[1.408,2.117],[.993,2.614],[.397,2.84],[.352,3.537],[.297,3.532]];
  vase(m,kx,0,kz,shape,clay,stone,26);vase(d,kx,0,kz,shape,clay,plain,8);
  box(kx,kz,2.972,2.975,0,2.733,'kiln');box(kx,kz,.746,.718,2.73,3.546);
  for(let j=0;j<12;j++){
   const y=.151+j*.195,r=y<1.71?1.638:y<2.1?1.608-(y-1.71)*.456:1.43-(y-2.1)*.816;
   f.disc(kx,y,kz,r,.035,j%4===0?bronze:0x834736,j%4===0?metal:stone,28)
  }
  const Z=kz+1.694;
  f.panel(kx,.814,Z,1.447,1.274,.187,iron,metal);
  for(let j=0;j<23;j++){
   const a=j*PI/22;
   f.panel(kx+.812*cos(a),1.037+.724*sin(a),Z,.108,.334,.319,j%3?slip:cedar,stone,0,[0,0,a-PI/2])
  }
  for(let a of B)f.panel(kx+a*.814,.558,Z,.247,1.073,.349,slip,stone);
  for(let j=0;j<9;j++){
   const h=.197+hash(26,j)*.623;
   f.panel(kx+(j-4)*.118,.387+h/2,Z+.102,.089,h,.042,j%3?0xff9341:0xffb75a,lit,0,[0,0,.132*sin(j)])
  }
  f.panel(kx,.259,Z+.102,1.783,.184,.629,0x504136,stone);
  for(let j=0;j<6;j++)f.panel(kx+(j-2.5)*.194,.829,Z+.151,.029,.997,.033,bronze,metal);
  trestle(0,z,3.21,.789,1.314);
  m.disc(0,.869,z,.527,.162,iron,metal,22);
  f.disc(0,.979,z,.497,.061,gold,metal,29);
  for(let a of B){
   vase(f,a*.916,.79,z,[[.158,0],[.174,.209],[.189,.243],[.167,.243],[.153,.038]],celadon,metal,16);
   for(let j=-1;j<=1;j++)rail(f,[a*.916,.84,z],[a*.916+.151*j,1.27+.084*cos(j),z+.157*sin(j)],.036,.059,cedar,oak)
  }
  // Hollow vessel with a rolled lip, foot ring and variable shoulder.
  const curve=[[.001,0],[.122,0],[.132,.024],[.128,.05],[.211,.134],[.254,.282],[.249,.39],[.18,.498],[.122,.537],[.102,.59],[.105,.663],[.121,.678],[.108,.691],[.09,.675],[.083,.598],[.108,.558],[.163,.477],[.225,.381],[.232,.282],[.186,.148],[.114,.074],[.001,.074]];
  const geo=new T.LatheGeometry(curve.map(p=>new T.Vector2(...p)),48),pot=dynamic(geo,'成形中的坯',0,1.011,z,metal);
  const paint=(raise,neck,glaze)=>{
   const pos=geo.attributes.position,color=geo.attributes.color,col=new T.Color();
   for(let j=0;j<pos.count;j++){
    const k=j%curve.length,[r,h]=curve[k],t=clamp((h-.346)/.209,0,1),a=tau*Math.floor(j/curve.length)/48;
    const w=r*(1.03+.097*cos(8*a)*sin(h*4))*(1+t*neck*.211);
    pos.setXYZ(j,w*sin(a),h*raise,w*cos(a));
    col.set(glaze<0?0xc78168:[3,7,10,12].includes(k)?gold:[0x79c2bd,0x365794,0xd8c7ac][glaze]);
    color.setXYZ(j,col.r,col.g,col.b)
   }
   pos.needsUpdate=color.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
  };
  paint(1,0,0);
  for(let j=0;j<3;j++){
   const h=.713+.833*j;
   blockPart(f,1.718,h-.102,-4.631,4.94,.102,.819,cedar,oak);
   for(let k=0;k<6;k++){
    const x=-.283+.79*k,t=.614+.383*hash(k,j+21),r=.887+.229*cos(k*3);
    vase(f,x,h,-4.631,[[.129,0],[.142,.063],[.276*r,.273*t],[.221*r,.417*t],[.121,.521*t],[.137,.571*t],[.108,.571*t]], [rice,lapis,celadon,0x994d42][(k+j)%4],metal,14)
   }
  }
  for(let x of [-.726,4.137])mast(x,-4.634,2.924,.096);
  box(1.718,-4.631,4.949,.82,0,2.968);
  // Real wall feet and shelf brackets avoid a floating rack from the back.
  for(let x of [-.726,4.137])for(let h of [.713,1.546,2.379]){
   rail(f,[x,h-.338,-4.68],[x,h-.113,-4.254],.061,.069,gold)
  }
  foliage(-8.941,1.386,1.78);foliage(4.998,-3.623,1.44);
  focus([.38,1.681,-.148],[0,1.341,z],47);
  game((s,add,show,finish)=>{
   let step,p,values;
   const names=[['矮钵','圆瓶','长瓶'],['细颈','直口','敞口'],['溪青','山蓝','牙白']];
   function draw(){
    values[step]=p;
    paint([.611,1,1.312][values[0]],values[1]-1,values[2]);
    show(['拉坯','修口','上釉'][step]+' · '+names[step][p],'左右调整，确认保留这一步',step/3)
   }
   const change=t=>{p=(p+t+3)%3;draw()};
   add('KeyA','上一款',()=>change(-1));add('KeyD','下一款',()=>change(1));
   add('Space',()=>['定高','定口','烧成'][step]||'成器',()=>{
    if(++step===3){finish('烧成 · '+[2,1,0].map(n=>names[n][values[n]]).join(''));return}
    p=step===1?1:0;draw()
   });
   s.tick=dt=>{pot.rotation.y+=dt*(s.done?.43:2.62)};
   return ()=>{step=0;p=1;values=[1,1,-1];draw()}
  })
 }
 function loomHall(){
  // Two rolls of stretched sailcloth over a long indigo trellis.
  const roof=(u,v)=>[-9.97+u*19.94,3.409+1.613*sin(tau*u-.39)**2+.441*v,-6.38+v*8.661];
  canopy(24,2,roof,.127,(j,k)=>[j%6<2?0x656ca2:0xf1d9b9,wool]);
  for(let j of [1,7,13,19,23])for(let k of [0,1]){
   const [x,h,z]=roof((k&&j===7?3:j)/24,k);
   if(k&&abs(x)<2.3)continue;
   mast(x,z,h-.077,.162,bran);
   d.panel(x,h/2,z,.199,h,.199,bran);
   const p=roof(j/24,.511);if(!k)drop(p[0],p[1]-.101,p[2],1.104)
  }
  const z=-1.622;
  for(let x of [-1.61,1.61]){
   blockPart(m,x,0,z,.139,2.712,.236,bran,oak);
   f.panel(x,.114,z,.255,.208,1.51,cedar,oak);
   for(let s of B)rail(f,[x,.173,z+s*.646],[x,1.182,z],.071,.096,cedar,oak)
  }
  for(let h of [.573,2.478]){
   m.pole([-1.886,h,z],[1.886,h,z],.112,cedar,oak,13);
   for(let x of B)f.pole([x*1.716,h,z],[x*1.782,h,z],.148,gold,metal)
  }
  for(let j=0;j<73;j++)f.panel((j-36)*.038,1.532,z,.015,1.943,.019,j%4?slip:rice,wool);
  const plane=new T.PlaneGeometry(2.754,1.698,36,18),mat=plane.toNonIndexed(),cloth=dynamic(mat,'经纬',0,1.526,z+.048,wool);
  plane.dispose();
  const thread=mobile(0,.721,z+.183,'木梭',b=>{
   b.panel(0,0,0,.451,.084,.132,cedar,oak);
   b.panel(0,.004,.063,.241,.072,.041,slip,wool);
   for(let a of B)b.panel(.218*a,0,0,.151,.051,.089,gold,metal,0,[0,a*.261,0])
  });
  function weave(rows){
   const attr=mat.attributes.color,C=new T.Color();
   for(let j=0;j<18*36;j++){
    const y=17-Math.floor(j/36),x=j%36,col=rows[Math.floor(y/3)],peak=abs(x%12-6);
    C.set(col==null?0xa8a3a0:peak===y%6||peak===(y+1)%6?rice:y%3===0?0xac7864:[0x2d5484,0xe0974b,0xb94557][col]);
    for(let l=0;l<6;l++)attr.setXYZ(j*6+l,C.r,C.g,C.b)
   }
   attr.needsUpdate=true;mat.setDrawRange((6-rows.length)*648,rows.length*648)
  }
  weave([2,1,0,0,2,1]);
  for(let s of B){
   trestle(5.741*s,-3.892,4.807,.912,1.343);
   for(let j=0;j<9;j++){
    const x=5.741*s+(j-4)*.484;
    f.disc(x,1.16,-3.911,.163,.402,[0xe1a378,lapis,rice,0xa64860][j%4],wool,14);
    for(let h of [.947,1.397])f.disc(x,h,-3.911,.206,.049,cedar,oak,12)
   }
   for(let j=0;j<4;j++){
    const x=s*(3.68+j*1.548),p=roof(.5+x/19.94,.047);
    for(let l=0;l<10;l++){
     const h=p[1]-.138-l*.244;
     f.panel(x,h,p[2],1.414,.244,.043,l===2||l===7?rice:[0x485987,0xcf744d,0x993a56,0xb4c6dd][j],wool);
     if(l%3===2)for(let k=-2;k<=2;k++)f.panel(x+k*.237,h,p[2]+.031,.146,.146,.016,gold,wool,0,[0,0,PI/4])
    }
    box(x,p[2],1.424,.082,p[1]-2.48,p[1])
   }
  }
  foliage(8.542,-1.06,1.583);foliage(-8.471,-1.443,1.934);
  focus([.121,1.59,1.589],[0,1.471,z],47);
  game((s,add,show,finish)=>{
   let rows,col,t;
   function draw(){weave(rows);thread.position.set(rows.length%2?1.31:-1.31,.761+rows.length*.255,z+.183);
    show('第 '+(rows.length+1)+' 梭 · '+['靛蓝','山杏','莓红'][col],'选色后投梭，织完六行',rows.length/6)}
   function shift(q){if(t<0){col=(col+q+3)%3;draw()}}
   add('KeyA','上一线',()=>shift(-1));add('KeyD','下一线',()=>shift(1));
   add('Space','投梭',()=>{if(t<0)t=0});
   s.tick=dt=>{
    if(t<0||s.done)return;
    t+=dt;thread.position.x=(rows.length%2?1:-1)*1.31*cos(PI*min(1,t/.48));
    if(t>=.48){t=-1;rows.push(col);draw();if(rows.length===6)finish('织就 · '+rows.map(j=>'蓝杏红'[j]).join(' '))}
   };
   return ()=>{rows=[];col=0;t=-1;draw()}
  })
 }
 function paperFlight(){
  // An open sightline through the lens. A single swept wing shades only
  // the approach, leaving the sky and the folded birds behind the hoop.
  const wing=(u,v)=>[(u-.5)*(12.68-3.28*v),3.903+1.814*abs(2*u-1)**1.37+.684*v,-.584+3.606*v+.717*sin(PI*u)];
  canopy(16,2,wing,.109,(k,v)=>[k%4===2?ice:k<8?0x669bc2:rice,k%4===2?glass:metal]);
  for(let a of B){
   let p=wing(a<0?.076:.924,.421);
   mast(p[0],p[2],p[1]-.026,.121,iron);
   d.panel(p[0],p[1]/2,p[2],.162,p[1],.162,iron);
   for(let t of B)rail(m,[p[0],2.414,p[2]],wing((a<0?.076:.924)+.068*t,.428),.127,.16,gold)
  }
  const z=-1.421,h=2.228;
  blockPart(m,0,0,z,2.621,.326,.91,0xa69f95);
  m.hoop(0,h,z,1.394,.089,gold,metal,'z',32);
  f.hoop(0,h,z,1.264,.023,ice,lit,'z',36);
  for(let j=0;j<32;j++){
   const p=r=>[r*cos(tau*j/32),h+r*sin(tau*j/32),z+.044];
   rail(f,p(1.282),p(j%4?1.339:1.433),.026,.034,iron)
  }
  for(let a of B)blockPart(m,a*.582,.311,z,.145,.783,.268,bronze,metal);
  box(0,z,2.951,.212,.29,3.741,'art');
  // Aperture sight on a small brass rangefinder.
  blockPart(m,0,0,-.229,.127,1.287,.139,iron,metal);
  f.panel(0,1.322,-.229,.541,.249,.319,0x354656,metal);
  f.pole([0,1.34,-.058],[0,1.34,.113],.113,gold,metal,17);
  f.pole([0,1.34,.109],[0,1.34,.121],.097,lapis,glass,17);
  f.disc(.173,1.47,-.167,.061,.071,berry,metal,13);
  const birds=[];
  for(let j=0;j<3;j++){
   const bird=mobile(0,0,-4.291-.4*j,'折纸燕',b=>{
    const c=[0xd36a53,0x3c78a6,0xd09a46][j];
    for(let a of B){
     b.face([.684,0,0],[-.129,.09,0],[-.541,-.054,.136*a],[-.119,-.097,.139*a],c,wool);
     b.face([.19,.022,0],[-.183,.519,.871*a],[-.534,.242,.413*a],[-.276,-.03,0],a<0?rice:c,wool);
     b.face([.19,.022,0],[-.02,.291,.292*a],[-.183,.519,.871*a],[-.183,.519,.871*a],slip,wool);
     b.face([-.277,0,0],[-.934,.131,.318*a],[-.642,-.067,.074*a],[-.642,-.067,.074*a],c,wool)
    }
   });birds.push(bird)
  }
  function flock(t){
   birds.forEach((o,j)=>{
    let a=t*(.869+j*.092)+1.231+j*1.971;
    o.position.x=5.921*sin(a);o.position.y=2.483+.612*sin(a*2.129+.34*j);
    o.rotation.y=1.57*(1-Math.tanh(3*cos(a)));o.rotation.x=.177*sin(a*3.43)
   })
  }
  let time=0,busy=false;flock(time);
  // A second, static brass outline keeps the gate in the skyline at low LOD.
  for(let j=0;j<26;j++){
   const p=(n,r)=>[r*cos(n*tau/26),h+r*sin(n*tau/26),z];
   d.face(p(j,1.472),p(j+1,1.472),p(j+1,1.224),p(j,1.224),gold);
   if(j===18||j===21)d.panel(j===18?-.512:.512,.512,z,.22,1.07,.22,bronze)
  }
  ctx.tick((t,dt)=>{if(!busy){time+=min(dt,.123)*.42;flock(time)}});
  for(let a of B){
   foliage(a*6.744,-2.093,1.129);
   const x=a*6.336;
   for(let j=0;j<4;j++){
    let h=1.324+.298*j;
    blockPart(m,x+a*.354*j,0,-3.96,.169,h,.179,bronze,metal);
    f.panel(x+a*.354*j,h,-3.96,.237,.124,.296,ice,lit)
   }
  }
  focus([0,1.798,2.513],[0,h,z],47);
  game((s,add,show,finish)=>{
   let hits,hold,miss;
   busy=true;s.free=()=>{busy=false};
   function draw(){
    const name=['朱红','海蓝','金黄'][hits];
    const ok=abs(birds[hits].position.x)<1.231;
    show('寻找'+name+'纸燕 · '+(ok?'入环了':miss?'等它飞回':'等待入环'),'对准铜环时按快门 · 已拍 '+hits+' / 3',hits/3)
   }
   add('Space','快门',()=>{
    if(hold>0)return;
    miss=abs(birds[hits].position.x)>=1.231;
    if(!miss){hold=.43;hits++;if(hits===3){finish('三色飞羽 · 合集完成');return}}
    draw()
   });
   s.tick=dt=>{if(s.done)return;if(hold>0){hold-=dt;return}time+=dt;flock(time);draw()};
   return ()=>{time=hits=hold=0;miss=false;flock(0);draw()}
  })
 }
 function windGarden(){
  // Three independently indexed rotors inhabit a vertical plane. The
  // landscape ribbon traces a wider path round their cast-stone footing.
  const H=4.348,Z=-2.881;
  blockPart(m,0,0,Z,5.471,.326,2.616,0x887c71);
  blockPart(m,0,.326,Z,.631,H,1.983,bronze,metal);
  m.pole([0,H,Z-1.43],[0,H,Z+1.411],.242,gold,metal,16);
  box(0,Z,6.871,2.548,.21,H+3.338,'art');
  const rotors=[];
  for(let j=0;j<3;j++){
   const r=3.139-j*.961,tone=[0xc4654e,0x396995,0xe3b16b][j],z=Z+(j-1)*.824;
   const rot=mobile(0,H,z,'风帆 '+j,b=>{
    const pt=(v,k,l)=>[(r+l)*sin(v), (r+l)*cos(v),k];
    for(let n=0;n<8;n++){
     const base=n*tau/8;
     for(let k=0;k<8;k++){
      const t=k/8,u=(k+1)/8;
      const blade=(a,e)=>pt(base+.918*a+e*.114*(1-a),.238*sin(a*PI)*(e?1:-1),-.634+.638*a+e*.178*sin(PI*a));
      b.face(blade(t,0),blade(u,0),blade(u,1),blade(t,1),n===0?sun:tone,n===0?lit:metal)
     }
     const a=pt(base+.918,0,0),q=pt(base,0,-.634);
     rail(b,[0,0,0],q,.046,.048,bronze);
     rail(b,q,a,.049,.045,n===0?sun:gold,n===0?lit:metal)
    }
    b.hoop(0,0,0,r,.045,bronze,metal,'z',32);
    const dot=pt(0,.176,.018);
    rail(b,pt(0,0,-.289),dot,.12,.152,sun,lit);
    b.pole(dot,pt(0,.281,.018),.174,sun,lit,14)
   });rotors.push(rot);
   // Engineered aluminium outer rims, with a visible inner reveal.
   for(let k=0;k<56;k++){
    const p=(n,v,w)=>[(r+w)*cos(tau*n/56),H+(r+w)*sin(tau*n/56),z+v];
    m.face(p(k,.141,0),p(k+1,.141,0),p(k+1,.141,-.074),p(k,.141,-.074),tone,metal);
    m.face(p(k,-.183,-.074),p(k+1,-.183,-.074),p(k+1,.141,-.074),p(k,.141,-.074),bronze,metal)
   }
   // A coarser, fixed silhouette only outside the moving batch's range.
   for(let g of [m,d])for(let k=0;k<28;k++){
    const p=(n,v)=>[r*cos(tau*n/28),H+r*sin(tau*n/28),z+v];
    g.face(p(k,-.183),p(k+1,-.183),p(k+1,.14),p(k,.14),tone,metal);
    if(g===d){
     const q=(n,r)=>[r*cos(tau*n/28),H+r*sin(tau*n/28),z];
     g.face(q(k,r-.413),q(k+1,r-.413),p(k+1,0),p(k,0),tone,plain)
    }
   }
  }
  for(let a of B){
   const curve=(k,t)=>[a*(4.65+7.352*k/32),.281+.358*t+(a<0?4.37:3.29)*sin(PI*k/32)**1.09,-3.27+2.11*sin(k*PI/16)+t*.771];
   for(let k=0;k<32;k++){
    const p=curve(k,0),q=curve(k+1,0),r=curve(k+1,1),u=curve(k,1);
    for(let g of [m,d])g.face(p,q,r,u,a<0?clay:sky,metal);
    rail(f,p,q,.066,.059,sun,lit);rail(f,r,u,.064,.068,gold);
    const dx=q[0]-p[0],dz=q[2]-p[2];
    box((p[0]+q[0])/2,(p[2]+q[2])/2+.373,hypot(dx,dz)+.746,.842,min(p[1],q[1])-.087,max(u[1],r[1])+.091,'art',-atan2(dz,dx))
   }
   for(let k of [0,32]){const [x,,z]=curve(k,.5);blockPart(m,x,0,z,1.088,.495,1.618,slip)}
   foliage(a*11.671,1.826,1.741)
  }
  blockPart(m,0,0,.496,1.659,.812,.713,iron,metal,'desk');
  for(let j=-1;j<=1;j++){
   f.disc(j*.443,.857,.496,.147,.092,gold,metal,21);
   f.panel(j*.443,.919,.496,.028,.035,.193,ice,lit)
  }
  let released=false,angle=0;
  function spin(){rotors.forEach((o,j)=>o.rotation.z=angle*(1+j*.47)*(j===1?-1:1))}
  ctx.tick((t,dt)=>{if(released){angle+=dt*.574;spin()}});
  focus([0,4.752,6.042],[0,H,Z],52);
  game((s,add,show,finish)=>{
   let j,steps;
   function draw(){
    rotors.forEach((o,k)=>o.rotation.z=steps[k]*PI/4);
    show(['外圈','中圈','内圈'][j]+' · 金珠偏角 '+steps[j]*45+'°','将金珠转到正上方再锁定',j/3)
   }
   add('KeyA','逆转',()=>{steps[j]=(steps[j]+9)%8;draw()});
   add('KeyD','顺转',()=>{steps[j]=(steps[j]+7)%8;draw()});
   add('Space','锁定',()=>{
    if(steps[j]){show('尚未对齐','把偏角调到 0°');return}
    if(++j===3){released=true;angle=0;finish('联轴完成 · 风雕已启动');return}
    draw()
   });
   return ()=>{released=false;j=0;steps=[2,6,3];draw()}
  })
 }
 function printHouse(){
  // A sawtooth north-light shed. The two deep pitched sections frame
  // a clerestory; the open front is wide enough to see the press in use.
  for(let a of B){
   const p=(u,v)=>[a*5.237+(u-.5)*10.474,3.512+u*2.087+.367*cos(v*PI),-7.921+v*10.269];
   canopy(4,5,p,.213,(j,k)=>j===3?[0xb5dbe2,glass]:[j%2?0x64859a:0x5c7386,metal]);
   for(let u of [.044,.944])for(let v of [.052,.943]){
    if((a<0&&u>.5)||(a>0&&u<.5&&v>.5))continue;
    let [x,h,z]=p(u,v);mast(x,z,h-.148,.166,iron);
    d.panel(x,h/2,z,.282,h,.282,iron);
    rail(f,[x,h-1.347,z],p(u<.5?.18:.803,v),.164,.151,cedar,oak)
   }
   for(let j=0;j<6;j++){
    const q=p((j+.5)/6,.465);
    drop(q[0],q[1]-.16,q[2],.664+.148*sin(j));
    const [x,h,z]=p((j+.5)/6,.109);
    f.panel(x,h/2,z,1.604,h-.138,.11,j%2?0xbb946f:0xb78860,oak);
    box(x,z,1.646,.161,0,h-.076);
    m.panel(x,h-.931,z,1.622,1.32,.139,0xb7d7de,shade)
   }
  }
  for(let j=0;j<5;j++){
   const at=(k,v)=>[0,3.296+v*2.09+.367*cos(k*PI/5),-7.921+10.269*k/5];
   for(let g of [m,d])g.face(at(j,0),at(j+1,0),at(j+1,1),at(j,1),sky,g===m?shade:metal);
   rail(m,at(j,0),at(j,1),.086,.097,iron);
   box(0,-7.921+10.269*(j+.5)/5,.118,2.054,min(at(j,0)[1],at(j+1,0)[1]),max(at(j,1)[1],at(j+1,1)[1]))
  }
  for(let a of B){
   trestle(a*5.936,-4.217,5.421,.913,1.32);
   for(let j=-2;j<=2;j++){
    const x=a*5.936+j*.942;
    f.panel(x,.977,-4.27,.823,.124,.762,slip,stone);
    f.disc(x,1.066,-4.232,.302,.067,[iron,sky,berry,lapis,gold][j+2],metal,20);
    f.panel(x,1.122,-4.234,.044,.05,.739,cedar,oak,0,[0,.751,0])
   }
   foliage(a*9.737,-2.63,1.931);
   for(let k=0;k<3;k++){
    const u=a*(2.437+2.99*k);
    f.panel(u,2.016,-6.614,2.568,2.801,.164,iron,metal);
    f.panel(u,2.016,-6.513,2.424,2.698,.088,rice,wool);
    for(let j=0;j<23;j++){
     const p=(q,v)=>[u-1.094+q*.095,v,-6.46];
     const peak=q=>1.827+.561*cos(q*(.24+.053*k)+k*2+a)+.131*sin(q*1.149+a);
     f.face(p(j,.803),p(j+1,.803),p(j+1,peak(j+1)),p(j,peak(j)),[0x366187,0x619290,0x895c52][k],wool)
    }
    const x=u+(.558-.512*k)*a;
    f.pole([x,2.812,-6.461],[x,2.812,-6.441],.325-.066*k,a<0?berry:gold,wool,20);
    for(let l=0;l<28;l++){
     const pt=(j,v)=>[u-1.074+j*.076,v,-6.433];
     const q=j=>1.441+.319*sin(j*.237+k+a);
     f.face(pt(l,.831),pt(l+1,.831),pt(l+1,q(l+1)),pt(l,q(l)),a<0?ink:0x54404c,wool)
    }
   }
  }
  // The wooden register pegs, sheet, proof layers and roller all share
  // a single planar working face. Only committed layers remain on the sheet.
  const z=-1.639,y=.911;
  trestle(0,z,4.161,y,1.921);
  f.panel(0,y+.039,z,2.486,.078,1.681,bran,oak);
  f.panel(0,y+.094,z,2.289,.031,1.481,rice,wool);
  for(let a of B)for(let b of B){
   f.disc(a*1.18,y+.12,z+.787*b,.061,.134,gold,metal,13);
   for(let t of B)f.panel(a*1.052,y+.113,z+.663*b,t>0?.091:.013,.004,t>0?.013:.091,iron,metal)
  }
  const palette=[[0x518cab,0xb77475,0xb7a271],[0x214875,0x4b786f,0x704754],[berry,0xeeb548,0xe17c55]];
  const blocks=[0,1,2].map(k=>mobile(0,y+.117+k*.006,z,'印版 '+k,b=>{
   if(k===2)b.disc(.584,0,-.391,.171,.004,rice,wool,38);
   else for(let j=0;j<73;j++){
    const u=n=>-1.002+n*2.004/73;
    const p=n=>k===0?-.107-.19*cos(.166*n)-.156*sin(.443*n)-.059*hash(12,n):.298-.158*hash(53,n)-.107*cos(n*.273);
    b.face([u(j),0,.609],[u(j+1),0,.609],[u(j+1),0,p(j+1)],[u(j),0,p(j)],rice,wool);
    if(k===1&&j%4===1){
     const x=u(j),v=p(j);
     b.face([x-.046,0,v+.038],[x+.045,0,v+.038],[x,0,v-.23],[x,0,v-.23],rice,wool)
    }
   }
  }));
  const roller=mobile(0,y+.213,z,'胶辊',b=>{
   b.pole([-1.038,0,0],[1.038,0,0],.082,iron,metal,14);
   for(let a of B)b.pole([1.041*a,0,0],[1.325*a,0,0],.036,cedar,oak,12)
  });
  function dye(k,p){
   const g=blocks[k].children[0].geometry,c=g.attributes.color,tint=new T.Color(palette[k][p]);
   for(let j=0;j<c.count;j++)c.setXYZ(j,tint.r,tint.g,tint.b);c.needsUpdate=true
  }
  blocks.forEach((o,k)=>{o.children[0].userData.keepFloats=true;dye(k,0)});
  roller.position.z=z+.813;
  focus([0,2.922,-.344],[0,1.047,z],57);
  game((s,add,show,finish)=>{
   let k,shift,p,rolling;
   const off=[-2,1,2];
   function draw(){
    const o=blocks[k];o.visible=true;o.position.x=shift*.052;dye(k,p);
    show(['远山','松林','落日'][k]+' · 偏移 '+shift+' 格 · 墨色 '+(p+1),'左右对至 0 格，换墨后压印',k/3)
   }
   for(let a of B)add(a===1?'KeyD':'KeyA',a===1?'右移':'左移',()=>{if(rolling<0){shift=clamp(shift+a,-3,3);draw()}});
   add('KeyQ','换墨',()=>{if(rolling<0){p=(p+1)%3;draw()}});
   add('Space','压印',()=>{if(rolling>=0)return;if(shift)show('套色未合','按偏移方向反向对版');else rolling=0});
   s.tick=dt=>{
    if(rolling<0||s.done)return;
    rolling+=dt;roller.position.z=z+.816*cos(tau*min(1,rolling/.861));roller.rotation.x=(roller.position.z-z)/.082;
    if(rolling>=.861){
     rolling=-1;if(++k===3){finish('三色山景 · 套印完成');return}
     shift=off[k];p=0;draw()
    }
   };
   return ()=>{k=p=0;shift=off[k];rolling=-1;roller.position.z=z+.816;blocks.forEach(o=>o.visible=false);draw()}
  })
 }
 [clayYard,loomHall,paperFlight,windGarden,printHouse][i]();
 // Details left outside the main sightlines. The terrace itself belongs
 // to the parent. Inlays sit only below a workpiece, not across the lot.
 function annulus(g,x,z,y,r,w,c,n=44,M=metal,lo=0,arc=tau){
  const p=(k,d)=>[x+d*cos(lo+arc*k/n),y,z+d*sin(lo+arc*k/n)];
  for(let k=0;k<n;k++)g.face(p(k,r),p(k+1,r),p(k+1,r+w),p(k,r+w),c,M)
 }
 function porcelain(x,h,z,r,color){
  vase(f,x,h,z,[[.059*r,0],[.078*r,.01*r],[.121*r,.116*r],[.13*r,.132*r],[.12*r,.132*r],[.092*r,.053*r],[.002,.046*r]],color,metal,15);
  f.disc(x,h+.106*r,z,.108*r,.004,0x9a6343,plain,14)
 }
 function floorLamp(x,z,h){
  blockPart(m,x,0,z,.178,h,.176,iron,metal,'post');
  f.disc(x,h,z,.196,.07,gold,metal,14);
  f.disc(x,h+.172,z,.133,.306,sun,lit,12);
  for(let s of B)f.panel(x+s*.159,h+.189,z,.028,.336,.058,bronze,metal);
  vase(f,x,h+.334,z,[[.217,0],[.209,.038],[.074,.102],[.003,.113]],iron,metal,12)
 }
 function kilnTrim(){
  // Double-walled flue continues through the ridge with its own cap.
  const x=-5.91,z=-2.284;
  m.disc(x,4.52,z,.266,2.213,iron,metal,22);
  for(let y of [3.62,4.46,5.446])f.disc(x,y,z,.314,.109,bronze,metal,18);
  m.disc(x,5.716,z,.42,.114,iron,metal,20);
  box(x,z,.577,.577,3.41,5.78,'post');
  d.disc(x,4.419,z,.322,2.613,bronze,plain,8);
  f.panel(x,.358,z+1.864,1.132,.039,.133,sun,lit);
  // Low stone wood crib. Rings and bark share a batch.
  blockPart(m,-8.453,0,-2.147,1.183,.251,1.521,slip);
  for(let j=0;j<4;j++)for(let k=0;k<=4-j;k++){
   const x=-8.453+(k-(4-j)/2)*.237,y=.368+.2*j,z=-1.468+.081*hash(j,k);
   f.pole([x,y,-2.876],[x,y,z],.115,bran,oak,8);
   f.pole([x,y,z],[x,y,z+.01],.092,cedar,oak,8)
  }
  box(-8.453,-2.147,1.221,1.503,.221,1.031,'desk');
  annulus(f,-.224,-1.437,.019,2.622,.134,0x9f5843);
  annulus(f,-.224,-1.437,.022,2.789,.024,bronze);
  for(let j=0;j<10;j++){
   const a=tau*j/10;
   f.panel(-.224+2.691*cos(a),.028,-1.437+2.691*sin(a),.102,.011,.102,rice,stone,0,[0,-a+PI/4,0])
  }
  for(let j=0;j<3;j++){
   const x=6.556+j*1.423,z=-2.667+.571*j,h=.51+.323*j;
   blockPart(m,x,0,z,1.188,h,1.113,0xbab09a);
   const lip=.19+j*.033;
   vase(m,x,h,z,[[.207,0],[.228,.078],[.409,.318],[.45,.557],[.426,.704],[lip,.911],[lip,.995],[lip+.046,1.019],[lip-.033,1.04],[lip-.031,.914]], [0x406b98,celadon,0xe9d4b5][j],metal,15);
   box(x,z,.771,.779,h,h+1.036,'art');
   for(let p of [.39,.463,.626])f.hoop(x,h+p,z,p<.4?.424:.44,.014,gold,metal,'y',19);
   f.panel(x,h-.119,z+.56,.39,.072,.029,bronze,metal)
  }
  floorLamp(4.176,3.742,.822);
  f.disc(8.798,.329,3.743,.427,.658,slip,stone,14);box(8.798,3.743,.761,.761,0,.66,'seat');
  porcelain(8.621,.663,3.766,1.1,rice);porcelain(8.941,.663,3.719,.89,celadon);
  for(let s of B){
   const x=s*1.625,z=-2.562,dx=x+1.71,dz=(z+1.76)/.817,a=atan2(dz,dx),v=(hypot(dx,dz)-1.579)/5.861;
   drop(x,5.53-1.93*v+.872*cos(a-.83)+.16*sin(3*a),z,1.33)
  }

 }
 function dyeTrim(){
  // Woven bindings across the open hem, laced timber braces, bobbins.
  for(let j=0;j<48;j++){
   const p=t=>[t*19.94-9.97,3.845+1.613*sin(t*tau-.39)**2,2.356];
   const a=p(j/48),b=p((j+1)/48);
   rail(m,a,b,.11,.092,j%4?cedar:gold,oak);
   if(j%2===1){
    const [x,y,z]=a;
    for(let k=0;k<5;k++){
     const q=x+k*.042;
     f.panel(q,y-.194,z,.036,.286+.129*sin(k*PI/4),.043,j%4===1?clay:rice,wool)
    }
    f.panel(x+.084,y-.106,z,.238,.043,.066,gold,metal)
   }
  }
  for(let s of B){
   const x=s*5.741,z=-3.892;
   f.panel(x,.536,z,4.432,.102,.799,cedar,oak);
   for(let k=0;k<6;k++){
    const u=x+(k-2.5)*.618;
    for(let j=0;j<3;j++)f.panel(u,.64+j*.108,z,.581,.103,.591,[0xb6a384,0x708da5,0xb46747][(j+k)%3],wool)
   }
   blockPart(m,s*2.535,0,-2.33,.871,.358,.975,bran,oak,'desk');
   for(let j=0;j<8;j++)f.panel(2.535*s,.109+.052*j,-2.33,.934,.021,1.013,j%2?cedar:slip,oak);
   for(let j=-1;j<=1;j++){
    f.pole([2.535*s+j*.234,.628,-2.621],[2.535*s+j*.234,.628,-1.934],.121,j?lapis:berry,wool,14)
   }
   box(2.535*s,-2.33,.887,.928,.31,.73,'desk')
  }
  for(let s of B){
   for(let h of [.571,2.479])f.pole([s*1.891,h,-1.622],[s*1.928,h,-1.622],.173,bronze,metal,18);
   f.panel(1.615*s,1.529,-1.493,.057,1.393,.025,gold,metal);
   for(let k=0;k<12;k++)f.panel(1.613*s,.91+k*.114,-1.473,k%3?.076:.145,.012,.018,slip)
  }
  floorLamp(6.918,1.194,.749);floorLamp(-8.628,2.924,.944)
 }
 function opticalTrim(){
  // Wind-rose set flush in brass and enamel under the sight.
  for(let j=0;j<3;j++)annulus(f,0,-.421,.016,1.81+j*.122,j===1?.087:.036,j===1?iron:gold,56);
  for(let j=0;j<32;j++){
   const a=j*PI/16,t=j%4?1.51:1.167;
   const pt=(r,w)=>[r*cos(a+w),.019,-.421+r*sin(a+w)];
   f.face(pt(t,0),pt(1.766,-.037),pt(1.766,.037),pt(1.766,.037),j%4?gold:lapis,metal)
  }
  for(let s of B){
   const x=s*5.314;
   for(let j=0;j<5;j++){
    const t=1.544+j*.45;
    f.disc(x,t,-2.078,.561,.045,slip,stone,18)
   }
   blockPart(m,x,0,-2.078,.266,3.416,.256,bronze,metal);
   for(let j=0;j<4;j++){
    const y=1.744+j*.446;
    f.disc(x,y,-2.078,.458,.261,j%2?0x5598be:gold,j%2?shade:metal,16);
    f.disc(x,y-.108,-2.078,.47,.021,sun,lit,16);
    for(let a of B)f.panel(x+.492*a,y,-2.078,.029,.45,.031,bronze,metal)
   }
   box(x,-2.078,1.004,1.004,1.47,3.483,'post')
  }
  // Engraved outer scale, iris pins and a cable release.
  for(let k=0;k<72;k++){
   let a=k*tau/72;
   f.panel(1.442*cos(a),2.228+1.442*sin(a),-1.324,.086,.029,.045,k%6?bronze:sun,k%6?metal:lit,0,[0,0,a])
  }
  for(let s of B){
   f.pole([1.309*s,2.228,-1.289],[1.309*s,2.228,-1.153],.081,iron,metal,14);
   f.pole([1.309*s,2.228,-1.151],[1.309*s,2.228,-1.12],.036,ice,lit,12)
  }
  for(let j=0;j<4;j++)f.pole([0,1.34,.066+j*.019],[0,1.34,.076+j*.019],.117,iron,metal,21);
  f.pipe([[-.237,1.377,-.161],[-.46,.934,-.152],[-.404,.51,-.417],[0,.253,-.386]],.017,bronze,metal,7,19);
  floorLamp(-6.131,2.751,.787)
 }
 function sculptureTrim(){
  // Weathered cut stone on the windward side, thin illuminated cuts.
  for(let s of B)for(let j=0;j<6;j++){
   const x=s*(5.564+j*1.129),z=-5.89-.967*sin(.946*j),h=.557+1.62*hash(8,j);
   const angle=s*.41*cos(1.08*j);
   blockPart(m,x,0,z,.634,h,.688,j%2?0x54545a:0x8f9598,stone,'art',angle);
   f.panel(x,h-.131,z,.657,.034,.711,sun,lit,0,[0,angle,0]);
   f.panel(x,h+.033,z,.651,.067,.709,bronze,metal,0,[0,angle,0])
  }
  for(let r of [3.356,3.517,4.162]){
   annulus(f,0,-2.804,.028,r,.056,gold,68);
   for(let n=0;n<16;n++){
    const a=n*PI/8;
    f.panel(r*cos(a),.044,-2.804+r*sin(a),.192,.024,.073,n%4?slip:sun,n%4?stone:lit,0,[0,-a,0])
   }
  }
  for(let s of B){
   for(let k=0;k<12;k++){
    const z=-2.881+.038*k;
    f.panel(.16*s,.722+k*.244,z+.992,.133,.162,.081,k%2?bronze:gold,metal)
   }
   for(let j=-1;j<=1;j++)f.panel(j*.441,.371+s*.198,.868,.352,.047,.043,s>0?sky:gold,s>0?lit:metal)
  }
  floorLamp(5.782,3.293,.844);floorLamp(-5.124,4.322,.724)
 }
 function printerTrim(){
  // Deep tie across the two spans, and the thin end grain of the relief blocks.
  rail(m,[-10.222,3.046,1.866],[10.222,3.046,1.866],.18,.243,bran,oak);
  for(let j=-9;j<=9;j++){
   const u=j<0?(j+10.474)/10.474:j/10.474,h=3.168+2.087*u;
   f.panel(j,(h+3.046)/2,1.866,.079,h-3.046,.139,j%3?cedar:gold,oak);
   f.panel(j,2.921,1.866,.406,.039,.197,sun,lit)
  }
  for(let a of B){
   // Drying lines, miniature clip jaws and the paper fibres.
   for(let h of [2.134,2.958])rail(f,[a*9.928,h,-6.788],[a*9.928,h,1.771],.028,.029,bronze);
   for(let j=0;j<6;j++){
    const z=-5.629+j*1.157,x=9.928*a;
    for(let b of B)f.panel(x,2.922,z+b*.316,.083,.198,.037,cedar,oak);
    f.panel(x,2.337,z,.019,1.19,.874,j%2?rice:slip,wool);
    for(let l=0;l<9;l++){
     let t=.224+.516*hash(j,l);
     f.panel(x-.012*a,1.899+t/2,z+(l-4)*.074,.009,t,.069,j%3?lapis:clay,wool)
    }
    box(x,z,.048,.873,1.741,2.941,'art')
   }
   for(let j=0;j<3;j++){
    const x=a*(1.348+j*.202);
    f.pole([x,1.02,-1.961],[x,1.02,-1.363],.052,cedar,oak,10);
    f.pole([x,1.02,-1.357],[x,1.02,-1.224],.049,gold,metal,10);
    f.panel(x,1.023,-1.124,.057,.029,.213,0xb4c1c4,metal)
   }
   for(let j of [-1,1]){
    const x=a*5.976+j*1.603;
    for(let n=0;n<7;n++)f.panel(x,.053+n*.087,-4.133,1.316,.081,.932,n%2?cedar:slip,oak,0,[0,.059*cos(n),0]);
    box(x,-4.133,1.32,.964,0,.661,'desk')
   }
  }
  floorLamp(-7.77,2.039,.914);
  floorLamp(10.416,2.746,.672)
 }
 [kilnTrim,dyeTrim,opticalTrim,sculptureTrim,printerTrim][i]();
 bench();act(0,actionZ,work,start);
 view('arrival',[0,1.646,lot.d/2-.312],[0,i===3?3.284:1.977,-2],66);
 view('overview',[lot.w*.468,lot.w*.418,lot.d*.846],[0,1.722,-1.58],57);
 return {title,desc,surface,actions,views}
}
