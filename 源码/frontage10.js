// Local coordinates are measured from the shop floor, +Z towards the
// pavement. Physical and visible frontage, solar screens, roof gardens and
// the silhouette share the same cross-sections. Door and lift clearances
// remain at pedestrian scale as the wings and concourses change shape.
const Frontage10=(()=>{
 const {PI,sin,cos,max,min,abs,hypot}=Math,TAU=PI*2;
 const {hash,model,plain,brushed,oak,wool,travertine:stone,luminous:lamp}=R8;
 const palettes=[
   [0xf2eadd,0x4c8193,0x194357,0xb37a52,0x8daf94],
   [0xf2f1eb,0x658692,0x394556,0xd8ac7d,0x679683],
   [0xe0dfd6,0x598c8c,0x195d60,0xc88655,0x528663],
   [0xf2d5b0,0xb35e3e,0x4a4843,0x804834,0x558154],
   [0xc8d9e3,0x487e9a,0x203855,0xb38968,0x548a82],
   [0xffedd0,0x73a6b4,0x2b555d,0xb28361,0x578c70],
   [0xe5e2cc,0x447065,0x3f473a,0xa66844,0x406f54],
   [0xf1dfcb,0xa85f43,0x495962,0xb79462,0x668765]
 ];
 // Flat head, lantern corners, asymmetric sweep, folded shoulder, rounded
 // promenade and the two deep side galleries all have different footprints.
 const styles=[
   [[1,4.2],[.942,2.01],[.811,.38],[.581,0],[-.58,0],[-.82,.38],[-.945,1.75],[-1,3.64]],
   [[1,2.61],[.74,0],[-.71,0],[-1,2.61]],
   [[1,5.37],[.961,3.16],[.841,1.55],[.681,.48],[.416,.08],[0,0],[-.5,.15],[-.771,.87],[-.946,2.93],[-1,5.21]],
   [[1,4.87],[.758,.75],[.45,0],[-.347,.78],[-.785,.78],[-1,3.65]],
   [[1,6.03],[.926,2.84],[.756,.66],[.438,0],[-.277,.18],[-.768,.83],[-1,3.57]],
   [[1,1.46],[.793,.43],[.412,.41],[.32,.02],[-.52,.02],[-.862,1.11],[-1,3.6]],
   [[1,4.82],[.911,2.2],[.771,.52],[.5,.1],[.09,.17],[-.581,0],[-.81,1.29],[-.952,2.81],[-1,4.67]],
   [[1,3.68],[.781,1.08],[.608,.29],[-.623,.23],[-.89,1.15],[-1,4.4]]
 ];
 function shape(b){
   const edge=styles[b.form],opposite=[0,5,6,4,7,1,3,2][b.form];
   const side=k=>edge.map(([t,v],j)=>{
     const lip=k>0?v:Math.max(0,v*(b.form===4?.42:b.form===3?.616:1)+
       sin(j*PI/(edge.length-1))*.18*cos(opposite));
     return [k*(b.w-lip),t*b.d]
   });
   const l=side(-1),r=side(1);
   const ring=[...l.slice(0,1),...r,...l.slice(1).reverse()];
   return {l,r,ring}
 }
 function colours(b){
   const a=palettes[b.town.style-1],p=palettes[(b.form*3+b.style)%8];
   return [b.style%3?a[0]:p[0],b.style%2?p[1]:a[1],b.style<4?a[2]:p[2],b.form%2?p[3]:a[3],p[4]]
 }
 const strip=(ring,draw)=>ring.forEach((a,j)=>draw(a,ring[(j+1)%ring.length],j));
 const ceiling=(b,k)=>k===0?4.285:3.565;
 function nook(b,k){
   const side=(b.code+3*k)%5===0?1:-1;
   return {side,theme:(b.theme+5*k)%12,x:side*(b.w-2.19),z:0}
 }
 // Two perimeter columns, with an occasional fork or a colonnade. The
 // middle of the room and the vestibule stay accessible on every floor.
 function columns(b,draw){
   for(const side of [-1,1]){
     const x=side*(b.w-1.94);
     for(let k of [-1,1])draw(x,k*min(7.57,b.d-.54),.256,side);
     if(b.form%3===0)draw(side*8.756,b.d-.78,.292,side);
     // The shallow rounded shopfront has a shorter interior recess. Keep
     // its paired piers inside the apron and clear of rotated displays.
     if(b.form%3===1)draw(side*(b.form===4?3.48:4.04),b.d-1.088,.232,side)
   }
 }
 function walls(b,shops,topFixtures,garden){
   const {F,level,n}=b,roof=b.level[n],q=b.town;
   const {l,r,ring}=shape(b),hand=b.hand;
   const box=(u,v,w,d,lo,hi,k='wall',a=0)=>{
      const p=b.at(u,v);
      return block(p.x,p.z,w,d,(b.a+hand*a)/rad,lo,hi,k)
   };
   const wall=(p,t,lo,hi,width=.194,tag='outer')=>box((p[0]+t[0])*.5,(p[1]+t[1])*.5,width,
      hypot(t[0]-p[0],t[1]-p[1])+.054,lo,hi,tag,Math.atan2(t[0]-p[0],t[1]-p[1]));
   const slab=(u,z,w,d,y,h=.274)=>box(u,z,w,d,y-h,y,'slab');
   if(typeof TownBlocks10==="undefined")slab(0,0,2*b.w+.237,2*b.d+.316,b.G+.018);
   const path=Skins10.create(0,0,0,.272),point=(x,z,y)=>{const p=b.at(x,z,y);return [p.x,p.y,p.z]};
   slab(0,b.d+.871,6.53,1.75,b.G+.018,.279);
   slab(0,b.dist-.329,6.53,.944,b.kerb+.009,.246);
   const u=b.d+1.73,v=b.dist-.796;
   path(point(-3.265,u,b.G+.018),point(3.265,u,b.G+.018),point(3.265,v,b.kerb+.009),point(-3.265,v,b.kerb+.009));
   strip(ring,(p,t,j)=>{
     if(j===0){
       wall(p,[-2.21,b.d],F,roof);wall([2.21,b.d],t,F,roof);
       wall([-2.21,b.d],[2.21,b.d],F+3.526,roof)
     }else wall(p,t,F,roof);
     wall(p,t,roof,roof+1.12,.116,'parapet')
   });
   // Keep the rectangular broad phase. All storeys share the same
   // pair of true facade edges for the narrow test, including mirrors.
   for(let j=1;j<r.length;j++){
     const x0=min(l[j-1][0],l[j][0]),x1=max(r[j-1][0],r[j][0]);
     const z=(r[j-1][1]+r[j][1])/2,depth=r[j-1][1]-r[j][1];
     const cx=(x0+x1)*.5;
     const rim={hand,d:depth,l:l[j][0]-cx,r:r[j][0]-cx,
        dl:l[j-1][0]-l[j][0],dr:r[j-1][0]-r[j][0]};
     for(let k=0;k<=n;k++){
        const sheet=slab(cx,z,x1-x0,depth+.003,level[k],k?.249:(typeof TownBlocks10==="undefined"?.21:1.122));
        if(sheet)sheet.rim10=rim
     }
   }
   box(0,b.d+.909,11.168,2.211,F+3.51,F+3.761,'awning');
   box(5.3,-7.074,3.221,2.27,F,roof+3.136,'shaft');
   box(0,-8.114,19.99,.188,F,roof,'lining');
   columns(b,(x,z,r)=>box(x,z,2*r,2*r,F,roof,'column'));
   HallDetails10.posts(b,shops[b.kind]);
   for(const [u,v] of b.piers)box(u,v,.63,.63,F,F+4.29,'column');
   for(const a of shops[b.kind].boxes){
      const p=b.shopPose(a[0],a[1]);
      box(p.x,p.z,a[2],a[3],F+a[4],F+a[5],a[6],b.shopAngle)
   }
   for(const a of topFixtures)for(let i=1;i<n;i++)box(a[0],a[1],a[2],a[3],level[i],level[i]+a[4],a[5]);
   for(const a of garden)box(a[0],a[1],a[2],a[3],roof,roof+a[4],a[5]);
   if(typeof Fitout10!=='undefined'){
     for(let k=0;k<n;k++){
       const {x,side,theme}=nook(b,k);
       for(const [u,v,w,d,lo,hi,type] of Fitout10.boxes(theme,!!k).solids)
         box(x-side*u,-side*v,w,d,level[k]+lo,level[k]+hi,type)
     }
   }
   const z=b.d-1.17;
   box(0,z,3.854,.713,roof,roof+.514,'planter')
 }
 function building(q,b,m,far){
   const [sand,bay,ink,bronze,leaf]=colours(b),{ring}=shape(b),white=0xf5f1df,gold=0xffdc98;
   const {x,z,F,n,level,form,style,c,s,hand}=b,H=level[n],seed=hash(b.index,b.code);
   const at=(u,y,v)=>[x+hand*c*u+s*v,y,z-hand*s*u+c*v];
   const patch=(M,A,B,C,D,...a)=>hand<0?M.face(B,A,D,C,...a):M.face(A,B,C,D,...a);
   const hbox=(u,y,v,w,h,d,col,t=-1,l=0)=>{
     const [X,Y,Z]=at(u,y,v);
     m.box(X,Y,Z,c?w:d,h,c?d:w,col,t,l)
   };
   const edge=(v,g=0)=>[v[0]*(1+g/b.w),v[1]*(1+g/b.d)];
   const pt=(v,y,e=0)=>{let a=edge(v,e);return at(a[0],y,a[1])};
   const band=(M,a,t,y,h,col,k,d=.0,lit=0,levels=1)=>{
     const panels=max(1,Math.round(hypot(a[0]-t[0],a[1]-t[1])/[2.615,1.78,2.204,3.16][style%4]));
     patch(M,pt(a,y,d),pt(t,y,d),pt(t,y+h,d),pt(a,y+h,d),col,k,panels,levels,k>=0?seed:lit,hash(b.code,form))
   };
   // A mirrored fan must also have three distinct leading vertices.
   const finish=(M,y,col,e=0)=>strip(ring,(a,t)=>{
      const u=pt(hand<0?t:a,y,e),v=pt(hand<0?a:t,y,e);
      M.face(at(0,y,0),u,v,v,col,-1)
   });
   const curtain=[1,3,0,4,1,2,5,2][style],trim=[sand,bronze,bay,white][form%4];
   const cornices=[{h:F+4.56,t:.354,e:.64,c:ink}];
   const stride=[2,4,3,1,2,4,3,5][style];
   for(let k=1+stride;k<n;k+=stride){
      const u=k/n,depth=.28+.51*(.5+.5*cos(8*u+form))+.28*(style===2);
      cornices.push({h:level[k],e:depth,t:style===3?.123:style===6?.687:.342,c:k%3?sand:trim})
   }
   cornices.push({h:H,t:.309,e:.312,c:sand});
   strip(ring,(a,t,j)=>{
     const front=j===0;
     const pane=(l,r)=>band(m,l,r,F,4.56,bay,9);
     if(front){
       pane(a,[-2.21,b.d]);pane([2.21,b.d],t);
       band(m,[-2.21,b.d],[2.21,b.d],F+3.526,1.034,ink,-1);
     }else pane(a,t);
     const facing=(a[0]<0&&t[0]<0),skin=(j%5===2&&[1,5,6].includes(style)&&hypot(a[0]-t[0],a[1]-t[1])<3.61)?-1:curtain;
     const color=skin<0?bronze:(style===0||style===5)&&facing?bay:style===4?ink:sand;
     band(m,a,t,F+4.56,H-F-4.56,color,skin,0,0,n-1);
     band(far,a,t,F-.183,H-F+.183,color,curtain,0,0,n);
     // Projecting ribbons have both a soffit and a sunlit return. Some
     // widen into rounded terraces and others stay as slender metal edges.
     for(const v of cornices){
       const ext=p=>v.e*(form===3||form===7?.962+.66*sin(v.h*.18+p[0]*.13+3.1*seed):1);
       const i=ext(a),e=ext(t),low=v.h-v.t;
       patch(m,pt(a,low,i),pt(t,low,e),pt(t,v.h,e),pt(a,v.h,i),v.c);
       patch(m,pt(a,v.h,i),pt(t,v.h,e),pt(t,v.h),pt(a,v.h),v.c);
       patch(m,pt(t,low,e),pt(a,low,i),pt(a,low),pt(t,low),ink);
       if(v.h===H||v.h===F+4.56||style===1&&j%2)band(m,a,t,low-.058,.055,gold,-1,v.e*.81,.73)
     }
     band(m,a,t,H,1.046,style%3?sand:trim,-1,0);
     band(m,a,t,H+1.037,.083,ink,-1,.051);
     if(form===4||form===3||style===1||style===6){
        const len=hypot(t[0]-a[0],t[1]-a[1]);
        const count=Math.ceil(len/(form===4?4.51:3.761));
        for(let k=0;k<count;k++){
          const u=k/count,r=[a[0]+u*(t[0]-a[0]),a[1]+u*(t[1]-a[1])];
          const e=(hand<0?1:-1)*(.113+.11*seed)/len;
          const g=[r[0]+e*(t[0]-a[0]),r[1]+e*(t[1]-a[1])];
          patch(m,pt(r,F+4.558,.16),pt(g,F+4.558,.29),pt(g,H,.334),pt(r,H,.246),style===1?bronze:trim)
        }
     }
   });
   if(typeof TownBlocks10!=="undefined")TownBlocks10.plinth(b,ring,m);
   else hbox(0,b.G-1.11,0,2*b.w+.237,1.126,2*b.d+.316,0xbda68e,-2);
   for(const [u,v,g,j] of [[b.d,b.d+1.73,b.G+.018,b.G+.018],[b.d+1.73,b.dist-.796,b.G+.018,b.kerb+.009],[b.dist-.796,b.dist+.07,b.kerb+.009,b.kerb+.009]]){
      patch(m,at(-3.265,j,v),at(3.265,j,v),at(3.265,g,u),at(-3.265,g,u),0xc6c3b8,-2);
      for(const k of [-1,1]){
         const X=k*3.265,a=at(X,g,u),t=at(X,j,v);
         const r=at(X,g-1.31,u),s=at(X,j-1.31,v);
         if(typeof TownBlocks10!=="undefined")TownBlocks10.toe(b,m,k,u,v,g,j);
         else patch(m,...(k>0?[s,r,a,t]:[r,s,t,a]),0x838685);
         const iu=k*3.12;
         patch(m,at(iu-.035,j+.015,v),at(iu+.035,j+.015,v),at(iu+.035,g+.015,u),at(iu-.035,g+.015,u),gold,-1,1,1,.68)
      }
   }
   hbox(0,F+3.51,b.d+.909,11.168,.251,2.211,ink);
   hbox(0,F+3.751,b.d+1.989,11.163,.059,.074,gold,-1,.88);
   // Roof gardens use real spans instead of stretching a small pavilion
   // to the size of a tower. The landing, photograph mark and existing
   // seat remain in their interior coordinates, under an open colonnade.
   const pick=(a,k)=>a[Math.floor(hash(347*b.index+b.code,k)*a.length)];
   const tall=n>=10,hotel=b.kind===1||b.kind===6||b.kind===7;
   const pearl=0xe1dfcf,teak=pick([0x936444,0xac7951,0xb58b61,0x8c6848],33);
   const zinc=pick([0x385363,0x536b77,0x40636a,0x3c555c,0x314456],71);
   const oxide=pick([0xb7996d,0xb07d51,0xca9e6c,0x987957],52);
   const clay=pick([0xa26445,0xb07656,0xc88d6b,0xb37b51],73);
   const warm=0xffd595,pale=0xc5ebed,green=pick([0x547a57,0x79935e,0x348476,0x426e58],72);
   const garden=pick([0xb7ad98,0xd6cab0,0xc3c1b8,0xa9b9b5,0xd0b799,0xabb6b1],65);
   const glass=1,oak100=-4,tile=-3;
   const route=(u,v,w,d,lo,hi,kind='roof')=>{
      const p=b.at(u,v);block(p.x,p.z,w,d,b.a/rad,H+lo,H+hi,kind)
   };
   const floor=(u,z,w,d,h,col,s=tile,glow=0)=>{
      const p=b.at(u,z);m.horizontal(p.x,H+h,p.z,c?w:d,c?d:w,col,s,glow)
   };
   const mark=(u,h,z)=>at(u,H+h,z);
   const down=(p,h)=>[p[0],p[1]-h,p[2]];
   // Keep the AC diagonal invariant when reflecting the facade. Flying
   // onto a twisted panel then contacts the rendered pair of triangles.
   const quad=(M,A,B,C,D,col,k=-1,lit=0,u=1,v=1)=>{
      if(hand<0)M.face(A,D,C,B,col,k,u,v,lit);
      else M.face(A,B,C,D,col,k,u,v,lit)
   };
   finish(m,H,garden,.173);finish(far,H,garden,.132);

   // Courtyard stone, timber and a bronze floor joint tie the garden to
   // the lift. The roundel is the actual public photograph position.
   const leftDeck=hotel||style%3===0;
   const deck=leftDeck?teak:pick([0xb7b2a3,0xb4c3c0,0x799294,0xaea48d],41);
   floor(-5.69,1.561,10.877,8.86,.052,deck,leftDeck?oak100:tile);
   floor(5.912,1.543,9.063,8.835,.052,hotel?0xe0cfb4:0xa7aba1);
   floor(.014,-4.612,17.74,1.583,.051,0xbbaa90);
   floor(.039,1.143,2.207,11.583,.061,0xddd0b6);
   for(let t of [-1,1])floor(.04+t*1.106,1.142,.088,11.575,.072,oxide,-1);
   if(style%3===1){
      for(let j=-3;j<=3;j++)floor(5.87+j*1.215,1.58,.055,8.752,.077,pearl,-1)
   }
   const radial=(a,r,h)=>mark(r*sin(a),h,7.211+r*cos(a));
   for(let j=0;j<12;j++){
      const t=j*PI/6,v=t+PI/6;
      quad(m,radial(t,1.202,.082),radial(v,1.202,.082),radial(v,.989,.082),radial(t,.989,.082),j%3?oxide:warm,-1,j%3?0:.85)
   }

   // A shaded lift portal sits inside the new eave; the near model keeps
   // its original doors, call buttons and clearance for two visitors.
   hbox(5.3,H,-7.074,3.221,3.136,2.27,zinc);
   hbox(5.291,H+3.071,-7.074,3.406,.065,2.411,oxide);
   const elevation=(a,b,h0,h1,color,style=-1,glow=0,bays=1)=>{
      const A=mark(a[0],h0,a[1]),B=mark(b[0],h0,b[1]);
      quad(m,A,B,down(B,h0-h1),down(A,h0-h1),color,style,glow,bays,1)
   };
   elevation([6.911,-8.224],[3.689,-8.224],.133,3.019,bay,glass,seed,3);
   elevation([3.76,-5.924],[6.84,-5.924],2.934,3.01,warm,-1,1);
   hbox(0,H,b.d-1.17,3.854,.514,.713,zinc);
   floor(0,b.d-1.17,3.758,.621,.519,0x4c5c46);
   // A rebated rim catches sunlight on both sides of the flower bed.
   // All four edge anchors are also used by the shared planting pass.
   function border(u,z,w,d,id){
      const h=.462+.127*hash(b.code,id+77);
      hbox(u,H,z,w,h,d,style%2?zinc:oxide);
      floor(u,z,w-.139,d-.131,h+.008,0x536449);
      for(let s of [-1,1])floor(u+s*(w*.5-.036),z,.073,d,h+.012,pearl,-1);
      route(u,z,w,d,0,h,'planter')
   }
   for(let side of [-1,1]){
      const u=side*(b.w-2.028),v=(hash(b.index,41+side)-.5)*1.98;
      border(u,v,1.431,6.83+1.302*hash(b.index,63+side),side+1)
   }

   // Two-sided parapets keep the physical edge legible from the roof.
   // The inner strip is recessed only inside the thickness of the wall.
   strip(ring,(a,t,j)=>{
      const detail=(j+style)%5;
      band(m,t,a,H,1.037,style%3?garden:pearl,-1,-.089);
      band(m,t,a,H+1.037,.083,detail?zinc:warm,-1,-.154,detail?0:1);
      // The coping terminates at the exact height of the physical parapet.
      quad(m,pt(a,H+1.12,.051),pt(t,H+1.12,.051),pt(t,H+1.12,-.154),pt(a,H+1.12,-.154),style%3?pearl:oxide);
      if(detail===3||tall&&j%2){
         const y=H-min(2.55,(H-F)*.064);
         band(m,a,t,y,.116,style%3?warm:pale,-1,.064,.96)
      }
      // Flush stripes on solid corners, terminating at the top floor.
      // These are cladding reveals rather than detached flying blades.
      if(j===1||j===ring.length-1){
         const h=H-F-4.68,d=.91+.62*seed,len=hypot(t[0]-a[0],t[1]-a[1]);
         const at=u=>[a[0]+(t[0]-a[0])*u,a[1]+(t[1]-a[1])*u];
         const e=min(tall?.71:.45,d/len),from=j===1?0:1-e;
         if(h>.96){
            band(m,at(from),at(from+e),F+4.552,h,seed>.5?zinc:oxide,-1,.082);
            if(tall||style%2)band(m,at(from+.55*e),at(from+.683*e),F+4.552,h,warm,-1,.088,.99)
         }
      }
   });
   // Near furniture is supplied by the existing seating activity. A low
   // companion table, a place to put a cup and a shielded lantern stay
   // below the sightline from the cushion. Footprints avoid both exits.
   const gx=-5.68,gz=-1.081;
   if(hotel||style%3===0){
      const shade=style%2?teak:clay;
      for(let hand of [-1,1]){
         hbox(gx+.761*hand,H+.052,gz,.096,.375,.715,zinc);
         hbox(gx+.761*hand,H+.052,gz,.174,.042,.763,oxide)
      }
      hbox(gx,H+.387,gz,2.089,.041,.809,shade);
      hbox(gx,H+.421,gz,2.175,.092,.881,pearl);
      route(gx,gz,2.175,.881,0,.513,'table');
      floor(gx-.33,gz,.736,.411,.521,oxide,-1);
      for(let s of [-1,1])hbox(gx-.33+s*.182,H+.523,gz,.111,.113,.121,hotel?ink:pearl);
      hbox(gx+.637,H+.513,gz,.22,.362,.22,warm,-1,.91);
      hbox(gx+.637,H+.875,gz,.29,.046,.29,zinc);
      route(gx+.637,gz,.228,.228,.513,.917,'lantern')
   }else{
      // Slate reading mat with flush timber battens.
      floor(gx,.604,6.81,4.793,.068,0x788e89);
      for(let s of [-1,1]){
         floor(gx+s*3.21,.604,.09,4.617,.078,pearl,-1);
         floor(gx,.604+s*2.196,6.411,.083,.078,pearl,-1)
      }
   }
   // The tapered seating and metal frame skin the same bearer when
   // approaching the terrace. Keep a continuous silhouette on fly-bys.
   for(let [u,v,w,d] of [[6.29,2.397,2.932,2.933],[-5.03,-5.044,3.834,2.212]]){
      hbox(u,H+.082,v,w-.026,.529,d-.026,pearl);
      floor(u,v,w-.163,d-.152,.622,0x475543)
   }
   hbox(-5.68,H+.302,1.616,5.454,.154,.713,0xe3dccd);
   for(let k of [-1,1]){
      const u=-5.68+k*2.616;
      const a=mark(u,.063,1.247),v=mark(u,.063,2.079);
      quad(m,a,v,down(v,-.249),down(a,-.249),zinc);
      quad(m,v,a,down(a,-.249),down(v,-.249),zinc)
   }
   TownRoofs10.build(b,far);
 }
 return {building,walls,nook,columns,colours,shape,ceiling}
})();
