// One right-hand, two-way alignment per active upper retail street.
// Inset bulbs allow a full forward turn without reversing on a sidewalk.
function serviceAlignments10(bank,change){
 const {PI,sin,cos,hypot,min,max,ceil,abs,atan2,sqrt,acos}=Math;
 const e=bank.e,shift=e*.627,lerp=(a,b,t)=>a+(b-a)*t;
 const config=e<0?[[3724.66,3966,1.32,5.04]]:[[3716,3922,1.367,5.38],[4606,4802,1.426,5.388]];
 const map=bank.center;
 const routes=[];
 const z=x=>map(x,true).z+shift;
 for(const [start,end,lane,radius] of config){
    function crown(side){
       const x=side<0?start:end,t=atan2(z(x+5)-z(x-5),10),b=z(x);
       const turn=acos(lane/radius),run=2*radius*sin(turn),n=2*ceil(PI*radius/.58);
       const pt=(u,v)=>({x:x+cos(t)*side*u-sin(t)*e*v,z:b+sin(t)*side*u+cos(t)*e*v});
       const points=[];
       for(let i=0;i<=n;i++){
          const a=(PI+turn)*i/n;
          points.push(pt(radius*sin(a),radius*(1-cos(a))-lane))
       }
       for(let i=1;i<=32;i++){
          const a=turn*(1-i/32);
          points.push(pt(-run+radius*sin(a),lane+radius*(1-cos(a))))
       }
       if(e*side>0)points.reverse();
       return points
    }
    const west=crown(-1),east=crown(1);
    const at=(x,d)=>{
       let w=0,b=0;
       for(let j=-6;j<=6;j++){const t=7-abs(j);b+=z(x+j*.714)*t;w+=t}
       const angle=atan2(z(x+3.28)-z(x-3.28),6.56);
       return {x:x-d*lane*sin(angle),z:b/w+d*lane*cos(angle)}
    };
    function laneWay(a,b,dir){
       const span=abs(a.x-b.x),n=ceil(span/.612),points=[];
       const v1=at(a.x,dir),v2=at(b.x,dir);
       for(let i=1;i<n;i++){
          const t=i/n,x=lerp(a.x,b.x,t),u=at(x,dir);
          const weight=j=>{const d=max(0,1-j/12);return d*d*(3-2*d)};
          const left=weight(t*span),right=weight((1-t)*span);
          points.push({x:u.x+left*(a.x-v1.x)+right*(b.x-v2.x),z:u.z+left*(a.z-v1.z)+right*(b.z-v2.z)})
       }
       return points
    }
    const forward=laneWay(west.at(-1),east[0],1),reverse=laneWay(east.at(-1),west[0],-1);
    const line=[...west,...forward,...east,...reverse];
    routes.push({start,end,e,lane,radius,west,east,line})
 }
 // Keep the expanded forecourt on the inland shoulder. Its height
 // continues the same piecewise-linear grade as the existing street.
 for(let route of routes){
    route.bulbs=[];
    for(const points of [route.west,route.east]){
       const left=max(3670,min(...points.map(p=>p.x))-3.5),right=min(4850,max(...points.map(p=>p.x))+3.5);
       const cuts=new Set([left,right,...bank.rows.filter(a=>a.x>left&&a.x<right).map(p=>p.x)]);
       const n=ceil(right-left);
       for(let j=1;j<n;j++)cuts.add(lerp(left,right,j/n));
       const apron=[];
       for(let x of [...cuts].sort((a,b)=>a-b)){
          const y=map(x,true).y,base=z(x)-shift;let w=bank.UW;
          for(let p of points){
             const k=3.43**2-(x-p.x)**2;if(k<0)continue;
             w=max(w,(p.z-base)*e+sqrt(k))
          }
          for(const b of bank.slots){
             // Project the actual frontage and flank. The infinite
             // façade plane cuts across the road at oblique corner lots.
             const du=(x-b.x)*b.c-(base-b.z)*b.s;
             const dv=(x-b.x)*b.s+(base-b.z)*b.c;
             // Zero coefficients correspond to an axis-parallel side.
             const ds=abs(b.s)<1e-9?1e-9:-e*b.s,dc=abs(b.c)<1e-9?1e-9:e*b.c;
             const du0=(-b.w*.5-.934-du)/ds,du1=(b.w*.5+.934-du)/ds;
             const dv0=(-b.d*.5-.934-dv)/dc,dv1=(b.d*.5+.934-dv)/dc;
             const lo=max(min(du0,du1),min(dv0,dv1)),hi=min(max(du0,du1),max(dv0,dv1));
             if(lo<hi&&hi>0)w=min(w,max(bank.UW+.004,lo))
          }
          apron.push({x,z:base,y,w:max(w,bank.UW+.002)});
          if(change&&w>bank.UW+.075)change(x,base+e*(w+bank.UW)*.5,.57,.5*(w-bank.UW)+.441,(u,v,old)=>min(old,y-.348))
       }
       route.bulbs.push(apron)
    }
 }
 for(const r of routes)r.heads=[serviceHead10(bank,r,-1),serviceHead10(bank,r,1)];
 bank.drives=routes;
 // Reserve the bank side of the high street for a continuous footway.
 // Blend back before each turning head, entirely outside both lanes.
 const points=new Map();
 for(const lot of bank.slots){
    const a=lot.entry,u=a.x;
    const r=routes.find(s=>u>s.start&&u<s.end);
    if(!r)continue;
    // The crossing runs on a normal to the local traffic direction.
    // A diagonal front bumper must never cover the walker's exit.
    let x=u,h=0;
    for(let j=0;j<9;j++){
       const v=u+.46*(x-u);
       h=(z(v+3.6)-z(v-3.6))/7.2;
       x=u+h*(a.z-(map(x,true).z-e*3.236))
    }
    const p=map(x,true);p.z-=3.236*e;
    points.set(lot.axis,p);
    const c=map((u+x)*.5,true),d=hypot(1,h);
    lot.crossing={x:u,z:a.z,y:c.y,tx:1/d,tz:h/d,side:abs(a.z-p.z)*d}
 }
 bank.footway=p=>{
    if(points.has(p))return points.get(p);
    for(const r of routes){
       const t=min(1,(p.x-r.start+18)/10,(r.end+18-p.x)/10);
       if(t>0)return {x:p.x,y:p.y,z:p.z-3.236*e*t*t*(3-2*t)}
    }
    return p
 };
 return routes
}

