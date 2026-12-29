// Bronzed planters, folded foliage sprays, bentwood furniture and a
// recirculating rain veil. All details are generated on the island.
const GalleriaGarden10=(()=>{
 const {min,max,PI,abs,cos,sin,sqrt,floor,ceil,hypot}=Math,twopi=2*PI;
 const {hash,oak,travertine:marble,brushed:metal,luminous:lit,plain,wool,softGlass}=R8;
 const {hexColour}=GalleriaDesign10;
 const warm=0xffdc94,milk=0xfffbef,bronze=0xb18b56;
 const shapes=new Map();
 function lathe(m,x,y,z,profile,col,mat,n=36){
    const key=n+'|'+profile.flat().join(',');
    if(!shapes.has(key))shapes.set(key,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n));
    m.primitive(shapes.get(key),x,y,z,1,1,1,col,mat)
 }
 // A leaf is cut around its silhouette and midrib, rather than drawn
 // as a solid triangular card. Both faces receive some transmitted light.
 const atlases=new Map();
 function foliage(kind){
    if(atlases.has(kind))return atlases.get(kind);
    const palm=kind==='palm',pine=kind==='cedar',bloom=kind==='blossom',willow=kind==='willow';
    const texture=R8.canvasTexture(512,512,p=>{
       const f=(n,j)=>hash(n+18,j+22);
       function bud(x,y,angle,r,lum){
          p.save();p.translate(x,y);p.rotate(angle);
          for(let j=0;j<5;j++){
             p.rotate(twopi/5);
             p.fillStyle=j%2?'#ffdae1':'#fff7ed';
             p.beginPath();p.ellipse(0,-r*.62,r*.385,r*.575,0,0,twopi);p.fill()
          }
          p.fillStyle='#ffdfa7';p.beginPath();p.arc(0,0,r*.235,0,twopi);p.fill();p.restore()
       }
       function blade(x,y,a,l,w,q){
          const glow=Math.round(141+109*q);
          p.save();p.translate(x,y);p.rotate(a);p.scale(w,l);
          p.beginPath();p.moveTo(0,0);p.bezierCurveTo(-.48,-.24,-.74,-.55,0,-1);
          p.bezierCurveTo(.69,-.62,.57,-.29,0,0);
          const rgb=(r,g,b)=>'rgb('+[r,g,b].map(k=>Math.round(k*glow)).join(',')+')';
          const hue=p.createLinearGradient(-.36,0,.38,0);
          hue.addColorStop(0,rgb(.57,.672,.451));hue.addColorStop(.445,rgb(.75,.84,.556));
          hue.addColorStop(.491,rgb(.99,1,.713));hue.addColorStop(.55,rgb(.78,.861,.638));hue.addColorStop(1,rgb(.952,.971,.819));
          p.fillStyle=hue;p.fill();p.restore()
       }
       p.lineCap='round';p.strokeStyle='#827554';
       if(palm){
          // A pinnate frond. The rachis bends across the blade and each
          // leaflet has a distinct end. Leave a clear border for mipmaps.
          p.beginPath();p.moveTo(256,504);p.quadraticCurveTo(273,269,253,20);p.lineWidth=6;p.stroke();
          for(let i=0;i<23;i++)for(let side of [-1,1]){
             const t=(i+f(i,side)*.52)/23,y=470-407*t,x=256+8*sin(PI*t)-t*3;
             const vx=side*(.765+.225*f(i,side+92))*207*sin((.187+.812*t)*PI)**.713;
             const vy=-min(y-13,(79+79*t)*(.81+.22*f(i,side+8)));
             const w=9.3*(1-.65*t)*(.62+.74*f(i,side+13));
             const grad=p.createLinearGradient(x,y,x+vx,y+vy);
             grad.addColorStop(0,'#97a56a');grad.addColorStop(.38,i%2?'#fffdda':'#e4ebae');
             grad.addColorStop(.56,'#a4b179');grad.addColorStop(1,'#cdda99');
             p.fillStyle=grad;p.beginPath();p.moveTo(x,y+2);
             p.bezierCurveTo(x+.32*vx,y-.12*w,x+vx*.72,y+.33*vy+w,x+vx,y+vy);
             p.quadraticCurveTo(x+.606*vx,y+.25*vy-1.5*w,x,y-8);p.fill();
          }
          blade(254,107,.028,94,13,.91)
       }else if(kind==='cascade'||kind==='bedding'||kind==='floret'){
          const trailing=kind==='cascade',pink=kind==='floret';
          // A woody centre with a number of finer, asymmetric shoots.
          for(let j=0;j<(trailing?6:15);j++){
             const u=(j%2?1:-1)*(.16+.84*f(j,43)),h=trailing?(.64+.338*f(j,53)):(.784-.31*abs(u)+.196*f(j,66));
             const end=trailing?u*147:u*211;
             const line=t=>[256+end*(.301+.699*t)+cos(8*t+j)*t*19,507-h*t*444];
             p.beginPath();p.moveTo(...line(0));
             for(let i=1;i<=14;i++)p.lineTo(...line(i/14));
             p.lineWidth=4;p.strokeStyle='#8d985f';p.stroke();
             for(let i=0;i<19;i++){
                const t=(i+.4)/19,v=j*29+i,[x,y]=line(t);
                const a=(i%2?1:-1)*(.43+f(v,19)*.946)+u*.23;
                const l=min(y-6,249-abs(x-256),(.595+.512*f(v,7))*(trailing?75:88));
                if(l<8)continue;
                blade(x,y,a,l,l*(trailing?.816:.56),.6*t+.391*f(v,11));
                if(pink&&t>.69&&f(v,6)>.6)bud(x,y-12,a,9+f(v,44)*12,.9)
             }
          }
       }else{
          for(let i=0;i<(willow?6:9);i++){
             const s=i%2?1:-1,d=i/9;
             const u=256+166*s*sqrt(1-d)*(.56+.5*f(i,99)),v=87+(1-d)*179;
             p.lineWidth=3.2;p.beginPath();p.moveTo(256,506);p.quadraticCurveTo(255,366,u,v);p.stroke();
             const N=willow?11:pine?31:17;
             for(let j=0;j<N;j++){
                const t=(j+.24)/N,fork=2*t*(1-t),x=256*(1-t)**2+255*fork+t*t*u;
                const y=506*(1-t)**2+366*fork+v*t*t,seed=i*37+j;
                const a=(j%2?1:-1)*(.31+.93*f(seed,24))+s*.41;
                const l=min(y-8,(pine?91:willow?104:62)*(.62+.754*f(seed,78)));
                blade(x,y,a,l,l*(pine?.088:willow?.135:.524),f(seed,32)*.74+t*.26);
                if(bloom&&j>7&&f(seed,77)>.36)bud(x,y-14,seed,11+f(seed,37)*13,.9)
             }
          }
       }
    },'枝梢 · '+kind);
    texture.anisotropy=4;
    const mat=new T.MeshPhongMaterial({map:texture,vertexColors:true,side:T.DoubleSide,alphaTest:.31,shininess:18,specular:0x182017});
    mat.userData.islandLight=mat.userData.hasShopFill=true;
    mat.name='室内乔木 · '+kind;
    mat.customProgramCacheKey=()=>'indoor-leaves-v4';
    mat.onBeforeCompile=sh=>{
       sh.uniforms.duskHall=nightMix;
       sh.fragmentShader='uniform float duskHall;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 nleaf=inverseTransformDirection(normal,viewMatrix);
        outgoingLight=diffuseColor.rgb*(.622+.28*abs(nleaf.y)+.234*duskHall)+.469*outgoingLight;
        #include <opaque_fragment>`)
    };
    atlases.set(kind,mat);return mat
 }
 function sprays(g,m,kind,seed,k,leaf,at=[0,0,-.153],mult=1){
    const points=[],tints=[],normals=[],uv=[],ix=[];
    const willow=kind==='willow',palm=kind==='palm',cedar=kind==='cedar',bloom=kind==='blossom';
    const rand=(i,j)=>hash(i+Math.round(seed*377),j+11),normal=new V(),base=new V();
    const h=(k>1?3.37:3.828+rand(0,13)*.94)*mult;
    const bark=kind==='silver'?0x957665:0x845735;
    const palette=new T.Color(bloom?0xffe5e6:leaf).lerp(new T.Color(bloom?0xf8a7bf:0x6aa449),bloom?.3:.47);
    const spot=(x,y,z)=>[at[0]+x,at[1]+y,at[2]+z];
    function blade(a,b,c,angle,w,shade){
       const dx=w*cos(angle),dz=-w*sin(angle);
       const i=points.length/3;
       const colour=palette.clone().multiplyScalar(shade);
       normal.set(dx,0,dz).cross(base.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize();
       for(const [p,t] of [[a,0],[b,.5],[c,1]])for(const d of [-1,1]){
          points.push(p[0]+dx*d,p[1],p[2]+dz*d);uv.push(d===1?1:0,t);
          normals.push(normal.x,normal.y,normal.z);tints.push(colour.r,colour.g,colour.b)
       }
       ix.push(i,i+1,i+3,i,i+3,i+2,i+2,i+3,i+5,i+2,i+5,i+4)
    }
    const twig=(a,b,w,c,t=7)=>m.pole(a,b,mult*w,c,oak,t);
    const lean=.13+rand(6,33)*.334;
    const A=spot(.13,.72*mult,0),B=spot(-lean*.44,1.74*mult,.066),C=spot(lean*.43,h*.648,-.11),D=spot(lean,h-.028,.076);
    twig(A,B,.134,bark,10);twig(B,C,.108,bark,9);twig(C,D,.087,bark,8);
    if(palm){
       for(let i=0;i<18;i++){
          const f=(i+.56)/18,a=i*2.39996+seed,l=mult*(1.988+.836*rand(i,31))*(1-.47*f**4),u=sin(a)*l,v=cos(a)*l;
          const tip=t=>[D[0]+u*t,D[1]+mult*((1.679+1.347*f)*t-(2.916-1.617*f)*t*t),D[2]+v*t];
          const mid=tip(.53);
          blade(D,mid,tip(1),a,(.767-.18*f+.17*rand(i,32))*mult,.66+rand(i,76)*.633+.29*f);
          twig(D,mid,.015,0x838749,5)
       }
    }else for(let i=0;i<17;i++){
       const f=i/17,a=i*2.39996+seed,s=sin(a),c=cos(a);
       const len=(willow?1.404-.71*f+.549*rand(i,55):cedar?1.62-f*1.25:1.225-.593*f+.615*rand(i,48))*mult;
       const high=(willow?.584+.45*f:cedar?.392+.644*f:.56+.38*f)*h;
       const stem=f<.4?B:f<.7?C:D;
       const shoulder=spot(len*.39*s,high-.37*mult,len*.39*c);
       const tip=spot(len*s,high+.32*mult,len*c);
       twig(stem,shoulder,.048,bark);twig(shoulder,tip,.029,bark,6);
       for(let j=0;j<7;j++){
          const r=i*8+j,t=j*2.399+seed;
          const scale=mult*(.46+.462*rand(r,53));
          const end=[tip[0]+sin(t)*scale*.65,tip[1]+mult*(rand(r,41)-.38),tip[2]+cos(t)*scale*.65];
          twig(tip,end,.012,bark,5);
          const lift=mult*(.36+.4*rand(r,66)),hang=mult*(willow?.94+rand(r,62)*.68:cedar?.291:bloom?.064:.228);
          const dx=sin(t)*scale,dz=cos(t)*scale;
          const mid=[end[0]+dx*.504,end[1]+lift*.57,end[2]+dz*.504];
          const edge=[end[0]+dx,end[1]+lift-hang,end[2]+dz];
          if(willow)edge[1]=max(at[1]+mult*2.34,edge[1]);
          blade(end,mid,edge,t,scale*(willow?.427:.671),(.618+rand(r,87)*.751)*(.817+f*.614));
          if(willow||bloom){
             const next=[edge[0]+dx*.144,edge[1]-(willow?.29:.17)*mult,edge[2]+dz*.144];
             const low=max(at[1]+1.553*mult,next[1]-(.34+rand(r,78)*.697)*mult);
             const tail=[next[0]+dx*.038,bloom?next[1]+.061:low,next[2]+dz*.083];
             if(willow){
                // Thin petioles stay attached to the trunk even at the
                // lowest mip level. Keep the free tips off the paving.
                const line=(p,q)=>m.face(p,q,[q[0]+.014,q[1],q[2]+.012],[p[0]+.014,p[1],p[2]+.012],0x526d3a,plain);
                line(end,mid);line(mid,edge);line(edge,next);line(next,tail)
             }
             blade(edge,next,tail,t+.411,scale*.317,.831+rand(r,42)*.53)
          }
       }
    }
    const geometry=new T.BufferGeometry();
    for(const [key,data,n] of [['position',points,3],['uv',uv,2],['color',tints,3],['normal',normals,3]])
       geometry.setAttribute(key,new T.Float32BufferAttribute(data,n));
    geometry.setIndex(ix);geometry.computeBoundingSphere();
    R8.draw(g,geometry,foliage(kind),'叶片与细枝',true)
 }
 // A terrace or gallery can carry thousands of groundcover plants. Keep
 // their curved, two-sided shoots in one indexed batch per species. Nothing
 // faces the camera, so the shadows and the view from the far bank agree.
 function sprayBatch(g,kind){
    const materials=g.userData.beds??=new Map();
    if(materials.has(kind))return materials.get(kind);
    const b={pos:[],uv:[],rgb:[],ix:[],normal:[]};
    materials.set(kind,b);return b
 }
 const leafNormal=new V(),along=new V(),tint=new T.Color();
 function shoot(g,kind,a,b,c,dx,dz,colour,sun=1){
    const {pos,uv,rgb,ix,normal}=sprayBatch(g,kind),i=pos.length/3;
    const n=leafNormal.set(dx,0,dz).cross(along.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]));
    if(n.lengthSq()<.0000001)return;
    n.normalize();tint.set(colour).multiplyScalar(sun);
    for(const [p,t] of [[a,0],[b,.5],[c,1]]){
       const s=.573+.575*t;
       for(const [v,u] of [[-1,0],[1,1]]){
          pos.push(p[0]+dx*v,p[1],p[2]+dz*v);uv.push(u,t);
          normal.push(n.x,n.y,n.z);rgb.push(tint.r*s,tint.g*s,tint.b*s)
       }
    }
    ix.push(i,i+1,i+3,i,i+3,i+2,i+2,i+3,i+5,i+2,i+5,i+4)
 }
 function plant(g){
    const batches=g.userData.beds;
    if(!batches)return;
    for(const [kind,b] of batches){
       if(!b.ix.length)continue;
       const geom=new T.BufferGeometry();
       for(const [key,data,n] of [['position',b.pos,3],['normal',b.normal,3],['color',b.rgb,3],['uv',b.uv,2]])
          geom.setAttribute(key,new T.Float32BufferAttribute(data,n));
       geom.setIndex(b.ix);geom.computeBoundingSphere();
       R8.draw(g,geom,foliage(kind),'花境 · '+kind,false)
    }
    delete g.userData.beds
 }
 // Tangent and outward directions follow the curved curb at each stop.
 function bed(g,edgeA,edgeB,inward,seed,size,flowers,drape){
    const dx=edgeB[0]-edgeA[0],dz=edgeB[2]-edgeA[2],d=hypot(dx,dz);
    if(d<.018)return;
    const tx=dx/d,tz=dz/d;
    const sign=(inward[0]-edgeA[0])*tz-(inward[2]-edgeA[2])*tx>0?-1:1;
    const nx=sign*tz,nz=-sign*tx;
    const count=ceil(d/(size*.437)),a0=edgeA[1]-.023,f=seed+91;
    const colours=[0x749d58,0x5d975a,0x619369,0x85a74c,0x91b36b];
    for(let j=0;j<count;j++){
       const v=f+j*181,w=hash(v,41),y=hash(v,178),t=(j+.252+.513*w)/count;
       const x=edgeA[0]+t*dx,z=edgeA[2]+t*dz;
       const at=(along,out,h)=>[x+(tx*along+nx*out)*size,a0+h*size,z+(tz*along+nz*out)*size];
       const col=colours[(v>>>0)%colours.length];
       const r=(.31+.174*y)*size,l=.374+.405*hash(v,7);
       const s=.65*(w-.5),angle=(hash(v,2)-.5)*1.44,co=cos(angle),si=sin(angle);
       const bloom=flowers&&w>.573;
       shoot(g,bloom?'floret':'bedding',at(-s*.3,-.29,0),at(s*.5,-.153,.69*l),at(s,.057,l),
          (tx*co+nx*si)*r,(tz*co+nz*si)*r,bloom?0xffe7e0:col,.924+.38*y);
       if(drape&&y>.38){
          const u=.794+.623*hash(v,45)+(w>.781?.66:0);
          const q=.234+.163*w;
          shoot(g,'cascade',at(.02,-.05,.072),at(-s*.556,q,-.312*u),at(s*.65,q+.082,-u),tx*r*.86,tz*r*.86,col,1.28)
       }
    }
 }
 // Small outdoor trees use the same leaf textures as the main atrium.
 // The farthest roofline has a continuous planted parapet.
 function canopy(g,m,p,r,seed,species,colour){
    const palm=species==='palm',pine=species==='cedar',bloom=species==='blossom';
    const rand=i=>hash(seed+231,41*i+77),lean=rand(4)*.277-.137;
    const pt=(x,y,z)=>[p[0]+r*x,p[1]+r*y,p[2]+r*z];
    const h=palm?1.597:pine?.822:1.091;
    const top=pt(lean,h,-lean*.71);
    const pole=(a,b,w)=>{
       m.face([a[0]-w,a[1],a[2]],[a[0]+w,a[1],a[2]],[b[0]+w*.624,b[1],b[2]],[b[0]-w*.624,b[1],b[2]],0x79513b,oak);
       m.face([a[0],a[1],a[2]-w],[a[0],a[1],a[2]+w],[b[0],b[1],b[2]+w*.624],[b[0],b[1],b[2]-w*.624],0x684633,oak)
    };
    pole(p,top,.072*r);
    const count=palm?13:pine?18:16;
    for(let i=0;i<count;i++){
       const v=rand(i),a=2.39996*i+seed,c=cos(a),s=sin(a),t=(i+.5)/count;
       const len=palm?.835+.335*v-.338*t*t:pine?1.113-t*.964:(.619+.469*v)*(1-.638*t*t);
       const stem=pt(lean*.891,h*(palm?1:.754+.246*t),-.6*lean);
       const b=palm?stem:pt(.414*len*s+lean,h+(pine?1.15*t-.23:.537*t-.166),.414*len*c);
       if(!palm)pole(t>.53?top:stem,b,r*.021);
       const y=palm?h+.567*t-.332:h+(pine?1.298*t-.179:.951*t+.119);
       const middle=pt(s*len*.753+lean,y+(palm?.436:.194),c*len*.763);
       const end=pt(s*len+lean,y,c*len);
       const w=r*(palm?.419:pine?.482:.555);
       shoot(g,species,b,middle,end,c*w,-s*w,bloom?0xffebe4:colour,.77+.51*v+.46*t)
    }
 }
 // Local shadows stay in the same horizontal plane as the planter feet.
 const shadow=(()=>{
    const map=R8.canvasTexture(128,128,(p,w,h)=>{
       const grad=p.createRadialGradient(64,64,0,64,64,64);
       grad.addColorStop(0,'rgba(40,25,15,.81)');grad.addColorStop(.44,'rgba(34,25,15,.38)');
       grad.addColorStop(.66,'rgba(34,25,15,.115)');grad.addColorStop(1,'rgba(34,25,15,0)');
       p.fillStyle=grad;p.fillRect(0,0,w,h)
    });
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});mat.name='室内 · 柔影';return mat
 })();
 function contact(g,x,z,w,d,y=.027){
    const mesh=R8.draw(g,new T.PlaneGeometry(w,d),shadow,'漫反射 · 贴地',false);
    mesh.position.set(x,y,z);mesh.rotation.x=-PI/2;mesh.renderOrder=2
 }
 function tree(room,g,m){
    const {tree,colour,leaf}=room.o.town.mall.market,s=room.o.style;
    const bronze=s.metal;
    contact(g,0,0,5.511,5.389);
    lathe(m,0,0,0,[[.01,0],[1.211,0],[1.257,.044],[1.258,.162],[1.316,.209],[1.349,.372],[1.34,.401],[.72,.46]],s.stone,marble,44);
    lathe(m,0,0,0,[[1.255,.071],[1.284,.112],[1.284,.151],[1.251,.166]],bronze,metal,44);
    lathe(m,0,0,0,[[1.345,.348],[1.359,.368],[1.358,.383],[1.348,.392]],warm,lit,44);
    lathe(m,0,0,0,[[.798,.419],[1.339,.419],[1.391,.451],[1.413,.496],[1.412,.556],[1.39,.593],[1.338,.611],[.805,.611]],colour,wool,52);
    lathe(m,0,0,-.125,[[.846,.48],[.855,.779],[.832,.839],[.811,.849],[.741,.847],[.737,.766]],s.stone,marble,40);
    m.disc(0,.838,-.125,.742,.072,0x57412c,oak,32);
    for(let j=0;j<36;j++){
       const a=twopi*j/36;
       m.pole([.811*sin(a),.607,.811*cos(a)],[1.345*sin(a),.612,1.345*cos(a)],.0069,bronze,metal,4)
    }
    const seed=room.x*.63+room.z*.862;
    // Shade groundcover fills the basin, leaving the bronze edge free.
    for(let j=0;j<26;j++){
       const a=j*2.39996,v=hash(j,floor(seed)),d=.226+.323*v;
       const pt=(w,h)=>[w*sin(a),.84+h,w*cos(a)-.125];
       const w=.139+v*.142;
       shoot(g,tree==='blossom'&&j%4===0?'floret':'bedding',pt(d*.71,0),pt(d+.036,.298),
          pt(d+.214,.111+.459*hash(j,37)),w*cos(a),-w*sin(a),
          tree==='blossom'&&j%4===0?0xffdded:[0x72ae57,0x5e8b63,0xa7bb6b][j%3],1.184)
    }
    plant(g);
    sprays(g,m,tree,seed,room.k,leaf)
 }
 function dining(room,g,m){
    const s=room.o.style,{colour}=room.o.town.mall.market;
    const pale=0xe8cfab;
    contact(g,0,0,4.6,3.23);
    lathe(m,0,0,0,[[.038,.006],[.464,.006],[.468,.051],[.417,.072],[.21,.102],[.11,.193],[.062,.394],[.078,.566],[.158,.738],[.423,.746]],s.metal,metal);
    lathe(m,0,0,0,[[.051,.734],[.668,.734],[.722,.754],[.723,.781],[.702,.812],[.008,.812]],milk,marble);
    lathe(m,0,0,0,[[.721,.746],[.725,.762],[.724,.778]],bronze,metal);
    for(const i of [-1,1]){
       const x=1.062*i;
       contact(g,x,0,1.637,1.306);
       for(let a of [-1,1])for(let b of [-1,1]){
          m.pole([x+a*.268,.019,b*.257],[x+a*.2,.474,b*.192],.032,bronze,metal,7);
          m.pole([x+a*.268,.019,b*.257],[x+a*.263,.048,b*.249],.038,0x36362b,plain,6)
       }
       lathe(m,x,0,0,[[0,.407],[.312,.404],[.382,.428],[.395,.474],[.369,.514],[.318,.53],[.001,.53]],colour,wool,30);
       const p=(j,h,r)=>[x+i*r*cos(j),h,r*sin(j)];
       for(let j=0;j<18;j++){
          const a=(j/18-.5)*3.54,b=a+.19667;
          const high=t=>.844+.244*cos(t);
          for(const d of [.388,.43])m.face(p(a,.482,d),p(b,.482,d),p(b,high(b),d+.02),p(a,high(a),d+.02),colour,wool);
          m.face(p(a,high(a),.408),p(b,high(b),.408),p(b,high(b),.45),p(a,high(a),.45),pale,oak);
          if(!(j%2))m.pole(p(a,.479,.433),p(a,high(a),.454),.011,bronze,metal,5)
       }
       const u=.356*i,z=.053;
       m.disc(u,.82,z,.164,.015,milk,plain,20);
       lathe(m,u,.83,z,[[0,0],[.054,0],[.089,.046],[.096,.132],[.088,.133],[.086,.115]],milk,plain,16);
       m.disc(u,.944,z,.086,.009,0x764228,plain,18);
       m.hoop(u+i*.096,.899,z,.033,.008,bronze,metal,'z',10)
    }
    lathe(m,0,.814,-.29,[[.054,0],[.116,0],[.103,.077],[.062,.183],[.042,.247]],bronze,metal,18);
    for(let i=0;i<7;i++){
       const p=[sin(i*2.399)*.16,1.175+.148*hash(i,7),cos(i*2.399)*.13-.29];
       m.pole([0,1,-.29],p,.006,0x47712b,plain,4);
       for(let j=0;j<6;j++){
          const a=j*PI/3;
          m.face(p,[p[0]+.052*sin(a),p[1]+.024,p[2]+.051*cos(a)],[p[0]+.042*sin(a+.63),p[1]+.041,p[2]+.044*cos(a+.63)],p,i%2?0xffd2c1:0xd06847)
       }
    }
 }
 // Pop-up concessions have one accessible counter footprint. Fabric,
 // folded metal, a small tiled pavilion and an open trellis cast different
 // silhouettes. The number of vents, roof slope and trim follow the hall.
 const canopies={
   step:['wave',6],bay:['marina',12],aero:['prism',12],work:['press',7],
   river:['lantern',10],east:['wave',9],south:['folio',5],pier:['marina',8],
   arts:['prism',8],reef:['marina',16],grove:['bower',8],lake:['lantern',14],
   jade:['eaves',5],head:['lantern',8],north:['press',11],fruit:['orchid',10],
   woods:['folio',6],riverbend:['eaves',7],falls:['prism',14],garden:['press',6],
   resort:['orchid',6],sail:['wave',4],quiet:['eaves',6],hearth:['lantern',16],
   seaside:['folio',8],forest:['bower',12],red:['orchid',8],lodge:['folio',9]
 };
 function awning(o,g,m,shape,num){
   const {ink,metal:rim,light:glow,stone,accent}=o.style;
   const stripe=o.town.mall.market.colour;
   const pipe=(p,q,r=.031,col=rim,material=metal)=>m.pole(p,q,r,col,material,6);
   const h=3.242;
   for(const side of [-1,1]){
      pipe([side*2.038,h,-1.325],[side*2.038,h,1.325],.055);
      pipe([-2.132,h,side*1.243],[2.132,h,side*1.243],.039);
      pipe([side*2.038,h,-1.273],[side*2.038,h,.197],.087)
   }
   if(['press','folio','eaves','bower'].includes(shape)){
      const W=2.71,D=1.571;
      const point=(i,j)=>{
          const u=i/num*2-1,v=j/8*2-1;
          const y=shape==='press'?.22*(i%2)+.187*(1-v):
             shape==='folio'?.458*abs(u)+.315*(1-u*u)-.111*v:
             shape==='eaves'?.678*(1-abs(v))**1.61+.339*(u*v)**4:
             .263*(1-u*u)+.282*(1-v*v);
          return [W*u,h+.082+y,D*v]
      };
      for(let i=0;i<num;i++)for(let j=0;j<8;j++){
         const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
         if(shape==='bower'){
            pipe(a,b,.043,0x83634a,oak);
            pipe(a,d,.049,0x82634a,oak);
            if(i+1===num)pipe(b,c,.051,0x82634a,oak);
            if(!j||j===7)bed(g,j?c:a,j?d:b,j?b:d,i+279*j,.686,i%3===0,true)
         }else{
            const tint=shape==='eaves'?j%2?0x344844:0x495e58:shape==='press'?i%2?accent:rim:i%2?stone:milk;
            m.face(a,b,c,d,tint,shape==='folio'?oak:shape==='eaves'?plain:metal);
            if(j===4||!j||shape==='folio'&&j%2===0)pipe(a,b,.042,j===4?glow:rim,j===4?lit:metal);
            if(i===0||shape==='eaves')pipe(a,d,.034,shape==='eaves'?0x526d69:rim);
            if(i+1===num)pipe(b,c)
         }
         if(j===7)pipe(c,d,.045,glow,lit)
      }
      for(const side of [-1,1]){
         const j=side>0?7:1;
         for(let i=0;i<=num;i++){
            const a=point(i,j);
            pipe([a[0],h,side*1.205],a,.033);
            if(i<num)pipe([a[0],h,side*1.205],[a[0]+2*W/num,h,side*1.205],.043,shape==='eaves'?0x803522:rim)
         }
      }
   }else{
      const petal=shape==='orchid',sail=shape==='marina',facet=shape==='prism',belle=shape==='lantern';
      const per=facet?1:4,N=num*per;
      const pt=(i,u)=>{
         const t=twopi*i/N,p=.5+.5*cos(t*num);
         const y=petal?.45*(1-u)+.41*u*u+.168*p*u:
            belle?.898*sqrt(max(0,1-u*u))+.103:
            sail?.644*(1-u)+.118*abs(cos(t*2))*u:
            facet?.783*(1-u)+u*(i%2?.391:.06):.417*(1-u*u)+.123*(1+sin(t*num))*u;
         const d=u*(petal?.971+.143*p:1);
         return [cos(t)*2.864*d,h+.129+y,1.739*sin(t)*d]
      };
      for(let i=0;i<N;i++){
         const index=floor(i/per),colour=petal?index%2?stripe:0xf6dacb:
              belle?index%2?0xd6f0ed:0xffd7a3:facet?[stone,rim,accent,milk][i%4]:
              sail?index%2?stone:stripe:i%3?stone:stripe;
         for(let j=0;j<4;j++){
            const f=j*.25,b=f+.25;
            m.face(pt(i,f),pt(i,b),pt(i+1,b),pt(i+1,f),colour,
               belle?softGlass:facet?metal:petal||sail?wool:plain);
            if(i%per===0)pipe(pt(i,f),pt(i,b),.029)
         }
         pipe(pt(i,1),pt(i+1,1),.046);
         pipe(pt(i,.905),pt(i+1,.905),.027,glow,lit);
         if(sail){
            const a=pt(i,1),b=pt(i+1,1),c=[...b],d=[...a];
            c[1]-=.141+.104*sin(PI*((i+1)%per)/per);d[1]-=.141+.104*sin(PI*(i%per)/per);
            m.face(a,b,c,d,colour,wool);pipe(c,d,.013)
         }
      }
      if(belle)m.disc(0,4.471,0,.219,.146,rim,metal,20)
   }
   const lamps=shape==='eaves'||shape==='lantern'?3:5;
   for(let i=0;i<lamps;i++){
      const x=(i/(lamps-1)-.5)*3.033,y=2.169+.14*cos(i*1.418),r=lamps===3?.129:.082;
      pipe([x,h+.134,0],[x,y,0],.015);
      m.disc(x,y,0,r,.19,glow,lit,12);
      for(const s of [-1,1])m.disc(x,y+.1*s,0,r*1.031,.029,rim,metal,12)
   }
   plant(g)
 }
 function kiosk(room,g,m){
    const {o}=room,{name,colour}=o.town.mall.market;
    const {ink,metal:rim,light:glow,stone}=o.style;
    const [shape,num]=canopies[o.key],books=shape==='folio'||shape==='eaves',botanical=shape==='bower'||shape==='orchid';
    const N=48,exponent=books||shape==='press'?.317:shape==='wave'||shape==='lantern'?.726:.54;
    const curve=n=>Math.sign(n)*abs(n)**exponent;
    const edge=(i,w,d,y)=>[w*curve(cos(i*twopi/N)),y,d*curve(sin(i*twopi/N))];
    const loop=(w,d,y,t,c,mat,cap=false)=>{
       for(let j=0;j<N;j++){
          const p=edge(j,w,d,y),q=edge(j+1,w,d,y),r=edge(j+1,w,d,t),s=edge(j,w,d,t);
          m.face(p,q,r,s,c,mat);
          if(cap)m.face([0,t,0],r,s,[0,t,0],c,mat)
       }
    };
    const sign=(a,x,y,z,w)=>{
       const p=R8.plaque(g,x,y,z,name,o.style.en,w,a,{bg:hexColour(ink),rim:hexColour(glow),ink:'#fff7e3'});
       p.scale.y=.855
    };
    contact(g,0,0,8.55,5.404);
    loop(2.286,1.041,.018,.17,ink,metal);
    loop(2.346,1.109,.151,.196,glow,lit);
    loop(2.394,1.132,.196,.978,colour,oak);
    loop(2.437,1.217,.95,1.007,rim,metal);
    loop(2.461,1.23,1.007,1.086,stone,marble,true);
    for(let i=0;i<64;i++)m.pole(edge(i*.75,2.404,1.15,.195),edge(i*.75,2.404,1.15,.936),.022,rim,metal,5);
    for(let side of [-1,1]){
       for(let a of [-1,1]){
          const x=2.031*side,z=.731*a;
          m.disc(x,1.719,z,.056,3.066,rim,metal,10);
          m.disc(x,1.195,z,.097,.238,rim,metal,10);
          m.disc(x,2.874,z,.096,.047,glow,lit,10)
       }
       // Tinted curved end screens, menu and crockery.
       m.panel(side*2.168,1.732,0,.072,1.268,1.21,0xb7dddd,softGlass);
       m.panel(side*2.133,3.075,0,.083,.401,1.633,ink,metal);
       m.panel(1.393*side,2.932,0,.087,.726,2.59,rim,metal);
       sign(side*PI/2,2.183*side,3.071,0,1.568);
       for(let n=0;n<3;n++){
          m.panel(side*1.717,1.119+n*.27,-.043,.557,.033,1.386,rim,metal);
          for(let j=-2;j<=2;j++){
             const x=side*1.753,y=1.245+n*.273,z=j*.239;
             m.disc(x,y,z,.084,.185,j%2?colour:milk,plain,10);
             m.disc(x,y+.09,z,.09,.031,rim,metal,10)
          }
       }
       m.panel(1.499*side,1.927,-.822,.125,1.721,.109,rim,metal);
       const pivot=side>0?0:PI;
       const w=3.408;
       m.panel(0,2.688,side*1.237,w,.776,.111,ink,metal);
       sign(pivot,0,2.691,side*1.306,w-.12)
    }
    for(let j=0;j<3;j++){
       const h=1.15+j*.319;
       m.panel(0,h,-.821,3.119,.063,.38,stone,marble);
       m.panel(0,h+.031,-.999,3.121,.038,.039,glow,lit);
       for(let i=-5;i<=5;i++){
          const x=i*.259,y=h+.143;
          if(books){
             for(let d=0;d<3;d++){
                const c=[colour,milk,ink,rim,0xad4e3b,0x77918a,0x6e452e][(d+j*6+i+10)%7];
                const height=.177+.081*hash(i+19*j,d+97);
                const u=x+.078*(d-1);
                m.panel(u,h+.028+height*.5,-.82,.074,height,.21,c,oak);
                m.panel(u,h+height*.806,-.708,.06,.023,.013,glow,lit)
             }
             continue
          }
          if(botanical){
             m.disc(x,h+.095,-.82,.076,.121,(i+j)%2?colour:stone,marble,12);
             const root=[x,h+.161,-.823];
             for(let b=0;b<4;b++){
                const a=i*3.716+b*2.399;
                shoot(g,b?'bedding':'floret',root,[x+.036*sin(a),h+.237,-.823+.032*cos(a)],
                    [x+.081*sin(a),h+.307,-.82+.078*cos(a)],.073*cos(a),-.073*sin(a),b?0x78ab66:0xffcccc,1.18)
             }
             continue
          }
          m.disc(x,y,-.818,.098,.204,[colour,milk,0xa88355][(j+i+6)%3],plain,12);
          m.disc(x,y+.119,-.818,.092,.034,rim,metal,12);
          m.disc(x,y+.024,-.818,.103,.029,rim,metal,10)
       }
    }
    awning(o,g,m,shape,num)
 }
 // Both canopies use the same root, orientation and crown height. Split the
 // instance lists in local metres so branches across the highway are never
 // submitted as close-up timber, including in the polished floor reflection.
 function forest(g,rows){
    if(!rows?.length)return;
    const batches=[[],[],[]],sets=[];
    for(const a of rows)batches[Math.abs(a[4]|0)%3].push(a);
    for(const [i,sites] of batches.entries()){
       if(!sites.length)continue;
       const kind=i===1?'silver':'olive',leaf=[0x64944b,0x92a855,0x46724c][i];
       const fit=sites.map(([x,y,z,h,a],j)=>{
          const r=h*.244,s=r*(.794+.328*hash(a,j));
          const matrix=new T.Matrix4().makeRotationY(a*2.399).scale(new V(s,r,s)).setPosition(x,y-.692*r,z);
          return {x,y:y+h*.6,z,matrix,h,close:false}
       });
       const level=close=>{
          const tmp=new T.Group(),mesh=R8.model(tmp,false);
          if(close)sprays(tmp,mesh,kind,41.177+i*233,2,leaf);
          else{
             canopy(tmp,mesh,[0,.692,-.153],1.852,621+i*133,kind,leaf);
             plant(tmp)
          }
          mesh.end();
          const parts=[];
          for(const part of tmp.children){
             const roots=new T.InstancedMesh(part.geometry,part.material,sites.length);
             roots.name=close?'晴川 · 露台近枝':'晴川 · 露台树冠';
             roots.receiveShadow=true;roots.castShadow=part.material.alphaTest>.01;
             roots.instanceMatrix.setUsage(T.DynamicDrawUsage);
             for(const [j,p] of fit.entries())roots.setMatrixAt(j,p.matrix);
             roots.computeBoundingSphere();g.add(roots);parts.push(roots)
          }
          return parts
       };
       sets.push({fit,near:level(true),far:level(false),first:true})
    }
    let lastX=-1e9,lastY=-1e9,lastZ=-1e9,mode=-1;
    g.userData.plantsAt=(x,y,z,q)=>{
       if(mode===q&&(lastX-x)**2+(lastY-y)**2+(lastZ-z)**2<.64)return;
       mode=q;lastX=x;lastY=y;lastZ=z;
       for(const set of sets){
          let dirty=set.first;
          for(const p of set.fit){
             const radius=(q?16:10)+p.h*(q?6.6:4.1)+(p.close?2.3:0);
             const close=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2<radius*radius;
             if(close!==p.close){p.close=close;dirty=true}
          }
          if(!dirty)continue;
          set.first=false;
          for(const part of set.near)part.count=0;
          for(const part of set.far)part.count=0;
          for(const p of set.fit)for(const part of p.close?set.near:set.far)
             part.setMatrixAt(part.count++,p.matrix);
          for(const parts of [set.near,set.far])for(const part of parts){
             part.visible=part.count>0;if(part.visible)part.instanceMatrix.needsUpdate=true
          }
       }
    }
 }
 // Gallery fascias, planted canyon lips and jewellery cases alternate by
 // atrium. Breaks in the curved rim are real escalator landings.
 function cornice(o,h,k,m){
    const s=o.style,base=k*6.4,i=o.town.index,rank=o.holes.indexOf(h);
    const kind=o.leaf?0:[0,3,1,2,4,1,5,0,3,0,0,3,0,2,2,4,5,2,1,5,4,1,2,4,3,0,5,2][i];
    const rich=rank===0||o.leaf;
    const deep=kind===0||kind===5&&rich;
    let running=0;
    for(let j=0;j<h.rails.length;j++){
       const [p,q]=h.rails[j],dx=q[0]-p[0],dz=q[1]-p[1],d=hypot(dx,dz);
       if(d<.003)continue;
       const normal=[dz/d,-dx/d],n=ceil(d/(deep?1.12:1.81));
       const at=(t,r,l)=>[p[0]+t*dx+normal[0]*r,base+l,p[1]+t*dz+normal[1]*r];
       const trim=(lo,hi,r,s,c,t=plain)=>m.face(at(0,r,lo),at(1,r,lo),at(1,s,hi),at(0,s,hi),c,t);
       const colour=kind===2?0xb38761:kind===4?0xc9ac77:s.stone;
       trim(-.864,-.667,-.014,-.081,s.metal,metal);
       trim(-.666,-.319,-.081,-.226,colour,kind===2?oak:marble);
       trim(-.318,-.228,-.226,-.23,s.light,lit);
       trim(-.226,.097,-.239,-.116,kind===4?bronze:s.ink,metal);
       if(deep){
          trim(.084,.375,-.726,-.649,s.stone,marble);
          trim(.379,.389,-.704,.08,0x51764a,plain);
          trim(.071,.085,-.719,-.118,s.metal,metal);
          const seed=31*i+j*977+k*53+rank*769;
          bed(m.parent,at(0,-.673,.385),at(1,-.673,.385),at(0,-.19,.386),seed,
             o.leaf?.827:.783,i===15||rank%3===1,hash(seed,k)>.142)
       }
       if(!rich)continue;
       for(let l=0;l<n;l++){
          const a=l/n,b=(l+1)/n;
          const v=(running+d*a)*.27+k;
          if(kind===1||kind===3){
             const t=kind===1?.29+.174*cos(v):.41;
             m.face(at(a,-.24,-.58),at(b,-.24,-.58),at(b,-.24,-.58-t),at(a,-.24,-.58-t),s.accent,metal);
             m.pole(at(a,-.242,-.56-t),at(b,-.242,-.56-t),.046,s.light,lit,6)
          }else if(kind===4||kind===2){
             for(let n=0;n<5;n++){
                const u=a+(b-a)*n/5;
                m.pole(at(u,-.254,-.726),at(u,-.252,.067),.027,n%2?bronze:s.metal,metal,4)
             }
          }
       }
       running+=d
    }
 }
 return {tree,dining,kiosk,contact,sprays,lathe,forest,cornice,bed,plant,canopy}
})();
