// 望潮塔 · 江纹 / interiors only. Append before the host calls fine.end().
// Takes the original deck records or the public tower metadata. Call once.
function TowerSalon10(F,D){
  const {cos,sin,sqrt,min,max,PI,abs,atan2}=Math,tau=2*PI,pair=[-1,1];
  const {plain,brushed,luminous,oak,wool}=R8;
  const ice=0xd9eafa,silver=0xa8c6da,navy=0x1a4169,teak=0xb17646,
        champagne=0xd8a771,sand=0xe9dec9,linen=0xfff5db,glow=0xffdb9c;
  const between=(p,q,k)=>p.map((x,i)=>x+(q[i]-x)*k);
  if(!Array.isArray(D)){
   // Optional caller-side hook: recover the same centres from the original
   // panoramic camera, ring and dining-seat anchors, all in local metres.
   const meta=D,level=n=>meta.levels.find(l=>l.number===n).y;
   const {x,z}=meta.walkRing,chairs=meta.activities.filter(p=>p.key==='dine');
   const windowPoint=meta.activities.find(p=>p.key==='photo');
   const common={x:windowPoint.x,z:windowPoint.z-13.256};
   D=[{x,z,y:level(46),rx:9.055,rz:8.69},
      {x:(chairs[0].x+chairs[1].x)/2,z:chairs[0].z-5.273+1.825,y:level(65),rx:12.61,rz:12.39},
      {...common,y:level(74)},{...common,y:level(75)}]
  }
  const [walk,dine,art,sky]=D;
  const pearl=0xf7edd7, shell=0xb5d4dd, patina=0x327580, lapis=0x24567b,
   moon=0xd9f7ff, gold=0xd7aa6b, copper=0xa16c42, satin=0x745039,
   dusk=0x112f48, shadow=0x102531, halo=0xffdfaa, ember=0xe78759;
  const circle=(x,y,z,a,r,d=r)=>[x+r*cos(a),y,z+d*sin(a)];
  const raise=(p,h)=>[p[0],p[1]+h,p[2]];
  const segments=(n,fn)=>{for(let j=0;j<n;j++)fn(j*tau/n,(j+1)*tau/n,j)};
  // Segments on concentric closed curves share exact seams. No new
  // textures, groups or geometry buffers; even the strip lights are faces.
  function hoop(x,y,z,rx,rz,width,c,material,n=40){
   const p=(a,d)=>circle(x,y,z,a,rx-d,rz-d);
   segments(n,(a,b)=>F.face(p(a,0),p(a,width),p(b,width),p(b,0),c,material))
  }
  function lip(x,y,z,rx,rz,h,c,material,n=40){
   segments(n,(a,b)=>{
    const A=circle(x,y,z,a,rx,rz),B=circle(x,y,z,b,rx,rz);
    F.face(A,B,raise(B,h),raise(A,h),c,material)
   })
  }
  function medal(x,y,z,r,c,s,n=12){
   // Quad fan without duplicate or zero-area end triangles.
   const p=j=>circle(x,y,z,tau*j/n,r);
   for(let j=1;j<n-2;j+=2)F.face(p(0),p(j),p(j+1),p(j+2),c,s)
  }
  function vessel(x,y,z,profile,n=12){
   for(let k=1;k<profile.length;k++){
    const [r,h]=profile[k-1],[R,H,col,mat]=profile[k];
    segments(n,(a,b)=>F.face(circle(x,y+h,z,a,r),circle(x,y+h,z,b,r),
     circle(x,y+H,z,b,R),circle(x,y+H,z,a,R),col,mat||plain))
   }
  }
  function glint(x,y,z,r,fill=halo){
   // Eight-sided recessed bezel; the lens is flush with the lower surface.
   medal(x,y,z,r,shadow,brushed,8);
   medal(x,y-.009,z,r*.673,fill,luminous,8)
  }
  function wire(p,h,r=.011){
   const [x,y,z]=p;
   F.face([x-r,y,z],[x+r,y,z],[x+r,h,z],[x-r,h,z],champagne,brushed);
   F.face([x,y,z-r],[x,y,z+r],[x,h,z+r],[x,h,z-r],copper,brushed)
  }
  // A deep cove with a continuous return backing the perimeter of the
  // acoustic liner. All edges lie inside the existing glass envelope.
  function coffer(x,Y,z,rx,rz,h,w,tone,litColor,n){
   const y=Y-h;
   lip(x,y,z,rx,rz,h-.012,shadow,oak,n);
   lip(x,y+.038,z,rx+.006,rz+.006,.062,litColor,luminous,n);
   hoop(x,y,z,rx,rz,w,tone,oak,n);
   lip(x,y,z,rx-w,rz-w,h-.015,satin,oak,n);
   lip(x,y+.045,z,rx-w-.008,rz-w-.008,.079,litColor,luminous,n);
   hoop(x,y-.008,z,rx-.054,rz-.054,.043,gold,brushed,n)
  }
  function bladeFan(x,Y,z,rx,rz,scale,n,drop,twist,phase=0){
   // Folded blades with a dark web and splayed, veneer-wrapped underside.
   segments(n,(a,b,j)=>{
    const t=a+phase,half=(b-a)*.219;
    const y=Y-drop*(.813+.174*cos(3*t+.48));
    const point=(q,k,h)=>circle(x,h,z,t+q+twist*k,rx*k,rz*k);
    const A=point(-half,scale,y+.037),B=point(half,scale,y+.037),
       C=point(half,1,y),E=point(-half,1,y);
    F.face(A,B,C,E,j%5===2?copper:j%2?teak:satin,oak);
    F.face(A,E,point(-half,1,Y),point(-half,scale,Y),satin,oak);
    F.face(B,C,point(half,1,Y),point(half,scale,Y),copper,oak);
    F.face(E,C,point(half,1,Y),point(-half,1,Y),satin,oak);
    F.face(A,B,point(half,scale,Y),point(-half,scale,Y),gold,brushed)
   })
  }
  // A faint elliptical edge, interrupted at the four clear lobby doors.
  // Ground motifs are thin applied brass inlays; no raised trim on routes.
  function inlay(x,y,z,w,d,n,skip=false){
   segments(n,(a,b,j)=>{
    const mid=(a+b)/2;
    if(skip&&(abs(sin(mid))*d<2.65||abs(cos(mid))*w<4.051))return;
    const p=(t,k)=>circle(x,y,z,t,w-k,d-k);
    F.face(p(a,0),p(a,.113),p(b,.113),p(b,0),navy,brushed);
    F.face(p(a,.162),p(a,.2),p(b,.2),p(b,.162),gold,brushed);
    if(!(j%3))F.face(p(mid-.006,.11),p(mid,.291),p(mid+.006,.11),p(mid,.057),gold,brushed)
   })
  }
  function station(x,y,z,rx,rz,depth){
   // Inlaid textile border and thin brass bookends underneath a fixed seat.
   const ox=rx-.17,oz=rz-.17;
   const oval=(a,k)=>circle(x,y+k*.002,z,a,rx-k*.068,rz-k*.068);
   segments(24,(a,b,j)=>{
    F.face(oval(a,0),oval(a,1),oval(b,1),oval(b,0),depth?lapis:patina,wool);
    F.face(oval(a,1),oval(a,2),oval(b,2),oval(b,1),j%4?gold:pearl,wool)
   });
   if(depth)hoop(x,y+.004,z,ox,oz,.149,lapis,wool,24)
  }
  function lobbyDetail(){
   const Y=9.565;
   coffer(0,Y,0,26.81,19.394,.47,.93,dusk,halo,56);
   bladeFan(0,Y,0,25.818,18.41,.729,92,.42,.12);
   segments(56,t=>{
    glint(...circle(0,Y-.503,0,t,26.36,18.94),.127)
   });
   // Twin suspended rivers: copper reveals with a pale gold seam. Cables
   // terminate in the solid ceiling and clear the existing twin chandeliers.
   for(const k of pair){
    const line=(t,u=0,h=0)=>[22.94*t,Y-1.102-.36*cos(4.43*t+k*.61)+h,
       k*(5.02+2.49*cos(3.91*t+.7*k)+.823*sin(7.3*t+k)+u)];
    for(let j=0;j<50;j++){
     const a=j/25-1,b=(j+1)/25-1;
     const strip=(u,h,v,g,c,m)=>F.face(line(a,u,h),line(b,u,h),line(b,v,g),line(a,v,g),c,m);
     strip(-.304,.028,-.304,.364,copper,brushed);
     strip(.304,.028,.304,.364,teak,oak);
     strip(-.304,.028,.304,.028,dusk,brushed);
     strip(-.119,.019,.119,.019,halo,luminous);
     strip(.31,.081,.31,.136,halo,luminous);
     strip(-.311,.11,-.311,.177,halo,luminous);
     strip(-.418,.191,-.293,.191,gold,brushed);
     if(j%3===1)wire(line(a,0,.21),Y,.019)
    }
    // Raised escutcheon at the suspension points of the original drops.
    const z=k*11.738;
    coffer(0,Y,z,4.405,2.354,.314,.612,navy,halo,32);
    segments(22,(a,b,j)=>{
     const x=3.84*cos(a),v=z+1.892*sin(a),low=5.73+.863*sin(3*a);
     lip(x,low-.009,v,.085,.085,.064,gold,brushed,8);
     lip(x,low+.431,v,.086,.086,.026,brassTone,brushed,8);
     medal(x,low-.019,v,.071,j%3?halo:moon,luminous,8)
    });
    // A small flight of hammered-aluminium river terns, folded along
    // their keels. Wings sweep into alternating banks over the lounge bays.
    for(let j=0;j<17;j++){
     const t=(j-8)/10,A=line(t),base=[A[0],5.419+.803*cos(j*1.143+k)+.331*sin(j*.371),A[2]];
     const a=atan2(line(t+.012)[2]-A[2],.275),size=.764+.281*cos(1.729*j);
     wire(base,A[1]+.06,.009);
     const p=(u,h,v)=>[base[0]+size*(u*cos(a)-v*sin(a)),base[1]+h*size,base[2]+size*(v*cos(a)+u*sin(a))];
     for(const s of pair){
      const roll=.21*sin(j*1.795)*s;
      const bill=p(.53,.034,0),tail=p(-.589,.077,.093*s),
       elbow=p(.129,.158+roll,.467*s),tip=p(-.18,.34+roll,.837*s),fold=p(-.291,.126+roll,.379*s);
      F.face(bill,elbow,fold,tail,j%4===0?gold:ice,brushed);
      F.face(elbow,tip,p(-.219,.17+roll,.558*s),fold,s===1?champagne:shell,brushed);
      F.face(bill,tail,p(-.385,-.074,0),p(.154,-.104,0),j%5===1?moon:pearl,j%5===1?luminous:plain)
     }
    }
   }
   inlay(0,.011,0,25.791,18.352,88,true);
   for(const k of pair){
    const z=k*11.738;
    for(let j=0;j<3;j++)hoop(0,.013,z,5.404+j*.271,4.218+j*.214,.034,j===1?dusk:champagne,brushed,48)
   }
  }
  const brassTone=0xb5905a;
  // Three inlaid bands on the merchandising wall. The relief is only
  // millimetres deep and below the plaque, behind every price tag and lens.
  function fret(x,y,z,isDining){
   const W=3.063,back=z-1.905;
   // A thin, internally stepped gilded frame surrounds the sign. Leave
   // the original lettering plane and all six product recesses untouched.
   for(const k of pair){
    F.panel(x,y+2.77+k*.606,back,4.386,.024,.046,gold,brushed);
    F.panel(x+k*2.181,y+2.77,back,.024,1.214,.046,gold,brushed);
    F.panel(x+k*2.139,y+2.77,back,.014,1.168,.017,halo,luminous)
   }
   for(let s of pair){
    for(let j=0;j<6;j++){
     const u=s*(2.261+j*.132);
     F.panel(x+u,y+2.915,back,.043,1.766-.117*j,.052,j%2?gold:teak,j%2?brushed:oak)
    }
    F.panel(x+s*3.251,y+.999,z+.639,.067,.083,.033,brassTone,brushed)
   }
   for(let k=0;k<4;k++){
    const p=(i,h)=>{
     const a=(i/30-.5)*2;
     return [x+a*W,y+1.916-.105*k+.132*cos(a*6.136+k*.715)+.063*sin(9.117*a+k*.316)+h,back+.012+.001*k]
    };
    for(let j=0;j<30;j++)F.face(p(j,0),p(j+1,0),p(j+1,.032),p(j,.032),
      k===1?gold:k===3?shell:patina,brushed)
   }
   for(let k of [-2,-1,0,1,2])glint(x+k*1.244,y+3.894,z-.726,.096);
   F.panel(x,y+3.981,z-.441,6.633,.049,.034,gold,brushed);
   F.panel(x,y+3.881,z-.539,6.499,.021,.064,halo,luminous);
   F.panel(x,y+.084,z+.601,6.411,.037,.021,isDining?gold:shell,brushed)
  }
  // A celestial tide clock set into the tall blank panel over the lift.
  // Its face sits entirely above the existing LED floor read-out.
  function dial(y,h,r){
   const Y=y+h,Z=-1.663,x=4.5;
   const p=(j,s,d=0)=>[x+r*s*cos(j),Y+r*s*sin(j),Z+d];
   segments(32,(a,b,j)=>{
    F.face(p(a,.864),p(b,.864),p(b,1),p(a,1),j%4?gold:halo,j%4?brushed:luminous);
    F.face(p(a,1.084),p(b,1.084),p(b,1.118),p(a,1.118),teak,oak);
    F.face(p(a,.671),p(a+.022,.671),p(a+.022,.817),p(a,.817),j%4?gold:moon,j%4?brushed:luminous)
   });
   for(let j=0;j<20;j++){
    const a=(j/20-.5)*2,b=((j+1)/20-.5)*2,
     moonT=(u,v)=>[x+r*(.21+.326*u),Y+r*(.131+v*.326*sqrt(max(0,1-u*u))),Z+.012];
    const u=moonT(a,-1),w=moonT(b,1);
    if(!j)F.face(u,moonT((a+b)*.5,-1),moonT(b,-1),w,pearl,luminous);
    else if(j===19)F.face(u,w,moonT((a+b)*.5,1),moonT(a,1),pearl,luminous);
    else F.face(u,moonT(b,-1),w,moonT(a,1),pearl,luminous)
   }
   for(let k=0;k<3;k++){
    const q=(j,t)=>[x+r*(j-9)*.071,Y+r*(-.09-k*.131+.064*cos(.481*j+k*.83)+t),Z+.024+k*.004];
    for(let j=0;j<18;j++)F.face(q(j,0),q(j+1,0),q(j+1,.061),q(j,.061),[patina,ice,gold][k],brushed)
   }
  }

  function leaf(p,q,side,bend,r,c){
   // Four short folds retain the centre vein and produce a turned-over tip.
   function P(t,k){
    const a=between(p,q,t),w=r*sin(t*PI),b=bend*sin(PI*t);
    return [a[0]+side*w*k,a[1]+b-.34*abs(k)*w,a[2]+w*k*(1-abs(side))]
   }
   for(const s of pair){
    const hue=s===1?c:0x39755d;
    F.face(P(.25,0),p,P(.25,s),P(.375,s),hue,plain);
    F.face(P(.25,0),P(.375,s),P(.5,s),P(.5,0),hue,plain);
    F.face(P(.5,0),P(.5,s),P(.625,s),P(.75,0),hue,plain);
    F.face(P(.75,0),P(.625,s),P(.75,s),q,hue,plain)
   }
  }
  function green(x,y,z,r){
   // Slip-cast planters reuse the original pots, stems and support zones.
   const h=y+.748*r;
   for(let i=0;i<2;i++)lip(x,y+r*(.142+i*.104),z,.714*r,.714*r,.024*r,i===1?gold:patina,brushed,12);
   for(let i=0;i<6;i++){
    const a=2.4*i+x,base=circle(x,h,z,a,.116*r),tilt=.817+.201*sin(i*5.145),
     end=circle(x,h+r*(.816+.268*cos(4.6*i)),z,a,r*tilt);
    leaf(base,end,.79*sin(a),.46*r,.158*r,i%2?0x66874a:0x538d6e)
   }
   for(let i=0;i<3;i++){
    const a=2.399*i+z,base=circle(x,h,z,a,.088*r),tip=circle(x,h+r*(1.627+.284*cos(a)),z,a,.41*r);
    F.face(base,tip, [tip[0]+.021,tip[1],tip[2]], [base[0]+.033,base[1],base[2]],0x52642e,plain);
    for(let j=0;j<3;j++){
     const p=raise(tip,(j-1)*r*.102),end=circle(p[0],p[1]+.13*r,p[2],a+j*.527,.193*r);
     F.face(p,[p[0]-.072*r,p[1]+.081*r,p[2]+.059*r],end,
      [p[0]+.075*r,p[1]+.011*r,p[2]-.061*r],j===2?0xffbb55:ember,plain)
    }
   }
  }
  function tea(x,y,z,dir,roof){
   // Keep arrangement to a single side of each existing 1.286 m low table.
   const v=z+dir*1.642,H=y+.523;
   hoop(x,H+.004,v,.61,.61,.023,gold,brushed,20);
   medal(x,H+.008,v,.493,roof?dusk:patina,wool,18);
   for(let k of pair){
    const u=x+k*.247;
    medal(u,H+.012,v,.134,pearl,plain,10);
    vessel(u,H+.013,v,[[.056,0],[.069,.028,teak],[.086,.098,pearl],[.093,.121,champagne,brushed]],8);
    medal(u,H+.125,v,.086,0x925629,brushed,10);
    F.panel(u,H+.027,v+.154*dir,.14,.014,.089,sand,wool)
   }
   const T=v-dir*.266;
   vessel(x,H+.022,T,[[.084,0],[.093,.081,gold,brushed],[.076,.173,roof?navy:ice],[.042,.213,champagne,brushed]],8);
   medal(x,H+.238,T,.038,halo,luminous,8);
   // Shadow-reveal plinth and the side stitching on the fixed bolster.
   F.panel(x,y+.099,z+dir*.663,4.04,.027,.009,gold,brushed)
  }
  function settings(x,y,z,k,fish){
   const X=x+.683*k,Y=y+1.033,point=(u,v,h=0)=>[X+k*u,Y+h,z+v*k];
   hoop(X,Y,z,.224,.224,.013,gold,brushed,24);
   hoop(X,Y+.001,z,.183,.183,.006,navy,plain,20);
   if(fish){
    // Carefully spaced lacquered fillets, citrus and a herb on the original plates.
    for(let i=-2;i<=2;i++){
     const u=.049*i,h=.027+.006*cos(i);
     const profile=(v,j)=>point(u+j*.025+.016*v/.113,v,h*(1-j*j*.49));
     F.face(profile(-.095,-1),profile(.092,-1),profile(.112,0),profile(-.094,0),0xc56c42,plain);
     F.face(profile(-.094,0),profile(.112,0),profile(.101,1),profile(-.102,1),0xf8b079,plain);
     F.face(point(u-.043,-.096),profile(-.095,-1),profile(-.094,0),point(u,-.094),0xc96344,plain);
     F.face(point(u+.033,.101),profile(.101,1),profile(.112,0),point(u,.112),0xc96344,plain);
     for(let j of pair){
      const a=.036*j;
      F.face(profile(a,-.91),profile(a+.01,-.91),raise(profile(a+.026,.86),.002),raise(profile(a+.021,.86),.002),creamTone,plain)
     }
    }
    const p=point(-.027,.104,.032);
    medal(...p,.061,0xffd462,plain,12);hoop(...raise(p,.003),.061,.061,.009,0x73964d,plain,12);
    for(let j=0;j<3;j++)leaf(raise(p,.013),point(.063+j*.031,.127-j*.048,.061),.431,.029,.019,0x538047)
   }else{
    vessel(X,Y,z,[[.126,0],[.132,.042,0x8f5035],[.122,.057,creamTone],[.113,.096,0xbf5162]],16);
    medal(X,Y+.097,z,.115,0xffe6bc,plain,16);
    for(let j=0;j<5;j++){
     const p=circle(X,Y+.094,z,j*tau/5,.077);
     vessel(...p,[[.024,0],[.037,.022,j%2?0x414880:0xb33343],[.012,.062,j%2?0x3f4b88:0xe9535b]],7);
     medal(...raise(p,.062),.012,0x4a3231,plain,6)
    }
    for(let j of pair)leaf(point(0,0,.137),point(j*.06,-.028,.176),.528,.021,.024,0x54824c)
   }
   // Fine prongs, knife and a band around the napkin. Leave the tea uncovered.
   for(let j of pair){
    const V=z+j*.293;
    F.panel(X,Y-.033,V,.392,.012,.019,gold,brushed);
    if(j===1)for(let l=-1;l<=1;l++)F.panel(X-.173*k,Y-.024,V+l*.011,.095,.009,.005,pearl,brushed);
    else F.panel(X-.107*k,Y-.028,V,.178,.013,.024,champagne,brushed)
   }
   F.panel(X,Y-.008,z-.357,.342,.016,.108,linen,wool);
   F.panel(X,Y+.004,z-.357,.046,.012,.119,brassTone,brushed);
   const U=x+k*.437;
   hoop(U,Y+.188,z+.448,.104,.104,.008,gold,brushed,16);
   lip(U,Y+.007,z+.448,.105,.105,.02,gold,brushed,12);
   // Thin-walled amber coupe with a short, fluted foot.
   const u=x+.297*k,v=z-.322*k;
   medal(u,Y-.046,v,.081,gold,brushed,10);
   vessel(u,Y-.045,v,[[.068,0],[.01,.026,brassTone,brushed],[.009,.139,gold,brushed],
    [.071,.183,teak,brushed],[.081,.268,0xb07346,brushed],[.082,.273,gold,brushed]],8);
   medal(u,Y+.225,v,.076,0xb64427,plain,10)
  }
  const creamTone=0xf2d2a4;
  function table(x,y,z,k){
   const H=y+.989;
   for(const s of pair)settings(x,y,z,s,k*s<0);
   hoop(x,H,z,1.037,1.037,.021,champagne,brushed,36);
   // A low, pinched flower bowl between the two lines of sight.
   vessel(x,H,z,[[.076,0],[.103,.082,patina,plain],[.074,.12,navy],[.046,.143,gold,brushed]],14);
   for(let j=0;j<6;j++){
    const a=j*2.4,q=circle(x,H+.217+.053*cos(j*2.3),z,a,.07);
    F.face([x,H+.114,z],q,raise(q,.016),[x+.009,H+.11,z],0x435632,plain);
    leaf(q,circle(x,q[1]+.046,z,a,.138),.64,.036,.029,0xe69663)
   }
   // Shadowgap of the existing luminaire, plus a pleated silk diffuser.
   lip(x,y+2.929,z,.543,.543,.249,pearl,plain,24);
   for(let j=0;j<2;j++)lip(x,y+2.92+j*.256,z,.546,.546,.022,dusk,brushed,24);
   segments(24,(a,b,j)=>{
    const p=(t,h,r)=>circle(x,y+h,z,t,r);
    F.face(p(a,2.936,.551),p(b,2.936,.551),p(b-.06,3.164,.549),p(a-.06,3.164,.549),j%2?glow:teak,j%2?luminous:oak)
   });
   station(x,y+.013,z,3.081,2.214,1);
   const C=y+7.617;
   coffer(x,C,z,2.671,2.18,.369,.294,navy,halo,32);
   bladeFan(x,C,z,2.346,1.863,.253,20,.326,.254);
   medal(x,C-.104,z,.449,dusk,brushed,20);
   hoop(x,C-.123,z,.404,.404,.065,halo,luminous,20)
  }
  function diningDetail(){
   const {x,y,z}=dine,Y=y+7.614;
   coffer(x,Y,z,11.85,11.583,.294,.471,satin,halo,42);
   segments(32,(a,b)=>glint(...circle(x,Y-.314,z,a,11.612,11.331),.114));
   for(let k of pair){
    table(x+5.629*k,y,z+5.273,k);
    green(x+k*9.302,y,z-.626,.911)
   }
   fret(-4.312,y,-4.425,true);
   // Suspended canopy over the tasting counter; the staggered lengths
   // describe a wave, rather than a uniform fringe of metal cylinders.
   for(let j=0;j<36;j++){
    const t=(j/35-.5),u=-4.312+t*7.076,v=-4.972+.519*cos(t*7.92),
          h=y+5.463+.564*sin(t*7.43)+.16*sin(t*19.6);
    wire([u,h,v],Y,.011);
    const a=[u-.079,h,v+.023],b=[u+.071,h+.073,v-.019],
          c=raise(b,.826),d=raise(a,.583);
    F.face(a,b,c,d,j%3===1?patina:champagne,brushed);
    F.face(a,d,[u-.037,h+.553,v+.05],[u-.033,h-.013,v+.054],j%3?halo:moon,luminous)
   }
   // The existing ceiling ring and the bronze column caps meet at the same nodes.
   for(let j=0;j<24;j+=3){
    const a=(j+.5)*tau/24,u=x+dine.rx*.901*cos(a),v=z+dine.rz*.901*sin(a);
    lip(u,Y-.464,v,.162,.162,.219,gold,brushed,12);
    lip(u,Y-.261,v,.164,.164,.051,halo,luminous,12)
   }
  }
  // 46F: the only additions stay in the ceiling. Nothing underfoot is
  // superimposed on the glass walk or the line of the orbital camera.
  function water(){
   const {x,y,z,rx,rz}=walk;
   const c=y+7.615;
   coffer(x,c,z,rx*.751,rz*.751,.284,.554,navy,moon,32);
   for(let k=0;k<3;k++){
    const p=(a,v)=>{
     const r=4.43+.391*cos(3*a+k*.681)+k*.301;
     return circle(x,c-.296,z,a,r+v,(r+v)*.922)
    };
    segments(48,(a,b,j)=>F.face(p(a,0),p(b,0),p(b,.048),p(a,.048),
      k===1?moon:j%3?patina:shell,k===1?luminous:brushed))
   }
  }
  // 74F: a pair of pleated metal sails above the existing pipe sculpture.
  // Their leading edges share the same curve as the suspended wire ends.
  function gallery(){
   const {x,y,z}=art,Y=y+7.617;
   coffer(x,Y,z,15.35,15.016,.283,.49,dusk,moon,44);
   const cx=x-6.313,cz=z-6.661;
   for(const k of pair){
    const u=cx+2.318*k;
    F.panel(u,y+.134,cz+.829,4.234,.062,.021,brassTone,brushed);
    F.panel(u,y+.846,cz+.827,4.27,.028,.023,halo,luminous);
    for(let j=-14;j<=14;j++){
     const h=.128+.136*(1+cos(.327*j+k));
     F.panel(u+j*.139,y+.232+h/2,cz+.827,.024,h,.024,j%3?gold:silver,brushed)
    }
    for(let j=-4;j<=4;j++){
     const px=u+j*.405;
     const top=y+.91+1.401+.846*cos((j+4)*.537+k)**2;
     F.panel(px,y+1.329,cz+.145,.114,.821,.022,j%2?patina:brassTone,brushed);
     F.panel(px,top-.084,cz,.266,.033,.294,gold,brushed);
     F.panel(px,top-.279,cz+.143,.014,.283,.016,moon,luminous)
    }
   }
   // The twisted profile is lit on two edges. Separate metal faces turn
   // away from each other, leaving a slot through to the night sky.
   for(const k of pair){
    const pos=(t,j,d=0)=>{
     const a=k*.84+t*7.83,jaw=.15+.52*sin(PI*t);
     const h=y+4.879+.764*sin(t*5.97+.74*k)+.337*t;
     return [cx+10.456*(t-.5),h+j*jaw*cos(a)+d,
       cz+.646*k+.742*sin(t*6.54-.48*k)+j*jaw*sin(a)]
    };
    for(let j=0;j<48;j++){
     const u=j/48,v=(j+1)/48;
     F.face(pos(u,-1),pos(v,-1),pos(v,.21),pos(u,.21),j%2?patina:lapis,brushed);
     F.face(pos(u,.21),pos(v,.21),pos(v,1),pos(u,1),k===1?gold:ice,brushed);
     for(let s of pair)F.face(pos(u,s),pos(v,s),pos(v,s,.067),pos(u,s,.067),s===k?moon:halo,luminous);
     if(j%6===0)wire(pos(u,0),Y,.012)
    }
    wire(pos(1,0),Y,.012)
   }
   // Mirrored blade fans shade the two lounge areas without a hanging
   // light in the viewing cone of the panoramic picture window.
   for(let k of pair){
    const u=x+k*8.167,w=z+4.382;
    coffer(u,Y,w,3.2,2.227,.273,.321,lapis,halo,28);
    bladeFan(u,Y,w,2.781,1.808,.232,16,.204,k*.357);
    station(u,y+.014,w+.716,3.139,2.529,false)
   }

   for(let j=0;j<79;j++){
    const a=j*2.399,r=3.219+sqrt(R8.hash(46,j))*9.997;
    const p=circle(x,Y-.041,z,a,r);
    if(abs(p[0]-4.5)<2.32&&p[2]>-6.14&&p[2]<-1.5)continue;
    medal(...p,.037+.046*R8.hash(j,63),j%4?moon:halo,luminous,8)
   }
   inlay(x,y+.012,z,3.968,3.968,56)
  }
  // 75F: low circular azimuth scales and two engraved viewing instruments.
  // No canopy or upright furniture in the landing or wing sweep.
  function starPlatform(){
   const {x,y,z}=sky;
   for(const s of pair){
    const v=z+12.677*s;
    const mark=(a,r,h=0)=>circle(x,y+.021+h,v,a,r);
    // The inner bearing is flush with the foot plate. The narrow dark
    // meridian and the brass cardinal marks remain visible through a low sun.
    hoop(x,y+.013,v,1.355,1.355,.459,navy,brushed,48);
    hoop(x,y+.015,v,1.403,1.403,.037,gold,brushed,48);
    hoop(x,y+.017,v,.879,.879,.031,moon,luminous,40);
    segments(72,(a,b,j)=>{
     const len=j%9===0?.921:j%3===0?1.069:1.171;
     const w=j%9===0?.027:.009;
     F.face(mark(a-w,1.322),mark(a+w,1.322),mark(a+w,len),mark(a-w,len),
       j%9===0?halo:j%3?ice:gold,j%9===0?luminous:brushed)
    });
    for(let j=0;j<8;j++){
     const a=j*PI/4;
     F.face(mark(a,.568),mark(a-.111,.701),mark(a,.846),mark(a+.111,.701),j%2?gold:moon,j%2?brushed:luminous)
    }
    lip(x,y+.041,v,.533,.533,.029,gold,brushed,24);
    hoop(x,y+.123,v,.489,.489,.056,brassTone,brushed,24);
    hoop(x,y+.123,v,.406,.406,.017,moon,luminous,24);
    vessel(x,y+.121,v,[[.263,0],[.226,.049,brassTone,brushed],[.165,.072,navy],
     [.146,.191,patina,brushed],[.117,.241,gold,brushed]],16);
    for(let h of [.399,.484,1.094,1.175]){
     lip(x,y+h,v,.114,.114,.046,h===.484?halo:champagne,h===.484?luminous:brushed,14)
    }
    segments(12,(a,b,j)=>{
     const p=(t,h)=>circle(x,y+h,v,t,.104);
     F.face(p(a,.563),p(a+.184,.563),p(a+.184,1.05),p(a,1.05),j%3?silver:brassTone,brushed)
    });
    for(const k of pair){
     // Match the inclined axis of the host's binocular barrels. Forward
     // lenses end at z=.56, behind the original telescope camera at .623.
     const X=x+.142*k,barrel=h=>[X,y+1.573-(h+.376)*.089/.822,v+s*h];
     for(let [h,n,r,col] of [[-.372,.057,.139,brassTone],[-.288,.029,.136,ice],[-.201,.018,.138,gold],[.208,.031,.137,patina],[.324,.045,.14,gold],[.462,.019,.159,navy]]){
      // Open collars share the pre-existing, closed enamel tubes.
      const at=(a,u)=>{const p=barrel(u);return [p[0]+r*cos(a),p[1]+r*sin(a),p[2]]};
      segments(10,(a,b)=>F.face(at(a,h),at(b,h),at(b,h+n),at(a,h+n),col,brushed))
     }
     F.pole(barrel(-.384),barrel(-.377),.089,skyBlue,brushed,14);
     F.pole(barrel(-.388),barrel(-.383),.061,patina,brushed,12)
    }
    F.pole([x-.263,y+1.377,v],[x+.263,y+1.377,v],.048,brassTone,brushed,8);
    station(x+s*9.266,y+.014,z+4.981,3.042,2.43,0)
   }
   // A pair of partial star charts flank the existing show medallion.
   // The western landing disc is deliberately excluded.
   const Z=z+1.391;
   for(let r of [2.318,2.612,3.205]){
    hoop(x,y+.012,Z,r,r,.04,r>3?gold:patina,brushed,56)
   }
   for(let k of pair){
    const q=[[-.78,4.4],[-.63,5.32],[-.38,4.989],[-.19,5.105],[.04,5.78],[.23,5.489],[.414,4.647],[.616,5.16]];
    const star=(angle,r,h)=>[x+k*r*cos(angle),y+h,Z+r*sin(angle)];
    for(let j=0;j<q.length;j++){
     const [a,r]=q[j],P=star(a,r,.024);
     medal(...P,.146,navy,brushed,10);
     medal(...raise(P,.003),j%3?.062:.093,j%3?moon:halo,luminous,8);
     if(j){
      const Q=star(...q[j-1],.019);
      const n=between(P,Q,.09),m=between(P,Q,.91);
      const dx=m[0]-n[0],dz=m[2]-n[2],d=.031/hypot(dx,dz);
      F.face(n,m,[m[0]+dz*d,m[1],m[2]-dx*d],[n[0]+dz*d,n[1],n[2]-dx*d],brassTone,brushed)
     }
    }
   }
  }
  const skyBlue=0x94c8e2;
  water();gallery();starPlatform();
  lobbyDetail();
  fret(-13.419,0,4.462,false);
  for(const x of [-19.47,18.99])for(const z of [-10.06,10.06])green(x,0,z,1.08);
  for(const x of [-23.474,23.474])green(x,0,4.58,.815);
  for(const k of pair){
   for(const [z,d] of [[-9.82,1],[10.663,-1]]){
    tea(k*13.625,0,z,d,false);
    station(k*13.625,.014,z+.726*d,3.399,2.431,0)
   }
   tea(art.x+k*8.167,art.y,art.z+4.382,1,false);
   tea(sky.x+k*9.266,sky.y,sky.z+4.102,1,true);
   green(art.x+k*11.384,art.y,art.z+3.475,.965)
  }
  diningDetail();
  dial(0,6.097,1.445);
  for(const d of [dine,art])dial(d.y,5.313,1.09)
}