// Cut the wearing course around the swept return instead of running the
// rectangular carriageway and its brass line into a pedestrian plaza.
function serviceHead10(bank,road,side){
   const {min,max,abs,sqrt,ceil,sin,cos,atan2}=Math;
   const {radius:R,lane,e}=road,x0=side<0?road.start:road.end;
   const level=x=>bank.center(x,true);
   const a=atan2(level(x0+5).z-level(x0-5).z,10),c=cos(a),s=sin(a);
   const X=x0-s*e*(R-lane),Z=level(x0).z+e*(.627+c*(R-lane));
   const apron=road.bulbs[side<0?0:1],shoulder=1.829,outer=R+shoulder;
   const path=road.line.filter(p=>abs(p.x-x0)<23);
   const spine=bank.rows.filter(p=>abs(p.x-x0)<18.45);
   const start=spine[0].x,end=spine.at(-1).x;
   const knots=new Set([...spine,...apron].map(p=>p.x));
   // Include the extreme and its close neighbours for a round nose in plan.
   for(const k of [0,.017,.064,.136,.241,.385])
      knots.add(X+side*(outer-k));
   const n=ceil((end-start)/.548);
   for(let j=1;j<n;j++)knots.add(start+(end-start)*j/n);
   const points=[];
   for(const x of [...knots].sort((a,b)=>a-b)){
      const p=level(x),z=p.z,y=p.y,mid=e*(Z-z),u=side*(x-x0);
      const w=sqrt(max(0,outer*outer-(x-X)**2));
      let lo=mid-w,hi=mid+w,edge=bank.UW;
      if(u<0&&!w){lo=1e3;hi=-1e3}
      // The returning branch has a second, opposite arc. Sweep both
      // lanes up to the tangent to avoid a pinch at the merge.
      if(u<4)for(const q of path){
         const k=shoulder**2-(q.x-x)**2;
         if(k<=0)continue;
         const v=(q.z-z)*e,h=sqrt(k);
         lo=min(lo,v-h);hi=max(hi,v+h)
      }
      if(x===apron[0].x)edge=apron[0].w;
      if(x>apron[0].x&&x<=apron.at(-1).x){
         const j=apron.findIndex(v=>v.x>=x),p=apron[j-1],q=apron[j];
         edge=p.w+(q.w-p.w)*(x-p.x)/(q.x-p.x)
      }
      const t=max(0,min(1,(u+14.88)/6.871)),f=t*t*(3-2*t);
      lo=max(-2.497-.164*f,min(edge-.036,-2.497*(1-f)+f*lo));
      hi=min(edge-.036,max(lo,3.751*(1-f)+f*hi));
      points.push({x,z,y,lo,hi,edge})
   }
   return {x0,side,c,s,X,Z,R,start,end,points}
}
// Keep the original physical slab, tyre surface and joining seams. Split
// just the visible material at the two edges of the curved carriageway.
function serviceSlit10(bank,head,m,deck,A,B,C,D,apron){
   deck({face(){}},A,B,C,D,0,R8.plain,apron);
   const points=head.points,e=bank.e;
   const draw=(p,q,v,w,a,b,color,material)=>{
      if(w-v+b-a<.00002)return;
      const L=[p.x,p.y,p.z+e*v],R=[q.x,q.y,q.z+e*a];
      const U=[q.x,q.y,q.z+e*b],V=[p.x,p.y,p.z+e*w];
      if(b-a<.00001)m.face(L,U,V,L,color,material);
      else m.face(L,R,U,V,color,material)
   };
   const limit=(a,x,b)=>max(a,min(b,x));
   for(let j=1;j<points.length;j++){
      const p=points[j-1],q=points[j];
      if(p.x<A[0]-.000001||q.x>B[0]+.000001||q.x-p.x<.000001)continue;
      const start=apron?bank.UW:-bank.UW,end=apron?p.edge:bank.UW,tail=apron?q.edge:bank.UW;
      const x=limit(start,p.lo,end),z=limit(start,p.hi,end),u=limit(start,q.lo,tail),v=limit(start,q.hi,tail);
      draw(p,q,start,x,start,u,0xd3c6ab,R8.travertine);
      draw(p,q,x,z,u,v,0x746f69,R8.asphalt);
      draw(p,q,z,end,v,tail,0xd3c6ab,R8.travertine)
   }
}
function serviceWaymarks10(bank,h,m,f){
   const {side,c,s,X,Z,R,points}=h,e=bank.e,dir=-e*side;
   const on=(x,z,r)=>[x,bank.center(x,true).y+r,z];
   const at=(a,r,y)=>{
      const u=side*r*sin(a),v=-e*r*cos(a);
      return on(X+c*u-s*v,Z+s*u+c*v,y)
   };
   const ring=(g,a,b,r,t,y,col,mat=R8.plain)=>
      g.face(at(a,r,y),at(b,r,y),at(b,t,y),at(a,t,y),col,mat);
   const pearl=0xefead2,amber=0xd5aa5e;
   // The flush stone island can be crossed on foot. Short radial joints
   // and a contrasting inlaid compass make the centre read from above.
   const w=R-2.34;
   for(let i=0;i<40;i++){
      const a=i*PI/20,b=(i+1)*PI/20;
      ring(m,a,b,w+.164,w+.244,.016,amber);
      ring(m,a,b,w-.234,w,.038,[0xe2d7bf,0xc5bca5,0xd8cdb5][i%3],R8.travertine);
      ring(m,a,b,w-.317,w-.234,.034,0x9b7750,R8.brushed);
      const shade=e<0?(i%5<3?0x465f63:0x516d70):(i%5<3?0x2c6168:0x386f70);
      m.face(at(a,w-.317,.025),at(b,w-.317,.025),at(a,0,.025),at(a,w-.317,.025),shade,R8.travertine);
      if(i%2===0)ring(f,a,a+.011,w-.231,w,.043,0x806c58);
      if(i%5===0)ring(f,a,a+.045,w-.756,w-.391,.039,0xd7c2a2)
   }
   for(let k=0;k<8;k++){
      const a=k*PI/4,r=k%2?w*.478:w*.703;
      const tip=at(a,r,.046),mid=at(a,.037,.046);
      for(let d of [-1,1]){
         const b=at(a+d*.388,w*.206,.046);
         m.face(tip,b,mid,tip,d<0?0xcea05e:0xe9dcbb,R8.plain)
      }
   }
   // Track the real running direction, including both handed approaches.
   const arrow=(t,len)=>{
      for(let j=0;j<6;j++){
         const a=t+(j/6-.76)*len*dir/R,b=t+((j+1)/6-.76)*len*dir/R;
         ring(m,a,b,R-.102,R+.102,.019,pearl)
      }
      const a=t+len*.24*dir/R,tip=at(a+.89*dir/R,R,.019);
      for(let d of [-1,1])
        m.face(tip,at(a-.228*dir/R,R+.53*d,.019),at(a,R+.102*d,.019),at(a,R,.019),pearl,R8.plain)
   };
   for(let a of [.51,2.011,3.526])arrow(a,1.638);
   // Shorten the centre dashes before the lanes begin to separate.
   for(const [distance,length,width] of [[14.88,1.93,.109],[11.52,1.41,.098],[8.97,1.033,.085],[7.12,.638,.069]]){
      const x=h.x0-side*distance,n=3;
      const mark=(j,v)=>{
         const X=x+side*length*j/n,p=bank.center(X,true);
         return [X,p.y+.017,p.z+e*(.627+v*width*.5)]
      };
      for(let j=0;j<n;j++)m.face(mark(j,1),mark(j+1,1),mark(j+1,-1),mark(j,-1),0xf1dfa9,R8.plain)
   }
   // Segmented edge stones, tapered to a single painted margin where
   // the route becomes straight. Every vertex follows the actual grade.
   for(const mark of ['lo','hi']){
      const sign=mark==='lo'?1:-1;
      let index=0;
      for(let j=1;j<points.length;j++){
         const p=points[j-1],q=points[j];
         if(q.hi-q.lo+p.hi-p.lo<.004)continue;
         const z=p.z+e*p[mark],v=q.z+e*q[mark],dx=q.x-p.x,dz=v-z,d=hypot(dx,dz);
         if(d<.002)continue;
         const U=-dz/d*e*sign,W=dx/d*e*sign;
         const width=t=>.079+.138*clamp((side*(t.x-h.x0)+14.8)/6.6,0,1);
         const a=width(p),b=width(q);
         const l=on(p.x,z,.024),r=on(q.x,v,.024);
         m.face(l,r,on(q.x+b*U,v+b*W,.024),on(p.x+a*U,z+a*W,.024),
            (index++%5===2&&a>.152)?0xc3b494:0xe9dfc4,R8.travertine)
      }
   }
}

