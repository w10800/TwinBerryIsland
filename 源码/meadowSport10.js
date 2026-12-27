// Five playable clearings. The park owns the ground, access and the three
// LOD batches. All distances, shots and camera poses below are lot-local.
function MeadowSport10(ctx){
 const {m,far,fine:f,lot,group}=ctx;
 const {PI,sin,cos,sqrt,hypot,min,max,abs,atan2}=Math,TAU=2*PI,pair=[-1,1];
 const {plain,oak,ipe,wool,travertine:stone,brushed:metal,luminous:lit,hash}=R8;
 const v=lot.index;
 const [title,desc,z0,tint,trim,verb]=[
   ['朱鹭槌球坪','调整槌头方向与击球距离，八槌内依次穿过三道球门。',6.21,0x296f66,0xd25b40,'挥槌'],
   ['晴川绳环','从木台抛出藤绳环，按亮圈提示依次套住三根木桩。',2.57,0x37667d,0xe19b41,'抛环'],
   ['风廊飞盘','读侧风，调整出手角度和仰角，让飞盘穿过林间圆门。',6.28,0x30485c,0xe29b3f,'放飞'],
   ['赤岭投袋','让帆布沙包滑进斜板圆洞，停在板面也能得分。',2.67,0x933f36,0xd3834a,'投袋'],
   ['青藤推杆湾','绕开弧形木挡，控制收杆力度，用最少杆数依次推入三洞。',2.63,0x225c4d,0xc9844d,'推杆']
 ][v];
 const blue=0x4e9695,milk=0xf9edd7,ink=0x24383c,ash=0xc5a481,reed=0x896046,gold=0xd5ae6a,glow=0xffdf9e;
 const large=lot.w>24;
 const gate=[[1,2.42],[-1,-1.38],[.65,-5.69]];
 const pegs=[[-1.05,-1.65],[.09,-2.86],[1.12,-1.98]];
 const hoops=[[-3.18,-4.802,1.84],[.25,-6.71,2.59],[3.25,-4.773,2.035]];
 const holes=[[-1.86,-1.68],[.63,-3.453],[2.52,-1.013]];
 const board={x:.44,z:-2.535,w:1.754,d:2.83,h:.51,slope:.219,hole:-3.19,r:.265};
 const deckY=z=>board.h-(z-board.z)*board.slope;
 const targets=[gate,pegs,hoops,[[board.x,board.hole]],holes][v];
 const routes=[],views=[];
 const lerp=(a,b,t)=>a+(b-a)*t,limit=(a,x,b)=>max(a,min(x,b));
 function ring(M,x,y,z,r,w,c,mat=plain,n=36,s=1){
   function q(j,d){return [x+sin(TAU*j/n)*d,y,z+cos(TAU*j/n)*d*s]}
   for(let j=0;j<n;j++)M.face(q(j,r-w),q(j,r),q(j+1,r),q(j+1,r-w),c,mat)
 }
 function border(M,p,q,w,h,c,mat=plain){
   const a=atan2(q[0]-p[0],q[1]-p[1]),u=w*.5*cos(a),t=w*.5*sin(a);
   M.face([p[0]+u,h,p[1]-t],[p[0]-u,h,p[1]+t],[q[0]-u,h,q[1]+t],[q[0]+u,h,q[1]-t],c,mat)
 }
 function span(p,q,w,lo,hi,kind='wall'){
   const x=q[0]-p[0],z=q[1]-p[1];
   ctx.box((p[0]+q[0])/2,(p[1]+q[1])/2,w,hypot(x,z)+.012,lo,hi,kind,atan2(x,z))
 }
 function light(x,z,h=.81){
   ctx.box(x,z,.214,.214,0,h,'post');
   m.disc(x,h*.421,z,.082,h*.842,reed,ipe,8);
   m.disc(x,h-.119,z,.107,.141,glow,lit,10);
   f.disc(x,h-.044,z,.133,.086,tint,metal,14);
   f.disc(x,.064,z,.138,.128,gold,metal,12);
   for(let i=0;i<4;i++)f.disc(x,h-.188+i*.04,z,.109,.012,gold,metal,10)
 }
 function seat(x,z,w,angle,wood=ash){
   const local=(u,y,b)=>[x+cos(angle)*u+sin(angle)*b,y,z-sin(angle)*u+cos(angle)*b];
   const plank=(M,u,y,b,W,H,B,C,mat,pitch=0)=>M.panel(...local(u,y,b),W,H,B,C,mat,0,[pitch,angle,0]);
   for(let k of pair){
     plank(m,w*.39*k,.193,0,.139,.386,.54,tint,metal);
     plank(f,w*.39*k,.048,0,.177,.096,.624,ink,metal);
     plank(m,w*.39*k,.537,-.272,.093,.628,.088,tint,metal,-.145)
   }
   for(let i=-2;i<=2;i++)plank(m,0,.408,i*.123,w,.083,.112,i%2?wood:ash,oak);
   for(let i=0;i<3;i++)plank(f,0,.556+i*.119,-.294-.018*i,w,.106,.051,wood,oak,-.145);
   for(let k of pair)for(let i=-2;i<=2;i++)f.disc(...local(w*.392*k,.451,i*.123),.011,.007,gold,metal,6);
   plank(far,0,.294,0,w,.315,.588,wood,plain);
   ctx.box(x,z,w,.744,0,.853,'seat',angle)
 }
 function pennant(x,z,h,c,scale=1){
   m.pole([x,.014,z],[x,h,z],.032,ink,metal,7);
   ctx.box(x,z,.079,.079,0,h+.067,'post');
   f.disc(x,h,z,.051,.069,gold,metal,10);
   const point=(t,u)=>[x+t*.842*scale,h-.077-(1-.841*t)*u*.487*scale-.204*t,.118*scale*sin(t*7.8)+z];
   for(let i=0;i<11;i++){
     let t=i/11,b=(i+1)/11;
     m.face(point(t,0),point(b,0),point(b,1),point(t,1),i===2?milk:c,wool)
   }
   far.face(point(0,0),point(.65,0),point(.65,1),point(0,1),c,plain);
   far.panel(x,h*.5,z,.05,h,.051,ink,plain)
 }
 // Warm ash equipment stand, with turned heads and stitched leather grips.
 function malletRack(x,z){
   for(let k of pair){
     m.panel(x+k*1.182,.716,z,.114,1.432,.146,reed,oak);
     f.panel(x+k*1.182,.109,z,.194,.218,.733,tint,metal);
     f.disc(x+k*1.182,1.434,z,.095,.068,gold,metal,12)
   }
   m.panel(x,.208,z,2.571,.136,.524,ash,oak);
   m.panel(x,1.181,z,2.562,.135,.164,ash,oak);
   for(let i=0;i<5;i++){
     const u=x-.927+.469*i;
     f.pole([u,.355,z+.127],[u,1.404,z+.127],.027,ash,oak,9);
     f.disc(u,1.275,z+.127,.041,.271,i%2?trim:tint,wool,10);
     for(let j=0;j<5;j++)f.disc(u,1.209+.042*j,z+.127,.043,.008,milk,plain,9);
     f.pole([u-.184,.354,z+.127],[u+.184,.354,z+.127],.075,reed,oak,12);
     for(let k of pair)f.pole([u+.146*k,.354,z+.127],[u+.19*k,.354,z+.127],.08,k>0?gold:ink,metal,12)
   }
   far.panel(x,.687,z,2.465,1.27,.164,ash,plain);
   ctx.box(x,z,2.59,.763,0,1.473,'structure')
 }
 // Open woven shade above the spectators, with no edge across the lane.
 function awning(x,z){
   const collision=ctx.skin(.063);
   const shade=(i,j)=>[x+(i-.5)*3.12,2.841+.473*(i-.5)*(j-.5)*4+.51*(i-.5)**2+.49*(j-.5)**2,z+(j-.5)*5.534];
   for(let i=0;i<10;i++)for(let j=0;j<10;j++){
     const a=shade(i/10,j/10),b=shade(i/10,(j+1)/10),c=shade((i+1)/10,(j+1)/10),d=shade((i+1)/10,j/10);
     m.face(a,b,c,d,j===1||j===8?tint:milk,wool);collision(a,b,c,d);
     if(i===2||i===7)f.pole(a,b,.012,reed,oak,6)
   }
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)far.face(shade(i/4,j/4),shade(i/4,(j+1)/4),shade((i+1)/4,(j+1)/4),shade((i+1)/4,j/4),milk,plain);
   for(let j of [0,1])for(let i of [0,1]){
     const [X,Y,Z]=shade(i,j);
     m.pole([X,0,Z],[X,Y+.045,Z],.062,ash,oak,9);
     f.disc(X,Y+.074,Z,.078,.083,gold,metal,12);
     f.disc(X,.11,Z,.137,.221,ink,metal,12);
     ctx.box(X,Z,.16,.16,0,Y+.115,'post');
     far.panel(X,Y*.5,Z,.103,Y,.103,ash,plain);
     const edge=Array.from({length:11},(_,a)=>j?shade(i,a/10):shade(a/10,i));
     f.pipe(edge,.028,reed,ipe,6,12);
   }
 }
 function emblem(x,z,r,c,n=6){
   ring(f,x,.021,z,r,.031,c);
   ring(f,x,.022,z,r-.064,.014,gold);
   for(let j=0;j<n;j++){
     const pt=(a,s)=>[x+sin(TAU*(j+a)/n)*s*r,.017,z+cos(TAU*(j+a)/n)*s*r];
     for(let k of pair)f.face(pt(0,.084),pt(.369*k,.321),pt(0,.763),pt(0,.389),k<0?c:gold,plain)
   }
 }
 function croquet(){
   const colors=[trim,tint,0x455384];
   for(let k of pair){
     border(m,[k*6.576,-7.95],[k*6.576,7.57],.044,.012,milk);
     border(m,[-6.592,k<0?-7.95:7.57],[6.592,k<0?-7.95:7.57],.044,.012,milk);
     for(let j=0;j<7;j++)border(f,[6.271*k,j*2-6],[6.638*k,j*2-6],.051,.015,milk);
     pennant(6.571*k,-7.95,1.433,colors[+(k>0)],.591)
   }
   for(let [i,[x,z]] of gate.entries()){
     const path=[];
     for(let k of pair){
       const u=x+k*.538;
       m.disc(u,.412,z,.036,.824,milk,metal,10);
       f.disc(u,.128,z,.043,.255,colors[i],metal,10);
       ctx.box(u,z,.09,.09,0,.891,'post');
       far.panel(u,.432,z,.076,.864,.077,milk,plain)
     }
     for(let j=0;j<=16;j++)path.push([x+.538*cos(j*PI/16),.814+.246*sin(j*PI/16),z]);
     m.pipe(path,.046,colors[i],metal,7,17);
     far.panel(x,.955,z,1.141,.121,.105,colors[i],plain);
     ctx.box(x,z,1.13,.092,.779,1.112,'rail');
     ring(f,x,.016,z,.849,.041,colors[i],plain,36,.52);
     for(let k=0;k<=i;k++)f.disc(x+(k-.5*i)*.139,.019,z+.279,.041,.031,milk,plain,12)
   }
   awning(9.922,-.451);
   for(let i of pair){
     const x=-9.398+i*.527;
     for(let j=0;j<3;j++){
       const z=1.413+j*.218;
       f.bulb(x,.181,z,.101,.101,.101,[trim,blue,milk][j],plain);
       ring(f,x,.193,z,.105,.014,i>0?gold:tint)
     }
     m.panel(x,.048,1.626,.426,.096,.772,reed,ipe);
     for(let k of pair)f.panel(x+k*.173,.107,1.626,.047,.096,.733,gold,metal);
     ctx.box(x,1.626,.421,.785,0,.292,'wall')
   }
   malletRack(-9.398,.63);seat(9.922,-.451,3.592,-PI/2);
   for(let k of pair)light(k*7.601,5.636,1.256)
 }
 function quoits(){
   // Three stepped cork islands with tapered brass-capped pegs.
   for(let [i,[x,z]] of pegs.entries()){
     const col=[trim,blue,0xb45244][i];
     m.disc(x,.059,z,.666,.118,reed,ipe,24);
     m.disc(x,.127,z,.628,.018,ash,oak,24);
     ctx.box(x,z,1.19,1.194,0,.136,'slab');
     ring(m,x,.139,z,.582,.036,col,plain,24);
     ring(f,x,.142,z,.435,.018,milk);
     for(let j=0;j<=i;j++)f.disc(x+(j-i*.5)*.112,.145,z+.254,.039,.009,col,plain,9);
     m.disc(x,.457,z,.053,.687,col,metal,12);
     ctx.box(x,z,.127,.127,.13,.809,'post');
     f.disc(x,.206,z,.092,.131,gold,metal,16);
     for(let j=0;j<=i;j++)f.disc(x,.702-j*.082,z,.058,.036,milk,plain,12);
     f.disc(x,.788,z,.055,.032,gold,metal,14);
     far.disc(x,.064,z,.656,.13,ash,plain,10);far.panel(x,.47,z,.109,.677,.11,col,plain)
   }
   for(let k of pair){
     for(let j=0;j<3;j++)ring(f,k*3.782,.022,-2.17,.568+.154*j,.047,j===1?milk:tint);
     light(k*3.796,-2.166,1.02)
   }
   const x=-4.739,z=1.75;
   for(let k of pair){
     m.panel(x+k*.947,.77,z,.131,1.54,.174,ash,oak);
     f.panel(x+k*.947,.092,z,.206,.184,.851,ink,metal)
   }
   m.panel(x,1.465,z,2.164,.167,.174,tint,oak);
   for(let j=0;j<3;j++){
     const a=x-.643+j*.643;
     f.pole([a,1.292,z],[a,1.304,z+.35],.036,gold,metal,8);
     for(let l=0;l<3;l++)f.hoop(a,1.069,z+.1+.061*l,.215,.026,[trim,milk,blue][(l+j)%3],wool,'z',24)
   }
   ctx.box(x,z,2.181,.879,0,1.562);far.panel(x,1.06,z,2.098,.97,.15,tint,plain);
   seat(4.711,1.161,2.62,-1.955,0xc79968);
   // Concentric nautical inlay worn around a single capstan.
   for(let i=0;i<3;i++)ring(m,.05,.006+.005*i,-2.264,2.91+.157*i,.047,i===1?milk:tint,plain,52,.576);
   for(let j=0;j<24;j++){
     const a=TAU*j/24,p=r=>[.05+cos(a)*r,-2.264+sin(a)*r*.576];
     border(f,p(3.291),p(j%3===0?3.67:3.446),j%3===0?.052:.026,.019,j%3===0?gold:tint)
   }
   for(let k of pair)emblem(k*2.497,1.011,.601,tint,8);
   const u=4.774,w=-2.939;
   m.disc(u,.356,w,.317,.712,reed,oak,18);
   for(let j=0;j<7;j++)f.hoop(u,.182+.059*j,w,.322,.03,j===1?trim:ash,wool,'y',21);
   m.disc(u,.749,w,.401,.108,tint,metal,24);
   for(let i=0;i<3;i++)f.hoop(u,.842+.054*i,w,.214,.026,i===2?trim:milk,wool,'y',25);
   ctx.box(u,w,.761,.761,0,.99,'post');far.disc(u,.389,w,.36,.778,reed,plain,9)
 }
 function discField(){
   for(let [j,[x,z,y]] of hoops.entries()){
     const c=[0xc4763c,tint,blue][j];
     for(let k of pair){
       const u=x+k*1.013;
       m.pole([u,.074,z],[u,y,z],.064,reed,oak,8);
       m.disc(u,.093,z,.212,.186,ink,metal,12);
       ctx.box(u,z,.202,.23,0,y+.13,'post');
       f.disc(u,.271,z,.079,.19,gold,metal,12);
       far.panel(u,y/2,z,.104,y,.115,reed,plain)
     }
     // A radial laminated hoop and alternating coloured bindings. A single
     // closed tube is intentionally avoided at medium distance.
     function p(i,r,d){return [x+r*sin(i*TAU/36),y+r*cos(i*TAU/36),z+d]}
     for(let i=0;i<36;i++){
       const s=i%9<2?milk:c;
       for(let k of pair)m.face(p(i,1.062,k*.057),p(i+1,1.062,k*.057),p(i+1,.911,k*.057),p(i,.911,k*.057),s,metal);
       for(let r of [.911,1.062])m.face(p(i,r,.057),p(i+1,r,.057),p(i+1,r,-.057),p(i,r,-.057),s,metal);
       if(i%3===0)far.face(p(i,1.101,0),p(i+3,1.101,0),p(i+3,.86,0),p(i,.86,0),s,plain)
     }
     f.hoop(x,y,z+.061,.958,.014,glow,lit,'z',40);
     f.hoop(x,y,z+.061,1.029,.009,gold,metal,'z',40);
     // Woven catching pocket tapers gently behind each hoop. Its lip and
     // sag are the same reference used by the flight solver below.
     function pocket(a,d){
       const r=.924-.62*d;
       return [x+r*sin(a),y+r*cos(a)-.493*d,z-.044-.978*d]
     }
     for(let i=0;i<18;i++)for(let k of pair){
       const a=i*TAU/18;
       for(let j=0;j<4;j++)f.pole(pocket(a+k*.62*j/4,j/4),pocket(a+k*.62*(j+1)/4,(j+1)/4),.008,milk,wool,4)
     }
     f.hoop(x,y-.493,z-1.022,.305,.021,reed,oak,'z',20);
     ctx.box(x,z,2.116,.123,y-1.08,y+1.08,'rail');
     ctx.box(x,z-.552,1.872,1.042,y-1.005,y+.72,'rail');
     ring(f,x,.011,z,1.472,.054,c,plain,36,.464);
     for(let k of pair)for(let s of pair){
       const u=x+k*1.013;
       m.pole([u,.069,z+s*.671],[u,y*.816,z],.043,ash,oak,6);
       f.disc(u,.075,z+s*.671,.126,.151,ink,metal,8);
       ctx.box(u,z+s*.313,.179,.835,0,y*.764,'post')
     }
     for(let i=0;i<=j;i++)f.disc(x+(i-.5*j)*.147,.025,z+.421,.057,.022,milk,plain,10)
   }
   // Asymmetric wind vane with a striped tapered sleeve.
   const x=-7.882,z=-2.9,y=3.12;
   m.disc(x,y/2,z,.046,y,0x91a3a7,metal,10);
   ctx.box(x,z,.166,.172,0,y+.22,'post');
   far.panel(x,y/2,z,.101,y,.101,tint,plain);
   for(let i=0;i<3;i++)for(let j=0;j<5;j++){
     const q=(k,a)=>[x-.219*k,y+.199*cos(a*PI/5)*(1-.089*k)-.006*k*k,z+.199*sin(a*PI/5)*(1-.089*k)];
     // The near sleeve is the fifth movable object; the mast is static.
     far.face(q(i*2,j*2),q(i*2+2,j*2),q(i*2+2,j*2+2),q(i*2,j*2+2),trim,plain)
   }
   // Feather motifs indicate disc release and three possible lanes.
   for(let [x,z] of hoops){
     for(let n=0;n<8;n++){
       const t=.191+n*.087,u=t*x,w=lerp(z0,z,t),a=atan2(x,z0-z);
       for(let k of pair)border(f,[u,w],[u-.214*sin(a)+k*.174*cos(a),w+.214*cos(a)+k*.174*sin(a)],.036,.018,n%2?milk:blue)
     }
   }
   for(let k of pair)m.pole([-6.73+k*1.471,.092,2.156],[-6.73+k*1.471,1.209,2.156],.082,ash,oak,8);
   m.panel(-6.73,.826,2.156,3.276,.142,.706,tint,metal);
   for(let i=0;i<7;i++)for(let j=0;j<3;j++){
     const x=-7.927+i*.396,y=.925+j*.056;
     f.disc(x,y,2.156,.174,.052,[trim,blue,milk][(i+j)%3],plain,16);
     if(j===2)ring(f,x,y+.028,2.156,.135,.012,tint,plain,14)
   }
   ctx.box(-6.73,2.156,3.296,.721,0,1.24,'structure');
   far.panel(-6.73,.849,2.156,3.274,.273,.719,tint,plain);
   seat(8.718,1.274,4.027,-1.53,0x867463);
   for(let i=0;i<3;i++)light(6.923,-4.111+i*1.413,.954+.218*i);
   for(let i=0;i<=5;i++)for(let k of pair){
     border(f,[k*4.511,-4.037+i*1.81],[k*4.925,-4.037+i*1.81],.052,.013,milk)
   }
 }
 function bags(){
   // The board is an annulus with a genuinely open hole. Join concentric
   // vertices to the four edges, including one vertex per exact corner.
   const B=board,skin=ctx.skin(.087),angles=[];
   for(let i=0;i<44;i++)angles.push(i*TAU/44);
   for(let k of pair)for(let s of pair)angles.push(wrap(atan2(B.z+s*B.d/2-B.hole,k*B.w/2),TAU));
   angles.sort((a,b)=>a-b);
   function q(a,r){
     const c=cos(a),s=sin(a),d=r||min(B.w/(2*max(.0001,abs(c))),(B.z-B.hole+Math.sign(s)*B.d/2)/(s||.0001));
     const z=B.hole+d*s;return [B.x+d*c,deckY(z),z]
   }
   const shift=(p,h)=>[p[0],p[1]+h,p[2]];
   for(let i=0;i<angles.length;i++){
     const a=angles[i],b=angles[(i+1)%angles.length],A=q(a,0),D=q(b,0),C=q(b,B.r),E=q(a,B.r);
     m.face(A,D,C,E,ash,oak);skin(A,D,C,E);
     m.face(A,D,shift(D,-.087),shift(A,-.087),tint,ipe);
     m.face(E,C,shift(C,-.087),shift(E,-.087),gold,metal);
     f.face(shift(A,-.087),shift(D,-.087),shift(C,-.087),shift(E,-.087),reed,oak);
     for(let [r,t,c] of [[B.r,.038,milk],[B.r+.045,.077,tint],[B.r+.135,.016,gold]]){
       f.face(shift(q(a,r),.003),shift(q(b,r),.003),shift(q(b,r+t),.003),shift(q(a,r+t),.003),c,plain)
     }
   }
   for(let k of pair){
     const x=B.x+.691*k;
     for(let s of pair){
       let z=B.z+s*1.233,h=deckY(z)-.065;
       m.panel(x,h/2,z,.115,h,.134,tint,oak);ctx.box(x,z,.147,.148,0,h,'post')
     }
     const v=(u,d)=>[u,deckY(d)+.006,d];
     m.face(v(B.x+k*.835,-1.158),v(B.x+k*.694,-1.158),v(B.x+k*.045,-2.501),v(B.x+k*.146,-2.501),tint,plain);
     for(let j=0;j<6;j++){
       const a=-1.217-.179*j,u=.367-.052*j;
       f.face(v(B.x+k*(u-.106),a),v(B.x+k*u,a),v(B.x+k*(u-.019),a-.063),v(B.x+k*(u-.121),a-.063),milk,plain)
     }
   }
   far.panel(B.x,B.h-.044,B.z,B.w,.118,B.d,tint,plain,0,[Math.atan(B.slope),0,0]);
   const x=4.128,z=1.331;
   m.panel(x,.392,z,1.775,.259,1.074,reed,oak);
   for(let s of pair)for(let k of pair)f.panel(x+k*.724,.178,z+s*.421,.099,.356,.113,tint,metal);
   for(let i=0;i<5;i++)for(let j=0;j<2;j++){
     const X=x+(i-2)*.301,Z=z+(j-.5)*.35;
     f.panel(X,.588,Z,.268,.137,.284,(i+j)%2?tint:0x47867e,wool,.057,[0,sin(i+j)*.12,0]);
     f.panel(X,.656,Z,.154,.007,.036,milk,wool)
   }
   ctx.box(x,z,1.777,1.076,0,.667,'structure');far.panel(x,.29,z,1.785,.577,1.08,reed,plain);
   for(let k of pair){
     for(let i=0;i<6;i++)border(f,[k*2.002,.521*i-.336],[k*2.315,.521*i-.336],.035,.014,i%2?milk:tint);
     emblem(k*2.397,3.286,.52,k===1?tint:trim,5)
   }
   // Inlaid woven runners behind the board, not a new ground plane.
   for(let j=0;j<7;j++)border(f,[-1.037,-4.33-j*.076],[1.926,-4.33-j*.076],.051,.023,j%2?trim:milk);
   for(let i=0;i<3;i++){
     const u=-5.717+i*.833,w=-2.586-.238*i;
     m.disc(u,.132,w,.399,.264,reed,oak,14);
     m.disc(u,.286,w,.397,.051,ash,oak,14);
     for(let k=0;k<3;k++)f.panel(u,.364+.105*k,w,.259,.112,.246,k%2?blue:trim,wool,.049,[0,.281*k,0]);
     ctx.box(u,w,.756,.759,0,.655,'structure')
   }
   seat(-4.869,.57,3.078,1.34,0xac7158);pennant(-1.682,-3.427,1.947,tint,.813);
   light(2.651,-3.64);light(-3.191,2.556)
 }
 const bumpers=[[-.376,1.019,.337],[-.776,-2.171,.382],[1.862,-2.938,.382]];
 function putting(){
   const N=64;
   function outline(i,delta){
     const a=i*TAU/N,k=1+.121*sin(3*a)-.081*cos(2*a);
     return [(4.042*k+delta)*cos(a),-.848+(3.62*k+delta)*sin(a)]
   }
   // A narrow natural scalloped fringe follows the green, leaving the
   // southern approach at grade. The grass itself belongs to the park.
   for(let i=0;i<N;i++){
     const a=outline(i,0),b=outline(i+1,0),p=outline(i,.168),q=outline(i+1,.168);
     const at=(P,y)=>[P[0],y,P[1]];
     if(max(a[1],b[1])>2.53&&min(abs(a[0]),abs(b[0]))<2.293)continue;
     m.face(at(a,.075),at(b,.075),at(q,.075),at(p,.075),i%2?0x82a56e:0x75975e,plain);
     m.face(at(a,0),at(b,0),at(b,.075),at(a,.075),reed,oak);
     m.face(at(p,0),at(q,0),at(q,.075),at(p,.075),reed,oak);
     span(a,b,.285,0,.075,'slab');
     if(i%3===0){
       for(let j=0;j<13;j++){
         const t=j/13,X=lerp(p[0],q[0],t),Z=lerp(p[1],q[1],t);
         const k=.041+.125*hash(i,j),d=.064*sin(j*2.4);
         f.face([X-.018,.056,Z],[X+.018,.056,Z],[X+d,.084+k,Z+.037],[X+d*.45,.071+k*.676,Z+.01],j%2?0x86a659:0x6c914f,plain)
       }
     }
   }
   for(let [i,[x,z]] of holes.entries()){
     ring(m,x,.017,z,.219,.217,ink,plain,24);
     ring(f,x,.024,z,.244,.031,milk);
     ring(f,x,.019,z,.712,.023,[tint,trim,gold][i]);
     pennant(x,z-.443,1.112+i*.173,[tint,trim,blue][i],.496);
     for(let j=0;j<=i;j++)f.disc(x+(j-i*.5)*.092,.018,z-.329,.029,.016,milk,plain,8)
   }
   for(let [x,z,r] of bumpers){
     m.disc(x,.143,z,r,.286,reed,oak,24);
     m.disc(x,.286,z,r+.003,.067,trim,metal,24);
     f.disc(x,.335,z,r*.896,.039,ash,oak,20);
     for(let i=0;i<4;i++)ring(f,x,.357,z,r*(.216+i*.176),.012,reed);
     ctx.box(x,z,1.82*r,1.82*r,0,.356,'wall');
     far.disc(x,.168,z,r,.336,reed,plain,10)
   }
   // Five laminated putters under a curved bronzed rail.
   const x=-5.722,z=-3.216;
   for(let k of pair)m.panel(x+k*1.082,.652,z,.111,1.304,.236,reed,oak);
   f.pipe([[x-1.111,1.179,z],[x,1.35,z],[x+1.111,1.179,z]],.099,tint,metal,8,13);
   m.panel(x,.145,z,2.363,.149,.681,ash,oak);
   for(let j=0;j<5;j++){
     const u=x+(j-2)*.397;
     f.pole([u,.267,z+.213],[u+.136,1.26,z+.121],.023,0xa9bcb6,metal,8);
     f.pole([u+.103,1.019,z+.151],[u+.138,1.266,z+.12],.041,tint,plain,8);
     f.panel(u,.265,z+.221,.208,.107,.141,gold,metal,.029)
   }
   ctx.box(x,z,2.383,.714,0,1.444,'structure');
   far.panel(x,.631,z,2.342,1.261,.163,reed,plain);
   seat(-6.246,.281,2.738,1.667);
   for(let i=0;i<3;i++)light(5.934+.297*sin(i),-1.617+i*1.469,.642+.184*i)
 }
 function wrap(x,n){return (x%n+n)%n}
 [croquet,quoits,discField,bags,putting][v]();
 // Recessed starting mark. No raised object or collision in the entry.
 ring(m,0,.011,z0,.503,.061,tint,plain,30);ring(f,0,.012,z0,.384,.026,milk);
 for(let k of pair)border(f,[k*.61,z0],[k*1.358,z0],.054,.012,tint);
 // Each live piece is one local mesh using a shared R8 finish. The motion
 // guide is rewritten on aim changes; nothing ticks outside a Trips session.
 function piece(name,mat,paint){
   const g=new T.BufferGeometry(),o=new T.Mesh(g,mat);
   o.name=title+' · '+name;o.visible=false;group.add(o);
   const xyz=[],rgb=[],ix=[],tone=new T.Color();
   function face(a,b,c,d,col){
     const i=xyz.length/3;tone.set(col);
     for(let p of [a,b,c,d]){xyz.push(...p);rgb.push(tone.r,tone.g,tone.b)}
     ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   function turn(profile,n=28){
     const p=(a,q)=>[sin(a)*q[0],q[1],cos(a)*q[0]];
     for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
       const a=i*TAU/n,b=(i+1)*TAU/n,P=profile[j-1],Q=profile[j];
       face(p(a,P),p(b,P),p(b,Q),p(a,Q),Q[2])
     }
   }
   function tube(a,b,r,c,n=10){
     const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A).normalize();
     const u=new T.Vector3().crossVectors(d,abs(d.y)<.8?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize();
     const w=new T.Vector3().crossVectors(d,u);
     const p=(i,o,k=r)=>o.map((q,j)=>q+k*(u.getComponent(j)*cos(i*TAU/n)+w.getComponent(j)*sin(i*TAU/n)));
     for(let j=0;j<n;j++){
       face(p(j,a),p(j+1,a),p(j+1,b),p(j,b),c);
       face(p(j+1,a),p(j,a),a,a,c);face(p(j,b),p(j+1,b),b,b,c)
     }
   }
   paint(face,turn,tube);
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();o.position.y=.125;return o
 }
 const ball=v===0?.084:.065;
 const object=piece(['木球','绳环','飞盘','软袋','果岭球'][v],v===3||v===1?wool:plain,(face,turn)=>{
   if(v===0||v===4){
     const a=[];
     for(let i=0;i<=16;i++){
       const t=(i/16-.5)*PI;
       a.push([max(.0005,ball*cos(t)),ball*sin(t),i===8||i===9?(v?trim:milk):v?milk:trim])
     }
     turn(a,22)
   }else if(v===1){
     const q=(i,j)=>{
       const a=TAU*i/64,b=TAU*j/10,r=.211+.028*cos(b);
       return [r*cos(a),.028*sin(b),r*sin(a)]
     };
     for(let i=0;i<64;i++)for(let j=0;j<10;j++)face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),i%16<4?tint:(i+j)%3===0?gold:milk)
   }else if(v===2){
     turn([[.002,-.009],[.116,-.009,tint],[.136,-.021,trim],[.149,-.018,trim],[.15,-.001,trim],[.14,.015,milk],[.128,.018,trim],[.116,.021,tint],[.107,.022,trim],[.036,.029,trim],[.002,.029,milk]],32)
   }else{
     const q=(i,j,k)=>{
       const a=i*.25-1,b=j*.25-1,c=(1-a*a)*(1-b*b);
       return [.113*a*(1-.108*b*b),k*(.008+.046*c),.113*b*(1-.108*a*a)]
     };
     for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let k of pair){
       face(q(i,j,k),q(i+1,j,k),q(i+1,j+1,k),q(i,j+1,k),i===2?milk:trim);
       if(!j){
         const l=k>0?8:0;
         face(q(i,l,1),q(i+1,l,1),q(i+1,l,-1),q(i,l,-1),tint);
         face(q(l,i,1),q(l,i+1,1),q(l,i+1,-1),q(l,i,-1),tint)
       }
     }
   }
 });
 const vane=v===2?piece('随风风袋',wool,face=>{
   for(let i=0;i<7;i++)for(let j=0;j<10;j++){
     const q=(k,a)=>[-.219*k,.199*cos(a*PI/5)*(1-.089*k)-.006*k*k,.199*sin(a*PI/5)*(1-.089*k)];
     face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),i%2?milk:trim)
   }
 }):null;
 if(vane){vane.position.set(-7.882,3.12,-2.9);vane.visible=true}
 const rolling=v===0||v===4;
 const club=rolling?piece(v?'推杆':'槌杆',metal,(face,turn,tube)=>{
   tube([0,.009,0],[.245,.91,.023],.015,v?0xa3bcc3:reed,9);
   tube([.192,.712,.019],[.264,.977,.024],.027,tint,10);
   for(let i=0;i<5;i++)tube([.195+.014*i,.725+i*.051,.019],[.197+.014*i,.734+i*.051,.019],.028,gold,8);
   if(!v){
     tube([0,0,-.148],[0,0,.148],.067,ash,16);
     for(let k of pair)tube([0,0,k*.127],[0,0,k*.152],.07,trim,14)
   }else{
     tube([-.117,0,0],[.096,0,0],.039,ink,10);
     tube([-.077,.005,.018],[.074,.005,.018],.035,0x91a3a7,8)
   }
 }):null;
 const shadow=piece('接触影',plain,(face,turn)=>turn([[.001,0],[1,0,0x314639]],24));
 const focus=piece('目标',lit,(face,turn)=>{
   turn([[.915,0],[1,0,glow]],38);
   for(let j=0;j<3;j++){
     const y=.71+j*.079;
     face([-.085,y+.046,0],[0,y-.031,0],[.085,y+.046,0],[0,y,0],glow)
   }
 });
 const guide=piece('方向与落点',lit,(face)=>{
   for(let i=0;i<18;i++)face([0,0,0],[0,0,0],[0,0,0],[0,0,0],i%3?0xffefcf:0xc0fff5)
 });
 guide.position.y=0;guide.frustumCulled=false;
 const dots=guide.geometry.attributes.position;dots.setUsage(T.DynamicDrawUsage);
 // A single simulation drives the camera, moving piece and scoring. Rolling
 // shots integrate rolling resistance; thrown pieces cross planes at a
 // substep intersection rather than relying on the display frame interval.
 const wind=[.88,-1.43,-.72,1.11,1.37,-.989];
 const tees=[[-1.1,z0],[0,z0],[1.18,z0-.19]];
 const offset=[ball,.028,.021,.055,ball][v];
 const initial=[4.4,4.62,15,5.375,4.48][v];
 const unit=[.2,.14,1,.125,.16][v],limitShots=[8,6,6,5,9][v];
 const minSetting=[.4,2.38,4,3,.32][v],maxSetting=[7.6,6.44,30,6.75,7.04][v];
 const release=[ball+.019,1.241,1.378,1.175,ball+.018][v];
 const start=()=>({x:v===4?tees[0][0]:0,z:z0,power:initial,angle:0,shots:0,hits:0,points:0,round:0,phase:'aim',last:''});
 const aim=q=>q.angle*PI/180;
 const pathAt=(q,t)=>{
   const a=aim(q),disc=v===2,vy=disc?11.8*Math.tan(q.power*PI/180):v===1?3.18:3.52;
   const gravity=disc?4.9:9.81;
   const datum=v===1?.804:v===3?board.h+.055:0;
   const duration=(vy+sqrt(vy*vy+2*gravity*(release-datum)))/gravity;
   const speed=disc?11.8:q.power/duration;
   return [q.x+speed*sin(a)*t+(disc?.5*wind[q.shots%6]*t*t:0),release+vy*t-gravity*t*t*.5,q.z-speed*cos(a)*t]
 };
 function fly(q){
   const trail=[],end=(value,note)=>({trail,value,note});
   let latch=-1,pegCentre=1e4;
   let a=pathAt(q,0);
   for(let i=0;i<=280;i++){
     const b=pathAt(q,i/120);
     let [x,y,z]=b;
     if(abs(x)>lot.w/2-1.81||z< -lot.d/2+1.81){
       return end(0,'越出投区')
     }
     if(v===2){
       for(let [j,[u,w,h]] of hoops.entries())if(a[2]>w&&z<=w){
         const r=(a[2]-w)/(a[2]-z),dx=lerp(a[0],x,r)-u,dy=lerp(a[1],y,r)-h;
         if(hypot(dx,dy)<=.776){
           for(let k=0;k<=59;k++){
             const t=k/59,brake=1-(1-t)**3;
             trail.push([u+dx*(1-.962*brake),h+dy*(1-brake)-.657*t*(2-t),w-.938*brake])
           }
           return j===q.round?end(3,'穿过指定圆门'):end(1,'穿过邻门')
         }
         else if(hypot(dx,dy)<1.21||abs(abs(dx)-1.013)<.213&&dy<0){
           for(let n=0;n<120;n++){
             const h=max(offset+.017,y-4.88*(n/62)**2);
             trail.push([x,h,z+.009*n]);
             if(h===offset+.017)break
           }
           return end(0,'擦到门框')
         }
       }
     }else if(v===1){
       if(latch===-1&&a[1]>.804&&y<=.804){
         const t=(a[1]-.804)/(a[1]-y);
         for(let [j,[u,w]] of pegs.entries()){
           const d=hypot(lerp(a[0],x,t)-u,lerp(a[2],z,t)-w);
           pegCentre=min(pegCentre,d);
           if(d<=.128){latch=j;break}
           if(d<.296){
             const dx=x-u,dz=z-w,l=max(.001,hypot(dx,dz));
             for(let k=0;k<64;k++){
               const t=k/63;
               const D=d+.534*t;
               trail.push([u+dx/l*D,max(D<.768?.177:.044,.833+.416*t-1.205*t*t),w+dz/l*D])
             }
             return end(0,'撞桩弹开')
           }
         }
       }
       if(latch>=0){
         const [u,w]=pegs[latch];
         const d=hypot(x-u,z-w);
         if(d>.118){x=u+.118*(x-u)/d;z=w+.118*(z-w)/d}
         trail.push([x,max(.177,y),z]);
         if(y<.177)return latch===q.round?end(3,'套中指定桩'):end(1,'套中邻桩');
         a=b;continue
       }
       if(pegs.some(([u,w])=>hypot(x-u,z-w)<.784)&&y<.176){
         trail.push([x,.176,z]);return end(0,pegCentre<.42?'擦边未套中':'落在桩座')
       }
     }else{
       const B=board;
       if(abs(x-B.x)<B.w/2&&abs(z-B.z)<B.d/2&&y<=deckY(z)+offset&&a[1]>=deckY(a[2])+offset){
         const d0=a[1]-deckY(a[2])-offset,d1=deckY(z)+offset-y;
         x=lerp(a[0],x,d0/(d0+d1));z=lerp(a[2],z,d0/(d0+d1));
         // The fabric loses most of its speed on contact. Test the whole
         // sliding segment against the cut-out, not just the final position.
         const L=.41*(q.power/5.375)**2,X=x,Z=z;
         for(let n=0;n<=52;n++){
           const s=n/52,l=L*s*(2-s);
           x=X+sin(aim(q))*l;z=Z-cos(aim(q))*l;
           y=deckY(z)+offset;
           trail.push([x,y,z]);
           if(hypot(x-B.x,z-B.hole)<=B.r-.117){
             for(let j=1;j<=44;j++){
               const r=j/44;trail.push([lerp(x,B.x,r),max(.074,y-.69*r*r),lerp(z,B.hole,r)])
             }
             return end(3,n===0?'空心入洞':'贴板滑入')
           }
           if(abs(x-B.x)>B.w/2||abs(z-B.z)>B.d/2){
             for(let j=0;j<50;j++)trail.push([x+.007*j*sin(aim(q)),max(.074,y-.00043*j*j),z-.009*j]);
             return end(0,'滑出斜板')
           }
         }
         return end(1,'留在板上')
       }
     }
     if(y<=offset+.017){
       trail.push([x,offset+.017,z]);
       return end(0,v===2?'未穿门':v===1?'落在桩外':'未上板')
     }
     trail.push(b);a=b
   }
   return end(0,'未命中')
 }
 function roll(q){
   const putt=v===4,friction=putt?2.023:3.44;
   const speed=sqrt(2*q.power*friction),h=release,dt=1/120;
   let x=q.x,z=q.z,vx=speed*sin(aim(q)),vz=-speed*cos(aim(q));
   const trail=[[x,h,z]],goal=targets[q.round],limits=putt?[3.959,4.989,2.964]:[6.476,7.851,7.493];
   let contact=false,passed=false,miss=false;
   function result(value,note,reset=false){return {trail,value,note,x:reset?q.x:x,z:reset?q.z:z}}
   function bump(u,w,r){
     const d=hypot(x-u,z-w),R=r+ball;
     if(d>=R||d<1e-7)return;
     const nx=(x-u)/d,nz=(z-w)/d,l=nx*vx+nz*vz;
     if(l>=0)return;
     contact=true;x=u+nx*R;z=w+nz*R;vx-=1.63*l*nx;vz-=1.63*l*nz
   }
   for(let j=0;j<480;j++){
     const before=hypot(vx,vz);
     if(before<.003)break;
     const after=max(0,before-friction*dt),scale=after/before;
     const last=z,oldX=x;
     x+=vx*dt*(1+scale)*.5;z+=vz*dt*(1+scale)*.5;vx*=scale;vz*=scale;
     if(putt){
       for(let b of bumpers)bump(...b);
       for(let [u,w] of holes)bump(u,w-.443,.032);
       const d=hypot(x-goal[0],z-goal[1]);
       if(d<.177&&after<1.627){
         for(let i=0;i<21;i++){
           const t=i/20;
           trail.push([lerp(x,goal[0],t),h-.069*t*t,lerp(z,goal[1],t)])
         }
         return result(3,contact?'借力进洞':'进洞')
       }
       if(d<.177)miss=true
     }else{
       for(let [u,w] of gate)for(let k of pair)bump(u+k*.538,w,.039);
       if(last>goal[1]&&z<=goal[1]&&abs(lerp(oldX,x,(last-goal[1])/(last-z))-goal[0])<.411)passed=true
     }
     // Check the same scalloped edge used to construct the green.
     const phi=putt?atan2((z+.848)/3.62,x/4.042):0;
     const outside=putt&&z<2.49&&hypot(x/4.042,(z+.848)/3.62)>1+.121*sin(3*phi)-.081*cos(2*phi);
     if(outside||abs(x)>limits[0]||z< -limits[1]||z>limits[2]){
       if(passed){[x,,z]=trail[trail.length-1];return result(3,'过门 · 在界内续打')}
       return result(0,'出界 · 原位重打',true)
     }
     trail.push([x,h,z]);
     // Record a clean gate and allow a short run-out. Each subsequent
     // gate must be earned with a new stroke, even with a powerful swing.
     if(passed&&z<goal[1]-.731)return result(3,'穿门成功')
   }
   if(passed)return result(3,'穿门成功');
   if(!putt&&z<=goal[1]+.123)return result(0,'错过门线 · 原位重打',true);
   return result(0,miss?'球速太快，轻一点':contact?'反弹 · 继续击球':'未到目标 · 继续击球')
 }
 // The nine controls per player fit the room's existing numeric keys.
 // Each field carries both seats' controls for the corresponding stroke,
 // never a rounded world position. A late join can replay a gate, rebound
 // or missed putt with exactly the same local physics.
 const lanes=['a','b','c','d','f','k','p','q','s'],factor=v===2?1:200,base=1000000;
 const code=({angle,power})=>(angle+180)*2000+Math.round(power*factor);
 const controls=n=>{
    if(!Number.isInteger(n)||n<=0||n>=base)return null;
    const angle=Math.floor(n/2000)-180,power=n%2000/factor;
    if(rolling?(angle< -180||angle>=180||angle%2!==0):abs(angle)>(v===2?26:25))return null;
    if(power<minSetting||power>maxSetting)return null;
    return {angle,power}
 };
 const commandOf=p=>{
    if(!Number.isInteger(p.angle)||!Number.isFinite(p.power)||p.power<minSetting||p.power>maxSetting)return null;
    const command=controls(code(p));
    return command&&command.angle===p.angle&&abs(command.power-p.power)<.0000051?command:null
 };
 const phases=['aim','play','result','end'];
 function settle(a,r){
    a.phase='result';a.points+=r.value;a.shots++;
    if(r.value===3)a.hits++;
    a.last=r.note+(r.value?' +'+r.value:'');
    if(rolling){a.x=r.x;a.z=r.z}
 }
 function next(a,r){
    if(a.shots>=limitShots||rolling&&a.hits===3){a.phase='end';return}
    a.round=rolling?a.hits:v===3?0:a.shots%3;
    if(v===3)a.x=[0,-.77,1.43,-1.33,.92][a.shots];
    if(v===4&&r.value)[a.x,a.z]=tees[a.round];
    if(!rolling||r.value){a.angle=0;a.power=initial}
    a.phase='aim'
 }
 const fire=a=>rolling?roll(a):fly(a);
 const court=Number(lot.code.slice(1));
 const spare=rolling?object.clone():null,spareShade=rolling?shadow.clone():null;
 if(spare){
    spare.material=plain.clone();spare.material.vertexColors=false;
    spare.material.color.set(0x1989bd);spare.name=title+' · 待击球';
    group.add(spare,spareShade)
 }
 let series=0;
 function serial(seat){
    series=max(series+1,Math.floor(Trips.clock()*1000));
    return series*2+seat+1
 }
 function session(invite=null){
   let me=state.seat===1?1:0,other=1-me;
   if(invite&&!meadowSportOffer10(invite,lot))return false;
   let host=invite?other:me,turn=host,dual=!!invite,linked=false;
   let link=invite?serial(me):0,cycle=invite?.cycle||0,seq=0,lastSeq=-1,lastSeen=0;
   let records=[[],[]],players=[start(),start()],votes=[false,false];
   let q=players[turn],shot=null,time=0,lastText='',pending=0,held=0,wasKey='';
   let sent=false,lastFrame='',offline=false;
   const count=()=>records[0].length+records[1].length;
   const idle=()=>!dual||linked&&turn===me&&!sent&&!offline;
   const label=()=>['球门','木桩','圆门','斜板','球洞'][v];
   const mark=()=>targets[min(q.round,targets.length-1)];
   const setFocus=()=>{
     const [x,z,h]=mark(),r=[.803,.723,1.184,.323,.367][v];
     focus.position.set(x,[.036,.028,h,deckY(z)+.018,.036][v],z+(v===2?.062:0));
     focus.scale.setScalar(r);
     focus.rotation.x=v===2?PI*.5:v===3?Math.atan(board.slope):0;
     focus.visible=true;
     if(vane)vane.rotation.y=wind[q.shots]>0?PI:0
   };
   function pitch(p,t){
     const [x,y,z]=p;object.position.set(x,y,z);object.visible=true;
     const a=aim(q);
     if(rolling)object.rotation.set(-t*16,-a,0,'YXZ');
     else if(v===1)object.rotation.set(sin(t*9)*.069,t*8,.067*cos(7*t));
     else if(v===2)object.rotation.set(.075,t*13,.137*sin(t*4));
     else object.rotation.set(t<.64?sin(t*9.8)*.427:Math.atan(board.slope),-a,.127*sin(t*9)*max(0,1-t*1.5));
     let floor=.021;
     if(v===3&&abs(x-board.x)<board.w*.5&&abs(z-board.z)<board.d*.5&&hypot(x-board.x,z-board.hole)>board.r)floor=deckY(z)+.009;
     if(v===1&&pegs.some(([u,w])=>hypot(x-u,z-w)<.675))floor=.148;
     shadow.position.set(x,floor,z);shadow.visible=!(v===4&&y<.061);
     shadow.rotation.x=v===3&&floor>.022?Math.atan(board.slope):0;
     shadow.scale.set([.098,.202,.165,.123,.078][v],1,[.078,.174,.122,.116,.055][v])
   }
   function grip(s){
     if(!club)return;
     const a=aim(q),gap=(v===0?.259:.133)+s;
     club.position.set(q.x-sin(a)*gap,release+max(s,-s*.48)*.24,q.z+cos(a)*gap);
     club.rotation.set(s*.61,-a,0,'YXZ');club.visible=true
   }
   function gleam(){
     const p=object.position;
     const t=limit(0,1-pending/1.268,1);
     guide.visible=t<.91&&shot.value>0;
     if(!guide.visible)return;
     const n=shot.value===3?18:9;
     for(let i=0;i<18;i++){
       const r=(.237+.615*sqrt(t))*(i<n?1:0),a=TAU*i/n+t*.327;
       const x=p.x+sin(a)*r,y=p.y+.124+(.23+.09*sin(a*4))*4*t*(1-t),z=p.z+cos(a)*r;
       const d=(.058-.059*t)*(i<n?1:0);
       dots.setXYZ(i*4,x-d,y,z);dots.setXYZ(i*4+1,x,y+d*1.56,z);
       dots.setXYZ(i*4+2,x+d,y,z);dots.setXYZ(i*4+3,x,y-d*1.56,z)
     }
     dots.needsUpdate=true
   }
   function drawAim(){
     const a=aim(q);
     for(let i=0;i<18;i++){
       const progress=(i+1)/18,t=progress*(v===2?.718:.567);
       // Keep the preview inside the survey footprint even on a reverse shot.
       const d=min(progress*q.power*.836,(lot.d*.5-1.52+Math.sign(cos(a))*q.z)/max(.0001,abs(cos(a))));
       const [x,y,z]=rolling?[q.x+sin(a)*d,release,q.z-cos(a)*d]:pathAt(q,t);
       const r=i%3===2?.036:.022;
       dots.setXYZ(i*4,x-r,y,z);dots.setXYZ(i*4+1,x,y+r,z-.017);
       dots.setXYZ(i*4+2,x+r,y,z);dots.setXYZ(i*4+3,x,y-r,z+.017)
     }
     dots.needsUpdate=true;guide.visible=true;setFocus();pitch([q.x,release,q.z],0);grip(.036)
   }
   function showRest(){
     if(!spare)return;
     const idle=players[1-turn];
     const visible=dual&&linked&&idle.phase!=='end'&&(!object.visible||
       hypot(idle.x-object.position.x,idle.z-object.position.z)>ball*2.14);
     spare.visible=spareShade.visible=!!visible;
     if(visible){
        spare.position.set(idle.x,release,idle.z);
        spareShade.position.set(idle.x,.021,idle.z);
        spareShade.scale.copy(shadow.scale)
     }
   }
   function change(key){
     if(!idle()||q.phase!=='aim')return;
     if(key==='KeyA'||key==='KeyD'){
       const a=q.angle+(key==='KeyD'?1:-1)*(v===2||v===3||v===1?1:2);
       q.angle=rolling?wrap(a+180,360)-180:limit(v===2?-26:-25,a,v===2?26:25)
     }else q.power=+limit(minSetting,q.power+unit*(key==='KeyW'?1:-1),maxSetting).toFixed(3);
     drawAim();hud()
   }
   function swap(who){
      turn=who;q=players[who];wasKey='';held=0;time=pending=0;shot=null;sent=false;
      if(q.phase==='aim')drawAim();
      else{if(club)club.visible=false;guide.visible=focus.visible=false}
      lastText='';hud()
   }
   function reset(){
      cycle++;records=[[],[]];players=[start(),start()];votes=[false,false];
      swap(dual&&cycle%2!==0?1-host:host)
   }
   function vote(){
      if(!dual){reset();return}
      if(!linked||offline)return;
      votes[me]=!votes[me];hud();
      if(host===me&&votes[0]&&votes[1])reset()
   }
   function shoot(){
      records[turn].push(code(q));shot=fire(q);time=0;
      q.phase='play';guide.visible=false;hud()
   }
   function launch(){
      if(q.phase==='end'){
         if(!dual||!votes[me])vote();
         return
      }
      if(!idle()||q.phase!=='aim')return;
      // Only the host commits the stroke. A guest keeps publishing one
      // request until the matching turn number is acknowledged.
      if(dual&&host!==me){sent=true;hud();return}
      shoot()
   }
   function land(){
     if(club)club.visible=false;
     if(shot.note==='越出投区'){object.visible=false;shadow.visible=false}
     settle(q,shot);pending=1.268;gleam();hud()
   }
   function advance(){
     next(q,shot);
     if(dual&&players[1-turn].phase!=='end'){swap(1-turn);return}
     if(q.phase==='end'){guide.visible=false;focus.visible=false;hud();return}
     swap(turn)
   }
   function animate(){
     if(rolling&&time<.264){grip(.434*sin(PI*time/.264)-.074*time/.264);return false}
     if(club){
       const u=(time-.264)/.21;
       if(u<1)grip(-.073-.621*u);else club.visible=false
     }
     const t=max(0,time-(rolling?.264:0)),i=min(shot.trail.length-1,Math.floor(t*120));
     pitch(shot.trail[i],t);
     return i===shot.trail.length-1
   }
   function packet(){
      const a=players[0],b=players[1];
      const data={
        index:v,route:court,seat:me,host,token:link,mode:dual?(linked?2:1):0,
        revision:++seq,cycle,driver:turn,leg:count(),action:phases.indexOf(q.phase),
        time:Trips.clock(),age:time,hold:pending,ready:+votes[me],pick:+sent,
        angle:q.angle,power:q.power,left:records[0].length,right:records[1].length,
        x:a.x,z:a.z,u:b.x,v:b.z,score:a.points,points:b.points,hit:a.hits,found:b.hits,
        // A third join (including pressing Y again) must not replace a
        // live pair. "closed" denotes the actual end of the match.
        done:+(dual||q.phase==='end'),closed:+(q.phase==='end')
      };
      for(let i=0;i<max(data.left,data.right);i++)data[lanes[i]]=(records[0][i]||0)*base+(records[1][i]||0);
      return data
   }
   function valid(p){
      return p&&p.id===s.token&&p.index===v&&p.route===court&&p.seat===other&&p.host===host&&
       [p.revision,p.cycle,p.leg,p.token].every(a=>Number.isSafeInteger(a)&&a>=0)&&
       p.leg<=2*limitShots&&p.revision>lastSeq&&[0,1,2].includes(p.mode)&&
       (p.driver===1||p.driver===0)&&phases[p.action]&&
       Number.isFinite(p.power)&&Number.isFinite(p.angle)&&Number.isInteger(p.angle)&&
       Number.isFinite(p.age)&&p.age>=0&&p.age<=6&&Number.isFinite(p.hold)&&p.hold<=1.269&&
       Number.isFinite(p.time)&&commandOf(p)
   }
   // Reconstruct both club faces, tee selections and exact rest positions
   // from the complete, bounded stroke history. Never trust remote scores.
   function rebuild(p){
      if(!Number.isInteger(p.left)||!Number.isInteger(p.right)||min(p.left,p.right)<0||
         max(p.left,p.right)>limitShots||p.left+p.right!==p.leg)return false;
      const board=[start(),start()],log=[[],[]];
      let result=null;
      for(let n=0;n<2;n++){
         const who=board[n],size=n===0?p.left:p.right;
         for(let j=0;j<size;j++){
            const pair=p[lanes[j]];
            if(!Number.isSafeInteger(pair)||pair<=0||pair>=base*base||who.phase==='end')return false;
            const raw=n===0?Math.floor(pair/base):pair%base,command=controls(raw);
            if(!command)return false;
            Object.assign(who,command);log[n].push(raw);
            const play=fire(who),active=n===p.driver&&j===size-1;
            if(active)result=play;
            if(active&&p.action===1){who.phase='play';continue}
            settle(who,play);
            if(!active||p.action!==2)next(who,play)
         }
      }
      const active=board[p.driver];
      if(active.phase!==phases[p.action]||p.action!==0&&!result)return false;
      if(p.action===0)Object.assign(active,controls(code(p)));
      players=board;records=log;turn=p.driver;q=active;shot=p.action===0?null:result;
      cycle=p.cycle;sent=false;time=p.age;pending=max(0,p.hold);held=0;wasKey='';
      if(q.phase==='aim')drawAim();
      else{
         guide.visible=false;if(club)club.visible=false;
         setFocus();
         if(q.phase==='play'){pitch([q.x,release,q.z],0);animate()}
         else{
           pitch(shot.trail.at(-1),max(0,time-(rolling?.264:0)));
           if(shot.note==='越出投区')object.visible=shadow.visible=false;
           if(q.phase==='end')focus.visible=false;else gleam()
         }
      }
      return true
   }
   function receive(p){
      if(p.token!==link||p.mode!==2||p.cycle<cycle||p.cycle===cycle&&p.leg<count())return false;
      const signature=[p.cycle,p.leg,p.driver,p.action].join('/');
      if(signature!==lastFrame){
         const previous=cycle;
         if(!rebuild(p))return false;
         lastFrame=signature;if(previous!==cycle)votes[me]=false
      }else if(q.phase==='aim'&&turn!==me&&(q.angle!==p.angle||q.power!==p.power)){
         Object.assign(q,controls(code(p)));drawAim()
      }
      if(q.phase==='play'){
         const stamp=p.age+limit(0,Trips.clock()-p.time,.186);
         time=max(time,stamp);animate()
      }
      votes[other]=!!p.ready;linked=true;return true
   }
   function accept(p){
      if(!dual){
         if(p.mode!==1||!p.token)return false;
         link=p.token;dual=linked=true;votes=[false,false];
         // If a solo round is already under way, let its current throw
         // land first, then give the newcomer an uninterrupted first turn.
         if(q.phase==='end'||q.phase==='aim'&&q.shots)swap(other)
      }
      if(p.token!==link||p.mode!==1&&p.mode!==2)return false;
      if(p.mode===2&&p.cycle===cycle){
         votes[other]=!!p.ready;
         if(votes[0]&&votes[1])reset();
         else if(turn===other&&q.phase==='aim'&&p.driver===other&&p.leg===count()&&p.action===0){
            const command=controls(code(p));
            if(q.angle!==command.angle||q.power!==command.power){Object.assign(q,command);drawAim()}
            if(p.pick===1)shoot()
         }
      }
      return true
   }
   function separate(){
      const keep=turn===me;
      dual=linked=offline=sent=false;link=0;lastFrame='';votes=[false,false];
      players[other]=start();records[other]=[];
      host=me;cycle=0;seq=0;lastSeq=-1;s.token=serial(me);
      if(!keep)swap(me);
      if(q.phase==='end'){
         object.visible=shadow.visible=false;object.position.set(q.x,release,q.z);
         if(club)club.visible=false
      }
      if(spare)spare.visible=spareShade.visible=false;
      lastText='';hud();toast('同伴已离场，保留你的进度，继续单人挑战。',2.8)
   }
   function exchange(){
      // A reconnect may assign the sole returning device the other seat.
      // Retain its record, close the old link and issue a fresh invitation.
      if(state.joined&&state.seat!==me){
         if(dual)separate();
         players.reverse();records.reverse();votes.reverse();
         me=state.seat;other=1-me;host=turn=me;
         lastSeq=-1;seq=0;cycle=0;s.token=serial(me);lastText='';hud()
      }
      const p=Trips.together(s);
      if(valid(p)&&(host===me?accept(p):receive(p))){
         lastSeq=p.revision;lastSeen=s.t;offline=false
      }
      if(!dual)return;
      const absent=s.t-lastSeen;
      offline=absent>.986;
      // Allow a dropped response or a reconnect without forfeiting a turn.
      if(absent>4.86||linked&&state.joined&&state.peer&&!p&&absent>.493)separate();
      else hud()
   }

   function hud(){
     const done=q.phase==='end',aiming=q.phase==='aim';
     let row=q.shots+'/'+limitShots+(rolling?' 杆':' 投')+' · '+q.points+' 分';
     let hint=done?'空格再来一局 · E 离开':q.last;
     if(done)row=(rolling&&q.hits===3?'全场完成 · ':'本局结束 · ')+row+' · 命中 '+q.hits+' 次';
     else if(aiming){
       const a=q.angle===0?'正前':(q.angle<0?'左':'右')+abs(q.angle)+'°';
       const power=v===2?'仰角 '+q.power+'°':(rolling?'滚距 ':'射程 ')+(+q.power.toFixed(2))+' m';
       row+='　'+a+' · '+power;
       const [x,z]=mark(),metres=hypot(q.x-x,q.z-z).toFixed(1);
       const note=v===2?' · '+(wind[q.shots]>0?'右':'左')+'侧漂移 '+abs(wind[q.shots]*.5*((q.z-z)/11.8)**2).toFixed(1)+' m':
         v===3?' · 进洞 3 分，留板 1 分':' · 距金圈 '+metres+' m';
       hint=(v===3?'投位 '+(q.shots+1)+'/5':label()+' '+(q.round+1)+'/3')+note+'　'+(q.last||['向前依次过门','套住亮圈木桩','逆风修正','落板后还会滑动','慢速入洞'][v])
     }else hint=q.phase==='result'?q.last:['滚动中','绳环下落','飞盘滑翔','沙包落板','果岭滚动'][v];
     showRest();
     if(dual){
       const mine=players[me],theirs=players[other],unit=rolling?'杆':'投';
       const scores='我 '+mine.points+' 分 '+mine.shots+unit+'　同伴 '+theirs.points+' 分 '+theirs.shots+unit;
       let msg=turn===me?'轮到我':'同伴回合';
       const joined=linked&&!offline;
       if(!joined){
          msg=linked?'重连中':'加入中';hint='保留双方球位，等待同伴确认。'
       }else if(done){
          const result=mine.points-theirs.points||mine.hits-theirs.hits||(rolling?theirs.shots-mine.shots:0);
          msg=result===0?'平局':result>0?'我获胜':'同伴获胜';
          hint='命中 '+mine.hits+' 比 '+theirs.hits+' · '+(rolling?'同分时比较杆数':'同分时比较命中数')+' · 空格再赛'
       }else if(aiming){
          const a=q.angle===0?'正前':(q.angle<0?'左':'右')+abs(q.angle)+'°';
          const info=v===2?'仰角 '+q.power+'°':(rolling?'滚距 ':'射程 ')+(+q.power.toFixed(2))+'m';
          const t=v===2?(wind[q.shots]>0?'右':'左')+'侧风 · ':'';
          const r=v===3?'投位 '+(q.shots+1)+'/5':label()+' '+(q.round+1)+'/3';
          hint=sent?'已出手，正在同步。':r+' · '+t+a+' · '+info+' · '+(turn===me?'空格'+verb:'观看中');
          if(rolling&&spare.visible)hint+=' · 蓝球待击'
       }
       if(joined&&(votes[me]||votes[other]))hint=votes[me]?'已请求重玩 · 等待同伴 · R 取消':'同伴想重玩 · 按 R 同意';
       row=msg+'　'+scores
     }
     const progress=dual?(players[0].shots+players[1].shots)/(2*limitShots):q.shots/limitShots;
     if(row+hint!==lastText){
       Trips.status(row,hint,done?1:progress);lastText=row+hint;
       for(const button of buttons)if(button.element){
          const key=button[0];
          const on=key==='KeyE'||(key==='KeyR'||key==='Space'&&done?(!dual||linked&&!offline):idle()&&aiming);
          button.element.disabled=dual&&!on
       }
     }
   }
   const buttons=[['KeyA','向左'],['KeyD','向右'],['KeyS',v===2?'压低':'减力'],['KeyW',v===2?'抬高':'加力']].map(([key,text])=>[key,text,()=>change(key)]);
   const labelShoot=()=>q.phase==='end'?dual?(votes[me]?'已邀再赛':'再赛'):'再来':sent?'同步中':dual&&!idle()?'观看中':verb;
   const labelVote=()=>!dual?'重玩':votes[me]?'撤回':votes[other]?'同意重玩':'邀重玩';
   buttons.push(['Space',labelShoot,launch,'main'],['KeyR',labelVote,vote],['KeyE','离开',()=>Trips.leave(true)]);
   const s={kind:'meadowSport10',title,buttons,token:invite?.id||serial(me),
     get match(){return q},get turn(){return turn},get seat(){return me},
     get players(){return players},get cycle(){return cycle},get paired(){return dual&&linked},
     get waiting(){return sent||dual&&(!linked||offline)},
     net:packet,enter(){if(!invite)drawAim();hud()},
     tick(dt){
       exchange();
       if(dual&&(!linked||offline))return;
       if(q.phase==='aim'){
         if(!idle())return;
         const key=keys.has('KeyA')?'KeyA':keys.has('KeyD')?'KeyD':keys.has('KeyW')?'KeyW':keys.has('KeyS')?'KeyS':'';
         if(key!==wasKey){held=.316;wasKey=key}
         if(key){held-=dt;if(held<0){change(key);held=.072}}
         return
       }
       if(q.phase==='result'){
          pending=max(0,pending-dt);gleam();
          if(!pending&&me===host)advance();
          return
       }
       if(q.phase!=='play')return;
       time+=dt;
       if(animate()&&me===host)land();
       if(dual)showRest()
     },

     lens(){
       const [u,w]=mark(),a=aim(q),p=object.position;
       const portrait=innerWidth<innerHeight;
       const t=q.phase==='play'?min(1,time*.961):q.phase==='aim'?0:1;
       const x=rolling?p.x:lerp(q.x,p.x,t*.634),z=rolling?p.z:lerp(q.z,p.z,t*.497);
       const h=rolling?(portrait?5.663:5.23):v===2?3.641:3.586;
       const d=rolling?(portrait?4.642:4.008):v===2?(portrait?5.391:4.192):3.212;
       const angle=rolling?a+.119*s.pan:a*.415+.114*s.pan;
       const eye=ctx.at(x-sin(angle)*d,h+s.tilt*.54,z+cos(angle)*d);
       const target=ctx.at(rolling?x+sin(angle)*1.158:lerp(x,u,.528),v===2?1.427:rolling?.181:.748,rolling?z-cos(angle)*1.158:lerp(z,w,.528));
       Trips.gaze(eye,target,rolling?63:60)
     },
     free(){if(vane)vane.rotation.y=0;for(let o of [object,shadow,focus,guide,club,spare,spareShade])if(o)o.visible=false}
   };
   if(invite){
     if(!commandOf(invite)||!rebuild(invite)){
        toast('未能还原球局，请让同伴重新邀请。');return false
     }
   }
   Trips.begin(s);return true
 }
 const spot={x:0,y:0,z:z0+.463,r:1.927,label:title+' · 开始挑战'};
 routes.push(spot);ctx.action(spot.x,spot.y,spot.z,spot.r,spot.label,session);
 views.push({id:'court',eye:[large?11.63:7.49,large?8.21:5.692,large?9.823:6.18],target:[0,.64,-.351],fov:55},
   {id:'tee',eye:[.33,1.63,z0+1.34],target:[0,v===2?1.766:.436,targets[0][1]],fov:58},
   {id:'detail',eye:[targets[0][0]+2.201,v===2?2.434:1.514,targets[0][1]+2.718],target:[targets[0][0],v===2?1.84:v===4?.321:.578,targets[0][1]],fov:48});
 return {title,desc,surface:v===1?'wood':'grass',actions:routes,views}
}

