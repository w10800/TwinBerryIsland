// Built in metres, in the two survey frames. All structures, including the
// cut-outs for the open stairs, register their physics before the first LOD pass.
const Tide10=(()=>{
 const {model,group:node,oak,brushed:metal,plain,wool,travertine:stone,luminous:lit,softGlass,shadedGlass:glass,lerp,hash}=R8;
 const root=node('潮间 · 两座海岸会所'),landmarks=[],interactions=[];
 // Restrict the local bounce correction to these two buildings. Preserve the
 // island's triplanar and irradiance hooks on the material variants.
 const finishes=new Map();
 function satin(source){
   let m=finishes.get(source);
   if(m)return m;
   m=source.clone();m.onBeforeCompile=source.onBeforeCompile;
   m.customProgramCacheKey=source.customProgramCacheKey.bind(source);
   finishes.set(source,m);return m
 }
 detailCallbacks.push(()=>{
   for(const [source,m] of finishes){
     const energy=(source===oak?.034:.019)*(1+nightMix.value*.65+midnight9.value*.71);
     m.emissive.setRGB(energy,energy*.634,energy*.332)
   }
 });
 const shell=0xf0eada,ivory=0xfff6e5,ash=0xc09e7e,drift=0xab886b,bronze=0x8e7153,shadow=0x473f39,brass=0xd8b883,
   bay=0x296666,pine=0x23474b,mist=0xb2cbc4,slate=0x4d7778,flax=0xeadfc9,glow=0xffdfa0,navy=0x22485a,melon=0xd08c74;
 const level=levels.slide,roof=12.38,loft=7.36,each=[-1,1],keep=frame.clone();
 const linen=R8.phong('夹绢 · 水纹',0xffffff,74,0x738991,{vertexColors:true,transparent:true,depthWrite:false,opacity:.32});
 linen.customProgramCacheKey=()=>'tide10_silk';
 linen.onBeforeCompile=sh=>{
   sh.uniforms.tideDusk=nightMix;
   sh.vertexShader='varying vec3 veilP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n veilP=position;');
   sh.fragmentShader='varying vec3 veilP;uniform float tideDusk;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float thread=(veilP.x+.764*veilP.z)*176.;
     float s=sin(thread)*(1.-smoothstep(.77,3.,fwidth(thread)));
     diffuseColor.a+=.11*s+.205*pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.);
     totalEmissiveRadiance+=vec3(.54,.28,.086)*tideDusk*(.82+.16*s);`);
 };
 let s,main,A,B,C;
 function setup(id){
   s=byId[id];setFrame(s.x,s.z,s.rotation);
   main=node(s.name,root,s.x,0,s.z,s.rotation*rad);R8.visibility(main,s.x,7,s.z,540);
   A=model(node('石廊与悬挑',main));
   B=model(node('厅内陈设',main));
   C=model(node('船具与细作',main),false);
 }
 function finish(){
   A.end();
   B.end();C.end();
   main.traverse(o=>{
     if(o.isMesh&&[oak,stone,wool].includes(o.material))o.material=satin(o.material)
   });
   R8.visibility(B.parent,s.x,6,s.z,126);
   R8.visibility(C.parent,s.x,5,s.z,69)
 }
 function worldP(site,x,y,z){const [u,v]=local(site,x,z);return new V(u,y,v)}
 function action(x,y,z,r,name,fn){
   const site=s,p=worldP(site,x,y,z);
   const a=R8.action(p.x,y,p.z,r,name,()=>fn(site),()=>abs(P.y-y)<1.18);
   interactions.push(a);return a
 }
 function point(id,name,x,y,z,desc){
   const [u,v]=local(s,x,z);
   Trips.point(id,name,u,y,v,PI/2,-.184,desc,2.8);landmarks.push(id)
 }
 function lamp(x,y,z,k=.65){
   let [u,v]=local(s,x,z);Skyline9.lamp(u,y,v,k,.18,1.03);
   recorded.accents.push([u,y,v,3.5,k]);if(y<6)recorded.lamps.push([u,y,v])
 }
 // Clockwise in plan. Sloped nosings, recessed shadow gaps and the handrail
 // reuse the same radii to keep the glass flush at the corners.
 function outline(x,z,w,d,r,n=8){
   const p=[];
   for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
     const a=PI*.5*(i+j/n);
     p.push([x+(i===0||i===3?1:-1)*(.5*w-r)+cos(a)*r,z+(i<2?1:-1)*(.5*d-r)+sin(a)*r])
   }
   return p
 }
 const at=(p,y)=>[p[0],y,p[1]];
 function trim(m,x,y,z,w,d,r,profile,top=null,base=null,n=8){
   let prev;
   for(let [inset,h,c,mat] of profile){
     const ring=outline(x,z,w-2*inset,d-2*inset,max(.006,r-inset),n).map(p=>at(p,y+h));
     for(let j=0;j<ring.length;j++){
       const k=(j+1)%ring.length;
       if(prev)m.face(prev[j],ring[j],ring[k],prev[k],c,mat);
       else if(base)m.face([x,y+h,z],ring[j],ring[k],[x,y+h,z],...base)
     }
     prev=ring
   }
   if(top)for(let j=0;j<prev.length;j++)m.face([x,prev[j][1],z],prev[(j+1)%prev.length],prev[j],[x,prev[j][1],z],...top)
 }
 function pod(m,x,y,z,w,h,d,r,col,mat=plain,n=5){
   trim(m,x,y,z,w,d,r,[[0,-h/2],[0,h/2,col,mat]],[col,mat],[col,mat],n)
 }
 function slab(x,y,z,w,d,r,depth=.55,mainDeck=false,cut=null){
   trim(A,x,y,z,w,d,r,[[.26,-depth],[.075,-depth+.075,ash,oak],[.042,-depth+.103,glow,lit],[.042,-depth+.164,shadow,metal],[0,-depth+.202,bronze,metal],[0,-.098,shell,stone],[.016,-.065,ivory,stone],[.084,-.049,shadow,metal],[.065,0,shell,stone]], [mainDeck?0xe1d4bb:0xe9dfcd,stone],[drift,oak],12);
   // Rounded perimeter colliders taper against the corner radius. Ground
   // pools override floorArea via the engine's original depth profile.
   function fill(a,b,u,v){
     if(a>=b||u>=v)return;
     if(mainDeck){const [X,Z]=local(s,(a+b)/2,(u+v)/2);game.floor(X,Z,b-a,v-u,s.rotation,y)}
     else bodyAt((a+b)/2,(u+v)/2,b-a,v-u,y-depth,y,'slab')
   }
   const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2;
   if(cut){
     let [i,j,k,l]=cut;
     fill(a,i,u+r,v-r);fill(j,b,u+r,v-r);fill(i,j,u+r,k);fill(i,j,l,v-r)
   }else fill(a,b,u+r,v-r);
   for(let i=0;i<6;i++){
     const t=i/6,dx=r*(1-sqrt(1-(t+.08333)**2));
     fill(a+dx,b-dx,u+r*(1-t-1/6),u+r*(1-t));fill(a+dx,b-dx,v-r*(1-t),v-r*(1-t-1/6))
   }
   if(mainDeck)pod(A,x,.99,z,w-.56,1.02,d-.56,r-.27,0xb8a68b,stone);
   // Thin movement joints in the limestone paving.
   for(let i=0;i<2;i++){
     const span=i?w:d,L=i?d:w;
     for(let t=-Math.floor(span/3);t<=Math.floor(span/3);t++){
       const q=t*1.5,j=max(0,abs(q)-span*.5+r),len=L-2*(r-sqrt(max(0,r*r-j*j)))-.22;
       if(len>0)C.panel(x+(i?q:0),y+.002,z+(i?0:q),i?.012:len,.003,i?len:.012,0xbdaf9b,stone)
     }
   }
 }
 function edge(p,q,y,h=1.09,solid=true,shade=false){
   const l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(l/2);
   if(solid)railBody(p,q,.092,y-.044,y+h+.025,'rail');
   A.face(at(p,y+.093),at(p,y+h-.036),at(q,y+h-.036),at(q,y+.093),0x92c3bf,shade?glass:softGlass);
   A.pole(at(p,y+h),at(q,y+h),.037,bronze,metal,8);
   B.pole(at(p,y+.079),at(q,y+.079),.046,brass,metal,6);
   for(let i=0;i<n;i++){
     const k=[lerp(p[0],q[0],i/n),lerp(p[1],q[1],i/n)];
     B.pole(at(k,y),at(k,y+h),.019,bronze,metal,6)
   }
 }
 function guard(x,y,z,w,d,r,skip=()=>false){
   const list=outline(x,z,w-.32,d-.32,r-.16,6);
   for(let i=0;i<list.length;i++){
     const p=list[i],q=list[(i+1)%list.length];
     if(!skip(p,q,i))edge(p,q,y)
   }
 }
 function stair(x,z,v,y,h,w){
   const n=Math.ceil((h-y)/.175),dz=(v-z)/n,dy=(h-y)/n;
   recordSlope([x,y,z],[x,h,v],w);
   for(let j=0;j<n;j++){
     const f=y+(j+1)*dy,u=z+(j+.5)*dz;
     A.panel(x,f-dy*.5,u,w,dy+.008,abs(dz)+.006,drift,oak);
     B.panel(x,f-.032,u-dz*.48,w+.018,.064,.067,0xdcc5a4,oak);
     C.panel(x,f-.003,u-dz*.32,w-.14,.009,.016,brass,metal);
     if(j%3===1)B.panel(x,f-.102,u-dz*.514,w*.64,.019,.016,glow,lit);
     bodyAt(x,u,w,abs(dz)+.011,f-.418,f-.07,'stair');
     for(let a of each)bodyAt(x+a*(w/2-.04),u,.12,abs(dz)+.012,f-dy-.426,f+1.10,'rail')
   }
   for(let a of each){
     let u=x+a*(w/2-.04);
     A.face([u,y-.25,z],[u,h-.25,v],[u,h+1,v],[u,y+1,z],0x8ac0c0,glass);
     for(let k of [-.195,.13,1.065])A.pole([u,y+k,z],[u,h+k,v],k<0?.158:k>.8?.057:.029,k<0?shadow:k>.8?drift:brass,k>.8?oak:metal,10);
     const m=Math.ceil(abs(z-v)/1.3);
     for(let i=0;i<=m;i++){
       const Z=lerp(z,v,i/m),H=lerp(y,h,i/m);
       B.pole([u,H-.28,Z],[u,H+1.072,Z],.042,bronze,metal,8)
     }
   }
 }
 function column(x,z,y,h,r=.225,branch=true){
   A.disc(x,(y+h)/2,z,r,h-y,shell,stone,16);
   bodyAt(x,z,r*1.89,r*1.89,y,h,'post');
   for(let k of [y+.12,h-.22]){
     B.disc(x,k,z,r+.022,.16,bronze,metal,20);
     B.disc(x,k+.059,z,r+.031,.036,brass,metal,20)
   }
   if(branch)for(let a of each){
     if(s.id==='H'&&x*a>6)continue;
     A.pipe([[x,h-1.87,z],[x+.24*a,h-1.18,z],[x+a*.89,h-.64,z],[x+a*1.94,h-.29,z]],r*.71,drift,oak,7,9)
   }
 }
 function veil(p,q,y,h,fins=false){
   const l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(l/1.49),steps=Math.ceil(l/.245);
   railBody(p,q,.126,y-.03,h,'wall');
   A.face(at(p,y),at(p,h),at(q,h),at(q,y),0x8cb7b4,linen);
   for(let v of [y+.091,h-.174])A.pole(at(p,v),at(q,v),.092,bronze,metal,8);
   for(let j=0;j<=n;j++){
     const a=[lerp(p[0],q[0],j/n),lerp(p[1],q[1],j/n)];
     A.pole(at(a,y),at(a,h),.051,bronze,metal,8);
   }
   if(fins)for(let i=0;i<steps;i++)B.panel(lerp(p[0],q[0],(i+.5)/steps),(y+h)/2,lerp(p[1],q[1],(i+.5)/steps),.079,h-y,.265,ash,oak,0,[0,.41-Math.atan2(q[1]-p[1],q[0]-p[0]),0])
 }
 // Revolved shades and fluted ceramic planters.
 function turn(m,x,y,z,r,sections,n=18){
   const pt=(a,[h,t])=>[x+r*t*cos(a),y+h*r,z+r*t*sin(a)];
   for(let j=1;j<sections.length;j++)for(let i=0;i<n;i++){
     let a=TAU*i/n,b=TAU*(i+1)/n,p=sections[j-1],q=sections[j];if(q[1]===0)m.face(pt(a,p),pt(a,q),pt(b,p),pt(a,p),q[2],q[3]);
     else m.face(pt(a,p),pt(a,q),pt(b,q),pt(b,p),q[2],q[3])
   }
 }
 function light(x,z,h,r=.45,drop=1.08){
   const y=h-drop;
   B.pole([x,y,z],[x,h,z],.014,shadow,metal,6);
   turn(B,x,y,z,r,[[0,0],[.07,.52,glow,lit],[.18,.93,ivory,lit],[.27,1,brass,metal],[.53,.82,flax,wool],[.73,.31,flax,wool],[.77,0,bronze,metal]]);
   for(let j=0;j<16;j++){
     const a=j*TAU/16;
     C.pole([x+cos(a)*r,y+.27*r,z+sin(a)*r],[x+cos(a)*r*.31,y+.73*r,z+sin(a)*r*.31],.009,drift,oak,5)
   }
   lamp(x,y,z)
 }
 function pot(x,y,z,r=.5,H=1.35){
   bodyAt(x,z,1.74*r,1.74*r,y,y+r*1.5,'pot');
   turn(B,x,y,z,r,[[0,.67],[.12,.72,bronze,metal],[.22,.83,shell,stone],[1.19,1,shell,stone],[1.25,.97,ivory,stone],[1.25,.86,bronze,metal],[1.19,0,shadow,plain]]);
   for(let j=0;j<19;j++){
     const phase=j*2.4+x*.25,z0=y+r*1.13,height=H*(.48+.69*hash(j+3,Math.floor(3*x))),reach=r*(.55+1.42*hash(j,14)),u=cos(phase),v=sin(phase);
     function leaf(t,k){
       let a=.17*r+t*t*reach,b=.29*r*sin(PI*t)*k;
       return [x+a*u-v*b,z0+height*(t+.22*sin(PI*t)-.30*t*t*t)-abs(b)*.48,z+a*v+u*b]
     }
     for(let i=0;i<5;i++)for(let k of each){
       let a=.003+.994*i/5,b=a+.1988;
       B.face(leaf(a,0),leaf(b,0),leaf(b,k),leaf(a,k),[0x366a51,0x537c51,0x719564,0x305e4d,0x63844e][(j+(k>0?1:0))%5])
     }
   }
 }
 function inlay(x,y,z,r){
   // Compass rose, cut from four different stones and separated by 12 mm brass.
   const p=(a,q)=>[x+q*r*sin(a),y+.014,z+q*r*cos(a)];
   for(let j=0;j<64;j++){
     const a=TAU*j/64,b=TAU*(j+1)/64;
     for(let [low,hi,c,m] of [[0,.86,0xe0cfb5,stone],[.86,.88,brass,metal],[.88,.962,j%8?slate:brass,stone],[.962,1,bronze,metal]]){
       B.face(p(a,low),p(a,hi),p(b,hi),p(b,low),c,m)
     }
   }
   for(let j=0;j<16;j++){
     const a=TAU*j/16,l=j%4===0?.823:j%2?.414:.674;
     for(let k of each){
       const v=[p(a,.067),p(a,l),p(a+.188*k,.19),p(a,.067)].map(([u,h,f])=>[u,h+.004,f]);
       B.face(...v,k<0?j%2?ash:bronze:j%2?mist:bay,stone)
     }
   }
   B.disc(x,y+.021,z,r*.08,.01,brass,metal,24)
 }
 function mat(x,y,z,w,d,c){
   pod(B,x,y+.013,z,w,.02,d,.177,c,wool);
   for(let k of each){
     for(let j of [0,1,2]){
       let f=.093+j*.054;
       C.panel(x,y+.026,z+k*(d/2-f),w-.17,.007,j===1?.027:.011,j===1?ivory:ash,wool);
       C.panel(x+k*(w/2-f),y+.027,z,j===1?.027:.011,.006,d-.177,j===1?ivory:ash,wool)
     }
     for(let j=0;j<31;j++)C.panel(x+k*(w/2+.03),y+.012,z+((j+.5)/31-.5)*(d-.23),.087,.012,.018,flax,wool)
   }
 }
 // Trailing vines hang outward, away from the parapet walking line.
 function border(x,y,z,w){
   bodyAt(x,z,w,.552,y,y+.47,'pot');
   pod(B,x,y+.228,z,w,.456,.566,.261,shell,stone);
   pod(B,x,y+.446,z,w-.094,.032,.466,.218,shadow,plain);
   B.panel(x,y+.179,z+.284,w-.365,.032,.028,brass,metal);
   for(let i=0;i<w*5.87;i++){
     const u=x-w*.5+.133+i*.164,a=hash(i,Math.floor(x*9)),b=hash(i,Math.floor(z*6));
     for(let j=0;j<7;j++){
       const q=j*2.396+a*3,L=.223+.28*hash(i,j+23),d=.172+.174*hash(j,i+13),k=.026+.036*hash(i,j);
       const o=[u,y+.421,z],p=[u+sin(q)*d,y+.422+L,z+d*cos(q)],e=[(o[0]+p[0])*.5,y+.45+L*.631,(o[2]+p[2])*.5];
       for(let h of each){
         B.face(o,[e[0]+h*k,e[1]-.038,e[2]-h*k*.592],p,e,[0x5d8843,0x648552,0x8fa06a,0x2b654b][(j+(h>0?1:0))%4])
       }
     }
     if(i%2===1){
       const drop=.388+.624*b;
       let prev=[u,y+.671,z+.144];
       for(let j=0;j<8;j++){
         const t=j/7,v=z+.164+.408*min(1,t*1.94);
         const p=[u+.064*sin(t*5+a),y+.643-drop*t*t,v];
         C.pole(prev,p,.006,0x51744a,plain,4);
         const l=j%2?.113:-.113;
         C.face(p,[p[0]+l*.48,p[1]+.026,v+.046],[p[0]+l,p[1]-.063,v+.091],[p[0]+l*.21,p[1]-.063,v+.038],j%2?0x6b934f:0x47764a);
         prev=p
       }
     }
   }
 }
 // The seated camera and pose share the actual cushion. Trips.leave
 // restores the standing position on the approach side of the table.
 function divan(x,y,z,w,tint=bay,name='坐看潮汐',angle=0,reach=1.73){
   const dx=Math.sin(angle),dz=Math.cos(angle),pt=(u,v)=>[x+u*dz+dx*v,z+v*dz-dx*u];
   const cushion=(m,u,k,v,W,H,D,c,mat,r=0,b=0,a=0)=>{
     const [X,Z]=pt(u,v);m.panel(X,y+k,Z,W,H,D,c,mat,r,[b,angle+a,0])
   };
   bodyAt(x,z,w,1.02,y,y+.925,'seat',angle/rad);
   cushion(B,0,.176,0,w-.16,.24,.88,shadow,oak);
   cushion(B,0,.284,0,w,.097,1.02,drift,oak);
   cushion(B,0,.59,-.442,w,.6,.11,ash,oak);
   cushion(B,0,.695,-.499,w-.086,.344,.031,tint,wool);
   for(let i=0;i<w/.105-1;i++)cushion(C,.097+i*.105-w*.5,.696,-.521,.032,.355,.026,0xdfc6a4,oak,0,0,.134);
   for(let i of [.518,.874])cushion(C,0,i,-.528,w,.024,.034,brass,metal);
   const n=Math.round(w/1.25),a=(w-.21)/n;
   for(let j=0;j<n;j++){
     let u=(j-.5*(n-1))*a;
     cushion(B,u,.436,.05,a-.017,.229,.942,ivory,wool,.064);
     cushion(B,u,.73,-.295,a-.015,.648,.253,flax,wool,.085,-.15);
     cushion(C,u,.442,.521,a-.088,.013,.012,flax,wool)
   }
   for(let k of each){
     cushion(B,k*(w/2-.061),.522,0,.123,.467,1.024,ash,oak,.037);
     cushion(B,k*(w/2-.456),.746,.004,.55,.515,.222,tint,wool,.095,-.191,-.23*k);
     cushion(C,k*(w/2-.85),.666,.127,.369,.322,.188,0xc7a67f,wool,.091,-.31,-.29*k)
   }
   const [u,v]=pt(.795,.955);
   action(u,y,v,reach,name,site=>{
     let view=0;
     const session={kind:'tideRest',title:'休息',buttons:[['KeyC',()=>view?'看向海面':'合影视角',()=>view=1-view],['KeyE','起身',()=>Trips.leave()]],
       tick(){Trips.status(name,'拖动环顾 · C 切换视角 · E 起身')},
       cast(t){
         let av=partnerModels[state.seat],p=worldP(site,...seat(.16,.54+.089-.49*av.scale));
         av.root.visible=!!view;
         if(!view)return;
         av.root.position.copy(p);av.root.rotation.set(0,site.rotation*rad+angle,0);av.pose(t,0,false,'休息',-.024)
       },
       lens(){
         if(view){
           let q=pt(1.014,2.81),a=pt(0,.13);
           Trips.gaze(worldP(site,q[0],y+1.78,q[1]),worldP(site,a[0],y+.928,a[1]),56)
         }else{
           const p=worldP(site,...seat(.163,1.33));Trips.camera(p.x,p.y,p.z,PI-site.rotation*rad-angle+session.pan,session.tilt-.12,64)
         }
       },
       free(){partnerModels[state.seat].root.visible=false}
     };
     function seat(f,h){const [a,b]=pt(0,f);return [a,y+h,b]}
     Trips.begin(session)
   })
 }
 function table(x,y,z,r=.48){
   bodyAt(x,z,r*1.91,r*1.91,y,y+.49,'seat');
   turn(B,x,y,z,r,[[0,.67],[.05,.69,bronze,metal],[.22,.43,bronze,metal],[.72,.32,ash,oak],[.85,.95,shadow,metal],[.976,1,shell,stone],[1,0,shell,stone]]);
   C.disc(x,y+r+.019,z,.29,.034,drift,oak,20);
   for(let k of each){
     let u=x+k*.125;
     C.disc(u,y+r+.117,z,.073,.164,k===1?0xffc569:0xacce9d,plain,12);
     C.disc(u,y+r+.191,z,.078,.02,ivory,plain,12);
     C.pole([u,y+r+.14,z],[u+.054*k,y+r+.295,z],.008,shell,plain,6)
   }
 }
 function canopy(x,y,z,w,d){
   // A doubly curved membrane with bowed hems, varying catenary and sewn bands.
   function p(i,j){
     let u=i*2-1,v=j*2-1;
     return [x+w*.5*u*(1-.119*(1-v*v)),y+3.25+u*v*.851-.32*(2-u*u-v*v),z+d*.5*v*(1-.116*(1-u*u))]
   }
   for(let j=0;j<14;j++)for(let i=0;i<14;i++){
     let a=i/14,b=(i+1)/14,c=j/14,e=(j+1)/14;
     A.face(p(a,c),p(a,e),p(b,e),p(b,c),i%2?ivory:flax,wool)
   }
   for(let j=0;j<=7;j++){
     const row=Array.from({length:9},(_,i)=>p(j/7,i/8));
     B.pipe(row,j===0||j===7?.039:.012,j===0||j===7?bronze:ash,metal,6,12)
   }
   for(let i of [0,1]){
     A.pipe(Array.from({length:9},(_,j)=>p(j/8,i)),.047,bronze,metal,7,14);
     for(let j of [0,1]){
       const [u,h,v]=p(j,i);
       A.pole([u,y,v],[u,h+.111,v],.071,bronze,metal,10);
       B.disc(u,h+.127,v,.087,.047,glow,lit,10);bodyAt(u,v,.16,.16,y,h+.142,'post')
     }
   }
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
     const [a,h,b]=p((i+.5)/6,(j+.5)/6);bodyAt(x+((i+.5)/6-.5)*w,z+((j+.5)/6-.5)*d,w/6,d/6,h-.12,h+.12,'roof')
   }
 }
 // Keep the two local pools on the island's water shader. Recessed
 // underwater lights are evaluated in pool UVs, with no extra render pass.
 const tideWater=matPool.clone(),strokeWake={value:new T.Vector3()};
 tideWater.customProgramCacheKey=()=>'tide10_pool';
 tideWater.onBeforeCompile=sh=>{
   matPool.onBeforeCompile(sh);
   sh.uniforms.strokeWake=strokeWake;
   sh.fragmentShader='uniform vec3 strokeWake;\n'+sh.fragmentShader
    .replace('reflectionAt(wPos,eyeRay,wn,skyHue,2.174)','reflectionAt(wPos,eyeRay,wn,skyHue,wPos.y)')
    .replace('#include <opaque_fragment>',`vec2 lip=bathEdge.zw-abs(bathEdge.xy);
      float rimGlow=exp(-1.12*min(lip.x,lip.y));
      float uplight=pow(.5+.5*cos(bathEdge.x*2.743+wn.x),5.)*exp(-1.65*lip.y);
      float underLight=.142+.351*rimGlow+.727*uplight;
      outgoingLight+=vec3(.017,.257,.236)*underLight*(.81+.3*gloss)*sundown*(.4+flatness);
      if(wPos.y>10.&&strokeWake.z>.001){
        vec2 offset=wPos.xz-strokeWake.xy;
        float dist=length(offset*vec2(.72,1.35));
        float wave=.5+.5*sin(24.*dist-8.*moment+wn.x*2.);
        outgoingLight+=vec3(.448,.55,.514)*smoothstep(.224,.759,wave)*strokeWake.z*exp(-3.2*dist)*(.5+gloss*.74);
      }
      #include <opaque_fragment>`);
 };
 mirrorExcluded.push(tideWater);
 function poolAt(x,y,z,w,d,high=false){
   // matPool expects the two axes and the dimensions in instanceMatrix.
   // This upper bath uses its sky fallback outside the original mirror plane.
   const mesh=new T.InstancedMesh(boxG,tideWater,1);
   const matrix=frame.clone().multiply(new T.Matrix4().makeTranslation(x,y+.154,z)).multiply(new T.Matrix4().makeScale(w,.04,d));
   mesh.setMatrixAt(0,matrix);mesh.receiveShadow=true;mesh.name=high?'双道 · 云池':'滑道 · 循环池';root.add(mesh);R8.visibility(mesh,s.x,y,s.z,355);
   const [u,v]=local(s,x,z);
   if(!high){
     recorded.pools.push([u,v,w,d,s.rotation]);
     game.surface((px,pz)=>{
       let gap=min(w/2-abs(px-u),d/2-abs(pz-v));
       return gap<0?null:y+.17-.91*clamp(gap,0,1)
     })
   }else{
     // Separate submerged slab, with three concentric step shelves. There
     // is no global height override at these coordinates on lower floors.
     bodyAt(x,z,w,d,y-1.10,y-.81,'slab');
     for(let i=0;i<3;i++)for(let k of each){
       const h=y-(i+1)*.209;
       bodyAt(x+k*(w/2-.19-.38*i),z,.39,d,y-1.10,h,'slab');
       bodyAt(x,z+k*(d/2-.19-.38*i),w,.39,y-1.10,h,'slab')
     }
   }
   for(let k of each){
     for(let a=0;a<2;a++){
       const len=a?d:w+.66,N=Math.ceil(len/.82);
       for(let i=0;i<N;i++){
         let t=((i+.5)/N-.5)*len;
         B.panel(x+(a?k*(w/2+.164):t),y+.097,z+(a?t:k*(d/2+.164)),a?.324:len/N-.009,.197,a?len/N-.009:.324,i%3?ivory:shell,stone)
       }
       const X=x+(a?k*(w/2+.375):0),Z=z+(a?0:k*(d/2+.375));
       A.panel(X,y+.013,Z,a?.074:len,.025,a?len:.074,bronze,metal);
       C.panel(X,y+.029,Z,a?.025:len,.011,a?len:.025,glow,lit)
     }
   }
 }
 // Bowed reception bar. The counter face is divided into individually
 // angled ash staves and wraps at both ends into a brass toe-kick.
 function barAt(x,y,z,w){
   bodyAt(x,z,w,1.21,y,y+1.11,'structure');
   pod(A,x,y+.53,z,w-.095,1,1.105,.51,pine,plain);
   pod(A,x,y+1.035,z,w,.149,1.24,.61,ivory,stone);
   pod(B,x,y+.922,z,w-.057,.052,1.159,.554,glow,lit);
   for(let i=0,n=Math.floor((w-1.21)/.127);i<n;i++){
     const u=x+((i+.5)/n-.5)*(w-1.21);
     B.panel(u,y+.527,z+.557,.079,.77,.089,ash,oak)
   }
   for(let k of each)for(let i=0;i<17;i++){
     let a=PI*(i+.5)/17;
     B.panel(x+k*(w/2-.61+.561*sin(a)),y+.527,z+.561*cos(a),.057,.77,.081,ash,oak,0,[0,k*a,0])
   }
   for(let i=0;i<3;i++){
     let u=x+i*.36;
     turn(C,u,y+1.107,z,.139,[[0,.86],[.24,1,bronze,metal],[.49,.96,shell,metal],[2.87,.94,[0xf0ac71,0xbcd69b,0xe88987][i],plain],[2.93,1,brass,metal],[3.16,.11,bronze,metal]],14);
     C.disc(u,y+1.566,z,.045,.039,brass,metal,12);
     for(let a=0;a<3;a++)C.disc(u-.11,y+1.121+.023*a,z+.279,.061,.026,ivory,stone,10)
   }
   for(let k of each)light(x+k*w*.29,z,y+4.49,.46,1.773)
 }
 // Two 12.5 m lengths with a shortened stroke interval after the turn.
 let best=Infinity;
 function swim(site){
   let external=state.third,turnBlend=0,dist=0,side=0,next=.55,miss=0,strokes=0,done=0;
   const start=-7.65, length=12.5;
   const session={kind:'tideStroke',title:'云池 · 25 米折返',buttons:[
     ['KeyC','视角',()=>external=!external],['KeyA','左划',()=>row(0)],['KeyD','右划',()=>row(1)],['Space','再来',reset],['KeyE','上岸',()=>Trips.leave()]],
     tick(dt){
       if(!done){
         dist=min(strokes*1.25,dist+dt*3.74);
         if(dist>=length*2){done=session.t;best=min(best,done);chime()}
       }
       let turn=dist>length,prog=turn?2*length-dist:dist;
       turnBlend=clamp((dist-length+.669)/1.338,0,1);
       const p=worldP(site,start+prog,roof-.69,1.05+.117*sin(7*dist));
       // Lift the collision reference over the tiled steps at each end.
       // The swimmer and camera remain tied to the waterline.
       p.y=max(p.y,supportAt(p.x,p.z,roof));
       strokeWake.value.set(p.x,p.z,done?.13:dist<strokes*1.25?1:.45);
       P.x=p.x;P.y=p.y;P.z=p.z;P.yaw=-PI/2-PI*(turnBlend*turnBlend*(3-2*turnBlend));
       Trips.status(done?'到边 '+done.toFixed(2)+' 秒 · 本次最快 '+best.toFixed(2)+' 秒':dist.toFixed(1)+' m / 25 m   ·   '+(side?'右划 D':'左划 A')+'   ·   '+(session.t<next-.15?'等水纹':'现在划！'),
         done?'失拍 '+miss+' 次 · 空格重试，E 上岸':'左右交替，看到「现在划」再出手 · 失拍 '+miss+' 次',dist/25)
     },
     lens(){
       if(external){
         Trips.gaze(new V(P.x+1.289,roof+2.726,P.z-3.615),new V(P.x,roof+.293,P.z),46);return
       }
       Trips.camera(P.x,roof+.483+.051*sin(dist*5),P.z,P.yaw+.026*sin(dist*3.5)+session.pan,-.13+session.tilt,68,.045*sin(4.6*dist))
     },
     cast(t){
       const avatar=partnerModels[state.seat];
       avatar.root.visible=external;
       if(external){
         avatar.root.position.set(P.x,roof-1.095,P.z);avatar.root.rotation.set(0,PI-P.yaw,0);
         avatar.pose((dist*.668+.212*t),3.74,false,'游泳',0,false)
       }
     },
     free(){strokeWake.value.z=0;partnerModels[state.seat].root.visible=false},
     enter(){session.tick(0)}
   };
   function reset(){session.t=0;dist=strokes=side=miss=done=0;next=.55;session.tick(0)}
   function row(i){
     if(done||strokes>=20)return;
     if(i!==side||session.t<next-.15){miss++;next=session.t+.71;return}
     strokes++;side=1-side;next=session.t+(strokes===10?1.025:strokes>10?.49:.61);
     tone(i?411:329,.113,.036)
   }
   Trips.begin(session)
 }
 function spa(){
   setup('F');
   slab(0,2,7.75,35.8,34.5,1.77,.52,true);
   for(let i=0;i<3;i++){
     let z=25.205+i*.401,y=1.993-i*.108;
     A.panel(0,y-.096,z,8.3-i*.15,.192,.417,shell,stone);
     B.panel(0,y-.031,z+.202,8.245-i*.15,.044,.023,brass,metal);
     const [X,Z]=local(s,0,z);game.floor(X,Z,8.3-i*.15,.42,s.rotation,y)
   }
   poolAt(0,2,17.5,22,12);
   // Reuse the original swept shell, centreline and slide interaction.
   // Its three piers were previously captured before engine.js ran.
   const parent=group;group=node('白瓷滑道',root);
   shifted(-4.85,0,3.26,0,flume);flush();
   group.traverse(o=>{if(o.isInstancedMesh&&o.geometry===roundG){
     const mat=new T.Matrix4();
     for(let i=0;i<o.count;i++){
       o.getMatrixAt(i,mat);const e=mat.elements;
       if(e[5]>.16){
         // The pier seats against the underside, clear of the sliding surface.
         e[5]-=.055;e[13]-=.0275;o.setMatrixAt(i,mat);
         block(e[12],e[14],.274,.274,0,e[13]-e[5]*.5,e[13]+e[5]*.5,'post')
       }
     }
   }});
   R8.visibility(group,108,4,-44,295);group=parent;
   inlay(0,2,.688,2.053);
   for(let x of [-13.19,-5.72,6.53])border(x,level,8.406,3.127);
   for(let x of [-5.161,4.526])border(x,roof,5.458,4.56);
   for(let k of each)mat(k*8.18,2,3.928,4.83,3.19,k>0?0x789391:0x879f9d);
   mat(-8.16,2,-4.38,5.223,3.551,0x738d88);
   mat(-13.5,level,.522,4.602,3.36,0x779c99);
   for(let k of each)mat(6.337*k,level,-3.12,4.79,3.254,0x779c99);
   // The western run keeps the survey endpoints used by the island map.
   stair(14.44,16.05,8.73,2.006,level,2.007);
   slab(0,level,0,34.6,17.76,2.04,.60);
   guard(0,level,0,34.6,17.76,2.04,(p,q,i)=>i===6);
   for(let [u,v] of [[-15.26,-10.921],[-8.779,13.31]])edge([u,8.72],[v,8.72],level);
   for(let k of each){
     for(let u of [-11.6,-4.83,4.83,11.6])column(u,5.79*k,2,level-.55,.234);
     for(let z of [-4.17,4.17])column(15.56*k,z,2,level-.55,.196,false);
     veil([2.33*k,-7.19],[9.6*k,-7.19],2,6.89);
     veil([9.6*k,-7.19],[14.41*k,-7.19],2,6.89,true);
     for(let a of each)veil([15.61*k,a*2.56],[15.61*k,a*5.366],2,6.89,true);
     for(let a of [3.17,4.31,5.45,6.59]){
       B.panel(0,6.831,k*a,30.5,.149,.142,ash,oak);
       if(a===3.17)A.panel(0,6.749,k*a,30.5,.023,.071,glow,lit)
     }
     pot(14*k,2,-5.825,.673,2.13);pot(k*6.2,2,8.91,.514,1.77);
     for(let i=0;i<3;i++)light(k*(2.75+i*.63),4.381-i*.232,6.91,.39+.076*i,1.344+i*.337);
     // Fluted wing screens backed by quiet, open-ended lounges.
     for(let a=0;a<21;a++)B.panel(k*(5.73+a*.256),4.201,6.461,.079,4.401,.203,ash,oak,0,[0,k*.452,0]);
     bodyAt(k*8.29,6.461,5.31,.22,2,6.47,'wall');
     divan(k*8.18,2,4.64,3.84,k===1?bay:slate,'在水廊小憩',PI);
     table(k*8.22,2,2.991);
   }
   divan(2.34,2,9.15,4.2,bay,'坐在池畔');divan(-4.05,2,9.15,3.66,slate,'坐在池畔');
   table(2.34,2,10.596,.461);table(-4.05,2,10.596,.461);
   divan(-8.16,2,-5.139,4,slate,'靠窗听潮');table(-8.16,2,-3.441);light(-8.16,-3.441,6.91,.849,2.108);
   barAt(8.126,2,-3.42,7.1);juiceKit(8.126,2,-3.42);pot(12.63,2,-3.62,.565,1.52);
   for(let i=0;i<4;i++){
     let y=2.792+i*.699;
     B.panel(8.134,y,-6.53,6.76,.119,.814,ash,oak);
     C.panel(8.134,y-.082,-6.194,6.71,.057,.042,glow,lit);
     for(let j=0;j<9;j++){
       let u=5.12+j*.742;
       if(i%2&&j%3===2)continue;
       C.panel(u,y+.172,-6.442,.526,.224,.47,(i+j)%3?ivory:mist,wool,.063)
     }
   }
   bodyAt(8.134,-6.53,6.76,.814,2,4.967);
   action(8.126,2,-2.31,1.969,'补给台 · 选一杯冰饮',site=>drinks(site,8.126,2,-3.42));
   canopy(-14.21,2,21.17,5.851,6.31);
   canopy(14.54,2,21.52,5.78,5.895);
   for(let k of each){
     const x=k<0?-14.21:14.54;
     divan(x,2,20.1,3.56,slate,'在帆篷下休息');table(x,2,21.8,.527);
     pot(x+k*1.976,2,22.85,.47,1.392)
   }
   // A daylight halo and bronze ribbons suspended over the inlaid compass.
   for(let i=0;i<4;i++){
     const r=1.897-i*.337,y=5.974-.289*i;
     B.hoop(0,y,.688,r,.038,brass,metal,'y',48);
     B.hoop(0,y-.043,.688,r,.017,glow,lit,'y',48);
     for(let j=0;j<3;j++){
       const x=r*cos(j*TAU/3+i*.17),z=.688+r*sin(j*TAU/3+i*.17);
       C.pole([x,y,z],[x,6.89,z],.008,bronze,metal,5)
     }
   }
   lamp(0,5.24,.688,.73);
   // The upper bath is carried on a projecting rounded tray. Its perimeter
   // stops short of the open stair, which meets a separate return landing.
   const a=-1.36,w=24.82,d=13.72,b=-.93;
   slab(a,roof,b,w,d,2.11,1.115,false,[-7.94,5.22,-2.93,2.53]);
   stair(12.29,4.685,-4.036,level,roof,2.214);
   // rear cheek of top landing fills rounded corner at the junction
   pod(A,11.984,roof-.28,-5.896,5.033,.56,3.72,.42,shell,stone);
   bodyAt(11.984,-5.896,5.033,3.72,roof-.56,roof,'slab');
   guard(a,roof,b,w,d,2.11,(p,q,i)=>i>=20);
   edge([-11.66,-7.63],[14.302,-7.63],roof);edge([14.302,-7.63],[14.302,-4.191],roof);
   edge([14.302,-4.191],[13.454,-4.191],roof);edge([10.89,-4.03],[10.89,3.82],roof);
   for(let k of each){
     veil([-8.66,k*4.24-.91],[-3.6,k*4.24-.91],level,roof-1.104,k===-1);
     veil([3.67,k*4.24-.91],[8.64,k*4.24-.91],level,roof-1.104,k===-1);
     for(let x of [-10.91,-3.58,3.58,9.6])column(x,k*4.22-.91,level,roof-1.104,.209,false);
     pot(3.097*k,level,3.727,.45,1.396);
     for(let j=0;j<6;j++){
       let u=k*(3.804+j*1.194);
       B.panel(u,roof-1.146,-.92,.084,.122,9.709,ash,oak)
     }
     divan(6.337*k,level,-3.83,3.757,mist,'在二楼会客厅休息');table(6.337*k,level,-2.077);
     light(6.337*k,-2.077,roof-1.1,.63,1.102)
   }
   divan(-13.5,level,-.26,3.7,bay,'观赏滑道');table(-13.5,level,1.48);pot(-11.81,level,4.75,.46);pot(15.61,level,4.75,.46);
   poolAt(-1.36,roof,-.2,13.16,5.46,true);
   for(let k of each){
     const x=k===1?5.731:-8.451;
     for(let j of [0,1]){
       const z=-1.588+j*2.796;
       // Track-end brass starting lines and grating in the scuppers.
       for(let i=0;i<8;i++)C.panel(x+k*i*.042,roof+.017,z,.017,.034,1.081,i===0?brass:bronze,metal);
     }
     for(let i=0;i<12;i++)B.panel(-7.42+1.12*i,roof+.055,k*2.926-.20,.386,.103,.071,glow,lit);
   }
   // Framed mats, tied cords and rolled bath linen on the windward sun strip.
   for(let i=0;i<3;i++){
     const x=-4.85+i*4.253;
     pod(B,x,roof+.101,-5.772,2.967,.182,1.147,.286,ash,oak);
     B.panel(x,roof+.268,-5.772,2.923,.173,1.108,ivory,wool,.073);
     B.panel(x+.858,roof+.368,-5.772,.554,.036,1.134,i%2?slate:mist,wool,.015);
     B.pole([x-1.13,roof+.478,-6.197],[x-1.13,roof+.478,-5.347],.149,flax,wool,18);
     for(let k of each)C.hoop(x-1.13,roof+.478,-5.772+k*.31,.15,.014,ash,oak,'z',20);
     bodyAt(x,-5.772,2.966,1.148,roof,roof+.429,'seat')
   }
   B.pole([-7.943,roof+.211,-.2],[5.222,roof+.211,-.2],.014,flax,plain,7);
   for(let i=0;i<=39;i++){
     let u=-7.738+i*.327;
     B.pole([u-.139,roof+.221,-.2],[u+.139,roof+.221,-.2],.058,i<5||i>34?melon:i%2?ivory:bay,plain,8)
   }
   canopy(-10.624,roof,-.94,4.774,8.899);divan(-10.713,roof,-2.711,3.475,slate,'在云池边观景');table(-10.713,roof,-.97);
   pot(-11.839,roof,2.42,.485);pot(9.396,roof,3.9,.46);
   action(-8.51,roof,1.157,2.364,'云池 · 25 米折返训练',swim);
   action(5.966,roof,1.157,2.364,'云池 · 25 米折返训练',swim);
   point('tidePool','云池训练台',7.234,roof,1.273,'西梯上二层，沿右侧第二道楼梯到云池。池头按 E，交替按 A、D 完成折返。');
   for(let x of [-6.6,6.6]){
     // Carved wave motif and warm edge-light behind the ribbed bronze grille.
     for(let i=0;i<5;i++){
       const line=Array.from({length:15},(_,j)=>[x-1.918+j*.274,10.131+i*.102+.281*sin(j*.451+i*.288),3.465]);
       B.pipe(line,.017,i===3?glow:brass,i===3?lit:metal,6,20)
     }
   }
   finish()
 }
 // Three dispensers and a hand-finished tasting glass at the juice bar.
 function drinks(site,x,y,z){
   const names=['橙花苏打','青柚薄荷','荔枝双莓'],tips=['橙片落在细泡上，尝得到一点盐味。','薄荷叶浮到杯沿，杯壁慢慢凝起水珠。','草莓泥淌进荔枝冰，杯底还留了几颗蓝莓。'];
   const glass=tasting;let chosen=1,fill=0;
   function select(i){
     chosen=i;fill=.01;glass.children.forEach((a,j)=>{a.visible=i===j});tone(352+i*74,.19,.033)
   }
   let session={kind:'tideJuice',title:'海盐果饮',buttons:names.map((n,i)=>['Digit'+(i+1),n,()=>select(i)]).concat([['KeyE','放下杯子',()=>Trips.leave()]]),
     tick(dt){
       if(fill<1){fill=min(1,fill+dt*.94);glass.scale.y=fill;if(fill>=1)chime()}
       Trips.status(names[chosen],fill>=1?tips[chosen]:'正在注入果汁…',fill)
     },
     enter(){glass.visible=true;select(chosen);session.tick(0)},
     lens(){Trips.gaze(worldP(site,x-.216,y+1.599,z+1.036),worldP(site,x-.809,y+1.301,z+.18),30)},
     free(){glass.visible=false}
   };
   Trips.begin(session)
 }
 let tasting;
 function juiceKit(x,y,z){
   tasting=node('补给台 · 冰饮',main,x-.808,y+1.143,z+.18);
   const colors=[0xffae47,0xb3cc72,0xec6581];
   for(let i=0;i<3;i++){
     const m=model(node('冷萃',tasting),false);
     turn(m,0,0,0,.067,[[0,.896],[.81,.93,[0xf69338,0x93b951,0xde4571][i],wool],[2.3,.964,colors[i],wool],[3.10,1,[0xffd077,0xe0eaab,0xf4a4ac][i],wool],[3.11,0,ivory,wool]],28);
     for(let j=0;j<27;j++){
       let a=j*2.39;
       m.disc(.066*cos(a),.031+.166*hash(j,29),.066*sin(a),.0018,.0038,ivory,wool,6)
     }
     for(let j=0;j<7;j++){
       let a=2.399*j;
       m.panel(.038*cos(a),.208+.006*sin(3*a),.038*sin(a),.042,.034,.041,0xffefd5,plain,.009,[.21*a,.107,.151*a])
     }
     // Citrus wheel, radial segments, folded mint and a paper straw.
     const c=[.054,.237,.061];
     m.pole([.046,.237,.053],c,.043,colors[i],wool,25);
     const pt=(a,r)=>[c[0]+.0004-.7071*sin(a)*r,c[1]+cos(a)*r,c[2]+.0004+.7071*sin(a)*r];
     for(let j=0;j<10;j++){
       const a=j*PI/5,b=a+PI*.181;
       m.face(pt(a,.006),pt(a,.036),pt(b,.036),pt(b,.006),i===2?0xfabba7:i===1?0xe5e7b7:0xffedbe,wool)
     }
     for(let k of each)m.face([-.028,.20,.024],[-.034,.242,.016*k],[-.055,.279,.043*k],[-.054,.236,.051*k],k===1?0x7ca44c:0x558859,wool);
     if(i===2)for(let j=0;j<4;j++)m.bulb(-.035+.017*j,.227+.014*(j%2),.041,.012,.011,.012,navy,plain);
     m.end()
   }
   tasting.visible=false;
   C.disc(x-.808,y+1.124,z+.18,.106,.029,brass,metal,20);
   C.disc(x-.808,y+1.252,z+.18,.075,.234,0xcce9e6,softGlass,24);
   C.hoop(x-.808,y+1.369,z+.18,.074,.004,ivory,metal,'y',24);
   C.pole([x-.8,y+1.16,z+.17],[x-.872,y+1.462,z+.14],.006,bay,plain,7)
 }
 // Tapered clinker hull, full-length gunwales, thwarts, keel, rudder and mast
 // partners. Both the tender and the smaller sail trainer use lofted sections.
 function hull(m,x,y,z,l,w,h,paint){
   function rib(t,k,v){
     let u=2*t-1,r=pow(max(0,1-u*u),.66)*(1-u*.21),rise=.105*u+.31*u*u;
     return [x+l*(.5*u-.041*u*(1-v)),y+h*(v+rise),z+k*w*.5*r*sqrt(.012+.988*v)]
   }
   const rows=[0,.17,.37,.567,.737,.802,.946,1];
   for(let k of each){
     for(let j=1;j<rows.length;j++)for(let i=0;i<26;i++){
       let p=rows[j-1],q=rows[j],a=i/26,b=(i+1)/26;
       m.face(rib(a,k,p),rib(a,k,q),rib(b,k,q),rib(b,k,p),[0,pine,pine,paint,paint,ivory,paint,ash][j],j===7?oak:plain);
       if(j===4||j===6||j===7)m.pole(rib(a,k,q),rib(b,k,q),h*(j===7?.045:.012),j===7?drift:brass,j===7?oak:metal,6)
     }
     for(let j=1;j<9;j++){
       const t=j/9;
       m.pipe([.04,.22,.6,.98].map(q=>rib(t,k*(q<.4?.716:.895),q)),h*.025,ash,oak,5,6)
     }
   }
   for(let i=0;i<20;i++){
     let a=i/20,b=(i+1)/20;
     m.pole(rib(a,0,0),rib(b,0,0),h*.049,bronze,metal,7);
     m.face(rib(a,1,0),rib(a,-1,0),rib(b,-1,0),rib(b,1,0),pine,plain);
     m.face(rib(a,1,.347),rib(b,1,.347),rib(b,-1,.347),rib(a,-1,.347),i%2?ash:drift,oak)
   }
   for(let t of [.188,.4,.65,.827]){
     const [u,H,v]=rib(t,1,.753);
     // Fit each end of the thwart to the local beam, including the narrowing
     // near the bow. Four boards rest on the ribs without piercing the skin.
     const cap=(j,k,b)=>{
       const q=rib(t+.033*j,k,.751);
       return [q[0],H+b*.022*h,z+.95*(q[2]-z)]
     };
     for(let k of each){
       m.face(cap(-1,-1,k),cap(-1,1,k),cap(1,1,k),cap(1,-1,k),ash,oak);
       m.face(cap(k,-1,-1),cap(k,1,-1),cap(k,1,1),cap(k,-1,1),drift,oak);
       m.face(cap(-1,k,-1),cap(1,k,-1),cap(1,k,1),cap(-1,k,1),drift,oak)
     }
     for(let k of each)m.disc(u,H+.025*h,z+k*(v-z)*.86,.017*h,.014*h,brass,metal,8)
   }
   for(let k of each){
     let u=x+.246*k*l;
     m.panel(u,y-.079,z,.057*l,.13,w*.815,shadow,oak);
     for(let j of each){
       let top=rib(.5+k*.246,j,.262);
       m.pole([u,y-.041,z+j*.338*w],top,.066,drift,oak,8);
       m.panel(u,top[1]-.022,top[2],.051*l,.071,.118,shadow,oak,0,[j*-.517,0,0])
     }
   }
 }
 function sails(x,y,z){
   const l=4.68,w=1.329,h=.527,tab=y+.618;
   pod(B,x,y+.22,z,l+.67,.39,2.228,.46,slate,plain);
   pod(B,x,y+.438,z,l+.784,.105,2.334,.523,shell,stone);
   pod(B,x,y+.497,z,l+.59,.014,2.16,.435,0x478276,glass);
   bodyAt(x,z,l+.784,2.334,y,y+1.283,'craft');
   hull(B,x,tab,z,l,w,h,0x387782);
   const foot=tab+.353,mast=x+.45;
   B.pole([mast,foot,z],[mast,tab+3.207,z],.039,ash,oak,10);
   B.disc(mast,tab+3.21,z,.057,.047,brass,metal,10);
   B.pole([mast,tab+3.163,z],[x+l*.5,tab+.739,z],.009,bronze,metal,6);
   for(let k of each)B.pole([mast,tab+2.847,z],[x-.59,tab+.528,z+.637*k],.009,bronze,metal,6);
   const rig=node('可调主帆',B.parent,mast,tab+.814,z),cloth=model(rig);
   cloth.pole([0,0,0],[-2.187,.057,0],.029,ash,oak,8);
   function membrane(m,p){
     for(let j=0;j<13;j++)for(let i=0;i<12;i++){
       let a=i/12,b=(i+1)/12,c=j/13,e=(j+1)/13;
       m.face(p(a,c),p(a,e),p(b,e),p(b,c),j===8?slate:j===9?melon:j%2?ivory:flax,wool)
     }
     for(let j=0;j<13;j+=2)m.pipe(Array.from({length:7},(_,i)=>p(i/6,j/13)),.005,ash,plain,5,8)
   }
   membrane(cloth,(u,v)=>[-.049-u*(2.084-1.961*v),.049+v*2.127+.058*u,.194*(1-v)*sin(PI*u)]);
   membrane(B,(u,v)=>[mast+.087+(1-v)*(.25+u*1.396),tab+.846+v*2.057+.009*u,z-.174*sin(u*PI)*(1-v)]);
   cloth.end();
   // Varnished rudder, tiller, copper heel and two reefing points.
   C.panel(x-l*.489,tab+.317,z,.211,.559,.049,ash,oak,.022,[0,0,-.118]);
   C.pole([x-l*.481,tab+.594,z],[x-l*.264,tab+.636,z],.021,bronze,metal,8);
   for(let a of [.07,.23])C.hoop(mast,foot+a,z,.045,.012,brass,metal,'y',16);
   for(let j of each)C.pole([mast,tab+3.161,z],[x-1.876,tab+.64,z+.327*j],.006,brass,metal,6);
   for(let j=0;j<4;j++){
     let u=x+.244*j-1.757;
     C.hoop(u,tab+.44,z+.29,.077,.014,flax,wool,'y',17)
   }
   action(x,y,z+1.65,2.586,'调帆课 · 操作船模',site=>trimLesson(site,rig,x,tab,z));
   return rig
 }
 function trimLesson(site,rig,x,y,z){
   let round=0,angle=20,tries=0,hint='',won=false;
   const original=rig.rotation.y;
   const targets=[35,-30,55],names=['右舷来风','左舷来风','顺斜风'];
   function arrow(k){
     if(won)return;
     angle=clamp(angle+5*k,-60,60);hint='';rig.rotation.y=angle*rad
   }
   function guess(){
     if(won){round=tries=0;won=false;angle=0;arrow(0);return}
     tries++;
     if(angle===targets[round]){
       chime();round++;won=round===targets.length;
       if(!won){angle=0;arrow(0);hint='帆面已稳 · 换向'}
     }else hint=angle<targets[round]?'向右调一点':'向左调一点'
   }
   const session={kind:'tideSail',title:'调帆课 · 桌上帆船',buttons:[['KeyA','左转 5°',()=>arrow(-1)],['KeyD','右转 5°',()=>arrow(1)],['Space',()=>won?'重试':'锁帆',guess],['KeyE','离开',()=>Trips.leave()]],
     enter(){arrow(0);session.tick(0)},
     tick(){Trips.status(won?'完成 3 次换舷 · 锁帆 '+tries+' 次':names[round]+' · 主帆 '+angle+'°  /  目标 '+targets[round]+'°',won?'空格再试，E 返回船屋':(hint||'A、D 调节帆角')+' · 空格确认',round/targets.length)},
     lens(){
       const a=.226+session.pan,portrait=innerWidth<innerHeight,L=portrait?5.38:4.76;
       Trips.gaze(worldP(site,x+L*sin(a),y+min(4.47,3.72+session.tilt),z+L*cos(a)),worldP(site,x,y+1.282,z),portrait?78:46)
     },
     free(){rig.rotation.y=original}
   };
   Trips.begin(session)
 }
 // Composite board with rocker, rail laminate, pinstripes, leash, textured
 // traction pad and a shaft tapering into the blade. No billboard meshes.
 function boardAt(x,y,z,col){
   function pt(t,f,lift=0){
     const u=t*2-1,r=.389*pow(max(0,1-u*u),.455)*(1-.18*u);
     return [x+f*r,y+t*3.18,z+.069*u*u+.078*(1-f*f)+lift]
   }
   for(let j=0;j<20;j++){
     let t=j/20,k=(j+1)/20;
     const strips=[-1,-.887,-.81,-.089,.089,.81,.887,1];
     for(let i=0;i<7;i++){
       let a=strips[i],b=strips[i+1];
       B.face(pt(t,a),pt(t,b),pt(k,b),pt(k,a),i===3?ash:i===1||i===5?shell:col,i===3?oak:plain)
     }
     for(let a of each){
       B.face(pt(t,a),pt(k,a),pt(k,a,-.113),pt(t,a,-.113),col,plain);
       if(j>=3&&j<=11){
         let b=a*.673;
         C.face(pt(t,0,.012),pt(t,b,.012),pt(k,b,.012),pt(k,0,.012),j%2?pine:slate,wool)
       }
     }
     B.face(pt(t,-1,-.113),pt(k,-1,-.113),pt(k,1,-.113),pt(t,1,-.113),col,plain)
   }
   C.pipe([[x-.035,y+1.369,z+.097],[x-.035,y+1.431,z+.154],[x-.035,y+1.588,z+.154],[x-.035,y+1.646,z+.097]],.017,brass,metal,7,11);
   C.pipe([[x,y+.208,z+.151],[x+.174,y+.12,z+.201],[x+.205,y+.229,z+.179],[x+.107,y+.369,z+.163]],.009,ivory,wool,5,8)
 }
 function paddle(x,y,z,Tint){
   B.pole([x,y+.221,z],[x,y+2.16,z],.027,drift,oak,9);
   B.pole([x-.088,y+2.139,z],[x+.088,y+2.139,z],.036,shadow,oak,10);
   for(let k of each)for(let j=0;j<11;j++){
     const blade=(u,v)=>[x+k*v*(.128-.063*u)*pow(max(0,sin(PI*u)),.33),y+.622*u,z+.037*u*u+v*.024];
     let a=j/11,b=(j+1)/11;
     B.face(blade(a,0),blade(b,0),blade(b,1),blade(a,1),j===2?ivory:Tint,plain)
   }
 }
 // Lifted ends like the sheer of a skiff. The laminated roof ribs carry
 // two curved shells separated by a continuous woven-glass clerestory.
 function hangar(){
   const f=(u,v,k)=>[-.98+10.31*u,11.692+1.14*u*u+.76*(1-v*v)+.482*k+.33*u*v,6.157*v*(1-.139*u*u)-.21];
   for(let k of [0,1]){
     const edgeZ=k===1?1:-1;
     for(let i=0;i<32;i++){
       let u=i/16-1,t=u+.0625;
       for(let j=0;j<9;j++){
         let v=edgeZ*j/9,w=edgeZ*(j+1)/9;
         const q=(a,b,d)=>{let p=f(a,b,k);p[1]-=d;return p};
         A.face(q(u,v,0),q(t,v,0),q(t,w,0),q(u,w,0),i%2?mist:0xb0bfaf,metal);
         A.face(q(u,v,.181),q(t,v,.181),q(t,w,.181),q(u,w,.181),ash,oak);
         if(j===8||i===0||i===31){
           if(j===8){
             A.face(q(u,w,0),q(t,w,0),q(t,w,.194),q(u,w,.194),ivory,stone);
             A.pole(q(u,w,.246),q(t,w,.246),.032,glow,lit,7);
           }
           if(i===0||i===31){
             let a=i===0?u:t;
             A.face(q(a,v,0),q(a,w,0),q(a,w,.182),q(a,v,.182),bronze,metal)
           }
         }
       }
       if(k===1)A.face(f(u,0,0),f(u,0,1),f(t,0,1),f(t,0,0),mist,linen);
       const top=f((u+t)/2,.5*edgeZ,k);
       bodyAt(top[0],top[2],.65,6.157*(1-.139*u*u),top[1]-.76,top[1]+.31,'roof')
     }
     for(let i=0;i<=24;i++){
       const u=i/12-1,row=Array.from({length:7},(_,j)=>f(u,j*edgeZ/6,k));
       B.pipe(row,.022,slate,metal,6,10);
       if(i%2===0)A.pipe(row.map(([x,y,z])=>[x,y-.234,z]),.105,drift,oak,8,10)
     }
   }
   for(let k of each)for(let i of [-7.82,-1.05,5.69]){
     let u=(i+.98)/10.31,Z=3.74*k-.21;
     const h=f(u,.66*k,k>0?1:0)[1]-.201;
     column(i,Z,loft,h,.17,false);
     for(let j of each){
       A.pipe([[i,h-1.819,Z],[i+.213*j,h-1.113,Z],[i+.981*j,h-.462,Z],[i+1.951*j,h-.22+.294*j*u,Z]],.099,drift,oak,8,11)
     }
   }
 }
 function house(){
   setup('H');
   slab(0,2,0,23.3,16,1.21,.57,true);
   slab(-1.175,loft,0,18.06,13.76,1.97,.562);
   inlay(0,2,.126,1.793);
   for(let x of [-5.982,3.49])border(x,loft,6.404,3.871);
   mat(4.575,2,3.265,4.118,3.17,0x829b92);
   mat(2.906,loft,1.391,4.744,3.33,0x6f9693);
   mat(2.906,loft,-3.15,4.744,3.33,0x6f9693);
   // Broad sand-side entries keep both approaches clear of the pier.
   for(let k of each)for(let i=0;i<4;i++){
     let y=1.933-.126*i,x=k*(11.836+i*.381);
     A.panel(x,y-.134,-.924,.39,.268,4.338,ivory,stone);
     B.panel(x+.176*k,y-.02,-.924,.03,.042,4.332,brass,metal);
     const [u,v]=local(s,x,-.924);
     game.floor(u,v,.396,4.338,s.rotation,y)
   }
   stair(9.055,4.728,-4.044,2,loft,2.238);
   pod(A,8.411,loft-.281,-5.466,4.937,.562,2.844,.405,shell,stone);
   bodyAt(8.411,-5.466,4.937,2.844,loft-.562,loft,'slab');
   guard(-1.175,loft,0,18.06,13.76,1.97,(p,q,i)=>i>=20);
   edge([-8.235,-6.72],[10.675,-6.72],loft);edge([10.675,-6.72],[10.675,-4.196],loft);
   edge([10.675,-4.196],[10.205,-4.196],loft);edge([7.695,-4.076],[7.695,4.91],loft);
   for(let i of [-8.86,-2.74,2.78,6.763])for(let k of each){
     column(i,4.791*k,2,loft-.55,.206);
     if(i!==-2.74&&i!==2.78)light(i,k*3.591,6.78,.462,1.669)
   }
   for(let k of each){
     let a=k>0?6.823:9.436;
     veil([2.392*k,-4.96],[k*a,-4.96],2,6.787,true);
     for(let u of [1.89,3.37,4.271]){
       A.panel(-1.101,6.739,k*u,16.937,.071,.168,ash,oak);
       B.panel(-1.101,6.693,k*u,16.91,.036,.024,glow,lit)
     }
     for(let j=0;j<3;j++){
       let x=k*lerp(2.71,a-.22,j/2);
       B.pole([x,2,-4.123],[x,4.208,-4.123],.051,bronze,metal,8);
       C.disc(x,2.049,-4.123,.104,.092,brass,metal,12)
     }
     B.pole([k*2.592,2.338,-4.05],[k*a,2.338,-4.05],.076,brass,metal,10);
     B.pole([k*2.592,4.199,-4.261],[k*a,4.199,-4.261],.063,bronze,metal,10);
     for(let i=0;i<(k<0?6:4);i++){
       let x=(3.013+i*1.148)*k;
       boardAt(x,2.195,-4.171,[navy,flax,melon,bay,mist,0xe7b376][i]);paddle(x+.488*k,2.342,-3.862,i%2?pine:melon);
       C.pole([x-.297,2.392,-4.26],[x-.297,2.392,-3.952],.036,ash,oak,8)
     }
     bodyAt(k*(a+2.556)/2,-4.171,a-2.31,.622,2,5.412,'craft');
     pot(k*(k<0?9.47:6.571),2,-2.937,.436,1.665)
   }
   for(let i=0;i<5;i++)light(0,1.409*i-2.767,6.757,.465+.124*cos(i*2),1.46+.246*sin(i*3));
   divan(4.74,2,2.517,3.272,bay,'在桨板旁休息');table(4.64,2,4.186);pot(6.929,2,3.12,.452,1.533);
   // Study tender on chocks, amidships clear of the longitudinal gangway.
   pod(A,-5.968,2.149,2.846,7.132,.298,2.358,.961,shell,stone);
   pod(B,-5.968,2.305,2.846,7.038,.022,2.269,.913,drift,oak);
   bodyAt(-5.968,2.846,7.132,2.358,2,3.582,'craft');
   hull(B,-5.968,2.463,2.846,6.59,1.766,.856,navy);
   for(let j of each){
     const h=3.252+j*.049;
     B.pole([-7.714,h,2.846+j*.524],[-4.933,h,2.846-j*.373],.038,ash,oak,10);
     B.pole([-7.714,h,2.846+j*.524],[-7.413,h,2.846+j*.43],.042,bronze,metal,10);
     B.panel(-4.791,h,2.846-j*.421,.558,.061,.167,ash,oak,.023,[0,j*.311,0]);
     if(j===1)for(let i=0;i<5;i++)C.hoop(-7.63,3.196+i*.025,2.48,.142,.012,flax,wool,'y',16)
   }
   pot(-9.844,2,4.427,.527,1.91);pot(10.1,2,6.914,.581,1.88);
   action(-5.86,2,1.077,1.92,'细看手造艇 · 船肋与龙骨',site=>tour(site));
   action(-4.525,2,-3.066,1.66,'选桨板 · 查看板型',site=>boards(site));
   action(4.427,2,-3.066,1.66,'选桨板 · 查看板型',site=>boards(site,true));
   hangar();
   for(let k of each){
     veil([-8.828,.792*k],[-8.828,4.479*k],loft,11.92,true);
     pot(-8.46,loft,k*4.95,.513,1.824);pot(6.296,loft,k>0?5.521:-3.278,.454,1.93);
   }
   divan(2.834,loft,-3.929,4.26,bay,'倚窗观海',0,1.36);
   divan(2.823,loft,.784,4.19,slate,'在船屋露台坐下');table(2.791,loft,2.351);table(2.791,loft,-2.254);
   sails(-4.46,loft,-.59);
   for(let i=0;i<4;i++)light(1.167+i*1.022,.04,12.797,.48+.073*sin(i),1.335+.49*cos(i*2));
   // Pleated side drapes, gathered just above the floor and set away
   // from the staircase and from the clear bridge axis.
   for(let i of [-1,1]){
     const x=i===1?5.69:-7.82,z=3.53;
     for(let j=0;j<22;j++)for(let k=0;k<10;k++){
       function point(t,u){
         const gather=1-.577*Math.exp(-66*(u-.289)**2);
         return [x-i*(.12+gather*t*1.248),loft+.039+4.429*u+.021*cos(31*t),z+.124*sin(t*39)+.117*cos(4.1*u)]
       }
       const a=j/22,b=(j+1)/22,g=k/10,h=(k+1)/10;
       B.face(point(a,g),point(a,h),point(b,h),point(b,g),flax,wool)
     }
     B.pole([x,loft+4.477,z],[x-i*1.457,loft+4.477,z],.042,brass,metal,10);
     B.pole([x-i*.119,loft+1.294,z+.202],[x-i*.691,loft+1.294,z+.202],.064,bay,wool,9);
     bodyAt(x-i*.723,z,1.318,.291,loft,loft+4.436,'wall')
   }
   // Short clerestory returns along the back of the model gallery.
   for(let k of each){
     const x=k<0?-5.84:2.81;
     veil([x-2.057,-5.943],[x+2.057,-5.943],loft,11.95);
     B.panel(x,11.85,-5.943,4.271,.191,.27,ash,oak);
     for(let j=0;j<13;j++)B.panel(x+(j-6)*.31,10.936,-5.873,.041,1.842,.071,brass,metal)
   }
   point('tideLoft','帆影船模室',-4.312,loft,2.192,'船屋南侧敞梯上楼，靠近船模按 E。左右调节主帆，在三种风向下完成锁帆。');
   finish()
 }
 function exhibit(site,title,views){
   let i=0;
   const session={kind:'tideStudy',title,
     buttons:[['KeyA','上一个',()=>step(-1)],['KeyD','下一个',()=>step(1)],['KeyE','返回',()=>Trips.leave()]],
     tick(){Trips.status((i+1)+' / '+views.length+'   '+views[i][0],views[i][1],(i+1)/views.length)},
     lens(){
       const [,,pose,target,fov]=views[i];
       Trips.gaze(worldP(site,pose[0]+.218*session.pan,pose[1]+.236*session.tilt,pose[2]),worldP(site,...target),fov)
     },enter(){session.tick()}
   };
   function step(k){i=(i+k+views.length)%views.length;session.pan=session.tilt=0;session.tick()}
   Trips.begin(session)
 }
 function tour(site){
   exhibit(site,'小艇工坊',[
     ['艇身','浅色压边沿着船舷上扬，勾出艇身的弧度。',[-2.318,4.971,-.976],[-5.601,3.089,2.84],51],
     ['桨与横座','横座连起左右舷，划桨收在座板上。',[-5.726,6.177,3.642],[-5.718,3.011,2.887],51],
     ['船首','木肋托起舷侧，船头逐渐收尖，划开水面。',[-1.289,3.972,4.356],[-3.29,3.237,2.831],45]
   ])
 }
 function boards(site,opposite=false){
   const n=opposite?4:6;
   const rows=[['深海蓝','抓地垫上的横纹给湿脚增加摩擦。'],['亚麻白','中间的提手方便把桨板平衡地拎起来。'],['珊瑚橘','脚绳系在板尾，轻轻绕成圈收好。'],['孔雀绿','板头稍稍上翘，迎着涌浪时不易下扎。'],['潮雾青','收窄的板头过渡到宽板腹，适合练习站姿。'],['蜜蜡金','桨片中间隆起的筋线为划水提供支撑。']];
   exhibit(site,'桨板陈列',rows.slice(0,n).map(([name,help],i)=>{
     let x=(opposite?1:-1)*(3.013+i*1.148);
     return [name,help,[x+.623,3.79,-.948],[x,3.751,-4.06],58]
   }))
 }
 spa();house();frame.copy(keep);
 return {root,landmarks,interactions}
})();