// Paint is split at the same transverse seams as the surveyed deck.
function servicePaving10(bank,j,m,f,deck,top,stripe){
   const {UW,rows}=bank;
   const a=rows[j],b=rows[j+1],x=.5*(a.x+b.x);
   for(const r of bank.drives||[])for(const head of r.heads)if(x>=head.start&&x<=head.end){
      serviceSlit10(bank,head,m,deck,top(a,-UW),top(b,-UW),top(b,UW),top(a,UW));
      return true
   }
   const road=bank.drives?.find(t=>x>t.start&&x<t.end);
   if(!road)return false;
   const hw=3.124,mid=.627;
   deck(m,top(a,mid-hw),top(b,mid-hw),top(b,mid+hw),top(a,mid+hw),0x746f69,R8.asphalt);
   for(let sign of [-1,1]){
      const v=mid+sign*hw;
      const wide=sign>0&&(x<road.start+14||x>road.end-14);
      deck(m,top(a,v),top(b,v),top(b,sign*UW),top(a,sign*UW),wide?0x756f66:0xd3c6ab,wide?R8.asphalt:R8.travertine);
      if(!wide)stripe(m,top(a,v),top(b,v),0xefdfba,.081,R8.plain)
   }
   let crossing=false;
   for(const lot of bank.slots){
      const p=lot.crossing;
      if(!p||abs(p.x-x)>10.22)continue;
      const q=(a.x-p.x)*p.tx+(a.uz-p.z)*p.tz;
      const d=(b.x-a.x)*p.tx+(b.uz-a.uz)*p.tz;
      const edge=(v,k)=>{
         const t=max(0,min(1,(k-q-bank.e*v*p.tz)/d));
         const h=a.uy+(b.uy-a.uy)*t;
         return [a.x+(b.x-a.x)*t,h+.026,a.uz+(b.uz-a.uz)*t+bank.e*v]
      };
      for(let k=0;k<9;k++){
         const v=-2.294+k*.661,o=q+bank.e*v*p.tz;
         if(o>1.46||o+d< -1.46)continue;
         crossing=true;
         f.face(edge(v,-1.23),edge(v,1.23),edge(v+.32,1.23),edge(v+.32,-1.23),0xf7eddb,R8.plain)
      }
   }
   if(!crossing&&x>road.start+8&&x<road.end-8&&j%3===1)
      stripe(m,top(a,mid),top(b,mid),0xefdfa3,.107,R8.plain);
   return true
}

