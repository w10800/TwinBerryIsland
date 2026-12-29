// 栖光号 · 江心双茗. Metres in vessel coordinates. No room light probe,
// environment map, extra pass or render target follows the launch.
// The stone, deck feet, seat upholstery and all moving details use the
// same parent transform as the saloon. Only the tea seeks the horizon.
const VesselTea42=(()=>{
 'use strict';
 const {PI,cos,sin,sqrt,max,min,abs,hypot,pow}=Math,tau=PI*2;
 const ink=0x153b48,jade=0x267779,mist=0x9ac7bb,ivory=0xfff1d6,foam=0xf6e4c4,
   bronze=0xa8783e,gilt=0xd5a55e;
 const atlas=[],layouts=[],boats=[],pads=[],feet=[],tableHeight=.725;
 const glazes=Object.freeze(['陈皮红茶','茉莉清茶']);
 const colors=new Map();
 function linear(c){
   if(!colors.has(c))colors.set(c,new T.Color(c));
   return colors.get(c)
 }
 // Read only the dry surface triangles of the original R8 hull. These
 // arrays are in ship-local coordinates, before motion and hull cloning.
 // The ground pads are cut to the crown of the deck at fabrication time.
 let triangles;
 function deckAt(parent,x,z){
   if(abs(z)<3&&abs(x)<2.322&&parent.y<3)return 1.3885; // rug in the lounge
   const high=parent.y>3;
   if(!triangles){
     triangles=[];
     for(const o of parent.hull.children){
       if(o.material!==R8.ipe)continue;
       const a=o.geometry.attributes.position,p=o.geometry.index;
       for(let i=0;i<p.count;i+=3){
         const get=j=>new T.Vector3().fromBufferAttribute(a,p.getX(i+j));
         const A=get(0),B=get(1),C=get(2);
         if(![A,B,C].every(v=>v.y>=4.038&&v.y<=4.16)&&![A,B,C].every(v=>v.y>=1.337&&v.y<1.426))continue;
         const dx=B.x-A.x,dz=B.z-A.z,ux=C.x-A.x,uz=C.z-A.z,det=dx*uz-ux*dz;
         if(abs(det)<1e-9)continue;
         triangles.push({A,dx,dz,ux,uz,det,dy:B.y-A.y,uy:C.y-A.y})
       }
     }
   }
   let h=-Infinity;
   for(const t of triangles){
     if((t.A.y>3)!==high)continue;
     const x0=x-t.A.x,z0=z-t.A.z;
     const a=(x0*t.uz-z0*t.ux)/t.det,b=(z0*t.dx-x0*t.dz)/t.det;
     if(a>=-1e-5&&b>=-1e-5&&a+b<=1.00001)h=max(h,t.A.y+a*t.dy+b*t.uy)
   }
   if(!Number.isFinite(h))throw Error('栖光号 · 底座超出甲板 '+[x,z]);
   return h
 }
 function plinth(m,x,y,z,w,d,h,r,round){
   // The open stern has raised fore/aft caulking strips. Four bolted
   // standoffs straddle them. The continuous sole above those standoffs
   // clears the highest batten. No ship planking is moved or cut.
   if(z< -5){
     const lo=-.009,heel=round?.038:.051;
     for(const i of [-1,1])for(const k of [-1,1]){
       const u=x+i*(round?.068:.354),v=z+k*(round?.132:.219);
       fit(m,u,y,v,heel*2,heel*2,lo,heel,true,12)
     }
     if(round)m.disc(x,y+(h+lo)/2,z,r,h-lo,ink,R8.plain,24);
     else m.panel(x,y+(h+lo)/2,z,w,h-lo,d,ink,R8.plain);
     return
   }
   fit(m,x,y,z,w,d,h,r,round,round?24:16)
 }
 function fit(m,x,y,z,w,d,h,r,round,N){
   const base={hull:m.parent.parent,y};
   const ends=[];
   for(let i=0;i<N;i++){
     const s=round?tau*i/N:(Math.floor(i/4)+(i%4)/3)*PI*.5;
     const k=i<N/4||i>=3*N/4?1:-1,l=i<N/2?1:-1;
     const u=x+k*(w*.5-r)+r*cos(s),v=z+l*(d*.5-r)+r*sin(s);
     const low=deckAt(base,u,v);
     ends.push([u,low,v])
   }
   // The cambered deck is triangulated. Split every straight foot edge
   // wherever it crosses a deck crease. Linear interpolation between the
   // two outer endpoints alone bridges the fold by several millimetres.
   const ring=[];
   for(let j=0;j<N;j++){
      const p=ends[j],q=ends[(j+1)%N];ring.push(p);
      if(abs(z)<3&&y<3)continue;
      const vx=q[0]-p[0],vz=q[2]-p[2],cuts=[];
      function cross(X,Z,dx,dz){
        const denominator=vx*dz-vz*dx;
        if(abs(denominator)<1e-10)return;
        const ax=X-p[0],az=Z-p[2];
        const t=(ax*dz-az*dx)/denominator,f=(ax*vz-az*vx)/denominator;
        if(t>1e-6&&t<.999999&&f>=-1e-6&&f<=1.000001)cuts.push(t)
      }
      for(const {A,dx,dz,ux,uz} of triangles){
         if((y>3)!==(A.y>3))continue;
         cross(A.x,A.z,dx,dz);cross(A.x,A.z,ux,uz);
         cross(A.x+dx,A.z+dz,ux-dx,uz-dz)
      }
      let last=-1;
      for(const t of cuts.sort((a,b)=>a-b)){
         if(abs(t-last)<1e-6)continue;
         const u=p[0]+t*vx,v=p[2]+t*vz;ring.push([u,deckAt(base,u,v),v]);last=t
      }
   }
   const top=y+h;
   const cap=p=>[p[0],top,p[2]];
   for(let i=0;i<ring.length;i++){
     const p=ring[i],q=ring[(i+1)%ring.length];
     m.face(p,cap(p),cap(q),q,0x142e36,R8.plain);
     m.face([x,top,z],cap(q),cap(p),[x,top,z],ink,R8.plain)
   }
   feet.push({x,y,z,top,ring})
 }
 function base(m,x,y,z,r,paint,brass){
   const contact=r*.478;
   plinth(m,x,y,z,2*contact,2*contact,.027,contact,true);
   // A single continuous turned column. The walnut skirt and raised
   // fiddle share a machined shoulder below the original stone top.
   const n=32,profile=[
     [contact,.027],[r*.511,.029,ink,paint],[r*.511,.04,ink,paint],[r*.491,.046,gilt,brass],
     [.113,.05,ink,paint],[.087,.064,bronze,brass],[.061,.095,bronze,brass],
     [.055,.116,ink,paint],[.055,.548,ink,paint],[.061,.554,gilt,brass],[.061,.568,bronze,brass],
     [.078,.588,bronze,brass],[r*.75,.603,0x704b38,R8.ipe],[r-.018,.607,0x77523a,R8.ipe],
     [r-.004,.616,0x875839,R8.ipe],[r-.003,.666,0x795135,R8.ipe],[r,.669,gilt,brass],
     [r,.676,bronze,brass],[r-.005,.68,gilt,brass],[r-.018,.68,gilt,brass],
     [r-.018,.724,jade,paint],[r-.02,.73,gilt,brass],[r-.027,.734,gilt,brass],
     [r-.033,.731,bronze,brass],[r-.036,.725,bronze,brass],[r-.039,.725,ivory,stoneFace]
   ];
   const point=(j,i)=>[x+profile[j][0]*cos(tau*i/n),y+profile[j][1],z+profile[j][0]*sin(tau*i/n)];
   for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++){
      m.face(point(j-1,i),point(j,i),point(j,i+1),point(j-1,i+1),profile[j][2],profile[j][3])
   }
   // This disc's exact top is the seating datum, not the brass lip.
   m.disc(x,y+.706,z,r-.039,.038,ivory,stoneFace,n);
   layouts.push({x,y:y+tableHeight,z,r,zone:y>3?'top':z<-5?'stern':'saloon'})
 }
 // Welded cushion rings. A broad flattened hem, swelling middle and
 // compressed upper corners give the bolster a real seat contact patch.
 const textile=new Map();
 function cushionGeometry(bias,dir){
   const id=bias+2*dir;if(textile.has(id))return textile.get(id);
   const xyz=[],ix=[],stitches=[],n=20;
   const h=[0,.007,.028,.092,.191,.287,.354,.385,.396],
         w=[.121,.146,.168,.182,.176,.181,.17,.146,.082],
         d=[.044,.055,.071,.089,.097,.084,.056,.03,.011];
   const sp=(s,k)=>Math.sign(s)*pow(abs(s),k);
   for(let j=0;j<h.length;j++)for(let i=0;i<n;i++){
     let t=i*tau/n,u=sp(cos(t),.768),v=sp(sin(t),.714),a=j/(h.length-1);
     let x=u*w[j]+bias*(.032*a-.018),y=h[j]+a*.022*u*bias,
       z=dir*(-.074-.209*a+d[j]*v-.008*cos(9*u)*sin(PI*a));
     if(j>=6)y-=.013*(1-u*u)*pow((j-6)/2,2);
     if(i===n/4||i===3*n/4)z-=dir*.006*v*sin(PI*a);
     // Limit the stuffed back in the rotated backrest frame. The
     // central contact surface is y=.475 on the pad, z=.088 on the back.
     const back=(.088-sin(.164)*(y-.216))/cos(.164)-.354;
     z=dir*max(dir*z,back);
     xyz.push(x,y,z);
     if(j>0){
       const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;
       if(dir>0)ix.push(k,k+n,l+n,k,l+n,l);
       else ix.push(l,l+n,k+n,l,k+n,k)
     }
   }
   const last=(h.length-1)*n;
   for(let j=1;j<n-1;j++){
     if(dir>0)ix.push(0,j,j+1,last,last+j+1,last+j);
     else ix.push(0,j+1,j,last,last+j,last+j+1)
   }
   // A continuous sewn welt travels around the narrow side of the bag.
   for(let j=0;j<h.length;j++)stitches.push(xyz.slice(j*n*3,j*n*3+3));
   for(let j=h.length-1;j>=0;j--)stitches.push(xyz.slice((j*n+n/2)*3,(j*n+n/2)*3+3));
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(ix);g.computeVertexNormals();
   textile.set(id,{g,stitches});return textile.get(id)
 }
 function settee(m,x,y,z,w){
    plinth(m,x,y,z,w-.127,.646,.019,.13,false)
 }
 function pillow(m,x,y,z,w,k,dir,cushion){
   const a=x+k*(w/2-.349),h=y+.475;
   const {g,stitches}=cushionGeometry(k,dir);
   m.primitive(g,a,h,z,1,1,1,k>0?0xe2a75b:0x96c9bb,pillowCloth);
   const pts=stitches.map(([u,v,t])=>[a+u,h+v+.0035,z+t]);
   for(let i=1;i<pts.length;i++)m.pole(pts[i-1],pts[i],.0033,k>0?0xe9b568:0x8cb6b3,cushion,4);
   m.pole(pts[0],pts.at(-1),.0033,0xc7bc9d,cushion,4);
   pads.push({x:a,y:h,z,k,dir,w});
 }
 // All profiles below are measured from the stone face. The cup foot
 // rests in the flat centre of the dished saucer, not on its raised rim.
 const matH=.0055,bed=.0105,foot=matH+bed,lip=foot+.094,level=foot+.0775;
 const spacing=.192,cz=-.019,seal=.0575;
 const DRY=0,GLAZE=1,METAL=2,TEA=3,SILICONE=4,LINEN=5,INFUSION=6;
 function service(tier){
   const n=[36,20,16][tier],a=[],c=[],norm=[],tex=[],ix=[],parts=[];
   function piece(name,k,fn){
     const first=a.length/3,index=ix.length;
     fn();
     parts.push({name,k,first,end:a.length/3,index,last:ix.length})
   }
   function vertex(x,y,z,dye,material=0,dx=0,dz=0,normal=null){
     const id=a.length/3,clr=typeof dye==='number'?linear(dye):dye;
     a.push(x,y,z);c.push(clr.r,clr.g,clr.b);tex.push(material,dx,dz);
     norm.push(normal);return id
   }
   const face=(i,j,k,l,reverse=false)=>{
     if(reverse)ix.push(i,l,k,i,k,j);else ix.push(i,j,k,i,k,l)
   };
   // Rings follow the profile from the underside to the inside wall.
   // Duplicate a seam only for a material change or a real sharp arris.
   function turn(x,z,y,rows,count=n,shift=0){
     // Only reshape the five outer shoulder stations of the jasmine
     // cup. The drinking lip, socket and inner wall retain their radii.
     if(shift>0)for(let j=8;j<=12;j++){
        const row=rows[j];row[0]+=.00275*pow(sin(PI*(row[1]-.021)/.042),2)
     }
     // Preserve the actual support and wet-wall sections. Only omit
     // subpixel intermediate fillets in the distance.
     if(tier===2){
       const samples=rows.length===33?[0,2,3,5,8,9,10,11,12,15,17,20,23,25,27,30,32]:
          rows.length===20?[0,2,3,6,8,9,10,12,15,17,19]:
          rows.length===6?[0,2,4,5]:null;
       if(samples)rows=samples.map(i=>rows[i])
     }
     let prev;
     for(let j=0;j<rows.length;j++){
       const [r,h,tint,ch=GLAZE,flute=0]=rows[j];
       const ring=[];
       for(let i=0;i<count;i++){
         const t=tau*i/count;
         const rad=r+flute*cos(t*12),du=rad*cos(t),dv=rad*sin(t);
         const wave=Math.max(0,1-abs(h-.067)/.016)*shift;
         ring.push(vertex(x+du,y+h+wave*sin(3*t+.43),z+dv,tint,ch,ch===TEA?du:0,ch===TEA?dv:0))
       }
       if(prev)for(let i=0;i<count;i++){
         const k=(i+1)%count;
         if(r===0)ix.push(prev[i],ring[i],prev[k]);
         else if(rows[j-1][0]===0)ix.push(prev[i],ring[i],ring[k]);
         else face(prev[i],ring[i],ring[k],prev[k])
       }
       prev=ring
     }
   }
   // Rounded hemispherical ends on the woven mat and napkin use actual
   // turnbacks. Their lower footprint is exactly the supporting surface.
   function rounded(x,z,w,d,r,rows,segments){
     let prev;
     for(let [row,[h,bevel,dye,kind]] of rows.entries()){
       const ring=[];
       for(let side=0;side<4;side++)for(let j=0;j<=segments;j++){
         const t=(side+j/segments)*PI/2;
         const xx=x+(side===0||side===3?1:-1)*(w/2-r)+(r-bevel)*cos(t);
         const zz=z+(side<2?1:-1)*(d/2-r)+(r-bevel)*sin(t);
         ring.push(vertex(xx,h,zz,dye,kind))
       }
       const top=row===rows.length-1;
       const mid=top?vertex(x,h,z,dye,kind,0,0,[0,1,0]):-1;
       for(let j=0;j<ring.length;j++){
          const k=(j+1)%ring.length;
          if(prev)face(prev[j],ring[j],ring[k],prev[k]);
          if(top)ix.push(ring[k],ring[j],mid)
       }
       prev=ring
     }
   }
   function flat(x,y,z,w,d,col,ch=DRY){
     const p=(u,v)=>vertex(x+u*w*.5,y,z+v*d*.5,col,ch,0,0,[0,1,0]);
     face(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
   }
   piece('mat',0,()=>{
     rounded(0,cz,.666,.291,.138,[[0,.001,0x193e41,DRY],[.0018,0,ink,DRY],
         [.0037,0,0xb39265,DRY],[matH,.002,0xa28258,SILICONE],[matH,.009,0x29565a,SILICONE]],[9,5,3][tier]);
   });
   // Flat feet are represented by real annuli. Identical contact radii
   // and gold pinstripes are kept even in the lowest tier.
   function setting(k){
     const x=k*spacing;
     const celadon=k>0?0x3c817d:0x245665,high=k>0?0xaed4be:0x5e969f;
     piece('saucer',k,()=>turn(x,cz,matH,[
       [0,.0023,0xbcb9aa],[.042,.0023,0xbcb9aa],[.045,0,0xb0aba0],[.052,0,0xb0aba0],
       [.054,.0038,foam],[.083,.0084,ivory],[.108,.0164,ivory],[.114,.02,high],
       [.115,.0227,gilt,METAL],[.113,.0248,gilt,METAL],[.108,.0245,ivory],
       [.104,.0233,ivory],[.103,.023,celadon],[.098,.0213,celadon],[.097,.0209,ivory],
       [.078,.014,ivory],[.058,.0114,foam],[.049,bed,0xd3c5ab],[.038,bed,0xb3a58b],[0,bed,0x978469]
     ]));
     const fl=tier===0?.00105:0;
     // The inside wall is cylindrical across the entire tea band. Its
     // radius matches the drink ring at each angular sample in all LODs.
     piece('cup',k,()=>turn(x,cz,foot,[
       [0,.0021,foam],[.024,.0021,foam],[.026,0,0xbaab90],[.032,0,0xab956e],
       [.033,.003,bronze,METAL],[.033,.006,gilt,METAL],[.036,.008,celadon],
       [.045,.014,celadon],[.052,.022,celadon],[.055,.03,celadon],
       [.057,.037,celadon,GLAZE,fl*.47],[.06,.048,celadon,GLAZE,fl],
       [.062,.059,high,GLAZE,fl*.63],[.0625,.063,high],[.0625,.0645,gilt,METAL],
       [.0626,.0661,gilt,METAL],[.0627,.0675,high],[.0629,.071,celadon],
       [.063,.083,celadon],[.0633,.088,celadon],[.064,.09,bronze,METAL],
       [.0639,.092,gilt,METAL],[.063,.0938,ivory],[.061,.094,ivory],[.059,.093,ivory],
       [seal,.091,ivory],[seal,.085,ivory],[seal,.071,0xeee1c7],[seal,.067,0xe0d7bb],
       [.053,.043,ivory],[.045,.025,ivory],[.032,.014,ivory],[0,.014,ivory]
     ],n,k*.0026));
     piece('handle',k,()=>{
       // Flattened bow-shaped ear with splayed roots. Both attachment
       // loops meet the ceramic between the two walls; no open gap.
       const nodes=[[.0604,.08,.008],[.066,.08,.008],[.076,.081,.0063],
         [.093,.0785,.0055],[.101,.071,.0054],[.1018,.059,.0057],
         [.094,.048,.0059],[.08,.039,.0057],[.067,.033,.0061],
         [.0605,.032,.0071],[.0527,.032,.0075]];
       if(k>0){
         nodes[3]=[.092,.074,.0057];nodes[4]=[.0955,.065,.0059];
         nodes[5]=[.095,.055,.0056];nodes[6]=[.087,.044,.0051]
       }
       const curve=new T.CatmullRomCurve3(nodes.map(p=>new V(...p)),false,'catmullrom',.375);
       const samples=[26,17,12][tier],round=[10,8,6][tier];let prior;
       for(let j=0;j<=samples;j++){
         const t=j/samples,v=curve.getPoint(t),d=curve.getTangent(t);d.z=0;d.normalize();
         const ring=[];
         for(let i=0;i<round;i++){
           const th=tau*i/round,a=cos(th)*v.z,b=sin(th)*v.z*1.16;
           const dye=j===1||j===samples-1?gilt:i===0?high:celadon;
           ring.push(vertex(x+k*(v.x-a*d.y),foot+v.y+a*d.x,cz+b,dye,dye===gilt?METAL:GLAZE))
         }
         if(prior)for(let i=0;i<round;i++){const b=(i+1)%round;face(prior[i],ring[i],ring[b],prior[b],k>0)}
         prior=ring
       }
     });
     const dark=k>0?0x748c31:0x7d3010,clear=k>0?0xc0c85b:0xd57928;
     piece('liquid',k,()=>turn(x,cz,level,[
       [seal,.00155,dark,TEA],[seal-.001,.00035,clear,TEA],[seal-.0024,0,dark,TEA],
       [.046,0,dark,TEA],[.028,0,clear,TEA],[0,0,clear,TEA]
     ]));
     // Dried mandarin ribbon in the left cup, jasmine and two leaf tips
     // in the right. Both share the gravity correction of the tea itself.
     function afloat(u,v,h,dye){return vertex(x+u,level+h,cz+v,dye,INFUSION,u,v)}
     if(tier<2)piece('aroma',k,()=>{
       if(k<0){
         const a=(f,j)=>{
           const t=1.2+f*4.86,r=.022+.015*f+.0034*j;
           return afloat(.004+cos(t)*r,sin(t)*r,(j?0:.0017)+.0007*sin(t*3),j?0xe79d3d:0xffdda2)
         };
         for(let j=0;j<20;j++){const u=j/20,v=(j+1)/20;face(a(u,0),a(v,0),a(v,1),a(u,1))}
       }else{
         for(let j=0;j<6;j++){
            const t=j*tau/6,pt=(u,v)=>afloat(.011+u*cos(t)-v*sin(t),-.007+u*sin(t)+v*cos(t),.0007+u*.1,0xfff0cc);
            face(pt(0,0),pt(.007,.004),pt(.014,0),pt(.007,-.004))
         }
         for(let i of [0,.007])face(afloat(-.035,.007+i,.00053,0x708142),afloat(-.031,.018+i,.00097,0x63712b),
           afloat(-.01,.023+i,.00055,0x627b3c),afloat(-.026,.011+i,.00066,0xa4a14c))
       }
     });
   }
   setting(-1);setting(1);
   const floral=WindowSet103.audit().geometry('posy',tier);
   // Read the dipped vase, natural rolled petals and leaves without
   // touching the master, its pigments, or its environment lighting.
   const px=.007,pz=.194,scale=.794,shorten=.742;
   const plateY=.004;
   piece('socket',0,()=>turn(px,pz,0,[[0,0,ink,DRY],[.058,0,ink,DRY],[.061,.002,bronze,METAL],
      [.060,.005,gilt,METAL],[.055,.006,bronze,METAL],[.048,plateY,ink,DRY],[0,plateY,ink,DRY]],tier===0?40:20));
   piece('vase',0,()=>{
     const {position:p,normal:v,color:albedo,surface103:finish}=floral.attributes;
     const first=a.length/3;
     for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=albedo.getX(i),b=albedo.getZ(i);
        const gold=(finish?.getY(i)??0)>.55;
        const glaze=gold||y<.176&&hypot(x,z)>.016;
        const dye=gold?gilt:glaze?(y<.029?0x173747:y>.15?0x72a59f:0x265365):
          r>.56?(b<.42?0xefab43:y>.32?0xffedcc:0xf7b898):r>.11?0x739262:0x346851;
        vertex(px+x*scale,plateY+y*shorten,pz+z*scale,dye,gold?METAL:glaze?GLAZE:DRY,0,0,[v.getX(i),v.getY(i)*scale/shorten,v.getZ(i)])
     }
     for(const idx of floral.index.array)ix.push(first+idx)
     // The lowest export omits fine tip foliage. Continue the two
     // measured stems so the centreline silhouette does not collapse.
     if(tier===2)for(const [dx,h,dz] of [[.038,.385,-.021],[-.036,.264,.01]]){
       const leaf=(t,u,v,b)=>vertex(px+(dx*t+u)*scale,plateY+shorten*(.139+(h-.139)*t+b),pz+(dz*t+v)*scale,0x477554,DRY);
       face(leaf(0,-.002,0,0),leaf(0,.002,0,0),leaf(1,.002,0,0),leaf(1,-.002,0,0));
       for(let i=0;i<5;i++){
          const a=i*2.317+(dx<0?1.674:0),t=.366+i*.15,c=cos(a),s=sin(a);
          face(leaf(t,0,0,0),leaf(t,.019*c+.013*s,.019*s-.013*c,.019),
               leaf(t,.041*c,.041*s,.035),leaf(t,.019*c-.013*s,.019*s+.013*c,.021))
       }
     }
   });
   // Sepals run from each measured branch tip into the undersides of
   // the petals. An unbroken brass neck sits below the leaf canopy.
   piece('calyx',0,()=>{
     for(const [x,y,z]of [[-.059,.346,-.031],[.074,.318,-.023],[-.011,.279,.077]]){
       const p=(r,t,h)=>vertex(px+x*scale+r*cos(t),plateY+shorten*y+h,pz+z*scale+r*sin(t),0x69814b,DRY);
       for(let j=0;j<5;j++){const u=j*tau/5;face(p(.0018,u,-.009),p(.006,u+.57,-.004),p(.012,u,.002),p(.006,u-.57,-.004))}
     }
   });
   // Napkin: a continuous double fold and two nautical thread lines.
   const fz=-.246,foldH=.010;
   piece('napkin',0,()=>{
     rounded(0,fz,.281,.134,.018,[[0,.003,ink,LINEN],[.003,0,seaCloth,LINEN],[.005,.001,ink,LINEN],
       [.008,0,seaCloth,LINEN],[foldH,.003,seaCloth,LINEN],[foldH,.006,seaCloth,LINEN]],tier?2:5);
     for(const k of [-1,1])for(let j of [0,1])flat((.108+j*.009)*k,foldH+.0002,fz,.004,.12,0xe6c785,LINEN)
   });
   piece('spoon',0,()=>mountSpoon(WindowSet103.audit().geometry('cup',min(1,tier)),fz,foldH,vertex,ix,()=>a.length/3));
   const g=new T.BufferGeometry();
   g.name='栖光 · 双茗 '+tier;
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.setAttribute('tea42',new T.Float32BufferAttribute(tex,3));
   g.setIndex(ix);g.computeVertexNormals();
   const N=g.attributes.normal,t=new V();
   for(let i=0;i<norm.length;i++){
      let v=norm[i];
      if(v)t.set(...v).normalize();
      else if(tex[i*3]===TEA||tex[i*3]===INFUSION)t.set(0,1,0);
      else if(t.fromBufferAttribute(N,i).lengthSq()<.25)t.set(0,1,0);
      else continue;
      N.setXYZ(i,t.x,t.y,t.z)
   }
   g.userData.pieces42=parts;
   g.computeBoundingBox();g.computeBoundingSphere();return g
 }
 const seaCloth=0x457b7c;
 // The editable Blender cup master contains a separate planished spoon.
 // Find its two connected parts by 3D position, not swatch number or a
 // particular baked atlas. Form the tail and settle the spoon on the linen.
 function mountSpoon(source,z,y,vertex,ix,length){
   const {position:p,normal:n,surface103:fin}=source.attributes,indices=source.index.array;
   const parent=new Map(),points=new Map(),ids=[];
   const root=i=>{while(parent.get(i)!==i)i=parent.get(i);return i};
   function link(i){
     if(parent.has(i))return root(i);
     const key=p.getX(i)+':'+p.getY(i)+':'+p.getZ(i);
     if(!points.has(key))points.set(key,i);
     parent.set(i,points.get(key));return root(i)
   }
   for(let j=0;j<indices.length;j+=3){
     const i=indices[j];
     if((fin&&fin.getY(i)<.57)||p.getY(i)>.04)continue;
     const a=link(i);
     for(let k=1;k<3;k++)parent.set(link(indices[j+k]),a);
     ids.push(j)
   }
   const parts=new Map();
   for(const i of parent.keys()){
     if(!parts.has(root(i)))parts.set(root(i),[]);
     parts.get(root(i)).push(i)
   }
   const metal=[...parts.values()].filter(group=>group.every(i=>p.getZ(i)>.045));
   if(metal.length!==2)return;
   metal.sort((a,b)=>Math.min(...a.map(i=>p.getX(i)))-Math.min(...b.map(i=>p.getX(i))));
   // A handle formed for a saucer rides too high over flat linen.
   // Sweep its turned-down tip into a second bearing, keeping the join
   // to the bowl unchanged, then solve the two-point resting angle.
   const bend=i=>max(0,(p.getX(i)+.033)/.132);
   const heightOf=i=>p.getY(i)-.0117*bend(i)**2;
   function bottom(part,k){let b=1;for(const i of part)b=min(b,k*p.getX(i)+heightOf(i));return b}
   let lo=-.14,hi=.14;
   for(let j=0;j<24;j++){
     const m=(hi+lo)*.5;
     if(bottom(metal[0],m)>bottom(metal[1],m))lo=m;else hi=m
   }
   const C=1/sqrt(1+lo*lo),S=lo*C,offset=y-C*bottom(metal[0],lo);
   const map=new Map();
   for(const part of metal)for(const i of part){
     map.set(i,length());
     const nx=n.getX(i)+.0234/.132*bend(i)*n.getY(i);
     vertex((C*p.getX(i)-S*heightOf(i))-.013,offset+S*p.getX(i)+C*heightOf(i),z+p.getZ(i)-.071,
       0xe3b675,METAL,0,0,[C*nx-S*n.getY(i),S*nx+C*n.getY(i),n.getZ(i)])
   }
   for(const j of ids)if(map.has(indices[j]))ix.push(map.get(indices[j]),map.get(indices[j+1]),map.get(indices[j+2]))
 }
 const pillowCloth=R8.finish('栖光 · 滚绳绣线',islandTextures.fabric,[2.28,2.49,2.27],2.832,.116,21,0x2c2923,.75);
 const stitch=pillowCloth.onBeforeCompile;
 pillowCloth.customProgramCacheKey=()=>'pearl/linen42';
 pillowCloth.onBeforeCompile=(sh,...args)=>{
    stitch.call(pillowCloth,sh,...args);
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       float h42=millP.y-(millP.y>3.?4.593:millP.z< -5.?1.866:1.862);
       float tide42=h42-.083-.021*sin(millP.x*16.1+.8)-.009*sin(millP.x*28.3);
       float foot42=max(.00001,fwidth(tide42));
       float stitch42=1.-smoothstep(.0012,.0019+foot42,min(abs(tide42),abs(tide42-.011)));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.964,.854,.664),stitch42*.72*(1.-smoothstep(.004,.009,foot42)));
    `)
 };
 // Contact is shaded directly on the stone in the vessel's frame.
 const stoneFace=R8.finish('栖光 · 贝砂面与茶席落影',islandTextures.stone,[.36,.33,.36],3.43,.058,48,0x38362f,.85);
 const prepareStone=stoneFace.onBeforeCompile;
 stoneFace.customProgramCacheKey=()=>'pearl/tea-stone42a';
 stoneFace.onBeforeCompile=(sh,...args)=>{
   prepareStone.call(stoneFace,sh,...args);
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 m42=vec2(abs(millP.x),millP.z);
       vec2 x42=millP.y>3.?vec2(1.188,-.067):millP.z< -5.?vec2(1.841,-9.109):vec2(1.361,0.);
       m42-=x42;
       float stitched42=length(max(abs(m42-vec2(0.,-.019))-vec2(.195,.0075),0.))-.138;
       float band42=length(max(abs(m42-vec2(0.,-.246))-vec2(.1225,.049),0.))-.018;
       float foot42=length(m42-vec2(sign(millP.x)*.007,.194))-.061;
       float dark42=exp(-91.*max(0.,min(min(stitched42,band42),foot42)));
       float vase42=exp(-21.*max(.0,foot42));
       outgoingLight*=1.-.38*dark42-.17*vase42;
       #include <opaque_fragment>`)
 };
 const material=new T.MeshPhongMaterial({name:'栖光 · 江心釉、茶汤与舷窗反光',color:0xffffff,
   shininess:63,specular:0x535555,vertexColors:true,side:T.DoubleSide});
 material.customProgramCacheKey=()=>'pearl/afloat42d';
 material.onBeforeCompile=sh=>{
   sh.uniforms.teatime42=nightMix;
   const code='varying vec3 vesselP42; varying float kind42; varying float deck42;\n';
   sh.vertexShader=code+'attribute vec3 tea42;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     kind42=tea42.x;
     vesselP42=position;
     mat4 world42=modelMatrix;
     deck42=0.;
     #ifdef USE_INSTANCING
       world42*=instanceMatrix;
       deck42=instanceMatrix[3].y>3.?2.:instanceMatrix[3].z< -5.?1.:0.;
     #endif
     if(abs(kind42-3.)<.25 || kind42>5.75){
       // tea42.yz is relative to THIS drink's centre. Solve for world Y
       // in the full hull transform, including the marked cup's yaw.
       transformed.y-=dot(vec2(world42[0].y,world42[2].y),tea42.yz)/max(.82,world42[1].y);
     }`);
   sh.fragmentShader=code+'uniform float teatime42;\n'+sh.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
       float d42=length(vViewPosition);
       float macro42=1.-smoothstep(1.91,7.16,d42);
       float pottery42=1.-step(.49,abs(kind42-1.));
       float brass42=1.-step(.49,abs(kind42-2.));
       float teaSkin42=1.-step(.49,abs(kind42-3.));
       vec2 loc42=vesselP42.xz;
       vec2 offset42=vec2(abs(loc42.x)-.192,loc42.y+.019);
       float nearCup42=length(offset42);
       vec2 yarn42=loc42*vec2(303.,449.);
       vec2 nyq42=1.-smoothstep(vec2(.139),vec2(.475),fwidth(yarn42));
       if(kind42>3.75&&kind42<5.25){
         vec2 warp42=sin(yarn42*6.2831853)*nyq42;
         float woven42=warp42.x*.108+.043*warp42.y+.041*warp42.x*warp42.y;
         float pad42=1.-step(.49,abs(kind42-4.));
         float wick42=exp(-49.*max(0.,nearCup42-.052));
         diffuseColor.rgb*=1.+woven42*macro42-.38*pad42*wick42;
       }
       // Local motifs follow the thrown body. The lower rail recalls
       // the white and gold stripes on the actual hull.
       float dial42=atan(offset42.y,offset42.x+.0000005);
       float wave42=vesselP42.y-.058-.0044*cos(4.*dial42)-.0019*sin(8.*dial42);
       float edge42=max(.00036,min(.0038,fwidth(wave42)));
       float lune42=(1.-smoothstep(.00055,.00085+edge42,abs(wave42)))*macro42;
       if(pottery42>.5&&nearCup42<.073&&nearCup42>.054&&vesselP42.y<.071){
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.876,.674,.334),lune42*.79);
       }
       if(teaSkin42>.5){
          float tint42=smoothstep(.012,.057,nearCup42);
          diffuseColor.rgb*=vec3(.954,1.,.87)+vec3(.233,.201,.151)*tint42;
       }
       float toe42=exp(-106.*abs(nearCup42-.033))*(1.-smoothstep(.0165,.026,vesselP42.y));
       diffuseColor.rgb*=1.-.268*toe42;
       if(nearCup42<.1&&pottery42>.2){
          if(deck42>.5&&deck42<1.5)diffuseColor.rgb*=vec3(.923,.961,1.17);
          if(deck42>1.5)diffuseColor.rgb*=vec3(1.146,1.012,.912);
       }`)
    .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
       specularStrength*=.104+.69*pottery42+.831*brass42+.397*teaSkin42;`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       if(teaSkin42>.5)normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));`)
    .replace('#include <opaque_fragment>',`
       // No hotel PMREM. The bright lobe is a soft moving sky band.
       // The secondary amber rim is the shaded, warm ceiling in the cabin.
       vec3 eye42=normalize(vViewPosition);
       vec3 ray42=inverseTransformDirection(reflect(-eye42,normal),viewMatrix);
       float rim42=pow(clamp(1.-abs(dot(eye42,normal)),0.,1.),3.1);
       float stripe42=exp(-30.*abs(ray42.y-.172));
       float river42=smoothstep(-.61,.88,ray42.y);
       vec3 sky42=mix(vec3(.021,.137,.138),vec3(.471,.743,.926),river42);
       vec3 catch42=mix(sky42,vec3(.037,.066,.092),teatime42);
       catch42+=vec3(.75,.84,.88)*stripe42*(.77-.553*teatime42);
       float shine42=.173*pottery42+.262*brass42+.091*teaSkin42;
       outgoingLight+=shine42*catch42*(.111+rim42);
       vec3 amber42=vec3(1.,.625,.312);
       outgoingLight+=teatime42*(.21*diffuseColor.rgb+.026*shine42*stripe42)*amber42;
       #include <opaque_fragment>`)
 };
 const temp=new V(),inverse=new T.Quaternion();
 function get(tier){
   if(!atlas[tier]){
     const g=service(tier);
     partial9.compress?.(g,material);
     atlas[tier]=g
   }
   return atlas[tier]
 }
 function bins(boat,tier){
   if(boat.batches[tier])return boat.batches[tier];
   const mesh=new T.InstancedMesh(get(tier),material,layouts.length);
   mesh.name='栖光 · 陈皮红茶与茉莉清茶 · '+['近','中','远'][tier];
   mesh.visible=false;mesh.count=0;mesh.receiveShadow=true;mesh.castShadow=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   boat.fine.add(mesh);
   return boat.batches[tier]={mesh,selected:packScene9.selected(mesh),n:0}
 }
 function update(cam,quality){
   const q=quality===0?0:quality===1?1:2;
   const high=q===0?1.808:q===1?2.16:2.354,medium=q===0?4.16:q===1?5.42:6.518;
   for(const b of boats){
     if(!b.node.visible||!b.fine.visible||!b.node.parent.visible)continue;
     // The public view callback precedes the renderer matrix refresh.
     // Transform the eye with this frame's actual pitch, yaw and roll.
     temp.copy(cam.position).sub(b.node.position).applyQuaternion(inverse.copy(b.node.quaternion).invert());
     let changed=false;
     for(let i=0;i<layouts.length;i++){
       const a=layouts[i],old=b.tiers[i];
       const d=hypot(temp.x-a.x,temp.y-a.y,temp.z-a.z);
       // The opaque coaming separates decks. Retain the silhouette
       // but do not draw thousands of flower vertices through the floor.
       const divided=abs(temp.x)<2.113&&abs(temp.z)<2.557&&
         (temp.y<3.5&&a.zone==='top'||temp.y>4.11&&a.zone==='saloon');
       const tier=divided?2:d<high+(old===0?.246:0)?0:d<medium+(old>=0&&old<2?.531:0)?1:2;
       if(old!==tier){b.tiers[i]=tier;changed=true}
     }
     if(!changed)continue;
     for(const bin of b.batches)if(bin)bin.n=0;
     for(let i=0;i<layouts.length;i++){
        const slot=bins(b,b.tiers[i]);
        if(slot.selected.set(slot.n,i))slot.mesh.setMatrixAt(slot.n,layouts[i].matrix);
        slot.n++
     }
     for(const bin of b.batches)if(bin)bin.selected.flush(bin.n)
   }
 }
 function install(vessel,mainFine,fleet){
   triangles=null;
   for(const item of layouts)item.matrix=new T.Matrix4().makeTranslation(item.x,item.y,item.z);
   for(const {node,fine} of [{node:vessel,fine:mainFine},...fleet]){
     const b={node,fine,batches:[],tiers:new Int8Array(layouts.length).fill(-1)};
     boats.push(b)
   }
   // The far mesh also primes the one shader permutation. The two more
   // expensive geometries are decoded only on the first close approach.
   bins(boats[0],2);detailCallbacks.push(update)
 }
 function audit(){return {feet,pads,boats,layouts,atlas,glazes,get,update,material,stoneFace,pillowCloth,matH,bed,foot,lip,level,spacing,cz,seal,cushionGeometry}}
 return {base,settee,pillow,install,audit}
})();
