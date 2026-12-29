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
    if(cameraPosition.y>1511.)discard;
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
 // One atlas for the orchard's compound sprays. Draw each stem from the
 // axil outwards, with alternating leaflets and independently shaded halves.
 function twigTexture(){
   const t=R8.canvasTexture(384,384,(c,w,h)=>{
     c.lineCap='round';
     function stroke(x,y,a,b,r,tint){
       c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=r;c.strokeStyle=tint;c.stroke()
     }
     function blade(x,y,l,r,a,q){
       c.save();c.translate(x,y);c.rotate(a);
       const fill=c.createLinearGradient(0,0,0,-l);
       fill.addColorStop(0,'#446137');fill.addColorStop(.53,q>.56?'#97b958':'#719d46');fill.addColorStop(1,q>.6?'#cadf78':'#a9ca64');
       c.beginPath();c.moveTo(0,0);
       c.bezierCurveTo(-r*.97,-l*.13,-1.43*r,-l*.57,0,-l);
       c.bezierCurveTo(.88*r,-l*.64,1.57*r,-l*.28,0,0);
       c.fillStyle=fill;c.fill();
       c.beginPath();c.moveTo(0,0);c.lineTo(0,-l);
       c.bezierCurveTo(.88*r,-l*.64,1.57*r,-l*.28,0,0);
       c.fillStyle='rgba(22,56,18,.25)';c.fill();
       stroke(0,0,0,-l*.86,1.22,'rgba(223,238,133,.78)');
       for(let k=1;k<=5;k++)for(let s of [-1,1])stroke(0,-k*l*.125,s*r*.68*sin(k*.499),-l*(.213+k*.115),.77,'rgba(202,229,126,.57)');
       c.restore()
     }
     for(let j=0;j<5;j++){
       c.save();c.translate(192,377);c.rotate((j-2)*.327);
       const len=[198,268,304,257,195][j];
       stroke(0,0,0,-len,3.4,'#57452a');
       stroke(1,0,1,-len,1.36,'#abc16e');
       for(let i=0;i<5;i++)for(let k of [-1,1]){
         const f=.273+i*.156+.06*k*hash(j,i),d=18+42*sin(f*PI),h=-len*f,g=hash(i+j*31,k);
         const u=k*d,v=h-32-26*g;
         stroke(0,h,u,v,1.83,'#6c753e');
         for(let m=0;m<3;m++){
           const a=(.36+.303*m),b=hash(i+17*j,k*17+m),l=(31+16*b)*(.82+.23*f);
           blade(u*a,L(h,v,a),l,l*(.35+.07*g),k*(.27+.833*(m%2)+b*.68),b)
         }
       }
       blade(0,-len,57,19,.18,1);c.restore()
     }
   },'果木 · 复叶和支脉');
   t.anisotropy=2;return t
 }
 const sprays=new T.MeshLambertMaterial({side:T.DoubleSide,map:twigTexture(),alphaTest:.33,vertexColors:true});
 sprays.name='果木 · 层叠复叶';
 function fork(j){
   const a=j*2.399+.194*sin(j*3.148),r=j===10?.029:(.23+.053*sin(j*2.46))*(1-.031*j);
   const h=.435+.04*j+.058*sin(4.87*j);
   return new V(r*cos(a),h,r*sin(a))
 }
 const botany=(()=>{
   const groups=[],matrix=new T.Matrix4(),temp=new T.Quaternion(),vector=new V(),scale=new V();
   const bark=R8.phong('果林 · 枝叶',0xffffff,19,0x25251c,{side:T.DoubleSide,vertexColors:true});
   const timber=R8.phong('果木 · 树皮',0xffffff,11,0x181613,{vertexColors:true,side:T.DoubleSide});
   timber.customProgramCacheKey=()=>'orchard9-grooves';
   timber.onBeforeCompile=sh=>{
     sh.uniforms.treeNoise={value:lut};
     const v='varying vec3 groveLocal;\n';
     sh.vertexShader=v+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroveLocal=position;');
     sh.fragmentShader=v+'uniform sampler2D treeNoise;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 grain9=groveLocal.xz*2.83+groveLocal.y*vec2(.238,-.142);
       float layers9=texture2D(treeNoise,grain9*.38).x;
       vec3 grainM9=texture2D(treeNoise,grain9+layers9*.014).rgb;
       float lenticel9=smoothstep(.53,.93,grainM9.b);
       diffuseColor.rgb*=max(.43,.429+.728*layers9+.418*grainM9.r);
       diffuseColor.rgb+=.09*lenticel9*vec3(1.,.839,.603);
     `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal=normalize(normal+(grainM9-.5)*vec3(.27,.05,.23));`)
   };
   function make(name,build,cast,wood=false){
     const g=new T.Group(),m=model(g,false);build(m);m.end();
     const mesh=g.children[0];
     const a={name,geo:mesh.geometry,bins:new Map(),mat:wood?timber:bark,cast,count:0};groups.push(a);return a
   }
   function fringe(kind,fine){
     const p=[],uv=[],indices=[],normals=[],color=[],bush=kind!=='tree',straw=kind==='straw';
     const count=bush?(fine?26:9):11*(fine?13:3);
     for(let i=0;i<count;i++){
       const f=hash(i,597),g=hash(i,701),h=hash(i,493),a=i*2.399+g*.574;
       let pivot,dir,length,breadth;
       if(bush){
         const r=.076+.177*g;
         pivot=new V(r*cos(a),.037+h*(straw?.107:.287),r*sin(a));
         dir=new V(cos(a),.24+1.93*f,sin(a)).normalize();
         length=(straw?.38:.595)*(.761+.571*g)*(fine?1:1.18);
         breadth=(straw?.218:.327)*(1.147+h*.289)*(fine?1:1.21)
       }else{
         const limb=i%11;
         pivot=fork(limb);
         const v=fine?-.76+1.713*hash(i,776):[-.398,.369,.818][Math.floor(i/11)];
         dir=new V(cos(a)*sqrt(1-v*v),v,sin(a)*sqrt(1-v*v));
         // Fan branchlets out of the crown instead of from solid ellipsoids.
         if(!fine)dir.applyAxisAngle(Y,i*.921);
         dir.addScaledVector(pivot,.416).normalize();
         pivot.addScaledVector(dir,.008+.031*h);
         length=(.137+.097*g)*(fine?1:1.177);
         breadth=(.087+.057*f)*(fine?1:1.392)
       }
       const tangent=new V(-dir.z,0,dir.x).normalize().applyAxisAngle(dir,TAU*h);
       const k=p.length/3,sunlit=clamp(.37+(.49+.35*pivot.y)*f,.368,1.203);
       for(let [s,t] of [[-1,0],[1,0],[1,1],[-1,1]]){
         const q=pivot.clone().addScaledVector(dir,t*length).addScaledVector(tangent,s*breadth);
         const n=new V(q.x*1.17,q.y-(bush?.061:.425),q.z*1.17).addScaledVector(dir,.12).normalize();
         const light=(.78+.51*t)*(.535+.627*sunlit);
         p.push(q.x,q.y,q.z);normals.push(n.x,n.y,n.z);uv.push((s+1)*.5,t);
         color.push(light*(straw?.86:.98),light,light*(bush&&!straw?1.29:.94))
       }
       indices.push(k,k+1,k+2,k,k+2,k+3)
     }
     const geo=new T.BufferGeometry();
     for(let [n,a,k] of [['position',p,3],['normal',normals,3],['uv',uv,2],['color',color,3]])geo.setAttribute(n,new T.Float32BufferAttribute(a,k));
     geo.setIndex(indices);
     const a={name:bush?'果畦 · 羽状枝':'园林 · 枝叶',geo,mat:sprays,bins:new Map(),cast:fine,count:0};
     groups.push(a);return a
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
 const canopyTint=[0x8eb968,0x699440,0x426f34,0x588438,0x9eb653,0x406339,0x65963c];
 const stemShape=new T.CylinderGeometry(.56,1,1,7,1,true);
 function taper(m,a,b,r,c){
   const d=b.clone().sub(a),p=a.clone().lerp(b,.5);
   m.primitive(stemShape,p.x,p.y,p.z,r,d.length()+.41*r,r,c,plain,new T.Quaternion().setFromUnitVectors(Y,d.normalize()))
 }
 // Continuous growth rings from the fluted root flare to the leader.
 function bole(sides){
   const p=[],idx=[];
   const profile=[[-.098,.071],[.0,.054],[.022,.046],[.076,.035],[.156,.031],[.24,.029],[.364,.024],[.426,.021],[.528,.014],[.643,.011],[.813,.005]];
   for(let [i,[y,w]] of profile.entries())for(let j=0;j<sides;j++){
     const a=j*TAU/sides,r=w*(1+.071*sin(a*4+y*24)+.036*cos(a*7-y*15)+.211*sin(a*6-.54)*Math.exp(-17*max(0,y)));
     const bend=S(.15,.491,y);
     p.push(-.011*sin(11*y)+.014*bend+r*cos(a),y,.019*sin(5*y)+r*sin(a));
     if(i){const k=i*sides+j,q=i*sides+(j+1)%sides;idx.push(k-sides,k,q,q,q-sides,k-sides)}
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
 }
 const trunk9=bole(23);
 function crown(m,near,apple){
   const waist=new V(-.011,.224,.016),heart=new V(.021,.445,.015);
   if(near)m.primitive(trunk9,0,0,0,1,1,1,0x80563e);
   else taper(m,new V(0,-.085,0),heart,.032,0x6e4a33);
   taper(m,heart,fork(10),.014,0x855f40);
   for(let j=0;j<10;j++){
     const tip=fork(j),start=waist.clone().lerp(heart,.206+j*.081),elbow=start.clone().lerp(tip,.59);
     elbow.y-=.036;elbow.x+=sin(3.26*j)*.028;
     if(!near){m.pole(start.toArray(),tip.toArray(),.0092,0x65432b,plain,4);continue}
     taper(m,start,elbow,.015,0x754c35);taper(m,elbow,tip,.009,0x795132);
     for(let k of [-1,1]){
       let end=tip.clone().add(new V(.081*cos(j+k),.079*sin(4.4*j)+.028,.094*sin(j+k)));
       taper(m,elbow,end,.0067,0x785a37);
       if(apple&&k===1){
         const u=end.x,v=end.y-.052,w=end.z;
         m.pole(end.toArray(),[u,v,w],.0021,0x705632,plain,4);
         m.primitive(bud,u,v-.023,w,.023,.025,.022,j%3?0xcd3b24:0xf1a034)
       }
     }
   }
 }
 const leafEdge=botany.fringe('tree',true),leafFar=botany.fringe('tree',false),
    crownNear=botany.make('果林 · 曲枝主干',m=>crown(m,true,false),true,true),
    crownFar=botany.make('果林 · 枝架',m=>crown(m,false,false),false),
    orchardTree=botany.make('苹果树 · 挂果',m=>crown(m,true,true),true,true);
 // Leave the fruit trees visible from a glider and the opposite mountain.
 // At this sampling distance an entire crown spans roughly 4 to 20 pixels.
 const groveFar=botany.make('果丘 · 林冠远影',m=>{
   m.pole([0,0,0],[0,.56,0],.029,0x614834,plain,5);
   const shades=[0x456f35,0x3b692f,0x71973c,0x537b27,0x537b40,0x7a9c42,0x4e7634];
   for(let j=0;j<7;j++){
     const p=fork(j+3),r=.226-.028*hash(j,39);
     const high=[p.x*.86,p.y+r,p.z*.87],low=[p.x,p.y-.184,p.z];
     const edge=n=>[p.x+r*cos(n*TAU/5),p.y+.017+.045*sin(7*n+j),p.z+r*sin(n*TAU/5)];
     for(let i=0;i<5;i++){
       m.face(edge(i),high,edge(i+1),edge(i+1),shades[(i+j*3)%7]);
       m.face(edge(i),edge(i+1),low,low,shades[j%2])
     }
   }
 },false);
 const treeSpots=new Set();
 function tree(x,z,h,fruit=false){
   if(!inside(x,z)||min(x-X0,X1-x,z-Z0,Z1-z)<h*.58+2||coast(x,z)>-19)return;
   let key=Math.floor(x/3)*1000+Math.floor(z/3);
   if(treeSpots.has(key))return;treeSpots.add(key);
   const y=height(x,z),a=rand(0,TAU),width=h*rand(.801,1.08),tint=[0xfff3da,0xcce1b3,0xf1ffea,0xffedbd][Math.floor(rand(0,4))];
   const d=fruit?34:53;
   const limit=fruit?68:112;
   botany.add(leafEdge,x,y,z,width,h,width,a,0,limit,tint);
   botany.add(leafFar,x,y,z,width,h,width,a,limit,fruit?225:367,tint);
   botany.add(fruit?orchardTree:crownNear,x,y,z,width,h,width,a,0,d,tint);
   botany.add(crownFar,x,y,z,width,h,width,a,d,fruit?225:367,tint);
   botany.add(groveFar,x,y,z,width,h,width,a,fruit?225:367,4100,tint);
   bodyAt(x,z,h*.061,h*.061,y-.43,y+h*.521,'trunk');
   canopyAt(x,z,width*.401,y+h*.481,y+h*1.098);
   shadow(x,z,width*.692,168);shadow(x+.14*h,z+.071*h,width*.428,93)
 }
 function shrub(m,type){
   const straw=type===1;
   for(let j=0;j<7;j++){
     const a=j*2.399,b=.79+.216*sin(2.84*j),x=cos(a)*.354*b,z=sin(a)*.383*b,y=(straw?.327:.641)*b;
     const base=new V(0,-.08,0),tip=new V(x,y,z);
     taper(m,base,tip,.018,straw?0x607530:0x825734);
     for(let i=0;i<5;i++){
       const t=a+i*1.617;
       const v=tip.clone().multiplyScalar(.703+.065*i);
       leaflet(m,v.x,v.y,v.z,t,.251,.072,canopyTint[(i+j)%7],.571*cos(t))
     }
     for(let k=0;k<(straw?1:3);k++){
       const r=straw?.069:.043;
       const u=x*1.325+.051*sin(k*3),w=z*1.334+.059*cos(k*2.7),h=y+.063*cos(k*2);
       m.pole(tip.toArray(),[u,h+.045,w],.006,0x667e3b,plain,4);
       m.primitive(bud,u,h,w,r,straw?.086:r,r,straw?0xd12529:k%2?0x384898:0x566db4);
       if(straw)leaflet(m,u,h+.079,w,a,.097,.038,0x588832,-.36)
     }
   }
 }
 const rows=[0,1].map(i=>[botany.fringe(i?'straw':'berry',false),botany.fringe(i?'straw':'berry',true),
    botany.make(i?'草莓畦':'蓝莓丛',m=>shrub(m,i),true)]);
 function lowBush(type,x,y,z,w,h,a,to){
   botany.add(rows[type][0],x,y,z,w,h,w,a,26,to);
   botany.add(rows[type][1],x,y,z,w,h,w,a,0,26);
   botany.add(rows[type][2],x,y,z,w,h,w,a,0,15)
 }
 const daisy=(()=>{
   const p=[],ix=[];
   for(let j=0;j<11;j++){
     const a=TAU*j/11,k=p.length/3;
     for(let i=0;i<=4;i++){
       const t=i/4,l=.14+.861*t,w=.26*sqrt(max(.002,sin(t*PI)));
       for(let s of [-1,0,1]){
         p.push(l*cos(a)+w*s*sin(a),.18*sin(PI*t)-.26*t*t+.136*t*sin(j*7)+.083*s*s,l*sin(a)-w*s*cos(a));
         if(i&&s>-1){const u=k+3*i+s+1;ix.push(u-4,u-3,u,u-4,u,u-1)}
       }
     }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g
 })();
 const wild=botany.make('蜜源花带',m=>{
   for(let i=0;i<9;i++){
     const a=i*2.399,x=sin(a)*sqrt(i)*.23,z=cos(a)*sqrt(i)*.23,y=.34+.199*sin(i*3.242+.58);
     const tilt=[.527*sin(a)+.188,a,.237*cos(i)];
     m.pole([x,-.1,z],[x+.062,y,z+.059],.006,0x537637,plain,4);
     for(let k=0;k<4;k++)leaflet(m,x+.022,y*.21,z+.029,a+k*2.61,.186+.041*sin(i),.054,k%2?0x6d963a:0x479348,.68+.431*cos(i+k));
     m.primitive(daisy,x+.062,y,z+.059,.074,.074,.074,i%4===1?0xffb524:0xfff8dd,plain,tilt);
     m.primitive(bud,x+.062,y+.009,z+.059,.024,.017,.024,i%4===1?0x9d4b0b:0xf2a42a)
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
       lowBush(type,x,y,z,w,h,angle,247);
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
 // Basket offers and hands-on workshops have their own service panel. Neither
 // uses the product catalogue. Stand by a tagged item to inspect that item.
 const offer=id=>()=>Life9.open('service',id);
 function produce(id,name,x,y,z,a,goods,aisle=1.54){
   partial9.shopfront?.register({id,name,x,y,z,a,goods});
   const c=cos(a),s=sin(a);
   for(const item of goods){
     const u=x+c*item.x+s*aisle,v=z-s*item.x+c*aisle;
     R8.action(u,y,v,1.823,()=>name+' · '+civicSpec.items[item.key].name,
       ()=>partial9.shopfront?.browse(id,item.key),
       ()=>abs(P.y-y)<1.12&&s*(P.x-x)+c*(P.z-z)>.46,.67)
   }
 }
 function row(keys,step,y,scale=1,z=0){
   return keys.map((key,i)=>({key,x:(i-(keys.length-1)/2)*step,y,z,scale,tagZ:.36}))
 }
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
 function crate(m,x,y,z,k,liveFruit=false){
   const c=[0xbd2445,0x364e9c,0xef8a24,0x91b438,0xf1b13b][k];
   m.panel(x,y+.048,z,1.017,.093,.714,cedar,ipe);
   for(let s of [-1,1]){
     m.panel(x+.482*s,y+.183,z,.042,.279,.722,honey,oak);
     for(let j=0;j<2;j++)m.panel(x,y+.105+j*.12,z+.34*s,1.032,.093,.039,wood,ipe)
   }
   if(!liveFruit)for(let j=-1;j<2;j++)for(let i=-2;i<3;i++){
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
     [-10.679,4.11,'田野小铺','PICNIC',clay,'田野小铺 · 买野餐篮','market','orchardPicnic',
       ['wood','glass','water','bread','berry','milk','fish','oil','salt']],
     [10.679,4.11,'每日鲜食','PRODUCE',teal,'农贸集市 · 买食材篮','farmers','orchardProduce',
       ['flowers','jam','bread','milk','fish','berry','water','oil','salt']],
     [-10.679,-4.736,'麦香面包坊','BAKERY',gold,'面包坊 · 下午茶','bakery','orchardBakery',
       ['water','bread','coffee','bun','loaf','cake','juice','milk','berry']],
     [10.679,-4.736,'盐花手作间','SOAP',blue,'手作间 · 海盐皂','craft','orchardSoap',
       ['wood','glass','oil','salt','soap','shell','postcard','jam','flowers']]
   ];
   for(let [j,[dx,dz,title,en,c,txt,id,shop,keys]] of vendors.entries()){
     const u=x+dx,v=z+dz;
     m.panel(u,y+.564,v,6.536,1.127,1.531,c,ipe);
     m.panel(u,y+1.103,v,6.707,.15,1.663,cream,travertine);
     bodyAt(u,v,6.71,1.66,y,y+1.19,'counter');
     for(let s of [-1,1])post(m,u+s*3.346,y,v-.816,2.943,.168);
     awning(m,u,y+2.981,v-.836,6.91,c,1.995);
     label(n,u,y+.686,v+.869,2.116,title,en,false,j===3?blue:pine);
     // Three raised, shallow boards replace the old dummy produce. Every
     // price card is on its own board, in front of the corresponding item.
     for(let k of [-1,0,1]){
       const a=u+2.061*k;
       n.panel(a,y+1.212,v,2.032,.068,1.22,j===1?0xb8d4cb:honey,j===1?travertine:oak,.022);
       n.panel(a,y+1.209,v+.611,1.945,.021,.009,gold,plain)
     }
     produce(shop,title,u,y,v,0,row(keys,.687,1.246,.966,.056));
     // A dedicated side sign keeps the fixed-price offer off the shop action.
     label(n,u+2.452,y+.662,v+.869,1.167,txt.split(' · ')[1],'SERVICE',false,pine);
     R8.action(u+3.217,y,v+1.547,1.213,txt,offer(id),()=>abs(P.y-y)<1.12&&P.z>v+.571,.653)
   }
   for(let i of [-1,1]){
     let u=x+i*3.65;
     n.panel(u,y+.412,z-.72,1.93,.831,4.014,wood,ipe,.071);
     bodyAt(u,z-.72,1.93,4.014,y,y+1.341,'crates');
     // Opposing island fixtures are read from the central north-south aisle.
     const side=i<0?'orchardGifts':'orchardSupplies';
     const keys=i<0?['postcard','shell','jam','flowers']:['wood','glass','oil','salt'];
     n.panel(u,y+.849,z-.72,1.626,.043,3.861,i<0?cream:honey,oak,.019);
     produce(side,i<0?'果丘伴手礼':'工坊材料',u,y,z-.72,-i*PI/2,row(keys,.94,.8705,1.16,.084),1.708);
     for(let v of [z-8.936,z+8.712]){
       n.disc(u,y+.382,v,.513,.766,clay,ipe,15);
       n.disc(u,y+.756,v,.58,.137,brick,plain,15);
       for(let h=0;h<14;h++)flower(n,u,y+.748,v,h*2.4,.48+.127*sin(h),.54+.17*cos(h))
       bodyAt(u,v,.97,.97,y,y+.831,'pot')
     }
   }
   for(let k of [-1,1]){
     // Rolling farm stands at either side of the entrance.
     const u=x+7.907*k,v=z+11.991,b=height(u,v);
     n.panel(u,b+.774,v,2.66,.126,1.292,cedar,ipe);
     for(let j of [-1,1]){
       n.panel(u,b+.966,v+j*.599,2.71,.273,.092,honey,oak);
       n.hoop(u,b+.552,v+j*.79,.498,.054,coal,plain,'z',20);
       n.pole([u,b+.552,v+j*.531],[u,b+.552,v+j*.926],.085,honey,oak,7);
       for(let h=0;h<6;h++)n.pole([u,b+.552,v+j*.79],[u+.499*cos(h*PI/3),b+.552+.499*sin(h*PI/3),v+j*.79],.026,wood,ipe,6);
       n.pole([u,b+.697,v+.413*j],[u+2.62*k,b+.398,v+.413*j],.059,wood,ipe,7);
     }
     // Clear the projecting wheels and rails before adding the display deck.
     n.panel(u,b+.941,v,2.441,.207,.973,honey,ipe);
     n.panel(u,b+1.086,v,2.576,.083,1.111,cream,oak,.029);
     produce(k<0?'orchardFruitCart':'orchardBreadCart',k<0?'鲜果小车':'烘焙小车',u,b,v,0,
       row(k<0?['berry','jam','water']:['bun','loaf','milk'],.838,1.1275,1.091),1.369);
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
   Trips.pick('风车农贸集市','单件食材请在柜前对着价签挑选。摊位右侧提供整篮、下午茶与海盐皂体验。西坡的鲜果可以送去工厂做果酱。',[
    ['农贸食材篮','双莓鲜果、鲜奶和鱼',offer('farmers')],
    ['田野野餐篮','双莓鲜果、面包和饮用水',offer('market')],
    ['麦香面包坊','坐下享用下午茶',offer('bakery')],
    ['盐花手作间','体验海盐皂制作',offer('craft')],
    ['西坡采摘园','采一篮成熟的草莓和蓝莓',()=>Trips.play('orchardPick')],
    ['果酱厨房','学配方，练习翻拌和装瓶',()=>Trips.play('orchardKitchen')],
    ['蜜蜂小乐园','亲子观光车与小风车',()=>warpTo('orchardKids')],
    ['北坡观景亭','远眺海岸，留一张合影',()=>warpTo('orchardLook')]
   ])
 }
 // Close-focus leaves have a rolled cross-section, a raised midrib and
 // serrated margins. One UV field supplies secondary veins to every blade.
 const leafVeins=R8.canvasTexture(192,320,(p,w,h)=>{
   const t=p.createLinearGradient(0,0,w,0);
   for(let [x,c] of [[0,'#acb982'],[.29,'#dee9bf'],[.464,'#f6f9e1'],[.5,'#cdd587'],[.557,'#c8da96'],[.84,'#ddefb2'],[1,'#bac58d']])t.addColorStop(x,c);
   p.fillStyle=t;p.fillRect(0,0,w,h);
   for(let i=0;i<4400;i++){
    p.fillStyle=i%3?'rgba(251,254,185,.083)':'rgba(44,62,21,.21)';
    p.fillRect(hash(i,34)*w,hash(i,546)*h,1.95,1.47)
   }
   for(let k of [-1,1]){
     for(let j=0;j<10;j++){
       let y=h*(.146+j*.091)+3*k;
       for(let i=0;i<6;i++){
        p.strokeStyle='rgba(239,246,185,.45)';p.lineWidth=.98;p.beginPath();
        const u=.157*i;
        p.moveTo(96+u*92*k,y-44*u+8*sin(PI*u));
        p.lineTo(96+(u+.104)*92*k,y-44*u-22);p.stroke()
       }
       p.beginPath();p.moveTo(96,y);p.quadraticCurveTo(146+50*(k-1),y-4,96+96*k,y-44);
       p.strokeStyle='rgba(45,72,11,.54)';p.lineWidth=5.1;p.stroke();
       p.strokeStyle='rgba(253,251,180,.98)';p.lineWidth=2.73;p.stroke()
     }
   }
   p.fillStyle='#ecf2a4';p.beginPath();p.moveTo(w/2-3,h);p.lineTo(w/2,0);p.lineTo(w/2+3,h);p.fill()
 },'莓叶 · 网状叶脉');
 const bladeSurface=R8.phong('莓叶 · 角质层',0xffffff,27,0x353d28,{map:leafVeins,vertexColors:true});
 bladeSurface.customProgramCacheKey=()=>'orchard9-green';
 bladeSurface.onBeforeCompile=sh=>{
   sh.uniforms.petalSun=fx.dir;
   sh.fragmentShader='uniform vec3 petalSun;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 nn9=inverseTransformDirection(normal,viewMatrix);
    float back9=max(0.,dot(-nn9,petalSun));
    outgoingLight+=diffuseColor.rgb*(.08+back9*.55)*vec3(1.17,1.,.413);
    #include <opaque_fragment>`)
 };
 function leaves(parent){
   const pts=[],st=[],rgb=[],ix=[],color=new T.Color();
   function blade(x,y,z,a,b,l,r,twist,tone,detail=12){
     const start=pts.length/3,axis=new V(cos(a)*cos(b),sin(b),sin(a)*cos(b));
     const lateral=new V(sin(a),0,-cos(a)),up=new V().crossVectors(axis,lateral),p=new V();
     color.set(tone);
     const seed=x*6.23+z*3.77+y*8.92,arc=.183+.073*sin(seed*1.62);
     for(let i=0;i<=detail;i++){
       const t=i/detail,s=sin(PI*t),w=r*pow(max(.003,s),.679)*(1.036+.099*cos(PI*t));
       const bend=twist*(.5+.57*t)+.234*cos(seed+t*3.4);
       for(let j=0;j<=4;j++){
        const f=j*.5-1,edge=abs(f),k=w*f*(edge>.95&&i%2?.908:1);
        const rib=(j===2?.022:.0)*s,roll=(-.28*edge*edge+.094*edge*sin(i*1.82+seed))*w+l*rib;
        const u=cos(bend)*k-sin(bend)*roll+.034*l*sin(t*PI*1.47);
        const v=sin(bend)*k+cos(bend)*roll+l*(arc*s-.164*t*t);
        p.set(x,y,z).addScaledVector(axis,l*t).addScaledVector(lateral,u).addScaledVector(up,v);
        pts.push(p.x,p.y,p.z);st.push(j*.25,t);
        const light=(.573+.497*t+.116*s)*(j===2?1.21:1);
        rgb.push(color.r*light,color.g*light,color.b*light);
        if(i&&j){let q=start+i*5+j;ix.push(q-6,q-1,q,q-6,q,q-5)}
       }
     }
   }
   function end(){
     if(!ix.length)return;
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(st,2));
     g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();
     R8.draw(parent,g,bladeSurface,'果台 · 卷叶与花萼')
   }
   return {blade,end}
 }
 // The same berry skin mesh serves ripe and green fruit. Shallow depressions
 // change the surface normal around the achenes. Blueberry crown lobes grow
 // from the skin around a recessed scar rather than sitting on a sphere.
 const skins=[];
 function hull(straw){
   if(skins[+straw])return skins[+straw];
   const cols=straw?96:44,latitude=straw?62:27,pts=[],colors=[],ix=[],seeds=[];
   const radius=t=>.155*pow(max(.00005,sin(PI*t)),.603)*(1.25-.63*t);
   const lift=t=>.174-.375*t;
   if(straw)for(let j=0;j<8;j++){
     const count=[10,13,14,14,13,12,10,7][j];
     for(let i=0;i<count;i++){
       const t=.105+.111*j+.023*(hash(i,j)-.5),a=(i+(j%2)*.52+.213*hash(j+81,i))*TAU/count;
       seeds.push([a,t])
     }
   }
   for(let i=0;i<=latitude;i++)for(let j=0;j<cols;j++){
     const a=TAU*j/cols,t=i/latitude,u=sin(PI*t);
     let r,y,tone;
     if(straw){
       let d=4;
       for(let [b,v] of seeds){
         if(abs(v-t)>.101)continue;
         const dx=min(abs(a-b),TAU-abs(a-b))*radius(v),dy=(t-v)*.387;
         d=min(d,(dx/.0142)**2+(dy/.0213)**2)
       }
       const dent=Math.exp(-1.39*d),lip=Math.exp(-1.931*(d-1.094)**2);
       r=radius(t)*(1+.031*sin(3*a+.64)+.013*sin(8*a+t*4))-.0111*dent+.0019*lip;
       y=lift(t)+.0036*sin(4*a)*u;
       tone=(.829+.19*u)*(.98-.478*dent+.156*lip)*(.969+.091*hash(i,j))
     }else{
       const c=sin(a*5.0+.7),fold=Math.exp(-((t-.115)**2)*591);
       r=.171*pow(max(.0001,u),.861)*(1+.019*cos(4*a)+.107*c*fold);
       y=.157*cos(t*PI)-.052*Math.exp(-t*t*163)+fold*(.011+.006*c);
       tone=(.79+.208*sin(t*PI))*(1-.866*Math.exp(-t*t*61))*(.938+.097*hash(i,j));
     }
     pts.push(r*cos(a)+.006*u*sin(t*5.4),y,r*sin(a));
     colors.push(tone,tone*(straw?.68+.41*t:1),tone);
     if(i>0){
       const p=i*cols+j,q=i*cols+(j+1)%cols;
       ix.push(p-cols,q-cols,q,p-cols,q,p)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();
   return skins[+straw]={g,seeds,radius,lift}
 }
 const skinMat=R8.phong('鲜果 · 果粉',0xffffff,45,0x6d6759,{vertexColors:true,side:T.FrontSide});
 skinMat.customProgramCacheKey=()=>'berry-orchard9';
 skinMat.onBeforeCompile=sh=>{
   sh.uniforms.microFruit={value:lut};sh.uniforms.duskFruit=nightMix;
   const vary='varying vec3 berryP9;\n';
   sh.vertexShader=vary+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nberryP9=position;');
   sh.fragmentShader=vary+'uniform sampler2D microFruit;uniform float duskFruit;\n'+sh.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 layer9=berryP9.xy+berryP9.z*vec2(.41,.66);
      vec3 powder9=texture2D(microFruit,layer9*.35).rgb;
      vec3 pore9=texture2D(microFruit,layer9*1.76).rgb;
      float berry9=step(diffuseColor.r*1.31,diffuseColor.b);
      diffuseColor.rgb*=.82+.232*powder9.g+.192*(pore9.r-.32);
      float bloom9=smoothstep(.194,.913,powder9.r*.79+.42*pore9.b);
      diffuseColor.rgb+=berry9*bloom9*vec3(.085,.117,.151)*smoothstep(.006,.12,diffuseColor.b);
    `)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+.097*(pore9-.5)+.047*(powder9-.5));`)
    .replace('#include <opaque_fragment>',`
      vec3 eyeBerry=normalize(vViewPosition);
      float rim9=pow(1.-max(0.,dot(eyeBerry,normal)),2.72);
      float bounce9=max(.0,dot(normal,normalize(vec3(-.471,.555,.712))));
      vec3 glint9=vec3(1.,.927,.87)*(.19*pow(bounce9,23.)+.53*pow(bounce9,119.));
      float skirt9=.161+.839*smoothstep(-.184,.038,berryP9.y);
      outgoingLight-=reflectedLight.directSpecular*.672*berry9;
      outgoingLight+=(glint9*(1.-.58*berry9)+vec3(.129,.154,.202)*rim9+diffuseColor.rgb*(.24+.338*bounce9))*skirt9*(1.-duskFruit*.737);
      #include <opaque_fragment>`)
 };
 function fruitProto(straw,ripe){
   const g=new T.Group(),m=model(g,false),leaves9=leaves(g);
   const {g:shape,seeds,radius,lift}=hull(straw);
   const mat=skinMat.clone();mat.customProgramCacheKey=skinMat.customProgramCacheKey;mat.onBeforeCompile=skinMat.onBeforeCompile;
   mat.color.set(straw?(ripe?0xf02536:0xd7de8a):(ripe?0x343c76:0x90b460));
   R8.draw(g,shape,mat,straw?'草莓 · 果面与瘦果窝':'蓝莓 · 杯形花冠',false);
   if(straw){
     for(let [a,t] of seeds){
       let r=radius(t)*(1+.031*sin(3*a+.64)+.013*sin(8*a+t*4))-.0078;
       const lean=Math.atan((radius(t+.012)-radius(t-.012))/.009);
       m.primitive(bud,r*cos(a)+.006*sin(PI*t)*sin(t*5.4),lift(t)+.0036*sin(4*a)*sin(PI*t),r*sin(a),
         .0058,.0122,.0054,ripe?0xffcb70:0xf0dd94,plain,[0,-a,lean])
     }
     for(let i=0;i<9;i++)leaves9.blade(0,.193,0,i*TAU/9,-.305-.21*sin(4.1*i),.121+.034*sin(i),.036,.28*sin(i),i%2?0x7eae32:0x599336,8);
     m.pipe([[.001,.156,0],[.004,.205,-.007],[.023,.242,-.022]],.009,0x617d2a,plain,6,6)
   }else{
     const c=ripe?0x2b243c:0x577432;
     m.bulb(0,.115,0,.029,.009,.031,c);
     for(let i=0;i<5;i++){
       const a=(i+.17)*TAU/5,pt=(u,r,h)=>[r*cos(a+u),h,r*sin(a+u)];
       for(let j=0;j<8;j++){
         let p=(j/8-.5)*1.256,q=p+.157;
         const mid=u=>pt(u,.043+.019*cos(u*5),.149+.011*cos(u*5));
         m.face(pt(p,.018,.111),pt(q,.018,.111),mid(q),mid(p),c);
         m.face(mid(p),mid(q),pt(q,.071,.146),pt(p,.071,.146),ripe?0x39406a:0x6d8539)
       }
     }
   }
   leaves9.end();m.end();return g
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
           lowBush(k<0?0:1,a,y-.068,w,.927,1.123+.139*sin(h*3.7+i),i*1.47+h,149)
         }
       }
     }
     m.panel(x+k*9.82,y+.134,z,6.037,.272,1.56,honey,ipe);
     bodyAt(x+k*9.82,z,6.037,1.56,y,y+.312,'bed');
     m.disc(x+k*9.82,y+1.153,z,.07,1.916,wood,ipe,8);
     label(m,x+k*9.82,y+1.793,z,2.3,k<0?'蓝 莓 畦':'草 莓 畦',k<0?'HIGHBUSH BLUEBERRY':'STRAWBERRY',true,k<0?blue:berry);
     for(let j=0;j<11;j++)botany.add(wild,x+k*9.82-2.56+j*.503,y+.215,z,.646,.9,.653,j,0,66)
   }
   const overhead=leaves(n.parent);
   for(let i=-7;i<=7;i++){
     const u=x+i*.659;
     m.panel(u,y+3.93,z,.127,.188,10.142,honey,oak);
     if(i%3!==0)continue;
     for(let k=0;k<18;k++){
       let v=z-4.987+.576*k;
       const a=u+.173*sin(k*.768),b=u+.173*sin((k+1)*.768);
       m.pole([a,y+3.936,v],[b,y+3.936,v+.576],.037,cedar,ipe,7);
       for(let j=0;j<5;j++){
         const c=j*2.399+i+.482*k;
         overhead.blade(a,y+3.94,v+.176,c,.026-.241*cos(c),.548+.096*sin(37*c),.198,.934*cos(12*c),canopyTint[(k+j)%7],8)
       }
     }
   }
   overhead.end();
   bodyAt(x,z,10.16,10.03,y+3.513,y+4.213,'roof');
   label(m,x,y+3.201,z+4.371,3.81,'西 坡 采 摘 园','U-PICK   /   BLUEBERRY & STRAWBERRY',true);
   // Set ripe and green fruit along actual bent canes and three rows of leaves.
   const proto=kinds.map(k=>[fruitProto(k==='straw',false),fruitProto(k==='straw',true)]);
   const rack=R8.visibility(group('双莓 · 采摘花架',root,x,y,z),x,y+1,z,57);
   const vine=model(rack),fronds=leaves(rack);
   const stemwood=R8.finish('葡萄藤与竹架',islandTextures.wood,[2.77,1.09,2.62],4.8,.09,17,0x211a15,.56);
   // Trellis is kept open around each fruit. Rear canes give the leaves
   // a penumbra and shade the view without moving the hit targets.
   for(let k=0;k<17;k++){
     const u=-2.54+.318*k;
     const branch=(t)=>[u+.183*sin(k*17+t*6.317),.47+2.747*t,-.76+.118*cos(k*7+t*4.68)];
     vine.pipe(Array.from({length:8},(_,i)=>branch(i/7)),.015+.014*hash(k,912),k%2?0x615237:0x6a5733,stemwood,6,10);
     for(let j=0;j<11;j++){
       const t=(j+.21+.53*hash(j,k))/11,a=branch(t),b=2.399*j+k*13;
       fronds.blade(...a,b,.761*sin(j+k),.418+.169*hash(k,j+85),.147,.639+1.01*sin(b),canopyTint[(k+j)%7],9)
     }
   }
   vine.panel(0,.24,-.47,5.64,.491,1.113,wood,ipe,.061);
   vine.panel(0,.498,-.47,5.529,.046,.998,0x573524);
   bodyAt(x,z-.446,5.64,1.235,y,y+2.615,'plants');
   for(let k of [-1,1]){
     vine.disc(2.49*k,1.459,-.579,.079,2.931,honey,stemwood,14);
     for(let j=0;j<3;j++)for(let i=0;i<4;i++)vine.hoop(2.49*k,1.276+.656*j+.021*i,-.579,.092,.012,0xcba268,plain,'y',12)
   }
   for(let j=0;j<3;j++){
     const h=.979+j*.656;
     vine.pole([-2.49,h+.34,-.579],[2.49,h+.34,-.579],.034,wood,stemwood,9);
     for(let i=0;i<4;i++){
       const b=i+4*j,u=(i-1.5)*.781+.059*sin(j*3+i),v=.121+.095*cos(i*3.77+j),a=h+.048*cos(i+2.794*j);
       const type=[0,1,1,0,1,0,0,1,0,1,1,0][b],ripe=![1,4,6,11].includes(b);
       const node=proto[type][+ripe].clone();
       node.position.set(u,a,v);
       if(!type)node.rotation.x=.801;
       rack.add(node);crop.push({node,type:kinds[type],ripe,base:node.position.clone()});
       let stalk=[u+.079,a+.294,v-.194];
       vine.pipe([[u+.162,.412,-.621],[u-.187,h*.72,-.573],[u+.159,a+.364,-.462],stalk],.014,0x697638,stemwood,7,12);
       const join=type?[u+.023,a+.237,v-.022]:[u-.032,a+.122,v-.083];
       vine.pipe([stalk,[u+.041,a+.302,v-.085],join],.0076,type?0x70953c:0x68452d,plain,6,7);
       for(let k=0;k<8;k++){
         const theta=k*2.411+i*j-1.34;
         const b=hash(k+36,i+13*j),f=hash(i+5,k-12*j),h0=a+.335+.075*sin(k*3+j);
         const X=u+.163*cos(theta),Z=-.343+.156*sin(theta);
         vine.pole([u+.155,a+.364,-.462],[X,h0,Z],.0066,0x809139,plain,5);
         const tilt=sin(theta)>.07?.156+.239*f:.935*f-.34;
         fronds.blade(X,h0,Z,theta,tilt,.247+.167*b,type?.129:.088,.64+.86*cos(theta*2.4),canopyTint[(i+j+k)%7])
       }
       // A naturally drooping pair flanks each berry, facing the visitor.
       for(let k of [-1,1]){
         const t=hash(i+k*31,j*7);
         fronds.blade(stalk[0],stalk[1],stalk[2],k>0?.24+t*.31:PI-.038-t*.33,-.46*t,.254+.067*t,.088,k*(-1.01-.29*t),canopyTint[(i+j+k+5)%7],14)
       }
     }
   }
   for(let k of [-1,1])for(let j=0;j<4;j++){
     const axis=k*(1.716+j*.298),a=j*1.722+k;
     const limb=t=>[axis+.136*sin(t*5.293+a),.452+2.383*t,-.41+.149*sin(t*9.786-a)];
     vine.pipe(Array.from({length:9},(_,i)=>limb(i/8)),.023,0x685332,stemwood,7,15);
     for(let i=0;i<19;i++){
       const t=i/19,alpha=k*.439+i*2.399+.63*j,r=hash(i+32*j,k),p=limb(t);
       const end=[p[0]+.124*cos(alpha),p[1]+.108*r,p[2]+.15*sin(alpha)];
       vine.pole(p,end,.006,0x768636,plain,5);
       fronds.blade(...end,alpha,.941*cos(alpha+.66),.257+.154*r,.134,r*2.64-.43,canopyTint[(i+j)%7],11);
       if(hash(k*i-j*33,7*j+i)>.812){
         const b=p[0]+.057*sin(i),h=p[1]+.179*r;
         vine.pipe([p,[b,h+.059,-.153],[b,h,-.048]],.006,0x698939,plain,5,6);
         vine.bulb(b,h,-.033,.025,.023,.018,gold);
         for(let m=0;m<5;m++){
           const o=m*TAU/5+.152*i;
           vine.primitive(bud,b+.035*cos(o),h+.035*sin(o),-.046,.041,.027,.012,m%2?linen:0xfffbef,plain,[.117,.053,o])
         }
       }
     }
   }
   fronds.end();
   const basket=group('柳条篮',rack,0,0,.996),bowl=model(basket,false);
   for(let j=0;j<10;j++){
     const q=j/9;
     for(let i=0;i<52;i++){
       const p=(u,v)=>{
         let a=u*TAU/52,r=.384+.092*(q+.11*v)+.0087*cos(u*PI+PI*j);
         return [r*cos(a),.251+.0326*(j+.923*v),r*sin(a)]
       };
       bowl.face(p(i,0),p(i,1),p(i+1,1),p(i+1,0),[0xd39b5c,0xb37746,0xcd934e,0xb57238][(j+i)%4],oak)
     }
   }
   for(let i=0;i<26;i++){
     const a=i*TAU/26;
     bowl.pole([.375*cos(a),.239,.375*sin(a)],[.486*cos(a),.601,.486*sin(a)],.0115,wood,plain,5)
   }
   for(let k of [-1,1])bowl.hoop(0,.594+k*.014,0,.488+k*.004,.014,0xdcab6a,oak,'y',44);
   bowl.disc(0,.229,0,.409,.043,honey,oak,24);
   for(let k of [-1,1])bowl.pipe([[.441*k,.493,-.148],[.568*k,.671,0],[.441*k,.493,.148]],.024,wood,ipe,6,10);
   basket.scale.set(1.467,1,.748);bowl.end();
   for(let i=0;i<17;i++){
     const a=(i-8)*.328;
     vine.panel(a,.257,.098,.313,.436,.049,i%3?0xac653a:0x93542f,ipe);
     for(let v of [.116,.421])vine.primitive(bud,a,v,.131,.016,.016,.009,0x543d29,brushed)
   }
   vine.panel(0,.492,.114,5.699,.071,.124,0xc28a53,oak);
   for(let i=0;i<146;i++){
     const x=hash(i,32)*5.432-2.716;
     vine.primitive(gem,x,.52,hash(i,112)*.914-.94,.03+.051*hash(i,334),.033,.045,i%2?0x69432e:0x483227)
   }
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
     const rackX=x+k*5.91,rackZ=z-3.241;
     const stock=k<0?[['milk','water','juice'],['jam','tea','berry'],['oil','salt','glass']]:
       [['bread','bun','loaf'],['cake','coffee','jam'],['flowers','tea','milk']];
     const jars=[];
     for(let j=0;j<4;j++){
       const h=y+.628+.651*j;
       n.panel(rackX,h,rackZ,3.978,.106,.512,honey,ipe);
       if(j===3)continue;
       for(let [i,key] of stock[j].entries()){
         jars.push({key,x:(i-1)*1.206+(j-1)*.386,y:.681+.651*j,z:.01,scale:.573,tagZ:.35,tagW:.488})
       }
     }
     produce(k<0?'orchardJamShelf':'orchardBakingShelf',k<0?'厨房原料架':'厨房茶点架',rackX,y,rackZ,0,jars,1.061);
     // The centre pot, ingredients and three practice jars belong to the
     // cooking game. Only the two side counters and shelves are for sale.
     const u=x+k*4.96,v=z+1.314;
     n.panel(u,y+.564,v,2.671,1.136,1.237,wood,ipe);
     bodyAt(u,v,2.671,1.237,y,y+1.163,'table');
     produce(k<0?'orchardJam':'orchardPastry',k<0?'手作果酱':'厨房烘焙',u,y,v,0,
        row(k<0?['berry','jam','glass']:['milk','cake','bun'],.839,1.132,1.128,.021));
     lamp(n,x+k*2.85,y+4.51,z,.984)
   }
   label(m,x,y+4.123,z+5.963,3.754,'双 莓 果 酱 厨 房','PRESERVES    /    TASTING ROOM',true,brick);
   m.panel(x,y+1.643,z-4.162,6.987,3.336,.266,cream,travertine);
   bodyAt(x,z-4.163,7.022,.29,y,y+3.361,'wall');
   label(n,x,y+2.671,z-3.986,4.412,'双莓鲜果 × 2　回收玻璃 × 1','JAM    /    FACTORY RECIPE');
   n.panel(x,y+.509,z,4.968,1.027,1.642,pine,ipe,.055);
   n.panel(x,y+1.072,z,5.103,.139,1.8,cream,travertine,.048);
   bodyAt(x,z,5.12,1.824,y,y+1.181,'workbench');
   // The upper face of the 139 mm slab is the common datum for lids,
   // glass heels, fruit crates and the cast-iron burner.
   const counter=y+Jam42.table;
   const setting=group('厨房 · 后沿操作区',n.parent,x,counter,z+Jam42.rear);
   setting.scale.setScalar(Jam42.workingScale);
   const hotplate=model(setting);
   hotplate.disc(0,.063,0,.647,.126,coal,plain,40);
   hotplate.hoop(0,.084,0,.646,.006,0xab7952,brushed,'y',44);
   hotplate.hoop(0,.128,0,.528,.008,0xf79f46,luminous,'y',40);
   hotplate.hoop(0,Jam42.stove-.01375,0,.416,.01375,0x35312e,brushed,'y',44);
   for(const k of [-1,1])crate(hotplate,-1.821,-.0015,k*.414,k>0?1:0,true);
   hotplate.end();
   // A low anti-slip duckboard supports the short-reach prep position.
   // Include it in the walkable floor even when the kitchen is idle.
   const matX=x+.285,matZ=z-1.35,stepY=y+Jam42.platform;
   n.panel(matX,y+.048,matZ,1.536,.096,.849,cedar,ipe);
   for(let j=-5;j<=5;j++){
     const u=matX+.139*j;
     n.panel(u,stepY-.0205,matZ,.136,.041,.852,j%2?0xb3784d:0xb98053,oak);
     for(let side of [-1,1])n.disc(u,stepY-.0011,matZ+.376*side,.008,.002,gold,brushed,7)
   }
   R8.floor(matX,matZ,1.536,.852,stepY,Jam42.platform);
   m.end();n.end();record.jam=Jam42.station(n.parent,x,y,z,crop);
   point('Kitchen','双莓果酱厨房',x,y,z+4.817,0,-.117,'试拌果酱，记住自家工厂需要的鲜果和玻璃数量。',4.752,'果酱厨房 · 配方和试做',recipe);
   R8.action(x,y,z+1.664,2.74,'试做双莓果酱',stir)
 }
 function stir(){
   const kit=record.jam,{y}=kit;
   const s={kind:'orchardKitchen',title:'果酱厨房 · 三罐试吃装',exit:'orchardKitchen',count:0,phase:0,done:false,until:0};
   const heat=()=>.5-.5*cos(s.phase);
   const pour=()=>{
    if(s.done)return;
    if(heat()<.57||heat()>.81){
      s.until=s.t+.872;s.tip=heat()<.57?'还稀，再拌一下。':'火候过了，稍等它回落。';
      kit.miss(s.t,heat()>.81);tone(192,.12);status();return
    }
    // A hit commits immediately. Animation never owns or delays input.
    kit.scoop(s.count,s.t);s.count++;s.phase=0;s.until=0;tone(587+s.count*122,.198);
    if(s.count===3){
      s.done=true;chime();
      Trips.panel([['KeyQ','查看工厂配方',()=>{Trips.leave(true);recipe()}],['KeyE','回到厨房',()=>Trips.leave(),'main']])
    }
    kit.tick(s);status()
   };
   s.enter=()=>{kit.enter();status()};
   s.buttons=[['KeyE','舀一罐',pour,'main']];s.tap=pour;
   function status(){
     const h=heat(),stage=kit.rig.sample.stage;
     const prompt=stage==='lift'||stage==='carry'?'舀起果酱':stage==='pour'||stage==='fill'?'装瓶中':
       stage==='cover'||stage==='twist'?'旋盖中':'';
     const ready=h>=.57&&h<=.81;
     const line=s.done?(prompt?'第三罐 · '+prompt:'三罐试吃装已做好'):
       '火候 '+Math.round(h*100)+'%　装瓶 '+s.count+' / 3';
     const hint=s.done?'回到自己的工厂，用 2 份鲜果和 1 份回收玻璃制作商品。':
       ready?'现在装瓶！':s.t<s.until?s.tip:prompt?prompt+' · 下一罐仍在 57% 至 81% 时按 E。':'火候在 57% 至 81% 时点击装瓶或按 E。';
     Trips.status(line,hint,s.done?1:h)
   }
   s.tick=dt=>{
     if(!s.done)s.phase+=dt*(1.293+s.count*.22);
     kit.tick(s);status()
   };
   s.free=()=>kit.leave();
   s.lens=()=>{
     // Trips.camera limits portrait FOV to 89 degrees. Step back inside
     // the kitchen instead of cutting off the third jar or changing aim.
     const aspect=innerWidth/innerHeight,d=max(clamp(3.92/aspect,2.32,3.93),min(5.39,2.36/aspect));
     const eye=min(4.435,3.25+.739*(d-2.32)),angle=max(57,2*Math.atan(2.478/(aspect*hypot(d,eye-1.5)))/rad);
     const work=Jam42.workingScale,base=y+Jam42.table,station=-1260+Jam42.rear;
     Trips.gaze(new V(447,base+(eye-Jam42.table)*work,station+d*work),
        new V(447+.28*work*S(1.24,1.74,aspect),base+.824*work,station),angle)
   };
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
    m.panel(x+sin(a)*r,y+.088,z+r*cos(a),.168,.061,1.456,cedar,ipe,0,[0,a,0]);
    for(let s of [-1,1]){
      const q=r+s*.47;
      n.panel(x+sin(a)*q,y+.131,z+q*cos(a),.127,.035,.27,coal,brushed,0,[0,a,0]);
      const t=q+s*.088;
      n.disc(x+sin(a)*t,y+.158,z+t*cos(a),.023,.025,0xc39a69,brushed,6)
    }
   }
   m.disc(x,y+.276,z,4.58,.561,brick,ipe,48);
   m.disc(x,y+.552,z,4.448,.093,0x54733c,plain,48);
   bodyAt(x,z,6.574,6.574,y,y+.618,'flowerbed');
   for(let i=0;i<25;i++){
     const a=TAU*i/25;
     botany.add(wild,x+3.524*cos(a),y+.567,z+3.524*sin(a),1.361,1.27,1.331,a,0,62)
   }
   // Coiled straw skep, a shaded entrance and a landing plank.
   for(let i=0;i<17;i++){
     let u=i/17,w=1.196*sqrt(1-u*u),v=y+.688+i*.122;
     n.disc(x,v,z,w,.137,i%2?0xdaa34f:0xc08b41,oak,32);
     n.hoop(x,v+.034,z,w,.054,0xe8b968,ipe,'y',28)
   }
   n.bulb(x,y+2.721,z,.445,.103,.445,honey,ipe);
   n.hoop(x,y+2.861,z,.126,.031,wood,ipe,'z',14);
   n.bulb(x,y+1.094,z+1.198,.272,.338,.066,0x3b2718);
   n.panel(x,y+.861,z+1.267,.733,.082,.448,honey,oak,.038);
   for(let j=0;j<11;j++)botany.add(rows[0][0],x+2.99*sin(j*2.39),y+.493,z+3.142*cos(j*2.39),1.236,.68,1.301,j,0,80);
   for(let k of [-1,1]){
     m.disc(x+k*3.171,y+1.924,z+9.685,.114,3.828,wood,ipe,10);
     bodyAt(x+k*3.171,z+9.685,.223,.223,y,y+3.85,'post');
     for(let j=0;j<3;j++)tree(x+k*10.65,z-4.381+j*6.358,6.748+.931*cos(j))
   }
   m.panel(x,y+3.768,z+9.685,7.263,.23,.213,honey,oak);
   label(m,x,y+3.252,z+9.685,3.69,'蜜 蜂 小 乐 园','POLLINATOR    /    GARDEN TRAIN',true);
   const train=group('采蜜号 · 花园列车',m.parent,x,y,z);
   const paint=R8.phong('蜂蜜黄 · 烤漆',0xffffff,78,0x746956,{vertexColors:true});
   const steel9=0xb5bcb1,rubber=0x292a28,bronze9=0xd3913c;
   const coachTrim=R8.finish('车座 · 耐候斜纹',islandTextures.fabric,[4.21,4.74,3.94],2.92,.088,33,0x353434,.69);
   // Draw the small machine-stitched badge once and share it on every seat.
   const embroidery=R8.canvasTexture(512,214,(p,w,h)=>{
     p.save();p.translate(256,107);p.lineCap='round';p.lineJoin='round';
     const curve=(x,y,w,h,r)=>{p.beginPath();p.roundRect(x,y,w,h,r)};
     curve(-247,-97,494,194,55);p.fillStyle='#10544f';p.fill();
     p.strokeStyle='#e5be77';p.lineWidth=9;p.stroke();curve(-234,-84,468,168,42);
     p.setLineDash([5,8]);p.strokeStyle='#f5d59e';p.lineWidth=3;p.stroke();p.setLineDash([]);
     const oval=(x,y,w,h,a,c)=>{p.beginPath();p.ellipse(x,y,w,h,a,0,TAU);p.fillStyle=c;p.fill()};
     p.save();p.translate(-149,8);
     for(let k of [-1,1]){
       oval(25*k,-17,19,35,k*.654,'#fff5cc');oval(27*k,-18,11,24,k*.654,'#96ccb0');
       p.strokeStyle='#ffcd72';p.lineWidth=4;p.beginPath();p.moveTo(0,-16);p.lineTo(14*k,-51);p.stroke();oval(14*k,-51,4,4,0,'#ffcd72')
     }
     oval(0,12,25,41,0,'#ffba37');oval(0,-23,19,17,0,'#ffdf90');
     for(let h of [-3,13,29]){p.beginPath();p.moveTo(-21,h);p.quadraticCurveTo(0,h+8,21,h);p.strokeStyle='#613a25';p.lineWidth=7;p.stroke()}
     p.restore();p.textAlign='center';p.fillStyle='#fff3c8';
     p.font='bold 74px "PingFang SC",sans-serif';p.fillText('采 蜜 号',59,12);
     p.font='bold 22px Georgia,serif';p.fillStyle='#f4c574';p.fillText('O R C H A R D     R A I L',57,52);
     p.restore()
   },'采蜜号 · 刺绣铭牌');
   const seat=group('采蜜号 · 包边座椅',new T.Group()),seatMesh=model(seat,false);
   const vinyl=0x217e74,welt=0xf2bf65;
   seatMesh.panel(.337,.797,0,.739,.179,1.261,0xffdea4,coachTrim,.086);
   seatMesh.panel(-.008,1.077,0,.172,.706,1.314,vinyl,coachTrim,.079);
   // Recessed stitched channels on the backrest, brass back rails and
   // continuous piping following the corners of the upholstered panel.
   function seam(cx,cy,rx,ry,r,start){
     const p=[];
     for(let i=0;i<4;i++)for(let j=0;j<=5;j++){
       const a=i*PI/2+j*PI/10;
       p.push([cx,cy+(ry-r)*(i<2?1:-1)+r*sin(a),(rx-r)*(i===0||i===3?1:-1)+r*cos(a)])
     }
     p.push(p[0]);seatMesh.pipe(p,start,welt,plain,6,52)
   }
   seam(-.076,1.077,.628,.318,.062,.008);
   seam(-.098,1.078,.566,.261,.057,.009);
   seatMesh.panel(-.09,1.078,0,.033,.529,1.152,0x1f706a,coachTrim,.016);
   for(let i=-5;i<=5;i++){
     const a=i*.099;
     seatMesh.panel(.078,1.081,a,.052,.492,.095,vinyl,coachTrim,.024);
     if(abs(i)<2)continue;
     seatMesh.panel(-.107,1.078,a,.022,.451,.094,0x2c8575,coachTrim,.011);
     for(let k=-7;k<=7;k++)seatMesh.panel(-.117,1.08+k*.027,a-.046,.004,.014,.004,0xdba75b)
   }
   for(let k of [-1,1]){
     for(let i=-19;i<=19;i++)seatMesh.panel(-.111,1.078+k*.228,i*.027,.004,.004,.015,cream);
     seatMesh.pipe([[.139,.873,k*.583],[.642,.873,k*.583],[.686,.831,k*.564],[.69,.829,k*.316]],.008,welt,plain,6,10);
     seatMesh.pipe([[-.057,.481,k*.676],[-.085,.909,k*.676],[-.012,1.02,k*.676],[.46,1.02,k*.676],[.526,.912,k*.676],[.526,.614,k*.676]],.025,steel9,brushed,8,16);
     seatMesh.pole([.031,1.028,k*.676],[.417,1.028,k*.676],.04,cedar,ipe,12);
     for(let y0 of [.896,1.267])seatMesh.primitive(bud,-.122,y0,k*.532,.014,.017,.017,bronze9,brushed);
     for(let s of [-1,1])seatMesh.pole([-.088,.585,k*.504+s*.049],[-.115,.84,k*.504+s*.049],.018,bronze9,brushed)
   }
   seatMesh.pipe([[-.021,1.326,-.527],[-.067,1.493,-.511],[-.079,1.526,-.405],[-.079,1.526,.405],[-.067,1.493,.511],[-.021,1.326,.527]],.022,bronze9,brushed,10,32);
   seatMesh.pole([-.079,1.529,-.332],[-.079,1.529,.332],.033,0x925530,ipe,14);
   for(let k of [-1,1])seatMesh.pole([-.079,1.529,k*.327],[-.079,1.529,k*.361],.035,bronze9,brushed,12);
   seatMesh.end();
   const patch=R8.draw(seat,new T.PlaneGeometry(.714,.298),R8.phong('蜜蜂 · 绣标',0xffffff,14,0x222219,{map:embroidery,alphaTest:.42,side:T.FrontSide}),'花园铁路 · 蜂纹座徽',false);
   patch.position.set(-.122,1.074,0);patch.rotation.y=-PI*.5;
   // Same stampings for all six trucks. The wheel tread is concentric with
   // its hub, at the rail height. A two-tier sill ties the carriage together.
   const footprint=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:R8.canvasTexture(96,64,p=>{
     p.translate(48,32);p.scale(1.51,1);
     let g=p.createRadialGradient(0,0,4,0,0,32);g.addColorStop(0,'rgba(43,29,13,.62)');g.addColorStop(.68,'rgba(35,25,10,.38)');g.addColorStop(1,'rgba(39,30,15,0)');
     p.fillStyle=g;p.fillRect(-32,-32,64,64)
   },'列车 · 车底遮光')});
   const shadowPlate=new T.PlaneGeometry(3.23,2.15);
   const axle=group('窄轨轮对',new T.Group()),ax=model(axle,false);
   ax.pole([0,0,-.569],[0,0,.569],.059,steel9,brushed,9);
   for(let k of [-1,1]){
     ax.pole([0,0,k*.384],[0,0,k*.562],.209,rubber,plain,24);
     ax.pole([0,0,k*.557],[0,0,k*.579],.167,bronze9,brushed,20);
     ax.pole([0,0,k*.579],[0,0,k*.596],.126,0x425548,plain,20);
     ax.pole([0,0,k*.594],[0,0,k*.624],.071,bronze9,brushed,10);
     for(let j=0;j<6;j++)ax.bulb(.095*sin(j*PI/3),.095*cos(j*PI/3),k*.609,.014,.014,.009,steel9,brushed)
   }
   ax.end();
   const wingMat=R8.phong('蜂翼 · 乳白珐琅',0xfff5d4,84,0xa38d52,{side:T.DoubleSide,vertexColors:true});
   const headG=new T.SphereGeometry(1,36,21);
   for(let j=0;j<3;j++){
     const a=-j*.397,u=r*sin(a),v=r*cos(a),c=[0xf3a025,0xb73848,0x287d77][j];
     const body=group('花园车厢',train,u,0,v,a),b=model(body,false);
     const close=R8.visibility(group('装配零件',body),x,y+1,z,43),hardware=model(close,false);
     const shade=R8.draw(close,shadowPlate,footprint,'列车 · 车底遮光',false);shade.rotation.x=-PI/2;shade.position.y=.089;
     b.panel(0,.427,0,2.231,.261,1.296,0x344039,plain,.113);
     b.panel(0,.585,0,2.313,.329,1.456,c,paint,.122);
     b.panel(0,.731,0,2.069,.063,1.337,0xb16833,ipe,.028);
     for(let k of [-1,1]){
       const wheel=axle.clone(true);wheel.position.set(k*.758,.389,0);close.add(wheel);
       b.panel(0,.479,k*.718,2.089,.044,.035,bronze9,brushed);
       hardware.panel(0,.612,k*.731,2.047,.058,.013,cream);
       for(let n=-3;n<=3;n++)hardware.bulb(n*.304,.612,k*.741,.011,.011,.008,0x966535,brushed);
       hardware.pole([k*1.073,.48,-.318],[k*1.073,.48,.318],.092,rubber,plain,10);
       hardware.panel(k*1.147,.581,0,.044,.088,1.232,0xf4ca87,brushed,.02);
       for(let l of [-1,1]){
         hardware.pole([k*1.158,.592,l*.51],[k*1.18,.592,l*.51],.063,bronze9,brushed,10);
         hardware.pole([k*1.178,.592,l*.51],[k*1.194,.592,l*.51],.044,k===1?0xffefb5:0xe5361b,luminous,12)
       }
     }
     if(!j){
       b.primitive(headG,.414,1.134,0,.771,.532,.614,0xffae26,paint);
       b.primitive(headG,1.008,1.244,0,.451,.492,.547,0xffb832,paint);
       // Enamel bands conform to the rounded thorax. Narrow metallic edging
       // catches the sky, even when the bee is viewed from the following car.
       const stripe=(f,t,h)=>[.414+.771*f,1.134+(.532+h)*cos(t)*sqrt(1-f*f),(.614+h)*sin(t)*sqrt(1-f*f)];
       for(let q of [-.632,-.23,.176]){
         for(let [start,w,col,mat] of [[q,.169,0x493228,paint],[q-.017,.017,0xf5d083,brushed],[q+.169,.017,0xf5d083,brushed]]){
           for(let i=0;i<32;i++){
             let t=i*PI/16,v=t+PI/16;
             b.face(stripe(start,t,.009),stripe(start+w,t,.009),stripe(start+w,v,.009),stripe(start,v,.009),col,mat)
           }
         }
       }
       for(let k of [-1,1]){
         b.bulb(1.381,1.346,k*.242,.081,.119,.096,0x312929,paint);
         b.bulb(1.447,1.382,k*.258,.026,.027,.023,0xfff8e5,plain);
         b.bulb(1.352,1.207,k*.318,.041,.057,.073,0xf87b3f);
         b.pipe([[.859,1.563,k*.191],[.836,1.838,k*.269],[.884,2.011,k*.358],[.94,2.057,k*.473]],.023,0x482d20,paint,8,13);
         b.bulb(.945,2.052,k*.473,.089,.092,.089,berry,paint);
         b.pole([.865,1.882,k*.287],[.872,1.946,k*.316],.031,gold,brushed,9);
         for(let l of [0,1]){
           const point=(t,s)=>{
            const w=.224*sqrt(max(.001,1-(2*t-1)**2))*(l?.64:1);
            return [.49-.576*t+.131*l+s*w,1.513+.378*t+.087*sin(PI*t)-l*.21+.057*s*s,
                    k*(.241+t*(.607-l*.09)+.67*w*s)]
           };
           for(let i=0;i<13;i++)for(let j=0;j<4;j++){
             let a=i/13,e=(i+1)/13,p=j/2-1,q=p+.5;
             hardware.face(point(a,p),point(a,q),point(e,q),point(e,p),j%2?0xffefd2:0xece6c5,wingMat)
           }
           for(let s of [-1,0,1])hardware.pipe(Array.from({length:9},(_,i)=>point(i/8,s)),s?.009:.005,0xd99d51,brushed,5,13);
           for(let i=1;i<=3;i++)for(let s of [-1,1])hardware.pipe([point(i*.209,0),point(i*.209+.062,s*.58),point(i*.209+.119,s)],.004,0xe2bc78,brushed,5,5)
         }
         hardware.pole([.041,1.179,k*.555],[.041,1.179,k*.621],.091,bronze9,brushed,12);
         hardware.pole([.041,1.179,k*.618],[.041,1.179,k*.638],.058,0xffcc70,luminous,12)
       }
       b.pipe([[1.41,1.119,-.137],[1.428,1.069,0],[1.41,1.119,.137]],.012,0x5b3124,plain,6,10)
     }
     for(let sx of j?[-.947,.181]:[-.947]){
       const bench=seat.clone(true);bench.position.x=sx;close.add(bench)
     }
     // Simple upholstery remains on the far silhouette.
     const proxy=R8.visibility(group('列车 · 远座',body),x,y,z,166,43),pm=model(proxy,false);
     pm.panel(-.947,1.086,0,.158,.684,1.271,vinyl);
     if(j)pm.panel(.181,1.086,0,.158,.684,1.271,vinyl);
     pm.end();hardware.end();b.end()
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
       const bob=.012*cos(s.angle*13)*sin(s.angle*.5);
       Trips.camera(x+sin(a)*r,y+2.024+bob,z+r*cos(a),PI*.5-a-.225+s.pan,-.248+s.tilt,71)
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
 function skyline(x,z,w,d,near,h=4.2,mill=false){
   const y=height(x,z);
   const g=R8.visibility(group('果丘 · 远屋',root,x,y,z),x,y+3,z,3980,near);
   const m=model(g,false);
   if(mill){
     m.primitive(new T.CylinderGeometry(2.25,3.61,10.17,10),0,4.821,0,w,w,w,cream);
     m.primitive(new T.CylinderGeometry(.366,2.688,2.746,10),0,11.23*w,0,w,w,w,clay);
     for(let i=0;i<2;i++)m.panel(0,8.93*w,3.58*w,.73*w,13.7*w,.25*w,linen,plain,0,[0,0,.51+PI*.5*i])
   }else{
     m.panel(0,h*.46,0,w,h*.922,d,cream);
     for(let k of [-1,1]){
       m.panel(k*w*.243,h+.47,0,w*.584,.42,d+1.27,clay,plain,0,[0,0,-k*.264]);
       m.panel(0,h*.54,k*(d*.5+.043),w*.73,h*.37,.127,pine);
       Skyline9.lamp(x,y+h*.54,z+k*(d*.5+.192),.611,.08,1.18)
     }
   }
   m.end()
 }
 function villages(){
   skyline(380,-1217,30,18.9,369,5.171);
   skyline(447,-1260,18.11,13.84,263,4.718);
   skyline(320,-1342,10.36,10.54,375,3.89);
   for(let [j,[x,z]] of [[198,-1264],[495,-1221],[636,-1179],[263,-1320],[557,-1197],[672,-1174]].entries()){
     if(j===3||j===1)skyline(x-4.62,z-2.26,j===3?1.26:.809,0,447,0,true);
     else skyline(x-5.43,z-2.971,7.36,6.787,342);
     skyline(x+5.111,z-2.383,7.599,6.767,342);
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
     // The checker cloth tops out at .853 m. Keep the cards on the cloth
     // and leave both benches unobstructed.
     produce(k<0?'orchardVillageWest':'orchardVillageEast',k<0?'野餐鲜食':'野餐甜点',u,y,v,0,
        row(k<0?['water','bread','berry']:['milk','cake','jam'],.716,.853,.973),1.684)
   }
   for(let k of [-1,1])post(picnic,x+k*2.61,y,z-1.36,2.827);
   picnic.panel(x,y+2.797,z-1.36,5.852,.204,.18,cedar,ipe);
   label(picnic,x,y+2.441,z-1.277,2.84,'东 岭 野 餐 村','ORCHARD PICNIC',true);picnic.end();
   point('Village','东岭野餐村',x,y,z+4.78,0,-.05,'红瓦村舍和苹果树，村外小路通往集市。',3.581,'野餐村 · 选一份野餐篮',offer('market'))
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
 return {root,height,mask,clear,contains:inside,places,harvest,marketMenu,recipe,get jam42(){return record.jam}}
})();
partial9.orchard=Orchard9;
