// Twin Berry terminal curbs, public parking and ramp service areas.
// The deck of the Airport Express and the aircraft's swept paths are clear.
const Forecourt10=(()=>{
 'use strict';
 const {group,model,visibility,plain,brushed,oak,travertine:stone,shadedGlass:glass,hash,lerp:L}=R8;
 const saved=frame.clone(),root=group('双莓国际机场 · 站前与机务');setFrame();
 const H=1.704,X=2700,link={x:2840,y:H,z:176,width:48},both=[-1,1];
 const ice=0xeaf1ef,pearl=0xc7d7db,sky=0x7aa8c2,ocean=0x316f94,navy=0x133c5a,ink=0x172e3b,
      grey=0x788e99,rubber=0x243139,tint=0x315468,sand=0xc4ae89,amber=0xffc65d,red=0xd85238;
 const tar=R8.asphalt;
 const light=R8.phong('站前雨廊 · 灯槽',0xffffff,35,0xa8cbdb,{vertexColors:true,emissive:0xc6ecff});
 const groups=new Map(),roads=[],vehicles=[],stations=[],islands=[],apron=[],shade=[];
 const flora=landscapeGroup('航站区绿岛');
 const t0=architecture.solids.length;
 function cell(x,z,l=0){
   const span=l?116:282,a=Math.floor((x-2400)/span),b=Math.floor((z+225)/span),id=a*512+b*8+l;
   if(!groups.has(id)){
      const g=group(l===0?'空港 · 边线与剪影':l===1?'空港 · 保温板':'空港 · 近景设施',root);
      visibility(g,2400+(a+.5)*span,H+4,-225+(b+.5)*span,[1670,378,155][l]);
      groups.set(id,model(g,l===1))
   }
   return groups.get(id)
 }
 function rect(x,z,w,d,h,c,mat=plain,l=0){
   const m=cell(x,z,l);
   m.face([x-w/2,h,z-d/2],[x-w/2,h,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2],c,mat)
 }
 function strip(m,a,b,w,h,c,mat=plain){
   const dx=b[0]-a[0],dz=b[1]-a[1],f=w*.5/hypot(dx,dz);
   if(!Number.isFinite(f))return;
   const u=dz*f,v=-dx*f;
   m.face([a[0]+u,h,a[1]+v],[b[0]+u,h,b[1]+v],[b[0]-u,h,b[1]-v],[a[0]-u,h,a[1]-v],c,mat)
 }
 function block(x,z,w,d,y,h,c,mat=brushed,k='wall',l=1){
   cell(x,z,l).panel(x,y+h/2,z,w,h,d,c,mat);bodyAt(x,z,w,d,y,y+h,k)
 }
 function glow(x,y,z,a=.656){Skyline9.lamp(x,y,z,a,.531,.836)}
 function shadow(x,z,w,d,y=H+.067,rot=0){
    shade.push(new T.Matrix4().makeRotationY(rot).scale(new V(w,1,d)).setPosition(x,y,z))
 }
 function plate(x,y,z,title,en,w,a=0){
    R8.plaque(cell(x,z,1).parent,x,y,z,title,en,w,a,{bg:'#183e5e',ink:'#fefff7',rim:'#98d4ed'})
 }
 // P2 has 2.28 m between the carriageway and the edge of the stalls.
 // Carry the walking and riding strips past all three entry throats.
 function parkingWalk(){
    const start=2861,end=3172,h=H+.029;
    for(const k of both){
       const z=102.18+k*6.27;
       const p=(x,l,t)=>[x,h+t,z+k*l];
       const gates=k<0?[2939.319,3026,3112.681]:[];
       let left=start;
       for(const x of [...gates,end+6.1155]){
          const right=x-6.1155,m=cell((left+right)*.5,z);
          const band=(a,b,g,c,mat=plain)=>m.face(p(left,a,g),p(right,a,g),p(right,b,g),p(left,b,g),c,mat);
          band(0,.164,.026,0xf6ebcc);
          band(.164,1.082,.026,0x3e827d);
          band(1.082,2.276,.026,0xd9cdb7,stone);
          for(let u of [0,2.276])m.face(p(left,u,.026),p(right,u,.026),p(right,u,u?-.146:0),p(left,u,u?-.146:0),pearl,stone);
          if(x>end)break;
          for(let j=0;j<11;j++){
             const u=x+8.32*((j+.5)/11-.5);
             rect(u,z-1.686,.376,1.053,h+.013,ice,plain);
             rect(u,z-.645,.614,.811,h+.013,0x3e827d,plain)
          }
          left=x+6.1155
       }
    }
 }
 const mouths=new Map(),terminalGate=[];
 // The western parking feeder meets the outside of the terminal bend.
 // Stitch to the actual polygonal edge, not to an ideal circular radius.
 function westernGate(m,pos,w){
    const y=H+.027,left=[],right=[],J=terminalGate,skin=Skins10.create(0,0,0,.078);
    for(const k of both){
       const branch=k<0?left:right;
       const end=k<0?1:J.length-2,near=J[end],next=J[end+k];
       function point(i,v,h=0){
          const a=near(v),b=next(v),c=pos(1,k*(w+v)),d=pos(2,k*(w+v));
          const t=i/16,u=1-t;
          const f=j=>u**3*a[j]+3*u*u*t*(a[j]+(k>0?.486:.96)*(a[j]-b[j]))+
             3*u*t*t*(c[j]+.196*(c[j]-d[j]))+t**3*c[j];
          return [f(0),L(a[1],c[1],t)+h,f(2)]
       }
       for(let i=0;i<=16;i++){
          branch.push(point(i,0));
          if(!i)continue;
          const strip=(a,b,h,c,mat)=>m.face(point(i-1,a,h),point(i,a,h),point(i,b,h),point(i-1,b,h),c,mat);
          strip(-.267,-.151,.011,ice,plain);strip(.018,.964,-.008,pearl,stone)
       }
    }
    const edge=[...left.reverse(),...J.slice(2,-2).map(f=>f(0)),...right];
    const outline=edge.map(([x,,z])=>new T.Vector2(x,z));
    for(const [a,b,c]of T.ShapeUtils.triangulateShape(outline,[])){
       m.face(edge[a],edge[c],edge[b],edge[b],0x63747c,tar);
       skin(edge[a],edge[c],edge[b])
    }
    const p=pos(1,.245),q=pos(1,w-.344);
    // The curb loop is one-way. From P1 enter towards the shuttle
    // stands, continuing traffic travels from the taxi rank round the bend.
    const D=(u,v)=>[2575.71+u*.768-v*.64,62.925+u*.64+v*.768];
    strip(m,D(-1.16,0),D(.74,0),.154,H+.049,ice);
    for(const k of both)strip(m,D(1.04,0),D(.141,.446*k),.155,H+.049,ice);
    strip(m,[p[0],p[2]],[q[0],q[2]],.192,y+.015,ice)
 }

 function taxiway(pts,width,divided=false,surface=H+.035,entries=null){
    const r=width*.5;
    const angles=pts.map((p,i)=>{
      const a=pts[max(0,i-1)],b=pts[min(i+1,pts.length-1)];
      return Math.atan2(b[0]-a[0],b[1]-a[1])
    });
    const pos=(i,d,y=surface)=>[pts[i][0]+d*cos(angles[i]),y,pts[i][1]-d*sin(angles[i])];
    if(entries)for(const centre of entries){
       // Sample the actual northern boundary. P1's eastern mouth spans
       // a change in bearing, so preserve each intermediate survey knot.
       const side=pts[0][0]<pts.at(-1)[0]?1:-1;
       const edge=pts.map((_,i)=>{
          const [x,y,z]=pos(i,r*side);
          return {x,y,z,u:side*cos(angles[i]),v:-side*sin(angles[i])}
       }).sort((a,b)=>a.x-b.x);
       const at=(x,d=0)=>{
          const i=edge.findIndex(p=>p.x>=x),a=edge[i-1],b=edge[i];
          const f=(x-a.x)/(b.x-a.x);
          return [x+d*L(a.u,b.u,f),surface,L(a.z,b.z,f)+d*L(a.v,b.v,f)]
       };
       mouths.set(centre,{at,knots:edge.filter(p=>abs(p.x-centre)<6.1155).map(p=>[p.x,p.y,p.z])})
    }
    const terminal=pts[0][0]===2844,west=pts[0][0]===2576.17;
    const start=terminal?pts.findIndex(([x,z])=>abs(x-2571.44)<.001&&abs(z-53.99)<.001)+1:-1;
    if(terminal){
       angles[angles.length-1]=0;
       for(let i=start-1;i<=start+6;i++)terminalGate.push(v=>pos(i,-r-v))
    }
    for(let i=1;i<pts.length;i++){
      const p=pts[i-1],q=pts[i],a=angles[i-1],b=angles[i];
      const m=cell((p[0]+q[0])*.5,(p[1]+q[1])*.5),length=hypot(q[0]-p[0],q[1]-p[1]);
      const band=(l,t,y,c,mat=plain)=>m.face(pos(i-1,l,y),pos(i,l,y),pos(i,t,y),pos(i-1,t,y),c,mat);
      if(i===1&&west){westernGate(m,pos,r);continue}
      band(-r,r,surface,0x63747c,tar);
      // Clip the kerb, stone and white line together, including where the
      // last western lot meets the gently turning outer edge of the feeder.
      function edge(k){
         if(terminal&&k<0&&i>start&&i<=start+5)return;
         let spans=[[0,1]];
         const cuts=terminal?[[2693.14,2706.86]]:entries&&k===(pts[0][0]<pts.at(-1)[0]?1:-1)?entries.map(x=>[x-6.1155,x+6.1155]):[];
         const axis=0;
         const u=pos(i-1,k*r)[axis],v=pos(i,k*r)[axis];
         for(const [l,t]of cuts){
            if(min(u,v)>=t||max(u,v)<=l)continue;
            const a=(l-u)/(v-u),b=(t-u)/(v-u),low=min(a,b),high=max(a,b);
            spans=spans.flatMap(([a,b])=>[[a,min(b,low)],[max(a,high),b]].filter(([s,t])=>t-s>.00001))
         }
         for(const [s,t]of spans){
            const cut=(l,h,y,c,mat=plain)=>{
               const p=(d,f)=>{const a=pos(i-1,k*d,y),b=pos(i,k*d,y);return [L(a[0],b[0],f),y,L(a[2],b[2],f)]};
               m.face(p(l,s),p(l,t),p(h,t),p(h,s),c,mat)
            };
            cut(r-.267,r-.151,surface+.011,ice);
            if(!entries||west)cut(r+.018,r+.964,surface-.008,pearl,stone)
         }
      }
      for(let k of both){
         edge(k);
         if(divided){
            // The median opens opposite each parking aisle. Use the same
            // x stations as the edge cuts, including the skew P1 throat.
            let spans=[[0,1]];
            for(const x of entries||[]){
               const a=(x-6.1155-p[0])/(q[0]-p[0]),b=(x+6.1155-p[0])/(q[0]-p[0]);
               spans=spans.flatMap(([s,t])=>[[s,min(t,min(a,b))],[max(s,max(a,b)),t]].filter(([l,r])=>r-l>.0001))
            }
            const c=(v,u)=>{const a=pos(i-1,k*u),b=pos(i,k*u);return [L(a[0],b[0],v),surface+.014,L(a[2],b[2],v)]};
            for(const [s,t] of spans)m.face(c(s,.069),c(t,.069),c(t,.133),c(s,.133),amber)
         }
      }
      if(length>10)for(let j=1.43;j<length-3;j+=7.4){
         for(let side of divided?both:[0]){
           const point=t=>[L(p[0],q[0],t/length)+r*.497*side*cos(a),L(p[1],q[1],t/length)-r*.497*side*sin(a)];
           if(entries?.some(x=>abs(point(j+1.52)[0]-x)<7.638))continue;
           if(terminal&&abs(point(j+1.52)[0]-2700)<9.21)continue;
           strip(cell(...point(j),1),point(j),point(j+3.04),.11,surface+.014,ice)
         }
      }
    }
    roads.push({points:pts,width})
 }
 const arc=(x,z,r,a,b,n=12)=>Array.from({length:n+1},(_,k)=>[x+r*cos(L(a,b,k/n)),z+r*sin(L(a,b,k/n))]);
 // Keep the full cycle and foot strips across the 58 m
 // between the terminal roundabout and the first 48 m surveyed section.
 // Share the interpolation knots with the collision provider.
 const throatSteps=32;
 function sectionAt(i){
   const z=118+58*i/throatSteps,k=R8.smooth(118,172,z);
   return {z,k,edge:L(9.28,24,k),curb:5.78,rise:.034,y:H+.035*(1-R8.smooth(151,176,z))}
 }
 // Stationing is outwards from the centre. Positive v always points to
 // the right of a departing vehicle. The four incoming carriageways have
 // different centre lines, heights, widths and setbacks.
 const rotary={x:2840,z:102.8,bed:1.98,apron:2.45,radius:9.96,crossing:13.26,
    arms:[[21,6.27,-.62,.029],[15.2,5.78,0,.035],[21,7.339,-.59,.023],[17.15,7.8925,0,.035]]};
 function airportRing(){
    const {x,z,bed,apron,radius:R,crossing}=rotary,y=H+.035;
    const m=cell(x,z),d=cell(x,z,1),skin=Skins10.create(0,0,0,.081);
    const tint=0x556377,cycle=0x3e827d,paper=0xd9cdb7,ivory=0xf6ebcc;
    const r=3.4,w=5.78,cut=Math.asin((w+r)/(R+r)),run=(R+r)*cos(cut);
    const shift=(q,h)=>[q[0],q[1]+h,q[2]];
    const round=(a,v,h=0)=>[x+v*cos(a),y+h,z+v*sin(a)];
    const centre=[x,y,z];
    const triangle=(a,b)=>{
       m.face(centre,b,a,a,tint,tar);
       skin(centre,b,a)
    };
    // The cycle strip follows the tangent at both ends of the return.
    // Lower the verge across the pedestrian and cycle crossings.
    function kerb(p,q,a,b){
       const band=(u,v,U,V,col,mat=plain,t=0)=>{
          m.face(shift(p(u),a.h+t),shift(q(U),b.h+t),shift(q(V),b.h+t),shift(p(v),a.h+t),col,mat)
       };
       const edge=(u,v,t=0)=>m.face(p(u),q(v),shift(q(v),b.h+t),shift(p(u),a.h+t),pearl,stone);
       if(a.h||b.h)edge(0,0);
       band(0,a.l,0,b.l,ivory);
       if(a.c>a.l||b.c>b.l)band(a.l,a.c,b.l,b.c,cycle);
       band(a.c,a.s,b.c,b.s,a.cross&&b.cross?0xd7b06e:paper,stone);
       const A=p(a.s),B=q(b.s);
       m.face(shift(A,a.h),shift(B,b.h),shift(B,-.171),shift(A,-.171),0xa49f90,stone);
       skin(p(0),q(0),B,A)
    }
    const level={h:.034,l:.216,c:1.361,s:2.85};
    for(let i=0;i<4;i++){
       const [end,half,offset,rise]=rotary.arms[i];
       const t=i*PI/2,c=cos(t),s=sin(t);
       const point=(u,v,h=0)=>[x+c*u-s*v,y+h,z+s*u+c*v];
       const turn=(k,j,l)=>{
          const a=j*(PI/2-cut)/15;
          return point(run-(r-l)*sin(a),k*(w+r-(r-l)*cos(a)))
       };
       for(let k of both)for(let j=1;j<=15;j++){
          const p=v=>turn(k,j-1,v),q=v=>turn(k,j,v);
          if(k>0)triangle(p(0),q(0));else triangle(q(0),p(0));
          kerb(p,q,level,level)
       }
       for(let j=1;j<=6;j++){
          const p=v=>round(t+L(cut,PI/2-cut,(j-1)/6),R+v);
          const q=v=>round(t+L(cut,PI/2-cut,j/6),R+v);
          triangle(p(0),q(0));kerb(p,q,level,level)
       }
       triangle(point(run,-w),point(run,w));
       const row=u=>{
          const f=R8.smooth(run,end,u),g=i===1?0:R8.smooth(crossing+.94,end,u);
          const h=L(.035,rise,f)-.035;
          const curb=L(w,half,f),mid=offset*f;
          const v=.034*(1-R8.smooth(9.95,11.38,u)+R8.smooth(14.26,end,u));
          const land=i===2?1.67:i===0?2.276:.964;
          return {p:(k,l,t=0)=>point(u,mid+k*(curb+l),h+t),mid,curb,
             h:L(v,i===2?.073:i===0?.026:-.008,g),l:L(.216,i===2?.163:i===0?.164:.018,g),
             c:L(1.361,i===2?.163:i===0?1.082:.018,g),s:i===1?L(2.85,3.5,f):L(2.85,land,g),
             cross:abs(u-crossing)<=.951}
       };
       const knots=[run,10.7,11.45,12.31,crossing,14.21,14.6];
       for(let j=1;j<=7;j++)knots.push(L(14.6,end,j/7));
       for(let j=1;j<knots.length;j++){
          const a=row(knots[j-1]),b=row(knots[j]);
          const A=a.p(-1,0),B=b.p(-1,0),C=b.p(1,0),D=a.p(1,0);
          m.face(A,D,C,B,tint,tar);skin(A,D,C,B);
          for(let k of both){
             kerb(v=>a.p(k,v),v=>b.p(k,v),a,b);
             if(j>5){
                m.face(a.p(k,-.267,.012),b.p(k,-.267,.012),b.p(k,-.151,.012),a.p(k,-.151,.012),ice);
                if(i!==2)m.face(a.p(k,.069-a.curb,.014),b.p(k,.069-b.curb,.014),
                   b.p(k,.133-b.curb,.014),a.p(k,.133-a.curb,.014),amber)
             }
          }
       }
       // Cross above the full changing width, leaving both landings open.
       function stripe(a,b,l,h,col){
          const p=(u,k)=>{const a=row(u);return a.p(1,(2*k-2)*a.curb,.012)};
          m.face(p(a,l),p(b,l),p(b,h),p(a,h),col)
       }
       for(let j=0;j<15;j++)stripe(12.31,14.21,(j+.241)/15,(j+.759)/15,ice);
       for(let j=0;j<10;j++)stripe(11.034,11.902,(j+.071)/10,(j+.929)/10,cycle);
       stripe(14.57,14.78,.028,.485,ice);
       for(let j=0;j<7;j++){
          const v=-.567-.746*j;
          const a=point(9.861,v-.245,.013),b=point(9.861,v+.245,.013),p=point(10.421,v,.013);
          d.face(a,b,p,p,ice)
       }
       // Counter-clockwise curved arrows on the inner running lane.
       const head=t+.572;
       for(let j=0;j<9;j++){
          const a=head+.104+j*.038,b=a+.038;
          m.face(round(a,4.914,.013),round(b,4.914,.013),round(b,5.113,.013),round(a,5.113,.013),ice)
       }
       const tip=round(head,5.01,.013);
       m.face(round(head+.157,4.47,.013),round(head+.157,5.56,.013),tip,tip,ice)
    }
    // A3 keeps the original x +/-4 m straight chord. Its 2.766 m mirror
    // envelope clears the 2.45 m mountable apron even at full body width.
    for(let j=0;j<72;j++){
       const a=TAU*j/72,b=TAU*(j+1)/72;
       const band=(l,r,p,q,col,mat=plain)=>m.face(round(a,l,p),round(b,l,p),round(b,r,q),round(a,r,q),col,mat);
       band(bed,2.329,.086,.012,j%2?0xb3a789:0xbbae98,stone);
       band(2.329,apron,.012,.004,amber);
       if(j%3===1)band(6.385,6.519,.013,.013,ice)
    }
    m.disc(x,y+.154,z,bed,.397,pearl,stone,72);
    m.disc(x,y+.36,z,bed,.058,ivory,stone,72);
    m.disc(x,y+.391,z,1.79,.036,0x487044,plain,64);
    bodyAt(x,z,2.7,2.7,y-.054,y+.51,'island');
    for(let j=0;j<24;j++){
       const a=TAU*j/24;
       bodyAt(x+1.634*cos(a),z+1.634*sin(a),.68,.552,y-.044,y+.47,'island',-a/rad);
       const g=new T.Matrix4().makeRotationY(j*2.399).scale(new V(.79,.53,.75));
       g.setPosition(x+1.284*cos(a),y+.37,z+1.284*sin(a));
       flora.add(archipelagoPlants.shrubs[j%4],archipelagoPlants.shrub,g,0xe4f6df,0,129,false)
    }
    // A folded glider, lit along the leading edges. Low enough to keep
    // the opposite crossing visible from behind the wheel.
    m.disc(x,y+.547,z,.678,.291,ocean,brushed,32);
    m.disc(x,y+.71,z,.642,.041,sky,brushed,32);
    m.disc(x,y+.826,z,.108,.226,navy,brushed,14);
    const p=(u,v,h)=>[x+u,y+h,z+v];
    const nose=p(.312,-1.198,1.426),tail=p(-.209,.816,.831);
    for(const k of both){
       const wing=p(-.212+1.107*k,.761+.263*k,1.339);
       const fold=p(-.212+.193*k,.827+.046*k,1.162);
       m.face(nose,fold,tail,tail,k>0?ocean:sky,brushed);
       m.face(nose,wing,fold,fold,k>0?ice:pearl,brushed);
       d.pole(nose,wing,.023,ice,light,7);d.pole(fold,tail,.029,navy,brushed,6)
    }
    bodyAt(x,z,1.046,1.593,y+.37,y+1.324,'island');
    glow(x,y+.981,z,.27)
 }
 const profile=Array.from({length:throatSteps+1},(_,i)=>sectionAt(i));
 function throat(){
   const m=cell(link.x,153);
   airportRing();
   roads.push({points:[[2840,176],[2840,153],[2840,118],[2840,85.65]],width:11.56});
   for(const k of both){
      for(let j=0;j<3;j++){
         const d=139.81+j*12.81;
         const a=sectionAt((d-118)*throatSteps/58);
         const b=a.curb+1.361+2.329;
         const lo=b+.49,hi=a.edge-2.28*a.k-.533;
         const u=L(lo,hi,j%2?.345:.715);
         const px=link.x+k*u,h=a.y+a.rise;
         tree(px,d,4.92+1.31*hash(j,k),h+.007);
         for(let s=-3;s<=3;s++){
            const v=sectionAt((d+s*1.129-118)*throatSteps/58);
            const xc=link.x+k*clamp(u+.98*cos(s*1.364),v.curb+4.01,v.edge-2.28*v.k-.375);
            const pose=new T.Matrix4().makeRotationY(2.18*s).scale(new V(1.46,.84,1.32)).setPosition(xc,v.y+v.rise-.047,v.z);
            flora.add(archipelagoPlants.shrubs[(s+3)%4],archipelagoPlants.shrub,pose,0xf1ffe1,0,107,false)
         }
      }
   }
   for(let i=0;i<throatSteps;i++){
     const a=profile[i],b=profile[i+1];
     for(const s of both){
       const p=(t,u,v=0)=>[link.x+s*u,t.y+v,t.z];
       const band=(A,B,C,D,col,mat=plain,walk=false)=>{
         const u=walk?a.rise:0,v=walk?b.rise:0;
         if(B-A<=.00001&&D-C<=.00001)return;
         m.face(p(a,A,u),p(b,C,v),p(b,D,v),p(a,B,u),col,mat)
       };
       const mark=0x556377;
       band(0,.069,0,.069,mark,tar);
       band(.069,.133,.069,.133,0xe0b159);
       band(.133,a.curb-.296,.133,b.curb-.296,mark,tar);
       band(a.curb-.296,a.curb-.148,b.curb-.296,b.curb-.148,ice);
       band(a.curb-.148,a.curb,b.curb-.148,b.curb,mark,tar);
       const u=a.curb+.216,v=b.curb+.216;
       band(a.curb,u,b.curb,v,0xf6ebcc,plain,true);
       band(u,u+1.145,v,v+1.145,0x3e827d,plain,true);
       const A=u+1.145,B=v+1.145,C=min(a.edge,A+2.139),D=min(b.edge,B+2.139);
       band(A,C,B,D,0xd9cdb7,stone,true);
       if(C<a.edge||D<b.edge){
          band(C,min(C+.19,a.edge),D,min(D+.19,b.edge),0x9c987f,plain,true);
          const lawn=(u,v)=>max(u+.19,v-2.28*a.k);
          const c=min(C+.19,a.edge),d=min(D+.19,b.edge);
          const A1=min(a.edge,lawn(C,a.edge)),B1=min(b.edge,max(d,b.edge-2.28*b.k));
          band(c,A1,d,B1,0x5a7747,plain,true);
          band(A1,a.edge,B1,b.edge,0xd9cdb7,stone,true)
       }
       m.face(p(a,a.curb),p(b,b.curb),p(b,b.curb,b.rise),p(a,a.curb,a.rise),0xb0b4b0,stone);
       m.face(p(a,a.edge,a.rise),p(b,b.edge,b.rise),p(b,b.edge,-.181),p(a,a.edge,-.181),0xafa89b,stone)
     }
   }
 }
 // One feeder feeds directly into P1's outer aisle. The other finishes
 // with a return nose beyond the last parking entrance. Keep the centre
 // paths in the same index order as the survey used by the coach.
 function lotEnds(){
   const z=102.18,curve=5.47,cx=2453-86.681+curve,cz=96.71,W=4.3655;
   const n=24,m=cell(cx,cz),f=cell(cx,cz,1);
   const west=roads[3],east=roads[2];
   const h=H+.027,low=H+.009;
   const P=(x,z,y=h)=>[x,y,z];
   // Merge the inner two parking lanes before the quarter-turn.
   for(let j=1;j<=9;j++){
      const s=(i,w)=>L(5.7225,W,R8.smooth(0,9,i))*w;
      const pt=(i,u,y=h)=>P(L(2392,cx,i/9),z+u,y);
      m.face(pt(j-1,-s(j-1,1)),pt(j,-s(j,1)),pt(j,s(j,1)),pt(j-1,s(j-1,1)),0x63747c,tar);
      for(let k of both){
         const x=s(j-1,k),v=s(j,k);
         f.face(pt(j-1,x-.26*k,h+.012),pt(j,v-.26*k,h+.012),pt(j,v-.148*k,h+.012),pt(j-1,x-.148*k,h+.012),ice);
         m.face(pt(j-1,x,h-.008),pt(j,v,h-.008),pt(j,v+.964*k,h-.008),pt(j-1,x+.964*k,h-.008),pearl,stone);
         f.face(pt(j-1,x,h+.017),pt(j,v,h+.017),pt(j,v+.225*k,h+.017),pt(j-1,x+.225*k,h+.017),pearl,stone);
         f.face(pt(j-1,.058*k,h+.014),pt(j,.058*k,h+.014),pt(j,.13*k,h+.014),pt(j-1,.13*k,h+.014),amber)
      }
   }
   for(let i=0;i<=n;i++){
      const pos=(j,d=0,t=0)=>{const a=PI*.5+PI*.5*j/n;return P(cx+(curve+d)*cos(a),cz+(curve+d)*sin(a),L(h,low,j/n)+t)};
      const [x,,v]=pos(i);west.points.push([x,v]);
      if(!i)continue;
      const band=(r,l,t,c,material=plain,obj=f)=>obj.face(pos(i-1,r,t),pos(i,r,t),pos(i,l,t),pos(i-1,l,t),c,material);
      band(-W,W,0,0x63747c,tar,m);
      for(let k of both){
         band(k*(W-.269),k*(W-.151),.012,ice);
         band(k*W,k*(W+.964),-.008,pearl,stone,m);
         band(k*W,k*(W+.226),.027,pearl,stone);
         band(k*.054,k*.123,.014,amber)
      }
   }
   const A=3172,r=6.27,cy=H+.029,outer=r+2.276;
   const sheet=cell(A,z),d=cell(A,z,1);
   east.points.pop();east.points.push([3163,z],[3168,z+3.491],[A,z+3.491]);
   for(let i=1;i<=36;i++){
      const p=(j,r,h)=>P(A+r*sin(PI*j/36),z+r*cos(PI*j/36),cy+h);
      const band=(a,b,h,c,material=plain,kit=d)=>kit.face(p(i-1,a,h),p(i,a,h),p(i,b,h),p(i-1,b,h),c,material);
      const here=p(i,3.491,0);east.points.push([here[0],here[2]]);
      band(.82,r,0,0x63747c,tar,sheet);
      band(r+1.082,outer,.026,0xd9cdb7,stone,sheet);
      band(r,r+.164,.026,0xf6ebcc,plain,sheet);
      band(r+.164,r+1.082,.026,0x3e827d,plain,sheet);
      band(r-.265,r-.145,.011,ice);
      band(.989,1.087,.012,amber);
      const a=p(i-1,r,.026),b=p(i,r,.026);
      d.face(a,b,p(i,r,-.096),p(i-1,r,-.096),grey,stone);
      const u=p(i-1,outer,.026),v=p(i,outer,.026);
      sheet.face(u,v,p(i,outer,-.192),p(i-1,outer,-.192),grey,stone)
   }
   sheet.disc(A,cy+.004,z,.824,.137,pearl,stone,32);
   d.disc(A,cy+.086,z,.572,.039,0x516b70,brushed,24);
   d.disc(A,cy+.119,z,.295,.041,amber,brushed,18);
   bodyAt(A,z,1.327,1.327,H-.061,cy+.121,'slab');
   // Blunt arrows follow the seaward return and the ramp to P1.
   function arrow(x,v,y,a){
      const u=(t,w)=>[x+cos(a)*t-sin(a)*w,v+sin(a)*t+cos(a)*w],p=cell(x,v,1);
      strip(p,u(-.975,0),u(.657,0),.161,y,ice);
      for(let k of both)strip(p,u(.902,0),u(.102,k*.419),.153,y,ice)
   }
   arrow(A+3.672,z,cy+.019,-PI*.5);
   arrow(A-5.822,z-1.571,cy+.019,PI);arrow(A-5.822,z+1.551,cy+.019,0);
   arrow(cx+6.932,z-2.44,h+.021,PI);arrow(cx+6.932,z+2.419,h+.021,0)
 }

 function surface(x,z){
   if(x<2258||x>3238||z< -216||z>176.154)return null;
   if(z<17.4)return x>2949&&x<3235&&z> -211&&z< -42?H:null;
   if(z>=118&&z<=176){
      const f=(z-118)*throatSteps/58,i=min(throatSteps-1,Math.floor(f)),a=profile[i],b=profile[i+1];
      const u=abs(x-link.x),v=f-i;
      // Match the boulevard's ground provider. Pavers are 34 mm relief
      // over the same roadbed on both sides of the z=176 survey joint.
      if(u<=L(a.edge,b.edge,v))return L(a.y,b.y,v);
      return null
   }
   if(x>=2831&&x<=2849&&z>=62&&z<=85.65)return H+.035;
   if(z>=92.826&&z<=96.71){
      if(abs(x-2366.319)<=4.366)return H+.009;
      for(const [u,edge] of mouths)if(abs(x-u)<=4.366){
         // The scooter's leading tyre enters before the foot disk. Keep
         // the roadbed continuous through the flared 20 mm threshold.
         const [,h,v]=edge.at(x);
         return L(H+.009,h,clamp((z-92.826)/(v-92.826),0,1))
      }
   }
   if(x<2372&&z>=96.71){
      const d=hypot(x-2371.789,z-96.71);
      if(d>=.882&&d<10.061)return H+.009+.018*Math.atan2(z-96.71,max(0,2371.789-x))*2/PI
   }
   if(x>=3172&&hypot(x-3172,z-102.18)<8.546)return H+.029;
   if(x>=2861&&x<3172&&z>=93.63&&z<=110.73)return H+.029;
   if(x>=2372&&x<2546&&z>=96.4575&&z<=107.9025)return H+.027;
   if(x<2724.6935&&x>2715.67){
      const d=hypot(x-2724.6935,z-103.39);
      if(d<9.009)return H+.023+.073*min(1,max(0,(d-7.339)/.163))
   }
   if(x>=2724.6935&&x<2819){
      const t=abs(z-103.39)-7.339;
      if(t<=1.67)return H+.023+.073*min(1,max(0,t/.163))
   }
   if((x>2359&&x<2547||x>2932&&x<3120)&&z>=23&&z<=94)return H;
   if((x>=2724&&x<=2819&&z>95&&z<111)||(x>=2861&&x<3173&&z>95&&z<109))return H;
   if(x>=2372&&x<2547&&z>96&&z<109)return H;
   if(x>2541&&x<2585&&z>56&&z<108)return H+.027;
   if(x>=2571&&x<=2822&&(abs(z-42.43)<4.92||abs(z-65.55)<4.92))return H;
   if(x>2565&&x<2584&&abs(hypot(x-2583,z-53.99)-11.56)<4.88)return H;
   if(x>2815.9&&x<2849&&z>=37&&z<85.65)return H;
   return null
 }
 game.surface(surface);
 function lanes(){
   const west=arc(2583,53.99,11.56,-PI*.5,-PI*1.5);
   const inbound=arc(2820.8,65.63,23.2,0,-PI*.5);
   const outbound=arc(2815.9,85.65,20.1,-PI*.5,0);
   throat();
   taxiway([[2844,85.65],[2844,72.78],...inbound,[2810,42.43],[2711.4,42.43],[2688.6,42.43],[2592,42.43],
      ...west,[2591.91,65.55],[2688.6,65.55],[2711.4,65.55],[2808,65.55],...outbound],7.785);
   // Short feeder loops to the parking aisles stay north of the elevated railway.
   taxiway([[2861,102.18],[2921,102.18],[3017,102.18],[3172,102.18]],12.54,true,H+.029,[2939.319,3026,3112.681]);
   taxiway([[2576.17,62.57],[2568.73,72.131],[2558.76,89.87],[2554.97,96.261],[2547.314,101.61],[2541.134,102.18],[2392,102.18]],11.445,true,H+.027,[2453,2539.681]);
   lotEnds();parkingWalk();
   for(let x of [2583,2700,2818])for(let z of [42.43,65.55]){
     if(x!==2700&&z>60)continue;
     for(let j=-4;j<=4;j++)rect(x,z+.762*j,x===2700?13.713:4.441,.403,H+.066,ice,plain,1)
   }
   for(let k of both){
     for(let z of [42.43,65.55]){
       const x=2700+k*9.353;
       rect(x,z,.176,6.616,H+.052,ice,plain,1)
     }
     for(let i=0;i<7;i++){
        const x=X+k*(18.448+i*10.68);
        rect(x,38.634,9.021,.107,H+.072,amber,plain,1);
        rect(x,61.773,9.279,.142,H+.068,amber,plain,1)
     }
   }
 }

 // Four rolling-stock templates share wheel, roof and cabin geometry.
 // Only the low-poly silhouettes remain at distance. Local +Z is forward.
 const paints=R8.phong('机场车漆',0xffffff,78,0x829ca6,{vertexColors:true});
 const types=new Map(),buckets=new Map();
 function fleetTemplate(kind,near){
   const tag=kind+(near?1:0);
   if(types.has(tag))return types.get(tag);
   const g=new T.Group(),m=model(g,false),p=m.panel;
   const bus=kind==='bus',taxi=kind==='taxi',tug=kind==='tug',wagon=kind==='cart';
   const body=taxi?0xffc65c:tug?0xe89732:ice;
   const track=bus?1.117:tug?.661:wagon?.634:.853;
   const axle=bus?3.517:tug?.782:wagon?.843:1.369,radius=bus?.449:tug?.299:wagon?.213:.319;
   for(let i of both)for(let j of both){
     const x=track*i,z=axle*j;
     m.pole([x-.144,radius,z],[x+.144,radius,z],radius,rubber,plain,near?12:8);
     if(near){
       m.pole([x+.137*i,radius,z],[x+.16*i,radius,z],radius*.59,grey,brushed,9);
       m.pole([x+.158*i,radius,z],[x+.169*i,radius,z],radius*.272,ink,plain,8)
     }
   }
   if(bus){
     p(0,1.061,0,2.363,1.272,10.852,body,paints);
     p(0,2.303,0,2.341,1.309,10.744,tint,plain);
     p(0,2.994,0,2.413,.221,10.838,ice,brushed);
     p(0,3.211,-.764,1.77,.263,5.732,pearl,paints);
     for(let i of both){
       p(i*1.187,.872,0,.062,.733,10.847,ocean,paints);
       p(i*1.188,1.466,0,.051,.076,10.808,sky,paints);
       if(near){
          for(let j=-4;j<=4;j++)p(1.196*i,2.302,j*1.112,.061,1.273,.068,ink,plain);
          for(let z of [-1.538,3.983]){
            p(i*1.206,1.555,z,.054,2.248,1.264,ink,plain);
            for(let j of both)p(i*1.24,1.733,z+.316*j,.034,1.682,.524,tint,plain)
          }
          p(i*1.25,2.225,5.273,.221,.622,.179,ink,plain);
          p(i*1.217,2.593,.552,.048,.079,8.812,sky,brushed)
       }
     }
     for(let k of both){
       p(0,1.257,5.439*k,2.162,.73,.086,navy,paints);
       p(0,2.721,5.419*k,1.748,.371,.097,ink,plain);
       if(near)for(let j=-4;j<=4;j++)p(j*.15,2.727,5.474*k,.097,.116,.019,amber,light);
       for(let i of both)p(i*.844,.751,5.449*k,.396,.144,.056,k>0?ice:red,k>0?light:plain)
     }
   }else if(tug){
     p(0,.591,0,1.532,.658,2.344,body,paints);
     p(0,.911,-.813,1.449,.311,.72,rubber,plain);
     p(0,.95,.921,1.49,.457,.436,ice,paints);
     p(0,1.937,.145,1.587,.116,1.581,ice,paints);
     for(let i of both)for(let j of both)p(i*.69,1.421,.142+j*.634,.061,.98,.072,navy,plain);
     p(0,1.497,.785,1.323,.689,.042,tint,plain,0,[-.109,0,0]);
     p(0,1.106,-.246,.942,.591,.133,ink,plain);
     p(.47,2.118,-.39,.196,.211,.195,amber,light);
     for(let k of both)p(k*.516,.737,1.212,.268,.156,.046,ice,light)
   }else if(wagon){
     p(0,.381,0,1.487,.209,2.398,grey,brushed);
     for(let k of both){
       p(0,.724,1.157*k,1.417,.616,.083,ocean,paints);
       p(k*.707,.679,0,.042,.071,2.336,grey,brushed)
     }
     for(let i=0;i<6;i++){
       const u=i%2?.356:-.356,v=(Math.floor(i/2)-1)*.707;
       p(u,.851,v,.611,.674,.631,[ocean,red,sand,sky,ink,amber][i],plain);
       if(near){
         p(u,1.208,v,.231,.091,.066,rubber,plain);
         p(u,.839,v,.622,.061,.641,pearl,plain)
       }
     }
     p(0,.393,1.381,.069,.083,.446,ink,brushed)
   }else{
     const bands=[[.291,.809,-2.217,2.194],[.459,.952,-2.266,2.277],[.879,.961,-2.177,2.108],
        [.997,.918,-2.073,1.643],[1.036,.911,-1.883,1.384],[1.482,.743,-1.124,.778],[1.556,.666,-.943,.446]];
     const row=([h,w,a,b])=>{
       const d=w*.229;
       return [[-w+d,h,a],[w-d,h,a],[w,h,a+.189],[w,h,b-.173],[w-d,h,b],[-w+d,h,b],[-w,h,b-.173],[-w,h,a+.189]]
     };
     for(let j=1;j<bands.length;j++){
       const a=row(bands[j-1]),b=row(bands[j]);
       for(let k=0;k<8;k++){
         const i=(k+1)%8,window=j===5;
         m.face(a[k],a[i],b[i],b[k],window?tint:j===1?ink:body,window||j===1?plain:paints)
       }
     }
     p(0,1.543,-.245,1.356,.041,1.393,body,paints);
     for(let i of both){
        p(0,.514,i*2.257,1.303,.174,.057,ink,plain);
        p(.41*i,.692,2.245,.366,.107,.043,ice,light);
        p(.604*i,.746,-2.234,.332,.14,.057,red,plain);
        if(near){
           m.pole([.896*i,.983,-.31],[.724*i,1.496,-.294],.041,ink,plain,6);
           p(i*1.007,.986,1.032,.161,.121,.206,body,paints);
           p(i*.941,.933,-.116,.051,.061,2.584,ink,plain);
           for(let k of both)p(i*.976,.866,-.371+k*.654,.028,.051,.193,pearl,brushed);
           p(0,.604,i*2.294,.421,.121,.037,sky,paints)
        }
     }
     if(taxi){
        p(0,1.691,-.037,.671,.226,.321,navy,plain);
        p(0,1.696,-.031,.549,.141,.33,ice,light);
        for(let k of both){
          p(.969*k,.699,-.172,.029,.159,3.56,navy,plain);
          if(near)for(let j=-6;j<=6;j++)p(.983*k,.714,j*.223,.014,.096,.103,pearl,plain)
        }
     }
   }
   m.end();types.set(tag,g.children);return g.children
 }
 function vehicle(kind,x,z,yaw=0,index=0){
   const [w,d,h]=kind==='bus'?[2.476,10.956,3.364]:kind==='tug'?[1.544,2.453,2.207]:kind==='cart'?[1.48,2.544,1.27]:[1.89,4.52,kind==='taxi'?1.839:1.57];
   const paint=kind==='car'?[0xc0e4f1,0x539aba,0xc4cccf,0x596674,0x748993,0xebcbac,0xd16a4d,0xf9fbfb][index%8]:0xffffff;
   // Use the actual wearing course at the rank, parking and terminal
   // loop. The two LODs have cardinal tyre vertices at the same height.
   const local=z>22;
   const floor=H+(local?(kind==='car'?.003:z>94?.023:.035):.029);
   const pose=new T.Matrix4().makeRotationY(yaw).setPosition(x,floor,z);
   vehicles.push({kind,x,z,w,d,yaw});
   bodyAt(x,z,w,d,H-.023,H+h,kind==='bus'?'shuttle':'vehicle',yaw/rad);
   shadow(x,z,w*1.65,d*1.39,local?floor+.029:H+.087,yaw);
   const block=kind+'-'+Math.floor((x-2100)/213);
   let list=buckets.get(block);if(!list)buckets.set(block,list={kind,items:[]});
   list.items.push({pose,paint})
 }
 function finalizeFleet(){
   const totals={};
   for(const {kind,items} of buckets.values()){
     for(let near of [false,true]){
       const parts=fleetTemplate(kind,near),container=group(near?'前景 · '+kind:'停靠 · '+kind,root);
       const mean=new V(),tmp=new V();
       for(let q of items)mean.add(tmp.setFromMatrixPosition(q.pose));
       mean.divideScalar(items.length);
       const range=near?194:713;
       visibility(container,mean.x,H+1,mean.z,range,near?0:194);
       for(let part of parts){
          const o=new T.InstancedMesh(part.geometry,part.material,items.length);
          o.name=container.name;o.receiveShadow=true;
          for(let i=0;i<items.length;i++){
            const v=items[i];o.setMatrixAt(i,v.pose);
            if(kind==='car'&&part.material===paints)o.setColorAt(i,new T.Color(v.paint))
          }
          o.computeBoundingSphere();container.add(o)
       }
     }
     totals[kind]=(totals[kind]||0)+items.length
   }
   buckets.clear();types.clear();return totals
 }

 function tree(x,z,h=7.82,y=1.622){
   const v=hash(Math.round(x*6),Math.round(z*9)),width=h*(.287+v*.073);
   Canopy10.plant(flora.add,Canopy10.frame,x,y-.109,z,h,width,.959,v*TAU,
     color(v>.5?0xb1cda6:0xdcdfae,.913),color(0xd7ccb2,.87),Math.floor(v*4)%4,28,98,556);
   bodyAt(x,z,h*.055,h*.055,y-.094,y+h*.711,'trunk');
   canopyAt(x,z,width*1.18,y+h*.42,y+h*1.178);
   shadow(x,z,width*2.156,width*1.964,y+.041)
 }
 function garden(x,z,w,d,n=2){
   const h=H+.352;
   block(x,z,w,d,H-.169,.54,pearl,stone,'planter',0);
   rect(x,z,w-.281,d-.297,h+.051,0x648253,plain);
   islands.push({x,z,w,d});
   for(let j=0;j<n;j++){
      const u=(j+.5)/n-.5;
      const a=x+(w>d?w*.881*u:0),b=z+(d>w?d*.874*u:0);
      tree(a,b,6.074+3.821*hash(j,Math.round(x)),h+.042);
      for(let i=0;i<4;i++){
         const m=new T.Matrix4().makeRotationY(i*.682).scale(new V(1.249,.786,1.084));
         m.setPosition(a+1.251*cos(i*1.563),h+.019,b+1.16*sin(i*1.563));
         flora.add(archipelagoPlants.shrubs[(i+j)%6],archipelagoPlants.shrub,m,0xe8edcd,0,78,false)
      }
   }
   if(!n)for(let i=0,count=w>d?18:2;i<count;i++){
      const u=w>d?x+w*((i+.5)/count-.5):x,v=w>d?z:z+(i?.302:-.302)*d;
      const a=new T.Matrix4().makeRotationY(1.812*i).scale(w>d?new V(1.786,1.153,1.442):new V(.86,.64,.82));
      a.setPosition(u,h+.016,v);flora.add(archipelagoPlants.shrubs[i%6],archipelagoPlants.shrub,a,0xe5efc9,0,103,false)
   }
   for(let s of both)rect(x,z+d*.5*s,w-.127,.067,h+.068,sky,light,1)
 }
 // Socket and flange are seated in the bed or buried in the real turf.
 // Only freestanding bases need a separate ground-level collider.
 function socket(x,z,planted){
   const m=cell(x,z,1),h=planted?H+.403:groundY(x,z);
   m.panel(x,h+.013,z,.458,.264,.458,pearl,stone);
   m.panel(x,h+.167,z,.346,.044,.346,grey,brushed);
   m.panel(x,h+.238,z,.272,.098,.272,navy,brushed);
   if(!planted)bodyAt(x,z,.458,.458,h-.119,h+.287,'footing');
   return h+.287
 }
 function lamp(x,z,y=6.1,s=1,planted=false){
   const m=cell(x,z,1),base=socket(x,z,planted);
   m.disc(x,(H+y+base)*.5,z,.087,H+y-base,ink,brushed,8);
   m.pole([x,H+y-.612,z],[x+s*1.941,H+y+.314,z],.057,grey,brushed,6);
   m.panel(x+s*1.841,H+y+.333,z,.931,.116,.293,grey,brushed);
   m.panel(x+s*1.844,H+y+.259,z,.779,.041,.283,ice,light);
   bodyAt(x,z,.179,.179,H-.181,H+y+.493,'post');glow(x+s*1.846,H+y+.195,z)
 }
 function portico(){
   const m=cell(X,28),n=cell(X,28,1);
   const edge=(t,s,h=0)=>{
      const x=(2*t-1)*119.63;
      const lift=.716*cos(x*.0631)+2.326*Math.exp(-(x*x)/752);
      return [X+x,8.629+lift+h+(s>0?.647:0),25.197+s*(6.414+.642*cos(x*.084))]
   };
   for(let i=0;i<72;i++){
      const a=i/72,b=(i+1)/72;
      m.face(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),i%7===2?sky:ice,brushed);
      m.face(edge(a,-1,-.317),edge(b,-1,-.317),edge(b,1,-.317),edge(a,1,-.317),i%4?pearl:sky,plain);
      for(let s of both){
        m.face(edge(a,s),edge(b,s),edge(b,s,-.336),edge(a,s,-.336),navy,brushed);
        n.pole(edge(a,s,-.368),edge(b,s,-.368),.051,ice,light,5)
      }
      n.pole(edge(a,-1,-.413),edge(a,1,-.413),.096,ocean,brushed,5);
      if(i%6===0)glow(...edge(a,1,-.377));
      const u=edge(a,-1),v=edge(b,1);
      bodyAt((u[0]+v[0])/2,25.197,v[0]-u[0]+.031,14.023,u[1]-.628,v[1]+.234,'roof')
   }
   for(let k of both){
      for(let i=0;i<=6;i++){
        const x=X+k*(15.289+i*16.36),t=((x-X)/119.63+1)*.5;
        const h=edge(t,1,-.398)[1];
        m.disc(x,(h+H-.71)/2,26.697,.161,h-H-.71,ice,brushed,8);
        bodyAt(x,26.697,.351,.351,H,h,'column');
        for(let j of both)m.pole([x,h-2.061,26.697],edge(t+.011*j,j,-.384),.134,sky,brushed,6)
      }
      for(let j=0;j<3;j++){
         const x=X+k*(33+j*36.427);
         for(let s of both)n.pole([x+s*2.351,6.218,28.84],[x+s*2.351,7.774,28.84],.024,navy,brushed,5);
         n.panel(x,5.546,28.84,7.227,1.842,.151,navy,brushed);
         plate(x,5.551,28.934,j===1?'出 发　 ↑':k<0?'出租车候客区':'市区摆渡车',
           j===1?'DEPARTURES':k<0?'TAXI   /   PICK UP':'SHUTTLE   /   ARRIVALS',6.924)
      }
   }
   // The glazed centre aisle is open on all four sides. The only columns
   // lie beyond the station's pedestrian strip and away from the kerbs.
   for(let i=0;i<12;i++){
      const u=30.312+i*3.637,v=u+3.638,d=.243*sin(i*.52),y=7.327+d;
      m.panel(X,y,(u+v)*.5,16.631,.163,3.701,i%4?0xc7e1eb:pearl,i%4?glass:brushed);
      m.panel(X,y-.132,u,16.742,.164,.211,ice,brushed);
      for(let s of both){
         m.panel(X+s*8.217,y-.111,(u+v)*.5,.207,.436,3.709,ocean,brushed);
         n.panel(X+s*7.921,y-.243,(u+v)*.5,.117,.072,3.736,ice,light);
         if(i%2===1)glow(X+s*7.884,y-.271,u)
      }
   }
   bodyAt(X,52.11,16.63,43.668,6.684,7.746,'roof');
   for(let z of [32.1,49.28,55.119,72.633])for(let k of both){
      const x=X+7.824*k;
      m.disc(x,4.39,z,.128,5.488,ice,brushed,8);
      n.pole([x,5.483,z],[x-k*1.93,7.064,z],.079,sky,brushed);
      bodyAt(x,z,.274,.274,H,7.294,'column')
   }
   for(let k of both){
     for(let z of [22.117,51.24,72.677]){
       const x=X+k*6.941;
       n.panel(x,1.789,z,.123,.059,z>68?4.076:8.443,ice,light)
     }
   }
 }
 function wayfinding(x,z,coach){
   const title=coach?'接驳候车区':'出租车候车区',en=coach?'SHUTTLE   /   B':'TAXI   /   A';
   block(x,z,2.192,.297,H,3.127,navy,brushed,'sign');
   plate(x,4.232,z+.157,title,en,2.067);
   plate(x,3.417,z+.157,'↑　航站楼','TERMINAL',1.924);
   plate(x,2.811,z+.157,'↓　机场快线','EXPRESS',1.912);
   plate(x,4.234,z-.159,title,en,2.061,PI);
   plate(x,3.48,z-.159,'↑　机场快线','EXPRESS',1.913,PI);
   const q=R8.action(x,H,z+1.536,2.071,title+' · 查看换乘指引',()=>Trips.pick(title,'选择要前往的位置，沿指引步行。',[
     ['航站楼','大堂与航班信息',()=>navigateTo('airportHall'),true],
     ['机场快线','乘车前往晴川东街',()=>navigateTo('airportRailHall')],
     ['1 号登机口','TB 108 全景航班',()=>navigateTo('airportGate')]
   ]),()=>abs(P.y-H)<.46,.552);
   stations.push(q)
 }
 function terminal(){
   portico();lanes();
   // airportSurvey10 already supplies the matching A3 platform collider.
   // Give the glazed shelter a visible stone deck on that exact footprint.
   cell(2718.98,71.43).panel(2718.98,H-.058,71.43,14.02,.286,4.058,pearl,stone);
   for(let x of [2596,2602.1,2608.43,2614.76,2620.79,2647.11,2653.52,2659.94,2666.21,2672.535,2678.864])vehicle('taxi',x,39.88,-PI*.5);
   for(let x of [2723,2740.8,2787.84,2804.91])vehicle('bus',x,40.142,-PI*.5);
   for(let x of [2608,2634,2662,2740,2774,2802])vehicle('bus',x,63.275,PI*.5);
   for(let k of both){
     const a=X+18.84*k;
     // Link the two wayfinding bays and both shelter benches to the
     // central 32 m stone walk, stopping at the kerb of the bus lane.
     block(X+18.51*k,50.94325,5.02,7.3135,H-.171,.174,pearl,stone,'slab',0);
     block(X+65.75*k,57.64675,99.5,6.0935,H-.171,.174,pearl,stone,'slab',0);
     wayfinding(a,51.174,k>0);
     garden(X+k*105.647,51.324,20.467,6.479,2);
     for(let j=0;j<=4;j++)lamp(X+k*(29.7+j*17.344),73.58,5.873,-k);
     const sp=X+103.373*k;
     block(sp,58.917,23.811,4.833,5.613,.282,ice,brushed,'roof',0);
     const m=cell(sp,59);
     for(let j of both){
        block(sp+j*10.22,57.42,.169,.258,H,4.034,ocean,brushed,'post');
        m.panel(sp+j*10.216,4.161,57.415,2.357,.084,.221,sky,brushed)
     }
     m.panel(sp,5.661,61.379,23.829,.364,.088,ocean,brushed);
     m.panel(sp,5.527,61.431,23.78,.05,.057,ice,light);
     for(let j of [-1,0,1]){
       const u=sp+6.148*j;
       block(u,57.881,4.162,.681,H,.456,0x997858,oak,'seat',1);
       m.panel(u,H+.717,57.596,4.213,.577,.099,navy,brushed)
     }
     for(let x of [sp-3.623,sp+3.623])glow(x,5.485,60.424)
   }
   for(let i=0;i<6;i++){
     const x=2620.37+i*11.473;
     if(abs(x-2700)<20)continue;
     garden(x,85.44,8.717,5.631,1)
   }
   garden(2770,91.538,74.34,4.49,6);
   garden(2770,115.18,74.34,4.49,6);
   for(let j=0;j<9;j++){
     const x=2735.5+8.31*j;
     vehicle('taxi',x,105.37,PI*.5);
     rect(x,108.019,5.622,.094,H+.052,amber,plain,1)
   }
   holdingReturn()
 }

 // Westbound arrivals wheel round the end of the queue. Keep the nine
 // taxis at their marked stands and leave the southern lane for departures.
 function holdingReturn(){
    const x=2724.6935,z=103.39,r=7.339,h=H+.023,m=cell(x,z),d=cell(x,z,1);
    const road=0x747d84;
    const p=(t,v,y=0)=>[x-v*sin(t),h+y,z-v*cos(t)];
    const band=(a,b,u,v,low,high,c,mat=plain,obj=m)=>obj.face(p(a,u,low),p(b,u,low),p(b,v,high),p(a,v,high),c,mat);
    for(let i=0;i<48;i++){
       const a=i*PI/48,b=(i+1)*PI/48;
       band(a,b,1.31,1.54,.123,.07,pearl,stone);
       band(a,b,1.54,2.04,.07,.008,i%2?0xbba98c:0xb6a58b,stone);
       band(a,b,2.04,2.165,.008,0,amber);
       band(a,b,2.165,r-.276,0,0,road,tar);
       band(a,b,r-.276,r-.161,0,0,ice);
       band(a,b,r-.161,r,0,0,road,tar);
       band(a,b,r,r+.163,0,.073,pearl,stone);
       band(a,b,r+.163,r+1.67,.073,.073,0xc2c8c0,stone);
       band(a,b,r+1.67,r+1.67,.073,-.201,grey,stone);
       if(i%4===1)band(a,b,r+.013,r+.139,.018,.076,amber,plain,d)
    }
    // Flush contact across the wearing course, then a pavement upstand.
    m.disc(x,h+.141,z,1.314,.331,ocean,stone,48);
    m.disc(x,h+.323,z,1.324,.043,pearl,stone,48);
    m.disc(x,h+.341,z,1.121,.027,0x587644,plain,40);
    for(let j=0;j<11;j++){
       const a=2.4*j,w=.715*Math.sqrt(j/10);
       const q=new T.Matrix4().makeRotationY(a).scale(new V(.58,.451,.493));
       q.setPosition(x+w*cos(a),h+.33,z+w*sin(a));
       flora.add(archipelagoPlants.shrubs[j%4],archipelagoPlants.shrub,q,0xe2edcb,0,93,false)
    }
    for(let j=0;j<12;j++){
       const a=PI*j/6;
       bodyAt(x+1.141*cos(a),z+1.141*sin(a),.356,.62,h-.06,h+.411,'planter',-30*j)
    }
    bodyAt(x,z,1.75,1.75,h-.06,h+.429,'planter');
    const e=2819;
    rect((x+e)*.5,z,e-x,r*2,h,road,tar);
    for(const k of both){
       const l=(u,v,y)=>[u,h+y,z+k*(r+v)];
       const join=(a,b,s,t,w,c,mat)=>m.face(l(a,s,w),l(b,s,w),l(b,t,w),l(a,t,w),c,mat);
       join(x,e,-.276,-.161,0.013,ice,plain);
       // A full 1.507 m clear walkway alongside the stands. The beds
       // keep their outside edge, with both inner walls set back equally.
       m.face(l(x,0,0),l(e,0,0),l(e,.163,.073),l(x,.163,.073),pearl,stone);
       join(x,e,.163,1.67,.073,0xc2c8c0,stone);
       m.face(l(x,1.67,.073),l(e,1.67,.073),l(e,1.67,-.201),l(x,1.67,-.201),grey,stone)
    }
    for(let j=0;j<7;j++){
       const t=1.273+.061*j;
       band(t,t+.061,4.648,4.839,.014,.014,ice,plain,d)
    }
    d.face(p(1.7,4.235,.014),p(1.7,5.242,.014),p(1.908,4.768,.014),p(1.908,4.734,.014),ice);
    for(let u=2728;u<2816;u+=6.2)rect(u,101.517,2.974,.103,h+.013,ice,plain,1);
    for(const k of both){
       const v=z+k*4.743,t=2731.14;
       strip(d,[t-k*.95,v],[t+k*.672,v],.159,h+.014,ice);
       for(const s of both)strip(d,[t+k*.92,v],[t+k*.115,v+s*.42],.144,h+.014,ice)
    }
    roads.push({points:[[x,z],[e,z]],width:2*r})
 }

 // The open parking court feeds three aisles per lot. Only the westmost
 // aisle continues directly into the existing quarter-turn. The other five
 // flare at the access road; do not draw a continuous kerb across a mouth.
 function aisle(x,transfer){
    const m=cell(x,90),d=cell(x,90,1),w=4.3655,y=H+.009;
    const z0=26.27,start=92.826,z1=transfer?96.71:start;
    const p=(u,v,h=0)=>[x+u,y+h,v];
    const slab=(l,r,a,b,h,c,mat=plain)=>m.face(p(l,a,h),p(l,b,h),p(r,b,h),p(r,a,h),c,mat);
    slab(-w,w,z0,z1,0,0x737f85,tar);
    for(const k of both){
       for(const [a,b] of [[32,37],[49,65.4],[80.52,z1]]){
          slab(k*(w-.267),k*(w-.151),a,b,.011,ice);
          if(transfer)slab(k*.069,k*.133,a,b,.014,amber)
       }
    }
    if(!transfer)for(let v=35;v<86;v+=7.4)slab(-.055,.055,v,v+2.866,.014,ice);
    // A capped pedestrian verge at the north end, clear of the first
    // parking row. Access turns laterally through either open cross aisle.
    slab(-w,w,23.41,z0,.029,pearl,stone);
    slab(-w,w,z0,z0+.169,.029,amber);
    slab(-w+.35,w-.35,27.18,27.36,.014,ice);
    for(let j=-2;j<=2;j++)strip(d,[x+j*1.415-.32,24.015],[x+j*1.415+.32,25.762],.127,y+.045,ice);
    if(!transfer){
       const skin=Skins10.create(0,0,0,.072);
       const {at,knots}=mouths.get(x),r=1.75,contour=[];
       for(const k of both){
          const end=x+k*(w+r);
          const point=(j,offset)=>{
             const t=j*PI/32,[u,h,v]=at(end,offset);
             const a=1-cos(t),b=sin(t);
             return [L(x+k*(w+offset),u,a),L(y,h,b),L(start,v,b)]
          };
          const edge=[];
          for(let j=0;j<=16;j++){
             edge.push(point(j,0));
             if(!j)continue;
             const band=(l,u,h,c,mat=plain)=>{
                const f=(i,v)=>{const [x,y,z]=point(i,v);return [x,y+h,z]};
                m.face(f(j-1,l),f(j,l),f(j,u),f(j-1,u),c,mat)
             };
             band(-.267,-.151,.011,ice);if(x<2700)band(.018,.964,-.008,pearl,stone)
          }
          if(x>2700){
             // The crosswalk only spans the 8.32 m clear throat. Fill the
             // two crescents between its flares and the raised footway.
             const base=95.91,top=H+.055;
             for(let j=1;j<edge.length;j++){
                const a=edge[j-1],b=edge[j];
                for(const [l,u,c,mat] of [[.164,1.082,0x3e827d,plain],[1.082,2.276,0xd9cdb7,stone],[0,.164,0xf6ebcc,plain]]){
                   const p=max(a[2],base-u),q=min(b[2],base-l);
                   if(q-p<.00001)continue;
                   const at=v=>[L(a[0],b[0],(v-a[2])/(b[2]-a[2])),top,v];
                   const A=at(p),B=at(q);
                   m.face(A,B,[end,top,q],[end,top,p],c,mat);
                   m.face(A,B,[B[0],y,q],[A[0],y,p],pearl,stone)
                }
             }
          }
          if(k<0)contour.push(...edge,...knots);
          else contour.push(...edge.reverse())
       }
       const outline=contour.map(([x,y,z])=>new T.Vector2(x,z));
       for(const [a,b,c]of T.ShapeUtils.triangulateShape(outline,[])){
          m.face(contour[a],contour[c],contour[b],contour[b],0x63747c,tar);
          skin(contour[a],contour[c],contour[b])
       }
       slab(-w+.36,-.137,91.941,92.157,.015,ice)
    }
    roads.push({points:[[x,z0],[x,96.71]],width:w*2})
 }

 function parking(cx,east){
   const left=cx-92,end=cx+92;
   rect(cx,58.52,187.18,70.22,H+.003,0x737f85,tar);
   for(let x of [left+5.319,cx,end-5.319]){
      aisle(x,!east&&x<cx);
      if(x!==cx){
         const side=Math.sign(x-cx);
         // One lamp in the existing bed, its mate beyond the parking
         // apron. Keep the full 2.5435 m outer walking margin open.
         const edge=cx+side*94.55;
         garden(edge,89.37,1.92,4.217,0);
         lamp(edge,89.37,6.832,-side,true);
         lamp(cx+side*76.67,89.37,6.832,side,true)
      }
   }
   for(let k of both){
      const u=cx+43.379*k;
      for(let z of [27.086,58.466,89.37])garden(u,z,70.236,4.217,z===58.466?0:6);
      for(let i=0;i<4;i++){
        const z=[34.436,51.183,65.31,81.936][i],f=i%2?1:-1;
        const outer=z+f*2.688;
        rect(u,outer,70.645,.134,H+.019,ice,plain,1);
        for(let j=0;j<=22;j++){
           const x=u+(j-11)*3.196;
           rect(x,z,.096,5.694,H+.022,ice,plain,1);
           if(j===22||j===10||j===11)continue;
           const dice=hash(j*7+i*137,k*217+(east?54:83));
           if(dice>.382)continue;
           vehicle('car',x+1.599,z+(dice-.19)*.431,(f>0?PI:0)+(dice-.2)*.13,(j+i*3+(east?3:0))%8)
        }
      }
      // Keep the luminaire below the photovoltaic roof soffit at 6.136.
      for(let j of both)lamp(u+j*19.51,58.466,3.684,-j,true);
      const m=cell(u,60);
      m.panel(u,6.294,58.48,65.837,.274,19.586,ice,brushed);
      bodyAt(u,58.48,65.847,19.597,6.136,6.472,'roof');
      for(let j of both){
        m.panel(u,6.276,58.48+j*9.831,65.842,.324,.098,ocean,brushed);
        m.panel(u,6.117,58.48+j*8.446,65.621,.051,.116,ice,light);
        for(let i=0;i<18;i++){
           const v=u+(i-8.5)*3.581;
           rect(v,58.48+j*4.694,3.487,9.118,6.444,0x274c63,brushed)
        }
        glow(u,6.091,58.48+8.449*j)
      }
      for(let j of [-1,0,1]){
        const x=u+j*24;
        m.panel(x,4.017,58.576,.239,4.611,.238,ocean,brushed);
        bodyAt(x,58.576,.24,.24,H,6.348,'post')
      }
   }
   // Both edges of the sign and its socket stay within the planted
   // median. Its reverse points to the exit from inside the car park.
   const x=cx+(east?-10.947:10.947),z=89.37,base=socket(x,z,true);
   block(x,z,.239,.257,base,4.817-base,navy,brushed,'post');
   block(x,z,4.211,.212,4.817,1.009,ocean,brushed,'sign');
   plate(x,5.317,z+.126,east?'东区　P2':'西区　P1','P A R K I N G',3.88);
   plate(x,5.317,z-.126,east?'←　出口':'出口　→',east?'P2    /    EXIT':'P1    /    EXIT',3.88,PI)
 }
 function hangar(x,z,w,d,id){
    const m=cell(x,z),b=cell(x,z,1),half=w/2,front=z-d*.5,h=H+13.287;
    rect(x,z,w,d,H+.026,0x8e9f9e,stone);
    block(x,z+d*.5,w,.333,H,13.29,pearl,brushed,'wall',0);
    for(let side of both){
       block(x+side*half,z,.362,d,H,13.326,pearl,brushed,'wall',0);
       block(x+side*(half+13.461)*.5,front,half-13.461,.284,H,12.821,sky,brushed,'wall',0);
       for(let j=0;j<6;j++){
          const q=x+side*(14.11+j*(half-13.81)/6);
          b.panel(q,H+5.863,front-.169,.114,11.804,.138,navy,brushed)
       }
       for(let j=0;j<6;j++){
          const v=front+4+j*(d-8)/5;
          b.panel(x+side*(half-.51),H+5.962,v,.515,11.871,.256,grey,brushed);
          b.panel(x+side*(half-.326),11.37,v,.819,2.373,6.936,navy,brushed)
       }
       block(x+side*(half-4.15),z,5.43,d*.687,H,2.16,grey,brushed,'cargo');
       for(let j=0;j<5;j++)b.panel(x+side*(half-4.136),H+2.536,z-11.13+j*5.668,4.47,.746,5.461,j%2?sky:sand,brushed);
       vehicle('tug',x+side*7.432,z-4.16,PI);
       vehicle('cart',x+side*7.432,z+.012,PI)
    }
    block(x,front,w,.631,H+11.631,1.739,navy,brushed,'beam',0);
    const a=(j,k)=>[x+(j/16-.5)*(w+2.826),h+4.82*sin(j*PI/16),z+k*(d/2+1.368)];
    for(let j=0;j<16;j++){
       const p=a(j,-1),q=a(j+1,-1);
       m.face(p,a(j,1),a(j+1,1),q,j%2?ice:pearl,brushed);
       for(let k of both){
          const c=a(j,k),e=a(j+1,k);
          m.face(c,e,[e[0],h,e[2]],[c[0],h,c[2]],ocean,brushed)
       }
       bodyAt((p[0]+q[0])/2,z,q[0]-p[0]+.052,d+2.781,min(p[1],q[1])-.267,max(p[1],q[1])+.113,'roof');
       if(j%3===0)b.pole(a(j,-1),a(j,1),.128,grey,brushed,6)
    }
    for(let t of [-1,0,1]){
       const q=x+t*11.4;
       b.panel(q,H+11.72,front-1.358,9.991,.113,.293,ice,light);glow(q,H+11.624,front-1.49)
    }
    plate(x,h+1.74,front-1.417,'机 务　'+id,'M A I N T E N A N C E',11.444,PI);
    apron.push([x,front,w,d])
 }
 function service(){
   rect(3091.937,-126.662,285.867,168.813,H+.011,0xa7b1b1,stone);
   rect(2961.122,-129.667,17.07,157.029,H+.019,grey,tar);
   for(let x of [3001.141,3092.51,3183.127]){
     // The painted apron stops well before the active taxi strip.
     rect(x,-194.922,.204,25.49,H+.034,amber);
     for(let k of both)rect(x+17.918*k,-194.922,.166,25.49,H+.034,ice)
   }
   hangar(3001.141,-155.886,67.413,52.4,'01');
   hangar(3092.51,-155.886,72.113,52.4,'02');
   hangar(3183.127,-155.886,65.67,52.4,'03');
   function train(x,z,f,n=3){
      const a=f*PI*.5;
      vehicle('tug',x,z,a);
      for(let j=0;j<n;j++){
         const u=x-f*(j+1)*2.872;
         vehicle('cart',u,z,a);
         cell(u,z,2).panel(u+f*1.387,H+.391,z,.641,.09,.088,navy,brushed)
      }
   }
   train(2667.768,-164.375,-1);train(2732.928,-176.11,1);
   train(2589.51,-143.62,-1);train(2830.734,-163.49,1);
   train(2886.326,-190.22,-1);
   for(let s of both){
     for(let j=0;j<3;j++){
       vehicle('bus',X+s*(112.241+j*15.376),-195.117,s*PI*.5);
       vehicle('bus',X+s*(112.241+j*15.376),-201.391,-s*PI*.5)
     }
     for(let i=0;i<4;i++){
       const x=X+s*(24.622+i*3.142),z=-184.431;
       const m=cell(x,z,2);
       m.panel(x,H+.043,z,.439,.079,.439,rubber,plain);
       m.disc(x,H+.162,z,.124,.26,red,plain,7);
       m.disc(x,H+.337,z,.092,.084,ice,plain,7);
       m.disc(x,H+.432,z,.07,.124,red,plain,7);
       bodyAt(x,z,.324,.323,H,H+.52,'cone')
     }
   }
   const who=[
    ['阿禾 · 行李员',2669.44,-161.112,'行李寄存和提取在一层。向南穿过候机厅就能到达。','airportHall'],
    ['知远 · 机坪引导员',2729.762,-171.518,'TB 108 从 1 号门出发。沿机坪的白色斑马线就能到登机点。','airportGate']
   ];
   for(let [name,x,z,text,place] of who){
      npc('ranger',name,x,z,0,.31,[[text,place]]);
      const staff=people.at(-1);staff.ground=diskShadow();staff.act.range=2.977
   }
 }
 terminal();parking(2453,false);parking(3026,true);service();
 for(let z of [22.79,111.84])for(let j=0;j<54;j++){
   const x=2223+j*20.1;
   if(x>2534&&x<2929||z<27&&(x>2344&&x<2565||x>2916&&x<3148))continue;
   if(z>100&&x>2442&&x<2552)continue;
   if(Express10.piers.some(p=>hypot(p[0]-x,p[1]-z)<13))continue;
   tree(x,z,6.78+4.582*hash(j,z|0),groundY(x,z))
 }
 for(const m of groups.values())m.end();
 groups.clear();flora.finish();
 const totals=finalizeFleet();
 const patchGeo=new T.PlaneGeometry(1,1).rotateX(-PI*.5),patchMat=new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,opacity:.68});
 const patches=new T.InstancedMesh(patchGeo,patchMat,shade.length);
 shade.forEach((p,i)=>patches.setMatrixAt(i,p));patches.computeBoundingSphere();root.add(patches);
 detailCallbacks.push(camera=>{
    const p=camera.position;
    root.visible=p.x>955&&p.x<4400&&p.z> -1450&&p.z<1450||p.y>1161;
    light.emissiveIntensity=.19+nightMix.value*1.282;
    patches.visible=p.x>2172&&p.x<3470&&p.z> -410&&p.z<419
 });
 frame.copy(saved);
 return {root,link,rotary,roads,vehicles,stations,islands,apron,totals,firstSolid:t0,solidEnd:architecture.solids.length}
})();
