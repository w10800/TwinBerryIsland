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
 function vessel(m,x,y,z,points,c,mat=plain,n=20,sx=1,sz=1){
  const g=new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),n);
  m.primitive(g,x,y,z,sx,1,sz,c,mat);g.dispose()
 }
 function build(id,name,levels,hue,variant,label){
  const s=byId[id],angle=s.rotation*rad,face=PI-angle,tea=id==='Q',spa=id==='G',guest=!tea&&!spa;
  const home=group(name,root,s.x,0,s.z,angle),at=(x,z)=>local(s,x,z);
  const worldAt=(x,y,z)=>{let [a,b]=at(x,z);return [a,y,b]};
  const lodge=houses[id]={id,name,levels,door:worldAt(0,base,-5.52),root:home,actions:[]};
  const layer=(text,d,cast=true)=>model(visibility(group(text,home),s.x,6,s.z,d),cast);
  const shell=layer('檐口和主体',1800),trim=layer('百叶与铜饰',188),room=layer('定制家具',94),
   fine=layer('器物与织物',43,false),leaves=layer('海滨植栽',90,false);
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
  function glazing(a,b,y,h,spacing=2.2,accent=false){
   const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/spacing);
   line(a,b,.091,y,y+h,'wall');
   shell.face(up(a,y),up(b,y),up(b,y+h),up(a,y+h),0xbadadf,pane);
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
  function plant(x,y,z,r=.47,H=1.44){
   rect(x,z,1.79*r,1.79*r,y,y+1.55*r,'pot');
   vessel(room,x,y,z,[[r*.59,0],[r*.79,.077],[r,.32*r],[r,1.32*r],[.936*r,1.47*r],[.788*r,1.47*r],[.79*r,1.25*r]],stone,rock,14);
   room.disc(x,y+r*1.33,z,r*.861,.045,0x453c34,plain,12);
   trim.disc(x,y+r*1.12,z,r*1.009,.023,brass,brushed,14);
   let ground=y+r*1.351;
   for(let j=0;j<19;j++){
    const a=2.4*j+x,k=hash(j*3,7+Math.floor(z*10)),h=H*(.46+.51*k),w=(.16+.25*k)*r;
    const at=(u,v)=>{
     let t=r*(.12+1.68*u*u*(1.24-k*.73)),ll=w*v*sin(u*PI);
     return [x+t*cos(a)-ll*sin(a),ground+h*(u+.18*sin(PI*u)-.21*u*u*u)-abs(ll)*.445,z+t*sin(a)+ll*cos(a)]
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
    if(options.list)buttons.unshift(['KeyQ',options.next,()=>{
     j=(j+1)%options.list.length;options.change?.(j);tone(612,.14,.048);refresh()
    }]);
    buttons.unshift(['Space',()=>focus?'看近处':'望海',()=>{focus=1-focus;refresh()}]);
    Trips.begin({kind:'water10',title,buttons,
     enter(){options.change?.(0);refresh()},
     tick(){if(typeof options.note==='function')refresh()},
     lens(t,dt){
      const k=focus?1:0;
      Trips.camera(atEye.x,atEye.y+.012*sin(1.38*this.t),atEye.z,
       yaw+shortAngle(face-yaw)*k+this.pan,lerp(pitch,-.055,k)+this.tilt,options.fov||62)
     },
     free(){options.clear?.()}
    })
   },r,options.allow)
  }
  // Dyed warp, loom and painted silk. A single local atlas per house carries
  // both the flat-weave repeat and its companion landscape / carved frieze.
  const dye=[
    ['#e6dac1','#799492','#486067','#c0a779','#b45337','#c3c7b4'],
    ['#eedfc0','#56857c','#164950','#adb899','#dda76a','#3b7276'],
    ['#f2d7b4','#bb775b','#713945','#d7a777','#6c7561','#ecd4ae'],
    ['#e9ce9b','#7c8963','#334b3c','#b69656','#b26334','#87957c'],
    ['#e9ddc8','#79a4a1','#365457','#9aa78b','#c69766','#cee0cd']
  ][variant];
  const ink=dye.map(v=>parseInt(v.slice(1),16));
  const map=R8.canvasTexture(512,768,(p,W,H)=>{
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
   const im=p.getImageData(0,0,W,H),b=im.data;
   for(let i=0;i<W*H;i++){
    let x=i%W,y=i>>9,c=hash(x,y);
    let d=(y>306?1.04:.65)*((c-.5)*28+((x+y)%3-1)*11+sin(y*2.34)*6);
    for(let j=0;j<3;j++)b[4*i+j]+=d
   }
   p.putImageData(im,0,0)
  },name+' · 织染和壁画');
  const pattern=new T.MeshPhongMaterial({map,side:T.DoubleSide,shininess:8,specular:0x181716,emissiveMap:map,emissive:0x66543f});
  const printP=[],printUV=[],printI=[];
  function print(a,b,c,d,art=false){
   let n=printP.length/3,u=art?.994:.594,v=art?.61:.006;
   printP.push(...a,...b,...c,...d);printUV.push(.007,u,.993,u,.993,v,.007,v);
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
    paint(2.269,y+2.023,-1.989,1.674,1.304,PI);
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
    paint(3.093,y+1.766,.013,2.936,1.872,-PI/2);
    const x=2.186,z=-1.486;
    rect(x,z,1.884,.948,y,y+2.542,'seat');
    curved(room,x,y+.373,z,1.842,.677,.849,.321,0xf6ebd8,rock,9);
    curved(room,x,y+.081,z,1.868,.035,.857,.324,brass,brushed);
    curved(room,x,y+.721,z,1.908,.069,.927,.336,ink[2],rock);
    for(let j=0;j<30;j++){
     let t=j/29,a=PI*t*1.296,k=.818*sin(a-.474),
      u=x+.411*cos(PI*t*1.91),v=z-.13*sin(a),b=y+.76+t*1.68;
     room.panel(u,b,v,1.087-.274*k,.032,.321,j%3?0x4ca499:0x81b8b6,j%5?pane:brushed,0,[0,a*.547,.031]);
     fine.panel(u,b-.011,v,.911-.22*k,.006,.33,brass,brushed,0,[0,a*.547,.031])
    }
    room.pole([x,y+.752,z],[x,y+2.461,z],.028,brass,brushed,8);
    room.hoop(x,y+1.681,z+.061,1.012,.022,brass,brushed,'z',46);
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
     const ring=new T.TorusGeometry(r,.004,4,13);
     fine.primitive(ring,xx,v,z+side*.205,1,1,1,0xd0c2a9,fabric);ring.dispose()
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
   rug(x,y,z-.358,5.44,3.731);
   table(x,y,z,4.46,1.11,.723,wood);
   sofa(x,y,z-1.35,3.82);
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
    paint(x,y+2.312,wall,3.244,1.21);
    for(let j=0;j<6;j++)room.panel(x-3.659+j*.158,y+1.841,wall-.018,.065,3.614,.061,ash,wood);
    cove(x,y+2.312,wall,3.47,1.442);
    for(let e of sides)flute(x+2.135*e,y+1.635,wall-.029,.742,1.812,oak,13)
   }else if(variant===1){
    for(let j=-8;j<=8;j++)room.panel(x+j*.258,y+.924,z-1.38,.247,1.353,.124,j%2?0xd8ccb5:0xe9d9c2,fabric,.047);
    room.panel(x,y+2.493,wall,4.576,1.731,.037,ink[2],rock);
    for(let j=-27;j<=27;j++){
     let t=j/27,v=.583+.512*cos(t*PI*2.32);
     room.panel(x+t*2.206,y+2.414+.139*sin(t*9),wall+.046,.042,v+.196,.057,ink[j%3?1:3],brushed)
    }
    for(let r of [.694,.742])trim.hoop(x,y+2.488,wall+.132,r,.017,r>.72?brass:gold,r>.72?brushed:luminous,'z',50);
    cove(x,y+2.493,wall+.015,4.683,1.836);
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
    paint(3.459,y+1.931,-.081,2.469,1.64,PI/2)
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
  function stillWater(x,y,z){
   const geo=new T.CircleGeometry(1,52);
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
   o.position.set(x,y+.615,z);o.rotation.x=-PI/2;o.scale.set(1.134,.629,1);
   for(let j=0;j<3;j++){
    const u=x+.1+.316*cos(j*2.92+.72),v=z+.256*sin(j*2.92+.72);
    for(let i=0;i<7;i++){
     const a=i*TAU/7;
     fine.bulb(u+cos(a)*.046,y+.624,v+sin(a)*.046,.044,.011,.024,0xffe8cc,plain,[0,-a,0])
    }
    fine.disc(u,y+.632,v,.023,.011,0xffbb54,plain,8)
   }
  }
  function wetRoom(x,y,z){
   const front=-2.011;
   room.panel(7.031,y+.012,-3.667,7.214,.022,3.383,variant===1?0xb8cfcc:0xe8ded0,rock);
   for(let j=0;j<=10;j++)room.panel(3.476+j*.705,y+.025,-3.681,.008,.003,3.323,0x998c7c,plain);
   for(let j=0;j<6;j++){
    const u=3.965+1.189*j;
    room.panel(u,y+1.829,front,1.16,3.594,.062,j%2?0xf1e5d5:0xe0d5c9,rock);
    trim.panel(u-.584,y+1.829,front-.041,.017,3.584,.044,brass,brushed)
   }
   trim.panel(7.005,y+.156,front-.041,7.211,.162,.064,ink[2],wood);
   trim.panel(7.005,y+.267,front-.063,7.211,.019,.068,gold,luminous);
   trim.panel(7.005,y+3.262,front-.076,7.211,.041,.067,gold,luminous);
   paint(7.971,y+2.048,front-.098,2.839,1.41,PI);
   for(let k of [4.698,5.683]){
    const v=front-.164;
    room.pole([k-.389,y+1.886,v],[k+.389,y+1.886,v],.023,brass,brushed,8);
    room.panel(k,y+1.525,v-.037,.557,.727,.074,ivory,fabric,.036);
    room.panel(k,y+1.239,v-.079,.561,.079,.021,ink[1],fabric)
   }
   for(let u of [4.839,6.41]){
    for(let e of sides)trim.panel(u+e*.528,y+1.894,-5.326,.015,1.439,.024,0xffe5b6,luminous);
    room.panel(u,y+.476,-4.494,1.413,.026,.016,brass,brushed)
   }
   flowers(7.225,y+.968,-4.964,.881,ink[1]);
   candle(x-.668,y+.818,z-.394,.076);
   candle(x-.598,y+.815,z-.21,.053);
   plant(10.111,y,-4.439,.386,1.692);
   steam(worldAt(x+.152,y+.634,z+.131),1.186)
  }
  function bed(x,y,z){
   rug(x,y,z+.306,5.031,4.462);
   rect(x,z,2.83,2.78,y,y+.82,'seat');
   panelWall(x,y,z-1.57,5.053,1.63,.29,oak,wood);
   bedWall(x,y,z);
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
    curved(room,xx,y+.345,z-1,.748,.433,.678,.139,ash,wood);
    curved(room,xx,y+.582,z-1,.774,.077,.712,.14,ivory,rock);
    room.panel(xx,y+.399,z-.657,.287,.022,.038,brass,brushed);
    if(variant===1)lantern(xx,y+rise-.38,z-.98,.202,2.35);else silkShade(xx,y+rise-.38,z-.98,2.302,.202,variant===2?1:0);
    if(k<0)flowers(xx,y+.627,z-.989,.642,ink[3]);else candle(xx,y+.632,z-.978,.091)
   }
   room.panel(x,y+.833,z+.832,2.874,.069,.732,hue,fabric,.033);
   for(let k of sides){
    fine.panel(x,y+.869,z+.832+k*.316,2.788,.006,.018,ash,fabric);
    fine.panel(x+k*1.423,y+.641,z+.832,.041,.388,.722,hue,fabric,.019)
   }
   bedding(x,y,z);
   fine.panel(x,y+.821,z-.081,2.814,.081,.347,linen,fabric,.039);
   rest(x,y,z+1.24,'躺下听潮',[x,y+1.282,z-.668],[x,y+1.52,z+6],2.12,{allow:(u,v)=>u>3.3&&v>z-1.29})
  }
  function bath(x,y,z,interactive){
   if(interactive)wetRoom(x,y,z);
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
   if(interactive)rest(x-1.19,y,z,'泡一缸暖水',[x+.804,y+1.256,z+.021],[x-.478,y+.819,z-.214],1.57,{allow:(u,v)=>v<-2.05&&u>3.28,fov:63})
  }
  function suite(){
   const y=base,h=rise-.38;
   // The old E2 flank window and west edge of its bed share these clearances.
   let bx=id==='E2'?6.18:id==='E1'?7.85:6.85;
   panelWall(7.04,y,-1.87,7.46,h,.21);
   panelWall(3.316,y,-.119,.183,h,3.588,ash,wood);
   slats([3.31,3.94],[3.31,5.86],y,h,13,.068,.147,walnut);

   // Private wet room behind the headboard, with floating vanity and mirror.
   panelWall(3.316,y,-4.99,.183,h,1.04,ash,wood);
   bath(7.97,y,-3.28,true);
   rect(5.64,-4.97,3.61,.887,y,y+1.06,'seat');
   curved(room,5.64,y+.679,-4.97,3.61,.485,.887,.111,oak,wood);
   curved(room,5.64,y+.904,-4.97,3.72,.112,.931,.108,ivory,rock);
   for(let x of [4.83,6.425]){
    room.panel(x,y+1.88,-5.393,1.172,1.53,.068,brass,brushed,.033);
    room.panel(x,y+1.88,-5.351,1.109,1.468,.022,0x708b8b,brushed);
    room.panel(x,y+2.657,-5.34,1.283,.024,.028,gold,luminous);
    vessel(room,x,y+.96,-4.97,[[.175,0],[.297,.061],[.334,.142],[.316,.154],[.276,.094],[.216,.038],[0,.029]],linen,plain,20,1,.8);
    fine.pipe([[x,y+.939,-5.237],[x,y+1.247,-5.237],[x,y+1.251,-5.059]],.022,brass,brushed,7,9)
   }
   bottle(5.65,y+.962,-4.9,.061,0x858450);
   curved(room,8.695,y+.316,-4.942,1.537,.548,.637,.157,ash,wood);
   curved(room,8.695,y+.635,-4.942,1.628,.111,.676,.171,ivory,rock);
   rect(8.695,-4.942,1.628,.676,y,y+.694,'seat');
   towels(8.885,y+.694,-4.892);
   drape(8.972,-5.158,y,h,3.134);
   bed(bx,y,0);
   plant(9.67,y,4.673,.553,2.122);
   if(variant!==2)rug(.121,y,-.22,1.463,7.739);
   else rug(.067,y,-.154,1.533,7.957);
   sitting(y,h);cabinet(y,h);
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
   room.panel(x,y+.711,z,1.13,.204,2.594,linen,fabric,.099);
   room.panel(x,y+.884,z-.876,.738,.162,.448,ivory,fabric,.079);
   room.panel(x,y+.84,z+.476,1.143,.068,.612,hue,fabric,.032);
   towels(x,y+.816,z+.938)
  }
  function sanctuary(y,i){
   wellness(y,i);
   for(let j of [4.25,7.46])therapy(j,y,.78);
   table(5.841,y,.236,1.35,.656,.724,wood);
   towels(5.518,y+.724,.238);
   for(let j=0;j<3;j++)bottle(5.884+.169*j,y+.724,.265,.073,[hue,0x9d7345,0x7b694a][j]);
   panelWall(6.119,y,-1.77,6.78,3.78,.216,stone,rock);
   for(let j=-14;j<=14;j++){
    let h=1.07+.626*cos(j*.431);
    room.panel(6.119+j*.216,y+2.1,-1.591,.066,h,.156,brass,brushed)
   }
   slats([2.649,-1.74],[2.649,2.282],y,3.78,22,.061,.147,ash,.241);
   drape(9.023,.485,y,3.78,3.58,PI*.5);
   lantern(5.841,y+3.78,.216,.344,1.234);
   bath(7.566,y,-3.78,false);
   plant(9.41,y,4.406,.475,1.861);
   plant(-8.91,y,1.42,.581,2.43);
   rug(-2.533,y,.127,4.01,4.3);
   sofa(-2.043,y,-.944,3.027);
   table(-2.043,y,.649,2.267,.904,.49);
   towels(-2.032,y+.49,.656);
   bottle(-3.147,y+.49,.558,.117,0xad7846);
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
   teaSalon(y);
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
   plant(-8.965,y,1.15,.616,2.11);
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
   let high=0;
   for(let i=0;i<n;i++){
    let a=i*TAU/n,b=(i+1)*TAU/n;
    const p=(t,r,h)=>evalPt(t,r,h);
    for(let j=0;j<6;j++){
     let r=lerp(ring,1,j/6),u=lerp(ring,1,(j+1)/6);
     let c=type===3?0x6c8276:type===2?0x9d8165:type===4?0xdddfd5:ivory;
     const t=p(a,u,.175);high=max(high,t[1]);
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
    column(u,y,v,h-y+.026,.132);
    for(let t of [-.169,.169]){
     let q=evalPt(a+t,.77);
     trim.pole([u,h-.757,v],q,.052,brass,brushed,9)
    }
   }
   // Conservative flight envelope divided into narrow ellipsoid sections.
   for(let i=-7;i<=7;i++){
    let e=rx*(type===1?1.13:type===4?1.095:1);
    rect(x+i*e/7.5,z,e/7.5,2*rz*sqrt(1-(i/7.5)**2),y+2.634,high,'roof')
   }
  }
  function arbor(x,y,z,w,d,h){
   for(let e of sides){
    for(let k of sides)column(x+e*(w/2-.414),y,z+k*(d/2-.441),h,.123);
    shell.panel(x+e*(w/2-.414),y+h-.097,z,.18,.194,d,walnut,wood)
   }
   let n=Math.ceil(d/.296);
   for(let j=0;j<=n;j++)shell.panel(x,y+h+.102,z-d/2+j*d/n,w,.239,.094,ash,wood,0,[-.326,0,0]);
   rect(x,z,w,d,y+h-.19,y+h+.25,'roof')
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
    for(let u of [-1.22,1.31,3.84])therapy(u,y,.451);
    table(1.31,y,-2.296,4.818,.884,.814,wood);
    towels(1.31,y+.814,-2.293);
    for(let u of [0,2.6])bottle(u,y+.814,-2.264,.11,hue);
    rest(1.34,y,1.609,'海风冥想',[1.306,y+1.145,-.209],[1.306,y+1.633,6.634],2.38)
   }else{
    rug(.38,y,.219,6.77,4.618);
    sofa(.179,y,-1.054,4.869);
    table(.283,y,.622,3.148,1.475,.43,wood);
    teaSet(.314,y+.43,.621);plant(r-1.36,y,1.106,.583,1.933);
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
     shell.face(up(p,y+.186),up(q,y+.186),up(q,y+h-.204),up(p,y+h-.204),0xc3ebec,pane);
     if(!(j%3))shell.panel(p[0],y+h*.5,p[1],.092,h,.092,brass,brushed)
    }else{
     let t=lerp(a,b,(j+.5)/n),[u,v]=arc(t),r=Math.atan2(rz*cos(t),rx*sin(t));
     const bottom=.11+(h-1.05)*(.5+.49*cos(PI*2*j/n+(style===2?1:0)))*.67;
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
    if(guest)suite();else if(spa)sanctuary(y,i);else teaRoom(y)
   }else if(spa)sanctuary(y,i);
   else if(i===1){
    bed(5.256,y,-.327);
    panelWall(4.779,y,-2.269,6.681,rise-.38,.174);
    slats([2.355,-2.249],[2.355,.695],y,rise-.38,17);
    plant(-8.969,y,2.477,.547,2.016);
    sofa(-1.477,y,-1.045,3.726);table(-1.44,y,.756,2.429,1.095,.521);teaSet(-1.455,y+.522,.75)
   }else{
    teaTable(1.486,y,1.447,true);
    plant(6.714,y,-2.578,.684,1.989)
   }
  }
  signature();porch();occlude();finishPrinting();
  const description='从门厅沿木梯上楼，共 '+levels+' 层。'+(tea?'一层临海长桌可以品茶，楼上有日晷。':spa?'到理疗床边选香，或穿过玻璃厅去泡池。':'首层有起居室、卧室和浴室，朝海走出去是无边池。');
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
  for(let m of [shell,trim,room,fine,leaves])m.end()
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
 build('E2','中舍 · 晨汐',3,0x467971,1,'02   /   DAYBREAK');
 build('E3','南舍 · 月轮',4,0x9c6558,2,'03   /   LUNA');
 build('Q','海上茶厅',2,0x75846b,3,'TEA   /   CAMELLIA');
 build('G','水疗亭',3,0x628d86,4,'SPA   /   NEREID');
 water.instanceMatrix.needsUpdate=true;vapor();
 return {root,houses,pools:pools10}
})();