// Only the five surveyed sport pads accept this activity. The native
// shortcut checks both the warp and the final standing position.
function meadowSportOffer10(p,lot){
  return p?.kind==='meadowSport10'&&!p.done&&p.mode===0&&p.token===0&&
    Number.isSafeInteger(p.id)&&p.id>0&&p.host===p.seat&&p.seat===1-state.seat&&
    p.driver===p.host&&p.index===lot.index&&p.route===Number(lot.code.slice(1))&&
    [p.cycle,p.revision,p.left,p.right,p.leg].every(n=>Number.isSafeInteger(n)&&n>=0)&&
    p.leg===p.left+p.right&&p.leg<=9&&[0,1,2].includes(p.action)&&
    Number.isFinite(p.age)&&p.age>=0&&p.age<=6&&Number.isFinite(p.hold)&&
    Number.isInteger(p.angle)&&Number.isFinite(p.power)
}
Trips.receivers.meadowSport10=p=>{
  const field=MeadowParks10.byId.get('meadowG'+String(p?.route).padStart(2,'0'));
  if(!field||field.lot.group!=='Sport'||!meadowSportOffer10(p,field.lot)){
     toast('这场比赛已结束，请等同伴重新开局。',2.53);return false
  }
  return Trips.play(field.id,p)&&Trips.active?.token===p.id
};
