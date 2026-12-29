// Street blocks. Door sills, kerbs, numbered lots and the street network keep
// their surveyed levels. A lane belongs to the two shops that actually share it.
const TownBlocks10=(()=>{
 'use strict';
 const {max,min,floor,abs,ceil,hypot}=Math;
 const walk=1.61,front=1.73,entry=3.265;
 const stats={plots:0,blocks:0,lanes:0,steps:0,arcades:0,portals:0,patios:0,beds:0,solids:0,rails:0,seats:0,aprons:0,plazas:0};
 const colours=[
 // limestone, precast edge, joinery, soffit, paving, shadow
 [0xe3e1d8,0xc5c5bd,0x45606a,0xc9bca6,0xc4c2b8,0x646e6c],
 [0xf1ece3,0xded8c9,0x626f6e,0xe0d1b9,0xd2cabd,0x7f827b],
 [0xdaddd8,0xc3c8c3,0x40625e,0xcec8b5,0xb6bdb9,0x667973],
 [0xdddeda,0xbcc6cd,0x304956,0xc6c4b7,0xc3c7c7,0x64737b],
 [0xe9e5dc,0xccc5ba,0x776e60,0xd4bfa2,0xcac2b7,0x82796a]
 ];
 const local=(b,u,v)=>[b.x+b.c*u+b.s*v,b.z-b.s*u+b.c*v];
 const boxAt=(b,u,v,w,d)=>{
   const [x,z]=local(b,u,v);return {x,z,rx:(b.c?w:d)*.5,rz:(b.c?d:w)*.5}
 };
 const gap=(p,t)=>max(abs(p.x-t.x)-p.rx-t.rx,abs(p.z-t.z)-p.rz-t.rz);
 const level=b=>b.G+.018;
 const mix=(a,b,t)=>a+(b-a)*t;
 const lift=(a,y)=>[a[0],y,a[2]];
 function site(q,r,skip,other,clearance=.21){
   if(q.mall&&(GalleriaPlan10.reserved(q,r.x,r.z,r.rx,r.rz,clearance)||SlowStreets10.reserved(q,r.x,r.z,r.rx,r.rz,clearance)))return false;
   for(const s of q.streets){
     const h=s.orientation,j=h?r.x:r.z,k=h?r.z:r.x,l=h?r.rx:r.rz;
     const lo=max(s.a,j-l-.17),hi=min(s.b,j+l+.17);
     const limit=(h?r.rz:r.rx)+.5*s.width+clearance;
     if(lo>hi||abs(k-s.cross)>limit+12)continue;
     const n=1+ceil((hi-lo)/1.65);
     for(let i=0;i<=n;i++){
       if(abs(k-s.cross-s.bend(mix(lo,hi,i/n)))<limit)return false
     }
   }
   for(const p of q.buildings){
     if(p!==skip&&p!==other&&(gap(p,r)<.24||gap(p.aw,r)<.48))return false
   }
   for(const p of q.parks)if(abs(p.x-r.x)<9.13+r.rx&&abs(p.z-r.z)<9.13+r.rz)return false;
   for(const p of q.centres)if(abs(p.x-r.x)<29.35+r.rx&&abs(p.z-r.z)<24.35+r.rz)return false;
   for(const p of [q.ravine,q.sideSquare,q.eastCourt])if(p&&gap(p,r)<.45)return false;
   if(typeof Elevated10!=='undefined'&&!Elevated10.lotFits(q,r))return false;
   for(const [x,z] of q.trees)if(abs(x-r.x)<1.095+r.rx&&abs(z-r.z)<1.095+r.rz)return false;
   for(const [x,z] of q.lights)if(abs(x-r.x)<.71+r.rx&&abs(z-r.z)<.71+r.rz)return false;
   return true
 }
 function survey(q){
   const groups=new Map(),routes=[],parcels=[];
   for(const b of q.buildings){
     const id=floor((b.x-q.x)/q.sx)*37+floor((b.z-q.z)/q.sz);
     if(!groups.has(id))groups.set(id,[]);
     const key=(q.style+q.index*3+abs(id)*7)%colours.length;
     const p={b,id,tone:colours[key],sides:new Map(),links:[]};
     parcels.push(p);groups.get(id).push(p)
   }
   for(const list of groups.values()){
     const candidates=[];
     for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
       let P=list[i],Q=list[j],A=P.b,B=Q.b;
       const X=abs(A.x-B.x)-A.rx-B.rx,Z=abs(A.z-B.z)-A.rz-B.rz;
       const h=X>=Z,l=max(X,Z)-2*walk;
       if(l<1.48)continue;
       if(h?A.x>B.x:A.z>B.z){[P,Q]=[Q,P];[A,B]=[B,A]}
       const ia=h?A.x+A.rx:A.z+A.rz,ib=h?B.x-B.rx:B.z-B.rz;
       const pa=h?A.z:A.x,pb=h?B.z:B.x,ra=h?A.rz:A.rx,rb=h?B.rz:B.rx;
       const row=A.c===B.c&&A.s===B.s;
       const a=ia+walk,b=ib-walk,lo=max(pa-ra,pb-rb),hi=min(pa+ra,pb+rb);
       const sign=h?A.c:A.s,delta=abs(level(A)-level(B)),ratio=delta/l;
       const score=hypot(l,max(0,lo-hi))+delta*1.8-(row?13:hi-lo>7?5:0);
       candidates.push({P,Q,A,B,a,b,h,l,lo,hi,pa,pb,ra,rb,row,sign,delta,ratio,score})
     }
     for(const c of candidates.sort((a,b)=>a.score-b.score)){
       const {P,Q,A,B,a,b,h,l,lo,hi,pa,pb,ra,rb,row,sign,ratio}=c;
       if(P.links.length>=2||Q.links.length>=2)continue;
       if(P.links.some(p=>Q.links.includes(p)))continue;
       const opening=hi-lo;
       const wide=opening>6.4&&!row;
       // The shared rear court can span most of a bay. At the corner the
       // roof narrows and the lane skews to meet the actual adjacent wall.
       const width=row?3.81:wide?min(opening-1.2,6.6+(A.code%4)*1.61):
          max(2.19,min(4.57,opening-.36));
       const mid=(lo+hi)*.5;
       const ea=row?pa+sign*(ra+front-width*.5):clamp(mid,pa-ra+width*.5+.09,pa+ra-width*.5-.09);
       const eb=row?pb+sign*(rb+front-width*.5):clamp(mid,pb-rb+width*.5+.09,pb+rb-width*.5-.09);
       const skew=abs(eb-ea)/l;
       if(skew>1.83||ratio>.662)continue;
       const rx=l*.5,rz=(width+abs(eb-ea))*.5;
       const region=h?{x:(a+b)/2,z:(ea+eb)/2,rx,rz}:{x:(ea+eb)/2,z:(a+b)/2,rx:rz,rz:rx};
       if(!site(q,region,A,B)||routes.some(r=>gap(r.region,region)<.14))continue;
       let good=true;
       for(const [p,j,t,v] of [[P,1,ea,pa],[Q,-1,eb,pb]]){
          const b=p.b,back=(h?b.s:b.c)*j===-1,k=(h?b.c:-b.s)*j;
          const u=back?(h?-b.s:b.c)*(t-v):0;
          const side=back?(u<0?-1:1):k;
          const span=boxAt(b,side*(b.w+walk*.5),.5*front,walk,2*b.d+front);
          if(!side||!site(q,span,b)){good=false;break}
          if(back&&!site(q,boxAt(b,0,-b.d-.5*walk,2*(b.w+walk),walk),b)){good=false;break}
          if(!c.ends)c.ends=[];
          c.ends.push({p,side,back,u,v:(h?b.c:b.s)*(t-v)})
       }
       if(!good)continue;
       for(const {p,side,back,v} of c.ends){
          if(!p.sides.has(side))p.sides.set(side,[]);
          if(back)p.back=true;else p.sides.get(side).push(v)
       }
       P.links.push(Q);Q.links.push(P);
       Object.assign(c,{width,ea,eb,region,skew});routes.push(c)
     }
   }
   return {groups,parcels,routes}
 }
 // Survey end.
 // Form the toe of each terrace only at existing terrain vertices. Extend
 // the exact lane gradient through the high end, otherwise interpolation of
 // the 4 m mesh can make a hump in the middle of a short rising alley.
 const plans=new WeakMap();
 function layout(q){
   const plan=survey(q);
   for(const p of plan.parcels){
     const b=p.b;
     p.wings=[];
     for(const sign of [-1,1]){
       const connected=p.sides.has(sign);
       const seed=(b.code+7*b.form+(sign<0?2:5))%7;
       const end=connected?b.w+walk:b.w-[1.67,2.26,.63,3.05,.42,1.06,2.12][seed];
       const aim=min(b.dist-b.d-.32,[3.36,3.89,2.54,4.18,2.79,3.15,3.54][seed]);
       const outer=connected?b.w-.46:end;
       let depth=2.03;
       for(const d of [aim,3.03,2.62,2.31,2.03]){
          if(d>aim+.001)continue;
          const test=boxAt(b,sign*(outer+entry)*.5,b.d+d*.5,outer-entry,d);
          if(site(q,test,b)){depth=d;break}
       }
       const patio=seed===0||seed===3||b.peak;
       const w={sign,connected,seed,end,outer,depth,patio};
       const pond=(sign<0)===(b.index%2===1);
       const dx=sign*(6.94+(b.form%4)*1.28),span=3.77+.333*(b.kind%4);
       if(pond&&b.dist-b.d>depth+2.43&&abs(dx)+span*.5<outer-.18){
         const site0=boxAt(b,dx,b.d+depth+.65,span,1.32);
         if(site(q,site0,b,null,.76)){
           const tree=b.dist-b.d>depth+4.12&&b.code%3!==0;
           w.bed={u:dx,w:span,tree,site:site0}
         }
       }
       w.apron=apronPlan(q,b,w);
       p.wings.push(w)
     }
   }
   return plan
 }
 function formation(q,change){
   const plan=layout(q);plans.set(q,plan);
   function cut(r,top){
      change(r.x,r.z,r.rx+.04,r.rz+.04,(x,z,prev)=>min(prev,top(x,z)-q.G+.112))
   }
   for(const p of plan.parcels){
      const b=p.b;
      const low=()=>level(b)-.105;
      for(const {sign,end,depth,bed,apron} of p.wings){
         cut(boxAt(b,sign*(entry+end)*.5,b.d+front*.5,end-entry,front),low);
         if(depth>front)cut(boxAt(b,sign*(entry+min(end,b.w))*.5,b.d+.5*(front+depth),min(end,b.w)-entry,depth-front),low);
         if(apron){
            const r=apron.whole;
            const h=level(b),rise=b.kerb+.009-h,span=b.dist-b.d-front-.796;
            change(r.x,r.z,r.rx+.041,r.rz+.041,(x,z,prev)=>{
               const t=((x-b.x)*b.s+(z-b.z)*b.c-b.d-front)/span;
               const y=h+rise*max(0,min(t,1.07));
               return min(prev,y-q.G+.031)
            })
         }
         if(bed)cut(bed.site,low);
         if(p.sides.has(sign))cut(boxAt(b,sign*(b.w+walk*.5),0,walk,2*b.d),low)
      }
      if(p.back)cut(boxAt(b,0,-b.d-walk*.5,2*(b.w+walk),walk),low)
   }
   for(const {A,B,h,a,l,region} of plan.routes){
     const low=min(level(A),level(B)),rise=B.G-A.G;
     cut(region,(x,z)=>max(low,level(A)+((h?x:z)-a)/l*rise)-.161)
   }
 }
 // The load-bearing ground floor follows the actual folded perimeter. The
 // skirt is inset by the depth of the outer wall, not a rectangular raft.
 function plinth(b,ring,m){
    const tint=colours[(b.town.style+b.form)%5][5];
    const h=b.F-.016;
    for(let i=0;i<ring.length;i++){
       const a=b.at(...ring[i]),d=b.at(...ring[(i+1)%ring.length]);
       const y=min(h-.71,groundY(a.x,a.z)-.19,groundY(d.x,d.z)-.19);
       const A=[a.x,y,a.z],D=[d.x,y,d.z];
       if(b.hand>0)m.face(A,D,lift(D,h),lift(A,h),tint);
       else m.face(D,A,lift(A,h),lift(D,h),tint)
    }
 }
 const tile=(x,z)=>floor(x/64)*1024+floor(z/64);
 const grid=new Map();
 // Editable construction details use one packed coordinate stream per
 // neighbourhood. Only the visible portion occupies instance buffers.
 function piece(mode,x,y,z,w,h,d,co,angle=0){
    const key=tile(x,z);
    let list=grid.get(key);
    if(!list)grid.set(key,list=[]);
    list.push(mode,x,y,z,w,h,d,co,angle)
 }
 let selected;
 function pools(){
    const group=new T.Group();group.name='连廊 · 檐下构造与内庭树池';world.add(group);
    const sets=[],mat=new T.MeshPhongMaterial({color:0xffffff,specular:0x292c2d,shininess:11});
    function stream(g,m,n,name,shadow){
       const o=new T.InstancedMesh(g,m,n);o.name=name;
       o.setColorAt(0,new T.Color());o.castShadow=shadow;o.receiveShadow=true;
       o.frustumCulled=false;o.count=0;
       o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor.setUsage(T.DynamicDrawUsage);
       group.add(o);sets.push({o,cap:n,fill:0,update:packScene9.selected(o)})
    }
    stream(boxG,mat,1536,'檐下 · 金属与预制面板',true);
    const shrub=Canopy10.crag[1],tree=Canopy10.bodies[2];
    stream(shrub.near,Canopy10.leaf,128,'银叶地被',false);
    stream(shrub.mid,Canopy10.leaf,384,'银叶地被 · 远',false);
    stream(tree.mid,Canopy10.leaf,48,'小叶行道树',true);
    stream(Canopy10.rimStem(tree.timber),Canopy10.bark,48,'树池 · 根干',true);
    stream(tree.near,Canopy10.leaf,4,'小叶行道树 · 近',true);
    stream(Canopy10.rimStem(tree.wood),Canopy10.bark,4,'树池 · 根干 · 近',true);
    const v=new V(),t=new T.Matrix4(),ink=new T.Color();
    let serial=1;
    for(const [id,list] of grid){
       grid.set(id,{data:new Float32Array(list),first:serial});
       serial+=list.length/9
    }
    function put(k,id,col){
       const b=sets[k];
       if(b.fill>=b.cap)return;
       const slot=b.fill++;
       if(b.update.set(slot,id)){
         b.o.setMatrixAt(slot,t);b.o.setColorAt(slot,ink.setHex(col))
       }
    }
    return (cam,quality)=>{
       for(const b of sets)b.fill=0;
       const {x,y,z}=cam.position;
       const a=floor(x/64),b=floor(z/64),range=quality===0?.77:1;
       const extent=ceil(201*range/64);
       for(let i=a-extent;i<=a+extent;i++)for(let j=b-extent;j<=b+extent;j++){
         const cell=grid.get(i*1024+j);if(!cell)continue;
         const {data:r,first}=cell;
         const d=((i+.5)*64-x)**2+((j+.5)*64-z)**2;
         if(d>(201*range+46)**2)continue;
         for(let k=0;k<r.length;k+=9){
            const mode=r[k],X=r[k+1],Y=r[k+2],Z=r[k+3];
            const distance=(X-x)**2+(Y-y)**2+(Z-z)**2;
            if(distance>((mode===0?84:mode===1?118:201)*range)**2)continue;
            const id=first+k/9;
            t.makeRotationY(r[k+8]).scale(v.set(r[k+4],r[k+5],r[k+6])).setPosition(X,Y,Z);
            if(mode===0)put(0,id,r[k+7]);
            else if(mode===1)put(distance<34**2?1:2,id,r[k+7]);
            else{
              const n=distance<19**2&&sets[5].fill<4?5:3;
              put(n,id,r[k+7]);put(n+1,id,0xd4c5b8)
            }
         }
       }
       let visible=false;
       for(const b of sets){b.update.flush(b.fill);if(b.fill)visible=true}
       group.visible=visible
    }
 }
 function refresh(cam,quality){
   if(!selected)selected=pools();
   selected(cam,quality)
 }
 detailCallbacks.push(refresh);
 function solid(rect,y,top,kind){
    stats.solids++;
    return block(rect.x,rect.z,2*rect.rx,2*rect.rz,0,y,top,kind)
 }
 function flat(m,r,y,col,style=-1,lit=0){
    m.horizontal(r.x,y,r.z,2*r.rx,2*r.rz,col,style,lit)
 }
 function corners(r,y){
   const {x,z,rx:u,rz:v}=r;
   return [[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v]]
 }
 function foot(r,y,deep=.26){
    let low=y-deep;
    for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
       low=min(low,groundY(r.x+r.rx*dx,r.z+r.rz*dz)-.19)
    }
    return low
 }
 function skirting(m,v,low,col){
    for(let j=0;j<4;j++){
       const a=v[j],b=v[(j+1)%4];
       m.face(lift(a,low),lift(b,low),b,a,col)
    }
 }
 function terrace(m,r,y,c,style,far){
    const low=foot(r,y,.372);
    flat(m,r,y,c[4],style);
    if(far)flat(far,r,y,c[4]);
    skirting(m,corners(r,y),low,c[5]);solid(r,low,y,'slab')
 }
 function patch(m,r,h,k,shade){
    const [A,B,C,D]=corners(r,h);
    m.face(A,D,C,B,k,-1,1,1,shade||0)
 }
 function tiny(b,u,y,v,w,h,d,col){
    const [x,z]=local(b,u,v);
    piece(0,x,y+.5*h,z,b.c?w:d,h,b.c?d:w,col)
 }
 function compact(q){
    const parts=[];
    function box(r,y,t,col){
       parts.push(r.x,y+.5*t,r.z,r.rx*2,t,r.rz*2,col)
    }
    function end(){
       if(!parts.length)return;
       const o=new T.InstancedMesh(boxG,instWood,parts.length/7);
       const M=new T.Matrix4(),v=new V(),c=new T.Color();
       for(let i=0;i<parts.length;i+=7){
          M.makeScale(parts[i+3],parts[i+4],parts[i+5]).setPosition(v.set(parts[i],parts[i+1],parts[i+2]));
          o.setMatrixAt(i/7,M);o.setColorAt(i/7,c.setHex(parts[i+6]))
       }
       o.name='街坊 · 连续廊柱与院墙';o.castShadow=true;o.receiveShadow=true;
       o.computeBoundingSphere();q.near.add(o)
    }
    return {box,end}
 }
 // Recessed planter with a sitting edge. The tree's roots are pruned to
 // the pit and its trunk grows from the soil rather than through a bench.
 function planter(b,c,w,m,batch){
    const {site:r,u,w:width,tree}=w.bed;
    const y=level(b),low=foot(r,y),v=b.d+w.depth+.65;
    const pad=(x,z,a,d)=>boxAt(b,u+x,v+z,a,d);
    const toe=pad(0,0,width-.16,1.16);
    batch.box(toe,low,y+.335-low,c[1]);
    batch.box(r,y+.333,.107,c[0]);
    flat(m,pad(0,0,width-.368,.97),y+.445,0x534e40);
    const scale=tree?.907:.816;
    const k=w.sign*.16*width;
    for(let j=0;j<7;j++){
       const du=((j+.5)/7-.5)*(width-.414),h=(.385+(j*3+b.form)%7*.075)*scale;
       const [x,z]=local(b,u+du,v+.149*(j%3-1));
       piece(1,x,y+.437+h*.24,z,.61,h,.575,[0xb0ce94,0x86b58b,0xd1df9c,0x89aa80][(j+b.code)%4],.717*j)
    }
    solid(r,low,y+.44,'planter');
    if(tree){
       const [x,z]=local(b,u+k,v),h=3.72+.13*(b.form%5),radius=3.21;
       piece(2,x,y+.406,z,radius,h,radius,0xc1cfad,b.index*1.83);
       solid({x,z,rx:.099,rz:.099},y+.416,y+.416+h*.651,'trunk')
    }
    const rest=pad(-w.sign*.206*width,-.576,1.636,.335);
    batch.box(rest,y+.425,.057,0xb19e82);
    for(let j=-1;j<=1;j++)tiny(b,u-w.sign*.206*width,y+.483,v-.576+j*.085,1.638,.004,.008,c[5]);
    stats.beds++
 }
 const trim=0xffdda4;
 // One structural bay consists of two supports, an inset beam, a deep
 // shadow reveal and a thin rain flashing. The width follows the entrance
 // and the available setback, not the nominal lot or grid spacing.
 function arcade(p,w,m,far,batch){
    const {b,tone:c}=p,{sign,end,outer,seed,depth,connected,patio}=w;
    const y=level(b),surf=b.c?-3:-4;
    const span=(a,d,u,v)=>boxAt(b,sign*(a+d)*.5,b.d+(u+v)*.5,d-a,v-u);
    const little=(x,Y,v,W,H,D,col)=>tiny(b,sign*x,Y,b.d+v,W,H,D,col);
    const deep=depth-.114;
    terrace(m,span(entry,end,0,front),y,c,surf,far);
    const hinge=w.apron?.first??entry;
    terrace(m,span(hinge,outer,front,deep),y,c,surf);
    if(w.apron)apron(m,far,b,w,c);
    if(w.bed)planter(b,c,w,m,batch);
    const left=5.584,edge=outer-left;
    const high=b.F+[3.929,3.795,3.804,4.024,3.916,3.752,3.827][seed];
    const slab=high-(patio?.413:.309);
    const face=seed===2||seed===6?c[2]:c[0];
    const roof=span(left,outer,-.021,depth);
    flat(far,roof,high,c[1]);
    flat(m,roof,high,c[1],-2);
    patch(m,roof,slab,c[3]);
    skirting(m,corners(roof,high),slab,face);
    solid(roof,slab,high,'awning');
    if(connected){
       const joint=span(outer,end,.003,front);
       flat(m,joint,b.F+3.871,c[1]);patch(m,joint,b.F+3.51,c[3]);
       skirting(m,corners(joint,b.F+3.871),b.F+3.51,c[1]);
       solid(joint,b.F+3.51,b.F+3.871,'awning')
    }
    const mast=depth-.43;
    const start=6.11,last=outer-.492;
    const bays=max(1,ceil((last-start)/(patio?5.29:6.15)));
    const posts=seed===2||seed===6;
    const beam=span(left,outer-.108,mast-.152,mast+.15);
    batch.box(beam,slab-.159,.168,c[2]);
    // Keep a clear 1.3 m passage between storefront and line of columns.
    // The short side fin is always on the outer tip, opposite the doors.
    for(let i=0;i<=bays;i++){
       const dx=mix(start,last,i/bays),fin=i===bays&&depth>2.52&&!connected&&seed%2===1;
       const width=fin?.36:posts?.252:patio?.378:.311;
       const D=fin?min(1.06,mast-1.24):posts?.412:.335;
       const dz=fin?mast+.16-D*.5:mast;
       const shaft=span(dx-width*.5,dx+width*.5,dz-.5*D,dz+.5*D);
       batch.box(shaft,y,slab-y-.119,posts?c[2]:fin?c[1]:c[0]);
       solid(shaft,y-.043,slab,'column');
       little(dx,y,dz,width+.085,.174,D+.082,c[5]);
       little(dx,y+.174,dz,width+.042,.036,D+.059,c[2]);
       little(dx,slab-.239,dz,width+.166,.112,D+.056,c[2]);
       if(fin)little(dx,slab-.176,dz,width+.013,.18,D+.01,c[1]);
       else if(posts)little(dx,y+.31,dz+D*.5+.002,.046,slab-y-.718,.025,c[3])
    }
    // Lighting is a physical channel set back behind the outer beam.
    patch(m,span(left+.17,outer-.28,mast-.293,mast-.218),slab-.023,trim,.91);
    little((left+outer)*.5,high-.106,depth+.006,edge,.052,.03,c[2]);
    little((left+outer)*.5,slab-.03,depth-.052,edge,.032,.106,c[5]);
    little((left+outer)*.5,slab-.08,.129,edge,.084,.219,c[2]);
    if(seed===0||seed===1||seed===3||seed===5){
       const n=ceil((edge-.28)/(patio?.719:1.054));
       for(let j=0;j<=n;j++)little(left+.14+(edge-.28)*j/n,slab-.052,(mast-.185)*.5,.074,.056,mast-.289,j%4?c[1]:c[2])
    }else{
       for(let i=1;i<bays*2;i++)little(mix(start,last,i/(2*bays)),slab-.017,mast*.46,.022,.019,mast-.47,c[5])
    }
    // A dark aggregate strip at the drip edge and flush joints under each bay.
    flat(m,span(hinge+.13,outer-.26,deep-.14,deep-.043),y+.008,c[5]);
    for(let i=0;i<=bays;i++)little(mix(start,last,i/bays),y+.003,deep*.5,.023,.004,deep-.206,c[5]);
    if(patio){
       little(left+.366,high-.006,depth*.5,.212,.071,depth-.097,c[0]);
       little(outer-.153,high-.006,depth*.5,.122,.084,depth-.074,c[0])
    }
    stats.arcades++
 }
 function returns(p,m,far,batch){
    const {b,tone:c}=p,y=level(b);
    // Only the returns used by a real connection continue round the
    // building. On the outside of the block the paving terminates early.
    for(const sign of p.sides.keys()){
      const r=boxAt(b,sign*(b.w-2.29),0,4.58+2*walk,2*b.d);
      terrace(m,r,y,c,b.c?-4:-3,far);
      const t=boxAt(b,sign*(b.w+walk-.11),0,.15,2*b.d);
      flat(m,t,y+.008,c[1]);
      if((b.code+sign)%3!==0||!p.back)continue;
      const h=b.F+3.872,lo=h-.314;
      const v=boxAt(b,sign*(b.w+.5*walk),0,walk,2*b.d);
      flat(m,v,h,c[1],-2);flat(far,v,h,c[1]);
      patch(m,v,lo,c[3]);skirting(m,corners(v,h),lo,c[0]);
      solid(v,lo,h,'awning');
      const n=ceil((2*b.d-1.04)/5.28);
      // Outer supports are interrupted at a real cross-passage.
      for(let i=0;i<=n;i++){
         const z=(2*i/n-1)*(b.d-.52),col=boxAt(b,sign*(b.w+walk-.156),z,.241,.317);
         if(p.sides.get(sign).some(v=>abs(v-z)<1.04))continue;
         batch.box(col,y,lo-y,c[2]);solid(col,y,lo,'column')
      }
      patch(m,boxAt(b,sign*(b.w+.366),0,.071,2*b.d-.17),lo-.026,trim,.88)
    }
    if(p.back){
       const u=p.sides.has(-1)?walk:0,v=p.sides.has(1)?walk:0;
       terrace(m,boxAt(b,.5*(v-u),-b.d-.5*walk,2*b.w+u+v,walk),y,c,b.c?-3:-4,far);
       flat(m,boxAt(b,.5*(v-u),-b.d-walk+.086,2*b.w+u+v,.094),y+.009,c[1])
    }
 }
 // Links are lofted between the two true wall axes. All four corners are
 // kept, including skewed corner links. The walking and flight sheets use
 // precisely the same diagonal as the drawn face.
 function link(r,m,far,batch){
   const {A,B,h,a,l,ea,eb,width,delta,ratio,skew,row}=r;
   const c=r.P.tone,d=width*.5,base=level(A),rise=B.G-A.G;
   const wide=width>6.04;
   const point=(t,v,y)=>{
      const axis=a+t*l,cross=mix(ea,eb,clamp(t,0,1))+v;
      return h?[axis,y,cross]:[cross,y,axis]
   };
   function face(i,j,v,w,y,Y){
      const t=[point(i,w,y),point(j,w,Y),point(j,v,Y),point(i,v,y)];
      if(!h)[t[1],t[3]]=[t[3],t[1]];
      return t
   }
   const top=face(0,1,-d,d,base,base+rise);
   const low=min(base-.42,base+rise-.42,foot(r.region,min(base,base+rise)));
   const n=ratio>.174?ceil(delta/.183):1;
   function stepHeight(t){return base+rise*(n===1?t:clamp(floor(t*n)+.5,0,n)/n)}
   const skin=(v,depth)=>Skins10.create(0,0,0,depth)(...v);
   for(let j=0;j<n;j++){
      const x=j/n,X=(j+1)/n;
      const y=n>1?stepHeight(x+.5/n):base,Y=n>1?y:base+rise;
      const v=face(x,X,-d,d,y,Y);
      m.face(...v,c[4],h?-3:-4);
      if(skew<1e-6&&abs(y-Y)<.001){
         const [u,,z]=point(.5*(x+X),0,0);
         const step={x:u,z,rx:(h?l/n:width)*.5,rz:(h?width:l/n)*.5};
         solid(step,low,y,'slab')
      }else skin(v,max(y,Y)-low);
      if(n>1){
         // Side cheeks, one riser and a flush contrasting nosing.
         const high=rise>0?x:X,back=high+(rise>0?1:-1)*min(.087/l,.26/n);
         const U=point(high,-d,y),V=point(high,d,y),below=y-abs(rise)/n;
         if((rise>0)===h)m.face(lift(U,below),lift(V,below),V,U,c[1]);
         else m.face(lift(V,below),lift(U,below),U,V,c[1]);
         m.face(...face(min(back,high),max(back,high),-d+.1,d-.1,y+.006,y+.006),c[1]);
         for(const k of (h?[0,2]:[1,3])){
            const p=v[k],q=v[(k+1)%4];
            m.face(lift(p,low),lift(q,low),q,p,c[5])
         }
      }else skirting(m,v,low,c[5])
   }
   far.face(...top,c[4]);stats.lanes++;if(n>1)stats.steps+=n;
   // A darker inner band picks out the footpath through the wider court.
   // All inlays are on the same plane, including the inclined sections.
   if(wide&&n===1){
      const a=min(.16,.36/l),b=1-a;
      const stripe=(i,j,z0,z1,col,f)=>{
         const v=face(i,j,z0,z1,base+rise*i+f,base+rise*j+f);
         m.face(...v,col)
      };
      for(const sign of [-1,1]){
         const mid=sign*min(1.29,d-2.006);
         stripe(0,1,mid-.171,mid+.171,c[1],.009);
         stripe(0,1,mid-.025,mid+.025,c[5],.016);
         const off=sign*(d-1.828);
         if(abs(off-mid)>.336)stripe(a,b,off-.026,off+.026,c[5],.014)
      }
   }
   if(n>1)handrail(r,m,batch,point);
   if(!row&&(!wide&&skew>.52||delta>3.33||A.code%8===1&&openingCourt(r)))return;
   const flatEnds=wide&&delta>.58&&delta<1.943&&l>2.83;
   const returnA=-(walk-.024)/l,returnB=1+(walk-.024)/l;
   const H=base+3.973,K=H+rise;
   const stages=flatEnds?[[0,.5,H,H],[.5,1,K,K]]:[[0,1,H,K]];
   const thick=wide?.406:.332;
   const plus=row?min(d,A.c===1||A.s===1?d-front:d):d;
   const minus=row?max(-d,A.c===-1||A.s===-1?-d+front:-d):-d;
   const viewSide=(row?-r.sign:A.form%2?1:-1);
   const publicSide=-viewSide;
   function roof(i,j,lo,hi,y,Y,col,eave=false){
      const surface=face(i,j,lo,hi,y,Y),under=surface.map(v=>lift(v,v[1]-thick));
      m.face(...surface,c[1],-2);
      m.face(under[0],under[3],under[2],under[1],c[3]);
      far.face(...surface,c[1]);skin(surface,thick);
      for(let s=0;s<4;s++){
         const t=(s+1)%4;
         m.face(under[s],under[t],surface[t],surface[s],col);
         if(!eave)far.face(under[s],under[t],surface[t],surface[s],col)
      }
      if(eave)return;
      const band=face(i,j,lo+.167,lo+.232,y-thick-.019,Y-thick-.019);
      m.face(band[0],band[3],band[2],band[1],trim,-1,1,1,.883);
      const line=face(i,j,hi-.244,hi-.163,y-thick-.019,Y-thick-.019);
      m.face(line[0],line[3],line[2],line[1],trim,-1,1,1,.883)
   }
   for(const [i,j,y,Y] of stages)roof(i,j,-d,d,y,Y,A.style%3?c[0]:c[2]);
   // Return panels close the joint to the load-bearing wall, leaving the
   // head of a lane exposed where a parallel side gallery already exists.
   const folded=(p,e)=>!e.back&&p.back&&(p.b.code+e.side)%3===0;
   if(!folded(r.P,r.ends[0]))roof(returnA,0,minus,plus,H,H,c[0],true);
   if(!folded(r.Q,r.ends[1]))roof(1,returnB,minus,plus,K,K,c[0],true);
   const axes=max(1,ceil(l/5.83));
   for(let i=0;i<=axes;i++){
      const k=mix(.251/l,1-.251/l,i/axes),y=stepHeight(k);
      const e=(flatEnds?(k<.5?H:K):mix(H,K,k))-thick;
      for(const side of [-1,1]){
         const blade=wide&&side===viewSide,depth=blade?min(width*.187,1.701):.281;
         const [x,,z]=point(k,side*(d-(width<3?.017:.153)-depth*.5),0),w=blade?.371:.286;
         const rect={x,z,rx:(h?w:depth)*.5,rz:(h?depth:w)*.5};
         const foot=y-.434,cap=e+(ratio>.203?.132:.057);
         batch.box(rect,foot,cap-foot,blade?c[0]:c[2]);
         solid(rect,foot,cap,'column');
         piece(0,x,y-.121,z,rect.rx*2+.079,.518,rect.rz*2+.079,c[5]);
         if(blade){
            const q=point(k,side*(d-.153-depth-.01),0);
            piece(0,q[0],(e+y)*.5,q[2],h?.135:.028,e-y-.519,h?.028:.135,c[2])
         }
      }
   }
   if(wide||row){
      inset(m,batch,r,point,H,K,stages,thick,viewSide,axes)
   }
   if(wide){
      // Inset zinc covers soften the large volume as viewed from tall towers.
      for(const [i,j,y,Y] of stages){
         const rim=min(.32/l,(j-i)*.18),k=(Y-y)*rim/(j-i);
         m.face(...face(i+rim,j-rim,-d+.47,d-.47,y+k+.018,Y-k+.018),c[5],-2);
         m.face(...face(i+rim,j-rim,-d+.61,d-.61,y+k+.027,Y-k+.027),c[1],-2);
         const s=publicSide*(d-.983);
         m.face(...face(i+rim,j-rim,s-.15,s+.15,y+k+.033,Y-k+.033),c[2],-2)
      }
      stats.patios++
   }
   stats.portals++
 }
 function openingCourt(r){return r.width>8.51&&r.P.links.length+r.Q.links.length>2}
 // Rectangular folded metal sections with a real underside, even across
 // an inclined span. No scale in the vertical component of the roll axis.
 function beam(m,a,b,w,r,col,lit=0){
    const dx=b[0]-a[0],dz=b[2]-a[2],k=.5*w/hypot(dx,dz);
    const offset=(p,s)=>[p[0]+s*dz*k,p[1],p[2]-s*dx*k];
    const v=[offset(a,-1),offset(b,-1),offset(b,1),offset(a,1)];
    const t=v.map(p=>lift(p,p[1]+r));
    for(let i=0;i<4;i++){
       const j=(i+1)%4;
       m.face(v[i],v[j],t[j],t[i],col,-1,1,1,lit)
    }
    m.face(...t,col,-1,1,1,lit);m.face(v[0],v[3],v[2],v[1],col,-1,1,1,lit)
 }
 function handrail(r,m,batch,point){
    const {A,B,l,delta,width,skew}=r;
    if(width/hypot(1,skew)<1.64||delta<.498||l<1.31)return;
    const foot=level(A),rise=B.G-A.G;
    const run=l*hypot(1,skew),d=width/2;
    const n=max(1,ceil(run/1.836));
    const c=r.P.tone;
    const toY=t=>foot+rise*t;
    const sides=width>6.04?[(A.form%2?-1:1)]:[-1,1];
    const skin=Skins10.create(0,0,0,.954);
    for(const side of sides){
       const v=side*(d-.158);
       const p=(t,y,s=0)=>point(t,v+s,toY(t)+y);
       const a=.038,b=.962;
       // The sill closes each exposed riser. The guard itself has two
       // thin rails, a brass cap and an inset light below hand height.
       beam(m,p(a,-.224),p(b,-.224),.151,.461,c[1]);
       beam(m,p(a,.891),p(b,.891),.114,.076,0x937f65);
       beam(m,p(a,.509),p(b,.509),.043,.038,c[2]);
       m.face(p(a,.865,-.024),p(b,.865,-.024),p(b,.865,.024),p(a,.865,.024),trim,-1,1,1,.92);
       for(let i=0;i<=n;i++){
          const t=mix(a,b,i/n),[x,y,z]=p(t,.166);
          batch.box({x,z,rx:.039,rz:.039},y,.762,c[2])
       }
       const pad=.056*hypot(1,skew);
       skin(p(a,.967,-pad),p(b,.967,-pad),p(b,.967,pad),p(a,.967,pad));
       stats.rails++
    }
 }
 function inset(m,batch,r,point,H,K,stages,thick,viewSide,axes){
    const {h,l,skew,width,A,B,delta}=r,d=width*.5,c=r.P.tone;
    const p=(axis,v)=>h?[axis,v]:[v,axis];
    for(const [i,j,y,Y] of stages){
       const span=(j-i)*l,lo=y-thick,hi=Y-thick;
       const a=(u,v)=>point(i,u,lo-v),b=(u,v)=>point(j,u,hi-v);
       for(const sign of [-1,1]){
          const off=sign*(d-.342);
          beam(m,a(off,.184),b(off,.184),.167,.194,c[2]);
          beam(m,a(off-sign*.138,.107),b(off-sign*.138,.107),.073,.073,c[1]);
          const s=off-sign*.26;
          const edge=[a(s-.034,.038),b(s-.034,.038),b(s+.034,.038),a(s+.034,.038)];
          if(!h)[edge[1],edge[3]]=[edge[3],edge[1]];
          m.face(...edge,trim,-1,1,1,.94)
       }
       const strips=max(1,ceil(span/1.274));
       for(let k=0;k<strips;k++){
          const t=(k+.5)/strips,X=mix(i,j,t),z=mix(lo,hi,t);
          const [x,,Z]=point(X,0,0);
          const [w,v]=p(.074,width-.876),light=k%3===1;
          piece(0,x,z-.037,Z,w,.098,v,light?c[2]:c[1]);
          if(light){
             const left=point(X,.27*width,z-.111),right=point(X,-.27*width,z-.111);
             beam(m,left,right,.087,.054,trim,.758)
          }
       }
       for(const t of [0,1]){
          const v=t?b:a;
          beam(m,v(-d+.11,.215),v(d-.11,.215),.206,.228,c[2]);
          beam(m,v(-d+.07,.218),v(d-.07,.218),.228,.043,c[1])
       }
    }
    // An upper and lower eave share a full-height transfer member rather
    // than terminating unsupported in the middle of a stair flight.
    if(stages.length===2){
       const low=min(H,K)-thick,high=max(H,K)-thick;
       const v=point(.5,0,low-.29);
       const R={x:v[0],z:v[2],rx:h?.133:d,rz:h?d:.133};
       // Leave daylight between the two eaves. Continuous anodised
       // blades close the clerestory in openings narrower than a shoulder.
       const gap=high-low-thick;
       batch.box(R,low-.22,.213,c[1]);
       const rim=(y,w,col)=>{
          const [a,b]=p(.204,width-.459);
          batch.box({x:v[0],z:v[2],rx:a*.5,rz:b*.5},y,w,col)
       };
       rim(low+thick-.034,.102,c[2]);rim(high-.111,.115,c[2]);
       const count=max(1,ceil(gap/.209));
       for(let n=1;n<count;n++)rim(low+thick+gap*n/count-.021,.059,c[1]);
       const uprights=ceil((width-.56)/1.682);
       for(let j=1;j<uprights;j++){
           const [x,,z]=point(.5,mix(-d+.271,d-.271,j/uprights),0);
           batch.box({x,z,rx:.061,rz:.061},low+thick-.021,gap+.062,c[2])
       }
       solid(R,low-.22,high,'awning');
       for(const side of [-1,1]){
          const [x,,z]=point(.5,side*(d-.336),0);
          const t=.5*(level(A)+level(B));
          const leg={x,z,rx:.184,rz:.184};
          batch.box(leg,t-.271,high-t+.264,c[2]);
          solid(leg,t-.271,high,'column')
       }
    }
    if(skew>.133||l<2.548||width<5.41)return;
    // Low planters are set between the fins. They step down with the
    // contour. Their outer returns keep a clear transverse aisle at each end.
    for(let i=0;i<axes;i++){
       const a=mix(.251/l,1-.251/l,i/axes)+.342/l,b=mix(.251/l,1-.251/l,(i+1)/axes)-.342/l;
       const span=l*(b-a);if(span<1.31)continue;
       const side=viewSide;
       const v=side*(d-.769),base=level(A),rise=B.G-A.G;
       const low=base+min(a*rise,b*rise)-.241,top=base+max(a*rise,b*rise)+.324;
       const [x,,z]=point((a+b)*.5,v,0);
       const rect=(u,s,dx=0,dz=0)=>({
         x:x+(h?dx:dz),z:z+(h?dz:dx),rx:.5*(h?u:s),rz:.5*(h?s:u)
       });
       const bed=rect(span,.947);
       batch.box(bed,low,top-low,c[1]);
       batch.box(rect(span+.074,1.016),top-.021,.104,c[0]);
       solid(bed,low,top+.083,'planter');
       flat(m,rect(span-.155,.78),top+.089,0x545348);
       const room=!r.seated&&d>=3.54&&span>=2.081&&abs(rise/l)<=.053&&skew<=.054;
       const count=ceil(span/.671);
       for(let k=0;k<count;k++){
          const t=(k+.5)/count,L=span*(t-.5),pick=(k*13+A.code+i)%6;
          const u=rect(0,0,L,.113*((k%3)-1));
          const size=.525+(pick/6)*.493;
          piece(1,u.x,top+.176,u.z,.526,size*(room?.654:.846),room?.337:.471,pick<2?0xcfd8b1:0xa0ba9c,k*2.383)
       }
       if(!room)continue;
       const ctr=.5*(a+b),Y=base+rise*ctr,forward=-side* .714;
       const W=min(3.118,span-.13);
       const seat=rect(W,.514,0,forward);
       batch.box(rect(W-.247,.368,0,forward),Y-.34,.718,c[5]);
       batch.box(seat,Y+.369,.088,0xb4a185);
       for(let k=0;k<4;k++){
          const rib=rect(W,.014,0,forward+(k-1.5)*.103);
          piece(0,rib.x,Y+.459,rib.z,rib.rx*2,.004,rib.rz*2,c[2])
       }
       solid(seat,Y-.34,Y+.457,'bench');
       remember(A,seat,Y,h,side,W);r.seated=true;stats.seats++
    }
 }

 // Fold the public forecourt into the long ramp so the street is reached
 // on foot, not on a freestanding bridge. A shop with a deeper setback has
 // a paved market terrace on one side and a planted bank on the other.
 function apronPlan(q,b,w){
    const {sign,outer,seed}=w;
    const d=w.depth-.114,land=b.dist-b.d-.796;
    const free=land-d;
    if(free<1.11)return;
    const plaza=!w.bed&&(b.kind<4||b.peak||seed%3!==0);
    const limit=w.bed?abs(w.bed.u)-w.bed.w*.5-.21:outer-.124;
    const cap=min(limit,plaza?min(outer-.18,8.93+seed*.76):w.bed?5.621:6.571);
    const form=seed%4,flat=abs(b.kerb-b.G)<.23;
    const room=flat||free>2.51;
    const marks=plaza?[cap,min(cap,8.08),min(cap,6.18),min(cap,4.92)]:[cap,min(cap,4.78)];
    for(const reach of marks){
       if(reach<4.224||reach>outer-.081)continue;
       const whole=boxAt(b,sign*(entry+reach)*.5,b.d+.5*(d+land),reach-entry,free);
       if(!site(q,whole,b,null,.105))continue;
       const first=min(reach,5.316);
       const angle=plaza&&room?(.44+(seed%3)*.102):.623;
       const shoulder=plaza&&room?min(reach,5.97+(reach-6)*(.24+form*.133)):reach;
       const end=plaza?min(shoulder,4.871+form*.21):min(reach,4.497);
       const lift=level(b),sill=b.kerb+.009;
       const height=v=>mix(lift,sill,(v-front)/(land-front));
       const row=(v,x,y)=>[v,x,height(v),y];
       const rows=[
          row(front,first,lift),
          row(d,reach,lift),
          row(d+free*angle,shoulder,mix(lift,sill,angle)),
          row(land,end,sill)
       ];
       // Pull the toe back beside a bend. Only the final 1.3 m of the
       // original approach can approach the road tree and lamp line.
       return {whole,rows,first,plaza,flat}
    }
 }
 function apron(m,far,b,w,c){
    const {whole,rows,first,plaza}=w.apron,{sign}=w;
    const low=foot(whole,min(level(b),b.kerb)-.177);
    const skin=Skins10.create(0,0,0,max(b.G,b.kerb)+.13-low);
    const table=(r,x,y)=>{
       const [X,Z]=local(b,sign*x,b.d+r[0]);return [X,y,Z]
    };
    let before;
    const paved=(a,t,u,v)=>{
       const p=sign>0?[t,v,u,a]:[t,a,u,v];
       m.face(...p,c[4],-2);far.face(...p,c[4]);skin(...p)
    };
    const edge=(a,t,u,v,tone)=>{
       if(sign>0)m.face(a,t,u,v,tone);
       else m.face(t,a,v,u,tone)
    };
    const gutter=plaza?.119:.097;
    const outer=(a,t,r)=>{
       const A=lift(a,low),B=lift(t,low);
       edge(B,A,a,t,c[5]);
       const V=lift(a,a[1]-.134),W=lift(t,t[1]-.134);
       const below=(p,D)=>[p[0]+b.c*sign*D,p[1],p[2]-b.s*sign*D];
       edge(below(W,.012),below(V,.012),below(a,.012),below(t,.012),c[1]);
       const line=(p,D)=>[p[0]-b.c*sign*D,p[1]+.012,p[2]+b.s*sign*D];
       if(sign>0)m.face(line(t,gutter),line(t,.008),line(a,.008),line(a,gutter),c[2]);
       else m.face(line(a,gutter),line(a,.008),line(t,.008),line(t,gutter),c[2]);
       if(r<2||hypot(t[0]-a[0],t[2]-a[2])<2.83)return;
       const samples=5;
       for(let k=0;k<samples;k++){
          const f=.181+k*.143,shift=.471+.077*(k%2);
          const x=mix(a[0],t[0],f)+b.c*sign*shift,z=mix(a[2],t[2],f)-b.s*sign*shift;
          const soil=groundY(x,z),rise=mix(a[1],t[1],f)-soil;
          if(rise>1.86||rise<.23)continue;
          const tall=min(1.33,.65+rise*.306+.132*(k%2));
          piece(1,x,soil+.209*tall,z,.739,tall,.771,k%3?0xa4c693:0xa0b677,k*2.71)
       }
    };
    const joint=(first-entry)/(rows[1][1]-entry);
    for(let i=0;i<rows.length;i++){
       const r=rows[i],u=table(r,entry,r[2]),v=table(r,r[1],r[3]);
       const temp=i===1?table(r,first,r[3]):table(r,mix(entry,r[1],joint),mix(r[2],r[3],joint));
       if(i){
          const [a,t,j]=before;
          if(i===1)paved(a,u,t,temp);
          else{
             paved(a,u,j,temp);
             if(joint<.9999)paved(j,temp,t,v);
             outer(t,v,i)
          }
          if(i===rows.length-1)edge(lift(u,low),lift(v,low),v,u,c[5])
       }
       before=[u,v,temp]
    }
    stats.aprons++;
    if(plaza)stats.plazas++
 }
 // Reversing the mirrored elevations is essential. The public street
 // shader draws a single side and the outside face must look away from
 // the ramp. Extend the skirt beneath the terrain, even at a steep cut.
 function toe(b,m,k,u,v,g,j){
    const sign=k*b.hand,edge=entry*sign;
    const pt=(v,y,s=0)=>{const [x,z]=local(b,edge+sign*s,v);return [x,y,z]};
    const A=pt(u,g),B=pt(v,j);
    const mid=pt((u+v)/2,g);
    const low=min(g-.461,j-.461,groundY(A[0],A[2])-.27,groundY(B[0],B[2])-.27,groundY(mid[0],mid[2])-.27);
    const wall=(a,t,x,z,tone)=>sign===1?m.face(t,a,x,z,tone):m.face(a,t,z,x,tone);
    wall(lift(A,low),lift(B,low),A,B,0x95978f);
    if(v-u>.623){
       // Thin cast lip above the darker retaining wall. It is part of
       // the paving section and never crosses the protective light strip.
       wall(pt(u,g-.144,.008),pt(v,j-.144,.008),pt(u,g-.017,.008),pt(v,j-.017,.008),0xc8c7bb)
    }
 }


 // A single proximity action serves the courtyards. Store the sitting
 // origin separately from its standing approach. The two travellers sit
 // on opposite halves of a bench and leave into the common passage.
 const seats=[],places=new Map();
 let nearby=null,offer=null;
 function remember(A,seat,Y,h,side,width){
    const fx=h?0:-side,fz=h?-side:0;
    const yaw=Math.atan2(fx,-fz),x=seat.x+fx*.093,z=seat.z+fz*.093;
    const item={x,z,y:Y+.034,fx,fz,yaw,spacing:min(.621,width*.295),title:A.town.name+' · 庭院长椅',
      entry:{x:x+fx*.961,z:z+fz*.961,y:Y},lot:A.index};
    seats.push(item);
    for(let i=floor((x-2.63)/64);i<=floor((x+2.63)/64);i++)
       for(let j=floor((z-2.63)/64);j<=floor((z+2.63)/64);j++){
          const key=i*1024+j;
          if(!places.has(key))places.set(key,[]);
          places.get(key).push(item)
       }
 }
 function nearbySeat(){
    nearby=null;
    if(Trips.active||state.ride||state.airborne||state.boat||state.travel)return;
    const list=places.get(tile(P.x,P.z));if(!list)return;
    for(const item of list){
       const {x,y,z,fx,fz,entry}=item;
       const dx=P.x-x,dz=P.z-z,forward=dx*fx+dz*fz;
       if(forward<.409||forward>1.916||abs(dx*fz-dz*fx)>1.184||abs(P.y-y)>.24)continue;
       nearby=item;
       offer.x=entry.x;offer.z=entry.z;offer.y=entry.y;
       return item
    }
 }
 function rest(){
    const previous=nearby;
    if(!previous||previous!==nearbySeat())return;
    const a=nearby,{fx,fz,entry,yaw,title}=a;
    const side=(state.seat?1:-1)*a.spacing;
    const x=a.x+fz*side,z=a.z-fx*side;
    const peer=state.peer;
    if(peer&&abs(peer.y-a.y)<1.77&&hypot(peer.x-x,peer.z-z)<.774){
       toast('身边有人，等他让一让再坐下。',1.8);return
    }
    const spot={x,y:a.y,z};
    const photo=new V(a.x+fx*2.712,a.y+1.446,a.z+fz*2.712),focus=new V(a.x,a.y+.826,a.z);
    const s={kind:'townSeat',title:'休息',pad:true,portrait:false};
    s.buttons=[
       ['KeyC',()=>s.portrait?'看庭院':'看合影',()=>{s.portrait=!s.portrait;s.pan=s.tilt=0;optics.reset()}],
       ['KeyF','拍照',()=>Trips.snapshot(title)],
       ['KeyE','起身',()=>Trips.leave(true),'main']
    ];
    s.tick=(dt,j)=>{
       const t=R8.smooth(0,.414,s.t),o=s.origin;
       P.x=mix(o.x,spot.x,t);P.z=mix(o.z,spot.z,t);P.y=mix(o.y,spot.y,t);
       s.pan=clamp(s.pan+dt*j.h,-PI*.67,PI*.67);
       s.tilt=clamp(s.tilt+dt*j.v,-.73,.614);
       P.yaw=o.yaw+shortAngle(yaw-o.yaw)*t;P.pitch=mix(o.pitch,-.084,t);
       Trips.status(title,s.portrait?'F 拍照　·　C 看庭院　·　E 起身':'拖动环顾　·　C 看合影　·　E 起身')
    };
    s.lens=()=>{
       if(s.portrait)Trips.gaze(photo,focus,54);
       else Trips.camera(P.x,P.y+mix(1.62,1.209,R8.smooth(0,.416,s.t)),P.z,P.yaw+s.pan,P.pitch+s.tilt,67)
    };
    s.cast=t=>{
       if(!s.portrait)return;
       const actor=partnerModels[state.seat];
       actor.root.visible=true;actor.root.position.set(x,a.y,z);
       actor.root.rotation.y=Math.atan2(fx,fz);actor.pose(t,0,false,'休息')
    };
    s.free=()=>{partnerModels[state.seat].root.visible=false};
    s.exit=()=>{
       const p=s.origin,peer=state.peer;
       if(!peer||hypot(peer.x-p.x,peer.z-p.z)>.811||abs(peer.y-p.y)>1.78)return p;
       const open=safeSite(entry.x,entry.z,entry.y,false,1.94,peer);
       return open?{...open,yaw,pitch:-.09}:p
    };
    Trips.begin(s)
 }
 function register(){
    if(offer||!seats.length)return;
    offer=R8.action(0,0,0,1.52,'坐在花池边',rest,()=>!!nearby,.37);
    ticks.push(nearbySeat)
 }


 function build(q,m,far){
   const plan=plans.get(q)||layout(q),batch=compact(q);
   stats.plots+=q.buildings.length;stats.blocks+=plan.groups.size;
   for(const p of plan.parcels){
      for(const w of p.wings)arcade(p,w,m,far,batch);
      returns(p,m,far,batch)
   }
   for(const c of plan.routes)link(c,m,far,batch);
   batch.end();register();plans.delete(q)
 }
 return {formation,toe,plinth,build,stats,survey:layout,seats,nearbySeat,get offer(){return offer}}
})();
partial9.townBlocks=TownBlocks10;
