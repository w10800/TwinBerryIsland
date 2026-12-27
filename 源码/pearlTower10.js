// 望潮塔 | A braided river beacon for the 96 by 78 metre island platform.
// The host owns the three batches, ground, map entry, stock and update loop.
function PearlTower10(ctx){
 'use strict';
 const {m,far,fine,group}=ctx;
 const {plain,brushed,luminous,travertine,oak,wool,shadedGlass}=R8;
 const {PI,cos,sin,sqrt,hypot,min,max,abs,atan2,ceil}=Math,tau=2*PI,pair=[-1,1];
 const ice=0xd9eafa,silver=0xa8c6da,ink=0x193955,navy=0x1a4169,deep=0x10314b,
       teak=0xb17646,champagne=0xd8a771,sand=0xe9dec9,linen=0xfff5db,glow=0xffdb9c;
 const title=ctx.name||'望潮塔',id=ctx.id||'pearlTower10';
 const height=[0,10];
 for(let n=3;n<=75;n++)height.push(height.at(-1)+([47,66,75].includes(n)?8:4));
 const floors=[1,46,65,74,75],levels=floors.map(n=>height[n-1]);
 const [,walkY,diningY,skyY,openY]=levels;
 const label=['游客大厅 · 文创','透水环道','云席餐厅','江景画廊','露天星台'];
 const meta={height:0,levels:floors.map((number,i)=>({number,y:levels[i],label:label[i]})),lift:[],activities:[],routes:[],cameras:[],openings:[]};
 const add=(x,z,w,d,lo,hi,kind='wall',a=0)=>ctx.box(x,z,w,d,lo,hi,kind,a);
 const high=(p,h)=>[p[0],p[1]+h,p[2]];
 const lerp=(a,b,k)=>a+(b-a)*k;
 const between=(p,q,k)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k),lerp(p[2],q[2],k)];
 const local=(x,y,z)=>ctx.at(x,y,z);
 function action(x,y,z,r,text,fn,key){
  meta.activities.push({key,x,y,z,r,label:text});
  ctx.action(x,y,z,r,text,fn)
 }
 function box(b,x,z,w,d,lo,hi,tone,mat=plain,kind='wall',a=0){
  b.panel(x,(lo+hi)/2,z,w,hi-lo,d,tone,mat,0,a?[0,a,0]:null);
  add(x,z,w,d,lo,hi,kind,a)
 }
 function blade(b,a,c,h,d,col,mat,kind=''){
  const dx=c[0]-a[0],dz=c[2]-a[2],width=hypot(dx,dz),angle=atan2(-dz,dx);
  const [x,y,z]=between(a,c,.5);
  if(width<.001)return;
  b.panel(x,y,z,width+.006,h,d,col,mat,0,[0,angle,0]);
  if(kind)add(x,z,width+.006,d,y-h/2,y+h/2,kind,angle)
 }
 function ring(count,fn){return Array.from({length:count},(_,i)=>fn((i+.5)*tau/count,i))}
 function around(a,fn){for(let i=0;i<a.length;i++)fn(a[i],a[(i+1)%a.length],i,(i+1)%a.length)}
 function ellipse(x,y,z,rx,rz,count=24,tilt=0){
  return ring(count,t=>[x+rx*cos(t)*cos(tilt)-rz*sin(t)*sin(tilt),y,z+rx*cos(t)*sin(tilt)+rz*sin(t)*cos(tilt)])
 }
 function expand(a,x,z,q){return a.map(p=>[x+(p[0]-x)*q,p[1],z+(p[2]-z)*q])}
 function band(batch,A,B,col,mat){
  around(A,(p,q,i,j)=>batch.face(p,q,B[j],B[i],col,mat))
 }
 function disk(batch,points,tone,mat){
  for(let i=1;i<points.length-1;i+=2)batch.face(points[0],points[min(i+2,points.length-1)],points[i+1],points[i],tone,mat)
 }
 // One sheet per physical layer. The glass and stone bands of a deck
 // share one fan of collision triangles, including the two-sided lip.
 function plate(batch,A,B,d,col,mat,put,bottom=col){
  around(A,(p,q,i,j)=>{
   const r=B[j],s=B[i];batch.face(p,s,r,q,col,mat);
   batch.face(high(p,-d),high(s,-d),high(r,-d),high(q,-d),bottom,mat);
   put(p,s,r,q)
  })
 }
 function cap(batch,A,d,col,mat,put,under=ice){
  disk(batch,A,col,mat);disk(batch,A.map(p=>high(p,-d)),under,plain);
  for(let i=1;i<A.length-1;i+=2)put(A[0],A[min(i+2,A.length-1)],A[i+1],A[i]);
 }
 // A deliberately off-centre neck and two different ellipse axes carry
 // the sweep. Viewed end-on the sails curve in a second plane.
 function axis(y){
  const t=min(1,max(0,(y-10)/304)),w=sin(t*PI);
  return [4.65*w-2.72*t,-2.796*w+1.226*t]
 }
 function form(y){
  const [x,z]=axis(y),u=(y-168)/(y<168?158:146);
  const a=12.19,b=10.882;
  return {x,z,rx:sqrt(a*a+u*u*((u<0?31.42:25.79)**2-a*a)),
   rz:sqrt(b*b+u*u*((u<0?24.71:21.62)**2-b*b)),rot:2.174*(y-10)/304}
 }
 const six=Array.from({length:6},(_,i)=>{const [x,z]=axis(i*61);return new T.Vector4(x,z,1,-1)});
 const {bay,clear,metal}=skyGlazing10('lanxin/tide-spire',2,0x1562ae,six);
 const clockRef=typeof waveTime!=='undefined'?waveTime:{value:0},duskRef=typeof nightMix!=='undefined'?nightMix:{value:0};
 const darkRef=typeof midnight9!=='undefined'?midnight9:{value:0};
 const solarRef=typeof solar9!=='undefined'?solar9:{value:new V(-.53,.82,.7).normalize()};
 const festival={value:new T.Vector3(0,0,0)};
 // Clock, show intensity, palette and show time are all passed by reference
 // to both the distant and near materials, including during a photo session.
 const shared={tideClock:clockRef,tideDusk:duskRef,tideDark:darkRef,tideSun:solarRef,tideShow:festival};
 const tideCode=`
 uniform vec3 tideSun,tideShow;
 uniform float tideClock,tideDusk,tideDark;
 vec3 pearlCurrent(vec3 p){
   float u=p.y/346.;
   float a=atan(p.z+2.,p.x-2.);
   float clockT=mix(tideClock*.187,tideShow.x,tideShow.y);
   float wave=.5+.5*cos(17.*u-1.41*clockT+2.*a);
   float tide=.5+.5*cos(8.1*u+1.21*clockT-a*3.);
   float phase=cos(6.2831853*(u-.108*clockT));
   vec3 blue=mix(vec3(.036,.274,.61),vec3(.246,.767,.985),wave);
   vec3 rose=mix(vec3(.202,.172,.773),vec3(.998,.303,.478),tide);
   vec3 sun=mix(vec3(.207,.599,.773),vec3(.956,.625,.232),wave);
   vec3 ramp=mix(blue,rose,smoothstep(.05,.95,tideShow.z));
   ramp=mix(ramp,sun,smoothstep(1.05,1.95,tideShow.z));
   float pulse=pow(.5+.5*phase,7.);
   // Dark-blue base, a violet crest and one slow white tide moving up
   // the helix. Explicit show controls retain all three palettes.
   float crest=smoothstep(.44,1.,u)*(.73+.17*tide);
   vec3 ordinary=mix(blue,vec3(.376,.092,.957),crest);
   ordinary=mix(ordinary,vec3(.906,.266,.637),smoothstep(.832,.956,u)*.74);
   float lum=.48+.42*tide+.48*wave+.71*pulse;
   return mix(ordinary,ramp,tideShow.y)*lum;
 }`;
 // Keep the host's view-dependent sky and solar response. Only the tower
 // receives the additional blue gradient and spiral of light behind it.
 const core=bay.clone();
 core.name='澜心洲 · 蓝晶塔心';
 core.uniforms={...bay.uniforms,...shared};
 core.fragmentShader=tideCode+bay.fragmentShader
  .replace('(.024+night*.795)','(.014+night*.193)')
  .replace('#include <tonemapping_fragment>',`
    vec3 blueFlux=pearlCurrent(local10);
    float summit=smoothstep(12.,318.,local10.y);
    vec3 coating=mix(vec3(.005,.052,.205),vec3(.138,.392,.687),summit);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,coating,.273*(1.-night));
    float ribbon=pow(.5+.5*cos(atan(local10.z,local10.x)*6.-local10.y*.045),4.);
    gl_FragColor.rgb+=blueFlux*(.184+.468*ribbon)*(night+.78*tideShow.y);
    #include <tonemapping_fragment>`);
 core.userData.islandLight=true;
 const strand=new T.ShaderMaterial({name:'望潮 · 银肋灯阵',side:T.DoubleSide,vertexColors:true,fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...shared},
  vertexShader:`
    #include <fog_pars_vertex>
    varying vec3 shellP,worldN,viewToEye,dye;
    void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     shellP=position;
     worldN=mat3(modelMatrix)*normal;
     viewToEye=cameraPosition-p.xyz;
     dye=color;
     vec4 mvPosition=viewMatrix*p;
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
    }`,
  fragmentShader:tideCode+`
    #include <fog_pars_fragment>
    varying vec3 shellP,worldN,viewToEye,dye;
    void main(){
     vec3 N=normalize(worldN),E=normalize(viewToEye);
     if(dot(N,E)<0.)N=-N;
     float dark=max(tideDusk*.753,tideDark);
     float shade=.592+.421*max(0.,dot(N,tideSun))+.082*N.y;
     float glint=pow(max(0.,dot(reflect(-tideSun,N),E)),23.);
     float rim=pow(1.-clamp(dot(N,E),0.,1.),3.);
     vec3 alabaster=dye*shade+.146*glint+vec3(.114,.16,.212)*rim;
     vec3 rays=pearlCurrent(shellP);
     float strength=.796+.775*dye.r;
     float pin=pow(.5+.5*cos(shellP.y*3.12),13.);
     float trans=max(dark,tideShow.y);
     vec3 c=mix(alabaster,alabaster*.083+strength*(vec3(.048,.054,.096)+rays*(.95+pin*.46)),trans);
     c+=rays*strength*tideShow.y*(.388+.241*pin);
     gl_FragColor=vec4(min(c,vec3(1.08)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
    }`});
 strand.userData.islandLight=true;
 // Each diagonal is a closed rectangular girder generated from the exact
 // sloping top face registered in Skins10. There is air between the girders.
 function girder(p,q,w,depth,col){
  const dx=q[0]-p[0],dz=q[2]-p[2],L=hypot(dx,dz),dy=q[1]-p[1];
  if(L<.001){
   box(m,p[0],p[2],w,w,min(p[1],q[1]),max(p[1],q[1]),col,strand);
   return
  }
  const d=min(4.76,depth*hypot(L,dy)/L);
  const offset=(a,k,h=d/2)=>[a[0]+k*w*dz/L,a[1]+h,a[2]-k*w*dx/L];
  const A=offset(p,-.5),B=offset(p,.5),C=offset(q,.5),D=offset(q,-.5);
  meta.height=max(meta.height,A[1],C[1]);
  const under=a=>high(a,-d);
  m.face(A,B,C,D,col,strand);
  m.face(under(A),under(B),under(C),under(D),silver,strand);
  m.face(A,under(A),under(D),D,0xadc4df,strand);
  m.face(B,under(B),under(C),C,col,strand);
  ctx.skin(d)(A,B,C,D);
 }
 function ribbon(batch,p,q,w,col){
  // Tangential far ribbons retain projected width on the visible face.
  const shifted=(pt,k)=>{
   const [x,z]=axis(pt[1]),dx=pt[0]-x,dz=pt[2]-z,L=max(.001,hypot(dx,dz));
   return [pt[0]+k*dz/L,pt[1],pt[2]-k*dx/L]
  };
  batch.face(shifted(p,-w/2),shifted(p,w/2),shifted(q,w/2),shifted(q,-w/2),col,strand)
 }
 function linkRing(points,y,w,d,farOn){
  const [x,z]=axis(y),put=ctx.skin(d);
  const inner=points.map(p=>{const scale=1-w/hypot(p[0]-x,p[2]-z);return [x+scale*(p[0]-x),y,z+scale*(p[2]-z)]});
  around(points,(p,q,i,j)=>{
   const a=inner[i],b=inner[j];
   put(p,q,b,a);
   m.face(p,q,b,a,ice,strand);
   m.face(p,q,high(q,-d),high(p,-d),silver,strand);
   m.face(a,b,high(b,-d),high(a,-d),0xcbdced,strand);
   m.face(high(p,-d),high(q,-d),high(b,-d),high(a,-d),ink,metal);
   if(farOn)far.face(p,q,high(q,-max(1.02,d)),high(p,-max(1.02,d)),ice,strand)
  })
 }
 const ys=[10,29,48,67,86,105,124,143,162,186,194,212,230,248,266,274,290,306,314];
 const frameAt=(y,layer)=>{
  const {x,z,rx,rz,rot}=form(y);
  return ring(16,t=>{
   const a=t+(layer%2)*PI/16-rot*.82;
   return [x+rx*cos(a)*cos(rot)-rz*sin(a)*sin(rot),y,
             z+rx*cos(a)*sin(rot)+rz*sin(a)*cos(rot)]
  })
 };
 const nodes=ys.map(frameAt);
 function frame(){
  for(let k=0;k<nodes.length;k++){
   const A=nodes[k],y=ys[k];
   const deck=[10,186,266,306,314].includes(y);
   linkRing(A,y,deck?1.14:.631,deck?.736:.382,deck);
   around(A,(p,q,j)=>{
    const [x,Y,z]=p;
    // Washers and collars sit at the shared joint, not at its projection.
    const r=deck?.731:.538;
    if(typeof Skyline9!=='undefined'&&j%2===k%2){
       const beacon=local(x,Y,z);
       Skyline9.lamp(beacon.x,beacon.y,beacon.z,deck?.843:.558,.952,deck?1.74:1.19)
    }
    fine.disc(x,Y-.094,z,r,.528,0xe5eff8,metal,6);
    fine.disc(x,Y+.182,z,r*.762,.091,0x92c5ef,strand,6);
    add(x,z,r*1.84,r*1.84,Y-.359,Y+.249,'wall');
    // Braced outriggers periodically transfer the shell to the central
    // shaft. Each landing remains clear of the intervening diamonds.
    if([2,4,6,8,11,13,16].includes(k)&&j%2===0){
     const [u,w]=axis(Y-1.76),dx=x-u,dz=z-w,len=hypot(dx,dz);
     const shellR=6.15+(Y<168?10.18:8.47)*((Y-1.76-168)/(Y<168?158:146))**2;
     const tip=[u+shellR*.919*dx/len,Y-1.76,w+shellR*.919*dz/len];
     girder(high(p,-.24),tip,.441,.266,silver)
    }
    if(k===nodes.length-1)return;
    const B=nodes[k+1];
    for(let s=0;s<2;s++){
     const i=(j+(k%2?1:0)-s+16)%16;
     if(j===3&&s===0&&[2,5,7,11,13,15].includes(k)){
      const V=between(p,between(B[i],B[(i+15)%16],.5),.5),[cx,cz]=axis(V[1]);
      const dx=V[0]-cx,dz=V[2]-cz,d=hypot(dx,dz),pt=u=>[V[0]+u*dx/d,V[1]-.936,V[2]+u*dz/d];
      meta.openings.push({from:pt(2.75),to:pt(-1.92)})
     }
     const col=s?0xc1d8ef:0xf1f8ff;
     girder(p,B[i],s?.474:.884,s?.32:.561,col);
     ribbon(far,p,B[i],s?.942:1.424,col)
    }
   })
  }
 }
 // Tangent envelopes are clipped in height, rather than placing a single
 // solid cylinder around the open lattice. The spine stays behind the ribs.
 function curtain(A,B){
  around(A,(a,b,i,j)=>{
   const c=B[j],d=B[i],dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz),u=dx/len,w=dz/len;
   const dot=(p,a,b)=>p[0]*a+p[2]*b;
   const delta=p=>abs(dot(p,-w,u)-dot(a,-w,u));
   const slices=max(1,ceil(max(delta(c),delta(d))/.362));
   for(let j=0;j<slices;j++){
    const l=j/slices,h=(j+1)/slices;
    const corners=[between(a,d,l),between(b,c,l),between(a,d,h),between(b,c,h)];
    const x=corners.map(p=>dot(p,u,w)),z=corners.map(p=>dot(p,-w,u));
    const cx=.5*(min(...x)+max(...x)),cz=.5*(min(...z)+max(...z));
    add(cx*u-cz*w,cx*w+cz*u,max(...x)-min(...x)+.041,max(...z)-min(...z)+.095,
        corners[0][1],corners[3][1],'glass',atan2(-w,u))
   }
  })
 }
 const decks=[
  {y:walkY,h:8,rx:9.055,rz:8.69,pan:6.111},
  {y:diningY,h:8,rx:12.61,rz:12.39,pan:10.7},
  {y:skyY,h:8,rx:16.523,rz:16.17,pan:14.25},
  {y:openY,h:1.511,rx:16.523,rz:16.17,pan:14.25}];
 for(const deck of decks){
  const [x,z]=axis(deck.y===openY?skyY:deck.y);
  deck.x=x;deck.z=z;deck.belt=ellipse(x,deck.y,z,deck.rx,deck.rz)
 }
 function coreRing(y,n=24){
  const [x,z]=axis(y);
  const u=(y-168)/(y<168?158:146);
  const rx=6.15+(y<168?10.18:8.47)*u*u;
  return ellipse(x,y,z,rx,rx*.944,n)
 }
 function shaft(){
  // Keep the high-level sightlines and the glass pavement unobstructed.
  const rows=[[10,29,48,67,86,105,124,143,162,186],[194,212,230,248,266],[274,290,306]];
  for(const run of rows){
   for(let i=1;i<run.length;i++){
    const y=run[i-1],n=run[i],index=min(5,Math.round((y+n)/122)),A=coreRing(y),B=coreRing(n);
    const code=glazingBay10(index,y,(n-y)/Math.round((n-y)/4));
    band(m,A,B,code,core);curtain(A,B);
    const [x,z]=axis(n),rim=expand(B,x,z,1.01);
    band(m,rim,rim.map(p=>high(p,-.132)),silver,strand);
    if(i<run.length-1){
     const put=ctx.skin(.256);
     disk(m,B,deep,plain);
     // Closed diaphragm behind reflective skin. Same physical footprint as the bay.
     for(let k=1;k<B.length-1;k+=2)put(B[0],B[k+2],B[k+1],B[k]);
    }
   }
   const keys=run.filter((y,i)=>i===0||i===run.length-1||i%2===0);
   for(let j=1;j<keys.length;j++){
    const a=keys[j-1],b=keys[j];
    band(far,coreRing(a,12),coreRing(b,12),glazingBay10(min(5,Math.round((a+b)/122)),a,4),core)
   }
  }
 }
 function glazing(A,h,gate=''){
  around(A,(p,q,i,j)=>{
   const y=p[1],x=p[0],z=p[2],north=abs(p[0]+q[0])<.003,east=abs(p[2]+q[2])<.003;
   const opening=gate==='lobby'&&(north||east);
   if(opening){
    const rise=north?5.687:4.822;
    const top=high(p,rise),end=high(q,rise);
    blade(m,high(p,rise+.177),high(q,rise+.177),.354,.499,ink,metal,'wall');
    m.face(top,end,high(q,h),high(p,h),0xa6c6e2,clear);
    blade(fine,high(p,rise-.017),high(q,rise-.017),.048,.425,glow,luminous);
    blade(fine,high(p,(rise+h)*.5),high(q,(rise+h)*.5),h-rise,.11,0xcfe3f1,clear,'glass');
    for(const a of [p,q]){
     box(m,a[0],a[2],.386,.386,0,h,silver,metal);
     fine.panel(a[0],2.348,a[2],.234,4.63,.413,glow,luminous)
    }
   }else{
    const dx=q[0]-x,dz=q[2]-z,l=hypot(dx,dz);
    m.face(p,q,high(q,h),high(p,h),0xabcaec,clear);
    add(x+dx/2,z+dz/2,l+.059,.179,y,y+h,'glass',atan2(-dz,dx));
    const count=ceil(l/2.79);
    for(let k=0;k<count;k++){
     const [a,b,c]=between(p,q,k/count);
     fine.panel(a,b+h/2,c,.106,h,.113,ink,metal)
    }
    blade(fine,high(p,.073),high(q,.073),.146,.174,ink,metal);
    if(gate!=='lobby'){
     blade(fine,high(p,1.103),high(q,1.103),.062,.194,champagne,brushed);
     blade(fine,high(p,.997),high(q,.997),.014,.123,glow,luminous)
    }
   }
   if(i%2===0)m.panel(x,y+h*.5,z,.182,h,.182,ice,metal);
   blade(fine,high(p,h-.097),high(q,h-.097),.194,.201,silver,metal)
  })
 }
 function observation(deck,k){
  const {belt:A,x,y,z,h,rx,pan}=deck;
  const inner=expand(A,x,z,pan/rx),put=ctx.skin(.376);
  const top=A.map(p=>high(p,h));
  cap(m,inner,.376,sand,travertine,put);
  plate(m,A,inner,.376,k===0?0x80caff:ice,k===0?shadedGlass:metal,put);
  band(m,A,A.map(p=>high(p,-.377)),ice,strand);
  glazing(A,k===3?h:h-.376);
  if(k!==3){
   const highLip=top.map(p=>high(p,-.409));
   band(m,highLip,highLip.map(p=>high(p,-.28)),silver,strand);
   if(k<2)cap(m,top,.376,ice,metal,ctx.skin(.376));
   const soffit=expand(top,x,z,.82).map(p=>high(p,-.481));
   band(fine,soffit,soffit.map(p=>high(p,-.076)),glow,luminous);
   // Pilasters make the load path to the ring beam explicit.
   for(let j=0;j<24;j+=3){
    const p=between(soffit[j],A[j],.45);
    const u=p[0],v=p[2];
    fine.disc(u,y+(h-.38)*.5,v,.131,h-.38,silver,metal,8);
    add(u,v,.273,.273,y,y+h-.376)
   }
  }
  around(A,(p,q,i,j)=>{
   const a=inner[i],b=inner[j];
   blade(fine,high(a,.012),high(b,.012),.019,.075,champagne,metal);
   blade(fine,high(p,-.219),high(a,-.219),.334,.127,ink,metal);
   if(k===0){
    blade(fine,high(p,.006),high(a,.006),.009,.036,silver,metal);
    const r=between(p,a,.876),s=between(q,b,.876);
    blade(fine,high(r,-.022),high(s,-.022),.044,.036,0x9adcff,luminous)
   }
  });
  // Eight radial cantilevers beneath each public deck stop at real nodes.
  const R=nodes[ys.indexOf(y)];
  for(let j=0;j<R.length;j+=2){
   const at=R[j],end=[x+(at[0]-x)*.55,y-1.47,z+(at[2]-z)*.55];
   girder(high(at,-.438),end,.432,.326,ice)
  }
  const B=ellipse(x,y,z,rx,deck.rz,12);
  band(far,B,B.map(p=>high(p,h)),0x95bede,clear);
  band(far,B,B.map(p=>high(p,-.764)),ice,strand)
 }
 function crown(){
  const base=nodes.at(-1),[x,z]=axis(openY);
  // A suspended pearl floats between the two asymmetrical tips. The gap
  // above the observation deck is real and can be crossed with the wing.
  const rim=base.map((p,i)=>{
   const a=tau*(i+.5)/16+.504;
   return [x+11.832*cos(a)+2.122,333.2+10.959*cos(a-.164)+.881*sin(2*a),z+10.792*sin(a)]
  });
  const inner=expand(rim,x+2.122,z,.868);
  const sheet=ctx.skin(.87);
  plate(m,rim,inner,.87,ice,strand,sheet,silver);
  band(m,rim,rim.map(p=>high(p,-.87)),silver,strand);
  band(m,inner,inner.map(p=>high(p,-.87)),ice,strand);
  band(far,rim,rim.map(p=>high(p,-1.18)),ice,strand);
  around(base,(p,q,i,j)=>{
   const top=rim[i];meta.height=max(meta.height,top[1]);
   girder(p,top,1.017,.696,ice);
   ribbon(far,p,top,1.16,ice);
   if(i%2===0){
    girder(q,top,.331,.274,silver);
    ribbon(far,q,top,.51,silver)
   }
   fine.pole(high(top,.034),high(rim[j],.034),.063,0xb5deff,strand,6);
   fine.pole(high(top,-.45),high(rim[j],-.45),.077,0xc2daff,strand,6)
  });
  const cx=x+1.02,cy=328.54,cz=z,r=5.19;
  const upper=ctx.skin(.241),lower=ctx.skin(.241);
  const row=(angle,n)=>ellipse(cx,cy+r*sin(angle),cz,r*cos(angle),r*cos(angle),n);
  const bulbRows=Array.from({length:11},(_,j)=>row(PI*(j-5)/10,20));
  for(let j=0;j<10;j++){
   const A=bulbRows[j],B=bulbRows[j+1],put=j<5?lower:upper;
   around(A,(p,q,i,k)=>{
    const a=B[i],b=B[k],t=j===0?[a,b,p,p]:j===9?[p,q,a,a]:[p,q,b,a];
    m.face(...t,j%2?0xd6ecff:0xfbfcff,strand);
    put(...t)
   })
  }
  for(let j=0;j<4;j++){
   const A=row((j-2)*PI/4,6),B=row((j-1)*PI/4,6);
   around(A,(p,q,i,k)=>{
    if(j===0)far.face(B[i],B[k],p,p,ice,strand);
    else far.face(p,q,B[k],j===3?B[k]:B[i],ice,strand)
   })
  }
  add(cx,cz,4.87,4.87,cy-2.44,cy+2.44);
  for(let j=0;j<16;j+=2){
   const p=inner[j],dir=new V(p[0]-cx,p[1]-cy,p[2]-cz).normalize();
   const a=[cx+r*.94*dir.x,cy+r*.94*dir.y,cz+r*.94*dir.z];
   girder(a,p,.174,.118,silver);
   ribbon(far,a,p,.241,silver)
  }
  meta.pearl=[cx,cy,cz,r]
 }
 // The base is a four-door gallery. A shallow folded eave comes down
 // from the same sixteen points as the first structural hoop.
 function lobby(){
  const A=nodes[0],B=A.map(([x,y,z],j)=>[x*1.251,7.872+1.091*cos(tau*j/4+.76),z*1.236]);
  const ceiling=ctx.skin(.422);
  cap(m,A,.422,stoneWhite,metal,ceiling);
  plate(m,B,A,.422,ice,metal,ceiling);
  band(m,B,B.map(p=>high(p,-.422)),silver,strand);
  band(far,B,A,silver,metal);
  around(A,(p,q,j,k)=>{
   const [x,y,z]=p;
   box(m,x,z,1.097,1.017,0,y-.14,ice,metal);
   fine.disc(x,.311,z,.866,.622,ink,metal,10);add(x,z,1.643,1.643,0,.622,'wall');
   for(const s of pair){
    const toe=[x,.642,z];
    const elbow=between(B[j],B[(j+s+A.length)%A.length],.246);
    girder(toe,high(elbow,-.445),.379,.385,silver)
   }
   fine.pole(high(B[j],-.484),high(B[k],-.484),.056,glow,luminous,6);
   for(let j0=1;j0<=3;j0++){
    const u=j0/4,p0=between(p,q,u),p1=between(B[j],B[k],u);
    fine.pole(high(p0,-.498),high(p1,-.498),.084,teak,oak,6)
   }
  });
  const facade=ellipse(0,0,0,28.62,20.93);
  glazing(facade,9.578,'lobby');
  band(far,ellipse(0,0,0,28.62,20.93,12),ellipse(0,9.57,0,28.62,20.93,12),0x6b9abf,clear);
  for(const side of pair){
   const z=side*20.813;
   fine.panel(0,6.61,z,6.966,1.626,.288,ink,metal);
   fine.panel(0,7.464,z,7.124,.094,.332,champagne,brushed);
   R8.plaque(group,0,6.61,z+side*.159,title,'WANGCHAO     /     RIVER OBSERVATORY',5.73,side<0?PI:0,
    {bg:'#133657',ink:'#f9fcff',rim:'#d3dfeb'});
   fine.panel(side*1.678,.018,0,.044,.016,38.843,champagne,brushed);
   for(let i=-4;i<=4;i++){
    const u=i*4.112;
    for(const s of pair)fine.panel(u+s*.22,.017,side*1.17,.393,.011,.047,ink,metal,0,[0,side*s*.703,0])
   }
   // Suspended tide chandelier. Each drop has its own vertical exclusion.
   for(let i=0;i<22;i++){
    const a=i*tau/22,x=3.84*cos(a),z=side*11.738+1.892*sin(a),low=5.73+sin(3*a)*.863;
    fine.pole([x,low,z],[x,9.572,z],.012,silver,metal,5);
    fine.disc(x,low+.317,z,.081,.634,stripTone(i),luminous,8);
    fine.disc(x,low+.684,z,.093,.104,champagne,metal,8);
    add(x,z,.181,.181,low,9.58)
   }
  }
  for(const x of [-19.47,18.99])for(const z of [-10.06,10.06])plant(x,0,z,1.08);
  for(const x of [-13.625,13.625]){
   lounge(x,0,-9.82,1);
   lounge(x,0,10.663,-1)
  }
  // Framed merchandising alcove with a blue back, bronze ribs and
  // independently registered real products on a stone counter.
  counter(-13.419,0,4.462,'望潮塔文创',['postcard','shell','lamp','tea','jam','flowers']);
  for(const x of [-23.474,23.474])plant(x,0,4.58,.815);
  stage(0,0,11.092);
  compass(0,0,-10.836,3.025);
  action(0,0,-10.836,1.986,'江心洲 · 空中环览',()=>sightseeing(),'survey');
  function stripTone(i){return i%3===1?0xb8e7ff:glow}
 }
 function compass(x,y,z,r){
  const pt=(a,s)=>[x+cos(a)*s*r,y+.016,z+sin(a)*s*r];
  for(let j=0;j<32;j++){
   const a=tau*j/32,b=a+PI/16;
   fine.face(pt(a,.92),pt(b,.92),pt(b,1),pt(a,1),j%4?ink:champagne,metal);
   const A=pt(a,.17),B=pt(a,j%4?.63:.875);
   fine.face(A,pt(a-.096,.407),B,pt(a+.096,.407),j%2?navy:champagne,metal)
  }
 }
 function plant(x,y,z,r){
  const h=.73*r;
  fine.disc(x,y+h*.5,z,r*.71,h,ice,travertine,14);
  fine.disc(x,y+h-.056,z,r*.741,.123,champagne,metal,14);
  fine.disc(x,y+h+.014,z,r*.65,.043,0x493a32,plain,14);
  add(x,z,r*1.41,r*1.41,y,y+h+.11,'seat');
  for(let i=0;i<18;i++){
   const a=i*2.4,dx=cos(a),dz=sin(a),s=.83-.116*(i%4),k=y+h+r*(.957+.36*(i%4));
   const A=[x,y+h,z],B=[x+dx*r*s,k,z+dz*r*s];
   const p=[x+dx*r*s*.58,k-.11,z+dz*r*s*.58];
   for(const sign of pair)fine.face(A,[p[0]+.175*r*sign*dz,k-.38,p[2]-.175*r*sign*dx],B,p,
    sign>0?0x467b5b:i%2?0x7da667:0x32856d,plain)
  }
 }
 function lounge(x,y,z,s){
  const W=4.13;
  box(fine,x,z,W,1.32,y,y+.36,teak,oak,'seat');
  fine.panel(x,y+.478,z,W,.25,1.339,linen,wool,.102);
  fine.panel(x,y+.845,z-s*.525,W,.796,.26,navy,wool,.112,[-s*.162,0,0]);
  add(x,z,W,1.332,y+.36,y+.604,'seat');
  add(x,z-s*.522,W,.368,y+.372,y+1.237,'seat');
  for(const k of pair)fine.panel(x+1.48*k,y+.844,z-.204*s,.652,.493,.258,k<0?0xd89b5c:0x79b8c4,wool,.09,[-.153*s,.246*k,0]);
  const v=z+s*1.642;
  fine.disc(x,y+.236,v,.21,.472,ink,metal,12);
  fine.disc(x,y+.487,v,.643,.071,stoneWhite,travertine,20);
  add(x,v,1.239,1.239,y,y+.523,'seat')
 }
 const stoneWhite=0xebe7db;
 function counter(x,y,z,caption,stock){
  const length=stock.length*1.046+.351;
  box(fine,x,z,length,1.192,y,y+1.047,navy,oak);
  box(fine,x,z,length+.117,1.322,y+1.047,y+1.166,stoneWhite,travertine);
  for(let i=-17;i<=17;i++)fine.panel(x+i*(length-.29)/34,y+.561,z+.611,.082,.863,.059,teak,oak);
  for(const k of pair){
   const u=x+k*(length/2-.136);
   box(fine,u,z-1.962,.188,.261,y,y+3.85,champagne,brushed);
   fine.panel(u,y+2.353,z-1.791,.093,2.836,.079,glow,luminous)
  }
  box(fine,x,z-1.992,length,.126,y,y+3.956,ink,metal);
  fine.panel(x,y+3.986,z-1.267,length+.091,.173,1.618,teak,oak);
  add(x,z-1.267,length+.091,1.618,y+3.89,y+4.08);
  R8.plaque(group,x,y+2.77,z-1.914,caption,y?'RIVER TABLE    /    65F':'LANXIN    /    COLLECTION',4.241,0,
    {bg:'#163451',ink:'#fff9ed',rim:'#e0bb83'});
  const goods=stock.map((key,j)=>({key,x:(j-(stock.length-1)/2)*1.046,y:1.166,z:.023,scale:1.075}));
  const browse=ctx.counter(caption,x,y,z,0,goods);
  action(x,y,z+1.51,1.952,caption+' · 挑选商品',browse,'counter')
 }
 function lift(y,idx){
  const x=4.5,z=-1.71,h=idx===0?8.94:idx===4?3.821:7.61;
  const shaftDepth=4.224;
  box(m,x,z-shaftDepth/2,4.394,shaftDepth,y,y+h,ink,metal);
  fine.panel(x,y+1.362,z+.023,2.31,2.718,.066,0x816d55,brushed);
  for(const s of pair){
   fine.panel(x+.557*s,y+1.286,z+.087,1.083,2.542,.063,0xaab9be,metal);
   fine.panel(x+s*1.183,y+1.349,z+.104,.121,2.674,.127,champagne,metal);
   fine.panel(x+.105*s,y+1.287,z+.123,.061,2.519,.013,ink,metal);
   fine.panel(x+1.414*s,y+1.349,z+.048,.041,2.674,.083,glow,luminous);
   for(let j=0;j<5;j++)fine.panel(x+s*(1.583+j*.127),y+h/2,z+.063,.074,h,.153,teak,oak)
  }
  fine.panel(x,y+2.976,z+.063,1.502,.532,.055,deep,metal);
  fine.panel(x+1.65,y+1.283,z+.16,.263,.512,.061,ink,metal);
  for(const s of pair)fine.pole([x+1.65,y+1.28+s*.112,z+.181],[x+1.65,y+1.28+s*.112,z+.211],.069,s>0?glow:ice,luminous,10);
  // Segmented indicators show a true floor number even though only the
  // five public stations are selectable. No per-floor display textures.
  const font=['abcdef','bc','abged','abcdg','fgbc','afgcd','afgcde','abc','abcdefg','abfgcd'];
  const text=floors[idx]+'F';
  for(let j=0;j<text.length;j++){
   const glyph=text[j]==='F'?'afge':font[+text[j]],u=x+(j-(text.length-1)/2)*.32;
   for(const [k,dx,dy,w,d] of [['a',0,2,2,0],['b',1,1,0,2],['c',1,-1,0,2],['d',0,-2,2,0],['e',-1,-1,0,2],['f',-1,1,0,2],['g',0,0,2,0]]){
    if(glyph.includes(k))fine.panel(u+dx*.091,y+2.976+dy*.087,z+.105,w*.079+.027,d*.079+.027,.016,glow,luminous)
   }
  }
  if(idx===4){
   box(m,x,z-1.819,5.126,5.263,y+h,y+h+.263,silver,metal,'slab');
   fine.panel(x,y+h-.036,z+.519,4.231,.048,.131,glow,luminous)
  }
  meta.lift.push({floor:floors[idx],x,y,z:0});
  action(x,y,0,2.326,'望潮塔观景电梯 · '+floors[idx]+'F',()=>{
   const p=local(x,y,0),q=local(x,y,1);
   const yaw=PI-atan2(q.x-p.x,q.z-p.z);
   const stops=height.map(h=>{
    const v=local(x,h,0);return {x:v.x,y:v.y,z:v.z,yaw,pitch:-.063}
   });
   const ride=k=>Lift10.ride({title,id,from:floors[idx],to:floors[k],stops,depth:1.71,half:1.114,clearance:17.48,slack:1.125});
   Trips.pick(title+' · 观景电梯','当前 '+floors[idx]+'F，乘梯时按 E 可加速。',floors.map((n,k)=>[
    n+'F　'+label[k],idx===k?'本层':'平台高度 '+levels[k]+' 米',()=>ride(k),idx===k]))
  },'lift');
 }
 function gaze(eye,az,pitch,fov){
  const c=cos(pitch);
  Trips.gaze(local(...eye),local(eye[0]+20*c*sin(az),eye[1]+20*sin(pitch),eye[2]+20*c*cos(az)),fov)
 }
 function view(label,eye,az,tilt,lenses=[65,39,21]){
  let n=0;
  Trips.begin({kind:'pearlLens',title:label,buttons:[
    ['KeyQ',()=>['广角','中焦','长焦'][n],()=>{n=(n+1)%3}],
    ['KeyF','拍照',()=>Trips.snapshot(title+' · '+label),'main'],
    ['KeyE','离开',()=>Trips.leave()]],
   tick(){Trips.status(label+'　'+lenses[n]+'°','拖动环顾，切换焦段，按 F 收进纪念册。')},
   lens(){const s=Trips.active;gaze(eye,az-s.pan,max(-1.36,min(1.34,tilt+s.tilt)),lenses[n])}
  })
 }
 function sightseeing(){
  let shot=0,orbit=0,move=true;
  const titles=['洲头迎潮','俯瞰网格','沿江看塔','塔冠悬珠'];
  Trips.begin({kind:'pearlTour',title:'望潮塔 · 江心环览',buttons:[
    ['KeyQ','换机位',()=>{shot=(shot+1)%4;Trips.active.pan=Trips.active.tilt=0}],
    ['Space',()=>move?'定格':'环行',()=>{move=!move}],
    ['KeyF','拍照',()=>Trips.snapshot(title+' · '+titles[shot]),'main'],
    ['KeyE','回到大厅',()=>Trips.leave()]],
   tick(dt){if(move)orbit+=dt*.08;Trips.status(titles[shot]+'　'+(shot+1)+' / 4','切换机位，拖动镜头，或暂停自动环行。')},
   lens(){
    const s=Trips.active,a=orbit+s.pan,dy=s.tilt*33;
    const [r,h,look,fov]=[[94,33,81,67],[87,392,241,62],[331,136,166,62],[47,332,326,66]][shot];
    Trips.gaze(local(r*sin(a),h+dy,r*cos(a)),local(0,look,0),fov)
   }
  })
 }
 function lightShow(){
  let scheme=0,angle=0,shot=0,playing=true,tm=0;
  const colours=['潮蓝','莓霞','金汐'],views=['江湾全景','仰看银网','珠冠近景'];
  const set=()=>festival.value.set(tm,1,scheme);
  set();
  Trips.begin({kind:'pearlWave',title:'望潮塔 · 潮汐灯阵',buttons:[
    ['KeyQ','换色',()=>{scheme=(scheme+1)%3;set()}],
    ['KeyC','换机位',()=>{shot=(shot+1)%3;Trips.active.pan=Trips.active.tilt=0}],
    ['Space',()=>playing?'定格':'继续',()=>{playing=!playing}],
    ['KeyF','拍照',()=>Trips.snapshot(title+' · '+colours[scheme]+'灯阵'),'main'],
    ['KeyE','结束',()=>Trips.leave()]],
   enter:set,
   tick(dt){
    if(playing){tm+=dt;angle+=dt*.047}
    set();Trips.status(colours[scheme]+' · '+views[shot],'拖动环绕塔身，按 Q 改变光色，C 切换远近。',(tm%24)/24)
   },
   lens(){
    const s=Trips.active,a=angle+s.pan+.36;
    const [r,h,b,fov]=[[375,124,170,57],[88,81,177,64],[55,329,321,56]][shot];
    Trips.gaze(local(r*sin(a),h+s.tilt*(shot===2?17:58),r*cos(a)),local(0,b,0),fov)
   },
   free(){festival.value.set(0,0,0)}
  })
 }
 function stage(x,y,z){
  compass(x,y,z,1.874);
  for(let j=0;j<16;j++){
   const a=tau*j/16,b=a+.215;
   const pt=(t,r)=>[x+cos(t)*r,y+.029,z+sin(t)*r];
   fine.face(pt(a,1.926),pt(b,1.926),pt(b,2.033),pt(a,2.033),j%2?silver:ice,strand)
  }
  action(x,y,z,1.966,'点亮望潮塔 · 潮汐灯阵',lightShow,'show')
 }
 function walkGallery(){
  const {x,y,z,rx,rz}=decks[0];
  const point=a=>[x+(rx-1.591)*sin(a),y+1.608,z+(rz-1.591)*cos(a)];
  const start=point(0);
  action(start[0],y,start[2],1.643,'透明栈道 · 低头看江',()=>{
   let az=0,sign=1,tilt=0,paused=false;
   const modes=['隔着玻璃看脚下','平视江面','仰望塔冠'];
   Trips.begin({kind:'pearlWalk',title:'46F · 透水环道',buttons:[
     ['KeyQ','换视角',()=>{tilt=(tilt+1)%3}],
     ['KeyR','反向',()=>{sign*=-1}],
     ['Space',()=>paused?'继续':'停下',()=>{paused=!paused}],
     ['KeyF','拍照',()=>Trips.snapshot('望潮塔 · '+modes[tilt]),'main'],
     ['KeyE','返回',()=>Trips.leave()]],
    tick(dt){
     if(!paused)az+=dt*sign*.191;
     Trips.status(modes[tilt]+'　'+Math.round((az*180/PI%360+360)%360)+'°','环行取景，按 Q 换视角，R 改变方向。')
    },
    lens(){
     const s=Trips.active;
     gaze(point(az),az-s.pan,max(-1.445,min(1.38,[-1.313,-.211,.702][tilt]+s.tilt)),70)
    }
   })
  },'walk');
  for(const k of pair)plant(x+k*4.303,y,z+2.426,.761)
 }
 function restaurant(){
  const {x,y,z}=decks[1];
  counter(-4.312,y,-4.425,'云席江景餐厅',['meal','fish','juice','cake','coffee','tea']);
  for(const s of pair){
   const u=x+5.629*s,v=z+5.273;
   fine.disc(u,y+.081,v,.46,.141,ink,metal,12);
   fine.disc(u,y+.49,v,.127,.853,champagne,brushed,12);
   fine.disc(u,y+.924,v,1.071,.118,stoneWhite,travertine,28);
   fine.disc(u,y+.861,v,1.026,.067,champagne,metal,24);
   add(u,v,2.056,2.056,y,y+.991,'seat');
   for(const k of pair){
    const b=u+k*1.574;
    box(fine,b,v,.824,.832,y,y+.494,teak,oak,'seat');
    fine.panel(b,y+.535,v,.833,.194,.83,navy,wool,.078);
    fine.panel(b+k*.351,y+.931,v,.171,.843,.821,navy,wool,.065,[0,0,-k*.081]);
    add(b+k*.347,v,.249,.827,y+.48,y+1.353,'seat');
    fine.disc(u+k*.683,y+1.011,v,.229,.041,linen,plain,18);
    fine.disc(u+k*.437,y+1.102,v+.448,.103,.224,ice,plain,12);
    fine.disc(u+k*.437,y+1.211,v+.448,.082,.009,0x8b5224,plain,12);
    fine.panel(u+k*.693,y+1.007,v-.357,.423,.018,.137,silver,brushed)
   }
   fine.pole([u,y+3.262,v],[u,y+7.612,v],.027,ink,metal,6);
   fine.disc(u,y+3.052,v,.538,.364,champagne,brushed,18);
   fine.disc(u,y+2.861,v,.491,.041,glow,luminous,18);
   add(u,v,1.034,1.034,y+2.832,y+3.238);
   add(u,v,.062,.062,y+3.238,y+7.619);
   const seatView=[u-s*1.591,y+1.358,v];
   action(u,y,v-1.825,1.693,s>0?'东窗入座 · 看潮':'西窗入座 · 望夕阳',
       ()=>view(s>0?'东窗饭席':'西窗饭席',seatView,s*1.084,-.126),'dine');
   plant(x+s*9.302,y,z-.626,.911)
  }
 }
 function highGallery(){
  const {x,y,z}=decks[2];
  compass(x,y,z,3.38);
  for(const s of pair){
   lounge(x+s*8.167,y,z+4.382,1);
   plant(x+s*11.384,y,z+3.475,.965);
   const v=z-6.661,u=x-6.313+s*2.318;
   box(fine,u,v,4.307,1.644,y,y+.913,navy,oak,'seat');
   for(let j=0;j<9;j++){
    const h=1.401+.846*cos(j*.537+s)**2;
    fine.panel(u+(j-4)*.405,y+.908+h*.5,v,.248,h,.277,s>0?ice:silver,metal);
    fine.panel(u+(j-4)*.405,y+.91+h,v,.268,.033,.288,glow,luminous)
   }
   add(u,v,3.612,.366,y+.917,y+3.192)
  }
  const at=[x,y+1.622,z+13.256];
  action(x,y,z+13.256,1.938,'全景窗 · 江面摄影',()=>view('74F · 江景长窗',at,0,-.316,[76,46,24]),'photo')
 }
 function terrace(){
  const {x,y,z}=decks[3];
  stage(x,y,z+1.391);
  for(const s of pair){
   const v=z+12.677*s,stance=v-s*1.216;
   fine.disc(x,y+.063,v,.53,.117,0x5086ae,metal,16);
   fine.disc(x,y+.776,v,.101,1.476,ink,metal,12);
   add(x,v,1.013,1.103,y,y+.119,'seat');
   add(x,v,.267,.267,y+.097,y+1.48);
   fine.hoop(x,y+1.451,v,.248,.037,champagne,metal,'z',22);
   for(const i of pair){
    const u=x+i*.142;
    fine.pole([u,y+1.573,v-s*.376],[u,y+1.484,v+s*.446],.134,navy,metal,14);
    fine.pole([u,y+1.486,v+s*.385],[u,y+1.463,v+s*.55],.157,champagne,metal,14);
    fine.pole([u,y+1.464,v+s*.542],[u,y+1.463,v+s*.56],.127,0x377ab2,brushed,14)
   }
   add(x,v,.644,1.09,y+1.186,y+1.773);
   action(x,y,stance,1.71,s>0?'南向望远镜 · 江湾':'北向望远镜 · 远山',
    ()=>view(s>0?'南方江湾':'北向群山',[x,y+1.609,v+s*.623],s>0?0:PI,-.182,[57,23,11]),'scope');
   lounge(x+s*9.266,y,z+4.102,1)
  }
  // Clear, flush touchdown circle on the west side of the open platform.
  const tx=x-8.815,tz=z-3.212;
  compass(tx,y,tz,1.984);
  meta.landing=[tx,y,tz];
 }
 frame();shaft();lobby();
 decks.forEach(observation);
 levels.forEach(lift);
 walkGallery();restaurant();highGallery();terrace();crown();
 for(const a of meta.activities){
  if(a.key==='lift')continue;
  const path=[[4.5,0]];
  if(a.key==='counter'&&a.y===0)path.push([4.5,a.z]);
  else path.push([a.x,0]);
  path.push([a.x,a.z]);
  meta.routes.push({label:a.label,y:a.y,xz:path})
 }
 for(const [label,xz] of [['南北通廊',[[0,37],[0,7],[0,-37]]],['东西通廊',[[46,0],[-46,0]]]])
  meta.routes.push({label,y:0,xz});
 const [lower,,top]=decks;
 meta.walkRing={x:lower.x,z:lower.z,rx:lower.rx-1.591,rz:lower.rz-1.591};
 meta.cameras=[
  ['day','江面全塔',[133,116,367],[0,171,0],55],
  ['day','塔腰穿云',[-69,160,98],[3,174,-2],61],
  ['day','南门到达',[0,1.67,36.8],[0,4.59,15],70],
  ['day','游客大厅',[.5,1.705,12.8],[4.5,2.14,-1.71],70],
  ['day','文创柜台',[-10.91,1.724,8.113],[-13.419,1.46,4.32],62],
  ['day','玻璃环道',[lower.x,walkY+1.64,lower.z+7.1],[lower.x+1.15,walkY-.37,lower.z+7.51],72],
  ['day','江景餐厅',[.379,diningY+1.711,1.14],[-3.912,diningY+1.46,-4.6],75],
  ['night','两岸灯影',[-159,67,398],[0,164,0],53],
  ['night','悬珠与斜冠',[45,346,54],[0,327,0],55],
  ['night','网格接头',[35,200,29],[0,186,-2],56],
  ['night','顶层望远镜',[top.x+2.7,openY+1.64,top.z+9.34],[top.x,openY+1.5,top.z+12.7],64],
  ['night','空中展廊',[top.x,skyY+1.67,top.z+2.9],[top.x-5.9,skyY+1.57,top.z-6.4],65],
  ['night','天际线远眺',[-435,160,866],[0,168,0],32]
 ].map(([time,label,eye,target,fov])=>({time,label,eye,target,fov}));
 return meta
}
