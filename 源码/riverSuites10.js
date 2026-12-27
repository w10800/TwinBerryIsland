// South bank. Local +Z is the river. All positions, including trip eyes,
// are expressed in the lot basis until registration. No private room keys.
function RiverSuites10(ctx){
 'use strict';
 const {m,fine:f,far:d,box,group,lot,at}=ctx;
 const {sin,cos,sqrt,abs,hypot,atan2,min,max,PI}=Math,tau=2*PI,B=[-1,1],L=R8.lerp;
 const {brushed:metal,softGlass:clear,shadedGlass:glass,luminous:lit,plain,oak,ipe,travertine:stone,wool}=R8;
 const snow=0xf6f3ea,ivory=0xe6decc,champ=0xc3a578,smoke=0x847f79,ink=0x182d4c,
 sea=0x2167a8,pool=0x55b4ed,sand=0xc4a17c,sterling=0xceddea,warm=0xffdfaf,ice=0xc7edff;
 const id=lot.id,i=['sqB1','sqB2','sqB3'].indexOf(id),hotel=i===0,spa=i===1,wedding=i===2;
 if(i<0)throw Error('RiverSuites10 需要 sqB1–3');
 const [title,en,desc,labels]=[
  ['弦湾行馆','COVE   /   SUITES','沿月弧窗廊乘梯到 11 层参观江景套房，拉开纱帘，或在 12 层的露天泡池看对岸。免费短休。',['行馆客厅','藏书廊','风物摄影','绘本厅','江岸沙龙','织物陈列','曲窗茶叙','航海书架','蓝瓷陈列','水色画室','江景套房','天际泡池']],
  ['蓝泉骑楼','ARCADE   /   SPA','沿拱廊挑选浴盐和茶点。上楼体验矿泉浸浴、芳疗调配与热石理疗，顶层有露天水院。',['双廊市集','岩盐泉','芳香工坊','热石理疗','帘影茶席','天光水院']],
  ['翎光礼堂','PLUME   /   HALL','在花店选礼物，到二层江宴厅就座。三层折光穹顶下可切换花艺、抛洒花瓣，给仪式留影。',['花房前厅','江宴厅','云翎仪式厅']]
 ][i];
 const N=labels.length,H=labels.map((_,k)=>k===0?0:(wedding?6.7:6.14)+(k-1)*[4.18,4.85,6.4][i]),T0=H[N-1];
 const lx=-7.9,lz=.68,door=2.54;
 const info={title,desc,levels:H,labels,lift:[lx,lz],entrance:[0,0,lot.d/2],actions:[],shops:[],views:[]};
 const put=(p,y)=>[p[0],y,p[1]],lerp=(p,q,t)=>[L(p[0],q[0],t),L(p[1],q[1],t)];
 const register=(x,y,z,r,label,fn,type='rest')=>{info.actions.push({x,y,z,label,type});return ctx.action(x,y,z,r,label,fn)};
 function solid(g,x,y,z,w,h,l,color,mat=stone,kind='wall',round=0,angle=0){
  g.panel(x,y+h/2,z,w,h,l,color,mat,round,angle?[0,angle,0]:null);box(x,z,w,l,y,y+h,kind,angle)
 }
 function line(g,p,q,r,color,mat=metal,h=r){
  const x=q[0]-p[0],z=q[2]-p[2],y=q[1]-p[1];
  g.panel((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,hypot(x,y,z),h,r,color,mat,0,[0,-atan2(z,x),atan2(y,hypot(x,z))])
 }
 function span(p,q,y,h,w=.14,kind='wall'){
  let x=q[0]-p[0],z=q[1]-p[1];box((q[0]+p[0])/2,(q[1]+p[1])/2,hypot(x,z)+.012,w,y,y+h,kind,-atan2(z,x))
 }
 function wall(g,p,q,y,t,color,mat=plain){g.face(put(p,y),put(q,y),put(q,t),put(p,t),color,mat)}
 function post(g,x,y,z,h,w,c,material=metal){
  g.disc(x,y+h/2,z,w,h,c,material,12);box(x,z,1.92*w,1.92*w,y,y+h,'post')
 }
 function profile(g,x,y,z,points,c,M=plain,n=12){
  const geo=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n);
  g.primitive(geo,x,y,z,1,1,1,c,M);geo.dispose()
 }
 function tile(g,a,b,c,e,t,col,mat,hit,soffit=ivory){
  const down=v=>[v[0],v[1]-t,v[2]];
  g.face(a,b,c,e,col,mat);g.face(down(e),down(c),down(b),down(a),soffit,stone);
  if(hit)hit(a,b,c,e)
 }
 function screen(g,p,q,y,end,rail=false){
  const cap=rail?y+1.17:end,base=rail?.092:.2;
  span(p,q,y,cap-y,rail?.092:.155,rail?'rail':'window');
  wall(g,p,q,y+base,cap-.083,rail?0xaccfea:0x719fdb,rail||spa?clear:glass);
  wall(g,p,q,y,y+base,ink,metal);
  line(g,put(p,cap-.061),put(q,cap-.061),rail?.086:.158,rail?champ:ink,metal,rail?.079:.174);
  g.panel(p[0],(cap+y)/2,p[1],rail?.065:.137,cap-y,rail?.065:.137,rail?sterling:ink,metal);
  if(!rail){
   const k=max(1,Math.round(hypot(q[0]-p[0],q[1]-p[1])/1.89));
   for(let j=1;j<k;j++){
    const [x,z]=lerp(p,q,j/k);
    f.panel(x,(cap+y)/2,z,.058,cap-y,.072,sterling,metal)
   }
   wall(f,[p[0]*.991,p[1]*.991],[q[0]*.991,q[1]*.991],y+.2,y+.248,champ,metal)
  }
 }
 function outline(k,ext=false){
  const w=hotel?18.65:spa?19.2-k*1.17:18.7,front=hotel?8.44:spa?9.6-k*.57:10.5,
   back=hotel?-12.54:spa?-11.65+k*.45:-11.89;
  const extra=ext?(spa?1.03:hotel?1.19:1.23):0;
  function pt(t,side){
   const a=t*t;
   const bow=hotel?a*(side?4.18:3.81):wedding?-max(0,abs(t)-.7)*7.12*(side?1:-1):0;
   return [t*(w+extra),bow+(side?front+extra:back-extra)]
  }
  const ts=hotel?[-1,-.833,-.666,-.5,-.333,-.148,.148,.333,.5,.666,.833,1]:wedding?[-1,-.7,-.41,-.15,.15,.41,.7,1]:[-1,-.714,-.428,-.143,.143,.428,.714,1];
  return {ts,F:ts.map(t=>pt(t,1)),R:ts.map(t=>pt(t,0)),w}
 }
 function ring(o,fn){
  for(let a of [o.F,o.R])for(let j=1;j<a.length;j++)fn(a[j-1],a[j],a===o.F?'front':'back',j);
  for(let a of [0,o.F.length-1]){
   const p=o.F[a],q=o.R[a];
   for(let j=0;j<4;j++)fn(lerp(p,q,j/4),lerp(p,q,(j+1)/4),'flank',j)
  }
 }
 function deck(k){
  const y=H[k],o=outline(spa&&k?k-1:k,k!==0),t=.36,hit=k&&ctx.skin(t);
  // A strip triangulation also works for the re-entrant crescent. Never fan
  // across the bow, or jet landing creates an invisible horizontal chord.
  for(let j=1;j<o.ts.length;j++){
   const a=put(o.F[j-1],y),b=put(o.F[j],y),c=put(o.R[j],y),e=put(o.R[j-1],y);
   if(k){
    tile(m,a,b,c,e,t,k===N-1&&!wedding?0xbfaa91:0xe5dfd4,k===N-1&&!wedding?ipe:stone,hit);
    if(k===N-1)d.face(a,b,c,e,ivory,plain)
   }else m.face(put(o.F[j-1],.016),put(o.F[j],.016),put(o.R[j],.016),put(o.R[j-1],.016),ivory,stone)
  }
  if(k)ring(o,(p,q,side,j)=>{
   wall(m,p,q,y-t,y,snow,stone);
   if(side==='front'||side==='back'||k===N-1){
    const P=[p[0],p[1]+(side==='front'?.012:-.012)],Q=[q[0],q[1]+(side==='front'?.012:-.012)];
    if(side!=='flank')wall(m,P,Q,y-.301,y-.231,side==='front'?warm:ice,lit);
    if(!hotel||side==='front'||k%2===1)wall(d,p,q,y-.43,y,snow,plain)
   }
   if((k===N-1&&!wedding)||(spa&&k&&!(k===1&&side==='front')))screen(m,p,q,y,y+1.17,true)
  });
  if(k===N-1&&!wedding)return;
  let ceiling=(k===N-1?T0+5.71:H[k+1]-.36),o2=outline(k);
  ring(o2,(p,q,side,j)=>{
   const front=side==='front';
   if(!k&&front&&p[0]<0&&q[0]>0){
    const z=p[1];info.doorZ=z;
    for(const s of B){
     const x=s*abs(p[0]);
     solid(m,x,0,z,.283,ceiling,.637,champ,metal);
     f.panel(x,2.091,z+.336,.059,4.15,.022,warm,lit);
     f.panel(x-s*.35,4.784,z,.073,1.023,.179,sterling,metal)
    }
    solid(m,0,4.21,z,q[0]*2,ceiling-4.21,.41,hotel?ink:spa?0xa97c57:0xead8cf,hotel?metal:spa?oak:stone);
    R8.plaque(group,0,4.721,z+.237,title,en,3.15,0,{bg:['#182c48','#456374','#956b67'][i],rim:'#d7c191'});return
   }
   if(spa&&k&&front&&p[0]<0&&q[0]>0){
    for(let r of [p,q])solid(m,r[0],y,r[1],.235,ceiling-y,.29,champ,metal);
    solid(m,0,y+3.45,p[1],2*q[0],ceiling-y-3.45,.28,snow,stone);return
   }
   screen(m,p,q,y,ceiling);
   const a=put(p,y),b=put(q,y),c=put(q,ceiling),e=put(p,ceiling);
   d.face(a,b,c,e,((j*31+k*17)%7===2?0x598bbc:k%2?0x355b88:0x456f97),metal);
   if(front||side==='back'){
    const s=front?1:-1;
    const offset=v=>[v[0],v[1]-s*.242],P=offset(p),Q=offset(q);
    const top=ceiling-.08;
    wall(m,P,Q,top-.34,top,((j+k*3)%5<2)?0x96b6d5:0x42547b,metal);
    wall(front?m:f,P,Q,top-.412,top-.35,((k+j)%3?warm:ice),lit);
    if((j+2*k)%3===0||front&&hotel&&k===10){
     const u=lerp(P,Q,.095),v=lerp(P,Q,.31);
     wall(m,u,v,y+.03,top-.347,front?0xd6e0eb:0x9bafc7,wool);
     for(let a=0;a<6;a++){
      let r=lerp(u,v,a/6),a2=lerp(u,v,(a+1)/6);
      r[1]+=s*(a%2?.102:.028);a2[1]+=s*(a%2?.028:.102);
      wall(f,r,a2,y+.055,top-.35,a%2?sterling:snow,wool)
     }
    }
    if(front&&k&&j%3===1)wall(d,[p[0],p[1]+.06],[q[0],q[1]+.06],ceiling-.51,ceiling-.25,warm,lit)
   }
  })
 }
 // Continuous vaults. Both skins follow the same crest, including the
 // pleated lantern above the ceremony room and the fabric over the pools.
 function canopy(nx,nz,point,depth,palette,ribs=0){
  const hit=ctx.skin(depth);
  const pts=Array.from({length:nx+1},(_,j)=>Array.from({length:nz+1},(_,l)=>point(j/nx,l/nz)));
  const edge=(p,q)=>{
   for(let g of [m,d])g.face(p,q,[q[0],q[1]-depth,q[2]],[p[0],p[1]-depth,p[2]],snow,metal);
   line(m,[p[0],p[1]-.036,p[2]],[q[0],q[1]-.036,q[2]],.086,warm,lit,.058)
  };
  for(let j=0;j<nx;j++)for(let l=0;l<nz;l++){
   const a=pts[j][l],b=pts[j+1][l],c=pts[j+1][l+1],e=pts[j][l+1];
   const [col,M]=palette(j,l);
   // Split skew quads for correct flat normals and matching collision.
   const low=p=>[p[0],p[1]-depth,p[2]];
   m.face(a,b,c,c,col,M);m.face(a,c,e,e,col,M);
   if(!M.transparent){
    m.face(low(c),low(b),low(a),low(a),snow,stone);m.face(low(e),low(c),low(a),low(a),snow,stone)
   }
   hit(a,b,c,e);
   d.face(a,b,c,e,M.transparent?0x6f98c1:col,metal);
   if(!j)edge(a,e);if(!l)edge(a,b);if(l===nz-1)edge(c,e);if(j===nx-1)edge(b,c);
   if(ribs&&j%ribs===0){
    line(m,low(a),low(e),.157,champ,metal,.237);
    line(f,low(a),low(e),.164,ice,lit,.036)
   }
  }
 }
 function hotelBones(){
  for(const s of B){
   // Stacked arc of outward swept blades on the two ends.
   for(let j=0;j<4;j++){
    const p=k=>[s*(19.2+.46*sin(k*PI/11)),H[k],10.02-j*4.86+2.67*cos(k*PI/11)];
    for(let k=0;k<11;k++){
     const a=p(k),b=p(k+1);
     line(m,a,b,.63,j?sterling:ivory,metal,.293);
     if(j===0){
      const sw=v=>[v[0]+s*.31,v[1],v[2]];
      line(m,sw(a),sw(b),.093,ice,lit);
      line(d,a,b,.72,snow,plain)
     }
    }
   }
   post(m,s*5.54,0,13.21,4.897,.143,champ);
   for(let k=0;k<3;k++)post(m,s*(15.27+k*.67),0,10.735,5.78,.097,ink)
  }
  canopy(14,2,(u,v)=>[(u-.5)*13.89,4.81+.772*sin(PI*u)+.082*v,8.24+v*(5.38+1.71*sin(PI*u))],.23,()=>[0xafdcff,glass],2);
  canopy(18,3,(u,v)=>[-17.6+34.98*u,T0+4.3+1.3*sin(tau*u+.6)+.93*v,-10.84+v*(6.54+1.32*cos(tau*u))],.249,(j)=>j===7||j===8?[0x88bfe6,glass]:[snow,metal],3);
  for(let j=0;j<=3;j++){
   let u=j/3;
   for(let v of [.09,.91]){
    let h=4.3+1.3*sin(tau*u+.6)+.93*v;
    post(m,-17.6+34.98*u,T0,-10.84+v*(6.54+1.32*cos(tau*u)),h-.226,.154,champ)
   }
  }
 }
 function arcade(){
  const cols=[-19.25,-13.75,-8.25,-2.75,2.75,8.25,13.75,19.25];
  // The crown is a walkable gallery. The arch intrados are open, with
  // real depth and an inner brass lip rather than applied window decals.
  const z=13.69,top=H[1]-.36;
  solid(m,0,top,12.3,40.46,.36,3.376,snow,stone,'slab');
  d.panel(0,top+.18,12.3,40.46,.36,3.376,snow);
  for(let s of B)screen(m,[s*20.23,10.62],[s*20.23,13.986],H[1],0,true);
  for(let j=0;j<cols.length;j++){
   const x=cols[j];solid(m,x,0,z,.53,top,.672,ivory,stone);
   d.panel(x,top*.5,z,.53,top,.672,ivory);
   f.panel(x,1.77,z+.344,.206,3.49,.038,champ,metal);
   f.panel(x,1.77,z+.367,.037,3.105,.019,warm,lit);
   for(let h of [.183,.414,3.21])f.panel(x,h,z,.635,.1,.768,champ,metal);
   if(j===cols.length-1)break;
   const p=(k,o)=>[x+2.75-2.49*cos(PI*k/12),3.24+2.2*sin(PI*k/12),z+o];
   for(let k=0;k<12;k++){
    let a=p(k,.331),b=p(k+1,.331),c=p(k+1,-.331),e=p(k,-.331);
    m.face(a,b,c,e,sand,oak);
    for(let [U,V] of [[a,b],[c,e]]){
     const r=[V[0],top,V[2]],v=[U[0],top,U[2]];
     m.face(U,V,r,v,ivory,stone);if(U===a)d.face(U,V,r,v,ivory)
    }
    line(f,a,b,.088,warm,lit,.057);
    const t=min(a[1],b[1]);
    box((a[0]+b[0])/2,z,b[0]-a[0],.663,t,top)
   }
   screen(m,[x,13.986],[x+5.5,13.986],H[1],0,true)
  }
  // Return the front parapet to its new outer edge on the second storey.
  for(let s of B)screen(m,[s*19.25,13.986],[s*20.23,13.986],H[1],0,true);
  for(let k=1;k<5;k++){
   const o=outline(k);
   for(let p of o.F){
    let x=p[0],z=p[1]+.461,y=H[k];
    post(m,x,y,z,H[k+1]-y-.36,.176,ivory,stone)
   }
  }
  for(let s of B){
   const x=s*8.276;
   canopy(12,2,(u,v)=>[x+(u-.5)*10.81,T0+3.44+1.47*sin(PI*u),-8.63+v*13.97],.178,
    j=>[j%3===1?ice:0xa4c6e9,j%3===1?glass:metal],2);
   for(let a of B)for(let z of [-8.21,4.8])post(m,x+a*5.16,T0,z,3.375,.127,champ)
  }
 }
 function feathers(){
  // A folded, partially glazed double ridge. Creases rise towards the river.
  const form=(u,v)=>[(u-.5)*40.8,T0+6.12+(1-v)*.69+(1.43+v*1.41)*sin(PI*u)**2+
   (2.57+v*2.56)*abs(sin(tau*u))+.6*cos(8*PI*u),-12.16+v*(23.91+2.46*sin(PI*u))];
  canopy(32,7,form,.244,(j,l)=>j%8===3||j%8===4||j===15||j===16?[0x93cafa,glass]:[j%2?0xe3edf3:snow,metal],2);
  // Upper clerestories bridge the rectangular room and the vault.
  // A horizontal return closes the tapered gap between the overhanging
  // clerestory and the curved perimeter beam. Clip the deck to the glazing.
  const close=ctx.skin(.15);
  for(let v of [0,1])for(let j=0;j<32;j++){
   const cap=u=>{let p=form(u,v);return [p[0],p[1]-.24,p[2]]};
   const a=cap(j/32),b=cap((j+1)/32),flat=p=>[p[0],T0+5.71,p[2]];
   const inner=p=>{const x=p[0]*18.7/20.4;return [x,T0+5.71,(v?10.5:-11.89)+(v?-1:1)*max(0,abs(x)/18.7-.7)*7.12]};
   tile(m,flat(a),flat(b),inner(b),inner(a),.15,ivory,stone,close);
   m.face(flat(a),flat(b),b,a,0x91bded,glass);
   d.face(flat(a),flat(b),b,a,0x4e77a3,metal);
   line(m,a,flat(a),.122,sterling);
   if(j%2===0)line(m,a,b,.117,ice,lit);
   span([a[0],a[2]],[b[0],b[2]],T0+5.71,max(a[1],b[1])-T0-5.71,.13)
  }
  for(let s of B){
   const x=20.4*s;
   solid(m,x,T0+5.71,-.205,.169,1.03,23.91,sterling,metal);
   tile(m,[x,T0+5.71,11.75],[x,T0+5.71,-12.16],[s*18.7,T0+5.71,-9.754],[s*18.7,T0+5.71,8.364],.15,ivory,stone,close);
   m.face([x,T0+6.65,-12.16],[x,T0+6.65,11.75],form(s<0?0:1,1),form(s<0?0:1,0),sterling,metal);
   for(let v of [-8.31,-3,3,8.21]){
    for(let a of B){
     const p=[s*19.7,.022,v],q=[s*19.582,T0+6.29,v+a*2.665];
     line(m,p,q,.426,snow,metal,.34);line(d,p,q,.461,snow,plain);
     line(m,[p[0]+s*.243,p[1],p[2]],[q[0]+s*.243,q[1],q[2]],.061,warm,lit);
     for(let k=0;k<7;k++)span([L(p[0],q[0],k/7),L(p[2],q[2],k/7)],[L(p[0],q[0],(k+1)/7),L(p[2],q[2],(k+1)/7)],(T0+6.29)*k/7,(T0+6.29)/7,.39,'post')
    }
   }
  }
  canopy(16,2,(u,v)=>[(u-.5)*14.93,4.61+.864*abs(sin(u*tau))+.145*v,10.432+v*(4.48+.934*sin(PI*u))],.232,j=>[j%2?sterling:snow,metal],2);
  for(let s of B)post(m,5.85*s,0,14.026,5.193,.127,champ)
 }
 H.forEach((_,k)=>deck(k));
 if(hotel)hotelBones();else if(spa)arcade();else feathers();
 const stops=H.map(y=>{const p=at(lx,y,lz);return {x:p.x,y:p.y,z:p.z,yaw:-lot.a,pitch:-.084}});
 H.forEach((y,k)=>{
  const h=k===N-1?3.64:H[k+1]-y-.36;
  solid(m,lx,y,door+1.53,3.94,h,3.06,hotel?ink:spa?0xaa886a:0xead6c8,hotel?metal:spa?oak:stone,'shaft');
  for(let s of B){
   m.panel(lx+s*.527,y+1.328,door-.031,1.033,2.64,.043,0x8e9aa9,metal);
   m.panel(lx+s*1.115,y+1.38,door-.042,.106,2.763,.109,champ,metal);
   f.panel(lx+s*1.206,y+1.36,door-.071,.037,2.74,.08,warm,lit);
   f.panel(lx+s*1.542,y+1.28,door-.039,.223,.493,.072,champ,metal);
   f.panel(lx+s*1.542,y+1.28,door-.079,.093,.074,.015,ice,lit);
   for(let j=0;j<4;j++)f.panel(lx+s*(1.753+j*.058),y+h/2,door-.044,.021,h,.048,sterling,metal)
  }
  m.panel(lx,y+2.725,door-.041,2.421,.121,.115,champ,metal);
  for(let j=0;j<=k;j++)wall(f,[lx-.056*k+j*.112-.032,door-.025],[lx-.056*k+j*.112+.032,door-.025],y+2.978,y+3.111,ice,lit);
  if(!k)R8.plaque(group,lx,3.77,door-.045,'观景电梯','LIFT  /  1 – '+N+'F',2.61,PI,{bg:'#1d3551',rim:'#dec698'});
  if(k===N-1){solid(m,lx,y+h,door+1.53,4.12,.244,3.32,ivory,metal,'roof');d.panel(lx,y+h/2,door+1.53,4.07,h,3.21,ink)}
  register(lx,y,lz,1.81,'观景电梯 · '+(k+1)+'F',()=>{
   const order=[N-1,N-2,0,...H.keys()].filter((v,n,l)=>l.indexOf(v)===n);
   Trips.pick(title+' · 观景电梯','当前 '+(k+1)+'F　'+labels[k],order.map(j=>[(j+1)+'F　'+labels[j],k===j?'所在楼层':j?'免费参观':'返回滨江步道',()=>Lift10.ride({id,title,stops,from:k+1,to:j+1,depth:door-lz,half:1.106,slack:.764,clearance:10.93}),k===j]))
  },'lift')
 });
 function view(label,eye,look,fov,extra={}){
  const p=at(...eye),q=at(...look),dx=q.x-p.x,dz=q.z-p.z,yaw=atan2(dx,-dz),pitch=atan2(q.y-p.y,hypot(dx,dz));
  let zoom=false;
  const refresh=()=>Trips.status(label,'拖动环顾 · F 留影 · E 起身');
  Trips.begin({kind:'rest9',title:label,buttons:[
   ...(extra.buttons||[]),['KeyQ',()=>zoom?'全景':'拉近',()=>{zoom=!zoom;refresh()}],
   ['KeyF','留影',()=>Trips.snapshot(label)],['KeyE','起身',()=>Trips.leave()]],
   enter:refresh,lens(){Trips.camera(p.x,p.y+(extra.bob?.027*sin(1.99*this.t):0),p.z,yaw+this.pan,pitch+this.tilt,zoom?32:fov)},tick:extra.tick,free:extra.free
  })
 }
 function sit(x,y,z,label,eye,target,extra){
  info.views.push([label,eye,target,62]);
  register(x,y,z,1.572,label,()=>view(label,eye,target,62,extra))
 }
 function mat(x,y,z,w,l,color){
  f.panel(x,y+.032,z,w,.028,l,color,wool);
  for(let s of B){
   f.panel(x,y+.049,z+s*(l*.5-.148),w-.26,.006,.023,ivory,wool);
   f.panel(x+s*(w*.5-.148),y+.049,z,.022,.006,l-.28,ivory,wool);
   for(let j=-7;j<=7;j++)f.panel(x+j*w/16,y+.048,z+s*(l*.5-.286),.115,.005,.086,champ,wool,0,[0,PI*.25,0])
  }
 }
 function spray(x,y,z,h=.85,flower=false){
  const r=h*.178;
  profile(f,x,y,z,[[0,0],[r*.761,0],[r,.245*h],[r*.727,.376*h],[r*.7,.393*h],[r*.58,.397*h]],flower?sterling:snow,stone,11);
  for(let j=0;j<12;j++){
   const a=j*2.4,t=h*(.31+.09*sin(j*4.7)),u=x+t*cos(a),w=z+t*sin(a),v=y+h*(.68+.29*cos(j*18.4));
   const p=[x,y+h*.317,z],q=[u,v,w],e=[x+(u-x)*.4,y+.715*h,z+(w-z)*.4];
   const b=[e[0]+.078*h*sin(a),e[1]-.086*h,e[2]-.078*h*cos(a)],c=[e[0]-.078*h*sin(a),e[1]-.086*h,e[2]+.078*h*cos(a)];
   f.face(p,b,q,e,j%2?0x395665:0x557469,plain);f.face(p,c,q,e,j%2?0x71988b:0x436773,plain);
   if(flower&&j%2===0)blossom(...q,h*.091,j%4?0xf5c4b3:snow)
  }
  if(h>1)box(x,z,1.73*r,1.73*r,y,y+.401*h,'pot')
 }
 function blossom(x,y,z,r,col,g=f){
  for(let j=0;j<6;j++){
   const a=j*PI/3,b=a+1.03;
   g.face([x,y,z],[x+r*cos(a),y+r*.43,z+r*sin(a)],[x+r*1.12*cos(a+.5),y+r*.73,z+r*1.12*sin(a+.5)],[x+r*cos(b),y+r*.43,z+r*sin(b)],col,wool)
  }
 }
 function lantern(x,y,z,r=.48,length=1.36){
  const bottom=y-length;
  f.panel(x,y-length*.421,z,.023,length*.849,.023,champ,metal);
  profile(f,x,bottom,z,[[r*.27,0],[r,.125],[r*.89,.19],[r*.312,.366],[r*.051,.38]],warm,lit,10);
  f.disc(x,bottom+.396,z,r*.142,.07,champ,metal,8)
 }
 function tea(x,y,z){
  f.panel(x,y+.027,z,.82,.054,.47,0x78584a,oak);
  for(let s of B){
   profile(f,x+s*.2,y+.054,z,[[.047,0],[.073,.038],[.081,.094],[.073,.094],[.066,.081]],snow,stone,10);
   f.disc(x+s*.2,y+.134,z,.069,.004,0x9b592a,plain,9);
   f.disc(x+s*.2,y+.059,z,.112,.009,champ,metal,10)
  }
 }
 // Three bevel samples leave a large flat centre. With analytic normals
 // this close-up upholstery uses 108 triangles per cushion.
 const soft=new T.BoxGeometry(1,1,1,3,3,3);
 function cushion(x,y,z,w,h,l,C,M,r=0,a=null){
  if(!r)return f.panel(x,y,z,w,h,l,C,M,0,a);
  const p=soft.attributes.position,n=soft.attributes.normal;
  const dims=[w,h,l];
  for(let j=0;j<p.count;j++){
   const seed=grid[j],normal=seed.map(v=>abs(v)>.4?Math.sign(v):0),k=hypot(...normal);
   p.setXYZ(j,...seed.map((v,t)=>Math.sign(v)*(dims[t]/2-r)+normal[t]*r/k));
   n.setXYZ(j,...normal.map(v=>v/k))
  }
  f.primitive(soft,x,y,z,1,1,1,C,M,a)
 }
 const grid=Array.from({length:soft.attributes.position.count},(_,j)=>new V().fromBufferAttribute(soft.attributes.position,j).toArray());
 function divan(x,y,z,w=3.04,r=1,color=0xcddbe7,luxe=false){
  const h=(luxe?.061:0);
  solid(f,x,y+.098,z,w,.283,1.06,0x877367,oak,'seat');
  cushion(x,y+.413,z,w,.187,1.073,color,wool,h);
  cushion(x,y+.675,z-r*.466,w,.551,.222,color,wool,h,[-.115*r,0,0]);
  for(let s of B){
   cushion(x+s*(w*.5-.091),y+.496,z,.18,.411,1.06,color,wool,h);
   cushion(x+s*(w*.5-.5),y+.756,z-r*.185,.512,.478,.193,s>0?sea:ivory,wool,h,[-.204*r,-s*.14,.069*s]);
   for(let a of B)cushion(x+s*(w*.5-.21),y+.092,z+a*.368,.091,.184,.091,champ,metal)
  }
  box(x,z-r*.434,w,.24,y+.381,y+.957,'seat')
 }
 function coffee(x,y,z,r=.723){
  f.disc(x,y+.453,z,r,.083,snow,stone,24);
  f.disc(x,y+.399,z,r*.97,.026,champ,metal,24);
  f.disc(x,y+.192,z,r*.63,.381,sand,oak,16);
  box(x,z,r*1.69,r*1.69,y,y+.499,'seat');tea(x,y+.495,z)
 }
 function stall(x,z,name,keys,alt=false){
  const w=keys.length*1.04+.487,height=1.034,goods=[];
  solid(m,x,.021,z,w,height-.128,1.366,wedding?0xe9cec0:spa?0x8f7665:ink,wedding?stone:spa?oak:metal,'shop');
  m.panel(x,height-.068,z,w+.158,.136,1.48,snow,stone,.046);
  if(hotel)for(let j=-15;j<=15;j++)f.panel(x+j*(w-.17)/30,.478,z+.697,.062,.766,.037,sand,oak);
  if(spa)for(let j=0;j<5;j++)f.panel(x,.147+j*.158,z+.697,w-.092,.096,.032,alt?0xc59766:0x99b7c2,alt?oak:stone);
  if(wedding)for(let j=-2;j<=2;j++)f.panel(x+j*1.043,.44,z+.699,.636,.579,.027,ivory,stone,0,[0,0,PI/4]);
  f.panel(x,.871,z+.716,w,.046,.046,warm,lit);
  const back=z-2.88;
  solid(m,x,0,back,w+.592,3.69,.28,wedding?0x976d69:spa?(alt?0x6d5144:0x42687d):ink,wedding?wool:spa?oak:metal);
  for(let a of B)solid(f,x+a*(w/2+.151),.127,back+.349,.171,3.531,.746,sand,oak);
  for(let j=0;j<3;j++){
   let t=1.014+j*.832;
   f.panel(x,t-.044,back+.493,w+.193,.088,.742,sand,oak);
   f.panel(x,t-.103,back+.815,w+.193,.025,.029,ice,lit)
  }
  keys.forEach((key,j)=>{
   const u=(j-(keys.length-1)/2)*1.04;
   goods.push({key,x:u,y:height,z:-.086,scale:1.03,tagZ:.35})
  });
  for(let j=0;j<3;j++)keys.forEach((key,k)=>{
   goods.push({key,x:(k-(keys.length-1)/2)*1.04,y:1.014+j*.832,z:-2.379,scale:.89,turn:0,tagZ:.452,tagY:-.143,tagW:.359})
  });
  // Front of the shelf is z = -2.016. The tag base is 39 mm
  // further out, so the upper back edge clears the lip even at 26° tilt.
  R8.plaque(group,x,3.296,back+.156,name,['RIVERSIDE','SPRINGS','FLORIST'][i],2.223,0,{bg:['#203657','#4b6265','#866264'][i],rim:'#e1c397'});
  const fn=ctx.counter(name,x,0,z,0,goods);
  info.shops.push({x,z:z+1.756,name,keys});
  register(x,0,z+1.756,2.16,name+' · 挑选',fn,'shop')
 }
 stall(8,-2.61,['弦湾伴手礼','冷泉浴品','翎光花房'][i],[
  ['postcard','coffee','lamp','shell','tea'],['soap','salt','oil','towel','sunscreen'],['flowers','cake','jam','berry','postcard']][i],wedding);
 if(spa)stall(-10.82,-3.116,'廊下茶果',['water','juice','loaf','tea','bun'],true);
 // The rippled porcelain wall sits behind a low reception bar. Its relief
 // is modelled strip by strip to catch sunlight from the open foyer.
 function foyer(){
  const x0=0,z0=-8.784;
  // Wayfinding faces the entrance; the lift buttons are on the inner face.
  R8.plaque(group,lx,2.146,door+3.085,'观景电梯  ↶','LIFT   /   1 – '+N+'F',2.52,0,{bg:'#203657',rim:'#d7c191'});
  for(let s of B){
   for(let j=0;j<7;j++){
    const u=lx+s*(1.362+j*.082);
    f.panel(u,2.953,door+3.096,.035,5.255,.063,j===0?warm:champ,j===0?lit:metal)
   }
  }
  for(let j=-9;j<=9;j++){
   let u=j*1.896;

   f.face([u-.008,.018,-8.61],[u+.008,.018,-8.61],[u+.008,.018,7.947],[u-.008,.018,7.947],0xb1a694,stone)
  }
  for(let j=-4;j<=4;j++)f.face([-17.8,.018,j*1.896],[17.8,.018,j*1.896],[17.8,.018,j*1.896+.017],[-17.8,.018,j*1.896+.017],0xb1a694,stone);
  if(spa){
   // A glazed rill with fluted cobalt slip tiles. The rear shop still
   // has its own clear approach from the left of the waiting space.
   solid(f,0,0,z0,11.1,5.72,.443,ink,metal);
   solid(f,0,0,-7.86,11.681,.492,1.622,ivory,stone,'pool');
   f.panel(0,.518,-7.865,11.583,.036,1.541,pool,metal);
   for(let k=0;k<49;k++){
    let x=(k-24)*.215;
    const u=.249+.143*cos(k*.377);
    f.panel(x,2.77,z0+.341,.193,4.882,u,k%3?0x317aaa:sea,metal);
    const p=[x-.081,z0+.622],q=[x+.081,z0+.622],t=4.41+.481*sin(k*.335);
    wall(f,p,q,.542,t,k%2?ice:pool,glass);
    wall(f,[x,z0+.65],[x+.032,z0+.65],.677,t-.135,ice,clear)
   }
   for(let a of B){
    f.panel(3.684*a,2.871,z0+.622,.092,5.01,.111,ice,lit);
    spray(a*4.685,.535,-7.564,1.94)
   }
  }else if(wedding){
   // Free-standing floral screens. From the entry the folds frame an
   // uninterrupted sight line to the double row of porcelain amphorae.
   for(let s of B)for(let j=0;j<6;j++){
    const x=s*(.396+j*.799),z=-8.378+.401*cos(j);
    const h=5.61-.263*j;
    solid(f,x,0,z,.786,h,.177,j%2?0xe0b7ae:ivory,wool,'wall',0,s*.264);
    f.panel(x+s*.336,h/2,z+.174,.043,h,.036,champ,metal);
    f.panel(x,h-.571,z+.267,.061,.824,.052,warm,lit);
    spray(x,.022,z+.932,1.682-.481*sin(j),true)
   }
   mat(0,0,.712,3.448,13.822,0xbb987e);
  }else{
  solid(m,x0,0,z0,9.761,5.365,.477,ink,metal);
  for(let j=-19;j<=19;j++){
   const x=j*.236,h=2.21+.36*sin(x*1.4+i)+.22*cos(3*x);
   f.panel(x,2.468,z0+.253,.161,4.87,.091,j%3?0x375888:0x263e62,metal);
   f.panel(x,h*.5+.682,z0+.351,.141,h,.088,j%2?sea:0x75aed3,metal);
   f.panel(x,h+.727,z0+.432,.146,.047,.065,warm,lit)
  }
  for(let j=0;j<3;j++){
   const u=j*.22,r=.782+u;
   for(let a=0;a<32;a++){
    const pt=k=>[r*cos(k*tau/32),3.206+r*sin(k*tau/32),z0+.478+j*.072];
    line(f,pt(a),pt(a+1),.039,j===1?warm:champ,j===1?lit:metal,.051)
   }
  }
  solid(m,0,0,-5.724,6.714,.969,1.34,ivory,stone,'desk');
  f.panel(0,1.003,-5.724,6.991,.107,1.51,snow,stone,.046);
  for(let s of B){
   f.panel(s*1.74,1.169,-5.91,.178,.284,.081,champ,metal);
   f.panel(s*1.74,1.37,-5.92,.673,.418,.048,ink,metal,0,[-.29,0,0]);
   f.panel(s*2.76,1.227,-5.164,.352,.316,.086,champ,metal)
  }
  spray(0,1.062,-5.687,.942,true);
  f.panel(0,.804,-5.034,6.68,.031,.042,warm,lit);
  }
  for(let s of B){
   for(let z of [6.821,-3.926]){
    if(spa&&s<0&&z<0)continue;
    spray(s*14.08,0,z,2.781)
   }
   if(hotel)for(let j=0;j<4;j++)f.panel(s*(2.056+.092*j),.028,1.721,.027,.02,11.914,j%2?sea:champ,metal);
   if(hotel)spray(s*4.12,0,-4.771,1.938,true)
  }
  if(hotel)for(let j=0;j<17;j++){
   const a=j*2.4,r=1.077+1.726*j/17;
   lantern(cos(a)*r,H[1]-.36,2.14+sin(a)*r,.357,1.4+.623*sin(a*4))
  }
  const x=9.37;
  mat(x,0,4.678,7.94,5.147,hotel?0x496789:spa?0x6f90ad:0xb4a095);
  divan(x,0,3.074,4.82,1,ivory,true);coffee(x,0,4.804);
  for(let s of B)divan(x+s*2.233,0,6.266,2.354,-1,wedding?0xd5b0ab:0x7b9ec4);
  sit(x-3.3,0,4.59,'江畔会客 · 小坐',[x,1.275,3.124],[x,1.147,14]);
  if(!spa){
   divan(-11.12,0,-6.37,5.24,1,wedding?0xd4a8a1:0x7198b5);coffee(-11.12,0,-4.63);
   spray(-14.514,0,-6.385,2.39,true);
   sit(-11.12,0,-3.21,'接待厅 · 候座',[-11.039,1.29,-6.302],[-5.1,1.281,-3.661])
  }
 }
 foyer();
 // A bowed cypress ceiling follows the spring. In the other hall a
 // suspended silk pleat opens up to the rose-shaped luminous crown.
 function arrival(){
  const h=H[1]-.36,tone=spa?0x936947:0xd2a694,lining=spa?0xd6b484:0xf3e8dc;
  const z=info.doorZ;
  function ellipse(g,x,y,z,rx,rz,r,c,M,n=32,tip=0){
   const p=j=>[x+rx*cos(j*tau/n),y+tip*sin(3*j*tau/n),z+rz*sin(j*tau/n)];
   for(let j=0;j<n;j++)line(g,p(j),p(j+1),r,c,M)
  }
  // Inset door surround and a translucent transom over clear headroom.
  const arch=(j,o)=>[2.562*cos(j*PI/24),3.177+1.088*sin(j*PI/24),z+o];
  if(spa)for(let j=0;j<24;j++){
   const a=arch(j,.594),b=arch(j+1,.594);
   m.face(a,b,arch(j+1,-.518),arch(j,-.518),tone,oak);
   m.face(a,b,[b[0],4.301,b[2]],[a[0],4.301,a[2]],0xb2d9ee,glass);
   line(f,a,b,.142,champ,metal);line(f,arch(j,.673),arch(j+1,.673),.04,warm,lit);
   box((a[0]+b[0])/2,z,abs(b[0]-a[0])+.024,1.19,min(a[1],b[1])-.08,4.39)
  }
  for(let a of B){
   if(spa){
    const x=a*2.582;
    solid(m,x,0,z,.167,3.21,1.154,tone,oak);
    f.panel(x,1.603,z+.602,.056,3.206,.069,warm,lit);
    // Deep bronze channel follows each street-side springing.
    for(let j=0;j<3;j++){
     const u=a*(2.884+j*.138);
     f.panel(u,2.64,z+.274,.072,5.258,.376,j%2?champ:tone,oak)
    }
   }else{
    const p=j=>[a*(2.68-.285*sin(j*.19)+.834*(j/16)**3),.08+j*.287,z+.374+.183*cos(PI*j/8)];
    for(let j=0;j<16;j++){
     const u=p(j),v=p(j+1),edge=q=>[q[0]+a*.64,q[1],q[2]-.104];
     f.face(u,v,edge(v),edge(u),j%3?lining:snow,wool);
     line(f,u,v,.053,champ,metal);
     if(j<13)blossom(u[0]+.22*a,u[1]+.083,u[2]+.04,.174,j%2?snow:0xf3ac9d);
     box(u[0]+.27*a,u[2]-.023,.67,.271,u[1]-.083,v[1]+.017)
    }
    spray(a*5.799,.023,13.283,2.13,true)
   }
  }
  // Lift fascia is visible on the left at the moment of entry.
  for(let a of B){
   const x=lx+a*1.984;
   f.panel(x,h*.5,door+1.537,.035,h-.07,3.092,lining,spa?oak:stone);
   if(spa)for(let j=0;j<16;j++){
    const z=door+.113+j*.189;
    f.panel(x+a*.039,h*.5,z,.064,h-.106,spa?.088:.041,j%5? tone:champ,j%5?oak:metal)
   }
  }
  if(spa){
   // Transverse slats vary in height, leaving a recessed linear diffuser.
   // Lengthwise shadow gaps are open towards the uninterrupted shopfront.
   for(let j=0;j<25;j++){
    const v=8.867-.691*j,rise=.231*sin(.536*j),x=4.862;
    for(let s of B){
     const p=[.88*s,5.49+rise*.5,v],q=[x*s,4.641+rise,v];
     line(f,p,q,.317,j%4?0xc5986a:0xb88357,oak,.174);
     if(j%4===0)line(f,[p[0],p[1]-.093,v],[q[0],q[1]-.093,v],.034,warm,lit);
     f.panel(q[0],(h+q[1])*.5,v,.139,h-q[1],.274,tone,oak)
    }
   }
   f.panel(0,h-.058,.61,2.04,.069,16.9,0xfff2d7,lit);
   f.panel(0,h-.127,.61,2.03,.036,16.86,0xa9bde0,glass);
   for(let j=0;j<5;j++){
    const r=.804-.118*j;
    ellipse(f,0,4.072-.146*j,1.432,r,r,.041,j%2?champ:ice,j%2?metal:lit,16)
   }
   for(let s of B)f.panel(s*.726,4.874,1.432,.021,1.62,.021,champ,metal);
   // A quiet set of shallow basins and spouts in front of the falling water.
   for(let j=-1;j<=1;j++){
    const x=j*2.67,y=.543+.08*(j+1),v=-7.491;
    profile(f,x,.544,v,[[.261,0],[.32,.284],[.583,.431],[.641,.5],[.576,.529],[.182,.292]],0x364857,stone,16);
    f.disc(x,1.019,v,.543,.037,0x609db7,metal,18);
    f.pipe([[x,y+.733,-8.191],[x,y+.906,-7.99],[x,y+.852,-7.716],[x,y+.756,-7.664]],.047,champ,metal,6,9);
    f.pole([x,y+.753,-7.664],[x,1.04,v],.036,ice,glass,8)
   }
   // Counter runs diagonally, leaving the centre of the rill visible.
   const a=.59,x=-3.613,v=-4.13;
   solid(f,x,.019,v,3.846,.919,1.186,tone,oak,'desk',0,a);
   f.panel(x,.949,v,4.01,.127,1.312,0xacc4cd,stone,0,[0,a,0]);
   for(let j=0;j<17;j++){
    const t=(j-8)*.21;
    f.panel(x+cos(a)*t+.605*sin(a),.456,v-sin(a)*t+.605*cos(a),.092,.737,.042,lining,oak,0,[0,a,0])
   }
   spray(x-.816,1.014,v+.631,.911);
   for(let j=0;j<3;j++){
    const u=x+.56+cos(a)*j*.343,w=v-.34-sin(a)*j*.343;
    f.pole([u-.12,1.151,w-.189],[u+.121,1.151,w+.19],.128,snow,wool,13);
    f.pole([u+.116,1.151,w+.181],[u+.13,1.151,w+.213],.071,sterling,wool,11)
   }
   for(let j=0;j<8;j++){
    const v=7.638-j*1.512;
    f.panel(0,.038,v,3.445,.027,1.47,j%2?0x93adc3:0xb5c9d0,stone);
    for(let a of B)f.panel(1.801*a,.033,v,.049,.024,1.507,champ,metal)
   }
  }else{
   // The petals taper towards an oval light well. Rings are hung at
   // separate heights, so the ground view reads as a full chandelier.
   const z=.306;
   const pleat=(j,r,h)=>[r*cos(j*PI/30),h,z+r*1.276*sin(j*PI/30)];
   for(let j=0;j<60;j++){
    const a=pleat(j,1.792,5.724),b=pleat(j+1,1.792,5.724),
     c=pleat(j+1,6.237,j%2?6.247:5.694),e=pleat(j,6.237,j%2?5.694:6.247);
    f.face(a,b,c,e,j%2?0xecd3c3:snow,wool);
    if(j%5===0)line(f,a,e,.043,champ,metal)
   }
   f.disc(0,5.973,z,1.861,.074,0xffecd7,lit,36);
   for(let j=0;j<3;j++)ellipse(f,0,4.828-j*.434,z,2.218-j*.58,2.731-j*.682,.049,j===1?warm:champ,j===1?lit:metal,32,.213);
   for(let j=0;j<39;j++){
    const a=j*2.4,r=.527+1.572*(j%9)/8,x=r*cos(a),v=z+r*1.19*sin(a),t=3.081+r*.62+.427*sin(a*2);
    f.panel(x,(t+5.881)*.5,v,.013,5.881-t,.013,champ,metal);
    profile(f,x,t,v,[[0,0],[.092,.181],[.066,.299],[0,.338]],j%3===2?ice:warm,j%3===2?glass:lit,6)
   }
   for(let s of B){
    const x=1.29*s;
    for(let j=0;j<40;j++){
     const p=j=>[x+1.674*cos(j*tau/40),2.69+1.672*sin(j*tau/40),-6.281+.239*s];
     line(f,p(j),p(j+1),.124,champ,metal);
     if(j%2===0){const u=p(j);blossom(u[0],u[1]-.06,u[2]+.07,.161,j%4?snow:0xeab9b2)}
    }
   }
   // Free-standing champagne registration lectern, two leaves and a nib.
   const x=2.816,v=-3.584,a=-.571;
   solid(f,x,.021,v,2.409,.987,1.027,0xe6cec2,stone,'desk',0,a);
   f.panel(x,1.044,v,2.556,.087,1.125,champ,metal,0,[0,a,0]);
   for(let s of B){
    const u=x+s*.177*cos(a),w=v-s*.177*sin(a);
    f.panel(u,1.115,w,.341,.051,.471,snow,plain,0,[0,a,s*.043]);
    for(let k=0;k<5;k++){
     const t=(k-2)*.063;
     f.panel(u+t*sin(a),1.15,w+t*cos(a),.243,.006,.006,0x9d8980,metal,0,[0,a,0])
    }
   }
   f.pole([x+.331,1.156,v+.338],[x+.586,1.158,v+.076],.018,champ,metal,9);
   spray(x+.748,1.095,v+.46,.775,true);
   // Tiered cake with piped rims and a sugar blossom cascade.
   const u=-2.888,w=-4.336;
   box(u,w,1.178,1.178,0,1.759,'desk');
   profile(f,u,.018,w,[[.582,0],[.397,.113],[.202,.797],[.691,.932],[.688,.991]],champ,metal,20);
   for(let k=0;k<3;k++){
    const r=.516-.119*k,t=1.009+k*.287;
    f.disc(u,t+.143,w,r,.286,0xffeddc,wool,22);
    f.disc(u,t+.069,w,r+.009,.032,0xe09e91,metal,22);
    for(let j=0;j<4;j++){
     const a=j*.286+k*.584;blossom(u+r*cos(a),t+.27,w+r*sin(a),.091,j%2?0xf6b6b1:ivory)
    }
   }
   blossom(u,1.907,w,.184,0xe69782)
  }
 }
 if(!hotel)arrival();

 function soak(x,y,z,w,l,caption){
  const wallH=.791,edge=.201;
  solid(f,x,y,z,w,.674,l,0x3d8bc1,glass,'pool');
  f.panel(x,y+.069,z,w-.127,.109,l-.127,0x347ab3,stone);
  for(let s of B){
   f.panel(x+s*(w-edge)/2,y+wallH/2,z,edge,wallH,l,ivory,stone);
   f.panel(x+s*(w-edge)/2,y+.782,z,.338,.11,l+.113,snow,stone);
   f.panel(x,y+wallH/2,z+s*(l-edge)/2,w-.402,wallH,edge,s===1?ice:ivory,s===1?glass:stone);
   f.panel(x,y+.736,z+s*(l-edge)/2,w-.384,.036,.088,ice,lit);
   box(x+s*(w-edge)/2,z,.296,l,y,y+.836,'pool');
   box(x,z+s*(l-edge)/2,w-.386,.2,y,y+.79,'pool')
  }
  // Submerged mosaic, refracted lines and the separate transparent lip.
  for(let j=1;j<33;j++)f.panel(x+(j/33-.5)*(w-.401),y+.126,z,.023,.009,l-.451,0x82cfe8,plain);
  for(let j=1;j<=20;j++)f.panel(x,y+.128,z+(j/21-.5)*(l-.434),w-.432,.006,.025,0x85d9f4,plain);
  f.panel(x,y+.697,z,w-.405,.017,l-.406,0x56ccff,glass);
  for(let j=0;j<92;j++){
   const a=R8.hash(j,17),b=R8.hash(21,j);
   const u=x+(a-.5)*(w-1.52),v=z+(b-.5)*(l-.64);
   f.panel(u,y+.709,v,.12+.927*b,.005,.027+.031*a,0xc5ebff,clear,0,[0,a*.522-.26,0])
  }
  for(let j=0;j<3;j++){
   const u=x+(j-1)*w*.273,v=z-l/2+.21;
   f.panel(u,y+.513,v,.86,.202,.431,snow,stone,.063);
   f.panel(u,y+.899,v+.069,.659,.277,.184,ink,wool,.051);
   f.panel(u,y+.421,v+.471,.897,.176,.513,0x96cada,stone)
  }
  const p=x-w*.206;
  for(let s of B)f.pipe([[p+s*.381,y+.716,z-l*.5+.74],[p+s*.381,y+1.219,z-l*.5+.38],[p+s*.381,y+1.241,z-l*.5-.09],[p+s*.381,y+.784,z-l*.5-.13]],.036,sterling,metal,7,12);
  sit(x,y,z-l/2-1.013,caption,[x,y+1.224,z-l*.5+.886],[x,y+.877,z+l],{bob:true})
 }
 function library(x,y,z,w,h,kind){
  solid(f,x,y,z,w,h,.312,ink,metal);
  for(let k of B)f.panel(x+k*(w-.09)/2,y+h/2,z+.229,.101,h,.683,sand,oak);
  for(let j=0;j<4;j++){
   let b=y+.543+j*.63;
   f.panel(x,b-.044,z+.406,w-.15,.088,.524,sand,oak);
   f.panel(x,b-.093,z+.618,w-.173,.017,.044,warm,lit);
   for(let l=-4;l<=4;l++){
    const c=R8.hash(kind+j,l),t=.243+.206*c;
    f.panel(x+l*.252,b+t/2,z+.33,.223,t,.292,c>.6?ivory:c>.31?0x4477a9:0xb99466,wool);
    wall(f,[x+l*.252-.079,z+.482],[x+l*.252+.079,z+.482],b+.09,b+.117,champ,metal)
   }
  }
 }
 function salonFloor(k){
  const y=H[k],s=k%2?1:-1,x=s*6.17;
  const useBooks=k===1||k===3||k===7;
  // Exhibition series between the public lobby and the full penthouse.
  // Change the plan and the exhibits, not only the upholstery.
  divan(x,y,-4.21,4.72,1,s===1?ivory:0x83a2bf);solid(f,x,y+.113,-2.641,2.532,.318,1.027,sand,oak,'seat');
  f.panel(x,y+.476,-2.641,2.651,.091,1.137,snow,stone);
  if(useBooks)library(x,y,-7.49,6.114,3.12,k);
  else {
   solid(f,x,y,-7.35,7.046,3.34,.243,sand,oak);
   for(let j=-1;j<=1;j++){
    const t=x+j*2.09;
    f.panel(t,y+1.81,-7.194,1.832,2.23,.062,champ,metal);
    f.panel(t,y+1.813,-7.15,1.742,2.117,.051,j===0?sea:ivory,wool);
    for(let n=0;n<12;n++){
     const a=n*PI/6+k+j,b=(n+1)*PI/6+k+j;
     const pt=u=>[t+.691*cos(u),y+1.79+.76*sin(u),-7.102];
     f.face(pt(a),pt(b),[t,y+2.21,-7.102],[t,y+2.21,-7.102],n%2?sterling:0x658bb3,plain)
    }
   }
  }
  sit(x,y,-1.193,labels[k]+' · 小坐',[x,y+1.277,-4.156],[x+2,y+1.13,9.91]);
  for(let j of B){
   const z=k%2?4.763:5.432;
   solid(f,j*13.981,y+.064,z,3.761,.387,1.101,0xaabdd2,wool,'seat');
   f.panel(j*13.981,y+.626,z-.441,3.761,.523,.237,sterling,wool);
   f.panel(j*13.981+1.326,y+.662,z-.143,.571,.471,.213,sea,wool,0,[-.226,0,-.21]);
   const u=j*14.19;
   f.disc(u,y+.435,z+1.721,.631,.076,snow,stone,16);
   f.disc(u,y+.198,z+1.721,.376,.401,champ,metal,10);
   box(u,z+1.721,1.13,1.13,y,y+.477,'seat');
   lantern(u,y+3.82,z+1.721,.377,1.37);
   sit(u-j*2.681,y,z+1.41,'窗湾双人座',[u,y+1.227,z],[u+j*2.38,y+1.131,z+8.2])
  }
  const a=-s*9.168;
  solid(f,a,y,-5.843,6.478,.72,1.539,ivory,stone,'desk');
  for(let l=-2;l<=2;l++){
   const h=.67+.328*cos(l+k);
   profile(f,a+l*1.07,y+.72,-5.843,[[.185,0],[.246,h*.227],[.329,h*.55],[.135,h*.831],[.158,h],[.118,h]],(l+k)%2?sea:snow,metal,8)
  }
  for(let j of B){
   f.panel(j*5.888,y+3.778,-.334,10.471,.051,.133,j===s?warm:ice,lit);
   f.panel(j*10.64,y+3.771,5.261,9.68,.032,.11,warm,lit)
  }
 }
 const live=R8.group('手作与活动',group);
 function prop(x,y,z,draw){
  const pivot=R8.group('活动构件',live,x,y,z),b=R8.model(pivot,false);
  draw(b);b.end();return pivot
 }
 function suite(){
  const y=H[10],x=8,z=2.588;
  // Entry through a 3.2 m break between the wardrobe and the bathroom.
  solid(f,1.172,y,5.018,.219,3.804,6.369,ivory,stone);
  solid(f,1.172,y,-5.596,.214,3.805,8.17,sand,oak);
  solid(f,5.931,y,-3.838,9.549,3.802,.197,ivory,stone);
  for(let a of B){
   const u=x+2.391*a;
   cushion(u,y+1.754,-3.692,4.721,3.392,.123,0xb49a83,oak);
   cushion(u,y+2.241,-3.619,4.673,.053,.027,warm,lit);
   cushion(x+a*1.95,y+.318,-2.923,.849,.61,.788,0x876d57,oak);
   box(x+a*1.95,-2.923,.849,.788,y,y+.623,'seat');
   lantern(x+a*1.95,y+3.819,-2.927,.263,2.65);
   spray(x+a*4.008,y,-2.79,1.845,true)
  }
  for(let j=-17;j<=17;j++)cushion(x+j*.246,y+2.871,-3.597,.053,1.071,.047,champ,metal);
  mat(x,y,-1.794,5.922,4.439,0x507097);
  solid(f,x,y+.099,-1.814,2.59,.414,3.034,0x9f886e,oak,'seat');
  cushion(x,y+.551,-1.804,2.432,.297,2.994,snow,wool,.12);
  cushion(x,y+.762,-1.3,2.563,.242,2.27,0xf9f7f2,wool,.106);
  cushion(x,y+.864,-.755,2.593,.07,.599,sea,wool,.033);
  for(let a of B){
   cushion(x+a*.586,y+.984,-2.69,1.1,.26,.68,ivory,wool,.127,[-.37,0,0]);
   cushion(x+a*.531,y+1.074,-2.332,.739,.548,.245,a===1?0x7daac9:0xa1c4dd,wool,.118,[-.391,0,0])
  }
  box(x,-1.796,2.59,3.034,y+.49,y+.941,'seat');
  divan(10.967,y,3.11,4.39,1,0xb2c3cc,true);coffee(11.18,y,4.835);
  sit(11.186,y,6.304,'会客沙发',[11.106,y+1.246,3.133],[13,y+.947,9.31]);
  divan(-8.34,y,-5.464,5.37,1,0x97b4cc);coffee(-8.34,y,-3.608);
  library(-8.304,y,-7.845,5.452,3.21,8);
  sit(-8.34,y,-2.197,'江景会客厅',[-8.34,y+1.266,-5.441],[-3,y+1.202,6.111]);
  const curtains=B.map(a=>prop(x+.03,y,6.439,b=>{
   for(let j=0;j<30;j++){
    let pt=k=>[a*4.799*k/30,(k%2)*.097];
    wall(b,pt(j),pt(j+1),.042,3.746,j%2?sterling:snow,clear);
    wall(b,pt(j),pt(j+1),.133,.161,champ,metal)
   }
  }));
  cushion(x,y+3.755,6.511,9.881,.085,.251,champ,metal);
  let open=false,width=1;
  function spread(){
   curtains.forEach((g,j)=>{g.scale.x=width;g.position.x=x+B[j]*4.799*(1-width)})
  }
  const bedEye=[x,y+1.411,-1.876],bedLook=[x,y+.967,7.89];
  sit(x,y,1.06,'套房短休 · 开合纱帘',bedEye,bedLook,{buttons:[['Space',()=>open?'合帘':'开帘',()=>open=!open,'main']],
   tick(dt){const t=open?.066:1;width+=max(-dt*.81,min(dt*.81,t-width));spread()},free(){width=open?.066:1;spread()}});
  // Walk round the foot of the partition to the dressing and bathing wing.
  solid(f,13.72,y,-7.134,.145,3.705,2.971,ice,glass);
  solid(f,6.32,y,-8.344,6.561,.921,1.281,sand,oak,'seat');
  cushion(6.32,y+.956,-8.344,6.678,.111,1.371,snow,stone);
  for(let j of B){
   const u=6.323+j*1.388;
   profile(f,u,y+1.011,-8.331,[[.193,0],[.327,.152],[.301,.16],[.188,.036],[0,.034]],snow,stone,24);
   f.pipe([[u,y+1.03,-8.77],[u,y+1.428,-8.77],[u,y+1.427,-8.416],[u,y+1.352,-8.416]],.033,champ,metal,7,13);
   cushion(u,y+2.143,-8.995,1.966,1.583,.061,sterling,metal);
   cushion(u,y+2.971,-8.984,1.969,.046,.114,warm,lit)
  }
  solid(f,11.891,y,-7.706,2.262,.582,1.486,snow,stone,'pool',.229);
  cushion(11.89,y+.586,-7.691,1.921,.056,1.194,pool,metal,.027);
  cushion(11.89,y+.631,-7.691,1.894,.048,1.179,ice,glass,.019);
  f.pipe([[13.075,y,-7.631],[13.075,y+.862,-7.631],[12.71,y+.897,-7.631]],.041,champ,metal);
  sit(11.884,y,-5.861,'套房浴缸',[11.241,y+1.023,-7.691],[14,y+1,-7.622],{bob:true});
  for(let a of B){
   cushion(a*7.729,y+3.788,.31,12.579,.028,.087,warm,lit);
   cushion(15.266*a,y+3.785,0,.049,.032,15.686,warm,lit)
  }
 }
 function topDeck(){
  soak(6.89,T0,4.263,11.367,5.791,'天际泡池 · 入水');
  divan(-1.16,T0,-8.15,5.814,1,ivory,true);coffee(-1.16,T0,-6.41);
  sit(-1.16,T0,-4.899,'遮阳榻 · 吹风',[-1.16,T0+1.265,-8.07],[3.92,T0+1.147,6.746]);
  for(let s of B){
   for(let k=0;k<3;k++){
    const u=s*(13.68+k*1.606),v=3.03+.341*k;
    solid(f,u,T0+.184,v,1.24,.205,2.62,ivory,wool,'seat');
    cushion(u,T0+.616,v-.928,1.273,.164,1.116,0x8baac1,wool,0,[.627,0,0]);
    cushion(u,T0+.827,v-1.076,.887,.201,.383,snow,wool,0,[.612,0,0]);
    for(let a of B)cushion(u,T0+.124,v+a*.84,1.007,.249,.094,champ,metal)
   }
   sit(s*15.28,T0,5.729,'池畔日光浴',[s*15.28,T0+1.187,2.912],[s*15.28,T0+.747,13.75]);
   for(let z of [-3.15,8.426])spray(s*16.021,T0,z,2.131,true)
  }
 }
 if(hotel){for(let k=1;k<10;k++)salonFloor(k);suite();topDeck()}
 function aroma(y){
  const x=5.78,z=1.973,kinds=['柚皮','雪松','白茶'],tones=[0xe8a348,0x754a37,0xa5caeb];
  solid(m,x,y,z,5.974,1.011,1.577,ivory,stone,'desk',.056);
  f.panel(x,y+1.018,z,6.069,.103,1.721,0x916b48,oak);
  const jars=[];
  for(let j=0;j<3;j++){
   const u=x+(1-j)*1.416;
   jars.push(prop(u,y+1.069,z,b=>{
    profile(b,0,0,0,[[.186,0],[.217,.074],[.217,.436],[.101,.529],[.101,.576]],tones[j],metal,19);
    b.disc(0,.632,0,.136,.143,champ,metal,17);
    b.panel(0,.28,-.209,.214,.161,.018,ivory,wool)
   }))
  }
  const tray=prop(x,y+1.074,z,b=>b.hoop(0,0,0,.435,.032,warm,lit,'y',32));
  const recipe=[2,0,1,2];
  register(x,y,z-1.803,1.68,'芳香工坊 · 调配香氛',()=>{
   const buttons=[];let j=0,made=0,used=[0,0,0],bad=false;
   function show(){
    tray.position.x=jars[j].position.x;
    jars.forEach((a,k)=>a.scale.y=1-used[k]*.244);
    Trips.status(s.done?'完成 · 江雾白茶':(bad?'再试一次　':'')+'请添 '+kinds[recipe[made]]+'　·　已选 '+kinds[j],
      s.done?'可留影或重新调配':'左右挑选，空格滴入　'+made+' / 4',made/4)
   }
   function reset(){used=[0,0,0];made=j=0;s.done=bad=false;show()}
   const s={kind:'riverAroma',title:'江雾白茶 · 调配',buttons,enter:reset,
    lens(){const p=at(x,y+2.129,z-2.661);Trips.camera(p.x,p.y,p.z,PI-lot.a+this.pan,-.29+this.tilt,52)},
    free(){jars.forEach(a=>a.scale.y=1);tray.position.x=x}
   };
   for(let a of B)buttons.push([a<0?'KeyA':'KeyD',a<0?'上一瓶':'下一瓶',()=>{if(!s.done){j=(j+a+3)%3;bad=false;show()}}]);
   buttons.push(['Space','滴入',()=>{if(s.done)return;bad=j!==recipe[made];if(!bad){used[j]++;s.done=++made===4}show()},'main'],
    ['KeyR','重配',reset],['KeyF','留影',()=>Trips.snapshot('江雾白茶')],['KeyE','返回',()=>Trips.leave()]);
   Trips.begin(s)
  },'mix')
 }
 function therapy(){
  const pebble=new T.SphereGeometry(1,10,6);
  for(let k=1;k<=5;k++){
   const y=H[k],u=13.477-k*.792;
   if(k===1||k===5)soak(4.331,y,2.991,8.61,4.176,k===1?'岩盐泉 · 浸泡':'天光水院 · 漂浮');
   if(k===2)aroma(y);
   if(k===3){
    for(let j=0;j<3;j++){
     const x=3.153+3.682*j;
     solid(f,x,y+.267,2.431,1.515,.391,2.921,sand,oak,'seat',.087);
     cushion(x,y+.742,2.431,1.527,.197,2.977,ivory,wool,.093);
     cushion(x,y+.923,1.363,1.123,.188,.642,snow,wool,.087);
     for(let a of B)for(let b of B)cushion(x+.538*a,y+.15,2.431+.951*b,.117,.301,.151,champ,metal);
     for(let a=-1;a<=1;a++)f.primitive(pebble,x+.473*a,y+.903,3.57,.187,.088,.113,ink,stone);
     for(let s of B){
      const u=x+1.768*s;
      if(s<0&&j)continue;
      cushion(u,y+4.358,2.574,.064,.071,3.99,champ,metal);
      for(let l=0;l<16;l++){
       const p=j=>[u+.083*(j%2),.623+j*.246];
       wall(f,p(l),p(l+1),y+.061,y+4.34,l%2?snow:sterling,clear)
      }
      box(u,2.58,.124,3.937,y,y+4.361)
     }
     sit(x,y,-.088,'热石理疗 · 短休',[x,y+1.272,1.758],[x,y+1.123,5.44])
    }
   }
   if(k===4){
    mat(5.325,y,2.833,8.21,4.915,0x527899);
    for(let s of B){divan(5.325,y,2.561+s*1.612,5.231,-s,sterling,true);coffee(5.325+s*1.073,y,2.561)}
    sit(5.325,y,-.348,'帘影茶席 · 歇脚',[5.325,y+1.301,1.256],[4.231,y+1.073,6.287])
   }
   for(let s of B){
    let x=s*u;
    spray(x,y,5.469,1.93,true);spray(x,y,-6.13,2.291);
    divan(x*.731,y,-5.211,4.45,1,s===1?ivory:0x7ba9d2);
    coffee(x*.731,y,-3.52);
    sit(x*.731,y,-2.075,'浴后休憩',[x*.731,y+1.183,-5.083],[1.124*s,y+1.269,7.581]);
    if(k<5){
     for(let j=-1;j<=1;j++)lantern(x*.731+j*1.81,y+4.485,-3.52,.414,1.69+.091*j);
     const t=x*.731;
     solid(f,t,y,-7.516,7.603,4.471,.148,ink,metal);
     for(let j=-14;j<=14;j++){
      const h=2.3+.77*sin(j*.433+k);
      cushion(t+j*.25,y+h/2,-7.366,.146,h,.12,j%4?sand:champ,oak);
      cushion(t+j*.25,y+h+.063,-7.329,.146,.065,.074,warm,lit)
     }
    }
   }
   if(k===1)for(let s of B){
    divan(9.527*s,y,11.151,4.61,1,ice);spray(14.596*s,y,11.667,1.865,true);
    sit(6.11*s,y,11.495,'骑楼上层 · 观江',[s*9.54,y+1.26,11.346],[s*10.116,y+1.267,17.492])
   }
  }
  pebble.dispose()
 }
 if(spa)therapy();
 function dinner(){
  const y=H[1];
  mat(0,y,0,4.46,17.271,0x788ea7);
  for(let [x,z] of [[-13.8,4],[6,4],[13,4],[-13,-5],[-6,-5],[6,-5],[13,-5]]){
   f.disc(x,y+.787,z,1.465,.087,ivory,wool,34);f.disc(x,y+.371,z,.561,.748,champ,metal,16);
   box(x,z,2.748,2.748,y,y+.83,'desk');spray(x,y+.832,z,.883,true);
   lantern(x,y+6.04,z,.927,3.069);
   for(let k=0;k<6;k++){
    const a=k*PI/3,u=sin(a),v=cos(a),p=x+1.029*u,q=z+1.029*v;
    f.disc(p,y+.856,q,.238,.036,snow,stone,16);
    f.disc(p,y+.875,q,.138,.024,champ,metal,12);
    f.panel(p,y+.913,q,.19,.064,.129,k%2?ice:ivory,wool,0,[0,a,0]);
    for(let s of B)f.panel(p+s*.304*v,y+.843,q-s*.304*u,.023,.017,.44,champ,metal,0,[0,a,0]);
    profile(f,p-.281*u+.39*v,y+.831,q-.281*v-.39*u,[[.063,0],[.009,.03],[.009,.12],[.076,.201],[.072,.274]],ice,glass,9);
    const U=x+2.073*u,V=z+2.073*v;
    f.panel(U,y+.456,V,.661,.142,.632,0x7b91ac,wool,0,[0,a,0]);
    f.panel(U+.264*u,y+.746,V+.264*v,.681,.591,.122,sterling,wool,0,[0,a,0]);
    for(let s of B)f.panel(U+s*.224*v,y+.203,V-s*.224*u,.093,.436,.487,champ,metal,0,[0,a,0]);
    box(U,V,.672,.679,y,y+1.021,'seat',a)
   }
   const left=x<0?1:-1;
   sit(x+left*2.82,y,z,'江宴入席',[x+left*1.799,y+1.282,z-.96],[x,y+.847,z])
  }
  for(let a of B){
   spray(a*16.45,y,7.616,2.471,true);
   for(let j=0;j<5;j++)lantern(a*2.107,y+6.04,j*3.717-7.393,.54,1.831+.373*cos(j))
  }
 }
 function nuptials(){
  const y=T0;
  mat(0,y,-.192,4.273,17.482,0x7495b7);
  for(let s of B){
   // Splayed pews and silk tulips form the processional aisle.
   for(let j=0;j<(s<0?5:6);j++){
    const x=s*(5.877+.289*j),z=-8.217+j*1.946;
    divan(x,y,z,6.484,1,ivory);
    spray(s*(2.26+.289*j),y,z,1.439,true);
    if(j%2===1)sit(s*(1.16+.289*j),y,z+.519,'来宾席 · 观礼',[x-s*2.473,y+1.318,z+.23],[0,y+2.123,6.97])
   }
   for(let j=0;j<5;j++){
    spray(s*14.431,y,j*3.989-8.91,2.71,j%2===1);
    lantern(s*13.691,y+9.72,j*3.979-8.79,.781,3.68+sin(j))
   }
   for(let k=0;k<9;k++)spray(s*(3.711+k*.829),y,7.724+.391*sin(k),1.296+.289*cos(k),true)
  }
  for(let j=0;j<3;j++){
   const r=3.182+j*.361;
   for(let k=0;k<43;k++){
    const pt=l=>{const a=PI*(l/43*1.142-.071);return [r*cos(a),y+1.129+1.416*r*sin(a),7.121+j*.44]};
    line(m,pt(k),pt(k+1),.101,j===1?warm:champ,j===1?lit:metal);
    if(!j||j===2)for(let a=0;a<3;a++){
     const [x,h,z]=pt(k+.23*a);blossom(x+.121*cos(a*4+k),h,z-.191+.094*a,.184,a===1?0xeab5aa:snow);
     line(f,[x,h,z],[x+.121*cos(a*4+k),h,z-.191+.094*a],.021,champ,metal)
    }
   }
   for(let s of B)box(s*r,7.121+j*.44,.32,.238,y,y+2.71,'post')
  }
  const petals=[0xfcb2b0,0x91c9ff,0xffd897].map((col,k)=>prop(0,y,6.17,b=>{
   for(let j=0;j<95;j++){
    const x=(R8.hash(j,k)-.5)*5.8,h=R8.hash(k+87,j)*4.7,z=(R8.hash(27,j)-.5)*3.87;
    b.face([x,h,z],[x+.089,h+.076,z-.034],[x+.198,h+.092,z+.066],[x+.087,h-.007,z+.086],col,wool)
   }
  }));
  petals.forEach(q=>q.visible=false);
  register(0,y,4.819,1.915,'花雨仪式 · 选择花色',()=>{
   let index=0,age=-1;
   const all=['粉樱','晴蓝','金桂'];
   const reveal=()=>Trips.status(all[index]+'花雨','左右换色 · 空格撒花 · F 留影 · E 返回');
   function pick(j){petals[index].visible=false;index=(j+3)%3;age=-1;reveal()}
   const s={kind:'riverPetals',title:'云翎仪式厅',buttons:[
    ['KeyA','上一个',()=>pick(index-1)],['KeyD','下一个',()=>pick(index+1)],['Space','撒花',()=>{age=0;s.done=true},'main'],
    ['KeyF','留影',()=>Trips.snapshot('翎光 · '+all[index])],['KeyE','返回',()=>Trips.leave()]],
    enter:reveal,tick(dt){
     if(age<0)return;age+=dt;
     const q=petals[index];q.visible=age<5.63;
     if(!q.visible){age=-1;return}
     q.position.set(.36*sin(age*2.43),y+max(.015,5.31-age*1.591),6.17);
     q.rotation.y=age*.21;q.scale.y=min(1,max(.012,1-(age-3.29)*.426))
    },lens(){const p=at(0,y+1.617,-1.113);Trips.camera(p.x,p.y,p.z,PI-lot.a+this.pan,.178+this.tilt,56)},
    free(){petals.forEach(q=>q.visible=false)}
   };Trips.begin(s)
  },'petals')
 }
 if(wedding){dinner();nuptials()}
 // Inlaid tidal relief and folded cornices give each room a different datum.
 if(hotel){
  const y=H[10],v=-3.498;
  f.panel(8,y+1.657,v,4.258,1.353,.169,ink,metal);
  function wave(k,l){return [6.021+k*3.951/33,y+1.339+.098*l+.176*sin(k*.334+.875*l),v+.103+l*.011]}
  for(let l=0;l<7;l++)for(let j=0;j<33;j++){
   let a=wave(j,l),b=wave(j+1,l);
   f.face(a,b,[b[0],b[1]+.083,b[2]],[a[0],a[1]+.083,a[2]],l===6?champ:l%2?sterling:sea,metal)
  }
  for(let s of B){
   const u=8+s*2.017;
   f.panel(u,y+.711,-2.91,.905,.107,.919,snow,stone);
   f.panel(u,y+.577,-2.511,.188,.033,.029,champ,metal);
   f.panel(u,y+.276,-2.511,.188,.033,.029,champ,metal);
   f.panel(u,y+.419,-2.511,.821,.008,.019,ink,metal);
   f.panel(u,y+1.25,-3.491,.374,.181,.061,champ,metal);
   for(let k=0;k<3;k++)f.panel(u+(k-1)*.094,y+1.251,-3.449,.063,.081,.026,ink,metal)
  }
  for(let j=0;j<14;j++){
   const t=2.641+.854*j;
   f.panel(t,y+3.776,-.634,.063,.078,5.911,sand,oak)
  }
  for(let s of B)for(let j=0;j<6;j++){
   const u=s*(2.996+j*.888),v=-.34;
   f.panel(u,H[1]-.459,v,.233,.163,14.841,ivory,stone);
   f.panel(u,H[1]-.551,v,.05,.028,14.818,warm,lit)
  }
  for(let j=0;j<5;j++)spray(-11.9+j*1.842,T0,6.914,1.862+.217*cos(2*j));
 }else if(spa){
  for(let k of [1,2,3,4])for(let j=0;j<9;j++){
   const x=1.746+j*1.161,y=H[k];
   f.panel(x,y+4.41,2.036,.137,.139,7.322,ivory,stone);
   f.panel(x,y+4.329,2.036,.044,.029,7.281,ice,lit)
  }
  for(let k of [1,5])for(let j=0;j<3;j++){
   const x=10.095,y=H[k],z=-.434+j*1.893;
   solid(f,x,y,z,1.507,.393,1.082,sand,oak,'seat');
   for(let a of B)f.pole([x-.496,y+.559,z+.226*a],[x+.479,y+.559,z+.226*a],.174,snow,wool,14)
  }
 }else{
  const y=H[1];
  for(let s of B)for(let j=0;j<9;j++){
   const z=-9.174+j*2.273;
   f.panel(s*9.358,y+5.954,z,15.311,.166,.117,champ,metal);
   f.panel(s*9.358,y+5.859,z,15.309,.031,.051,warm,lit)
  }
  for(let a of B)for(let j=0;j<8;j++){
   const x=a*2.177,z=-8.329+j*2.336;
   f.panel(x,y+.051,z,.071,.055,1.981,champ,metal);
   f.panel(x,T0+.058,z,.056,.039,2.014,champ,metal)
  }
 }
 // The facing edges of the car are seen from every floor. Inset the
 // relief work on the long return, leaving the lift mouth unobstructed.
 if(hotel){
  for(let side of B){
   const x=lx+side*1.987;
   for(let j=0;j<7;j++){
    const u=x+side*.014*j;
    const wave=n=>[u,1.788+.37*sin(.236*n+j*.46)+j*.187,door+.026+n*.094];
    for(let n=0;n<32;n++){
     const a=wave(n),b=wave(n+1);
     f.face(a,b,[u,b[1]+.069,b[2]],[u,a[1]+.069,a[2]],j%3?sterling:champ,metal)
    }
   }
   for(let j of [.116,.223,4.844,4.961]){
    f.panel(x,j,door+1.53,.047,.043,3.046,j<.2?warm:champ,j<.2?lit:metal)
   }
  }
 }else if(spa){
  for(let k of [1,2,3,4,5]){
   const h=k===5?3.573:4.431;
   for(let j=0;j<9;j++){
    let v=door+.246+.311*j;
    f.panel(lx+2.005,H[k]+h/2,v,.091,h,.138,j===4?champ:0x946443,oak);
    if(j%3===0)f.panel(lx+2.061,H[k]+h*.481,v,.028,h*.729,.048,ice,lit)
   }
  }
  for(let k of [1,5])for(let s of B){
   const x=4.331+s*4.396,y=H[k];
   f.panel(x,y+.454,2.991,.143,.107,4.148,champ,metal);
   for(let j=0;j<23;j++){
    const z=1.052+.176*j;
    f.panel(x,y+.266,z,.077,.351,.103,j%2?0x3e8bb9:0x69a4cf,metal);
    f.panel(x,y+.612,z,.077,.162,.103,j%2?0x69a4cf:0x3e8bb9,metal)
   }
  }
  for(let j=0;j<5;j++)spray(-2.54-j*1.751,T0,6.184,1.68+.21*sin(j));
 }else{
  for(let j=0;j<21;j++){
   const t=(j-10)*.108;
   f.panel(2.816+t*cos(-.571)+.532*sin(-.571),.49,-3.584-t*sin(-.571)+.532*cos(-.571),.021,.812,.034,champ,metal,0,[0,-.571,0])
  }
  for(let a of B){
   // Gathered fabric instead of repeating the wooden fins of the spa.
   for(let j=0;j<30;j++){
    const p=(k,u)=>[lx+a*(2.043+.089*(k%2)+.041*cos(k*.515)),u,door+.093+k*.095];
    const drop=k=>1.047+.633*cos(k*.211);
    f.face(p(j,6.224),p(j+1,6.224),p(j+1,drop(j+1)),p(j,drop(j)),j%2?0xf2e2d6:0xdbbbaa,wool);
    line(f,p(j,drop(j)),p(j+1,drop(j+1)),.034,champ,metal)
   }
   f.panel(a*1.29,5.322,-6.281+.239*a,.021,1.996,.021,champ,metal);
   // The long table windows carry a light, scalloped pelmet.
   for(let j=0;j<42;j++){
    const at=j=>[a*(.024+j*.29),H[1]+4.845+.316*cos(j*PI/7),-11.262+.173*(j%2)];
    let p=at(j),q=at(j+1);
    f.face(p,q,[q[0],T0-.387,q[2]],[p[0],T0-.387,p[2]],j%2?snow:0xe1c4b7,wool);
    line(f,p,q,.051,champ,metal)
   }
  }
 }
 soft.dispose();return info
}
