// 澜江两岸 · Public halls. Coordinates are in metres, +Z toward the river.
// The outer builder owns the site slab, POI, visibility and three model batches.
function PearlP10(ctx){
 const {lot,m,far,fine:f,group}=ctx;
 if(lot.group!=='P'||![0,1,2].includes(lot.index))throw Error('PearlP10 expects a P lot');
 const v=lot.index,{PI,sin,cos,atan2,hypot,abs,min,max,sqrt,pow}=Math,TW=2*PI,each=[-1,1];
 const {plain,brushed:metal,oak,ipe,travertine:stone,wool,luminous:lit,softGlass:clear,shadedGlass:glass,hash}=R8;
 const [title,desc,ink,accent,alloy]=[
  ['云帆科学馆','穹顶下捕捉卫星交会，在波动台复现潮纹。右廊乘观景梯看江。',0x245e78,0x5abcc6,0xb7c3c3],
  ['临江大剧场','沿中央过道走到台前，操作光幕和折扇。右侧控台可练习三幕灯光调度。',0x3a3d53,0xb46959,0xd5b38a],
  ['航海图书馆','跟着沙盘航标驶入内港，到窗边翻阅手绘航海日志，或在书廊观察航海仪器。',0x1d595a,0x78ac94,0xc4a372]
 ][v];
 const dark=0x202e35,chalk=0xf1ebda,milk=0xfff6df,drift=0xb99373,teak=0x89664d,brass=0xd4ac70,amber=0xffd698;
 const lerp=(x,y,t)=>x+(y-x)*t,mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex();
 const foot=(p,h)=>[p[0],h,p[2]],up=(p,h)=>foot(p,p[1]+h),between=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
 const X=[1,0,0],Z=[0,0,1],floorY=.018;
 const actions=[];
 function action(x,y,z,r,label,fn){actions.push({x,y,z,r,label});ctx.action(x,y,z,r,label,fn)}
 function wall(a,b,w,lo,hi,kind='wall'){
   const dx=b[0]-a[0],dz=b[2]-a[2];
   ctx.box((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(dx,dz)+.018,w,lo,hi,kind,atan2(-dz,dx))
 }
 function ribbon(M,a,b,w,dir,c,mat){
   const p=(q,k)=>[q[0]+k*w*dir[0],q[1]+k*w*dir[1],q[2]+k*w*dir[2]];
   M.face(p(a,1),p(a,-1),p(b,-1),p(b,1),c,mat)
 }
 function band(M,a,b,lo,hi,col,mat){M.face(up(a,lo),up(b,lo),up(b,hi),up(a,hi),col,mat)}
 function ring(M,x,y,z,R,w,c,mat,n=40){
   function p(i,r){const a=i*TW/n;return [x+r*sin(a),y,z+r*cos(a)]}
   for(let i=0;i<n;i++)M.face(p(i,R-w),p(i,R),p(i+1,R),p(i+1,R-w),c,mat)
 }
 // Three independent sections, sharing only panelisation and the glass fitter.
 // The shell follows a tapered lens. A curved meridian of translucent scales
 // splits into a fan of structural veins at the broad end.
 function shell(u,t){
   const l=20.3-5.16*u*u-4.461*pow(u,8);
   const arc=sqrt(max(.004,1.008-u*u));
   return [26.61*u,6.63+arc*(15.71-11.31*t*t+2.41*sin(PI*t+1.47*u))+2.18*u+1.35*t,-1.02+l*t+1.313*sin(PI*u)]
 }
 // Angular folded plates: two different rocky masses open into a glass ravine.
 const folds=[
   [10,14,15,9,8,12,20,15,8],
   [11,17,20,13,11,17,27,21,10],
   [12,19,24,16,13,24,29,18,13],
   [ 9,24,22,14,12,19,23,16,10],
   [13,21,16,11,10,17,17,13,9],
   [ 7,16,13,9,8,12,15, 9,7]
 ];
 function crystal(u,t){
   const i=Math.round((u+1)*4),j=Math.round((t+1)*2.5);
   const x=25.74*u+(1-abs(u))*1.88*sin(j*1.6+.4);
   return [x,folds[j][i],-1.14+(18.93-3.61*u*u)*t+1.65*cos(i*1.998+j*.78)]
 }
 // A library of three lateen sails. Each ridge leans toward the water or
 // the hillside, with glazed troughs between the timber hulls.
 function sail(u,t){
   const k=min(2,Math.floor((u+1)*1.5)),w=(u+1)*1.5-k;
   const ridge=pow(max(0,sin(w*PI)),1.17)*[9.31,14.81,8.731][k];
   return [u*25.63+1.299*t,7.87+ridge*(.803+.29*t*(k===1?1:-1))+.927*cos(t*PI)+1.453*t*t,
     -1.091+(19.65-4.4*u*u)*t+.681*sin(PI*3*u)]
 }
 const [nx,nz,shape]=[[40,22,shell],[32,20,crystal],[36,20,sail]][v];
 function point(i,j){
   const u=2*i/nx-1,t=2*j/nz-1;
   if(v!==1)return shape(u,t);
   // Sample the exact diagonal of each of the 40 large stone facets.
   const l=min(7,Math.floor(i/4)),h=min(4,Math.floor(j/4)),a=i/4-l,b=j/4-h;
   const p=(x,z)=>crystal((l+x)/4-1,(h+z)/2.5-1);
   const A=p(0,0),B=p(0,1),C=p(1,1),D=p(1,0);
   return A.map((q,k)=>q+(C[k]-q)*min(a,b)+(D[k]-q)*max(0,a-b)+(B[k]-q)*max(0,b-a))
 }
 const lattice=Array.from({length:nx+1},(_,i)=>Array.from({length:nz+1},(_,j)=>point(i,j)));
 const p=(i,j)=>lattice[i][j],skin=ctx.skin(.51);
 const stoneColours=[0xe3e0d7,0xcacac4,0xe8decb,0xc7d0d1,0xdce0db];
 function roof(M,sky){
   const stride=sky?2:1;
   for(let i=0;i<nx;i+=stride)for(let j=0;j<nz;j+=stride){
     const u=(i+stride*.5)*2/nx-1,t=(j+stride*.5)*2/nz-1;
     const a=p(i,j),b=p(i,j+stride),c=p(i+stride,j+stride),d=p(i+stride,j);
     const window=v===0?(u*u*4.6+(t-.117*u)**2*3.68<1||abs(u+.13*sin(4*t))<.11):
       v===1?(i>=14&&i<18||i>=20&&i<24&&j>=8&&j<12):
       (i>=11&&i<13||i>=23&&i<25||j>=8&&j<10&&abs(u)<.78);
     const col=v===0?(i%4===0?0xe0e3dc:chalk):v===1?stoneColours[(Math.floor(i/4)*2+Math.floor(j/4)*3)%5]:
        (Math.floor(i/12)===1?0xfaedd3:0xe6dcc4);
     const top=window?(sky?0x649399:mix(0x86baba,accent,.31)):col;
     M.face(a,b,c,d,top,window?(sky?metal:glass):v===1?stone:metal);
     if(sky)continue;
     skin(a,b,c,d);
     if(!window)M.face(up(c,-.51),up(b,-.51),up(a,-.51),up(d,-.51),v===0?0xe5d9c2:v===1?0xb08b72:drift,v?oak:stone);
     if(i%2===0||window){
       ribbon(m,up(a,.026),up(b,.026),.047,X,alloy,metal);
       band(m,a,b,-.71,-.48,v===2?teak:alloy,v===2?oak:metal);
       if(i%4===0)ribbon(f,up(a,-.724),up(b,-.724),.022,X,amber,lit)
     }
     if(window||j%4===0)ribbon(m,up(a,.027),up(d,.027),.04,Z,alloy,metal);
     if(window&&v!==2)ribbon(m,up(a,.032),up(c,.032),.027,X,alloy,metal);
     if(v===1&&i%4===j%4)ribbon(m,up(a,.058),up(c,.058),.069,Z,ink,metal)
   }
   function edge(a,b){
     band(M,a,b,-.525,.008,v===2?teak:chalk,v===2?oak:stone);
     band(M,a,b,-.67,-.525,ink,metal);
     if(!sky)band(m,a,b,-.734,-.67,amber,lit)
   }
   for(let j=0;j<nz;j+=stride)for(let i of [0,nx])edge(p(i,j),p(i,j+stride));
   for(let i=0;i<nx;i+=stride)for(let j of [0,nz])edge(p(i,j),p(i+stride,j))
 }
 roof(m,false);roof(far,true);
 function envelope(a,b,j,side,opening){
   const plinth=opening?4.52:side===1?.314:1.019;
   const full=v===1&&side!==1&&j%6<3||v===2&&side===-1&&j%3!==1;
   const base=full&&!opening?chalk:mix(0xb1ced1,accent,.24);
   for(let M of [m,far]){
     M.face(foot(a,plinth),foot(b,plinth),up(b,-.495),up(a,-.495),M===far&&!full?ink:base,full?stone:M===far?plain:glass);
     if(!opening)M.face(foot(a,.003),foot(b,.003),foot(b,plinth),foot(a,plinth),ink,stone);
     band(M,a,b,-.827,-.51,alloy,metal)
   }
   const lo=opening?4.319:0,h=min(a[1],b[1]);
   const n=Math.ceil(abs(a[1]-b[1])/1.227)+1;
   for(let k=0;k<n;k++){
     const x=between(a,b,k/n),z=between(a,b,(k+1)/n);
     wall(x,z,.183,lo,min(x[1],z[1])-.45)
   }
   m.pole(foot(a,plinth),up(a,-.447),.071,alloy,metal,6);
   f.pole(foot(a,plinth),foot(b,plinth),.044,brass,metal,6);
   for(let y=4.57;y<h-.71;y+=3.538)f.pole(foot(a,y),foot(b,y),.034,alloy,metal,5);
   if(opening){
     m.face(foot(a,4.314),foot(b,4.314),foot(b,4.52),foot(a,4.52),brass,metal);
     return
   }
   if(v===1&&j%2===0)ribbon(m,foot(a,plinth),up(b,-.51),.115,side?X:Z,alloy,metal);
   if(v===2&&side!==1||full){
     for(let i=0;i<3;i++){
       const q=between(a,b,(i+.5)/3);
       f.pole(foot(q,.235),up(q,-.51),.078,drift,oak,5)
     }
   }
   if(j%4===0){
     const base=[a[0]*.948,0,a[2]*.943],joint=foot(base,min(5.92,h*.66));
     m.pole(base,joint,.216,chalk,stone,8);
     m.pole(joint,up(a,-.626),.162,alloy,metal,6);
     f.pole(joint,up(b,-.626),.094,brass,metal,7);
     f.disc(base[0],.195,base[2],.299,.39,ink,metal,16);
     f.disc(base[0],.409,base[2],.311,.039,amber,lit,16);
     ctx.box(base[0],base[2],.519,.519,0,joint[1]+.095,'post');
     for(let q=0;q<3;q++){
       const e=between(joint,up(a,-.626),q/3),d=between(joint,up(a,-.626),(q+1)/3);
       wall(e,d,.212,e[1]-.042,min(d[1]+.013,h-.848),'post')
     }
   }
 }
 const iz=nz-2,ix=nx-3;
 for(let i=3;i<ix;i++){
   envelope(p(i,iz),p(i+1,iz),i,1,abs(i+.5-nx/2)<(v===1?3:2));
   envelope(p(i,2),p(i+1,2),i,-1,false)
 }
 for(let j=2;j<iz;j++)for(let i of [3,ix])envelope(p(i,j),p(i,j+1),j,0,false);
 const door=p(nx/2,iz)[2];
 for(let k of each){
   m.panel(k*3.868,2.223,door+.345,.324,4.446,1.479,chalk,stone);
   ctx.box(k*3.868,door+.345,.366,1.521,0,4.443,'post');
   f.panel(k*3.868,2.232,door+1.11,.276,4.353,.064,ink,metal);
   for(let u of each)f.panel(k*3.868+u*.115,2.22,door+1.153,.023,4.231,.024,amber,lit)
 }
 m.panel(0,4.545,door+.301,8.637,.45,2.041,alloy,metal);
 ctx.box(0,door+.301,8.637,2.041,4.251,4.783,'structure');
 f.panel(0,4.535,door+1.361,3.46,.935,.142,dark,metal);
 ctx.box(0,door+1.361,3.46,.15,4.058,5.012,'structure');
 R8.plaque(group,0,4.537,door+1.439,title,['S A I L   /   S C I E N C E','R I V E R   /   S T A G E','M A R I T I M E   /   L I B R A R Y'][v],3.37,0,{bg:'#183640',rim:'#e9c790'});
 for(let i=-17;i<=17;i++)f.panel(i*.209,4.281,door+.237,.096,.078,1.921,drift,oak);
 for(let k of each)f.panel(0,4.23,door+.225+k*.864,7.495,.028,.037,amber,lit);
 // Inlaid courses and a river compass carry the public walk indoors.
 for(let k of each)for(let i=0;i<2;i++)f.panel(k*(2.129+i*.129),.009,5.82,i?.032:.072,.016,31.96,i?brass:ink,metal);
 function compass(x,z,r,y=floorY){
   ring(f,x,y,z,r,.146,ink,stone,64);ring(f,x,y+.005,z,r-.192,.036,brass,metal,64);
   ring(f,x,y+.006,z,r*.56,.021,brass,metal);
   for(let i=0;i<16;i++){
     const q=(u,l)=>[x+sin((i+u)*PI/8)*l*r,y+.009,z+cos((i+u)*PI/8)*l*r];
     for(let k of each)f.face(q(0,.024),q(k*.415,.229),q(0,i%4===0?.827:i%2?.427:.629),q(0,.246),k===1?ink:brass,metal)
   }
 }
 compass(0,20.184,1.835);
 function pot(x,z,r=.74,y=0){
   f.disc(x,y+.323,z,r,.646,chalk,stone,20);f.disc(x,y+.635,z,r+.017,.056,brass,metal,20);
   f.disc(x,y+.667,z,r*.851,.022,0x443630,plain,16);
   ctx.box(x,z,r*1.8,r*1.8,y,y+.821,'pot');
   for(let i=0;i<21;i++){
     const a=i*2.4,h=.71+1.26*hash(i,x|0);
     const q=(t,k)=>{
       const w=.211*r*k*sin(t*PI),d=r*(.095+t*t*(.91+.519*hash(12,i)));
       return [x+d*sin(a)+w*cos(a),y+.638+h*(t+.37*sin(t*PI)-.331*t*t)-abs(w)*.62,z+d*cos(a)-w*sin(a)]
     };
     for(let j=0;j<4;j++)for(let k of each){
       const t=.004+.248*j;
       f.face(q(t,0),q(t,k),q(t+.248,k),q(t+.248,0),[0x517756,0x306459,0x75945c][(i+k+3)%3])
     }
   }
 }
 function settle(x,z,w,y=0,a=0){
   const piece=(u,h,d,W,H,D,c,mat,r=0)=>f.panel(x+u*cos(a)+d*sin(a),y+h,z-u*sin(a)+d*cos(a),W,H,D,c,mat,r,[0,a,0]);
   piece(0,.241,0,w-.125,.169,.835,teak,oak);
   for(let k of each){
     piece(k*w*.396,.112,0,.134,.224,.753,brass,metal);
     piece(k*w*.247,.401,.024,w*.485,.175,.829,milk,wool,.06);
     piece(k*w*.247,.498,.024,.361,.031,.85,accent,wool)
   }
   piece(0,.619,-.354,w,.418,.171,ink,wool,.047);
   ctx.box(x,z,w,.932,y,y+.841,'seat',a)
 }
 function counter(x,z,caption,goods){
   const w=4.826;
   f.panel(x,.527,z,w-.163,1.054,1.063,ink,oak,.07);
   f.panel(x,1.101,z,w,.132,1.268,chalk,stone,.052);
   ctx.box(x,z,w,1.268,0,1.167,'wall');
   for(let j=-17;j<=17;j++)f.panel(x+j*.129,.546,z+.538,.056,.828,.066,drift,oak);
   f.panel(x,.985,z+.565,4.441,.026,.019,amber,lit);
   for(let k of each){
     f.pole([x+k*2.24,.94,z-.379],[x+k*2.24,3.482,z-.379],.045,alloy,metal,9);
     ctx.box(x+k*2.24,z-.379,.11,.11,1.13,3.5,'post')
   }
   f.panel(x,3.43,z,4.634,.092,1.091,teak,oak);
   ctx.box(x,z,4.634,1.091,3.374,3.489,'structure');
   for(let j=-2;j<=2;j++)f.disc(x+j*.811,3.373,z,.082,.048,amber,lit,10);
   const stock=goods.map((key,j)=>({key,x:(j-1.5)*1.063,y:1.167,z:-.073,scale:.95}));
   const browse=ctx.counter(caption,x,0,z,0,stock);
   action(x,0,z+1.619,2.338,caption+' · 挑选实物',browse)
 }
 function play(kind,label,buttons,lens,update,free){
   const s={kind:'pearlP'+kind,title:label,buttons:[
     ...buttons,['KeyF','留影',()=>Trips.snapshot(title+' · '+label)],['KeyE','离开',()=>Trips.leave(true),'main']
   ],lens:()=>lens(s),tick:dt=>update(s,dt),free};
   s.enter=()=>update(s,0);Trips.begin(s)
 }
 function gaze(a,b,fov){Trips.gaze(ctx.at(...a),ctx.at(...b),fov)}
 const portrait=()=>innerHeight>innerWidth;
 // Single-mesh instruments. Buffers retain their topology and are only
 // rewritten on a user edit. Animation uses the local pivot of the mesh.
 function instrument(name,x,y,z,design,material=lit){
   const g=new T.BufferGeometry(),o=new T.Mesh(g,material);
   o.name=name;o.position.set(x,y,z);group.add(o);
   function update(){
     const pts=[],rgb=[],ix=[],color=new T.Color();
     function quad(a,b,c,d,t){
       const i=pts.length/3;color.set(t);
       for(let p of [a,b,c,d]){pts.push(...p);rgb.push(color.r,color.g,color.b)}
       ix.push(i,i+1,i+2,i,i+2,i+3)
     }
     design(quad);
     for(let [key,data] of [['position',pts],['color',rgb]]){
       let a=g.getAttribute(key);
       if(!a)g.setAttribute(key,new T.Float32BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
       else{a.array.set(data);a.needsUpdate=true}
     }
     if(!g.index)g.setIndex(ix);
     if(material!==lit){g.computeVertexNormals();g.attributes.normal.setUsage(T.DynamicDrawUsage)}
     g.computeBoundingSphere();g.computeBoundingBox()
   }
   update();return {o,update}
 }
 const wrap=(x,n)=>(x%n+n)%n;
 // Forecourt signature: a meridian arch, two folded stone brows, or
 // a bowed timber portico with a truss like the luff of a sail.
 function threshold(){
   for(let k of each){
     const x=18.873*k,z=18.048;
     settle(12.06*k,19.412,4.392,0,k*.137);
     pot(8.612*k,19.314,.793);
     ring(f,x,.016,z,3.143,.104,brass,metal,48);
     ring(f,x,.022,z,3.01,.154,ink,stone,48);
     m.disc(x,.154,z,2.256,.308,ink,metal,28);
     m.disc(x,.357,z,2.122,.109,chalk,stone,28);
     ctx.box(x,z,4.38,4.38,0,.408,'wall');
     for(let i=0;i<9;i++){
       const a=i*TW/9,H=3.555+1.99*sin(i*.701+v);
       function leaf(t,b){
         const r=.553+.977*sin(t*2.1),w=b*(.057+.312*sin(t*PI)),q=a+k*t*(v===0?2.248:v===1?.132:.843);
         return [x+r*cos(q)-w*sin(q),.409+t*H,z+r*sin(q)+w*cos(q)]
       }
       for(let j=0;j<8;j++){
         const t=j/8,d=(j+1)/8;
         m.face(leaf(t,-1),leaf(t,1),leaf(d,1),leaf(d,-1),i%2?accent:alloy,metal);
         ribbon(f,leaf(t,1),leaf(d,1),.023,X,amber,lit)
       }
     }
     ctx.box(x,z,3.36,3.36,.405,5.986,'structure');
     // Secondary sun-control fins: warm metal on the shell, dark stone
     // folded cheeks at the theatre, laminated cedar on the library.
     for(let i=0;i<13;i++){
       const a=p(k<0?3+Math.floor(i/2):ix-Math.floor(i/2),iz);
       const b=p(k<0?4+Math.floor(i/2):ix-1-Math.floor(i/2),iz);
       const pt=between(a,b,i%2?.669:.168);
       const w=v===0?.266:v===1?.683:.427;
       const high=min(a[1],b[1])-1.43;
       const q=[pt[0],high,pt[2]+.248];
       const tip=[q[0]+k*.349,high-.174,q[2]+w];
       m.face(foot(q,.44),foot(tip,.44),tip,q,v===0?alloy:v===1?stoneColours[i%5]:drift,v===2?oak:v===1?stone:metal);
       band(f,foot(q,.436),foot(tip,.436),0,.04,brass,metal);
       f.pole(foot(tip,.483),tip,.031,i%3===0?amber:alloy,i%3===0?lit:metal,5);
       wall(q,tip,.114,.04,high,'post')
     }
   }
   const D=door;
   if(v===0){
     for(let j of [-1,0,1]){
       const q=t=>[7.316*cos(t*PI),.316+8.182*sin(t*PI),D+1.294+j*.384+sin(t*PI)*1.37];
       const path=Array.from({length:25},(_,i)=>q(i/24));
       m.pipe(path,j===0?.196:.079,j===0?alloy:brass,metal,7,30);
       if(j===0)for(let i=0;i<24;i++){
         const a=path[i],b=path[i+1];
         wall(a,b,1.017,max(0,min(a[1],b[1])-.163),max(a[1],b[1])+.163,'structure');
         ribbon(f,up(a,-.21),up(b,-.21),.023,Z,amber,lit)
       }
     }
   }else if(v===1){
     const ceiling=ctx.skin(.271);
     for(let k of each)for(let i=0;i<5;i++){
       const q=(j,d)=>[k*j*1.668,5.627+.298*j-(j%2)*.394-.498*d,D+.277+d*(4.17-.24*j)];
       const a=q(i,0),b=q(i,1),c=q(i+1,1),d=q(i+1,0);
       m.face(a,b,c,d,i%2?alloy:chalk,metal);ceiling(a,b,c,d);
       m.face(up(c,-.271),up(b,-.271),up(a,-.271),up(d,-.271),drift,oak);
       band(m,b,c,-.271,0,brass,metal);band(f,b,c,-.317,-.275,amber,lit);
       if(i===4){m.pole(foot(c,.014),up(c,-.271),.145,alloy,metal,7);ctx.box(c[0],c[2],.314,.314,0,c[1]-.283,'post')}
     }
   }else{
     for(let k of each){
       for(let i=0;i<5;i++){
         const q=t=>[k*(4.017+4.1*t),4.757+2.58*t-.419*sin(t*PI),D+1.46-.331*i];
         const path=Array.from({length:14},(_,j)=>q(j/13));
         m.pipe(path,.097,i===2?brass:drift,i===2?metal:oak,7,14);
         if(i===0)for(let j=0;j<13;j++)wall(path[j],path[j+1],2.995,path[j][1]-.081,path[j+1][1]+.081,'structure')
       }
       m.pole([k*8.117,.023,D+.763],[k*8.117,7.466,D+.763],.184,brass,metal,9);
       ctx.box(k*8.117,D+.763,.39,.39,0,7.563,'post');
       for(let t of [.39,.62,.91])f.pole([k*8.117,7.326,D+.763],[k*(4.017+4.1*t),4.757+2.58*t-.419*sin(t*PI),D+.763],.023,brass,metal,5)
     }
   }
 }
 threshold();
 // Furnish the occupied floor with courses of local stone, following the
 // surveyed edges of each wall instead of covering the river apron.
 for(let i=3;i<ix;i++)for(let j=2;j<iz;j++){
   const corner=(u,w)=>foot(p(u,w),.006);
   const slab=mix(chalk,v===1?0x725349:v===2?0xb99c77:0xbeced3,.174+.052*hash(i,j));
   f.face(corner(i,j),corner(i,j+1),corner(i+1,j+1),corner(i+1,j),slab,stone)
 }
 for(let k of each){
   const x=k*3.42;
   for(let j=-6;j<10;j++){
     const z=j*1.904;
     f.panel(x,.014,z,.106,.013,.106,brass,metal,0,[0,PI*.25,0]);
     f.panel(x,.023,z,.047,.012,.047,amber,lit,0,[0,PI*.25,0])
   }
 }
 // Suspended pieces use true attachment points from the corresponding
 // shell mesh. Each drop has a separate, shallow collision envelope.
 function drop(i,j,h,rad,mode){
   const a=p(i,j),x=a[0],z=a[2];
   if(a[1]<h+1.54)return;
   f.pole(foot(a,h),up(a,-.5),.016,alloy,metal,5);
   ctx.box(x,z,.044,.044,h+.24,a[1]-.527,'pendant');
   ctx.box(x,z,rad*2.01,rad*2.01,h-.22,h+.36,'pendant');
   if(mode===1){
     const q=(k,H,r)=>[x+r*sin(k*PI/3),h+H,z+r*cos(k*PI/3)];
     for(let k=0;k<6;k++){
       f.face(q(k,.257,.073),q(k,.056,rad),q(k+1,.056,rad),q(k+1,.257,.073),k%2?brass:alloy,metal);
       f.face(q(k,.056,rad),q(k,-.201,.041),q(k+1,-.201,.041),q(k+1,.056,rad),k%2?amber:milk,lit)
     }
   }else{
     f.disc(x,h,z,rad,.067,alloy,metal,14);
     f.disc(x,h-.048,z,.864*rad,.048,amber,lit,14)
   }
 }

 function brassRail(a,b,y){
   const n=Math.ceil(hypot(b[0]-a[0],b[2]-a[2])/1.84);
   m.face(foot(a,y+.09),foot(a,y+1.047),foot(b,y+1.047),foot(b,y+.09),0xa6cfcf,glass);
   m.pole(foot(a,y+1.088),foot(b,y+1.088),.047,brass,metal,7);
   for(let i=0;i<=n;i++){
     const q=between(a,b,i/n);
     f.pole(foot(q,y),foot(q,y+1.089),.029,alloy,metal,6)
   }
   wall(a,b,.107,y-.045,y+1.123,'rail')
 }
 function science(){
   for(let k of each){
     f.panel(k*7.316,.166,door+1.294,.612,.332,1.164,alloy,metal);
     ctx.box(k*7.316,door+1.294,.619,1.166,0,.333,'post');
     // Trace a logarithmic strand of light through the high hall.
     for(let j=0;j<11;j++)drop(nx/2+k*(3+j),11+Math.round(2.45*sin(j*.62)),12.74+1.83*sin(j*.484+k),.218+.147*cos(j*.753),0)
   }
   for(let i=0;i<4;i++){
     const y=10.385+.482*i,r=2.166+i*.394;
     f.hoop(0,y,-3.7,r,.059,alloy,metal,'y',27);
     f.hoop(0,y-.044,-3.7,r,.022,amber,lit,'y',27)
   }
   ctx.box(0,-3.7,6.938,6.938,10.273,11.914,'pendant');
   for(let i of [18,22])for(let j of [7,11]){
     let a=p(i,j);
     f.pole(foot(a,10.39),up(a,-.5),.018,brass,metal,6);
     ctx.box(a[0],a[2],.045,.045,10.44,a[1]-.51,'pendant')
   }
   // Two visitor levels share an unobstructed lift landing. World yaw
   // looks outwards along local +Z, so the car is behind the door.
   const h=6.24,x=11.4,z=4.42,levels=[0,h];
   const stops=levels.map(y=>{
     const p=ctx.at(x,y,z);
     return {x:p.x,y:p.y,z:p.z,yaw:PI-lot.a,pitch:-.097}
   });
   const dz=z-1.688;
   m.panel(x,4.919,dz-1.891,3.799,9.834,3.782,0x90c0c4,glass);
   ctx.box(x,dz-1.891,3.88,3.827,0,10.019,'structure');
   // The glazed cabin frame terminates below the perforated shell.
   for(let k of each)for(let t of [-.061,-3.69])m.panel(x+1.83*k,4.912,dz+t,.137,9.824,.143,alloy,metal);
   m.panel(x,9.876,dz-1.886,3.985,.235,4.022,ink,metal);
   levels.forEach((y,i)=>{
     for(let k of each){
       f.panel(x+k*.57,y+1.289,dz+.024,1.129,2.578,.092,0x64777b,metal);
       f.panel(x+k*.062,y+1.297,dz+.079,.023,2.426,.022,amber,lit);
       f.panel(x+k*1.206,y+1.326,dz+.054,.127,2.652,.147,brass,metal);
       for(let j=0;j<5;j++)f.panel(x+k*(1.323+.09*j),y+1.309,dz+.024,.052,2.622,.108,teak,oak)
     }
     f.panel(x,y+2.712,dz+.065,3.56,.173,.172,ink,metal);
     for(let k of each)f.pole([x+.165*k,y+2.653+i*.119,dz+.167],[x,y+2.772-i*.119,dz+.167],.021,amber,lit,5);
     action(x,y,z,1.995,i?'乘观景梯回到一楼':'乘观景梯到云帆露台',()=>Lift10.ride({id:lot.id,title,stops,from:i+1,to:2-i,depth:1.688,half:1.109,clearance:5.596}))
   });
   m.panel(10.307,h-.236,7.147,11.85,.472,8.814,chalk,stone);
   ctx.box(10.307,7.147,11.85,8.814,h-.472,h,'slab');
   for(let k of each){
     const u=10.307+k*5.925;
     brassRail([u,0,2.74],[u,0,11.55],h);
     brassRail([u,0,2.74],[x+1.93*k,0,2.74],h);
     for(let q of [3.31,10.995]){
       const a=u-k*.631;m.disc(a,2.885,q,.171,5.77,chalk,stone,14);
       ctx.box(a,q,.376,.376,0,5.78,'post');
       f.disc(a,.189,q,.216,.378,brass,metal,12)
     }
   }
   brassRail([4.382,0,11.55],[16.232,0,11.55],h);
   for(let i=0;i<18;i++)f.panel(4.747+.65*i,h-.512,7.113,.117,.098,8.421,drift,oak);
   f.panel(10.307,h-.133,11.564,11.85,.033,.018,amber,lit);
   settle(7.71,7.13,3.84,h);pot(5.39,9.618,.57,h);
   // The observation action is at eye level on a real brass alt-azimuth
   // mount. Its lens starts beyond the exit pupil, inside the balustrade.
   const ox=8.337,oz=10.793;
   for(let j=0;j<3;j++){
      const a=j*TW/3;
      const u=ox+.431*cos(a),v=oz+.431*sin(a);
      f.pole([u,h+.039,v],[ox,h+1.194,oz],.043,teak,oak,10);
      f.disc(u,h+.031,v,.074,.062,brass,metal,9)
   }
   f.disc(ox,h+1.193,oz,.147,.091,brass,metal,18);
   for(let k of each)f.pole([ox+k*.091,h+1.231,oz],[ox+k*.159,h+1.512,oz],.033,alloy,metal,8);
   const barrel=(u,v,r,c)=>f.pole([ox,h+1.531-u*.091,oz+u],[ox,h+1.531-v*.091,oz+v],r,c,metal,22);
   barrel(-.456,-.218,.074,dark);barrel(-.263,.376,.143,brass);
   barrel(.295,.477,.169,ink);barrel(.468,.486,.144,0x2c858e);
   for(let j=0;j<5;j++)barrel(-.281+j*.019,-.27+j*.019,.152,alloy);
   ctx.box(ox,oz,.963,.976,h,h+1.734,'scope');
   const q=PearlInteriors1042.gallery(ctx,h,2,ink,2.76);
   PearlInteriors1042.station(ctx,q,'sky',13.971,7.578,1,1.617,true);
   // Weather-station case beneath the viewing deck, off the cross aisle.
   const under=PearlInteriors1042.gallery(ctx,0,1,ink,h-.568);
   PearlInteriors1042.station(ctx,under,'chart',13.784,7.381,1,1.63,true);
   action(8.337,h,9.74,1.891,'露台 · 江湾观测镜',()=>{
     let zoom=0;
     play('Deck','江湾观测镜',[['KeyQ',()=>zoom?'全景':'望远',()=>zoom=1-zoom]],
       s=>gaze([8.337,h+1.512,11.32],[8.337+26*sin(s.pan),h-.88+18*s.tilt,10.486+26*cos(s.pan)],zoom?28:68),
       ()=>Trips.status(zoom?'长焦 · 河面':'广角 · 澜江两岸','拖动跟随船影，Q 切换焦距。'))
   });
   counter(-10.31,8.092,'星图小铺',['lens','lamp','postcard','glass']);
   // Armillary on a stepped drum, with two orbital planes, sun fins and
   // a moving white satellite controlled by the visitor.
   compass(0,-3.7,4.178);
   for(let [y,r,d,col,mat] of [[.136,3.151,.272,ink,metal],[.298,2.99,.052,amber,lit],[.428,2.89,.21,chalk,stone],[.776,.667,.61,alloy,metal]]){
     m.disc(0,y,-3.7,r,d,col,mat,36)
   }
   ctx.box(0,-3.7,5.94,5.94,0,.556,'structure');
   ctx.box(0,-3.7,6.994,2.584,.547,8.87,'structure');
   const y0=4.802;
   f.pole([0,1.053,-3.7],[0,4.775,-3.7],.064,alloy,metal,8);
   for(let k of each){
     f.pipe([[0,.714,-3.7],[k*1.86,1.161,-3.7],[k*3.421,3.137,-3.7],[k*3.484,y0,-3.7]],.119,brass,metal,8,19);
     f.hoop(0,y0,-3.7,3.287+k*.09,.041,k>0?alloy:amber,k>0?metal:lit,'z',60);
     f.primitive(new T.TorusGeometry(2.142,.049,6,52),0,y0,-3.7,1,1,1,brass,metal,[k*.52,0,k*.38])
   }
   f.bulb(0,y0,-3.7,.836,.836,.836,0xffc977,lit);
   for(let i=0;i<48;i++){
     const a=i*TW/48,u=i%4?3.11:2.914;
     f.pole([u*sin(a),y0+u*cos(a),-3.7],[3.24*sin(a),y0+3.24*cos(a),-3.7],.022,i%4?alloy:amber,i%4?metal:lit,6)
   }
   const orbit=instrument('卫星 · 指针',0,y0,-3.48,face=>{
     for(let i=0;i<36;i++){
       const p=(j,r)=>[sin(j*TW/36)*r,2.775+cos(j*TW/36)*r,.04];
       face(p(i,.009),p(i,.236),p(i+1,.236),p(i+1,.009),milk)
     }
     face([-.58,2.706,0],[.58,2.706,0],[.58,2.833,0],[-.58,2.833,0],accent)
   }).o;
   const target=instrument('交会 · 导航窗',0,y0,-3.459,face=>{
     for(let i=-5;i<5;i++){
       const p=(j,r)=>[sin(j*.039)*r,cos(j*.039)*r,.012];
       face(p(i,2.444),p(i,3.103),p(i+1,3.103),p(i+1,2.444),0xd66a41)
     }
   }).o;
   let orbitalSession=false;
   ctx.tick((t,dt)=>{if(!orbitalSession)orbit.rotation.z+=min(.12,dt)*.153});
   action(0,0,1.387,2.39,'天体仪 · 捕捉交会',()=>{
     let score=0,miss=0,angle=-1.884,message='等白色卫星进入橙色扇区';
     orbitalSession=true;
     const targets=[.14,2.816,5.396];
     function snap(){
       if(score===3){score=miss=0;angle=-1.884;message='新轨道已就绪';return}
       if(cos(angle-targets[score])>=cos(.193)){score++;message=score===3?'三次交会成功':'捕捉成功 · 轨道加速'}
       else{miss++;message='偏离窗口 · 等下一圈'}
     }
     play('Orbit','捕捉交会',[['Space',()=>score===3?'再来':'捕捉',snap]],
      s=>gaze([sin(s.pan)*1.457,4.293+s.tilt,6.087],[0,y0,-3.7],portrait()?75:49),
      (s,dt)=>{
        if(score<3)angle+=dt*(.984+score*.288);
        target.rotation.z=targets[min(2,score)];orbit.rotation.z=angle;
        Trips.status(message,'空格捕捉 · 交会 '+score+'/3 · 偏离 '+miss+' 次',score/3)
      },()=>orbitalSession=false)
   });
   // Light traces on a dark ceramic interference table.
   const wx=-11.37,wz=-3.23;
   f.panel(wx,2.894,wz,6.52,5.788,.671,chalk,stone,.156);
   f.panel(wx,3.017,wz+.354,6.122,4.213,.112,dark,metal,.048);
   ctx.box(wx,wz,6.56,.871,0,5.81,'wall');
   for(let i=-9;i<=9;i++)f.panel(wx+i*.31,3.02,wz+.416,.008,3.924,.007,0x476064,metal);
   for(let i=-6;i<=6;i++)f.panel(wx,3.02+i*.3,wz+.421,5.813,.01,.009,0x476064,metal);
   let amp=1,num=1,stage=0;
   const pairs=[[3,2],[1,4],[4,3]];
   const wave=instrument('弦波 · 叠合',wx,3.02,wz+.45,face=>{
     for(let a of [0,1])for(let i=0;i<168;i++){
       const [r,n]=a?[amp,num]:pairs[min(stage,2)];
       const q=(j,s)=>[-2.85+5.7*j/168,r*.384*sin(n*TW*j/168)+s*(a?.036:.081),a*.01];
       face(q(i,1),q(i+1,1),q(i+1,-1),q(i,-1),a?0x64e9ef:0xffb563)
     }
   });
   action(wx,0,-.983,1.987,'波动实验 · 重叠两条弦波',()=>{
     amp=num=1;stage=0;wave.update();
     const alter=i=>()=>{if(stage<3){if(i)amp=amp%4+1;else num=num%4+1;wave.update()}};
     let note='';
     play('Wave','弦波实验',[['KeyA','调振幅',alter(1)],['KeyD','调周期数',alter(0)],['Space',()=>stage===3?'重来':'校验',()=>{
       if(stage===3){amp=num=1;stage=0;note=''}
       else if(amp===pairs[stage][0]&&num===pairs[stage][1]){stage++;note='已叠合'}
       else note=amp!==pairs[stage][0]?'再比一比波峰高度':'再数一数完整周期';
       wave.update()
     }]],s=>gaze([wx+.47*sin(s.pan),3.1+s.tilt*.4,5.293],[wx,3.02,wz],portrait()?75:43),
     ()=>Trips.status(stage===3?'完成三次叠合':'振幅 '+amp+' 格 · 周期数 '+num+'　'+note,'调节青线，让它覆盖橙线 · 空格校验',stage/3))
   });
   for(let k of each){
     settle(k*7.326,-9.217,4.939,0,k*.337);pot(k*14.424,-7.91);
     for(let j=0;j<5;j++){
       const u=k*(3.288+j*2.16);
       const y=5.15+1.58*cos(j*1.23);
       f.pole([u,1.05,-11.245],[u,y,-11.245],.072,alloy,metal,7);
       f.disc(u,.601,-11.245,.592,1.201,stoneColours[j],stone,19);
       f.bulb(u,y,-11.245,.58,.58,.58,[0xb57958,0x8aa4bc,brass,ink,0xa2b5b0][j],metal);
       f.hoop(u,y,-11.245,.799,.031,amber,lit,'y',18);
       ctx.box(u,-11.245,1.175,1.175,0,y+.58,'structure')
     }
   }
 }
 function theatre(){
   // Tiers of cut-glass pendants focus towards the proscenium.
   for(let j=0;j<5;j++)for(let i=0;i<11;i++){
     const r=abs(i-5),h=7.082+.581*r+.391*cos(j*1.132);
     drop(11+i,8+j*2,h,.191+.061*(r%3),1)
   }
   // Annular fillets pick out the cuts in the high stone surfaces.
   for(let k of each)for(let i=0;i<8;i++){
     const a=p(k===1?20+i:12-i,iz),b=p(k===1?21+i:11-i,iz);
     const u=between(a,b,.512);
     const toe=[u[0],max(3.09,u[1]*(.534+.132*cos(i*1.84))),u[2]+.705];
     const A=up(a,-.783),B=up(b,-.783);
     m.face(A,B,toe,A,i%3?stoneColours[i%5]:brass,i%3?stone:metal);
     f.pole(A,toe,.042,brass,metal,6);
     f.pole(B,toe,.031,amber,lit,6);
     wall(a,b,1.405,toe[1]-.016,min(a[1],b[1])-.649,'structure')
   }
   // A broad stage with a four-riser central stair, a folded acoustic shell,
   // independent kinetic fans and an illuminated cue rail over the apron.
   const H=.72;
   m.panel(0,.36,-8.634,21.8,.72,6.492,teak,oak);
   ctx.box(0,-8.634,21.8,6.492,0,H,'slab');
   for(let j=0;j<4;j++){
     const z=-3.813-.45*j,h=(1+j)*.18;
     f.panel(0,h/2,z,4.596,h,.451,drift,oak);
     f.panel(0,h-.054,z+.225,4.413,.019,.013,amber,lit);
     ctx.box(0,z,4.596,.453,0,h,'slab')
   }
   for(let k of each){
     f.panel(k*6.664,.467,-5.349,8.237,.093,.077,brass,metal);
     for(let i=0;i<5;i++)f.disc(k*(3.138+1.512*i),.756,-5.724,.12,.067,amber,lit,10)
   }
   for(let i=-22;i<=22;i++){
     const x=i*.449,z=-10.973+.008*x*x,h=7.237-.013*x*x;
     m.panel(x,H+h*.5,z,.473,h,.252,i%3?dark:ink,metal,0,[0,-.016*x,0]);
     f.panel(x+.209,H+h*.5,z+.136,.018,h,.036,brass,metal);
     if(i%3===0)f.panel(x,H+.87,z+.146,.016,1.56,.037,i%2?amber:0x99dede,lit)
   }
   ctx.box(0,-10.579,20.34,1.34,H,7.974,'wall');
   for(let k of each){
     for(let j=0;j<28;j++){
       const x=k*(7.35+.166*j),z=-8.974+2.3*j/28+.206*sin(j*PI*.47);
       const h=6.81+.833*cos(j*.227);
       f.panel(x,H+h*.5,z,.211,h,.317,j%2?0x773540:0x974755,wool,0,[0,k*(.37+.447*sin(j)),0]);
       f.panel(x,1.18,z+.168,.153,.084,.041,brass,metal)
     }
     wall([k*7.37,0,-8.974],[k*11.833,0,-6.72],.87,.011,8.411);
     for(let i=0;i<11;i++){
       const x=k*(12.6+i*.557),z=-7.19+i*.214,h=5.935+.947*cos(i*.617);
       f.panel(x,h/2,z,.435,h,.27,i%2?drift:teak,oak,0,[0,k*-.41,0]);
       f.panel(x,h-.14,z+.154,.381,.047,.092,amber,lit)
     }
     wall([k*12.443,0,-7.281],[k*18.384,0,-4.919],.394,0,6.88)
   }
   for(let j=0;j<6;j++){
     const z=-8.61+j*.465;
     const p=i=>[(i-12)*.929,7.71-.0126*(i-12)**2+.061*j,z];
     for(let i=0;i<24;i++){
       const a=p(i),b=p(i+1);
       band(f,a,b,-.229,0,j%2?teak:drift,oak);
       ribbon(f,up(a,-.208),up(b,-.208),.113,Z,brass,metal);
       if(j%2===1)band(f,a,b,-.251,-.217,amber,lit)
     }
   }
   ctx.box(0,-7.459,22.397,2.671,5.568,8.069,'pendant');
   // Rows are split by an open promenade and two side aisles.
   for(let j=0;j<5;j++)for(let k of each){
     const first=2.926+.139*j;
     for(let i=0;i<8;i++){
       const x=k*(first+i*1.031),z=.429+j*1.452-.013*(abs(x)-3)**2,a=k*abs(x)*.036;
       const seat=(u,y,d,w,h,b,col,mat)=>f.panel(x+cos(a)*u+sin(a)*d,y,z-d*cos(a)+u*sin(a),w,h,b,col,mat,0,[0,-a,0]);
       seat(0,.269,.055,.376,.538,.57,dark,metal);
       seat(0,.503,.036,.884,.193,.793,i%3?0x97485a:0xac5961,wool);
       seat(0,.773,-.346,.909,.844,.184,0x854052,wool);
       for(let l=0;l<4;l++)seat(0,1.191+.021*l,-.346,.837-.097*l,.029,.181-.033*l,0x974354,wool);
       seat(0,.766,-.454,.772,.424,.031,teak,oak);
       seat(0,1.019,-.454,.824,.062,.054,brass,metal);
       for(let s of each)seat(.449*s,.672,.048,.069,.109,.738,drift,oak);
       ctx.box(x,z,.987,.939,0,1.269,'seat',-a)
     }
   }
   for(let k of each)for(let j=0;j<8;j++){
     const x=k*(16.581+.47*sin(j*.5)),z=-3.57+1.654*j,h=5.981+1.41*cos(j*.52);
     f.panel(x,h*.5,z,.281,h,1.426,j%3?teak:drift,oak,0,[0,.251*k,0]);
     f.panel(x-.166*k,h*.52,z-.46,.056,h*.81,.034,amber,lit);
     ctx.box(x,z,.36,1.453,0,h,'wall',k*.251)
   }
   counter(-12.74,9.389,'幕间茶点',['coffee','cake','tea','juice']);
   pot(-8.31,9.137,.635);pot(12.18,10.02);
   compass(0,10.23,1.82);
   const fans=each.map(k=>instrument('织潮 · 折扇',k*3.076,4.099,-9.33,face=>{
     for(let i=0;i<20;i++){
       const a=TW*i/20;
       function blade(t,b){
         const r=.267+2.46*t,angle=a+.63*t+b*(.017+.152*sin(t*PI));
         return [r*cos(angle),r*sin(angle),.34*sin(PI*t)+.23*b*sin(PI*t)]
       }
       for(let j=0;j<9;j++){
         const t=j/9,u=(j+1)/9;
         for(let b of each)face(blade(t,0),blade(t,b),blade(u,b),blade(u,0),b===1?
           [0xdc9a69,0xedc27b,0x83bebb,0xbacdd9][(i+(k>0?1:0))%4]:[0x7c3448,0x9e6146,0x336279,0x525987][i%4]);
         face(blade(t,.961),blade(t,1.04),blade(u,1.04),blade(u,.961),milk)
       }
     }
   }).o);
   for(let k of each){
     f.pole([3.076*k,4.099,-10.84],[3.076*k,4.099,-8.738],.182,brass,metal,12);
     f.hoop(3.076*k,4.099,-9.476,2.925,.035,amber,lit,'z',64);
     ctx.box(3.296*k,-9.296,6.178,2.181,1.006,7.226,'structure')
   }
   let beat=1.54,act=0,frozen=false,gameOn=false;
   // The marker travels across real engraved positions on the stage edge.
   const barZ=-5.931;
   f.panel(0,.748,barZ,10.124,.056,.127,ink,metal);
   ctx.box(0,barZ,10.124,.165,.719,.812,'slab');
   for(let i=-8;i<=8;i++){
     const x=i*.58;
     f.panel(x,.788,barZ,.489,.044,.129,alloy,metal);
     if([-5,0,5].includes(i))f.panel(x,.788,barZ+.071,.469,.047,.054,[0x8dd5d7,amber,0xf2a5a7][1+i/5],lit)
   }
   const cue=instrument('追光游标',0,.982,barZ+.129,face=>{
     face([-.136,.182,0],[.136,.182,0],[.084,.029,0],[0,-.098,0],milk);
     face([-.136,.182,0],[-.081,.031,0],[0,-.098,0],[0,.151,0],milk)
   }).o;
   function pose(t){
     for(let i=0;i<2;i++){
       const a=fans[i],k=2*i-1;
       a.rotation.z=(act===1?1:k)*(t*(.27+act*.138)+.164*sin(2*t));
       a.position.y=4.099+(act===1?.35*sin(1.81*t+k*1.571):act===2?.243*cos(2.2*t):0);
       a.position.x=k*(3.076+(act===2?.491*(.5+.5*sin(t*2.2)):0));
       a.rotation.y=k*(.138+.154*sin(t*.691+k));
       a.scale.setScalar((act===1?.884:.901)+.087*sin(t*(act+1)*.94+k*1.473))
     }
     cue.position.x=4.626*sin(t*1.357)
   }
   pose(beat);ctx.tick((t,dt)=>{if(!gameOn&&!frozen){beat+=min(.124,dt);pose(beat)}});
   action(0,0,-2.239,1.872,'织潮 · 观看舞台机械演出',()=>{
     let view=0;
     play('Show','织潮',[
       ['KeyC','换座',()=>view=(view+1)%3],['KeyQ','换幕',()=>act=(act+1)%3],
       ['Space',()=>frozen?'继续':'定格',()=>frozen=!frozen]
     ],s=>gaze([[0,2.19,3.822],[-6.177,2.82,-2.263],[4.81,4.778,-.997]][view],[s.pan*1.29,3.84+s.tilt,-9.2],portrait()?79:view===1?65:47),
     ()=>Trips.status(['初潮','对流','花汛'][act]+' · '+['池座','侧台','高位'][view],'Q 换幕 · 空格定格 · 拖动调整构图'),
     ()=>{frozen=false})
   });
   f.panel(13.724,.462,4.139,2.293,.924,1.162,dark,oak,.055);
   f.panel(13.724,.979,4.139,2.376,.108,1.26,brass,metal,.039);
   for(let i=0;i<11;i++){
     f.panel(12.811+.181*i,1.038,4.094,.056,.015,.743,ink,metal);
     f.panel(12.811+.181*i,1.086,4.095+.264*cos(i*2),.129,.082,.136,i%2?amber:accent,i%2?lit:plain)
   }
   ctx.box(13.724,4.139,2.372,1.264,0,1.129);
   action(13.724,0,5.947,1.889,'追光控制台 · 三幕落灯',()=>{
     let count=0,miss=0;gameOn=true;beat=-1.139;pose(beat);
     function strike(){
       if(count===3){count=miss=0;beat=-1.139;pose(beat);return}
       if(abs(cue.position.x-2.9*(count-1))<.493){count++;act=min(count,2)}else miss++
     }
     play('Cue','三幕落灯',[['Space',()=>count===3?'再演':'落灯',strike]],
       s=>gaze([.26*s.pan,2.179,3.44],[0,3.372,-8.5],portrait()?78:52),
       (s,dt)=>{
         if(count<3){beat+=dt*(.762+count*.136);pose(beat)}
         Trips.status(count===3?'三幕就绪 · 偏离 '+miss+' 次':['左侧青灯','中间金灯','右侧粉灯'][count]+' · '+count+'/3','白色游标到达指定灯位时按空格。',count/3)
       },()=>{gameOn=false;frozen=false;act=0})
   });
 }
 function library(){
   // The ribs terminate on the reading room cornice. A narrow light slot
   // between the three sail ridges marks each of the two cross aisles.
   for(let i of [5,10,17,23,29,32]){
     const arch=[];
     for(let j=2;j<=iz;j++)arch.push(up(p(i,j),-.92));
     f.pipe(arch,.121,teak,oak,7,22);
     for(let j=3;j<iz;j+=3){
       const q=p(i,j);f.pole(up(q,-.88),up(q,-.427),.042,brass,metal,6)
     }
   }
   function stack(x,z,w,a,rows,seed){
     const pose=(u,h,t)=>[x+cos(a)*u+sin(a)*t,h,z-sin(a)*u+cos(a)*t];
     const piece=(u,h,t,W,H,D,c,mat)=>f.panel(...pose(u,h,t),W,H,D,c,mat,0,[0,a,0]);
     const high=.393+rows*.483;
     piece(0,high*.5,-.21,w,high,.11,ink,ipe);
     piece(0,.14,0,w+.166,.28,.747,teak,oak);
     for(let k of each)piece(k*(w/2-.049),high/2,0,.099,high,.581,drift,oak);
     for(let j=0;j<=rows;j++){
       const h=.326+j*.483;
       piece(0,h,.039,w,.058,.661,drift,oak);
       piece(0,h-.033,.338,w-.14,.017,.026,amber,lit);
       if(j===rows)continue;
       const count=Math.floor((w-.264)/.193),step=(w-.264)/count;
       for(let i=0;i<count;i++){
         if((i+j*7+seed)%21>18)continue;
         const H=.229+.174*hash(i+seed,j+33);
         const u=(i-(count-1)/2)*step,col=[0xb58158,0xa24b4a,0x577876,0xdac594,0x364961,0x819376,0xb79c71][(i*3+j*7+seed)%7];
         // Flush volumes share their hidden sides with the next book.
         // Resolve exposed shoulders and covers only, even at full LOD.
         const lo=u-step*.46,hi=u+step*.46,b=h+.031,c=b+H;
         const face=(l,r,B,C,d,tint,mat)=>f.face(pose(l,B,d),pose(r,B,d),pose(r,C,d),pose(l,C,d),tint,mat);
         face(lo,hi,b,c,.296,col,wool);
         f.face(pose(lo,c,-.103),pose(lo,c,.296),pose(hi,c,.296),pose(hi,c,-.103),chalk,plain);
         if(i%4===0)face(lo+.013,hi-.013,h+.083,h+.105,.299,brass,metal);
         if(!i||i===count-1||(i+seed+7*j)%21===0||(i+seed+7*j)%21===18){
           for(let x of [lo,hi])f.face(pose(x,b,-.097),pose(x,b,.296),pose(x,c,.296),pose(x,c,-.097),col,wool)
         }
       }
     }
     ctx.box(x,z,w+.164,.755,0,high,'wall',a)
   }
   for(let k of each){
     for(let j=0;j<4;j++)stack(k*(3.17+3.812*j),-10.792,3.486,-k*.082,7,j+k+1);
     for(let j=0;j<3;j++)stack(k*16.372,-5.741+4.351*j,3.819,-k*PI/2,6,j+3);
     settle(k*6.173,7.04,3.736,0,-k*.224);
     pot(k*8.944,7.515,.653);
     for(let i=0;i<4;i++){
       const x=k*7.314,z=-6.283+i*3.689;
       const g=p(k>0?23:13,6+i*2);
       const h=4.009+.199*sin(i);
       f.pole([x,h,z],up(g,-.58),.016,brass,metal,6);
       f.disc(x,h,z,.464,.11,brass,metal,12);
       f.disc(x,h-.064,z,.415,.035,amber,lit,12)
     }
   }
   counter(12.71,8.913,'潮汐文具铺',['postcard','shell','lamp','tea']);
   pot(-15.22,9.32);
   compass(-12.472,8.691,1.892);
   for(let i=0;i<9;i++){
     const a=TW*i/9;
     const q=[3.14*sin(a),8.75+1.122*cos(a*2),1.303+2.131*cos(a)];
     const end=p(18+Math.round(q[0]/1.424),10+Math.round((q[2]+1.091)/1.94));
     f.pole(q,up(end,-.599),.011,brass,metal,5);
     const feather=(s,t)=>[q[0]+s*t*sin(a)*.881,q[1]-.272*t+.242*t*t,q[2]+s*t*cos(a)*.881];
     for(let s of each)for(let t=0;t<6;t++){
       const q0=feather(s,t/6),q1=feather(s,(t+1)/6);
       const bend=(b,w)=>[b[0]-.176*w*cos(a),b[1]-.134*w,b[2]+.176*w*sin(a)];
       f.face(q0,q1,bend(q1,1-t/6),bend(q0,1-t/6),i%3?milk:amber,lit)
     }
     ctx.box(q[0],q[2],1.788,1.788,q[1]-.31,q[1]+.136,'pendant')
   }
   function table(x,z,w,d){
     for(let k of each)for(let s of each)f.panel(x+k*(w*.5-.216),.488,z+s*(d*.5-.262),.163,.976,.17,brass,metal);
     f.panel(x,.927,z,w,.191,d,drift,oak,.062);f.panel(x,1.038,z,w-.143,.031,d-.143,ink,metal);
     ctx.box(x,z,w,d,0,1.07,'structure')
   }
   // Seven by five inset chart. Amber, cyan and coral beacons, an
   // archipelago of stepped isobaths and a tiny articulated cutter.
   const mapZ=-3.81,dx=.977,dz=.912;
   table(0,mapZ,7.693,5.456);
   for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
     const x=i*dx,z=mapZ+j*dz;
     f.panel(x,1.061,z,dx-.021,.018,dz-.021,mix(0x37778a,0x82b9b7,hash(i,j)*.67),plain);
     for(let k=0;k<2;k++)f.panel(x+.19*sin(k+i),1.074,z-.312+.227*k,.225,.006,.014,0xabdad1,plain)
   }
   const reefs=[[1,2],[3,3],[4,1],[5,3],[2,0],[6,2]],lights=[[2,2],[4,0],[6,4]];
   const loc=(a,b)=>[(a-3)*dx,mapZ+(b-2)*dz];
   for(let [a,b] of reefs){
     const [x,z]=loc(a,b);
     for(let i=0;i<4;i++)f.disc(x+.027*i,1.101+.059*i,z-.024*i,.389-.079*i,.067,[0xe6d496,0x98ae7e,0x558677,ink][i],stone,9)
   }
   for(let [i,[a,b]] of lights.entries()){
     const [x,z]=loc(a,b);
     f.disc(x,1.201,z,.099,.272,chalk,stone,10);
     f.disc(x,1.391,z,.139,.129,[amber,0x62f1ee,0xff7059][i],lit,10);
     ring(f,x,1.081,z,.357,.046,[amber,0x62f1ee,0xff7059][i],lit,21)
   }
   const ship=instrument('海图 · 引航艇',0,1.091,mapZ,face=>{
     const hull=(i,y,r)=>[.16*sin(TW*i/16)*r,y,.31*cos(TW*i/16)*r];
     for(let i=0;i<16;i++){
       face(hull(i,.03,.67),hull(i,.14,1),hull(i+1,.14,1),hull(i+1,.03,.67),0xcb6143);
       face(hull(i,.14,1),hull(i,.14,.001),hull(i+1,.14,.001),hull(i+1,.14,1),brass)
     }
     face([-.202,.188,.103],[0,.198,.425],[.202,.188,.103],[0,.192,.182],milk);
     face([-.013,.134,0],[.013,.134,0],[.013,.678,0],[-.013,.678,0],teak);
     face([0,.182,.019],[.058,.211,.261],[.026,.39,.157],[0,.651,.019],milk);
     face([0,.201,-.022],[-.053,.216,-.191],[-.018,.396,-.119],[0,.569,-.022],accent)
   }).o;
   let sx,sz,heading,arrivals,moves,log;
   function shipPose(){
     const [x,z]=loc(sx,sz);ship.position.set(x,1.097,z);
     ship.rotation.y=PI-heading*PI/2
   }
   function reset(){sx=0;sz=4;heading=0;arrivals=moves=0;log='依次靠近金、青、红三盏灯';shipPose()}
   reset();
   action(0,0,.562,2.168,'引航沙盘 · 三灯进港',()=>{
     reset();
     const steer=a=>()=>{heading=wrap(heading+a,4);shipPose()};
     function advance(){
       if(arrivals===3){reset();return}
       const a=sx+[0,1,0,-1][heading],b=sz+[-1,0,1,0][heading];
       if(a<0||a>6||b<0||b>4||reefs.some(q=>q[0]===a&&q[1]===b)){log='前方浅礁或出界，转舵再走';return}
       sx=a;sz=b;moves++;shipPose();
       if(a===lights[arrivals][0]&&b===lights[arrivals][1]){arrivals++;log=arrivals===3?'三灯进港 · 共走 '+moves+' 格':'靠灯成功'}
       else log='航行 '+moves+' 格'
     }
     play('Chart','三灯进港',[['KeyA','左舵',steer(-1)],['KeyD','右舵',steer(1)],['Space',()=>arrivals===3?'再航':'前进',advance],['KeyR','重置',reset]],
       s=>gaze([.42*sin(s.pan),portrait()?11.53:8.477,mapZ+2.388],[0,1.061,mapZ],portrait()?76:49),
       ()=>Trips.status(log+' · 艇首朝'+['上','右','下','左'][heading],arrivals===3?'空格开始新航程':'下一站 · '+['金灯','青灯','红灯'][arrivals]+'　转舵后按空格走一格',arrivals/3))
   });
   // Open folio with separate sheets, cut-paper illustration, sewn spine
   // and three selectable log entries. Text is in the accessible Trips HUD.
   const bx=-10.81,bz=-1.392;
   table(bx,bz,4.978,2.716);
   for(let k of each){
     f.panel(bx+k*.894,1.123,bz,1.773,.117,2.161,0x9b6049,oak,.041);
     for(let j=0;j<7;j++)f.panel(bx+k*.865,1.189+j*.017,bz,1.714-j*.014,.018,2.087-j*.016,j%2?chalk:0xd5c69f,stone);
     if(k<0)for(let j=0;j<11;j++)f.panel(bx+k*.734,1.315,bz-.796+.139*j,1.089-.16*sin(j),.011,.024,0xada089,plain)
   }
   f.pole([bx,1.211,bz-1.051],[bx,1.211,bz+1.051],.035,brass,metal,9);
   const pages=[
      ['雾口','晨潮把细沙推到白塔脚下。我们循第一盏金灯转过浅滩，才看清北岸的屋顶。'],
      ['夜渡','月亮越过帆顶，船尾留下整条碎银。青灯亮起时，码头还在远处。'],
      ['归港','最晚一班船靠岸了。守灯人把红灯挂回窗边，灯下有人读完了最后一页。']
   ];
   let page=0,marked=0;
   const image=instrument('三页手绘航志',bx,1.33,bz,face=>{
     const sky=[0x8cbfb9,0x233f66,0xa66559][page],warm=[0xf4c26e,0xa9e6ee,0xff8e64][page];
     for(let i=0;i<38;i++){
       const z=i*.041-.817;
       face([.219,0,z],[1.509,0,z],[1.509,0,z+.042],[.219,0,z+.042],mix(sky,ink,i/38))
     }
     for(let i=0;i<32;i++){
       const p=(j,r)=>[.59+page*.217+cos(TW*j/32)*r,.014,-.432+sin(TW*j/32)*r];
       face(p(i,.001),p(i,.174),p(i+1,.174),p(i+1,.001),warm)
     }
     for(let i=0;i<11;i++){
       const u=.287+i*.097,w=.131+.298*hash(i,page+2),z=.127+.053*i;
       face([u,.017,z],[u+w,.017,z],[u+w,.017,z+.027],[u,.017,z+.027],warm)
     }
     face([.637,.021,.289],[1.134,.021,.289],[1.015,.021,.403],[.746,.021,.403],brass);
     face([.852,.023,.232],[.852,.023,-.219],[.789,.023,-.092],[.652,.023,.232],milk);
     face([-1.579,.01,-.917],[-1.469,.01,-.917],[-1.469,.01,1.059],[-1.579,.01,.916],marked===page?0xb94e3c:chalk)
   });
   action(bx,0,.958,1.84,'翻阅手绘航志',()=>{
     const step=k=>()=>{page=wrap(page+k,3);image.update()};
     play('Log','手绘航志',[['KeyA','前页',step(-1)],['KeyD','后页',step(1)],['KeyQ','夹签',()=>{marked=page;image.update()}],['KeyR','回到书签',()=>{page=marked;image.update()}]],
       s=>gaze([bx+.41*sin(s.pan),portrait()?5.81:4.229,bz+1.213],[bx,1.29,bz],portrait()?74:52),
       ()=>Trips.status('第 '+(page+1)+' 页 · '+pages[page][0]+(page===marked?' · 已夹签':''),pages[page][1]))
   });
   table(10.324,-2.321,4.128,2.014);
   for(let i=0;i<3;i++){
     const x=9.042+i*1.275;
     f.disc(x,1.15,-2.321,.442,.178,brass,metal,20);
     f.hoop(x,1.922,-2.321,.594,.023,brass,metal,'z',22);
     f.bulb(x,1.91,-2.321,.414,.414,.414,[ink,accent,alloy][i],metal);
     for(let j=-2;j<=2;j++)for(let n=0;n<20;n++){
       const q=a=>[x+sin(a*PI/10)*sqrt(.177-j*j*.0151),1.91+j*.123,-2.321+cos(a*PI/10)*sqrt(.177-j*j*.0151)];
       band(f,q(n),q(n+1),-.009,.009,amber,lit)
     }
   }
   action(10.324,0,-.303,1.908,'航海仪器 · 天球与经纬线',()=>{
     let view=0;
     play('Globes','天球陈列',[['KeyD','下一件',()=>view=(view+1)%3],['KeyA','上一件',()=>view=(view+2)%3]],
       s=>{const x=9.042+view*1.275;gaze([x+.737*sin(s.pan),2.571+s.tilt*.592,-.489],[x,1.91,-2.321],portrait()?64:45)},
       ()=>Trips.status(['地球 · 纬线','北天 · 极轴','子午 · 测角'][view],['纬线平行于赤道，越靠近两极越短。','向北看，星空似乎绕着北天极转动。','一条子午线穿过南北两极。拖动观察铜制弧圈。'][view]))
   })
 }
 [science,theatre,library][v]();
 return {title,desc,actions}
}
