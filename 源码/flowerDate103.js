// The two cut stems wind a single lantern. Local +Z faces the tea-court
// approach. The old fountain control, wedding arch and travel points stay put.
const FlowerDate103=(()=>{
 const saved=frame.clone();
 try{
  const X=-45.764,Y=1.943,Z=-49.122,pi=Math.PI,tau=2*pi,side=[-1,1];
  const {sin,cos,hypot,min,max,sqrt,pow}=Math;
  const at=(x,y,z)=>[X-x,Y+y,Z-z];
  const clamp01=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,x)=>{let u=clamp01((x-a)/(b-a));return u*u*(3-2*u)};
  const C=c=>new T.Color(c),color=(a,b,t)=>C(a).lerp(C(b),t);
  const {oak,brushed,plain,wool,hash,group,model}=R8;
  const cream=0xf3e8d2,metal=0xb28e59,rim=0xe2bb78,wood=0x755342,walnut=0x503c33,deep=0x284e4c,leaf=0x698d69;
  const root=R8.visibility(group('露庭 · 两枝花的回信',R8.root,X,Y,Z,pi),X,Y+1.56,Z,64);
  const close=R8.visibility(group('织纱、花器和垂枝',root),X,Y+1.5,Z,32);
  const rig=R8.visibility(group('露庭 · 双蕊花灯',root),X,Y+1.71,Z,22);
  const frameMesh=model(root,false),g=model(close,false);
  const pole=(m,a,b,r,c=metal,mat=brushed,n=7)=>m.pole(a,b,r,c,mat,n);
  const tube=(m,v,r,c=metal,mat=brushed,n=6)=>m.pipe(v,r,c,mat,n,max(9,v.length-1));
  const solid=(x,y,z,w,h,d,kind='flowerFrame',a=0)=>block(X-x,Z-z,w,d,a*180/pi,Y+y,Y+y+h,kind);
  function spin(m,x,y,z,pts,c,mat=plain,n=18){
    const h=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);
    m.primitive(h,x,y,z,1,1,1,c,mat);h.dispose()
  }
  // A shallow, bent ash roof with three curved portals. The soffit
  // and its top use the same laid-out points as the walkable skin.
  const top=(x,z)=>3.445-.421*pow(Math.abs(x)/2.064,2.14)+.076*cos((z+.993)*pi);
  const cap=Skins10.create(0,0,0,.146);
  for(let z of [-1.004,.031,1.066]){
    for(let k of side){
      const x=k*2.029,h=top(x,z);
      frameMesh.disc(x,h*.5,z,.061,h,wood,oak,12);
      frameMesh.disc(x,.099,z,.112,.198,deep,plain,12);
      for(let t of [.193,h-.115])frameMesh.disc(x,t,z,.079,.079,metal,brushed,12);
      solid(x,0,z,.179,h,.179);
      tube(frameMesh,[[x,2.391,z],[x-k*.034,2.674,z],[x-k*.16,2.897,z],[x-k*.53,top(x-k*.53,z)-.049,z]],.024,metal)
    }
    const p=(i,v,h)=>{const x=2.099*(i/12-1);return [x,top(x,z)+h,z+v]};
    for(let i=0;i<24;i++){
       const a=p(i,-.055,.064),b=p(i+1,-.055,.064),c=p(i+1,.055,.064),d=p(i,.055,.064);
       const e=p(i,-.055,-.095),f=p(i+1,-.055,-.095),j=p(i+1,.055,-.095),l=p(i,.055,-.095);
       frameMesh.face(a,b,c,d,wood,oak);frameMesh.face(e,l,j,f,metal,brushed);
       frameMesh.face(d,c,j,l,0x977453,oak);frameMesh.face(a,e,f,b,0x977453,oak);
       if(!i)frameMesh.face(a,d,l,e,metal,brushed);
       if(i===23)frameMesh.face(b,c,j,f,metal,brushed);
       cap(at(...a),at(...b),at(...c),at(...d))
    }
  }
  const slats=Skins10.create(0,0,0,.084);
  for(let i=-8;i<=8;i++){
     const x=i*.249;
     for(let j=0;j<2;j++){
       const a=-1.004+j*1.035,b=a+1.035;
       const p=(z,w,h)=>[x+w,top(x,z)+h,z];
       const u=p(a,-.043,.116),v=p(a,.043,.116),w=p(b,.043,.116),o=p(b,-.043,.116);
       const low=[p(a,-.043,.033),p(a,.043,.033),p(b,.043,.033),p(b,-.043,.033)];
       const up=[u,v,w,o];
       for(let t=0;t<4;t++)frameMesh.face(up[t],up[(t+1)%4],low[(t+1)%4],low[t],wood,oak);
       frameMesh.face(u,v,w,o,0xb68b64,oak);frameMesh.face(...low,i%4?0x976e51:metal,i%4?oak:brushed);
       slats(...up.map(p=>at(...p)))
     }
  }
  for(let k of side){
     const x=k*1.99;
     frameMesh.panel(x,.178,.017,.18,.35,2.014,deep,plain);
     frameMesh.panel(x,.367,.017,.19,.031,2.041,metal,brushed);
     solid(x,0,.018,.239,2.964,2.042,'screen');
     // A double tube with a light socket at the top carries each bowl.
     const u=k*1.182,z=.341;
     spin(frameMesh,u,0,z,[[0,0],[.247,0],[.258,.036],[.222,.082],[.153,.121],[.092,.586],[.202,.652],[.211,.713],[0,.713]],deep,plain,22);
     frameMesh.disc(u,.724,z,.279,.045,metal,brushed,20);
     frameMesh.disc(u,.752,z,.271,.013,cream,plain,20);
     spin(frameMesh,u,.759,z,[[.085,0],[.146,.064],[.166,.126],[.15,.17],[.068,.219],[.061,.264],[.076,.276],[.068,.288],[.049,.288],[.046,.21]],k===-1?0xb56854:0x42888a,plain,24);
     frameMesh.disc(u,1.018,z,.071,.018,rim,brushed,16);
     solid(u,0,z,.568,1.075,.568,'counter');
     for(let j=0;j<5;j++){
       const a=j*tau/5;
       pole(g,[u+.179*cos(a),.111,z+.179*sin(a)],[u+.109*cos(a+.319),.582,z+.109*sin(a+.319)],.007,rim,brushed,4)
     }
     // Split ivory collars and two coiled lengths of florist's wire.
     for(let j=0;j<3;j++){
       const ring=new T.TorusGeometry(.049,.004,4,18);
       g.primitive(ring,u+.169*k,.767+j*.009,z+.101,1,1,1,j===2?rim:metal,brushed,[pi/2,0,0]);ring.dispose()
     }
     const q=v=>[u+k*v*.114,.773,z-.225+v*.114];
     pole(g,q(0),q(1),.007,metal,brushed,5);
     const [a,h,b]=q(0);
     pole(g,[a,h,b],[a-k*.064,h,b-.022],.008,walnut,oak,5)
  }
  // The textile gently bows into a recess. It is fixed to a high rail and
  // held down by a bronze hem, not by a solid white wall behind the couple.
  frameMesh.panel(0,.056,-1.032,4.027,.112,.129,wood,oak);
  frameMesh.panel(0,.128,-1.032,3.982,.028,.141,metal,brushed);
  solid(0,0,-1.026,4.023,1.071,.242,'rail');
  for(let k of side){
     solid(1.316*k,1.071,-1.026,1.366,1.989,.242,'screen');
     pole(frameMesh,[k*1.469,.105,-1.12],[k*1.469,1.049,-1.12],.029,metal)
  }
  pole(frameMesh,[-2.023,1.046,-1.12],[2.023,1.046,-1.12],.029,metal);
  for(let h of [.394,.731])pole(frameMesh,[-2.023,h,-1.12],[2.023,h,-1.12],.008,metal,brushed,4);
  for(let k of side)for(let j of [0,1]){
     const x=k*(1.763-.103*j),z=.863-1.362*j;
     spin(frameMesh,x,0,z,[[.139,0],[.166,.053],[.203,.369],[.188,.463],[.158,.465],[.154,.404],[0,.398]],j===1?cream:0x678e82,plain,13);
     solid(x,0,z,.386,.819,.39,'planter');
     for(let i=0;i<14;i++){
       const a=i*2.4+.314*j,h=.265+.314*hash(i,1),r=.156+.133*hash(i,5);
       const p=(t,w)=>[x+r*sin(a)*t+w*cos(a),.416+h*(1.53*t-.71*t*t)+Math.abs(w)*.43,z+r*cos(a)*t-w*sin(a)];
       for(let s of side){
          g.face(p(0,0),p(.324,.057*s),p(.701,.049*s),p(.507,0),s>0?leaf:0x476e58,plain);
          g.face(p(.507,0),p(.701,.049*s),p(1,0),p(.82,0),s>0?0x749065:0x456951,plain)
       }
     }
  }
  const choices=[
    {name:'栀子',hue:0xffefd0,rim:0xfff9f2,heart:0xffb635,n:6,inner:5,w:.462,bow:.284},
    {name:'山茶',hue:0xd65a61,rim:0xffb9a0,heart:0xf6c058,n:8,inner:7,w:.419,bow:.417},
    {name:'鸢尾',hue:0x6852b7,rim:0xcbbdff,heart:0xf1bd53,n:3,inner:3,w:.411,bow:.201},
    {name:'金盏',hue:0xf58e29,rim:0xffdc75,heart:0x804016,n:14,inner:9,w:.185,bow:.171}
  ];
  const blossomTone=[C(0xffe3c3),C(0xdde7fb)];
  const clock={value:0},light={value:0},active={value:new T.Vector2()},drawnBack={value:0};
  const warm=[{value:0},{value:0}];
  // A moving pair of botanical gobos projects over the folded weave and
  // across the limestone approach. The highlights travel with the lanterns.
  const uniforms={
    fdDraw:drawnBack,fdClock:clock,fdShow:light,fdOn:active,fdEvening:nightMix,fdA:{value:blossomTone[0]},fdB:{value:blossomTone[1]},
    fdN:{value:new T.Vector2(6,3)},fdReadyA:warm[0],fdReadyB:warm[1]
  };
  const botanical=`
    uniform float fdClock,fdShow,fdEvening,fdReadyA,fdReadyB;
    uniform vec2 fdOn;
    uniform vec3 fdA,fdB;
    uniform vec2 fdN;
    varying vec3 leafP,leafN;
    float oval(vec2 p,vec2 width){
      return 1.-smoothstep(.72,1.04,length(p/width));
    }
    float floral(vec2 c,float n,float a){
      float r=length(c);
      float phi=atan(c.y,c.x+.00001)+a;
      float edge=.27+.238*pow(.5+.5*cos(phi*n),.519);
      float petal=1.-smoothstep(edge-.028,edge+.034,r);
      float stem=1.-smoothstep(.009,.035,abs(c.x-.129*sin(4.*c.y)));
      stem*=smoothstep(-1.34,-1.08,c.y)*(1.-smoothstep(-.41,-.14,c.y));
      vec2 x=c-vec2(.077,-.657),y=c-vec2(-.133,-.904);
      float leaves=oval(vec2(.79*x.x+.615*x.y,.79*x.y-.615*x.x),vec2(.272,.067))
        +oval(vec2(.79*y.x-.615*y.y,.79*y.y+.615*y.x),vec2(.216,.075));
      return min(1.,max(petal,stem)+leaves);
    }
    vec2 flowerShade(vec2 p){
       float t=fdClock;
       vec2 a=vec2(.81+.537*sin(t*.87),.185*cos(t*1.13));
       vec2 b=vec2(-.98+.526*cos(t*.82),.337*sin(t*.79));
       return vec2(floral((p-a)*.892,fdN.x,t*.332),floral((p-b)*.986,fdN.y,-t*.291));
    }
  `;
  const vsh=`
    varying vec3 leafP,leafN;
    void main(){
      leafP=position;leafN=normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  const out=`
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`;
  const drawnSilk='uniform float fdDraw,fdClock;\n'+vsh.replace('vec4(position,1.)','vec4(gathered,1.)').replace('leafP=position;',`
       vec3 gathered=position;
       if(position.z<-.881&&abs(position.x)<1.974){
          float belly=sin(3.14159*clamp((position.y-.158)/3.256,0.,1.));
          float shift=belly*belly*(.583+.078*sin(fdClock*1.243+position.y));
          gathered.x+=sign(position.x)*shift*fdDraw*(1.-abs(position.x)/1.98);
       }
       leafP=position;
    `);
  const silk=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms,vertexShader:drawnSilk,fragmentShader:botanical+`
   void main(){
     vec2 p=vec2(leafP.x+leafP.z*.85,leafP.y);
     float n=.48+.43*abs(dot(normalize(leafN),normalize(vec3(.6,.4,.9))));
     vec2 w=p*vec2(153.,121.);
     vec2 weave=cos(6.28318*w)*(1.-smoothstep(vec2(.165),vec2(.53),fwidth(w)));
     vec2 f=flowerShade(p-vec2(0.,1.86));
     float beams=fdShow*(.738+.262*cos(3.41*leafP.y+2.21*p.x-fdClock*.819));
     vec3 base=mix(vec3(.782,.696,.53),vec3(.526,.641,.581),smoothstep(.17,1.84,p.y));
     vec3 petal=mix(fdA,fdB,smoothstep(-.081,.322,leafP.x));
     vec3 c=base*n*(1.-.679*fdEvening)+(.023*weave.x+.016*weave.y);
     c+=beams*(.19+.209*fdEvening)*mix(vec3(1.,.78,.471),petal,.482);
     c*=1.-.469*min(1.,f.x+f.y)*fdShow;
     float trim=1.-smoothstep(.011,.027,min(abs(leafP.y-.242),abs(leafP.x)-.033));
     c=mix(c,vec3(.67,.38,.16),trim);
     gl_FragColor=vec4(max(c,vec3(.013)),.564+.186*n+.07*fdShow);
  `+out});
  const ground=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,vertexShader:vsh,fragmentShader:botanical+`
   void main(){
      vec2 p=leafP.xz;
      vec2 f=flowerShade(vec2(p.x,p.y-.83));
      float penumbra=1.-smoothstep(1.52,1.989,abs(p.x));
      penumbra*=smoothstep(-.993,-.723,p.y)*(1.-smoothstep(1.67,2.35,p.y));
      float toes=oval(vec2(abs(p.x)-.397,p.y+.034),vec2(.304,.217))*mix(fdOn.x,fdOn.y,step(0.,p.x));
      float pots=oval(vec2(abs(p.x)-1.182,p.y-.341),vec2(.41,.397));
      float fold=.25*smoothstep(.721,1.116,max(abs(p.x)/1.691,-p.y));
      float shadow=min(.85,.27*toes+.53*pots+fold+.383*fdShow*max(f.x,f.y));
      vec3 col=vec3(.076,.047,.021);
      float beam=1.-smoothstep(.011,.078,abs(p.y-1.272-.34*cos(p.x*2.063-fdClock)));
      float bounce=fdShow*(.125+.085*beam+.11*fdEvening)*(1.-shadow);
      vec3 light=mix(fdA,fdB,smoothstep(-1.,1.,p.x));
      float cups=fdReadyA*oval(p-vec2(-1.182,.341),vec2(.564,.536))
                 +fdReadyB*oval(p-vec2(1.182,.341),vec2(.564,.536));
      bounce+=.196*cups;
      float a=shadow+bounce;
      gl_FragColor=vec4((shadow*col+bounce*(.45*light+vec3(.631,.478,.23)))/max(.0001,a),a*penumbra);
  `+out});
  // Individual folds are actual pleated meshes. A hand-sewn weighted
  // border and a small repeating hem finish both exposed edges.
  const shroud=model(rig,false);
  function fold(wide,p,n){
     const rows=7;
     for(let j=0;j<n;j++)for(let i=0;i<rows;i++){
       const t=j/n,q=(j+1)/n,a=i/rows,b=(i+1)/rows;
       shroud.face(p(t,a),p(q,a),p(q,b),p(t,b),cream,silk)
     }
     for(let u of [0,1]){
       if(wide&&u===0)continue;
       const path=Array.from({length:rows+1},(_,j)=>p(u,j/rows));
       tube(g,path,.012,wide?rim:metal,brushed,5)
     }
     for(let i=0;i<n;i++)shroud.face(p(i/n,0),p((i+1)/n,0),p((i+1)/n,.014),p(i/n,.014),0xd6b886,brushed)
  }
  for(let k of side){
     fold(true,(u,v)=>{
       const x=k*(.032+u*1.937);
       const bend=.069*cos(16*pi*u+.475*v+.38*sin(pi*v));
       return [x,.158+(top(x,-1.004)-.26)*v,-1.015+bend+.033*sin(pi*v)]
     },40);
     fold(false,(u,v)=>{
       const z=-.913+1.819*u;
       return [k*(1.981+.066*sin(14*pi*u+.47*v)),.391+v*(top(1.99,z)-.537),z]
     },35);
     // Gilded hanging tracks carry the gathered side drapes and pendants.
     tube(frameMesh,[[2.01*k,2.91,-1.012],[2.01*k,2.836,.026],[2.01*k,2.91,1.055]],.033,wood,oak,7);
     for(let j=0;j<6;j++){
       const z=-.83+j*.341;
       pole(g,[k*2,2.811,z],[k*2,2.974,z],.011,rim,brushed,5)
     }
  }
  shroud.face([-1.98,.008,-.982],[-1.98,.008,2.386],[1.98,.008,2.386],[1.98,.008,-.982],cream,ground);
  shroud.end();
  // Twining halves meet behind the central bud. Small floor sockets
  // deliver a travelling wave along the brass stems.
  const chain=[],lamps=[];
  const centre=[0,2.467,-.562];
  function leafAt(m,a,r,angle,y,colour){
     const p=(u,v)=>[a[0]+r*(u*cos(angle)-v*sin(angle)),a[1]+r*(y*u+.227*sin(pi*u)-.273*Math.abs(v)),a[2]+r*(u*sin(angle)+v*cos(angle))];
     for(let k of side){
        m.face(p(0,0),p(.312,.186*k),p(.694,.17*k),p(.49,0),colour,plain);
        m.face(p(.49,0),p(.694,.17*k),p(1,0),p(.852,0),k===1?0x8fa66d:leaf,plain)
     }
  }
  const stemPath=(k,t)=>[k*(1.182+.367*sin(t*pi)-1.182*t*t),.928+1.52*t+.311*sin(pi*t),.341-.903*t-.426*sin(t*pi)];
  for(let k of side){
     const path=Array.from({length:20},(_,i)=>stemPath(k,i/19));
     tube(g,path,.019,0xb18c59,brushed,6);
     for(let j=0;j<18;j++){
        const a=stemPath(k,(j+.35)/18);
        leafAt(g,a,.125+.071*hash(j,3),j*2.718,.69,j%2?0x527765:0x98a865);
        chain.push({k,t:j/18,a})
     }
     // Cascades run from back to front on the two outer tracks. Tiny
     // ivory buds sit on curved side branches even between performances.
     for(let j=0;j<9;j++){
       const z=-.807+j*.212,h=1.257+.726*hash(j,k+2)+.38*sin(j*.473+.35);
       const x=k*(1.715+.13*cos(j*1.365)),y=top(x,z)-.046;
       const end=[x,h,z],start=[k*1.873,y,z];
       const p=t=>[mix(start[0],end[0],t)+k*.067*sin(t*tau),mix(y,h,t),z+.075*sin(pi*t)];
       pole(g,start,[2.01*k,2.888,z],.011,metal,brushed,5);
       tube(g,Array.from({length:7},(_,i)=>p(i/6)),.009,0xa2885a,brushed,4);
       for(let i=1;i<=5;i++){
         const b=p(i/6);
         leafAt(g,b,.131+.085*hash(j,i),j*1.728+i*2.671,-.576,i%2?0x4b7651:0x95a46f);
         if(i%2){
           let c=[b[0]-.073*k,b[1]-.065,b[2]+.016];
           pole(g,b,c,.006,0x6b8051,plain,4);
           spin(g,c[0],c[1]-.059,c[2],[[.022,0],[.042,.034],[0,.07]],i===1?cream:0xedc59e,plain,6)
         }
       }
       lamps.push({k,p:end,t:j/8,r:.116+.054*hash(j,32)})
     }
  }
  pole(g,[0,3.504,-.562],centre,.022,rim,brushed,9);
  g.disc(0,2.88,-.562,.048,.227,metal,brushed,9);
  frameMesh.disc(0,3.484,-.562,.082,.107,metal,brushed,11)
  frameMesh.end();g.end();
  // Bent blades share one indexed surface per species. The hinge is
  // local to the receptacle. Opening rotates each blade around the living
  // base, retaining the vein, curl and scallop all the way to the tip.
  function blade(id,coarse=false){
    const info=choices[id],xyz=[],cols=[],ix=[];
    const w=coarse?2:6,h=coarse?4:7;
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
       const u=i*2/w-1,v=j/h,r=sin(pi*v);
       let edge,pad,turn;
       if(id===0){edge=.063+.833*pow(r,.68)+.141*v;pad=.024*u*v;turn=.125*v*v*u}
       else if(id===1){edge=.049+1.013*pow(sin(v*2.71),.777);pad=-.088*u*u*v*v;turn=.013*u*v}
       else if(id===2){edge=.062+.318*r+.773*pow(sin(v*2.48),5);pad=.076*cos(5.14*u)*pow(v,3);turn=.159*u*u*v}
       else{edge=.075+.713*pow(sin(v*2.51),.672);pad=-.048*pow(v,4)*(cos(u*6.28)+1);turn=.05*u*u*v}
       xyz.push(info.w*u*edge,v+pad,-info.bow*v*v+.106*r-.114*r*u*u+turn);
       const c=C(0xffffff).multiplyScalar(.39+.49*v+.117*(1-u*u));
       if(i===w/2)c.lerp(C(0xffdf92),id===2?.61:.204);
       if(i===0||i===w)c.multiplyScalar(.812);
       if(j===1)c.multiplyScalar(.737);
       if(j===h)c.lerp(C(0xffffff),.438);
       cols.push(c.r,c.g,c.b);
       if(i&&j){const k=j*(w+1)+i;ix.push(k-w-2,k-1,k,k-w-2,k,k-w-1)}
    }
    const mesh=new T.BufferGeometry();mesh.setIndex(ix);
    for(let [name,data] of [['position',xyz],['color',cols]])mesh.setAttribute(name,new T.Float32BufferAttribute(data,3));
    mesh.computeVertexNormals();return mesh
  }
  const nectar=new T.MeshBasicMaterial({toneMapped:false});
  const flower=R8.phong('暖瓷 · 花瓣',0xffffff,28,0x423228,{vertexColors:true});
  flower.customProgramCacheKey=()=>'two-stems-soft-103';
  flower.userData.islandLight=true;
  flower.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{fdShow:light,fdEvening:nightMix});
      s.fragmentShader='uniform float fdShow,fdEvening;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
       #include <lights_fragment_end>
       float vein=.113+.492*fdShow+.167*fdEvening;
       reflectedLight.indirectDiffuse+=diffuseColor.rgb*vein;
       reflectedLight.directSpecular*=.45;
      `)
  };
  const pools=[];
  function pool(name,geo,material,capacity){
      const b=new T.InstancedMesh(geo,material,capacity);
      b.count=0;b.frustumCulled=false;b.name=name;
      b.instanceMatrix.setUsage(T.DynamicDrawUsage);
      b.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3);
      b.instanceColor.setUsage(T.DynamicDrawUsage);
      rig.add(b);pools.push(b);return b
  }
  const species=choices.map((q,i)=>pool(q.name+' · 瓷瓣',blade(i),flower,80));
  const trailing=choices.map((q,i)=>pool(q.name+' · 花穗',blade(i,true),flower,128));
  const centres=pool('琥珀花托',new T.SphereGeometry(1,8,5),nectar,26);
  const dew=pool('花药与引光点',new T.OctahedronGeometry(1),nectar,144);
  const shaft=pool('剪枝',new T.CylinderGeometry(1,1,1,7),R8.phong('鲜花梗',0x668157,24,0x2a2821),2);
  const leafRig=new T.Object3D(),piece=new T.Object3D(),M=new T.Matrix4();
  function put(batch,local,colour){
    const n=batch.count++;
    local.updateMatrix();
    batch.setMatrixAt(n,local===leafRig?local.matrix:M.multiplyMatrices(leafRig.matrix,local.matrix));
    batch.setColorAt(n,colour)
  }
  function globe(batch,x,y,z,a,b,c,colour){
    piece.position.set(x,y,z);piece.scale.set(a,b,c);
    piece.rotation.set(0,0,0);put(batch,piece,colour)
  }
  function fan(type,ring,count,r,amount,angle,bright,source){
     const flowerInfo=choices[type],batch=(r<.179?trailing:species)[type];
     for(let j=0;j<count;j++){
        const az=angle+j*tau/count,l=r*(1+.048*cos(az*5.3));
        const twist=ring===0?.088:.261;
        const out=type===2?(ring===0?1.948:.944):type===3?1.413:1.52;
        const a=.169+.089*ring+amount*(out-.389*ring+.048*sin(az*5));
        // A bevelled petal curves outwards before the base relaxes.
        piece.position.set(r*.053*sin(az),.034*r*ring,r*.053*cos(az));
        piece.rotation.set(a,az,twist*(1+.34*sin(az)),'YXZ');
        piece.scale.set(l*(ring?.843:1)*(.495+.505*amount),l,l);
        const tint=color(flowerInfo.hue,flowerInfo.rim,.087+ring*.398+.139*(1+sin(az*2.32)));
        if(source)tint.lerp(source,.212);
        tint.multiplyScalar(.917+.189*bright);put(batch,piece,tint)
     }
  }
  function rosette(p,kind,amount,bearing,twist,r,glow,form,other){
    const q=choices[kind],count=form===0?min(q.n,7):q.n;
    leafRig.position.set(...p);leafRig.scale.setScalar(1);
    leafRig.rotation.set(bearing,0,twist,'ZXY');leafRig.updateMatrix();
    fan(kind,0,count,r,amount,.187,glow);
    if(form){
       const next=other??kind;
       fan(next,1,choices[next].inner,r*.816,amount,pi/count,glow);
       if(form===2)fan(kind,2,5,r*.496,amount,.312,glow,blossomTone[1])
    }
    const h=r*(form?.196:.231),flare=glow*(.794+.142*amount);
    const tint=color(q.heart,0xfff0b8,.659*flare);
    globe(centres,0,h*.47,0,h,.761*h,h,tint);
    if(form)for(let j=0;j<11;j++){
       const a=j*tau/11,u=h*(.81+.24*sin(j*6.3));
       globe(dew,u*sin(a),h*(1+.337*sin(j*2.4)),u*cos(a),.18*h,.296*h,.18*h,color(0xe5a442,0xfff7bf,flare))
    }
  }
  // A pair of small glass-winged messengers. Hinges are at the thorax;
  // the long forewing and the scalloped hindwing flap at different rates.
  const butterflies=[];
  function butterfly(index){
     const insect=group('信使 '+(index+1),rig),body=model(insect,false),wings=[];
     const dye=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
     pole(body,[0,-.058,0],[0,.051,0],.009,0x493c32,plain,7);
     body.bulb(0,.061,0,.014,.014,.015,walnut,plain);
     for(let k of side){
       tube(body,[[0,.053,0],[k*.018,.106,.004],[k*.038,.12,.012]],.002,metal,brushed,4);
       for(let j=0;j<2;j++){
          const wing=group('翅',insect),b=model(wing,false);
          const end=(t,r)=>{
            const a=(j?-.907:.671)+(t-.5)*(j?1.814:1.396);
            const q=(.022+.159*pow(max(0,sin(pi*t)),.57))*(j?.778:1)*(1+.046*cos(t*7*pi));
            return [k*r*q*cos(a),r*q*sin(a)+.021-j*.034,.026*r*r+.013*sin(3.2*t)*r]
          };
          for(let n=0;n<15;n++){
            const a=n/15,e=(n+1)/15;
            b.face(end(a,.041),end(a,.86),end(e,.86),end(e,.041),n%3?0xffead4:0xc0987d,dye);
            b.face(end(a,.86),end(a,1),end(e,1),end(e,.86),0x674436,plain);
            if(n%3===1){
              const u=end(a,.791);
              pole(b,u,[u[0],u[1],u[2]+.007],.007,0xffdf91,plain,6)
            }
          }
          b.end();wings.push({wing,k,j})
       }
     }
     body.end();insect.visible=false;
     butterflies.push({insect,dye,wings,index})
  }
  butterfly(0);butterfly(1);
  function courier(i,t,wave,q){
    const {insect,dye,wings}=butterflies[i];
    const k=i?1:-1,u=ease(8.41+i*.363,14.497+i*.296,t);
    insect.visible=t>=8.39+i*.363;
    if(!insect.visible)return;
    const rise=sin(pi*u),flutter=wave*1.891+i*2.997;
    const a=twigs[i],b=twigs[1-i];
    const x=mix(a[0],b[0],u)+k*.463*sin(tau*u)*rise;
    const y=mix(a[1],b[1],u)+.174+rise*(.975+i*.318+.109*sin(3*pi*u));
    const z=mix(a[2],b[2],u)+.092+rise*(.233+.269*k+.085*sin(9*u));
    insect.position.set(x,y+.013*sin(flutter)*rise,z);
    insect.scale.setScalar(ease(8.39+i*.363,8.917+i*.363,t)*(.897+.14*rise));
    insect.rotation.set(.076+.359*u,k*(.153+.498*rise),k*(.317+.506*sin(tau*u)));
    const flap=.408+(.16+.662*rise)*sin(4.94*flutter+q*.76);
    for(let {wing,k,j} of wings)wing.rotation.y=k*(j?.874*flap+.091:flap);
    dye.color.copy(blossomTone[i]).lerp(C(0xffeedb),.291)
  }
  const twigs=[[],[]],white=C(0xffffff),seatedAt=[-1,-1];
  function draw(s,idle=false){
    const t=idle?-1:s.elapsed,show=t>=0,phase=show?min(t,16):0;
    const wave=idle?0:(Number.isFinite(s.time)?s.time:s.t)%(tau*1000),q=idle?0:s.round;
    active.value.set(!idle&&(s.paired||s.seat===0)?1:0,!idle&&(s.paired||s.seat===1)?1:0);
    clock.value=wave;
    light.value=show?ease(1.09,6.947,phase):0;
    drawnBack.value=show?ease(6.44,12.93,phase):0;
    for(let b of pools)b.count=0;
    for(let i=0;i<2;i++){
       const k=i?1:-1,j=s.pick[i],ready=s.ready[i];
       const row=choices[j];blossomTone[i].set(row.hue);
       warm[i].value=ready?1:0;
       const x=k*1.182,depth=.341;
       if(!ready||idle)seatedAt[i]=-1;
       else if(seatedAt[i]<0)seatedAt[i]=s.t;
       const settle=ready?ease(0,.587,max(s.t-seatedAt[i],phase)):0;
       const h=1.271+.197*(1-settle)+.012*(1-ease(3,5,phase))*sin(wave*1.8+k);
       const p=twigs[i];p[0]=x;p[1]=h;p[2]=depth;
       leafRig.position.set(x,(1.006+h)*.5,depth);leafRig.scale.set(.009,h-1.006,.009);
       leafRig.rotation.set(0,0,0);put(shaft,leafRig,white);
       const close=ready?.776+.206*settle:idle?.671:.773+.073*sin(wave*1.34);
       rosette(p,j,close,1.031,k*.121,.247,ready?1:.28,1);
    }
    uniforms.fdN.value.set(choices[s.pick[0]].n,choices[s.pick[1]].n);
    leafRig.position.set(0,0,0);leafRig.rotation.set(0,0,0);leafRig.scale.setScalar(1);leafRig.updateMatrix();
    for(let {k,t:u,a} of chain){
       const i=k===1?1:0,sweep=show?ease(u*2.507,u*2.507+.537,phase):0;
       const y=warm[i].value;
       const r=.014+.005*y+.009*sweep;
       globe(dew,...a,r,r,r,color(0xba8a4f,0xffefa4,.027+.511*y+.431*sweep))
    }
    for(let {k,p,t:u,r} of lamps){
       const j=k===1?1:0;
       const delay=2.071+u*3.559+.231*j,open=show?ease(delay,delay+1.561,phase):0;
       rosette(p,s.pick[j],.177+.862*open,2.227-.418*open+.081*sin(wave+u*4),k*(.406+.134*cos(wave*.819+u*4)),r,open,0)
    }
    const opening=show?ease(4.93,8.423,phase):0;
    const first=q%2?1:0;
    rosette(centre,s.pick[first],.147+.864*opening,1.213+.263*opening,
      .043*sin(wave*.69)+opening*.581,.417+.287*opening,opening,2,s.pick[1-first]);
    for(let j=0;j<2;j++)courier(j,t,wave,q);
    for(let b of pools){
      b.visible=b.count>0;
      if(!b.visible)continue;
      for(let a of [b.instanceMatrix,b.instanceColor]){
        a.clearUpdateRanges?.();a.addUpdateRange?.(0,a.itemSize*b.count);a.needsUpdate=true
      }
    }
  }
  const idle={pick:[1,2],ready:[false,false],elapsed:-1,round:0,time:0};
  function reset(){draw(idle,true)}
  function shot(s){
    const t=max(0,s.elapsed),rise=ease(2.4,7.82,t),returning=ease(11.37,15.53,t);
    const stride=rise-returning;
    const flight=ease(8.27,10.876,t)*(1-ease(12.64,14.41,t));
    const aspect=typeof innerWidth==='number'?innerWidth/max(1,innerHeight):16/9;
    function compose(x,y,z,u,h,d,angle,halfWidth){
      z=max(z,.39+halfWidth/(1.078*max(aspect,.39)));
      const fov=min(95,max(angle,360/pi*Math.atan(halfWidth/(aspect*hypot(x-u,z-d)))));
      return {eye:at(x,y,z),look:at(u,h,d),fov}
    }
    if(s.view===1)return compose(.378-.612*rise,1.559+.116*stride,2.816+.271*stride+.467*flight,0,1.464+.183*stride+.204*flight,-.041,39+9.7*flight,1.721);
    if(s.view===2)return compose(1.476-.436*rise,2.013+.335*rise,4.846,0,1.563,-.074,49,2.357);
    if(s.view===3)return compose(-1.108+.29*stride,1.293,3.52,0,1.657+.126*stride+.11*flight,-.149,47+4.5*flight,1.822);
    return compose(-.397+.694*rise-.226*returning,1.522+.236*stride,4.043-.324*stride,
      0,1.484+.113*stride+.075*flight,-.094,49.06,1.744)
  }
  const spec={
    id:3,title:'两枝花的回信',place:'露庭花廊 · 喷泉东南角',
    cue:'和我各插一枝花，等一封从花蕊飞来的回信。',
    at:at(0,0,.836),range:1.343,
    poses:[[...at(-.476,0,0),-pi+.183],[...at(.476,0,0),pi-.183]],seated:false,
    options:choices.map(x=>x.name),verb:'插花点灯',duration:16,views:4,
    reveal:'你的花里飞出一只蝶，偏偏停在了我的花上。',
    enter(s){root.visible=close.visible=rig.visible=true;seatedAt.fill(-1);draw(s)},update(s,dt){draw(s)},shot,leave(){reset()}
  };
  reset();
  MoonDate103.register(spec);
  return {root,spec}
 }finally{frame.copy(saved)}
})();
