// 汐光集 · 游鳞花信. Metres, X towards the sea. Night illumination uses
// the existing local light volume. No new light nodes, canvases in the
// render loop, timer, account flags or scene-wide post-processing.
const Night10=(()=>{
 const {PI,sin,cos,min,max,abs,hypot}=Math,TAU=2*PI,mid=-500,base=1.714,deck=4.136;
 const smooth=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const wrap=(v,n)=>((v%n)+n)%n;
 function level(minutes=IslandClock.visual){
   if(!Number.isFinite(minutes))return 0;
   const m=wrap(minutes,1440);
   return smooth(1092,1118,m)*(1-smooth(1407,1425,m))
 }
 const period=73;
 function phase(seconds=Trips.clock()){return Number.isFinite(seconds)?wrap(seconds,period)/period:0}
 function bloom(seconds=Trips.clock()){
   const a=phase(seconds)*period;
   return smooth(35,55,a)*(1-smooth(61,72.9,a))
 }
 const title='汐光花廊',id='nightPetals';
 const stations=[[920,base,mid],[948,base,mid],[977,base,mid],[994,base,mid],[1025,base,mid],[1049,base,mid],[1081,deck,mid]];
 const {group,model,visibility,hash,phong}=R8,L=Lantern9.lighting;
 const root=group('汐光集 · 游鳞灯影',scene),layers=[];
 const structure=group('汐光集 · 竹弓鱼灯',Lantern9.root),shops=group('汐光集 · 临街作坊',Lantern9.root);
 root.visible=false;
 const U={tide:{value:0},intensity:{value:0},swell:{value:0},harbour:{value:1},
   lit:L.dayBright,dark:L.midnight,solar:fx.dir,fibre:{value:islandTextures.fabric},
   wake:L.wake,guest:L.dye,pattern:L.pattern};
 const wood=0x915333,wheat=0xe9bd85,gold=0xcd8e49,bronze=0x8d5732,cord=0x453228,
       pine=0x2b5452,ink=0x203638,ivory=0xffefd3;
 function finish(name,shine,spec){
   const m=phong(name,0xffffff,shine,spec,{vertexColors:true});
   m.userData.islandLight=true;L.bind(m);
   return m
 }
 const joinery=R8.oak.clone(),ware=finish('釉陶与食材',48,0x51453e);
 joinery.name='竹篾与胡桃木';joinery.onBeforeCompile=R8.oak.onBeforeCompile;
 joinery.customProgramCacheKey=()=>R8.oak.customProgramCacheKey();
 joinery.userData.islandLight=true;L.bind(joinery);
 const fish=[],beads=[],pools=[];
 const motion=`
   uniform float tide,intensity,swell,harbour;
   uniform vec2 wake;
   float crest(vec3 p){
     float run=abs(abs(p.x-wake.x)+.375*abs(p.z+500.)-wake.y);
     return 1.-smoothstep(.67,10.4,run);
   }
   float change(vec3 p){
     float q=.5+.5*cos(3.*tide-p.x*.146+(p.z+500.)*.477);
     return intensity*mix(1.,harbour,smoothstep(1052.,1074.,p.x))*(.53*q*q*q+.29*swell+crest(p));
   }`;
 // A ribbed rice-paper shell. The back and belly have different profiles.
 // Tail lobes and paired fins are separate ruled surfaces sewn into the body.
 // A single indexed shape is shared across the avenue and both pier galleries.
 function carpShape(){
   const p=[],uv=[],ix=[],sides=18;
   const ring=[[-.466,.006,.013,-.014],[-.441,.048,.06,.001],[-.395,.077,.107,.009],
     [-.334,.096,.145,.012],[-.253,.113,.171,.013],[-.164,.117,.181,.012],
     [-.07,.11,.171,.009],[.018,.091,.146,.006],[.098,.071,.113,-.002],
     [.172,.049,.077,-.011],[.242,.031,.048,-.017],[.288,.023,.036,-.014],[.302,.011,.026,-.012]];
   function row(x,y,z,u,v,k,j,a,n){
     const m=p.length/3;
     p.push(x,y,z);uv.push(u,v,k);
     if(j&&a)ix.push(m-n-2,m-1,m,m-n-2,m,m-n-1)
   }
   for(let j=0;j<ring.length;j++)for(let i=0;i<=sides;i++){
     const [z,w,h,dy]=ring[j],a=TAU*i/sides,s=cos(a);
     row(w*sin(a),dy+s*h*(s>0?1:.924),z,j,s,0,j,i,sides)
   }
   function sheet(kind,fn,n=9,m=6){
     for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
       const t=j/n,q=i/m;
       row(...fn(t,q),t,q,kind,j,i,m)
     }
   }
   for(const k of [-1,1]){
     // Forked caudal fan, scalloped trailing edges and a rolled tip.
     sheet(1,(t,q)=>{
       const edge=t*(.167+.064*q-.014*cos(q*PI*5)*t*t);
       return [.067*t*t+.024*sin(q*PI)*t,-.014+k*(.003+.038*q+edge*(.29+.64*q)),
               .234+.048*q+t*(.178+.153*q)+.037*sin(q*PI)*t]
     });
     sheet(2,(t,q)=>[k*(.089+.056*t+.021*sin(PI*q)),.016-.152*t+.073*(q-.5)*(1.-.77*t),
        -.217+.076*q+t*(.165+.047*q)],6,4)
   }
   sheet(2,(t,q)=>[.014*sin(q*PI)*t,.135-.059*q+.024*sin(PI*q)+t*(.024+.089*sin(PI*q)),
     -.22+.362*q+.095*t],4,9);
   sheet(2,(t,q)=>[-.009*t,-.109+.055*q-.082*sin(q*PI)*t,-.038+q*.216+t*.069],4,6);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('art',new T.Float32BufferAttribute(uv,3));g.setIndex(ix);g.computeVertexNormals();
   g.computeBoundingSphere();g.boundingSphere.radius+=.061;return g
 }
 function hang(mat,len,shade,anchor,posts){
   const m=mat.clone().scale(new V(len,len,len)),at=(x,y,z)=>new V(x,y,z).applyMatrix4(m).toArray();
   fish.push([m,shade]);
   // Two clips pass through the spine. Both cords terminate on cross-ties,
   // independently of the motion of the flexible tail.
   for(let [y,z] of [[.173,-.253],[.101,.098]]){
     const p=at(0,y,z),[a,b]=anchor(p);
     const q=a.map((v,j)=>(v+b[j])*.5);
     if(hypot(...a.map((v,j)=>v-b[j]))>.002)posts.pole(a,b,.026,bronze,joinery,6);
     posts.pole(p,q,.014,cord,joinery,5);
     posts.disc(p[0],p[1],p[2],.037,.077,gold,joinery,7)
   }
 }
 function rig(){
   const m=model(structure,false);
   // Reuse actual 7.574 m collars on the even-numbered street poles.
   // A crossbar at each drop transfers the load to the paired bamboo ribs.
   for(let j=0;j<=8;j+=2){
     const x=912+13.998*j,bow=(s,z)=>{
       const f=1-(z/6.716)**2;
       return [x+s*(.048+.31*f),7.574+2.415*f,mid+z]
     };
     for(let k of [-1,1]){
       m.disc(x,7.559,mid+6.716*k,.158,.154,gold,joinery,9);
       m.pole([x,6.856,mid+6.716*k],bow(k,k*5.701),.044,bronze,joinery,6);
       const path=Array.from({length:27},(_,i)=>bow(k,6.716*(i/13-1)));
       m.pipe(path,.056,wood,joinery,6,26)
     }
     for(let i=-8;i<=8;i++){
       const z=i*.772,a=bow(-1,z),b=bow(1,z);
       m.pole(a,b,.027,wheat,joinery,6);
       m.disc(x,a[1]-.059,a[2],.05,.111,gold,joinery,6);
       beads.push([x,a[1]-.124,a[2],.087,0])
     }
     const anchor=p=>[bow(-1,p[2]-mid),bow(1,p[2]-mid)];
     const tones=[[0xf38649,0xffc975,0xc45034],[0xd0442b,0x74bfa7,0xffba54],
       [0xe0762f,0xb83828,0xffbf74],[0x61afa2,0xffba60,0xcc5537],[0xd24226,0xf6ba55,0xf59656]][j/2];
     for(let i of [0,-1,1]){
       const length=i?1.81:3.47,z=i*3.514+.197*sin(j*2.7),y=i?7.816+.18*i*cos(j):8.142;
       const yaw=(j%4===0)!==(i===1)?0:PI;
       const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(i?-.067:.073,yaw,0,'YXZ')).setPosition(x,y,mid+z);
       hang(mat,length,tones[i===0?0:i<0?1:2],anchor,m)
     }
     pools.push([x,base+.025,mid,3.56,2.39,1])
   }
   // Shorter pairs sit on the inner gallery rails, outside the view of the
   // aircraft. Keep the centre of the theatre completely open.
   for(const k of [-1,1])for(let i of [1,2]){
     const x0=1090-16.213+i*4.535,x=x0+2.2675,z=mid+k*8.185;
     m.pole([x0,8.868,z],[x0+4.535,8.868,z],.054,wood,joinery,7);
     let mat=new T.Matrix4().makeRotationY(k*PI*.5).setPosition(x,7.508,z);
     hang(mat,2.633,i===2?0xe4522a:0xe99a38,p=>[[p[0],8.868,z],[p[0],8.868,z]],m)
   }
   m.end();
   const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
     vertexShader:motion+`
       attribute vec3 art;
       varying vec3 cut,cloth,tint;
       varying vec4 light;
       uniform vec3 guest,solar;
       uniform float lit;
       void main(){
         vec3 o=instanceMatrix[3].xyz;
         vec3 p=position;
         float flick=sin(5.*tide+o.x*.315+o.z*.7-9.*p.z);
         p.x+=.047*smoothstep(.229,.614,p.z)*flick;
         vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);
         float impulse=crest(w.xyz);
         float lamp=change(w.xyz);
         light=vec4(lit,clamp(lamp,0.,1.4),dot(normalize(mat3(instanceMatrix)*normal),solar),impulse);
         tint=pow(max(vec3(.0001),mix(instanceColor,guest,.96*impulse)),vec3(.454545));
         cut=art;cloth=position.zyx;
         gl_Position=projectionMatrix*viewMatrix*w;
       }`,
     fragmentShader:`
       varying vec3 cut,cloth,tint;
       varying vec4 light;
       uniform sampler2D fibre;uniform float pattern;
       float stroke(float d,float width){
         float aa=clamp(fwidth(d)*.64,.0008,.025);
         return 1.-smoothstep(width,width+aa,abs(d));
       }
       void main(){
         float x=cloth.x,y=cloth.y,u=cut.x,q=cut.y;
         vec3 gilt=vec3(1.,.811,.421),paper=vec3(1.,.929,.731),ink=vec3(.218,.076,.033);
         float grain=.963+.081*texture2D(fibre,cloth.xy*vec2(2.,3.)).g;
         vec3 c=tint;
         float lamp=.69,outline=0.;
         if(cut.z<.5){
           float flanks=1.-smoothstep(.69,1.,abs(q));
           float rib=stroke(fract(u+.5)-.5,.021);
           c=mix(c,paper,(1.-smoothstep(-.86,-.11,q))*.86);
           c=mix(c,ink,.213*smoothstep(.3,1.,q));
           // Overlapping scales, the gill seam and a pinstripe at the belly.
           float r=(y+.009*sin(17.*x))/.051,v=fract(r)-.5;
           float s=x/.067+.5*mod(floor(r),2.)+.81*v*v;
           float mark=stroke(fract(s)-.5,.037);
           if(pattern>.5&&pattern<1.5)mark=mix(mark,stroke(fract(s+abs(v))-.5,.051),light.w);
           if(pattern>1.5)mark=mix(mark,stroke(length(vec2(fract(s)-.5,v))-.293,.041),light.w);
           float detail=1.-smoothstep(.018,.041,fwidth(x));
           float scales=mark*flanks*detail*smoothstep(-.239,-.18,x);
           c=mix(c,gilt,.52*scales+.62*stroke(q+.472-.047*sin(16.*x),.012));
           c=mix(c,ink,.343*rib*detail);
           float gill=stroke(x+.229+2.69*y*y,.003);
           c=mix(c,gilt,.922*gill);
           c=mix(c,ink,stroke(y+.016+2.67*(x+.466)*(x+.466),.005)*(1.-smoothstep(-.434,-.383,x)));
           lamp=.51+.31*flanks+.23*(1.-smoothstep(.03,.36,abs(x+.123)));
           vec2 eye=vec2(x+.337,y-.047);
           float d=length(eye);
           c=mix(c,ink,1.-smoothstep(.050,.055,d));
           c=mix(c,gilt,1.-smoothstep(.043,.047,d));
           c=mix(c,paper,1.-smoothstep(.036,.039,d));
           c=mix(c,ink*.46,1.-smoothstep(.022,.027,d));
           c=mix(c,paper,1.-smoothstep(.006,.009,length(eye+vec2(.008,-.01))));
           outline=1.-smoothstep(.045,.055,d);
         }else{
           float line=stroke(fract(6.*q+.5)-.5,.063);
           c=mix(c,gilt,.66*u);
           c=mix(c,ink,.357*line);
           c=mix(c,paper,.62*smoothstep(.871,.956,u));
           lamp=.642+.241*sin(u*3.14);
         }
         vec3 day=c*(.692+.268*abs(light.z));
         vec3 glow=c*(lamp+.184*light.y)+vec3(.129,.063,.016)*lamp*(1.-outline);
         gl_FragColor=vec4(mix(day,glow,light.x)*grain,1.);
       }`});
   const school=new T.InstancedMesh(carpShape(),material,fish.length);
   school.name='游鳞 · 绢纸、描金与双尾';
   fish.forEach(([mat,c],i)=>{school.setMatrixAt(i,mat);school.setColorAt(i,new T.Color(c))});
   school.computeBoundingSphere();structure.add(school)
 }
 rig();

 // Two selling bays per side. The deep end of each sill holds tools, the
 // street end holds freshly prepared samples. At the original service and
 // sales counters there is still clear access on both sides of the helper.
 const trades=[
   ['朝汐鱼铺',938,-514,0x225978,'鲜鱼上冰','码头直送','CATCH OF THE DAY'],
   ['海盐手作',938,-486,0x984538,'切皂成形','海盐冷制','SALT & COCONUT'],
   ['炭火小馆',970,-514,0x883e2f,'串烤备料','炭火现烤','FROM THE GRILL'],
   ['莓屿茶饮',970,-486,0x216553,'单杯手冲','鲜莓茶点','BREW & BAKES'],
   ['潮玩灯铺',1002,-514,0x205453,'灯具装配','海岸夜灯','COASTAL LIGHTS'],
   ['染灯工坊',1002,-486,0x824459,'扎篾糊绢','六色试染','PAPER & SILK']
 ];
 const porcelain=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 porcelain.name='灯芯与反光罩';
 const cube=new T.BoxGeometry(),dropG=new T.SphereGeometry(1,9,6),chip=new T.IcosahedronGeometry(1,0);
 // Consolidate small objects by material. Wheel-thrown vessels use open
 // profiles with a return lip. Nothing here is an additional action target.
 function tools(node){
   const b=model(node,false);
   const box=(x,y,z,w,h,d,c,rot)=>b.primitive(cube,x,y,z,w,h,d,c,ware,rot);
   const dot=(x,y,z,w,h,d,c,rot)=>b.primitive(dropG,x,y,z,w,h,d,c,ware,rot);
   const disc=(x,y,z,r,h,c,n=12)=>b.disc(x,y,z,r,h,c,ware,n);
   const line=(a,d,r,c,n=6)=>b.pole(a,d,r,c,ware,n);
   const pipe=(a,r,c,n=9)=>b.pipe(a,r,c,ware,5,n);
   const face=(a,d,e,f,c)=>b.face(a,d,e,f,c,ware);
   function spin(x,y,z,path,c,n=14,mat=ware){
     const g=new T.LatheGeometry(path.map(([h,r])=>new T.Vector2(r,h)),n);
     b.primitive(g,x,y,z,1,1,1,c,mat);g.dispose()
   }
   function tray(x,y,z,w,d,c){
     box(x,y+.019,z,w-.004,.038,d-.004,c);
     for(let k of [-1,1]){
       box(x,y+.054,z+k*(d*.5-.013),w,.032,.026,wheat);
       box(x+k*(w*.5-.013),y+.059,z,.026,.042,d-.052,wood)
     }
   }
   function jar(x,y,z,h,r,c,band){
     spin(x,y,z,[[0,.89*r],[.021,r],[h*.77,r],[h*.85,r*.74],[h*.871,r*.51],[h*.95,r*.51]],c,12);
     disc(x,y+h*.965,z,.596*r,h*.081,gold);
     disc(x,y+h*.44,z,r+.001,h*.292,band);
     line([x,y+.44*h,z+r],[x,y+.44*h,z+r+.003],.246*r,c,9)
   }
   return {b,box,dot,disc,line,pipe,face,spin,jar,tray,end:b.end}
 }
 // Sample trays are deliberately compact enough for the front side stands.
 // Only one model of each tray or tool is built, and its instances point out
 // towards the customer, even on the south side of the street.
 function present(room,index,tool,recipe){
   const node=new T.Group(),q=tools(node);
   recipe(q);q.end();
   const slots=tool?[[-7.153,2.951,-1.904,-PI*.5],[7.153,2.951,-1.904,PI*.5]]:
     [[-7.153,2.951,1.186,-PI*.5],[7.153,2.951,1.186,PI*.5],
      [-6.173,3.1195,3.844,0],[6.173,3.1195,3.844,0]];
   for(let o of node.children){
     const pack=new T.InstancedMesh(o.geometry,o.material,slots.length);
     pack.name=trades[index][0]+' · '+trades[index][tool?4:5];
     for(let i=0;i<slots.length;i++){
       let [x,y,z,a]=slots[i];
       const s=i<2?1:i===2?.846:1.023;
       pack.setMatrixAt(i,new T.Matrix4().makeRotationY(a).scale(new V(s,s,s)).setPosition(x,y,z))
     }
     pack.receiveShadow=true;pack.computeBoundingSphere();room.add(pack)
   }
 }
 // Sea bream on crushed ice. The same cross-sections form the silver flank,
 // dark dorsal stripe, ivory belly, fins and the forked tail of each fish.
 function catchTray(q){
   const {tray,line,face,dot,disc}=q;
   tray(0,0,0,1.119,.505,pine);
   for(let i=0;i<47;i++){
     const x=(i%12-5.5)*.084,z=(Math.floor(i/12)-1.5)*.107;
     q.b.primitive(chip,x,.075,z,.078,.042+.015*hash(i,2),.075,i%3?0xd5eeed:0xa9d5d5,ware,[.04,i*.77,.24])
   }
   for(let i=0;i<3;i++){
     const x=.27*(i-1),a=i*.137+.473;
     const pt=(u,h,v)=>[x+u*cos(a)-v*sin(a),.152+h-.043*u,u*sin(a)+v*cos(a)];
     const profile=[[-.231,.007],[-.185,.025],[-.11,.063],[-.041,.089],[.057,.092],[.134,.065],[.19,.016]];
     const at=(j,t)=>pt(profile[j][0],profile[j][1]*.73*sin(t),profile[j][1]*cos(t));
     for(let j=1;j<profile.length;j++)for(let k=0;k<10;k++){
       const a=TAU*k/10,b=a+TAU/10;
       face(at(j-1,a),at(j,a),at(j,b),at(j-1,b),[0xf1e6ce,0xced9cd,0xa7c6c4,0x6d9fa7,0x2a576d,0x305260,0x66929a,0x95bebf,0xb2cecc,0xf2e6d5][k])
     }
     for(let k of [-1,1])face(pt(-.184,.009,k*.021),pt(-.264,.025,k*.083),pt(-.242,.021,k*.012),pt(-.193,0,0),0x446876);
     face(pt(-.115,.049,-.024),pt(-.096,.052,-.118),pt(.016,.063,-.075),pt(.014,.058,-.026),0x476674);
     face(pt(.071,.065,.013),pt(-.025,.091,.076),pt(-.007,.074,.019),pt(.03,.07,-.005),0x66959a);
     line(pt(.132,.048,.021),pt(.131,.057,.021),.02,0xdeb479,9);
     line(pt(.132,.055,.021),pt(.131,.061,.021),.012,0x17252a,8);
     q.pipe([pt(.131,.026,.052),pt(.09,.061,.026),pt(.087,.063,-.033)],.0037,ink,5)
   }
   for(let i=0;i<2;i++){
     let x=i?.417:-.395,z=i?-.122:.126;
     disc(x,.139,z,.079,.048,0xe4af35);disc(x,.164,z,.072,.005,ivory);disc(x,.168,z,.064,.003,0xffd346);
     for(let j=0;j<7;j++)line([x,.17,z],[x+.065*cos(j*TAU/7),.17,z+.065*sin(j*TAU/7)],.0028,ivory,4);
     dot(x-.061,.146,z+.039,.086,.015,.027,0x739445,[.13,.9,.14])
   }
 }
 function fillet(q){
   const {box,disc,jar,line,face}=q;
   box(0,.028,0,1.711,.056,.477,0x9c5e3b);
   for(let x of [-.47,-.104,.262]){
     for(let i=0;i<9;i++){
       const v=(u,t)=>[x+(u-.5)*.301+.012*cos(t*3.1),.104+.054*sin(u*PI)+.012*sin(t*PI),-.145+.29*t];
       const a=i/9,b=(i+1)/9;
       face(v(a,0),v(a,1),v(b,1),v(b,0),i%3?0xe87546:0xf6a170);
       for(let k of [0,1]){
         let p=v(a,k),r=v(b,k);face(p,r,[r[0],.055,r[2]],[p[0],.055,p[2]],k?0xed8454:0x54777b)
       }
       if(i%2===0)line(v(a,0),v(a,1),.004,0xffcf9e,4)
     }
     for(let i of [0,1]){
       const a=x+(i-.5)*.301;
       face([a,.055,-.145],[a,.109,-.145],[a,.109,.145],[a,.055,.145],0xe17945)
     }
   }
   jar(.646,.056,-.044,.363,.085,0x65847a,ivory);
   disc(-.726,.126,0,.084,.14,0xc7d9d0);disc(-.726,.198,0,.077,.01,ivory)
 }
 function soaps(q){
   const {tray,disc,box,line,dot}=q;
   tray(0,0,0,1.095,.508,0x9b6844);
   for(let j=0;j<4;j++)for(let i=0;i<(j%2?3:2);i++){
     const x=.245*(j-1.5),z=-.08+i*.049,h=.097+.115*i;
     const c=[0xf5e7c7,0x9cbba6,0xeaaf8e,0x8faaa8][j];
     disc(x,h,z,.11,.113,c,16);disc(x,h+.05,z,.106,.018,c,16);
     box(x,h+.059,z,.058,.005,.213,0xead5ae);
     for(let k of [-1,1])box(x,h,z+.108*k,.058,.116,.007,0xe2ca9e);
     disc(x,h+.064,z,.029,.009,0x934333);disc(x,h+.069,z,.016,.003,gold,8)
   }
   for(let i=0;i<4;i++){
     let x=(i-1.5)*.22;
     line([x-.059,.082,.136],[x+.08,.101,.145],.004,pine);
     for(let k=0;k<4;k++)dot(x+.027*k,.096,.144+.015*(k%2),.029,.009,.011,0x82669a,[0,.54-k*.37,0])
   }
 }
 function cutter(q){
   const {box,line,jar,disc}=q;
   box(-.146,.042,0,1.222,.084,.427,wood);
   box(-.185,.167,0,.97,.166,.243,0xe4cb96);
   box(-.185,.254,0,.97,.016,.243,0x8fad9b);
   for(let j=0;j<7;j++){
     const x=-.682+j*.141;
     box(x,.167,0,.009,.174,.248,0xb58e66);
     box(x,.263,0,.009,.006,.247,0x718a72)
   }
   for(let k of [-1,1]){
     const z=k*.186;
     box(-.135,.121,z,1.208,.077,.036,wheat);
     line([-.115,.145,z],[.069,.583,z],.027,bronze);
     line([-.115,.145,z-.032],[-.115,.145,z+.032],.036,gold)
   }
   line([.069,.583,-.228],[.069,.583,.228],.036,wood);
   line([.021,.475,-.186],[.021,.475,.186],.004,0xc9d6cf);
   jar(.66,0,-.038,.416,.109,0x8b6038,ivory);
   disc(.987,.092,0,.144,.184,0x9dbaa6);
   for(let i=0;i<20;i++)q.b.primitive(chip,.987+.095*sin(2.4*i),.194,cos(2.4*i)*.091,.043,.038,.045,ivory,ware)
 }
 function brochettes(q){
   const {tray,line,dot,box}=q;
   tray(0,0,0,1.121,.483,0x343532);
   for(let i=0;i<5;i++){
     let x=.166*(i-2),z=.077*(i-2);
     line([x-.157,.112,z+.073],[x+.157,.151,z-.073],.009,wheat);
     for(let j=0;j<4;j++){
       let u=x+(j-1.4)*.059,v=z-(j-1.4)*.028;
       if(j===2)box(u,.136,v,.045,.071,.088,i%2?0xa13920:0x668336,[0,-.45,.13]);
       else{
         dot(u,.138,v,.043,.045,.066,j===0?0xd78235:0xc7632d,[0,-.47,.172]);
         for(let k of [-1,1])line([u-.015,.18,v+k*.011],[u+.015,.175,v+k*.011-.014],.003,0x702c1a,4)
       }
     }
   }
 }
 function robata(q){
   const {box,line,dot,face}=q;
   box(0,.076,0,1.64,.152,.421,ink);box(0,.154,0,1.57,.009,.378,0x592c24);
   for(let j=0;j<29;j++){
     let x=(j-14)*.054;
     q.b.primitive(chip,x,.164,.084*sin(j*1.8),.083,.046,.094,j%3?0x77301f:0xed7337,ware);
     line([x,.194,-.209],[x,.194,.209],.009,0x5e5850)
   }
   for(let k of [-1,1])line([-.829,.192,k*.212],[.829,.192,k*.212],.019,0x918573);
   for(let j=-2;j<=2;j++){
     let x=.306*j;
     // Fluted scallop valves on the grill, with a round adductor and roe.
     const pt=(a,t)=>[x+.144*sin(a)*t,.208+.041*t*t+.009*cos(a*28)*t,.117-.225*cos(a)*t];
     for(let i=0;i<20;i++){
       const a=(i-10)*.131,b=a+.131;
       face(pt(a,.07),pt(a,1),pt(b,1),pt(b,.07),i%2?0xf2d1a1:0xd3af8b)
     }
     dot(x,.256,-.018,.068,.037,.067,0xffe6af);
     dot(x+.064,.251,.018,.024,.026,.055,0xee832c,[.13,.6,-.16]);
     for(let i=-1;i<=1;i++)box(x+.026*i,.291,.004-.021*i,.009,.007,.033,0x6b8841,[0,i*.47,0])
   }
 }
 function tea(q){
   const {spin,disc,line,pipe,dot,tray}=q;
   tray(0,0,0,1.094,.504,0x95533a);
   for(let k of [-1,1]){
     const x=.29*k;
     disc(x,.058,0,.19,.037,0x9ec7bb,16);
     spin(x,.075,0,[[0,.076],[.012,.089],[.051,.101],[.126,.116],[.14,.111],[.137,.103],[.029,.074]],ivory);
     pipe([[x+.091,.186,0],[x+.169,.192,0],[x+.161,.133,0],[x+.092,.104,0]],.013,ivory);
     disc(x,.198,0,.104,.008,0x843f26);disc(x,.205,0,.091,.007,0xc08150);
     for(let j=-2;j<=2;j++)dot(x+.023*j,.212,0,.011,.004,.047-.009*abs(j),0xffeac8,[0,.27*j,0]);
     for(let i=0;i<3;i++)dot(x+.046*i-.043,.107,.133,.027,.022,.025,i===0?0xa52d33:0x3e4068)
   }
 }
 function filterBar(q){
   const {spin,disc,pipe,line,jar,box}=q;
   // Copper gooseneck with a rising spout and a rear timber carry loop.
   spin(-.49,0,0,[[0,.145],[.024,.181],[.085,.193],[.242,.143],[.256,.118],[.306,.11],[.321,.121],[.336,.03]],0xb56436,18);
   disc(-.49,.344,0,.036,.048,ink);
   pipe([[-.34,.079,0],[-.24,.105,0],[-.175,.329,0],[-.082,.39,0],[-.026,.377,0]],.018,bronze,16);
   pipe([[-.601,.282,0],[-.763,.268,0],[-.772,.112,0],[-.667,.099,0]],.024,ink);
   disc(.193,.024,0,.199,.048,wood);
   spin(.193,.048,0,[[0,.098],[.036,.118],[.15,.073],[.215,.092],[.219,.083],[.16,.064]],0x587b79);
   spin(.193,.257,0,[[0,.035],[.195,.156],[.202,.151],[.05,.047]],ivory);
   disc(.193,.26,0,.12,.019,gold);disc(.193,.413,0,.118,.007,0x5a3627,16);
   for(let j=0;j<13;j++){
     let a=j*TAU/13;
     line([.193+.042*cos(a),.279,.042*sin(a)],[.193+.156*cos(a+.184),.451,.156*sin(a+.184)],.005,wheat,4)
   }
   jar(.643,0,0,.366,.127,pine,wheat);jar(.947,0,0,.314,.127,0x823d2e,ivory)
 }

 function nightlights(q){
   const {b,disc,pipe,line,spin}=q;
   for(let j=-1;j<=1;j++){
     const x=j*.357,h=j?.266:.379;
     disc(x,.026,0,.143,.052,wood,16);
     disc(x,.062,0,.127,.02,gold);
     spin(x,.072,0,[[0,.091],[h*.24,.129],[h*.75,.129],[h,.091]],j===1?0xe69047:0xffdda0,18,porcelain);
     for(let t=0;t<8;t++){
       const a=t*TAU/8,p=(y,r)=>[x+r*cos(a),y,r*sin(a)];
       pipe([p(.071,.093),p(.072+h*.24,.134),p(.072+h*.754,.134),p(.072+h,.093)],.006,bronze,6)
     }
     disc(x,h+.081,0,.113,.023,pine);
     disc(x,h+.102,0,.074,.026,gold);
     pipe([[x-.063,h+.115,0],[x-.048,h+.193,0],[x,h+.21,0],[x+.048,h+.193,0],[x+.063,h+.115,0]],.007,ink)
   }
 }
 function lampShop(q){
   const {line,disc,box,pipe,dot}=q;
   for(let i of [-1,0,1]){
     const x=i*.51,y=i===1?.17:.098;
     box(x,y*.5,0,.448,y,.362,pine);
     box(x,y-.019,0,.454,.019,.367,gold);
     disc(x,y+.043,0,.121,.086,wood);
     line([x,y+.053,0],[x,y+.155,0],.018,bronze);
     const h=y+.289;
     q.b.primitive(dropG,x,h,0,.161,.161,.161,0xffdc91,porcelain);
     for(let j=0;j<6;j++){
       const t=j*2.37;
       dot(x+.127*cos(t),h+.117*sin(t),.113,.009,.008,.009,ink)
     }
     const p=Array.from({length:15},(_,j)=>[x+.222*cos(j*TAU/14),h+.193*sin(j*TAU/14),.088*cos(j*TAU/14)]);
     pipe(p,.01,gold,17);
     dot(x+.216,h,.088,.034,.033,.034,0xb85732)
   }
 }
 function pigments(q){
   const {disc,spin,dot,pipe,line,tray}=q;
   tray(0,0,0,1.115,.498,wood);
   for(let i=0;i<6;i++){
     let x=((i%3)-1)*.28,z=i>2?.105:-.106;
     spin(x,.039,z,[[0,.074],[.02,.082],[.117,.1],[.126,.093],[.076,.078]],0xbecfbd);
     disc(x,.144,z,.089,.007,Lantern9.tones[i][1]);
     line([x-.018,.142,z],[x+.047,.253,z-.028],.007,ink);
     line([x+.047,.253,z-.028],[x+.133,.402,z-.061],.008,wheat);
     dot(x-.01,.161,z-.003,.014,.037,.013,Lantern9.tones[i][1],[.117,0,-.53])
   }
 }
 function ribs(q){
   const {line,pipe,disc,box}=q;
   box(0,.03,0,1.517,.421*.14,.397,wood);
   for(let k of [-1,1]){
     const x=.37*k,h=k===1?.576:.407;
     disc(x,.071,0,.117,.03,bronze);
     disc(x,.083+h,0,.081,.033,ink);
     for(let j=0;j<12;j++){
       const a=j*TAU/12,p=(r,l)=>[x+r*cos(a),.082+h*l,r*sin(a)];
       pipe([p(.083,0),p(.169,.211),p(.19,.51),p(.163,.813),p(.078,1)],.0062,wheat,7)
     }
     for(let j=1;j<=3;j++){
       const t=j/4,r=.194-.279*(t-.5)**2;
       pipe(Array.from({length:13},(_,i)=>[x+r*cos(i*TAU/12),.082+h*t,r*sin(i*TAU/12)]),.0053,0x9d5633,14)
     }
   }
 }
 const recipes=[[catchTray,fillet],[soaps,cutter],[brochettes,robata],[tea,filterBar],[nightlights,lampShop],[pigments,ribs]];

 // Hand-drawn shop marks printed on the hanging cloth inside each stall.
 // Front faces use the shared, demand-paged sign cache. The same print
 // hangs at both ends of the beam, with reversed stands kept legible.
 function tradePrint(index,tint){
   const art=[
     ['M44 109 Q110 20 233 81 Q253 91 260 105 Q244 123 216 133 Q131 163 44 109 L14 139 Q34 104 14 75 Z',
      'M193 68 Q165 100 192 140 M89 75 Q119 40 165 47 L153 63 M98 139 Q125 168 167 155 L154 146 M204 93 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M231 106 Q246 110 255 105 M156 100 Q132 91 115 117 Q141 119 156 100 M69 95 Q79 106 66 115 M85 87 Q99 103 84 121 M103 82 Q113 91 105 102'],
     ['M36 100 Q45 144 98 160 L92 171 H174 L170 161 Q220 145 232 100 Q153 120 36 100 Z M36 100 Q31 82 120 78 Q213 75 232 100 M141 101 L216 21 Q238 12 239 35 L168 103',
      'M55 92 L78 65 L99 72 L118 61 L138 85 M80 64 L73 45 L102 33 L114 61 M84 43 L93 52 L101 35 M140 60 L126 39 L145 30 L159 44 L140 60 M73 120 Q89 149 147 147'],
     ['M60 104 Q121 118 209 104 L196 130 Q146 142 77 130 Z M101 134 L90 163 M182 134 L195 163 M83 92 L39 60 M117 94 L81 49 M176 94 L205 58 M196 92 L236 68',
      'M125 93 C96 80 102 64 117 45 Q116 68 131 65 C149 52 130 35 150 15 Q150 36 169 54 Q182 78 156 94 C164 80 146 76 145 65 Q136 78 137 94 M73 94 Q142 88 216 94 M47 56 L62 50 L83 66 L70 74 Z M202 60 L221 42 L229 53 L214 66 Z'],
     ['M59 89 Q136 74 208 89 Q205 146 176 153 H93 Q62 140 59 89 Z M204 98 C266 68 250 143 191 136 M45 154 C55 182 216 181 226 154 Q220 150 183 150 M62 91 Q133 110 208 90',
      'M110 72 C83 59 129 44 110 24 M148 66 C135 50 171 42 150 18 M103 118 Q132 146 164 117 Q137 126 132 116 Q121 126 103 118'],
     ['M83 63 H189 L199 79 L187 141 Q138 148 85 141 L73 79 Z M83 63 Q87 47 118 45 C118 14 153 14 153 45 Q184 48 189 63 M76 81 Q136 90 196 81 M85 141 L70 157 Q132 169 202 157 L187 141',
      'M119 46 H153 M133 98 L141 111 L156 113 L144 124 L147 136 L133 129 L121 136 L125 124 L113 113 L128 111 Z M45 60 L19 45 M50 99 H20 M223 60 L249 45 M222 99 H252'],
     ['M86 50 Q21 101 86 141 H160 Q228 99 160 50 Z M86 49 V36 H160 V50 M123 36 V14 M92 142 V151 H153 V142 M123 151 V166 M115 177 L123 165 L131 177 M97 51 Q64 92 98 141 M147 51 Q178 92 147 141 M120 51 V140 M63 80 Q113 90 184 80 M59 102 Q122 113 188 102 M72 123 Q122 130 175 123',
      'M198 128 L239 37 Q249 34 248 40 L208 134 Z M198 128 Q180 133 177 160 Q179 152 197 148 Q211 144 208 134']
   ];
   return R8.signTexture(352,228,(g,w,h)=>{
     g.fillStyle='#'+tint.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);
     g.strokeStyle='#efcf95';g.lineWidth=2.2;g.strokeRect(6,6,w-12,h-12);
     g.save();g.translate(39,18);g.lineJoin='round';g.lineCap='round';
     for(let [i,path] of art[index].entries()){
       g.strokeStyle=i?'#e8b87c':'#fff1cb';g.lineWidth=i?3.3:4.4;g.stroke(new Path2D(path))
     }
     g.restore()
   },trades[index][0]+' · 店印')
 }
 function serviceDetail(index,m){
   if(index===3){
     // Tap lever, connection, grate, cup and catch tray under each of
     // the five concentrate bottles in the cafe's existing cold bar.
     m.panel(0,2.944,-4.009,2.107,.076,.256,ink,joinery);
     for(let j=-9;j<=9;j++)m.panel(j*.108,2.987,-4.012,.027,.014,.218,wheat,joinery);
     for(let i=-2;i<=2;i++){
       const x=i*.386;
       m.pole([x,3.473,-4.043],[x,3.58,-4.002],.017,gold,joinery,6);
       m.disc(x,3.591,-4.002,.033,.093,wood,joinery,9);
       m.disc(x,3.42,-4.047,.041,.086,bronze,joinery,9);
       m.disc(x,3.232,-4.054,.041,.018,gold,joinery,9);
       if(i%2){
         m.disc(x,3.071,-4.025,.066,.149,ivory,joinery,12);
         m.disc(x,3.148,-4.025,.062,.007,wood,joinery,12)
       }
     }
   }
   if(index===2){
     // Skewers rest across the existing grate with the handles on the
     // cool lip. Leave a gap in the centre for the column of steam.
     for(let k of [-1,1])for(let j=0;j<5;j++){
       const x=k*(.55+.342*j);
       m.pole([x,3.266,-4.897],[x+.081,3.287,-3.973],.014,wheat,joinery,6);
       for(let l=0;l<4;l++){
         m.panel(x+l*.016,3.271,-4.82+l*.157,.18,.119,.139,l===1?0x62803b:l===3?0xaf4024:0xd8813c,ware,0,[.013,j*.071,.146]);
         for(let t of [-1,1])m.panel(x+l*.016,3.333,-4.82+l*.157+t*.029,.159,.008,.012,0x703615,ware)
       }
     }
   }
 }
 function shop(index){
   const [name,x,z,tint,work,sample,subtitle]=trades[index],a=z>mid?PI:0;
   const bay=visibility(group(name+' · 两侧开窗',shops,x,0,z,a),x,3.2,z,84);
   const m=model(bay,false),v=7.153,label=tradePrint(index,tint);
   const grill=index===2?group('炭火小馆 · 当班烤串',bay):null;
   if(grill){
     const cook=model(grill,false);serviceDetail(index,cook);cook.end()
   }else serviceDetail(index,m);
   for(let k of [-1,1]){
     const X=v*k;
     const banner=R8.printOn(bay,label,k*5.913,4.609,-1.743,1.274,.826);
     banner.name=name+' · 织印';
     banner.userData.signRange10=29**2;
     // Narrow timber fins line the dry preparation partition. The opposing
     // bays have solid sills but unobstructed sight lines at standing height.
     for(let i=0;i<11;i++){
       const d=-5.584+.187*i;
       m.panel(X,3.933,d,.223,1.958,.053,i%3?wood:wheat,joinery,0,[0,.31*k,0])
     }
     for(let j=0;j<2;j++){
       const u=j?1.242:-1.861,span=j?2.61:3.29;
       m.panel(X,4.935,u,.307,.126,span,bronze,joinery);
       m.panel(X,4.597,u,.161,.062,span,wood,joinery);
       m.panel(X,4.554,u,.086,.024,span-.18,0xffdd9b,porcelain);
       for(let f=0;f<3;f++)m.panel(X,4.68+.071*f,u,.126,.022,span,wheat,joinery);
       m.panel(X+.106*k,5.329,u,.106,.688,span-.025,tint,joinery);
       // Hinged awning, wood edging and the two jointed supports.
       m.panel(X+.461*k,4.861,u,.951,.056,span,0xecc592,joinery,0,[0,0,-.225*k]);
       m.panel(X+.917*k,4.745,u,.066,.111,span+.073,wood,joinery);
       for(let side of [-1,1]){
         let w=u+side*(span*.5-.05);
         m.pole([X,4.126,w],[X+.784*k,4.786,w],.022,bronze,joinery,7);
         m.pole([X+.119*k,4.949,w],[X+.923*k,4.752,w],.043,wood,joinery,6)
       }
       for(let j=0;j<3;j++)m.panel(X+.152*k,5.312,u+span*(j-1)*.32,.041,.575,.033,wheat,joinery);
       // Side fascia mounted on the solid timber head above the opening.
       const key=work+'-'+j;
       R8.plaque(bay,X+.188*k,5.349,u,j?sample:work,subtitle,2.243,k*PI*.5,
         {bg:'#'+tint.toString(16).padStart(6,'0'),rim:'#e0b77e',ink:'#ffefcd',drawing:key})
     }
     m.panel(X+.278*k,2.906,-1.581,.035,.084,8.542,gold,joinery);
     for(let l of [2.012,2.726])m.panel(X+.103*k,l,-1.581,.072,.071,8.51,wood,joinery);
     for(let i=0;i<24;i++){
       const z=-5.654+i*.349;
       m.panel(X+.107*k,2.371,z,.057,.649,.046,wood,joinery)
     }
     // Warm task strips concealed behind the existing oak shelf nosings.
     m.panel(k*4.057,4.611,-4.991,2.973,.044,.059,0xffdc94,porcelain);
     m.panel(k*4.057,3.762,-4.991,2.973,.044,.059,0xffdc94,porcelain);
     if(partial9.fair36)partial9.fair36.shelfStock(m,index,k,tint,joinery);
     else for(let j=0;j<4;j++){
       let u=k*(3.015+j*.68);
       m.disc(u,4.888,-5.242,.145,.322,j%2?tint:ivory,joinery,11);
       m.disc(u,5.059,-5.242,.156,.036,gold,joinery,11);
       m.disc(u,4.885,-5.242,.147,.107,j%2?ivory:tint,joinery,11)
     }
   }
   const bracket=partial9.fair36?.menuFrame(m,joinery,index);
   m.end();
   const area=visibility(group(name+' · 工作台',bay),x,3.15,z,28);
   // Delay construction of the 12 small inventories until a first visit.
   // A single lazy build is shared by the main view and the reflection.
   area.visible=false;
   displayBays.push({area,index,x,z,grill,bracket})
 }
 const displayBays=[];
 for(let j=0;j<trades.length;j++)shop(j);
 const fair=partial9.fair36?.install({displayBays,trades,recipes,tools,shops,porcelain});
 function stockAt(p){
   for(const b of displayBays){
     if(b.loaded){
       if((p.x-b.x)**2+(p.y-3.15)**2+(p.z-b.z)**2>98**2){
         for(const o of b.area.children){o.dispose();o.geometry.dispose()}
         b.area.clear();b.loaded=false
       }
       continue
     }
     if(!b.area.visible||!shops.visible)continue;
     b.loaded=true;
     for(let j=0;j<2;j++)present(b.area,b.index,!!j,recipes[b.index][j]);
     b.area.traverse(o=>{if(o.geometry)partial9.compress?.(o.geometry,o.material)})
   }
 }

 // Each halo is attached to a real fitting. This pass has no free particles,
 // screen-space blur, projected beams, or unrestricted transparent quads.
 function batch(label,flat,list,vertex,fragment){
   const positions=[],params=[],indices=[];
   for(const [x,y,z,r,d,kind=0] of list){
     for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       if(flat)positions.push(x+r*a,y,z+d*b);
       else positions.push(x,y,z);
       params.push(a,b,r,kind)
     }
     const i=positions.length/3-4;
     indices.push(i,i+1,i+2,i,i+2,i+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('quad',new T.Float32BufferAttribute(params,4));g.setIndex(indices);
   g.computeBoundingSphere();if(!flat)g.boundingSphere.radius+=2.7;
   const m=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,depthWrite:false,
     blending:T.AdditiveBlending,vertexShader:motion+'\nattribute vec4 quad;varying vec2 st;varying vec3 shade;\n'+vertex,
     fragmentShader:'varying vec2 st;varying vec3 shade;\n'+fragment});
   m.forceSinglePass=true;m.toneMapped=false;
   const mesh=new T.Mesh(g,m);
   mesh.name=label;mesh.renderOrder=flat?2:6;
   root.add(mesh);mirrorExcluded.push(m);layers.push(mesh);return mesh
 }
 // Three types of practical light. Paper diffusers stay soft. An amber
 // bead under the arch has a tiny hot centre. The brass planters cast two
 // separated pools with a dark interval between the bulbs.
 const haze=fish.map(([m])=>[...new V(0,0,-.091).applyMatrix4(m).toArray(),m.getMaxScaleOnAxis()*.661,0,1]);
 for(const x of L.bedXs)for(const k of [-1,1])for(const end of [-1,1]){
   const u=x+1.66*end,z=mid+4.769*k;
   pools.push([u,base+.023,z,1.527,1.793,0])
 }
 const halos=batch('竹弓灯珠与鱼灯暖晕',false,[...beads,...haze],`
    varying float fish;
    void main(){
      st=quad.xy;fish=quad.w;
      vec4 p=modelViewMatrix*vec4(position,1.);
      float d=length(p.xyz),fall=1.-smoothstep(47.,99.,d);
      float lamp=change(position);
      shade=vec3(1.,.548,.182)*fall*(intensity*.68+lamp*.604);
      p.xy+=st*quad.z*vec2(1.,1.-.37*fish);
      p.z+=quad.z*.155;
      gl_Position=projectionMatrix*p;
    }`,`
    varying float fish;
    void main(){
      float d=dot(st,st);
      float power=mix(1.32*exp(-8.*d),.087*exp(-2.74*d),fish);
      gl_FragColor=vec4(shade,power*(1.-smoothstep(.54,.99,d)));
    }`);
 const sheen=batch('花台与鱼灯 · 石面余光',true,pools,`
    varying float mark;
    void main(){
      st=quad.xy;mark=quad.w;
      float signal=change(position);
      float fall=1.-smoothstep(23.,54.,length(position-cameraPosition));
      shade=vec3(1.,.554,.213)*fall*mix(.122*intensity,.034*intensity+.062*signal,mark);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,`
    varying float mark;
    void main(){
      float d=dot(st,st),pool=max(.0,1.-d);
      gl_FragColor=vec4(shade,pool*pool*mix(1.41,.81,mark));
    }`);
 // Update once per world view. All overhead choreography uses the shared
 // clock. A visitor's dye preview sweeps outwards without changing room time.
 const view=new V();
 let last=-1e5,curtain=1;
 function refresh(camera,q){
   const p=camera.position,dx=max(0,903-p.x,p.x-1097),dz=max(0,abs(p.z-mid)-17);
   const d2=dx*dx+dz*dz+max(0,p.y-12)**2;
   const reach=q===0?83:q===1?109:145;
   structure.visible=d2<reach*reach&&p.y> -1.63;
   shops.visible=d2<95**2&&p.y> -1.63;
   if(fair)fair.update(p,q);
   else stockAt(p);
   porcelain.color.setRGB(.721+.279*U.lit.value,.667+.283*U.lit.value,.583+.219*U.lit.value);
   const s=Trips.active;
   if(!structure.visible){root.visible=false;U.intensity.value=0;U.wake.value.y=-100;return}
   U.intensity.value=level();
   root.visible=U.intensity.value>.001;
   if(!root.visible){U.wake.value.y=-100;return}
   const v=camera.getWorldDirection(view);
   if((1000.-p.x)*v.x+(6.-p.y)*v.y+(mid-p.z)*v.z+100.*abs(v.x)+6.*abs(v.y)+17.*abs(v.z)<0)root.visible=false;
   const clock=Trips.clock(),dt=clock-last;
   const performing=s?.kind==='lantern'||s?.kind==='lanternEdit'||Trips.peer()?.kind==='lantern';
   const goal=performing?.09:1;
   curtain+=(goal-curtain)*(dt<0||dt>1?1:1-Math.exp(-3.1*dt));last=clock;
   U.tide.value=TAU*phase(clock);U.swell.value=bloom(clock);U.harbour.value=curtain;
   const age=s?.kind===id?s.t-s.ripple:Infinity;
   U.wake.value.set(P.x,age>=0&&age<8.6?age*22.5:-100);
   halos.visible=d2<99*99;sheen.visible=q>0&&d2<54*54
 }
 detailCallbacks.push(refresh);
 function watch(){
   if(level()<.002){toast('汐光花廊每天 18:30 至 23:45 亮灯。');return}
   let selfie=false,wide=false,greet=0,act=-1;
   const reverse=P.x>1018&&P.x<1072,sea=P.x>=1072;
   const aim=sea?.467:reverse?-PI*.5:PI*.5;
   const s={kind:id,title,ripple:-100,buttons:[
     ['Space','引潮',()=>{if(level()>.002){s.ripple=s.t;act=-1}}],
     ['KeyC',()=>selfie?'环顾':'合影',()=>{selfie=!selfie;s.pan=s.tilt=0;act=-1;greet=s.t+1.84}],
     ['KeyQ',()=>wide?'近景':'广角',()=>{wide=!wide;act=-1}],
     ['KeyF','留影',()=>Trips.snapshot('汐光集 · 游鳞花信')],
     ['KeyE','返回步道',()=>Trips.leave(true),'main']
   ]};
   s.tick=()=>{
     const age=period*phase(),part=level()<.002?4:s.t-s.ripple<7.68?5:age<19?0:age<38.4?1:age<61?2:3;
     if(part!==act){
       const name=Lantern9.tones[Trips.book.paper9?.color]?.[0]||Lantern9.tones[0][0];
       Trips.status(['初潮 · 竹弓点灯','听海 · 金鳞逐浪','花信 · 游鱼满街','归帆 · 灯落海台','今夜已散场',name+' · 灯潮沿街散开'][part],
         part===4?'18:30 再来赏灯 · E 返回步道':'空格引潮 · C 合影 · F 留影，染灯工坊可换绢色');
       act=part
     }
   };
   s.enter=()=>s.tick();
   s.lens=()=>{
     const a=aim+s.pan;
     if(!selfie)Trips.camera(P.x,P.y+1.61,P.z,a,(sea?.208:.225)+s.tilt,wide?83:63);
     else{
       const b=state.peer,paired=b&&abs(b.y-P.y)<.41&&hypot(b.x-P.x,b.z-P.z)<3.02;
       const x=paired?(P.x+b.x)*.5:P.x,z=paired?(P.z+b.z)*.5:P.z;
       const dx=-sin(a),dz=cos(a),h=P.y+1.376;
       let r=wide?4.66:paired?4.262:3.856;
       for(let q=.24;q<=r+.139;q+=.14){
         const d=min(q,r);
         if(!cameraClear(x+d*dx,h,z+d*dz,.143)){r=max(.35,d-.21);break}
       }
       Trips.camera(x+r*dx,h,z+r*dz,a,.079+clamp(s.tilt,-.55,.71),wide?70:57)
     }
   };
   s.cast=t=>{
     if(selfie){
       const a=partnerModels[state.seat];
       a.root.visible=true;a.root.position.set(P.x,P.y,P.z);a.root.rotation.set(0,-aim-s.pan,0,'YXZ');
       a.pose(t,0,s.t<greet,'',-.018,false);
       ownGround.visible=true;ownGround.position.set(P.x,P.y+.051,P.z)
     }
   };
   s.free=()=>{U.wake.value.y=-100;partnerModels[state.seat].root.visible=false;ownGround.visible=false};
   Trips.begin(s)
 }
 const [u,y,v]=stations[2];
 Trips.point(id,title,u,y,v,PI/2,.262,'每天 18:30 至 23:45，沿街看竹弓鱼灯。按 E 赏灯，用空格让绢灯沿街点亮，海台可另行编排无人机。',3.31);
 const actions=stations.map(([x,y,z])=>R8.action(x,y,z,3.24,'汐光花廊 · 赏灯与合影',watch,
   ()=>abs(P.x-x)<3.25&&abs(P.y-y)<.71&&level()>.002,-.318));
 return {root,level,phase,bloom,stations,actions,period,id,layers,structure,shops,fair}
})();
