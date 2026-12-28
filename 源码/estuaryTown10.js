// 飞汀湾 · 空港工场北街至澜江南岸。地形、路权、渲染和交通使用同一份断面。
// Survey first. Independent of the streaming order of terrain tiles or far fronts.
function gradeEstuaryTown10(plan,tiles){
 'use strict';
 const {max,min,cos,sin,hypot,ceil,floor,abs,PI}=Math;
 const L=(a,b,t)=>a+(b-a)*t,cap=t=>min(1,max(0,t)),S=t=>{t=cap(t);return t*t*(3-2*t)};
 const q=plan.towns.find(p=>p.key==='work');
 const junctions=q.ways10.ends.filter(p=>p.port==='N'&&!p.r.orientation&&abs(p.r.j)===2).sort((a,b)=>a.x-b.x);
 for(const p of junctions){
    // This is still the surveyed north end: only retire the furniture on the
    // transferred pavement. SlowStreets10 then keeps a driveable connection.
    p.kind='through';p.locked=true;p.estuary=true;
    const i=q.ways10.stops.indexOf(p);if(i>=0)q.ways10.stops.splice(i,1)
 }
 const G=16.824,W=4.43,H=3.173,D=5.435,U=2.376,lo=5079,hi=5790,half=6.55,rise=18.238,roadZ=-958;
 const lots=[],groups={A:[],B:[],C:[]};
 for(let [group,x,z,w,d,turn] of [
    ['A',5444,-1013,102,62,0],
    ['B',5186,-981,46,34,.275],['B',5262,-1004,46,34,.204],['B',5558,-1010,46,34,-.231],
    ['C',5111,-959,40,28,.316],['C',5347,-1020,36,28,.177],['C',5654,-1001,42,30,-.018],['C',5760,-996,36,28,-.211]
 ]){
   const a=PI+turn,c=cos(a),s=sin(a),index=groups[group].length;
   const at=(u,h,v)=>new V(x+u*c+v*s,G+h,z-u*s+v*c);
   const b={id:'sq'+group+(index+1),group,index,x,y:G,z,w,d,a,c,s,bank:'S',e:1,estuary:true,at};
   b.entry=at(0,0,d*.5);b.axis=b.front=b.kerb=at(0,0,d*.5+6.713);b.path=[b.axis,b.entry];
   lots.push(b);groups[group].push(b)
 }
 // A continuous bend at each street head, not a junction with a transverse
 // sidewalk. The first eleven metres flare from the town's 5.35m access lane.
 const carriage=[],radius=22.35;
 const sweeps=junctions.map((p,i)=>{
   const e=i?-1:1,pts=[],out=roadZ+radius,dy=p.z-out,run=dy+radius*PI*.5;
   function add(x,z,l,nx,nz){
     const y=L(q.G,rise,S(l/run)),a=L(2.675,3.671,S(l/14.3));
     pts.push({x,z,y,nx,nz,a})
   }
   const n=ceil(dy/3.06);
   for(let j=0;j<n;j++)add(p.x,L(p.z,out,j/n),dy*j/n,e,0);
   for(let j=0;j<=16;j++){
      const u=j*PI/32;
      add(p.x+e*radius*(1-cos(u)),out-radius*sin(u),dy+radius*u,e*cos(u),sin(u))
   }
   return pts
 });
 const west=sweeps[0],east=sweeps[1],a=west.at(-1),b=east.at(-1),n=ceil((b.x-a.x)/3.42);
 carriage.push(...west);
 for(let i=1;i<n;i++)carriage.push({x:L(a.x,b.x,i/n),z:roadZ,y:rise,a:a.a,nx:0,nz:1});
 for(let p of east.slice().reverse())carriage.push({...p,nx:p.nx,nz:p.nz});
 // Three broad pedestrian approaches link both high streets to the gardens.
 const gates=[5379,5518,5616],promPts=[];
 for(let b of lots)for(const u of [-1,0,1])promPts.push(b.at(u*(b.w*.5+1.23),0,b.d*.5+6.713));
 promPts.sort((a,b)=>a.x-b.x);
 function crest(x){
    let i=1;while(i<promPts.length-1&&x>promPts[i].x)i++;
    const p=promPts[i-1],q=promPts[i],t=(x-p.x)/(q.x-p.x);
    if(i%3!==0)return L(p.z,q.z,t);
    const slope=(a,b)=>(b.z-a.z)/(b.x-a.x);
    const k=slope(promPts[i-2],p),l=slope(q,promPts[i+1]),s=q.x-p.x;
    return L(p.z,q.z,S(t))+s*t*(1-t)*(k*(1-t)-l*t)
 }
 const edge=x=>Province.pearl10.at(x).s;
 const shore=x=>17.35+(edge(x-15)+2*edge(x-7)+4*edge(x)+2*edge(x+7)+edge(x+15))*.1;
 const ramps=[{a:5111,b:5321},{a:5759,b:5544}];
 const split=5444,steps=4.85,berth=22.08;
 const sample=(x)=>{
   const lz=shore(x),uz=crest(x),p={x,ly:H,lz,uy:G,uz,e:1};
   for(let r of ramps){
      const u=(x-r.a)/(r.b-r.a);
      if(u<-.0391||u>1.0391)continue;
      const t=cap(u),k=.078,part=t<k?t*t*.5/k:t>1-k?1-k-(1-t)**2*.5/k:t-k*.5;
      p.ramp=r;p.ry=L(H,G,cap(part/(1-k)));p.rz=L(lz+D+U,uz-W-U,t);break
   }
   return p
 };
 const marks=new Set([lo,hi,split,split-steps,split+steps,split-berth,split+berth,...gates]);
 for(const b of promPts)marks.add(b.x);
 for(const r of ramps){const step=Math.sign(r.b-r.a)*8;marks.add(r.a-step);marks.add(r.a);marks.add(r.b);marks.add(r.b+step)}
 const rows=[];
 for(let x of [...marks].sort((a,b)=>a-b)){
    if(rows.length){
       const l=rows.at(-1).x,k=ceil((x-l)/3.224);
       for(let i=1;i<k;i++)rows.push(sample(L(l,x,i/k)))
    }
    rows.push(sample(x))
 }
 const center=(x,top=false)=>{
    let l=0,h=rows.length-1;
    while(h-l>1){const i=(l+h)>>1;if(x<rows[i].x)h=i;else l=i}
    const a=rows[l],b=rows[h],t=cap((x-a.x)/(b.x-a.x));
    return {x,y:top?G:H,z:L(top?a.uz:a.lz,top?b.uz:b.lz,t)}
 };
 const lower=rows.map(p=>({x:p.x,z:p.lz,y:H})),upper=rows.map(p=>({x:p.x,z:p.uz,y:G}));
 const bank={rows,center,e:1,drives:[],slots:lots,LW:D,UW:W,footway:p=>p};
 for(let r of ramps){
    r.path=rows.filter(p=>p.ramp===r&&(p.x-r.a)*(p.x-r.b)<=0).map(p=>({x:p.x,y:p.ry,z:p.rz}));
    if(r.a>r.b)r.path.reverse()
 }
 const legs=gates.map(x=>{
    const a=center(x,true),b={x,z:roadZ-half,y:rise},n=ceil((b.z-a.z-W)/3);
    const pts=[a];for(let j=0;j<=n;j++){
       const z=L(a.z+W,b.z,j/n),k=cap((z-(b.z-34))/32);
       pts.push({x,z,y:L(G,rise,.316*k+.684*S(k))})
    }
    return {x,pts}
 });
 const tie=[{x:5490,y:q.G+.026,z:-944.031},{x:5490,y:rise,z:roadZ+half}];
 const layout={q,G,H,W,D,U,half,roadZ,rise,split,steps,berth,lo,hi,bank,upper,lower,legs,ramps,lots,groups,junctions,carriage,tie};
 // A walk through the western grove leaves the existing north kerb of
 // the bridge at an actual section joint. Transfer only the two rail
 // bays that meet this forecourt; the opposite handrail stays continuous.
 const bridge=gradePearlBanks10.current.connector;
 const tap=bridge.reduce((i,p,j)=>abs(p.x-5137)<abs(bridge[i].x-5137)?j:i,0);
 const curb=i=>{
    const p=bridge[i];return new V(p.x+p.nx*3.17,p.y,p.z+p.nz*3.17)
 };
 const leave=bridge[tap],edge0=curb(tap),joinX=5144.71,join=center(joinX,true);
 const stem=new T.CatmullRomCurve3([
    edge0,new V(5142.165,18.833,-875.53),new V(5134.44,18.427,-897.347),
    new V(5143.461,17.865,-923.074),new V(5148.041,17.292,-943.179),
    new V(5144.71,16.851,-966.18),new V(joinX,G,join.z+W)
 ],false,'centripetal');
 stem.arcLengthDivisions=318;
 const woods=stem.getSpacedPoints(ceil(stem.getLength()/2.437)).map((p,i,pts)=>{
    const a=pts[max(i-1,0)],b=pts[min(i+1,pts.length-1)],l=hypot(b.x-a.x,b.z-a.z);
    const at=e=>{
       if(!i)return curb(tap+e).toArray();
       const x=p.x+(a.z-b.z)*e*2.362/l,z=p.z+(b.x-a.x)*e*2.362/l;
       return [x,p.y,i+1===pts.length?center(x,true).z+W-.008:z]
    };
    return {x:p.x,y:p.y,z:p.z,e0:at(-1),e1:at(1)}
 });
 bridge[tap-1].estuaryExit=bridge[tap].estuaryExit=true;
 const garden={leave,tap,join,woods,pts:[leave,...woods,join]};
 layout.garden=garden;

 gradeEstuaryTown10.current=layout;

 // On the four-metre terrain grid: feather the gardens back into natural
 // ground and leave the first six metres of bank, including the waterline,
 // untouched. No new height provider is needed at run time.
 const left=5052,back=-1132,R=5824,F=-840,N=(R-left)/4+1,M=(F-back)/4+1;
 const heights=new Float32Array(N*M);
 const previous=(x,z)=>{
   const a=tiles.get(floor(x/288)*1024+floor(z/288));
   if(a)for(const p of a){
      const i=(x-p.left)/4,j=(z-p.back)/4;
      if(i>=0&&i<p.W-1&&j>=0&&j<p.H-1&&p.heights[i+j*p.W])return p.heights[i+j*p.W]
   }
   return 0
 };
 // An overlay must inherit all four edges of the existing 4 m survey.
 // A zero border would ease sunken town lots up to the raw hillside.
 for(let i=0;i<N;i++){
   const x=left+4*i,u=center(x,true).z,l=center(x,false).z,bankEdge=edge(x),r=sample(x);
   const feather=1-S((max(lo-x,x-hi)-5)/18);
   const limit=max(0,x-5290,5690-x),street=1-S(limit/22);
   for(let j=0;j<M;j++){
     const z=back+4*j,k=i+j*N,prev=previous(x,z);
     heights[k]=prev;
     if(!i||!j||i===N-1||j===M-1||z-bankEdge<=6||z> -904||!feather)continue;
     const raw=groundY(x,z),start=raw+prev,sea=S((z-bankEdge-6)/4.8),lower=z-l,upper=z-u;
     let h=start;
     if(upper<10){
        const flank=cap((lower-D-5.909)/(u-W-l-D));
        const base=L(H-.268,G-.218,flank);
        h=L(start,min(base,L(H-.268,base,S((lower-D-6)/3.1))),sea);
        if(r.ramp){
           const deep=S((z-r.rz-U-4.2)/5.2);
           h=min(h,L(r.ry-.474,h,deep))
        }
        if(upper>=W+2.4)h=L(h,G-.21,S((upper-W-2.4)/3))
     }else{
        const pad=L(G-.21,rise-.246,S((z-(roadZ-half-32))/30));
        h=L(start,pad,1-S((z-u-45)/24));
        if(street&&z>roadZ-half-52)h=L(h,pad,street*(1-S((z-roadZ-half-4.5)/7.1)))
     }
     for(let b of lots){
        const dx=x-b.x,dz=z-b.z;
        if(abs(dx)>b.w*.5+28||abs(dz)>b.d*.5+31)continue;
        const localZ=dx*b.s+dz*b.c;
        const ver=max(abs(dx*b.c-dz*b.s)-b.w*.5,abs(localZ)-b.d*.5);
        if(ver>18||upper< -W+1.6)continue;
        h=L(G-.212,h,S((ver-6.2)/11.1))
     }
     if(z>=roadZ-11&&z< -904&&x>5280&&x<5700){
        let approach=min(abs(x-5306),abs(x-5674));
        if(z<roadZ+radius)approach=abs(hypot(max(5306+radius-x,x-5674+radius,0),z-roadZ-radius)-radius);
        if(approach<21){
           const top=L(rise,q.G,S((z-roadZ-radius)/(junctions[0].z-roadZ-radius)));
           const edge=max(approach-10.9,z+911);
           h=L(min(top-.194,start),h,S(edge/7))
        }
     }
     for(const a of gates)if(abs(x-a)<13&&z>=u+W&&z<=roadZ-half+4){
        const t=cap((z-roadZ+half+34)/32);
        h=L(L(G,rise,.316*t+.684*S(t))-.232,h,S((abs(x-a)-7.852)/5.148))
     }
     if(abs(x-5490)<10&&z>=roadZ+half-2&&z< -943)h=min(h,rise-.187+(z-roadZ-half)*.049);
     heights[k]=L(start,h,feather)-raw
   }
 }
 // Blend to the existing boulevard without changing its deck datum.
 for(let j=1;j<M-1;j++){
    const z=back+j*4;
    if(z>edge0.z+1.47||z<join.z+W-3.12)continue;
    let n=1;while(n<woods.length-1&&woods[n].z>z)n++;
    const a=woods[n-1],b=woods[n],t=cap((z-a.z)/(b.z-a.z)),x=L(a.x,b.x,t),y=L(a.y,b.y,t);
    for(let i=floor((x-left-14)/4);i<=ceil((x-left+14)/4);i++){
       const u=left+i*4,k=j*N+i,raw=groundY(u,z),h=heights[k]+raw;
       heights[k]=L(min(h,y-.249),h,S((abs(u-x)-7.448)/6.18))-raw
    }
 }
 const patch={left,back,W:N,H:M,heights};
 for(let i=floor(left/288);i<=floor(R/288);i++)for(let j=floor(back/288);j<=floor(F/288);j++){
    const key=i*1024+j;if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).unshift(patch)
 }
 return layout
}

