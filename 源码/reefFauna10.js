// 澜心海洋馆 • 动物、洄游路线与随行镜头。坐标原点、可见性及帧循环归场馆所有。
function ReefFauna10(ctx,lensCode=''){
 const viewThrough=lensCode||`
   vec3 aquariumImage(vec3 p,vec3 e){return p;}
   float wetSpan(vec3 e,vec3 p){return length(p-e);}`;
 const {group,at}=ctx,{PI,sin,cos,abs,min,max,hypot,sqrt,pow,atan2}=Math,tau=2*PI;
 const clamp=(x,a,b)=>max(a,min(b,x)),unit=x=>clamp(x,0,1),mix=(a,b,q)=>a+(b-a)*q;
 const ease=x=>(x=unit(x),x*x*(3-2*x));
 // All swimmers face local +X. A single indexed skin carries the body,
 // eyes, mouths and fin membranes. UVs stay attached to the resting animal.
 const BODY=0,CARAPACE=1,PLASTRON=2,FLIPPER=3,RUDDER=4,SKIN=5,EYE=6,
       DORSAL=7,CAUDAL=8,PECTORAL=9,WING=10,MARK=11,WHIP=12,FRINGE=13;
 const TORTOISE=0,SHARK=1,RAY=2,BUTTERFLY=3,TANG=4,SCAD=5;
 const names=['绿海龟','黑鳍礁鲨','白点鹰鳐','丝蝴蝶鱼','粉蓝刺尾鱼','黄尾鲹'];
 const halves=[-1,1],coal=0x101c24,ivory=0xffefcc;
 function geometry(type){
  const positions=[],bind=[],colors=[],index=[];
  function skin(n,k,kind,tint,point,flip=false,wrap=true){
   const start=positions.length/3,stride=wrap?k:k+1;
   for(let i=0;i<=n;i++)for(let j=0;j<stride;j++){
    const u=i/n,v=j/k,p=point(u,v),c=typeof tint==='function'?tint(u,v):tint;
    positions.push(p[0],p[1],p[2]);
    bind.push(kind,u,v,p[3]??0);
    colors.push(c>>16&255,c>>8&255,c&255);
    if(i===0||(!wrap&&j===k))continue;
    const a=start+(i-1)*stride+j,b=start+(i-1)*stride+(j+1)%stride;
    if(flip)index.push(a,b,a+stride,b,b+stride,a+stride);
    else index.push(a,a+stride,b,b,a+stride,b+stride)
   }
  }
  // Cubic interpolation of measured cross-sections. Distances, cross-section
  // radii and camber are independent so the foil never collapses into a plane.
  function section(rows,u){
   const s=unit(u)*(rows.length-1),i=min(Math.floor(s),rows.length-2),t=s-i;
   const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)];
   return b.map((y,j)=>{
    const l=y-a[j],m=c[j]-y,r=d[j]-c[j];
    const p=l*m<=0?0:2*l*m/(l+m),q=m*r<=0?0:2*m*r/(m+r);
    return y+t*(p+t*(3*m-2*p-q+t*(p+q-2*m)))
   })
  }
  function body(rows,n,k,part,c){
   skin(n,k,part,c,(u,v)=>{
    const [x,h,ry,rz]=section(rows,u),a=v*tau;
    return [x,h+ry*cos(a),rz*sin(a)]
   })
  }
  // Spanwise sections: [span, leading edge, trailing edge, offset, half-thickness].
  function foil(rows,side,n,k,part,c,vertical=false){
   skin(n,k,part,c,(u,v)=>{
    const [s,front,back,h,r]=section(rows,u),a=tau*v,t=.5+.5*cos(a);
    const x=mix(back,front,t),off=h+r*sin(a)*(.67+.56*t);
    return vertical?[x,side*s,off,u]:[x,off,side*s,u]
   },vertical?side<0:side>0)
  }
  function line(path,width,c,part=MARK,n=7,k=5){
   const rows=path.map(p=>[p[0],p[1],p[2],p[3]??1]);
   const ref=abs(path[0][2]-path.at(-1)[2])>abs(path[0][0]-path.at(-1)[0])?[1,0,0]:[0,0,1];
   let A,B,C;
   skin(n,k,part,c,(t,v)=>{
    if(!v){
     const p=section(rows,t-.001),q=section(rows,t+.001);
     const axis=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
     A=new T.Vector3(...ref).cross(axis).normalize();B=new T.Vector3().crossVectors(axis,A);
     C=section(rows,t)
    }
    let r=C[3]*width,a=cos(v*tau)*r,b=sin(v*tau)*r;
    return [C[0]+a*A.x+b*B.x,C[1]+a*A.y+b*B.y,C[2]+a*A.z+b*B.z]
   },true)
  }
  // Spherical cap tilted toward the snout. Its first surface coordinate
  // is radial and follows the moving head of the three large species.
  function eye(x,y,z,r,forward,up){
   for(const side of halves){
    const N=new T.Vector3(forward,up,side).normalize();
    const U=new T.Vector3(0,1,0).cross(N).normalize(),V=new T.Vector3().crossVectors(N,U);
    skin(6,16,EYE,0xffffff,(t,v)=>{
     const u=t*1.85,k=r*sin(u),a=k*cos(v*tau),b=k*sin(v*tau),d=.59*r*cos(u);
     return [x+a*U.x+b*V.x+d*N.x,y+a*U.y+b*V.y+d*N.y,
             side*z+a*U.z+b*V.z+d*N.z,side]
    })
   }
  }
  function dot(x,y,z,r,c){
   skin(4,8,MARK,c,(u,v)=>[x+r*cos(u*PI),y+r*sin(u*PI)*cos(v*tau),z+r*sin(u*PI)*sin(v*tau)])
  }
  if(type===TORTOISE){
   // Broad oval green turtle, subtly keeled upper shell, flat pale plastron.
   const shell=(a,r)=>{
    const s=sin(a),c=cos(a);
    return [-.049+.691*r*c,.01+.014*c-.028*r*r*(1-c)*.5,.506*r*s*(1+.108*c)]
   };
   skin(14,44,CARAPACE,0xb29349,(u,v)=>{
     const a=tau*v,q=u*PI*.49,r=sin(q),p=shell(a,r);
     p[1]+=.292*pow(max(0,cos(q)),1.22)+.019*pow(1-abs(sin(a)),6)*r*(1-r);
     return p
   },true);
   skin(7,44,PLASTRON,0xf1dba0,(u,v)=>{
     const a=tau*v,q=u*PI*.486,r=sin(q),p=shell(a,r);
     p[1]-=.149*pow(cos(q),.61);return p
   });
   skin(4,44,FRINGE,0xc7964d,(u,v)=>{
    const a=v*tau,p=shell(a,.992+.015*sin(u*PI));
    p[1]+=.024-.069*u;return p
   });
   // Neck, brow, downturned keratin beak and lower jaw.
   body([[.968,.067,.004,.024],[.949,.087,.062,.079],[.889,.104,.119,.131],
         [.816,.105,.143,.151],[.749,.087,.128,.143],[.692,.056,.106,.121],
         [.615,.039,.108,.137],[.512,.015,.143,.159],[.426,0,.112,.13]],23,24,SKIN,0xa08b5e);
   body([[.976,.071,.004,.027],[.952,.056,.037,.077],[.911,.039,.051,.103],
         [.86,.016,.049,.112],[.798,.009,.038,.081]],9,18,PLASTRON,0xe1bf83);
   eye(.882,.143,.111,.038,.49,.24);
   for(const s of halves){
    line([[.97,.061,.019*s,.17],[.943,.067,.082*s],[.897,.05,.12*s],[.855,.019,.124*s,.2]],.0053,0x4c3121);
    dot(.944,.14,.042*s,.0082,0x352917);
    // Long asymmetric foreflippers and short steering hindflippers.
    foil([[.24,.49,.198,-.014,.063],[.358,.515,.176,-.032,.075],
          [.502,.509,.123,-.048,.062],[.658,.464,.057,-.063,.047],
          [.84,.357,-.006,-.074,.033],[1.028,.197,-.066,-.105,.023],
          [1.196,.019,-.119,-.15,.015],[1.267,-.082,-.105,-.166,.004]],s,20,14,FLIPPER,0x99774a);
    foil([[.203,-.32,-.564,-.047,.045],[.354,-.345,-.7,-.057,.046],
      [.456,-.418,-.756,-.061,.031],[.541,-.524,-.717,-.078,.023],
      [.59,-.61,-.637,-.071,.005]],s,11,12,RUDDER,0xa79461)
   }
   body([[-.55,-.059,.061,.083],[-.706,-.056,.038,.05],[-.817,-.083,.002,.004]],6,9,SKIN,0x907b50)
  }else if(type===SHARK){
   // Narrow head, spindle abdomen and compressed caudal peduncle.
   const sharkBody=[
    [1.047,.019,.004,.013],[1.022,.024,.04,.072],[.969,.027,.067,.117],
    [.894,.026,.095,.144],[.792,.03,.126,.159],[.679,.03,.149,.166],
    [.545,.026,.169,.176],[.409,.022,.187,.184],[.224,.019,.205,.19],
    [.011,.023,.209,.184],[-.212,.028,.179,.151],[-.423,.024,.149,.119],
    [-.594,.013,.11,.079],[-.754,.005,.075,.052],[-.858,.008,.058,.033],
    [-.928,.053,.059,.028],[-.974,.128,.041,.018],[-1.018,.199,.007,.004]];
   body(sharkBody,52,32,BODY,0x8798a4);
   foil([[.155,.449,.061,0,.059],[.204,.382,.036,0,.046],[.299,.328,.119,0,.035],
     [.398,.239,.129,0,.022],[.465,.151,.096,0,.012],[.486,.107,.099,0,.003]],1,13,12,DORSAL,0x738693,true);
   foil([[.076,-.48,-.67,0,.028],[.126,-.539,-.649,0,.023],[.178,-.611,-.642,0,.004]],1,7,8,DORSAL,0x8395a3,true);
   foil([[.057,-.511,-.705,0,.028],[.111,-.585,-.719,0,.021],[.143,-.663,-.711,0,.006]],-1,6,8,DORSAL,0xbbcad1,true);
   // Heterocercal upper lobe, terminal notch, and shorter ventral lobe.
   foil([[-.024,-.84,-1.036,0,.031],[.104,-.926,-1.051,0,.033],[.235,-1.008,-1.155,0,.025],
         [.33,-1.086,-1.204,0,.017],[.375,-1.125,-1.191,0,.014],[.437,-1.191,-1.257,0,.012],
         [.49,-1.251,-1.265,0,.003]],1,14,12,CAUDAL,0x8e9ba2,true);
   foil([[-.011,-.83,-1.034,0,.029],[.088,-.91,-1.024,0,.027],[.19,-1.032,-1.107,0,.019],
         [.277,-1.128,-1.171,0,.012],[.323,-1.186,-1.198,0,.003]],-1,12,10,CAUDAL,0x9eabb3,true);
   eye(.886,.071,.137,.026,.226,.05);
   for(const s of halves){
    foil([[.098,.569,.287,-.055,.035],[.201,.508,.188,-.071,.041],
       [.351,.386,.11,-.101,.031],[.514,.236,.061,-.162,.019],[.625,.119,.053,-.186,.01],
       [.664,.057,.048,-.192,.002]],s,13,12,PECTORAL,0x8799a1);
    foil([[.039,-.167,-.416,-.094,.026],[.133,-.249,-.457,-.116,.022],
        [.21,-.376,-.456,-.138,.005]],s,7,9,PECTORAL,0xaebbbd);
    // Five inset, swept gill slits ahead of each pectoral root.
    for(let j=0;j<5;j++){
     const rows=[];
     for(let i=0;i<5;i++){
      const t=i/4,f=5.02+.276*j+.082*sin(t*PI)-.028*t;
      const [x,cy,ry,rz]=section(sharkBody,f/(sharkBody.length-1));
      const y=cy+ry*(.327-t*(.967-.044*j));
      rows.push([x,y,s*(rz*sqrt(1-((y-cy)/ry)**2)+.001),.216+.84*sin(t*PI)])
     }
     line(rows,.0059,0x394652,MARK,8,5)
    }
    dot(.989,.008,.098*s,.008,0x263744);
    line([[.966,-.035,.03*s,.31],[.921,-.048,.074*s],[.868,-.053,.105*s],[.823,-.043,.123*s,.17]],.0061,0x392e32)
   }
  }else if(type===RAY){
   // Asymmetric chord, thick leading edge, rolled wingtips and raised
   // central head lobes. Wings are one continuous, closed cambered disc.
   const stations=[
    [0,.739,-.611,.004,.173],[.109,.721,-.604,.014,.171],[.195,.661,-.571,.034,.138],
    [.269,.543,-.537,.024,.093],[.362,.495,-.498,.023,.073],
    [.551,.374,-.437,.019,.057],[.81,.204,-.392,.014,.044],
    [1.019,.021,-.346,.006,.033],[1.187,-.125,-.319,-.001,.022],
    [1.36,-.29,-.364,-.027,.012],[1.405,-.361,-.384,-.055,.003]];
   skin(60,40,WING,0x354e63,(u,v)=>{
    const [span,head,tail,h,depth]=section(stations,abs(2*u-1)),a=tau*v,t=.5+.5*cos(a);
    return [mix(tail,head,t),h+depth*sin(a)*(.66+.69*t)+.048*(1-abs(2*u-1))*sin(t*PI)-.067*t*t,
      span*Math.sign(u-.5),span/1.405]
   },true);
   body([[.846,-.047,.003,.033],[.82,-.037,.042,.085],[.761,-.013,.079,.133],
    [.687,.037,.105,.168],[.61,.064,.128,.204],[.527,.066,.114,.21],[.364,.046,.091,.167]],16,24,BODY,0x435e6f);
   function gill(x,z){
    let lo=0,hi=1;
    for(let j=0;j<17;j++){
     const m=.5*(lo+hi);
     if(section(stations,m)[0]<abs(z))lo=m;else hi=m
    }
    const [u,head,tail,h,r]=section(stations,hi),t=unit((x-tail)/(head-tail));
    return [x,h-r*sqrt(max(0,1-(2*t-1)**2))*(.66+.69*t)+.048*(1-hi)*sin(t*PI)-.067*t*t-.002,z]
   }
   eye(.617,.135,.163,.036,.21,.63);
   for(const s of halves){
    line([[.598,.141,s*.187,.4],[.559,.135,s*.188],[.495,.116,s*.193,.42]],.014,coal);
    line([[.806,-.075,s*.018,.15],[.764,-.088,s*.052],[.706,-.087,s*.117,.12]],.007,coal);
    for(let i=0;i<5;i++){
     const x=.354-i*.082;
     line([[...gill(x+.016,.072*s),.26],gill(x,.134*s),[...gill(x-.023,.184*s),.22]],.006,0x4b6471)
    }
    foil([[.087,-.309,-.638,-.016,.038],[.176,-.449,-.67,-.013,.025],[.249,-.543,-.578,.01,.006]],s,6,8,FRINGE,0x4a5969)
   }
   foil([[.01,-.343,-.636,0,.025],[.114,-.452,-.56,0,.02],[.185,-.532,-.555,0,.003]],1,8,9,DORSAL,0x394957,true);
   body([[-.313,.036,.021,.024],[-.468,.024,.061,.063],[-.604,-.002,.044,.041],[-.77,-.024,.026,.023],
     [-1.216,-.044,.014,.014],[-1.794,-.104,.008,.009],[-2.204,-.143,.002,.003]],32,8,WHIP,0x223745)
  }else{
   // Scale models are shared by each shoal. Three independent transverse
   // profiles retain a pinched snout, peduncle and a jaw below the eye.
   const long=type===SCAD,flag=type===BUTTERFLY;
   const width=long?.086:flag?.098:.119,ht=long?.133:flag?.309:.281;
   const rows=[[.53,long?-.006:-.021,.006,.007],[.488,long?-.003:-.014,long?.028:.043,.038],[.421,long?.003:.015,.43*ht,.642*width],
      [.314,long?.009:.025,.731*ht,.857*width],[.108,.022,ht,width],[-.087,.021,.966*ht,.963*width],
      [-.255,.019,.707*ht,.721*width],[-.395,.01,.246*ht,.39*width],[-.443,.012,.159*ht,.019]];
   body(rows,long?17:19,long?10:12,BODY,0xfaf6ce);
   if(!long){
    foil([[.151,.31,-.333,0,.024],[.297,.178,-.362,0,.019],
          [.368,-.061,-.336,0,.014],[flag?.43:.372,-.261,-.317,0,.005]],1,5,6,DORSAL,0xf8c431,true);
    foil([[.114,.187,-.37,0,.024],[.224,.066,-.356,0,.018],[.293,-.213,-.298,0,.003]],-1,4,5,DORSAL,0xeac544,true);
   }
   if(flag)line([[-.213,.387,.002],[-.293,.535,0],[-.486,.653,.024],[-.688,.68,.034,.1]],.017,0xfaefcb,DORSAL,7,4);
   const fill=long?0xf5bc36:flag?0xfadd6b:0xefe8cc;
   for(const s of halves){
     const tail=[[0,-.385,long?-.518:-.62,0,.017],[.064,-.44,-.625,0,.014],
                 [long?.172:.129,-.607,-.654,0,.004]];
     foil(tail,s,4,5,CAUDAL,fill,true);
     foil([[.044,.247,.081,-.019,.011],[width*1.32,.157,.004,-.031,.011],
       [width*1.67,.072,long?-.059:-.138,long?-.059:-.099,.009],
       [width*1.72,.011,long?-.014:-.067,long?-.076:-.141,.003]],s,4,6,PECTORAL,long?0x92b5b8:flag?0xe5bd45:0x84bbcd);
     if(long)foil([[.041,.145,-.136,0,.011],[.123,.06,-.131,0,.01],[.18,-.079,-.12,0,.002]],s,2,4,DORSAL,0x839a9b,true)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('tissue',new T.Float32BufferAttribute(bind,4));
  g.setAttribute('pigment',new T.Uint8BufferAttribute(colors,3,true));
  g.setIndex(index);g.computeVertexNormals();
  return g
 }
 // The direction of motion is the first column of the instance frame.
 // The skin is evaluated entirely on the GPU. 'rhythm' carries the phase,
 // signed curvature, individual pigmentation and swimming effort.
 const vertexShader=viewThrough+`
  uniform float family;
  attribute vec4 tissue;
  attribute vec3 pigment;
  attribute vec4 rhythm;
  varying vec3 restP,skinN,waterP,eyeW,dye;
  varying vec4 code;
  varying float underwater;
  vec2 swivel(vec2 v,float a){
    float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);
  }
  void main(){
    float phase=rhythm.x,curve=rhythm.y,effort=rhythm.w;
    float part=tissue.x;
    vec3 p=position,n=normal;
    restP=position;dye=pigment;code=vec4(part,part==10.?sin(6.2831853*tissue.z):tissue.y,tissue.w,rhythm.z);
    if(family<.5){
      // Port and starboard beat together. At the end of the power
      // stroke the blade feathers and sweeps aft on recovery.
      if(part==3.||part==4.){
        bool front=part==3.;
        float side=sign(p.z),span=tissue.w;
        float phi=phase-(front?.62:.32)*span+(front?0.:1.77);
        float drive=sin(phi)+.119*sin(2.*phi-.35);
        float pivot=front?.301:.247,root=front?.347:-.485;
        float w=smoothstep(.0,.26,span);
        vec3 u=vec3(p.x-root,p.y+.052,abs(p.z)-pivot);
        n.z*=side;
        float angle=(front?.563:.202)*w*drive*effort;
        float pitch=cos(phi+.417)*w*(front?.34:.164);
        float sweep=(front?.194:.111)*(-cos(phi))*w;
        u.xy=swivel(u.xy,pitch);n.xy=swivel(n.xy,pitch);
        u.xz=swivel(u.xz,sweep);n.xz=swivel(n.xz,sweep);
        u.zy=swivel(u.zy,angle);n.zy=swivel(n.zy,angle);
        p=vec3(u.x+root,u.y-.052,(u.z+pivot)*side);n.z*=side;
      }else if(part!=1.&&part!=2.&&part!=13.&&p.x>.49){
        float a=.052*sin(phase+.074)*smoothstep(.49,.771,p.x);
        p.xy=vec2(.49,.025)+swivel(p.xy-vec2(.49,.025),a);
        n.xy=swivel(n.xy,a);
      }
    }else if(family<1.5||family>2.5){
      // Body wave travels caudally. Bend a segment of a fixed-length
      // centreline, then rotate its normal by the tangent of the wave.
      bool shark=family<1.5;
      float length0=shark?1.253:.653;
      float t=clamp((-p.x+.041)/length0,0.,1.);
      float a=phase-4.54*t;
      float amplitude=(shark?.242:.142)*effort;
      float fin=part==8.?tissue.w:0.;
      float bend=amplitude*t*t*sin(a);
      float flex=-amplitude*(2.*t*sin(a)-4.54*t*t*cos(a))/length0;
      float extra=shark?curve*.391:curve*.462;
      float v=p.x;
      p.z+=bend+extra*v*v-.018*sin(phase+1.91)*max(.0,p.x);
      p.x+=amplitude*.164*pow(t,3.)*(.34+.66*sin(a)*sin(a));
      p.z+=fin*(shark?.048:.019)*sin(a-.68);
      n.x-=(flex+2.*v*extra)*n.z;
      if(part==9.){
       float wing=sin(phase*2.-tissue.w*.7)*tissue.w;
       float beat=(shark?.113:.461)*wing*sign(p.z);
       float base=(shark?.139:.066)*sign(p.z);
       p.zy=vec2(base,-.059)+swivel(p.zy-vec2(base,-.059),beat);
       n.zy=swivel(n.zy,beat);
      }
      if(!shark&&part==7.&&p.y>.335)p.z+=.037*sin(phase+3.3*p.x)*smoothstep(.332,.65,p.y);
    }else{
      // A travelling wave crosses the pectoral disc from the shoulder
      // to the tips. The thin caudal filament trails, with lower frequency.
      if(part==10.){
        float s=abs(p.z),v=clamp((s-.187)/1.218,0.,1.);
        float phase0=phase-1.74*v+p.x*1.06;
        float h=.536*effort*v*v*(1.39-.39*v);
        float y=h*sin(phase0);
        float dydz=sign(p.z)*(.536*effort*(2.78*v-1.17*v*v)*sin(phase0)-1.74*h*cos(phase0))/1.218;
        p.y+=y;p.z-=sign(p.z)*.213*y*y;
        n.x-=n.y*h*1.06*cos(phase0);n.z-=n.y*dydz;
      }
      if(part==12.){
        float d=max(0.,-p.x-.46),u=d/1.75;
        float a=phase-3.731*u;
        p.z+=.206*u*u*sin(a)+.341*curve*d*d;
        p.y+=.094*u*sin(a+.416);
        n.x+=(.174*u*sin(a)+.682*curve*d)*n.z;
      }
    }
    vec4 tank=instanceMatrix*vec4(p,1.);
    waterP=tank.xyz;
    skinN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*n);
    eyeW=cameraPosition-(modelMatrix*tank).xyz;
    vec3 eyeLocal=waterP+eyeW;
    underwater=wetSpan(eyeLocal,waterP);
    tank.xyz=aquariumImage(waterP,eyeLocal);
    gl_Position=projectionMatrix*modelViewMatrix*tank;
  }
 `;
 // Patterns are defined in the animal's rest frame: no swimming textures
 // sliding over the body as the seams between shell plates change angle.
 const fragmentShader=`
  uniform float family,seaTime,dusk;
  varying vec3 restP,skinN,waterP,eyeW,dye;
  varying vec4 code;
  varying float underwater;
  float rnd(vec2 p){
   vec3 s=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);
  }
  float noiseV(vec2 p){
   vec2 f=fract(p),k=floor(p);
   f=f*f*(3.-2.*f);
   return mix(mix(rnd(k),rnd(k+vec2(1,0)),f.x),mix(rnd(k+vec2(0,1)),rnd(k+1.),f.x),f.y);
  }
  float band(float a,float r,float edge){return 1.-smoothstep(r,r+edge,abs(a));}
  vec3 hexagon(vec2 p){
   vec2 q=vec2(1.,1.73205);
   vec2 a=mod(p,q)-q*.5,b=mod(p+.5*q,q)-q*.5;
   vec2 uv=dot(a,a)<dot(b,b)?a:b;
   vec2 h=abs(uv);
   return vec3(uv,max(h.x,dot(h,vec2(.5,.8660254))));
  }
  vec3 shell(vec3 p,float part){
   vec2 a=vec2((p.x+.049)/.691,p.z/(.506*(1.+.141*p.x)));
   float r=length(a),theta=atan(a.y,a.x);
   float grain=noiseV(a*37.);
   float streak=noiseV(a*64.+noiseV(a*9.)*2.);

   vec2 co=a*vec2(3.022,2.41);
   co.y*=1.+.43*a.x*a.x;
   co.x+=.546*a.y*a.y+.054*sin(a.x*6.4);
   co+=.063*(vec2(grain,streak)-.5);
   vec3 cell=hexagon(co+.013);
   vec2 center=co-cell.xy;
   float g=rnd(floor(center*2.+.5)+code.w*1.7);
   float spoke=atan(cell.y,cell.x);
   float ring=.5+.5*cos(cell.z*78.+2.6*grain);
   float rays=sin(spoke*11.+g*11.)*.07+sin(spoke*35.+cell.z*11.)*.047;
   float amber=.32*g+.426*grain+.16*streak+ring*.11+rays;
   vec3 c=mix(vec3(.176,.152,.089),vec3(.769,.664,.347),amber);
   c=mix(c,vec3(.222,.167,.072),.72*smoothstep(.394,.492,cell.z));
   c=mix(c,vec3(.897,.768,.472),smoothstep(.476,.499,cell.z));
   float flange=fract((theta+3.141593)*3.81972+.028*grain);
   vec3 margin=mix(vec3(.292,.215,.124),vec3(.801,.684,.396),.14+.49*streak+.23*sin(flange*3.14159));
   margin=mix(margin,vec3(.938,.84,.594),smoothstep(.436,.499,abs(flange-.5)));
   if(part==13.)return margin;
   c=mix(c,margin,smoothstep(.854,.886,r));
   return mix(c,vec3(.946,.8,.549),band(r-.864,.007,.011)*.86);
  }
  vec3 reptile(vec3 p,float part){
   if(part==1.||part==13.)return shell(p,part);
   if(part==2.){
     if(p.x>.71)return mix(vec3(.71,.606,.411),vec3(.989,.894,.651),.48+.25*sin(p.z*27.));
     float lines=band(p.z,.004,.011)+band(fract(5.*p.x+.42*abs(p.z))-.5,.017,.021);
     return vec3(.886,.796,.547)*(.94-.18*lines+.086*noiseV(p.xz*36.));
   }
   vec2 uv=part==5.?vec2(p.x,p.y+abs(p.z)*.56)*13.2:p.xz*vec2(12.,9.);
   vec2 varyingUV=uv+.172*vec2(noiseV(uv*2.47),noiseV(uv*1.48));
   vec3 cell=hexagon(varyingUV);
   float h=rnd(floor((varyingUV-cell.xy)*2.+.48));
   vec3 pigment=mix(vec3(.254,.235,.126),vec3(.563,.532,.309),h);
   vec3 c=mix(pigment,vec3(.923,.837,.648),smoothstep(.385,.491,cell.z));
   if(part==5.)c=mix(vec3(.939,.847,.637),c,smoothstep(-.023,.108,p.y));
   return c*(.897+.132*noiseV(uv*8.));
  }
  vec3 whaler(vec3 p,float part){
   float u=p.y-.035*sin((p.x-.42)*4.)-.067*p.x+.056-.08*smoothstep(.4,1.,p.x);
   float mixV=part==0.?smoothstep(-.044,.025,u):.86;
   vec3 c=mix(vec3(.946,.932,.858),vec3(.386,.486,.518),mixV);
   if(part==0.){
     c+=.047*band(u-.025,.003,.026);
     c*=1.-.17*smoothstep(.029,.204,p.y);
     float flank=abs(p.z)-.044;
     c+=.047*band(p.y+.036,.01,.016)*smoothstep(.0,.12,flank);
   }else{
     float tip=part==8.?smoothstep(.234,.443,abs(p.y)):smoothstep(.52,.64,code.z);
     if(part==7.&&p.y>.27)tip=smoothstep(.337,.389,p.y+p.x*.036);
     if(part==8.&&p.y<0.)tip=smoothstep(.197,.247,-p.y);
     c=mix(c,vec3(.968,.958,.89),smoothstep(.1,.384,tip));
     c=mix(c,vec3(.067,.081,.099),smoothstep(.43,.78,tip));
   }
   return c;
  }
  vec3 eagle(vec3 p,float part){
   if(part==12.)return mix(vec3(.14,.201,.238),vec3(.871,.909,.904),smoothstep(-.94,-.47,p.x)*smoothstep(.016,.06,-p.y+.032));
   if(part==7.||part==13.)return dye;
   float u=abs(p.z);
   float rim=.028-.029*u-.077*smoothstep(.396,.797,p.x);
   float up=part==10.?smoothstep(-.106,.095,code.y):smoothstep(-.021,.012,p.y-rim);
   vec3 c=mix(vec3(.147,.235,.302),vec3(.27,.396,.457),noiseV(p.xz*5.));
   vec2 st=vec2(p.x+.037*sin(p.z*18.),u)*vec2(8.7,9.1);
   st.x+=.5*mod(floor(st.y),2.);
   float v=rnd(floor(st));
   vec2 q=fract(st)-.5-.31*vec2(v-.5,rnd(floor(st)+3.1)-.5);
   float spot=band(length(q),.131+.11*v,.046)*(1.-smoothstep(.51,.68,p.x));
   c=mix(c,vec3(.964,.95,.886),spot*.91);
   return mix(vec3(.919,.93,.884),c,up);
  }
  vec3 bony(vec3 p,float part){
    vec3 c=dye;
    if(family<3.5){
     float line=p.x-.48*p.y;
     if(part==0.) {
      c=mix(vec3(.98,.976,.85),vec3(1.,.718,.084),1.-smoothstep(-.216,-.061,line));
      float hatch=abs(fract((p.x+.61*abs(p.y-.021))*16.)-.5);
      c*=1.-.27*band(hatch,.026,.039)*smoothstep(-.224,-.036,p.x);
      c=mix(c,vec3(.133,.113,.081),band(line-.331,.056,.02));
     }
     if(part==7.&&p.y>.31)c=mix(vec3(.985,.707,.086),vec3(.992,.981,.852),smoothstep(.434,.455,p.y));
     if(part==7.||part==0.){
      float r=length(p.xy-vec2(-.206,.306));
      c=mix(c,vec3(1.,.912,.615),band(r,.071,.008));
      c=mix(c,vec3(.047,.048,.062),band(r,.057,.005));
     }
    }else if(family<4.5){
     if(part==0.){
      c=mix(vec3(.215,.418,.627),vec3(.29,.793,.91),.5+.47*cos(p.y*8.13));
      float line=p.x-.307+.467*p.y-.088*cos(8.*p.y);
      c=mix(c,vec3(.932,.967,.904),smoothstep(-.101,.018,line));
      c=mix(c,vec3(.06,.112,.169),smoothstep(-.037,.018,line));
      c=mix(c,vec3(.997,.772,.113),smoothstep(.314,.393,-p.x));
     }
     if(part==7.&&p.y<.0)c=vec3(.96,.91,.79);
     if(part==8.)c=mix(vec3(.974,.932,.786),vec3(.109,.187,.24),smoothstep(.548,.603,-p.x));
    }else{
     if(part==0.){
       float side=p.y-.019-.012*sin(p.x*5.);
       c=mix(vec3(.874,.956,.96),vec3(.099,.366,.506),smoothstep(.005,.079,side));
       c=mix(c,vec3(.973,.751,.216),band(side,.002,.009)*.8);
       c*=1.-.67*band(length(p.xy-vec2(.233,.044)),.016,.009);
     }
    }
    if(part!=0.)c*=.928+.072*cos(231.*p.x+52.*p.y);
    return c;
  }
  void main(){
    vec3 n=normalize(skinN),eye=normalize(eyeW);
    if(dot(n,eye)<0.)n=-n;
    vec3 p=restP,c=dye;
    float part=floor(code.x+.5),dist=length(eyeW);
    if(part!=6.&&part!=11.){
     if(family<.5)c=reptile(p,part);
     else if(family<1.5)c=whaler(p,part);
     else if(family<2.5)c=eagle(p,part);
     else c=bony(p,part);
    }
    // The schooling fish are small enough for a smooth analytic cornea.
    // This keeps their pupils round even when the visitor zooms in.
    if(family>2.5&&part==0.){
      bool scad=family>4.5;
      vec2 uv=(p.xy-(scad?vec2(.345,.038):vec2(.346,.061)))/(scad?.041:.049);
      float radial=length(uv);
      vec3 iris=mix(vec3(.019,.039,.052),vec3(.948,.779,.384),smoothstep(.52,.63,radial));
      iris=mix(iris,vec3(.046,.081,.123),smoothstep(.76,.941,radial));
      iris+=vec3(.94)*band(length(uv-vec2(.23,.267)),.071,.141);
      c=mix(c,iris,band(radial,.98,.062));
      float jaw=band(p.y+(scad?.007:.021)-.089*(p.x-.521),.002,.004)*smoothstep(.423,.49,p.x);
      c=mix(c,vec3(.291,.174,.148),jaw);
      float slit=p.x-.228-.91*p.y*p.y;
      c*=1.-.18*band(slit,.002,.005)*band(p.y-.008,.081,.053);
    }
    float grain=0.;
    if(dist<14.){
     grain=noiseV((p.xy+p.z*vec2(.73,.36))*(family>2.5?127.:182.))-.5;
     c*=1.+grain*(family>2.5?.111:.062);
    }
    c*=.957+.088*code.w;
    bool pupil=abs(part-6.)<.5;
    if(pupil){
     float r=code.y;
     c=mix(vec3(.022,.037,.042),family<2.5?vec3(.759,.553,.247):vec3(1.,.787,.335),smoothstep(.319,.371,r));
     c=mix(c,vec3(.074,.09,.099),smoothstep(.512,.619,r));
    }
    vec3 sun=normalize(vec3(.342,.881,.469));
    float facing=clamp(dot(n,eye),0.,1.);
    float diff=max(0.,dot(n,sun));
    float a=dot(waterP,vec3(2.88,-.883,3.26))+.72*seaTime;
    float b=dot(waterP,vec3(-2.02,-.673,2.27))-.53*seaTime;
    float weave=.49*sin(a+sin(b))+.51*cos(1.22*b+sin(a*.57));
    float shafts=pow(max(.0,weave),7.)+.38*pow(max(.0,-weave),9.);
    float glint=pow(max(.0,dot(n,normalize(sun+eye))),pupil?47.:family>2.5?32.:54.);
    vec3 pigmentLinear=pow(clamp(c,vec3(.001),vec3(1.)),vec3(2.2));
    vec3 light=vec3(.56,.757,.881)*(.822+.231*n.y)+vec3(1.,.937,.78)*diff*(.738+.531*shafts);
    light*=1.-dusk*.124;
    vec3 result=pigmentLinear*light;
    result+=vec3(.61,.92,1.)*(glint*(pupil?.811:family<.5?.057:.16)+.079*pow(1.-facing,3.43));
    result+=vec3(.20,.75,.93)*shafts*(.039+.133*diff);
    // A dry walk to the acrylic adds no underwater extinction.
    float east=step(0.,waterP.x);
    float deep=clamp((11.91-waterP.y)*.084,0.,1.);
    float d=max(.0,underwater-.553);
    vec3 transmission=exp(-vec3(.107,.041,.028)*d);
    vec3 source=mix(vec3(.013,.232,.283),vec3(.006,.104,.232),east);
    vec3 haze=source*(1.42-.926*deep)*(1.-.171*dusk);
    float wash=.5+.5*cos(dot(waterP,vec3(.936,.31,.748))+sin(waterP.z*.471+seaTime*.28));
    result*=vec3(1.019,.995,.974)-vec3(.212,.089,.021)*deep;
    result+=vec3(.041,.077,.092)*pow(wash,6.)*diff;
    // Retain a silver rim on edge-on fins and a dark silhouette
    // against the bright crown. The close follow camera stays neutral.
    float crownView=smoothstep(.26,.89,-eye.y);
    float sideView=smoothstep(1.68,4.32,dist);
    float rim=pow(1.-facing,2.8);
    float silver=family>4.5?1.:.28;
    result*=1.+.14*sideView-.17*crownView;
    result+=vec3(.26,.41,.47)*silver*rim*sideView*(1.-crownView);
    result=mix(haze,result,transmission);
    result*=1.-.29*rim*crownView*sideView;
    float luma=dot(result,vec3(.21,.71,.08));
    result=max(vec3(.0),mix(vec3(luma),result,1.+.137*sideView));
    gl_FragColor=vec4(result,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
 `;
 // Space is partitioned into lower ribbons to either side of the arch,
 // the shoal skimming the crown and the overhead circuit. The common
 // 216 s period is long enough to visit every combination in the audit.
 const period=216,animals=[],batches=[],actions=[],views=[];
 const clock={value:0},twilight=typeof nightMix==='undefined'?{value:0}:nightMix;
 const tStart=typeof state!=='undefined'?state.time||0:0;
 const origin=at(0,0,0);
 const west=new T.Group(),east=new T.Group();
 west.name='珊瑚浅湾 · 游动生物';east.name='深蓝洄游 · 游动生物';group.add(west,east);
 const hash=(i,k)=>{
   let s=Math.imul(i+77,0x3d645619)^Math.imul(k+32,0x20b79843);
   s=Math.imul(s^(s>>>15),0x419ed57d);return ((s^(s>>>11))>>>0)/4294967296
 };
 function batch(family,side){
   const g=geometry(family),list=[],parent=side<0?west:east;
   const b={family,side,g,list,parent};
   batches.push(b);return b
 }
 const turtles=batch(TORTOISE,-1),sharks=batch(SHARK,1),rays=batch(RAY,1),
       butterflies=batch(BUTTERFLY,-1),tangs=batch(TANG,-1),scads=batch(SCAD,1);
 // Coordinates of a stadium measured by arc length. Close neighbours
 // follow offset curves of the *same* turning circle, not a rigid box.
 // Fractional chainage and lateral motion stay continuous across the wrap.
 function lane(side,y,lap,d,r,offset,sway){
   return {z:side*8.20,y,d,r,offset,sway,length:4*d+tau*r,lap,sign:lap<0?-1:1}
 }
 function add(b,path,shift,across,level,scale,beats,drift){
   const n=animals.length,seed=hash(n,83),f=b.family;
   const a={path,shift,across,level,scale,beats,drift,family:f,side:b.side,
     seed,id:n,index:b.list.length,cycle:hash(n,4)*tau,beat:hash(n,21)*tau,
     swing:Math.round(5+hash(n,37)*8),heave:Math.round(7+hash(n,23)*7),
     p:new T.Vector3(),forward:new T.Vector3(),right:new T.Vector3(),
     phase:0,bend:0,effort:1,bank:0};
   b.list.push(a);animals.push(a);return a
 }
 const reefLane=lane(1,4.2,3,7.82,1.726,7.19,.046);
 const tara=add(turtles,reefLane,0,0,0,.882,71,.294);
 add(turtles,lane(-1,4.181,-4,7.7,1.74,23.05,.045),0,0,0,.792,83,.354);
 const skyTurtle=add(turtles,lane(0,9.18,-3,6.79,3.16,6.42,.247),0,0,0,.936,79,.295);
 const patrol=lane(1,4.123,-6,7.863,1.726,7.367,.051);
 const tip=add(sharks,patrol,0,0,0,1.01,173,.364);
 add(sharks,patrol,patrol.length*.484,0,.194,.841,211,.254);
 add(sharks,lane(-1,4.057,7,7.712,1.731,25.062,.06),0,0,0,.958,196,.379);
 const pelagic=lane(0,9.436,4,5.872,3.786,7.41,.215);
 const eagle=add(rays,pelagic,0,0,0,.988,82,.314);
 add(rays,pelagic,pelagic.length*.529,.404,.186,.844,94,.388);
 // School members use fixed strings of three to five neighbours. Distances
 // are in the local frame of the swimming lane, not in camera space. A
 // longer gap behind a knot of fish gives its last member room to drift.
 const groups={
   7:[4,3],8:[3,5],10:[4,3,3],12:[3,5,4],16:[5,3,4,4]
 };
 // chainage behind the local leader, signed cross-current offset, depth
 const shoalShape={
   3:[[0,-.387,.232],[.526,.451,-.141],[1.538,-.164,-.246]],
   4:[[0,.409,-.209],[.411,-.473,.067],[1.561,.164,.253],[2.475,-.427,-.164]],
   5:[[0,.227,.113],[1.01,-.448,-.262],[1.347,.466,.129],[2.139,-.239,.264],[3.106,.327,-.112]]
 };
 function school(b,lane,n,radius,scale,drift){
   const scad=b===scads,low=b===butterflies,first=animals.length;
   const stretch=scad?1.062:low?1.046:1.013,vertical=low?1.047:lane.z===0?.759:.928;
   let lag=0,head;
   for(let [cell,total] of groups[n].entries()){
     const shape=shoalShape[total],mirror=hash(first,39+cell)>.5?1:-1;
     const cue=tau*hash(first,931)+cell*2.139,high=hash(first,495+cell)>.5?1:-1;
     const width=lane.z===0?radius:1+(radius-.91)*.35;
     for(let i=0;i<total;i++){
       const [u,v,h]=shape[i],j=animals.length;
       const delay=lag+u*stretch,shift=(low?2.15:0)-delay;
       const across=width*mirror*v+.048*(hash(j,79)-.5);
       const height=vertical*high*h+.056*(hash(j,2)-.5);
       const size=scale*(scad?1.146:1.129)*(.82+.19*hash(j,7));
       const a=add(b,lane,shift*lane.sign,across,height,size,
         (scad?421:331)+Math.floor(76*hash(j,35)),drift*(low?1:.802));
       // A neighbour picks up a surge after the animal in front of it.
       // The last one of each group makes a longer catch-up stroke.
       a.pod=cell;a.cue=cue-.337*u;a.stroke=i===total-1?.147:.068;
       a.tempo=8+Math.floor(hash(first,107+cell)*5);
       a.lift=cue-.472*u;
       if(!head)head=a
     }
     lag+=shape[total-1][0]*stretch+1.786+.386*hash(first,978+cell)
   }
   return head
 }
 const thread=school(butterflies,lane(1,2.451,5,7.943,1.966,10.1,.045),12,.893,.337,.132);
 school(butterflies,lane(-1,2.53,-6,7.55,2.001,22.3,.042),12,.88,.328,.162);
 const surgeon=school(tangs,lane(1,6.055,-5,7.52,1.928,5.93,.059),7,.95,.406,.244);
 school(tangs,lane(-1,6.034,5,7.92,1.961,31.18,.051),7,.91,.416,.221);
 school(tangs,lane(0,7.511,5,8.26,1.814,10.911,.143),8,1.15,.382,.091);
 for(const s of halves){
   school(scads,lane(s,2.502,-8*s,7.81,1.79,s>0?8.61:24.72,.053),10,.911,.411,.16);
   school(scads,lane(s,5.814,7*s,7.491,1.861,s>0?11.28:6.83,.078),8,.918,.449,.242)
 }
 const shoal=school(scads,lane(0,7.496,-7,7.878,1.998,24.972,.113),16,1.131,.436,.117);
 const temp=new T.Matrix4();
 for(const b of batches){
   const {g,family,list,parent}=b;
   const mat=new T.ShaderMaterial({
    name:names[family]+' · 水下皮肤',side:T.DoubleSide,vertexShader,fragmentShader,
    uniforms:{family:{value:family},seaTime:typeof waveTime==='undefined'?clock:waveTime,dusk:twilight}
   });
   const mesh=new T.InstancedMesh(g,mat,list.length);
   mesh.name=names[family];mesh.castShadow=false;mesh.receiveShadow=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   // Never let the static rest pose cull an animal on the opposite turn.
   mesh.boundingSphere=new T.Sphere(new T.Vector3(b.side*19,6.1,0),17.88);
   const rhythm=new T.InstancedBufferAttribute(new Float32Array(4*list.length),4);
   rhythm.setUsage(T.DynamicDrawUsage);g.setAttribute('rhythm',rhythm);
   b.mesh=mesh;b.rhythm=rhythm;
   b.triangles=g.index.count/3*list.length;
   parent.add(mesh)
 }
 // The closed lanes are C1. Bank and spine curvature anticipate each turn
 // by about one body length, rather than snapping at its tangent point.
 function position(a,t,mesh,rhythm){
   const path=a.path,{d,r,length,sign}=path,j=a.index;
   const slow=t*tau/period,theta=slow*a.swing+a.cycle,k=slow*a.heave+a.beat;
   const fast=a.family>=BUTTERFLY,D=d*2,S=PI*r,omega=tau/period;
   let radius=r+a.across+path.sway*sin(theta);
   let radial=path.sway*a.swing*omega*cos(theta);
   let y=path.y+a.level+a.drift*sin(k),dy=a.drift*a.heave*omega*cos(k);
   let speed=path.lap*length/period;
   let u=path.offset+speed*t+a.shift;
   let surge=0;
   if(fast){
     const beat=slow*a.tempo+a.cue,stroke=slow*a.heave+a.cycle;
     const shoal=slow*7+a.lift;
     const sway=.066*cos(shoal);
     radius+=sway;
     radial-=.462*omega*sin(shoal);
     y+=.066*sin(shoal);
     dy+=.462*omega*cos(shoal);
     surge=.37*cos(beat)*a.tempo+a.stroke*a.heave*cos(stroke);
     u+=sign*(.37*sin(beat)+a.stroke*sin(stroke));
     speed+=sign*omega*surge;
     // Delay the outside arc, release the accumulated separation gradually
     // on exit. Include the derivative in the heading used by the camera.
     u-=length*Math.floor(u/length);
     const h=max(min(u-D,D+S-u),min(u-2*D-S,length-u),-u);
     const q=unit((h+1.36)/3.21);
     const factor=sign*a.across*.358;
     const rise=u<D*.5||u>D+S*.5&&u<1.5*D+S||u>2*D+1.5*S?-1:1;
     u-=factor*q*q*(3-2*q);
     speed*=1-factor*rise*6*q*(1-q)/3.21
   }else{
     u+=.25*sin(7*slow+a.cycle);
     speed+=.25*7*omega*cos(7*slow+a.cycle)
   }
   u-=length*Math.floor(u/length);
   let x,z,dx,dz,turning=false;
   if(u<D){
    x=-d+u;z=-radius;dx=1;dz=0
   }else if(u<D+S){
    const h=(u-D)/r;dx=cos(h);dz=sin(h);x=d+radius*dz;z=-radius*dx;turning=true
   }else if(u<2*D+S){
    x=d-(u-D-S);z=radius;dx=-1;dz=0
   }else{
    const h=(u-2*D-S)/r;dx=-cos(h);dz=-sin(h);x=-d+radius*dz;z=-radius*dx;turning=true
   }
   const horizon=max(min(u-D,D+S-u),min(u-2*D-S,length-u),-u);
   const turn=ease(.5+horizon/(fast?.84:1.6));
   const sp=speed*(turning?radius/r:1);
   // On an offset circle the tangent speed changes by radius/r. Ease
   // that difference across a short stretch of the common tangent. Its
   // derivative is also included in the body and follow-camera heading.
   let tangent=0;
   if(fast&&abs(horizon)<.394){
     const w=.394-abs(horizon),dome=w*w/(4*.394);
     const end=u>D*.5&&u<1.5*D+S?1:-1;
     x+=end*dome*(radius/r-1);
     tangent=end*dome*radial/r+(dx>0?1:-1)*(turning?-1:1)*w/(2*.394)*(radius/r-1)*speed
   }
   const phase=a.beat+a.beats*slow+.31*sin(theta);
   const pulse=fast?.019*sin(phase):a.family===SHARK?.043*sin(phase):.013*cos(phase);
   const headingX=sp*dx+tangent+(radial+pulse)*dz,headingZ=sp*dz-(radial+pulse)*dx;
   const len=sqrt(headingX*headingX+headingZ*headingZ);
   const c=headingX/len,s=headingZ/len;
   const rise=dy+(a.family===TORTOISE?.029*sin(phase):.009*sin(phase));
   const inv=1/sqrt(len*len+rise*rise),cp=len*inv,hp=rise*inv;
   const bank=sign*turn*(fast?.164:a.family===RAY?.061:.184)+.035*cos(phase);
   const co=cos(bank),sn=sin(bank),scale=a.scale;
   const vx=-c*hp,vy=cp,vz=-s*hp;
   a.p.set(a.side*19+x,y,path.z+z);
   a.forward.set(c*cp,hp,s*cp);a.right.set(-s*co-vx*sn,-vy*sn,c*co-vz*sn);
   a.phase=phase;a.bank=bank;a.bend=sign*turn*scale/radius;
   a.effort=.904+.062*sin(theta)+.084*turn+.005*surge;
   temp.set(
    a.forward.x*scale,(vx*co-s*sn)*scale,a.right.x*scale,a.p.x,
    a.forward.y*scale,vy*co*scale,a.right.y*scale,a.p.y,
    a.forward.z*scale,(vz*co+c*sn)*scale,a.right.z*scale,a.p.z,0,0,0,1);
   mesh.setMatrixAt(j,temp);
   rhythm.setXYZW(j,phase%tau,a.bend,a.seed,a.effort)
 }
 let last=NaN;
 function update(seconds){
   if(!Number.isFinite(seconds))seconds=typeof state!=='undefined'?state.time||0:tStart;
   if(seconds===last)return;
   last=seconds;
   const t=((seconds%period)+period)%period;
   clock.value=seconds;
   for(const b of batches){
     for(const a of b.list)position(a,t,b.mesh,b.rhythm);
     b.mesh.instanceMatrix.needsUpdate=true;b.rhythm.needsUpdate=true
   }
 }
 update(tStart);
 // Keep opaque fish behind the host's single glass pass. Each wing has
 // three draw calls and sleeps behind the opaque parts of the building.
 const reach=54;
 ctx.tick(t=>{
   if(typeof cam!=='undefined'&&cam.position){
     const p=cam.position,x=p.x-origin.x,y=p.y-origin.y-6,z=p.z-origin.z;
     const limit=reach*reach-y*y-z*z;
     west.visible=(x+19)*(x+19)<limit;east.visible=(x-19)*(x-19)<limit;
     if(!west.visible&&!east.visible)return
   }
   update(t)
 });
 // The observer never leaves the tunnel. These are remote cameras inside
 // the two volumes, not teleports or colliders masquerading as platforms.
 const cards=[
  ['前鳍像桨，上下划水提供推力。','看短小的后鳍，它们帮忙转向。','绿海龟是爬行动物，要浮出水面呼吸。'],
  ['看背鳍尖的黑斑和下方的浅色边。','头后两侧各有五道鳃裂。','尾鳍向左右摆动，上叶比下叶长。'],
  ['宽大的胸鳍连成翼盘，波浪传向翼尖。','眼睛长在背面，嘴和鳃裂在腹面。','它和鲨鱼一样，骨架主要由软骨组成。'],
  ['黑色眼带藏住真眼，后面另有眼斑。','留意背鳍后缘那根细长的丝。','侧扁的身体适合穿梭在珊瑚之间。'],
  ['看黄背鳍、黑色面罩和白色喉斑。','刺尾鱼的尾柄两侧有锐利的小刺。','在礁区，它会啃食岩面上的藻类。'],
  ['分叉的黄尾左右摆动，推动鱼群前进。','身体转弯时，银色体侧会闪光。','侧线能感知水流变化，帮它跟随邻鱼。']
 ];
 const focused=[tara,thread,surgeon,skyTurtle,tip,eagle,shoal];
 const localEye=new T.Vector3(),localTarget=new T.Vector3();
 function frame(a,azimuth,elevation,close,aspect=16/9){
   const f=a.family,large=f<3,above=a.path.z===0;
   const ray=f===RAY,turtle=f===TORTOISE;
   const angle=clamp(azimuth,-1.06,1.06)+(turtle?.332:ray?.21:.154);
   const slim=close?0:unit((1.09-aspect)/.54);
   const r=(turtle?2.134+slim*.49:ray?2.974+slim*1.87:f===SHARK?1.96+slim*1.159:1.164)*(close?.907:1);
   const dy=clamp(elevation,-.781,.817);
   const alt=ray?.486+dy*.876:turtle?.343+dy*.89:.136+dy*.859+(f===SHARK?.767*slim:0);
   const direction=a.path.sign,cs=cos(alt)*r,fore=sin(angle)*cs,right=cos(angle)*cs*direction;
   const base=a.p,F=a.forward,R=a.right;
   localTarget.copy(base).addScaledVector(F,(ray?-.18:turtle?.132:-.018)*a.scale);
   localEye.copy(base).addScaledVector(F,fore).addScaledVector(R,right);
   localEye.y=clamp(base.y+r*sin(alt),above?7.334:2.146,11.161);
   if(above)localEye.z=clamp(localEye.z,-11.036,11.036);
   else localEye.z=Math.sign(a.path.z)*clamp(Math.sign(a.path.z)*localEye.z,5.21,11.068);
   localEye.x=a.side*clamp(a.side*localEye.x,6.921,31.049);
   const fov=close?(large?38:29):large?min(86,max(turtle?62:ray?63:66,2*atan2(ray?.71:turtle?.6:.8,aspect)*180/PI+18)):46;
   return fov
 }
 const look=new T.Vector3(),target=new T.Vector3();
 function start(w){
   let index=0,fact=0,tight=false;
   const tracked=()=>w.cast[index],name=()=>names[tracked().family]+(tracked()===skyTurtle?' · 拱顶':'');
   const trip={kind:'reefWatch10',title:w.title,buttons:[]};
   function refresh(){
    const a=tracked(),species=name();
    Trips.status(species+'　'+(index+1)+' / '+w.cast.length,cards[a.family][fact],(fact+1)/cards[a.family].length)
   }
   function change(delta){
    index=(index+delta+w.cast.length)%w.cast.length;fact=0;tight=false;
    trip.pan=trip.tilt=0;refresh()
   }
   trip.buttons=[
    ['KeyQ','换主角',()=>change(1)],
    ['KeyR','下一条知识',()=>{fact=(fact+1)%cards[tracked().family].length;refresh()}],
    ['KeyC',()=>tight?'看全身':'看特写',()=>{tight=!tight}],
    ['Space','拍照',()=>Trips.snapshot(w.title+' · '+name()),'main'],
    ['KeyE','回隧道',()=>Trips.leave()]
   ];
   trip.enter=refresh;
   trip.spin=(x,y)=>{
    trip.pan=clamp(trip.pan+x,-1.06,1.06);trip.tilt=clamp(trip.tilt+y,-.781,.817)
   };
   trip.tick=(dt,d)=>{if(d)trip.spin(d.h*dt,d.v*dt)};
   trip.lens=t=>{
    if(tracked().side<0)west.visible=true;else east.visible=true;
    update(t);
    let fov=frame(tracked(),trip.pan,trip.tilt,tight,typeof cam!=='undefined'?cam.aspect:16/9);
    if(typeof innerWidth!=='undefined'&&innerWidth<innerHeight)fov=min(78,fov+16);
    Trips.gaze(look.copy(localEye).add(origin),target.copy(localTarget).add(origin),fov)
   };
   // No script-side write to P, the global clock or the other visitor's view.
   Trips.begin(trip)
 }
 function station(s,title,cast){
   const w={title,cast},x=s*18.6,z=2.26,r=2.95;
   const label=title+' · 跟随'+names[cast[0].family];
   const fn=()=>start(w);
   ctx.action(x,0,z,r,label,fn);
   actions.push({key:s<0?'reefWatchWest':'reefWatchEast',x,y:0,z,r,label,subjects:cast.map(a=>names[a.family])})
 }
 station(-1,'珊瑚浅湾',[tara,thread,surgeon,skyTurtle]);
 station(1,'深蓝洄游',[tip,eagle,shoal]);
 function view(id,eye,aim,fov,t=0){views.push({id,eye,target:aim,fov,t})}
 // Fixed views are keyed to seconds of game time, so the host can reproduce
 // the exact crossing, irrespective of wall time or the island's sky dial.
 update(0);
 view('reefGreenTunnel',[-18.6,1.63,2.26],tara.p.toArray(),58);
 view('reefSharkTunnel',[18.6,1.63,2.26],tip.p.toArray(),57);
 view('reefSharkWindow',[20.15,3.19,13.96],sharks.list[1].p.toArray(),61);
 for(const [i,key] of ['Green','Threads','Tang','Above','Blacktip','Eagle','Scad'].entries()){
   const a=focused[i];
   const fov=frame(a,0,0,false);
   view('reefFollow'+key,localEye.toArray(),localTarget.toArray(),fov)
 }
 update(tStart);
 return {actions,views,west,east,animals,batches,period,update,clock,reach,
   triangles:batches.reduce((n,b)=>n+b.triangles,0)}
}
