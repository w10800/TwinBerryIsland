// Building axes are in metres. +Z is the public entrance. The four
// academic/medical sites have independent connections to their footways.
const CityLand104=(()=>{
 const north=Math.PI,east=north/2,west=-east;
 const parcels=[
  ['sch0','青藤园中心学校','青藤园','school',0,1500,-2380,99.77,west,76,64],
  ['sch1','山海潮汐分校','山海剧场街','school',1,-2840,-1032,116.77,0,76,64],
  ['clinicSouth104','南屿综合医院','南屿大学城','hospital',0,2693,995,16.77,west,68,58],
  ['clinicValley104','红杉谷社区医院','红杉谷','hospital',1,-1409,-2215,150.77,0,68,58],
  ['centralBank104','双莓银行 · 铜穹总行','百川商务区','bank',0,6297,-1779,38.77,north,54,46],
  ['willowBank104','双莓银行 · 木庭东支行','晴川东岸','bank',1,1902,-1062,1.77,east,42,36],
  ['tidalBank104','双莓银行 · 潮廊西支行','珊瑚航海城','bank',2,-3965,476,25.77,north,42,36],
  ['busHall104','双莓岛汽车总站','云贝机场','terminal',0,2750,146,1.78,north,70,52]
 ];
 const sites=parcels.map(([id,title,region,kind,variant,x,z,y,angle,w,d])=>{
   const c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle));
   return {id,title,region,kind,variant,x,z,y,angle,w,d,c,s,rx:c?w/2:d/2,rz:c?d/2:w/2,
     at:(u,v,h=0)=>({x:x+c*u+s*v,z:z-s*u+c*v,y:y+h}),
     uv:(X,Z)=>[c*(X-x)-s*(Z-z),s*(X-x)+c*(Z-z)]}
 });
 const get=id=>sites.find(q=>q.id===id);
 // Cross-sections use world X/Z, full width and a rise relative to the lot.
 // The two endpoints stay on the original apron axis and an existing sidewalk.
 // Explicit normals keep the street and parcel edges square through a taper.
 const walks=[],pieces=[];
 function path(id,w,kind,normal,...profile){
   const s=get(id),pts=profile.map(([x,z])=>[x,z]);
   const directions=pts.slice(1).map(([x,z],i)=>{
     const dx=x-pts[i][0],dz=z-pts[i][1],l=Math.hypot(dx,dz);
     return [-dz/l,dx/l]
   });
   const sections=profile.map(([x,z,width=w,h=-.019],i)=>{
     const a=directions[i-1]||directions[0],b=directions[i]||directions.at(-1);
     const den=1+a[0]*b[0]+a[1]*b[1];
     const [nx,nz]=normal||[(a[0]+b[0])/den,(a[1]+b[1])/den];
     return {x,z,width,h,nx,nz}
   });
   const route={s,w,kind,pts,sections};walks.push(route);
   for(let i=1;i<sections.length;i++){
     const a=sections[i-1],b=sections[i];
     const X=[],Z=[];
     for(const e of [a,b])for(const side of [-.5,.5]){
       X.push(e.x+side*e.width*e.nx);Z.push(e.z+side*e.width*e.nz)
     }
     const lo=Math.min(...X),hi=Math.max(...X),back=Math.min(...Z),front=Math.max(...Z);
     pieces.push({s,x:(lo+hi)/2,z:(back+front)/2,w:hi-lo,d:front-back,kind,part:i,a,b})
   }
 }
 // Grove uses the opening between two street trees. The west school follows
 // its elevated public forecourt, outside the fence, then descends to the west.
 path('sch0',6,'school',[0,-1],[1468,-2380,6,.096],[1464.6,-2381.10,4.18,-.012],[1462.44,-2381.10,4.18,-.024]);
 path('sch1',6,'school',null,[-2840,-1000,6,.13],[-2844.5,-1001.32,6,.13],
    [-2878,-1001.32,6,.13],[-2881.18,-1001.32,6,-.018],[-2884.72,-1001.32,6,-.018],
    [-2884.72,-1024,6,-.018],[-2898.37,-1024,6,-.024]);
 path('clinicSouth104',5,'walk',null,[2664,995,5,.034],[2649.05,995,5,-.024]);
 path('clinicSouth104',5.86,'emergency',[0,-1],[2664,976,5.86,.034],[2661,976,5.86,.018],
   [2653.75,971.35,5.86,-.012],[2649.05,971.35,5.86,-.024]);
 path('clinicSouth104',4.65,'supply',null,[2664,1026,4.65,.034],[2659,1026,4.65,-.005],
   [2659,1009,4.65,-.005],[2649.46,1009,4.65,-.024]);
 // Redwood Valley has alternating lamps and trees on the same verge. The
 // three separate entrances fan into the measured gaps before that verge.
 path('clinicValley104',5.4,'walk',[-1,0],[-1409,-2186,5.4,.033],[-1408.79,-2184.2,4.47,.003],[-1408.79,-2182.64,4.47,-.024]);
 path('clinicValley104',5.25,'emergency',[-1,0],[-1428,-2186,5.25,.033],[-1425.82,-2184.2,4.47,.003],[-1425.82,-2182.64,4.47,-.024]);
 path('clinicValley104',4.45,'supply',[-1,0],[-1378,-2186,4.45,.033],[-1380.42,-2184.2,4.45,.003],[-1380.42,-2182.64,4.45,-.024]);
 path('centralBank104',6,'bank',null,[6297,-1802,6,.001],[6297,-1805.91,6,-.024]);
 path('willowBank104',6,'bank',null,[1920,-1062,6,.001],[1926.86,-1062,6,-.024]);
 path('tidalBank104',6,'bank',null,[-3965,458,6,.001],[-3965,452.06,6,-.024]);
 const reservation=sites.concat(pieces.map(({x,z,w,d})=>({x,z,rx:w/2,rz:d/2})),
   [{x:2712.8,z:96,rx:3,rz:28},{x:2720,z:123,rx:11,rz:3.5}]);
 function reserved(x,z,pad=0){
   for(const p of reservation)if(Math.abs(x-p.x)<p.rx+pad&&Math.abs(z-p.z)<p.rz+pad)return true;
   return false
 }
 function foundation(){
   const root=R8.group('新城 · 门前花岗石与过街步道',scene);
   for(let p of sites){
     const g=R8.group(p.title+' · 前场',root,p.x,p.y,p.z,p.angle),m=R8.model(g,false);
     const color=p.kind==='school'?0xd2c3a2:p.kind==='hospital'?0xcdd3d1:p.kind==='bank'?0xc5bcae:0xb8c5c8;
     m.panel(0,-.218,0,p.w,.436,p.d,color,R8.travertine);
     block(p.x,p.z,p.rx*2,p.rz*2,0,p.y-.436,p.y,'slab');
     // One shared pair of triangles per span for mesh, contact and support.
     // Cross-sections meet on the same line; no stacked plates at a bend.
     const depth=.438,skin=Skins10.create(0,0,0,depth);
     for(const {s,a,b,kind,part} of pieces){
       if(s!==p)continue;
       const road=kind==='supply'||kind==='emergency';
       const span=Math.hypot(b.x-a.x,b.z-a.z);
       const pt=(q,n,h=0)=>[q.x+q.nx*n,p.y+q.h+h,q.z+q.nz*n];
       const local=([x,y,z])=>{const [u,v]=p.uv(x,z);return [u,y-p.y,v]};
       const face=(A,B,C,D,col,mat=R8.plain)=>m.face(local(A),local(B),local(C),local(D),col,mat);
       const A=pt(a,-a.width/2),B=pt(a,a.width/2),C=pt(b,b.width/2),D=pt(b,-b.width/2);
       skin(A,B,C,D);
       face(A,B,C,D,road?0x72838a:color,road?R8.plain:R8.travertine);
       const down=([x,y,z])=>[x,y-depth,z];
       for(const [r,t] of [[A,D],[C,B]])face(r,t,down(t),down(r),0xa39b8d,R8.travertine);
       if(part===1)face(B,A,down(A),down(B),0xa39b8d);
       if(b===walks.find(r=>r.s===s&&r.kind===kind).sections.at(-1))face(D,C,down(C),down(D),0xa39b8d);
       // Narrow stone edge and a flush inset guidance strip. At each corner
       // their endpoints share the pavement's mitre.
       for(const side of [-1,1]){
         const l=side*(a.width/2-.156),r=side*(b.width/2-.156);
         face(pt(a,l-.043,.007),pt(a,l+.043,.007),pt(b,r+.043,.007),pt(b,r-.043,.007),road?0xe7e5d8:0x7d887c)
       }
       const at=(u,n)=>{
         const P=pt(a,n,.008),Q=pt(b,n,.008);return P.map((v,i)=>v+(Q[i]-v)*u)
       };
       const mark=(u,v,n,w,c)=>face(at(u,n-w/2),at(u,n+w/2),at(v,n+w/2),at(v,n-w/2),c);
       const count=Math.max(1,Math.round(span/(road?2.14:.61)));
       for(let j=0;j<count;j++){
         const start=(j+(road?.28:.13))/count,end=(j+(road?.72:.87))/count;
         if(road)mark(start,end,0,.096,kind==='emergency'?0xffb957:0xe9dfa4);
         else for(let n=-1;n<=1;n++)mark(start,end,n*.122,.061,0xc69951)
       }
     }
     m.end()
   }
 }
 const map=(ctx,px,pz)=>{
   for(const r of walks){
      ctx.strokeStyle='#f2e1bf';ctx.lineWidth=Math.max(.78,Math.abs(px(0)-px(r.w)));ctx.beginPath();
      r.pts.forEach(([u,v],i)=>i?ctx.lineTo(px(u),pz(v)):ctx.moveTo(px(u),pz(v)));ctx.stroke()
   }
   for(const b of sites){
     const x=px(b.x-b.rx),z=pz(b.z-b.rz),w=px(b.x+b.rx)-x,h=pz(b.z+b.rz)-z;
     ctx.fillStyle=({hospital:'#cc7164',school:'#d2a159',bank:'#528b83',terminal:'#677f9b'})[b.kind];
     ctx.fillRect(x,z,w,h);
     if(Math.abs(w)>13&&Math.abs(h)>10){
       const l=b.kind==='hospital'?'医':b.kind==='school'?'校':b.kind==='bank'?'银':'站';
       ctx.save();ctx.fillStyle='#fffbe7';ctx.textAlign='center';ctx.textBaseline='middle';
       ctx.font='bold '+Math.min(15,Math.abs(h)*.56)+'px sans-serif';ctx.fillText(l,x+.5*w,z+.5*h);ctx.restore()
     }
   }
 };
 return {sites,get,walks,pieces,foundation,reserved,map}
})();
