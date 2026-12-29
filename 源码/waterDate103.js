// Moon Bay, Blueberry Shore. The fixed pier is on the dry sand cusp.
// Only the two overhead carriers project out past the edge of the bank.
// X is local to the centre post line. Y and Z are absolute metres.
const WaterDate103=(()=>{
 'use strict';
 const {group,model,phong,plain,wool,brushed,oak,travertine,lerp:L,smooth:S,hash}=R8;
 const X=37.13,H=.529,launch=6.068,pairZ=5.528,span=1.298,rest=H+.482;
 const root=group('归舟花廊 · 两盏潮灯',R8.root,X,0,0),arch=group('海贝双檐与木栈台',root);
 const near=group('手工织帘、晚香花与茶器',root),event=group('归潮 · 水上合灯',root);
 const m=model(arch),q=model(near,false),sides=[-1,1],save=frame.clone(),W=(x,y,z)=>[x+X,y,z];
 const drift=0xcea579,metal=0xb99159,bronze=0x755749,grain=0x825738,ink=0x234853,
       ivory=0xfff5db,stone=0xede6d6,cloud=0xc5ddcf,reed=0x6a8e75,sea=0x558384;
 const white=R8.finish('归舟 · 水磨浅木',islandTextures.wood,[.55,.61,.39],6.02,.052,28,0x312d27,.79);
 const glow=phong('归舟 · 瓷罩内胆',0xffebc1,34,0x786449,{emissive:0xffae52,emissiveIntensity:.29});
 const sail=phong('归舟 · 丝麻帷幕',0xffffff,16,0x393830,{vertexColors:true,transparent:true,opacity:.83,depthWrite:false});
 sail.forceSinglePass=true;
 sail.customProgramCacheKey=()=>'waterDate103/linen';
 sail.onBeforeCompile=shader=>{
   shader.uniforms.dusk103=nightMix;
   shader.vertexShader='varying vec3 canvas103;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n canvas103=position;');
   shader.fragmentShader='varying vec3 canvas103; uniform float dusk103;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 loom103=vec2(canvas103.x+.27*canvas103.z,canvas103.y)*vec2(267.,221.);
      vec2 undulate103=sin(loom103)*(1.-smoothstep(vec2(.91),vec2(2.97),fwidth(loom103)));
      float grain103=dot(undulate103,vec2(.039,.032));
      diffuseColor.a+=grain103;
      diffuseColor.rgb*=1.+grain103;
      totalEmissiveRadiance+=vec3(.108,.051,.013)*dusk103*(1.+.7*cos(canvas103.y*3.));
   `);
 };
 const rim=(a,y,z,r,t)=>[a+r*cos(t),y,z+r*sin(t)];
 const hit=(x,z,w,d,b,t,kind='structure')=>block(X+x,z,w,d,0,b,t,kind);
 const surfaces=[];
 function slab(x,z,w,d,y,h,mat,c){
   m.panel(x,y-h/2,z,w,h,d,c,mat);
   R8.floor(x,z,w,d,y,h);surfaces.push([x+X,z,w,d,y])
 }
 // Ribbon strips and revolved vessels share indexed R8 material batches.
 function patch(b,n,k,f,dye,mat){
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){
     const u=i/n,v=j/k,a=(i+1)/n,t=(j+1)/k;
     b.face(f(u,v),f(a,v),f(a,t),f(u,t),typeof dye==='function'?dye(i,j):dye,mat)
   }
 }
 function turn(b,x,y,z,rows,n=10){
   for(let i=1;i<rows.length;i++){
     const [a,r]=rows[i-1],[v,w,c,mat]=rows[i];
     for(let j=0;j<n;j++){
       const p=j*TAU/n,t=(j+1)*TAU/n;
       b.face(rim(x,y+a,z,r,p),rim(x,y+v,z,w,p),rim(x,y+v,z,w,t),rim(x,y+a,z,r,t),c,mat||plain)
     }
   }
 }
 function line(b,N,f,r,c,mat=brushed,n=5){
   b.pipe(Array.from({length:N+1},(_,i)=>f(i/N)),r,c,mat,n,N)
 }
 function floral(x,y,z,r,seed){
   turn(m,x,y,z,[[0,.66*r],[.12*r,.72*r,metal,brushed],[.49*r,.96*r,ivory,travertine],[1.15*r,.82*r,cloud,travertine],[1.28*r,.65*r,metal,brushed],[1.26*r,0,ink,plain]],12);
   for(let j=0;j<15;j++){
     const a=j*2.4+seed,k=hash(j,12+seed),h=r*(.77+k*1.63);
     const f=(u,v)=>{
       const reach=u*r*(1.78-.698*k),width=v*r*.209*sin(PI*u);
       return [x+reach*cos(a)-width*sin(a),y+1.25*r+h*u*(1.88-1.272*u)-abs(width)*.56,z+reach*sin(a)+width*cos(a)]
     };
     for(const s of sides)patch(q,4,1,(u,v)=>f(u,v*s),s<0?0x397259:j%2?0x7f9c69:0x528371,plain)
   }
   // Folded five-lobed blossoms, hung from stem junctions.
   for(let j=0;j<7;j++){
     const angle=seed+2.399*j,u=x+r*.781*cos(angle),v=z+r*.718*sin(angle),h=y+r*(2.20+.92*hash(j,seed));
     q.pole([x,y+r,z],[u,h,v],r*.027,reed,plain,4);
     for(let i=0;i<5;i++){
       const a=angle+i*TAU/5;
       const f=(k,t)=>{
         const l=r*.313*k,w=r*.166*sin(PI*k+.11)*(t*2-1);
         return [u+cos(a)*l-sin(a)*w,h+.141*r*k+abs(w)*.247+sin(a)*l*.67,v+sin(a)*l+cos(a)*w]
       };
       patch(q,3,2,f,(k)=>k?j%3?ivory:0xf2bd9e:0xf2b951,plain)
     }
   }
 }
 function pier(){
   setFrame(X,0);
   try{
     // The main platform's eastern edge meets the walkable ridge. No
     // vertical floor override is installed in the lagoon or under the boat.
     slab(0,4.579,4.594,3.18,H,.207,white,0xdfc5a2);
     slab(2.477,4.732,.367,1.909,.358,.208,travertine,ivory);
     slab(-2.444,4.445,.309,1.824,.291,.258,travertine,stone);
     m.panel(0,.067,4.579,4.46,.515,3.057,ink,plain);
     hit(0,4.579,4.46,3.057,-.191,.322,'slab');
     for(let i=0;i<18;i++){
       const z=3.071+i*.177;
       m.panel(0,H+.002,z,4.457,.005,.171,i%4?0xe5c69e:0xdbc6a8,white);
       for(const k of sides)q.disc(2.025*k,H+.006,z,.014,.008,metal,brushed,6)
     }
     for(let s of sides){
       m.panel(2.26*s,.485,4.579,.071,.097,3.19,bronze,brushed);
       m.panel(0,.396,4.579+s*1.596,4.625,.027,.032,metal,brushed);
       m.panel(0,.334,4.579+s*1.58,4.528,.032,.052,ivory,glow);
       q.panel(0,H+.005,4.579+s*1.506,4.481,.012,.024,metal,brushed);
       for(let z of [3.207,5.908]){
          const x=s*2.044;
          hit(x,z,.187,.19,H,3.666,'post');
          m.disc(x,2.06,z,.071,3.118,bronze,brushed,9);
          turn(q,x,H,z,[[0,.134],[.029,.134,metal,brushed],[.088,.089,ink,brushed],[.311,.089,metal,brushed],[.323,.071,bronze,brushed]],10);
          q.disc(x,3.253,z,.09,.133,metal,brushed,9);
          m.pole([x,2.715,z],[1.59*s,3.51,z],.046,drift,white,7)
       }
       m.panel(s*2.043,3.409,4.559,.124,.166,2.948,drift,white);
       m.panel(s*1.992,3.33,4.559,.036,.028,2.916,ivory,glow)
     }
     // A flush, double inlay winds around the entry: the motif is
     // repeated at a much greater scale by the two converging wakes.
     for(let k of sides){
       const spiral=(u,v)=>{
         const a=u*1.74*PI+k*.45,r=.039+u*.357+v*.026;
         return [.231*k+k*cos(a)*r,H+.008,4.573+sin(a)*r]
       };
       patch(q,39,1,spiral,k===1?0x3e7878:0xa36f46,brushed);
       for(let i=0;i<3;i++){
         const [x,y,z]=spiral(.711+.082*i,.5);
         q.disc(x,y+.003,z,.024,.005,brassTint,brushed,8)
       }
       // Inset marine wood revetment. Its submerged toe is seated on
       // the shoal, not an additional pontoon across swimmable water.
       for(let j=0;j<2;j++){
         const h=.052+j*.134;
         m.panel(0,h,4.579+k*1.537,4.521,.127,.061,j?0x666e68:0x3a625d,white);
         m.panel(k*2.241,h,4.579,.04,.126,3.079,0x355d5c,white)
       }
       for(let j=-4;j<=4;j++)q.panel(j*.537,.139,4.579+k*1.573,.038,.29,.029,bronze,brushed);
       m.panel(0,.271,4.579+k*1.54,4.528,.026,.083,metal,brushed)
     }
     // Fitted table for two. Recessed cove under a wavy sleeping shell.
     m.panel(0,H+.127,3.389,2.344,.253,.428,ink,plain);
     m.panel(0,H+.354,3.389,2.494,.197,.511,0xd6b589,white);
     m.panel(0,H+.463,3.389,2.462,.024,.503,ivory,wool);
     hit(0,3.389,2.492,.514,H,H+.509,'seat');
     const y=H+.475;
     for(let s of sides){
       q.disc(s*.254,y+.011,3.441,.139,.022,sea,plain,14);
       turn(q,s*.254,y+.022,3.441,[[0,.048],[.021,.052,metal,brushed],[.091,.087,stone,plain],[.099,.082,metal,brushed],[.096,.074,ivory,plain],[.076,0,0x803a1e,plain]],12);
       for(let j=0;j<2;j++)q.panel(s*.681,y+.031+j*.061,3.419,.322,.049,.272,j?ivory:sea,wool);
       q.panel(s*.686,y+.124,3.419,.082,.016,.288,metal,brushed);
       floral(s*1.641,H,3.438,.271,s+4);
       hit(s*1.641,3.438,.519,.516,H,H+.741,'pot');
       floral(s*1.847,H,5.563,.21,s+2);
       hit(s*1.847,5.563,.39,.432,H,H+.65,'pot');
       // A real V-cradle supports the lantern when the sling is parked.
       const x=s*span;
       hit(x,5.951,.586,.441,H,rest-.042,'seat');
       m.disc(x,.735,5.928,.063,.414,metal,brushed,9);
       m.disc(x,.58,5.928,.151,.096,bronze,brushed,12);
       m.panel(x,rest-.126,5.966,.479,.057,.387,drift,white);
       for(let k of sides)q.pole([x+.186*k,rest-.113,5.864],[x+.21*k,rest-.039,6.166],.024,brassTint,brushed,6)
     }
     // Two overlapping conches, raised softly at the water side. The two
     // bound cloth drapes leave a full-height entry between the side posts.
     const roof=(u,v,h=0)=>{
       const a=u*2-1;
       return [a*(2.331+.209*sin(PI*v)),3.48+.791*(1-a*a)+.057*cos(2*PI*a)+.165*sin(PI*v)+.183*v+h,2.988+3.122*v-.083*cos(PI*a)*sin(PI*v)]
     };
     patch(m,22,7,(u,v)=>roof(u,v),ivory,travertine);
     patch(m,22,7,(u,v)=>roof(u,v,-.088),0xe1c49b,white);
     for(let k of [0,1]){
       patch(m,24,1,(u,v)=>roof(u,k,-.091*v),metal,brushed);
       patch(m,10,1,(u,v)=>roof(k,u,-.091*v),bronze,brushed);
       line(m,21,u=>roof(u,k,-.106),.023,ivory,glow);
       line(m,10,u=>roof(k,u,-.092),.024,metal)
     }
     for(let i=0;i<=10;i++){
       const t=i/10;
       line(q,8,u=>roof(t,u,-.118),.031,metal,brushed,5);
       const p=roof(t,.5);
       hit(p[0],4.549,.485,3.147,p[1]-.341,p[1]+.12,'roof')
     }
     for(let s of sides){
       const x=s*span;
       // Trolley tracks stay high enough to leave the shallow water clear.
       m.panel(x,3.374,6.594,.079,.092,4.596,bronze,brushed);
       hit(x,6.594,.088,4.596,3.325,3.433,'beam');
       q.panel(x,3.32,6.587,.031,.018,4.581,ivory,glow);
       m.pole([2.025*s,3.328,5.85],[x,3.397,7.437],.036,metal,brushed,7);
       m.pole([2.025*s,3.328,4.338],[x,3.385,4.338],.038,metal,brushed,7);
       m.pole([x,3.782,5.763],[x,3.434,8.619],.018,bronze,brushed,6);
       m.pole([x,3.425,5.76],[x,3.886,5.76],.045,bronze,brushed,6);
       q.disc(x,3.358,8.844,.071,.164,metal,brushed,9);
       // Lamp and folded curtain on the back of the arch.
       const cloth=(t,u)=>{
         const width=.52+.653*u+.131*sin(4.62*u)-.31*Math.exp(-62*(u-.274)**2);
         return [s*(2.013-width*t),H+.096+2.71*u+.024*sin(31*t)*(1-u),3.154+.056*cos(t*38)+.099*sin(PI*u)]
       };
       patch(q,30,9,cloth,ivory,sail);
       for(let k of [0,1])line(q,11,u=>cloth(k,u),.011,drift,wool,4);
       line(q,21,t=>cloth(t,.272),.026,metal,brushed,5);
       hit(1.77*s,3.189,.543,.199,H,3.354,'partition');
       const h=2.57,x0=1.641*s;
       hit(x0,3.888,.418,.418,h-.266,h+.287,'pendant');
       hit(1.506*s,3.227,1.038,.192,2.131,3.376,'partition');
       hit(1.97*s,4.58,.244,3.097,3.276,3.507,'beam');
       q.pole([x0,h+.28,3.888],[x0,3.829,3.888],.012,bronze,brushed,5);
       turn(q,x0,h,3.888,[[-.265,.05],[-.215,.127,metal,brushed],[-.072,.193,ivory,glow],[.105,.183,ivory,glow],[.241,.067,ivory,glow],[.29,0,bronze,brushed]],12);
       for(let j=0;j<8;j++){
          const t=j*PI/4;
          line(q,6,k=>rim(x0,h-.25+.5*k,3.888,.071+.139*sin(PI*k),t+.39*k),.009,bronze,brushed,4)
       }
     }
     // A high bronze festoon and short orchid sprays tie the curtains
     // into the transom. The two diffuse drops never cross the head line.
     const cable=(a,b)=>[1.91*a,3.143+.226*a*a+.031*b,3.375+.036*cos(PI*a)+b*.025];
     for(const k of sides)line(q,21,u=>cable(2*u-1,k),.009,metal,brushed,4);
     for(let j=-5;j<=5;j++){
       const [u,h,v]=cable(j/6,0);
       q.pole([u,h-.043,v],[u,h+.044,v],.019,j%2?ivory:brassTint,j%2?glow:brushed,6)
     }
     for(const s of sides){
       // Underslung sabots, a swept timber scarf and a copper return
       // continue the canopy into the two outboard hoist arms.
       const arm=(u,v)=>[span*s+s*v*.043,3.402+.428*(1-u)*(1-u),5.756+2.989*u];
       patch(q,16,1,(u,v)=>arm(u,2*v-1),brassTint,white);
       for(const k of sides)patch(q,16,1,(u,v)=>{
         const p=arm(u,k);p[1]-=v*(.062+.076*(1-u));return p
       },metal,brushed);
       line(q,17,t=>arm(t,-1),.013,ivory,glow);
       for(let j=0;j<4;j++){
         const t=j/4;
         q.pole(arm(t,0),[s*span,3.385,5.756+2.989*t],.014,bronze,brushed,5)
       }
       q.hoop(s*span,rest-.095,5.953,.177,.013,brassTint,brushed,'y',15);
       // Stem bends down; individual blossoms twist away from the cloth.
       for(let n=0;n<2;n++){
         const a=t=>[s*(1.287+.396*t+.14*n),3.337-.496*t-.121*t*t-.164*n,3.441+.12*sin(t*PI)+.091*n];
         line(q,9,a,.009,reed,plain,5);
         for(let j=0;j<6;j++){
           const [u,h,v]=a((j+.3)/6);
           const k=(j%2?-1:1)*s;
           q.face([u,h,v],[u-.091*k,h+.044,v+.077],[u-.138*k,h-.049,v+.136],[u-.057*k,h-.019,v+.103],j%2?0x7b9c72:0x477e66,plain);
           if(j===2||j===4)continue;
           const r=j===5?.064:.087;
           for(let i=0;i<5;i++)patch(q,3,2,(t,f)=>{
             const p=i*TAU/5+.871*j,b=(2*f-1)*r*.559*sin(t*PI);
             return [u+r*t*cos(p)-b*sin(p),h+r*t*sin(p)+b*cos(p),v+.068*t+.61*abs(b)]
           },i=>i===0?0xdbab50:(j+n)%3?ivory:0xf1b69a,plain)
         }
       }
     }
     m.panel(0,3.368,3.158,4.175,.11,.104,bronze,brushed);
     // Three pendant drops hang clear of the actors' heads.
     for(let j=-1;j<=1;j++){
        const x=j*.461,h=2.949+abs(j)*.164;
        hit(x,3.179,.081,.081,h,4.142,'pendant');
        q.pole([x,h,3.179],[x,4.142,3.179],.009,metal,brushed,4);
        q.pole([x,h,3.179],[x,h+.177,3.179],.037,ivory,glow,7)
     }
     m.end();q.end()
   }finally{frame.copy(save)}
 }
 const brassTint=0xdec397;
 pier();
 // One indexed prototype per form. Port and starboard use the same
 // silhouette but different secondary bindings, even when picks match.
 const torch=phong('潮灯 · 楮纸灯心',0xffffff,45,0x513a1f,{vertexColors:true});
 torch.customProgramCacheKey=()=>'waterdate103/pulp';
 torch.onBeforeCompile=sh=>{
   sh.uniforms.waterDusk103=nightMix;
   sh.fragmentShader='uniform float waterDusk103;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      float bevel103=1.-abs(dot(normal,normalize(vViewPosition)));
      outgoingLight+=diffuseColor.rgb*(.31+waterDusk103*(.83+.98*bevel103*bevel103));
      #include <opaque_fragment>`)
 };
 const colors=[0xff9464,0x70dacc,0xffcd76,0xa6b6ff],lightColor=[0xffdbb0,0xadfff2,0xffedaf,0xe1d9ff];
 function boat(i){
   const g=group(['木芙蓉','风帆','藤月','折羽'][i],new T.Group()),b=model(g,false),col=colors[i],milk=lightColor[i];
   turn(b,0,0,0,[[-.061,.13],[.009,.197,grain,oak],[.054,.233,drift,oak],[.067,.238,metal,brushed],[.073,0,ink,plain]],14);
   if(i===0){
     // Two staggered layers, each petal folded against its own centre rib.
     for(let k=0;k<2;k++)for(let j=0;j<8;j++){
       const a=j*PI/4+k*.383,L=k?.237:.342;
       const blade=(t,h)=>{
         const v=2*h-1,w=sin(t*PI)*(.127-.031*k)*v;
         const d=.079+t*L-.131*k*t*t;
         return [cos(a)*d-sin(a)*w,.042+t*t*(.169+.164*k)+.116*sin(t*PI)+.038*v*v*sin(PI*t),sin(a)*d+cos(a)*w]
       };
       patch(b,7,4,blade,j=>j===6?0xffead0:j<2?0xda6748:k?0xffbe92:col,torch)
     }
   }else if(i===1){
     // The clinker edge carries a bowed lateen sail and a lower jib.
     for(const k of sides){
       const rib=(t,v)=>{
         const u=t*2-1;
         return [.471*u,.013+.105*v+.124*u*u,.206*k*(1-u*u)*(.64+.36*v)]
       };
       patch(b,13,3,rib,(i,j)=>j===2?milk:j===1?sea:bronze,plain);
       patch(b,13,1,(t,v)=>{const a=rib(t,1);return [a[0],a[1],a[2]*v]},drift,oak);
       line(b,11,t=>rib(t,1),.012,brassTint,brushed,5);
       const sailcloth=(t,h)=>[.029+k*(.026+.315*t)*(1-.943*h),.151+.058*t+h*(k>0?.433:.348),-.067+.138*sin(t*PI)*(1-h)+.054*h];
       patch(b,6,6,sailcloth,(i,j)=>j===1||j===5?col:milk,torch)
     }
     b.pole([.029,.077,-.062],[.029,.67,-.062],.011,bronze,brushed,6);
     b.face([.03,.679,-.062],[-.129,.636,-.052],[-.021,.609,-.043],[.03,.614,-.052],0xff9955,wool)
   }else if(i===2){
     // Interlaced over-and-under diagonal willow ribs on a persimmon cage.
     turn(b,0,.072,0,[[0,.097],[.043,.164,bronze,brushed],[.157,.236,col,torch],[.277,.243,milk,torch],[.408,.191,col,torch],[.483,.071,milk,torch],[.5,0,bronze,brushed]],12);
     for(let j=0;j<8;j++)for(let k of sides){
       line(b,10,t=>rim(0,.105+.448*t,0,.116+.153*pow(max(0,sin(PI*t)),.706)+k*.006*cos(t*TAU*3),j*PI/4+k*(t-.5)*1.21),.009,k<0?grain:metal,brushed,4)
     }
     b.hoop(0,.61,-.01,.084,.012,bronze,brushed,'z',12)
   }else{
     // A folded coastal tern. The two long wing tips have a dark leading
     // edge, a reverse fold underneath and a split tail.
     for(let k of sides){
       const wing=(u,v)=>{
         const t=v*2-1;
         return [k*(.058+.414*u),.199+u*(.191+.107*u)+.067*sin(PI*v)*(1-u),.223*(1-u)*t-.177*u+.063*u*t]
       };
       patch(b,5,4,wing,(i,j)=>i===4?ink:j===3?col:milk,torch);
       const body=[[.022,.341],[.119,.289],[.102,.203],[.069,.103],[.119,.021]];
       for(let j=0;j<body.length-1;j++){
         const p=(i,t)=>[k*body[i][0]*t,body[i][1]+.08*t,.316-i*.147];
         b.face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),j%2?col:ivory,torch)
       }
       b.face([0,.36,.321],[.056*k,.385,.344],[.008*k,.337,.471],[0,.326,.382],brassTint,oak);
       b.face([0,.077,-.143],[k*.098,.128,-.192],[k*.189,.197,-.407],[0,.17,-.209],milk,torch)
     }
   }
   if(i!==2)turn(b,0,i===1?.125:.068,i===1?.11:0,[[0,.072],[.046,.097,col,torch],[.115,.079,milk,torch],[.143,.043,ivory,torch],[.208,0,ivory,glow]],11);
   b.end();return g
 }
 const lamps=group('两枚提灯与滑车',root),forms=colors.map((_,i)=>boat(i)),carriers=[];
 for(let i=0;i<2;i++){
   const k=2*i-1,base=k*span,car=group('青铜放灯滑车',lamps,base,0,launch);
   const rail=model(car,false),lines=group('吊索',car,0,3.241),l=model(lines,false);
   const ring=group('下水托环',car),bed=model(ring,false);
   const craft=group(i?'蓝莓的灯':'草莓的灯',lamps),tie=model(craft,false);
   const options=forms.map(f=>{const o=f.clone();craft.add(o);return o});
   rail.panel(0,3.286,0,.179,.092,.224,metal,brushed);
   rail.panel(0,3.242,0,.979,.043,.05,bronze,brushed);
   for(const s of sides){
      rail.pole([-.083,3.361,.063*s],[.085,3.361,.063*s],.056,metal,brushed,9);
      l.pole([.482*s,0,0],[.482*s,-1,0],.006,metal,brushed,5);
      bed.pole([.482*s,.016,0],[.482*s,-.061,0],.014,metal,brushed,6)
   }
   bed.hoop(0,-.063,0,.482,.014,metal,brushed,'y',22);
   for(let j=-2;j<=2;j++){
      const a=.107*j,b=sqrt(.482**2-a*a);
      bed.panel(0,-.069,a,2*b,.01,.026,drift,white)
   }
   // A pair of enamel beads identifies the maker irrespective of form.
   tie.pole([.098*k,.094,.127],[.155*k,.14,.219],.011,metal,brushed,6);
   for(let j=0;j<2;j++)tie.bulb((.152-.049*j)*k,.127+.027*j,.205,.036,.038,.035,i?0x789df9:0xeb6c62,torch);
   rail.end();l.end();bed.end();tie.end();
   carriers.push({car,lines,ring,craft,options})
 }
 // The projected ripples and reflections use world-space shore distance
 // and the exact three near-wave frequencies from scene.js. Mesh vertices
 // carry a sampled shore depth; the boat contact point uses coast() itself.
 function waterY(x,z,t){
   const d=coast(X+x,z),u=X+x;
   const waves=.028*sin(2.21*z+u+1.6*t)+.012*sin(3.41*u-.9*z-3.1*t)+.034*sin(1.27*u+1.32*z+1.4*t);
   const surf=.055*sin(d*1.46+t*1.29+sin(z*.56+u*.24)*.32);
   return L(surf,waves,S(1,6,d))
 }
 const sleep=group('纸灯 · 暖影',root),glowMap=R8.canvasTexture(64,64,c=>{
   const a=c.createRadialGradient(32,32,0,32,32,32);
   for(const [t,v] of [[0,.82],[.18,.54],[.47,.213],[.78,.058],[1,0]])a.addColorStop(t,'rgba(255,255,255,'+v+')');
   c.fillStyle=a;c.fillRect(0,0,64,64)
 },'灯罩晕染');
 const spill=new T.MeshBasicMaterial({map:glowMap,color:0xffc475,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.28});
 const shadows=new T.MeshBasicMaterial({map:glowMap,color:0x251f1a,transparent:true,depthWrite:false,opacity:.28});
 function circle(parent,x,y,z,w,d,mat){
   const g=new T.PlaneGeometry(w,d);g.rotateX(-PI/2);
   const o=R8.draw(parent,g,mat,'足下光影',false);o.position.set(x,y,z);
   o.receiveShadow=false;o.renderOrder=3;return o
 }
 for(const k of sides){
   circle(sleep,k*1.575,H+.012,3.87,1.957,1.716,spill);
   circle(event,k*.397,H+.013,pairZ,.76,.548,shadows);
   const lamp=carriers[+(k>0)];
   lamp.sheen=circle(sleep,k*span,H+.015,5.757,1.284,.983,spill);
   lamp.halo=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   lamp.halo.name='手灯光晕';lamp.halo.scale.setScalar(1.135);lamp.halo.position.y=.247;lamp.halo.renderOrder=7;
   lamp.craft.add(lamp.halo)
 }
 // A fluted scallop carries two pearls, one dyed by each guest. The
 // back half rotates on a bronze hinge; the bottom remains on the water.
 const jewel=group('同一枚贝壳里的两颗潮珠',event,0,0,11.665);
 const hinge=group('珠母贝盖',jewel,0,0,-.355),shellBase=group('贝托',jewel,0,0,-.355);
 const pearls=[];
 function scallop(g,k){
   const b=model(g,false);
   const shell=(u,v,dy=0)=>{
      const a=(u-.5)*2.136,r=.764+.029*cos(u*TAU*11),d=.062+v*r;
      return [d*sin(a),.103+k*(.018+.103*sin(PI*v)+.026*v*cos(u*TAU*11)+.076*v*sin(a)*sin(a)+dy),d*cos(a)]
   };
   patch(b,44,6,(u,v)=>shell(u,v),i=>i%4===1?0xf0c3a0:0xf3d8b4,plain);
   patch(b,44,6,(u,v)=>shell(u,v,-.015),i=>i%4===3?0xffefcd:0xeadfd8,torch);
   patch(b,44,1,(u,v)=>shell(u,1,-.015*v),metal,brushed);
   for(let i=0;i<=11;i++)line(b,5,v=>shell(i/11,v,.002),.006,brassTint,brushed,4);
   b.end()
 }
 scallop(hinge,1);scallop(shellBase,-1);
 const ovoid=new T.SphereGeometry(.109,16,10);
 for(let k of sides){
   const mat=phong('两色珠光',ivory,116,0xfff5e2,{emissive:0xffdea5,emissiveIntensity:.34});
   const g=R8.draw(jewel,ovoid,mat,'潮珠',false);
   pearls.push(g);g.position.set(k*.121,.179,.049)
 }
 const clasp=model(jewel,false);
 clasp.pole([-.124,.087,-.311],[.124,.087,-.311],.026,metal,brushed,9);
 for(let k of sides){
   clasp.hoop(k*.12,.126,.049,.111,.012,metal,brushed,'y',15);
   for(let j=0;j<3;j++){
     const a=j*.681-.74;
     patch(clasp,5,2,(u,v)=>{
        const w=(v-.5)*.104*sin(PI*u);
        return [k*(.101+.198*u*cos(a)+w*sin(a)),.133+.164*u+.027*sin(u*PI)-abs(w)*.44,.022+.239*u*sin(a)-w*cos(a)]
     },j===2?0xf1d5a0:0x93c8b2,torch)
   }
 }
 clasp.end();
 const jewelHalo=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xffdea5,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 jewelHalo.position.y=.265;jewelHalo.scale.set(1.978,1.423,1);jewel.add(jewelHalo);
 const field=new T.BufferGeometry(),verts=[],faces=[],seaD=[];
 const gridX=31,gridZ=33;
 for(let j=0;j<=gridZ;j++)for(let i=0;i<=gridX;i++){
   const x=-4.077+8.154*i/gridX,z=7.064+8.61*j/gridZ;
   const n=verts.length/3;
   verts.push(x,0,z);seaD.push(coast(x+X,z));
   if(j&&i)faces.push(n-gridX-2,n-1,n,n-gridX-2,n,n-gridX-1)
 }
 field.setAttribute('position',new T.Float32BufferAttribute(verts,3));field.setAttribute('shoal',new T.Float32BufferAttribute(seaD,1));
 field.setIndex(faces);field.computeBoundingSphere();field.boundingSphere.radius+=.15;
 const pearlBase=new T.Color(ivory),swatches=colors.map(c=>new T.Color(c).convertLinearToSRGB());
 const U={waves:waveTime,dusk:nightMix,sourceX:{value:X},lookA:{value:new T.Vector2()},lookB:{value:new T.Vector2()},
   toneA:{value:new T.Color()},toneB:{value:new T.Color()},stage:{value:new T.Vector4()},clockD:{value:0},petals:{value:6}};
 const reflected=new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,depthTest:true,side:T.FrontSide,
   vertexShader:`
     uniform float waves,sourceX;
     attribute float shoal;
     varying vec2 P;
     varying float fade;
     void main(){
       P=position.xz;vec2 w=P+vec2(sourceX,0.);
       float swell=.028*sin(2.21*w.y+w.x+1.6*waves)+.012*sin(3.41*w.x-.9*w.y-3.1*waves)
              +.034*sin(1.27*w.x+1.32*w.y+1.4*waves);
       float surf=.055*sin(shoal*1.46+waves*1.29+sin(w.y*.56+w.x*.24)*.32);
       float lift=mix(surf,swell,smoothstep(1.,6.,shoal));
       fade=smoothstep(.19,1.02,shoal);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,lift+.025,0.),1.);
     }`,
   fragmentShader:`
     varying vec2 P;
     varying float fade;
     uniform vec2 lookA,lookB;
     uniform vec3 toneA,toneB;
     uniform vec4 stage;
     uniform float dusk,sourceX,clockD,petals;
     // Each streak is on the observer's side of the lantern. Its width
     // and break-up depend on the projected length of the reflection.
     vec3 scatter(vec2 at,vec3 tone,float k,float wobble,float pix){
        vec2 d=P-at,view=cameraPosition.xz-vec2(sourceX,0.)-at;
        float viewLen=max(.001,length(view));view/=viewLen;
        float range=clamp(.41*viewLen/max(.51,cameraPosition.y),.34,2.26);
        float a=dot(d,view)/range,b=d.x*view.y-d.y*view.x;
        float streak=abs(b+.068*wobble*(.34+abs(a)));
        float glint=(1.-smoothstep(.035,.201,streak))*smoothstep(-.29,.071,a)*(1.-smoothstep(.081,1.15,a));
        glint*=.43+.49*smoothstep(-.63,.64,wobble);
        float dist=length(d)+.012*wobble;
        float halo=exp(-4.8*abs(dist));
        float crest=abs(fract(dist*1.67-clockD*.58+k*.24)-.5);
        float ripple=(1.-smoothstep(.007,.033+pix*2.,crest))*exp(-1.17*abs(dist));
        float bow=abs(d.x-k*(.134+.36*abs(d.y))+.023*wobble);
        float trail=(1.-smoothstep(.017,.06+pix,bow))*smoothstep(.0,.2,-d.y)*(1.-smoothstep(.17,1.43,-d.y));
        vec3 pigment=mix(tone,vec3(1.,.977,.809),.23);
        return tone*(glint*.761+halo*.62)+pigment*(ripple*.66+.34*stage.y*trail);
     }
     void main(){
       vec2 q=P-vec2(0.,11.665);
       float radius=length(q),angle=atan(q.y,q.x+.00001);
       float t=clockD,pix=min(.105,max(.002,fwidth(radius)));
       float wobble=.43*sin(32.*P.y+2.02*t+3.*P.x)+.31*cos(14.5*P.x-67.17*P.y-3.58*t)+.19*cos(128.*P.y-3.11*t);
       float edge=fade*(1.-smoothstep(3.48,4.06,abs(P.x)))*smoothstep(7.08,7.6,P.y)*(1.-smoothstep(15.,15.6,P.y));
       vec3 beams=scatter(lookA,toneA,-1.,wobble,pix)+scatter(lookB,toneB,1.,wobble,pix);
       float tA=angle*petals+.31*sin(t*.512);
       // Lobes written outwards, then the reflected counterphase. This
       // is a 2D interference field on the water, not camera particles.
       float spread=stage.z;
       float R=radius+.023*wobble;
       float lineA=abs(R-(1.141+.468*cos(tA)+.086*cos(2.*tA))*spread);
       float lineB=abs(R-(1.184+.466*cos(tA+1.97)+.067*cos(tA*2.+1.28))*spread);
       float thin=.014+pix*.94;
       float wakeA=(1.-smoothstep(.0,thin,lineA))+.29*exp(-13.4*lineA);
       float wakeB=(1.-smoothstep(.0,thin,lineB))+.29*exp(-13.4*lineB);
       float sweep=1.-smoothstep(.018,.09+pix,abs(R-stage.w*3.02));
       float fire=pow(.5+.5*cos(2.*tA-.833*t),3.);
       float sparks=(1.-smoothstep(.0,.038+pix,abs(R-1.976*spread)))*fire;
       vec3 pearl=vec3(1.,.829,.49);
       vec3 filigree=(toneA*wakeA+toneB*wakeB)*(.481+.117*fire)+pearl*(sparks*.717+.147*exp(-1.7*radius));
       filigree*=spread*smoothstep(.16,.399,R);
       vec3 drop=pearl*sweep*.57*spread*(1.-smoothstep(.64,1.,stage.w));
       vec3 energy=(beams*stage.x+filigree+drop)*edge;
       float value=max(max(energy.r,energy.g),energy.b);
       // Softly tinted pigment in sunlight, translucent candle glow at dusk.
       vec3 hue=energy/max(.0001,value);
       hue=mix(hue,vec3(1.,.966,.799),.18);
       gl_FragColor=vec4(hue,clamp(value*(.854+.194*dusk),.0,.89));
     }`
 });
 const basin=R8.draw(event,field,reflected,'一水双纹 · 潮光与倒影',false);
 basin.receiveShadow=false;basin.renderOrder=4;
 const duration=15.8;
 let active=false;
 const releaseZ=[8.274,8.843];
 function stage(s){
   const t=Number.isFinite(s.elapsed)?s.elapsed:-1;
   const e=max(0,t),clock=Number.isFinite(s.time)?s.time:(s.t||0),anim=t<0?clock:e;
   const wind=waveTime.value,travel=S(.17,2.79,e),returnUp=S(5.683,7.801,e);
   const sweep=S(3.466,10.989,e),meet=S(7.034,10.882,e),appear=S(9.74,12.153,e);
   // The two lift lines rise outboard. The cargo separates before the
   // pulleys return; lateral clearance is independent of clock step.
   for(let i=0;i<2;i++){
     const k=2*i-1,obj=carriers[i],option=s.pick[i];
     for(let j=0;j<4;j++)obj.options[j].visible=j===option;
     const ready=!!s.ready[i]||t>=0;
     const pulse=.5+.5*sin(2.06*anim+k*.14);
     obj.halo.material.color.set(colors[option]);
     obj.halo.material.opacity=(ready?.598:.204)+.056*pulse+.134*nightMix.value;
     obj.halo.scale.setScalar((ready?1.424:.87)+.06*pulse);
     obj.sheen.visible=e<1.729;
     obj.sheen.scale.setScalar(1-.68*S(0,1.72,e));
     const v=L(launch,releaseZ[i],travel);
     obj.car.position.z=v;
     const ride=L(rest,waterY(k*span,v,wind)+.011,S(1.89,3.463,e));
     const sling=L(L(ride,-.151,S(3.459,3.913,e)),3.105,returnUp);
     obj.ring.position.y=sling;
     obj.lines.scale.y=3.241-sling;
     const lifted=S(3.466,3.837,e),slip=S(3.463,4.671,e);
     const phase=anim*.613+i*2.197;
     const z=L(v,11.665,sweep)+.202*sin(PI*slip)+.074*sin(phase)*sweep-.018*k*sweep;
     const breadth=1.169+.087*((option+1)%4);
     const x=k*(L(span,.948,meet)+breadth*sin(PI*sweep)+.057*cos(phase)*sweep);
     const contact=waterY(x,z,wind);
     const height=L(rest,contact+.011,S(1.89,3.463,e));
     obj.craft.position.set(x,height,z);
     const roll=clamp(2.56*(waterY(x+.156,z,wind)-waterY(x-.156,z,wind)),-.109,.109);
     const pitch=clamp(2.56*(waterY(x,z-.156,wind)-waterY(x,z+.156,wind)),-.107,.107);
     const yaw=-k*(.111+.551*sin(sweep*PI*2))+.041*sin(phase);
     obj.craft.rotation.set(pitch*lifted,yaw,roll*lifted,'YXZ');
     (i?U.lookB:U.lookA).value.set(x,z);
     (i?U.toneB:U.toneA).value.copy(swatches[option]);
     const gem=pearls[i],hue=colors[option];
     gem.material.color.set(hue).lerp(pearlBase,.238);
     gem.material.emissive.set(hue);gem.material.emissiveIntensity=.27+.58*nightMix.value+.12*pulse;
     const show=S(11.673,13.834,e);
     gem.scale.setScalar(.021+.979*show);gem.position.y=.071+.107*show+.014*sin(anim*1.431+i)*show
   }
   U.clockD.value=e;
   U.petals.value=5+(s.pick[0]*3+s.pick[1]*2+(s.round||0))%5;
   U.stage.value.set(S(2.263,3.541,e),S(3.416,5.336,e)*(1-meet),S(8.116,11.578,e),S(9.711,14.367,e));
   basin.visible=e>2.262;
   jewel.visible=e>9.739;
   if(jewel.visible){
     const a=S(11.389,13.952,e);
     jewel.position.y=waterY(0,11.665,wind)+L(-.194,.054,appear);
     jewel.rotation.y=.039*sin(e*.698);
     jewel.scale.setScalar(.127+.873*appear);
     hinge.rotation.x=-1.264*a;
     jewelHalo.material.opacity=(.073+.44*a+.267*sin(PI*a))*appear;
     jewelHalo.material.color.set(lightColor[s.pick[0]]).lerp(pearls[1].material.color,.46)
   }
 }
 const idle={elapsed:-1,time:0,pick:[0,1],ready:[false,false],round:0};
 function leave(){
   active=false;stage(idle);event.visible=false
 }
 function enter(s){active=true;root.visible=true;event.visible=true;near.visible=lamps.visible=sleep.visible=true;stage(s)}
 function update(s){if(!active)enter(s);else stage(s)}
 function shot(s){
   const e=max(0,s.elapsed),wide=S(.18,8.26,e),bloom=S(8.416,13.924,e);
   const aspect=typeof innerWidth==='number'&&typeof innerHeight==='number'?innerWidth/max(1,innerHeight):16/9;
   const portrait=clamp((1.08-aspect)/.52,0,1);
   const view=(a,b,fov)=>{
     const ratio=s.view===2?1.455:s.view===0?1.126:1.038;
     const target=2*Math.atan(Math.tan(fov*PI/360)*max(1,ratio/max(.415,aspect)))*180/PI;
     return {eye:W(...a),look:W(...b),fov:min(84,target)}
   };
   if(s.view===1){
     return view([-.091,1.975,8.917+portrait*.507],[0,1.74,5.587],37)
   }
   if(s.view===2){
     const a=U.lookA.value,b=U.lookB.value,x=(a.x+b.x)/2,z=(a.y+b.y)/2;
     const track=S(.38,3.966,e),out=S(3.441,6.527,e)*(1-S(7.624,11.241,e));
     const dist=3.301+out*1.146-bloom*.73,front=z+dist;
     // Climb into a three-quarter close shot before approaching the
     // neighbouring 2 m-high kayak pier. Remain on its north side.
     const trim=.5*(front-13.18+sqrt((front-13.18)**2+.08));
     return view([x-.19-.36*trim,L(1.918,1.862,track)+.56*out+.47*trim+portrait*(1.08+out*3.614),front-trim],
       [x,L(rest+.17,.147,track)+.134*bloom,z-.026],44+out*8+trim*5)
   }
   if(s.view===3){
     return view([.035,7.82+portrait*1.38,13.68+wide*1.353],[0,.578,6.335+wide*2.477],59)
   }
   return view([.23-.423*wide,2.118+3.19*wide+.617*bloom+.738*portrait,10.641+5.687*wide+.57*bloom+1.84*portrait],
     [0,1.57-1.037*wide,5.527+3.835*wide+.28*bloom],43+10*wide)
 }
 leave();
 detailCallbacks.push((cam,quality)=>{
   const p=cam.position,dx=p.x-X,dz=p.z-4.98,r2=dx*dx+dz*dz+(p.y-2)**2;
   root.visible=active||r2<(quality===0?118*118:188*188);
   if(!root.visible)return;
   near.visible=active||r2<(quality===0?34*34:54*54);
   lamps.visible=active||r2<63*63;
   sleep.visible=active||near.visible;
   const d=nightMix.value;
   glow.emissiveIntensity=.279+d*1.986;
   spill.opacity=.065+.356*d;
   if(!active&&lamps.visible)for(const a of carriers)a.halo.material.opacity=.147+.254*d
 });
 const station={id:1,title:'两盏潮灯',place:'月牙湾 · 归舟花廊',
   cue:'和我一起放两盏手作灯，等潮水把它们送到一起。',
   at:W(0,H,4.917),range:1.77,poses:[W(-.532,H,pairZ).concat(.19),W(.532,H,pairZ).concat(-.19)],
   seated:false,options:['木芙蓉','青瓷帆舟','藤编月笼','折纸海燕'],verb:'放灯',
   reveal:'我们放进海里的两盏灯，变成了同一枚贝壳里的两颗珍珠。',duration,views:4,enter,update,shot,leave};
 MoonDate103.register(station);
 return {root,station,event,lamps,near,arch,carriers,basin,jewel,hinge,pearls,surfaces,waterY}
})();
