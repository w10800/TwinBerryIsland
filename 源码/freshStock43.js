// Fresh market only. Keep the selectable sample, its rotation envelope
// and its card clear. Surround it with stock facing the same service side.
const FreshStock43=(()=>{
 'use strict';
 const {sin,cos,min,abs,PI,floor}=Math,tau=PI*2;
 const items=civicSpec.items,types=['berry','milk','water','fish','bread','oil','salt','wood','glass'];
 const labels=types.map(key=>items[key].name);
 const strip=['#82413c','#3b6a8b','#246a75','#335169','#975335','#666731','#3e736c','#754931','#436958'];
 const cream=0xfff3d9,linen=0xede5cc,ice=0xd6ebef,navy=0x285367,sea=0x437f78,
       blue=0x4687a9,aqua=0x79c8d9,ink=0x233b40,wood=0xc29058,brown=0x895336,ivory=0xf7f2e7;
 const stock=[],cards=[];
 // Two instanced versions share the same stock locations and material.
 const base=R8.phong('鲜市 · 整架备货',0xffffff,27,0x212b2d,{vertexColors:true});
 base.userData.islandLight=true;
 base.customProgramCacheKey=()=>'fresh/shelf-43';
 base.onBeforeCompile=sh=>{
  sh.uniforms.freshDusk43=nightMix;
  sh.fragmentShader='uniform float freshDusk43;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    // Spill from the shelf strips. Keep the pigment visible in the
    // deep case without bleaching the frosted glass and folded paper.
    vec3 n43=inverseTransformDirection(normal,viewMatrix);
    float shelf43=.32+.163*max(0.,n43.y)+.095*freshDusk43;
    outgoingLight=outgoingLight*.806+diffuseColor.rgb*vec3(1.,.951,.873)*shelf43;
    #include <opaque_fragment>`)
 };
 // Below label size on screen the case still needs a physical silhouette.
 // The side/rear faces remain present for oblique views down a double aisle.
 function outline(key){
  const m=R8.model(new T.Group(),false);
  const F=(a,b,c,d,col)=>m.face(a,b,c,d,col,base);
  const panel=(x,y,z,w,h,d,c)=>m.panel(x,y+h/2,z,w,h,d,c,base);
  function front(y,h,c,w=.86){
   F([-w/2,y,.502],[w/2,y,.502],[w/2,y+h,.502],[-w/2,y+h,.502],c)
  }
  // Extrude a folded profile, preserving its actual depth and pitched top.
  function carton(salt){
   const c=salt?0xd3e5dc:ivory,b=salt?sea:blue;
   panel(0,0,0,1,.807,1,c);
   for(const k of [-1,1]){
    F([-.5,.807,k*.5],[.5,.807,k*.5],[.5,.986,0],[-.5,.986,0],b);
    F([k*.5,.807,.5],[k*.5,.986,0],[k*.5,.807,-.5],[k*.5,.807,.5],c)
   }
   front(.076,.091,b,1);front(.35,.238,salt?sea:navy)
  }
  if(key==='milk'||key==='salt')carton(key==='salt');
  if(key==='water'||key==='oil'){
   const w=key==='water',c=w?aqua:0xb79532,t=w?0x17748c:0x475231;
   const P=(i,h,r)=>[r*sin(i*tau/5),h,r*cos(i*tau/5)];
   for(let i=0;i<5;i++){
    F(P(i,0,.5),P(i+1,0,.5),P(i+1,.709,.5),P(i,.709,.5),c);
    F(P(i,.709,.5),P(i+1,.709,.5),P(i+1,.836,.212),P(i,.836,.212),w?ice:0xdbc171);
    F(P(i,.836,.212),P(i+1,.836,.212),P(i+1,1,.212),P(i,1,.212),t)
   }
   F(P(0,1,.23),P(1,1,.23),P(2,1,.23),P(4,1,.23),t);
   F(P(2,1,.23),P(3,1,.23),P(4,1,.23),P(2,1,.23),t);
   front(.303,.249,cream,.675)
  }
  if(key==='glass'||key==='wood'){
   const glass=key==='glass';
   panel(0,0,0,1,glass?.332:1,1,wood);
   for(const k of [-1,1]){
    if(glass){
     panel(k*.238,.329,0,.426,.485,.936,k<0?0x247960:0x478b82);
     panel(k*.238,.8,0,.189,.2,.64,0x225b55)
    }else{
     const x=.309*k;
     F([x-.047,0,.504],[x+.047,0,.504],[x+.047,1,.504],[x-.047,1,.504],ink);
     F([x-.047,1,.504],[x+.047,1,.504],[x+.047,1,-.504],[x-.047,1,-.504],ink)
    }
   }
   front(glass?.051:.29,.19,glass?sea:brown,.48)
  }
  if(key==='berry'||key==='fish'||key==='bread'){
   const fruit=key==='berry',fish=key==='fish',c=fruit?0x397565:fish?0x29637c:0xbc8049;
   panel(0,0,0,1,.536,1,c);front(.442,.094,fish?ice:0xf4c788,1);
   front(.125,.21,fish?navy:brown,.61);
   // Low-poly crowns, with staggered rows inside the tote.
   for(let j=0;j<(fruit?8:fish?2:3);j++){
    const x=fruit?(j%4-1.5)*.222:fish?0:(j-1)*.308;
    const z=fruit?floor(j/4)*.37-.19:fish?j*.37-.18:0;
    const h=(fruit?.945:fish?.914:.973)+.052*sin(j*2.399);
    const w=fruit?.119:fish?.425:.156,d=fruit?.181:fish?.176:.416;
    const t=fruit?([1,3,4].includes(j)?0x4c467b:0xe54235):fish?0x81acb8:0xeaa548;
    const A=[x-w,.536,z],B=[x,.536,z+d],C=[x+w,.536,z],D=[x,.536,z-d];
    const E=[x-w*.38,h,z],G=[x+w*.38,h,z];
    F(A,B,G,E,t);F(B,C,G,G,t);F(C,D,E,G,fish?navy:t);F(D,A,E,E,fish?navy:t)
   }
  }
  return m.end().children[0].geometry
 }
 // Build each prototype once. Its origin sits on a shelf top and the
 // nominal width and depth are scaled by its instance transform.
 function prototype(key){
  const m=R8.model(new T.Group(),false);
  const rect=(g,x,y,z,w,h,d,c)=>g.panel(x,y+h*.5,z,w,h,d,c,base);
  const F=(g,a,b,c,d,col)=>g.face(a,b,c,d,col,base);
  // Shared rim vertices give a round highlight even on the small
  // six-sided stem. Keep the crease where a cap meets a shoulder.
  function turn(g,x,z,shape,n=8){
   for(let j=1;j<shape.length;j++){
    const a=shape[j-1],b=shape[j],h=b[1]-a[1],strip=new T.BufferGeometry();
    const pos=[],idx=[],norm=[];
    for(let i=0;i<n;i++){
      const S=sin(i*tau/n),C=cos(i*tau/n);
      for(const t of [a,b]){
        const d=t[3]??t[0],r=a[0]||b[0],w=a[3]??r;
        pos.push(S*t[0],t[1],C*d);
        const nx=h*S*w,ny=(r-b[0])*S*S*w+(w-(b[3]??b[0]))*C*C*r,nz=h*C*r;
        const u=Math.hypot(nx,ny,nz)||1;
        norm.push(nx/u,ny/u,nz/u)
      }
      const l=i*2,k=(l+2)%(2*n);
      idx.push(l,k,k+1);
      if(b[0])idx.push(l,k+1,l+1)
    }
    strip.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    strip.setAttribute('normal',new T.Float32BufferAttribute(norm,3));strip.setIndex(idx);
    g.primitive(strip,x,0,z,1,1,1,b[2],base)
   }
  }
  const barrel=(x,y,z,r,h,col)=>turn(m,x,z,[[r,y],[r,y+h,col],[0,y+h,col]],8);
  function packet(h,c,top,spout=false){
   const side=(a,b,H)=>[a*.092,H,b*.083],spine=(a,H)=>[a*.092,H,0];
   rect(m,0,0,0,.184,h,.166,c);
   for(const i of [-1,1]){
    F(m,side(-1,i,h),side(1,i,h),spine(1,h+.054),spine(-1,h+.054),top);
    F(m,side(i,1,h),spine(i,h+.054),side(i,-1,h),spine(i,h+.008),c);
    rect(m,i*.09,.012,0,.004,h-.021,.163,linen)
   }
   rect(m,0,h+.054,0,.183,.023,.009,top);
   // Lapped lower seam and the dairy's transverse stripe.
   rect(m,0,.026,.0835,.184,.041,.002,top);
   rect(m,0,.076,.0835,.181,.006,.002,top);
   if(spout)F(m,[-.09,.194,.0834],[.09,.158,.0834],[.09,.133,.0834],[-.09,.169,.0834],0xc3deda);
   rect(m,0,h-.028,.084,.182,.007,.001,top);
   if(spout){
    m.pole([.031,h+.027,.037],[.031,h+.046,.052],.021,blue,base,10);
    m.pole([.031,h+.043,.05],[.031,h+.055,.058],.018,ivory,base,10)
   }
  }
  if(key==='milk')packet(.326,ivory,blue,true);
  if(key==='salt')packet(.263,0xd3e5dc,sea);
  if(key==='water'||key==='oil'){
   const water=key==='water',body=water?aqua:0xb79532,neck=water?ice:0xc8ae61,cap=water?0x17748c:0x475231;
   turn(m,0,0,[[.074,0],[.084,.028,body],[.084,.309,body],[.036,.362,neck],[.036,.401,neck],
    [.041,.403,cap],[.041,.438,cap],[0,.438,cap]],8);
   turn(m,0,0,[[.085,.071],[.085,.075,neck],[.085,.092,body],[.085,.097,neck]],10);
   for(const y of [.282,.296])turn(m,0,0,[[.085,y],[.085,y+.005,neck]],10);
   rect(m,0,.134,.081,.109,.108,.01,cream);
   rect(m,0,.127,.086,.115,.011,.006,cap)
  }
  if(key==='wood'){
   for(let j=0;j<4;j++)rect(m,0,j*.08,0,.261,.078,.243,j%2?wood:0xb6814f);
   for(let k of [-1,1]){
    rect(m,.081*k,0,0,.022,.321,.25,ink);
    for(let j=0;j<4;j++)rect(m,k*.052,.036+.08*j,.122,.019,.005,.002,brown)
   }
  }
  if(key==='glass'){
   rect(m,0,0,0,.27,.113,.237,wood);
   for(const k of [-1,1])for(const j of [-1,1]){
    const c=k<0?0x247960:0x478b82;
    turn(m,.062*k,.054*j,[[.054,.111],[.054,.245,c],[.023,.282,c],[.023,.335,c],[0,.335,0x194c53]],6);
    barrel(.062*k,.323,.054*j,.026,.011,0x82b49c)
   }
   rect(m,0,.086,.119,.275,.027,.012,brown);
   for(let x of [-.12,.12])rect(m,x,.011,.119,.012,.076,.005,0xb67744)
  }
  if(key==='bread'){
   // Warm scoring and three rounded crowns in a die-cut bakery sleeve.
   rect(m,0,0,0,.274,.153,.239,0xbc8049);
   rect(m,0,.136,.114,.279,.021,.015,cream);
   for(let j=-1;j<=1;j++){
    const x=.085*j,h=.27-.024*abs(j);
    turn(m,x,0,[[.044,.151,wood,.107],[.044,h-.051,0xd68d3d,.106],
     [.038,h-.013,0xe89d44,.085],[.017,h+.007,0xffc775,.044],[0,h+.011,0xe5a863,0]],7);
    for(const t of [-1,1])m.pole([x-.022,h,t*.018],[x+.016,h+.003,t*.049],.008,0xffdb93,base,5)
   }
  }
  if(key==='berry'||key==='fish'){
   const fruit=key==='berry',wall=fruit?0x397565:0x29637c,inside=fruit?0x284643:0xb2d7d6;
   rect(m,0,0,0,.46,.116,.312,wall);
   rect(m,0,.105,0,.467,.023,.317,fruit?0xeaba86:ice);
   rect(m,0,.126,0,.421,fruit?.017:.043,.271,inside);
   for(let s of [-1,1]){
    rect(m,s*.22,.017,.156,.011,.088,.006,fruit?0x689579:0x89bacf);
    rect(m,s*.21,.109,0,.036,.034,.304,fruit?0x568d73:ice)
   }
   for(const k of [-1,1])for(let j=0;j<3;j++)rect(m,.174*k,.031+.021*j,.156,.064,.008,.003,ink);
   if(fruit){
    for(let j=0;j<15;j++){
     const x=(j%5-2)*.086+.005*sin(5*j),z=(floor(j/5)-1)*.089+.004*sin(j*2.9);
     const red=j%3!==1&&j!==5&&j!==12,c=red?0xc33932:0x333863;
     const h=.195+.011*sin(2.399*j);
     if(red)turn(m,x,z,[[.012,.141],[.034,h-.018,c],[.043,h,0xde3732],[.036,h+.027,0xe74937],[0,h+.04,c]],8);
     else turn(m,x,z,[[.019,.141],[.034,.17,c],[.029,.193,0x515588],[0,.203,0x6970a3]],7);
     if(red){
      for(let l=0;l<5;l++){
       const a=l*tau/5+j*.757;
       F(m,[x,h+.039,z],[x+.018*cos(a+.61),h+.043,z+.018*sin(a+.61)],
        [x+.039*cos(a),h+.036+.011*cos(a*2),z+.039*sin(a)],[x+.017*cos(a-.47),h+.041,z+.017*sin(a-.47)],0x588849)
      }
      for(let k=-2;k<=2;k++){
       const a=.572*k,dy=k%2?.011:-.006,r=dy>0?.041:.0414;
       F(m,[x+r*sin(a-.05),h+dy,z+r*cos(a-.05)],[x+r*sin(a),h+dy+.005,z+r*cos(a)],
        [x+r*sin(a+.052),h+dy,z+r*cos(a+.052)],[x+r*sin(a),h+dy-.004,z+r*cos(a)],0xf5ce7d)
      }
     }else barrel(x,.197,z,.009,.008,navy)
    }
   }else{
    // Arched backs, forked tails, lateral lines and crushed ice.
    for(let i of [-1,1]){
     const z=i*.064;
     const sections=[[-.153,.193,.009],[-.077,.209,.047],[.069,.218,.058],[.152,.202,.048],[.191,.191,.013]];
     const pt=(j,l)=>{const [x,h,r]=sections[j];return [x*i,h+.791*r*cos(l*tau/6),z+r*sin(l*tau/6)]};
     for(let j=0;j<4;j++)for(let k=0;k<6;k++)F(m,pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),[navy,0x84a7ac,ice,0xc9dee1,0x94b7be,navy][k]);
     F(m,[-.133*i,.201,z],[-.203*i,.235,z-.042],[-.186*i,.213,z],[-.211*i,.177,z+.042],0x53808a);
     for(let k of [-1,1]){
      m.pole([.131*i,.216,z+.039*k],[.131*i,.216,z+.054*k],.014,0xeec06b,base,8);
      m.pole([.131*i,.216,z+.052*k],[.131*i,.216,z+.056*k],.009,ink,base,7);
      F(m,[.03*i,.255,z],[-.038*i,.273,z+.008*k],[-.083*i,.264,z+.004*k],[-.056*i,.232,z],0x609698);
      m.pole([-.102*i,.208,z+.037*k],[.089*i,.223,z+.058*k],.0045,ice,base,5)
     }
    }
    for(let i=0;i<7;i++)rect(m,-.161+i*.052,.161,.103,.041,.018+.018*abs(cos(i)),.038,i%2?ice:0xc2d9df)
   }
  }
  const detail=m.end().children[0].geometry,far=outline(key);
  const bounds=new T.Box3().setFromBufferAttribute(detail.attributes.position);
  const extent=bounds.getSize(new T.Vector3());
  far.scale(extent.x,extent.y,extent.z);
  return [far,detail]
 }
 // Stock and its price strip are derived from the exact same row entry
 // as the selectable item. No secondary charge, trigger, or account state.
 function bay(m,id,name,x,z,goods,a,type){
  const side=a===0?1:-1,cold=type==='chill',produce=type==='island';
  const end=produce?.617:cold?.531:.471;
  const table={id,name,x:m.x+x,y:m.y,z:m.z+z,a,goods,marketBay:true};
  function add(g,dx,v,w,h,d,variant=0){
   stock.push({id,key:g.key,side,x:x+side*(g.x+dx),y:g.y,z:z+side*v,w,h,d,variant})
  }
  for(let g of goods){
   // The brass clip hooks over the plank. Keep Shopfront's original
   // selectable spare and its exact tap target as well as the sample.
   g.tagZ=(end+.028-g.z)/g.scale;
   g.tagY=((produce?.143:0)-.089)/g.scale;
   g.tagTilt=-.091;g.clip=true;
   g.shelf=cold?1:0;
   const key=g.key,thin=key==='milk'||key==='water',jar=key==='oil'||key==='salt';
   if(produce){
    for(const k of [-1,1]){
      const W=thin?.184:key==='bread'?.235:.263;
      // Both outer clips face inward, the central refill faces right.
      if(k===(g.x>0?-1:1))add(g,.474*k,.265,.139,thin?.313:.173,.144);
      else add(g,.402*k,.27,W,thin?.373:key==='bread'?.284:.236,thin?.182:.276)
    }
    continue
   }
   if(cold){
    const sign=g.x<0?-1:1;
    if(thin){
     const h=key==='milk'?.396:.409;
     // Bottles and gable-top cartons, with a second, taller row behind.
     for(const delta of [.108,.321,.774,.996,1.221]){
      if(!g.label||delta===.108)add(g,delta*sign-g.x,.202,.184,h,.186);
      add(g,delta*sign-g.x,-.209,.192,h+.061,.199,1)
     }
     // A narrower outer run clears both original paired flasks,
     // including the customer's line of sight to the rear refill.
     if(g.label)for(const delta of [.731,.914,1.097,1.28])
      add(g,delta*sign-g.x,.202,.161,h*.966,.176);
     add(g,0,-.207,.19,h+.061,.194,1)
    }else{
     for(const row of [0,1]){
      const v=row?-.179:.191,h=row?.302:.225;
      add(g,sign*1.112-g.x,v,.483,h,.319,row);
      if(sign<0){
       if(g.label)add(g,-g.x,row?-.237:.169,row?.392:.184,row?h:.156,row?.291:.173,row);
       else add(g,-g.x,v,.392,h,.306,row)
      }
     }
    }
   }else{
    const outside=abs(g.x)>.5;
    const offsets=outside?[g.x<0?-.455:.455,g.x<0?.353:-.353]:[-.364,.364];
    for(let dx of offsets){
     const width=thin?.195:jar?.207:.271;
     const H=thin?.371:jar?.337:key==='wood'?.296:key==='glass'?.313:key==='bread'?.258:.222;
     const clip=g.label&&dx<0&&!thin&&(jar||key==='berry')&&dx>-.4;
     add(g,clip?-.419:dx,.245,clip?.211:width,H,thin||jar?.193:clip?.208:.281);
     if(thin&&outside&&!(g.label&&dx<0)){
      add(g,Math.sign(dx)*(dx*g.x>0?.243:.154),.245,.151,H*.896,.169,1)
     }
    }
   }
   if(!g.label){
      g.edgeCard={z:end+.0017,drop:.041,w:.224};
      cards.push({key,side,x:x+side*g.x,y:g.y-g.edgeCard.drop,z:z+side*g.edgeCard.z,w:g.edgeCard.w})
   }
  }
  partial9.shopfront?.register(table);
  return id
 }
 // Small, repeated packaging graphics share one sign-cache entry.
 function labelBatch(root){
   const pos=[],uv=[],index=[],marks=[];
   function mark(q,y,offset,w,h,i){
     const j=pos.length/3,u0=(i%3)/3,v0=1-floor(i/3)/6;
     for(let k of [-1,1])for(let s of [-1,1]){
      pos.push(q.x+s*q.side*w*.5,q.y+y+k*h*.5,q.z+q.side*offset);
      uv.push(u0+(s>0?.984:.016)/3,v0-(k>0?.033:.967)/6)
     }
     marks.push([q.x,q.y+y,q.z+q.side*offset,q.side]);
     index.push(j,j+1,j+3,j,j+3,j+2)
   }
   for(let q of cards)mark(q,0,0,q.w,.058,types.indexOf(q.key)+9);
   for(let q of stock){
    if(q.variant)continue;
    const j=types.indexOf(q.key);
    const [y,d,w,h]=[
     [.222,.497,.557,.262],[.471,.501,.923,.263],[.445,.506,.638,.239],
     [.222,.497,.557,.262],[.261,.501,.749,.258],[.445,.506,.638,.239],
     [.471,.501,.923,.263],[.433,.495,.481,.241],[.142,.491,.727,.209]
    ][j];
    mark(q,y*q.h,d*q.d,w*q.w,min(h*q.h,.083),j)
   }
   const names=R8.signTexture(768,576,g=>{
    for(let i=0;i<18;i++){
     const j=i%9,key=types[j],item=items[key];
     g.save();g.translate((i%3)*256,floor(i/3)*96);
     if(i<9){
      g.fillStyle=strip[j];g.fillRect(0,0,256,96);g.fillStyle='#f8edd1';g.textAlign='center';
      g.font='600 43px "PingFang SC",sans-serif';g.fillText(labels[j],128,55,222);
      g.fillStyle='#e6d39b';
      g.fillRect(27,69,87,2);g.fillRect(142,69,87,2);
      g.beginPath();g.arc(128,70,6,0,tau);g.fill()
     }else{
      g.fillStyle='#f3ead2';g.fillRect(0,0,256,96);g.fillStyle=strip[j];g.fillRect(0,0,13,96);
      g.textAlign='left';g.font='600 48px "PingFang SC",sans-serif';g.fillText(labels[j],21,68,135);
      g.fillStyle='#273b3b';g.textAlign='right';g.font='700 63px sans-serif';g.fillText(String(item.price),238,69,62)
     }
     g.restore()
    }
   },'鲜市 · 包装与层标');
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(index);geom.computeBoundingSphere();
   const material=new T.MeshBasicMaterial({map:names,side:T.DoubleSide,color:0xdddcd5,alphaTest:.4,toneMapped:false});
   R8.signCache.bind(material);
   const mesh=R8.draw(root,geom,material,'鲜市 · 包装正标',false);
   const dst=geom.index.setUsage(T.DynamicDrawUsage),arr=dst.array;
   mesh.select=(dx,dy,dz,dist)=>{
     let n=0,dirty=false;
     for(let i=0;i<marks.length;i++){
       const t=marks[i],x=t[0]-dx,y=t[1]-dy,z=t[2]-dz;
       if(z*t[3]>=0||x*x+y*y+z*z>dist*dist)continue;
       if(arr[n]!==4*i){
        for(let j=0;j<6;j++)arr[n+j]=index[i*6+j];
        dirty=true
       }
       n+=6
     }
     if(n&&(dirty||n>geom.drawRange.count)){
       dst.clearUpdateRanges();dst.addUpdateRange(0,n);dst.needsUpdate=true
     }
     geom.setDrawRange(0,n);mesh.visible=n>0
   };
   return mesh
 }
 function finish(m){
  const root=R8.group('鲜市 · 周转备货',m.node),labels=labelBatch(root);
  root.visible=false;
  const rows=[],tint=new T.Color(),forward=new T.Vector3(),last=new T.Vector3(1e4,0,0),aim=new T.Vector3();
  // Allocate at most two instance batches per stocked article. They share
  // a material. Only transforms inside the current view are submitted.
  for(const key of types){
   const instances=stock.filter(v=>v.key===key);
   if(!instances.length)continue;
   const gs=prototype(key);
   const box=new T.Box3().setFromBufferAttribute(gs[1].attributes.position),ext=box.getSize(new T.Vector3());
   const layers=gs.map((geo,i)=>{
    if(!geo)return null;
    const o=new T.InstancedMesh(geo,base,instances.length);
    o.name='鲜市 · '+key+(i?' · 细部':' · 轮廓');o.count=0;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,tint.set(0xffffff));
    o.instanceColor.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;
    root.add(o);
    return {mesh:o,ids:new Uint16Array(instances.length),dirty:false,n:0}
   });
   const data=instances.map((v,i)=>{
    const x=v.x+m.x,y=v.y+m.y,z=v.z+m.z;
    const matrix=new T.Matrix4().makeScale(v.side*v.w/ext.x,v.h/ext.y,v.side*v.d/ext.z);
    matrix.setPosition(v.x,v.y-box.min.y*v.h/ext.y,v.z);
    const c=new T.Color(0xffffff).multiplyScalar((v.variant?.827:.982)+.17*R8.hash(i+9,57));
    return {x,y,z,matrix,c}
   });
   rows.push({layers,data})
  }
  const proj=new T.Matrix4(),frustum=new T.Frustum(),ball=new T.Sphere(new T.Vector3(),.651);
  let quality=-1,ratio=0;
  function add(q,item,i){
   const j=q.n++;
   if(q.ids[j]===i+1)return;
   q.ids[j]=i+1;q.dirty=true;
   q.mesh.setMatrixAt(j,item.matrix);q.mesh.setColorAt(j,item.c)
  }
  function flush(q){
   if(!q)return;
   const o=q.mesh;
   if(q.n>o.count)q.dirty=true;
   o.count=q.n;o.visible=q.n>0;
   if(q.n&&q.dirty)for(const a of [o.instanceMatrix,o.instanceColor]){
    a.clearUpdateRanges?.();a.addUpdateRange?.(0,q.n*a.itemSize);a.needsUpdate=true
   }
   q.dirty=false;q.n=0
  }
  detailCallbacks.push((camera,q)=>{
    const eye=camera.position,dx=eye.x-m.x,dz=eye.z-m.z,dy=eye.y-m.y;
    if(dx*dx+dz*dz+dy*dy>56*56||dy>10||dy< -3){
     root.visible=false;quality=-1;return
    }
    root.visible=true;
    camera.getWorldDirection(forward);
    const aspect=camera.aspect*Math.tan(camera.fov*PI/360);
    if(quality===q&&last.distanceToSquared(eye)<.022&&aim.dot(forward)>.9992&&abs(ratio-aspect)<.008)return;
    quality=q;last.copy(eye);aim.copy(forward);ratio=aspect;
    const detail=(q===0?5.6:q===1?7.6:9.4)*Math.min(1.85,Math.max(1,55/camera.fov));
    const limit=q===0?32:q===1?37:43;
    labels.select(dx,dy,dz,detail-.64);
    frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const row of rows){
     const [shell,trim]=row.layers;
     for(let i=0;i<row.data.length;i++){
      const item=row.data[i],x=item.x-eye.x,z=item.z-eye.z,y=item.y+.171-eye.y,r=x*x+y*y+z*z;
      if(r>limit*limit)continue;
      ball.center.set(item.x,item.y+.171,item.z);
      ball.radius=.563+.042*Math.sqrt(r);
      if(!frustum.intersectsSphere(ball))continue;
      add(r<detail*detail?trim:shell,item,i)
     }
     flush(shell);flush(trim)
    }
  });
  stock.length=0;cards.length=0
 }
 return {bay,finish}
})();
