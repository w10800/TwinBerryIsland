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
    function spiral(x,z,r,y){
       const start=pts.at(-1),a=start.x-x,spin=3*PI;
       return draw(t=>{
          const ease=t-sin(t*2*PI)/(2*PI),k=mix(a,r,ease),v=t*spin;
          return [x+k*cos(v),z-k*sin(v)]
       },166,y)
    }
    function finish(){
       for(let i=0;i<pts.length;i++){
         const p=pts[i],a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],l=hypot(b.x-a.x,b.z-a.z);
         p.dx=(b.x-a.x)/l;p.dz=(b.z-a.z)/l
       }
       return road
    }
    const api={line,arc,curve,spiral,finish,road};return api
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
 // A south-facing lookout is cut into the switchback, with a constant
 // arrival tangent. The outside span unwinds into a smaller return above
 // the lake. The final tangent passes under the middle deck only once.
 const east=course('东湾盘山路','road',5.9,[5395,-3216,90.86]);
 east.line(5395,-3223,90.86)
     .curve(5395,-3256,5454,-3266,5454,-3322,78.31)
     .line(5454,-3339,76.27).line(5454,-3371,73.51)
     .curve(5454,-3409,5441,-3432,5441,-3467,62)
     .spiral(5399,-3467,18.89,31.438)
     .curve(5380.11,-3442.38,5394,-3434.6,5394,bay.z-sqrt(13.6**2-5.9**2),25.18).finish();
 const ramp=east.road,levels=[...ramp.pts],bayStart=levels.find(p=>p.z===-3339).l;
 const long=ramp.length,split=levels.find(p=>p.l>489).l;
 // Keep both thresholds nearly level, use a gentle boarding grade next
 // to the garden, and share the remaining height over the full ascent.
 const flat=(d,a,w)=>clamp(d-a,0,w);
 function run(d){
    return d-.94*flat(d,0,5.23)-.887*flat(d,long-5,5)-.701*flat(d,bayStart+6.5,19)-flat(d,split-3.3,6.6)
 }
 for(let p of ramp.pts){
    p.y=mix(90.86,25.18,run(p.l)/run(long));
    p.stop=S(clamp((p.l-bayStart+5)/11.5,0,1))*S(clamp((bayStart+37-p.l)/11.5,0,1))
 }
 const turn={x:5394,z:bay.z,y:25.18,r:13.6};
 const gradeAt=z=>{
   const j=levels.findIndex(p=>p.z<=z),p=levels[j-1],a=levels[j];
   return mix(p.y,a.y,(p.z-z)/(p.z-a.z))
 };
 const lookout={x:5437.125,z:-3355,y:gradeAt(-3355),rx:10.975,rz:8.384,grade:gradeAt};
 const incline={
    upper:{x:5384.39,y:90.6314,z:-3213.914},
    top:{x:5384.82,y:90.6314,z:-3221.414},
    bottom:{x:5393.57,y:25.18,z:-3375.089355386},
    lower:{x:5394,y:25.18,z:bay.z+11.98}
 };
 const p0=incline.top,p1=incline.bottom,runL=hypot(p1.x-p0.x,p1.z-p0.z),ux=(p1.x-p0.x)/runL,uz=(p1.z-p0.z)/runL;
 const station=(x,z,r=0)=>{
    if(x<5368-r||x>5410+r||z< -3389-r||z> -3206+r)return false;
    const f=(x-p0.x)*ux+(z-p0.z)*uz,d=abs((x-p0.x)*uz-(z-p0.z)*ux);
    return f>=-8.1-r&&f<=runL+8.1+r&&d<(f<6||f>runL-6?6.193:5.642)+r
 };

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
   if(station(x,z,r))return true;
   if(x>5424-r&&x<5466+r&&z>-3382-r&&z< -3328+r)return true;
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
 // Grade the extra stopping bay and the observation terrace footprint.
 stamp(lookout.x,lookout.z,11.23,8.86,(x,z)=>[gradeAt(clamp(z,-3365,-3345))-.531,hypot(max(0,abs(x-lookout.x)-11.23),max(0,abs(z-lookout.z)-8.86))],14);
 stamp(5461.5,-3355,3.86,19.44,(x,z)=>[gradeAt(z)-.578,hypot(max(0,abs(x-5461.5)-3.86),max(0,abs(z+3355)-19.44))],13);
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
 // The inclined car uses a separate straight profile. This is an upper
 // bound on actual terrain vertex heights, allowing for both diagonals of
 // the four-metre cells. Extend the cut under the two station thresholds.
 for(let j=0;j<N;j++)for(let i=0;i<W;i++){
    const x=x0+i*4,z=z0+j*4;
    if(x<5358||x>5414||z> -3199||z< -3395)continue;
    const a=(x-p0.x)*ux+(z-p0.z)*uz,d=abs((x-p0.x)*uz-(z-p0.z)*ux);
    if(d>=19.66||a< -11||a>runL+10.7||Province.star10.reserve(x,z,6.81))continue;
    const weight=(1-S(clamp((d-7.856)/11.804,0,1)))*(1-S(clamp((a-runL-4.291)/6.409,0,1)));
    const target=mix(p0.y,p1.y,min(a,runL+1.06)/runL)-2.154;
    const k=i+j*W;
    const original=ground(x,z)+prior(x,z);
    D[k]+=weight*min(0,target-original-D[k])
 }

 // A spiral is a bridge passing above a lower road. A nearest-ribbon
 // height test alone leaves a high triangular prism between its turns.
 // Grade a broad valley from the lower level first and let the upper road
 // span it. A high cut on the uphill flank is stepped back behind masonry.
 const lowerArc=ramp.pts.filter(p=>p.l>448&&p.l<616);
 const relax=[];
 for(let j=2;j<N-2;j++)for(let i=2;i<W-2;i++){
    const x=x0+4*i,z=z0+4*j;
    if(x<5330||x>5498||z< -3550||z> -3372||Province.star10.reserve(x,z,6.54))continue;
    let cap=1e6;
    for(let p of lowerArc){
       const u=x-p.x,v=z-p.z;if(abs(u)>82||abs(v)>82)continue;
       const d=hypot(u,v),b=max(0,d-6.76);
       const fall=v*p.dx-u*p.dz;
       const bowl=S(clamp((p.l-540)/32,0,1));
       const wallSide=S(clamp((fall+12)/21,0,1));
       const rise=(.485+.157*wallSide)+bowl*(.117-.416*wallSide);
       const side=.212*max(0,b-14)+.371*max(0,b-27);
       cap=min(cap,p.y-.43+b*rise+side)
    }
    const k=j*W+i;
    // Exclude the original trail and both adjoining terminal pads.
    const weight=S(clamp((-z-3372)/35,0,1))*S(clamp((z+3550)/32,0,1))*
         S(clamp((x-5330)/23,0,1))*S(clamp((5498-x)/26,0,1));
    if(!weight||cap>170)continue;
    const current=sample(k);
    if(current>cap)D[k]+=weight*(cap-current);
    relax.push([k,weight]);sample(k-1);sample(k+1);sample(k-W);sample(k+W)
 }
 for(let pass=0;pass<9;pass++){
    for(let [k,w] of relax){
       const avg=(sample(k-1)+sample(k+1)+sample(k-W)+sample(k+W))*.25;
       next[k]=D[k]+.734*w*min(0,avg-sample(k))
    }
    for(let pair of relax){
       const k=pair[0];D[k]=next[k];metrics.cut=min(metrics.cut,D[k])
    }
 }


 // Only the existing path ribbons can supply a tyre contact. Lots,
 // garden pads and slope-cut reservations are never substitute floors.
 function onRibbon(x,z,y){
   if(x<4700||x>5550||z< -3560||z> -2790)return false;
   for(let p of refs.get(key(x,z))||[]){
       if(p.l===undefined||abs(y-p.y)>.414)continue;
       const lateral=(z-p.z)*p.dx-(x-p.x)*p.dz;
       if(lateral< -p.w-.128||lateral>p.w+.128+3.346*(p.stop||0))continue;
       if(abs((x-p.x)*p.dx+(z-p.z)*p.dz)<1.783)return true
   }
   return false
 }
 const delta=(x,z)=>{
   if(x<x0||z<z0||x>=x0+4*(W-1)||z>=z0+4*(N-1))return 0;
   const u=(x-x0)/4,v=(z-z0)/4,i=u|0,j=v|0,k=j*W+i,a=u-i,b=v-j;
   return a>b?D[k]*(1-a)+D[k+1]*(a-b)+D[k+W+1]*b:D[k]*(1-b)+D[k+W]*(b-a)+D[k+W+1]*a
 };
 terrain.delta=(x,z)=>prior(x,z)+delta(x,z);
 terrain.contains=(x,z)=>contains(x,z)||x>x0-145&&x<x0+W*4+145&&z>z0-145&&z<z0+N*4+145;
 const map=(path,rect,inside)=>{
    if(inside(lookout.x,lookout.z,31)){
       rect(lookout.x,lookout.z,21.82,16.55,'#d69d5f');
       rect(lookout.x-1.18,lookout.z,9.642,13.13,'#fcf1cf');
       rect(5460.371,lookout.z,5.9,21.11,'#b39971')
    }
    if(inside(turn.x,turn.z,17)){
       const arc=Array.from({length:33},(_,j)=>[turn.x+11.14*cos(j*PI/16),turn.z+11.14*sin(j*PI/16)]);
       path(arc,4.623,'#e4d5b7')
    }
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
   apron(lookout.x,lookout.z,21.913,16.83,'#937e59');
   apron(5460.258,lookout.z,5.97,23.122,'#ad9261');
   for(let r of roads)stroke(r.pts.map(p=>[p.x,p.z]),2*r.w,'#ad9261');
   for(let p of pads)if(p.b.group!=='E')apron(p.x,p.z,p.rx*2,p.rz*2,'#937e59')
 };
 terrain.jadeWest={q,roads,paths,rows,lots,groups,landings,pads,turn,joints,metrics,moves,reserved,map,delta,atlas,mist,bay,limits,incline,lookout,onRibbon};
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
 // A poured footing extends below the lowest contacted corner.
 // A single centre-height pad leaves its downhill edge suspended.
 function pileShoe(m,l,x,z,w,deck){
   let low=groundY(x,z),high=low;
   for(let i of [-.5,0,.5])for(let j of [-.5,0,.5]){
      const t=groundY(x+w*i,z+w*j);low=min(low,t);high=max(high,t)
   }
   const base=low-.477,h=min(deck-.092,high+.276);
   if(h<=base+.03)return;
   m.panel(x,(h+base)*.5,z,w,h-base,w,0x7c807b,frameMat);
   l.panel(x,(h+base)*.5,z,w,h-base,w,0x7c807b);
   m.panel(x,h-.057,z,w+.052,.126,w+.052,0xbbb9a6,travertine);
   body(x,z,w+.06,w+.06,0,base,h+.014,'pier')
 }
 function post(m,l,x,z,y,w,d,mat=plain){
   let h=groundY(x,z)-.941;
   if(x>5320&&x<5480&&z< -3190)for(let i of [-.5,0,.5])for(let j of [-.5,0,.5])
      h=min(h,groundY(x+w*i,z+d*j)-.323);
   if(y<=h+.16)return;
   m.panel(x,(y+h)*.5,z,w,y-h,d,0x848988,mat);l.panel(x,(y+h)*.5,z,w,y-h,d,0x858a88);
   body(x,z,w,d,0,h,y,'pier')
 }
 // Deep bents for the elevated shoulder and helix. No vertical
 // member can end on the lane below the upper deck.
 function safePier(p){
    const lower=roads[1].pts;
    for(let q of lower){
       if(q.y>p.y-5.11||abs(q.l-p.l)<26)continue;
       if(hypot(q.x-p.x,q.z-p.z)<q.w+6.168)return false
    }
    return true
 }
 function bridgePier(m,f,l,p,street,water,terrace=false){
   if(terrace){
     const yaw=Math.atan2(p.dx,p.dz),y=p.y-.528,wide=p.w*1.765;
     const beam=(kit,v,w,h,d,c,mat=plain)=>kit.panel(p.x,v,p.z,w,h,d,c,mat,0,[0,yaw,0]);
     beam(m,y-.477,wide,.959,1.653,concrete,travertine);
     beam(l,y-.477,wide,.959,1.653,0xb5b69f);
     body(p.x,p.z,wide,1.653,yaw/rad,y-.954,y+.016,'beam');
     const height=y-groundY(p.x,p.z);
     if(height>12.5&&p.z< -3424){
        const level=min(height*.431,7.803);
        beam(m,y-level,p.w*.994,.647,.812,0x87928d,frameMat);
        beam(l,y-level,p.w*.994,.647,.812,0x87928d);
        body(p.x,p.z,p.w*.994,.812,yaw/rad,y-level-.329,y-level+.326,'beam')
     }
     for(let k of both){
        const span=k*p.w*.458,[x,,z]=point(p,span),b=groundY(x,z);
        const width=height>13?1.879:1.412;
        post(m,l,x,z,y-.848,width,width,travertine);
        if(y-b>2.7){
           pileShoe(m,l,x,z,width+.776,y-1.336);
           for(let side of [-1,1]){
              const a=point(p,span,-min(5.421,height-.51));
              const v=point(p,span+side*1.692,-1.354);
              m.pole(a,v,.449,0xb6b39f,travertine,7)
           }
        }
        if(height>8){
           const u=point(p,span,-3.524);
           f.panel(u[0],u[1],u[2],width+.026,.103,width+.026,brass);
           m.panel(u[0],u[1]-.136,u[2],width+.031,.081,width+.031,led,lit)
        }
     }
     return
   }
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
      if(abs(x-site.incline.upper.x)<4.4&&abs(z+3216)<1.13)return true;
      if(joints.some(h=>abs(x-h.x)<h.w+1.677&&abs(z-(h.z-7))<1.571))return true;
      if(abs(x-5007)<4&&abs(z+3078)<2.34)return true
   }
   if(r===roads[1]&&x<5450&&abs(z-site.lookout.z)<6.716)return true;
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
 // Only the elevated stretches of the east switchback use this section.
 // Form a continuous single-cell box from the same stations as the deck.
 // The longer crossing gets deeper haunches above each bearing and free
 // headroom at midspan. Neither survey nor carriageway elevation changes.
 const inletDepth=p=>1.489+.649*max(0,1-abs(p.l-414.7)/16,1-abs(p.l-456.5)/16);
 function inletBox(m,f,l,p,n,skin,start,finish,open){
    const section=(o,s)=>{
       const h=inletDepth(o),w=o.w+(s>0?(o.stop||0)*3.346:0);
       const Q=(k,d)=>point(o,s*k,-d);
       return [Q(w,.465),Q(w-.232,.677),Q(4.383,.677),Q(3.91,.934),
        Q(3.37,h-.094),Q(3.197,h),Q(0,h)]
    };
    const facet=(batch,a,b,h,k,c,mat=plain)=>batch.face(a[h],b[h],b[k],a[k],c,mat);
    // Keep the original tread as the only top face. A second underside
    // sheet starts inside the deck, below the existing 449 mm slab.
    skin(point(p,-3.63,-.424),point(n,-3.63,-.424),point(n,3.63,-.424),point(p,3.63,-.424));
    for(const side of both){
       const a=section(p,side),b=section(n,side);
       for(let j=0;j<6;j++){
          const c=[0xd5d3c9,0x999e9f,0x73838b,0xa9b0b0,0x85959c,0x677681][j];
          facet(m,a,b,j,j+1,c,j===3?travertine:plain)
       }
       facet(l,a,b,0,2,0xc6c7bf);facet(l,a,b,2,5,0x88939a);facet(l,a,b,5,6,0x77828b);
       // A weathered ledge, a narrow shadow recess and a folded rain drip.
       const lip=(o,off,dy)=>point(o,side*(o.w+(side>0?(o.stop||0)*3.346:0)+off),dy);
       const A=lip(p,.049,-.104),B=lip(n,.049,-.104);
       m.face(lip(p,0,.022),lip(n,0,.022),B,A,pearl);
       fascia(m,A,B,.296,0xd7d6cc);fascia(f,low(A,-.267),low(B,-.267),.046,edge);
       m.face(low(A,-.295),low(B,-.295),lip(n,0,-.469),lip(p,0,-.469),slate);
       if(!open[side]){
          const i=lip(p,-.228,.169),j=lip(n,-.228,.169);
          m.face(i,j,lip(n,-.012,.169),lip(p,-.012,.169),pearl);
          fascia(m,i,j,.147,0x9d9f98);
          barrier(i,j,.067,min(i[1],j[1])-.201,max(i[1],j[1]),'kerb');
          const h=lip(p,-.155,1.071),k=lip(n,-.155,1.071);
          f.face(h,k,lip(n,-.032,1.071),lip(p,-.032,1.071),0xb2bdbc,brushed);
          fascia(f,h,k,.066,steelTint,brushed)
       }
       // Close both ends of a box at the actual transition to the cut.
       for(let end of [0,1]){
          if(!(end?finish:start))continue;
          const row=end?b:a,o=end?n:p;
          m.face(row[0],row[6],point(o,0,-.478),row[0],0x989690,frameMat);
          for(let j=1;j<6;j++)m.face(row[0],row[j],row[j+1],row[0],0x9c9c93,frameMat);
          const top=point(o,side*(o.w-.147),-.465),toe=base(top,.597);
          const tail=point(o,side*(o.w-1.118),-.47);
          tail[0]+=o.dx*(end?-1:1)*2.489;tail[2]+=o.dz*(end?-1:1)*2.489;
          const tip=base(tail,.628);tail[1]=max(tip[1]+.144,min(top[1]-.281,tip[1]+1.387));
          m.face(top,tail,tip,toe,0x989484,frameMat);
          f.face(top,tail,low(tail,-.114),low(top,-.114),0xdddace,travertine);
          const floor=min(toe[1],tip[1]);
          if(top[1]>floor+.02)barrier(top,tail,.19,floor,top[1],'abutment')
       }
    }
 }
 function inletPier(m,f,l,p){
    const yaw=Math.atan2(p.dx,p.dz),bed=p.y-inletDepth(p),baseY=bed-1.161;
    const store=(o,u,h,w,t,d,c,mat=plain)=>{
       const [x,,z]=point(p,u);o.panel(x,h,z,w,t,d,c,mat,0,[0,yaw,0])
    };
    const volume=(u,w,d,y,h,k)=>{
       const [x,,z]=point(p,u);body(x,z,w,d,yaw/rad,y,h,k)
    };
    // A flared pier table with a distinct bearing shelf and isolated pads.
    const face=(u,y,d)=>[p.x-p.dz*u+p.dx*d,y,p.z+p.dx*u+p.dz*d];
    const frame=(w,h,d)=>[face(-w,h,-d),face(w,h,-d),face(w,h,d),face(-w,h,d)];
    const bands=(a,b,c,mat)=>{
       for(let j=0;j<4;j++){const k=(j+1)%4;m.face(a[j],a[k],b[k],b[j],c,mat)}
    };
    const upper=frame(4.359,bed-.234,.832),ledge=frame(4.359,bed-.651,.832),bottom=frame(3.107,baseY,.733);
    m.face(...upper,0xb0b3ae);m.face(...bottom,0x888f8c);
    bands(upper,ledge,0xc5c6bd,travertine);bands(ledge,bottom,0xaeb2ae,plain);
    store(l,0,bed-.526,8.34,1.122,1.579,0xb4b7b4);
    volume(0,8.722,1.669,bed-.692,bed-.233,'beam');
    volume(0,7.46,1.576,baseY,bed-.69,'beam');
    for(let s of both){
       const u=s*2.347;
       store(m,u,bed-.076,1.354,.329,1.157,edge);
       store(f,u,bed-.178,1.415,.057,1.182,steelTint,brushed);
       volume(u,1.37,1.193,bed-.244,bed+.095,'beam');
       const [x,,z]=point(p,u),h=baseY-groundY(x,z);
       const w=h>10?1.658:1.432,shoe=w+1.337;
       let lo=Infinity,hi=-Infinity;
       for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
          const [a,,b]=face(u+shoe*j*.25,0,shoe*k*.25),g=groundY(a,b);
          lo=min(lo,g);hi=max(hi,g)
       }
       const base=lo-.619,top=min(hi+.298,baseY-.112);
       if(top>base+.02){
          store(m,u,(base+top)*.5,shoe,top-base,shoe,0x898780,frameMat);
          store(m,u,top-.102,shoe+.082,.211,shoe+.082,0xb7b3a3,travertine);
          store(l,u,(base+top)*.5,shoe,top-base,shoe,0x979992);
          volume(u,shoe+.088,shoe+.088,base,top+.01,'pier')
       }
       const foot=min(top,baseY-.052);
       store(m,u,(baseY+foot)*.5,w,baseY-foot+.083,w*.854,0xb9bcb5,travertine);
       store(l,u,(baseY+foot)*.5,w,baseY-foot+.151,w*.854,0xb1b4ad);
       volume(u,w,w*.854,foot-.047,baseY+.046,'pier');
       if(h>2.11){
          store(m,u,foot+.24,w+.297,.488,w*.854+.318,0xabb1ac,travertine);
          volume(u,w+.301,w*.854+.322,foot,foot+.494,'pier');
          store(f,u,baseY-.156,w+.122,.126,w*.854+.094,steelTint,brushed);
          for(let t of both){
             const a=face(u+.34*s,foot+.483,t*w*.428),b=face(u+.34*s,baseY-.175,t*w*.428);
             f.face(a,b,face(u+s*.482,baseY-.175,t*w*.428),face(u+s*.482,foot+.483,t*w*.428),0x838d8e)
          }
       }
    }
 }
 const bronzeTone=0x80634c;
 function road(r){
   const street=r.type==='road',pts=r.pts,sheet=Skins10.create(0,0,0,street?.449:.294);
   const east=r===roads[1],woodWay=r===paths[1]||r===paths[3],reach=east?14.82:street?17.66:9.52;
    // Crossings are different top surfaces, even when both arcs belong
    // to this same survey. Choose by foot level at the underpass.
    const down=east?Skins10.create(0,0,0,.449):null;
    const boxSheets=east?new Map():null;
    const water=p=>p.y<4.11&&coast(p.x,p.z)>-7;
   const high=p=>p.y-groundY(p.x,p.z)>(street?3.093:1.293)||water(p);
   let last=-99,next=12.6,carry=false;
   for(let i=1;i<pts.length;i++){
     const p=pts[i-1],n=pts[i],w=p.w,t=n.w,mid={x:(p.x+n.x)*.5,z:(p.z+n.z)*.5,dx:p.dx,dz:p.dz,y:(p.y+n.y)*.5};
     const layby=east?(p.stop||0)*3.346:0,after=east?(n.stop||0)*3.346:0;
     const a=point(p,-w),b=point(n,-t),c=point(n,t+after),d=point(p,w+layby),{m,f,l}=patch(mid.x,mid.z);
     const terrace=east||street&&abs(mid.z+3209)<14&&abs(mid.x-5395)<69;
     const junction=atJunction(mid.x,mid.z,1.31);
     const lane=u=>r===roads[1]?3.43:3.769+.744*(u.w-7);
     const car=lane(p),car2=lane(n);
     const bridge=high(p)||high(n);
     (down&&p.l>489?down:sheet)(a,b,c,d);
     if(!street)l.face(a,b,c,d,woodWay?0xbd9163:0xcdbba3);
     if(street){
       strip(l,p,n,-car,car+layby,-car2,car2+after,.003,asph,plain);
       for(let s of both){
          const e=s>0?layby:0,h=s>0?after:0;
          const opening=terrace&&r===roads[0]&&s>0&&abs(mid.x-5395)<6;
          strip(l,p,n,s*car+e,s*w+e,s*car2+h,s*t+h,.009,opening?asph:sand,plain);
          if(terrace&&!junction)strip(l,p,n,s*(car-.294)+e,s*(car-.101)+e,s*(car2-.294)+h,s*(car2-.101)+h,.097,pearl,plain)
       }
       if(!junction)strip(l,p,n,-.16,.16,-.16,.16,.081,0xe8ce7d,plain);
       strip(m,p,n,-car,car+layby,-car2,car2+after,.003,asph,asphalt);
       if(max(layby,after)>.211&&i%2===0){
          strip(m,p,n,car-.27,car-.103,car2-.27,car2-.103,.038,pearl);
          strip(l,p,n,car-.27,car-.103,car2-.27,car2-.103,.091,pearl)
       }
       if(!junction){
         for(let k of both)strip(m,p,n,k*.063,k*.145,k*.063,k*.145,.021,0xe7bb61);
         if(p.w>8.66&&i%3===0)for(let k of both)strip(m,p,n,k*2.85,k*2.933,k*2.85,k*2.933,.021,pearl)
       }
       for(let s of both){
          const turnIn=junction&&joints.some(j=>abs(mid.x-j.x)<j.w+1.31&&abs(mid.z-j.z)<4&&(p.dx*s)<0);
          const edgeA=s*car+(s>0?layby:0),edgeB=s*car2+(s>0?after:0),wa=s*w+(s>0?layby:0),wb=s*t+(s>0?after:0);
          strip(m,p,n,edgeA,wa,edgeB,wb,turnIn?.003:.039,turnIn?asph:sand,turnIn?asphalt:travertine);
          if(!turnIn){
             strip(m,p,n,edgeA-s*.182,edgeA-s*.087,edgeB-s*.182,edgeB-s*.087,.021,pearl);
             strip(m,p,n,edgeA,edgeA+s*.187,edgeB,edgeB+s*.187,.052,concrete);
             fascia(f,point(p,edgeA,.051),point(n,edgeB,.051),.069,concrete);
             strip(f,p,n,edgeA+s*.849,edgeA+s*1.032,edgeB+s*.849,edgeB+s*1.032,.053,0xd7b06e);
             const k=point(p,edgeA,.041),j=point(p,wa,.041);
             f.face(k,j,tint(j,point(n,wb,.041),.021),tint(k,point(n,edgeB,.041),.021),0x9d958a)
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
       if(east){
         const depth=Math.ceil((max(inletDepth(p),inletDepth(n))-.424)*20)/20;
         if(!boxSheets.has(depth))boxSheets.set(depth,Skins10.create(0,0,0,depth));
         const start=!carry,finish=i<pts.length-1&&!high(n)&&!high(pts[i+1]);
         inletBox(m,f,l,p,n,boxSheets.get(depth),start,finish,{'-1':gate(r,mid,-(w+t)/2),1:gate(r,mid,(w+t)/2)})
       }else m.face(low(a,-depth),low(d,-depth),low(c,-depth),low(b,-depth),coal);
       if((p.l-last>reach||!carry)&&(!east||safePier(p))){
         if(east)inletPier(m,f,l,p);else bridgePier(m,f,l,p,street,water(p),terrace);
         last=p.l
       }
       if(street&&!east)for(let s of both){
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
        const wa=s*(w-.095)+(s>0?layby:0),wb=s*(t-.095)+(s>0?after:0);
        const open=gate(r,mid,s*(w+t)/2);
        if(terrace&&!open){
           fascia(l,point(p,wa,.718),point(n,wb,.718),.59,slate);
           fascia(l,point(p,wa,.849),point(n,wb,.849),.121,0xc6c1b4);
           if(bridge)fascia(l,point(p,wa,-.412),point(n,wb,-.412),.716,0x697273)
        }
        if(!open&&(!street||bridge||u[1]-groundY(u[0],u[2])>.836||v[1]-groundY(v[0],v[2])>.836)){
           rail(m,f,point(p,wa),point(n,wb),woodWay?1:street?0:2,i%4===1)
        }
     }
     if(p.l>=next&&p.l<r.length-9.6&&!junction){
       const side=(Math.floor(p.l/24)%2?1:-1);
       if(!gate(r,p,side*w)&&!(east&&p.stop>.01)){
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

 // The main alignment runs east-west. The north arm starts on its
 // outside edge. Replace the full curb band over the throat in both LODs;
 // all markings follow the measured deck, including the approach grade.
 function upperJunction(j){
    const {m,f,l}=patch(j.x,j.z);
    const at=(u,v,h=.074)=>{
       let rise=u>8?(min(u,22)-8)*1.22/14:u< -8?(u+8)*5.08/58:0;
       if(v< -7)rise=site.lookout.grade(j.z+v)-j.y;
       return [j.x+u,j.y+rise+h,j.z+v]
    };
    function stripe(a,b,c,d,col=pearl,far=true){
       const kit=far?[m,l]:[f];
       for(let g of kit)g.face(at(...a),at(...b),at(...c),at(...d),col,plain)
    }
    function rect(x,z,w,d,col=pearl,far=true){
       stripe([x-w*.5,z-d*.5],[x-w*.5,z+d*.5],[x+w*.5,z+d*.5],[x+w*.5,z-d*.5],col,far)
    }
    for(let side of both){
       const uv=(a,r=3.231)=>[side*(6.661-r*cos(a)),-7+r*sin(a)];
       for(let i=0;i<9;i++){
          const t=PI*.5*i/9,h=PI*.5*(i+1)/9;
          const a=uv(t),b=uv(h),inside=[0,b[1]],outside=[0,a[1]];
          for(let kit of [m,l]){
             kit.face(at(...a,.056),at(...b,.056),at(...inside,.056),at(...outside,.056),asph,kit===m?asphalt:plain);
             kit.face(at(...a,.056),at(...b,.056),at(7.88*side,b[1],.056),at(7.88*side,a[1],.056),sand,plain)
          }
          const p=uv(t,3.427),q=uv(h,3.427);
          stripe(a,b,q,p);
          const A=(v,r)=>[side*(8.59-r*sin(v)),-8.726+r*cos(v)];
          if(i%2===0)stripe(A(t,6.931),A(h,6.931),A(h,6.796),A(t,6.796),0xe1daca,false)
       }
       const u=side*(j.w+4.71);
       for(let k=-4;k<=4;k++)rect(u,k*.802,2.969,.379);
       // Flanking walk bands turn along the kerb. Do not place any
       // island, post or painted stop inside the accessible crossing.
       for(let z of [-4.542,4.542])rect(u,z,2.98,.279,0xd6b260,false);
       const c=side*16.88,v=-side*1.77;
       rect(c,v,3.363,.243);
       stripe([c-side*2.521,v],[c-side*.952,v-.727],[c-side*.952,v+.727],[c-side*2.521,v]);
       for(let k=0;k<2;k++){
          const n=side*(13.18+2.796*k);
          rect(n,0,2.418,.186,0xecc364,false)
       }
    }
    for(let k=-4;k<=4;k++)rect(k*.738,-9.638,.354,2.645);
    rect(-1.77,-11.573,3.22,.316);
    // One uphill lane, with a bifurcated arrow before the halt line.
    rect(-1.726,-13.982,.21,2.269,pearl,false);
    rect(-1.726,-13.066,1.215,.196,pearl,false);
    for(let k of both){
       const x=-1.726+.51*k,v=-13.066;
       stripe([x+.674*k,v],[x,v-.426],[x,v+.426],[x+.674*k,v],pearl,false)
    }
    // The underhung crosshead carries the corners over the falling slope.
    for(let k of both){
       const x=j.x+k*3.984,z=j.z-6.017,y=j.y-1.056;
       for(let kit of [m,l]){
          kit.panel(x,y,z,1.209,1.041,4.437,slate);
          kit.panel(x,y+.476,z,1.239,.123,4.527,brass)
       }
       body(x,z,1.209,4.437,0,y-.52,y+.531,'beam')
    }
 }

 function junction(j){
    if(j===joints[0]){upperJunction(j);return}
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
       l.face(low(p,.068),low(q,.068),at(k,r-2.736,.068),at(i,r-2.736,.068),sand,plain);
       l.face(at(i,r-2.939,.093),at(k,r-2.939,.093),at(k,r-3.17,.093),at(i,r-3.17,.093),pearl);
       m.face(low(p,.041),low(q,.041),at(k,r-2.736,.041),at(i,r-2.736,.041),sand,travertine);
       f.face(at(i,r-3.042,.047),at(k,r-3.042,.047),at(k,r-3.172,.047),at(i,r-3.172,.047),pearl);
       wall(m,f,p,q,i%2===1);l.face(p,q,base(q),base(p),stone);
       const south=p[2]>z&&abs((p[0]+q[0])*.5-x)<4.179;
       if(!south&&(abs(p[2]-z)>3.764||p[0]>x))rail(m,f,p,q,0,i%4===0);
       if(!south&&i%7===2&&abs(p[2]-z)>4.3)light(m,f,...at(i,r-.551),0,true)
    }
    l.disc(x,y+.214,z,3.821,.437,0x6e8554,plain,20);
    l.disc(x,y+.219,z,4.08,.026,0xe5ba6a,plain,20);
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
 // Local drainage on the uphill side of the lower carriageway. The
 // facing lies outside the sidewalk. Its toe covers any exposed footing,
 // its coping follows the rocks, and the lower side opens onto a bank.
 const gardens=[],skirt=Skins10.create(0,0,0,.164),heads=Skins10.create(0,0,0,.171);
 const coil=roads[1].pts;
 const under=(x,z,y,r)=>masks.some(a=>a.kind==='pier'&&abs(a.x-x)<a.w+r&&abs(a.z-z)<a.d+r&&a.top>y+.074);
 const cutEdge=(p,s,from,to)=>{
    const t=p.l,fade=L(.096,1,R8.smooth(0,8,min(t-from,to-t)));
    const offset=(d,h=0)=>point(p,s*(5.9+d),h);
    const earth=d=>{const v=offset(d);return groundY(v[0],v[2])};
    const m=clamp(earth(6.18)-p.y+.464,.917,3.638)*fade;
    const lip=offset(1.662),bed=earth(1.662);
    const top=offset(2.15+.149*m,m),heel=offset(1.268,min(-.191,bed-p.y-.411));
    const spine=offset(3.043+.112*m,m-.14),out=offset(5.777,earth(5.777)-p.y-.084);
    const close=under(lip[0],lip[2],bed,1.212);
    return {t,y:p.y,m,heel,top,offset,close,spine,out}
 };
 for(let [side,from,to] of [[1,469.27,558.62],[-1,555.474,610.32]]){
    let last=null,len=0;
    for(let k=0;k<coil.length;k++){
       const p=coil[k];if(p.l<from||p.l>to)continue;
       const b=cutEdge(p,side,from,to),a=last;last=b;
       if(!a)continue;
       const {m,l,f}=patch(p.x,p.z);
       const bead=(u,v,g,h,material=plain)=>f.face(a.offset(u,h),b.offset(u,h),b.offset(v,h),a.offset(v,h),g,material);
       const A=a.offset(-.012,-.074),B=b.offset(-.012,-.074),C=b.offset(1.573,-.127),D=a.offset(1.573,-.127);
       m.face(A,B,C,D,0x918e82,frameMat);skirt(A,B,C,D);
       m.face(D,C,b.heel,a.heel,0x776e65,frameMat);
       bead(.068,.321,0xc4c2b3,-.067);bead(.417,.892,0x33403f,-.083);
       bead(.953,1.387,0xb9b5a1,-.097);
       for(let i=0;i<6;i++){
          const v=i/6,w=v+.062;
          const A=a.offset(.42,-.079),B=b.offset(.42,-.079),C=b.offset(.89,-.079),D=a.offset(.89,-.079);
          f.face(tint(A,B,v),tint(A,B,w),tint(D,C,w),tint(D,C,v),0x8a958d)
       }
       const ac=low(a.top,.067),bc=low(b.top,.067);
       m.face(a.heel,b.heel,b.top,a.top,k%4?0x82796b:0x948a78,frameMat);
       l.face(a.heel,b.heel,b.top,a.top,0x857e6f);
       m.face(a.top,b.top,b.spine,a.spine,0xafa590,travertine);
       l.face(a.top,b.top,b.spine,a.spine,0xaca38e);
       heads(a.top,b.top,b.spine,a.spine);
       m.face(a.spine,b.spine,b.out,a.out,0x6d8053,frameMat);
       heads(a.spine,b.spine,b.out,a.out);
       fascia(m,ac,bc,.136,0xb9b19d);
       const h=max(a.m,b.m),bands=clamp(Math.round(h/.53),2,6);
       const panel=(s,j,n,inc)=>{
          const t=clamp((j+.052*sin(s.t*7.1+j*.274))/n,.034,.998);
          const v=tint(s.heel,s.top,t);
          const dx=s.heel[0]-s.top[0],dz=s.heel[2]-s.top[2];
          return [v[0]+inc*dx,v[1],v[2]+inc*dz]
       };
       for(let j=0;j<bands;j++){
          const h=.021+hash(k,j)*.063;
          const color=j===0?0x716c61:[0x9a9183,0x8c8578,0x9f9282,0x898779][(k+j*3)%4];
          const q=panel(a,j,bands,h),r=panel(b,j,bands,h);
          const u=panel(a,j+.94,bands,h*.74),v=panel(b,j+.94,bands,h*.74);
          f.face(q,r,v,u,color,frameMat);
          f.face(u,v,panel(b,j+.968,bands,0),panel(a,j+.968,bands,0),0x675d4f);
          if(j===1&&k%4===0){
             const A=tint(q,u,.56),B=tint(r,v,.56);
             f.pole(A,B,.041,0x515453,plain,5)
          }
       }
       barrier(a.top,b.top,.35,min(a.heel[1],b.heel[1]),max(ac[1],bc[1]),'abutment');
       barrier(a.offset(1.573),b.offset(1.573),.316,min(a.heel[1],b.heel[1]),
         max(a.y+.36*a.m,b.y+.36*b.m),'abutment');
       if(h>.45&&!b.close&&hash(k,719)>.15){
          const q=tint(b.top,b.spine,.684);
          const v=.618+.651*hash(164,k);
          Canopy10.clump(green.add,Canopy10.frame(q[0],q[1]-.144,q[2],v*1.217,v*.879,v,2.399*k),
            k%4===1?0xa2b57b:0x95b989,k%3,135,21,false);
          gardens.push(q)
       }
       if(p.l>len&&p.l>from+3.711&&p.l<to-3.482){
          const q=tint(b.top,b.spine,.567);
          m.disc(q[0],q[1]+.222,q[2],.087,.525,edge,plain,7);
          m.disc(q[0],q[1]+.451,q[2],.085,.126,led,lit,7);
          Skyline9.lamp(q[0],q[1]+.437,q[2],.324,.431,.748);len=p.l+10.336
       }
    }
 }
 // Windward: low clumps and outcrops. The tighter inside of the loop
 // has low growth so a descending rider can see the return branch.
 for(let i=0;i<173;i++){
    const a=i*2.39996,r=sqrt(hash(i,467));
    const east=i%3===1;
    const x=(east?5399:5372)+(east?14:18)*r*cos(a),z=(east?-3464:-3444)+(east?16:33)*r*sin(a);
    const y=groundY(x,z);
    if(Province.star10.reserve(x,z,4.18)||under(x,z,y,1.643))continue;
    if(coil.some(p=>hypot(p.x-x,p.z-z)<8.071&&p.y-y<5.739))continue;
    if(gardens.some(p=>(p[0]-x)**2+(p[2]-z)**2<2.752))continue;
    const h=hash(i,23)*1.679+.794;
    const shade=[0x9bab73,0x6c985f,0xb2b776,0x7fa574][i%4];
    Canopy10.clump(green.add,Canopy10.frame(x,y-.108,z,h*.972,h*.796,h*1.072,a),shade,i%3,182,28,false);
    gardens.push([x,y,z])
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
 // The descending lane pulls into an inset bay. A marked crossing links
 // that landing to a separate uphill viewing court. Its western overlook
 // rests on two bents, away from the rising principal carriageway.
 const overlook=(()=>{
    const p=site.lookout,{x,z,y,grade}=p,{m,f,l,small}=patch(x,z);
    const deck=Skins10.create(0,0,0,.61),rim=[],pivot=[5434.4,y,z];
    function cap(a,b,c,d,col,paved=travertine){
       deck(a,b,c,d);m.face(a,b,c,d,col,paved);l.face(a,b,c,d,col);
       m.face(low(a,-.608),low(d,-.608),low(c,-.608),low(b,-.608),edge)
    }
    const at=(a,r=8.383,h=0)=>[pivot[0]-r*cos(a),y+h,z+r*sin(a)];
    for(let j=0;j<=32;j++){
       const a=PI*(j/32-.5),p=at(a);
       rim.push(p);
       if(!j)continue;
       const b=a-PI/32,q=at(b);
       cap(q,p,pivot,pivot,j%2?0xded2bd:0xd4cab9);
       m.face(at(b,7.88,.011),at(a,7.88,.011),at(a,7.55,.011),at(b,7.55,.011),pine);
       f.face(at(b,7.446,.015),at(a,7.446,.015),at(a,7.397,.015),at(b,7.397,.015),brass,brushed);
       if(j%4===0){
          f.face(at(a,7.393,.012),at(a-.007,7.393,.012),at(a-.007,5.21,.012),at(a,5.21,.012),brass,brushed)
       }
    }
    const atX=(v,s)=>[v,y,z+8.383*s],elbow=5440.1;
    cap(atX(pivot[0],-1),atX(pivot[0],1),atX(elbow,1),atX(elbow,-1),sand);
    // Crossfall is taken from the same samples used by the road physics.
    const mouth=(s,h=0)=>[5448.166,grade(z+s)+h,z+s];
    const start=t=>[elbow,y,z+t*8.383/4.71];
    for(let k=-4;k<4;k++){
       const a=4.71*k/4,b=4.71*(k+1)/4;
       cap(start(a),start(b),mouth(b),mouth(a),k%2?sand:0xd9cdba);
       f.face(low(start(a),.013),low(start(a+.018),.013),mouth(a+.018,.013),mouth(a,.013),0xb8a991)
    }
    rim.push(atX(elbow,1),mouth(4.71),mouth(-4.71),atX(elbow,-1),atX(pivot[0],-1));
    for(let j=1;j<rim.length;j++){
       const A=rim[j-1],B=rim[j];
       if(A[0]>=5448&&B[0]>=5448)continue;
       const N=Math.ceil(hypot(A[0]-B[0],A[2]-B[2])/2.27);
       for(let i=0;i<N;i++){
          const a=tint(A,B,i/N),b=tint(A,B,(i+1)/N);
          fascia(m,a,b,.805,slate);fascia(l,a,b,.815,slate);
          rail(m,f,a,b,1,true);
          fascia(l,low(a,1.03),low(b,1.03),.32,gold)
       }
    }
    const foundation=[[5431.5,-3360],[5431.5,-3350],[5438,-3361],[5438,-3349]];
    for(let [X,Z] of foundation){
       post(m,l,X,Z,y-.552,1.354,1.361,travertine);
       const ground=groundY(X,Z),r=X<x?1:-1;
       if(ground<y-4.747){
         pileShoe(m,l,X,Z,2.342,y-1.211);
         m.pole([X,y-5.261,Z],[X-r*2.91,y-.988,Z],.423,concrete,plain,7);
         m.pole([X,y-5.261,Z],[X+r*2.41,y-.988,Z],.418,concrete,plain,7)
       }
    }
    for(let k of [-1,1]){
       m.panel(5435,y-.799,z+k*5.27,13.657,.753,1.373,slate);
       l.panel(5435,y-.799,z+k*5.27,13.657,.751,1.373,slate);
       body(5435,z+k*5.27,13.657,1.373,0,y-1.176,y-.413,'beam')
    }
    for(let s of both){
       const b=mouth(s*4.71),q=mouth(s*6.164);
       rail(m,f,b,q,0,true)
    }
    const crown=Skins10.create(0,0,0,.151);
    const roof=(t,e)=>[5436+e*(3.672+1.387*cos(PI*t*.5)),y+3.776+.858*cos(PI*t*.714)+.536*e*sin(PI*t)+.182*e*e,z+t*6.932];
    for(let i=0;i<18;i++)for(let k of [-1,1]){
       const a=i/9-1,b=(i+1)/9-1,A=roof(a,0),B=roof(b,0),C=roof(b,k),D=roof(a,k);
       crown(A,B,C,D);
       m.face(A,B,C,D,i%3?0xf2ebde:0xece0c8);
       l.face(A,B,C,D,i%3?0xf2ebde:0xece0c8);
       fascia(m,C,D,.172,brass,brushed);
       f.pole(low(A,-.157),low(D,-.157),.075,wood,ipe,6);
       f.pole(low(C,-.197),low(D,-.197),.032,led,lit,6)
    }
    for(let s of both){
       const Z=z+s*5.41;
       for(let k of both){
          const X=5436+k*2.63,h=roof(.781*s,k*.67)[1];
          m.disc(X,(y+h)*.5,Z,.132,h-y,edge,plain,8);
          l.disc(X,(y+h)*.5,Z,.165,h-y,edge,plain,6);
          m.pole([X,y+2.377,Z],low(roof(.77*s,k*.16),-.113),.077,brass,brushed,7);
          body(X,Z,.27,.27,0,y,h,'post')
       }
       const x=5436;
       m.panel(x,y+.309,Z,3.398,.44,.889,wood,ipe);
       f.panel(x,y+.558,Z,3.487,.064,.927,0xc39362,ipe);
       for(let k=0;k<3;k++)f.panel(x,y+.686+.119*k,Z+.381*s,3.42,.105,.076,wood,ipe);
       body(x,Z,3.48,.956,0,y,y+.98,'bench');
       light(m,f,5432,y,z+s*6.684,0,true)
    }
    // The long darker strip is paved and driveable to the end of its
    // taper. The paired crosswalk continues across both directions.
    const paint=(x,z,dx,dz,c,h=.089)=>{
       const at=(u,v)=>[x+u,grade(z+v)+h,z+v];
       for(let g of [m,l])g.face(at(-dx,-dz),at(-dx,dz),at(dx,dz),at(dx,-dz),c)
    };
    for(let k=-4;k<=8;k++)paint(5454+k*.753,z,.173,1.32,pearl);
    for(let side of both){
       paint(5454+side*1.735,z+side*2.46,1.539,.122,pearl);
       paint(5454+side*1.726,z+side*6.934,.092,1.289,pearl);
       for(let r of both){
          const arm=(x,v)=>[5454+1.726*side+x,grade(z+v*side)+.121,z+v*side];
          const a=arm(0,5.013),b=arm(r*.61,6.28),c=arm(0,6.107);
          for(let g of [m,l])g.face(a,b,c,a,pearl)
       }
    }
    const X=5459.07;
    for(let t of [-9.617,-3.734,4.177,9.43])paint(X,z+t,1.272,.086,0xdfc080);
    for(let t of [-8.922,-4.641,5.882,8.885])paint(X+1.327,z+t,.087,.65,pearl);
    for(let side of both){
       const u=5462.773,v=z+side*6.321;
       light(m,f,u,grade(v),v,PI*.5);
       m.disc(u,grade(v)+.194,v,.126,.193,brass,brushed,12)
    }
    board(5441.171,y,z-4.77,0,2.473,'听岚观湖台','TERRACE    /    VISTA');
    board(5462.903,grade(z-3.44),z-3.44,-PI*.5,1.793,'临时下客','DROP   OFF');
    const id='jadeVista10',title='东湾盘山路 · 听岚观湖台',entry={x:5434.821,y,z};
    const camAt=[5428.834,y+1.51,z],aim=[[5262,8,-3338,'长堤灯塔'],[4856,18,-3198,'观湖花街'],[5396,38,-3470,'双层回转桥']];
    const use=()=>{
       const s={kind:'jadeWestView',title,k:0,zoom:false};
       s.buttons=[['KeyC','换方向',()=>{s.pan=s.tilt=0;s.k=(s.k+1)%aim.length}],
          ['Space',()=>s.zoom?'看全景':'望远',()=>s.zoom=!s.zoom],['KeyF','留影',()=>Trips.snapshot(title)],
          ['KeyE','离开',()=>Trips.leave(true)]];
       s.tick=(dt,j)=>{s.pan+=j.h*dt;s.tilt=clamp(s.tilt+j.v*dt,-.819,.821);Trips.status(aim[s.k][3],'拖动环顾 · 空格调焦 · F 拍照')};
       s.lens=()=>{
          const [X,Y,Z]=aim[s.k],a=X-camAt[0],b=Z-camAt[2];
          Trips.camera(...camAt,Math.atan2(a,-b)+s.pan,Math.atan2(Y-camAt[1],hypot(a,b))+s.tilt,s.zoom?28:64)
       };
       return Trips.begin(s)
    };
    const yaw=Math.atan2(aim[0][0]-entry.x,entry.z-aim[0][2]);
    Trips.point(id,title,entry.x,y,z,yaw,-.142,'在双曲檐下休息，向西看长堤上的灯塔，也可回看回转桥。',2.714);
    const act=R8.action(entry.x,y,z,2.362,'听岚观湖台 · 观景留影',use,()=>abs(P.y-y)<1.116&&!state.travel,.58);
    Trips.shortcuts[id]=use;
    return {id,title,entry,camAt,aim,use,act}
 })();

 // The original star walk has a 574 m draw limit. A passenger looking
 // down from a high wing must still see the continuous connection at the
 // split. Trace the *same* cross sections, slightly below the near layer.
 const shoreTrace=StarIsle10.routes[2].samples;
 const trailLine=model(group('星环山径 · 连续底层',root),false);
 let farSteps=0;
 for(let j=1;j<shoreTrace.length;j++){
    const p=shoreTrace[j-1],q=shoreTrace[j];
    if(p.x<4510||p.x>5443||p.z< -3844||p.z> -2967)continue;
    const at=(n,s,h=-.027)=>[n.x+s*n.r*n.nz,n.y+h,n.z-s*n.r*n.nx];
    const l=trailLine;
    l.face(at(p,-1),at(q,-1),at(q,1),at(p,1),0xbeb4a1);
    for(let k of both){
       const A=at(p,k),B=at(q,k);
       l.face(A,B,base(B,.36),base(A,.36),0x81765f);
       l.face(at(p,k,-.014),at(q,k,-.014),at(q,k*.855,-.014),at(p,k*.855,-.014),0x9f967d)
    }
    farSteps++
 }
 trailLine.end();
 // Mark the public paths across the two actual seams. The collision and
 // the grades remain those of the star walk, not a level cover plane.
 const p0=site.bay,p1=shoreTrace[p0.j],p2=shoreTrace[p0.j+1];
 const {m:nearLink,l:farLink}=patch(p0.x,p0.z);
 const tip=(n,e,v)=>[n.x+v*n.nz+e*n.nx,n.y+.028,n.z-v*n.nx+e*n.nz];
 for(let e of [-1,1]){
    let a=tip(p1,0,2.309*e),b=tip(p2,0,2.309*e);
    const row=e>0?paths[2].pts.at(-1):paths[3].pts[0];
    const left=point(row,-row.w,.015),right=point(row,row.w,.015);
    if(hypot(left[0]-a[0],left[2]-a[2])>hypot(right[0]-a[0],right[2]-a[2]))[a,b]=[b,a];
    for(let g of [nearLink,farLink]){
       g.face(a,b,right,left,0xcab790);
       const A=tip(p1,0,2.241*e),B=tip(p2,0,2.241*e);
       g.face(A,B,tip(p2,0,2.046*e),tip(p1,0,2.046*e),0xebe1bd)
    }
 }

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
 // Both axles share one foot height. For a wheel facing a rising
 // ribbon, sample its own tread and repeat the complete obstacle check.
 function tyre(x,z,y){
    if(!site.onRibbon(x,z,y))return false;
    const h=Skins10.support(x,z,y+.104,.166,y);
    return h>y&&h-y<=.104&&!solidAtFoot(x,z,h,.166,1.22)
 }
 return {...site,root,update,tyre,masks,views,flowers,lamps,signs,entrances,patches,overlook,farSteps}
})();
partial9.jadeWest=JadeWest10;
