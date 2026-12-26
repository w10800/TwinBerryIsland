// 蓝莓岛北 · 风车果丘。One triangulation drives the land, the road mask,
// the walker and the glider envelope. This module does not mutate the island mesh.
const Orchard9=(()=>{
 const {model,group,plain,oak,ipe,brushed,wool,travertine,luminous,lerp:L,smooth:S,hash,noise}=R8;
 const root=group('风车果丘 · 北岸农场'),X0=155,X1=755,Z0=-1410,Z1=-1140,step=2,W=301,H=136,N=W*H;
 const cream=0xffedc6,linen=0xfff6df,pine=0x164a42,sage=0x6d9367,gold=0xfab543,wood=0xa15c34,cedar=0x72412f,
   honey=0xcd8a4a,clay=0xc45435,berry=0xcd3045,blue=0x3f56a3,teal=0x259588,coal=0x293c3a;
 let seed=20190706;
 const rand=(a=0,b=1)=>a+(b-a)*(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 const heights=new Float32Array(N),fly=new Float32Array(N).fill(-100),road=new Float32Array(N).fill(50),
   damp=new Uint8Array(N),shade=new Uint8Array(N),beds=new Uint8Array(N);
 const solidsAt=architecture.solids.length,canopyStart=architecture.crowns.length;
 const inside=(x,z)=>x>=X0&&x<=X1&&z>=Z0&&z<=Z1;
 const plots=[
   // x, z, half-width, half-depth, elevation, transition width
   [380,-1213,23,17,6.72,21],[290,-1260,15,12,13.8,23],[229,-1220,15,14,8.2,19],
   [447,-1260,18,13,10.67,22],[320,-1342,11,10,18.8,18],[557,-1197,15,12,8.35,18],
   [383,-1162,10,5,2.6,10],[263,-1320,10,8,14.24,17],[495,-1221,11,9,8.92,17],
   [636,-1177,13,8,5.7,15],[672,-1174,9,6,4.3,14],[198,-1264,10,8,10.91,17]
 ];
 const padDist=(x,z,p)=>hypot(max(0,abs(x-p[0])-p[2]),max(0,abs(z-p[1])-p[3]));
 function visit(x,z,r,f){
   const a=max(0,Math.ceil((x-X0-r)/step)),b=min(W-1,Math.floor((x-X0+r)/step)),
         c=max(0,Math.ceil((z-Z0-r)/step)),d=min(H-1,Math.floor((z-Z0+r)/step));
   for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)f(i+W*j,X0+step*i,Z0+step*j)
 }
 function shadow(x,z,r,v){
   visit(x,z,r,(i,u,w)=>{
     const k=max(0,1-((x-u)**2+(z-w)**2)/(r*r));
     shade[i]=min(207,shade[i]+v*k*k)
   })
 }
 function protect(x,z,r,y){
   const rr=r+6.69;
   visit(x,z,rr,(i,u,w)=>{if((x-u)**2+(z-w)**2<=rr**2&&fly[i]<y)fly[i]=y})
 }
 function path(nodes,w){
   const arc=new T.CatmullRomCurve3(nodes.map(([x,z])=>new V(x,0,z)),false,'centripetal');
   const count=Math.ceil(arc.getLength()/2.9);
   let a=arc.getPointAt(0);
   for(let j=1;j<=count;j++){
     let b=arc.getPointAt(j/count),dx=b.x-a.x,dz=b.z-a.z,l=max(.001,dx*dx+dz*dz);
     visit((a.x+b.x)*.5,(a.z+b.z)*.5,w+10,(i,x,z)=>{
       let k=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,1);
       road[i]=min(road[i],hypot(x-a.x-dx*k,z-a.z-dz*k)-w)
     });
     a=b
   }
 }
 path([[380,-1140],[380,-1164],[380,-1191],[380,-1209],[376,-1233],[351,-1266],[331,-1297],[320,-1328],[320,-1344]],2.97);
 path([[380,-1209],[340,-1210],[311,-1224],[289,-1257],[280,-1294],[264,-1319],[291,-1333],[320,-1342]],2.34);
 path([[380,-1209],[331,-1183],[278,-1186],[229,-1217],[199,-1262],[231,-1285],[290,-1257],[342,-1272],[394,-1267],[447,-1257],[494,-1217],[555,-1193],[636,-1176],[672,-1170],[708,-1170]],2.08);
 path([[229,-1217],[266,-1234],[289,-1257]],1.55);
 path([[378,-1211],[415,-1226],[447,-1257],[449,-1287],[410,-1304],[361,-1313],[320,-1342]],2.17);
 path([[380,-1209],[429,-1187],[489,-1173],[555,-1193]],1.94);
 path([[199,-1262],[188,-1224],[200,-1191],[236,-1172],[279,-1185]],1.53);
 path([[556,-1194],[581,-1214],[605,-1211],[633,-1178]],1.37);
 const gauss=(x,z,u,v,a,b)=>Math.exp(-(((x-u)/a)**2+((z-v)/b)**2));
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const k=i+W*j,x=X0+i*step,z=Z0+j*step,d=-coast(x,z);
   if(d<=12||!Province.bounds(x,z)){heights[k]=1.477;continue}
   damp[k]=1;
   const margin=min(x-X0,X1-x,z-Z0,d-14);
   const rise=4.2+14.4*gauss(x,z,313,-1331,109,68)+7.3*gauss(x,z,212,-1261,58,75)
     +7.54*gauss(x,z,452,-1271,70,69)+5.18*gauss(x,z,585,-1202,78,45)
     +4.12*(noise(x*.022,z*.019)-.5)+1.16*(noise(x*.047,z*.036)-.5)+1.31*sin(x*.043+z*.062);
   let y=1.622+max(1.1,rise);
   for(let p of plots){
     const t=padDist(x,z,p);
     if(t<p[5])y=L(p[4],y,S(0,p[5],t))
   }
   let seal=1.482+.198*(1-S(2.45,6.71,abs(x-380)));
   heights[k]=L(1.482,L(seal,y,S(0,34,Z1-z)),S(0,34,margin));
   // Compact, lightly raked plazas tie the lane to each working terrace.
   for(let n=0;n<6;n++){
     const p=plots[n];
     let r=hypot((x-p[0])/(.83*p[2]),(z-p[1])/(.72*p[3]));
     if(r<1.32)road[k]=min(road[k],(r-1)*9)
   }
 }
 // A symmetric slope limit with diagonal neighbours preserves the flat pads.
 for(let dir of [1,-1,1,-1]){
   for(let j=dir>0?0:H-1;j>=0&&j<H;j+=dir)for(let i=dir>0?0:W-1;i>=0&&i<W;i+=dir){
     let k=i+j*W,u=i-dir,v=j-dir;
     if(u>=0&&u<W)heights[k]=min(heights[k],heights[k-dir]+.812);
     if(v>=0&&v<H){
       let q=k-dir*W;
       heights[k]=min(heights[k],heights[q]+.812,i?heights[q-1]+1.107:99,i<W-1?heights[q+1]+1.107:99)
     }
   }
 }
 function field(x,z,buf){
   const a=(x-X0)*.5,b=(z-Z0)*.5,i=min(W-2,a|0),j=min(H-2,b|0),k=i+W*j,u=a-i,v=b-j;
   const l=buf[k],r=buf[k+1],t=buf[k+W],f=buf[k+W+1];
   return u>v?l+(r-l)*u+(f-r)*v:l+(t-l)*v+(f-t)*u
 }
 function height(x,z){
   if(!inside(x,z))return -100;
   const h=field(x,z,heights);
   if(h>1.622)return h;
   // The last triangles sink below the original turf. Outside the usable
   // polygon the province still owns the beach and its continuous waterline.
   return damp[Math.round((x-X0)/2)+Math.round((z-Z0)/2)*W]&&coast(x,z)<-14?1.622:-100
 }
 function mask(x,z,r=.24){
   if(!inside(x,z))return -100;
   return max(height(x,z),height(x+r,z),height(x-r,z),height(x,z+r),height(x,z-r))
 }
 function clear(x,z){
   if(!inside(x,z))return -100;
   return max(fly[Math.round((x-X0)*.5)+W*Math.round((z-Z0)*.5)],height(x,z))
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const k=i+j*W;
   if(!damp[k])continue;
   let h=heights[k];
   for(let u=max(0,i-3);u<=min(W-1,i+3);u++)for(let v=max(0,j-3);v<=min(H-1,j+3);v++)h=max(h,heights[u+W*v]);
   fly[k]=max(1.622,h)
 }
 const land=R8.phong('果园 · 草地与砂砾',0xffffff,9,0x171612,{vertexColors:true,side:T.FrontSide});
 land.customProgramCacheKey=()=>'Orchard9-terrain';
 land.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{berryLawn:{value:islandTextures.grass},berryWalk:{value:islandTextures.sand},berryLut:{value:lut}});
   s.vertexShader='varying vec3 orchardPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\norchardPoint=position;');
   s.fragmentShader='varying vec3 orchardPoint;uniform sampler2D berryLawn,berryWalk,berryLut;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    vec2 p9=orchardPoint.xz;
    vec3 n9=texture2D(berryLut,p9*.171).rgb;
    float hill9=texture2D(berryLut,p9*.017).g;
    vec3 g9=texture2D(berryLawn,p9*.175).rgb;
    vec3 s9=texture2D(berryWalk,p9*.343).rgb;
    float edge9=vColor.x+.052*(n9.x-.5)+.053*(hill9-.5);
    float road9=1.-smoothstep(.445,.548,edge9);
    vec3 turf9=mix(vec3(.054,.113,.027),vec3(.234,.312,.073),hill9)*clamp(.52+g9*2.32,.51,1.47);
    vec3 furrow9=vec3(.262,.143,.047)*(.63+1.86*n9.r);
    vec3 gravel9=vec3(.707,.468,.251)*clamp(.55+s9*2.32,.54,1.52);
    gravel9*=1.-.29*smoothstep(.393,.497,edge9);
    diffuseColor.rgb*=mix(mix(turf9,furrow9,vColor.z),gravel9,road9)*(1.-.75*vColor.y);
   `)
 };
 function tiles(){
   const points=new Float32Array(N*3),norm=new Float32Array(N*3),col=new Uint8Array(N*3);
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
     const k=i+j*W,x=X0+2*i,z=Z0+2*j,y=heights[k];
     points.set([x,y,z],k*3);
     const a=(heights[i?k-1:k]-heights[i<W-1?k+1:k])/4,b=(heights[j?k-W:k]-heights[j<H-1?k+W:k])/4,n=1/sqrt(1+a*a+b*b);
     norm.set([a*n,n,b*n],k*3);
     col.set([clamp(127.5+road[k]*35,0,255),shade[k],beds[k]],k*3)
   }
   const position=new T.BufferAttribute(points,3),normal=new T.BufferAttribute(norm,3),colorField=new T.BufferAttribute(col,3,true);
   for(let t=0;t<H-1;t+=45)for(let q=0;q<W-1;q+=50){
     let indices=[],box=new T.Box3(),p=new V();
     for(let j=t;j<t+45;j++)for(let i=q;i<q+50;i++){
       const k=i+j*W;
       if(max(heights[k],heights[k+1],heights[k+W],heights[k+W+1])<=1.622)continue;
       indices.push(k,k+W,k+W+1,k,k+W+1,k+1);
       box.expandByPoint(p.fromBufferAttribute(position,k));box.expandByPoint(p.fromBufferAttribute(position,k+W+1))
     }
     if(!indices.length)continue;
     box.min.y-=1;box.max.y+=1;
     const g=new T.BufferGeometry();
     g.setAttribute('position',position);g.setAttribute('normal',normal);g.setAttribute('color',colorField);g.setIndex(indices);
     g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());
     R8.draw(root,g,land,'风车丘 · 缓坡与园路',false)
   }
 }
 // Orchard plants share prototype meshes and spatial buckets. On a distant
 // island the broad-phase rejection skips every per-plant distance calculation.
 // A small shared cutout of one leafy twig breaks up the crown silhouette.
 // Only the outer layer uses alpha testing, so the interior stays opaque.
 function twigTexture(){
   return R8.canvasTexture(192,192,(ctx,w,h)=>{
    for(let j=0;j<4;j++){
     ctx.save();ctx.translate(95,187);ctx.rotate((j-1.5)*.37);
     const len=117+(j%3)*21;
     ctx.lineCap='round';ctx.lineWidth=2.2;ctx.strokeStyle='#526634';
     ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-len);ctx.stroke();
     for(let i=1;i<=6;i++)for(let k of [-1,1]){
       let a=1.11-i*.116;
       ctx.save();ctx.translate(0,-len*(.064+i*.139)+k*3);ctx.rotate(k*a);
       let l=21+11*hash(i,k+j*3),b=.44*l;
       ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-b,-.27*l,-b,-.72*l,0,-l);
       ctx.bezierCurveTo(b,-.76*l,b,-.21*l,0,0);ctx.closePath();
       ctx.fillStyle=['#95b863','#689244','#aecf70','#8fb454','#82aa55'][(i+j+k+1)%5];ctx.fill();
       ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-l*.856);
       ctx.strokeStyle='#b3cb76';ctx.lineWidth=.96;ctx.stroke();
       ctx.restore()
     }
     ctx.restore()
    }
   },'小叶果树 · 复叶')
 }
 const botany=(()=>{
   const groups=[],matrix=new T.Matrix4(),temp=new T.Quaternion(),vector=new V(),scale=new V();
   const bark=R8.phong('果林 · 枝叶',0xffffff,19,0x25251c,{side:T.DoubleSide,vertexColors:true});
   function make(name,build,cast){
     const g=new T.Group(),m=model(g,false);build(m);m.end();
     const mesh=g.children[0];
     const a={name,geo:mesh.geometry,bins:new Map(),cast,count:0};groups.push(a);return a
   }
   function fringe(){
     const p=[],uv=[],indices=[],normals=[];
     for(let j=0;j<7;j++){
       const a=j*2.399,spread=j===6?0:.191+.046*sin(j*2.64),v=j===6?.838:.555+.104*sin(j*3.46);
       for(let i=0;i<18;i++){
         const k=p.length/3,b=i*2.399+j*.419,r=.173+.037*sin(i*2.41),f=.91-1.87*i/18;
         const dir=new V(cos(b)*sqrt(1-f*f),f,sin(b)*sqrt(1-f*f));
         const pivot=new V(cos(a)*spread,v,sin(a)*spread).addScaledVector(dir,r*.671);
         const tangent=new V(-sin(b),0,cos(b)).applyAxisAngle(dir,i*.57);
         for(let [s,t] of [[-1,0],[1,0],[1,1],[-1,1]]){
           const q=pivot.clone().addScaledVector(dir,t*.173).addScaledVector(tangent,s*.102);
           p.push(q.x,q.y,q.z);normals.push(dir.x,dir.y+.184,dir.z);uv.push((s+1)*.5,t)
         }
         indices.push(k,k+1,k+2,k,k+2,k+3)
       }
     }
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
     const mat=R8.phong('果木 · 叶丛',0xf4fde6,12,0x181512,{alphaTest:.47,map:twigTexture()});
     const a={name:'果树 · 细枝',geo,mat,bins:new Map(),cast:false,count:0};groups.push(a);return a
   }
   function add(a,x,y,z,w,h,d,angle,from,to,tint=0xffffff){
     matrix.compose(vector.set(x,y,z),temp.setFromAxisAngle(Y,angle),scale.set(w,h,d));
     const key=(Math.floor(x/36)*100+Math.floor(-z/36));
     let bin=a.bins.get(key);
     if(!bin)a.bins.set(key,bin={x,z,end:to,box:[]});
     bin.end=max(bin.end,to);bin.box.push(...matrix.elements,from*from,to*to,tint);a.count++
   }
   function end(){
     const last=new V(-1e6,1e6,0),tint=new T.Color();let quality=-1;
     for(let a of groups){
       const o=a.mesh=new T.InstancedMesh(a.geo,a.mat||bark,a.count);
       o.name=a.name;o.count=0;o.visible=false;o.receiveShadow=true;o.castShadow=a.cast;
       o.setColorAt(0,tint);o.instanceColor.setUsage(T.DynamicDrawUsage);o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);
       a.bins=Array.from(a.bins.values());
       for(let b of a.bins)b.box=new Float32Array(b.box)
     }
     detailCallbacks.push((camera,q,force)=>{
       const p=camera.position;
       if(!force&&q===quality&&last.distanceToSquared(p)<3.61)return;
       last.copy(p);quality=q;
       let factor=q===0?.64:q===1?.82:1;
       for(let a of groups){
         const o=a.mesh;let used=0;
         for(let bin of a.bins){
           if((bin.x-p.x)**2+(bin.z-p.z)**2>(bin.end*factor+52)**2)continue;
           const box=bin.box;
           for(let i=0;i<box.length;i+=19){
             const dd=((box[i+12]-p.x)**2+(box[i+13]-p.y)**2+(box[i+14]-p.z)**2)/(factor*factor);
             if(dd<box[i+16]||dd>=box[i+17])continue;
             o.setMatrixAt(used,matrix.fromArray(box,i));o.setColorAt(used++,tint.setHex(box[i+18]))
           }
         }
         o.visible=!!used;o.count=used;
         if(used){o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true;o.computeBoundingSphere()}
       }
     })
   }
   return {make,fringe,add,end}
 })();
 const gem=new T.IcosahedronGeometry(1,0),globe=new T.IcosahedronGeometry(1,1),bud=new T.SphereGeometry(1,6,4);
 function leaflet(m,x,y,z,a,l,w,col,bend=.31,tint=plain){
   let c=cos(a),s=sin(a),v=[x,y,z],p=[x+l*c,y+bend*l,z+l*s],
    u=[x+.49*l*c,y+l*(.161+bend*.49),z+.49*l*s],
    left=[u[0]+w*s,u[1]-.075*l,u[2]-w*c],right=[u[0]-w*s,u[1]-.075*l,u[2]+w*c];
   m.face(v,left,p,u,col,tint);m.face(v,u,p,right,col,tint)
 }
 const canopyTint=[0x82a44f,0x698e37,0x537735,0x427134,0x88a841,0x335b37,0x7ca851];
 function crown(m,near,apple){
   m.pole([0,-.077,0],[.016,.582,.021],.036,0x765033,plain,near?9:5);
   for(let j=0;j<7;j++){
     const a=j*2.399,spread=j===6?0:.191+.046*sin(j*2.64),v=(j===6?.838:.555+.104*sin(j*3.46)),x=cos(a)*spread,z=sin(a)*spread;
     const r=.201+.034*sin(1.62*j);
     if(near){
       m.pole([.009,.309+.036*j,0],[x,v,z],.021,0x825637,plain,6);
       m.pole([x*.512,v*.763,z*.513],[x*1.34,v+.03,z*1.047],.01,0x926543,plain,5)
     }
     m.primitive(near?globe:gem,x,v,z,r*1.063,r*.926,r*.933,canopyTint[(j+2)%7],plain,[.37,a,.116]);
     if(near&&apple)for(let k=0;k<24;k++){
       const u=2.399*k,b=1-k/12,f=sqrt(max(0,1-b*b)),xx=x+cos(u)*r*f,zz=z+sin(u)*r*f*.932,h=v+b*r*.88;
       leaflet(m,xx,h,zz,u+.116,.063+.031*cos(k),.033,canopyTint[(k+j)%7],b*.693);
       if(apple&&k%11===2&&b<.44)m.primitive(bud,xx,h-.04,zz,.038,.035,.038,k%2?0xe93c24:0xf5941e)
     }
   }
 }
 const leafEdge=botany.fringe(),crownNear=botany.make('风铃木 · 枝叶',m=>crown(m,true,false),true),
    crownFar=botany.make('果林 · 冠层',m=>crown(m,false,false),false),
    orchardTree=botany.make('苹果树 · 挂果',m=>crown(m,true,true),true);
 const treeSpots=new Set();
 function tree(x,z,h,fruit=false){
   if(!inside(x,z)||min(x-X0,X1-x,z-Z0,Z1-z)<h*.58+2||coast(x,z)>-19)return;
   let key=Math.floor(x/3)*1000+Math.floor(z/3);
   if(treeSpots.has(key))return;treeSpots.add(key);
   const y=height(x,z),a=rand(0,TAU),width=h*rand(.801,1.08),tint=[0xfff3da,0xcce1b3,0xf1ffea,0xffedbd][Math.floor(rand(0,4))];
   const d=fruit?34:53;
   botany.add(leafEdge,x,y,z,width,h,width,a,0,fruit?68:104,tint);
   botany.add(fruit?orchardTree:crownNear,x,y,z,width,h,width,a,0,d,tint);
   botany.add(crownFar,x,y,z,width,h,width,a,d,fruit?225:367,tint);
   bodyAt(x,z,h*.061,h*.061,y-.43,y+h*.521,'trunk');
   canopyAt(x,z,width*.401,y+h*.481,y+h*1.098);
   shadow(x,z,width*.538,213)
 }
 function shrub(m,type,fine){
   const straw=type===1;
   for(let j=0;j<(fine?9:3);j++){
     let a=j*2.399,x=cos(a)*.29,z=sin(a)*.297,y=(straw?.274:.531)+.134*sin(j*2);
     const col=straw?[0x3e7d3a,0x528d31,0x829e38][j%3]:[0x315844,0x3e794c,0x446f43][j%3];
     if(!fine||j<3)m.primitive(gem,x,y,z,.428,straw?.291:.442,.419,col,plain,[0,a,0]);
     if(!fine)continue;
     m.pole([0,-.124,0],[x,y+.039,z],.023,0x67823c,plain,5);
     for(let i=0;i<8;i++){
       const b=a+i*.761;leaflet(m,x,y+.037*i,z,b,.392,.115,i%3?col:0x90b552,sin(b)*.69)
     }
     const h=y+.131;
     for(let k=0;k<(straw?2:5);k++){
       const r=straw?.097:.067;
       m.primitive(bud,x*2.123+.094*sin(k*3),h+.076*cos(k*2),z*2.123+.106*cos(k*2.7),r,straw?.124:r,r,straw?0xea3540:k%2?0x4f66c1:0x7189cd)
     }
   }
 }
 const rows=[0,1].map(i=>[false,true].map(f=>botany.make(i?'草莓畦':'蓝莓丛',m=>shrub(m,i,f),f)));
 const wild=botany.make('蜜源花带',m=>{
   for(let i=0;i<13;i++){
    const a=i*2.399,x=sin(a)*sqrt(i)*.23,z=cos(a)*sqrt(i)*.23,y=.338+.174*sin(i*3.242);
    m.face([x-.046,-.11,z],[x+.042,-.11,z],[x+.096,y,z+.08],[x+.043,y,z+.068],0x68903d);
    leaflet(m,x,.02,z,a,.344,.069,0x749639,.97);
    m.primitive(gem,x+.056,y,z+.065,.082,.057,.071,i%4?0xffc945:linen)
   }
 },false);
 function farmPlanting(){
   for(let [cx,cz,n,count,a,type] of [
     [260,-1252,7,14,-.13,1],[312,-1249,6,15,.185,0],[314,-1291,6,13,-.43,0],[249,-1288,6,18,.367,1],
     [334,-1239,7,13,.337,1],[392,-1250,8,17,.131,0],[404,-1284,6,15,-.28,1],
     [480,-1245,6,14,.11,0],[523,-1202,6,14,.223,1],[570,-1171,6,17,-.166,0],
     [245,-1340,6,11,-.232,0],[286,-1322,5,13,.184,1],[261,-1208,4,14,-.136,0]
   ]){
     for(let i=0;i<n;i++)for(let j=0;j<count;j++){
       const v=(i-(n-1)*.5)*2.81,u=(j-(count-1)*.5)*1.461,x=cx+u*cos(a)+v*sin(a),z=cz+v*cos(a)-u*sin(a);
       if(field(x,z,road)<1.248||plots.some(p=>padDist(x,z,p)<.971)||coast(x,z)>-29)continue;
       let h=rand(.861,1.129),y=height(x,z)-.126,w=rand(1,1.166),angle=rand(0,TAU);
       botany.add(rows[type][0],x,y,z,w,h,w,angle,17,247);
       botany.add(rows[type][1],x,y,z,w,h,w,angle,0,17);
       visit(x,z,1.77,(k,u,v)=>{beds[k]=max(beds[k],217*max(0,1-((x-u)**2+(z-v)**2)*.32))});
       shadow(x,z,1.885,143)
     }
   }
   for(let i=0;i<1753;i++){
     const x=rand(166,735),z=rand(-1394,-1149);
     if((abs(x-320)<12&&z< -1340)||coast(x,z)>-24||field(x,z,road)<1.48||plots.some(p=>padDist(x,z,p)<3.8)||field(x,z,beds)>8)continue;
     if(field(x,z,road)<3.4||i%5===1){
       if(i%3===1)botany.add(rows[0][0],x,height(x,z)-.143,z,1.26,.81,1.34,i,0,141,0xaade99);
       botany.add(wild,x,height(x,z)-.044,z,1.68,rand(.85,1.61),1.73,rand(0,TAU),0,56);continue
     }
     if(noise(x*.021,z*.019)+rand(-.31,.32)<.487)continue;
     tree(x,z,rand(4.37,9.77))
   }
   for(let [x,z] of [[319,-1205],[369,-1287],[208,-1300],[602,-1192],[469,-1192],[546,-1230],[200,-1198],[390,-1324]]){
     for(let u=-3;u<=3;u++)for(let v=-2;v<=2;v++){
       let a=x+u*5.2+v*.391,b=z+v*5.08;
       if(field(a,b,road)<1.712||plots.some(p=>padDist(a,b,p)<2.611)||field(a,b,beds)>13)continue;
       tree(a,b,rand(3.432,4.95),true)
     }
   }
   for(let k of [-1,1])for(let j=0;j<6;j++){
     const x=380+5.641*k,z=-1149.13-j*7.231;
     tree(x,z,7.41+.45*sin(j));botany.add(wild,x-k*.97,height(x,z),z,1.1,1.27,1.12,1.14,0,62)
   }
 }
 const places={},record={},details=(name,x,z,r=90)=>model(R8.visibility(group(name,root),x,height(x,z)+3,z,r));
 function point(id,title,x,y,z,yaw,pitch,desc,r,label,fn){
   const key='orchard'+id;
   places[key]={x,y,z,title};Trips.point(key,title,x,y,z,yaw,pitch,desc,r);
   Trips.shortcuts[key]=()=>fn();
   R8.action(x,y,z,r,label,fn,()=>abs(P.y-y)<1.424)
 }
 const purchase=id=>()=>Life9.service(id);
 const jet=0x263931,brick=0xb55437,slate=0x3c6663;
 function label(m,x,y,z,w,title,sub,back=false,c=pine){
   m.panel(x,y,z,w+.143,w*.259+.117,.128,c,plain,.038);
   m.panel(x,y+w*.129+.059,z,w+.214,.056,.21,honey,oak);
   const o=R8.visibility(group(title,m.parent),x,y,z,74);
   const style={bg:c===pine?'#174237':c===blue?'#304674':'#943b2f',ink:'#fff7df',rim:'#f0c886'};
   R8.plaque(o,x,y,z+.071,title,sub,w,0,style);
   if(back)R8.plaque(o,x,y,z-.071,title,sub,w,PI,style)
 }
 function slab(m,x,z,w,d,y){
   m.panel(x,y-.167,z,w,.334,d,0xe0c598,travertine);
   R8.floor(x,z,w,d,y,.336)
 }
 function post(m,x,y,z,h,w=.18){
   m.panel(x,y+h*.5,z,w,h,w,cedar,ipe);
   m.panel(x,y+.184,z,w+.15,.369,w+.15,cream,travertine);
   m.panel(x,y+h-.164,z,w+.18,.222,w+.18,honey,oak);
   bodyAt(x,z,w+.105,w+.105,y-.084,y+h,'post')
 }
 function pennants(m,a,b,n){
   const p=(v,dy=0)=>[L(a[0],b[0],v),L(a[1],b[1],v)-2.31*v*(1-v)-dy,L(a[2],b[2],v)+.14*sin(PI*v)];
   m.pipe([p(0),p(.25),p(.5),p(.75),p(1)],.016,coal,plain,5,15);
   for(let i=0;i<n;i++){
     let v=(i+.5)/n,q=p(v,.468);q[2]+=.124;
     m.face(p(v-.36/n),p(v+.36/n),q,q,[gold,linen,berry,teal,blue][i%5],wool)
   }
 }
 function lamp(m,x,y,z,h=.65){
   m.disc(x,y-h/2,z,.021,h,coal,plain,6);
   m.disc(x,y-h,z,.206,.104,pine,plain,10);
   m.bulb(x,y-h-.123,z,.138,.158,.138,0xffdb85,luminous);
   recorded.lamps.push([x,y-h-.13,z])
 }
 // Timber gables with a deep angled rake, tiled cap and combed field seams.
 function roof(m,x,y,z,w,d,rise,c=clay,trim=true){
   const a=Math.atan2(rise,w*.5),length=hypot(w*.5,rise);
   for(let s of [-1,1]){
     const rot=[0,0,-s*a];
     m.panel(x+s*w*.25,y+rise*.5,z,length+.059,.178,d,c,plain,0,rot);
     m.panel(x+s*w*.25,y+rise*.5-.154,z,length,.128,d-.071,wood,ipe,0,rot);
     m.panel(x+s*w*.5,y-.046,z,.125,.276,d+.051,cream,plain);
     for(let k of [-1,1]){
       m.panel(x+s*w*.25,y+rise*.5-.051,z+k*d/2,length+.117,.27,.129,cream,plain,0,rot)
     }
     if(trim){
       const count=Math.ceil(d/.63);
       for(let j=0;j<count;j++)m.panel(x+s*w*.25,y+rise*.5+.108,z+d*((j+.5)/count-.5),length,.062,.054,c===clay?0xd2784b:0x719288,plain,0,rot)
     }
     bodyAt(x+s*w*.25,z,w*.5,d,y-.219,y+rise+.16,'roof')
   }
   m.pole([x,y+rise+.075,z-d*.501],[x,y+rise+.075,z+d*.501],.133,c,plain,10)
 }
 function cabin(m,x,z,w,d,clr,shutters=true){
   const y=height(x,z),h=3.951;
   m.panel(x,y+h*.5-.184,z,w,h+.389,d,clr,travertine);
   m.panel(x,y+.241,z,w+.14,.54,d+.135,0x967251,travertine);
   bodyAt(x,z,w,d,y-.578,y+h+.01,'cottage');
   for(let k of [-1,1]){
     const v=z+k*(d*.5+.01),top=y+h+1.671;
     m.face([x-w*.5,y+h,v],[x+w*.5,y+h,v],[x,top,v],[x,top,v],clr,ipe);
     m.panel(x,y+h-.083,v,w+.212,.18,.131,cedar,ipe);
     m.panel(x,y+h+.549,v,.967,.557,.131,pine);
     for(let s of [-1,1])m.panel(x+s*w*.461,y+h*.5,v,.124,h,.124,cedar,ipe)
   }
   roof(m,x,y+h-.041,z,w+1.142,d+1.461,1.786,shutters?slate:clay,false);
   const v=z+d*.5;
   m.panel(x,y+1.17,v+.094,1.581,2.349,.164,cedar,ipe);
   m.panel(x,y+1.11,v+.209,1.337,2.22,.093,shutters?pine:clay);
   m.panel(x,y+1.923,v+.267,1.035,.381,.044,0xffdc8e,luminous);
   m.panel(x,y+.087,v+.41,2.05,.214,.858,0xcab798,travertine);
   m.panel(x-w*.302,y+4.567,z-.841,.677,2.763,.644,brick,ipe);
   m.panel(x-w*.302,y+5.928,z-.841,.783,.214,.734,cream);
   for(let k of [-1,1]){
     let u=x+k*w*.289;
     m.panel(u,y+1.917,v+.087,1.566,1.537,.106,pine);
     for(let i of [-1,1])for(let j of [-1,1])
       m.panel(u+.349*i,y+1.917+.324*j,v+.152,.632,.594,.055,i<0?0x73a3a2:0x87bfc1,brushed);
     m.panel(u,y+1.047,v+.203,1.874,.129,.525,honey,oak);
     if(shutters)for(let i of [-1,1])m.panel(u+i*.983,y+1.936,v+.122,.341,1.51,.094,slate);
     for(let j=0;j<4;j++)m.primitive(gem,u+(j-1.5)*.358,y+1.218,v+.329,.209,.186,.202,j%2?0x75a144:0x8eae41)
   }
   shadow(x,z,w*.883,181)
 }
 function awning(m,x,y,z,w,c,d=1.691){
   const n=Math.ceil(w/.474),p=(i,f,h=0)=>[x+w*(i/n-.5),y-.561*f+.127*sin(f*PI)-h,z+f*d];
   for(let i=0;i<n;i++){
     const col=i%2?linen:c;
     for(let j=0;j<4;j++)m.face(p(i,j/4),p(i,(j+1)/4),p(i+1,(j+1)/4),p(i+1,j/4),col,wool);
     for(let j=0;j<4;j++){
       let a=i+j/4,b=a+.25;
       m.face(p(a,1),p(b,1),p(b,1,.146+.083*sin((b-i)*PI)),p(a,1,.146+.083*sin((a-i)*PI)),col,wool)
     }
   }
   m.pole(p(0,1),p(n,1),.062,wood,ipe,8);
   for(let s of [-1,1])m.pole([x+s*w*.466,y-1.196,z],[x+s*w*.466,y-.612,z+d],.043,pine,plain,7)
 }
 function crate(m,x,y,z,k){
   const c=[0xbd2445,0x364e9c,0xef8a24,0x91b438,0xf1b13b][k];
   m.panel(x,y+.048,z,1.017,.093,.714,cedar,ipe);
   for(let s of [-1,1]){
     m.panel(x+.482*s,y+.183,z,.042,.279,.722,honey,oak);
     for(let j=0;j<2;j++)m.panel(x,y+.105+j*.12,z+.34*s,1.032,.093,.039,wood,ipe)
   }
   for(let j=-1;j<2;j++)for(let i=-2;i<3;i++){
     const u=x+i*.177+.022*sin(j+4*i),v=z+.191*j,b=y+.241+.057*cos(3*i+j);
     m.primitive(bud,u,b,v,.106,.113,.11,c);
     if((j+i)%3!==0)leaflet(m,u,b+.089,v,i+j,.13,.042,0x4b8235,.413)
   }
   m.panel(x,y+.149,z+.376,.417,.135,.027,linen)
 }
 function bannerFruit(m,x,y,z,r,k){
   const c=k?blue:berry;
   m.bulb(x,y,z,r,r*(k?1:1.125),r*.57,c);
   for(let i=0;i<5;i++){
     let a=i*TAU/5;
     if(k)m.panel(x+cos(a)*r*.173,y+sin(a)*r*.175,z+r*.561,r*.461,r*.107,.067,0x17355c,plain,0,[0,0,a]);
     else m.bulb(x+.335*r*cos(a),y+r*.939,z+.132*r*sin(a),r*.457,r*.129,r*.358,0x609238)
   }
   if(!k)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    m.primitive(gem,x+i*r*.433,y+j*r*.48,z+r*(.587-.067*(abs(i)+abs(j))),r*.05,r*.104,r*.051,gold)
   }
 }
 function market(){
   const x=380,z=-1217,y=height(x,z)+.128;
   const m=details('果丘集市 · 木架长厅',x,z,369),n=details('农贸集市 · 早市货摊',x,z,78);
   slab(m,x,z,32.56,20.25,y);
   roof(m,x,y+5.49,z,13.91,19.533,2.86,clay);
   for(let k of [-1,1]){
     const a=x+k*10.861;
     m.panel(a,y+4.151,z,9.775,.179,18.837,slate,plain,0,[0,0,-k*.246]);
     bodyAt(a,z,9.43,18.821,y+2.831,y+5.471,'roof');
     for(let i=-2;i<=2;i++){
       let v=z+i*4.263;
       post(m,x+k*6.016,y,v,5.785,.277);
       post(m,x+k*15.047,y,v,3.186,.223);
       m.pole([x+k*6.026,y+3.863,v],[x+k*3.838,y+5.276,v],.136,honey,oak,8);
       m.pole([x+k*6.022,y+4.226,v],[x+k*8.271,y+4.518,v],.112,cedar,ipe,8);
       m.panel(a,y+3.947,v,9.61,.241,.237,wood,ipe,0,[0,0,-k*.246]);
       if(i<2)m.panel(x+k*6.003,y+5.494,v+2.125,.082,.717,4.16,0x78a4a4,R8.softGlass)
     }
     for(let i=0;i<20;i++)m.panel(a,y+4.256,z-8.971+i*.943,9.753,.046,.071,0x7d9e8e,plain,0,[0,0,-k*.246]);
     m.panel(x+k*15.402,y+2.99,z,.196,.32,19.013,cream,ipe);
     for(let j of [-1,1]){
       let v=z+j*8.535;
       m.pole([x,y+5.316,v],[x+k*5.895,y+5.316,v],.14,cedar,ipe,8);
       m.pole([x,y+5.316,v],[x+k*3.358,y+6.747,v],.107,honey,oak,8)
     }
   }
   for(let i=-2;i<=2;i++){
     let v=z+i*4.263;
     m.panel(x,y+5.269,v,12.395,.257,.227,wood,ipe);
     m.panel(x,y+6.713,v,.266,2.928,.222,cedar,ipe);
     if(i!==2)lamp(n,x,y+5.191,v,.796)
   }
   label(m,x,y+4.246,z+8.998,5.47,'风 车 农 贸 集 市','ORCHARD    /    FARMERS  MARKET',true);
   for(let s of [-1,1]){
     let u=x+2.234*s,v=z+8.995;
     m.pole([u,y+4.847,v],[u,y+5.316,v-.457],.046,coal,brushed,7);
     bannerFruit(n,x+s*3.614,y+4.163,v,.556,s>0);
     pennants(n,[x+s*6,y+4.683,v-.512],[x+14.99*s,y+2.937,v-.512],11)
   }
   const vendors=[
     [-10.679,4.11,'田野小铺','PICNIC',clay,'田野小铺 · 买野餐篮','market'],
     [10.679,4.11,'每日鲜食','PRODUCE',teal,'农贸集市 · 买食材篮','farmers'],
     [-10.679,-4.736,'麦香面包坊','BAKERY',gold,'面包坊 · 下午茶','bakery'],
     [10.679,-4.736,'盐花手作间','SOAP',blue,'手作间 · 海盐皂','craft']
   ];
   for(let [j,[dx,dz,title,en,c,txt,id]] of vendors.entries()){
     const u=x+dx,v=z+dz;
     m.panel(u,y+.564,v,6.536,1.127,1.531,c,ipe);
     m.panel(u,y+1.103,v,6.707,.15,1.663,cream,travertine);
     bodyAt(u,v,6.71,1.66,y,y+1.19,'counter');
     for(let s of [-1,1])post(m,u+s*3.346,y,v-.816,2.943,.168);
     awning(m,u,y+2.981,v-.836,6.91,c,1.995);
     label(n,u,y+.686,v+.869,2.116,title,en,false,j===3?blue:pine);
     for(let i=-2;i<=2;i++){
       if(j<2)crate(n,u+i*1.234,y+1.178,v+.194,(i+2+j)%5);
       else{
         n.panel(u+i*1.208,y+1.221,v+.15,1.062,.079,.823,wood,ipe);
         for(let h=0;h<4;h++){
           const a=u+i*1.208+(h-1.5)*.224;
           if(j===2){
             n.bulb(a,y+1.346,v+.15,.131,.108,.336,0xd08940);
             for(let p=-1;p<2;p++)n.primitive(gem,a,y+1.444,v+.15+p*.133,.072,.013,.031,0xfad989)
           }else{
             n.panel(a,y+1.331,v+.31,.205,.136,.281,h%2?0x92cbb0:0xf8c288);
             n.disc(a,y+1.432,v-.087,.093,.337,cream,plain,9);n.disc(a,y+1.624,v-.087,.056,.067,pine,plain,8)
           }
         }
       }
     }
     R8.action(u,y,v+1.931,3.481,txt,purchase(id))
   }
   for(let i of [-1,1]){
     let u=x+i*3.65;
     n.panel(u,y+.412,z-.72,1.93,.831,4.014,wood,ipe,.071);
     bodyAt(u,z-.72,1.93,4.014,y,y+1.341,'crates');
     for(let j=-1;j<2;j++)for(let k of [-1,1])crate(n,u+k*.472,y+.832,z-.73+j*1.092,(j+2+k)%5);
     for(let v of [z-8.936,z+8.712]){
       n.disc(u,y+.382,v,.513,.766,clay,ipe,15);
       n.disc(u,y+.756,v,.58,.137,brick,plain,15);
       for(let h=0;h<14;h++)flower(n,u,y+.748,v,h*2.4,.48+.127*sin(h),.54+.17*cos(h))
       bodyAt(u,v,.97,.97,y,y+.831,'pot')
     }
   }
   for(let k of [-1,1]){
     // A slatted farm cart and its produce crates flank the entrance.
     const u=x+7.907*k,v=z+11.991,b=height(u,v);
     n.panel(u,b+.774,v,2.66,.126,1.292,cedar,ipe);
     for(let j of [-1,1]){
       n.panel(u,b+.966,v+j*.599,2.71,.273,.092,honey,oak);
       n.hoop(u,b+.552,v+j*.79,.498,.054,coal,plain,'z',20);
       n.pole([u,b+.552,v+j*.531],[u,b+.552,v+j*.926],.085,honey,oak,7);
       for(let h=0;h<6;h++)n.pole([u,b+.552,v+j*.79],[u+.499*cos(h*PI/3),b+.552+.499*sin(h*PI/3),v+j*.79],.026,wood,ipe,6);
       n.pole([u,b+.697,v+.413*j],[u+2.62*k,b+.398,v+.413*j],.059,wood,ipe,7);
       crate(n,u+.578*j,b+.832,v,k>0?0:2)
     }
     bodyAt(u,v,2.652,1.68,b,b+1.221,'cart');
     shadow(u,v,2.628,156);
     for(let h=0;h<8;h++){
       let t=x+k*(4.57+h*1.139);
       botany.add(wild,t,height(t,v+1.827),v+1.827,1.33,1.161,1.294,h,0,58)
     }
   }
   for(let u of [354,406])for(let v of [-1204,-1224])tree(u,v,9.761);
   m.end();n.end();
   R8.action(380,y,-1210,4.829,'果丘早市 · 找食材',marketMenu);
   point('Market','风车农贸集市',x,height(x,-1200),-1200,0,.052,'直走逛四座摊位。西边是采摘园，东北边是果酱厨房。',3.782,'农贸集市 · 逛摊与找食材',marketMenu)
 }
 function flower(m,x,y,z,a,w,h){
   const end=[x+w*cos(a),y+h,z+w*sin(a)];
   m.pole([x,y,z],end,.013,0x577342,plain,5);
   leaflet(m,x+w*.5*cos(a),y+.473*h,z+w*.5*sin(a),a,.379,.123,0x78a146,.51);
   m.primitive(bud,...end,.121,.102,.115,sin(a)>.1?gold:linen)
 }
 function marketMenu(){
   Trips.pick('风车农贸集市','在西坡摘满六颗熟果，或从摊位直接买食材。双莓鲜果可送去自家工厂做果酱、果汁或蛋糕。',[
    ['农贸食材篮','双莓鲜果、鲜奶和鱼',purchase('farmers')],
    ['田野野餐篮','双莓鲜果、面包和饮用水',purchase('market')],
    ['麦香面包坊','坐下享用下午茶',purchase('bakery')],
    ['盐花手作间','体验海盐皂制作',purchase('craft')],
    ['西坡采摘园','采一篮成熟的草莓和蓝莓',()=>Trips.play('orchardPick')],
    ['果酱厨房','学配方，练习翻拌和装瓶',()=>Trips.play('orchardKitchen')],
    ['蜜蜂小乐园','亲子观光车与小风车',()=>warpTo('orchardKids')],
    ['北坡观景亭','远眺海岸，留一张合影',()=>warpTo('orchardLook')]
   ])
 }
 // Each fruit has its own stem attachment. A moving mesh leaves its actual
 // branch, arcs into one of six slots, then stays in the basket until exit.
 function fruitProto(straw,ripe){
   let g=new T.Group(),m=model(g,false);
   let skin=straw?(ripe?0xed283c:0xd8dc79):(ripe?0x4952aa:0x92bd66);
   if(straw){
     const p=(a,q,t=0)=>{
       let r=.15*pow(max(.0001,sin(q*PI)),.669)*(1.239-.598*q)+t;
       return [r*cos(a),.16-q*.348,r*sin(a)]
     };
     for(let i=0;i<21;i++)for(let j=0;j<11;j++){
       let a=i*TAU/21,b=(i+1)*TAU/21,u=j/11,v=(j+1)/11;
       m.face(p(a,u),p(a,v),p(b,v),p(b,u),j<2?(ripe?0xfc4f45:0xe7ed8b):skin)
     }
     for(let j=0;j<6;j++)for(let i=0;i<10;i++){
       const a=(i+.5*j)*PI/5;
       if(sin(a)<-.45)continue;
       const q=.157+.132*j;
       m.primitive(gem,...p(a,q,.002),.0087,.013,.0087,0xffda72)
     }
     for(let i=0;i<7;i++)leaflet(m,0,.213,0,i*TAU/7,.152,.046,0x679034,-.631)
   }else{
     m.bulb(0,0,0,.169,.154,.163,skin);
     m.disc(0,.141,0,.075,.019,ripe?0x202c65:0x5b7538,plain,10);
     for(let i=0;i<5;i++){
       const a=i*TAU/5;
       m.primitive(gem,.051*cos(a),.159,.051*sin(a),.053,.029,.027,ripe?0x343975:0x688837,plain,[0,-a,0])
     }
   }
   m.end();return g
 }
 const crop=[];
 const kinds=['berry','straw'],names={berry:'蓝莓',straw:'草莓'};
 const order=['berry','straw','straw','berry','straw','berry'];
 function pickGarden(){
   const x=290,z=-1260,y=height(x,z),m=details('西坡 · 花架与高畦',x,z,218),n=details('西坡 · 果台叶脉',x,z,62);
   for(let k of [-1,1]){
     let u=x+4.61*k;
     for(let v of [-4.33,4.33]){
       post(m,u,y,z+v,3.754,.187);
       m.pole([u,y+2.726,z+v],[u-k*1.021,y+3.666,z+v],.087,honey,oak,7)
     }
     m.panel(u,y+3.716,z,.212,.273,10.681,cedar,ipe);
     m.panel(x,y+3.672,z+k*4.435,10.343,.268,.173,honey,oak);
     for(let i=0;i<7;i++){
       const a=x+k*(6.471+i*1.156);
       for(let j of [-1,1]){
         const v=z+j*5.42;
         for(let h=0;h<6;h++){
           const w=v+(h-2.5)*1.072;
           botany.add(rows[k<0?0:1][1],a,y-.068,w,.811,1.098,.878,i,0,18);
           botany.add(rows[k<0?0:1][0],a,y-.068,w,.811,1.098,.878,i,18,149)
         }
       }
     }
     m.panel(x+k*9.82,y+.134,z,6.037,.272,1.56,honey,ipe);
     bodyAt(x+k*9.82,z,6.037,1.56,y,y+.312,'bed');
     m.disc(x+k*9.82,y+1.153,z,.07,1.916,wood,ipe,8);
     label(m,x+k*9.82,y+1.793,z,2.3,k<0?'蓝 莓 畦':'草 莓 畦',k<0?'HIGHBUSH BLUEBERRY':'STRAWBERRY',true,k<0?blue:berry);
     for(let j=0;j<11;j++)botany.add(wild,x+k*9.82-2.56+j*.503,y+.215,z,.646,.9,.653,j,0,66)
   }
   for(let i=-7;i<=7;i++){
     const u=x+i*.659;
     m.panel(u,y+3.93,z,.127,.188,10.142,honey,oak);
     if(i%3!==0)continue;
     for(let k=0;k<18;k++){
       let v=z-4.987+.576*k;
       m.primitive(gem,u+.251*sin(k*2),y+3.962,v,.535,.239,.57,canopyTint[k%7]);
       for(let j=0;j<3;j++)leaflet(n,u,y+3.864,v,j*2.4+k,.596,.157,canopyTint[(k+j)%7],-.687)
     }
   }
   bodyAt(x,z,10.16,10.03,y+3.513,y+4.213,'roof');
   label(m,x,y+3.201,z+4.371,3.81,'西 坡 采 摘 园','U-PICK   /   BLUEBERRY & STRAWBERRY',true);
   // Set ripe and green fruit along actual bent canes and three rows of leaves.
   const proto=kinds.map(k=>[fruitProto(k==='straw',false),fruitProto(k==='straw',true)]);
   const rack=R8.visibility(group('双莓 · 采摘花架',root,x,y,z),x,y+1,z,57);
   const vine=model(rack);
   vine.panel(0,.24,-.47,5.64,.491,1.113,wood,ipe,.061);
   vine.panel(0,.498,-.47,5.529,.046,.998,0x573524);
   bodyAt(x,z-.446,5.64,1.235,y,y+2.615,'plants');
   for(let k of [-1,1])vine.disc(2.49*k,1.386,-.579,.079,2.745,honey,oak,8);
   for(let j=0;j<3;j++){
     const h=.979+j*.656;
     vine.pole([-2.49,h+.34,-.579],[2.49,h+.34,-.579],.031,wood,ipe,7);
     for(let i=0;i<4;i++){
       const b=i+4*j,u=(i-1.5)*.781+.059*sin(j*3+i),v=.121+.095*cos(i*3.77+j),a=h+.048*cos(i+2.794*j);
       const type=[0,1,1,0,1,0,0,1,0,1,1,0][b],ripe=![1,4,6,11].includes(b);
       const node=proto[type][+ripe].clone();
       node.position.set(u,a,v);
       if(!type)node.rotation.x=.801;
       rack.add(node);crop.push({node,type:kinds[type],ripe,base:node.position.clone()});
       vine.pipe([[u+.162,.421,-.621],[u-.183,h*.72,-.54],[u+.051,a+.347,-.377],[u,a+.127,v-.047]],.018,0x5c692f,plain,5,8);
       for(let k=0;k<9;k++){
         const theta=k*2.411+i-1.34;
         leaflet(vine,u+.084*cos(theta),h+.318+.068*sin(k),-.327,theta,.35+.093*sin(j+k),.115,canopyTint[k%7],.537*cos(k))
       }
     }
   }
   for(let k of [-1,1])for(let j=0;j<4;j++){
     let u=k*(1.712+j*.289);
     vine.pipe([[u,.459,-.6],[u-k*.137,1.442,-.539],[u+k*.131,2.724,-.526]],.024,0x52773a,plain,6,8);
     for(let i=0;i<29;i++){
       let h=.543+i*.075;
       leaflet(vine,u,h,-.456,i*.934,.456,.134,canopyTint[(i+j)%7],.563*sin(i));
       if(i%5===1){
         let b=u+.06*sin(i);
         vine.pole([u,h+.14,-.456],[b,h,-.119],.012,0x537539,plain,5);
         vine.primitive(bud,b,h,-.117,.038,.038,.031,gold);
         for(let k=0;k<5;k++)vine.primitive(gem,b+.046*cos(k*TAU/5),h+.046*sin(k*TAU/5),-.126,.039,.039,.027,linen)
       }
     }
   }
   const basket=group('柳条篮',rack,0,0,.996),bowl=model(basket,false);
   for(let i=0;i<12;i++){
     const v=.251+i*.031,r=.389+i*.009;
     bowl.hoop(0,v,0,r,.019,i%2?0xcc8e48:0xdba761,plain,'y',26)
   }
   for(let i=0;i<14;i++){
     const a=i*TAU/14;
     bowl.pole([.38*cos(a),.239,.38*sin(a)],[.489*cos(a),.607,.489*sin(a)],.017,wood,plain,5)
   }
   bowl.disc(0,.229,0,.409,.043,honey,oak,24);
   for(let k of [-1,1])bowl.pipe([[.441*k,.493,-.148],[.568*k,.671,0],[.441*k,.493,.148]],.024,wood,ipe,6,10);
   basket.scale.set(1.467,1,.748);bowl.end();
   vine.panel(0,.129,.994,1.611,.206,.916,cream,ipe,.049);
   bodyAt(x,z+.897,1.61,.966,y,y+.61,'basket');
   const ring=group('手选 · 当前果实',rack),ringModel=model(ring,false);
   ringModel.hoop(0,0,0,.256,.011,0xffde69,luminous,'z',38);
   for(let i=0;i<4;i++)ringModel.bulb(.254*cos(i*PI/2),.254*sin(i*PI/2),0,.019,.019,.019,linen,luminous);
   ringModel.end();ring.visible=false;vine.end();
   record.ring=ring;record.rack=rack;m.end();n.end();
   point('Pick','西坡双莓采摘园',x,y,z+2.784,0,-.09,'照清单采满一篮，成熟蓝莓呈蓝紫色，成熟草莓呈红色。',3.82,'采摘双莓 · 装满一篮',harvest)
 }
 function harvest(){
   const {rack,ring}=record;
   const s={kind:'orchardPick',title:'西坡采摘园 · 一篮双莓',exit:'orchardPick',count:0,done:false,index:0,want:order[0],busy:false,
      fruit:crop.map(f=>({...f,picked:false})),feedback:'',until:0};
   const restore=()=>{
     for(let f of s.fruit){
       f.node.position.copy(f.base);f.node.scale.setScalar(1);f.node.rotation.set(f.type==='berry'?.801:0,0,0)
     }
   };
   const status=()=>{
     if(s.done){
       Trips.status('收满一篮　·　蓝莓 3　草莓 3',s.report,1);return
     }
     Trips.status('第 '+(s.count+1)+' / 6 颗　·　摘'+names[s.want],s.t<s.until?s.feedback:
       (touchMode?'点果子采摘':'点击果实，或用 A / D 选择、E 采摘')+'　·　选紫蓝和鲜红的，青果留在枝上。',s.count/6)
   };
   function select(dir){
     if(s.done||s.busy)return;
     do{s.index=(s.index+dir+12)%12}while(s.fruit[s.index].picked);
     s.until=0;update()
   }
   function take(){
     if(s.done||s.busy)return;
     let f=s.fruit[s.index];
     if(!f.ripe||f.type!==s.want){
       s.feedback=!f.ripe?'这颗还是青的，留在枝头再晒几天。':'这一格要放'+names[s.want]+'，先找另一颗。';
       s.until=s.t+1.76;tone(198,.124);status();return
     }
     s.busy=true;s.start=s.t;s.until=0;ring.visible=false;tone(573,.144)
   }
   function complete(){
     s.done=true;ring.visible=false;s.report='正在核对本次采收…';
     Trips.panel([['KeyF','看果酱配方',()=>{Trips.leave(true);recipe()}],['KeyQ','再采一篮',harvest],['KeyE','回到果园',()=>Trips.leave(),'main']]);
     chime();status();
     // One redemption attempt per full basket. The account system owns the
     // cooldown and inventory. A late reply must never replace another HUD.
     const pending=async()=>{
       try{
         const reply=await Life9.award('harvest');
         if(reply===false||reply?.ok===false)s.report=reply?.message||reply?.error||'本次未入账，稍后再来采摘。';
         else if(reply===true||reply?.ok===true)s.report='鲜果已入账。去果酱厨房学配方，或把它们送到自家工厂。';
         else s.report='已完成采摘，鲜果发放与冷却请看岛民账户。'
       }catch(_){s.report='采收完成，未确认入账。请查看岛民账户，稍后再试。'}
       if(Trips.active===s)status()
     };
     pending()
   }
   function update(){
     if(s.done)return;
     const f=s.fruit[s.index];
     if(s.busy){
       const u=clamp((s.t-s.start)/.682,0,1),v=S(0,1,u),i=s.count;
       f.node.position.set(L(f.base.x,(i%3-1)*.379,v),L(f.base.y,.565+.034*(i%2),v)+.653*sin(u*PI),
         L(f.base.z,.874+.237*Math.floor(i/3),v)+.576*sin(PI*u));
       f.node.rotation.z=u*.464*sin(i+2);f.node.scale.setScalar(1-.137*v);
       if(u>=1){
         f.picked=true;s.busy=false;s.count++;tone(801,.118);
         if(s.count===6){complete();return}
         s.want=order[s.count];select(1)
       }
     }else{
       ring.visible=true;ring.position.copy(f.base);ring.position.z+=.144;
       ring.scale.setScalar(1+.055*sin(s.t*5))
     }
     status()
   }
   s.buttons=[['KeyA','上一颗',()=>select(-1)],['KeyE','采摘',take,'main'],['KeyD','下一颗',()=>select(1)]];
   s.tick=update;
   s.tap=(x,y)=>{
    if(s.busy||s.done)return;
    let best=Infinity,sel=-1,v=new V();
    for(let [i,f] of s.fruit.entries()){
      if(f.picked)continue;
      f.node.getWorldPosition(v).project(cam);
      let d=hypot((v.x-x)*innerWidth,(v.y-y)*innerHeight)*.5;
      if(d<best){best=d;sel=i}
    }
    if(sel>=0&&best<max(27,min(innerWidth,innerHeight)*.092)){s.index=sel;update();take()}
   };
   s.lens=()=>{
     const y=rack.position.y,portrait=innerHeight>innerWidth;
     const d=max(4.133,1.882*innerHeight/innerWidth*1.64);
     Trips.gaze(new V(290,y+2.253,-1260+d),new V(290,y+1.32,-1259.87),portrait?43:52)
   };
   s.enter=()=>{restore();update()};s.free=()=>{ring.visible=false;restore()};
   return Trips.begin(s)
 }
 function recipe(){
   const jam=civicSpec.recipes.jam;
   Trips.pick('果酱厨房 · 生产小记','在自己的工厂制作一份果酱，需要双莓鲜果 × '+jam.need.berry+'、回收玻璃 × '+jam.need.glass+'，加工费 '+jam.fee+'，用时 '+jam.seconds+' 秒。厨房练习不消耗背包材料，也不发商品。',[
     ['上灶练习','按火候翻拌，再把果酱装瓶。',()=>{warpTo('orchardKitchen',{silent:true});stir()}],
     ['去西坡摘果','按清单采摘一篮，奖励受账户冷却限制。',()=>Trips.play('orchardPick')],
     ['去农贸集市','买食材篮补充双莓鲜果。回收玻璃可从回收工作或商店获得。',()=>warpTo('orchardMarket')]
   ])
 }
 function kitchen(){
   const x=447,z=-1260,y=height(x,z)+.147,m=details('双莓果酱厨房 · 风干廊',x,z,263),n=details('双莓果酱厨房 · 铜锅与玻璃罐',x,z,68);
   slab(m,x,z,18.2,13.791,y);
   roof(m,x,y+4.814,z,19.241,14.732,2.23,clay);
   for(let k of [-1,1]){
     for(let v of [-5.897,0,5.897])post(m,x+k*8.394,y,z+v,4.963,.268);
     m.panel(x,y+4.66,z+k*5.91,17.044,.276,.219,wood,ipe);
     m.pole([x,y+6.791,z+5.92],[x+k*5.951,y+4.586,z+5.92],.091,honey,oak,8);
     m.panel(x+k*5.91,y+1.52,z-3.583,3.911,3.119,.317,sage,ipe);
     bodyAt(x+k*5.91,z-3.583,3.941,.348,y,y+3.142,'pantry');
     for(let j=0;j<4;j++){
       const h=y+.628+.651*j;
       n.panel(x+k*5.91,h,z-3.241,3.978,.106,.512,honey,ipe);
       for(let i=-4;i<=4;i++){
         const u=x+k*5.91+i*.386,c=(i+j)%2?berry:blue;
         n.disc(u,h+.215,z-3.213,.123,.32,c,brushed,10);
         n.disc(u,h+.221,z-3.213,.127,.141,cream,plain,10);
         n.disc(u,h+.415,z-3.213,.13,.069,gold,brushed,10)
       }
     }
     n.panel(x+k*4.96,y+.564,z+1.314,2.671,1.136,1.237,wood,ipe);
     bodyAt(x+k*4.96,z+1.314,2.671,1.237,y,y+1.163,'table');
     for(let j=0;j<2;j++)crate(n,x+k*(4.423+j*1.082),y+1.15,z+1.301,k<0?0:1);
     lamp(n,x+k*2.85,y+4.51,z,.984)
   }
   label(m,x,y+4.123,z+5.963,3.754,'双 莓 果 酱 厨 房','PRESERVES    /    TASTING ROOM',true,brick);
   m.panel(x,y+1.643,z-4.162,6.987,3.336,.266,cream,travertine);
   bodyAt(x,z-4.163,7.022,.29,y,y+3.361,'wall');
   label(n,x,y+2.671,z-3.986,4.412,'双莓鲜果 × 2　回收玻璃 × 1','JAM    /    FACTORY RECIPE');
   n.panel(x,y+.509,z,4.968,1.027,1.642,pine,ipe,.055);
   n.panel(x,y+1.072,z,5.103,.139,1.8,cream,travertine,.048);
   bodyAt(x,z,5.12,1.824,y,y+1.181,'workbench');
   n.disc(x,y+1.209,z,.647,.132,coal,plain,20);
   n.hoop(x,y+1.293,z,.43,.043,0xff7625,luminous,'y',28);
   n.disc(x,y+1.487,z,.571,.406,0xc37643,brushed,32);
   n.disc(x,y+1.697,z,.551,.022,berry,brushed,32);
   n.hoop(x,y+1.691,z,.555,.037,gold,brushed,'y',32);
   for(let k of [-1,1]){
     n.hoop(x+k*.608,y+1.573,z,.159,.038,coal,brushed,'y',14);
     crate(n,x-1.821,y+1.143,z+k*.414,k>0?1:0)
   }
   const paddle=group('木匙',n.parent,x,y+1.712,z),b=model(paddle,false);
   b.bulb(.316,0,0,.131,.049,.092,honey,oak);
   b.pole([.309,.021,0],[.719,.739,0],.038,wood,ipe,8);b.end();
   const jars=[];
   for(let i=0;i<3;i++){
     let u=x+1.269+i*.433;
     n.disc(u,y+1.363,z,.174,.428,0xcadbd4,R8.softGlass,18);
     n.hoop(u,y+1.579,z,.158,.018,0x789a8c,brushed,'y',18);
     n.disc(u,y+1.188,z+.454,.179,.063,gold,brushed,16);
     const jar=group('试吃罐',n.parent,u,y+1.173,z),a=model(jar,false);
     a.disc(0,.197,0,.156,.388,berry,brushed,16);a.end();jar.visible=false;jars.push(jar)
   }
   m.end();n.end();paddle.rotation.y=3.28;record.jam={paddle,jars,y};
   point('Kitchen','双莓果酱厨房',x,y,z+4.817,0,-.117,'试拌果酱，记住自家工厂需要的鲜果和玻璃数量。',4.752,'果酱厨房 · 配方和试做',recipe);
   R8.action(x,y,z+1.664,2.74,'试做双莓果酱',stir)
 }
 function stir(){
   const {paddle,jars,y}=record.jam;
   const s={kind:'orchardKitchen',title:'果酱厨房 · 三罐试吃装',exit:'orchardKitchen',count:0,phase:0,done:false,until:0};
   const heat=()=>.5-.5*cos(s.phase);
   const pour=()=>{
    if(s.done)return;
    if(heat()<.57||heat()>.81){s.until=s.t+.872;s.tip=heat()<.57?'还稀，再拌一下。':'火候过了，稍等它回落。';tone(192,.12);return}
    jars[s.count++].visible=true;s.phase=0;s.until=0;tone(587+s.count*122,.198);
    if(s.count===3){
      s.done=true;chime();
      Trips.panel([['KeyQ','查看工厂配方',()=>{Trips.leave(true);recipe()}],['KeyE','回到厨房',()=>Trips.leave(),'main']])
    }
   };
   s.enter=()=>{for(let j of jars)j.visible=false};
   s.buttons=[['KeyE','舀一罐',pour,'main']];s.tap=pour;
   s.tick=dt=>{
    if(!s.done){s.phase+=dt*(1.293+s.count*.22);paddle.rotation.y=s.phase*1.952}
    const h=heat();
    Trips.status(s.done?'三罐试吃装已做好':'火候 '+Math.round(h*100)+'%　装瓶 '+s.count+' / 3',
      s.done?'回到自己的工厂，用 2 份鲜果和 1 份回收玻璃制作商品。':s.t<s.until?s.tip:h>=.57&&h<=.81?'现在装瓶！':'火候在 57% 至 81% 时点击装瓶或按 E。',s.done?1:h)
   };
   s.free=()=>{for(let j of jars)j.visible=false;paddle.rotation.y=3.28};
   s.lens=()=>Trips.gaze(new V(447,y+3.25,-1260+max(2.32,1.652*innerHeight/innerWidth)),new V(447.33,y+1.4,-1260),57);
   return Trips.begin(s)
 }
 // A low circular orchard train stops at the same boarding gate after one lap.
 function family(){
   const x=229,z=-1223,y=height(x,z),r=6.647;
   const m=details('蜜蜂小乐园 · 环线',x,z,162),n=details('蜜蜂小乐园 · 蜂巢花圃',x,z,65);
   m.disc(x,y+.038,z,8.315,.083,0xd3aa70,travertine,64);
   for(let k of [-1,1])m.hoop(x,y+.143,z,r+k*.47,.046,coal,brushed,'y',72);
   for(let i=0;i<65;i++){
    const a=i*TAU/65;
    m.panel(x+sin(a)*r,y+.088,z+r*cos(a),.168,.061,1.456,cedar,ipe,0,[0,a,0])
   }
   m.disc(x,y+.276,z,4.58,.561,brick,ipe,48);
   m.disc(x,y+.552,z,4.448,.093,0x54733c,plain,48);
   bodyAt(x,z,6.574,6.574,y,y+.618,'flowerbed');
   for(let i=0;i<25;i++){
     const a=TAU*i/25;
     botany.add(wild,x+3.524*cos(a),y+.567,z+3.524*sin(a),1.361,1.27,1.331,a,0,62)
   }
   for(let j=0;j<5;j++)n.disc(x,y+.88+.413*j,z,1.52-abs(j-1)*.144,.452,j%2?gold:honey,plain,22);
   n.bulb(x,y+1.276,z+1.418,.379,.408,.074,coal);n.bulb(x,y+2.902,z,.87,.438,.87,gold);
   for(let k of [-1,1]){
     m.disc(x+k*3.171,y+1.924,z+9.685,.114,3.828,wood,ipe,10);
     bodyAt(x+k*3.171,z+9.685,.223,.223,y,y+3.85,'post');
     for(let j=0;j<3;j++)tree(x+k*10.65,z-4.381+j*6.358,6.748+.931*cos(j))
   }
   m.panel(x,y+3.768,z+9.685,7.263,.23,.213,honey,oak);
   label(m,x,y+3.252,z+9.685,3.69,'蜜 蜂 小 乐 园','POLLINATOR    /    GARDEN TRAIN',true);
   const train=group('采蜜号 · 花园列车',m.parent,x,y,z);
   for(let j=0;j<3;j++){
     const a=-j*.397,u=r*sin(a),v=r*cos(a),c=[gold,berry,teal][j];
     const body=group('花园车厢',train,u,0,v,a),b=model(body);
     b.panel(0,.54,0,2.25,.412,1.427,c,plain,.181);
     for(let k of [-1,1])for(let l of [-1,1]){
       b.pole([k*.758,.38,l*.356],[k*.758,.38,l*.614],.204,coal,plain,12);
       b.pole([k*.758,.38,l*.617],[k*.758,.38,l*.654],.107,honey,plain,10)
     }
     if(!j){
       b.bulb(.535,.99,0,.839,.558,.663,gold);
       for(let k of [-1,1]){
         b.bulb(1.243,1.147,k*.258,.119,.117,.116,coal);
         b.bulb(.339,1.494,.432*k,.581,.11,.281,linen,plain,[k*.487,0,0]);
         b.pole([.811,1.332,k*.257],[.947,1.878,k*.47],.032,coal,plain,6);b.bulb(.947,1.898,k*.47,.087,.087,.087,berry)
       }
       for(let k=0;k<3;k++)b.hoop(.497-k*.326,1,0,.562-.079*k,.063,coal,plain,'x',20)
     }
     b.panel(-.61,.81,0,.733,.157,1.28,linen,wool,.067);
     b.panel(-.947,1.074,0,.114,.667,1.278,teal,wool,.051);
     if(j){
       b.panel(.522,.824,0,.711,.161,1.28,linen,wool,.069);
       b.panel(.181,1.073,0,.114,.669,1.278,teal,wool,.051);
       for(let k of [-1,1])b.pole([-.815,.647,k*.668],[.852,.647,k*.668],.062,cream,plain,7)
     }
     b.end()
   }
   m.end();n.end();
   R8.action(x,y,z+8.023,3.06,'采蜜号 · 上车',()=>Trips.shortcuts.orchardKids());
   point('Kids','蜜蜂小乐园',x+1.24,y,z+12.811,-.145,-.145,'乘采蜜号绕花圃一周，试试按铃和转头看花。',3.67,'亲子采蜜号 · 上车',()=>{
     const s={kind:'orchardKids',title:'亲子采蜜号',exit:'orchardKids',angle:0,done:false};
     const bell=()=>{tone(715,.181);tone(1050,.163,.067,.18)};
     s.buttons=[['KeyE','响铃',bell,'main'],['KeyF','留影',()=>Trips.snapshot('风车果丘 · 采蜜号')]];
     s.tick=()=>{
       let v=clamp(s.t/16,0,1);s.angle=TAU*(v-sin(v*TAU)/TAU);train.rotation.y=s.angle;
       if(v===1&&!s.done){
         s.done=true;bell();Trips.panel([['KeyQ','再坐一圈',()=>{s.t=0;s.done=false;Trips.panel(s.buttons)}],['KeyE','下车',()=>Trips.leave(),'main']])
       }
       Trips.status(s.done?'到站了':'花园环线　'+Math.floor(v*100)+'%',s.done?'欢迎到西坡去摘双莓。':'拖动看花圃，按响铃和伙伴打招呼。',v)
     };
     s.lens=()=>{
       const a=s.angle-.397;
       Trips.camera(x+sin(a)*r,y+1.891,z+r*cos(a),PI*.5-a-.225+s.pan,-.232+s.tilt,74)
     };
     s.free=()=>{train.rotation.y=0};return Trips.begin(s)
   })
 }
 function windmill(x,z,size){
   const y=height(x,z),o=R8.visibility(group('果丘磨坊',root,x,y,z),x,y+4,z,447),b=model(o);
   o.scale.setScalar(size);
   const shell=new T.CylinderGeometry(2.25,3.61,10.17,16);
   b.primitive(shell,0,4.821,0,1,1,1,cream,travertine);
   b.primitive(new T.CylinderGeometry(.366,2.688,2.746,16),0,11.23,0,1,1,1,brick,ipe);
   b.disc(0,9.84,0,2.684,.316,wood,ipe,16);
   b.disc(0,5.676,0,3.547,.232,honey,oak,24);
   b.hoop(0,6.811,0,3.466,.064,cedar,ipe,'y',26);
   for(let j=0;j<18;j++){
     const a=j*TAU/18;b.disc(3.466*cos(a),6.247,3.466*sin(a),.046,1.189,cedar,ipe,7)
   }
   b.panel(0,1.377,3.456,1.694,2.861,.334,pine,ipe,.097);
   for(let j=0;j<7;j++){
     let a=j*TAU/7;b.panel(sin(a)*3.066,3.959,cos(a)*3.066,.736,1.168,.112,slate,plain,0,[0,a,0]);
     b.panel(sin(a)*3.137,3.959,cos(a)*3.137,.658,.064,.052,cream,plain,0,[0,a,0])
   }
   b.pole([0,8.372,1.409],[0,8.372,4.116],.281,cedar,ipe);
   b.end();
   const rotor=group('四翼风车',o,0,8.372,3.782),m=model(rotor,false);
   for(let j=0;j<4;j++){
    const a=j*PI*.5,c=cos(a),s=sin(a),p=(u,v,h=0)=>[u*c-v*s,u*s+v*c,h];
    m.pole(p(0,0),p(7.561,0),.101,cedar,ipe,8);
    m.pole(p(2,.758),p(7.48,1.497),.053,wood,ipe,6);
    for(let l=0;l<11;l++){
      let u=2+.5*l,v=.758+l*.066;
      m.face(p(u,0,.033),p(u+.452,0,.033),p(u+.452,v+.066,.034),p(u,v,.034),l===9||l===1?brick:linen,wool);
      m.pole(p(u,-.11),p(u,v+.112),.041,honey,oak,6)
    }
   }
   m.bulb(0,0,.156,.559,.559,.387,gold);m.end();
   bodyAt(x,z,5.771*size,6.01*size,y-.22,y+12.77*size,'mill');
   bodyAt(x,z+3.837*size,15.26*size,.255*size,y+.784*size,y+16.28*size,'millSails');
   Trips.handlers.push(t=>{if(o.visible)rotor.rotation.z=.37+.296*t})
 }
 function pavilion(){
   const x=320,z=-1342,y=height(x,z)+.124;
   const m=details('听岚亭 · 八角攒尖顶',x,z,375);
   slab(m,x,z,12.527,11.887,y);
   const p=(i,r,h)=>[x+sin((i+.5)*PI/4)*r,y+h,z+cos((i+.5)*PI/4)*r];
   for(let i=0;i<8;i++){
     const [a,,b]=p(i,5.278,0),[u,,v]=p(i+1,5.278,0);
     post(m,a,y,b,3.759,.219);
     m.pole(p(i,5.278,3.512),p(i+1,5.278,3.512),.162,cedar,ipe,8);
     if(i!==7&&i!==3){
       m.pole(p(i,5.278,.982),p(i+1,5.278,.982),.062,wood,ipe);
       m.pole(p(i,5.278,.488),p(i+1,5.278,.488),.036,honey,oak);
       railBody([a,b],[u,v],.138,y,y+1.006);
       m.pole(p(i,4.946,.492),p(i+1,4.946,.492),.216,honey,oak,8);
       railBody([a,b],[u,v],.764,y,y+.657,'bench')
     }
     const eave=(j,t,h=0)=>p(j,t*7.036,6.486-4.353*t+1.835*t*t+h);
     for(let n=0;n<6;n++){
       const r=n/6,t=(n+1)/6;
       m.face(eave(i,r),eave(i+1,r),eave(i+1,t),eave(i,t),n%2?slate:0x395d57,ipe);
       m.face(eave(i,r,-.17),eave(i,t,-.17),eave(i+1,t,-.17),eave(i+1,r,-.17),wood,oak);
       m.pole(eave(i,r,.017),eave(i,t,.017),.114,cedar,ipe,8);
       m.pole(eave(i,r,-.225),eave(i,t,-.225),.154,honey,oak,8)
     }
     m.pole(eave(i,1,-.073),eave(i+1,1,-.073),.137,wood,ipe,8);
     lamp(m,a,y+3.541,b,.411)
   }
   m.disc(x,y+6.927,z,.127,.97,gold,brushed,12);m.bulb(x,y+7.388,z,.234,.255,.234,gold,brushed);
   bodyAt(x,z,12.798,12.68,y+3.384,y+7.693,'roof');
   label(m,x,y+3.112,z+5.021,2.818,'听 岚 亭','NORTH CAPE    /    LOOKOUT');
   m.disc(x,y+.691,z-4.436,.063,1.378,coal,brushed,12);
   m.disc(x,y+.067,z-4.436,.291,.107,cedar,ipe,18);
   for(let k of [-1,1])m.pole([x+k*.316,y,z-4.26],[x,y+.981,z-4.436],.033,honey,brushed,8);
   m.pole([x,y+1.37,z-4.024],[x,y+1.418,z-5.191],.151,honey,brushed,16);
   m.pole([x,y+1.371,z-3.861],[x,y+1.371,z-4.031],.091,coal,plain,12);
   bodyAt(x,z-4.413,.329,.964,y,y+1.643,'scope');
   m.end();
   point('Look','北坡听岚亭',x,y,z,0,-.087,'越过果林看北岸海平线。点望远镜可以左右环顾、调远近、拍照。',4.781,'听岚亭 · 观景镜',()=>{
    const s={kind:'orchardLook',title:'听岚亭 · 眺望北岬',exit:'orchardLook',zoom:0};
    s.buttons=[['KeyQ',()=>s.zoom?'广角':'望远',()=>{s.zoom=1-s.zoom}],['KeyE','留影',()=>Trips.snapshot('风车果丘 · 北岬') ,'main']];
    s.tick=()=>Trips.status(s.zoom?'望远　× 2.4':'北岸全景','拖动或用方向键环顾，留下一张海岸风景。');
    s.lens=()=>Trips.camera(x,y+1.861,z-5.974,s.pan,-.135+s.tilt,s.zoom?26:64);
    return Trips.begin(s)
   })
 }
 function villages(){
   for(let [j,[x,z]] of [[198,-1264],[495,-1221],[636,-1179],[263,-1320],[557,-1197],[672,-1174]].entries()){
     const m=details('田园小村 · '+(j+1),x,z,342);
     // A staggered country lane, split rail garden fences and low flowering edges.
     for(let k of [-1,1]){
       const u=x+k*6.786,v=z+5.201,y=height(u,v);
       for(let i=0;i<3;i++){
         m.disc(u+i*1.862*k,y+.613,v,.088,1.364,honey,oak,7);
         botany.add(wild,u+i*1.862*k,y-.076,v-.394,1.311,1.381,1.282,k*i,0,64)
       }
       for(let h of [.427,.946])m.panel(u+k*1.85,y+h,v,3.833,.112,.089,honey,oak);
       bodyAt(u+k*1.85,v,3.823,.148,y-.143,y+1.187,'gardenFence')
     }
     if(j===3||j===1)windmill(x-4.62,z-2.26,j===3?1.26:.809);
     else cabin(m,x-5.43,z-2.971,7.36,6.787,cream,true);
     cabin(m,x+5.111,z-2.383,7.599,6.767,j%2?0xf6d9a5:0xedbe86,false);
     for(let side of [-1,1]){
       let u=x+side*8.795,v=z+3.51;
       tree(u,v,6.561,true);shadow(u,v,3.6,146)
     }
     m.end()
   }
   const m=details('果园 · 迎宾花门',380,-1161,232);
   for(let k of [-1,1]){
     let u=380+k*3.671,v=-1163;
     post(m,u,height(u,v),v,4.664,.269);
     bannerFruit(m,u,5.561,v+.159,.607,k>0);
     m.pole([u,5.566,v],[380+k*2.248,6.858,v],.103,wood,ipe)
   }
   m.panel(380,6.903,-1163,8.853,.356,.495,cedar,ipe);
   label(m,380,6.286,-1162.767,4.386,'北 岸 风 车 果 丘','NORTH ORCHARD   /   50 m',true);
   pennants(m,[376.412,5.487,-1162.624],[383.588,5.487,-1162.624],14);
   for(let [u,v,title,en] of [[352,-1206,'采摘园　←','U-PICK   /   WEST'],[408,-1207,'果酱厨房　→','JAM   /   EAST'],[337,-1297,'听岚亭　↖','NORTH CAPE'],[270,-1245,'亲子乐园　↙','GARDEN TRAIN']]){
     const h=height(u,v);
     m.disc(u,h+1.025,v,.096,2.089,wood,ipe,8);
     bodyAt(u,v,2.345,.132,h,h+2.148,'sign');
     label(m,u,h+1.826,v,2.332,title,en,true)
   }
   m.end();
   R8.action(380,height(380,-1163),-1163,4.16,'风车果丘 · 园区导览',marketMenu);
   const x=557,z=-1192,y=height(x,z);
   const picnic=details('树下野餐 · 草莓格桌布',x,z,88);
   for(let k of [-1,1]){
     const u=x+k*3.51,v=z+.924;
     picnic.panel(u,y+.768,v,2.776,.128,1.102,honey,oak);
     for(let j of [-1,1]){
       picnic.panel(u,y+.459,v+.863*j,2.88,.113,.424,wood,ipe);
       for(let i of [-1,1])picnic.panel(u+i*.944,y+.356,v+j*.467,.133,.894,.127,cedar,ipe,0,[j*.518,0,0])
     }
     bodyAt(u,v,2.814,2.049,y,y+.863,'table');
     for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
       let c=(i+j)%2?0xf8c8ae:i%2?0xdb6949:cream;
       picnic.panel(u+.231*i,y+.844,v+.213*j,.23,.018,.212,c,wool)
     }
     crate(picnic,u-.496,y+.855,v,k>0?0:1);
     for(let j of [-1,1]){
       picnic.disc(u+.581,y+.893,v+.252*j,.202,.047,cream,plain,12);
       picnic.disc(u+.829,y+.975,v+.138*j,.084,.227,j>0?berry:gold,plain,10)
     }
   }
   for(let k of [-1,1])post(picnic,x+k*2.61,y,z-1.36,2.827);
   picnic.panel(x,y+2.797,z-1.36,5.852,.204,.18,cedar,ipe);
   label(picnic,x,y+2.441,z-1.277,2.84,'东 岭 野 餐 村','ORCHARD PICNIC',true);picnic.end();
   point('Village','东岭野餐村',x,y,z+4.78,0,-.05,'红瓦村舍和苹果树，村外小路通往集市。',3.581,'野餐村 · 选一份野餐篮',purchase('market'))
 }
 pickGarden();market();kitchen();family();pavilion();villages();farmPlanting();
 botany.end();tiles();
 // Static colliders are also inserted by physics.js. The additional local
 // envelope can be sampled directly before the full island flight grid exists.
 for(let i=solidsAt;i<architecture.solids.length;i++){
   const [x,z,w,d,angle,bottom,top]=architecture.solids[i];
   protect(x,z,hypot(w,d)*.5,top)
 }
 for(let i=canopyStart;i<architecture.crowns.length;i++){
   const [x,z,r,b,h]=architecture.crowns[i];protect(x,z,r,h)
 }
 return {root,height,mask,clear,contains:inside,places,harvest,marketMenu,recipe}
})();
partial9.orchard=Orchard9;
