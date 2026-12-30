// 澜弓双帆 | The two blue shells turn towards one another across a lens
// suspended above a riverfront arcade. All geometry uses the lot's local frame.
function RiverGate10(ctx){
 'use strict';
 const {lot,m,fine:f,far,box,at,group}=ctx;
 const {PI,sin,cos,abs,max,min,floor,ceil,hypot,atan2,sqrt}=Math;
 const tau=PI*2,S=[-1,1],title='澜弓双帆',sky=31,terrace=4,shaftX=28.42,door=-6.98,stop=-5.22;
 const {plain,brushed:steel,luminous:lit,oak,travertine:stone,wool,softGlass:mist,lerp:L,hash}=R8;
 const cloud=0xd4e2e6,pearl=0xe6dcca,ivory=0xf0e9dc,silver=0x9cbacf,blue=0x407db6,ink=0x172e4c,navy=0x163d6b,marine=0x366284,
    brass=0xbc9667,wood=0x9d7251,sand=0xc2b29d,glow=0xffd498,moon=0xc6ecff,claret=0x8e564c;
 const levels=[0];
 for(let j=1;j<54;j++)levels.push(levels[j-1]+(j===1?7.24:j<=4?5.41:j===sky+1?7.72:j===43||j===51?5.183:3.666));
 const towers=S.map((s,k)=>({s,k,id:k?'B':'A',x:s*shaftX,n:k?46:54,open:Array.from({length:k?46:54},(_,j)=>j),public:[0,1,2,3,4,sky,k?42:50,k?45:53]}));
 const volumes=Array.from({length:6},(_,j)=>j<2?new T.Vector4(towers[j].x,-3,14.22,levels[towers[j].n-1]+8):new T.Vector4(0,0,0,-1));
 const {bay,clear,metal}=skyGlazing10('lanbow/sqA1',4,0x1b529a,volumes);
 const meta={title,desc:'两塔共 100 层。到 32 层换塔，去航运、气象和海研部门当班。A 座 51 层看画，B 座 43 层用餐。',levels,towers,bridge:sky+1,activities:[],shops:[],routes:[],cameras:[]};
 const offices=RiverOffices104.create(ctx,meta);
 function act(x,y,z,r,label,fn,key){
   ctx.action(x,y,z,r,label,fn);meta.activities.push({x,y,z,r,label,key})
 }
 const atH=(p,h)=>[p[0],h,p[1]],up=(p,d)=>[p[0],p[1]+d,p[2]],mid=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k)];
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 function around(p,fn){for(let j=0;j<p.length;j++)fn(p[j],p[(j+1)%p.length],j,(j+1)%p.length)}
 function wall(a,b,y,h,d=.14,kind='wall'){
   box((a[0]+b[0])/2,(a[1]+b[1])/2,dist(a,b)+.014,d,y,y+h,kind,atan2(a[1]-b[1],b[0]-a[0]))
 }
 function tile(q,x,y,z,w,h,d,c,mat=plain){
   // Inlaid floor patterns and flush light strips share a single visible
   // face. Taller trim has a second return to catch oblique light.
   if(q===f&&h<=.029){
     const X=w*.5,Z=d*.5,H=y+h*.5;
     q.face([x-X,H,z-Z],[x+X,H,z-Z],[x+X,H,z+Z],[x-X,H,z+Z],c,mat);
     if(d<.051)band(q,[x-X,z+Z],[x+X,z+Z],y,h,c,mat);
   }else if(q===f&&d<=.086){
     band(q,[x-w/2,z+d/2],[x+w/2,z+d/2],y,h,c,mat)
   }else if(q===f&&w<=.157){
     const a=[x-w/2,z-d/2],b=[x+w/2,z-d/2],D=[a[0],z+d/2],C=[b[0],z+d/2];
     band(q,a,D,y,h,c,mat);band(q,b,C,y,h,c,mat);band(q,C,D,y,h,c,mat);
     q.face(atH(a,y),atH(b,y),atH(C,y),atH(D,y),c,mat)
   }else q.panel(x,y+h*.5,z,w,h,d,c,mat)
 }
 function piece(q,x,y,z,w,h,d,c,mat=stone,kind='wall'){
   tile(q,x,y,z,w,h,d,c,mat);box(x,z,w,d,y,y+h,kind)
 }
 function band(q,a,b,y,h,c,mat=plain){
   q.face(atH(a,y),atH(b,y),atH(b,y+h),atH(a,y+h),c,mat)
 }
 function strip(q,p,y,h,c,mat){around(p,(a,b)=>band(q,a,b,y,h,c,mat))}
 function beam(q,a,b,y,d,h,c,mat=metal){
   const r=d*.5/dist(a,b),x=(b[1]-a[1])*r,z=(a[0]-b[0])*r;
   const A=[a[0]+x,a[1]+z],B=[b[0]+x,b[1]+z],D=[a[0]-x,a[1]-z],C=[b[0]-x,b[1]-z];
   band(q,A,B,y-.5*h,h,c,mat);band(q,C,D,y-.5*h,h,c,mat);
   const h0=y+.5*h;
   q.face(atH(A,h0),atH(B,h0),atH(C,h0),atH(D,h0),c,mat)
 }
 function rim(q,p,r,y,c,mat){
   around(p,(a,b,j,k)=>q.face(atH(a,y),atH(b,y),atH(r[k],y),atH(r[j],y),c,mat))
 }
 function ellipse(x,z,u,v,n=24){return Array.from({length:n},(_,k)=>[x+u*cos(tau*k/n),z+v*sin(tau*k/n)])}
 function rect(x,z,w,d,r,n=4){
   const p=[];
   for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
     const a=PI/2*(j+i/n);
     p.push([x+(j===1||j===2?-1:1)*(w/2-r)+r*cos(a),z+(j<2?1:-1)*(d/2-r)+r*sin(a)])
   }return p
 }
 function cap(q,p,y,c,mat,put){
   for(let j=0,n=p.length;j<n/2-1;j++){
     const corners=[p[j],p[j+1],p[n-2-j],p[n-1-j]].map(v=>atH(v,y));
     if(q)q.face(...corners,c,mat);if(put)put(...corners)
   }
 }
 function rounded(q,x,y,z,w,h,d,r,c,mat,k=3){
   const p=rect(x,z,w,d,r,k);
   strip(q,p,y,h,c,mat);cap(q,p,y+h,c,mat);cap(q,p,y,c,mat)
 }
 function plaque(x,y,z,name,sub,width,ang=0){
   R8.plaque(group,x,y,z,name,sub,width,ang,{bg:'#132e4b',rim:'#d8b584',ink:'#fff3dc'})
 }
 function rail(a,b,y,litEdge=false){
   wall(a,b,y,1.655,.124,'rail');
   band(m,a,b,y,.162,marine,metal);band(m,a,b,y+.16,.992,silver,mist);
   if(litEdge)band(m,a,b,y+.144,.036,glow,lit);
   band(m,a,b,y+1.142,.069,silver,metal);
   beam(f,a,b,y+1.196,.088,.047,brass,steel);
   const n=ceil(dist(a,b)/2.198);
   for(let j=0;j<n;j++)band(f,mid(a,b,j/n),mid(a,b,(j+.036)/n),y+.112,1.08,ink,metal)
 }
 function windowBay(a,b,y,h,r=2.32,skip=false){
   wall(a,b,y,h,.164,'glass');
   band(m,a,b,y,.293,marine,metal);band(m,a,b,y+.29,h-.747,silver,clear);
   band(m,a,b,y+h-.462,.467,silver,metal);
   const n=skip?0:ceil(dist(a,b)/r);
   for(let k=0;k<n;k++){
     const u=mid(a,b,k/n),v=mid(a,b,(k+.041)/n);
     band(m,u,v,y,h,ink,metal);
     const d=dist(a,b);
     band(f,[u[0]+(a[1]-b[1])*.09/d,u[1]+(b[0]-a[0])*.09/d],[u[0]-(a[1]-b[1])*.09/d,u[1]-(b[0]-a[0])*.09/d],y,h,silver,metal)
   }
   if(!skip)beam(f,a,b,y+.296,.176,.052,brass,steel);
   band(f,a,b,y+h-.776,.074,silver,metal)
 }
 // A family of asymmetric hull sections. The centre of pressure moves
 // outwards, then inwards at the bridge. The lift stays on a vertical datum.
 function hull(t,j,n=26){
   const u=clamp((j-terrace)/(t.n-1-terrace),0,1);
   const v=(j-sky)/(sky-terrace),cur=sin(u*PI),s=t.s;
   const x=28.741+3.616*sin(1.775*PI*u+.14)+.896*s*cur;
   const z=-min(1,abs(v)*1.57)*(2.853+1.678*s)+1.975*sin(v*PI)*s;
   const rx=16.279-4.03*u+1.177*sin(u*PI*2.79+s*.274);
   const rz=19.871-4.378*u+.813*s*cur;
   const p=Array.from({length:n},(_,k)=>{
     const a=(2*k/(n-1)-1)*2.749,dx=cos(a),dz=sin(a);
     return [s*(x+rx*dx),z+rz*dz*(1+.134*dx)+s*(dx+.9243)*1.654*cos(u*PI)]
   });
   return {x,z,p}
 }
 function shell(t){
   const {k,n,s}=t,top=n-1;
   const profiles=[];
   const glazing=R8.group('双帆 '+t.id+' · 分层窗格',m.parent);
   const curtain=R8.model(glazing,false);
   for(let j=4;j<=top;j++){
     const from=t.public.includes(j-1)&&j>4?j-1:j;
     profiles[j]=hull(t,from)
   }
   for(let j=4;j<top;j++){
     let y=levels[j],h=levels[j+1]-y,P=profiles[j].p,Q=profiles[j+1].p;
     const open=t.public.includes(j);
     if(j>4){
       const put=ctx.skin(.344);
       for(let i=0;i<P.length/2-1;i++){
         let p=[P[i],P[i+1],P[P.length-2-i],P[P.length-1-i]];
         if(s>0)p.reverse();
         const slab=p.map(v=>atH(v,y));put(...slab);
         m.face(...slab,open?pearl:0xd3c8b7,stone);
         m.face(...p.slice().reverse().map(v=>atH(v,y-.344)),clayColor(k),plain)
       }
       strip(m,P,y-.344,.344,silver,metal)
     }
     if(!open){
       // Raked laminated panes between the original surveyed rings.
       // A continuous floor plate and a fire stop replace each solid infill.
       around(P,(a,b,l,r)=>{
         const c=Q[l],d=Q[r],u=(v,w,t)=>atH(mid(v,w,t),y+t*h);
         const face=(lo,hi,col,mat,a0=a,b0=b,c0=c,d0=d)=>{
           const points=[u(a0,c0,lo),u(b0,d0,lo),u(b0,d0,hi),u(a0,c0,hi)];
           if(s>0)points.reverse();m.face(...points,col,mat)
         };
         const sill=.271/h,head=1-.627/h;
         face(0,sill,marine,metal);
         const sheet=[u(a,c,sill),u(b,d,sill),u(b,d,head),u(a,c,head)];
         if(s>0)sheet.reverse();
         curtain.face(...sheet,glazingBay10(t.k,y,h),bay);
         face(head,1,l%4?navy:marine,metal);
         // Deep bronze compression strip, unitised mullion and projecting
         // sill. Interior and street faces share the actual sloping endpoints.
         const w=min(.037,.084/dist(a,b));
         const out=(p,q)=>[p[0]+.008*(p[0]-q.x*s),p[1]+.008*(p[1]-q.z)];
         const A=out(a,profiles[j]),B=out(c,profiles[j+1]);
         m.face(u(a,c,0),u(A,B,0),u(A,B,1),u(a,c,1),silver,metal);
         face(0,1,l%5?ink:brass,metal,A,mid(A,out(b,profiles[j]),w),B,mid(B,out(d,profiles[j+1]),w));
         if(l===P.length-1){
           for(let i=1;i<5;i++){
              const a1=mid(a,b,i/5),b1=mid(a,b,i/5+w),c1=mid(c,d,i/5),d1=mid(c,d,i/5+w);
              face(0,1,ink,metal,out(a1,profiles[j]),out(b1,profiles[j]),out(c1,profiles[j+1]),out(d1,profiles[j+1]))
           }
         }
         const count=max(dist(a,c),dist(b,d))>.693?2:1;
         for(let k=0;k<count;k++){
           const t=(k+.5)/count,e=mid(a,c,t),g=mid(b,d,t),dx=g[0]-e[0],dz=g[1]-e[1];
           const shear=(p,q)=>abs((q[0]-p[0])*dz-(q[1]-p[1])*dx)/hypot(dx,dz);
           wall(e,g,y+h*k/count,h/count,.146+max(shear(a,c),shear(b,d))/count,'glass')
         }
       });
       offices.add(t,j,P,Q)
     }else{
       around(P,(a,b,l)=>{
         if(j===sky&&l===P.length-1){
           const left=[a[0],4.088],right=[a[0],-4.088];
           windowBay(a,left,y,h-.34);windowBay(right,b,y,h-.34);
           windowBay(left,right,y+5.314,h-5.654);
           return
         }
         if(j===terrace&&l===P.length-1){
           // Garden door on the flat chord, opening along the light court.
           const p=[a[0],profiles[j].z+2.716],d=[a[0],profiles[j].z-2.716];
           windowBay(a,p,y,h);windowBay(d,b,y,h);windowBay(p,d,y+2.824,h-2.824);return
         }
         windowBay(a,b,y,h-.34)
       });
       rim(f,P,P.map(([x,z])=>[L(x,t.x,.051),L(z,-3,.051)]),y+.017,sand,stone)
     }
     // Tapered satin fins run out into the crown. Two wider diagonal folds
     // form a continuous silver edge on each flank.
     around(P,(a,b,l,r)=>{
       if(l===P.length-1||l===0)return;
       const on=l===6||l===19||l===12;
       const widen=(p,profile,d)=>[p[0]+(p[0]-s*profile.x)*d,p[1]+(p[1]-profile.z)*d];
       const aa=widen(a,profiles[j],.003),bb=widen(Q[l],profiles[j+1],.003);
       const A=widen(a,profiles[j],on?.058:.021),B=widen(Q[l],profiles[j+1],on?.058:.021);
       m.face(atH(aa,y),atH(bb,y+h),atH(B,y+h),atH(A,y),on?cloud:silver,metal);
       const edge=(a,b,k)=>mid(a,b,k);
       const width=on?.21:.034;
       m.face(atH(A,y),atH(B,y+h),atH(edge(B,Q[r],width),y+h),atH(edge(A,b,width),y),on?cloud:silver,metal);
       if(on){
         const u=mid(A,B,.5);
         box(u[0],u[1],abs(A[0]-B[0])+.284,abs(A[1]-B[1])+.284,y,y+h,'fin')
       }
       if(l%4===0){
         const pos=(h,p,q)=>atH(edge(p,q,.037),h);
         f.face(atH(A,y),pos(y,A,b),pos(y+h,B,Q[r]),atH(B,y+h),bronzeTint(l),steel)
       }
     });
     if(j%4===1||open){
       const r=P.map(([x,z])=>[x+(x-s*profiles[j].x)*.038,z+(z-profiles[j].z)*.039]);
       strip(m,r,y-.138,.251,silver,metal);rim(m,P,r,y+.113,cloud,metal);
       strip(m,r,y-.178,.035,moon,lit)
     }
   }
   curtain.end();
   // Share the site's supplied coatings, including the bank's night and
   // reflection uniforms. Do not show rows of empty rooms across the bay.
   const panes=glazing.children[0],centre=at(t.x,0,-2.963);
   detailCallbacks.push(camera=>{
      const eye=camera.position;
      const inside=abs(eye.x-centre.x)<24.99&&abs(eye.z-centre.z)<25.89&&eye.y>=lot.y+levels[4]-1.4&&eye.y<lot.y+levels[top]+1.13;
      panes.material=inside?clear:bay
   });
   const roof=profiles[top].p,y=levels[top];
   cap(m,roof,y,pearl,stone,ctx.skin(.406));cap(m,roof,y-.406,ivory,stone);
   strip(m,roof,y-.406,.406,cloud,metal);around(roof,(a,b)=>rail(a,b,y,true));
   // Coarser rings retain the leaning outline and the reflected opposite sail.
   let last=4;
   const samples=[4,8,12,16,20,24,28,sky,sky+1,36,39,42,45,48,51,top].filter(j=>j<=top);
   for(const j of [...new Set(samples)]){
     if(j===4)continue;
     const a=hull(t,last,20).p,b=hull(t,j,20).p;
     const packed=glazingBay10(k,levels[last>48?32:last],3.666);
     around(a,(p,r,l,v)=>{
       far.face(atH(p,levels[last]),atH(r,levels[last]),atH(b[v],levels[j]),atH(b[l],levels[j]),packed,bay);
       if([5,10,14].includes(l))far.face(atH(p,levels[last]),atH(mid(p,r,.224),levels[last]),atH(mid(b[l],b[v],.224),levels[j]),atH(b[l],levels[j]),silver,metal)
     });
     last=j
   }
   cap(far,hull(t,top,20).p,y,silver,metal);
   t.bridgeX=profiles[sky].p[0][0];t.gardenX=profiles[4].p[0][0];t.gardenZ=profiles[4].z;
   crown(t,profiles[top],y)
 }
 function clayColor(k){return k?0xc2b6a3:0xc6c6c2}
 function bronzeTint(l){return l%8?0xc6b299:0xa9c2ce}
 // Two cut-open silver cowls, taller on their outside edges. The public
 // observation terrace remains open to the river at the front of each one.
 function crown(t,profile,y){
   const {s,x}=t,p=profile.p,cx=s*profile.x,z=profile.z;
   const outer=p.map(([u,v],k)=>{
     let t=(u-cx)*s/12.3;
     return [u+(u-cx)*.113-s*1.442,y+6.95+4.641*t+1.75*sin(k*tau/p.length-.714*s),v+(v-z)*.097]
   });
   const inner=outer.map(([u,h,v])=>[L(u,cx,.536),h-.423,L(v,z,.536)]);
   const canvas=ctx.skin(.258);
   around(outer,(a,b,j,k)=>{
     let P=inner[j],Q=inner[k],c=up(a,-.647),d=up(b,-.647);
     for(let q of [m,far]){
       q.face(a,b,d,c,silver,metal);
       q.face(a,b,Q,P,j%3?blue:cloud,j%3?(q===far?metal:clear):metal)
     }
     canvas(a,b,Q,P);
     m.face(P,Q,up(Q,-.421),up(P,-.421),silver,metal);
     m.face(c,d,up(d,.122),up(c,.122),moon,lit);
     m.pole(a,P,.098,silver,metal,5);
     if(j%2===0||j===p.length-1){
       let base=atH(p[j],y);
       m.pole(base,c,.147,cloud,metal,6);
       far.face(c,base,atH(mid(p[j],p[k],.147),y),[L(c[0],d[0],.147),L(c[1],d[1],.147),L(c[2],d[2],.147)],silver,metal);
       for(let n=0;n<4;n++){
         const t=(n+.5)/4;
         box(L(base[0],a[0],t),L(base[2],a[2],t),.31+abs(a[0]-base[0])*.25,.31+abs(a[2]-base[2])*.25,L(y,a[1],n/4),L(y,a[1],(n+1)/4),'post')
       }
     }
     for(let v of [a,P])box(v[0],v[2],.134,.134,v[1]-.366,v[1],'roof')
   });
   for(let j=0;j<11;j++){
     const a=atH(p[j],y),b=outer[j];
     m.face(a,b,outer[j+1],atH(p[j+1],y),blue,j%3===0?metal:clear)
   }
   const X=x-s*1.144,Z=6.187;
   m.disc(X,y+.149,Z,.417,.296,ink,steel,18);
   m.disc(X,y+.832,Z,.098,1.37,silver,metal,10);
   for(let j=0;j<3;j++)m.pole([X,y+1.621-j*.056,Z-.286+j*.244],[X,y+1.56-j*.056,Z+.023+j*.244],.143+.024*j,j===1?brass:blue,metal,14);
   box(X,Z,.856,.955,y,y+1.811,'scope');
   act(X,y,Z-1.398,1.653,t.id+' 座 · 远眺澜江',()=>look('天台望远镜',X,y+1.761,Z+.558,0,-.482,true),'scope');
   for(let k of S)fern(x+6.287*k,y,2.183,.878,1.62);
   couch(x+s*5.147,y,-2.421,4.231,marine,'高空风亭');
   // A compass rose set flush with the deck. Keep the instrument and
   // its existing approach clear. The sight benches use the outer bays.
   const ref=t.k?0x437d79:0x486982;
   for(let i=0;i<48;i++){
     const ang=i*tau/48,r=2.148,r0=r-(i%6===0?.339:i%3===0?.206:.111);
     const radial=(a,d)=>[X+cos(a)*d,Z+sin(a)*d];
     const A=radial(ang,r),B=radial(ang+.123,r);
     f.face(atH(A,y+.012),atH(B,y+.012),atH(radial(ang+.123,r+.047),y+.012),atH(radial(ang,r+.047),y+.012),brass,steel);
     const v=radial(ang,r0),u=radial(ang,r);
     beam(f,v,u,y+.014,.029,.012,i%6?ref:brass,metal)
   }
   for(let k of S){
      const u=x+k*4.958,v=6.089;
      rounded(f,u,y,v,2.794,.139,.976,.333,ink,metal);
      rounded(f,u,y+.139,v,2.987,.236,1.076,.399,wood,oak);
      rounded(f,u,y+.375,v,2.981,.168,1.065,.376,ref,wool);
      rounded(f,u,y+.541,v-.363,2.965,.437,.263,.118,0xae855e,oak);
      for(let j of S)rounded(f,u+j*.924,y+.54,v-.146,.481,.377,.223,.071,j>0?ivory:claret,wool,2);
      box(u,v,3.001,1.102,y,y+1.03,'seat');
      const edge=j=>[u+(j-6)*.228,v-.69+.176*cos((j-6)*.327)];
      for(let j=0;j<12;j++){
        const a=edge(j),b=edge(j+1),h=1.241+.491*sin(j*PI/12);
        beam(f,a,b,y+.196,.142,.393,ref,metal);
        band(f,a,b,y+.394,h-.394,silver,mist);
        beam(f,a,b,y+h,.082,.041,brass,steel);
        wall(a,b,y,h,.138,'rail')
      }
      for(let j=0;j<=12;j+=2)f.pole(atH(edge(j),y+.293),atH(edge(j),y+1.241+.491*sin(j*PI/12)),.021,brass,steel,5);
      act(u,y,v+1.352,1.18,t.id+' 座 · 临江观景席',()=>look('双帆 · 水际线',u,y+1.369,v+.077,.126*k,-.306),'seat')
   }
 }
 function bridge(){
   const [A,B]=towers,y=levels[sky],w=4.081;
   const left=A.bridgeX,right=B.bridgeX;
   const z=t=>3.08*sin(PI*t)**2;
   const width=t=>w+3.391*sin(PI*t)**2;
   const p=(t,s,h)=>[L(left,right,t),y+h,z(t)+s*width(t)];
   const q=o=>[o[0],o[2]],stroke=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k),L(a[2],b[2],k)];
   const deck=ctx.skin(.612),cover=ctx.skin(.328);
   const roof=t=>5.321+1.34*sin(PI*t);
   const chord=(t,s,h)=>[L(left,right,t),y+(h>0?5.486:0)+h*15.04*sin(PI*t)**.859,z(t)+s*(width(t)+.612+1.351*sin(PI*t))];
   for(let j=0;j<32;j++){
     const u=j/32,v=(j+1)/32;
     const floor=[p(u,-1,0),p(u,1,0),p(v,1,0),p(v,-1,0)],top=[p(u,-1,roof(u)),p(u,1,roof(u)),p(v,1,roof(v)),p(v,-1,roof(v))];
     deck(...floor);cover(...top);
     m.face(...floor,pearl,stone);m.face(...floor.map(a=>up(a,-.61)),marine,metal);
     m.face(...top,silver,clear);m.face(...top.map(a=>up(a,-.291)),blue,mist);
     far.face(...floor,cloud,metal);far.face(...top,silver,metal);
     m.pole(top[0],top[1],.072,cloud,metal,4);
     for(let s of S){
       const a=p(u,s,0),b=p(v,s,0),c=p(v,s,roof(v)),d=p(u,s,roof(u));
       m.face(a,b,c,d,silver,clear);far.face(a,b,c,d,blue,metal);
       m.face(up(a,-.61),up(b,-.61),up(b,.318),up(a,.318),silver,metal);
       m.face(up(c,-.31),up(d,-.31),d,c,cloud,metal);
       m.pole(a,d,j%4===0?.068:.028,silver,metal,4);
       for(let h of [.397,1.131])band(m,q(a),q(b),y+h,.077,brass,steel);
       for(let r of [.592,.633]){
         const k=p(u,s*r,.012),l=p(v,s*r,.012);
         f.face(k,l,p(v,s*(r+.011),.012),p(u,s*(r+.011),.012),r===.592?brass:glow,r===.592?steel:lit)
       }
       wall(q(a),q(b),y-.61,max(c[1],d[1])-y+.61,.162,'glass');
       // Twin curved compression ribs trace a full eye in the street view.
       for(let h of [1,-.793]){
         const A=chord(u,s,h),D=chord(v,s,h),off=o=>[o[0],o[1]-1.311,o[2]+s*.32];
         const add=o=>[o[0],o[1],o[2]-s*.92];
         for(let g of [m,far]){
           g.face(A,D,off(D),off(A),cloud,metal);g.face(A,D,add(D),add(A),silver,metal)
         }
         m.face(add(A),add(D),off(add(D)),off(add(A)),marine,metal);
         m.face(off(A),off(D),off(add(D)),off(add(A)),silver,metal);
         const light=o=>[o[0],o[1]-.117,o[2]+s*.086];
         m.face(light(A),light(D),up(light(D),-.104),up(light(A),-.104),moon,lit);
         wall(q(A),q(D),min(A[1],D[1])-1.32,abs(A[1]-D[1])+1.331,1.495,'rib');
         if(j%2===0){
           const start=add(A),end=h>0?d:a;
           m.pole(start,end,.058,silver,metal,5);
           if(j%4===0)far.face(start,end,[end[0]+.115,end[1],end[2]],[start[0]+.115,start[1],start[2]],cloud,metal);
           if(abs(start[1]-end[1])>.07)wall(q(start),q(end),min(start[1],end[1]),abs(start[1]-end[1]),.101,'cable')
         }
       }
     }
   }
   // Three straight walking lanes meet at the central belvedere.
   const midX=(left+right)/2;
   meta.cross=[[left,0],[L(left,right,.25),1.54],[midX,3.08],[L(left,right,.75),1.54],[right,0]];
   act(midX-5.364,y,4.173,1.584,'弧桥 · 双帆取景',()=>look('江上光弧',midX-5.364,y+1.67,4.671,0,-.314,true),'bridge')
 }
 // Four stepped retail levels. The atrium perimeter is a scalloped ellipse
 // and the windows bow outward where the public concourses widen.
 function podium(){
   const roof=levels[4];
   const court=(j,n=56)=>Array.from({length:n},(_,k)=>{
     const a=k*tau/n;
     return [(10.164+.848*cos(3*a+.74*j))*cos(a),(.472*j+12.797)*sin(a)+.862*cos(2*a+j)]
   });
   function podiumShape(j){
     const p=rect(0,0,97.84-.733*j,53.88-.648*j,10.199+j*.47,10),r=[];
     around(p,(a,b,k)=>{
       const n=k===10||k===32?24:k===21||k===43?8:1;
       for(let i=0;i<n;i++){
         const [x,z]=mid(a,b,i/n);
         r.push([x,z-(z>0?1.794:1.282)*cos(.117*x+.413*j)*min(1,abs(z)/23)])
       }
     });return r
   }
   for(let j=0;j<=4;j++){
     const y=levels[j],P=podiumShape(j),R=court(j);
     const h=j<4?levels[j+1]-y:0;
     if(j){
       const tri=T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(...p)),[R.map(p=>new T.Vector2(...p))]);
       const all=P.concat(R),floor=ctx.skin(.469);
       for(let [a,b,c] of tri){
         const p=[all[a],all[b],all[c]].map(v=>atH(v,y));
         m.face(...p,p[2],j===4?pearl:0xc9bfaf,stone);floor(...p);
         const lower=p.map(u=>up(u,-.467));m.face(...lower,lower[2],pearl,stone)
       }
       strip(m,R,y-.468,.469,ivory,stone);
       around(R,(a,b)=>{rail(a,b,y,true);beam(f,a,b,y-.353,.113,.113,glow,lit)});
       strip(m,P,y-.469,.471,cloud,metal);
       strip(m,P,y-.518,.073,glow,lit);
       strip(m,P.map(([x,z])=>[x*1.001,z*1.001]),y-.263,.189,0x465c73,metal);
       around(P,(a,b)=>wall(a,b,y-.469,.469,.062,'slab'));
       if(j===4)around(P,(a,b)=>rail(a,b,y))
     }else{
       const pts=P.map(p=>new T.Vector2(...p));
       for(let [a,b,c] of T.ShapeUtils.triangulateShape(pts,[]))m.face(atH(P[a],.008),atH(P[b],.008),atH(P[c],.008),atH(P[c],.008),sand,stone)
     }
     const F=rect(0,0,96.777-j*.71,52.42-j*.603,10.374,3);
     strip(far,F,y-.476,.554,cloud,metal);
     if(j===4){cap(far,F,y,silver,metal);break}
     const tint=F.map(([x,z])=>[x*1.003,z*1.003]);
     strip(far,tint,y+.081,.096,glow,lit);
     for(let k=0;k<16;k++){
       const u=mid(F[3],F[4],k/16),v=mid(F[3],F[4],(k+.236)/16);
       band(far,[u[0],u[1]+.13],[v[0],v[1]+.13],y+.261,h-.786,k%2?brass:silver,metal)
     }
     strip(far,F,y+.078,h-.48,marine,metal);
     const edge=P.map(([x,z])=>[x*.955,z*.909]);
     around(edge,(a,b,k)=>{
       if(j===0&&abs(a[0]+b[0])<12.1&&abs(a[1])>19){
         const t=4.38;
         band(m,a,b,t,h-t-.42,ink,metal);wall(a,b,t,h-t-.42,.256,'lintel');return
       }
       if((abs(a[0])>39||a[1]<-19)&&(k+j)%7<3){
         band(m,a,b,y,h-.453,pearl,stone);wall(a,b,y,h-.452,.26)
        }else windowBay(a,b,y,h-.44,4.857,k%2===0);
       windowTrim(a,b,P,j,k,y,h);
     });
     for(let s of S){
       for(let z of [-16.831,-1.892,16.831]){
         for(let x of [14.086,39.763]){
           if(j&&x<15&&abs(z)>16)continue;
           m.disc(x*s,y+h/2,z,.397,h,ivory,stone,10);box(x*s,z,.769,.769,y,y+h,'column');
           strip(f,ellipse(x*s,z,.47,.47,10),y,.306,brass,steel);
           strip(f,ellipse(x*s,z,.547,.547,12),y+h-.854,.328,wood,oak)
         }
       }
     }
     gallery(j)
   }
   const edge=court(4),put=ctx.skin(.188);
   const row=t=>edge.map(([x,z])=>[x*(1-t),roof+.362+5.814*t*(2-t),z*(1-t)]);
   for(let j=0;j<6;j++){
     let a=row(j/6),b=row((j+1)/6);
     around(a,(p,q,l,k)=>{
       m.face(p,q,b[k],b[l],blue,clear);put(p,q,b[k],b[l]);
       if(l%4===0&&j%2===0)box(p[0],p[2],.084,.084,p[1]-.103,p[1],'glass');
       if(l%2===0)f.pole(p,b[l],l%4?.038:.098,j%2?silver:brass,metal,3);
       if(j%2===1)f.pole(p,q,.032,silver,metal,3)
     })
   }
   box(0,0,.086,.086,roof+5.997,roof+6.186,'glass');
   entrance();mobile()
 }
 function entrance(){
   // A swept titanium fan. The edges lift clear of the central approach.
   const cover=ctx.skin(.29);
   const p=(u,v)=>[12.841*u,4.271+1.366*cos(u*PI*.51)+.41*v+.207*cos(3*PI*u)*v,
     L(21.57,28.96-2.071*u*u,v)];
   for(let j=0;j<32;j++){
     let a=j/16-1,b=a+.0625;
     const A=p(a,0),B=p(b,0),C=p(b,1),D=p(a,1);
     m.face(A,B,C,D,silver,metal);cover(A,B,C,D);
     const low=t=>up(t,-.292);
     m.face(low(A),low(B),low(C),low(D),wood,oak);
     m.face(C,D,low(D),low(C),cloud,metal);
     m.pole(low(C),low(D),.041,glow,lit,5);
     f.pole(low(D),low(A),.062,j%3?brass:glow,j%3?steel:lit,5)
   }
   for(let s of S){
     for(let j=0;j<9;j++){
       const a=[s*(7.139+.296*j),.01,24.869+.314*sin(.392*j)],b=up(p(s*(.397+.074*j),.721),-.231);
       m.pole(a,b,.117,j%3?silver:brass,metal,8);
       for(let k=0;k<4;k++){
         const t=(k+.5)/4;
         box(L(a[0],b[0],t),L(a[2],b[2],t),abs(b[0]-a[0])/4+.243,abs(b[2]-a[2])/4+.243,L(a[1],b[1],k/4),L(a[1],b[1],(k+1)/4),'pier')
       }
     }
     fern(s*14.631,0,26.91,1.191,2.391);
     for(let k=0;k<8;k++)tile(f,s*(2.32+k*.298),.011,25.277,.052,.013,8.941,k%2?brass:marine,steel)
   }
   piece(m,0,4.51,28.841,7.121,1.833,.371,ink,metal,'sign');
   plaque(0,5.423,29.047,title,'A  R  C     /     R I V E R     G A T E',6.831);
   for(let h of [4.49,6.34])tile(m,0,h,28.876,7.302,.061,.373,brass,metal)
 }
 function mobile(){
   // Three freeform sails: continuous seams and tensioned hems. The
   // lower tips float above the clear passage across the entrance hall.
   for(let j=0;j<3;j++){
     const a=tau*j/3+.48;
     const p=(t,k)=>{
       const w=5.6*(1-t)**.89*k,theta=a+1.842*t+.344*k,r=2.89-1.743*t+1.487*sin(t*PI);
       return [r*cos(theta)-w*sin(theta),5.27+t*(17.71-j*1.928)+k*(1-t)*1.514,r*sin(theta)+w*cos(theta)]
     };
     for(let l=0;l<22;l++){
       const u=l/22,v=(l+1)/22;
       for(let k=0;k<10;k++){
         let c=k/10,d=c+.1;
         f.face(p(u,c),p(u,d),p(v,d),p(v,c),k%4?j===0?blue:j===1?silver:brass:pearl,k%4?metal:mist);
         if(!l)f.pole(p(u,c),p(u,d),.033,glow,lit,5)
       }
       for(let k of [0,1])m.pole(p(u,k),p(v,k),.067,k?moon:silver,k?lit:metal,3);
       for(let k of [0,.25,.5,.75,1]){
         const A=p(u,k),B=p(v,k);
         box((A[0]+B[0])/2,(A[2]+B[2])/2,abs(A[0]-B[0])+.713,abs(A[2]-B[2])+.768,A[1]-.059,B[1]+.058,'sail')
       }
     }
     const tip=p(1,0);f.pole(tip,[tip[0],levels[4]+5.916,tip[2]],.019,silver,metal,4)
   }
   for(let r of [2.74,2.857,3.356,4.941,5.199])rim(f,ellipse(0,0,r,r*.954,60),ellipse(0,0,r+.061,r*.954+.061,60),.021,r>4?brass:marine,steel)
 }
 function lift(t){
   const x=t.x,z=door;
   const stops=levels.slice(0,t.n).map(h=>{const p=at(x,h,stop);return {x:p.x,y:p.y,z:p.z,yaw:PI-lot.a,pitch:-.037}});
   const labels=['江景商街 · 帆船池','二层书廊 · 轻食','三层青年设计','四层味觉工场','花园与天窗','弧桥 · 镜阵引光',t.k?'上弦餐厅':'江湾画廊','露台望远镜'];
   t.stops=stops;
   piece(m,x,0,z-2.02,4.372,levels[t.n-1]+3.393,4.04,ink,metal,'lift');
   t.open.forEach((j,l)=>{
     const y=levels[j];
     if(!t.public.includes(j)){
       // Satin doors remain legible without loading any room furniture.
       band(m,[x-1.121,z+.11],[x+1.121,z+.11],y,2.569,0x9babaf,metal);
       band(m,[x-.012,z+.117],[x+.012,z+.117],y,2.569,navy,metal);
       for(let a of S)band(m,[x+a*1.126,z+.105],[x+a*1.229,z+.105],y,2.689,brass,metal);
       band(m,[x-1.226,z+.105],[x+1.226,z+.105],y+2.569,.12,brass,metal)
     }else{
     for(let s of S){
       tile(m,x+.539*s,y+.02,z+.084,1.065,2.533,.128,0xa79d90,steel);
       tile(m,x+s*1.15,y,z+.107,.132,2.666,.214,brass,steel);
       tile(m,x+1.224*s,y+.083,z+.174,.027,2.517,.131,glow,lit);
       for(let k=0;k<7;k++){
         let u=x+s*(1.351+.117*k);
         band(f,[u-.031,z+.007],[u+.031,z+.101],y,3.23,k%3?wood:brass,oak)
       }
     }
     tile(f,x+1.551,y+1.058,z+.129,.254,.551,.133,ink,metal);
     tile(f,x+1.55,y+1.385,z+.208,.154,.047,.024,moon,lit);
     tile(m,x,y+2.546,z+.132,2.44,.117,.21,silver,metal);
     const glyph=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
     const line=[t.k?'cdefg':'abcefg',...String(j+1).split('').map(n=>glyph[+n]),'aefg'];
     line.forEach((g,k)=>{
       for(let [code,u,v,w,h] of [['a',0,2,2,0],['b',1,1,0,2],['c',1,-1,0,2],['d',0,-2,2,0],['e',-1,-1,0,2],['f',-1,1,0,2],['g',0,0,2,0]]){
         if(g.includes(code)){
           const X=x+.319*(k-(line.length-1)/2)+.089*u,r=.012+.041*w;
           band(f,[X-r,z+.068],[X+r,z+.068],y+2.962+.089*v-.04*h,.024+.082*h,k?glow:moon,lit)
         }
       }
     });
     if(!j)plaque(x,4.34,z+.09,t.id+' 座   /   '+t.n+' F','32 F    ·    S K Y    A R C',3.529);
     }
     act(x,y,stop,2.443,t.id+' 座观景梯 · '+(j+1)+'F',()=>{
       Trips.pick(title+' · '+t.id+' 座','当前 '+(j+1)+'F  ·  32F 空中换塔  ·  E 加快行程',t.open.map(n=>[
        (n+1)+'F　'+(offices.find(t,n)?.department||labels[t.public.indexOf(n)]),n===j?'当前层':offices.find(t,n)?.agency||'乘梯前往',
        ()=>Lift10.ride({id:ctx.id+t.id,title:title+' · '+t.id+' 座',from:j+1,to:n+1,stops,half:1.091,depth:1.76,slack:1.11,clearance:18.644}),n===j]))
     },'lift')
   })
 }
 function look(label,x,y,z,yaw,pitch,zoom=false){
   let mag=1;
   const s={title:label,kind:'rest9',scope104:label==='天台望远镜',pad:true,buttons:[['KeyE','离开',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot(title+' · '+label)]]};
   if(zoom)s.buttons.push(['KeyQ',()=>mag+'×',()=>mag=mag%3+1]);
   s.tick=(dt,j)=>{
     s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+dt*j.v,-1.249,1.249);
     Trips.status(label,(zoom?'Q 变焦 · ':'')+'拖动环顾 · 空格拍照 · E 离开')
   };
   s.lens=()=>{
     const a=yaw-s.pan,b=clamp(pitch+s.tilt,-1.414,1.414);
     Trips.gaze(at(x,y,z),at(x+sin(a)*cos(b),y+sin(b),z+cos(a)*cos(b)),62/mag)
   };Trips.begin(s)
 }
 function fern(x,y,z,r=.747,tall=1.281){
   f.disc(x,y+.331,z,r,.657,clayColor(1),stone,16);
   strip(f,ellipse(x,z,r+.013,r+.013,16),y+.526,.073,brass,steel);
   cap(f,ellipse(x,z,r*.939,r*.939,16),y+.67,0x423429,plain);
   box(x,z,r*1.932,r*1.932,y,y+.923,'pot');
   const N=tall>1.78?20:11;
   for(let j=0;j<N;j++){
     const theta=j*2.4+x+z,co=cos(theta),si=sin(theta),reach=r*(.542+j/N*.966),h=tall*(.751+.477*hash(j,floor(x*18)));
     const p=(t,v)=>{
       const d=.164*(.016+sin(PI*t)**.82)*v;
       return [x+reach*t*co-si*d,y+.65+h*t*(1.571-.537*t)-reach*.719*t*t-.391*abs(d),z+reach*t*si+d*co]
     };
     for(let k=0;k<4;k++){
       const u=k/4,v=u+.25;
       for(let d of S)f.face(p(u,0),p(u,d),p(v,d),p(v,0),[0x528465,0x8da453,0x4d7758,0x719857][(j+d+1)%4],plain);
       if(tall>1.74)f.face(p(u,0),p(u,.037),p(v,.037),p(v,0),0xa6b466,plain)
     }
   }
 }
 function pendant(x,top,z,d){
   band(f,[x-.014,z-.009],[x+.014,z+.009],top-d,d,brass,metal);
   for(let k=0;k<3;k++)strip(f,ellipse(x,z,.233-k*.04,.233-k*.04,10),top-d+.11*k,.102,k===1?glow:brass,k===1?lit:steel);
   cap(f,ellipse(x,z,.229,.229,12),top-d,glow,lit)
 }
 function couch(x,y,z,w,color,label){
   rounded(f,x,y,z,w,.292,1.132,.388,wood,oak);
   rounded(f,x,y+.288,z,w+.018,.247,1.161,.411,color,wool);
   rounded(f,x,y+.479,z-.386,w,.493,.283,.117,color,wool);
   for(let s of S){
     tile(f,x+s*(w/2-.152),y+.335,z,.282,.391,.954,color,wool);
     rounded(f,x+s*(w/2-.738),y+.519,z-.177,.633,.414,.27,.113,ivory,wool,2)
   }
   box(x,z,w+.037,1.181,y,y+1.023,'seat');
   act(x,y,z+1.371,1.417,label+' · 入座',()=>look(label,x,y+1.354,z+.07,0,-.143),'seat')
 }
 function table(x,y,z,s=1){
   f.disc(x,y+.397,z,.081,.757,brass,steel,8);
   f.disc(x,y+.063,z,.317,.097,ink,steel,10);
   // Same phase, radius and seam vertices for stone and brass.
   // No interpenetrating second cylinder, unchanged serving datum.
   const course=ellipse(x,z,.739,.739,36);
   cap(f,course.slice().reverse(),y+.8415,ivory,stone);
   cap(f,course,y+.7445,brass,steel);
   strip(f,course.slice().reverse(),y+.7445,.0385,brass,steel);
   strip(f,course.slice().reverse(),y+.783,.0585,ivory,stone);
   for(let k of S){
     const u=x+k*1.107;
     f.disc(u,y+.243,z,.092,.422,brass,metal,6);
     f.disc(u,y+.438,z,.379,.142,marine,wool,10);
     const p=t=>[u+.378*k*cos(t),z+.372*sin(t)];
     for(let j=-4;j<4;j++){
       const a=p(j*.304),b=p((j+1)*.304);
       band(f,a,b,y+.454,.459,marine,wool);band(f,a,b,y+.913,.047,brass,steel)
     }
     if(s===-1&&y===levels[42])continue;
     cap(f,ellipse(x+.329*k,z,.177,.177,12),y+.853,ivory,stone);
     strip(f,ellipse(x+.329*k,z,.099,.099,10),y+.853,.131,cloud,stone);
     cap(f,ellipse(x+.329*k,z,.079,.079,10),y+.99,0x613d2e,plain)
   }
   box(x,z,3.046,1.486,y,y+1.024,'table');
   const sit=()=>look('江景餐桌',x-1.103,y+1.392,z,1.172,-.227);
   act(x,y,z+1.441*s,1.481,'双人茶座 · 入座',s===-1&&y===levels[42]?()=>offices.dine(x,sit):sit,'table')
 }
 function sales(x,y,z,name,items,k,back=true,front=1){
   const list=items.split(' '),c=[marine,claret,navy,0x795443][k%4];
   const w=list.length===3?5.02:5.729;
   rounded(f,x,y,z,w,.942,1.486,.458,c,oak);
   rounded(f,x,y+.939,z,w+.094,.117,1.57,.479,ivory,stone);
   strip(f,rect(x,z,w+.025,1.51,.469),y+.123,.031,glow,lit);
   for(let j=-11;j<=11;j++){
     const u=x+j*.169;
     band(f,[u-.013,z+front*.746],[u+.013,z+front*.772],y+.207,.692,brass,steel)
   }
   box(x,z,w+.101,1.578,y,y+1.071,'counter');
   const goods=list.map((key,j)=>({key,x:(j-(list.length-1)*.5)*(list.length===3?1.347:1.084),y:1.056,z:.068,scale:1.003}));
   const fn=ctx.counter(name,x,y,z,front>0?0:PI,goods);
   meta.shops.push({x,y,z,front,name,goods});
   act(x,y,z+front*1.882,2.142,name+' · 挑选',fn,'retail');
   if(!back)return;
   const rear=z-2.564,short=y===levels[4],top=short?3.29:4.049;
   piece(f,x,y,rear,7.336,min(top,3.822),.389,c,oak,'case');
   for(let s of S){
     const t=x+s*3.38;
     piece(f,t,y,z,.106,min(top,3.964),.162,brass,metal,'post');
     tile(f,t,y+.121,z+.09,.043,2.842,.026,glow,lit);
     pendant(x+s*1.89,y+(short?2.533:3.801),z,short?.534:1.453);
     const u=x+s*2.167;
     for(let j=0;j<4;j++){
       tile(f,u,y+.569+j*.656,rear+.401,2.107,.054,.564,brass,steel);
       tile(f,u,y+.547+j*.656,rear+.646,2.065,.029,.036,glow,lit);
       for(let n=-1;n<=1;n++){
         const X=u+n*.557,h=.185+.235*hash(k+n*3,j);
         if((j+n+k)%2){
           const body=ellipse(X,rear+.449,.166,.166,8);
           strip(f,body,y+.631+j*.656,h,j%2?cloud:bronzeTint(k),plain);
           cap(f,body,y+.631+j*.656+h,brass,steel);
           strip(f,ellipse(X,rear+.449,.169,.169,8),y+.608+j*.656+h,.036,brass,steel)
         }else{
           tile(f,X,y+.625+j*.656,rear+.426,.392,h,.357,j%2?ivory:claret,wool);
           band(f,[X-.089,rear+.611],[X+.089,rear+.611],y+.737+j*.656,.059,brass,steel)
         }
       }
     }
     box(u,rear+.415,2.133,.574,y+.536,y+3.115,'case')
   }
   piece(f,x,y+top-.873,z,6.959,.873,.314,ink,metal,'sign');
   tile(f,x,y+top-.898,z+.136,6.837,.036,.097,glow,lit);
   sign(x,y+top-.44,z+.167,name,['R I V E R   /   A R C','T H E   P A N T R Y','S T U D I O','T A B L E    /    4'][k%4],3.236);
   for(let j=-5;j<=5;j++){
     const h=1.461+.648*cos(j*.742+k*.448);
     tile(f,x+.142*j,y+1.921-h*.5,rear+.284,.071,h,.091,j%3?brass:glow,j%3?steel:lit)
   }
   tile(f,x,y+.016,z-1.259,7.786,.016,5.538,0xbba994,wool)
 }
 function gallery(j){
   const y=levels[j],h=levels[j+1]-y;
   const shops=[
     [['云帆衣舍','breeze grove orchid'],['影像码头','lens kit sun goggles']],
     [['面包与书','loaf bun tea jam'],['江风轻食','bread coffee juice berry']],
     [['海边工房','postcard shell lamp flowers'],['潮水运动','kit towel goggles socks']],
     [['澜江小厨','fish meal tea salt'],['暮光甜点','coffee cake milk bun']]
   ][j];
   for(let k=0;k<2;k++){
     const s=S[k],x=s*(23.083+j*.585);
     sales(x,y,8.616,...shops[k],j);
     if(!j){
       sales(12.196*s,y,18.761,k?'岛屿花礼':'海岸香氛',k?'flowers postcard shell lamp':'soap towel sunscreen sun',k,false);
       sales(34.631*s,y,11.121,k?'旅行补给':'江畔烘焙',k?'water socks tea kit':'jam bun milk loaf',k+2);
       sales(s*23.831,y,-16.782,k?'时令水果':'桥边咖啡',k?'berry juice milk water':'coffee bread cake bun',k+1)
     }else{
       couch(18.326*s,y,-16.624,5.531,k?marine:claret,'天光回廊');
       if(j!==2)table(33.866*s,y,9.168);
       else sales(34.764*s,y,-15.421,k?'花房来信':'海风织物',k?'flowers jam postcard':'orchid grove breeze',2)
     }
     for(let z of [15.782,-14.476]){
       if(j===2&&z<0)continue;
       const u=s*33.092;
       table(u,y,z);pendant(u,levels[j+1]-.449,z,h-3.318)
     }
     fern(38.871*s,y,5.211,.868,1.559);
     if(!j||j===3)fern(s*17.039,y,-11.818,.914,1.991);
     if(j){
       fern(s*8.774,y,15.439,.787,1.56);
       couch(19.155*s,y,16.463,4.643,j%2?marine:claret,'临江雅座')
     }
     for(let i=-4;i<=4;i++){
       const X=s*(26.393+2.594*i);
       tile(f,X,levels[j+1]-.624,0,.099,.152,36.482,i%2?wood:brass,oak);
       if(i%2===0)tile(f,X,levels[j+1]-.649,0,.067,.029,36.451,glow,lit)
     }
     for(let u of [-18.962,18.962])for(let n=0;n<=8;n++){
       const X=s*(1.24+4.25*n);
       cap(f,ellipse(X,u,.163,.163,10),levels[j+1]-.538,glow,lit)
     }
     for(let k=0;k<2;k++){
       const X=s*(15.264+k*22.741);
       tile(f,X,y+.019,.144,.046,.012,39.11,bronzeTint(k),metal);
       tile(f,X+s*.097,y+.019,.144,.032,.012,39.11,navy,stone)
     }
   }
   if(j>0){
     const a=rect(0,0,27.883,33.842,10.843,8);
     around(a,(u,v)=>beam(f,u,v,y+.023,.082,.016,brass))
   }
 }
 function salons(t){
   const {s,x}=t,y=levels[t.n-4],h=levels[sky],garden=levels[4];
   sales(x+s*4.476,y,1.145,t.k?'上弦餐厅':'画廊纪念品',t.k?'meal juice tea cake':'postcard lens shell flowers',t.k?3:2);
   for(let k of S){
     table(x+k*4.78,y,6.132,-1);
     couch(x+k*6.566,h,-3.564,4.027,k>0?marine:claret,'弧桥候客席');
     fern(x+k*8.24,garden,5.242,.796,1.33)
   }
   couch(x-s*5.914,y,-3.822,4.18,marine,'云间沙龙');
   table(x+s*6.131,h,6.243);
   sales(x+s*4.343,garden,1.612,t.k?'花园茶坊':'晴空冰饮',t.k?'tea jam cake':'juice berry milk',1);
   table(x-s*5.848,garden,4.714);
   for(let k of S){
     couch(x+k*4.697,garden,18.931,4.292,marine,'屋顶花园');
     fern(x+k*7.83,garden,18.343,.897,1.411)
   }
 }
 // Two self-contained physical games. Only the current Trips session moves
 // the small subassemblies. No new game.tick or independent render loop.
 function regatta(){
   const x=6.837,z=5.755,y=.892;
   const w=6.18,d=9.92;
   rounded(f,x,0,z,w+.388,.797,d+.388,.727,navy,metal,5);
   rounded(f,x,.795,z,w+.351,.139,d+.351,.718,brass,steel,5);
   cap(f,rect(x,z,w,d,.643,5),.94,0x1d689d,metal);
   box(x,z,w+.392,d+.394,0,.951,'pool');
   const lane=[[-1.21,2.53],[1.147,.832],[-1.068,-1.048],[.93,-2.982]],aperture=.971;
   for(let [j,[u,v]] of lane.entries()){
     for(let s of S){
       const X=x+u+s*aperture;
       f.disc(X,1.022,z+v,.117,.16,s<0?claret:moon,s<0?steel:lit,12);
       f.disc(X,1.183,z+v,.027,.211,brass,metal,6);
       f.face([X,1.281,z+v],[X+s*.19,1.235,z+v],[X+.158*s,1.167,z+v],[X,1.159,z+v],s<0?0xee603c:ivory,wool);
       for(let n=1;n<=j+1;n++)f.disc(X+s*.234,.953,z+v+.091*n,.031,.014,glow,lit,6)
     }
     for(let j=0;j<11;j++)tile(f,x+u+(j-5)*.15,.946,z+v,.092,.008,.027,moon,lit)
   }
   for(let j=-20;j<=20;j++){
     tile(f,x+j*.142,.947,z-4.147,.141,.01,.112,j%2?cloud:navy,metal);
     for(let k of S)tile(f,x+k*2.817,.947,z+j*.202,.088,.012,j%5?.038:.105,silver,steel)
   }
   const boat=new T.Group();boat.name='银梭 · 试航艇';group.add(boat);
   const shell=new T.BufferGeometry(),pos=[],colors=[];
   function patch(a,b,c,d,tint){
     const C=new T.Color(tint);for(let p of [a,b,c,a,c,d]){pos.push(...p);colors.push(C.r,C.g,C.b)}
   }
   for(let s of S)for(let j=0;j<12;j++){
     const a=j/12,b=(j+1)/12,h=(u,k)=>[s*(.05+.152*sin(PI*u))*(1-.6*k),.137-.104*k,.441-.96*u];
     patch(h(a,0),h(b,0),h(b,1),h(a,1),s===1?silver:brass);
     patch(h(a,0),h(b,0),[0,.146,.441-.96*b],[0,.146,.441-.96*a],ivory);
     const sail=(u,k)=>[s*(.052+.129*k)*(1-u)+.089*sin(PI*u),.166+u*.882,(.36*k-.226)*(1-u)];
     patch(sail(a,0),sail(a,1),sail(b,1),sail(b,0),s>0?0xed7132:cloud)
   }
   shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));shell.computeVertexNormals();
   R8.draw(boat,shell,plain,'迎江 · 双面帆',false);
   function pose(u,v,du,t){
     boat.position.set(x+u,y+.071+.018*sin(t*4),z+v);
     boat.rotation.set(.047*cos(5*t),-.269*du,-.181*du,'YXZ')
   }
   pose(0,4.617,0,0);
   act(x,0,z+6.392,1.873,'微帆竞渡 · 掌舵',()=>{
     const s={kind:'riverSlalom10',title:'微帆竞渡',pad:true};
     function reset(){s.u=0;s.v=4.51;s.vx=0;s.gates=0;s.age=0;s.mode='ready';pose(0,s.v,0,0)}
     reset();
     s.buttons=[['KeyA','左舵',null,'hold'],['KeyD','右舵',null,'hold'],
       ['Space',()=>s.mode==='ready'?'启航':s.mode==='run'?'重新准备':'再来',()=>{if(s.mode==='ready')s.mode='run';else reset()},'main'],
       ['KeyE','离开',()=>Trips.leave(true)]];
     s.tick=(dt,j)=>{
       if(s.mode==='run'){
         const N=ceil(dt*100);
         for(let n=0;n<N&&s.mode==='run';n++){
           const step=dt/N;s.age+=step;
           const wind=.32*sin(s.age*1.714)+.157*cos(s.age*2.282);
           s.vx+=(j.h*2.746+wind-s.vx)*(1-Math.exp(-step*7.2));
           s.u=clamp(s.u+s.vx*step,-2.453,2.453);
           s.v-=step*(.947-.138*min(1,abs(s.vx)*.45));
           if(s.gates<lane.length&&s.v<=lane[s.gates][1]){
             if(abs(s.u-lane[s.gates][0])>aperture-.14)s.mode='miss';else s.gates++
           }
           if(s.v< -4.115)s.mode='won'
         }
       }
       pose(s.u,s.v,s.vx,s.t);
       const phase=s.mode==='run'?'穿过第 '+min(4,s.gates+1)+' 道旗门':s.mode==='miss'?'错过旗门 · 空格重置':s.mode==='won'?'顺利靠岸 · '+s.age.toFixed(2)+' 秒':'空格启航 · 从下向上穿过四对旗门';
       Trips.status(phase,'A / D 或摇杆掌舵 · '+s.gates+' / 4 · E 离开',s.gates/4)
     };
     s.lens=()=>Trips.gaze(at(x-1.63,10.934,z+.127),at(x-1.63,.961,z),clamp(2*atan2(5.12*innerHeight,8.935*innerWidth)*180/PI,64,122));
     s.free=()=>pose(0,4.617,0,0);Trips.begin(s)
   },'regatta')
 }
 function opticsTable(){
   const x=.008,y=levels[sky]+.938,z=-2.382;
   const bounds=[3.041,1.422];
   rounded(f,x,y-.938,z,6.425,.877,3.033,.367,navy,metal);
   rounded(f,x,y-.069,z,6.47,.089,3.127,.373,brass,steel);
   cap(f,rect(x,z,6.278,2.937,.303),y+.027,ink,metal);
   box(x,z,6.471,3.131,y-.938,y+.447,'case');
   const points=[[-1.872,.821],[-1.872,-.821],[1.872,-.821],[1.872,.821]];
   const bar=new T.BoxGeometry(1,1,1),mat=(color)=>new T.MeshBasicMaterial({color});
   const beamMat=mat(0xffbf56),mirrorMat=mat(0xa8e2fa),pickMat=mat(0xffffff);
   const rod=(material,sx,sy,sz)=>{
     const mesh=R8.draw(group,bar,material,'月弦 · 导光件',false);
     mesh.scale.set(sx,sy,sz);return mesh
   };
   const blades=points.map(([u,v],i)=>{
     f.disc(x+u,y+.071,z+v,.462,.081,marine,metal,22);
     f.disc(x+u,y+.118,z+v,.421,.026,brass,steel,20);
     const b=rod(mirrorMat,.972,.278,.096);
     b.position.set(x+u,y+.26,z+v);
     return b
   });
   const rays=Array.from({length:5},()=>rod(beamMat,1,.042,.052));
   const cursor=rod(pickMat,.228,.048,.199);
   const entry=rod(beamMat,.19,.234,.191),goal=rod(mirrorMat,.216,.226,.219);
   // Trace an axis-aligned ray exactly between the mirror centres. A mirror
   // maps (dx,dz) to (+dz,+dx) or (-dz,-dx) according to its diagonal.
   const puzzles=[[-3.04,.821,1,0,3.04,.821],[-1.872,1.422,0,-1,-1.872,-1.422]];
   function trace(s){
     const [a,b,h,k,endX,endZ]=puzzles[s.round];
     let px=a,pz=b,dx=h,dz=k,count=0;
     const seen=new Set();
     entry.position.set(x+a,y+.185,z+b);goal.position.set(x+endX,y+.192,z+endZ);
     rays.forEach(n=>n.visible=false);
     blades.forEach((o,k)=>o.rotation.y=-s.state[k]*PI/4);
     cursor.position.set(x+points[s.active][0],y+.159,z+points[s.active][1]+.509);
     for(let i=0;i<5;i++){
       let best=dx?bounds[0]-dx*px:bounds[1]-dz*pz,next=-1;
       for(let k=0;k<4;k++){
         const [u,v]=points[k],d=dx*(u-px)+dz*(v-pz);
         if(abs((u-px)*dz-(v-pz)*dx)<.001&&d>.001&&d<best){next=k;best=d}
       }
       const line=rays[i];line.visible=true;line.scale.x=best;
       line.position.set(x+px+dx*best*.5,y+.24,z+pz+dz*best*.5);
       line.rotation.y=dx?0:PI/2;px+=dx*best;pz+=dz*best;
       if(next<0||seen.has(next))break;
       seen.add(next);count++;
       const a=s.state[next];[dx,dz]=[a*dz,a*dx]
     }
     s.lit=count;s.done=count===4&&hypot(px-endX,pz-endZ)<.007;
     goal.material=s.done?pickMat:mirrorMat
   }
   const seed=()=>({round:0,state:[1,-1,-1,1],active:0});
   trace(seed());
   act(x,y-.938,z+2.728,1.459,'月弦光路 · 转动反射镜',()=>{
     const s={...seed(),kind:'riverOptic10',title:'月弦光路'};
     const select=d=>{s.active=(s.active+4+d)%4;trace(s)};
     s.buttons=[['KeyA','前一面',()=>select(-1)],['KeyD','后一面',()=>select(1)],
       ['Space',()=>s.done?(s.round?'重玩':'下一关'):'转镜',()=>{
         if(s.done){if(s.round)Object.assign(s,seed());else Object.assign(s,{round:1,state:[-1,-1,1,1],active:1})}
         else s.state[s.active]*=-1;
         trace(s)
       },'main'],['KeyE','离开',()=>Trips.leave(true)]];
     s.tick=()=>Trips.status(s.done?(s.round?'两道光路都已接通':'江面光路已接通 · 空格下一关'):'第 '+(s.round+1)+' 关 · 用四面镜把橙光送到蓝色方块',
       'A / D 选镜 · 空格旋转 · E 离开',s.done?1:s.lit/5);
     s.lens=()=>Trips.gaze(at(x,y+5.284,z+1.378),at(x,y+.231,z),clamp(2*atan2(3.526*innerHeight,5.169*innerWidth)*180/PI,44,121));
     s.free=()=>trace(seed());Trips.begin(s)
   },'mirrors')
 }
 // The west salon exhibits a continuous twenty-panel tide study. Its
 // sister in B has a folded acoustic ceiling and a perimeter dining bar.
 function suite(t){
   const {s,x}=t,y=levels[t.n-4],ceilY=levels[t.n-3]-.353;
   if(!t.k){
     const p=(a,u)=>[x+s*(7.374+.876*cos(a*PI)),L(-6.182,6.875,a)+u];
     // The retail display is on the west side, the gallery on the east.
     for(let k=0;k<20;k++){
       const a=k/20,b=(k+1)/20,A=p(a,.029),D=p(b,-.029);
       A[0]=2*x-A[0];D[0]=2*x-D[0];
       if(k<9)continue;
       band(f,A,D,y+.11,3.757,navy,metal);
       wall(A,D,y,3.922,.148,'art');
       const pts=(r,u)=>{
         const point=mid(A,D,r);
         return [point[0]-.091-.066*u,y+.527+2.992*u+.219*sin((a+r*.05)*PI*5+u*4),point[1]]
       };
       for(let i=0;i<12;i++){
         const l=i/12,h=(i+.966)/12;
         f.face(pts(0,l),pts(1,l),pts(1,h),pts(0,h),[silver,marine,ivory,blue,brass][(i+floor(k/3))%5],i%4?metal:steel)
       }
       beam(f,A,D,y+3.8,.114,.043,glow,lit)
     }
     act(x-s*5.671,y,1.32,1.574,'潮线浮雕 · 看细节',()=>look('潮线浮雕',x-s*5.018,y+1.735,1.44,1.417,.076,true),'art')
   }
   for(let k of S){
     const u=x+k*4.814;
     for(let j=0;j<11;j++){
       const X=u+(j-5)*.617;
       tile(f,X,ceilY-.324,1.871,.09,.323,13.82,j%2?wood:silver,j%2?oak:metal);
       if(j%3===0)tile(f,X,ceilY-.341,1.867,.062,.028,13.61,glow,lit)
     }
     for(let j=-1;j<=1;j++)pendant(u+j*.564,ceilY,6.141,2.116+.322*cos(j*2.722))
   }
 }
 function welcome(){
   // The clear central aisle is framed by the regatta and the tea lounge.
   couch(-7.424,0,2.914,5.72,claret,'水院沙发');
   table(-6.662,0,7.477);
   fern(-10.844,0,5.912,1.084,2.841);
   fern(-4.549,0,10.532,.779,1.671);
   for(let i=0;i<4;i++){
     let y=levels[i],h=levels[i+1]-y;
     for(let k of S){
       const x=k*(21.191+i*.784);
       const z=19.992-i*.332;
       piece(m,x,y+3.517,z,11.182,.851,.331,[navy,claret,marine,0x725041][i],metal,'sign');
       for(let a of S){
         piece(f,x+5.231*a,y,z,.134,h-.47,.148,brass,metal,'post');
         tile(f,x+5.231*a,y+.11,z+.09,.046,3.271,.023,glow,lit)
       }
       band(m,[x-5.461,z+.182],[x+5.461,z+.182],y+3.52,.054,glow,lit);
       sign(x,y+3.994,z+.179,['江岸甄选','味觉书房','潮流工坊','云上餐厅'][i],['R I V E R    S E L E C T','F O L I O','S T U D I O','T A B L E    4'][i],3.214)
     }
   }
 }
 // Bake the interior lettering once. Large public nameplates still use
 // R8's managed plaque texture cache. Interior signs share one draw call.
 function atlas(){
   const W=1536,H=Math.ceil(words.length/3)*128;
   const tex=R8.canvasTexture(W,H,p=>{
     p.textAlign='center';p.textBaseline='middle';
     words.forEach(({a,b},i)=>{
       const x=256+512*(i%3),y=floor(i/3)*128;
       p.fillStyle='#fff2dc';p.font='500 58px "Songti SC",serif';p.fillText(a,x,y+48,469);
       p.fillStyle='#efbe86';p.font='500 24px Georgia,serif';p.fillText(b,x,y+98,477)
     })
   },title+' · 内街');
   const coords=[],uv=[],ix=[];
   words.forEach(({x,y,z,w},i)=>{
     const n=coords.length/3;
     for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       coords.push(x+a*w/2,y+b*.389,z);
       uv.push((i%3+(a===-1?.006:.994))/3,1-(floor(i/3)*128+(b>0?2:126))/H)
     }
     ix.push(n,n+1,n+2,n,n+2,n+3)
   });
   const geom=new T.BufferGeometry();geom.setIndex(ix);
   geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false});
   R8.draw(group,geom,mat,'商廊 · 铭牌',false).renderOrder=4
 }

 // Additional mall finishes. The glass uses the existing bank shader's
 // sky, sun, fog and day/night uniforms, with a selectively backed soffit.
 function winterGlass(){
   if(clear.userData.riverArc)return;
   clear.userData.riverArc=true;
   clear.fragmentShader=clear.fragmentShader.replace('#include <tonemapping_fragment>',`
     #ifndef TOWER_BAY
     if(pos.y < 23.46 && abs(facet10.y)<.36) {
       float level = pos.y < 7.24 ? pos.y / 7.24 : fract((pos.y-7.24)/5.41);
       float highStrip=smoothstep(.67,.94,level);
       float wave=.5+.5*sin(pos.x*.66+floor(pos.y*.186)*.98+.51*pos.z);
       float loft=.24+.67*smoothstep(.28,.8,wave);
       float warmCove=exp(-118.*(level-.758)*(level-.758));
       vec3 streetSky=mix(vec3(.039,.116,.242),vec3(.313,.466,.602),rim);
       vec3 through=mix(.64*env+.47*streetSky,
         vec3(.036,.083,.156)+vec3(.57,.301,.107)*loft*(.72+warmCove*.79),night);
       through*=1.-.52*highStrip;
       gl_FragColor=vec4(through,.302+.256*grazing+.214*highStrip+.132*night);
     }
     #endif
     #include <tonemapping_fragment>`);
 }
 function windowTrim(a,b,P,j,k,y,h){
   const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5,front=v>17;
   // Light the recess in alternating bays and bring forward only the
   // paired projecting jambs. Keep the central opening clear.
   const main=abs(u)>8&&front;
   const screen=main&&floor((abs(u)+.27)/3.07)%5===j%2;
   const s=u<0?-1:1;
   const A=mid(a,P[k],.47),B=mid(b,P[(k+1)%P.length],.47);
   if(screen){
     band(m,A,B,y,h-.474,j===2?0x916955:ink,metal);
     wall(A,B,y,h-.47,.118,'panel');
     for(let n=0;n<9;n++){
       const p=mid(A,B,(n+.11)/9),q=[p[0]+.107,p[1]+.196];
       band(f,p,q,y+.368,h-.986,n%3?brass:glow,n%3?steel:lit)
     }
   }
   if(main){
     const U=mid(a,A,.64),V=mid(b,B,.64);
     band(m,U,V,y+h-1.17,.709,ink,metal);
     band(m,A,B,y+h-1.019,.052,glow,lit);
     if(j>0&&abs(u)>11&&abs(u)<38){
       const C=mid(a,P[k],.868),D=mid(b,P[(k+1)%P.length],.868);
       band(m,C,D,y+.051,.531,0x40556b,metal);
       band(f,C,D,y+.466,.063,brass,steel);
       wall(C,D,y,.643,.139,'planter');
       for(let n=0;n<10;n++){
         const p=mid(C,D,(n+.5)/10),seed=k*47+n+j*301;
         const H=.299+.414*hash(seed,4),drift=.63*(hash(seed,7)-.5);
         const c=[0x446645,0x88a462,0x5e804e,0x588162,0x345941][n%5];
         const leaf=(t,l)=>[p[0]+drift*t+l*.116*sin(t*PI),y+.538+H*t*(1.638-t*1.137),p[1]+.21*t-.13+l*.061];
         for(let e=0;e<3;e++)f.face(leaf(e/3,-1),leaf(e/3,1),leaf((e+1)/3,1),leaf((e+1)/3,-1),c,plain)
       }
       if(k%2===0)band(m,C,D,y+.578,.198,0x597755,plain)
     }
   }
   if(k%3!==0||front&&abs(u)<8)return;
   const r=mid(a,P[k],.737),q=[r[0]+s*.127,r[1]+.056];
   m.face(atH(a,y),atH(a,y+h-.51),atH(r,y+h-.51),atH(r,y),0x718395,metal);
   band(m,r,q,y,h-.503,brass,metal);
   wall(a,r,y,h-.506,.162,'fin')
 }
 // Continuous foliage bed and a wind-shaped palm at each street seat.
 function isle(x,z,sign,h){
   const p=rect(x,z,8.23,1.822,.896,6),c=rect(x,z,8.292,1.875,.927,6);
   strip(m,p,.013,.529,0x8c877c,stone);cap(m,p,.536,0x485645,plain);
   strip(f,c,.139,.041,glow,lit);strip(f,c,.485,.061,brass,steel);
   rounded(f,x,.516,z+.593,5.873,.116,.601,.267,wood,oak,4);
   box(x,z,8.242,1.816,0,.648,'planter');
   const X=x+sign*2.316;
   const arc=t=>[X+.461*sign*sin(t*PI*.75),.52+t*h,z-.328+.29*t];
   for(let j=0;j<7;j++)m.pole(arc(j/7),arc((j+1)/7),.162-.0086*j,0x806447,oak,7);
   box(X+.274*sign,z-.194,.726,.571,.491,h+.55,'trunk');
   const top=arc(1);
   for(let j=0;j<14;j++){
     const a=j*2.4+x,co=cos(a),si=sin(a);
     const len=1.686+.962*hash(j,75),high=2.715-j*.139;
     const spine=t=>[top[0]+co*len*t,top[1]+high*t-1.712*t*t,top[2]+si*min(1.063,len)*t];
     const blade=(t,s)=>{const p=spine(t);let w=(.054+.272*sin(PI*t))*s;return [p[0]-si*w,p[1]-.18*abs(w),p[2]+co*w]};
     for(let n=0;n<8;n++){
       const u=n/8,v=u+.125;
       for(let s of S)f.face(spine(u),spine(v),blade(min(1,v+.054),s),blade(u+.04,s),[0x2e5440,0x688c52,0x4c763e,0x8b9d61][(j+s+1)%4],plain);
       if(n%2===0)m.face(blade(u,-.817),blade(min(1,u+.25),-.817),blade(min(1,u+.25),.817),blade(u,.817),0x416245,plain)
     }
   }
   for(let n=0;n<38;n++){
     const X=x-3.774+n*.201,H=.41+hash(n,756)*.529;
     const point=(t,u)=>[X+t*.222*sin(n)+u*.141*sin(t*PI),.523+H*t-.154*t*t,z-.23+t*.354*cos(n)+u*.116];
     for(let j=0;j<3;j++)f.face(point(j/3,1),point(j/3,-1),point((j+1)/3,-1),point((j+1)/3,1),[0x598048,0x628867,0x749454,0xb1ab6b][n%4],plain)
   }
   for(let s of S){
     const u=x+s*3.486;
     f.disc(u,.938,z,.069,.837,brass,steel,8);
     f.disc(u,1.372,z,.124,.206,glow,lit,8)
   }
 }
 function forecourt(){
   // Hand-set bronze veins divide dark river granite from the pale arcade.
   for(let s of S){
     isle(23.957*s,29.719,s,4.283);
     isle(38.167*s,28.48,-s,3.734);

     for(let j=0;j<5;j++){
       let X=s*(3.119+j*.33),Z=22.675;
       tile(m,X,.014,Z,.323,.007,15.538,j%2?0x8b8577:0x355573,stone);
       tile(f,X+s*.159,.022,Z,.023,.008,15.538,brass,metal)
     }
     for(let j=0;j<17;j++)tile(f,s*(7.033+j*2.467),.013,28.856,.032,.011,4.064,0x6e7c86,metal);
     for(let j=0;j<3;j++){
       const x=s*(8.924+j*1.177);
       tile(m,x,.018,27.02,.344,.012,4.66,j===1?0x5b7482:0xb7a993,stone)
     }
   }
   for(let r of [2.014,2.144,2.628,2.723,5.724,5.876]){
     const x=ellipse(0,22.457,r,r*.699,48),b=ellipse(0,22.457,r+.047,r*.699+.047,48);
     rim(f,x,b,.033,r<2.3?navy:brass,steel)
   }
   for(let j=0;j<24;j++){
     const a=tau*j/24,b=a+PI/24,d=j%3===0?1.833:1.276;
     f.face([0,.037,22.457],[d*cos(a),.037,22.457+d*.699*sin(a)],[d*.413*cos(b),.037,22.457+d*.287*sin(b)],[.199*cos(b),.037,22.457+.14*sin(b)],j%3?marine:brass,metal)
   }
 }
 // Rear gallery and shop windows; walk-through axis remains entirely free.
 function arcade(j){
   const y=levels[j],h=levels[j+1]-y,top=y+h-.477;
   for(let s of S){
     const x=s*9.896,z=-17.294;
     const C=[ink,0x874b3f,0x395b70,0x644635][j];
     const [label,stock]=[
       s<0?['珍珠与海','shell lamp postcard']:['花屿选物','flowers jam tea'],
       s<0?['手冲工房','coffee bun juice']:['岛屿烘焙','cake loaf milk'],
       s<0?['光学实验室','lens kit sunscreen']:['远行皮具','socks sun goggles'],
       s<0?['日落餐台','meal bread water']:['江畔茶室','tea cake berry']
     ][j];
     piece(f,x,y,z-2.086,7.131,h-.489,.372,C,oak,'case');
     for(let k of S){
       const u=x+k*3.296;
       piece(f,u,y,z-.567,.246,h-.474,2.684,wood,oak,'case');
       tile(f,u,y+.117,z+.794,.131,h-.783,.035,glow,lit);
       tile(f,u,y+.111,z+.825,.049,h-.775,.034,brass,metal)
     }
     // Cove-highlighted tapered arch with a projecting lintel.
     const p=(a,d)=>[x+3.283*cos(a),y+2.421+sin(a)*1.719+d,z+.733];
     for(let k=0;k<20;k++){
       const a=k*PI/20,b=(k+1)*PI/20;
       const A=p(a,0),B=p(b,0);
       f.face(A,B,[B[0],top,z+.733],[A[0],top,z+.733],C,metal);
       f.face(A,B,p(b,.111),p(a,.111),brass,metal);
       f.face(A,B,[B[0],B[1],z-1.882],[A[0],A[1],z-1.882],wood,oak)
     }
     sign(x,y+3.422,z-1.847,label,'A R C    /    '+(j+1)+'   F',3.397);
     for(let n=0;n<3;n++){
       const Y=y+.749+n*.689;
       tile(f,x,Y,z-1.539,5.636,.082,.73,wood,oak);
       tile(f,x,Y+.037,z-1.165,5.627,.049,.023,glow,lit);
       for(let a=-6;a<=6;a++){
         const u=x+a*.408,d=.207+.264*hash(a,j*5+n+31);
         tile(f,u,Y+.082,z-1.539,.317,d,.326,[brass,ivory,claret,marine,sand][(n+a+j+6)%5],a%3?plain:metal);
         band(f,[u-.107,z-1.364],[u+.107,z-1.364],Y+.158,.031,pearl,stone)
       }
     }
     box(x,z-1.548,5.647,.772,y+.416,y+2.826,'case');
     sales(x,y,z,label,stock,j,false);
     tile(f,x,y+.029,z+1.381,6.613,.012,4.541,0x987f65,wool);
     const X=34.323*s,Z=19.587;
     const caption=[['海风与芳香','晴光花舍'],['航海书局','面包工坊'],['锦缎衣橱','旅行商店'],['上游厨房','林间茶舍']][j][s===1?1:0];
     // A product showcase with bronze jambs and a backlit stone spine.

     piece(f,X,y,Z-1.067,7.258,4.161,.238,C,metal,'display');
     for(let k=-10;k<=10;k++){
       let u=X+k*.326;
       band(f,[u-.033,Z-.948],[u+.033,Z-.816],y+.042,4.091,k%4?wood:brass,oak)
     }
     for(let k of S){
       const u=X+k*3.396;
       piece(f,u,y,Z+.161,.118,4.361,2.548,brass,metal,'post');
       tile(f,u,y+.08,Z+1.447,.064,4.071,.083,glow,lit)
     }
     piece(f,X,y+3.13,Z+1.306,6.884,1.17,.252,C,metal,'sign');
     tile(f,X,y+3.058,Z+1.43,6.962,.072,.076,glow,lit);
     sign(X,y+3.743,Z+1.446,caption,'S A L O N    /    '+(j+1)+' F',3.823);
     for(let k=-2;k<=2;k++){
       const w=k*1.18,u=X+w,t=1.42+.36*cos(k*1.682+j);
       const p=ellipse(u,Z+.27,.486,.473,12);
       strip(f,p,y,t,k%2?clayColor(0):marine,stone);
       cap(f,p,y+t,ivory,stone);
       const q=ellipse(u,Z+.27,.404,.396,12);
       strip(f,q,y+t,.052,glow,lit);
       const ring=(a,d)=>[u+.035*d+.34*cos(a)+.061*sin(a*2),y+t+.468+.414*sin(a),Z+.27+.146*sin(2*a)+d*.057];
       for(let b=0;b<12;b++){
         const a=TAU*b/12,c=a+TAU/12;
         f.face(ring(a,-1),ring(c,-1),ring(c,1),ring(a,1),k%2?brass:cloud,metal)
       }
     }
     box(X,Z+.26,5.712,.968,y,y+2.644,'display')
   }
   // Fluted barrel soffit and floor-number lettering seen from below.
   const ceiling=levels[j+1]-.536;
   for(let n=-6;n<=6;n++){
     const x=n*.743;
     tile(f,x,ceiling-.204,-17.923,.088,.21,4.967,n%3?wood:brass,oak);
     if(n%3===0)tile(f,x,ceiling-.226,-17.923,.059,.023,4.9,glow,lit)
   }
   piece(f,0,ceiling-1.416,-17.136,9.373,1.276,.211,ink,metal,'sign');
   tile(f,0,ceiling-1.423,-17.012,9.407,.079,.061,brass,metal);
   sign(0,ceiling-.766,-17.016,['A 座    /    江岸商街    /    B 座','风味与书廊','设计与旅途','云端美食'][j],
      (j+1)+' F     •     S K Y   B R I D G E    3 2 F',5.273);
   if(!j){
     // Resolved portals on either side of the rear exit.
     for(let k of S){
       piece(f,k*5.094,y,-19.828,.421,6.64,.721,navy,metal,'post');
       for(let n=-1;n<=1;n++)tile(f,k*5.094+n*.13,y+.169,-19.46,.029,6.173,.033,n?brass:glow,n?metal:lit)
     }
   }
 }
 function pendantCourt(){
   // Cross-ribbed lantern canopy and a suspended necklace of cast glass.
   for(let j=0;j<4;j++){
     const h=levels[j+1]-.473;
     for(let k=0;k<3;k++){
       const path=ellipse(0,0,11.887+.289*k,16.343+.289*k,60);
       around(path,(a,b)=>{
         band(f,a,b,h-.198,.196,k===1?bronzeTint(j):0x785339,oak);
         if(k===1)band(f,a,b,h-.271,.075,glow,lit)
       })
     }
   }
   for(let n=0;n<54;n++){
     const a=tau*n/54,r=5.299+.237*cos(6*a);
     const x=r*cos(a),z=6.746*sin(a),y=4.129+1.762*(1+cos(3*a+.48));
     if(x>3&&z>-.5)continue;
     const p=ring=>ellipse(x,z,ring,ring*.847,6);
     const mid=p(.179),base=p(.024);
     around(mid,(u,v,k,l)=>{
       f.face(atH(u,y),atH(v,y),atH(base[l],y+.812),atH(base[k],y+.812),k%2?silver:glow,k%2?metal:lit);
       f.face(atH(u,y),atH(v,y),atH(base[l],y-.456),atH(base[k],y-.456),k%2?brass:blue,metal)
     });
     band(f,[x-.009,z],[x+.009,z],y+.792,levels[4]+3.041-y,silver,metal)
   }
   // Bronze skirts at the atrium edge form a backlit wave from each floor.
   for(let j=0;j<3;j++){
     const y=levels[j+1];
     for(let k=0;k<64;k++){
       const u=k*tau/64,v=(k+1)*tau/64;
       const p=(a,z)=>[cos(a)*11.657,y-.412-z*(.412+.36*sin(4*a+j)),15.97*sin(a)];
       f.face(p(u,0),p(v,0),p(v,1),p(u,1),k%5?brass:ivory,metal);
       f.face(p(u,.884),p(v,.884),p(v,.978),p(u,.978),glow,lit)
     }
   }
 }

 // Garden threshold seen beyond the sail sculpture. The continuous
 // dark frieze is split into two directional pylons and a narrow gold arch.
 function innerGate(){
   for(let s of S){
     const x=s*5.061,z=-14.411;
     const outer=rect(x,z,1.409,1.46,.411,4),bezel=rect(x,z,1.506,1.557,.459,4);
     strip(f,outer,.017,4.098,0x173b57,metal);
     cap(f,outer,4.11,brass,steel);
     strip(f,bezel,.137,.079,glow,lit);
     strip(f,bezel,3.842,.071,brass,steel);
     box(x,z,1.501,1.557,0,4.118,'directory');
     for(let k=-3;k<=3;k++){
       const u=x+.113*k;
       band(f,[u-.017,z+.747],[u+.017,z+.747],.249,1.478+.366*cos(k*.92),k%2?brass:wood,steel)
     }
     for(let k=0;k<3;k++){
       const a=[x+s*(.062+k*.219),2.568,z+.752],b=[a[0]-s*.144,2.763,a[2]],c=[b[0],2.377,a[2]];
       for(let p of [b,c])f.face(p,a,[a[0]-s*.034,a[1],a[2]],[p[0]-s*.034,p[1],p[2]],glow,lit)
     }
     sign(x,3.265,z+.761,s<0?'A 座':'B 座',s<0?'5 4   F':'4 6   F',1.116);
     // The suspended ribbon follows the arch and continues across the end wall.
     for(let n=0;n<9;n++){
       const u=s*(5.384+n*.612),h=.678+1.476*sin((n+1)*PI/10);
       tile(f,u,5.357-h*.48,-16.428,.263,h,.091,n%3===1?brass:wood,n%3===1?steel:oak);
       tile(f,u,5.367-h*.481,-16.373,.026,h,.017,n%2===1?glow:brass,n%2===1?lit:metal)
     }
     fern(s*7.377,0,-10.913,1.179,2.687);
     for(let j=-2;j<=2;j++)pendant(x+j*.279,6.677,z,1.437+.61*cos(j*.821));
     const base=[s*4.391,-12.561],end=[s*16.55,-6.862];
     for(let j=0;j<4;j++)beam(f,[base[0]+j*.122*s,base[1]],[end[0],end[1]+j*.122],.027,.052,.015,j%2?brass:navy)
   }
   const p=(u,r)=>[4.977*cos(u),3.522+(1.628+r)*sin(u),-14.571+r*.398];
   for(let k=0;k<36;k++){
     let a=PI*k/36,b=PI*(k+1)/36;
     for(let r of [.029,.22,.395]){
       f.face(p(a,r),p(a,r+.136),p(b,r+.136),p(b,r),r===.22?glow:brass,r===.22?lit:steel)
     }
   }
   box(0,-14.471,10.018,.249,3.498,5.696,'arch')
 }
 function regattaFinish(){
   const cx=6.837,z=5.755;
   for(let s of S){
     for(let n=0;n<5;n++){
       const u=cx+s*(2.517+.151*n);
       band(f,[u-.038,z+5.147],[u+.038,z+5.147],.078,.634,n%2?brass:marine,metal)
     }
   }
   sign(cx,.45,z+5.165,'微帆竞渡','R I V E R    S L A L O M',3.064);
   // Faceted, shallow wakes are below the skiff and the course markers.
   for(let k=0;k<46;k++){
     const X=cx+(hash(k,847)-.5)*5.187,Z=z+(hash(256,k)-.5)*8.63;
     const wave=(t,b)=>[X+.73*t-.371,.9432,Z+.042*cos(t*5.81)+b*.019*sin(t*PI)];
     for(let j=0;j<5;j++)f.face(wave(j/5,-1),wave(j/5,1),wave((j+1)/5,1),wave((j+1)/5,-1),k%3?0x5f9ac3:0x28537a,metal)
   }
 }

 const words=[],sign=(x,y,z,a,b,w)=>words.push({x,y,z,a,b,w});
 winterGlass();podium();forecourt();pendantCourt();
 for(let t of towers){shell(t);lift(t);salons(t);suite(t)}
 welcome();bridge();regatta();opticsTable();
 // Append the new stores after all existing racks and actions, preserving
 // stable checkout identifiers and the gameplay order.
 for(let j=0;j<4;j++)arcade(j);
 innerGate();regattaFinish();atlas();
 offices.finish();
 const garden=[[towers[0].x,stop],[-21,stop],[-21,towers[0].gardenZ],[-12.336,towers[0].gardenZ],
    [-12.336,16.475],[12.316,16.475],[12.316,towers[1].gardenZ],[towers[1].x,towers[1].gardenZ],[towers[1].x,stop]];
 meta.routes=[
   [0,[[0,31],[0,12.147],[6.837,12.147]]],
   [0,[[0,31],[0,15.272],[-23.083,15.272],[-23.083,10.498]]],
   [0,[[0,0],[0,stop],[-shaftX,stop]]],
   [0,[[0,0],[0,stop],[shaftX,stop]]],
   [levels[4],garden],
   [levels[sky],[[-shaftX,stop],[-shaftX,0],...meta.cross,[shaftX,0],[shaftX,stop]]]
 ];
 meta.cameras=[
   ['日景过江',[87,96,241],[0,107,0],55],
   ['夜间正立面',[-42,85,227],[0,108,0],56],
   ['远景帆影',[187,131,765],[0,107,0],20],
   ['临街门厅',[1.34,1.63,30.97],[0,4.24,3.12],66],
   ['悬帆天井',[-2.41,1.637,14.83],[.316,9.49,.415],68],
   ['首层柜台',[-20.74,1.622,12.74],[-23.083,1.81,8.616],61],
   ['二层俯瞰',[.741,8.894,15.21],[0,4.879,1.233],66],
   ['花园穹顶',[.047,25.104,17.166],[-13,28,-2],67],
   ['弧桥',[ -13.41,124.082,.386],[11.267,124.443,2.19],69],
   ['江景餐厅',[27.85,168.46,4.69],[34.33,168.43,2.89],65],
   ['天台',[ -31.51,211.83,1.713],[-23,210.28,8.213],63]
 ];
 return meta
}