// Paved turning pockets by each slow street. Only a widening behind the
// existing walk; the quay, public stairs and cycleway stay unchanged.
function serviceForecourt10(banks,deck,rail,batches,reserve){
   for(const bank of banks)for(const road of bank.drives||[]){
      const e=bank.e;
      for(const [idx,rows] of road.bulbs.entries()){
         const head=road.heads[idx];
         const mid=rows[rows.length>>1],{m,f}=batches(mid.x,mid.y,mid.z,'商街 · 回转庭',1124);
         serviceWaymarks10(bank,head,m,f);
         const contact=Skins10.create(0,0,0,.304);
         for(let j=1;j<rows.length;j++){
            const p=rows[j-1],q=rows[j];
            const A=[p.x,p.y,p.z+e*bank.UW],B=[q.x,q.y,q.z+e*bank.UW];
            const C=[q.x,q.y,q.z+e*q.w],D=[p.x,p.y,p.z+e*p.w];
            serviceSlit10(bank,head,m,deck,A,B,C,D,contact);
            const low=min(p.y,q.y,groundY(C[0],C[2]),groundY(D[0],D[2]))-.88;
            m.face(C,D,[D[0],low,D[2]],[C[0],low,C[2]],0x6e675f,R8.frameMat);
            const a=[C[0],C[1]+.012,C[2]],b=[D[0],D[1]+.012,D[2]];
            m.face(a,b,[b[0],b[1],b[2]-e*.142],[a[0],a[1],a[2]-e*.142],0xe6d3a2,R8.plain);
            if(min(p.w,q.w)>5.414&&hypot(C[0]-D[0],C[2]-D[2])>.125)rail(m,f,D,C,j);
            reserve(p.x,p.z+e*p.w,4.58)
         }
      }
   }
}


