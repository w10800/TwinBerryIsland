// Through routes parallel to the north-south boulevard, outside the
// landmark blocks. East is +X and south is +Z. All dimensions in metres.
const Elevated10=(()=>{
 'use strict';
 const {min,max,abs,cos,sin,atan2,hypot,ceil,floor,PI}=Math;
 const sides={bay:1,river:1,pier:-1,arts:-1,south:1};
 const axis=q=>q.x+sides[q.key]*q.sx*(q.key==='bay'||q.key==='river'?2.5:1.5);
 const list=[];
 function lotFits(q,b){
   if(!sides[q.key])return true;
   const x=abs(b.x-axis(q))-b.rx,z=abs(b.z-q.z)-b.rz;
   if(z>q.sz*3+8)return true;
   return x>(z<35?34:z<q.sz*1.98?24:16.54)
 }
 function plantFits(q,x,z){return lotFits(q,{x,z,rx:2.5,rz:2.5})}
 const colours={bay:0x257281,river:0x2e607a,pier:0xad623c,arts:0x84505a,south:0x327360};
 const clamp01=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
 const smooth=(a,b,t)=>{let u=clamp01((t-a)/(b-a));return u*u*(3-2*u)};
 const ease=(u,k=.12)=>u<=0?0:u>=1?1:(u<k?u*u/(2*k):u>1-k?1-k-(1-u)**2/(2*k):u-k*.5)/(1-k);
 const enabled=q=>!!sides[q.key];
 const levelNode=(q,x)=>enabled(q)&&abs(x-axis(q))<.6*q.sx;
 const half=9.42,carriage=6.94,toe=14.48;
 // Points where the right of way meets the raised road. Share the
 // exact same cuts with the ground painter and the approach triangulation.
 function sockets(q,s){
    const r=s.road;
    if(!enabled(q)||!r.orientation||!s.motor||r.j&&abs(r.j)!==3)return null;
    const X=axis(q);
    if(X<=s.a||X>=s.b)return null;
    const list=[];
    const mouth=(lo,hi,dir,k=0)=>{
       const a=X+lo,b=X+hi;
       if(a<s.a||b>s.b)return;
       list.push({a,b,dir,k})
    };
    if(r.j)mouth(-12.74,12.74,-Math.sign(r.j));
    else for(const k of [-1,1]){
       const corner=min(29.32,k<0?X-s.a-1.3:s.b-X-1.3);
       mouth(k<0?-corner:10.35,k<0?-10.35:corner,0,k)
    }
    return list.length?list:null
 }
 // Raise a planted batter behind the low parts of the girders. Taper
 // to the unchanged valley floor before the first full underpass. The
 // outer street, trees, storefronts and all five cross streets keep grade.
 function formation(q,change){
    if(!enabled(q))return;
    const m=survey(q);
    if(!m)return;
    const {X,Z,L,D,G}=m;
    const anchor=(u,slip)=>{
       const d=slip?u:D-u;
       return slip?m.section(d).y-G:m.deckHeight(d)-G
    };
    for(const s of [-1,1])for(const slip of [false,true]){
       const z0=slip?Z:Z+s*D,dir=slip?s:-s;
       const reach=min(L-17.6,73.1);
       change(X,z0+dir*reach*.5,slip?31:21,reach*.5,(x,z,old)=>{
          const u=(z-z0)*dir;
          if(u<(slip?25.93:12)||u>=reach)return old;
          const d=abs(x-X),side=slip?m.section(u):null;
          const edge=slip?max(side.x-d,d-side.b):d-half;
          const radius=slip?6.82:9.55;
          const h=min(slip?2.21:3.18,anchor(u-2.71,slip)-.54);
          if(h<=.025||edge>radius)return old;
          const fade=(1-smooth(reach*(slip?.779:.662),reach,u))*(1-smooth(-.956,radius,edge));
          const taper=slip?1-smooth(23.1,30.3,d):1;
          return max(old,h*fade*taper)
       })
    }
 }

 function survey(q){
   if(!enabled(q))return;
   const X=axis(q),Z=q.z,G=q.G,L=q.sz,D=3*L;
   const main=q.streets.find(r=>r.orientation&&!r.j);
   const north=q.streets.find(r=>r.orientation&&r.j===-3);
   const south=q.streets.find(r=>r.orientation&&r.j===3);
   if([main,north,south].some(r=>!r||r.a>X-13||r.b<X+13))return;
   const lift=8.54+q.index%3*.212,crest=L*2-3.79;
   const data={q,X,Z,G,L,D,lift,crest,lanes:4,colour:colours[q.key],piers:[],lights:[],cars:[],ramps:[],links:[]};
   // Both landings continue into a full cross street.


   const rise=lift+.078;
   const deckHeight=d=>G+rise*ease((D-toe-abs(d))/(D-toe-crest),.123);
   const joins=L+26,endMerge=crest-1;
   const landingLimit=min(29.32,...q.streets.filter(t=>!t.orientation&&t.a<Z&&t.b>Z)
      .map(t=>abs(t.cross-X)-t.width/2-1.69));
   // In plan the slip opens into a swept corner at the main road,
   // straightens across the next street and runs parallel to the deck
   // before its acceleration lane narrows into the outside through lane.
   function section(d){
      const u=abs(d);
      const flare=1-smooth(20.5,46,u),bow=sin(PI*smooth(32,L+5,u));
      const f=smooth(L-12,joins,u),join=smooth(joins+3,endMerge,u);
      const inner=mix(12.54+.734*bow-1.673*flare,half,f);
      const outer=inner+9.36*(1-join)+.012+(landingLimit-20.239)*flare;
      const h=rise*ease((u-25.77)/(L+2.5-25.77),.092);
      return {u,x:inner,b:outer,y:G+h,h,join}
   }
   const stations=new Set([0,20.5,22,24,25.77,L+2.5,D-toe,L-12,L+2,joins,joins+3,endMerge,crest,D-8,D]);
   for(let i=0;i<D-8;i+=3.125)stations.add(i);
   for(let i=6;i<=32;i+=1.25)stations.add(i);
   const us=[...stations].sort((a,b)=>a-b).filter((n,i,a)=>!i||n-a[i-1]>.001);
   const row=u=>({u,z:Z+u,y:deckHeight(u),x:X,sec:section(u)});
   const deck=data.deck=[...us.slice(1).reverse().map(d=>row(-d)),...us.map(row)];
   // The final apron meets the bent street, not the undeformed grid.
   // Only the level part is extended; the grade and turnaround stay put.
   for(const side of [-1,1]){
      const road=side<0?north:south;
      const target=road.cross+(road.bend?.(X)||0);
      const edge=side*(target-Z);
      while(deck.length>3&&side*(deck[side<0?1:deck.length-2].z-Z)>edge-.19){
         if(side<0)deck.shift();else deck.pop()
      }
      const i=side<0?0:deck.length-1;
      deck[i]=row(side*edge)
   }
   data.links.push({width:half*2,points:deck.map(p=>[p.x,p.z,p.y])});
   for(let k of [-1,1])for(let s of [-1,1]){
      const path=us.filter(d=>d>=20.5&&d<=endMerge).map(d=>{
        const a=section(d),t=smooth(joins,endMerge,d);
        return {s,k,u:d,z:Z+s*d,x:X+k*mix(.5*(a.x+a.b-1.728),5.17,t),y:a.y,sec:a}
      });
      const ramp={k,s,path,width:8.36,exit:s*k===1,points:path.map(p=>[p.x,p.z,p.y])};
      data.ramps.push(ramp);data.links.push(ramp)
   }
   return Object.assign(data,{deckHeight,section,joins,endMerge})
 }
 function reserved(x,z,r=0){
   for(const {X,Z,D,L,deck} of list){
     const u=abs(z-Z)-r;
     if(u<=max(D,abs((z<Z?deck[0]:deck.at(-1)).z-Z))+3&&abs(x-X)<r+(u<36?33:u<1.85*L?24:11))return true
   }
   return false
 }
 function approach(q,r,a,b){
    return enabled(q)&&r.orientation&&abs(r.j)===3&&a<axis(q)+half&&b>axis(q)-half
 }
 // Deck plan and physics use identical sections, split along the same
 // diagonal as streetKit10. Each ribbon owns a two-sided collision skin.
 function build(q,kit,past,streetMat){
   const m=survey(q);
   if(!m)return;
   const {X,Z,G,D,L,deck,ramps,colour:trim,deckHeight,section,joins,endMerge}=m;
   const ash=0xb6bcb7,slate=0x314c59,ivory=0xeae9de,tar=0x475357;
   const brass=0xd8a554,pave=0xc8c5b5,gold=0xf2c572,night=0xffedc8;
   const frame=streetMat&&typeof streetKit10==='function'&&typeof R8!=='undefined'&&q.near?
       streetKit10(R8.visibility(R8.group(q.name+' · 高架细部',q.near),X,G+8,Z,505),streetMat,q.name+' · 桥上灯与接缝'):kit;
   const pi=180/PI;
   list.push(m);q.express10=m;
   const box=(x,z,w,d,y,h,kind,a=0)=>block(x,z,w,d,a*pi,y,y+h,kind);
   const quad=(out,a,b,c,d,col,type=-1,lit=0)=>out.face(a,b,c,d,col,type,1,1,lit);
   const slab=Skins10.create(0,0,0,.834);
   // Reorder each pair so upward normals and the physical diagonal
   // agree both north and south of the signed centre station.
   function strip(out,A,B,u,v,w,t,h,c,type=-1,lit=0,skin=null){
     let a=[u,A.y+h,A.z],b=[w,B.y+h,B.z],d=[v,A.y+h,A.z],e=[t,B.y+h,B.z];
     if((v+t-u-w)*(B.z-A.z)<0){[a,d]=[d,a];[b,e]=[e,b]}
     if(skin)skin(a,b,e,d);
     quad(out,a,b,e,d,c,type,lit)
   }
   function face(out,A,B,l,r,h,c,type=-1,lit=0){
     strip(out,A,B,X+l,X+r,X+l,X+r,h,c,type,lit)
   }
   function edge(out,A,B,x,y,lo,hi,k,c,lit=0){
     let a=[x,A.y+hi,A.z],b=[y,B.y+hi,B.z],d=[x,A.y+lo,A.z],e=[y,B.y+lo,B.z];
     if((B.z-A.z)*k<0){[a,b]=[b,a];[d,e]=[e,d]}
     quad(out,a,b,e,d,c,-1,lit)
   }
   function wall(A,B,x,y,k,withGuard=true){
     edge(kit,A,B,x,y,-.834,.035,k,ash);
     edge(kit,A,B,x+k*.014,y+k*.014,-.653,-.281,k,trim);
     edge(past,A,B,x,y,-.84,withGuard?.981:.04,k,trim);
     if(!withGuard)return;
     const i=x-k*.235,j=y-k*.235;
     edge(kit,A,B,x,y,.025,1.129,k,trim);
     edge(kit,A,B,i,j,.032,1.129,-k,slate);
     strip(kit,A,B,x+k*.031,i-k*.031,y+k*.031,j-k*.031,1.13,ivory);
     edge(kit,A,B,i-k*.01,j-k*.01,.832,.891,-k,night,1);
     edge(frame,A,B,x+k*.017,y+k*.017,.73,.81,k,night,1);
     const dx=B.z-A.z,dz=y-x;
     box((x+y+i+j)*.25,(A.z+B.z)/2,.284,hypot(dx,dz)+.035,min(A.y,B.y)-.123,abs(A.y-B.y)+1.266,'rail',atan2(dz,dx))
   }
   function soffit(out,A,B,x,y,w,t,depth,c){
     let a=[x,A.y-depth,A.z],b=[w,B.y-depth,B.z],d=[y,A.y-depth,A.z],e=[t,B.y-depth,B.z];
     if((y+t-x-w)*(B.z-A.z)<0){[a,d]=[d,a];[b,e]=[e,b]}
     quad(out,a,d,e,b,c)
   }
   function under(A,B,x,y,w,t){
     soffit(kit,A,B,x,y,w,t,.834,0x7b898c);
     soffit(past,A,B,x,y,w,t,.834,slate);
     if(min(y-x,t-w)<3||min(A.y,B.y)<G+1.36)return;
     for(let k of [.227,.773]){
        const i=mix(x,y,k),j=mix(w,t,k);
        edge(kit,A,B,i-.238,j-.238,-1.196,-.829,-1,slate);
        edge(kit,A,B,i+.238,j+.238,-1.196,-.829,1,slate);
        soffit(kit,A,B,i-.24,i+.24,j-.24,j+.24,1.196,trim);
        // A single box at the lower end of a sloped beam used to hang
        // almost half a metre below its visible soffit at a crossing.
        const n=max(1,ceil(abs(A.y-B.y)/.084));
        for(let t=0;t<n;t++){
           const f=(t+.5)/n,a=mix(A.y,B.y,t/n),b=mix(A.y,B.y,(t+1)/n);
           box(mix(i,j,f),mix(A.z,B.z,f),.491,hypot(j-i,B.z-A.z)/n+.022,min(a,b)-1.21,abs(a-b)+.4,'beam',atan2(j-i,B.z-A.z))
        }
     }
   }
   // One flush, corner-radiused junction per street opening. The cross
   // street keeps its own asphalt. Only its approaching verge is cut.
   const ports=m.ports=[],town=SlowStreets10,through=q.streets.find(r=>r.orientation&&!r.j);
   const point=(x,z,y=.009)=>[x,G+y,z];
   function flat(out,a,b,c,d,col,style,lit=0){
      // On a fillet a quad can finish on a single point.
      const area=(a,b,c)=>(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
      if(abs(area(a,b,c))<1e-9){if(abs(area(a,c,d))<1e-9)return;b=c;c=d;d=a}
      if(area(a,b,c)<0)quad(out,c,b,a,d,col,style,lit);
      else quad(out,a,b,c,d,col,style,lit)
   }
   function paint(a,b,w,col=ivory,light=0,h=.025){
      const x=b[0]-a[0],z=b[2]-a[2],l=hypot(x,z);
      if(l<.001)return;
      const u=z*w/(2*l),v=-x*w/(2*l);
      const at=(p,k)=>point(p[0]+k*u,p[2]+k*v,h);
      flat(kit,at(a,1),at(b,1),at(b,-1),at(a,-1),col,-1,light)
   }
   const mouth=(road,entry,sign)=>{
      const g=entry.openings[0],lane=entry.driveWidth*.5,edge=road.width*.5;
      const z0=Z+sign*(D-toe),radius=min(3.024,edge-lane-.187);
      // Interpolate the actual rendered street spans, not a second
      // analytical curve that could peel away from a tessellated bend.
      const knots=entry.knots.filter((x,i,a)=>!i||x-a[i-1]>.0001);
      const center=x=>{
         const j=knots.findIndex(v=>v>=x-.00001),a=knots[max(0,j-1)],b=knots[max(0,j)];
         return road.cross+mix(road.bend(a),road.bend(b),a===b?0:(x-a)/(b-a))
      };
      const inside=(x,d=0,h)=>point(x,center(x)-sign*(lane+d),h);
      const fillet=x=>{
         const r=clamp01((abs(x-X)-carriage)/radius);
         return radius*(1-Math.sqrt(r*(2-r)))
      };
      const xs=[g.a,g.b,X,...knots.filter(x=>x>g.a&&x<g.b)];
      for(let k of [-1,1]){
         xs.push(X+k*half);
         for(let j=0;j<=10;j++)xs.push(X+k*(carriage+radius*(1-cos(.05*PI*j))))
      }
      xs.sort((a,b)=>a-b);
      const floor=Skins10.create(0,0,0,.29);
      for(let j=1;j<xs.length;j++){
         const a=xs[j-1],b=xs[j],u=abs((a+b)*.5-X);
         if(b-a<.00002)continue;
         const finish=(x,h)=>u<=half?point(x,z0,h):
            point(x,center(x)-sign*(edge-1.284*smooth(half,12.74,abs(x-X))),h);
         if(u<half){
            const seam=x=>inside(x,edge-lane,0);
            floor(seam(a),seam(b),finish(b,0),finish(a,0))
         }
         const inner=x=>u<carriage?finish(x):inside(x,fillet(x));
         for(const out of [kit,past]){
            flat(out,inside(a),inside(b),inner(b),inner(a),tar,-2);
            if(u>carriage)flat(out,inside(a,fillet(a),.038),inside(b,fillet(b),.038),
               finish(b,.038),finish(a,.038),pave,-3)
         }
         if(u>carriage)paint(inner(a),inner(b),.109,ivory,0,.046)
      }
      for(let k of [-1,1]){
         const x=X+k*carriage,p=inside(x,radius);
         paint(p,point(x,z0),.162,ivory,0,.046);
         // Buff tactile inserts join a real pedestrian path, not the verge.
         const at=(u,d)=>inside(X+k*u,d,.045);
         flat(kit,at(7.13,.57),at(8.13,.57),at(8.13,2.46),at(7.13,2.46),0xd1ad70,-1);
         for(let d of [.869,1.512,2.155])paint(at(7.26,d),at(7.98,d),.051,0xf1dfb6,0,.052);
         const z=Z+sign*(D-toe),x1=X+k*.1735;
         paint(point(x1,z),inside(x1,3.361),.097,gold,0,.023);
         const x2=X+k*3.482,len=sign*(inside(x2,3.871)[2]-z);
         if(len>1.09)paint(point(x2,z+.184*sign),point(x2,z+min(2.76,len)*sign),.119);
         // Finish the steel return with a solid cap and reflector.
         const t=X+k*half;
         const end=(x,y)=>point(x,z+sign*.006,y);
         const l=end(t,.015),r=end(t-k*.235,.015);
         if(sign*k<0)quad(kit,l,r,end(t-k*.235,1.118),end(t,1.118),trim);
         else quad(kit,r,l,end(t,1.118),end(t-k*.235,1.118),trim);
         const edgeX=X+k*(half-.121);
         kit.box(edgeX,G+.767,z+sign*.019,.157,.254,.043,night,-1,1);
         kit.box(edgeX,G+.447,z+sign*.019,.157,.147,.043,brass)
      }
      for(let j=-7;j<=7;j++){
         const x=X+j*.86;
         paint(inside(x,.53),inside(x,2.535),.414,ivory)
      }
      // The through street has priority. Each approaching lane receives
      // a real turn arrow, sized to the available length of level asphalt.
      for(let laneIndex of [0,1]){
         const x=X-sign*(laneIndex?5.128:1.788),turn=laneIndex?-sign:sign;
         const len=min(4.071,sign*(inside(x,3.851)[2]-z0)-.292);
         const neck=z0+sign*(.164+len*.646);
         const arc=a=>point(x+turn*.412*(1-cos(a)),neck+sign*.412*sin(a));
         paint(point(x,z0+sign*.186),arc(0),.192);
         for(let j=0;j<5;j++)paint(arc(j*PI/10),arc((j+1)*PI/10),.199);
         const q=(l,d)=>point(x+turn*l,neck+sign*(.412+d),.025);
         paint(arc(PI/2),q(.756,0),.192);
         flat(kit,q(.574,-.442),q(1.306,0),q(.574,.442),q(.712,0),ivory,-1)
      }
      const a=X-sign*.36,b=X-sign*(carriage-.341);
      // The stop line belongs to the approach lane, never the departure.
      paint(inside(a,3.193),inside(b,3.193),.18,ivory);
      ports.push({sign,road,entry,center,lane,z0,apron:true})
   };
   for(const sign of [-1,1]){
      const r=q.streets.find(t=>t.orientation&&t.j===3*sign);
      mouth(r,town.section(q,r,X),sign)
   }
   // Keep the six outer lanes clear. Slip roads meet the 20.5 m kerb
   // across a flush 3.5 m pedestrian landing before they begin to rise.
   const central=town.section(q,through,X),toeSec=section(24);
   for(const g of central.openings)for(const sign of [-1,1]){
      const k=g.k,inner=toeSec.x+.49,outer=toeSec.b-(half-carriage);
      const at=(u,v,h)=>point(X+k*u,Z+sign*v,h);
      const bend=d=>1-Math.sqrt(max(0,1-((24-d)/3.5)**2));
      const outerLip=abs((k>0?g.b:g.a)-X);
      const left=d=>inner-.717*bend(d),right=d=>min(outerLip-.11,outer+2.389*bend(d));
      for(let j=1;j<=9;j++){
         const a=20.5+3.5*(1-cos((j-1)*PI/18)),b=20.5+3.5*(1-cos(j*PI/18));
         for(const out of [kit,past]){
            const band=(l,r,h,c,type)=>flat(out,at(l(a),a,h),at(l(b),b,h),
               at(r(b),b,h),at(r(a),a,h),c,type);
            band(left,right,.009,tar,-2);
            band(()=>10.35,left,.038,pave,-3);
            band(right,()=>outerLip,.038,pave,-3)
         }
         for(const side of [left,right])paint(at(side(a),a),at(side(b),b),.104,ivory,0,.046)
      }
      for(let j=0;j<15;j++){
         const x=mix(left(22.15)+.53,right(22.15)-.522,j/14);
         paint(at(x,20.976),at(x,23.368),.447)
      }
      if(sign*k===1)paint(at(left(24)+.323,23.79),at(right(24)-.312,23.79),.161);
      ports.push({sign,k,road:through,entry:central,lane:20.5,z0:Z+sign*24,inner,outer})
   }
   for(let j=1;j<deck.length;j++){
      const A=deck[j-1],B=deck[j],u=abs((A.u+B.u)/2);
      const free=u>joins&&u<endMerge;
      if(u>D-toe)continue;
      face(kit,A,B,-half,half,.009,tar,-2);
      slab([X-half,A.y,A.z],[X-half,B.y,B.z],[X+half,B.y,B.z],[X+half,A.y,A.z]);
      face(past,A,B,-half,half,0,0x758083);
      under(A,B,X-half,X+half,X-half,X+half);
      for(let k of [-1,1]){
         if(!free)wall(A,B,X+k*half,X+k*half,k,u<D-14);
         if(!free){
            face(kit,A,B,k*carriage,k*half,.038,pave,-3);
            face(kit,A,B,k*(carriage-.153),k*(carriage+.116),.045,ivory)
         }else{
            const l=A.sec.b-(half-carriage),r=B.sec.b-(half-carriage);
            if(l<half||r<half)strip(kit,A,B,X+k*min(half,l),X+k*half,X+k*min(half,r),X+k*half,.038,pave,-3)
         }
         if(j%2===0&&u<D-16.1)face(kit,A,B,k*3.416,k*3.546,.021,ivory);
         face(kit,A,B,k*.125,k*.222,.023,gold)
      }
      if(j%11===1)face(frame,A,{...B,y:mix(A.y,B.y,.037),z:mix(A.z,B.z,.037)},-carriage,carriage,.013,0x343e42)
   }
   for(const {s,k,path} of ramps){
      const road=Skins10.create(0,0,0,.834);
      for(let j=1;j<path.length;j++){
         const A=path[j-1],B=path[j],a=A.sec,b=B.sec;
         if(B.u<24.001)continue;
         const i=X+k*a.x,o=X+k*a.b,l=X+k*b.x,r=X+k*b.b;
         const u=(A.u+B.u)*.5;
         strip(kit,A,B,i,o,l,r,.009,tar,-2);
         road([i,A.y,A.z],[l,B.y,B.z],[r,B.y,B.z],[o,A.y,A.z]);
         strip(past,A,B,i,o,l,r,0,0x758083);
         under(A,B,min(i,o),max(i,o),min(l,r),max(l,r));
         const t=max(a.x,a.b-(half-carriage)),v=max(b.x,b.b-(half-carriage));
         strip(kit,A,B,X+k*t,o,X+k*v,r,.038,pave,-3);
         if(u<joins)strip(kit,A,B,i,i+k*.49,l,l+k*.49,.051,ash);
         if(u<endMerge-8){
            strip(kit,A,B,X+k*(t-.14),X+k*t,X+k*(v-.14),X+k*v,.045,ivory);
            if(j%2===1)strip(kit,A,B,i+k*.67,i+k*.818,l+k*.67,l+k*.818,.019,ivory)
         }
         wall(A,B,o,r,k,u>25.91);
         if(u<joins)wall(A,B,i,l,-k,u>25.91);
      }
   }
   // Deck loads pass through paired bearings into battered concrete
   // shafts. The two spans above each cross street have no island pier.
   const leg=(x,z,top,w,d,flank=false)=>{
      const floor=groundY(x,z),low=floor-.86,high=top-.82;
      if(high-floor<1.23)return;
      function section(y,h,a,b,c,e,col){
         if(h<=0)return;
         const ring=(Y,W,D)=>[[x-W,Y,z+D],[x+W,Y,z+D],[x+W,Y,z-D],[x-W,Y,z-D]];
         const p=ring(y,a,b),r=ring(y+h,c,e);
         for(let i=0;i<4;i++){
            let j=(i+1)%4;quad(kit,p[i],p[j],r[j],r[i],col)
         }
         quad(kit,...r,col);
         quad(kit,p[3],p[2],p[1],p[0],col);
         box(x,z,2*max(a,c),2*max(b,e),y,h,'pier')
      }
      const toe=flank?.721:1.14,thick=flank?.664:1.22;
      const depth=min(2.134,(high-floor)*.46);
      const head=high-depth;
      section(low,.976,toe*1.479,thick*1.42,toe*1.41,thick*1.39,0x909790);
      section(low+.94,head-low-.93,toe,thick,toe*.82,thick*.887,ash);
      section(head,.142,toe*.99,thick,toe,thick,trim);
      section(head+.128,depth*.704,toe,thick,w*.39,d*.48,0xb1b7b3);
      section(head+.128+depth*.704,depth*.266,w*.399,d*.48,w*.445,d*.5,ash);
      for(let k of [-1,1]){
         kit.box(x+w*.26*k,high-.38,z,.38*w,.464,d*.57,slate)
      }
      past.box(x,low,z,toe*2.014,high-low,thick*2.05,ash);
      past.box(x,high-.913,z,w*.77,.917,d,0x939e9d);
      m.piers.push({x,z,w,d,y:floor,top})
   };
   for(let sign of [-1,1]){
      for(let d of [L*.461,L-.293*L,L+.293*L,1.5*L,1.716*L,2.281*L,2.534*L]){
         const h=deckHeight(d);
         leg(X,Z+sign*d,h,16.57,2.8);
         if(d>=L&&d<1.84*L){
            let w=section(d).b-half;
            if(w>3.81)for(let k of [-1,1])leg(X+k*(half+w*.52),Z+sign*d,h,w*.88,1.61,true)
         }
      }
      for(let k of [-1,1])for(let d of [L*.426,L-.293*L]){
         const t=section(d);
         leg(X+k*(t.x+t.b)*.5,Z+sign*d,t.y,7.56,1.76,true)
      }
   }
   // Chamfered abutment returns at the toes of both inclined structures.
   // The roof of each low pocket is solid from below, including at night.
   for(let p of [deck,...ramps.map(v=>v.path)]){
      const main=p===deck;
      for(let i=1;i<p.length;i++){
         const a=p[i-1],b=p[i];
         if(max(a.y,b.y)>G+3.7||min(a.y,b.y)<G+.17)continue;
         const y=G-.31,h=min(a.y,b.y)-y-.66;
         if(h<=0)continue;
         // The curved slips have moved to the verge of the full-width
         // avenue. Fit each abutment to the sloping chord. The outer
         // corner of a single box used to block the neighbouring bank.
         const count=main?1:max(1,ceil(max(abs(a.sec.x-b.sec.x),abs(a.sec.b-b.sec.b))/.163));
         for(let j=0;j<count;j++){
            const t=(j+.5)/count,z=mix(a.z,b.z,t),depth=abs(b.z-a.z)/count+.018;
            const i=main?X-half:X+a.k*mix(a.sec.x,b.sec.x,t);
            const o=main?X+half:X+a.k*mix(a.sec.b,b.sec.b,t);
            const w=abs(o-i)-.162;
            kit.box((i+o)*.5,y,z,w,h,depth,0x9aa49e);
            box((i+o)*.5,z,w,depth,y,h,'abutment')
         }
      }
   }
   // Twin tied arches above the trunk road. The two outer faces lean
   // slightly inwards; staggered hangers are tied into the edge girders.
   const run=.461*L,H=6.28+(q.index%4)*1.144;
   const archSkin=Skins10.create(0,0,0,.87);
   for(let side of [-1,1]){
      const rib=(f,step=0,up=0)=>{
         const a=2*f-1,s=1-a*a;
         return [X+side*(half+.056+step-.331*s),deckHeight(0)+.42+H*s+up,Z+a*run]
      };
      const tie=(u,y)=>[X+side*(half-.01),deckHeight(0)+y,Z+(u*2-1)*run];
      for(let i=0;i<24;i++){
         const a=i/24,b=(i+1)/24;
         archSkin(rib(a,-.216,.48),rib(b,-.216,.48),rib(b,.216,.48),rib(a,.216,.48));
         for(let out of [kit,past]){
            quad(out,rib(a,-.216,.48),rib(b,-.216,.48),rib(b,.216,.48),rib(a,.216,.48),ivory);
            quad(out,rib(a,.216,-.39),rib(b,.216,-.39),rib(b,-.216,-.39),rib(a,-.216,-.39),trim);
            for(let k of [-1,1]){
               const s=k>0?a:b,t=k>0?b:a;
               quad(out,rib(s,k*.216,.48),rib(t,k*.216,.48),rib(t,k*.216,-.39),rib(s,k*.216,-.39),trim)
            }
         }
         for(let k of [-1,1]){
            const s=k>0?a:b,t=k>0?b:a;
            quad(kit,rib(s,k*.232,.409),rib(t,k*.232,.409),rib(t,k*.232,.279),rib(s,k*.232,.279),night,-1,1)
         }
         if(i>1&&i<23&&i%2===0){
            const foot=a+(i%4?-.021:.021);
            const p=rib(a,0,-.27),A=tie(foot-.0021,.945),B=tie(foot+.0021,.945);
            const e=rib(a-.002,0,-.27),f=rib(a+.002,0,-.27);
            quad(kit,A,B,f,e,slate);quad(kit,B,A,e,f,slate);
            // The hanger leans along the edge. Bound each short run
            // separately so the clear opening under the arch stays open.
            const low=tie(foot,.945),n=ceil(abs(low[2]-p[2])/.379);
            for(let j=0;j<n;j++){
               const u=(j+.5)/n;
               box(mix(low[0],p[0],u),mix(low[2],p[2],u),.152,
                   abs(p[2]-low[2])/n+.297,mix(low[1],p[1],j/n),(p[1]-low[1])/n,'hanger')
            }
            kit.box(p[0],p[1]-.127,p[2],.303,.253,.302,brass)
         }
      }
   }
   // Arrow shafts and gore striping mark the acceleration lanes. Use
   // the very same longitudinal profile as the travel surface.
   function arrow(x,z,h,dir,k=0){
      const pt=(a,b)=>[x+a+.42*k*b,h,z+b*dir];
      const part=(l,r,u,v,a,b)=>{
         const poly=[pt(l,a),pt(r,a),pt(v,b),pt(u,b)];
         if(dir>0)poly.reverse();
         quad(frame,...poly,ivory)
      };
      part(-.135,.135,-.135,.135,-1.842,.313);
      part(-.748,.748,-.049,.049,.29,1.821)
   }
   for(let k of [-1,1]){
      for(let s of [-1,1]){
         for(let v of [1.72,5.059])arrow(X+k*v,Z+s*.34*L,deckHeight(0)+.031,-k);
         const u=joins+1.5,sec=section(u);
         arrow(X+k*13.07,Z+s*u,sec.y+.028,-k,-s*k*.253);
         for(let i=0;i<6;i++){
            const d=joins-1.43-i*2.31;
            let y=deckHeight(d)+.068;
            frame.horizontal(X+k*8.45,y,Z+s*d,1.23,.309,brass);
         }
      }
   }
   // Split LED caps, reflective bands and shielded underpass lamps.
   // All use the existing batched day/night street material.
   for(let side of [-1,1])for(let i=0;i<=12;i++){
      const z=mix(-D+24,D-24,i/12),u=abs(z);
      if(u<run+1||u>joins-2&&u<endMerge+4)continue;
      const x=X+side*(half-.132),y=deckHeight(z);
      const poleH=5.61;
      kit.box(x,y+.03,Z+z,.138,poleH,.138,slate);
      kit.box(x,y+1.047,Z+z,.272,.396,.264,ash);
      kit.box(x-side*.89,y+poleH-.059,Z+z,1.887,.147,.184,trim);
      kit.box(x-side*1.592,y+poleH-.139,Z+z,.781,.079,.219,night,-1,1);
      box(x,Z+z,.179,.179,y,poleH,'streetlight');
      box(x-side*.894,Z+z,1.911,.199,y+poleH-.151,.24,'streetlight');
      m.lights.push([x-side*1.592,y+poleH-.18,Z+z])
   }
   for(let side of [-1,1]){
      for(let i=-2;i<=2;i++){
         const z=Z+i*L,y=deckHeight(i*L)-.856;
         kit.box(X+side*7.16,y-.123,z,.316,.125,6.63,slate);
         kit.box(X+side*7.16,y-.174,z,.188,.054,6.13,night,-1,1);
         m.lights.push([X+side*7.16,y-.17,z])
      }
      // Clearance and destinations on portals before divergence, facing
      // approaching traffic on the correct side of the carriageway.
      const d=side*(L+5),x=X+side*4.772,y=deckHeight(d),z=Z+d;
      const post=X+side*(half-.19);
      kit.box(post,y+.02,z,.216,6.649,.21,slate);
      kit.box(x,y+6.48,z,9.281,.205,.201,slate);
      kit.box(x,y+4.523,z,7.946,1.931,.193,trim);
      kit.box(x,y+6.404,z,8.064,.095,.329,ivory,-1,1);
      box(post,z,.221,.225,y,6.68,'post');box(x,z,8.07,.33,y+4.52,2.163,'sign');
      if(streetMat&&typeof R8!=='undefined'&&R8.plaque){
         const code='E'+String(q.index+1).padStart(2,'0');
         R8.plaque(q.near,x,y+5.48,z+side*.112,(side>0?'↑ 北街':'↑ 南街')+'    '+q.name+'   ↗ 主街',code+'   /   EXPRESS       •       CENTRAL AVE',7.25,side>0?0:PI,{bg:'#16574f',ink:'#fffaf0',rim:'#f9e8be'})
      }
   }
   if(frame!==kit)frame.end()
 }
 // Small express service. Its continuous alignment includes a turnback
 // at EACH landing, clear of the perpendicular traffic on the lower road.
 const modulo=(d,n)=>d-n*floor(d/n),probe={};
 function lane(m,d,c){
    const {run,loop,R,X,Z,deck}=m;
    d=modulo(d,loop);
    const reverse=d>=loop*.5;
    const v=reverse?d-loop*.5:d,sign=reverse?-1:1;
    const arc=v>2*run,angle=arc?(v-2*run)/R:0;
    const co=cos(angle),si=sin(angle);
    c.x=X-R*sign*co;c.z=Z+sign*(arc?run+R*si:v-run);
    c.tx=sign*si;c.tz=sign*co;c.k=arc?-1/R:0;
    const edge=min(abs(v-run),run);
    c.limit=4.63+8.34*smooth(0,37,run-edge);
    // Both wheel pairs sample the piecewise linear deck. Positive
    // vehicle pitch is clockwise in Three's YXZ convention.
    function height(z){
       let l=0,h=deck.length-1;
       while(l+1<h){let j=(l+h)>>1;if(z<deck[j].z)h=j;else l=j}
       const a=deck[l],b=deck[h];
       return mix(a.y,b.y,(z-a.z)/(b.z-a.z))
    }
    const span=c.spec?.axle||1.24,width=(c.spec?.side||.91)-.077;
    const F=c.z+span*c.tz,B=c.z-span*c.tz,side=c.tx*width;
    const fr=height(F-side),fl=height(F+side),br=height(B-side),bl=height(B+side);
    c.y=(fr+fl+br+bl)*.25;
    c.pitch=atan2(br+bl-fr-fl,4*span);
    c.roll=atan2((fr+br-fl-bl)*cos(c.pitch),4*width);
    c.indicator=run-edge<8?1:0;
    return c
 }
 function assign(q,types){
    const m=q.express10;if(!m)return null;
    m.R=5.072;m.run=m.D-27.54;m.loop=4*m.run+2*PI*m.R;
    const paint=[0x2e7077,0xf3ebd9,0xe7a63f,0x5b6678,0xbd5047,0x7e97a5,0xf6f5ed,0xa9c1b4];
    m.cars.length=0;
    for(let j=0;j<8;j++){
       const id=20000+q.index*8+j,spec=types[[1,3,2,1,0,3,1,0][j]];
       const d=(j+.36+.19*sin(q.index*4.7+j*1.42))*m.loop/8;
       const c={id,d,spec,paint:new T.Color(paint[j]),spin:0,vel:4.6,brake:false,cruise:11.7+.91*cos(q.index+j)};
       lane(m,d,c);m.cars.push(c)
    }
    return m
 }
 function move(m,walkers,dt){
    const cars=m.cars;
    for(let i=0;i<cars.length;i++){
       const c=cars[i],front=cars[(i+1)%cars.length];
       let safe=max(0,modulo(front.d-c.d,m.loop)-c.spec.hl-front.spec.hl-3.12);
       const search=7+.75*c.vel+c.vel*c.vel/6;
       for(const w of walkers){
          if(abs(w.x-c.x)>search+4||abs(w.z-c.z)>search+4)continue;
          for(let d=0;d<min(safe,search);d+=.52){
             lane(m,c.d+d,probe);
             if(probe.y>w.y+1.85||probe.y+c.spec.height+.31<w.y)continue;
             const time=min(d/max(2,c.vel),1.53);
             const hit=(x,z)=>abs(x*probe.tz-z*probe.tx)<c.spec.hw+w.r+.324&&
                             abs(x*probe.tx+z*probe.tz)<c.spec.hl+w.r+.434;
             let x=w.x-probe.x,z=w.z-probe.z;
             if(hit(x,z)||hit(x+w.vx*time,z+w.vz*time)){
               safe=min(safe,max(0,d-.741));break
             }
          }
       }
       const goal=min(c.limit,c.cruise,Math.sqrt(6.9*safe+.525)-.724);
       c.speed=max(0,c.vel+max(-4.67*dt,min(2.17*dt,goal-c.vel)));
       c.move=min(safe,.5*dt*(c.speed+c.vel));if(c.move>=safe-.0001)c.speed=0;
       c.brake=c.speed<c.vel-.43*dt||c.speed<.33
    }
    for(const c of cars){
       c.vel=c.speed;c.d=modulo(c.d+c.move,m.loop);
       c.spin=modulo(c.spin+c.move/c.spec.wheel,PI*2);lane(m,c.d,c)
    }
 }
 return {axis,list,sides,enabled,levelNode,approach,sockets,formation,survey,lotFits,plantFits,build,reserved,lane,assign,move}
})();
if(typeof partial9!=='undefined')partial9.flyover=Elevated10;
