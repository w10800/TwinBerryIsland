// The axes meet at the original starLens100 bearing. Distances in metres.
// +Z is the objective. A short folded optical path brings the ocular up
// to standing eye level without moving the pier or the observing camera.
function lakeInstrument42(site,sight,origin,station,fields){
 'use strict';
 const {group,model,draw,phong}=R8;
 const H=PI/2,S=[-1,1],beta=.645,prismZ=-.438,lip=.247;
 const navy=0x23425a,enamel=0xece5d1,gold=0xbb955f,edge=0xe1be85,iron=0x485862,
       ink=0x182730,black=0x0a141a,silver=0xadbac1,red=0xc45e3d;
 const mount=group('寻星镜 · 方位座',site,...sight.position.toArray());
 R8.visibility(mount,station.x,station.y,station.z,122);
 const fixed=group('寻星镜 · 柱脚紧固件',site,...sight.position.toArray());
 const simple=group('镜筒 · 远景',sight),yoke=group('叉架 · 远景',mount);
 const barrel=group('镜筒 · 近景',sight),fork=group('叉架 · 近景',mount);
 const ocular=group('寻星镜 · 折转目镜',barrel,0,0,prismZ);
 ocular.rotation.x=beta;
 const drawTube=group('寻星镜 · 目镜滑筒',ocular);
 const pinion=group('寻星镜 · 调焦轴',barrel,0,-.032,-.341);
 const wheelRadius=.066,travel=[0,.005,.009,.013];
 let ready=false;
 // R8.model keeps the transforms local. A single polished draw is made
 // for each rigid assembly. No sign, geometry or map is rebuilt on zoom.
 function buildPart(parent,material,segments=36){
    const m=model(parent,false);
    function shape(geometry,x,y,z,q,c){
       m.primitive(geometry,x,y,z,1,1,1,c,material,q);
       geometry.dispose()
    }
    // A profile is a trace of (axial coordinate, radius). Both returns of
    // an annulus are explicit. No discs are allowed across a clear bore.
    function mill(axis,x,y,z,profile,c,n=segments){
       const coords=profile.map(([d,r])=>new T.Vector2(r,d));
       const g=new T.LatheGeometry(coords,n);
       if(axis==='z')g.rotateX(H);
       else if(axis==='x')g.rotateZ(-H);
       shape(g,x,y,z,null,c)
    }
    const cyl=(a,b,r,c,n=12)=>m.pole(a,b,r,c,material,n);
    const piece=(x,y,z,w,h,d,c,angle=null)=>m.panel(x,y,z,w,h,d,c,material,0,angle);
    // A real fluted handwheel, formed by alternating crest and root
    // vertices around the lathe. Crests taper into the end chamfers.
    function flute(axis,x,y,z,a,b,r,depth,count,c){
       const p=[],ix=[],N=count*2;
       for(let [j,[d,out]] of [[a,0],[a+.0036,1],[b-.0036,1],[b,0]].entries()){
         for(let i=0;i<N;i++){
            const u=i*TAU/N,rho=r-depth+((i&1)?0:out*depth);
            p.push(rho*cos(u),rho*sin(u),d);
            if(j){
               const k=(j-1)*N+i,l=(j-1)*N+(i+1)%N;
               ix.push(k,l,l+N,k,l+N,k+N)
            }
         }
       }
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(p,3));
       g.setIndex(ix);g.computeVertexNormals();
       if(axis==='x')g.rotateY(H);
       shape(g,x,y,z,null,c)
    }
    // Rolled outline and a chamfered through-slot are extruded on X.
    function cheek(x,path,depth,radius,c){
       const g=new T.ExtrudeGeometry(path,{depth:depth-radius*2,bevelEnabled:true,
          bevelSegments:2,steps:1,bevelSize:radius,bevelThickness:radius,curveSegments:5});
       g.rotateY(H);shape(g,x+radius,0,0,null,c)
    }
    function cap(x,y,z,k,r=.012){
       const p=x+k*.003;
       cyl([x-k*.001,y,z],[p,y,z],r,silver,10);
       cyl([p,y,z],[p+k*.0009,y,z],r*.524,ink,6)
    }
    return {mill,shape,piece,cyl,flute,cheek,cap,end:m.end}
 }
 function silhouette(){
    const a=buildPart(simple,R8.brushed,16),b=buildPart(yoke,R8.brushed);
    a.cyl([0,0,-.226],[0,0,1.197],.192,enamel,20);
    a.cyl([0,0,1.184],[0,0,1.425],.223,navy,20);
    a.cyl([0,0,1.425],[0,0,1.488],.21,gold,20);
    a.cyl([0,0,1.482],[0,0,1.491],.179,0x133450,18);
    for(let z of [-.14,.359,.882])a.cyl([0,0,z-.019],[0,0,z+.019],.208,gold,20);
    a.cyl([0,0,-.455],[0,0,-.216],.111,gold,14);
    a.cyl([0,0,-.397],[0,.15,-.635],.072,ink,12);
    a.cyl([-.224,-.032,-.341],[.224,-.032,-.341],.048,iron,10);
    a.cyl([.066,.254,.237],[.066,.254,.676],.042,ink,10);
    a.cyl([.056,.17,.411],[.066,.254,.411],.063,navy,8);
    a.cyl([-.355,0,0],[.355,0,0],.093,navy,12);
    for(const s of S){
       b.piece(s*.282,-.36,0,.083,.72,.166,gold);
       b.cyl([s*.233,0,0],[s*.354,0,0],.122,gold,14)
    }
    b.cyl([0,-.93,0],[0,-.689,0],.338,gold,20);
    a.end();b.end()
 }
 silhouette();
 function metalFinish(){
    const m=phong('星仪 · 阳极铝与磨砂漆',0xffffff,51,0x828e8e,{vertexColors:true});
    m.userData.islandLight=true;
    m.customProgramCacheKey=()=>'observ42/anodised-v1';
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{scopeNight42:midnight9,scopeWarm42:nightMix});
       const v='varying vec3 tool42;\n';
       sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntool42=position;');
       sh.fragmentShader=v+'uniform float scopeNight42,scopeWarm42;\n'+sh.fragmentShader
       .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          float brass42=smoothstep(.08,.34,diffuseColor.r-diffuseColor.b);
          float satin42=1.-smoothstep(.11,.47,diffuseColor.g);
          float grain42=sin(dot(tool42,vec3(26.,61.,2893.)));
          float atten42=1.-smoothstep(.35,2.4,length(vViewPosition));
          diffuseColor.rgb*=1.+grain42*.034*brass42*atten42;
          specularStrength=.119+.493*brass42+.098*satin42;
       `)
       .replace('#include <opaque_fragment>',`
          vec3 eye42=normalize(vViewPosition);
          vec3 axis42=inverseTransformDirection(reflect(-eye42,normal),viewMatrix);
          float sky42=smoothstep(-.4,.76,axis42.y);
          float shoulder42=.24+.76*pow(1.-clamp(dot(eye42,normal),0.,1.),2.);
          vec3 sheet42=mix(vec3(.06,.136,.141),vec3(.49,.698,.903),sky42);
          vec3 glint42=mix(sheet42,vec3(1.,.733,.405),.68*brass42);
          outgoingLight+=glint42*shoulder42*(.135+.102*brass42)*(.72+.28*atten42)*(1.-.8*scopeNight42);
          outgoingLight+=diffuseColor.rgb*(.053+scopeWarm42*.079+scopeNight42*.102);
          #include <opaque_fragment>`)
    };
    return m
 }
 function coating(){
    // Both surfaces and the auxiliary finder sample the game's sky.
    // Use the lake's grazing-ray continuation, not an extra mirror pass.
    const m=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{},
       vertexShader:`
         varying vec3 view42,n42,tint42;
         varying float r42;
         void main(){
           vec4 p=modelViewMatrix*vec4(position,1.);
           view42=-p.xyz;n42=normalMatrix*normal;tint42=color;
           // Radial coordinate in the corresponding lens cell.
           r42=position.z<0. ? length(position.xy)/.0449 :
             position.z>1. ? length(position.xy)/.176 :
             length(position.xy-vec2(.066,.255))/(position.z>.5 ? .033 : .0275);
           gl_Position=projectionMatrix*p;
         }`,
       fragmentShader:skyCode+`
         varying vec3 view42,n42,tint42;
         varying float r42;
         void main(){
           vec3 v=normalize(view42),n=normalize(n42);
           vec3 ray=normalize((vec4(reflect(-v,n),0.)*viewMatrix).xyz);
           float mu=clamp(abs(dot(v,n)),0.,1.);
           float rho=clamp(r42,0.,1.);
           float fresnel=.118+.591*pow(1.-mu,3.)+.078*rho*rho;
           float level=1.-smoothstep(-.205,.026,ray.y);
           vec3 tint=skyPaint(ray,0.);
           vec2 uv=ray.xz/(.13+abs(ray.y));
           float ripple=texture2D(islandNoise,uv*vec2(.067,.29)+islandClock*vec2(.004,-.003)).g;
           vec3 lake=mix(vec3(.066,.208,.212),vec3(.341,.598,.641),ripple)*(1.-.81*midnightBlend);
           tint=mix(tint,lake,.58*level);
           float moon=exp(-13.*length(ray-lunarRay))*midnightBlend;
           float sun=pow(clamp(dot(ray,solarRay),0.,1.),217.)*(1.-midnightBlend);
           float shade=smoothstep(.018,.241,mu);
           vec3 glass=mix(tint42,vec3(.096,.227,.33),.11+fresnel*.32)*(.72-.37*midnightBlend);
           glass+=tint*vec3(.51,.694,.92)*(.332+fresnel);
           glass+=vec3(.12,.257,.484)*moon+vec3(1.,.943,.82)*sun*.61;
           glass+=vec3(.082,.024,.117)*pow(1.-mu,1.37);
           // The dark edge is the reflected bevel and blackened lens barrel.
           float band=smoothstep(.71,.96,rho);
           float lip=exp(-86.*abs(rho-.901));
           vec3 veil=mix(vec3(.013,.063,.058),vec3(.066,.014,.102),smoothstep(.09,.96,rho));
           glass+=veil*(.21+.65*rho)*(1.-.55*midnightBlend);
           glass=glass*(1.-.61*band)+lip*vec3(.064,.142,.158)*(.42+mu*.58);
           gl_FragColor=vec4(glass*(.74+.26*shade),1.);
         }`
    });
    commonSky(m);m.name='星仪 · 多层镀膜光学面';return m
 }
 // Exact spherical sag with a single pole, no degenerate triangles or
 // star of mismatched normals across the optical centre. The two rear
 // cells face -Z, the two objectives face +Z.
 function section(R,sag,z,around,rings,side=1){
    const p=[],n=[],ix=[];
    function triangle(a,b,c){if(side<0)ix.push(a,c,b);else ix.push(a,b,c)}
    const curve=(R*R+sag*sag)/(2*sag);
    p.push(0,0,z);n.push(0,0,side);
    for(let j=1;j<=rings;j++){
       const r=R*j/rings,h=Math.sqrt(curve*curve-r*r);
       for(let i=0;i<around;i++){
          const a=i*TAU/around,x=r*cos(a),y=r*sin(a);
          p.push(x,y,z-curve+h);n.push(side*x/curve,side*y/curve,side*h/curve);
          const u=(j-1)*around+i+1,v=(j-1)*around+(i+1)%around+1;
          if(j===1)triangle(0,u,v);else{triangle(u-around,u,v-around);triangle(u,v,v-around)}
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    g.setIndex(ix);
    return g
 }
 function bearings(metal,d){
    const pier=buildPart(fixed,metal,32),a=buildPart(fork,metal,36);
    // Baseplate anchor washers and tie rods are below the rotating race.
    // The original deck and the two white diagonal stiffeners stay put.
    pier.mill('y',0,0,0,[[-1.525,.381],[-1.519,.402],[-1.504,.394],[-1.487,.306],
      [-1.449,.229],[-1.411,.212],[-1.407,.177]],navy);
    pier.mill('y',0,0,0,[[-1.441,.214],[-1.43,.216],[-1.421,.214],[-1.421,.181]],gold);
    for(let i=0;i<8;i++){
       const t=i*PI*.25,x=.529*cos(t),z=.529*sin(t);
       pier.cyl([x,-1.519,z],[x,-1.503,z],.051,iron,12);
       pier.cyl([x,-1.503,z],[x,-1.475,z],.033,edge,6);
       pier.cyl([x,-1.475,z],[x,-1.469,z],.017,silver,8)
    }
    pier.mill('y',0,0,0,[[-1.044,.177],[-1.041,.2],[-1.012,.201],[-.951,.291],
       [-.949,.326],[-.938,.343],[-.909,.343],[-.903,.32],[-.903,.165]],navy);
    pier.mill('y',0,0,0,[[-.916,.331],[-.904,.344],[-.876,.344],[-.871,.338],[-.87,.275]],gold);
    pier.cyl([0,-.88,0],[0,-.833,0],.313,ink,36);
    a.mill('y',0,0,0,[[-.851,.03],[-.851,.337],[-.843,.358],[-.828,.364],[-.749,.364],
      [-.733,.355],[-.719,.337],[-.716,.04]],gold);
    a.cyl([0,-.803,0],[0,-.782,0],.366,navy,36);
    a.cyl([0,-.733,0],[0,-.715,0],.213,ink,36);
    for(const s of S){
       const path=new T.Shape();
       path.moveTo(-.132,-.733);
       path.lineTo(.132,-.733);
       path.bezierCurveTo(.072,-.57,.076,-.262,.111,-.062);
       path.bezierCurveTo(.147,.159,-.135,.162,-.11,-.047);
       path.bezierCurveTo(-.075,-.276,-.075,-.59,-.132,-.733);
       const slot=new T.Path();
       slot.moveTo(-.044,-.508);slot.bezierCurveTo(-.041,-.626,.047,-.619,.045,-.509);
       slot.lineTo(.03,-.211);slot.bezierCurveTo(.026,-.161,-.029,-.167,-.03,-.22);slot.closePath();
       path.holes.push(slot);
       a.cheek(s*.29-.044,path,.088,.008,gold);
       a.piece(.29*s,-.706,0,.109,.049,.233,navy);
       for(let t of S){
          a.cap(.334*s,-.673,t*.076,s,.014);
          a.cap(.334*s,-.128,t*.045,s,.011)
       }
       // Outboard bearing housing, stepped dust shield and bronze lock ring.
       const race=profile=>s<0?profile.slice().reverse().map(([u,v])=>[-u,v]):profile;
       a.mill('x',0,0,0,race([[.243,.073],[.243,.103],[.255,.118],[.333,.118],[.354,.111],
          [.358,.094],[.358,.075],[.243,.073]]),navy,32);
       a.mill('x',0,0,0,race([[.354,.082],[.354,.113],[.359,.119],[.37,.117],
          [.373,.109],[.373,.082],[.354,.082]]),edge,32);
       a.cyl([.361*s,0,0],[.376*s,0,0],.093,ink,32);
       for(let j=-4;j<=16;j++){
          const t=j*5*rad,u=j%2===0?.079:.084;
          a.cyl([.376*s,-u*sin(t),-u*cos(t)],[.376*s,-.09*sin(t),-.09*cos(t)],
             .00155,j%6===0?edge:enamel,4)
       }
       for(let j=0;j<6;j++){
          const t=j*TAU/6;
          a.cap(.371*s,.102*cos(t),.102*sin(t),s,.0075)
       }
       d.cyl([.368*s,0,0],[.384*s,0,0],.071,iron,30);
       d.cyl([.384*s,0,0],[.393*s,0,0],.052,gold,28);
       d.cap(.393*s,0,0,s,.023);
       // A rear-facing index moves with the altitude shaft.
       d.piece(.386*s,0,-.064,.005,.009,.024,red)
    }
    pier.end();a.end()
 }
 function objective(a,glass){
    const optical=buildPart(barrel,glass,40);
    const ring=(p,c,n)=>a.mill('z',0,0,0,p,c,n);
    // Refractor body, tube rings and a recessed objective with a rolled hood.
    ring([[-.228,.101],[-.228,.171],[-.218,.187],[-.2,.192],[1.199,.192],[1.199,.154]],enamel,56);
    for(let z of [-.14,.359,.882]){
       ring([[z-.023,.19],[z-.021,.201],[z-.015,.207],[z+.016,.207],
             [z+.022,.202],[z+.023,.19]],gold);
       ring([[z-.007,.206],[z-.006,.208],[z+.004,.208],[z+.006,.206]],edge,36)
    }
    ring([[-.068,.191],[-.063,.203],[-.046,.213],[.051,.213],[.064,.204],[.066,.192]],navy);
    for(let s of S){
       a.cyl([.171*s,0,0],[.243*s,0,0],.086,navy,32);
       a.cyl([.221*s,0,0],[.245*s,0,0],.102,iron,36)
    }
    ring([[1.165,.189],[1.173,.216],[1.185,.223],[1.413,.223],[1.426,.217],[1.426,.182]],navy,56);
    ring([[1.404,.212],[1.417,.225],[1.431,.225],[1.438,.214],[1.438,.18]],edge);
    ring([[1.426,.198],[1.426,.215],[1.476,.215],[1.488,.207],[1.488,.189],
          [1.48,.184],[1.395,.184],[1.395,.198]],gold,56);
    ring([[1.406,.187],[1.472,.187],[1.476,.179],[1.469,.174],[1.408,.174],[1.406,.187]],black);
    optical.shape(section(.176,.024,1.446,56,7),0,0,0,null,0x164163);
    // Parallel finder in two split clamps, carried by feet that seat on
    // the outside of the white barrel. The rear cell has its own throat.
    const x=.066,h=.255;
    for(const z of [.321,.601]){
       a.piece(.049,.19,z,.072,.052,.057,navy);
       a.piece(.049,.189,z,.111,.032,.081,iron);
       a.mill('z',x,h,z,[[-.022,.039],[-.022,.049],[-.018,.055],[.018,.055],[.022,.049],[.022,.039]],gold,24);
       a.cyl([x,.296,z],[x,.33,z],.006,iron,8);
       a.cyl([x,.321,z],[x,.335,z],.015,navy,12)
    }
    a.mill('z',x,h,0,[[.204,.027],[.204,.041],[.217,.044],[.234,.041],[.65,.041],
          [.656,.046],[.7,.046],[.705,.039],[.705,.032],[.688,.032],[.235,.027]],ink,24);
    a.mill('z',x,h,0,[[.237,.04],[.237,.044],[.244,.044],[.245,.04]],silver,24);
    optical.shape(section(.0275,.003,.218,24,3,-1),x,h,0,null,0x104756);
    optical.shape(section(.033,.006,.697,24,3),x,h,0,null,0x1c526d);
    // Rear focuser shoulder, twin trunnions and the prism cover.
    ring([[-.395,.081],[-.395,.102],[-.38,.107],[-.276,.107],[-.261,.118],[-.25,.134],
          [-.248,.165],[-.243,.182],[-.228,.186],[-.218,.184]],gold);
    ring([[-.312,.106],[-.307,.111],[-.294,.111],[-.289,.106]],navy);
    ring([[-.26,.13],[-.256,.162],[-.248,.17],[-.245,.17]],iron);
    for(let i=0;i<8;i++){
       const t=i*PI*.25;
       a.cyl([.157*cos(t),.157*sin(t),-.254],[.157*cos(t),.157*sin(t),-.26],.009,silver,10);
       a.cyl([.157*cos(t),.157*sin(t),-.26],[.157*cos(t),.157*sin(t),-.261],.004,ink,6)
    }
    const path=new T.Shape();
    path.moveTo(.375,-.076);path.lineTo(.452,-.076);
    path.quadraticCurveTo(.489,-.075,.503,-.041);
    path.lineTo(.558,.007);path.quadraticCurveTo(.574,.026,.557,.05);
    path.lineTo(.493,.12);path.lineTo(.411,.081);path.lineTo(.375,.081);path.closePath();
    a.cheek(-.083,path,.166,.009,navy);
    for(const s of S){
       for(let [z,y] of [[-.461,-.046],[-.475,.072],[-.534,.027]])a.cap(s*.083,y,z,s,.008);
       a.cyl([.069*s,-.032,-.341],[.139*s,-.032,-.341],.047,ink,22);
       a.cyl([.115*s,-.032,-.341],[.152*s,-.032,-.341],.042,silver,22)
       // Fixed pointer clears the flutes. Its stem terminates on the
       // shoulder of the stationary housing, not on a moving cap.
       a.piece(.141*s,.052,-.341,.13,.018,.024,navy);
       a.piece(.216*s,.052,-.341,.042,.013,.021,edge);
       a.piece(.231*s,.037,-.341,.009,.029,.009,red);
    }
    a.end();optical.end()
 }
 function focusDrive(m){
    const a=buildPart(pinion,m,28);
    for(const s of S){
       const wheel=(p,c,n)=>a.mill('x',0,0,0,s<0?p.slice().reverse().map(([t,r])=>[-t,r]):p,c,n);
       wheel([[.133,.013],[.133,.047],[.137,.055],[.145,.058],[.147,.061],
              [.209,.061],[.214,.058],[.214,.026],[.133,.013]],navy,32);
       a.flute('x',0,0,0,s<0?-.209:.145,s<0?-.145:.209,wheelRadius,.0048,36,ink);
       wheel([[.134,.049],[.134,.058],[.138,.064],[.146,.064],[.148,.059]],edge);
       wheel([[.206,.059],[.208,.064],[.215,.064],[.219,.059],[.219,.051],[.21,.05]],gold);
       a.cyl([.212*s,0,0],[.217*s,0,0],.055,ink,32);
       a.cyl([.217*s,0,0],[.223*s,0,0],.016,silver,22);
       a.cap(.223*s,0,0,s,.012);
       // Graduated view angle scale engraved around the moving wheel.
       // The mirrored lettering is laid out in the dial's own coordinates.
       const map=R8.canvasTexture(256,256,(ctx,W)=>{
          ctx.fillStyle='#142b34';ctx.fillRect(0,0,W,W);
          ctx.translate(128,128);ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.strokeStyle='#8e9b95';ctx.lineWidth=2;
          ctx.beginPath();ctx.arc(0,0,118,0,TAU);ctx.stroke();
          for(let i=0;i<=15;i++){
             const main=i%5===0;
             ctx.save();ctx.rotate(s*(i/5-1.5)*.99);
             ctx.fillStyle=main?'#ffdd97':'#aebdb9';ctx.fillRect(main?-2:-1,-119,main?4:2,main?18:9);
             if(main){
                ctx.font='bold 22px Arial,sans-serif';
                ctx.fillStyle='#f5f3df';ctx.fillText(fields[i/5]+'°',0,-77,74)
             }
             ctx.restore()
          }
          ctx.fillStyle='#cc9463';ctx.font='bold 18px Arial,sans-serif';ctx.fillText('F O V',0,79);
          ctx.fillStyle='#efb995';ctx.fillRect(-17,98,34,2)
       },'视野盘 · 四档');
       const plate=new T.MeshPhongMaterial({map,shininess:16,specular:0x28353b,emissiveMap:map,emissive:0x45505b});
       const dial=draw(pinion,new T.RingGeometry(.016,.053,48),plate,'视野角刻度',false);
       dial.position.x=s*.2175;dial.rotation.y=s*H
    }
    a.end()
 }
 function eyeCell(m,glass){
    const seat=buildPart(ocular,m,32),cell=buildPart(drawTube,m,44);
    const ring=(p,c,n)=>cell.mill('z',0,0,0,p,c,n);
    // The moving drawtube always overlaps the stationary sleeve. The
    // leaf of the flared rubber cup returns into the blackened light trap.
    seat.mill('z',0,0,0,[[-.132,.061],[-.132,.078],[-.128,.084],[-.091,.084],
       [-.074,.078],[-.069,.067],[-.069,.061],[-.132,.061]],navy);
    seat.mill('z',0,0,0,[[-.141,.062],[-.14,.078],[-.136,.082],[-.12,.082],[-.119,.074]],gold);
    seat.mill('z',0,0,0,[[-.126,.082],[-.123,.0835],[-.119,.082]],edge);
    seat.end();
    ring([[-.179,.052],[-.179,.064],[-.168,.065],[-.16,.06],[-.104,.06],[-.104,.053]],silver,44);
    ring([[-.201,.048],[-.201,.067],[-.192,.071],[-.17,.071],[-.163,.067],[-.163,.056]],ink);
    cell.flute('z',0,0,0,-.196,-.17,.073,.0028,48,navy);
    ring([[-.206,.05],[-.206,.069],[-.202,.073],[-.193,.073],[-.191,.07]],edge);
    const rubber=phong('星仪 · 吸光硅胶',0xffffff,8,0x151c21,{vertexColors:true,emissive:0x030608});
    rubber.userData.islandLight=true;
    const hood=buildPart(drawTube,rubber,52);
    hood.mill('z',0,0,0,[[-.201,.068],[-.204,.074],[-.208,.075],[-.212,.073],
        [-.216,.067],[-.222,.066],[-.228,.069],[-.235,.074],[-.24,.075],
        [-.244,.0735],[-lip,.069],[-lip,.062],[-.245,.0575],[-.242,.0545],
        [-.236,.052],[-.23,.052],[-.225,.054],[-.21,.053],[-.201,.054],[-.201,.068]],0x26333c);
    // A fine moulded parting line and stepped, non-reflective lens stop.
    hood.mill('z',0,0,0,[[-.224,.066],[-.223,.0675],[-.221,.0675],[-.22,.066]],0x42505a);
    hood.mill('z',0,0,0,[[-.232,.053],[-.232,.048],[-.229,.046],[-.227,.046],
        [-.226,.044],[-.221,.044],[-.22,.047],[-.213,.047]],black);
    hood.end();
    ring([[-.231,.0515],[-.2329,.0507],[-.233,.0489],[-.2327,.0479],[-.2301,.0469],[-.228,.0462]],0x536c73);
    // Retaining spanner slots sit on the annulus, never in the aperture.
    for(const s of S)cell.piece(.0493*s,0,-.2331,.0033,.005,.0014,black);
    cell.end();
    const g=section(.0449,.0078,-.215,52,8,-1),length=g.attributes.position.count*3;
    const tint=new T.Color(0x102e46),shades=new Float32Array(length);
    for(let i=0;i<length;i+=3)tint.toArray(shades,i);
    g.setAttribute('color',new T.BufferAttribute(shades,3));g.computeBoundingSphere();
    partial9.compress?.(g,glass);draw(drawTube,g,glass,'目镜 · 内凹光学面',false)
 }
 function calibrate(slot){
    pinion.rotation.x=(slot-1.5)*.99;
    drawTube.position.z=-travel[slot]
 }
 function aim(azimuth,pitch){
    mount.rotation.y=azimuth;
    sight.rotation.set(-pitch,azimuth,0,'YXZ')
 }
 function reset(){calibrate(0);aim(0,.429)}
 function refresh(camera,q){
    const eye=camera.position;
    const d2=eye.distanceToSquared(origin);
    if(!ready&&d2<29*29){
       const paint=metalFinish(),glass=coating(),casing=buildPart(barrel,paint,36);
       bearings(paint,casing);objective(casing,glass);focusDrive(paint);eyeCell(paint,glass);
       ready=true
    }
    const range=q===0?11:q===1?16:21;
    const close=ready&&d2<range*range;
    fixed.visible=fork.visible=barrel.visible=close;
    simple.visible=yoke.visible=!close
 }
 fixed.visible=barrel.visible=fork.visible=false;
 reset();detailCallbacks.push(refresh);
 return {aim,reset,calibrate}
}
