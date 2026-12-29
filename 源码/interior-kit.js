// In-room direct and diffuse transfer. Coordinates follow the six terraces;
// louvres, sheers, ceiling coves, window bounce and night levels remain local.
const Haven=(()=>{
 const {group,model,phong,wool,travertine,plain,brushed,oak,softGlass,shadedGlass,luminous,canvasTexture,printOn}=R8;
 const light={value:Array.from({length:6},()=>new T.Vector4(.81,0,.35,0))};
 const shadeCode=`
    vec3 roomP=ambientSpot;
    if(roomP.y>12.9&&roomP.y<50.3&&roomP.x< -131.1&&roomP.x> -168.72&&roomP.z> -66.13&&roomP.z< -29.1){
     float storey=clamp(floor((roomP.y-13.76)/6.),0.,5.);
     float deckZ=-31.45-3.51*storey;
     float rightRoom=step(-158.18,roomP.x);
     vec3 p=roomP-vec3(-162.68+9.*rightRoom,14.+6.*storey,deckZ);
     bool suite04=(storey==2.&&rightRoom>.5&&roomP.x< -148.96);
     bool residence=(storey==1.||storey==2.||storey==4.)&&p.z> -8.74&&p.z<.22&&abs(p.x)<4.49;
     vec4 style8=vec4(.73,0.,0.,0.);
     if(residence){
       int fIndex=int((storey<1.5?0.:storey<2.5?2.:4.)+rightRoom+.1);
       style8=uFlats[fIndex];
     }
     bool foyer=storey>4.5&&roomP.z< -55.98&&roomP.z> -65.72&&roomP.x> -149.37&&roomP.x< -132.01;
     bool publicFloor=!residence&&roomP.x< -148.63&&p.z<=.128&&p.z> -11.81;
     if(residence||foyer||publicFloor){
       if(foyer)p=roomP-vec3(-141.12,44.,-56.7);
       float lamp=style8.x;
       if(residence&&rightRoom<.5){p.x=-p.x;normalLit.x=-normalLit.x;}
       float clearSun=1.-hotelEvening*.77;
       float rimWindow=exp(-.24*abs(p.z));
       float daylight=(.17+.49*rimWindow+.09*max(normalLit.x,.0))*clearSun*(1.-.82*style8.y);
       vec3 plaster=vec3(.99,.942,.873);
       float plinth=clamp(p.y,0.,4.81);
       float corner=min(min(abs(p.x-(foyer?8.39:4.36)),abs(p.x+(foyer?8.15:4.36))),abs(p.z+8.36));
       float ao=1.-.29*exp(-3.93*corner);
       float topLine=abs((foyer?5.69:residence?4.593:4.78)-p.y);
       ao*=1.-.16*exp(-4.*min(topLine,abs(p.y)));
       float cove=exp(-2.06*abs(p.z+1.13)-1.465*topLine)+exp(-1.63*abs(p.x+3.611)-1.43*topLine);
       float niche=exp(-1.87*abs(p.x+4.05)-1.75*abs(p.y-1.41))*(1.-smoothstep(1.61,2.63,abs(p.z+3.07)));
       float bedShade=length(max(abs(p.xz-vec2(-2.44,-3.168))-vec2(1.18,1.24),0.));
       if(suite04){
        niche=exp(-3.18*abs(p.z+4.73)-2.951*abs(p.y-1.46))*(1.-smoothstep(1.86,2.41,abs(p.x+2.27)));
        niche+=.471*exp(-2.412*abs(p.z+4.583)-1.094*abs(p.y-1.549))*(1.-smoothstep(1.836,2.326,abs(p.x+2.27)));

       }
       if(residence){
        float feet=1.-smoothstep(.00,.41,p.y);
        float washer=abs(p.z+.69);
        float headSide=abs(p.x+3.84);
        cove=(suite04?.783*exp(-3.77*abs(p.z+4.426)-1.928*topLine):0.)+.925*exp(-5.32*washer-3.09*topLine)+.76*exp(-5.17*headSide-3.55*topLine);
        cove+=.57*exp(-5.87*abs(p.z+5.161)-2.891*abs(p.y-3.726));
        float readDist=length(p.xz-vec2(-3.39,-1.179));
        if(suite04)readDist=length(p.xz-vec2(-4.016,-4.196));
        niche+=.836*exp(-1.924*readDist-1.021*abs(p.y-1.749));
        ao*=1.-.397*feet*exp(-5.1*max(0.,abs(p.x-3.591)-.47)-3.*max(0.,abs(p.z+2.35)-1.852));
        ao*=1.-.57*feet*exp(-3.66*bedShade);
        ao*=1.-.36*feet*exp(-4.26*max(.0,p.x-3.27))*(1.-smoothstep(3.,3.36,p.x))*step(2.32,p.x);
        float tableDist=length(p.xz-vec2(2.474,-2.29));
        ao*=1.-.467*feet*exp(-5.875*max(.0,tableDist-.163));
        ao*=1.-.391*exp(-3.86*abs(p.x-3.4)-4.296*abs(p.y-.15))*(1.-smoothstep(1.792,2.4,abs(p.z+2.28)));
        ao*=1.-.256*exp(-5.4*abs(p.z+4.61)-3.34*abs(p.y-.774))*(1.-smoothstep(1.59,2.238,abs(p.x+2.27)));
        cove+=.7*exp(-4.75*abs(p.z+7.836)-2.21*abs(p.y-1.712));
       }
       float glimmer=.0;
       float windowBand=fract(p.x*.386+p.z*.48+.2*plinth);
       if(foyer){
        float rad8=length((p.xz-vec2(0,-3.94))*vec2(.67,1.));
        ao*=1.-.56*exp(-2.76*max(0.,rad8-1.55))*exp(-3.*abs(p.y));
        float roof=length((p.xz-vec2(.12,-3.87))*vec2(.483,.874));
        cove=1.658*exp(-3.6*abs(roof-3.046)-1.12*topLine)+.35*exp(-1.77*corner);
        float fl=sin(p.x*3.+p.z*1.21+sin(p.z*8.+uPoolClock*1.93)*1.39+sin(p.x*4.5+uPoolClock*.86)*2.03+uPoolClock);
        glimmer=pow(max(0.,fl),8.)*exp(-.61*abs(p.z))*(.067+.188*clearSun);
       }
       float caress=smoothstep(.116,.222,windowBand)*(1.-smoothstep(.82,.973,windowBand))*smoothstep(-6.2,-.4,p.z);
       float wash=lamp*(.112+1.43*cove+.886*niche)+.18*lamp*exp(-3.4*abs(p.y))*exp(-1.03*corner);
       vec3 warmL=vec3(1.,.62,.32)*wash;
       if(suite04){
          warmL+=vec3(1.,.49,.117)*lamp*1.747*exp(-3.735*abs(p.z+4.601)-6.72*abs(p.y-1.595))*(1.-smoothstep(1.916,2.053,abs(p.x+2.21)));
          warmL+=vec3(.934,.613,.361)*exp(-6.111*abs(p.z+4.494)-1.217*topLine)*lamp*(1.-smoothstep(1.81,2.243,abs(p.x+2.21)));
       }
       if(residence||publicFloor||foyer){
         float heart=.5+.5*cos(p.x*1.872+p.y*.22);
         float lampBias=(.571+lamp)*hotelEvening*max(.11,smoothstep(.0,.231,lamp));
         warmL+=vec3(.927,.378,.101)*lampBias*(.372+.572*heart+.866*exp(-.653*topLine));
         warmL+=vec3(.34,.16,.054)*lampBias*exp(-1.07*abs(p.y-1.321));
       }
       vec3 natural=daylight*mix(vec3(.924,.961,1.),vec3(1.,.684,.565),hotelEvening);
       float directional=.76+.246*normalLit.y;
       natural+=clearSun*caress*(1.-.86*style8.y)*max(.0,normalLit.y)*vec3(.35,.25,.119);
       reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(.092,.079,.071)+natural+warmL)*ao*directional;
       reflectedLight.indirectDiffuse+=vec3(.362,.491,.44)*glimmer;
       if(residence){
         
         vec2 projection8=p.xz+p.y*vec2(.643,-.31);
         float shade8=texture2D(roomNoise,projection8*.122).r;
         float foliage8=texture2D(roomNoise,projection8*.331).g;
         float dappling=smoothstep(.421,.737,.47*shade8+.57*foliage8);
         float nearGlass=smoothstep(-4.84,-.81,p.z);
         float sheen8=.563+.61*nearGlass;
         float daylight8=clearSun*(1.-style8.y);
         reflectedLight.indirectDiffuse+=vec3(1.,.868,.58)*diffuseColor.rgb*.206*dappling*daylight8*sheen8*ao;
         reflectedLight.directDiffuse*=.576+.543*dappling;
         if(rightRoom<.5)normalLit.x=-normalLit.x;
       }
       reflectedLight.directDiffuse*=.52*(1.-style8.y*.936);
       reflectedLight.directSpecular*=.72*(1.-style8.y*.71);
     }
    }
 `;
 const stone=R8.finish('暖白细石',islandTextures.stone,[.43,.53,.432],2.31,.041,58,0x363638,.95);
 const cove=0xffe2a7,warm=0xf7eedb,copper=0x9c6e46,smoke=0x534939,lightOak=0xb99977,blue=0x364f66;
 // A single folded mesh with physical hems; the rail remains fixed as it draws.
 function drape(parent,x,y,z,w,h,a=0,side=1,shortDrop=false){
  const g=group('电动纱帘',parent,x,y,z,a);
  let xyz=[],rgb=[],uv=[],ix=[],N=shortDrop?104:124,H=shortDrop?10:19;
  for(let j=0;j<=H;j++)for(let i=0;i<=N;i++){
    const u=i/N,v=j/H,k=u*TAU*13+.197*sin(17*u+v*3.23)+.161*sin(v*6+u*4.61);
    let f=.07*(1.-v),x=(u*w+f*u*sin(5*v+u*3))*side,t=.74+.117*cos(k)+.119*v;
    xyz.push(x,.033+h*v+.018*cos(k)*pow(1.-v,6),.114*sin(k)+.015*sin(2.15*k)+.028*cos(4*v+u*3));
    rgb.push(t,.934*t,.836*t);uv.push(w*u,h*v);if(j&&i){let n=j*(N+1)+i;ix.push(n-N-2,n-1,n,n-N-2,n,n-N-1)}
  }
  const geo=new T.BufferGeometry();
  for(let [k,data,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(data,n));
  geo.setIndex(ix);geo.computeVertexNormals();
  const obj=R8.draw(g,geo,wool,'垂落帘布');g.scale.x=.115;return g
 }
 function plate(m,x,y,z,c,angle=0){
   m.disc(x,y+.009,z,.154,.021,0xffebbf,plain,36);
   m.hoop(x,y+.026,z,.135,.011,c,plain,'y',36);
   for(let j of [-1,1])m.panel(x+j*.209,y+.023,z,.013,.013,.218,copper,brushed,.002,[0,angle,0])
 }
 function cup(m,x,y,z,c,tea=0x8d5d31){
   m.disc(x,y+.007,z,.108,.014,0xe8d8b2,plain,25);
   m.disc(x,y+.063,z,.072,.101,c,travertine,36);
   m.disc(x,y+.116,z,.067,.005,tea,brushed,36);
   m.hoop(x,y+.117,z,.071,.0047,0xffdb78,brushed,'y',36);
   m.hoop(x+.081,y+.074,z,.031,.008,c,plain,'z',16)
 }
 function book(m,x,y,z,w,d,c,a=0,h=.046){
  m.panel(x,y+h*.5,z,w,h*.844,d,0xebd9ba,plain,.005,[0,a,0]);
  for(let i of [0,1])m.panel(x,y+h*i,z,w+.016,.008,d+.012,c,wool,.003,[0,a,0])
 }
 function decor(parent,x,y,z,w,h,turn=0){
   const entry=decor.sequence=(decor.sequence??-1)+1;
   const plate=Art103.print(parent,(entry+7)%Art103.size,x,y,z,w,h,turn);
   // Use a personal material on the photo wall, retaining the shared,
   // immutable print for any room that has no postcard yet.
   const original=plate.material;
   plate.material=R8.phong('相片 · 岛上纪念册',0xffffff,14,0x121212,
      {map:original.map,emissiveMap:null,side:T.FrontSide});
   plate.material.userData.islandLight=true;
   plate.material.customProgramCacheKey=original.customProgramCacheKey;
   plate.material.onBeforeCompile=original.onBeforeCompile;
   const art=plate.material.map;
   let last=null;
   const display=()=>{
    const p=Trips.book.photos[Trips.book.postcard];
    if(!p||last!==p.jpg){
       last=p?.jpg;
       if(plate.material.map!==art){plate.material.map.dispose();plate.material.map=art;plate.material.needsUpdate=true}
    }else return;
    if(!p)return;
    const img=new Image();img.onload=()=>{
     if(last!==p.jpg)return;
     if(plate.material.map!==art)plate.material.map.dispose();const tex=new T.Texture(Trips.mountPhoto(img,w/h));tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;plate.material.map=tex;plate.material.needsUpdate=true
    };img.src=p.jpg
   };
   Trips.snapshots.add(display);return plate
 }
 function blueprints(parent,x,y,z,angle,roomNumber){
   const tex=canvasTexture(168,374,(p,W,H)=>{
     p.fillStyle='#192222';p.fillRect(0,0,W,H);p.textAlign='center';p.fillStyle='#e8d4ae';
     p.font='600 29px Georgia';p.fillText('0'+roomNumber,84,49);p.strokeStyle='#fff3d5';p.lineWidth=3.21;
     p.beginPath();p.arc(84,117,22,-1.012,PI+1.012);p.moveTo(84,84);p.lineTo(84,118);p.stroke();
     p.beginPath();p.arc(84,214,15,0,TAU);for(let i=0;i<8;i++){const a=TAU*i/8;p.moveTo(84+cos(a)*21,214+sin(a)*21);p.lineTo(84+cos(a)*32,214+sin(a)*32)}p.stroke();
     for(let i=-1;i<=1;i++)p.fillRect(61,313+i*13,46,3)
   },'智能调光');
   printOn(parent,tex,x,y,z,.181,.405,angle)
 }
 // The cliff suites have their own small objects. The shared dining and
 // room kits above keep their original dimensions in other buildings.
 const lodge=(()=>{
   const cache=new Map(),celadon=phong('山居 · 温釉',0xffffff,49,0x595a4e,{vertexColors:true});
   function wheel(m,key,x,y,z,profile,col,mat=celadon,n=24){
     let g=cache.get(key);
     if(!g){
       g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
       cache.set(key,g)
     }
     m.primitive(g,x,y,z,1,1,1,col,mat)
   }
   function tea(m,x,y,z,c,liquid=0x825029,angle=.33){
     const p=(u,h)=>[x+u*cos(angle),y+h,z-u*sin(angle)];
     wheel(m,'saucer',x,y,z,[[.001,0],[.066,0],[.099,.012],[.105,.022],[.102,.025],[.076,.014],[.043,.009],[.001,.009]],0xd6c6a9);
     wheel(m,'teacup',x,y,z,[[.001,.009],[.038,.009],[.038,.017],[.052,.022],[.064,.043],[.071,.114],[.066,.117],[.061,.067],[.048,.037],[.001,.031]],c);
     m.disc(x,y+.106,z,.065,.003,liquid,brushed,24);
     m.pipe([p(.062,.094),p(.096,.099),p(.106,.081),p(.091,.056),p(.061,.049)],.006,c,celadon,5,10);
     wheel(m,'tea lip',x,y,z,[[.0714,.111],[.0714,.115],[.066,.1174]],0xc69c61,brushed)
   }
   function pot(m,x,y,z,side){
     wheel(m,'pot',x,y,z,[[.001,0],[.071,0],[.076,.014],[.111,.037],[.119,.074],[.108,.111],[.081,.142],[.072,.144],[.072,.15],[.016,.166],[.001,.166]],0x426661);
     m.bulb(x,y+.172,z,.021,.018,.021,0xa5754b,brushed);
     const P=(a,h)=>[x+side*a,y+h,z+.17*a];
     m.pipe([P(-.08,.109),P(-.146,.14),P(-.16,.083),P(-.135,.04),P(-.089,.041)],.012,0x3b584e,celadon,6,13);
     m.pipe([P(.088,.053),P(.146,.092),P(.174,.15),P(.198,.154)],.019,0x426661,celadon,8,11);
     m.pole(P(.197,.154),P(.199,.154),.014,0x251e1a,plain,10)
   }
   function folio(m,x,y,z,w,d,c,a=0,h=.044){
     const part=(u,v,t,l,b,r,k,mat)=>m.panel(x+u*cos(a)+t*sin(a),y+v,z+t*cos(a)-u*sin(a),l,b,r,k,mat,0,[0,a,0]);
     part(0,h*.5,0,w,h-.007,d,0xe1d4b9,plain);
     for(let v of [.002,h-.002])part(0,v,0,w+.012,.004,d+.01,c,wool);
     part(-w*.5-.002,h*.5,0,.008,h,d+.007,c,wool);
     for(let t of [-.36,.36])part(-w*.5-.006,h*.5,d*t,.002,h*.79,.009,copper,brushed);
     part(-w*.23,h+.0007,-d*.16,w*.023,.001,d*.4,0xd8be8b,brushed);
     part(.04,h*.45,d*.49,.013,.0017,.052,0x813d27,wool)
   }
   // Suspended milk glass, with a spun aluminium cap and recessed socket.
   function pendant(m,lit,x,y,z,top,r=.241){
     m.disc(x,top-.025,z,.087,.05,smoke,brushed,18);
     m.pole([x,y+.59*r,z],[x,top-.04,z],.007,0x484b46,brushed,6);
     m.disc(x,y+.641*r,z,.039,.116,0x776f63,brushed,18);
     const p=[[.005,.663],[.245,.663],[.617,.496],[.905,.251],[1,.077],[.975,.009],[.919,-.01],[.893,.033],[.645,.317],[.01,.58]];
     wheel(m,'opal'+r,x,y,z,p.map(([a,b])=>[a*r,b*r]),0xb3a895,brushed,32);
     m.bulb(x,y-.038*r,z,r*.868,.495*r,r*.868,0xe7dfcd,celadon);
     lit.bulb(x,y-.05*r,z,r*.872,.501*r,r*.872,0xffe9c8,luminous)
   }
   function textile(f,id,arm){
     const hue=[0x668178,0x748788,0xae8971,0x57777d,0x9e7963,0x6e8090][id];
     // Front hem folds over only the exposed side of the window seat.
     const at=(u,v)=>{
       const d=v*1.199,b=max(0,d-.697),t=min(b/.081,PI*.5);
       const q=sin(22*u+2*v)*.012+.013*cos(39*u-3*v);
       const y=.625+q*(1.-v)+.016*sin(PI*u)+.081*(cos(t)-1)-max(0,b-.127);
       const z=-.233+min(.697,d)+.081*sin(t)+q*(.3+.88*v);
       return [(u-.5)*.636+.042*sin(3*v+2*u),y,z,.91+.12*cos(12*u)+.067*sin(28*u+v)]
     };
     f.grid(f.vertices(arm,0,0,hue,15),22,24,at);
     for(let n=0;n<19;n++){
       const [a,b,c]=at((n+.5)/19,1);
       f.cord(arm,0,0,[[a,b,c],[a+.006,b-.043-.013*cos(n),c+.007]],.0036,0xe9d4a5,14,0,0,0,3)
     }
   }
   function mat(f,x,z,w,d,c){
     f.cube(x,.0026,z,w,.0052,d,c,0,14);
     for(let k of [-1,1]){
       f.cube(x+k*(w*.5-.009),.0029,z,.02,.0058,d,c,0,14);
       f.cube(x,.0029,z+k*(d*.5-.009),w-.02,.0058,.02,c,0,14);
       for(let j=0;j<96;j++){
         const a=x+w*((j+.5)/96-.5),b=z+k*d*.5;
         f.cord(0,0,0,[[a,.004,b-.004*k],[a+.007*sin(j),.003,b+k*(.032+.008*cos(j*4.6))]],.0023,c,14,0,0,0,3)
       }
     }
   }
   return {tea,pot,folio,pendant,textile,mat}
 })();
 return {lodge,light,shadeCode,stone,cove,warm,copper,smoke,lightOak,blue,drape,plate,cup,book,decor,blueprints}
})();
