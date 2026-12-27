// Tide Court · a reusable counter collection in metres. Every piece faces
// local +Z. Geometry is copied into the caller's existing material batches.
const Pantry10=(()=>{
 'use strict';
 const {plain,brushed,wool,oak,softGlass,shadedGlass}=R8;
 const {PI,cos,sin,abs,pow,sqrt,min,max}=Math,tau=2*PI;
 const porcelain=0xf3ede1,cream=0xfff2ce,custard=0xf3d38b,amber=0xc7772d,
       crust=0xad5221,dough=0xe19a43,cocoa=0x5d3120,latte=0x9b6852,
       copper=0xb78147,gold=0xe5b85e,steel=0xc0c9c7,coal=0x202934,
       foam=0xfbf8ec,berry=0xc22c39,red=0xe13a35,plum=0x73203d,blue=0x394573,
       leaf=0x46743a,herb=0x809643,mint=0xa6bb6d,ink=0x183f4c,lagoon=0x167d84,
       salt=0xf6f3e4,ice=0xb6deea,pearl=0xd5dbc9;
 const mix=(a,b,t)=>a+(b-a)*t,sg=x=>Math.sign(x)*pow(abs(x),.77);
 const kinds=['water','bread','berry','milk','coffee','meal','juice','cake','jam','tea','salt','oil','fish','loaf','bun'];
 function make(q,key){
   const which=kinds.indexOf(key);
   if(which<0)return 0;
   let seed=7621+15387*which,high=0;
   const rand=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const parts=new Map();
   function part(c,m){
      const id=c+'_'+m.id;
      if(!parts.has(id))parts.set(id,{c,m,p:[],ix:[]});
      return parts.get(id)
   }
   function vertex(g,p){
      const i=g.p.length/3;g.p.push(p[0],p[1],p[2]);high=max(high,p[1]);return i
   }
   function tri(g,a,b,c){if(a!==b&&b!==c&&a!==c)g.ix.push(a,b,c)}
   function face(a,b,c,d,col,mat=plain){
      const g=part(col,mat),u=vertex(g,a),v=vertex(g,b),w=vertex(g,c);
      tri(g,u,v,w);if(d)tri(g,u,w,vertex(g,d))
   }
   // Closed rings can start or end at a single point. Splitting by colour
   // keeps metallic seams sharp without making the rest of the bottle faceted.
   function rings(n,rows,at,col,mat=plain){
      let last,prior;
      const ring=(g,j)=>{
         const a=[],first=at(0,j);
         for(let i=0;i<n;i++){
            const p=i?at(tau*i/n,j):first;
            if(i&&abs(p[0]-first[0])+abs(p[1]-first[1])+abs(p[2]-first[2])<.000000001)a.push(a[0]);
            else a.push(vertex(g,p))
         }
         return a
      };
      for(let j=1;j<=rows;j++){
         const c=Array.isArray(col)?col[j-1]:col,g=part(c,mat);
         if(prior!==g)last=ring(g,j-1);
         const next=ring(g,j);
         for(let i=0;i<n;i++){
            const k=(i+1)%n;
            tri(g,last[i],next[i],next[k]);tri(g,last[i],next[k],last[k])
         }
         last=next;prior=g
      }
   }
   const turn=(x,y,z,profile,c,m=plain,n=24,k=1)=>rings(n,profile.length-1,(a,i)=>{
      const [r,h]=profile[i];return [x+r*cos(a),y+h,z+r*k*sin(a)]
   },c,m);
   const cylinder=(x,y,z,r,h,c,m=plain,n=20)=>turn(x,y,z,[[0,0],[r,0],[r,h],[0,h]],c,m,n);
   function oval(x,y,z,rx,ry,rz,c,n=9,rows=5,roll=0,mat=plain){
      const A=cos(roll),B=sin(roll);
      rings(n,rows,(a,i)=>{
         const t=i*PI/rows,u=rx*sin(t)*cos(a),v=-ry*cos(t);
         return [x+u*A-v*B,y+v*A+u*B,z+rz*sin(t)*sin(a)]
      },c,mat)
   }
   function box(x,y,z,w,h,d,c,m=plain,rot=0){
      q.panel(x,y+h/2,z,w,h,d,c,m,0,rot?[0,rot,0]:null);high=max(high,y+h)
   }
   function stroke(points,r,c,m=plain,n=5,steps=0){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
      const g=new T.TubeGeometry(curve,steps||max(2,points.length),r,n,false);
      for(let i=0;i<g.attributes.position.count;i++)high=max(high,g.attributes.position.getY(i));
      q.primitive(g,0,0,0,1,1,1,c,m);g.dispose()
   }
   function bead(x,y,z,r,w,c,m=brushed,n=24,stretch=1){
      rings(n,5,(a,i)=>{
         const b=i*tau/5,k=r+w*cos(b);return [x+k*cos(a),y+w*sin(b),z+k*stretch*sin(a)]
      },c,m)
   }
   function sprig(x,y,z,s,a,c=leaf,lift=.5){
      const at=(u,w,h)=>[x+s*(cos(a)*u-sin(a)*w),y+s*(h+u*lift),z+s*(sin(a)*u+cos(a)*w)];
      for(let e of [-1,1]){
         face(at(0,0,0),at(.38,.237*e,.119),at(1,0,.116),at(.443,0,.192),e<0?c:herb)
      }
   }
   function plate(r,c=porcelain,material=plain){
      turn(0,0,0,[[0,0],[r*.525,0],[r*.544,.008],[r*.786,.014],[r,.036],[r,.044],[r*.952,.048],[r*.751,.026],[0,.024]],
         [c,c,c,c,c,c,c,c],material,28);
      bead(0,.047,0,r*.969,.0026,c===porcelain?gold:cream,brushed,27)
   }
   // Radiused corners on the lacquer box, salt bowl and serving boards.
   function tray(w,d,h,r,c,m=plain){
      const profile=[[.017,0],[.004,.005],[0,h-.004],[.007,h],[.014,h-.002],[.023,.014]];
      rings(20,profile.length-1,(a,i)=>{
         const j=Math.round(a*20/tau),q=Math.floor(j/5),angle=q*PI/2+(j%5)*PI/8;
         const [b,y]=profile[i],R=r-b;
         return [(q===0||q===3?1:-1)*(w/2-r)+R*cos(angle),y,(q<2?1:-1)*(d/2-r)+R*sin(angle)]
      },c,m);
      box(0,0,0,w-.044,.014,d-.044,c,m)
   }
   function bilberry(x,y,z,r,mark=true){
      oval(x,y,z,r,r*.907,r,blue,7,4);
      if(mark){
         const at=(j,R,h)=>[x+r*R*cos(j*PI/5),y+r*h,z+r*R*sin(j*PI/5)];
         for(let j=0;j<10;j++)face(at(j,j%2?.192:.398,.877),at(j+1,j%2?.398:.192,.877),[x,y+.937*r,z],null,0x141d3e)
      }
   }
   function strawberry(x,y,z,r){
      const form=[[0,-1.05],[.451,-.82],[.822,-.294],[1,.248],[.857,.651],[.382,.857],[0,.866]];
      turn(x,y,z,form.map(([w,h])=>[w*r,h*r]),[berry,berry,0xd92334,red,red,berry],plain,11,.924);
      for(let i=0;i<10;i++){
         const j=i%3,a=PI*(.118+.764*((i*.382)%1)),v=[-.511,-.047,.407][j];
         const w=[.669,.911,.955][j];
         oval(x+w*r*cos(a),y+r*v,z+r*w*.934*sin(a),r*.044,r*.076,r*.049,0xffd999,4,2,a-.86)
      }
      for(let k=0;k<5;k++)sprig(x,y+.824*r,z,.924*r,k*tau/5+.31,0x406330,-.224)
   }
   function emblem(x,y,z,s,tone){
      oval(x-s*.217,y,z,s*.266,s*.351,.003,tone,9,4,-.257);
      oval(x+s*.277,y-.041*s,z,s*.239,s*.276,.003,blue,9,4,.177);
      face([x,y+.213*s,z],[x-.126*s,y+.528*s,z],[x+.31*s,y+.711*s,z],[x+.223*s,y+.43*s,z],leaf)
   }
   function crystal(x,y,z,r,c){
      const phase=rand(0,tau);
      const rows=[[0,-.49],[.81,-.217],[1,.318],[.627,.684],[0,.821]];
      rings(5,4,(a,i)=>{
         const [w,h]=rows[i],v=a+phase;
         return [x+r*(w*cos(v)+h*.144),y+r*(h+.153*w*cos(a)),z+r*w*.824*sin(v)]
      },c)
   }
   function citrus(x,y,z,r){
      const p=(a,R,v=0)=>[x+r*R*cos(a),y+r*R*sin(a),z+v];
      for(let i=0;i<20;i++){
         let a=i*PI/10,b=(i+1)*PI/10;
         face(p(a,1,-.012),p(b,1,-.012),p(b,1),p(a,1),0xeeb845);
         face(p(a,1),p(b,1),p(b,.814),p(a,.814),cream);
         face(p(a,.814),p(b,.814),p(0,0),null,i%2?0xf7bb52:0xffcd61)
      }
      for(let i=0;i<8;i++){
         const a=tau*i/8;face(p(a-.025,.836,.001),p(a+.025,.836,.001),p(a,.044,.001),null,cream)
      }
   }


   if(key==='water'){
      turn(0,0,0,[[0,0],[.061,0],[.072,.009],[.073,.031],[.071,.088],[.071,.252],[.074,.277],
         [.071,.296],[.057,.317],[.035,.331],[.031,.344],[.031,.372],[0,.372]],0x9dcdd9,softGlass,28);
      turn(0,.011,0,[[0,0],[.062,0],[.068,.021],[.066,.258],[.066,.274],[.064,.281],[0,.281]],
          [0x86c7d3,0x65bdca,0x74c4d4,0x93cfdb,0xbae1e4,0x68afbe],plain,26);
      for(let h of [.028,.045,.067,.263,.278])bead(0,h,0,.072,.0023,0xcce8ed,softGlass,24);
      cylinder(0,.103,0,.0732,.121,porcelain);
      cylinder(0,.105,0,.074,.009,lagoon);
      cylinder(0,.211,0,.0738,.006,0xa5c5c0);
      for(let i=0;i<2;i++){
         let p=(t,h)=>[.0747*sin(t),h,.0747*cos(t)];
         const a=i?.154:-.271,k=i?.192:.178;
         for(let j=-4;j<4;j++){
            let L=j*.142,R=L+.142;
            face(p(a+L,.126),p(a+L,k-abs(L)*.086),p(a+R,k-abs(R)*.086),p(a+R,.126),i?ink:lagoon)
         }
      }
      turn(0,.289,0,[[.064,0],[.051,.021],[.032,.036],[.028,.041],[.028,.064]],
        [0xb2dbe0,0xa4d8df,0xe1f2ed,0x8fbfc7],plain,22);
      cylinder(0,.341,0,.035,.009,foam);cylinder(0,.353,0,.036,.031,lagoon,plain,27);
      for(let i=0;i<24;i++){
         let a=tau*i/24;box(.036*sin(a),.357,.036*cos(a),.002,.023,.003,0x298f94,plain,a)
      }
      bead(0,.376,0,.035,.0027,0xa7d3d1,plain)
   }
   if(key==='milk'){
      turn(0,0,0,[[0,0],[.069,0],[.083,.012],[.084,.041],[.083,.236],[.079,.262],
         [.059,.284],[.051,.296],[.051,.328],[0,.328]],0xf5f1dc,plain,30);
      bead(0,.017,0,.082,.0031,0xc5ded6,softGlass);
      bead(0,.307,0,.052,.005,0xd3e5d9,shadedGlass);
      turn(0,.316,0,[[.05,0],[.057,.002],[.058,.014],[.05,.019],[0,.019]],0x35719d,brushed,28);
      for(let i=0;i<27;i++){
         const a=i*tau/27;box(.0583*cos(a),.319,.0583*sin(a),.002,.011,.003,0x6a96ae,plain,PI/2-a)
      }
      cylinder(0,.074,0,.084,.119,0x5c88a9,plain,26);
      for(let y of [.073,.192])bead(0,y,0,.084,.0022,0xd2e8e0,plain);
      oval(0,.134,.0846,.032,.039,.0021,0xf9f5dd,14,6);
      turn(0,.131,.087,[[0,-.013],[.011,-.007],[.01,.001],[0,.024]],0x367993,plain,12)
   }
   if(key==='coffee'){
      plate(.209);
      turn(0,.024,0,[[0,0],[.059,0],[.065,.006],[.065,.016],[.074,.031],[.088,.041],
        [.104,.091],[.112,.142],[.11,.149],[.104,.149],[.101,.138],[.096,.105],[0,.101]],
        [ink,lagoon,lagoon,ink,0x175962,0x246872,lagoon,gold,cream,porcelain,porcelain,cream],plain,32);
      stroke([[.1,.157,0],[.162,.151,.001],[.178,.119,.001],[.158,.081,0],[.091,.074,0]],
        .0124,0x1b5b63,plain,9,16);
      turn(0,.156,0,[[.101,0],[.1,.004],[.097,.006],[.093,.006],[.09,.005],[0,.005]],
         [0x3f2113,0x865133,amber,0x8d4924,0x3d2013],plain,28);
      for(let i=0;i<15;i++){
         let a=rand(.22,2.99),d=rand(.082,.095),r=rand(.0009,.0031);
         oval(d*cos(a),.1613,d*sin(a),r,.001,r,0xd79848,5,2)
      }
      oval(-.125,.038,-.065,.024,.006,.037,steel,10,4,0,brushed);
      stroke([[-.125,.039,-.039],[-.137,.043,.036],[-.158,.057,.13]],.0062,steel,brushed,7,8);
      for(let i=0;i<3;i++){
         const x=.045+.025*i,z=.144-.015*i;
         oval(x,.041,z,.014,.01,.021,cocoa,8,4);
         stroke([[x,.045,z-.017],[x-.003,.051,z],[x,.045,z+.017]],.0016,0x351c12,plain,3,4)
      }
   }
   if(key==='juice'){
      turn(0,0,0,[[0,0],[.069,0],[.078,.014],[.079,.036],[.096,.318],[.092,.322],
         [.088,.318],[.075,.03],[0,.029]],0xb8d8d1,softGlass,28);
      turn(0,.022,0,[[0,0],[.072,0],[.074,.054],[.076,.095],[.081,.178],[.086,.246],[.086,.259],[0,.259]],
         [plum,plum,berry,0xd74a55,0xf17975,0xffb398,0xf88973],plain,24);
      bead(0,.319,0,.093,.0022,0xe5f5eb,softGlass);
      for(let i=0;i<6;i++){
         let a=i*tau/6;
         crystal(.046*cos(a),.291,.047*sin(a),rand(.025,.035),i%2?0xd8ebea:0xf9dbd0)
      }
      for(let j=0;j<21;j++){
         let a=rand(.064,3.091),y=rand(.067,.259),k=.072+.054*y,r=rand(.0012,.0033);
         oval(k*cos(a),y,k*sin(a),r,r,r,0xffd9c8,4,2)
      }
      stroke([[-.018,.215,-.011],[.017,.327,-.038],[.04,.419,-.043],[.107,.45,-.047]],.007,cream,plain,8,14);
      strawberry(-.069,.331,.027,.042);
      bilberry(.015,.316,.05,.021);
      sprig(-.039,.319,-.003,.112,-2.424,0x447738,.63);sprig(-.041,.308,.012,.094,-1.571,leaf,.812)
   }
   if(key==='jam'){
      turn(0,0,0,[[0,0],[.089,0],[.104,.016],[.105,.037],[.104,.168],[.091,.193],[.091,.214],[0,.214]],0xc6ede7,softGlass,30);
      turn(0,.011,0,[[0,0],[.096,0],[.1,.016],[.098,.156],[.086,.183],[0,.183]],
         [plum,0x581e30,0x92243d,0xae3143,plum],plain,28);
      cylinder(0,.046,0,.1054,.098,0xf1debe,plain,29);
      emblem(0,.093,.1063,.061,berry);
      for(let y of [.052,.137])bead(0,y,0,.1057,.0018,copper,brushed);
      const hat=[[.125,.157],[.117,.174],[.095,.19],[.097,.2],[.094,.215],[.089,.227],[.001,.23]];
      rings(54,6,(a,j)=>{
        const [w,h]=hat[j],c=cos(13*a+.34*sin(4*a)),r=w+c*(j<2?.009:.0025);
        return [r*cos(a),h+(j===0?.012*c+.008*sin(4*a):.0),r*sin(a)]
      },0xdfb997,wool);
      for(let y of [.187,.193])bead(0,y,0,.101,.0035,cocoa,plain);
      for(let e of [-1,1]){
         stroke([[0,.188,.105],[e*.027,.209,.112],[e*.043,.196,.111],[e*.026,.188,.114],[0,.188,.105]],.0029,cocoa,plain,4,11);
         stroke([[0,.19,.105],[e*.006,.177,.132],[e*.017,.14,.135]],.0033,cocoa,plain,4,6)
      }
   }
   if(key==='berry'){
      tray(.395,.289,.077,.046,lagoon);
      for(let s of [-1,1]){
        for(let j=-4;j<=4;j++)box(j*.037,.024,s*.145,.022,.041,.002,ink);
        box(0,.061,s*.144,.316,.012,.009,0xa5ccad)
      }
      for(let j=0;j<6;j++){
        const x=(j%3-1)*.109,y=.089+.009*(j%2),z=j<3?-.059:.053;
        strawberry(x,y,z,.063)
      }
      for(let [x,z] of [[-.146,-.012],[.143,-.013],[.036,-.013],[-.042,-.011],[.064,.075],[-.058,.088],[.114,.107],[-.141,.084]]){
        bilberry(x,.128+rand(-.017,.008),z,rand(.019,.03))
      }
      for(let s of [-1,1])sprig(s*.084,.128,-.047,.101,s===1?-.407:3.535,leaf,.437)
   }
   if(key==='oil'){
      tray(.461,.281,.032,.047,0xa9704c,oak);
      const x=-.076;
      turn(x,.014,0,[[0,0],[.078,0],[.091,.013],[.089,.206],[.083,.233],[.064,.254],[.037,.263],[.031,.284],
        [.031,.336],[0,.337]],0xd2dbb9,softGlass,27);
      turn(x,.03,0,[[0,0],[.081,0],[.083,.168],[.077,.2],[0,.2]],[0x976529,0xdba942,0xeac661,0xf3d179],plain,26);
      turn(x,.224,0,[[.077,0],[.069,.016],[.056,.024],[.028,.036],[.025,.046],[.025,.106]],
        [0xe1b14b,0xc59233,0xdcb35a,0xb8b58e,0xe4db9e],plain,22);
      bead(x,.303,0,.031,.0028,0xc9b175,brushed,20);
      cylinder(x,.324,0,.037,.048,copper,brushed,22);cylinder(x,.329,0,.038,.036,0xbb8350,oak,22);
      cylinder(x,.089,0,.092,.102,0x345d4a,plain,26);
      for(let y of [.087,.192])bead(x,y,0,.092,.0023,gold,brushed);
      oval(x,.126,.093,.021,.02,.0028,cream,10,4);
      for(let i=0;i<5;i++){
         const u=(i-2)*.018;face([x,.145,.095],[x+u*.46,.158,.094],[x+u,.167-.005*abs(i-2),.091],[x+u*.37,.151,.095],mint)
      }
      turn(.124,.014,.013,[[0,0],[.038,.007],[.067,.027],[.085,.054],[.091,.096],[.085,.104],[.071,.104],[.064,.067],[.039,.04],[0,.028]],
         [cocoa,0x724526,latte,cocoa,cocoa,foam,cream,cream,porcelain],plain,19);
      sprig(.107,.055,-.016,.148,-.654,leaf,.195)
   }


   if(key==='bread'){
      tray(.496,.328,.027,.052,0xb28354,oak);
      const P=(t,a,k)=>{
         const r=pow(max(0,sin(PI*t)),.296),p=2.87*tau*t+k;
         return [(t-.5)*.443,.097+r*(.018*cos(p)+.067*cos(a)),r*(.053*sin(p)+.065*sin(a))]
      };
      for(const k of [0,PI]){
         rings(14,31,(a,j)=>P(j/31,a,k),Array.from({length:31},(_,j)=>
            j===0||j===30?amber:cos((j+.5)*2.87*tau/31+k)>.38?0xd68c35:0xbf6727),plain);
         for(let j=0;j<45;j++){
            const t=rand(.07,.94),a=rand(-.827,.738);
            const [x,y,z]=P(t,a,k);if(cos(t*2.87*tau+k)<-.37)continue;
            const r=rand(.0036,.0073);
            face([x-r,y+.001,z],[x+r*.379,y+.004,z-r*.487],
               [x+1.377*r,y+.003,z+r*.381],[x,y+.001,z+r*.616],j%3?cream:custard)
         }
      }
   }
   if(key==='loaf'){
      tray(.585,.216,.024,.045,0xb27a42,oak);
      // An elongated split crust with overlapping, offset cuts. Each lip
      // follows the same ellipsoidal section as the surface beneath.
      const R=t=>pow(max(.0,sin(PI*t)),.343)*(.984+.032*sin(21*t));
      const loaf=(t,a,h=0)=>{
         const r=R(t);
         return [.544*(t-.5),.081+.068*r*cos(a)+h,.071*r*sin(a)+.009*sin(6.3*t)]
      };
      rings(17,33,(a,i)=>loaf(i/33,a),Array.from({length:33},(_,j)=>j<2||j>30?crust:(j%3===1?0xcf782c:0xd98a36)),plain);
      for(let j=0;j<5;j++){
         const mark=(f,side,h)=>{
            const t=.062+.169*j+.174*f;
            const a=1.297*f-.664+side*.264*sin(PI*f);
            return loaf(t,a,h)
         };
         for(let k=0;k<10;k++){
            const a=k*.1,b=(k+1)*.1;
            face(mark(a,-1,.001),mark(a,0,.013),mark(b,0,.013),mark(b,-1,.001),0xe8ab58);
            face(mark(a,0,.013),mark(a,1,.003),mark(b,1,.003),mark(b,0,.013),custard)
         }
         stroke(Array.from({length:9},(_,i)=>mark(i/8,-.92,.004)),.0018,crust,plain,4,8)
      }
      for(let j=0;j<67;j++){
         const t=rand(.083,.919),a=rand(-1.17,1.21);
         const [x,y,z]=loaf(t,a,.001);let r=rand(.001,.0037);
         face([x-r,y,z],[x+.6*r,y+.001,z-r],[x+r,y,z+r],null,0xf9d79f)
      }
   }
   if(key==='bun'){
      plate(.196);
      turn(0,.024,0,[[0,0],[.118,0],[.144,.016],[.151,.072],[.146,.106],[.127,.117],[0,.12]],
         [crust,amber,dough,amber,0xe79848,dough],plain,27);
      const spiral=(t,rise=0,delta=0)=>{
         const a=tau*3.016*t,r=.009+t*.121+delta;
         return [r*cos(a),.15+.013*(1-t)+.002*sin(8*a)+rise,r*sin(a)]
      };
      for(let [d,h,c,r,n]of [[.0,.0,plum,.012,6],[.016,.005,custard,.0136,7],[-.002,.01,blue,.0037,4]]){
         stroke(Array.from({length:51},(_,i)=>spiral(i/50,h,d)),r,c,plain,n,53)
      }
      for(let k=0;k<3;k++){
        const z=-.052+.052*k;
        stroke(Array.from({length:13},(_,i)=>{
           const x=(i-6)*.023;return [x,.18-.037*(x/.14)**4+.005*sin(i*2),z+.013*sin(i*.67)]
        }),.0042,cream,plain,5,17)
      }
      bilberry(.032,.189,.023,.029);bilberry(-.014,.191,-.006,.033);
      bilberry(-.048,.18,.033,.022);sprig(0,.188,.011,.084,-.713,leaf,.276)
   }
   if(key==='cake'){
      plate(.238);
      const layers=[[.024,.019,0xe8b372],[.043,.039,0xedc184],[.082,.021,foam],[.103,.012,berry],
         [.115,.032,0xe6af61],[.147,.022,cream],[.169,.013,plum],[.182,.033,custard],[.215,.025,porcelain]];
      for(let [y,h,c]of layers)cylinder(0,y,0,c===foam||c===cream?.164:.162,h,c,plain,26);
      turn(0,.231,0,[[.163,0],[.169,.008],[.163,.016],[.15,.021],[0,.021]],foam,plain,28);
      for(let i=0;i<10;i++){
        const a=i*tau/10,x=.132*sin(a),z=.132*cos(a);
        rings(10,4,(t,j)=>{
           const r=[.022,.035,.023,.012,0][j]*(1+.197*cos(5*t));
           return [x+r*cos(t+.317*j)+.008*(j/4)**2,.246+.013*j,z+r*sin(t+.317*j)]
        },i%2?0xfbe9d0:foam)
      }
      strawberry(-.046,.303,.032,.054);strawberry(.049,.301,-.039,.049);
      for(let a of [0,1.138,2.963,4.313])bilberry(.076*cos(a),.272,.08*sin(a),.027);
      sprig(.022,.307,-.02,.093,-1.468,leaf,.53);sprig(.027,.305,-.018,.081,.025,leaf,.48)
   }
   if(key==='tea'){
      tray(.481,.298,.034,.051,0xb08456,oak);
      const x=-.078,z=-.02;
      turn(x,.014,z,[[0,0],[.088,0],[.104,.008],[.106,.031],[.106,.249],[.102,.273],[0,.273]],
        [ink,copper,ink,0x20564e,ink,0x1c564d],plain,28);
      cylinder(x,.266,z,.109,.043,0x264c42,brushed,28);
      for(let y of [.039,.265,.309])bead(x,y,z,.106,.0031,gold,brushed);
      cylinder(x,.31,z,.082,.003,0xcc9d5d,brushed);
      cylinder(x,.313,z,.079,.004,0x345b4b);
      for(let j=0;j<7;j++){
         const a=j*tau/7,x0=x+.037*sin(a),y=.156+.037*cos(a);
         oval(x0,y,.085-.006*sin(a)**2,.014,.034,.004,0xf0d7a5,7,4,-a)
      }
      oval(x,.156,.088,.016,.016,.005,amber);
      stroke([[x,.118,.087],[x-.011,.09,.086],[x+.017,.058,.085]],.0024,gold,brushed,4,7);
      turn(.121,.014,.032,[[0,0],[.047,0],[.051,.013],[.069,.032],[.078,.096],[.071,.1],[.068,.088],[.059,.052],[0,.037]],
         [0x387e76,0xd8c491,porcelain,0xebe2cc,gold,cream,cream,cream],plain,20);
      cylinder(.121,.083,.032,.068,.014,0xaf671d);
      for(let j=0;j<5;j++)sprig(.124,.098,.032,.035,1.27*j,j%2?0xd39037:leaf,.007);
      for(let j=0;j<12;j++){
         const a=j*2.41;
         sprig(.134+.037*cos(a),.019,-.087+.014*sin(a),.047,j*1.613,j%3?0xad7945:0x6c8143,.187)
      }
   }
   if(key==='salt'){
      tray(.423,.263,.033,.049,0xaf8154,oak);
      turn(-.064,.014,0,[[0,0],[.07,0],[.115,.044],[.132,.117],[.125,.142],[.112,.143],[.111,.115],[0,.086]],
       [0x385d60,0x41858a,0x48767e,0x2e575e,cream,porcelain,porcelain],plain,22,.912);
      bead(-.064,.146,0,.124,.0027,copper,brushed,24,.912);
      oval(-.064,.137,0,.11,.052,.095,salt,11,5);
      for(let j=0;j<48;j++){
         const a=j*2.399,d=.095*sqrt((j+.321)/48);
         const r=rand(.009,.021);
         crystal(-.064+d*cos(a),.138+.05*sqrt(1-(d/.112)**2),d*.858*sin(a),r,
           [0xfaf3e7,0xd1e5e8,0xffe4cb,0xf4eee6][j%4])
      }
      oval(.113,.03,.022,.041,.012,.061,0xd1a679,11,4,0,oak);
      stroke([[.116,.034,-.01],[.131,.043,-.063],[.15,.049,-.107]],.012,0xad7949,oak,7,8);
      for(let j=0;j<8;j++)crystal(.112+.017*cos(j*2.4),.046,.028+.031*sin(j*2.4),.012,porcelain)
   }


   if(key==='fish'){
      tray(.557,.331,.053,.053,0x467179);
      for(let j=0;j<38;j++){
         const a=tau*j/38;
         crystal(.207*cos(a)+rand(-.013,.013),.043,.106*sin(a)+rand(-.013,.013),rand(.018,.035),
           [ice,0xa3c7d9,0xe0efef,0x9dbfc9][j%4])
      }
      // From the tail peduncle to the upper jaw. The near flank is pale,
      // with a darker dorsal region and a silver lateral line.
      const sections=[[-.154,.017,.021],[-.115,.029,.043],[-.073,.046,.067],[-.021,.055,.08],
         [.061,.057,.082],[.121,.051,.076],[.166,.042,.059],[.203,.029,.038],[.227,.01,.017],[.231,0,0]];
      const fish=(j,a,s=1)=>{
         const [x,h,d]=sections[j];
         return [x,.098+h*cos(a)*s,.019+d*sin(a)*s]
      };
      for(let k=0;k<16;k++)for(let j=1;j<sections.length;j++){
         const a=k*PI/8,b=a+PI/8;
         const c=[0xa0b7b4,0xbac9bf,0xc4d4cd,0xdbded1,0xc8d4c8,0x9eadab,0x9aaaa8,0x698795,
           0x466779,0x24455b,0x1e4758,0x213d51,0x345565,0x41647b,0x54879b,0x81a2a7][k];
         face(fish(j-1,a),fish(j-1,b),fish(j,b),fish(j,a),c,plain)
      }
      for(let e of [-1,1]){
         face([-.128,.092,.017],[-.246,.105,.018+e*.092],[-.224,.11,.02+e*.028],[-.213,.103,.017],0x466776);
         for(let j=1;j<6;j++){
            const u=j*.016*e;
            face([-.15,.11,.016],[-.213-abs(u)*.37,.112,.017+u],[-.219-abs(u)*.37,.112,.017+u],null,0x7b9b9a)
         }
      }
      face(fish(1,-.98),[-.077,.126,-.111],[.017,.118,-.09],fish(4,-1.149),0x3c6170);
      face([.109,.147,.046],[.069,.166,.08],[.012,.149,.057],[.082,.16,.032],0x619499);
      stroke([[.143,.107,.087],[.111,.143,.067],[.106,.156,.019],[.123,.144,-.021]],.0038,0x35545e,plain,5,10);
      oval(.168,.14,.029,.018,.008,.018,0xddd395,10,4);
      oval(.168,.146,.029,.011,.006,.011,coal,8,4);
      oval(.172,.151,.032,.004,.002,.004,foam,5,3);
      for(let j=1;j<=4;j++)for(let i=0;i<6;i++){
         const t=.026+i*.157,p=fish(j,t,1.022);
         oval(...p,.003,.002,.003,0xa6c8ca,4,2)
      }
      for(let j=0;j<5;j++)sprig(.109,.063,-.082,.104,3.151+.2*j,leaf,.363);
      citrus(.121,.112,-.074,.063)
   }
   if(key==='meal'){
      tray(.503,.346,.083,.045,0x362728);
      box(-.011,.014,0,.013,.067,.317,0x9e5436);
      box(.113,.014,-.025,.23,.067,.011,0x9e5436);
      // Rice with black sesame, glazed salmon, rolled egg and greens.
      for(let i=0;i<4;i++)for(let j=0;j<6;j++){
         const x=-.201+i*.05,z=-.118+j*.048;
         oval(x,.063,z,.032,.054,.036,j%2?cream:porcelain,7,4);
         for(let k=0;k<3;k++)oval(x+rand(-.019,.019),.115,z+rand(-.016,.016),.008,.003,.004,
            rand()<.29?coal:0xfff5dd,5,2,rand(-.17,.17))
      }
      oval(-.123,.128,-.004,.036,.026,.036,berry,9,5);
      const salmon=(a,t,y=0)=>{
         const z=(a-.5)*.149,x=.115+(t-.5)*.195+.022*z;
         return [x,.091+y+.016*sin(t*PI)+.009*sin(PI*a),.07+z*.808]
      };
      for(let i=0;i<13;i++){
         const a=i/13,b=(i+1)/13;
         face(salmon(0,a),salmon(1,a),salmon(1,b),salmon(0,b),i%4?0xe38b59:0xc66e38);
         face(salmon(1,a,-.045),salmon(1,a),salmon(1,b),salmon(1,b,-.045),0xa45231)
      }
      for(let i=0;i<5;i++){
         let t=.044+i*.184;
         stroke([salmon(.04,t,.005),salmon(.434,t+.11,.011),salmon(.96,t,.003)],.003,0xffce95,plain,4,6)
      }
      for(let j=0;j<3;j++){
        box(.056+.036*j,.047,-.094,.033,.065,.077,custard);
        box(.056+.036*j,.11,-.106,.033,.004,.027,0xd59339)
      }
      for(let i=0;i<6;i++)sprig(.169,.056,-.084,.072,i*1.13,leaf,.521);
      oval(.189,.097,-.078,.032,.031,.032,red,9,5);
      for(let j=0;j<2;j++)stroke([[-.221,.089,.146+j*.011],[-.004,.106,.146+j*.011],[.224,.089,.146+j*.011]],.0048,0xc59b71,oak,6,9)
   }
   for(const {p,ix,c,m}of parts.values()){
      if(!ix.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setIndex(ix);g.computeVertexNormals();
      q.primitive(g,0,0,0,1,1,1,c,m);g.dispose()
   }
   return Math.fround(high)
 }
 return {make}
})();
