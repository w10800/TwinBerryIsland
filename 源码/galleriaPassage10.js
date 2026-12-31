// An underground exhibition between matching real lift shafts. The street
// remains above the ceiling. Only an enclosed point below the lintel can
// use its floor as terrain. All entrances use the normal cabin controller.
const GalleriaPassage10=(()=>{
 'use strict';
 const {abs,sin,cos,PI,min,max,ceil}=Math;
 const {event,letter,hexColour}=GalleriaDesign10;
 const {hash,brushed:metal,travertine:stone,oak,plain,luminous:lit}=R8;
 const lining=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 lining.name='地下展廊 · 洗墙灯与侧光';lining.userData.hasShopFill=true;
 lining.onBeforeCompile=sh=>{
    sh.uniforms.passageStone={value:islandTextures.stone};
    const header='varying vec3 panelP,panelN;\n';
    sh.vertexShader=header+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n panelP=position;panelN=normal;');
    sh.fragmentShader=header+'uniform sampler2D passageStone;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 n=abs(normalize(panelN));
       vec2 tile=n.y>.7?panelP.xz:vec2(panelP.z+panelP.x,panelP.y);
       float grain=texture2D(passageStone,tile*.415).g;
       float beam=pow(max(0.,cos(.761*panelP.z)),6.);
       float pool=.328*pow(max(0.,cos(1.48*panelP.z)),8.);
       float sideGlow=.38*exp(-.978*abs(abs(panelP.x)-4.731));
       float tunnelCove10=pow(smoothstep(2.1,5.,panelP.y),3.);
       float edge=min(abs(fract(tile.x*.5)-.5),abs(fract(tile.y*.5)-.5));
       float seam=1.-smoothstep(.0,.002+fwidth(edge),edge);
       vec3 amber=vec3(1.,.842,.641);
       outgoingLight=diffuseColor.rgb*(.386+.207*grain-.091*seam+.196*n.x+.249*beam+.31*tunnelCove10);
       outgoingLight+=amber*(.418*sideGlow+.076*pool)*(.14+diffuseColor.rgb);
       outgoingLight+=amber*.126*pow(max(0.,1.-abs(abs(panelP.x)-3.53)*.852),3.)*n.y;
       #include <opaque_fragment>`)
 };
 const sites=[],program={
   work:'工场年轮',river:'江流金线',south:'字里林间',lake:'星湾夜航',
   head:'极光海图',north:'风吹麦浪',fruit:'花信十二时',falls:'山海五线谱',
   garden:'丹霞切片',seaside:'礁石浮雕',red:'日光织纹',lodge:'深山长卷'
 };
 const W=5.12,H=4.96;
 function ride(c,j){
    const {tunnel:b,lift:a}=c;
    const labels=['B1',...a.levels.map((_,i)=>(i+1)+'F')];
    return Lift10.ride({...a,labels,levels:[b.y,...a.levels],to:j+2})
 }
 function landing(b,c){
    const title=b.name+' · '+letter(c.o.index)+'馆';
    return Trips.pick(title,'B1 过街展廊　·　乘梯回到商场',[
       ...c.o.ys.map((v,k)=>[(k+1)+'F　'+c.o.programme[k][2],letter(c.o.index)+' 馆　·　'+c.num+' 号观景梯',()=>ride(c,k)]),
       ['查看分馆图','查其他出入口或逛店',()=>Galleria10.guide(b.m,c.o,0)]
    ])
 }
 function plan(m){
    const title=program[m.q.key];if(!title)return;
    const north=m.cores.filter(c=>c.lift.z<m.q.z),south=m.cores.filter(c=>c.lift.z>m.q.z);
    let best=null;
    for(const a of north)for(const b of south){
       if(a.o===b.o||abs(a.lift.x-b.lift.x)>.002||abs(a.p.s)+abs(b.p.s)>.001)continue;
       const d=b.lift.z-a.lift.z;
       if(d>139||best&&best.d<=d)continue;
       best={a,b,d}
    }
    if(!best)throw Error('过街廊需南北对齐的两座电梯 '+m.q.name);
    const {a,b,d}=best;
    const x=a.lift.x+a.lift.depth-W,z=(a.lift.z+b.lift.z)/2,y=m.G-8.1,L=d*.5+6.28;
    const p=m.passage={x,y,z,L,name:title,m,ends:[a,b],g:null,stops:[]};sites.push(p);
    const wall=(u,v,w,h,lo,hi,type='wall')=>block(x+u,z+v,w,h,0,y+lo,y+hi,type);
    // The floor selector and both maps refer to the real public call
    // points, never the shaft centre or the roof of the passage.
    p.access104=p.ends.map((c,i)=>{
       const a=c.calls[0],dest=p.ends[1-i];
       const from=letter(c.o.index)+'馆',to=letter(dest.o.index)+'馆';
       const detail=(i?'往北':'往南')+' · '+to+'　'+Math.round(d)+' 米';
       a.label+=' · B1 过街至'+to;
       const yaw=Math.atan2(c.shaft.x-c.lift.x,c.lift.z-c.shaft.z);
       return {x:a.x,y:a.y,z:a.z,yaw,detail,from,to,number:c.num}
    });
    wall(0,0,W*2,L*2,-.26,0,'slab');
    wall(0,0,W*2,L*2,H,H+.32,'slab');
    for(const side of [-1,1]){
       wall(side*W,0,.17,L*2,0,H);
       // Protect projecting frames and the lower metal inlay. Elevator
       // thresholds are outside this run, at both ends of the gallery.
       wall(side*(W-.281),0,.462,2*L-21.466,0,4.079,'exhibit');
       wall(0,side*L,W*2,.19,0,H);
       const c=side<0?a:b;
       c.tunnel=p;
       const stop={x:c.lift.x,y,z:c.lift.z};
       p.stops.push(event(m,stop,2.371,'B1 · '+letter(c.o.index)+'馆观景梯',()=>landing(p,c)))
    }
 }
 function contains(b,x,y,z){
    return y>=b.y-.54&&y<b.y+H+.165&&abs(x-b.x)<=W+.24&&abs(z-b.z)<=b.L+.24
 }
 function support(x,z,ref){
    if(!Number.isFinite(ref))return;
    for(const b of sites)if(contains(b,x,ref,z))return b.y
 }
 // The side panels are shallow physical reliefs. Long panoramas retain
 // their phase at each frame, and the smaller works are numbered by bay.
 function art(b,g,m,index,v,side,w){
    const pal=b.m.style,key=b.m.q.key,seed=index+29*b.m.q.index+(side<0?61:0);
    const x=side*(W-.17),l=w*.413,r=Math.min(l-.135,2.986),TWO=PI*2;
    const grey=pal.ink,gold=pal.metal,shine=pal.light,white=pal.stone;
    const dark=0x152933,brass=0xd7ae67,turquoise=0x55a2a9;
    m.panel(x,2.411,v,.119,3.468,2*l,grey,metal);
    for(const s of [-1,1]){
       m.panel(x-side*.064,2.411+s*1.747,v,.072,.082,2*l+.22,gold,metal);
       m.panel(x-side*.064,2.411,v+l*s,.072,3.49,.081,gold,metal)
    }
    const rand=k=>hash(seed+147,k*11);
    const p=(u,y,d=.131)=>[x-side*d,2.411+y,v+u*side];
    const quad=(a,b,c,d,col,mat=metal)=>m.face(p(...a),p(...b),p(...c),p(...d),col,mat);
    const tri=(a,b,c,col,mat)=>quad(a,b,c,a,col,mat);
    const box=(u,y,w,h,d,c,t=metal)=>m.panel(...p(u,y,d),.038,h,w,c,t);
    const bar=(a,b,width,c,t=metal)=>{
       const u=b[0]-a[0],v=b[1]-a[1],len=Math.max(.0001,Math.hypot(u,v));
       const edge=(a,s)=>[a[0]+s*width*v/len*.5,a[1]-s*width*u/len*.5,a[2]];
       quad(edge(a,-1),edge(b,-1),edge(b,1),edge(a,1),c,t)
    };
    const disk=(u,y,R,d,col,mat=metal,inner=0,n=25)=>{
       const at=(a,r)=>[u+r*cos(a*TWO/n),y+r*sin(a*TWO/n),d];
       for(let a=0;a<n;a++)quad(at(a,inner),at(a,R),at(a+1,R),at(a+1,inner),col,mat)
    };
    const band=(n,line,c,t=metal)=>{
       let old=line(-1);
       for(let i=1;i<=n;i++){
          const cur=line(i*2/n-1);
          quad(old[0],cur[0],cur[1],old[1],c,t);old=cur
       }
    };
    const leaf=(u,y,a,len,breadth,d,col)=>{
       const point=(s,w,z)=>[u+len*s*cos(a)+w*sin(a),y+len*s*sin(a)-w*cos(a),d+z];
       const A=point(0,0,0),B=point(.52,-breadth,0),C=point(1,0,.01),D=point(.52,breadth,0);
       const mid=point(.54,0,.044);
       quad(A,B,C,mid,col);quad(A,D,C,mid,col);bar(A,mid,.015,brass)
    };
    const moon=(u,h,r)=>{disk(u,h,r,.111,shine,lit);disk(u,h,r+.091,.121,gold,metal,r+.054)};
    const sky=(amount,n)=>{
       for(let k=0;k<amount;k++){
          const a=rand(k*8+n),u=(a*2-1)*r,y=.087+rand(k+n+337)*1.43;
          const t=.014+rand(k+26)*.046;
          disk(u,y,t,.094,k%5?white:shine,k%5?metal:lit,0,6)
       }
    };
    switch(key){
       case 'work':{
          // Separate crown, web and boss on the exposed copper wheels.
          const wheel=(u,y,R,n,turn,depth,c)=>{
             const mark=(i,h)=>[u+R*h*cos(turn+TWO*i/n),y+R*h*sin(turn+TWO*i/n),depth];
             for(let j=0;j<n;j++){
                quad(mark(j,.863),mark(j+.083,1.021),mark(j+.513,1.021),mark(j+.633,.863),c);
                if(j%2===0)bar(mark(j,.166),mark(j,.816),.083*R,c)
             }
             disk(u,y,R*.909,depth,c,metal,.71*R,38);
             disk(u,y,.698*R,depth+.019,shine,lit,.67*R,38);
             disk(u,y,R*.276,depth+.024,brass,metal,.126*R,20);
             disk(u,y,R*.078,depth+.087,shine,lit,0,12)
          };
          for(let j=0;j<5;j++)box(0,(j-2)*.625,r*2,.019,.098,0x665548);
          const y=.278*sin(seed);
          wheel(-.354*r,y,1.197,16,seed*.307,.19,0xd87949);
          wheel(-.354*r+1.696,y+.501,.688,12,-seed*.487,.21,0xf3bc88);
          wheel(-.354*r+1.333,y-.78,.483,8,-seed*.71,.236,0x7db4ae);
          wheel(.641*r,-.465,.61,10,seed*.371,.189,gold);
          break
       }
       case 'river':{
          moon(r*.68,.784,.361);
          for(let j=0;j<11;j++){
             band(38,u=>{
                const h=.262*sin(u*4+.547*j+seed*.17)+.211*sin(u*6.7+.156*j);
                const a=h+j*.173-1.162,d=.147+j*.014;
                return [[u*r,a,d],[u*r,a+(j%3===0?.067:.142),d]]
             },[gold,0x60958e,0xf5d189,0xb2d0be,0x73afb0][j%5],j===6?lit:metal)
          }
          for(let j=0;j<5;j++){
             const a=-r*.781+j*.163;
             bar([a,.316,.28],[a,.458+.941*rand(j),.28],.058,gold)
          }
          break
       }
       case 'south':{
          // Warm reading room, three staggered shelves and an open folio.
          const silk=[0x69785f,0xb66942,0xd9b178,0x3c6460,0x9c4351,0xcebf9b];
          for(let j=0;j<3;j++){
             const h=-1.406+j*.973;
             box(0,h,r*2,.062,.182,brass);box(0,h-.052,r*2,.027,.171,shine,lit);
             let z=-r+.06;
             for(let k=0;k<40;k++){
                const f=k+37*j;
                if(k%7===6)z+=.12;
                const w=.079+.171*rand(f),height=.533+.368*rand(f+66);
                if(z+w>=r)break;
                box(z+w/2,h+.037+height*.5,w,height,.139,silk[(k+j+seed)%6]);
                box(z+w/2,h+height*.836,w*.74,.024,.163,0xffe6b2);
                box(z+w/2,h+.133,w*.746,.018,.163,gold);z+=w+.014
             }
          }
          disk(0,0,1.066,.218,grey);disk(0,0,1.066,.259,brass,metal,1.013);
          for(const e of [-1,1])for(let j=0;j<3;j++){
             const h=j*.167;
             quad([0,-.47+h,.282],[e*.693,-.219+h*.44,.282],[e*(.718-.078*j),.546+.133*j,.282],[0,.37,.292],j===2?0xf0d7a0:0xb38a63)
          }
          break
       }
       case 'lake':{
          sky(54,115);moon(0,0,.319);
          for(let k=0;k<4;k++){
             const q=(a,d)=>[cos(a)*(.54+k*.676),sin(a)*(.456+k*.282)+.161*cos(a+seed),d];
             for(let j=0;j<40;j++)bar(q(TWO*j/40,.152),q(TWO*(j+1)/40,.152),.024,k%2?gold:0x75cee3);
             const [a,b]=q(seed*1.16+k*2.669,.243);
             disk(a,b,.088+k*.04,.223,k%2?shine:0x62a8c1,k%2?lit:metal)
          }
          break
       }
       case 'head':{
          sky(24,3);
          const center=-r*.484,h=.637;
          tri([center,h,.129],[r,1.471,.129],[r,.662,.129],0xf7dea0);
          quad([center-.32,-.856,.212],[center+.32,-.856,.212],[center+.139,.538,.212],[center-.139,.538,.212],0xf0ead9);
          box(center,h,.39,.283,.251,shine,lit);box(center,h-.214,.712,.1,.236,0xc75b4c);
          tri([center-.338,h+.206,.238],[center+.338,h+.206,.238],[center,h+.52,.238],0xe68267);
          for(let i=0;i<5;i++)band(24,u=>{
             const z=-1.364+i*.162+.139*sin(5*u+seed+i*.547);
             return [[u*r,z,.273],[u*r,z+.125,.273]]
          },[0x2d5a82,0x5ea1ae,0x86cec0,0xd7d7af,0x5b93ab][i]);
          disk(.518*r,.041,.551,.166,gold,metal,.512);
          for(let j=0;j<4;j++)leaf(.518*r,.04,j*PI*.5+seed,.663,.104,.203,j%2?0xe3b469:white);
          break
       }
       case 'north':{
          moon(.612*r,.931,.401);
          for(let i=0;i<17;i++){
             const z=(i/16-.5)*r*1.736,h=-.64+rand(i)*.89,bend=.125+.241*rand(i+117);
             bar([z,-1.47,.124],[z+bend,h,.139],.039,0x9c9a62);
             leaf(z,-1.257,PI*.715,.632,.082,.149,0x729461);
             for(let j=0;j<6;j++){
                const x=z+bend*(1+j*.23),y=h+j*.179;
                leaf(x,y,j%2?.758:1.982,.399,.092,.168+j*.007,[brass,0xefcd86,0xc89456][(i+j)%3])
             }
          }
          break
       }
       case 'fruit':{
          const flower=(x,y,R,n,phase)=>{
             for(let j=0;j<n;j++)leaf(x,y,j*TWO/n+phase,R,R*.237,.172,[0xc45572,0xec97ae,0xffddcf][(j+index)%3]);
             for(let j=0;j<n;j++)leaf(x,y,(j+.487)*TWO/n+phase,.67*R,R*.183,.236,j%2?0xffc8d1:0xf593a8);
             disk(x,y,.19*R,.314,shine,lit,0,16)
          };
          for(const d of [-1,1]){
             flower(1.986*d,.323*d,.772,6,rand(index+d));
             for(let j=0;j<5;j++)leaf(1.728*d,-.144*d,(j*.473-.723)*d+PI*.45*(1-d),.79,.14,.117,j%2?0x578568:0x8db07b)
          }
          flower(0,0,1.408,8+index%5,seed*.13);
          break
       }
       case 'falls':{
          const n=22;
          for(let j=0;j<5;j++)box(0,(j-2)*.519,2*r,.027,.106,gold);
          for(let j=-n;j<=n;j++){
             const u=j/n,y=.184+.868*(.5+.5*sin(PI*u*2.29+seed))+.359*rand(j);
             box(u*r,0,.092,2*y,.157,[0x78416b,0xe4b272,0xb9697e,white][(j+n)%4]);
             for(const e of [-1,1])box(u*r,y*e,.094,.045,.18,shine,lit)
          }
          break
       }
       case 'garden':{
          moon(-.45*r,.581,.686);
          for(let i=0;i<8;i++){
             const c=[0x813629,0xb95337,0xd48651,0x9e462b,0xe9b374,0xba7241,0xb65d38,0xf2c896][i];
             band(28,u=>{
                const z=-1.408+.187*i+.49*sin(u*3.9+seed*.762)+.209*cos(u*7+i*.112)+abs(u)*.458;
                return [[u*r,z,.298-i*.019],[u*r,z+.243,.294-i*.019]]
             },c)
          }
          break
       }
       case 'seaside':{
          const a=.528;
          for(let i=0;i<6;i++)for(let j=0;j<10;j++){
             const x=(j-4.75)*a+(i%2)*a/2,y=(i-2.5)*.463;
             const d=.13+.017*i;
             for(let k=0;k<7;k++){
                const p=t=>[x+.279*cos(PI*t/7),y+.307*sin(PI*t/7),d];
                tri([x,y-.227,d+.011],p(k),p(k+1),[0xf0c997,0xb65535,0x718f92,0xde8451,0x91533f][(j+seed+i*3)%5]);
                bar(p(k),p(k+1),.035,white)
             }
          }
          break
       }
       case 'red':{
          // Crossed lengths of silk alternate in depth at intersections.
          for(let j=-9;j<=9;j++)band(22,u=>{
             const z=j*.302+.078*cos(PI*3*u),a=.201+.049*cos(PI*(j+5*u));
             return [[z-.089,u*1.518,a],[z+.089,u*1.518,a]]
          },j%2?0xe69d92:0xb4526a);
          for(let j=-5;j<=5;j++)band(38,u=>{
             const y=j*.296+.043*sin(PI*3*u),a=.2-.049*cos(PI*(j+9*u));
             return [[u*2.89,y-.066,a],[u*2.89,y+.066,a]]
          },j%2?brass:0xf4cfd4);
          break
       }
       case 'lodge':{
          moon(.547*r,.849,.418);
          for(let j=0;j<4;j++)band(22,u=>{
             const h=.311+.426*cos(4*u-.718*j+seed*.576)+.176*sin(13*u+j)+.092*cos(21*u+j);
             const d=.145+.032*j;
             return [[u*r,-1.553,d],[u*r,h-.435*j,d]]
          },[0x9eafbd,0x638693,0x425c68,0x193e47][j]);
          for(let j=0;j<4;j++){
             const x=-r*.682+j*.45,h=.29-rand(j)*.751;
             for(let k=0;k<3;k++){
                const wide=.223+k*.127,y=h-k*.358;
                tri([x-wide,y-.619,.301],[x+wide,y-.619,.301],[x,y,.301],0x143634)
             }
          }
          break
       }
    }
 }
 function draw(b){
    const {m:mall,L}=b,s=mall.style;
    const g=b.g=R8.group(b.name,mall.root,b.x,b.y,b.z);
    const m=R8.model(g,false);
    m.panel(0,-.131,0,W*2,.262,L*2,s.stone,GalleriaFinish10.lobby);
    m.panel(0,H+.16,0,W*2,.32,L*2,s.ink,plain);
    const n=ceil((2*L-22)/8),d=(L*2-22)/n;
    for(const e of [-1,1]){
       m.panel(W*e,H*.5,0,.168,H,L*2,s.stone,stone);
       m.panel(0,H*.5,L*e,W*2,H,.186,s.accent,plain);
       m.panel(W*e*.96,.203,0,.116,.406,L*2,s.ink,metal);
       m.panel(W*e*.938,.406,0,.056,.041,L*2,s.light,lit);
       m.panel(W*e*.66,.012,0,.176,.019,L*2,s.metal,metal);
       m.panel(W*e*.725,H-.172,0,.156,.117,L*2,s.light,lit);
       m.panel(W*e*.624,H-.091,0,.462,.163,L*2,s.metal,metal);
       const c=b.ends[e===-1?0:1],v=c.lift.z-b.z;
       m.panel(W-.147,1.931,v,.197,3.861,4.53,s.ink,metal);
       for(let j of [-1,1]){
          m.panel(W-.289,1.441,v+j*.678,.116,2.89,1.326,s.metal,metal);
          m.panel(W-.356,1.494,v+j*.152,.035,2.832,.046,s.light,lit);
          m.panel(W-.263,1.59,v+j*1.562,.124,3.162,.186,s.stone,stone)
       }
       const title='B1　'+letter(c.o.index)+'馆电梯';
       // An L-shaped ribbed inlay joins the actual elevator threshold,
       // leaving a wide, flush central aisle. Both shafts open west.
       const guide=e*(L-6.28),corner=1.133,span=W-.418-corner;
       for(let j=-1;j<=1;j++){
          m.panel(corner+j*.091,.011,guide*.5,.046,.017,abs(guide),s.metal,metal);
          m.panel(corner+span*.5,.011,guide+j*.091,span,.017,.046,s.metal,metal)
       }
       for(const u of [corner,W-1.083]){
          m.panel(u,.013,guide,.724,.017,.724,0xe1b456,metal);
          for(let k=-2;k<=2;k++)m.panel(u+k*.124,.026,guide,.044,.013,.56,0x775b46,metal);
          m.panel(u,.019,guide-.371*e,.662,.014,.042,s.light,lit)
       }
       for(let j=0;j<3;j++){
          const u=corner+.693+j*.581;
          for(let k of [-1,1])m.panel(u,.028,guide+k*.093,.304,.011,.052,s.light,lit,0,[0,k*.624,0])
       }
       R8.plaque(g,W-.294,3.46,v,title,'LIFT   /   '+mall.style.en,3.22,-PI/2,{bg:hexColour(s.ink)});
       for(let j=0;j<n;j++)art(b,g,m,j,-L+11+(j+.5)*d,e,d);
       for(let j=0;j<2;j++){
          const Z=e*(6+j*(L-19));
          m.panel(0,3.872,Z,4.178,.913,.17,s.ink,metal);
          for(const side of [-1,1]){
             const exit=b.ends[side<0?0:1];
             const near=side===e&&j===1,remaining=Math.round(abs(exit.lift.z-b.z-Z));
             const turn=near?(side<0?'前方右转':'前方左转'):(side<0?'↑ 北行':'↑ 南行');
             const sign=R8.plaque(g,0,3.872,Z-.095*side,turn+'　'+letter(exit.o.index)+'馆电梯',
                'B1   /   '+b.name+'   ·   '+remaining+' 米',4.071,side<0?0:PI,{bg:hexColour(s.ink)});
             sign.scale.y=.751
          }
          for(let i of [-1,1])m.panel(i*1.323,4.651,Z,.045,.798,.045,s.metal,metal)
       }
       const plate=R8.plaque(g,0,2.385,e*(L-.128),b.name,'UNDERPASS   /   '+mall.style.en,6.081,e<0?0:PI,{bg:hexColour(s.ink)});
       plate.scale.y=.848
    }
    const shape={work:0,river:1,south:2,lake:3,head:3,north:2,fruit:1,
       falls:0,garden:2,seaside:1,red:0,lodge:3}[mall.q.key];
    const count=2*n+6;
    for(let i=0;i<count;i++){
       const v=L*(2*(i+.5)/count-1),angle=i*PI/count;
       const radius=3.576+.277*sin(i*.433);
       for(const side of [-1,1]){
          if(shape===1){
             const top=j=>[side*(2.613+2.207*cos(j*PI/14)),3.29+1.433*sin(j*PI/14),v];
             for(let j=0;j<7;j++)m.pole(top(j),top(j+1),.114,j%3?s.metal:s.light,j%3?metal:lit,6);
             m.pole(top(0),[side*4.82,.142,v],.104,s.metal,metal,8)
          }else{
             const a=[side*4.77,3.952,v],p=[side*radius,4.691,v];
             m.pole(a,p,.119,s.metal,metal,8);
             if(shape!==3||!(i%2))m.pole(a,[side*4.814,.322,v],.087,s.metal,metal,8)
          }
       }
       if(shape===0){
          m.panel(0,4.65,v,2*radius,.217,.236,s.metal,metal);
          m.panel(0,4.532,v,radius*1.92,.036,.13,s.light,lit);
          if(i%2===0)for(let k of [-1,1]){
             const x=k*1.836;
             m.disc(x,4.422,v,.263,.257,s.ink,metal,14);
             m.disc(x,4.292,v,.226,.028,s.light,lit,14)
          }
       }else if(shape===1){
          m.panel(0,4.687,v,5.41,.107,.163,s.metal,metal);
          if(i%3===1){
             m.hoop(0,4.441,v,1.354,.048,s.light,lit,'y',28);
             m.hoop(0,4.546,v,1.793,.069,s.metal,metal,'y',32)
          }
       }else if(shape===2){
          for(let j=0;j<6;j++){
             const z=v+(j-2.5)*L/(count*3);
             m.panel(0,4.672,z,radius*2+.163,.19,.21,j===2?s.light:s.metal,j===2?lit:oak)
          }
       }else{
          for(let j=-2;j<3;j++){
             const p=(u,offset)=>[1.13*j+.603*cos(u*4+.49*j)+offset,4.724-.077*cos(u*6),L*(u*2/PI-1)];
             m.face(p(angle,-.11),p(angle,.11),p(angle+PI/count,.11),p(angle+PI/count,-.11),j%2?s.metal:s.light,j%2?metal:lit)
          }
       }
    }
    m.end();
    for(const a of g.children)if(a.isMesh&&!a.material.map&&a.material!==lit){
       a.material=lining;a.receiveShadow=false
    }
 }
 function update(cam){
    const {x,y,z}=cam.position;
    for(const p of sites){
       const show=abs(p.x-x)<24&&abs(p.z-z)<p.L+16&&y<p.y+7.55;
       if(show&&!p.g)draw(p);
       if(p.g)p.g.visible=show
    }
 }
 function open(m){
    const b=m.passage;
    const end=Number(P.z>m.q.z),a=b.stops[end];
    const target={x:a.x-3.53,y:a.y,z:a.z};
    return Galleria10.visit(target,end?0:PI,'B1　'+b.name)
 }
 surfaces.push(support);
 detailCallbacks.push(update);
 const inside=eye=>sites.some(b=>contains(b,eye.x,eye.y,eye.z));
 return {plan,ride,sites,open,contains,inside,update}
})();