// Service streets participate in the same collision, draw and distance
// budgets as town traffic. No independent clock or per-car scene nodes.
const BankTraffic10=(()=>{
 'use strict';
 const {abs,max,min,hypot,sqrt,sin,cos,PI,ceil,floor,atan2}=Math;
 const sectors=[],loops=[],cars=[],mod=(d,L)=>d-floor(d/L)*L;
 // Follow the surveyed cloud road to its T junction. Use a concentric
 // quarter-turn between its two through lanes, never the lake boardwalk.
 function ridge(points,dir){
    const side=1.796*dir,r=8-side;
    const begin=points.findIndex(p=>abs(p.z+2980)<.04&&p.x<5133.58),start=51+26*2/190;
    const line=[{x:5134,z:-2980-side,y:start}];
    for(let i=begin;i<points.length;i++){
       const p=points[i];
       if(abs(p.x-5142)<.003&&p.z>-2988.43)break;
       line.push({x:p.x-side*p.dz,y:p.y,z:p.z+side*p.dx})
    }
    for(let i=0;i<24;i++){
       const a=PI*.5*i/24;
       line.push({x:5134+r*cos(a),z:-2988+r*sin(a),y:start})
    }
    return dir<0?line.reverse():line
 }
 // Use a straight tangent through each marked crossing. Small natural
 // bends remain on either side, but the rear corner may not swing into
 // someone waiting alongside the front doors while a car clears the zebra.
 function straighten(bank,points,step){
    const count=points.length-1;
    for(const lot of bank.slots){
       const p=lot.crossing;if(!p)continue;
       const {tx,tz}=p,d=q=>(q.x-p.x)*tx+(q.z-p.z)*tz;
       for(let j=1;j<count;j++){
          const u=points[j-1],v=points[j];
          if(abs(v.x-p.x)>12||abs(v.z-p.z)>12)continue;
          const a=d(u),b=d(v);
          if((a<0)===(b<0)||abs(b-a)<.01)continue;
          const f=a/(a-b),x=u.x+(v.x-u.x)*f,z=u.z+(v.z-u.z)*f;
          // Set the tangent on the chord of this bend, allowing a little
          // extra clearance at the river-facing kerb for the outer mirror.
          const n=min(j,count-j,Math.round(5.1/step)),L=points[j-n],R=points[j+n-1];
          const bend=.351*bank.e*((L.x+R.x-2*x)*tz-(L.z+R.z-2*z)*tx);
          const bias=bank.e*(b-a)<0?-.079:.033;
          const correction=bank.e*(max(-.212,min(.212,bend))+bias);
          const cells=ceil(8.5/step);
          for(let i=max(1,j-cells);i<=min(count-1,j+cells);i++){
             const q=points[i],t=min(1,max(0,(abs(d(q))-3.35)/4.49));
             const shift=((q.x-x)*tz-(q.z-z)*tx-correction)*(1-t*t*(3-2*t));
             q.x-=shift*tz;q.z+=shift*tx
          }
       }
    }
 }

 function survey(key,line,bank){
    const path=new T.CatmullRomCurve3(line.map(p=>new V(p.x,p.y||0,p.z)),true,'centripetal');
    path.arcLengthDivisions=3*line.length;
    const length=path.getLength(),n=ceil(length/.382),step=length/n;
    const samples=path.getSpacedPoints(n);
    if(bank)straighten(bank,samples,step);
    const data=new Float32Array(n*9),x0=samples[0].x,z0=samples[0].z;
    const span=bank?1.393:1.424,side=bank?.813:.849;
    let lo=1e4,hi=-lo,left=lo,right=hi,back=lo,front=hi;
    for(let j=0;j<n;j++){
       const k=j*9,a=samples[(j+n-1)%n],b=samples[j],c=samples[j+1];
       const L=hypot(c.x-a.x,c.z-a.z),tx=(c.x-a.x)/L,tz=(c.z-a.z)/L;
       const u=tx*span,v=tz*span,w=tz*side,t=-tx*side;
       function h(x,z){
          if(bank)return bank.center(x,true).y;
          return Skins10.support(x,z,b.y+.71,0,b.y-.71)
       }
       const fr=h(b.x+u+w,b.z+v+t),fl=h(b.x+u-w,b.z+v-t);
       const rr=h(b.x-u+w,b.z-v+t),rl=h(b.x-u-w,b.z-v-t);
       const y=(fr+fl+rr+rl)*.25;
       data[k]=b.x-x0;data[k+1]=b.z-z0;data[k+2]=tx;data[k+3]=tz;data[k+4]=y;
       data[k+5]=atan2(rr+rl-fr-fl,4*span);
       data[k+6]=atan2((fr+rr-fl-rl)*cos(data[k+5]),4*side);
       left=min(left,b.x);right=max(right,b.x);back=min(back,b.z);front=max(front,b.z);
       hi=max(hi,y);lo=min(lo,y)
    }
    for(let j=0;j<n;j++){
       const k=j*9,p=(j+n-1)%n*9,q=(j+1)%n*9;
       const bend=(data[p+2]*data[q+3]-data[p+3]*data[q+2])/(2*step);
       data[k+7]=bend;
       data[k+8]=min(bank?7.44:11.36,sqrt(2.52/max(.0001,abs(bend))))
    }
    // Braking and acceleration envelopes extend over the seam.
    for(let j=2*n-1;j>=0;j--){
       const k=(j%n)*9+8;
       data[k]=min(data[k],sqrt(data[(k+9)%data.length]**2+5.85*step))
    }
    for(let j=0;j<2*n;j++){
       const k=(j%n)*9+8;
       data[k]=min(data[k],sqrt(data[(k-9+data.length)%data.length]**2+3.41*step))
    }
    const l={key,bank10:true,bank,length,data,step,x0,z0,left,right,back,front,lo,hi,cars:[],gates:[]};
    if(bank)l.crossings=bank.slots.map(b=>b.crossing).filter(p=>p&&p.x>left+5&&p.x<right-5);
    loops.push(l);return l
 }
 function at(l,d,p){
    const f=mod(d,l.length)/l.step,j=floor(f),u=f-j,v=1-u,A=l.data;
    const a=j*9%A.length,b=(a+9)%A.length;
    p.x=l.x0+v*A[a]+u*A[b];p.z=l.z0+v*A[a+1]+u*A[b+1];
    const tx=v*A[a+2]+u*A[b+2],tz=v*A[a+3]+u*A[b+3],inv=1/sqrt(tx*tx+tz*tz);
    p.basisX=tx;p.basisZ=tz;
    p.tx=tx*inv;p.tz=tz*inv;p.y=v*A[a+4]+u*A[b+4];
    p.pitch=v*A[a+5]+u*A[b+5];p.roll=v*A[a+6]+u*A[b+6];
    p.k=v*A[a+7]+u*A[b+7];p.limit=v*A[a+8]+u*A[b+8];
    return p
 }
 function attach(types,palette){
    if(sectors.length)return sectors;
    function on(key,tracks,count){
       const center=(a,b)=>(min(...tracks.map(r=>r[a]))+max(...tracks.map(r=>r[b])))*.5;
       const x=center('left','right'),z=center('back','front'),G=center('lo','hi');
       const w=(max(...tracks.map(r=>r.right))-x+6)/.826,d=(max(...tracks.map(r=>r.front))-z+6)/.826;
       const q={x,z,G,w,d,key},visibleCars=[];
       const zone={q,loops:tracks,bank10:true,visibleCars,clock:0};
       for(const loop of tracks){
          const bank=!!loop.bank;
          for(let j=0;j<count;j++){
             const index=cars.length,id=34000+index;
             const spec=types[(bank?[1,2,1,1,1]:[0,1,3,2,1])[index%5]];
             const paint=new T.Color(spec.taxi?0xdba44a:palette[(index*7+4)%palette.length]);
             const d=loop.length*(j+.46+.235*sin(id*1.93))/count;
             const c=at(loop,d,{id,loop,spec,d,paint,spin:0,brake:false,indicator:0,stopped:0});
             c.cruise=bank?6.91:10.84;c.vel=min(c.cruise,c.limit);
             cars.push(c);visibleCars.push(c);loop.cars.push(c)
          }
          loop.cars.forEach((c,i,a)=>c.lead=a[(i+1)%a.length])
       }
       sectors.push(zone)
    }
    for(const b of partial9.pearlBanks?.banks||[])for(const s of b.drives||[]){
       const id='quay'+s.start;
       on(id,[survey(id,s.line,b)],s.end-s.start>230?8:6);
       s.line=s.west=s.east=null
    }
    const road=partial9.jadeWest?.roads?.[0]?.pts;
    if(road)on('jadeCloud',[1,-1].map(sign=>survey('cloud'+sign,ridge(road,sign),null)),10);
    return sectors
 }
 // A person waiting beside a rear door must not pin the car in a
 // crosswalk. Only complete the pass if the whole outgoing side clears
 // the physical capsule, including on the curved part of a turning head.
 function beside(c,a,s,side,p,touches){
    if(s>c.spec.hl+.605)return false;
    if(side>c.spec.hw+a.r+1.1){
       // Once the nose is over a stripe, check the entire pass from the
       // kerb. A late prediction must not stop a car across the walkway.
       // The stop line in zebra() and the final body sweep stay in force.
       if(!c.loop.crossings||side>c.spec.hw+a.r+4.51)return false;
       let striped=false;
       for(const p of c.loop.crossings){
          const x=a.x-p.x,z=a.z-p.z;
          if(abs(x*p.tx+z*p.tz)<=1.91&&abs(x*p.tz-z*p.tx)<=p.side+1.23){striped=true;break}
       }
       if(!striped)return false
    }
    const r=a.r===.405?bodyRadius:a.r;
    if(touches(c,c,a.x,a.z,r)||s>=0&&side<=c.spec.hw+r)return false;
    for(let d=.061;d<c.spec.hl+s+.852;d+=.126)
       if(touches(c,at(c.loop,c.d+d,p),a.x,a.z,r))return false;
    return true
 }
 // A crossing follows the surveyed normal in front of a store.
 // Hold before its full painted width, including the outside front corner.
 // Cars that have already entered may clear it under the usual swept guard.
 function zebra(c,list){
    const bank=c.loop.crossings;
    if(!bank||abs(c.tx)<.68)return 1e5;
    let free=1e5;
    for(const p of bank){
       if(abs(p.x-c.x)>26)continue;
       const dot=c.tx*p.tx+c.tz*p.tz;
       const bumper=abs(dot)*c.spec.hl+abs(c.tx*p.tz-c.tz*p.tx)*c.spec.hw;
       const d=Math.sign(dot)*((p.x-c.x)*p.tx+(p.z-c.z)*p.tz)-bumper;
       if(d<.52||d>17)continue;
       for(const a of list){
          const x=a.x-p.x,z=a.z-p.z;
          const reach=(x*p.tz-z*p.tx)*c.loop.bank.e;
          if(abs(x*p.tx+z*p.tz)>1.88||abs(a.y-p.y)>1.76||reach<1.4||reach>p.side+1.226)continue;
          free=min(free,max(0,d-1.821));break
       }
    }
    return free
 }
 // Last physical guard for the small rear-corner sweep between predictions.
 // On one lookup interval the centre and raw tangent vary linearly. Their
 // projection is a quadratic, with deviation from its chord bounded by
 // |deltaPosition . deltaTangent| / 4. The maximum endpoint length bounds
 // the raw tangent throughout each subsegment, even after float storage. Subdivide ambiguous intervals near the capsule.
 const samples=Array.from({length:11},()=>({}));
 function sweptClear(c,a,d,r){
    const l=c.loop,u=c.spec.hl,v=c.spec.hw;
    function outside(p,q,from,to,level){
       const dx=q.x-p.x,dz=q.z-p.z,du=q.basisX-p.basisX,dv=q.basisZ-p.basisZ;
       const ax=a.x-p.x,az=a.z-p.z,bx=a.x-q.x,bz=a.z-q.z;
       const x0=ax*p.basisX+az*p.basisZ,x1=bx*q.basisX+bz*q.basisZ;
       const z0=ax*p.basisZ-az*p.basisX,z1=bx*q.basisZ-bz*q.basisX;
       const norm=sqrt(max(p.basisX*p.basisX+p.basisZ*p.basisZ,q.basisX*q.basisX+q.basisZ*q.basisZ));
       const x=max(0,(max(min(x0,x1),min(-x0,-x1))-.25*abs(dx*du+dz*dv))/norm-u);
       const z=max(0,(max(min(z0,z1),min(-z0,-z1))-.25*abs(dx*dv-dz*du))/norm-v);
       if(x*x+z*z>r*r)return true;
       if(level===samples.length)return false;
       const mid=.5*(from+to),m=at(l,mid,samples[level]);
       return outside(p,m,from,mid,level+1)&&outside(m,q,mid,to,level+1)
    }
    let p=c,from=c.d,i=0;
    const end=from+d;
    while(from<end-1e-8){
       const knot=(floor((from+1e-8)/l.step)+1)*l.step;
       const to=min(end,knot),q=at(l,to,samples[i]);
       if(!outside(p,q,from,to,2))return false;
       from=to;p=q;i=1-i
    }
    return true
 }
 function safeStep(c,list){
    if(!c.move)return true;
    for(const a of list){
       if(abs(c.x-a.x)>4.56||abs(c.z-a.z)>4.56||a.y>c.y+c.spec.height+.176||a.y<c.y-2.09)continue;
       if(!sweptClear(c,a,c.move,a.r===.405?bodyRadius:a.r))return false
    }
    return true
 }
 function move(zone,actors,dt,clearAhead){
    zone.clock+=dt;
    for(const c of zone.visibleCars){
       const l=c.loop,a=c.lead;
       let free=max(0,mod(a.d-c.d,l.length)-a.spec.hl-c.spec.hl-2.64);
       const follow=sqrt(max(0,6.46*free+a.vel*a.vel+4))-2;
       let goal=min(c.limit,c.cruise,follow);
       if(actors.length){
          const gap=min(zebra(c,actors),clearAhead(c,actors));
          free=min(free,gap);goal=min(goal,sqrt(7*gap+1)-1)
       }
       c.speed=max(0,c.vel+max(-4.85*dt,min(1.98*dt,goal-c.vel)));
       c.move=min(free,(c.speed+c.vel)*.5*dt);
       if(actors.length&&!safeStep(c,actors))c.move=0;
       if(c.move<.5*c.speed*dt)c.speed=0;
       c.brake=c.speed<c.vel-.76*dt||c.speed<.09
    }
    for(const c of zone.visibleCars){
       c.d=mod(c.d+c.move,c.loop.length);c.vel=c.speed;
       c.spin=mod(c.spin+c.move/c.spec.wheel,2*PI);c.stopped=c.vel<.08?c.stopped+dt:0;
       at(c.loop,c.d,c);
       c.indicator=abs(c.k)>.102?Math.sign(c.k):0
    }
 }
 return {attach,sectors,loops,cars,move,at,beside}
})();
