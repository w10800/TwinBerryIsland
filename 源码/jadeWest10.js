// Jade / West terraces. This declaration is hoisted into the town survey
// so all four-metre earthwork vertices exist before ground/forest streaming.
function jadeWestForm10(plan,terrain,ground,shore){
 'use strict';
 const q=plan.towns.find(v=>v.key==='jade');
 if(!q||terrain.jadeWest)return;
 const exit=q.ways10.ends.find(e=>!e.r.j&&e.r.orientation&&e.side<0);
 const X=exit.r.a,Z=exit.r.cross,G=q.G;

 // Leave all surveyed spans alone; only remove this cul-de-sac's cap.
 const moves=[];
 // The removed cap used independent tree wells outside the asphalt.
 // Replant their original species on the new verge, preserving the
 // internal street's planting and every other terminal.
 const oldVerge=(x,z)=>x<X+.1&&x>5490&&abs(z-Z)<11.36;
 q.trees=q.trees.filter(t=>{
   if(!oldVerge(t[0],t[1]))return true;
   const [x,z,h,k]=t;
   moves.push({from:[x,z],x:x-11.71,z:Z+Math.sign(z-Z)*14.91,h,k});
   return false
 });
 q.ways10.beds=q.ways10.beds.filter(p=>!oldVerge(p.x,p.z));
 exit.kind='through';q.ways10.stops=q.ways10.stops.filter(e=>e!==exit);
 // Buildable footprints, in metres, on the surveyed formation level.
 const lots=[],groups={A:[],B:[],C:[],D:[],E:[],P:[]};
 function lot(group,x,z,y,a){
   const list=groups[group],index=list.length,w=group==='P'?58:30,d=group==='P'?48:21;
   const c=Math.round(cos(a)),s=Math.round(sin(a));
   const obj={id:'jw'+group+(index+1),group,index,x,y,z,a,w,d,c,s,
     at:(u,h,v)=>new V(x+c*u+s*v,y+h,z-s*u+c*v)};
   list.push(obj);lots.push(obj)
 }
 for(const [i,z] of [-2961,-3004,-3046,-3089,-3134,-3031,-3111].entries())
   lot('A',5446+(i<5?1:-1)*[23,25,24,26,23,24,23][i],z,110+(z+2936)*15/244,i<5?-PI/2:PI/2);
 for(const [i,z] of [-3143,-3091,-3043,-2995,-2948,-2903].entries())
   lot('B',5300+(i%2?22:-22),z,82.5-(z+3180)*.0575,i%2?-PI/2:PI/2);
 for(const [i,x] of [5135,5091,5048,5006,4961,4911,4860].entries())
   lot('C',x,[-2957,-3003,-2956,-3003,-3002,-3001,-3003][i],x>4970?51+(5160-x)*2/190:53-(4970-x)*2/120,i===0||i===2?PI:0);
 for(const [i,x] of [4796,4836,4876,4919,4960,5000].entries())
   lot('D',x,-3071+[22,24,23,22,22,23][i],39-(x-4790)*.024,PI);
 for(const x of [4784,4836,4887])lot('E',x,-3201,3.18,0);
 for(const x of [5164,5213,5262])lot('E',x,-3338,3.18,0);
 lot('P',4917,-2942,53-53*2/120,PI);
 const mix=(a,b,t)=>a+(b-a)*t,S=t=>t*t*(3-2*t);
 const roads=[],paths=[],pads=[],joints=[],trail=Province.star10.trails[2];
 const core=(x,z,y,w=7)=>({x,z,y,w});
 // Preserve both original trail edges. Limit unguarded connections to
 // the middle of existing segments; derive heights from the original edges.
 function contact(j){
    function sample(i){
       const [x,z]=trail[i],[a,b]=trail[i-1],[u,v]=trail[i+1],l=hypot(u-a,v-b);
       const nx=(v-b)/l,nz=(a-u)/l;
       const ht=max(ground(x,z),ground(x+nx*2.387,z+nz*2.387),ground(x-nx*2.387,z-nz*2.387))+.194;
       return {x,z,y:ht}
    }
    const a=sample(j),b=sample(j+1),dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,y=(a.y+b.y)*.5;
    const side=dir=>[x+dir*dz/d*2.257,z-dir*dx/d*2.257,y];
    return {j,x,z,y,side,tx:dx/d,tz:dz/d,k:(b.y-a.y)/d}
 }
 const mist=contact(887),bay=contact(749);
 function course(id,type,w,first){
    const pts=[core(...first,w)],road={id,type,w,pts,length:0};
    const a=pts[0];a.l=0;
    (type==='road'?roads:paths).push(road);
    function add(x,z,y,width=w){
       let p=pts.at(-1),ds=hypot(x-p.x,z-p.z);if(ds<1e-6)return;
       const point=core(x,z,y,width);point.l=road.length+=ds;pts.push(point)
    }
    function draw(fn,n,target,width=w){
       const p=pts.at(-1),local=[[p.x,p.z,0]];
       let length=0;
       for(let k=1;k<=n;k++){
          const [x,z]=fn(k/n),old=local.at(-1);
          length+=hypot(x-old[0],z-old[1]);local.push([x,z,length])
       }
       for(let j=1;j<=n;j++){
         const [x,z,d]=local[j],t=d/length;
         add(x,z,mix(p.y,target,t),mix(p.w,width,t))
       }
       return api
    }
    function line(x,z,y,width=w){
       const a=pts.at(-1);
       return draw(t=>[mix(a.x,x,t),mix(a.z,z,t)],Math.ceil(hypot(a.x-x,a.z-z)/2.54),y,width)
    }
    function curve(x1,z1,x2,z2,x3,z3,y){
       const a=pts.at(-1);
       const n=Math.ceil((hypot(a.x-x1,a.z-z1)+hypot(x1-x2,z1-z2)+hypot(x3-x2,z3-z2))/2.37);
       return draw(t=>{
         const u=1-t,w=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;
         return [w*a.x+b*x1+c*x2+d*x3,w*a.z+b*z1+c*z2+d*z3]
       },n,y)
    }
    function arc(x,z,angle,y){
       const p=pts.at(-1),r=hypot(p.x-x,p.z-z),a=Math.atan2(p.z-z,p.x-x);
       return draw(t=>[x+r*cos(a+angle*t),z+r*sin(a+angle*t)],Math.ceil(abs(r*angle)/2.06),y)
    }
    function finish(){
       for(let i=0;i<pts.length;i++){
         const p=pts[i],a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],l=hypot(b.x-a.x,b.z-a.z);
         p.dx=(b.x-a.x)/l;p.dz=(b.z-a.z)/l
       }
       return road
    }
    const api={line,arc,curve,finish,road};return api
 }
 const half=PI*.5;
 const main=course('云栈路','road',7,[X,Z,G]);
 main.road.pts[0].w=10;
 main.line(X-8,Z,G,10).line(5486,Z,111.93).arc(5486,-2936,half,110)
     .line(5446,-3180,95).arc(5417,-3180,-half,92.08)
     .line(5403,-3209,90.86).line(5387,-3209,90.86)
     .line(5329,-3209,85.78).arc(5329,-3180,-half,82.5)
     .line(5300,-2880,65.25).arc(5254,-2880,half,59.96)
     .curve(5188,-2834,5249,-2980,5160,-2980,51)
     .line(4970,-2980,53).line(4850,-2980,51)
     .line(4790,-2980,47.66).arc(4790,-3025.5,PI,39)
     .line(5000,-3071,33.96).line(5008,-3071,33.768)
     .line(5108,-3071,43.91).arc(5108,-3037,half,48.91)
     .line(5142,-2987,51+18*2/190).finish();
 const east=course('东湾盘山路','road',5.9,[5395,-3216,90.86]);
 east.curve(5395,-3252,5454,-3258,5454,-3322,78.31)
     .line(5454,-3470,64.4).arc(5394,-3470,-half,54.64)
     .line(5324,-3530,44.92).arc(5324,-3511,-PI,38.41)
     .line(5362,-3492,34.51).arc(5362,-3460,half,30.63)
     .line(5394,bay.z-sqrt(13.6**2-5.9**2),25.18).finish();
 for(let p of east.road.pts)p.y=mix(90.86,25.18,clamp((p.l-4.69)/(east.road.length-4.69),0,1));
 east.road.pts[0].dx=0;east.road.pts[0].dz=-1;
 const turn={x:5394,z:bay.z,y:25.18,r:13.6};
 joints.push({x:5395,z:-3209,vy:-1,w:5.9,y:90.86},{x:5142,z:-2980,vy:-1,w:7,y:51+18*2/190});
 const wharfZ=[-3181,-3318];
 const park=course('暮光游步道','walk',2.326,[5007,-3078,33.792]);
 const m0=mist.side(1),m1=mist.side(-1),e0=bay.side(1),e1=bay.side(-1);
 park.curve(5007,-3093,4928,-3085,4890,-3087,21.74)
     .curve(4871,-3088,m0[0],-3084,...m0).finish();
 const harbor=course('西汀栈道','walk',2.33,m1);
 harbor.curve(m1[0],-3122,4901,-3123,4901,-3144,8.74)
       .curve(4901,-3164,4870,-3157,4870,-3177.15,3.18).finish();
 const eastFoot=course('东湾换乘坪','walk',2.316,[turn.x-turn.r+.25,bay.z,turn.y]);
 eastFoot.line(...e0).finish();
 const coastWalk=course('海棠长堤','walk',2.48,e1);
 coastWalk.curve(5341,e1[1],5340,-3420,5320,-3420,17.21)
     .curve(5281,-3420,5327,-3318,5287,-3318,3.18)
     .line(5280,-3318,3.18,3.85)
     .line(5142,-3318,3.18,3.85)
     .curve(5066,-3318,5011,-3181,4910,-3181,3.18)
     .line(4904,-3181,3.18,3.85).line(4764,-3181,3.18,3.85).finish();
 // Ease the four landing lips into the crossfall of the unaltered trail.
 for(const [line,end,p] of [[park,true,mist],[harbor,false,mist],[eastFoot,true,bay],[coastWalk,false,bay]]){
   const r=line.road;
   for(const a of r.pts){
     const d=end?r.length-a.l:a.l;
     if(d>41)continue;
     const taper=1-S(clamp((d-4)/15,0,1));
     a.roll=p.k*(p.tz*a.dx-p.tx*a.dz)*taper;
     if(!end)a.y+=min(d*(p===mist?.112:.168),p===mist?.46:.899)*(1-S(clamp((d-7)/34,0,1)));
     a.y+=.067*taper
   }
 }
 // A downhill scenic spur and a continuous two-bank promenade share
 // level berths. Building footings stop short of the promenade guard.
 for(let b of lots){
    const r=b.group==='E'?20:(b.group==='A'?abs(b.x-5446):
      b.group==='B'?abs(b.x-5300):b.group==='D'?abs(b.z+3071):abs(b.z+2980));
    const edge=r-(b.group==='E'?3.85:7);
    const depth=b.d/2+.926,half=b.w*.5+1.674;
    b.front=edge;b.half=half;b.depth=depth;
    b.door=b.at(0,0,b.d/2);b.kerb=b.at(0,0,edge);
    pads.push({x:b.x,z:b.z,rx:b.c?half:depth,rz:b.c?depth:half,y:b.y,b})
 }
 const rows=[...roads,...paths],limits=[4700,5550,-3560,-2630];
 // Open courts are part of the public right of way, not building lots.
 function court(id,x,z,y,w,d,face,gap,water=false){
   const a=face===1?0:PI,at=(u,h,v)=>new V(x+face*u,y+h,z+face*v);
   const b={x,z,y,w,d,id,c:face,s:0,a,group:water?'E':'court',depth:d*.5,half:w*.5,at,front:d*.5+gap};
   b.kerb=at(0,0,b.front);b.door=at(0,0,d*.5);
   pads.push({x,z,y,rx:w*.5,rz:d*.5,b,public:true});return b
 }
 const courtA=court('松烟台',5006,-2956.5,51+154*2/190,31,22,-1,5.5);
 const courtB=court('听湖亭',5033,-3093,33.768+25*.10142,22,15,1,7.5);
 const pier=court('星汀泊台',4768,-3159.55,3.18,17,21,-1,7.1,true);
 const landings=[courtA,courtB,pier];
 const x0=4696,z0=-3564,W=216,N=236,D=new Float32Array(W*N);
 const weights=new Float32Array(D.length),demand=new Float32Array(D.length).fill(1e6);
 const refs=new Map();
 const key=(x,z)=>Math.floor(x/32)*1024+Math.floor(z/32);
 const add=(x,z,w,d,obj)=>{
   for(let i=Math.floor((x-w-9)/32);i<=Math.floor((x+w+9)/32);i++)
    for(let j=Math.floor((z-d-9)/32);j<=Math.floor((z+d+9)/32);j++){
      const k=i*1024+j;if(!refs.has(k))refs.set(k,[]);
      refs.get(k).push(obj)
    }
 };
 function reserved(x,z,r=0){
   if(x<4670||x>5578||z< -3570||z> -2610)return false;
   for(const p of refs.get(key(x,z))||[]){
     if(p.rx!==undefined){
       if(abs(p.x-x)<p.rx+r&&abs(p.z-z)<p.rz+r)return true
     }else if((x-p.x)**2+(z-p.z)**2<(p.w+r+1.38)**2)return true
   }
   return false
 }
 // Weighted cuts and compact fills on the very same SW/NE diagonals as
 // the rendered tiles. The 4 m fringe is retained even at aerial distance.
 function stamp(x,z,rx,rz,fn,skirt=16){
   const a=max(1,Math.floor((x-x0-rx-skirt)/4)),b=min(W-2,Math.ceil((x-x0+rx+skirt)/4));
   const c=max(1,Math.floor((z-z0-rz-skirt)/4)),e=min(N-2,Math.ceil((z-z0+rz+skirt)/4));
   for(let j=c;j<=e;j++)for(let i=a;i<=b;i++){
      const X=x0+4*i,Z=z0+4*j,k=j*W+i;
      if(X>=5536||X>5500&&abs(Z+2896)>18)continue;
      const sample=fn(X,Z);
      if(!sample)continue;
      const [h,d]=sample;
      if(d>=skirt)continue;
      const v=1-S(clamp((d-4.79)/(skirt-4.79),0,1));
      if(v>weights[k]+.0001||v>=weights[k]-.0001&&h<demand[k]){weights[k]=v;demand[k]=h}
   }
 }
 function rect(p){
   add(p.x,p.z,p.rx,p.rz,p);
   if(p.b?.group!=='E')stamp(p.x,p.z,p.rx,p.rz,(x,z)=>[p.y-.338,hypot(max(0,abs(x-p.x)-p.rx),max(0,abs(z-p.z)-p.rz))],18)
 }
 for(let {b,...p} of pads){
    rect({...p,b});
    const l=b.front-b.depth,mid=b.at(0,0,b.depth+l*.5);
    rect({x:mid.x,y:b.y,z:mid.z,rx:b.c?3.3:l*.5,rz:b.c?l*.5:3.3,b})
 }
 rect({x:turn.x,y:turn.y,z:turn.z,rx:turn.r,rz:turn.r});
 for(let r of rows){
   const p=r.pts;
   for(let i=0;i<p.length;i++){
     const t=p[i];add(t.x,t.z,t.w,t.w,t);
     if(!i||t.y<=3.19&&r.type==='walk')continue;
     const u=p[i-1],dx=t.x-u.x,dz=t.z-u.z,l2=dx*dx+dz*dz;
     stamp(t.x,t.z,t.w+3,t.w+3,(x,z)=>{
       const k=((x-u.x)*dx+(z-u.z)*dz)/l2;
       if(k<-.8||k>1.8)return;
       const a=clamp(k,0,1),d=hypot(x-u.x-a*dx,z-u.z-a*dz)-mix(u.w,t.w,a);
       return [mix(u.y,t.y,a)-.388,d]
     },r.type==='road'?17:10)
   }
 }
 const prior=terrain.delta,contains=terrain.contains;
 const metrics={knots:0,cut:0,fill:0};
 for(let j=1;j<N-1;j++)for(let i=1;i<W-1;i++){
   const k=j*W+i;if(!weights[k])continue;
   const x=x0+i*4,z=z0+j*4;
   if(Province.star10.reserve(x,z,4.47)||shore(x,z)>-3)continue;
   const y=ground(x,z)+prior(x,z),difference=demand[k]-y;
   const delta=weights[k]*min(difference,2.79);
   D[k]=delta;
   metrics.knots++;metrics.cut=min(metrics.cut,delta);metrics.fill=max(metrics.fill,delta)
 }
 // Blend only the unoccupied margins between adjacent terrace cuts.
 // Lock the entire 4 m cell diagonal around foundations, paths and
 // landing pads, and do not move the active shoreline or trail reserve.
 const bed=new Float32Array(D.length).fill(NaN),next=new Float32Array(D.length);
 const apron=[],buffer=new Uint8Array(D.length);
 for(let j=1;j<N-1;j++)for(let i=1;i<W-1;i++){
   if(abs(D[i+j*W])<1.18)continue;
   for(let u=max(0,j-5);u<=min(j+5,N-1);u++)
     buffer.fill(1,u*W+max(0,i-5),u*W+min(i+6,W))
 }
 function sample(k){
   if(!Number.isFinite(bed[k])){
      const x=x0+(k%W)*4,z=z0+Math.floor(k/W)*4;
      bed[k]=ground(x,z)+prior(x,z)
   }
   return bed[k]+D[k]
 }
 for(let j=2;j<N-2;j++)for(let i=2;i<W-2;i++){
   const k=i+j*W;if(!buffer[k]||weights[k]>.9999)continue;
   const x=x0+i*4,z=z0+j*4;
   if(x>5492||shore(x,z)>-16||reserved(x,z,5.82)||Province.star10.reserve(x,z,7.21))continue;
   apron.push(k);sample(k);sample(k-1);sample(k+1);sample(k-W);sample(k+W)
 }
 for(let pass=0;pass<22;pass++){
   for(const k of apron){
      const target=.25*(bed[k-1]+D[k-1]+bed[k+1]+D[k+1]+bed[k-W]+D[k-W]+bed[k+W]+D[k+W]);
      next[k]=min(2.79,D[k]+.841*(target-bed[k]-D[k]))
   }
   for(const k of apron)D[k]=next[k]
 }
 const delta=(x,z)=>{
   if(x<x0||z<z0||x>=x0+4*(W-1)||z>=z0+4*(N-1))return 0;
   const u=(x-x0)/4,v=(z-z0)/4,i=u|0,j=v|0,k=j*W+i,a=u-i,b=v-j;
   return a>b?D[k]*(1-a)+D[k+1]*(a-b)+D[k+W+1]*b:D[k]*(1-b)+D[k+W]*(b-a)+D[k+W+1]*a
 };
 terrain.delta=(x,z)=>prior(x,z)+delta(x,z);
 terrain.contains=(x,z)=>contains(x,z)||x>x0-145&&x<x0+W*4+145&&z>z0-145&&z<z0+N*4+145;
 const map=(path,rect,inside)=>{
    for(let p of pads)if(inside(p.x,p.z,43)){
      rect(p.x,p.z,p.rx*2,p.rz*2,p.b.group==='E'?'#b78b5b':'#ac9172');
      if(!p.public)rect(p.x,p.z,p.b.c?p.b.w:p.b.d,p.b.c?p.b.d:p.b.w,'#efdec4')
    }
    for(let r of rows)for(let j=0;j<r.pts.length-1;j+=38){
      const pts=r.pts.slice(j,j+39),p=pts[pts.length>>1];
      if(inside(p.x,p.z,64))path(pts.map(p=>[p.x,p.z]),2*r.w,r.type==='road'?'#e4d5b7':'#f8bd78')
    }
 };
 const atlas=(stroke,apron)=>{
   for(let r of roads)stroke(r.pts.map(p=>[p.x,p.z]),2*r.w,'#ad9261');
   for(let p of pads)if(p.b.group!=='E')apron(p.x,p.z,p.rx*2,p.rz*2,'#937e59')
 };
 terrain.jadeWest={q,roads,paths,rows,lots,groups,landings,pads,turn,joints,metrics,moves,reserved,map,delta,atlas,mist,bay,limits};
}
// Run after the public lake footpath and before any west-quarter buildings.
const JadeWest10=(()=>{
 'use strict';
 const site=Boroughs10.terrain.jadeWest;
 if(!site)throw Error('落位前请在 gradeTowns10 之后接入 jadeWestForm10');
 const {q,roads,paths,rows,pads,lots,landings,turn,joints}=site;
 const {group,model,plain,hash,lerp:L,brushed,ipe,travertine,frameMat,asphalt,luminous:lit}=R8;
 const root=group('望星湖 · 流晶西坡',scene),patches=new Map(),masks=[],flowers=[],lamps=[],views=[];
 const brass=0xba9360,edge=0x384f50,olive=0x65805e,stone=0xb1a392,sand=0xd4c6b0,concrete=0xb6b7b2,
       pearl=0xece7d7,rust=0x934d35,pine=0x22574f,slate=0x47606b,gold=0xf0ba59,led=0xffd590,
       wood=0xb17e52,coal=0x253942,asph=0x626971;
 const both=[-1,1],active=[],signs=[];
 const point=(p,u,y=0)=>[p.x-p.dz*u,p.y+y+(p.roll||0)*u,p.z+p.dx*u];
 const low=(a,h)=>[a[0],a[1]+h,a[2]],as=p=>[p.x,p.y,p.z];
 const base=(p,depth=.286)=>[p[0],min(groundY(p[0],p[2])-depth,p[1]-.184),p[2]];
 const tint=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k),L(a[2],b[2],k)];
 function patch(x,z){
    const u=Math.floor(x/153),v=Math.floor(z/153),k=u*512+v;
    if(!patches.has(k)){
       const g=group('西坡 · '+u+'/'+v,root);
       const lod=group('面层',g),small=group('栏杆与装饰',g),far=group('山路远景',g);
       const p={x:(u+.5)*153,z:(v+.5)*153,g,lod,small,far,m:model(lod,false),f:model(small,false),l:model(far,false)};
       patches.set(k,p)
    }
    return patches.get(k)
 }
 function body(x,z,w,d,angle,lo,hi,kind){
   const r=block(x,z,w,d,angle,lo,hi,kind);
   masks.push(r)
 }
 function barrier(a,b,width,bottom,top,k){
   const dx=b[0]-a[0],dz=b[2]-a[2],d=hypot(dx,dz);
   if(d>.001&&top>bottom)body((a[0]+b[0])*.5,(a[2]+b[2])*.5,width,k==='abutment'?d:d+.009,Math.atan2(dx,dz)/rad,bottom,top,k)
 }
 function fascia(m,a,b,h,c,mat=plain){m.face(a,b,low(b,-h),low(a,-h),c,mat)}
 function strip(m,p,r,u,v,w,t,height,c,mat=plain){
   m.face(point(p,u,height),point(r,w,height),point(r,t,height),point(p,v,height),c,mat)
 }
 function rail(m,f,a,b,kind=0,litline=false){
   const color=kind===1?pine:kind===2?edge:slate;
   const width=.104,height=kind===1?1.139:1.023;
   barrier(a,b,.109,min(a[1],b[1])-.082,max(a[1],b[1])+height+.046,'rail');
   fascia(m,low(a,.121),low(b,.121),.246,color);
   fascia(m,low(a,height+.041),low(b,height+.041),.104,kind?wood:color);
   let len=hypot(a[0]-b[0],a[2]-b[2]),n=Math.ceil(len/2.52);
   for(let i=0;i<=n;i++){
     if(i===n&&len<2.4)continue;
     const p=tint(a,b,i/n);m.panel(...low(p,height*.5),width,height+.034,width,color)
   }
   for(let j=1;j<=3;j++)fascia(f,low(a,j*.235),low(b,j*.235),.027,kind?brass:steelTint);
   if(litline)fascia(f,low(a,height-.098),low(b,height-.098),.031,led,lit)
 }
 const steelTint=0x8e9fa4;
 function wall(m,f,a,b,detail){
   const u=base(a,.63),v=base(b,.63),h=max(a[1]-u[1],b[1]-v[1]);
   m.face(a,b,v,u,stone,frameMat);
   if(h>.46)barrier(a,b,.119,min(u[1],v[1]),min(a[1],b[1])-.061,'abutment');
   if(detail&&h>1.081){
     const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,y=min(a[1],b[1])-.051;
     const bottom=groundY(x,z)-.246;
     if(y>bottom)f.panel(x,(y+bottom)/2,z,.196,y-bottom,.196,concrete)
   }
 }
 function post(m,l,x,z,y,w,d,mat=plain){
   const h=groundY(x,z)-.941;if(y<=h+.16)return;
   m.panel(x,(y+h)*.5,z,w,y-h,d,0x848988,mat);l.panel(x,(y+h)*.5,z,w,y-h,d,0x858a88);
   body(x,z,w,d,0,h,y,'pier')
 }
 function bridgePier(m,f,l,p,street,water){
   const yaw=Math.atan2(p.dx,p.dz);
   const y=p.y-.34,wide=street?p.w*1.47:p.w*1.658,depth=street?.997:.436;
   const thick=street?.618:.278;
   m.panel(p.x,y-thick*.5,p.z,wide,thick,depth,concrete,plain,0,[0,yaw,0]);
   body(p.x,p.z,wide,depth,yaw/rad,y-thick,y,'beam');
   for(let s of both){
     const d=s*wide*.311,[x,,z]=point(p,d),u=street?1.07:.427;
     post(m,l,x,z,y-thick+.06,u,u,street?travertine:plain);
     if(y-groundY(x,z)>4.77){
       m.pole(point(p,d,-3.44),point(p,wide*.462*s,-thick-.381),u*.314,concrete,plain,6);
       m.pole(point(p,d,-3.44),point(p,.063*s,-thick-.381),u*.314,concrete,plain,6)
     }
     if(water){f.disc(x,.47,z,.321,.231,brass,plain,9);f.disc(x,.652,z,.302,.106,led,lit,9)}
   }
 }
 const entrances=[];
 for(const p of pads){
   const b=p.b,road=b.group==='E'?paths[3]:roads[0];
   const yAt=(x,z)=>{
     if(b.group==='A')return 110+(z+2936)*15/244;
     if(b.group==='B')return 82.5-(z+3180)*.0575;
     if(b.group==='E')return 3.18;
     if(b.id==='听湖亭')return 33.768+(x-5008)*.10142;
     if(b.group==='D')return 39-(x-4790)*.024;
     return x>=4970?51+(5160-x)*2/190:53-(4970-x)*2/120
   };
   const width=p.public?6.47:5.72;
   b.kerb.y=yAt(b.kerb.x,b.kerb.z);
   entrances.push({x:b.kerb.x,z:b.kerb.z,w:width*.5+1.489,road,b,yAt,width});
 }
 function gate(r,p,t){
   const [x,,z]=point(p,t);
   for(let a of entrances)if(a.road===r&&hypot(a.x-x,a.z-z)<a.w)return true;
   if(r===roads[0]){
      if(joints.some(h=>abs(x-h.x)<h.w+1.677&&abs(z-(h.z-7))<1.571))return true;
      if(abs(x-5007)<4&&abs(z+3078)<2.34)return true
   }
   if(r===paths[3]&&abs(x-4870)<4.15&&abs(z+3177.15)<2.34)return true;
   return false
 }
 function atJunction(x,z,radius=0){return joints.some(j=>abs(x-j.x)<j.w+radius&&abs(z-j.z)<8+radius)}
 function light(m,f,x,y,z,angle,short=false){
   const h=short?1.012:5.37,t=short?.092:.064;
   m.panel(x,y+h*.5,z,t*2,h,t*2,coal);
   f.disc(x,y+.109,z,.189,.227,bronzeTone,plain,8);
   const u=x+sin(angle)*(short?0:.832),v=z+cos(angle)*(short?0:.832);
   if(short){
      m.panel(x,y+h-.121,z,.166,.226,.166,led,lit);
      m.panel(x,y+h+.034,z,.252,.071,.252,edge)
   }else{
      m.pole([x,y+h-.649,z],[u,y+h,v],.046,0x495453,plain,6);
      f.panel(u,y+h,v,.322,.146,.964,edge,plain,0,[0,angle,0]);
      m.panel(u,y+h-.087,v,.244,.039,.771,led,lit,0,[0,angle,0]);
      f.panel(x,y+h-.884,z,.178,.132,.178,brass)
   }
   body(x,z,.196,.196,0,y-.03,y+h+.08,'post');
   Skyline9.lamp(u,y+h-.129,v,short?.483:.828,.249,1.143);
   lamps.push([u,y+h-.129,v])
 }
 const bronzeTone=0x80634c;
 function road(r){
   const street=r.type==='road',pts=r.pts,sheet=Skins10.create(0,0,0,street?.449:.294);
   const woodWay=r===paths[1]||r===paths[3],reach=street?17.66:9.52;
   const water=p=>p.y<4.11&&coast(p.x,p.z)>-7;
   const high=p=>p.y-groundY(p.x,p.z)>(street?3.093:1.293)||water(p);
   let last=-99,next=12.6,carry=false;
   for(let i=1;i<pts.length;i++){
     const p=pts[i-1],n=pts[i],w=p.w,t=n.w,mid={x:(p.x+n.x)*.5,z:(p.z+n.z)*.5,dx:p.dx,dz:p.dz,y:(p.y+n.y)*.5};
     const a=point(p,-w),b=point(n,-t),c=point(n,t),d=point(p,w),{m,f,l}=patch(mid.x,mid.z);
     const junction=atJunction(mid.x,mid.z,1.31);
     const lane=u=>r===roads[1]?3.43:3.769+.744*(u.w-7);
     const car=lane(p),car2=lane(n);
     const bridge=high(p)||high(n);
     sheet(a,b,c,d);
     if(!street)l.face(a,b,c,d,woodWay?0xbd9163:0xcdbba3);
     if(street){
       strip(l,p,n,-car,car,-car2,car2,.003,asph,plain);
       for(let s of both)strip(l,p,n,s*car,s*w,s*car2,s*t,.009,sand,plain);
       if(!junction)strip(l,p,n,-.16,.16,-.16,.16,.081,0xe8ce7d,plain);
       strip(m,p,n,-car,car,-car2,car2,.003,asph,asphalt);
       if(!junction){
         for(let k of both)strip(m,p,n,k*.063,k*.145,k*.063,k*.145,.021,0xe7bb61);
         if(p.w>8.66&&i%3===0)for(let k of both)strip(m,p,n,k*2.85,k*2.933,k*2.85,k*2.933,.021,pearl)
       }
       for(let s of both){
          const turnIn=junction&&joints.some(j=>abs(mid.x-j.x)<j.w+1.31&&abs(mid.z-j.z)<4&&(p.dx*s)<0);
          strip(m,p,n,s*car,s*w,s*car2,s*t,turnIn?.003:.039,turnIn?asph:sand,turnIn?asphalt:travertine);
          if(!turnIn){
             strip(m,p,n,s*(car-.182),s*(car-.087),s*(car2-.182),s*(car2-.087),.021,pearl);
             strip(m,p,n,s*car,s*(car+.187),s*car2,s*(car2+.187),.052,concrete);
             fascia(f,point(p,s*car,.051),point(n,s*car2,.051),.069,concrete);
             strip(f,p,n,s*(car+.849),s*(car+1.032),s*(car2+.849),s*(car2+1.032),.053,0xd7b06e);
             const k=point(p,s*car,.041),j=point(p,s*w,.041);
             f.face(k,j,tint(j,point(n,s*t,.041),.021),tint(k,point(n,s*car2,.041),.021),0x9d958a)
          }
       }
     }else{
       m.face(a,b,c,d,woodWay?0xca986e:0xdacca9,woodWay?ipe:travertine);
       for(let k of both)strip(m,p,n,k*(w-.35),k*(w-.162),k*(t-.35),k*(t-.162),.012,pine);
       if(woodWay){
          let N=Math.ceil((n.l-p.l)/.469);
          for(let j=0;j<N;j++)f.face(tint(a,b,j/N),tint(d,c,j/N),tint(d,c,(j+.037)/N),tint(a,b,(j+.037)/N),0x60472d)
       }
     }
     if(bridge){
       const depth=street?.478:.321;
       m.face(low(a,-depth),low(d,-depth),low(c,-depth),low(b,-depth),coal);
       if(p.l-last>reach||!carry){
         bridgePier(m,f,l,p,street,water(p));last=p.l
       }
       if(street)for(let s of both){
         const u=point(p,s*w*.52,-.45),v=point(n,s*t*.52,-.45);
         fascia(m,u,v,.611,slate);fascia(l,u,v,.611,slate)
       }
     }
     carry=bridge;
     for(let s of both){
        const u=s<0?a:d,v=s<0?b:c;
        if(bridge){fascia(m,u,v,street?.573:.385,concrete);fascia(l,u,v,.443,steelColor)}
        else{
          wall(m,f,u,v,i%3===0);
          l.face(u,v,base(v),base(u),stone)
        }
        const open=gate(r,mid,s*(w+t)/2);
        if(!open&&(!street||bridge||u[1]-groundY(u[0],u[2])>.836||v[1]-groundY(v[0],v[2])>.836)){
           rail(m,f,point(p,s*(w-.095)),point(n,s*(t-.095)),woodWay?1:street?0:2,i%4===1)
        }
     }
     if(p.l>=next&&p.l<r.length-9.6&&!junction){
       const side=(Math.floor(p.l/24)%2?1:-1);
       if(!gate(r,p,side*w)){
          const [x,y,z]=point(p,side*(w-.385));
          light(m,f,x,y,z,Math.atan2(side*p.dz,-side*p.dx),!street);
          next=p.l+(street?24.71:16.64)
       }
     }
   }
 }
 const steelColor=0x7f8c8d;
 for(const r of rows)road(r);
 // Build each landing all the way to the source road edge. The far edge
 // matches the actual running grade at each side of a door, not its centre.
 function frontage({b,width,yAt}){
    const {x,z,y,a,half:w,depth:d,front}=b,{m,f,l}=patch(x,z),lake=b.group==='E',u=width/2;
    const pt=(i,j,h=0)=>as(b.at(i,h,j));
    const A=pt(-w,-d),K=pt(w,-d),U=pt(-w,d),V=pt(w,d);
    const fill=lake?wood:b.group==='D'?0xd8bf9f:0xd8ceba;
    m.face(A,U,V,K,fill,lake?ipe:travertine);l.face(A,U,V,K,fill);
    body(x,z,w*2,d*2,a/rad,y-.394,y,'slab');
    const edges=[[A,K],[K,V],[A,U],[U,pt(-u,d)],[pt(u,d),V]];
    const grid=Skins10.create(0,0,0,.368);
    const lip=j=>{
       const p=pt(j,front);
       p[1]=yAt(p[0],p[2])+(lake?.003:.029);return p
    };
    const deck=(j,t)=>tint(pt(j,d),lip(j),t);
    for(let [j,k,c] of [[-u,-u+.253,brass],[-u+.253,u-.253,0xd5bf96],[u-.253,u,brass]]){
       const p=pt(j,d),q=pt(k,d),a=lip(j),b=lip(k);
       grid(p,a,b,q);
       m.face(p,a,b,q,c,lake?ipe:travertine);
       l.face(p,a,b,q,c)
    }
    // A bevelled border keeps plaster away from the wet paving.
    for(let i=0;i<4;i++){
       const t=i*.25;
       f.face(low(deck(-u,t),.012),low(deck(u,t),.012),low(deck(u,t+.008),.012),low(deck(-u,t+.008),.012),bronzeTone)
    }
    for(let s of both){
       const p=pt(u*s,d),q=lip(u*s);
       edges.push([p,q]);
       if(lake||abs(p[1]-groundY(p[0],p[2]))>.78)rail(m,f,p,q,lake?1:2,true)
    }
    const bottom=lake?.59:.393;
    for(let [i,[a,k]] of edges.entries()){
       const n=Math.ceil(hypot(k[0]-a[0],k[2]-a[2])/3.121);
       for(let j=0;j<n;j++){
         const p=tint(a,k,j/n),v=tint(a,k,(j+1)/n);
         if(lake){fascia(m,p,v,bottom,edge);fascia(l,p,v,bottom,edge)}
         else{
           wall(m,f,p,v,j%2===0);l.face(p,v,base(v),base(p),stone)
         }
         fascia(m,p,v,.193,slate);
         if(i<5){
           const risk=max(p[1]-groundY(p[0],p[2]),v[1]-groundY(v[0],v[2]));
           if(lake||risk>.83)rail(m,f,p,v,lake?1:2,j%3===1)
         }
       }
    }
    if(lake){
       m.face(low(A,-.469),low(K,-.469),low(V,-.469),low(U,-.469),edge);
       for(let r of [-1,0,1]){
          const [X,Y,Z]=pt(0,(d-1.035)*r,-.564);
          m.panel(X,Y,Z,2*w-.528,.361,.925,coal);
          body(X,Z,2*w-.528,.925,0,Y-.181,Y+.181,'beam');
          for(let h of [-1,-.32,.32,1]){
             let [x,,z]=pt(h*(w-1.422),r*(d-1.035));
             post(m,l,x,z,Y,.622,.646);
             m.pole([x,Y-1.48,z],[x-Math.sign(h)*1.171,Y-.17,z],.106,steelColor,plain,5)
          }
       }

       m.face(low(pt(-u,d),-.318),low(pt(u,d),-.318),low(lip(u),-.318),low(lip(-u),-.318),edge)
    }
    for(let s of both){
       const [X,Y,Z]=pt(s*(u+.745),d-.49);
       light(m,f,X,Y,Z,0,true)
    }
 }
 for(let a of entrances)frontage(a);

 function junction(j){
    const {m,f}=patch(j.x,j.z),p=roads[0].pts;
    const grade=(x,z)=>j.z===-2980?51+(5160-x)*2/190:90.86;
    const pt=(x,z,h=.073)=>[x,grade(x,z)+h,z];
    function paint(a,b,c,d,material=pearl){
       f.face(pt(a,c),pt(a,d),pt(b,d),pt(b,c),material)
    }
    // Dotted turning guide, paired zebras and stop bars on the minor arm.
    for(let side of both){
       let u=j.x+side*(j.w+4.71);
       for(let k=-4;k<=4;k++)paint(u-1.47,u+1.47,j.z+k*.824-.194,j.z+k*.824+.194);
       for(let k=-2;k<=2;k++){
          let x=j.x+side*(1.423+k*.444);
          paint(x-.121,x+.121,j.z-6.838,j.z-4.056)
       }
    }
    // Approach lines are evaluated on the actual grade of the branch.
    const minor=j.z===-2980?roads[0].pts.at(-1):roads[1].pts[0];
    const run=minor.dz>0?-1:1;
    const id=minor===p.at(-1)?p:roads[1].pts,index=run<0?id.length-1:0;
    function pointAt(t,w){
       const a=id[index],b=id[index+run],v=point(a,w,.073);
       v[2]-=t;v[1]+=t*(b.y-a.y)/abs(b.z-a.z);return v
    }
    for(let k=-4;k<=4;k++){
       const u=k*.744;
       f.face(pointAt(1.54,u-.18),pointAt(1.54,u+.18),pointAt(4.166,u+.18),pointAt(4.166,u-.18),pearl)
    }
    f.face(pointAt(5.19,.24),pointAt(5.45,.24),pointAt(5.45,3.253),pointAt(5.19,3.253),pearl)
 }
 for(let j of joints)junction(j);

 function courtLoop(){
    const {x,z,y,r}=turn,{m,f,l}=patch(x,z),n=42,angle=Math.asin(5.9/r);
    const sheet=Skins10.create(0,0,0,.41),at=(j,d=r,h=0)=>{
       const a=angle+(TAU-2*angle)*j/n;
       return [x+d*sin(a),y+h,z-d*cos(a)]
    };
    for(let i=0;i<=n;i++){
       const k=i===n?0:i+1,p=at(i),q=at(k),core=[x,y,z];
       sheet(p,q,core);l.face(p,q,core,core,slate);
       m.face(p,q,core,core,asph,asphalt);
       if(i===n)continue;
       m.face(low(p,.041),low(q,.041),at(k,r-2.736,.041),at(i,r-2.736,.041),sand,travertine);
       f.face(at(i,r-3.042,.047),at(k,r-3.042,.047),at(k,r-3.172,.047),at(i,r-3.172,.047),pearl);
       wall(m,f,p,q,i%2===1);l.face(p,q,base(q),base(p),stone);
       if(abs(p[2]-z)>3.764||p[0]>x)rail(m,f,p,q,0,i%4===0);
       if(i%7===2&&abs(p[2]-z)>4.3)light(m,f,...at(i,r-.551),0,true)
    }
    m.disc(x,y+.167,z,3.325,.343,concrete,plain,34);
    m.disc(x,y+.359,z,3.12,.068,olive,plain,32);
    body(x,z,6.56,6.56,0,y,y+.387,'planter');
    for(let i=0;i<9;i++){
       const h=i*PI/4.5,d=1.83,u=x+d*sin(h),v=z+d*cos(h);
       m.pole([u,y+.33,v],[x+.32*sin(h+.63),y+2.34+.29*sin(h*2),z+.32*cos(h+.63)],.102,i%2?pine:brass,brushed,7)
    }
    body(x,z,3.73,3.73,0,y+.31,y+2.63,'art')
 }
 courtLoop();

 const green=landscapeGroup('望星西坡 · 枫香与山樱');
 function tree(x,y,z,h,k){
    const radius=h*.302;
    Canopy10.plant(green.add,Canopy10.frame,x,y-.11,z,h,radius,.967,hash(k,63)*TAU,
      color(k%3?0xd6f0b8:0xffce94,.958),color(0xc4ada0),k%4,27,103,762);
    body(x,z,.049*h,.049*h,0,y-.157,y+h*.72,'trunk');
    canopyAt(x,z,radius*.901,y+.48*h,y+h);flowers.push([x,y,z,h])
 }
 function seat(m,f,x,y,z){
   for(let s of both){
     m.panel(x+s*.861,y+.247,z,.114,.482,.627,coal);
     m.panel(x+s*.861,y+.667,z+.269,.116,.736,.078,coal)
   }
   for(let k=-2;k<=2;k++)f.panel(x,y+.47,z+.125*k,2.39,.073,.115,wood,ipe);
   for(let j=0;j<3;j++)f.panel(x,y+.679+j*.136,z+.312,2.396,.119,.052,wood,ipe);
   body(x,z,2.39,.718,0,y,y+1.021,'seat')
 }
 function square(b,i){
    const {x,y,z}=b,{m,f}=patch(x,z);
    if(i<2){
       const center=x+(i?-.361:1.3);
       for(let s of both){
          seat(m,f,x+s*(i?4.283:5.519),y,z+2.021);
          const X=x+s*(i?7.96:11.2),Z=z-1.141;
          m.disc(X,y+.332,Z,1.476,.661,concrete,plain,16);
          f.disc(X,y+.643,Z,1.529,.135,wood,ipe,16);
          m.disc(X,y+.715,Z,1.294,.061,olive,plain,16);
          body(X,Z,2.872,2.872,0,y,y+.762,'planter');
          tree(X,y+.705,Z,7.2+hash(X,17)*2,flowers.length)
       }
       // Paired flying eaves, blue-grey ceramic slats and a narrow sky light.
       for(let s of both)for(let t of both){
          const X=center+s*3.276,Z=z+t*2.323;
          m.disc(X,y+1.89,Z,.151,3.79,coal,plain,9);
          f.disc(X,y+.198,Z,.24,.396,brass,brushed,11);
          body(X,Z,.391,.391,0,y,y+3.8,'column')
       }
       for(let s of both){
          const a=s*.29,b=s*4.587;
          m.face([center+a,y+3.583,z-3.47],[center+b,y+4.236,z-3.47],[center+b,y+4.236,z+3.47],[center+a,y+3.583,z+3.47],pine);
          m.panel(center+s*3.276,y+3.789,z,.316,.212,6.765,wood,ipe);
          m.panel(center+s*4.534,y+4.192,z,.134,.222,6.971,brass,brushed);
          for(let j=0;j<=22;j++){
             const Z=z-3.404+j*.309;
             f.pole([center+a,y+3.615,Z],[center+b,y+4.268,Z],.044,steelColor,plain,5)
          }
       }
       body(center,z,9.17,6.95,0,y+3.567,y+4.31,'roof');
       m.panel(center,y+3.585,z,.593,.06,6.859,0x87b0b9,R8.shadedGlass)
    }else{
       for(let s of both){
         for(let k of [-6,-2,2,6]){
           m.disc(x+s*7.631,y+.396,z+k,.174,.792,coal,plain,9);
           f.disc(x+s*7.631,y+.791,z+k,.23,.11,brass,brushed,10);
           body(x+s*7.631,z+k,.381,.381,0,y,y+.842,'bollard')
         }
         seat(m,f,x+s*4.219,y,z+3.624);
         light(m,f,x+s*6.812,y,z+7.549,PI,true)
       }
    }
    const U=x,Z=z+(i===0?-3.911:2.942),id='jadeWestView'+i,title='流晶西坡 · '+b.id;
    const at=[i?4856:5202,i?13:26,i?-3240:-3340];
    const look=()=>{
       const s={kind:'jadeWestView',title,buttons:[['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave(true),'main']]};
       s.tick=()=>Trips.status(title,'轻拖环顾，按 F 拍摄湖光山色。');
       const yaw=Math.atan2(at[0]-U,Z-at[2]);
       s.lens=()=>Trips.camera(U,y+1.68,Z,yaw+s.pan,clamp(-.106+s.tilt,-.918,1.142),59);
       Trips.begin(s)
    };
    const yaw=Math.atan2(at[0]-U,Z-at[2]);
    Trips.point(id,title,U,y,Z,yaw,-.096,'从西坡沿街下行，穿过林荫街巷前往湖岸。',2.2);
    R8.action(U,y,Z,2.091,'望星湖 · '+b.id+'取景',look,()=>abs(P.y-y)<.9,.49);
    views.push({id,x:U,y,z:Z,look})
 }
 landings.forEach(square);
 // Fronts remain free of street trees. Keep only the well-rooted shoulders
 // and plant the hairpins in loose groups, not on the bridge deck.
 const planted=[];
 for(let p of site.moves){
    const y=groundY(p.x,p.z);
    tree(p.x,y,p.z,p.h,p.k);planted.push(p)
 }
 for(let r of roads){
   for(let j=5;j<r.pts.length-6;j+=3){
      const p=r.pts[j];if(p.x>5491||atJunction(p.x,p.z,11))continue;
      for(let s of both){
         if(hash(j,s*17)>.683)continue;
         const [x,,z]=point(p,s*(p.w+4.45+5.12*hash(s*179,j)));
         if(x<4709||x>5491||z< -3551||site.reserved(x,z,3.03)||Province.star10.reserve(x,z,5.11))continue;
         if(typeof TownWays10==='function'&&TownWays10.reserved(x,z,5.47))continue;
         const y=groundY(x,z);
         if(abs(y-p.y)>4.99||abs(groundY(x+1.5,z)-groundY(x-1.5,z))>1.93||
            abs(groundY(x,z+1.5)-groundY(x,z-1.5))>2.18)continue;
         if(planted.some(p=>hypot(x-p.x,z-p.z)<7.92))continue;
         planted.push({x,z});tree(x,y,z,5.58+3.552*hash(j,69),planted.length)
      }
   }
 }
 green.finish();
 function board(x,y,z,a,w,caption,sub){
   const {m,small}=patch(x,z);
   for(let s of both){
     const u=x+s*w*.404*cos(a),v=z-s*w*.404*sin(a);
     m.panel(u,y+1.275,v,.102,2.55,.102,coal);
     body(u,v,.135,.135,0,y,y+2.58,'sign')
   }
   m.panel(x,y+2.136,z,w+.113,.259*w+.107,.164,pine,plain,0,[0,a,0]);
   m.panel(x,y+2.201+.129*w,z,w+.18,.092,.259,brass,plain,0,[0,a,0]);
   body(x,z,w+.18,.259,a/rad,y+2.076-.129*w,y+2.271+.129*w,'sign');
   for(let s of both)R8.plaque(small,x+s*.091*sin(a),y+2.136,z+s*.091*cos(a),caption,sub,w,s>0?a:a+PI,
     {bg:'#204948',ink:'#f5ebd3',rim:'#d8b36d'});
   signs.push([x,y,z])
 }
 board(5507,112.677,-2903.96,0,2.44,'望星湖　↑','CLOUD ROAD');
 board(5409,91.302,-3215.51,0,2.83,'西汀 ←　东湾 ↑','LAKE   /   QUAYS');
 board(5133,51.282,-2986.278,0,2.463,'暮光花街','TWILIGHT');
 board(4784,3.18,-3177.795,PI,2.72,'星汀泊台','WEST PIER');
 board(5252,3.18,-3314.773,PI,2.72,'海棠长堤','EAST QUAY');
 for(const p of patches.values()){
   p.m.end();p.f.end();p.l.end();delete p.m;delete p.f;delete p.l;p.g.visible=false
 }
 const last=new V(0,1e6,0);let quality=-1;
 function update(camera,Q,force=false){
    const p=camera.position;
    if(!force&&quality===Q&&last.distanceToSquared(p)<8.21)return;
    last.copy(p);quality=Q;
    const dx=max(0,abs(p.x-5120)-428),dz=max(0,abs(p.z+3100)-467);
    root.visible=dx*dx+dz*dz+p.y*p.y<4070**2;
    if(!root.visible)return;
    for(const e of patches.values()){
       const d=(p.x-e.x)**2+(p.z-e.z)**2+max(0,p.y-76)**2;
       e.g.visible=d<3760**2;
       e.lod.visible=d<(Q===0?337:Q===1?437:543)**2;
       e.small.visible=d<(Q===0?173:Q===1?204:247)**2;
       e.far.visible=!e.lod.visible
    }
 }
 detailCallbacks.push(update);
 return {...site,root,update,masks,views,flowers,lamps,signs,entrances,patches}
})();
partial9.jadeWest=JadeWest10;
