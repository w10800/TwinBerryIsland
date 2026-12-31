// 风谷艺术馆 · eight shells, one walk-through gallery. Units are local metres.
function Petal10(ctx){
 const {m,far,fine:f,group}=ctx;
 const {PI,sin,cos,atan2,hypot,abs,max,min,pow,exp}=Math,tau=PI*2,each=[-1,1];
 const {plain,brushed:metal,oak,travertine:stone,softGlass:clear,shadedGlass:glass,wool,luminous:light,hash}=R8;
 const v=(ctx.variant|0)&7;
 const [name,rx,rz,norm,cx,cz,pigment,metalTone]=[
   ['洄澜',26.5,20.8,2,0,-1.1,0x427781,0xb3976a],
   ['燕翼',26.6,20.2,3.9,0,0,0x354f75,0xac8766],
   ['冰棱',25.5,21.5,1.77,-5.8,-2.1,0x447c91,0x91a9b1],
   ['卷云',25.8,20.7,2.8,3.8,0,0xaf6e52,0xc39675],
   ['叠泉',25.4,21.3,2.28,0,-1.6,0x367665,0xb29d69],
   ['群峰',26.3,20.9,2.5,-1,1.9,0x5b6683,0xb7b5ac],
   ['折扇',26.1,20.6,4.2,0,-4.2,0xa85b4e,0x947a56],
   ['芙蕖',26.9,21.9,2,0,0,0x956379,0xd4a473]
 ][v];
 const mix=(a,b,q)=>new T.Color(a).lerp(new T.Color(b),q).getHex();
 const ink=mix(pigment,ctx.hue??pigment,.17),brass=metalTone,night=0x24353b;
 const chalk=[0xf6efdd,0xeae6d9,0xd2dedf,0xf2deca,0xe1e9d8,0xe8e5e4,0xf6e1bc,0xf4e8e0][v];
 const pearl=mix(chalk,0xffffff,.36),dusk=mix(ink,0x172834,.67),frost=mix(ink,0xbddfe2,.53);
 const glow=mix(0xffdb96,chalk,.22),wood=0xc19e7c,reed=0x785941,paper=0xfdf4dc;
 const N=64,steps=[0,.10,.18,.24,.32,.40,.46,.53,.61,.70,.76,.845,.92,1],wall=11,depth=.48;
 const skin=ctx.skin(depth);
 const down=(a,h)=>[a[0],a[1]-h,a[2]],foot=(a,y)=>[a[0],y,a[2]];
 const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 // All rings are homothetic to the eave about an eccentric skylight.
 // Every roof ray meets the perimeter once, so the upper skin is single-valued.
 function vertex(i,j){
   const a=tau*(i%N)/N,t=steps[j],s=sin(a),c=cos(a);
   const k=1/pow(pow(abs(s),norm)+pow(abs(c),norm),1/norm);
   let X=rx*s*k,Z=rz*c*k,r=1,y;
   const bump=(u,d)=>exp(-u*u/(d*d)),petal=(n,p=0)=>.5+.5*cos(a*n+p);
   switch(v){
    case 0: // low spiral nautilus, raked rim with a ring of raised clerestories
     r=.949+.05*cos(3*a-.58);
     y=8.42+11.8*pow(1-t*t,1.35)+3.08*t*sin(3*a+3*t)+1.31*bump(t-.32,.083);break;
    case 1: // two high wings and a long translucent central saddle
     r=.897+.103*abs(s);
     y=10.5+15.7*pow(abs(X/rx*t),1.58)+2.06*cos(PI*t)+2.8*s*t-1.34*t*c;break;
    case 2: // off-centre faceted glass pinnacle and a broad stone brim
     r=.982+.018*cos(8*a);
     y=7.94+25.76*max(0,1-t/.608)+2.02*t*s+1.51*t*c+1.16*sin(t*PI)*cos(8*a);break;
    case 3: // a rolled-up asymmetric sheet
     r=.939+.059*sin(a*2+.5);
     y=14.2+8.3*sin(2.91*X*t/rx+.35)+2.91*t*cos(a+.61)+4.8*t*t+1.38*cos(5*t);break;
    case 4: // three floating nested dishes with recessed glass between them
     r=.96+.04*cos(4*a);
     y=7.82+1.63*t*cos(2*a)+1.58*sin(t*PI)+
       5.18*(j<=10?1:0)+5.52*(j<=6?1:0)+4.47*(j<=2?1:0)+1.56*t*sin(8*t);break;
    case 5: // three distinct volcanoes rise from the concourse
     r=.93+.068*cos(3*a-.43);
     y=j===0?12.10:9.12+1.44*t*sin(3*a+.1)+2.98*(1-t)+
       (14.7+5.03*s)*bump(t-.53,.269)*pow(petal(3,-.43),2.48);break;
    case 6: // pleated north-light roof, bronze fins above the high folds
     r=.961+.037*cos(8*a);
     y=21.29-5.76*t+1.83*t*c+6.79*pow(t,.71)*cos(8*a)+2.56*t*sin(2*a);break;
    default: // five scooped petals, with a twist between the oculus and lip
     r=.894+.106*cos(5*a);
     y=8.3+6.76*pow(1-t,2)+(13.31+2.1*s)*pow(t,1.48)*petal(5,1.35*(1-t))+1.16*t*c
   }
   return [cx*(1-t)+X*r*t,y,cz*(1-t)+Z*r*t]
 }
 const rings=steps.map((t,j)=>Array.from({length:N},(_,i)=>vertex(i,j)));
 const at=(i,j)=>rings[j][(i+N)%N],last=steps.length-1;
 function glazing(i,j){
   const a=tau*(i+.5)/N;
   switch(v){
    case 0:return j<=2||j===5||j<10&&(i+2*j)%16<3;
    case 1:return j<=2||abs(sin(a))<.348||j===9;
    case 2:return j<=8&&(i%8!==0)||j===10;
    case 3:return j<=2||j<11&&(sin(3*a+steps[j]*4)>.63);
    case 4:return j<=1||[3,7,11].includes(j);
    case 5:return j<=2||j<10&&cos(3*a-.43)>.63;
    case 6:return j<=2||(i%8<3&&j<12);
    default:return j<=3||j<11&&cos(5*a+1.35*(1-steps[j]))<-.51
   }
 }
 function blade(M,a,b,dir,w,col,mat){
   const off=(p,k)=>[p[0]+dir[0]*k*w,p[1]+dir[1]*k*w,p[2]+dir[2]*k*w];
   M.face(off(a,-1),off(a,1),off(b,1),off(b,-1),col,mat)
 }
 function band(M,a,b,h,d,col,mat){
   M.face(down(a,h),down(b,h),down(b,d),down(a,d),col,mat)
 }
 function guard(a,b,w,lo,hi,kind='wall'){
   const dx=b[0]-a[0],dz=b[2]-a[2];
   ctx.box((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(dx,dz)+.04,w,lo,hi,kind,atan2(-dz,dx))
 }
 function facade(A,B,start,width){
   const n=1+Math.floor(abs(A[1]-B[1])/.974);
   for(let l=0;l<n;l++){
     const a=mid(A,B,l/n),b=mid(A,B,(l+1)/n);
     guard(a,b,width,start,min(a[1],b[1])+.056)
   }
 }
 function shell(M,sky){
   const stride=sky?2:1,rows=sky?[0,2,3,5,6,7,9,10,11,13]:steps.map((_,i)=>i);
   for(let i=0;i<N;i+=stride){
     const u=i+stride,a=tau*(i+.5*stride)/N;
     const dir=[cos(a),0,-sin(a)];
     for(let j=1;j<rows.length;j++){
       const lo=rows[j-1],hi=rows[j];
       const A=at(i,lo),B=at(i,hi),C=at(u,hi),D=at(u,lo);
       const skylight=glazing(i,hi);
       const cover=v===6&&(i%8<1||i%8===7)||v===2&&hi<=8?brass:hi>11?pearl:((i+v)%4===0?mix(chalk,ink,.064):chalk);
       const fascia=[.07,.23,.28,.47,.36,.122,.35,.245][v];
       const facing=(v===6&&hi>8&&i%8>=5)||(v===4&&[5,9,12].includes(hi))||hi===last;
       const skinTint=skylight?(i%4<2?frost:mix(frost,ink,.34)):facing?mix(cover,ink,fascia):cover;
       M.face(A,B,C,D,skinTint,skylight?(sky?plain:glass):(hi>11||v===4?stone:metal));
       if(!sky){
         skin(A,B,C,D);
         if(hi===4||hi===9||hi===11){
           band(m,B,C,depth+.005,depth+.167,brass,metal);
           band(f,B,C,depth+.167,depth+.227,glow,light);
           if(hi===4)band(m,B,C,-.119,-.007,brass,metal)
         }
         if(!skylight){
           // The underside uses exactly the same diagonals as the roof.
           M.face(down(C,depth),down(B,depth),down(A,depth),down(D,depth),
             hi>wall?wood:i%3===0?0xebdac0:0xf1e3cc,hi>wall?oak:stone)
         }
         if(hi>1&&glazing(i,lo)!==skylight)band(M,A,D,0,depth,brass,metal);
         if(glazing((i+N-1)%N,hi)!==skylight)band(M,A,B,0,depth,brass,metal);
         if(i%2===0||skylight){
           blade(M,down(A,-.024),down(B,-.024),dir,i%4===0?.073:.043,i%4===0?brass:night,metal);
           band(M,A,B,depth-.01,depth+(i%4===0?.28:.113),i%4===0?wood:brass,i%4===0?oak:metal)
         }
         if(i%4===0){
           blade(f,down(A,.774),down(B,.774),dir,.081,brass,metal);
           blade(f,down(A,.779),down(B,.779),dir,.023,glow,light)
         }
         if(skylight&&hi>1)blade(M,down(A,-.028),down(C,-.028),dir,.021,brass,metal)
       }
     }
     const e=at(i,last),e1=at(u,last);
     band(M,e,e1,0,.47,pearl,stone);
     band(M,e,e1,.47,.56,brass,metal);
     band(M,e,e1,.56,.615,glow,light);
     band(M,e,e1,.615,.84,ink,metal);
     if(!sky){
       const inside=at(i,last-1),inside1=at(u,last-1);
       M.face(down(e,.84),down(e1,.84),down(inside1,.49),down(inside,.49),wood,oak);
       band(f,e,e1,-.058,.003,brass,metal)
     }
     const A=down(at(i,wall),.49),B=down(at(u,wall),.49);
     const gate=abs(sin(a))<.194;
     const plinth=cos(a)<-.22&&abs(sin(a))>.4?2.41:.48;
     const high=min(A[1],B[1]);
     if(!gate){
       const isStone=(i+v*3)%16<3&&abs(sin(a))>.51;
       M.face(foot(A,plinth),foot(B,plinth),B,A,isStone?chalk:sky?mix(dusk,frost,.29):frost,isStone?stone:sky?plain:glass);
       M.face(foot(A,.006),foot(B,.006),foot(B,plinth),foot(A,plinth),isStone?chalk:dusk,stone);
       band(M,A,B,.05,.34,ink,metal);
       if(!sky){
         const q=[.162*sin(a),0,.162*cos(a)],p=foot(A,plinth+.023),t=foot(B,plinth+.023);
         blade(m,p,t,q,.97,brass,metal);
         if(i%3!==2)blade(f,down(p,-.007),down(t,-.007),q,.47,glow,light)
       }
       if(!sky){
         facade(A,B,0,.218);
         const p=mid(A,B);
         m.pole(foot(A,.01),A,.083,brass,metal,6);
         f.pole(foot(p,plinth),p,.029,bronze(),metal,5);
         f.pole(foot(A,plinth+.003),foot(B,plinth+.003),.057,brass,metal,6);
         for(let y=3.78;y<high-.18;y+=3.26)f.pole(foot(A,y),foot(B,y),.027,brass,metal,5);
         if(isStone||i%5===0){
           for(let n=0;n<4;n++){
             const p=mid(A,B,(n+.5)/4),q=[p[0]+.21*sin(a),p[1]-.26,p[2]+.21*cos(a)];
             f.pole(foot(q,.12),q,.075,wood,oak,6)
           }
         }else if(i%4===1){
           blade(M,foot(A,plinth),B,dir,.066,brass,metal)
         }
       }
     }else{
       const low=4.43;
       M.face(foot(A,low),foot(B,low),B,A,frost,sky?plain:clear);
       M.face(foot(A,low-.22),foot(B,low-.22),foot(B,low),foot(A,low),brass,metal);
       if(!sky){
         facade(A,B,low-.22,.20);
         f.pole(foot(A,low),A,.045,brass,metal,6);
         m.pole(foot(A,low-.236),foot(B,low-.236),.045,glow,light,6)
       }
     }
   }
 }
 function bronze(){return mix(night,brass,.46)}
 shell(m,false);shell(far,true);
 // Tall bifurcating ribs sit just inboard of the thermal envelope.
 for(let i=2;i<N;i+=4){
   const p=at(i,wall),x=p[0]*.953,z=p[2]*.953;
   if(abs(x)<3.7)continue;
   const height=min(p[1],at(i-1,wall)[1],at(i+1,wall)[1])-.65;
   const joint=[x,height*.64,z],a=atan2(z,x);
   m.pole([x,.1,z],joint,.202,chalk,stone,8);
   for(let sign of each){
     const head=down(at(i+sign,wall),.56);
     m.pole(joint,head,.123,brass,metal,7);
     // Local couplings follow the angled branches all the way to the roof.
     const n=max(2,Math.ceil(hypot(x-head[0],z-head[2])/.56));
     for(let j=0;j<n;j++){
       const lo=mid(joint,head,j/n),hi=mid(joint,head,(j+1)/n);
       guard(lo,hi,.214,lo[1]-.073,hi[1]+.048,'post')
     }
   }
   f.disc(x,.165,z,.331,.33,brass,metal,18);
   f.disc(x,.332,z,.275,.035,glow,light,16);
   ctx.box(x,z,.485,.485,0,joint[1]+.12,'post',a);
   f.pole([x,.344,z],[x,height*.617,z],.217,wood,oak,10)
 }
 // The rounded promenade traces the curtain wall. A pair of bronze bands
 // carry the same line through the open entrance and onto the approach.
 function inlay(x,z,inner,outer,col,material,y=.016,n=56){
   const p=(i,r)=>[x+r*sin(tau*i/n),y,z+r*cos(tau*i/n)];
   for(let i=0;i<n;i++)f.face(p(i,inner),p(i,outer),p(i+1,outer),p(i+1,inner),col,material)
 }
 function medal(x,z,r){
   inlay(x,z,.029,r,0xe3d8bf,stone,.012);
   for(let [a,b,c] of [[.78,.793,brass],[.84,.906,dusk],[.919,.946,brass],[.281,.302,ink]])inlay(x,z,r*a,r*b,c,metal,.017);
   const n=10+v%4*2;
   for(let j=0;j<n;j++){
     const p=(t,k)=>[x+r*k*sin(tau/n*(j+t)),.022,z+r*k*cos(tau/n*(j+t))];
     for(let side of each)f.face(p(0,.092),p(.437*side,.397),p(.11,j%2?.718:.577),p(.075,.446),side===1?brass:ink,metal)
   }
   f.disc(x,.018,z,.084*r,.014,brass,metal,16)
 }
 // Radial stone courses finish inside the facade. Keep the two central
 // medallions just above the joints, even when the floor is seen edge-on.
 for(let i=0;i<N;i++){
   const a=at(i,wall),b=at(i+1,wall);
   const pt=(p,r,h=.003)=>[p[0]*r,h,p[2]*r];
   const fleck=mix(chalk,0xb8ac99,.29+.047*hash(i,v));
   f.face([0,.003,0],pt(a,.992),pt(b,.992),[0,.003,0],fleck,stone);
   if(i%2===0){
     const d=[cos(i*tau/N),0,-sin(i*tau/N)];
     blade(f,pt(a,.33,.006),pt(a,.992,.006),d,.012,0xae9d87,stone)
   }
   for(let j of [.458,.64,.811])f.face(pt(a,j,.006),pt(a,j+.0014,.006),pt(b,j+.0014,.006),pt(b,j,.006),0xb8a890,stone)
 }
 medal(0,0,4.32);medal(0,18.46,2.071);
 for(let k of each){
   for(let j=0;j<3;j++)f.panel(k*(2.55+j*.162),.007,0,j===1?.11:.027,.013,44.27,j===1?ink:brass,metal);
   for(let i=0;i<32;i++){
     const a=at(i*2,wall),b=at(i*2+2,wall);
     const p=(q,t)=>[q[0]*t,.009,q[2]*t];
     const r=k===1?.892:.875;
     f.face(p(a,r),p(a,r+.006),p(b,r+.006),p(b,r),k===1?brass:ink,stone)
   }
 }
 // Stone entry fins flank the main portal. Shadow reveals and a slatted
 // intrados are carried around the threshold on both sides.
 const front=at(0,wall)[2],back=at(N/2,wall)[2];
 for(let k of each){
   const z=k>0?front:back;
   const h=3.92;
   for(let j of each){
     const x=3.32*j;
     m.panel(x,h/2,z,.344,h,1.191,chalk,stone);
     ctx.box(x,z,.421,1.28,0,h,'post');
     f.panel(x,h*.5,z+.605*k,.266,h,.042,dusk,metal);
     for(let s of each)f.panel(x+s*.111,h*.5,z+.636*k,.029,h-.46,.026,glow,light);
     f.panel(x,.176,z,.414,.352,1.268,brass,metal)
   }
   m.panel(0,4.038,z,7.012,.271,1.284,brass,metal);
   ctx.box(0,z,7.012,1.284,3.902,4.174,'structure');
   for(let i=0;i<24;i++)f.panel(-3.22+i*.28,3.891,z,.152,.084,1.243,i%3?wood:reed,oak);
   f.panel(0,3.845,z+.421*k,6.211,.021,.041,glow,light)
 }
 // Reserved plaque is mounted above the lintel, clear of both approaches.
 f.panel(0,4.187,front+.673,2.83,.752,.058,dusk,metal);
 ctx.box(0,front+.673,2.83,.073,3.811,4.564,'structure');
 R8.plaque(group,0,4.193,front+.709,'风谷 · '+name,'W I N D   /   A R T    0'+(v+1),2.72,0,{bg:'#223d42',rim:'#e1c28f',ink:'#fff2d8'});
 function garden(x,z,r){
   const n=18;
   for(let i=0;i<n;i++){
     const p=(j,d,h)=>[x+r*d*sin(tau*j/n),h,z+r*d*cos(tau*j/n)];
     for(let [lo,hi,u,w,col,mat] of [[.012,.127,.826,.827,dusk,metal],[.127,.597,.827,1,chalk,stone],[.597,.651,1,1,brass,metal],[.651,.651,1,.89,pearl,stone],[.647,.643,.89,.009,0x362f26,plain]])
       f.face(p(i,u,lo),p(i+1,u,lo),p(i+1,w,hi),p(i,w,hi),col,mat)
   }
   for(let j=0;j<32;j++){
     const a=j*2.39996,h=hash(v*11+j,132)*(r+.172)+.55,reach=.35+.71*hash(j,12);
     const p=(t,s)=>{
       const u=r*(.157+reach*t*t),w=s*r*.148*sin(t*PI);
       return [x+u*cos(a)+w*sin(a),.635+h*(t+.41*sin(t*PI)-.397*t*t)-abs(w)*.413,z+u*sin(a)-w*cos(a)]
     };
     for(let i=0;i<4;i++)for(let s of each){
       const t=.003+i*.248;
       f.face(p(t,0),p(t,s),p(t+.248,s),p(t+.248,0),[0x2d6051,0x678461,0x75945f,0x427361][(j+(s>0?1:0))%4],plain)
     }
   }
   ctx.box(x,z,r*1.84,r*1.84,0,.804,'pot')
 }
 function bench(x,z,w,a){
   const point=(u,h,d)=>[x+u*cos(a)+d*sin(a),h,z-u*sin(a)+d*cos(a)];
   const board=(u,h,d,W,H,D,c,mat)=>f.panel(...point(u,h,d),W,H,D,c,mat,0,[0,a,0]);
   for(let k of each){
     board(w*.394*k,.183,0,.189,.366,.707,brass,metal);
     board(w*.394*k,.042,0,.276,.084,.803,dusk,metal)
   }
   board(0,.303,0,w-.289,.078,.721,night,metal);
   for(let i=-4;i<=4;i++)board(0,.392,i*.092,w,.109,.078,i%2?wood:0xc7ad8b,oak);
   for(let k of each){
     board(k*w*.237,.502,0,w*.438,.114,.729,k>0?ink:0xe2d6bf,wool);
     board(k*w*.237,.477,.367,w*.427,.017,.014,brass,wool)
   }
   ctx.box(x,z,w,.841,0,.557,'seat',a)
 }
 // Eight individually coloured bronze leaves around two reflecting basins.
 for(let k of each){
   const x=k*20.94,z=18.615;
   m.disc(x,.118,z,3.123,.225,brass,metal,32);
   m.disc(x,.268,z,3.064,.107,chalk,stone,32);
   m.disc(x,.324,z,2.855,.013,0x376367,metal,32);
   // Seven overlapping polygonal slices keep the corner of each apron free.
   for(let l=-3;l<=3;l++){
     const d=6.246/7,h=l*d;
     ctx.box(x,z+h,2*Math.sqrt(3.123**2-h*h),d+.003,0,.335,'wall')
   }
   inlay(x,z,2.798,2.838,glow,light,.338,48);
   for(let j=0;j<8;j++){
     const a=j*PI*.25+.24*v,h=3.11+2.31*hash(j,v+71);
     const p=(t,b)=>{
       const u=.378+1.25*t+.477*sin(t*PI),r=.313*b*sin(PI*t)+b*.046;
       const c=a+k*(.347+.067*v)*t;
       return [x+u*cos(c)+r*sin(c),.331+h*t,z+u*sin(c)-r*cos(c)]
     };
     for(let i=0;i<6;i++){
       const t=i/6,u=(i+1)/6;
       m.face(p(t,-1),p(t,1),p(u,1),p(u,-1),j%2?brass:ink,metal);
       f.pole(p(t,1),p(u,1),.022,j%2?glow:brass,j%2?light:metal,5)
     }
   }
   ctx.box(x,z,3.36,3.36,.33,5.71,'structure');
   garden(k*8.46,19.932,1.009);garden(k*24.346,14.253,.764);
   bench(k*13.289,20.379,4.896,k*.127);
   bench(k*6.412,5.974,3.873,-k*.39);
   garden(k*8.873,6.523,.605);
   bench(k*5.88,-8.92,3.829,k*.309)
 }
 // Two autonomous gallery walls and a glass-fronted central oculus. Both
 // aisles are open behind the exhibits, with a public north-south shortcut.
 const ex=10.78,ez=-3.49;
 for(let k of each){
   const x=ex*k;
   f.panel(x,2.837,ez-.221,6.56,5.674,.405,chalk,stone,.122);
   f.panel(x,2.737,ez,6.227,5.114,.081,dusk,metal);
   f.panel(x,5.466,ez+.051,6.188,.064,.079,glow,light);
   f.panel(x,.229,ez,6.476,.411,.872,reed,oak);
   ctx.box(x,ez-.046,6.566,.938,0,5.674);
   for(let i of each){
     for(let j=0;j<3;j++)f.panel(x+i*(2.83+j*.092),2.818,ez+.074,.049,4.752,.102,j===1?brass:wood,metal);
     f.panel(x,2.764+i*2.427,ez+.074,5.641,.052,.057,brass,metal)
   }
   const t=ez+1.059;
   for(let i of each){
     f.pole([x+i*1.616,.058,t],[x+i*1.616,.901,t],.077,brass,metal,8);
     f.disc(x+i*1.616,.046,t,.175,.092,night,metal,10)
   }
   f.panel(x,.929,t,3.874,.112,.696,wood,oak,.044);
   f.panel(x,.975,t+.318,3.61,.019,.027,glow,light);
   ctx.box(x,t,3.886,.721,.001,1.032,'structure');
   for(let i=0;i<5;i++){
     const u=x+(i-2)*.552;
     f.disc(u,1.012,t,.168,.055,brass,metal,16);
     f.disc(u,1.054,t,.129,.043,[ink,brass,0xce8666,frost,pearl][i],plain,16);
     for(let j=0;j<4;j++)f.panel(u-.104+j*.07,1.078,t,.013,.009,.117,glow,light)
   }
 }
 // A free-standing folded screen on each side. The front is pale brass
 // on porcelain. The reverse is a dark-to-light relief cut with a wave comb.
 for(let k of each){
   const zone=12.775*k,az=k*.812;
   const p=(x,y,z)=>[zone+x*cos(az)+z*sin(az),y,6.282+z*cos(az)-x*sin(az)];
   const panel=(x,y,z,w,h,d,c,mat)=>f.panel(...p(x,y,z),w,h,d,c,mat,0,[0,az,0]);
   panel(0,.131,0,4.822,.262,.841,night,stone);
   panel(0,.304,0,4.673,.105,.729,brass,metal);
   panel(0,2.238,0,4.412,3.774,.173,0xf1e7d5,stone);
   for(let j=0;j<36;j++){
     const x=(j-17.5)*.114,h=2.208+.628*sin(x*3.15+.5*v)+.39*cos(x*5.19);
     const depth=.186+.114*sin(x*2.114+k);
     panel(x,2.247,-.11-depth*.5,.076,3.438,depth,mix(wood,brass,j%4/4),oak);
     panel(x,.56+h*.5,-.135-depth,.071,h,.044,mix(ink,dusk,.37+.33*cos(x*2.2)),metal);
     panel(x,.603+h,-.151-depth,.058,.077,.018,glow,light);
     panel(x,1.397+(.4+.406*sin(x*2+v)),.131,.064,1.75,.062,j%5?brass:ink,metal)
   }
   for(let j of each){
     panel(j*2.166,2.307,0,.093,3.875,.362,brass,metal);
     panel(0,2.288+1.806*j,0,4.298,.109,.417,brass,metal)
   }
   ctx.box(zone,6.282,4.855,.88,0,4.26,'wall',az);
   // An enamel panorama behind the two working tables, visible from
   // the garden door and framed to the width of a seated visitor's eye.
   const x=k*ex;
   f.panel(x,2.757,ez-.461,5.938,4.762,.092,0xb9a387,metal);
   f.panel(x,2.757,ez-.52,5.683,4.533,.062,dusk,stone);
   for(let b=0;b<15;b++){
     function q(i,delta){
       const u=i/30;
       return [x-2.662+5.324*u,1.097+b*.204+delta+.401*sin(tau*u*1.484+b*.18+v*.48)+.134*cos(tau*u*2.21),ez-.615-.031*cos(u*4+b*.21)]
     }
     for(let i=0;i<30;i++)f.face(q(i,0),q(i+1,0),q(i+1,.133),q(i,.133),b===9?glow:mix(frost,brass,b/14),b===9?light:metal)
   }
   ctx.box(x,ez-.545,5.966,.221,.34,5.152,'wall');
   garden(k*5.771,-5.475,.616);
   // The entrance wall folds outward into a perforated metal veil.
   const start=at(k*3,wall),end=at(k*6,wall);
   for(let i=0;i<12;i++){
     const q=mid(start,end,i/11);
     const h=min(6.843,q[1]-.74),u=q[0]+.304*k,z=q[2]+.36;
     f.pole([u,.361,z],[u,h,z],.037,brass,metal,5);
     const lightAt=1.17+1.353*(.5+.5*cos(i*.548+.34*v));
     f.pole([u,lightAt,z],[u,lightAt+.704,z],.054,glow,light,6);
     if(i%4===1)f.disc(u,h+.022,z,.066,.062,wood,oak,9)
   }
   const a=mid(start,end,0),b=mid(start,end,1);
   for(let q of [a,b]){q[0]+=.304*k;q[2]+=.36}
   guard(a,b,.128,0,min(6.84,max(a[1],b[1])-.61),'wall');
   f.pole(foot(a,.35),foot(b,.35),.061,brass,metal,8)
 }
 // Each moving work is one indexed mesh on a shared R8 material. The
 // Keep the original central exhibit and sightline. Each return gallery
 // opens from the back cross-aisle, with the equipment facing the visitor.
 for(const j of each){
   PlazaRooms1042.add(ctx,'studio'+j,j*10.59,0,-11.117,0,{
     mode:'art',craft:j<0?'glass':'print',title:j<0?'窑制玻璃 · 器形':'套版手作 · 版画',subtitle:j<0?'FORMED GLASS':'RELIEF PRINT',hand:j,
     trigger:[0,0,2.872],views:[['制作台',[.251,1.502,2.867],[0,1.167,1.62],62],['馆藏',[0,1.721,2.689],[0,1.812,.21],57]]});
   PlazaRooms1042.add(ctx,'desk'+j,j*6.01,0,11.703,0,{mode:'welcome',title:j<0?'作品导览':'工坊手册',subtitle:j<0?'GALLERY GUIDE':'OPEN STUDIO',hand:j})
 }
 // exhibition buffers are edited only when the visitor changes the work.
 function artwork(label,x,y,z,material){
   const g=new T.BufferGeometry(),o=new T.Mesh(g,material);
   o.name=name+' · '+label;o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=!material.isMeshBasicMaterial;
   group.add(o);
   function draw(paint){
     const xyz=[],rgb=[],idx=[],color=new T.Color();
     function face(a,b,c,d,tint){
       let j=xyz.length/3;color.set(tint);
       for(let p of [a,b,c,d]){xyz.push(...p);rgb.push(color.r,color.g,color.b)}
       idx.push(j,j+1,j+2,j,j+2,j+3)
     }
     paint(face);
     function attribute(key,data){
       const old=g.getAttribute(key);
       if(!old)g.setAttribute(key,new T.Float32BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
       else{old.array.set(data);old.needsUpdate=true}
     }
     attribute('position',xyz);attribute('color',rgb);
     if(!g.index)g.setIndex(idx);
     if(!material.isMeshBasicMaterial){g.computeVertexNormals();g.attributes.normal.setUsage(T.DynamicDrawUsage)}
     g.computeBoundingSphere()
   }
   return {o,draw}
 }
 const wrap=(n,d)=>(n%d+d)%d;
 const aspectFov=(h,w,dist)=>min(84,max(33,360/PI*Math.atan(max(h,w*innerHeight/innerWidth)/(dist*2))));
 function experience(title,buttons,lens,read){
   const session={kind:'petal10',title:name+' · '+title,buttons:[],lens:()=>lens(session)};
   session.enter=()=>read(session);
   for(let [key,text,op] of buttons)session.buttons.push([key,text,()=>{op(session);read(session)}]);
   session.buttons.push(['KeyF','留影',()=>Trips.snapshot('风谷艺术馆 · '+name+' · '+title)],['KeyE','回到展厅',()=>Trips.leave(true),'main']);
   Trips.begin(session)
 }
 const rosette=artwork('拼色玻璃 · 合瓣',-ex,2.76,ez+.141,light);
 const tiles=[0xd68c5a,0xb0ccc5,0xeddb9b,0x478d97,0xbd5f50,0x627090,0xdaae91,0x78a290];
 let offsets=[2+v%3,6-v%2,1+v%5],selected=0,complete=false;
 function makeRose(){
   rosette.draw(face=>{
     function p(t,r,d=.015){return [r*sin(t*tau),r*cos(t*tau),d]}
     function wedge(a,b,r,R,col,d){
       face(p(a,r,d),p(b,r,d),p(b,R,d),p(a,R,d),col)
     }
     for(let j=0;j<3;j++){
       const r=.372+j*.555,R=r+.508;
       for(let i=0;i<8;i++){
         const a=(i+offsets[j]-.5)/8;
         for(let l=0;l<9;l++){
           const u=a+(l+.126)/72,b=u+.75/72;
           const r0=r+.084+.288*sin(PI*l/9),r1=r+.084+.288*sin(PI*(l+1)/9);
           const tint=i===0?0xf5d891:tiles[(i*3+v+j*2)%8];
           face(p(u,r),p(b,r),p(b,r1),p(u,r0),mix(tint,dusk,.24));
           face(p(u,r0+.013),p(b,r1+.013),p(b,R),p(u,R),tint);
           wedge(u,b,R+.006,R+.032,j===selected&&!complete?paper:brass,.012)
         }
         const f=a+.0625;
         face(p(f-.046,r+.236,.026),p(f,r+.483,.026),p(f+.046,r+.236,.026),p(f,r+.055,.026),i===0?paper:mix(dusk,ink,.14))
       }
     }
     // A fixed gilded index at twelve o'clock and a small turning sun.
     face([-.114,2.166,.02],[0,2.003,.02],[.114,2.166,.02],[0,2.213,.02],paper);
     for(let i=0;i<18;i++){
       const a=i/18;
       wedge(a,a+.05,.001,.143,complete?paper:brass,.02);
       wedge(a,a+.045,.167,i%2?.282:.327,complete?glow:ink,.02)
     }
   })
 }
 makeRose();
 for(let r of [2.058,2.087])f.hoop(-ex,2.76,ez+.189,r,.017,brass,metal,'z',56);
 ctx.action(-ex,0,-.793,2.08,'玻璃工坊 · 合瓣',()=>{
   if(complete){offsets=[3,5,7];selected=0;complete=false;makeRose()}
   function turn(delta){
     if(complete)return;
     offsets[selected]=wrap(offsets[selected]+delta,8);complete=offsets.every(i=>i===0);makeRose()
   }
   experience('合瓣',[
    ['KeyA','左转',()=>turn(-1)],['KeyD','右转',()=>turn(1)],
    ['KeyQ',()=>complete?'重拼':'换圈',()=>{
      if(complete){offsets=[7,4,2];selected=0;complete=false}
      else selected=(selected+1)%3;
      makeRose()
    }]
   ],s=>Trips.gaze(ctx.at(-ex+sin(s.pan)*.84,2.76+s.tilt*.718,ez+6.305),ctx.at(-ex,2.76,ez+.14),aspectFov(5.91,5.22,6.1)),
   ()=>Trips.status(complete?'花心亮了 · 三圈合瓣':['内圈','中圈','外圈'][selected]+' · '+offsets.filter(i=>i===0).length+' / 3',
     complete?'按 F 留影，或按 Q 重拼':'让三片白色菱形都对准上方金色指针。按 Q 换圈。',offsets.filter(i=>i===0).length/3))
 });
 // A stack of incised, hand-tinted sheets: sky, eight contour lines, mist,
 // water and a fan of hand-cut reeds. Each layer has its own depth.
 const paperArt=artwork('纸本套色 · 风谷印谱',ex,2.76,ez+.132,light);
 const swatches=[
   ['潮青',0x538b9b,0xeeddb0,0x173854,0xf8da83],
   ['胭脂',0xb66060,0xf3cf98,0x462f45,0xffdfbe],
   ['夜航',0x243454,0x809ba5,0x15253c,0xf0dea6],
   ['苔原',0x579285,0xeddda4,0x243d34,0xf3b769],
   ['银雾',0x8297aa,0xe6daca,0x444262,0xe87c55]
 ];
 let colour=v%5,relief=v%4,orb=2+v%4;
 function print(){
   const [,sky,haze,depth,sun]=swatches[colour];
   paperArt.draw(face=>{
     for(let i=0;i<45;i++){
       const y=-2.074+i*.092;
       face([-2.536,y,0],[2.536,y,0],[2.536,y+.093,0],[-2.536,y+.093,0],mix(haze,sky,pow(i/45,1.36)))
     }
     const x=-1.744+.436*orb,y=.92+.517*sin(PI*orb/8);
     const p=(i,r)=>[x+cos(tau*i/52)*r,y+sin(tau*i/52)*r,.014];
     for(let i=0;i<52;i++){
       face(p(i,.001),p(i,.415),p(i+1,.415),p(i+1,.001),sun);
       face(p(i,.468),p(i,.481),p(i+1,.481),p(i+1,.468),mix(sun,haze,.48))
     }
     const count=69;
     for(let j=0;j<8;j++){
       function crest(i){
         const x=-2.532+5.064*i/count,q=x*(1.079+relief*.37)+.75*v+j*1.36;
         const h=[.65*sin(q)+.188*cos(2.83*q),1.04*abs(sin(q))-.49,.36*cos(q)+.29*cos(.411*q),.63*sin(.61*q)*cos(q)][relief];
         const z=.033+j*.016;
         const y=.34-j*.265+(.875-.049*j)*h+.017*sin(i*2.31+j);
         return [x,min(1.01,y),z]
       }
       for(let i=0;i<count;i++){
         const a=crest(i),b=crest(i+1);
         face(a,b,foot(b,-2.071),foot(a,-2.071),mix(haze,depth,.186+.113*j));
         a[2]+=.002;b[2]+=.002;
         face(a,b,down(b,.017),down(a,.017),mix(haze,depth,.086+.075*j))
       }
     }
     for(let j=0;j<24;j++){
       const x=-2.263+.144*(j%6)+.896*Math.floor(j/6),y=-1.97+.119*hash(j,v),l=.301+.598*hash(j,3+v);
       const z=.192;
       face([x,y,z],[x+.026,y+.512*l,z],[x+.247,y+l,z],[x+.074,y+.417*l,z],mix(sun,depth,.37+.43*hash(j,11)))
     }
   })
 }
 print();
 for(let k of each){
   f.panel(ex+k*2.576,2.76,ez+.221,.066,4.256,.31,brass,metal);
   f.panel(ex,2.76+k*2.106,ez+.221,5.222,.066,.31,brass,metal)
 }
 ctx.action(ex,0,-.793,2.08,'套色工作室 · 手印山水',()=>{
   const edit=fn=>()=>{fn();print()};
   experience('风谷印谱',[
     ['KeyA','日轮左移',edit(()=>orb=wrap(orb-1,9))],['KeyD','日轮右移',edit(()=>orb=wrap(orb+1,9))],
     ['KeyQ','换纸色',edit(()=>colour=(colour+1)%5)],['KeyR','换山版',edit(()=>relief=(relief+1)%4)]
   ],s=>Trips.gaze(ctx.at(ex+sin(s.pan)*1.18,2.76+s.tilt,ez+6.65),ctx.at(ex,2.76,ez+.214),aspectFov(5.692,6.04,6.3)),
   ()=>Trips.status(swatches[colour][0]+' · '+['长岭','锯峰','浮岚','层波'][relief]+' · 日位 '+(orb+1)+'/9','按 A、D 改日位，Q 换色，R 换山形。按 F 收进纪念册。'))
 });
 // Braided mobile: continuous ruled strips with a softly changing radius.
 // Its lower edge is always above the full-height central walking route.
 const mobile=artwork('穹顶风葵',0,6.318,0,metal);
 const radius=2.52;
 let shape=v%3,speed=1,spin=.24*v;
 function wind(){
   mobile.draw(face=>{
     for(let i=0;i<13;i++){
       const phase=tau*i/13;
       function strand(j,b){
         const t=j/23,a=phase+t*[2.91,4.32,1.644][shape];
         const swell=[.94*sin(t*PI),.87*abs(sin(2*PI*t)),.52+.421*sin(PI*t*3+phase)][shape];
         const r=.414+radius*.728*swell+.084*cos(a*4);
         const f=a+b*(.021+.126*sin(PI*t));
         return [sin(f)*r,(t-.5)*3.986+.277*sin(phase+4.1*t)+.158*b*sin(PI*t),cos(f)*r]
       }
       for(let j=0;j<23;j++){
         for(let k of each)face(strand(j,0),strand(j,k),strand(j+1,k),strand(j+1,0),
           k>0?[brass,ink,0xcd7052,pearl][(i+shape)%4]:mix(frost,pearl,.53));
         face(strand(j,1),strand(j,1.115),strand(j+1,1.115),strand(j+1,1),chalk)
       }
     }
   })
 }
 wind();mobile.o.rotation.y=spin;
 // Connection to the structure, using the actual triangle under (0,0).
 let apex=Infinity;
 for(let i=0;i<N;i++)for(let j=1;j<=wall;j++){
   const a=at(i,j-1),b=at(i,j),c=at(i+1,j),d=at(i+1,j-1);
   for(let [p,q] of [[b,c],[c,d]]){
     const dx=p[0]-a[0],dz=p[2]-a[2],u=q[0]-a[0],w=q[2]-a[2],det=dx*w-dz*u;
     if(abs(det)<1e-9)continue;
     const t=(-a[0]*w+a[2]*u)/det,h=(-a[2]*dx+a[0]*dz)/det;
     if(t>=-1e-7&&h>=-1e-7&&t+h<=1.0000001)apex=min(apex,a[1]+t*(p[1]-a[1])+h*(q[1]-a[1]))
   }
 }
 for(let j=0;j<3;j++){
   const y=8.921+j*.369,r=2.04+j*.439;
   f.hoop(0,y,0,r,.059,brass,metal,'y',54);
   f.hoop(0,y-.049,0,r,.024,glow,light,'y',54);
   for(let k=0;k<6;k++){
     const a=k*PI/3;
     f.pole([sin(a)*r,y,cos(a)*r],[0,10.21,0],.017,brass,metal,5)
   }
 }
 ctx.box(0,0,5.91,5.91,8.811,10.244,'pendant');
 f.pole([0,4.092,0],[0,apex-.053,0],.044,brass,metal,9);
 for(let y of [4.097,8.497]){
   f.disc(0,y,0,.581,.098,brass,metal,32);
   f.hoop(0,y+.017,0,.592,.021,glow,light,'y',32)
 }
 for(let i=0;i<8;i++){
   const a=tau*i/8;
   f.pole([0,4.097,0],[.61*sin(a),4.536,.61*cos(a)],.016,brass,metal,6);
   f.pole([0,8.497,0],[.68*sin(a),8.09,.68*cos(a)],.016,brass,metal,6)
 }
 ctx.box(0,0,4.614,4.614,3.939,8.671,'pendant');
 ctx.box(0,0,.108,.108,8.639,apex-.049,'pendant');
 ctx.tick((t,dt)=>{if(speed){spin=wrap(spin+min(.148,max(0,dt))*.236*speed,tau);mobile.o.rotation.y=spin}});
 ctx.action(0,0,4.117,2.557,'风葵剧场 · 驱动悬雕',()=>{
   let high=false;
   experience('风葵',[
     ['KeyQ','换构型',()=>{shape=(shape+1)%3;wind()}],
     ['KeyD','调风速',()=>speed=(speed<0?-1:1)*((abs(speed)+1)%3)],
     ['KeyA','逆风',()=>speed=-speed||-1],
     ['KeyC',()=>high?'低机位':'俯看',()=>high=!high]
   ],s=>{
     const a=s.pan+.24,d=high?5.38:7.35;
     Trips.gaze(ctx.at(d*sin(a),(high?7.884:3.129)+s.tilt*(high?.44:.917),d*cos(a)),ctx.at(0,6.28,0),aspectFov(6.951,6.812,d))
   },()=>Trips.status(['初绽','双生','螺旋'][shape]+' · '+(speed===0?'停风':(speed<0?'逆向 ':'顺向 ')+abs(speed)+' 级'),'拖动环绕悬雕，按 C 切换观察高度。'))
 });
}
