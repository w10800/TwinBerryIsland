// Small inns for the two bays. Called once per site, after Boroughs10.
// The host owns batching, street paving, the entry POI and the shop catalogue.
function Inn10(ctx){
 const {at,box,m,far,id,group}=ctx;
 // Complete the inn's own detail buffers before indexing them. The host
 // still owns the same parent, distance switches and the site foundation.
 const ownStart=ctx.fine.parent?.children.length??0;
 const f=ctx.fine.parent?R8.model(ctx.fine.parent,false):ctx.fine;
 const {plain,brushed:metal,oak,ipe,wool,softGlass:glass,shadedGlass:blue,luminous:light,hash}=R8;
 const dusk=ctx.variant===1, name=dusk?'栖霞别院':'风帆客舍',H=3.54,L=[0,5.28,5.28+H,5.28+2*H,9.42+2*H],deck=L[4],origin=at(0,0,0);
 // Reserve blocks and jointing for the facade. Bedrooms use plank,
 // wet zones use porcelain and the lobby has a honed aggregate finish.
 const stone=R8.finish(name+' · 细磨贝壳石',islandTextures.sand,[.681,.654,.723],5.34,.043,31,0x2b2926,.917);
 const lime=R8.finish(name+' · 石灰涂层',islandTextures.fabric,[1.573,1.619,1.873],2.286,.017,14,0x212121,.927);
 const boards=R8.phong(name+' · 梣木长板与瓷面',0xffffff,41,0x322f29,{vertexColors:true});
 boards.customProgramCacheKey=()=> 'inn/floor-grain-1';
 boards.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{innGrain10:{value:lut},innCut10:{value:dusk?1:0}});
   sh.vertexShader='varying vec3 floorP10;\n'+sh.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n floorP10=position;');
   sh.fragmentShader='varying vec3 floorP10;uniform float innCut10;uniform sampler2D innGrain10;\n'+sh.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p10=floorP10.xz;
     vec3 fleck10=texture2D(innGrain10,p10*.048).rgb;
     vec3 roots10=texture2D(innGrain10,p10*.299).rgb;
     vec3 broad10=texture2D(innGrain10,p10*.00147).rgb;
     vec2 plan10=vec2(abs(p10.x)-11.72,p10.y);
     float right10=p10.x<0.?-plan10.x:plan10.x;
     bool suite10=floorP10.y>5.1&&floorP10.y<9.1&&abs(plan10.x)<8.89&&p10.y> -7.235&&p10.y<11.74;
     bool bath10=suite10&&right10>1.702&&p10.y< -1.04;
     vec2 board10=mix(p10,p10.yx,innCut10);
     vec2 plank10=board10*vec2(.45249,4.85437);
     vec2 width10=max(vec2(.0001),fwidth(plank10));
     vec2 terrazzo10=p10*vec2(.833333,1.041666);
     vec2 dt10=max(vec2(.0001),fwidth(terrazzo10));
     vec2 tile10=p10*vec2(.79365,1.51515);
     vec2 wt10=max(vec2(.0001),fwidth(tile10));
     if(suite10&&!bath10){
       plank10.x+=.438*floor(plank10.y);
       vec2 off10=fract(plank10);
       vec2 work10=floor(plank10);
       vec3 r10=texture2D(innGrain10,(work10+.541)*.0737).rgb;
       float knot10=.038*sin(plank10.x*6.24+r10.g*9.72)+.023*cos(plank10.x*15.42+work10.y);
       vec2 g10=vec2(off10.x*.0091,(off10.y+knot10)*.0374)+r10.xy*.229;
       vec3 fibre10=texture2D(innGrain10,g10).rgb;
       float phaseGrain10=off10.y+knot10+.324*(fibre10.r-.5)+.034*sin(.83*work10.x+off10.y*9.24);
       float arch10=.36*sin(72.*phaseGrain10)+.32*sin(132.*phaseGrain10)+.36*sin(33.*phaseGrain10);
       float density10=.976+.257*(r10.b-.5)+.244*(fibre10.g-.5)+.031*arch10*(1.-smoothstep(.021,.085,width10.y));
       vec2 end10=min(off10,1.-off10);
       vec2 cut10=(1.-smoothstep(vec2(0.),.55*width10+vec2(.0011,.009),end10))*min(vec2(1.),vec2(.0022,.018)/width10);
       float under10=1.-.312*max(cut10.x,cut10.y);
       vec3 ash10=mix(vec3(.731,.607,.477),vec3(.475,.317,.227),innCut10);
       vec3 long10=ash10*mix(vec3(1.),vec3(density10*under10),1.-smoothstep(.27,.81,width10.y));
       diffuseColor.rgb*=long10;
     }else{
       vec2 grid10=bath10?tile10:terrazzo10;
       vec2 step10=bath10?wt10:dt10;
       vec2 d10=min(fract(grid10),1.-fract(grid10));
       vec2 seam10=(1.-smoothstep(vec2(0.),step10*.58+.0028,d10))*min(vec2(1.),.0042/step10);
       float line10=.193*max(seam10.x,seam10.y);
       float cloud10=.985+.126*(broad10.g-.5)+.083*(fleck10.r-.5);
       float chip10=smoothstep(.641,.753,roots10.g);
       vec3 tint10=bath10?vec3(.779,.837,.821):vec3(.937,.909,.857);
       diffuseColor.rgb*=tint10*(cloud10+.114*chip10-line10);
     }
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+.024*(fleck10-.5));
    `)
 };
 const sides=[-1,1],PI=Math.PI,tau=2*PI,{sin,cos,abs,min,max,hypot}=Math;
 const milk=0xf5f3ea,bone=0xded9cb,sky=0xa7c9de,honey=0xffe4bc,brass=0xb1a186,umber=0x776755,
  dark=dusk?0x464544:0x354652,trim=dusk?0x756f65:0x526e78,accent=dusk?0x996d5c:0x477c89,
  pale=dusk?0xe7e1d7:0xe3ede8,cedar=dusk?0xbba183:0xccb89f,tint=dusk?0xbea089:0x96b7bd;
 const types=dusk?['纸月双床','小庭书斋','松影大床','晚霞茶室']:['潮汐大床','帆影双床','海风书斋','月白茶室'];
 const levels=L.map(y=>at(0,y,0).y),rooms=[],actions=[],counters=[],shots={};
 const baseY=origin.y,unitZ=at(0,0,1).sub(origin),unitX=at(1,0,0).sub(origin);
 const rotation=Math.atan2(unitZ.x,unitZ.z);
 const local=(x,z)=>[(x-origin.x)*unitX.x+(z-origin.z)*unitX.z,(x-origin.x)*unitZ.x+(z-origin.z)*unitZ.z];
 const wp=(x,y,z,yaw=0,pitch=-.07)=>{
  const p=at(x,y,z);return {x:p.x,y:p.y,z:p.z,yaw:yaw-rotation,pitch}
 };
 function act(x,y,z,r,title,fn,when){
  const a=ctx.action(x,y,z,r,title,fn);
  if(a&&when){const prev=a.when;a.when=()=>when()&&(!prev||prev())}
  actions.push({x,y,z,r,title,fn,when,a})
 }
 function sell(title,x,y,z,keys){
  const goods=keys.map((key,j)=>({key,x:(j-(keys.length-1)/2)*1.18,y:1.081,z:.036,scale:.962}));
  const fn=ctx.counter(title,x,y,z,0,goods);
  counters.push({title,x,y,z,goods});
  act(x,y,z+1.87,2.99,title+' · 挑选',fn)
 }
 const wall=(x,y,z,w,h,d,c,M=lime,B=m)=>{
  B.panel(x,y+h/2,z,w,h,d,c,M);box(x,z,w,d,y,y+h)
 };
 const pos=(p,y)=>[p[0],y,p[1]];
 function edge(a,b,y,h,w=.092,tag='wall'){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  box((a[0]+b[0])*.5,(a[1]+b[1])*.5,w,hypot(dx,dz)+.015,y,y+h,tag,Math.atan2(dx,dz))
 }
 function strip(B,a,b,y,h,c,M=plain){
  B.face(pos(a,y),pos(a,y+h),pos(b,y+h),pos(b,y),c,M)
 }
 function bar(B,a,b,w,c,M=metal,N=5){B.pole(a,b,w,c,M,N)}
 const ash=0xd3d1c9,plaster=dusk?0xe9e4db:0xeeeFEb,flint=dusk?0x85837f:0x91a0a5;
 const clear=i=>L[i+1]-L[i]-.403;
 const outer=typeof Veranda10==='undefined'?blue:Veranda10.glass(blue,{
  x:origin.x,z:origin.z,rx:22,rz:17.4,angle:rotation,low:baseY,high:baseY+deck,inn:true
 });
 function lip(i,x){
  const u=x/22;
  return dusk?15.66+(x<0?1.6:.74)*min(1,abs(x)/3.65)+.48*(i===1||i===3?1:0)+1.38*max(0,1-abs(x)/3.66):
    15.66+(1-u*u)*(2.43+.66*cos(u*PI*2+.53*i))
 }
 // Each glazed bay has an outer frame, separate sliding stiles and a pair
 // of sill channels. Rails are deliberately clear on both sides.
 function glassRun(a,b,y,h,spacing=2.36,rail=false){
  const dx=b[0]-a[0],dz=b[1]-a[1],w=hypot(dx,dz),n=Math.ceil(w/spacing);
  const u=dx/w,v=dz/w,p=(t,e=0)=>[a[0]+t*u+v*e,a[1]+t*v-u*e];
  edge(a,b,y,h,rail?.085:.133,rail?'rail':'wall');
  strip(m,a,b,y+.044,h-.081,rail?sky:0xb1cee1,rail?glass:outer);
  const cross=(B,Y,H,D,c,M,e=0)=>{
   // Rails abut the uprights. Only the four longitudinal faces are visible.
   const A=p(0,e-.5*D),B0=p(w,e-.5*D),C=p(w,e+.5*D),D0=p(0,e+.5*D);
   const lo=Y-.5*H,hi=Y+.5*H;
   strip(B,A,B0,lo,H,c,M);strip(B,C,D0,lo,H,c,M);
   for(const h of [lo,hi])B.face(pos(A,h),pos(B0,h),pos(C,h),pos(D0,h),c,M)
  };
  if(rail){
   strip(m,a,b,y,.093,trim,metal);
   cross(f,y+h-.028,.057,.073,trim,metal);
   strip(m,a,b,y+h-.05,.05,trim,metal);
   for(let j=0;j<=n;j++)strip(m,p(j*w/n-.019),p(j*w/n+.019),y,h,trim,metal);
   return
  }
  for(let k of sides){
   cross(m,k<0?y+.042:y+h-.046,k<0?.084:.092,.161,trim,metal);
   strip(f,p(0,k*.048),p(w,k*.048),y+.084,.014,brass,metal);
   strip(f,p(0,k*.051),p(w,k*.051),y+h-.115,.023,dark,metal)
  }
  for(let j=0;j<=n;j++){
   const t=j*w/n,E=!j||j===n,d=E?.046:.0275;
   for(const k of sides){
    strip(m,p(t-d,k*.0585),p(t+d,k*.0585),y,h,trim,metal);
    strip(m,p(t+d*k,-.0585),p(t+d*k,.0585),y,h,trim,metal)
   }
   if(!E)for(let k of sides)strip(f,p(t-.012,k*.06),p(t+.012,k*.06),y+.092,h-.197,brass,metal)
  }
 }
 // Narrow applied strips and thin stems need no cylinder end caps.
 function stroke(a,b,w,c,M=metal){
  const d=[w,0,0];
  if(Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])){d[0]=0;d[1]=w}
  const step=(v,k)=>v.map((x,i)=>x+k*d[i]);
  f.face(step(a,-1),step(a,1),step(b,1),step(b,-1),c,M)
 }
 // A perimeter with tangential corners, used for the furnishings and basins.
 function arc(B,x,y,z,w,h,d,c,M=stone,r=.24,n=3){
  r=min(r,w*.492,d*.492);
  const q=[];
  for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
   let a=(i+j/n)*PI/2;
   q.push([x+(i===0||i===3?1:-1)*(w*.5-r)+r*cos(a),z+(i<2?1:-1)*(d*.5-r)+r*sin(a)])
  }
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length];
   strip(B,a,b,y,h,c,M);
   if(!(i%2))B.face([x,y+h,z],pos(q[(i+2)%q.length],y+h),pos(b,y+h),pos(a,y+h),c,M)
  }
 }
 function vase(x,y,z,s,seed=5,bloom=true,B=f){
  const size=s*.274;
  B.disc(x,y+size,z,size,size*2,seed%2?bone:trim,stone,10);
  B.disc(x,y+size*1.78,z,size*1.016,s*.041,brass,metal,10);
  sprig(B,x,y+size*2,z,s,seed,bloom)
 }
 // The garden shares two indexed meshes. Curvature is sampled along each
 // leaf. The tint falls off towards the shaded joints and changes by whorl.
 function planting(B){
  const vertices=[],shades=[],indices=[],veins=[],colour=new T.Color();
  function vertex(x,y,z,c,t,u,v){
   vertices.push(x,y,z);colour.set(c).multiplyScalar(t);
   veins.push(Math.round((.001+.997*u)*65535),Math.round((.5+.49*v)*65535));
   shades.push(colour.r,colour.g,colour.b);return vertices.length/3-1
  }
  function close(){
   if(!vertices.length||!B.parent)return;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   g.setAttribute('color',new T.Uint8BufferAttribute(shades.map(t=>Math.round(255*Math.min(1,t))),3,true));
   g.setAttribute('uv',new T.Uint16BufferAttribute(veins,2,true));
   g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();partial9.compress?.(g);
   const frond=typeof archipelagoPlants!=='undefined'?archipelagoPlants.shrub:plain;
   R8.draw(B.parent,g,frond,'园庭 · 植叶',false);
   vertices.length=shades.length=indices.length=veins.length=0
  }
  return {vertex,close,tri:(a,b,c)=>indices.push(a,b,c)}
 }
 const leafwork=planting(f);
 const sage=[0x667d53,0x456553,0x7a8d5b,0x5a7253,0x597f65],pine=[0x41634b,0x52734c,0x4c7252,0x385846,0x50785d];
 // Queue woody sprays for the shared cut-leaf atlas. No solid blobs
 // under the leaves, so even the edge of a sapling transmits sunlight.
 const plantingList=[];
 function clump(x,y,z,w,h,d,seed,tones=pine,major=false){
    plantingList.push({x,y,z,w,h,d,seed,tree:tones===pine,major})
 }
 function blades(x,y,z,s,seed,n=9,tree=false){
  const tones=tree?pine:sage;
  for(let j=0;j<n;j++){
   const a=seed+2.39996*j,u=sin(a),v=cos(a),c=tones[abs(j+seed)%5];
   const e=hash(j,seed+413),r=s*(.328+.396*e),h=s*(.423+.461*hash(seed+71,j));
   const width=s*(tree?.059:.046+.049*hash(seed,j+14));
   const p=(t,b)=>{
    // The first vertex belongs to the printed stem endpoint. Ease the
    // lateral shift in along the blade so small sprays cannot float.
    const offset=tree?1-(1-t)**3:0;
    const reach=r*(tree?.3*offset+t*1.137:t),drop=tree?.612:.061;
    const span=width*max(0,sin(PI*t))**.73*(.97-.076*cos(j));
    const perp=b*span+width*.46*sin(t*3.1+j)*t;
    const curl=span*(b*.41*sin(3.56*t+j)-.34*abs(b));
    return leafwork.vertex(x+reach*u+perp*v,
      y+h*(.284*offset+t*(1.563-1.125*t-drop)+.082*sin(t*4+j)*t)+curl,
      z+reach*v-perp*u,c,(tree?.633:.478)+.629*t+.043*b,t,b)
   };
   // Share the smooth midrib and join the two flanks at a single tip.
   // Winding is consistent across the whole blade, including its neck.
   // Small buds and tree crowns retain the six-triangle footprint.
   // Reserve the curved spine for freestanding lobby specimens.
   if(tree||s<1.18){
    let l=p(0,0),q=l;
    for(let k=1;k<4;k++){
     const t=k*.25,a=p(t,-1),b=p(t,1);
     leafwork.tri(l,a,b);if(k>1)leafwork.tri(l,b,q);
     l=a;q=b
    }
    leafwork.tri(l,p(1,0),q);continue
   }
   const bands=5;
   let spine=p(0,0),l=spine,q=spine;
   for(let k=1;k<bands;k++){
    const t=k/bands,a=p(t,-1),m=p(t,0),b=p(t,1);
    if(k>1){leafwork.tri(l,a,spine);leafwork.tri(spine,b,q)}
    leafwork.tri(spine,a,m);leafwork.tri(spine,m,b);
    l=a;q=b;spine=m
   }
   const tip=p(1,0);leafwork.tri(l,tip,spine);leafwork.tri(spine,tip,q)
  }
 }
 function foliage(x,y,z,s,seed){
  clump(x,y+s*.197,z,s*.446,s*.319,s*.375,seed,sage);
  blades(x,y+s*.297,z,s*1.227,seed,8)
 }
 function crown(x,y,z,s,seed){
  clump(x,y,z,s*.827,s*.459,s*.748,seed,pine,true);
  for(let i=0;i<3;i++){
   const a=seed+2.095*i,u=x+.496*s*sin(a),v=z+.406*s*cos(a),h=y+s*(.081+.187*hash(i+27,seed));
   clump(u,h,v,s*.508,s*.266,s*.421,seed+3*i+1);
   blades(u,h+.054*s,v,s*.754,seed+i,10,true)
  }
 }
 function sprig(B,x,y,z,s,seed,flower,n=10){
  blades(x,y,z,s,seed,n);
  if(flower)for(let i=0;i<2;i++){
   const a=seed+i*2.399,p=[x+.212*s*sin(a),y+s*(.631+.15*i),z+.268*s*cos(a)];
   bar(f,[x,y,z],p,.006*s,0x4e7656,plain,4);
   for(let j=0;j<5;j++){
    const t=a+tau*j/5,q=(l,w,h)=>[p[0]+s*(l*cos(t)+w*sin(t)),p[1]+s*h,p[2]+s*(l*sin(t)-w*cos(t))];
    f.face(p,q(.066,.037,.041),q(.118,.012,.059),q(.069,-.036,.038),j===1?0xe9ceb1:milk,plain)
   }
  }
 }
 function tree(x,y,z,s,seed){
  const base=y+.509;
  arc(m,x,y,z,2.121,.462,1.871,ash,stone,.813);
  arc(m,x,y+.462,z,1.937,.047,1.681,0x635948,plain,.768);
  box(x,z,2.111,1.852,y,y+1.05);
  const end=[x+.117,y+1.723*s,z-.126];
  bar(m,[x,base,z],end,.071,umber,ipe,6);
  for(let i=0;i<4;i++){
   const a=2.399*i+seed,q=[x+.692*s*cos(a),y+(1.726+.814*hash(seed,i))*s,z+.589*s*sin(a)];
   bar(m,[x+.081,y+s*(1.241+.1*i),z-.089],q,.036,umber,ipe,4);
   if(i===0||i===2)crown(...q,s*.859,seed+i);
   else{clump(...q,.588*s,.391*s,.588*s,seed+i,pine,true);blades(q[0],q[1]+s*.193,q[2],s*.936,i+seed,12,true)}
  }
  for(let j=0;j<4;j++){
   const a=seed+1.571*j;
   blades(x+.453*sin(a),base,z+.374*cos(a),.867,seed+j,8)
  }
 }
 function pendant(x,y,z,top,s){
  bar(f,[x,y,z],[x,top,z],.012,brass);
  for(let i=0;i<14;i++){
   const p=(j,r,h)=>[x+s*r*sin(j*tau/14),y+s*h,z+s*r*cos(j*tau/14)];
   for(let [a,b,r,v] of [[0,.25,.488,1],[.25,.744,1,.754],[.744,.983,.754,.248]]){
    f.face(p(i,r,a),p(i,v,b),p(i+1,v,b),p(i+1,r,a),i%3===0?0xe4bb89:honey,light)
   }
   if(i%2===0)stroke(p(i,1.03,.244),p(i,.25,.996),.009,umber,ipe)
  }
  f.disc(x,y+.013,z,.481*s,.028,honey,light,14)
 }
 function rug(x,y,z,w,d,c){
  f.panel(x,y+.004,z,w,.005,d,c,wool);
  for(let k of sides)for(let j of [.066,.139])f.panel(x,y+.007,z+k*(d/2-j),w-.088,.002,.021,bone,wool)
 }
 function bench(x,y,z,w,c,dir=1){
  arc(f,x,y+.021,z,w-.21,.121,.907,dark,ipe,.111);
  arc(f,x,y+.083,z,w,.241,1.117,umber,ipe);
  arc(f,x,y+.314,z,w+.037,.221,1.051,c,wool);
  arc(f,x,y+.45,z-dir*.417,w,.593,.223,c,wool,.098);
  for(let k of sides){
   arc(f,x+k*(w/2-.111),y+.265,z,.218,.462,1.019,c,wool,.092);
   f.panel(x+k*(w/2-.588),y+.769,z-dir*.126,.526,.501,.173,k>0?tint:accent,wool,0,[-dir*.222,.124*k,.121*k])
  }
  box(x,z,w,1.089,y,y+1.033,'seat')
 }
 function table(x,y,z,w=1.623){
  arc(f,x,y+.019,z,w*.744,.396,.763,cedar,oak);
  arc(f,x,y+.411,z,w,.104,.872,bone,stone,.40);
  vase(x+.391,y+.515,z,.325,7);
  for(let j=0;j<3;j++)f.panel(x-.264,y+.536+j*.042,z,.471,.04,.309,[trim,milk,brass][j],wool,0,[0,j*.08,0]);
  box(x,z,w,.842,y,y+.554,'seat')
 }
 function sit(title,x,y,z,tx,ty,tz,angle=61){
  const start=at(x,y,z),goal=at(tx,ty,tz),s={kind:'rest9',title,pad:true,exit:{...P},buttons:[
   ['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(title)]]};
  const a=Math.atan2(goal.x-start.x,start.z-goal.z),tilt=Math.atan2(goal.y-start.y,hypot(goal.x-start.x,goal.z-start.z));
  s.tick=(dt,j)=>{s.pan+=dt*j.h;s.tilt=max(-1.17,min(1.14,s.tilt+dt*j.v));Trips.status(title,'拖动环顾 · 空格拍照 · E 起身')};
  s.lens=t=>Trips.camera(start.x,start.y+.006*sin(t*1.593),start.z,a+s.pan,tilt+s.tilt,angle);
  Trips.begin(s)
 }
 // Single sheet per storey. The lobby axes and stair void are real openings.
 function plate(i){
  const y=L[i],h=.403,reg=ctx.skin(h),end=15.21;
  const quad=(a,b,c,d)=>{
   reg(a,b,c,d);m.face(a,b,c,d,dusk?0xf0e6d7:0xeeeae3,boards);
   const lower=p=>[p[0],y-h,p[2]];
   m.face(lower(a),lower(d),lower(c),lower(b),dusk?0xefe6dc:0xf6f4ee,lime)
  };
  function flat(x0,x1,z0,z1){
   quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0])
  }

  flat(-22,22,-11.19,end);flat(-22,22,-17.4,-16.41);
  flat(-22,-15.69,-16.41,-11.19);flat(-7.91,22,-16.41,-11.19);
  // The curve belongs to the slab itself, including its collision skin.
  const line=x=>lip(i,x);
  for(let j=0;j<24;j++){
   const x=-22+44*j/24,u=x+44/24,a=[x,line(x)],b=[u,line(u)];
   quad([x,y,end],pos(a,y),pos(b,y),[u,y,end]);
   strip(m,a,b,y-h,h,dusk?ash:milk,stone);
   strip(m,[x,a[1]+.009],[u,b[1]+.009],y-.358,.033,trim,metal);
   strip(far,a,b,y-h,h,dusk?ash:milk);
   far.face([x,y,-17.4],pos(a,y),pos(b,y),[u,y,-17.4],bone);
   if(i===4||i===3){
    strip(m,a,b,y,1.14,sky,glass);strip(m,a,b,y+1.136,.069,brass,metal);edge(a,b,y,1.204,.101,'rail')
   }
  }
  for(let k of sides){
   strip(m,[22*k,-17.4],[22*k,line(22*k)],y-h,h,dusk?ash:milk,stone);
   strip(far,[22*k,-17.4],[22*k,line(22*k)],y-h,h,dusk?ash:milk);
   if(i===4)glassRun([22*k,-17.38],[22*k,line(22*k)],y,1.21,2.91,true)
  }
  strip(m,[-22,-17.4],[22,-17.4],y-h,h,dusk?ash:milk,stone);
  strip(far,[-22,-17.4],[22,-17.4],y-h,h,dusk?ash:milk);
  if(i===4)glassRun([-22,-17.36],[22,-17.36],y,1.21,3.16,true);
  if(i===3)for(const k of sides)glassRun([22*k,12.38],[22*k,line(22*k)],y,1.21,2.91,true);
  if(i===1||i===2)for(let k of sides){
   glassRun([k*20.62,15.041],[k*2.82,15.041],y,1.193,2.98,true);
   glassRun([k*2.82,15.041],[0,15.041],y,1.193,2.98,true)
  }
 }
 function stairs(i){
  const base=L[i],H=L[i+1]-base,n=Math.ceil(H/.357),dh=H/(2*n),step=5.28/n,x0=-7.91,x1=x0-5.28;
  // The landing and each tread keep their underside. No floor through a stair.
  const rise=(u,z,y,w,d,t=.189)=>{
   m.panel(u,y-t/2,z,w,t,d,bone,stone);
   box(u,z,w,d,y-t,y,'slab')
  };
  rise((x1-15.69)/2,-13.8,base+H/2,x1+15.69,5.22,.281);
  for(let k=0;k<2;k++){
   const z=k?-12.612:-14.988,sign=k?1:-1,start=k?x1:x0,y=base+k*H/2;
   for(let j=0;j<n;j++){
    const x=start+sign*(j+.5)*step,h=y+(j+1)*dh;
    rise(x,z,h,step+.004,2.358);
    f.panel(x-sign*(step*.5-.036),h+.004,z,.027,.012,2.336,brass,metal)
   }
   for(let side of sides){
    const v=z+1.165*side,end=start+5.28*sign;
    const point=(t,h)=>[start+(end-start)*t,y+H*t/2+h,v];
    m.face(point(0,.062),point(0,1.131),point(1,1.131),point(1,.062),sky,glass);
    bar(f,point(0,1.112),point(1,1.112),.036,brass);
    for(let t=0;t<5;t++){
     const a=point(t/5,-.18),b=point((t+1)/5,1.13);
     box((a[0]+b[0])*.5,v,1.056,.073,a[1],b[1],'rail')
    }
   }
  }
  for(const y of [base+H/2,base+H]){
   glassRun([-15.666,-16.371],[-15.666,-11.248],y,1.114,3,true);
   for(let z of [-16.369,-11.236])glassRun([-15.66,z],[y===base+H?x0:x1,z],y,1.115,3,true)
  }
  if(i===3)glassRun([-7.914,-16.368],[-7.914,-13.834],deck,1.124,2.6,true);
 }
 function liftHall(i){
  const y=L[i],x=5,z=-15.43,h=i===4?3.58:clear(i);
  wall(x,y,z,4.196,h,1.839,dark,ipe);
  for(let side of sides){
   m.panel(x+side*.539,y+1.329,z+.96,1.059,2.658,.075,brass,metal);
   m.panel(x+side*1.107,y+1.366,z+1.018,.071,2.73,.1,honey,light);
   f.panel(x+side*.913,y+1.329,z+1.009,.016,2.64,.013,umber,metal)
  }
  f.panel(x+1.41,y+1.325,z+1.017,.215,.448,.058,trim,metal);
  for(let side of sides)f.panel(x+1.41,y+1.334+side*.079,z+1.052,.087,.036,.019,honey,light);
  digits(x,y+2.911,z+1.023,String(i+1),1,.51);
  act(5,y,-12.7,2.587,name+' · 观景电梯',lift)
 }
 // Small seven-segment brass room numbers, readable on the jamb without
 // reserving a texture or an object per room.
 function digits(x,y,z,value,dir,scale=1){
  const bits=[63,6,91,79,102,109,125,7,127,111];
  for(let i=0;i<value.length;i++){
   const u=x+(i-(value.length-1)/2)*scale*.232*dir;
   for(let j=0;j<7;j++){
    if(!(bits[+value[i]]&(1<<j)))continue;
    const [a,b]=[[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]][j];
    f.panel(u+a*.074*scale*dir,y+b*.151*scale,z,a?.022*scale:.158*scale,a?.144*scale:.022*scale,.016,honey,light)
   }
  }
 }
 function occupancy(r){
  const card=Citizen.profile?.hotel;
  return !!r&&card?.id===id&&+card.room===r.n&&card.until>Citizen.now()
 }
 function roomHere(x=P.x,y=P.y,z=P.z){
  if(y<levels[1]-.047||y>=levels[3]-.047||abs(x-origin.x)>27||abs(z-origin.z)>27)return null;
  const [u,v]=local(x,z);
  if(v< -7.155||v>15.075||abs(u)<2.78||abs(u)>20.64)return null;
  return rooms[(y>=levels[2]-.047?2:0)+(u>0?1:0)]||null
 }
 function allowedAt(x,y,z){const r=roomHere(x,y,z);return !r||occupancy(r)}
 const front=wp(0,0,5.123,0,-.006),landing=i=>wp(5,L[i],-12.7,PI);
 function go(p,check){
  const v=safeSite(p.x,p.z,p.y,false,1.972,state.peer);
  if(!v||abs(v.y-p.y)>.233||check&&!check(v)){toast('门前有人，请稍等一下。');return false}
  if(Trips.active)Trips.leave(true);
  if(state.modal)closeSheet();
  clearKeys();state.ride=null;state.nav='';place(v.x,v.z,p.yaw,p.pitch,v.y);miniTime=-1000;optics.reset();return true
 }
 function visit(){return go(front)}
 function enterHotel(hotel,n=1){
  const r=hotel===id?rooms[+n-1]:null;
  if(!occupancy(r)){toast('请在一楼前台领取这间客房的房卡。');return false}
  return go(r.arrival,p=>occupancy(r)&&roomHere(p.x,p.y,p.z)===r)
 }
 function ride(i,r=null){
  const p=landing(i);
  return Lift10.ride({id,title:name,levels,to:i+1,x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,half:1.044,depth:1.723,clearance:5.83,allow:r?()=>occupancy(r):undefined})
 }
 function lift(){
  const titles=['前台与早餐厅','201 · 202','301 · 302',dusk?'香茶与藏书':'风物小店与读书角',dusk?'晖庭屋顶':'望潮露台'];
  const list=L.map((y,i)=>[i+1+'F　'+titles[i],abs(P.y-levels[i])<.83?'所在楼层':i===1||i===2?'公共走廊，房卡开门':'乘电梯前往',()=>ride(i),abs(P.y-levels[i])<.83]);
  const mine=rooms.find(occupancy);
  if(mine)list.unshift(['房卡　'+mine.code,'乘梯到房间所在楼层',()=>ride(mine.floor-1,mine),true]);
  Trips.pick(name+' · 观景电梯','出梯后沿走廊前行。西侧楼梯也可通往各层。',list)
 }
 function roomMenu(r){
  if(!occupancy(r)||roomHere()!==r)return;
  Trips.pick(r.label,'房卡生效期间可在此休息，离开时移门自动上锁。',[
   ['上床休息','恢复体力与饱腹',()=>Life9.service('sleep'),true],
   [r.closed?'拉开卧室窗帘':'合上卧室窗帘','调节采光，阳台通道保持畅通',()=>{if(occupancy(r))r.closed=!r.closed}],
   ['临窗小坐','环顾阳台，空格留影',()=>sit(r.label,r.u+4.29,r.base+1.31,4.21,r.u+1.71,r.base+1.244,16)],
   ['房卡与退房','查看有效期或办理退房',()=>Life9.service(id)],
   ['回前台','回到一楼',visit]
  ])
 }
 // The four moving leaves share one finished geometry. No door is removed
 // from the collision grid, including when its guest or stay changes.
 let doorsBatch=null,veils=null,rightDrapes=null;
 const temp=new T.Matrix4();
 function sync(r){
  const i=r.n-1,x=r.u,y=r.base;
  temp.makeTranslation(x-r.slide,y,-7.2);doorsBatch.setMatrixAt(i,temp);
  const gathering=1-.731*r.draw;
  // The bedroom drape never crosses the centre opening of the loggia.
  temp.makeScale(gathering,1,1);temp.setPosition(x-7.072,y,11.248);veils.setMatrixAt(i,temp);
  doorsBatch.instanceMatrix.needsUpdate=veils.instanceMatrix.needsUpdate=true
 }
 function batch(g,title,count=4){
  const result=new T.InstancedMesh(g.geometry,g.material,count);
  result.name=name+' · '+title;result.frustumCulled=false;
  result.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(result);return result
 }
 // Sewn waves share smooth normals at every bend. The lower hem has
 // enough slack to drop further between the pleats. It clears the floor
 // and the nearest face of the balcony pull, even fully gathered.
 function drape(width,count,taut,seed){
    const p=[],c=[],index=[],nx=count*9;
    const rows=[0,.005,.011,.032,.039,.113,.23,.37,.52,.68,.82,.91,.966,.973,.991,1];
    const colour=new T.Color(),body=dusk?0xe6d4be:0xe6e4dc,hem=dusk?0xd1b698:0xc6ceca;
    for(let j=0;j<rows.length;j++)for(let i=0;i<=nx;i++){
       const u=i/nx,v=rows[j],a=u*count,fall=(1-v)**2;
       const phase=tau*(a+.086*sin(1.613*a+seed)+.059*cos(2.59*a+2.37*v)
          +.067*fall*sin(1.891*a+2.03*v+seed)+.031*sin(5.81*v-1.409*a));
       const pinch=phase+(.16+.257*v)*sin(phase);
       const reach=(.087+.007*taut-.018*fall)*(.903+.081*sin(a*1.285+seed));
       const furl=sin(pinch);
       const x=u*width+sin(PI*u)*(.041*fall*sin(1.694*a+v+seed)+.013*sin(phase));
       const y=.025+2.918*v+fall*(.0131*cos(phase-.071)+.009*sin(1.378*a+seed));
       const z=reach*furl+.027*sin(2.191*a+seed+4.061*v)*fall+.008*sin(7.032*v+.793*a);
       p.push(x,y,z);
       const occluded=.897+.095*furl-.111*max(0,-furl)**2+.042*cos(phase*.537+seed);
       colour.set(v<=.011||v>=.991||i===0||i===nx?hem:body);
       const line=(j===3||j===12)?.816:1;
       colour.multiplyScalar(line*occluded*(.853+.147*fade(v*6))*(1-.124*fade((v-.911)*11)));
       c.push(colour.r,colour.g,colour.b);
       if(j&&i){
          const d=j*(nx+1)+i;
          index.push(d-nx-2,d-nx-1,d,d-nx-2,d,d-1)
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Uint8BufferAttribute(c.map(q=>Math.round(linear(q)*255)),3,true));
    // Reuse exact seam samples for distant folds. Draw only one range;
    // compute normals before appending the sparser index strips.
    g.setIndex(index);g.computeVertexNormals();
    const bands=[[0,index.length]];
    for(const [part,vertical] of [[7,[0,1,3,4,6,8,10,12,13,15]],[5,[0,3,5,8,12,15]],[4,[0,4,8,15]]]){
       const start=index.length;
       const id=(i,j)=>vertical[j]*(nx+1)+Math.round(i*9/part);
       for(let j=1;j<vertical.length;j++)for(let i=1;i<=count*part;i++){
          const a=id(i-1,j-1),b=id(i,j-1),c=id(i,j),d=id(i-1,j);
          index.push(a,b,c,a,c,d)
       }
       bands.push([start,index.length-start])
    }
    g.setIndex(index);g.userData.drapeBands=bands;g.setDrawRange(...bands[0]);
    g.computeBoundingBox();g.computeBoundingSphere();partial9.compress?.(g);
    return {geometry:g,material:wool}
 }
 // Outer fixed panes and moving inner leaves are separated in depth.
 // All jambs, stiles, catches and glass travel on the same two matrices.
 const railZ=11.526,centreX=.504,shiftX=1.081;
 let veranda=[];
 function framedLeaf(){
    const holder=new T.Group(),b=R8.model(holder,false);
    b.face([-.466,.102,0],[.466,.102,0],[.466,2.719,0],[-.466,2.719,0],0xd3e4ec,outer);
    for(const k of sides){
       b.panel(k*.482,1.405,0,.044,2.732,.056,trim,metal);
       b.panel(k*.451,1.405,0,.005,2.686,.046,brass,metal);
       b.panel(-.387,1.114,k*.071,.024,.485,.024,brass,metal);
       for(const y of [.901,1.327])b.panel(-.387,y,k*.041,.026,.022,.065,brass,metal)
    }
    for(const y of [.069,2.736])b.panel(0,y,0,.921,.072,.054,trim,metal);
    // Matte etched safety marks on the moving glass only.
    for(let i=0;i<6;i++)b.panel(-.29+.118*i,1.02,.002,.042,.007,.002,0xb7ccce,plain);
    b.end();
    return holder.children.map(g=>{
       const mesh=batch(g,g.material===outer?'阳台滑门 · 玻璃':'阳台滑门 · 边框',8);
       mesh.userData.loggiaLeaf=true;
       return mesh
    })
 }
 function balcony(r){
    const x=r.u,y=r.base;
    if(!veranda.length)veranda=framedLeaf();
    const sideWidth=dusk?2.882:2.162;
    temp.makeTranslation(x+7.038-sideWidth,y,11.248);
    rightDrapes.setMatrixAt(r.n-1,temp);
    rightDrapes.instanceMatrix.needsUpdate=true;
    // Twin grooves in one flush saddle and a recessed powered head track.
    f.panel(x,y+.011,railZ,4.327,.022,.187,trim,metal);
    f.panel(x,y+2.793,railZ,4.336,.049,.204,trim,metal);
    for(const k of sides){
       f.panel(x,y+.024,railZ+k*.034,4.316,.005,.009,brass,metal);
       f.panel(x,y+2.775,railZ+k*.089,4.308,.007,.007,brass,metal);
       f.panel(x+k*.992,y+1.406,11.731,.091,2.812,.132,trim,metal);
       // A transparent guard keeps a player's shoulder and feet out of
       // the parking pocket. The entire moving pull sits behind this face.
       const inner=x+k*.977,outer=x+k*2.159;
       strip(f,[inner,11.393],[outer,11.393],y+.038,2.721,0xdbebe9,glass);
       f.panel(outer,y+1.391,11.463,.042,2.738,.169,trim,metal);
       f.panel(inner,y+1.391,11.393,.018,2.738,.023,brass,metal);
       f.panel((inner+outer)*.5,y+.089,11.391,1.182,.118,.029,trim,metal);
       box(x+k*1.568,11.558,1.182,.347,y,y+2.795,'glass')
    }
    // Insert the full swept envelope once in the spatial grid. The live
    // narrow-phase footprint is the leaf and its two matching pull bars.
    r.patio={open:0,angle:0,dwell:0,leaves:[],grips:[]};
    function collider(k,d,h,end){
       const b=box(x+k*1.05,railZ,2.118,d,y+h,y+end,'glass');
       return b||((typeof bounds!=='undefined')?bounds[bounds.length-1]:null)
    }
    for(const k of sides){
       const b=collider(k,.057,.021,2.78),h=collider(k,.171,.851,1.366);
       if(b)b.w=.504;
       if(h)h.w=.015;
       r.patio.leaves.push(b);r.patio.grips.push(h)
    }
    positionPatio(r)
 }
 function positionPatio(r){
    const p=r.patio;
    for(let i=0;i<2;i++){
       const k=sides[i],centre=centreX+shiftX*p.open;
       temp.makeRotationY(k<0?PI:0);temp.setPosition(r.u+k*centre,r.base,railZ);
       for(const m of veranda)m.setMatrixAt(2*(r.n-1)+i,temp);
       const a=p.leaves[i],b=p.grips[i];
       if(a&&b){
          a.x=r.x+k*unitX.x*centre+unitZ.x*railZ;
          a.z=r.z+k*unitX.z*centre+unitZ.z*railZ;
          b.x=a.x-k*unitX.x*.387;b.z=a.z-k*unitX.z*.387
       }
    }
    for(const m of veranda)m.instanceMatrix.needsUpdate=true
 }
 function advancePatio(r,mine,dt){
    const p=r.patio,dx=P.x-r.x,dz=P.z-r.z;
    const across=abs(dx*unitX.x+dz*unitX.z),dist=abs(dx*unitZ.x+dz*unitZ.z-railZ);
    const h=P.y-r.y;
    const lead=state.travel||state.airborne?7.98:3.912;
    const nearby=mine&&h>-.216&&h<2.81&&across<1.737&&dist<lead;
    if(nearby)p.dwell=.641;
    else p.dwell=max(0,p.dwell-dt);
    if(!mine)p.dwell=0;
    const move=p.dwell>0;
    if(move?p.open===1:p.open===0)return;
    p.angle=linear(p.angle+(move?dt/.431:-dt/.723));
    // Emergency clearance if a coalesced input frame arrives very close.
    if(nearby)p.angle=max(p.angle,linear((lead-dist)/(lead-.766)));
    p.open=fade(p.angle);positionPatio(r)
 }
 function door(r){
  const x=r.u,y=r.base,z=-7.2;
  for(let side of sides){
   wall(x+side*4.994,y,z,7.908,H-.403,.331,side===-1?cedar:bone,side===-1?oak:stone);
   f.panel(x+side*1.08,y+1.284,z,.09,2.568,.397,brass,metal);
   f.panel(x+side*1.076,y+1.325,z-.207,.018,2.448,.011,honey,light)
  }
  wall(x,y+2.534,z,2.11,H-2.937,.329,bone,stone);
  f.panel(x,y+2.554,z,2.24,.065,.397,trim,metal);
  f.panel(x+1.826,y+1.766,z-.184,1.109,.535,.046,dark,metal);
  digits(x+1.826,y+1.763,z-.216,r.code,-1);
  f.panel(x+1.608,y+1.241,z-.182,.218,.28,.069,dark,metal);
  f.panel(x+1.608,y+1.27,z-.225,.147,.037,.017,honey,light);
  if(!doorsBatch){
   const holder=new T.Group(),b=R8.model(holder,false);
   b.panel(0,1.258,0,2.103,2.516,.084,cedar,oak);
   for(let k of sides){
    b.panel(.717,1.281,k*.077,.044,.594,.066,brass,oak);
    for(let j of [-1,1])b.panel(j*.884,1.251,k*.046,.02,2.457,.016,brass,oak)
   }
   b.end();doorsBatch=batch(holder.children[0],'房卡移门');
   veils=batch(drape(6.021,14,false,dusk?2:5),'夹绢窗帘');
   rightDrapes=batch(drape(dusk?2.882:2.162,dusk?8:6,true,dusk?6:9),'起居边帘')
  }
  balcony(r);
  r.closed=true;r.draw=0;r.slide=0;sync(r);
  r.lock=box(x,z,2.12,.214,y,y+3.075,'innKey10');
  // Hosts which forward only the side effect still insert this same OBB.
  if(!r.lock&&typeof bounds!=='undefined'&&bounds[bounds.length-1]?.kind==='innKey10')r.lock=bounds[bounds.length-1];
  act(x,y,z-1.284,1.892,'房卡 · '+r.label,()=>enterHotel(id,r.n),()=>!roomHere())
 }

 function doors(t,dt){
  if(abs(P.x-origin.x)>39||abs(P.z-origin.z)>39){
   if(!rooms.some(r=>r.slide>.0001||r.draw>.0001||r.patio.open>0))return
  }
  let eject=roomHere();
  const gain=1-Math.exp(-13.1*dt);
  for(const r of rooms){
   const mine=occupancy(r),open=mine&&abs(P.y-r.y)<2.024&&hypot(P.x-r.x,P.z-r.z+7.2)<3.26;
   advancePatio(r,mine,dt);
   if(!mine&&r.lock.top<r.y+.02&&P.y<r.y+3.075&&P.y+bodyHeight>r.y+.01&&hit(r.lock,P.x,P.z,bodyRadius))eject=r;
   if(!mine)r.closed=true;
   const d=open?2.165:0,target=r.closed?0:1;
   if(r.slide!==d||r.draw!==target){
    r.slide=abs(d-r.slide)<.0001?d:r.slide+(d-r.slide)*gain;
    r.draw=abs(target-r.draw)<.0001?target:r.draw+(target-r.draw)*(1-Math.exp(-4.89*dt));
    sync(r)
   }
   r.lock.top=r.y+(mine&&r.slide>1.81?.001:3.075)
  }
  if(eject&&!occupancy(eject)){
   if(!visit()&&!go(landing(0)))go(wp(0,0,21.4));
   toast('房卡已失效，欢迎回到'+name+'大堂。')
  }
 }
 // One indexed cloth surface per suite. The host culls these with the
 // close furnishings; a second distance test limits the higher stitch count.
 // No new bitmap is needed. The existing cotton finish gets a woven border
 // in the same UV domain as the folds, so it also wraps over the bed edge.
 const cotton=R8.finish(name+' · 精梳棉麻',islandTextures.fabric,[1.95,1.75,1.91],2.716,.079,16,0x211e1a,.89);
 const weave=cotton.onBeforeCompile;
 cotton.onBeforeCompile=(shader,...args)=>{
   weave.call(cotton,shader,...args);
   shader.vertexShader='attribute vec3 stitch10;varying vec3 cloth10;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\n cloth10=stitch10;');
   shader.fragmentShader='varying vec3 cloth10;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       vec2 linenUV=cloth10.xy;
       float clothID=floor(cloth10.z*8.+.5);
       vec2 stitchRate=fwidth(linenUV);
       vec2 stitchWave=(millP.xz+millP.y*vec2(.67,.43))*vec2(141.,158.);
       float stitchFit=1.-smoothstep(.11,.64,max(fwidth(stitchWave.x),fwidth(stitchWave.y)));
       float crossThread=sin(6.28318*stitchWave.x)*cos(6.28318*stitchWave.y);
       diffuseColor.rgb*=1.+.104*crossThread*stitchFit;
       vec3 threadA=${dusk?'vec3(.64,.444,.227)':'vec3(.652,.598,.436)'};
       vec3 threadB=${dusk?'vec3(.164,.076,.046)':'vec3(.034,.121,.137)'};
       if(clothID>.5&&clothID<3.5){
         // Selvedge stripes and short herringbone stitches, anti-aliased
         // across one projected pixel. Never shimmer at grazing angles.
         float along=clothID<1.5?linenUV.y:linenUV.x;
         float fold=min(along,1.-along);
         float width=min(.056,max(.0028,clothID<1.5?stitchRate.y:stitchRate.x));
         float rail=1.-smoothstep(.006,.011+width,abs(fold-.072));
         float selvedge=1.-smoothstep(.004,.009+width,abs(fold-.117));
         vec2 stria=linenUV*vec2(31.,18.);
         float dash=sin(6.28318*(stria.y+abs(fract(stria.x)-.5)));
         float level=1.-smoothstep(.1,.47,max(stitchRate.x*31.,stitchRate.y*18.));
         if(clothID<2.5){
            float intro=clothID>1.5?1.-smoothstep(.13,.174,fold):1.;
            diffuseColor.rgb*=1.+dash*level*.13;
            diffuseColor.rgb=mix(diffuseColor.rgb,threadA,.68*max(rail,selvedge)*intro);
            if(clothID>1.5){
              vec2 a=abs(fract(linenUV*vec2(5.,4.)+.5)-.5);
              float crest=1.-smoothstep(.019,.037+width,abs(dot(a,vec2(1.))-.302));
              diffuseColor.rgb=mix(diffuseColor.rgb,threadA,crest*level*.338);
            }
         }else{
            vec2 ed=min(linenUV,1.-linenUV);
            float edge=min(ed.x,ed.y),pad=max(.00087,max(stitchRate.x,stitchRate.y));
            float twin=max(1.-smoothstep(.001,.0018+pad,abs(edge-.033)),
                           1.-smoothstep(.001,.002+pad,abs(edge-.074)));
            float hem=1.-smoothstep(.008,.009+pad,abs(edge-.048));
            vec2 d=abs(fract(linenUV*vec2(24.,22.))-.5);
            float rhombus=1.-smoothstep(.036,.051+pad*8.,abs(d.x+d.y-.38));
            float strand=1.-smoothstep(.003,.005+pad,abs(edge-.063));
            float zone=1.-smoothstep(.071,.079,edge);
            float coarse=sin(6.28318*(linenUV.y*39.+.64*abs(fract(linenUV.x*19.)-.5)));
            diffuseColor.rgb*=.966+.09*dash*level+.046*coarse+.052*rhombus;
            diffuseColor.rgb=mix(diffuseColor.rgb,threadB,.491*twin+.173*hem);
            diffuseColor.rgb=mix(diffuseColor.rgb,threadA,.39*rhombus*zone+.57*strand);
         }
       }
     `)
 };
 cotton.customProgramCacheKey=()=>dusk?'inn10/textile/ibis':'inn10/textile/brisa';
 const textiles=R8.group('客房 · 床品与坐垫',group);
 const hue=new T.Color(),lerp=(a,b,t)=>a+(b-a)*t,sq=v=>v*v;
 const gauze=(v,c,r)=>Math.exp(-sq((v-c)/r));
 const linear=v=>max(0,min(1,v)),fade=v=>linear(v)**2*(3-2*linear(v));
 const cloth=(x,y,z,shade=1)=>[x,y,z,shade];
 // The seam is wrapped only for rings; the two sides of a pillow can have
 // different colours and tangent normals at their piping.
 function tailoring(r){
   const pos=[],shade=[],uv=[],ix=[],cuts=[];
   function grid(nx,ny,fn,dye,tag=0,reverse=true,loop=false){
     const start=pos.length/3,n=loop?nx:nx+1;
     for(let j=0;j<=ny;j++)for(let i=0;i<n;i++){
       const u=i/nx,v=j/ny,p=fn(u,v,i,j),k=start+j*n+i;
       pos.push(p[0],p[1],p[2]);
       hue.set(typeof dye==='function'?dye(u,v,i,j):dye).multiplyScalar(max(.083,p[3]??1));
       shade.push(hue.r,hue.g,hue.b);
       uv.push(Math.round(65535*linear(p[4]??u)),Math.round(65535*linear(p[5]??v)),Math.round(tag*65535/8));
       if(!j||(!i&&!loop))continue;
       const d=i?k-1:k+n-1,a=d-n,b=k-n;
       if(reverse)ix.push(a,k,b,a,d,k);else ix.push(a,b,k,a,k,d)
     }
     return start
   }
   function finish(){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
     g.setAttribute('color',new T.Uint8BufferAttribute(shade.map(v=>Math.round(linear(v)*255)),3,true));
     g.setAttribute('stitch10',new T.Uint16BufferAttribute(uv,3,true));
     g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
     partial9.compress?.(g);
     const mesh=R8.draw(textiles,g,cotton,r.label+' · 织物',false);
     mesh.userData.innEnds=cuts.concat(ix.length);
     const p=at(r.u,r.base+1.32,4.29);
     R8.visibility(mesh,p.x,p.y,p.z,38)
   }
   // A down-filled cushion with a narrow pressed edge, compressed lower
   // corners and asymmetric pinches running in from the stitched border.
   function cushion(x,bottom,z,w,h,d,dye,tilt,roll,seed,pattern=false,broad=false){
     const nx=broad?12:10,ny=broad?9:8,ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
     const first=pos.length/3;
     function half(u,v,s){
       const a=sin(PI*(u-.5)),b=sin(PI*(v-.5)),A=abs(a),B=abs(b);
       const swell=Math.pow(max(0,(1-a*a)*(1-b*b)),.425);
       const edge=sin(14.21*a+5.06*b+seed)*sq(B)+.641*sin(11*b-1.631*a+seed)*sq(A);
       const crease=(.54+.46*cos(12.74*a+seed))*gauze(B,.888,.096)+
         .653*gauze(A,.871,.134)*(.5+.5*sin(16*b+seed));
       const X=.5*w*a*(.937+.049*b*b+.014*sin(4.12*b+seed)*A);
       const Y=.5*h*b*(.944+.052*a*a)+.0073*edge;
       const Z=.5*d*s*(.024+.976*swell*(1-.175*crease))+.011*edge;
       const U=cr*X-sr*Y,V=sr*X+cr*Y;
       const col=(.794+.215*swell-.111*crease)*(.734+.266*fade((b+.984)/.756));
       return [x+U,V*ct+Z*st,z-V*st+Z*ct,col,u,v]
     }
     for(const s of sides)grid(nx,ny,(u,v)=>half(u,v,s),dye,pattern?2:0,s<0);
     // The two face boundaries coincide with the first and last rows of
     // this seam exactly. Fit the finished piece to its actual support.
     for(let axis=0;axis<2;axis++)for(const k of sides){
       grid(axis?ny:nx,2,(t,v)=>{
         const a=axis?(k+1)*.5:t,b=axis?t:(k+1)*.5,p=half(a,b,v*2-1);
         p[0]+=axis?k*.005*sin(PI*v):0;
         p[1]+=axis?0:k*.005*sin(PI*v);
         p[3]=.724+.153*sin(PI*v);return p
       },pattern?0xb9a282:0xc8bda9,0,axis?k>0:k<0)
     }
     let lo=Infinity;
     for(let i=first*3+1;i<pos.length;i+=3)lo=min(lo,pos[i]);
     const bound=bottom-.007;
     for(let i=first*3+1;i<pos.length;i+=3){
       const rise=pos[i]-lo;
       pos[i]=bound+rise*(.713+.287*fade(rise/.084))
     }
   }
   // Rounded upholstery is lofted through horizontal sections instead of
   // extruding a single polygon. A narrow welt casts a dark lower reveal.
   function pad(x,y,z,w,h,d,dye,r=.111,buttons=0){
     const count=20;
     const profile=[[.001,.82,.432],[.046,.246,.601],[.224,0,.871],[.659,0,.946],
       [.878,.136,.851],[.971,.476,.956],[1,.955,1]];
     const e=min(h*.326,.075,r*.813);
     const points=[];
     for(let i=0;i<4;i++){
       const sx=i===0||i===3?1:-1,sz=i<2?1:-1;
       const cx=sx*(w*.5-r),cz=sz*(d*.5-r);
       for(let j=0;j<=3;j++){
         const a=(i+j/3)*PI*.5;
         points.push([cx+r*cos(a),cz+r*sin(a),cos(a),sin(a)])
       }
       const a=(i+1)*PI*.5;
       points.push(i%2?[cx+r*cos(a),0,cos(a),sin(a)]:[0,cz+r*sin(a),cos(a),sin(a)])
     }
     const shape=(i,j)=>{
       const [X,Z,u,v]=points[i],[t,k,s]=profile[j];
       const shift=e*k;
       return cloth(x+X-shift*u,y+h*t,z+Z-shift*v,s)
     };
     grid(count,profile.length-1,(u,v,i,j)=>shape(i,j),dye,0,true,true);
     grid(count,1,(u,v,i)=>{
       const p=shape(i,3),q=points[i];
       p[0]+=.0041*q[2];p[2]+=.0041*q[3];p[1]+=.0083*(v-.5);p[3]=.657;return p
     },dye,0,true,true);
     const cap=grid(count,3,(u,v,i)=>{
       const p=shape(i,6),t=1-.984*v;
       let k=0;if(buttons)for(let j=0;j<buttons;j++){
          const X=lerp(-w*.31,w*.31,j/max(1,buttons-1));
          k+=gauze((p[0]-x)*t,X,.062)*gauze((p[2]-z)*t,0,.116)
       }
       return cloth(x+(p[0]-x)*t,p[1]+.019*sin(.5*PI*v)-.017*k,z+(p[2]-z)*t,1-.182*k)
     },dye,0,true,true)+count*3;
     const mid=pos.length/3;
     pos.push(x,y+h+.019,z);hue.set(dye);shade.push(hue.r,hue.g,hue.b);uv.push(32768,32768,0);
     for(let j=0;j<count;j++)ix.push(mid,cap+(j+1)%count,cap+j)
   }
   function turn(x,z,a,fn){
      const first=pos.length,c=cos(a),s=sin(a);
      fn();
      for(let j=first;j<pos.length;j+=3){
         const dx=pos[j]-x,dz=pos[j+2]-z;
         pos[j]=x+dx*c+s*dz;pos[j+2]=z+dz*c-s*dx
      }
   }
   // Radius includes the welt. The convex hull of the cushion remains
   // within the 452 mm shell even at its tightest chord.
   function curvedBack(x,z,fn){
      const first=pos.length;fn();
      for(let i=first;i<pos.length;i+=3){
         const a=(pos[i]-x)/.388,r=clamp(z-pos[i+2],.063,.437);
         pos[i]=x+r*sin(a);pos[i+2]=z-r*cos(a)
      }
   }
   return {cut:()=>cuts.push(ix.length),grid,pad,cushion,finish,turn,curvedBack}
 }
 function bedSet(r,x,z,w,c,j){
  const y=r.base,twin=w<2;
  const linen=dusk?0xe4d7c5:0xe2e0d7,white=dusk?0xefe1cc:0xeee9de;
  const duvetTone=dusk?[0x7c6854,0x826d51,0x934e39,0x646c4f][r.n-1]:
   [0x29636c,0x546e7c,0x806152,0x455b6d][r.n-1];
  const seed=r.n*1.761+x*.622;
  // A deep toe recess, timber side rails, upholstered mattress and a
  // continuous binding along the exposed edge at the head of the bed.
  arc(f,x,y,z,w-.143,.165,2.416,0x3e322a,ipe,.102);
  arc(f,x,y+.131,z,w+.016,.193,2.604,dusk?0x674531:0x76563d,ipe,.138);
  f.panel(x,y+.297,z+1.305,w-.191,.011,.009,brass,metal);
  j.pad(x,y+.313,z,w,.279,2.591,linen,.144);
  // The two real edge bends share a continuous top sheet. The extra
  // samples on the quarters wrap underneath, including the tucked foot.
  const point=(u,v,lift=0,runner=false)=>{
   const a=2*u-1,A=abs(a),side=Math.sign(a),X=min(1,A/.6875),Z=min(1,v*18/13),
     sx=linear((A-.6875)/.1875),sz=linear((v*18-13)/3),dx=linear((A-.875)/.125),dz=linear((v*18-16)/2),
     bx=sx*PI*.5,bz=sz*PI*.5,edgeX=sin(bx),edgeZ=sin(bz);
   const cross=.5*w-.069,depth=1.889,foot=depth*Z;
   const dropX=.115*(1-cos(bx))+.316*dx,dropZ=.123*(1-cos(bz))+.281*dz;
   const lip=max(sx,sz),bottom=max(dx,dz),corner=edgeX*edgeZ;
   const sidewave=sin(v*43+seed+1.384*a)+.371*sin(v*74-a*7);
   const endwave=cos(a*28+seed-.7*v)+.42*sin(a*38+seed);
   const px=x+side*(cross*X+.102*edgeX+.025*dx-.028*corner+sidewave*dx*.011+edgeX*lift);
   const pz=z-.678+foot+.124*edgeZ+.033*dz-.019*corner+.012*endwave*dz+lift*edgeZ;
   const puff=.049*(1-X*X)*(.693+.307*sin(PI*Z))+.017*sin(PI*Z);
   const ripple=.012*sin(10.3*a+2.717*v+seed)*cos(17*v+2.766*a)+
       .006*cos(27*a+v*9.142)+.009*sin(23*v-.834*a+seed);
   const fold1=gauze(v,.276+.121*a-.051*sin(4*a+seed),.049)*fade((X-.24)*1.624);
   const fold2=gauze(v,.571-.066*a+.023*sin(7*a-seed),.027)*X;
   const crease=.028*fold1+.023*fold2+.012*gauze(X,.739+.08*sin(12*v+seed),.068);
   const edgeDrop=max(dropX,dropZ)+min(dropX,dropZ)*.123;
   const h=y+.679+puff+ripple-.667*crease-edgeDrop+
     lift*(1-.821*lip)-.034*corner+.021*bottom*(.56+.44*sin(26*v+31*a+seed));
   const shade=(.915+.078*(1-X*X)-.088*lip-.217*bottom-.09*corner-
     .16*fold1-.138*fold2+.021*endwave+.021*sidewave)*
     (1-.177*gauze(v,.0,.071)-(!runner?.138:0)*gauze(v,.474,.129));
   return cloth(px,h,pz,shade)
  };
  const nx=twin?24:32;
  j.grid(nx,18,(u,v)=>point(u,v),linen);
  // A turned-down cuff sits across the pillows' lower edge. The inner
  // edge rolls back on itself instead of ending as an open vertical plane.
  j.grid(nx,6,(u,v)=>{
     const b=.008+.107*v+.0073*sin(8*u+.237*seed);
     const p=point(u,b,.009+.037*sin(PI*v)**.62+.031*gauze(v,.79,.14));
     p[3]*=.84+.162*min(1,v*6)*min(1,(1-v)*8);return p
  },white);
  // Woven ends continue around the same bent edge, offset along its
  // normal. Ribbing, overlock and decorative stripes live on this layer.
  j.grid(nx,9,(u,v)=>{
     const b=.386+.211*v+.0047*sin(9*u+seed+.953*v);
     const p=point(u,b,.023+.011*sin(v*PI)+.004*sin(17*u+8*v),true);
     p[1]+=.004*cos(12*v+seed)*(.7+u*.3);return p
  },duvetTone,1);
  for(const k of sides){
    j.grid(nx,1,(u,v)=>{
      const p=point(u,.386+(k>0?.211:0)+.0047*sin(9*u+seed+(k>0?.953:0)),.007+.016*v,true);
      p[3]*=.67+.29*v;return p
    },duvetTone,0,k<0)
  }
  const headY=y+.595;
  if(twin){
     j.cushion(x,headY,z-1.016,1.083,.696,.375,white,.673,-.027,seed,false,true);
     j.cushion(x+.043,y+.687,z-.648,.699,.451,.279,duvetTone,.292,.054,seed+.5,true);
  }else{
     for(let k of sides){
       j.cushion(x+.611*k,headY,z-1.008,1.172,.733,.386,white,.657,.027*k,seed+k,false,true);
       j.cushion(x+.557*k,y+.674,z-.702,.798,.541,.318,dusk?0xc6a986:0xbbc8c4,
         .293,-.059*k,seed+.27*k,true)
     }
     j.cushion(x+.068,y+.724,z-.456,1.059,.368,.236,duvetTone,.134,-.026,seed+.732,true,true)
  }
  box(x,z,w+.104,2.695,y,y+.952,'seat')
 }
 // Each footstool has a recessed timber apron, visible tapered feet and
 // a separate down-wrapped pad. Maintain the exact original footprint.
 function stool(j,x,y,z,w,d,colour){
   for(const k of sides)for(const q of sides){
      const X=x+k*(w*.5-.158),Z=z+q*(d*.5-.097);
      bar(f,[X,y+.037,Z],[X-.023*k,y+.207,Z-.023*q],.039,umber,ipe,8);
      f.disc(X,y+.052,Z,.042,.053,brass,metal,9)
   }
   arc(f,x,y+.151,z,w-.132,.069,d-.134,dusk?0x724326:0x6c4933,ipe,.101);
   j.pad(x,y+.211,z,w-.021,.251,d-.009,colour,.126,w<2?2:4);
   for(let k of sides)f.panel(x,y+.193,z+k*(.5*d-.065),w-.307,.013,.009,brass,metal)
 }
 // The rug pile darkens continuously under the furniture footprint.
 // Its mitred border and a few irregular tassels continue around the edge.
 function roomRug(j,x,y,z,w,d,c,beds,twin=false,anchors=null){
  const shade=(a,b,u,v,W,D,r)=>{
    const dx=max(0,abs(a-u)-W*.5),dz=max(0,abs(b-v)-D*.5);
    return Math.exp(-(dx*dx+dz*dz)/(r*r))
  };
  const base=beds?(dusk?0xb19b83:0xb3ac9d):(dusk?0xbaac91:0xb4b7ac);
  const dye=new T.Color(base).lerp(new T.Color(c),.109);
  j.grid(18,18,(u,v)=>{
    const a=(u-.5)*w,b=(v-.5)*d,edge=min(u,v,1-u,1-v);
    let q=0;
    if(anchors){
      for(const [X,Z,W,D,r] of anchors)q=max(q,.637*shade(a,b,X-x,Z-z,W,D,r))
    }else if(beds){
      q=max(.459*shade(a,b,0,2.042-z,twin?3.182:2.743,2.688,.261),.421*shade(a,b,0,4.177-z,twin?3.177:2.58,.492,.253));
      for(let k of sides)q=max(q,.413*shade(a,b,2.317*k,.974-z,.853,.723,.228))
    }else{
      q=max(.438*shade(a,b,.036,3.883-z,3.488,.887,.234),.362*shade(a,b,0,5.872-z,1.347,.763,.241))
    }
    return cloth(x+a,y+.006+.0007*sin(17*u)*sin(34*v)-.001*(1-fade(edge*32)),z+b,(1-q)*(.823+.138*fade(edge*24)+.027*sin(7*v+3*u)))
  },dye,3);
  for(let k of sides){
    f.panel(x,y+.004,z+k*(d*.5-.008),w,.005,.018,umber,wool);
    f.panel(x+k*(w*.5-.008),y+.004,z,.018,.005,d-.021,umber,wool);
    const edge=z+d*.5*k;
    for(let i=0;i<49;i++){
      const u=x+(.5-(i+.48)/49)*(w-.117),t=.033+.027*hash(i,31+k);
      f.face([u-.027,y+.005,edge],[u+.018,y+.005,edge],[u+.022,y+.006,edge+t*k],[u-.022,y+.006,edge+t*k],i%3?dye:bone,wool)
    }
  }
 }
 function settee(j,x,y,z,w,c,porch=false){
   const fabric=porch?(dusk?0xbda681:0x77908d):(dusk?0xc3aa8c:0xd3cbba);
   const feet=[-.5*w+.18,.5*w-.18];
   for(let v of feet)for(let k of sides){
      const u=x+v,l=z+k*.379;
      bar(f,[u,y+.019,l],[u-v*.038,y+.278,l-.046*k],.046,umber,ipe,8);
      f.disc(u,y+.057,l,.048,.087,brass,metal,8)
   }
   const frame=dusk?0x62432e:0x685341;
   arc(f,x,y+.162,z,w-.093,.14,.987,frame,ipe,.117);
   // Catch the lower back of each loose cushion on a continuous rear rail.
   f.panel(x,y+.38,z-.439,w-.141,.209,.154,frame,ipe);
   f.panel(x,y+.459,z-.525,w-.277,.017,.012,brass,metal);
   f.panel(x,y+.232,z+.491,w-.354,.014,.016,brass,metal);
   const count=porch?2:3,depth=.812,span=(w-.411)/count;
   for(let i=0;i<count;i++){
     const X=x+span*(i+.5-count/2);
     j.pad(X,y+.286,z+.113,span-.008,.222,depth,fabric,.082);
     j.cushion(X,y+.389,z-.367,span+.028,.663,.313,porch?fabric:c,.124,.013*sin(i),i+z,false,true)
   }
   for(let k of sides){
     const X=x+k*(w*.5-.114);
     j.pad(X,y+.26,z,.222,.459,1.017,porch?c:fabric,.091);
     if(dusk){
       f.panel(X+.114*k,y+.38,z,.031,.318,.733,frame,ipe);
       for(let a of [-.221,0,.221])f.panel(X+.136*k,y+.456,z+a,.008,.099,.029,brass,metal)
     }
     const color=dusk?(k>0?0x906746:0x97513b):(k>0?0x67918d:0x23555e);
     j.cushion(x+k*(w*.5-.582),y+.511,z+.017,.61,.558,.234,color,.237,-.117*k,w+z+2*k,!porch);
   }
   if(!porch)j.cushion(x+(dusk?-.626:.449),y+.528,z+.023,.741,.362,.249,
      dusk?0x676f51:0xc3a47d,.356,.024,z+9,true);
   box(x,z,w,1.089,y,y+1.033,'seat')
 }
 function turn(x,y,z,shape,c,material,n=18){
   const geo=new T.LatheGeometry(shape.map(([r,h])=>new T.Vector2(r,h)),n);
   f.primitive(geo,x,y,z,1,1,1,c,material);geo.dispose()
 }
 // A linen shade over an opal lower diffuser at Windward. At Roselight,
 // a wire-wound lantern with stained paper and two timber end caps.
 function bedside(x,y,z,top,s,standing=false){
   const r=s*(standing?.94:1),cream=dusk?0xf5c98a:0xffe6b8;
   if(standing){
     const foot=y-.425;
     turn(x,foot,z,[[.119,0],[.153,.021],[.144,.038],[.083,.047],[.037,.073]],brass,metal,15);
     turn(x,foot+.059,z,[[.077,0],[.109,.049],[.122,.126],[.099,.215],[.041,.262],[.037,.318]],dusk?0x875436:0x4f7773,stone);
     f.disc(x,foot+.339,z,.038,.047,brass,metal,10);
     bar(f,[x,foot+.339,z],[x,y+.117,z],.017,brass,metal,8)
   }else{
     bar(f,[x,y+.188,z],[x,top,z],.009,umber);
     f.disc(x,top-.023,z,.089,.047,brass,metal,12)
   }
   const shade=dusk?[[.371,0],[.653,.122],[.84,.391],[.88,.693],[.826,.973],[.627,1.198],[.356,1.294]]:
     [[1,0],[.979,.111],[.917,.327],[.763,.627],[.657,.809],[.581,.886]];
   const profile=shade.map(([a,h])=>[r*a,r*h]),height=profile.at(-1)[1];
   turn(x,y,z,profile,cream,light,24);
   f.disc(x,y+.012,z,profile[0][0]*.968,.021,dusk?0xffe4ac:0xfff4d7,light,20);
   for(const i of [0,profile.length-1]){
     const [w,h]=profile[i];f.disc(x,y+h,z,w+.006,.018,dusk?umber:brass,dusk?ipe:metal,22)
   }
   f.disc(x,y+height+.017,z,.037,.061,bronzeTone,metal,10);
   if(dusk){
     for(let i=1;i<profile.length-1;i++){
       const [w,h]=profile[i];
       turn(x,y+h,z,[[w+.004,-.005],[w+.004,.005]],0xa57954,ipe,22)
     }
   }else for(let i=0;i<13;i++){
     const a=tau*i/13;
     const p=(r,h,t)=>[x+(r+.002)*cos(t),y+h,z+(r+.002)*sin(t)];
     for(let k=1;k<profile.length;k++){
       const u=profile[k-1],v=profile[k];
       f.face(p(...u,a-.009),p(...v,a-.009),p(...v,a+.009),p(...u,a+.009),0xc29c6e,metal)
     }
   }
 }
 const bronzeTone=0x76593c;
 function nightstand(u,y,n,k){
   arc(f,u,y,.974,.729,.159,.639,umber,ipe,.101);
   arc(f,u,y+.151,.974,.893,.443,.826,dusk?0x70462f:0x866245,oak,.142,5);
   arc(f,u,y+.589,.974,.929,.021,.867,brass,metal,.152,5);
   arc(f,u,y+.608,.974,.939,.047,.881,dusk?0xc7ae95:0xd5cfc1,stone,.148,5);
   f.panel(u,y+.423,1.394,.617,.262,.018,cedar,oak);
   f.panel(u,y+.468,1.414,.234,.027,.022,brass,metal);
   f.panel(u,y+.456,1.416,.226,.009,.019,umber,ipe);
   box(u,.974,.928,.869,y,y+.739);
   if(k<0)bedside(u,y+1.079,.908,y+3.109,.284,true);
   else{
     bedside(u,y+1.634,.913,y+3.109,.331);
     vase(u+.124,y+.656,.861,.338,n);
     for(let j=0;j<2;j++)f.panel(u-.18,y+.681+.047*j,1.112,.263,.047,.19,j?0xad8b5f:trim,oak,0,[0,.097*j,0])
   }
 }
 function salonTable(x,y,z,tea=false){
   const W=tea?2.076:1.623,D=tea?1.156:.872,Y=tea?.394:.515;
   // A book-matched oval slab sits on a fluted drum. Its rounded corners
   // also support the original low tea setting without narrowing the aisle.
   const ellipse=(w,d,shape,tone,M,n=28)=>{
     const cap=new T.LatheGeometry(shape.map(([r,h])=>new T.Vector2(r,h)),n);
     const a=cap.attributes.position;
     const sign=t=>Math.sign(t)*Math.pow(abs(t),.724);
     for(let i=0;i<a.count;i++){
       const u=a.getX(i),v=a.getZ(i),R=hypot(u,v);
       if(R>0)a.setXYZ(i,sign(u/R)*R,a.getY(i),sign(v/R)*R)
     }
     cap.computeVertexNormals();
     f.primitive(cap,x,y,z,w*.5,1,d*.5,tone,M);cap.dispose()
   };
   const under=Y-.082;
   ellipse(W*.733,D*.766,[[.81,.019],[.894,.029],[.91,.092],[.812,.136],[.833,under-.034],[1,under]],
     dusk?0x644332:0x806041,ipe,24);
   ellipse(W*.664,D*.694,[[.982,.078],[1,.091],[.968,.111]],brass,metal,24);
   for(let j=0;j<32;j++){
      const a=j*tau/32,u=sin(a),v=cos(a);
      const X=x+Math.sign(u)*Math.pow(abs(u),.724)*W*.306,V=z+Math.sign(v)*Math.pow(abs(v),.724)*D*.32;
      bar(f,[X,y+.128,V],[X,y+under-.025,V],.008,umber,ipe,5)
   }
   ellipse(W,D,[[.01,under],[.945,under],[.993,under+.019],[1,Y-.026],[.97,Y-.003],[.864,Y],[0,Y]],
     tea?(dusk?0x81563b:0x936d4a):bone,tea?ipe:stone,32);
   ellipse(W,D,[[.992,Y-.065],[1,Y-.044]],brass,metal,32);
   const surface=y+Y;
   function china(u,v){
      const x0=x+u,z0=z+v;
      f.disc(x0,surface+.009,z0,.117,.018,brass,metal,16);
      turn(x0,surface+.017,z0,[[.041,0],[.066,.029],[.076,.094],[.075,.111],[.069,.112],[.059,.063]],milk,stone,14);
      f.disc(x0,surface+.104,z0,.066,.003,0x60361f,plain,14)
   }
   if(tea){
     box(x,z,2.086,1.16,y,y+.434);
     f.panel(x-.208,surface+.006,z,.824,.012,.518,dusk?0x91644a:0x7a9994,wool);
     for(let j=-4;j<=4;j++)f.panel(x-.21,surface+.014,z+j*.057,.796,.006,.011,brass,oak);
     china(-.454,.092);china(.028,.086);
     const u=x-.238,v=z-.104;
     turn(u,surface+.014,v,[[.08,0],[.129,.05],[.147,.108],[.116,.171],[.073,.192]],dusk?0x73432b:0x3e6865,stone,19);
     turn(u,surface+.193,v,[[.092,0],[.066,.019],[.024,.026],[.033,.049],[.001,.061]],dark,stone,16);
     f.pipe([[u+.069,surface+.115,v],[u+.199,surface+.131,v],[u+.234,surface+.199,v]],.024,dark,stone,7,8);
     f.pipe([[u-.112,surface+.147,v],[u-.186,surface+.223,v],[u-.064,surface+.305,v],
       [u+.093,surface+.293,v],[u+.128,surface+.18,v]],.013,brass,metal,6,13)
   }else{
     box(x,z,W,.842,y,y+.554,'seat');
     for(let j=0;j<2;j++){
       const u=x-.288+.019*j,v=z+.04-.02*j,Y0=surface+.052*j;
       f.panel(u,Y0+.026,v,.427,.052,.313,j?(dusk?0xbc7851:0x506c6c):umber,oak,0,[0,j*.163,0]);
       f.panel(u+.009,Y0+.024,v,.418,.035,.318,milk,plain,0,[0,j*.163,0]);
       f.panel(u-.023,Y0+.054,v,.204,.004,.059,j?brass:milk,metal,0,[0,j*.163,0])
     }
     china(.111,.185)
   }
   const jar=x+(tea?.544:.399),v=z-.084;
   turn(jar,surface,v,[[.079,0],[.11,.041],[.124,.126],[.108,.196],[.049,.238],[.044,.288],
      [.052,.305],[.037,.306],[.034,.24]],dusk?0x765746:0x83968c,stone,18);
   f.disc(jar,surface+.278,v,.047,.014,brass,metal,12);
   sprig(f,jar,surface+.296,v,tea?.358:.316,dusk?13:7,true);
   for(let j of [-1,1]){
     const p=[jar+.12*j,surface+.677,v+.056*j];
     bar(f,[jar,surface+.267,v],p,.004,0x4c6739,plain);
     for(let i=0;i<6;i++){
       const a=tau*i/6;
       f.face(p,[p[0]+.067*cos(a),p[1]+.063,p[2]+.06*sin(a)],
         [p[0]+.084*cos(a+.36),p[1]+.083,p[2]+.08*sin(a+.353)],
         [p[0]+.049*cos(a+.864),p[1]+.054,p[2]+.048*sin(a+.864)],dusk?0xf1c2b4:milk,plain)
     }
   }
 }
 function headRail(j,x,y,c,style){
   const panels=dusk?4:7;
   f.panel(x,y+.83,.223,5.373,1.375,.173,umber,ipe);
   for(let i=0;i<panels;i++){
     const w=5.31/panels,u=x+(i+.5-panels*.5)*w;
     const tone=dusk?(style===1?0x6b7161:0x8e6950):[0x386c72,0x527074,0x775841,0x46616b][style];
     // Broad vertical segments share a stitched reveal under a polished cap.
     j.grid(8,6,(a,b)=>{
       const U=sin((a-.5)*PI),V=sin((b-.5)*PI);
       const depth=Math.pow(max(0,(1-U*U)*(1-V*V)),.298);
       return cloth(u+(w*.5-.006)*U,y+.826+.662*V,.287+.142*depth,.636+.338*depth)
     },tone,0,false);
     f.panel(u-w*.5,y+.835,.318,.009,1.29,.009,brass,metal)
   }
   f.panel(x,y+1.514,.323,5.389,.038,.258,brass,metal);
   f.panel(x,y+1.489,.443,5.344,.014,.012,honey,light);
   const z=.246,centre=y+2.279;
   bar(f,[x,centre,.148],[x,centre,.206],.714,brass,metal,40);
   bar(f,[x,centre,.206],[x,centre,.229],.679,dusk?0xead8ba:pale,stone,40);
   if(dusk){
     bar(f,[x+.184,centre+.171,z],[x+.184,centre+.171,z+.009],.172,0xbf7041,metal,23);
     for(let k=0;k<3;k++){
       const w=[.551,.533,.438][k],pts=[];
       for(let i=-8;i<=8;i++){
         const a=i/8;
         pts.push([x+w*a,centre-.065-.106*k+(.164-.018*k)*sin(a*3.261+style+.581*k),z+.011*k+.018])
       }
       for(let i=1;i<pts.length;i++){
         const a=pts[i-1],b=pts[i],q=a=>[a[0],min(a[1],centre-.242-.069*k),a[2]];
         f.face(a,b,q(b),q(a),[0xa4895e,0x788168,0x545d4e][k],plain)
       }
     }
   }else{
     const p=(u,v)=>[x+u,centre+v,z];
     f.face(p(-.043,.431),p(-.043,-.147),p(-.354,-.147),p(-.213,.117),c,plain);
     f.face(p(.011,.322),p(.283,-.136),p(.152,-.133),p(.011,-.13),0xb2844a,metal);
     for(let i of [-1,1])stroke(p(.1,-.173),p(.331*i,-.185),.022,umber,metal);
     for(let k=0;k<3;k++)for(let i=-6;i<6;i++){
       const pt=t=>[x+t*.074,centre-.251-.075*k+.027*sin(.949*t+.298*k+style),z+.011];
       stroke(pt(i),pt(i+1),.01,0x527e80,plain)
     }
   }
 }
 const portraits=dusk?
  [[-1.903,1.677,6.793,-4.812,1.219,1.547,67],[0.927,1.577,6.737,5.318,1.45,2.339,69],[-2.927,1.717,7.412,-4.651,1.237,1.91,61],[1.846,1.429,7.395,4.529,1.12,4.559,69]]:
  [[-0.345,1.603,6.24,-4.67,1.243,1.841,65],[-3.973,1.674,7.647,-4.729,1.329,1.674,63],[1.477,1.536,7.266,5.604,1.34,2.79,68],[1.651,1.406,7.775,4.918,1.111,4.458,71]];
 // Cloth-covered travel journals. The shared atlas contains the printed
 // spines, headbands and individual leaf edges. Pages, board and rounded
 // hinge have their own faces even at the ends of a row.
 function folios(){
   const titles=['近岸风物','山谷物候','海岛植物','雨林纪行','浅水生物','候鸟图志','风与浪','潮汐观察',
      '港城速写','现代建筑','街道漫步','小城屋顶','桥与码头','海湾光影','蓝图集','风帆手记',
      '器物与家','陶瓷小史','造园笔记','花庭岁时','香木图谱','门前草木','苔与石','花房匠人',
      '城南散步','月落之后','云间来信','听海日记','旅行速写','茶室图册','山居集','沿江书简'];
   const hues=['#bca98a','#355b63','#b86d4f','#e4dfd0','#355069','#859477','#a68551','#624b48',
     '#e8c982','#789dad','#cebdaa','#455361','#9c7056','#474b3b','#cbd3d2','#993f34'];
   const bg=['#263640','#f8e3b6'];
   const w=512,h=800,dx=64,dy=184;
   if(!Inn10.covers){
     const print=R8.canvasTexture(w,h,g=>{
        g.textAlign='center';g.textBaseline='middle';
        for(let i=0;i<32;i++){
           const x=i%8*dx,y=(i>>3)*dy,variant=(i*9+(i>>3)*3)%16,colour=hues[variant];
           g.fillStyle=colour;g.fillRect(x,y,dx,dy);
           for(let u=2;u<61;u++){
              const a=hash(i+45,u+209);
              g.fillStyle=a>.5?'rgba(255,248,211,.03)':'rgba(37,31,22,.04)';
              g.fillRect(x+u,y,1,dy)
           }
           const ink=bg[[0,3,5,8,9,10,14].includes(variant)?0:1];
           g.fillStyle=ink;
           for(const z of [9,13,167,171])g.fillRect(x+7,y+z,50,1.41);
           g.fillRect(x+26,y+18,12,3);
           g.font='bold 21px "Songti SC",serif';
           [...titles[i]].forEach((ch,j)=>g.fillText(ch,x+32,y+43+j*24));
           g.font='600 11px Georgia';
           g.fillText(String(1+(i*15%32)).padStart(2,'0'),x+32,y+151);
           g.fillStyle='rgba(39,30,18,.25)';
           g.fillRect(x+7,y,2,dy);g.fillRect(x+55,y,2,dy)
        }
        g.fillStyle='#efe3ca';g.fillRect(0,736,w,64);
        for(let k=0;k<112;k++){
           g.fillStyle=k%3===0?'#c9b89a':'#e1d1b6';
           g.fillRect(5+k*4.46,736,1+hash(k,61),64)
        }
     },'客舍 · 地方读本和书口');
     Inn10.covers=R8.phong('客舍 · 布脊精装书',0xffffff,23,0x2b261f,{map:print})
   }
   const pos=[],uv=[],index=[];
   let count=0;
   function bind(x,y,z,width,height,depth,slot,flat){
      count++;
      const a=(slot%8)*dx,b=(slot>>3)*dy;
      const vertex=(u,v,t,U,V)=>{
         const i=pos.length/3;
         pos.push(x+(flat?v*height:u*width),y+(flat?(1-u)*width:v*height),z-t);
         uv.push((a+U)/w,1-(b+V)/h);return i
      };
      const bridge=(i,j)=>index.push(i,j,j+1,i,j+1,i+1);
      const r=min(.021,width*.263);
      let last;
      for(let j=0;j<5;j++){
         const u=.5+.5*sin((j/4-.5)*PI),t=r*(1-sin(PI*j/4));
         const x0=vertex(u,0,t,4+u*56,181);vertex(u,1,t,4+u*56,3);
         if(j)bridge(last,x0);
         last=x0
      }
      // Front cover and back cover, with the fore-edge slightly inset.
      for(const k of [0,1]){
         const left=vertex(k,0,r,2,178);
         vertex(k,1,r,2,5);
         vertex(k,0,depth,5,178);
         vertex(k,1,depth,5,5);
         if(k)bridge(left,left+2);else bridge(left+2,left)
      }
      for(const k of [0,1]){
         const left=vertex(0,k,r,2-a,744-b);
         vertex(0,k,depth,2-a,788-b);
         vertex(1,k,r,124-a,744-b);
         vertex(1,k,depth,124-a,788-b);
         if(k)bridge(left,left+2);else bridge(left+2,left)
      }
      const end=vertex(0,0,depth,3-a,742-b);
      vertex(0,1,depth,3-a,790-b);
      vertex(1,0,depth,108-a,742-b);
      vertex(1,1,depth,108-a,790-b);
      bridge(end+2,end)
   }
   function shelf(x,y,z,seed,style=0){
      let u=x-1.697;
      const first=hash(seed+181,7)>.51;
      for(let k=0;k<4;k++){
         const basic=seed*41+k*5;
         if(k===Number(first)||k===3&&style===1){
            const n=3+(seed+k)%3;
            let base=y;
            for(let j=0;j<n;j++){
               const a=basic+17*j,d=.049+.031*hash(a,205);
               bind(u+.043+.036*hash(a,8),base,z-.057*hash(a,6),d,.317+.095*hash(a,2),
                 .226+.053*hash(a,1),(a+seed*9)&31,true);
               base+=d
            }
            u+=.576
         }else{
            const n=7+Math.floor(hash(seed+k,23)*4);
            for(let j=0;j<n;j++){
               const a=basic+17*j,d=.049+.031*hash(a,140);
               bind(u,y,z-.052*hash(a,31),d,.237+.164*hash(a,3),.189+.089*hash(a,1),(a+seed*7)&31,false);
               u+=d+.003
            }
            const t=.209+.077*hash(basic,12);
            f.panel(u+.009,y+t*.5,z-.122,.012,t,.203,brass,metal);
            f.panel(u+.073,y+.007,z-.122,.14,.014,.203,brass,metal);
            u+=.204
         }
      }
      if(u<x+1.263){
        // A turned bookend on the unoccupied end.
        const cx=lerp(u,x+1.745,.511);
        f.disc(cx,y+.02,z-.142,.112,.039,trim,metal,9);
        f.disc(cx,y+.118,z-.142,.098,.157,seed%2?milk:tint,stone,11);
        f.disc(cx,y+.201,z-.142,.061,.074,brass,metal,11)
      }
   }
   function finish(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new T.Uint16BufferAttribute(uv.map(u=>Math.round(65535*linear(u))),2,true));
      g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();partial9.compress?.(g);
      const o=R8.draw(f.parent,g,Inn10.covers,name+' · 旅行读本',false);
      o.userData.bookCount=count;
      pos.length=uv.length=index.length=0
   }
   return {bind,shelf,finish}
 }
 const journals=folios();
 // These are physical floor plans. The west bay is on the bedroom
 // side, the east bay beyond the salon. Neither takes the centre walk.
 const artFrames=R8.group('客舍 · 装裱画芯',f.parent);
 function artwork(x,y,z,dir,width,id){
   const height=width*9/16;
   f.panel(x,y,z,.057,height+.139,width+.139,dusk?0x684737:0x574739,ipe);
   f.panel(x+.032*dir,y,z,.008,height+.095,width+.095,brass,metal);
   f.panel(x+.041*dir,y,z,.011,height+.079,width+.079,0xece4d5,plain);
   const face=x+.0485*dir;
   if(typeof Art103!=='undefined')Art103.print(artFrames,id,face,y,z,width,height,dir*PI*.5);
   else{
      // Standalone component test without the island's print collection.
      f.panel(face,y,z,.002,height,width,dusk?0xb29674:0x6496a0,wool);
      for(let a=0;a<17;a++){
         const t=(a-8)/18;
         f.panel(face+dir*.004,y+.094*height*sin(6*t+id),z+width*t,.008,
            height*(.26+.19*cos(7*t+id)),width/21,a%4===2?brass:bone,oak)
      }
   }
 }
 function readingLamp(x,y,z,scale,dir){
    const t=scale,p=(x0,h,z0)=>[x+x0*t*dir,y+h*t,z+z0*t];
    f.disc(x,y+.018*t,z,.194*t,.036*t,0x3c3a36,metal,16);
    f.disc(x,y+.041*t,z,.132*t,.014*t,brass,metal,14);
    bar(f,p(0,.044,0),p(0,1.496,0),.016*t,brass,metal,8);
    bar(f,p(0,1.494,0),p(.238,1.576,.041),.017*t,brass,metal,8);
    bar(f,p(.238,1.576,.041),p(.238,1.437,.041),.012*t,brass,metal,8);
    const [u,h,v]=p(.238,1.281,.041);
    turn(u,y,v,[[.137*t,1.176*t],[.186*t,1.185*t],[.134*t,1.462*t],[.039*t,1.484*t]],0xf4e4c8,wool,19);
    f.disc(u,y+1.18*t,v,.169*t,.009*t,honey,light,17);
    f.disc(u,y+1.466*t,v,.137*t,.012*t,brass,metal,17)
 }
 function armchair(j,x,y,z,angle,shade,code){
    const a=cos(angle),b=sin(angle),p=(u,h,v)=>[x+a*u+b*v,y+h,z+a*v-b*u];
    for(const r of sides)for(const k of sides){
       const foot=p(.347*r,.011,.281*k);
       bar(f,foot,p(.242*r,.316,.235*k),.024,0x6e4c34,ipe,7);
       f.disc(foot[0],y+.028,foot[2],.031,.056,brass,metal,8)
    }
    f.disc(x,y+.291,z,.414,.068,0x62432e,ipe,18);
    // Swept arm rails curve around the occupant. The top edge bends
    // down towards the hands, exposing the join to the timber chassis.
    const arcPoint=(i,r,h)=>{
       const u=(i/14-.5)*3.652;
       return p(r*sin(u),.267+h*(.322+.196*cos(u)),-r*cos(u))
    };
    for(let i=0;i<14;i++){
       const A=arcPoint;
       f.face(A(i,.491,0),A(i,.491,.112),A(i+1,.491,.112),A(i+1,.491,0),0x967453,oak);
       f.face(A(i,.491,.112),A(i,.491,.911),A(i+1,.491,.911),A(i+1,.491,.112),shade,wool);
       f.face(A(i,.491,.911),A(i,.491,1),A(i+1,.491,1),A(i+1,.491,.911),0xb29f82,oak);
       if(i%3===1){
          const edge=t=>A(i,.493,t),offset=t=>A(i+.079,.493,t);
          f.face(edge(.077),edge(.935),offset(.935),offset(.077),0xad8f69,oak)
       }
       f.face(A(i,.452,0),A(i+1,.452,0),A(i+1,.452,1),A(i,.452,1),shade,wool);
       f.face(A(i,.452,1),A(i+1,.452,1),A(i+1,.491,1),A(i,.491,1),0x7e5f45,oak)
    }
    for(const i of [0,14])f.face(arcPoint(i,.452,0),arcPoint(i,.491,0),arcPoint(i,.491,1),arcPoint(i,.452,1),brass,metal);
    j.turn(x,z,angle,()=>{
       j.pad(x,y+.309,z+.102,.771,.172,.711,shade,.196);
       j.curvedBack(x,z,()=>{
          j.cushion(x,y+.432,z-.289,.778,.498,.212,shade,.074,.012,code,false)
       });
       j.cushion(x-.024,y+.469,z-.104,.411,.292,.149,code%2?tint:accent,.205,-.083,code+4,true)
    });
    box(x,z,.982,.949,y,y+.976,'seat',angle)
 }
 function journal(x,y,z,dir){
    // A partly open journal, folded at the spine. The pen lies on a
    // leather pad instead of hovering over the writing surface.
    f.panel(x,y+.004,z,.496,.008,.751,trim,ipe);
    for(const s of sides){
       f.panel(x,y+.015,z+s*.104,.308,.014,.205,milk,plain);
       for(let j=0;j<10;j++)f.panel(x+(j-4.5)*.021*dir,y+.0222,z+s*.104,.0018,.00038,.166,0xb1b7b1,plain)
    }
    f.panel(x,y+.018,z,.307,.006,.012,brass,metal);
    const pen=z+.296;
    bar(f,[x-.156,y+.016,pen],[x+.014,y+.016,pen],.008,0x1c303b,metal,7);
    bar(f,[x-.162,y+.016,pen],[x-.143,y+.016,pen],.0084,brass,metal,7)
 }
 function desk(j,r,x,y,z,sign,style,inside){
    const tint=dusk?0x99624c:0x547479;
    const back=x+.345*sign;
    f.panel(x,y+.757,z,.821,.076,2.734,cedar,oak);
    f.panel(x-.407*sign,y+.751,z,.014,.017,2.659,brass,metal);
    // A shallow drawer on the lamp side and a knee bay.
    f.panel(x,y+.083,z-.953,.656,.166,.625,dark,ipe);
    f.panel(x,y+.418,z-.953,.713,.609,.668,cedar,oak);
    for(let q of [.287,.553]){
       f.panel(x-.359*sign,y+q,z-.948,.026,.252,.647,dusk?0xc6a17d:0xbfa380,oak);
       f.panel(x-.379*sign,y+q+.061,z-.948,.029,.014,.229,brass,metal)
    }
    for(const a of sides){
       bar(f,[x+a*.313,y,z+1.21],[x+a*.313,y+.73,z+1.21],.028,trim,metal,8);
       f.disc(x+a*.313,y+.024,z+1.21,.031,.047,brass,metal,8)
    }
    f.panel(back,y+.852,z,.056,.211,2.631,trim,metal);
    // Two recessed sockets and a reader slot on the desk rail.
    f.panel(back-sign*.032,y+.881,z-.379,.018,.108,.364,0x343938,metal);
    for(let t of [-.113,0,.113]){
       f.panel(back-sign*.044,y+.881,z-.379+t,.012,.071,.093,bone,plain);
       if(t===.113)f.panel(back-sign*.052,y+.883,z-.379+t,.008,.019,.042,0x252827,plain);
       else for(const k of sides)f.panel(back-sign*.052,y+.883,z-.379+t+.017*k,.009,.028,.011,inkCase,plain)
    }
    readingLamp(x+.038*sign,y+.795,z+.983,.491,-sign);
    journal(x-.066*sign,y+.795,z+.073,sign);
    if(style===1){
       // A brass-framed vanity beside the daylight opening.
       const vy=y+1.293,k=z-.966,centre=x+.137*sign;
       f.disc(centre,y+.819,k,.163,.048,brass,metal,15);
       bar(f,[centre,y+.842,k],[centre,vy,k],.017,brass,metal,9);
       bar(f,[centre,vy,k],[centre-sign*.053,vy,k],.286,brass,metal,26);
       bar(f,[centre-sign*.052,vy,k],[centre-sign*.061,vy,k],.264,0xc9d4d2,metal,26)
    }else{
       if(sign>0){
          // Narrow windows have no wall to receive a picture.
          for(const a of sides)f.panel(x+.346*sign,y+1.071,z+.413*a,.083,.208,.027,brass,metal);
          f.panel(x+.36*sign,y+1.211,z,.188,.073,1.094,cedar,oak)
       }else{
          f.panel(x+.618*sign,y+1.929,z,.113,1.347,2.213,trim,ipe);
          artwork(x+.541*sign,y+1.929,z,-sign,1.977,(style+(dusk?1:0))%3)
       }
       vase(x-.02*sign,y+.796,z-1.041,.438,11,true)
    }
    box(x,z,.849,2.761,y,y+.919);
    const chair=x-sign*.967;
    armchair(j,chair,y,z+.145,sign*PI*.5,tint,style+21);
    const title=style===1?'窗边 · 梳妆台':'书写区 · 临桌小坐';
    act(chair-sign*.881,y,z+.145,1.149,title,
       ()=>sit(r.label+' · 书桌',chair,y+1.181,z+.145,x+.052*sign,y+.807,z+.019,58),inside)
 }
 const inkCase=0x252829;
 function packingBench(x,y,z){
    for(const k of sides)for(const a of sides){
       const x0=x+k*.639,z0=z+a*.246;
       bar(f,[x0,y+.006,z0],[x0,y+.428,z0-a*.482],.023,brass,metal,6);
       f.disc(x0,y+.02,z0,.032,.036,trim,metal,7)
    }
    arc(f,x,y+.408,z,1.442,.061,.599,0x8d684d,oak,.075,2);
    for(let k=-3;k<=3;k++)f.panel(x+k*.19,y+.477,z,.087,.018,.59,inkCase,ipe);
    // Short leather weekender: two straps, lower shell and handle.
    const u=x-.178;
    arc(f,u,y+.486,z,.809,.269,.461,0x89664e,ipe,.099);
    arc(f,u,y+.753,z,.814,.017,.464,brass,metal,.104);
    arc(f,u,y+.769,z,.799,.078,.451,0x947152,ipe,.094);
    for(const k of sides){
      f.panel(u+.247*k,y+.671,z,.044,.359,.465,0x61412d,ipe);
      f.panel(u+.247*k,y+.844,z,.044,.017,.465,dark,ipe);
      f.panel(u+.247*k,y+.739,z+.242,.058,.057,.013,brass,metal);
      f.panel(u+.137*k,y+.681,z+.253,.025,.074,.047,brass,metal)
    }
    f.panel(u,y+.684,z+.279,.277,.036,.029,0x4c352c,ipe);
    box(x,z,1.444,.616,y,y+.855)
 }
 function windowSalon(j,r,style,inside){
    const x=r.u,y=r.base,k=Math.sign(x),side=(u)=>x+k*u;
    const tones=dusk?[0xad8164,0xc5a68b]:[0x668888,0xa3aea1];
    // Warm wood reveal, perimeter gasket, a chamfered seat rail and two
    // brass keepers on the interior face of the side casement.
    const sill=side(8.633);
    f.panel(sill,y+.647,7.726,.424,.036,6.314,cedar,oak);
    f.panel(side(8.418),y+.638,7.726,.012,.019,6.306,brass,metal);
    for(const z of [6.69,8.762]){
       f.panel(side(8.715),y+1.525,z,.047,.323,.042,brass,metal);
       f.panel(side(8.671),y+1.525,z,.044,.047,.041,trim,metal);
       f.panel(side(8.646),y+1.43,z,.024,.219,.032,brass,metal)
    }
    for(const z of [4.687,10.763]){
       f.panel(side(8.701),y+1.735,z,.084,2.142,.047,cedar,oak);
       f.panel(side(8.656),y+1.735,z,.015,2.121,.009,brass,metal)
    }
    // A fine ceramic frit, local to the glazed opening.
    for(let q=0;q<3;q++){
       const mid=5.651+q*2.074;
       for(let i=-4;i<=4;i++){
          const z=mid+i*.069;
          f.panel(side(8.778),y+1.041,z,.004,.009,i? .024:.062,pale,plain)
       }
    }
    if(k<0&&style===0){
       // 201: a pair of loose walnut chairs, a turned central table
       // and a low pool of light facing the ceramic gallery.
       roomRug(j,side(6.283),y,7.976,3.34,4.249,0xb6b0a1,false,false,[
          [side(6.284),6.769,.644,.623,.267],[side(6.508),9.065,.644,.623,.267],[side(7.091),7.947,.412,.412,.192]
       ]);
       for(const v of sides){
          const z=7.917+v*1.148,u=side(v<0?6.284:6.508);
          armchair(j,u,y+.006,z,-PI*.5-v*1.086,tones[v<0?0:1],v+4);
          act(side(5.064),y,z,1.278,v>0?'临窗 · 读画册':'临窗 · 看风景',
            ()=>sit(r.label+' · 望海',u,y+1.211,z,side(9.21),y+1.424,7.81,64),inside)
       }
       const u=side(7.091),v=7.947;
       turn(u,y+.006,v,[[.239,0],[.239,.052],[.117,.074],[.106,.472],[.239,.533]],0x866644,oak,17);
       f.disc(u,y+.553,v,.403,.065,dusk?bone:milk,stone,22);
       f.disc(u,y+.524,v,.407,.014,brass,metal,22);
       f.disc(u+.061,y+.647,v,.069,.127,0x477575,stone,16);
       f.disc(u+.061,y+.711,v,.054,.007,0x74452e,plain,16);
       f.hoop(u+.139,y+.656,v,.043,.009,0x477575,stone,'z',11);
       box(u,v,.814,.814,y,y+.737);
       readingLamp(side(7.862),y,9.96,1,1);box(side(7.862),9.96,.395,.395,y,y+1.6)
    }else if(k<0){
       // 301: a fixed reading seat wraps the recess, leaving a route at
       // the foot of the bed for the second guest.
       const u=side(7.888),v=7.831;
       arc(f,u,y,v,1.268,.113,4.108,dark,ipe,.101);
       arc(f,u,y+.094,v,1.442,.228,4.299,cedar,oak,.119);
       j.pad(u,y+.31,v,1.415,.157,4.242,tones[1],.087);
       for(const a of sides){
          j.cushion(u,y+.445,v+1.811*a,.991,.526,.272,tones[a>0?1:0],a<0?.117:-.114,.041,27+a,true);
          j.cushion(u+.116,y+.47,v+1.61*a,.638,.352,.194,milk,.08,.079*a,16+a)
       }
       for(let i=-1;i<=1;i++){
          f.panel(u+.731,y+.201,v+1.332*i,.041,.154,1.291,cedar,oak);
          f.panel(u+.753,y+.234,v+1.332*i,.021,.023,.239,brass,metal)
       }
       box(u,v,1.519,4.313,y,y+.864,'seat');
       act(side(6.388),y,v-.291,1.271,'书斋 · 窗边阅读',
          ()=>sit(r.label+' · 窗台',u,y+1.127,v-.291,side(10.31),y+1.102,7.14),inside);
       readingLamp(side(7.9),y,5.219,1,1);box(side(7.9),5.219,.396,.396,y,y+1.6)
    }else if(style===1||style===2){
       desk(j,r,side(8.026),y,7.687,1,style,inside)
    }else{
       // Low tea seats look along the window, rather than hinging
       // through the side table of the salon.
       const u=side(6.791),v=8.117;
       roomRug(j,u,y,v,2.486,4.041,dusk?0xad8766:0x88978c,false,false,[
          [u,v,1.349,1.037,.184],[u,v-1.191,.814,.766,.166],[u,v+1.191,.814,.766,.166]
       ]);
       for(const a of sides){
          arc(f,u,y+.016,v+a*1.191,.893,.072,.813,cedar,oak,.086);
          j.pad(u,y+.088,v+a*1.191,.896,.113,.822,tones[a>0?1:0],.107);
          box(u,v+a*1.191,.902,.827,y,y+.246,'seat');
          act(u-1.006,y,v+a*1.191,1.066,'茶室 · 临窗品茗',
            ()=>sit(r.label+' · 临窗茶席',u,y+.978,v+a*1.191,u,y+.619,v),inside)
       }
       arc(f,u,y+.017,v,1.448,.369,1.145,0x725343,oak,.141);
       f.panel(u,y+.392,v,1.263,.016,.843,tint,wool);
       for(let a of sides)f.disc(u,y+.443,v+a*.294,.091,.081,milk,stone,14);
       turn(u,y+.399,v,[[.097,0],[.151,.116],[.119,.196],[.067,.22],[.039,.249]],accent,stone,18);
       box(u,v,1.45,1.147,y,y+.687)
    }
    // The short side of a west-side room also accommodates a writing
    // desk behind the sleeping alcove. Keep the bed air gap unobstructed.
    j.cut();
    if(k<0||style===3)desk(j,r,x-8.016,y,-2.656,-1,style,inside);
    packingBench(x-5.091,y,-4.767);
 }
 function guest(n){
  const i=Math.floor((n-1)/2)+1,x=n%2?-11.72:11.72,y=L[i],
   style=dusk?[1,2,0,3][n-1]:n-1,twin=style===1,code=i+1+'0'+(n%2?1:2),c=[accent,0x6f8983,0x976958,dusk?0x7b7c51:0x436883][style];
  const a=at(x,y,0),r={id,n,room:String(n),block:id,code,type:types[n-1],label:code+' · '+types[n-1],floor:i+1,
    plan:twin?'twin':style===2?'reading':style===3?'tatami':'ocean',x:a.x,y:a.y,z:a.z,u:x,base:y,h:H,w:8.94,slide:0,
    arrival:wp(x-.192,y,5.583,-.866,-.111),bed:wp(x-2.017,y,2.698,-1.33,-.1)};
  rooms.push(r);door(r);
  const inside=()=>roomHere()===r&&occupancy(r);
  guestShell(x,y,i);
  // A recessed sideboard and slatted feature wall behind the bed.
  const b=x-4.67,tailor=tailoring(r);
  roomRug(tailor,b,y,2.889,6.549,5.916,style===2?0xc9b896:(dusk?0xbdafa1:0xa6bcbd),true,twin);
  wall(b,y,-.063,6.177,3.135,.259,bone,lime);
  for(let j=-14;j<=14;j++)strip(f,[b+.202*j-.044,.157],[b+.202*j+.044,.149],y+.051,3.039,cedar,oak);
  headRail(tailor,b,y,c,style);
  if(style===2){
   for(let j of [-1,1])for(let k of [-1,1]){
    bar(f,[b+j*1.593,y+.073,2.003+k*1.401],[b+j*1.593,y+2.594,2.003+k*1.401],.039,brass);
    bar(f,[b+j*1.593,y+2.578,2.003+k*1.401],[b-j*1.593,y+2.578,2.003+k*1.401],.034,brass);
    box(b+j*1.593,2.003+k*1.401,.081,.081,y,y+2.603)
   }
   f.panel(b,y+2.612,2.003,3.191,.049,2.817,milk,wool)
  }
  if(twin){bedSet(r,b-.927,2.042,1.376,c,tailor);bedSet(r,b+.927,2.042,1.376,c,tailor)}
  else bedSet(r,b,2.042,2.722,c,tailor);
  for(let k of sides)nightstand(b+k*2.317,y,n,k);
  if(twin){
   for(let k of sides){
    stool(tailor,b+k*.939,y,4.177,1.365,.627,dusk?0xa8704d:0x789797);
    box(b+k*.939,4.177,1.369,.628,y,y+.49)
   }
  }else{
   stool(tailor,b,y,4.177,2.686,.714,dusk?0x7b7557:0xbca887);
   box(b,4.177,2.691,.72,y,y+.49)
  }
  // Screened bathroom with window seat and oval soaking tub.
  wall(x+1.718,y,-4.63,.209,3.137,4.945,bone,stone,f);
  wall(x+6.639,y,-1.12,4.533,3.137,.193,cedar,oak,f);
  for(let j=0;j<16;j++)strip(f,[x+4.68+j*.257,-.914],[x+4.773+j*.257,-.897],y+.04,3.075,umber,ipe);
  f.panel(x+5.32,y+.092,-6.384,5.916,.184,.863,0x564836,ipe);
  f.panel(x+5.32,y+.451,-6.369,5.994,.589,.926,cedar,oak);
  f.panel(x+5.32,y+.866,-6.319,6.058,.416,1.116,cedar,oak);
  for(let q=0;q<6;q++){
    const px=x+2.807+1.006*q;
    f.panel(px,y+.419,-5.875,.986,.486,.065,dusk?0xbc926b:0xcfa980,oak);
    f.panel(px,y+.851,-5.75,.993,.346,.032,dusk?0xc39671:0xd7ac86,oak);
    f.panel(px,y+.943,-5.722,.376,.024,.037,brass,metal)
  }
  f.panel(x+5.32,y+1.098,-6.319,6.109,.087,1.16,milk,stone);
  box(x+5.32,-6.319,6.131,1.181,y,y+1.167);
  for(let j of [3.811,6.946]){
   const u=x+j;
   f.panel(u,y+2.013,-6.846,1.833,1.53,.073,0x9aa9a8,metal);
   for(let k of sides)f.panel(u+.881*k,y+2.01,-6.799,.034,1.462,.026,honey,light);
   f.disc(u,y+1.22,-6.292,.318,.142,milk,stone,16);
   f.disc(u,y+1.292,-6.292,.246,.013,pale,plain,16);
   bar(f,[u,y+1.116,-6.756],[u,y+1.543,-6.756],.028,brass);
   bar(f,[u,y+1.541,-6.757],[u,y+1.54,-6.469],.028,brass)
  }

  const tub=x+6.239;
  arc(f,tub,y,-3.579,2.863,.061,1.569,trim,metal,.731,4);
  arc(f,tub,y+.059,-3.579,3.024,.608,1.697,milk,stone,.827,6);
  arc(f,tub,y+.667,-3.579,2.753,.016,1.427,0x79b7ae,plain,.681,6);
  bar(f,[tub-1.664,y,-3.593],[tub-1.664,y+.955,-3.593],.04,brass);
  bar(f,[tub-1.664,y+.955,-3.593],[tub-1.184,y+.955,-3.593],.039,brass);
  box(tub-.087,-3.579,3.211,1.725,y,y+.808);
  act(x+3.79,y,-3.617,1.614,'浴室 · 泡浴',()=>sit(r.label+' · 泡浴',tub-.576,y+1.17,-3.579,tub+2.66,y+1.013,-3.313),inside);
  // Tea salon or a small working library facing the balcony.
  tailor.cut();
  roomRug(tailor,x+4.84,y,5.049,5.631,5.043,pale);
  settee(tailor,x+4.876,y,3.883,3.68,bone);
  if(style===3)salonTable(x+4.73,y,5.826,true);
  else salonTable(x+4.867,y,5.88);
  const spine=x+6.409,library=style===2||style===3;
  wall(spine,y,-.717,3.674,3.101,.26,dark,ipe,f);
  for(const side of sides){
     f.panel(spine+side*1.822,y+1.59,-.427,.063,2.831,.479,cedar,oak);
     f.panel(spine+side*1.82,y+1.591,-.181,.019,2.831,.016,brass,metal)
  }
  f.panel(spine,y+2.926,-.411,3.614,.063,.459,cedar,oak);
  if(!library){
     f.panel(spine,y+.413,-.421,3.571,.826,.474,cedar,oak);
     for(let j=-1;j<=1;j++){
        f.panel(spine+1.172*j,y+.456,-.169,1.149,.678,.048,0xb49773,oak);
        f.panel(spine+1.172*j,y+.711,-.128,.306,.021,.034,brass,metal)
     }
  }
  for(let j=library?0:1;j<4;j++){
     const y0=y+.651+j*.596;
     f.panel(spine,y0,-.426,3.612,.053,.489,cedar,oak);
     f.panel(spine,y0-.032,-.321,3.421,.011,.017,0xffe8c8,light);
     journals.shelf(spine,y0+.0265,-.206,17*n+5*j+Number(dusk),j%2)
  }
  box(spine,-.31,3.674,.348,y,y+2.998);
  bedside(x+4.816,y+2.177,5.857,y+3.113,.527);
  tailor.cut();windowSalon(tailor,r,style,inside);
  // Private loggia, sliding opening on the central sightline.
  tailor.cut();
  settee(tailor,x+4.133,y,12.919,3.238,pale,true);
  tailor.finish();
  vase(x-6.829,y,13.556,1.015,n);box(x-6.829,13.556,.702,.701,y,y+1.18);
  f.panel(x-4.859,y+.054,-6.411,6.426,.108,.782,0x4c3b2e,ipe);
  arc(f,x-4.859,y+.082,-6.411,6.567,2.963,.886,cedar,oak);
  for(let i=0;i<6;i++){
   f.panel(x-7.496+.992*i,y+1.586,-5.933,.948,2.887,.088,i%2?cedar:bone,i%2?oak:stone);
   f.panel(x-7.112+.992*i,y+1.341,-5.867,.026,.507,.047,brass,metal)
  }

  box(x-4.859,-6.366,6.575,1.022,y,y+3.05);
  roomFinish(x,y,style);
  act(x-.192,y,5.583,1.997,'客房休息 · '+r.label,()=>roomMenu(r),inside);
  act(x-2.017,y,2.698,2.04,'床侧 · 休息与房卡',()=>roomMenu(r),inside);
  act(x+2.397,y,4.392,1.37,'客厅 · 临窗小坐',()=>roomMenu(r),inside);
  act(x+1.519,y,13.211,1.809,'阳台 · 观景',()=>sit(r.label+' · 阳台',x+4.219,y+1.36,13.024,x+1.159,y+.748,22),inside);
  act(x,y,-5.217,1.178,'客房 · 查看房卡',()=>Life9.service(id),inside);
  const [ux,uy,uz,vx,vy,vz,fov]=portraits[n-1];
  shots[id+'-'+n]={eye:[x+ux,y+uy,uz],target:[x+vx,y+vy,vz],fov}
 }
 function counter(x,y,z,title,keys){
  const w=keys?keys.length*1.18+1.364:7.166;
  arc(f,x,y,z,w,1.023,1.288,!keys&&dusk?ash:cedar,!keys&&dusk?stone:oak,.436);
  arc(f,x,y+.981,z,w+.168,.10,1.411,bone,stone,.442);
  f.panel(x,y+.944,z+.658,w-.716,.031,.03,honey,light);
  f.panel(x,y+.087,z+.647,w-.745,.173,.024,trim,metal);
  for(let i=0;i<27&&(keys||!dusk);i++){
   const u=x+(i-13)*(w-.841)/27;
   strip(f,[u-.026,z+.66],[u+.027,z+.68],y+.166,.737,umber,ipe)
  }
  box(x,z,w+.165,1.406,y,y+1.123);
  if(keys){
   sell(title,x,y,z,keys);vase(x-w/2+.46,y+1.083,z,.484,31);
   wall(x,y,z-2.884,w+.086,y===0?3.878:3.52,.38,trim,ipe,f);
   for(let j=0;j<3;j++){
    f.panel(x,y+1.56+.649*j,z-2.541,w-.463,.07,.408,brass,metal);
    f.panel(x,y+1.522+.649*j,z-2.403,w-.496,.018,.043,honey,light);
    serviceShelf(x,y,z,w,j)
   }
  }else{
   act(x,y,z+1.899,2.913,name+' · 入住与退房',()=>Life9.service(id));
   for(let k of sides){
    vase(x+2.838*k,y+1.082,z,.478,13);
    f.panel(x+k*1.631,y+1.269,z,.492,.327,.046,dark,metal,.022,[-.149,0,0]);
    f.panel(x+k*1.631,y+1.11,z,.434,.033,.361,brass,metal)
   }
   f.disc(x,y+1.115,z+.214,.1,.063,brass,metal,16);
   f.disc(x,y+1.191,z+.214,.042,.088,brass,metal,14)
  }
  if(keys||!dusk)for(let i=-1;i<=1;i++)pendant(x+i*1.662,y+2.499+.141*abs(i),z,y+clear(y===0?0:3),.421)
 }
 function meals(x,y,z){
  rug(x,y,z,4.299,3.272,dusk?0xb4a389:0x859b95);
  f.disc(x,y+.395,z,.183,.693,cedar,oak,12);
  f.disc(x,y+.776,z,.821,.107,bone,stone,28);
  box(x,z,1.434,1.44,y,y+.841,'seat');vase(x,y+.833,z,.33,9);
  for(let k of sides){
   const u=x+k*1.216;
   f.disc(u,y+.287,z,.218,.437,umber,ipe,12);
   f.disc(u,y+.512,z,.388,.138,tint,wool,18);
   for(let j=-5;j<5;j++){
    const p=i=>[u+k*.356*cos(.25*i),z+.356*sin(.25*i)];
    strip(f,p(j),p(j+1),y+.452,.526,trim,wool)
   }
   box(u,z,.807,.761,y,y+1.01,'seat');
   const v=x+k*.543;
   f.disc(v,y+.845,z,.217,.034,brass,metal,18);
   f.disc(v,y+.866,z,.191,.026,milk,stone,18);
   f.panel(v,y+.89,z,.257,.03,.089,trim,wool);
   f.disc(v-k*.11,y+.854,z+k*.367,.094,.031,milk,stone,12);
   f.disc(v-k*.11,y+.92,z+k*.367,.067,.116,milk,stone,14);
   f.disc(v-k*.11,y+.982,z+k*.367,.057,.006,0x714834,plain,14)
  }
  pendant(x,y+2.32,z,y+clear(y===0?0:3),.522);
  act(x,y,z+1.39,1.669,'早餐厅 · 入座',()=>sit(name+' · 早餐',x+.999,y+1.328,z,x-.738,y+.861,z-.016))
 }
 function seat(x,y,z,title,c){
  rug(x,y,z+1.152,5.604,4.316,pale);
  bench(x,y,z,4.121,c);table(x,y,z+1.815,1.998);
  act(x+1.476,y,z+1.53,1.898,title,()=>sit(title,x+.558,y+1.328,z+.137,x-2.69,y+.813,z+11))
 }
 // The high threshold is a recessed lintel, never a second collision plane
 // in the opening. Blades are set between continuous upper and lower rails.
 function screen(x,y,z,w,h,along=false){
  const n=Math.ceil(w/(dusk?.213:.267)),theta=(along?PI/2:0)+(dusk?.415:-.534);
  for(const v of [y+.07,y+h-.07])m.panel(x,v,z,along?.202:w,.104,along?w:.202,trim,metal);
  for(let j=0;j<n;j++){
   const offset=(j+.5)*w/n-w/2;
   const pt=(a,b)=>[x+(along?0:offset)+a*.031*cos(theta)+b*.1175*sin(theta),
      z+(along?offset:0)+b*.1175*cos(theta)-a*.031*sin(theta)];
   for(let k of sides){
    strip(m,pt(-1,k),pt(1,k),y+.095,h-.19,cedar,oak);
    strip(m,pt(k,-1),pt(k,1),y+.095,h-.19,cedar,oak)
   }
  }
  box(x,z,along?.24:w,along?w:.24,y,y+h)
 }
 function guestShell(x,y,i){
  const h=clear(i),sign=Math.sign(x);
  for(let k of sides){
   const u=x+8.908*k,outside=sign===k;
   wall(u,y,-1.287,.446,h,11.806,plaster);
   wall(u,y,13.055,.446,h,4.438,plaster);
   if(outside){
    wall(u,y,7.726,.446,.631,6.22,bone);
    wall(u,y+2.829,7.726,.446,h-2.829,6.22,plaster);
    glassRun([u-.128*k,4.616],[u-.128*k,10.836],y+.631,2.198,2.104);
    f.panel(u,y+.621,7.726,.569,.057,6.295,milk,stone);
    screen(u+k*.387,y+.635,5.781,2.33,2.194,true);
    // Outer edge is a service ledge, sealed off from the guest corridor.
    wall(u+k*.799,y,-7.199,1.213,h,.431,ash);
    wall(u+k*.799,y,15.039,1.213,h,.47,plaster);
    wall(k*21.647,y,3.909,.671,.694,21.816,ash);
    m.panel(k*21.647,y+.694,3.909,.718,.041,21.872,flint,metal);
   }else{
    wall(u,y,7.726,.446,h,6.22,dusk?bone:plaster);
    artwork(u-k*.254,y+1.724,7.604,-k,2.459,(i+(dusk?1:0))%3);
    credenza(u-k*.482,y,7.604,-k,.536,3.208,.808);
    vase(u-k*.505,y+.808,7.074,.413,9,false);
   }
   // 440 mm stone cheeks and a separate sliding threshold.
   wall(x+k*7.983,y,11.833,1.863,h,.472,plaster);
   glassRun([x+k*.996,11.731],[x+k*7.074,11.731],y,2.821,2.124);
   wall(x+k*3.532,y+2.821,11.834,7.082,h-2.821,.489,plaster);
   f.panel(x+k*4.049,y+.022,11.643,6.147,.044,.329,trim,metal);
   f.panel(x+k*4.049,y+2.975,11.257,6.147,.087,.225,trim,metal);
   for(let j=0;j<=11;j++){
    const t=x+k*(1.081+.534*j);
    f.panel(t,y+2.911,11.258,.015,.052,.021,brass,metal)
   }
   f.panel(u-k*.238,y+.05,2.051,.034,.1,17.938,flint,stone);
   f.panel(x+k*4.96,y+.051,-7.015,7.823,.102,.051,flint,stone)
  }
  // A recessed privacy shutter can never obstruct the central route or the sofa.
  const edgeX=x+sign*(dusk?6.42:6.999);
  if(!dusk)screen(edgeX,y,14.721,3.167,h);
  const w=(dusk?3.87:4.72);
  trough(x-sign*5.187,y,dusk?16.012:15.498,w,.695,.634,17+i*sign);
  if(!dusk){
   // Alternating solid parapets veil the lower half of the bedroom glass.
   const A=i===1?12.99:10.06;
   m.panel(A*sign,y+.427,15.223,6.613,.847,.288,plaster,stone);
   m.panel(A*sign,y+.838,15.223,6.623,.054,.361,flint,metal);
   box(A*sign,15.223,6.613,.305,y,y+.864,'rail')
  }
  f.panel(x,y+.013,13.343,17.28,.021,3.116,cedar,oak);
  for(let i=0;i<18;i++)f.panel(x,y+.024,11.879+.172*i,17.24,.002,.007,umber,ipe)
 }
 function column(x,y,z,h,w=.389){
  const c=dusk?0xb5a18b:0xe3e3dc;
  const shaft=(B,y0,y1,size,col,M)=>{
   B.panel(x,y+(y0+y1)*.5,z,size,y1-y0,size,col,M)
  };
  shaft(m,0,.239,w+.187,ash,stone);
  shaft(m,.235,.346,w+.047,trim,metal);
  shaft(m,.344,h-.088,w,c,dusk?oak:stone);
  shaft(m,h-.089,h,w+.122,trim,metal);
  for(let side of sides){
   f.panel(x+w*.403*side,y+(h+.24)/2,z+.5*w,.024,h-.46,.024,dusk?umber:bone,metal);
   bar(f,[x+w*.336*side,y+.297,z+w*.5],[x+w*.336*side,y+.297,z+w*.5+.039],.021,brass,metal,6)
  }
  box(x,z,w+.145,w+.145,y,y+h,'post')
 }
 // Split-window piers give the long galleries thick reveals and opaque
 // rear corners. Local U runs parallel to the wall.
 function gallery(i,side,a,b,z,sill,c=plaster){
  const y=L[i],h=clear(i),w=b-a,offset=(a+b)*.5;
  const block=(pos,bottom,W,H,D,C)=>side?wall(z,y+bottom,pos,D,H,W,C):wall(pos,y+bottom,z,W,H,D,C);
  const height=i===0?3.71:i===3?2.965:2.788;
  block(offset,0,w,sill,.504,c);
  block(offset,height,w,h-height,.504,c);
  const p=t=>side?[z-.159*side,t]:[t,z+.158];
  glassRun(p(a),p(b),y+sill,height-sill,i===0?2.643:2.117);
  m.panel(side?z:offset,y+sill,side?offset:z,side?.596:w,.044,side?w:.596,bone,stone)
 }
 function facade(){
  for(let i=0;i<4;i++){
   const y=L[i],h=clear(i),guest=i===1||i===2;
   // Rear stone core, stair light, corner windows and a shaded lift lobby.
   let p=-22;
   for(let [a,b] of [[-18.4,-10.1],[-6.54,1.56],[9.32,18.64]]){
    wall((p+a)*.5,y,-17.116,a-p,h,.519,plaster);
    gallery(i,0,a,b,-17.116,i===0?(a< -10?1.336:2.223):(a< -10?.94:1.731));p=b
   }
   wall((p+22)*.5,y,-17.116,22-p,h,.519,plaster);
   for(let k of sides){
    const X=21.73*k;
    wall(X,y,-15.654,.537,h,2.414,ash);
    gallery(i,k,-14.447,-9.482,X,.722);
    wall(X,y,-8.241,.537,h,2.482,plaster);
    if(!guest){
     gallery(i,k,-7.001,.197,X,.396);
     wall(X,y,1.99,.537,h,3.586,bone);
     gallery(i,k,3.783,9.431,X,.361);
     wall(X,y,10.911,.537,h,2.96,plaster);
     // The taller reception floor and the set-back fourth-floor club have
     // different reveals. A 7.6 m unobstructed opening leads to the desk.
     const Z= i===0?12.269:11.37,opening=i===0?3.81:4.17;
     wall(k*19.721,y,Z,4.026,h,.628,plaster);
     wall(k*(opening+1.216),y,Z,2.432,h,.628,dusk?bone:plaster);
     const A=opening+2.432,B=17.708;
     glassRun([k*A,Z-.221],[k*B,Z-.221],y,i===0?3.715:2.877,2.534);
     wall(k*(B+A)*.5,y+(i===0?3.715:2.877),Z,B-A,h-(i===0?3.715:2.877),.628,plaster);
     screen(k*(dusk?17.28:7.332),y,Z+.481,2.58,h);
     if(i===0){
      wall(k*20.412,y,13.921,.724,h,2.835,plaster);
      wall(k*20.521,y,4.425,.413,h,.565,ash)
     }
    }
    const Y=y+h*.5;
    strip(far,[k*21.848,-17.26],[k*21.848,14.929],y,h,ash);
    strip(far,[k*21.862,-12.12],[k*21.862,9.84],y+.684,h-1.265,flint);
    strip(far,[k*2.79,11.879],[k*21.89,11.879],y,h,0x596974);
    strip(far,[k*17.92,14.91],[k*21.89,14.91],y,h,plaster);
    far.panel(k*3.15,Y,14.371,.669,h,1.497,milk)
   }
   strip(far,[-22,-17.25],[22,-17.25],y,h,ash);
   strip(far,[-2.79,1.442],[2.79,1.442],y,h,trim);
   if(guest){
    if(dusk)glassRun([-2.6,10.864],[2.6,10.864],y,h,2.73);
    else{
     glassRun([-2.6,14.63],[2.6,14.63],y,h,1.85);
     m.panel(0,y+h-.121,14.814,5.423,.243,.634,milk,stone)
    }
    for(let k of sides){
     m.panel(k*2.865,y+h/2,15.072,.692,h,.765,dusk?cedar:milk,dusk?oak:stone);
     box(k*2.865,15.072,.692,.765,y,y+h);
     f.panel(k*2.548,y+.049,1.939,.087,.098,17.462,flint,stone)
    }
    tree(i===1?-1.13:1.13,y,8.32,.843,12+i);
    f.panel(0,y+.006,-9.391,37.53,.009,2.373,dusk?0xb5aaa1:0xa0b2b5,wool)
   }
   if(dusk&&i===3){
    // The upper lounge retreats behind a recessed outer gallery.
    for(const k of sides)m.panel(k*11.741,y+h-.206,13.293,16.611,.413,.847,plaster,stone)
   }
   if(i===3)for(let k of sides){
    column(3.58*k,y,13.4,h);column(19.44*k,y,13.78,h);
    trough(k*7.738,y,14.774,4.77,.819,.682,8+k)
   }
  }
  // Shear walls outside the two guest suites carry the sitting-room end.
  for(const k of sides){
   const x=20.736*k;
   if(dusk){
    // Two unequal vertical sunrooms interrupt the horizontal floor plates.
    // Deep portal jambs descend into the raised gardens. The privacy blades
    // are outside the guard and do not reduce the private seating setback.
    const W=k<0?6.332:4.603,X=k*(21.801-.5*W),H=L[3]+(k<0?3.113:.22);
    wall(x,0,15.847,.943,deck-.403,1.342,ash);
    for(let j of sides){
     const U=X+j*(W*.5-.24);
     wall(U,0,16.783,.48,H,3.031,plaster);
     m.panel(U,H*.5,18.303,.361,H,.054,bone,stone);
     far.panel(U,H*.5,16.783,.48,H,3.031,plaster)
    }
    m.panel(X,H-.216,16.882,W,.432,3.225,plaster,stone);
    m.panel(X,H-.435,16.882,W-.969,.042,2.881,cedar,oak);
    far.panel(X,H-.216,16.882,W,.432,3.225,plaster);
    wall(X,0,17.628,W-.948,L[1]-.054,.416,0xbcb7ae);
    f.panel(X,2.792,17.843,W-1.542,3.59,.029,trim,metal);
    f.panel(X,2.792,17.872,W-1.673,3.423,.048,bone,stone);
    for(let j=0;j<5;j++){
     const u=X+(j-2)*(W-2.176)/5;
     f.panel(u,2.792,17.921,.156,1.262+1.168*(1+cos(j*1.17+k*.3))*.75,.097,cedar,oak)
    }
    for(let j=0;j<6;j++){
     const x=X+(j-2.5)*(W-1.737)/6;
     blades(x,.385,19.117,1.28+j*.112,9+j,8)
    }
    screen(X,L[1]-.105,18.036,W-.968,H-L[1]-.339);
    for(const y of [L[1]-.23,L[2]-.223]){
     m.panel(X,y,16.809,W-.96,.269,2.285,ash,stone);
     m.panel(X,y,18.114,W-.933,.111,.248,trim,metal)
    }
    // An asymmetrical recessed centre spine with a book-matched stone face.
    if(k<0){
     wall(-1.48,L[1]-.246,16.151,2.48,deck-L[1]+.248,2.692,bone);
     m.panel(0,L[1]-.564,16.334,7.403,.351,2.769,bone,stone);
     screen(.491,L[1]-.242,17.113,1.46,deck-L[1]+.237);
     far.panel(-.717,(deck+L[1])*.5,16.151,4,deck-L[1],2.692,bone);
     for(let y of [L[1],L[2],L[3]])f.panel(-1.476,y+.736,17.504,2.468,.016,.017,trim,metal);
     trough(-.194,L[3],17.802,4.565,.634,.647,6)
    }
   }else{
    wall(x,0,15.54,1.233,deck-.403,.653,plaster);
    for(const B of [m,far])B.panel(x,deck*.5,15.844,1.321,deck,.208,milk,stone)
   }
  }
 }
 // The roof is a swept section. Rafters, main beams, drip and collision
 // reference the same interpolated surface, including the pitched edge.
 function canopy(){
  function roof(xs,start,end,section){
   const reg=ctx.skin(.267),supports=xs.slice(1,-1);
   if(!dusk)xs=xs.flatMap((x,i)=>i+1<xs.length?[x,(x+xs[i+1])*.5]:[x]);
   const point=(x,v)=>[x,deck+section(x),v],lower=(a,t)=>[a[0],a[1]-t,a[2]];
   const up=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
   const cross=(a,b,drop,H,D,c,M,B=m)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    B.panel((a[0]+b[0])*.5,(a[1]+b[1])*.5-drop,(a[2]+b[2])*.5,hypot(dx,dy,dz)+.012,H,D,c,M,0,[0,-Math.atan2(dz,dx),Math.atan2(dy,hypot(dx,dz))])
   };
   const Z=[start+2.08,(start+end)*.5,end-2.21];
   for(let k=0;k<xs.length-1;k++){
    const x=xs[k],X=xs[k+1],a=point(x,start),b=point(x,end),c=point(X,end),d=point(X,start);
    reg(a,b,c,d);
    for(const B of [m,far]){
     B.face(a,b,c,d,dusk?0xc1beb6:milk,metal);
     B.face(lower(d,.267),lower(c,.267),lower(b,.267),lower(a,.267),dusk?bone:plaster,stone);
     const fascia=(u,v)=>B.face(u,v,lower(v,.267),lower(u,.267),plaster,stone);
     fascia(b,c);fascia(d,a);
     if(!k)fascia(a,b);if(k===xs.length-2)fascia(c,d)
    }
    for(let [u,v] of [[a,d],[b,c]]){
     cross(u,v,.014,.056,.114,flint,metal);
     cross(u,v,.243,.056,.151,trim,metal)
    }
    for(const z of Z)cross(point(x,z),point(X,z),.615,.402,.261,dusk?trim:plaster,dusk?metal:stone);
    const count=Math.ceil((X-x)/.671);
    for(let j=0;j<count;j++){
     const t=(j+.5)/count,A=up(a,d,t),B=up(b,c,t);
     f.panel(A[0],A[1]-.339,(end+start)*.5,.091,.161,end-start-.275,dusk?cedar:bone,oak);
     if((j+1)%4===0)f.panel(A[0],A[1]+.007,(end+start)*.5,.034,.021,end-start-.111,flint,metal)
    }
   }
   for(const x of supports){
    if(abs(x)<2.5)continue;
    const h=section(x)-.812;
    for(const z of Z){
     column(x,deck,z,h,dusk?.421:.427);
     if(z===Z[2]){
      m.panel(x,deck+h-.048,z,1.437,.204,.48,dusk?trim:bone,dusk?metal:stone);
      for(let k of sides){
       f.panel(x+k*.662,deck+h-.169,z,.061,.073,.392,brass,metal);
       f.panel(x+k*.213,deck+h/2,z+.021,.028,h-.38,.172,cedar,oak);
       f.panel(x+k*.218,deck+h/2,z+.021,.03,h-.481,.04,honey,light)
      }
     }
     far.panel(x,deck+h*.5,z,.348,h+.723,.348,dusk?trim:milk);
     for(let k of sides)f.panel(x+k*.146,deck+h-.013,z,.023,.274,.36,trim,metal)
    }
   }
  }
  if(dusk){
   roof([-22.78,-20,-12.91,-3.68,-1.627],-6.41,13.652,x=>4.211-.016*x);
   roof([1.627,3.68,12.91,20,22.78],-4.587,12.182,x=>4.843+.021*x)
  }else{
   roof([-23.81,-20.31,-13.07,-4.18,0,4.18,13.07,20.31,23.81],-6.628,13.807,
    x=>4.922+.897*sin(x*.128)-.869*cos(.193*x))
  }
  // A separate low, wide porte-cochère rests on stone plinths rather than
  // on the glass frontage. A fine shadow joint separates the fascia.
  const w=dusk?6.952:6.34,z=16.796;
  // Small rooftop lift shelter, including the return panels and coping.
  const capY=deck+3.642;
  m.panel(5,capY,-15.146,5.105,.183,3.441,plaster,stone);
  box(5,-15.146,5.105,3.441,capY-.092,capY+.092,'slab');
  for(let k of sides){
   const u=5+k*2.063;
   wall(u,deck,-15.042,.298,3.571,2.741,plaster);
   f.panel(u-.178*k,deck+1.663,-13.742,.046,3.327,.076,brass,metal)
  }
  const sheet=ctx.skin(.236);
  const line=x=>dusk?20.711:19.834+1.605*(1-x*x/(w*w));
  const h=4.184;
  for(let i=0;i<12;i++){
   const x=w*(i/6-1),u=w*((i+1)/6-1),a=[x,h,12.252],b=[x,h,line(x)],c=[u,h,line(u)],d=[u,h,12.252];
   sheet(a,b,c,d);
   const low=v=>[v[0],h-.236,v[2]];
   for(const B of [m,far]){
    B.face(a,b,c,d,ash,stone);B.face(low(a),low(d),low(c),low(b),cedar,oak);
    const edge=(p,q)=>B.face(p,q,low(q),low(p),dusk?trim:milk,metal);
    edge(b,c);if(!i)edge(a,b);if(i===11)edge(c,d);
    edge(d,a)
   }
   strip(m,[x,line(x)+.01],[u,line(u)+.01],3.977,.032,brass,metal)
  }
  for(const X of [-3.483,3.483]){
   for(const Z of [12.832,18.423]){
    column(X,0,Z,3.496,.416);
    far.panel(X,1.971,Z,.416,3.942,.416,bone)
   }
   m.panel(X,3.834,z,.246,.235,7.612,cedar,oak)
  }
  for(let Z of [12.832,18.423])m.panel(0,3.609,Z,w*2-.61,.229,.357,trim,metal);
  for(let j=-9;j<=9;j++){
   const x=j*w/10,end=line(x)-.225;
   f.panel(x,3.843,(12.31+end)*.5,.112,.214,end-12.31,cedar,oak);
   if(abs(j)===4)f.panel(x,3.733,15.656,.051,.014,4.858,honey,light)
  }
  const style={bg:dusk?'#464443':'#2e424e',rim:'#b4ac96',ink:'#fcf8ee'};
  m.panel(0,3.124,18.423,3.369,.802,.157,dark,metal);
  box(0,18.423,3.369,.157,2.723,3.525);
  R8.plaque(group,0,3.124,18.512,name,dusk?'I B I S    /    I N N':'B R I S A    /    I N N',3.248,0,style);
  m.panel(0,.621,3.846,2.489,.651,.063,dark,metal);
  R8.plaque(group,0,.621,3.884,'← 楼梯　前台　电梯 →','S T A I R   /   D E S K   /   L I F T',2.4,0,style);
 }
 function trough(x,y,z,w,d,h,seed){
  box(x,z,w,d,y,y+h);
  m.panel(x,y+.068,z,w-.269,.138,d-.169,dark,metal);
  m.panel(x,y+h*.5+.059,z,w,h-.118,d,plaster,stone);
  m.panel(x,y+h,z,w-.121,.015,d-.139,0x5b584a,ipe);
  const n=Math.ceil(w/(w>7?.812:.532));
  for(let j=0;j<n;j++){
   const u=x+w*((j+.5)/n-.5),s=.477+.356*hash(seed,j);
   foliage(u,y+h,z,s,j+seed);
   if(j%3===0)sprig(f,u,y+h,z,.74*s,seed+j,false,7);
   if(j%2!==0)plantingList.push({x:u,y:y+h+.134,z:z+d*.5+.054,w:.692*s,h:.675*s,d:.108*s,seed:seed+j,trail:true});
   if(j%3!==1)for(let k=0;k<4;k++){
    const a=u+.086*sin(j+k),b=y+h+.211-k*.124*s,v=z+d*.5+.063;
    f.face([a,b,k?v:z],[a-.092,b-.122,v+.049],[a-.062,b-.201,v+.092],[a+.111,b-.114,v+.037],k%2?0x637f59:0x799065,plain)
   }
  }
 }
 function grove(x,y,z,h,seed){
  const p=[x,y,z],q=[x+.155,y+.395*h,z-.112];
  bar(m,p,q,.116,umber,ipe,7);
  for(let j=0;j<6;j++){
   const a=j*2.399+seed,r=h*(.148+.143*hash(seed,j)),s=h*(.256+.112*hash(j,seed));
   const end=[x+r*sin(a),y+h*(.541+.273*hash(j+7,seed)),z+r*cos(a)],fork=lerp(q[1],end[1],.551);
   const mid=[lerp(q[0],end[0],.71),fork,lerp(q[2],end[2],.71)];
   bar(m,q,mid,.057,umber,ipe,4);bar(m,mid,end,.032,umber,ipe,4);
   crown(...end,s*.899,seed+j)
  }
 }
 function arrival(){
  // Curved mineral beds are arranged as islands rather than a continuous
  // planter. One group recedes to make a sheltered pocket for a low seat.
  function bed(x,z,w,d,h,seed){
   const r=min(w,d)*.454;
   arc(m,x,0,z,w-.189,.107,d-.189,trim,metal,r-.085);
   arc(m,x,.108,z,w,h-.108,d,bone,stone,r);
   arc(m,x,h,z,w-.182,.036,d-.182,0x605641,R8.frameMat,r-.087);
   const W=w*.5,D=d*.5;
   box(x,z,w-2*r+.061,d,0,h+.319);box(x,z,w,d-2*r+.122,0,h+.319);
   for(let k of sides)for(let t of sides)box(x+k*(W-r*.769),z+t*(D-r*.769),r*1.263,r*1.263,0,h+.359);
   for(let j=0;j<12;j++){
    const a=seed+j*2.399,R=(j/11)**.526,u=x+(W-.488)*R*sin(a),v=z+(D-.521)*R*cos(a);
    const s=.94+.637*hash(j+72,seed);
    if(j%4===3){
     const r=.427+.297*hash(seed,j+8),a=j*2.399;
     const p=(k,t)=>{
      const b=a+PI*k/3.5,d=r*(.73+.298*hash(j,k%7))*[1,.946,.68][t];
      return [u+d*cos(b)+.114*t,h+.031+r*[0,.288,.391+.189*hash(k%7,j)][t],v+.866*d*sin(b)]
     };
     for(let k=0;k<7;k++){
      for(let t=0;t<2;t++)f.face(p(k,t),p(k+1,t),p(k+1,t+1),p(k,t+1),k%2?0x9e9a90:0x898b81,stone);
      f.face(p(k,2),p(k+1,2),[u+.189,h+r*.598,v],p(k,2),0xb4b2a9,stone)
     }
     blades(u-.384,h+.047,v+.244,.843,seed+j,9)
    }else foliage(u,h+.038,v,s,seed+j)
   }
   // The underplanting runs into the toe of the edging, with an open
   // mulch collar at the foot of each small tree.
   for(let j=0;j<26;j++){
     const a=j*2.399+seed,r=.61+hash(seed,j)*.379;
     const u=x+r*(W-.337)*cos(a),v=z+r*(D-.316)*sin(a),s=.439+.341*hash(j,seed);
     clump(u,h+s*.205,v,s*.521,s*.411,s*.529,seed*233+j,sage)
   }
   return h+.036
  }
  for(const k of sides){
   const lead=(k>0)===dusk;
   const u=k*(lead?8.438:8.991),v=lead?18.45:16.844;
   const soil=bed(u,v,lead?7.683:6.621,lead?5.906:4.905,lead?.496:.328,k+4);
   grove(u-.718*k,soil,v-.618,lead?4.887:3.353,13+k);
   // A seat projects out of the shadow joint facing the walk.
   const B=u+k*.226,F=v+(lead?3.074:2.641);
   wall(B,0,F,3.308,.374,.311,flint);
   for(let j=-2;j<=2;j++)m.panel(B,.415,F+j*.125,3.587,.082,.111,cedar,oak);
   if(dusk){
    const X=17.24*k;
    bed(X,19.606,8.81,2.406,.346,k+21);
    const soil=bed(k*13.908,15.744,3.302,3.451,.702,k+32);
    grove(k*13.761,soil,15.901,k>0?4.421:3.182,32+k)
   }else{
    const V=lead?16.155:18.526;
    const H=bed(k*17.31,V,8.603,5.316,lead?.338:.612,k+13);
    grove(k*17.486,H,V-.516,lead?3.722:5.348,18+k);
    grove(k*19.689,H,V+.478,2.686,26+k);
    const x=lead?14.367:12.962;
    bed(k*x,lead?20.038:15.146,3.763,2.55,.332,k+34)
   }
   // Low side gardens leave a continuous pedestrian slot at both ends.
   for(let j=0;j<3;j++){
    const z=-12.487+j*11.45;
    arc(m,k*24.819,0,z,3.475,.321,9.32,ash,stone,1.24);
    arc(m,k*24.819,.32,z,3.234,.018,9.093,0x675d4e,R8.frameMat,1.182);
    for(let l=0;l<27;l++){
       const s=.625+hash(j+8,l)*.57,X=k*24.819+1.087*sin(l*2.4+k);
       clump(X,.323+s*.215,z+.291*(l-13),.49*s,.33*s,.46*s,j*542+l,sage)
    }
    box(k*24.819,z,3.475,9.32,0,.749);
    for(let t=-3;t<=3;t++){
     const x=k*(24.821+.618*sin(t*4+j));
     foliage(x,.319,z+t*1.221,1.219,t+44+j);
     if(t%2===1)sprig(f,x,.318,z+t*1.221,1.119,j+t,false,7)
    }
   }
   trough(12.421*k,0,-19.611,14.205,2.272,.458,13);
   // Stone paving is a surface finish. No extra step at either spawn.
   for(let j=0;j<9;j++){
    const x=k*(1.273+j*.015),z=12.719+j*1.083;
    m.panel(x,.006,z,abs(x)*2-.013,.012,1.062,j%3?0xe2e0d9:0xd7d5ce,stone);
    if(j%3===1){
     f.panel(k*2.337,.015,z,.078,.011,.718,trim,metal);
     f.panel(k*2.337,.021,z,.034,.004,.612,honey,light)
    }
   }
  }
 }
 // Light is inside the perimeter pocket, above the projecting plaster lip.
 function cove(x,y,z,w,d){
  f.panel(x,y-.059,z,w,.117,d,plaster,plain);
  for(const s of sides){
   const u=x+s*(w*.5-.019);
   strip(f,[u+s*.046,z-d*.5+.071],[u+s*.046,z+d*.5-.071],y-.11,.034,honey,light);
   f.panel(u,y-.135,z,.158,.042,d,bone,stone);
   const a=u+s*.034,b=u+s*.147;
   f.face([a,y-.079,z-d*.5],[b,y-.028,z-d*.5],[b,y-.028,z+d*.5],[a,y-.079,z+d*.5],0xe9d4a9,light);
   strip(f,[x-w*.5+.078,z+s*(d*.5+.027)],[x+w*.5-.078,z+s*(d*.5+.027)],y-.11,.034,honey,light);
   f.panel(x,y-.135,z+s*(d*.5-.018),w-.155,.042,.159,bone,stone);
   for(let k of sides){
    const tx=x+s*w*.378,tz=z+k*d*.386;
    // The lamps sit flush with the recess. A short ring and an opal disk
    // have no hidden backs or sidewalls inside the ceiling.
    const p=(r,k)=>[tx+r*cos(k*PI/4),y-.119,tz+r*sin(k*PI/4)];
    for(let k=0;k<8;k++){
     f.face(p(.097,k),p(.097,k+1),p(.066,k+1),p(.066,k),trim,metal);
     if(k%2===0)f.face(p(0,k),p(.066,k),p(.066,k+1),p(.066,k+2),honey,light)
    }
   }
  }
 }
 // Three flush doors above recessed toe-kicks. Keep the cabinet, its
 // feet, rear cleat and adjacent wall on one measured datum.
 function credenza(x,y,z,side,w,d,h){
    const body=dusk?0x8b684f:0xb19271,timber=dusk?0x865a40:0xa5825c;
    const W=w*.5,front=x+side*W,top=y+h;
    f.panel(x,y+.067,z,w-.091,.134,d-.144,0x43342c,ipe);
    for(const k of sides)for(const j of sides){
       f.panel(x+k*(W-.059),y+.069,z+j*(d*.5-.119),.059,.138,.063,bronzeTone,metal)
    }
    f.panel(x,y+.135,z,w+.008,.022,d-.014,brass,metal);
    f.panel(x,y+.142+(h-.184)*.5,z,w,h-.184,d,body,oak);
    f.panel(x,top-.022,z,w+.046,.046,d+.046,dusk?0xe9dbbf:0xe9e5d8,stone);
    const gap=.018,span=d/3;
    for(const j of [-1,0,1]){
       const v=z+j*span;
       f.panel(front+.007*side,y+.153+(h-.216)*.5,v,.021,h-.216,span-gap,timber,oak);
       const u=front+side*.026;
       f.panel(u,y+h-.152,v,.024,.025,.272,brass,metal);
       f.panel(u,y+h-.172,v,.021,.008,.247,0x604b36,ipe);
       if(j!==1)f.panel(front+.012*side,y+.155+(h-.219)*.5,v+.5*span,.009,h-.219,.008,dark,ipe)
    }
    box(x,z,w+.054,d+.046,y,y+h);
    // A tray and two cloth-bound photography volumes on the far end.
    const u=x+side*.012,v=z-d*.292;
    for(let j=0;j<2;j++){
       const base=top+j*.061,Y=base+.03,S=.331-.027*j,Q=.422-.069*j;
       f.panel(u,Y,v,S-.014,.048,Q-.013,0xe6d9bf,plain);
       for(const edge of sides)f.panel(u,Y+edge*.027,v,S,.006,Q,j?accent:trim,wool);
       f.panel(u+side*(S*.5-.004),Y,v,.01,.061,Q,j?accent:trim,wool);
       f.panel(u+side*S*.5,Y,v,.006,.006,Q*.55,brass,metal)
    }
 }
 function roomFinish(x,y,style){
  cove(x-4.652,y+clear(1),4.362,7.392,7.464);
  cove(x+4.615,y+clear(1),5.136,6.931,7.963);
  cove(x+5.257,y+clear(1),-4.145,5.394,3.617);
  // Storage and a ribbed privacy return keep the entry out of the bed view.
  wall(x-1.392,y,-2.157,.28,3.128,3.851,cedar,oak,f);
  f.panel(x-1.248,y+.05,-2.157,.033,.1,3.85,trim,metal);
  for(let j=0;j<6;j++){
   const v=-3.728+j*.59;
   f.panel(x-1.235,y+1.579,v,.051,2.81,.052,trim,metal)
  }
  const sign=Math.sign(x);
  if(sign<0){
   const u=x-8.218;
   f.panel(u-.091,y+1.636,2.646,.218,1.382,2.267,trim,metal);
   artwork(u+.043,y+1.643,2.646,1,2.143,(style+(dusk?2:1))%3);
   // Fill the 40 cm recess between the lining and the return wall.
   f.panel(u-.249,y+.384,2.646,.418,.768,2.743,cedar,oak);
   f.panel(u-.363,y+1.651,2.646,.241,1.824,2.743,cedar,oak);
   f.panel(u-.223,y+1.639,2.646,.061,1.589,2.497,bone,lime);
   credenza(u+.197,y,2.646,1,.497,2.75,.77);
   vase(u+.184,y+.771,3.163,.398,27,false)
  }
  const a=x+2.73,b=8.742;
  // A window nook with a movable footrest, low round table and a loose throw.
  f.disc(a,y+.018,b,.348,.036,bronzeTone,metal,12);
  f.disc(a,y+.221,b,.318,.382,trim,metal,12);
  f.disc(a,y+.474,b,.534,.147,style%2?bone:tint,wool,22);
  box(a,b,.986,.986,y,y+.581,'seat');
  const u=a+1.273;
  bar(f,[u,y,b],[u,y+.609,b],.054,trim);
  f.disc(u,y+.031,b,.293,.059,trim,metal,12);
  f.disc(u,y+.616,b,.479,.064,ash,stone,22);
  box(u,b,.912,.912,y,y+.748,'seat');
  for(let k=0;k<2;k++)f.panel(u-.144,y+.668+k*.039,b,.257,.038,.356,k?bone:tint,wool,0,[0,.41*k-.192,0]);
  vase(u+.196,y+.65,b+.089,.269,15,false);
  // Frosted recess behind the tub, with a stone shelf and folded linen.
  const v=x+8.646;
  f.panel(v,y+1.59,-3.489,.087,2.167,3.881,flint,stone);
  f.panel(v-.051,y+1.703,-3.489,.036,1.632,3.527,dusk?bone:pale,stone);
  f.panel(v-.094,y+2.472,-3.489,.035,.025,3.419,honey,light);
  f.panel(v-.122,y+2.543,-3.489,.229,.105,3.598,cedar,oak);
  f.panel(v-.222,y+.919,-3.489,.537,.075,3.74,ash,stone);
  for(let j=0;j<3;j++)f.panel(v-.254,y+.998+j*.082,-4.381,.387,.081,.661,j===1?bone:milk,wool,0,[0,.021*j,0]);
  vase(v-.269,y+.96,-2.32,.507,13,false);
  box(v-.155,-3.489,.567,3.774,y,y+.966)
 }
 function finishing(){
  arrival();
  // Large-format paving runs from the entry promenade to the stone desk.
  m.panel(0,.0007,-2.371,42.844,.004,28.666,dusk?0xe5dace:0xe0e4db,boards);
  for(let k of sides){
   const X=k*(dusk?3.332:3.963);
   f.panel(X,.008,6.29,.027,.004,11.462,brass,metal);
   if(dusk){
    wall(k*3.409,0,15.552,.416,4.584,1.862,plaster);
    f.panel(k*3.184,2.152,15.462,.044,3.982,1.556,cedar,oak);
    f.panel(k*3.141,2.047,16.223,.037,3.395,.056,honey,light)
   }
  }
  f.panel(0,.008,3.283,8.02,.005,4.093,dusk?0xa9a099:0x9caaac,stone);
  // A woven runner softens the acoustics on the arrival axis.
  const cloth=dusk?0x998c7e:0x738e93;
  f.panel(0,.013,8.581,4.77,.005,6.617,cloth,wool);
  for(let k of sides){
   for(let j of [0,1]){
    const w=2.301-.058*j,d=3.229-.058*j;
    f.panel(w*k,.017,8.581,.019,.002,2*d,pale,wool);
    f.panel(0,.017,8.581+d*k,2*w,.002,.019,pale,wool)
   }
   const x=3.898*k;
   f.disc(x,.092,8.041,.541,.181,trim,metal,20);
   f.disc(x,.387,8.041,.487,.433,bone,stone,20);
   f.disc(x,.609,8.041,.421,.04,umber,ipe,20);
   box(x,8.041,1.081,1.081,0,1.28);
   blades(x,.608,8.041,1.67,14+k,21);
   blades(x,.61,8.042,1.993,7+k,12);
   for(let j=0;j<4;j++){
    const a=j*2.39,tip=[x+.446*cos(a),1.7+.56*hash(j,k),8.041+.32*sin(a)];
    bar(f,[x,.611,8.041],tip,.013,0x567251,plain,4);
    blades(...tip,.789,37+j,8,true)
   }
  }
  // Reception beams run over the aisles. No furniture occupies a lift,
  // stair or check-in pad.
  const h=clear(0);
  for(const k of sides){
   for(const z of [-7.837,4.936])column(k*18.91,0,z,h-.303,.45);
   column(k*3.916,0,-7.837,h-.303,.434);
   m.panel(k*5.162,h-.149,-7.837,3.074,.304,.41,ash,stone);
   for(let x of [5.46,18.91])m.panel(x*k,h-.147,.348,.345,.304,23.807,ash,stone);
   for(let j=0;j<5;j++){
    const x=k*(2.13+j*4.861);
    f.panel(x,.007,2.069,.011,.003,19.794,flint,metal)
   }
   for(let z of [-6.71,-1.319,4.632,11.931])
    f.panel(k*10.729,.007,z,21.384,.003,.014,flint,metal);
   cove(k*12.15,h,6.364,11.586,10.055);
   cove(k*12.32,L[3]+clear(3),5.32,12.703,9.74)
  }
  cove(0,h,6.144,8.96,10.871);
  for(let i=1;i<4;i++)cove(0,L[i]+clear(i),-9.32,32.4,2.794);
  for(const [x,y,z] of [[-12.561,0,7.541],[11.614,L[3],5.646]]){
   const u=x-2.596;
   f.disc(u,y+.034,z,.319,.061,trim,metal,14);
   bar(f,[u,y,z],[u,y+1.823,z],.028,brass);
   f.disc(u,y+1.713,z,.364,.46,milk,wool,18);
   f.disc(u,y+1.485,z,.329,.038,honey,light,18);
   box(u,z,.61,.61,y,y+1.969);
   bench(x-1.222,y,z+3.307,1.482,dusk?tint:bone,-1)
  }
 }
 // The four floors above the street share a clear through-axis. The sail
 // shop, reading room and the stair landings are all built into the inn's
 // *close* mesh so their sections use the same floor and portal culling.
 function modelYacht(x,y,z,scale,style){
   const P=(u,h,v=0)=>[x+u*scale,y+h*scale,z+v*scale];
   const rod=(a,b,r,c=brass,M=metal)=>bar(f,P(...a),P(...b),r*scale,c,M,5);
   const hull=[0x34596b,0x265763,0xa0523c][style],edging=[0xbf8e52,0xb97944,0x385c68][style];

   // Each station carries width, sheer and keel height. The off-centre
   // maximum beam, sloping transom and fine bow give a different plan
   // and section. Closed bottom and deck, a separate curved waterline.
   const stations=[[-1.232,.085,.415,.344],[-1.135,.169,.392,.287],[-.936,.232,.378,.206],[-.58,.289,.367,.137],[-.21,.307,.362,.112],[.177,.287,.368,.119],[.52,.234,.389,.155],[.847,.151,.419,.227],[1.087,.073,.469,.309],[1.274,.006,.528,.398]];
   const point=(i,l,k)=>{
     const [u,b,t,v]=stations[i],h=[0,.324,.639,.738,.946,1][l];
     return P(u+(i===9?-.122:i===0?.039:0)*(1-h),v+(t-v)*h,k*[0,.697,.898,.938,1,1][l]*b)
   };
   for(let j=1;j<stations.length;j++){
    for(let k of sides)for(let l=0;l<5;l++){
     const a=point(j-1,l,k),b=point(j,l,k),c=point(j,l+1,k),d=point(j-1,l+1,k);
     if(k>0)f.face(a,b,c,d,[hull,hull,milk,hull,brass][l],metal);
     else f.face(b,a,d,c,[hull,hull,milk,hull,brass][l],metal)
    }
    f.face(point(j-1,5,-1),point(j-1,5,1),point(j,5,1),point(j,5,-1),cedar,oak)
   }
   for(const i of [0,9])for(let j=1;j<5;j++)
     f.face(point(i,j,-1),point(i,j,1),point(i,j+1,1),point(i,j+1,-1),hull,metal);
   for(let i of [0,9]){
     const a=point(i,0,1),b=point(i,1,-1),c=point(i,1,1);
     f.face(a,b,c,c,hull,metal)
   }
   arc(f,x,y,z,1.89*scale,.052*scale,.566*scale,umber,ipe,.049*scale);
   for(const k of sides){
    const u=.51*k;
    rod([u,.048],[u,.162],.025);
    for(const v of sides)rod([u,.073],[u,.261,.238*v],.018);
    rod([u,.055,-.206],[u,.055,.206],.014)
   }
   const panel=(u,h,v,W,H,D,c,M=oak)=>f.panel(...P(u,h,v),W*scale,H*scale,D*scale,c,M);
   panel(0,.101,0,.72,.062,.033,hull,metal);
   panel(-.239,.413,0,.691,.111,.313,milk);
   panel(-.21,.476,0,.779,.021,.361,cedar);
   for(const k of sides){
    for(let j=0;j<4;j++)rod([-.464+j*.152,.418,k*.153],[-.464+j*.152,.418,k*.166],.031,dark);
    rod([-.887,.403,k*.204],[-.887,.531,k*.204],.009);
    rod([-.888,.524,k*.204],[-1.163,.529,.077*k],.009)
   }
   panel(-.87,.389,0,.328,.03,.246,dark,ipe);
   // Vertical sections of fabric belly away from the two clews. Sewn
   // edges are rigged to the stay and boom, readable from either side.
   function cloth(a,b,T,col,billow,trimRow){
     const patch=(i,j)=>{
       const t=i/5,s=j/6;
       return P((a[0]+(b[0]-a[0])*t)*(1-s)+T[0]*s,
        (a[1]+(b[1]-a[1])*t)*(1-s)+T[1]*s,
        (a[2]+(b[2]-a[2])*t+billow*4*t*(1-t))*(1-s)+T[2]*s)
     };
     // R8.wool is DoubleSide. A single curved sail avoids coplanar seams.
     for(let j=0;j<6;j++)for(let i=0;i<5;i++){
       const colour=j===trimRow?edging:i===4?bone:col;
       const a=patch(i,j),b=patch(i+1,j),c=patch(i+1,j+1),d=patch(i,j+1);
       f.face(a,b,c,d,colour,wool);
     }
     rod(a,T,.006,milk);rod(b,T,.005,bone);rod(a,b,.009,umber,ipe)
   }
   function mast(u,base,H){
    rod([u,base],[u,H],.019,umber,ipe);
    rod([u,H-.052],[u+.189,H-.123,.018],.007);
    const a=P(u,H-.029),b=P(u+.207,H-.127,.02),c=P(u,H-.148);
    f.face(a,b,c,c,edging,wool);
    for(let k of sides)rod([u,H-.369],[u-.243,.386,k*.216],.006,brass)
   }
   const h=style===1?2.052:1.772;
   mast(.193,.366,h);
   rod([.193,h-.058],[1.24,.53],.006);
   rod([.193,h-.082],[-1.147,.392],.006);
   cloth([.161,.596,.011],[style===2?-.452:-.994,.691,.157],[.161,h-.086,.001],milk,.078,style===2?1:4);
   cloth([.283,.56,-.118],[1.156,.56,-.017],[.218,h-.134,-.004],style?0xe6ceb0:0xb5d2d3,.111,0);
   if(style===2){
     mast(-.569,.484,1.485);
     cloth([-.596,.622,.014],[-1.167,.71,.117],[-.6,1.423,0],pale,.069,1)
   }
 }
 function fleet(x,y,j){
   // Each boat has a deep felt-lined case, a toe recess, saddle stand,
   // indirect top light and a low drawer for rolled charts.
   const z=-3.365,height=j===1?3.386:2.977;
   const w=3.778,deep=1.114;
   f.panel(x,y+.112,z+.305,w-.29,.224,deep-.182,dark,ipe);
   f.panel(x,y+.451,z+.305,w,.551,deep,cedar,oak);
   f.panel(x,y+.744,z+.305,w+.041,.056,deep+.045,bone,stone);
   box(x,z+.305,w,deep,y,y+height,'display');
   f.panel(x,y+(height+.716)/2,z-.154,w,height-.716,.182,trim,ipe);
   f.panel(x,y+(height+.72)/2,z-.041,w-.183,height-.838,.057,j===1?0x9fb3b4:0xe0ddd0,wool);
   for(const k of sides){
    f.panel(x+1.827*k,y+(height+.715)/2,z+.299,.124,height-.715,deep-.023,umber,ipe);
    f.panel(x+.936*k,y+.444,z+.871,1.839,.512,.031,cedar,oak);
    f.panel(x+.936*k,y+.551,z+.909,.328,.024,.052,brass,metal);
    f.panel(x+1.751*k,y+(height+.71)/2,z+.184,.019,height-.908,.041,honey,light)
   }
   f.panel(x,y+height-.048,z+.306,w,.096,deep,umber,ipe);
   f.panel(x,y+height-.11,z+.672,w-.348,.019,.134,honey,light);
   modelYacht(x,y+.772,z+.392,j===1?1.144:1.009,j)
 }

 // A single page laid out in metres under the player's hands. Both pages
 // are drawn locally; no dependency on a remote map, image or font service.
 function studyPage(x,y,z){
   const sheet=R8.signTexture(768,480,(p,W,H)=>{
     const ink=dusk?'#58372d':'#234854',red=dusk?'#b65a42':'#bb5d38';
     p.fillStyle=dusk?'#f2e8d4':'#c1dadd';p.fillRect(0,0,W,H);
     const path=(a,c,fill,line=2)=>{
       p.beginPath();for(const [x,y] of a)p.lineTo(x,y);
       if(fill){p.closePath();p.fillStyle=fill;p.fill()}
       if(c){p.lineWidth=line;p.strokeStyle=c;p.stroke()}
     };
     const write=(t,u,v,size,c=ink)=>{
       p.fillStyle=c;p.font='500 '+size+'px "PingFang SC",serif';p.fillText(t,u,v)
     };
     if(dusk){
       // Open herbarium. One gathering of camellia, a study of three
       // ochre liquor colours and the silhouettes of two tea bowls.
       for(let k of [9,12,381,384,757])path([[k,7],[k,473]],'#b4a188',null,1);
       for(let i=0;i<33;i++)path([[36,116+8*i],[341,116+8*i]],'#c2ae94',null,.69);
       write('山 庭 茶 帖',55,69,32);write('CAMELLIA   /   02',58,98,15,red);
       function leaf(x,y,a,d,c){
         const edge=(j,k)=>{const t=j/15,h=k*d*.207*(1-(2*t-1)**2)*(.96+.056*(j%2));
          return [x+t*d*cos(a)-h*sin(a),y+t*d*sin(a)+h*cos(a)]};
         path([...Array.from({length:16},(_,j)=>edge(j,1)),...Array.from({length:16},(_,j)=>edge(15-j,-1))],'#4a6245',c);
         path([edge(0,0),edge(14,0)],'#e2c47d',null,1.6);
         for(let j=3;j<12;j+=2)for(let k of sides)path([edge(j,0),edge(j+2,k)],'#bdd29a',null,.8)
       }
       path([[103,419],[146,325],[194,262],[224,193],[228,149]],'#936744',null,4);
       for(const [u,v,a,d] of [[139,342,-2.088,116],[154,319,-.098,141],[193,264,-2.744,149],[206,229,-.355,111],[224,197,-2.122,94]])
          leaf(u,v,a,d,d>119?'#4c6a4e':'#718051');
       for(let j=0;j<5;j++){
         p.beginPath();const t=j*tau/5;p.ellipse(251+17*cos(t),124+17*sin(t),27,19,t,0,tau);
         p.fillStyle='#fffaf0';p.fill();p.strokeStyle='#d2ab87';p.stroke()
       }
       p.fillStyle='#dba844';p.beginPath();p.arc(251,124,15,0,tau);p.fill();
       write('壶 与 盏',438,69,30);write('山 岚     春 水     日 暮',444,401,19,red);
       for(let j=0;j<3;j++){
        p.fillStyle=['#c7b469','#cb8c44','#ac5430'][j];p.beginPath();p.arc(479+j*94,318,31,0,tau);p.fill()
       }
       for(const [u,v,w] of [[492,192,53],[645,196,62]]){
         p.beginPath();p.moveTo(u-w,v);p.bezierCurveTo(u-w,v+62,u+w,v+62,u+w,v);
         p.strokeStyle=ink;p.lineWidth=3;p.stroke();
         p.beginPath();p.ellipse(u,v,w,11,0,0,tau);p.stroke();
         path([[u-19,v+44],[u-18,v+53],[u+17,v+53],[u+19,v+44]],ink,null,3)
       }
     }else{
       // Coastal chart, plan of a buoy course. Small sounding figures,
       // compass points and the orange lay line share the same page.
       for(let i=0;i<16;i++){
         path([[i*48,0],[i*48,H]],'#8eb0b6',null,1);
         path([[0,i*48],[W,i*48]],'#8eb0b6',null,1)
       }
       for(let [cx,cy,r,v,ang] of [[42,58,247,138,.25],[660,445,221,141,.35],[438,125,43,24,1.6],[576,241,23,19,.67]]){
         for(let k=3;k>=0;k--){
           const a=[];
           for(let j=0;j<=112;j++){
             const t=tau*j/112,q=1+.124*sin(t*5+ang)+.062*cos(9*t-ang)+.03*sin(17*t);
             a.push([cx+(r*q+k*12)*cos(t),cy+(v*q+k*10)*sin(t)])
           }
           path(a,k?'#73a2ac':'#496764',k?null:'#efe3c6',k?1:2)
         }
       }
       for(let j=0;j<27;j++){
         const u=46+(j%9)*76,v=234+Math.floor(j/9)*77+20*sin(j);
         if(u<451||v<272)write(String(6+(j*17)%32),u,v,13,'#51757c')
       }
       write('白 帆 湾',37,59,32);write('BAY    /    CLUB   04',38,88,15,red);
       for(let j=0;j<16;j++){
         const t=tau*j/16,a=j%2===0?48:29;
         path([[654+10*cos(t-.266),97+10*sin(t-.266)],[654+a*cos(t),97+a*sin(t)],[654+10*cos(t+.266),97+10*sin(t+.266)]],ink,j%2?'#fff9db':ink,1)
       }
       write('N',647,37,19);
       const route=[[109,210],[194,351],[384,273],[345,117],[489,182],[517,285],[661,264]];
       path(route,red,null,3);
       for(let [x,y] of route){p.beginPath();p.arc(x,y,6,0,tau);p.fillStyle='#fff4d7';p.fill();p.stroke()}
       write('起航',57,217,18);write('锚地',675,264,18);
       for(let i=0;i<10;i++){p.fillStyle=i%2?'#fff5d9':ink;p.fillRect(48+i*21,440,21,6)}
     }
     p.strokeStyle=ink;p.lineWidth=1.6;p.strokeRect(12,12,W-24,H-24)
   },dusk?'茶书馆 · 图录':'白帆会所 · 绕标图');
   const page=R8.printOn(group,sheet,x,y+.004,z,1.184,.74,0,false,-PI/2);
   const q=at(x,y,z);R8.visibility(page,q.x,q.y,q.z,21)
 }
 function saddle(x,y,z){
   // Low barrel-backed oak chair facing the chart.
   const pt=(j,r,h)=>[x+r*sin(j*.136),y+h,z+r*cos(j*.136)];
   for(let j=-10;j<10;j++){
     const h=i=>.646+.256*cos(i*.144);
     f.face(pt(j,.446,.351),pt(j+1,.446,.351),pt(j+1,.446,h(j+1)),pt(j,.446,h(j)),cedar,oak);
     f.face(pt(j,.386,.351),pt(j,.386,h(j)),pt(j+1,.386,h(j+1)),pt(j+1,.386,.351),accent,wool);
     f.face(pt(j,.446,h(j)),pt(j+1,.446,h(j+1)),pt(j+1,.386,h(j+1)),pt(j,.386,h(j)),bone,wool)
   }
   for(let k of sides){
    const i=10*k,h=.646+.256*cos(i*.144);
    const j=(r,v)=>pt(i,.416+r*.03*k,v);
    f.face(j(-1,.352),j(-1,h),j(1,h),j(1,.352),cedar,oak);
    for(let t of sides)bar(f,[x+.27*k,y,z+.26*t],[x+.213*k,y+.37,z+.18*t],.028,umber,ipe,6)
   }
   f.disc(x,y+.367,z,.424,.067,umber,ipe,18);
   f.disc(x,y+.446,z-.039,.404,.119,tint,wool,21);
   box(x,z,.896,.87,y,y+.895,'seat')
 }
 function study(y){
   const x=9.823,z=1.138,top=y+.811;
   rug(x,y,z+.298,7.028,3.589,dusk?0xb69e89:0x789095);
   for(let k of sides){
    arc(f,x+1.861*k,y+.042,z,.188,.707,1.09,umber,ipe,.066);
    f.panel(x+1.861*k,y+.037,z,.333,.074,1.134,brass,metal)
   }
   f.panel(x,y+.321,z-.282,3.849,.091,.079,cedar,oak);
   arc(f,x,y+.706,z,5.238,.105,1.279,cedar,oak,.208,4);
   box(x,z,5.184,1.245,y,y+.815,'display');
   for(const k of sides){
    saddle(x+.943*k,y,z+.986);
    pendant(x+1.401*k,y+2.292,z-.017,y+clear(3),.362)
   }
   const u=x-.946;
   arc(f,u,top,z,1.295,.021,.796,accent,ipe,.024,2);
   studyPage(u,top+.021,z);
   if(!dusk){
    // Divider legs pivot on a brass thumb screw. Parallel straightedges
    // lie above the chart, leaving the buoy course and compass uncovered.
    for(let i of [0,1]){
      const v=z+.241+i*.062;
      f.panel(u-.156,top+.038,v,.516,.014,.033,cedar,oak,0,[0,-.12,0]);
      bar(f,[u+.412,top+.04,z-.198],[u+.344+.144*i,top+.039,z+.057],.009,brass)
    }
    f.disc(u+.412,top+.043,z-.198,.024,.024,brass,metal,10);
    for(let k of sides)bar(f,[u-.156+.164*k,top+.052,z+.241+.0197*k],[u-.142+.164*k,top+.052,z+.304+.0197*k],.007,brass);
    for(let i=0;i<3;i++){
     const v=z-.333+i*.121;
     bar(f,[x+1.695,top+.063,v],[x+2.357,top+.063,v],.056,i?milk:pale,wool,10);
     bar(f,[x+1.906,top+.063,v],[x+1.966,top+.063,v],.06,trim)
    }
   }else{
    vase(x+2.11,top,z-.113,.452,34);
    f.panel(u,top+.033,z,.013,.004,.731,brass,metal)
   }
   journal(x+.939,top,z,1);
   for(let j=0;j<3;j++)journals.bind(x-.16,top+.057*j,z+.244,.057,.382,.287,dusk?16+j:13+j,true);
   const title=dusk?'茶书馆 · 翻看山庭茶帖':'白帆会所 · 读绕标图';
   act(u-.993,y,z+1.124,1.51,title,()=>sit(title,u,y+1.363,z+1.057,u,top,z,48));
   // The window bench faces the short lending shelf, set at right angles
   // to the far wall. Leave a broad route through to the club's terrace.
   const X=17.212,Z=3.389;
   rug(X,y,Z,5.496,5.209,dusk?0xcbbca6:0x98adb3);
   bench(X,y,Z+1.617,3.662,dusk?0xb59183:0x789499,-1);
   table(X,y,Z+.071,1.911);readingLamp(X+2.061,y,Z+1.517,1.14,-1);
   box(X+2.061,Z+1.517,.393,.393,y,y+1.722,'fixture');
   wall(X,y,Z-1.628,3.809,1.149,.546,umber,ipe,f);
   for(let k of [0,1]){
     f.panel(X,y+.141+k*.486,Z-1.225,3.73,.048,.349,cedar,oak);
     journals.shelf(X,y+.165+k*.486,Z-1.101,124+7*k+dusk,k)
   }
   f.panel(X,y+1.175,Z-1.465,3.879,.068,.893,bone,stone);
   vase(X+1.227,y+1.211,Z-1.439,.419,31);
   box(X,Z-1.218,3.77,.354,y,y+1.2,'shelf');
   const label=dusk?'茶书馆 · 临窗读本':'白帆会所 · 航海读本';
   act(X+1.553,y,Z+.423,1.52,label,()=>sit(label,X+.443,y+1.354,Z+1.524,X-.561,y+.846,Z-1.327));
   // Independent tea-service bay. The screen is against the short end
   // of the bar, parallel with the main route towards the lift.
   screen(-7.597,y,2.971,4.618,2.322,true);
   rug(-12.04,y,3.961,7.501,1.577,dusk?0x987971:0x658594);
   for(const k of sides)bench(-12.059+k*3.244,y,9.134,2.339,k<0?tint:pale,-1)
 }

 // The island's shop counters already own the purchasable stock. These
 // are the recessed service shelves behind them. Full cups and stamped
 // tea tins read as stock, leaving the transaction surface alone.
 function serviceShelf(x,y,z,w,j){
   const h=y+1.595+j*.649;
   for(const k of sides){
    const u=x+k*w*.389;
    f.panel(u,h+.246,z-2.612,.051,.564,.318,cedar,oak);
    const v=x+k*w*.23;
    for(const side of sides){
      const a=v+.299*side,b=z-2.55,n=(j+k+3+side)%3;
      if(n===0){
       for(let q=0;q<4;q++)f.disc(a,h+.029+q*.044,b,.169,.045,q===3?milk:bone,stone,12);
       f.disc(a,h+.231,b,.087,.102,accent,stone,12);
       f.disc(a,h+.286,b,.103,.018,brass,metal,12)
      }else if(n===1){
       turn(a,h,b,[[.096,0],[.12,.047],[.132,.211],[.071,.298],[.064,.371]],dusk?0x87a196:0x91acad,stone,12);
       f.disc(a,h+.379,b,.073,.038,cedar,oak,10)
      }else{
       const c=j?trim:accent;
       f.disc(a,h+.154,b,.134,.308,c,metal,12);
       f.disc(a,h+.315,b,.139,.028,brass,metal,12);
       f.panel(a,h+.164,b+.132,.116,.137,.009,milk,wool);
       f.panel(a,h+.178,b+.139,.062,.008,.006,brass,metal)
      }
    }
   }
   const centre=(x+.51*(j-1));
   for(let k of sides){
    const a=centre+k*.154;
    if(j===1){
     for(let i=0;i<6;i++)journals.bind(a-.132+.0431*i,h,z-2.401,.043,.341+.048*hash(i,k),.239,(i+11+4*k)&31,false)
    }else{
     f.disc(a,h+.182,z-2.55,.108,.364,trim,stone,12);
     f.disc(a,h+.389,z-2.55,.087,.056,brass,metal,12);
     f.disc(a,h+.186,z-2.55,.111,.125,j?pale:tint,wool,12)
    }
   }
 }
 const pictures=[];
 function hallPictures(i){
   if(!pictures[i]){
     pictures[i]=R8.group(name+' · '+(i+1)+'F 走廊画芯',artFrames);
     const v=at(0,L[i]+1.849,-5.421);
     R8.visibility(pictures[i],v.x,v.y,v.z,34)
   }
   return pictures[i]
 }
 function travelHall(){
   // Short-stay luggage alcove, to the rear of the breakfast bar, with
   // slung bag shelf, rising handles, wheel pairs and split shell rims.
   const x=12.758,z=-6.891;
   wall(x,0,z,6.42,2.504,.297,dusk?0x8c7562:0x587680,ipe,f);
   f.panel(x,2.505,z+.329,6.541,.117,1.004,cedar,oak);
   f.panel(x,2.436,z+.657,6.266,.026,.104,honey,light);
   for(const k of sides){
     f.panel(x+3.105*k,1.234,z+.363,.148,2.427,.932,cedar,oak);
     for(let a of [1,2,3]){
      const u=x+(.738*a+.361)*k,w=a===2?.53:.461,b=z+.531,h=.584+.119*a;
      const c=[0,0x425867,0x934e35,0xb49364][k>0?a:4-a];
      for(let j of sides)bar(f,[u+j*w*.33,.308,b-.073],[u+j*w*.33,.308,b+.053],.052,dark,metal,7);
      arc(f,u,.349,b,w,h,.335,c,metal,.085,3);
      arc(f,u,.368,b,w+.008,.029,.342,umber,ipe,.084,3);
      for(let j of sides){
       f.panel(u+j*w*.271,.349+h*.5,b+.169,.034,h-.028,.013,cedar,ipe);
       bar(f,[u+j*.099,.344+h,b-.044],[u+j*.099,.492+h+(a%2)*.286,b-.044],.011,brass)
      }
      bar(f,[u-.122,.491+h+(a%2)*.286,b-.044],[u+.122,.491+h+(a%2)*.286,b-.044],.024,umber,ipe,7);
      f.panel(u,.26+h,b+.177,.096,.069,.019,brass,metal)
     }
   }
   f.panel(x,.141,z+.35,6.212,.238,.766,umber,ipe);
   f.panel(x,.244,z+.383,6.243,.033,.84,cedar,oak);
   box(x,z+.401,6.423,.934,0,2.42,'shelf');
   f.panel(x,.659,z+.398,1.094,.811,.818,cedar,oak);
   f.panel(x,1.089,z+.413,1.133,.05,.846,milk,stone);
   vase(x,1.118,z+.397,.491,7);
   rug(x,0,z+2.457,6.465,2.919,dusk?0xc0ae92:0x95aeb2);
   bench(x+1.696,0,z+3.08,2.122,tint,-1);
   // The waiting area on the reverse of reception is separated from
   // the staff lane. Keep the central 5 m approach fully open.
   bench(-1.351,0,-.466,3.977,dusk?0xb99075:0x708f97,-1);
   f.panel(0,2.358,.143,7.116,2.862,.075,cedar,oak);
   f.panel(0,2.324,.094,6.318,2.201,.042,dark,ipe);
   if(typeof Art103!=='undefined')Art103.print(hallPictures(0),dusk?3:4,0,2.31,.062,3.68,2.07,PI);
   for(const k of sides){
    f.panel(k*3.36,2.383,.089,.059,2.681,.036,honey,light);
    f.panel(k*2.549,2.371,.035,.066,1.87,.063,brass,metal)
   }
   table(-1.311,0,-2.288,1.655);
   vase(2.367,.021,-.916,1.025,13,false);box(2.367,-.916,.619,.619,0,1.316,'pot');
   rug(-1.484,0,-1.493,5.617,3.634,dusk?0xb39d83:0x849da2)
 }
 // The long gallery receives light through the stair window. The
 // stairwell cutout is on the left (-15.69 .. -7.91); landings stay bare.
 function landingBays(i){
   const y=L[i],tone=dusk?0xb29b85:0x739997;
   for(const k of sides){
    const x=k<0?-18.631:15.676,z=k<0?-14.948:-14.661;
    const end=k===1?1:-1;
    rug(x,y,z+1.15,4.772,3.845,i%2?tone:0xbbb4a5);
    bench(x,y,z,2.837,i===3?tint:pale);
    if(k>0)table(x-.093,y,z+1.51,1.419);
    const u=x+1.855*end;
    vase(u,y,z,1.12,i*5+5+k,false);
    box(u,z,.646,.646,y,y+1.226,'pot');
    if(i!==0){
     const v=x-end*1.737;
     readingLamp(v,y,z+.041,.932,end);
     box(v,z+.041,.369,.369,y,y+1.51,'fixture')
    }
    if(i===1||i===2){
     // Inset wall bays between the room lights. Depth < 9 cm outside
     // the sliding pockets. The brass toe trim carries past the carpet.
     for(let u of [6.73,16.91]){
       const v=k*u;
       f.panel(v,y+1.573,-7.393,4.947,2.728,.042,dusk?0x9b876e:0x8eaaa9,u>10?oak:wool);
       f.panel(v,y+1.584,-7.428,4.806,2.581,.031,dusk?0xcbb7a1:0xcad7d5,stone);
       f.panel(v,y+2.789,-7.457,4.553,.041,.029,honey,light);
       for(const t of sides)f.panel(v+t*2.395,y+1.572,-7.453,.03,2.668,.025,brass,metal);
       if(typeof Art103!=='undefined'&&((u>10)===(k===1))){
         const q=(dusk?1:0)+(k===1?2:0)+(i===2?4:0);
         Art103.print(hallPictures(i),[0,3,4,2,6,5,1,7][q],v,y+1.561,-7.456,3.556,2,PI)
       }else{
        // Fluted vertical reeds, hand-gauged against an unbroken reveal.
        for(let j=-10;j<=10;j++){
         const b=dusk?1.008+.422*cos(.37*j):1.001+.46*cos(.49*j-.921*k);
         f.panel(v+j*.166,y+1.496+.24*sin(j*.418+i),-7.462,.044,b,.037,j%4===0?brass:trim,metal)
        }
       }
     }
     for(const dir of sides)f.panel(11.72*k+4.994*dir,y+.074,-7.388,7.798,.148,.035,trim,metal);
     // The dead end between both suites becomes a garden-view gallery.
     const n=i===1?1:-1;
     if(k===n){
       const v=1.963*n;
       credenza(v,y,5.922,-n,.693,3.861,.817);
       vase(v,y+.818,6.337,.487,21+i,false);
       artwork(2.55*n,y+1.733,5.78,-n,2.13,i===1?5:3);
       rug(0,y,5.56,2.667,6.028,dusk?0xb5a397:0x9ab4ba)
     }
    }
   }
 }
 function upperGarden(){
   // Double-sided bench and small planters on the back half of the
   // shaded roof. Keep the viewfinder centre and the central walk clear.
   for(const k of sides){
    const x=k*8.846,z=k===1?-2.933:-3.828;
    bench(x,deck,z+.777,3.796,dusk?0x997666:0x628795);
    bench(x,deck,z-.777,3.796,dusk?0xc2a789:0x86a3b1,-1);
    f.panel(x,deck+.886,z,3.849,.101,.443,cedar,oak);
    box(x,z,3.849,.439,deck,deck+.949,'seat');
    for(const a of sides){
     const u=x+2.423*a;
     arc(f,u,deck,z,.935,.628,1.557,bone,stone,.196);
     arc(f,u,deck+.628,z,.855,.037,1.471,dark,ipe,.192);
     blades(u,deck+.662,z,1.266,27+4*k+a,16);
     box(u,z,.941,1.56,deck,deck+.722,'pot');
     const X=x+a*1.627;
     f.disc(X,deck+1.059,z,.087,.253,honey,light,10);
     f.disc(X,deck+1.195,z,.115,.038,trim,metal,10)
    }
   }
 }

 function publicSpaces(){
  const y=L[3];
  counter(0,0,3.161);travelHall();upperGarden();
  for(let j=0;j<4;j++)landingBays(j);
  // Portals share the service layout while the wall art and ceiling use
  // different materials and light distributions.
  const high=clear(0);
  wall(0,0,.381,8.804,high,.433,dusk?0xc7bcaf:0x5b7880,stone);
  for(let k of sides){
   const x=k*4.181;
   f.panel(x,high*.5,.666,.384,high,.153,dusk?cedar:flint,dusk?oak:metal);
   f.panel(x-k*.216,high*.5,.607,.055,high-.236,.017,honey,light);
   f.panel(k*2.393,.073,.617,3.132,.146,.063,trim,metal)
  }
  if(dusk){
   // Honed stone relief in front of a stepped alabaster niche.
   f.panel(0,2.906,.626,6.887,2.772,.061,honey,light);
   f.panel(0,2.906,.707,6.773,2.648,.124,milk,stone);
   bar(f,[1.541,3.274,.769],[1.541,3.274,.806],.672,0xbf9176,metal,32);
   for(let j=0;j<3;j++)for(let i=0;i<20;i++){
    const p=(t,top)=>{
     const u=2*t/20-1;
     return [u*3.345,1.63+(top?1.566-.404*j+.368*sin(3.707*u+1.674*j)-.17*cos(6*u+j):0),.821+.053*j]
    };
    f.face(p(i,false),p(i,true),p(i+1,true),p(i+1,false),[0xb9b5a0,0x94a094,0x607975][j],stone);
    f.face(p(i,true),p(i,true).map((v,k)=>k===2?v-.053:v),p(i+1,true).map((v,k)=>k===2?v-.053:v),p(i+1,true),bone,stone)
   }
   f.panel(0,1.609,.824,6.756,.059,.302,trim,metal);
   // One warm opal pendant with a fine perimeter bezel.
   f.panel(0,2.622,3.161,4.892,.123,.299,trim,metal);
   f.panel(0,2.554,3.161,4.736,.031,.224,honey,light);
   for(let k of sides)bar(f,[1.972*k,2.661,3.161],[1.972*k,high-.104,3.161],.013,brass)
  }else{
   bar(f,[0,2.756,.602],[0,2.756,.671],1.275,brass,metal,41);
   bar(f,[0,2.756,.679],[0,2.756,.718],1.219,milk,stone,39);
   for(let j=0;j<7;j++){
    const pt=t=>[t*3.804,1.974+j*.227+.538*sin(2.441*t+.18*j),.774];
    for(let k=-8;k<8;k++)stroke(pt(k/8),pt((k+1)/8),.021,j%3?brass:tint)
   }
  }
  for(let k of sides){
   column(k*5.46,0,5.104,clear(0));
   tree(k*7.145,0,10.41,k===1?.86:1.1,k+5)
  }
  seat(-12.561,0,7.541,'大堂 · 茶几旁小坐',tint);
  counter(12.884,0,1.981,dusk?'栖霞早餐 · 茶与面包':'风帆早餐 · 现烘与咖啡',
   dusk?['tea','bun','milk','jam','berry']:['coffee','loaf','juice','cake','meal']);
  counter(-13.32,0,-4.673,dusk?'栖霞花事':'海风小铺',dusk?['flowers','tea','soap','oil']:['glass','postcard','shell','sunscreen']);
  for(let x of [10.719,16.315])meals(x,0,8.536);
  // Two very different public parlours. A tea library and a sail loft.
  counter(-12.06,y,2.469,dusk?'茶书馆 · 茶点':'白帆会所 · 茶点',dusk?['tea','cake','loaf','jam']:['coffee','cake','milk','bread']);
  seat(11.614,y,5.646,dusk?'书廊 · 阅读席':'望潮 · 观景席',pale);
  for(let j=0;j<3;j++){
   const x=7.114+j*4.119;
   if(!dusk){fleet(x,y,j);continue}
   wall(x,y,-3.365,3.776,3.38,.436,umber,ipe,f);
   box(x,-2.976,3.724,.416,y,y+3.311,'shelf');
   for(let k=0;k<5;k++){
    f.panel(x,y+.411+k*.553,-2.976,3.692,.063,.411,cedar,oak);
    journals.shelf(x,y+.4425+k*.553,-2.811,103+18*j+7*k,k%2)
   }
   f.panel(x,y+3.238,-2.974,3.726,.156,.426,cedar,oak);
   f.panel(x,y+3.15,-2.811,3.61,.022,.05,honey,light)
  }
  study(y);
  meals(-12.059,y,9.119);
  for(let k of sides){
   seat(k*10.216,deck,6.804,dusk?'晖庭 · 黄昏茶席':'望潮 · 屋顶小坐',k===1?pale:tint);
   tree(k*17.568,deck,2.998,1.19,10+k);
   tree(k*16.872,deck,13.489,k===1?1.047:1.21,k+6);
   trough(k*7.037,deck,k===1?13.691:14.169,5.638,1.272,.683,k+12);
   bench(k*7.341,deck,10.315,1.616,k===1?tint:pale,-1);
   // Sideboard set behind the seats and screened by a low porous wall.
   wall(k*10.71,deck,5.267,5.084,.913,.564,ash,stone);
   f.panel(k*10.71,deck+.956,5.267,5.151,.089,.669,cedar,oak);
   for(let j of [-1,1]){
    const X=k*10.71+j*2.169;
    f.panel(X,deck+1.175,5.267,.247,.352,.247,honey,light);
    f.panel(X,deck+1.363,5.267,.298,.034,.298,trim,metal)
   }
   vase(k*10.71,deck+1.006,5.267,.688,13+k,false)
  }
  act(0,deck,13.241,2.42,dusk?'晖庭 · 取景':'风帆 · 取景',()=>Trips.pick(name+' · 屋顶','可在屋顶取景，或调整全岛时刻。',[
   ['向海湾望去','拖动环顾，空格拍照',()=>sit(name,0,deck+1.712,16.44,6.211,deck-4.023,44),true],
   ['选择光线','打开原游戏时刻面板',()=>skyMenu()]
  ]))
 }
 for(let i=1;i<5;i++)plate(i);
 for(let i=0;i<4;i++)stairs(i);
 for(let i=0;i<5;i++)liftHall(i);
 for(let n=1;n<=4;n++)guest(n);
 facade();canopy();publicSpaces();finishing();leafwork.close();journals.finish();
 // Keep the original closures' room arrays private. Calls for other hotels
 // still pass through, including a previously installed Inn10.
 const prev={...Resort9};
 Resort9.hotelRooms=prev.hotelRooms.concat(rooms);
 Resort9.roomHere=(...args)=>roomHere(...args)||prev.roomHere(...args);
 Resort9.allowedAt=(x,y,z)=>allowedAt(x,y,z)&&prev.allowedAt(x,y,z);
 for(let [key,fn] of Object.entries({visit,lift,enterHotel,bed:(_,n)=>rooms[+n-1]?.bed||null})){
  Resort9[key]=(which,...args)=>which===id?fn(which,...args):prev[key](which,...args)
 }
 Trips.handlers.push(doors);
 // Opaque fine detail is still batched by material. Select whole spatial
 // cells using the real camera and the solid parts of this building. No
 // visibility decision owns a lock, an action, a light or a collision shape.
 function detailViews(){
  const cells=[],lookup=new Map(),batches=[],fabric=[];
  const frustum=new T.Frustum(),localView=new T.Matrix4(),projection=new T.Matrix4();
  const frame=new T.Matrix4().makeRotationY(rotation).setPosition(origin);
  const scale=new V(1,1,1),cameraPoint=new V(),lastDir=new T.Quaternion(),lastProjection=new T.Matrix4();
  let first=true;
  function makeCell(){
   const cell={index:cells.length,bounds:new T.Box3(),show:true,dirty:false};
   cells.push(cell);return cell
  }
  // Each triangle belongs to exactly one cell. Its three actual vertices,
  // not just its centre, contribute to the bounds used below.
  function build(mesh){
   const g=mesh.geometry,attr=g?.index;
   if(!attr||mesh.castShadow||mesh.material.transparent||mesh.isInstancedMesh)return;
   const p=g.attributes.position.array,source=attr.array.slice(),ranges=[];
   let last=-1,start=0;
   function run(end){
    if(end>start)ranges.push(lookup.get(last).index,start,end);
    start=end
   }
   for(let j=0;j<source.length;j+=3){
    const a=source[j]*3,b=source[j+1]*3,c=source[j+2]*3;
    const x0=min(p[a],p[b],p[c]),x1=max(p[a],p[b],p[c]);
    const y0=min(p[a+1],p[b+1],p[c+1]),y1=max(p[a+1],p[b+1],p[c+1]);
    const z0=min(p[a+2],p[b+2],p[c+2]),z1=max(p[a+2],p[b+2],p[c+2]);
    const x=(x0+x1)*.5,y=(y0+y1)*.5,z=(z0+z1)*.5;
    const floor=y<L[1]?0:y<L[2]?1:y<L[3]?2:y<L[4]?3:4;
    // Keep long rails and ceiling plates out of furniture bounds.
    const wide=x1-x0>5.8||z1-z0>5.8||y1-y0>3.39;
    const band=Math.floor(y/1.04);
    const key=wide?20000+floor:band*480+Math.floor((x+30)/3)*22+Math.floor((z+25)/3);
    if(key!==last){run(j);last=key}
    let cell=lookup.get(key);
    if(!cell){cell=makeCell();lookup.set(key,cell)}
    const lo=cell.bounds.min,hi=cell.bounds.max;
    lo.x=min(lo.x,x0);lo.y=min(lo.y,y0);lo.z=min(lo.z,z0);
    hi.x=max(hi.x,x1);hi.y=max(hi.y,y1);hi.z=max(hi.z,z1)
   }
   run(source.length);
   attr.setUsage(T.DynamicDrawUsage);
   batches.push({mesh,g,attr,ranges:new Uint32Array(ranges),source})
  }
  if(f.parent)for(const mesh of f.parent.children.slice(ownStart))build(mesh);
  lookup.clear();
  for(const mesh of textiles.children){
   const g=mesh.geometry,ix=g.index.array,p=g.attributes.position;
   const sections=[],pt=new V();let from=0;
   for(const end of mesh.userData.innEnds){
    const cell=makeCell();
    for(let i=from;i<end;i++)cell.bounds.expandByPoint(pt.fromBufferAttribute(p,ix[i]));
    sections.push({from,end,cell});from=end
   }
   fabric.push({mesh,sections})
  }
  // Test an entire cell against one known opaque rectangle. Project the
  // box's extreme corners onto the plane; a straddling or grazing box stays.
  // The dimensions below leave the stairwell and the door apertures clear.
  function behind(eye,a,b,plane,u,u0,u1,v,v0,v1,kind){
   if(!((eye>plane+.028&&b<plane-.028)||(eye<plane-.028&&a>plane+.028)))return false;
   const r=(eye-plane)/(eye-a),s=(eye-plane)/(eye-b);
   const left=u+min((u0-u)*r,(u0-u)*s),right=u+max((u1-u)*r,(u1-u)*s);
   const back=v+min((v0-v)*r,(v0-v)*s),front=v+max((v1-v)*r,(v1-v)*s);
   // Floors 1 to 4 with the shared stair opening.
   if(kind===0)return left> -21.95&&right<21.95&&back> -17.35&&front<15.17&&
     (right< -15.74||left> -7.86||front< -16.46||back> -11.14);
   // Rear piers and window sills.
   if(kind===3){
    if(left< -21.97||right>21.97||back<.035||front>deck-.435)return false;
    if(right< -18.44||left>18.68||left> -10.06&&right< -6.58||left>1.6&&right<9.28)return true;
    if(front<(left< -10?1.29:2.18))return true;
    for(let i=1;i<=3;i++)if(back>L[i]-.37&&front<L[i]+(left< -10?.9:1.68))return true;
    return false
   }
   if(back<L[1]+.05||front>L[3]-.45)return false;
   // Guest loggia lintels and cheeks.
   if(kind===4){
    if(!(left>2.917&&right<20.57||right< -2.917&&left> -20.57))return false;
    if(max(abs(left),abs(right))<4.63||min(abs(left),abs(right))>18.817)return true;
    return back>L[1]+2.859&&front<L[2]-.06||back>L[2]+2.859
   }
   // Outer suite walls outside the side windows.
   if(kind===5){
    if(left< -7.12||right>15.21)return false;
    if(right<4.57||left>10.887)return true;
    for(let i=1;i<=2;i++)if(back>L[i]+.06&&front<L[i]+.59||back>L[i]+2.87&&front<L[i]+H-.45)return true;
    return false
   }
   // Solid inner returns, then the four wall sections between room doors.
   if(kind===1)return left> -7.12&&right<15.21;
   return left> -20.59&&right< -12.85||left> -10.59&&right< -2.861||
          left>2.861&&right<10.59||left>12.85&&right<20.59
  }
  function hidden(box,x,y,z){
   const a=box.min,b=box.max;
   for(let n=1;n<=4;n++)if(behind(y,a.y,b.y,L[n]-.172,x,a.x,b.x,z,a.z,b.z,0))return true;
   return behind(x,a.x,b.x,-2.812,z,a.z,b.z,y,a.y,b.y,1)||
          behind(x,a.x,b.x,2.812,z,a.z,b.z,y,a.y,b.y,1)||
          behind(z,a.z,b.z,-7.2,x,a.x,b.x,y,a.y,b.y,2)||
          behind(z,a.z,b.z,-17.116,x,a.x,b.x,y,a.y,b.y,3)||
          behind(z,a.z,b.z,11.832,x,a.x,b.x,y,a.y,b.y,4)||
          behind(x,a.x,b.x,-20.628,z,a.z,b.z,y,a.y,b.y,5)||
          behind(x,a.x,b.x,20.628,z,a.z,b.z,y,a.y,b.y,5)
  }
  const padded=new T.Box3();
  // Rooms stay in the same static positions when a pair of leaves moves.
  // Test the swept volumes, including both drawn and gathered curtains.
  const gallery=[];
  function register(object,left,right,back,front){
     const portions=rooms.map(r=>new T.Box3(
        new V(r.u+left,r.base-.08,back),new V(r.u+right,r.base+3.12,front)));
     gallery.push({object,portions})
  }
  register(veils,-7.21,-.982,11.08,11.397);
  register(rightDrapes,3.96,7.23,11.08,11.397);
  for(const part of veranda)register(part,-2.131,2.131,11.422,11.658);
  const samplePoint=new V();
  function projectCurtains(x,y,z){
     samplePoint.set(x,y,z);
     for(const {object,portions} of gallery){
        let d=Infinity;
        for(const box of portions){
           if(!frustum.intersectsBox(padded.copy(box).expandByScalar(.617))||hidden(box,x,y,z))continue;
           d=min(d,box.distanceToPoint(samplePoint))
        }
        object.visible=Number.isFinite(d);
        if(!object.visible)continue;
        const g=object.geometry,bands=g.userData.drapeBands;
        if(!bands)continue;
        const i=d<3.57?0:d<9.33?1:d<22?2:3;
        g.setDrawRange(bands[i][0],bands[i][1])
     }
  }
  function select(camera,x,y,z){
   localView.compose(camera.position,camera.quaternion,scale).invert().multiply(frame);
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,localView));
   projectCurtains(x,y,z);
   let changed=false;
   for(const cell of cells){
    const box=cell.bounds;
    const show=frustum.intersectsBox(padded.copy(box).expandByScalar(cell.show?1.38:.68))&&!hidden(box,x,y,z);
    cell.dirty=show!==cell.show;changed=changed||cell.dirty;cell.show=show
   }
   if(!changed&&!first)return;
   for(const {mesh,g,attr,ranges,source} of batches){
    // Preserve primitive order within each material. A compact run table
    // avoids retaining a typed-array view per cluster boundary. Prefixes
    // before the first visibility change need no CPU copy.
    let count=0,write=first;
    const dest=attr.array;
    for(let k=0;k<ranges.length;k+=3){
     const cell=cells[ranges[k]];
     if(cell.dirty)write=true;
     if(!cell.show)continue;
     const start=ranges[k+1],end=ranges[k+2];
     if(write)for(let j=start;j<end;j++)dest[count++]=source[j];
     else count+=end-start
    }
    if(!write)continue;
    mesh.visible=count>0;g.setDrawRange(0,count);
    if(count){
     attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,count);attr.needsUpdate=true
    }
   }
   for(const {mesh,sections} of fabric){
    let a=Infinity,b=0;
    for(const q of sections)if(q.cell.show){a=min(a,q.from);b=max(b,q.end)}
    mesh.geometry.setDrawRange(b?a:0,b?b-a:0)
   }
  }
  detailCallbacks.push(camera=>{
   const eye=camera.position,h=eye.y-baseY;
   if(abs(eye.x-origin.x)>87||abs(eye.z-origin.z)>87||abs(h-11)>87)return;
   const [u,v]=local(eye.x,eye.z);
   if(u*u+v*v+(h-11)*(h-11)>86*86)return;
   if(camera.isPerspectiveCamera&&camera.projectionMatrix){
    if(first||cameraPoint.distanceToSquared(eye)>1e-9||
       1-abs(lastDir.dot(camera.quaternion))>.000001||!lastProjection.equals(camera.projectionMatrix)){
     select(camera,u,h,v);first=false;
     cameraPoint.copy(eye);lastDir.copy(camera.quaternion);lastProjection.copy(camera.projectionMatrix)
    }
   }
   // R8 owns the room distance switch. Also drop an empty fabric range,
   // including on a frame when R8 has just re-enabled that mesh.
   for(let j=0;j<4;j++){
    const r=rooms[j],o=textiles.children[j];
    if(!o.geometry.drawRange.count||abs(u)<=20.35&&v>=-10.95&&v<=11.38&&
       (h<r.base-.011||h>r.base+H-.39))o.visible=false
   }
  })
 }
 if(f!==ctx.fine)f.end();
 detailViews();
 shots[id]={eye:[-2.461,1.784,12.506],target:[.339,2.142,2.297],fov:68};
 return {name,id,rooms,levels,front,landing,actions,counters,shots,visit,enterHotel,roomHere,allowedAt,lift,ride,doors,plantingList,veranda,veils,rightDrapes}
}
