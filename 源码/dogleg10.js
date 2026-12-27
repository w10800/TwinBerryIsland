// A district plan uses existing rights of way. Indices refer to the actual
// survey lines, never screen coordinates. Side roads and their grades also
// carry the diverted service; kerbside coach stops stay on the old trunks.
const Dogleg10=(()=>{
 'use strict';
 const {abs,min,max,hypot,cos,sin,PI}=Math;
 // Closed inbound street -> parallel street index. The first entry carries
 // the short shuttle. The artists’ east shuttle keeps its original stops.
 const turns={
   work:{N:1},jade:{W:1},head:{W:-1,E:1},north:{S:-1,N:1},fruit:{W:-1,E:1},
   riverbend:{W:-1},garden:{E:-1},quiet:{S:1,N:1},red:{N:-1,S:1}
 };
 const enabled=q=>!!turns[q.key];
 const bearing=d=>d==='W'||d==='E';
 const sign=d=>d==='W'||d==='N'?-1:1;
 function short(q){
   const map=turns[q.key];
   if(!map)return;
   const port=Object.keys(map)[0],h=bearing(port),i=map[port],j=sign(port);
   const get=(v,k)=>q.streets.find(r=>r.orientation===v&&r.j===k);
   return {h,i,j,road:get(h,i),cross:get(!h,j),central:get(!h,0)}
 }
 // Turn before the occupied intersection. Extra space on the centre side
 // keeps the turning bus clear of both 4.32 m coach tracks.
 const inset=r=>r.j?11.37:16.13;
 // The riverside service follows the northern terraces. The east shuttle
 // bends round the art promenade and returns to the surveyed shop apron.
 // Add it to the same road samples used by relocation, asphalt and tyres.
 function align(q,r,curves){
   const river=q.key==='riverbend';
   if(!r.orientation||r.j!==(river?-1:0))return;
   const a=river?q.x-q.sx+20:q.x+21,b=river?q.x-23:q.x+q.sx-31;
   curves.push({a,b,bow:river?4.74:2.83,inv:1/(b-a)});
   curves.sort((p,q)=>p.a-q.a)
 }
 function service(city,survey,seed){
   const info=short(city.q);
   if(!info)return null;
   const {j,road:r,cross:a,central:b}=info;
   if(!a||!r||!b)throw Error('Missing dogleg '+city.q.key);
   const l=survey(city,j<0?[r,b,r,a]:[r,a,r,b],seed,true,true);
   l.dogleg=true;
   return l
 }
 function matches(q,l){
   const s=short(q);
   return !!s&&l.dogleg&&l.folded&&l.legs.length===2&&l.legs.every(e=>e.road===s.road)
 }
 // The centre arm is the single block between the old hub and the
 // first cross street. Never reclassify a booking, a driveway or a bay.
 function plan(q,segments){
    const map=turns[q.key];if(!map)return;
    const get=(h,j,k)=>{
      const d=(h?q.x:q.z)+(h?q.sx:q.sz)*k*.5;
      return segments.find(s=>s.road.orientation===h&&s.road.j===j&&d>s.a&&d<s.b)
    };
    const plazas=[],legs=[];
    const promote=(s,major)=>{
       if(!s)return;
       s.motor=true;s.kind='main';s.shift10=major?'avenue':'turn';
       if(!legs.includes(s))legs.push(s)
    };
    for(let [dir,i] of Object.entries(map)){
       const h=bearing(dir),j=sign(dir),s=get(h,0,j);
       if(!s||s.bus||s.service.length)throw Error('Dogleg at scheduled lane '+q.key+'/'+dir);
       s.motor=false;s.kind='promenade';s.mall10=dir;
       plazas.push(s);
       promote(get(h,i,j),true);
       promote(get(!h,j,i),false)
    }

    q.dogleg10={plazas,legs}
 }
 function width(s){
   // Continuous motor strips on the offset route, with a wider apron
   // at each short-line turnaround. Outside walk bands remain intact.
   return s.shift10==='avenue'?10.72:s.shift10==='turn'?8.18:12
 }
 const tiles=[0xcdbfa4,0xd9c3a3,0xccb396,0xc2b49b,0xbfaa8e,0xd2b696,0xcbbba0,0xb5afa3,0xd8c4af];
 const edges=[0x1c665f,0x1d5a54,0xb36137,0x485e74,0x9d5837,0x47685a,0x85724a,0x46625b,0xad4a34];
 const color=q=>edges[Object.keys(turns).indexOf(q.key)];
 const paver=q=>tiles[Object.keys(turns).indexOf(q.key)];
 // Unlike a symmetrical crossroads, only an arriving motor arm gets
 // asphalt. A walk receives a flush threshold joining its own stone strip.
 function centre(q,n,kit,past){
    const {h,v,x,z}=n,G=max(h.grade(x),v.grade(z)),X=v.width*.5,Z=h.width*.5;
    const core=!h.j&&!v.j,border=color(q),stone=paver(q);
    const ways=n.edges.filter(s=>s.motor);
    const plan=SlowStreets10.colors;
    const tone=ways.some(e=>e.kind==='main')?plan.main:plan.street;
    const along=ways.filter(s=>s.road.orientation),across=ways.filter(s=>!s.road.orientation);
    const half=s=>s.driveWidth*.5;
    const head=core?0:n.turnHead?5.725:ways.length>1?5.36:4.26;
    for(let t of [kit,past]){
       t.horizontal(x,G+.003,z,2*X,2*Z,stone,-2);
       if(head)t.horizontal(x,G+.013,z,head*2,head*2,tone,-2);
       // On a continuous axis carry both lanes across without a join.
       for(let s of n.edges){
          const r=s.road,H=r.orientation,dir=s.prev===n?1:-1;
          const reach=H?X:Z,lo=dir*reach*.5,width=s.motor?s.driveWidth:s.mall10?11.94:s.width;
          const u=H?x+lo:x,w=H?z:z+lo;
          if(s.motor)t.horizontal(u,G+(H?.014:.016),w,H?reach:width,H?width:reach,tone,-2);
          else if(s.mall10&&t===kit){
             const off=dir*(reach-1.38);
             for(let k of [-1,1])t.horizontal(x+(H?off:0),G+.029,z+(H?0:off),H?.142:width,H?width:.142,k>0?border:0xeed9a7,-1,k>0?0:1)
          }
       }
    }
    if(core){
       const horizontal=along.length===2;
       const straight=horizontal?along:across;
       if(straight.length===2){
          const span=horizontal?X:Z;
          const mouth=horizontal?across:along;
          const base=mouth.length?(mouth[0].prev===n?1:-1):0;
          for(let k of [-1,1]){
             // Continuous kerb on the closed side of a T-junction.
             if(k!==base){
                const w=k*(half(straight[0])+.148);
                kit.horizontal(x+(horizontal?0:w),G+.046,z+(horizontal?w:0),horizontal?span*2:.261,horizontal?.261:span*2,0xf1d293,-1,1)
             }
             if(!mouth.length)kit.horizontal(x+(horizontal?0:k*.123),G+.023,z+(horizontal?k*.123:0),horizontal?2*span:.08,horizontal?.08:2*span,0xe9b764,-1,1)
          }
       }
    }
    return true
 }
 // Short return services need a turning apron, not four parallel lanes.
 function lines(q,s,kit){
    const r=s.road,h=r.orientation,base=s.driveWidth/2;
    const at=(d,v,y)=>h?[d,r.grade(d)+y,r.cross+r.bend(d)+v]:[r.cross+r.bend(d)+v,r.grade(d)+y,d];
    function band(u,w,a,b,c,d,col,y=.021){
       const poly=[at(u,b,y),at(w,d,y),at(w,c,y),at(u,a,y)];
       if(!h)poly.reverse();kit.face(...poly,col,-1)
    }
    const ds=r.points(s.a,s.b);
    for(let i=1;i<ds.length;i++){
      const a=ds[i-1],b=ds[i];
      if(a>=s.b-7||b<=s.a+7)continue;
      const lo=max(a,s.a+7),hi=min(b,s.b-7);
      if(hi>lo)band(lo,hi,-.063,.063,-.063,.063,0xf1be66)
    }
    for(let k of [-1,1]){
       const x=(s.a+s.b)*.5+k*5.1,v=k*(h?1:-1)*base*.457;
       const head=x+1.72*k;
       band(x-1.013,x+1.013,v-.096,v+.096,v-.096,v+.096,0xedead9,.027);
       for(let side of [-1,1]){
          const p=v+.46*side,a=k>0?p:v,b=k>0?v:p;
          band(min(x,head),max(x,head),a-.113,a+.113,b-.113,b+.113,0xedead9,.027)
       }
       const d=k<0?s.a+1.93:s.b-1.93;
       for(let j=-4;j<=4;j++){
          const y=.818*j;
          band(d-1.103,d+1.103,y-.183,y+.183,y-.183,y+.183,0xf4edd8,.027)
       }
       s.zebras.push(d)
    }
 }
 // A pedestrian block is a built place: two uninterrupted walks, a
 // clear transverse door axis, shaded seats and paired rain gardens.
 function square(q,s,kit,past){
   const r=s.road,h=r.orientation,k=sign(s.mall10),length=s.b-s.a;
   const base=k<0?s.b:s.a;
   const at=(d,v,y=0)=>{
      const u=base+d*k;
      return h?[u,r.grade(u)+y,r.cross+k*v]:[r.cross-k*v,r.grade(u)+y,u]
   };
   const tone=color(q),stone=paver(q),brass=0xd4a35c,dark=0x344947,oak=0xb87a4c;
   const green=[0x4a7246,0x739156,0x5e873f,0x809853];
   const strip=(t,d,w,l,b,y,col,style=-3,light=0)=>{
      const [x,a,z]=at(d,w,y);
      t.horizontal(x,a,z,h?l:b,h?b:l,col,style,light)
   };
   for(const out of [kit,past]){
      strip(out,length*.5,0,length,20,.003,stone);
      strip(out,length*.5,0,length,5.26,.009,0xe3d2b2);
      for(let side of [-1,1]){
        strip(out,length*.5,4.78*side,length,4.11,.011,0x9caa77);
        strip(out,length*.5,7.49*side,length,2.31,.014,0xd5cdb5)
      }
   }
   const mid=(h?q.sx:q.sz)*.5-10;
   // The paving lines run into the actual shop aprons. This band and
   // the guide at (+8.11,+7.911) are deliberately kept free of fixtures.
   strip(kit,mid,0,10.32,20,.019,0xeadbbf);
   for(let side of [-1,1]){
      strip(kit,mid+side*5.11,0,.106,19.96,.024,tone,-1);
      strip(kit,length/2,side*2.3,length,.108,.022,brass,-1,1);
      for(let j=2.26;j<length-1;j+=3.26){
         strip(kit,j,side*2.09,.39,.147,.026,tone,-1);
         strip(kit,j,side*7.358,.14,1.246,.022,0xb79e78)
      }
   }
   // Flat atlas and road-survey adapters supply only planar primitives.
   // Furniture and its solid footprint are built as a unit on the 3D kit.
   if(typeof kit.box!=='function')return;
   const facet=(poly,col,lit=0)=>kit.face(...poly,col,-1,1,1,lit);
   const box=(d,v,l,w,y,b,c,lit=0)=>{
      const [x,a,z]=at(d,v,y);
      if(typeof kit.box==='function')kit.box(x,a,z,h?l:w,b,h?w:l,c,-1,lit)
   };
   function body(d,v,l,w,y,b,kind){
     const [x,a,z]=at(d,v,y);
     if(typeof block==='function')block(x,z,h?l:w,h?w:l,0,a,a+b,kind)
   }
   function bench(d,v,dir){
      for(let i of [-1,1])box(d+i*1.21,v,.12,.49,.019,.469,dark);
      for(let j=0;j<4;j++)box(d,v+.153*(j-1.5),3.074,.137,.468,.048,oak);
      for(let j=0;j<3;j++)box(d,v+dir*.328,3.074,.069,.593+j*.139,.106,0xa27049);
      for(let k of [-1,1])box(d+1.293*k,v+dir*.327,.058,.082,.44,.51,dark);
      body(d,v,3.084,.749,0,.956,'bench')
   }
   function bed(d,v,l,w,id){
      const y=.407;
      box(d,v,l,w,.006,y,0xcbb79a);
      body(d,v,l,w,0,y+.257,'planter');
      box(d,v,l-.154,w-.152,y,.048,0x625644);
      for(let k of [-1,1])box(d,v+k*(w*.5-.075),l,.156,y-.016,.102,tone);
      const n=max(4,Math.ceil(l/.868));
      for(let i=0;i<n;i++){
        const x=d+l*(i+.5)/n-l*.5;
        const h0=.117+.129*(1+sin(id*2.1+i*1.677));
        box(x,v,l/n*.96,w-.266,y+.033,h0,green[(i+id)%4]);
        if((i+id)%3===0)box(x,v+.113,.212,.157,y+h0+.036,.119,0xe9a25c)
      }
   }
   function arcade(d,v,mode){
      const a=4.715,b=1.506;
      for(let i of [-1,1])for(let side of [-1,1]){
         const x=d+a*i,w=v+b*side;
         box(x,w,.166,.166,.016,3.48,dark);
         box(x,w,.289,.289,.037,.231,brass);
         body(x,w,.223,.223,0,3.58,'post')
      }
      for(let j of [-1,1]){
         box(d,v+j*b,a*2+.635,.189,3.32,.24,oak);
         box(d,v+j*b,a*2+.527,.088,3.291,.057,0xffe3a7,1)
      }
      const row=(x,w,y)=>at(d+x,v+w,y);
      for(let n=0;n<16;n++){
         const h0=3.497+.178*mode;
         const peak=(i,j)=>h0+.689*sin(PI*i/16)+.22*j*cos(2*PI*i/16+mode);
         const cell=(i,j)=>row((i/8-1)*5.39,j*1.771,peak(i,j));
         for(let j of [-1,1]){
           let quad=[cell(n,j),cell(n+1,j),cell(n+1,0),cell(n,0)];
           if(j<0)quad.reverse();
           facet(quad,n%4===0?0xe7d6b7:tone);
           facet(quad.slice().reverse(),0xc39b70)
         }
         box(d+(n/8-1)*5.39,v,.115,3.73,3.51,.121,oak)
      }
      body(d,v,10.8,3.54,3.292,1.364,'roof');
      strip(past,d,v,10.8,3.54,3.822,tone,-1);
      bench(d-1.83,v-.79,-1);bench(d+1.83,v+.79,1)
   }
   const hand=(q.index+(k>0?1:0))%2?1:-1;
   // Fit a whole bay between real retail axes. Keep both faces of the
   // street free across an entrance, even when just one face has shops.
   const doors=s.frontage.map(b=>((h?b.x:b.z)-base)*k);
   for(const d of doors)strip(kit,d,0,6.72,19.84,.023,stone);
   const bay=(from,to,dir,i)=>{
      const empty=[[from,to]];
      for(let d of doors){
         for(let j=empty.length-1;j>=0;j--){
            const [a,b]=empty[j];
            if(d+3.668<=a||d-3.668>=b)continue;
            empty.splice(j,1);
            if(d-3.668>a)empty.push([a,d-3.668]);
            if(d+3.668<b)empty.push([d+3.668,b])
         }
      }
      if(!empty.length)return;
      const [a,b]=empty.sort((p,t)=>(t[1]-t[0])-(p[1]-p[0]))[0];
      if(b-a<5.36)return;
      const d=(a+b)*.5,l=min(11.3,b-a-.648);
      if(l>10.82&&(i===0||(q.index+Number(h))%3!==0))arcade(d,dir*4.433,q.index%3);
      else {bed(d,dir*4.227,l,2.16,q.index+i);bench(d,dir*2.684,dir)}
      bed(d,-dir*4.263,l,2.442,q.index+2+i);
      bench(d,-dir*2.728,-dir)
   };
   bay(5.328,mid-5.62,hand,0);bay(mid+5.62,length-5.328,-hand,1);
   // A split threshold blocks straight motor travel; two flanking
   // entries and the main pedestrian path remain open at both ends.
   for(let d of [3.55,length-3.58]){
      strip(kit,d,0,2.784,15.12,.031,0xbaa68a,-3);
      for(let n of [-5,-3,-1,1,3,5]){
         const v=n*1.01;
         box(d,v,.144,.144,.029,.791,dark);
         box(d,v,.163,.163,.758,.086,0xffdea7,1);
         box(d,v,.159,.159,.854,.057,tone);
         body(d,v,.174,.174,.005,.91,'post')
      }
   }
 }
 return {align,enabled,service,short,matches,inset,plan,width,centre,square,lines}
})();
