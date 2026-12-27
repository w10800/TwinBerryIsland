// Countertop objects. The origin is the contact plane; +Z is the customer.
// Cache one indexed mesh per pigment and finish, then append to the caller's
// existing R8 batch without ending it or creating any permanent scene nodes.
const Goods10=(()=>{
 'use strict';
 const {plain,brushed,wool,oak,softGlass,shadedGlass,luminous}=R8;
 const {PI,cos,sin,sqrt,abs,min,max}=Math,tau=2*PI,signs=[-1,1];
 const milk=0xf9efdb,shell=0xe7dabe,linen=0xe5d1ac,gold=0xb48b4d,amber=0xedb858,
   ash=0x9cafae,silver=0xc6d0d0,white=0xf7f7ec,ink=0x172638,rubber=0x26323b,
   sea=0x2c697c,aqua=0x5fbdb9,fern=0x598558,leaf=0x93af60,pine=0x23574d,
   rose=0xc96865,peach=0xeea18b,clay=0xb4563f,wood=0xb68758,walnut=0x74503c;
 const cache=new Map(),draw=Object.create(null);
 function tools(){
    const parts=new Map();
    let bottom=Infinity;
    function batch(c,m){
       let bucket=parts.get(m);
       if(!bucket)parts.set(m,bucket=new Map());
       if(!bucket.has(c))bucket.set(c,{c,m,xyz:[],faces:[]});
       return bucket.get(c)
    }
    function vertex(b,p){
       const i=b.xyz.length/3;
       b.xyz.push(p[0],p[1],p[2]);bottom=min(bottom,p[1]);return i
    }
    function face(p,q,r,s,c,m=plain){
       const b=batch(c,m),k=vertex(b,p);
       vertex(b,q);vertex(b,r);b.faces.push(k,k+1,k+2);
       if(s){vertex(b,s);b.faces.push(k,k+2,k+3)}
    }
    // A profile may wrap around either axis; no duplicated seams are needed.
    function grid(n,h,fn,c,m=plain,round=true,loop=false){
       const b=batch(c,m),w=round?n:n+1,k=b.xyz.length/3;
       for(let y=0;y<h+(loop?0:1);y++)for(let x=0;x<w;x++)vertex(b,fn(x,y));
       for(let y=0;y<h;y++)for(let x=0;x<n;x++){
          const u=(x+1)%w,v=loop?(y+1)%h:y+1;
          const a=k+y*w+x,d=k+y*w+u,e=k+v*w+x,f=k+v*w+u;
          b.faces.push(a,e,d,d,e,f)
       }
    }
    function local(x,y,z,rx=0,ry=0,rz=0){
       const a=cos(rx),b=sin(rx),u=cos(ry),v=sin(ry),h=cos(rz),k=sin(rz);
       return (i,j,d)=>{
          const p=i*h-j*k,q=i*k+j*h,r=q*a-d*b,s=q*b+d*a;
          return [x+u*p+v*s,y+r,z-v*p+u*s]
       }
    }
    function shellBox(x,y,z,w,h,d,r,c,m=plain,rot=null,steps=3){
       const p=rot?local(x,y,z,...rot):local(x,y,z);
       const u=w/2,v=h/2,k=d/2;r=min(r,u*.998,v*.995,k*.997);
       if(r<.00016){
          for(const a of signs){
             face(p(a*u,-v,-k),p(a*u,v,-k),p(a*u,v,k),p(a*u,-v,k),c,m);
             face(p(-u,a*v,-k),p(u,a*v,-k),p(u,a*v,k),p(-u,a*v,k),c,m);
             face(p(-u,-v,a*k),p(u,-v,a*k),p(u,v,a*k),p(-u,v,a*k),c,m)
          }
          return
       }
       const corner=(i,t)=>{
          const j=Math.floor(i/(steps+1)),a=(j+(i%(steps+1))/steps)*PI/2;
          const x=(j===0||j===3?1:-1)*(u-r),z=(j<2?1:-1)*(k-r);
          return [x+r*t*cos(a),z+r*t*sin(a)]
       };
       const n=(steps+1)*4;
       const outline=[[-v,.13],[-v+.24*r,.712],[-v+r,1],[v-r,1],[v-.24*r,.712],[v,.13]];
       grid(n,5,(i,j)=>{const [t,q]=outline[j],[a,b]=corner(i,q);return p(a,t,b)},c,m);
       for(let s of signs){
          const b=batch(c,m),centre=vertex(b,p(0,s*v,0));
          for(let j=0;j<n;j++){
             const [a,d]=corner(j,.13);vertex(b,p(a,s*v,d))
          }
          for(let j=0;j<n;j++)b.faces.push(centre,centre+j+1,centre+(j+1)%n+1)
       }
    }
    const bar=(x,y,z,w,h,d,c,m,rot)=>shellBox(x,y,z,w,h,d,0,c,m,rot);
    function turn(profile,c,m=plain,n=16,p=local(0,0,0)){
       grid(n,profile.length-1,(i,j)=>{
          const a=i*tau/n,[r,h,d=r]=profile[j];
          return p(r*cos(a),h,d*sin(a))
       },c,m)
    }
    function disc(x,y,z,r,h,c,m=plain,n=12,ax='y'){
       turn([[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],c,m,n,local(x,y,z,ax==='z'?PI/2:0,0,ax==='x'?PI/2:0))
    }
    function oval(x,y,z,w,h,d,c,m=plain,n=10,l=6,rot=null){
       const p=local(x,y,z,...(rot||[]));
       grid(n,l,(i,j)=>{
          const a=i*tau/n,b=(j/l-.5)*PI;
          return p(w*cos(a)*cos(b),h*sin(b),d*sin(a)*cos(b))
       },c,m)
    }
    // Minimal parallel-transport frame along the wire. Rings, chain and
    // tubing keep a round silhouette at the same scale as the fixture.
    function tube(points,r,c,m=plain,closed=false,n=5){
       const total=points.length,curve=points.map(p=>new T.Vector3(...p));
       const axes=[],s=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
       for(let j=0;j<total;j++){
          const a=curve[j?j-1:closed?total-1:0],b=curve[j===total-1?closed?0:j:j+1];
          s.subVectors(b,a).normalize();
          if(!j)u.set(0,abs(s.y)>.93?0:1,abs(s.y)>.93?1:0);
          v.crossVectors(s,u).normalize();u.crossVectors(v,s).normalize();
          axes.push([u.clone(),v.clone()])
       }
       grid(n,total-(closed?0:1),(i,j)=>{
         const a=tau*i/n,[u,v]=axes[j];
         return curve[j].clone().addScaledVector(u,r*cos(a)).addScaledVector(v,-r*sin(a)).toArray()
       },c,m,true,closed)
    }
    const loop=(x,y,z,r,t,c,m=brushed,n=18,ax='z')=>{
       const p=local(x,y,z,ax==='y'?PI/2:0,ax==='x'?PI/2:0);
       tube(Array.from({length:n},(_,j)=>p(r*cos(tau*j/n),r*sin(tau*j/n),0)),t,c,m,true,5)
    };
    function endOfPattern(){
       const result={parts:[],height:0};
       for(let colors of parts.values())for(let b of colors.values()){
          const g=new T.BufferGeometry(),p=new Float32Array(b.xyz.length);
          for(let i=0;i<p.length;i++){
             p[i]=b.xyz[i]-(i%3===1?bottom:0);
             if(i%3===1)result.height=max(result.height,p[i])
          }
          g.setAttribute('position',new T.BufferAttribute(p,3));
          g.setIndex(b.faces);g.computeVertexNormals();
          result.parts.push({g,m:b.m,c:b.c})
       }
       return result
    }
    return {face,grid,local,shellBox,bar,turn,disc,oval,tube,loop,endOfPattern}
 }

 draw.kit=({shellBox:B,bar,loop,tube,disc})=>{
    B(0,.174,-.026,.484,.328,.181,.048,pine,wool);
    B(0,.141,.076,.447,.225,.093,.037,sea,wool);
    const grip=[[-.115,.303,-.024],[-.109,.374,-.024],[-.081,.398,-.024],[.081,.398,-.024],[.109,.374,-.024],[.115,.303,-.024]];
    tube(grip,.016,ink,wool,false,6);
    for(let s of signs){
       bar(.147*s,.157,.123,.044,.222,.011,linen,wool);
       B(.147*s,.204,.139,.062,.057,.019,.008,rubber,brushed,null,1);
       bar(.147*s,.207,.151,.038,.014,.009,silver,brushed);
       bar(.151*s,.29,.062,.054,.079,.013,leaf,wool)
    }
    tube([[-.233,.275,.047],[-.211,.311,.066],[-.173,.318,.069],[.182,.318,.069],[.217,.306,.064],[.236,.271,.044]],.0057,amber,brushed);
    for(let j=-9;j<=9;j++)bar(j*.018,.319,.074,.01,.006,.008,linen);
    loop(-.203,.266,.083,.016,.004,silver,brushed,10);
    bar(-.204,.236,.084,.009,.041,.009,amber);
    disc(0,.154,.127,.079,.013,linen,wool,22,'z');
    bar(0,.154,.139,.095,.031,.009,pine,wool);
    bar(0,.154,.14,.031,.095,.009,pine,wool);
    for(let i=-3;i<=3;i++)bar(.021*i,.058,.126,.011,.003,.004,milk)
 };
 // Short swept shoulder, rangefinder, strap lugs and a four-stage barrel.
 draw.lens=({shellBox:B,bar,face,turn,disc,local,tube,loop})=>{
    B(0,.166,-.115,.503,.302,.177,.03,ink,wool);
    B(0,.266,-.114,.509,.084,.189,.017,silver,brushed,null,2);
    B(-.201,.148,-.028,.119,.281,.183,.05,rubber,wool);
    B(.029,.337,-.121,.181,.092,.172,.023,rubber,brushed,null,2);
    B(.033,.367,-.12,.158,.083,.156,.022,ink,plain,null,2);
    bar(.036,.351,-.033,.116,.06,.016,sea,shadedGlass);
    bar(.032,.409,-.122,.093,.008,.096,ash,brushed);
    bar(.162,.269,-.013,.086,.037,.014,milk,luminous);
    for(let i=0;i<5;i++)bar(.034*i-.063,.217,-.018,.022,.022,.004,rubber,plain);
    for(let i=0;i<9;i++)bar(-.201,.081+i*.014,.062,.072,.004,.004,0x495158,wool);
    for(let s of signs){
       disc(.179*s,.321,-.119,.049,.038,ink,brushed,14);
       disc(.179*s,.345,-.119,.038,.014,s<0?rose:ash,brushed,14);
       loop(s*.258,.258,-.112,.021,.0057,silver,brushed,10,'x');
       bar(.207*s,.019,-.112,.06,.034,.109,ink,plain)
    }
    const x=.033,y=.159,front=local(x,y,0,PI/2);
    turn([[.139,-.029],[.142,.021],[.14,.044],[.126,.048],[.129,.102],[.119,.111],
          [.12,.201],[.136,.212],[.137,.243],[.126,.251],[.107,.25],[.102,.202],[0,.202]],0x273038,brushed,26,front);
    for(const [r,z,d,c] of [[.143,.021,.014,clay],[.139,.062,.038,ink],[.136,.113,.033,rubber],
       [.121,.153,.01,silver],[.124,.181,.026,ink],[.138,.222,.008,gold]]){
       turn([[r-.016,z-d*.5],[r,z-d*.449],[r,z+d*.449],[r-.016,z+d*.5]],c,brushed,23,front)
    }
    for(let j=0;j<31;j++){
       const a=tau*j/31;
       bar(x+.139*cos(a),y+.139*sin(a),.062,.004,.004,.026,0x47535a,plain,[0,0,a])
    }
    disc(x,y,.226,.101,.014,0x0c2d38,brushed,24,'z');
    disc(x,y,.236,.069,.009,0x28445d,brushed,20,'z');
    disc(x,y,.243,.046,.008,0x0b202f,plain,18,'z');
    for(let j=0;j<8;j++){
       const p=(a,r)=>[x+r*cos(a),y+r*sin(a),.242];
       const a=j*PI/4;
       face(p(a,.066),p(a+.78,.066),p(a+1.19,.049),p(a+.4,.049),j%2?sea:0x467181,brushed)
    }
    disc(x,y,.249,.101,.011,0x80d7d7,softGlass,21,'z');
    disc(x-.041,y+.046,.256,.013,.005,0xaee4df,luminous,10,'z');
    bar(.028,.162,-.211,.371,.219,.02,0x162633,brushed);
    bar(.027,.167,-.224,.343,.193,.009,0x476877,shadedGlass)
 };
 draw.sun=({grid,turn,local,tube,face,oval})=>{
    const n=44;
    function brim(i,k){
      const a=tau*i/n,r=.134+.171*k;
      return [r*cos(a),.059+.022*k*k*cos(a*2+.784)-.041*k+.018*sin(a+.21)*k,.862*r*sin(a)]
    }
    grid(n,4,(i,j)=>brim(i,j/4),0xdfba7f,wool);
    tube(Array.from({length:n},(_,i)=>brim(i,1)),.007,walnut,wool,true,4);
    for(let j=0;j<8;j++)grid(n,1,(i,k)=>brim(i,.095+j*.11+.011*k),j%3?linen:0xb28b56,wool);
    turn([[.163,.051,.14],[.162,.076,.142],[.14,.187,.12],[.128,.211,.111],[.09,.217,.078],[.066,.197,.057],[0,.192,0]],0xe3c38e,wool,30);
    turn([[.164,.067,.143],[.164,.074,.143],[.156,.107,.137],[.155,.118,.136]],0x295657,wool,30);
    for(let h of [.076,.108])turn([[.165-(h-.076)*.212,h,.146-(h-.076)*.228],[.164-(h-.076)*.2,h+.004,.145-(h-.076)*.221]],gold,brushed,30);
    for(let s of signs){
       const p=(u,v,w)=>[.092+u*s,.092+v,.116+w-.482*u*s];
       face(p(0,.011,.018),p(.059,.041,.038),p(.068,-.033,.046),p(.003,-.012,.017),pine,wool);
       face(p(.003,-.006,.024),p(.047,-.026,.021),p(.062,-.052,.079),p(.026,-.053,.076),sea,wool)
    }
    oval(.093,.093,.151,.021,.019,.018,gold,brushed)
 };
 draw.goggles=({tube,bar,grid,face,turn,local,disc,shellBox:B})=>{
    for(let s of signs){
       const border=[[-.078,.033],[-.051,.07],[.041,.081],[.086,.066],[.104,.025],[.097,-.047],[.067,-.079],[-.012,-.089],[-.058,-.066],[-.082,-.021]];
       const p=(i,q,d)=>{const [u,v]=border[i%10];return [s*(.114+u*q),.164+v*q,.099-.095*u+d]};
       tube(border.map((_,i)=>p(i,1,-.038)),.036,ink,wool,true,7);
       tube(border.map((_,i)=>p(i,1,-.009)),.023,sea,brushed,true,7);
       tube(border.map((_,i)=>p(i,.94,.011)),.008,aqua,brushed,true,5);
       for(let j=0;j<10;j++)face(p(j,.951,.002),p(j+1,.951,.002),[s*.114,.159,.086],null,0x4aa6c5,shadedGlass);
       face(p(1,.71,.009),p(2,.703,.009),p(2,.617,.009),p(1,.586,.009),white,softGlass);
       B(s*.233,.165,.029,.054,.092,.066,.014,ink,brushed,null,2);
       bar(s*.239,.168,.061,.036,.019,.017,amber);
       tube([[.226*s,.176,.031],[.229*s,.194,-.086],[.162*s,.17,-.156],[.012*s,.182,-.191]],.016,ink,wool,false,6)
    }
    B(0,.195,.092,.091,.036,.061,.014,aqua,plain,null,2);
    grid(10,3,(i,j)=>{
       const y=[.056,.084,.132,.178][j],r=[.046,.059,.044,.023][j];
       return [r*cos(tau*i/10),y,.125+r*sin(tau*i/10)]
    },0x44758a,plain);
    const hose=[[-.051,.047,.031],[-.151,.044,.037],[-.244,.082,.01],[-.275,.137,-.037],[-.269,.334,-.041],[-.235,.491,-.044]];
    tube(hose,.023,0x32748d,plain,false,9);
    tube([[-.241,.455,-.044],[-.232,.508,-.045]],.029,0xe88b45,plain,false,10);
    tube([[-.231,.501,-.045],[-.228,.521,-.045]],.026,ink,plain,false,9);
    bar(-.254,.197,-.024,.05,.041,.068,rubber);
    B(-.067,.061,.046,.094,.033,.077,.012,rubber,plain,null,2);
    for(let k of signs)bar(.103*k,.029,.047,.077,.058,.044,ash,softGlass)
 };

 draw.socks=({grid,local,bar,turn,face})=>{
    // Toe, heel and calf follow continuous sections rather than two blocks.
    const profile=[[.009,.051,.115,.048],[.027,.086,.17,.046],[.071,.092,.18,.046],
       [.104,.089,.163,.034],[.137,.079,.117,-.018],[.161,.074,.087,-.053],
       [.212,.073,.079,-.063],[.299,.084,.084,-.058],[.351,.087,.09,-.059],
       [.373,.089,.091,-.059],[.388,.09,.093,-.06],[.419,.089,.092,-.06],
       [.439,.079,.083,-.06],[.431,.069,.073,-.06],[.387,.069,.073,-.06]];
    for(let s of signs){
       const p=local(.118*s,0,-.038,0,.32*s,0);
       const point=(j,k)=>{
          const a=tau*j/18,[h,w,d,v]=profile[k];
          return p(w*cos(a),h,v+d*sin(a))
       };
       for(let j=0;j<14;j++){
          const c=j<2?rubber:j===8||j===10?amber:j>=12?ink:j>5?(s<0?pine:sea):ash;
          grid(18,1,(i,k)=>point(i,j+k),c,wool)
       }
       for(let i=0;i<18;i++){
          face(point(i,0),point(i+1,0),p(0,.008,.042),null,rubber,wool);
          face(point(i,14),point(i+1,14),p(0,.381,-.06),null,ink,wool);
          if(i%2===0){
             const a=tau*i/18;
             const rib=(q,h)=>p(.091*cos(a+q),h,-.06+.094*sin(a+q));
             face(rib(-.061,.388),rib(.061,.388),rib(.061,.426),rib(-.061,.426),ash,wool)
          }
       }
       for(let j=0;j<3;j++){
          const y=.224+j*.041;
          for(let k of signs)face(p(k*.041,y,.006),p(0,y+.027,.026),p(0,y+.036,.026),p(k*.041,y+.01,.006),j%2?linen:amber,wool)
       }
    }
 };
 draw.postcard=({bar,face,local})=>{
    // A wood easel, the illustrated front and a second, stamped reverse.
    const lean=-.229,w=.562,h=.35;
    const p=local(-.007,.249,.079,lean);
    bar(0,.025,-.007,.508,.05,.271,walnut,oak);
    bar(0,.052,.094,.484,.039,.054,wood,oak);
    for(let s of signs)bar(s*.148,.194,-.019,.049,.326,.034,wood,oak,[-.267,0,0]);
    bar(.005,.275,.034,w,h,.011,linen,plain,[lean*.93,0,-.104]);
    bar(-.007,.249,.079,w,h,.008,milk,plain,[lean,0,0]);
    const at=(x,y,h)=>p((x-.5)*.527,(y-.5)*.307,h);
    const triangle=(a,b,c,color,z)=>face(at(...a,z),at(...b,z),at(...c,z),null,color);
    const patch=(a,b,c,d,col,z)=>face(at(...a,z),at(...b,z),at(...c,z),at(...d,z),col);
    const stroke=(a,b,r,col,z)=>{
       const [x,y]=a,[u,v]=b,k=r/Math.hypot(x-u,y-v),j=(v-y)*k,f=(x-u)*k;
       patch([x+j,y+f],[u+j,v+f],[u-j,v-f],[x-j,y-f],col,z)
    };
    const circle=(x,y,r,c,z,n)=>{
       const q=i=>[x+r*cos(tau*i/n),y+r*1.71*sin(tau*i/n)];
       for(let i=0;i<n;i++)triangle([x,y],q(i),q(i+1),c,z)
    };
    const strips=[0x94c6c6,0x85b4be,0xe6b087,0xf2be93,0xf1c899,0xdca997,0xb493a0,0x7f879e];
    for(let j=0;j<8;j++)patch([0,j/8],[1,j/8],[1,(j+1)/8],[0,(j+1)/8],strips[j],.005);
    circle(.731,.719,.067,0xffeab1,.006,21);
    for(let [i,col] of [0x827186,0x46667a,0x284f54].entries()){
       const top=x=>.56-.12*i+.149*sin(x*8.13+i*1.326)+.032*sin(x*41.7)+.014*cos(x*101);
       for(let j=0;j<33;j++){
          const x=j/33,t=(j+1)/33;
          patch([x,.17],[t,.17],[t,top(t)],[x,top(x)],col,.0068+i*.00047)
       }
    }
    patch([.021,.181],[.28,.854],[.523,.667],[.644,.18],0x184048,.008);
    patch([.114,.181],[.287,.793],[.417,.698],[.361,.17],0x428172,.0084);
    patch([.52,.171],[.557,.628],[.71,.449],[.866,.171],0x226260,.0084);
    patch([.445,.68],[.511,.671],[.546,.183],[.404,.174],0x88c9cc,.009);
    for(let j=0;j<8;j++)stroke([.44+j*.01,.669],[.391+.024*j,.182],.0055,j%3?white:0xbde6df,.00941);
    for(let j=0;j<14;j++)circle(.361+.021*j,.163+.021*cos(j*1.97),.023,j%2?milk:0xe4eddd,.0099,7);
    for(let j=0;j<25;j++){
       const x=.081+.83*Math.abs(sin(j*17.31)),y=.023+.117*Math.abs(cos(j*5.61));
       stroke([x,y],[x+.058,y],.004,j%4?milk:amber,.01021)
    }
    for(let s of signs)for(let j=0;j<6;j++){
       const x=s>0?.815+.029*j:.194-.028*j,H=.124+.037*j;
       for(let k=0;k<3;k++){
          const y=.143+H*(k*.231);
          triangle([x-.046,y],[x+.046,y],[x,y+H*.514],0x143839,.0106+k*.00016)
       }
    }
    for(let j=0;j<3;j++){
       const x=.568+.048*j,y=.863-.047*j;
       for(let s of signs)stroke([x,y],[x+.021*s,y+.023],.0037,ink,.011)
    }
 };
 draw.shell=({shellBox:B,bar,face,grid,tube,loop,disc,oval})=>{
    // Warm brass carabiner and a fluted scallop, set on a linen easel.
    B(0,.024,-.037,.338,.047,.209,.017,walnut,oak,null,2);
    B(0,.254,-.048,.311,.459,.061,.027,0x185055,wool);
    bar(0,.043,.065,.31,.008,.013,gold,brushed);
    tube([[-.046,.51,-.054],[-.046,.526,.012],[0,.526,.036],[.04,.51,.036]],.009,gold,brushed);
    loop(0,.436,.047,.071,.011,gold,brushed,28);
    loop(.004,.438,.046,.056,.005,amber,brushed,24);
    loop(0,.353,.046,.026,.006,gold,brushed,14,'x');
    loop(0,.311,.057,.024,.006,gold,brushed,14);
    oval(.074,.31,.048,.034,.033,.027,milk,brushed,12,7);
    const point=(t,r,depth)=>{
       const a=-1.012+t*2.024,q=.221*r*(1-.211*a*a)+.006*cos(26*PI*t)*r;
       return [q*sin(a),.292-q*cos(a),.053+.052*sin(.922*PI*r)*cos(a*.674)+depth]
    };
    for(let j=0;j<13;j++){
       const c=[0xf2dbb4,0xeac7a8,0xeabb97,0xffebce][j%4];
       grid(4,7,(u,v)=>point((j+.25*u)/13,v/7,.009*sin(PI*u/4)*Math.pow(v/7,.66)),c,plain,false);
       const p=(a,r)=>point(a,r,.004);
       const a=j/13,b=(j+1)/13;
       face(p(a,.97),p(b,.97),p(b,1.016),p(a,1.016),gold,brushed)
    }
    for(let k of signs){
       face([0,.297,.071],[k*.067,.291,.07],[k*.059,.239,.058],[k*.01,.243,.067],gold,brushed);
       oval(.102*k,.181,.092,.013,.013,.013,white,brushed)
    }
    oval(0,.282,.089,.021,.024,.018,milk,brushed)
 };
 draw.lamp=({turn,local,grid,tube,loop,disc,oval,bar})=>{
    turn([[0,0],[.139,0],[.156,.011],[.156,.047],[.149,.062],[.121,.07],[0,.07]],walnut,oak,24);
    turn([[.143,.054],[.149,.056],[.152,.063],[.149,.069],[.116,.073]],gold,brushed,24);
    disc(0,.126,0,.024,.126,gold,brushed,12);
    const h=.315,r=.159;
    oval(0,h,0,r,r,r,0x193557,brushed,23,14);
    oval(0,h,0,r+.004,r+.004,r+.004,0x91c8da,softGlass,19,10);
    const orbit=(t,u)=>[.207*cos(t)*cos(u),h+.207*sin(t),.207*cos(t)*sin(u)];
    tube(Array.from({length:37},(_,i)=>orbit(-1.492+i*PI*1.021/36,.362)),.011,gold,brushed,false,6);
    loop(0,h,0,.186,.007,gold,brushed,31);
    tube(Array.from({length:30},(_,j)=>[.19*cos(tau*j/30),h+.079*cos(tau*j/30),.191*sin(tau*j/30)]),.006,gold,brushed,true,5);
    for(let k of signs)disc(0,h+k*.181,0,.012,.047,gold,brushed,8);
    const project=(x,y)=>[x,h+y,sqrt(max(.001,.165*.165-x*x-y*y))];
    const stars=[[-.124,.012],[-.093,.08],[-.052,.066],[-.019,.017],[.04,.038],[.081,.035],[.117,.088],[.087,-.029],[.061,-.098],[.009,-.084],[-.021,-.117],[-.094,-.064]];
    for(const [x,y] of stars)oval(...project(x,y),.008,.009,.007,0xffe2a1,luminous,7,4);
    for(let j=1;j<stars.length;j++)if(j!==7&&j!==11)tube([project(...stars[j-1]),project(...stars[j])],.0019,0xffdb96,luminous,false,4);
    for(let i=0;i<17;i++){
       const v=.15*sqrt(i/17);
       oval(...project(v*cos(2.41*i),v*sin(2.41*i)),.003,.003,.003,milk,luminous,5,3)
    }
 };

 draw.soap=({shellBox:B,bar,oval,tube,face})=>{
    const y=.033;
    for(let j=-3;j<=3;j++)B(j*.068,y,0,.057,.039,.299,.012,wood,oak,null,1);
    for(let s of signs)bar(0,.011,.077*s,.434,.022,.046,walnut,oak);
    B(0,.107,0,.388,.111,.232,.036,0x7faea1,wool,null,3);
    B(0,.207,0,.361,.095,.218,.029,0xf1dfb8,wool,null,3);
    B(0,.254,0,.093,.012,.199,.004,linen,wool,null,1);
    for(let s of signs){
       bar(s*.041,.209,.111,.007,.081,.006,walnut,oak);
       bar(s*.041,.11,.117,.008,.089,.005,walnut,oak);
       tube([[0,.269,.004],[.047*s,.287,.039],[.071*s,.271,.019],[.042*s,.256,-.014],[0,.271,0]],.006,walnut,wool,false,4);
       tube([[0,.273,0],[.026*s,.268,-.041],[.095*s,.258,-.062]],.005,wood,wool,false,5)
    }
    tube([[.061,.258,.046],[.114,.27,.012],[.148,.274,-.061]],.004,pine,plain,false,4);
    for(let j=0;j<5;j++)oval(.071+.017*j,.274,.036-j*.023,.027,.007,.014,fern,plain,6,3,[0,j%2?.15:1.53,0]);
    for(let j=0;j<14;j++){
       const z=j%2?.117:.113,h=j%2?.079+.047*abs(cos(j)):.182+.045*abs(sin(j));
       bar(.144*sin(j*2.72),h,z,.013,.013,.006,j%2?white:milk,plain,[0,0,j*.974])
    }
 };
 draw.glass=({turn,local,disc,grid,bar,face,tube})=>{
    // A reclaim crate, intact bottles and polished cullet (no pointed shards).
    for(let k of signs){
      bar(0,.076,k*.139,.404,.134,.017,pine,oak);
      bar(.192*k,.081,0,.024,.15,.27,fern,oak);
      bar(0,.151,.139*k,.412,.015,.026,walnut,oak);
      for(let j=-2;j<=2;j++)bar(j*.076,.078,.148*k,.004,.111,.005,wood,oak)
    }
    bar(0,.01,0,.386,.021,.266,walnut,oak);
    for(let [x,z,r,h,c] of [[-.117,-.039,.06,.342,0x4c8d73],[.021,-.044,.067,.389,0x6aabb7],[.124,.028,.05,.292,0xa8ad77]]){
       const body=local(x,.022,z);
       turn([[0,0],[r*.875,0],[r,.021],[r,h*.636],[r*.948,h*.707],
        [r*.593,h*.766],[r*.431,h*.811],[r*.416,h-.029],[r*.494,h-.026],[r*.506,h-.006],[r*.435,h],[r*.313,h],[r*.308,h-.037]],c,brushed,16,body);
       turn([[r*1.011,.021],[r*1.016,h*.65],[r*.957,h*.705],[r*.451,h*.811],[r*.436,h-.029]],0xafdcdd,shadedGlass,16,body);
       disc(x,h-.018,z,r*.396,.009,ink,brushed,12);
       tube([[x+r*.51,h*.456,z+r*.887],[x+r*.51,h*.657,z+r*.887],[x+r*.211,h*.771,z+r*.62]],
          .0023,white,softGlass,false,4)
    }
    for(let i=0;i<6;i++){
       const u=-.157+.044*i,h=.137+.051*abs(sin(i*2.495));
       bar(u,h,.086,.041,.044,.047,i%2?aqua:silver,softGlass,[i*.15,.344,.212*i])
    }
    for(let j=0;j<3;j++){
       const p=(x,y)=>[x*cos(tau*j/3)-y*sin(tau*j/3),.081+x*sin(tau*j/3)+y*cos(tau*j/3),.153];
       face(p(-.038,-.021),p(.006,.046),p(.017,.04),p(-.023,-.022),milk);
       face(p(.004,.057),p(.03,.026),p(-.011,.021),null,milk)
    }
 };
 draw.wood=({shellBox:B,bar,grid,local,face,tube})=>{
    // Banded boards, alternating sapwood cores and an oval maker's seal.
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       const x=(i-1)*.139,y=.043+j*.086,length=.426+((i+2*j)%3)*.012;
       const hue=[0xbd8751,0x956537,0xd6a76a][(i+j)%3];
       B(x,y,0,.133,.085,length,.008,hue,oak,null,1);
       for(let v of [1,2,3]){
         const at=(n,k)=>[x+(.016*v+.0028*k)*cos(n*tau/13),y+(.01*v+.0019*k)*sin(n*tau/13),length/2+.0016];
         grid(13,1,at,j%2?wood:walnut,oak)
       }
    }
    for(let k of signs){
      const z=k*.127;
      bar(0,.262,z,.427,.009,.038,pine,wool);
      bar(0,.004,z,.427,.008,.038,pine,wool);
      for(let i of signs)bar(i*.213,.13,z,.01,.27,.038,pine,wool)
    }
    tube([[-.119,.269,-.124],[-.028,.272,.067],[.048,.253,.184],[.097,.237,.246]],.0032,gold,wool,false,4);
    B(.104,.184,.241,.116,.128,.011,.005,milk,wool,[0,0,-.194],1);
    for(let j=0;j<3;j++){
       const h=.152+.019*j;
       face([.064,h,.249],[.104,h+.036,.249],[.142,h,.249],null,pine)
    }
 };
 draw.flowers=({turn,local,tube,grid,oval,face})=>{
    // Folded paper gathers the cut stems. Individually curved petals are
    // built around an inclined normal rather than billboarded to the viewer.
    turn([[.058,.018],[.043,.141],[.114,.246],[.169,.319]],linen,wool,18);
    for(let k=0;k<6;k++){
       const a=k*tau/6,q=(t,r,h)=>[r*cos(a+t),h,r*sin(a+t)];
       face(q(-.261,.041,.067),q(-.603,.172,.313),q(-.233,.204,.366),q(.521,.167,.313),k%2?milk:0xdebd99,wool)
    }
    for(let j=0;j<7;j++){
       const a=j*tau/7,q=-.07+j*.013;
       tube([[q,.004,.011*sin(a)],[q*.443,.176,0],[.145*sin(a),.357,.14*cos(a)]],.006,fern,plain,false,4)
    }
    for(let i=0;i<13;i++){
       const a=i*2.375,h=.368+.111*abs(cos(i*2.173)),r=.214*sin(a),d=.211*cos(a);
       const p=(t,k)=>[r*t*t+k*cos(a),.192+t*(h-.192)-.077*t*t*t,d*t*t-k*sin(a)];
       for(let k of signs)face(p(.211,0),p(.557,k*.035),p(.826,k*.024),p(1,0),k>0?fern:leaf)
    }
    for(let i=0;i<10;i++){
       const a=i*2.408,d=.061+.119*i/9,h=.466-.078*i/9;
       const X=d*cos(a),Z=d*sin(a),n=[rose,peach,milk,amber,0xd05870][i%5],p=local(X,h,Z,.646+.471*sin(a),-.872*cos(a));
       tube([[X*.46,.233,Z*.46],[X,h,Z]],.006,pine,plain,false,4);
       for(let j=0;j<7;j++){
         const t=j*tau/7+.818*i;
         const pt=(k,r)=>p(.068*k*cos(t)-r*sin(t),.039*k*k,.068*k*sin(t)+r*cos(t));
         face(pt(.064,0),pt(.507,.029),pt(.893,.021),pt(1,0),n,wool);
         face(pt(.064,0),pt(1,0),pt(.891,-.022),pt(.506,-.028),n,wool)
       }
       oval(...p(0,.014,0),.022,.021,.022,0xe6ae52,plain,6,3)
    }
    turn([[.054,.101],[.049,.137],[.053,.157]],clay,wool,12);
    for(let k of signs){
       tube([[0,.137,.054],[k*.042,.173,.064],[k*.071,.152,.068],[k*.044,.129,.062],[0,.139,.058]],.008,rose,wool,false,5);
       face([0,.136,.063],[.027*k,.129,.068],[.067*k,.072,.069],[.034*k,.078,.067],rose,wool)
    }
 };
 draw.towel=({turn,bar,shellBox:B,grid,tube})=>{
    // Two folded bath sheets and a rolled pool towel with its visible hem.
    for(let i=0;i<2;i++){
       let x=(i-.5)*.016,y=.059+i*.113,w=.496-i*.036,d=.32-i*.013;
       B(x,y,0,w,.116,d,.041,i?milk:sea,wool,null,4);
       for(let k of signs){
          const t=x+k*(w/2-.074);
          for(let j=-1;j<=1;j++){
             const u=t+.018*j;
             bar(u,y,d/2+.001,.011,.089,.004,i?aqua:linen,wool);
             bar(u,y+.059,0,.011,.004,d-.042,i?aqua:linen,wool)
          }
       }
       bar(x,y-.009,d/2+.003,w-.079,.008,.005,i?linen:ink,wool)
    }
    const x=.024,y=.336;
    const p=(j,k)=>[x+(.118-.009*(k%2))*cos(tau*j/25),y+(.112-.009*(k%2))*sin(tau*j/25),-.151+.294*k/4];
    grid(25,4,p,0x79acb0,wool);
    for(let i=0;i<25;i++)for(let k of [0,4]){
       const a=p(i,k),b=p(i+1,k);
       const v=k?.144:-.15;
       const ring=(t,r)=>[x+r*cos(t),y+r*sin(t),v];
       grid(1,1,(u,j)=>j?(u?a:b):ring(0,0),0x96bfb7,wool,false)
    }
    const cord=[];
    for(let i=0;i<64;i++){
       const theta=4.36*PI*i/63,d=.012+.089*i/63;
       cord.push([x+d*cos(theta),y+d*sin(theta),.149])
    }
    tube(cord,.005,sea,wool,false,4);
    for(let j=-4;j<=4;j++)bar(-.171+j*.007,.163,.169,.004,.017,.014,linen,wool)
 };
 draw.sunscreen=({turn,local,disc,bar,shellBox:B,face})=>{
    // A coordinated SPF tube and after-sun pump, without a printed brand.
    B(0,.036,0,.451,.069,.256,.032,aqua,plain,null,3);
    const x=-.089;
    disc(x,.106,.014,.086,.077,amber,brushed,18);
    disc(x,.142,.014,.082,.02,white,plain,16);
    turn([[.062,.14,.057],[.082,.154,.068],[.094,.223,.074],[.107,.394,.056],[.111,.464,.013],[.111,.486,.007],[0,.486,0]],
        milk,plain,22,local(x,0,.014));
    bar(x,.485,.014,.224,.019,.021,amber,plain);
    for(let i=-10;i<=10;i++)bar(x+.0096*i,.485,.026,.002,.013,.003,wood,plain);
    disc(x,.318,.081,.048,.008,amber,plain,19,'z');
    for(let i=0;i<12;i++){
       const a=tau*i/12;
       bar(x+.066*cos(a),.318+.066*sin(a),.082,.019,.006,.005,amber,plain,[0,0,a])
    }
    for(let j=0;j<3;j++)bar(x,.224+j*.015,.091,.104-j*.017,.006,.003,pine,plain);
    const q=.112;
    turn([[.069,.071],[.082,.087],[.083,.29],[.075,.311],[.051,.321],[.039,.343],[0,.344]],aqua,plain,18,local(q,0,-.04));
    disc(q,.354,-.04,.056,.045,white,plain,14);
    disc(q,.388,-.04,.019,.039,ash,brushed,11);
    B(q,.411,-.009,.082,.033,.133,.013,milk,plain,null,2);
    disc(q,.201,.044,.046,.011,milk,plain,14,'z');
    face([q,.242,.052],[q+.031,.195,.052],[q,.172,.052],[q-.032,.195,.052],sea);
    bar(q,.128,.045,.073,.008,.013,white)
 };
 function make(q,key){
    if(!Object.prototype.hasOwnProperty.call(draw,key))return 0;
    if(!cache.has(key)){
       const unit=tools();
       draw[key](unit);
       cache.set(key,unit.endOfPattern())
    }
    const item=cache.get(key);
    for(const {g,c,m} of item.parts)q.primitive(g,0,0,0,1,1,1,c,m);
    return item.height
 }
 return {make}
})();
