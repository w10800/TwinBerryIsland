// 流晶西坡 · Two streets on one contour. All dimensions are local metres.
// The district supplies the town platform, exterior routes and store registry.
function JadeCD10(ctx){
 const {lot,m,far,fine:f,group}=ctx;
 if(!lot||!['C','D'].includes(lot.group))throw Error('JadeCD10 needs a C or D lot');
 const garden=lot.group==='D',k=lot.index+(garden?7:0);
 const {PI,sin,cos,abs,sqrt,exp,hypot,min,max,atan2}=Math,TAU=2*PI;
 const {plain,brushed:metal,travertine:stone,oak,ipe,wool,shadedGlass:glass,softGlass:clear,luminous:lit,hash}=R8;
 const snow=0xeee7d8,brass=0xc59e68,ink=0x2d403f,copper=0x866348,gold=0xffdfa0,linen=0xf1e4c5;
 // Individual sections, roof finish, plinth, joinery, floor and sightline.
 const catalog=[
  ['岫影画廊','沿长卷辨认远峰，登临挑台，从画和实景之间取景。','RIDGELINE',12.62,9.14,0x799392,0xd9cdb9,0x465956,0xb89068,['postcard','shell','lamp']],
  ['绯砂陶印社','给转动的器盘压出三道纹印，留下彩陶纪念照。','EARTH & FIRE',11.74,8.63,0x9b6954,0xd4ad89,0x7b4838,0xa77a56,['salt','soap','lamp']],
  ['页间读书会','在木肋书堂续写一封山中来信，上层另有静读席。','OPEN LEAF',12.22,8.95,0x516b63,0xddd3c0,0x38574d,0xb0885c,['coffee','bun','postcard']],
  ['晚岫画舍','沿木梯进入画家套间，在床边小憩、看画或到露台留影。','STUDIO INN',13.04,9.13,0x565361,0xcabfaf,0x695066,0xa9876a,['towel','soap','tea']],
  ['蓝时取景所','在光学工作台选镜，登上湖向露台调焦拍摄。','BLUE HOUR',11.89,8.97,0x596e85,0xd0d1c9,0x384c63,0xb49472,['lens','sun','postcard']],
  ['经纬山房','在木织机上逐行配色，亲手织一幅山纹挂毯。','ON THE LOOM',12.01,8.92,0xad7968,0xe3c9ae,0x8d4347,0xb37e50,['breeze','orchid','grove']],
  ['流萤雕塑庭','在天井下转动铜环，寻找光翼重合的瞬间。','ORBIT COURT',12.61,9.31,0x638884,0xcccdc0,0x316864,0x97795a,['glass','lamp','shell']],
  ['层雾兰馆','穿过双拱兰棚，控制雾量为兰花补水，再上层廊看花。','ORCHID HOUSE',12.91,9.29,0x729e92,0xd5d6bb,0x3a715c,0xb99c70,['flowers','water','tea']],
  ['山花配色室','挑选花材，逐层搭配花束，在玻璃暖房拍下成品。','STEM & PETAL',11.53,8.78,0x93a18b,0xe3d1b6,0x84485a,0xc09772,['flowers','jam','postcard']],
  ['雪松火塘','在松木餐厅掌握炙烤火候，从餐柜选一份山野午餐。','CEDAR TABLE',12.93,9.02,0x43594d,0xc9b599,0x48594a,0xab754c,['fish','meal','juice','loaf']],
  ['蕨泉植物浴','绕入有石屏的独立汤池泡浴，调节雾气或上楼歇脚。','FERN BATH',12.57,9.13,0x647878,0xc5c7b7,0x36646a,0x977d62,['towel','soap','oil']],
  ['临星茶席','在水色茶室掌握出汤时机，换席赏景。','LAKE TEA',12.48,8.94,0x4b7572,0xe1d7bd,0x40685f,0xbc8d61,['tea','cake','berry']],
  ['日晷种子馆','在斜脊温室转动采光叶，观察山花舒展，登台看望星湖。','SUN SEED',12.07,9.19,0x7b9483,0xd8caa7,0x60723e,0xc99e65,['flowers','milk','jam']]
 ];
 const [title,desc,sub,W,D,tile,base,accent,wood,keys]=catalog[k];
 const loft=[0,2,3,4,7,10,12].includes(k);
 const frontLoft=garden&&loft,sg=frontLoft?1:-1,level=4.18;
 const y0=.026,sides=[-1,1],contact=[],sights=[];
 const clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 const dye=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getHex();
 const wall=(x,z,w,d,y,h,a=0,kind='wall')=>ctx.box(x,z,w,d,y,h,kind,a);
 const floor=(x,z,w,d,y,h=.24)=>wall(x,z,w,d,y-h,y,0,'slab');
 const at=([x,,z],y)=>[x,y,z],dy=([x,y,z],h)=>[x,y+h,z],lerp=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
 const each=(p,fn)=>p.forEach((a,i)=>fn(a,p[(i+1)%p.length],i));
 const circle=(x,z,r,t,y)=>[x+cos(t)*r,y,z+sin(t)*r];
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
 function edge(a,b,w,lo,hi){
   const dx=b[0]-a[0],dz=b[2]-a[2];
   wall((a[0]+b[0])/2,(a[2]+b[2])/2,w,hypot(dx,dz)+.005,lo,hi,atan2(dx,dz))
 }
 function sheet(o,a,b,lo,hi,c,t){o.face(at(a,lo),at(b,lo),at(b,hi),at(a,hi),c,t)}
 function trim(o,a,b,h,c,t){o.face(a,b,dy(b,-h),dy(a,-h),c,t)}
 function stripe(o,a,b,h,d,c,t){
   const x=b[0]-a[0],z=b[2]-a[2];
   o.panel(...lerp(a,b,.5),d,h,hypot(x,z)+.008,c,t,0,[0,atan2(x,z),0])
 }
 function panel(x,z,w,d,y,h,c,t=stone,angle=0){
   m.panel(x,y+h/2,z,w,h,d,c,t,0,[0,angle,0]);
   wall(x,z,w,d,y,y+h,angle)
 }
 function post(x,z,y,h,r=.136,c=wood){
   m.disc(x,y+h/2,z,r,h,c,oak,12);
   wall(x,z,r*2,r*2,y,y+h);
   f.disc(x,y+.145,z,r+.032,.29,copper,metal,16);
   f.disc(x,y+.319,z,r+.033,.042,brass,metal,16)
 }
 function rail(a,b,y){
   sheet(m,a,b,y+.058,y+1.112,0x95bdc1,glass);
   stripe(m,at(a,y+1.133),at(b,y+1.133),.068,.086,copper,metal);
   stripe(f,at(a,y+.074),at(b,y+.074),.081,.077,gold,lit);
   const n=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/1.95);
   for(let i=0;i<=n;i++)f.panel(...at(lerp(a,b,i/n),y+.573),.039,1.136,.042,brass,metal);
   edge(a,b,.086,y,y+1.171)
 }
 function act(x,y,z,r,label,fn){
   contact.push({x,y,z,r,label});ctx.action(x,y,z,r,label,fn)
 }
 // A shared raster only fixes the seam indices, not the roof profile.
 // Facades terminate precisely on row 1/15, so no interpolation error
 // appears where a curved roof meets the upper glass.
 const N=32,M=16,thick=.269;
 function xyz(u,v){
   const a=u*u,b=v*v;
   let h,depth=D,drift=0;
   switch(k){
    case 0: // crescent cut in plan, continuous north light
      h=8.04+3.62*(1-b)+1.77*cos(PI*u)+1.05*a*v;depth-=.77*a;drift=.69*a;break;
    case 1: // adjoining tile kilns
      h=5.23+3.89*sqrt(max(0,1-(2*abs(u)-1)**2))-.64*b;
      depth-=1.169*a;drift=-.67*u;break;
    case 2: // asymmetric open book
      h=7.765+3.872*abs(u+.155*v)+1.172*(1-b)-.48*u;
      depth-=.813*a;drift=.793*u;break;
    case 3: // two-offset stepped gables
      h=8.213+3.857*(1-abs(2*abs(u)-1))+.718*u+.872*v;
      depth-=.552*a;drift=u>0?.948*u:-.66*u;break;
    case 4: // angled viewfinder
      h=10.07+2.178*u-1.362*v+.974*sin(PI*v);
      depth-=.682*a;drift=-1.067*u;break;
    case 5: // pleated vaults above the weaving floor
      h=5.852+.873*cos(PI*3*u)+1.448*(1-b)+.423*v;
      depth-=.669*abs(u);drift=.441*sin(TAU*u);break;
    case 6: // round lantern and sloping shoulders
      h=4.764+6.729*exp(-2.54*(a+b));
      depth-=2.155*a;break;
    case 7: // two transparent spans and a central clearstory
      h=7.561+3.143*sqrt(max(0,1-(2*abs(u)-1)**2))+.633*(1-b);
      depth-=1.367*a;break;
    case 8: // raked orchid house
      h=5.768+2.866*(1-b)+1.371*u;
      depth-=1.082*a;drift=.381*u;break;
    case 9: // exposed crossed pine trusses and a deep eave
      h=5.573+3.363*abs(v)-.736*a;
      depth-=.848*abs(u);drift=-.582*a;break;
    case 10: // fluted steam lantern
      h=7.942+3.485*exp(-5*a)+.659*cos(PI*v);
      depth-=1.204*a;drift=.552*a;break;
    case 11: // a leaf with rolled tips
      h=5.273+2.052*(1-v)+.997*cos(PI*u)+1.721*a*v;
      depth-=1.314*a;drift=-.487*sin(PI*u);break;
    case 12: // rising diagonal conservatory spine
      h=12.684-3.227*abs(v+.48*u)+1.147*u+.623*cos(2*PI*u);
      depth-=.771*a;drift=-.665*u;break
   }
   return [u*W,max(loft?7.277:4.423,h),depth*v+drift]
 }
 const grid=Array.from({length:N+1},(_,i)=>Array.from({length:M+1},(_,j)=>xyz(i/16-1,j/8-1)));
 const roof=ctx.skin(thick);
 const conservatory=k===7||k===8||k===12;
 function open(i,j){
   if(conservatory)return i>0&&i<N-1&&j>0&&j<M-1&&!(k===8&&i<5);
   if(k===6)return ((i-15.5)/6)**2+((j-7.5)/4)**2<1.1;
   if(k===1||k===3)return j>1&&j<14&&[7,8,23,24].includes(i);
   if(k===4||k===9)return j>=6&&j<=9&&i>1&&i<30;
   if(k===5)return j>2&&j<14&&[5,6,15,16,25,26].includes(i);
   if(k===11)return (i<6||i>25)&&j>2&&j<14;
   return i>1&&i<30&&((k===0&&j>=5&&j<10)||(k===2&&i>10&&i<16&&j>1&&j<14)||(k===10&&i>=14&&i<18&&j>1&&j<14))
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
   const a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j+1],d=grid[i+1][j],window=open(i,j);
   const dyeTile=dye(tile,snow,.023+.09*hash(k*121+i,j));
   m.face(a,b,c,d,window?0x98bcc1:dyeTile,window?glass:k===1||k===9?ipe:stone);
   roof(a,b,c,d);
   if(!window)m.face(dy(a,-thick),dy(d,-thick),dy(c,-thick),dy(b,-thick),wood,oak);
   if(i>0&&open(i-1,j)!==window)trim(m,a,b,thick,brass,metal);
   if(j>0&&open(i,j-1)!==window)trim(m,a,d,thick,brass,metal);
   for(let [p,q,show] of [[a,b,i===0],[c,d,i===N-1],[a,d,j===0],[b,c,j===M-1]])if(show){
     trim(m,p,q,thick,snow,stone);trim(far,p,q,thick,base,plain);
     trim(m,dy(p,-.27),dy(q,-.27),.053,gold,lit);
     f.pole(dy(p,.009),dy(q,.009),.046,copper,metal,5)
   }
   if(i%2===0)f.pole(a,b,window?.047:.024,window?copper:base,metal,5);
   if(j%2===0&&window)f.pole(a,d,.052,copper,metal,6);
   if(i%4===0&&i>0){
     trim(m,dy(a,-thick),dy(b,-thick),.214,wood,oak);
     f.pole(dy(a,-.489),dy(b,-.489),.053,brass,metal,5)
   }
 }
 for(let i=0;i<N;i+=2)for(let j=0;j<M;j+=2){
   const o=grid[i],p=grid[i+2];
   far.face(o[j],o[j+2],p[j+2],p[j],open(i,j)?0x90b6bc:tile,plain)
 }
 const wallsX=14*W/16,doorX=3*W/16;
 // Separate glass panes, timber infill, stone piers, opaque privacy returns.
 function windowWall(a,b,front,end,index){
   const hole=end&&abs((a[0]+b[0])/2)<doorX-.001;
   const cut=hole?(front?3.701:3.274):0;
   const upperDoor=hole&&loft&&front===frontLoft;
   const sill=garden?(conservatory?.568:1.074):1.115;
   const flank=!end&&((k===10&&a[0]>0)||(k===3&&a[0]<0)||(!conservatory&&index<5));
   const blind=!hole&&(flank||(!conservatory&&end&&((index+k)%11<3||k===10&&index>17||k===3&&index<13)));
   const postColor=conservatory?accent:copper;
   const topA=dy(a,-thick),topB=dy(b,-thick),high=max(topA[1],topB[1]);
   if(!hole){
     sheet(m,a,b,0,sill,base,stone);stripe(f,at(a,sill),at(b,sill),.054,.161,brass,metal);
     edge(a,b,blind?.232:.133,0,high)
   }else if(upperDoor)edge(a,b,.141,cut,level);
   else edge(a,b,.141,cut,high);
   const y=hole?cut:sill;
   if(upperDoor){
      sheet(m,a,b,y,level,wood,oak);
      m.face(at(a,level+2.534),at(b,level+2.534),topB,topA,dye(tile,base,.42),metal);
      edge(a,b,.147,level+2.534,high)
   }else{
      m.face(at(a,y),at(b,y),topB,topA,blind?base:0xabcbd0,blind?stone:glass);
      const side=abs(a[0])<doorX-.003&&hole;
      m.panel(a[0],(topA[1]+(side?cut:0))/2,a[2],.091,topA[1]-(side?cut:0),.091,postColor,metal);
      if(!hole){
        stripe(f,at(a,2.69),at(b,2.69),.048,.12,postColor,metal);
        if(blind){
         const p=lerp(a,b,.5);
         f.panel(p[0],(p[1]-.284)/2,p[2],.218,p[1]-.288,.228,wood,ipe)
        }
      }
   }
   if(hole)stripe(m,at(a,cut+.072),at(b,cut+.072),.131,.205,wood,oak);
   if(loft)stripe(m,at(a,level-.216),at(b,level-.216),.326,.235,wood,ipe);
   trim(m,dy(topA,-.16),dy(topB,-.16),.099,accent,metal);
   trim(f,dy(topA,-.261),dy(topB,-.261),.046,gold,lit);
   far.face(at(a,cut),at(b,cut),topB,topA,blind?base:dye(accent,0x7c9caa,.54),plain)
 }
 for(let s of sides){
   const row=s>0?15:1,col=s>0?30:2;
   for(let i=2;i<30;i++)windowWall(grid[i][row],grid[i+1][row],s>0,true,i);
   for(let j=1;j<15;j++)windowWall(grid[col][j],grid[col][j+1],false,false,j);
   for(let index of [13,19]){
     const [x,h,z]=grid[index][row];
     post(x,z,0,h-thick,.147,accent)
   }
   for(let j of [2,7,12]){
     const [x,h,z]=grid[col][j];
     post(x,z,0,h-thick,.157,wood)
   }
 }
 // Inscribed entrance lintel and individually cut fretwork side panels.
 const entry=xyz(0,.875)[2]+.296;
 m.panel(0,3.49,entry,doorX*2+.276,.812,.179,accent,ipe);
 wall(0,entry,doorX*2+.271,.177,3.078,3.922);
 R8.plaque(group,0,3.493,entry+.098,title,sub,2.993,0,{bg:'#2a3e3c',ink:'#fff4db',rim:'#c8a874'});
 for(let s of sides){
   const x=s*(doorX+.861),z=xyz(x/W,.875)[2]+.28;
   for(let j=0;j<7;j++){
     const u=x+(j-3)*.17;
     m.panel(u,1.868,z,.056,3.736,.087,wood,oak);
     for(let i=0;i<6;i++){
       const a=(j+i+k)%2?1:-1;
       f.panel(u,.584+i*.503,z+.036,.039,.398,.048,brass,metal,0,[0,0,.546*a])
     }
   }
   wall(x,z,1.188,.186,0,3.744);
   m.panel(s*1.031,3.081,entry+.072,1.92,.022,.051,gold,lit)
 }
 // First-floor finish overlaps the district platform by a few millimetres.
 m.panel(0,.009,0,18.88,.034,12.22,k===2||k===9?wood:base,k===2||k===9?ipe:stone);
 floor(0,0,18.88,12.22,y0,.057);
 for(let s of sides){
   f.panel(1.519*s,.033,0,.028,.009,12.11,brass,metal);
   f.panel(1.613*s,.033,0,.094,.007,12.11,accent,stone)
 }
 const stair=7.631,nSteps=22,inner=3.54,foot=-4.492;
 function uv(x,z,y=level){return [x,y,z*sg]}
 if(loft){
   const lip=x=>inner-(.74+.14*(k%3))*max(0,1-(x/5.74)**2)**2;
   const slab=ctx.skin(.281);
   // Raised gallery leads directly through the upper portal to a scalloped bay.
   for(let j=0;j<24;j++){
     const x=(j-12)*.756,X=x+.756;
     const end=u=>min(9.963,D+.685)-max(0,abs(u)-2.1)*.449;
     const a=uv(x,lip(x)),b=uv(X,lip(X)),c=uv(X,end(X)),d=uv(x,end(x));
     m.face(a,b,c,d,base,stone);slab(a,b,c,d);
     m.face(dy(a,-.281),dy(d,-.281),dy(c,-.281),dy(b,-.281),wood,oak);
     trim(m,a,b,.281,base,stone);trim(m,c,d,.281,base,stone);
     f.pole(dy(a,-.255),dy(b,-.255),.031,gold,lit,6);
     if(j<20)rail(a,b,level);
     if(j>=6&&j<18)rail(c,d,level)
   }
   rail(uv(6.048,inner),uv(stair-1.131,inner),level);
   rail(uv(stair+1.131,inner),uv(9.073,inner),level);
   // Side protection along both upper gallery wings and the projecting deck.
   for(let s of sides){
    const x=9.072*s;
    rail(uv(x,inner),uv(x,min(9.963,D+.685)-3.131),level);
    rail(uv(s*4.536,min(9.963,D+.685)-1.094),uv(s*3.671,6.9),level);
    for(let u of [2.87,6.927]){
      const v=sg*(u===2.87?4.013:5.848);
      post(s*u,v,.028,level-.28,.134,accent);
      m.disc(s*u,level-.412,v,.237,.202,brass,metal,12)
    }
   }
   const run=(inner-foot)/nSteps,rise=(level-y0)/nSteps;
   for(let i=0;i<nSteps;i++){
    const z=(foot+(i+.5)*run)*sg,y=y0+(i+1)*rise;
    m.panel(stair,y-.097,z,2.313,.194,run,base,stone);
    f.panel(stair,y-.082,z-sg*(run/2+.004),2.246,.037,.022,gold,lit);
    floor(stair,z,2.317,run+.002,y,.2);
    for(let s of sides){
     const x=stair+s*1.117;
     wall(x,z,.093,run+.006,y-.036,y+1.121);
     if(i%2===0)f.panel(x,y+.468,z,.049,1.266,.043,brass,metal)
    }
    if(i>0)wall(stair,z,2.151,run+.004,0,y-.201)
   }
   for(let s of sides){
    const x=stair+s*1.117,a=uv(x,foot,.05),b=uv(x,inner,level);
    m.face(a,b,at(b,0),at(a,0),wood,ipe);
    trim(m,dy(a,1.131),dy(b,1.131),1.134,0x9ab8bb,glass);
    m.pole(dy(a,1.151),dy(b,1.151),.047,copper,metal,9);
    f.pole(dy(a,.037),dy(b,.037),.054,brass,metal,7)
   }
   m.panel(stair,1.968,sg*inner,2.227,3.913,.074,wood,ipe);
   for(let j=0;j<4;j++)for(let s of sides)
    f.panel(stair+s*.227,.036,sg*(foot-.426-j*.241),.519,.012,.057,copper,metal,0,[0,.455*s*sg,0]);
   // Pendant lamps beneath the gallery are high enough for third-person movement.
   for(let j=-3;j<=2;j++){
     const x=2.491*j;
     f.disc(x,3.817,sg*4.46,.247,.149,accent,metal,16);
     f.disc(x,3.733,sg*4.46,.192,.046,gold,lit,16)
   }
 }
 function table(x,z,y,r=.714){
   m.disc(x,y+.065,z,r*.58,.116,accent,metal,20);
   m.disc(x,y+.387,z,.133,.679,brass,metal,14);
   m.disc(x,y+.75,z,r,.118,wood,oak,28);
   f.hoop(x,y+.739,z,r,.017,brass,metal,'y',32);
   wall(x,z,r*1.829,r*1.829,y,y+.816)
 }
 function sofa(x,z,y,w=2.39,a=0,cloth=accent){
   const part=(u,h,v,b,c,d,col,t,bevel=0)=>{
    const px=x+cos(a)*u+sin(a)*v,pz=z-sin(a)*u+cos(a)*v;
    f.panel(px,y+h,pz,b,c,d,col,t,bevel,[0,a,0])
   };
   for(let s of sides){
    part(s*(w*.5-.205),.198,0,.119,.387,.674,copper,metal);
    part(s*(w*.5-.071),.511,0,.109,.259,.799,wood,oak,.044)
   }
   m.panel(x,y+.357,z,w,.108,.838,wood,ipe,0,[0,a,0]);
   part(0,.475,.047,w-.258,.157,.678,cloth,wool,.069);
   part(0,.738,-.318,w-.151,.541,.174,cloth,wool,.079);
   for(let i=0;i<6;i++)part((i-2.5)*w/7,.752,-.224,.022,.409,.011,linen,wool);
   wall(x,z,w,.877,y,y+1.026,a)
 }
 function cabinet(sign,x,z,a=0){
   const garments=keys.includes('breeze'),h=garments?.406:.904;
   const w=keys.length===4?4.337:garments?4.641:3.961;
   function put(o,u,y,v,b,c,d,col,t,r=0){
    o.panel(x+cos(a)*u+sin(a)*v,y,z-sin(a)*u+cos(a)*v,b,c,d,col,t,r,[0,a,0])
   }
   put(m,0,(h+.023)*.5,0,w-.192,h-.071,1.134,accent,ipe);
   put(f,0,h-.036,0,w,.072,1.367,snow,stone,.033);
   put(f,0,h-.083,0,w-.012,.033,1.354,brass,metal);
   put(f,0,.101,0,w-.14,.127,1.148,copper,metal);
   for(let i=-14;i<=14;i++)put(f,i*(w-.284)/28,h/2,.579,.042,h-.182,.049,i%3?wood:brass,i%3?oak:metal);
   put(f,0,h-.116,.608,w-.274,.025,.031,gold,lit);
   wall(x,z,w,1.37,0,h,a);
   // Stock and individual 3D price cards are supplied by the game's catalogue.
   const goods=keys.map((key,j)=>({key,x:(j-(keys.length-1)*.5)*(garments?1.397:keys.length===4?.969:1.16),y:h,z:-.071,turn:0,scale:garments?.996:1.08,tagZ:.379}));
   const buy=ctx.counter(title+' · '+sign,x,0,z,a,goods);
   act(x+sin(a)*1.768,y0,z+cos(a)*1.768,2.017,'挑选 · '+sign,buy)
 }
 cabinet(['小幅藏品','礼盒','阅读伴手礼','客房用品','摄影装备','织物试穿','光影小物','兰室花台','花材与果酱','松木餐柜','池畔备品','临星茶点','花园小铺'][k],-5.328,.264,PI/2);
 function pendant(x,z,lo,d,style=0){
   const i=clamp(Math.round((x/W+1)*16),0,32),j=clamp(Math.round((z/D+1)*8),0,16);
   const a=grid[i][j],h=a[1]-.235;
   if(h<lo+.32)return;
   f.pole(dy(a,-.231),[x,lo+.26,z],.014,copper,metal,5);
   const b=loop(18,t=>[x+d*cos(t),lo,z+d*sin(t)]);
   each(b,(p,r,i)=>{
     const u=lerp(p,[x,lo+.544,z],.741),v=lerp(r,[x,lo+.544,z],.741);
     f.face(p,r,v,u,i%4!==1||style===1?gold:wood,i%4!==1||style===1?lit:oak);
     trim(f,p,r,.051,brass,metal)
   });
   m.disc(x,lo+.404,z,d*.286,.12,brass,metal,12);
   wall(x,z,1.951*d,1.951*d,lo-.064,lo+.473)
 }
 // Individually bent leaf blades and overlapping cup-shaped tepals. The
 // same plant is never assembled from a sphere or an alpha-cut billboard.
 const greens=[[0x416948,0x819c59],[0x425e43,0x588461],[0x296153,0x86b898],[0x537535,0xa9b679]];
 const hues=[0xf2e2d6,0xe79b91,0xe2be62,0xc1889d,0xa0badf,0xf5ead2];
 function bloom(o,x,y,z,r,col,n=5,tilt=.72){
   for(let j=0;j<n;j++){
     let a=j*TAU/n+y*1.061;
     const leaf=(t,s)=>{
       let w=r*(.011+sin(t*PI)*.498)*s,l=r*t;
       return [x+cos(a)*l+sin(a)*w,y+r*(tilt*t-.365*t*t+.18*abs(s)),z+sin(a)*l-cos(a)*w]
     };
     for(let i=0;i<3;i++)for(let s of sides)o.face(leaf(i/3,0),leaf(i/3,s),leaf((i+1)/3,s),leaf((i+1)/3,0),s<0?col:dye(col,snow,.233),wool)
   }
   o.disc(x,y+.014,z,.211*r,.043,0xf2b457,wool,7)
 }
 function tuft(x,y,z,h,r,n,seed,flower=-1,o=f){
   const leaves=greens[(seed+7*k)&3];
   for(let j=0;j<n;j++){
     const a=j*2.399+seed,l=r*(.469+.62*hash(seed,j)),up=h*(.581+.47*hash(61+j,seed)),b=.113*r+.055;
     const pt=(t,s)=>{
       const w=b*s*(sin(t*PI)**.868+.007),d=l*t**1.28;
       return [x+cos(a)*d-sin(a)*w,y+up*t*(1.646-t*(.716+l/r*.47))-.366*abs(w),z+sin(a)*d+cos(a)*w]
     };
     for(let j=0;j<4;j++)for(let s of sides)o.face(pt(j/4,s),pt(j/4,0),pt((j+1)/4,0),pt((j+1)/4,s),leaves[+(s>0)],plain)
   }
   if(flower>=0){
    for(let j=0;j<3;j++){
      const u=x+.275*r*cos(j*2.1+seed),v=z+.29*r*sin(j*2.1+seed),top=y+h*(.847+j*.109);
      o.pole([x,y,z],[u,top,v],.009,leaves[0],plain,5);
      bloom(o,u,top,v,.118+.066*hash(j,seed),hues[(j===2?flower+1:flower)%6],5)
    }
   }
 }
 function trough(x,z,y,w,d,seed,tall=false,n=4){
   const h=.517;
   m.panel(x,y+h/2,z,w,h,d,base,stone);
   f.panel(x,y+h,z,w+.034,.061,d+.039,brass,metal);
   f.panel(x,y+h+.034,z,w-.062,.024,d-.064,0x423d36,plain);
   wall(x,z,w,d,y,y+.872);
   for(let j=0;j<n;j++){
     const u=(j+.5)/n-.5;
     tuft(x+(w>d?u*w:0),y+.547,z+(w>d?0:u*d),(tall?1.61:.655)+.47*hash(j,seed),min(.887,.624*min(w,d)),tall?12:8,seed+j,(j+seed)%2===0?(seed+k)%6:-1)
   }
 }
 function pot(x,z,y,r,c,kind=0){
   const profile=[[.71,0],[.79,.091],[1,.72],[.941,1.096],[.579,1.413],[.614,1.529],[.496,1.529],[.49,1.371],[.1,.611]];
   const h=[1,.814,1.352][kind%3];
   for(let j=1;j<profile.length;j++){
     const [a,b]=profile[j-1],[d,e]=profile[j];
     const pt=(i,l,h0)=>circle(x,z,l*r,i*TAU/22,y+h*h0*r);
     for(let i=0;i<22;i++)f.face(pt(i,a,b),pt(i+1,a,b),pt(i+1,d,e),pt(i,d,e),j===6?brass:c,j===6?metal:stone)
   }
   f.hoop(x,y+h*r*.718,z,r,.016,brass,metal,'y',23)
 }
 function artwork(x,y,z,w,h,seed){
   // Overlapping stone marquetry, in actual relief. The silhouettes
   // interpolate in the same frame so no edge overshoots the moulding.
   f.panel(x,y,z,w+.188,h+.182,.108,copper,metal);
   f.panel(x,y,z+.062,w,h,.036,seed%2?0xefe7d2:0xcddacf,wool);
   const sunX=x+w*(hash(seed,76)-.5)*.53;
   f.pole([sunX,y+.225*h,z+.081],[sunX,y+.225*h,z+.095],h*.137,seed%2?0xc6744d:brass,metal,32);
   for(let p=0;p<5;p++){
    const pt=j=>{
     let u=j/32;
     return [x+w*(u-.5),y+h*(.132-.093*p+.095*sin(10*u+p+seed)+.051*cos(23*u+1.82*p)),z+.101+.007*p]
    };
    for(let j=0;j<32;j++){
      const a=pt(j),b=pt(j+1);
      f.face(a,b,at(b,y-h*.5),at(a,y-h*.5),dye(seed%2?0x976343:0x346574,base,.874-.186*p),stone)
    }
   }
 }
 function drink(x,y,z){
   f.disc(x,y+.012,z,.129,.022,snow,stone,18);
   f.disc(x,y+.079,z,.083,.119,base,stone,18);
   f.disc(x,y+.139,z,.076,.007,0x753d25,plain,16);
   f.hoop(x+.079,y+.084,z,.038,.008,brass,metal,'z',14)
 }
 // Planting at the actual public threshold and an integrated night strip.
 for(let s of sides){
   const x=(W-2.772)*s;
   trough(x,8.897,0,4.66,1.129,k+3+(s>0?1:0),false,5);
   f.panel(x,.363,9.473,4.521,.034,.023,gold,lit)
 }
 // Only the host controls scene LOD. A kinetic exhibit is one small mesh
 // using a shared material; no nested timers or independent render passes.
 function kinetic(name,x,y,z,draw){
   const local=new T.Group(),g=R8.model(local,false);
   draw(g);g.end();
   const o=local.children.length===1?local.children[0]:local;
   group.add(o);o.name=name;o.position.set(x,y,z);return o
 }
 function gaze(p,q,angle){Trips.gaze(ctx.at(...p),ctx.at(...q),angle)}
 function gallery(label,views){
   const s={kind:'jadeView10',title:label,page:0,near:false};
   const update=()=>Trips.status(views[s.page][0]+'　'+(s.page+1)+' / '+views.length,'拖动取景，F 拍照，Q 离开。');
   s.enter=update;
   s.buttons=[['KeyE','下一景',()=>{s.page=(s.page+1)%views.length;s.pan=s.tilt=0;update()}],
     ['KeyC',()=>s.near?'全景':'近看',()=>s.near=!s.near],['KeyF','拍照',()=>Trips.snapshot(title+' · '+views[s.page][0]),'main'],['KeyQ','离开',()=>Trips.leave()]];
   s.lens=()=>{
     const [,eye,target,angle]=views[s.page],d=hypot(target[0]-eye[0],target[2]-eye[2]);
     gaze(eye,[target[0]+clamp(s.pan,-1.1,1.1)*d*.64,target[1]+s.tilt*d*.57,target[2]],angle*(s.near?.508:1))
   };
   Trips.begin(s)
 }
 function scene(label,eye,target,angle,buttons,update,done,cast){
   sights.push({label,eye,target});
   return ()=>{
    const s={kind:'jadeStudio10',title:label};
    s.buttons=[...buttons,['KeyF','留影',()=>Trips.snapshot(title+' · '+label)],['KeyQ','离开',()=>Trips.leave()]];
    s.tick=dt=>update(s,dt);s.enter=()=>update(s,0);
    s.lens=()=>gaze(eye,[target[0]+clamp(s.pan,-1,1)*.77,target[1]+s.tilt*.63,target[2]],angle);
    if(cast)s.cast=cast;
    if(done)s.free=done;
    Trips.begin(s)
   }
 }
 const seated=(x,h,z,angle=0,bath=false)=>t=>{
    const g=partnerModels[state.seat];
    g.root.visible=true;g.root.position.copy(ctx.at(x,h-.401*g.scale,z));
    g.root.rotation.set(0,lot.a+angle,0,'YXZ');g.pose(t,0,false,bath?'泡汤':'休息')
 };
 function seatAction(x,z,y,d=-1){
   act(x+(k===9||k===11?1.246:0),y,z-1.172*d,1.64,'坐下看景',scene('静坐',[x+1.52,y+1.612,z-2.136*d],[x,y+1.01,z],49,
    [['KeyE','起身',()=>Trips.leave()]],()=>Trips.status(title,'听一会儿山风，按 F 留影。'),null,seated(x,y+.526,z,d>0?PI:0)))
 }
 // Rear-facing loft for the art street; front balcony above the lake
 // for the glasshouses. No assumption that a neighbouring site exists.
 if(loft){
   const d=sg;
   const views=[
     ['临窗远眺',[0,level+1.666,d*9.085],[0,level-2.48,d*31],63],
     ['立面与花园',[0,1.624,9.693],[0,3.397,1],71],
     ['回廊下的光',[0,level+1.522,d*3.784],[0,2.386,-d*3.403],67]
   ];
   act(0,level,d*8.751,1.537,'观景阳台 · 取景',()=>gallery(title+' · 楼上',views));
   for(let s of sides){
     const x=s*3.323;
     if(k!==3)trough(x,sg*5.896,level,1.756,.678,k+8+(s>0?5:0),false,3);
     pendant(x,sg*4.314,level+2.316,.25)
   }
   if(k!==3){
    sofa(-6.045,d*5.756,level,2.268,d>0?PI:0);
    seatAction(-6.045,d*5.756,level,d)
   }
 }
 const workX=3.557,workZ=-.317;
 function station(){
   const x=workX,z=workZ;
   panel(x,z,2.868,1.679,y0,.798,accent,ipe);
   f.panel(x,.86,z,3.047,.089,1.868,wood,oak,.041);
   wall(x,z,3.051,1.869,y0,.91);
   f.panel(x,.719,z+.862,2.794,.037,.03,gold,lit);
   for(let s of sides){
     f.panel(x+s*1.252,.409,z+.821,.099,.75,.079,brass,metal)
   }
   for(let i=0;i<13;i++)f.panel(x-1.145+i*.19,.42,z+.845,.039,.515,.049,wood,oak);
   pendant(x,z,3.113,.414,1)
 }
 function bookcase(x,z,h,w,n=12){
   panel(x,z,w,.457,y0,h,accent,ipe);
   const rows=Math.floor(h/.518);
   for(let j=0;j<rows;j++){
     const y=.16+j*.503;
     f.panel(x,y,z+.188,w+.039,.072,.521,wood,oak);
     for(let i=0;i<n;i++){
       const u=x+(i+.5-n/2)*(w-.131)/n,r=hash(i+3,j+83);
       const height=.251+.178*r;
       f.panel(u,y+.037+height/2,z+.282,(w-.147)/n-.007,height,.224,[0x753e32,0x2c4f4d,linen,0x536077,base,accent,wood][(i*37+j*11)%7],wool);
       f.panel(u,y+.113,z+.396,(w-.147)/n-.009,.016,.012,brass,metal)
     }
   }
   wall(x,z+.273,w,.317,0,h)
 }
 // A different exhibit or workshop occupies each right-hand bay.
 if(k===0){
   const panels=[[-3.742,'雪线'],[0,'风渡'],[3.742,'斜阳']];
   panel(0,-5.523,11.77,.233,y0,3.524,base,stone);
   const views=[];
   for(let [i,[x,label]] of panels.entries()){
    artwork(x,1.781,-5.339,3.314,1.995,17+i);
    f.panel(x,3.041,-5.061,3.063,.042,.093,gold,lit);
    views.push([label,[x,1.72,-2.673],[x,1.78,-5.194],53])
   }
   act(0,y0,-3.382,2.542,'三折长卷 · 逐幅赏画',()=>gallery('岫影三章',views));
   sofa(3.948,.323,y0,3.793,PI);
   // A folded fan on a marble plinth opposite the print counter.
   m.disc(4.161,y0+.461,4.106,.703,.922,base,stone,32);
   for(let i=0;i<19;i++){
    let a=-1.037+i*.112;
    f.panel(4.161+sin(a)*.759,1.112+cos(a)*.759,4.15+.031*(i%2),.132,1.631,.055,i%2?brass:accent,metal,0,[0,0,-a])
   }
   wall(4.161,4.15,2.821,1.217,0,2.66)
 }
 if(k===1){
   station();
   const plate=kinetic('绯砂压印盘',workX,.943,workZ,b=>{
     b.disc(0,0,0,.783,.067,0xb56c4a,stone,48);
     b.hoop(0,.052,0,.749,.032,0xe1a576,stone,'y',48);
     for(let i=0;i<24;i++){
      const t=i*TAU/24;
      b.panel(...circle(0,0,.692,t,.044),.089,.019,.043,i%2?linen:0x774335,stone,0,[0,-t,0])
     }
     for(let j=0;j<3;j++)b.disc(.494*cos(j*TAU/3),.042,.494*sin(j*TAU/3),.143,.016,0xe6b385,stone,20)
   });
   const stamps=kinetic('山花印模',workX,.943,workZ,b=>{
    for(let j=0;j<3;j++){
      const x=.494*cos(j*TAU/3),z=.494*sin(j*TAU/3);
      for(let i=0;i<6;i++)b.panel(...circle(x,z,.064,i*TAU/6,.066),.091,.021,.031,accent,metal,0,[0,-i*TAU/6,0]);
      b.disc(x,.073,z,.035,.022,brass,metal,10)
    }
   });
   // A single draw range progressively reveals three embossed flowers.
   const marks=stamps.isMesh?stamps:stamps.children[0],total=marks.geometry.index.count;
   const print=n=>marks.geometry.setDrawRange(0,Math.round(total*n/3));
   f.panel(workX+.861,1.039,workZ,.271,.121,.176,copper,metal,.044);
   f.panel(workX+.758,.974,workZ,.131,.023,.054,gold,lit);
   const reset=s=>{s.n=0;s.angle=1.44;s.lock=0;s.msg='';print(0)};
   act(workX,y0,1.799,1.951,'陶盘 · 山花压印',scene('山花压印',[workX,2.927,1.062],[workX,.921,workZ],51,
    [['KeyE','压印',s=>{
      if(s.n===3){reset(s);return}
      if(s.lock>0)return;
      const e=s.angle-TAU*s.n/3;
      if(abs(atan2(sin(e),cos(e)))<.317){print(++s.n);s.msg='一朵山花留在陶盘上。';s.lock=.416;chime()}
      else{s.msg='等浅色印位对准右侧铜针。';s.lock=.159}
    },'main']],(s,dt)=>{
      if(s.n==null)reset(s);
      s.lock=max(0,s.lock-dt);
      if(s.n<3&&s.lock===0)s.angle+=dt*(.992+s.n*.142);
      plate.rotation.y=stamps.rotation.y=s.angle;
      Trips.status('陶印　'+s.n+' / 3',s.n===3?'印制完成。F 留影，E 重做。':s.lock>0?s.msg:'浅色圆斑转到右端时按 E 压印。',s.n/3)
    },()=>print(3)));
   for(let s of sides)for(let j=0;j<4;j++){
     let x=s*(2.345+j*1.778),z=-5.057;
     m.disc(x,.417,z,.466,.823,base,stone,18);
     pot(x,z,.834,.293+.132*hash(j,s),j%2?accent:0xb86143,j);
     wall(x,z,.862,.862,0,1.693)
   }
 }
 if(k===2){
   for(let j=-1;j<=1;j++)bookcase(j*3.5,-5.876,3.146,3.328,22);
   station();
   for(let s of sides){
    f.panel(workX+s*.483,.984,workZ,.949,.148,1.217,linen,wool,.044,[0,0,s*.094]);
    for(let j=0;j<12;j++)f.panel(workX+s*.493,1.066,workZ-.434+j*.073,.716,.009,.017,j%3?ink:brass,plain,0,[0,0,s*.094])
   }
   f.panel(workX,1.084,workZ,.048,.016,1.468,accent,wool);
   const first=['一封未寄的信','湖面结薄冰的那天，我从书里抖出一张船票。票背只写了两个字，等我。'];
   const stories=[
     [['沿湖','我提着灯走到老栈桥。靠岸的小艇里坐着七岁的我。'],['归帆','我把船票交给她。她说，长大以后，记得再来接我。']],
     [['上山','山腰有一间还亮着灯的书屋。看店的人把一本空白的书递给我。'],['回信','我用那张船票作书签，把今天写在第一页。山下的船笛响了。']]
   ];
   act(workX,y0,1.75,1.891,'读书会 · 选一封回信',scene('山中回信',[workX,2.689,1.099],[workX,1.024,workZ],53,
     [['KeyA','沿湖',s=>{s.story=0;s.page=1}],['KeyD','上山',s=>{s.story=1;s.page=1}],['KeyE','翻页',s=>s.page=(s.page+1)%3,'main']],
     s=>{s.page??=0;s.story??=0;const q=s.page===0?first:stories[s.story][s.page-1];Trips.status(q[0],q[1],(s.page+1)/3)}))
 }
 if(k===3){
   // An upper, enclosed artist's lodge. A real stair and an internal
   // doorway lead from the public print salon to the bed and the balcony.
   for(let j of [-1,1]){
    panel(4.179,j*3.132,.223,2.893,y0,2.781,base);
    for(let i=0;i<9;i++)f.panel(3.97,.974+i*.113,j*3.114,.198,.06,2.23,wood,oak)
   }
   sofa(-3.741,-4.132,y0,3.381);
   table(-3.741,-2.916,y0,.593);
   panel(-5.754,-6.886,5.688,.204,level,2.956,wood,oak);
   panel(-2.601,-6.034,.196,1.579,level,2.814,base);
   panel(-5.392,-3.54,6.46,.149,level,2.339,accent,ipe);
   artwork(-5.731,level+1.807,-6.70,3.197,1.256,5);
   const bed=-5.684;
   f.panel(bed,level+.262,-5.207,2.439,.497,2.261,wood,oak,.092);
   f.panel(bed,level+.612,-5.207,2.371,.286,2.199,linen,wool,.119);
   f.panel(bed,level+.782,-4.848,2.397,.152,1.446,0xabb6b0,wool,.064);
   f.panel(bed,level+.888,-4.627,2.414,.059,.342,accent,wool,.027);
   for(let s of sides){
     const u=bed+1.739*s;
     f.panel(bed+s*.548,level+.875,-5.906,.974,.227,.473,snow,wool,.098);
     m.disc(u,level+.331,-6.064,.367,.661,wood,ipe,18);
     f.disc(u,level+.843,-6.064,.048,.398,brass,metal,14);
     f.disc(u,level+1.052,-6.064,.224,.311,gold,lit,22);
     wall(u,-6.064,.657,.657,level,level+1.228)
   }
   wall(bed,-5.207,2.441,2.261,level,level+.928);
   const shade=kinetic('画舍帘',-2.598,level+1.218,-4.074,b=>{
    for(let j=0;j<18;j++)b.panel(.039*cos(j*2),0,(j-8.5)*.064,.114,2.397,.069,j%2?0xe3d7cc:0xc4b6a7,wool)
   });shade.visible=false;
   act(-3.706,level,-4.206,1.028,'画家套间 · 床边小憩',scene('画舍小憩',[-3.217,level+1.692,-4.138],[bed,level+1.086,-5.284],54,
     [['KeyC',()=>shade.visible?'拉开帘':'合上帘',()=>shade.visible=!shade.visible],
      ['KeyE','起身',()=>Trips.leave(),'main']],
     s=>Trips.status('画舍小憩 · '+Math.floor(s.t)+' 秒','免费短歇。按 C 拉帘，按 F 留下旅舍合影。'),()=>shade.visible=false,
     seated(bed+.922,level+.84,-5.093,PI/2)));
   const views=[['暮山',[bed,level+1.651,-4.071],[bed,level+1.791,-6.511],52],
     ['画舍窗景',[0,level+1.662,-8.813],[0,level-2.499,-31],58]];
   act(3.873,y0,.032,1.644,'预览画家套间',()=>gallery('画舍印象',views))
 }
 if(k===4){
   station();
   for(let s of sides)for(let j=0;j<3;j++){
    const a=TAU*j/3,u=workX+.707*s;
    f.pole([u+.336*cos(a),.904,workZ+.336*sin(a)],[u,1.588,workZ],.026,brass,metal,8);
    if(!j){
     f.panel(u,1.757,workZ,.673,.493,.419,accent,ipe,.069);
     f.pole([u,1.75,workZ+.2],[u,1.75,workZ+.503],.19,ink,metal,24);
     f.hoop(u,1.75,workZ+.499,.19,.026,brass,metal,'z',24)
    }
   }
   const looks=[['冷杉近坡',[0,level+1.76,-9.027],[-31,level-8,-42],39],['湖光',[0,level+1.76,-9.027],[13,level-9,-57],53],['云隙',[0,level+1.76,-9.027],[15,level+9,-52],43]];
   act(workX,y0,1.786,1.926,'相机台 · 试镜选景',()=>gallery('蓝时试镜',looks));
   for(let j=0;j<3;j++){
    const x=(j-1)*3.779;
    panel(x,-6.032,3.216,.199,y0,3.297,ink,ipe);
    artwork(x,1.77,-5.889,2.839,1.73,22+j*2)
   }
 }
 if(k===5){
   station();
   for(let s of sides){
    panel(workX+s*1.161,workZ,.094,.15,.917,1.968,wood,oak);
    f.pole([workX-1.207,1.978+s*.871,workZ],[workX+1.207,1.978+s*.871,workZ],.067,copper,metal,12)
   }
   for(let i=0;i<46;i++)f.panel(workX+(i-22.5)*.045,1.976,workZ,.017,1.768,.016,linen,wool);
   const fabric=kinetic('山纹织物',workX,1.133,workZ+.052,b=>{
     for(let j=0;j<12;j++){
      for(let i=0;i<20;i++){
       let t=abs(i-9.5),c=(j-Math.floor(t*.61)+15)%5;
       b.panel((i-9.5)*.103,.068+j*.136,0,.103,.135,.022,[accent,linen,brass,ink,wood][c],wool)
      }
     }
   });
   const fill=n=>fabric.geometry.setDrawRange(0,fabric.geometry.index.count*n/12);
   const shuttle=kinetic('飞梭',workX,1.276,workZ+.122,b=>{
     b.panel(0,0,0,.358,.078,.107,brass,metal,.034)
   });
   act(workX,y0,1.762,1.861,'经纬台 · 交替投梭',scene('山纹织机',[workX,2.169,2.09],[workX,1.979,workZ],51,
    [['KeyA','往左',s=>{if(s.n%2===1&&s.n<12)s.n++}],['KeyD','往右',s=>{if(s.n%2===0&&s.n<12)s.n++}],['KeyE','拆线重织',s=>s.n=0]],
    (s,dt)=>{
     s.n??=0;fill(s.n);shuttle.position.x+=((workX+(s.n%2?.816:-.816))-shuttle.position.x)*(1-exp(-dt*15));
     shuttle.position.y=1.21+.136*min(11,s.n);
     Trips.status('织入 '+s.n+' / 12',s.n===12?'山纹织好了，按 F 记录成品。':s.n%2?'往左回梭。':'往右投梭。',s.n/12)
    },()=>{fill(12);shuttle.position.set(workX-.816,1.201,workZ+.122)}));
   for(let i=0;i<7;i++){
    const x=-5.104+i*1.66;
    m.panel(x,2.185,-5.126,1.565,3.992,.168,[base,accent,wood][i%3],wool);
    for(let j=0;j<21;j++)f.panel(x,.469+.159*j,-5.028,1.422,.042,.033,j%3?linen:brass,wool,0,[0,0,.084*(i%2?1:-1)]);
    wall(x,-5.126,1.568,.214,.03,4.157)
   }
 }
 if(k===6){
   const x=3.847,z=-.593;
   m.disc(x,.391,z,1.704,.781,base,stone,40);
   f.hoop(x,.755,z,1.704,.031,brass,metal,'y',40);
   m.disc(x,1.426,z,.166,1.688,accent,metal,20);
   const rings=[0,1,2].map((i)=>kinetic('流萤环 '+i,x,2.544,z,b=>{
    const r=1.69-i*.366;
    b.hoop(0,0,0,r,.047,brass,metal,'z',60);
    b.bulb(0,r,0,.102,.127,.102,[0xffb440,0xfbf4c4,0x58c9a1][i],metal)
   }));
   rings[0].rotation.z=.806;rings[1].rotation.z=-1.097;rings[2].rotation.z=2.14;
   for(let j=0;j<18;j++){
    const p=TAU*j/18;
    f.panel(x+1.944*cos(p),2.42+1.933*sin(p),z-.794,.037,.341,.061,gold,lit,0,[0,0,p])
   }
   wall(x,z,3.512,3.216,0,4.35);
   act(x,y0,1.91,1.951,'星环 · 对齐三枚流萤',scene('星环谜题',[x,2.649,4.632],[x,2.524,z],48,
    [['KeyA','左旋',s=>rings[s.index].rotation.z+=PI/12],['KeyD','右旋',s=>rings[s.index].rotation.z-=PI/12],
     ['KeyE','换环',s=>s.index=(s.index+1)%3,'main']],
    s=>{
     s.index??=0;
     const count=rings.filter(a=>cos(a.rotation.z)>.978).length;
     for(let i=0;i<3;i++)rings[i].position.z=z+(i===s.index?.13:0);
     Trips.status(['外圈','中圈','内圈'][s.index]+' · 已对齐 '+count+' / 3',count===3?'三点合一，按 F 拍照。':'用左右键将每颗光点转到正上方。按 E 切换下一环。',count/3)
    }));
   for(let s of sides)sofa(4.024*s,-4.881,y0,3.21)
 }
 // South street. Large-span plant houses, a timber kitchen, a bathing
 // chamber behind a screen and the low tea loggia have different plans.
 function drops(x,y,z,n){
   const pos=new Float32Array(n*3);
   const g=new T.BufferGeometry(),a=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
   g.setAttribute('position',a);
   const material=new T.PointsMaterial({color:0xc1e8ea,transparent:true,depthWrite:false,opacity:.72,size:.038});
   const o=new T.Points(g,material);o.position.set(x,y,z);o.visible=false;o.name='兰根细雾';o.frustumCulled=false;group.add(o);
   return {o,animate(t){
    for(let j=0;j<n;j++){
      const f=(hash(j,987)+t*1.481)%1,u=1.628+.354*f;
      a.setXYZ(j,(hash(71,j)-.5)*u,1.776-f*f*1.516,(hash(312,j)-.5)*(.61+f*.58))
    }
    a.needsUpdate=true
   }}
 }
 if(k===7){
   for(let j=0;j<3;j++){
    const z=-2.184+j*1.213;
    trough(3.993,z,y0,3.788,.971,j+7,true,6);
    m.panel(3.993,2.458+j*.329,z,3.744,.053,.091,brass,metal);
    for(let t of sides){
     m.disc(3.993+1.871*t,1.45,z,.038,2.847,brass,metal,9);
     wall(3.993+1.871*t,z,.084,.087,0,2.903)
    }
   }
   for(let j=0;j<3;j++){
    const h=1.711+j*.57,z=-5.113-j*.411;
    panel(-3.416,z,6.051,.379,y0,h,wood,ipe);
    for(let i=0;i<5;i++)tuft(i*1.02-5.446,h,z,.901,.417,9,21+i+j,(i+j)%6)
   }
   const spray=drops(3.993,.711,.255,166);
   act(3.993,y0,1.837,2.019,'兰台 · 控制细雾',scene('兰室喷灌',[2.113,2.383,3.113],[3.993,1.264,-.576],53,
    [['KeyE',s=>s.on?'关雾':'开雾',s=>s.on=!s.on,'main'],['KeyC','换一盆',s=>{s.on=false;s.level=.131;s.wait=0;s.done=false}]],
    (s,dt)=>{
     s.level??=.192;s.wait??=0;s.on??=false;
     if(!s.done){
       s.level=clamp(s.level+dt*(s.on?.229:-.071),0,1);
       s.wait=!s.on&&s.level>=.491&&s.level<=.735?s.wait+dt:0;
       if(s.wait>1.42){s.done=true;chime()}
     }
     spray.o.visible=s.on&&!s.done;
     if(spray.o.visible)spray.animate(s.t);
     Trips.status('兰根湿度 '+Math.round(100*s.level)+'%',s.done?'花根已经吸足水。':s.level>.735?'先关雾，等水雾散开。':'保持在 49% 至 74% 之间，关雾等它吸水。',s.level)
    },()=>spray.o.visible=false))
 }
 if(k===8){
   station();
   pot(workX,workZ,.907,.296,snow,2);
   const bunch=[0,1,2].map(i=>kinetic('插花 · '+i,workX,1.374,workZ,b=>{
     for(let j=0;j<5;j++){
      const a=TAU*j/5+.531*i,r=.16+.093*i;
      const top=.684+.09*cos(3*a)-.152*i;
      b.pole([.014*cos(a),0,.014*sin(a)],[r*cos(a),top,r*sin(a)],.011,0x628255,wool,5);
      bloom(b,r*cos(a),top,r*sin(a),.139,[0xeaba57,0xc16c7b,0xffede3][i],i+4)
     }
   }));
   for(let j=0;j<4;j++){
     let x=-5.41+j*3.279;
     trough(x,-5.13,y0,2.867,1.253,j+74,true,5)
   }
   act(workX,y0,1.81,1.91,'山花 · 自由插花',scene('花束配色',[3.236,2.121,1.806],[workX,1.571,workZ],39,
    [['KeyA','金莲',()=>bunch[0].visible=!bunch[0].visible],['KeyD','山茶',()=>bunch[1].visible=!bunch[1].visible],
     ['KeyC','白兰',()=>bunch[2].visible=!bunch[2].visible],['KeyE','转瓶',()=>bunch.forEach(o=>o.rotation.y+=PI/6),'main']],
    ()=>{const a=bunch.filter(o=>o.visible).length;Trips.status('山花入瓶　'+a+' 种','点击花名添加或取出一簇，转瓶找一个合适的角度。',a/3)},
    ()=>{if(!bunch.some(o=>o.visible))bunch.forEach(o=>o.visible=true)}))
 }
 if(k===9){
   station();
   for(let x of [-8.611,-3.721,0,3.721,8.611]){
     for(let s of sides){
       const y=xyz(x/W,s*.78)[1];
       m.pole([x,4.759,0],[x,y-.278,s*6.722],.13,wood,ipe,10);
       f.pole([x,4.578,s*1.075],[x,y-1.071,s*5.784],.077,brass,metal,8)
     }
     m.panel(x,4.631,0,.168,.227,13.844,wood,ipe);
     wall(x,0,.217,13.857,4.496,4.768)
   }
   for(let x of [-5.118,.187,5.492]){
     table(x,-4.328,y0,.797);sofa(x,-5.704,y0,2.399);
     for(let s of sides)drink(x+.327*s,y0+.818,-4.19)
   }
   seatAction(.187,-5.704,y0);
   f.panel(workX,.975,workZ,2.074,.117,1.302,ink,metal,.048);
   for(let i=0;i<18;i++){
    const u=workX-.901+i*.106;
    f.panel(u,1.062,workZ,.06,.047,1.107,i%3===0?0xff8c48:gold,lit);
    f.pole([u,1.122,workZ-.557],[u,1.122,workZ+.557],.027,ink,metal,9)
   }
   const skewer=kinetic('松烟烤串',workX,1.251,workZ,b=>{
    b.pole([-1.283,0,0],[1.283,0,0],.023,copper,metal,10);
    for(let j=0;j<9;j++){
      const x=(j-4)*.184;
      b.panel(x,0,0,.178,.173,.232,j%3===0?0xb94b32:j%3===1?0xe0b65c:0x86a452,wool,.044,[.41*j,0,0]);
      b.panel(x,.097,0,.122,.022,.162,0x7c4730,wool,.009)
    }
   });
   act(workX,y0,1.811,1.879,'松烟火塘 · 翻烤体验',scene('双面炙烤',[workX+.712,2.348,1.498],[workX,1.153,workZ],49,
    [['KeyE','翻面',s=>{if(!s.done){s.side=1-s.side;skewer.rotation.x+=PI}},'main'],
     ['KeyC','起串',s=>{s.done=true;skewer.position.y=1.497}],['KeyR','再烤一串',s=>{s.side=0;s.cook=[0,0];s.done=false;skewer.position.y=1.251;skewer.rotation.x=0}]],
    (s,dt)=>{
     s.side??=0;s.cook??=[0,0];
     if(!s.done)s.cook[s.side]=min(1,s.cook[s.side]+dt*.155);
     const perfect=s.cook.every(v=>v>.562&&v<.916);
     Trips.status('正面 '+Math.round(s.cook[0]*100)+'%　反面 '+Math.round(s.cook[1]*100)+'%',s.done?(perfect?'两面焦香。可到餐柜挑选午餐。':'再试试，注意两面的火候。'):'两面都烤到 57% 至 91% 再起串。',s.cook[s.side])
    },()=>{skewer.position.y=1.251;skewer.rotation.x=0}))
 }
 if(k===10){
   const x=3.749,z=-.151;
   // An inset pool behind a timber privacy return. The dry side is always
   // traversable. One action sits the avatar in the water, leaving restores
   // the unobstructed towel landing even after a teleport.
   panel(4.041,2.641,4.138,.206,y0,3.619,wood,ipe);
   panel(2.08,1.676,.162,1.947,y0,3.496,base);
   for(let j=0;j<21;j++)f.panel(2.058+j*.194,1.863,2.768,.069,3.454,.109,brass,metal);
   m.disc(x,.279,z,1.674,.515,base,stone,44);
   m.hoop(x,.54,z,1.526,.151,0xa49a80,stone,'y',48);
   f.hoop(x,.571,z,1.327,.027,0x85e7c6,lit,'y',44);
   f.disc(x,.538,z,1.414,.029,0x397e81,metal,48);
   f.disc(x,.577,z,1.453,.032,0x88d6ca,glass,48);
   for(let j=0;j<8;j++){
    const a=TAU*j/8;
    wall(x+1.489*cos(a),z+1.489*sin(a),.403,1.271,y0,.699,-a)
   }
   wall(x,z,2.681,2.681,0,.568);
   trough(3.654,-2.566,0,4.317,1.21,38,true,6);
   const mist=drops(x,.562,z,87),rings=kinetic('泉面细波',x,.606,z,b=>{
     for(let j=0;j<4;j++)b.hoop(0,.001*j,0,.364+.277*j,.009,0xb0e3dc,metal,'y',38)
   });
   act(1.235,y0,-.966,1.451,'蕨泉 · 入池泡浴',scene('蕨泉暖浴',[2.65,1.784,2.16],[x,.876,z],54,
    [['KeyC',s=>s.fog?'收雾':'升雾',s=>s.fog=!s.fog],['KeyE','出浴',()=>Trips.leave(),'main']],
    s=>{
     s.fog??=true;mist.o.visible=s.fog;
     if(s.fog)for(let i=0;i<87;i++){
       const p=mist.o.geometry.attributes.position,t=(s.t*.32+hash(i,97))%1,a=i*2.49+.194*s.t;
       p.setXYZ(i,cos(a)*(1.+t*.2),t*.716,sin(a)*1.05);p.needsUpdate=true
     }
     rings.scale.setScalar(.871+.111*sin(s.t*2.465));
     Trips.status('泡浴　'+Math.floor(s.t)+' 秒','调节泉雾，按 F 留影。')
    },()=>{mist.o.visible=false;rings.scale.setScalar(1)},seated(x,.343,z,0,true)));
   sofa(-5.161,-4.939,y0,2.65);trough(-.51,-5.237,0,4.916,1.484,44,true,6)
 }
 if(k===11){
   station();
   for(let j=0;j<3;j++){
     const x=(j-1)*5.142;
     table(x,-4.653,y0);
     for(let a of [-1,1])drink(x+a*.271,y0+.812,-4.69);
     sofa(x,-5.78,y0,2.611)
   }
   seatAction(0,-5.78,y0);
   for(let s of sides){
    post(7.621*s,4.18,.04,5.219,.137,wood);
    loungeScreen(s*7.621,4.18)
   }
   function loungeScreen(x,z){
     for(let i=0;i<7;i++){
       const u=x+Math.sign(x)*(.179+i*.251);
       m.panel(u,2.399,z,.073,4.755,.197,wood,oak,0,[0,.29,0])
     }
     wall(x+.92*Math.sign(x),z,1.686,.233,0,4.772)
   }
   const teapot=kinetic('山茶急须',workX-.394,1.194,workZ,b=>{
     b.bulb(0,0,0,.234,.174,.218,accent,metal);
     b.disc(0,.164,0,.136,.052,brass,metal,18);
     b.disc(0,.218,0,.046,.064,brass,metal,12);
     b.pipe([[.127,-.032,0],[.275,.06,0],[.355,.149,0],[.441,.159,0]],.051,brass,metal,10,13);
     b.hoop(-.212,.019,0,.128,.022,copper,metal,'z',24)
   });
   const liquid=kinetic('金汤',workX+.138,1.054,workZ,b=>b.disc(0,0,0,.064,.012,0xc48335,metal,16));
   drink(workX+.138,.908,workZ);
   for(let j=0;j<5;j++)f.panel(workX,.912,workZ-.324+j*.167,1.731,.022,.152,wood,oak);
   act(workX,y0,1.741,1.992,'临星茶席 · 候汤',scene('山茶出汤',[workX+.438,1.656,1.369],[workX,1.149,workZ],39,
     [['KeyE',s=>s.wait?'出汤':'投茶',s=>{
       if(s.finish){s.wait=false;s.finish=false;s.value=0;return}
       if(s.wait){s.finish=true;s.wait=false}else s.wait=true
     },'main']],(s,dt)=>{
       s.value??=0;if(s.wait)s.value=min(10,s.value+dt);
       teapot.rotation.z=s.finish?-.553:0;teapot.position.y=s.finish?1.327:1.151;
       liquid.visible=s.finish;
       Trips.status('茶汤　'+s.value.toFixed(1)+' 秒',s.finish?(s.value>=4&&s.value<=6?'汤色正好。按 E 重新备茶。':'时间偏了，按 E 重新备茶。'):s.wait?'四至六秒时按 E 出汤。':'按 E 投茶。',s.value/10)
     },()=>{teapot.rotation.z=0;teapot.position.y=1.151;liquid.visible=false}))
 }
 if(k===12){
   for(let j=0;j<3;j++)trough(3.676,-1.757+j*1.246,y0,4.071,1.086,19+j,true,6);
   const leaves=kinetic('向光叶片',3.686,3.116,0,b=>{
    for(let i=0;i<13;i++){
      b.panel(0,.079*i-.459,(i-6)*.251,4.179,.044,.183,i%3?accent:brass,metal,0,[.217,0,0])
    }
   });
   for(let s of sides){
    post(3.676+s*2.132,0,y0,3.097,.077,copper)
   }
   const flowers=kinetic('日晷花簇',3.676,1.461,.637,b=>{
     for(let j=0;j<7;j++)bloom(b,(j-3)*.508,.083*sin(j*3.233),.13*cos(j),.239,hues[(j+2)%6],7)
   });
   act(3.74,y0,2.191,1.741,'日照实验 · 调节百叶',scene('向光花房',[1.578,2.521,4.275],[3.624,1.936,0],55,
    [['KeyA','左倾',s=>s.rot=max(-.764,s.rot-.091)],['KeyD','右倾',s=>s.rot=min(.764,s.rot+.091)],['KeyE','换日向',s=>s.goal=-s.goal,'main']],
    s=>{
      s.rot??=0;s.goal??=.517;
      leaves.rotation.x=s.rot;
      const q=clamp(1-abs(s.goal-s.rot),0,1);flowers.scale.set(1,.236+q,1);flowers.position.y=1.312+.464*q;
      Trips.status('采光 '+Math.round(q*100)+'%',q>.931?'山花舒展了。按 F 拍摄。':'转动百叶，让山花得到更充足的日照。',q)
    }));
   bookcase(-3.156,-4.78,1.413,3.341,16)
 }
 // Street elevation. Each workshop borrows a construction detail from its
 // craft, with the emergency opening and the shared walking axis kept clear.
 // Separate walkable sheet for each projecting eyebrow.
 function eyebrow(r,back,width,rise,bend,fold,tint){
   const apron=ctx.skin(.121);
   function pt(t,f){
     return [t*r,back+rise*(1-t*t)+bend*t+fold*f+.051*sin(PI*t*4)*f,
        entry-.539+width*f*(1-.181*t*t)]
   }
   for(let j=0;j<28;j++){
     const u=j/14-1,v=u+1/14,A=pt(u,0),B=pt(v,0),C=pt(v,1),E=pt(u,1);
     m.face(A,B,C,E,tint,stone);apron(A,B,C,E);
     m.face(dy(A,-.121),dy(B,-.121),dy(C,-.121),dy(E,-.121),wood,oak);
     trim(m,E,C,.121,brass,metal);
     trim(f,dy(E,-.109),dy(C,-.109),.036,gold,lit);
     if(!(j%2))f.pole(dy(A,-.121),dy(E,-.121),.036,brass,metal,6);
     if(!j)trim(m,A,E,.121,copper,metal);
     if(j===27)trim(m,B,C,.121,copper,metal)
   }
   for(let s of sides){
     const p=pt(.88*s,.731),q=[p[0],p[1]-.121,p[2]];
     post(q[0],q[2],0,q[1],.089,accent)
   }
 }
 // C1: public stone portico; C5: lopsided camera hood; D2: scalloped valance.
 if(k===0)eyebrow(4.982,3.889,1.825,.534,0,.162,snow);
 if(k===2)eyebrow(3.566,4.349,1.787,-.374,.217,.125,wood);
 if(k===4)eyebrow(4.248,4.479,2.056,.173,.465,-.246,accent);
 if(k===8)eyebrow(4.361,3.932,1.918,.422,0,-.26,0xf3dbcf);
 if(k===5||k===11){
   const width=k===5?3.938:5.457;
   for(let side of sides)post(width*side,9.252,0,3.812,.092,wood);
   m.panel(0,3.847,9.252,width*2+.27,.146,.164,wood,ipe);
   for(let j=0;j<17;j++){
     const u=width*(j/8-1);
     const h=3.932+.212*sin(PI*j/16);
     m.panel(u,h,8.538,.096,.096,2.14,wood,oak);
     if(k===5&&j!==16){
       const v=width*((j+1)/8-1);
       for(let i=0;i<6;i++){
         const a=7.568+i*.338;
         const w=(x,z)=>[x,3.977+.239*sin(PI*j/16)-.17*sin((z-7.568)*PI/2),z];
         m.face(w(u,a),w(v,a),w(v,a+.338),w(u,a+.338),j%4?linen:accent,wool)
       }
     }
   }
   wall(0,8.541,width*2+.137,2.169,3.676,4.248,0,'slab')
 }
 // Projecting bamboo collars above the D balconies. Copper hooks hang
 // downward, leaving the upper glass doors usable.
 if(k===7||k===10||k===12){
   for(let sign of sides){
     const x=sign*3.331,z=D+.109;
     for(let j=0;j<9;j++){
       const v=j*.166- .664;
       const u=x+v;
       const low=level-.19-.81*(.721+.301*cos(5*v));
       f.pole([u,level-.184,z],[u,low,z],.016,copper,metal,5);
       f.disc(u,low,z,.036,.231,j%2?brass:accent,metal,8)
     }
     wall(x,z,1.419,.097,level-1.183,level-.101);
     m.panel(x,level-.124,z,1.697,.17,.106,wood,ipe)
   }
 }
 // Decorative window reveals. Their brass beads and carved fillets are
 // cropped to the local wall height, retaining a bright main window.
 for(let side of sides){
   const half=wallsX*.58;
   const x=half*side;
   const z=xyz(x/W,.875)[2]+.337;
   const high=xyz(x/W,.875)[1]-.628;
   const h=min(3.706,high);
   if(k===1||k===6){
     // Fired clay discs / paired astronomical rings on self-supporting frames.
     const n=k===1?3:1;
     for(let j=0;j<n;j++){
      const u=x+(j-1)*(n>1?1.439:0);
      const r=k===1?.621:1.318;
      const cy=k===1?2.119+.303*cos(j*PI):2.306;
      m.hoop(u,cy,z,r,.062,copper,metal,'z',36);
      f.hoop(u,cy,z+.017,r-.093,.023,gold,lit,'z',40);
      for(let t=0;t<(k===1?10:16);t++){
       const phi=TAU*t/(k===1?10:16);
       const p=[u+r*.462*cos(phi),cy+r*.462*sin(phi),z];
       f.panel(...p,.831*r,.044,.072,k===1?wood:brass,k===1?oak:metal,0,[0,0,phi])
      }
      m.pole([u,0,z],[u,cy-r+.031,z],.042,copper,metal,8);
      f.pole([u,cy,z-.047],[u,cy,z+.063],r*.206,k===1?0xc37254:gold,k===1?stone:lit,18);
      wall(u,z,2*r+.103,.164,0,cy+r+.066)
     }
   }else if(k===9||k===3||k===10){
     const n=k===9?15:22;
     for(let j=0;j<n;j++){
      const u=x+4.169*(j/(n-1)-.5);
      const shift=k===3?.119*sin(j*1.37):0;
      m.panel(u,h*.5,z+shift,.107,h,.151,k===10?base:wood,k===10?stone:ipe,0,[0,.456*side,0])
     }
     wall(x,z,4.331,.399,0,h);
     if(k===9){
       m.panel(x,h-.18,z+.101,4.582,.187,.237,wood,ipe);
       for(let t of sides)f.pole([x+.774*t,h-.301,z+.106],[x+1.962*t,.419,z+.106],.066,wood,oak,8)
     }
   }else if(k===2||k===4||k===5){
     for(let j=0;j<14;j++){
       const u=x+(j-6.5)*.279;
       const w=.247;
       const height=1.389+.922*(.5+.5*sin(.742*j+.351*k));
       if(k===4){
         f.panel(u,1.423,z,.045,2.848,.051,brass,metal);
         f.panel(u,2.046+.557*sin(j*.561),z+.037,w,.117,.041,accent,metal)
       }else{
         const q=k===2?[accent,wood,base,copper][j%4]:j%3===0?accent:linen;
         m.panel(u,1.122+height/2,z,w,height,.086,q,k===2?ipe:wool);
         for(let t of [-1,1])f.panel(u,1.122+height/2+t*(height*.5-.126),z+.051,w,.029,.024,gold,metal)
       }
     }
     wall(x,z,4.029,.134,.034,3.498)
   }
   if(conservatory&&!(loft&&side>0)){
    // Layered fern tables at the far wing. Stems with branching crowns
    // are visible at the architectural LOD as well as individual leaves up close.
    const siteX=side*(wallsX-1.021);
    for(let j=0;j<3;j++){
      const v=-2.51+2.51*j;
      let r=.466+(j%2)*.169;
      m.disc(siteX,.369,v,r,.739,base,stone,14);
      f.hoop(siteX,.704,v,r,.033,brass,metal,'y',18);
      wall(siteX,v,r*1.829,r*1.829,.024,1.956);
      tuft(siteX,.735,v,1.414,.726,13,j+17+k,-1);
      const top=2.29+.727*hash(j,k+side);
      m.pole([siteX,.719,v],[siteX+.13,top,v-.111],.043,0x627656,oak,7);
      tuft(siteX+.13,top-.293,v-.111,1.651,.914,11,j+51+k,-1,m)
    }
   }
 }
 // Wall displays behind the register are outside the item/price envelopes.
 for(let s of sides){
    const x=-7.131,z=.264+s*1.427;
    m.panel(x,1.56,z,.186,3.121,2.259,base,stone);
    wall(x,z,.197,2.271,0,3.142);
    for(let j=0;j<10;j++){
     const v=z+.201*(j-4.5);
     const h=.864+.762*(1+cos(.447*j+k));
     f.panel(x+.12,1.431,v,.112,h,.067,j%3?wood:brass,j%3?oak:metal)
    }
    m.panel(x+.105,2.966,z,.161,.086,2.254,gold,lit)
 }
 // Small bronze lamps mark the outer returns.
 for(let side of sides){
   const x=side*(W-1.891),z=5.908;
   if(abs(x-7.631)<1.8)continue;
   m.disc(x,.557,z,.083,1.114,copper,metal,10);
   m.disc(x,1.197,z,.183,.31,gold,lit,12);
   m.disc(x,1.379,z,.207,.063,copper,metal,12);
   wall(x,z,.362,.362,0,1.427)
 }
 return {title,desc,contact,sights}
}
