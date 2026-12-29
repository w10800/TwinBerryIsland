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
 const draw=Object.create(null);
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
       // Collapse the central vertices of a turned cap or flower centre.
       const b=batch(c,m),w=round?n:n+1,rows=[];
       for(let y=0;y<h+(loop?0:1);y++){
          const pts=Array.from({length:w},(_,i)=>fn(i,y)),[X,Y,Z]=pts[0];
          const first=vertex(b,pts[0]),row=[first];rows.push(row);
          for(let i=1;i<w;i++){
             const [x,k,z]=pts[i];
             row.push(abs(x-X)+abs(k-Y)+abs(z-Z)<1e-9?first:vertex(b,pts[i]))
          }
       }
       for(let y=0;y<h;y++)for(let x=0;x<n;x++){
          const u=(x+1)%w,v=loop?(y+1)%h:y+1;
          const a=rows[y][x],d=rows[y][u],e=rows[v][x],f=rows[v][u];
          if(a!==d)b.faces.push(a,e,d);
          if(e!==f)b.faces.push(d,e,f)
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

 draw.kit=({shellBox:B,bar,loop,tube,disc,face})=>{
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
    for(let j=-9;j<=9;j++){
       const x=.018*j;
       face([x-.005,.315,.075],[x+.005,.315,.075],[x+.005,.322,.073],[x-.005,.322,.073],linen);
       face([x-.005,.322,.073],[x+.005,.322,.073],[x+.005,.322,.067],[x-.005,.322,.067],amber)
    }
    loop(-.203,.266,.083,.016,.004,silver,brushed,10);
    bar(-.204,.236,.084,.009,.041,.009,amber);
    disc(0,.154,.127,.079,.013,linen,wool,22,'z');
    bar(0,.154,.139,.095,.031,.009,pine,wool);
    bar(0,.154,.14,.031,.095,.009,pine,wool);
    for(let i=-4;i<=4;i++)bar(.019*i,.058,.126,.011,.002,.004,milk);
    for(let side of signs)for(let i=0;i<5;i++)bar(side*.147,.089+i*.014,.129,.037,.002,.003,walnut,wool)
 };
 // Cape 4×. Keep the tripod feet, strap lugs and hot shoe as datums.
 // +Z faces the customer. A single convex optical interface covers a real
 // recessed diaphragm and two opaque, progressively darker internal stops.
 draw.lens=({shellBox:B,bar,face,turn,disc,local,loop,grid})=>{
    const cut=StillFinish10.get('metal'),vulcan=StillFinish10.get('rubber');
    const coating=StillFinish10.get('optic'),black=0x15202c,edge=0xa7b8be;
    B(0,.166,-.115,.503,.302,.177,.03,0x2b3743,vulcan);
    B(0,.266,-.114,.509,.084,.189,.017,0xa8b6b9,cut,null,2);
    // Asymmetric hand grip: indented finger beds and a projecting thumb rest.
    const grip=[[.009,.038,.049],[.019,.052,.081],[.049,.059,.096],[.091,.059,.092],
      [.127,.057,.086],[.171,.056,.089],[.21,.059,.096],[.238,.058,.08],
      [.259,.053,.056],[.271,.032,.032],[.272,0,0]];
    grid(16,grip.length-1,(i,j)=>{
       const a=tau*i/16,[h,w,d]=grip[j],k=t=>Math.sign(t)*Math.pow(abs(t),.744);
       return [-.201+w*k(cos(a)),h,-.029+d*(k(sin(a))+.044*cos(a))]
    },0x35414a,vulcan);
    // Grip has a short rake at each finger stop; only the peaks are proud.
    for(const [h,d] of [[.091,.092],[.127,.086],[.171,.089]]){
       const ridge=(u,t)=>{
          const a=u*.24;
          return [-.201+.058*sin(a),h+t,-.027+d*(1-.76*a*a+.044*a)]
       };
       for(let j=-2;j<2;j++)face(ridge(j,-.002),ridge(j+1,-.002),ridge(j+1,.001),ridge(j,.001),0x1a2631,vulcan)
    }
    // Recessed viewfinder and ribbed shoe. No light sources on the body.
    B(.029,.337,-.121,.181,.092,.172,.023,0x314354,cut,null,1);
    B(.033,.367,-.12,.158,.083,.156,.022,0x27313c,vulcan,null,1);
    bar(.036,.351,-.033,.116,.06,.016,0x101d26,plain);
    bar(.036,.352,-.023,.099,.044,.005,0x25515b,cut);
    bar(.032,.406,-.122,.093,.006,.096,ash,cut);
    for(const s of signs)bar(.032+s*.04,.411,-.121,.013,.004,.089,edge,cut);
    bar(.171,.267,-.016,.078,.032,.009,black,cut);
    bar(.171,.267,-.01,.067,.022,.004,0xd1ccb5,plain);
    for(let i=0;i<6;i++)bar(.146+.01*i,.267,-.007,.002,.021,.002,edge,cut);
    for(const s of signs){
       const cx=.179*s;
       turn([[.049,.304],[.049,.336],[.038,.34]],black,cut,13,local(cx,0,-.119));
       turn([[.038,.339],[.038,.352],[0,.352]],s<0?0xa74433:0x667787,cut,13,local(cx,0,-.119));
       for(let i=0;i<12;i++){
          const a=tau*i/12;const point=(r,t)=>[cx+r*cos(a+t),.3526,-.119+r*sin(a+t)];
          face(point(.023,-.021),point(.035,-.021),point(.035,.021),point(.023,.021),i===0?rose:milk,plain)
       }
       loop(s*.258,.258,-.112,.021,.0057,silver,cut,8,'x');
       bar(.207*s,.019,-.112,.06,.034,.109,ink,vulcan)
    }
    const x=.033,y=.159,front=local(x,y,0,PI/2);
    // Shoulders of each knurled collar share the same angular stations.
    turn([[.138,-.034],[.144,.02],[.139,.026],[.139,.086],
      [.133,.122],[.12,.131],[.12,.196],[.137,.213],[.137,.24],[.131,.247],
      [.125,.251],[.105,.251],[.102,.243],[.098,.214]],0x263442,cut,32,front);
    for(const [r,h,w,tint] of [[.145,.018,.005,0xaf5c39],[.121,.151,.004,silver],[.138,.218,.003,0xcb9b62]]){
       turn([[r,h-w],[r,h+w]],tint,cut,32,front)
    }
    // Two polished narrow facets catch grazing light on the filter thread.
    turn([[.132,.247],[.125,.2516]],0x889ba8,cut,32,front);
    turn([[.105,.2515],[.101,.244]],0x82909b,cut,32,front);
    for(let j=0;j<34;j++){
       if(j>4&&j<13)continue;
       const a=tau*j/34,at=(r,s)=>[x+r*cos(a)-s*sin(a),y+r*sin(a)+s*cos(a),.25175];
       const k=j%5?.116:.111;
       face(at(k,-.0009),at(.121,-.0009),at(.121,.0009),at(k,.0009),j===25?0xcf6037:0xbfc9c2,plain)
    }
    // Receding optical well, blackened baffles, overlapping aperture blades.
    turn([[.099,.221],[.094,.222],[.081,.21],[.068,.201]],0x245961,brushed,28,front);

    turn([[.045,.192],[.038,.193],[.031,.183],[0,.181]],0x081827,brushed,22,front);
    const iris=(j,u,r,z)=>{
       const t=tau*(j+u)/9;
       return [x+r*cos(t),y+r*sin(t),z]
    };
    for(let j=0;j<9;j++){
       const p=(u,f)=>iris(j,u+.77*f,.073-.034*f,.203+.003*u+.0007*f);
       for(let k=0;k<3;k++){
         const u=k/3,v=(k+1)/3;
         face(p(u,0),p(v,0),p(v,1),p(u,1),[0x344655,0x455462,0x2b414d][j%3],brushed)
       }
       face(p(0,.03),p(.038,.03),p(.038,1),p(0,1),0x667177,brushed)
    }
    // A spherical cap. At the axis the front surface is the original
    // forward bound, and the rim is seated behind the filter lip.
    const cap=[];
    for(let i=0;i<=6;i++){
       const r=.1*(1-i/6);
       cap.push([r,.2585+sqrt(.244*.244-r*r)-.244])
    }
    turn(cap,0x64959d,coating,36,front);
    // Recessed LCD, frame, eyecup and rear thumb wheel share opaque finishes.
    bar(.028,.162,-.211,.371,.219,.02,0x182735,cut);
    bar(.027,.167,-.224,.343,.193,.009,0x182e3a,cut);
    disc(.034,.348,-.217,.035,.018,black,vulcan,14,'z');
    disc(.034,.348,-.2265,.022,.003,0x264a57,cut,14,'z');
    disc(-.201,.189,-.209,.032,.015,0x263c46,cut,14,'z');
    disc(-.201,.189,-.218,.02,.011,0x808c93,cut,12,'z')
 };
 draw.sun=({grid,turn,local,tube,face,oval})=>{
    const n=44;
    function brim(i,k){
      const a=tau*i/n,r=.134+.171*k;
      return [r*cos(a),.059+.022*k*k*cos(a*2+.784)-.041*k+.018*sin(a+.21)*k,.862*r*sin(a)]
    }
    grid(n,4,(i,j)=>brim(i,j/4),0xdfba7f,wool);
    tube(Array.from({length:n},(_,i)=>brim(i,1)),.007,walnut,wool,true,4);
    for(let j=0;j<6;j++)grid(n,1,(i,k)=>{
       const p=brim(i,.095+j*.151+.013*k);p[1]+=.0014;
       return p
    },j%3?linen:0xb28b56,wool);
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
       tube([[.226*s,.176,.031],[.229*s,.194,-.086],[.162*s,.17,-.156],[0,.182,-.19]],.016,ink,wool,false,6)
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
    for(let j=0;j<4;j++)tube([[-.261+.002*j,.366+.009*j,-.041],[-.26+.002*j,.37+.009*j,-.041]],.0246,aqua,plain,false,8);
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
          for(let k of signs){
            const at=(i,h)=>p(.045*i*k,h,.032-.013*i*i);
            for(let i=0;i<3;i++){
               const a=i/3,b=(i+1)/3;
               face(at(a,y+.026*(1-a)),at(b,y+.026*(1-b)),at(b,y+.036-.026*b),at(a,y+.036-.026*a),j%2?linen:amber,wool)
            }
          }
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
    circle(.731,.719,.067,0xffeab1,.006,24);
    for(let i=0;i<4;i++)stroke([.614+i*.049,.671+i*.025],[.753+i*.025,.671+i*.025],.0028,milk,.0062);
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
    oval(0,.282,.089,.021,.024,.018,milk,brushed);
    for(let j=0;j<13;j++){
       const t=(j+.5)/13;
       face(point(t-.013,.78,.009),point(t,.953,.009),point(t+.013,.78,.009),null,0xffedcb)
    }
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
    for(let j=1;j<stars.length;j++)if(j!==7&&j!==11){
       const [x,y]=stars[j-1],[u,v]=stars[j];
       tube([project(x,y),project((x+u)*.5,(y+v)*.5),project(u,v)],.0019,0xffdb96,luminous,false,4)
    }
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
    for(let j=0;j<9;j++){
       const x=(j%2?1:-1)*(.085+.048*abs(cos(5*j))),z=j%2?.117:.112,h=j%2?.083+.042*abs(cos(j)):.187+.031*abs(sin(j));
       oval(x,h,z,.006,.003,.0015,j%2?white:milk,plain,5,2,[0,0,j*1.57])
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
    for(let k of signs)bar(k*.142,.079,.149,.033,.017,.005,walnut,oak);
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
    bar(.104,.234,.248,.017,.011,.002,gold);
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
         for(let e of signs){
            const mid=pt(.473,0),top=pt(1,0),rim=pt(.887,e*.021),low=pt(.507,e*.028);
            low[1]+=.006;rim[1]+=.005;mid[1]-=.006;
            face(pt(.064,0),low,rim,mid,n,wool);
            face(mid,rim,top,null,n,wool)
         }
       }
       oval(...p(0,.014,0),.022,.021,.022,0xe6ae52,plain,6,3)
    }
    turn([[.054,.101],[.049,.137],[.053,.157]],clay,wool,12);
    for(let k of signs){
       tube([[0,.137,.054],[k*.042,.173,.064],[k*.071,.152,.068],[k*.044,.129,.062],[0,.139,.058]],.008,rose,wool,false,5);
       face([0,.136,.063],[.027*k,.129,.068],[.067*k,.072,.069],[.034*k,.078,.067],rose,wool)
    }
 };
 draw.towel=({grid,face})=>{
    const fabric=StillFinish10.get('terry');
    // Take a section across the fold. The two front returns tuck into one
    // another, leaving an actual valley between the edges and a round back.
    const fold=[[-.93,.18],[-.85,.036],[-.67,0],[.61,0],[.86,.006],[.963,.076],
      [.998,.214],[.992,.355],[.927,.444],[.822,.476],[.928,.507],[.991,.625],
      [1,.778],[.959,.938],[.864,.994],[.642,1],[-.51,1],[-.832,.939],[-1,.718],[-1,.372]];
    const xs=[-1,-.965,-.86,-.67,-.415,-.183,.06,.302,.51,.728,.872,.965,1];
    const hollow=x=>Math.exp(-(((x-.024)/.091)**2));
    const crown=x=>.229-.025*hollow(x);
    const point=(l,i,j)=>{
       const [z,t]=fold[i%fold.length],u=xs[j],edge=abs(u)**14;
       const x=(l?.008:-.008)+u*(l?.23:.248);
       const crimp=sin(17*u+l*1.78+z)*.00168+sin(8*u-3*z)*.00192;
       const curve=(l?.1535:.16)*(1-.181*edge-(j===6?0:.024*(1-edge)*(.5+.5*cos(u*13.5+l*2.3))));
       const Z=z*Math.min(curve,sqrt(.286512135**2-x*x));
       const rise=t+.073*edge*(1-2*t);
       const seam=.114+.00131*sin(9*u+z)-.002*hollow(x);
       const y=l?seam-.001+rise*(crown(x)-seam+.001)+crimp*t*(.28+z*z*.44):seam*rise+crimp*t*(1-t);
       return [x,y,Z]
    };
    for(let l=0;l<2;l++){
       const tint=l?0xffeed8:0x2c697c;
       grid(fold.length,xs.length-1,(i,j)=>point(l,i,j),tint,fabric);
       for(const j of [0,xs.length-1]){
          const x=point(l,0,j)[0];
          for(let i=0;i<fold.length;i++)face(point(l,i,j),point(l,i+1,j),
             [x,l?.168:.055,0],null,l?0xe8d6bd:0x275b70,fabric)
       }
       // A few woven loops are proud of the near hem, just over the valley.
       for(let j=0;j<10;j++){
          const x=(l?-.179:.141)+j*.0046,y=l?.181:.062;
          const z=l?.149:.156,end=l?.176:.167;
          face([x,y+.003,z],[x+.003,y+.003,z],[x+.0026,y-.005,end],[x-.0006,y-.006,end],l?sea:linen,fabric)
       }
    }
    // Flatten the underside of the roll to the yielding fabric beneath.
    // The spiral is a raised strip with a dark return, not a painted disc.
    const top=.446778984,cy=top-.12,cx=.024;
    const roll=(a,r,z)=>{
       const x=cx+r*cos(a)*(1+.027*sin(3*a+z*11));
       return [x,Math.max(crown(x)-.0015,cy+r*sin(a)*(sin(a)<0?1.115:1)),z]
    };
    const path=[[-.156,.11],[-.147,.118],[-.131,.119],[-.019,.12],[.109,.118],[.138,.119],[.147,.11]];
    grid(28,6,(i,j)=>roll(tau*i/28,path[j][1],path[j][0]),0x7cb8ba,fabric);
    for(let k of [0,6]){
       const [z,r]=path[k];
       for(let j=0;j<28;j++)face(roll(j*tau/28,r,z),roll((j+1)*tau/28,r,z),[cx,cy,z],null,0x96bfbd,fabric)
    }
    const spiral=(t,k)=>{
       const a=-.77+4.35*PI*t;
       return roll(a,.007+t*.093+k*.006,.148+(1-abs(k))*.005)
    };
    for(let j=0;j<51;j++){
       const t=j/51,u=(j+1)/51;
       face(spiral(t,-1),spiral(u,-1),spiral(u,0),spiral(t,0),0x447c80,fabric);
       face(spiral(t,0),spiral(u,0),spiral(u,1),spiral(t,1),0xc4e0d9,fabric)
    }
    for(const a of [-.118,.109])grid(28,1,(i,j)=>roll(i*tau/28,.1194,a+.006*j),0xc9e4df,fabric)
 };
 draw.sunscreen=({turn,local,disc,bar,shellBox:B,face})=>{
    // A crimped tube and a companion pump.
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

    const q=.112;
    turn([[.069,.071],[.082,.087],[.083,.29],[.075,.311],[.051,.321],[.039,.343],[0,.344]],aqua,plain,18,local(q,0,-.04));
    disc(q,.354,-.04,.056,.045,white,plain,14);
    disc(q,.388,-.04,.019,.039,ash,brushed,11);
    B(q,.411,-.009,.082,.033,.133,.013,milk,plain,null,2);
    for(const h of [.137,.14])turn([[.0833,h],[.0833,h+.0016]],sea,plain,22,local(q,0,-.04));
 };
 function make(q,key){
    if((key==='kit'||key==='soap')&&typeof CounterGoods36!=='undefined'){
       const height=CounterGoods36.make(q,key);
       if(height)return height
    }
    if(!Object.prototype.hasOwnProperty.call(draw,key))return 0;
    // Shopfront10 caches the final batch. Drop intermediate pigment meshes.
    const unit=tools();draw[key](unit);
    const item=unit.endOfPattern(),art=CounterArt10.stage(q);q=art.m;
    for(const {g,c,m} of item.parts){q.primitive(g,0,0,0,1,1,1,c,m);g.dispose()}
    if(key==='lens'){
       art.grid(26,1,(u,v)=>{
          const a=(u-.5)*1.41,r=.1085+.014*v;
          return [.033+r*sin(a),.157+r*cos(a),.2518]
       },'optics')
    }else if(key==='sunscreen'){
       art.mark('after',.112,.205,.045,.187,.088,.085);
       art.grid(12,4,(u,v)=>{
          const a=1.986*(u-.5);
          return [-.089+(.094+v*.008)*sin(a),.187+.074*v,.014+(.078-v*.004)*cos(a)]
       },'sunscreen')
    }else if(key==='wood')art.mark(key,.104,.183,.2481,.097,.056);
    else if(key==='glass')art.mark(key,0,.079,.151,.178,.072);
    else if(key==='soap'){
       q.panel(0,.15,.119,.142,.093,.008,0xdfc397,plain);
       art.mark(key,0,.15,.124,.137,.073)
    }
    art.end();
    return item.height
 }
 // A closed pack or spare from the same stock as its unpacked sample.
 // Printed faces share the original vertex-coloured batch. Each pattern
 // keeps a single material and the shop's existing instance pool.
 function pack(q,key){
   const art=CounterArt10.stage(q);q=art.m;
   const b=q.panel,d=q.disc,f=q.face,p=q.pole;
   const inkBlue=0x23445c,sage=0x628579,sun=0xe3b071;
   const dot=(x,y,z,r,c)=>p([x,y,z],[x,y,z+.003],r,c,plain,10);
   const wrap=(x,y,z,w,h,l,c,t)=>{
     b(x,y+h*.5,z,w,h,l,c);
     b(x,y+h*.5,z,w*.29,h*.99,l+.002,t);
     b(x,y+h+.001,z,w*.29,.002,l+.001,t);
     b(x,y+h*.5,z+l*.5+.002,w*.203,h*.15,.002,c)
   };
   const flask=(x,z,r,h,c,cap,tag)=>{
     const shape=tools();
     shape.turn([[0,0],[r*.86,0],[r,.011],[r,h*.66],[r*.956,h*.709],[r*.491,h*.802],[r*.448,h*.84],[r*.448,h*.93]],c,plain,12);
     for(const part of shape.endOfPattern().parts){
       q.primitive(part.g,x,0,z,1,1,1,part.c,plain);part.g.dispose()
     }
     d(x,h*.949,z,r*.56,h*.102,cap,plain,12);
     d(x,h*.866,z,r*.467,h*.042,tag,plain,6);
     art.mark(key,x,h*.421,z+1.017*r,2.574*r,.295*h,1.017*r);
   };
   if(key==='milk'||key==='water'||key==='juice'||key==='oil'||key==='glass'){
     let [tone,cap,tag]=({milk:[milk,sea,aqua],water:[0x9bd6dc,sea,milk],juice:[0xb54950,rose,peach],oil:[0x999241,ink,shell],glass:[pine,ash,0x79a698]})[key];
     flask(-.046,.016,.043,.218,tone,cap,tag);
     flask(.043,-.026,.04,.19,tone,cap,tag)
   }else if(key==='jam'||key==='tea'||key==='salt'||key==='coffee'){
     const jar=key==='jam',brew=key==='coffee',herb=key==='tea';
     const c=jar?0x923447:herb?pine:brew?0x664334:0xabc5bf;
     const h=jar?.131:herb?.213:brew?.184:.154;
     d(0,h*.407,0,.076,h*.814,c,plain,14);
     d(0,h*.901,0,.078,h*.198,jar?0xac5948:herb?0x29584e:brew?ink:sea,plain,14);
     for(let y of [.009,h*.791,h-.006])d(0,y,0,.079,.007,herb?gold:linen,plain,14);
     art.mark(key,0,h*.429,.0776,.202,h*.537,.0776);
     d(0,h+.001,0,.062,.003,c,plain,10)
   }else if(key==='towel'||key==='socks'||key==='soap'){
     if(key==='towel'){
       for(let j=0;j<2;j++){
         let x=j?.046:-.046;
         p([x,.046,-.094],[x,.046,.091],.046,j?aqua:linen,plain,12);
         dot(x,.046,.091,.034,j?sea:wood);
         dot(x,.046,.094,.029,j?aqua:linen);
         dot(x,.046,.097,.012,j?sea:wood)
       }
       b(0,.048,-.021,.188,.096,.048,0xc3aa83);
       b(0,.048,.065,.188,.096,.009,linen);art.mark(key,0,.052,.101,.101,.045)
     }else{
       for(let j=0;j<3;j++)wrap(0,j*.048,0,.179-j*.007,.048,.129,j%2?linen:key==='soap'?0x8cb6ae:inkBlue,j%2?sage:milk);
       art.mark(key,0,.072,.0675,.112,.045)

     }
   }else if(key==='breeze'||key==='grove'||key==='orchid'){
     const c=key==='orchid'?0xc97572:key==='grove'?pine:sea;
     for(let j=0;j<4;j++){
       b(0,.024+.048*j,0,.186-j*.004,.047,.205,j%2?c:milk);
       b(0,.025+.048*j,.104,.121,.007,.003,j%2?linen:c)
     }
     b(.041,.098,0,.026,.196,.213,0xcbaa76);
     b(-.026,.191,-.057,.081,.016,.034,milk);
     art.mark(key,-.028,.102,.1061,.096,.044)
   }else if(key==='flowers'){
     for(let j=0;j<5;j++){
       const x=.056*sin(j*2.51),z=.057*cos(j*2.51),h=.219+.069*cos(j*3.1);
       p([0,.01,0],[x,h,z],.004,fern,plain,4);
       d(x,h,z,.032,.029,j%2?rose:peach,plain,7);
       d(x,h+.017,z,.012,.009,sun,plain,7);
       p([0,.069,0],[x*1.4,h*.72,z],.014,pine,plain,4)
     }
     d(0,.047,0,.055,.094,linen,plain,9);art.mark(key,0,.046,.0576,.112,.039,.0576);
     d(0,.069,0,.057,.016,clay,plain,9)
   }else if(['cake','bun','loaf','bread','berry','meal','fish'].includes(key)){
     const high=key==='cake',sweet=key==='berry'||high,food=key==='meal'||key==='fish';
     b(0,.018,0,.186,.036,.143,food?walnut:wood);
     b(0,.038,0,.175,.005,.139,linen);
     if(sweet){
       if(high){
         for(let j=0;j<3;j++) d(0,.057+.033*j,0,.064,.033,j===1?rose:milk,plain,10)
       }
       for(let j=0;j<(high?4:9);j++){
         let x=high?.033*cos(j*1.571):.054*(j%3-1),z=high?.033*sin(j*1.571):.041*(Math.floor(j/3)-1);
         d(x,high?.149:.061,z,.019,.037,j%3?0xa92c42:inkBlue,plain,7);
         d(x,high?.17:.082,z,.01,.006,leaf,plain,5)
       }
     }else if(food){
       b(0,.065,0,.168,.049,.124,key==='fish'?ash:milk);
       b(.051,.051,0,.029,.102,.146,sea);
       b(.051,.103,0,.024,.004,.054,shell);
       art.mark(key,-.013,.065,.0629,.094,.042)
     }else{
       let n=key==='loaf'?1:2;
       for(let i=0;i<n;i++){
         let z=(i-(n-1)*.5)*.061;
         p([-.071,.071,z],[.071,.071,z],n===1?.043:.031,key==='bun'?0xb46a34:0xd99951,plain,9);
         for(let x of [-.044,0,.044])b(x,n===1?.112:.101,z,.008,.005,.035,linen,plain,0,[0,.39,0])
       }
     }
   }else if(key==='postcard'){
     for(let j=0;j<3;j++){
       const x=(j-1)*.013,z=.013*j;
       b(x,.091-j*.012,z,.152,.172-j*.019,.011,linen);
       b(x,.091-j*.012,z+.006,.134,.153-j*.019,.002,0x87bbce)
     }
     dot(.045,.095,.035,.013,amber);
     f([-.053,.02,.036],[.081,.02,.036],[.025,.083,.036],[-.008,.054,.036],sea);
     b(0,.016,0,.191,.032,.104,walnut)
   }else if(key==='wood'){
     for(let i=0;i<3;i++)for(let j=0;j<3;j++)b((i-1)*.061,.019+j*.038,0,.059,.037,.191,(i+j)%2?wood:0xd59c64);
     for(let z of [-.052,.052])b(0,.059,z,.186,.118,.018,inkBlue);art.mark(key,0,.059,.0961,.093,.049)
   }else if(key==='sunscreen'){
     d(0,.092,0,.054,.184,milk,plain,12);d(0,.208,0,.047,.048,sun,plain,12);
     art.mark(key,0,.103,.055,.117,.064,.055);d(0,.036,0,.0549,.009,amber,plain,12)
   }else{
     const [c,h,trim]=({lamp:[0x203754,.23,gold],lens:[ink,.155,ash],goggles:[sea,.127,aqua],
       kit:[0x986343,.199,linen],sun:[linen,.143,walnut],shell:[0xcf9976,.124,milk]})[key];
     b(0,h/2,0,.179,h,.158,c);
     b(0,h-.02,0,.187,.04,.166,c);
     b(0,h-.041,0,.183,.005,.161,trim);
     if(key==='lamp'){
       let a=[-.055,.104,.08];
       for(let [x,y] of [[-.043,.059],[-.009,.074],[.016,.122],[.051,.101]]){
         let e=[x,y,.081];p(a,e,.002,trim,plain,4);dot(x,y,.081,.008,trim);a=e
       }
     }else if(key==='lens'){
       for(let j=0;j<3;j++)dot(0,.057,.08+.004*j,.042-j*.011,[trim,ink,sea][j])
     }else{
       b(-.042,h*.5+.0015,.001,.019,h+.003,.172,trim);
       art.mark(key,.021,h*.36,.0796,.098,.041)
     }
   }
   art.end()
 }
 // Legible silhouettes for the opposite gallery, based on the actual SKU.
 function outline(q,key){
   if((key==='kit'||key==='soap')&&typeof CounterGoods36!=='undefined'&&CounterGoods36.outline(q,key))return;
   const b=q.panel,d=q.disc,p=q.pole;
   const tray=(c=wood)=>b(0,.019,0,.448,.038,.262,c);
   const form=(x,y,z,profile,c,n=10,ax=0)=>{
      const u=tools();
      u.turn(profile,c,plain,n,u.local(0,0,0,0,0,ax));
      for(const part of u.endOfPattern().parts){
         q.primitive(part.g,x,y,z,1,1,1,part.c,plain);part.g.dispose()
      }
   };
   const mark=(x,y,z,r,c)=>p([x,y,z],[x,y,z+.009],r,c,plain,7);
   if(key==='breeze'||key==='grove'||key==='orchid'){
     const c=key==='orchid'?peach:key==='breeze'?0x87aab8:pine;
     d(0,.016,0,.192,.032,wood,plain,7);
     b(0,.565,-.179,.025,1.108,.025,gold);
     b(0,1.014,-.09,.022,.203,.194,gold);
     b(0,.526,0,.547,key==='orchid'?.71:.755,.18,c);
     for(let s of signs)b(s*.319,.748,0,.189,key==='grove'?.371:.306,.176,c,plain,0,[0,0,s*.586]);
     b(0,.495,.092,.018,.634,.01,linen);
     b(0,.871,.096,.135,.132,.016,linen,plain,0,[0,0,.785]);
     if(key==='breeze')for(let j=0;j<6;j++)b(0,.211+j*.1,.094,.55,.041,.011,milk)
   }else if(key==='lens'){
     b(0,.167,-.069,.479,.334,.28,ink);
     b(0,.34,-.093,.19,.124,.146,ash);
     mark(.03,.156,.147,.136,ink);p([.03,.156,.044],[.03,.156,.234],.12,rubber,plain,9);
     mark(.03,.156,.234,.092,ash);mark(.03,.156,.244,.074,sea)
   }else if(key==='lamp'){
     d(0,.032,0,.152,.064,walnut,plain,8);d(0,.122,0,.023,.15,gold,plain,6);
     form(0,.149,0,[[0,0],[.119,.049],[.164,.164],[.119,.279],[0,.328]],0x1c385a,12);
     p([-.14,.268,.137],[.138,.36,.136],.012,gold,plain,5);
     p([0,.454,0],[0,.518,0],.014,gold,plain,5)
   }else if(key==='shell'||key==='postcard'){
     b(0,.027,0,key==='shell'?.313:.528,.054,.254,walnut);
     if(key==='postcard'){
       b(0,.232,0,.562,.359,.027,linen);
       b(0,.27,.017,.517,.202,.011,aqua);b(0,.137,.017,.517,.093,.011,sea);
       mark(.134,.305,.027,.042,amber)
     }else{
       b(0,.281,-.063,.023,.499,.028,gold);b(0,.489,0,.019,.028,.153,gold);
       mark(0,.36,.05,.067,gold);mark(0,.175,.044,.121,peach)
     }
   }else if(key==='towel'||key==='soap'){
     let t=key==='towel',h=t?.113:.085;
     for(let i=0;i<2;i++)b(0,h*(i+.5),0,.46-i*.031,h,t?.309:.23,i?milk:sea);
     if(t)p([.02,.338,-.15],[.02,.338,.15],.11,aqua,plain,9);
     else b(0,.12,0,.071,.231,.242,linen)
   }else if(key==='tea'){
     tray();d(-.078,.175,0,.109,.286,pine,plain,10);d(-.078,.267,0,.112,.014,gold,plain,10);
     mark(-.078,.161,.11,.04,linen);d(.127,.08,0,.071,.091,milk,plain,8)
   }else if(key==='sun'){
     d(0,.024,0,.304,.048,linen,plain,11);d(0,.14,0,.149,.19,linen,plain,9);
     d(0,.093,0,.153,.063,pine,plain,9)
   }else if(key==='goggles'||key==='socks'||key==='sunscreen'){
     let mask=key==='goggles',cream=key==='sunscreen';
     for(let s of signs){
       if(mask){
         p([s*.115,.123,-.07],[s*.115,.123,.066],.122,ink,plain,8);mark(s*.115,.123,.066,.092,aqua)
       }else{
         d(s*.111,.204,0,.098,.408,s<0?cream?milk:sea:cream?aqua:pine,plain,7);
         d(s*.111,.397,-.01,.099,.048,cream?milk:amber,plain,7)
       }
     }
     if(mask)p([-.254,.000666,0],[-.241,.521,0],.028,sea,plain,5);
     else if(cream)b(.111,.436,.026,.048,.034,.154,milk);
     else for(let s of signs)p([.11*s,.077,0],[.12*s,.077,.145],.076,ink,plain,7)
   }else if(key==='juice'){
     form(0,0,0,[[0,0],[.068,0],[.076,.118],[.087,.286],[0,.286]],0xbf3e5d,12);
     d(0,.296,0,.091,.029,peach,plain,10);
     p([-.013,.283,-.03],[.041,.429,-.032],.007,milk,plain,5);
     p([.041,.429,-.032],[.101,.451,-.031],.007,milk,plain,5);
     form(-.064,.281,.031,[[0,0],[.037,.041],[.032,.072],[0,.087]],0xd92534,7)
   }else if(key==='water'||key==='milk'||key==='oil'||key==='glass'){
     const h=key==='milk'?.331:.38,c=key==='water'?aqua:key==='milk'?milk:key==='oil'?0xb8a741:pine;
     const n=key==='oil'?2:key==='glass'?3:1;
     for(let i=0;i<n;i++){
       const x=(i-(n-1)/2)*.137;
       form(x,0,0,[[.074,0],[.074,h*.72],[.033,h*.849],[.033,h],[0,h]],c,n>1?7:10);
       if(n===1)d(x,h*.41,0,.076,.098,key==='milk'?aqua:linen,plain,8);
       d(x,h*.95,0,.038,h*.1,sea,plain,6)
     }
     if(n>1)b(0,.048,0,.418,.096,.25,wood)
   }else if(key==='coffee'||key==='cake'||key==='bun'){
     d(0,.012,0,key==='bun'?.191:.205,.024,milk,plain,9);
     if(key==='coffee'){
       form(0,.024,0,[[.069,0],[.105,.067],[.112,.149]],sea);
       d(0,.161,0,.099,.01,walnut,plain,8);
       for(let s of signs)p([.094,.108+s*.046,0],[.177,.116,0],.012,sea,plain,5)
     }
     else if(key==='cake'){
       d(0,.147,0,.184,.249,milk,plain,9);d(0,.149,0,.186,.046,rose,plain,9);
       for(let i=-1;i<=1;i++)d(i*.083,.298,0,.041,.077,rose,plain,6)
     }else{
       form(0,.024,0,[[.129,0],[.154,.066],[.141,.113],[0,.145]],0xdd8832,10);
       d(0,.168,0,.104,.022,0x703847,plain,8);
       for(let i of signs)d(i*.036,.194,.008,.029,.048,ink,plain,6)
     }
   }else if(key==='bread'||key==='loaf'){
     const L=key==='bread'?.229:.271;
     form(0,0,0,[[0,L],[.084,L*.8,.11],[.087,0,.118],[.084,-L*.8,.11],[0,-L]],key==='bread'?0xe09542:wood,9,PI/2);
     for(let i=-1;i<=1;i++)b(.114*i,.157,0,.024,.008,.153,linen,plain,0,[0,.54,0])
   }else if(key==='fish'){
      b(0,.02,0,.535,.04,.291,0x1c4b55);b(0,.044,0,.507,.024,.267,0xc1e2e6);
      form(.036,.039,.017,[[0,.198],[.032,.168],[.061,.091],[.056,-.089],[.011,-.188]],0x6a999b,9,PI*.5);
      mark(.168,.118,.067,.011,ink);mark(-.146,.107,-.066,.061,amber);
      for(const s of signs)q.face([-.149,.091,.023],[-.239,.096+s*.051,.005],[-.203,.098,.017],[-.161,.084,.026],sea)
   }else if(key==='berry'){
      b(0,.029,0,.375,.058,.252,sea);
      for(const i of [-1,0,1]){
         form(i*.115,.048,0,[[.032,0],[.057,.057],[0,.105]],0xc3243e,7);
         d(i*.115,.143,0,.028,.016,leaf,plain,6)
      }
   }else if(key==='meal'){
      b(0,.039,0,.481,.078,.296,0x392320);
      b(-.112,.091,0,.211,.056,.268,milk);
      b(.105,.089,.062,.167,.043,.134,0xcf6647);
      b(.105,.092,-.079,.139,.056,.088,amber)
   }else if(key==='salt'){
     form(-.05,0,0,[[.071,0],[.132,.117],[.126,.143]],0x356967);
     form(-.05,.14,0,[[.121,0],[.076,.031],[0,.059]],milk,8);
     p([.11,.026,.05],[.148,.065,-.09],.023,wood,plain,5)
   }else if(key==='jam'){
     d(0,.097,0,.123,.194,key==='jam'?0x8e2533:milk,plain,8);d(0,.201,0,.124,.037,key==='jam'?clay:sea,plain,8)
   }else if(key==='wood'){
     for(let i=0;i<3;i++)b(0,.043+.086*i,0,.41,.086,.424,i%2?wood:walnut);
     for(let s of signs)b(0,.135,s*.123,.427,.27,.031,ink)
   }else if(key==='flowers'){
     d(0,.112,0,.104,.224,linen,plain,8);
     for(let i=0;i<5;i++){
       let x=.141*sin(i*2.51),z=.139*cos(i*2.51);
       p([0,.181,0],[x,.431,z],.028,fern,plain,4);d(x,.442,z,.07,.096,i%2?rose:peach,plain,6)
     }
   }else{
     b(0,.157,0,.435,.314,.246,clay);b(0,.344,0,.161,.087,.045,walnut);
     b(0,.152,.13,.166,.05,.021,milk);b(0,.152,.13,.055,.155,.02,milk)
   }
 }
 // Unit shelf packages: the caller fits these to the measured clearance of
 // each item. Faces, seals and clasps use one vertex-coloured matte finish.
 function parcel(q,style){
    const art=CounterArt10.stage(q);q=art.m;
    const b=q.panel,d=q.disc,p=q.pole;
    const seal=(x,y,z,r,c)=>p([x,y,z],[x,y,z+.018],r,c,plain,10);
    if(style===0){
       // Paper sleeve and a pair of pull drawers.
       for(let i=0;i<2;i++){
          const y=i*.494;
          b(0,y+.247,0,.976,.494,.965,i?milk:linen);
          b(0,y+.253,.482,.898,.418,.019,i?0xeee5d9:0xd9c49e);
          b(0,y+.24,.497,.217,.051,.024,walnut);
          b(0,y+.207,.515,.151,.096,.017,gold)
       }
       for(let s of signs)b(s*.295,.496,0,.057,.991,1.001,0x946446)
    }else if(style===1){
       // Gusseted pastry bag, folded seam, die-cut handles and paper seal.
       b(0,.304,0,.987,.608,.935,0xe6c493);
       for(let j of signs){
         const a=.468*j,c=.063*j;
         q.face([-.493,.606,a],[.493,.606,a],[.437,.805,c],[-.437,.805,c],0xd5ab76);
         const u=.493*j;
         q.face([u,.607,-.468],[u,.607,.468],[.437*j,.805,.063],[.437*j,.805,-.063],wood);
         const z=j*.072;
         p([-.221,.782,z],[-.162,.964,z],.021,walnut,plain,5);
         p([-.162,.964,z],[.162,.964,z],.021,walnut,plain,5);
         p([.162,.964,z],[.221,.782,z],.021,walnut,plain,5)
       }
       b(0,.797,0,.894,.066,.178,wood);
       b(0,.344,.474,.629,.286,.019,milk);
       art.mark('bakery',0,.344,.485,.589,.252);
       b(0,.099,.469,.642,.025,.008,walnut)
    }else if(style===2){
       // Nested tea tins in a shallow wood caddy.
       b(0,.061,0,.993,.122,.838,walnut);
       for(let j of signs){
         const x=j*.228,h=j===1?.568:.848,z=j*.124;
         d(x,.122+h*.5,z,.221,h,j===1?0xd6c194:0x638d7d,plain,10);
         d(x,.11+h,z,.226,.056,gold,plain,10);
         d(x,.143+h,z,.201,.014,linen,plain,8);
         art.mark('gift',x,.143+h*.47,z+.225,.548,.223,.225)
       }
    }else if(style===3){
       // Optics case with bound corners, two catches and a folding handle.
       b(0,.421,0,.983,.842,.951,0x586672);
       b(0,.603,0,.995,.048,.975,ink);
       for(let j of signs){
         let x=.319*j;
         b(x,.617,.49,.143,.144,.053,gold);
         b(x,.641,.522,.081,.067,.02,ink);
         b(.449*j,.419,.486,.069,.837,.017,0x976340);
         b(.179*j,.904,0,.062,.128,.105,walnut)
       }
       b(0,.966,0,.42,.056,.109,walnut);
       art.mark('gift',0,.279,.478,.322,.127)
    }else if(style===4){
       // Three wrapped stacks. Offset folded edges leave a fine shadow line.
       for(let i=0;i<3;i++){
          const w=.98-i*.046,h=i*.324;
          b(0,h+.161,0,w,.322,.927,[0x5a807a,milk,0xa8bdb3][i]);
          b(0,h+.163,.467,w*.91,.027,.011,0x727065);
          for(let j of signs)b(j*.329,h+.16,.471,.027,.294,.018,linen)
       }
       b(0,.491,0,.131,.981,.979,0xcbb895);b(0,.43,.494,.384,.17,.023,milk);
       art.mark('gift',0,.43,.508,.364,.151)
    }else{
       // Wrapped gift with lid, crossed ribbon and an actual bow.
       b(0,.39,0,.946,.78,.931,0xd1b8a8);
       b(0,.794,0,.99,.138,.981,linen);
       b(0,.435,0,.097,.87,1.003,0xbb8654);
       b(0,.369,0,.957,.074,.952,0x865439);
       for(let s of signs){
         let x=s*.206;
         p([0,.868,0],[x,.965,0],.024,gold,plain,5);
         p([x,.965,0],[s*.278,.884,0],.024,gold,plain,5);
         p([s*.278,.884,0],[0,.874,0],.023,gold,plain,5)
       }
       seal(0,.423,.507,.076,milk);
       art.mark('gift',0,.423,.527,.124,.052)
    }
    art.end()
 }
 return {make,pack,outline,parcel}
})();
