// 澜心海洋馆 | Two currents fold over an open river garden.
// Ground, ticketing, aquaria and living collections are separate host layers.
function ReefHouse10(ctx){
 'use strict';
 const {m,fine:f,far,group}=ctx;
 const {plain,oak,ipe,brushed:metal,wool,luminous:lit,hash}=R8,stone=ReefFinish10().fascia;
 const {sin,cos,sqrt,hypot,atan2,PI,abs,min,max,exp,ceil}=Math,TAU=PI*2,S=[-1,1];
 const clip=(x,a,b)=>min(b,max(a,x)),L=(a,b,u)=>a+(b-a)*u;
 const P=(a,b,u)=>[L(a[0],b[0],u),L(a[1],b[1],u),L(a[2],b[2],u)];
 const lift=(a,h)=>[a[0],a[1]+h,a[2]],at=(a,h)=>[a[0],h,a[2]];
 const ring=(n,fn)=>Array.from({length:n},(_,j)=>fn(TAU*j/n,j));
 const each=(v,fn)=>v.forEach((a,i)=>fn(a,v[(i+1)%v.length],i));
 const chalk=0xf5f2e8,ice=0xddeced,mist=0xbdd7df,blue=0x407484,lagoon=0x19637a,
   ink=0x153b4b,titanium=0x516a73,bronze=0x91704c,gold=0xd8b57a,sand=0xd6c9b2,
   teak=0xc9a780,linen=0xf7e8c9,amber=0xffd398,cyan=0x91e8ff;
 const H=16.4,deckDepth=.63,G=H-deckDepth;
 const id=ctx.id||'pearlAquarium10',title='澜心海洋馆';
 const meta={title,height:H,levels:[{number:1,y:0,label:'海底展厅'},{number:2,y:H,label:'鲸翼花园'}],
   actions:[],views:[],lift:[],routes:[],roof:[],openings:[]};
 function action(key,x,y,z,r,label,fn){
   meta.actions.push({key,x,y,z,r,label});ctx.action(x,y,z,r,label,fn)
 }
 const wall=(x,z,w,d,lo,hi,a=0,kind='wall')=>ctx.box(x,z,w,d,lo,hi,kind,a);
 function edge(a,b,width,lo,hi){
   const u=b[0]-a[0],v=b[2]-a[2],d=hypot(u,v);
   wall((a[0]+b[0])/2,(a[2]+b[2])/2,width,max(width*.25,d+.012),lo,hi,atan2(u,v))
 }
 function beam(a,b,r){
   const n=max(1,ceil(hypot(b[0]-a[0],b[2]-a[2])/.815));
   for(let j=0;j<n;j++){
     const p=P(a,b,j/n),q=P(a,b,(j+1)/n);
     edge(p,q,2*r,min(p[1],q[1])-r,max(p[1],q[1])+r)
   }
 }
 function upright(o,a,b,y,h,c,t){o.face(at(a,y),at(a,h),at(b,h),at(b,y),c,t)}
 function lip(o,a,b,h,c,t){o.face(a,b,lift(b,-h),lift(a,-h),c,t)}
 function strip(o,a,b,h,w,c,t){
   const dx=b[0]-a[0],dz=b[2]-a[2],r=.5*w/max(.001,hypot(dx,dz));
   const u=(p,k)=>[p[0]+dz*r*k,p[1]+h*.5,p[2]-dx*r*k];
   const A=u(a,1),B=u(b,1),C=u(b,-1),D=u(a,-1);
   o.face(A,B,C,D,c,t);if(h>.028){lip(o,A,B,h,c,t);lip(o,C,D,h,c,t)}
 }
 // Thin spun-metal trims use an open folded section. Adjacent segments
 // share a joint, so there are no end caps hidden in the centre of each seam.
 function rod(a,b,r,c,t){
   const dx=b[0]-a[0],dz=b[2]-a[2],up=b[1]-a[1],w=hypot(dx,dz);
   const U=w>.00001?[dz/w,0,-dx/w]:[1,0,0],len=max(.001,hypot(w,up));
   const V=[-U[2]*up/len,-w/len,U[0]*up/len];
   const q=(p,k)=>[p[0]+r*(k===0?U[0]:k===1?V[0]:k===2?-U[0]:-V[0]),p[1]+r*(k===1?V[1]:k===3?-V[1]:0),p[2]+r*(k===0?U[2]:k===1?V[2]:k===2?-U[2]:-V[2])];
   // Paired two-sided sheets for the thin tracery, solid section on the
   // entrance arches. The rolled edges occupy at most 11 cm in diameter.
   if(r<.073){
     f.face(q(a,0),q(b,0),q(b,2),q(a,2),c,t);
     f.face(q(a,1),q(b,1),q(b,3),q(a,3),c,t)
   }else for(let i=0;i<4;i++)f.face(q(a,i),q(b,i),q(b,(i+1)%4),q(a,(i+1)%4),c,t)
 }
 // Angle-section foot rings with a returned edge over the plinth.
 function ferrule(x,y,z,r,w,c,t,n){
   const p=(j,u,v)=>[x+cos(TAU*j/n)*(r+u),y+v,z+sin(TAU*j/n)*(r+u)];
   for(let j=0;j<n;j++){
     const a=p(j,w,w),b=p(j+1,w,w);
     f.face(p(j,-w,w),p(j+1,-w,w),b,a,c,t);
     lip(f,a,b,w*2,c,t)
   }
 }
 function fin(x,y,z,w,h,d,c,t,angle=0){
   const a=cos(angle),b=sin(angle);
   const q=(u,v)=>[x+a*w*u+b*d*v,0,z-b*w*u+a*d*v];
   upright(f,q(.5,.5),q(-.5,.5),y-h*.5,y+h*.5,c,t);
   upright(f,q(-.5,.5),q(-.5,-.5),y-h*.5,y+h*.5,c,t)
 }
 function etched(x,y,z,w,d,c,t,angle=0){
   const a=cos(angle),b=sin(angle);
   const q=(u,v)=>[x+a*w*u+b*d*v,y,z-b*w*u+a*d*v];
   f.face(q(-.5,-.5),q(.5,-.5),q(.5,.5),q(-.5,.5),c,t)
 }
 function solid(o,x,z,w,d,base,h,c,t,round=0){
   o.panel(x,base+h*.5,z,w,h,d,c,t,round);wall(x,z,w,d,base,base+h)
 }
 // All gradients are in metres relative to the podium. The state belongs
 // to this hall; the sun, weather and the island clock are read-only inputs.
 const show={value:new T.Vector4(0,0,0,1)};
 const common={
   seaClock:typeof waveTime==='undefined'?{value:0}:waveTime,
   seaDusk:typeof nightMix==='undefined'?{value:0}:nightMix,
   seaDark:typeof midnight9==='undefined'?{value:0}:midnight9,
   seaSun:typeof solar9==='undefined'?{value:new T.Vector3(-.68,.72,.21).normalize()}:solar9,
   seaCue:show
 };
 const vs=`
   #include <fog_pars_vertex>
   varying vec3 reefP,reefN,reefV,reefC;
   void main(){
     vec4 world=modelMatrix*vec4(position,1.);
     reefP=position; reefN=mat3(modelMatrix)*normal;
     reefV=cameraPosition-world.xyz; reefC=color;
     vec4 mvPosition=viewMatrix*world;
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
   }`;
 const head=`
   #include <fog_pars_fragment>
   uniform vec4 seaCue;
   uniform vec3 seaSun;
   uniform float seaDusk,seaDark,seaClock;
   varying vec3 reefP,reefN,reefV,reefC;
   vec3 current(vec3 p){
     float t=mix(.35*seaClock,seaCue.x,seaCue.y);
     float phase=p.x*.091+p.y*.271+p.z*.143+1.711*t;
     float v=.5+.5*sin(phase+.864*cos(t+p.z*.22));
     float f=pow(.5+.5*cos(phase*1.46-t*1.29),6.);
     vec3 a=mix(vec3(.062,.359,.95),vec3(.308,1.,.898),v);
     if(seaCue.z>.5)a=mix(vec3(.127,.299,.992),vec3(.947,.343,.634),v);
     if(seaCue.z>1.5)a=mix(vec3(.187,.703,.963),vec3(1.,.561,.208),v);
     return a*(.529+.467*v+.591*f)*seaCue.w;
   }
   void main(){
     vec3 n=normalize(reefN),e=normalize(reefV);
     if(dot(n,e)<0.)n=-n;
     vec3 lightDir=normalize(seaSun),r=reflect(-e,n);
     float rim=pow(1.-clamp(dot(e,n),0.,1.),3.);
     float sun=max(.0,dot(n,lightDir));
     float spec=pow(max(0.,dot(r,lightDir)),67.);
     float tintNight=max(seaDusk,seaCue.y*.85);
     vec3 glow=current(reefP);
     vec3 c;float opacity=1.;`;
 const footer=`
     gl_FragColor=vec4(c,opacity);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
   }`;
 function finish(name,body,transparent=false){
   const mat=new T.ShaderMaterial({name,side:T.DoubleSide,vertexColors:true,transparent,depthWrite:!transparent,
     fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...common},
     vertexShader:vs,fragmentShader:head+body+footer});
   mat.forceSinglePass=true;return mat
 }
 const pearl=finish('海洋馆 · 珍珠釉铝板',`
     float seaBounce=.5+.5*cos(.219*reefP.x-.158*reefP.z+.33*mix(seaClock,seaCue.x,seaCue.y));
     vec3 base=reefC*(.445+.199*n.y+.632*sun);
     base+=vec3(.051,.102,.127)*(.67+.31*seaBounce)*max(.0,-n.y);
     base+=vec3(.242,.221,.203)*spec+.139*rim;
     float lower=.66-.36*n.y;
     vec3 flood=glow*(.125+.16*lower+.38*seaCue.y)+vec3(.058,.083,.11);
     c=mix(base,reefC*(base*.216+flood)+glow*.047,tintNight);
     c+=rim*vec3(.058,.12,.131);
 `);
 const glazing=finish('海洋馆 · 水青低铁玻璃',`
     float top=smoothstep(-.18,.42,r.y);
     vec3 sky=mix(vec3(.049,.233,.291),vec3(.563,.821,1.),top);
     sky=mix(sky,vec3(.072,.145,.263),tintNight);
     float reeds=pow(.5+.5*sin(63.*atan(r.z,r.x)+2.7*r.y),12.);
     float line=.61+.39*reeds;
     c=sky*line*.86+reefC*.263+glow*tintNight*.195+vec3(.628,.552,.457)*spec;
     opacity=.259+.377*rim+.134*top;
 `,true);
 const lineLight=finish('海洋馆 · 潮线灯带',`
     float hot=step(reefC.b,reefC.r);
     vec3 lamp=mix(glow,vec3(1.,.658,.314)*(.971+.17*glow.g),hot*(1.-.62*seaCue.y));
     c=mix(reefC*.806,lamp*(1.26+.62*seaDark+.34*seaCue.y),max(seaDusk,seaCue.y));
 `);
 // Indexed parametric strips blend normals across the full length of a
 // crest. Each patch's actual diagonal is also the physics diagonal.
 function surface(batch,rows,cols,point,c,mat,register=null){
   const pos=[],index=[],grid=[];
   for(let i=0;i<=rows;i++){
     const row=[];grid.push(row);
     for(let j=0;j<=cols;j++){
       const p=point(i,j);
       row.push(p);pos.push(...p);
       if(i&&j){
         const a=(i-1)*(cols+1)+j-1,b=a+1,d=a+cols+1;
         index.push(a,b,d+1,a,d+1,d);
         if(register)register(grid[i-1][j-1],grid[i-1][j],p,row[j-1])
       }
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();
   batch.primitive(g,0,0,0,1,1,1,c,mat);
   g.dispose()
 }
 // Two unequal swept shells. The fluke on the north side is shorter and
 // crests earlier. Their inner edges enclose a sinuous slot of open sky.
 const N=72,section=22,depth=.518;
 function wing(s,t,v){
   const a=sin(PI*t),b=sin(PI*v),l=s>0?1:.74;
   const throat=3.38+1.537*sin(TAU*t+.176*s)+.527*sin(2*TAU*t);
   const chord=2.94+Math.pow(max(.00001,a),.705)*(27.475-1.928*cos(TAU*t+.56*s));
   const x=s*(t*91.2-45.6);
   const z=s*(throat+chord*v);
   const peak=s>0?.704:.595;
   const crest=exp(-(((t-peak)/.205)**2));
   const dip=exp(-(((t-.244)/.176)**2));
   const y=H+3.853+3.36*t+a*(2.271-3.06*dip)+l*crest*(9.09+2.88*v)
     +l*(5.377*a*b+2.61*a*(v-.51)*sin(TAU*t+.236)+1.326*b*crest)
     +.713*(v-.5)*cos(PI*t);
   return [x,y,z]
 }
 // Ribs flare and taper around an elongated spindle of glass, then
 // disappear into a solid nose. Grid coordinates keep all materials welded.
 function span(t,i){
   const e=.501+.096*sin(TAU*t-.59);
   const w=.031+.153*Math.pow(max(0,sin(PI*clip((t-.125)/.75,0,1))),.783);
   if(i<=8)return (e-w)*i/8;
   if(i<=14)return e-w+2*w*(i-8)/6;
   return (e+w)+(1-e-w)*(i-14)/8
 }
 // Shallow triangular standing seam normal to the edge tangent.
 function seam(a,b,r,c,t){
   const dx=b[0]-a[0],dz=b[2]-a[2],l=max(.001,hypot(dx,dz));
   const off=(p,d)=>[p[0]-dz*d/l,p[1],p[2]+dx*d/l];
   if(r<=.03){
     f.face(lift(off(a,-r),r),lift(off(b,-r),r),lift(off(b,r),r),lift(off(a,r),r),c,t);return
   }
   const u=lift(a,r),v=lift(b,r);
   f.face(off(a,-r),off(b,-r),v,u,c,t);
   f.face(u,v,off(b,r),off(a,r),c,t)
 }
 function canopy(s){
   const skin=ctx.skin(depth),grid=[];
   for(let i=0;i<=N;i++){
     const t=i/N,line=[];
     for(let j=0;j<=section;j++){
       const p=wing(s,t,span(t,j));line.push(p);meta.height=max(meta.height,p[1])
     }
     grid.push(line)
   }
   let cuts=[[0,N,0,8],[0,N,14,22],[0,9,8,14],[63,N,8,14],[9,63,8,14]];
   for(let [a,b,u,v] of cuts){
     const clear=u===8&&a===9;
     surface(m,b-a,v-u,(i,j)=>grid[a+i][u+j],clear?0x87c4d9:chalk,clear?glazing:pearl,skin);
     if(!clear)surface(m,b-a,v-u,(i,j)=>lift(grid[a+i][u+j],-depth),ice,pearl)
   }
   for(let j of [0,8,14,22]){
     const start=j===0||j===22?0:9,end=start?63:N;
     const p=i=>grid[i][j];
     surface(m,end-start,1,(i,q)=>lift(p(i+start),-q*depth),j===8||j===14?gold:mist,pearl);
     for(let i=start;i<end;i++){
       const a=p(i),b=p(i+1);
       seam(lift(a,.021),lift(b,.021),j===0||j===22?.133:.101,gold,metal);
       const x=j===22?-.16:.18;
       const A=P(a,grid[i][j===22?21:j+1],abs(x)),B=P(b,grid[i+1][j===22?21:j+1],abs(x));
       lip(m,lift(A,.036),lift(B,.036),.083,j===0||j===22?cyan:amber,lineLight);
       if(j===22||j===0){
         const a1=lift(a,-depth),b1=lift(b,-depth);
         seam(a1,b1,.051,gold,metal)
       }
     }
   }
   for(let [i,u,v] of [[0,0,22],[N,0,22],[9,8,14],[63,8,14]]){
     surface(m,v-u,1,(j,h)=>lift(grid[i][j+u],-h*depth),gold,metal)
   }
   // Folded standing seams, wide leading-edge beams and glazing bars.
   for(let j of [1,3,6,16,19,21]){
     const width=j===1||j===21?.294:.131;
     const Q=(i,h)=>{
       const a=grid[i][j],b=grid[i][j+1];
       const d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
       const v=P(a,b,min(.89,width/d)*(h===0?0:h===2?1:.5));
       return lift(v,h===1?width*.64:.014)
     };
     surface(m,N,2,Q,j===3||j===19?gold:snowShell,pearl);
     for(let i=0;i<N;i++)seam(Q(i,1),Q(i+1,1),.029,j===6||j===16?cyan:amber,lineLight)
   }
   for(let i=2;i<N;i+=2){
     for(let j=0;j<section;j++){
       const glass=j>=8&&j<14&&i>=9&&i<63;
       const a=grid[i][j],b=grid[i][j+1];
       if(glass){
         seam(a,b,.058,bronze,metal);
         if(i%4===0)lip(m,lift(a,-.124),lift(b,-.124),.154,mist,pearl)
       }else{
         const base=lift(a,-depth-.014),tip=lift(b,-depth-.014);
         if(i%4===0)lip(m,base,tip,.17,i%8===0?gold:mist,pearl);
         seam(a,b,.017,0xc6d0d2,metal)
       }
     }
   }
   for(let j of [10,12])for(let i=9;i<63;i++)
     seam(grid[i][j],grid[i+1][j],.059,mist,pearl);
   // A stepped, swept outer lip, open on its underside. Its thickness
   // follows the curve so a flying visitor can pass below the whole arch.
   const hem=ctx.skin(.263);
   for(let j=0;j<2;j++){
     const edgeAt=(i,v)=>{
       const t=i/N,swell=sin(PI*t),p=grid[i][22],a=swell*swell;
       return [p[0],p[1]-.064-v*(.823+2.794*a+.511*sin(3*PI*t)),p[2]+s*v*(.27+1.05*a)]
     };
     const Q=(i,k)=>edgeAt(i,(j+k)*.5);
     surface(m,N,1,Q,j?0x94bbcc:ice,pearl,hem);
     surface(m,N,1,(i,k)=>lift(Q(i,k),-.263),mist,pearl);
     for(let i=0;i<N;i++){
       const a=Q(i,1),b=Q(i+1,1);
       lip(m,a,b,.263,j?cyan:gold,j?lineLight:metal);
       seam(lift(a,-.112),lift(b,-.112),.116,j?chalk:gold,metal)
     }
   }
   for(let i=0;i<N;i+=3){
     lip(far,grid[i][0],grid[i+3][0],.74,ice,pearl);
     const l=i=>lift(grid[i][22],-1.081-2.94*sin(PI*i/N)**2);
     far.face(grid[i][22],grid[i+3][22],l(i+3),l(i),mist,pearl);
     lip(far,l(i),l(i+3),.194,cyan,lineLight)
   }
   for(let i=0;i<N;i+=3)for(let j=0;j<8;j++){
     const u=[0,3,6,8,11,14,17,20,22],x=u[j],z=u[j+1];
     const clear=x>=8&&z<=14&&i>=9&&i<63;
     far.face(grid[i][x],grid[i][z],grid[i+3][z],grid[i+3][x],clear?0x72adc4:chalk,pearl)
   }
   const crest=grid.flat().reduce((a,b)=>a[1]>b[1]?a:b);
   meta.roof.push({side:s,crest,nose:grid[0][11],tail:grid[N][11]});
   return grid
 }
 const snowShell=0xf6f8f4,grids=[canopy(1),canopy(-1)];
 // The garden is a separate horizontal structural layer. Its long
 // walk-on glass oculus lights both tanks and the central nave.
 const B=144;
 function rim(a,r=1,y=H){
   const x=sin(a),z=cos(a);
   const q=Math.pow(abs(x)**4.4+abs(z)**4.4,-1/4.4);
   const d=.991+.016*cos(4*a+.36)+.017*sin(3*a-.31);
   return [45.25*x*q*d*r,y,34.64*z*q*d*r]
 }
 const outer=ring(B,a=>rim(a)),inside=ring(B,a=>rim(a,.913)),railLine=ring(B,a=>rim(a,.985));
 const eye=ring(B,t=>[30.836*sin(t),H,8.581*cos(t)]);
 const deck=ctx.skin(deckDepth);
 function plate(){
   each(outer,(a,b,i)=>{
     const j=(i+1)%B,u=eye[i],v=eye[j];
     deck(u,a,b,v);
     // A continuous timber walk follows the overhang. Its seams split
     // the actual slab instead of drawing a thin second floor on top.
     const plank=(p,q,k)=>{
       const bend=.024*cos(TAU*k*4/B+.319)+.019*sin(TAU*k*3/B-.882);
       return [p,P(p,q,.067),P(p,q,.072),P(p,q,.424),P(p,q,.759+bend),P(p,q,.77+bend),
          P(p,q,.785+bend),P(p,q,.79+bend),P(p,q,.937),P(p,q,.944),q]
     };
     const A=plank(u,a,i),D=plank(v,b,j);
     const timber=i%6===1?0xd2ae88:0xc9a681;
     const bands=[[teak,ipe],[gold,metal],[0xc4d0cd,stone],[0xcdd5d1,stone],[0x367482,stone],
        [0x528c94,stone],[gold,metal],[timber,ipe],[gold,metal],[0x436e78,stone]];
     for(let k=0;k<bands.length;k++)m.face(A[k],A[k+1],D[k+1],D[k],...bands[k]);
     // Warm guide lights on the water side, uninterrupted at the bends.
     const foot=lift(railLine[i],.132),foot1=lift(railLine[j],.132);
     lip(m,foot,foot1,.087,bronze,metal);
     if(i%6!==3)lip(m,lift(foot,.052),lift(foot1,.052),.034,amber,lineLight);
     m.face(lift(v,-deckDepth),lift(b,-deckDepth),lift(a,-deckDepth),lift(u,-deckDepth),0x8caaae,pearl);
     lip(m,a,b,deckDepth,chalk,pearl);lip(m,u,v,deckDepth,bronze,metal);
     const ca=P(u,a,.067),cb=P(v,b,.067);
     rod(lift(ca,.019),lift(cb,.019),.022,gold,metal);
     const ra=railLine[i],rb=railLine[j];
     upright(m,ra,rb,H+.084,H+1.168,0x96c9d3,glazing);
     strip(m,lift(ra,1.19),lift(rb,1.19),.066,.087,gold,metal);
     strip(f,lift(ra,.065),lift(rb,.065),.084,.096,bronze,metal);
     fin(ra[0],H+.626,ra[2],.054,1.157,.054,bronze,metal);
     edge(ra,rb,.104,H,H+1.234);
     if(i%3===0){
       const end=outer[(i+3)%B],next=eye[(i+3)%B];
       far.face(u,a,end,next,0xb2c8c7,plain);
       lip(far,a,end,.68,chalk,pearl)
     }
   });
   // Panelise the oculus along meridians; no fan of long triangles at the centre.
   for(let i=0;i<B/2;i++){
     const a=eye[(B/4+i)%B],b=eye[(B/4+i+1)%B],c=eye[(B/4-i-1+B)%B],d=eye[(B/4-i+B)%B];
     if(i===0){deck(a,b,c);m.face(a,b,c,a,0x81b9c6,glazing)}
     else if(i===B/2-1){deck(a,b,d);m.face(a,b,d,a,0x81b9c6,glazing)}
     else {deck(a,b,c,d);m.face(a,b,c,d,0x81b9c6,glazing)}
     if(i%2===0&&i){
       const middle=P(a,d,.5),w=hypot(a[0]-d[0],a[2]-d[2]);
       m.panel(middle[0],H-.146,0,.101,.28,w,ice,pearl);
       etched(middle[0],H+.016,0,.038,w,gold,metal);
       etched(middle[0],H-.316,0,.056,w,cyan,lineLight)
     }
   }
   for(let j=0;j<48;j++){
     const c=[0,H,0],a=eye[j*3],b=eye[(j*3+3)%B];
     far.face(c,a,b,c,0x66a2af,pearl)
   }
   // A gilded spine and the two reflected vaults read as the keel of
   // a vessel from the ground-level crossing, above the 14.2 m reserve.
   for(let s of S){
     for(let j=0;j<36;j++){
       const p=n=>[28.722*sin((n-18)*PI/36),H-.483,4.06*s*cos((n-18)*PI/36)];
       const a=p(j),b=p(j+1);
       lip(m,a,b,.178,gold,metal);lip(m,lift(a,-.18),lift(b,-.18),.064,cyan,lineLight);
       rod(a,b,.058,chalk,pearl,7);
       edge(a,b,.131,H-.739,H-.421)
     }
   }
 }
 plate();
 // Smooth facade with a stone plinth and bands of offset ceramic fins.
 // Four true portals have clear width 11.6 m and spring at 6.47 m.
 function frameWall(a,b,t0,t1){
   const c=P(a,b,.5),w=hypot(b[0]-a[0],b[2]-a[2]);
   const gate=min(abs(c[0]),abs(c[2]))<5.7999;
   const high=t=>10.093+1.493*sin(4*t+.49)+1.294*cos(3*t-.712);
   const A=at(a,high(t0)),D=at(b,high(t1));
   const plinth=gate?6.47:.654;
   if(!gate){
     upright(m,a,b,0,.657,0x7b8f90,stone);
     strip(f,at(a,.665),at(b,.665),.103,.176,gold,metal)
   }else{
     strip(m,at(a,6.661),at(b,6.661),.366,.337,ink,metal);
     strip(f,at(a,6.489),at(b,6.489),.061,.352,amber,lineLight)
   }
   m.face(at(a,plinth),at(b,plinth),D,A,0x8fbfce,glazing);
   m.face(lift(A,1.017),lift(D,1.017),at(b,G),at(a,G),0x7bb1c2,glazing);
   const radius=1.009;
   const nose=p=>[p[0]*radius,p[1],p[2]*radius];
   const q=nose(A),r=nose(D);
   m.face(A,q,r,D,0x789caa,pearl);
   m.face(lift(q,1.026),lift(r,1.026),lift(D,1.026),lift(A,1.026),ice,pearl);
   lip(m,lift(q,1.038),lift(r,1.038),1.049,chalk,pearl);
   lip(m,lift(P(q,nose(q),.056),.242),lift(P(r,nose(r),.056),.242),.092,cyan,lineLight);
   rod(lift(q,.922),lift(r,.922),.059,gold,metal,7);
   const n=max(1,ceil(w/1.723));
   for(let j=0;j<n;j++){
     const p=P(a,b,j/n),t=L(t0,t1,j/n);
     const jamb=min(abs(p[0]),abs(p[2]))>5.799;
     const y=jamb?0:plinth;
     const q0=[p[0]-.067,0,p[2]],q1=[p[0]+.067,0,p[2]],q2=[p[0],0,p[2]-.068],q3=[p[0],0,p[2]+.068];
     upright(m,q0,q1,y,G,jamb?bronze:mist,metal);upright(m,q2,q3,y,G,jamb?bronze:mist,metal);
     if(!gate){
       const q=[p[0]*1.006,0,p[2]*1.006];
       fin(q[0],2.917,q[2],.069,4.619,.108,gold,metal);
       const inDrum=abs(sin(t*2))>.56;
       if(inDrum){
         // A screen of angled feather blades against the high-angle sun.
         const theta=atan2(a[2]-b[2],b[0]-a[0]);
         for(let h=0;h<3;h++){
          const z=P(a,b,(j+h/3)/n);
          const height=high(t)-.823;
          const u=z[0]*1.008,v=z[2]*1.008;
          fin(u,.713+height/2,v,.064,height,.313,teak,oak,theta+.484*sin(t*7))
         }
       }
     }
   }
   if(!gate){
     for(let h of [3.174,5.627])strip(f,at(a,h),at(b,h),.056,.112,bronze,metal)
   }
   strip(m,at(a,G-.258),at(b,G-.258),.526,.302,ink,metal);
   strip(f,at(a,G-.539),at(b,G-.539),.047,.306,amber,lineLight);
   edge(a,b,gate?.349:.271,gate?6.464:0,G);
   edge(q,r,.34,min(A[1],D[1]),max(A[1],D[1])+1.07)
 }
 each(inside,(a,b,i)=>{
    const cuts=[0,1];
    for(let axis of [0,2])for(let k of [-5.8,5.8]){
      const v=(k-a[axis])/(b[axis]-a[axis]);
      if(v>1e-5&&v<.99999)cuts.push(v)
    }
    cuts.sort((a,b)=>a-b);
    for(let j=1;j<cuts.length;j++){
      let u=cuts[j-1],v=cuts[j];
      const A=P(a,b,u),B=P(a,b,v);
      frameWall(A,B,TAU*(i+u)/inside.length,TAU*(i+v)/inside.length);
      const c=P(A,B,.5),h=min(abs(c[0]),abs(c[2]))<5.799?6.47:0;
      upright(far,A,B,h,G,0x6393a1,pearl)
    }
 });
 // Curved perimeter return. Each sloped facade arch springs from
 // the same section at both ends including the narrow east/west sides.
 function reveal(side,axis){
   const vertical=axis==='z',atEdge=vertical?34.69:45.51;
   const local=(u,h,d)=>vertical?[u,h,side*d]:[side*d,h,u];
   const arc=t=>local(6.421*cos(t),4.632+4.934*sin(t),atEdge+.117+.758*sin(t));
   const base=vertical?31.009:40.383;
   for(let sign of S){
     const x=6.42*sign;
     const b=local(x,0,atEdge+.117);
     m.pole(b,at(b,4.717),.338,chalk,pearl,14);
     wall(b[0],b[2],.696,.696,0,4.787);
     m.disc(b[0],.446,b[2],.491,.893,ink,metal,20);
     wall(b[0],b[2],.989,.989,0,.897);
     ferrule(b[0],.909,b[2],.465,.026,gold,metal,24);
     const A=local(x,1.621,base),B=local(x,4.586,atEdge+.064);
     m.pole(A,B,.168,bronze,metal,10);beam(A,B,.168)
   }
   for(let j=0;j<32;j++){
     const a=arc(PI*j/32),b=arc(PI*(j+1)/32);
     const A=local((a[vertical?0:2])*.951,6.411,base),B=local((b[vertical?0:2])*.951,6.411,base);
     const lo=lift(a,-.374),hi=lift(b,-.374);
     m.face(a,b,B,A,snowShell,pearl);
     m.face(lo,hi,lift(B,-.374),lift(A,-.374),teak,oak);
     lip(m,a,b,.374,chalk,pearl);
     rod(lo,hi,.047,amber,lineLight,6);rod(a,b,.076,gold,metal,7);
     if(j%2===0)rod(lo,lift(A,-.387),.056,bronze,metal,6)
   }
   // Curved portals are ruled surfaces. The underside is sampled from
   // the same 32 strips used for the canopy, not a horizontal box.
   const skin=ctx.skin(.374);
   for(let j=0;j<32;j++){
     const a=arc(PI*j/32),b=arc(PI*(j+1)/32);
     const A=local(a[vertical?0:2]*.951,6.411,base),B=local(b[vertical?0:2]*.951,6.411,base);
     skin(a,b,B,A)
   }
   const angle=vertical?side>0?0:PI:side*PI/2;
   const o=local(0,7.228,atEdge+.465);
   const caption=vertical?'澜 心 海 洋 馆':side>0?'深 蓝 洄 游':'珊 瑚 浅 湾';
   const w=vertical?5.86:4.669;
   m.panel(...o,w,1.581,.154,ink,metal,0,[0,angle,0]);
   for(let v of S){
     m.panel(...local(0,7.228+.767*v,atEdge+.478),w+.043,.071,.182,gold,metal,0,[0,angle,0]);
     m.panel(...local(.5*w*v,7.228,atEdge+.478),.061,1.507,.182,gold,metal,0,[0,angle,0])
   }
   wall(o[0],o[2],w+.063,.191,6.423,8.033,angle);
   R8.plaque(group,...local(0,7.228,atEdge+.579),caption,
     vertical?'L A N X I N    /    A Q U A R I U M':side>0?'E A S T   /   O C E A N':'W E S T   /   R E E F',
     w-.094,angle,{bg:'#123748',ink:'#fff4df',rim:'#d3b583'});
   for(let j of S){
     const p=local(1.636*j,7.947,atEdge+.465);
     const t=local(j*1.636,9.162,atEdge+.748);
     rod(p,t,.037,bronze,metal,7);beam(p,t,.033)
   }
   meta.openings.push({axis,side,w:11.6,under:6.03})
 }
 for(let s of S){reveal(s,'x');reveal(s,'z')}
 // Split V columns: ruled, tapered fusiform struts, with a longitudinal
 // bronze reveal. The capsule series hugs each branch, leaving the gaps open.
 function bone(a,b,lo,hi,belly,drift,segments=9){
   const centre=(t)=>{
     const p=P(a,b,t),s=sin(t*PI);
     return [p[0]+s*drift[0],p[1],p[2]+s*drift[1]]
   };
   const width=t=>L(lo,hi,t)+sin(t*PI)*belly;
   const y=atan2(b[2]-a[2],b[0]-a[0]);
   const arc=(i,j)=>{
     const t=i/segments,angle=j*TAU/10,p=centre(t),r=width(t);
     return [p[0]+r*cos(angle)*cos(y)-r*.71*sin(angle)*sin(y),p[1],
       p[2]+r*cos(angle)*sin(y)+r*.71*sin(angle)*cos(y)]
   };
   surface(m,segments,10,arc,chalk,pearl);
   for(let i=0;i<segments;i++){
     const u=i/segments,v=(i+1)/segments,p=centre(u),q=centre(v);
     edge(p,q,2*max(width(u),width(v)),p[1],q[1]);
     for(let j of [2,7]){
       const a1=arc(i,j),b1=arc(i+1,j);
       rod(a1,b1,.052,gold,metal,7)
     }
   }
   far.pole(a,b,(lo+hi)*.5,ice,pearl,5)
 }
 function frame(){
   for(let s of S){
     const grid=grids[s>0?0:1];
     for(let [i,x,z] of [[10,-31.8,14.672],[26,-13.113,16.278],[46,13.113,16.278],[62,31.8,14.672]]){
       const root=[s*x,H,s*z];
       const ends=[grid[i][6],grid[i][16]].map(p=>lift(p,-depth+.048));
       const branch=[root[0]+s*.68,H+.456*(min(ends[0][1],ends[1][1])-H),root[2]+s*.316];
       m.disc(root[0],H+.097,root[2],.777,.194,bronze,metal,16);
       wall(root[0],root[2],1.379,1.379,H,H+.21);
       ferrule(root[0],H+.201,root[2],.684,.038,amber,lineLight,29);
       bone(root,branch,.646,.383,-.088,[s*.217,-s*.408],6);
       for(let t of S){
         const tip=ends[t>0?1:0];
         bone(lift(branch,-.065),tip,.374,.226,-.038,[s*.338,-s*t*.695],7)
       }
     }
     for(let side of S){
       const base=[31.423*side,0,18.743*s];
       const joint=[31.201*side,10.741,18.214*s];
       bone(base,joint,.803,.488,-.249,[side*.491,-s*.117],6);
       for(let t of S)bone(lift(joint,-.061),[side*(31.16+t*3.211),G+.017,s*(18.156+t*2.131)],
          .456,.283,-.021,[-side*.275,-s*.131],4);
       ferrule(base[0],.342,base[2],.706,.037,gold,metal,32);
       ferrule(base[0],.417,base[2],.682,.022,amber,lineLight,32)
     }
   }
 }
 frame();
 // Elevators face the tunnel exits. The vestibule axis, exterior landing
 // and actual Lift10 portal use the same origin, depth and clear width.
 const X=36.9,wait=5.8,sill=7.611,shaft=4.14;
 function elevator(s){
   const x=s*X,z=s*(sill+shaft*.5),rotation=s>0?PI:0;
   const name=(s>0?'东':'西')+'翼直梯';
   const locations=[0,H].map(y=>({x,y,z:s*wait,yaw:rotation===PI?0:PI}));
   const stops=locations.map(a=>({...ctx.at(a.x,a.y,a.z),yaw:a.yaw,pitch:-.047}));
   const ride=from=>Lift10.ride({id:id+(s>0?'E':'W'),title:name,stops,from,to:3-from,depth:sill-wait,half:1.114,slack:1.104,clearance:8.45});
   meta.lift.push({name,side:s,locations});
   // Shallow bronze returns cover the end of the structural core.
   solid(m,x,z,4.364,shaft,0,H+3.641,0x265066,metal);
   for(let d of S){
    const u=x+d*2.194;
    m.panel(u,H/2,z,.052,H-.209,3.88,teak,oak);
    for(let j=0;j<13;j++)fin(u+d*.049,H*.493,z+(j-6)*.303,.077,H-.442,.059,gold,metal);
    for(let y of [0,H]){
      f.panel(u+d*.051,y+1.806,z,.105,3.523,3.732,teak,ipe);
      f.panel(u+d*.109,y+2.991,z,.026,.042,3.689,amber,lineLight)
    }
   }
   for(let [idx,y] of [0,H].entries()){
     const atDoor=(u,h,d)=>[x+u,y+h,s*(sill-d)];
     for(let side of S){
       m.panel(...atDoor(side*.557,1.292,.049),1.097,2.561,.089,0x87a5b1,metal);
       m.panel(...atDoor(side*1.18,1.391,.109),.117,2.781,.142,gold,metal);
       f.panel(...atDoor(side*1.318,1.34,.113),.049,2.668,.05,amber,lineLight);
       f.panel(...atDoor(side*.068,1.29,.098),.052,2.528,.023,bronze,metal);
       // Pressed brass call plate, with a folded bronze reveal.
       const button=(j,d)=>{
         const a=TAU*j/20,u=cos(a),v=sin(a);
         return atDoor(side*1.63+.146*Math.sign(u)*abs(u)**.4,1.295+.237*Math.sign(v)*abs(v)**.4,d)
       };
       const centre=atDoor(side*1.63,1.295,.138);
       for(let j=0;j<20;j++){
          const b=button(j,.138),c=button(j+1,.138);
          f.face(b,c,button(j+1,.017),button(j,.017),bronze,metal);
          f.face(centre,b,c,centre,ink,metal)
       }
       for(let k of [-1,1])f.pole(atDoor(side*1.63,1.295+.107*k,.139),atDoor(side*1.63,1.295+.107*k,.157),.052,k===1-2*idx?gold:ice,k===1-2*idx?lineLight:metal,14);
       for(let j=0;j<5;j++)f.panel(...atDoor(side*(1.828+.073*j),1.731,.059),.029,3.408,.107,bronze,metal)
     }
     f.panel(...atDoor(0,2.737,.077),2.357,.138,.139,brassTone,metal);
     f.panel(...atDoor(0,2.966,.137),1.557,.355,.094,ink,metal);
     for(let [u,h,w,d] of [[0,0,.149,.023],[0,.108,.149,.023],[0,-.108,.149,.023],[-.065,-.052,.022,.091],[.065,.053,.022,.091]]){
       if(idx===1)f.panel(...atDoor(u,2.969+h,.193),w,d,.018,amber,lineLight)
     }
     if(!idx)f.panel(...atDoor(0,2.967,.193),.028,.242,.018,amber,lineLight);
     for(let dir of S)f.panel(...atDoor(.274+dir*.043,2.967,.193),.019,.113,.018,cyan,lineLight,0,[0,0,dir*(idx?-.698:.698)]);
     wall(x,s*(sill-.068),4.348,.198,y,y+3.411);
     action('lift'+(s>0?'E':'W')+(idx+1),x,y,s*wait,2.268,
       name+(idx?' · 返回海底展厅':' · 前往鲸翼花园'),()=>ride(idx+1))
   }
   // The lift overruns are part of the roof garden even at river distance.
   // Return the rainscreen around the rear and terminate it in a small
   // shell with its own raised edge, modelled underside and walkable top.
   const capSkin=ctx.skin(.177),signedPower=v=>Math.sign(v)*abs(v)**.562;
   const lid=(i,j)=>{
      const a=TAU*i/36,u=j/5,b=signedPower(cos(a)),v=signedPower(sin(a));
      return [x+u*(2.877+.251*v)*b,
         H+3.963+.463*(1-u*u)+u*(.061*b-.076*v+.057*b*v),
         z+s*u*v*(2.839+.232*b)]
   };
   // Shared apex and wrap seam avoid a pinwheel of split normals. Use the
   // very same triangles for the character's footing and overhead clearance.
   const vertices=[lid(0,0)],indices=[];
   const triangle=(a,b,c)=>{
      if(s>0)indices.push(a,c,b);else indices.push(a,b,c);
      capSkin(vertices[a],vertices[b],vertices[c])
   };
   for(let j=1;j<=5;j++){
      const start=vertices.length;
      for(let i=0;i<36;i++)vertices.push(lid(i,j));
      for(let i=0;i<36;i++){
         const a=start+i,b=start+(i+1)%36;
         if(j===1)triangle(0,a,b);
         else{triangle(a-36,a,b);triangle(a-36,b,b-36)}
      }
   }
   const cap=new T.BufferGeometry();
   cap.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
   cap.setIndex(indices);cap.computeVertexNormals();
   m.primitive(cap,0,0,0,1,1,1,snowShell,pearl);
   cap.dispose();
   for(let j=0;j<36;j++){
      const a=lid(j,5),b=lid(j+1,5);
      lip(m,a,b,.198,ice,pearl);
      lip(m,lift(a,-.126),lift(b,-.126),.061,cyan,lineLight);
      m.face(lift(a,-.193),lift(b,-.193),lift(lid(j+1,1),-.649),lift(lid(j,1),-.649),teak,oak);
      if(j%3===0)rod(lift(lid(j,1),.024),lift(lid(j,5),.024),.023,gold,metal)
   }
   for(let d of S){
      const u=x+d*2.219;
      // The longer timber fins frame a low-blue glass inset. Bronze pins
      // align with the deck railing, leaving the lift doors unobstructed.
      m.panel(u,H+1.879,z,.105,3.612,4.202,0x7bbed1,pearl);
      for(let j=0;j<10;j++){
         const back=z+s*(j-4.5)*.419;
         const bottom=.163+.83*(.5+.5*sin(j*.53+d*.907));
         m.panel(u+d*.086,H+(3.619+bottom)*.5,back,.147,3.619-bottom,.072,j%2?0xcea475:ice,j%2?ipe:pearl);
         m.panel(u+d*.168,H+bottom+.147,back,.027,.247,.069,amber,lineLight)
      }
      wall(u,z,.451,4.201,H+.079,H+3.65)
   }
   const back=z+s*2.098;
   m.panel(x,H+1.842,back,4.363,3.652,.102,0x417f91,pearl);
   for(let j=-8;j<=8;j++){
      const h=.331+.195*cos(j*.407);
      m.panel(x+.25*j,H+1.859,back+s*.114,.054,3.493,.147,h>.4?snowShell:gold,h>.4?pearl:metal);
      m.panel(x+.25*j,H+1.83,back+s*.195,.063,h,.047,cyan,lineLight)
   }
   for(let j=0;j<2;j++)m.panel(x,H+(j?3.578:.138),z,4.814,.118,4.562,gold,metal);
   wall(x,back,4.393,.486,H+.077,H+3.67);
   solid(m,x,z,4.69,4.647,H+3.641,.107,snowShell,pearl);
   m.panel(x,H+3.63,z-s*2.216,4.39,.054,.107,amber,lineLight);
   m.panel(x,7.536,sill*s-.064*s,3.88,.081,.16,cyan,lineLight);
   m.panel(x,H+3.318,z-s*2.147,4.486,.217,.079,ice,pearl);
   m.panel(x,H+3.19,z-s*2.21,4.041,.042,.046,cyan,lineLight)
 }
 const brassTone=0xbda37e;
 elevator(1);elevator(-1);
 // A mobile over each welcome court. Its glass membrane is folded
 // between champagne spars, clear of the retail lease and the tanks.
 function ray(s){
   const grid=[],n=28,q=8;
   function point(t,u){
     const b=sin(PI*(u+1)/2),r=abs(t),xz=(.93-r*.745);
     return [s*10.91*t,11.714+1.321*cos(t*PI*1.791)+.79*t+u*.494+.864*b*(1-r*r),
        s*(21.143+3.672*u*xz+1.168*r-.727*sin(PI*t))]
   }
   for(let i=0;i<=n;i++){
     const row=[];grid.push(row);
     for(let j=0;j<=q;j++)row.push(point(i/14-1,j/4-1))
   }
   const glassSkin=ctx.skin(.093);
   // The complete ribbon is visible through the tall window wall.
   surface(m,n,q,(i,j)=>grid[i][j],0xa4d5db,glazing,glassSkin);
   for(let i=0;i<n;i++){
     for(let j of [0,4,8]){
       const a=grid[i][j],b=grid[i+1][j];
       lip(m,a,b,.123,j===4?gold:ice,pearl);
       rod(lift(a,-.146),lift(b,-.146),.051,j===4?amber:cyan,lineLight)
     }
     for(let j=0;j<q;j++){
       const a=grid[i][j],b=grid[i][j+1];
       rod(lift(a,-.054),lift(b,-.054),i%4?.024:.071,gold,metal);
       if(i%3===1){
         const p=P(a,grid[i+1][j],.281),r=P(b,grid[i+1][j+1],.281);
         f.face(lift(a,-.1),lift(b,-.1),lift(r,-.1),lift(p,-.1),i%2?gold:teak,metal)
       }
     }
   }
   for(let i of [1,7,14,21,27]){
     const p=grid[i][4];
     rod(p,at(p,G),.013,bronze,metal);wall(p[0],p[2],.027,.027,p[1],G)
   }
   for(let j=0;j<27;j++){
     const a=(j+1)*TAU/27,u=12.32*sin(a),v=s*(21.661+4.283*cos(a));
     const y=11.048+.8*cos(3*a);
     rod([u,y,v],[u,G,v],.011,bronze,metal);
     const base=i=>[u+.055*cos(i*PI/4),y,v+.055*sin(i*PI/4)];
     for(let i=0;i<8;i++)lip(f,base(i),base(i+1),.357,j%3?amber:cyan,lineLight);
     for(let i=0;i<3;i++)f.face(...[i,i+1,6-i,7-i].map(k=>lift(base(k),-.357)),amber,lineLight);
     const edge=i=>[u+.064*cos(i*PI/4),y+.073,v+.064*sin(i*PI/4)];
     for(let i=0;i<8;i++)lip(f,edge(i),edge(i+1),.071,gold,metal);
     wall(u,v,.118,.118,y-.358,G)
   }
 }
 for(let s of S)ray(s);
 // Fine details at the deck edge. Inlay and staggered expansion joints
 // are above the finish but have no walkable step of their own.
 each(outer,(p,q,i)=>{
   const j=(i+1)%B;
   const A=eye[i],D=eye[j];
   for(let u of [.12,.913,.937]){
    const a=lift(P(A,p,u),.019),b=lift(P(D,q,u),.019);
    strip(f,a,b,.012,u===.12?.063:.099,u===.937?bronze:gold,u===.913?lineLight:metal)
   }
   if(i%2===0){
     for(let v of [.32,.531,.748]){
       const a=lift(P(A,p,v),.009),b=lift(P(eye[(i+2)%B],outer[(i+2)%B],v),.009);
       strip(f,a,b,.009,.025,0x837b71,stone)
     }
     strip(f,lift(P(A,p,.127),.013),lift(P(A,p,.904),.013),.012,.019,0x938778,stone)
   }
 });
 // Planter rims and the matching concave benches follow elliptical arcs.
 // Visitors can pass between the seating pockets and the outer handrail.
 function foliage(x,y,z,r,seed){
   const colours=[0x315d4a,0x578750,0x76a869,0x497468,0x4c7654];
   const blades=11+Math.floor(3*hash(seed,49));
   for(let i=0;i<blades;i++){
     const a=i*2.399+seed,len=r*(.696+.52*hash(i,seed)),h=r*(1.337+.956*hash(i+41,seed));
     const u=sin(a),v=cos(a);
     const pt=(t,k)=>{
       let w=(.017+sin(t*PI))*.144*r*k,b=len*t**1.16;
       return [x+u*b+w*v,y+h*t*(1.886-t*(.98+.499*len/r))-.33*abs(w),z+v*b-w*u]
     };
     for(let j=0;j<3;j++)for(let k of S){
       const a=pt(j/3,k),b=pt(j/3,0),c=pt((j+1)/3,0),d=pt((j+1)/3,k);
       f.face(a,b,c,d,colours[(i+(k+1)*2)%5],plain)
     }
   }
   // Small racemes of ginger flowers, folded along the midrib.
   for(let j=0;j<2;j++){
    const u=x+r*.32*(j?1:-1),v=z+r*.24*(j?1:-1),Y=y+r*(.937+.441*hash(seed,j));
    rod([x,y,z],[u,Y,v],.015,0x547c48,plain);
    for(let i=0;i<6;i++){
      const a=i*2.399;
      const point=t=>[u+.11*cos(a+t),Y+i*.053+.038,v+.11*sin(a+t)];
      f.face([u,Y+i*.053-.04,v],point(-.47),[u+.167*cos(a),Y+i*.053+.13,v+.167*sin(a)],point(.47),
        j?0xe3ad7b:0xf3e0b9,wool)
    }
   }
 }
 // Reuse the riverbank leaf atlas for a single middle-distance batch.
 // Fronds are rooted in the beds and fold out in three dimensions. Dense
 // ginger stems and the flowers above remain visible from the seat.
 const arbour=QuayPlant10.batch(),leafTint=new T.Color();
 function spray(pt,yaw,h,spread,width,tile,colour,drape=0){
    const ux=sin(yaw),uz=cos(yaw),nx=uz,nz=-ux;
    const colour3=leafTint.set(colour);
    const base=new V(ux*.19,.87,uz*.19).normalize(),top=new V(ux*.774,.534,uz*.774).normalize();
    const tip=(t,k)=>{
       const r=t*spread,shade=.64+.572*t,side=width*k;
       return arbour.vertex(new V(pt[0]+r*ux+nx*side,
         pt[1]+t*h+drape*(4*t*(1-t))-.177*abs(side)*t,
         pt[2]+r*uz+nz*side),t<.637?base:top,colour3,shade,tile,.5+.5*k,t)
    };
    let a=tip(0,-1),b=tip(0,1);
    for(let t of [.47,1]){
       const c=tip(t,1),d=tip(t,-1);
       arbour.face(a,b,c,d);a=d;b=c
    }
 }
 function fanCrown(x,z,y,size,seed){
    const a=seed*.612,side=sin(a)*size*.09,lean=cos(a)*size*.108;
    const base=[x,y,z],joint=[x+side*.945,y+size*.824,z+lean*.927];
    const tip=[x+side*.904,y+size*1.473,z+lean];
    m.pole(base,joint,.096*size,0x897058,oak,7);
    m.pole(joint,tip,.081*size,0x947556,oak,7);
    for(let j=0;j<11;j++){
       const t=(j+.5)/11,az=a+j*2.399;
       const r=size*(.289+1.126*sqrt(1-t))*(.739+.276*hash(seed,j));
       const h=size*(t*1.466-.749+.17*hash(47,j));
       spray(tip,az,h,r,size*(.184+.171*hash(seed+j,77)),12+j%2,
          j%3?0xc2d6ac:0xf8e6ad,.38*size)
    }
    wall(x+.46*side,z+.48*lean,.221*size,.216*size,y,y+size*1.51)
 }
 function bed(x,z,s,wide,height,seed,bench){
   const steps=20;
   function outline(i,t,dy){
     const a=TAU*i/steps;
     return [x+wide*cos(a)*t,height+dy,z+s*(1.266*sin(a)*t+.399*cos(a*2))]
   }
   for(let i=0;i<steps;i++){
     const a=outline(i,1,.655),b=outline(i+1,1,.655),c=outline(i,.923,.661),d=outline(i+1,.923,.661);
     lip(m,a,b,.643,0xd5c7b4,stone);
     m.face(a,b,d,c,gold,metal);
     lip(m,lift(a,.018),lift(b,.018),.055,amber,lineLight);
     m.face(c,d,[x,height+.584,z],[x,height+.584,z],0x303e33,plain);
     if(i%2===0)edge(a,outline(i+2,1,.65),.218,height,height+.746)
   }
   wall(x,z,wide*1.68,1.94,height,height+.731);
   for(let j=-3;j<=3;j++){
     const u=x+j*wide*.25,v=z+s*(.573*(j/3)**2-.231);
     const h=.712+.283*hash(seed,j);
     foliage(u,height+.614,v,h,seed+j);
     const base=[u,height+.617,v],phase=j*2.389+seed;
     for(let k=0;k<6;k++){
        const salt=hash(seed+21*k,j-33),bloom=(j+seed)%3===0&&k%3===0;
        const crown=k%2===0?.677:1.165,ht=h*(crown+.577*salt);
        spray(base,phase+k*2.392,ht,.524+.246*salt,.578+.226*salt,
           bloom?4+seed%4:(k+j+seed)%4,bloom?0xffefe1:k%2?0xcbdeb9:0xc5dddf,.121)
     }
     if(bench&&j===(seed%2?2:-2)||!bench&&j===0)
        fanCrown(u,v,height+.636,bench?1.679:1.314+.226*hash(seed,-7),seed)
   }
   if(!bench)return;
   const P=(u,d)=>[x+u,height,z+s*(1.541+d+.624*u*u/(wide*wide))];
   for(let j=0;j<12;j++){
    const u=(j-6)*wide*.109,v=(j-5)*wide*.109;
    const a=P(u,.05),b=P(v,.05),c=P(v,.766),d=P(u,.766);
    m.face(lift(a,.447),lift(b,.447),lift(c,.447),lift(d,.447),teak,ipe);
    f.face(lift(a,.346),lift(d,.346),lift(c,.346),lift(b,.346),bronze,metal);
    for(let [p,q] of [[a,b],[d,c]]){
      lip(f,lift(p,.449),lift(q,.449),.104,teak,ipe);
      rod(lift(p,.352),lift(q,.352),.019,amber,lineLight)
    }
    m.face(lift(a,.541),lift(b,.541),lift(b,.951),lift(a,.951),0x488284,wool);
    if(j%3===0)f.panel(a[0],height+.44,a[2],.058,.902,.074,bronze,metal);
    if(j%4===0)f.panel(d[0],height+.182,d[2]-s*.301,.123,.367,.541,bronze,metal)
   }
   wall(x,z+s*1.975,1.369*wide,.979,height,height+.974)
 }
 for(let s of S){
   for(let t of S){
    bed(14.248*t,21.082*s,s,4.427,H,91+s+t*5,true);
    bed(26.642*t,18.757*s,s,3.643,H,171+s+t*5,false)
   }
 }
 arbour.finish(m.parent,'鲸翼花园 · 棕榈与海姜',QuayPlant10.foliage);
 // Approach maps and the two accessible portals. The map base is clear
 // of the host concession line. Raised inlay shows both shells in miniature.
 const view=(id,eye,target,fov)=>meta.views.push({id,eye,target,fov});
 view('reefDelta',[64,47,98],[0,17,0],48);
 view('reefBankSouth',[-19,10.8,125],[0,20,2],41);
 view('reefBankNorth',[46,12,-133],[0,18,0],42);
 view('reefCourtyard',[-65,37,-61],[2,19,-4],59);
 view('reefCrown',[34,102,45],[1,18,0],58);
 view('reefOculus',[-4,82,-6],[0,17,0],72);
 view('reefSunrise',[-94,22,19],[0,18,0],53);
 view('reefDoor',[0,1.68,38.76],[0,4.98,21],74);
 view('reefRay',[0,1.636,28.571],[-1.67,9.45,18.44],74);
 view('reefGarden',[0,H+1.66,13.82],[17,H+9.44,19.15],73);
 view('reefRibbon',[-21,H+1.64,-20.867],[-4,29,-15.35],77);
 view('reefSkywell',[1.131,H+1.621,-8.192],[2.133,11.22,3.78],71);
 view('reefLiftGallery',[36.9,1.65,-.092],[36.9,1.69,7.811],57);
 view('reefGardenNorth',[1.447,H+1.591,-29.69],[0,11.76,-89],71);
 view('reefSpine',[0,2.112,5.994],[0,14.621,-2.272],79);
 function watch(site,items){
   const s={kind:'reefHorizon10',title:site,index:0,zoom:0};
   function placeView(n){s.index=(s.index+n+items.length)%items.length;s.pan=0;s.tilt=0}
   s.buttons=[['KeyE','换一景',()=>placeView(1),'main'],['KeyC',()=>['拉近','特写','广角'][s.zoom],()=>{s.zoom=(s.zoom+1)%3}],
     ['KeyF','拍照',()=>Trips.snapshot(title+' · '+items[s.index][0])],['KeyQ','离开',()=>Trips.leave()]];
   s.tick=()=>Trips.status(items[s.index][0]+'　'+(s.index+1)+' / '+items.length,'拖动环顾，按 C 切换倍率。');
   s.lens=()=>{
     const [,eye,target,angle]=items[s.index];
     const p=ctx.at(...eye),q=ctx.at(...target);
     const a=atan2(q.x-p.x,p.z-q.z)+s.pan;
     const h=atan2(q.y-p.y,hypot(p.x-q.x,p.z-q.z))+s.tilt;
     Trips.camera(p.x,p.y,p.z,a,clip(h,-1.371,1.371),angle*[1,.578,.316][s.zoom])
   };
   Trips.begin(s)
 }
 const palettes=['浮冰与琥珀','霞粉与蓝紫','灯火归舟'];
 function playLights(){
   const s={kind:'reefLight10',title:'鲸翼 · 两岸光潮',page:0,pause:false,mode:0,elapsed:0};
   const clips=[
    ['南岸起潮',[17,18,106],[-39,30,104],[0,18,1],42],
    ['滑过双翼',[-65,52,66],[34,88,61],[1,18,-3],53],
    ['北岸归帆',[-51,15,-112],[42,11,-108],[0,18,-3],44],
    ['花园仰望',[1,H+1.718,4],[-4,H+1.718,7],[16,32,13],76]
   ];
   const advance=n=>{s.page=(s.page+n)%clips.length;s.elapsed=0;s.pan=s.tilt=0};
   s.buttons=[['KeyE','换灯色',()=>{s.mode=(s.mode+1)%3;show.value.z=s.mode},'main'],
    ['KeyC','换机位',()=>advance(1)],['Space',()=>s.pause?'继续':'定格',()=>{s.pause=!s.pause}],
    ['KeyF','拍照',()=>Trips.snapshot(title+' · '+palettes[s.mode])],['KeyQ','结束',()=>Trips.leave()]];
   s.enter=()=>{show.value.set(0,1,0,1.1)};
   s.tick=dt=>{
     if(!s.pause){s.elapsed+=dt;show.value.x+=dt;if(s.elapsed>13)advance(1)}
     Trips.status(palettes[s.mode]+'　·　'+clips[s.page][0],s.pause?'画面定格，仍可拖动取景。':'每 13 秒更换机位。按 E 改变灯光，按空格暂驻。',s.elapsed/13)
   };
   s.lens=()=>{
     const [,a,b,c,fov]=clips[s.page],p=P(a,b,.5-.5*cos(PI*s.elapsed/13));
     const d=hypot(p[0]-c[0],p[2]-c[2]),r=max(1,innerHeight/innerWidth*1.413);
     if(s.page<3){
       p[0]=c[0]+(p[0]-c[0])*r;p[2]=c[2]+(p[2]-c[2])*r;
       p[1]+=min(14,(r-1)*12)
     }
     Trips.gaze(ctx.at(...p),ctx.at(c[0]+s.pan*d*.157,c[1]+s.tilt*d*.276,c[2]),fov)
   };
   s.free=()=>show.value.set(0,0,0,1);
   Trips.begin(s)
 }

 for(let s of S){
   const face=s>0?'南':'北';
   const x=5.446*s,z=29.53*s;
   m.disc(x,.401,z,.902,.793,ink,metal,26);
   f.disc(x,.822,z,.993,.103,bronze,metal,36);
   f.disc(x,.902,z,.929,.072,0x2d6166,metal,40);
   ferrule(x,.956,z,.917,.023,amber,lineLight,48);
   for(let grid of grids)for(let i=0;i<N;i+=4)for(let j=0;j<20;j+=4){
     const Q=(u,v)=>{const a=grid[u][v];return [x+a[0]*.017,.967+a[1]*.011,z+a[2]*.017]};
     f.face(Q(i,j),Q(i+4,j),Q(i+4,j+4),Q(i,j+4),j===8?cyan:chalk,j===8?lineLight:pearl)
   }
   wall(x,z,1.941,1.941,0,1.474);
   action('map'+face,3.768*s,0,z,2.147,'双翼导览 · 看海洋馆全貌',()=>watch('澜心洲 · 入馆导览',[
    ['洲上双翼',[46*s,67,84*s],[0,18,0],56],
    ['珊瑚浅湾',[-2.973,1.74,0],[-14,2.713,0],71],
    ['深蓝洄游',[2.973,1.74,0],[14,2.713,0],71],
    ['登临花园',[0,H+1.611,4.2*s],[19*s,H+9.778,12*s],73]
   ]));
   const u=2.817*s,v=31.074*s;
   f.disc(u,H+.08,v,.363,.16,ink,metal,20);
   f.disc(u,H+.787,v,.091,1.429,gold,metal,18);
   f.disc(u,H+1.266,v,.139,.252,bronze,metal,18);
   for(let t of S){
     const a=u+.123*t;
     f.pole([a,H+1.514,v-.312*s],[a,H+1.461,v+.353*s],.109,ink,metal,20);
     f.pole([a,H+1.46,v+.348*s],[a,H+1.45,v+.436*s],.118,gold,metal,20);
     f.pole([a,H+1.45,v+.434*s],[a,H+1.449,v+.445*s],.091,0x1b5869,metal,20);
     f.pole([a,H+1.516,v-.36*s],[a,H+1.515,v-.311*s],.069,bronze,metal,18)
   }
   wall(u,v,.537,.775,H,H+1.654);
   action('lens'+face,1.291*s,H,30.064*s,2.17,face+'岸观景镜 · 眺望江面',()=>watch('鲸翼花园 · '+face+'岸',[
     ['对岸天际',[u,H+1.589,v+.555*s],[4,H+2,176*s],61],
     ['江上航迹',[u,H+1.589,v+.555*s],[67*s,2.27,136*s],52],
     ['逆光江湾',[u,H+1.589,v+.555*s],[-94*s,6.12,155*s],48]
   ]));
   // The set-back by the fluted wall is a small wind-sheltered resting spot.
   const sx=14.248*s,sz=23.013*s;
   action('rest'+face,sx,H,24.712*s,1.782,face+'庭花台 · 坐下休息',()=>{
     const seat={kind:'reefRest10',title:face+'庭观景席'};
     seat.buttons=[['KeyF','留影',()=>Trips.snapshot(title+' · '+face+'庭合影')],['KeyE','起身',()=>Trips.leave(),'main']];
     seat.tick=()=>Trips.status('花台休憩','拖动查看两侧庭园。');
     seat.cast=t=>{
       const a=partnerModels[state.seat];
       a.root.visible=true;
       a.root.position.copy(ctx.at(sx,H+.463-.398*a.scale,sz));
       a.root.rotation.set(0,s===1?0:PI,0,'YXZ');a.pose(t,0,false,'休息')
     };
     seat.lens=()=>Trips.gaze(ctx.at(sx+s*(1.496+seat.pan*.612),H+1.792+seat.tilt*.548,sz+3.282*s),ctx.at(sx,H+.972,sz),44);
     seat.free=()=>{partnerModels[state.seat].root.visible=false};
     Trips.begin(seat)
   })
 }
 action('show',0,H,0,2.933,'鲸翼花园 · 调度两岸光潮',playLights);
 // A shallow compass, flush with the laminated roof window.
 for(let j=0;j<72;j++){
   const a=TAU*j/72,u=3.161*sin(a),v=3.161*cos(a);
   etched(u,H+.033,v,.043,j%6===0?.668:.314,j%6===0?amber:gold,j%6===0?lineLight:metal,a)
 }
 for(let s of S){
   for(let h of [0,H]){
     const a=s>0?PI:0;
     R8.plaque(group,X*s,h+3.281,s*(sill-.211),h?'海底展厅 ↓':'鲸翼花园 ↑',h?'L O B B Y    /    0 1':'G A R D E N    /    0 2',1.94,a,{bg:'#1e4b58',rim:'#d7bc8b',ink:'#fff3d5'})
   }
 }
 meta.routes=[
   {label:'穿过南北门',y:0,xz:[[0,38],[0,0],[0,-38]]},
   {label:'穿过东西门',y:0,xz:[[-47,0],[0,0],[47,0]]},
   {label:'展厅至东梯',y:0,xz:[[0,37],[0,0],[X,0],[X,wait]]},
   {label:'展厅至西梯',y:0,xz:[[0,-37],[0,0],[-X,0],[-X,-wait]]},
   {label:'两梯直通',y:H,xz:[[X,wait],[X,0],[0,0],[-X,0],[-X,-wait]]},
   {label:'两岸观景廊',y:H,xz:[[0,32],[0,0],[0,-32]]}
 ];
 meta.height+=.059; // Raised glazing bead over the high point.
 return meta
}
