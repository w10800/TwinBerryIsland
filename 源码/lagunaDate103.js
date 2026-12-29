// Laguna, south-west aperture of the existing saddle on the 14th floor.
// All geometry and poses use the same right-handed, metre-based station.
// R8 owns the material batches. No global frame, scene light or profile writes.
const LagunaDate103=(()=>{
 const {model,group,phong,hash,smooth:S,lerp:L}=R8;
 const A=2.49,C=cos(A),D=sin(A),X=-64.19,Z=120.2,Y=Retreat10.levels[13];
 const W=(x,y,z)=>[X+x*C+z*D,Y+y,Z+z*C-x*D];
 const root=group('月澜 · 一叶双莓',R8.root,X,Y,Z,A);
 const shell=group('晚风 · 帘亭',root),setting=group('晚风 · 餐桌',root),show=group('晚风 · 机关',root);
 const sea=0x215464,deep=0x143546,sky=0x8bbac0,cloud=0xf9eed9,sage=0x7f9994,lace=0xf0dfc4,
       clay=0xc37e5a,ash=0xbc936b,dark=0x694c3e,brass=0xd0a266,steel=0xc5c8c6,leaf=0x426654,
       red=0xc53240,blue=0x33598d,ice=0xe0eaea,berry=0x922334,honey=0xffd898,vanilla=0xfff5e1;
 // A local, metered warm wash over the existing triplanar surfaces. Keep
 // the shared materials, scene lights and global irradiance hook untouched.
 const flamePower={value:0};
 function finish(src,metallic=false){
   const material=src.clone(),key=src.customProgramCacheKey(),apply=src.onBeforeCompile;
   material.name='晚风 · '+src.name;
   material.customProgramCacheKey=()=>key+'/dinner4/'+Number(metallic);
   material.onBeforeCompile=function(sh,...args){
    apply.call(this,sh,...args);
    Object.assign(sh.uniforms,{supperNight:nightMix,supperFlame:flamePower});
    sh.vertexShader='varying vec3 supperPos;\n'+sh.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec3 dSupper=(modelMatrix*vec4(transformed,1.)).xyz-vec3(${X.toFixed(5)},${Y.toFixed(5)},${Z.toFixed(5)});
     supperPos=vec3(dot(dSupper.xz,vec2(${C.toFixed(8)},${(-D).toFixed(8)})),dSupper.y,dot(dSupper.xz,vec2(${D.toFixed(8)},${C.toFixed(8)})));
    `);
    sh.fragmentShader='varying vec3 supperPos;uniform float supperNight,supperFlame;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 posSupper=vec3(abs(supperPos.x),supperPos.yz);
      vec3 toFlame=posSupper-vec3(.539,1.052,.717);
      vec3 rimFlame=posSupper-vec3(1.23,.761,-1.163);
      float washSupper=1./(1.+10.*dot(toFlame,toFlame))+.91/(1.+7.*dot(rimFlame,rimFlame));
      float aoSupper=1.;
      if(abs(supperPos.y-.79)<.026){
       float toDish=length(posSupper.xz-vec2(.448,.192));
       aoSupper-=.39*(1.-smoothstep(.262,.301,toDish));
      }
      outgoingLight+=diffuseColor.rgb*(vec3(.131,.124,.106)+supperNight*vec3(.32,.222,.158));
      outgoingLight+=diffuseColor.rgb*vec3(1.,.56,.232)*supperFlame*washSupper*(.64+.8*supperNight);
      outgoingLight*=aoSupper;
      ${metallic?`
       vec3 raySupper=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float openSupper=1.-smoothstep(.008,.085,abs(raySupper.y-.072));
       outgoingLight+=mix(vec3(.031,.069,.121),vec3(.175,.148,.114),smoothstep(-.4,.21,raySupper.y));
       outgoingLight+=vec3(1.,.82,.58)*(.117+supperFlame*.318)*openSupper;
      `:''}
      #include <opaque_fragment>`)
   };
   return material
 }

 const oak=finish(R8.oak),wool=finish(R8.wool),stone=finish(R8.plain),gold=finish(R8.brushed,true),lit=R8.luminous;
 const frost=phong('晚风 · 水晶罩',0xf1ffff,97,0xc6e3ea,{vertexColors:true,opacity:.238,transparent:true,depthWrite:false});
 frost.forceSinglePass=true;
 const china=finish(phong('蛋壳釉',0xffffff,46,0x46433f,{vertexColors:true}));
 const glaze=finish(phong('蜜渍与慕斯',0xffffff,28,0x36312d,{vertexColors:true}));
 const brocade=phong('晚风 · 亚麻纱',0xffffff,8,0x25221c,{vertexColors:true,transparent:true,opacity:.754,depthWrite:false});
 brocade.forceSinglePass=true;
 const shadow=new T.MeshBasicMaterial({color:0x141b27,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
 const shaft=0x9c744b,sg=[-1,1],H=.789,chair=.468;
 function solid(x,z,w,d,y,h,a=0,tag='lagunaDate'){
   const [u,v,b]=W(x,y,z);block(u,b,w,d,(A+a)/rad,v,v+h,tag)
 }
 function beam(m,a,b,w,d,col,s=gold){
   const along=new V(...b).sub(new V(...a));
   m.primitive(boxG,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,along.length(),d,col,s,
     new T.Quaternion().setFromUnitVectors(new V(0,1,0),along.normalize()))
 }
 function ring(m,x,y,z,rs,col,s=china,n=16,ax=1,az=1){
   const g=new T.LatheGeometry(rs.map(q=>new T.Vector2(q[0],q[1])),n);
   m.primitive(g,x,y,z,ax,1,az,col,s);g.dispose()
 }
 function cloth(m,n,p,col,s){
   for(let j=0;j<n;j++){
    const a=j/n,b=(j+1)/n;
    m.face(p(a,0),p(b,0),p(b,1),p(a,1),typeof col==='function'?col(j):col,s)
   }
 }
 function edge(m,n,p,w,h,col,s=gold){
   for(let j=0;j<n;j++)beam(m,p(j/n),p((j+1)/n),w,h,col,s)
 }
 function oval(m,x,y,z,w,h,d,r,c,s,n=4){
   const p=(j,t)=>{
    const i=Math.floor(j/n)%4,a=j*PI/(2*n);
    return [x+(i===0||i===3?1:-1)*(w*.5-r)+r*cos(a),y+h*t,z+(i<2?1:-1)*(d*.5-r)+r*sin(a)]
   };
   for(let j=0;j<n*4;j++){
    m.face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),c,s);
    for(let k of [0,1]){
     const a=[x,y+h*k,z];
     m.face(a,p(j+1-k,k),p(j+k,k),a,c,s)
    }
   }
 }
 // Use separate normals across the pinch of the cushion but smooth its crown.
 function pillow(m,x,y,z,w,h,d,c,r=0,t=0){
   const g=new T.SphereGeometry(1,14,7),b=g.attributes.position;
   const curve=q=>Math.sign(q)*pow(abs(q),.429);
   for(let j=0;j<b.count;j++){
    const a=curve(b.getX(j)),u=curve(b.getY(j)),v=curve(b.getZ(j));
    b.setXYZ(j,a*.5,u*.5,v*.5*(1-.022*cos(13*a+u)*u**6))
   }
   g.computeVertexNormals();
   const n=g.attributes.normal;
   for(let j=0;j<n.count;j++)if(!n.getX(j)&&!n.getY(j)&&!n.getZ(j))n.setXYZ(j,0,Math.sign(b.getY(j)),0);
   m.primitive(g,x,y,z,w,h,d,c,wool,[t,0,r]);g.dispose()
 }
 function ovalShade(m,x,y,z,w,d){
   const p=a=>[x+w*cos(a),y,z+d*sin(a)],u=[x,y,z];
   for(let j=0;j<20;j++)m.face(u,p(j*TAU/20),p((j+1)*TAU/20),u,0xffffff,shadow)
 }
 function petals(m,x,y,z,r,c,angle=0){
   for(let j=0;j<7;j++){
    const a=angle+TAU*j/7,b=(n,o,h)=>[x+n*r*sin(a+o),y+r*h,z+n*r*cos(a+o)];
    m.face(b(0,0,0),b(.674,-.48,.237),b(1,0,.61),b(.674,.48,.237),j%2?c:cloud,wool)
   }
   m.disc(x,y+r*.23,z,.202*r,.31*r,brass,glaze,6)
 }
 function branch(m,x,y,z,w,k){
   for(let j=0;j<11;j++){
    const a=2.398*j+.46*k,R=w*(.299+.481*hash(j,12+k)),h=w*(.314+.743*hash(17,j+k));
    const p=(t,o)=>[x+R*(sin(a)*t*t+o*cos(a)*sin(t*PI)),y+h*sin(2.031*t)-abs(o)*.076,z+R*(cos(a)*t*t-o*sin(a)*sin(t*PI))];
    for(let s of sg)cloth(m,4,(u,v)=>p(u,(v?.221*s:0)),s===1?0x587657:leaf,china);
    if(j%3===0)petals(m,...p(.811,0),.089,j%2?0xeab28d:0xdaa991,a)
   }
 }
 function pavilion(m){
   // The wings gather towards a brass tie and flare out below the hem.
   // Each face follows the curtain track rather than a coincident flat pane.
   for(const k of sg){
    const post=1.921*k;
    for(let v of [-1.447,.838]){
     m.disc(post,.089,v,.109,.178,shaft,gold,14);
     m.disc(post,1.377,v,.044,2.696,brass,gold,12);
     m.disc(post,2.617,v,.087,.118,dark,oak,12);
     solid(post,v,.179,.179,0,2.76)
    }
    const fold=(u,t,offset=0)=>{
     const q=pow(abs(t-.394),1.24),g=2.004*q+.283,ph=TAU*(6*u+.082*cos(t*PI)+.07*sin(4*t));
     return [k*(1.784-.129*sin(t*PI)+(.044+.059*q)*cos(ph)+offset),
      .096+2.515*t+.034*cos(ph)*(1-t)**6,-.313+2.074*(u-.5)*g*.845+.091*sin(5*t)]
    };
    for(let i=0;i<9;i++){
     cloth(m,30,(u,h)=>fold(u,(i+h)/9),i===0?0xb9c6c0:0xf8f2df,brocade)
    }
    for(let side of [0,1]){
     cloth(m,14,(v,h)=>fold(side+(side?-.029:.029)*h,v,-.005),side?sea:0xcdb89b,wool)
    }
    for(let h of [.034,.051,.904])cloth(m,30,(u,j)=>fold(u,h+.008*j,-.004),h>.9?sea:brass,wool);
    const tie=a=>[k*(1.658+.123*cos(a)),1.103+.031*cos(a),-.226+.286*sin(a)];
    cloth(m,18,(t,h)=>{
     const p=tie(t*TAU);p[1]+=.094*h;return p
    },sea,wool);
    for(let i=0;i<2;i++){
     const z=-.173+.113*i;
     m.pipe([[k*1.543,1.166,z],[k*1.512,1.072,z+.092],[k*1.55,.904-.096*i,z+.076]],.012,brass,gold,5,8);
     ring(m,k*1.55,.729-.096*i,z+.076,[[.048,0],[.02,.121],[.034,.147],[.011,.18]],brass,wool,9)
    }
    // Standing open book of timber fins behind the folded fabric.
    for(let j=0;j<6;j++){
     const u=k*(1.876-j*.112);
     m.panel(u,1.311,-1.451,.063,2.527,.092,j%2?ash:dark,oak,0,[0,-k*.41,0])
    }
    for(let h of [.082,2.558])m.panel(k*1.607,h,-1.451,.692,.082,.119,brass,gold);
    solid(k*1.609,-1.45,.694,.177,0,2.62);
    for(const [z,d,x,w] of [[-.237,.691,1.677,.301],[.201,1.244,1.778,.217],[-.975,.908,1.784,.225]])
     solid(k*x,z,w,d,0,2.622);
    m.panel(post,2.654,-.302,.114,.136,2.41,dark,oak);
    m.panel(k*1.775,2.61,-.305,.087,.068,2.412,brass,gold);
    m.panel(k*1.845,2.619,-.312,.206,.091,2.448,ash,oak);
    // Pair of floor-standing porcelain urns under the leading corners.
    const u=k*1.61,v=.812;
    ring(m,u,.008,v,[[.172,0],[.241,.075],[.227,.34],[.138,.46],[.155,.511],[.117,.529]],sea,china,20);
    m.disc(u,.482,v,.17,.028,brass,gold,20);
    branch(m,u,.487,v,.526,k+1);solid(u,v,.476,.48,0,.764)
   }
   // Tensioned ribbed fan, open front and rear. Low enough under the
   // existing saddle roof to leave the exact collision of that roof intact.
   const top=(u,v)=>[u*3.945-1.9725,2.647+.251*sin(u*PI)-.041*cos(4*PI*v),-1.502+2.397*v];
   for(let j=0;j<8;j++){
    cloth(m,16,(u,v)=>top(u,(v+j)/8),j%2?0xece1c5:0xf4eada,wool)
   }
   for(let t of [0,.282,.704,1]){
    const line=u=>{const p=top(u,t);p[1]-=.049;return p};
    edge(m,13,line,.081,.102,t===0||t===1?sea:ash,oak);
    if(t===1||t===0)edge(m,13,u=>{const p=line(u);p[1]-=.057;return p},.014,.021,honey,lit)
   }
   for(let j=0;j<10;j++){
    const u=(j+.5)/10;
    edge(m,4,t=>{const p=top(u,t);p[1]-=.021;return p},.024,.043,ash,oak)
   }
   for(let j=0;j<8;j++){
    const q=top((j+.5)/8,0);
    solid(q[0],-.303,.508,2.417,q[1]-.136,.221,0,'slab')
   }
   // Pale woven rug with an inlaid double meridian.
   oval(m,0,.002,-.243,3.205,.013,2.876,.312,0xc5bcaa,wool,5);
   for(let k of sg)for(let i of [0,1]){
    m.panel(0,.017,-.243+k*(1.221+.044*i),2.691,.004,.017,i?sea:cloud,wool);
    m.panel(k*(1.369+.049*i),.017,-.243,.021,.004,2.428,i?sea:cloud,wool)
   }
   // Curving banquette, separate down pads and low side bolsters.
   ovalShade(m,0,.018,-.933,1.219,.392);
   // The plinth recedes behind the lower legs. Small toe pads line up
   // with the two different shoe heights of the seated partner rigs.
   for(const k of sg){
    const h=k<0?.053:.034;
    m.panel(.439*k,(h+.016)/2,-.417,.639,h-.016,.469,dark,oak);
    solid(.439*k,-.417,.64,.47,.016,h-.016,0,'slab');
    ovalShade(m,.44*k,h+.002,-.424,.287,.192)
   }
   oval(m,0,.017,-.993,2.428,.262,.584,.243,dark,oak,5);
   oval(m,0,.273,-.955,2.506,.058,.683,.287,brass,gold,5);
   const back=(u,v,r)=>[1.182*cos(PI*u)*r,.218+(.672+.126*sin(PI*u))*v,-.591-.613*sin(PI*u)*r-.063*v];
   for(let i=0;i<28;i++){
    const u=i/28,v=(i+1)/28;
    for(let r of [1.078,.948])m.face(back(u,0,r),back(v,0,r),back(v,1,r),back(u,1,r),r>1?sea:sky,wool);
    m.face(back(u,1,1.078),back(v,1,1.078),back(v,1,.948),back(u,1,.948),lace,wool)
   }
   for(let k of sg){
    pillow(m,.562*k,.389,-.839,1.136,.158,.597,cloud);
    pillow(m,.941*k,.654,-.796,.366,.468,.224,k===1?0x65949c:0xdba07b,.125*k,-.25);
    m.panel(k*1.137,.469,-.603,.159,.549,.465,sea,wool,.069);
    m.panel(k*1.137,.743,-.603,.168,.048,.459,ash,oak)
   }
   solid(0,-.931,2.389,.804,0,.472);
   for(let k of sg)solid(k*1.137,-.641,.188,.541,.267,.502);
   solid(0,-1.193,1.764,.247,.21,.804);
   // Central pedestal leaves both pairs of knees clear of the top's edge.
   ovalShade(m,0,.019,.37,.89,.48);
   ring(m,0,.016,.388,[[.383,0],[.399,.04],[.177,.131],[.115,.588],[.236,.651]],brass,gold,20,1.28,1);
   for(let k of sg)beam(m,[.147*k,.161,.376],[.685*k,.697,.371],.067,.057,dark,oak);
   oval(m,0,H-.126,.38,2.279,.072,.981,.264,sea,oak,6);
   oval(m,0,H-.071,.38,2.339,.021,1.042,.283,brass,gold,6);
   oval(m,0,H-.051,.38,2.361,.051,1.061,.302,0xeee5d6,stone,8);
   solid(0,.38,2.327,1.045,0,H+.311);
   for(let k of sg){
    m.panel(0,H+.001,.38+k*.471,1.903,.004,.009,brass,gold)
   }
 }

 const pairX=.448,courseZ=.192,lip=H+.061,dish=H+.032;
 const fire=[],choices=[],locks=[];
 const flavor=[0xe36263,0xf19644,0x82b5c3,0x98b87d],juice=[0xc25361,0xffad49,0x93c787,0xe8a073];
 function smallFruit(m,x,y,z,r,c,leaves=true){
   ring(m,x,y,z,[[.09*r,0],[.82*r,.6*r],[r,1.19*r],[.74*r,1.72*r],[.012*r,1.84*r]],c,glaze,7);
   if(!leaves)return;
   for(let i=0;i<5;i++){
    const a=i*TAU/5,q=(u,v,b)=>[x+u*r*sin(a+v),y+r*b,z+u*r*cos(a+v)];
    m.face(q(0,0,1.85),q(.48,-.37,1.9),q(.898,0,1.74),q(.417,.48,1.91),leaf,china)
   }
 }
 function wafer(m,x,y,z,r,c,a=0){
   const q=(t,u)=>[x+r*sin(a)*cos(t*TAU),y+r*sin(t*TAU),z+r*cos(a)*cos(t*TAU)+u*.004];
   cloth(m,13,q,c,glaze);
   for(let i=0;i<13;i++){
    const h=[x,y,z+.004];
    m.face(q(i/13,1),q((i+1)/13,1),h,h,i%3?c:brass,glaze)
   }
 }
 function curl(m,x,y,z,r,c){
   const p=(u,v)=>[x+r*(1-.33*u)*sin(u*9),y+.058*u+.014*v,z+r*cos(u*9)];
   cloth(m,22,p,c,glaze)
 }
 // Four pastry recipes. Even matching orders have mirrored hand-finishing.
 function sweet(m,i,k){
   const pastry=0xc08449,sable=0x592e23,matcha=0x84a456;
   if(i===0){
    // Fluted almond base, ganache and six berries on a ring of custard.
    const p=(t,v)=>{
     const a=TAU*t,r=.127+.008*cos(a*18)+.009*v;
     return [r*cos(a),v*.046,r*sin(a)]
    };
    cloth(m,36,p,0xc67e42,glaze);
    ring(m,0,0,0,[[.114,.002],[.129,.046],[.125,.052],[.111,.059],[.019,.064],[.004,.064]],vanilla,glaze,20);
    for(let j=0;j<6;j++){
     const a=j*TAU/6+.14*k;
     smallFruit(m,.084*cos(a),.052,.084*sin(a),.035,j===1&&k===1?blue:red)
    }
    ring(m,0,.061,0,[[.052,0],[.048,.021],[.038,.04],[.022,.049],[0,.064]],cloud,glaze,11);
    curl(m,.003,.107,0,.027,vanilla);
    smallFruit(m,.022*k,.107,.014,.022,blue)
   }else if(i===1){
    // A cut opera slice with crisp chocolate seams and blood-orange tuile.
    let h=.001;
    for(let j=0;j<7;j++){
     const b=[.023,.009,.017,.013,.012,.022,.009][j];
     m.panel(0,h+b/2,0,.224,b,.146,[sable,0xefcea3,0x844530,0xfee5bd,0x784431,0xaa6953,0x3a1d21][j],glaze);h+=b
    }
    for(let s of sg){
     curl(m,.054*s,h,0,.029,s===k?0x562121:0xe7b564);
     smallFruit(m,.026*s,h,.033,.021,berry)
    }
    wafer(m,.066*k,h+.053,-.033,.047,0xffbb61,1.202*k);
    for(let j=-2;j<=2;j++)m.disc(j*.047,.003,.114+.008*j,.013-.0015*j,.005,sable,glaze,7)
   }else if(i===2){
    // A shell of meringue, vanilla-blueberry sorbet, and a scored crisp.
    ring(m,0,.001,0,[[.065,0],[.102,.019],[.128,.071],[.113,.084],[.096,.059],[0,.039]],vanilla,glaze,16);
    for(let j=0;j<15;j++){
     const a=j*TAU/15;
     m.pole([.092*sin(a),.019,.092*cos(a)],[.125*sin(a+.11),.075,.125*cos(a+.11)],.009,lace,glaze,5)
    }
    m.bulb(-.028*k,.104,.013,.074,.071,.074,0xdddae8,glaze);
    m.bulb(.047*k,.088,-.014,.054,.058,.054,0x8474a0,glaze);
    for(let j=0;j<3;j++)smallFruit(m,.042*k,.118+j*.009,.051-.034*j,.021,blue,false);
    beam(m,[-.07*k,.101,-.032],[-.12*k,.185,-.044],.027,.009,pastry,glaze)
   }else{
    // Two green tea rolls with cream spirals and a white sesame sail.
    for(let s of sg){
     const x=s*.061,h=s===k?.057:.064;
     m.pole([x,h,-.069],[x,h,.069],.056,matcha,glaze,16);
     const trail=(t,v)=>{
      const a=2.34*TAU*t,r=.007+t*.035+v*.009;
      return [x+sin(a)*r,h+r*cos(a),.071]
     };
     cloth(m,31,trail,cloud,glaze);
     m.disc(x,.119,0,.036,.02,vanilla,glaze,9);
     smallFruit(m,x,.126,.012,.025,s===k?0xe8a152:0xe98066)
    }
    m.face([-.072,.041,-.076],[.108,.046,-.073],[.061,.188,-.044],[.011,.129,-.076],vanilla,glaze);
    for(let i=0;i<5;i++)m.disc(-.088+i*.038,.004,.097+.022*sin(i*.78),.005+.002*i,.007,matcha,glaze,7)
   }
 }
 function flute(m,i,k){
   const h=[.122,.146,.113,.085][i],b=h+.013,c=juice[i],r=i===1?.065:.074;
   ring(m,0,0,0,[[.071,0],[.07,.006],[.012,.017],[.008,h],[r*.655,b+.011],[r,b+.063],[r*.876,b+.174],[r*.816,b+.174]],ice,frost,14);
   m.disc(0,h*.534,0,.0067,h,steel,gold,7);
   m.disc(0,.005,0,.061,.006,brass,gold,11);
   ring(m,0,0,0,[[.004,b],[r*.586,b+.014],[r*.928,b+.058],[r*.873,b+.135],[0,b+.135]],c,glaze,13);
   ring(m,0,b+.172,0,[[r*.877,0],[r*.869,.004],[r*.811,.004]],brass,gold,14);
   for(let a of sg)m.panel(.021*a,b+.131,-.015*a,.049,.035,.038,0xe1efe8,frost,0,[a*.3,.21,a*.09]);
   if(i===0||i===3){
    m.pole([0,b+.113,0],[k*.075,b+.206,-.018],.003,brass,gold,5);
    for(let j of [1,2])smallFruit(m,k*.033*j,b+.13+j*.021,-.009*j,.017,i===0?red:0xf2bc59)
   }else{
    wafer(m,k*.057,b+.165,0,.046,i===1?0xff9c22:0x9eb541,1.274);
    m.face([0,b+.141,0],[-.02,b+.184,-.015],[-k*.052,b+.214,0],[-.018,b+.193,.022],leaf,china)
   }
 }
 function settingFor(m,k){
   const u=k*pairX,v=courseZ;
   oval(m,u,H+.002,v,.648,.007,.602,.162,k<0?0x477277:0x375a76,wool,5);
   m.disc(u,H+.016,v,.278,.014,brass,gold,26);
   ring(m,u,H+.015,v,[[.17,.001],[.237,.017],[.264,.035],[.262,.042],[.215,.037],[.179,.017],[.002,.017]],cloud,china,32);
   ring(m,u,H+.05,v,[[.197,0],[.204,.006],[.206,.01],[.199,.01]],brass,gold,24);
   m.panel(u+k*.241,lip+.013,v,.061,.041,.075,shaft,gold);
   m.pole([u+k*.217,lip+.017,v-.054],[u+k*.217,lip+.017,v+.054],.014,brass,gold,8);
   for(let s of sg){
    const x=u+s*.301;
    m.pole([x,H+.023,v-.168],[x,H+.023,v+.129],.008,steel,gold,7);
    m.panel(x,H+.022,v+.071,.025,.014,.154,brass,gold);
    if(k===s)m.panel(x,H+.027,v-.135,.036,.01,.149,steel,gold);
    else for(let j of [-1,0,1])m.pole([x,H+.023,v-.104],[x+j*.011,H+.023,v-.217],.003,steel,gold,4)
   }
   m.pole([k*.928,H+.084,v-.198],[k*.928,H+.084,v+.161],.071,k>0?sky:cloud,wool,14);
   m.pole([k*.928,H+.084,v-.053],[k*.928,H+.084,v+.011],.074,brass,gold,16);
   m.disc(k*.846,H+.004,.545,.107,.008,sea,wool,15);
   const turn=group('揭盅 '+k,setting,u+k*.217,lip+.017,v);
   const cover=model(group('锤纹银罩',turn,-k*.217,-.017,0),false);
   ring(cover,0,0,0,[[.214,0],[.218,.011],[.213,.028],[.199,.031],[.186,.102],[.15,.151],[.098,.184],[.051,.196],[.019,.199]],steel,gold,24);
   ring(cover,0,0,0,[[.203,0],[.201,.029],[.185,.098],[.147,.147],[.096,.18],[.053,.193],[.008,.196]],0xbfa180,gold,15);
   ring(cover,0,0,0,[[.219,.007],[.219,.016],[.214,.019]],brass,gold,22);
   cover.disc(0,.205,0,.041,.019,brass,gold,16);cover.disc(0,.224,0,.012,.032,shaft,gold,10);cover.end();
   const jewel=phong('封蜡 '+k,0xffffff,62,0x86795e),wax=model(group('选味釉珠',turn,-k*.217,.231,0),false);
   wax.bulb(0,0,0,.033,.024,.033,0xffffff,jewel);wax.end();
   const ok=new T.MeshBasicMaterial({color:brass}),band=model(group('就席灯环',turn,-k*.217,.193,0),false);
   band.disc(0,0,0,.045,.007,0xffffff,ok,16);band.end();
   locks.push({turn,jewel,ok,k});
   const set=[];
   for(let i=0;i<4;i++){
    const pod=group('第 '+(i+1)+' 款甜点与茶饮',setting);
    const pastry=model(group('手作甜品',pod,u,dish,v),false),cup=model(group('冰饮',pod,k*.846,H+.009,.545),false);
    sweet(pastry,i,k);flute(cup,i,k);pastry.end();cup.end();set.push(pod)
   }
   choices.push(set)
 }

 // The two halves of the moon are traced from an outer and an offset arc.
 function crescent(m,x,y,z,r,s,col,finish){
   const p=(t,v,b)=>{
    const a=PI*(.292+1.416*t),w=.006+t*(1-t)*1.406;
    return [x+s*r*(cos(a)+v*w),y+r*sin(a)*(1-.084*v*sin(t*PI)),z+b]
   };
   for(let n=0;n<33;n++){
    const a=n/33,b=(n+1)/33;
    for(let k of sg){
     m.face(p(a,0,.012*k),p(b,0,.012*k),p(b,1,.012*k),p(a,1,.012*k),col,finish);
     const i=k>0?1:0;
     m.face(p(a,i,-.012),p(b,i,-.012),p(b,i,.012),p(a,i,.012),col,finish)
    }
   }
 }
 // A foil star has creased triangular facets on each side.
 function star(m,x,y,z,r,c,s){
   const p=(i,b)=>[x+r*(i%2?.383:1)*sin(i*PI*.25),y+r*(i%2?.383:1)*cos(i*PI*.25),z+b];
   for(let j=0;j<8;j++){
    const q=[x,y,z+r*.244];
    m.face(p(j,0),p(j+1,0),q,q,c,s)
   }
 }
 // A telescoping display inside a lacquered, hinged jewel case. When
 // stowed the hull and two fruits fit below the velvet liner of the lid.
 const jewelZ=.638,boxY=H+.002;
 const box=group('双莓 · 月光匣',setting,0,boxY,jewelZ);
 const hatch=group('双莓 · 珐琅盖',box,0,.207,-.169);
 const boat=group('双莓 · 风帆',box),stage=group('双莓 · 升降座',box);
 const inlay=new T.MeshBasicMaterial({color:brass}),turners=[];
 const velvet=0x193842;
 function keepsake(){
  const a=model(box,false),b=model(hatch,false),m=model(boat,false),p=model(stage,false);
  oval(a,0,.001,0,.469,.027,.371,.048,brass,gold,4);
  a.panel(0,.026,0,.441,.013,.343,velvet,wool);
  for(let k of sg){
   a.panel(k*.213,.117,0,.022,.178,.352,sea,china);
   a.panel(0,.117,k*.165,.426,.177,.021,sea,china);
   for(let h of [.044,.194]){
    a.panel(k*.223,h,0,.007,.011,.346,brass,gold);
    a.panel(0,h,k*.176,.451,.012,.006,brass,gold)
   }
   a.pole([k*.113,.212,-.169],[k*.187,.212,-.169],.011,brass,gold,9);
   for(let j=0;j<3;j++)star(a,k*(.054+.052*j),.122,.177,.023-.004*j,brass,gold)
  }
  a.panel(0,.144,.185,.046,.082,.014,brass,gold);
  a.pole([0,.143,.19],[0,.143,.201],.013,deep,china,10);
  oval(b,0,.003,.167,.459,.032,.357,.028,dark,oak,4);
  b.panel(0,.038,.169,.427,.006,.322,sea,china);
  b.panel(0,-.003,.169,.413,.007,.313,velvet,wool);
  for(let k of sg){
   b.panel(k*.199,-.009,.167,.007,.006,.291,brass,gold);
   b.panel(0,-.009,.167+k*.143,.402,.006,.007,brass,gold)
  }
  for(let j=0;j<13;j++){
   const x=.163*(2*hash(j,9)-1),z=.167+.116*(2*hash(11,j)-1);
   if(hypot(x+.035,z-.176)>.108)starOnLid(b,x,z,.008+.012*hash(j,5))
  }
  function starOnLid(b,x,z,r){
   for(let k of sg)b.panel(x,-.009,z,r*.33,.007,2*r,brass,inlay,0,[0,k*.785,0])
  }
  b.disc(-.028,-.011,.178,.102,.004,brass,inlay,24);
  b.disc(.009,-.014,.197,.091,.004,velvet,wool,24);
  b.disc(0,.044,.17,.098,.008,brass,gold,24);
  b.disc(0,.051,.17,.088,.01,deep,china,24);
  for(let i=0;i<8;i++){
   const a=i*PI*.25;
   b.panel(.042*sin(a),.059,.17+.042*cos(a),.014,.006,.064,i%2?ice:brass,gold,0,[0,a,0])
  }
  // Plinth, stanchions and little blue wake, with no moving clip plane.
  p.disc(0,.5,0,.021,1,brass,gold,12);
  for(let k of sg)p.disc(k*.077,.5,0,.009,1,shaft,gold,7);
  m.disc(0,.007,0,.119,.014,sea,china,24);
  m.disc(0,.014,0,.119,.004,brass,inlay,24);
  const hull=(u,v,k)=>{
   const t=u*2-1,d=.061*pow(max(0,1-t*t),.627);
   return [.172*t*(.761+.239*v),.017+.028*v+.037*t**4,k*d*(.392+.608*v)]
  };
  for(let k of sg){
   cloth(m,18,(u,v)=>hull(u,v,k),k>0?0xf2cf8b:lace,gold);
   edge(m,14,u=>hull(u,1,k),.005,.005,ice,china);
   for(let i=0;i<6;i++){
    const x=(i-2.5)*.035;
    m.pole([x,.034,k*.044],[x,.034,k*.055],.004,sea,china,6)
   }
  }
  m.panel(0,.044,0,.241,.008,.091,dark,oak);
  for(const k of sg){
   const g=group(k===-1?'大草莓 · 心意':'大蓝莓 · 心意',boat,k*.055,.049,0);
   const d=model(g,false),isRed=k<0,c=isRed?red:blue;
   const f=isRed?[[.004,.001],[.024,.009],[.044,.045],[.045,.066],[.034,.088],[.01,.087]]:
     [[.009,.002],[.034,.011],[.045,.033],[.043,.057],[.03,.076],[.016,.081],[.005,.079]];
   ring(d,0,0,0,f,c,glaze,18);
   for(let i=0;i<7;i++){
    const a=i*TAU/7,tip=(q,h,v)=>[q*cos(a+v),h,q*sin(a+v)];
    const h=isRed?.089:.08,w=isRed?.043:.021;
    d.face([0,h,0],tip(.019,h-.003,-.42),tip(w,h+.012,0),tip(.019,h-.003,.42),isRed?leaf:deep,china)
   }
   if(isRed){
    for(let j=0;j<2;j++)for(let i=0;i<10;i++){
     const a=i*.628+.31*j;
     if(j&&cos(a)>.55)continue;
     const r=j?.045:.036;
     d.pole([r*sin(a),.029+.035*j,r*cos(a)],[(r+.001)*sin(a),.033+.035*j,(r+.001)*cos(a)],.0017,cloud,glaze,5)
    }
   }else d.disc(0,.083,0,.013,.006,0x152340,china,9);
   const eye=isRed?.057:.043;
   for(let s of sg){
    d.pole([.016*s,eye,.036],[.016*s,eye,.044],.0047,0x151a22,china,9);
    d.pole([.016*s-.001,eye+.001,.044],[.016*s-.001,eye+.001,.045],.0016,cloud,china,6);
    d.pole([.026*s,eye-.009,.033],[.026*s,eye-.009,.037],.005,0xf79a83,glaze,7)
   }
   d.pipe([[-.006,eye-.009,.044],[0,eye-.012,.046],[.006,eye-.009,.044]],.0011,0x2d1821,glaze,4,6);
   d.end();turners.push(g)
  }
  a.end();b.end();p.end();m.end()
 }
 // Luminous thread, two-colour enamel drops, and the hanging signature
 // behind both guests. Its crescent rocks down from the shade like a mobile.
 const mobile=group('晚风 · 悬月',shell,0,2.532,-1.412);
 const rim=new T.MeshBasicMaterial({color:0xb3915c,side:T.DoubleSide}),drops=[];
 function canopyMoon(m){
  const t=model(mobile,false);
  m.pole([0,2.532,-1.412],[0,2.826,-1.412],.015,brass,gold,6);
  m.pole([-.047,2.532,-1.412],[.047,2.532,-1.412],.031,shaft,gold,9);
  t.pole([0,0,0],[0,-.221,0],.012,brass,gold,7);
  crescent(t,0,-.465,0,.267,1,brass,rim);
  for(let j=-1;j<=1;j++){
   const u=.111+j*.108;
   star(t,u,-.449+.098*sin(2*j+.5),.04,.036+.019*(j+1),honey,rim);
  }
  t.end();
  for(let k of sg){
   for(let i=0;i<4;i++){
    const x=k*(.457+i*.288),h=2.303+.09*sin(2.31*i)-i*.111;
    const a=2.674+.226*cos(x*.867);
    m.pole([x,a,-1.439],[x,h,-1.439],.0045,brass,gold,5);
    m.pole([x,h+.04,-1.439],[x,h-.003,-1.439],.023,shaft,gold,8);
    const shade=new T.MeshBasicMaterial({color:0xb89066});
    const b=model(group('琉璃滴 '+k+'/'+i,shell,x,h,-1.439),false);
    ring(b,0,0,0,[[.001,-.143],[.048,-.116],[.061,-.077],[.021,-.012],[.01,0]],ice,shade,10);
    b.end();drops.push({shade,k,i})
   }
  }
 }
 // Additive falloff on a tiny radial texture; the flame mesh is still visible
 // in hard daylight. No extra scene lights, passes, timers or emitters.
 const N=48,haloData=new Uint8Array(N*N*4);
 for(let i=0;i<N*N;i++){
  const r=hypot((i%N+.5)/N-.5,(Math.floor(i/N)+.5)/N-.5)*2;
  haloData.set([255,255,255,Math.round(255*pow(max(0,1-r),3.4))],i*4)
 }
 const haloTex=new T.DataTexture(haloData,N,N,T.RGBAFormat);
 haloTex.magFilter=haloTex.minFilter=T.LinearFilter;haloTex.needsUpdate=true;
 const bloom=new T.SpriteMaterial({map:haloTex,transparent:true,blending:T.AdditiveBlending,color:0xff9e42,
   depthWrite:false,opacity:.613,toneMapped:false});
 const spill=new T.MeshBasicMaterial({map:haloTex,color:0xff9b42,transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0,toneMapped:false});
 const poolGlow=new T.Mesh(new T.PlaneGeometry(2.297,1.039),spill);
 poolGlow.position.set(0,H+.007,.373);poolGlow.rotation.x=-PI/2;show.add(poolGlow);
 function candle(m,x,y,z,h,rad,delay){
   const foot=rad*1.26;
   m.disc(x,y+.014,z,foot,.028,shaft,gold,13);
   ring(m,x,y,z,[[foot,.027],[.47*rad,.063],[.922*rad,.077],[.903*rad,.093]],brass,gold,13);
   m.disc(x,y+.084+h*.5,z,rad*.65,h,vanilla,china,15);
   ring(m,x,y,z,[[rad,.066],[rad,h+.136],[rad*.928,h+.136],[rad*.928,.068]],ice,frost,14);
   ring(m,x,y+h+.131,z,[[rad+.003,0],[rad+.003,.009],[rad-.003,.009]],brass,gold,13);
   const v=y+h+.08;
   m.pole([x,v,z],[x+.004,v+.027,z],.003,dark,oak,5);
   const g=group('晚风 · 烛焰',show,x,v+.02,z),b=model(g,false);
   ring(b,0,0,0,[[.003,0],[.016,.018],[.012,.044],[0,.079]],0xffd188,lit,9);
   ring(b,0,.002,.009,[[0,0],[.008,.012],[.001,.036]],0xfff8c5,lit,7);b.end();
   const halo=new T.Sprite(bloom);halo.position.set(0,.033,0);halo.scale.setScalar(.515);g.add(halo);
   const plane=new T.Mesh(new T.PlaneGeometry(.49,.372),spill);
   plane.rotation.x=-PI/2;plane.position.set(x,y+.011,z);show.add(plane);
   fire.push({g,delay,plane,halo})
 }
 function placeCandles(m){
  for(let k of sg){
   candle(m,k*.539,H+.005,.717,k<0?.125:.168,.066,k<0?.416:1.116);
   const u=k*1.23;
   m.disc(u,.148,-1.163,.158,.272,sea,china,15);
   m.disc(u,.289,-1.163,.169,.032,brass,gold,15);
   candle(m,u,.305,-1.163,.356,.109,k<0?.741:1.472);
   solid(u,-1.163,.318,.314,0,.818);
   // Two fresh blossoms caught at the clasp of each napkin ring.
   petals(m,k*.933,H+.139,.179,.046,k<0?0xe69374:0x97b2c7,k*.78)
  }
 }

 const build=model(shell,false),table=model(setting,false);
 pavilion(build);canopyMoon(build);
 for(let k of sg)settingFor(table,k);
 placeCandles(table);keepsake();
 build.end();table.end();
 const seatZ=-.845,seatX=.529,poses=sg.map(k=>[...W(k*seatX,chair,seatZ),A-k*.231]);
 const at=W(.152,0,1.973),duration=13.8;
 const unlit=new T.Color(0xcdaa79),spark=new T.Color(0xffeabf),seaGold=new T.Color(0xffcb7c),swatches=flavor.map(v=>new T.Color(v));
 let active=false;
 const station={id:4,title:'一叶双莓 · 晚风餐桌',place:'月澜湾观景酒店 · 14 楼望月台',
   cue:'一起选份甜点，揭开银罩，看看月光匣里藏着什么',at,range:1.625,poses,seated:true,
   options:['双莓挞与洛神茶','歌剧蛋糕与橙露','雪顶酥与青柠饮','抹茶卷与白桃露'],
   verb:'一起开盖',reveal:'这一叶小船，刚好载得下我们两个。',duration,views:5,
   enter(s){active=true;root.visible=setting.visible=true;update(s,0)},
   update,shot,leave
 };
 function update(s,dt){
  const e=s.elapsed>=0?s.elapsed:-1,t=Number.isFinite(s.time)?s.time:s.t||0;
  const ready=e>=0,round=s.round||0,reverse=round%2===1;
  // From the same authoritative elapsed time on either device, including
  // after a late join or a seek straight to the finale.
  show.visible=ready;
  const rise=S(6.969,9.566,e),moon=S(9.533,12.696,e);
  for(let j=0;j<2;j++){
   const pick=(s.pick[j]|0)&3,{k,jewel,turn,ok}=locks[j];
   for(let i=0;i<4;i++){
    const order=choices[j][i];order.visible=pick===i;
    // The drinks show the selection immediately. Skip all pastry batches
    // hidden by an opaque cloche until the release starts.
    order.children[0].visible=e>=1.91
   }
   const yes=!!s.ready[j]||ready;
   jewel.color.copy(swatches[pick]);jewel.emissive.copy(jewel.color).multiplyScalar(yes?.264:.102);
   ok.color.copy(yes?spark:unlit);
   // Counterbalanced hinge. The small pause is the catch releasing.
   const lead=reverse?1-j:j;
   const open=S(2.366+.263*lead,4.971+.263*lead,e),catchLift=S(1.943+lead*.263,2.266+lead*.263,e);
   turn.rotation.z=-k*(.047*catchLift+1.807*open+.059*sin(PI*open));
   const accent=S(10.073,11.717,e),near=S(9.16,10.69,e),lean=S(10.138,11.202,e)*(1-.84*S(12.067,13.369,e));
   const g=turners[j];
   g.rotation.set(0,-k*(near*.437-.27*accent),k*lean*.186,'YXZ');
   g.position.x=k*(.058+.003*rise+.003*lean);
   g.position.y=.049+.003*accent*sin(t*2.726+j*.901)
  }
  for(const f of fire){
   const delay=reverse?1.889-f.delay:f.delay;
   const w=S(delay,delay+.452,e),u=t*11+delay*7;
   f.g.visible=f.plane.visible=w>.001;
   f.g.scale.set(w,w*(1+.081*sin(u)+.074*sin(1.17*u)),w);
   f.g.rotation.z=w*(.092*sin(u*.76)+.062*cos(u*.391));
   f.halo.scale.setScalar(.546+.051*sin(u)+.037*sin(1.61*u))
  }
  const night=nightMix.value;
  flamePower.value=S(.464,2.347,e)*(.964+.024*sin(t*7)+.012*cos(t*16));
  spill.opacity=(.112+.224*night)*flamePower.value;
  bloom.opacity=.428+.352*night;
  boat.visible=stage.visible=e>=5.285;
  hatch.rotation.x=-1.973*S(5.292,7.338,e);
  inlay.color.copy(unlit).lerp(spark,S(6.211,7.771,e));
  const motion=t*1.472+round*.651,height=.034+rise*(.165+.004*sin(motion));
  boat.position.y=height;
  boat.rotation.set(.04*rise*sin(motion),rise*(.137*sin(motion*.749)+.038*(s.pick[1]-s.pick[0])),.043*rise*cos(motion));
  stage.position.y=.031;stage.scale.y=height-.017;
  mobile.visible=true;
  mobile.scale.setScalar(1);
  mobile.rotation.x=-1.433*(1-moon)+.076*moon*sin(motion);
  mobile.rotation.z=.047*moon*sin(motion*.885);
  rim.color.copy(unlit).lerp(seaGold,moon);
  for(const a of drops){
   const j=a.k<0?0:1;
   const progression=S(9.513+a.i*.623,10.661+a.i*.623,e);
   a.shade.color.copy(unlit).lerp(swatches[(s.pick[j]|0)&3],(s.ready[j]||ready)?.693:.212).lerp(spark,progression*(.762+.128*sin(motion+a.i)))
  }
 }
 function leave(){
  active=false;
  update({time:0,pick:[0,1],ready:[false,false],round:0,elapsed:-1},0);
  show.visible=false
 }
 function shot(s){
  const e=s.elapsed,slow=S(0,12.287,e),little=S(5.132,8.211,e);
  const aspect=cam.aspect||16/9;
  const multiplier=clamp((s.view===3?1.023:1.268)/aspect,1,2.57);
  const view=(x,y,z,a,b,c,fov)=>({eye:W(x,y,z),look:W(a,b,c),
   fov:multiplier===1?fov:2*Math.atan(Math.tan(fov*rad*.5)*multiplier)/rad});
  switch(s.view){
   case 1:return view(.038,1.681+little*.059,2.233,-.009,1.161,-.224,33.6);
   case 2:return view(.067,2.103,1.997,0,.881,.207,48.8);
   case 3:return view(.039+.032*little,1.611-little*.156,1.393,0,1.041+.071*little,.594,31.6);
   case 4:return view(.231,1.812,4.614,-.05,1.191,-.31,37.5);
   default:return view(.099-.22*slow,1.805+.059*slow,3.331-.318*slow,0,1.213-.018*slow,-.181,40.12)
  }
 }
 leave();root.visible=false;
 detailCallbacks.push((camera,q)=>{
   const p=camera.position,x=p.x-X,z=p.z-Z,y=p.y-Y,d=x*x+y*y+z*z;
   const f=q===0?.688:q===1?.863:1;
   root.visible=d<(63*f)**2&&(y>-.246||x*x+z*z>144);
   setting.visible=root.visible&&(d<(23*f)**2||active);
   if(!root.visible)return;
   if(!active)show.visible=false
 });
 MoonDate103.register(station);
 return {root,station}
})();
