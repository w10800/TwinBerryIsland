// Eight collections of marquetry. Positive picture Y points up on the wall,
// towards the lift on the floor. The room already supplies the X reflection.
const Medallions10=(()=>{
 'use strict';
 const {PI,cos,sin,hypot,abs,min,max}=Math,TAU=2*PI;
 const {plain:P,brushed:B,oak:O}=R8;
 const cream=0xf2e3c1,ivory=0xf7edcf,sage=0x91aa8d,moss=0x476850,leaf=0x27604b,
   dark=0x152f3a,sea=0x28736f,aqua=0x79babb,cobalt=0x285185,plum=0x673c41,umber=0x5d372e,
   ochre=0xcd9047,clay=0xb55d3b,rose=0xd4867a,coral=0xd45a44,gold=0xe0b168,pewter=0x99a9b3;
 const frames=[0xc49667,0x986638,0x816952,0xb08547,0xb1bdc1,0x8dabc0,0xd1a870,0xa9804a];
 const bases=[[0x65392e,0x793e34],[0x274f43,0x2d473d],[0x254354,0x683b34],[0x2b615d,0x275361],
   [0x183b56,0x334258],[0x13314a,0x252e42],[0x103c51,0x17374a],[0x40513d,0x434834]];
 const pt=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
 const mix=(a,b,t)=>a+(b-a)*t;
 function trim(m,b){
   const k=b.kind,form=b.form|0,style=b.style|0,edition=(form*3+style+2*k)%8,
     phase=edition*1.249,skew=sin(phase)*.231,metal=frames[k],base=bases[k][edition%2];
   let ground=false;
   // Artwork stays within the former 8.489 x 2.51 m inset. The metal edge
   // and the picture support are the only pieces with appreciable depth.
   m.panel(-3.161,2.214,-7.887,8.489,2.51,.106,metal,B);
   m.panel(-3.161,2.214,-7.818,8.344,2.379,.071,base,P);
   const sign=edition&4?-1:1;
   const pos=(p,h)=>ground?[sign*p[0],.018+.00255*h,6.864-p[1]]:[-3.161+sign*p[0],2.214+p[1],-7.778+h*.00371];
   function quad(a,b,c,d,h,col,mat=P){
     const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
     if(cross*sign<0)m.face(pos(a,h),pos(d,h),pos(c,h),pos(b,h),col,mat);
     else m.face(pos(a,h),pos(b,h),pos(c,h),pos(d,h),col,mat)
   }
   // Split a triangular facet along a real median for the quad-only batcher.
   function tri(a,b,c,h,col,mat=P){
     quad(a,b,[(b[0]+c[0])*.5,(b[1]+c[1])*.5],c,h,col,mat)
   }
   function rect(x,y,w,d,h,col,mat=P){
     quad([x,y],[x+w,y],[x+w,y+d],[x,y+d],h,col,mat)
   }
   function oval(x,y,w,d,h,col,mat=P,tilt=0,n=18){
     const c=cos(tilt),s=sin(tilt);
     const p=i=>{
       const a=TAU*i/n,u=cos(a)*w,v=sin(a)*d;
       return [x+u*c-v*s,y+v*c+u*s]
     };
     for(let i=0;i<n;i+=2)quad([x,y],p(i),p(i+1),p(i+2),h,col,mat)
   }
   function arc(x,y,w,d,start,end,t,h,col,mat=P,n=21){
     const p=(j,r)=>[x+(w-r)*cos(mix(start,end,j/n)),y+(d-r)*sin(mix(start,end,j/n))];
     for(let j=0;j<n;j++)quad(p(j,0),p(j+1,0),p(j+1,t),p(j,t),h,col,mat)
   }
   function line(a,b,w,h,c,m=P){
     const x=b[0]-a[0],y=b[1]-a[1],r=w*.5/max(.0001,hypot(x,y));
     quad([a[0]+y*r,a[1]-x*r],[b[0]+y*r,b[1]-x*r],[b[0]-y*r,b[1]+x*r],[a[0]-y*r,a[1]+x*r],h,c,m)
   }
   function path(points,w,h,c,m=P){
     for(let i=1;i<points.length;i++)line(points[i-1],points[i],w,h,c,m)
   }
   function curve(a,b,c,n=9){
     return Array.from({length:n+1},(_,i)=>a.map((v,l)=>mix(mix(v,b[l],i/n),mix(b[l],c[l],i/n),i/n)))
   }
   function blade(a,b,w,h,c,cc=c,mat=P,bow=0){
     const dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1;
     const at=(u,t)=>{
       const v=(t*w+bow)*sin(PI*u);
       return [a[0]+dx*u-v*dy/d,a[1]+dy*u+v*dx/d]
     };
     for(let s of [-1,1])for(let i=0;i<4;i++){
       const A=at(i/4,0),C=at((i+1)/4,s),tone=s<0?c:cc;
       if(!i)tri(A,at(.25,0),C,h,tone,mat);
       else if(i===3)tri(A,b,at(.75,s),h,tone,mat);
       else quad(A,at((i+1)/4,0),C,at(i/4,s),h,tone,mat)
     }
   }
   function ridge(nodes,bottom,h,c){
     for(let i=1;i<nodes.length;i++){
       const a=nodes[i-1],b=nodes[i];
       quad([a[0],bottom],[b[0],bottom],b,a,h,c)
     }
   }
   const sun=(x,y,r,c=gold)=>oval(x,y,r,r,1,c,B,0,32);
   function birds(x,y,h,c,n=3){
     for(let j=0;j<n;j++){
       const u=x+.347*j,v=y+.153*sin(1.751*j+phase);
       path([[u-.101,v+.049],[u-.062,v+.048],[u,v],[u+.056,v+.067],[u+.119,v+.092]],.014,h,c,B)
     }
   }
   function mist(x,y,w,h,c){
     for(let i=0;i<3;i++){
       const a=x+(.1+.12*i)*sin(phase+i),v=y+.072*i;
       blade([a-w+i*.19,v],[a+w-.087*i,v],.021,h,c,c,P,.018)
     }
   }
   function coffee(){
     sun(1.526+skew,.408,.604,edition%2?0xe1b368:0xd38657);
     ridge([[-4.149,-.19],[-3.226,.235],[-2.019,-.224],[-.824,.093],[.112,.431],
       [1.184,.11],[2.745,.692],[3.143,.524],[4.148,.82]],-1.157,2,0xa65d3e);
     ridge([[-4.149,-.324],[-2.87,-.132],[-1.118,-.511],[.548,-.097],[1.316,-.196],[2.376,.218],
       [3.182,-.126],[4.149,.381]],-1.157,3,0x563438);
     for(let j=0;j<7;j++)path(curve([-.563+j*.367,-1.112],[.632+j*.171,-.432],[2.36,.063-j*.089]),.018,4,j%2?ochre:0xb57249);
     mist(2.828,.829,.938,4,cream);birds(.201,.642,5,cream);
     const x=-2.179+skew;
     oval(x,-.7,1.116,.105,5,metal,B);
     oval(x,-.661,.927,.06,6,cream);
     arc(x+.677,-.217,.384,.292,-1.909,1.873,.074,6,cream);
     const profile=[[-.632,.372],[-.568,.385],[-.514,.523],[-.339,.644],[.114,.732]];
     for(let i=1;i<profile.length;i++){
       const [a,u]=profile[i-1],[v,w]=profile[i];
       quad([x-u,a],[x+u,a],[x+w,v],[x-w,v],7,i===1?metal:ivory,i===1?B:P)
     }
     oval(x,.112,.731,.106,8,gold,B);
     oval(x,.111,.659,.066,9,umber);
     oval(x-.044,.122,.455,.036,10,0xbe8453);
     for(let i=-1;i<=1;i++){
       const a=x+i*.257;
       const wind=Array.from({length:12},(_,j)=>[a+.067*sin(j*.602+phase),.262+j*(i?.054:.073)]);
       path(wind,.043-abs(i)*.014,8,i?gold:cream,B)
     }
     blade([x-.31,-.229],[x+.293,-.175],.122,9,clay,metal,B,.018);
     const stem=curve([4.083,-.898],[3.581,-.155],[2.625,-.402]);
     path(stem,.033,7,gold,B);
     for(let j=1;j<8;j++){
       const p=stem[j],q=[p[0]-.227,p[1]+(j%2?.311:-.277)];
       blade(p,q,.083,8,j%2?leaf:sea,sage,P,.077);
       if(j%2)oval(p[0],p[1],.086,.092,9,coral,P,0,10)
     }
   }
   function flower(){
     const v=edition%2,palette=v?[0xd48b77,0xf2bda8,0xe9c280,0xf8e0b5]:[0xe8c181,0xf3dbb4,0xd67765,0xf2ac91];
     const stems=[[-3.216,-.158,.416],[-1.883+skew,.207,.79],[-.378,-.266,.436],[1.162,.08,.71],[3.012+skew,.263,.663]];
     for(let side of [-1,1]){
       const spray=curve([side*.163,-1.058],[side*1.681,-.995],[side*3.682,-.426],10);
       path(spray,.022,1,metal,B);
       for(let i=2;i<9;i++){
         const a=spray[i],b=[a[0]+.389*side,a[1]+(i%2?.273:-.164)];
         blade(a,b,.063,2,0x78985b,sage,P,.033*side)
       }
     }
     for(let i=0;i<stems.length;i++){
       const [x,y,r]=stems[i],p=curve([x+.292,-1.123],[x-.341,y-.291],[x,y],7);
       path(p,.027,1,metal,B);
       for(let j=0;j<3;j++){
         const a=p[1+j],s=j%2===0?-1:1;
         blade(a,[a[0]+.494*s,a[1]+.282],.096,2,0x597c54,0x91ad72,P,-s*.067)
       }
       const cnt=[6,9,5,9,6][i];
       for(let j=0;j<cnt;j++){
         const t=TAU*j/cnt+.121*i+.191*phase,b=pt(x,y,r*.521,t);
         oval(...b,r*.481,(cnt===9?.176:.303)*r,3+j%2,palette[i%2*2+j%2],P,t,10);
         line(pt(x,y,r*.302,t),pt(x,y,r*.856,t+.029),.013,5,plum)
       }
       oval(x,y,r*.313,r*.313,6,umber,P,0,12);
       oval(x,y,r*.243,r*.243,7,gold,B,0,12);
       for(let j=0;j<5;j++)oval(...pt(x,y,r*.172,j*TAU/5),.019,.019,8,plum,P,0,6)
     }
     for(let s of [-1,1]){
       const u=3.926*s;
       path([[u,-.987],[u,.93],[u-s*.536,.93]],.018,3,gold,B)
     }
   }
   function books(){
     const cx=-1.959+skew;
     sun(2.625,-.171,.788,0xb6694b);
     for(let j=0;j<5;j++){
       const v=-.34+j*.286,w=1.289+.284*sin(j*1.86+phase),x=1.989+.259*cos(j*3.121+phase);
       rect(x-w,v-.47,w*2,.269,2,[clay,sea,ochre,cream,umber][j]);
       rect(x-w+.113,v-.429,w*2-.188,.178,3,ivory);
       for(let r of [0,1])rect(x-w+.139,v-.396+r*.052,w*1.762,.011,4,0xb29972);
       if(j%2===0)rect(x-w+.219,v-.458,.086,.241,5,clay)
     }
     for(let s of [-1,1]){
       const p=(t,h)=>[cx+s*1.497*t,-.636+h+.291*sin(PI*t)+.188*t];
       quad(p(0,0),p(.999,0),p(1,.09),p(0,.09),3,metal,B);
       for(let i=0;i<15;i++){
         const a=i/15,b=(i+1)/15;
         quad(p(a,.126),p(b,.126),p(b,.817),p(a,.817),4,s<0?cream:0xe1cc9a)
       }
       for(let j=0;j<5;j++){
         const a=.256+j*.079;
         path(Array.from({length:9},(_,i)=>p(.096+.098*i,a)),.017,5,s<0?ochre:0x97744c)
       }
       line(p(0,.009),p(1,.039),.047,6,gold,B)
     }
     quad([cx-.067,.157],[cx+.067,.157],[cx+.042,-.943],[cx-.08,-.848],7,coral);
     for(let [x,y,r] of [[-.486,.743,.406],[.197,.46,.338],[.783,.911,.239]]){
       tri([x-r,y+.131],[x,y-.134],[x+r*.256,y+.016],6,ivory);
       tri([x,y-.134],[x+r,y+.142],[x+r*.384,y-.05],7,gold,B)
     }
   }
   function market(){
     const cx=-1.774+skew;
     const mandarin=(x,y,r,h,c)=>{
       oval(x,y,r,r,h,c,P,0,24);
       oval(x,y,r*.878,r*.878,h+1,cream,P,0,20);
       for(let i=0;i<8;i++){
         const a=i*PI/4+.1;
         const p=(v,f)=>pt(x,y,f*r,a+v);
         quad(p(.116,.095),p(.037,.798),p(.392,.825),p(.736,.798),h+2,i%2?c:gold);
         tri(p(.116,.095),p(.736,.798),p(.629,.095),h+2,c)
       }
     };
     arc(cx,-.14,.752,.83,0,PI,.069,2,0xe2cd9b,B);
     for(let i=0;i<5;i++){
       const x=cx-.988+.472*i,y=.215+.183*cos(i*1.512+phase);
       oval(x,y,.309,.394,3+i%2,i%3?coral:ochre,P,.16*i,16);
       blade([x,y+.263],[x+.283,y+.569],.069,5,sage,leaf)
     }
     for(let j of [-1,1]){
       for(let i=0;i<3;i++){
         const x=cx+j*(1.004+.081*i);
         blade([x,-.16],[x+j*.374,.584+.212*i],.119,6,0x88a353,0xc4ce76,P,.051*j)
       }
     }
     const side=(a,h)=>[cx+a*(1.121+.337*h),-.911+.969*h];
     quad(side(-1,0),side(1,0),side(1,1),side(-1,1),7,0xbd7646);
     for(let i=-9;i<=9;i++)line(side(i/10,0),side(i/10,1),.041,8,gold);
     for(let i=0;i<5;i++){
       const u=.143+i*.184;
       line(side(-1,u),side(1,u),.047,9,i%2?0x9e613b:0xe7ba74,O)
     }
     rect(cx-1.487,.006,2.974,.107,10,cream);
     mandarin(1.515,.039,.817,2,edition%2?0xe69744:0xca6351);
     mandarin(2.971,-.219,.583,6,0xc89535);
     for(let i=0;i<2;i++)blade([2.55,.401],[3.007+i*.698,.978-.134*i],.136,4,moss,sage,P,-.074);
     arc(1.54,.047,1.146,1.062,1.227,4.309,.019,2,metal,B,26)
   }
   function outdoor(){
     const warm=edition%2?0xe1764b:0xdb984f;
     sun(.898+skew,.519,.517,warm);
     ridge([[-4.132,.688],[-3.117,.186],[-2.45,.529],[-1.267,-.038],[-.363,.658],[.684,-.262],[1.734,.793],[2.544,.077],[3.12,.576],[4.147,-.133]],-1.161,2,0x597b90);
     const summit=1.864+skew;
     ridge([[-.613,-1.07],[.981,.033],[summit,1.07],[2.532,.473],[2.81,.68],[4.129,-.624]],-1.156,3,0x205066);
     quad([summit,1.066],[summit+.147,.194],[2.772,-.84],[3.671,-.766],4,0x357f81);
     quad([summit,1.062],[1.366,.456],[1.742,.517],[1.931,.392],5,cream);
     tri([summit,1.052],[1.921,.52],[2.351,.294],5,ivory);
     for(let j=0;j<5;j++){
       const x=3.072+j*.206,t=-.997+.078*(j%3),h=.499+.179*cos(j*2.27);
       tri([x-.201,t],[x+.203,t],[x,t+h],6,dark)
     }
     const x=-1.991+skew;
     const rear=[x-.847,-.459],front=[x+.879,-.459],pivot=[x-.177,-.491],saddle=[x-.405,.172],neck=[x+.618,.239];
     for(const p of [rear,front]){
       arc(...p,.561,.561,0,TAU,.077,6,dark,P,28);
       arc(...p,.493,.493,0,TAU,.021,7,ivory,P,26);
       for(let j=0;j<12;j++)line(p,pt(...p,.49,j*TAU/12),.011,7,pewter,B);
       oval(...p,.094,.094,8,gold,B,0,12)
     }
     path([rear,pivot,neck,saddle,rear],.079,9,warm);
     path([pivot,saddle,[x-.21,.347]],.077,10,cream);
     path([front,neck,[x+.597,.447],[x+.882,.5]],.066,10,ivory);
     oval(x-.429,.247,.236,.064,11,dark,B,0,12);
     oval(...pivot,.132,.132,11,cream,P,0,14);
     const hip=[x-.376,.383],arm=[x+.252,.714];
     line(hip,arm,.243,11,warm);line(arm,[x+.678,.458],.084,12,cream);
     path([hip,[x+.073,.001],[x-.069,-.61]],.131,12,0xf5c887);
     oval(x+.383,.883,.143,.134,12,cream);
     oval(x+.38,.971,.207,.091,13,dark,P,-.119,14);
     for(let i=0;i<4;i++)line([-4.093,.021+i*.102],[-3.328+.103*i,.077+i*.102],.029,7,i%2?warm:cream)
   }
   function camera(){
     const x=-1.881+skew,y=-.021;
     rect(x-1.46,-.864,2.936,1.568,2,pewter,B);
     rect(x-1.392,-.794,2.826,1.212,3,0x101f31);
     rect(x-1.229,.687,.594,.154,3,dark);
     rect(x+.859,.704,.429,.137,4,coral);
     quad([x-.499,.681],[x-.37,.925],[x+.299,.925],[x+.502,.686],3,pewter,B);
     for(let i=0;i<5;i++)rect(x-1.291+i*.057,-.594,.018,.796,4,0x5a6d77);
     oval(x+1.097,.574,.063,.063,5,gold,B,0,10);
     oval(x,y,.946,.946,4,dark,P,0,36);
     for(let r of [.897,.765,.686])arc(x,y,r,r,0,TAU,r>.86?.049:.028,5,r>.84?pewter:0x5a828e,B,36);
     for(let j=0;j<8;j++){
       const a=j*PI/4+phase*.267;
       const outer=t=>pt(x,y,.633,a+t),inner=t=>pt(x,y,.273,a+t+.776);
       quad(outer(0),outer(PI/4),inner(PI/4),inner(0),6,[0x5b8eaf,0x2f6b93,0x8abebe,0x426182][j%4],B)
     }
     oval(x-.129,y+.079,.104,.075,7,aqua,B,.377,12);
     // A lens separates a single aperture into seven spectral paths.
     for(let j=-3;j<=3;j++){
       const h=j*.206,t=.736+.287*cos(phase+j),c=[0x9b82af,cobalt,aqua,0x93b779,0xe9c766,0xe09b56,0xcf6254][j+3];
       path([[-.272,h*.28],[.107,h*.28],[t,h],[1.588,h],[2.12,h*1.51],[3.928,h*1.51]],.028,3,c);
       for(let a of [t,1.587])oval(a,h,.058,.058,4,c,B,0,10);
       for(let i=0;i<7;i++){
         const x=2.301+i*.236;
         rect(x,h*1.51-.076,.138,.151,5,i===edition%7?cream:c,i%3===0?B:P)
       }
     }
   }
   function seaTable(){
     const sunX=2.264+skew;
     sun(sunX,.375,.632,0xf2ab69);
     // Restrained rigging and two offset triangular sails leave the sky open.
     line([2.381,-.438],[2.381,1.011],.022,5,gold,B);
     tri([2.346,.961],[2.342,-.211],[1.381,-.211],6,cream);
     tri([2.451,.621],[2.446,-.194],[3.432,-.194],6,0x92bfc1);
     quad([1.119,-.296],[3.703,-.296],[3.219,-.512],[1.49,-.512],6,clay);
     line([1.168,-.293],[3.676,-.293],.039,7,gold,B);
     for(let i=0;i<4;i++){
       const x=2.38+sin(phase+i)*.207,y=-.618-.127*i;
       blade([x-1.398+i*.239,y],[x+1.398-.211*i,y],.038,8,i%2?0xb0d0c4:sea)
     }
     birds(3.045,.767,4,cream);
     function fish(x,y,w,s,h,c){
       const p=(a,b)=>[x+s*w*a,y+w*b];
       const start=p(-.562,.029),end=p(.33,0);
       blade(start,end,.139*w,h,c,0x5f9996,P,.021*w);
       tri(p(.29,.011),p(.532,.152),p(.456,-.008),h,c);
       tri(p(.29,.011),p(.456,-.008),p(.531,-.148),h,c);
       tri(p(-.077,.136),p(.112,.217),p(.109,.098),h,c);
       tri(p(-.017,-.082),p(.12,-.176),p(.136,-.04),h,c);
       oval(...p(-.358,.046),.029*w,.029*w,h+1,dark,P,0,10);
       if(w>1.16){
         const g=[p(-.253,.127),p(-.191,.039),p(-.229,-.091)];
         path(g,.017,h+1,0x4e7474);
         for(let j=0;j<4;j++)line(p(-.124+.091*j,.128-.022*j),p(-.049+.082*j,.048-.014*j),.022,h+1,0x39747b);
         blade(p(-.171,.006),p(.253,-.011),.019*w,h+1,gold,gold,B)
       }
     }
     fish(-2.307+skew,.197,2.877,1,5,ivory);
     fish(-1.102,-.641,1.592,1,7,aqua);
     fish(-3.126,-.721,1.222,1,6,0xe69b69);
     fish(-.69,.743,1.091,1,6,0xbacfae);
     for(let j=0;j<5;j++)fish(.502+.281*sin(phase+j),-.692+.361*j,.427,1,8,j%2?gold:aqua)
   }
   function tea(){
     const x=-2.168+skew;
     sun(2.866+skew,.599,.447,0xd29b5b);
     ridge([[-4.116,.273],[-3.752,.521],[-2.078,-.256],[-.472,.137],[.635,.681],[1.269,.327],[1.82,.742],[2.471,.208],[3.079,.448],[4.112,.127]],-1.102,2,0x78916f);
     ridge([[-4.117,-.137],[-2.92,-.45],[-.181,-.097],[.396,.047],[1.184,-.17],[1.792,.183],[2.023,.126],[3.409,.587],[4.122,.006]],-1.109,3,0x305448);
     mist(1.228,.307,.845,4,ivory);mist(2.706,-.086,.915,4,0x9ea98a);
     for(let k=0;k<3;k++){
       const u=1.223+1.14*k,v=-.917+.153*k;
       for(let j=0;j<5;j++)tri([u-.207+j*.014,v+j*.142],[u+.207-j*.014,v+j*.142],[u,v+.439+.114*j],5,0x1f4139)
     }
     arc(x,-.087,.684,.931,.178,PI-.178,.073,6,metal,B,23);
     arc(x,-.074,.63,.876,.817,2.193,.026,7,cream,O,13);
     oval(x,-.347,.822,.476,8,0xb36040,P,0,30);
     rect(x-.381,-.851,.762,.093,9,umber);
     quad([x+.579,-.302],[x+1.127,.139],[x+1.325,.133],[x+.694,-.564],9,0xb36040);
     oval(x,.058,.594,.096,9,umber);
     oval(x,.117,.5,.072,10,clay);
     oval(x,.263,.114,.094,10,metal,B);
     blade([x-.349,-.511],[x+.292,-.17],.107,10,cream,gold,B,.017);
     const cup=x+1.738;
     quad([cup-.323,-.448],[cup+.322,-.448],[cup+.232,-.836],[cup-.216,-.836],8,ivory);
     oval(cup,-.448,.328,.044,9,0xe2cd9b);
     oval(cup,-.447,.296,.031,10,0xa97831);
     path(curve([x+1.281,.119],[cup,-.002],[cup,-.447]),.021,11,gold,B);
     for(let j=0;j<5;j++)blade([-3.978,-.768+j*.284],[-3.284+.093*cos(phase+j),-.543+j*.284],.091,7,sage,leaf,P,.065)
   }
   [coffee,flower,books,market,outdoor,camera,seaTable,tea][k]();
   // Flush mosaics have an independent composition and a restrained palette.
   // Leave the grocer's light stone and several other thresholds uninterrupted.
   if(k===3||k===7&&edition%3!==0||k===2&&edition%2||k===5&&edition%3===2)return;
   ground=true;
   if(k===0){
     for(let s of [-1,1]){
       const x=.431*s,y=-.235*s,a=.46+s*.239+skew*.45;
       oval(x,y,.361,.597,2,metal,B,a,24);
       oval(x,y,.307,.546,3,0x63362d,O,a,24);
       const pts=Array.from({length:11},(_,i)=>{
         const u=.068*sin(TAU*(i/10)),v=(i/10-.5)*1.084;
         return [x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]
       });
       path(pts,.041,4,gold,B)
     }
     for(let s of [-1,1]){
       const a=s<0?.667:PI+.667;
       arc(0,0,1.189,1.086,a,a+1.194,.021,1,metal,B,15)
     }
   }else if(k===1){
     const stem=curve([-.947,-.671],[-.108,-.634],[.921,.831],12);
     path(stem,.029,3,metal,B);
     for(let j=1;j<11;j++){
       const p=stem[j],s=j%2?1:-1;
       const end=[p[0]-.306*s+.216,p[1]+.379*s+.18];
       blade(p,end,.091,2,j%2?moss:leaf,metal,B,.045*s)
     }
   }else if(k===2){
     for(let s of [-1,1]){
       const p=(u,v)=>[s*u,v+.157*sin(PI*u)-.024*u];
       for(let j of [-1,1])path(Array.from({length:12},(_,i)=>p(i/10,.489*j)),.032,2,metal,B);
       line(p(1.1,-.49),p(1.1,.49),.032,2,metal,B)
     }
     rect(-.029,-.483,.058,.966,2,metal,B);
     quad([.468,.611],[.626,.611],[.626,-.217],[.468,-.123],3,clay,O)
   }else if(k===4){
     for(let i=-1;i<=1;i++){
       const p=(x,y)=>[x*.861-.239*y+.381*i,.217*x+.79*y-.103*i];
       quad(p(-.42,-.841),p(-.137,-.715),p(.33,.894),p(.195,.261),2,i?base:clay,B);
       line(p(-.197,-.814),p(.414,.816),.024,3,metal,B)
     }
   }else if(k===5){
     for(let i=-2;i<=2;i++){
       const a=.206*i;
       path([[-1.026,a],[a-.419,a],[a+.016,a+.278],[.893,a+.278]],.019,2,i%2?base:metal,B);
       oval(.927,a+.278,.052,.052,4,i%2?metal:dark,B,0,8)
     }
   }else if(k===6){
     for(let i=-1;i<=1;i++){
       const p=(u,v)=>[u+.152*i,v+.433*i+.166*u];
       const a=-.622-.271*(i===0),c=i===0?base:sea;
       blade(p(a,.076),p(-a*.619,.04),.141,2,c,metal,B,.031);
       tri(p(-a*.478,.056),p(-a,-.131),p(-a,.223),3,c,B);
       oval(...p(a+.202,.091),.031,.031,4,metal,B,0,10)
     }
   }else{
     blade([-.61,-.56],[.773,.419],.289,2,base,metal,B,-.079);
     line([-.764,-.658],[.61,.234],.019,3,metal,B)
   }
 }
 return {trim}
})();
