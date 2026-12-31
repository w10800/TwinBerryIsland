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
 // Farm interiors. Shared meshes use the existing 14 byte Blender stream
 // from 潮汐木作. Decode once on entering the orchard, after HomeCraft104
 // is initialised. Bed linen, the curled petals and bentwood chairs keep
 // the artist's corner normals and UV seams.
 const villageRooms=[],craftParts=
{"crock":[1260,5532,"fAsAAAAAeNYABwAAAAAMDJgBAAB/CgAHAAC1B78LmAGuAnsKHAclCbUHMgsAAI4CddYbByUJAADbCpgBOgVyCjcHSRK1B1kKAAD8BGzWNAdJEgAAawmYAYMHYwpPB24btQf7CAAAKQde1ksHbhsAAIMHmAFrCU8KYweSJLUHKQcAAPsIS9ZeB5IkAAA6BZgB2wo3CnIHty21B/wEAABZCjTWbAe3LQAArgKYAb8LHAp7B9s2tQeOAgAAMgsb1nUH2zYAAAAAmAEMDAAKfwcAQLUHAAAAAHwLANZ4BwBAAABS/ZgBvwvkCnsHJEm1B3L9AAAyC+XWdQckSQAAxvqYAdsKyQpyB0lStQcE+wAAWQrM1mwHSVIAAH34mAFrCbEKYwdtW7UH1/gAAPsItdZeB21bAACV9pgBgwedCk8HkmS1BwX3AAApB6LWSweSZAAAJfWYAToFjgo3B7ZttQen9QAA/ASU1jQHtm0AAEH0mAGuAoUKHAfbdrUHzvQAAI4Ci9YbB9t2AAD085gBAACBCgAHAIC1B4T0AAAAAIjWAAcAgAAAQfSYAVL9hQrkBySJtQfO9AAAcv2L1uUHJIkAACX1mAHG+o4KyQdJkrUHp/UAAAT7lNbMB0mSAACV9pgBffidCrEHbZu1BwX3AADX+KLWtQdtmwAAffiYAZX2sQqdB5KktQfX+AAABfe11qIHkqQAAMb6mAEl9ckKjge2rbUHBPsAAKf1zNaUB7atAABS/ZgBQfTkCoUH27a1B3L9AADO9OXWiwfbtgAAAACYAfTzAAqBB/+/tQcAAAAAhPQA1ogH/78AAK4CmAFB9BwKhQckybUHjgIAAM70G9aLByTJAAA6BZgBJfU3Co4HSNK1B/wEAACn9TTWlAdI0gAAgweYAZX2TwqdB23btQcpBwAABfdL1qIHbdsAAGsJmAF9+GMKsQeR5LUH+wgAANf4Xta1B5HkAADbCpgBxvpyCskHtu21B1kKAAAE+2zWzAe27QAAvwuYAVL9ewrkB9r2tQcyCwAAcv111uUH2vYAAAwMmAEAAH8KAAf//7UHfAsAAAAAeNYAB///AACwCggEAAB+9AAHAABuFGsKCARhAnv0HAclCW4UoQkIBKMEcvQ3B0kSbhRbCAgEqgZj9E8HbhtuFKoGCARbCE/0YweSJG4UowQIBKEJN/RyB7ctbhRhAggEawoc9HsH2zZuFAAACASwCgD0fgcAQG4Un/0IBGsK5PR7ByRJbhRd+wgEoQnJ9HIHSVJuFFb5CARbCLH0YwdtW24UpfcIBKoGnfRPB5JkbhRf9ggEowSO9DcHtm1uFJX1CARhAoX0HAfbdm4UUPUIBAAAgvQABwCAbhSV9QgEn/2F9OQHJIluFF/2CARd+470yQdJkm4UpfcIBFb5nfSxB22bbhRW+QgEpfex9J0HkqRuFF37CARf9sn0jge2rW4Un/0IBJX15PSFB9u2bhQAAAgEUPUA9IIH/79uFGECCASV9Rz0hQckyW4UowQIBF/2N/SOB0jSbhSqBggEpfdP9J0HbdtuFFsICARW+WP0sQeR5G4UoQkIBF37cvTJB7btbhRrCggEn/179OQH2vZuFLAKCAQAAH70AAf//24UjA2MBwAAccYABwAAFyk1DYwHBANuxhkHJQkXKTUMjAfhBWbGMQdJEhcplwqMB3IIWMZGB24bFylyCIwHlwpGxlgHkiQXKeEFjAc1DDHGZge3LRcpBAOMBzUNGcZuB9s2FykAAIwHjA0AxnEHAEAXKfz8jAc1DefGbgckSRcpH/qMBzUMz8ZmB0lSFymO94wHlwq6xlgHbVsXKWn1jAdyCKjGRgeSZBcpy/OMB+EFmsYxB7ZtFynL8owHBAOSxhkH23YXKXTyjAcAAI/GAAcAgBcpy/KMB/z8ksbnBySJFynL84wHH/qaxs8HSZIXKWn1jAeO96jGugdtmxcpjveMB2n1usaoB5KkFykf+owHy/PPxpoHtq0XKfz8jAfL8ufGkgfbthcpAACMB3TyAMaPB/+/FykEA4wHy/IZxpIHJMkXKeEFjAfL8zHGmgdI0hcpcgiMB2n1RsaoB23bFymXCowHjvdYxroHkeQXKTUMjAcf+mbGzwe27RcpNQ2MB/z8bsbnB9r2FymMDYwHAABxxgAH//8XKcAPMA8AAH7tAAcAAFdNWw8wD4EDeu0cByUJV00xDjAP1QZx7TYHSRJXTVAMMA/SCWLtTgduG1dN0gkwD1AMTu1iB5IkV03VBjAPMQ427XEHty1XTYEDMA9bDxztegfbNldNAAAwD8APAO1+BwBAV01//DAPWw/k7XoHJElXTSv5MA8xDsrtcQdJUldNLvYwD1AMsu1iB21bV02w8zAP0gme7U4HkmRXTc/xMA/VBo/tNge2bVdNpfAwD4EDhu0cB9t2V01A8DAPAACC7QAHAIBXTaXwMA9//Ibt5AckiVdNz/EwDyv5j+3KB0mSV02w8zAPLvae7bIHbZtXTS72MA+w87LtngeSpFdNK/kwD8/xyu2PB7atV01//DAPpfDk7YYH27ZXTQAAMA9A8ADtggf/v1dNgQMwD6XwHO2GByTJV03VBjAPz/E27Y8HSNJXTdIJMA+w807tngdt21dNUAwwDy72Yu2yB5HkV00xDjAPK/lx7coHtu1XTVsPMA9//Hrt5Afa9ldNwA8wDwAAfu0AB///V03YD5ASAAB/CAAHAAC8XHIPkBKHA3wIHAclCbxcRg6QEuAGcgg3B0kSvFxjDJAS4QljCE8Hbhu8XOEJkBJjDE8IYweSJLxc4AaQEkYONwhyB7ctvFyHA5AScg8cCHwH2za8XAAAkBLYDwAIfwcAQLxcefyQEnIP5Ah8ByRJvFwg+ZASRg7JCHIHSVK8XB/2kBJjDLEIYwdtW7xcnfOQEuEJnQhPB5JkvFy68ZAS4AaOCDcHtm28XI7wkBKHA4QIHAfbdrxcKPCQEgAAgQgABwCAvFyO8JASefyECOQHJIm8XLrxkBIg+Y4IyQdJkrxcnfOQEh/2nQixB22bvFwf9pASnfOxCJ0HkqS8XCD5kBK68ckIjge2rbxcefyQEo7w5AiEB9u2vFwAAJASKPAACIEH/7+8XIcDkBKO8BwIhAckybxc4AaQErrxNwiOB0jSvFzhCZASnfNPCJ0Hbdu8XGMMkBIf9mMIsQeR5LxcRg6QEiD5cgjJB7btvFxyD5ASefx8COQH2va8XNgPkBIAAH8IAAf//7xcVA/wFQAAeiIABwAATGzyDvAVaQN3IhsHJQlMbM8N8BWnBm4iNQdJEkxs/AvwFY8JYCJMB24bTGyPCfAV/AtMImAHkiRMbKcG8BXPDTUibge3LUxsaQPwFfIOGyJ3B9s2TGwAAPAVVA8AInoHAEBMbJf88BXyDuUidwckSUxsWfnwFc8NyyJuB0lSTGxx9vAV/Au0ImAHbVtMbAT08BWPCaAiTAeSZExsMfLwFacGkiI1B7ZtTGwO8fAVaQOJIhsH23ZMbKzw8BUAAIYiAAcAgExsDvHwFZf8iSLlBySJTGwx8vAVWfmSIssHSZJMbAT08BVx9qAitAdtm0xscfbwFQT0tCKgB5KkTGxZ+fAVMfLLIpIHtq1MbJf88BUO8eUiiQfbtkxsAADwFazwACKGB/+/TGxpA/AVDvEbIokHJMlMbKcG8BUx8jUikgdI0kxsjwnwFQT0TCKgB23bTGz8C/AVcfZgIrQHkeRMbM8N8BVZ+W4iywe27Uxs8g7wFZf8dyLlB9r2TGxUD/AVAAB6IgAH//9MbMgNmBkAAH4QAAcAAGZ+cA2YGREDexAcByUJZn5rDJgZ+wVxEDcHSRJmfsYKmBmYCGIQTwduG2Z+mAiYGcYKTxBiB5IkZn77BZgZaww3EHEHty1mfhEDmBlwDRwQewfbNmZ+AACYGcgNABB+BwBAZn7v/JgZcA3kEHsHJElmfgX6mBlrDMkQcQdJUmZ+aPeYGcYKsRBiB21bZn469ZgZmAieEE8HkmRmfpXzmBn7BY8QNwe2bWZ+kPKYGREDhRAcB9t2Zn448pgZAACCEAAHAIBmfpDymBnv/IUQ5AckiWZ+lfOYGQX6jxDJB0mSZn469ZgZaPeeELEHbZtmfmj3mBk69bEQngeSpGZ+BfqYGZXzyRCPB7atZn7v/JgZkPLkEIUH27ZmfgAAmBk48gAQggf/v2Z+EQOYGZDyHBCFByTJZn77BZgZlfM3EI8HSNJmfpgImBk69U8Qngdt22Z+xgqYGWj3YhCxB5HkZn5rDJgZBfpxEMkHtu1mfnANmBnv/HsQ5Afa9mZ+yA2YGQAAfhAAB///Zn7sDYgaAABbpwAHAAC4gpMNiBoZA1mnFAclCbiCiwyIGgoGUqcoB0kSuILiCogarghHpzkHbhu4gq4IiBriCjmnRweSJLiCCgaIGosMKKdSB7ctuIIZA4gakw0Up1kH2za4ggAAiBrsDQCnWwcAQLiC5/yIGpMN7KdZByRJuIL2+YgaiwzYp1IHSVK4glL3iBriCsenRwdtW7iCHvWIGq4Iuac5B5JkuIJ184gaCgaupygHtm24gm3yiBoZA6enFAfbdriCFPKIGgAApacABwCAuIJt8oga5/ynp+wHJIm4gnXziBr2+a6n2AdJkriCHvWIGlL3uafHB22buIJS94gaHvXHp7kHkqS4gvb5iBp189inrge2rbiC5/yIGm3y7KenB9u2uIIAAIgaFPIAp6UH/7+4ghkDiBpt8hSnpwckybiCCgaIGnXzKKeuB0jSuIKuCIgaHvU5p7kHbdu4guIKiBpS90enxweR5LiCiwyIGvb5UqfYB7btuIKTDYga5/xZp+wH2va4guwNiBoAAFunAAf//7iC6A7EGgAAa7wABwAAVYeIDsQaUQNpvBgHJQlVh24NxBp4BmG8LwdJElWHpwvEGksJVLxDB24bVYdLCcQapwtDvFQHkiRVh3gGxBpuDS+8YQe3LVWHUQPEGogOGLxpB9s2VYcAAMQa6A4AvGsHAEBVh6/8xBqIDui8aQckSVWHiPnEGm4N0bxhB0lSVYe19sQapwu9vFQHbVtVh1n0xBpLCay8QweSZFWHkvLEGngGn7wvB7ZtVYd48cQaUQOXvBgH23ZVhxjxxBoAAJW8AAcAgFWHePHEGq/8l7zoBySJVYeS8sQaiPmfvNEHSZJVh1n0xBq19qy8vQdtm1WHtfbEGln0vbysB5KkVYeI+cQakvLRvJ8Htq1Vh6/8xBp48ei8lwfbtlWHAADEGhjxALyVB/+/VYdRA8QaePEYvJcHJMlVh3gGxBqS8i+8nwdI0lWHSwnEGln0Q7ysB23bVYenC8QatfZUvL0HkeRVh24NxBqI+WG80Qe27VWHiA7EGq/8abzoB9r2VYfoDsQaAABrvAAH//9Vh6wORBwAAF9UAAcAAEGOTg5EHEQDXVQVByUJQY44DUQcXgZWVCkHSRJBjnkLRBwmCUpUOwduG0GOJglEHHkLO1RKB5IkQY5eBkQcOA0pVFYHty1BjkQDRBxODhVUXQfbNkGOAABEHKwOAFRfBwBAQY68/EQcTg7rVF0HJElBjqL5RBw4DddUVgdJUkGO2vZEHHkLxVRKB21bQY6H9EQcJgm2VDsHkmRBjsjyRBxeBqpUKQe2bUGOsvFEHEQDo1QVB9t2QY5U8UQcAAChVAAHAIBBjrLxRBy8/KNU6wckiUGOyPJEHKL5qlTXB0mSQY6H9EQc2va2VMUHbZtBjtr2RByH9MVUtgeSpEGOovlEHMjy11SqB7atQY68/EQcsvHrVKMH27ZBjgAARBxU8QBUoQf/v0GORANEHLLxFVSjByTJQY5eBkQcyPIpVKoHSNJBjiYJRByH9DtUtgdt20GOeQtEHNr2SlTFB5HkQY44DUQcovlWVNcHtu1Bjk4ORBy8/F1U6wfa9kGOrA5EHAAAX1QAB///QY6kDYAcAADKcwAHAAATk0wNgBwJA8xz9AclCROTSgyAHOsF0HPpB0kSE5OqCoAcgQjWc98HbhsTk4EIgByqCt9z1geSJBOT6wWAHEoM6XPQB7ctE5MJA4AcTA30c8wH2zYTkwAAgBykDQBzygcAQBOT9/yAHEwNDHPMByRJE5MV+oAcSgwXc9AHSVITk3/3gByqCiFz1gdtWxOTVvWAHIEIKnPfB5JkE5O284Ac6wUwc+kHtm0Tk7TygBwJAzRz9AfbdhOTXPKAHAAANnMABwCAE5O08oAc9/w0cwwHJIkTk7bzgBwV+jBzFwdJkhOTVvWAHH/3KnMhB22bE5N/94AcVvUhcyoHkqQTkxX6gBy28xdzMAe2rROT9/yAHLTyDHM0B9u2E5MAAIAcXPIAczYH/78TkwkDgBy08vRzNAckyROT6wWAHLbz6XMwB0jSE5OBCIAcVvXfcyoHbdsTk6oKgBx/99ZzIQeR5BOTSgyAHBX60HMXB7btE5NMDYAc9/zMcwwH2vYTk6QNgBwAAMpzAAf//xOT/AzoGgAAhiQABwAA75qpDOga5AKJJOUHJQnvmrML6BqiBZIkywdJEu+aJwroGhgIoSS0B24b75oYCOgaJwq0JKEHkiTvmqIF6BqzC8skkge3Le+a5ALoGqkM5SSJB9s275oAAOga/AwAJIYHAEDvmhz96BqpDBskiQckSe+aXvroGrMLNSSSB0lS75ro9+gaJwpMJKEHbVvvmtn16BoYCF8ktAeSZO+aTfToGqIFbiTLB7Zt75pX8+ga5AJ3JOUH23bvmgTz6BoAAHokAAcAgO+aV/PoGhz9dyQbBySJ75pN9OgaXvpuJDUHSZLvmtn16Bro918kTAdtm++a6PfoGtn1TCRfB5Kk75pe+ugaTfQ1JG4Htq3vmhz96BpX8xskdwfbtu+aAADoGgTzACR6B/+/75rkAugaV/PlJHcHJMnvmqIF6BpN9MskbgdI0u+aGAjoGtn1tCRfB23b75onCuga6PehJEwHkeTvmrML6Bpe+pIkNQe27e+aqQzoGhz9iSQbB9r275r8DOgaAACGJAAH///vmrQMaBkAAIH6AAcAAOShYgxoGdQChPrkByUJ5KFyC2gZgwWO+skHSRLkoe8JaBnsB536sQduG+Sh7AdoGe8JsfqdB5Ik5KGDBWgZcgvJ+o4Hty3kodQCaBliDOT6hAfbNuShAABoGbQMAPqBBwBA5KEs/WgZYgwc+oQHJEnkoX36aBlyCzf6jgdJUuShFPhoGe8JT/qdB21b5KER9mgZ7Adj+rEHkmTkoY70aBmDBXL6yQe2beShnvNoGdQCfPrkB9t25KFM82gZAAB/+gAHAIDkoZ7zaBks/Xz6HAckieShjvRoGX36cvo3B0mS5KER9mgZFPhj+k8HbZvkoRT4aBkR9k/6YweSpOShffpoGY70N/pyB7at5KEs/WgZnvMc+nwH27bkoQAAaBlM8wD6fwf/v+Sh1AJoGZ7z5Pp8ByTJ5KGDBWgZjvTJ+nIHSNLkoewHaBkR9rH6Ywdt2+Sh7wloGRT4nfpPB5Hk5KFyC2gZffqO+jcHtu3koWIMaBks/YT6HAfa9uShtAxoGQAAgfoAB///5KF8DjgTAACC8gAHAAA+vx8OOBM5A4Xy5AclCT6/DQ04E0kGjvLJB0kSPr9TCzgTCAmd8rEHbhs+vwgJOBNTC7HynQeSJD6/SQY4Ew0NyfKOB7ctPr85AzgTHw7k8oUH2zY+vwAAOBN8DgDyggcAQD6/x/w4Ex8OHPKFByRJPr+3+TgTDQ038o4HSVI+v/j2OBNTC0/ynQdtWz6/rfQ4EwgJY/KxB5JkPr/z8jgTSQZy8skHtm0+v+HxOBM5A3vy5Afbdj6/hPE4EwAAfvIABwCAPr/h8TgTx/x78hwHJIk+v/PyOBO3+XLyNwdJkj6/rfQ4E/j2Y/JPB22bPr/49jgTrfRP8mMHkqQ+v7f5OBPz8jfycge2rT6/x/w4E+HxHPJ7B9u2Pr8AADgThPEA8n4H/78+vzkDOBPh8eTyewckyT6/SQY4E/PyyfJyB0jSPr8ICTgTrfSx8mMHbds+v1MLOBP49p3yTweR5D6/DQ04E7f5jvI3B7btPr8fDjgTx/yF8hwH2vY+v3wOOBMAAILyAAf//z6/TA44EAAAgxgABwAA88zwDTgQLgOGGOQHJQnzzOIMOBA0BpAYygdJEvPMLgs4EOoInxiyB24b88zqCDgQLguyGJ8HkiTzzDQGOBDiDMoYkAe3LfPMLgM4EPAN5BiGB9s288wAADgQTA4AGIMHAEDzzNL8OBDwDRwYhgckSfPMzPk4EOIMNhiQB0lS88wW9zgQLgtOGJ8HbVvzzNL0OBDqCGEYsgeSZPPMHvM4EDQGcBjKB7Zt88wQ8jgQLgN6GOQH23bzzLTxOBAAAH0YAAcAgPPMEPI4ENL8ehgcBySJ88we8zgQzPlwGDYHSZLzzNL0OBAW92EYTgdtm/PMFvc4ENL0ThhhB5Kk88zM+TgQHvM2GHAHtq3zzNL8OBAQ8hwYegfbtvPMAAA4ELTxABh9B/+/88wuAzgQEPLkGHoHJMnzzDQGOBAe88oYcAdI0vPM6gg4ENL0shhhB23b88wuCzgQFvefGE4HkeTzzOIMOBDM+ZAYNge27fPM8A04ENL8hhgcB9r288xMDjgQAACDGAAH///zzAAMYAkAAI44AAcAANztswtgCawCkTjnByUJ3O3QCmAJNQWZOM8HSRLc7WIJYAl7B6c4uQduG9ztewdgCWIJuTinB5Ik3O01BWAJ0ArPOJkHty3c7awCYAmzC+c4kQfbNtztAABgCQAMADiOBwBA3O1U/WAJswsZOJEHJEnc7cv6YAnQCjE4mQdJUtzthfhgCWIJRzinB21b3O2e9mAJewdZOLkHkmTc7TD1YAk1BWc4zwe2bdztTfRgCawCbzjnB9t23O0A9GAJAAByOAAHAIDc7U30YAlU/W84GQckidztMPVgCcv6ZzgxB0mS3O2e9mAJhfhZOEcHbZvc7YX4YAme9kc4WQeSpNzty/pgCTD1MThnB7at3O1U/WAJTfQZOG8H27bc7QAAYAkA9AA4cgf/v9ztrAJgCU305zhvByTJ3O01BWAJMPXPOGcHSNLc7XsHYAme9rk4WQdt29ztYglgCYX4pzhHB5Hk3O3QCmAJy/qZODEHtu3c7bMLYAlU/ZE4GQfa9tztAAxgCQAAjjgAB///3O3ACRgGAACXSAAHAAD//4EJGAYrAppI6QclCf//yQgYBjsEokjTB0kS//+fBxgGFAauSL8Hbhv//xQGGAafB79IrgeSJP//OwQYBskI00iiB7ct//8rAhgGgQnpSJoH2zb//wAAGAbACQBIlwcAQP//1f0YBoEJF0iaByRJ///F+xgGyQgtSKIHSVL//+z5GAafB0FIrgdtW///YfgYBhQGUki/B5Jk//839xgGOwReSNMHtm3//3/2GAYrAmZI6Qfbdv//QPYYBgAAaUgABwCA//9/9hgG1f1mSBcHJIn//zf3GAbF+15ILQdJkv//YfgYBuz5UkhBB22b///s+RgGYfhBSFIHkqT//8X7GAY39y1IXge2rf//1f0YBn/2F0hmB9u2//8AABgGQPYASGkH/7///ysCGAZ/9ulIZgckyf//OwQYBjf300heB0jS//8UBhgGYfi/SFIHbdv//58HGAbs+a5IQQeR5P//yQgYBsX7okgtB7bt//+BCRgG1f2aSBcH2vb//8AJGAYAAJdIAAf/////AAAAAAAAAIEABwCAAIAyCwAAcv0AgQAHivyTY3wLAAAAAACBAAe9/wCAMgsAAI4CAIEAB4r8bJxZCgAA/AQAgQAHF/Nst/sIAAApBwCBAAff46XPKQcAAPsIAIEAB6XP3+P8BAAAWQoAgQAHbLcX844CAAAyCwCBAAdsnIr8AAAAAHwLAIEABwCAvf9y/QAAMgsAgQAHk2OK/AT7AABZCgCBAAeTSBfz1/gAAPsIAIEAB1ow3+MF9wAAKQcAgQAHIBylz6f1AAD8BACBAAfoDGy3zvQAAI4CAIEAB3UDbJyE9AAAAAAAgQAHQgAAgM70AABy/QCBAAd1A5Njp/UAAAT7AIEAB+gMk0gF9wAA1/gAgQAHIBxaMNf4AAAF9wCBAAdaMCAcBPsAAKf1AIEAB5NI6Axy/QAAzvQAgQAHk2N1AwAAAACE9ACBAAcAgEIAjgIAAM70AIEAB2ycdQP8BAAAp/UAgQAHbLfoDCkHAAAF9wCBAAelzyAc+wgAANf4AIEAB9/jWjBZCgAABPsAgQAHF/OTSAAAGAYAAAB/AAcAgACAwAkYBgAAAH8AB73/AICBCRgG1f0AfwAHivyTY8kIGAbF+wB/AAcX85NInwcYBuz5AH8AB9/jWjAUBhgGYfgAfwAHpc8gHDsEGAY39wB/AAdst+gMKwIYBn/2AH8AB2ycdQMAABgGQPYAfwAHAIBCANX9GAZ/9gB/AAeTY3UDxfsYBjf3AH8AB5NI6Azs+RgGYfgAfwAHWjAgHGH4GAbs+QB/AAcgHFowN/cYBsX7AH8AB+gMk0h/9hgG1f0AfwAHdQOTY0D2GAYAAAB/AAdCAACAf/YYBisCAH8AB3UDbJw39xgGOwQAfwAH6Axst2H4GAYUBgB/AAcgHKXP7PkYBp8HAH8AB1ow3+PF+xgGyQgAfwAHk0gX89X9GAaBCQB/AAeTY4r8AAAYBsAJAH8ABwCAvf8rAhgGgQkAfwAHbJyK/DsEGAbJCAB/AAdstxfzFAYYBp8HAH8AB6XP3+OfBxgGFAYAfwAH3+Olz8kIGAY7BAB/AAcX82y3gQkYBisCAH8AB4r8bJx4D8AVAABuwQAGAAAAAKgPFBYAAH4LAAYAAG13Hw8UFg0EegshBqsKbXfxDsAVAQRrwR0GqwoAAI8NFBbUB24LPwZVFW13ZQ3AFbwHX8E3BlUVAAASCxQWEgtZC1kGACBtd/AKwBXwCk7BTgYAIAAA1AcUFo8NPwtuBqsqbXe8B8AVZQ03wV8GqyoAAA0EFBYfDyELegZVNW13AQTAFfEOHcFrBlU1AAAAABQWqA8AC34GAEBtdwAAwBV4DwDBbgYAQAAA8/sUFh8P3wt6BqpKbXf/+8AV8Q7jwWsGqkoAACz4FBaPDcELbgZVVW13RPjAFWUNycFfBlVVAADu9BQWEgunC1kGAGBtdxD1wBXwCrLBTgYAYAAAcfIUFtQHkgs/BqpqbXeb8sAVvAehwTcGqmoAAOHwFBYNBIYLIQZVdW13D/HAFQEElcEdBlV1AABY8BQWAACCCwAGAIBtd4jwwBUAAJLBAAYAgAAA4fAUFvP7hgvfBqqKbXcP8cAV//uVweMGqooAAHHyFBYs+JILwQZVlW13m/LAFUT4ocHJBlWVAADu9BQW7vSnC6cG/59tdxD1wBUQ9bLBsgb/nwAALPgUFnHywQuSBqqqbXdE+MAVm/LJwaEGqqoAAPP7FBbh8N8LhgZVtW13//vAFQ/x48GVBlW1AAAAABQWWPAAC4IG/79tdwAAwBWI8ADBkgb/vwAADQQUFuHwIQuGBqrKbXcBBMAVD/EdwZUGqsoAANQHFBZx8j8LkgZU1W13vAfAFZvyN8GhBlTVAAASCxQW7vRZC6cG/99td/AKwBUQ9U7Bsgb/3wAAjw0UFiz4bgvBBqrqbXdlDcAVRPhfwckGquoAAB8PFBbz+3oL3wZU9W138Q7AFf/7a8HjBlT1AACoDxQWAAB+CwAG//9td3gPwBUAAG7BAAb//wAAYA9oFgAAYFMABgAA///aDmgW+wNdUxkGqwr//1ENaBawB1RTMAZVFf//3wpoFt8KRFNEBgAg//+wB2gWUQ0wU1QGqyr///sDaBbaDhlTXQZVNf//AABoFmAPAFNgBgBA//8F/GgW2g7nU10Gqkr//1D4aBZRDdBTVAZVVf//IfVoFt8KvFNEBgBg//+v8mgWsAesUzAGqmr//ybxaBb7A6NTGQZVdf//oPBoFgAAoFMABgCA//8m8WgWBfyjU+cGqor//6/yaBZQ+KxT0AZVlf//IfVoFiH1vFO8Bv+f//9Q+GgWr/LQU6wGqqr//wX8aBYm8edTowZVtf//AABoFqDwAFOgBv+////7A2gWJvEZU6MGqsr//7AHaBav8jBTrAZU1f//3wpoFiH1RFO8Bv/f//9RDWgWUPhUU9AGqur//9oOaBYF/F1T5wZU9f//YA9oFgAAYFMABv////8AAMAVAAAAgQAGAIAAgPEOwBX/+wCBAAZj+/BeeA/AFQAAAIEABr3/AIDxDsAVAQQAgQAGY/sPoWUNwBW8BwCBAAag7t6/8ArAFfAKAIEABlPaU9q8B8AVZQ0AgQAG3r+g7gEEwBXxDgCBAAYPoWP7AADAFXgPAIEABgCAvf//+8AV8Q4AgQAG8F5j+0T4wBVlDQCBAAYhQKDuEPXAFfAKAIEABqwlU9qb8sAVvAcAgQAGXxHevw/xwBUBBACBAAacBA+hiPDAFQAAAIEABkIAAIAP8cAV//sAgQAGnATwXpvywBVE+ACBAAZfESFAEPXAFRD1AIEABqwlrCVE+MAVm/IAgQAGIUBfEf/7wBUP8QCBAAbwXpwEAADAFYjwAIEABgCAQgABBMAVD/EAgQAGD6GcBLwHwBWb8gCBAAbev18R8ArAFRD1AIEABlParCVlDcAVRPgAgQAGoO4hQAAAaBYAAAB/AAYAgACAYA9oFgAAAH8ABr3/AIDaDmgWBfwAfwAGY/vwXlENaBZQ+AB/AAag7iFA3wpoFiH1AH8ABlParCWwB2gWr/IAfwAG3r9fEfsDaBYm8QB/AAYPoZwEAABoFqDwAH8ABgCAQgAF/GgWJvEAfwAG8F6cBFD4aBav8gB/AAYhQF8RIfVoFiH1AH8ABqwlrCWv8mgWUPgAfwAGXxEhQCbxaBYF/AB/AAacBPBeoPBoFgAAAH8ABkIAAIAm8WgW+wMAfwAGnAQPoa/yaBawBwB/AAZfEd6/IfVoFt8KAH8ABqwlU9pQ+GgWUQ0AfwAGIUCg7gX8aBbaDgB/AAbwXmP7AABoFmAPAH8ABgCAvf/7A2gW2g4AfwAGD6Fj+7AHaBZRDQB/AAbev6Du3wpoFt8KAH8ABlPaU9pRDWgWsAcAfwAGoO7ev9oOaBb7AwB/AAZj+w+hqA+kDQAAbsEABgAAAADYD/gNAAB+CwAGAABtd04P+A0aBHoLIQarCm13Hw+kDQ0Ea8EdBqsKAAC5DfgN7AduCz8GVRVtd48NpA3UB1/BNwZVFQAANAv4DTQLWQtZBgAgbXcSC6QNEgtOwU4GACAAAOwH+A25DT8LbgarKm131AekDY8NN8FfBqsqAAAaBPgNTg8hC3oGVTVtdw0EpA0fDx3BawZVNQAAAAD4DdgPAAt+BgBAbXcAAKQNqA8AwW4GAEAAAOb7+A1OD98LegaqSm138/ukDR8P48FrBqpKAAAU+PgNuQ3BC24GVVVtdyz4pA2PDcnBXwZVVQAAzPT4DTQLpwtZBgBgbXfu9KQNEguywU4GAGAAAEfy+A3sB5ILPwaqam13cfKkDdQHocE3BqpqAACy8PgNGgSGCyEGVXVtd+HwpA0NBJXBHQZVdQAAKPD4DQAAggsABgCAbXdY8KQNAACSwQAGAIAAALLw+A3m+4YL3waqim134fCkDfP7lcHjBqqKAABH8vgNFPiSC8EGVZVtd3HypA0s+KHByQZVlQAAzPT4Dcz0pwunBv+fbXfu9KQN7vSywbIG/58AABT4+A1H8sELkgaqqm13LPikDXHyycGhBqqqAADm+/gNsvDfC4YGVbVtd/P7pA3h8OPBlQZVtQAAAAD4DSjwAAuCBv+/bXcAAKQNWPAAwZIG/78AABoE+A2y8CELhgaqym13DQSkDeHwHcGVBqrKAADsB/gNR/I/C5IGVNVtd9QHpA1x8jfBoQZU1QAANAv4Dcz0WQunBv/fbXcSC6QN7vROwbIG/98AALkN+A0U+G4LwQaq6m13jw2kDSz4X8HJBqrqAABOD/gN5vt6C98GVPVtdx8PpA3z+2vB4wZU9QAA2A/4DQAAfgsABv//bXeoD6QNAABuwQAG//8AAJAPTA4AAGBTAAYAAP//CA9MDgcEXVMZBqsK//96DUwOyAdUUzAGVRX//wELTA4BC0RTRAYAIP//yAdMDnoNMFNUBqsq//8HBEwOCA8ZU10GVTX//wAATA6QDwBTYAYAQP//+ftMDggP51NdBqpK//84+EwOeg3QU1QGVVX////0TA4BC7xTRAYAYP//hvJMDsgHrFMwBqpq///48EwOBwSjUxkGVXX//3DwTA4AAKBTAAYAgP//+PBMDvn7o1PnBqqK//+G8kwOOPisU9AGVZX////0TA7/9LxTvAb/n///OPhMDoby0FOsBqqq///5+0wO+PDnU6MGVbX//wAATA5w8ABToAb/v///BwRMDvjwGVOjBqrK///IB0wOhvIwU6wGVNX//wELTA7/9ERTvAb/3///eg1MDjj4VFPQBqrq//8ID0wO+ftdU+cGVPX//5APTA4AAGBTAAb/////AACkDQAAAIEABgCAAIAfD6QN8/sAgQAGY/vwXqgPpA0AAACBAAa9/wCAHw+kDQ0EAIEABmP7D6GPDaQN1AcAgQAGoO7evxILpA0SCwCBAAZT2lPa1AekDY8NAIEABt6/oO4NBKQNHw8AgQAGD6Fj+wAApA2oDwCBAAYAgL3/8/ukDR8PAIEABvBeY/ss+KQNjw0AgQAGIUCg7u70pA0SCwCBAAasJVPacfKkDdQHAIEABl8R3r/h8KQNDQQAgQAGnAQPoVjwpA0AAACBAAZCAACA4fCkDfP7AIEABpwE8F5x8qQNLPgAgQAGXxEhQO70pA3u9ACBAAasJawlLPikDXHyAIEABiFAXxHz+6QN4fAAgQAG8F6cBAAApA1Y8ACBAAYAgEIADQSkDeHwAIEABg+hnATUB6QNcfIAgQAG3r9fERILpA3u9ACBAAZT2qwljw2kDSz4AIEABqDuIUAAAEwOAAAAfwAGAIAAgJAPTA4AAAB/AAa9/wCACA9MDvn7AH8ABmP78F56DUwOOPgAfwAGoO4hQAELTA7/9AB/AAZT2qwlyAdMDobyAH8ABt6/XxEHBEwO+PAAfwAGD6GcBAAATA5w8AB/AAYAgEIA+ftMDvjwAH8ABvBenAQ4+EwOhvIAfwAGIUBfEf/0TA7/9AB/AAasJawlhvJMDjj4AH8ABl8RIUD48EwO+fsAfwAGnATwXnDwTA4AAAB/AAZCAACA+PBMDgcEAH8ABpwED6GG8kwOyAcAfwAGXxHev//0TA4BCwB/AAasJVPaOPhMDnoNAH8ABiFAoO75+0wOCA8AfwAG8F5j+wAATA6QDwB/AAYAgL3/BwRMDggPAH8ABg+hY/vIB0wOeg0AfwAG3r+g7gELTA4BCwB/AAZT2lPaeg1MDsgHAH8ABqDu3r8ID0wOBwQAfwAGY/sPoTwPPAwAAG7BAAYAAAAAbA+QDAAAfgsABgAAbXflDpAM/gN6CyEGqwptd7cOPAzxA2vBHQarCgAAWw2QDLYHbgs/BlUVbXcxDTwMngdfwTcGVRUAAOgKkAzoClkLWQYAIG13xgo8DMYKTsFOBgAgAAC2B5AMWw0/C24Gqyptd54HPAwxDTfBXwarKgAA/gOQDOUOIQt6BlU1bXfxAzwMtw4dwWsGVTUAAAAAkAxsDwALfgYAQG13AAA8DDwPAMFuBgBAAAAC/JAM5Q7fC3oGqkptdw/8PAy3DuPBawaqSgAASviQDFsNwQtuBlVVbXdi+DwMMQ3JwV8GVVUAABj1kAzoCqcLWQYAYG13OvU8DMYKssFOBgBgAACl8pAMtgeSCz8Gqmptd8/yPAyeB6HBNwaqagAAG/GQDP4DhgshBlV1bXdJ8TwM8QOVwR0GVXUAAJTwkAwAAIILAAYAgG13xPA8DAAAksEABgCAAAAb8ZAMAvyGC98Gqoptd0nxPAwP/JXB4waqigAApfKQDEr4kgvBBlWVbXfP8jwMYvihwckGVZUAABj1kAwY9acLpwb/n213OvU8DDr1ssGyBv+fAABK+JAMpfLBC5IGqqptd2L4PAzP8snBoQaqqgAAAvyQDBvx3wuGBlW1bXcP/DwMSfHjwZUGVbUAAAAAkAyU8AALggb/v213AAA8DMTwAMGSBv+/AAD+A5AMG/EhC4YGqsptd/EDPAxJ8R3BlQaqygAAtgeQDKXyPwuSBlTVbXeeBzwMz/I3waEGVNUAAOgKkAwY9VkLpwb/3213xgo8DDr1TsGyBv/fAABbDZAMSvhuC8EGquptdzENPAxi+F/ByQaq6gAA5Q6QDAL8egvfBlT1bXe3DjwMD/xrweMGVPUAAGwPkAwAAH4LAAb//213PA88DAAAbsEABv//AAAkD+QMAABgUwAGAAD//6AO5AzrA11TGQarCv//HQ3kDJIHVFMwBlUV//+1CuQMtQpEU0QGACD//5IH5AwdDTBTVAarKv//6wPkDKAOGVNdBlU1//8AAOQMJA8AU2AGAED//xX85AygDudTXQaqSv//bvjkDB0N0FNUBlVV//9L9eQMtQq8U0QGAGD//+Py5AySB6xTMAaqav//YPHkDOsDo1MZBlV1///c8OQMAACgUwAGAID//2Dx5AwV/KNT5waqiv//4/LkDG74rFPQBlWV//9L9eQMS/W8U7wG/5///2745Azj8tBTrAaqqv//FfzkDGDx51OjBlW1//8AAOQM3PAAU6AG/7///+sD5Axg8RlTowaqyv//kgfkDOPyMFOsBlTV//+1CuQMS/VEU7wG/9///x0N5Axu+FRT0Aaq6v//oA7kDBX8XVPnBlT1//8kD+QMAABgUwAG/////wAAPAwAAACBAAYAgACAtw48DA/8AIEABmP78F48DzwMAAAAgQAGvf8AgLcOPAzxAwCBAAZj+w+hMQ08DJ4HAIEABqDu3r/GCjwMxgoAgQAGU9pT2p4HPAwxDQCBAAbev6Du8QM8DLcOAIEABg+hY/sAADwMPA8AgQAGAIC9/w/8PAy3DgCBAAbwXmP7Yvg8DDENAIEABiFAoO469TwMxgoAgQAGrCVT2s/yPAyeBwCBAAZfEd6/SfE8DPEDAIEABpwED6HE8DwMAAAAgQAGQgAAgEnxPAwP/ACBAAacBPBez/I8DGL4AIEABl8RIUA69TwMOvUAgQAGrCWsJWL4PAzP8gCBAAYhQF8RD/w8DEnxAIEABvBenAQAADwMxPAAgQAGAIBCAPEDPAxJ8QCBAAYPoZwEngc8DM/yAIEABt6/XxHGCjwMOvUAgQAGU9qsJTENPAxi+ACBAAag7iFAAADkDAAAAH8ABgCAAIAkD+QMAAAAfwAGvf8AgKAO5AwV/AB/AAZj+/BeHQ3kDG74AH8ABqDuIUC1CuQMS/UAfwAGU9qsJZIH5Azj8gB/AAbev18R6wPkDGDxAH8ABg+hnAQAAOQM3PAAfwAGAIBCABX85Axg8QB/AAbwXpwEbvjkDOPyAH8ABiFAXxFL9eQMS/UAfwAGrCWsJePy5Axu+AB/AAZfESFAYPHkDBX8AH8ABpwE8F7c8OQMAAAAfwAGQgAAgGDx5AzrAwB/AAacBA+h4/LkDJIHAH8ABl8R3r9L9eQMtQoAfwAGrCVT2m745AwdDQB/AAYhQKDuFfzkDKAOAH8ABvBeY/sAAOQMJA8AfwAGAIC9/+sD5AygDgB/AAYPoWP7kgfkDB0NAH8ABt6/oO61CuQMtQoAfwAGU9pT2h0N5AySBwB/AAag7t6/oA7kDOsDAH8ABmP7D6EQC+QDAABuwQAGAAAAAEALOAQAAH4LAAYAAG133go4BOkCegshBqsKbXewCuQD3QJrwR0GqwoAAL4JOASgBW4LPwZVFW13lQnkA4gFX8E3BlUVAAD0BzgE9AdZC1kGACBtd9MH5APTB07BTgYAIAAAoAU4BL4JPwtuBqsqbXeIBeQDlQk3wV8GqyoAAOkCOATeCiELegZVNW133QLkA7AKHcFrBlU1AAAAADgEQAsAC34GAEBtdwAA5AMQCwDBbgYAQAAAF/04BN4K3wt6BqpKbXcj/eQDsArjwWsGqkoAAGD6OAS+CcELbgZVVW13ePrkA5UJycFfBlVVAAAM+DgE9AenC1kGAGBtdy345APTB7LBTgYAYAAAQvY4BKAFkgs/BqpqbXdr9uQDiAWhwTcGqmoAACL1OATpAoYLIQZVdW13UPXkA90ClcEdBlV1AADA9DgEAACCCwAGAIBtd/D05AMAAJLBAAYAgAAAIvU4BBf9hgvfBqqKbXdQ9eQDI/2VweMGqooAAEL2OARg+pILwQZVlW13a/bkA3j6ocHJBlWVAAAM+DgEDPinC6cG/59tdy345AMt+LLBsgb/nwAAYPo4BEL2wQuSBqqqbXd4+uQDa/bJwaEGqqoAABf9OAQi9d8LhgZVtW13I/3kA1D148GVBlW1AAAAADgEwPQAC4IG/79tdwAA5APw9ADBkgb/vwAA6QI4BCL1IQuGBqrKbXfdAuQDUPUdwZUGqsoAAKAFOARC9j8LkgZU1W13iAXkA2v2N8GhBlTVAAD0BzgEDPhZC6cG/99td9MH5AMt+E7Bsgb/3wAAvgk4BGD6bgvBBqrqbXeVCeQDePpfwckGquoAAN4KOAQX/XoL3wZU9W13sArkAyP9a8HjBlT1AABACzgEAAB+CwAG//9tdxAL5AMAAG7BAAb//wAA+AqMBAAAYFMABgAA//+YCowE1wJdUxkGqwr//4AJjAR8BVRTMAZVFf//wgeMBMIHRFNEBgAg//98BYwEgAkwU1QGqyr//9cCjASYChlTXQZVNf//AACMBPgKAFNgBgBA//8p/YwEmArnU10Gqkr//4T6jASACdBTVAZVVf//PviMBMIHvFNEBgBg//+A9owEfAWsUzAGqmr//2j1jATXAqNTGQZVdf//CPWMBAAAoFMABgCA//9o9YwEKf2jU+cGqor//4D2jASE+qxT0AZVlf//PviMBD74vFO8Bv+f//+E+owEgPbQU6wGqqr//yn9jARo9edTowZVtf//AACMBAj1AFOgBv+////XAowEaPUZU6MGqsr//3wFjASA9jBTrAZU1f//wgeMBD74RFO8Bv/f//+ACYwEhPpUU9AGqur//5gKjAQp/V1T5wZU9f//+AqMBAAAYFMABv////8AAOQDAAAAgQAGAIAAgLAK5AMj/QCBAAZj+/BeEAvkAwAAAIEABr3/AICwCuQD3QIAgQAGY/sPoZUJ5AOIBQCBAAag7t6/0wfkA9MHAIEABlPaU9qIBeQDlQkAgQAG3r+g7t0C5AOwCgCBAAYPoWP7AADkAxALAIEABgCAvf8j/eQDsAoAgQAG8F5j+3j65AOVCQCBAAYhQKDuLfjkA9MHAIEABqwlU9pr9uQDiAUAgQAGXxHev1D15APdAgCBAAacBA+h8PTkAwAAAIEABkIAAIBQ9eQDI/0AgQAGnATwXmv25AN4+gCBAAZfESFALfjkAy34AIEABqwlrCV4+uQDa/YAgQAGIUBfESP95ANQ9QCBAAbwXpwEAADkA/D0AIEABgCAQgDdAuQDUPUAgQAGD6GcBIgF5ANr9gCBAAbev18R0wfkAy34AIEABlParCWVCeQDePoAgQAGoO4hQAAAjAQAAAB/AAYAgACA+AqMBAAAAH8ABr3/AICYCowEKf0AfwAGY/vwXoAJjASE+gB/AAag7iFAwgeMBD74AH8ABlParCV8BYwEgPYAfwAG3r9fEdcCjARo9QB/AAYPoZwEAACMBAj1AH8ABgCAQgAp/YwEaPUAfwAG8F6cBIT6jASA9gB/AAYhQF8RPviMBD74AH8ABqwlrCWA9owEhPoAfwAGXxEhQGj1jAQp/QB/AAacBPBeCPWMBAAAAH8ABkIAAIBo9YwE1wIAfwAGnAQPoYD2jAR8BQB/AAZfEd6/PviMBMIHAH8ABqwlU9qE+owEgAkAfwAGIUCg7in9jASYCgB/AAbwXmP7AACMBPgKAH8ABgCAvf/XAowEmAoAfwAGD6Fj+3wFjASACQB/AAbev6DuwgeMBMIHAH8ABlPaU9qACYwEfAUAfwAGoO7ev5gKjATXAgB/AAZj+w+hsvF3Gl0A73gnBzMzAACI8EwaXQDgdSYHMzMXFdPwORksAf4GfwcAABcV2PFcGSwBAAB/BwAAAADA8QsaDf/1SpkHZmYAAKTw4xkN/+tMnAdmZhcV8PGtGA3/CbaZB5mZAAAC8Y8YDf8SvJYHmZkXFf7xQRhdAA+IJwfMzAAAH/EmGF0AH4wpB8zMFxXY8VwZLAEAAH8H//8AANPwORksAf4Gfwf//xcVT+/HGV0AwmgmBzMzPyrg79IYLAH9BX8HAAA/KobvahkN/9hEnAdmZj8qOvA6GA3/JMOWB5mZPypx8NwXXQA9mSkHzMw/KuDv0hgsAf0Ffwf//z8qQ+71GF0AqVUmBzMzhD8P7y4YLAH8BH8HAACEP5HuqRgN/8g3nAdmZoQ/je+zFw3/Ms+WB5mZhD/b72YXXQBWrCkHzMyEPw/vLhgsAfwEfwf//4Q/d+3kF10AljwmBzMz6lRv7lgXLAH7A38HAADqVNXtrxcN/7wnnAdmZupUCe8BFw3/Pd2WB5mZ6lRo78wWXQBpxSkHzMzqVG/uWBcsAfsDfwf//+pU9uynFl0Aix8mBzMzbGoK7l8WLAH6An8HAABsamDtjBYN/7QUnAdmZmxqte4yFg3/RO6WB5mZbGoe7xcWXQB04ikHzMxsagruXxYsAfoCfwf//2xqy+xUFV0AhwAmBzMz/3/o7VQVLAH6AH8HAAD/fzjtVBUN/7IAnAdmZv9/mO5UFQ3/RgCWB5mZ/38F71QVXQB4ACkHzMz/f+jtVBUsAfoAfwf///9/9uwBFF0Ai+EmBzMzk5UK7kkULAH6/n8HAACTlWDtHBQN/7TsnAdmZpOVte52FA3/RBKWB5mZk5Ue75EUXQB0HikHzMyTlQruSRQsAfr+fwf//5OVd+3EEl0AlsQmBzMzFatv7lATLAH7/X8HAAAVq9Xt+RIN/7zZnAdmZhWrCe+nEw3/PSOWB5mZFato79wTXQBpOykHzMwVq2/uUBMsAfv9fwf//xWrQ+6zEV0AqasmBzMze8AP73oSLAH8/H8HAAB7wJHu/xEN/8jJnAdmZnvAje/1Eg3/MjGWB5mZe8Db70ITXQBWVCkHzMx7wA/vehIsAfz8fwf//3vAT+/hEF0AwpgmBzMzwNXg79YRLAH9+38HAADA1YbvPhEN/9i8nAdmZsDVOvBuEg3/JD2WB5mZwNVx8MwSXQA9ZykHzMzA1eDv1hEsAf37fwf//8DViPBcEF0A4IsmBzMz6OrT8G8RLAH++n8HAADo6qTwxRAN/+u0nAdmZujqAvEZEg3/EkSWB5mZ6Oof8YISXQAfdCkHzMzo6tPwbxEsAf76fwf//+jqsvExEF0A74gnBzMz///Y8UwRLAEAAH8HAAD//8DxnRAN//W2mQdmZv//8PH7EQ3/CUqZB5mZ///+8WcSXQAPeCcHzMz//9jxTBEsAQAAfwf/////2PFcGSwBfhEAB73/AID+8UEYXQB+EQAHeaeCBtjxXBkAAH4RAAcAgACAsvF3Gl0AfhEAB3mnffnA8QsaDf9+EQAHpxgVy/DxrRgN/34RAAenGOo0/vFnEl0Afu8AB3mnggbY8UwRLAF+7wAHvf8AgNjxTBEAAH7vAAcAgACA8PH7EQ3/fu8AB6cY6jTA8Z0QDf9+7wAHpxgVy7LxMRBdAH7vAAd5p335Ag5BGF0A8YgnBzMzAADhDiYYXQDhjCkHMzMXFS0PORksAQIGfwcAABcVKA5cGSwBAAB/BwAAAAAQDq0YDf/3tpkHZmYAAP4OjxgN/+68lgdmZhcVQA4LGg3/C0qZB5mZAABcD+MZDf8VTJwHmZkXFU4OdxpdABF4JwfMzAAAeA9MGl0AIHUmB8zMFxUoDlwZLAEAAH8H//8AAC0PORksAQIGfwf//xcVjw/cF10Aw5kpBzMzPyogENIYLAEDBX8HAAA/KsYPOhgN/9zDlgdmZj8qehBqGQ3/KEScB5mZPyqxEMcZXQA+aCYHzMw/KiAQ0hgsAQMFfwf//z8qJRBmF10AqqwpBzMzhD/xEC4YLAEEBH8HAACEP3MQsxcN/87PlgdmZoQ/bxGpGA3/ODecB5mZhD+9EfUYXQBXVSYHzMyEP/EQLhgsAQQEfwf//4Q/mBDMFl0Al8UpBzMz6lSREVgXLAEFA38HAADqVPcQARcN/8PdlgdmZupUKxKvFw3/RCecB5mZ6lSJEuQXXQBqPCYHzMzqVJERWBcsAQUDfwf//+pU4hAXFl0AjOIpBzMzbGr2EV8WLAEGAn8HAABsaksRMhYN/7zulgdmZmxqoBKMFg3/TBScB5mZbGoKE6cWXQB1HyYHzMxsavYRXxYsAQYCfwf//2xq+xBUFV0AiAApBzMz/38YElQVLAEGAH8HAAD/f2gRVBUN/7oAlgdmZv9/yBJUFQ3/TgCcB5mZ/381E1QVXQB5ACYHzMz/fxgSVBUsAQYAfwf///9/4hCRFF0AjB4pBzMzk5X2EUkULAEG/n8HAACTlUsRdhQN/7wSlgdmZpOVoBIcFA3/TOycB5mZk5UKEwEUXQB14SYHzMyTlfYRSRQsAQb+fwf//5OVmBDcE10AlzspBzMzFauREVATLAEF/X8HAAAVq/cQpxMN/8MjlgdmZhWrKxL5Eg3/RNmcB5mZFauJEsQSXQBqxCYHzMwVq5ERUBMsAQX9fwf//xWrJRBCE10AqlQpBzMze8DxEHoSLAEE/H8HAAB7wHMQ9RIN/84xlgdmZnvAbxH/EQ3/OMmcB5mZe8C9EbMRXQBXqyYHzMx7wPEQehIsAQT8fwf//3vAjw/MEl0Aw2cpBzMzwNUgENYRLAED+38HAADA1cYPbhIN/9w9lgdmZsDVehA+EQ3/KLycB5mZwNWxEOEQXQA+mCYHzMzA1SAQ1hEsAQP7fwf//8DV4Q6CEl0A4XQpBzMz6OotD28RLAEC+n8HAADo6v4OGRIN/+5ElgdmZujqXA/FEA3/FbScB5mZ6Op4D1wQXQAgiyYHzMzo6i0PbxEsAQL6fwf//+jqAg5nEl0A8XgnBzMz//8oDkwRLAEAAH8HAAD//xAO+xEN//dKmQdmZv//QA6dEA3/C7aZB5mZ//9ODjEQXQARiCcHzMz//ygOTBEsAQAAfwf/////KA5cGSwBghEAB73/AIBODncaXQCCEQAHeaeCBigOXBkAAIIRAAcAgACAAg5BGF0AghEAB3mnffkQDq0YDf+CEQAHpxgVy0AOCxoN/4IRAAenGOo0Tg4xEF0Agu8AB3mnggYoDkwRLAGC7wAHvf8AgCgOTBEAAILvAAcAgACAQA6dEA3/gu8AB6cY6jQQDvsRDf+C7wAHpxgVywIOZxJdAILvAAd5p335AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEAEQAQABIAEQASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABgAFwAYABkAGQAYABoAGQAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeACAAHwAgACEAIQAgACIAIQAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACgAJwAoACkAKQAoACoAKQAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuADAALwAwADEAMQAwADIAMQAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADgANwA4ADkAAQA6ADsAAQA7AAIAAgA7ADwAAgA8AAQABAA8AD0ABAA9AAYABgA9AD4ABgA+AAgACAA+AD8ACAA/AAoACgA/AEAACgBAAAwADABAAEEADABBAA4ADgBBAEIADgBCABAAEABCAEMAEABDABIAEgBDAEQAEgBEABQAFABEAEUAFABFABYAFgBFAEYAFgBGABgAGABGAEcAGABHABoAGgBHAEgAGgBIABwAHABIAEkAHABJAB4AHgBJAEoAHgBKACAAIABKAEsAIABLACIAIgBLAEwAIgBMACQAJABMAE0AJABNACYAJgBNAE4AJgBOACgAKABOAE8AKABPACoAKgBPAFAAKgBQACwALABQAFEALABRAC4ALgBRAFIALgBSADAAMABSAFMAMABTADIAMgBTAFQAMgBUADQANABUAFUANABVADYANgBVAFYANgBWADgAOgBXAFgAOgBYADsAOwBYAFkAOwBZADwAPABZAFoAPABaAD0APQBaAFsAPQBbAD4APgBbAFwAPgBcAD8APwBcAF0APwBdAEAAQABdAF4AQABeAEEAQQBeAF8AQQBfAEIAQgBfAGAAQgBgAEMAQwBgAGEAQwBhAEQARABhAGIARABiAEUARQBiAGMARQBjAEYARgBjAGQARgBkAEcARwBkAGUARwBlAEgASABlAGYASABmAEkASQBmAGcASQBnAEoASgBnAGgASgBoAEsASwBoAGkASwBpAEwATABpAGoATABqAE0ATQBqAGsATQBrAE4ATgBrAGwATgBsAE8ATwBsAG0ATwBtAFAAUABtAG4AUABuAFEAUQBuAG8AUQBvAFIAUgBvAHAAUgBwAFMAUwBwAHEAUwBxAFQAVABxAHIAVAByAFUAVQByAHMAVQBzAFYAVwB0AHUAVwB1AFgAWAB1AHYAWAB2AFkAWQB2AHcAWQB3AFoAWgB3AHgAWgB4AFsAWwB4AHkAWwB5AFwAXAB5AHoAXAB6AF0AXQB6AHsAXQB7AF4AXgB7AHwAXgB8AF8AXwB8AH0AXwB9AGAAYAB9AH4AYAB+AGEAYQB+AH8AYQB/AGIAYgB/AIAAYgCAAGMAYwCAAIEAYwCBAGQAZACBAIIAZACCAGUAZQCCAIMAZQCDAGYAZgCDAIQAZgCEAGcAZwCEAIUAZwCFAGgAaACFAIYAaACGAGkAaQCGAIcAaQCHAGoAagCHAIgAagCIAGsAawCIAIkAawCJAGwAbACJAIoAbACKAG0AbQCKAIsAbQCLAG4AbgCLAIwAbgCMAG8AbwCMAI0AbwCNAHAAcACNAI4AcACOAHEAcQCOAI8AcQCPAHIAcgCPAJAAcgCQAHMAdACRAJIAdACSAHUAdQCSAJMAdQCTAHYAdgCTAJQAdgCUAHcAdwCUAJUAdwCVAHgAeACVAJYAeACWAHkAeQCWAJcAeQCXAHoAegCXAJgAegCYAHsAewCYAJkAewCZAHwAfACZAJoAfACaAH0AfQCaAJsAfQCbAH4AfgCbAJwAfgCcAH8AfwCcAJ0AfwCdAIAAgACdAJ4AgACeAIEAgQCeAJ8AgQCfAIIAggCfAKAAggCgAIMAgwCgAKEAgwChAIQAhAChAKIAhACiAIUAhQCiAKMAhQCjAIYAhgCjAKQAhgCkAIcAhwCkAKUAhwClAIgAiAClAKYAiACmAIkAiQCmAKcAiQCnAIoAigCnAKgAigCoAIsAiwCoAKkAiwCpAIwAjACpAKoAjACqAI0AjQCqAKsAjQCrAI4AjgCrAKwAjgCsAI8AjwCsAK0AjwCtAJAAkQCuAK8AkQCvAJIAkgCvALAAkgCwAJMAkwCwALEAkwCxAJQAlACxALIAlACyAJUAlQCyALMAlQCzAJYAlgCzALQAlgC0AJcAlwC0ALUAlwC1AJgAmAC1ALYAmAC2AJkAmQC2ALcAmQC3AJoAmgC3ALgAmgC4AJsAmwC4ALkAmwC5AJwAnAC5ALoAnAC6AJ0AnQC6ALsAnQC7AJ4AngC7ALwAngC8AJ8AnwC8AL0AnwC9AKAAoAC9AL4AoAC+AKEAoQC+AL8AoQC/AKIAogC/AMAAogDAAKMAowDAAMEAowDBAKQApADBAMIApADCAKUApQDCAMMApQDDAKYApgDDAMQApgDEAKcApwDEAMUApwDFAKgAqADFAMYAqADGAKkAqQDGAMcAqQDHAKoAqgDHAMgAqgDIAKsAqwDIAMkAqwDJAKwArADJAMoArADKAK0ArgDLAMwArgDMAK8ArwDMAM0ArwDNALAAsADNAM4AsADOALEAsQDOAM8AsQDPALIAsgDPANAAsgDQALMAswDQANEAswDRALQAtADRANIAtADSALUAtQDSANMAtQDTALYAtgDTANQAtgDUALcAtwDUANUAtwDVALgAuADVANYAuADWALkAuQDWANcAuQDXALoAugDXANgAugDYALsAuwDYANkAuwDZALwAvADZANoAvADaAL0AvQDaANsAvQDbAL4AvgDbANwAvgDcAL8AvwDcAN0AvwDdAMAAwADdAN4AwADeAMEAwQDeAN8AwQDfAMIAwgDfAOAAwgDgAMMAwwDgAOEAwwDhAMQAxADhAOIAxADiAMUAxQDiAOMAxQDjAMYAxgDjAOQAxgDkAMcAxwDkAOUAxwDlAMgAyADlAOYAyADmAMkAyQDmAOcAyQDnAMoAywDoAOkAywDpAMwAzADpAOoAzADqAM0AzQDqAOsAzQDrAM4AzgDrAOwAzgDsAM8AzwDsAO0AzwDtANAA0ADtAO4A0ADuANEA0QDuAO8A0QDvANIA0gDvAPAA0gDwANMA0wDwAPEA0wDxANQA1ADxAPIA1ADyANUA1QDyAPMA1QDzANYA1gDzAPQA1gD0ANcA1wD0APUA1wD1ANgA2AD1APYA2AD2ANkA2QD2APcA2QD3ANoA2gD3APgA2gD4ANsA2wD4APkA2wD5ANwA3AD5APoA3AD6AN0A3QD6APsA3QD7AN4A3gD7APwA3gD8AN8A3wD8AP0A3wD9AOAA4AD9AP4A4AD+AOEA4QD+AP8A4QD/AOIA4gD/AAAB4gAAAeMA4wAAAQEB4wABAeQA5AABAQIB5AACAeUA5QACAQMB5QADAeYA5gADAQQB5gAEAecA6AAFAQYB6AAGAekA6QAGAQcB6QAHAeoA6gAHAQgB6gAIAesA6wAIAQkB6wAJAewA7AAJAQoB7AAKAe0A7QAKAQsB7QALAe4A7gALAQwB7gAMAe8A7wAMAQ0B7wANAfAA8AANAQ4B8AAOAfEA8QAOAQ8B8QAPAfIA8gAPARAB8gAQAfMA8wAQAREB8wARAfQA9AARARIB9AASAfUA9QASARMB9QATAfYA9gATARQB9gAUAfcA9wAUARUB9wAVAfgA+AAVARYB+AAWAfkA+QAWARcB+QAXAfoA+gAXARgB+gAYAfsA+wAYARkB+wAZAfwA/AAZARoB/AAaAf0A/QAaARsB/QAbAf4A/gAbARwB/gAcAf8A/wAcAR0B/wAdAQABAAEdAR4BAAEeAQEBAQEeAR8BAQEfAQIBAgEfASABAgEgAQMBAwEgASEBAwEhAQQBBQEiASMBBQEjAQYBBgEjASQBBgEkAQcBBwEkASUBBwElAQgBCAElASYBCAEmAQkBCQEmAScBCQEnAQoBCgEnASgBCgEoAQsBCwEoASkBCwEpAQwBDAEpASoBDAEqAQ0BDQEqASsBDQErAQ4BDgErASwBDgEsAQ8BDwEsAS0BDwEtARABEAEtAS4BEAEuAREBEQEuAS8BEQEvARIBEgEvATABEgEwARMBEwEwATEBEwExARQBFAExATIBFAEyARUBFQEyATMBFQEzARYBFgEzATQBFgE0ARcBFwE0ATUBFwE1ARgBGAE1ATYBGAE2ARkBGQE2ATcBGQE3ARoBGgE3ATgBGgE4ARsBGwE4ATkBGwE5ARwBHAE5AToBHAE6AR0BHQE6ATsBHQE7AR4BHgE7ATwBHgE8AR8BHwE8AT0BHwE9ASABIAE9AT4BIAE+ASEBIgE/AUABIgFAASMBIwFAAUEBIwFBASQBJAFBAUIBJAFCASUBJQFCAUMBJQFDASYBJgFDAUQBJgFEAScBJwFEAUUBJwFFASgBKAFFAUYBKAFGASkBKQFGAUcBKQFHASoBKgFHAUgBKgFIASsBKwFIAUkBKwFJASwBLAFJAUoBLAFKAS0BLQFKAUsBLQFLAS4BLgFLAUwBLgFMAS8BLwFMAU0BLwFNATABMAFNAU4BMAFOATEBMQFOAU8BMQFPATIBMgFPAVABMgFQATMBMwFQAVEBMwFRATQBNAFRAVIBNAFSATUBNQFSAVMBNQFTATYBNgFTAVQBNgFUATcBNwFUAVUBNwFVATgBOAFVAVYBOAFWATkBOQFWAVcBOQFXAToBOgFXAVgBOgFYATsBOwFYAVkBOwFZATwBPAFZAVoBPAFaAT0BPQFaAVsBPQFbAT4BPwFcAV0BPwFdAUABQAFdAV4BQAFeAUEBQQFeAV8BQQFfAUIBQgFfAWABQgFgAUMBQwFgAWEBQwFhAUQBRAFhAWIBRAFiAUUBRQFiAWMBRQFjAUYBRgFjAWQBRgFkAUcBRwFkAWUBRwFlAUgBSAFlAWYBSAFmAUkBSQFmAWcBSQFnAUoBSgFnAWgBSgFoAUsBSwFoAWkBSwFpAUwBTAFpAWoBTAFqAU0BTQFqAWsBTQFrAU4BTgFrAWwBTgFsAU8BTwFsAW0BTwFtAVABUAFtAW4BUAFuAVEBUQFuAW8BUQFvAVIBUgFvAXABUgFwAVMBUwFwAXEBUwFxAVQBVAFxAXIBVAFyAVUBVQFyAXMBVQFzAVYBVgFzAXQBVgF0AVcBVwF0AXUBVwF1AVgBWAF1AXYBWAF2AVkBWQF2AXcBWQF3AVoBWgF3AXgBWgF4AVsBXAF5AXoBXAF6AV0BXQF6AXsBXQF7AV4BXgF7AXwBXgF8AV8BXwF8AX0BXwF9AWABYAF9AX4BYAF+AWEBYQF+AX8BYQF/AWIBYgF/AYABYgGAAWMBYwGAAYEBYwGBAWQBZAGBAYIBZAGCAWUBZQGCAYMBZQGDAWYBZgGDAYQBZgGEAWcBZwGEAYUBZwGFAWgBaAGFAYYBaAGGAWkBaQGGAYcBaQGHAWoBagGHAYgBagGIAWsBawGIAYkBawGJAWwBbAGJAYoBbAGKAW0BbQGKAYsBbQGLAW4BbgGLAYwBbgGMAW8BbwGMAY0BbwGNAXABcAGNAY4BcAGOAXEBcQGOAY8BcQGPAXIBcgGPAZABcgGQAXMBcwGQAZEBcwGRAXQBdAGRAZIBdAGSAXUBdQGSAZMBdQGTAXYBdgGTAZQBdgGUAXcBdwGUAZUBdwGVAXgBeQGWAZcBeQGXAXoBegGXAZgBegGYAXsBewGYAZkBewGZAXwBfAGZAZoBfAGaAX0BfQGaAZsBfQGbAX4BfgGbAZwBfgGcAX8BfwGcAZ0BfwGdAYABgAGdAZ4BgAGeAYEBgQGeAZ8BgQGfAYIBggGfAaABggGgAYMBgwGgAaEBgwGhAYQBhAGhAaIBhAGiAYUBhQGiAaMBhQGjAYYBhgGjAaQBhgGkAYcBhwGkAaUBhwGlAYgBiAGlAaYBiAGmAYkBiQGmAacBiQGnAYoBigGnAagBigGoAYsBiwGoAakBiwGpAYwBjAGpAaoBjAGqAY0BjQGqAasBjQGrAY4BjgGrAawBjgGsAY8BjwGsAa0BjwGtAZABkAGtAa4BkAGuAZEBkQGuAa8BkQGvAZIBkgGvAbABkgGwAZMBkwGwAbEBkwGxAZQBlAGxAbIBlAGyAZUBlgGzAbQBlgG0AZcBlwG0AbUBlwG1AZgBmAG1AbYBmAG2AZkBmQG2AbcBmQG3AZoBmgG3AbgBmgG4AZsBmwG4AbkBmwG5AZwBnAG5AboBnAG6AZ0BnQG6AbsBnQG7AZ4BngG7AbwBngG8AZ8BnwG8Ab0BnwG9AaABoAG9Ab4BoAG+AaEBoQG+Ab8BoQG/AaIBogG/AcABogHAAaMBowHAAcEBowHBAaQBpAHBAcIBpAHCAaUBpQHCAcMBpQHDAaYBpgHDAcQBpgHEAacBpwHEAcUBpwHFAagBqAHFAcYBqAHGAakBqQHGAccBqQHHAaoBqgHHAcgBqgHIAasBqwHIAckBqwHJAawBrAHJAcoBrAHKAa0BrQHKAcsBrQHLAa4BrgHLAcwBrgHMAa8BrwHMAc0BrwHNAbABsAHNAc4BsAHOAbEBsQHOAc8BsQHPAbIBswHQAdEBswHRAbQBtAHRAdIBtAHSAbUBtQHSAdMBtQHTAbYBtgHTAdQBtgHUAbcBtwHUAdUBtwHVAbgBuAHVAdYBuAHWAbkBuQHWAdcBuQHXAboBugHXAdgBugHYAbsBuwHYAdkBuwHZAbwBvAHZAdoBvAHaAb0BvQHaAdsBvQHbAb4BvgHbAdwBvgHcAb8BvwHcAd0BvwHdAcABwAHdAd4BwAHeAcEBwQHeAd8BwQHfAcIBwgHfAeABwgHgAcMBwwHgAeEBwwHhAcQBxAHhAeIBxAHiAcUBxQHiAeMBxQHjAcYBxgHjAeQBxgHkAccBxwHkAeUBxwHlAcgByAHlAeYByAHmAckByQHmAecByQHnAcoBygHnAegBygHoAcsBywHoAekBywHpAcwBzAHpAeoBzAHqAc0BzQHqAesBzQHrAc4BzgHrAewBzgHsAc8B0AHtAe4B0AHuAdEB0QHuAe8B0QHvAdIB0gHvAfAB0gHwAdMB0wHwAfEB0wHxAdQB1AHxAfIB1AHyAdUB1QHyAfMB1QHzAdYB1gHzAfQB1gH0AdcB1wH0AfUB1wH1AdgB2AH1AfYB2AH2AdkB2QH2AfcB2QH3AdoB2gH3AfgB2gH4AdsB2wH4AfkB2wH5AdwB3AH5AfoB3AH6Ad0B3QH6AfsB3QH7Ad4B3gH7AfwB3gH8Ad8B3wH8Af0B3wH9AeAB4AH9Af4B4AH+AeEB4QH+Af8B4QH/AeIB4gH/AQAC4gEAAuMB4wEAAgEC4wEBAuQB5AEBAgIC5AECAuUB5QECAgMC5QEDAuYB5gEDAgQC5gEEAucB5wEEAgUC5wEFAugB6AEFAgYC6AEGAukB6QEGAgcC6QEHAuoB6gEHAggC6gEIAusB6wEIAgkC6wEJAuwBCgILAgwCCgIMAg0CCgINAg4CCgIOAg8CCgIPAhACCgIQAhECCgIRAhICCgISAhMCCgITAhQCCgIUAhUCCgIVAhYCCgIWAhcCCgIXAhgCCgIYAhkCCgIZAhoCCgIaAhsCCgIbAhwCCgIcAh0CCgIdAh4CCgIeAh8CCgIfAiACCgIgAiECCgIhAiICCgIiAiMCCgIjAiQCCgIkAiUCCgIlAiYCCgImAgsCJwIoAikCJwIpAioCJwIqAisCJwIrAiwCJwIsAi0CJwItAi4CJwIuAi8CJwIvAjACJwIwAjECJwIxAjICJwIyAjMCJwIzAjQCJwI0AjUCJwI1AjYCJwI2AjcCJwI3AjgCJwI4AjkCJwI5AjoCJwI6AjsCJwI7AjwCJwI8Aj0CJwI9Aj4CJwI+Aj8CJwI/AkACJwJAAkECJwJBAkICJwJCAkMCJwJDAigCRAJFAkYCRAJGAkcCRwJGAkgCRwJIAkkCSQJIAkoCSQJKAksCSwJKAkwCSwJMAk0CTQJMAk4CTQJOAk8CTwJOAlACTwJQAlECUQJQAlICUQJSAlMCUwJSAlQCUwJUAlUCVQJUAlYCVQJWAlcCVwJWAlgCVwJYAlkCWQJYAloCWQJaAlsCWwJaAlwCWwJcAl0CXQJcAl4CXQJeAl8CXwJeAmACXwJgAmECYQJgAmICYQJiAmMCYwJiAmQCYwJkAmUCZQJkAmYCZQJmAmcCZwJmAmgCZwJoAmkCaQJoAmoCaQJqAmsCawJqAmwCawJsAm0CbQJsAm4CbQJuAm8CbwJuAnACbwJwAnECcQJwAnICcQJyAnMCcwJyAnQCcwJ0AnUCRQJ2AncCRQJ3AkYCRgJ3AngCRgJ4AkgCSAJ4AnkCSAJ5AkoCSgJ5AnoCSgJ6AkwCTAJ6AnsCTAJ7Ak4CTgJ7AnwCTgJ8AlACUAJ8An0CUAJ9AlICUgJ9An4CUgJ+AlQCVAJ+An8CVAJ/AlYCVgJ/AoACVgKAAlgCWAKAAoECWAKBAloCWgKBAoICWgKCAlwCXAKCAoMCXAKDAl4CXgKDAoQCXgKEAmACYAKEAoUCYAKFAmICYgKFAoYCYgKGAmQCZAKGAocCZAKHAmYCZgKHAogCZgKIAmgCaAKIAokCaAKJAmoCagKJAooCagKKAmwCbAKKAosCbAKLAm4CbgKLAowCbgKMAnACcAKMAo0CcAKNAnICcgKNAo4CcgKOAnQCjwKQApECjwKRApICjwKSApMCjwKTApQCjwKUApUCjwKVApYCjwKWApcCjwKXApgCjwKYApkCjwKZApoCjwKaApsCjwKbApwCjwKcAp0CjwKdAp4CjwKeAp8CjwKfAqACjwKgAqECjwKhAqICjwKiAqMCjwKjAqQCjwKkAqUCjwKlAqYCjwKmAqcCjwKnApACqAKpAqoCqAKqAqsCqAKrAqwCqAKsAq0CqAKtAq4CqAKuAq8CqAKvArACqAKwArECqAKxArICqAKyArMCqAKzArQCqAK0ArUCqAK1ArYCqAK2ArcCqAK3ArgCqAK4ArkCqAK5AroCqAK6ArsCqAK7ArwCqAK8Ar0CqAK9Ar4CqAK+Ar8CqAK/AsACqALAAqkCwQLCAsMCwQLDAsQCxALDAsUCxALFAsYCxgLFAscCxgLHAsgCyALHAskCyALJAsoCygLJAssCygLLAswCzALLAs0CzALNAs4CzgLNAs8CzgLPAtAC0ALPAtEC0ALRAtIC0gLRAtMC0gLTAtQC1ALTAtUC1ALVAtYC1gLVAtcC1gLXAtgC2ALXAtkC2ALZAtoC2gLZAtsC2gLbAtwC3ALbAt0C3ALdAt4C3gLdAt8C3gLfAuAC4ALfAuEC4ALhAuIC4gLhAuMC4gLjAuQC5ALjAuUC5ALlAuYC5gLlAucC5gLnAugC6ALnAukC6ALpAuoC6gLpAusC6gLrAuwC7ALrAu0C7ALtAu4C7gLtAu8C7gLvAvAC8ALvAvEC8ALxAvICwgLzAvQCwgL0AsMCwwL0AvUCwwL1AsUCxQL1AvYCxQL2AscCxwL2AvcCxwL3AskCyQL3AvgCyQL4AssCywL4AvkCywL5As0CzQL5AvoCzQL6As8CzwL6AvsCzwL7AtEC0QL7AvwC0QL8AtMC0wL8Av0C0wL9AtUC1QL9Av4C1QL+AtcC1wL+Av8C1wL/AtkC2QL/AgAD2QIAA9sC2wIAAwED2wIBA90C3QIBAwID3QICA98C3wICAwMD3wIDA+EC4QIDAwQD4QIEA+MC4wIEAwUD4wIFA+UC5QIFAwYD5QIGA+cC5wIGAwcD5wIHA+kC6QIHAwgD6QIIA+sC6wIIAwkD6wIJA+0C7QIJAwoD7QIKA+8C7wIKAwsD7wILA/ECDAMNAw4DDAMOAw8DDAMPAxADDAMQAxEDDAMRAxIDDAMSAxMDDAMTAxQDDAMUAxUDDAMVAxYDDAMWAxcDDAMXAxgDDAMYAxkDDAMZAxoDDAMaAxsDDAMbAxwDDAMcAx0DDAMdAx4DDAMeAx8DDAMfAyADDAMgAyEDDAMhAyIDDAMiAyMDDAMjAyQDDAMkAw0DJQMmAycDJQMnAygDJQMoAykDJQMpAyoDJQMqAysDJQMrAywDJQMsAy0DJQMtAy4DJQMuAy8DJQMvAzADJQMwAzEDJQMxAzIDJQMyAzMDJQMzAzQDJQM0AzUDJQM1AzYDJQM2AzcDJQM3AzgDJQM4AzkDJQM5AzoDJQM6AzsDJQM7AzwDJQM8Az0DJQM9AyYDPgM/A0ADPgNAA0EDQQNAA0IDQQNCA0MDQwNCA0QDQwNEA0UDRQNEA0YDRQNGA0cDRwNGA0gDRwNIA0kDSQNIA0oDSQNKA0sDSwNKA0wDSwNMA00DTQNMA04DTQNOA08DTwNOA1ADTwNQA1EDUQNQA1IDUQNSA1MDUwNSA1QDUwNUA1UDVQNUA1YDVQNWA1cDVwNWA1gDVwNYA1kDWQNYA1oDWQNaA1sDWwNaA1wDWwNcA10DXQNcA14DXQNeA18DXwNeA2ADXwNgA2EDYQNgA2IDYQNiA2MDYwNiA2QDYwNkA2UDZQNkA2YDZQNmA2cDZwNmA2gDZwNoA2kDaQNoA2oDaQNqA2sDawNqA2wDawNsA20DbQNsA24DbQNuA28DPwNwA3EDPwNxA0ADQANxA3IDQANyA0IDQgNyA3MDQgNzA0QDRANzA3QDRAN0A0YDRgN0A3UDRgN1A0gDSAN1A3YDSAN2A0oDSgN2A3cDSgN3A0wDTAN3A3gDTAN4A04DTgN4A3kDTgN5A1ADUAN5A3oDUAN6A1IDUgN6A3sDUgN7A1QDVAN7A3wDVAN8A1YDVgN8A30DVgN9A1gDWAN9A34DWAN+A1oDWgN+A38DWgN/A1wDXAN/A4ADXAOAA14DXgOAA4EDXgOBA2ADYAOBA4IDYAOCA2IDYgOCA4MDYgODA2QDZAODA4QDZAOEA2YDZgOEA4UDZgOFA2gDaAOFA4YDaAOGA2oDagOGA4cDagOHA2wDbAOHA4gDbAOIA24DiQOKA4sDiQOLA4wDiQOMA40DiQONA44DiQOOA48DiQOPA5ADiQOQA5EDiQORA5IDiQOSA5MDiQOTA5QDiQOUA5UDiQOVA5YDiQOWA5cDiQOXA5gDiQOYA5kDiQOZA5oDiQOaA5sDiQObA5wDiQOcA50DiQOdA54DiQOeA58DiQOfA6ADiQOgA6EDiQOhA4oDogOjA6QDogOkA6UDogOlA6YDogOmA6cDogOnA6gDogOoA6kDogOpA6oDogOqA6sDogOrA6wDogOsA60DogOtA64DogOuA68DogOvA7ADogOwA7EDogOxA7IDogOyA7MDogOzA7QDogO0A7UDogO1A7YDogO2A7cDogO3A7gDogO4A7kDogO5A7oDogO6A6MDuwO8A70DuwO9A74DvgO9A78DvgO/A8ADwAO/A8EDwAPBA8IDwgPBA8MDwgPDA8QDxAPDA8UDxAPFA8YDxgPFA8cDxgPHA8gDyAPHA8kDyAPJA8oDygPJA8sDygPLA8wDzAPLA80DzAPNA84DzgPNA88DzgPPA9AD0APPA9ED0APRA9ID0gPRA9MD0gPTA9QD1APTA9UD1APVA9YD1gPVA9cD1gPXA9gD2APXA9kD2APZA9oD2gPZA9sD2gPbA9wD3APbA90D3APdA94D3gPdA98D3gPfA+AD4APfA+ED4APhA+ID4gPhA+MD4gPjA+QD5APjA+UD5APlA+YD5gPlA+cD5gPnA+gD6APnA+kD6APpA+oD6gPpA+sD6gPrA+wDvAPtA+4DvAPuA70DvQPuA+8DvQPvA78DvwPvA/ADvwPwA8EDwQPwA/EDwQPxA8MDwwPxA/IDwwPyA8UDxQPyA/MDxQPzA8cDxwPzA/QDxwP0A8kDyQP0A/UDyQP1A8sDywP1A/YDywP2A80DzQP2A/cDzQP3A88DzwP3A/gDzwP4A9ED0QP4A/kD0QP5A9MD0wP5A/oD0wP6A9UD1QP6A/sD1QP7A9cD1wP7A/wD1wP8A9kD2QP8A/0D2QP9A9sD2wP9A/4D2wP+A90D3QP+A/8D3QP/A98D3wP/AwAE3wMABOED4QMABAEE4QMBBOMD4wMBBAIE4wMCBOUD5QMCBAME5QMDBOcD5wMDBAQE5wMEBOkD6QMEBAUE6QMFBOsDBgQHBAgEBgQIBAkEBgQJBAoEBgQKBAsEBgQLBAwEBgQMBA0EBgQNBA4EBgQOBA8EBgQPBBAEBgQQBBEEBgQRBBIEBgQSBBMEBgQTBBQEBgQUBBUEBgQVBBYEBgQWBBcEBgQXBBgEBgQYBBkEBgQZBBoEBgQaBBsEBgQbBBwEBgQcBB0EBgQdBB4EBgQeBAcEHwQgBCEEHwQhBCIEHwQiBCMEHwQjBCQEHwQkBCUEHwQlBCYEHwQmBCcEHwQnBCgEHwQoBCkEHwQpBCoEHwQqBCsEHwQrBCwEHwQsBC0EHwQtBC4EHwQuBC8EHwQvBDAEHwQwBDEEHwQxBDIEHwQyBDMEHwQzBDQEHwQ0BDUEHwQ1BDYEHwQ2BDcEHwQ3BCAEOAQ5BDoEOAQ6BDsEPAQ9BDkEPAQ5BDgEPgQ/BD0EPgQ9BDwEQARBBD8EQAQ/BD4EQgRDBEEEQgRBBEAEOQREBEUEOQRFBDoEPQRGBEQEPQREBDkEPwRHBEYEPwRGBD0EQQRIBEcEQQRHBD8EQwRJBEgEQwRIBEEERARKBEsERARLBEUERgRMBEoERgRKBEQERwRNBEwERwRMBEYESAROBE0ESARNBEcESQRPBE4ESQROBEgESgRQBFEESgRRBEsETARSBFAETARQBEoETQRTBFIETQRSBEwETgRUBFMETgRTBE0ETwRVBFQETwRUBE4EUARWBFcEUARXBFEEUgRYBFYEUgRWBFAEUwRZBFgEUwRYBFIEVARaBFkEVARZBFMEVQRbBFoEVQRaBFQEVgRcBF0EVgRdBFcEWAReBFwEWARcBFYEWQRfBF4EWQReBFgEWgRgBF8EWgRfBFkEWwRhBGAEWwRgBFoEXARiBGMEXARjBF0EXgRkBGIEXgRiBFwEXwRlBGQEXwRkBF4EYARmBGUEYARlBF8EYQRnBGYEYQRmBGAEYgRoBGkEYgRpBGMEZARqBGgEZARoBGIEZQRrBGoEZQRqBGQEZgRsBGsEZgRrBGUEZwRtBGwEZwRsBGYEaARuBG8EaARvBGkEagRwBG4EagRuBGgEawRxBHAEawRwBGoEbARyBHEEbARxBGsEbQRzBHIEbQRyBGwEbgR0BHUEbgR1BG8EcAR2BHQEcAR0BG4EcQR3BHYEcQR2BHAEcgR4BHcEcgR3BHEEcwR5BHgEcwR4BHIEdAR6BHsEdAR7BHUEdgR8BHoEdgR6BHQEdwR9BHwEdwR8BHYEeAR+BH0EeAR9BHcEeQR/BH4EeQR+BHgEegSABIEEegSBBHsEfASCBIAEfASABHoEfQSDBIIEfQSCBHwEfgSEBIMEfgSDBH0EfwSFBIQEfwSEBH4EhgSHBIgEiQSGBIgEigSJBIgEiwSKBIgEhwSLBIgEjASNBI4EjwSMBI4EkASPBI4EkQSQBI4EjQSRBI4EkgSTBJQEkgSUBJUElgSXBJMElgSTBJIEmASZBJcEmASXBJYEmgSbBJkEmgSZBJgEnASdBJsEnASbBJoEkwSeBJ8EkwSfBJQElwSgBJ4ElwSeBJMEmQShBKAEmQSgBJcEmwSiBKEEmwShBJkEnQSjBKIEnQSiBJsEngSkBKUEngSlBJ8EoASmBKQEoASkBJ4EoQSnBKYEoQSmBKAEogSoBKcEogSnBKEEowSpBKgEowSoBKIEpASqBKsEpASrBKUEpgSsBKoEpgSqBKQEpwStBKwEpwSsBKYEqASuBK0EqAStBKcEqQSvBK4EqQSuBKgEqgSwBLEEqgSxBKsErASyBLAErASwBKoErQSzBLIErQSyBKwErgS0BLMErgSzBK0ErwS1BLQErwS0BK4EsAS2BLcEsAS3BLEEsgS4BLYEsgS2BLAEswS5BLgEswS4BLIEtAS6BLkEtAS5BLMEtQS7BLoEtQS6BLQEtgS8BL0EtgS9BLcEuAS+BLwEuAS8BLYEuQS/BL4EuQS+BLgEugTABL8EugS/BLkEuwTBBMAEuwTABLoEvATCBMMEvATDBL0EvgTEBMIEvgTCBLwEvwTFBMQEvwTEBL4EwATGBMUEwATFBL8EwQTHBMYEwQTGBMAEwgTIBMkEwgTJBMMExATKBMgExATIBMIExQTLBMoExQTKBMQExgTMBMsExgTLBMUExwTNBMwExwTMBMYEyATOBM8EyATPBMkEygTQBM4EygTOBMgEywTRBNAEywTQBMoEzATSBNEEzATRBMsEzQTTBNIEzQTSBMwEzgTUBNUEzgTVBM8E0ATWBNQE0ATUBM4E0QTXBNYE0QTWBNAE0gTYBNcE0gTXBNEE0wTZBNgE0wTYBNIE1ATaBNsE1ATbBNUE1gTcBNoE1gTaBNQE1wTdBNwE1wTcBNYE2ATeBN0E2ATdBNcE2QTfBN4E2QTeBNgE4AThBOIE4wTgBOIE5ATjBOIE5QTkBOIE4QTlBOIE5gTnBOgE6QTmBOgE6gTpBOgE6wTqBOgE5wTrBOgE"],"jug":[711,3066,"rAIAAAAAPJAAAwAAAABgA2AAAABjsAADAAB2EDYDYAALAV6wHwPNDHYQiwIAANMAOZASA80MAAC7AmAA/AFQsDoDmhl2ECkCAACSATCQIwOaGQAA/AFgALsCOrBQA2YmdhCSAQAAKQIjkDADZiYAAAsBYAA2Ax+wXgMzM3YQ0wAAAIsCEpA5AzMzAAAAAGAAYAMAsGMDAEB2EAAAAACsAgCQPAMAQAAA9f5gADYD4bBeA81MdhAt/wAAiwLukDkDzUwAAAT+YAC7AsawUAOZWXYQbv4AACkC3ZAwA5lZAABF/WAA/AGwsDoDZmZ2ENf9AACSAdCQIwNmZgAAyvxgAAsBorAfAzNzdhB1/QAA0wDHkBIDM3MAAKD8YAAAAJ2wAAMAgHYQVP0AAAAAxJAAAwCAAADK/GAA9f6isOEDzIx2EHX9AAAt/8eQ7gPMjAAARf1gAAT+sLDGA5mZdhDX/QAAbv7QkN0DmZkAAAT+YABF/cawsANmpnYQbv4AANf93ZDQA2amAAD1/mAAyvzhsKIDMrN2EC3/AAB1/e6QxwMyswAAAABgAKD8ALCdA/+/dhAAAAAAVP0AkMQD/78AAAsBYADK/B+wogPMzHYQ0wAAAHX9EpDHA8zMAAD8AWAARf06sLADmdl2EJIBAADX/SOQ0AOZ2QAAuwJgAAT+ULDGA2XmdhApAgAAbv4wkN0DZeYAADYDYAD1/l6w4QMy83YQiwIAAC3/OZDuAzLzAABgA2AAAABjsAAD//92EKwCAAAAADyQAAP//wAAqAM4AQAAfeoAAwAA1SJ6AzgBIQF36icDzQzVIvUCOAEmAmXqSgOaGdUiJgI4AfUCSuplA2Ym1SIhATgBegMn6ncDMzPVIgAAOAGoAwDqfQMAQNUi3/44AXoD2ep3A81M1SLa/TgB9QK26mUDmVnVIgv9OAEmApvqSgNmZtUihvw4ASEBieonAzNz1SJY/DgBAACD6gADAIDVIob8OAHf/onq2QPMjNUiC/04Adr9m+q2A5mZ1SLa/TgBC/226psDZqbVIt/+OAGG/NnqiQMys9UiAAA4AVj8AOqDA/+/1SIhATgBhvwn6okDzMzVIiYCOAEL/UrqmwOZ2dUi9QI4Adr9Zeq2A2Xm1SJ6AzgB3/536tkDMvPVIqgDOAEAAH3qAAP//9UiwAMUBAAAfwYAAwAA712RAxQEKQF5BicDzQzvXQkDFAQ0AmcGSwOaGe9dNAIUBAkDSwZnA2Ym710pARQEkQMnBnkDMzPvXQAAFATAAwAGfwMAQO9d1/4UBJED2QZ5A81M713M/RQECQO1BmcDmVnvXff8FAQ0ApkGSwNmZu9db/wUBCkBhwYnAzNz711A/BQEAACBBgADAIDvXW/8FATX/ocG2QPMjO9d9/wUBMz9mQa1A5mZ713M/RQE9/y1BpkDZqbvXdf+FARv/NkGhwMys+9dAAAUBED8AAaBA/+/710pARQEb/wnBocDzMzvXTQCFAT3/EsGmQOZ2e9dCQMUBMz9Zwa1A2Xm712RAxQE1/55BtkDMvPvXcADFAQAAH8GAAP//+9dhAMABgAAdy4AAwAA7YVYAwAGFgFxLiUDzQzthdgCAAYRAmAuRgOaGe2FEQIABtgCRi5gA2Ym7YUWAQAGWAMlLnEDMzPthQAAAAaEAwAudwMAQO2F6v4ABlgD2y5xA81M7YXv/QAG2AK6LmADmVnthSj9AAYRAqAuRgNmZu2FqPwABhYBjy4lAzNz7YV8/AAGAACJLgADAIDthaj8AAbq/o8u2wPMjO2FKP0ABu/9oC66A5mZ7YXv/QAGKP26LqADZqbther+AAao/NsujwMys+2FAAAABnz8AC6JA/+/7YUWAQAGqPwlLo8DzMzthRECAAYo/UYuoAOZ2e2F2AIABu/9YC66A2Xm7YVYAwAG6v5xLtsDMvPthYQDAAYAAHcuAAP//+2FoAI4BwAAUWIAAwAAHKV/AjgH0ABNYhkDzQwcpSACOAeLAUFiLwOaGRyliwE4ByACL2JBA2YmHKXQADgHfwIZYk0DMzMcpQAAOAegAgBiUQMAQBylMP84B38C52JNA81MHKV1/jgHIALRYkEDmVkcpeD9OAeLAb9iLwNmZhylgf04B9AAs2IZAzNzHKVg/TgHAACvYgADAIAcpYH9OAcw/7Ni5wPMjByl4P04B3X+v2LRA5mZHKV1/jgH4P3RYr8DZqYcpTD/OAeB/ediswMysxylAAA4B2D9AGKvA/+/HKXQADgHgf0ZYrMDzMwcpYsBOAfg/S9ivwOZ2RylIAI4B3X+QWLRA2XmHKV/AjgHMP9NYucDMvMcpaACOAcAAFFiAAP//xylvAGYBwAAZ0oAAwAAErmmAZgHiQBiSiADzQwSuWcBmAcFAVRKPQOaGRK5BQGYB2cBPUpUA2YmErmJAJgHpgEgSmIDMzMSuQAAmAe8AQBKZwMAQBK5d/+YB6YB4EpiA81MErn7/pgHZwHDSlQDmVkSuZn+mAcFAaxKPQNmZhK5Wv6YB4kAnkogAzNzErlE/pgHAACZSgADAIASuVr+mAd3/55K4APMjBK5mf6YB/v+rErDA5mZErn7/pgHmf7DSqwDZqYSuXf/mAda/uBKngMysxK5AACYB0T+AEqZA/+/ErmJAJgHWv4gSp4DzMwSuQUBmAeZ/j1KrAOZ2RK5ZwGYB/v+VErDA2XmErmmAZgHd/9iSuADMvMSubwBmAcAAGdKAAP//xK5vAGsCAAAaroAAwAAWM+mAawIiQBluiEDzQxYz2cBrAgFAVa6PgOaGVjPBQGsCGcBPrpWA2YmWM+JAKwIpgEhumUDMzNYzwAArAi8AQC6agMAQFjPd/+sCKYB37plA81MWM/7/qwIZwHCulYDmVlYz5n+rAgFAaq6PgNmZljPWv6sCIkAm7ohAzNzWM9E/qwIAACWugADAIBYz1r+rAh3/5u63wPMjFjPmf6sCPv+qrrCA5mZWM/7/qwImf7CuqoDZqZYz3f/rAha/t+6mwMys1jPAACsCET+ALqWA/+/WM+JAKwIWv4hupsDzMxYzwUBrAiZ/j66qgOZ2VjPZwGsCPv+VrrCA2XmWM+mAawId/9lut8DMvNYz7wBrAgAAGq6AAP//1jPTAL0CAAAc8oAAwAAVdwvAvQItgBtyiQDzQxV3NwB9AhaAV3KRAOaGVXcWgH0CNwBRMpdA2YmVdy2APQILwIkym0DMzNV3AAA9AhMAgDKcwMAQFXcSv/0CC8C3MptA81MVdym/vQI3AG8yl0DmVlV3CT+9AhaAaPKRANmZlXc0f30CLYAk8okAzNzVdy0/fQIAACNygADAIBV3NH99AhK/5PK3APMjFXcJP70CKb+o8q8A5mZVdym/vQIJP68yqMDZqZV3Er/9AjR/dzKkwMys1XcAAD0CLT9AMqNA/+/Vdy2APQI0f0kypMDzMxV3FoB9Agk/kTKowOZ2VXc3AH0CKb+Xcq8A2XmVdwvAvQISv9tytwDMvNV3EwC9AgAAHPKAAP//1XcNAJ4CQAAVl4AAwAAKecYAngJrgBSXhsDzQwp58gBeAlMAUVeMgOaGSnnTAF4CcgBMl5FA2YmKeeuAHgJGAIbXlIDMzMp5wAAeAk0AgBeVgMAQCnnUv94CRgC5V5SA81MKee0/ngJyAHOXkUDmVkp5zj+eAlMAbteMgNmZinn6P14Ca4Arl4bAzNzKefM/XgJAACqXgADAIAp5+j9eAlS/65e5QPMjCnnOP54CbT+u17OA5mZKee0/ngJOP7OXrsDZqYp51L/eAno/eVergMysynnAAB4Ccz9AF6qA/+/KeeuAHgJ6P0bXq4DzMwp50wBeAk4/jJeuwOZ2SnnyAF4CbT+RV7OA2XmKecYAngJUv9SXuUDMvMp5zQCeAkAAFZeAAP//ynnmAF4CQAAu2sAAwAAv/OEAXgJfgC+a+sDzQy/80oBeAnwAMhr1wOaGb/z8AB4CUoB12vIA2Ymv/N+AHgJhAHra74DMzO/8wAAeAmYAQBruwMAQL/zgv94CYQBFWu+A81Mv/MQ/3gJSgEpa8gDmVm/87b+eAnwADhr1wNmZr/zfP54CX4AQmvrAzNzv/No/ngJAABFawADAIC/83z+eAmC/0JrFQPMjL/ztv54CRD/OGspA5mZv/MQ/3gJtv4pazgDZqa/84L/eAl8/hVrQgMys7/zAAB4CWj+AGtFA/+/v/N+AHgJfP7ra0IDzMy/8/AAeAm2/tdrOAOZ2b/zSgF4CRD/yGspA2Xmv/OEAXgJgv++axUDMvO/85gBeAkAALtrAAP//7/zaAHoCAAAiCgAAwAA//9WAegIbwCNKNsDzQz//yMB6AjUAJ8ouQOaGf//1ADoCCMBuSifA2Ym//9vAOgIVgHbKI0DMzP//wAA6AhoAQAoiAMAQP//kf/oCFYBJSiNA81M//8s/+gIIwFHKJ8DmVn//93+6AjUAGEouQNmZv//qv7oCG8AcyjbAzNz//+Y/ugIAAB4KAADAID//6r+6AiR/3MoJQPMjP//3f7oCCz/YShHA5mZ//8s/+gI3f5HKGEDZqb//5H/6Aiq/iUocwMys///AADoCJj+ACh4A/+///9vAOgIqv7bKHMDzMz//9QA6Ajd/rkoYQOZ2f//IwHoCCz/nyhHA2Xm//9WAegIkf+NKCUDMvP//2gB6AgAAIgoAAP/////AAAAAAAAAIEAAwCAAICLAgAALf8AgQADffmGWKwCAAAAAACBAAO9/wCAiwIAANMAAIEAA335eacpAgAAkgEAgQADWOcVy5IBAAApAgCBAAMVy1jn0wAAAIsCAIEAA3mnffkAAAAArAIAgQADAIC9/y3/AACLAgCBAAOGWH35bv4AACkCAIEAA+o0WOfX/QAAkgEAgQADpxgVy3X9AADTAACBAAOCBnmnVP0AAAAAAIEAA0IAAIB1/QAALf8AgQADggaGWNf9AABu/gCBAAOnGOo0bv4AANf9AIEAA+o0pxgt/wAAdf0AgQADhliCBgAAAABU/QCBAAMAgEIA0wAAAHX9AIEAA3mnggaSAQAA1/0AgQADFcunGCkCAABu/gCBAANY5+o0AADoCAAAAH8AAwCAAIBoAegIAAAAfwADvf8AgFYB6AiR/wB/AAN9+YZYIwHoCCz/AH8AA1jn6jTUAOgI3f4AfwADFcunGG8A6Aiq/gB/AAN5p4IGAADoCJj+AH8AAwCAQgCR/+gIqv4AfwADhliCBiz/6Ajd/gB/AAPqNKcY3f7oCCz/AH8AA6cY6jSq/ugIkf8AfwADggaGWJj+6AgAAAB/AANCAACAqv7oCG8AAH8AA4IGeafd/ugI1AAAfwADpxgVyyz/6AgjAQB/AAPqNFjnkf/oCFYBAH8AA4ZYffkAAOgIaAEAfwADAIC9/28A6AhWAQB/AAN5p3351ADoCCMBAH8AAxXLWOcjAegI1AAAfwADWOcVy1YB6AhvAAB/AAN9+XmnyAEMCQAAfvMABQAAAADUAYQJAABWowAFAADMObgBhAmgAFGjHQU5Dsw5rAEMCZwAd/MrBTkOAABnAYQJLQFCozcFchzMOV0BDAklAWHzUQVyHAAA6gCECZUBK6NLBasqzDnkAAwJiwE/820FqyoAAFEAhAnNAQ+jVQXjOMw5TwAMCcEBFvN8BeM4AACv/4QJzQHxo1UFHEfMObH/DAnBAerzfAUcRwAAFv+ECZUB1aNLBVVVzDkc/wwJiwHB820FVVUAAJn+hAktAb6jNwWOY8w5o/4MCSUBn/NRBY5jAABI/oQJoACvox0Fx3HMOVT+DAmcAInzKwXHcQAALP6ECQAAqqMABQCAzDk4/gwJAACC8wAFAIAAAEj+hAlg/6+j4wU4jsw5VP4MCWT/ifPVBTiOAACZ/oQJ0/6+o8kFcZzMOaP+DAnb/p/zrwVxnAAAFv+ECWv+1aO1BaqqzDkc/wwJdf7B85MFqqoAAK//hAkz/vGjqwXjuMw5sf8MCT/+6vOEBeO4AABRAIQJM/4Po6sFHMfMOU8ADAk//hbzhAUcxwAA6gCECWv+K6O1BVTVzDnkAAwJdf4/85MFVNUAAGcBhAnT/kKjyQWN48w5XQEMCdv+YfOvBY3jAAC4AYQJYP9Ro+MFxvHMOawBDAlk/3fz1QXG8QAA1AGECQAAVqMABf//zDnIAQwJAAB+8wAF//8AADQCkAkAAGOwAAUAACloEgKQCcEAXbAiBTkOKWiwAZAJawFMsEAFchwpaBoBkAnoATGwVgWrKiloYgCQCSsCEbBhBeM4KWie/5AJKwLvsGEFHEcpaOb+kAnoAc+wVgVVVSloUP6QCWsBtLBABY5jKWju/ZAJwQCjsCIFx3EpaMz9kAkAAJ2wAAUAgClo7v2QCT//o7DeBTiOKWhQ/pAJlf60sMAFcZwpaOb+kAkY/s+wqgWqqilonv+QCdX977CfBeO4KWhiAJAJ1f0RsJ8FHMcpaBoBkAkY/jGwqgVU1SlosAGQCZX+TLDABY3jKWgSApAJP/9dsN4FxvEpaDQCkAkAAGOwAAX//yloNAJECgAAaEkABQAAbb4SAkQKwQBiSSMFOQ5tvrABRAprAU9JQwVyHG2+GgFECugBNElaBasqbb5iAEQKKwISSWYF4zhtvp7/RAorAu5JZgUcR22+5v5ECugBzElaBVVVbb5Q/kQKawGxSUMFjmNtvu79RArBAJ5JIwXHcW2+zP1ECgAAmEkABQCAbb7u/UQKP/+eSd0FOI5tvlD+RAqV/rFJvQVxnG2+5v5EChj+zEmmBaqqbb6e/0QK1f3uSZoF47htvmIARArV/RJJmgUcx22+GgFEChj+NEmmBVTVbb6wAUQKlf5PSb0FjeNtvhICRAo//2JJ3QXG8W2+NAJECgAAaEkABf//bb6wAWgKAAAhewAFAAD//5YBaAqUAB97CwU5Dv//SwFoChYBGnsVBXIc///YAGgKdgERex0Fqyr//0sAaAqpAQZ7IQXjOP//tf9oCqkB+nshBRxH//8o/2gKdgHvex0FVVX//7X+aAoWAeZ7FQWOY///av5oCpQA4XsLBcdx//9Q/mgKAADfewAFAID//2r+aAps/+F79QU4jv//tf5oCur+5nvrBXGc//8o/2gKiv7ve+MFqqr//7X/aApX/vp73wXjuP//SwBoClf+BnvfBRzH///YAGgKiv4Re+MFVNX//0sBaArq/hp76wWN4///lgFoCmz/H3v1Bcbx//+wAWgKAAAhewAF/////wAADAkAAACBAAUAgACArAEMCWT/AIEABQn4T1TIAQwJAAAAgQAFvf8AgKwBDAmcAACBAAUJ+LCrXQEMCSUBAIEABdvhHNLkAAwJiwEAgQAF3r+g7k8ADAnBAQCBAAUuls39sf8MCcEBAIEABdFpzf0c/wwJiwEAgQAFIUCg7qP+DAklAQCBAAUkHhzSVP4MCZwAAIEABfYHsKs4/gwJAAAAgQAFQgAAgFT+DAlk/wCBAAX2B09Uo/4MCdv+AIEABSQe4y0c/wwJdf4AgQAFIUBfEbH/DAk//gCBAAXRaTICTwAMCT/+AIEABS6WMgLkAAwJdf4AgQAF3r9fEV0BDAnb/gCBAAXb4eMtAABoCgAAAH8ABQCAAICwAWgKAAAAfwAFvf8AgJYBaAps/wB/AAUJ+E9USwFoCur+AH8ABdvh4y3YAGgKiv4AfwAF3r9fEUsAaApX/gB/AAUuljICtf9oClf+AH8ABdFpMgIo/2gKiv4AfwAFIUBfEbX+aArq/gB/AAUkHuMtav5oCmz/AH8ABfYHT1RQ/mgKAAAAfwAFQgAAgGr+aAqUAAB/AAX2B7Crtf5oChYBAH8ABSQeHNIo/2gKdgEAfwAFIUCg7rX/aAqpAQB/AAXRac39SwBoCqkBAH8ABS6Wzf3YAGgKdgEAfwAF3r+g7ksBaAoWAQB/AAXb4RzSlgFoCpQAAH8ABQn4sKtsAFAKAABhrgAGAAAAAPAA7AoAAH3sAAYAAHiq0ADsCngAbew/BlUVeKpeAFAKNgBUrjAGVRUAAHgA7ArQAD/sbQarKniqNgBQCl4AMK5UBqsqAAAAAOwK8AAA7H0GAEB4qgAAUApsAACuYQYAQAAAiP/sCtAAwextBlVVeKrK/1AKXgDQrlQGVVUAADD/7Ap4AJPsPwaqaniqov9QCjYArK4wBqpqAAAQ/+wKAACD7AAGAIB4qpT/UAoAAJ+uAAYAgAAAMP/sCoj/k+zBBlWVeKqi/1AKyv+srtAGVZUAAIj/7Aow/8Hskwaqqniqyv9QCqL/0K6sBqqqAAAAAOwKEP8A7IMG/794qgAAUAqU/wCunwb/vwAAeADsCjD/P+yTBlTVeKo2AFAKov8wrqwGVNUAANAA7AqI/23swQaq6niqXgBQCsr/VK7QBqrqAADwAOwKAAB97AAG//94qmwAUAoAAGGuAAb//wAAzABMCwAAdy0ABgAA//+xAEwLZgBnLTsGVRX//2YATAuxADstZwarKv//AABMC8wAAC13BgBA//+a/0wLsQDFLWcGVVX//0//TAtmAJktOwaqav//NP9MCwAAiS0ABgCA//9P/0wLmv+ZLcUGVZX//5r/TAtP/8UtmQaqqv//AABMCzT/AC2JBv+///9mAEwLT/87LZkGVNX//7EATAua/2ctxQaq6v//zABMCwAAdy0ABv////8AAFAKAAAAgQAGAIAAgF4AUArK/wCBAAag7iFAbABQCgAAAIEABr3/AIBeAFAKNgAAgQAGoO7evzYAUApeAACBAAbev6DuAABQCmwAAIEABgCAvf/K/1AKXgAAgQAGIUCg7qL/UAo2AACBAAZfEd6/lP9QCgAAAIEABkIAAICi/1AKyv8AgQAGXxEhQMr/UAqi/wCBAAYhQF8RAABQCpT/AIEABgCAQgA2AFAKov8AgQAG3r9fEQAATAsAAAB/AAYAgACAzABMCwAAAH8ABr3/AICxAEwLmv8AfwAGoO4hQGYATAtP/wB/AAbev18RAABMCzT/AH8ABgCAQgCa/0wLT/8AfwAGIUBfEU//TAua/wB/AAZfESFANP9MCwAAAH8ABkIAAIBP/0wLZgAAfwAGXxHev5r/TAuxAAB/AAYhQKDuAABMC8wAAH8ABgCAvf9mAEwLsQAAfwAG3r+g7rEATAtmAAB/AAag7t6/zANMAgAAf/0ABAAAAADYAyAEAAB/AQAEAABapqgDIAQwAXkBJwTNDFqmnANMAiwBef0nBM0MAAAcAyAEQgJnAUsEmhlaphIDTAI7Amf9SwSaGQAAQgIgBBwDSwFnBGYmWqY7AkwCEgNL/WcEZiYAADABIASoAycBeQQzM1qmLAFMApwDJ/15BDMzAAAAACAE2AMAAX8EAEBapgAATALMAwD9fwQAQAAA0P4gBKgD2QF5BM1MWqbU/kwCnAPZ/XkEzUwAAL79IAQcA7UBZwSZWVqmxf1MAhIDtf1nBJlZAADk/CAEQgKZAUsEZmZapu78TAI7Apn9SwRmZgAAWPwgBDABhwEnBDNzWqZk/EwCLAGH/ScEM3MAACj8IAQAAIEBAAQAgFqmNPxMAgAAgf0ABACAAABY/CAE0P6HAdkEzIxapmT8TALU/of92QTMjAAA5PwgBL79mQG1BJmZWqbu/EwCxf2Z/bUEmZkAAL79IATk/LUBmQRmplqmxf1MAu78tf2ZBGamAADQ/iAEWPzZAYcEMrNaptT+TAJk/Nn9hwQyswAAAAAgBCj8AAGBBP+/WqYAAEwCNPwA/YEE/78AADABIARY/CcBhwTMzFqmLAFMAmT8J/2HBMzMAABCAiAE5PxLAZkEmdlapjsCTALu/Ev9mQSZ2QAAHAMgBL79ZwG1BGXmWqYSA0wCxf1n/bUEZeYAAKgDIATQ/nkB2QQy81qmnANMAtT+ef3ZBDLzAADYAyAEAAB/AQAE//9apswDTAIAAH/9AAT//wAAzAMcBQAAfwYABAAA//+cAxwFLAF5BicEzQz//xIDHAU7AmcGSwSaGf//OwIcBRIDSwZnBGYm//8sARwFnAMnBnkEMzP//wAAHAXMAwAGfwQAQP//1P4cBZwD2QZ5BM1M///F/RwFEgO1BmcEmVn//+78HAU7ApkGSwRmZv//ZPwcBSwBhwYnBDNz//80/BwFAACBBgAEAID//2T8HAXU/ocG2QTMjP//7vwcBcX9mQa1BJmZ///F/RwF7vy1BpkEZqb//9T+HAVk/NkGhwQys///AAAcBTT8AAaBBP+///8sARwFZPwnBocEzMz//zsCHAXu/EsGmQSZ2f//EgMcBcX9Zwa1BGXm//+cAxwF1P55BtkEMvP//8wDHAUAAH8GAAT/////AABMAgAAAIEABACAAICcA0wC1P4AgQAEffmGWMwDTAIAAACBAAS9/wCAnANMAiwBAIEABH35eacSA0wCOwIAgQAEWOcVyzsCTAISAwCBAAQVy1jnLAFMApwDAIEABHmnffkAAEwCzAMAgQAEAIC9/9T+TAKcAwCBAASGWH35xf1MAhIDAIEABOo0WOfu/EwCOwIAgQAEpxgVy2T8TAIsAQCBAASCBnmnNPxMAgAAAIEABEIAAIBk/EwC1P4AgQAEggaGWO78TALF/QCBAASnGOo0xf1MAu78AIEABOo0pxjU/kwCZPwAgQAEhliCBgAATAI0/ACBAAQAgEIALAFMAmT8AIEABHmnggY7AkwC7vwAgQAEFcunGBIDTALF/QCBAARY5+o0AAAcBQAAAH8ABACAAIDMAxwFAAAAfwAEvf8AgJwDHAXU/gB/AAR9+YZYEgMcBcX9AH8ABFjn6jQ7AhwF7vwAfwAEFcunGCwBHAVk/AB/AAR5p4IGAAAcBTT8AH8ABACAQgDU/hwFZPwAfwAEhliCBsX9HAXu/AB/AATqNKcY7vwcBcX9AH8ABKcY6jRk/BwF1P4AfwAEggaGWDT8HAUAAAB/AARCAACAZPwcBSwBAH8ABIIGeafu/BwFOwIAfwAEpxgVy8X9HAUSAwB/AATqNFjn1P4cBZwDAH8ABIZYffkAABwFzAMAfwAEAIC9/ywBHAWcAwB/AAR5p335OwIcBRIDAH8ABBXLWOcSAxwFOwIAfwAEWOcVy5wDHAUsAQB/AAR9+Xmn5AKhCC0AJwKHADMzAADWArkJLQApBIgAMzOiFAQDvQlsAH4NAAAAAKIUEgOjCGwAfwYAAAAAAACbAp0IRQCZ+7UAZmYAAI0CsQlFAJv2tABmZqIUmwKdCJMAmftLAJmZAACNArEJkwCb9kwAmZmiFOQCoQirACcCeQDMzAAA1gK5CasAKQR4AMzMohQSA6MIbAB/BgAA//8AAAQDvQlsAH4NAAD//6IUrQLHCi0AKQmIADMzrijaAtAKbAB8GgAAAACuKGUCuApFAJzrtABmZq4oZQK4CpMAnOtMAJmZriitAscKqwApCXgAzMyuKNoC0ApsAHwaAAD//64oagLACy0AKA6IADMzmDuVAs4LbAB4KQAAAACYOyQCqAtFAKDftABmZpg7JAKoC5MAoN9MAJmZmDtqAsALqwAoDngAzMyYO5UCzgtsAHgpAAD//5g7DwKbDC0AJhOIADMz6kw4Aq8MbABxOgAAAADqTM0BegxFAKbStABmZupMzQF6DJMAptJMAJmZ6kwPApsMqwAmE3gAzMzqTDgCrwxsAHE6AAD//+pMoAFQDS0AIxuJADMzVVzFAWsNbABlTQAAAABVXGUBIw1FALDDswBmZlVcZQEjDZMAsMNNAJmZVVygAVANqwAjG3cAzMxVXMUBaw1sAGVNAAD//1VcIAHXDS0AHCOJADMzwGk9AfoNbABQYwAAAADAafIAng1FAMGysgBmZsBp8gCeDZMAwbJOAJmZwGkgAdcNqwAcI3cAzMzAaT0B+g1sAFBjAAD//8BplAAsDi0AESuKADMzaXWlAFYObAAudwAAAABpdXkA5w1FANyjsQBmZml1eQDnDZMA3KNPAJmZaXWUACwOqwARK3YAzMxpdaUAVg5sAC53AAD//2l1AABIDi0AAC+KADMzAIAAAHYObAAAfwAAAAAAgAAA/w1FAACdsQBmZgCAAAD/DZMAAJ1PAJmZAIAAAEgOqwAAL3YAzMwAgAAAdg5sAAB/AAD//wCAbP8sDi0A7yuKADMzlopb/1YObADSdwAAAACWiof/5w1FACSjsQBmZpaKh//nDZMAJKNPAJmZlops/ywOqwDvK3YAzMyWilv/Vg5sANJ3AAD//5aK4P7XDS0A5COJADMzP5bD/voNbACwYwAAAAA/lg7/ng1FAD+ysgBmZj+WDv+eDZMAP7JOAJmZP5bg/tcNqwDkI3cAzMw/lsP++g1sALBjAAD//z+WYP5QDS0A3RuJADMzqqM7/msNbACbTQAAAACqo5v+Iw1FAFDDswBmZqqjm/4jDZMAUMNNAJmZqqNg/lANqwDdG3cAzMyqozv+aw1sAJtNAAD//6qj8f2bDC0A2hOIADMzFbPI/a8MbACPOgAAAAAVszP+egxFAFrStABmZhWzM/56DJMAWtJMAJmZFbPx/ZsMqwDaE3gAzMwVs8j9rwxsAI86AAD//xWzlv3ACy0A2A6IADMzZ8Rr/c4LbACIKQAAAABnxNz9qAtFAGDftABmZmfE3P2oC5MAYN9MAJmZZ8SW/cALqwDYDngAzMxnxGv9zgtsAIgpAAD//2fEU/3HCi0A1wmIADMzUdcm/dAKbACEGgAAAABR15v9uApFAGTrtABmZlHXm/24CpMAZOtMAJmZUddT/ccKqwDXCXgAzMxR1yb90ApsAIQaAAD//1HXKv25CS0A1wSIADMzXev8/L0JbACCDQAAAABd63P9sQlFAGX2tABmZl3rc/2xCZMAZfZMAJmZXesq/bkJqwDXBHgAzMxd6/z8vQlsAIINAAD//13rHP2hCC0A2QKHADMz///u/KMIbACBBgAAAAD//2X9nQhFAGf7tQBmZv//Zf2dCJMAZ/tLAJmZ//8c/aEIqwDZAnkAzMz//+78owhsAIEGAAD/////EgOjCGwABoEAAL3/AIDkAqEIqwAGgQAAeaeCBtACoAhsAAaBAAAAgACA5AKhCC0ABoEAAHmnffmbAp0IRQAGgQAApxgVy5sCnQiTAAaBAACnGOo0HP2hCKsA+oEAAHmnggbu/KMIbAD6gQAAvf8AgDD9oAhsAPqBAAAAgACAZf2dCJMA+oEAAKcY6jRl/Z0IRQD6gQAApxgVyxz9oQgtAPqBAAB5p335AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEAEQAQABIAEQASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABgAFwAYABkAGQAYABoAGQAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeACAAHwAgACEAIQAgACIAIQAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACgAJwAoACkAAQAqACsAAQArAAIAAgArACwAAgAsAAQABAAsAC0ABAAtAAYABgAtAC4ABgAuAAgACAAuAC8ACAAvAAoACgAvADAACgAwAAwADAAwADEADAAxAA4ADgAxADIADgAyABAAEAAyADMAEAAzABIAEgAzADQAEgA0ABQAFAA0ADUAFAA1ABYAFgA1ADYAFgA2ABgAGAA2ADcAGAA3ABoAGgA3ADgAGgA4ABwAHAA4ADkAHAA5AB4AHgA5ADoAHgA6ACAAIAA6ADsAIAA7ACIAIgA7ADwAIgA8ACQAJAA8AD0AJAA9ACYAJgA9AD4AJgA+ACgAKgA/AEAAKgBAACsAKwBAAEEAKwBBACwALABBAEIALABCAC0ALQBCAEMALQBDAC4ALgBDAEQALgBEAC8ALwBEAEUALwBFADAAMABFAEYAMABGADEAMQBGAEcAMQBHADIAMgBHAEgAMgBIADMAMwBIAEkAMwBJADQANABJAEoANABKADUANQBKAEsANQBLADYANgBLAEwANgBMADcANwBMAE0ANwBNADgAOABNAE4AOABOADkAOQBOAE8AOQBPADoAOgBPAFAAOgBQADsAOwBQAFEAOwBRADwAPABRAFIAPABSAD0APQBSAFMAPQBTAD4APwBUAFUAPwBVAEAAQABVAFYAQABWAEEAQQBWAFcAQQBXAEIAQgBXAFgAQgBYAEMAQwBYAFkAQwBZAEQARABZAFoARABaAEUARQBaAFsARQBbAEYARgBbAFwARgBcAEcARwBcAF0ARwBdAEgASABdAF4ASABeAEkASQBeAF8ASQBfAEoASgBfAGAASgBgAEsASwBgAGEASwBhAEwATABhAGIATABiAE0ATQBiAGMATQBjAE4ATgBjAGQATgBkAE8ATwBkAGUATwBlAFAAUABlAGYAUABmAFEAUQBmAGcAUQBnAFIAUgBnAGgAUgBoAFMAVABpAGoAVABqAFUAVQBqAGsAVQBrAFYAVgBrAGwAVgBsAFcAVwBsAG0AVwBtAFgAWABtAG4AWABuAFkAWQBuAG8AWQBvAFoAWgBvAHAAWgBwAFsAWwBwAHEAWwBxAFwAXABxAHIAXAByAF0AXQByAHMAXQBzAF4AXgBzAHQAXgB0AF8AXwB0AHUAXwB1AGAAYAB1AHYAYAB2AGEAYQB2AHcAYQB3AGIAYgB3AHgAYgB4AGMAYwB4AHkAYwB5AGQAZAB5AHoAZAB6AGUAZQB6AHsAZQB7AGYAZgB7AHwAZgB8AGcAZwB8AH0AZwB9AGgAaQB+AH8AaQB/AGoAagB/AIAAagCAAGsAawCAAIEAawCBAGwAbACBAIIAbACCAG0AbQCCAIMAbQCDAG4AbgCDAIQAbgCEAG8AbwCEAIUAbwCFAHAAcACFAIYAcACGAHEAcQCGAIcAcQCHAHIAcgCHAIgAcgCIAHMAcwCIAIkAcwCJAHQAdACJAIoAdACKAHUAdQCKAIsAdQCLAHYAdgCLAIwAdgCMAHcAdwCMAI0AdwCNAHgAeACNAI4AeACOAHkAeQCOAI8AeQCPAHoAegCPAJAAegCQAHsAewCQAJEAewCRAHwAfACRAJIAfACSAH0AfgCTAJQAfgCUAH8AfwCUAJUAfwCVAIAAgACVAJYAgACWAIEAgQCWAJcAgQCXAIIAggCXAJgAggCYAIMAgwCYAJkAgwCZAIQAhACZAJoAhACaAIUAhQCaAJsAhQCbAIYAhgCbAJwAhgCcAIcAhwCcAJ0AhwCdAIgAiACdAJ4AiACeAIkAiQCeAJ8AiQCfAIoAigCfAKAAigCgAIsAiwCgAKEAiwChAIwAjAChAKIAjACiAI0AjQCiAKMAjQCjAI4AjgCjAKQAjgCkAI8AjwCkAKUAjwClAJAAkAClAKYAkACmAJEAkQCmAKcAkQCnAJIAkwCoAKkAkwCpAJQAlACpAKoAlACqAJUAlQCqAKsAlQCrAJYAlgCrAKwAlgCsAJcAlwCsAK0AlwCtAJgAmACtAK4AmACuAJkAmQCuAK8AmQCvAJoAmgCvALAAmgCwAJsAmwCwALEAmwCxAJwAnACxALIAnACyAJ0AnQCyALMAnQCzAJ4AngCzALQAngC0AJ8AnwC0ALUAnwC1AKAAoAC1ALYAoAC2AKEAoQC2ALcAoQC3AKIAogC3ALgAogC4AKMAowC4ALkAowC5AKQApAC5ALoApAC6AKUApQC6ALsApQC7AKYApgC7ALwApgC8AKcAqAC9AL4AqAC+AKkAqQC+AL8AqQC/AKoAqgC/AMAAqgDAAKsAqwDAAMEAqwDBAKwArADBAMIArADCAK0ArQDCAMMArQDDAK4ArgDDAMQArgDEAK8ArwDEAMUArwDFALAAsADFAMYAsADGALEAsQDGAMcAsQDHALIAsgDHAMgAsgDIALMAswDIAMkAswDJALQAtADJAMoAtADKALUAtQDKAMsAtQDLALYAtgDLAMwAtgDMALcAtwDMAM0AtwDNALgAuADNAM4AuADOALkAuQDOAM8AuQDPALoAugDPANAAugDQALsAuwDQANEAuwDRALwAvQDSANMAvQDTAL4AvgDTANQAvgDUAL8AvwDUANUAvwDVAMAAwADVANYAwADWAMEAwQDWANcAwQDXAMIAwgDXANgAwgDYAMMAwwDYANkAwwDZAMQAxADZANoAxADaAMUAxQDaANsAxQDbAMYAxgDbANwAxgDcAMcAxwDcAN0AxwDdAMgAyADdAN4AyADeAMkAyQDeAN8AyQDfAMoAygDfAOAAygDgAMsAywDgAOEAywDhAMwAzADhAOIAzADiAM0AzQDiAOMAzQDjAM4AzgDjAOQAzgDkAM8AzwDkAOUAzwDlANAA0ADlAOYA0ADmANEA0gDnAOgA0gDoANMA0wDoAOkA0wDpANQA1ADpAOoA1ADqANUA1QDqAOsA1QDrANYA1gDrAOwA1gDsANcA1wDsAO0A1wDtANgA2ADtAO4A2ADuANkA2QDuAO8A2QDvANoA2gDvAPAA2gDwANsA2wDwAPEA2wDxANwA3ADxAPIA3ADyAN0A3QDyAPMA3QDzAN4A3gDzAPQA3gD0AN8A3wD0APUA3wD1AOAA4AD1APYA4AD2AOEA4QD2APcA4QD3AOIA4gD3APgA4gD4AOMA4wD4APkA4wD5AOQA5AD5APoA5AD6AOUA5QD6APsA5QD7AOYA/AD9AP4A/AD+AP8A/AD/AAAB/AAAAQEB/AABAQIB/AACAQMB/AADAQQB/AAEAQUB/AAFAQYB/AAGAQcB/AAHAQgB/AAIAQkB/AAJAQoB/AAKAQsB/AALAQwB/AAMAQ0B/AANAQ4B/AAOAQ8B/AAPARAB/AAQAf0AEQESARMBEQETARQBEQEUARUBEQEVARYBEQEWARcBEQEXARgBEQEYARkBEQEZARoBEQEaARsBEQEbARwBEQEcAR0BEQEdAR4BEQEeAR8BEQEfASABEQEgASEBEQEhASIBEQEiASMBEQEjASQBEQEkASUBEQElARIBJgEnASgBJgEoASkBKQEoASoBKQEqASsBKwEqASwBKwEsAS0BLQEsAS4BLQEuAS8BLwEuATABLwEwATEBMQEwATIBMQEyATMBMwEyATQBMwE0ATUBNQE0ATYBNQE2ATcBNwE2ATgBNwE4ATkBOQE4AToBOQE6ATsBOwE6ATwBOwE8AT0BPQE8AT4BPQE+AT8BPwE+AUABPwFAAUEBQQFAAUIBQQFCAUMBQwFCAUQBQwFEAUUBRQFEAUYBRQFGAUcBRwFGAUgBRwFIAUkBSQFIAUoBSQFKAUsBJwFMAU0BJwFNASgBKAFNAU4BKAFOASoBKgFOAU8BKgFPASwBLAFPAVABLAFQAS4BLgFQAVEBLgFRATABMAFRAVIBMAFSATIBMgFSAVMBMgFTATQBNAFTAVQBNAFUATYBNgFUAVUBNgFVATgBOAFVAVYBOAFWAToBOgFWAVcBOgFXATwBPAFXAVgBPAFYAT4BPgFYAVkBPgFZAUABQAFZAVoBQAFaAUIBQgFaAVsBQgFbAUQBRAFbAVwBRAFcAUYBRgFcAV0BRgFdAUgBSAFdAV4BSAFeAUoBTAFfAWABTAFgAU0BTQFgAWEBTQFhAU4BTgFhAWIBTgFiAU8BTwFiAWMBTwFjAVABUAFjAWQBUAFkAVEBUQFkAWUBUQFlAVIBUgFlAWYBUgFmAVMBUwFmAWcBUwFnAVQBVAFnAWgBVAFoAVUBVQFoAWkBVQFpAVYBVgFpAWoBVgFqAVcBVwFqAWsBVwFrAVgBWAFrAWwBWAFsAVkBWQFsAW0BWQFtAVoBWgFtAW4BWgFuAVsBWwFuAW8BWwFvAVwBXAFvAXABXAFwAV0BXQFwAXEBXQFxAV4BXwFyAXMBXwFzAWABYAFzAXQBYAF0AWEBYQF0AXUBYQF1AWIBYgF1AXYBYgF2AWMBYwF2AXcBYwF3AWQBZAF3AXgBZAF4AWUBZQF4AXkBZQF5AWYBZgF5AXoBZgF6AWcBZwF6AXsBZwF7AWgBaAF7AXwBaAF8AWkBaQF8AX0BaQF9AWoBagF9AX4BagF+AWsBawF+AX8BawF/AWwBbAF/AYABbAGAAW0BbQGAAYEBbQGBAW4BbgGBAYIBbgGCAW8BbwGCAYMBbwGDAXABcAGDAYQBcAGEAXEBhQGGAYcBhQGHAYgBhQGIAYkBhQGJAYoBhQGKAYsBhQGLAYwBhQGMAY0BhQGNAY4BhQGOAY8BhQGPAZABhQGQAZEBhQGRAZIBhQGSAZMBhQGTAZQBhQGUAZUBhQGVAZYBhQGWAZcBhQGXAYYBmAGZAZoBmAGaAZsBmAGbAZwBmAGcAZ0BmAGdAZ4BmAGeAZ8BmAGfAaABmAGgAaEBmAGhAaIBmAGiAaMBmAGjAaQBmAGkAaUBmAGlAaYBmAGmAacBmAGnAagBmAGoAakBmAGpAaoBmAGqAZkBqwGsAa0BqwGtAa4BrgGtAa8BrgGvAbABsAGvAbEBsAGxAbIBsgGxAbMBsgGzAbQBtAGzAbUBtAG1AbYBtgG1AbcBtgG3AbgBuAG3AbkBuAG5AboBugG5AbsBugG7AbwBvAG7Ab0BvAG9Ab4BvgG9Ab8BvgG/AcABwAG/AcEBwAHBAcIBwgHBAcMBwgHDAcQBrAHFAcYBrAHGAa0BrQHGAccBrQHHAa8BrwHHAcgBrwHIAbEBsQHIAckBsQHJAbMBswHJAcoBswHKAbUBtQHKAcsBtQHLAbcBtwHLAcwBtwHMAbkBuQHMAc0BuQHNAbsBuwHNAc4BuwHOAb0BvQHOAc8BvQHPAb8BvwHPAdABvwHQAcEBwQHQAdEBwQHRAcMB0gHTAdQB0gHUAdUB0gHVAdYB0gHWAdcB0gHXAdgB0gHYAdkB0gHZAdoB0gHaAdsB0gHbAdwB0gHcAd0B0gHdAd4B0gHeAdMB3wHgAeEB3wHhAeIB3wHiAeMB3wHjAeQB3wHkAeUB3wHlAeYB3wHmAecB3wHnAegB3wHoAekB3wHpAeoB3wHqAesB3wHrAeAB7AHtAe4B7AHuAe8B7wHuAfAB7wHwAfEB8QHwAfIB8QHyAfMB8wHyAfQB8wH0AfUB9QH0AfYB9QH2AfcB9wH2AfgB9wH4AfkB+QH4AfoB+QH6AfsB+wH6AfwB+wH8Af0B/QH8Af4B/QH+Af8B/wH+AQAC/wEAAgECAQIAAgICAQICAgMCAwICAgQCAwIEAgUCBQIEAgYCBQIGAgcCBwIGAggCBwIIAgkCCQIIAgoCCQIKAgsCCwIKAgwCCwIMAg0CDQIMAg4CDQIOAg8CDwIOAhACDwIQAhECEQIQAhICEQISAhMCEwISAhQCEwIUAhUC7QEWAhcC7QEXAu4B7gEXAhgC7gEYAvAB8AEYAhkC8AEZAvIB8gEZAhoC8gEaAvQB9AEaAhsC9AEbAvYB9gEbAhwC9gEcAvgB+AEcAh0C+AEdAvoB+gEdAh4C+gEeAvwB/AEeAh8C/AEfAv4B/gEfAiAC/gEgAgACAAIgAiECAAIhAgICAgIhAiICAgIiAgQCBAIiAiMCBAIjAgYCBgIjAiQCBgIkAggCCAIkAiUCCAIlAgoCCgIlAiYCCgImAgwCDAImAicCDAInAg4CDgInAigCDgIoAhACEAIoAikCEAIpAhICEgIpAioCEgIqAhQCKwIsAi0CKwItAi4CKwIuAi8CKwIvAjACKwIwAjECKwIxAjICKwIyAjMCKwIzAjQCKwI0AjUCKwI1AjYCKwI2AjcCKwI3AjgCKwI4AjkCKwI5AjoCKwI6AjsCKwI7AjwCKwI8Aj0CKwI9Aj4CKwI+Aj8CKwI/AiwCQAJBAkICQAJCAkMCQAJDAkQCQAJEAkUCQAJFAkYCQAJGAkcCQAJHAkgCQAJIAkkCQAJJAkoCQAJKAksCQAJLAkwCQAJMAk0CQAJNAk4CQAJOAk8CQAJPAlACQAJQAlECQAJRAlICQAJSAlMCQAJTAlQCQAJUAkECVQJWAlcCVQJXAlgCWQJaAlYCWQJWAlUCWwJcAloCWwJaAlkCXQJeAlwCXQJcAlsCXwJgAl4CXwJeAl0CVgJhAmICVgJiAlcCWgJjAmECWgJhAlYCXAJkAmMCXAJjAloCXgJlAmQCXgJkAlwCYAJmAmUCYAJlAl4CYQJnAmgCYQJoAmICYwJpAmcCYwJnAmECZAJqAmkCZAJpAmMCZQJrAmoCZQJqAmQCZgJsAmsCZgJrAmUCZwJtAm4CZwJuAmgCaQJvAm0CaQJtAmcCagJwAm8CagJvAmkCawJxAnACawJwAmoCbAJyAnECbAJxAmsCbQJzAnQCbQJ0Am4CbwJ1AnMCbwJzAm0CcAJ2AnUCcAJ1Am8CcQJ3AnYCcQJ2AnACcgJ4AncCcgJ3AnECcwJ5AnoCcwJ6AnQCdQJ7AnkCdQJ5AnMCdgJ8AnsCdgJ7AnUCdwJ9AnwCdwJ8AnYCeAJ+An0CeAJ9AncCeQJ/AoACeQKAAnoCewKBAn8CewJ/AnkCfAKCAoECfAKBAnsCfQKDAoICfQKCAnwCfgKEAoMCfgKDAn0CfwKFAoYCfwKGAoACgQKHAoUCgQKFAn8CggKIAocCggKHAoECgwKJAogCgwKIAoIChAKKAokChAKJAoMChQKLAowChQKMAoYChwKNAosChwKLAoUCiAKOAo0CiAKNAocCiQKPAo4CiQKOAogCigKQAo8CigKPAokCiwKRApICiwKSAowCjQKTApECjQKRAosCjgKUApMCjgKTAo0CjwKVApQCjwKUAo4CkAKWApUCkAKVAo8CkQKXApgCkQKYApICkwKZApcCkwKXApEClAKaApkClAKZApMClQKbApoClQKaApQClgKcApsClgKbApUClwKdAp4ClwKeApgCmQKfAp0CmQKdApcCmgKgAp8CmgKfApkCmwKhAqACmwKgApoCnAKiAqECnAKhApsCnQKjAqQCnQKkAp4CnwKlAqMCnwKjAp0CoAKmAqUCoAKlAp8CoQKnAqYCoQKmAqACogKoAqcCogKnAqECowKpAqoCowKqAqQCpQKrAqkCpQKpAqMCpgKsAqsCpgKrAqUCpwKtAqwCpwKsAqYCqAKuAq0CqAKtAqcCqQKvArACqQKwAqoCqwKxAq8CqwKvAqkCrAKyArECrAKxAqsCrQKzArICrQKyAqwCrgK0ArMCrgKzAq0CrwK1ArYCrwK2ArACsQK3ArUCsQK1Aq8CsgK4ArcCsgK3ArECswK5ArgCswK4ArICtAK6ArkCtAK5ArMCuwK8Ar0CvgK7Ar0CvwK+Ar0CwAK/Ar0CvALAAr0CwQLCAsMCxALBAsMCxQLEAsMCxgLFAsMCwgLGAsMC"],"sack":[2520,8862,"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PgBVAFYAPgBWAD8APwBWAFcAPwBXAEAAQABXAFgAQABYAEEAQQBYAFkAQQBZAEIAQgBZAFoAQgBaAEMAQwBaAFsAQwBbAEQARQBcAF0ARQBdAEYARgBdAF4ARgBeAEcARwBeAF8ARwBfAEgASABfAGAASABgAEkASQBgAGEASQBhAEoASgBhAGIASgBiAEsASwBiAGMASwBjAEwATABjAGQATABkAE0ATQBkAGUATQBlAE4ATgBlAGYATgBmAE8ATwBmAGcATwBnAFAAUABnAGgAUABoAFEAUQBoAGkAUQBpAFIAUgBpAGoAUgBqAFMAUwBqAGsAUwBrAFQAVABrAGwAVABsAFUAVQBsAG0AVQBtAFYAVgBtAG4AVgBuAFcAVwBuAG8AVwBvAFgAWABvAHAAWABwAFkAWQBwAHEAWQBxAFoAWgBxAHIAWgByAFsAXABzAHQAXAB0AF0AXQB0AHUAXQB1AF4AXgB1AHYAXgB2AF8AXwB2AHcAXwB3AGAAYAB3AHgAYAB4AGEAYQB4AHkAYQB5AGIAYgB5AHoAYgB6AGMAYwB6AHsAYwB7AGQAZAB7AHwAZAB8AGUAZQB8AH0AZQB9AGYAZgB9AH4AZgB+AGcAZwB+AH8AZwB/AGgAaAB/AIAAaACAAGkAaQCAAIEAaQCBAGoAagCBAIIAagCCAGsAawCCAIMAawCDAGwAbACDAIQAbACEAG0AbQCEAIUAbQCFAG4AbgCFAIYAbgCGAG8AbwCGAIcAbwCHAHAAcACHAIgAcACIAHEAcQCIAIkAcQCJAHIAcwCKAIsAcwCLAHQAdACLAIwAdACMAHUAdQCMAI0AdQCNAHYAdgCNAI4AdgCOAHcAdwCOAI8AdwCPAHgAeACPAJAAeACQAHkAeQCQAJEAeQCRAHoAegCRAJIAegCSAHsAewCSAJMAewCTAHwAfACTAJQAfACUAH0AfQCUAJUAfQCVAH4AfgCVAJYAfgCWAH8AfwCWAJcAfwCXAIAAgACXAJgAgACYAIEAgQCYAJkAgQCZAIIAggCZAJoAggCaAIMAgwCaAJsAgwCbAIQAhACbAJwAhACcAIUAhQCcAJ0AhQCdAIYAhgCdAJ4AhgCeAIcAhwCeAJ8AhwCfAIgAiACfAKAAiACgAIkAigChAKIAigCiAIsAiwCiAKMAiwCjAIwAjACjAKQAjACkAI0AjQCkAKUAjQClAI4AjgClAKYAjgCmAI8AjwCmAKcAjwCnAJAAkACnAKgAkACoAJEAkQCoAKkAkQCpAJIAkgCpAKoAkgCqAJMAkwCqAKsAkwCrAJQAlACrAKwAlACsAJUAlQCsAK0AlQCtAJYAlgCtAK4AlgCuAJcAlwCuAK8AlwCvAJgAmACvALAAmACwAJkAmQCwALEAmQCxAJoAmgCxALIAmgCyAJsAmwCyALMAmwCzAJwAnACzALQAnAC0AJ0AnQC0ALUAnQC1AJ4AngC1ALYAngC2AJ8AnwC2ALcAnwC3AKAAoQC4ALkAoQC5AKIAogC5ALoAogC6AKMAowC6ALsAowC7AKQApAC7ALwApAC8AKUApQC8AL0ApQC9AKYApgC9AL4ApgC+AKcApwC+AL8ApwC/AKgAqAC/AMAAqADAAKkAqQDAAMEAqQDBAKoAqgDBAMIAqgDCAKsAqwDCAMMAqwDDAKwArADDAMQArADEAK0ArQDEAMUArQDFAK4ArgDFAMYArgDGAK8ArwDGAMcArwDHALAAsADHAMgAsADIALEAsQDIAMkAsQDJALIAsgDJAMoAsgDKALMAswDKAMsAswDLALQAtADLAMwAtADMALUAtQDMAM0AtQDNALYAtgDNAM4AtgDOALcAuADPANAAuADQALkAuQDQANEAuQDRALoAugDRANIAugDSALsAuwDSANMAuwDTALwAvADTANQAvADUAL0AvQDUANUAvQDVAL4AvgDVANYAvgDWAL8AvwDWANcAvwDXAMAAwADXANgAwADYAMEAwQDYANkAwQDZAMIAwgDZANoAwgDaAMMAwwDaANsAwwDbAMQAxADbANwAxADcAMUAxQDcAN0AxQDdAMYAxgDdAN4AxgDeAMcAxwDeAN8AxwDfAMgAyADfAOAAyADgAMkAyQDgAOEAyQDhAMoAygDhAOIAygDiAMsAywDiAOMAywDjAMwAzADjAOQAzADkAM0AzQDkAOUAzQDlAM4A5gDnAOgA5gDoAOkA5gDpAOoA5gDqAOsA5gDrAOwA5gDsAO0A5gDtAO4A5gDuAO8A5gDvAPAA5gDwAPEA5gDxAPIA5gDyAPMA5gDzAPQA5gD0APUA5gD1APYA5gD2APcA5gD3APgA5gD4APkA5gD5APoA5gD6APsA5gD7APwA5gD8AOcA/QD+AP8AAAEBAQIBAwEEAQUBBgEHAQgBCQEKAQsBDAENAQ4BDwEQAREBEgETARQBFQEWARcBGAEZARoBGwEcAR0BHgEfASABIQEiASMBJAElASYBJwEoASkBKgErASwBLQEuAS8BMAExATIBMwE0ATUBNgE3ATgBOQE6ATsBPAE9AT4BPwFAAUEBPwFBAUIBQwFEAUABQwFAAT8BRQFGAUQBRQFEAUMBRwFIAUYBRwFGAUUBSQFKAUgBSQFIAUcBQAFLAUwBQAFMAUEBRAFNAUsBRAFLAUABRgFOAU0BRgFNAUQBSAFPAU4BSAFOAUYBSgFQAU8BSgFPAUgBSwFRAVIBSwFSAUwBTQFTAVEBTQFRAUsBTgFUAVMBTgFTAU0BTwFVAVQBTwFUAU4BUAFWAVUBUAFVAU8BUQFXAVgBUQFYAVIBUwFZAVcBUwFXAVEBVAFaAVkBVAFZAVMBVQFbAVoBVQFaAVQBVgFcAVsBVgFbAVUBVwFdAV4BVwFeAVgBWQFfAV0BWQFdAVcBWgFgAV8BWgFfAVkBWwFhAWABWwFgAVoBXAFiAWEBXAFhAVsBXQFjAWQBXQFkAV4BXwFlAWMBXwFjAV0BYAFmAWUBYAFlAV8BYQFnAWYBYQFmAWABYgFoAWcBYgFnAWEBYwFpAWoBYwFqAWQBZQFrAWkBZQFpAWMBZgFsAWsBZgFrAWUBZwFtAWwBZwFsAWYBaAFuAW0BaAFtAWcBaQFvAXABaQFwAWoBawFxAW8BawFvAWkBbAFyAXEBbAFxAWsBbQFzAXIBbQFyAWwBbgF0AXMBbgFzAW0BbwF1AXYBbwF2AXABcQF3AXUBcQF1AW8BcgF4AXcBcgF3AXEBcwF5AXgBcwF4AXIBdAF6AXkBdAF5AXMBdQF7AXwBdQF8AXYBdwF9AXsBdwF7AXUBeAF+AX0BeAF9AXcBeQF/AX4BeQF+AXgBegGAAX8BegF/AXkBewGBAYIBewGCAXwBfQGDAYEBfQGBAXsBfgGEAYMBfgGDAX0BfwGFAYQBfwGEAX4BgAGGAYUBgAGFAX8BgQGHAYgBgQGIAYIBgwGJAYcBgwGHAYEBhAGKAYkBhAGJAYMBhQGLAYoBhQGKAYQBhgGMAYsBhgGLAYUBhwGNAY4BhwGOAYgBiQGPAY0BiQGNAYcBigGQAY8BigGPAYkBiwGRAZABiwGQAYoBjAGSAZEBjAGRAYsBjQGTAZQBjQGUAY4BjwGVAZMBjwGTAY0BkAGWAZUBkAGVAY8BkQGXAZYBkQGWAZABkgGYAZcBkgGXAZEBkwGZAZoBkwGaAZQBlQGbAZkBlQGZAZMBlgGcAZsBlgGbAZUBlwGdAZwBlwGcAZYBmAGeAZ0BmAGdAZcBmQGfAaABmQGgAZoBmwGhAZ8BmwGfAZkBnAGiAaEBnAGhAZsBnQGjAaIBnQGiAZwBngGkAaMBngGjAZ0BnwGlAaYBnwGmAaABoQGnAaUBoQGlAZ8BogGoAacBogGnAaEBowGpAagBowGoAaIBpAGqAakBpAGpAaMBpQGrAawBpQGsAaYBpwGtAasBpwGrAaUBqAGuAa0BqAGtAacBqQGvAa4BqQGuAagBqgGwAa8BqgGvAakBqwGxAbIBqwGyAawBrQGzAbEBrQGxAasBrgG0AbMBrgGzAa0BrwG1AbQBrwG0Aa4BsAG2AbUBsAG1Aa8BsQG3AbgBsQG4AbIBswG5AbcBswG3AbEBtAG6AbkBtAG5AbMBtQG7AboBtQG6AbQBtgG8AbsBtgG7AbUBtwG9Ab4BtwG+AbgBuQG/Ab0BuQG9AbcBugHAAb8BugG/AbkBuwHBAcABuwHAAboBvAHCAcEBvAHBAbsBvQHDAcQBvQHEAb4BvwHFAcMBvwHDAb0BwAHGAcUBwAHFAb8BwQHHAcYBwQHGAcABwgHIAccBwgHHAcEBwwHJAcoBwwHKAcQBxQHLAckBxQHJAcMBxgHMAcsBxgHLAcUBxwHNAcwBxwHMAcYByAHOAc0ByAHNAccByQHPAdAByQHQAcoBywHRAc8BywHPAckBzAHSAdEBzAHRAcsBzQHTAdIBzQHSAcwBzgHUAdMBzgHTAc0B1QHWAdcB2AHVAdcB2QHYAdcB2gHZAdcB1gHaAdcB2wHcAd0B3gHbAd0B3wHeAd0B4AHfAd0B3AHgAd0B4QHiAeMB4QHjAeQB5QHmAeIB5QHiAeEB5wHoAeYB5wHmAeUB6QHqAegB6QHoAecB6wHsAeoB6wHqAekB4gHtAe4B4gHuAeMB5gHvAe0B5gHtAeIB6AHwAe8B6AHvAeYB6gHxAfAB6gHwAegB7AHyAfEB7AHxAeoB7QHzAfQB7QH0Ae4B7wH1AfMB7wHzAe0B8AH2AfUB8AH1Ae8B8QH3AfYB8QH2AfAB8gH4AfcB8gH3AfEB8wH5AfoB8wH6AfQB9QH7AfkB9QH5AfMB9gH8AfsB9gH7AfUB9wH9AfwB9wH8AfYB+AH+Af0B+AH9AfcB+QH/AQAC+QEAAvoB+wEBAv8B+wH/AfkB/AECAgEC/AEBAvsB/QEDAgIC/QECAvwB/gEEAgMC/gEDAv0B/wEFAgYC/wEGAgACAQIHAgUCAQIFAv8BAgIIAgcCAgIHAgECAwIJAggCAwIIAgICBAIKAgkCBAIJAgMCBQILAgwCBQIMAgYCBwINAgsCBwILAgUCCAIOAg0CCAINAgcCCQIPAg4CCQIOAggCCgIQAg8CCgIPAgkCCwIRAhICCwISAgwCDQITAhECDQIRAgsCDgIUAhMCDgITAg0CDwIVAhQCDwIUAg4CEAIWAhUCEAIVAg8CEQIXAhgCEQIYAhICEwIZAhcCEwIXAhECFAIaAhkCFAIZAhMCFQIbAhoCFQIaAhQCFgIcAhsCFgIbAhUCFwIdAh4CFwIeAhgCGQIfAh0CGQIdAhcCGgIgAh8CGgIfAhkCGwIhAiACGwIgAhoCHAIiAiECHAIhAhsCHQIjAiQCHQIkAh4CHwIlAiMCHwIjAh0CIAImAiUCIAIlAh8CIQInAiYCIQImAiACIgIoAicCIgInAiECIwIpAioCIwIqAiQCJQIrAikCJQIpAiMCJgIsAisCJgIrAiUCJwItAiwCJwIsAiYCKAIuAi0CKAItAicCKQIvAjACKQIwAioCKwIxAi8CKwIvAikCLAIyAjECLAIxAisCLQIzAjICLQIyAiwCLgI0AjMCLgIzAi0CLwI1AjYCLwI2AjACMQI3AjUCMQI1Ai8CMgI4AjcCMgI3AjECMwI5AjgCMwI4AjICNAI6AjkCNAI5AjMCNQI7AjwCNQI8AjYCNwI9AjsCNwI7AjUCOAI+Aj0COAI9AjcCOQI/Aj4COQI+AjgCOgJAAj8COgI/AjkCOwJBAkICOwJCAjwCPQJDAkECPQJBAjsCPgJEAkMCPgJDAj0CPwJFAkQCPwJEAj4CQAJGAkUCQAJFAj8CQQJHAkgCQQJIAkICQwJJAkcCQwJHAkECRAJKAkkCRAJJAkMCRQJLAkoCRQJKAkQCRgJMAksCRgJLAkUCRwJNAk4CRwJOAkgCSQJPAk0CSQJNAkcCSgJQAk8CSgJPAkkCSwJRAlACSwJQAkoCTAJSAlECTAJRAksCTQJTAlQCTQJUAk4CTwJVAlMCTwJTAk0CUAJWAlUCUAJVAk8CUQJXAlYCUQJWAlACUgJYAlcCUgJXAlECUwJZAloCUwJaAlQCVQJbAlkCVQJZAlMCVgJcAlsCVgJbAlUCVwJdAlwCVwJcAlYCWAJeAl0CWAJdAlcCWQJfAmACWQJgAloCWwJhAl8CWwJfAlkCXAJiAmECXAJhAlsCXQJjAmICXQJiAlwCXgJkAmMCXgJjAl0CXwJlAmYCXwJmAmACYQJnAmUCYQJlAl8CYgJoAmcCYgJnAmECYwJpAmgCYwJoAmICZAJqAmkCZAJpAmMCZQJrAmwCZQJsAmYCZwJtAmsCZwJrAmUCaAJuAm0CaAJtAmcCaQJvAm4CaQJuAmgCagJwAm8CagJvAmkCawJxAnICawJyAmwCbQJzAnECbQJxAmsCbgJ0AnMCbgJzAm0CbwJ1AnQCbwJ0Am4CcAJ2AnUCcAJ1Am8CdwJ4AnkCegJ3AnkCewJ6AnkCfAJ7AnkCeAJ8AnkCfQJ+An8CgAJ9An8CgQKAAn8CggKBAn8CfgKCAn8CgwKEAoUCgwKFAoYChwKIAoQChwKEAoMCiQKKAogCiQKIAocCiwKMAooCiwKKAokCjQKOAowCjQKMAosChAKPApAChAKQAoUCiAKRAo8CiAKPAoQCigKSApECigKRAogCjAKTApICjAKSAooCjgKUApMCjgKTAowCjwKVApYCjwKWApACkQKXApUCkQKVAo8CkgKYApcCkgKXApECkwKZApgCkwKYApIClAKaApkClAKZApMClQKbApwClQKcApYClwKdApsClwKbApUCmAKeAp0CmAKdApcCmQKfAp4CmQKeApgCmgKgAp8CmgKfApkCmwKhAqICmwKiApwCnQKjAqECnQKhApsCngKkAqMCngKjAp0CnwKlAqQCnwKkAp4CoAKmAqUCoAKlAp8CoQKnAqgCoQKoAqICowKpAqcCowKnAqECpAKqAqkCpAKpAqMCpQKrAqoCpQKqAqQCpgKsAqsCpgKrAqUCpwKtAq4CpwKuAqgCqQKvAq0CqQKtAqcCqgKwAq8CqgKvAqkCqwKxArACqwKwAqoCrAKyArECrAKxAqsCrQKzArQCrQK0Aq4CrwK1ArMCrwKzAq0CsAK2ArUCsAK1Aq8CsQK3ArYCsQK2ArACsgK4ArcCsgK3ArECswK5AroCswK6ArQCtQK7ArkCtQK5ArMCtgK8ArsCtgK7ArUCtwK9ArwCtwK8ArYCuAK+Ar0CuAK9ArcCuQK/AsACuQLAAroCuwLBAr8CuwK/ArkCvALCAsECvALBArsCvQLDAsICvQLCArwCvgLEAsMCvgLDAr0CvwLFAsYCvwLGAsACwQLHAsUCwQLFAr8CwgLIAscCwgLHAsECwwLJAsgCwwLIAsICxALKAskCxALJAsMCxQLLAswCxQLMAsYCxwLNAssCxwLLAsUCyALOAs0CyALNAscCyQLPAs4CyQLOAsgCygLQAs8CygLPAskCywLRAtICywLSAswCzQLTAtECzQLRAssCzgLUAtMCzgLTAs0CzwLVAtQCzwLUAs4C0ALWAtUC0ALVAs8C0QLXAtgC0QLYAtIC0wLZAtcC0wLXAtEC1ALaAtkC1ALZAtMC1QLbAtoC1QLaAtQC1gLcAtsC1gLbAtUC1wLdAt4C1wLeAtgC2QLfAt0C2QLdAtcC2gLgAt8C2gLfAtkC2wLhAuAC2wLgAtoC3ALiAuEC3ALhAtsC3QLjAuQC3QLkAt4C3wLlAuMC3wLjAt0C4ALmAuUC4ALlAt8C4QLnAuYC4QLmAuAC4gLoAucC4gLnAuEC4wLpAuoC4wLqAuQC5QLrAukC5QLpAuMC5gLsAusC5gLrAuUC5wLtAuwC5wLsAuYC6ALuAu0C6ALtAucC6QLvAvAC6QLwAuoC6wLxAu8C6wLvAukC7ALyAvEC7ALxAusC7QLzAvIC7QLyAuwC7gL0AvMC7gLzAu0C7wL1AvYC7wL2AvAC8QL3AvUC8QL1Au8C8gL4AvcC8gL3AvEC8wL5AvgC8wL4AvIC9AL6AvkC9AL5AvMC9QL7AvwC9QL8AvYC9wL9AvsC9wL7AvUC+AL+Av0C+AL9AvcC+QL/Av4C+QL+AvgC+gIAA/8C+gL/AvkC+wIBAwID+wICA/wC/QIDAwED/QIBA/sC/gIEAwMD/gIDA/0C/wIFAwQD/wIEA/4CAAMGAwUDAAMFA/8CAQMHAwgDAQMIAwIDAwMJAwcDAwMHAwEDBAMKAwkDBAMJAwMDBQMLAwoDBQMKAwQDBgMMAwsDBgMLAwUDBwMNAw4DBwMOAwgDCQMPAw0DCQMNAwcDCgMQAw8DCgMPAwkDCwMRAxADCwMQAwoDDAMSAxEDDAMRAwsDDQMTAxQDDQMUAw4DDwMVAxMDDwMTAw0DEAMWAxUDEAMVAw8DEQMXAxYDEQMWAxADEgMYAxcDEgMXAxEDGQMaAxsDHAMZAxsDHQMcAxsDHgMdAxsDGgMeAxsDHwMgAyEDIgMfAyEDIwMiAyEDJAMjAyEDIAMkAyEDJQMmAycDJQMnAygDKAMnAykDKAMpAyoDKgMpAysDKgMrAywDLAMrAy0DLAMtAy4DLgMtAy8DLgMvAzADMAMvAzEDMAMxAzIDJgMzAzQDJgM0AycDJwM0AzUDJwM1AykDKQM1AzYDKQM2AysDKwM2AzcDKwM3Ay0DLQM3AzgDLQM4Ay8DLwM4AzkDLwM5AzEDOgM7AzwDOgM8Az0DOgM9Az4DOgM+Az8DOgM/A0ADOgNAAzsDQQNCA0MDQQNDA0QDQQNEA0UDQQNFA0YDQQNGA0cDQQNHA0IDSANJA0oDSANKA0sDSwNKA0wDSwNMA00DTQNMA04DTQNOA08DTwNOA1ADTwNQA1EDUQNQA1IDUQNSA1MDUwNSA1QDUwNUA1UDSQNWA1cDSQNXA0oDSgNXA1gDSgNYA0wDTANYA1kDTANZA04DTgNZA1oDTgNaA1ADUANaA1sDUANbA1IDUgNbA1wDUgNcA1QDXQNeA18DXQNfA2ADXQNgA2EDXQNhA2IDXQNiA2MDXQNjA14DZANlA2YDZANmA2cDZANnA2gDZANoA2kDZANpA2oDZANqA2UDawNsA20DawNtA24DbgNtA28DbgNvA3ADcANvA3EDcANxA3IDcgNxA3MDcgNzA3QDdANzA3UDdAN1A3YDdgN1A3cDdgN3A3gDbAN5A3oDbAN6A20DbQN6A3sDbQN7A28DbwN7A3wDbwN8A3EDcQN8A30DcQN9A3MDcwN9A34DcwN+A3UDdQN+A38DdQN/A3cDgAOBA4IDgAOCA4MDgAODA4QDgAOEA4UDgAOFA4YDgAOGA4EDhwOIA4kDhwOJA4oDhwOKA4sDhwOLA4wDhwOMA40DhwONA4gDjgOPA5ADjgOQA5EDkQOQA5IDkQOSA5MDkwOSA5QDkwOUA5UDlQOUA5YDlQOWA5cDlwOWA5gDlwOYA5kDmQOYA5oDmQOaA5sDjwOcA50DjwOdA5ADkAOdA54DkAOeA5IDkgOeA58DkgOfA5QDlAOfA6ADlAOgA5YDlgOgA6EDlgOhA5gDmAOhA6IDmAOiA5oDowOkA6UDowOlA6YDowOmA6cDowOnA6gDowOoA6kDowOpA6QDqgOrA6wDqgOsA60DqgOtA64DqgOuA68DqgOvA7ADqgOwA6sDsQOyA7MDsQOzA7QDtAOzA7UDtAO1A7YDtgO1A7cDtgO3A7gDuAO3A7kDuAO5A7oDugO5A7sDugO7A7wDvAO7A70DvAO9A74DsgO/A8ADsgPAA7MDswPAA8EDswPBA7UDtQPBA8IDtQPCA7cDtwPCA8MDtwPDA7kDuQPDA8QDuQPEA7sDuwPEA8UDuwPFA70DxgPHA8gDxgPIA8kDxgPJA8oDxgPKA8sDxgPLA8wDxgPMA8cDzQPOA88DzQPPA9ADzQPQA9EDzQPRA9IDzQPSA9MDzQPTA84D1APVA9YD1APWA9cD1wPWA9gD1wPYA9kD2QPYA9oD2QPaA9sD2wPaA9wD2wPcA90D3QPcA94D3QPeA98D3wPeA+AD3wPgA+ED1QPiA+MD1QPjA9YD1gPjA+QD1gPkA9gD2APkA+UD2APlA9oD2gPlA+YD2gPmA9wD3APmA+cD3APnA94D3gPnA+gD3gPoA+AD6QPqA+sD6QPrA+wD6QPsA+0D6QPtA+4D6QPuA+8D6QPvA+oD8APxA/ID8APyA/MD8APzA/QD8AP0A/UD8AP1A/YD8AP2A/ED9wP4A/kD9wP5A/oD+gP5A/sD+gP7A/wD/AP7A/0D/AP9A/4D/gP9A/8D/gP/AwAEAAT/AwEEAAQBBAIEAgQBBAMEAgQDBAQE+AMFBAYE+AMGBPkD+QMGBAcE+QMHBPsD+wMHBAgE+wMIBP0D/QMIBAkE/QMJBP8D/wMJBAoE/wMKBAEEAQQKBAsEAQQLBAMEDAQNBA4EDAQOBA8EDAQPBBAEDAQQBBEEDAQRBBIEDAQSBA0EEwQUBBUEEwQVBBYEEwQWBBcEEwQXBBgEEwQYBBkEEwQZBBQEGgQbBBwEGgQcBB0EHQQcBB4EHQQeBB8EHwQeBCAEHwQgBCEEIQQgBCIEIQQiBCMEIwQiBCQEIwQkBCUEJQQkBCYEJQQmBCcEGwQoBCkEGwQpBBwEHAQpBCoEHAQqBB4EHgQqBCsEHgQrBCAEIAQrBCwEIAQsBCIEIgQsBC0EIgQtBCQEJAQtBC4EJAQuBCYELwQwBDEELwQxBDIELwQyBDMELwQzBDQELwQ0BDUELwQ1BDAENgQ3BDgENgQ4BDkENgQ5BDoENgQ6BDsENgQ7BDwENgQ8BDcEPQQ+BD8EPQQ/BEAEQAQ/BEEEQARBBEIEQgRBBEMEQgRDBEQERARDBEUERARFBEYERgRFBEcERgRHBEgESARHBEkESARJBEoEPgRLBEwEPgRMBD8EPwRMBE0EPwRNBEEEQQRNBE4EQQROBEMEQwROBE8EQwRPBEUERQRPBFAERQRQBEcERwRQBFEERwRRBEkEUgRTBFQEUgRUBFUEUgRVBFYEUgRWBFcEUgRXBFgEUgRYBFMEWQRaBFsEWQRbBFwEWQRcBF0EWQRdBF4EWQReBF8EWQRfBFoEYARhBGIEYARiBGMEYwRiBGQEYwRkBGUEZQRkBGYEZQRmBGcEZwRmBGgEZwRoBGkEaQRoBGoEaQRqBGsEawRqBGwEawRsBG0EYQRuBG8EYQRvBGIEYgRvBHAEYgRwBGQEZARwBHEEZARxBGYEZgRxBHIEZgRyBGgEaARyBHMEaARzBGoEagRzBHQEagR0BGwEdQR2BHcEdQR3BHgEdQR4BHkEdQR5BHoEdQR6BHsEdQR7BHYEfAR9BH4EfAR+BH8EfAR/BIAEfASABIEEfASBBIIEfASCBH0EgwSEBIUEgwSFBIYEhgSFBIcEhgSHBIgEiASHBIkEiASJBIoEigSJBIsEigSLBIwEjASLBI0EjASNBI4EjgSNBI8EjgSPBJAEhASRBJIEhASSBIUEhQSSBJMEhQSTBIcEhwSTBJQEhwSUBIkEiQSUBJUEiQSVBIsEiwSVBJYEiwSWBI0EjQSWBJcEjQSXBI8EmASZBJoEmASaBJsEmASbBJwEmAScBJ0EmASdBJ4EmASeBJkEnwSgBKEEnwShBKIEnwSiBKMEnwSjBKQEnwSkBKUEnwSlBKAEpgSnBKgEpgSoBKkEqQSoBKoEqQSqBKsEqwSqBKwEqwSsBK0ErQSsBK4ErQSuBK8ErwSuBLAErwSwBLEEsQSwBLIEsQSyBLMEpwS0BLUEpwS1BKgEqAS1BLYEqAS2BKoEqgS2BLcEqgS3BKwErAS3BLgErAS4BK4ErgS4BLkErgS5BLAEsAS5BLoEsAS6BLIEuwS8BL0EuwS9BL4EuwS+BL8EuwS/BMAEuwTABMEEuwTBBLwEwgTDBMQEwgTEBMUEwgTFBMYEwgTGBMcEwgTHBMgEwgTIBMMEyQTKBMsEyQTLBMwEzATLBM0EzATNBM4EzgTNBM8EzgTPBNAE0ATPBNEE0ATRBNIE0gTRBNME0gTTBNQE1ATTBNUE1ATVBNYEygTXBNgEygTYBMsEywTYBNkEywTZBM0EzQTZBNoEzQTaBM8EzwTaBNsEzwTbBNEE0QTbBNwE0QTcBNME0wTcBN0E0wTdBNUE3gTfBOAE3gTgBOEE3gThBOIE3gTiBOME3gTjBOQE3gTkBN8E5QTmBOcE5QTnBOgE5QToBOkE5QTpBOoE5QTqBOsE5QTrBOYE7ATtBO4E7ATuBO8E7wTuBPAE7wTwBPEE8QTwBPIE8QTyBPME8wTyBPQE8wT0BPUE9QT0BPYE9QT2BPcE9wT2BPgE9wT4BPkE7QT6BPsE7QT7BO4E7gT7BPwE7gT8BPAE8AT8BP0E8AT9BPIE8gT9BP4E8gT+BPQE9AT+BP8E9AT/BPYE9gT/BAAF9gQABfgEAQUCBQMFAQUDBQQFAQUEBQUFAQUFBQYFAQUGBQcFAQUHBQIFCAUJBQoFCAUKBQsFCAULBQwFCAUMBQ0FCAUNBQ4FCAUOBQkFDwUQBREFDwURBRIFEgURBRMFEgUTBRQFFAUTBRUFFAUVBRYFFgUVBRcFFgUXBRgFGAUXBRkFGAUZBRoFGgUZBRsFGgUbBRwFEAUdBR4FEAUeBREFEQUeBR8FEQUfBRMFEwUfBSAFEwUgBRUFFQUgBSEFFQUhBRcFFwUhBSIFFwUiBRkFGQUiBSMFGQUjBRsFJAUlBSYFJAUmBScFJAUnBSgFJAUoBSkFJAUpBSoFJAUqBSUFKwUsBS0FKwUtBS4FKwUuBS8FKwUvBTAFKwUwBTEFKwUxBSwFMgUzBTQFMgU0BTUFNQU0BTYFNQU2BTcFNwU2BTgFNwU4BTkFOQU4BToFOQU6BTsFOwU6BTwFOwU8BT0FPQU8BT4FPQU+BT8FMwVABUEFMwVBBTQFNAVBBUIFNAVCBTYFNgVCBUMFNgVDBTgFOAVDBUQFOAVEBToFOgVEBUUFOgVFBTwFPAVFBUYFPAVGBT4FRwVIBUkFRwVJBUoFRwVKBUsFRwVLBUwFRwVMBU0FRwVNBUgFTgVPBVAFTgVQBVEFTgVRBVIFTgVSBVMFTgVTBVQFTgVUBU8FVQVWBVcFVQVXBVgFWAVXBVkFWAVZBVoFWgVZBVsFWgVbBVwFXAVbBV0FXAVdBV4FXgVdBV8FXgVfBWAFYAVfBWEFYAVhBWIFVgVjBWQFVgVkBVcFVwVkBWUFVwVlBVkFWQVlBWYFWQVmBVsFWwVmBWcFWwVnBV0FXQVnBWgFXQVoBV8FXwVoBWkFXwVpBWEFagVrBWwFagVsBW0FagVtBW4FagVuBW8FagVvBXAFagVwBWsFcQVyBXMFcQVzBXQFcQV0BXUFcQV1BXYFcQV2BXcFcQV3BXIFeAV5BXoFeAV6BXsFewV6BXwFewV8BX0FfQV8BX4FfQV+BX8FfwV+BYAFfwWABYEFgQWABYIFgQWCBYMFgwWCBYQFgwWEBYUFeQWGBYcFeQWHBXoFegWHBYgFegWIBXwFfAWIBYkFfAWJBX4FfgWJBYoFfgWKBYAFgAWKBYsFgAWLBYIFggWLBYwFggWMBYQFjQWOBY8FjQWPBZAFjQWQBZEFjQWRBZIFjQWSBZMFjQWTBY4FlAWVBZYFlAWWBZcFlAWXBZgFlAWYBZkFlAWZBZoFlAWaBZUFmwWcBZ0FmwWdBZ4FngWdBZ8FngWfBaAFoAWfBaEFoAWhBaIFogWhBaMFogWjBaQFpAWjBaUFpAWlBaYFpgWlBacFpgWnBagFnAWpBaoFnAWqBZ0FnQWqBasFnQWrBZ8FnwWrBawFnwWsBaEFoQWsBa0FoQWtBaMFowWtBa4FowWuBaUFpQWuBa8FpQWvBacFsAWxBbIFsAWyBbMFsAWzBbQFsAW0BbUFsAW1BbYFsAW2BbEFtwW4BbkFtwW5BboFtwW6BbsFtwW7BbwFtwW8Bb0FtwW9BbgFvgW/BcAFvgXABcEFwQXABcIFwQXCBcMFwwXCBcQFwwXEBcUFxQXEBcYFxQXGBccFxwXGBcgFxwXIBckFyQXIBcoFyQXKBcsFvwXMBc0FvwXNBcAFwAXNBc4FwAXOBcIFwgXOBc8FwgXPBcQFxAXPBdAFxAXQBcYFxgXQBdEFxgXRBcgFyAXRBdIFyAXSBcoF0wXUBdUF0wXVBdYF0wXWBdcF0wXXBdgF0wXYBdkF0wXZBdQF2gXbBdwF2gXcBd0F2gXdBd4F2gXeBd8F2gXfBeAF2gXgBdsF4QXiBeMF4QXjBeQF5AXjBeUF5AXlBeYF5gXlBecF5gXnBegF6AXnBekF6AXpBeoF6gXpBesF6gXrBewF7AXrBe0F7AXtBe4F4gXvBfAF4gXwBeMF4wXwBfEF4wXxBeUF5QXxBfIF5QXyBecF5wXyBfMF5wXzBekF6QXzBfQF6QX0BesF6wX0BfUF6wX1Be0F9gX3BfgF9gX4BfkF9gX5BfoF9gX6BfsF9gX7BfwF9gX8BfcF/QX+Bf8F/QX/BQAG/QUABgEG/QUBBgIG/QUCBgMG/QUDBv4FBAYFBgYGBAYGBgcGBwYGBggGBwYIBgkGCQYIBgoGCQYKBgsGCwYKBgwGCwYMBg0GDQYMBg4GDQYOBg8GDwYOBhAGDwYQBhEGBQYSBhMGBQYTBgYGBgYTBhQGBgYUBggGCAYUBhUGCAYVBgoGCgYVBhYGCgYWBgwGDAYWBhcGDAYXBg4GDgYXBhgGDgYYBhAGGQYaBhsGGQYbBhwGGQYcBh0GGQYdBh4GGQYeBh8GGQYfBhoGIAYhBiIGIAYiBiMGIAYjBiQGIAYkBiUGIAYlBiYGIAYmBiEGJwYoBikGJwYpBioGKgYpBisGKgYrBiwGLAYrBi0GLAYtBi4GLgYtBi8GLgYvBjAGMAYvBjEGMAYxBjIGMgYxBjMGMgYzBjQGKAY1BjYGKAY2BikGKQY2BjcGKQY3BisGKwY3BjgGKwY4Bi0GLQY4BjkGLQY5Bi8GLwY5BjoGLwY6BjEGMQY6BjsGMQY7BjMGPAY9Bj4GPAY+Bj8GPAY/BkAGPAZABkEGPAZBBkIGPAZCBj0GQwZEBkUGQwZFBkYGQwZGBkcGQwZHBkgGQwZIBkkGQwZJBkQGSgZLBkwGSgZMBk0GTQZMBk4GTQZOBk8GTwZOBlAGTwZQBlEGUQZQBlIGUQZSBlMGUwZSBlQGUwZUBlUGVQZUBlYGVQZWBlcGSwZYBlkGSwZZBkwGTAZZBloGTAZaBk4GTgZaBlsGTgZbBlAGUAZbBlwGUAZcBlIGUgZcBl0GUgZdBlQGVAZdBl4GVAZeBlYGXwZgBmEGXwZhBmIGXwZiBmMGXwZjBmQGXwZkBmUGXwZlBmAGZgZnBmgGZgZoBmkGZgZpBmoGZgZqBmsGZgZrBmwGZgZsBmcGbQZuBm8GbQZvBnAGcAZvBnEGcAZxBnIGcgZxBnMGcgZzBnQGdAZzBnUGdAZ1BnYGdgZ1BncGdgZ3BngGeAZ3BnkGeAZ5BnoGbgZ7BnwGbgZ8Bm8GbwZ8Bn0GbwZ9BnEGcQZ9Bn4GcQZ+BnMGcwZ+Bn8GcwZ/BnUGdQZ/BoAGdQaABncGdwaABoEGdwaBBnkGggaDBoQGggaEBoUGggaFBoYGggaGBocGggaHBogGggaIBoMGiQaKBosGiQaLBowGiQaMBo0GiQaNBo4GiQaOBo8GiQaPBooGkAaRBpIGkAaSBpMGkwaSBpQGkwaUBpUGlQaUBpYGlQaWBpcGlwaWBpgGlwaYBpkGmQaYBpoGmQaaBpsGmwaaBpwGmwacBp0GkQaeBp8GkQafBpIGkgafBqAGkgagBpQGlAagBqEGlAahBpYGlgahBqIGlgaiBpgGmAaiBqMGmAajBpoGmgajBqQGmgakBpwGpQamBqcGpQanBqgGpQaoBqkGpQapBqoGpQaqBqsGpQarBqYGrAatBq4GrAauBq8GrAavBrAGrAawBrEGrAaxBrIGrAayBq0Gswa0BrUGswa1BrYGtga1BrcGtga3BrgGuAa3BrkGuAa5BroGuga5BrsGuga7BrwGvAa7Br0GvAa9Br4Gvga9Br8Gvga/BsAGtAbBBsIGtAbCBrUGtQbCBsMGtQbDBrcGtwbDBsQGtwbEBrkGuQbEBsUGuQbFBrsGuwbFBsYGuwbGBr0GvQbGBscGvQbHBr8GyAbJBsoGyAbKBssGyAbLBswGyAbMBs0GyAbNBs4GyAbOBskGzwbQBtEGzwbRBtIGzwbSBtMGzwbTBtQGzwbUBtUGzwbVBtAG1gbXBtgG1gbYBtkG2QbYBtoG2QbaBtsG2wbaBtwG2wbcBt0G3QbcBt4G3QbeBt8G3wbeBuAG3wbgBuEG4QbgBuIG4QbiBuMG1wbkBuUG1wblBtgG2AblBuYG2AbmBtoG2gbmBucG2gbnBtwG3AbnBugG3AboBt4G3gboBukG3gbpBuAG4AbpBuoG4AbqBuIG6wbsBu0G6wbtBu4G6wbuBu8G6wbvBvAG6wbwBvEG6wbxBuwG8gbzBvQG8gb0BvUG8gb1BvYG8gb2BvcG8gb3BvgG8gb4BvMG+Qb6BvsG+Qb7BvwG/Ab7Bv0G/Ab9Bv4G/gb9Bv8G/gb/BgAHAAf/BgEHAAcBBwIHAgcBBwMHAgcDBwQHBAcDBwUHBAcFBwYH+gYHBwgH+gYIB/sG+wYIBwkH+wYJB/0G/QYJBwoH/QYKB/8G/wYKBwsH/wYLBwEHAQcLBwwHAQcMBwMHAwcMBw0HAwcNBwUHDgcPBxAHDgcQBxEHDgcRBxIHDgcSBxMHDgcTBxQHDgcUBw8HFQcWBxcHFQcXBxgHFQcYBxkHFQcZBxoHFQcaBxsHFQcbBxYHHAcdBx4HHAceBx8HHwceByAHHwcgByEHIQcgByIHIQciByMHIwciByQHIwckByUHJQckByYHJQcmBycHJwcmBygHJwcoBykHHQcqBysHHQcrBx4HHgcrBywHHgcsByAHIAcsBy0HIActByIHIgctBy4HIgcuByQHJAcuBy8HJAcvByYHJgcvBzAHJgcwBygHMQcyBzMHMQczBzQHMQc0BzUHMQc1BzYHMQc2BzcHMQc3BzIHOAc5BzoHOAc6BzsHOAc7BzwHOAc8Bz0HOAc9Bz4HOAc+BzkHPwdAB0EHPwdBB0IHQgdBB0MHQgdDB0QHRAdDB0UHRAdFB0YHRgdFB0cHRgdHB0gHSAdHB0kHSAdJB0oHSgdJB0sHSgdLB0wHQAdNB04HQAdOB0EHQQdOB08HQQdPB0MHQwdPB1AHQwdQB0UHRQdQB1EHRQdRB0cHRwdRB1IHRwdSB0kHSQdSB1MHSQdTB0sHVAdVB1YHVAdWB1cHVAdXB1gHVAdYB1kHVAdZB1oHVAdaB1UHWwdcB10HWwddB14HWwdeB18HWwdfB2AHWwdgB2EHWwdhB1wHYgdjB2QHYgdkB2UHZQdkB2YHZQdmB2cHZwdmB2gHZwdoB2kHaQdoB2oHaQdqB2sHawdqB2wHawdsB20HbQdsB24HbQduB28HYwdwB3EHYwdxB2QHZAdxB3IHZAdyB2YHZgdyB3MHZgdzB2gHaAdzB3QHaAd0B2oHagd0B3UHagd1B2wHbAd1B3YHbAd2B24Hdwd4B3kHdwd5B3oHdwd6B3sHdwd7B3wHdwd8B30Hdwd9B3gHfgd/B4AHfgeAB4EHfgeBB4IHfgeCB4MHfgeDB4QHfgeEB38HhQeGB4cHhQeHB4gHiAeHB4kHiAeJB4oHigeJB4sHigeLB4wHjAeLB40HjAeNB44HjgeNB48HjgePB5AHkAePB5EHkAeRB5IHhgeTB5QHhgeUB4cHhweUB5UHhweVB4kHiQeVB5YHiQeWB4sHiweWB5cHiweXB40HjQeXB5gHjQeYB48HjweYB5kHjweZB5EHmgebB5wHmgecB50HmgedB54HmgeeB58HmgefB6AHmgegB5sHoQeiB6MHoQejB6QHoQekB6UHoQelB6YHoQemB6cHoQenB6IHqAepB6oHqAeqB6sHqweqB6wHqwesB60HrQesB64HrQeuB68HrweuB7AHrwewB7EHsQewB7IHsQeyB7MHsweyB7QHswe0B7UHqQe2B7cHqQe3B6oHqge3B7gHqge4B6wHrAe4B7kHrAe5B64Hrge5B7oHrge6B7AHsAe6B7sHsAe7B7IHsge7B7wHsge8B7QHvQe+B78HvQe/B8AHvQfAB8EHvQfBB8IHvQfCB8MHvQfDB74HxAfFB8YHxAfGB8cHxAfHB8gHxAfIB8kHxAfJB8oHxAfKB8UHywfMB80HywfNB84HzgfNB88HzgfPB9AH0AfPB9EH0AfRB9IH0gfRB9MH0gfTB9QH1AfTB9UH1AfVB9YH1gfVB9cH1gfXB9gHzAfZB9oHzAfaB80HzQfaB9sHzQfbB88HzwfbB9wHzwfcB9EH0QfcB90H0QfdB9MH0wfdB94H0wfeB9UH1QfeB98H1QffB9cH4AfhB+IH4AfiB+MH4AfjB+QH4AfkB+UH4AflB+YH4AfmB+EH5wfoB+kH5wfpB+oH5wfqB+sH5wfrB+wH5wfsB+0H5wftB+gH7gfvB/AH7gfwB/EH8QfwB/IH8QfyB/MH8wfyB/QH8wf0B/UH9Qf0B/YH9Qf2B/cH9wf2B/gH9wf4B/kH+Qf4B/oH+Qf6B/sH7wf8B/0H7wf9B/AH8Af9B/4H8Af+B/IH8gf+B/8H8gf/B/QH9Af/BwAI9AcACPYH9gcACAEI9gcBCPgH+AcBCAII+AcCCPoHAwgECAUIAwgFCAYIAwgGCAcIAwgHCAgIAwgICAkIAwgJCAQICggLCAwICggMCA0ICggNCA4ICggOCA8ICggPCBAICggQCAsIEQgSCBMIEQgTCBQIFAgTCBUIFAgVCBYIFggVCBcIFggXCBgIGAgXCBkIGAgZCBoIGggZCBsIGggbCBwIHAgbCB0IHAgdCB4IEggfCCAIEgggCBMIEwggCCEIEwghCBUIFQghCCIIFQgiCBcIFwgiCCMIFwgjCBkIGQgjCCQIGQgkCBsIGwgkCCUIGwglCB0IJggnCCgIJggoCCkIJggpCCoIJggqCCsIJggrCCwIJggsCCcILQguCC8ILQgvCDAILQgwCDEILQgxCDIILQgyCDMILQgzCC4INAg1CDYINAg2CDcINwg2CDgINwg4CDkIOQg4CDoIOQg6CDsIOwg6CDwIOwg8CD0IPQg8CD4IPQg+CD8IPwg+CEAIPwhACEEINQhCCEMINQhDCDYINghDCEQINghECDgIOAhECEUIOAhFCDoIOghFCEYIOghGCDwIPAhGCEcIPAhHCD4IPghHCEgIPghICEAISQhKCEsISQhLCEwISQhMCE0ISQhNCE4ISQhOCE8ISQhPCEoIUAhRCFIIUAhSCFMIUAhTCFQIUAhUCFUIUAhVCFYIUAhWCFEIVwhYCFkIVwhZCFoIWghZCFsIWghbCFwIXAhbCF0IXAhdCF4IXghdCF8IXghfCGAIYAhfCGEIYAhhCGIIYghhCGMIYghjCGQIWAhlCGYIWAhmCFkIWQhmCGcIWQhnCFsIWwhnCGgIWwhoCF0IXQhoCGkIXQhpCF8IXwhpCGoIXwhqCGEIYQhqCGsIYQhrCGMIbAhtCG4IbAhuCG8IbAhvCHAIbAhwCHEIbAhxCHIIbAhyCG0Icwh0CHUIcwh1CHYIcwh2CHcIcwh3CHgIcwh4CHkIcwh5CHQIegh7CHwIegh8CH0IfQh8CH4IfQh+CH8Ifwh+CIAIfwiACIEIgQiACIIIgQiCCIMIgwiCCIQIgwiECIUIhQiECIYIhQiGCIcIewiICIkIewiJCHwIfAiJCIoIfAiKCH4IfgiKCIsIfgiLCIAIgAiLCIwIgAiMCIIIggiMCI0IggiNCIQIhAiNCI4IhAiOCIYIjwiQCJEIjwiRCJIIjwiSCJMIjwiTCJQIjwiUCJUIjwiVCJAIlgiXCJgIlgiYCJkIlgiZCJoIlgiaCJsIlgibCJwIlgicCJcInQieCJ8InQifCKAIoAifCKEIoAihCKIIogihCKMIogijCKQIpAijCKUIpAilCKYIpgilCKcIpginCKgIqAinCKkIqAipCKoIngirCKwIngisCJ8InwisCK0InwitCKEIoQitCK4IoQiuCKMIowiuCK8IowivCKUIpQivCLAIpQiwCKcIpwiwCLEIpwixCKkIsgizCLQIsgi0CLUIsgi1CLYIsgi2CLcIsgi3CLgIsgi4CLMIuQi6CLsIuQi7CLwIuQi8CL0IuQi9CL4IuQi+CL8IuQi/CLoIwAjBCMIIwAjCCMMIwwjCCMQIwwjECMUIxQjECMYIxQjGCMcIxwjGCMgIxwjICMkIyQjICMoIyQjKCMsIywjKCMwIywjMCM0IwQjOCM8IwQjPCMIIwgjPCNAIwgjQCMQIxAjQCNEIxAjRCMYIxgjRCNIIxgjSCMgIyAjSCNMIyAjTCMoIygjTCNQIygjUCMwI1QjWCNcI1QjXCNgI1QjYCNkI1QjZCNoI1QjaCNsI1QjbCNYI3AjdCN4I3AjeCN8I3AjfCOAI3AjgCOEI3AjhCOII3AjiCN0I4wjkCOUI4wjlCOYI5gjlCOcI5gjnCOgI6AjnCOkI6AjpCOoI6gjpCOsI6gjrCOwI7AjrCO0I7AjtCO4I7gjtCO8I7gjvCPAI5AjxCPII5AjyCOUI5QjyCPMI5QjzCOcI5wjzCPQI5wj0COkI6Qj0CPUI6Qj1COsI6wj1CPYI6wj2CO0I7Qj2CPcI7Qj3CO8I+Aj5CPoI+Aj6CPsI+Aj7CPwI+Aj8CP0I+Aj9CP4I+Aj+CPkI/wgACQEJ/wgBCQIJ/wgCCQMJ/wgDCQQJ/wgECQUJ/wgFCQAJBgkHCQgJBgkICQkJCQkICQoJCQkKCQsJCwkKCQwJCwkMCQ0JDQkMCQ4JDQkOCQ8JDwkOCRAJDwkQCREJEQkQCRIJEQkSCRMJBwkUCRUJBwkVCQgJCAkVCRYJCAkWCQoJCgkWCRcJCgkXCQwJDAkXCRgJDAkYCQ4JDgkYCRkJDgkZCRAJEAkZCRoJEAkaCRIJGwkcCR0JGwkdCR4JGwkeCR8JGwkfCSAJGwkgCSEJGwkhCRwJIgkjCSQJIgkkCSUJIgklCSYJIgkmCScJIgknCSgJIgkoCSMJKQkqCSsJKQkrCSwJLAkrCS0JLAktCS4JLgktCS8JLgkvCTAJMAkvCTEJMAkxCTIJMgkxCTMJMgkzCTQJNAkzCTUJNAk1CTYJKgk3CTgJKgk4CSsJKwk4CTkJKwk5CS0JLQk5CToJLQk6CS8JLwk6CTsJLwk7CTEJMQk7CTwJMQk8CTMJMwk8CT0JMwk9CTUJPgk/CUAJPglACUEJPglBCUIJPglCCUMJPglDCUQJPglECT8JRQlGCUcJRQlHCUgJRQlICUkJRQlJCUoJRQlKCUsJRQlLCUYJTAlNCU4JTAlOCU8JTwlOCVAJTwlQCVEJUQlQCVIJUQlSCVMJUwlSCVQJUwlUCVUJVQlUCVYJVQlWCVcJVwlWCVgJVwlYCVkJTQlaCVsJTQlbCU4JTglbCVwJTglcCVAJUAlcCV0JUAldCVIJUgldCV4JUgleCVQJVAleCV8JVAlfCVYJVglfCWAJVglgCVgJYQliCWMJYQljCWQJYQlkCWUJYQllCWYJYQlmCWcJYQlnCWIJaAlpCWoJaAlqCWsJaAlrCWwJaAlsCW0JaAltCW4JaAluCWkJbwlwCXEJbwlxCXIJcglxCXMJcglzCXQJdAlzCXUJdAl1CXYJdgl1CXcJdgl3CXgJeAl3CXkJeAl5CXoJegl5CXsJegl7CXwJcAl9CX4JcAl+CXEJcQl+CX8JcQl/CXMJcwl/CYAJcwmACXUJdQmACYEJdQmBCXcJdwmBCYIJdwmCCXkJeQmCCYMJeQmDCXsJhAmFCYYJhAmGCYcJhAmHCYgJhAmICYkJhAmJCYoJhAmKCYUJiwmMCY0JiwmNCY4JiwmOCY8JiwmPCZAJiwmQCZEJiwmRCYwJkgmTCZQJkgmUCZUJlQmUCZYJlQmWCZcJlwmWCZgJlwmYCZkJmQmYCZoJmQmaCZsJmwmaCZwJmwmcCZ0JnQmcCZ4JnQmeCZ8JkwmgCaEJkwmhCZQJlAmhCaIJlAmiCZYJlgmiCaMJlgmjCZgJmAmjCaQJmAmkCZoJmgmkCaUJmgmlCZwJnAmlCaYJnAmmCZ4JpwmoCakJpwmpCaoJpwmqCasJpwmrCawJpwmsCa0JpwmtCagJrgmvCbAJrgmwCbEJrgmxCbIJrgmyCbMJrgmzCbQJrgm0Ca8JtQm2CbcJtQm3CbgJuAm3CbkJuAm5CboJugm5CbsJugm7CbwJvAm7Cb0JvAm9Cb4Jvgm9Cb8Jvgm/CcAJwAm/CcEJwAnBCcIJtgnDCcQJtgnECbcJtwnECcUJtwnFCbkJuQnFCcYJuQnGCbsJuwnGCccJuwnHCb0JvQnHCcgJvQnICb8JvwnICckJvwnJCcEJygnLCcwJygnMCc0JygnNCc4JygnOCc8JygnPCdAJygnQCcsJ0QnSCdMJ0QnTCdQJ0QnUCdUJ0QnVCdYJ0QnWCdcJ0QnXCdIJ"],"loaf":[294,1170,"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GAA2ADcAGAA3ABoAGgA3ADgAGgA4ABwAHAA4ADkAHAA5AB4AHgA5ADoAHgA6ACAAIAA6ADsAIAA7ACIAIgA7ADwAIgA8ACQAJAA8AD0AJAA9ACYAJgA9AD4AJgA+ACgAKgA/AEAAKgBAACsAKwBAAEEAKwBBACwALABBAEIALABCAC0ALQBCAEMALQBDAC4ALgBDAEQALgBEAC8ALwBEAEUALwBFADAAMABFAEYAMABGADEAMQBGAEcAMQBHADIAMgBHAEgAMgBIADMAMwBIAEkAMwBJADQANABJAEoANABKADUANQBKAEsANQBLADYANgBLAEwANgBMADcANwBMAE0ANwBNADgAOABNAE4AOABOADkAOQBOAE8AOQBPADoAOgBPAFAAOgBQADsAOwBQAFEAOwBRADwAPABRAFIAPABSAD0APQBSAFMAPQBTAD4APwBUAFUAPwBVAEAAQABVAFYAQABWAEEAQQBWAFcAQQBXAEIAQgBXAFgAQgBYAEMAQwBYAFkAQwBZAEQARABZAFoARABaAEUARQBaAFsARQBbAEYARgBbAFwARgBcAEcARwBcAF0ARwBdAEgASABdAF4ASABeAEkASQBeAF8ASQBfAEoASgBfAGAASgBgAEsASwBgAGEASwBhAEwATABhAGIATABiAE0ATQBiAGMATQBjAE4ATgBjAGQATgBkAE8ATwBkAGUATwBlAFAAUABlAGYAUABmAFEAUQBmAGcAUQBnAFIAUgBnAGgAUgBoAFMAVABpAGoAVABqAFUAVQBqAGsAVQBrAFYAVgBrAGwAVgBsAFcAVwBsAG0AVwBtAFgAWABtAG4AWABuAFkAWQBuAG8AWQBvAFoAWgBvAHAAWgBwAFsAWwBwAHEAWwBxAFwAXABxAHIAXAByAF0AXQByAHMAXQBzAF4AXgBzAHQAXgB0AF8AXwB0AHUAXwB1AGAAYAB1AHYAYAB2AGEAYQB2AHcAYQB3AGIAYgB3AHgAYgB4AGMAYwB4AHkAYwB5AGQAZAB5AHoAZAB6AGUAZQB6AHsAZQB7AGYAZgB7AHwAZgB8AGcAZwB8AH0AZwB9AGgAfgB/AIAAfgCAAIEAfgCBAIIAfgCCAIMAfgCDAIQAfgCEAIUAfgCFAIYAfgCGAIcAfgCHAIgAfgCIAIkAfgCJAIoAfgCKAIsAfgCLAIwAfgCMAI0AfgCNAI4AfgCOAI8AfgCPAJAAfgCQAJEAfgCRAJIAfgCSAH8AkwCUAJUAkwCVAJYAkwCWAJcAkwCXAJgAkwCYAJkAkwCZAJoAkwCaAJsAkwCbAJwAkwCcAJ0AkwCdAJ4AkwCeAJ8AkwCfAKAAkwCgAKEAkwChAKIAkwCiAKMAkwCjAKQAkwCkAKUAkwClAKYAkwCmAKcAkwCnAJQAqACpAKoAqACqAKsArACtAKkArACpAKgArgCvAK0ArgCtAKwAsACxAK8AsACvAK4AsgCzALEAsgCxALAAqQC0ALUAqQC1AKoArQC2ALQArQC0AKkArwC3ALYArwC2AK0AsQC4ALcAsQC3AK8AswC5ALgAswC4ALEAtAC6ALsAtAC7ALUAtgC8ALoAtgC6ALQAtwC9ALwAtwC8ALYAuAC+AL0AuAC9ALcAuQC/AL4AuQC+ALgAugDAAMEAugDBALsAvADCAMAAvADAALoAvQDDAMIAvQDCALwAvgDEAMMAvgDDAL0AvwDFAMQAvwDEAL4AxgDHAMgAyQDGAMgAygDJAMgAywDKAMgAxwDLAMgAzADNAM4AzwDMAM4A0ADPAM4A0QDQAM4AzQDRAM4A0gDTANQA0gDUANUA1gDXANMA1gDTANIA2ADZANcA2ADXANYA2gDbANkA2gDZANgA3ADdANsA3ADbANoA0wDeAN8A0wDfANQA1wDgAN4A1wDeANMA2QDhAOAA2QDgANcA2wDiAOEA2wDhANkA3QDjAOIA3QDiANsA3gDkAOUA3gDlAN8A4ADmAOQA4ADkAN4A4QDnAOYA4QDmAOAA4gDoAOcA4gDnAOEA4wDpAOgA4wDoAOIA5ADqAOsA5ADrAOUA5gDsAOoA5gDqAOQA5wDtAOwA5wDsAOYA6ADuAO0A6ADtAOcA6QDvAO4A6QDuAOgA8ADxAPIA8wDwAPIA9ADzAPIA9QD0APIA8QD1APIA9gD3APgA+QD2APgA+gD5APgA+wD6APgA9wD7APgA/AD9AP4A/AD+AP8AAAEBAf0AAAH9APwAAgEDAQEBAgEBAQABBAEFAQMBBAEDAQIBBgEHAQUBBgEFAQQB/QAIAQkB/QAJAf4AAQEKAQgBAQEIAf0AAwELAQoBAwEKAQEBBQEMAQsBBQELAQMBBwENAQwBBwEMAQUBCAEOAQ8BCAEPAQkBCgEQAQ4BCgEOAQgBCwERARABCwEQAQoBDAESAREBDAERAQsBDQETARIBDQESAQwBDgEUARUBDgEVAQ8BEAEWARQBEAEUAQ4BEQEXARYBEQEWARABEgEYARcBEgEXAREBEwEZARgBEwEYARIBGgEbARwBHQEaARwBHgEdARwBHwEeARwBGwEfARwBIAEhASIBIwEgASIBJAEjASIBJQEkASIBIQElASIB"],"cup":[376,1566,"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GAAXABgAGQAZABgAGgAZABoAGwAbABoAHAAbABwAHQAdABwAHgAdAB4AHwAfAB4AIAAfACAAIQAhACAAIgAhACIAIwAjACIAJAAjACQAJQAlACQAJgAlACYAJwAnACYAKAAnACgAKQABACoAKwABACsAAgACACsALAACACwABAAEACwALQAEAC0ABgAGAC0ALgAGAC4ACAAIAC4ALwAIAC8ACgAKAC8AMAAKADAADAAMADAAMQAMADEADgAOADEAMgAOADIAEAAQADIAMwAQADMAEgASADMANAASADQAFAAUADQANQAUADUAFgAWADUANgAWADYAGAAYADYANwAYADcAGgAaADcAOAAaADgAHAAcADgAOQAcADkAHgAeADkAOgAeADoAIAAgADoAOwAgADsAIgAiADsAPAAiADwAJAAkADwAPQAkAD0AJgAmAD0APgAmAD4AKAAqAD8AQAAqAEAAKwArAEAAQQArAEEALAAsAEEAQgAsAEIALQAtAEIAQwAtAEMALgAuAEMARAAuAEQALwAvAEQARQAvAEUAMAAwAEUARgAwAEYAMQAxAEYARwAxAEcAMgAyAEcASAAyAEgAMwAzAEgASQAzAEkANAA0AEkASgA0AEoANQA1AEoASwA1AEsANgA2AEsATAA2AEwANwA3AEwATQA3AE0AOAA4AE0ATgA4AE4AOQA5AE4ATwA5AE8AOgA6AE8AUAA6AFAAOwA7AFAAUQA7AFEAPAA8AFEAUgA8AFIAPQA9AFIAUwA9AFMAPgA/AFQAVQA/AFUAQABAAFUAVgBAAFYAQQBBAFYAVwBBAFcAQgBCAFcAWABCAFgAQwBDAFgAWQBDAFkARABEAFkAWgBEAFoARQBFAFoAWwBFAFsARgBGAFsAXABGAFwARwBHAFwAXQBHAF0ASABIAF0AXgBIAF4ASQBJAF4AXwBJAF8ASgBKAF8AYABKAGAASwBLAGAAYQBLAGEATABMAGEAYgBMAGIATQBNAGIAYwBNAGMATgBOAGMAZABOAGQATwBPAGQAZQBPAGUAUABQAGUAZgBQAGYAUQBRAGYAZwBRAGcAUgBSAGcAaABSAGgAUwBUAGkAagBUAGoAVQBVAGoAawBVAGsAVgBWAGsAbABWAGwAVwBXAGwAbQBXAG0AWABYAG0AbgBYAG4AWQBZAG4AbwBZAG8AWgBaAG8AcABaAHAAWwBbAHAAcQBbAHEAXABcAHEAcgBcAHIAXQBdAHIAcwBdAHMAXgBeAHMAdABeAHQAXwBfAHQAdQBfAHUAYABgAHUAdgBgAHYAYQBhAHYAdwBhAHcAYgBiAHcAeABiAHgAYwBjAHgAeQBjAHkAZABkAHkAegBkAHoAZQBlAHoAewBlAHsAZgBmAHsAfABmAHwAZwBnAHwAfQBnAH0AaABpAH4AfwBpAH8AagBqAH8AgABqAIAAawBrAIAAgQBrAIEAbABsAIEAggBsAIIAbQBtAIIAgwBtAIMAbgBuAIMAhABuAIQAbwBvAIQAhQBvAIUAcABwAIUAhgBwAIYAcQBxAIYAhwBxAIcAcgByAIcAiAByAIgAcwBzAIgAiQBzAIkAdAB0AIkAigB0AIoAdQB1AIoAiwB1AIsAdgB2AIsAjAB2AIwAdwB3AIwAjQB3AI0AeAB4AI0AjgB4AI4AeQB5AI4AjwB5AI8AegB6AI8AkAB6AJAAewB7AJAAkQB7AJEAfAB8AJEAkgB8AJIAfQB+AJMAlAB+AJQAfwB/AJQAlQB/AJUAgACAAJUAlgCAAJYAgQCBAJYAlwCBAJcAggCCAJcAmACCAJgAgwCDAJgAmQCDAJkAhACEAJkAmgCEAJoAhQCFAJoAmwCFAJsAhgCGAJsAnACGAJwAhwCHAJwAnQCHAJ0AiACIAJ0AngCIAJ4AiQCJAJ4AnwCJAJ8AigCKAJ8AoACKAKAAiwCLAKAAoQCLAKEAjACMAKEAogCMAKIAjQCNAKIAowCNAKMAjgCOAKMApACOAKQAjwCPAKQApQCPAKUAkACQAKUApgCQAKYAkQCRAKYApwCRAKcAkgCoAKkAqgCoAKoAqwCoAKsArACoAKwArQCoAK0ArgCoAK4ArwCoAK8AsACoALAAsQCoALEAsgCoALIAswCoALMAtACoALQAtQCoALUAtgCoALYAtwCoALcAuACoALgAuQCoALkAugCoALoAuwCoALsAvACoALwAqQC9AL4AvwC9AL8AwAC9AMAAwQC9AMEAwgC9AMIAwwC9AMMAxAC9AMQAxQC9AMUAxgC9AMYAxwC9AMcAyAC9AMgAyQC9AMkAygC9AMoAywC9AMsAzAC9AMwAzQC9AM0AzgC9AM4AzwC9AM8A0AC9ANAA0QC9ANEAvgDSANMA1ADSANQA1QDVANQA1gDVANYA1wDXANYA2ADXANgA2QDZANgA2gDZANoA2wDbANoA3ADbANwA3QDdANwA3gDdAN4A3wDfAN4A4ADfAOAA4QDhAOAA4gDhAOIA4wDjAOIA5ADjAOQA5QDlAOQA5gDlAOYA5wDnAOYA6ADnAOgA6QDpAOgA6gDpAOoA6wDrAOoA7ADrAOwA7QDtAOwA7gDtAO4A7wDvAO4A8ADvAPAA8QDxAPAA8gDxAPIA8wDzAPIA9ADzAPQA9QD1APQA9gD1APYA9wD4APkA+gD4APoA+wD4APsA/AD4APwA/QD4AP0A/gD4AP4A/wD4AP8AAAH4AAABAQH4AAEBAgH4AAIBAwH4AAMBBAH4AAQBBQH4AAUBBgH4AAYBBwH4AAcBCAH4AAgBCQH4AAkBCgH4AAoB+QALAQwBDQELAQ0BDgELAQ4BDwELAQ8BEAELARABEQELAREBEgELARIBEwELARMBFAELARQBFQELARUBFgELARYBFwELARcBGAELARgBGQELARkBGgELARoBGwELARsBHAELARwBHQELAR0BDAEeAR8BIAEeASABIQEiASMBHwEiAR8BHgEkASUBIwEkASMBIgEmAScBJQEmASUBJAEoASkBJwEoAScBJgEfASoBKwEfASsBIAEjASwBKgEjASoBHwElAS0BLAElASwBIwEnAS4BLQEnAS0BJQEpAS8BLgEpAS4BJwEqATABMQEqATEBKwEsATIBMAEsATABKgEtATMBMgEtATIBLAEuATQBMwEuATMBLQEvATUBNAEvATQBLgEwATYBNwEwATcBMQEyATgBNgEyATYBMAEzATkBOAEzATgBMgE0AToBOQE0ATkBMwE1ATsBOgE1AToBNAE2ATwBPQE2AT0BNwE4AT4BPAE4ATwBNgE5AT8BPgE5AT4BOAE6AUABPwE6AT8BOQE7AUEBQAE7AUABOgE8AUIBQwE8AUMBPQE+AUQBQgE+AUIBPAE/AUUBRAE/AUQBPgFAAUYBRQFAAUUBPwFBAUcBRgFBAUYBQAFCAUgBSQFCAUkBQwFEAUoBSAFEAUgBQgFFAUsBSgFFAUoBRAFGAUwBSwFGAUsBRQFHAU0BTAFHAUwBRgFIAU4BTwFIAU8BSQFKAVABTgFKAU4BSAFLAVEBUAFLAVABSgFMAVIBUQFMAVEBSwFNAVMBUgFNAVIBTAFOAVQBVQFOAVUBTwFQAVYBVAFQAVQBTgFRAVcBVgFRAVYBUAFSAVgBVwFSAVcBUQFTAVkBWAFTAVgBUgFUAVoBWwFUAVsBVQFWAVwBWgFWAVoBVAFXAV0BXAFXAVwBVgFYAV4BXQFYAV0BVwFZAV8BXgFZAV4BWAFaAWABYQFaAWEBWwFcAWIBYAFcAWABWgFdAWMBYgFdAWIBXAFeAWQBYwFeAWMBXQFfAWUBZAFfAWQBXgFgAWYBZwFgAWcBYQFiAWgBZgFiAWYBYAFjAWkBaAFjAWgBYgFkAWoBaQFkAWkBYwFlAWsBagFlAWoBZAFsAW0BbgFvAWwBbgFwAW8BbgFxAXABbgFtAXEBbgFyAXMBdAF1AXIBdAF2AXUBdAF3AXYBdAFzAXcBdAE="],"runner":[1572,6312,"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UwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFgAVwBYAFkAAQBaAFsAAQBbAAIAAgBbAFwAAgBcAAQABABcAF0ABABdAAYABgBdAF4ABgBeAAgACABeAF8ACABfAAoACgBfAGAACgBgAAwADABgAGEADABhAA4ADgBhAGIADgBiABAAEABiAGMAEABjABIAEgBjAGQAEgBkABQAFABkAGUAFABlABYAFgBlAGYAFgBmABgAGABmAGcAGABnABoAGgBnAGgAGgBoABwAHABoAGkAHABpAB4AHgBpAGoAHgBqACAAIABqAGsAIABrACIAIgBrAGwAIgBsACQAJABsAG0AJABtACYAJgBtAG4AJgBuACgAKABuAG8AKABvACoAKgBvAHAAKgBwACwALABwAHEALABxAC4ALgBxAHIALgByADAAMAByAHMAMABzADIAMgBzAHQAMgB0ADQANAB0AHUANAB1ADYANgB1AHYANgB2ADgAOAB2AHcAOAB3ADoAOgB3AHgAOgB4ADwAPAB4AHkAPAB5AD4APgB5AHoAPgB6AEAAQAB6AHsAQAB7AEIAQgB7AHwAQgB8AEQARAB8AH0ARAB9AEYARgB9AH4ARgB+AEgASAB+AH8ASAB/AEoASgB/AIAASgCAAEwATACAAIEATACBAE4ATgCBAIIATgCCAFAAUACCAIMAUACDAFIAUgCDAIQAUgCEAFQAVACEAIUAVACFAFYAVgCFAIYAVgCGAFgAWgCHAIgAWgCIAFsAWwCIAIkAWwCJAFwAXACJAIoAXACKAF0AXQCKAIsAXQCLAF4AXgCLAIwAXgCMAF8AXwCMAI0AXwCNAGAAYACNAI4AYACOAGEAYQCOAI8AYQCPAGIAYgCPAJAAYgCQAGMAYwCQAJEAYwCRAGQAZACRAJIAZACSAGUAZQCSAJMAZQCTAGYAZgCTAJQAZgCUAGcAZwCUAJUAZwCVAGgAaACVAJYAaACWAGkAaQCWAJcAaQCXAGoAagCXAJgAagCYAGsAawCYAJkAawCZAGwAbACZAJoAbACaAG0AbQCaAJsAbQCbAG4AbgCbAJwAbgCcAG8AbwCcAJ0AbwCdAHAAcACdAJ4AcACeAHEAcQCeAJ8AcQCfAHIAcgCfAKAAcgCgAHMAcwCgAKEAcwChAHQAdAChAKIAdACiAHUAdQCiAKMAdQCjAHYAdgCjAKQAdgCkAHcAdwCkAKUAdwClAHgAeAClAKYAeACmAHkAeQCmAKcAeQCnAHoAegCnAKgAegCoAHsAewCoAKkAewCpAHwAfACpAKoAfACqAH0AfQCqAKsAfQCrAH4AfgCrAKwAfgCsAH8AfwCsAK0AfwCtAIAAgACtAK4AgACuAIEAgQCuAK8AgQCvAIIAggCvALAAggCwAIMAgwCwALEAgwCxAIQAhACxALIAhACyAIUAhQCyALMAhQCzAIYAhwC0ALUAhwC1AIgAiAC1ALYAiAC2AIkAiQC2ALcAiQC3AIoAigC3ALgAigC4AIsAiwC4ALkAiwC5AIwAjAC5ALoAjAC6AI0AjQC6ALsAjQC7AI4AjgC7ALwAjgC8AI8AjwC8AL0AjwC9AJAAkAC9AL4AkAC+AJEAkQC+AL8AkQC/AJIAkgC/AMAAkgDAAJMAkwDAAMEAkwDBAJQAlADBAMIAlADCAJUAlQDCAMMAlQDDAJYAlgDDAMQAlgDEAJcAlwDEAMUAlwDFAJgAmADFAMYAmADGAJkAmQDGAMcAmQDHAJoAmgDHAMgAmgDIAJsAmwDIAMkAmwDJAJwAnADJAMoAnADKAJ0AnQDKAMsAnQDLAJ4AngDLAMwAngDMAJ8AnwDMAM0AnwDNAKAAoADNAM4AoADOAKEAoQDOAM8AoQDPAKIAogDPANAAogDQAKMAowDQANEAowDRAKQApADRANIApADSAKUApQDSANMApQDTAKYApgDTANQApgDUAKcApwDUANUApwDVAKgAqADVANYAqADWAKkAqQDWANcAqQDXAKoAqgDXANgAqgDYAKsAqwDYANkAqwDZAKwArADZANoArADaAK0ArQDaANsArQDbAK4ArgDbANwArgDcAK8ArwDcAN0ArwDdALAAsADdAN4AsADeALEAsQDeAN8AsQDfALIAsgDfAOAAsgDgALMAtADhAOIAtADiALUAtQDiAOMAtQDjALYAtgDjAOQAtgDkALcAtwDkAOUAtwDlALgAuADlAOYAuADmALkAuQDmAOcAuQDnALoAugDnAOgAugDoALsAuwDoAOkAuwDpALwAvADpAOoAvADqAL0AvQDqAOsAvQDrAL4AvgDrAOwAvgDsAL8AvwDsAO0AvwDtAMAAwADtAO4AwADuAMEAwQDuAO8AwQDvAMIAwgDvAPAAwgDwAMMAwwDwAPEAwwDxAMQAxADxAPIAxADyAMUAxQDyAPMAxQDzAMYAxgDzAPQAxgD0AMcAxwD0APUAxwD1AMgAyAD1APYAyAD2AMkAyQD2APcAyQD3AMoAygD3APgAygD4AMsAywD4APkAywD5AMwAzAD5APoAzAD6AM0AzQD6APsAzQD7AM4AzgD7APwAzgD8AM8AzwD8AP0AzwD9ANAA0AD9AP4A0AD+ANEA0QD+AP8A0QD/ANIA0gD/AAAB0gAAAdMA0wAAAQEB0wABAdQA1AABAQIB1AACAdUA1QACAQMB1QADAdYA1gADAQQB1gAEAdcA1wAEAQUB1wAFAdgA2AAFAQYB2AAGAdkA2QAGAQcB2QAHAdoA2gAHAQgB2gAIAdsA2wAIAQkB2wAJAdwA3AAJAQoB3AAKAd0A3QAKAQsB3QALAd4A3gALAQwB3gAMAd8A3wAMAQ0B3wANAeAA4QAOAQ8B4QAPAeIA4gAPARAB4gAQAeMA4wAQAREB4wARAeQA5AARARIB5AASAeUA5QASARMB5QATAeYA5gATARQB5gAUAecA5wAUARUB5wAVAegA6AAVARYB6AAWAekA6QAWARcB6QAXAeoA6gAXARgB6gAYAesA6wAYARkB6wAZAewA7AAZARoB7AAaAe0A7QAaARsB7QAbAe4A7gAbARwB7gAcAe8A7wAcAR0B7wAdAfAA8AAdAR4B8AAeAfEA8QAeAR8B8QAfAfIA8gAfASAB8gAgAfMA8wAgASEB8wAhAfQA9AAhASIB9AAiAfUA9QAiASMB9QAjAfYA9gAjASQB9gAkAfcA9wAkASUB9wAlAfgA+AAlASYB+AAmAfkA+QAmAScB+QAnAfoA+gAnASgB+gAoAfsA+wAoASkB+wApAfwA/AApASoB/AAqAf0A/QAqASsB/QArAf4A/gArASwB/gAsAf8A/wAsAS0B/wAtAQABAAEtAS4BAAEuAQEBAQEuAS8BAQEvAQIBAgEvATABAgEwAQMBAwEwATEBAwExAQQBBAExATIBBAEyAQUBBQEyATMBBQEzAQYBBgEzATQBBgE0AQcBBwE0ATUBBwE1AQgBCAE1ATYBCAE2AQkBCQE2ATcBCQE3AQoBCgE3ATgBCgE4AQsBCwE4ATkBCwE5AQwBDAE5AToBDAE6AQ0BDgE7ATwBDgE8AQ8BDwE8AT0BDwE9ARABEAE9AT4BEAE+AREBEQE+AT8BEQE/ARIBEgE/AUABEgFAARMBEwFAAUEBEwFBARQBFAFBAUIBFAFCARUBFQFCAUMBFQFDARYBFgFDAUQBFgFEARcBFwFEAUUBFwFFARgBGAFFAUYBGAFGARkBGQFGAUcBGQFHARoBGgFHAUgBGgFIARsBGwFIAUkBGwFJARwBHAFJAUoBHAFKAR0BHQFKAUsBHQFLAR4BHgFLAUwBHgFMAR8BHwFMAU0BHwFNASABIAFNAU4BIAFOASEBIQFOAU8BIQFPASIBIgFPAVABIgFQASMBIwFQAVEBIwFRASQBJAFRAVIBJAFSASUBJQFSAVMBJQFTASYBJgFTAVQBJgFUAScBJwFUAVUBJwFVASgBKAFVAVYBKAFWASkBKQFWAVcBKQFXASoBKgFXAVgBKgFYASsBKwFYAVkBKwFZASwBLAFZAVoBLAFaAS0BLQFaAVsBLQFbAS4BLgFbAVwBLgFcAS8BLwFcAV0BLwFdATABMAFdAV4BMAFeATEBMQFeAV8BMQFfATIBMgFfAWABMgFgATMBMwFgAWEBMwFhATQBNAFhAWIBNAFiATUBNQFiAWMBNQFjATYBNgFjAWQBNgFkATcBNwFkAWUBNwFlATgBOAFlAWYBOAFmATkBOQFmAWcBOQFnAToBaAFpAWoBaAFqAWsBaAFrAWwBaAFsAW0BaAFtAW4BaAFuAW8BaAFvAXABaAFwAXEBaAFxAXIBaAFyAXMBaAFzAXQBaAF0AXUBaAF1AXYBaAF2AXcBaAF3AXgBaAF4AXkBaAF5AXoBaAF6AXsBaAF7AXwBaAF8AX0BaAF9AX4BaAF+AX8BaAF/AYABaAGAAYEBaAGBAYIBaAGCAYMBaAGDAYQBaAGEAYUBaAGFAYYBaAGGAYcBaAGHAYgBaAGIAYkBaAGJAYoBaAGKAYsBaAGLAYwBaAGMAY0BaAGNAY4BaAGOAY8BaAGPAZABaAGQAZEBaAGRAZIBaAGSAZMBaAGTAZQBaAGUAWkBlQGWAZcBlQGXAZgBlQGYAZkBlQGZAZoBlQGaAZsBlQGbAZwBlQGcAZ0BlQGdAZ4BlQGeAZ8BlQGfAaABlQGgAaEBlQGhAaIBlQGiAaMBlQGjAaQBlQGkAaUBlQGlAaYBlQGmAacBlQGnAagBlQGoAakBlQGpAaoBlQGqAasBlQGrAawBlQGsAa0BlQGtAa4BlQGuAa8BlQGvAbABlQGwAbEBlQGxAbIBlQGyAbMBlQGzAbQBlQG0AbUBlQG1AbYBlQG2AbcBlQG3AbgBlQG4AbkBlQG5AboBlQG6AbsBlQG7AbwBlQG8Ab0BlQG9Ab4BlQG+Ab8BlQG/AcABlQHAAcEBlQHBAZYBwgHDAcQBwgHEAcUBxQHEAcYBxQHGAccBxwHGAcgBxwHIAckByQHIAcoByQHKAcsBywHKAcwBywHMAc0BzQHMAc4BzQHOAc8BzwHOAdABzwHQAdEB0QHQAdIB0QHSAdMB0wHSAdQB0wHUAdUB1QHUAdYB1QHWAdcB1wHWAdgB1wHYAdkB2QHYAdoB2QHaAdsB2wHaAdwB2wHcAd0B3QHcAd4B3QHeAd8B3wHeAeAB3wHgAeEB4QHgAeIB4QHiAeMB4wHiAeQB4wHkAeUB5QHkAeYB5QHmAecB5wHmAegB5wHoAekB6QHoAeoB6QHqAesB6wHqAewB6wHsAe0B7QHsAe4B7QHuAe8B7wHuAfAB7wHwAfEB8QHwAfIB8QHyAfMB8wHyAfQB8wH0AfUB9QH0AfYB9QH2AfcB9wH2AfgB9wH4AfkB+QH4AfoB+QH6AfsB+wH6AfwB+wH8Af0B/QH8Af4B/QH+Af8B/wH+AQAC/wEAAgECAQIAAgICAQICAgMCAwICAgQCAwIEAgUCBQIEAgYCBQIGAgcCBwIGAggCBwIIAgkCCQIIAgoCCQIKAgsCCwIKAgwCCwIMAg0CDQIMAg4CDQIOAg8CDwIOAhACDwIQAhECEQIQAhICEQISAhMCwwEUAhUCwwEVAsQBxAEVAhYCxAEWAsYBxgEWAhcCxgEXAsgByAEXAhgCyAEYAsoBygEYAhkCygEZAswBzAEZAhoCzAEaAs4BzgEaAhsCzgEbAtAB0AEbAhwC0AEcAtIB0gEcAh0C0gEdAtQB1AEdAh4C1AEeAtYB1gEeAh8C1gEfAtgB2AEfAiAC2AEgAtoB2gEgAiEC2gEhAtwB3AEhAiIC3AEiAt4B3gEiAiMC3gEjAuAB4AEjAiQC4AEkAuIB4gEkAiUC4gElAuQB5AElAiYC5AEmAuYB5gEmAicC5gEnAugB6AEnAigC6AEoAuoB6gEoAikC6gEpAuwB7AEpAioC7AEqAu4B7gEqAisC7gErAvAB8AErAiwC8AEsAvIB8gEsAi0C8gEtAvQB9AEtAi4C9AEuAvYB9gEuAi8C9gEvAvgB+AEvAjAC+AEwAvoB+gEwAjEC+gExAvwB/AExAjIC/AEyAv4B/gEyAjMC/gEzAgACAAIzAjQCAAI0AgICAgI0AjUCAgI1AgQCBAI1AjYCBAI2AgYCBgI2AjcCBgI3AggCCAI3AjgCCAI4AgoCCgI4AjkCCgI5AgwCDAI5AjoCDAI6Ag4CDgI6AjsCDgI7AhACEAI7AjwCEAI8AhICFAI9Aj4CFAI+AhUCFQI+Aj8CFQI/AhYCFgI/AkACFgJAAhcCFwJAAkECFwJBAhgCGAJBAkICGAJCAhkCGQJCAkMCGQJDAhoCGgJDAkQCGgJEAhsCGwJEAkUCGwJFAhwCHAJFAkYCHAJGAh0CHQJGAkcCHQJHAh4CHgJHAkgCHgJIAh8CHwJIAkkCHwJJAiACIAJJAkoCIAJKAiECIQJKAksCIQJLAiICIgJLAkwCIgJMAiMCIwJMAk0CIwJNAiQCJAJNAk4CJAJOAiUCJQJOAk8CJQJPAiYCJgJPAlACJgJQAicCJwJQAlECJwJRAigCKAJRAlICKAJSAikCKQJSAlMCKQJTAioCKgJTAlQCKgJUAisCKwJUAlUCKwJVAiwCLAJVAlYCLAJWAi0CLQJWAlcCLQJXAi4CLgJXAlgCLgJYAi8CLwJYAlkCLwJZAjACMAJZAloCMAJaAjECMQJaAlsCMQJbAjICMgJbAlwCMgJcAjMCMwJcAl0CMwJdAjQCNAJdAl4CNAJeAjUCNQJeAl8CNQJfAjYCNgJfAmACNgJgAjcCNwJgAmECNwJhAjgCOAJhAmICOAJiAjkCOQJiAmMCOQJjAjoCOgJjAmQCOgJkAjsCOwJkAmUCOwJlAjwCZgJnAmgCZgJoAmkCZgJpAmoCZgJqAmsCZgJrAmwCZgJsAm0CZgJtAm4CZgJuAm8CZgJvAnACZgJwAnECZgJxAnICZgJyAnMCZgJzAnQCZgJ0AnUCZgJ1AnYCZgJ2AncCZgJ3AngCZgJ4AnkCZgJ5AnoCZgJ6AnsCZgJ7AnwCZgJ8An0CZgJ9An4CZgJ+An8CZgJ/AoACZgKAAoECZgKBAoICZgKCAoMCZgKDAoQCZgKEAoUCZgKFAoYCZgKGAocCZgKHAogCZgKIAokCZgKJAooCZgKKAosCZgKLAowCZgKMAo0CZgKNAo4CZgKOAmcCjwKQApECjwKRApICjwKSApMCjwKTApQCjwKUApUCjwKVApYCjwKWApcCjwKXApgCjwKYApkCjwKZApoCjwKaApsCjwKbApwCjwKcAp0CjwKdAp4CjwKeAp8CjwKfAqACjwKgAqECjwKhAqICjwKiAqMCjwKjAqQCjwKkAqUCjwKlAqYCjwKmAqcCjwKnAqgCjwKoAqkCjwKpAqoCjwKqAqsCjwKrAqwCjwKsAq0CjwKtAq4CjwKuAq8CjwKvArACjwKwArECjwKxArICjwKyArMCjwKzArQCjwK0ArUCjwK1ArYCjwK2ArcCjwK3ApACuAK5AroCuAK6ArsCuwK6ArwCuwK8Ar0CvQK8Ar4CvQK+Ar8CvwK+AsACvwLAAsECwQLAAsICwQLCAsMCwwLCAsQCwwLEAsUCxQLEAsYCxQLGAscCxwLGAsgCxwLIAskCyQLIAsoCyQLKAssCywLKAswCywLMAs0CzQLMAs4CzQLOAs8CzwLOAtACzwLQAtEC0QLQAtIC0QLSAtMC0wLSAtQC0wLUAtUC1QLUAtYC1QLWAtcC1wLWAtgC1wLYAtkC2QLYAtoC2QLaAtsC2wLaAtwC2wLcAt0C3QLcAt4C3QLeAt8C3wLeAuAC3wLgAuEC4QLgAuIC4QLiAuMC4wLiAuQC4wLkAuUC5QLkAuYC5QLmAucC5wLmAugC5wLoAukC6QLoAuoC6QLqAusC6wLqAuwC6wLsAu0C7QLsAu4C7QLuAu8C7wLuAvAC7wLwAvEC8QLwAvIC8QLyAvMC8wLyAvQC8wL0AvUC9QL0AvYC9QL2AvcC9wL2AvgC9wL4AvkC+QL4AvoC+QL6AvsC+wL6AvwC+wL8Av0C/QL8Av4C/QL+Av8C/wL+AgAD/wIAAwEDAQMAAwIDAQMCAwMDAwMCAwQDAwMEAwUDBQMEAwYDBQMGAwcDBwMGAwgDBwMIAwkDuQIKAwsDuQILA7oCugILAwwDugIMA7wCvAIMAw0DvAINA74CvgINAw4DvgIOA8ACwAIOAw8DwAIPA8ICwgIPAxADwgIQA8QCxAIQAxEDxAIRA8YCxgIRAxIDxgISA8gCyAISAxMDyAITA8oCygITAxQDygIUA8wCzAIUAxUDzAIVA84CzgIVAxYDzgIWA9AC0AIWAxcD0AIXA9IC0gIXAxgD0gIYA9QC1AIYAxkD1AIZA9YC1gIZAxoD1gIaA9gC2AIaAxsD2AIbA9oC2gIbAxwD2gIcA9wC3AIcAx0D3AIdA94C3gIdAx4D3gIeA+AC4AIeAx8D4AIfA+IC4gIfAyAD4gIgA+QC5AIgAyED5AIhA+YC5gIhAyID5gIiA+gC6AIiAyMD6AIjA+oC6gIjAyQD6gIkA+wC7AIkAyUD7AIlA+4C7gIlAyYD7gImA/AC8AImAycD8AInA/IC8gInAygD8gIoA/QC9AIoAykD9AIpA/YC9gIpAyoD9gIqA/gC+AIqAysD+AIrA/oC+gIrAywD+gIsA/wC/AIsAy0D/AItA/4C/gItAy4D/gIuAwADAAMuAy8DAAMvAwIDAgMvAzADAgMwAwQDBAMwAzEDBAMxAwYDBgMxAzIDBgMyAwgDCgMzAzQDCgM0AwsDCwM0AzUDCwM1AwwDDAM1AzYDDAM2Aw0DDQM2AzcDDQM3Aw4DDgM3AzgDDgM4Aw8DDwM4AzkDDwM5AxADEAM5AzoDEAM6AxEDEQM6AzsDEQM7AxIDEgM7AzwDEgM8AxMDEwM8Az0DEwM9AxQDFAM9Az4DFAM+AxUDFQM+Az8DFQM/AxYDFgM/A0ADFgNAAxcDFwNAA0EDFwNBAxgDGANBA0IDGANCAxkDGQNCA0MDGQNDAxoDGgNDA0QDGgNEAxsDGwNEA0UDGwNFAxwDHANFA0YDHANGAx0DHQNGA0cDHQNHAx4DHgNHA0gDHgNIAx8DHwNIA0kDHwNJAyADIANJA0oDIANKAyEDIQNKA0sDIQNLAyIDIgNLA0wDIgNMAyMDIwNMA00DIwNNAyQDJANNA04DJANOAyUDJQNOA08DJQNPAyYDJgNPA1ADJgNQAycDJwNQA1EDJwNRAygDKANRA1IDKANSAykDKQNSA1MDKQNTAyoDKgNTA1QDKgNUAysDKwNUA1UDKwNVAywDLANVA1YDLANWAy0DLQNWA1cDLQNXAy4DLgNXA1gDLgNYAy8DLwNYA1kDLwNZAzADMANZA1oDMANaAzEDMQNaA1sDMQNbAzIDXANdA14DXANeA18DXANfA2ADXANgA2EDXANhA2IDXANiA2MDXANjA2QDXANkA2UDXANlA2YDXANmA2cDXANnA2gDXANoA2kDXANpA2oDXANqA2sDXANrA2wDXANsA20DXANtA24DXANuA28DXANvA3ADXANwA3EDXANxA3IDXANyA3MDXANzA3QDXAN0A3UDXAN1A3YDXAN2A3cDXAN3A3gDXAN4A3kDXAN5A3oDXAN6A3sDXAN7A3wDXAN8A30DXAN9A34DXAN+A38DXAN/A4ADXAOAA4EDXAOBA4IDXAOCA4MDXAODA4QDXAOEA10DhQOGA4cDhQOHA4gDhQOIA4kDhQOJA4oDhQOKA4sDhQOLA4wDhQOMA40DhQONA44DhQOOA48DhQOPA5ADhQOQA5EDhQORA5IDhQOSA5MDhQOTA5QDhQOUA5UDhQOVA5YDhQOWA5cDhQOXA5gDhQOYA5kDhQOZA5oDhQOaA5sDhQObA5wDhQOcA50DhQOdA54DhQOeA58DhQOfA6ADhQOgA6EDhQOhA6IDhQOiA6MDhQOjA6QDhQOkA6UDhQOlA6YDhQOmA6cDhQOnA6gDhQOoA6kDhQOpA6oDhQOqA6sDhQOrA6wDhQOsA60DhQOtA4YDrgOvA7ADrgOwA7EDsgOzA68DsgOvA64DtAO1A7MDtAOzA7IDtgO3A7UDtgO1A7QDuAO5A7cDuAO3A7YDrwO6A7sDrwO7A7ADswO8A7oDswO6A68DtQO9A7wDtQO8A7MDtwO+A70DtwO9A7UDuQO/A74DuQO+A7cDugPAA8EDugPBA7sDvAPCA8ADvAPAA7oDvQPDA8IDvQPCA7wDvgPEA8MDvgPDA70DvwPFA8QDvwPEA74DxgPHA8gDyQPGA8gDygPJA8gDywPKA8gDxwPLA8gDzAPNA84DzwPMA84D0APPA84D0QPQA84DzQPRA84D0gPTA9QD0gPUA9UD1gPXA9MD1gPTA9ID2APZA9cD2APXA9YD2gPbA9kD2gPZA9gD3APdA9sD3APbA9oD0wPeA98D0wPfA9QD1wPgA94D1wPeA9MD2QPhA+AD2QPgA9cD2wPiA+ED2wPhA9kD3QPjA+ID3QPiA9sD3gPkA+UD3gPlA98D4APmA+QD4APkA94D4QPnA+YD4QPmA+AD4gPoA+cD4gPnA+ED4wPpA+gD4wPoA+ID6gPrA+wD7QPqA+wD7gPtA+wD7wPuA+wD6wPvA+wD8APxA/ID8wPwA/ID9APzA/ID9QP0A/ID8QP1A/ID9gP3A/gD9gP4A/kD+gP7A/cD+gP3A/YD/AP9A/sD/AP7A/oD/gP/A/0D/gP9A/wDAAQBBP8DAAT/A/4D9wMCBAME9wMDBPgD+wMEBAIE+wMCBPcD/QMFBAQE/QMEBPsD/wMGBAUE/wMFBP0DAQQHBAYEAQQGBP8DAgQIBAkEAgQJBAMEBAQKBAgEBAQIBAIEBQQLBAoEBQQKBAQEBgQMBAsEBgQLBAUEBwQNBAwEBwQMBAYEDgQPBBAEEQQOBBAEEgQRBBAEEwQSBBAEDwQTBBAEFAQVBBYEFwQUBBYEGAQXBBYEGQQYBBYEFQQZBBYEGgQbBBwEGgQcBB0EHgQfBBsEHgQbBBoEIAQhBB8EIAQfBB4EIgQjBCEEIgQhBCAEJAQlBCMEJAQjBCIEGwQmBCcEGwQnBBwEHwQoBCYEHwQmBBsEIQQpBCgEIQQoBB8EIwQqBCkEIwQpBCEEJQQrBCoEJQQqBCMEJgQsBC0EJgQtBCcEKAQuBCwEKAQsBCYEKQQvBC4EKQQuBCgEKgQwBC8EKgQvBCkEKwQxBDAEKwQwBCoEMgQzBDQENQQyBDQENgQ1BDQENwQ2BDQEMwQ3BDQEOAQ5BDoEOwQ4BDoEPAQ7BDoEPQQ8BDoEOQQ9BDoEPgQ/BEAEPgRABEEEQgRDBD8EQgQ/BD4ERARFBEMERARDBEIERgRHBEUERgRFBEQESARJBEcESARHBEYEPwRKBEsEPwRLBEAEQwRMBEoEQwRKBD8ERQRNBEwERQRMBEMERwROBE0ERwRNBEUESQRPBE4ESQROBEcESgRQBFEESgRRBEsETARSBFAETARQBEoETQRTBFIETQRSBEwETgRUBFMETgRTBE0ETwRVBFQETwRUBE4EVgRXBFgEWQRWBFgEWgRZBFgEWwRaBFgEVwRbBFgEXARdBF4EXwRcBF4EYARfBF4EYQRgBF4EXQRhBF4EYgRjBGQEYgRkBGUEZgRnBGMEZgRjBGIEaARpBGcEaARnBGYEagRrBGkEagRpBGgEbARtBGsEbARrBGoEYwRuBG8EYwRvBGQEZwRwBG4EZwRuBGMEaQRxBHAEaQRwBGcEawRyBHEEawRxBGkEbQRzBHIEbQRyBGsEbgR0BHUEbgR1BG8EcAR2BHQEcAR0BG4EcQR3BHYEcQR2BHAEcgR4BHcEcgR3BHEEcwR5BHgEcwR4BHIEegR7BHwEfQR6BHwEfgR9BHwEfwR+BHwEewR/BHwEgASBBIIEgwSABIIEhASDBIIEhQSEBIIEgQSFBIIEhgSHBIgEhgSIBIkEigSLBIcEigSHBIYEjASNBIsEjASLBIoEjgSPBI0EjgSNBIwEkASRBI8EkASPBI4EhwSSBJMEhwSTBIgEiwSUBJIEiwSSBIcEjQSVBJQEjQSUBIsEjwSWBJUEjwSVBI0EkQSXBJYEkQSWBI8EkgSYBJkEkgSZBJMElASaBJgElASYBJIElQSbBJoElQSaBJQElgScBJsElgSbBJUElwSdBJwElwScBJYEngSfBKAEoQSeBKAEogShBKAEowSiBKAEnwSjBKAEpASlBKYEpwSkBKYEqASnBKYEqQSoBKYEpQSpBKYEqgSrBKwEqgSsBK0ErgSvBKsErgSrBKoEsASxBK8EsASvBK4EsgSzBLEEsgSxBLAEtAS1BLMEtASzBLIEqwS2BLcEqwS3BKwErwS4BLYErwS2BKsEsQS5BLgEsQS4BK8EswS6BLkEswS5BLEEtQS7BLoEtQS6BLMEtgS8BL0EtgS9BLcEuAS+BLwEuAS8BLYEuQS/BL4EuQS+BLgEugTABL8EugS/BLkEuwTBBMAEuwTABLoEwgTDBMQExQTCBMQExgTFBMQExwTGBMQEwwTHBMQEyATJBMoEywTIBMoEzATLBMoEzQTMBMoEyQTNBMoEzgTPBNAEzgTQBNEE0gTTBM8E0gTPBM4E1ATVBNME1ATTBNIE1gTXBNUE1gTVBNQE2ATZBNcE2ATXBNYEzwTaBNsEzwTbBNAE0wTcBNoE0wTaBM8E1QTdBNwE1QTcBNME1wTeBN0E1wTdBNUE2QTfBN4E2QTeBNcE2gTgBOEE2gThBNsE3ATiBOAE3ATgBNoE3QTjBOIE3QTiBNwE3gTkBOME3gTjBN0E3wTlBOQE3wTkBN4E5gTnBOgE6QTmBOgE6gTpBOgE6wTqBOgE5wTrBOgE7ATtBO4E7wTsBO4E8ATvBO4E8QTwBO4E7QTxBO4E8gTzBPQE8gT0BPUE9gT3BPME9gTzBPIE+AT5BPcE+AT3BPYE+gT7BPkE+gT5BPgE/AT9BPsE/AT7BPoE8wT+BP8E8wT/BPQE9wQABf4E9wT+BPME+QQBBQAF+QQABfcE+wQCBQEF+wQBBfkE/QQDBQIF/QQCBfsE/gQEBQUF/gQFBf8EAAUGBQQFAAUEBf4EAQUHBQYFAQUGBQAFAgUIBQcFAgUHBQEFAwUJBQgFAwUIBQIFCgULBQwFDQUKBQwFDgUNBQwFDwUOBQwFCwUPBQwFEAURBRIFEwUQBRIFFAUTBRIFFQUUBRIFEQUVBRIFFgUXBRgFFgUYBRkFGQUYBRoFGQUaBRsFGwUaBRwFGwUcBR0FHQUcBR4FHQUeBR8FHwUeBSAFHwUgBSEFIQUgBSIFIQUiBSMFIwUiBSQFIwUkBSUFJQUkBSYFJQUmBScFJwUmBSgFJwUoBSkFKQUoBSoFKQUqBSsFKwUqBSwFKwUsBS0FLQUsBS4FLQUuBS8FLwUuBTAFLwUwBTEFMQUwBTIFMQUyBTMFMwUyBTQFMwU0BTUFNQU0BTYFNQU2BTcFNwU2BTgFNwU4BTkFOQU4BToFOQU6BTsFOwU6BTwFOwU8BT0FPQU8BT4FPQU+BT8FPwU+BUAFPwVABUEFQQVABUIFQQVCBUMFQwVCBUQFQwVEBUUFRQVEBUYFRQVGBUcFFwVIBUkFFwVJBRgFGAVJBUoFGAVKBRoFGgVKBUsFGgVLBRwFHAVLBUwFHAVMBR4FHgVMBU0FHgVNBSAFIAVNBU4FIAVOBSIFIgVOBU8FIgVPBSQFJAVPBVAFJAVQBSYFJgVQBVEFJgVRBSgFKAVRBVIFKAVSBSoFKgVSBVMFKgVTBSwFLAVTBVQFLAVUBS4FLgVUBVUFLgVVBTAFMAVVBVYFMAVWBTIFMgVWBVcFMgVXBTQFNAVXBVgFNAVYBTYFNgVYBVkFNgVZBTgFOAVZBVoFOAVaBToFOgVaBVsFOgVbBTwFPAVbBVwFPAVcBT4FPgVcBV0FPgVdBUAFQAVdBV4FQAVeBUIFQgVeBV8FQgVfBUQFRAVfBWAFRAVgBUYFSAVhBWIFSAViBUkFSQViBWMFSQVjBUoFSgVjBWQFSgVkBUsFSwVkBWUFSwVlBUwFTAVlBWYFTAVmBU0FTQVmBWcFTQVnBU4FTgVnBWgFTgVoBU8FTwVoBWkFTwVpBVAFUAVpBWoFUAVqBVEFUQVqBWsFUQVrBVIFUgVrBWwFUgVsBVMFUwVsBW0FUwVtBVQFVAVtBW4FVAVuBVUFVQVuBW8FVQVvBVYFVgVvBXAFVgVwBVcFVwVwBXEFVwVxBVgFWAVxBXIFWAVyBVkFWQVyBXMFWQVzBVoFWgVzBXQFWgV0BVsFWwV0BXUFWwV1BVwFXAV1BXYFXAV2BV0FXQV2BXcFXQV3BV4FXgV3BXgFXgV4BV8FXwV4BXkFXwV5BWAFegV7BXwFegV8BX0FegV9BX4FegV+BX8FegV/BYAFegWABYEFegWBBYIFegWCBYMFegWDBYQFegWEBYUFegWFBYYFegWGBYcFegWHBYgFegWIBYkFegWJBYoFegWKBYsFegWLBYwFegWMBY0FegWNBY4FegWOBY8FegWPBZAFegWQBZEFegWRBZIFegWSBXsFkwWUBZUFkwWVBZYFkwWWBZcFkwWXBZgFkwWYBZkFkwWZBZoFkwWaBZsFkwWbBZwFkwWcBZ0FkwWdBZ4FkwWeBZ8FkwWfBaAFkwWgBaEFkwWhBaIFkwWiBaMFkwWjBaQFkwWkBaUFkwWlBaYFkwWmBacFkwWnBagFkwWoBakFkwWpBaoFkwWqBasFkwWrBZQFrAWtBa4FrAWuBa8FrwWuBbAFrwWwBbEFsQWwBbIFsQWyBbMFswWyBbQFswW0BbUFtQW0BbYFtQW2BbcFtwW2BbgFtwW4BbkFuQW4BboFuQW6BbsFuwW6BbwFuwW8Bb0FvQW8Bb4FvQW+Bb8FvwW+BcAFvwXABcEFwQXABcIFwQXCBcMFwwXCBcQFwwXEBcUFxQXEBcYFxQXGBccFxwXGBcgFxwXIBckFrQXKBcsFrQXLBa4FrgXLBcwFrgXMBbAFsAXMBc0FsAXNBbIFsgXNBc4FsgXOBbQFtAXOBc8FtAXPBbYFtgXPBdAFtgXQBbgFuAXQBdEFuAXRBboFugXRBdIFugXSBbwFvAXSBdMFvAXTBb4FvgXTBdQFvgXUBcAFwAXUBdUFwAXVBcIFwgXVBdYFwgXWBcQFxAXWBdcFxAXXBcYFxgXXBdgFxgXYBcgFygXZBdoFygXaBcsFywXaBdsFywXbBcwFzAXbBdwFzAXcBc0FzQXcBd0FzQXdBc4FzgXdBd4FzgXeBc8FzwXeBd8FzwXfBdAF0AXfBeAF0AXgBdEF0QXgBeEF0QXhBdIF0gXhBeIF0gXiBdMF0wXiBeMF0wXjBdQF1AXjBeQF1AXkBdUF1QXkBeUF1QXlBdYF1gXlBeYF1gXmBdcF1wXmBecF1wXnBdgF2QXoBekF2QXpBdoF2gXpBeoF2gXqBdsF2wXqBesF2wXrBdwF3AXrBewF3AXsBd0F3QXsBe0F3QXtBd4F3gXtBe4F3gXuBd8F3wXuBe8F3wXvBeAF4AXvBfAF4AXwBeEF4QXwBfEF4QXxBeIF4gXxBfIF4gXyBeMF4wXyBfMF4wXzBeQF5AXzBfQF5AX0BeUF5QX0BfUF5QX1BeYF5gX1BfYF5gX2BecF6AX3BfgF6AX4BekF6QX4BfkF6QX5BeoF6gX5BfoF6gX6BesF6wX6BfsF6wX7BewF7AX7BfwF7AX8Be0F7QX8Bf0F7QX9Be4F7gX9Bf4F7gX+Be8F7wX+Bf8F7wX/BfAF8AX/BQAG8AUABvEF8QUABgEG8QUBBvIF8gUBBgIG8gUCBvMF8wUCBgMG8wUDBvQF9AUDBgQG9AUEBvUF9QUEBgUG9QUFBvYFBgYHBggGBgYIBgkGBgYJBgoGBgYKBgsGBgYLBgwGBgYMBg0GBgYNBg4GBgYOBg8GBgYPBhAGBgYQBhEGBgYRBhIGBgYSBhMGBgYTBhQGBgYUBgcGFQYWBhcGFQYXBhgGFQYYBhkGFQYZBhoGFQYaBhsGFQYbBhwGFQYcBh0GFQYdBh4GFQYeBh8GFQYfBiAGFQYgBiEGFQYhBiIGFQYiBiMGFQYjBhYG"],"spindle":[3233,13086,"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MzOor+kBfAIuEgR5Jwa8O6ivF/58Ai4S/HknBkREqK9a+nwCYxH0eSUGzUyor9z2fALVD+15IgZVVaivxPN8ApYN5nkdBt5dqK828XwCvwrheRcGZmaor03vfAJwB915EAbvbqivHu58As0D2nkIBnd3qK+47XwCAADZeQAGAICorx7ufAIz/Np5+AaIiKivTe98ApD43XnwBhCRqK828XwCQfXheekGmZmor8TzfAJq8uZ54wYhoqiv3PZ8Aivw7XneBqqqqK9a+nwCne70edsGMrOorxf+fALS7fx52Qa7u6iv6QF8AtLtBHnZBkPEqK+mBXwCne4MedsGzMyoryQJfAIr8BN53gZU1aivPAx8AmryGnnjBt3dqK/KDnwCQfUfeekGZeaor7MQfAKQ+CN58Abu7qiv4hF8AjP8Jnn4Bnb3qK9IEnwCAAAneQAG//+or2QRdAEAAKBTAAYAAP//AxF0AZ4DolPsBokI///jD3QBEweoU9kGERH//xIOdAE5CrJTyAaaGf//owt0AewMwFO5BiIi//+yCHQBEA/QU60Gqyr//2AFdAGKEOJTpQYzM///0QF0AUwR9lOgBrw7//8v/nQBTBEKU6AGRET//6D6dAGKEB5TpQbNTP//Tvd0ARAPMFOtBlVV//9d9HQB7AxAU7kG3l3//+7xdAE5Ck5TyAZmZv//HfB0ARMHWFPZBu9u///97nQBngNeU+wGd3f//5zudAEAAGBTAAYAgP///e50AWL8XlMUBoiI//8d8HQB7fhYUycGEJH//+7xdAHH9U5TOAaZmf//XfR0ARTzQFNHBiGi//9O93QB8PAwU1MGqqr//6D6dAF27x5TWwYys///L/50AbTuClNgBru7///RAXQBtO72U2AGQ8T//2AFdAF27+JTWwbMzP//sgh0AfDw0FNTBlTV//+jC3QBFPPAU0cG3d3//xIOdAHH9bJTOAZl5v//4w90Ae34qFMnBu7u//8DEXQBYvyiUxQGdvf//2QRdAEAAKBTAAb/////AAAAAAAAAIEABgCAAIAOEQAAYPwAgQAG8/xwZXARAAAAAACBAAa9/wCADhEAAKADAIEABvP8j5ruDwAAGAcAgQAGsvT1sxsOAABACgCBAAZY5xXLqwsAAPUMAIEABnnV7t64CAAAGg8AgQAG3r+g7mMFAACWEACBAAZ5p3350wEAAFgRAIEABlqNCv8t/gAAWBEAgQAGpXIK/536AACWEACBAAaGWH35SPcAABoPAIEABiFAoO5V9AAA9QwAgQAGhiru3uXxAABACgCBAAanGBXLEvAAABgHAIEABk0L9bPy7gAAoAMAgQAGDAOPmpDuAAAAAACBAAZCAACA8u4AAGD8AIEABgwDcGUS8AAA6PgAgQAGTQsKTOXxAADA9QCBAAanGOo0VfQAAAvzAIEABoYqESFI9wAA5vAAgQAGIUBfEZ36AABq7wCBAAaGWIIGLf4AAKjuAIEABqVy9QDTAQAAqO4AgQAGWo31AGMFAABq7wCBAAZ5p4IGuAgAAObwAIEABt6/XxGrCwAAC/MAgQAGedURIRsOAADA9QCBAAZY5+o07g8AAOj4AIEABrL0CkwAAHQBAAAAfwAGAIAAgGQRdAEAAAB/AAa9/wCAAxF0AWL8AH8ABvP8cGXjD3QB7fgAfwAGsvQKTBIOdAHH9QB/AAZY5+o0owt0ARTzAH8ABnnVESGyCHQB8PAAfwAG3r9fEWAFdAF27wB/AAZ5p4IG0QF0AbTuAH8ABlqN9QAv/nQBtO4AfwAGpXL1AKD6dAF27wB/AAaGWIIGTvd0AfDwAH8ABiFAXxFd9HQBFPMAfwAGhioRIe7xdAHH9QB/AAanGOo0HfB0Ae34AH8ABk0LCkz97nQBYvwAfwAGDANwZZzudAEAAAB/AAZCAACA/e50AZ4DAH8ABgwDj5od8HQBEwcAfwAGTQv1s+7xdAE5CgB/AAanGBXLXfR0AewMAH8ABoYq7t5O93QBEA8AfwAGIUCg7qD6dAGKEAB/AAaGWH35L/50AUwRAH8ABqVyCv/RAXQBTBEAfwAGWo0K/2AFdAGKEAB/AAZ5p335sgh0ARAPAH8ABt6/oO6jC3QB7AwAfwAGedXu3hIOdAE5CgB/AAZY5xXL4w90ARMHAH8ABrL09bMDEXQBngMAfwAG8/yPmmAAKwIOESd2GAYzMwAAYABkAdAUJW4zBjMzV4s4AVQAWBR/CgUGAABXizgBCAHUEH8AAAYAAAAABP+8AfgQmUkPBmZmAAAE//wAohSeSSIGZmZXiwT/VACwEJq28gaZmQAABP+s/w4Uk8TkBpmZV4tgAOX/mhAniekGzMwAAGAARP/gEyuUzQbMzFeLOAEIAdQQfwAABv//AAA4AVQAWBR/CgUG//9Xi2AAXP9pFydfSwYzM///OAF0/rAWfwD/BgAA//8E/wP/IxeaOy4GZmb//wT/5f09FprG0AaZmf//YACM/fcVJ6K0BszM//84AXT+sBZ/AP8G/////zgBCAHUEAAZgwa9/wCAYADl/5oQABmDBnmnggYAAAgB1BAAGYMGAIAAgGAAKwIOEQAZgwZ5p335BP+8AfgQABmDBqcYFcsE/1QAsBAAGYMGpxjqNGAAjP33FQCxYwZ5p4IGOAF0/rAWALFjBr3/AIAAAHT+sBYAsWMGAIAAgAT/5f09FgCxYwanGOo0BP8D/yMXALFjBqcYFctgAFz/aRcAsWMGead9+QAAAQACAAAAAgADAAMAAgAEAAMABAAFAAUABAAGAAUABgAHAAcABgAIAAcACAAJAAkACAAKAAkACgALAAsACgAMAAsADAANAA0ADAAOAA0ADgAPAA8ADgAQAA8AEAARABEAEAASABEAEgATABMAEgAUABMAFAAVABUAFAAWABUAFgAXABcAFgAYABcAGAAZABkAGAAaABkAGgAbABsAGgAcABsAHAAdAB0AHAAeAB0AHgAfAB8AHgAgAB8AIAAhACEAIAAiACEAIgAjACMAIgAkACMAJAAlACUAJAAmACUAJgAnACcAJgAoACcAKAApACkAKAAqACkAKgArACsAKgAsACsALAAtAC0ALAAuAC0ALgAvAC8ALgAwAC8AMAAxADEAMAAyADEAMgAzADMAMgA0ADMANAA1ADUANAA2ADUANgA3ADcANgA4ADcAOAA5ADkAOAA6ADkAOgA7ADsAOgA8ADsAPAA9AD0APAA+AD0APgA/AD8APgBAAD8AQABBAAEAQgBDAAEAQwACAAIAQwBEAAIARAAEAAQARABFAAQARQAGAAYARQBGAAYARgAIAAgARgBHAAgARwAKAAoARwBIAAoASAAMAAwASABJAAwASQAOAA4ASQBKAA4ASgAQABAASgBLABAASwASABIASwBMABIATAAUABQATABNABQATQAWABYATQBOABYATgAYABgATgBPABgATwAaABoATwBQABoAUAAcABwAUABRABwAUQAeAB4AUQBSAB4AUgAgACAAUgBTACAAUwAiACIAUwBUACIAVAAkACQAVABVACQAVQAmACYAVQBWACYAVgAoACgAVgBXACgAVwAqACoAVwBYACoAWAAsACwAWABZACwAWQAuAC4AWQBaAC4AWgAwADAAWgBbADAAWwAyADIAWwBcADIAXAA0ADQAXABdADQAXQA2ADYAXQBeADYAXgA4ADgAXgBfADgAXwA6ADoAXwBgADoAYAA8ADwAYABhADwAYQA+AD4AYQBiAD4AYgBAAEIAYwBkAEIAZABDAEMAZABlAEMAZQBEAEQAZQBmAEQAZgBFAEUAZgBnAEUAZwBGAEYAZwBoAEYAaABHAEcAaABpAEcAaQBIAEgAaQBqAEgAagBJAEkAagBrAEkAawBKAEoAawBsAEoAbABLAEsAbABtAEsAbQBMAEwAbQBuAEwAbgBNAE0AbgBvAE0AbwBOAE4AbwBwAE4AcABPAE8AcABxAE8AcQBQAFAAcQByAFAAcgBRAFEAcgBzAFEAcwBSAFIAcwB0AFIAdABTAFMAdAB1AFMAdQBUAFQAdQB2AFQAdgBVAFUAdgB3AFUAdwBWAFYAdwB4AFYAeABXAFcAeAB5AFcAeQBYAFgAeQB6AFgAegBZAFkAegB7AFkAewBaAFoAewB8AFoAfABbAFsAfAB9AFsAfQBcAFwAfQB+AFwAfgBdAF0AfgB/AF0AfwBeAF4AfwCAAF4AgABfAF8AgACBAF8AgQBgAGAAgQCCAGAAggBhAGEAggCDAGEAgwBiAGMAhACFAGMAhQBkAGQAhQCGAGQAhgBlAGUAhgCHAGUAhwBmAGYAhwCIAGYAiABnAGcAiACJAGcAiQBoAGgAiQCKAGgAigBpAGkAigCLAGkAiwBqAGoAiwCMAGoAjABrAGsAjACNAGsAjQBsAGwAjQCOAGwAjgBtAG0AjgCPAG0AjwBuAG4AjwCQAG4AkABvAG8AkACRAG8AkQBwAHAAkQCSAHAAkgBxAHEAkgCTAHEAkwByAHIAkwCUAHIAlABzAHMAlACVAHMAlQB0AHQAlQCWAHQAlgB1AHUAlgCXAHUAlwB2AHYAlwCYAHYAmAB3AHcAmACZAHcAmQB4AHgAmQCaAHgAmgB5AHkAmgCbAHkAmwB6AHoAmwCcAHoAnAB7AHsAnACdAHsAnQB8AHwAnQCeAHwAngB9AH0AngCfAH0AnwB+AH4AnwCgAH4AoAB/AH8AoAChAH8AoQCAAIAAoQCiAIAAogCBAIEAogCjAIEAowCCAIIAowCkAIIApACDAKUApgCnAKUApwCoAKUAqACpAKUAqQCqAKUAqgCrAKUAqwCsAKUArACtAKUArQCuAKUArgCvAKUArwCwAKUAsACxAKUAsQCyAKUAsgCzAKUAswC0AKUAtAC1AKUAtQC2AKUAtgC3AKUAtwC4AKUAuAC5AKUAuQC6AKUAugC7AKUAuwC8AKUAvAC9AKUAvQC+AKUAvgC/AKUAvwDAAKUAwADBAKUAwQDCAKUAwgDDAKUAwwDEAKUAxADFAKUAxQCmAMYAxwDIAMYAyADJAMYAyQDKAMYAygDLAMYAywDMAMYAzADNAMYAzQDOAMYAzgDPAMYAzwDQAMYA0ADRAMYA0QDSAMYA0gDTAMYA0wDUAMYA1ADVAMYA1QDWAMYA1gDXAMYA1wDYAMYA2ADZAMYA2QDaAMYA2gDbAMYA2wDcAMYA3ADdAMYA3QDeAMYA3gDfAMYA3wDgAMYA4ADhAMYA4QDiAMYA4gDjAMYA4wDkAMYA5ADlAMYA5QDmAMYA5gDHAOcA6ADpAOcA6QDqAOsA7ADoAOsA6ADnAO0A7gDsAO0A7ADrAO8A8ADuAO8A7gDtAPEA8gDwAPEA8ADvAOgA8wD0AOgA9ADpAOwA9QDzAOwA8wDoAO4A9gD1AO4A9QDsAPAA9wD2APAA9gDuAPIA+AD3APIA9wDwAPkA+gD7APwA+QD7AP0A/AD7AP4A/QD7APoA/gD7AP8AAAEBAQIB/wABAQMBAgEBAQQBAwEBAQABBAEBAQUBBgEHAQUBBwEIAQkBCgEGAQkBBgEFAQsBDAEKAQsBCgEJAQ0BDgEMAQ0BDAELAQ8BEAEOAQ8BDgENAQYBEQESAQYBEgEHAQoBEwERAQoBEQEGAQwBFAETAQwBEwEKAQ4BFQEUAQ4BFAEMARABFgEVARABFQEOARcBGAEZARoBFwEZARsBGgEZARwBGwEZARgBHAEZAR0BHgEfASABHQEfASEBIAEfASIBIQEfAR4BIgEfASMBJAElASMBJQEmAScBKAEkAScBJAEjASkBKgEoASkBKAEnASsBLAEqASsBKgEpAS0BLgEsAS0BLAErASQBLwEwASQBMAElASgBMQEvASgBLwEkASoBMgExASoBMQEoASwBMwEyASwBMgEqAS4BNAEzAS4BMwEsATUBNgE3ATgBNQE3ATkBOAE3AToBOQE3ATYBOgE3ATsBPAE9AT4BOwE9AT8BPgE9AUABPwE9ATwBQAE9AUEBQgFDAUEBQwFEAUUBRgFCAUUBQgFBAUcBSAFGAUcBRgFFAUkBSgFIAUkBSAFHAUsBTAFKAUsBSgFJAUIBTQFOAUIBTgFDAUYBTwFNAUYBTQFCAUgBUAFPAUgBTwFGAUoBUQFQAUoBUAFIAUwBUgFRAUwBUQFKAVMBVAFVAVYBUwFVAVcBVgFVAVgBVwFVAVQBWAFVAVkBWgFbAVwBWQFbAV0BXAFbAV4BXQFbAVoBXgFbAV8BYAFhAV8BYQFiAWMBZAFgAWMBYAFfAWUBZgFkAWUBZAFjAWcBaAFmAWcBZgFlAWkBagFoAWkBaAFnAWABawFsAWABbAFhAWQBbQFrAWQBawFgAWYBbgFtAWYBbQFkAWgBbwFuAWgBbgFmAWoBcAFvAWoBbwFoAXEBcgFzAXQBcQFzAXUBdAFzAXYBdQFzAXIBdgFzAXcBeAF5AXoBdwF5AXsBegF5AXwBewF5AXgBfAF5AX0BfgF/AX0BfwGAAYEBggF+AYEBfgF9AYMBhAGCAYMBggGBAYUBhgGEAYUBhAGDAYcBiAGGAYcBhgGFAX4BiQGKAX4BigF/AYIBiwGJAYIBiQF+AYQBjAGLAYQBiwGCAYYBjQGMAYYBjAGEAYgBjgGNAYgBjQGGAY8BkAGRAZIBjwGRAZMBkgGRAZQBkwGRAZABlAGRAZUBlgGXAZgBlQGXAZkBmAGXAZoBmQGXAZYBmgGXAZsBnAGdAZsBnQGeAZ8BoAGcAZ8BnAGbAaEBogGgAaEBoAGfAaMBpAGiAaMBogGhAaUBpgGkAaUBpAGjAZwBpwGoAZwBqAGdAaABqQGnAaABpwGcAaIBqgGpAaIBqQGgAaQBqwGqAaQBqgGiAaYBrAGrAaYBqwGkAa0BrgGvAbABrQGvAbEBsAGvAbIBsQGvAa4BsgGvAbMBtAG1AbYBswG1AbcBtgG1AbgBtwG1AbQBuAG1AbkBugG7AbkBuwG8Ab0BvgG6Ab0BugG5Ab8BwAG+Ab8BvgG9AcEBwgHAAcEBwAG/AcMBxAHCAcMBwgHBAboBxQHGAboBxgG7Ab4BxwHFAb4BxQG6AcAByAHHAcABxwG+AcIByQHIAcIByAHAAcQBygHJAcQByQHCAcsBzAHNAc4BywHNAc8BzgHNAdABzwHNAcwB0AHNAdEB0gHTAdQB0QHTAdUB1AHTAdYB1QHTAdIB1gHTAdcB2AHZAdcB2QHaAdsB3AHYAdsB2AHXAd0B3gHcAd0B3AHbAd8B4AHeAd8B3gHdAeEB4gHgAeEB4AHfAdgB4wHkAdgB5AHZAdwB5QHjAdwB4wHYAd4B5gHlAd4B5QHcAeAB5wHmAeAB5gHeAeIB6AHnAeIB5wHgAekB6gHrAewB6QHrAe0B7AHrAe4B7QHrAeoB7gHrAe8B8AHxAfIB7wHxAfMB8gHxAfQB8wHxAfAB9AHxAfUB9gH3AfUB9wH4AfkB+gH2AfkB9gH1AfsB/AH6AfsB+gH5Af0B/gH8Af0B/AH7Af8BAAL+Af8B/gH9AfYBAQICAvYBAgL3AfoBAwIBAvoBAQL2AfwBBAIDAvwBAwL6Af4BBQIEAv4BBAL8AQACBgIFAgACBQL+AQcCCAIJAgoCBwIJAgsCCgIJAgwCCwIJAggCDAIJAg0CDgIPAhACDQIPAhECEAIPAhICEQIPAg4CEgIPAhMCFAIVAhMCFQIWAhcCGAIUAhcCFAITAhkCGgIYAhkCGAIXAhsCHAIaAhsCGgIZAh0CHgIcAh0CHAIbAhQCHwIgAhQCIAIVAhgCIQIfAhgCHwIUAhoCIgIhAhoCIQIYAhwCIwIiAhwCIgIaAh4CJAIjAh4CIwIcAiUCJgInAigCJQInAikCKAInAioCKQInAiYCKgInAisCLAItAi4CKwItAi8CLgItAjACLwItAiwCMAItAjECMgIzAjECMwI0AjUCNgIyAjUCMgIxAjcCOAI2AjcCNgI1AjkCOgI4AjkCOAI3AjsCPAI6AjsCOgI5AjICPQI+AjICPgIzAjYCPwI9AjYCPQIyAjgCQAI/AjgCPwI2AjoCQQJAAjoCQAI4AjwCQgJBAjwCQQI6AkMCRAJFAkYCQwJFAkcCRgJFAkgCRwJFAkQCSAJFAkkCSgJLAkwCSQJLAk0CTAJLAk4CTQJLAkoCTgJLAk8CUAJRAk8CUQJSAlMCVAJQAlMCUAJPAlUCVgJUAlUCVAJTAlcCWAJWAlcCVgJVAlkCWgJYAlkCWAJXAlACWwJcAlACXAJRAlQCXQJbAlQCWwJQAlYCXgJdAlYCXQJUAlgCXwJeAlgCXgJWAloCYAJfAloCXwJYAmECYgJjAmQCYQJjAmUCZAJjAmYCZQJjAmICZgJjAmcCaAJpAmoCZwJpAmsCagJpAmwCawJpAmgCbAJpAm0CbgJvAm0CbwJwAnECcgJuAnECbgJtAnMCdAJyAnMCcgJxAnUCdgJ0AnUCdAJzAncCeAJ2AncCdgJ1Am4CeQJ6Am4CegJvAnICewJ5AnICeQJuAnQCfAJ7AnQCewJyAnYCfQJ8AnYCfAJ0AngCfgJ9AngCfQJ2An8CgAKBAoICfwKBAoMCggKBAoQCgwKBAoAChAKBAoUChgKHAogChQKHAokCiAKHAooCiQKHAoYCigKHAosCjAKNAosCjQKOAo8CkAKMAo8CjAKLApECkgKQApECkAKPApMClAKSApMCkgKRApUClgKUApUClAKTAowClwKYAowCmAKNApACmQKXApAClwKMApICmgKZApICmQKQApQCmwKaApQCmgKSApYCnAKbApYCmwKUAp0CngKfAqACnQKfAqECoAKfAqICoQKfAp4CogKfAqMCpAKlAqYCowKlAqcCpgKlAqgCpwKlAqQCqAKlAqkCqgKrAqkCqwKsAq0CrgKqAq0CqgKpAq8CsAKuAq8CrgKtArECsgKwArECsAKvArMCtAKyArMCsgKxAqoCtQK2AqoCtgKrAq4CtwK1Aq4CtQKqArACuAK3ArACtwKuArICuQK4ArICuAKwArQCugK5ArQCuQKyArsCvAK9Ar4CuwK9Ar8CvgK9AsACvwK9ArwCwAK9AsECwgLDAsQCwQLDAsUCxALDAsYCxQLDAsICxgLDAscCyALJAscCyQLKAssCzALIAssCyALHAs0CzgLMAs0CzALLAs8C0ALOAs8CzgLNAtEC0gLQAtEC0ALPAsgC0wLUAsgC1ALJAswC1QLTAswC0wLIAs4C1gLVAs4C1QLMAtAC1wLWAtAC1gLOAtIC2ALXAtIC1wLQAtkC2gLbAtwC2QLbAt0C3ALbAt4C3QLbAtoC3gLbAt8C4ALhAuIC3wLhAuMC4gLhAuQC4wLhAuAC5ALhAuUC5gLnAuUC5wLoAukC6gLmAukC5gLlAusC7ALqAusC6gLpAu0C7gLsAu0C7ALrAu8C8ALuAu8C7gLtAuYC8QLyAuYC8gLnAuoC8wLxAuoC8QLmAuwC9ALzAuwC8wLqAu4C9QL0Au4C9ALsAvAC9gL1AvAC9QLuAvcC+AL5AvoC9wL5AvsC+gL5AvwC+wL5AvgC/AL5Av0C/gL/AgAD/QL/AgEDAAP/AgIDAQP/Av4CAgP/AgMDBAMFAwMDBQMGAwcDCAMEAwcDBAMDAwkDCgMIAwkDCAMHAwsDDAMKAwsDCgMJAw0DDgMMAw0DDAMLAwQDDwMQAwQDEAMFAwgDEQMPAwgDDwMEAwoDEgMRAwoDEQMIAwwDEwMSAwwDEgMKAw4DFAMTAw4DEwMMAxUDFgMXAxgDFQMXAxkDGAMXAxoDGQMXAxYDGgMXAxsDHAMdAx4DGwMdAx8DHgMdAyADHwMdAxwDIAMdAyEDIgMjAyEDIwMkAyUDJgMiAyUDIgMhAycDKAMmAycDJgMlAykDKgMoAykDKAMnAysDLAMqAysDKgMpAyIDLQMuAyIDLgMjAyYDLwMtAyYDLQMiAygDMAMvAygDLwMmAyoDMQMwAyoDMAMoAywDMgMxAywDMQMqAzMDNAM1AzYDMwM1AzcDNgM1AzgDNwM1AzQDOAM1AzkDOgM7AzwDOQM7Az0DPAM7Az4DPQM7AzoDPgM7Az8DQANBAz8DQQNCA0MDRANAA0MDQAM/A0UDRgNEA0UDRANDA0cDSANGA0cDRgNFA0kDSgNIA0kDSANHA0ADSwNMA0ADTANBA0QDTQNLA0QDSwNAA0YDTgNNA0YDTQNEA0gDTwNOA0gDTgNGA0oDUANPA0oDTwNIA1EDUgNTA1QDUQNTA1UDVANTA1YDVQNTA1IDVgNTA1cDWANZA1oDVwNZA1sDWgNZA1wDWwNZA1gDXANZA10DXgNfA10DXwNgA2EDYgNeA2EDXgNdA2MDZANiA2MDYgNhA2UDZgNkA2UDZANjA2cDaANmA2cDZgNlA14DaQNqA14DagNfA2IDawNpA2IDaQNeA2QDbANrA2QDawNiA2YDbQNsA2YDbANkA2gDbgNtA2gDbQNmA28DcANxA3IDbwNxA3MDcgNxA3QDcwNxA3ADdANxA3UDdgN3A3gDdQN3A3kDeAN3A3oDeQN3A3YDegN3A3sDfAN9A3sDfQN+A34DfQN/A34DfwOAA4ADfwOBA4ADgQOCA4IDgQODA4IDgwOEA4QDgwOFA4QDhQOGA4YDhQOHA4YDhwOIA4gDhwOJA4gDiQOKA4oDiQOLA4oDiwOMA4wDiwONA4wDjQOOA44DjQOPA44DjwOQA5ADjwORA5ADkQOSA5IDkQOTA5IDkwOUA5QDkwOVA5QDlQOWA5YDlQOXA5YDlwOYA5gDlwOZA5gDmQOaA5oDmQObA5oDmwOcA5wDmwOdA5wDnQOeA54DnQOfA54DnwOgA6ADnwOhA6ADoQOiA6IDoQOjA6IDowOkA6QDowOlA6QDpQOmA6YDpQOnA6YDpwOoA6gDpwOpA6gDqQOqA6oDqQOrA6oDqwOsA6wDqwOtA6wDrQOuA64DrQOvA64DrwOwA7ADrwOxA7ADsQOyA7IDsQOzA7IDswO0A7QDswO1A7QDtQO2A7YDtQO3A7YDtwO4A7gDtwO5A7gDuQO6A7oDuQO7A7oDuwO8A3wDvQO+A3wDvgN9A30DvgO/A30DvwN/A38DvwPAA38DwAOBA4EDwAPBA4EDwQODA4MDwQPCA4MDwgOFA4UDwgPDA4UDwwOHA4cDwwPEA4cDxAOJA4kDxAPFA4kDxQOLA4sDxQPGA4sDxgONA40DxgPHA40DxwOPA48DxwPIA48DyAORA5EDyAPJA5EDyQOTA5MDyQPKA5MDygOVA5UDygPLA5UDywOXA5cDywPMA5cDzAOZA5kDzAPNA5kDzQObA5sDzQPOA5sDzgOdA50DzgPPA50DzwOfA58DzwPQA58D0AOhA6ED0APRA6ED0QOjA6MD0QPSA6MD0gOlA6UD0gPTA6UD0wOnA6cD0wPUA6cD1AOpA6kD1APVA6kD1QOrA6sD1QPWA6sD1gOtA60D1gPXA60D1wOvA68D1wPYA68D2AOxA7ED2APZA7ED2QOzA7MD2QPaA7MD2gO1A7UD2gPbA7UD2wO3A7cD2wPcA7cD3AO5A7kD3APdA7kD3QO7A70D3gPfA70D3wO+A74D3wPgA74D4AO/A78D4APhA78D4QPAA8AD4QPiA8AD4gPBA8ED4gPjA8ED4wPCA8ID4wPkA8ID5APDA8MD5APlA8MD5QPEA8QD5QPmA8QD5gPFA8UD5gPnA8UD5wPGA8YD5wPoA8YD6APHA8cD6APpA8cD6QPIA8gD6QPqA8gD6gPJA8kD6gPrA8kD6wPKA8oD6wPsA8oD7APLA8sD7APtA8sD7QPMA8wD7QPuA8wD7gPNA80D7gPvA80D7wPOA84D7wPwA84D8APPA88D8APxA88D8QPQA9AD8QPyA9AD8gPRA9ED8gPzA9ED8wPSA9ID8wP0A9ID9APTA9MD9AP1A9MD9QPUA9QD9QP2A9QD9gPVA9UD9gP3A9UD9wPWA9YD9wP4A9YD+APXA9cD+AP5A9cD+QPYA9gD+QP6A9gD+gPZA9kD+gP7A9kD+wPaA9oD+wP8A9oD/APbA9sD/AP9A9sD/QPcA9wD/QP+A9wD/gPdA/8DAAQBBP8DAQQCBP8DAgQDBP8DAwQEBP8DBAQFBP8DBQQGBP8DBgQHBP8DBwQIBP8DCAQJBP8DCQQKBP8DCgQLBP8DCwQMBP8DDAQNBP8DDQQOBP8DDgQPBP8DDwQQBP8DEAQRBP8DEQQSBP8DEgQTBP8DEwQUBP8DFAQVBP8DFQQWBP8DFgQXBP8DFwQYBP8DGAQZBP8DGQQaBP8DGgQbBP8DGwQcBP8DHAQdBP8DHQQeBP8DHgQfBP8DHwQABCAEIQQiBCAEIgQjBCAEIwQkBCAEJAQlBCAEJQQmBCAEJgQnBCAEJwQoBCAEKAQpBCAEKQQqBCAEKgQrBCAEKwQsBCAELAQtBCAELQQuBCAELgQvBCAELwQwBCAEMAQxBCAEMQQyBCAEMgQzBCAEMwQ0BCAENAQ1BCAENQQ2BCAENgQ3BCAENwQ4BCAEOAQ5BCAEOQQ6BCAEOgQ7BCAEOwQ8BCAEPAQ9BCAEPQQ+BCAEPgQ/BCAEPwRABCAEQAQhBEEEQgRDBEEEQwREBEQEQwRFBEQERQRGBEYERQRHBEYERwRIBEgERwRJBEgESQRKBEoESQRLBEoESwRMBEwESwRNBEwETQROBE4ETQRPBE4ETwRQBFAETwRRBFAEUQRSBFIEUQRTBFIEUwRUBFQEUwRVBFQEVQRWBFYEVQRXBFYEVwRYBFgEVwRZBFgEWQRaBFoEWQRbBFoEWwRcBFwEWwRdBFwEXQReBF4EXQRfBF4EXwRgBGAEXwRhBGAEYQRiBGIEYQRjBGIEYwRkBGQEYwRlBGQEZQRmBGYEZQRnBGYEZwRoBGgEZwRpBGgEaQRqBGoEaQRrBGoEawRsBGwEawRtBGwEbQRuBG4EbQRvBG4EbwRwBHAEbwRxBHAEcQRyBHIEcQRzBHIEcwR0BHQEcwR1BHQEdQR2BHYEdQR3BHYEdwR4BHgEdwR5BHgEeQR6BHoEeQR7BHoEewR8BHwEewR9BHwEfQR+BH4EfQR/BH4EfwSABIAEfwSBBIAEgQSCBEIEgwSEBEIEhARDBEMEhASFBEMEhQRFBEUEhQSGBEUEhgRHBEcEhgSHBEcEhwRJBEkEhwSIBEkEiARLBEsEiASJBEsEiQRNBE0EiQSKBE0EigRPBE8EigSLBE8EiwRRBFEEiwSMBFEEjARTBFMEjASNBFMEjQRVBFUEjQSOBFUEjgRXBFcEjgSPBFcEjwRZBFkEjwSQBFkEkARbBFsEkASRBFsEkQRdBF0EkQSSBF0EkgRfBF8EkgSTBF8EkwRhBGEEkwSUBGEElARjBGMElASVBGMElQRlBGUElQSWBGUElgRnBGcElgSXBGcElwRpBGkElwSYBGkEmARrBGsEmASZBGsEmQRtBG0EmQSaBG0EmgRvBG8EmgSbBG8EmwRxBHEEmwScBHEEnARzBHMEnASdBHMEnQR1BHUEnQSeBHUEngR3BHcEngSfBHcEnwR5BHkEnwSgBHkEoAR7BHsEoAShBHsEoQR9BH0EoQSiBH0EogR/BH8EogSjBH8EowSBBIMEpASlBIMEpQSEBIQEpQSmBIQEpgSFBIUEpgSnBIUEpwSGBIYEpwSoBIYEqASHBIcEqASpBIcEqQSIBIgEqQSqBIgEqgSJBIkEqgSrBIkEqwSKBIoEqwSsBIoErASLBIsErAStBIsErQSMBIwErQSuBIwErgSNBI0ErgSvBI0ErwSOBI4ErwSwBI4EsASPBI8EsASxBI8EsQSQBJAEsQSyBJAEsgSRBJEEsgSzBJEEswSSBJIEswS0BJIEtASTBJMEtAS1BJMEtQSUBJQEtQS2BJQEtgSVBJUEtgS3BJUEtwSWBJYEtwS4BJYEuASXBJcEuAS5BJcEuQSYBJgEuQS6BJgEugSZBJkEugS7BJkEuwSaBJoEuwS8BJoEvASbBJsEvAS9BJsEvQScBJwEvQS+BJwEvgSdBJ0EvgS/BJ0EvwSeBJ4EvwTABJ4EwASfBJ8EwATBBJ8EwQSgBKAEwQTCBKAEwgShBKEEwgTDBKEEwwSiBKIEwwTEBKIExASjBMUExgTHBMUExwTIBMUEyATJBMUEyQTKBMUEygTLBMUEywTMBMUEzATNBMUEzQTOBMUEzgTPBMUEzwTQBMUE0ATRBMUE0QTSBMUE0gTTBMUE0wTUBMUE1ATVBMUE1QTWBMUE1gTXBMUE1wTYBMUE2ATZBMUE2QTaBMUE2gTbBMUE2wTcBMUE3ATdBMUE3QTeBMUE3gTfBMUE3wTgBMUE4AThBMUE4QTiBMUE4gTjBMUE4wTkBMUE5ATlBMUE5QTGBOYE5wToBOYE6ATpBOYE6QTqBOYE6gTrBOYE6wTsBOYE7ATtBOYE7QTuBOYE7gTvBOYE7wTwBOYE8ATxBOYE8QTyBOYE8gTzBOYE8wT0BOYE9AT1BOYE9QT2BOYE9gT3BOYE9wT4BOYE+AT5BOYE+QT6BOYE+gT7BOYE+wT8BOYE/AT9BOYE/QT+BOYE/gT/BOYE/wQABeYEAAUBBeYEAQUCBeYEAgUDBeYEAwUEBeYEBAUFBeYEBQUGBeYEBgXnBAcFCAUJBQcFCQUKBQoFCQULBQoFCwUMBQwFCwUNBQwFDQUOBQ4FDQUPBQ4FDwUQBRAFDwURBRAFEQUSBRIFEQUTBRIFEwUUBRQFEwUVBRQFFQUWBRYFFQUXBRYFFwUYBRgFFwUZBRgFGQUaBRoFGQUbBRoFGwUcBRwFGwUdBRwFHQUeBR4FHQUfBR4FHwUgBSAFHwUhBSAFIQUiBSIFIQUjBSIFIwUkBSQFIwUlBSQFJQUmBSYFJQUnBSYFJwUoBSgFJwUpBSgFKQUqBSoFKQUrBSoFKwUsBSwFKwUtBSwFLQUuBS4FLQUvBS4FLwUwBTAFLwUxBTAFMQUyBTIFMQUzBTIFMwU0BTQFMwU1BTQFNQU2BTYFNQU3BTYFNwU4BTgFNwU5BTgFOQU6BToFOQU7BToFOwU8BTwFOwU9BTwFPQU+BT4FPQU/BT4FPwVABQgFQQVCBQgFQgUJBQkFQgVDBQkFQwULBQsFQwVEBQsFRAUNBQ0FRAVFBQ0FRQUPBQ8FRQVGBQ8FRgURBREFRgVHBREFRwUTBRMFRwVIBRMFSAUVBRUFSAVJBRUFSQUXBRcFSQVKBRcFSgUZBRkFSgVLBRkFSwUbBRsFSwVMBRsFTAUdBR0FTAVNBR0FTQUfBR8FTQVOBR8FTgUhBSEFTgVPBSEFTwUjBSMFTwVQBSMFUAUlBSUFUAVRBSUFUQUnBScFUQVSBScFUgUpBSkFUgVTBSkFUwUrBSsFUwVUBSsFVAUtBS0FVAVVBS0FVQUvBS8FVQVWBS8FVgUxBTEFVgVXBTEFVwUzBTMFVwVYBTMFWAU1BTUFWAVZBTUFWQU3BTcFWQVaBTcFWgU5BTkFWgVbBTkFWwU7BTsFWwVcBTsFXAU9BT0FXAVdBT0FXQU/BUEFXgVfBUEFXwVCBUIFXwVgBUIFYAVDBUMFYAVhBUMFYQVEBUQFYQViBUQFYgVFBUUFYgVjBUUFYwVGBUYFYwVkBUYFZAVHBUcFZAVlBUcFZQVIBUgFZQVmBUgFZgVJBUkFZgVnBUkFZwVKBUoFZwVoBUoFaAVLBUsFaAVpBUsFaQVMBUwFaQVqBUwFagVNBU0FagVrBU0FawVOBU4FawVsBU4FbAVPBU8FbAVtBU8FbQVQBVAFbQVuBVAFbgVRBVEFbgVvBVEFbwVSBVIFbwVwBVIFcAVTBVMFcAVxBVMFcQVUBVQFcQVyBVQFcgVVBVUFcgVzBVUFcwVWBVYFcwV0BVYFdAVXBVcFdAV1BVcFdQVYBVgFdQV2BVgFdgVZBVkFdgV3BVkFdwVaBVoFdwV4BVoFeAVbBVsFeAV5BVsFeQVcBVwFeQV6BVwFegVdBXsFfAV9BXsFfQV+BXsFfgV/BXsFfwWABXsFgAWBBXsFgQWCBXsFggWDBXsFgwWEBXsFhAWFBXsFhQWGBXsFhgWHBXsFhwWIBXsFiAWJBXsFiQWKBXsFigWLBXsFiwWMBXsFjAWNBXsFjQWOBXsFjgWPBXsFjwWQBXsFkAWRBXsFkQWSBXsFkgWTBXsFkwWUBXsFlAWVBXsFlQWWBXsFlgWXBXsFlwV8BZgFmQWaBZgFmgWbBZgFmwWcBZgFnAWdBZgFnQWeBZgFngWfBZgFnwWgBZgFoAWhBZgFoQWiBZgFogWjBZgFowWkBZgFpAWlBZgFpQWmBZgFpgWnBZgFpwWoBZgFqAWpBZgFqQWqBZgFqgWrBZgFqwWsBZgFrAWtBZgFrQWuBZgFrgWvBZgFrwWwBZgFsAWxBZgFsQWyBZgFsgWzBZgFswW0BZgFtAWZBbUFtgW3BbUFtwW4BbgFtwW5BbgFuQW6BboFuQW7BboFuwW8BbwFuwW9BbwFvQW+Bb4FvQW/Bb4FvwXABcAFvwXBBcAFwQXCBcIFwQXDBcIFwwXEBcQFwwXFBcQFxQXGBcYFxQXHBcYFxwXIBcgFxwXJBcgFyQXKBcoFyQXLBcoFywXMBcwFywXNBcwFzQXOBc4FzQXPBc4FzwXQBdAFzwXRBdAF0QXSBdIF0QXTBdIF0wXUBdQF0wXVBdQF1QXWBbYF1wXYBbYF2AW3BbcF2AXZBbcF2QW5BbkF2QXaBbkF2gW7BbsF2gXbBbsF2wW9Bb0F2wXcBb0F3AW/Bb8F3AXdBb8F3QXBBcEF3QXeBcEF3gXDBcMF3gXfBcMF3wXFBcUF3wXgBcUF4AXHBccF4AXhBccF4QXJBckF4QXiBckF4gXLBcsF4gXjBcsF4wXNBc0F4wXkBc0F5AXPBc8F5AXlBc8F5QXRBdEF5QXmBdEF5gXTBdMF5gXnBdMF5wXVBdcF6AXpBdcF6QXYBdgF6QXqBdgF6gXZBdkF6gXrBdkF6wXaBdoF6wXsBdoF7AXbBdsF7AXtBdsF7QXcBdwF7QXuBdwF7gXdBd0F7gXvBd0F7wXeBd4F7wXwBd4F8AXfBd8F8AXxBd8F8QXgBeAF8QXyBeAF8gXhBeEF8gXzBeEF8wXiBeIF8wX0BeIF9AXjBeMF9AX1BeMF9QXkBeQF9QX2BeQF9gXlBeUF9gX3BeUF9wXmBeYF9wX4BeYF+AXnBegF+QX6BegF+gXpBekF+gX7BekF+wXqBeoF+wX8BeoF/AXrBesF/AX9BesF/QXsBewF/QX+BewF/gXtBe0F/gX/Be0F/wXuBe4F/wUABu4FAAbvBe8FAAYBBu8FAQbwBfAFAQYCBvAFAgbxBfEFAgYDBvEFAwbyBfIFAwYEBvIFBAbzBfMFBAYFBvMFBQb0BfQFBQYGBvQFBgb1BfUFBgYHBvUFBwb2BfYFBwYIBvYFCAb3BfcFCAYJBvcFCQb4BfkFCgYLBvkFCwb6BfoFCwYMBvoFDAb7BfsFDAYNBvsFDQb8BfwFDQYOBvwFDgb9Bf0FDgYPBv0FDwb+Bf4FDwYQBv4FEAb/Bf8FEAYRBv8FEQYABgAGEQYSBgAGEgYBBgEGEgYTBgEGEwYCBgIGEwYUBgIGFAYDBgMGFAYVBgMGFQYEBgQGFQYWBgQGFgYFBgUGFgYXBgUGFwYGBgYGFwYYBgYGGAYHBgcGGAYZBgcGGQYIBggGGQYaBggGGgYJBhsGHAYdBhsGHQYeBhsGHgYfBhsGHwYgBhsGIAYhBhsGIQYiBhsGIgYjBhsGIwYkBhsGJAYlBhsGJQYmBhsGJgYnBhsGJwYoBhsGKAYpBhsGKQYqBhsGKgYrBhsGKwYcBiwGLQYuBiwGLgYvBiwGLwYwBiwGMAYxBiwGMQYyBiwGMgYzBiwGMwY0BiwGNAY1BiwGNQY2BiwGNgY3BiwGNwY4BiwGOAY5BiwGOQY6BiwGOgY7BiwGOwY8BiwGPAYtBj0GPgY/Bj0GPwZABkEGQgY+BkEGPgY9BkMGRAZCBkMGQgZBBkUGRgZEBkUGRAZDBkcGSAZGBkcGRgZFBj4GSQZKBj4GSgY/BkIGSwZJBkIGSQY+BkQGTAZLBkQGSwZCBkYGTQZMBkYGTAZEBkgGTgZNBkgGTQZGBkkGTwZQBkkGUAZKBksGUQZPBksGTwZJBkwGUgZRBkwGUQZLBk0GUwZSBk0GUgZMBk4GVAZTBk4GUwZNBk8GVQZWBk8GVgZQBlEGVwZVBlEGVQZPBlIGWAZXBlIGVwZRBlMGWQZYBlMGWAZSBlQGWgZZBlQGWQZTBlUGWwZcBlUGXAZWBlcGXQZbBlcGWwZVBlgGXgZdBlgGXQZXBlkGXwZeBlkGXgZYBloGYAZfBloGXwZZBlsGYQZiBlsGYgZcBl0GYwZhBl0GYQZbBl4GZAZjBl4GYwZdBl8GZQZkBl8GZAZeBmAGZgZlBmAGZQZfBmEGZwZoBmEGaAZiBmMGaQZnBmMGZwZhBmQGagZpBmQGaQZjBmUGawZqBmUGagZkBmYGbAZrBmYGawZlBmcGbQZuBmcGbgZoBmkGbwZtBmkGbQZnBmoGcAZvBmoGbwZpBmsGcQZwBmsGcAZqBmwGcgZxBmwGcQZrBm0GcwZ0Bm0GdAZuBm8GdQZzBm8GcwZtBnAGdgZ1BnAGdQZvBnEGdwZ2BnEGdgZwBnIGeAZ3BnIGdwZxBnMGeQZ6BnMGegZ0BnUGewZ5BnUGeQZzBnYGfAZ7BnYGewZ1BncGfQZ8BncGfAZ2BngGfgZ9BngGfQZ3BnkGfwaABnkGgAZ6BnsGgQZ/BnsGfwZ5BnwGggaBBnwGgQZ7Bn0GgwaCBn0GggZ8Bn4GhAaDBn4GgwZ9Bn8GhQaGBn8GhgaABoEGhwaFBoEGhQZ/BoIGiAaHBoIGhwaBBoMGiQaIBoMGiAaCBoQGigaJBoQGiQaDBoUGiwaMBoUGjAaGBocGjQaLBocGiwaFBogGjgaNBogGjQaHBokGjwaOBokGjgaIBooGkAaPBooGjwaJBosGkQaSBosGkgaMBo0GkwaRBo0GkQaLBo4GlAaTBo4GkwaNBo8GlQaUBo8GlAaOBpAGlgaVBpAGlQaPBpEGlwaYBpEGmAaSBpMGmQaXBpMGlwaRBpQGmgaZBpQGmQaTBpUGmwaaBpUGmgaUBpYGnAabBpYGmwaVBpcGnQaeBpcGngaYBpkGnwadBpkGnQaXBpoGoAafBpoGnwaZBpsGoQagBpsGoAaaBpwGogahBpwGoQabBp0GowakBp0GpAaeBp8GpQajBp8GowadBqAGpgalBqAGpQafBqEGpwamBqEGpgagBqIGqAanBqIGpwahBqMGqQaqBqMGqgakBqUGqwapBqUGqQajBqYGrAarBqYGqwalBqcGrQasBqcGrAamBqgGrgatBqgGrQanBqkGrwawBqkGsAaqBqsGsQavBqsGrwapBqwGsgaxBqwGsQarBq0GswayBq0GsgasBq4GtAazBq4GswatBq8GtQa2Bq8GtgawBrEGtwa1BrEGtQavBrIGuAa3BrIGtwaxBrMGuQa4BrMGuAayBrQGuga5BrQGuQazBrUGuwa8BrUGvAa2BrcGvQa7BrcGuwa1BrgGvga9BrgGvQa3BrkGvwa+BrkGvga4BroGwAa/BroGvwa5BrsGwQbCBrsGwga8Br0GwwbBBr0GwQa7Br4GxAbDBr4Gwwa9Br8GxQbEBr8GxAa+BsAGxgbFBsAGxQa/BsEGxwbIBsEGyAbCBsMGyQbHBsMGxwbBBsQGygbJBsQGyQbDBsUGywbKBsUGygbEBsYGzAbLBsYGywbFBscGzQbOBscGzgbIBskGzwbNBskGzQbHBsoG0AbPBsoGzwbJBssG0QbQBssG0AbKBswG0gbRBswG0QbLBs0G0wbUBs0G1AbOBs8G1QbTBs8G0wbNBtAG1gbVBtAG1QbPBtEG1wbWBtEG1gbQBtIG2AbXBtIG1wbRBtMG2QbaBtMG2gbUBtUG2wbZBtUG2QbTBtYG3AbbBtYG2wbVBtcG3QbcBtcG3AbWBtgG3gbdBtgG3QbXBtkG3wbgBtkG4AbaBtsG4QbfBtsG3wbZBtwG4gbhBtwG4QbbBt0G4wbiBt0G4gbcBt4G5AbjBt4G4wbdBt8G5QbmBt8G5gbgBuEG5wblBuEG5QbfBuIG6AbnBuIG5wbhBuMG6QboBuMG6AbiBuQG6gbpBuQG6QbjBuUG6wbsBuUG7AbmBucG7QbrBucG6wblBugG7gbtBugG7QbnBukG7wbuBukG7gboBuoG8AbvBuoG7wbpBusG8QbyBusG8gbsBu0G8wbxBu0G8QbrBu4G9AbzBu4G8wbtBu8G9Qb0Bu8G9AbuBvAG9gb1BvAG9QbvBvEG9wb4BvEG+AbyBvMG+Qb3BvMG9wbxBvQG+gb5BvQG+QbzBvUG+wb6BvUG+gb0BvYG/Ab7BvYG+wb1BvcG/Qb+BvcG/gb4BvkG/wb9BvkG/Qb3BvoGAAf/BvoG/wb5BvsGAQcAB/sGAAf6BvwGAgcBB/wGAQf7Bv0GAwcEB/0GBAf+Bv8GBQcDB/8GAwf9BgAHBgcFBwAHBQf/BgEHBwcGBwEHBgcABwIHCAcHBwIHBwcBBwMHCQcKBwMHCgcEBwUHCwcJBwUHCQcDBwYHDAcLBwYHCwcFBwcHDQcMBwcHDAcGBwgHDgcNBwgHDQcHBwkHDwcQBwkHEAcKBwsHEQcPBwsHDwcJBwwHEgcRBwwHEQcLBw0HEwcSBw0HEgcMBw4HFAcTBw4HEwcNBw8HFQcWBw8HFgcQBxEHFwcVBxEHFQcPBxIHGAcXBxIHFwcRBxMHGQcYBxMHGAcSBxQHGgcZBxQHGQcTBxUHGwccBxUHHAcWBxcHHQcbBxcHGwcVBxgHHgcdBxgHHQcXBxkHHwceBxkHHgcYBxoHIAcfBxoHHwcZBxsHIQciBxsHIgccBx0HIwchBx0HIQcbBx4HJAcjBx4HIwcdBx8HJQckBx8HJAceByAHJgclByAHJQcfByEHJwcoByEHKAciByMHKQcnByMHJwchByQHKgcpByQHKQcjByUHKwcqByUHKgckByYHLAcrByYHKwclBycHLQcuBycHLgcoBykHLwctBykHLQcnByoHMAcvByoHLwcpBysHMQcwBysHMAcqBywHMgcxBywHMQcrBy0HMwc0By0HNAcuBy8HNQczBy8HMwctBzAHNgc1BzAHNQcvBzEHNwc2BzEHNgcwBzIHOAc3BzIHNwcxBzMHOQc6BzMHOgc0BzUHOwc5BzUHOQczBzYHPAc7BzYHOwc1BzcHPQc8BzcHPAc2BzgHPgc9BzgHPQc3BzkHPwdABzkHQAc6BzsHQQc/BzsHPwc5BzwHQgdBBzwHQQc7Bz0HQwdCBz0HQgc8Bz4HRAdDBz4HQwc9Bz8HRQdGBz8HRgdAB0EHRwdFB0EHRQc/B0IHSAdHB0IHRwdBB0MHSQdIB0MHSAdCB0QHSgdJB0QHSQdDB0UHSwdMB0UHTAdGB0cHTQdLB0cHSwdFB0gHTgdNB0gHTQdHB0kHTwdOB0kHTgdIB0oHUAdPB0oHTwdJB0sHUQdSB0sHUgdMB00HUwdRB00HUQdLB04HVAdTB04HUwdNB08HVQdUB08HVAdOB1AHVgdVB1AHVQdPB1EHVwdYB1EHWAdSB1MHWQdXB1MHVwdRB1QHWgdZB1QHWQdTB1UHWwdaB1UHWgdUB1YHXAdbB1YHWwdVB1cHXQdeB1cHXgdYB1kHXwddB1kHXQdXB1oHYAdfB1oHXwdZB1sHYQdgB1sHYAdaB1wHYgdhB1wHYQdbB10HYwdkB10HZAdeB18HZQdjB18HYwddB2AHZgdlB2AHZQdfB2EHZwdmB2EHZgdgB2IHaAdnB2IHZwdhB2MHaQdqB2MHagdkB2UHawdpB2UHaQdjB2YHbAdrB2YHawdlB2cHbQdsB2cHbAdmB2gHbgdtB2gHbQdnB2kHbwdwB2kHcAdqB2sHcQdvB2sHbwdpB2wHcgdxB2wHcQdrB20HcwdyB20HcgdsB24HdAdzB24HcwdtB28HdQd2B28HdgdwB3EHdwd1B3EHdQdvB3IHeAd3B3IHdwdxB3MHeQd4B3MHeAdyB3QHegd5B3QHeQdzB3UHewd8B3UHfAd2B3cHfQd7B3cHewd1B3gHfgd9B3gHfQd3B3kHfwd+B3kHfgd4B3oHgAd/B3oHfwd5B3sHgQeCB3sHggd8B30HgweBB30HgQd7B34HhAeDB34Hgwd9B38HhQeEB38HhAd+B4AHhgeFB4AHhQd/B4EHhweIB4EHiAeCB4MHiQeHB4MHhweBB4QHigeJB4QHiQeDB4UHiweKB4UHigeEB4YHjAeLB4YHiweFB4cHjQeOB4cHjgeIB4kHjweNB4kHjQeHB4oHkAePB4oHjweJB4sHkQeQB4sHkAeKB4wHkgeRB4wHkQeLB40HkweUB40HlAeOB48HlQeTB48HkweNB5AHlgeVB5AHlQePB5EHlweWB5EHlgeQB5IHmAeXB5IHlweRB5MHmQeaB5MHmgeUB5UHmweZB5UHmQeTB5YHnAebB5YHmweVB5cHnQecB5cHnAeWB5gHngedB5gHnQeXB5kHnwegB5kHoAeaB5sHoQefB5sHnweZB5wHogehB5wHoQebB50HoweiB50HogecB54HpAejB54HowedB58HpQemB58HpgegB6EHpwelB6EHpQefB6IHqAenB6IHpwehB6MHqQeoB6MHqAeiB6QHqgepB6QHqQejB6UHqwesB6UHrAemB6cHrQerB6cHqwelB6gHrgetB6gHrQenB6kHrweuB6kHrgeoB6oHsAevB6oHrwepB6sHsQeyB6sHsgesB60HswexB60HsQerB64HtAezB64HswetB68HtQe0B68HtAeuB7AHtge1B7AHtQevB7EHtwe4B7EHuAeyB7MHuQe3B7MHtwexB7QHuge5B7QHuQezB7UHuwe6B7UHuge0B7YHvAe7B7YHuwe1B7cHvQe+B7cHvge4B7kHvwe9B7kHvQe3B7oHwAe/B7oHvwe5B7sHwQfAB7sHwAe6B7wHwgfBB7wHwQe7B70HwwfEB70HxAe+B78HxQfDB78Hwwe9B8AHxgfFB8AHxQe/B8EHxwfGB8EHxgfAB8IHyAfHB8IHxwfBB8MHyQfKB8MHygfEB8UHywfJB8UHyQfDB8YHzAfLB8YHywfFB8cHzQfMB8cHzAfGB8gHzgfNB8gHzQfHB8kHzwfQB8kH0AfKB8sH0QfPB8sHzwfJB8wH0gfRB8wH0QfLB80H0wfSB80H0gfMB84H1AfTB84H0wfNB88H1QfWB88H1gfQB9EH1wfVB9EH1QfPB9IH2AfXB9IH1wfRB9MH2QfYB9MH2AfSB9QH2gfZB9QH2QfTB9UH2wfcB9UH3AfWB9cH3QfbB9cH2wfVB9gH3gfdB9gH3QfXB9kH3wfeB9kH3gfYB9oH4AffB9oH3wfZB9sH4QfiB9sH4gfcB90H4wfhB90H4QfbB94H5AfjB94H4wfdB98H5QfkB98H5AfeB+AH5gflB+AH5QffB+EH5wfoB+EH6AfiB+MH6QfnB+MH5wfhB+QH6gfpB+QH6QfjB+UH6wfqB+UH6gfkB+YH7AfrB+YH6wflB+cH7QfuB+cH7gfoB+kH7wftB+kH7QfnB+oH8AfvB+oH7wfpB+sH8QfwB+sH8AfqB+wH8gfxB+wH8QfrB+0H8wf0B+0H9AfuB+8H9QfzB+8H8wftB/AH9gf1B/AH9QfvB/EH9wf2B/EH9gfwB/IH+Af3B/IH9wfxB/MH+Qf6B/MH+gf0B/UH+wf5B/UH+QfzB/YH/Af7B/YH+wf1B/cH/Qf8B/cH/Af2B/gH/gf9B/gH/Qf3B/kH/wcACPkHAAj6B/sHAQj/B/sH/wf5B/wHAggBCPwHAQj7B/0HAwgCCP0HAgj8B/4HBAgDCP4HAwj9B/8HBQgGCP8HBggACAEIBwgFCAEIBQj/BwIICAgHCAIIBwgBCAMICQgICAMICAgCCAQICggJCAQICQgDCAUICwgMCAUIDAgGCAcIDQgLCAcICwgFCAgIDggNCAgIDQgHCAkIDwgOCAkIDggICAoIEAgPCAoIDwgJCAsIEQgSCAsIEggMCA0IEwgRCA0IEQgLCA4IFAgTCA4IEwgNCA8IFQgUCA8IFAgOCBAIFggVCBAIFQgPCBEIFwgYCBEIGAgSCBMIGQgXCBMIFwgRCBQIGggZCBQIGQgTCBUIGwgaCBUIGggUCBYIHAgbCBYIGwgVCBcIHQgeCBcIHggYCBkIHwgdCBkIHQgXCBoIIAgfCBoIHwgZCBsIIQggCBsIIAgaCBwIIgghCBwIIQgbCB0IIwgkCB0IJAgeCB8IJQgjCB8IIwgdCCAIJgglCCAIJQgfCCEIJwgmCCEIJgggCCIIKAgnCCIIJwghCCMIKQgqCCMIKggkCCUIKwgpCCUIKQgjCCYILAgrCCYIKwglCCcILQgsCCcILAgmCCgILggtCCgILQgnCCkILwgwCCkIMAgqCCsIMQgvCCsILwgpCCwIMggxCCwIMQgrCC0IMwgyCC0IMggsCC4INAgzCC4IMwgtCC8INQg2CC8INggwCDEINwg1CDEINQgvCDIIOAg3CDIINwgxCDMIOQg4CDMIOAgyCDQIOgg5CDQIOQgzCDUIOwg8CDUIPAg2CDcIPQg7CDcIOwg1CDgIPgg9CDgIPQg3CDkIPwg+CDkIPgg4CDoIQAg/CDoIPwg5CDsIQQhCCDsIQgg8CD0IQwhBCD0IQQg7CD4IRAhDCD4IQwg9CD8IRQhECD8IRAg+CEAIRghFCEAIRQg/CEEIRwhICEEISAhCCEMISQhHCEMIRwhBCEQISghJCEQISQhDCEUISwhKCEUISghECEYITAhLCEYISwhFCEcITQhOCEcITghICEkITwhNCEkITQhHCEoIUAhPCEoITwhJCEsIUQhQCEsIUAhKCEwIUghRCEwIUQhLCE0IUwhUCE0IVAhOCE8IVQhTCE8IUwhNCFAIVghVCFAIVQhPCFEIVwhWCFEIVghQCFIIWAhXCFIIVwhRCFMIWQhaCFMIWghUCFUIWwhZCFUIWQhTCFYIXAhbCFYIWwhVCFcIXQhcCFcIXAhWCFgIXghdCFgIXQhXCFkIXwhgCFkIYAhaCFsIYQhfCFsIXwhZCFwIYghhCFwIYQhbCF0IYwhiCF0IYghcCF4IZAhjCF4IYwhdCF8IZQhmCF8IZghgCGEIZwhlCGEIZQhfCGIIaAhnCGIIZwhhCGMIaQhoCGMIaAhiCGQIaghpCGQIaQhjCGUIawhsCGUIbAhmCGcIbQhrCGcIawhlCGgIbghtCGgIbQhnCGkIbwhuCGkIbghoCGoIcAhvCGoIbwhpCGsIcQhyCGsIcghsCG0IcwhxCG0IcQhrCG4IdAhzCG4IcwhtCG8IdQh0CG8IdAhuCHAIdgh1CHAIdQhvCHEIdwh4CHEIeAhyCHMIeQh3CHMIdwhxCHQIegh5CHQIeQhzCHUIewh6CHUIegh0CHYIfAh7CHYIewh1CHcIfQh+CHcIfgh4CHkIfwh9CHkIfQh3CHoIgAh/CHoIfwh5CHsIgQiACHsIgAh6CHwIggiBCHwIgQh7CH0IgwiECH0IhAh+CH8IhQiDCH8Igwh9CIAIhgiFCIAIhQh/CIEIhwiGCIEIhgiACIIIiAiHCIIIhwiBCIMIiQiKCIMIigiECIUIiwiJCIUIiQiDCIYIjAiLCIYIiwiFCIcIjQiMCIcIjAiGCIgIjgiNCIgIjQiHCIkIjwiQCIkIkAiKCIsIkQiPCIsIjwiJCIwIkgiRCIwIkQiLCI0IkwiSCI0IkgiMCI4IlAiTCI4IkwiNCI8IlQiWCI8IlgiQCJEIlwiVCJEIlQiPCJIImAiXCJIIlwiRCJMImQiYCJMImAiSCJQImgiZCJQImQiTCJUImwicCJUInAiWCJcInQibCJcImwiVCJgIngidCJgInQiXCJkInwieCJkIngiYCJoIoAifCJoInwiZCJsIoQiiCJsIogicCJ0IowihCJ0IoQibCJ4IpAijCJ4IowidCJ8IpQikCJ8IpAieCKAIpgilCKAIpQifCKEIpwioCKEIqAiiCKMIqQinCKMIpwihCKQIqgipCKQIqQijCKUIqwiqCKUIqgikCKYIrAirCKYIqwilCKcIrQiuCKcIrgioCKkIrwitCKkIrQinCKoIsAivCKoIrwipCKsIsQiwCKsIsAiqCKwIsgixCKwIsQirCK0Iswi0CK0ItAiuCK8ItQizCK8IswitCLAItgi1CLAItQivCLEItwi2CLEItgiwCLIIuAi3CLIItwixCLMIuQi6CLMIugi0CLUIuwi5CLUIuQizCLYIvAi7CLYIuwi1CLcIvQi8CLcIvAi2CLgIvgi9CLgIvQi3CLkIvwjACLkIwAi6CLsIwQi/CLsIvwi5CLwIwgjBCLwIwQi7CL0IwwjCCL0Iwgi8CL4IxAjDCL4Iwwi9CL8IxQjGCL8IxgjACMEIxwjFCMEIxQi/CMIIyAjHCMIIxwjBCMMIyQjICMMIyAjCCMQIygjJCMQIyQjDCMUIywjMCMUIzAjGCMcIzQjLCMcIywjFCMgIzgjNCMgIzQjHCMkIzwjOCMkIzgjICMoI0AjPCMoIzwjJCMsI0QjSCMsI0gjMCM0I0wjRCM0I0QjLCM4I1AjTCM4I0wjNCM8I1QjUCM8I1AjOCNAI1gjVCNAI1QjPCNEI1wjYCNEI2AjSCNMI2QjXCNMI1wjRCNQI2gjZCNQI2QjTCNUI2wjaCNUI2gjUCNYI3AjbCNYI2wjVCNcI3QjeCNcI3gjYCNkI3wjdCNkI3QjXCNoI4AjfCNoI3wjZCNsI4QjgCNsI4AjaCNwI4gjhCNwI4QjbCN0I4wjkCN0I5AjeCN8I5QjjCN8I4wjdCOAI5gjlCOAI5QjfCOEI5wjmCOEI5gjgCOII6AjnCOII5wjhCOMI6QjqCOMI6gjkCOUI6wjpCOUI6QjjCOYI7AjrCOYI6wjlCOcI7QjsCOcI7AjmCOgI7gjtCOgI7QjnCOkI7wjwCOkI8AjqCOsI8QjvCOsI7wjpCOwI8gjxCOwI8QjrCO0I8wjyCO0I8gjsCO4I9AjzCO4I8wjtCO8I9Qj2CO8I9gjwCPEI9wj1CPEI9QjvCPII+Aj3CPII9wjxCPMI+Qj4CPMI+AjyCPQI+gj5CPQI+QjzCPUI+wj8CPUI/Aj2CPcI/Qj7CPcI+wj1CPgI/gj9CPgI/Qj3CPkI/wj+CPkI/gj4CPoIAAn/CPoI/wj5CPsIAQkCCfsIAgn8CP0IAwkBCf0IAQn7CP4IBAkDCf4IAwn9CP8IBQkECf8IBAn+CAAJBgkFCQAJBQn/CAEJBwkICQEJCAkCCQMJCQkHCQMJBwkBCQQJCgkJCQQJCQkDCQUJCwkKCQUJCgkECQYJDAkLCQYJCwkFCQcJDQkOCQcJDgkICQkJDwkNCQkJDQkHCQoJEAkPCQoJDwkJCQsJEQkQCQsJEAkKCQwJEgkRCQwJEQkLCQ0JEwkUCQ0JFAkOCQ8JFQkTCQ8JEwkNCRAJFgkVCRAJFQkPCREJFwkWCREJFgkQCRIJGAkXCRIJFwkRCRMJGQkaCRMJGgkUCRUJGwkZCRUJGQkTCRYJHAkbCRYJGwkVCRcJHQkcCRcJHAkWCRgJHgkdCRgJHQkXCRkJHwkgCRkJIAkaCRsJIQkfCRsJHwkZCRwJIgkhCRwJIQkbCR0JIwkiCR0JIgkcCR4JJAkjCR4JIwkdCR8JJQkmCR8JJgkgCSEJJwklCSEJJQkfCSIJKAknCSIJJwkhCSMJKQkoCSMJKAkiCSQJKgkpCSQJKQkjCSUJKwksCSUJLAkmCScJLQkrCScJKwklCSgJLgktCSgJLQknCSkJLwkuCSkJLgkoCSoJMAkvCSoJLwkpCSsJMQkyCSsJMgksCS0JMwkxCS0JMQkrCS4JNAkzCS4JMwktCS8JNQk0CS8JNAkuCTAJNgk1CTAJNQkvCTEJNwk4CTEJOAkyCTMJOQk3CTMJNwkxCTQJOgk5CTQJOQkzCTUJOwk6CTUJOgk0CTYJPAk7CTYJOwk1CTcJPQk+CTcJPgk4CTkJPwk9CTkJPQk3CToJQAk/CToJPwk5CTsJQQlACTsJQAk6CTwJQglBCTwJQQk7CT0JQwlECT0JRAk+CT8JRQlDCT8JQwk9CUAJRglFCUAJRQk/CUEJRwlGCUEJRglACUIJSAlHCUIJRwlBCUMJSQlKCUMJSglECUUJSwlJCUUJSQlDCUYJTAlLCUYJSwlFCUcJTQlMCUcJTAlGCUgJTglNCUgJTQlHCUkJTwlQCUkJUAlKCUsJUQlPCUsJTwlJCUwJUglRCUwJUQlLCU0JUwlSCU0JUglMCU4JVAlTCU4JUwlNCU8JVQlWCU8JVglQCVEJVwlVCVEJVQlPCVIJWAlXCVIJVwlRCVMJWQlYCVMJWAlSCVQJWglZCVQJWQlTCVUJWwlcCVUJXAlWCVcJXQlbCVcJWwlVCVgJXgldCVgJXQlXCVkJXwleCVkJXglYCVoJYAlfCVoJXwlZCVsJYQliCVsJYglcCV0JYwlhCV0JYQlbCV4JZAljCV4JYwldCV8JZQlkCV8JZAleCWAJZgllCWAJZQlfCWEJZwloCWEJaAliCWMJaQlnCWMJZwlhCWQJaglpCWQJaQljCWUJawlqCWUJaglkCWYJbAlrCWYJawllCWcJbQluCWcJbgloCWkJbwltCWkJbQlnCWoJcAlvCWoJbwlpCWsJcQlwCWsJcAlqCWwJcglxCWwJcQlrCW0Jcwl0CW0JdAluCW8JdQlzCW8JcwltCXAJdgl1CXAJdQlvCXEJdwl2CXEJdglwCXIJeAl3CXIJdwlxCXMJeQl6CXMJegl0CXUJewl5CXUJeQlzCXYJfAl7CXYJewl1CXcJfQl8CXcJfAl2CXgJfgl9CXgJfQl3CXkJfwmACXkJgAl6CXsJgQl/CXsJfwl5CXwJggmBCXwJgQl7CX0JgwmCCX0Jggl8CX4JhAmDCX4Jgwl9CX8JhQmGCX8JhgmACYEJhwmFCYEJhQl/CYIJiAmHCYIJhwmBCYMJiQmICYMJiAmCCYQJigmJCYQJiQmDCYUJiwmMCYUJjAmGCYcJjQmLCYcJiwmFCYgJjgmNCYgJjQmHCYkJjwmOCYkJjgmICYoJkAmPCYoJjwmJCYsJkQmSCYsJkgmMCY0JkwmRCY0JkQmLCY4JlAmTCY4JkwmNCY8JlQmUCY8JlAmOCZAJlgmVCZAJlQmPCZEJlwmYCZEJmAmSCZMJmQmXCZMJlwmRCZQJmgmZCZQJmQmTCZUJmwmaCZUJmgmUCZYJnAmbCZYJmwmVCZcJnQmeCZcJngmYCZkJnwmdCZkJnQmXCZoJoAmfCZoJnwmZCZsJoQmgCZsJoAmaCZwJogmhCZwJoQmbCZ0JowmkCZ0JpAmeCZ8JpQmjCZ8JowmdCaAJpgmlCaAJpQmfCaEJpwmmCaEJpgmgCaIJqAmnCaIJpwmhCaMJqQmqCaMJqgmkCaUJqwmpCaUJqQmjCaYJrAmrCaYJqwmlCacJrQmsCacJrAmmCagJrgmtCagJrQmnCakJrwmwCakJsAmqCasJsQmvCasJrwmpCawJsgmxCawJsQmrCa0JswmyCa0JsgmsCa4JtAmzCa4JswmtCa8JtQm2Ca8JtgmwCbEJtwm1CbEJtQmvCbIJuAm3CbIJtwmxCbMJuQm4CbMJuAmyCbQJugm5CbQJuQmzCbUJuwm8CbUJvAm2CbcJvQm7CbcJuwm1CbgJvgm9CbgJvQm3CbkJvwm+CbkJvgm4CboJwAm/CboJvwm5CbsJwQnCCbsJwgm8Cb0JwwnBCb0JwQm7Cb4JxAnDCb4Jwwm9Cb8JxQnECb8JxAm+CcAJxgnFCcAJxQm/CcEJxwnICcEJyAnCCcMJyQnHCcMJxwnBCcQJygnJCcQJyQnDCcUJywnKCcUJygnECcYJzAnLCcYJywnFCccJzQnOCccJzgnICckJzwnNCckJzQnHCcoJ0AnPCcoJzwnJCcsJ0QnQCcsJ0AnKCcwJ0gnRCcwJ0QnLCc0J0wnUCc0J1AnOCc8J1QnTCc8J0wnNCdAJ1gnVCdAJ1QnPCdEJ1wnWCdEJ1gnQCdIJ2AnXCdIJ1wnRCdMJ2QnaCdMJ2gnUCdUJ2wnZCdUJ2QnTCdYJ3AnbCdYJ2wnVCdcJ3QncCdcJ3AnWCdgJ3gndCdgJ3QnXCdkJ3wngCdkJ4AnaCdsJ4QnfCdsJ3wnZCdwJ4gnhCdwJ4QnbCd0J4wniCd0J4gncCd4J5AnjCd4J4wndCd8J5QnmCd8J5gngCeEJ5wnlCeEJ5QnfCeIJ6AnnCeIJ5wnhCeMJ6QnoCeMJ6AniCeQJ6gnpCeQJ6QnjCeUJ6wnsCeUJ7AnmCecJ7QnrCecJ6wnlCegJ7gntCegJ7QnnCekJ7wnuCekJ7gnoCeoJ8AnvCeoJ7wnpCesJ8QnyCesJ8gnsCe0J8wnxCe0J8QnrCe4J9AnzCe4J8wntCe8J9Qn0Ce8J9AnuCfAJ9gn1CfAJ9QnvCfEJ9wn4CfEJ+AnyCfMJ+Qn3CfMJ9wnxCfQJ+gn5CfQJ+QnzCfUJ+wn6CfUJ+gn0CfYJ/An7CfYJ+wn1CfcJ/Qn+CfcJ/gn4CfkJ/wn9CfkJ/Qn3CfoJAAr/CfoJ/wn5CfsJAQoACvsJAAr6CfwJAgoBCvwJAQr7Cf0JAwoECv0JBAr+Cf8JBQoDCv8JAwr9CQAKBgoFCgAKBQr/CQEKBwoGCgEKBgoACgIKCAoHCgIKBwoBCgMKCQoKCgMKCgoECgUKCwoJCgUKCQoDCgYKDAoLCgYKCwoFCgcKDQoMCgcKDAoGCggKDgoNCggKDQoHCgkKDwoQCgkKEAoKCgsKEQoPCgsKDwoJCgwKEgoRCgwKEQoLCg0KEwoSCg0KEgoMCg4KFAoTCg4KEwoNCg8KFQoWCg8KFgoQChEKFwoVChEKFQoPChIKGAoXChIKFwoRChMKGQoYChMKGAoSChQKGgoZChQKGQoTChUKGwocChUKHAoWChcKHQobChcKGwoVChgKHgodChgKHQoXChkKHwoeChkKHgoYChoKIAofChoKHwoZChsKIQoiChsKIgocCh0KIwohCh0KIQobCh4KJAojCh4KIwodCh8KJQokCh8KJAoeCiAKJgolCiAKJQofCiEKJwooCiEKKAoiCiMKKQonCiMKJwohCiQKKgopCiQKKQojCiUKKwoqCiUKKgokCiYKLAorCiYKKwolCicKLQouCicKLgooCikKLwotCikKLQonCioKMAovCioKLwopCisKMQowCisKMAoqCiwKMgoxCiwKMQorCi0KMwo0Ci0KNAouCi8KNQozCi8KMwotCjAKNgo1CjAKNQovCjEKNwo2CjEKNgowCjIKOAo3CjIKNwoxCjMKOQo6CjMKOgo0CjUKOwo5CjUKOQozCjYKPAo7CjYKOwo1CjcKPQo8CjcKPAo2CjgKPgo9CjgKPQo3CjkKPwpACjkKQAo6CjsKQQo/CjsKPwo5CjwKQgpBCjwKQQo7Cj0KQwpCCj0KQgo8Cj4KRApDCj4KQwo9Cj8KRQpGCj8KRgpACkEKRwpFCkEKRQo/CkIKSApHCkIKRwpBCkMKSQpICkMKSApCCkQKSgpJCkQKSQpDCkUKSwpMCkUKTApGCkcKTQpLCkcKSwpFCkgKTgpNCkgKTQpHCkkKTwpOCkkKTgpICkoKUApPCkoKTwpJCksKUQpSCksKUgpMCk0KUwpRCk0KUQpLCk4KVApTCk4KUwpNCk8KVQpUCk8KVApOClAKVgpVClAKVQpPClEKVwpYClEKWApSClMKWQpXClMKVwpRClQKWgpZClQKWQpTClUKWwpaClUKWgpUClYKXApbClYKWwpVClcKXQpeClcKXgpYClkKXwpdClkKXQpXCloKYApfCloKXwpZClsKYQpgClsKYApaClwKYgphClwKYQpbCl0KYwpkCl0KZApeCl8KZQpjCl8KYwpdCmAKZgplCmAKZQpfCmEKZwpmCmEKZgpgCmIKaApnCmIKZwphCmMKaQpqCmMKagpkCmUKawppCmUKaQpjCmYKbAprCmYKawplCmcKbQpsCmcKbApmCmgKbgptCmgKbQpnCmkKbwpwCmkKcApqCmsKcQpvCmsKbwppCmwKcgpxCmwKcQprCm0KcwpyCm0KcgpsCm4KdApzCm4KcwptCm8KdQp2Cm8KdgpwCnEKdwp1CnEKdQpvCnIKeAp3CnIKdwpxCnMKeQp4CnMKeApyCnQKegp5CnQKeQpzCnUKewp8CnUKfAp2CncKfQp7CncKewp1CngKfgp9CngKfQp3CnkKfwp+CnkKfgp4CnoKgAp/CnoKfwp5CnsKgQqCCnsKggp8Cn0KgwqBCn0KgQp7Cn4KhAqDCn4Kgwp9Cn8KhQqECn8KhAp+CoAKhgqFCoAKhQp/CoEKhwqICoEKiAqCCoMKiQqHCoMKhwqBCoQKigqJCoQKiQqDCoUKiwqKCoUKigqECoYKjAqLCoYKiwqFCo0KjgqPCpAKjQqPCpEKkAqPCpIKkQqPCo4KkgqPCpMKlAqVCpYKkwqVCpcKlgqVCpgKlwqVCpQKmAqVCpkKmgqbCpkKmwqcCp0KngqaCp0KmgqZCp8KoAqeCp8KngqdCqEKogqgCqEKoAqfCqMKpAqiCqMKogqhCqUKpgqnCqgKpQqnCqkKqAqnCqoKqQqnCqYKqgqnCqsKrAqtCq4KqwqtCq8KrgqtCrAKrwqtCqwKsAqtCrEKsgqzCrEKswq0CrQKswq1CrQKtQq2CrYKtQq3CrYKtwq4CrgKtwq5CrgKuQq6CroKuQq7CroKuwq8CrwKuwq9CrwKvQq+Cr4KvQq/Cr4KvwrACsAKvwrBCsAKwQrCCsIKwQrDCsIKwwrECsQKwwrFCsQKxQrGCsYKxQrHCsYKxwrICsgKxwrJCsgKyQrKCrIKywrMCrIKzAqzCrMKzArNCrMKzQq1CrUKzQrOCrUKzgq3CrcKzgrPCrcKzwq5CrkKzwrQCrkK0Aq7CrsK0ArRCrsK0Qq9Cr0K0QrSCr0K0gq/Cr8K0grTCr8K0wrBCsEK0wrUCsEK1ArDCsMK1ArVCsMK1QrFCsUK1QrWCsUK1grHCscK1grXCscK1wrJCtgK2QraCtgK2grbCtgK2wrcCtgK3ArdCtgK3QreCtgK3grfCtgK3wrgCtgK4ArhCtgK4QriCtgK4grjCtgK4wrkCtgK5ArZCuUK5grnCuUK5wroCuUK6ArpCuUK6QrqCuUK6grrCuUK6wrsCuUK7ArtCuUK7QruCuUK7grvCuUK7wrwCuUK8ArxCuUK8QrmCvIK8wr0CvIK9Ar1CvYK9wrzCvYK8wryCvgK+Qr3CvgK9wr2CvoK+wr5CvoK+Qr4CvwK/Qr7CvwK+wr6Cv4K/woACwEL/goACwILAQsACwMLAgsAC/8KAwsACwQLBQsGCwcLBAsGCwgLBwsGCwkLCAsGCwULCQsGCwoLCwsMCwoLDAsNCw0LDAsOCw0LDgsPCw8LDgsQCw8LEAsRCxELEAsSCxELEgsTCxMLEgsUCxMLFAsVCxULFAsWCxULFgsXCxcLFgsYCxcLGAsZCxkLGAsaCxkLGgsbCxsLGgscCxsLHAsdCx0LHAseCx0LHgsfCx8LHgsgCx8LIAshCyELIAsiCyELIgsjCwsLJAslCwsLJQsMCwwLJQsmCwwLJgsOCw4LJgsnCw4LJwsQCxALJwsoCxALKAsSCxILKAspCxILKQsUCxQLKQsqCxQLKgsWCxYLKgsrCxYLKwsYCxgLKwssCxgLLAsaCxoLLAstCxoLLQscCxwLLQsuCxwLLgseCx4LLgsvCx4LLwsgCyALLwswCyALMAsiCzELMgszCzELMws0CzELNAs1CzELNQs2CzELNgs3CzELNws4CzELOAs5CzELOQs6CzELOgs7CzELOws8CzELPAs9CzELPQsyCz4LPwtACz4LQAtBCz4LQQtCCz4LQgtDCz4LQwtECz4LRAtFCz4LRQtGCz4LRgtHCz4LRwtICz4LSAtJCz4LSQtKCz4LSgs/C0sLTAtNC0sLTQtOC04LTQtPC04LTwtQC1ALTwtRC1ALUQtSC1ILUQtTC1ILUwtUC1QLUwtVC1QLVQtWC1YLVQtXC1YLVwtYC1gLVwtZC1gLWQtaC1oLWQtbC1oLWwtcC1wLWwtdC1wLXQteC14LXQtfC14LXwtgC2ALXwthC2ALYQtiC2ILYQtjC2ILYwtkC2QLYwtlC2QLZQtmC2YLZQtnC2YLZwtoC2gLZwtpC2gLaQtqC2oLaQtrC2oLawtsC2wLawttC2wLbQtuC24LbQtvC24LbwtwC3ALbwtxC3ALcQtyC3ILcQtzC3ILcwt0C0wLdQt2C0wLdgtNC00Ldgt3C00LdwtPC08Ldwt4C08LeAtRC1ELeAt5C1ELeQtTC1MLeQt6C1MLegtVC1ULegt7C1ULewtXC1cLewt8C1cLfAtZC1kLfAt9C1kLfQtbC1sLfQt+C1sLfgtdC10Lfgt/C10LfwtfC18LfwuAC18LgAthC2ELgAuBC2ELgQtjC2MLgQuCC2MLggtlC2ULgguDC2ULgwtnC2cLgwuEC2cLhAtpC2kLhAuFC2kLhQtrC2sLhQuGC2sLhgttC20LhguHC20LhwtvC28LhwuIC28LiAtxC3ELiAuJC3ELiQtzC3ULiguLC3ULiwt2C3YLiwuMC3YLjAt3C3cLjAuNC3cLjQt4C3gLjQuOC3gLjgt5C3kLjguPC3kLjwt6C3oLjwuQC3oLkAt7C3sLkAuRC3sLkQt8C3wLkQuSC3wLkgt9C30LkguTC30Lkwt+C34LkwuUC34LlAt/C38LlAuVC38LlQuAC4ALlQuWC4ALlguBC4ELlguXC4ELlwuCC4ILlwuYC4ILmAuDC4MLmAuZC4MLmQuEC4QLmQuaC4QLmguFC4ULmgubC4ULmwuGC4YLmwucC4YLnAuHC4cLnAudC4cLnQuIC4gLnQueC4gLnguJC58LoAuhC58LoQuiC58LogujC58LowukC58LpAulC58LpQumC58LpgunC58LpwuoC58LqAupC58LqQuqC58LqgurC58LqwusC58LrAutC58LrQuuC58LrguvC58LrwuwC58LsAuxC58LsQuyC58LsguzC58LswugC7QLtQu2C7QLtgu3C7QLtwu4C7QLuAu5C7QLuQu6C7QLugu7C7QLuwu8C7QLvAu9C7QLvQu+C7QLvgu/C7QLvwvAC7QLwAvBC7QLwQvCC7QLwgvDC7QLwwvEC7QLxAvFC7QLxQvGC7QLxgvHC7QLxwvIC7QLyAu1C8kLygvLC8kLywvMC8wLywvNC8wLzQvOC84LzQvPC84LzwvQC9ALzwvRC9AL0QvSC9IL0QvTC9IL0wvUC9QL0wvVC9QL1QvWC9YL1QvXC9YL1wvYC9gL1wvZC9gL2QvaC9oL2QvbC9oL2wvcC9wL2wvdC9wL3QveC94L3QvfC94L3wvgC+AL3wvhC+AL4QviC+IL4QvjC+IL4wvkC+QL4wvlC+QL5QvmC+YL5QvnC+YL5wvoC+gL5wvpC+gL6QvqC+oL6QvrC+oL6wvsC+wL6wvtC+wL7QvuC+4L7QvvC+4L7wvwC/AL7wvxC/AL8QvyC/IL8QvzC/IL8wv0C/QL8wv1C/QL9Qv2C/YL9Qv3C/YL9wv4C/gL9wv5C/gL+Qv6C/oL+Qv7C/oL+wv8C/wL+wv9C/wL/Qv+C/4L/Qv/C/4L/wsADAAM/wsBDAAMAQwCDAIMAQwDDAIMAwwEDAQMAwwFDAQMBQwGDMoLBwwIDMoLCAzLC8sLCAwJDMsLCQzNC80LCQwKDM0LCgzPC88LCgwLDM8LCwzRC9ELCwwMDNELDAzTC9MLDAwNDNMLDQzVC9ULDQwODNULDgzXC9cLDgwPDNcLDwzZC9kLDwwQDNkLEAzbC9sLEAwRDNsLEQzdC90LEQwSDN0LEgzfC98LEgwTDN8LEwzhC+ELEwwUDOELFAzjC+MLFAwVDOMLFQzlC+ULFQwWDOULFgznC+cLFgwXDOcLFwzpC+kLFwwYDOkLGAzrC+sLGAwZDOsLGQztC+0LGQwaDO0LGgzvC+8LGgwbDO8LGwzxC/ELGwwcDPELHAzzC/MLHAwdDPMLHQz1C/ULHQweDPULHgz3C/cLHgwfDPcLHwz5C/kLHwwgDPkLIAz7C/sLIAwhDPsLIQz9C/0LIQwiDP0LIgz/C/8LIgwjDP8LIwwBDAEMIwwkDAEMJAwDDAMMJAwlDAMMJQwFDAcMJgwnDAcMJwwIDAgMJwwoDAgMKAwJDAkMKAwpDAkMKQwKDAoMKQwqDAoMKgwLDAsMKgwrDAsMKwwMDAwMKwwsDAwMLAwNDA0MLAwtDA0MLQwODA4MLQwuDA4MLgwPDA8MLgwvDA8MLwwQDBAMLwwwDBAMMAwRDBEMMAwxDBEMMQwSDBIMMQwyDBIMMgwTDBMMMgwzDBMMMwwUDBQMMww0DBQMNAwVDBUMNAw1DBUMNQwWDBYMNQw2DBYMNgwXDBcMNgw3DBcMNwwYDBgMNww4DBgMOAwZDBkMOAw5DBkMOQwaDBoMOQw6DBoMOgwbDBsMOgw7DBsMOwwcDBwMOww8DBwMPAwdDB0MPAw9DB0MPQweDB4MPQw+DB4MPgwfDB8MPgw/DB8MPwwgDCAMPwxADCAMQAwhDCEMQAxBDCEMQQwiDCIMQQxCDCIMQgwjDCMMQgxDDCMMQwwkDCQMQwxEDCQMRAwlDEUMRgxHDEUMRwxIDEUMSAxJDEUMSQxKDEUMSgxLDEUMSwxMDEUMTAxNDEUMTQxODEUMTgxPDEUMTwxQDEUMUAxRDEUMUQxSDEUMUgxTDEUMUwxUDEUMVAxVDEUMVQxWDEUMVgxXDEUMVwxYDEUMWAxZDEUMWQxaDEUMWgxbDEUMWwxcDEUMXAxdDEUMXQxeDEUMXgxfDEUMXwxgDEUMYAxhDEUMYQxiDEUMYgxjDEUMYwxGDGQMZQxmDGQMZgxnDGQMZwxoDGQMaAxpDGQMaQxqDGQMagxrDGQMawxsDGQMbAxtDGQMbQxuDGQMbgxvDGQMbwxwDGQMcAxxDGQMcQxyDGQMcgxzDGQMcwx0DGQMdAx1DGQMdQx2DGQMdgx3DGQMdwx4DGQMeAx5DGQMeQx6DGQMegx7DGQMewx8DGQMfAx9DGQMfQx+DGQMfgx/DGQMfwyADGQMgAyBDGQMgQyCDGQMggxlDIMMhAyFDIMMhQyGDIcMiAyEDIcMhAyDDIkMigyIDIkMiAyHDIsMjAyKDIsMigyJDI0MjgyMDI0MjAyLDIQMjwyQDIQMkAyFDIgMkQyPDIgMjwyEDIoMkgyRDIoMkQyIDIwMkwySDIwMkgyKDI4MlAyTDI4MkwyMDJUMlgyXDJgMlQyXDJkMmAyXDJoMmQyXDJYMmgyXDJsMnAydDJ4MmwydDJ8MngydDKAMnwydDJwMoAydDA=="],"shuttle":[2610,8280,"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SABJAEoASABKAEsATABNAEkATABJAEgATgBPAE0ATgBNAEwAUABRAE8AUABPAE4AUgBTAFEAUgBRAFAAVABVAFYAVwBUAFYAWABXAFYAWQBYAFYAVQBZAFYAWgBbAFwAXQBaAFwAXgBdAFwAXwBeAFwAWwBfAFwAYABhAGIAYABiAGMAZABlAGEAZABhAGAAZgBnAGUAZgBlAGQAaABpAGcAaABnAGYAagBrAGkAagBpAGgAbABtAG4AbwBsAG4AcABvAG4AcQBwAG4AbQBxAG4AcgBzAHQAdQByAHQAdgB1AHQAdwB2AHQAcwB3AHQAeAB5AHoAeAB6AHsAfAB9AHkAfAB5AHgAfgB/AH0AfgB9AHwAgACBAH8AgAB/AH4AggCDAIEAggCBAIAAhACFAIYAhwCEAIYAiACHAIYAiQCIAIYAhQCJAIYAigCLAIwAjQCKAIwAjgCNAIwAjwCOAIwAiwCPAIwAkACRAJIAkACSAJMAlACVAJEAlACRAJAAlgCXAJUAlgCVAJQAmACZAJcAmACXAJYAmgCbAJkAmgCZAJgAnACdAJ4AnwCcAJ4AoACfAJ4AoQCgAJ4AnQChAJ4AogCjAKQApQCiAKQApgClAKQApwCmAKQAowCnAKQAqACpAKoAqACqAKsArACtAKkArACpAKgArgCvAK0ArgCtAKwAsACxAK8AsACvAK4AsgCzALEAsgCxALAAtAC1ALYAtwC0ALYAuAC3ALYAuQC4ALYAtQC5ALYAugC7ALwAvQC6ALwAvgC9ALwAvwC+ALwAuwC/ALwAwADBAMIAwADCAMMAxADFAMEAxADBAMAAxgDHAMUAxgDFAMQAyADJAMcAyADHAMYAygDLAMkAygDJAMgAwQDMAM0AwQDNAMIAxQDOAMwAxQDMAMEAxwDPAM4AxwDOAMUAyQDQAM8AyQDPAMcAywDRANAAywDQAMkAzADSANMAzADTAM0AzgDUANIAzgDSAMwAzwDVANQAzwDUAM4A0ADWANUA0ADVAM8A0QDXANYA0QDWANAA2ADZANoA2wDYANoA3ADbANoA3QDcANoA2QDdANoA3gDfAOAA4QDeAOAA4gDhAOAA4wDiAOAA3wDjAOAA5ADlAOYA5ADmAOcA6ADpAOUA6ADlAOQA6gDrAOkA6gDpAOgA7ADtAOsA7ADrAOoA7gDvAO0A7gDtAOwA5QDwAPEA5QDxAOYA6QDyAPAA6QDwAOUA6wDzAPIA6wDyAOkA7QD0APMA7QDzAOsA7wD1APQA7wD0AO0A8AD2APcA8AD3APEA8gD4APYA8gD2APAA8wD5APgA8wD4APIA9AD6APkA9AD5APMA9QD7APoA9QD6APQA/AD9AP4A/wD8AP4AAAH/AP4AAQEAAf4A/QABAf4AAgEDAQQBBQECAQQBBgEFAQQBBwEGAQQBAwEHAQQBCAEJAQoBCAEKAQsBDAENAQkBDAEJAQgBDgEPAQ0BDgENAQwBEAERAQ8BEAEPAQ4BEgETAREBEgERARABCQEUARUBCQEVAQoBDQEWARQBDQEUAQkBDwEXARYBDwEWAQ0BEQEYARcBEQEXAQ8BEwEZARgBEwEYAREBFAEaARsBFAEbARUBFgEcARoBFgEaARQBFwEdARwBFwEcARYBGAEeAR0BGAEdARcBGQEfAR4BGQEeARgBIAEhASIBIwEgASIBJAEjASIBJQEkASIBIQElASIBJgEnASgBKQEmASgBKgEpASgBKwEqASgBJwErASgBLAEtAS4BLAEuAS8BMAExAS0BMAEtASwBMgEzATEBMgExATABNAE1ATMBNAEzATIBNgE3ATUBNgE1ATQBLQE4ATkBLQE5AS4BMQE6ATgBMQE4AS0BMwE7AToBMwE6ATEBNQE8ATsBNQE7ATMBNwE9ATwBNwE8ATUBOAE+AT8BOAE/ATkBOgFAAT4BOgE+ATgBOwFBAUABOwFAAToBPAFCAUEBPAFBATsBPQFDAUIBPQFCATwBRAFFAUYBRwFEAUYBSAFHAUYBSQFIAUYBRQFJAUYBSgFLAUwBTQFKAUwBTgFNAUwBTwFOAUwBSwFPAUwBUAFRAVIBUAFSAVMBVAFVAVEBVAFRAVABVgFXAVUBVgFVAVQBWAFZAVcBWAFXAVYBWgFbAVkBWgFZAVgBUQFcAV0BUQFdAVIBVQFeAVwBVQFcAVEBVwFfAV4BVwFeAVUBWQFgAV8BWQFfAVcBWwFhAWABWwFgAVkBXAFiAWMBXAFjAV0BXgFkAWIBXgFiAVwBXwFlAWQBXwFkAV4BYAFmAWUBYAFlAV8BYQFnAWYBYQFmAWABaAFpAWoBawFoAWoBbAFrAWoBbQFsAWoBaQFtAWoBbgFvAXABcQFuAXABcgFxAXABcwFyAXABbwFzAXABdAF1AXYBdAF2AXcBeAF5AXUBeAF1AXQBegF7AXkBegF5AXgBfAF9AXsBfAF7AXoBfgF/AX0BfgF9AXwBdQGAAYEBdQGBAXYBeQGCAYABeQGAAXUBewGDAYIBewGCAXkBfQGEAYMBfQGDAXsBfwGFAYQBfwGEAX0BgAGGAYcBgAGHAYEBggGIAYYBggGGAYABgwGJAYgBgwGIAYIBhAGKAYkBhAGJAYMBhQGLAYoBhQGKAYQBjAGNAY4BjwGMAY4BkAGPAY4BkQGQAY4BjQGRAY4BkgGTAZQBlQGSAZQBlgGVAZQBlwGWAZQBkwGXAZQBmAGZAZoBmAGaAZsBnAGdAZkBnAGZAZgBngGfAZ0BngGdAZwBoAGhAZ8BoAGfAZ4BogGjAaEBogGhAaABmQGkAaUBmQGlAZoBnQGmAaQBnQGkAZkBnwGnAaYBnwGmAZ0BoQGoAacBoQGnAZ8BowGpAagBowGoAaEBpAGqAasBpAGrAaUBpgGsAaoBpgGqAaQBpwGtAawBpwGsAaYBqAGuAa0BqAGtAacBqQGvAa4BqQGuAagBsAGxAbIBswGwAbIBtAGzAbIBtQG0AbIBsQG1AbIBtgG3AbgBuQG2AbgBugG5AbgBuwG6AbgBtwG7AbgBvAG9Ab4BvAG+Ab8BwAHBAb0BwAG9AbwBwgHDAcEBwgHBAcABxAHFAcMBxAHDAcIBxgHHAcUBxgHFAcQBvQHIAckBvQHJAb4BwQHKAcgBwQHIAb0BwwHLAcoBwwHKAcEBxQHMAcsBxQHLAcMBxwHNAcwBxwHMAcUByAHOAc8ByAHPAckBygHQAc4BygHOAcgBywHRAdABywHQAcoBzAHSAdEBzAHRAcsBzQHTAdIBzQHSAcwB1AHVAdYB1wHUAdYB2AHXAdYB2QHYAdYB1QHZAdYB2gHbAdwB3QHaAdwB3gHdAdwB3wHeAdwB2wHfAdwB4AHhAeIB4AHiAeMB5AHlAeEB5AHhAeAB5gHnAeUB5gHlAeQB6AHpAecB6AHnAeYB6gHrAekB6gHpAegB4QHsAe0B4QHtAeIB5QHuAewB5QHsAeEB5wHvAe4B5wHuAeUB6QHwAe8B6QHvAecB6wHxAfAB6wHwAekB7AHyAfMB7AHzAe0B7gH0AfIB7gHyAewB7wH1AfQB7wH0Ae4B8AH2AfUB8AH1Ae8B8QH3AfYB8QH2AfAB+AH5AfoB+wH4AfoB/AH7AfoB/QH8AfoB+QH9AfoB/gH/AQACAQL+AQACAgIBAgACAwICAgAC/wEDAgACBAIFAgYCBAIGAgcCCAIJAgUCCAIFAgQCCgILAgkCCgIJAggCDAINAgsCDAILAgoCDgIPAg0CDgINAgwCBQIQAhECBQIRAgYCCQISAhACCQIQAgUCCwITAhICCwISAgkCDQIUAhMCDQITAgsCDwIVAhQCDwIUAg0CEAIWAhcCEAIXAhECEgIYAhYCEgIWAhACEwIZAhgCEwIYAhICFAIaAhkCFAIZAhMCFQIbAhoCFQIaAhQCHAIdAh4CHwIcAh4CIAIfAh4CIQIgAh4CHQIhAh4CIgIjAiQCJQIiAiQCJgIlAiQCJwImAiQCIwInAiQCKAIpAioCKAIqAisCLAItAikCLAIpAigCLgIvAi0CLgItAiwCMAIxAi8CMAIvAi4CMgIzAjECMgIxAjACKQI0AjUCKQI1AioCLQI2AjQCLQI0AikCLwI3AjYCLwI2Ai0CMQI4AjcCMQI3Ai8CMwI5AjgCMwI4AjECNAI6AjsCNAI7AjUCNgI8AjoCNgI6AjQCNwI9AjwCNwI8AjYCOAI+Aj0COAI9AjcCOQI/Aj4COQI+AjgCQAJBAkICQwJAAkICRAJDAkICRQJEAkICQQJFAkICRgJHAkgCSQJGAkgCSgJJAkgCSwJKAkgCRwJLAkgCTAJNAk4CTAJOAk8CUAJRAk0CUAJNAkwCUgJTAlECUgJRAlACVAJVAlMCVAJTAlICVgJXAlUCVgJVAlQCTQJYAlkCTQJZAk4CUQJaAlgCUQJYAk0CUwJbAloCUwJaAlECVQJcAlsCVQJbAlMCVwJdAlwCVwJcAlUCWAJeAl8CWAJfAlkCWgJgAl4CWgJeAlgCWwJhAmACWwJgAloCXAJiAmECXAJhAlsCXQJjAmICXQJiAlwCZAJlAmYCZwJkAmYCaAJnAmYCaQJoAmYCZQJpAmYCagJrAmwCbQJqAmwCbgJtAmwCbwJuAmwCawJvAmwCcAJxAnICcAJyAnMCdAJ1AnECdAJxAnACdgJ3AnUCdgJ1AnQCeAJ5AncCeAJ3AnYCegJ7AnkCegJ5AngCcQJ8An0CcQJ9AnICdQJ+AnwCdQJ8AnECdwJ/An4CdwJ+AnUCeQKAAn8CeQJ/AncCewKBAoACewKAAnkCfAKCAoMCfAKDAn0CfgKEAoICfgKCAnwCfwKFAoQCfwKEAn4CgAKGAoUCgAKFAn8CgQKHAoYCgQKGAoACiAKJAooCiwKIAooCjAKLAooCjQKMAooCiQKNAooCjgKPApACkQKOApACkgKRApACkwKSApACjwKTApAClAKVApYClAKWApcCmAKZApUCmAKVApQCmgKbApkCmgKZApgCnAKdApsCnAKbApoCngKfAp0CngKdApwClQKgAqEClQKhApYCmQKiAqACmQKgApUCmwKjAqICmwKiApkCnQKkAqMCnQKjApsCnwKlAqQCnwKkAp0CoAKmAqcCoAKnAqECogKoAqYCogKmAqACowKpAqgCowKoAqICpAKqAqkCpAKpAqMCpQKrAqoCpQKqAqQCrAKtAq4CrwKsAq4CsAKvAq4CsQKwAq4CrQKxAq4CsgKzArQCtQKyArQCtgK1ArQCtwK2ArQCswK3ArQCuAK5AroCuAK6ArsCvAK9ArkCvAK5ArgCvgK/Ar0CvgK9ArwCwALBAr8CwAK/Ar4CwgLDAsECwgLBAsACuQLEAsUCuQLFAroCvQLGAsQCvQLEArkCvwLHAsYCvwLGAr0CwQLIAscCwQLHAr8CwwLJAsgCwwLIAsECxALKAssCxALLAsUCxgLMAsoCxgLKAsQCxwLNAswCxwLMAsYCyALOAs0CyALNAscCyQLPAs4CyQLOAsgC0ALRAtIC0wLQAtIC1ALTAtIC1QLUAtIC0QLVAtIC1gLXAtgC2QLWAtgC2gLZAtgC2wLaAtgC1wLbAtgC3ALdAt4C3ALeAt8C4ALhAt0C4ALdAtwC4gLjAuEC4gLhAuAC5ALlAuMC5ALjAuIC5gLnAuUC5gLlAuQC3QLoAukC3QLpAt4C4QLqAugC4QLoAt0C4wLrAuoC4wLqAuEC5QLsAusC5QLrAuMC5wLtAuwC5wLsAuUC6ALuAu8C6ALvAukC6gLwAu4C6gLuAugC6wLxAvAC6wLwAuoC7ALyAvEC7ALxAusC7QLzAvIC7QLyAuwC9AL1AvYC9wL0AvYC+AL3AvYC+QL4AvYC9QL5AvYC+gL7AvwC/QL6AvwC/gL9AvwC/wL+AvwC+wL/AvwCAAMBAwIDAAMCAwMDBAMFAwEDBAMBAwADBgMHAwUDBgMFAwQDCAMJAwcDCAMHAwYDCgMLAwkDCgMJAwgDAQMMAw0DAQMNAwIDBQMOAwwDBQMMAwEDBwMPAw4DBwMOAwUDCQMQAw8DCQMPAwcDCwMRAxADCwMQAwkDDAMSAxMDDAMTAw0DDgMUAxIDDgMSAwwDDwMVAxQDDwMUAw4DEAMWAxUDEAMVAw8DEQMXAxYDEQMWAxADGAMZAxoDGwMYAxoDHAMbAxoDHQMcAxoDGQMdAxoDHgMfAyADIQMeAyADIgMhAyADIwMiAyADHwMjAyADJAMlAyYDJAMmAycDKAMpAyUDKAMlAyQDKgMrAykDKgMpAygDLAMtAysDLAMrAyoDLgMvAy0DLgMtAywDJQMwAzEDJQMxAyYDKQMyAzADKQMwAyUDKwMzAzIDKwMyAykDLQM0AzMDLQMzAysDLwM1AzQDLwM0Ay0DMAM2AzcDMAM3AzEDMgM4AzYDMgM2AzADMwM5AzgDMwM4AzIDNAM6AzkDNAM5AzMDNQM7AzoDNQM6AzQDPAM9Az4DPwM8Az4DQAM/Az4DQQNAAz4DPQNBAz4DQgNDA0QDRQNCA0QDRgNFA0QDRwNGA0QDQwNHA0QDSANJA0oDSANKA0sDTANNA0kDTANJA0gDTgNPA00DTgNNA0wDUANRA08DUANPA04DUgNTA1EDUgNRA1ADSQNUA1UDSQNVA0oDTQNWA1QDTQNUA0kDTwNXA1YDTwNWA00DUQNYA1cDUQNXA08DUwNZA1gDUwNYA1EDVANaA1sDVANbA1UDVgNcA1oDVgNaA1QDVwNdA1wDVwNcA1YDWANeA10DWANdA1cDWQNfA14DWQNeA1gDYANhA2IDYwNgA2IDZANjA2IDZQNkA2IDYQNlA2IDZgNnA2gDaQNmA2gDagNpA2gDawNqA2gDZwNrA2gDbANtA24DbANuA28DcANxA20DcANtA2wDcgNzA3EDcgNxA3ADdAN1A3MDdANzA3IDdgN3A3UDdgN1A3QDbQN4A3kDbQN5A24DcQN6A3gDcQN4A20DcwN7A3oDcwN6A3EDdQN8A3sDdQN7A3MDdwN9A3wDdwN8A3UDeAN+A38DeAN/A3kDegOAA34DegN+A3gDewOBA4ADewOAA3oDfAOCA4EDfAOBA3sDfQODA4IDfQOCA3wDhAOFA4YDhwOEA4YDiAOHA4YDiQOIA4YDhQOJA4YDigOLA4wDjQOKA4wDjgONA4wDjwOOA4wDiwOPA4wDkAORA5IDkAOSA5MDlAOVA5EDlAORA5ADlgOXA5UDlgOVA5QDmAOZA5cDmAOXA5YDmgObA5kDmgOZA5gDkQOcA50DkQOdA5IDlQOeA5wDlQOcA5EDlwOfA54DlwOeA5UDmQOgA58DmQOfA5cDmwOhA6ADmwOgA5kDnAOiA6MDnAOjA50DngOkA6IDngOiA5wDnwOlA6QDnwOkA54DoAOmA6UDoAOlA58DoQOnA6YDoQOmA6ADqAOpA6oDqwOoA6oDrAOrA6oDrQOsA6oDqQOtA6oDrgOvA7ADsQOuA7ADsgOxA7ADswOyA7ADrwOzA7ADtAO1A7YDtAO2A7cDuAO5A7UDuAO1A7QDugO7A7kDugO5A7gDvAO9A7sDvAO7A7oDvgO/A70DvgO9A7wDtQPAA8EDtQPBA7YDuQPCA8ADuQPAA7UDuwPDA8IDuwPCA7kDvQPEA8MDvQPDA7sDvwPFA8QDvwPEA70DwAPGA8cDwAPHA8EDwgPIA8YDwgPGA8ADwwPJA8gDwwPIA8IDxAPKA8kDxAPJA8MDxQPLA8oDxQPKA8QDzAPNA84DzwPMA84D0APPA84D0QPQA84DzQPRA84D0gPTA9QD1QPSA9QD1gPVA9QD1wPWA9QD0wPXA9QD2APZA9oD2APaA9sD3APdA9kD3APZA9gD3gPfA90D3gPdA9wD4APhA98D4APfA94D4gPjA+ED4gPhA+AD2QPkA+UD2QPlA9oD3QPmA+QD3QPkA9kD3wPnA+YD3wPmA90D4QPoA+cD4QPnA98D4wPpA+gD4wPoA+ED5APqA+sD5APrA+UD5gPsA+oD5gPqA+QD5wPtA+wD5wPsA+YD6APuA+0D6APtA+cD6QPvA+4D6QPuA+gD8APxA/ID8wPwA/ID9APzA/ID9QP0A/ID8QP1A/ID9gP3A/gD+QP2A/gD+gP5A/gD+wP6A/gD9wP7A/gD/AP9A/4D/AP+A/8DAAQBBP0DAAT9A/wDAgQDBAEEAgQBBAAEBAQFBAMEBAQDBAIEBgQHBAUEBgQFBAQE/QMIBAkE/QMJBP4DAQQKBAgEAQQIBP0DAwQLBAoEAwQKBAEEBQQMBAsEBQQLBAMEBwQNBAwEBwQMBAUECAQOBA8ECAQPBAkECgQQBA4ECgQOBAgECwQRBBAECwQQBAoEDAQSBBEEDAQRBAsEDQQTBBIEDQQSBAwEFAQVBBYEFwQUBBYEGAQXBBYEGQQYBBYEFQQZBBYEGgQbBBwEHQQaBBwEHgQdBBwEHwQeBBwEGwQfBBwEIAQhBCIEIAQiBCMEJAQlBCEEJAQhBCAEJgQnBCUEJgQlBCQEKAQpBCcEKAQnBCYEKgQrBCkEKgQpBCgEIQQsBC0EIQQtBCIEJQQuBCwEJQQsBCEEJwQvBC4EJwQuBCUEKQQwBC8EKQQvBCcEKwQxBDAEKwQwBCkELAQyBDMELAQzBC0ELgQ0BDIELgQyBCwELwQ1BDQELwQ0BC4EMAQ2BDUEMAQ1BC8EMQQ3BDYEMQQ2BDAEOAQ5BDoEOwQ4BDoEPAQ7BDoEPQQ8BDoEOQQ9BDoEPgQ/BEAEQQQ+BEAEQgRBBEAEQwRCBEAEPwRDBEAERARFBEYERARGBEcESARJBEUESARFBEQESgRLBEkESgRJBEgETARNBEsETARLBEoETgRPBE0ETgRNBEwERQRQBFEERQRRBEYESQRSBFAESQRQBEUESwRTBFIESwRSBEkETQRUBFMETQRTBEsETwRVBFQETwRUBE0EUARWBFcEUARXBFEEUgRYBFYEUgRWBFAEUwRZBFgEUwRYBFIEVARaBFkEVARZBFMEVQRbBFoEVQRaBFQEXARdBF4EXwRcBF4EYARfBF4EYQRgBF4EXQRhBF4EYgRjBGQEZQRiBGQEZgRlBGQEZwRmBGQEYwRnBGQEaARpBGoEaARqBGsEbARtBGkEbARpBGgEbgRvBG0EbgRtBGwEcARxBG8EcARvBG4EcgRzBHEEcgRxBHAEaQR0BHUEaQR1BGoEbQR2BHQEbQR0BGkEbwR3BHYEbwR2BG0EcQR4BHcEcQR3BG8EcwR5BHgEcwR4BHEEdAR6BHsEdAR7BHUEdgR8BHoEdgR6BHQEdwR9BHwEdwR8BHYEeAR+BH0EeAR9BHcEeQR/BH4EeQR+BHgEgASBBIIEgwSABIIEhASDBIIEhQSEBIIEgQSFBIIEhgSHBIgEiQSGBIgEigSJBIgEiwSKBIgEhwSLBIgEjASNBI4EjASOBI8EkASRBI0EkASNBIwEkgSTBJEEkgSRBJAElASVBJMElASTBJIElgSXBJUElgSVBJQEjQSYBJkEjQSZBI4EkQSaBJgEkQSYBI0EkwSbBJoEkwSaBJEElQScBJsElQSbBJMElwSdBJwElwScBJUEmASeBJ8EmASfBJkEmgSgBJ4EmgSeBJgEmwShBKAEmwSgBJoEnASiBKEEnAShBJsEnQSjBKIEnQSiBJwEpASlBKYEpwSkBKYEqASnBKYEqQSoBKYEpQSpBKYEqgSrBKwErQSqBKwErgStBKwErwSuBKwEqwSvBKwEsASxBLIEsASyBLMEtAS1BLEEtASxBLAEtgS3BLUEtgS1BLQEuAS5BLcEuAS3BLYEugS7BLkEugS5BLgEsQS8BL0EsQS9BLIEtQS+BLwEtQS8BLEEtwS/BL4EtwS+BLUEuQTABL8EuQS/BLcEuwTBBMAEuwTABLkEvATCBMMEvATDBL0EvgTEBMIEvgTCBLwEvwTFBMQEvwTEBL4EwATGBMUEwATFBL8EwQTHBMYEwQTGBMAEyATJBMoEywTIBMoEzATLBMoEzQTMBMoEyQTNBMoEzgTPBNAE0QTOBNAE0gTRBNAE0wTSBNAEzwTTBNAE1ATVBNYE1ATWBNcE2ATZBNUE2ATVBNQE2gTbBNkE2gTZBNgE3ATdBNsE3ATbBNoE3gTfBN0E3gTdBNwE1QTgBOEE1QThBNYE2QTiBOAE2QTgBNUE2wTjBOIE2wTiBNkE3QTkBOME3QTjBNsE3wTlBOQE3wTkBN0E4ATmBOcE4ATnBOEE4gToBOYE4gTmBOAE4wTpBOgE4wToBOIE5ATqBOkE5ATpBOME5QTrBOoE5QTqBOQE7ATtBO4E7wTsBO4E8ATvBO4E8QTwBO4E7QTxBO4E8gTzBPQE9QTyBPQE9gT1BPQE9wT2BPQE8wT3BPQE+AT5BPoE+AT6BPsE/AT9BPkE/AT5BPgE/gT/BP0E/gT9BPwEAAUBBf8EAAX/BP4EAgUDBQEFAgUBBQAF+QQEBQUF+QQFBfoE/QQGBQQF/QQEBfkE/wQHBQYF/wQGBf0EAQUIBQcFAQUHBf8EAwUJBQgFAwUIBQEFBAUKBQsFBAULBQUFBgUMBQoFBgUKBQQFBwUNBQwFBwUMBQYFCAUOBQ0FCAUNBQcFCQUPBQ4FCQUOBQgFEAURBRIFEwUQBRIFFAUTBRIFFQUUBRIFEQUVBRIFFgUXBRgFGQUWBRgFGgUZBRgFGwUaBRgFFwUbBRgFHAUdBR4FHAUeBR8FIAUhBR0FIAUdBRwFIgUjBSEFIgUhBSAFJAUlBSMFJAUjBSIFJgUnBSUFJgUlBSQFHQUoBSkFHQUpBR4FIQUqBSgFIQUoBR0FIwUrBSoFIwUqBSEFJQUsBSsFJQUrBSMFJwUtBSwFJwUsBSUFKAUuBS8FKAUvBSkFKgUwBS4FKgUuBSgFKwUxBTAFKwUwBSoFLAUyBTEFLAUxBSsFLQUzBTIFLQUyBSwFNAU1BTYFNwU0BTYFOAU3BTYFOQU4BTYFNQU5BTYFOgU7BTwFPQU6BTwFPgU9BTwFPwU+BTwFOwU/BTwFQAVBBUIFQAVCBUMFRAVFBUEFRAVBBUAFRgVHBUUFRgVFBUQFSAVJBUcFSAVHBUYFSgVLBUkFSgVJBUgFQQVMBU0FQQVNBUIFRQVOBUwFRQVMBUEFRwVPBU4FRwVOBUUFSQVQBU8FSQVPBUcFSwVRBVAFSwVQBUkFTAVSBVMFTAVTBU0FTgVUBVIFTgVSBUwFTwVVBVQFTwVUBU4FUAVWBVUFUAVVBU8FUQVXBVYFUQVWBVAFWAVZBVoFWwVYBVoFXAVbBVoFXQVcBVoFWQVdBVoFXgVfBWAFYQVeBWAFYgVhBWAFYwViBWAFXwVjBWAFZAVlBWYFZAVmBWcFaAVpBWUFaAVlBWQFagVrBWkFagVpBWgFbAVtBWsFbAVrBWoFbgVvBW0FbgVtBWwFZQVwBXEFZQVxBWYFaQVyBXAFaQVwBWUFawVzBXIFawVyBWkFbQV0BXMFbQVzBWsFbwV1BXQFbwV0BW0FcAV2BXcFcAV3BXEFcgV4BXYFcgV2BXAFcwV5BXgFcwV4BXIFdAV6BXkFdAV5BXMFdQV7BXoFdQV6BXQFfAV9BX4FfwV8BX4FgAV/BX4FgQWABX4FfQWBBX4FggWDBYQFhQWCBYQFhgWFBYQFhwWGBYQFgwWHBYQFiAWJBYoFiAWKBYsFjAWNBYkFjAWJBYgFjgWPBY0FjgWNBYwFkAWRBY8FkAWPBY4FkgWTBZEFkgWRBZAFiQWUBZUFiQWVBYoFjQWWBZQFjQWUBYkFjwWXBZYFjwWWBY0FkQWYBZcFkQWXBY8FkwWZBZgFkwWYBZEFlAWaBZsFlAWbBZUFlgWcBZoFlgWaBZQFlwWdBZwFlwWcBZYFmAWeBZ0FmAWdBZcFmQWfBZ4FmQWeBZgFoAWhBaIFowWgBaIFpAWjBaIFpQWkBaIFoQWlBaIFpgWnBagFqQWmBagFqgWpBagFqwWqBagFpwWrBagFrAWtBa4FrAWuBa8FsAWxBa0FsAWtBawFsgWzBbEFsgWxBbAFtAW1BbMFtAWzBbIFtgW3BbUFtgW1BbQFrQW4BbkFrQW5Ba4FsQW6BbgFsQW4Ba0FswW7BboFswW6BbEFtQW8BbsFtQW7BbMFtwW9BbwFtwW8BbUFuAW+Bb8FuAW/BbkFugXABb4FugW+BbgFuwXBBcAFuwXABboFvAXCBcEFvAXBBbsFvQXDBcIFvQXCBbwFxAXFBcYFxwXEBcYFyAXHBcYFyQXIBcYFxQXJBcYFygXLBcwFzQXKBcwFzgXNBcwFzwXOBcwFywXPBcwF0AXRBdIF0AXSBdMF1AXVBdEF1AXRBdAF1gXXBdUF1gXVBdQF2AXZBdcF2AXXBdYF2gXbBdkF2gXZBdgF0QXcBd0F0QXdBdIF1QXeBdwF1QXcBdEF1wXfBd4F1wXeBdUF2QXgBd8F2QXfBdcF2wXhBeAF2wXgBdkF3AXiBeMF3AXjBd0F3gXkBeIF3gXiBdwF3wXlBeQF3wXkBd4F4AXmBeUF4AXlBd8F4QXnBeYF4QXmBeAF6AXpBeoF6wXoBeoF7AXrBeoF7QXsBeoF6QXtBeoF7gXvBfAF8QXuBfAF8gXxBfAF8wXyBfAF7wXzBfAF9AX1BfYF9AX2BfcF+AX5BfUF+AX1BfQF+gX7BfkF+gX5BfgF/AX9BfsF/AX7BfoF/gX/Bf0F/gX9BfwF9QUABgEG9QUBBvYF+QUCBgAG+QUABvUF+wUDBgIG+wUCBvkF/QUEBgMG/QUDBvsF/wUFBgQG/wUEBv0FAAYGBgcGAAYHBgEGAgYIBgYGAgYGBgAGAwYJBggGAwYIBgIGBAYKBgkGBAYJBgMGBQYLBgoGBQYKBgQGDAYNBg4GDwYMBg4GEAYPBg4GEQYQBg4GDQYRBg4GEgYTBhQGFQYSBhQGFgYVBhQGFwYWBhQGEwYXBhQGGAYZBhoGGAYaBhsGHAYdBhkGHAYZBhgGHgYfBh0GHgYdBhwGIAYhBh8GIAYfBh4GIgYjBiEGIgYhBiAGGQYkBiUGGQYlBhoGHQYmBiQGHQYkBhkGHwYnBiYGHwYmBh0GIQYoBicGIQYnBh8GIwYpBigGIwYoBiEGJAYqBisGJAYrBiUGJgYsBioGJgYqBiQGJwYtBiwGJwYsBiYGKAYuBi0GKAYtBicGKQYvBi4GKQYuBigGMAYxBjIGMwYwBjIGNAYzBjIGNQY0BjIGMQY1BjIGNgY3BjgGOQY2BjgGOgY5BjgGOwY6BjgGNwY7BjgGPAY9Bj4GPAY+Bj8GQAZBBj0GQAY9BjwGQgZDBkEGQgZBBkAGRAZFBkMGRAZDBkIGRgZHBkUGRgZFBkQGPQZIBkkGPQZJBj4GQQZKBkgGQQZIBj0GQwZLBkoGQwZKBkEGRQZMBksGRQZLBkMGRwZNBkwGRwZMBkUGSAZOBk8GSAZPBkkGSgZQBk4GSgZOBkgGSwZRBlAGSwZQBkoGTAZSBlEGTAZRBksGTQZTBlIGTQZSBkwGVAZVBlYGVwZUBlYGWAZXBlYGWQZYBlYGVQZZBlYGWgZbBlwGXQZaBlwGXgZdBlwGXwZeBlwGWwZfBlwGYAZhBmIGYAZiBmMGZAZlBmEGZAZhBmAGZgZnBmUGZgZlBmQGaAZpBmcGaAZnBmYGagZrBmkGagZpBmgGYQZsBm0GYQZtBmIGZQZuBmwGZQZsBmEGZwZvBm4GZwZuBmUGaQZwBm8GaQZvBmcGawZxBnAGawZwBmkGbAZyBnMGbAZzBm0GbgZ0BnIGbgZyBmwGbwZ1BnQGbwZ0Bm4GcAZ2BnUGcAZ1Bm8GcQZ3BnYGcQZ2BnAGeAZ5BnoGewZ4BnoGfAZ7BnoGfQZ8BnoGeQZ9BnoGfgZ/BoAGgQZ+BoAGggaBBoAGgwaCBoAGfwaDBoAGhAaFBoYGhAaGBocGiAaJBoUGiAaFBoQGigaLBokGigaJBogGjAaNBosGjAaLBooGjgaPBo0GjgaNBowGhQaQBpEGhQaRBoYGiQaSBpAGiQaQBoUGiwaTBpIGiwaSBokGjQaUBpMGjQaTBosGjwaVBpQGjwaUBo0GkAaWBpcGkAaXBpEGkgaYBpYGkgaWBpAGkwaZBpgGkwaYBpIGlAaaBpkGlAaZBpMGlQabBpoGlQaaBpQGnAadBp4GnwacBp4GoAafBp4GoQagBp4GnQahBp4GogajBqQGpQaiBqQGpgalBqQGpwamBqQGowanBqQGqAapBqoGqAaqBqsGrAatBqkGrAapBqgGrgavBq0GrgatBqwGsAaxBq8GsAavBq4GsgazBrEGsgaxBrAGqQa0BrUGqQa1BqoGrQa2BrQGrQa0BqkGrwa3BrYGrwa2Bq0GsQa4BrcGsQa3Bq8Gswa5BrgGswa4BrEGtAa6BrsGtAa7BrUGtga8BroGtga6BrQGtwa9BrwGtwa8BrYGuAa+Br0GuAa9BrcGuQa/Br4GuQa+BrgGwAbBBsIGwwbABsIGxAbDBsIGxQbEBsIGwQbFBsIGxgbHBsgGyQbGBsgGygbJBsgGywbKBsgGxwbLBsgGzAbNBs4GzAbOBs8G0AbRBs0G0AbNBswG0gbTBtEG0gbRBtAG1AbVBtMG1AbTBtIG1gbXBtUG1gbVBtQGzQbYBtkGzQbZBs4G0QbaBtgG0QbYBs0G0wbbBtoG0wbaBtEG1QbcBtsG1QbbBtMG1wbdBtwG1wbcBtUG2AbeBt8G2AbfBtkG2gbgBt4G2gbeBtgG2wbhBuAG2wbgBtoG3AbiBuEG3AbhBtsG3QbjBuIG3QbiBtwG5AblBuYG5wbkBuYG6AbnBuYG6QboBuYG5QbpBuYG6gbrBuwG7QbqBuwG7gbtBuwG7wbuBuwG6wbvBuwG8AbxBvIG8AbyBvMG9Ab1BvEG9AbxBvAG9gb3BvUG9gb1BvQG+Ab5BvcG+Ab3BvYG+gb7BvkG+gb5BvgG8Qb8Bv0G8Qb9BvIG9Qb+BvwG9Qb8BvEG9wb/Bv4G9wb+BvUG+QYAB/8G+Qb/BvcG+wYBBwAH+wYAB/kG/AYCBwMH/AYDB/0G/gYEBwIH/gYCB/wG/wYFBwQH/wYEB/4GAAcGBwUHAAcFB/8GAQcHBwYHAQcGBwAHCAcJBwoHCwcIBwoHDAcLBwoHDQcMBwoHCQcNBwoHDgcPBxAHEQcOBxAHEgcRBxAHEwcSBxAHDwcTBxAHFAcVBxYHFAcWBxcHGAcZBxUHGAcVBxQHGgcbBxkHGgcZBxgHHAcdBxsHHAcbBxoHHgcfBx0HHgcdBxwHFQcgByEHFQchBxYHGQciByAHGQcgBxUHGwcjByIHGwciBxkHHQckByMHHQcjBxsHHwclByQHHwckBx0HIAcmBycHIAcnByEHIgcoByYHIgcmByAHIwcpBygHIwcoByIHJAcqBykHJAcpByMHJQcrByoHJQcqByQHLActBy4HLwcsBy4HMAcvBy4HMQcwBy4HLQcxBy4HMgczBzQHNQcyBzQHNgc1BzQHNwc2BzQHMwc3BzQHOAc5BzoHOAc6BzsHPAc9BzkHPAc5BzgHPgc/Bz0HPgc9BzwHQAdBBz8HQAc/Bz4HQgdDB0EHQgdBB0AHOQdEB0UHOQdFBzoHPQdGB0QHPQdEBzkHPwdHB0YHPwdGBz0HQQdIB0cHQQdHBz8HQwdJB0gHQwdIB0EHRAdKB0sHRAdLB0UHRgdMB0oHRgdKB0QHRwdNB0wHRwdMB0YHSAdOB00HSAdNB0cHSQdPB04HSQdOB0gHUAdRB1IHUwdQB1IHVAdTB1IHVQdUB1IHUQdVB1IHVgdXB1gHWQdWB1gHWgdZB1gHWwdaB1gHVwdbB1gHXAddB14HXAdeB18HYAdhB10HYAddB1wHYgdjB2EHYgdhB2AHZAdlB2MHZAdjB2IHZgdnB2UHZgdlB2QHXQdoB2kHXQdpB14HYQdqB2gHYQdoB10HYwdrB2oHYwdqB2EHZQdsB2sHZQdrB2MHZwdtB2wHZwdsB2UHaAduB28HaAdvB2kHagdwB24HagduB2gHawdxB3AHawdwB2oHbAdyB3EHbAdxB2sHbQdzB3IHbQdyB2wHdAd1B3YHdwd0B3YHeAd3B3YHeQd4B3YHdQd5B3YHegd7B3wHfQd6B3wHfgd9B3wHfwd+B3wHewd/B3wHgAeBB4IHgAeCB4MHhAeFB4EHhAeBB4AHhgeHB4UHhgeFB4QHiAeJB4cHiAeHB4YHigeLB4kHigeJB4gHgQeMB40HgQeNB4IHhQeOB4wHhQeMB4EHhwePB44HhweOB4UHiQeQB48HiQePB4cHiweRB5AHiweQB4kHjAeSB5MHjAeTB40HjgeUB5IHjgeSB4wHjweVB5QHjweUB44HkAeWB5UHkAeVB48HkQeXB5YHkQeWB5AHmAeZB5oHmweYB5oHnAebB5oHnQecB5oHmQedB5oHngefB6AHoQeeB6AHogehB6AHoweiB6AHnwejB6AHpAelB6YHpAemB6cHqAepB6UHqAelB6QHqgerB6kHqgepB6gHrAetB6sHrAerB6oHrgevB60HrgetB6wHpQewB7EHpQexB6YHqQeyB7AHqQewB6UHqwezB7IHqweyB6kHrQe0B7MHrQezB6sHrwe1B7QHrwe0B60HsAe2B7cHsAe3B7EHsge4B7YHsge2B7AHswe5B7gHswe4B7IHtAe6B7kHtAe5B7MHtQe7B7oHtQe6B7QHvAe9B74Hvwe8B74HwAe/B74HwQfAB74HvQfBB74HwgfDB8QHxQfCB8QHxgfFB8QHxwfGB8QHwwfHB8QHyAfJB8oHyAfKB8sHzAfNB8kHzAfJB8gHzgfPB80HzgfNB8wH0AfRB88H0AfPB84H0gfTB9EH0gfRB9AHyQfUB9UHyQfVB8oHzQfWB9QHzQfUB8kHzwfXB9YHzwfWB80H0QfYB9cH0QfXB88H0wfZB9gH0wfYB9EH1AfaB9sH1AfbB9UH1gfcB9oH1gfaB9QH1wfdB9wH1wfcB9YH2AfeB90H2AfdB9cH2QffB94H2QfeB9gH4AfhB+IH4wfgB+IH5AfjB+IH5QfkB+IH4QflB+IH5gfnB+gH6QfmB+gH6gfpB+gH6wfqB+gH5wfrB+gH7AftB+4H7AfuB+8H8AfxB+0H8AftB+wH8gfzB/EH8gfxB/AH9Af1B/MH9AfzB/IH9gf3B/UH9gf1B/QH7Qf4B/kH7Qf5B+4H8Qf6B/gH8Qf4B+0H8wf7B/oH8wf6B/EH9Qf8B/sH9Qf7B/MH9wf9B/wH9wf8B/UH+Af+B/8H+Af/B/kH+gcACP4H+gf+B/gH+wcBCAAI+wcACPoH/AcCCAEI/AcBCPsH/QcDCAII/QcCCPwHBAgFCAYIBwgECAYICAgHCAYICQgICAYIBQgJCAYICggLCAwIDQgKCAwIDggNCAwIDwgOCAwICwgPCAwIEAgRCBIIEAgSCBMIFAgVCBEIFAgRCBAIFggXCBUIFggVCBQIGAgZCBcIGAgXCBYIGggbCBkIGggZCBgIEQgcCB0IEQgdCBIIFQgeCBwIFQgcCBEIFwgfCB4IFwgeCBUIGQggCB8IGQgfCBcIGwghCCAIGwggCBkIHAgiCCMIHAgjCB0IHggkCCIIHggiCBwIHwglCCQIHwgkCB4IIAgmCCUIIAglCB8IIQgnCCYIIQgmCCAIKAgpCCoIKwgoCCoILAgrCCoILQgsCCoIKQgtCCoILggvCDAIMQguCDAIMggxCDAIMwgyCDAILwgzCDAINAg1CDYINAg2CDcIOAg5CDUIOAg1CDQIOgg7CDkIOgg5CDgIPAg9CDsIPAg7CDoIPgg/CD0IPgg9CDwIQAhBCEIIQwhACEIIRAhDCEIIRQhECEIIQQhFCEIIRghHCEgISQhGCEgISghJCEgISwhKCEgIRwhLCEgITAhNCE4ITAhOCE8IUAhRCE0IUAhNCEwIUghTCFEIUghRCFAIVAhVCFMIVAhTCFIIVghXCFUIVghVCFQIWAhZCFoIWwhYCFoIXAhbCFoIXQhcCFoIWQhdCFoIXghfCGAIYQheCGAIYghhCGAIYwhiCGAIXwhjCGAIZAhlCGYIZAhmCGcIaAhpCGUIaAhlCGQIaghrCGkIaghpCGgIbAhtCGsIbAhrCGoIbghvCG0IbghtCGwIcAhxCHIIcwhwCHIIdAhzCHIIdQh0CHIIcQh1CHIIdgh3CHgIeQh2CHgIegh5CHgIewh6CHgIdwh7CHgIfAh9CH4IfAh+CH8IgAiBCH0IgAh9CHwIggiDCIEIggiBCIAIhAiFCIMIhAiDCIIIhgiHCIUIhgiFCIQIiAiJCIoIiwiICIoIjAiLCIoIjQiMCIoIiQiNCIoIjgiPCJAIkQiOCJAIkgiRCJAIkwiSCJAIjwiTCJAIlAiVCJYIlAiWCJcImAiZCJUImAiVCJQImgibCJkImgiZCJgInAidCJsInAibCJoIngifCJ0IngidCJwIoAihCKIIowigCKIIpAijCKIIpQikCKIIoQilCKIIpginCKgIqQimCKgIqgipCKgIqwiqCKgIpwirCKgIrAitCK4IrAiuCK8IsAixCK0IsAitCKwIsgizCLEIsgixCLAItAi1CLMItAizCLIItgi3CLUItgi1CLQIuAi5CLoIuwi4CLoIvAi7CLoIvQi8CLoIuQi9CLoIvgi/CMAIwQi+CMAIwgjBCMAIwwjCCMAIvwjDCMAIxAjFCMYIxAjGCMcIyAjJCMUIyAjFCMQIygjLCMkIygjJCMgIzAjNCMsIzAjLCMoIzgjPCM0IzgjNCMwI0AjRCNII0wjQCNII1AjTCNII1QjUCNII0QjVCNII1gjXCNgI2QjWCNgI2gjZCNgI2wjaCNgI1wjbCNgI3AjdCN4I3AjeCN8I4AjhCN0I4AjdCNwI4gjjCOEI4gjhCOAI5AjlCOMI5AjjCOII5gjnCOUI5gjlCOQI6AjpCOoI6wjoCOoI7AjrCOoI7QjsCOoI6QjtCOoI7gjvCPAI8QjuCPAI8gjxCPAI8wjyCPAI7wjzCPAI9Aj1CPYI9Aj2CPcI+Aj5CPUI+Aj1CPQI+gj7CPkI+gj5CPgI/Aj9CPsI/Aj7CPoI/gj/CP0I/gj9CPwIAAkBCQIJAwkACQIJBAkDCQIJBQkECQIJAQkFCQIJBgkHCQgJCQkGCQgJCgkJCQgJCwkKCQgJBwkLCQgJDAkNCQ4JDAkOCQ8JEAkRCQ0JEAkNCQwJEgkTCREJEgkRCRAJFAkVCRMJFAkTCRIJFgkXCRUJFgkVCRQJGAkZCRoJGwkYCRoJHAkbCRoJHQkcCRoJGQkdCRoJHgkfCSAJIQkeCSAJIgkhCSAJIwkiCSAJHwkjCSAJJAklCSYJJAkmCScJKAkpCSUJKAklCSQJKgkrCSkJKgkpCSgJLAktCSsJLAkrCSoJLgkvCS0JLgktCSwJMAkxCTIJMwkwCTIJNAkzCTIJNQk0CTIJMQk1CTIJNgk3CTgJOQk2CTgJOgk5CTgJOwk6CTgJNwk7CTgJPAk9CT4JPAk+CT8JQAlBCT0JQAk9CTwJQglDCUEJQglBCUAJRAlFCUMJRAlDCUIJRglHCUUJRglFCUQJSAlJCUoJSwlICUoJTAlLCUoJTQlMCUoJSQlNCUoJTglPCVAJUQlOCVAJUglRCVAJUwlSCVAJTwlTCVAJVAlVCVYJVAlWCVcJWAlZCVUJWAlVCVQJWglbCVkJWglZCVgJXAldCVsJXAlbCVoJXglfCV0JXgldCVwJYAlhCWIJYwlgCWIJZAljCWIJZQlkCWIJYQllCWIJZglnCWgJaQlmCWgJaglpCWgJawlqCWgJZwlrCWgJbAltCW4JbAluCW8JcAlxCW0JcAltCWwJcglzCXEJcglxCXAJdAl1CXMJdAlzCXIJdgl3CXUJdgl1CXQJeAl5CXoJewl4CXoJfAl7CXoJfQl8CXoJeQl9CXoJfgl/CYAJgQl+CYAJggmBCYAJgwmCCYAJfwmDCYAJhAmFCYYJhAmGCYcJiAmJCYUJiAmFCYQJigmLCYkJigmJCYgJjAmNCYsJjAmLCYoJjgmPCY0JjgmNCYwJkAmRCZIJkwmQCZIJlAmTCZIJlQmUCZIJkQmVCZIJlgmXCZgJmQmWCZgJmgmZCZgJmwmaCZgJlwmbCZgJnAmdCZ4JnAmeCZ8JoAmhCZ0JoAmdCZwJogmjCaEJogmhCaAJpAmlCaMJpAmjCaIJpgmnCaUJpgmlCaQJqAmpCaoJqwmoCaoJrAmrCaoJrQmsCaoJqQmtCaoJrgmvCbAJsQmuCbAJsgmxCbAJswmyCbAJrwmzCbAJtAm1CbYJtAm2CbcJtwm2CbgJtwm4CbkJuQm4CboJuQm6CbsJuwm6CbwJuwm8Cb0JvQm8Cb4JvQm+Cb8Jvwm+CcAJvwnACcEJwQnACcIJwQnCCcMJwwnCCcQJwwnECcUJxQnECcYJxQnGCccJxwnGCcgJxwnICckJyQnICcoJyQnKCcsJywnKCcwJywnMCc0JzQnMCc4JzQnOCc8JzwnOCdAJzwnQCdEJ0QnQCdIJ0QnSCdMJ0wnSCdQJ0wnUCdUJ1QnUCdYJ1QnWCdcJ1wnWCdgJ1wnYCdkJ2QnYCdoJ2QnaCdsJ2wnaCdwJ2wncCd0JtQneCd8JtQnfCbYJtgnfCeAJtgngCbgJuAngCeEJuAnhCboJugnhCeIJugniCbwJvAniCeMJvAnjCb4JvgnjCeQJvgnkCcAJwAnkCeUJwAnlCcIJwgnlCeYJwgnmCcQJxAnmCecJxAnnCcYJxgnnCegJxgnoCcgJyAnoCekJyAnpCcoJygnpCeoJygnqCcwJzAnqCesJzAnrCc4JzgnrCewJzgnsCdAJ0AnsCe0J0AntCdIJ0gntCe4J0gnuCdQJ1AnuCe8J1AnvCdYJ1gnvCfAJ1gnwCdgJ2AnwCfEJ2AnxCdoJ2gnxCfIJ2gnyCdwJ3gnzCfQJ3gn0Cd8J3wn0CfUJ3wn1CeAJ4An1CfYJ4An2CeEJ4Qn2CfcJ4Qn3CeIJ4gn3CfgJ4gn4CeMJ4wn4CfkJ4wn5CeQJ5An5CfoJ5An6CeUJ5Qn6CfsJ5Qn7CeYJ5gn7CfwJ5gn8CecJ5wn8Cf0J5wn9CegJ6An9Cf4J6An+CekJ6Qn+Cf8J6Qn/CeoJ6gn/CQAK6gkACusJ6wkACgEK6wkBCuwJ7AkBCgIK7AkCCu0J7QkCCgMK7QkDCu4J7gkDCgQK7gkECu8J7wkECgUK7wkFCvAJ8AkFCgYK8AkGCvEJ8QkGCgcK8QkHCvIJCAoJCgoKCAoKCgsKCAoLCgwKCAoMCg0KCAoNCg4KCAoOCg8KCAoPChAKCAoQChEKCAoRChIKCAoSChMKCAoTChQKCAoUChUKCAoVChYKCAoWChcKCAoXChgKCAoYChkKCAoZChoKCAoaChsKCAobChwKCAocCgkKHQoeCh8KHQofCiAKHQogCiEKHQohCiIKHQoiCiMKHQojCiQKHQokCiUKHQolCiYKHQomCicKHQonCigKHQooCikKHQopCioKHQoqCisKHQorCiwKHQosCi0KHQotCi4KHQouCi8KHQovCjAKHQowCjEKHQoxCh4K"]}
;
 const farms=new Map(),assetMeshes=new Map(),newKits=[],movingParts=[];
 const plum=0x87453c,leaf=0x4b7060,pearl=0xfff3d8,ash=0xba8f62,dusk=0x33494b;
 const farmSurface=R8.phong('果丘 · 木蜡、亚麻与拉坯釉',0xffffff,32,0x38312a,{vertexColors:true});
 farmSurface.customProgramCacheKey=()=>'Orchard9:craft42';
 farmSurface.onBeforeCompile=s=>{
   s.vertexShader='attribute float kind42; varying vec2 seam42; varying float layer42;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nseam42=uv;layer42=kind42;');
   s.fragmentShader='varying vec2 seam42; varying float layer42; uniform sampler2D fabric42;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p42=seam42;
     float fine42=1.-smoothstep(.0012,.012,length(fwidth(p42)));
     float fibre42=.046*cos(315.*p42.x)*sin(247.*p42.y)+.056*sin(537.*p42.y+1.5*sin(p42.x*49.));
     float grain42=.12*(texture2D(fabric42,p42*vec2(1.4,.48)).r-.5)+.054*sin(166.*p42.x+4.2*sin(9.*p42.y));
     diffuseColor.rgb*=1.+fine42*(layer42<1.5?grain42:layer42<2.5?fibre42:0.);
   `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(layer42>4.5)totalEmissiveRadiance+=vec3(.86,.56,.24);');
   s.fragmentShader='uniform float homeNight42;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.147,.108,.072)*(.42+homeNight42);
   `);
   s.uniforms.fabric42={value:lut};s.uniforms.homeNight42=nightMix
 };
 function unpack42(key,low=false){
   const own=craftParts[key],id=key+(own?'':low?'-far':'-near');
   if(assetMeshes.has(id))return assetMeshes.get(id);
   const [n,k,encoded]=own||HomeCraft104.assets[key][+low];
   const buf=islandBytes(encoded),q=new Int16Array(buf),u=new Uint16Array(buf),s=new Int8Array(buf);
   const tint=HomeCraft104.pigments.map(v=>new T.Color(parseInt(v[1],16)));
   const p=new Float32Array(3*n),N=new Int8Array(3*n),c=new Float32Array(3*n),uv=new Uint16Array(2*n),m=new Uint8Array(n);
   for(let i=0;i<n;i++){
     for(let h=0;h<3;h++){p[i*3+h]=q[i*7+h]/12000;N[i*3+h]=s[i*14+6+h]}
     const a=s[i*14+9];tint[a].toArray(c,i*3);m[i]=HomeCraft104.pigments[a][2];
     uv[i*2]=u[i*7+5];uv[i*2+1]=u[i*7+6]
   }
   const g=new T.BufferGeometry();g.name='果丘 · '+id;
   for(const [k,v,l,r]of [['position',p,3],['normal',N,3,true],['color',c,3],['uv',uv,2,true],['kind42',m,1]])g.setAttribute(k,new T.BufferAttribute(v,l,!!r));
   g.setIndex(new T.BufferAttribute(new Uint16Array(buf,n*14,k),1));g.computeBoundingSphere();
   assetMeshes.set(id,g);return g
 }
 function object42(key,x,y,z,a=0,w=1,h=w,d=w){
    const matrix=new T.Matrix4().makeRotationY(a).scale(new V(w,h,d)).setPosition(x,y,z);
    if(!farms.has(key))farms.set(key,[]);
    farms.get(key).push({matrix,x,y,z})
 }
 function turn42(key,x,y,z){
    const origin=group(key,root,x,y,z);
    movingParts.push({origin,key,x,y,z});return origin
 }
 let last42=-1;
 const previous42=new V(1e6,0,0);
 function furniture42(camera,q,force){
    const p=camera.position;
    if(!force&&last42===q&&previous42.distanceToSquared(p)<1.44)return;
    if(!newKits.length&&(p.x<110||p.x>780||p.z< -1460||p.z> -1050))return;
    last42=q;previous42.copy(p);
    if(!newKits.length){
       for(const [key,places] of farms)for(const low of craftParts[key]?[false]:[true,false]){
          const g=unpack42(key,low),mesh=new T.InstancedMesh(g,farmSurface,places.length);
          mesh.receiveShadow=true;mesh.castShadow=false;mesh.name=g.name;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
          root.add(mesh);newKits.push({mesh,places,low,small:!!craftParts[key]})
       }
       for(const t of movingParts){
          const g=unpack42(t.key);
          R8.draw(t.origin,g,farmSurface,g.name,false)
       }
    }
    const close=q===0?11:18,far=q===0?43:69;
    for(const {mesh,places,low,small}of newKits){
      let i=0;
      for(const b of places){
         const d=(p.x-b.x)**2+(p.z-b.z)**2+(p.y-b.y)**2;
         if(d<far*far&&(small||low===(d>=close*close)))mesh.setMatrixAt(i++,b.matrix)
      }
      mesh.visible=!!i;mesh.count=i;
      if(i){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()}
    }
    for(const t of movingParts)t.origin.visible=t.origin.position.distanceToSquared(p)<far*far
 }
 detailCallbacks.push(furniture42);
 // The sign, work, interior palette, and actual craft tool belong to
 // the same stable address. Reset is local to the session; no trade.
 const hamlets=[
  ['坡麓守园人之家','守园人家','GROWER','home',0x46665d,'读采收日记',['三月 · 疏掉过密的花苞','六月 · 检查果袋里的幼果','九月 · 按枝条分筐入库']],
  ['蓝花染布间','蓝花染坊','INDIGO','dye',0x325875,'染一方蓝布',['浸麻布','提起沥水','展开晾蓝']],
  ['南坡石磨坊','南坡石磨','FLOUR','mill',0x43655a,'转动石磨',['拨麦粒入磨眼','推动上磨','收拢麦粉']],
  ['麦香面包屋','麦香烘焙','BAKERY','bake',0x99563a,'烤一炉乡村面包',['把面坯送入炉膛','烤出深金表皮','取出麦包']],
  ['苹果树下小院','苹果小院','APPLE','home',0x986039,'调节窗边阅读灯',['晨读 · 奶油白','午后 · 蜂蜜色','夜读 · 烛光']],
  ['植物拓印室','叶脉工房','IMPRINT','press',0x547046,'制作叶脉拓印',['挑选叶片','下压棉纸','揭下叶脉画']],
  ['北坡榨油坊','北坡榨油','SEED OIL','mill',0x834531,'螺旋压榨',['推入籽饼','旋紧压杆','接取金色籽油']],
  ['榛果茶居','榛果茶居','NUT TEA','home',0x886339,'温壶泡果茶',['温壶','加榛果与茶叶','分杯品茶']],
  ['野餐手记屋','野餐手记','FIELD NOTES','home',0x326962,'翻阅花期册',['野樱 · 三月满树雪','苹果 · 四月枝头白','绣球 · 六月入夏蓝']],
  ['果脯烘制间','果干工房','DRIED FRUIT','dry',0x95463e,'烘一盘苹果片',['铺开切片','推入风干架','抽出香脆果片']],
  ['蜂农小舍','蜂农小舍','HONEY','home',0x9f6636,'试装蜂蜜',['置入空罐','注入金色蜂蜜','加盖封存']],
  ['梭织间','手织工房','LOOM','loom',0x3a6975,'试织亚麻布',['过梭','提综换线','打紧布边']]
 ];
 function address42(i,x,y,z,w,d,mill=false){
   const [building,short,en,type,accent,work,steps]=hamlets[i];
   const a={id:'orchard-'+(1+(i>>1))+(i%2?'-E':'-W'),i,x,y,z,w,d,mill,building,short,en,type,accent,work,steps,rooms:[],actions:[],levels:[]};
   villageRooms.push(a);return a
 }
 const world42=(a,u,v,h=0)=>({x:a.x+u,y:a.y+h,z:a.z+v});
 function pose42(a,u,v,yaw,pitch=-.09,h=0){
    return {...world42(a,u,v,h),yaw,pitch}
 }
 function themeLight42(m,a,u,v,h){
    const {x,y,z}=world42(a,u,v,h);
    m.disc(x,y-.02,z,.162,.039,ash,brushed,12);
    m.disc(x,y-.046,z,.137,.022,0xffe2af,luminous,12);
    Skyline9.lamp(x,y-.065,z,.528,.11,1.75);
    recorded.accents.push([x,y-.092,z,3.75,.62])
 }
 function spot42(a,pos,title,fn,r=1.17){
   const act=R8.action(pos.x,pos.y,pos.z,r,title,fn,()=>abs(P.y-pos.y)<.43&&!state.travel&&!state.boat&&
      abs(P.x-a.x)<a.w*.5-.119&&abs(P.z-a.z)<a.d*.5-.119,.826);
   a.actions.push({title,pos,act});return act
 }
 function session42(a,pos,eye,target,update,steps=a.steps,work=a.work){
   const title=a.short+' · '+work;
   spot42(a,pos,title,()=>{
      let step=0,anim=0;
      const s={kind:'orchardCraft42',title,exit:{...P},buttons:[
        ['Space',()=>step<steps.length?steps[step]:'再来一次',()=>{if(anim>.001)return;step=(step+1)%(steps.length+1);anim=.6}],
        ['KeyQ','拍照',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave(true),'main']]};
      s.tick=(dt,j)=>{
         anim=max(0,anim-dt);s.pan=clamp(s.pan+dt*j.h,-.71,.71);s.tilt=clamp(s.tilt+dt*j.v,-.47,.47);
         update(step,step?step-S(0,.6,anim):0,s.t);
         Trips.status(step?steps[step-1]:work,step<steps.length?'空格 · '+steps[step]+'　Q 留影　E 离开':'已完成 · 空格重新体验　Q 留影　E 离开',steps.length?step/steps.length:0)
      };
      const f=new V(eye.x,eye.y,eye.z),t=new V();
      s.lens=()=>{t.set(target.x+.38*s.pan,target.y+.41*s.tilt,target.z);Trips.gaze(f,t,57)};
      s.free=()=>update(0,0,0);
      Trips.begin(s)
   })
 }
 function rest42(a,pos,u,v,bed=false){
    const title=a.short+(bed?' · 躺下看屋顶':' · 靠窗坐一会儿');
    spot42(a,pos,title,()=>{
      const yaw=bed?PI:PI/2,px=a.x+u+(bed?(state.seat?.344:-.344):0),pz=a.z+v+(bed?0:state.seat?.394:-.394);
      const stand={...P},s={kind:'rest9',title,pad:true,exit:stand,buttons:[['KeyE','起身',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot(title)]]};
      // Keep the standing pose at a tested clear spot. No free movement
      // or warp into the mattress collider is needed for this seated lens.
      s.tick=(dt,j)=>{
         s.pan=clamp(s.pan+dt*j.h,-1.39,1.39);s.tilt=clamp(s.tilt+dt*j.v,-1.13,1.08);
         Trips.status(bed?'靠在软枕上':'倚着靠垫','拖动环顾 · 空格留影 · E 起身')
      };
      s.lens=()=>Trips.camera(px,a.y+(bed?.963:1.202),pz,yaw+s.pan,(bed?.161:-.077)+s.tilt,67);
      Trips.begin(s)
    },1.036)
 }
 function machinery42(a,m,n,H,size){
    const {x,y,z,accent:C}=a,oil=a.i===6,r=oil?1:.476;
    const p=(u,h,v)=>[x+u,y+h,z+v];
    const guard=(u,v,w,d,lo,hi)=>bodyAt(x+u,z+v,w,d,y+lo,y+hi,'machinery');
    const item=(key,u,h,v,t=0,scale=1)=>object42(key,...p(u,h,v),t,scale);
    // The compact tower contracts by another 24 cm at head height.
    // Centre the upper train and take up the offset below the floor.
    const shaft=oil?r:.16;
    const drive=group(oil?'油坊 · 离合':'麦坊 · 传动',n.parent,x+shaft,y+H+.977,z);
    const gear=model(drive);
    gear.disc(0,0,0,.479,.129,0x654733,ipe,30);
    gear.hoop(0,.077,0,.393,.027,0xd2a151,brushed,'y',28);
    for(let i=0;i<24;i++){
       const t=i*TAU/24;
       gear.panel(.498*sin(t),0,.498*cos(t),.077,.085,.098,ash,oak,0,[0,t,0]);
       if(i%4===0)gear.disc(.298*sin(t),.071,.298*cos(t),.03,.046,0xcda167,brushed,9)
    }
    gear.end();
    const hub=p(shaft,8.372*size-.144,0);
    m.pole(p(r,1.063,0),p(r,H-.372,0),.092,0x533e2d,ipe,12);
    m.pole(p(shaft,H-.322,0),hub,.092,0x533e2d,ipe,12);
    m.panel(...p((shaft+r)*.5,H-.36,0),.49+abs(r-shaft),.279,.471,dusk,brushed);
    for(let t of [2.269,H+.217,H+1.614]){
      m.disc(...p(t<H?r:shaft,t,0),.154,.134,0x756452,brushed,16);
      m.hoop(...p(t<H?r:shaft,t+.074,0),.119,.022,gold,brushed,'y',16)
    }
    const u=p(0,8.372*size-.144,.792*size);
    m.pole(u,p(0,8.372*size-.144,1.416*size),.214*size,cedar,ipe,12);
    m.pole(u,hub,.188,cedar,ipe,12);
    // A waist-height glazed guard exposes the working train and keeps
    // the spindle outside the upper entrance and both observation points.
    const t=shaft-.122;
    m.disc(...p(t,H+.134,0),.792,.244,0x926744,ipe,24);
    for(let j=0;j<12;j++){
       const pt=(i,h)=>p(t+.728*sin(i*PI/6),H+h,.728*cos(i*PI/6));
       const A=pt(j,0),B=pt(j+1,0);
       railBody([A[0],A[2]],[B[0],B[2]],.072,y+H,y+H+1.418,'machinery');
       n.face(pt(j,.216),pt(j+1,.216),pt(j+1,1.383),pt(j,1.383),0xa2ced6,R8.shadedGlass);
       n.pole(pt(j,1.389),pt(j+1,1.389),.041,ash,oak,8);
       if(j%2===0)n.pole(pt(j,.234),pt(j,1.393),.03,dusk,brushed,7)
    }
    // Cover the 792 mm foot with a circumscribed 16-strip envelope.
    // The upper guard rails are narrower than the foot itself.
    for(let j=0;j<16;j++){
       const r=.794,w=r/8,u=(j-7.5)*w,v=max(0,abs(u)-w/2);
       guard(t+u,0,w,2*sqrt(r*r-v*v),H,H+1.406)
    }
    const px=oil?t-.817:t-.548,pz=oil?.01:-.472;
    const pinion=group('齿盘调节',n.parent,...p(px,H+.881,pz)),g=model(pinion);
    if(!oil)pinion.scale.setScalar(.727);
    g.disc(0,0,0,.269,.099,0x644131,ipe,22);
    for(let j=0;j<12;j++){
       const a=j*PI/6;
       g.panel(.289*sin(a),0,.289*cos(a),.088,.104,.093,0xb7844b,oak,0,[0,a,0])
    }
    g.disc(.142,.093,.054,.018,.238,0xb89663,brushed,9);
    g.end();
    n.disc(...p(px,H+.468,pz),.072,.938,0xb7a176,brushed,10);
    guard(px,pz,oil?.412:.318,oil?.432:.318,H,H+1.079);
    const tableTop=oil?.743:.86;
    if(oil){
       m.panel(...p(r,.68,0),1.428,.126,1.083,ash,oak,.027);
       for(let i of [-1,1])for(let j of [-1,1])m.panel(...p(r+i*.591,.31,.415*j),.11,.636,.122,cedar,ipe);
       item('spindle',r,tableTop,0);
       item('jug',r,.38,.621);
       n.panel(...p(r,.33,.599),.542,.102,.328,0xb99761,ipe);
       n.pole(p(r,.749,.451),p(r,.703,.638),.019,0x805026,brushed,8)
    }else{
       m.disc(...p(r,.196,0),.689,.392,0x847467,travertine,24);
       m.disc(...p(r,.606,0),.537,.458,0xbbab96,travertine,30);
       m.hoop(...p(r,.819,0),.546,.045,0x816041,ipe,'y',32);
       n.panel(...p(r,.639,.689),.379,.086,.518,wood,oak,.021,[-.339,0,0]);
       item('sack',r,.014,.864)
    }
    guard(r,.148,1.472,1.817,0,oil?2.149:1.377);
    const part=oil?group('绞盘手柄',n.parent,...p(r,tableTop+1.279,0)):turn42('runner',...p(r,tableTop,0));
    if(oil){
       const b=model(part);b.pole([-.681,0,0],[.681,0,0],.042,wood,oak,9);
       for(let j of [-1,1])b.disc(.635*j,.077,0,.035,.236,dusk,brushed,11);
       b.end()
    }
    const A=oil?2.4:1.688;
    for(let j=-1;j<=1;j++){
       item('sack',j*.483,0,-A,j*.08);
       item('jug',j*.231,H+.684,-A+.442,0,.96)
    }
    guard(0,-A,1.475,.399,0,.468);
    n.panel(...p(0,H+.626,-A+.442),.932,.112,.412,ash,oak);
    for(let i of [-1,1])n.panel(...p(i*.31,H+.313,-A+.442),.071,.626,.264,wood,ipe);
    guard(0,-A+.442,.937,.421,H,H+.984);
    for(let j of [-1,1])for(let v of [0,H])themeLight42(n,a,-.611,j*1.12,v+(v?2.724:3.069));
    const upper=pose42(a,r-1.581,-.194,PI*.5,-.37,H);
    const lower=pose42(a,r-1.396,.185,PI*.5,-.41);
    let speed=1,extra=0;
    session42(a,lower,world42(a,r-1.66,1.183,1.684),world42(a,r,0,oil?1.303:.925),
      (_,u)=>{extra=u*PI*1.34});
    session42(a,upper,world42(a,oil?t-1.508:-1.267,.45,H+1.664),world42(a,t-.34,.01,H+.967),
      (n,u)=>{speed=1+u*.47},oil?['接合皮带','匀速压榨','快速空转']:['粗磨','二次磨粉','细筛'],oil?'调整榨机速比':'调整粗细');
    let turn=0,last=0;
    Trips.handlers.push(time=>{
       const dt=clamp(time-last,0,.12);last=time;
       if(!n.parent.visible)return;
       turn+=.403*speed*dt;
       drive.rotation.y=turn+extra;pinion.rotation.y=-2*(turn+extra);part.rotation.y=oil?extra:turn+extra
    })
 }
 // Build one local illumination variant per source material and room.
 // Use position on the real floor: daylight from the bay, pendant pool
 // and a softer warm return on the ceiling. No dynamic lights or textures.
 function bounce42(a,parts){
    const materials=new Map(),centre=new T.Vector4(a.x,a.y,a.z,a.mill?a.levels[1].entry.y-a.y:0);
    for(const group of parts)for(const mesh of group.children){
       const src=mesh.material;if(!src?.isMeshPhongMaterial||src.transparent||!src.vertexColors)continue;
       if(!materials.has(src)){
          const b=src.clone(),hook=src.onBeforeCompile,tag=src.customProgramCacheKey();
          b.customProgramCacheKey=()=>tag+'-orchard-lantern42';
          b.onBeforeCompile=function(shader,...args){
             hook.call(this,shader,...args);
             shader.uniforms.farm42={value:centre};
             shader.uniforms.dusk42=nightMix;
             shader.vertexShader='varying vec3 hearth42;uniform vec4 farm42;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
                #include <begin_vertex>
                hearth42=position-farm42.xyz;
             `);
             shader.fragmentShader='varying vec3 hearth42; uniform vec4 farm42; uniform float dusk42;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
                #include <lights_fragment_end>
                vec3 w42=hearth42;
                bool mill42=farm42.w>0.;
                if(mill42&&w42.y>farm42.w-.12) w42.y-=farm42.w;
                float indoors42=mill42?1.-smoothstep(2.,3.6,length(w42.xz)):1.-smoothstep(3.14,3.69,max(abs(w42.x)-.25,abs(w42.z)));
                indoors42*=smoothstep(-.24,.018,w42.y)*(1.-smoothstep(3.44,3.93,w42.y));
                vec3 local42=vec3(w42.x>0.?1.96:-1.93,2.88,w42.z>.0?1.56:-1.84)-w42;
                if(mill42)local42=vec3(-.611,2.67,w42.z>.0?1.12:-1.12)-w42;
                float pool42=1./(1.+.49*dot(local42,local42));
                vec3 n42=inverseTransformDirection(normal,viewMatrix);
                float dot42=.62+.38*dot(n42,normalize(local42+vec3(.0001)));
                float sky42=smoothstep(-1.,3.13,w42.z)*(1.-dusk42);
                vec3 wash42=vec3(1.,.739,.449)*(.06+.367*pool42)*(.58+1.09*dusk42)*dot42+vec3(.062,.071,.096)*sky42;
                reflectedLight.indirectDiffuse+=diffuseColor.rgb*indoors42*wash42;
             `)
          };
          materials.set(src,b)
       }
       mesh.material=materials.get(src)
    }
 }
  function dwelling42(i,x,z,w,d,tone){
   const W=w/2,D=d/2,base=height(x,z);
   // The cliff-edge houses are on surveyed plinths. Both entrances
   // are on the uphill half of the facade, clear of the public path.
   const y=i===0?7.866:i===1?10.951:base+.149;
   const a=address42(i,x,y,z,w,d),C=a.accent,U=i===0?2.28:i===1?2.09:i===7?2.023:1.205+.23*(i%4);
   const s=details(a.building+' · 灰泥外墙与木构',x,z,342),m=details(a.building+' · 起居与操作区',x,z,78);
   const H=3.45+(i%3)*.156,sw=i%2===0;
   const box=(u,h,v,b,l,e,c,mat=oak,k,rot=0)=>{
      s.panel(x+u,y+h,z+v,b,l,e,c,mat,0,rot?[0,rot,0]:null);
      if(k)bodyAt(x+u,z+v,b,e,y+h-l*.5,y+h+l*.5,k,rot/rad)
   };
   const deckY=y-.21,apron=D+.028;
   box(0,-.113,0,w,.226,d,0xd6b285,oak,'slab');
   // Sample each edge in ground coordinates. The toe remains below
   // the real sloping field; no levelling is applied to the village lane.
   for(let k of [-1,1])for(let ns of [true,false]){
      const run=ns?D:W,rise=(u,h)=>[x+(ns?k*W:u),h,z+(ns?u:k*D)];
      const ground=u=>{const [X,,Z]=rise(u,0);return height(X,Z)-.241};
      for(let j=0;j<10;j++){
         const l=run*(j/5-1),r=l+run/5,lo=ground(l),hi=ground(r);
         s.face(rise(l,deckY),rise(r,deckY),rise(r,hi),rise(l,lo),j%3?0x9d9586:0xa29987,travertine);
         if(min(lo,hi)<deckY-.26){
            const u=ns?k*(W-.105):(l+r)/2,v=ns?(l+r)/2:k*(D-.105);
            bodyAt(x+u,z+v,ns?.22:r-l,ns?r-l:.22,min(lo,hi),deckY,'foundation')
         }
      }
      if(i<2)for(let h=-.574;h> -4;h-=.411)for(let j=0;j<8;j++){
         const l=run*(j/4-1),r=l+run/4;
         if(min(ground(l),ground(r))>y+h)continue;
         const u=ns?k*W:(l+r)*.5,v=ns?(l+r)*.5:k*D;
         m.panel(x+u,y+h,z+v,ns?.024:r-l,.013,ns?r-l:.024,0x7d756b,plain)
      }
   }
   // Exterior wall bays. All masonry is interrupted at the full-size
   // openings. The light-blue panes sit in rebates between two reveals.
   function wall(ns,k,openings){
      const extent=ns?D-.2:W,t=k*((ns?W:D)-.10);
      const draw=(u,h,b,l,c,mat,dep=.2,extra=0,kind)=>{
         if(b<.001||l<.001)return;
         box(ns?t+k*extra:u,h,ns?u:t+k*extra,ns?dep:b,l,ns?b:dep,c,mat,kind)
      };
      const fill=(lo,hi,b=0,h=H)=>{
         if(hi<=lo+.001||h<=b)return;
         const c=(lo+hi)/2;
         draw(c,(b+h)/2,hi-lo,h-b,tone,travertine,.2,0,'wall');
         if(!b){
            draw(c,.093,hi-lo,.186,ash,ipe,.047,-.111);
            draw(c,.14,hi-lo,.279,0xb1a390,travertine,.052,.116)
         }
      };
      let from=-extent;
      for(const [u,b,lo,h] of openings){
         const l=u-b*.5,r=u+b*.5;
         fill(from,l);fill(l,r,0,lo);fill(l,r,h);from=r;
         for(const j of [-1,1])draw(u+j*b*.5,(lo+h)*.5,.099,h-lo+.033,C,ipe,.304,0,'doorFrame');
         draw(u,h,b+.19,.123,C,ipe,.298);
         if(!lo)continue;
         draw(u,lo,b+.244,.132,ash,oak,.369);
         draw(u,(lo+h)*.5,b-.071,h-lo-.077,0xb0d1d1,R8.shadedGlass,.021,-.055,'glass');
         for(const j of b>2?[-1,1]:[0])draw(u+j*b/6,(lo+h)*.5,.054,h-lo,C,ipe,.099,-.038);
         draw(u,h-.367,b,.057,C,ipe,.11,-.038);
         draw(u,h+.159,b+.368,.097,wood,ipe,.43,.069);
         if(ns||k<0)continue;
         for(const j of [-1,1]){
            if(sw){
               const a=u+j*(b*.5+.235);
               draw(a,(lo+h)*.5,.323,h-lo-.073,C,ipe,.055,.152);
               for(let r=0;r<10;r++)draw(a,lo+.173+r*(h-lo-.31)/9,.291,.051,leaf,ipe,.052,.189)
            }
         }
         // Drawn-back side curtains, folded on a rail behind the glazing.
         for(const j of [-1,1]){
            const A=r=>[x+u+j*(b*.5-.072-r*.033),z+t-k*(.22+.044*cos(PI*r))];
            for(let r=0;r<9;r++){
               const pt=(n,f)=>{let [X,Z]=A(n);return [X,y+f,Z]};
               m.face(pt(r,lo-.087),pt(r+1,lo-.088),pt(r+1,h+.028),pt(r,h+.028),r%2?0xe5d6bb:pearl,wool)
            }
         }
      }
      fill(from,extent)
   }
   wall(false,1,[[-1.477,2.569,.934,2.669],[U,1.551,0,2.576]]);
   wall(false,-1,[[-1.778,1.964,1.226,2.69],[1.89,1.41,1.724,2.636]]);
   wall(true,-1,[[-1.884,1.394,1.19,2.672],[1.476,1.584,1.145,2.637]]);
   wall(true,1,[[-1.62,1.328,1.717,2.65],[1.47,1.673,1.217,2.651]]);
   for(let k of [-1,1]){
      for(let t of [-1,1])box(k*(W-.112),H/2,t*(D-.129),.312,H,.296,0xa07250,ipe);
      box(k*(W+.305),H+.064,0,.172,.201,d+1.21,cedar,ipe)
   }
   // Stacked oak leaf, pinned open against the wall reveal.
   const hinge=U+.707;
   box(hinge,1.202,D-.923,.09,2.404,1.432,C,ipe,'door');
   for(let h of [.54,1.625])box(hinge-.055,h,D-.925,.026,.846,1.169,sw?0x657d6b:0xa17050,oak);
   box(hinge-.119,1.043,D-1.489,.147,.053,.206,0xcda453,brushed);
   for(let t of [-1,1])box(U+t*.811,1.291,D+.193,.109,2.578,.171,0x7f533c,ipe);
   box(U,2.765,D+.337,2.02,.098,.848,C,ipe);
   label(s,x+U,y+2.58,z+D+.287,1.36,a.short,a.en,false,C);
   // Keep the door soffit above the frame. Step heights follow the
   // centre of the last riser on the original grade.
   const levels=i===0?[[.796,.052],[.392,.232],[.402,.411,.652],[.372,.57,.288]]:i===1?[[.792,.08],[.411,.248]]:[[.816,.062]];
   let v=apron;
   a.approach=[];
   for(let [depth,drop,right=.9245]of levels){
     // The last two treads die into the uphill cheek, leaving a wide
     // downhill edge for the handrail. Preserve the field down to the toe.
     const centre=v+depth/2,mid=U+(right-.9245)/2,w=right+.9245;
     const top=y-drop,foot=min(height(x+mid-w/2,z+centre),height(x+mid+w/2,z+centre))-.23;
     box(mid,(foot+top)/2-y,centre,w,top-foot,depth,0xdacdb5,travertine,'slab');
     box(mid,top-y-.024,v+depth-.008,w+.012,.048,.034,0x957455,ipe);
     a.approach.unshift(pose42(a,U,centre,0,-.07,-drop));v+=depth
   }
   if(i<2){
     const u=U-.904;
     for(let t of [apron+.084,v-.084]){
       const h=height(x+u,z+t)-y;
       box(u,(.923+h)*.5,t,.076,.923-h,.076,C,brushed,'post')
     }
     m.pole([x+u,y+.924,z+apron],[x+u,y+.924,z+v],.048,honey,oak,10);
     bodyAt(x+u,z+(apron+v)/2,.081,v-apron,y-.521,y+.958,'rail')
   }
   a.entry=pose42(a,U,D-.055,0);a.approach.push(a.entry);
   const key=world42(a,U,v+.543);key.y=height(key.x,key.z);a.lane=key;
   const slope=sw?1.781:1.624,E=H+.19,B=W+.536;
   for(let k of [-1,1]){
      const t=E+slope-.14,toe=E+slope*(1-W/B)-.136;
      for(let f of [-.009,.191]){
         const z0=z+k*(D-f);
         s.face([x-W,y+H,z0],[x+W,y+H,z0],[x+W,y+toe,z0],[x-W,y+toe,z0],tone,travertine);
         s.face([x-W,y+toe,z0],[x+W,y+toe,z0],[x,y+t,z0],[x,y+t,z0],tone,travertine)
      }
      box(k*(W-.104),H+.158,0,.211,.344,d,0xa78b68,ipe);
      box(k*(W+.233),H-.02,0,.539,.103,d+.004,0xddc6a0,oak);
      box(0,H-.059,k*D,w+.333,.169,.174,cedar,ipe);
      for(let u of [-2,-1,0,1,2])box(u,H+.107+(t-H)*(1-abs(u)/W)*.418,k*D,.097,(t-H)*(1-abs(u)/W)*.856,.093,wood,oak)
   }
   box(0,H-.018,0,w,.097,d,0xf2dfbd,oak,'ceiling');
   for(let j=-2;j<=2;j++)box(0,H-.14,j*1.394,w-.214,.174,.144,0x96674c,ipe);
   for(let k of [-1,1]){
      const ang=-k*Math.atan2(slope,B),len=hypot(B,slope);
      for(const [off,h,c,t] of [[0,.174,sw?slate:clay,plain],[-.15,.128,0x9c6947,oak]]){
         s.panel(x+k*B*.5,y+E+slope*.5+off,z,len+.048,h,d+1.342,c,t,0,[0,0,ang])
      }
      const at=(u,v)=>[x+k*u,y+E+slope*(1-u/B)+.092,z+v];
      const skin=Skins10.create(0,0,0,.314);
      skin(at(0,-D-.671),at(0,D+.671),at(B,D+.671),at(B,-D-.671));
      const V=D+.661;
      for(let j=0;j<15;j++){
         const v=-V+2*V*j/14;
         m.pole(at(.052,v),at(B,v),.026,sw?0x64867e:0xd58157,plain,5)
      }
      for(let h of [-1,1])s.panel(x+k*B*.5,y+E+slope*.5-.043,z+h*V,len+.156,.275,.127,cream,ipe,0,[0,0,ang]);
      s.panel(x+k*B,y+E-.12,z,.142,.268,d+1.418,cream,ipe);
      s.pole([x+k*(B+.055),y+E-.223,z-V],[x+k*(B+.055),y+E-.223,z+V],.065,0x627469,brushed,8)
   }
   s.pole([x,y+E+slope+.089,z-D-.732],[x,y+E+slope+.089,z+D+.732],.123,sw?pine:brick,plain,10);
   protect(x,z,5.8,y+E+slope+.232);
   box(-2.612,H+.997,-1.264,.544,2.22,.521,0x9b5e49,travertine,'chimney');
   box(-2.612,H+2.117,-1.264,.666,.125,.68,cream,travertine);
   shadow(x,z,w*.866,181);
   furnish42(a,m,s,H,U);
   s.end();m.end();bounce42(a,[s.parent,m.parent]);
 }
  function furnish42(a,m,s,H,U){
   const {x,y,z,i,accent:C,type}=a,W=a.w*.5,D=a.d*.5,home=type==='home';
   const P=(u,h,v)=>[x+u,y+h,z+v];
   const piece=(u,h,v,w,b,d,c=ash,mat=oak,r=0,rot=0)=>m.panel(...P(u,h,v),w,b,d,c,mat,r,rot?[0,rot,0]:null);
   const body=(u,v,w,d,h,k='cabinet',lo=0)=>bodyAt(x+u,z+v,w,d,y+lo,y+h,k);
   const put=(key,u,h,v,yaw=0,w=1,b=w,d=w)=>object42(key,...P(u,h,v),yaw,w,b,d);
   const sheet=(u,v,w,d,h,shade)=>piece(u,h,v,w,.016,d,shade,wool);
   const book=(u,h,v,c,w=.304)=>{
      for(let k of [-1,1])piece(u,h+.019+k*.017,v,w,.006,.204,c,ipe);
      piece(u,h+.019,v,w-.011,.028,.19,0xf8e6be,plain);
      piece(u,h+.019,v+.099,w,.035,.012,c,ipe)
   };
   const front=home?-.279:-.409,part=home?.411:.635,door=home?-.581:-.492,pass=home?1.174:1.512,store=home?1.623:1.857;
   const strut=(l,r,h,b,t=front)=>{
      const u=(l+r)/2;
      s.panel(...P(u,h+b/2,t),r-l,b,.142,home?0xe4d9bd:0xece1c8,travertine);
      bodyAt(x+u,z+t,r-l,.142,y+h,y+h+b,'partition');
      if(!h){
         for(let k of [-1,1])piece(u,.098,t+k*.089,r-l,.169,.044,0x916848,ipe);
         piece(u,2.637,t+.077,r-l,.104,.055,wood,ipe)
      }
   };
   let left=-W+.2;
   for(const [u,w]of [[door,pass],[store,1.091]]){
      const l=u-w/2,r=u+w/2;
      strut(left,l,0,H);strut(l,r,2.329,H-2.329);
      for(let k of [-1,1]){
         piece(u+w/2*k,1.168,front,.074,2.337,.179,cedar,ipe);
         for(let h of [.21,2.107])piece(u+w/2*k,h,front,.089,.12,.194,ash,oak)
      }
      piece(u,2.357,front,w+.18,.088,.189,cedar,ipe);
      // Recessed sliding leaves are parked alongside their openings.
      const hand=u===door?-1:1,v=u+hand*(w*.954+.064);
      piece(u+hand*w*.47,2.464,front-.115,2*w+.18,.053,.067,coal,brushed);
      piece(v,1.159,front-.127,w*.86,2.296,.064,C,ipe);
      for(let k of [-1,1])piece(v+k*.39*w,1.16,front-.168,.054,2.291,.021,wood,oak);
      piece(v-hand*.339*w,1.067,front-.211,.032,.312,.037,0xc49759,brushed);
      left=r
   }
   strut(left,W-.2,0,H);
   const Z=(front-D+.2)*.5,depth=D+front-.2;
   s.panel(...P(part,H*.5,Z),.157,H,depth,0xe7dbc2,travertine);body(part,Z,.157,depth,H,'partition');
   for(let k of [-1,1])piece(part+.093*k,.079,Z,.044,.153,depth,wood,ipe);
   // Separate floor finishes. Board joints sit on the finished face.
   for(let k=0;k<20;k++)piece(0,.001,k*.31-2.946,2*W-.334,.003,.009,0xae8361,ipe);
   piece((part+W-.2)*.5,.005,Z,W-.2-part,.009,depth,home?0xc7d7cf:0xbdaf95,travertine);
   for(let k of [-1,1]){
      const u=k*(W-.218);
      piece(u,.071,0,.058,.142,a.d-.392,0x96714f,ipe);
      const lo=k<0?-W+.21:U+.779,hi=k<0?U-.779:W-.21;
      piece((lo+hi)*.5,.066,D-.212,hi-lo,.132,.041,0x96714f,ipe)
   }
   piece(0,.066,-D+.212,a.w-.439,.132,.041,0x96714f,ipe);
   for(let k of [-1,1]){
      const u=k*(W-.223);
      piece(u,2.987,1.511,.071,.072,3.227,0xffdea0,luminous)
   }
   themeLight42(m,a,-2.32,1.55,H-.109);themeLight42(m,a,-.721,-1.531,H-.099);
   themeLight42(m,a,2.177,-2.166,H-.112);
   put('pendant',.6,H-.86,1.913);

   // A deep front window separates a quiet reading alcove from the worktop.
   put('sofa',-W+.818,0,1.48,PI/2,.928,.982,.963);
   body(-W+.818,1.48,.95,2.076,.946,'seat');
   const tea=-1.282;
   put('tea',tea,0,1.672,PI/2,.77,1,.836);body(tea,1.672,.557,1.006,.421,'table');
   sheet(-1.645,1.638,2.478,2.184,.011,i%2?0xb0b39f:0xb88762);
   for(let k of [-1,1])sheet(-1.645,1.638+.981*k,2.431,.061,.022,linen);
   put('cup',tea-.033,.419,1.372,.321);
   if(!home)book(tea,.419,1.798,C);
   put('vessel',-W+.692,.923,2.842,0,.859);
   piece(-W+.692,.46,2.842,.438,.923,.427,0x95704f,oak,.027);
   body(-W+.692,2.842,.438,.427,.923);
   rest42(a,pose42(a,-W+1.625,.891,-PI/2),-W+.936,1.431);
   const counter=W-.642;
   if(home){
      put('bed',-2.187,0,-D+1.406);
      body(-2.187,-D+1.406,1.876,2.196,.688,'bed');
      body(-2.187,-D+.351,1.883,.159,1.07,'bed');
      sheet(-.826,-1.842,.705,1.973,.013,0xb5754f);
      for(const v of [-.723,.723])sheet(-.826,-1.842+v,.677,.045,.026,pearl);
      piece(-.724,.313,-2.821,.717,.627,.544,ash,oak,.038);body(-.724,-2.821,.717,.544,.627);
      piece(-.724,.463,-2.544,.635,.21,.021,C,ipe);piece(-.724,.461,-2.52,.175,.032,.028,0xe4b269,brushed);
      put('light',-.744,.626,-2.791,0,.868);
      rest42(a,pose42(a,-.633,-1.747,-PI/2,-.36),-2.187,-2.541,true);
      // Wet room with ceramic basin, brass shower arm and a glazed return.
      put('wc',W-.872,.011,-2.774);
      body(W-.872,-2.774,.512,.739,.84,'fixture');
      const glass=R8.shadedGlass;
      piece(1.96,1.134,-2.435,.036,2.268,1.378,0xb7d7d4,glass);body(1.96,-2.435,.052,1.378,2.269,'glass');
      piece(1.96,1.134,-1.738,.06,2.289,.05,0x70533d,brushed);
      piece(1.242,.021,-2.433,1.362,.043,1.362,0x9eaea4,travertine);
      piece(.949,.052,-2.932,.624,.014,.092,dusk,brushed);
      m.pipe([P(1.201,.798,-3.094),P(1.201,2.291,-3.094),P(1.201,2.301,-2.621)],.022,0xb68d62,brushed,8);
      m.disc(...P(1.201,2.281,-2.621),.136,.044,0xd0a878,brushed,14);
      piece(1.197,1.034,-3.061,.364,.059,.082,honey,brushed,.021);
      piece(counter,.626,-1.057,.782,.492,.823,0x886147,ipe,.02);
      piece(counter,.874,-1.057,.824,.081,.897,0xeee9de,travertine,.023);
      body(counter,-1.057,.821,.908,1.07,'sink');
      m.disc(...P(counter-.105,.95,-1.057),.248,.113,pearl,plain,22);
      m.hoop(...P(counter-.105,1.013,-1.057),.223,.023,pearl,plain,'y',28);
      m.pipe([P(counter+.192,.911,-1.057),P(counter+.192,1.223,-1.057),P(counter-.047,1.221,-1.057),P(counter-.047,1.169,-1.057)],.019,0xbd9765,brushed,8);
      piece(W-.226,1.785,-1.057,.053,.984,.896,0x627b7b,brushed);
      piece(W-.264,1.798,-1.057,.038,.881,.808,0xb3d0cd,brushed);
      // The shaded kitchen sideboard is narrow at the uphill entrance.
      const unit=W-.507;
      piece(unit,.531,.823,.587,.831,1.642,swatch(i),ipe);
      piece(unit,.981,.823,.611,.075,1.682,pearl,travertine,.022);
      body(unit,.823,.624,1.662,1.008);
      for(let k=0;k<3;k++){
         piece(unit-.311,.507,.283+k*.535,.031,.699,.498,ash,oak);
         piece(unit-.352,.74,.283+k*.535,.047,.046,.188,0x61402d,brushed)
      }
      put('jug',unit,1.019,.425);put('cup',unit,1.019,.864);put('loaf',unit,1.019,1.351,.27);
      let k=i===0||i===8,focus=k?'book':i===4?'lamp':i===7?'tea':'honey';
      const prop=group(a.short+' · 手作',m.parent,x+tea,y+.42,z+1.797),tool=model(prop);
      if(k){
         book(tea,.419,1.802,C);
         for(let u of [-1,1])tool.panel(u*.074,.043,0,.144,.014,.195,0xffebbf,plain,.005,[0,0,u*.08]);
         for(let j=-2;j<=2;j++)tool.panel(-.08,.053,j*.027,.098,.003,.005,cedar);
         tool.pole([.043,.051,-.065],[.101,.062,.062],.004,pine,plain,6);
         for(let t of [-1,1])tool.bulb(.074+t*.018,.065,t*.012,.026,.004,.017,leaf)
      }else if(focus==='lamp'){
         put('light',tea,.42,1.797);
         tool.bulb(0,.442,0,.188,.126,.188,0xffc888,luminous)
      }else if(focus==='tea'){
         put('cup',tea,.42,1.797);
         for(let j=0;j<3;j++)tool.pipe([[.014*j,.096,0],[.022*j-.025,.138,0],[.022*j,.207,0]],.003,pearl,R8.softGlass,5)
      }else{
         put('jug',tea,.419,1.797);
         tool.disc(0,.216,0,.053,.014,0xc69551,brushed,12);
         tool.disc(0,.234,0,.023,.031,honey,oak,12)
      }
      tool.end();
      session42(a,pose42(a,-.558,1.786,-PI/2,-.58),world42(a,-.515,1.856,1.102),world42(a,tea,1.791,.575),
       (n,t,Tm)=>{
         if(k){prop.rotation.z=sin((t%1)*PI)*1.2;prop.rotation.y=t*.097}
         else if(focus==='lamp'){prop.scale.setScalar([.42,.867,1,.613][n])}
         else if(focus==='tea'){prop.position.y=y+.42+.018*sin(4*Tm);prop.visible=n>0}
         else prop.position.y=y+.42+.146*S(0,1,t)*(1-S(2,3,t))
       })
   }else{
      service42(a,m,put,piece,body,book)
   }
   function swatch(i){return i%4===0?leaf:wood}
   const entry=pose42(a,U,2.358,-1.072,-.171);
   a.levels.push({floor:'1F',entry,via:a.entry,check:home?'窗边起居、独立睡房、淋浴、餐边柜和可用软床':'前店曲木座、后场工作台、备料间与'+a.work,
     shots:[pose42(a,-.565,-1.045,-1.033,-.27),pose42(a,store,-1.072,.676,-.21),
       pose42(a,.272,1.342,2.03,-.13),pose42(a,-.062,.218,-.342,-.267),{...a.lane,yaw:0,pitch:.113}]});
   a.rooms=[[-.235,1.057],[door,.31],[door,front],[door,-1.474],[door,.277],[store,.287],[store,front],[store,-1.156]];
 }
  function service42(a,m,put,box,body,book){
   const {x,y,z,type,accent:C}=a,W=a.w*.5;
   const p=(u,h,v)=>[x+u,y+h,z+v];
   // Dry stock and tools are held behind a sliding leaf, away from
   // the public demonstration path and from the shop's real counters.
   const unit=W-.612;
   for(let u of [1.305,unit-.327]){
      box(u,1.17,-2.876,.102,2.346,.461,cedar,ipe);
      body(u,-2.876,.106,.478,2.345)
   }
   for(let j=0;j<4;j++){
      const h=.127+j*.542;
      box(2.009,h,-2.877,1.856,.074,.547,honey);
      for(let k=0;k<3;k++)put(j===0?'sack':'jug',1.415+k*.592,h+.037,-2.836,k*.42,.865)
   }
   body(2.009,-2.877,1.893,.566,2.13,'shelves');
   box(unit,.458,-1.171,.774,.917,.933,ash,oak,.027);body(unit,-1.171,.808,.943,1.527);
   put('crock',unit,.916,-1.171,0,.762);
   for(let k of [-1,1])m.pole(p(unit,.986,-1.185),p(unit+k*.093,1.784,-1.185+k*.13),.026,wood,oak,8);
   put('chair',unit,0,.547,-PI/2);body(unit,.547,.557,.612,.847,'seat');
   put('table',unit-.078,0,1.668,-PI/2,.861);
   body(unit-.078,1.668,.708,1.218,.716,'table');
   for(let j=0;j<3;j++){
      if(type==='bake'||type==='dry')put('loaf',unit-.082,.681,1.269+j*.392,.349*j);
      else put('jug',unit-.093,.681,1.312+j*.309,.138*j)
   }
   book(unit-.093,.681,2.118,C,.224);
   const U=-1.71,V=-2.528;
   put('table',U,0,V,0,1.621,1,1.169);
   body(U,V,2.282,.952,.804,'workbench');
   put('pendant',U,2.282,V,0,.796);
   put('vessel',-2.593,.793,V-.038,0,.687);
   put('cup',-.824,.793,V+.12);
   for(let k of [-1,1])box(-3.314,1.201,-1.474+k*.374,.358,1.78,.064,wood);
   for(let h of [.39,.853,1.317,1.781]){
      box(-3.317,h,-1.474,.378,.055,.84,ash);
      for(let j=0;j<3;j++){
         if(type==='loom'||type==='dye')m.disc(...p(-3.297,h+.14,-1.73+.236*j),.086,.226,[C,0xad7c45,pearl][j],wool,10);
         else put('jug',-3.289,h+.028,-1.74+j*.262,0,.814)
      }
   }
   body(-3.314,-1.474,.379,.829,2.128,'shelves');
   const prop=group(a.short+' · '+a.work,m.parent,x+U,y+.793,z+V),tool=model(prop);
   const color=type==='bake'?brick:type==='dry'?0xdc9d45:C;
   let update;
   if(type==='loom'){
      put('shuttle',U,.814,V);
      tool.pole([-.16,.444,.133],[.16,.444,.133],.021,honey,oak,9);
      tool.bulb(.0,.443,.134,.064,.044,.067,0xbc653c,wool);
      ledge();
      for(let i=0;i<5;i++){
         const u=U+(i-2)*.33;
         m.disc(...p(u,2.11,-3.042),.106,.391,[pine,C,gold,brick,leaf][i],wool,14)
      }
      update=(n,t)=>{prop.position.x=x+U+.31*cos(t*PI)}
   }else if(type==='dye'){
      put('crock',U,.793,V);
      m.disc(...p(U,1.287,V),.279,.027,0x294069,R8.shadedGlass,32);
      for(let j=0;j<12;j++){
         const edge=(k,h)=>[(k-6)*.027,h,.038*sin(k*1.371)+.007*cos(k*3.21)];
         tool.face(edge(j,1.232),edge(j+1,1.232),edge(j+1,.586),edge(j,.586),j%3?0x466daf:0xbedde9,wool)
      }
      tool.pole([-.294,1.239,0],[.294,1.239,0],.019,ash,oak);
      for(let j=0;j<3;j++)box(U+(j-1)*.41,2.134,-3.031,.384,.591,.039,[C,pine,0x637b98][j],wool);
      update=(n,t)=>{prop.position.y=y+.793-.398*sin(t*PI/2.105);prop.rotation.y=t*.31}
   }else if(type==='press'){
      put('vessel',U-.497,.791,V-.18,0,.669);
      box(U+.132,.832,V,.693,.077,.608,cedar);
      box(U+.132,.876,V,.618,.013,.564,0xf8f1d4,plain);
      for(let j=-2;j<=2;j++)m.bulb(...p(U+.147+j*.054,.895,V+.069*j),.067,.011,.077,leaf,plain,[0,.221*j,0]);
      tool.panel(.132,.945,.027,.547,.051,.474,0xc18d56,oak,.024);
      tool.pole([.051,.953,.03],[.216,.953,.03],.033,0x594135,ipe);
      tool.pole([.132,.958,-.22],[.132,1.153,-.22],.021,0xc9a76d,brushed,8);
      for(const k of [-.106,.38])tool.disc(k,.943,-.245,.051,.071,0xbd9550,brushed,10);
      m.pipe([p(U-.106,.808,V-.245),p(U-.106,1.968,V-.245),p(U+.38,1.968,V-.245),p(U+.38,.808,V-.245)],.029,cedar,ipe,9);
      update=(n,t)=>{prop.position.y=y+.793-.79*S(0,2,t)*(1-S(2,3,t))}
   }else{
      const oven=type==='bake';
      // Glazed warming chamber with a real cavity and sliding trays.
      for(let k of [-1,1])box(U+k*.566,1.208,V-.108,.093,.828,.809,oven?slate:cedar,ipe,.014);
      box(U,1.626,V-.108,1.22,.124,.804,color,ipe,.043);
      box(U,1.231,V-.492,1.128,.826,.056,coal,brushed);
      box(U,.849,V-.108,1.093,.084,.811,slate,brushed);
      const n=oven?1:3;
      for(let j=0;j<n;j++){
         const h=.133+.219*j;
         for(let k of [-1,1])box(U+k*.482,h+.744,V+.076,.053,.038,.926,coal,brushed);
         tool.panel(0,h,.003,.987,.042,.512,0x755944,brushed,.013);
         tool.panel(0,h+.033,.252,.982,.086,.031,dusk,brushed);
         for(let f of [-1,1])tool.pole([.29*f,h+.021,.257],[.29*f,h+.021,.354],.014,coal,brushed,8);
         tool.pole([-.301,h+.021,.354],[.301,h+.021,.354],.021,wood,oak,10);
         if(!oven)for(let i=0;i<14;i++){
            const u=(i%7-3)*.128,w=i<7?-.103:.103;
            tool.disc(u,h+.028,w,.058,.013,berry,plain,16);
            tool.disc(u,h+.037,w,.051,.009,0xffdb86,plain,16);
            tool.disc(u,h+.043,w,.012,.005,cedar,plain,12)
         }
      }
      box(U,1.524,V-.331,.827,.033,.089,0xffcb7d,luminous);
      const loaves=oven?[-1,0,1].map(i=>turn42('loaf',x+U+i*.31,y+.947,z+V)):[];
      update=(n,t)=>{
         const d=.517-.634*S(0,1,t)+.634*S(2,3,t);
         prop.position.z=z+V+d;
         for(let o of loaves){o.position.z=prop.position.z;o.scale.y=.66+.34*S(1,2,t)}
      }
   }
   function ledge(){box(U,1.866,-3.04,1.916,.076,.334,ash)}
   tool.end();update(0,0,0);
   const pos=pose42(a,-1.394,-1.329,-.197,-.41);
   session42(a,pos,world42(a,-1.326,-.928,1.694),world42(a,U,-2.49,type==='loom'||type==='dye'?1.36:1.149),update)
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
 function windmill(x,z,size,index){
   const y=height(x,z),o=R8.visibility(group('果丘磨坊',root,x,y,z),x,y+3,z,447);
   o.scale.setScalar(size);
   const a=address42(index,x,y+.144,z,7.1*size,7.1*size,true),h=a.y,oil=index===6;
   const H=5.777*size-.144,cap=9.864*size-.144;
   const m=details(a.building+' · 风塔与后梯',x,z,447),n=details(a.building+' · 传动间',x,z,86);
   const C=a.accent,f=3.568*size,radius=t=>f-.131*t;
   const v=(ang,r,t)=>[x-r*cos(ang),h+t,z-r*sin(ang)];
   const at=(u,t,d)=>[x+u,h+t,z+d],xz=p=>[p[0],p[2]];
   const on=(ang,t,k=0)=>v(ang,radius(t)+k,t);
   const stem=(p,q,r,c=wood)=>m.pole(p,q,r,c,ipe,8);
   const angle=PI/10;
   const deck=Skins10.create(0,0,0,.198),upperDeck=Skins10.create(0,0,0,.204),roofSkin=Skins10.create(0,0,0,.234);
   function segment(j,l,r,gap,window){
      if(r<=l)return;
      const u=j*angle,d=(j+1)*angle,K=window?-.075:0,B=window?-.087:-.188;
      const A=on(u,l,K),D=on(d,l,K),U=on(u,r,K),V=on(d,r,K);
      const b=on(u,l,B),c=on(d,l,B),p=on(u,r,B),q=on(d,r,B);
      if(!gap){
         m.face(A,U,V,D,window?0x86c5ce:cream,window?R8.shadedGlass:travertine);
         if(!window){
            m.face(b,c,q,p,0xf0dec0,travertine);
            m.face(A,D,c,b,ash,ipe);m.face(U,p,q,V,ash,ipe)
         }
         const count=Math.ceil((r-l)/.84);
         for(let i=0;i<count;i++){
            const s=L(l,r,i/count),t=L(l,r,(i+1)/count),a1=on(u,(s+t)/2,(B+K)/2),a2=on(d,(s+t)/2,(B+K)/2);
            railBody(xz(a1),xz(a2),K-B+.131*(t-s),h+s,h+t,window?'glass':'wall')
         }
         if(window){
            for(const j of [u,d])stem(on(j,l,-.039),on(j,r,-.039),.052,C);
            stem(on(u,l,.019),on(d,l,.019),.075,C);stem(on(u,r,.019),on(d,r,.019),.064,C);
            n.pole(on(u,r-.369,-.035),on(d,r-.369,-.035),.026,ash,oak,6);
            const t=(u+d)/2;
            n.pole(on(t,l,-.088),on(t,r,-.088),.022,ash,oak,6)
         }
      }else{
         const left=j===-1||j===9,phi=left?u:d;
         m.face(left?A:D,left?U:V,left?p:q,left?b:c,C,ipe);
         stem(on(phi,l,-.082),on(phi,r,-.082),.079,C);
         stem(on(u,r),on(d,r),.083,wood)
      }
   }
   for(let j=-1;j<19;j++){
      const lower=j===-1||j===0,upper=j===9||j===10;
      const u=j*angle,d=(j+1)*angle;
      for(const floor of [0,H]){
         const door=floor?upper:lower,light=!door&&(floor?[1,2,5,6,12,13,16,17]:[3,4,7,11,12,15,16]).includes(j);
         const stop=floor?cap:H-.204;
         const sill=floor+(door?0:1.096),head=floor+(door?2.46:2.456);
         if(door||light){
            segment(j,floor,sill,false,false);
            segment(j,sill,head,door,light);
            segment(j,head,stop,false,false)
         }else segment(j,floor,stop,false,false)
         const A=on(u,floor,.003),B=on(d,floor,.003),Q=at(0,floor,0),b=floor?floor-.204:-.391;
         m.face(A,B,Q,Q,floor?0xb18258:0xcab89a,floor?oak:travertine);
         m.face(A,v(u,radius(floor),b),v(d,radius(floor),b),B,0x967757,travertine);
         m.face(v(u,radius(floor),b),at(0,b,0),v(d,radius(floor),b),v(d,radius(floor),b),0x906849,ipe);
         if(floor)upperDeck(A,B,Q);else deck(A,B,Q)
      }
      stem(on(u,H+.041,.047),on(d,H+.041,.047),.07,cedar);
      const t=cap+2.747*size;
      const p=v(u,2.681*size,cap),q=v(d,2.681*size,cap),b=v(u,.376*size,t),c=v(d,.376*size,t);
      m.face(p,b,c,q,j%3?brick:0xad4937,ipe);roofSkin(p,b,c,q);
      stem(p,b,.039,clay);
      m.face(on(u,cap),on(d,cap),at(0,cap,0),at(0,cap,0),ash,oak)
   }
   m.disc(x,h+cap-.031,z,2.663*size,.207,wood,ipe,20);
   m.disc(x,h+cap+2.731*size,z,.424*size,.155,cedar,brushed,18);
   bodyAt(x,z,.816*size,.816*size,h+cap+2.64*size,h+cap+2.815*size,'slab');
   bodyAt(x,z,3.28*size,3.28*size,h+cap-.132,h+cap+.091,'ceiling');
   protect(x,z,3.91*size,h+cap+2.84*size);
   stem(at(0,8.372*size-.144,1.336*size),at(0,8.372*size-.144,4.116*size),.275*size,cedar);
   // West entrance under a short canopy, opposite the turning landings.
   const l=f+.541;
   m.panel(...at(-l,-.175,0),1.342,.232,1.989,0xe4d0af,travertine);
   R8.floor(x-l,z,1.342,1.989,h-.059,.234);
   m.panel(...at(-f-.154,2.617,0),1.072,.122,2.327,C,ipe);
   const plate=group(a.short,m.parent,x-f-.763,h+2.64,z,-PI*.5),pm=model(plate);
   pm.panel(0,0,0,1.839,.52,.064,C,ipe);pm.end();
   R8.plaque(plate,0,0,.035,a.short,a.en,1.685,0,{bg:'#285753',rim:'#f8c790',ink:'#fff4d4'});
   // One rising half-turn wraps behind the rotor. At each tread use
   // the tower's local wall radius for both stringers. No ramp proxy.
   const count=Math.ceil(H/.179),rise=H/count,first=.367,last=PI-.284;
   const loc=(t,off=0,h0=0)=>{
      const ang=L(first,last,t/count);
      return v(ang,radius(t*rise)+.847+off,t*rise+h0)
   };
   const rail=(p,q,w,r,colour=0x84634c)=>{
      m.pole(p,q,w,colour,oak,7);
      if(r)railBody(xz(p),xz(q),.089,min(p[1],q[1])-1.021,max(p[1],q[1])+.071)
   };
   // Fill the strip between the entrance stone and the first riser
   // using the very same radial edge, including the longer large tower.
   const shoeA=loc(0,-.667),shoeB=loc(0,.667),sillA=at(-f-.046,0,-.948),sillB=at(-f-1.271,0,-.948);
   m.face(sillA,sillB,shoeB,shoeA,0xcbb185,travertine);
   const treadBase=Skins10.create(0,0,0,.292);
   treadBase(sillA,sillB,shoeB,shoeA);
   for(let [a,b] of [[sillA,sillB],[shoeB,shoeA],[sillA,shoeA],[sillB,shoeB]])
      m.face(a,b,[b[0],h-.291,b[2]],[a[0],h-.291,a[2]],0x987254,travertine);
   const route=[];
   for(let j=0;j<count;j++){
      const start=loc(j),end=loc(j+1),Y=h+(j+1)*rise;
      const face=(row,hand,k=0)=>{const p=loc(row,.667*hand);p[1]=Y+k;return p};
      const a=face(j,-1),b=face(j,1),c=face(j+1,1),d=face(j+1,-1);
      const edge=(p,q)=>m.face(p,q,[q[0],Y-rise-.087,q[2]],[p[0],Y-rise-.087,p[2]],cedar,ipe);
      m.face(a,b,c,d,j%2?ash:0xb08359,oak);
      m.face(face(j,-1,-rise-.087),face(j+1,-1,-rise-.087),face(j+1,1,-rise-.087),face(j,1,-rise-.087),wood,ipe);
      edge(a,b);edge(b,c);edge(a,d);edge(c,d);
      n.pole(a,b,.016,0xd5b684,brushed,5);
      const yaw=Math.atan2(end[0]-start[0],end[2]-start[2]);
      const cx=(start[0]+end[0])*.5,cz=(start[2]+end[2])*.5;
      const len=hypot(end[0]-start[0],end[2]-start[2]);
      bodyAt(cx,cz,1.346,len+.009,Y-rise-.093,Y,'slab',yaw/rad);
      route.push({x:cx,y:Y,z:cz,yaw:PI-yaw,pitch:-.268});
      for(let side of [-1,1]){
         const Lp=loc(j,.632*side,1.052),Rp=loc(j+1,.632*side,1.052);
         rail(Lp,Rp,.043,true);stem(face(j,side,-.145),face(j+1,side,-.145),.088,cedar);
         if(!(j%2))rail(face(j,side),Lp,.034,false,C);
         if(side>0){
            const a=loc(j,.639,.526),b=loc(j+1,.639,.526);
            rail(a,b,.022,false);
            if(!(j%5))m.pole(loc(j,.641,.082),loc(j+1,.641,.082),.018,0xffd898,luminous,5)
         }
      }
      if(j>1&&j%6===0){
         const p=loc(j+.5,.377),foot=height(p[0],p[2])-.29;
         m.pole([p[0],foot,p[2]],[p[0],Y-.061,p[2]],.119,cedar,ipe,8);
         bodyAt(p[0],p[2],.226,.226,foot,Y-.071,'post');
         const v=loc(j+2,.401);
         stem([p[0],Y-.65,p[2]],v,.063,wood)
      }
   }
   const lastP=loc(count),radius2=radius(H),out=radius2+1.588;
   const back=lastP[2]-z;
   const X=radius2-.158;
   // A splayed end fills the space between the final radial joint
   // and a rectangular landing at the real upper threshold.
   const ia=loc(count,-.667),ib=loc(count,.667);
   const A=at(X,H,-.593),B=at(out,H,-.593);
   m.face(ia,ib,B,A,ash,oak);upperDeck(ia,ib,B,A);
   m.panel(...at((out+X)*.5,H-.11,.336),out-X,.22,1.858,ash,oak);
   R8.floor(x+(out+X)*.5,z+.336,out-X,1.858,h+H,.221);
   const guard=(p,q)=>{
      const u=[p[0],p[1]+1.055,p[2]],v=[q[0],q[1]+1.055,q[2]];
      rail(u,v,.051,true);stem(p,u,.046);stem(q,v,.046);
      stem([p[0],p[1]+.523,p[2]],[q[0],q[1]+.523,q[2]],.023)
   };
   guard(ib,B);guard(B,at(out,H,1.243));guard(at(out,H,1.243),at(X-.119,H,1.243));
   const fwd={x:x+radius2+.771,y:h+H,z,yaw:-PI*.5,pitch:-.073};
   const loft=pose42(a,radius2-.659,.03,-PI*.5,-.141,H);
   const entry=pose42(a,-f+.845,0,PI*.5,-.108);
   a.entry=pose42(a,-f+.148,0,PI*.5,-.08);a.lane=pose42(a,-f-1.68,0,PI*.5,-.1,-.144);
   a.lane.y=height(a.lane.x,z);
   a.approach=[pose42(a,-l,0,PI*.5,-.09,-.059),a.entry];
   a.stairs=[a.approach[0],...route,fwd,loft];a.rise=rise;
   a.levels.push({floor:'1F',entry,via:a.entry,check:a.work+'、原料袋、出料器与西门',shots:[pose42(a,-.791,1.18,.577,-.493),{...a.lane,pitch:.151}]},
      {floor:'2F',entry:loft,via:fwd,check:'后坡'+count+'级外梯、齿轮传动和'+(oil?'榨杆校准':'磨粉粗细调节'),shots:[pose42(a,.218,1.294,-.244,-.274,H),{...a.lane,yaw:.399,pitch:.36},fwd]});
   machinery42(a,m,n,H,size);
   m.end();n.end();bounce42(a,[m.parent,n.parent]);
   {const rotor=group('四翼风车',o,0,8.372,3.782),m=model(rotor,false);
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

   bodyAt(x,z+3.797*size,15.58*size,.296*size,y+.57*size,y+16.18*size,'millSails');
   Trips.handlers.push(t=>{if(o.visible)rotor.rotation.z=.37+.296*t})}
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
 function skyline(x,z,w,d,near,h=4.2,mill=false,house=-1){
   const base=height(x,z),y=house===0?7.866:house===1?10.951:base+(house>=0?.149:0);
   const g=R8.visibility(group('果丘 · 远屋',root,x,y,z),x,base+3,z,3980,near);
   const m=model(g,false);
   if(mill){
     m.primitive(new T.CylinderGeometry(2.25,3.61,10.17,10),0,4.821*w,0,w,w,w,cream);
     m.primitive(new T.CylinderGeometry(.366,2.688,2.746,10),0,11.23*w,0,w,w,w,clay);
     for(let i=0;i<2;i++)m.panel(0,8.372*w,3.782*w,.73*w,15.13*w,.25*w,linen,plain,0,[0,0,.51+PI*.5*i])
   }else if(house>=0){
     const e=3.64+(house%3)*.156,peak=house%2?1.624:1.781,r=w*.5+.536,lo=house<2?-4:-.29;
     m.panel(0,(e+lo)/2,0,w,e-lo,d,cream);
     for(const k of [-1,1]){
        const u=k*d*.5;
        m.face([-w*.5,e,u],[w*.5,e,u],[0,e+peak,u],[0,e+peak,u],cream);
        m.panel(k*r*.5,e+peak*.5,0,hypot(r,peak)+.04,.238,d+1.342,house%2?clay:slate,plain,0,[0,0,-k*Math.atan2(peak,r)]);
        m.panel(-1.61,1.83,u+k*.042,2.471,1.412,.097,0x47675e);
        m.panel(1.83,1.242,u+k*.042,1.391,2.49,.097,0x695244);
        Skyline9.lamp(x-1.61,y+1.827,z+u+k*.159,.619,.086,1.176)
     }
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
     else skyline(x-5.43,z-2.971,7.36,6.787,342,4.2,false,j*2);
     skyline(x+5.111,z-2.383,7.599,6.767,342,4.2,false,j*2+1);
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
     if(j===3||j===1)windmill(x-4.62,z-2.26,j===3?1.26:.809,j*2);
     else dwelling42(j*2,x-5.43,z-2.971,7.36,6.787,cream);
     dwelling42(j*2+1,x+5.111,z-2.383,7.599,6.767,j%2?0xf2dfc0:0xf4e5cf);
     for(let side of [-1,1]){
       let u=x+side*8.795,v=z+3.51;
       if(side<0&&(j===1||j===3)){u=x-(j===3?12.19:10.88);v=z+7.97}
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
 return {root,height,mask,clear,contains:inside,places,villageRooms,furniture42,harvest,marketMenu,recipe,get jam42(){return record.jam}}
})();
partial9.orchard=Orchard9;
