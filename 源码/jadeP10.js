// 水镜花园美术馆 · 一江入画
// Stations run counterclockwise from the lake. The gallery walk reaches
// the terrace at station N, through a real opening in the folded roof.
function JadeP10(ctx){
 'use strict';
 const {m,fine:f,far,group}=ctx;
 const {PI,abs,min,max,sin,cos,pow,hypot,sqrt}=Math,TAU=2*PI;
 const {hash,lerp:L,smooth:S,plain,brushed:metal,luminous:lit,softGlass:glass,shadedGlass:smoke}=R8;
 const title='水镜花园美术馆',desc='踏入临湖水院，调光拼成一幅花窗，沿螺旋展廊上屋顶拍望星湖。';
 const ivory=0xf0e9d7,china=0xf4f2e7,pearl=0xe1d9c6,gold=0xd6a354,bronze=0x916037,
   sea=0x2e7874,ink=0x173839,dark=0x132d31,sand=0xc4ac8c,clay=0xaa603a,
   jade=0x358b84,warm=0xffd297,ice=0xadf2ec,red=0xc75239;
 const tint=(c,b)=>new T.Color(c).multiplyScalar(b);
 const shift=(p,y)=>[p[0],y,p[2]],up=(p,h)=>shift(p,p[1]+h);
 const mix=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t),L(a[2],b[2],t)];
 const circle=(x,y,z,r,a)=>[x+cos(a)*r,y,z+sin(a)*r];
 const rot=a=>[0,a,0],len=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
 const B=(x,z,w,d,lo,hi,ang=0,kind='wall')=>ctx.box(x,z,w,d,lo,hi,kind,ang);
 const span=(a,b,w,lo,hi,kind='wall')=>B((a[0]+b[0])*.5,(a[2]+b[2])*.5,w,len(a,b)+.016,lo,hi,Math.atan2(b[0]-a[0],b[2]-a[2]),kind);
 const solid=(g,x,y,z,w,h,d,col,mat=plain,ang=0,kind='wall')=>{
   g.panel(x,y,z,w,h,d,col,mat,0,rot(ang));B(x,z,w,d,y-h/2,y+h/2,ang,kind)
 };
 const ellipse=(x,y,z,w,d,a)=>[x+w*cos(a),y,z+d*sin(a)];
 const actions=[],path=[],artwork=[];
 const trip=(p,r,label,fn,walk)=>{
   ctx.action(...p,r,label,fn);actions.push({p,label,walk})
 };
 const endButton=()=>['KeyQ','回到展厅',()=>Trips.leave()];
 function aim(s,eye,target,fov){
   const dx=target[0]-eye[0],dy=target[1]-eye[1],dz=target[2]-eye[2];
   const yaw=Math.atan2(dz,dx)+s.pan,e=Math.atan2(dy,hypot(dx,dz))+s.tilt;
   Trips.gaze(ctx.at(...eye),ctx.at(eye[0]+cos(yaw)*cos(e),eye[1]+sin(e),eye[2]+sin(yaw)*cos(e)),fov)
 }
 // One set of island material finishes, with baked light falloff in local
 // space. The window and water retain their own angle-dependent highlights.
 const finishes=JadeP10.finishes||(JadeP10.finishes=(()=>{
   function glow(mat,id,amount){
      const base=mat.clone(),old=mat.onBeforeCompile;
      base.name=title+' · '+id;
      base.customProgramCacheKey=()=>mat.customProgramCacheKey()+'/jadeP10/'+id;
      base.onBeforeCompile=(sh,r)=>{
        old.call(mat,sh,r);sh.uniforms.museumNight=nightMix;
        sh.vertexShader='varying vec3 museumP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n museumP=position;');
        sh.fragmentShader='uniform float museumNight; varying vec3 museumP;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 jm=museumP.xz*vec2(.039,.049);
          float jRad=length(jm);
          float jDrop=exp(-.014*dot(museumP.xz+vec2(0.,3.),museumP.xz+vec2(0.,3.)));
          float jRing=exp(-72.*pow(abs(jRad-.64),2.));
          float jBays=pow(max(.0,.5+.5*cos(1.51*museumP.x+.522*museumP.z)),4.);
          float jWall=smoothstep(.11,1.4,museumP.y);
          vec3 jWash=mix(vec3(1.,.64,.32),vec3(.36,.94,1.),jDrop);
          float jSum=.29+.39*jRing+.22*jBays+.4*jDrop+.22*jWall;
          outgoingLight+=jWash*(.068+diffuseColor.rgb)*jSum*(.115+museumNight*${amount.toFixed(3)});
          #include <opaque_fragment>`)
      };
      return base
   }
   return {stone:glow(R8.travertine,'象牙洞石',.76),wood:glow(R8.oak,'榄木',.73),
      cliff:glow(R8.frameMat,'砚石',.86),bronze:glow(metal,'折光铜',.63),
      enamel:glow(plain,'青瓷',.78)}
 })());
 const {stone,wood,cliff,bronze:alloy,enamel}=finishes;
 const y0=.034,H=17.6,N=96,st=10,slot=68,inner=.495,outer=.649,mid=.572;
 const roofLayer=ctx.skin(.462),walkLayer=ctx.skin(.296),glassLayer=ctx.skin(.162);
 const ring=(i,r,y)=>{
   const a=TAU*i/N,s=-sin(a),c=cos(a),q=r/pow(abs(s)**3.23+abs(c)**3.23,1/3.23);
   return [26.62*s*q*(.966+.032*sin(3*a-.61)),y,20.99*c*q*(.941+.053*cos(3*a+.12))]
 };
 const roofH=(i,r)=>{
   const a=TAU*i/N,apex=cos(a),b=sin(a);
   const wind=3.18*sin(2*a-.668)+1.19*cos(3*a+.722)-.51*cos(5*a);
   const dip=S(.61,1,r)*(-2.22+3.46*sin(3*a+1.1)-1.914*b);
   const lip=(1-S(.298,.591,r))*(1.618+.83*sin(3*a-.06));
   const garden=(1-S(.563,.899,abs(b)))*S(.33,.76,apex);
   const clearance=S(-.64,-1,b)*S(.38,.49,r)*(1-S(.659,.73,r));
   const h=H+wind*S(.313,.72,r)+dip+lip;
   return L(max(h,clearance*16.83),H,garden*S(.364,.488,r)*(1-S(.885,.997,r)))
 };
 const roof=(i,r,h=0)=>ring(i,r,roofH(i,r)+h);
 const roofRadius=[.301,.346,.421,inner,.572,outer,.723,.807,.875,.932,.974,1];
 function band(g,a,b,low,high,col,mat){
   g.face(up(a,low),up(b,low),up(b,high),up(a,high),col,mat)
 }
 function rail(g,a,b,first,base=true){
   const post=p=>{
     g.pole(up(p,-.029),up(p,1.114),.035,bronze,alloy,4);
     f.pole(p,up(p,.127),.068,gold,alloy,8)
   };
   if(first)post(a);post(b);
   g.pole(up(a,1.096),up(b,1.096),.044,gold,alloy,5);
   if(base)band(g,a,b,.084,.147,ink,alloy);
   f.pole(up(a,1.035),up(b,1.035),.013,warm,lit,4);
   band(g,a,b,.11,1.034,0x63afa9,glass);
   span(a,b,.092,min(a[1],b[1])-.128,max(a[1],b[1])+1.128)
 }
 // Weld the compound roof by survey station. Smooth normals prevent
 // unwanted bright facets, but the seam details stay individually legible.
 function continuousShell(){
    const lookup=new Map(),pos=[],index=[];
    function vertex(p){
       const key=p.map(x=>Math.round(x*1e5)).join('/');
       if(lookup.has(key))return lookup.get(key);
       const n=pos.length/3;lookup.set(key,n);pos.push(...p);return n
    }
    return {
       quad(a,b,c,d){const A=vertex(a),B=vertex(b),C=vertex(c),D=vertex(d);index.push(A,B,C,A,C,D)},
       emit(col,mat,dy){
         const g=new T.BufferGeometry();
         g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();
         m.primitive(g,0,dy,0,1,1,1,col,mat);g.dispose()
       }
    }
 }
 const crown=continuousShell(),soffit=continuousShell();
 // Ribbed, two-sided porcelain rainscreen. Leave both the skylight and
 // the final ascent open. Only glazing closes the inner lantern.
 for(let i=0;i<N;i++){
   const j=i+1;
   for(let n=1;n<roofRadius.length;n++){
      const u=roofRadius[n-1],v=roofRadius[n];
      if(i>=slot&&u>=inner&&v<=outer)continue;
      const a=roof(i,u),b=roof(i,v),c=roof(j,v),d=roof(j,u);
      roofLayer(a,b,c,d);
      const deck=u>=inner&&v<=.875&&(i<10||i>=86);
      if(deck)m.face(a,d,c,b,0xd8c6a0,stone);else crown.quad(a,d,c,b);
      soffit.quad(a,b,c,d);
      if(!deck)band(f,a,b,.003,.048,0xc5bdaa,enamel);
      if(i%2===0){
         band(f,a,b,-.588,-.461,0x976442,wood);
         if(i%6===0)f.pole(up(a,-.586),up(b,-.586),.026,warm,lit,5)
      }
   }
   for(const r of [.301,1]){
      const a=roof(i,r),b=roof(j,r);
      band(m,a,b,-.462,0,gold,alloy);band(m,a,b,-.372,-.113,ivory,enamel);
      band(m,roof(i,r===1?1.001:.3),roof(j,r===1?1.001:.3),-.328,-.259,warm,lit)
   }
   const a=roof(i,.301),b=roof(j,.301),o=[0,21.6,0];
   glassLayer(a,b,o,o);m.face(a,b,o,o,0x74b8bc,smoke);
   if(i%3===0)m.pole(a,o,.076,0xabc5bb,alloy,6);
   if(i%2===0){
     for(const r of [.301,.932])rail(m,roof(i,r),roof(i+2,r),false)
   }
   if(i>=slot){
      for(const r of [inner,outer]){
        const u=roof(i,r),v=roof(j,r);
        band(m,u,v,-.462,0,bronze,alloy);
        if(i%2===0)rail(m,u,roof(i+2,r),i===slot)
      }
   }
 }
 crown.emit(china,enamel,0);soffit.emit(0xbd864e,wood,-.462);
 const lipA=roof(slot,inner),lipB=roof(slot,outer);
 band(m,lipA,lipB,-.462,0,bronze,alloy);rail(m,lipA,lipB,true);
 // Low-resolution twin ridgelines retain the sweep, the glass oculus,
 // the sloping reveal and the paired Y supports in the skyline.
 for(let i=0;i<N;i+=3){
    const j=i+3;
    for(const [a,b] of [[.301,.49],[.49,.65],[.65,.807],[.807,1]]){
       if(i>=slot&&a===.49)continue;
       far.face(roof(i,a),roof(i,b),roof(j,b),roof(j,a),a===.65?0xe6d1b4:china,plain)
    }
    far.face(roof(i,.301),roof(j,.301),[0,21.6,0],[0,21.6,0],0x508487,plain);
    band(far,roof(i,1),roof(j,1),-.65,.04,gold,plain);
    const a=ring(i,.805,0),b=ring(j,.805,0);
    far.face(a,b,roof(j,.805,-.451),roof(i,.805,-.451),i%9?0x377476:0x527f82,plain)
 }
 const entrance=3,wallR=.803;
 // Full-height curved glass. A clear centre bay, with a skylit porch and
 // two splayed jambs, has no invisible door panel at foot level.
 for(let i=0;i<N;i++){
    const a=ring(i,wallR,y0),b=ring(i+1,wallR,y0);
    const p=roof(i,wallR,-.423),q=roof(i+1,wallR,-.423);
    const gap=i<entrance||i>=N-entrance,lo=gap?5.182:y0;
    const a0=shift(a,lo),b0=shift(b,lo);
    m.face(a0,b0,q,p,i%4===0?0x3d8179:0x70a7aa,i%4===0?smoke:glass);
    span(a,b,.115,lo,max(p[1],q[1]));
    m.pole(a0,p,.061,0x947858,alloy,6);
    if(!gap)band(m,a,b,0,.296,ink,cliff);
    for(let h of [5.21,9.88,14.55,18.64]){
       if(min(p[1],q[1])>h)f.pole(shift(a,h),shift(b,h),.044,bronze,alloy,6)
    }
    if(i%6===3){
       const k=ring(i,.747,.032),base=ring(i,.78,5.64);
       m.pole(k,base,.222,pearl,stone,10);
       B((k[0]+base[0])*.5,(k[2]+base[2])*.5,.414+abs(k[0]-base[0]),.414+abs(k[2]-base[2]),0,5.87);
       for(const s of [-1,1]){
         const top=roof(i+2*s,.863,-.384);
         m.pole(base,top,.143,pearl,stone,9);
         f.pole(base,up(top,-.165),.054,gold,alloy,6);
         span(base,top,.22,5.54,top[1])
       }
       f.disc(k[0],.38,k[2],.299,.716,ink,cliff,12);
       f.disc(k[0],.741,k[2],.321,.032,warm,lit,12);
       far.pole(k,roof(i,.899,-.34),.249,gold,plain,4)
    }
    if(!gap&&i%6!==0){
       const k=ring(i,.836,.275),h=roofH(i,.836)-.58;
       const crest=ring(i+.919*sin(i*.326),.873,h);
       const lean=ring(i+.576*sin(i*.326),.857,h*.59);
       const fin=(p,l)=>[p[0]+l*sin(i*TAU/N),p[1],p[2]-l*cos(i*TAU/N)];
       for(const [u,v] of [[k,lean],[lean,crest]]){
          m.face(fin(u,-.284),fin(u,.226),fin(v,.226),fin(v,-.284),i%5?0x947342:0xdab974,alloy);
          f.pole(fin(u,-.27),fin(v,-.27),.041,0xf0d1a0,alloy,5)
       }
       B(k[0],k[2],.43,.435,0,h)
    }
    if(i%3===0){
       const u=roof(i,.924,-.514),v=roof(i+3,.924,-.514);
       m.pole(u,v,.063,warm,lit,5)
    }
 }
 // Pale ceramic court with brass datum lines and black pearl thresholds.
 const Y=y0;
 for(let i=0;i<N;i++){
   const a=ring(i,.818,Y),b=ring(i+1,.818,Y);
   m.face(a,b,[0,Y,0],[0,Y,0],tint(0xdbd3be,.974+.017*hash(i>>2,3)),stone);
   for(let r of [.39,.4,.67,.792]){
      f.face(ring(i,r,Y+.009),ring(i+1,r,Y+.009),ring(i+1,r+.003,Y+.009),ring(i,r+.003,Y+.009),r===.4?ink:gold,alloy)
   }
   if(i%3===0)f.pole(ring(i,.352,Y+.007),ring(i,.815,Y+.007),.009,0x968364,plain,3)
 }
 const floor=ctx.skin(.05);
 for(let i=0;i<N;i++)floor(ring(i,.818,Y),ring(i+1,.818,Y),[0,Y,0],[0,Y,0]);
 m.panel(0,.01,19.91,7.83,.019,8.08,0xd0c1a5,stone);
 for(const side of [-1,1]){
   const x=side*3.838;
   solid(m,x,2.58,16.54,.404,5.16,1.334,ink,cliff);
   f.panel(x-side*.214,2.612,16.77,.061,5.21,.873,gold,alloy);
   f.panel(x-side*.258,2.614,17.141,.023,5.01,.042,warm,lit);
   m.panel(side*3.647,.031,20,.057,.016,7.84,gold,alloy);
   for(let j=0;j<6;j++){
      const z=17.84+j*.91;
      f.panel(side*2.286,.023,z,2.671,.012,.024,0x96896e,stone)
   }
 }
 solid(m,0,5.411,16.46,8.094,.76,1.458,dark,cliff);
 m.panel(0,5.12,17.387,8.21,.062,.281,warm,lit);
 // The promenade follows the pool. Its slope, soffit and parapets come
 // from exactly the same radial samples used for collision and wayfinding.
 function level(i){
   const station=t=>t-1.43*Math.tanh((t-34)*.634)-1.43*Math.tanh((t-62)*.634);
   return L(Y,H,(station(i)-station(st))/(station(N)-station(st)))
 }
 const ramp=(i,r=mid,h=0)=>ring(i,r,level(i)+h);
 for(let i=st;i<N;i++){
   const a=ramp(i,inner),b=ramp(i,outer),c=ramp(i+1,outer),d=ramp(i+1,inner);
   walkLayer(a,b,c,d);
   m.face(a,b,c,d,i%2?0xb48a61:0xb08961,wood);
   m.face(up(d,-.296),up(c,-.296),up(b,-.296),up(a,-.296),0x8d664c,wood);
   for(const r of [inner,outer]){
      band(m,ramp(i,r),ramp(i+1,r),-.296,0,themeAt(i),alloy);
      if(i%2===0)rail(m,ramp(i,r),ramp(i+2,r),i===st);
      f.pole(ramp(i,r,-.205),ramp(i+1,r,-.205),.026,warm,lit,5)
   }
   for(let j=0;j<3;j++)f.face(up(mix(a,d,j/3),.007),up(mix(b,c,j/3),.007),up(mix(b,c,(j+.041)/3),.007),up(mix(a,d,(j+.041)/3),.007),0x624737,plain);
   if(i%5===2&&i!==67){
      const p=ramp(i,mid,-.263);
      if(p[1]>1){
         const q=shift(p,Y);
         m.pole(q,p,.178,0x988061,alloy,9);B(q[0],q[2],.37,.37,Y,p[1]);
         for(let r of [inner+.012,outer-.012]){
            const a=shift(q,max(Y,p[1]-1.837)),e=ramp(i,r,-.276);
            f.pole(a,e,.094,gold,alloy,7)
         }
      }
   }
   path.push(ramp(i))
 }
 function themeAt(i){return i%3?0x28605b:0x356762}
 path.push(ramp(N));
 // Conceal the low wedge of the first incline with a fluted stone plinth.
 for(let i=st+1;level(i)<2.54;i++){
   const a=ramp(i),b=ramp(i+1),w=len(ramp(i,inner),ramp(i,outer));
   const h=max(.04,level(i)-.328);
   if(h>.052)span(a,b,w-.071,0,h);
   for(let r of [inner,outer]){
     const p=ramp(i,r),q=ramp(i+1,r);m.face(shift(p,Y),shift(q,Y),up(q,-.29),up(p,-.29),0x8e806b,cliff)
   }
 }
 // A second, turning pair of eaves recalls a silk ribbon on the river.
 // The transom is suspended below the crown, leaving the waterfall visible.
 for(let side of [-1,1]){
    const fold=(t,v)=>{
       const i=(side<0?1:-1)*(2.66+t*19.66);
       const h=5.73+8.44*sin((1-t)*1.71)+2.34*sin(6.13*t+.51*side);
       const q=ring(i,.819+.132*v,min(h,roofH(i,.819+.132*v)-1.4));
       q[1]+=(.836+.56*sin(6.1*t))*v;
       return q
    };
    const reveal=ctx.skin(.204);
    for(let i=0;i<36;i++){
       const a=i/36,b=(i+1)/36;
       for(let j=0;j<3;j++){
         const l=j/3,r=(j+1)/3,A=fold(a,l),D=fold(b,l),E=fold(b,r),C=fold(a,r);
         m.face(A,C,E,D,ivory,enamel);reveal(A,C,E,D);
         m.face(up(D,-.204),up(E,-.204),up(C,-.204),up(A,-.204),0xb68654,wood);
         if(j===2){
           band(m,C,E,-.205,0,gold,alloy);
           f.pole(up(C,-.183),up(E,-.183),.033,warm,lit,5)
         }
       }
       if(i%3===0){
          const q=fold(a,.773),r=ring((side<0?1:-1)*(2.66+a*19.66),.916,0);
          r[1]=roofH((side<0?1:-1)*(2.66+a*19.66),.916)-.416;
          if(r[1]>q[1])m.pole(q,r,.029,bronze,alloy,4)
       }
       if(i%3===0)far.face(fold(a,0),fold(a,1),fold((i+3)/36,1),fold((i+3)/36,0),ivory)
    }
 }
 // One warm silk atlas serves the entry lintel, all captions and navigation.
 // Its labels and geometry stay in the same mesh and fade with the host.
 const labels=[];
 function label(text,sub,x,y,z,w,h,ang=0){labels.push({text,sub,x,y,z,w,h,ang})}
 label(title,'WATER MIRROR   /   ART GARDEN',0,5.817,17.237,6.81,1.243);
 m.panel(0,5.817,17.199,7.16,1.417,.058,ink,enamel);
 B(0,17.199,7.16,.076,5.086,6.54);
 for(let side of [-1,1]){
    f.panel(0,5.817+side*.656,17.234,6.957,.025,.026,gold,alloy);
    m.pole([side*2.87,6.411,17.193],[side*2.87,17.1,17.193],.039,bronze,alloy,6)
 }
 // An eleven-metre veil of water against a scalloped inkstone spillway.
 // Each strip widens and accelerates on descent, and the same time
 // uniform drives concentric impact ripples in the catchment below.
 const palette={value:new V(.106,.702,.812)},veilSpeed={value:1};
 function waterMat(pool){
   const mat=R8.phong(pool?'珠池 · 镜面':'珠帘 · 分水',0xffffff,113,0xc7f4ec,
       {vertexColors:true,transparent:true,depthWrite:false,opacity:pool?.721:.834});
   mat.userData.islandLight=true;mat.customProgramCacheKey=()=>'jadeP10/cascade/'+pool;
   mat.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,{jpTime:waveTime,jpNight:nightMix,jpGrain:{value:lut},jpLight:palette,jpFlow:veilSpeed});
      const decl='varying vec3 jpP;uniform float jpTime,jpFlow;\n';
      sh.vertexShader=decl+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        jpP=position;
        ${pool?'':'transformed.z+=.032*sin(position.x*5.431+position.y*2.33+jpTime*jpFlow*5.72);'}`);
      sh.fragmentShader=decl+'uniform float jpNight; uniform sampler2D jpGrain; uniform vec3 jpLight;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        float jpT=jpTime*jpFlow;
        vec3 jpN;
        ${pool?`
        vec2 jpUv=jpP.xz*vec2(.19,.255);
        float jpD=abs(jpP.z+3.411-.23*cos(.527*jpP.x));
        vec2 jpG=texture2D(jpGrain,jpUv*.694+vec2(.052,.031)*jpT).rg;
        float jpRipple=sin(23.*jpD+2.8*jpG.x-6.72*jpT);
        float jpGlint=pow(.5+.5*jpRipple,6.)*(.18+.7*jpG.g);
        float jpWash=1.-smoothstep(.13,.84,jpD+.39*jpG.x);
        float jpEdge=1.-abs(dot(normal,normalize(vViewPosition)));
        jpN=mix(vec3(.013,.127,.154),vec3(.39,.76,.71),.048+.73*jpEdge);
        jpN+=vec3(.49,.81,.79)*jpGlint*.27+vec3(.77,.98,1.)*jpWash*(.21+jpG.g);
        outgoingLight=mix(jpN*(1.-.55*jpNight),outgoingLight,.196)+jpLight*.144*(.15+.85*jpNight);
        diffuseColor.a=.631+.226*jpEdge;
        `:`
        float jpFall=sqrt(max(.003,(11.624-jpP.y)/11.4));
        vec2 jpUV=vec2(jpP.x,.75*jpT-2.1*jpFall);
        vec3 jpA=texture2D(jpGrain,jpUV*vec2(.697,.334)).rgb;
        vec3 jpB=texture2D(jpGrain,jpUV*vec2(2.993,1.725)+jpA.rg*.085).rgb;
        float jpFoam=smoothstep(.713,1.215,jpFall+.36*jpB.g);
        float jpBeam=.5+.5*sin(1.81*jpP.x+.56*sin(.761*jpT));
        float jpStrand=.63*jpA.x+.37*jpB.y;
        jpN=mix(vec3(.067,.27,.318),vec3(.745,.978,1.),smoothstep(.32,.782,jpStrand));
        outgoingLight=jpN*(.586+.17*jpBeam-.24*jpNight)+jpFoam*.42+jpLight*(.073+.274*jpNight)*jpBeam;
        diffuseColor.a=clamp(.132+.882*jpStrand+.47*jpFoam,.14,.938);
        `}
        #include <opaque_fragment>`)
   };return mat
 }
 const falling=waterMat(false),pool=waterMat(true),pondY=.294;
 const bed=(t,r,y)=>ellipse(0,y,-3.683,6.853*r,4.053*r,TAU*t);
 for(let i=0;i<72;i++){
    const a=i/72,b=(i+1)/72,p=bed(a,1,.431),q=bed(b,1,.431);
    const A=bed(a,.948,.431),D=bed(b,.948,.431);
    m.face(p,q,D,A,0xbeb494,stone);band(m,p,q,-.403,0,dark,cliff);band(m,A,D,-.362,0,sea,enamel);
    f.pole(up(A,-.076),up(D,-.076),.021,ice,lit,6);span(mix(p,A,.5),mix(q,D,.5),len(p,A),Y,.431);
    const center=[0,pondY,-3.683];
    m.face(shift(A,pondY),shift(D,pondY),center,center,0x57a39e,pool);
    m.face(shift(A,.066),shift(D,.066),shift(center,.066),shift(center,.066),i%3?0x18585c:0x204e54,cliff)
 }
 const lip=x=>-4.371+.186*cos(x*.947)+.146*sin(1.44*x);
 const crest=(x,y)=>[x,y,lip(x)];
 for(let j=0;j<52;j++){
   const x=-5.054+j*.19438,u=x+.191;
   const h=11.493-.413*abs(x/5)**3;
   const a=crest(x,h),b=crest(u,h);
   band(m,a,b,-h+.04,0,tint(0x375050,.62+.54*hash(j,4)),cliff);
   const q=up(a,.127),e=up(b,.127);
   f.face(q,e,[u,h+.127,b[2]-.814],[x,h+.127,a[2]-.814],sea,enamel);
   if(j%2===0)f.pole(shift(a,.104),a,.036,bronze,alloy,5);
   if(j%3===0)f.pole(a,q,.039,ice,lit,5)
 }
 solid(m,0,5.67,-5.056,10.148,11.32,.724,dark,cliff);
 m.panel(0,11.319,-4.722,10.313,.527,1.261,ink,enamel);
 B(0,-4.722,10.313,1.261,11.054,11.586);
 m.panel(0,11.56,-4.04,10.312,.095,.165,ice,lit);
 for(let i=0;i<35;i++){
   const x=-4.907+i*.285;
   if(i===6||i===21||i===29)continue;
   const w=.125+.146*hash(i,183),drift=(hash(i,38)-.5)*.236;
   const water=(t,u)=>[x+drift*t+u*w*(1+.53*t),11.594-11.331*(.147*t+.853*t*t),
     -3.958+.723*t+.204*cos(x*.527)*t+.034*sin(5*x+t*16)];
   for(let j=0;j<14;j++){
     const a=j/14,b=(j+1)/14;
     f.face(water(a,-.5),water(a,.5),water(b,.5),water(b,-.5),ice,falling)
   }
 }
 // A glazed spray fan. Its vertices are animated in local coordinates by
 // the island clock. No independent particle timer or physics allocation.
 const spray=new T.BufferGeometry(),points=[],data=[];
 for(let i=0;i<850;i++){
    const x=9.922*hash(i,67)-4.961;
    points.push(x,.33,-3.241+.168*cos(.529*x));
    data.push(hash(i,5),hash(6,i),hash(i,221),hash(46,i))
 }
 spray.setAttribute('position',new T.Float32BufferAttribute(points,3));spray.setAttribute('splash',new T.Float32BufferAttribute(data,4));
 const mist=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{waterTime:waveTime,waterTone:palette},
    vertexShader:`uniform float waterTime;attribute vec4 splash;varying float fade;
    void main(){
      float t=fract(waterTime*(.529+splash.x)+splash.w);
      vec3 p=position+vec3((splash.y-.5)*1.197*t,4.*t*(1.-t)*(.084+splash.z*.637),splash.x*t*1.12);
      vec4 eye=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp((16.+splash.z*151.)/max(1.,-eye.z),1.,38.);
      fade=(1.-t)*.62;
    }`,
    fragmentShader:`varying float fade;uniform vec3 waterTone;
    void main(){
      vec2 d=gl_PointCoord-.5;
      gl_FragColor=vec4(.61+.42*waterTone,fade*(1.-smoothstep(.0,.25,dot(d,d))));
      #include <colorspace_fragment>
    }`});
 const drops=new T.Points(spray,mist);drops.name='珠帘 · 水雾';drops.renderOrder=5;group.add(drops);
 // Faceted river stone, clusters of polished reed stems, narrow leaves
 // and individual lotus flowers frame the transparent sheet.
 const pebble=new T.DodecahedronGeometry(1,1);
 function reed(x,y,z,r,n){
    for(let i=0;i<n;i++){
      const a=TAU*i*.382,u=x+r*.29*cos(a),v=z+r*.29*sin(a),h=r*(.467+.74*hash(i,9));
      const p=[u,y,v],q=[u+.19*r*cos(a),y+h,v+.19*r*sin(a)];
      f.pole(p,q,.012*r,0x57724a,enamel,4);
      for(let k=0;k<6;k++){
         const b=a+k*2.396,j=mix(p,q,.31+k*.123),d=r*(.243+.222*hash(k,i));
         const A=circle(j[0],j[1]+.12*r,j[2],d*.62,b-.23),D=circle(j[0],j[1]+.12*r,j[2],d*.62,b+.23);
         const E=circle(j[0],j[1]+.056*r,j[2],d,b),M=mix(A,D,.5);M[1]+=.045*r;
         f.face(j,A,E,M,k%2?0x658a45:0x7c984d,enamel);
         f.face(j,M,E,D,k%2?0x457344:0x588049,enamel)
      }
      if(i%4===0){
         for(let j=0;j<7;j++){
            const t=j*TAU/7;
            const v=(r,h,d)=>circle(q[0],q[1]+h,q[2],r,t+d);
            f.face(q,v(.067,.06,-.52),v(.106,.125,0),v(.067,.06,.52),j%2?0xe1948e:0xf2c0ad,enamel)
         }
      }
    }
 }
 for(let side of [-1,1])for(let j=0;j<11;j++){
    const x=side*(4.86+hash(j,65)*.813),z=-4.933+j*.324;
    const r=.349+hash(j,17)*.563,h=r*(.81+1.12*hash(j,5)),y=.166+h*.41;
    f.primitive(pebble,x,y,z,r,h,r*.71,j%3?0x807b66:0x56685e,cliff,[.23,j,.19]);
    B(x,z,r*1.579,r*1.17,.04,y+h*.908,j);
    if(j%2===0)reed(x,y+h*.687,z,.86+hash(j,81)*.412,7)
 }
 for(let j=0;j<26;j++){
    const p=bed(.062+hash(j,1)*.386,.616+hash(j,12)*.231,.302+.001*j);
    f.disc(...p,.083+.17*hash(j,7),.015,j%3?0x6f9647:0x587438,enamel,13);
    if(!(j%5))reed(...p,.26,2)
 }
 // Three independent optical paths form one pearl. Each has twelve
 // angular stops, a unique cyclic offset and a screen-space caustic.
 // The controls rotate the beam on the built wall, not a UI overlay.
 const prism={value:new V(1.08,4.19,5.21)},active={value:-1},bloom={value:0};
 const screen=R8.phong('三水归珠 · 琉璃',0xffffff,46,0x265959,{vertexColors:true});
 screen.userData.islandLight=true;screen.customProgramCacheKey=()=>'jp/PearlRiver';
 screen.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{jpA:prism,jpSel:active,jpGlow:bloom,jpTime:waveTime});
    sh.vertexShader='varying vec3 screenP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n screenP=position;');
    sh.fragmentShader=`varying vec3 screenP;uniform vec3 jpA;uniform float jpSel,jpGlow,jpTime;
      float jpLine(vec2 p,vec2 a,vec2 b){
        vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
      }
      vec3 jpPrism(vec2 p,vec2 o,float angle,vec3 col,float id){
         float s=sin(angle),c=cos(angle);
         vec2 q=o-mat2(c,s,-s,c)*o;
         float jpNear=length(p-o);
         float mark=length(p-q);
         float line=jpLine(p,o,q);
         float sel=1.-step(.43,abs(id-jpSel));
         float dash=.65+.35*sin(28.*jpNear-jpTime*5.);
         float activeRing=exp(-219.*abs(jpNear-.102))*sel+exp(-200.*abs(jpNear-.071));
         float lengthLine=exp(-88.*line)*dash+.216*exp(-16.*line);
         float chip=exp(-108.*abs(mark-.057))+1.8*exp(-280.*mark*mark);
         return col*(lengthLine+chip+activeRing+exp(-31.*jpNear))+.496*activeRing;
      }
    `+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 jp=(screenP.xy-vec2(11.85,2.73))/1.96;
      vec3 jc=vec3(.008,.025,.046);
      float st=jpTime*.285;
      float horizon=jp.y+.12;
      for(int i=0;i<9;i++){
         float k=float(i),x=jp.x+k*.334;
         float hill=.146*sin(3.74*x+.128*k)+.057*cos(6.82*x+1.846)+.026*sin(16.*x);
         float pos=horizon+.066*k-hill;
         jc+=vec3(.048,.38,.437)*(.337+jpGlow)*exp(-225.*abs(pos));
         jc+=vec3(.012,.037,.036)*(1.-smoothstep(-.03,.0,pos));
      }
      for(int i=0;i<4;i++){
         float j=float(i);
         float phase=.146*j+1.8*jp.x+.45*st;
         jc+=vec3(.075,.026,.005)*exp(-144.*abs(jp.y-.55-.114*sin(phase)-.032*j));
      }
      float rr=length(jp);
      jc+=vec3(.824,.712,.319)*(.7+.19*sin(st*6.))*exp(-147.*abs(rr-.095));
      jc+=jpPrism(jp,vec2(-.698,.052),jpA.x,vec3(.08,.83,.78),0.);
      jc+=jpPrism(jp,vec2(.04,-.411),jpA.y,vec3(1.,.374,.117),1.);
      jc+=jpPrism(jp,vec2(.694,.268),jpA.z,vec3(.412,.424,1.),2.);
      float petal=pow(.5+.5*cos(atan(jp.y,jp.x)*8.+st),1.7);
      jc+=vec3(1.,.583,.223)*jpGlow*(1.9*exp(-2.4*rr)+exp(-65.*abs(rr-.34-.28*petal)));
      outgoingLight=jc+.085*outgoingLight;
      #include <opaque_fragment>`)
 };
 const steps=[2,8,10],colors=['碧水','琥珀','靛蓝'];
 let selected=-1,success=false;
 function sync(){
   prism.value.set(...steps.map(n=>n*TAU/12));active.value=selected;
   success=steps.every(n=>!n);bloom.value=Number(success)
 }
 function lightGame(){
    steps.splice(0,3,2,8,10);selected=0;sync();
    const steer=d=>{
       if(success)return;
       steps[selected]=(steps[selected]+d+12)%12;sync()
    };
    const change=()=>{
       if(success){steps.splice(0,3,9,3,7);selected=0}
       else selected=(selected+1)%3;
       sync()
    };
    const game={kind:'jadePearl10',title:'三水归珠 · 借光成画',
      buttons:[['KeyA','逆转',()=>steer(-1)],['KeyD','顺转',()=>steer(1)],['KeyC',()=>success?'再试一幅':'换光路',change,'main'],
       ['KeyE','拍摄',()=>Trips.snapshot('水镜花园 · 三水归珠')],endButton()],
      tick(){
        const count=steps.filter(n=>!n).length;
        Trips.status(success?'三色合璧 · 珠江花窗亮起':colors[selected]+'光路　'+count+' / 3',
          success?'按 E 留下这朵木棉。':'把三个光斑转到金环内。按 A 或 D 旋转，按 C 换色。',count/3)
      },
      free(){selected=-1;active.value=-1},
      lens(){aim(this,[11.85,2.47,1.627],[11.85,2.688,-4.11],47)}
    };
    Trips.begin(game)
 }
 function screenWall(x,z,w,h){
   solid(m,x,.5*h,z,w,h,.472,dark,cliff);
   for(const side of [-1,1]){
      for(let i=0;i<5;i++)f.panel(x+side*(w*.5+.022),.5*h,z+(i-2)*.111,.058,h-.16,.063,i===2?gold:bronze,alloy);
      f.panel(x+side*(w*.5-.147),h*.5,z+.279,.031,h-.526,.034,warm,lit)
   }
   f.panel(x,h-.232,z+.214,w+.163,.148,.567,bronze,alloy);
   f.panel(x,h-.321,z+.431,w-.1,.032,.074,warm,lit);
   f.panel(x,.164,z,w+.113,.309,.683,0x2a4c4a,cliff)
 }

 screenWall(11.85,-4.483,7.44,5.39);
 f.panel(11.85,2.73,-4.21,6.824,3.91,.081,0xc4eeec,screen);
 for(const d of [-1,1])f.panel(11.85,2.73+d*1.999,-4.181,6.941,.06,.084,gold,alloy);
 label('三 水 归 珠','01   /   LIGHT STUDY',11.85,.532,-4.17,2.634,.42);
 // Lacquered control desk with three fluted metal dials and enamel inlay.
 solid(f,11.85,.461,-.567,2.661,.921,.781,ink,cliff);
 f.panel(11.85,.936,-.567,2.76,.058,.883,gold,alloy);
 f.panel(11.85,.976,-.567,2.705,.051,.838,0x254b4b,enamel);
 B(11.85,-.567,2.76,.883,.903,1.177);
 const knobs=[];
 for(let j=0;j<3;j++){
   const x=11.85+(j-1)*.787,z=-.555,c=[0x81fff3,0xffa356,0xb1acff][j];
   for(const [h,r,d,col,mat] of [[1.037,.224,.072,ink,alloy],[1.078,.2,.017,c,lit],[1.117,.167,.078,gold,alloy],[1.165,.14,.019,ink,alloy]])
      f.disc(x,h,z,r,d,col,mat,28);
   for(let i=0;i<12;i++){
     const p=circle(x,1.012,z,.244,i*PI/6);f.disc(...p,.014,.021,c,lit,6)
   }
   knobs.push([x,z,c])
 }
 const needles=new T.BufferGeometry(),needlePos=new T.BufferAttribute(new Float32Array(27),3).setUsage(T.DynamicDrawUsage);
 needles.setAttribute('position',needlePos);needles.setAttribute('color',new T.Float32BufferAttribute(knobs.flatMap(([x,z,c])=>Array(3).fill(new T.Color(c).toArray()).flat()),3));
 needles.boundingSphere=new T.Sphere(new V(11.85,1.181,-.555),1.451);
 R8.draw(group,needles,lit,'归珠 · 铜旋钮指针',false);
 function dialFrame(){
   for(let i=0;i<knobs.length;i++){
      const [x,z]=knobs[i],a=steps[i]*PI/6;
      for(let j=0;j<3;j++)needlePos.setXYZ(i*3+j,...circle(x,1.179,z,j?.041:.132,a+[-PI/2,.19,PI-.19][j]))
   }
   needlePos.needsUpdate=true
 }
 dialFrame();
 ctx.tick(t=>{
   if(selected<0&&!success)prism.value.set(1.044+.224*sin(t*.727),4.189+.291*sin(t*.471),5.236+.263*cos(t*.514));
   dialFrame()
 });
 const street=[0,0,24],foyer=[0,Y,12.8],start=[street,foyer,[0,Y,7]],hall=[0,Y,3.539];
 const east=[...start,[6.766,Y,4.795],[11.85,Y,3.49]];
 const west=[...start,[-7.994,Y,4.08]];
 const access=[street,foyer,[-6,Y,12.38],...path,[-1.213,H,12.072],[-1.26,H,15.41]];
 trip([11.85,Y,.967],1.891,'三水归珠 · 操控光路',lightGame,[...east,[11.85,Y,.967]]);
 const waterViews=[[[0,1.691,5.622],[0,4.82,-3.896],65],[[6.9,1.82,1.42],[-1.2,3.36,-3.831],61],[[-3.76,1.41,1.672],[1.382,1.691,-3.769],48]];
 const tones=[[.106,.702,.812],[1,.456,.093],[.762,.323,.635]];
 function cascadeTrip(){
    let i=0,k=0;
    const q={kind:'jadePool10',title:'珠帘 · 听瀑',
      buttons:[['KeyC','换视角',()=>{i=(i+1)%3;q.pan=q.tilt=0}],
        ['Space','换灯色',()=>{k=(k+1)%3;palette.value.set(...tones[k])}],
        ['KeyE','留影',()=>Trips.snapshot('珠帘 · '+['碧潭','夕照','木棉'][k]),'main'],endButton()],
      tick(){Trips.status(['水庭全景','侧看水帘','石上飞沫'][i],'拖动环顾，空格更换瀑布的灯色。')},
      lens(){const [p,a,v]=waterViews[i];aim(this,p,a,v)}
    };
    Trips.begin(q)
 }
 trip([0,Y,2.417],2.127,'珠帘 · 观瀑留影',cascadeTrip,[...start,hall,[0,Y,2.417]]);
 // Three folded silk works and a second, free-standing installation of
 // river craft, in sight of each other through the two garden passages.
 screenWall(-10.814,-2.454,5.61,3.47);
 const paintings=['雨入西关','水巷榕影','归帆照晚'];
 for(let j=0;j<3;j++){
   const x=-10.814+1.577*(j-1);
   f.panel(x,1.858,-2.197,1.489,2.261,.068,bronze,alloy);
   f.panel(x,1.858,-2.149,1.404,2.182,.053,ivory,enamel);
   artwork.push({j,x,y:1.858,z:-2.114,w:1.329,h:2.102});
   label(paintings[j],'绢本设色   /   0'+(j+1),x,.522,-2.153,1.194,.291);
   for(let side of [-1,1])f.disc(x+side*.55,3.04,-1.969,.079,.082,warm,lit,10)
 }
 function paintingsTrip(){
   let index=1;
   const select=d=>{index=(index+d+3)%3;q.pan=q.tilt=0};
   const q={kind:'jadeInk10',title:'绢上三景',
     buttons:[['KeyA','上一幅',()=>select(-1)],['KeyD','下一幅',()=>select(1)],['KeyE','收藏留影',()=>Trips.snapshot('绢上三景 · '+paintings[index]),'main'],endButton()],
     tick(){Trips.status(paintings[index]+'　'+(index+1)+' / 3',['雨丝穿过骑楼，天井里的灯先亮了。','沿水巷往深处走，过榕荫就能看见桥。','暮色里，最后一叶帆从沙洲缓缓归来。'][index])},
     lens(){const x=artwork[index].x;aim(this,[x,1.848,.87],[x,1.858,-2.11],44)}
   };Trips.begin(q)
 }
 trip([-10.814,Y,.126],2.188,'近看绢本 · 岭南三景',paintingsTrip,[...west,[-11.612,Y,3.451],[-11.763,Y,1.197],[-10.814,Y,.126]]);
 // Two-sided exhibition. The stone spillway doubles as a reverse gallery.
 // Six porcelain sails rise from a brass tide line, modelled from gunwale,
 // keel and a cambered surface between the mast and each sail batten.
 function boat(x,y,z,scale,angle,j,hang=false){
   const c=cos(angle),s=sin(angle);
   const p=(u,v,w)=>[x+scale*(u*c+w*s),y+v*scale,z+scale*(w*c-u*s)];
   const hull=(i,side,r)=>{
      const t=i/10,u=2*t-1;
      return p(u*(.793+.174*r),.157*r+.134*u*u,.267*side*(.13+sin(PI*t))*(.17+.83*r))
   };
   for(let i=0;i<10;i++){
      for(let side of [-1,1]){
        const a=hull(i,side,1),b=hull(i+1,side,1);
        f.face(a,b,hull(i+1,side,0),hull(i,side,0),j%2?jade:0x20455f,enamel);
        f.pole(a,b,.015*scale,gold,alloy,5)
      }
      f.face(hull(i,1,1),hull(i+1,1,1),hull(i+1,-1,1),hull(i,-1,1),ivory,enamel)
   }
   for(let side of [-1,1]){
     const a=.312*side,h=side===1?1.391:1.747;
     f.pole(p(a,.16,0),p(a,h+.07,0),.019*scale,bronze,alloy,6);
     const cloth=(u,v)=>p(a-.467*u*(1-v*v)+.161*v,.35+v*(h-.35)+u*.163*sin(PI*v),.143*sin(PI*u)*(.5+.5*cos(1.33*v)));
     for(let i=0;i<8;i++){
       let t=i/8,q=(i+1)/8;
       for(let j=0;j<4;j++)f.face(cloth(j/4,t),cloth(j/4,q),cloth((j+1)/4,q),cloth((j+1)/4,t),side<0?ivory:j%2?0xe59863:0xd58e55,enamel);
       f.pole(cloth(0,t),cloth(1,t),.0082*scale,gold,alloy,4)
     }
     if(hang){
        const q=p(a,h+.071,0);
        f.pole(q,roof(Math.round(-Math.atan2(q[0],q[2])*N/TAU),.301,-.306),.013,bronze,alloy,5)
     }
   }
 }
 solid(m,0,.398,-5.916,9.69,.736,.989,0x354a42,cliff);
 f.panel(0,.793,-5.919,9.728,.073,1.002,gold,alloy);
 for(let j=0;j<6;j++){
    const x=-3.922+1.56*j,a=.416*sin(j*2.286);
    boat(x,.841,-5.898,.68+.077*sin(j),a,j);
    f.panel(x,2.429,-5.939,1.443,.047,.871,bronze,alloy);
    f.panel(x,2.391,-5.931,1.352,.027,.742,warm,lit);
    f.panel(x,1.606,-6.411,1.513,1.62,.021,ice,glass);
    B(x,-5.949,1.526,.956,.759,2.467)
 }
 for(let i=0;i<7;i++)f.panel(-4.693+1.56*i,1.589,-6.416,.034,1.61,.043,bronze,alloy);
 label('珠 江 六 帆','风从海上来   /   03',0,2.899,-5.441,3.14,.576,PI);
 // A continuous hammered-brass relief on the dry side of the falls.
 // The lower gallery sees a river delta; the ramp reveals the whole estuary.
 for(let i=0;i<22;i++){
   const draw=(j,y)=>{
     const t=j/54,x=9.721*t-4.861;
     return [x,5.881+i*.113+.496*sin(t*9+i*.24)+.44*cos(t*5+i*.31)+.227*sin(18*t+.29*i)+y,-5.475-.025*cos(i*.26+2*t)]
   };
   for(let j=0;j<54;j++){
      f.face(draw(j,0),draw(j+1,0),draw(j+1,.048),draw(j,.048),i%7?gold:warm,i%7?alloy:lit)
   }
 }
 f.disc(0,11.617,-4.779,.24,.092,sea,alloy,24);
 for(let side of [-1,1]){
    const x=4.809*side;
    f.panel(x,7.089,-5.512,.057,7.922,.083,bronze,alloy);
    for(let i=1;i<=9;i++){
       const t=i/10;
       f.panel(x-.092*side,3.208+t*7.922,-5.526,.18,.029,.045,ice,lit)
    }
 }
 // Suspended fleet between the skylight and the falling water.
 for(let j=0;j<9;j++){
   const x=-6.4+j*1.63,y=6.5+1.717*sin(j*.61+.13),z=2.79+.94*cos(j*.743);
   boat(x,y,z,1.173+.266*hash(6,j),j*.383-.947,j,true)
 }
 function flotilla(){
    let i=0;
    const go=d=>{i=(i+d+6)%6;q.pan=q.tilt=0};
    const q={kind:'jadeSail10',title:'珠江六帆 · 广彩与江船',
      buttons:[['KeyA','上一件',()=>go(-1)],['KeyD','下一件',()=>go(1)],['KeyE','留影',()=>Trips.snapshot('珠江六帆 · '+(i+1)),'main'],endButton()],
      tick(){Trips.status(['朝发','入埠','候潮','雨渡','顺流','夜航'][i]+'　'+(i+1)+' / 6','拖动查看船身，A 和 D 选择下一件。')},
      lens(){const x=-3.922+1.56*i;aim(this,[x,1.513,-8.207],[x,1.427,-5.936],43)}
    };Trips.begin(q)
 }
 const behind=[...start,[-6.113,Y,4.737],[-6.268,Y,2.051],[-7.006,Y,.161],[-7.664,Y,-5.917],[-7.01,Y,-8.658],[-1,Y,-8.964]];
 trip([-.346,Y,-8.713],1.77,'珠江六帆 · 细看瓷船',flotilla,[...behind,[-.346,Y,-8.713]]);
 // The shopfront owns every sale item and tag. Escutcheons and a ribbed
 // bronze edge remain below the countertop, never in front of an item.
 const desk=[10.5,Y,7.96];
 const goods=['postcard','shell','lamp','tea','flowers'].map((key,j)=>({key,x:(j-2)*.992,y:1.018,z:.038,scale:1.05,turn:0}));
 const openCounter=ctx.counter('水镜文创',...desk,0,goods);
 solid(m,desk[0],.493,desk[2],5.441,.918,1.134,dark,cliff);
 solid(m,desk[0],.995,desk[2],5.631,.114,1.322,ivory,stone);
 for(let i=0;i<49;i++){
    const x=desk[0]-2.64+i*.11;
    f.panel(x,.53,desk[2]+.586,.067,.723,.039,i%3?0xab7750:0xbd925e,wood)
 }
 f.panel(desk[0],.909,desk[2]+.623,5.519,.022,.039,warm,lit);
 f.panel(desk[0],.139,desk[2]+.612,5.472,.048,.051,gold,alloy);
 label('水 镜 文 创','MIRROR   /   OBJECTS',desk[0],.539,desk[2]+.618,1.89,.446);
 for(let side of [-1,1]){
   const x=desk[0]+side*2.433;
   const pick=x<10?86:82;
   f.pole([x,3.33,desk[2]],ramp(pick,mid,-.27),.017,gold,alloy,5);
   f.disc(x,3.347,desk[2],.201,.179,ink,enamel,16);
   f.disc(x,3.25,desk[2],.157,.033,warm,lit,16)
 }
 f.panel(desk[0],3.387,desk[2],5.141,.117,.153,bronze,alloy);
 f.panel(desk[0],3.302,desk[2],4.437,.071,.062,warm,lit);
 trip([desk[0],Y,9.527],1.983,'水镜文创 · 挑选纪念品',openCounter,[street,foyer,[2.86,Y,9.611],[6.343,Y,9.566],[desk[0],Y,9.527]]);
 // Low, planted benches make two separate reading bays. Brass tie rods
 // and a horizontal porcelain datum bring the garden light to the eye.
 for(const side of [-1,1]){
    const x=8.694*side,z=side>0?3.046:2.272;
    const a=side*.447,c=cos(a),s=sin(a);
    const p=(u,h,v)=>[x+u*c+v*s,h,z+v*c-u*s];
    const seat=(u,h,v,w,H,d,col,mat)=>f.panel(...p(u,h,v),w,H,d,col,mat,0,rot(a));
    for(let u of [-1.256,1.256]){
       seat(u,.257,0,.136,.448,.471,ink,alloy);
       seat(u,.649,-.276,.069,.927,.121,gold,alloy)
    }
    for(let j=0;j<6;j++)seat(0,.519,.121*j-.301,2.934,.095,.113,j%2?0x8e593a:0xb87544,wood);
    for(let j=0;j<3;j++)seat(0,.795+j*.126,-.29,2.937,.117,.089,0xa96e42,wood);
    B(x,z,2.942,.722,Y,1.128,a);
    for(let u of [-1.824,1.824]){
       const q=p(u,.308,0);f.disc(...q,.319,.568,sea,enamel,16);
       f.disc(...shift(q,.604),.337,.04,gold,alloy,16);
       B(q[0],q[2],.586,.581,Y,.663);
       reed(...shift(q,.609),.931,9)
    }
 }
 // A pair of low flights of stone blades flank the approach. The ribs
 // cast a sequence of different gaps, framing the silhouette of the sail.
 for(let d of [-1,1]){
    for(let j=0;j<16;j++){
       const t=j/15,x=(7.6+10.17*t)*d,z=18.1-3.54*t*t;
       const h=.741+2.35*sin(PI*t)**2+.32*cos(3.13*t);
       const ang=d*(.29+.42*t);
       solid(m,x,.052+h/2,z,.214,h,1.323,0xcfbe94,stone,ang);
       f.panel(x,h+.076,z,.218,.041,1.324,gold,alloy,0,rot(ang));
       f.panel(x,h+.105,z,.124,.029,1.186,warm,lit,0,rot(ang));
       if(j%3===0)reed(x,.13,z+.89,1.014,8);
       if(j%2===0)far.panel(x,h*.5,z,.407,h,1.353,pearl,plain,0,rot(ang))
    }
 }
 // The route sign sits just inside the balustrade at the first turn.
 m.panel(-5.614,1.456,10.157,.192,2.912,.263,ink,enamel);
 B(-5.614,10.157,.201,.279,Y,2.951);
 m.panel(-5.614,2.387,10.189,2.83,.571,.132,bronze,alloy);
 B(-5.614,10.189,2.83,.132,2.102,2.672);
 label('←   望星露台','沿左侧坡廊上行',-5.614,2.388,10.26,2.77,.531);
 m.panel(0,.236,.403,2.17,.308,.067,ink,alloy);
 label('水 庭   /   迴 廊','珠江六帆   ·   绕到瀑布背面',0,.236,.443,2.15,.279);
 // A crescent is split at its base to make a walk-through moon gate.
 // From the camera mark it masks neighbouring roofs, not the lake.
 const eyeX=7.12,eyeZ=16.117;
 const portal=(t,r,v=0)=>[eyeX+r*cos(t),H+2.136+r*sin(t),eyeZ+v];
 for(let i=0;i<72;i++){
    const t=-.764+i*(PI+1.528)/72,u=-.764+(i+1)*(PI+1.528)/72;
    const shell=a=>2.813+.166*cos(a-.53);
    for(let side of [-1,1]){
       const v=side*.212;
       m.face(portal(t,2.443,v),portal(t,shell(t),v),portal(u,shell(u),v),portal(u,2.443,v),side>0?ivory:gold,alloy);
       f.pole(portal(t,2.473,v+.004*side),portal(u,2.473,v+.004*side),.026,warm,lit,6);
       if(i%2===0)f.pole(portal(t,2.584,v+.006*side),portal(t,shell(t)-.043,v+.006*side),.012,bronze,alloy,4)
    }
    m.face(portal(t,shell(t),-.212),portal(u,shell(u),-.212),portal(u,shell(u),.212),portal(t,shell(t),.212),sea,enamel);
    m.face(portal(t,2.443,.212),portal(u,2.443,.212),portal(u,2.443,-.212),portal(t,2.443,-.212),bronze,alloy);
    const a=portal(t,(2.443+shell(t))*.5),b=portal(u,(2.443+shell(u))*.5),thick=(shell(t)-2.443)*.5;
    B((a[0]+b[0])/2,eyeZ,abs(b[0]-a[0])+2*thick*abs(cos(t)),.456,min(a[1],b[1])-thick*abs(sin(t)),max(a[1],b[1])+thick*abs(sin(t)));
    if(i%3===0)far.pole(portal(t,2.683),portal(t+3*(u-t),2.683),.182,gold,plain,5)
 }
 for(let side of [-1,1]){
    solid(m,eyeX+side*1.953,H+.229,eyeZ,.761,.456,.804,sea,enamel);
    f.panel(eyeX+side*1.953,H+.47,eyeZ,.768,.026,.819,gold,alloy)
 }
 const photoPos=[eyeX,H,14.42];
 for(let j=0;j<36;j++){
   const a=TAU*j/36,b=a+TAU/36;
   f.face(...[circle(eyeX,H+.014,14.42,.643,a),circle(eyeX,H+.014,14.42,.611,a),circle(eyeX,H+.014,14.42,.611,b),circle(eyeX,H+.014,14.42,.643,b)],gold,alloy)
 }
 const lakeViews=[
  [[7.12,H+1.871,12.674],[68,6,416],63,'月门映湖'],
  [[9.815,H+1.847,17.418],[966,-17,372],44,'月轮岛'],
  [[-5.389,H+1.923,17.389],[-132,-24,446],51,'流晶水街']
 ];
 function photoTrip(){
   let i=0,zoom=false;
   const q={kind:'jadeRoof10',title:'望星露台 · 月门',
     buttons:[['KeyC','换取景位',()=>{i=(i+1)%lakeViews.length;q.pan=q.tilt=0}],
       ['Space',()=>zoom?'广角':'拉近',()=>{zoom=!zoom}],['KeyE','拍照',()=>Trips.snapshot('望星湖 · '+lakeViews[i][3]),'main'],['KeyQ','回到露台',()=>Trips.leave()]],
     lens(){const [a,b,v]=lakeViews[i];aim(this,a,b,v*(zoom?.546:1))},
     tick(){Trips.status(lakeViews[i][3],'拖动环顾，按 C 换景。')}
   };Trips.begin(q)
 }
 const roofWalk=[...access,[1.92,H,14.42],photoPos];
 trip(photoPos,1.631,'望星露台 · 拍摄湖景',photoTrip,roofWalk);
 // The planted islands are inside the actual coping. Prune the native
 // tree template at soil level; do not edit the template used by the island.
 const native=Canopy10.bodies[0],bole=native.timber.clone();
 const rootVertices=bole.attributes.position;
 for(let i=0;i<rootVertices.count;i++)rootVertices.setY(i,max(-.029,rootVertices.getY(i)));
 const grove=new T.InstancedMesh(native.mid,Canopy10.leaf,2);
 grove.name='珠池 · 双榕';grove.castShadow=grove.receiveShadow=true;
 for(let i=0;i<2;i++){
   const side=i?1:-1,x=side*5.104,z=-1.889,h=i?5.42:4.914,a=side*.797;
   const top=.782,w=h*.809;
   grove.setMatrixAt(i,new T.Matrix4().makeRotationY(a).scale(new V(w,h,w)).setPosition(x,top,z));
   grove.setColorAt(i,tint(0xa1b56b,.87));
   m.primitive(bole,x,top,z,w,h,w,0x72523b,wood,rot(a));
   B(x,z,.353,.35,.332,h*.54);
   f.disc(x,.464,z,.917,.618,dark,cliff,24);
   f.disc(x,.761,z,.964,.055,bronze,alloy,24);
   B(x,z,1.648,1.648,0,.79);
   for(let j=0;j<9;j++){
      const p=circle(x,.736,z,.672,TAU*j/9);
      f.primitive(pebble,...p,.35,.219,.246,0x697949,cliff,[.16,j,.17]);
      if(j%3===0)reed(...p,.471,4)
   }
 }
 grove.computeBoundingSphere();group.add(grove);
 // Original silk landscapes, printed with the captions on a single atlas.
 // One mesh for the entire close-range signage and the three originals.
 function hangingScroll(p,w,h,index){
    p.save();p.scale(w/680,h/1024);
    const rnd=(j,t)=>hash(j+index*307,t+19);
    const fill=(points,color)=>{
      p.beginPath();p.moveTo(...points[0]);for(let j=1;j<points.length;j++)p.lineTo(...points[j]);p.closePath();p.fillStyle=color;p.fill()
    };
    const line=(points,width,color)=>{
      p.strokeStyle=color;p.lineWidth=width;p.beginPath();p.moveTo(...points[0]);
      for(const q of points.slice(1))p.lineTo(...q);p.stroke()
    };
    const pin=(x,y,r,col)=>{p.fillStyle=col;p.beginPath();p.arc(x,y,r,0,TAU);p.fill()};
    const sky=p.createLinearGradient(0,0,0,1024);
    const colors=[['#d1dfd5','#f4e6c6','#395c63'],['#eddfb6','#ffefd9','#317467'],['#d89e75','#ffd799','#27435d']][index];
    sky.addColorStop(0,colors[0]);sky.addColorStop(.57,colors[1]);sky.addColorStop(1,colors[2]);
    p.fillStyle=sky;p.fillRect(0,0,680,1024);
    const sunX=[389,230,451][index];
    pin(sunX,238,78,index===1?'#ef9c4e':'#c65d44');
    for(let i=0;i<110;i++){
       const y=74+432*rnd(i,7),x=730*rnd(i,8),l=180*rnd(i,9);
       line([[x,y],[x+l,y]],1.8+rnd(i,10)*5,'rgba(255,249,217,.25)')
    }
    for(let layer=0;layer<6;layer++){
       const hill=[];
       for(let i=-2;i<=98;i++){
          const x=i*7,t=x/680;
          const y=553-193*abs(cos(4*t+layer*.58+index))*cos(t*6.1+layer*2.76)**2-74*abs(sin(t*17+layer))+.49*layer*32+8*rnd(i,layer);
          hill.push([x,y])
       }
       p.globalAlpha=.21+.112*layer;
       fill([...hill,[688,647],[-8,647]],['#889c99','#678c87','#7e927d','#457375','#39585b','#283f46'][layer]);
       line(hill,1.54,'#ebba7e');
    }
    p.globalAlpha=1;
    for(let i=0;i<425;i++){
       const y=648+377*rnd(i,14),x=680*rnd(i,13);
       line([[x,y],[x+3+34*rnd(i,47),y]],1+3*rnd(i,33),abs(x-sunX)<rnd(i,3)*(y-527)*.24?'#ffd591a6':'#faf4dbc1')
    }
    if(index!==2){
       for(let i=0;i<8;i++){
          const x=-26+96*i,y=519+56*rnd(i,61);
          p.fillStyle=i%3?'#e8d7ae':'#b5b594';p.fillRect(x,y,97,655-y);
          fill([[x-12,y-8],[x+41,y-41],[x+104,y-8],[x+96,y+6],[x,y+6]],'#283e41');
          for(let n=0;n<3;n++){p.fillStyle='#37535a';p.fillRect(x+12+26*n,y+15,17,31);
             p.fillStyle=n===i%3?'#f9ce86':'#485651';p.fillRect(x+13+26*n,614,18,41)}
       }
    }
    if(!index){
      for(let i=0;i<7;i++){
        const t=i/7,x=237*t,y=338+199*t*t;
        fill([[x,y],[x+85-39*t,y+21],[x+82-40*t,857-190*t],[x,867-190*t]],i%2?'#a47d57':'#bba47e');
        const r=21-11*t,k=x+r+6;
        pin(k,y+189,r,'#273f41');p.fillStyle='#273f41';p.fillRect(k-r,y+189,r*2,864-190*t-y-190);
        fill([[x-20,y],[x+56,y-36],[x+96,y+14],[x+57,y+26],[x-14,y+8]],'#273f41');
        for(let j=0;j<3;j++){p.fillStyle='#28505a';p.fillRect(x+6+j*(21-10*t),y+52,r*.63,56)}
        pin(k,y+117,r*.78,'#c15d3b')
      }
      for(let j=0;j<427;j++){let x=680*rnd(j,199),y=1024*rnd(j,200);line([[x,y],[x-8,y+32]],1.2,'rgba(250,245,227,.41)')}
    }
    if(index===1){
       const arc=[];
       for(let j=0;j<=40;j++)arc.push([78+13.37*j,728-122*sin(j*PI/40)]);
       line(arc,28,'#343e38');line(arc,12,'#dec496');
       for(let j=0;j<=40;j+=2){let [x,y]=arc[j];line([[x,y],[x,y-32]],4,'#343e38')}
       line(arc.map(([x,y])=>[x,y-28]),5,'#343e38');
       fill([[564,0],[631,0],[601,304],[668,654],[564,720],[537,354],[388,188]],'#213f3a');
       for(let i=0;i<630;i++){
          const x=680*rnd(i,18),y=333*rnd(i,2)-76+.18*x;
          pin(x,y,5+23*rnd(i,9),['#1c4139','#476951','#35615a','#918644'][i%4])
       }
    }
    for(let i=0;i<(index===2?7:2);i++){
      const x=195+353*rnd(i,74),y=704+225*rnd(i,29),w=(y-527)*.292;
      fill([[x-w,y],[x+w,y],[x+.71*w,y+.133*w],[x-.68*w,y+.156*w]],'#192f38');
      line([[x,y],[x,y-1.88*w]],2.8,'#182a27');
      fill([[x-1,y-.09*w],[x-1,y-1.82*w],[x-.39*w,y-1.361*w],[x-.56*w,y-.21*w]],i%2?'#df693f':'#f0dcb8');
      fill([[x+4,y-.14*w],[x+4,y-1.26*w],[x+.528*w,y-.286*w]],'#f3d7a9')
    }
    for(let i=0;i<5;i++){
      const x=362+46*i,y=308-21*sin(i*1.2);
      line([[x-17,y-4],[x-3,y],[x,y+5],[x+6,y],[x+21,y-8]],3.6,'#293f43')
    }
    for(let i=0;i<5000;i++){
       p.fillStyle=i%2?'#fcf7e526':'#493c2330';p.fillRect(680*rnd(i,11),1024*rnd(i,12),1.85,2.94)
    }
    p.fillStyle='#bf3d2b';p.fillRect(602,921,46,59);p.fillStyle='#f6d9ad';p.font='bold 32px serif';p.fillText('水',608,962);
    p.restore()
 }
 function atlas(){
    const w=2048,h=2048,points=[],uv=[],ix=[];
    const tex=R8.canvasTexture(w,h,p=>{
       function patch(q,x0,y0,width,height,paint){
          p.save();p.beginPath();p.rect(x0,y0,width,height);p.clip();p.translate(x0,y0);
          paint(width,height);p.restore();
          const angle=q.ang||0,j=points.length/3;
          for(const [u,v] of [[0,1],[1,1],[1,0],[0,0]]){
             const a=(u-.5)*q.w;
             points.push(q.x+a*cos(angle),q.y+(.5-v)*q.h,q.z-a*sin(angle));
             uv.push((x0+1+u*(width-2))/w,1-(y0+1+v*(height-2))/h)
          }
          ix.push(j,j+1,j+2,j,j+2,j+3)
       }
       for(const art of artwork)patch(art,4+art.j*682,4,676,1016,(w,h)=>hangingScroll(p,w,h,art.j));
       for(let [i,q] of labels.entries()){
          patch(q,4+1024*(i%2),1028+Math.floor(i/2)*201,1015,193,(w,h)=>{
             p.fillStyle='#123a3c';p.fillRect(0,0,w,h);p.lineWidth=2.3;p.strokeStyle='#d3af72';p.strokeRect(8,8,w-16,h-16);
             p.textAlign='center';p.textBaseline='middle';p.fillStyle='#ffe6b5';
             p.font='600 91px "Songti SC",serif';p.fillText(q.text,w/2,73,w-54);
             p.font='500 32px "Songti SC","PingFang SC",serif';p.fillStyle='#ead6b3';p.fillText(q.sub,w/2,147,w-49)
          })
       }
    },'绢上三景 · 展签');
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    R8.draw(group,g,new T.MeshBasicMaterial({map:tex}),'水镜 · 绢本与展签',false)
 }
 atlas();
 const views={street:[[-14.6,6.68,43.4],[0,10.96,1],51],threshold:[[0,1.67,14.57],[0,5.53,-3.39],63],
    curtain:[[4.31,1.67,3.26],[-.961,4.34,-3.42],72],atrium:[[-8.1,1.67,5.032],[1.87,4.11,-3.55],66],
    silk:[[-10.84,1.84,.91],[-10.81,1.75,-2.135],54],light:[[11.85,2.15,2.116],[11.85,2.39,-4.334],53],
    objects:[[10.583,1.654,11.276],[10.443,1.127,7.95],55],fleet:[[-.41,1.71,-9.184],[0,1.67,-5.879],63],
    arc:[ramp(47,mid,1.658),[.02,8.76,-5.44],67],gate:[[3.94,H+1.816,11.61],[7.27,H+2.31,16.41],59],
    lake:lakeViews[0].slice(0,3),aerial:[[37,36.57,43.49],[0,9,0],56]};
 const info={id:ctx.id,title,desc,actions,roofWalk,path,views,goods,desk,
   routes:{axis:start,loop:[...behind,[5.55,Y,-8.66],[7.425,Y,-6.79],[7.37,Y,.22],[6.23,Y,2.521],hall,...start.slice().reverse()]},
   deck:H,upper:[...lakeViews],controls:{steps,get solved(){return success}},ramp};
 (JadeP10.plans||(JadeP10.plans=new Map())).set(ctx.id,info);
 return info
}
