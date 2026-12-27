(()=>{
 // M1 runs through the longitudes of the underground road twice. The
 // exposed viaduct at z=-1730 must not inherit the forest above z=-1030.
 const A=PassRoad10.alignment,N=Nature10,failed=[],p=new V();
 const f=v=>Math.round(v*10000)/10000;
 let cleared=0,preserved=0,roots=0,vertices=0,nearRoot=1e6,nearLimb=1e6;
 const check=(ok,...why)=>{if(!ok&&failed.length<12)failed.push(why)};
 for(let [i,r] of A.points.entries()){
    if(i>A.first+8&&i<A.last-8){
       check(!A.reserved(r.x,r.z,6.5),'洞顶林地',i,r.x,r.z);preserved++;continue
    }
    if(i>=A.first&&i<=A.last)continue;
    for(let v of [-8.69,-5.01,0,5.01,8.69]){
       const x=r.x+v*r.nx,z=r.z+v*r.nz;
       check(A.reserved(x,z,6.5)&&N.protectedAt(x,z),'桥面保护',i,f(x),f(z));
       check(!N.guard(x,z,r.y,.417,3.447),'树干',i,f(x),f(z));cleared++
    }
 }
 // Inspect the actual seeded trees and all four timber and leaf meshes.
 // An unchanged collider alone must not let leaves sweep through the seats.
 const scan=(g,t,source)=>{
   const e=t.elements,x=e[12],z=e[14],d=A.near(x,z);
   if(d>35)return;
   const road=A.near(x,z,true);if(e[13]>road+10.4||e[13]+e[5]*1.67<road-7.1)return;
   const a=g.attributes.position;let low=1000;
   for(let i=0;i<a.count;i++){
     p.fromBufferAttribute(a,i).applyMatrix4(t);vertices++;
     const h=A.near(p.x,p.z,true)-p.y;
     if(h>1.16||h< -8.12)continue;
     low=min(low,A.near(p.x,p.z))
   }
   check(low>8.91,'枝叶侵入',source,f(x),f(z),g.name,f(low));
   nearLimb=min(nearLimb,low)
 };
 N.forTrees(-1064,-1731,175,(x,y,z,h,k,u)=>{
    const d=A.near(x,z);roots++;
    check(d>19.895,'植株侵入',f(x),f(z),f(y),f(d));
    nearRoot=min(nearRoot,d);
    if(d>35||!Canopy10.bodies[k])return;
    const size=h*(.819+.291*u);
    const t=new T.Matrix4().makeRotationY(TAU*u).scale(new V(size,h,size)).setPosition(x,y-.012*h,z);
    const a=Canopy10.bodies[k];
    for(let g of [a.near,a.mid,a.wood,a.timber])scan(g,t,'林缘')
 });
 check(roots>0&&vertices>0,'未检查植被',roots,vertices);
 const spans=
(()=>{
 const B=PassRoad10,A=B.alignment,f=v=>Math.round(v*10000)/10000;
 const piers=[],bad=[],shims=[],foot=[];
 const supports=(x,z,j=0)=>max(groundY(x,z),Massif.height(x,z));
 for(let [x,z,y,g] of B.piers){
   const local=new Set();
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     for(let q of walls.get(locKey(x+i*5,z+j*5))||[])local.add(q)
   }
   const near=[...local].filter(o=>abs(o.x-x)<11&&abs(o.z-z)<11);
   const top=near.find(o=>o.kind==='beam'&&hypot(o.x-x,o.z-z)<.013&&abs(o.bottom-y+1.829)<.06);
   if(!top){bad.push(['cap',x,y,z]);continue}
   const footings=near.filter(o=>o.kind==='pier'&&abs(o.bottom-o.top+1.493)<.028);
   if(footings.length!==2)bad.push(['piers',x,z,footings.length]);
   const seat=near.filter(o=>o.kind==='bearing'&&abs(o.bottom-top.top)<.1);
   if(seat.length!==2)bad.push(['bearings',x,z,seat.length]);
   for(let s of seat){
     let embed=1e6;
     for(let a of [-1,0,1])for(let k of [-1,0,1]){
        const X=s.x+a*s.w*s.c+k*s.d*s.s,Z=s.z-a*s.w*s.s+k*s.d*s.c;
        const h=Skins10.support(X,Z,y+.76,0,0)-.776;
        embed=min(embed,s.top-h);
     }
     if(embed<0)bad.push(['bearing gap',s.x,s.z,f(embed)]);
     shims.push([f(top.top-s.bottom),f(embed)])
   }
   for(let b of footings){
     let minY=1e6,maxY=-1e6,base=b.bottom;
     for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
        const a=i/8,k=j/8;
        const X=b.x+a*b.w*b.c+k*b.d*b.s,Z=b.z-a*b.w*b.s+k*b.d*b.c;
        const h=supports(X,Z);
        minY=min(minY,h);maxY=max(maxY,h)
     }
     if(minY<base-.05)bad.push(['footing',f(b.x),f(b.z),f(minY-base),f(maxY-base)]);
     foot.push([f(minY-base),f(maxY-base)])
   }
   piers.push([f(x),f(z),f(y)])
 }
 return {piers:piers.length,shims:shims.length,lowEmbed:Math.min(...shims.map(s=>s[1])),lowFoot:Math.min(...foot.map(s=>s[0])),bad:bad.slice(0,45)}
})()
;
 for(let problem of spans.bad)check(false,...problem);
 check(spans.piers===23&&spans.shims===46&&spans.lowEmbed>.035&&spans.lowFoot>.18,'桥梁承托',spans);
 return {failed,cleared,preserved,roots,vertices,nearRoot:f(nearRoot),nearLimb:f(nearLimb),spans}
})()