const EstuaryTown10=(()=>{
 'use strict';
 const layout=gradeEstuaryTown10.current;
 const {q,G,H,W,D,U,half,roadZ,rise,split,steps,berth,lo,hi,bank,upper,lower,legs,ramps,lots,groups,junctions,carriage,tie}=layout;
 const {rows,center}=bank,{min,max,abs,hypot,sin,cos,PI,ceil,floor,atan2}=Math;
 const {lerp:L,group,model,hash,travertine:stone,asphalt,frameMat:rock,brushed:metal,plain,ipe:wood,oak,luminous:lit}=R8;
 const road=0x5e6d71,ink=0x304858,amber=0xffdaa1,bronze=0xb18d59,sand=0xd8c9ad,chalk=0xf5e9d0,grey=0x998e79,teal=0x417a80;
 const grass=typeof quayFinish10==='function'?quayFinish10(plain,true):plain;
 const root=group('空港工场 · 飞汀湾',scene),flora=landscapeGroup('飞汀湾 · 花木',2380);
 const walks=[],roads=[],links=[],trees=[],lights=[],seats=[],stairs=[],views=[],parts=new Map(),sides=[-1,1];
 // World-space geometry is batched by 145 m bays. The distant silhouette
 // needs just two surfaces per section and no lamps, furniture or handrails.
 const kits=x=>{
    const i=min(4,max(0,floor((x-lo)/144)));let k=parts.get(i);
    if(!k){
       const p=center(lo+i*144+72,true);
       const set=(name,maxD,minD=0)=>model(R8.visibility(group('飞汀湾 · '+name+(i+1),root),p.x,12,p.z+21,maxD,minD),false);
       k={m:set('街廊',488),f:set('铺装',262),far:set('岸线',2300,488)};parts.set(i,k)
    }
    return k
 };
 const V3=(x,y,z)=>[x,y,z],pt=p=>[p.x,p.y,p.z],obj=p=>({x:p[0],y:p[1],z:p[2]});
 const shift=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z],up=(p,y)=>[p[0],p[1]+y,p[2]],offset=(p,z)=>shift(p,0,0,z);
 const interp=(a,b,t)=>[L(a[0],b[0],t),L(a[1],b[1],t),L(a[2],b[2],t)];
 const span=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
 const strip=(name,pts,width,style='walk')=>{
    let length=0;for(let i=1;i<pts.length;i++)length+=span(pt(pts[i-1]),pt(pts[i]));
    const r={name,pts,width,style,length};roads.push(r);if(style!=='street')walks.push(r);return r
 };
 const cover=Skins10.create(0,0,0,6.1);
 const decks=new Map(),key=(x,z)=>floor(x/16)*1024+floor(z/16);
 function face(a,b,c){
    const u=b[0]-a[0],v=b[2]-a[2],w=c[0]-a[0],r=c[2]-a[2],d=u*r-v*w;
    if(abs(d)<1e-8)return;
    const f={x:a[0],y:a[1],z:a[2],u,v,w,r,h:b[1]-a[1],b:c[1]-a[1],inv:1/d};
    for(let i=floor(min(a[0],b[0],c[0])/16);i<=floor(max(a[0],b[0],c[0])/16);i++)
    for(let j=floor(min(a[2],b[2],c[2])/16);j<=floor(max(a[2],b[2],c[2])/16);j++){
       const k=i*1024+j;if(!decks.has(k))decks.set(k,[]);decks.get(k).push(f)
    }
 }
 function pathY(x,z){
    const list=decks.get(key(x,z));if(!list)return null;
    for(let f of list){
       const u=x-f.x,v=z-f.z,a=(u*f.r-v*f.w)*f.inv,b=(f.u*v-f.v*u)*f.inv;
       if(a>=-.0001&&b>=-.0001&&a+b<=1.0001)return f.y+f.h*a+f.b*b
    }
    return null
 }
 const inside=(x,z,r)=>x>=lo-12-r&&x<=hi+12+r&&z>=-1128-r&&z<=-838+r;
 function reserved(x,z,r=0){
    if(!inside(x,z,r))return false;
    if(x>5110-r&&x<5172+r&&z> -1005-r){
       const woods=layout.garden.woods;
       for(let i=0;i<woods.length;i+=2){
          const p=woods[i];
          if((x-p.x)**2+(z-p.z)**2<(r+5.81)**2)return true
       }
    }
    if(x>=5289-r&&x<=5691+r&&z>=roadZ-8-r)return true;
    const a=center(x,false),b=center(x,true);
    if(z>=a.z-D-r-3.6&&z<=b.z+W+r+4.1)return true;
    if(abs(x-split)<=berth+r+4&&z<=a.z+r)return true;
    if(legs.some(l=>abs(l.x-x)<8+r&&z>b.z&&z<roadZ+6))return true;
    for(let b of lots){
       const u=x-b.x,v=z-b.z;
       if(abs(u*b.c-v*b.s)<b.w*.5+r+4.4&&abs(u*b.s+v*b.c)<b.d*.5+r+5.2)return true
    }
    return trees.some(t=>(x-t.x)**2+(z-t.z)**2<(t.w+r)**2)
 }
 const tyre=(x,z,y)=>{
    if(!inside(x,z,1))return false;
    const h=pathY(x,z);if(h===null||h<y||h-y>.156)return false;
    const foot=Skins10.support(x,z,y+.156,.166,y);
    return abs(foot-h)<.034&&foot>y&&!solidAtFoot(x,z,foot,.166,1.22)
 };
 function deck(m,a,b,c,d,col,mat=stone,ride=true){
    m.face(a,b,c,d,col,mat);cover(a,b,c,d);
    if(ride){face(a,b,c);face(a,c,d)}
 }
 function wall(m,a,b,h=.64,col=grey,mat=rock){m.face(a,b,up(b,-h),up(a,-h),col,mat)}
 function skirt(m,a,b,col=grey,mat=rock){
    const foot=p=>[p[0],min(p[1]-.34,groundY(p[0],p[2])-.17),p[2]];
    m.face(a,b,foot(b),foot(a),col,mat)
 }
 function striping(m,a,b,col,w=.095,mat=plain,h=.014){
    const n=max(.002,span(a,b)),x=(a[2]-b[2])*w*.5/n,z=(b[0]-a[0])*w*.5/n;
    m.face(shift(a,x,h,z),shift(b,x,h,z),shift(b,-x,h,-z),shift(a,-x,h,-z),col,mat)
 }
 function hard(a,b,width,down,high,kind='rail'){
    const p=interp(a,b,.5);block(p[0],p[2],width,span(a,b)+.029,atan2(b[0]-a[0],b[2]-a[2])/rad,min(a[1],b[1])-down,max(a[1],b[1])+high,kind)
 }
 function rail(m,f,a,b,i,h=1.079){
    if(span(a,b)<.06)return;
    const u=up(a,h),v=up(b,h);
    hard(a,b,.113,.057,h);
    wall(m,u,v,.091,ink,metal);striping(f,u,v,bronze,.126,metal,.002);
    const n=max(1,ceil(span(a,b)/2.46));
    for(let k=0;k<n;k++){
       const p=interp(a,b,k/n);m.panel(p[0],p[1]+h*.47,p[2],.072,h*.962,.077,ink,metal)
    }
    for(let v of [.185,.482,.772])wall(f,up(a,v),up(b,v),.034,0x937d60,metal);
    if(i%3===0)wall(m,up(u,-.094),up(v,-.094),.04,amber,lit)
 }

 // Reuse the banks' branch-and-flower atlas. Soil contact follows the
 // exact two slope triangles, including the sloping edge of each ramp.
 const petals=typeof QuayPlant10!=='undefined'&&QuayPlant10.batch&&QuayPlant10.foliage;
 let cuttings=0;
 function spray(p,size,tile,angle,seed,count=2){
    if(!petals)return;
    const kit=kits(p[0]),store=kit.sprays||(kit.sprays=QuayPlant10.batch());
    const col=color(tile>3?0xffeded:0xdde9cd,.844+.241*hash(seed,17));
    for(let j=0;j<count;j++){
       const angle0=angle+j*2.031,h=size*(1-.094*j),s=sin(angle0),c=cos(angle0),idx=j===0?tile:j===1?seed%4:15;
       const point=(u,v)=>{
          const x=(u-.5)*h*(1.558-v*.152),z=h*(v*.25-.073);
          const q=new V(p[0]+x*c+z*s,p[1]+h*(v-.11),p[2]-x*s+z*c);
          const n=new V(.446*c*(2*u-1)-s*.413,.69+.279*v,.446*s*(1-2*u)-c*.413).normalize();
          return store.vertex(q,n,col,v?.982:.624,idx,u,v)
       };
       store.face(point(0,0),point(1,0),point(1,1),point(0,1));cuttings++
    }
 }
 function drifts(a,b,c,d,j){
    const width=b[0]-a[0],grade=min(d[2]-a[2],c[2]-b[2]);
    if(width<.77||grade<5.5)return;
    const root=(u,v)=>{
       const p=[];
       for(let k=0;k<3;k++)p.push(u>=v?(1-u)*a[k]+(u-v)*b[k]+v*c[k]:(1-v)*a[k]+(v-u)*d[k]+u*c[k]);
       return p
    };
    const seed=j*113+floor(a[2]*-13),x=a[0];
    const mass=sin(.102*x+.06*a[2])+.579*cos(.288*x),scatter=cos(x*.154-.1*a[2]);
    // Alternating drifts leave a strip of open lawn between flower beds.
    for(let e of sides){
       if(e<0?mass<-.734:scatter<-.441)continue;
       const n=ceil(width*(e<0?1.423:1.149)),bias=(e<0?mass:scatter);
       const angle=atan2(a[2]-b[2],width);
       for(let k=0;k<n;k++){
          const s=seed+k+e*991,u=(k+.193+.527*hash(s,33))/n;
          const w=1.64+.563*(1+bias)+hash(s,61)*min(3.189,grade*.129);
          const v=clamp(w/grade,.15,.416);
          const p=root(u,e<0?v:1-v);
          const kind=sin(.231*p[0]+.391*p[1])+.38*scatter>.216?4+(floor(p[0]/23)%4):k%4;
          const r=.927+.872*hash(s,96);
          spray(p,r,kind,angle+.641*hash(s,18)-.31,s);
          if(k===1&&grade>12.76&&bias>.12){
             const [x,y,z]=root(u,e<0?v+.118:1-v-.118);
             Canopy10.clump(flora.add,Canopy10.frame(x,y+.363,z,1.153,1.123,.937,u*PI),0xbace8f,j%3,244,23,false)
          }
       }
    }
    if(grade>21.9&&scatter<.439){
       const v=.5+.132*sin(.091*x);
       for(let k=0;k<3;k++)spray(root((k+.5)/3,v+hash(k,seed)*.083),1.413+.658*hash(k,j),j%3?2:6,.446,seed+k)
    }
 }
 // Chamfered tree seats with inset hardwood slats. Occupied points stand on
 // the riverside verge, out of the arrival pair and pedestrian centreline.
 const planted=[],rooms=[];
 function salon(b,u,seed){
    const p=b.at(u,0,b.d*.5+9.795),{m,f}=kits(p.x);
    if(abs(p.x-split)<steps+3||rampEnd(p.x)||planted.some(t=>hypot(t.x-p.x,t.z-p.z)<5.927))return;
    const {x,y,z}=p,point=(u,h,v)=>pt(b.at(u, h, b.d*.5+9.795));
    const box=(k,h,v,w,g,d,c,mat,mesh=m)=>mesh.panel(...point(u+k,h,v),w,g,d,c,mat,0,[0,b.a,0]);
    const r=hash(seed,71),width=b.group==='A'?4.84:3.79;
    const dx=(width-1.432)*.5;
    const [X,Y,Z]=point(u-dx,.01,0);
    plant(X,y,Z,904+seed,6.816+2.47*r,.64);
    const seat=width-1.521,k=.761;
    box(k,.184,0,seat,.392,1.075,0x646c69,stone);
    box(k,.367,0,seat+.085,.052,1.113,bronze,metal);
    box(k,.424,0,seat+.074,.069,1.079,0xab7452,wood);
    for(let j=0;j<8;j++)box(k,.491,(j-3.5)*.137,seat+.105,.076,.119,0xb9855b,oak,f);
    box(k,.159,-.546,seat-.109,.031,.035,amber,lit);
    const P=point(u+k,0,0);block(P[0],P[2],seat+.116,1.105,b.a/rad,y-.042,y+.537,'bench');
    for(let j=0;j<8;j++){
       const a=j*2.4,dist=.555;
       spray([X+cos(a)*dist,y+.488,Z+sin(a)*dist],.552+.232*hash(j,seed),j===1||j===6?4+seed%4:3,j*.79,81+j+15*seed,2)
    }
    planted.push(p);rooms.push({x,y,z,w:width,a:b.a})
 }

 function lamp(m,f,x,y,z,h=4.07){
    m.panel(x,y+h*.47,z,.124,h*.958,.122,ink,metal);
    m.panel(x,y+h*.884,z,.153,h*.202,.149,amber,lit);
    f.panel(x,y+.239,z,.167,.478,.169,bronze,metal);
    f.panel(x,y+h*.99,z,.262,.079,.246,bronze,metal);
    block(x,z,.161,.16,0,y-.049,y+h,'post');
    Skyline9.lamp(x,y+h*.912,z,.589,.165,.892);lights.push({x,y,z,h})
 }
 function plant(x,y,z,seed,h=7.768,r=.831){
    const {m,f}=kits(x),tone=seed%4;
    const rise=h*(.895+.235*hash(71,seed)),w=rise*(.246+.082*hash(seed,303));
    if(r){
       m.disc(x,y+.213,z,r,.488,0xc4bba9,stone,12);
       f.disc(x,y+.45,z,r+.023,.062,bronze,metal,12);
       f.disc(x,y+.491,z,r*.906,.024,0x5d6042,plain,12);
       block(x,z,r*1.887,r*1.887,0,y-.05,y+.511,'planter');
       for(let j=0;j<14;j++){
          const a=j*2.39,k=hash(seed,j),p=y+.701+k*.326,t=r*(.718+k*.37),u=cos(a)*t,v=sin(a)*t;
          f.face([x+.22*u,y+.42,z+.22*v],[x+.641*u+.168*v,p,z+.66*v-.166*u],
                 [x+u,p-.073,z+v],[x+.718*u-.132*v,p-.019,z+.592*v+.162*u],j%2?0x86a159:0x557d49,plain);
          if(j%3===0){
             const A=[x+u,p-.069,z+v];
             f.face(shift(A,-.08,0,0),shift(A,0,.107,-.098),shift(A,.091,0,.016),shift(A,0,.061,.115),tone%2?0xec8271:0xffdea1,plain)
          }
       }
    }
    const Y=y+(r?.482:-.184);
    Canopy10.plant(flora.add,Canopy10.frame,x,Y,z,rise,w,.945,hash(22,seed)*TAU,
       color(seed%7?0xd8ebc4:0xf1dfb5,.93),color(0xd9c4a7,.891),tone,31,120,1790,true);
    block(x,z,.047*rise,.047*rise,0,Y-.034,Y+rise*.798,'trunk');
    canopyAt(x,z,w*.853,Y+rise*.43,Y+rise+.395);
    trees.push({x,y,z,w,r,rise,species:tone})
 }
 function sign(x,y,z,title,sub,angle=0,w=2.946){
    const {m,f}=kits(x);
    m.panel(x,y+1.989,z,w+.113,w*.258+.112,.142,ink,metal,0,[0,angle,0]);
    R8.plaque(f.parent,x+sin(angle)*.079,y+1.989,z+cos(angle)*.079,title,sub,w,angle,{bg:'#214955',ink:'#f9f5df',rim:'#ddbb84'});
    for(let k of sides){
       const X=x+cos(angle)*w*.407*k,Z=z-sin(angle)*w*.407*k;
       m.panel(X,y+.876,Z,.097,1.776,.114,bronze,metal)
    }
    block(x,z,w+.119,.148,angle/rad,y-.012,y+2.52,'sign')
 }
 const atRoad=(p,d,y=0)=>[p.x+p.nx*d,p.y+y,p.z+p.nz*d];
 const crosswalks=[...legs.map(l=>l.x),5490];
 for(let j=0;j<carriage.length-1;j++){
    const p=carriage[j],r=carriage[j+1],x=.5*(p.x+r.x);
    const {m,f,far}=kits(x);
    const p0=atRoad(p,-p.a),p1=atRoad(p,p.a),q0=atRoad(r,-r.a),q1=atRoad(r,r.a);
    deck(m,p0,p1,q1,q0,road,asphalt);
    far.face(p0,p1,q1,q0,road,plain);
    const cross=crosswalks.some(v=>abs(x-v)<4.07);
    for(let e of sides){
       const a=atRoad(p,e*half),b=atRoad(r,e*half),c=atRoad(r,e*r.a),d=atRoad(p,e*p.a);
       deck(m,a,b,c,d,0xd4cdb9,stone);
       far.face(a,b,c,d,sand,plain);
       skirt(m,a,b);striping(m,c,d,0xa29381,.189,stone);
       if(!cross)striping(f,atRoad(p,e*(p.a-.237)),atRoad(r,e*(r.a-.237)),chalk,.094);
       striping(f,a,b,0x8f8579,.173,stone)
    }
    if(!cross&&j%2===0&&min(p.a,r.a)>3.13)striping(m,pt(p),interp(pt(p),pt(r),.813),0xf6da91,.103)
 }
 for(let x of crosswalks){
    const {m,f}=kits(x);
    for(let j=-4;j<=4;j++)m.panel(x,rise+.01,roadZ+j*.736,3.08,.013,.339,chalk,plain);
    for(let e of sides){
       f.panel(x+e*3.553,rise+.012,roadZ-e*1.883,.192,.015,3.219,chalk);
       f.panel(x,rise+.015,roadZ+e*3.947,3.053,.024,.295,0xc6a866,stone)
    }
 }
 strip('飞汀湾路',carriage,half*2,'street');
 for(let e of sides)strip(e<0?'飞汀湾 · 林荫外街':'飞汀湾 · 内街',carriage.map(p=>obj(atRoad(p,e*4.864))),2.771,'side');
 for(let [i,p]of junctions.entries()){
    const e=i?-1:1,x=p.x+e*5.813,z=p.z-9.06,y=q.G-.051;
    const {m,f}=kits(x);lamp(m,f,x,y,z,3.662);
    sign(p.x-e*9.574,groundY(p.x-e*9.574,p.z-11.195),p.z-11.195,'飞汀湾路  ↑','FEITING BAY   /   RIVER WALK')
 }
 for(let i=0;i<carriage.length;i+=7){
    const p=carriage[i];if(p.z>roadZ+.143||crosswalks.some(x=>abs(x-p.x)<4.142))continue;
    const {m,f}=kits(p.x);lamp(m,f,...atRoad(p,i%2?-5.948:5.948),4.916)
 }
 for(let [i,line]of [...legs.map(l=>l.pts),tie].entries()){
    const small=line===tie,x=line[0].x,h=small?2.593:3.406,{m,f,far}=kits(x);
    for(let j=1;j<line.length;j++){
       const p=line[j-1],q=line[j];
       if(!small&&j===1)continue;
       const a=[x-h,p.y,p.z],b=[x+h,p.y,p.z],c=[x+h,q.y,q.z],d=[x-h,q.y,q.z];
       deck(m,a,b,c,d,j%6?sand:0xc8b798,stone);
       far.face(a,b,c,d,sand,plain);
       for(let [u,v]of [[a,d],[b,c]]){striping(f,u,v,bronze,.192,metal);skirt(m,u,v)}
       if(j%5===2)striping(f,a,b,0x9e907e,.023,stone);
       if(!small&&j>3&&j<line.length-2&&j%5===0){
          const k=x+(j%10?-1:1)*(h+2.57),y=groundY(k,p.z);
          plant(k,y,p.z,i*61+j,8.97,0);
          lamp(m,f,x-(j%10?-1:1)*(h-.44),p.y,p.z,3.29)
       }
    }
    strip(small?'主街接驳口':'迎江花径 '+(i+1),line,h*2,'gate')
 }
 // In place of two former north rail bays, a pinned, level first
 // course and an inlaid double stripe point toward the hotel entrance.
 {
    const {leave,tap,join,woods,pts}=layout.garden;
    const {m,f,far}=kits(join.x);
    for(let i=1;i<woods.length;i++){
       const a=woods[i-1],b=woods[i],p=pt(a),r=pt(b);
       for(let e of ['e0','e1']){
          const u=a[e],v=b[e];
          deck(m,u,v,r,p,i%5?0xd0bf9f:0xbeac90,stone);
          far.face(u,v,r,p,0xb6a588,plain);
          skirt(m,u,v);striping(m,u,v,ink,.228,metal);
          striping(f,interp(u,p,.18),interp(v,r,.18),bronze,.055,metal);
          if(i<=2)rail(m,f,u,v,i,.977)
       }
       if(i%4===0)striping(f,a.e0,a.e1,grey,.032,plain);
       if(i%7===3){
          const d=i%2?'e0':'e1',side=interp(a[d],p,.109);
          lamp(m,f,...side,2.763)
       }
       if(i%4===1&&i>4&&i<woods.length-7){
          const d=i%3?'e1':'e0',loc=interp(p,a[d],2.341+.38*hash(i,621));
          plant(loc[0],groundY(loc[0],loc[2]),loc[2],751+i,6.833+hash(i,72)*2.73,0)
       }
    }
    const w=woods[6],x=w.x-5.676,z=w.z+.773;
    sign(x,groundY(x,z),z,'飞汀湾  ↑   榕湾桥  ↓','FEITING BAY   /   GROVE WALK',-.09,3.626);
    strip('榕湾桥 · 西林径',pts,4.724,'gate')
 }

 for(const b of lots){
    const {m,f,far}=kits(b.x),{at,w,d,a,y,x,z}=b,t=b.d*.5;
    block(x,z,w,d,a/rad,y-.652,y,'slab');
    for(let o of [m,far])o.panel(x,y-.31,z,w,.62,d,sand,o===m?stone:plain,0,[0,a,0]);
    // A flush threshold: the outer seam follows the exact side of the main
    // promenade even for rotated lots. A contrasting stone border frames it.
    const u=w*.5,p=pt(at(u,0,t)),r=pt(at(-u,0,t));
    const end=p=>[p[0],G,center(p[0],true).z+W-.009],s=end(r),l=end(p);
    deck(m,p,r,s,l,0xd8cbb5,stone);far.face(p,r,s,l,sand,plain);
    for(const [a,b]of [[p,l],[r,s]])skirt(m,a,b);
    const step=ceil(w/3.875);
    for(let i=1;i<step;i++)striping(f,interp(p,r,i/step),interp(l,s,i/step),grey,.027,stone);
    striping(f,interp(p,l,.083),interp(r,s,.083),bronze,.096,metal);
    // Change the joint pattern at each arcade. The central strip is warm
    // bush-hammered limestone with twin bronze inlays and slate thresholds.
    const inlay=(u,v,h)=>pt(at(u,h,t+v)),sw=b.group==='A'?5.18:3.874;
    const tone=b.group==='A'?0x526f78:b.group==='B'?0x829592:0x9d7960;
    const rectangle=(u,w,start,finish,c,mat,high=.016)=>{
       m.face(inlay(u-w*.5,start,high),inlay(u+w*.5,start,high),inlay(u+w*.5,finish,high),inlay(u-w*.5,finish,high),c,mat)
    };
    for(let e of sides){
       rectangle(e*(sw+.49),.58,0,7.91,tone,stone);
       rectangle(e*(sw+.035),.087,0,7.91,bronze,metal,.028);
       for(let n=0;n<6;n++)rectangle(e*(sw+.49),.523,1.074+n*1.122,1.143+n*1.122,0xe3d9c0,stone,.024);
       rectangle(e*(u+sw+1)*.5,u-sw-1,.368,1.772,0xb7ab96,stone);
       rectangle(e*(u+sw+1)*.5,u-sw-1,1.825,1.881,bronze,metal,.024);
       for(let j=0;j<4;j++)rectangle(e*(sw-.61),.096,2.403+j*.467,2.726+j*.467,0x687775,stone,.025);
       const X=b.at(e*(sw+2.633),.01,t+3.274);
       lamp(m,f,X.x,y,X.z,2.921);
       if(b.group==='A'){
          salon(b,e*19.161,31+e);
          salon(b,e*40.691,18+e)
       }else salon(b,e*(w*.328),33+b.index*7+e+(b.group==='C'?33:0))
    }
    for(let j=0;j<5;j++)rectangle(0,sw*1.975,2.226+j*.44,2.263+j*.44,0xb5a58c,stone,.02);
    const X=at(0,.015,t+4.03);
    rooms.push({x:X.x,y,z:X.z,w:sw,a});

    strip(b.id+' 入口',b.path,4.82,'door')
 }

 strip('飞汀湾 · 海棠商廊',upper,W*2,'walk');
 strip('澜江 · 南岸绿道',lower,D*2,'cycle');
 const upperAt=(p,d=0)=>[p.x,G,p.uz+d],lowerAt=(p,d=0)=>[p.x,H,p.lz+d];
 const rampAt=(p,d=0)=>[p.x,p.ry,p.rz+d];
 const stairNorth=center(split,false).z+D,stairSouth=center(split,true).z-W;
 const stairFoot=stairNorth+1.22,stairHead=stairSouth-1.31;
 const stairRun=stairHead-stairFoot;
 function rampEnd(x){return ramps.some(r=>min(abs(x-r.a),abs(x-r.b))<6.2)}
 for(let j=0;j<rows.length-1;j++){
    const p=rows[j],q=rows[j+1],x=(p.x+q.x)*.5,{m,f,far}=kits(x);
    const a=upperAt(p,-W),b=upperAt(q,-W),c=upperAt(q,W),d=upperAt(p,W);
    const e=lowerAt(p,D),g=lowerAt(q,D),h=lowerAt(q,-D),k=lowerAt(p,-D);
    const near=abs(x-split),stairs=near<steps,landing=near<berth,entry=rampEnd(x);
    deck(m,a,d,c,b,j%6?0xcabca7:0xbaa993);
    const course=(l,r,color)=>{
       const u=t=>up(upperAt(p,t),.009),v=t=>up(upperAt(q,t),.009);
       m.face(u(l),v(l),v(r),u(r),color,stone)
    };
    course(-W,-2.339,j%4?0x928d7e:0x8f9084);
    course(2.14,W,j%6?0xafa698:0xa09784);
    for(let off of [-2.331,-2.153,2.129,2.338])
       striping(f,upperAt(p,off),upperAt(q,off),off<0?bronze:0x666d67,.056,metal,.021);
    if(j%3===1)striping(f,upperAt(p,-W),upperAt(p,-2.433),0x847760,.036,stone,.024);
    striping(m,a,b,bronze,.163,metal);striping(f,d,c,0x918876,.146,stone);
    skirt(m,d,c);
    for(const t of sides){
       const u=lowerAt(p,1.929*t),v=lowerAt(q,1.929*t);
       deck(m,u,v,lowerAt(q,D*t),lowerAt(p,D*t),t<0?0xdecfb8:0xbcb59f);
       striping(f,u,v,chalk,.09)
    }
    deck(m,lowerAt(p,-1.929),lowerAt(q,-1.929),lowerAt(q,1.929),lowerAt(p,1.929),0x518079,asphalt);
    if(j%2===1)striping(f,lowerAt(p),lowerAt(q),0xf6e2ad,.073);
    if(j%4===1){striping(f,a,d,0x877766,.033);striping(f,k,lowerAt(p,-1.929),grey,.032)}
    if(!landing){
       skirt(m,k,h,0xa28d79);rail(m,f,k,h,j);
       wall(m,up(k,-.089),up(h,-.089),.082,bronze,metal)
    }
    const slope=(a,b,c,d)=>{
       deck(m,a,b,c,d,0x91a76c,grass,false);
       far.face(a,b,c,d,0x78985d,plain);drifts(a,b,c,d,j)
    };
    if(p.ramp&&p.ramp===q.ramp){
       const r=p.ramp,u=rampAt(p,-U),v=rampAt(q,-U),w=rampAt(q,U),t=rampAt(p,U);
       if(span(e,u)>.01||span(g,v)>.01)slope(e,g,v,u);
       if(span(t,a)>.01||span(w,b)>.01)slope(t,w,b,a);
       deck(m,u,v,w,t,0xd9bb93,wood);
       far.face(u,v,w,t,0xc9ae88,plain);
       if(!entry){
          rail(m,f,u,v,j);rail(m,f,t,w,j+1)
       }else{
          striping(m,u,v,chalk,.163);striping(m,t,w,chalk,.163)
       }
       if(min(abs(x-r.a),abs(x-r.b))>8.41){
          if(abs(p.ry-H)>1.05)rail(m,f,e,g,j+2,.963);
          if(abs(p.ry-G)>1.05)rail(m,f,a,b,j+1)
       }
       if(j%2===0)striping(f,u,t,0x92775f,.034)
    }else if(!stairs){
       slope(e,g,b,a);
       if(!entry){rail(m,f,a,b,j);rail(m,f,e,g,j+1,.964)}
       for(const t of [p,q]){
          if(!t.ramp)continue;
          const foot=lowerAt(t,D),head=upperAt(t,-W),third=abs(t.x-t.ramp.a)<.002?rampAt(t,U):rampAt(t,-U);
          m.face(foot,head,third,foot,0x99907c,rock);
          far.face(foot,head,third,foot,0x99907c,plain)
       }
    }else{
       far.face(e,g,b,a,sand,plain)
    }
    far.face(a,d,c,b,0xd2c6b5,plain);
    far.face(e,g,h,k,0xbbb29e,plain);
    far.face(lowerAt(p,-1.89),lowerAt(q,-1.89),lowerAt(q,1.89),lowerAt(p,1.89),0x649186,plain);
    if(!landing)skirt(far,k,h,0x9e8778,plain)
 }
 // Close both ends of the planted embankment against the natural hillside.
 // The outer seam and diagonals follow the four-metre ground survey. A
 // terrace is filled earth, without an underside a player could enter.
 const returns=[];
 for(const [p,slice]of [[rows[0],[5079,5076,5072,5068]],[rows.at(-1),[5790,5792,5796,5800]]]){
    const {m,far}=kits(p.x),edge=slice.at(-1);
    const low=p.lz+D,high=p.uz-W,top=z=>L(H,G,clamp((z-low)/(high-low),0,1));
    const end=p.uz+W,start=p.lz-D,cuts=[start,low,high,end];
    for(let z=ceil(start/4)*4;z<end;z+=4)cuts.push(z);
    cuts.sort((a,b)=>a-b);
    const run=slice.map(x=>cuts.map(z=>{
       const y=groundY(x,z)+.071,t=(x-p.x)/(edge-p.x);
       return [x,max(y,L(top(z),groundY(edge,z)+.071,t)),z]
    }));
    for(let j=1;j<run.length;j++)for(let k=1;k<cuts.length;k++){
       const a=run[j-1][k-1],b=run[j-1][k],c=run[j][k],d=run[j][k-1];
       const put=(u,v,w,t)=>{
          deck(m,u,v,w,t,0x91a76c,grass);far.face(u,v,w,t,0x779559,plain)
       };
       if(edge>p.x)put(a,b,c,d);else put(b,c,d,a);
       if(k===1||k===cuts.length-1){
          const [u,v]=k===1?[a,d]:[b,c];
          skirt(m,u,v);skirt(far,u,v,grey,plain)
       }
    }
    for(let k=1;k<cuts.length;k++)if(cuts[k-1]>low&&cuts[k]<high){
       returns.push(run.map(row=>obj(interp(row[k-1],row[k],.5))))
    }
 }
 // Aprons, flush landings, and broad tidal steps. The stairs are individually
 // solid and can be walked at full pace in either direction.
 {
    const {m,f}=kits(split),n=84,dY=(G-H)/n,dZ=(stairRun-4*1.277)/n;
    const midX=split,x0=split-steps,x1=split+steps;
    const line=[center(split,false),{x:split,y:H,z:stairNorth}];
    const cap=(z,y,top)=>{
       const X=x=>[x,y,center(x,top).z+(top?-W:D)];
       for(const e of sides){
          const x=split+steps*e;deck(m,X(split),X(x),[x,y,z],[split,y,z],sand)
       }
    };
    cap(stairFoot,H,false);cap(stairHead,G,true);
    let last=stairFoot;const bars=[];
    for(let i=1;i<=n;i++){
       const z=last,y=H+i*dY,w=dZ+(i%17===0?1.277:0),next=z+w;
       const a=[x0,y,z],b=[x1,y,z],c=[x1,y,next],d=[x0,y,next];
       m.face(a,b,c,d,i%17?sand:chalk,stone);wall(m,a,b,dY+.019,sand,stone);
       block(midX,(z+next)/2,steps*2,w+.004,0,y-.34,y,'slab');
       striping(f,a,b,bronze,.052,metal,.006);
       if(i%4===0)wall(f,up(a,-.07),up(b,-.07),.034,amber,lit);
       for(let k of [a,b])wall(m,k,offset(k,w),2.217,grey);
       if((i-1)%4===0||i===n)bars.push([0,y,z]);
       line.push({x:split,y,z:(z+next)*.5});last=next
    }
    bars.push([0,G,stairHead]);
    for(let j=1;j<bars.length;j++)for(let t of [-steps+.12,-1.873,1.873,steps-.12]){
       const p=shift(bars[j-1],split+t,0,0),r=shift(bars[j],split+t,0,0);
       rail(m,f,p,r,j,1.024)
    }
    line.push({x:split,y:G,z:stairHead},center(split,true));stairs.push(line);
    strip('观潮埠 · 看江大阶',line,steps*2,'stairs')
 }
 for(let [i,r]of ramps.entries()){
    r.pts=[center(r.a,false),...r.path,center(r.b,true)];
    strip('飞汀湾 · '+(i?'东':'西')+'花坡',r.pts,U*2,'ramp')
 }
 // The low quay retains the original grass toe. Trees on alternate sides leave
 // both a clear pedestrian route and an unbroken view from the upper boulevard.
 for(let i=0,x=5089;x<hi-5;i++,x+=14.182){
    const p=center(x,false),v=center(x,true),{m,f}=kits(x);
    const near=abs(x-split)<berth+5;
    if(!rampEnd(x)&&!near){
       if(i%3!==1)plant(x,H,p.z+D-1.235,321+i,6.591,.732);
       else lamp(m,f,x,H,p.z+D-1.211,3.21)
    }
    const safe=!planted.some(t=>abs(t.x-x)<4.572)&&!rampEnd(x)&&abs(x-split)>11&&!legs.some(l=>abs(l.x-x)<6.2)&&!lots.some(b=>abs(x-b.axis.x)<5.631);
    if(!safe)continue;
    if(i%3===0)plant(x,G,v.z-W+1.198,420+i,6.976,.709);
    else if(i%3===1)lamp(m,f,x,G,v.z-W+.61,4.023)
 }
 for(let i=0,x=5093;x<hi-6;i++,x+=18.783){
    const r=rows.reduce((a,b)=>abs(x-a.x)<abs(x-b.x)?a:b);
    const low=r.lz+D,high=r.uz-W;
    if(abs(r.x-split)<steps+6.82||rampEnd(r.x))continue;
    const right=!r.ramp||high-r.rz>r.rz-low;
    const a=right?(r.ramp?r.rz+U:low):low,b=right?high:r.rz-U;
    const h=right?(r.ramp?r.ry:H):H,k=right?G:r.ry;
    const t=.318+.394*hash(i,173);
    if(b-a>9.451)plant(r.x,L(h,k,t),L(a,b,t),137+i,6.352+2.1*hash(i,344),0)
 }

 // River room. The cantilever stays entirely on the surveyed shore; no
 // decorative pier is inserted into the pilot's channel or the shipping lane.
 const landing={x:split,y:H,z:center(split,false).z-D-3.473};
 const lookout=(seat,direction,title,scope=false)=>{
    const s={kind:'lakeRest100',title,zoom:scope?1:0};
    s.buttons=[['KeyC',()=>s.zoom?'看全景':'望远',()=>s.zoom=1-s.zoom],
       ['Space','留影',()=>Trips.snapshot(title),'main'],['KeyE',scope?'离开':'起身',()=>Trips.leave()]];
    s.tick=(dt,j)=>{
       s.pan+=dt*j.h;s.tilt=clamp(s.tilt+dt*j.v,-1.127,.89);
       Trips.status(title,'拖动环顾澜江 · C 调焦 · 空格留影')
    };
    s.lens=()=>Trips.camera(seat.x,seat.y+(scope?1.687:1.422),seat.z,direction+s.pan,s.tilt-.065,s.zoom?24:63);
    return Trips.begin(s)
 };
 {
    const {m,f,far}=kits(split),coverRoof=Skins10.create(0,0,0,.241);
    const quay=(x,k=1)=>{
       const p=center(x,false),t=(x-split)/berth;
       const depth=9.513*max(0,1-t**4)**.58;
       return [x,H,p.z-D-depth*k]
    };
    // A convex rim with high-grip strips and warm, recessed guide lighting.
    for(let j=0;j<rows.length-1;j++){
       const a=rows[j],b=rows[j+1];
       if(a.x<split-berth||b.x>split+berth)continue;
       const p=quay(a.x),r=quay(b.x),v=quay(a.x,0),w=quay(b.x,0);
       if(span(p,v)<.04)deck(m,v,w,r,p,0xc5996b,wood);
       else deck(m,p,v,w,r,0xc5996b,wood);
       far.face(p,v,w,r,0xc09b74,plain);
       skirt(m,p,r,ink,rock);skirt(far,p,r,ink,plain);rail(m,f,p,r,j,1.119);
       striping(f,p,r,bronze,.26,metal);striping(f,p,v,0x986f55,.052,wood);
       const floor=groundY(p[0],p[2])-.367;
       m.panel(p[0],(floor+H)*.5-.141,p[2],.388,H-floor-.173,.441,ink,metal);
       wall(m,up(p,-.283),up(r,-.283),.078,amber,lit);
       block(p[0],p[2],.38,.404,0,floor,H-.018,'pier')
    }
    for(const e of sides){
       const x0=split+e*10.89,z0=landing.z-.115;
       const roof=(u,v)=>{
          const d=.5+.5*cos(PI*u/6.209);
          return [x0+u,H+3.625+d*.938+v*.091+.054*e*u,z0+v*(2.139+.521*d)]
       };
       for(let i=0;i<16;i++){
          const t=-6.209+i*12.418/16,k=t+12.418/16;
          const a=roof(t,1),b=roof(k,1),c=roof(k,-1),d=roof(t,-1);
          m.face(a,b,c,d,chalk,metal);far.face(a,b,c,d,chalk,plain);coverRoof(a,b,c,d);
          m.face(up(a,-.21),up(b,-.21),up(c,-.21),up(d,-.21),0xc29461,wood);
          for(let [p,q]of [[a,b],[d,c]]){
             wall(m,p,q,.228,ink,metal);wall(f,up(p,-.166),up(q,-.166),.046,amber,lit)
          }
          striping(f,up(a,-.24),up(d,-.24),0x77553e,.067,oak,0);
          if(!i)wall(m,a,d,.225,ink,metal);if(i===15)wall(m,b,c,.225,ink,metal)
       }
       for(let s of sides){
          const x=x0+4.624*s,z=z0+.177;
          m.pole([x,H,z],[x,H+2.634,z],.134,ink,metal,10);
          for(let t of sides)m.pole([x,H+2.352,z],up(roof(s*4.624,t*.87),-.091),.107,bronze,metal,8);
          block(x,z,.284,.278,0,H-.071,H+2.637,'post');
          const X=x0+s*1.997,w=3.237,Z=z0+.712;
          m.panel(X,H+.233,Z,w,.452,.713,0xb8b2a2,stone);
          for(let j=0;j<6;j++)f.panel(X,H+.488,Z+(j-2.5)*.119,w+.08,.062,.106,0xb88a57,oak);
          for(let j=0;j<3;j++)m.panel(X,H+.637+j*.148,Z+.357+j*.022,w,.117,.071,0xab754b,wood);
          for(let t of sides){
             f.panel(X+t*w*.414,H+.735,Z+.357,.056,.534,.093,ink,metal);
             f.panel(X+t*w*.414,H+.694,Z+.077,.081,.061,.534,bronze,metal)
          }
          f.panel(X,H+.192,Z-.363,w*.881,.044,.029,amber,lit);
          block(X,Z,w+.076,.83,0,H-.06,H+1.029,'bench');
          const p={x:X,y:H,z:Z};seats.push(p);
          R8.action(X,H,Z-.855,1.704,'飞汀湾 · 坐下看江',()=>lookout(p,-.248,'飞汀湾 · 檐下江风'),()=>!state.travel&&abs(P.y-H)<1,-.31)
       }
       const [x,y,z]=quay(split+e*2.096,.867),a=e<0?-1.383:.939;
       const axis=(t,h=0)=>[x+sin(a)*t,y+1.536+h,z-cos(a)*t];
       m.disc(x,y+.062,z,.268,.143,bronze,metal,14);
       m.disc(x,y+.669,z,.075,1.314,ink,metal,12);
       m.disc(x,y+1.321,z,.17,.284,bronze,metal,12);
       m.pole(axis(-.19),axis(.233),.142,0xe7dac7,metal,16);
       f.pole(axis(.227),axis(.269),.149,ink,metal,16);
       f.pole(axis(-.266),axis(-.188),.073,bronze,metal,12);
       block(x,z,.442,.451,0,H-.061,H+1.697,'post');
       const at={x,y,z},title=e<0?'远眺 · 澜心洲':'远眺 · 澜江口';
       views.push(at);
       R8.action(x,H,z+.669,1.93,'望远镜 · '+(e<0?'澜心洲':'澜江口'),()=>lookout(at,a,title,true),()=>!state.travel&&abs(P.y-H)<1,.487)
    }
    sign(split-16.484,H,landing.z+2.254,'飞汀湾 · 观潮埠','FEITING BAY   /   LOOKOUT',0,3.736);
    const walk=[center(split,false),landing];
    strip('观潮埠 · 江景露台',walk,6.744,'view');
    Trips.point('sqWalk10','飞汀湾 · 观潮埠',landing.x,H,landing.z,0,-.115,'从南岸绿道走上临水木台。坐在檐下听风，或借两座望远镜向上游的澜心洲和下游江口眺望。',3.7)
 }
 for(const [x,w]of [[5164,2.613],[5303,4.014],[5394,2.929],[5499,2.459],[5650,3.775],[5767,2.972]]){
    const p=center(x,true),z=p.z+W+3.861;
    if(!lots.some(b=>abs(x-b.x)<b.w*.5+7.03))plant(x,groundY(x,z),z,floor(x),8.433,0)
 }
 // Foot paths for on-device itinerary generation. Start on the existing
 // crossroads, follow the actual curved sidewalk and join the correct door.
 const along=(line,a,b)=>{
    const p=line.filter(p=>p.x>min(a,b)+.03&&p.x<max(a,b)-.03);
    return a<b?p:p.reverse()
 };
 function feeder(x){
    const gate=x<5490?0:1,p=junctions[gate],r=p.r,e=gate?1:-1;
    const j=x<5444?0:x<5590?1:2,leg=legs[j];
    const path=[{x:p.x,y:q.G,z:-869},{x:p.x,y:q.G,z:-878}];
    const X=p.x+e*4.864;
    path.push({x:X,y:r.grade(-881),z:-881});
    for(const z of r.points(p.z,-882).reverse())path.push({x:X+r.bend(z),y:r.grade(z),z});
    const near=(gate?carriage.slice().reverse():carriage).map(p=>obj(atRoad(p,-4.864)));
    for(const p of near){
       if((p.x-leg.x)*e<.01)break;
       if(span(pt(path.at(-1)),pt(p))>.03)path.push(p)
    }
    path.push({x:leg.x,y:rise,z:roadZ-4.864},...leg.pts.slice().reverse());
    return {gate,pts:path,end:leg.pts[0]}
 }
 for(const b of lots){
    const {gate,pts,end}=feeder(b.axis.x);
    pts.push(...along(upper,end.x,b.axis.x),b.axis,b.entry);
    links.push({id:b.id,gate,pts})
 }
 {
    const {gate,pts,end}=feeder(5444);
    pts.push(...along(upper,end.x,split),...stairs[0].slice().reverse(),landing);
    links.push({id:'sqWalk10',gate,pts})
 }
 flora.finish();
 for(const kit of parts.values()){
    kit.m.end();kit.f.end();kit.far.end();
    if(kit.sprays)kit.sprays.finish(kit.m.parent,'花汀 · 簕杜鹃与林下蕨',petals)
 }
 const shades={walk:'#d5bb94',cycle:'#78babc',stairs:'#d6a763',door:'#ead9b2',ramp:'#e2ca99',gate:'#dbc49d',view:'#bc8969',street:'#9eaaae',side:'#d2c6ac'};
 const sections=[];
 for(const r of roads)for(let j=0;j<r.pts.length-1;j+=31){
    const line=r.pts.slice(j,j+32),p=line[line.length>>1];
    sections.push({x:p.x,z:p.z,r:max(...line.map(a=>span(pt(a),pt(p))))+r.width,
       width:r.width,tone:shades[r.style],line:line.map(p=>[p.x,p.z])})
 }
 function map(path,rect,inView){
    for(let s of sections)if(inView(s.x,s.z,s.r))path(s.line,s.width,s.tone);
    for(let b of lots)if(inView(b.x,b.z,b.w*.6)){
       rect(b.x,b.z,b.w,b.d,b.group==='A'?'#488490':'#9a7961',b.a/rad);
       rect(b.x,b.z,b.w-4,b.d-4,b.group==='C'?'#e9bd86':'#d9d9bc',b.a/rad)
    }
 }
 return {...layout,root,returns,links,roads,walks,trees,lights,cuttings,rooms,seats,views,stairs,landing,tyre,pathY,map,reserved,avoid:reserved}
})();
partial9.estuaryTown=EstuaryTown10;
