// Twinberry · placeable homes, shops and workshops. Everything below the root
// is local to the lot. Only the caller owns world collision and action records.
const Estate9=(()=>{
 'use strict';
 const {plain,brushed,luminous,softGlass,shadedGlass,ipe,oak,travertine,wool,group,model}=R8;
 const themes=[
  {wood:0xc09f7c,light:0xf5efe3,dark:0x554b40,stone:0xd4c9b9,accent:0x9a674f,soft:0xe1ba93,metal:0xb49874,leaf:0x537055,roof:0x976f5a},
  {wood:0xc2a88a,light:0xf5f3ed,dark:0x506067,stone:0xe5e1d7,accent:0x466673,soft:0xa2bbc2,metal:0xb2a188,leaf:0x497d6a,roof:0x7b8787},
  {wood:0xb39b7d,light:0xf0ede3,dark:0x475a51,stone:0xd4d2c2,accent:0x51715f,soft:0xb4c4a1,metal:0xb69776,leaf:0x78895e,roof:0x6d7b6b}
 ];
 const cream=0xffedd1,honey=0xffd088,sides=[-1,1],deck=.22;
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 const clean=(s,len=16)=>Array.from(String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,len).join('');
 const amount=x=>Number.isFinite(+x)?Math.max(0,+x):0;
 const names={house:'海岸小筑',shop:'双莓选物',factory:'双莓工坊'};
 const english={house:'ISLAND  HOUSE',shop:'ISLAND  GOODS',factory:'ISLAND  WORKS'};
 const labels={jam:'双莓果酱',berry:'双莓果酱',berryjam:'双莓果酱',strawberry:'草莓果酱',blueberry:'蓝莓果酱',tea:'海岛花茶',juice:'鲜榨果汁',honey:'山花蜜',craft:'手工艺品',gift:'手作礼盒',cup:'手作陶杯',pottery:'手作陶器',shell:'贝壳手作',souvenir:'海岛纪念品',wood:'木作小物',cake:'双莓甜点'};
 function productInfo(s){
  const id=clean(s.product?.id??s.product),key=id.toLowerCase().replace(/[ _-]/g,'');
  const name=clean(s.productName||s.product?.name||(Object.hasOwn(labels,key)&&labels[key])||id||'双莓果酱');
  const craft=/craft|gift|cup|clay|wood|shell|pottery|souvenir|ceramic|陶|工艺|手作|木|礼盒|瓷|饰|贝壳/i.test(id+name)||key==='art';
  return {id,name,craft}
 }
 function running(b,t){
  if(!b||b.done||b.ready||b.active===false)return false;
  const end=+(b.endAt??b.readyAt??b.finishAt??b.end);
  if(!(end>0))return true;
  return end>1e12?Date.now()<end:end>1e9?Date.now()*.001<end:t<end
 }
 // A single opaque atlas per building, including names and editable price cards.
 // Artwork and lettering only go through Canvas2D, never HTML or a URL.
 function lettering(parent,p){
  const cards=[];
  function sign(x,y,z,w,h,title,sub,yaw=0,mode='paper'){
   cards.push({x,y,z,w,h,title,sub,yaw,mode})
  }
  function finish(){
   if(!cards.length)return null;
   const W=768,pad=5,pts=[],uv=[],idx=[];
   let H=0;
   for(const a of cards){
    a.v=H+pad;a.rows=Math.round(Math.max(120,Math.min(360,(W-pad*2)*a.h/a.w)));
    H+=a.rows+pad*2
   }
   for(const {x,y,z,yaw,w,h,rows,v} of cards){
    const n=pts.length/3;
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     pts.push(x+cos(yaw)*w*i/2,y+h*j/2,z-sin(yaw)*w*i/2);
     uv.push(i<0?pad/W:1-pad/W,1-(j<0?v+rows:v)/H)
    }
    idx.push(n,n+1,n+2,n,n+2,n+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
   const tex=R8.canvasTexture(W,H,()=>{},'岛居 · 门楣与价签');
   tex.anisotropy=2;
   const ink=new T.MeshBasicMaterial({map:tex});
   ink.name='岛居 · 丝印';
   R8.draw(parent,g,ink,'门楣与价签',false);
   const ctx=tex.image.getContext('2d'),font='"PingFang SC","Microsoft YaHei",sans-serif';
   function paint(s){
    let dirty=false;
    for(const a of cards){
     const title=typeof a.title==='function'?a.title(s):a.title;
     const sub=typeof a.sub==='function'?a.sub(s):a.sub;
     if(a.oldTitle===title&&a.oldSub===sub)continue;
     a.oldTitle=title;a.oldSub=sub;dirty=true;
     const big=a.mode==='name',paper=a.mode==='paper',h=a.rows;
     const bg=paper?'#fff2d7':hex(big?p.dark:p.accent),fg=paper?hex(p.dark):'#fff4da',gold=paper?hex(p.accent):'#f1cf90';
     ctx.save();ctx.translate(0,a.v);
     ctx.fillStyle=bg;ctx.fillRect(0,-pad,W,h+pad*2);
     ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.strokeRect(16,10,W-32,h-20);
     let center=W/2;
     if(big){
      // Twin berries, one seed and two leaves, foiled on every lintel.
      center+=53;ctx.save();ctx.translate(101,h*.5);ctx.scale(h/190,h/190);
      for(const k of sides){
       ctx.beginPath();ctx.ellipse(21*k,10,26,31,k*.38,0,2*PI);
       ctx.fillStyle=k<0?'#dc7960':'#88b8ce';ctx.fill();
       ctx.beginPath();ctx.ellipse(k*17,-30,20,9,-k*.53,0,2*PI);ctx.fillStyle=gold;ctx.fill();
       ctx.beginPath();ctx.arc(k*21-5,1,5,0,2*PI);ctx.fillStyle=fg;ctx.fill()
      }
      ctx.restore()
     }
     ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle=fg;ctx.font='600 '+Math.round(h*(sub?.418:.536))+'px '+font;
     ctx.fillText(title,center,sub?h*.393:h*.52,big?536:690);
     if(sub){
      ctx.font='500 '+Math.round(h*(big?.176:.224))+'px Georgia,'+font;
      ctx.fillStyle=gold;ctx.fillText(sub,center,h*.756,big?560:685)
     }
     ctx.restore()
    }
    if(dirty)tex.needsUpdate=true
   }
   return {paint,dispose(){ink.dispose();tex.dispose()}}
  }
  return {sign,finish}
 }
 // One flat-shaded frustum per profile segment. All jars, vases and lamp
 // shades use the same model batch as their neighbouring furniture.
 function taper(m,x,y,z,r,R,h,color,mat=plain,n=12){
  const u=(a,b,t)=>[x+a*cos(t),y+b,z+a*sin(t)];
  for(let j=0;j<n;j++){
   const a=j*PI*2/n,b=(j+1)*PI*2/n;
   m.face(u(r,0,a),u(R,h,a),u(R,h,b),u(r,0,b),color,mat)
  }
 }
 function goods(m,x,y,z,s=1,type=0){
  if(type===1){
   taper(m,x,y,z,.072*s,.123*s,.15*s,0xc58258);
   taper(m,x,y+.15*s,z,.123*s,.056*s,.136*s,0x82adac);
   taper(m,x,y+.286*s,z,.056*s,.07*s,.068*s,cream);
   m.disc(x,y+.35*s,z,.058*s,.005*s,0x714c43,plain,12)
  }else{
   m.disc(x,y+.153*s,z,.114*s,.306*s,type===2?0x504477:0xab3245,plain,12);
   m.disc(x,y+.161*s,z,.116*s,.119*s,0xffebc7,plain,12);
   m.panel(x,y+.163*s,z+.116*s,.058*s,.059*s,.005*s,0xa65338,plain,0,[0,0,.785]);
   m.disc(x,y+.332*s,z,.12*s,.056*s,0xd9a34d,plain,12)
  }
 }
 // A small physical sample, drawn into the host shelf's batch. All items
 // use the same finish so a complete legacy shop can instance a single SKU.
 // Sales, stock counts and pricing remain exclusively with the lot owner.
 function merchandise(m,x,y,z,s,id){
  const box=(a,h,b,w,H,d,t,r)=>m.panel(x+s*a,y+s*h,z+s*b,w*s,H*s,d*s,t,plain,0,r);
  const jar=(a,h,b,r,H,t,n=12)=>m.disc(x+s*a,y+s*h,z+s*b,r*s,H*s,t,plain,n);
  const rim=(a,h,b,r,R,H,t,n=12)=>taper(m,x+a*s,y+h*s,z+b*s,r*s,R*s,H*s,t,plain,n);
  const gold=0xbb9355,teal=0x426b66,white=0xefe9dd;
  const icon=(v,h,t)=>box(0,h,v,.042,.042,.006,t,[0,0,.785]);
  switch(id){
   case 'jam':case 'berryjam':case 'craft':return goods(m,x,y,z,s,id==='craft'?1:0);
   case 'lamp':
    jar(0,.029,0,.122,.058,teal);jar(0,.074,0,.092,.035,gold);
    rim(0,.091,0,.104,.136,.128,0xf6deb2);rim(0,.219,0,.136,.082,.076,0xffecd2);
    jar(0,.303,0,.085,.024,gold);jar(0,.324,0,.019,.022,teal);break;
   case 'soap':
    for(let j=0;j<2;j++){
     box(0,.046+j*.093,0,.239,.092,.159,j?0xccdac6:0xb5d0da);
     box(.021,.046+j*.093,0,.091,.095,.163,white);icon(.083,.046+j*.093,teal)
    }break;
   case 'tea':case 'salt':
    jar(0,.129,0,.103,.258,id==='tea'?0x496b52:0x6e97aa,14);
    jar(0,.265,0,.108,.028,gold,14);box(0,.143,.105,.111,.144,.007,white);icon(.111,.153,gold);break;
   case 'milk':case 'juice':case 'water':case 'oil':case 'coffee':{
    const c={milk:white,juice:0xd68f44,water:0x96bccb,oil:0xe2bd72,coffee:0x824f36}[id];
    jar(0,.107,0,.078,.214,c);rim(0,.214,0,.078,.038,.049,c);
    jar(0,.287,0,.038,.053,c);jar(0,.317,0,.045,.035,teal);
    jar(0,.115,0,.079,.079,white);icon(.081,.114,gold);break
   }
   case 'breeze':case 'orchid':case 'grove':case 'towel':case 'socks':
    for(let j=0;j<3;j++){
     box(0,.034+.071*j,0,.259,.066,.214,j===1?white:id==='orchid'?0xba7974:id==='grove'?0x668579:0x85a7be);
     box(.063,.035+.071*j,0,.051,.072,.219,0xd9cbac)
    }break;
   case 'cake':case 'berry':case 'bread':case 'loaf':case 'bun':
    jar(0,.021,0,.14,.042,0xdfd0ad,14);
    if(id==='cake'){
     jar(0,.098,0,.104,.113,0xd49975);jar(0,.162,0,.112,.035,white);
     for(let j=0;j<4;j++)jar(.069*cos(j*1.57),.198,.069*sin(j*1.57),.026,.044,0xb63947,7)
    }else{
     const n=id==='berry'?7:3;
     for(let i=0;i<n;i++){
      const u=.069*cos(i*2.399),v=.069*sin(i*2.399);
      rim(u,.042,v,.04,.058,.064,id==='berry'?0xb54250:0xbb7738,8);
      rim(u,.106,v,.058,.018,.044,id==='berry'?(i%2?0x574378:0xce4555):0xd9a450,8)
     }
    }break;
   case 'shell':
    box(0,.015,0,.235,.03,.164,teal);box(0,.162,-.036,.219,.277,.037,white,[-.16,0,0]);
    for(const a of sides)box(.041*a,.208,-.014,.006,.18,.006,gold,[-.16,0,-.425*a]);
    for(let i=-2;i<=2;i++)box(.022*i,.103,.007,.023,.092,.021,0xca946e,[0,0,-i*.241]);break;
   case 'flowers':
    rim(0,.002,0,.057,.129,.198,0xc2aa83);jar(0,.076,0,.096,.043,white);
    for(let i=0;i<6;i++)rim(.083*sin(i*2.4),.189,.083*cos(i*2.4),.027,.052,.084,i%3===1?0xdc927e:0x8ea176,6);
    break;
   case 'sun':
    jar(0,.029,0,.141,.038,0xdaba87,16);rim(0,.038,0,.096,.081,.111,0xe1c58f);
    jar(0,.061,0,.099,.036,teal);jar(0,.147,0,.082,.01,0xe1c58f);break;
   case 'lens':
    box(0,.094,0,.251,.167,.091,0x394344);box(.041,.186,0,.097,.038,.075,0x797e78);
    for(let j=0;j<3;j++)m.pole([x,y+.093*s,z+s*(.04+j*.036)],[x,y+.093*s,z+s*(.076+j*.036)],
     (.07-.007*j)*s,[0x838789,0x313939,0x324f65][j],plain,12);break;
   case 'goggles':
    box(0,.044,0,.27,.089,.155,0x6a918e);
    for(const a of sides){box(.061*a,.063,.08,.117,.072,.03,teal);box(.061*a,.063,.1,.09,.052,.017,0x87b5c9)}break;
   case 'glass':
    for(let i=-1;i<=1;i++){
     jar(.079*i,.087,0,.037,.174,0x739695,8);rim(.079*i,.174,0,.037,.021,.041,0x9bbabb,8);
     jar(.079*i,.234,0,.019,.039,0x91b9ae,8)
    }break;
   case 'wood':
    for(let j=0;j<3;j++)box(0,.031+j*.061,0,.244,.058,.151,j===1?0xb98c5e:0xd5b28a);
    for(const a of sides)box(.079*a,.095,0,.02,.191,.164,0x645343);break;
   case 'meal':case 'fish':
    box(0,.046,0,.254,.09,.161,0xb99871);box(0,.102,0,.266,.027,.173,white);
    box(.021,.059,0,.073,.12,.182,id==='fish'?0x3e7786:0x6b9058);break;
   case 'sunscreen':
    for(let j=0;j<2;j++){
     const u=.064*(2*j-1);
     jar(u,.019,0,.043,.032,gold);rim(u,.036,0,.045,.053,.173,j?white:0xf5cc76);
     jar(u,.214,0,.052,.023,white)
    }break;
   case 'kit':
    box(0,.082,0,.237,.164,.123,0x8e9e71);box(0,.113,.062,.22,.043,.031,teal);
    box(0,.183,0,.09,.037,.024,0x6c604b);break;
   case 'postcard':
    box(0,.037,0,.247,.074,.138,0xb29872);box(0,.119,0,.224,.167,.024,white,[-.21,0,0]);
    box(0,.124,.015,.199,.139,.008,0x80a3ae,[-.21,0,0]);break;
   default:
    box(0,.121,0,.241,.242,.181,0xb49979);box(-.044,.121,0,.032,.245,.187,teal);
    box(.043,.153,.093,.1,.066,.009,white);box(.041,.169,.099,.066,.012,.006,gold)
  }
 }
 function sprig(m,x,y,z,s,p,seed=0){
  for(let i=0;i<11;i++){
   const a=i*2.4+seed,h=(.27+(i%4)*.114)*s,r=(.45-(i%4)*.065)*s,dx=cos(a),dz=sin(a),w=.094*s;
   const tip=[x+dx*r,y+h*.84,z+dz*r],base=[x,y,z],spine=[x+dx*r*.53,y+h*.812,z+dz*r*.53];
   const edge=k=>[x+dx*r*.52+k*w*dz,y+h*.72,z+dz*r*.52-k*w*dx];
   const col=[p.leaf,0x669052,0x90a760,0x466d49][i%4];
   m.face(base,edge(1),tip,spine,col);
   m.face(base,spine,tip,edge(-1),i%2?0x547b47:p.leaf)
  }
 }
 function plant(m,x,y,z,s=1,p=themes[2]){
  taper(m,x,y,z,.185*s,.257*s,.425*s,p.stone,travertine);
  m.disc(x,y+.412*s,z,.265*s,.067*s,p.light,travertine,12);
  m.disc(x,y+.449*s,z,.229*s,.016*s,0x4c3927,plain,12);
  sprig(m,x,y+.445*s,z,s,p);sprig(m,x,y+.47*s,z,s*1.38,p,2)
 }
 // Ground contact and warm light are baked in local metres. Two channels
 // feed a single quad, so a new home adds no scene lights or shader variants.
 function floorLight(parent,A,B,boxes,lamps){
  const w=2*A,d=4.68-B,N=128,pixels=new Uint8Array(N*N*4);
  function stamp(cx,cz,rx,rz,r,channel,strength){
   const x0=Math.max(0,Math.floor((cx-rx-r+A)*N/w)),x1=Math.min(N,Math.ceil((cx+rx+r+A)*N/w));
   const z0=Math.max(0,Math.floor((cz-rz-r-B)*N/d)),z1=Math.min(N,Math.ceil((cz+rz+r-B)*N/d));
   for(let j=z0;j<z1;j++){
    const dz=Math.max(0,Math.abs(B+d*(j+.5)/N-cz)-rz);
    for(let i=x0;i<x1;i++){
     const dx=Math.max(0,Math.abs(w*(i+.5)/N-A-cx)-rx),t=Math.max(0,1-(dx*dx+dz*dz)/(r*r));
     const k=(j*N+i)*4+channel;
     pixels[k]=Math.max(pixels[k],Math.round(255*strength*t*t*t))
    }
   }
  }
  for(const [x,z,b,h,,bottom,top,kind] of boxes){
   if(kind==='slab'||bottom>deck+.1||top<deck+.08)continue;
   stamp(x,z,.465*b,.465*h,kind==='wall'?.793:.541,0,kind==='glass'?.35:.91)
  }
  for(const [x,z,r] of lamps)stamp(x,z,0,0,r,1,.88);
  for(const s of sides)stamp(s*(A-.693),(4.425+B)/2,0,(3-B)/2,2.49,1,.48);
  stamp(0,4.105,1.207,0,3.364,1,.99);
  const map=new T.DataTexture(pixels,N,N);
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const mat=new T.ShaderMaterial({
   name:'岛居 · 地面灯影',transparent:true,depthWrite:false,
   uniforms:{floorField:{value:map},dusk:nightMix},
   vertexShader:`varying vec2 st;
    void main(){
     st=vec2(uv.x,1.-uv.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`varying vec2 st;
    uniform sampler2D floorField;
    uniform float dusk;
    void main(){
     vec2 f=texture2D(floorField,st).rg;
     float occlusion=.368*f.x,glow=.33*f.y*dusk*(1.-f.x*.86);
     float alpha=glow+occlusion;
     vec3 ink=mix(vec3(.018,.008,.005),vec3(1.,.517,.182),glow/max(alpha,.001));
     gl_FragColor=vec4(ink,alpha);
     #include <colorspace_fragment>
    }`
  });
  const o=R8.draw(parent,new T.PlaneGeometry(w,d),mat,mat.name,false);
  o.rotation.x=-PI/2;o.position.set(0,.003,(B+4.68)/2);o.renderOrder=-2;
  return ()=>{mat.dispose();map.dispose()}
 }
 // Fixed glazing is shared by every rebuild of one lot. The standalone
 // editor has its own camera, lights and coordinates, independent of the island.
 function outer(parent){
  const volume=parent.userData?.frontage9;
  return volume&&typeof Veranda10!=='undefined'?Veranda10.glass(softGlass,volume):softGlass
 }
 // A pair of moving, framed sidelights per opening. For the 2 m editor
 // module the tracks nest within each jamb, so even adjacent doors have
 // disjoint swept volumes. The wider shop portals park against fixed glass.
 // All leaves on a lot share instance pools, including upper and side doors.
 function thresholds(parent,specs,outerPane){
  if(!specs.length)return null;
  const pools=new Map(),mx=new T.Matrix4(),shade=new T.Color();
  const metal=0x555952,bronze=0xac9373;
  for(const g of specs){
   const {x,z,nx,nz,h,w,y,wide,wood,inside}=g;
   g.parts=[];g.open=0;g.hold=0;
   const n=wide?1:5,span=w/n;
   const unit=(s,i,u,Y,v,W,H,D,tint,material,plane=false)=>{
    if(!pools.has(material))pools.set(material,{plane,n:0});
    const pool=pools.get(material),j=pool.n++;
    // The leading stile and handle travel with the first panel.
    const start=u*s,travel=s*((wide?w+.079:w+.002)-i*span);
    g.parts.push({pool,j,start,travel,Y:y+Y,v,W,H,D,tint})
   };
   for(let s of sides)for(let i=0;i<n;i++){
    const u=span*(i+.5),v=wide?.157:(i-2)*.021;
    if(wood){
     unit(s,i,u,h*.5,v,span-.003,h-.094,.018,i%2?0xb99271:0xc59f7d,oak)
    }else{
     unit(s,i,u,h*.5,v,span+.0002,h-.104,.004,inside?0xc0d0d0:0xb0c7cf,inside?softGlass:outerPane,true)
    }
    for(const Y of [.049,h-.051])unit(s,i,u,Y,v,span-.0005,.066,wide?.051:.019,metal,brushed);
    if(!wood)unit(s,i,u,1.036,v+.004,span-.012,.013,.006,0xece8d6,plain);
    if(i===0){
     unit(s,i,.026,h*.5,v,.046,h-.048,wide?.062:.019,metal,brushed);
     for(let k of sides){
      const off=wide?.061:.031;
      unit(s,i,.093,1.184,v+off*k,.021,wide?.661:.395,.021,bronze,brushed);
      for(let t of sides)unit(s,i,.093,1.184+t*(wide?.274:.164),v+off*.5*k,.024,.023,off,bronze,brushed)
     }
    }
   }
  }
  for(const [mat,b] of pools){
   const geo=b.plane?new T.PlaneGeometry(1,1):new T.BoxGeometry(1,1,1);
   const col=new Float32Array(geo.attributes.position.count*3);col.fill(1);
   geo.setAttribute('color',new T.BufferAttribute(col,3));
   const mesh=b.mesh=new T.InstancedMesh(geo,mat,b.n);
   mesh.name=b.plane?'自动移门 · 夹层玻璃':'自动移门 · '+mat.name;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.receiveShadow=true;
   // The sweep never leaves the lot. Computing this from the *closed*
   // transforms would cull open panels at an edge of the view.
   mesh.boundingSphere=new T.Sphere(new V(0,5,0),21);parent.add(mesh)
  }
  function move(g,t,first=false){
   const a=t*t*(3-2*t),{x,z,nx,nz}=g;
   for(const p of g.parts){
    const {mesh}=p.pool,u=p.start+a*p.travel;
    mx.set(nz*p.W,0,nx*p.D,x+nz*u+nx*p.v,
       0,p.H,0,p.Y,-nx*p.W,0,nz*p.D,z-nx*u+nz*p.v,0,0,0,1);
    mesh.setMatrixAt(p.j,mx);
    if(first)mesh.setColorAt(p.j,shade.setHex(p.tint));
    p.pool.dirty=true
   }
  }
  for(const g of specs)move(g,0,true);
  const near=(g,p)=>{
   if(!p||Math.abs(p.y-g.y)>1.23)return false;
   const x=p.x-g.x,z=p.z-g.z;
   return Math.abs(x*g.nz-z*g.nx)<g.w+.683?Math.abs(x*g.nx+z*g.nz):false
  };
  const grid=new Map(),cell=(x,z)=>Math.floor(x/4)*32+Math.floor(z/4);
  for(const g of specs){
   const key=cell(g.x,g.z);if(!grid.has(key))grid.set(key,[]);
   grid.get(key).push(g)
  }
  const active=new Set();
  function find(p){
   if(!p||Math.abs(p.x)>16||Math.abs(p.z)>16)return;
   const key=cell(p.x,p.z);
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const local=grid.get(key+a*32+b);if(!local)continue;
    for(const g of local){
     const r=near(g,p);
     if(r===false||r>=2.881)continue;
     active.add(g);g.hold=.394;
     // Fast approaches and teleports must clear the opening immediately.
     g.minimum=Math.max(g.minimum||0,Math.min(1,(2.295-r)/1.604))
    }
   }
  }
  function tick(dt,p,peer,npc){
   find(p);find(peer);find(npc);
   if(!active.size)return;
   const d=Math.min(.12,Math.max(0,dt||0));
   for(const g of active){
    const t=g.hold>0?Math.max(g.minimum||0,Math.min(1,g.open+d*3.64)):Math.max(0,g.open-d*1.911);
    g.minimum=0;g.hold=Math.max(0,g.hold-d);
    if(t!==g.open){move(g,t);g.open=t}
    if(!t&&!g.hold)active.delete(g)
   }
   for(const b of pools.values())if(b.dirty){b.mesh.instanceMatrix.needsUpdate=true;b.dirty=false}
  }
  return {tick,specs,active}
 }
 function make(parent,plot,preview=false){
  const kind=Object.hasOwn(names,plot.kind)?plot.kind:'house',style=Math.max(0,Math.min(2,plot.style|0));
  const level=Math.max(1,Math.min(3,plot.level|0)),p=themes[style],factory=kind==='factory',shop=kind==='shop';
  const A=factory?9.5:7.7,B=factory?-9:-8.45,H=factory?5.35:4.1;
  const root=group('双莓岛 · '+names[kind]+(preview?' · 预览':''),parent);
  const base=group('完成面',root,0,deck,0);
  // LOD belongs to this object. No global detail/tick array ever holds a lot.
  function layer(name,range,fallback){
   const o=new T.Group();o.name=name;
   if(preview){base.add(o);return o}
   const lod=new T.LOD();lod.name=name+' · 距离';
   const other=fallback||new T.Group();other.visible=false;
   lod.addLevel(o,0);lod.addLevel(other,range,.075);base.add(lod);
   return o
  }
  const far=new T.Group();far.name='远景轮廓';
  const rooms=new T.Group();rooms.name='隔窗陈设';
  const shell=layer('外墙与屋顶',103,far),middle=layer('室内与庭院',58,rooms),near=layer('五金与陈列',32);
  if(!preview)middle.parent.addLevel(new T.Group(),103,.075);
  const a=model(shell,!preview),m=model(middle,false),f=model(near,false),low=model(far,!preview);
  const {sign,finish}=lettering(middle,p),boxes=[],actions=[],motion=[],lamps=[];
  const entry={x:0,y:0,z:11,yaw:0,pitch:.04};
  function hit(x,z,w,d,top,kind='seat',bottom=0,angle=0){
   boxes.push([x,z,w,d,angle,bottom+deck,top+deck,kind])
  }
  function act(x,z,key,label,range=2.1){if(!preview)actions.push({x,y:deck,z,key,label,range})}
  function move(name,x,y,z,build,animate,line=0){
   const g=group(name,middle,x,y,z),b=model(g,false);build(b);b.end();motion.push({g,animate,line})
  }
  function pendant(x,z,bottom,r){
   lamps.push([x,z,1.96+3.9*r]);
   const h=r*.98,y=bottom+h;
   m.pole([x,y,z],[x,H,z],.016,p.dark,brushed,6);
   m.disc(x,H-.04,z,.103,.08,p.dark,brushed,10);
   m.disc(x,y+.034,z,r*.21,.15,p.metal,brushed,12);
   taper(m,x,bottom,z,r,r*.29,h,style===1?p.dark:p.wood,style===1?brushed:oak,18);
   m.disc(x,bottom,z,r,.024,p.metal,brushed,18);
   m.disc(x,bottom-.015,z,r*.86,.011,cream,luminous,18);
   m.bulb(x,bottom-.029,z,.081,.065,.081,honey,luminous)
  }
  function art(x,y,z,w,h){
   m.panel(x,y,z,w+.088,h+.088,.063,p.metal,brushed);
   m.panel(x,y,z+.04,w,h,.025,0xf4e4c8);
   m.pole([x+w*.183,y+h*.15,z+.055],[x+w*.183,y+h*.15,z+.06],.184*h,0xdb744b,plain,32);
   for(let i=0;i<3;i++){
    const foot=y-h*.46,d=z+.064+i*.004;
    const ridge=t=>[x+t*w*.962,y+h*(.099*sin(t*6+2*i)+.049*cos(t*13+i)-.127*i),d];
    for(let j=0;j<24;j++){
     const l=ridge(j/24-.5),r=ridge((j+1)/24-.5);
     m.face([l[0],foot,d],[r[0],foot,d],r,l,[0xb5be9f,p.leaf,p.dark][i])
    }
   }
  }
  const c={a,m,f,low,hit,act,sign,move,goods,pendant,exterior:outer(parent),plant:(b,x,y,z,s)=>plant(b,x,y,z,s,p),art,
           p,level,style,A,B,H,kind,factory,shop,preview};
  envelope(c);garden(c);
  // A quote and a completed building share the same rooms, doors and
  // stock. Contact records are private until the host mounts the lot.
  if(factory)mill(c);else if(shop)market(c);else home(c);
  if(!preview){
   interiorAtRange(c,rooms);
   if(c.treeSeat)actions.push({...c.treeSeat,y:0,key:'sit',label:'在桔树下坐坐',range:1.249})
  }
  const gates=thresholds(shell,[{x:0,z:4.8,y:0,nx:0,nz:1,w:1.451,h:factory?3.91:3.14,wide:true}],c.exterior);
  a.end();m.end();f.end();if(!preview)low.end();
  const signs=finish(),releaseFloor=floorLight(middle,A,B,boxes,lamps);
  if(!preview&&ren.shadowMap)ren.shadowMap.needsUpdate=true;
  const elapsed=[0,0];
  let dead=false,lastT,current=plot,lastLine=-1;
  let oldName,oldId,oldLabel,oldPrice,oldStock,oldActive,info;
  function update(t,next=current){
   if(dead)return;
   current=next||current;
   if(!Number.isFinite(t))t=lastT??0;
   const active=factory&&running(current.batch,t);
   const id=current.displayItem9??current.product?.id??current.product,label=current.productName||current.product?.name;
   if(!info||oldName!==current.name||oldId!==id||oldLabel!==label||oldPrice!==current.price||oldStock!==current.stock||oldActive!==active){
    oldName=current.name;oldId=id;oldLabel=label;oldPrice=current.price;oldStock=current.stock;oldActive=active;
    info=productInfo(current);
    const stock=Math.floor(amount(current.stock));
    signs?.paint({...info,owner:clean(current.name,14)||names[kind],price:amount(current.price),stock,active});
    c.restock?.(stock,id||'jam')
   }
   const lineNow=active?+info.craft:-1;
   if(active&&lastLine===lineNow&&lastT!==undefined)elapsed[lineNow]+=Math.max(0,t-lastT);
   lastT=t;lastLine=lineNow;
   if(middle.visible)for(const {g,animate,line} of motion)animate(g,elapsed[line],line===lineNow);
  }
  function dispose(){
   if(dead)return;dead=true;root.removeFromParent();
   const unique=new Set();
   root.traverse(o=>{if(o.geometry)unique.add(o.geometry);if(o.isInstancedMesh)o.dispose()});
   for(const g of unique)g.dispose();
   signs?.dispose();releaseFloor?.();motion.length=0;root.clear();
   if(!preview&&ren.shadowMap)ren.shadowMap.needsUpdate=true
  }
  update(0);
  // The host may start its first frame at any point in the V8 clock.
  lastT=undefined;
  return {root,boxes:preview?[]:boxes,entry,actions,update,dispose,gates}
 }
 // Front at z=4.8. Wall thickness is outside the clear interior envelope.
 function envelope(c){
  const {a,m,f,low,p,kind,shop,factory,style,level,preview,A,B,H,hit,sign}=c;
  const back=B-.26,front=4.8,z=(6.36+back)/2,d=6.36-back,w=2*A+.82,W=A+.14;
  const jamb=style===0?0x695a4a:p.dark,skin=style===0?0xe1d3bd:p.light,finish=travertine;
  const lintel=factory?3.91:3.14;
  a.panel(0,-.133,z,w,.174,d,p.stone,travertine);
  a.panel(0,-.043,z,w-.038,.086,d-.038,style===0?0xd7ae81:0xe5dacc,style===0?oak:travertine);
  hit(0,z,w,d,0,'slab',-deck);
  // The canopy and plinth are separate so a body can stand on the roof or below it.
  a.panel(0,H+.114,z-.12,w+.34,.228,d-.1,p.light,travertine);
  hit(0,z-.12,w+.34,d-.1,H+.228,'slab',H);
  a.panel(0,H/2,B-.13,2*W+.24,H,.26,skin,finish);
  hit(0,B-.13,2*W+.24,.26,H,'wall');
  for(const side of sides){
   const x=W*side,width=W-1.55,mid=side*(W+1.55)/2;
   a.panel(x,H*.5,(B-3)/2,.28,H,-3-B,skin,finish);
   hit(x,(B-3)/2,.28,-3-B,H,'wall');
   a.face([x,0,-3],[x,0,4.9],[x,H,4.9],[x,H,-3],0xabc5d0,c.exterior);
   a.panel(x,.182,.95,.244,.364,7.9,0xcec8ba,travertine);
   a.panel(x,H-.174,.95,.302,.348,7.9,0xe7e1d6,travertine);
   for(let j of [1,3]){
    const u=x+.103*side,v=-3+j*1.95;
    a.panel(u,H*.5,v,.254,H,.417,0xe7e1d5,travertine);
    m.panel(u+.139*side,H*.5,v,.057,H-.311,.211,p.wood,oak)
   }
   hit(x,.95,.12,7.9,H,'glass');
   for(let j=0;j<=4;j++)a.panel(x,H/2,-3+j*1.95,.223,H,.107,jamb,brushed);
   for(const y of [.084,H-.124])a.panel(x,y,.95,.255,.168,7.91,jamb,brushed);
   const outside=W*side,inner=1.55*side;
   a.face([inner,.109,front],[outside,.109,front],[outside,lintel,front],[inner,lintel,front],0xacc5d0,c.exterior);
   a.panel(mid,.114,front,width,.226,.267,p.stone,travertine);
   a.panel(mid,H-.101,front+.113,width,.179,.208,p.stone,travertine);
   a.panel(mid,H-.049,5.598,width,.064,1.268,0xc2a68a,oak);
   a.panel(mid,H-.124,6.131,width,.102,.143,p.dark,brushed);
   a.panel(mid,H-.098,6.024,width-.213,.027,.043,honey,luminous);
   m.panel(mid,.235,front+.018,width,.061,.298,0xbaafa0,travertine);
   a.panel(mid,(H+lintel)*.5,front,width,H-lintel,.27,skin,finish);
   hit(mid,front,width,.18,H,'glass');
   hit(side*1.55,front,.18,.235,lintel,'wall');
   const bays=factory?4:3;
   for(let i=0;i<=bays;i++){
    const u=side*(1.55+i*width/bays);
    a.panel(u,lintel*.5,front,i===0?.18:i===bays?.29:.082,lintel,.235,jamb,brushed);
    if(i===0){
     a.panel(u+side*.12,lintel*.5,front+.124,.055,lintel,.047,p.metal,brushed);
     a.panel(u+side*.12,lintel*.5,front+.15,.016,lintel-.1,.023,honey,luminous)
    }
   }
   for(const y of [.059,lintel-.056])a.panel(mid,y,front,width,.115,.192,jamb,brushed);
   // Tracks end on the fixed jambs. A recessed bronze sill receives
   // the leading stile without a raised obstruction across the floor.
   if(side<0){
    a.panel(0,.012,front+.151,6.026,.022,.126,0x8f8272,brushed);
   for(const track of [.105,.187])m.panel(0,.025,front+track,6.022,.006,.012,p.dark,brushed);
   a.panel(0,lintel-.017,front+.155,6.098,.098,.124,p.dark,brushed);
   }
   // A deep side frame, two solid end piers and a service grille on the rear.
   for(const v of [B+.081,4.75]){
    a.panel(side*(W+.119),H/2,v,.32,H,.435,skin,finish);
    m.panel(side*(W+.123),.169,v,.351,.338,.456,0xc0b8a9,travertine);
    m.panel(side*(W+.123),H-.151,v,.371,.245,.482,0xb6a186,oak);
    hit(side*(W+.119),v,.32,.435,H,'wall')
   }
   for(let j=0;j<7;j++){
    a.panel(side*(W+.188),H*.5,-3.19-j*.283,.132,H,.09,p.wood,oak,0,[0,side*.316,0])
   }
   a.panel(side*.58*A,H*.703,back-.035,A*.587,H*.309,.093,jamb);
   for(let j=0;j<7;j++)a.panel(side*.58*A,H*(.577+j*.042),back-.114,A*.602,.066,.145,p.wood,oak);
   if(shop)awning(c,mid,width-.08,side,lintel);
   else{
    const n=factory?4:style===1?3:6;
    for(let j=0;j<n;j++){
     const xs=side*(W-.165-j*.207);
     a.panel(xs,lintel*.5,5.04,.108,lintel,.29,p.wood,oak,0,[0,side*.267,0])
    }
    if(!factory){
     for(let j=0;j<12;j++){
      const v=side*(W-.312-j*.086);
      m.panel(v,1.985,4.477+.056*sin(j*2.48),.106,3.903,.049,j%2?0xe9d6ba:p.light,wool,0,[0,.375*cos(j*2.48),0])
     }
    }
   }
   for(const v of [2.37,5.64]){
    a.panel(side*v,H-.054,5.641,.76,.082,.117,honey,luminous)
   }
   a.panel(mid,H-.014,4.374,width-.3,.027,.085,cream,luminous);
   {
    // Low-profile tracks and a narrow light wash along the ceiling reveal.
    const tx=side*(A-.633);
    m.panel(tx,H-.042,(B+4.325)/2,.095,.071,4.325-B,p.dark,brushed);
    for(let i=0;i<6;i++){
     const tz=B+.84+i*2.21;
     m.disc(tx,H-.133,tz,.09,.14,p.dark,brushed,10);
     m.disc(tx,H-.21,tz,.074,.018,cream,luminous,10)
    }
    m.panel(side*(A-.05),.068,(B-3)/2,.093,.136,-B-3,p.dark,oak);
    for(let j=0;j<4;j++)m.panel(side*(1.06+.162*j),H-.058,z-.27,.075,.104,d-1.23,p.wood,oak)
   }
  }
  // Main sign reads over the two parked glass doors. A canopy shelters the threshold.
  a.panel(0,(H+lintel)/2,front,3.11,H-lintel,.26,skin,finish);
  hit(0,front,3.1,.31,H,'wall',lintel);
  a.panel(0,lintel+.027,front,3.36,.147,.415,jamb,brushed);
  a.panel(0,lintel+.109,5.679,4.278,.151,1.721,jamb,brushed);
  a.panel(0,lintel+.025,6.33,4.097,.028,.064,cream,luminous);
  hit(0,5.69,4.28,1.72,lintel+.184,'slab',lintel+.03);
  const sy=lintel+.615,sw=shop||factory?5.307:4.491,sh=factory?1.143:.932;
  a.panel(0,sy,6.439,sw+.125,sh+.125,.172,p.metal,brushed);
  a.panel(0,sy,6.54,sw+.046,sh+.046,.049,p.dark,plain);
  sign(0,sy,6.569,sw,sh,s=>s.owner,english[kind]+'    /    0'+level,0,'name');
  m.panel(0,.006,4.118,2.811,.012,1.053,p.accent,wool);
  for(const side of sides)m.panel(0,.015,4.118+.39*side,2.765,.004,.024,p.soft,wool);
  if(!preview){
   low.panel(0,-.11,z,w,.22,d,p.stone);
   low.panel(0,H*.5,(back+front)/2,2*W,H,front-back,skin);
   low.panel(0,lintel*.486,4.81,2*W-.25,lintel*.971,.14,0x486568);
   low.panel(0,H+.114,z-.12,w+.34,.228,d-.1,p.light);
   low.panel(0,sy,6.47,sw,sh,.18,p.dark)
  }
  roof(c,z,d)
 }
 function awning(c,x,w,side,lintel){
  const {a,low,preview,p,style,hit}=c,tip=6.793,h=lintel-.272,angle=.364;
  const stripes=style===1?9:13;
  for(let j=0;j<stripes;j++){
   const shade=j%2===0?p.accent:p.light,u=x+w*((j+.5)/stripes-.5),b=w/stripes;
   a.panel(u,h+.339,tip-.913,b+.002,.072,1.99,shade,wool,0,[angle,0,0]);
   a.panel(u,h-.125,tip,b,.29,.059,shade,wool);
   a.panel(u,h-.272,tip,b,.039,.065,p.metal,brushed)
  }
  for(const k of sides){
   const u=x+k*(w*.5-.084);
   a.pole([u,h-.415,4.96],[u,h,tip],.036,p.metal,brushed,8);
   a.pole([u,h+.72,4.96],[u,h,tip],.038,p.dark,brushed,8)
  }
  hit(x,5.88,w,1.89,h+.74,'wall',h-.29);
  if(!preview)low.panel(x,h+.339,tip-.913,w,.156,1.99,p.accent,plain,0,[angle,0,0])
 }
 function roof(c,z,d){
  const {a,low,m,p,A,B,H,style,level,factory,shop,preview,hit}=c;
  const y=H+.228,e=A+.49,depth=d-.038,zc=z-.09,front=zc+depth/2,back=zc-depth/2;
  // The roof sections share cut lines with the clerestories and raised seams.
  function pitch(l,h1,r,h2,color,glazed=false){
   const dx=r-l,dy=h2-h1,slope=dy/dx,angle=Math.atan(slope),rot=[0,0,angle];
   const cap=Math.min(.517,.17/Math.max(.01,Math.abs(slope)));
   const left=l-(Math.abs(l+e)<.0001?cap:0),right=r+(Math.abs(r-e)<.0001?cap:0);
   const span=right-left,L=Math.hypot(span,slope*span),x=(left+right)*.5,h=h1+slope*(x-l);
   const frontLip=front+.343,rearLip=back-.549,length=frontLip-rearLip,center=(frontLip+rearLip)*.5;
   const lit=glazed&&style!==0;
   // A ventilated soffit below the rain screen, with a recessed drip
   // channel. The ridge and the eaves follow the same rafter pitch.
   a.panel(x,h+.041,center,L+.034,.201,length,0xcab196,oak,0,rot);
   a.panel(x,h+.138,center,L+.048,.052,length+.058,glazed?0x819a9f:color,plain,0,rot);
   for(const k of sides){
    const end=k>0?frontLip:rearLip;
    a.panel(x,h+.036,end,L+.063,.241,.113,0xe4ded0,travertine,0,rot);
    a.panel(x,h+.152,end+k*.027,L+.091,.04,.128,0x8f8370,brushed,0,rot);
    a.panel(x,h-.083,end-k*.139,L,.047,.056,p.dark,brushed,0,rot);
    m.panel(x,h-.073,end-k*.268,L-.121,.027,.042,k>0?honey:p.wood,k>0?luminous:oak,0,rot)
   }
   for(const v of [4.958,B-.19]){
    const sg=v>0?1:-1,plainTint=style===0?0xc3ab8c:p.light;
    a.face([l,y,v],[r,y,v],[r,h2,v],[l,h1,v],lit?0x9fb9c1:plainTint,lit?c.exterior:travertine);
    a.panel((l+r)/2,(h1+h2)*.5-.041,v,Math.hypot(dx,dy),.152,.193,p.dark,brushed,0,rot);
    a.panel((l+r)/2,y+.042,v,dx,.094,.203,p.wood,oak);
    const bars=Math.ceil(dx/(lit?1.447:style===0?.83:1.337));
    for(let i=0;i<bars;i++){
     const q=(i+.5)/bars,bh=h1+dy*q-y;
     a.panel(l+dx*q,y+bh/2,v+sg*.061,lit?.069:.082,bh,.124,lit?p.dark:p.wood,lit?brushed:oak)
    }
   }
   const n=Math.ceil(span/.733);
   for(let i=0;i<n;i++){
    const u=left+(i+.5)*span/n,v=h1+(u-l)*slope;
    if(glazed||style===0)m.panel(u,v+.164,center,.037,.036,length,glazed?0x64767d:0x977961,plain);
    if(i%2===0)m.panel(u,v-.083,frontLip-.779,.107,.126,1.479,p.wood,oak)
   }
   // Keep the existing landing elevations, including under the flues.
   const steps=Math.max(1,Math.ceil(Math.abs(dy)/.31));
   for(let i=0;i<steps;i++){
    const mid=(i+.5)/steps;
    hit(l+dx*mid,center,dx/steps,length,h1+dy*mid+.181,'slab',y-.02)
   }
   for(const [u,v] of [[left,l],[r,right]])if(v-u>.005){
    const h0=h1+slope*((u+v)/2-l);
    hit((u+v)/2,center,v-u,length,h0+.141,'slab',h0-.119)
   }
   if(!preview){
    low.panel(x,h+.065,center,L+.081,.214,length,color,plain,0,rot);
    low.face([l,y,4.982],[r,y,4.982],[r,h2,4.982],[l,h1,4.982],glazed?0x81969c:0xccbaa4);
    low.face([l,y,B-.221],[r,y,B-.221],[r,h2,B-.221],[l,h1,B-.221],glazed?0x81969c:0xccbaa4)
   }
  }
  function endCap(x,h){
   a.panel(x,(y+h)/2,zc,.124,h-y,depth,p.roof);
   if(!preview)low.panel(x,(y+h)/2,zc,.124,h-y,depth,p.roof)
  }
  function panels(x,z,w,d,base,angle){
   const n=Math.max(1,Math.floor(w/1.15)),t=[0,0,angle];
   a.panel(x,base,z,w,.134,d,0xadb8ac,brushed,0,t);
   for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5);
    a.panel(x+u*cos(angle),base+.079+u*sin(angle),z,w/n-.045,.046,d-.062,0x264564,brushed,0,t)
   }
   for(let i=-3;i<=3;i++)a.panel(x,base+.109,z+i*d/8,w-.063,.016,.024,0x7995a7,plain,0,t)
  }
  if(factory){
   const n=level===1?2:3,span=e*2/n;
   for(let j=0;j<n;j++){
    const x=-e+j*span;
    pitch(x,y+.21,x+span*.69,y+2.22,p.roof);
    pitch(x+span*.69,y+2.22,x+span,y+.21,0x77989c,true);
    if(style===2)panels(x+span*.335,zc,span*.49,7,y+1.432,Math.atan2(2.01,.69*span))
   }
   for(const k of sides)endCap(k*e,y+.21);
   // Paired extraction flues with rain hoods.
   for(let i=0;i<2;i++){
    const x=-A+1.32+i*1.381,h=H+5.576-i*.955;
    a.disc(x,(h+y)/2,B+2,.391,h-y,i?p.metal:p.dark,brushed,18);
    for(let j=0;j<3;j++)a.disc(x,h-.36*j,B+2,.444,.085,p.metal,brushed,18);
    a.disc(x,h+.081,B+2,.328,.21,0x433c36,plain,12);
    taper(a,x,h+.188,B+2,.593,.256,.29,p.roof,plain,16);
    a.disc(x,h+.484,B+2,.261,.025,p.roof,plain,16);
    hit(x,B+2,.88,.88,h+.5,'wall',y);
    if(!preview)low.panel(x,(h+y)/2,B+2,.74,h-y,.74,p.dark)
   }
  }else if(style===0){
   const ridge=shop?0:-1.61,h=shop?y+2.084:y+3.281;
   pitch(-e,y+.183,ridge,h,p.roof);
   pitch(ridge,h,e,y+.183,p.roof);
   a.panel(ridge,h+.16,zc,.273,.149,depth+.083,p.metal,brushed);
   for(const k of sides)endCap(k*e,y+.183);
   if(!shop){
    a.panel(4.18,y+1.78,-5.18,1.14,3.56,1.28,p.stone,travertine);
    a.panel(4.18,y+3.65,-5.18,1.33,.213,1.47,p.dark,brushed);
    hit(4.18,-5.18,1.24,1.414,y+3.75,'wall',y);
    if(!preview)low.panel(4.18,y+1.78,-5.18,1.14,3.56,1.28,p.stone)
   }
  }else if(style===1){
   const sw=shop?11.366:10.482,x=-1.814;
   a.panel(0,y+.221,zc,e*2,.45,depth,p.light,travertine);
   a.panel(x,y+1.047,zc,sw,1.293,depth-3.85,0x849ba4,brushed);
   a.panel(x,y+1.044,front-1.924,sw-.176,1.239,.035,0xa5c3ca,c.exterior);
   a.panel(x,y+1.609,front-1.693,sw+.612,.132,.579,p.wood,oak);
   a.panel(x,y+1.812,zc,sw+.963,.345,depth-2.565,p.light,travertine);
   for(let i=0;i<12;i++)a.panel(x+sw*((i+.5)/12-.5),y+1.058,front-1.923,.064,1.245,.137,p.metal,brushed);
   a.panel(x,y+1.599,front-1.894,sw,.062,.081,honey,luminous);
   for(const k of sides)a.panel(k*(e-.095),y+.392,zc,.243,.424,depth,p.light,travertine);
   hit(0,zc,2*e,depth,y+.45,'slab',y);
   hit(x,zc,sw+.963,depth-2.565,y+1.986,'slab',y+.45);
   if(!preview){
    low.panel(0,y+.221,zc,e*2,.45,depth,p.light);
    low.panel(x,y+1.047,zc,sw,1.293,depth-3.85,0x496676);
    low.panel(x,y+1.812,zc,sw+.963,.345,depth-2.565,p.light)
   }
  }else{
   pitch(-e,y+1.778,-.68,y+.233,p.leaf,true);
   pitch(-.68,y+.233,e,y+1.395,p.leaf,true);
   endCap(-e,y+1.778);endCap(e,y+1.395);
   panels(-4.32,zc,5.69,8.34,y+1.263,-.203);
   for(let j=0;j<16;j++)sprig(a,.06+j*.517,y+.52+j*.066,front-.23,.78,p,j)
  }
  if(level===3)lantern(c)
 }
 // A glazed roof lantern or a coopered water tower marks the third upgrade.
 function lantern(c){
  const {a,low,p,A,H,style,shop,factory,preview,hit}=c;
  const x=A-2.26,z=2.353,y=H+.228,t=y+(factory?4.943:4.037);
  if(factory){
   for(const k of sides)for(const j of sides)
    a.panel(x+1.08*k,y+1.6,z+1.08*j,.23,3.24,.23,p.dark,brushed);
   a.panel(x,t-2.07,z,3.91,.254,3.91,p.dark,brushed);
   a.disc(x,t-.971,z,1.862,2.148,p.wood,oak,32);
   for(let i=0;i<3;i++)a.disc(x,t-1.945+.958*i,z,1.894,.131,p.dark,brushed,32);
   taper(a,x,t+.089,z,2.156,.292,.82,p.roof,plain,32);
   a.disc(x,t+.961,z,.302,.115,p.metal,brushed,18);
   a.pipe([[x+1.69,t-1.22,z],[x+2.32,t-1.22,z],[x+2.42,t-1.498,z],[x+2.42,y+.107,z]],.092,p.metal,brushed);
   hit(x,z,4.085,4.085,t+.927,'wall',y);
   if(!preview){
    low.panel(x,y+1.6,z,2.44,3.2,2.44,p.dark);
    low.disc(x,t-.971,z,1.86,2.148,p.wood,plain,10);
    low.disc(x,t+.276,z,2.035,.467,p.roof,plain,10)
   }
  }else{
   a.panel(x,(t+y)/2,z,4.166,t-y,4.261,style===0?p.wood:p.light,style===0?oak:travertine);
   const h=shop?1.201:1.576;
   for(const k of sides){
    a.panel(x,t-h/2,z+k*2.14,4.14,h,.083,0x426171,brushed);
    a.panel(x+k*2.098,t-h/2,z,.083,h,4.24,0x426171,brushed);
    for(let j=-3;j<=3;j++){
     a.panel(x+j*.667,t-h/2,z+k*2.204,.066,h,.128,p.wood,oak);
     a.panel(x+k*2.149,t-h/2,z+j*.677,.118,h,.081,p.wood,oak)
    }
   }
   a.panel(x,t-h,z,4.562,.161,4.622,p.light,travertine);
   a.panel(x,t,z,4.942,.26,4.952,p.roof,brushed);
   a.panel(x,t+.156,z,4.988,.092,5.01,p.metal,brushed);
   a.panel(x,t-.176,z+2.311,4.251,.044,.068,honey,luminous);
   if(style===2){
    for(let i=0;i<8;i++)sprig(a,x+(.5+i-4)*.57,t+.21,z+2,.821,p,i)
   }
   hit(x,z,4.683,4.724,t+.207,'wall',y);
   if(!preview){
    low.panel(x,(t+y)/2,z,4.166,t-y,4.261,p.light);
    low.panel(x,t-h/2,z,4.222,h,4.302,0x426171);
    low.panel(x,t,z,4.966,.333,5.005,p.roof)
   }
  }
  // White ceramic clock inset in a bronze bezel.
  const u=z+(factory?1.89:2.28),v=t-(factory?.981:.722);
  a.pole([x,v,u-.148],[x,v,u+.021],.756,p.metal,brushed,32);
  a.pole([x,v,u+.019],[x,v,u+.053],.683,p.light,plain,32);
  for(let i=0;i<12;i++){
   const angle=i*PI/6;
   a.panel(x+.562*sin(angle),v+.562*cos(angle),u+.057,.044,.118,.014,p.dark,plain,0,[0,0,-angle])
  }
  a.pole([x-.256,v+.193,u+.081],[x,v,u+.081],.034,p.dark,brushed,8);
  a.pole([x,v,u+.081],[x+.342,v+.228,u+.081],.031,p.dark,brushed,8);
  a.pole([x,v,u+.071],[x,v,u+.112],.068,p.accent,plain,10)
 }
 function garden(c){
  const {a,m,f,low,p,level,kind,factory,shop,style,sign,preview,hit}=c;
  // Start of the walk stays below the player's step limit, ending before z=11.
  for(let i=0;i<5;i++){
   const z=6.779+i*.828;
   a.panel(0,-.182,z,3.474,.076,.796,p.light,travertine);
   hit(0,z,3.474,.796,-.144,'slab',-deck)
  }
  a.panel(0,-.038,6.349,3.43,.063,.069,p.metal,brushed);
  if(preview){
   for(const k of sides){
    a.panel(0,-.192,k<0?-12.88:11.31,26.096,.033,.066,0x95ffe1,luminous);
    a.panel(k*13.011,-.192,-.782,.066,.033,24.217,0x95ffe1,luminous)
   }
  }
  // Street-side freestanding pylon. Keep all price and inventory data here
  // and above the till in one shared per-instance sign atlas.
  const x=3.647,z=8.43;
  a.panel(x,-.016,z,3.214,.399,.832,p.stone,travertine);
  for(const k of sides)a.panel(x+k*1.282,.861,z,.125,1.87,.153,p.dark,brushed);
  a.panel(x,1.19,z,2.866,.973,.192,p.wood,oak);
  a.panel(x,1.708,z,2.968,.108,.364,p.dark,brushed);
  a.panel(x,1.639,z+.147,2.674,.034,.053,honey,luminous);
  hit(x,z,3.17,.837,1.789,'wall',-deck);
  const sub=shop?s=>s.stock?'单价 '+s.price+'    /    余 '+s.stock+' 件':'暂时售罄':
            factory?s=>(s.active?'生产中':'待开工')+'    /    库存 '+s.stock:
            ['TIMBER   /   01','STONE   /   02','GARDEN   /   03'][style];
  sign(x,1.19,z+.1,2.751,.868,kind==='house'?s=>s.owner:s=>s.name,sub,0,'color');
  for(let j=0;j<6;j++)sprig(a,x-1.227+j*.495,.172,z+.141,.612,p,j);
  for(const k of sides){
   const u=1.957*k;
   a.panel(u,.123,10.426,.168,.688,.168,p.dark,brushed);
   a.panel(u,.512,10.426,.141,.147,.141,cream,luminous);
   a.panel(u,.604,10.426,.209,.061,.209,p.metal,brushed);
   hit(u,10.426,.209,.209,.639,'wall',-deck)
  }
  if(level>1)veranda(c);
  else{
   a.panel(-5.376,.047,7.021,5.55,.53,.899,p.stone,travertine);
   a.panel(-5.376,.325,7.021,5.346,.054,.752,0x624335);
   hit(-5.376,7.021,5.55,.899,.627,'seat',-deck);
   for(let i=0;i<9;i++)sprig(a,-7.7+i*.59,.337,7.006,i%2?1.24:.897,p,i)
  }
  // A small citrus tree in a raised bed with a curved seat at the right.
  const tx=level===3?9.45:8.63,tz=7.841,S=level===3?1.273:1,r=1.485*S;
  a.disc(tx,.041,tz,r,.512,p.stone,travertine,24);
  a.disc(tx,.302,tz,r+.047,.104,p.wood,oak,24);
  a.disc(tx,.361,tz,r-.297,.028,0x655343,plain,24);
  hit(tx,tz,1.826*r,1.826*r,.395,'seat',-deck);
  // Short, radial oak boards form the usable edge, with a narrow joint
  // between boards. The existing planting footprint stays outside the walk.
  const ring=(a,R,h)=>[tx+R*sin(a),h,tz+R*cos(a)];
  for(let j=-9;j<=9;j++){
    const a=j*.112-.053,b=a+.104;
    const q=(angle,rad)=>ring(angle,rad,.391);
    m.face(q(a,r-.316),q(b,r-.316),q(b,r+.066),q(a,r+.066),j%3?p.wood:0xaa8b68,oak);
    m.face(q(a,r+.066),q(b,r+.066),ring(b,r+.066,.337),ring(a,r+.066,.337),0x977657,oak)
  }
  c.treeSeat={x:tx,z:tz+r+.571};
  const crown=(x,y,z,r,h,col)=>{
   // Thin layered blades break the silhouette. Keep the shaded interior
   // below the leaf tips instead of presenting flat facets to the street.
   const family=[0x405927,0x5f802f,0x769035,0x869f43,0x597832,0x719145];
   const side=7.69*x+2.018*z;
   for(let i=0;i<144;i++){
     const t=(i+.304)/144,b=2.3999632*i+side;
     const k=1.77*t-.783,d=sqrt(max(.026,1-k*k));
     const a1=r*(.77+.123*sin(2.682*i+side)),w=.36*r*(.81+.16*sin(i*4.27));
     const px=x+a1*d*sin(b),pz=z+a1*d*cos(b),py=y+h*(k+.156*cos(i*2.51));
     const tint=i%7===0?(k>0?0x90ac58:0x506837):family[clamp(Math.floor(5.31*t+sin(i*2.18)),0,5)];
     const dx=cos(b)*w,dz=-sin(b)*w,rx=.529*sin(b)*w,rz=.529*cos(b)*w;
     const p=[px-rx,py-.061,pz-rz],q=[px+dx*.13+rx,py+.091,pz+dz*.13+rz];
     a.face(p,[px+dx*.34,py+.021,pz+dz*.34],q,[px-dx*.42,py,pz-dz*.42],tint)
   }
   a.bulb(x,y,z,r*.69,h*.716,r*.712,0x43612a)
  };
  a.pole([tx,.351,tz],[tx-.161,2.284*S,tz],.141*S,0x835d3e,ipe,9);
  hit(tx,tz,.521,.379,2.471*S,'wall',.329);
  for(let i=0;i<6;i++){
   const b=i*2.4,u=tx+cos(b)*S,v=tz+sin(b)*S,h=(2.529+i*.149)*S;
   a.pole([tx-.1,1.56*S,tz],[u,h,v],.061*S,p.wood,ipe,7);
   crown(u,h,v,1.041*S,.981*S,i%2?0x709657:0x839c49);
   if(!preview)for(let j=0;j<8;j++){
    const angle=b-.94+j*.311,px=u+cos(angle)*S*.896,pz=v+sin(angle)*S*.896,py=h+.226*sin(j*2.4);
    if(j%3===0)f.bulb(px,py-.106,pz,.096,.103,.094,0xffaf3c);
    for(const k of sides){
     const vx=.311*cos(angle+k*.8),vz=.311*sin(angle+k*.8),dy=.176*cos(j*2.16+k);
     f.face([px,py,pz],[px+.55*vx-.286*vz,py+.04,pz+.55*vz+.286*vx],
      [px+vx,py+dy,pz+vz],[px+.55*vx+.286*vz,py,pz+.55*vz-.286*vx],k>0?0x81a642:0x68914a)
    }
   }
  }
  crown(tx,3.799*S,tz,1.451*S,.917*S,0x90a950);
  for(let i=0;i<9;i++)sprig(a,tx+cos(i*.698)*.741,.365,tz+sin(i*.698)*.741,.86,p,i);
  if(!preview){
   low.pole([tx,.12,tz],[tx-.082,2.861*S,tz],.124,0x825e41,plain,6);
   for(let j=0;j<4;j++){
    const u=tx+.834*S*cos(j*2.41),v=tz+.857*S*sin(j*2.41);
    low.bulb(u,(2.714+.279*j)*S,v,1.326*S,1.083*S,1.292*S,j%2?p.leaf:0x628053)
   }
   low.panel(x,1.19,z,2.866,.973,.192,p.dark)
  }
 }
 function veranda(c){
  const {a,m,f,low,p,shop,factory,style,level,preview,hit,sign,plant}=c;
  const x=-7.176,z=8.222,w=8.228,d=3.732,h=factory?3.572:3.211;
  // The left wing projects beyond the main plinth. Its floor remains continuous.
  a.panel(x,-.11,z,w,.22,d,p.wood,ipe);
  hit(x,z,w,d,0,'slab',-deck);
  for(const k of sides){
   const u=x+k*(w/2-.234);
   for(const j of sides){
    const v=z+j*1.621;
    a.panel(u,h*.5,v,.219,h,.219,p.dark,brushed);
    a.panel(u,.207,v,.252,.414,.252,p.stone,travertine);
    a.panel(u,h-.166,v,.281,.219,.298,p.wood,oak);
    m.panel(u,.42,v,.244,.032,.244,p.metal,brushed);
    m.panel(u,h*.561,v+j*.116,.046,1.428,.018,honey,luminous);
    hit(u,v,.24,.24,h,'wall')
   }
   a.panel(x,h-.024,z+k*1.628,w+.11,.236,.239,p.light,travertine);
   a.panel(u,h-.011,z,.211,.218,d+.091,p.wood,oak);
   a.panel(x,h-.149,z+k*1.628,w-.51,.018,.057,honey,luminous)
  }
  for(let i=0;i<=19;i++){
   const u=x+(i/19-.5)*w;
   a.panel(u,h+.16,z,.121,.223,d+.294,p.wood,oak)
  }
  a.panel(x,h+.022,z,w,.084,d,style===1?0x6ba9ad:p.light,style===1?shadedGlass:wool);
  hit(x,z,w+.12,d+.29,h+.267,'slab',h-.15);
  if(level===3)for(let j=0;j<9;j++)sprig(a,x-3.81+j*.58,h+.239,z+1.69,.846,p,j);
  if(!preview){
   low.panel(x,h,z,w,.369,d,p.wood);
   for(const k of sides)low.panel(x+k*3.89,h*.5,z+1.63,.17,h,.17,p.dark)
  }
  for(let i=0;i<12;i++)m.panel(x,.004,z-1.744+i*.315,w,.006,.013,p.dark,ipe);
  if(factory){
   for(let i=0;i<3;i++){
    const u=x-2.38+2.164*i;
    for(let j=0;j<4;j++)m.panel(u-.72+.48*j,.108,z,.378,.211,1.702,p.wood,oak);
    const n=1+(i===0?1:0)+(level===3&&i===1?1:0);
    for(let j=0;j<n;j++){
     const y=.685+j*.967;
     m.panel(u,y,z,1.656,.913,1.415,0xc99d6d,oak);
     for(const k of sides){
      m.panel(u+k*.568,y,z,.073,.952,1.454,p.accent);
      f.panel(u,y+k*.386,z,1.716,.079,1.461,p.wood,ipe)
     }
     f.panel(u,y,z+.715,.555,.316,.023,p.light);
     for(let k=0;k<8;k++)f.panel(u-.223+k*.064,y,z+.73,.018+.021*(k%2),.221,.017,p.dark)
    }
    hit(u,z,1.85,1.732,.213+.967*n)
   }
  }else if(shop){
   // The satellite counter is part of the same shop's inventory.
   const u=x-.22;
   m.panel(u,.698,z,4.237,.841,1.051,p.accent,oak,.045);
   m.panel(u,1.14,z,4.458,.129,1.172,p.light,travertine,.036);
   for(const k of sides){
    m.hoop(u+k*1.623,.383,z+.559,.344,.044,p.dark,brushed,'z',24);
    for(let i=0;i<6;i++){
     const a=PI*i/6;
     f.panel(u+k*1.623,.383,z+.559,.022,.677,.023,p.metal,brushed,0,[0,0,a])
    }
    m.panel(u+k*1.982,1.759,z-.446,.066,1.234,.071,p.dark,brushed);
    m.panel(u+k*1.711,.138,z-.406,.085,.277,.085,p.dark,brushed)
   }
   m.panel(u,2.165,z-.451,4.15,.39,.084,p.wood,oak);
   sign(u,.698,z+.532,2.338,.671,s=>s.name,s=>s.stock?'单价 '+s.price:'售罄');
   hit(u,z,4.459,1.259,1.552);
   c.cart=[u,z];
   plant(m,x-3.141,0,z,1.359);hit(x-3.141,z,.722,.722,1.42)
  }else{
   for(const k of sides){
    const u=x+k*2.326;
    m.panel(u,.241,z,1.858,.48,1.355,p.wood,ipe,.061);
    m.panel(u,.514,z,1.799,.211,1.29,p.soft,wool,.098);
    m.panel(u,.823,z-.519,1.821,.831,.324,p.light,wool,.144,[-.177,0,0]);
    m.panel(u+k*.401,.856,z-.161,.656,.643,.23,p.accent,wool,.098,[-.197,0,.17*k]);
    hit(u,z,1.879,1.46,1.227)
   }
   m.disc(x,.275,z,.243,.55,p.dark,brushed,16);
   m.disc(x,.596,z,.847,.103,p.stone,travertine,32);
   hit(x,z,1.548,1.548,.65);
   plant(f,x,.652,z,.414)
  }
 }
 // Beyond the detailed furniture range the facade is still transparent.
 // Merge the visible silhouettes into one batch until the opaque shell
 // takes over. No goods, prices or controls are duplicated here.
 function interiorAtRange(c,parent){
  const b=model(parent,false),{p,shop,factory,level}=c,B=b.panel;
  if(factory){
   for(const k of sides){
    B(k*5.16,.513,-.1,5.86,1.022,1.39,p.dark);
    B(k*5.16,1.076,-.1,6.03,.133,1.37,p.metal);
    B(k*6.003,.506,3.752,4.042,1.018,1.104,p.wood);
    B(k*5.12,3.71,.77,3.46,.99,.116,p.dark)
   }
   b.disc(-5.2,1.685,-4.74,1.451,3.282,0xbd7046,plain,12);
   if(level>1)b.disc(-2.552,1.681,-4.74,.967,3.274,0xb76a47,plain,12);
   B(5.52,1.617,-8.6,5.394,3.228,.56,p.accent);
   B(5.18,1.62,-.1,5.37,.988,.73,p.metal);
   B(-5.2,2.636,-.1,1.048,3.26,.622,p.light)
  }else if(shop){
   B(0,.552,-4.347,5.52,1.11,1.601,p.accent);
   B(0,2.052,-8.195,6.031,4.091,.31,p.dark);
   B(0,2.45,-7.953,4.605,1.013,.094,p.wood);
   for(const k of sides){
    B(k*4.854,.32,3.898,4.84,.624,1.46,p.wood);
    B(k*4.854,.79,3.574,2.89,.351,.782,p.accent);
    B(k*4.209,.618,-.341,1.85,1.25,3.553,p.stone);
    B(k*5.198,1.85,-8.137,4.194,3.7,.439,p.wood);
    for(let j=0;j<5;j++)B(k*5.198,.814+.702*j,-7.871,4.183,.108,.879,p.light)
   }
  }else{
   B(-5.117,1.526,-2.26,5.092,3.052,.376,p.wood);
   B(-5.117,1.819,-2.004,2.71,1.56,.125,0x2a3842);
   B(-4.65,.59,2.29,4.22,1.14,1.32,p.soft);
   B(-4.35,.387,-6.371,2.97,.768,3.2,p.light);
   B(-.327,1.54,-4.895,.252,3.08,5.375,p.wood);
   B(4.016,1.673,-7.984,6.169,3.359,.629,p.stone);
   B(3.72,1.01,-7.866,5.092,.116,1.048,p.wood);
   B(4.281,.821,1.274,2.996,.166,1.512,p.wood);
   for(const k of sides)for(const j of sides)B(4.281+k*.81,.68,1.274+j*1.11,.736,.975,.727,p.soft)
  }
  if(level>=2){
   if(shop)B(-7.396,.705,8.222,4.393,.979,1.133,p.accent);
   else for(const k of sides)B(-7.176+2.326*k,.473,8.222,1.86,.966,1.35,factory?0xc99d6d:p.soft)
  }
  b.end()
 }
 // A return from the wardrobe closes the line of sight from the cooking
 // area to the bed. Leave 1.49 m between the two finished jambs.
 function dressing({m,f,hit,p,style}){
  const x=-.327,Z=-4.897,L=5.272;
  const oakFace=style===1?travertine:oak;
  m.panel(x,1.536,Z,.221,3.072,L,p.light,oakFace);
  m.panel(x,.071,Z,.257,.142,L,p.dark,oak);
  m.panel(x,3.059,Z,.308,.114,L+.088,p.wood,oak);
  hit(x,Z,.308,L+.088,3.116,'wall');
  m.panel(-.602,1.54,-2.26,.713,3.08,.341,p.wood,oak);
  hit(-.602,-2.26,.713,.341,3.08,'wall');
  m.panel(-1.742,2.839,-2.26,1.721,.448,.276,p.light,travertine);
  hit(-1.742,-2.26,1.721,.276,3.063,'wall',2.615);
  m.panel(-1.755,2.616,-2.26,1.675,.055,.358,p.metal,brushed);
  f.panel(-1.754,2.593,-2.266,1.538,.018,.047,cream,luminous);
  for(const i of sides){
   const u=-1.761+.776*i;
   m.panel(u,1.308,-2.26,.064,2.616,.356,p.dark,oak);
   hit(u,-2.26,.064,.356,2.616,'wall')
  }
  // Dressing niche and an upholstered luggage bench with a shoe shelf.
  m.panel(-.492,1.719,-4.645,.081,1.907,1.363,p.metal,brushed);
  m.panel(-.539,1.72,-4.645,.021,1.791,1.248,0x9aafa9,brushed);
  for(const j of sides){
   f.panel(-.548,1.717,-4.645+.642*j,.018,1.823,.023,cream,luminous);
   m.panel(-.654,.245,-4.645+j*.771,.52,.472,.069,p.wood,oak)
  }
  m.panel(-.654,.17,-4.645,.52,.044,1.541,p.wood,oak);
  m.panel(-.654,.475,-4.645,.564,.068,1.676,p.dark,oak);
  m.panel(-.654,.547,-4.645,.539,.089,1.646,p.soft,wool,.041);
  hit(-.654,-4.645,.564,1.676,.591);
  // Book niche against the opaque west elevation. The bound edges,
  // ceramic relief and directional hood all turn towards the bed.
  const wall=-7.70,mid=-4.986;
  m.panel(wall+.053,1.683,mid,.11,2.674,2.646,p.stone,travertine);
  for(const k of sides)m.panel(wall+.159,1.696,mid+1.338*k,.318,2.657,.074,p.wood,oak);
  for(const y of [.371,.993,2.985]){
   m.panel(wall+.207,y,mid,.414,.063,2.754,p.wood,oak);
   f.panel(wall+.352,y-.04,mid,.022,.018,2.613,cream,luminous)
  }
  hit(wall+.21,mid,.442,2.757,3.031,'wall',.322);
  for(let j=0;j<14;j++){
   const h=.251+.117*(1+Math.sin(j*7.43))*.5,z=mid-.986+j*.072;
   f.panel(wall+.237,.404+.5*h,z,.277,h,.064,[p.soft,p.accent,p.light,p.dark][j%4],wool);
   f.panel(wall+.377,.474,z,.006,.021,.052,p.metal,brushed)
  }
  for(let j=0;j<2;j++){
   const u=wall+.239,z=mid+.571+.368*j,r=.119-.02*j,y=.404+.164+.074*j;
   taper(f,u,.404,z,.066,r,y-.404,p.soft,plain,16);
   taper(f,u,y,z,r,.046,.142,p.light,plain,16);
   f.disc(u,y+.16,z,.048,.043,p.accent,plain,16)
  }
  m.panel(wall+.137,1.964,mid,.063,1.392,2.196,p.light,oakFace);
  for(let j=0;j<3;j++){
   const ridge=(i,t)=>[wall+.181+.026*j+t*.033,1.602+j*.116+.149*t+.164*Math.sin(.253*i+.362*j),mid-.982+i*.0982];
   for(let i=0;i<20;i++){
    const a=ridge(i,0),b=ridge(i,1),c=ridge(i+1,1),d=ridge(i+1,0);
    f.face(a,b,c,d,[p.dark,p.accent,p.soft][j],plain);
    f.face(b,[wall+.164,b[1],b[2]],[wall+.164,c[1],c[2]],c,p.stone,plain)
   }
  }
  m.panel(wall+.227,2.817,mid,.419,.069,1.321,p.metal,brushed);
  m.panel(wall+.399,2.772,mid,.046,.026,1.224,cream,luminous);
  // The opposite face carries a built-in pantry and breakfast tray.
  m.panel(.016,.49,-5.29,.441,.967,2.375,p.wood,oak);
  m.panel(.033,1.009,-5.29,.498,.081,2.451,p.stone,travertine);
  hit(.033,-5.29,.499,2.451,1.052,'wall');
  for(let j=-1;j<=1;j++){
   m.panel(.245,.495,-5.29+j*.776,.031,.844,.758,p.light,oakFace);
   f.panel(.271,.823,-5.29+j*.776,.022,.023,.279,p.metal,brushed);
   const h=1.181+.019*j;
   taper(f,.005,1.051,-5.884+j*.262,.113,.104,h-1.051,p.soft,plain,14);
   f.disc(.005,h+.015,-5.884+j*.262,.11,.03,p.wood,oak,14)
  }
  for(const y of [1.734,2.245]){
   m.panel(-.033,y,-5.29,.366,.056,2.324,p.wood,oak);
   f.panel(.097,y-.034,-5.29,.039,.013,2.227,honey,luminous);
   hit(-.033,-5.29,.366,2.324,y+.028,'wall',y-.041);
   for(let j=-1;j<=1;j++){
    const z=-5.924+j*.249;
    taper(f,-.033,y+.028,z,.063,.086,.148,j?p.light:p.accent,plain,12);
    f.disc(-.033,y+.177,z,.079,.006,p.wood,oak,12)
   }
  }
 }
 // Keep packing materials physically separate from merchandise. The only
 // sellable goods still come from the original stock-driven instance pool.
 function wrapDesk({m,f,p,hit,sign,level}){
  const x=-4.928,z=-4.397;
  m.panel(x,.067,z,2.295,.129,1.055,p.dark,brushed);
  m.panel(x,.52,z,2.411,.828,1.12,p.light,oak);
  m.panel(x,.973,z,2.507,.106,1.232,p.stone,travertine,.024);
  hit(x,z,2.507,1.232,1.026);
  for(let i=-1;i<=1;i++){
   const u=x+i*.785;
   m.panel(u,.53,z+.568,.758,.747,.031,p.wood,oak);
   f.panel(u,.781,z+.598,.252,.027,.041,p.dark,brushed)
  }
  // Paper roll on a steel axle, usable from behind the sales counter.
  for(const k of sides){
   m.panel(x-.519+k*.561,1.181,z+.241,.054,.321,.119,p.metal,brushed);
   m.panel(x+k*1.141,1.556,z+.533,.069,1.061,.062,p.dark,brushed)
  }
  f.pole([x-1.163,1.29,z+.241],[x+.129,1.29,z+.241],.031,p.dark,brushed,10);
  m.pole([x-1.021,1.29,z+.241],[x-.017,1.29,z+.241],.148,0xe1c69a,plain,24);
  m.face([x-1.021,1.318,z+.094],[x-.017,1.318,z+.094],[x-.017,1.039,z-.19],[x-1.021,1.039,z-.19],0xe7cca0,plain);
  m.panel(x-.519,1.033,z-.326,1.004,.012,.285,0xe7cca0,plain);
  for(let j=0;j<3;j++){
   const y=1.057+j*.062;
   f.panel(x+.649,y,z-.102,.784,.06,.611,j===1?0xddc798:p.wood,oak);
   f.panel(x+.649,y+.032,z-.102,.037,.006,.61,p.accent)
  }
  m.panel(x,1.395,z+.523,2.249,.734,.03,0x9dc0cb,softGlass);
  m.panel(x,1.925,z+.529,2.346,.351,.083,p.dark,brushed);
  m.panel(x,1.748,z+.524,2.31,.019,.036,cream,luminous);
  sign(x,1.923,z+.577,1.983,.295,'礼品包装','GIFT WRAP');
  hit(x,z+.521,2.352,.093,2.101,'wall',1.017);
  hit(x-.508,z+.241,1.307,.315,1.446,'seat',1.021);
  hit(x+.649,z-.102,.784,.611,1.217,'seat',1.025);
  // Low packing drawers in the empty return of the east bay. Higher
  // levels already have continuous stock shelves against this wall.
  if(level===1){
   m.panel(7.216,.429,-5.1,.837,.854,3.275,p.wood,oak);
   m.panel(7.208,.886,-5.1,.929,.084,3.331,p.light,travertine);
   for(let j=-1;j<=1;j++){
    m.panel(6.789,.488,-5.1+j*1.061,.029,.62,1.033,p.stone,travertine);
    f.panel(6.753,.689,-5.1+j*1.061,.064,.029,.36,p.dark,brushed)
   }
   hit(7.19,-5.1,.966,3.331,.928)
  }
  // Individual slot dividers and label channels stay visible when empty.
  for(const k of sides){
   const u=k*5.198;
   for(const t of [-1,1])m.panel(u+1.31*t,2.204,-7.882,.041,2.787,.758,p.light,oak);
   for(let j=0;j<4;j++){
    const y=.813+.702*j;
    f.panel(u,y,-7.419,4.088,.055,.043,p.metal,brushed);
    for(const t of [-1,0,1])f.panel(u+t*1.322,y,-7.392,.394,.046,.019,0xfbf6ec,plain)
   }
  }
 }
 // Two process exhibits occupy the deep window returns, leaving the
 // centreline, both controls and the operator aisles open. The case base
 // and guard have their own contact volumes, independent of machine state.
 function exhibits({m,f,p,hit,sign}){
  for(const k of sides){
   const x=k*6.003,z=3.752,body=k<0?0xa25a48:0x48706e;
   m.panel(x,.091,z,3.842,.176,.934,p.dark,brushed);
   m.panel(x,.491,z,4.019,.682,1.077,p.light,travertine);
   m.panel(x,.853,z,4.097,.09,1.139,p.wood,oak);
   m.panel(x,.92,z,3.892,.052,1.022,p.stone,travertine);
   m.panel(x,.483,z+.546,3.52,.426,.026,body);
   sign(x,.48,z+.564,3.137,.368,k<0?'果酱灌装 · 样品':'木器旋制 · 样品',k<0?'PRESERVE SAMPLES':'TURNED WOOD');
   hit(x,z,4.097,1.139,1.028);
   const gx=k*6.18;
   m.panel(gx,.075,.956,4.072,.15,.139,p.dark,brushed);
   m.panel(gx,1.538,.956,4.072,.078,.149,p.metal,brushed);
   for(let j=-1;j<=1;j++){
    m.panel(gx+j*1.994,.803,.956,.072,1.453,.102,p.dark,brushed);
    f.panel(gx+j*1.994,.929,1.016,.046,.219,.022,honey,luminous)
   }
   for(const s of sides)m.panel(gx+s*.999,.818,.956,1.917,1.373,.026,0x96baba,softGlass);
   hit(gx,.956,4.075,.151,1.579,'glass');
   // Three plinths trace successive operations. Display samples have no
   // inventory identifiers and never issue transactions.
   for(let j=-1;j<=1;j++){
    const a=x+j*1.187,height=.162+(j+1)*.114,y=.946+height;
    m.disc(a,.946+.5*height,z,.448,height,j?p.wood:p.accent,oak,20);
    f.disc(a,y+.008,z,.444,.016,p.metal,brushed,20);
    if(k<0){
     if(j<0){
      taper(m,a,y+.016,z,.217,.334,.214,p.light,travertine,18);
      for(let t=0;t<9;t++){
       const b=2.4*t,r=.219*Math.sqrt(t/8);
       f.bulb(a+r*Math.cos(b),y+.294-.011*t,z+r*Math.sin(b),.097,.088,.092,t%2?0x864040:0x50577f,plain)
      }
     }else{
      goods(m,a,y+.016,z,1.63,j?2:0);
      if(j)for(const t of sides)goods(f,a+t*.276,y+.016,z+.138,.904,2)
     }
    }else{
     const profile=[[[.207,0],[.207,.561]],[[.231,0],[.231,.109],[.143,.223],[.131,.368],[.205,.531]],
      [[.143,0],[.165,.061],[.124,.119],[.089,.289],[.171,.391],[.239,.546],[.221,.597]]][j+1];
     for(let i=1;i<profile.length;i++){
      const [bottom,h]=profile[i-1],[top,t]=profile[i];
      taper(m,a,y+.016+h,z,bottom,top,t-h,i%3?p.wood:0x91694c,oak,20)
     }
     const [r,h]=profile[profile.length-1];
     m.disc(a,y+h+.016,z,r,.008,j===1?0x765139:p.light,oak,20);
     if(j===1)f.hoop(a,y+h+.022,z,r,.019,p.metal,brushed,'y',24)
    }
    hit(a,z,.908,.909,y+.648,'seat',.934)
   }
  }
 }

 function home(c){
  const {m,f,hit,act,p,level,style,plant,pendant,art}=c;
  const ivory=0xfff6e3,glow=0xffde9d,ink=0x26292b,linen=0xece3d3;
  const B=m.panel,F=f.panel,trim=style===1?brushed:oak;
  function rug(x,z,w,d){
   B(x,.014,z,w,.025,d,p.soft,wool);
   for(let s of [-1,1])for(let k of [.06,.115]){
    F(x+s*(w/2-k),.027,z,.016,.006,d-2*k,p.accent,wool);
    F(x,.027,z+s*(d/2-k),w-2*k,.006,.016,p.accent,wool)
   }
  }
  function books(x,y,z,n){
   for(let j=0;j<n;j++){
    const angle=[0,.14,-.09][j%3],col=[p.accent,ivory,p.wood][j%3];
    F(x,y+.027+j*.064,z,.323,.052,.227,linen,plain,0,[0,angle,0]);
    F(x,y+.056+j*.064,z,.339,.012,.239,col,plain,0,[0,angle,0])
   }
  }
  function cup(x,y,z,col){
   f.disc(x,y+.008,z,.115,.016,col,plain,16);
   f.disc(x,y+.069,z,.077,.107,col,plain,16);
   f.disc(x,y+.123,z,.067,.003,0x614333,plain,16);
   f.hoop(x+.076,y+.071,z,.037,.009,col,plain,'z',12)
  }
  function bowl(x,y,z){
   f.disc(x,y+.026,z,.21,.052,p.dark,oak,24);
   f.disc(x,y+.07,z,.265,.068,p.wood,oak,24);
   for(let i=0;i<6;i++){
    const a=i*1.257,r=i===5?0:.151;
    f.bulb(x+r*cos(a),y+(i===5?.202:.137),z+r*sin(a),.088,.084,.087,[0xd84f36,0xc5cd6b,0xf0ac43][i%3])
   }
  }
  // Rear suite. Both nightstands sit inside the fluted headboard returns.
  const bed=-4.35;
  rug(bed,-6.05,4.44,4.24);
  B(bed,2.04,-8.359,5.42,4.08,.153,p.wood,oak);
  B(bed,2.87,-8.251,3.58,2.42,.127,p.stone,travertine);
  B(bed,.884,-8.15,5.31,1.535,.231,p.soft,wool,.085);
  B(bed,1.667,-8.134,5.34,.052,.322,p.metal,brushed);
  F(bed,1.702,-8.119,5.21,.022,.085,glow,luminous);
  art(bed,2.721,-8.146,2.92,1.455);
  hit(bed,-8.191,5.42,.505,4.09,'wall');
  for(let s of [-1,1]){
   for(let j=0;j<9;j++)B(bed+s*(1.847+j*.1),2.875,-8.229,.052,2.399,.145,style===1?p.light:p.wood,trim);
   const x=bed+s*2.062;
   B(x,.036,-7.543,.711,.072,.731,p.dark,oak);
   B(x,.33,-7.543,.843,.524,.842,p.wood,oak);
   B(x,.627,-7.543,.884,.075,.882,p.stone,travertine);
   F(x,.342,-7.117,.797,.438,.031,p.light,oak);
   F(x,.409,-7.083,.202,.021,.038,p.metal,brushed);
   m.disc(x,.686,-7.698,.165,.045,p.dark,brushed,18);
   m.disc(x,.911,-7.698,.024,.432,p.metal,brushed,8);
   m.disc(x,1.217,-7.698,.216,.291,glow,luminous,22);
   for(let y of [1.074,1.361])f.disc(x,y,-7.698,.223,.023,p.metal,brushed,22);
   if(s<0)books(x+.12,.666,-7.263,2);
   hit(x,-7.543,.884,.882,.665)
  }
  B(bed,.144,-6.372,2.551,.222,2.927,p.dark,oak);
  F(bed,.236,-6.372,2.573,.036,2.947,glow,luminous);
  B(bed,.323,-6.372,2.962,.141,3.222,p.wood,oak,.044);
  B(bed,.553,-6.372,2.811,.344,3.141,ivory,wool,.123);
  hit(bed,-6.372,2.975,3.229,.822);
  for(let s of [-1,1]){
   B(bed+s*.68,1.01,-7.704,1.273,.681,.298,ivory,wool,.137,[-.24,0,-.04*s]);
   B(bed+s*.688,.928,-7.401,1.214,.487,.293,linen,wool,.14,[-.47,.054*s,.036*s]);
   B(bed+s*.515,.969,-7.146,.806,.499,.231,s<0?p.accent:p.soft,wool,.112,[-.18,-.054*s,.103*s])
  }
  // Curved side drops and a hem that falls over the foot of the bed.
  function fabric(throwOver){
   const xs=[-1.49,-1.478,-1.45,-1.4];
   for(let i=-12;i<=12;i++)xs.push(i*.11);
   xs.push(1.4,1.45,1.478,1.49);
   const zs=throwOver?[-5.92,-5.887,-5.8,-5.68,-5.56,-5.44,-5.32,-5.23,-5.198]:
    [-7.18,-7.07,-6.99,-6.93,-6.84,-6.72,-6.55,-6.35,-6.15,-5.95,-5.75,-5.55,-5.35,-5.15,-4.952,-4.857,-4.801,-4.768,-4.755];
   const grid=zs.map((z,j)=>xs.map((x,i)=>{
    const e=Math.min(i,xs.length-i-1),side=[.478,.16,.085,.032][e]||0;
    const end=throwOver?0:([.411,.161,.079,.023][zs.length-1-j]||0);
    const wave=.014*sin(x*15+z*2)+.008*cos(23*x-5*z)+.007*sin(z*14+3*x);
    const lift=throwOver?.052+((j===1||j===7)?.012:0):j===2?.033:0;
    return [bed+x+Math.sign(x)*(side*(wave+.02)+(throwOver?.023:0)),.817+wave+lift-Math.max(side,end),z+.017*sin(4*x+z)]
   }));
   for(let j=1;j<zs.length;j++)for(let i=1;i<xs.length;i++){
    const col=throwOver?(j===2||j===7?p.soft:p.accent):(j<4?linen:ivory);
    m.face(grid[j-1][i-1],grid[j][i-1],grid[j][i],grid[j-1][i],col,wool)
   }
  }
  fabric(false);fabric(true);
  B(-1.039,2.033,-8.006,1.45,4.066,.832,p.dark,oak);
  for(let s of [-1,1]){
   let x=-1.039+.359*s;
   B(x,1.632,-7.556,.702,3.086,.081,p.wood,oak);
   B(x,3.601,-7.556,.702,.818,.081,p.wood,oak);
   F(-1.039+.089*s,1.227,-7.471,.029,1.06,.088,p.metal,brushed)
  }
  hit(-1.039,-7.926,1.45,.998,4.07,'wall');
  act(-2.04,-5.43,'rest','在卧室休息',2.05);
  // A short media wall shields the bed while admitting daylight from both sides.
  B(-5.117,1.81,-2.26,3.731,2.34,.284,p.stone,travertine);
  B(-5.117,3.009,-2.26,5.092,.094,.376,p.wood,oak);
  B(-5.117,.325,-2.26,5.092,.65,.284,p.wood,oak);
  for(let s of [-1,1])for(let i=0;i<6;i++)B(-5.117+s*(1.922+i*.119),1.79,-2.26,.057,2.354,.246,p.wood,oak,0,[0,.28*s,0]);
  hit(-5.117,-2.26,5.092,.376,3.06,'wall');
  B(-5.117,1.821,-2.051,2.684,1.551,.13,ink,plain,.043);
  B(-5.117,1.821,-1.981,2.626,1.492,.021,0x233441,brushed);
  F(-5.117,1.068,-1.971,.12,.008,.009,glow,luminous);
  B(-5.117,.377,-1.816,4.274,.472,.623,p.wood,oak);
  B(-5.117,.641,-1.816,4.327,.064,.681,p.stone,travertine);
  for(let j=-2;j<=2;j++)F(-5.117+j*.853,.376,-1.494,.834,.408,.043,p.light,oak);
  F(-5.117,.747,-1.816,1.362,.145,.163,p.dark,plain,.031);
  books(-3.48,.674,-1.809,3);
  hit(-5.117,-1.816,4.327,.681,.675);
  dressing(c);
  // Recessed appliances, continuous stone splashback and undercabinet light.
  B(3.723,.48,-7.902,5.022,.954,.982,p.dark,oak);
  B(3.723,1.011,-7.902,5.091,.115,1.034,p.stone,travertine);
  B(3.723,1.726,-8.364,5.091,1.31,.132,p.light,travertine);
  B(3.723,2.887,-8.126,5.089,1.083,.615,p.dark,oak);
  B(3.723,2.319,-8.126,5.1,.054,.633,p.metal,brushed);
  F(3.723,2.279,-7.913,5.012,.027,.062,glow,luminous);
  for(let i=0;i<6;i++){
   const x=1.618+i*.842;
   B(x,2.887,-7.781,.823,1.048,.067,style===1?p.light:p.wood,oak);
   if(i===4)continue;
   B(x,.522,-7.382,.821,.833,.058,p.wood,oak);
   F(x,.749,-7.349,.813,.012,.011,p.dark);
   F(x,.845,-7.314,.277,.026,.041,p.metal,brushed)
  }
  hit(3.723,-7.89,5.1,1.113,1.07,'wall');
  hit(3.723,-8.07,5.1,.715,3.435,'wall',2.265);
  // Sink and swan neck tap.
  F(2.417,1.072,-7.83,1.101,.023,.683,p.metal,brushed);
  F(2.417,1.086,-7.83,.993,.012,.574,ink,brushed);
  f.disc(2.417,1.094,-7.83,.065,.006,p.metal,brushed,12);
  f.pipe([[2.417,1.073,-8.201],[2.417,1.428,-8.201],[2.417,1.528,-8.054],[2.417,1.452,-7.87],[2.417,1.377,-7.87]],.029,p.metal,brushed,8,15);
  // Recessed stone board with a rail, drying cloth and chopping boards.
  F(3.672,1.962,-8.167,1.186,.031,.036,p.dark,brushed);
  for(const k of sides)F(3.672+k*.574,1.956,-8.227,.033,.053,.162,p.metal,brushed);
  for(let j=0;j<2;j++){
   const x=3.822+.242*j,h=1.498+.142*j;
   F(x,1.206,-8.182,.21,.273,.057,p.wood,oak,.024);
   F(x,1.294,-8.182,.067,.147,.037,p.wood,oak);
   f.hoop(x,1.364,-8.182,.026,.008,p.metal,brushed,'z',10);
   F(x,(h+1.926)/2,-8.155,.029,1.926-h,.033,p.metal,brushed);
   f.hoop(x,1.932,-8.16,.032,.007,p.dark,brushed,'x',12);
   f.bulb(x,h,-8.162,.063,.093,.019,p.metal,brushed)
  }
  for(let j=0;j<14;j++){
   const edge=i=>[3.157+.029*i,1.958,-8.139+.019*cos(i*1.69)];
   const lip=i=>[3.154+.03*i,1.496+.014*cos(i*.7),-8.126+.021*cos(i*1.69)];
   f.face(edge(j),edge(j+1),lip(j+1),lip(j),j===2||j===11?p.accent:ivory,wool)
  }
  // Flush hob, oven and exhaust.
  const hob=4.986;
  B(hob,.517,-7.371,.821,.842,.092,ink,brushed);
  F(hob,.458,-7.318,.717,.54,.021,0x465157,plain);
  F(hob,.687,-7.276,.721,.042,.087,p.metal,brushed);
  for(let j=-1;j<=1;j++)f.pole([hob+j*.252,.839,-7.324],[hob+j*.252,.839,-7.255],.05,p.metal,brushed,12);
  B(hob,1.087,-7.85,1.15,.041,.76,ink,brushed);
  for(let s of [-1,1])f.hoop(hob+s*.277,1.111,-7.85,.206,.009,0x9b9891,plain,'y',22);
  B(hob,2.236,-7.971,1.26,.149,.878,p.metal,brushed);
  F(hob,2.157,-7.844,1.097,.024,.344,ink);
  B(6.916,1.413,-7.807,1.264,2.821,1.224,p.dark,brushed,.042);
  for(let s of [-1,1]){
   B(6.916+.314*s,1.84,-7.159,.611,1.941,.106,p.light,brushed,.033);
   F(6.916+.092*s,1.768,-7.069,.037,.768,.081,p.metal,brushed)
  }
  B(6.916,.468,-7.159,1.242,.765,.106,p.light,brushed,.031);
  F(6.916,.713,-7.069,.891,.028,.081,p.metal,brushed);
  hit(6.916,-7.737,1.264,1.394,2.826,'wall');
  act(4.94,-6.385,'cook','在厨房做饭',2.1);
  if(level>=2){
   // Waterfall stone breakfast bar, two upholstered stools.
   B(4.68,.501,-4.146,3.478,1.002,.903,p.wood,oak);
   B(4.68,1.043,-4.046,3.628,.088,1.265,p.stone,travertine,.031);
   for(let j=0;j<26;j++)F(3.018+j*.133,.516,-3.661,.067,.883,.066,p.light,oak);
   for(let s of [-1,1]){
    B(4.68+1.772*s,.506,-4.046,.084,1.012,1.265,p.stone,travertine);
    let x=4.68+s*.748;
    m.disc(x,.059,-3.149,.269,.112,p.dark,brushed,18);
    m.disc(x,.367,-3.149,.057,.588,p.metal,brushed,10);
    m.disc(x,.719,-3.149,.294,.142,p.accent,wool,20);
    f.hoop(x,.298,-3.149,.207,.017,p.metal,brushed,'y',18);
    F(x,.298,-3.149,.413,.022,.029,p.metal,brushed);
    hit(x,-3.149,.591,.591,.792);
    pendant(x,-4.05,2.375,.218)
   }
   hit(4.68,-4.046,3.628,1.265,1.088,'wall');
   bowl(3.586,1.087,-4.034);cup(5.397,1.087,-3.864,ivory)
  }else bowl(3.658,1.069,-7.844);
  if(level===3){
   B(1.591,1.422,-7.925,.652,.707,.508,p.accent,brushed,.069);
   F(1.591,1.323,-7.641,.529,.421,.102,ink);
   F(1.591,1.136,-7.548,.557,.073,.319,p.metal,brushed);
   F(1.591,1.573,-7.575,.589,.143,.313,p.metal,brushed);
   f.disc(1.591,1.467,-7.505,.073,.078,ink,brushed,14);
   cup(1.591,1.174,-7.517,ivory);
   for(let i=0;i<4;i++)f.disc(5.83,1.092+.176*i,-7.919,.094,.167,i===3?p.metal:p.wood,oak,16)
  }
  // Low sectional facing the screen, stepped round tables and task lamp.
  const sx=-4.657;
  rug(sx,.864,5.152,4.627);
  B(sx,.189,2.246,4.068,.243,1.23,p.dark,oak,.049);
  B(sx,.666,2.809,4.138,1.122,.344,p.soft,wool,.129);
  for(let s of [-1,1]){
   for(let k of [-1,1])m.disc(sx+s*1.842,.051,2.246+k*.477,.072,.099,p.metal,brushed,10);
   B(sx+s*1.953,.547,2.241,.326,.807,1.423,p.soft,wool,.151);
   B(sx+s*1.456,.839,2.184,.647,.622,.228,s>0?p.accent:p.wood,wool,.112,[.24,s*.17,s*.126])
  }
  for(let j=-1;j<=1;j++){
   B(sx+j*1.19,.447,2.086,1.179,.319,1.121,linen,wool,.113);
   B(sx+j*1.19,.927,2.502,1.182,.827,.301,p.soft,wool,.131,[.191,0,0])
  }
  hit(sx,2.25,4.244,1.452,1.341);
  if(level===3){
   B(sx-1.19,.186,.993,1.176,.324,1.06,p.dark,oak,.046);
   B(sx-1.19,.447,.993,1.179,.319,1.054,linen,wool,.113);
   hit(sx-1.19,.993,1.181,1.066,.613)
  }
  for(let j=0;j<2;j++){
   const x=sx+.068+j*.939,z=.046+j*.495,r=j?.448:.688,h=j?.408:.561;
   m.disc(x,h/2,z,r*.545,h-.03,p.wood,oak,24);
   m.disc(x,h,z,r,.078,j?p.accent:p.stone,travertine,32);
   f.disc(x,h-.053,z,r*.949,.027,p.metal,brushed,30);
   hit(x,z,1.86*r,1.86*r,h+.04);
   if(j)cup(x,h+.039,z,ivory);else books(x-.109,h+.039,z,2)
  }
  pendant(sx,.021,2.608,.536);
  m.disc(-2.086,.061,2.623,.334,.102,p.dark,brushed,24);
  m.disc(-2.086,.926,2.623,.031,1.724,p.metal,brushed,8);
  m.disc(-2.086,1.837,2.623,.326,.379,glow,luminous,24);
  f.disc(-2.086,2.026,2.623,.328,.039,p.metal,brushed,24);
  hit(-2.086,2.623,.653,.653,2.05);
  // Four place settings at the window, timber underframe and raked chair backs.
  const dx=4.281,dz=1.274;
  B(dx,.847,dz,2.994,.124,1.512,p.wood,oak,.054);
  B(dx,.741,dz,2.668,.101,1.213,p.metal,brushed);
  F(dx,.916,dz,.52,.013,1.507,p.accent,wool);
  hit(dx,dz,2.994,1.512,.914);
  pendant(dx,dz,2.284,.442);
  for(let s of [-1,1])for(let k of [-1,1]){
   const x=dx+s*.805,z=dz+k*1.106;
   B(dx+s*1.184,.365,dz+k*.48,.116,.73,.123,p.dark,oak);
   B(x,.493,z,.762,.157,.736,p.soft,wool,.071);
   B(x,.918,z+k*.362,.742,.642,.141,p.accent,wool,.068,[k*.136,0,0]);
   for(let a of [-1,1])for(let b of [-1,1])
    m.pole([x+a*.319,.02,z+b*.314],[x+a*.251,b===k?.778:.49,z+b*.286],.039,p.wood,oak,8);
   hit(x,z+k*.054,.776,.864,1.25);
   const pz=dz+k*.398;
   F(x,.917,pz,.782,.014,.525,p.soft,wool);
   f.disc(x,.94,pz,.222,.027,ivory,plain,22);
   f.disc(x,.957,pz,.193,.009,p.light,plain,22);
   F(x+.285*k,.942,pz,.027,.015,.314,p.metal,brushed);
   F(x-.285*k,.942,pz,.036,.015,.314,p.metal,brushed)
  }
  m.disc(dx,1.067,dz,.144,.296,p.light,travertine,22);
  f.disc(dx,1.233,dz,.096,.073,p.metal,brushed,18);
  for(let j=0;j<5;j++){
   const a=j*2.4,x=dx+.198*cos(a),z=dz+.187*sin(a),y=1.48+.12*cos(a*3);
   f.pole([dx,1.231,dz],[x,y,z],.009,p.leaf,plain,5);
   f.bulb(x,y,z,.079,.091,.079,j%2?ivory:0xd79075)
  }
  plant(f,6.791,0,3.722,1.168);
  hit(6.791,3.722,.656,.656,1.39);
 }
 function market(c){
  const {m,f,hit,act,p,level,pendant,sign,plant,goods}=c;
  const shelves=[],slots=[];
  const price=s=>s.stock?'单价 '+s.price+'    /    库存 '+s.stock:'暂时售罄';
  const item=s=>s.name;
  function row(x,y,z,n,step,size,side=false){
   const rack=[];
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*step;
    rack.push([x+(side?0:u),y,z+(side?u:0),size])
   }
   shelves.push(rack)
  }
  wrapDesk(c);
  // Counter with a ribbed front, inset illuminated reveal and a swivel till.
  const counter=-4.347;
  m.panel(0,.518,counter,5.351,1.031,1.414,p.accent,oak,.089);
  for(let j=-21;j<=21;j++){
   m.panel(j*.12,.512,counter+.721,.054,.838,.074,p.wood,oak)
  }
  m.panel(0,1.059,counter,5.541,.125,1.527,p.light,travertine,.051);
  m.panel(0,.97,counter+.743,5.253,.031,.034,honey,luminous);
  m.panel(0,.596,counter+.793,2.451,.707,.087,p.dark,brushed,.018);
  sign(0,.596,counter+.84,2.37,.659,item,price);
  hit(0,counter,5.526,1.608,1.125);
  act(0,-2.704,'shop','柜台交易',2.386);
  m.disc(1.841,1.165,counter,.252,.086,p.dark,brushed,18);
  m.pole([1.841,1.206,counter],[1.841,1.536,counter-.112],.065,p.metal,brushed);
  m.panel(1.841,1.55,counter-.072,.873,.564,.083,p.dark,brushed,.036,[-.141,0,0]);
  m.panel(1.841,1.541,counter-.023,.785,.476,.019,0x355551,plain,0,[-.141,0,0]);
  for(let j=0;j<3;j++)f.panel(1.739,1.645-.102*j,counter+.012+.014*j,.409-.081*j,.028,.014,0xa6efd1,luminous);
  f.panel(1.841,1.17,counter+.436,.518,.084,.317,p.dark,brushed,.027);
  for(let j=0;j<5;j++)for(let i=0;i<3;i++)
   f.panel(1.841+.084*(j-2),1.219,counter+.431+.076*(i-1),.064,.021,.046,j===4?p.accent:p.light);
  plant(m,-2.213,1.123,counter,.511);
  // Wall display and timber ribs frame the shop sign at the end of the aisle.
  m.panel(0,2.03,-8.335,5.996,4.054,.158,p.dark,oak);
  for(let j=-15;j<=15;j++)m.panel(j*.19,2.01,-8.181,.103,4,.114,p.wood,oak);
  m.panel(0,2.49,-8.034,4.748,1.28,.159,p.metal,brushed);
  sign(0,2.49,-7.942,4.642,1.194,s=>s.owner,'TWINBERRY    /    MARKET',0,'name');
  hit(0,-8.225,5.99,.445,4.05,'wall');
  for(const k of sides){
   const x=k*5.198;
   // Rear display shelving with under-shelf strips, drawers and handles.
   m.panel(x,1.856,-8.316,4.21,3.712,.185,p.soft,oak);
   m.panel(x,.384,-7.892,4.172,.76,.938,p.wood,oak,.036);
   for(let j=-1;j<=1;j++){
    const u=x+j*1.323;
    m.panel(u,.402,-7.398,1.302,.606,.057,p.light,travertine);
    f.panel(u,.609,-7.332,.384,.037,.087,p.metal,brushed)
   }
   for(const j of sides)m.panel(x+2.088*j,1.871,-7.887,.083,3.715,.906,p.dark,brushed);
   for(let i=0;i<5;i++){
    const y=.814+.702*i;
    m.panel(x,y,-7.87,4.183,.096,.879,p.wood,oak);
    if(i>0)m.panel(x,y-.051,-7.537,3.936,.019,.074,cream,luminous);
    if(i<4)row(x,y+.051,-7.803,7,.526,1.336)
   }
   hit(x,-7.874,4.275,1.034,3.767,'wall');
   // Large stepped shop windows, readable both from the street and inside.
   const u=k*4.854;
   m.panel(u,.237,3.898,4.781,.467,1.416,p.wood,oak,.056);
   m.panel(u,.544,3.898,4.852,.156,1.463,p.light,travertine,.047);
   m.panel(u,.493,4.637,4.579,.031,.014,honey,luminous);
   m.panel(u,.791,3.574,2.886,.354,.788,p.accent,oak,.047);
   row(u,.972,3.564,5,.527,1.557);
   row(u,.621,4.302,6,.623,1.167);
   plant(m,u+1.91*k,.624,3.663,.818);
   m.panel(u-k*1.546,1.604,4.412,1.605,.544,.062,p.dark,brushed);
   for(const j of sides)f.pole([u-k*1.546+.577*j,1.818,4.412],[u-k*1.546+.577*j,4.078,4.412],.008,p.metal,brushed,6);
   sign(u-k*1.546,1.604,4.449,1.537,.475,item,s=>s.stock?'单价 '+s.price:'售罄');
   hit(u,3.898,4.85,1.465,1.512);
   // Two freestanding gondolas, with a clear route back to the register.
   const v=k*4.209;
   m.panel(v,.464,-.341,1.778,.915,3.436,p.wood,oak,.079);
   m.panel(v,.945,-.341,1.893,.117,3.548,p.light,travertine,.038);
   m.panel(v,1.196,-.341,.566,.423,3.337,p.accent,oak,.044);
   row(v,1.41,-.341,6,.53,1.353,true);
   for(const j of sides)row(v+.58*j,1.008,-.341,7,.439,1.059,true);
   hit(v,-.341,1.889,3.553,1.416);
   sign(v,.524,1.383,1.503,.468,item,price);
   pendant(v,-.425,2.648,.464);pendant(v,3.365,2.412,.312);
   pendant(k*1.581,counter,2.548,.353);
   const side=k*7.186;
   plant(m,side,0,-2.586,1.49);hit(side,-2.586,.773,.773,1.873);
   if(level>1){
    m.panel(side,.377,-5.156,.752,.753,3.333,p.wood,oak);
    for(let i=0;i<3;i++){
     m.panel(side,.808+i*.888,-5.156,.968,.089,3.397,p.light,travertine);
     row(side,.856+i*.888,-5.156,5,.58,1.523,true)
    }
    for(const j of sides)m.panel(side,1.329,-5.156+j*1.672,.731,2.717,.078,p.dark,brushed);
    hit(side,-5.156,.969,3.403,3.171,'wall')
   }
  }
  if(level===3){
   // Suspended brass ring over the tasting aisle.
   for(const r of [1.572,1.305]){
    m.hoop(0,3.161,-.418,r,.037,p.metal,brushed,'y',48);
    m.hoop(0,3.114,-.418,r,.021,honey,luminous,'y',48)
   }
   for(let j=0;j<6;j++){
    const x=1.572*sin(j*PI/3),z=-.418+1.572*cos(j*PI/3);
    m.pole([x,3.155,z],[x,4.1,z],.012,p.dark,brushed,6)
   }
   hit(0,-.418,3.18,3.18,3.206,'wall',3.083)
  }
  if(c.cart)row(c.cart[0],1.206,c.cart[1],8,.455,1.273);
  // Fill one place on every shelf before adding a second row of samples.
  // Only a product change rebuilds the prototype. Stock changes move
  // the draw range, never geometry, prices, ownership or shelf positions.
  for(let j=0;j<8;j++)for(const rack of shelves)if(rack[j])slots.push(rack[j]);
  let sample,shown;
  c.restock=(stock,id)=>{
   if(!sample||id!==shown){
    if(sample){sample.removeFromParent();sample.geometry.dispose();sample.dispose()}
    const temp=new T.Group(),b=model(temp,false);
    merchandise(b,0,0,0,1,id);b.end();
    const {geometry,material}=temp.children[0];
    sample=new T.InstancedMesh(geometry,material,slots.length);
    sample.name='在售陈列 · '+id;sample.receiveShadow=true;
    const matrix=new T.Matrix4();
    slots.forEach(([x,y,z,s],i)=>sample.setMatrixAt(i,matrix.makeScale(s,s,s).setPosition(x,y,z)));
    sample.computeBoundingSphere();m.parent.add(sample);shown=id
   }
   sample.count=stock?Math.min(slots.length,Math.max(1,Math.ceil(Math.sqrt(stock/12)*slots.length))):0;
   sample.visible=sample.count>0
  }
 }
 function mill(c){
  const {m,f,hit,act,p,level,pendant,move,goods,sign}=c;
  const iron=0x263c41,tin=0xabc3bf,copper=0xca713c,gold=0xf5bb6d,cream=0xffedd1;
  const berry=0xc1384a,blue=0x514375,green=0x73dbaa,twice=2*PI;
  const pair=[-1,1];
  exhibits(c);
  // The bays face the shopfront. Keep both the centre aisle and the viewing lane clear.
  for(const side of pair){
   const x=5.12*side;
   m.panel(x,.014,-.1,6.96,.024,1.96,iron);
   m.panel(x,.03,.84,6.92,.009,.054,gold);
   m.panel(side*1.67,.012,-2.24,.046,.02,11.48,p.metal,brushed);
   m.panel(x,3.71,.77,3.46,.99,.116,p.dark,oak,.045);
   for(const s of pair)m.pole([x+s*1.32,4.18,.77],[x+s*1.32,5.35,.77],.025,iron,brushed,8);
   hit(x,.77,3.46,.116,4.205,'wall',3.18);
   f.panel(x,3.196,.77,3.18,.025,.077,0xffe6ae,luminous);
   sign(x,3.71,.834,3.32,.88,side<0?'铜釜果酱':'木作工坊',side<0?'01   /   BERRY PRESERVES':'02   /   WOOD TURNING');
   pendant(x,2.68,3.52,.39);
   pendant(side*7.85,-3.64,3.57,.36);
   for(let i=0;i<4;i++){
    const xx=side*(2.5+1.74*i);
    m.panel(xx,2.22,-8.926,1.72,4.44,.105,i%2?p.wood:p.light,oak);
    m.panel(xx,4.43,-8.797,1.742,.11,.17,p.dark,brushed);
    f.panel(xx,4.36,-8.778,1.68,.025,.097,0xffdfa3,luminous);
   }
  }
  pendant(0,-5.75,3.72,.45);
  m.panel(0,2.22,-8.9,3.23,4.44,.13,p.accent);
  for(const s of pair)m.panel(1.59*s,2.22,-8.812,.037,4.44,.08,gold,brushed);
  // Two fruit in relief above the packing bench.
  for(const s of pair){
   const x=.419*s;
   m.bulb(x,3.17+s*.096,-8.81,.52,.57,.169,s>0?blue:berry);
   m.bulb(x*.8,3.83+s*.07,-8.78,.148,.319,.069,p.leaf,plain,[0,0,-s*.93]);
   f.bulb(x-.127,3.39+s*.096,-8.649,.106,.037,.016,cream,plain,[0,0,.48]);
  }
  function bench(x,z,w,d,h){
   m.panel(x,h-.073,z,w,.146,d,p.wood,oak,.025);
   m.panel(x,.24,z,w-.18,.069,d-.13,p.wood,oak);
   for(const s of pair)for(const a of pair)m.panel(x+s*(w/2-.154),h/2,z+a*(d/2-.137),.115,h,.115,iron,brushed);
  }
  function parcel(x,y,z,w,h,d){
   f.panel(x,y+h*.5,z,w,h,d,0xd6a771,oak);
   f.panel(x,y+h*.5,z,.067,h+.008,d+.008,p.accent);
   f.panel(x,y+.56*h,z+d/2+.006,w+.01,.046,.01,cream);
   f.panel(x,y+h+.006,z,w+.01,.01,.062,cream)
  }
  bench(0,-8.16,3.1,1.12,.95);
  hit(0,-8.16,3.1,1.12,1.76);
  for(let i=-1;i<=1;i++)parcel(i*.831,.28,-8.155,.753,.472,.833);
  for(const xx of [-.96,-.29]){
   parcel(xx,.95,-8.2,.614,.394,.532);
   parcel(xx,1.344,-8.2,.614,.394,.532)
  }
  for(let i=0;i<3;i++)goods(f,.36+.37*i,.95,-8.13,1.22,i%2);

  // Heat jacket, sight glass and manometer. The second kettle shares the feed pipe.
  function kettle(x,z,r){
   for(const sx of pair)for(const sz of pair){
    const a=x+sx*r*.57,b=z+sz*r*.57;
    m.disc(a,.54,b,.093,1.08,iron,brushed,10);
    f.disc(a,.071,b,.144,.12,tin,brushed,10)
   }
   m.bulb(x,1.03,z,r,.56,r,copper,brushed);
   m.disc(x,1.87,z,r,1.72,copper,brushed,36);
   m.bulb(x,2.723,z,r,.632,r,copper,brushed);
   for(const y of [1.04,2.61,2.753])m.disc(x,y,z,r+.048,.072,y===2.61?iron:gold,brushed,36);
   m.disc(x,3.4,z,.369,.23,iron,brushed,20);
   m.disc(x,3.518,z,.414,.052,gold,brushed,20);
   for(let i=0;i<18;i++){
    const a=i*twice/18;
    f.disc(x+(r+.013)*cos(a),2.807,z+(r+.013)*sin(a),.031,.044,tin,brushed,6)
   }
   for(const y of [1.29,2.37])f.panel(x-.41,y,z+r,.246,.102,.28,iron,brushed);
   f.panel(x-.41,1.83,z+r+.048,.145,1.074,.113,tin,brushed);
   f.panel(x-.41,1.671,z+r+.112,.112,.744,.033,berry);
   for(let i=0;i<9;i++)f.panel(x-.457,1.427+i*.103,z+r+.133,.073,.011,.012,cream);
   const gx=x+.329,gz=z+r+.14;
   m.pole([gx,1.94,gz-.31],[gx,1.94,gz],.312,iron,brushed,24);
   f.pole([gx,1.94,gz],[gx,1.94,gz+.025],.267,cream,plain,24);
   for(let i=-5;i<=5;i++){
    const a=i*.428;
    f.panel(gx+.217*sin(a),1.94+.217*cos(a),gz+.03,.018,.057,.012,i>2?berry:iron,plain,0,[0,0,-a])
   }
   f.panel(gx+.052,2.015,gz+.043,.026,.214,.016,berry,plain,0,[0,0,-.607]);
   hit(x,z,2*r+.07,2*r+.07,3.54,'wall')
  }
  kettle(-5.2,-4.74,1.45);
  if(level>=2){
   kettle(-2.552,-4.74,.967);
   m.pipe([[-2.552,3.51,-4.74],[-2.552,3.94,-4.74],[-2.91,4.13,-4.74],[-4.34,4.13,-4.74],[-4.69,3.943,-4.74],[-4.69,3.26,-4.74]],.091,tin,brushed,10,20);
  }
  m.pipe([[-5.2,3.527,-4.74],[-5.2,4.02,-4.74],[-5.2,4.27,-4.456],[-5.2,4.27,-.531],[-5.2,4.016,-.1],[-5.2,2.436,-.1]],.119,copper,brushed,14,26);
  for(const y of [2.7,3.2,3.84])f.disc(-5.2,y,-.1,.176,.087,gold,brushed,16);
  // Each dwell seats one jar below the nozzle. While indexing, the piston stays clear.
  const cycle=t=>t*.654%1;
  const ease=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
  const feed=t=>ease((cycle(t)-.56)/.44);
  const dip=t=>ease(cycle(t)*7)*ease((.53-cycle(t))*7);
  const z=-.1;
  m.panel(-5.2,.772,z,6.74,.268,.974,iron,brushed,.046);
  m.panel(-5.2,.934,z,6.706,.056,.87,0x41474b);
  for(let i=0;i<4;i++)for(const s of pair){
   const x=-8.23+i*2.02;
   m.panel(x,.37,z+s*.337,.117,.692,.114,tin,brushed);
   m.panel(x,.095,z+s*.337,.263,.116,.249,iron);
  }
  for(const s of pair){
   m.panel(-5.2,.87,z+s*.49,6.661,.078,.05,tin,brushed);
   m.panel(-5.2,1.094,z+s*.323,6.62,.034,.039,gold,brushed);
   for(let i=0;i<6;i++)m.panel(-8.4+1.28*i,1.015,z+s*.323,.033,.172,.031,iron);
   // Infeed and boxing hoods mask the loop seam.
   const x=-5.2+s*2.98;
   m.panel(x,1.703,z,.815,.173,1.083,p.accent,plain,.027);
   for(const a of pair)m.panel(x,1.243,z+a*.484,.804,.794,.102,p.accent);
   m.panel(x+.379*s,1.271,z,.059,.755,.933,p.accent);
   for(let i=-2;i<=2;i++)f.panel(x+.106*i,1.402,z+.544,.049,.244,.031,iron);
   m.panel(-5.2+s*.588,1.622,z-.355,.104,1.476,.166,tin,brushed);
  }
  m.panel(-5.2,2.36,z,1.387,.214,.876,p.accent,plain,.037);
  m.disc(-5.2,2.139,z,.23,.238,tin,brushed,18);
  m.disc(-5.2,2.04,z,.246,.066,iron,brushed,18);
  hit(-5.2,z,6.84,1.246,1.793,'wall');
  hit(-5.2,z,1.397,.943,2.472,'wall');
  move('灌装活塞',-5.2,1.853,z,b=>{
   b.disc(0,.176,0,.113,.485,tin,brushed,14);
   b.disc(0,-.023,0,.179,.105,copper,brushed,18);
   b.disc(0,-.148,0,.048,.15,tin,brushed,12);
  },(g,t)=>{g.position.y=1.853-.248*dip(t)});
  move('步进输送',-5.2,0,z,b=>{
   for(let i=-4;i<=3;i++){
    const x=.8*i;
    b.disc(x,1.156,0,.16,.383,berry,plain,12);
    b.disc(x,1.353,0,.132,.068,copper,plain,12);
    b.disc(x,1.159,0,.164,.172,cream,plain,12);
    b.panel(x,1.16,.164,.089,.089,.01,berry,plain,0,[0,0,.786])
   }
  },(g,t)=>{g.position.x=-5.2+.8*feed(t)});
  function consolePanel(x){
   m.panel(x,1.078,.443,.97,.623,.349,p.accent,plain,.037);
   f.panel(x-.13,1.115,.624,.507,.317,.028,iron);
   for(let j=0;j<4;j++)f.panel(x-.293+j*.108,1.076+.017*j,.641,.062,.114+.034*j,.014,0x315454);
   move(x<0?'灌装指示灯':'木作指示灯',x,1.019,.651,b=>{
    for(let j=0;j<4;j++)b.panel(-.293+j*.108,.057+.017*j,0,.062,.114+.034*j,.014,green,luminous)
   },(g,t,on)=>{g.visible=on;g.scale.y=.86+.14*cos(t*3.74)},x<0?0:1);
   for(const s of pair)f.pole([x+.287,1.094+s*.11,.61],[x+.287,1.094+s*.11,.68],.069,s<0?berry:gold,brushed,12);
   hit(x,.59,.984,.206,1.393,'wall',.763);
   act(x,1.4,'craft',x<0?'果酱灌装':'木作加工',2.22)
  }
  consolePanel(-3.35);
  // A lathe with a profiled blank, three-jaw chuck and travelling tool rest.
  const cx=5.15,cy=1.802;
  m.panel(cx,.921,z,5.62,.212,1.176,p.wood,oak,.033);
  for(const s of pair){
   const x=cx+2.025*s;
   m.panel(x,.446,z,1.29,.836,.989,p.accent,plain,.046);
   m.panel(x,.107,z,1.33,.138,1.045,iron);
   m.panel(x,1.449,z,.892,.946,.951,iron,brushed,.086);
   m.pole([x-.511,cy,z],[x+.511,cy,z],.412,p.accent,plain,24);
   m.pole([x-.741,cy,z],[x+.741,cy,z],.142,tin,brushed,18);
   for(let i=-2;i<=2;i++)f.panel(x+.125*i,.46,.407,.044,.357,.022,iron);
   m.panel(cx,1.097,z+s*.352,3.34,.127,.157,tin,brushed);
  }
  consolePanel(3.6);
  hit(cx,z,5.67,1.422,2.23,'wall');
  move('三爪卡盘与木坯',cx,cy,z,b=>{
   for(const s of pair){
    const x=1.35*s;
    b.pole([x-.093,0,0],[x+.093,0,0],.321,iron,plain,18);
    for(let j=0;j<3;j++){
     const a=twice*j/3;
     b.panel(x-s*.11,.177*cos(a),.177*sin(a),.214,.183,.118,tin,plain,0,[a,0,0])
    }
   }
   const contour=[[-1.29,.11],[-1.07,.11],[-.998,.224],[-.89,.224],[-.83,.171],[-.62,.166],[-.27,.294],[.25,.294],[.62,.166],[.83,.171],[.89,.224],[.998,.224],[1.07,.11],[1.29,.11]];
   const point=([u,r],a)=>[u,r*cos(a),r*sin(a)];
   for(let j=0;j<16;j++)for(let k=1;k<contour.length;k++){
    const l=contour[k-1],r=contour[k],a=twice*j/16,v=twice*(j+1)/16;
    b.face(point(l,a),point(l,v),point(r,v),point(r,a),k===3||k===11?p.accent:[0xf1c887,0xc89355,0xe5ad6e,0xd6a164][j%4])
   }
  },(g,t)=>{g.rotation.x=t*5.92},1);
  m.panel(cx,1.338,.316,1.42,.357,.235,p.accent);
  m.panel(cx,1.531,.289,1.387,.049,.323,tin,brushed);
  f.hoop(cx,1.291,.498,.164,.022,gold,brushed,'z',14);
  f.pole([cx,1.291,.423],[cx,1.291,.535],.039,iron,brushed,8);
  f.panel(cx,1.291,.498,.316,.029,.038,gold,brushed);

  // Hand tools hang above the workbench, with lumber stored in a separate rack.
  bench(5.521,-7.977,5.41,1.446,1.07);
  hit(5.521,-7.977,5.42,1.451,1.58);
  m.panel(5.52,2.329,-8.797,5.352,1.953,.125,iron);
  for(let i=0;i<7;i++){
   const x=3.35+i*.47,y=2.228+.099*cos(i);
   f.pole([x,y-.589,-8.622],[x,y+.134,-8.622],.055,p.wood,oak,9);
   f.pole([x,y-.438,-8.622],[x,y-.177,-8.622],.068,gold,brushed,9);
   f.panel(x,y+.268,-8.625,i<3?.292:.121,i<3?.171:.43,.123,tin,brushed);
  }
  for(let j=0;j<2;j++){
   const y=1.763+j*.705;
   m.panel(7.021,y,-8.535,1.911,.084,.662,p.wood,oak);
   for(let i=0;i<3;i++)goods(f,6.48+i*.54,y+.047,-8.47,1.435,1)
  }
  for(let i=0;i<4;i++){
   f.panel(4.18,1.125+i*.109,-7.887+i*.03,2.18,.099,.613,i%2?p.light:p.wood,oak,0,[0,i*.054,0])
  }
  m.panel(6.86,1.285,-7.919,1.251,.43,.723,p.accent);
  f.panel(6.86,1.419,-7.919,1.26,.047,.733,iron,brushed);
  f.panel(6.86,1.521,-7.919,.44,.081,.13,iron,brushed);
  for(const s of pair)f.panel(6.86+s*.406,1.404,-7.553,.104,.146,.033,gold,brushed);
  for(let i=0;i<6;i++){
   const z=-6.537+i*.469,h=2.27+.67*sin(i*1.92);
   m.panel(8.93,h*.5+.004,z,.149,h,.386,i%2?p.light:p.wood,oak,0,[0,0,-.134])
  }
  m.panel(8.658,.396,-5.361,.159,.791,2.962,iron);
  hit(8.96,-5.361,.793,2.969,2.96,'wall');

  // Open berry trays stacked on slatted skids.
  function crate(x,y,z,colour){
   m.panel(x,y+.069,z,1.334,.116,1.052,p.wood,oak);
   for(const s of pair){
    for(const a of pair)m.panel(x+.59*s,y+.341,z+.448*a,.092,.668,.083,p.wood,oak);
    for(let j=0;j<3;j++){
     const h=y+.207+j*.181;
     m.panel(x+.64*s,h,z,.061,.132,1.026,p.light,oak);
     m.panel(x,h,z+.492*s,1.308,.134,.071,p.light,oak)
    }
   }
   m.panel(x,y+.36,z,1.187,.366,.924,colour);
   f.panel(x,y+.383,z+.539,.595,.264,.027,colour);
   for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const a=x+(i-2)*.215+.049*cos(j*2.8),b=z+(j-1)*.267;
    f.bulb(a,y+.559+.041*sin(i*2+j),b,.109,.119,.109,colour);
    if((i+j)%3===0)f.bulb(a+.042,y+.669,b,.079,.021,.039,p.leaf)
   }
  }
  for(let i=0;i<2;i++){
   const x=-8.404,z=-5.326+1.354*i;
   crate(x,0,z,i?berry:blue);
   if(!i)crate(x,.682,z,berry);
   hit(x,z,1.352,1.078,i?.692:1.376);
  }

  // Level three adds a drill press behind the lathe.
  if(level===3){
   const x=4.586,z=-4.348;
   m.panel(x,.123,z,3.219,.238,1.824,iron,brushed,.042);
   m.panel(x,.589,z,2.862,.792,1.343,p.accent);
   m.panel(x,1.012,z,3.029,.151,1.682,tin,brushed);
   for(const s of pair){
    const u=x+s*1.282;
    m.panel(u,2.115,z,.189,2.123,.61,iron);
    f.panel(u,2.113,z+.314,.062,1.785,.044,gold,brushed);
    f.panel(x,.59,z+s*.681,2.633,.523,.034,iron);
   }
   m.panel(x,3.094,z,3.252,.453,1.397,p.accent,plain,.061);
   m.panel(x,2.924,z+.723,2.831,.035,.07,cream,luminous);
   m.disc(x,1.168,z,.685,.172,p.wood,oak,24);
   m.disc(x,1.257,z,.536,.024,p.light,oak,24);
   move('木坯钻床',x,2.306,z,b=>{
    b.disc(0,.501,0,.137,1.041,tin,brushed,16);
    b.disc(0,.068,0,.252,.442,iron,brushed,16);
    b.disc(0,-.166,0,.221,.061,gold,brushed,16);
    b.disc(0,-.453,0,.038,.539,tin,brushed,10);
   },(g,t)=>{g.position.y=2.306-.352*dip(t)},1);
   hit(x,z,3.263,1.831,3.338,'wall');
  }
 }
 return {make,outer,thresholds,merchandise}
})();
