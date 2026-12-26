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
       float topLine=abs((foyer?5.69:4.78)-p.y);
       ao*=1.-.16*exp(-4.*min(topLine,abs(p.y)));
       float cove=exp(-2.06*abs(p.z+1.13)-1.465*topLine)+exp(-1.63*abs(p.x+3.611)-1.43*topLine);
       float niche=exp(-1.87*abs(p.x+4.05)-1.75*abs(p.y-1.41))*(1.-smoothstep(1.61,2.63,abs(p.z+3.07)));
       float bedShade=length(max(abs(p.xz-vec2(-2.44,-3.168))-vec2(1.18,1.24),0.));
       if(suite04){
        niche=exp(-3.18*abs(p.z+4.73)-2.951*abs(p.y-1.46))*(1.-smoothstep(1.86,2.41,abs(p.x+2.27)));
        niche+=.471*exp(-2.412*abs(p.z+4.583)-1.094*abs(p.y-1.549))*(1.-smoothstep(1.836,2.326,abs(p.x+2.27)));
        cove+=1.123*exp(-3.774*abs(p.z+4.426)-1.928*topLine)*(1.-smoothstep(1.96,2.143,abs(p.x+2.27)));
       }
       if(residence){
        float feet=1.-smoothstep(.00,.41,p.y);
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
 function drape(parent,x,y,z,w,h,a=0,side=1){
  const g=group('电动纱帘',parent,x,y,z,a);
  let xyz=[],rgb=[],uv=[],ix=[],N=124,H=19;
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
   const art=canvasTexture(448,318,(q,a,b)=>{
    q.fillStyle='#e9dec7';q.fillRect(0,0,a,b);
    q.fillStyle='#bf6850';q.beginPath();q.arc(298,84,53,0,TAU);q.fill();
    for(let i=0;i<4;i++){
     q.fillStyle=['#bebb94','#91a48a','#657c63','#354e46'][i];
     q.beginPath();q.moveTo(0,b);
     for(let j=0;j<a+1;j++)q.lineTo(j,118+i*42+24*sin(j*.016+1.25*i)+9*cos(j*.033+i*.51)+3*sin(j*.17));
     q.lineTo(a,b);q.fill()
    }
   });
   const plate=printOn(parent,art,x,y,z,w,h,turn,false);
   const display=()=>{
    const p=Trips.book.photos[Trips.book.postcard];
    if(!p)return;
    const img=new Image();img.onload=()=>{
     if(plate.material.map!==art)plate.material.map.dispose();const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;plate.material.map=tex;plate.material.needsUpdate=true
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
 return {light,shadeCode,stone,cove,warm,copper,smoke,lightOak,blue,drape,plate,cup,book,decor,blueprints}
})();

