// 流晶西坡 | A · 松巅温泉街 / B · 云梯茶坊
// Module factory: no registration outside the supplied, rotated parcel.
function JadeAB10(ctx){
 const {lot,id,far,group,at,box}=ctx;
 const {PI,cos,sin,abs,max,min,hypot,sqrt,atan2}=Math,TAU=2*PI;
 const {plain,brushed:metal,oak,ipe,travertine:stone,wool,softGlass:glass,
        shadedGlass:smoke,luminous:lit,frameMat:slate,hash}=R8;
 const A=lot.group==='A',k=lot.index,code=k+(A?0:7);
 // Roof type, storeys, cantilever, materials, activity and stock travel together.
 const catalog=[
  ['松瀑泉庭','PINE FALLS',5,0,-1,0x204d49,0x98724a,0xe3dbc6,'松针石汤','松木檐下有泉水沿铜槽流进石池，五楼平台可望湖。',['towel','soap','tea','water']],
  ['山茶花颜馆','CAMELLIA',4,1,1,0x903f43,0xbd8165,0xffdfcb,'山茶香浴','在花瓣形廊檐下调一池花汤，乘梯到芳香理疗室。',['flowers','oil','soap','sunscreen']],
  ['叠岚汤宿','THE CLOUD STEPS',7,2,-1,0x245362,0x886046,0xdde3d9,'青瓷泉','沿七层错台向上，去屋顶的青瓷泡池收集天色。',['tea','towel','kit','lamp']],
  ['竹风息舍','BAMBOO COURT',5,3,1,0x57754d,0x9d713b,0xf2e4be,'竹露浴','竹屏后放慢呼吸，去空中静室躺看松林。',['tea','water','towel','socks']],
  ['炭火雪松屋','CEDAR EMBERS',4,4,-1,0x743822,0x734831,0xeed6ae,'雪松暖汤','铜炉与木格围成暖泉，楼上有雪松理疗榻。',['soap','salt','oil','towel']],
  ['枕霞疗养楼','AMBER RIDGE',6,5,1,0x964a37,0xb27843,0xffe6c5,'霞光汤','在琥珀色廊窗旁做呼吸练习，或到六楼看山脊落日。',['kit','tea','towel','water']],
  ['月泊温泉馆','MOON POOL',5,6,-1,0x414f77,0x856455,0xe6e2e9,'月色银泉','月环映在水中，顶层有露天泡池和观星席。',['lamp','soap','towel','tea']],
  ['云梯茶楼','THE TEA TERRACES',3,7,-1,0x285c45,0x71432c,0xead9af,'焙一盏山茶','照着火候醒茶、注水、出汤，再去三层茶坛看湖。',['tea','cake','jam','water']],
  ['盐花模印社','SALT & BLOOM',2,8,1,0x286c76,0x9a6543,0xe4eae1,'压一枚花皂','选色，压印花皂纹样，拍下成品再上二楼晒太阳。',['soap','oil','flowers','salt']],
  ['岭上手冲房','RIDGE ROASTERS',4,9,-1,0x563b35,0x975a35,0xf4debd,'手冲慢滤','调整注水时机，完成一杯手冲。山顶有露天咖啡座。',['coffee','milk','bun','loaf']],
  ['靛溪织染院','INDIGO WEAVES',3,10,1,0x294e78,0x8c6953,0xe5e6dd,'织一方靛布','在立式木织机挑色穿梭，楼上有对景茶席与晒布架。',['breeze','orchid','grove']],
  ['梅窗果点铺','PLUM BLOSSOM',2,11,-1,0x863755,0xb26954,0xf1d6bd,'双莓果点','在果香小院按节奏装饰莓果点心，二楼可歇脚品茶。',['berry','jam','bun','cake']],
  ['照山灯茶馆','THE LANTERN ROOM',4,12,1,0x914025,0x946137,0xf1dcb7,'扎一盏山灯','择色、绷绢、点灯，在灯架前拍下自己的作品。',['lamp','postcard','shell','tea']]
 ];
 const [title,en,N,form,sign,ink,cedar,chalk,feature,desc,stock]=catalog[code];
 const cream=0xffefd6,black=0x273537,gold=0xb9945e,amber=0xffd295,white=0xfff2c9;

 // Use one smooth, indexed bevel per cushion proportion. Fine metal strips
 // need only their exposed sides. All of the submitted geometry stays batched.
 function efficient(base){
  const panel=(x,y,z,w,h,d,col,M=plain,round=0,rot=null)=>{
   if(round&&base.primitive){
    const cache=JadeAB10.bevels||(JadeAB10.bevels=new Map()),key=w+' '+h+' '+d+' '+round;
    let g=cache.get(key);
    if(!g){
     g=new T.BoxGeometry(1,1,1,3,3,3);
     const r=min(round,min(w,h,d)*.493),p=g.attributes.position,n=g.attributes.normal;
     for(let j=0;j<p.count;j++){
       let a=p.getX(j),b=p.getY(j),c=p.getZ(j);
       const u=abs(a)>.35?Math.sign(a):0,v=abs(b)>.35?Math.sign(b):0,t=abs(c)>.35?Math.sign(c):0;
       const length=hypot(u,v,t),X=u/length,Y=v/length,Z=t/length;
       n.setXYZ(j,X,Y,Z);
       p.setXYZ(j,Math.sign(a)*(w*.5-r)+X*r,Math.sign(b)*(h*.5-r)+Y*r,Math.sign(c)*(d*.5-r)+Z*r)
     }
     cache.set(key,g)
    }
    return base.primitive(g,x,y,z,1,1,1,col,M,rot)
   }
   if(!round&&!rot&&h>.17&&w<.256&&d<.29){
    // Crossed blades for free-standing slender ribs and mullion beading.
    const X=w*.5,Y=h*.5,Z=d*.5;
    base.face([x-X,y-Y,z],[x+X,y-Y,z],[x+X,y+Y,z],[x-X,y+Y,z],col,M);
    base.face([x,y-Y,z-Z],[x,y-Y,z+Z],[x,y+Y,z+Z],[x,y+Y,z-Z],col,M);return
   }
   base.panel(x,y,z,w,h,d,col,M,round,rot)
  };
  // No inner end caps on accent rods buried in adjacent surfaces.
  function pole(p,q,r,c,M=plain,n=12){
   if(r>.034)return base.pole(p,q,r,c,M,n);
   const a=new T.Vector3(...p),b=new T.Vector3(...q),axis=b.clone().sub(a).normalize();
   const X=new T.Vector3().crossVectors(axis,abs(axis.y)>.88?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(r);
   for(const v of [X,new T.Vector3().crossVectors(X,axis)]){
    base.face(a.clone().add(v).toArray(),a.clone().sub(v).toArray(),b.clone().sub(v).toArray(),b.clone().add(v).toArray(),c,M)
   }
  }
  return {...base,panel,pole}
 }
 const m=efficient(ctx.m),f=efficient(ctx.fine);
 const floor=.03,first=A?4.92:4.69,H=A?3.92:4.06;
 const floors=Array.from({length:N},(_,i)=>i?first+H*(i-1):floor);
 const top=floors[N-1],sides=[-1,1],actions=[],counters=[],shots={};
 const stages=['一楼','二楼','三楼','四楼','五楼','六楼','七楼'];
 const cap=(x,a,b)=>min(b,max(x,a)),lerp=(a,b,t)=>a+(b-a)*t;
 const wp=(x,y,z,yaw=0,pitch=-.06)=>{const p=at(x,y,z);return {x:p.x,y:p.y,z:p.z,yaw:yaw-lot.a,pitch}};
 const hit=(x,z,w,d,y,h,type='wall',a=0)=>box(x,z,w,d,y,y+h,type,a);
 const erect=(batch,x,z,w,d,y,h,c,M=plain,type='wall')=>{
   batch.panel(x,y+h/2,z,w,h,d,c,M);hit(x,z,w,d,y,h,type)
 };
 const rect=(b,x,y,z,w,d,c,M=plain)=>{
   const u=w/2,v=d/2;
   b.face([x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v],c,M)
 };
 const yz=(p,y)=>[p[0],y,p[1]];
 function action(x,y,z,r,label,fn,kind){
   ctx.action(x,y,z,r,label,fn);
   actions.push({x,y,z,r,label,kind})
 }
 // Match the oriented shape to the actual jambs and rails. Angles are radians.
 function span(b,p,q,y,h,width,c,M=plain,kind=null){
   const dx=q[0]-p[0],dz=q[1]-p[1],l=hypot(dx,dz),a=-atan2(dz,dx);
   const x=(p[0]+q[0])*.5,z=(p[1]+q[1])*.5;
   if(width<=.19){
    const U=width*.5*dz/l,W=-width*.5*dx/l;
    const edge=(p,k,t)=>[p[0]+k*U,y+t,p[1]+k*W];
    for(const s of sides)b.face(edge(p,s,0),edge(q,s,0),edge(q,s,h),edge(p,s,h),c,M);
    if(h>=.06)b.face(edge(p,1,h),edge(q,1,h),edge(q,-1,h),edge(p,-1,h),c,M)
   }else b.panel(x,y+h*.5,z,l+.004,h,width,c,M,0,[0,a,0]);
   if(kind)hit(x,z,l+.004,width,y,h,kind,a)
 }
 function curtain(b,p,q,lo,hi,col,M=plain){
   b.face(yz(p,lo),yz(q,lo),yz(q,hi),yz(p,hi),col,M)
 }
 function pane(p,q,y,h,kind='glass',thick=.104){
   const dx=q[0]-p[0],dz=q[1]-p[1];
   hit((p[0]+q[0])/2,(p[1]+q[1])/2,hypot(dx,dz)+.006,thick,y,h,kind,-atan2(dz,dx))
 }
 const lerp2=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)];
 // All lots reuse the same small material set. Warm indirect light in the
 // occupied bands follows the island clock, even with real-time shadows off.
 function finishes(){
   if(JadeAB10.finishes)return JadeAB10.finishes;
   const dusk=typeof nightMix==='undefined'?{value:0}:nightMix;
   const time=typeof waveTime==='undefined'?{value:0}:waveTime;
   function warm(base,name){
     if(!base?.clone)return base;
     const mat=base.clone(),load=base.onBeforeCompile,key=base.customProgramCacheKey();
     mat.name='流晶 · '+name;mat.userData.islandLight=true;
     mat.customProgramCacheKey=()=>key+'/jadeAB/indoor';
     mat.onBeforeCompile=function(sh,...args){
       load.call(this,sh,...args);sh.uniforms.terraceDusk=dusk;
       sh.vertexShader='varying vec3 jadeP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njadeP=position;');
       sh.fragmentShader='varying vec3 jadeP;uniform float terraceDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 j=jadeP.xz;
         float shade=smoothstep(.0,.58,abs(j.y+7.99));
         float well=pow(.5+.5*cos(.96*j.x-.15)*cos(.88*j.y),4.);
         float rim=.39*exp(-1.15*abs(abs(j.x)-6.1))+.28*exp(-2.31*abs(j.y+2.33));
         float halo=.18+.22*well+.33*rim;
         vec3 fire=vec3(1.,.649,.353);
         outgoingLight+=diffuseColor.rgb*(.087+.062*shade+fire*halo*(.28+1.61*terraceDusk));
         #include <opaque_fragment>`)
     };
     return mat
   }
   const spring={value:new T.Vector4(0,-900,0,1)};
   // Narrow vapour veils over the two pools. The clock is shared by the
   // island shaders; the only live adjustment is the selected tub's warmth.
   const vapour=R8.phong('松巅 · 水汽',0xffffff,12,0,{transparent:true,opacity:.14,depthWrite:false});
   vapour.userData.islandLight=true;
   vapour.customProgramCacheKey=()=>'JadeAB/steam';
   vapour.onBeforeCompile=sh=>{
     sh.uniforms.jadeT=time;sh.uniforms.mixAB=spring;
     sh.vertexShader='varying vec3 fogAB;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfogAB=position;');
     sh.fragmentShader='varying vec3 fogAB;uniform vec4 mixAB;uniform float jadeT;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       float hAB=fogAB.y>3.?mod(fogAB.y-4.92,3.92):fogAB.y-.03;
       float upAB=clamp((hAB-.71)/1.57,.0,1.);
       float uAB=abs(fogAB.x)-(fogAB.y>3.?5.96:6.238);
       float vAB=hAB-jadeT*.26;
       float wAB=cos(2.381*uAB+.53*jadeT+sin(vAB*6.1))+.36*cos(7.*uAB+5.42*vAB);
       float fadeAB=smoothstep(.0,.18,upAB)*(1.-smoothstep(.22,1.,upAB))*(1.-smoothstep(.5,1.86,abs(uAB)));
       vec3 worldAB=inverseTransformDirection(-normalize(vViewPosition),viewMatrix)*length(vViewPosition)+cameraPosition;
       float activeAB=1.-smoothstep(2.1,3.21,distance(worldAB,mixAB.xyz));
       diffuseColor.a=fadeAB*(.089+.057*wAB)*(1.+activeAB*(mixAB.w-1.)*.58);
       outgoingLight=vec3(.809,.933,.947);
       #include <opaque_fragment>`)
   };
   const water=R8.phong('松巅 · 温泉',0xffffff,104,0xb9ddda,{vertexColors:true});
   water.userData.islandLight=true;
   water.customProgramCacheKey=()=>'JadeAB/ripples';
   water.onBeforeCompile=sh=>{
    sh.uniforms.jadeTime=time;sh.uniforms.jadeDusk=dusk;sh.uniforms.flowAB=spring;
    sh.vertexShader='varying vec3 springP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspringP=position;');
    sh.fragmentShader='varying vec3 springP;uniform vec4 flowAB;uniform float jadeTime,jadeDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=springP.xz;float t=jadeTime;
      float a=sin(q.x*12.+sin(q.y*8.+t)*1.41+t*.87);
      float b=cos(q.y*17.+sin(q.x*8.-t*.79)+t*1.37);
      float c=sin(q.x*22.-t*1.74+q.y*12.+1.32*a);
      float change=1.-smoothstep(2.16,3.59,distance(inverseTransformDirection(-normalize(vViewPosition),viewMatrix)*length(vViewPosition)+cameraPosition,flowAB.xyz));
      float ripple=pow(max(.0,.42*a+.35*b+.33*c),5.);
      float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      vec3 blue=vec3(.146,.487,.452);
      outgoingLight=outgoingLight*(.7+.1*c)+blue*(.46+.17*glint)+vec3(.93,.99,.91)*(ripple*.77+.071*glint);
      outgoingLight+=vec3(.03,.256,.244)*jadeDusk+change*vec3(.152,.035,-.007)*(flowAB.w-1.)*(1.+ripple);
      #include <opaque_fragment>`)
   };
   return JadeAB10.finishes={spring,vapour,lime:warm(stone,'洞石'),timber:warm(oak,'枫木'),linen:warm(wool,'细麻'),water}
 }
 const {lime,timber,linen,water,spring,vapour}=finishes();
 // Cross-sections. The envelope of an upper storey recedes inside its deck.
 // The lift and all vertical supports stay on a continuous service spine.
 function profile(i){
   const t=i/(N-1),r=sin(t*PI),step=i%2?1:-1;
   const cx=[.63*r,-.58*t,1.29*t,-.7*r,.84*t,-1.15*t,.81*r,.38*t,-.42*t,.85*t,-.57*t,.77*t,-.61*t][form];
   const width=13.73-[1.1,1.85,2.24,.94,1.57,1.87,1.32,1.2,.85,1.93,1.7,.73,1.54][form]*t;
   const rear=-9.43+.62*t;
   function front(x){
    const u=(x-cx)/width,a=abs(u),c=cos(PI*u);
    const shape=[
     1.53*(1-u*u),1.27*cos(u*TAU)+.29*c,1.44*u+.43*step*c,
     2.32*a*a-.76,.93*cos(PI*u*3)-.57*u,1.31*sin(u*PI)+.39*c,
     1.42*sqrt(max(0,1-u*u))-.85*a,
     2.15*a-1.07,1.49*cos(PI*(u-.49))-.53,.85*sin(u*PI)-.93*cos(TAU*u),
     1.4*cos(PI*u*2.21)-.447,.42+1.28*c,1.29*sin(PI*u*1.57)+.47*step
    ][form];
    return cap(7.81+shape-(A?3.84:2.27)*t,i===1?5.12:3.81,9.91)
   }
   return {cx,width,rear,front,t}
 }
 const profiles=floors.map((_,i)=>profile(i));
 function stripXs(lo,hi,steps){return Array.from({length:steps+1},(_,j)=>lerp(lo,hi,j/steps))}
 function plate(i){
   const y=floors[i],{width:w,cx:c,front,rear}=profiles[i],dep=i?.293:.089;
   const skin=ctx.skin(dep),edge=stripXs(c-w,c+w,18),a=y-dep;
   for(let n=1;n<edge.length;n++){
    const x=edge[n-1],u=edge[n],p=[x,y,front(x)],q=[u,y,front(u)],b=[u,y,rear],d=[x,y,rear];
    skin(p,q,b,d);m.face(p,q,b,d,i%2?0xd6bda1:chalk,i%2?timber:lime);
    m.face([x,a,rear],[u,a,rear],[u,a,q[2]],[x,a,p[2]],cream,lime);
    curtain(m,[x,p[2]],[u,q[2]],a,y,chalk,lime);
    if(i){
     const pt=[x,p[2]],qt=[u,q[2]];
     curtain(m,pt,qt,y-.168,y-.122,gold,metal);
     span(m,pt,qt,y-.224,.029,.052,amber,lit);
     curtain(m,pt,qt,y+.055,y+1.089,0x69979c,smoke);pane(pt,qt,y,1.184,'rail',.132);
     span(m,pt,qt,y+1.088,.084,.084,ink);
     if(n%2)m.panel(x,y+.586,p[2],.071,1.148,.071,gold,metal)
    }
   }
   curtain(m,[c-w,rear],[c+w,rear],a,y,chalk,lime);
   for(const s of sides){
    const x=c+w*s,z=front(x);
    curtain(m,[x,rear],[x,z],a,y,chalk,lime);
    if(i){
     span(m,[x,rear],[x,z],y,1.153,.11,0x87a7a4,smoke,'rail');
     span(m,[x,rear],[x,z],y+1.099,.079,.14,ink);
     span(m,[x,rear],[x,z],y-.187,.06,.108,amber,lit);
     for(let j=0;j<=6;j++)m.panel(x,y+.55,lerp(rear,z,j/6),.069,1.14,.069,gold,metal)
    }
   }
   if(i){
    const p=[c-w,rear],q=[c+w,rear];
    span(m,p,q,y,1.16,.068,0x7c9a9f,smoke,'rail');
    span(m,p,q,y+1.11,.095,.096,ink);
    for(let j=-6;j<=6;j++)m.panel(c+j*w/6,y+.56,rear,.068,1.12,.072,ink)
   }
   // Compact far profile with deep fascias and a darkened underside.
   const xs=stripXs(c-w,c+w,6);
   for(let j=1;j<xs.length;j++){
    const x=xs[j-1],u=xs[j],p=[x,front(x)],q=[u,front(u)];
    curtain(far,p,q,a,y,cream);far.face(yz(p,y),yz(q,y),[u,y,rear],[x,y,rear],chalk);
    far.face([x,a,rear],[u,a,rear],yz(q,a),yz(p,a),0x7e6958);
    if(i)curtain(far,p,q,y,y+.88,0x668184)
   }
   for(const s of sides){
    const x=c+w*s;
    curtain(far,[x,rear],[x,front(x)],a,y,cream);
    if(i)curtain(far,[x,rear],[x,front(x)],y,y+.83,0x5c7778)
   }
 }
 // Warm mullions frame real panes. Side loggias and the recessed entrance
 // have dedicated thresholds; an open door never gets a glass collider.
 function enclosure(i){
   const here=profiles[i],next=profiles[i+1],y=floors[i],h=floors[i+1]-y-.293;
   const L=max(here.cx-here.width,next.cx-next.width)+1.22;
   const R=min(here.cx+here.width,next.cx+next.width)-1.22;
   const back=-7.86,door=i?1.92:2.13;
   function front(x){
    const setback=i?1.74:.92;
    const recess=A?.45:2.24*max(0,1-abs(x)/6.2);
    return max(i?1.214:4.31,min(here.front(x),next.front(x))-setback-recess)
   }
   const portal=min(front(-door),front(door));
   function bay(p,q,j,side){
    const len=hypot(p[0]-q[0],p[1]-q[1]),backlit=side==='back';
    const full=side==='side'&&j===1||backlit&&j===2;
    const warm=hash(j+code*17,i*7+side.length*23);
    const solid=full||side==='front'&&((j===0&&k%3===0)||(j===4&&k%2));
    const lo=y+(i?.35:.23),hi=y+h-(backlit?.5:.32);
    if(solid){
     span(m,p,q,y,h,.223,full?chalk:ink,full?lime:timber,'wall');
     span(f,p,q,y+h-.45,.046,.256,gold,metal);
     const t=lerp2(p,q,.5);
     f.panel(t[0],y+h*.54,t[1],.245,h*.41,.26,amber,lit);
     curtain(far,p,q,y,y+h,full?chalk:ink)
    }else{
     curtain(m,p,q,lo,hi,warm>.55?0xcbe4e1:0x93b7bf,backlit?smoke:glass);
     pane(p,q,y,h);
     span(m,p,q,y,lo-y,.16,backlit?ink:cedar,ipe);
     span(m,p,q,hi,y+h-hi,.18,chalk,lime);
     span(f,p,q,hi-.047,.049,.201,amber,lit);
     span(f,p,q,lo+.018,.042,.184,gold,metal);
     if(backlit||warm>.63){
      const n=lerp2(p,q,.43);
      f.panel(n[0],(lo+hi)/2,n[1],.054,hi-lo,.054,black)
     }
     if((warm>.49||!A)&&side==='front'){
      const count=A?2:4;
      for(let l=0;l<count;l++){
       const v=lerp2(p,q,.095+.14*l/len);
       f.panel(v[0],y+h*.5,v[1]+.106,.065,h-.17,.171,cedar,timber,0,[0,.347,0])
      }
     }
     curtain(far,p,q,y,y+h,warm<.41?0x3e5e64:0x748688);
     if(warm>.6)curtain(far,p,q,hi-.29,hi,0xe9bd82,lit)
    }
    m.panel(p[0],y+h*.5,p[1],.132,h,.132,black);
    if(!i||j%2===0)f.panel(p[0],y+h*.5,p[1],.155,h-.09,.169,cedar,timber)
   }
   for(const s of sides){
    const a=s<0?L:R;
    const xs=stripXs(s*door,a,5),pts=xs.map((x,j)=>[x,j?front(x):portal]);
    for(let j=0;j<5;j++)bay(pts[j],pts[j+1],j,'front');
    const end=pts.at(-1)[1],ns=5;
    for(let j=0;j<ns;j++){
     const p=[a,lerp(end,back,j/ns)],q=[a,lerp(end,back,(j+1)/ns)];
     bay(p,q,j,'side')
    }
    // Rear service core interrupts the window band, leaving an unobstructed lift view.
    for(let j=0;j<4;j++){
     const x=lerp(a,s*1.92,j/4),u=lerp(a,s*1.92,(j+1)/4);
     bay([x,back],[u,back],j,'back')
    }
    // An inhabited corner is legible from the bottom of the hill.
    if(A&&((s===sign&&i%2===0)||k===4||k===5)){
     const x=a+s*.29;
     for(let j=0;j<6;j++){
      const z=back+2.14+j*.267;
      m.panel(x,y+h/2,z,.264,h,.114,k===4?cedar:ink,ipe,0,[0,.22*s,0]);
      if(!j)hit(x,back+2.82,.31,1.51,y,h,'wall')
     }
    }
    m.panel(s*(door-.032),y+h*.5,portal,.195,h,.296,cedar,timber);
    hit(s*(door-.032),portal,.211,.304,y,h,'post');
    f.panel(s*(door-.141),y+h*.5,portal+.06,.031,h-.187,.06,amber,lit)
   }
   const lintel=i?2.82:3.36;
   erect(m,0,portal,door*2,.28,y+lintel,h-lintel,ink,timber);
   span(f,[-door,portal],[door,portal],y+lintel,.031,.308,white,lit);
   curtain(far,[-door,portal],[door,portal],y,y+h,black);
   if(i===0)porch(portal);
   return portal
 }
 // Portico with a swept timber soffit. Identical samples go to the walk/flight skin.
 function porch(z){
   const front=9.41,edge=A?4.41:5.04;
   const skin=ctx.skin(.207);
   const canopy=(x,r)=>[x,3.97+(A?.212:.258)*(x/edge)**2+.07*cos(x*1.3+k)+r*.071,
       lerp(z+.041,front+.34*cos(x*.48+k),r)];
   for(let i=0;i<16;i++){
    const x=edge*(i/8-1),u=x+edge/8,p=canopy(x,1),q=canopy(u,1),b=canopy(u,0),c=canopy(x,0);
    roofCell(p,q,b,c,.207,ink,skin,m,ipe);
    trimRoof(m,p,q,.207,gold,metal);trimRoof(m,c,b,.207,ink);
    if(!i)trimRoof(m,p,c,.207,ink);if(i===15)trimRoof(m,q,b,.207,ink);
    f.pole([x,c[1]-.237,c[2]],[x,p[1]-.237,p[2]],.051,cedar,timber,7)
   }
   for(let s of sides){
    const x=s*(edge-.75),v=front-.894;
    const h=canopy(x,.81)[1]-.193;
    m.disc(x,h*.5,v,.144,h,cedar,ipe,16);hit(x,v,.31,.31,0,h,'post');
    for(const off of [.19,.65,h-.23])f.disc(x,off,v,.189,.133,gold,metal,18);
    m.disc(x,.26,v,.241,.52,black,slate,14);hit(x,v,.482,.482,0,.55);
    m.panel(x,h-.22,v,.697,.149,.649,cedar,ipe);
    f.panel(x,h-.118,v,.476,.173,.876,ink);
    f.pole([s*2.71,3.66,front-.46],[s*2.71,4.12,front-.46],.014,gold,metal,6);
    lantern(s*2.71,3.31,front-.46,.264,.76);
    const walkZ=(z+10.35)*.5;
    rect(m,s*1.784,.047,walkZ,.046,10.35-z,gold,metal)
   }
   for(let j=0;j<7;j++)rect(f,0,.052,lerp(z+.24,10.18,j/6),3.47,.025,ink);
   m.panel(0,3.327,front-.33,3.71,1.007,.195,ink,timber);
   m.panel(0,3.81,front-.194,3.78,.068,.11,gold,metal);
   R8.plaque(group,0,3.34,front-.224,title,en,3.56,0,{bg:'#'+ink.toString(16).padStart(6,'0')});
   hit(0,front-.33,3.71,.21,2.82,1.01,'sign');
   // Timber ribs project from the stone cheeks; the central path stays clear.
   for(let s of sides){
    for(let j=0;j<7;j++){
     const x=s*(10.63+j*.337),v=8.69-.214*j;
     const h=2.26+.64*sin(PI*j/7)+.29*cos(k*.9+j*.34);
     m.panel(x,h*.5,v,.147,h,.292,j%3?cedar:ink,ipe,0,[0,s*.31,0]);
     hit(x,v,.147,.292,0,h,'post',s*.31);
     f.panel(x,h-.175,v+.157,.074,.25,.037,amber,lit)
    }
    grow(s*8.931,0,8.712,1.71+s*.273,.551,true)
   }
 }
 function roofCell(p,q,r,s,depth,c,skin,batch,mat){
   const lower=v=>[v[0],v[1]-depth,v[2]];
   batch.face(p,q,r,s,c,mat);
   if(skin){skin(p,q,r,s);batch.face(lower(p),lower(s),lower(r),lower(q),mat===smoke?0xb4e5e8:0xb08b61,mat===smoke?glass:timber)}
 }
 function trimRoof(b,p,q,d,c,mat=plain){
   b.face(p,[p[0],p[1]-d,p[2]],[q[0],q[1]-d,q[2]],q,c,mat)
 }
 // The roof is one continuous height field. Ridges, barrel vaults,
 // scissor folds and swept tea-house eaves have distinct load lines.
 function crown(){
   const pf=profiles[N-1],w=pf.width+.37,c=pf.cx;
   const breadth=[3.7,2.9,3.37,2.75,3.17,2.93,3.9,5.57,5.23,4.78,4.92,5.22,4.99][form];
   const profile=(u,v)=>{
    const a=abs(u),b=sin(PI*v),s=sin(PI*u),l=cos(PI*u),vault=sqrt(max(0,1-u*u));
    const arch=[.79*l+.581*b+.657*a*a,1.671*cos(2*PI*u)-.49*s,
      2.23*(u+.9)+.536*l,3.66*vault,.92*(1+cos(u*PI*3)),1.62*(1-u)+1.22*b,
      3.31*vault+.6*s,2.77*b**3+.792*a*a,
      2.71*(1-abs(2*a-1))+.587*b,2.88*abs(u+.12)+.834*b,
      .803*(1+cos(u*PI*4))+.77*v,3.418*b*b+.871*a**4,2.737*(1-a)+1.48*abs(2*v-1)
    ][form];
    const reveal=A?Math.exp(-(((u*w+c-sign*5.96)/4.56)**4)):0;
    const raw=breadth+[1.55*s,.85*l,2.09*u,1.7*l,1.09*cos(TAU*u),2.67*s,1.1*l,1.46*a*a,.59*s,-1.44*l,.761*s,1.66*a*a,.88*s][form];
    const front=lerp(raw,-1.95,reveal);
    return [c+w*u,top+4.21+arch+(form===1?1.58:0)+.47*a*a*v,lerp(-9.43,front,v)]
   };
   const depth=.277,skin=ctx.skin(depth);
   for(const b of [m,far]){
    const near=b===m,nu=near?28:14,nv=near?10:5;
    const point=(i,j)=>profile(2*i/nu-1,j/nv);
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
     const p=point(i,j+1),q=point(i+1,j+1),r=point(i+1,j),s=point(i,j);
     const lanternBay=(i>=nu*.39&&i+1<=nu*.61&&j>=nv*.32&&j+1<=nv*.93);
     const color=lanternBay?0x8dc9cb:i%3?ink:colorTint(ink,.846);
     roofCell(p,q,r,s,depth,color,near?skin:null,b,lanternBay&&near?smoke:near?slate:plain);
     if(!j)trimRoof(b,r,s,depth,gold);
     if(j===nv-1){
      trimRoof(b,p,q,depth,cedar);
      if(near)f.pole([p[0],p[1]-.152,p[2]],[q[0],q[1]-.152,q[2]],.049,white,lit,6)
     }
     if(i===0)trimRoof(b,s,p,depth,ink);
     if(i===nu-1)trimRoof(b,q,r,depth,ink);
     if(near){
       const lift=(pt,h)=>[pt[0],pt[1]+h,pt[2]];
       // Standing seams sit flush with the shell; use quads for the fine seams.
       const dx=(q[0]-p[0])*.036;
       f.face(lift(p,.018),lift(s,.018),[s[0]+dx,s[1]+.018,s[2]],[p[0]+dx,p[1]+.018,p[2]],gold,metal);
       if(i%4===2){
        const pt=(v,s)=>[v[0]+s,v[1]-.291,v[2]];
        f.face(pt(p,-.073),pt(p,.073),pt(s,.073),pt(s,-.073),black);
        f.face(pt(p,-.073),pt(s,-.073),lift(pt(s,-.073),-.097),lift(pt(p,-.073),-.097),cedar,timber)
       }
     }
    }
   }
   // Actual sloping roof height at the support axes, including the soffit.
   for(const s of sides){
    for(let j of [1,7]){
     const p=profile(s*12/14,j/10),x=p[0],z=p[2],h=p[1]-top-.22;
     ctx.m.panel(x,top+h*.5,z,.225,h,.253,cedar,ipe);
     far.panel(x,top+h*.5,z,.263,h,.284,cedar);
     hit(x,z,.225,.253,top,h,'post');
     f.panel(x,top+h-.394,z,.457,.215,.436,gold,metal)
    }
   }
 }
 function colorTint(value,scale){
   const r=(value>>16)&255,g=(value>>8)&255,b=value&255;
   return (Math.floor(r*scale)<<16)|(Math.floor(g*scale)<<8)|Math.floor(b*scale)
 }
 // Pottery, turned timber and pools share an indexed profile convention:
 // each sample is a radius and the height above its base.
 function wheel(b,x,y,z,rows,color,mat=plain,n=18,ratio=1){
   const pt=([r,h],i)=>[x+r*cos(TAU*i/n),y+h,z+r*ratio*sin(TAU*i/n)];
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const q=pt(rows[j-1],i+1);
    b.face(pt(rows[j-1],i),pt(rows[j],i),rows[j][0]?pt(rows[j],i+1):q,q,Array.isArray(color)?color[(j-1)%color.length]:color,mat)
   }
 }
 function lantern(x,y,z,r,h){
   const warm=A?(k===6?0xffe9cf:0xffcb87):k%2?0xffb06e:0xffdd9b;
   wheel(f,x,y-h*.5,z,[[r*.46,0],[r*.84,h*.09],[r,h*.31],[r,h*.72],[r*.86,h*.91],[r*.46,h]],warm,lit,16);
   for(let s of sides)f.disc(x,y+s*h*.493,z,r*.56,.061,black,metal,12);
   for(let j=0;j<6;j++){
    const u=cos(TAU*j/6),v=sin(TAU*j/6);
    f.pole([x+u*r,y-h*.31,z+v*r],[x+u*r,y+h*.31,z+v*r],.009,cedar,ipe,5)
   }
   m.panel(x,y,z,r*1.22,h*.771,r*1.22,warm,lit)
 }
 function grow(x,y,z,h,r,bloom=false){
   const pot=min(.56,h*.32);
   wheel(f,x,y,z,[[r*.57,0],[r*.793,pot*.093],[r,pot*.93],[r*.887,pot],[0,pot]],[cedar,ink,gold,0x543928],lime,14);
   hit(x,z,1.81*r,1.81*r,y,pot+.1,'planter');
   for(let j=0;j<8;j++){
     const a=j*2.4+x,s=sin(a),c=cos(a),k=.57+.49*hash(j,z*34|0),length=(h-pot)*k;
     const p=(u,t)=>{let l=u*r*(.373+j*.138),w=t*r*.24*sin(u*PI);
       return [x+c*l+s*w,y+pot+length*(u*(1.788-.061*j)-.826*u*u)-.21*abs(w),z+s*l-c*w]};
     for(let i=0;i<4;i++)for(let side of sides){
       const u=i/4,v=(i+1)/4;
       f.face(p(u,0),p(u,side),p(v,side),p(v,0),[0x52845d,0x2f7154,0x759852,0x86a563][(j+Number(side>0))%4])
     }
     if(bloom&&j<4){
       const pt=p(.95,0);
       for(let l=0;l<6;l++){
        const a=l*PI/3,dx=cos(a)*r*.241,dz=sin(a)*r*.241;
        f.face(pt,[pt[0]+.41*dx-.39*dz,pt[1]+.046,pt[2]+.41*dz+.39*dx],[pt[0]+dx,pt[1]+.133,pt[2]+dz],[pt[0]+.41*dx+.39*dz,pt[1]+.046,pt[2]+.41*dz-.39*dx],j%2?0xffc953:0xf77c5a)
       }
     }
   }
 }
 function cup(x,y,z,s=1){
   const profile=[[.059,0],[.074,.02],[.102,.128],[.091,.133],[.089,.104],[0,.104]].map(p=>p.map(v=>v*s));
   wheel(f,x,y,z,profile,[gold,ink,cream,cream,0x98592b],plain,11);
   f.disc(x,y-.004,z,.142*s,.014,cream,lime,10)
 }
 function tray(x,y,z){
   f.panel(x,y+.028,z,1.097,.056,.512,cedar,ipe);
   for(let s of sides){
    f.panel(x,y+.059,z+s*.244,1.102,.046,.032,gold,metal);
    cup(x+s*.344,y+.064,z+.069,.855)
   }
   wheel(f,x,y+.057,z-.071,[[.083,0],[.146,.082],[.126,.169],[.068,.21],[.079,.217],[.032,.233],[0,.256]], [ink,ink,ink,gold,cream,ink],plain,15);
   f.pole([x+.103,y+.14,z-.071],[x+.244,y+.255,z-.071],.037,ink,plain,8);
   f.pipe([[x-.114,y+.121,z-.071],[x-.198,y+.144,z-.071],[x-.184,y+.249,z-.071],[x-.097,y+.21,z-.071]],.021,ink,plain,5,6)
 }
 function towel(x,y,z,c){
   for(let j=0;j<3;j++){
    const x0=x+(j===2?0:(j-.5)*.235),v=y+.102+(j===2?.18:0);
    f.pole([x0,v,z-.244],[x0,v,z+.244],.109,j===1?c:cream,linen,14);
    for(let i=0;i<12;i++){
     const pt=(j,b)=>[x0+.112*cos(j*PI/6),v+.112*sin(j*PI/6),z+b];
     f.face(pt(i,.129),pt(i+1,.129),pt(i+1,.159),pt(i,.159),gold)
    }
   }
 }
 // Curved privacy screen. The ribs and the blocker use the same chords.
 function screen(x,y,z,w,h,bow){
   const foot=u=>[x+u*w*.5,z+bow*(1-u*u)];
   for(let j=0;j<8;j++){
    const p=foot(j/4-1),q=foot((j+1)/4-1);
    curtain(f,p,q,y+.133,y+h-.061,j%2?0xe5c789:0xe9d6b4,linen);
    for(let t of [0,.28,.81,1])span(f,p,q,y+t*(h-.054),.054,.084,cedar,timber);
    pane(p,q,y,h,'screen',.111);
    for(let i=0;i<2;i++){
      const u=lerp2(p,q,i*.5);
      f.panel(u[0],y+h*.5,u[1],.041,h,.087,cedar,timber)
    }
   }
 }
 const lobbyZ=-2.74,liftFace=-4.29;
 const stops=floors.map(y=>wp(0,y,lobbyZ,PI));
 const programs=floors.map((_,i)=>i===0?(A?'温泉前厅':'手作与品饮'):i===N-1?(A?'望湖露天汤':'山景茶席'):
    A?['静读茶廊','松木理疗室','窗边休息室'][(i+k)%3]:['赏艺阁','山茶书廊'][(i+k)%2]);
 function elevator(i){
   const y=floors[i],h=i===N-1?3.413:floors[i+1]-y-.293;
   const behind=-8.107,depth=liftFace-behind;
   hit(0,(liftFace+behind)/2,3.84,depth,y,h,'lift');
   m.panel(0,y+h/2,liftFace-.097,3.84,h,.194,ink,slate);
   far.panel(0,y+h/2,(liftFace+behind)/2,3.85,h,depth,ink);
   m.panel(0,y+h/2,behind,3.84,h,.044,0x84b1bc,glass);
   for(let s of sides){
    m.panel(1.846*s,y+h/2,(liftFace+behind)/2,.151,h,depth,chalk,lime);
    f.panel(s*.523,y+1.245,liftFace+.036,1.022,2.49,.064,0xb99870,metal);
    f.panel(s*.093,y+1.245,liftFace+.076,.035,2.44,.021,black,metal);
    m.panel(s*1.122,y+1.269,liftFace+.071,.117,2.548,.159,gold,metal);
    m.panel(s*1.24,y+1.269,liftFace+.088,.037,2.547,.127,white,lit);
    for(let j=0;j<4;j++)f.panel(s*(1.32+j*.14),y+h*.5,liftFace+.069,.041,h-.134,.102,cedar,timber);
    for(let j=0;j<4;j++)m.panel(s*1.83,y+h*.5,behind+.41+j*.922,.222,h,.14,cedar,ipe)
   }
   f.panel(1.429,y+1.21,liftFace+.147,.187,.52,.048,black,metal);
   for(let j of [-1,1])f.pole([1.429,y+1.21+j*.092,liftFace+.162],[1.429,y+1.21+j*.092,liftFace+.184],.049,white,lit,9);
   m.panel(0,y+2.585,liftFace+.053,2.317,.161,.196,gold,metal);
   // Illuminated floor number and a pair of direction chevrons.
   const segs=['','bc','abged','abgcd','fgbc','afgcd','afgecd','abc'][i+1];
   f.panel(0,y+2.978,liftFace+.04,.981,.509,.064,black);
   for(let [code,x,h0,w,d] of [['a',0,.151,.168,.023],['b',.086,.074,.022,.135],['c',.086,-.074,.022,.135],['d',0,-.151,.168,.023],['e',-.086,-.074,.022,.135],['f',-.086,.074,.022,.135],['g',0,0,.168,.021]])
    if(segs.includes(code))f.panel(x,y+2.978+h0,liftFace+.08,w,d,.012,amber,lit);
   for(let s of sides)for(let d of sides)f.pole([s*.298,y+2.978+s*.067,liftFace+.087],[s*.298+d*.07,y+2.978-s*.048,liftFace+.087],.014,amber,lit,5);
   if(i===N-1){
    m.panel(0,y+h+.047,-6.16,4.14,.211,4.25,ink,timber);
    hit(0,-6.16,4.14,4.25,y+h-.059,.212,'roof')
   }
   action(0,y,lobbyZ,1.93,'观景梯 · '+stages[i],()=>{
    const rows=[];
    for(let j=0;j<N;j++)if(j!==i)rows.push([stages[j]+' · '+programs[j],j===N-1?'乘梯到最高层':j===0?'回到临街入口':'沿玻璃廊赏景',()=>{
     Lift10.ride({id,title,stops,from:i+1,to:j+1,depth:lobbyZ-liftFace,half:1.025,clearance:4.492})
    },j===N-1]);
    Trips.pick(title+' · 观景梯','所在楼层　'+stages[i],rows)
   },'lift')
 }
 // A warm, physically supported counter. Local +Z is the shopping side.
 function retail(){
   const x=-sign*6.17,y=floor,z=.947,w=5.51,d=1.38,t=1.005,wide=stock.includes('breeze');
   m.panel(x,y+.452,z,w-.24,.904,d-.218,ink,timber);
   m.panel(x,y+t-.058,z,w,.116,d,chalk,lime);
   hit(x,z,w,d,y,t,'counter');
   for(let i=-17;i<=17;i++)f.panel(x+i*.146,y+.477,z+.611,.069,.786,.058,cedar,timber);
   for(let h of [.154,.822])f.panel(x,y+h,z+.645,w-.267,.021,.016,gold,metal);
   f.panel(x,y+.847,z+.596,w-.291,.021,.034,amber,lit);
   const caption=A?'汤屋小物':k===0?'茶山风味':k===1?'盐花手作':k===2?'咖啡与面包':k===3?'织染成衣':k===4?'今日果点':'灯下礼物';
   R8.plaque(group,x,y+.504,z+.651,caption,wide?'TEXTILE COLLECTION':'LOCAL GOODS',2.011,0,{bg:'#'+ink.toString(16).padStart(6,'0')});
   const goods=stock.map((key,i)=>({key,x:(i-(stock.length-1)/2)*(wide?1.51:1.211),y:t,z:-.08,scale:wide?.94:1,tagZ:.392}));
   const fn=ctx.counter(title+' · '+caption,x,y,z,0,goods);
   counters.push({x,y,z,a:0,w,d,goods});
   action(x,y,z+1.411,2.613,'挑选 · '+caption,fn,'counter');
   for(let s of sides){
    f.pole([x+2.56*s,y+t,z-.559],[x+2.56*s,y+2.971,z-.559],.043,cedar,ipe,7);
    f.panel(x+2.56*s,y+2.58,z-.543,.1,.429,.074,amber,lit)
   }
   f.panel(x,y+2.995,z-.551,5.34,.124,.157,gold,metal);
   f.panel(x,y+2.945,z-.359,5.29,.069,.489,cedar,timber);
   f.panel(x,y+2.89,z-.295,5.14,.041,.122,white,lit);
   shots.market=[[0,y+1.62,3.25],[x,y+1.19,z]]
 }
 // Shared pose controller. The normal Trips teardown restores the exact
 // approach position, third-person state and input on leave or teleport.
 function repose(label,x,y,z,mode,view=PI){
   const wet=mode==='bath',flat=mode==='mat',reach=mode==='tea'?.328:.43;
   const offset=(state.seat?1:-1)*reach,px=x+cos(view)*offset,pz=z+sin(view)*offset;
   const dest=at(px,y,pz),eye=wet?1.184:flat?1.075:1.312;
   const actor=typeof partnerModels!=='undefined'?partnerModels[state.seat]:null;
   let outside=false,cycle=1;
   const session={kind:wet?'jadeBath':'jadeRest',title:label,buttons:[]};
   const regimes=wet?['清凉 · 32°','温润 · 37°','暖流 · 40°']:['短息 · 6 秒','舒缓 · 9 秒','绵长 · 12 秒'];
   const adjust=()=>{cycle=(cycle+1)%3;if(wet)spring.value.w=cycle};
   session.buttons=[['KeyE',wet?'离池':'起身',()=>Trips.leave(),'main'],['KeyQ',wet?'调水温':'换节奏',adjust],['KeyC',()=>outside?'环顾':'合影',()=>{outside=!outside}],['Space','留影',()=>Trips.snapshot(title+' · '+label)]];
   if(wet)spring.value.set(dest.x,dest.y+.68,dest.z,cycle);
   session.tick=()=>{
     const t=session.t,b=R8.smooth(0,.69,t),o=session.origin;
     const wave=(t/(6+cycle*3))%1,p=.5-.5*cos(wave*TAU);
     const turn=view-lot.a-o.yaw;
     P.x=lerp(o.x,dest.x,b);P.z=lerp(o.z,dest.z,b);P.y=lerp(o.y,dest.y,b);
     P.yaw=o.yaw+atan2(sin(turn),cos(turn))*b+session.pan;
     P.pitch=lerp(o.pitch,flat?.35:wet?-.121:-.097,b)+session.tilt;
     Trips.status(regimes[cycle]+'　'+(wave<.5?'吸气':'呼气'),wet?'Q 换一股泉水　·　C 看全景':'跟随光带呼吸　·　拖动环顾',p)
   };
   session.lens=()=>{
     if(outside){
      const a=view+.54+session.pan*.64,d=wet?3.21:2.71;
      Trips.gaze(at(x+d*sin(a),y+1.858+cap(session.tilt,-.61,.75),z-d*cos(a)),at(x,y+(flat?.79:.981),z),56)
     }else{
      const bob=wet?.019*sin(session.t*(1.08+cycle*.77)):.011*sin(session.t*.87);
      Trips.camera(P.x,P.y+lerp(1.63,eye,R8.smooth(0,.73,session.t))+bob,P.z,P.yaw,P.pitch,65)
     }
   };
   session.cast=t=>{
     if(!actor)return;
     if(!outside){actor.root.visible=false;return}
     const o=actor.root;o.visible=true;
     actor.pose(t,0,false,wet?'泡汤':flat?'':'休息');
     o.rotation.set(flat?-PI/2:0,lot.a+PI-view,0,'YXZ');
     if(flat){
       o.position.copy(at(px+1.464*actor.scale*sin(view),y+.758,pz-1.464*actor.scale*cos(view)));
       if(actor.bones){actor.bones[1].rotation.x=.163;actor.bones[3].rotation.x=.143}
     }else{
      o.position.copy(dest);o.position.y+=wet?-.073:.147
     }
   };
   session.free=()=>{
    if(wet)spring.value.set(0,-900,0,1);
    if(actor){actor.root.visible=false;actor.root.rotation.set(0,0,0)}
   };
   Trips.begin(session)
 }
 // Bath basins are raised over real slabs. The broad rim is filled by
 // narrow contact strips, not a square invisible wall across the corners.
 function springPool(x,y,z,upper){
   const r=upper?2.46:2.69,ratio=upper?.645:.639,h=upper?.785:.744;
   const tint=[0x48837e,0x8b6558,0x1a6571,0x657e52,0x855630,0xa07249,0x495679][k];
   const shape=(a,rad)=>[x+rad*cos(a),z+ratio*rad*sin(a)];
   const shell=[[r*.894,.028],[r*.937,.069],[r*.976,h-.186],[r,h-.101],[r,h],[r-.277,h+.015],[r-.35,h-.11],[r-.36,.188]];
   wheel(m,x,y,z,shell,[black,tint,gold,cedar,chalk,chalk,ink],lime,36,ratio);
   wheel(f,x,y,z,[[r+.007,h-.062],[r+.007,h-.037]],amber,lit,64,ratio);
   for(let j=0;j<16;j++){
    const a=cos(PI*j/16),b=cos(PI*(j+1)/16),u=.5*(a+b);
    hit(x+u*r,z,r*(a-b)+.001,2*ratio*r*sqrt(1-u*u),y,h+.02,'bath');
    const d=j*PI/8;
    const p=shape(d,r+.006),q=shape(d,r-.261);
    f.pole(yz(p,y+h+.007),yz(q,y+h+.021),.01,0x91795e,plain,4)
   }
   // A luminous, moving caustic layer masks the deep teal tiled lining.
   for(let j=0;j<52;j++){
    const p=shape(j*TAU/52,r-.278),q=shape((j+1)*TAU/52,r-.278);
    const a=[x,y+h-.072,z];
    m.face(a,yz(q,a[1]),yz(p,a[1]),a,0x278986,water)
   }
   for(let j=0;j<25;j++){
    let a=TAU*j/25,point=shape(a,r-.47-hash(j,k)*.24);
    f.disc(point[0],y+h-.065,point[1],.048+hash(k,j)*.041,.014,j%2?0xffefc9:k%2?0xec9391:0x9bc48d,plain,9)
   }
   const u=x+sign*.9,v=z-ratio*r-.279;
   erect(m,u,v,.57,.39,y,1.588,black,slate);
   f.panel(u,y+1.476,v+.518,.406,.133,1.083,gold,metal);
   for(let j=-2;j<=2;j++){
    const a=u+j*.064;
    f.pipe([[a,y+1.42,v+1.02],[a,y+1.344,v+1.178],[a,y+1.099,v+1.262],[a,y+h-.077,v+1.33]],.028,0xbdf8ff,glass,5,6)
   }
   for(let i of [0,1,2]){
    const t=(i+1)/3;
    wheel(f,u,y+h-.064,v+1.33,[[.041+t*.368,0],[.051+t*.368,.002]],0xfff4cf,glass,32,.73)
   }
   for(let d of sides){
    const S=x+d*(r+.51);
    f.disc(S,y+.24,z+.242,.397,.47,cedar,timber,18);
    f.disc(S,y+.487,z+.242,.433,.066,cream,lime,16);
    hit(S,z+.242,.837,.836,y,.524,'table');
    if(d===1)towel(S,y+.526,z+.242,tint);else cup(S,y+.531,z+.242,1.22)
   }
   if(!upper){
    screen(x,y,z-2.87,5.31,2.72,-.427);
    for(let s of sides)grow(x+2.13*s,y,z-2.24,1.99,.437,true)
   }
   for(let j of [-1,1]){
    const v=z+.49*j;
    f.face([x-1.92,y+.68,v],[x+1.92,y+.68,v],[x+1.92,y+2.32,v+.116],[x-1.92,y+2.32,v+.116],cream,vapour)
   }
   const label=upper?'在山景露台泡汤':feature+' · 入池';
   action(x,y,z+r*ratio+.81,1.46,label,()=>repose(label,x,y,z-.308,'bath',upper&&lot.a>0?-.197:PI),'bath');
   if(!upper)shots.bath=[[x-sign*2.62,y+1.87,z+3.67],[x,y+.821,z]]
 }
 function restBed(x,y,z,i){
   // Headboard with curved linen pillows, a folded robe and a foot runner.
   const tone=[ink,0x9f6857,0x528377][i%3];
   f.panel(x,y+.037,z,3.604,.035,4.15,0xb99472,linen);
   for(let s of sides)f.panel(x+s*1.633,y+.058,z,.059,.019,4.04,cream,linen);
   hit(x,z,2.53,3.458,y,.69,'seat');
   f.panel(x,y+.153,z,2.27,.287,3.106,black,timber);
   f.panel(x,y+.305,z,2.48,.137,3.394,cedar,ipe);
   f.panel(x,y+.384,z,2.435,.044,3.327,amber,lit);
   f.panel(x,y+.517,z,2.42,.248,3.35,cream,linen,.103);
   f.panel(x,y+.714,z-1.664,2.535,1.418,.164,cedar,timber);
   hit(x,z-1.664,2.53,.179,y,1.44,'wall');
   for(let s of sides){
    f.panel(x+s*.583,y+.798,z-1.106,1.09,.34,.867,0xf1e1cc,linen,.156,[-.218,0,s*.015]);
    f.panel(x+s*.591,y+.824,z-1.436,.218,.33,.453,tone,linen);
    f.panel(x+s*1.75,y+.367,z-1.12,.726,.729,.808,cedar,timber);
    f.panel(x+s*1.75,y+.746,z-1.12,.753,.083,.846,cream,lime);
    hit(x+s*1.75,z-1.12,.767,.846,y,.797,'cabinet');
    if(s<0)towel(x+s*1.75,y+.788,z-1.12,ink);
    else{
      f.disc(x+s*1.75,y+1.053,z-1.12,.057,.514,gold,metal,9);
      lantern(x+s*1.75,y+1.411,z-1.12,.191,.36)
    }
   }
   // Sample both drops of the embroidered blanket instead of stretching a cube.
   for(let j=0;j<28;j++)for(let v=0;v<4;v++){
    const p=(l,r)=>{
     let t=(l/28-.5)*PI;
     return [x+1.234*cap(t,-1,1),y+.671-.51*max(0,abs(t)-1)+.014*cos(l*1.21+r),z+.398+.254*r+.043*sin(l*.7)]
    };
    f.face(p(j,v),p(j+1,v),p(j+1,v+1),p(j,v+1),v===3?0xe1b77a:tone,linen)
   }
   const u=x-Math.sign(x)*1.928;
   action(u,y,z+.388,1.482,'在日间理疗榻休息',()=>repose('日间理疗榻',x,y,z-.916,'mat',PI),'bed')
 }
 function sofa(x,y,z,i,forward=1){
   const tone=i%2?ink:0x708574;
   hit(x,z,3.68,1.07,y,1.047,'seat');
   f.panel(x,y+.24,z,3.644,.454,1.06,cedar,ipe);
   f.panel(x,y+.748,z-forward*.447,3.71,.933,.194,tone,linen);
   for(let j=-1;j<=1;j++){
    f.panel(x+1.19*j,y+.51,z+.062*forward,1.171,.187,.84,cream,linen,.071);
    f.panel(x+1.19*j,y+.883,z-.285*forward,1.176,.689,.236,j?chalk:cream,linen,.112,[-.113*forward,0,0])
   }
   for(let d of sides){
    f.panel(x+1.78*d,y+.658,z,.187,.341,1.034,tone,linen);
    f.panel(x+1.346*d,y+.852,z+.152*forward,.522,.514,.264,d<0?ink:0xb86a42,linen,.087,[-.119*forward,.21*d,.113*d])
   }
   const u=x+Math.sign(x)*1.156,v=z+forward*1.853;
   f.disc(u,y+.27,v,.19,.511,ink,metal,14);
   f.disc(u,y+.54,v,.811,.099,cedar,timber,18);
   hit(u,v,1.59,1.59,y,.589,'table');tray(u,y+.593,v);
   action(x-Math.sign(x)*.54,y,z+1.124*forward,1.397,A?'窗边静坐':'入座品茶',()=>repose(title+' · 窗边',x,y,z+.265*forward,'tea',forward<0?0:PI),'seat')
 }
 // Atelier workpieces are the one independent moving mesh in the B sites.
 // Their changing pose and dye never alter the shop's catalogue or inventory.
 function workshop(x,y,z){
   const h=y+.969,format=k%2,swatches=[0xffead2,0xffb078,0x8edbcf,0xc5b3ff];
   const instructions=[
    ['温盏','注水','分茶'],['定皂色','压花模','收边'],
    ['闷蒸','绕圈注水','收尾'],['选经色','过梭','打纬'],
    ['铺果酱','裱花','放鲜果'],['染绢','扎骨','点灯']
   ][k];
   m.panel(x,y+.431,z,4.47,.862,1.29,cedar,timber);
   m.panel(x,h-.058,z,4.77,.116,1.529,ink,slate);
   hit(x,z,4.77,1.529,y,.969,'table');
   for(let j=-3;j<=3;j++){
    f.panel(x+j*.603,y+.486,z+.665,.529,.585,.064,ink,timber);
    f.panel(x+j*.603,y+.627,z+.707,.201,.028,.045,gold,metal)
   }
   for(let s of sides){
    f.panel(x+s*2.172,h+.043,z,.065,.084,1.444,gold,metal);
    for(let j=0;j<4;j++){
     let u=x+s*(1.14+j*.258),v=z+sin(j*3.4)*.36,cap=.174+.055*j;
     f.disc(u,h+cap/2,v,.108,cap,j%2?cream:cedar,lime,16);
     f.disc(u,h+cap,v,.109,.039,ink,metal,16);
     f.disc(u,h+cap+.035,v,.042,.043,gold,metal,10)
    }
   }
   // Shadow box with lit niches and turning tools.
   erect(m,x,z-1.89,5.39,.312,y,3.314,ink,timber);
   f.panel(x,y+2.161,z-1.69,4.988,1.837,.108,cedar,timber);
   for(let j of [0,1,2]){
    const e=y+1.144+j*.585;
    f.panel(x,e,z-1.454,5.07,.086,.549,gold,timber);
    f.panel(x,e+.063,z-1.251,4.94,.028,.021,amber,lit);
    for(let i=-4;i<=4;i++){
     const u=x+i*.51,v=z-1.46,t=.213+.132*hash(i+j,code);
     if(k===1||k===4){
      for(let n=0;n<3;n++)f.panel(u,e+.091+n*.096,v,.394,.088,.315,[cream,ink,0xb85b3b][(n+i+7)%3],linen,0,[0,n*.056,0])
     }else if(k===3){
      f.disc(u,e+.224,v,.143,.35,[ink,0x6784a3,0xac7549][j],linen,14);
      f.disc(u,e+.244,v,.059,.428,gold,timber,10)
     }else{
      wheel(f,u,e+.048,v,[[.102,0],[.169,t*.65],[.122,t],[.06,t+.051],[0,t+.06]],[(i+j)%3?chalk:ink,0xe2a65e,ink,gold],lime,12)
     }
    }
   }
   R8.plaque(group,x,y+2.932,z-1.581,feature,'STUDIO    /    0'+(k+1),2.677,0,{bg:'#'+ink.toString(16).padStart(6,'0')});
   const holder=new T.Group(),a=R8.model(holder,false);
   const feet=()=>{f.disc(x,h+.023,z,.673,.046,cedar,timber,36);f.disc(x,h+.052,z,.619,.029,gold,metal,36)};
   const axis=h+.071;
   if(k===0){
    feet();
    wheel(a,0,0,0,[[.205,0],[.306,.046],[.349,.231],[.31,.39],[.204,.441],[.213,.47],[.073,.507],[0,.541]],[gold,cream,cream,ink,gold,cream,ink],plain,28);
    a.pipe([[.246,.136,0],[.451,.233,0],[.516,.411,0],[.624,.486,0]],.062,cream,plain,9,12);
    a.pipe([[-.246,.119,0],[-.514,.147,0],[-.51,.375,0],[-.258,.341,0]],.041,gold,plain,8,12);
    for(let i of [-1,1])cup(x+i*.814,h+.017,z+.379,1.43)
   }else if(k===1){
    feet();
    wheel(a,0,0,0,[[.324,0],[.393,.055],[.393,.193],[.359,.237],[0,.237]],0xffefd9,plain,32);
    for(let i=0;i<8;i++){
     const u=i*PI/4;
     a.bulb(.168*cos(u),.245,.168*sin(u),.126,.036,.062,0xd1734d,plain,[0,-u,0])
    }
    a.disc(0,.25,0,.063,.027,gold);
    for(let s of sides){
     f.panel(x+.838*s,h+.673,z-.04,.107,1.346,.158,cedar,ipe);
     f.panel(x+.839*s,h+.183,z-.051,.221,.369,.696,gold,metal)
    }
    f.panel(x,h+1.369,z,1.93,.163,.25,cedar,timber);
    f.disc(x,h+1.143,z,.058,.52,gold,metal,16);
    f.disc(x,h+.879,z,.325,.077,black,metal,28)
   }else if(k===2){
    feet();
    wheel(a,0,0,0,[[.209,0],[.28,.09],[.18,.382],[.182,.45],[.302,.458],[.107,.522],[.392,.889],[.333,.921],[.268,.825],[0,.811]],[ink,0x723e2b,gold,cream,gold,cream,cedar,cream,0x57311f],plain,32);
    for(let j=0;j<19;j++){
      const d=TAU*j/19;
      a.pole([.127*cos(d),.536,.127*sin(d)],[.377*cos(d),.854,.377*sin(d)],.012,0xb47f57,plain,5)
    }
    f.disc(x+.926,h+.32,z-.21,.031,.64,black,metal,12);
    f.disc(x+.926,h+.767,z-.21,.176,.289,gold,metal,16);
    f.pipe([[x+.926,h+.181,z-.21],[x+.699,h+.485,z-.22],[x+.926,h+.685,z-.21]],.032,black,plain,6,8)
   }else if(k===3){
    // Loom with alternating warp, a curved shuttle and the emerging woven cloth.
    for(let s of sides){
      f.panel(x+.911*s,h+.754,z-.38,.099,1.49,.128,cedar,ipe);
      f.pole([x-.89,h+.781+s*.655,z-.34],[x+.89,h+.781+s*.655,z-.34],.066,gold,metal,12)
    }
    for(let i=-22;i<=22;i++){
     const u=x+.036*i;
     f.pole([u,h+.129,z-.35],[u,h+1.44,z-.35],.009,i%3?chalk:gold,linen,5);
     for(let j=0;j<5;j++){
      const v=z+.113*j;
      f.panel(u,h+.034,v,.036,.029,.116,((i+2*j+60)%9<3)?0xe3c89c:ink,linen)
     }
    }
    for(let j=0;j<7;j++)f.panel(x,h+.18+j*.071,z-.311,1.61,.068,.015,j%3?ink:0xe6c492,linen);
    a.panel(0,.665,0,.91,.114,.182,gold);
    a.disc(0,.731,0,.077,.102,ink)
   }else if(k===4){
    feet();
    wheel(a,0,0,0,[[.41,0],[.47,.047],[.417,.076],[.416,.186],[.413,.226],[.38,.343],[.381,.379],[0,.38]],[cream,cream,0xb87645,0xa43146,0xd48e58,cream,0xffe4c4],plain,32);
    for(let j=0;j<10;j++){
     const t=TAU*j/10;
     a.bulb(.29*cos(t),.428,.29*sin(t),.072,.087,.074,j%2?0xad3150:0x484576);
     a.bulb(.219*cos(t+.16),.413,.219*sin(t+.16),.044,.052,.045,cream)
    }
   }else{
    feet();
    const pts=[];
    for(let j=0;j<=16;j++){
     const t=j/16;
     pts.push([.212+.224*Math.pow(sin(t*PI),.711),t*.988])
    }
    wheel(a,0,0,0,pts,[0xffedd7,0xf4c894,0xffd099,0xffe7ae],plain,32);
    for(let h of [.033,.952])a.disc(0,h,0,.264,.066,cedar,plain,24);
    for(let j=0;j<12;j++){
     const t=TAU*j/12;
     a.pipe(pts.map(([r,h])=>[(r+.012)*cos(t),h,(r+.012)*sin(t)]),.009,gold,plain,5,16)
    }
   }
   const piece=a.end().children[0];
   piece.name=title+' · 桌上工件';piece.position.set(x,axis,z-(k===3?.245:0));
   piece.material=plain.clone();piece.material.emissive.setHex(k===5?0xff9239:0xe3965c);
   piece.material.emissiveIntensity=k===5?.38:.052;
   group.add(piece);
   let busy=false,swatch=0,phase=0;
   ctx.tick(t=>{
    if(busy)return;
    if(k===3)piece.position.x=x+.31*sin(.77*t);
    else if(k===5)piece.rotation.y=t*.117
   });
   function start(){
    let step=0,turn=0,last=-3,matched=false;
    const act={kind:'jadeWork',title:feature,buttons:[]};
    function tone(){
     const t=act.t;
     return .5+.49*sin(2.17*t+.26*step+.15*k)
    }
    const advance=()=>{
     if(act.t-last<.29)return;
     if(step===3){step=0;matched=false;last=act.t;if(k===5)piece.material.emissiveIntensity=.38;return}
     if(!format&&(tone()<.57||tone()>.893)){matched=true;return}
     last=act.t;turn+=PI*.66667;step++;
     if(step===3&&k===5)piece.material.emissiveIntensity=1.17
    };
    act.buttons=[
     ['KeyE','离开',()=>Trips.leave()],
     ['KeyQ',()=>format?'换色':'换配色',()=>{
       swatch=(swatch+1)%4;piece.material.color.setHex(swatches[swatch])
     }],
     ['Space',()=>step===3?'再做一次':instructions[step],advance,'main'],
     ['KeyC','拍下作品',()=>Trips.snapshot(title+' · '+feature)]];
    act.enter=()=>{busy=true;phase=piece.rotation.y;turn=phase;piece.position.x=x};
    act.tick=dt=>{
      const u=tone(),v=cap((act.t-last)/.53,0,1),press=sin(v*PI);
      phase+=dt*(step===3?.391:(turn-phase)*4.1);
      piece.rotation.y=k===3?0:phase+(k===0?press*.18:0);
      piece.rotation.z=k===0?press*.44:0;
      if(k===0)piece.position.y=axis+.124*press;
      if(k===3)piece.position.x=x+.382*sin(phase*2);
      else piece.scale.y=1+(k===1?-.27:.087)*press;
      const progress=step===3?1:format?step/3:u;
      const status=step===3?'已完成 · '+feature:(step+1)+' / 3　'+instructions[step]+(format?'　'+['原色','杏黄','松绿','浅紫'][swatch]:'　'+Math.round(100*u)+'%');
      Trips.status(status,step===3?'C 拍照　·　空格再做一次':format?'Q 选色，空格落定这一步':(u>=.57&&u<=.893?'现在按空格！':matched?'再试一次，等到 57% 至 89%':'在 57% 至 89% 之间按空格'),progress)
    };
    act.lens=()=>{
      const u=cap(act.pan,-1.13,1.13)+.313,v=cap(act.tilt,-.42,.517);
      Trips.gaze(at(x+2.267*sin(u),h+1.44+v,z+2.267*cos(u)),at(x,axis+(k===3?.634:.288),z),46)
    };
    act.free=()=>{busy=false;piece.position.x=x;piece.position.y=axis;piece.scale.y=1;piece.rotation.z=0};
    Trips.begin(act)
   }
   action(x,y,z+1.59,1.64,feature,start,'work');
   shots.craft=[[x-1.27,y+2.42,z+2.47],[x,y+1.26,z]]
 }
 // A lacquered cabinet with a framed mountain landscape, loose bindings
 // and illuminated shelving. Its floor footprint is shared with the uprights.
 function alcove(x,y,z,i){
   const shade=i%2?ink:0x416c69;
   erect(m,x,z,4.647,.55,y,.842,cedar,timber,'cabinet');
   for(let s of sides){
    f.panel(x+s*2.19,y+1.892,z,.122,2.17,.522,ink,ipe);
    for(let j=0;j<4;j++)f.panel(x+s*(.29+.563*j),y+.47,z+.297,.531,.61,.042,shade,timber)
   }
   f.panel(x,y+2.939,z,4.649,.122,.557,cedar,timber);
   f.panel(x,y+2.857,z+.19,4.3,.054,.062,white,lit);
   f.panel(x,y+1.66,z,2.89,1.314,.091,gold,metal);
   f.panel(x,y+1.66,z+.055,2.763,1.198,.041,chalk,linen);
   const sun=x+(hash(i,code)-.5)*1.6;
   f.pole([sun,y+1.972,z+.074],[sun,y+1.972,z+.093],.189,0xcf7254,plain,28);
   for(let k=0;k<3;k++)for(let j=0;j<16;j++){
    const p=(v,top)=>{
     const t=v/16,l=1.797-k*.178+.182*sin(9.4*t+.73*i+3*k)+.063*cos(17*t);
     return [x-1.379+2.758*t,y+(top?l:1.068),z+.104+.006*k]
    };
    f.face(p(j,false),p(j+1,false),p(j+1,true),p(j,true),[0x98abaa,0x567a73,ink][k])
   }
   for(let j=0;j<6;j++){
    const h=.286+.141*hash(j,i);
    f.panel(x-1.83+j*.116,y+.843+h*.5,z+.04,.104,h,.234,[ink,gold,cream][j%3],linen);
    f.panel(x-1.83+j*.116,y+.947,z+.167,.081,.021,.008,gold)
   }
   if(A)towel(x+1.69,y+.847,z+.041,shade);else tray(x+1.37,y+.847,z+.063)
 }
 // Actual latticework, patterned skirt and a looped brass pendant. Avoid
 // closed ceilings lit only by exterior ambient light.
 function pendants(i){
   const y=floors[i],h=floors[i+1]-y-.293;
   const z=i?-1.08:1.59;
   const r=i?.788:1.17;
   const drop=y+h-(i?.591:.826);
   for(let j=0;j<24;j++){
    const a=j*PI/12,l=(j+1)*PI/12,pt=(a,t,v)=>[t*cos(a),drop+v,z+t*sin(a)];
    f.face(pt(a,r,0),pt(l,r,0),pt(l,r,.099),pt(a,r,.099),gold,metal);
    f.face(pt(a,r,0),pt(l,r,0),pt(l,r-.115,0),pt(a,r-.115,0),amber,lit);
    if(!(j%6))f.pole(pt(a,r,.026),[.41*cos(a),y+h,z+.41*sin(a)],.012,black,plain,5)
   }
   for(let s of sides){
    const x=s*6.09;
    f.panel(x,y+h-.067,-2.61,6.91,.111,.164,cedar,timber);
    f.panel(x,y+h-.135,-2.61,6.75,.033,.051,amber,lit);
    if(i===0){
      for(let j=0;j<3;j++){
       const u=x+s*(j-1)*.921,v=-1.118+.28*sin(.89*j),d=.72+.44*hash(code,j);
       f.pole([u,y+h,v],[u,y+h-d,v],.014,black,plain,5);
       lantern(u,y+h-d-.183,v,.171,.44)
      }
    }
   }
 }
 // Thin vertical fins have their own posts at grade. On the barrel roofs
 // the rhythm opens up to reveal the extended eaves and pivoting shutters.
 function crownFins(){
   const s=sign,pr=profiles[N-1];
   const x=(pr.width-1.69)*s+pr.cx,base=top+.14;
   if(A&&[0,2,3,5].includes(k)){
    // Timber chimney rises from the mechanical core at the high shoulder.
    const h=k===2?7.48:k===3?6.28:5.74;
    for(let j=0;j<3;j++){
     const u=x+s*(j-1)*.328,hj=h-.63*abs(j-1);
     m.disc(u,top+hj*.5,-5.896,.142,hj,cedar,metal,10);
     far.panel(u,top+hj*.5,-5.896,.288,hj,.288,cedar);
     f.disc(u,top+hj,-5.896,.163,.13,gold,metal,10);
     hit(u,-5.896,.294,.294,top,hj+.068,'post')
    }
   }else{
    // Three bays of cloth banners under the windward screen.
    for(let q of sides){
     const u=x+q*.966;
     m.panel(u,base+1.053,-5.432,.111,2.383,.122,black);
     hit(u,-5.432,.124,.131,top,2.39,'post')
    }
    m.panel(x,top+2.277,-5.432,2.37,.109,.131,cedar,timber);
    for(let i=-1;i<=1;i++){
     const u=x+i*.59;
     for(let j=0;j<6;j++){
      const p=(n,t)=>[u-.25+n*.083,top+2.21-(1.31-.21*abs(i))*t,-5.42+t*.093+.086*sin(n*2)];
      f.face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),i?ink:chalk,linen)
     }
    }
    hit(x,-5.432,1.764,.18,top+.88,1.395,'screen')
   }
 }
 function court(){
   // Two semicircular raked gravel beds, with a copper-lined runnel or a
   // raised tea garden. The flat walk through the middle is 3.55 m wide.
   for(let s of sides){
    const x=6.51*s,z=8.728;
    let r=A?1.36:1.697;
    const p=(j,q,h)=>[x+q*r*cos(j*TAU/28),h,z+q*.773*sin(j*TAU/28)];
    for(let j=0;j<28;j++){
     const h=.253;
     m.face(p(j,1,.027),p(j+1,1,.027),p(j+1,1,h),p(j,1,h),black,slate);
     m.face(p(j,1,h),p(j+1,1,h),p(j+1,.88,h),p(j,.88,h),gold,metal);
     m.face(p(j,.89,h-.026),p(j+1,.89,h-.026),[x,h-.026,z],[x,h-.026,z],A?0x216468:0x725c42,A?water:slate);
     if(j%2===0)f.face(p(j,1.009,.188),p(j+1,1.009,.188),p(j+1,1.009,.212),p(j,1.009,.212),amber,lit)
    }
    hit(x,z,r*1.87,1.41,0,.256,'slab');
    if(!A){
     if(form!==12)for(let j=-1;j<=1;j++)grow(x+j*.891,.23,z+.197*sin(k+j),j?.864:1.129,.267,!!j)
    }else if(form===6){
     for(let j=-2;j<=2;j++){
      const u=x+j*.451,h=.69+.49*hash(j,code);
      m.disc(u,.218+.5*h,z,.087,h,cedar,ipe,8);
      m.disc(u,.307+h,z,.12,.164,amber,lit,10);
      hit(u,z,.198,.198,.217,h+.181,'post')
     }
    }
   }
 }
 // A different street-facing craft on each porch. Place the ornament on
 // the outer edge of the garden, never in the shared entrance aperture.
 function signature(){
   const y=floor;
   function loop(b,x,h,z,rx,ry,border,n,tint,material){
    const point=(j,k)=>[x+(rx+k)*cos(TAU*j/n),h+(ry+k)*sin(TAU*j/n),z];
    for(let j=0;j<n;j++)b.face(point(j,0),point(j+1,0),point(j+1,border),point(j,border),tint,material)
   }
   function petal(x,h,z,r,n,turn){
     for(let j=0;j<n;j++){
       const a=turn+TAU*j/n,c=cos(a),s=sin(a);
       const xy=(u,v,k)=>[x+r*(u*c-v*s),h+r*(u*s+v*c),z+r*k];
       for(let d of sides){
        for(let u=0;u<6;u++){
         const t=u/6,l=(u+1)/6;
         const at=(t,d)=>xy(t,.274*d*sin(PI*t),.18*sin(PI*t)+.124*t);
         f.face(at(t,0),at(t,d),at(l,d),at(l,0),d>0?chalk:0xdba874,metal)
        }
       }
     }
     loop(f,x,h,z+.098,r*.124,r*.124,r*.094,18,white,lit)
   }
   for(let d of sides){
    const x=d*6.51,z=8.78;
    if(form===6||form===7){
     // Freestanding circular moon gates on the two side gardens.
     loop(m,x,1.933,z,1.531,1.531,.19,44,ink,timber);
     loop(m,x,1.933,z+.051,1.541,1.541,.036,44,amber,lit);
     loop(f,x,1.933,z-.092,1.624,1.624,.065,44,gold,metal);
     hit(x,z,3.29,.187,.2,3.446,'screen');
     for(let j=-5;j<=5;j++){
      const h=sqrt(1.518**2-(j*.233)**2);
      f.panel(x+j*.233,1.933,z-.041,.026,h*2,.039,gold,metal)
     }
    }else if(form===0||form===2){
     // Travertine flumes on a bronze frame feeding the lower plunge pool.
     const jet=(x,z,h)=>[[x,h,z-.077],[x,h-.124,z+.162],[x,h*.68,z+.283],[x,.209,z+.31]];
     const height=form===2?2.841:2.16;
     for(let a of sides)erect(m,x+a*.908,z-.289,.154,.168,.18,height,cedar,timber,'post');
     m.panel(x,height,z-.206,2.033,.213,.423,chalk,lime);
     hit(x,z-.206,2.033,.423,height-.106,.213,'ledge');
     for(let j=-5;j<=5;j++){
      const p=jet(x+j*.146,z-.221,height-.08);
      for(let q=0;q<3;q++){
       const a=p[q],b=p[q+1],off=v=>[v[0]+.081,v[1],v[2]];
       f.face(a,off(a),off(b),b,j%2?0xafd6dd:0xfbffff,glass)
      }
     }
     f.panel(x,height-.101,z-.081,1.71,.046,.062,amber,lit)
    }else if(form===3||form===4||form===9){
     // Reed wind screen, carbonised cedar, or the copper chimes of the roaster.
     for(let j=-5;j<=5;j++){
      const u=x+j*.217,h=2.279+.636*sin(.52*j+k)+.071*j*d;
      const c=form===3?0x77914a:form===4?0x54382c:0xbd7551;
      m.disc(u,h*.5+.218,z-.402,.074,h,c,form===9?metal:ipe,10);
      f.disc(u,h+.223,z-.402,.086,.068,gold,metal,12);
      f.disc(u,h+.263,z-.402,.068,.022,amber,lit,10);
      hit(u,z-.402,.147,.149,.2,h+.103,'post')
     }
    }else if(form===10||form===5){
     // Woven banners: the wave is folded into both sides of the cloth.
     for(let s of sides)erect(m,x+s*1.37,z,.149,.154,0,3.68,cedar,ipe,'post');
     erect(m,x,z,3.19,.224,3.56,.182,black,timber);
     for(let i=-1;i<=1;i++){
      const u=x+i*.847,len=1.747+.423*cos(.2*k+i);
      for(let j=0;j<9;j++)for(let n=0;n<4;n++){
       const p=(j,n)=>[u-.368+.082*j,3.583-len*[0,.78,.813,.886,1][n],z+.053*sin(j*2.19+i)+.042*n];
       f.face(p(j,n),p(j+1,n),p(j+1,n+1),p(j,n+1),n===1||n===3?gold:i===0?ink:chalk,linen)
      }
     }
     hit(x,z+.089,2.558,.25,1.364,2.246,'screen')
    }else if(form===1||form===8||form===11){
     // Blossom tracery: three metal rosettes floating over the reflecting garden.
     for(let j=-1;j<=1;j++){
      let h=2.2+.511*cos(j*PI),u=x+j*1.089;
      f.pole([u,.204,z],[u,h,z],.024,gold,metal,6);
      petal(u,h,z,j?.547:.882,form===8?6:form===1?8:5,.36*j);
      hit(u,z,.117,.118,.16,h,'post')
     }
    }else{
     for(let j=-1;j<=1;j++){
      let h=2.32+.581*sin(j*1.65);
      m.panel(x+j*.835,h*.5,z,.064,h,.064,black);
      lantern(x+j*.835,h,z,.381,.753);
      hit(x+j*.835,z,.097,.097,.11,h+.38,'post')
     }
    }
   }
   // A cornice on each projecting wing catches a band of low evening light.
   for(let d of sides){
    const a=profiles[1],z=a.front(9.73*d),x=9.73*d;
    const nameHue=form===4?0xffc99b:amber;
    const h=floors[1]-.345;
    if(k%3===0){
     for(let j=-3;j<=3;j++){
      const v=d*9.719+j*.315,w=a.front(v)-.385;
      f.panel(v,h-.337,w,.087,.723,.178,cedar,timber);
      f.panel(v,h-.708,w,.071,.059,.112,nameHue,lit)
     }
    }else{
     for(let s of sides){
      const u=x+s*.468,t=h-.697+.134*s;
      f.pole([u,h,z-.447],[u,t,z-.447],.017,gold,metal,5);
      lantern(u,t,z-.447,.199,.46)
     }
    }
   }
 }

 function floorPlan(i){
   const y=floors[i],upper=i===N-1;
   plate(i);elevator(i);
   if(!upper){enclosure(i);pendants(i)}
   if(!i){
    court();signature();retail();
    if(A){
     springPool(sign*6.238,y,.153,false);
     R8.plaque(group,sign*6.238,y+2.082,-2.548,feature,'MINERAL SPRING',2.311,0,{bg:'#224744'});
     // The paid day treatment is separate from free bathing and has no
     // effect on a room booking or key in the existing hotel system.
     alcove(sign*6.69,y,-6.99,k);
     action(sign*6.69,y,-5.538,1.557,'预约日间水疗',()=>Life9.open('service','spa'),'spa')
    }else{
     workshop(sign*6.153,y,.02);
     alcove(sign*6.391,y,-6.944,k)
    }
    sofa(-sign*6.367,y,-4.943,i);
    for(let s of sides)grow(s*9.37,y,-5.7,2.262,.542,true);
    shots.lobby=[[0,y+1.634,4.29],[0,y+1.611,-2.419]];
    shots.hall=[[0,y+1.65,7.071],[sign*5.71,y+1.061,-.17]]
   }else if(upper){
    crown();crownFins();
    if(A)springPool(sign*5.96,y,-.57,true);
    else sofa(sign*5.89,y,-3.114,i);
    sofa(-sign*5.96,y,-3.281,i);
    for(let s of sides){
      grow(s*7.18,y,-6.724,1.771,.496,true);
      grow(s*3.16,y,-6.882,1.555,.361);
      // Illuminated steps of a stone tea shelf below the high roof.
      m.panel(s*4.04,y+.309,-7.56,2.78,.618,.701,cedar,ipe);
      hit(s*4.04,-7.56,2.78,.701,y,.624,'cabinet');
      f.panel(s*4.04,y+.611,-7.56,2.861,.061,.739,chalk,lime);
      tray(s*4.04,y+.648,-7.56)
    }
    shots.terrace=[[.12,y+1.67,2.609],[sign*5.7,y+1.156,-.79]];
    shots.summit=[[-sign*5.348,y+1.52,-5.153],[-sign*5.94,y+1.118,3.91]]
   }else{
    const s=(i%2?1:-1)*sign;
    if(A){
     restBed(s*6.04,y,-2.72,i);
     screen(s*6.04,y,-5.336,5.848,2.47,-.398);
     if(i%2)grow(s*8.529,y,-3.74,1.6,.434,true);
     sofa(-s*6.014,y,-3.694,i);
     if(i===1)shots.suite=[[s*3.015,y+1.606,.101],[s*6.08,y+.934,-3.032]]
    }else{
     sofa(s*6.03,y,-2.314,i);
     sofa(-s*6.039,y,-3.484,i)
    }
    alcove(-s*5.985,y,-7.05,i);
    grow(-s*8.488,y,-5.535,1.79,.39,true)
   }
 }
 for(let i=0;i<N;i++)floorPlan(i);
 shots.front=[[.01,1.66,10.31],[0,2.57,4.31]];
 shots.sign=[[-1.6,1.952,15.62],[0,2.349,7.1]];
 shots.roofscape=[[-18,top+22.8,27],[0,top*.766,-.66]];
 shots.exterior=[[12,6+top*.479,40],[0,top*.521+1.8,0]];
 return {title,desc:desc+' 中轴尽头乘观景梯。',floors,programs,actions,counters,shots,stops}
}
