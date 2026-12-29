// Built in metres, in the two survey frames. All structures, including the
// cut-outs for the open stairs, register their physics before the first LOD pass.
const Tide10=(()=>{
 const {model,group:node,oak,brushed:metal,plain,wool,travertine:stone,luminous:lit,softGlass,shadedGlass:glass,lerp,hash}=R8;
 const root=node('潮间 · 两座海岸会所'),landmarks=[],interactions=[],services=[];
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
 const birch=R8.finish('潮间 · 矿白水洗橡木',islandTextures.wood,[.47,.31,.47],6.17,.041,32,0x49392d,.73);
 const level=levels.slide,roof=12.38,loft=7.36,each=[-1,1],keep=frame.clone();
 const linen=R8.phong('夹绢 · 水纹',0xffffff,74,0x738991,{vertexColors:true,transparent:true,depthWrite:false,opacity:.214});
 linen.forceSinglePass=true;
 linen.customProgramCacheKey=()=>'tide10_silk';
 linen.onBeforeCompile=sh=>{
   sh.uniforms.tideDusk=nightMix;
   sh.vertexShader='varying vec3 veilP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n veilP=position;');
   sh.fragmentShader='varying vec3 veilP;uniform float tideDusk;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float thread=(veilP.x+.764*veilP.z)*176.;
     float s=sin(thread)*(1.-smoothstep(.77,3.,fwidth(thread)));
     float edgeV=pow(clamp(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),0.,1.),2.);
     float railV=1.-smoothstep(.95,1.8,mod(veilP.y-1.96,5.4));
     diffuseColor.a+=.039*s+.256*edgeV+.075*railV;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.76,.81),.42*edgeV);
     totalEmissiveRadiance+=vec3(.37,.202,.098)*tideDusk*(.45+.16*s+.41*railV);`);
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
   const opening=mainDeck&&s.id==='F'?[-11,11,11.5,23.5]:cut;
   const material=[mainDeck?0xe1d4bb:0xe9dfcd,stone];
   trim(A,x,y,z,w,d,r,[[.26,-depth],[.075,-depth+.075,ash,oak],[.042,-depth+.103,glow,lit],[.042,-depth+.164,shadow,metal],[0,-depth+.202,bronze,metal],[0,-.098,shell,stone],[.016,-.065,ivory,stone],[.084,-.049,shadow,metal],[.065,0,shell,stone]],opening?null:material,opening&&mainDeck?null:[drift,oak],12);
   if(opening){
     // Tile the surround as a true annulus. The upper basin is entirely
     // above occupied space, so keep the existing soffit under its bed.
     const [a,b,c,d0]=opening;
     const hole=[[a,c],[b,c],[b,d0],[a,d0]];
     const uv=([x,z])=>new T.Vector2(x,z);
     function surround(inset,h,c,mat){
       const outer=outline(x,z,w-inset*2,d-inset*2,r-inset,12),v=outer.concat(hole).map(p=>at(p,h));
       for(const [i,j,k] of T.ShapeUtils.triangulateShape(outer.map(uv),[hole.map(uv)])){
         if(h===y)A.face(v[k],v[j],v[i],v[i],c,mat);
         else A.face(v[i],v[j],v[k],v[k],c,mat)
       }
     }
     surround(.065,y,...material);
     if(mainDeck)surround(.26,y-depth,drift,oak)
   }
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
   if(mainDeck)pod(A,x,opening?.821:.99,z,w-.56,opening?.682:1.02,d-.56,r-.27,0xb8a68b,stone);
   // Thin movement joints in the limestone paving.
   for(let i=0;i<2;i++){
     const span=i?w:d,L=i?d:w;
     for(let t=-Math.floor(span/3);t<=Math.floor(span/3);t++){
       const q=t*1.5,j=max(0,abs(q)-span*.5+r),len=L-2*(r-sqrt(max(0,r*r-j*j)))-.22;
       const u=(i?x:z)+q,v=i?z:x;
       const seam=(l,h)=>{
         if(h-l>.012)C.panel(i?u:(l+h)/2,y+.002,i?(l+h)/2:u,i?.012:h-l,.003,i?h-l:.012,0xbdaf9b,stone)
       };
       if(opening&&u>=opening[i?0:2]-.41&&u<=opening[i?1:3]+.41){
         seam(v-len/2,opening[i?2:0]-.41);seam(opening[i?3:1]+.41,v+len/2)
       }else seam(v-len/2,v+len/2)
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
   const angle=-Math.atan2(q[1]-p[1],q[0]-p[0]);
   for(let [v,H,D,tint] of [[y+.094,.188,.156,0x706f64],[h-.135,.27,.192,0x706f64],[h-.283,.031,.149,glow],[y+.202,.026,.105,brass]]){
     A.panel((p[0]+q[0])*.5,v,(p[1]+q[1])*.5,l,H,D,tint,tint===glow?lit:metal,0,[0,angle,0])
   }
   for(let j=0;j<=n;j++){
     const a=[lerp(p[0],q[0],j/n),lerp(p[1],q[1],j/n)];
     A.panel(a[0],(y+h)*.5,a[1],.062,h-y,.114,0x706f64,metal,0,[0,angle,0]);
     if(j<n)for(let side of each){
       const t=(j+.5)/n;
       const x=lerp(p[0],q[0],t)+.029*side*sin(angle),z=lerp(p[1],q[1],t)+.029*side*cos(angle);
       C.panel(x,y+1.164,z,.24,.021,.007,ivory,plain,0,[0,angle,0])
     }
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
   if(x===-8.22&&y===2){regatta(x,y,z);return}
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
       C.disc(u,y+.052,v,.139,.104,0x63817c,metal,12);
       C.disc(u,h-.156,v,.087,.216,0x63817c,metal,10);
       const [a,b,c]=p(.07+.86*j,.07+.86*i);
       C.pole([u,h+.074,v],[a,b+.022,c],.017,brass,metal,6);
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
    .replace(/float bottom=1\.36;[\s\S]*?float travel=min\(bottom/,`// Refract to the actual apron profile or the stepped roof tray.
       bool upperBasin=wPos.y>10.;
       float bottom=upperBasin?.984:.914;
       for(int j=0;j<3;j++){
         float reachY=upperBasin?.383+.209*float(j):.155+.304*float(j);
         vec2 rimTile=side-abs(uv0+dir*(reachY/max(.01,-under.y)));
         if(min(rimTile.x,rimTile.y)<(upperBasin?.38*(1.+float(j)):reachY/.91))
           bottom=min(bottom,reachY);
       }
       float travel=min(bottom`)
    .replace('tile+=.102*grout*aa;',`float blurT=max(.008,min(.13,fwidth(floorP.x)+fwidth(floorP.y)));
     if(upperBasin&&!rim&&height>.9){
       float stripeT=abs(abs(floorP.y)-1.365);
       float endsT=side.x-abs(floorP.x);
       float ruleT=min(max(stripeT-.078,1.64-endsT),max(stripeT-.50,abs(endsT-1.71)-.078));
       tile=mix(tile,vec3(.049,.18,.24),.83*(1.-smoothstep(.0,blurT,ruleT)));
     }
     tile+=.102*grout*aa;`)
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
   // A ceramic bed and four returned side walls also close the dry
   // cut-out when seen from below the water surface or in a mirror pass.
   const floor=y-(high?.81:.74);
   A.panel(x,floor-.054,z,w,.108,d,0x4b989d,stone);
   for(let k of each){
     A.panel(x+k*(w/2+.024),(floor+y+.177)/2,z,.048,y+.177-floor,d,0x508f98,stone);
     A.panel(x,(floor+y+.177)/2,z+k*(d/2+.024),w,y+.177-floor,.048,0x508f98,stone)
   }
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
       const lip=.19+.38*i;
       B.panel(x+k*(w/2-lip),h-.11,z,.38,.22,d-.76*i,0x83b8af,stone);
       B.panel(x,h-.11,z+k*(d/2-lip),w-.76*(i+1),.22,.38,0x83b8af,stone);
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
     for(let a=0;a<3;a++)C.disc(u-.11,y+1.159+.023*a,z+.279,.051,.026,ivory,stone,10)
   }
   // Spring taps and a removable slotted drip tray below the glass jars.
   C.panel(x+.36,y+1.123,z+.255,1.127,.029,.307,shadow,metal);
   for(let j=0;j<22;j++)C.panel(x-.154+.049*j,y+1.141,z+.255,.023,.01,.286,bronze,metal);
   for(let i=0;i<3;i++){
     let u=x+i*.36;
     C.pipe([[u,y+1.275,z+.106],[u,y+1.275,z+.219],[u,y+1.248,z+.246],[u,y+1.219,z+.246]],.017,brass,metal,6,8);
     C.disc(u,y+1.307,z+.206,.013,.065,bronze,metal,8);
     C.pole([u-.045,y+1.342,z+.206],[u+.045,y+1.342,z+.206],.014,pine,metal,7)
   }
   for(let k of each)light(x+k*w*.29,z,y+4.855,.46,1.773)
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
 // The club desks face the visitor in local +Z. Keep the transaction
 // footprint on that side only, away from swimmers and the cross aisle.
 function deskAction(x,y,z,dx,name,open){
   const site=s,p=worldP(s,x,y,z+1.26);
   const a=R8.action(p.x,p.y,p.z,hypot(dx,1.07),name,open,()=>{
     const [u,v]=project(site,P.x,P.z);
     return abs(P.y-y)<.48&&abs(u-x)<dx&&v>z+.476&&v<z+2.207
   },.16);
   services.push(a)
 }
 function welcome(x,z,w,boat=false){
   const base=2,face=boat?0x366473:0x758f88;
   bodyAt(x,z,w,.944,base,base+1.032,'counter');
   pod(B,x,2.113,z,w-.293,.226,.697,.347,bronze,metal,3);
   pod(B,x,2.552,z,w-.122,.81,.829,.39,face,plain,4);
   pod(B,x,2.928,z,w-.106,.041,.868,.421,glow,lit,4);
   pod(B,x,2.992,z,w,.081,.944,.452,ivory,stone,5);
   // Two folded returns, fine wood staves, service bell and map folios.
   for(let i=-6;i<=6;i++)for(const j of each){
     const u=x+j*(w/2-.693)+i*.046;
     C.panel(u,2.549,z+.418,.026,.687,.029,ash,oak)
   }
   const u=x+w/2-.539;
   turn(C,u,3.033,z+.119,.082,[[0,1],[.23,1,shadow,metal],[.32,.807,brass,metal],[.73,.674,brass,metal],[.92,.27,brass,metal],[.98,0,bronze,metal]],14);
   C.disc(u,3.123,z+.119,.012,.03,bronze,metal,8);C.disc(u,3.143,z+.119,.026,.016,brass,metal,12);
   for(let i=0;i<3;i++){
     const v=x-.811+.017*i;
     C.panel(v,3.042+i*.017,z+.055,.279,.016,.323,shell,plain,0,[0,.031*i,0]);
     C.panel(v-.102,3.051+i*.017,z+.055,.041,.001,.322,face,plain)
   }
   const sign=boat?'湾口借艇':'泳池接待';
   C.panel(x,2.58,z+.421,1.26,.347,.012,brass,metal);
   R8.plaque(C.parent,x,2.58,z+.429,sign,boat?'KAYAK   /   PIER':'POOL   /   RECEPTION',1.23,0,
     {bg:boat?'#29505e':'#43655f',rim:'#e1ceaa'});
   const map=R8.signTexture(512,332,g=>{
     g.fillStyle='#f8f4e9';g.fillRect(0,0,512,332);g.fillStyle='#1f4d52';g.font='bold 34px sans-serif';
     g.fillText(boat?'湾口折桥  /  PIER':'水廊  /  POOL',24,49);
     g.strokeStyle='#62968f';g.lineWidth=19;g.beginPath();
     if(boat){g.moveTo(87,104);g.lineTo(87,179);g.lineTo(202,179);g.lineTo(202,246);g.lineTo(284,246)}
     else{g.moveTo(60,241);g.lineTo(60,172);g.lineTo(153,172);g.lineTo(153,103);g.lineTo(222,103)}
     g.stroke();
     for(let [i,[x,y]] of (boat?[[87,104],[202,179],[284,246]]:[[60,241],[153,172],[222,103]]).entries()){
       g.fillStyle='#d79261';g.beginPath();g.arc(x,y,13,0,6.29);g.fill();g.fillStyle='#324e50';g.font='25px sans-serif';
       g.fillText((boat?['船屋','折桥','下水台']:['1  接待','2  滑道','3  云池'])[i],315,y+8)
     }
   },sign);
   C.panel(x-.21,3.038,z+.036,.557,.012,.375,drift,oak);
   const card=R8.printOn(C.parent,map,x-.21,3.046,z+.036,.516,.334,0,true,-PI/2);
   card.onBeforeRender=R8.signCache.read;
   for(let k of each){
     const a=x+k*(w*.5-.387);
     C.pole([a,4.916,z],[a,6.74,z],.01,bronze,metal,5)
   }
   B.panel(x,4.941,z,w-.477,.086,.101,bronze,metal);
   B.panel(x,4.896,z,w-.524,.018,.082,glow,lit);
   lamp(x,4.823,z,.366)
 }
 // The reading bay has a low, freestanding library and a lit oak
 // return beside the display. All desk and shelf objects sit on solids.
 function tableLeaves(x,y,z,size){
   turn(C,x,y,z,size,[[0,.58],[.13,.74,mist,plain],[1.15,.92,0x669992,plain],[1.25,.84,brass,metal],[1.31,.63,ivory,plain],[1.28,0,shadow,oak]],13);
   for(let i=0;i<13;i++){
     const a=i*2.399,stem=(1.09+hash(66,i)*2.37)*size,reach=(.96+hash(62,i)*.89)*size;
     const leaf=(t,k)=>{
       const s=reach*t,b=.267*size*k*sin(t*PI);
       return [x+cos(a)*s+sin(a)*b,y+1.263*size+stem*t*(1.83-1.17*t)-abs(b)*.59,z+sin(a)*s-cos(a)*b]
     };
     for(let j=0;j<5;j++)for(const k of each)C.face(leaf(j/5,0),leaf(j/5,k),leaf((j+1)/5,k),leaf((j+1)/5,0),k>0?0x598368:i%2?0x477757:0x789369,plain)
   }
 }
 function readByWindow(){
   const x=-8.132,z=-6.603;
   B.panel(x,2.405,z,4.819,.81,.554,0x52716f,plain);
   B.panel(x,2.848,z,4.889,.076,.634,0xf3dcb8,birch);
   bodyAt(x,z,4.89,.636,2,2.902,'storage');
   for(let j=-2;j<=2;j++){
     const u=x+j*.938;
     C.panel(u,2.422,z+.287,.909,.671,.047,0xe4cfac,birch);
     C.panel(u,2.666,z+.324,.241,.021,.046,brass,metal)
   }
   // Two shallow linen shades with spun bronze bases do not obscure
   // the broad clear light between the mullions.
   for(let side of each){
     const u=x+side*1.856;
     turn(C,u,2.887,z,.223,[[0,.491],[.083,.54,bronze,metal],[.143,.282,brass,metal],[.223,.091,brass,metal],[1.308,.08,bronze,metal],[1.533,.51,brass,metal],[1.55,.95,glow,lit],[2.394,.658,flax,wool],[2.447,.647,brass,metal],[2.424,.561,glow,lit]],18);
     lamp(u,3.347,z,.228)
   }
   const dyes=[0x477a7c,0xd58264,0xcdb48b,0xb9cfcb,0x35546b];
   for(let i=0;i<8;i++){
     const u=x-.104+.082*i,h=.252+hash(811,i)*.093;
     C.panel(u,2.888+h/2,z,.075,h,.232,dyes[i%5],wool);
     for(let j=0;j<2;j++)C.panel(u,2.943+.034*j,z+.117,.067,.011,.006,flax,wool)
   }
   for(let i=0;i<3;i++){
     C.panel(x-.576,2.902+i*.058,z,.425,.029,.292,dyes[i],wool);
     C.panel(x-.576,2.928+i*.058,z,.416,.032,.279,ivory,plain)
   }
   tableLeaves(x+1.128,2.888,z,.148);
   // Upper and lower book pockets are on the lounge side of the return.
   B.panel(-11.028,3.35,-4.03,.088,2.596,2.678,0x9baea2,wool);
   B.panel(-11.149,3.376,-2.594,.207,2.75,.07,0xe4cba4,birch);
   for(let j of [0,1]){
     const Y=2.74+j*.879;
     B.panel(-10.939,Y,-4.007,.352,.06,2.323,0xe6d8bd,birch);
     C.panel(-10.813,Y-.039,-4.007,.031,.014,2.185,glow,lit);
     B.panel(-10.789,Y+.162,-4.007,.023,.037,2.32,brass,metal);
     for(let i=0;i<5;i++){
       const a=-4.902+.444*i,h=.358+.126*hash(j,i);
       C.panel(-10.92,Y+.031+h/2,a,.071,h,.357,dyes[(j*2+i)%5],wool,.0,[0,0,.145]);
       C.panel(-10.86,Y+.117,a,.01,.023,.293,ivory,wool)
     }
     for(let k of each)C.pole([-10.789,Y,-4.007+k*1.153],[-10.789,Y+.187,-4.007+k*1.153],.016,bronze,metal,6)
   }
   // A folded striped throw lies over the outer seat. The left and
   // right folds turn down over the front hem rather than cutting through.
   const edge=(t,f)=>[-9.334+.608*t+.029*sin(4*f),2.579-.328*max(0,(f-.642)/.358)+.013*cos(t*33),-5.263+min(.665,f)+.034*sin(PI*t)];
   for(let i=0;i<32;i++)for(let j=0;j<6;j++){
      const u=i/32,v=u+1/32,a=j/6,b=(j+1)/6;
      C.face(edge(u,a),edge(v,a),edge(v,b),edge(u,b),[2,4,26,28].includes(i)?0x43807a:0xf8ead0,wool)
   }
 }
 function poolReception(){
   welcome(-3.762,-4.74,3.176);
   readByWindow();
   tableLeaves(-4.927,3.033,-4.767,.106);
   // Folded bath linen and stitched woven bands for the pool guests.
   for(let i=0;i<3;i++){
     const u=-3.184+.014*i,y=3.073+.077*i;
     C.panel(u,y,-4.69,.447,.075,.328,i===0?bay:ivory,wool,.021);
     for(let j of each)C.panel(u+j*.157,y,-4.519,.019,.072,.009,i===0?flax:bay,wool)
   }
   deskAction(-3.762,2,-4.74,1.648,'泳池接待 · 场地与服务',()=>Trips.pick('戏水会客厅','一楼亲子水廊与饮品台，二楼滑道，三楼云池。',[
      ['滑道入口','沿池边露天梯上二层。',()=>navigateTo('flume'),true],
      ['云池训练','登上三楼，交替按 A 和 D 完成折返。',()=>navigateTo('tidePool')],
      ['更衣与冲洗','标记潮汐水庭，西侧冲洗，东侧更衣。',()=>navigateTo('splashGate10')]
   ]));
   // A hand-set wave relief in the opaque return, cut in depth rather
   // than printed on the glass. Its curved blades align at the two ends.
   const x=-3.795,z=-7.014;
   B.panel(x,4.112,z,2.792,4.193,.137,0xe2e4d8,wool);bodyAt(x,z,2.793,.138,2,6.216,'wall');
   for(let i=0;i<21;i++){
     const a=i/20,u=x+2.416*(a-.5);
     const y=4.295+.21*sin(a*TAU+.89)+.101*cos(a*TAU*2),r=.22+.57*sin(PI*a);
     const w=(f,e)=>[u+.04*e+.079*sin(f*PI+.11*a),y+f*r,z+.105+.135*cos(.83*f*PI+a*PI)+.146];
     for(let j=-4;j<4;j++){
       const l=w(j/4,-1),r=w(j/4,1),p=w((j+1)/4,1),q=w((j+1)/4,-1),back=u=>[u[0],u[1],u[2]-.026];
       C.face(l,r,p,q,i%6===2?brass:lerpColor(a),i%6===2?metal:plain);
       C.face(l,q,back(q),back(l),pine,metal);C.face(r,p,back(p),back(r),pine,metal)
     }
     for(let k of each){
       const [u,v,b]=w(.55*k,0);
       C.pole([u,v,z+.055],[u,v,b-.011],.009,bronze,metal,5)
     }
   }
   function lerpColor(t){return new T.Color(0x41747d).lerp(new T.Color(0xb9d8ce),t)}
   B.panel(x,5.431,z+.185,2.495,.032,.254,bronze,metal);
   B.panel(x,5.403,z+.266,2.392,.021,.04,glow,lit);
   // Individual tagged pool goods face the approach. The shop owns all
   // stock meshes, current prices, camera framing and the transaction.
   const sx=-12.954,sz=-3.016,w=3.197;
   pod(B,sx,2.467,sz,w,.934,.96,.193,ash,oak,4);
   pod(B,sx,2.969,sz,w+.032,.07,1,.215,ivory,stone,4);
   bodyAt(sx,sz,w+.032,1,2,3.004,'counter');
   C.panel(sx,2.906,sz+.484,2.818,.019,.038,glow,lit);
   for(let j=-1;j<=1;j++){
     const a=sx+j*.739;
     B.panel(a,2.493,sz+.48,.712,.63,.029,flax,wool);
     C.panel(a,2.687,sz+.518,.213,.023,.047,bronze,metal);
     for(let k=0;k<12;k++)C.panel(a-.306+k*.056,2.377,sz+.499,.022,.341,.01,0xd6c9a8,birch)
   }
   const [X,Z]=local(s,sx,sz),site=s;
   const keys=['goggles','sun','sunscreen','towel'],id='tidePoolKit103';
   const goods=keys.map((key,i)=>({key,x:(i-1.5)*.734,y:1.004,z:.012,tagZ:.36,scale:.97,pack:false}));
   Shopfront10.register({id,name:'水廊 · 泳前准备',x:X,y:2,z:Z,a:s.rotation*rad,goods});
   deskAction(sx,2,sz,1.78,'泳前准备 · 选购泳具',()=>{
     const [a]=project(site,P.x,P.z);
     Shopfront10.browse(id,clamp(Math.round((a-sx)/.734+1.5),0,3))
   });
   // Travertine cheek separates dry retail from the window reading area.
   B.panel(-11.148,3.376,-4.061,.171,2.745,2.888,shell,stone);
   bodyAt(-11.148,-4.061,.19,2.88,2,4.76,'wall');
   for(let i=0;i<12;i++)B.panel(-11.148,5.796,-5.39+.239*i,.156,2.104,.049,ash,oak,0,[0,.37,0]);
   light(sx,sz,6.842,.475,2.364);
   for(let i=0;i<2;i++){
     const u=-9.85+1.151*(2*i-1);
     // Low toe lighting flanks the entry without crossing the landing.
     B.disc(u,level+.496,8.555,.052,.995,bronze,metal,10);
     C.disc(u,level+.997,8.555,.064,.073,glow,lit,12);
     bodyAt(u,8.555,.105,.105,level,level+1.032,'post');
     B.pipe([[u,level+.91,8.551],[u,level+.916,8.98],[u-.12,level+.847,9.337],[u-.311,level+.648,9.49]],.042,brass,metal,7,8)
   }
   // Linings follow the shaft of each load-bearing slide pier.
   const curve=new T.CatmullRomCurve3(architecture.flume);
   for(const fraction of [14/58,30/58,43/58]){
     const p=curve.getPointAt(fraction);
     const [u,v]=project(s,p.x,p.z),len=p.y-2.143;
     if(len<.27)continue;
     B.disc(u,2+len/2,v,.155,len,0x527373,metal,12);
     B.disc(u,2.071,v,.244,.144,ivory,stone,12);
     C.disc(u,p.y-.228,v,.172,.041,brass,metal,12)
   }
 }
 // A rolling tabletop regatta. The player moves a miniature keelboat
 // along the brass groove, rounding three buoys under the woven screen.
 function regatta(x,y,z){
   const tray=y+.523;
   C.disc(x,tray-.023,z,.399,.047,0x76a9ab,plain,36);
   C.hoop(x,tray,z,.409,.014,brass,metal,'y',32);
   const at=t=>[x+.278*cos(t),tray+.003,z+.217*sin(t)];
   C.pipe(Array.from({length:41},(_,j)=>at(TAU*j/40)),.01,brass,metal,5,40);
   const boat=node('亲子桌 · 木帆船',C.parent),m=model(boat,false);
   m.pole([-.052,.022,0],[.043,.022,0],.027,flax,oak,8);
   m.pole([-.016,.042,0],[-.016,.159,0],.004,bronze,metal,6);
   for(const k of each)m.face([-.014,.151,0],[k*.046,.058,.014*k],[k*.061,.051,0],[-.014,.051,0],k>0?ivory:melon,wool);
   m.end();
   const flags=[];
   for(let j=0;j<3;j++){
     const p=at((j+1)*TAU/3);
     const post=node('航标灯',C.parent,x+.70*(p[0]-x),tray,z+.7*(p[2]-z)),g=model(post,false);
     g.disc(0,.035,0,.013,.066,glow,lit,8);g.end();post.visible=false;flags.push(post);
     C.disc(post.position.x,tray+.012,post.position.z,.028,.026,navy,metal,10)
   }
   function move(i){
     const a=i*TAU/18;boat.position.set(...at(a));boat.rotation.y=-Math.atan2(.217*cos(a),-.278*sin(a));
     flags.forEach((p,j)=>p.visible=i>=6*(j+1))
   }
   move(0);
   action(x-1.158,2,z-.535,1.014,'亲子桌 · 迷你帆船绕标',site=>{
     let i=0;move(0);
     function step(d){i=clamp(i+d,0,18);move(i);if(i%6===0&&i>0)chime()}
     Trips.begin({kind:'tideStudy',title:'迷你帆船绕标',
       buttons:[['KeyA','后退',()=>step(-1)],['KeyD','前进',()=>step(1)],['Space','重来',()=>step(-18)],['KeyE','离开',()=>Trips.leave()]],
       tick(){Trips.status(i===18?'绕标完成':Math.floor(i/6)+' / 3  座灯标','按 D 推船，在三个弯道点亮航标。',i/18)},
       lens(){Trips.gaze(worldP(site,x-.391,tray+.836,z-.698),worldP(site,x,tray+.035,z),49)},
       free(){move(0)}
     })
   })
 }
 // Suspended split-front flotation vests. Neck, armholes, bindings,
 // waist webbing and paired buckles are sewn on a convex panel.
 function vest(x,y,z,k){
   const dye=k?0xcd805d:0x397883;
   C.pipe([[x-.27,y+.517,z],[x,y+.631,z],[x+.27,y+.517,z]],.014,ash,oak,6,7);
   C.pipe([[x,y+.616,z],[x,y+.683,z],[x+.04,y+.734,z],[x+.068,y+.733,z],[x+.081,y+.698,z]],.009,bronze,metal,5,8);
   for(let side of each){
     const pt=(u,v,h=0)=>{
       const neck=max(0,v-.683)*.293,arm=.086*max(0,1-abs(v-.756)*5.67);
       return [x+side*lerp(.012+neck,.246-arm-.03*v,u),y+v*.566+.036*u*v,z+.05+.074*sin(u*PI)+.041*sin(v*PI)+h]
     };
     for(let i=0;i<4;i++)for(let j=0;j<10;j++){
       const l=i/4,r=l+.25,v=j/10,t=v+.1;
       C.face(pt(l,v),pt(r,v),pt(r,t),pt(l,t),j===1||j===4?navy:j===8?ivory:dye,wool)
     }
     for(let f of [0,1])C.pipe(Array.from({length:11},(_,i)=>pt(f,i/10)),.01,navy,wool,5,10);
     // Close the textile volume around the sides and the scooped
     // neck before adding belts, tape and the locking buckles.
     for(let f of [0,1])for(let i=0;i<10;i++){
       const a=i/10,b=a+.1;
       C.face(pt(f,a),pt(f,b),pt(f,b,-.094),pt(f,a,-.094),navy,wool)
     }
     for(let h of [0,1])for(let i=0;i<4;i++){
       let a=i/4,b=a+.25;
       C.face(pt(a,h),pt(b,h),pt(b,h,-.094),pt(a,h,-.094),dye,wool)
     }
     for(let h of [.155,.45]){
       const pts=Array.from({length:7},(_,i)=>pt(i/6,h,.008));
       C.pipe(pts,.016,0x23383f,wool,5,6);
       C.panel(x+side*.032,y+h*.566,z+.115,.063,.046,.035,shadow,metal);
       C.panel(x+side*.014,y+h*.566,z+.137,.024,.032,.015,0xb2af9e,metal)
     }
     C.pipe([pt(.58,.689,.008),pt(.52,.81,.009),pt(.51,.963,.009)],.013,0xe9dcb7,wool,5,5)
   }
 }
 function throwable(x,y,z){
   // Profiled foam ring with four light bands, continuous grab line and
   // forked wall support. Its volume stays out of the operator's aisle.
   const ring=(a,b)=>{
     const r=.296+.071*cos(b);
     return [x+r*cos(a),y+r*sin(a),z+.067*sin(b)]
   };
   for(let j=0;j<48;j++)for(let k=0;k<10;k++){
     const a=j*TAU/48,b=(j+1)*TAU/48,v=k*TAU/10,w=(k+1)*TAU/10;
     B.face(ring(a,v),ring(b,v),ring(b,w),ring(a,w),j%12<2?0xfff3d7:0xde754d,plain)
   }
   for(let j=0;j<4;j++){
     const a=j*TAU/4+.13;
     const line=Array.from({length:10},(_,i)=>{
        const b=a+PI*i/18,r=.343+.099*sin(i*PI/9);
        return [x+r*cos(b),y+r*sin(b),z+.061]
     });
     C.pipe(line,.011,0xd9c69e,wool,5,12);
     C.pole(ring(a,1.43),line[0],.018,ivory,wool,6)
   }
   for(let k of each)C.pipe([[x+k*.132,y-.338,z-.178],[x+k*.132,y-.341,z+.046],[x+k*.126,y-.291,z+.089]],.018,bronze,metal,6,7)
 }
 function deckRadio(x,y,z){
   pod(C,x,y+.034,z,.222,.068,.227,.032,navy,metal,3);
   C.panel(x,y+.169,z,.134,.266,.084,shadow,plain,.013);
   for(let k of each)C.panel(x+.071*k,y+.171,z,.016,.229,.082,0xb96a44,plain);
   C.pole([x-.047,y+.301,z],[x-.056,y+.507,z],.009,shadow,metal,8);
   C.disc(x+.041,y+.316,z,.019,.029,bronze,metal,8);
   C.panel(x,y+.221,z+.046,.091,.046,.007,0x92b4b2,metal);
   for(let i=0;i<6;i++)C.panel(x,y+.089+i*.013,z+.046,.102,.006,.007,0x778083,metal);
   for(let i=-1;i<2;i++)C.disc(x+i*.022,y+.07,z+.073,.007,.014,i?mist:glow,i?metal:lit,7)
 }
 function rescueBay(x,z){
   // Continuous fitted rail with space in the middle for an attendant.
   B.panel(x,3.506,4.685,4.724,2.789,.031,0x84a49e,plain);
   for(let i=-17;i<=17;i++){
     B.panel(x+.133*i,3.47,4.712,.031,2.638,.027,0x95afaa,metal)
   }
   B.panel(x,3.071,4.813,4.522,.064,.268,0xe0c49c,birch);
   B.panel(x,3.017,4.928,4.449,.021,.035,glow,lit);
   B.panel(x,2.509,4.766,4.47,.981,.169,0xd4bc99,birch);
   bodyAt(x,4.812,4.524,.27,2,3.106,'storage');
   for(let i=-2;i<=2;i++){
     C.panel(x+i*.877,2.51,4.859,.861,.861,.028,0xf0dfbd,birch);
     C.panel(x+i*.877,2.761,4.897,.22,.018,.05,bronze,metal)
   }
   throwable(x,3.719,4.889);
   for(let side of each){
     const u=x+side*.684;
     C.pole([u,4.259,4.705],[u,4.268,4.96],.021,bronze,metal,7);
     for(let k=0;k<5;k++){
       const line=Array.from({length:17},(_,j)=>[u+.103*cos(j*PI/8)+.009*sin(k*3.3),4.04+.209*sin(j*PI/8),4.818+k*.026+.011*cos(j*PI/4)]);
       C.pipe(line,.014,flax,wool,5,18)
     }
     for(let k=0;k<5;k++)C.panel(u,4.015+k*.015,4.958,.249,.016,.017,navy,wool);
     C.pipe([[u+.082,4.046,4.945],[u+.107,3.756,4.942],[u+.022,3.631,4.923],[u+.056,3.537,4.929]],.013,almondLine,wool,6,9);
     const a=x+side*1.812;
     // Roll-top dry pouch and throw bag, with taped seams and handles.
     for(let i=0;i<2;i++){
       const b=a-.358*side*i,y=3.106;
       turn(C,b,y,4.819,.119,[[0,.92],[.23,.993,ironLine,plain],[2.017,1,i?0xdf9e42:navy,wool],[2.136,1,ivory,wool],[2.42,.938,i?0xdf9e42:navy,wool],[2.69,.608,ironLine,wool],[2.74,0,ironLine,wool]],12);
       C.pipe([[b-.074,y+.308,4.819],[b-.045,y+.392,4.819],[b+.051,y+.391,4.819],[b+.076,y+.31,4.819]],.011,shadow,wool,6,8);
       C.panel(b,y+.143,4.938,.062,.114,.011,ivory,wool)
     }
   }
   // Paper log with sprung clip, pencil and charging cradle at the desk.
   C.panel(x+.541,3.052,z+.01,.527,.039,.381,navy,plain);
   C.panel(x+.541,3.081,z+.01,.496,.019,.356,ivory,plain);
   C.panel(x+.541,3.096,z-.14,.203,.022,.05,brass,metal);
   for(let i=0;i<8;i++)C.panel(x+.528,3.091,z-.069+i*.029,.408,.002,.004,0xb4c4c0,plain);
   C.pole([x+.759,3.098,z+.109],[x+.673,3.098,z-.093],.007,0x9c7143,oak,7);
   deckRadio(x-1.413,3.033,z-.108);
   // Working cleat on a raised oak block, with a figure-eight line.
   const u=x+1.149;
   C.panel(u,3.063,z,.39,.062,.251,ash,oak);
   C.pole([u-.144,3.203,z],[u+.144,3.203,z],.021,bronze,metal,10);
   for(let k of each)C.disc(u+.076*k,3.146,z,.017,.103,bronze,metal,9);
   C.pipe(Array.from({length:47},(_,i)=>{
     const a=i*TAU/22;
     return [u+.11*cos(a),3.115+.00143*i,z+.066*sin(2*a)]
   }),.009,flax,wool,5,47);
   lamp(x,4.519,5.054,.32)
 }
 const almondLine=0xe8dbbf,ironLine=0x2a4349;
 function boatDesk(){
   const x=-5.995,z=6.284;
   welcome(x,z,4.283,true);
   const site=s;
   deskAction(x,2,z,2.214,'船屋 · 借艇与下水',()=>Trips.pick('湾口借艇','一人一艇，免费使用。下艇后可在水面重新登艇，或在码头召回。',[
     ['借艇出发','前往下水台，将自己的皮艇召回并登艇。',()=>{
       if(!warpTo('paddle',{silent:true})||state.boat||game.subsea())return;
       if(rangeOf(myBoat)>=4.52)myBoat={...dockBoat};
       boardBoat()
     },true],
     ['步行去下水台','沿折桥走到低平台，按 E 登艇。',()=>navigateTo('paddle')],
     ['看桨板构造','观察抓地垫、提手、板尾和脚绳。',()=>boards(site)],
     ['楼上帆船课','标记二楼船模旁的练习位。',()=>navigateTo('tideLoft')],
     ['近看出艇装备','看救生圈、浮力背心和缆绳。',()=>exhibit(site,'船屋 · 装备台',[
       ['救生圈','四段反光带之间连着环形抓绳。',[x+.103,3.771,6.167],[x,3.73,4.902],44],
       ['浮力背心','肩带两侧缝有反光布，前襟设两道织带扣。',[x+1.476,3.885,6.126],[x+1.48,3.8,4.897],45],
       ['系缆桩','双角之间的绳索交叠成八字。',[x+1.351,3.487,z+.4],[x+1.149,3.135,z],43]
     ])]
   ]));
   // A return screen separates the public desk from the tender behind it.
   B.panel(x,3.496,4.589,4.792,2.977,.151,0xdde2d9,stone);
   bodyAt(x,4.589,4.792,.153,2,4.99,'wall');
   B.panel(x,5.011,4.589,4.887,.088,.354,ash,oak);
   B.panel(x,4.966,4.719,4.679,.03,.062,glow,lit);
   B.pole([x-2.144,4.303,4.814],[x+2.144,4.303,4.814],.026,bronze,metal,8);
   for(let j of each){
     C.pole([x+j*2.097,4.303,4.814],[x+j*2.097,4.303,4.646],.03,bronze,metal,8);
     for(let n of [0,1])vest(x+j*(1.185+.64*n)-.055,3.592,4.814,n)
   }
   rescueBay(x,z);
   for(let j=0;j<4;j++)B.panel(x+(j-1.5)*1.156,5.91,4.589,.046,1.744,.111,brass,metal);
   C.panel(x,4.604,4.733,1.536,.42,.032,brass,metal);
   R8.plaque(C.parent,x,4.604,4.752,'湾口皮艇','LAUNCH   /   RETURN',1.487,0,{bg:'#355760',rim:'#dfc3a0'});
   // Flush steel feet and lashings bind each paddle to the storage rail.
   for(let k of each)for(let j=0;j<(k<0?6:4);j++){
      const u=k*(3.013+j*1.148),p=u+k*.488;
      C.panel(u,2.114,-4.201,.42,.21,.431,0x4e6767,plain);
      C.panel(u,2.206,-3.991,.376,.037,.051,brass,metal);
      C.pole([p,2.312,-4.038],[p,2.312,-3.831],.041,bronze,metal,7);
      C.pipe([[p-.083,4.103,-4.239],[p-.083,4.103,-3.877],[p,4.103,-3.818],[p+.083,4.103,-3.877],[p+.083,4.103,-4.239]],.014,brass,metal,5,9)
   }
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
   drinksPrep(8.126,-3.42);
   for(let i=0;i<4;i++){
     let y=2.792+i*.699;
     B.panel(8.134,y,-6.53,6.76,.119,.814,ash,oak);
     C.panel(8.134,y-.082,-6.194,6.71,.057,.042,glow,lit);
     for(let j=0;j<9;j++){
       let u=5.12+j*.742;
       if(i===3&&j>=3&&j<=5){if(j===4)tableLeaves(u,y+.06,-6.414,.184);continue}
       if(i===1&&j>=1&&j<=3){
         for(const k of each){
           const a=u+.146*k;
           turn(C,a,y+.0595,-6.452,.092,[[0,.934],[.058,.949,brass,metal],[.129,.051,bronze,metal],[1.456,.061,bronze,metal],[1.625,.464,0xd8e5e4,softGlass],[2.232,.848,0xc6e6ec,softGlass],[3.27,.838,0xccded7,softGlass],[3.3,.795,brass,metal]],10);
           C.hoop(a,y+.362,-6.452,.076,.004,0xd8e7db,metal,'y',12)
         }
         continue
       }
       if(i%2&&j%3===2)continue;
       if(i===0||i===2){
         // Footed, open-necked carafes sit on the actual shelves.
         const color=[0x7ea5a7,0xead9b8,0x7a9b8c][(i+j)%3];
         for(let side of (j%3===0?each:[.16]))turn(C,u+side*.134,y+.0595,-6.414,.096,[[0,.79],[.13,.973,bronze,metal],[.31,1,color,plain],
           [2.61,.932,color,plain],[3.33,.37,color,plain],[4.089,.37,color,plain],[4.22,.48,brass,metal],
           [4.29,.293,ivory,stone],[4,.263,shadow,plain]],10)
       }else{
         for(let k=0;k<2;k++)turn(C,u,y+.063+.07*k,-6.417,.223,[[0,.54],[.36,.973,flax,stone],[.479,1,ivory,stone],[.48,.934,brass,metal],[.13,.453,ivory,stone],[.12,0,flax,stone]],11)
       }
     }
   }
   bodyAt(8.134,-6.53,6.76,.814,2,4.967);
   action(8.126,2,-2.31,1.969,'补给台 · 选一杯冰饮',site=>drinks(site,8.126,2,-3.42));
   poolReception();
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
 // Workstation at the east end of the bar, mise en place at the west
 // end. The central dispenser remains aligned with the tasting lens.
 let tapStream;
 function drinksPrep(x,z){
   const y=3.1095,U=x-1.847;
   pod(C,U,y+.022,z+.055,1.196,.046,.64,.113,0xe9ce9f,birch,3);
   const slice=(u,v,h,r,col,c)=>{
     C.disc(u,h+.022,v,r,.042,col,wool,19);
     C.disc(u,h+.042,v,r*.894,.008,ivory,plain,19);
     const p=(a,d)=>[u+d*r*sin(a),h+.047,v+d*r*cos(a)];
     for(let i=0;i<10;i++){
        const a=i*PI*.2+.017,b=a+.59;
        C.face(p(a,.098),p(a,.828),p((a+b)*.5,.864),p(b,.82),c,plain)
     }
   };
   for(let j=0;j<4;j++)slice(U-.347+.174*j,z+.159,y+.045,.086,j<2?0xd58339:0x7e9a3c,j<2?0xffbc47:0xd6e974);
   const bowl=x-2.712;
   turn(C,bowl,y,z,.239,[[0,.306],[.098,.566,pine,plain],[.461,.96,0x387272,plain],[.497,1,brass,metal],[.543,.938,ivory,stone],[.196,.504,ivory,stone],[.165,0,flax,plain]],20);
   for(let j=0;j<7;j++){
     const a=j*2.4,l=j*.022,u=bowl+l*sin(a),v=z+l*cos(a),h=y+.201-j*.011;
     turn(C,u,h,v,.072,[[ -1,.07],[-.81,.662,0xe99843,plain],[-.21,.97,0xe99843,plain],[.419,.904,0xeeac51,plain],[.831,.632,0xf5b75a,plain],[.95,0,0xf5ba6c,plain]],9);
     C.face([u,h+.064,v],[u-.054,h+.106,v-.029],[u-.082,h+.111,v-.071],[u-.018,h+.087,v-.059],0x659a4c,plain)
   }
   tableLeaves(U+.33,y+.045,z-.093,.114);
   for(let k=0;k<2;k++)turn(C,U-.363+.22*k,y+.046,z-.104,.091,[[0,.66],[.163,.91,bronze,metal],[2.271,1,k?0x78958d:0xbfa677,metal],[2.651,.474,ivory,metal],[3.136,.465,brass,metal],[3.176,0,bronze,metal]],16);
   const tx=x+1.997;
   pod(C,tx,y+.025,z+.062,1.446,.048,.608,.116,bronze,metal,4);
   for(let i=-2;i<=2;i++){
     const u=tx+.236*i;
     turn(C,u,y+.049,z+.117,.08,[[0,.851],[.05,.937,bronze,metal],[.129,.146,brass,metal],[1.17,.083,brass,metal],[1.396,.921,mist,softGlass],[1.427,.877,ivory,metal],[1.277,.164,0xe9fbf3,softGlass]],13);
     C.disc(u,y+.155,z+.117,.063,.012,i%2?0xe4924e:0xc0d285,plain,12)
   }
   for(let j=-3;j<=3;j++)C.panel(8.134+j*1.112,3.766,-6.737,.046,3.713,.183,0xb8a482,metal);
   B.panel(8.134,2.347,-6.541,6.541,.694,.693,0x9da99e,plain);
   for(let i=-3;i<=3;i++){
     const a=x+.908*i;
     C.panel(a,2.386,-6.172,.873,.624,.046,0xcdb490,birch);
     C.panel(a,2.532,-6.126,.246,.022,.049,bronze,metal)
   }
   // Bridge the fixed tap to the real animated drink, leaving clearance
   // around the cup rim, glass straw and citrus.
   const u=x-.801;
   C.pipe([[u,y,z-.137],[u,y+.401,z-.137],[u,y+.465,z-.091],[u,y+.466,z+.154],[u,y+.396,z+.183]],.021,brass,metal,9,15);
   C.disc(u,y+.04,z-.137,.049,.081,bronze,metal,12);
   C.disc(u,y+.399,z+.18,.027,.048,navy,metal,12);
   tapStream=node('果饮 · 注入',C.parent,u,y+.374,z+.18);
   for(const c of [0xffb648,0xc0e395,0xf4909a]){
      const m=model(node('流束',tapStream),false);
      m.disc(0,-.5,0,.007,1,c,plain,8);m.end()
   }
   tapStream.visible=false
 }
 function drinks(site,x,y,z){
   const names=['橙花苏打','青柚薄荷','荔枝双莓'],tips=['橙片落在细泡上，尝得到一点盐味。','薄荷叶浮到杯沿，杯壁慢慢凝起水珠。','草莓泥淌进荔枝冰，杯底还留了几颗蓝莓。'];
   const glass=tasting;let chosen=1,fill=0;
   function select(i){
     tapStream.visible=true;tapStream.children.forEach((a,j)=>a.visible=i===j);
     chosen=i;fill=.01;glass.children.forEach((a,j)=>{a.visible=i===j});tone(352+i*74,.19,.033)
   }
   let session={kind:'tideJuice',title:'海盐果饮',buttons:names.map((n,i)=>['Digit'+(i+1),n,()=>select(i)]).concat([['KeyE','放下杯子',()=>Trips.leave()]]),
     tick(dt){
       if(fill<1){fill=min(1,fill+dt*.94);glass.scale.y=fill;tapStream.scale.y=.342-.197*fill;tapStream.visible=fill<1;if(fill>=1)chime()}
       Trips.status(names[chosen],fill>=1?tips[chosen]:'正在注入果汁…',fill)
     },
     enter(){glass.visible=true;select(chosen);session.tick(0)},
     lens(){Trips.gaze(worldP(site,x-.216,y+1.599,z+1.036),worldP(site,x-.809,y+1.301,z+.18),30)},
     free(){glass.visible=false;tapStream.visible=false}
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
   if(s.id==='H'&&y<loft){
     // A lines plan for the full-size tender. All profiles, station
     // widths and seats come straight from the lofting function below.
     const ink=R8.signTexture(1024,400,g=>{
       g.fillStyle='#1c434b';g.fillRect(0,0,1024,400);
       const trace=(pts,c,w)=>{
         g.strokeStyle=c;g.lineWidth=w;g.beginPath();
         for(let i=0;i<pts.length;i++)if(i===0)g.moveTo(...pts[i]);else g.lineTo(...pts[i]);
         g.stroke()
       };
       const line='#edd8a8',chalk='#def5f0',soft='#84b1ac';
       const plan=([a,b,c])=>[320-(a-x)*82,295-(c-z)*82];
       const elev=([a,b,c])=>[320-(a-x)*82,169-(b-y)*82];
       for(let i=0;i<=10;i++)trace([[50+54*i,50],[50+54*i,371]],'#375b60',1.1);
       trace([[32,295],[610,295]],soft,1.4);
       const along=(k,q)=>Array.from({length:65},(_,i)=>rib(i/64,k,q));
       for(let q of rows){
          trace(along(1,q).map(elev),q===1?line:soft,q===1?3:1.5);
          for(const side of each)trace(along(side,q).map(plan),q===1?chalk:soft,q===1?2.7:1.1)
       }
       for(let j=1;j<9;j++){
         const t=j/9;
         trace(rows.map(q=>elev(rib(t,1,q))),chalk,1.1);
         trace([plan(rib(t,-1,1)),plan(rib(t,1,1))],soft,1.65);
         for(const side of each){
           const pts=rows.map(q=>{const [a,b,c]=rib(t,side,q);return [815+(c-z)*133,335-(b-y)*133]});
           trace(pts,j===4?line:soft,j===4?3.2:1.4)
         }
       }
       for(const t of [.188,.4,.65,.827])trace([plan(rib(t,-1,.753)),plan(rib(t,1,.753))],line,6);
       g.fillStyle=chalk;g.textAlign='left';g.font='500 31px sans-serif';g.fillText('湾口手造艇',678,60);
       g.fillStyle=line;g.font='17px sans-serif';g.fillText('TENDER    /    H–01',680,91);
       g.fillText('6.59 m     ×     1.77 m',680,119);
       g.font='18px sans-serif';g.fillText('横剖面    /    SECTIONS',700,371)
     },'湾口手造艇 · 实艇型线图');
     B.panel(x,4.086,4.488,3.611,1.468,.056,bronze,metal);
     R8.printOn(C.parent,ink,x,4.086,4.452,3.54,3.54*400/1024,PI,false);
     B.panel(x,4.896,4.37,3.784,.051,.164,bronze,metal);
     B.panel(x,4.862,4.31,3.672,.02,.053,glow,lit)
   }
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
   boatDesk();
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
       function foldPoint(t,u){
         const gather=1-.577*Math.exp(-66*(u-.289)**2);
         return [x-i*(.12+gather*t*1.248),loft+.039+4.429*u+.021*cos(31*t),z+.124*sin(t*39)+.117*cos(4.1*u)]
       }
       const a=j/22,b=(j+1)/22,g=k/10,h=(k+1)/10;
       B.face(foldPoint(a,g),foldPoint(a,h),foldPoint(b,h),foldPoint(b,g),flax,wool)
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
     ['船首','木肋托起舷侧，船头逐渐收尖，划开水面。',[-1.289,3.972,4.356],[-3.29,3.237,2.831],45],
     ['艇体型线','侧视看首尾起翘，俯视看船宽，右侧叠画了八道肋骨。',[-5.968,4.147,1.379],[-5.968,4.086,4.452],42]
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
 return {root,landmarks,interactions,services}
})();
