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
   slab(0,0,2*b.w+.237,2*b.d+.316,b.G+.018);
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
        const sheet=slab(cx,z,x1-x0,depth+.003,level[k],k?.249:.21);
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
   const finish=(M,y,col,e=0)=>strip(ring,(a,t)=>patch(M,at(0,y,0),pt(a,y,e),pt(t,y,e),at(0,y,0),col));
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
     band(m,a,t,H,1.09,0x749197,-1,0);
     band(m,a,t,H+1.068,.082,ink,-1);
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
   hbox(0,b.G-1.11,0,2*b.w+.237,1.126,2*b.d+.316,0xbda68e,-2);
   for(const [u,v,g,j] of [[b.d,b.d+1.73,b.G+.018,b.G+.018],[b.d+1.73,b.dist-.796,b.G+.018,b.kerb+.009],[b.dist-.796,b.dist+.07,b.kerb+.009,b.kerb+.009]]){
      patch(m,at(-3.265,j,v),at(3.265,j,v),at(3.265,g,u),at(-3.265,g,u),0xdacdaf,-2);
      for(const k of [-1,1]){
         const X=k*3.265,a=at(X,g,u),t=at(X,j,v);
         const r=at(X,g-1.31,u),s=at(X,j-1.31,v);
         patch(m,...(k>0?[r,s,t,a]:[s,r,a,t]),0xa08f72);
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
   const tall=n>=10,middle=n>=5,hotel=b.kind===1||b.kind===6||b.kind===7;
   const crown=pick(tall?[5,6,7,10]:middle?[0,2,3,4,5,6,8,10]:
      hotel?[0,1,2,4,9]:[0,1,2,3,4,8,9],74);
   const pearl=0xe1dfcf,teak=pick([0x936444,0xac7951,0xb58b61,0x8c6848],33);
   const zinc=pick([0x385363,0x536b77,0x40636a,0x3c555c,0x314456],71);
   const oxide=pick([0xb7996d,0xb07d51,0xca9e6c,0x987957],52);
   const clay=pick([0xa26445,0xb07656,0xc88d6b,0xb37b51],73);
   const warm=0xffd595,pale=0xc5ebed,green=pick([0x547a57,0x79935e,0x348476,0x426e58],72);
   const cap=hotel?pick([clay,bronze,teak,pearl],98):pick([zinc,bay,pearl,0x729797],60);
   const garden=pick([0xb7ad98,0xd6cab0,0xc3c1b8,0xa9b9b5,0xd0b799,0xabb6b1],65);
   const rise=(tall?min(11.1,4.21+n*.304):middle?3.88:2.11)+1.27*seed;
   const glass=1,oak100=-4,tile=-3;
   const route=(u,v,w,d,lo,hi,kind='roof')=>{
      const p=b.at(u,v);block(p.x,p.z,w,d,b.a/rad,H+lo,H+hi,kind)
   };
   const floor=(u,z,w,d,h,col,s=tile,glow=0)=>{
      const p=b.at(u,z);m.horizontal(p.x,H+h,p.z,c?w:d,c?d:w,col,s,glow)
   };
   const mark=(u,h,z)=>at(u,H+h,z);
   const down=(p,h)=>[p[0],p[1]-h,p[2]];
   const blend=(p,t,d)=>[p[0]+(t[0]-p[0])*d,p[1]+(t[1]-p[1])*d,p[2]+(t[2]-p[2])*d];
   // Keep the AC diagonal invariant when reflecting the facade. Flying
   // onto a twisted panel then contacts the rendered pair of triangles.
   const quad=(M,A,B,C,D,col,k=-1,lit=0,u=1,v=1)=>{
      if(hand<0)M.face(A,D,C,B,col,k,u,v,lit);
      else M.face(A,B,C,D,col,k,u,v,lit)
   };
   const rim=(a,b,h,col,lit=0)=>quad(m,down(a,h),down(b,h),b,a,col,-1,lit);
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
   if(crown%3===1){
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
   hbox(0,H,b.d-1.17,3.854,.514,.713,green);
   floor(0,b.d-1.17,3.846,.717,.519,leaf);
   // A continuous planted verge has a dark retaining face, stone lip and
   // uneven crown rather than seven opaque cuboids in a straight line.
   function border(u,z,w,d,id){
      const h=.462+.127*hash(b.code,id+77),half=d*.5,lo=u-w*.5,hi=u+w*.5;
      hbox(u,H,z,w,h,d,style%2?zinc:oxide);
      route(u,z,w,d,0,h,'planter');
      const count=d>6?4:3;
      let row;
      for(let j=0;j<=count;j++){
         const v=z+half-j*d/count,k=hash(11+j,b.index*89+id);
         const next=[mark(lo+.097,h+.071,v),mark(u+(.5-k)*w*.411,h+.278+k*.446,v),mark(hi-.096,h+.092,v)];
         if(row)for(let i=0;i<2;i++)quad(m,row[i],row[i+1],next[i+1],next[i],
            [green,0x417662,0x617e4b,0x6a8d76][(i+j+id)%4]);
         if(j===0||j===count){
            const [a,c]=j?[next[2],next[0]]:[next[0],next[2]];
            quad(m,a,c,next[1],a,green)
         }
         row=next
      }
   }
   for(let side of [-1,1]){
      const u=side*(b.w-2.028),v=(hash(b.index,41+side)-.5)*1.98;
      border(u,v,1.431,6.83+1.302*hash(b.index,63+side),side+1)
   }

   // Two-sided parapets keep the physical edge legible from the roof.
   // The inner strip is recessed only inside the thickness of the wall.
   strip(ring,(a,t,j)=>{
      const detail=(j+style)%5;
      band(m,t,a,H,1.037,detail===1?teak:0x91aaa7,-1,-.039);
      band(m,t,a,H+1.035,.092,detail?oxide:warm,-1,-.04,detail?0:1);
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
      hbox(gx,H+.046,gz,1.751,.374,.686,shade);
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
   // Mounding green roofs flank the sun deck. Thin darker leaves above
   // the root collar break the silhouette without planting full trees
   // on every building in the district.
   for(const side of [-1,1]){
      const x=side>0?6.292:-5.03,z=side>0?2.397:-5.044;
      for(let i=0;i<5;i++){
         const t=i*2.399+seed*4.87,a=.934*cos(t),d=.733*sin(t),h=.68+hash(b.index*7,i+side);
         const u=mark(x-.26*a,.649,z-.21*d),v=mark(x+a,h+.066,z+d);
         const p=mark(x+a*.56+d*.421,h+.242,z+d*.56-a*.377),k=mark(x+.432*a-.267*d,h+.294,z+.462*d+.224*a);
         quad(m,u,p,v,k,i%3?green:leaf);
         quad(m,k,v,p,u,i%2?0x477564:0x738b50)
      }
   }

   // A ribbon is sampled at real transverse stations. Each station has
   // a front and rear anchor. Thin lit fascias mark the free edges and
   // the upper landing uses exactly the same points as the surface.
   function cover(count,section,tone,options={}){
      const sheet=Skins10.create(0,0,0,.212);
      const {seam=0,shade=pearl,face=oxide,glazing=0,clean=false,detail=1,accent=warm}=options;
      let last;
      for(let i=0;i<=count;i++){
         const pt=section(i/count),next=pt.map(p=>mark(...p));
         if(last){
            const [a,d]=last,[b,c]=next,top=glazing&&i%glazing===0?glass:-1;
            const mat=top<0?tone:bay;
            quad(m,a,b,c,d,mat,top,top<0?0:seed,1,3);
            quad(m,down(a,.212),down(d,.212),down(c,.212),down(b,.212),shade);
            sheet(a,b,c,d);
            rim(a,b,.214,i%4===0?face:accent,i%4===0?0:1);
            rim(c,d,.215,face);
            if(!clean){
               if(i===1)rim(d,a,.213,face);
               if(i===count)rim(b,c,.213,face)
            }
            if(seam&&i%seam===0){
               const l=blend(a,b,.914),r=blend(d,c,.914);
               quad(m,down(l,.237),down(r,.237),down(c,.237),down(b,.237),i%3?teak:warm,-1,i%3?0:1);
               const u=blend(a,b,.918),v=blend(d,c,.918);
               quad(m,down(u,-.043),down(b,-.043),down(c,-.043),down(v,-.043),oxide)
            }
            if(i%detail===0||i===count){
               const first=section(max(0,i-detail)/count).map(p=>mark(...p));
               quad(far,first[0],b,c,first[1],tone);
               quad(far,down(first[0],.332),down(b,.332),b,first[0],accent,-1,1)
            }
         }
         last=next
      }
      return section
   }
   // The supports are dimensioned from their own station on the surface.
   // Exit clearance never depends on screen distance or on a roof LOD.
   function post(section,t,i,col=zinc){
      const [u,h,v]=section(t)[i];
      const w=tall?.397:middle?.242:.19;
      hbox(u,H,v,w,h-.132,w,col);
      route(u,v,w,w,0,h-.112,'post');
      if(tall)hbox(u,H+.281,v,w+.043,.168,w+.043,oxide)
   }
   function frame(section,x0=0,x1=1,c=zinc){
      for(let i of [0,1]){post(section,x0,i,c);post(section,x1,i,c)}
   }
   // Stepped glazing leaves a ventilated slot below each rise.
   // The same endpoint minimum bounds the glass and the collision box.
   function screen(a,t){
      const h=min(a[1],t[1])-.163;
      const A=mark(a[0],0,a[2]),B=mark(t[0],0,t[2]);
      const C=down(B,-h),D=down(A,-h);
      quad(m,A,B,C,D,bay,glass,seed,2,2);
      quad(m,B,A,D,C,0x65808e,glass,seed,2,2);
      quad(far,A,B,C,D,zinc);quad(far,B,A,D,C,0x65808e);
      const brow=down(C,.228),toe=down(D,.228);
      const dx=t[0]-a[0],dz=t[2]-a[2],w=hypot(dx,dz);
      const forward=p=>[p[0]-hand*.061*(B[2]-A[2])/w,p[1],p[2]+hand*.061*(B[0]-A[0])/w];
      quad(m,forward(toe),forward(brow),forward(C),forward(D),seed<.461?pale:warm,-1,1);
      const du=t[0]-a[0],dv=t[2]-a[2];
      const p=b.at((a[0]+t[0])*.5,(a[2]+t[2])*.5);
      block(p.x,p.z,.095,hypot(du,dv),(b.a+hand*Math.atan2(du,dv))/(PI/180),H,H+h,'screen')
   }

   // A low, sheltered porch for the lift when the main roof faces the
   // garden. In the other families the same stair sits under a full wing.
   function porch(){
      const q=t=>{
         const u=1.632+7.636*t,arc=sin(t*PI),h=3.62+.722*arc;
         return [[u,h+.591,-3.076+arc*.594],[u,h,-8.657]]
      };
      frame(cover(4,q,zinc,{seam:2,detail:2,glazing:2}),0,1,oxide)
   }
   if(crown===0){
      // Woven shade sail. The two opposite corners are pitched high.
      const t=(u,v)=>[-10.734+19.61*u,3.681+rise*(v?u:1-u)+.264*sin(u*TAU),
          v?-8.641+.302*sin(u*PI):5.42-2.117*sin(u*PI)];
      const q=u=>[t(u,0),t(u,1)];
      frame(cover(5,q,pearl,{seam:1,accent:warm,face:teak}))
   }else if(crown===1||crown===9){
      // Restrained villas have a timber shade grid or a barrel vault.
      // The gallery is narrower near its garden steps.
      const q=t=>{
         const u=-10.913+9.146*t,h=3.299+(crown===9?2.14*sin(t*PI):.842*t);
         return [[u,h,5.11+.551*sin(t*PI)],[u,h+.405,-3.246]]
      };
      if(crown===1){
         const a=q(0),d=q(1);
         for(let i=0;i<5;i++){
            const section=t=>q((i+.681*t)/4.681);
            cover(1,section,i%2?cap:teak,{shade:teak})
         }
         for(let j of [0,1]){
            const u=mark(...a[j]),v=mark(...d[j]);
            rim(down(u,.171),down(v,.171),.201,teak);
            rim(down(v,.171),down(u,.171),.201,teak)
         }
      }else cover(8,q,teak,{glazing:4,seam:1,face:clay,detail:2});
      frame(q);porch()
   }else if(crown===2){
      // An elliptical oculus frames the sky above the seating court.
      const q=t=>{
         const a=t*TAU,dx=sin(a),dz=cos(a),h=4.166+.42*dz+.544*dx;
         return [[-4.955+6.721*dx,h,1.238+5.541*dz],[-4.955+2.87*dx,h+.876,1.238+2.168*dz]]
      };
      cover(12,q,cap,{glazing:3,clean:true,seam:3,detail:2,accent:pale});
      for(const j of [2,5,7,10])post(q,j/12,0,teak);
      porch()
   }else if(crown===3){
      // A greenhouse gallery, with a banded glass ridge along the view.
      const q=t=>{
         const x=1.956+8.843*t,h=3.777+1.772*(1-abs(2*t-1));
         return [[x,h+.286,5.517],[x,h,-8.814]]
      };
      frame(cover(8,q,bay,{seam:1,glazing:1,face:zinc,detail:2,accent:pale}));
      const lean=t=>[[-10.344+t*7.681,3.409,4.867],[-10.344+t*7.681,4.434,-1.843]];
      frame(cover(3,lean,teak,{shade:teak}))
   }else if(crown===4||crown===8){
      // Twin pavilions. A glazed gap keeps the central walk open to sky.
      const span=(t,e)=>{
         const u=e*(1.844+9.133*(e>0?t:1-t)),h=3.689+1.823*(e>0?t:1-t);
         return [[u,h+.557*cos(PI*t),e>0?1.447:5.371],[u,h,e>0?-8.79:-4.131]]
      };
      if(crown===4){
         for(let e of [-1,1])frame(cover(4,t=>span(t,e),e>0?zinc:cap,{glazing:3,seam:1,detail:2}))
      }else{
         const q=t=>{
            const h=3.641+.91*t+.708*sin(PI*t),u=1.842+9.243*t;
            return [[u,h,1.447],[u,h+.98,-8.785]]
         };
         frame(cover(4,q,cap,{seam:2,glazing:3,detail:2}));
         const g=t=>[[-11.334+8.951*t,3.617+2.12*t,4.949],[-11.334+8.951*t,4.79-1.34*t,-3.327]];
         frame(cover(5,g,pearl,{glazing:3,shade:teak}))
      }
   }else{
      // Tower crowns rise with storey count. Keep each loft continuous
      // and let a translucent rear clerestory carry its upper profile.
      const size=crown===10?10:8;
      const q=t=>{
         const s=2*t-1,u=(b.w-3.182)*s;
         const ridge=crown===5?sin(t*PI)*(.81+.19*cos(t*TAU)):
            crown===6?.27+.721*t+.18*sin(PI*t):
            crown===7?1-abs(s)*.514-.396*cos(t*2*TAU):
            .48+.368*sin(3*PI*t)+.198*t;
         const h=4.33+rise*ridge;
         const h0=crown===6?4.238+.656*h:3.991+rise*(.257+.163*cos(t*TAU)+.277*(1-t));
         const e=crown===7||crown===5?2.021+2.52*sin(PI*t):3.621-2.19*cos(t*PI);
         return [[u,h0,e],[u,h,-8.83+.283*cos(t*PI)]]
      };
      frame(cover(size,q,crown===7?pearl:cap,{glazing:crown===6?1:3,seam:1,accent:tall?pale:warm,detail:2}));
      if(tall){
         for(let i=size;i>0;i--)screen(q(i/size)[1],q((i-1)/size)[1]);
         // The clerestory turns onto both side elevations. Stop behind
         // the open-air terrace so the original long views stay clear.
         for(let e of [0,1]){
            const [front,back]=q(e),mix=.37+.132*seed;
            const corner=[back[0],back[1]+(front[1]-back[1])*mix,back[2]+(front[2]-back[2])*mix];
            if(e)screen(corner,back);else screen(back,corner)
         }
      }
   }
 }
 return {building,walls,nook,columns,colours,shape,ceiling}
})();
