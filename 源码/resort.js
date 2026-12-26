// V9 · Tidal Exchange, the Sea Glass Hotel and the Stone Garden retreat.
// Units are metres. Each district has one world transform, with a separate
// near-detail group. Collision data is built once, independent of render LOD.
const Resort9=(()=>{
 const {model,group,lerp:L,hash}=R8;
 const world9=group('双莓岛 · 中央港与酒店'),ground=1.9,sites=[],hotelRooms=[];
 const byKey={},proximity=[],moving=[],lifts=[],lamps=[],fernSites=[],staffAnchors=[];
 const sq=n=>n*n;
 let seed=436172;
 const random=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const chalk=0xf1e9d8,bone=0xe5d6b9,ash=0xc09b72,tea=0x59463c,sea=0x235455,ink=0x193b40,fern=0x296f54,
       mint=0x6d9c86,copper=0xae8054,gold=0xd0a76a,blue=0x2b576d,iron=0x263b3f,silk=0xf6e8ca,plum=0x903d3b,coral=0xc67051;
 const light=R8.luminous;
 // Supplemental diffuse bounce for the new districts. Daylight fades into
 // artificial light at night. The cadence of a room's soffits is also used
 // for a low-amplitude warm wash on the adjacent slab.
 const blinds={value:Array.from({length:12},()=>new T.Vector2(1,0))};
 function district(base,id,glass=false){
   const t=base.clone(),init=base.onBeforeCompile;
   t.name='九区 · '+id;
   t.customProgramCacheKey=()=>id+'/quarter9-g2';t.userData.islandLight=true;
   t.onBeforeCompile=(q,...args)=>{
     init.call(t,q,...args);
     Object.assign(q.uniforms,{live9:nightMix,shuffle9:{value:lut},bedside9:blinds});
     let pre='varying vec3 ptExchange;\n';
     q.vertexShader=pre+q.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
       ptExchange=(modelMatrix*vec4(transformed,1.)).xyz;`);
     q.fragmentShader=pre+'uniform float live9;uniform sampler2D shuffle9;uniform vec2 bedside9[12];\n'+q.fragmentShader;
     if(glass){
       q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 dirG=normalize(vViewPosition);
         float reflectG=pow(1.-clamp(abs(dot(dirG,normal)),.0,1.),2.5);
         vec3 rayG=inverseTransformDirection(reflect(-dirG,normal),viewMatrix);
         vec3 duskG=mix(vec3(.41,.63,.739),vec3(.684,.326,.237),live9);
         outgoingLight=mix(outgoingLight,duskG*(.82+.42*rayG.y),.56+.39*reflectG);
         diffuseColor.a=clamp(diffuseColor.a*.724+reflectG*.478,.029,.64);
         #include <opaque_fragment>`);return
     }
     q.fragmentShader=q.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       vec3 v9=ptExchange;
       vec3 n9=inverseTransformDirection(normal,viewMatrix);
       float y9=max(0.,v9.y-1.9);
       vec2 q9=v9.xz;
       bool sea9=v9.x>260.;
       bool rock9=v9.x< -190.;
       bool hotel9=sea9||rock9;
       vec2 local9=sea9?q9-vec2(355.,-578.):rock9?q9-vec2(-255.,-308.):q9;
       float bay9=sea9?4.788:5.;
       bool guest9=false;
       float sw9=1.,drape9=0.;
       if(sea9&&abs(local9.x)<10.81&&local9.y> -7.27&&local9.y<7.32&&y9>7.244&&y9<36.){
         int n=int(clamp(floor((y9-7.237)/4.792),0.,5.));
         vec2 room9=bedside9[n];sw9=room9.x;drape9=room9.y;
         y9-=7.25+4.792*float(n);guest9=true;
       }else if(rock9&&abs(local9.x)<25.121&&local9.y> -7.27&&local9.y<7.32&&y9>4.999&&y9<14.99){
         int n=int(floor((y9-4.999)*.2));
         int i=int(clamp(floor((local9.x+25.05)/16.7),0.,2.));
         vec2 room9=bedside9[6+n*3+i];sw9=room9.x;drape9=room9.y;
         local9.x-=(float(i)-1.)*16.7;y9-=5.+5.*float(n);guest9=true;
       }
       float d9=max(.0,dot(n9,vec3(.217,.711,.263)));
       float day9=(1.-.833*live9)*(1.-.885*drape9);
       float intensity9=sw9*(.175+.913*live9);
       float filigree9=texture2D(shuffle9,q9*.184+v9.y*.109).g;
       float wash9=exp(-.33*abs(local9.y-7.25));
       float shade9=.901+.155*filigree9;
       float phase9=abs(fract(q9.x*.169+.5)-.5)+abs(fract(q9.y*.18+.5)-.5);
       float spots9=.224+.676*exp(-5.82*phase9);
       vec3 pearl9=diffuseColor.rgb*vec3(1.,.731,.488);
       vec3 amber9=vec3(1.,.628,.286);
       float exterior9=v9.y<1.831?.0:1.;
       if(guest9){
         vec2 margin9=vec2((sea9?10.68:8.31)-abs(local9.x),7.171-abs(local9.y));
         float edge9=exp(-2.394*max(.0,min(margin9.x,margin9.y)));
         float occlusion9=1.-.31*edge9-.083*exp(-2.31*max(0.,y9));
         float cove9=exp(-2.18*abs(y9-bay9+.416))*max(.0,1.-2.1*abs(margin9.x-.52));
         float behind9=exp(-2.872*abs(y9-1.604)-1.871*abs(local9.y+2.638)-.428*max(.0,abs(local9.x+2.3)-1.751));
         float lamps9=.06+spots9*.626+.23*wash9+.74*cove9+1.282*behind9;
         float foot9=exp(-.965*max(.0,length(max(vec2(0.),abs(local9-vec2(-2.42,-.563))-vec2(1.513,1.482)))+.3)-3.934*abs(y9));
         reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(.038,.044,.051)+day9*vec3(.481,.489,.512)*(.468+d9*.413+wash9*.9)+intensity9*amber9*lamps9)*shade9*occlusion9*(1.-foot9*.49);
         reflectedLight.directDiffuse*=(1.-.931*drape9)*(.357+.269*filigree9);
         reflectedLight.directSpecular*=(1.-.951*drape9)*.578;
       }else{
         vec2 site9=hotel9?local9:q9-vec2(0.,-390.);
         bool north9=site9.y<0.;
         bool west9=site9.x<0.;
         vec2 town9=site9-vec2(west9?(north9?-74.:-70.):72.,north9?-62.:72.);
         float height9=sea9?7.25:rock9?5.:west9?(north9?6.35:7.5):north9?5.67:6.40;
         bool inside9=hotel9?abs(site9.x)<25.25&&abs(site9.y)<16.3&&y9<height9:
              abs(town9.x)<(west9?47.:35.)&&abs(town9.y)<(north9?15.68:21.1);
         float elevation9=!west9&&!north9&&y9>6.38?mod(y9,6.4):
              west9&&north9&&y9>6.31?mod(y9-6.334,4.91):y9;
         float rhythm9=exp(-2.45*abs(elevation9-1.57));
         float top9=exp(-1.21*abs(elevation9-height9+.55));
         float up9=clamp(n9.y,0.,1.);
         float contact9=1.-.271*exp(-6.84*abs(elevation9))*(1.-up9);
         float span9=exp(-.046*abs(town9.y-14.52));
         float beat9=.42+.58*pow(abs(cos(v9.x*.765)),5.);
         float mood9=.155+.843*live9;
         vec3 ceiling9=vec3(.907,.685,.421)*top9*(.248+.653*beat9);
         vec3 ambient9=reflectedLight.indirectDiffuse;
         if(inside9&&v9.y>1.86){
           vec3 localColor9=vec3(1.,.801,.63)*(.152+.22*rhythm9*beat9+.24*spots9);
           float occl9=.716+.137*up9+.147*span9;
           reflectedLight.indirectDiffuse=(ambient9*(1.-live9*.52)*occl9+diffuseColor.rgb*mood9*(localColor9+ceiling9))*shade9*contact9;
           reflectedLight.directDiffuse*=.83-.536*live9;
           reflectedLight.directSpecular*=.59;
         }else{
           reflectedLight.indirectDiffuse=ambient9*shade9+pearl9*(.032+.046*d9+(.076+intensity9*(.074+.347*spots9))*exterior9);
         }
       }
     `);
   };
   return t
 }
 const stone=district(Haven.stone,'轻石灰岩'),grit=district(R8.travertine,'米白砂岩'),oak=district(R8.oak,'白木'),
       timber=district(R8.ipe,'炭化木'),basalt=district(R8.frameMat,'层理岩'),metal=district(R8.brushed,'青铜'),
       plain=district(R8.plain,'陶瓷'),cloth=district(R8.wool,'软包'),
       glass=district(R8.softGlass,'观景玻璃',true),tint=district(R8.shadedGlass,'防晒镀膜',true);
 const line=0xffdf9b,ivory=0xfff7dc;

 // Contact patches share one geometry across the district. Offset is in
 // world metres, so thin mullions and a broad sofa both soften naturally.
 const contact=[];
 function restShadow(m,x,z,w,d,y,height,kind,angle=0){
   if(['roof','stair','trunk','clerk'].includes(kind)||height<.128||y<-.31)return;
   const s=sin(angle),c=cos(angle);
   const blur=kind==='glass'||kind==='rail'?.242:clamp(.313+.167*min(2.51,height)+min(w,d)*.137,.351,1.579);
   const alpha=kind==='glass'?.123:kind==='rail'?.163:kind==='pot'?.548:kind==='wall'?.348:.463;
   const g=kind==='seat'?.044:.006;
   const a=max(.013,w*.5-g),b=max(.013,d*.5-g);
   let base=m.y+y+.008;
   if(base>1.592&&base<1.651)base=1.635;
   if(base>1.648&&base<1.73)base=1.708;
   contact.push([m.x+x,base,m.z+z,s,c,a,b,blur,alpha])
 }
 function restShadows(){
   const geo=new T.BufferGeometry(),xyz=[],offset=[],forms=[],ix=[];
   for(let [x,y,z,s,c,a,b,r,alpha] of contact){
     const first=xyz.length/3;
     for(let i of [-1,1])for(let j of [-1,1]){
       let u=(a+r)*i,v=(b+r)*j;
       xyz.push(x+u*c+v*s,y,z+v*c-u*s);
       offset.push(u,v);
       forms.push(a,b,r,alpha)
     }
     ix.push(first,first+1,first+2,first+1,first+3,first+2)
   }
   contact.length=0;
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(offset,2));
   geo.setAttribute('profile',new T.Float32BufferAttribute(forms,4));
   geo.setIndex(ix);geo.computeBoundingSphere();
   const mat=new T.ShaderMaterial({
     transparent:true,depthWrite:false,
     vertexShader:`attribute vec4 profile;varying vec2 offset;varying vec4 shape;varying float falloff;
       void main(){
         offset=uv;shape=profile;
         vec4 v=modelViewMatrix*vec4(position,1.);
         falloff=1.-smoothstep(43.,106.,-v.z);
         gl_Position=projectionMatrix*v;
       }`,
     fragmentShader:`varying vec2 offset;varying vec4 shape;varying float falloff;
       void main(){
         float d=length(max(abs(offset)-shape.xy,vec2(0.)));
         float t=clamp(1.-d/shape.z,0.,1.);
         float value=t*t*(.74+.26*t)*shape.w*falloff;
         if(value<.008)discard;
         gl_FragColor=vec4(.041,.026,.019,value);
       }`
   });
   const shade=R8.draw(world9,geo,mat,'室内 · 接触阴影',false);shade.renderOrder=-5
 }
 const soft9=new T.BoxGeometry(1,1,1,3,3,3),mini9=new T.SphereGeometry(1,10,8);
 function economical(m){
   const box=m.panel,ball=m.bulb;
   m.panel=(x,y,z,w,h,d,c,mat,r=0,rot=null)=>{
     if(r&&r<.08&&min(w,h,d)<.36){
       return m.primitive(soft9,x,y,z,w,h,d,c,mat,rot,min(r,w*.492,h*.492,d*.492))
     }
     box(x,y,z,w,h,d,c,mat,r,rot)
   };
   m.bulb=(x,y,z,a,b,d,c,mat,rot=null)=>{
     const r=max(a,b,d);
     if(r>=.124&&r<.287)return m.primitive(mini9,x,y,z,a,b,d,c,mat,rot);
     ball(x,y,z,a,b,d,c,mat,rot)
   };
   const bake=m.end;
   m.end=()=>{
     const root=bake();
     for(let cell of root.children){
       const g=cell.geometry;
       if(!g?.attributes.color||!g.attributes.normal)continue;
       for(let key of ['color','normal']){
         const a=g.attributes[key];if(a.normalized)continue;
         const col=key==='color',scale=col?65535:127;
         const b=col?new Uint16Array(a.array.length):new Int8Array(a.array.length);
         for(let i=0;i<b.length;i++)b[i]=Math.round(clamp(a.array[i],col?0:-1,1)*scale);
         g.setAttribute(key,new T.BufferAttribute(b,3,true))
       }
     }
     return root
   };return m
 }


 function lot(title,x,z,y=ground,parent=world9,range=0,cast=true){
   const root=group(title,parent,x,y,z);
   if(range)proximity.push({root,x,y,z,d:range});
   const m=economical(model(root,cast));m.x=x;m.y=y;m.z=z;m.node=root;return m
 }
 function detail(m,label,range=66){
   return lot(label,m.x,m.z,m.y,world9,range,false)
 }
 function geomBlocked(m,x,z,w,d,y,h,kind='wall',angle=0){
   bodyAt(x+m.x,z+m.z,w,d,m.y+y,m.y+y+h,kind,angle/rad);
   restShadow(m,x,z,w,d,y,h,kind,angle)
 }
 function post(m,x,z,h,r=.162,c=iron,mat=metal,y=0,solid=true){
   m.disc(x,y+h*.5,z,r,h,c,mat,12);
   if(solid)geomBlocked(m,x,z,2*r,2*r,y,h,'post')
 }
 function wall(m,x,z,w,d,h,c=chalk,mat=stone,y=0,kind='wall',r=0){
   m.panel(x,y+h*.5,z,w,h,d,c,mat,r);
   geomBlocked(m,x,z,w,d,y,h,kind)
 }
 function deck(m,x,z,w,d,y=0,c=bone,mat=stone,h=.286){
   m.panel(x,y-h*.5,z,w,h,d,c,mat);
   R8.floor(m.x+x,m.z+z,w,d,m.y+y,h)
 }
 function segment(m,a,b,w,y,h,c,mat,solid=false){
   const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5,l=hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
   m.panel(x,y+h*.5,z,w,h,l,c,mat,0,[0,ang,0]);
   if(solid)geomBlocked(m,x,z,w,l+.019,y,h,solid===true?'wall':solid,ang)
 }
 function path(m,points,w,y,h,c,mat,solid=false){
   for(let i=1;i<points.length;i++)segment(m,points[i-1],points[i],w,y,h,c,mat,solid)
 }
 function roundLoop(x,z,w,d,r,n=5){
   let p=[];for(let [i,[a,b]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()){
     let u=x+(w*.5-r)*a,v=z+(d*.5-r)*b;
     for(let j=0;j<=n;j++){let t=(i+j/n)*PI/2;p.push([u+cos(t)*r,v+sin(t)*r])}
   }p.push(p[0]);return p
 }
 function disk(m,x,z,w,d,y,h,r,c,mat){
   const l=roundLoop(x,z,w,d,r,6);
   for(let i=1;i<l.length;i++){
    const a=l[i-1],b=l[i],p=([x,z],dy)=>[x,y+dy,z];
    m.face(p(a,0),p(a,h),p(b,h),p(b,0),c,mat);
    m.face([x,y+h,z],p(b,h),p(a,h),[x,y+h,z],c,mat);
    m.face([x,y,z],p(a,0),p(b,0),[x,y,z],c,mat)
   }
 }
 function windowRun(m,a,b,h,y=0,spacing=3.314,matt=tint,frame=iron,frost=0xc7e3df){
   let n=Math.max(1,Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/spacing));
   segment(m,a,b,.06,y,h,frost,matt,'glass');
   for(let c of [0,h-.131])segment(m,a,b,.143,y+c,.128,frame,metal);
   for(let i=0;i<=n;i++){
     let x=L(a[0],b[0],i/n),z=L(a[1],b[1],i/n);
     m.panel(x,y+h*.5,z,.087,h,.087,frame,metal)
   }
 }
 function rail(m,a,b,h=1.167,y=0,c=copper){
   segment(m,a,b,.067,y,h,0x9fced1,glass,'rail');
   segment(m,a,b,.098,y+h-.061,.067,c,metal);
   segment(m,a,b,.137,y,.109,c,metal);
   let n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/2.606);
   for(let k=0;k<=n;k++)m.panel(L(a[0],b[0],k/n),y+h*.5,L(a[1],b[1],k/n),.034,h,.034,c,metal)
 }
 function halo(m,x,h,z,size,power=.6){
   lamps.push(m.x+x,m.y+h,m.z+z,size,power)
 }
 function lineLamp(m,x,y,z,w,d,col=line){
   m.panel(x,y,z,w,.029,d,col,light)
 }
 function drop(m,x,z,top,len=1.872,r=.271,col=line){
   m.pole([x,top,z],[x,top-len,z],.014,iron,metal,6);
   m.disc(x,top-len-.034,z,r*.447,.092,copper,metal,12);
   m.bulb(x,top-len-r*.697,z,r,r*.813,r,col,light);
   halo(m,x,top-len-r*.72,z,2.269*r,.723)
 }
 function pot(m,x,z,r=.483,y=0,fig=true){
   const u=m.x+x,v=m.z+z;
   nursery.pot(u,m.y+y,v,r,fig?'fig':'palm');
   geomBlocked(m,x,z,r*1.67,r*1.67,y,min(.67,r*1.201),'pot')
 }

 // Low planting in the stone troughs. A single instanced collection with
 // paired blades, a lighter midrib and an occasional red ginger flower.
 function borderPlants(){
   const group9=landscapeGroup('港湾 · 花境');
   const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
   material.name='港湾 · 斑叶';material.userData.islandLight=true;
   material.onBeforeCompile=s=>{
     s.uniforms.tPlant9=waveTime;
     s.vertexShader='uniform float tPlant9;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float sw9=(instanceMatrix[3].x+instanceMatrix[3].z)*.871;
       transformed.x+=.029*pow(max(.0,position.y),1.57)*sin(tPlant9*1.581+sw9+position.x);
       transformed.z+=.017*position.y*cos(tPlant9*.791+sw9+position.z);`)
   };
   const shapes=[];
   for(let kind=0;kind<3;kind++){
     const p=[],c=[],ix=[];
     const tint=new T.Color(),vertex=(x,y,z,hue,s)=>{
       p.push(x,y,z);tint.set(hue).multiplyScalar(s);c.push(tint.r,tint.g,tint.b)
     };
     for(let n=0;n<15;n++){
       const angle=n*2.391+kind*.751,u=cos(angle),v=sin(angle);
       const high=.232+(n%5)*.136+.08*sin(angle*2);
       const spread=(.712-high*.473)*(.94+.22*R8.hash(kind,n));
       const green=[0x476b37,0x3c7548,0x799b38,0x2f633b,0x6e964e][(n+kind)%5];
       for(let j=0;j<=5;j++){
         const t=j/5,stem=t*spread,y=t*(high+.274)-.343*t*t*t;
         const width=.017+sin(PI*t)*(.069+.031*kind);
         const o=p.length/3;
         vertex(stem*u-v*width,y,stem*v+u*width,green,.491+t*.446);
         vertex(stem*u,y+.047*sin(t*PI),stem*v,green,.91+.367*t);
         vertex(stem*u+v*width,y-.021*sin(t*PI),stem*v-u*width,green,.446+.45*t);
         if(j)ix.push(o-3,o-2,o,o-2,o+1,o,o-2,o-1,o+1,o-1,o+2,o+1)
       }
     }
     if(kind===2){
       for(let j=0;j<8;j++){
         let a=j*2.413,x=cos(a)*.047,z=sin(a)*.047,lo=.342+j*.056;
         const o=p.length/3;
         vertex(0,lo,0,0xb84b28,.929);
         vertex(x*1.72-z,lo+.07,z*1.72+x,0xe7662c,1);
         vertex(x*1.921,lo+.184,z*1.921,0xffb946,1);
         vertex(x*1.72+z,lo+.07,z*1.72-x,0xd43221,1.01);
         ix.push(o,o+1,o+2,o,o+2,o+3)
       }
     }
     const g=new T.BufferGeometry();g.name='凤梨叶';
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
     g.setIndex(ix);g.computeVertexNormals();shapes.push(g)
   }
   let i=0;
   for(let [x,y,z,size,rot] of fernSites){
     let k=i%4===0?2:i%2;
     const r=clamp(size*1.403,.665,1.397),pose=new T.Matrix4().makeRotationY(rot).scale(new V(r,r*.829,r));
     pose.setPosition(x,y+.003,z);
     group9.add(shapes[k],material,pose,new T.Color(0xfaf9cf).multiplyScalar(.86+.29*R8.hash(17,i)),0,67,false);
     i++
   }
   group9.finish()
 }


 function garden(m,x,z,w,d,h=.584,y=0,c=tea,mat=timber){
   m.panel(x,y+h*.5,z,w,h,d,c,mat,.054);
   m.panel(x,y+h+.005,z,w-.112,.022,d-.112,0x3b2d1d,plain);
   geomBlocked(m,x,z,w,d,y,h,'planter');
   const long=w>d,n=Math.ceil(max(d,w)/.94);
   for(let i=0;i<n;i++){
     const p=(i+.5)/n-.5;
     const xx=m.x+x+(long?p*w:random(-.19,.19)),zz=m.z+z+(long?random(-.19,.19):p*d);
     fernSites.push([xx,m.y+y+h-.027,zz,random(.519,.91),random(0,TAU),i%4]);
   }
 }
 const labelCache=new Map();
 function sign(m,x,y,z,text,sub,w=3.2,rot=0,base='#19483f',fg='#fff3d5'){
   const id=[text,sub,base,fg].join('|');
   if(!labelCache.has(id)){
     const W=w>3?512:320,H=W/4;
     const t=R8.canvasTexture(W,H,(p,W,H)=>{
       p.fillStyle=base;p.fillRect(0,0,W,H);
       p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle';
       p.font='600 '+Math.round(H*(sub?.394:.518))+'px "PingFang SC",sans-serif';
       p.fillText(text,W/2,H*(sub?.377:.51),W*.926);
       if(sub){
        p.globalAlpha=.833;p.font='500 '+Math.round(H*.166)+'px Georgia, "PingFang SC", sans-serif';
        p.fillText(sub,W/2,H*.739,W*.928)
       }
     },text);labelCache.set(id,t)
   }
   return R8.printOn(m.node,labelCache.get(id),x,y,z,w,w/4,rot,true)
 }
 function sculpture(m,x,z,y=0,r=1,c=gold){
   m.disc(x,y+.141,z,r*.796,.282,tea,basalt,28);
   m.disc(x,y+.30,z,r*.789,.035,c,metal,28);
   m.disc(x,y+.4,z,r*.643,.184,bone,stone,28);
   for(let h=0;h<3;h++){
     const turn=h*PI/3;
     const points=[];
     for(let n=0;n<=45;n++){
       let a=TAU*n/45,u=r*cos(a)*.674;
       points.push([x+u*cos(turn)+sin(turn)*.123*r*sin(a*2),y+.51+r*(1.+sin(a)*.994),z+u*sin(turn)-cos(turn)*.123*r*sin(a*2)])
     }
     m.pipe(points,r*.05,h===1?chalk:c,metal,7,48)
   }
   geomBlocked(m,x,z,r*1.53,r*1.53,y,2*r+.51,'sculpture')
 }
 function seat(m,x,z,w,c=chalk,angle=0,y=0){
   const c0=cos(angle),s0=sin(angle),A=(u)=>x+u*s0,B=(u)=>z+u*c0;
   const box=(d,h,width,height,depth,tint,mat,r=0)=>m.panel(A(d),y+h,B(d),width,height,depth,tint,mat,r,[0,angle,0]);
   box(-.019,.162,w,.254,.882,tea,timber,.046);
   box(.08,.398,w,.209,.776,c,cloth,.084);
   box(-.391,.685,w,.709,.211,c,cloth,.092);
   for(let k of [-1,1]){
    if(w>1.821)m.panel(x+c0*.623*k,y+.725,z-s0*.623*k,.548,.493,.213,k>0?sea:coral,cloth,.093,[-.17,angle+.113*k,.109*k]);
    m.panel(x+c0*(w*.5-.063)*k,y+.468,z-s0*(w*.5-.063)*k,.165,.452,.791,ash,oak,.069,[0,angle,0])
   }
   geomBlocked(m,x,z,w,.922,y,.901,'seat',angle)
 }
 function bistro(m,x,z,r=.476,y=0){
   m.disc(x,y+.044,z,r*.539,.088,iron,metal,18);
   m.disc(x,y+.427,z,.063,.763,copper,metal,10);
   m.disc(x,y+.781,z,r,.085,bone,stone,24);
   m.disc(x,y+.719,z,r*.909,.043,copper,metal,20);
   geomBlocked(m,x,z,1.836*r,1.836*r,y,.837,'seat')
 }
 function chair(m,x,z,angle=0,y=0){
   for(let i of [-1,1])for(let k of [-1,1]){
     let dx=i*cos(angle)+k*sin(angle),dz=k*cos(angle)-i*sin(angle);
     m.pole([x+dx*.252,y,z+dz*.252],[x+dx*.185,y+.436,z+dz*.185],.021,0x785136,timber,6)
   }
   m.panel(x,y+.451,z,.524,.087,.508,0xd5ad71,oak,.031,[0,angle,0]);
   m.panel(x-.245*sin(angle),y+.761,z-.245*cos(angle),.538,.47,.051,0x466a6b,cloth,.023,[-.104,angle,0]);
   geomBlocked(m,x,z,.576,.576,y,1.006,'seat',angle)
 }

 // Atlas for packaged goods. The shelf geometry, printed faces and price
 // strips are independent, so oblique views still show the depth of stock.
 const packages=[
   ['海盐脆饼','SALT CRACKERS','#b6462d'],['晨光燕麦','ROLLED OATS','#cb782a'],
   ['抹茶拿铁','MATCHA LATTE','#27634c'],['椰果曲奇','COCONUT','#6a965e'],
   ['蓝莓麦片','BERRY GRANOLA','#315f8a'],['草莓牛奶','STRAWBERRY','#c8616b'],
   ['杏仁咖啡','COFFEE','#78482c'],['鲜橙果饮','ORANGE','#df8a17'],
   ['海风洗护','BATH & BODY','#1c716d'],['柔棉纸巾','SOFT TISSUE','#476d91'],
   ['白茶沐浴','WHITE TEA','#6e7971'],['海岛护理','ISLAND CARE','#906484'],
   ['随身护理','TRAVEL KIT','#487c76'],['创可贴','BANDAGES','#796fab'],
   ['棉柔方巾','COTTON','#537d99'],['冰凉贴','COOL PATCH','#588c87'],
   ['护手霜','HAND CARE','#8e5a64'],['便携清洁','CLEAN','#3484a2'],
   ['椰子水','COCONUT WATER','#35765b'],['乌龙茶','OOLONG','#944b25'],
   ['原味酸奶','YOGURT','#567ca0'],['山泉水','SPRING WATER','#257097'],
   ['蓝莓','BLUEBERRY','#38549a'],['草莓','STRAWBERRY','#9b3928']
 ];
 const packFaces=new Map(),PW=160,PH=212,cols=6;
 const stockTex=R8.canvasTexture(PW*cols,PH*4,(ctx,W,H)=>{
   const fill=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
   const circle=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()};
   for(let [i,[title,en,hue]] of packages.entries()){
     ctx.save();ctx.translate((i%cols)*PW,Math.floor(i/cols)*PH);
     const pale='#fff8e6',pharmacy=i>=12&&i<18;
     fill(pharmacy?'#faf8ef':hue,0,0,PW,PH);
     fill(hue,0,0,PW,19);
     fill(pale,6,7,PW-12,2);
     ctx.textAlign='center';ctx.fillStyle=pharmacy?hue:pale;
     ctx.font='bold 24px "PingFang SC",sans-serif';ctx.fillText(title,PW/2,54,PW-15);
     ctx.font='600 13px Georgia,sans-serif';ctx.fillText(en,PW/2,74,PW-22);
     if(pharmacy){
       fill(hue,0,156,PW,56);
       fill(hue,67,88,26,57);fill(hue,51,103,58,24);
       fill('#fafaf0',67,112,26,4)
     }else{
       circle(80,124,44,pale);
       if(i%3===0){
         for(let j=-1;j<2;j++){
           const x=82+21*j,y=121+(j===0?9:-4);
           circle(x,y,18,i===18?'#6c8a55':i%2?'#b54d3e':hue);
           circle(x-5,y-6,5,'#ffdfb8')
         }
       }else if(i%3===1){
         circle(80,124,36,'#e89724');circle(80,124,32,'#f6b53e');
         ctx.strokeStyle='#fff5da';ctx.lineWidth=2.5;ctx.beginPath();
         for(let k=0;k<7;k++){ctx.moveTo(80,124);ctx.lineTo(80+32*cos(TAU*k/7),124+32*sin(TAU*k/7))}
         ctx.stroke()
       }else{
         for(let k=0;k<6;k++){
          ctx.save();ctx.translate(80,125);ctx.rotate(k*TAU/6);
          ctx.beginPath();ctx.ellipse(0,18,8,16,.23,0,TAU);ctx.fillStyle=hue;ctx.fill();ctx.restore()
         }
       }
     }
     fill(pale,15,178,PW-30,1);
     ctx.fillStyle=pale;ctx.font='bold 13px Georgia,serif';ctx.fillText('TWIN  BERRY',PW/2,196);
     ctx.restore()
   }
 },'双莓产品标签');
 function packageFace(m,x,y,z,w,h,idx,k=1){
   if(!packFaces.has(m))packFaces.set(m,{p:[],uv:[],ix:[]});
   const {p,uv,ix}=packFaces.get(m),i=p.length/3;
   const a=(idx%cols)/cols+.001,b=a+1/cols-.002,top=1-Math.floor(idx/cols)/4-.001,bot=top-.248;
   p.push(x-k*w/2,y-h/2,z, x+k*w/2,y-h/2,z, x+k*w/2,y+h/2,z, x-k*w/2,y+h/2,z);
   uv.push(a,bot,b,bot,b,top,a,top);ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 function printStock(){
   const mat=new T.MeshPhongMaterial({map:stockTex,specular:0x121212,shininess:27,emissive:0x0e0b08});
   for(let [m,{p,uv,ix}] of packFaces){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     g.setIndex(ix);g.computeVertexNormals();
     R8.draw(m.node,g,mat,'旅行用品与食品 · 包装印刷',false)
   }
   packFaces.clear()
 }
 // Flat-screen hardware. Every payment terminal uses the same island OS.
 const displayTex=R8.canvasTexture(384,232,(c,w,h)=>{
   const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
   rect(0,0,w,h,'#20343b');
   rect(0,0,w,46,'#275351');
   c.font='600 18px "PingFang SC",sans-serif';c.fillStyle='#efe5ca';
   c.fillText('双莓岛    /    GUEST',18,31);
   rect(17,61,227,32,'#335556');rect(255,61,111,152,'#2b6860');
   for(let j=0;j<4;j++){
     rect(22,103+j*29,11,11,j%2?'#f6c675':'#82c695');
     rect(41,104+j*29,88+j%2*37,7,'#bfd2c4');
     rect(206,103+j*29,30,8,'#749e95')
   }
   c.fillStyle='#e9edca';c.font='600 20px "PingFang SC",sans-serif';c.fillText('欢迎',291,102);
   c.font='15px Georgia,serif';c.fillText('Welcome',279,126);
   rect(263,167,95,34,'#d5a151');c.fillStyle='#253e40';c.font='600 15px "PingFang SC",sans-serif';c.fillText('服务台',288,189)
 },'礼宾电子屏');
 const traceTex=R8.canvasTexture(480,248,(c,w,h)=>{
   c.fillStyle='#0d2223';c.fillRect(0,0,w,h);
   for(let j=0;j<3;j++){
     c.strokeStyle=['#51ffa5','#e8d251','#5ed1ff'][j];c.lineWidth=3;c.beginPath();
     for(let u=0;u<350;u++){
       const k=u%123;
       const p=j===0?11*sin(k*.21)*Math.exp(-sq((k-42)/13))-51*Math.exp(-sq((k-71)/3.4))+21*Math.exp(-sq((k-77)/4.4)):j===1?15*sin(.064*u)+5*cos(.127*u):21*sin(.036*u);
       const y=58+j*72+p;if(u===0)c.moveTo(9,y);else c.lineTo(9+u,y)
     }
     c.stroke();c.fillStyle=c.strokeStyle;c.font='bold 40px Menlo, monospace';c.fillText(['74','98','18'][j],383,67+j*72)
   }
   c.fillStyle='#bbdbca';c.font='16px Menlo, monospace';c.fillText('TWIN BERRY   /   MONITOR',12,20)
 },'床旁监护')
 function counterFinish(m,x,z,w){
   // Bell, touch terminal with anti-glare hood, room-card tray and cut flowers.
   const B=x-w*.257,F=x+w*.101;
   m.disc(B,1.174,z+.219,.164,.049,0x684d33,metal,19);
   m.disc(B,1.341,z+.218,.031,.037,gold,metal,8);
   m.disc(B,1.365,z+.218,.049,.017,gold,metal,12);
   m.panel(F,1.159,z+.301,.434,.051,.276,0x292d2d,metal,.021);
   m.panel(F,1.217,z+.299,.294,.104,.317,0x3c4a48,metal,.023,[.193,0,0]);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     m.panel(F+(j-1)*.066,1.29-.012*i,z+.202+i*.046,.048,.013,.031,i===3&&j===2?mint:bone,plain)
   }
   for(let i=0;i<4;i++)m.panel(x-w*.087,1.141+i*.008,z-.074,.309,.007,.19,i===3?sea:ivory,plain,0,[0,-.141+i*.02,0]);
   const X=x-w*.393,Z=z-.191;
   m.bulb(X,1.306,Z,.134,.172,.134,0x557f76,plain);
   m.disc(X,1.492,Z,.067,.092,0x44766d,plain,12);
   for(let j=0;j<6;j++){
    const a=j*2.399,xx=X+.157*cos(a),zz=Z+.131*sin(a),y=1.681+.114*cos(j*1.691);
    m.pole([X,1.497,Z],[xx,y,zz],.007,0x4a6032,plain,4);
    m.bulb(xx,y,zz,.053,.071,.063,j%3?0xfee5ba:0xe2946f,plain,[.172,a,.309]);
    m.bulb(xx-.037,y-.087,zz,.029,.081,.017,0x4e723c,plain,[-.187,a,.537])
   }
 }


 function monitor(m,x,z,base=1.089,c=iron){
   m.panel(x,base+.023,z,.354,.035,.276,c,metal);
   m.panel(x,base+.161,z,.066,.27,.043,c,metal);
   m.panel(x,base+.437,z,.688,.447,.055,c,metal,.024);
   m.panel(x,base+.439,z+.033,.639,.385,.014,0x2b505a,plain);
   R8.printOn(m.node,displayTex,x,base+.438,z+.046,.631,.378);
   m.panel(x,base+.048,z+.264,.43,.027,.14,iron,plain)
 }
 function reception(m,x,z,w,key,sub,bc=tea,face=bone){
   const mat=bc===tea?timber:plain;
   staffAnchors.push({x:m.x+x,y:m.y,z:m.z+z-1.228});
   geomBlocked(m,x,z-1.228,.449,.457,.02,1.739,'clerk');
   disk(m,x,z,w,1.31,.019,1.032,.265,bc,mat);
   disk(m,x,z,w+.141,1.442,1.034,.099,.246,face,stone);
   m.panel(x,.916,z+.664,w-.53,.027,.024,line,light);
   let n=Math.round(w/.161);
   for(let i=0;i<n-2;i++)m.panel(x-(n-3)*.077+i*.154,.441,z+.656,.017,.707,.032,copper,metal);
   m.panel(x,.567,z+.685,min(w*.73,2.087),.574,.087,copper,metal);
   sign(m,x,.562,z+.733,key,sub,min(w*.69,1.976),0,'#1a3f41');
   monitor(m,x+w*.273,z-.137,1.115);
   counterFinish(m,x,z,w);
   m.disc(x-w*.257,1.17,z+.22,.132,.078,copper,metal,18);
   m.bulb(x-w*.257,1.249,z+.22,.097,.081,.097,0xa58a69,metal);
   geomBlocked(m,x,z,w+.109,1.43,0,1.128,'counter')
 }
 function register(id,title,x,z,desc,y=ground){
   let record={id,title,x,y,z,yaw:0,pitch:-.09,desc};
   sites.push(record);byKey[id]=record;Trips.point(id,title,x,y,z,0,-.09,desc,4.36);
   actionAt(x,y,z-.64,2.881,'服务 · '+title,()=>service(id),.583)
 }
 function actionAt(x,y,z,r,label,fn,priority=.4,when=()=>true){
   return R8.action(x,y,z,r,label,fn,()=>abs(P.y-y)<1.818&&when(),priority)
 }
 function service(id){Life9.service(id)}
 function seatPause(x,y,z,yaw,pitch,title){
   const s={kind:'rest9',title,pad:true,exit:{...P},buttons:[
    ['KeyE','起身',()=>Trips.leave(true),'main'],
    ['Space','拍照',()=>Trips.snapshot(title)]]};
   s.tick=(dt,j)=>{s.pan+=j.h*dt;s.tilt=clamp(s.tilt+j.v*dt,-.92,1.121);Trips.status(title,touchMode?'滑动环顾 · 轻点起身':'拖动环顾 · 空格拍照，按 E 起身')};
   s.lens=t=>Trips.camera(x,y+.006*sin(t*1.89),z,yaw+s.pan,pitch+s.tilt,62);
   Trips.begin(s)
 }
 function travelTo(x,y,z,yaw=0,pitch=-.071){
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   const p=safeSite(x,z,y,false,1.95,state.peer);
   if(!p||abs(p.y-y)>.35){toast('请让出电梯门口，再试一次。');return false}
   clearKeys();stopMotion();state.ride=null;
   place(p.x,p.z,yaw,pitch,p.y);miniTime=-1000;optics.reset();return true
 }
 function storefront(m,a,b,z,h,doors,mat=tint,trim=iron,y=0,color9=0xbdd9d3){
   let start=a;
   for(let [cx,width] of [...doors,[b,0]]){
    if(cx-width/2-start>.097)windowRun(m,[start,z],[cx-width/2,z],h,y,3.217,mat,trim,color9);
    if(width>0){
     for(let p of [-1,1]){
       let x=cx+p*(width/2+.079);
       m.panel(x,y+h*.5,z,.152,h,.189,trim,metal);
       m.panel(x,y+1.249,z+.101,.024,2.449,.04,line,light)
     }
     if(h>3.55){
      m.panel(cx,y+3.29,z,width+.152,.243,.271,trim,metal);
      m.panel(cx,y+3.412+(h-3.412)*.5,z,width,h-3.412,.037,0xc5ded8,tint);
      geomBlocked(m,cx,z,width,.159,y+3.17,h-3.17,'ceiling')
     }
    }
    start=cx+width/2
   }
 }
 function elevator(m,id,x,z,y,out=true){
   const wallC=0xb39c74;
   m.panel(x,1.716,z,3.361,3.417,.436,iron,metal,.048);
   for(let k of [-1,1]){
     m.panel(x+k*.653,1.459,z+.248,1.29,2.923,.078,wallC,metal,.013);
     m.panel(x+k*1.391,1.507,z+.291,.039,2.998,.037,ivory,light)
   }
   m.panel(x+1.56,1.327,z+.287,.108,.414,.041,0x2a4344,metal,.013);
   for(let t of [-1,1])m.disc(x+1.59,1.321+.094*t,z+.317,.022,.014,line,light,7);
   sign(m,x,3.153,z+.301,'垂直交通 · '+Math.round(m.y)+' m','LIFT   /   '+id.toUpperCase(),1.573);
   geomBlocked(m,x,z,3.461,.559,0,3.492);
   const dest={x:m.x+x,y:m.y,z:m.z+z+1.997,yaw:PI,pitch:-.034};
   lifts.push({id,...dest});
   actionAt(dest.x,dest.y,dest.z-.665,2.736,'乘梯 · 选择楼层',()=>lift(id),.703);
   return dest
 }

 // A bent, suspended louvre and soffit lining. The timber bays cast real
 // shadows while the interior receives reflected light from the stone apron.
 function canopy(m,x,z,y,w,d,depth=.338,body=chalk,slat=ash,lamps=true){
   disk(m,x,z,w,d,y,depth,min(d*.38,2.52),body,grit);
   m.panel(x,y-.05,z,w-1.01,.102,d-.645,slat,oak);
   geomBlocked(m,x,z,w,d,y-.146,depth+.146,'roof');
   if(lamps){
    for(let k of [-1,1])lineLamp(m,x,y-.116,z+k*(d*.5-.562),w-2.41,.048);
    const n=Math.ceil((w-1.757)/.487);
    for(let i=0;i<n;i++){
     let X=x+(i/(n-1)-.5)*(w-2.15);
     m.panel(X,y-.12,z,.055,.068,d-1.611,i%9===4?line:slat,i%9===4?light:timber)
    }
   }
 }
 function cove(m,x,z,w,d,h=5.1,base=0){
   const points=roundLoop(x,z,w,d,.762,5);
   path(m,points,.184,base+h-.146,.193,0x735741,metal);
   path(m,points,.073,base+h-.157,.027,line,light);
   for(let k of [-1,1])for(let j of [-1,1])halo(m,x+w*k*.428,h+base-.177,z+d*j*.452,2.066,.343)
 }
 function brand(m,x,y,z,title,sub,w,base,inkC='#ffedc6'){
   m.panel(x,y,z,w+.132,w/4+.145,.184,0x8f785c,metal,.041);
   sign(m,x,y,z+.101,title,sub,w,0,base,inkC)
 }
 function wallCross(m,x,y,z,r,c=0x7dd7cb){
   m.panel(x,y,z,r*.327,r,.127,c,light,.044);
   m.panel(x,y,z+.006,r,r*.327,.131,c,light,.044)
 }
 function lightingPlan(m,x,z,w,d,h,y=0){
   const n=Math.ceil(w/3.98);
   for(let j=0;j<n;j++)lineLamp(m,x+((j+.5)/n-.5)*w,y+h-.24,z,.076,d);
   cove(m,x,z,w+1.689,d+1.072,h-.158,y)
 }
 function cabinShell(m,x,z,w,d,h,doorX=0,doorWidth=4.1,frame=iron,mat=tint){
   wall(m,x,z-d/2,w,.341,h,chalk,stone);
   for(let k of [-1,1])windowRun(m,[x+k*w/2,z+d/2],[x+k*w/2,z-d/2],h,0,3.131,mat,frame);
   storefront(m,x-w/2,x+w/2,z+d/2,h,[[doorX,doorWidth]],mat,frame);
   for(let k of [-1,1])for(let i of [-1,1])post(m,x+(w/2-.067)*k,z+i*(d/2-.1),h,.181,frame,metal)
 }
 function kiosk(m,x,z,code='01',pal=sea){
   m.panel(x,.752,z,.751,1.514,.581,pal,metal,.074);
   m.panel(x,1.487,z+.109,.856,.723,.151,iron,metal,.042,[-.296,0,0]);
   m.panel(x,1.516,z+.193,.735,.614,.018,0xb8d8ce,plain,.009,[-.296,0,0]);
   sign(m,x,1.538,z+.32,code,'TAP   /   ENTER',.666,0,'#275766');
   m.panel(x,.982,z+.306,.363,.057,.041,0x302720,plain);
   m.panel(x,1.027,z+.33,.324,.011,.012,line,light);
   geomBlocked(m,x,z,.834,.753,0,1.864,'counter')
 }
 function pharmacyShelf(m,x,z,w,n=7,h=3.062,green=false){
   m.panel(x,h*.5,z-.271,w,h,.068,green?0x466b64:0x98ad9f,plain);
   for(let i=0;i<=n;i++){
    let X=x+(-.5+i/n)*w;
    m.panel(X,h*.5,z,.041,h,.598,bone,plain)
   }
   for(let j=0;j<5;j++){
     m.panel(x,.384+j*.553,z,w,.047,.599,ivory,plain);
     lineLamp(m,x,.421+j*.553,z+.264,w,.033);
     for(let i=0;i<n;i++)for(let k=0;k<4;k++){
       let X=x-w*.5+(w/n)*(i+.164+.227*k),d=.31+.011*(k%2),H=.271+.144*hash(i*4+k,j);
       m.panel(X,.409+j*.553+H*.5,z+.04,w/n*.195,H,d,ivory,plain);
       packageFace(m,X,.409+j*.553+.5*H,z+.047+d*.5,w/n*.188,H*.976,12+(i+j*2)%6)
     }
   }
   geomBlocked(m,x,z,w,.67,0,h)
 }

 // Bed rails are on casters and the curtain stops short of the foot of
 // each bay. Its folded fabric, valance and rail are a single static batch.
 function recoveryBay(m,x,z,index){
   const a=index%2===0;
   const broad=m.y>3;
   const yTop=broad?4.412:5.843,back=z-1.519;
   const tone=a?0x81b9bd:0x92bbb4;
   wall(m,x,back,4.589,.187,2.672,0xe2e5d9,plain);
   m.panel(x,1.415,back+.138,4.387,.286,.089,0x517a7b,plain);
   m.panel(x,2.553,back+.136,4.367,.096,.079,0xaeab95,metal);
   lineLamp(m,x,2.482,back+.183,4.201,.078,0xfff6df);
   for(let k of [-1,1]){
     const q=x+.587*k;
     m.panel(q,1.429,back+.19,.527,.183,.041,0xe5e6e0,plain,.019);
     for(let j=0;j<3;j++){
       const dx=q+(j-1)*.142;
       m.pole([dx,1.426,back+.203],[dx,1.426,back+.236],.043,[0x328581,0xffc756,0xa4b4bc][j],metal,8)
     }
     m.panel(x+.812*k,.414,z-.127,.052,.316,1.132,0x8fa6a2,plain);
     m.panel(x+.671*k,.813,z+.155,.067,.085,1.598,0xb1bfc2,metal,.026);
     for(let t of [-1,1]){
       const X=x+.532*k,Z=z+.869*t;
       m.pole([X-.049,.101,Z],[X+.049,.101,Z],.102,0x4c5655,plain,12);
       m.pole([X,.121,Z],[X,.245,Z],.031,0x81989a,metal,6);
       m.pole([x+.674*k,.515,z+.142+t*.653],[x+.674*k,.805,z+.142+t*.653],.023,0xb1bfc2,metal,6)
     }
     const u=x+k*2.231;
     m.pole([u,2.838,z-1.462],[u,2.838,z+1.782],.032,0x959d9e,metal,7);
     m.pole([u,2.839,z+1.782],[u-k*1.116,2.839,z+1.782],.032,0x959d9e,metal,7);
     for(let j of [-1.353,.191,1.604])m.pole([u,2.828,z+j],[u,yTop,z+j],.012,0x747f84,metal,6);
     const len=k===1?(a?2.879:2.468):(a?1.49:1.811),steps=42;
     const point=(i,y)=>{
       const t=i/steps,v=(y-.175)/2.623,phase=t*PI*15.261+(1-v)*.472;
       const fold=sin(phase)*.094+cos(2*phase+.33)*.019;
       return [u+k*(fold+(1-v)*.026*cos(6*t)),y+(1-v)*.018*sin(phase),z-1.334+t*len+.027*sin(v*3.27)]
     };
     for(let i=0;i<steps;i++){
       for(let [lo,hi,c] of [[.171,.222,0x568689],[.222,2.142,tone],[2.142,2.181,0xe2eadd],[2.181,2.622,0xc2dbd3],[2.622,2.721,0x5b908a]]){
         m.face(point(i,lo),point(i,hi),point(i+1,hi),point(i+1,lo),c,cloth)
       }
       if(i%5===0){
         const p=point(i,2.71);
         m.pole(p,[p[0],2.846,p[2]],.018,0x7f918c,metal,4)
       }
     }
     geomBlocked(m,u,z-1.313+len*.5,.139,len,0,2.791,'curtain')
   }
   // Oxygen bottle, bag and transparent tubing. A pulse display is built
   // separately on top of the left instrument cart.
   const u=x+1.478;
   m.disc(u,.421,z-1.057,.141,.727,0xb2d4cb,metal,12);
   m.bulb(u,.772,z-1.057,.144,.08,.141,0xcfd9d4,plain);
   m.disc(u,.914,z-1.057,.049,.214,copper,metal,8);
   m.pole([u,1.062,z-1.063],[u,1.062,z-.976],.088,0xe1e1d7,plain,10);
   m.pipe([[u,.935,z-1.061],[u+ .09,1.22,z-1.117],[u-.22,1.452,z-1.29],[x+.761,1.442,z-1.272]],.012,mint,plain,5,14);
   m.panel(x+.827,1.873,z-.795,.158,.19,.072,0xa1cec6,plain,.018);
   m.panel(x+.821,1.889,z-.759,.102,.082,.014,ivory,plain);
   m.pipe([[x+.826,1.783,z-.801],[x+.769,1.393,z-.723],[x+.894,.921,z-.419],[x+.639,.738,z-.433]],.007,0xc5ddb8,plain,4,13);
   m.panel(x-.857,1.08,z-.844,.109,.347,.099,0x7c9194,metal);
   for(let j=0;j<3;j++){
     const y=.209+j*.285;
     m.panel(x-.851,y,z-.481,.442,.257,.032,0xccd6cf,plain);
     m.panel(x-.851,y+.061,z-.445,.157,.039,.039,iron,metal)
   }
   // Controls and task light above the pillow.
   for(let i=0;i<4;i++)m.panel(x-.307+i*.087,.817,z+1.306,.056,.053,.029,i===0?0xdd6862:0x45666b,plain);
   m.pipe([[x-1.416,1.437,z-1.332],[x-1.394,2.142,z-1.256],[x-1.239,2.393,z-.717],[x-.609,2.245,z-.616]],.036,0x829995,metal,7,11);
   m.disc(x-.597,2.214,z-.613,.197,.112,0xa7b9b6,plain,12);
   m.disc(x-.597,2.149,z-.613,.169,.024,0xfff3ce,light,12);
   geomBlocked(m,u,z-1.067,.382,.448,0,1.147,'equipment');
   if(broad){
     const c=x-1.701;
     wall(m,c,z-.977,.613,.821,.902,0xc4b491,oak,0,'shelf');
     for(let k of [0,1,2]){
       m.panel(c,.183+.271*k,z-.55,.576,.251,.046,0xebdebf,plain);
       m.panel(c,.261+.271*k,z-.519,.164,.03,.039,0xa89c7f,metal)
     }
     m.disc(c,.996,z-.948,.091,.177,sea,plain,10);
     m.disc(c,1.096,z-.948,.073,.041,ivory,plain,10)
   }
 }
 function wardDesk(m,therapy){
   const x=12.347,z=-3.441;
   wall(m,x,z-3.171,6.173,.24,3.641,0x687e75,plain);
   brand(m,x,2.514,z-2.978,therapy?'康复理疗':'护士站',therapy?'PHYSIOTHERAPY':'NURSES   /   STATION',3.948,'#305d5b');
   for(let j=0;j<2;j++){
     const u=x-1.372+j*2.836;
     m.panel(u,.429,z,2.721,.848,1.198,0x608081,plain,.038);
     m.panel(u,.906,z,2.842,.118,1.239,0xd6d4bf,stone,.02);
     monitor(m,u,z,.956);
     m.panel(u-.876,1.089,z,.412,.249,.366,0xcab584,oak);
     for(let i=0;i<4;i++)m.panel(u-1.01+i*.082,1.254,z,.061,.241,.326,i%2?0xb8d1ce:ivory,plain);
     geomBlocked(m,u,z,2.867,1.249,0,1.544,'counter')
   }
   for(let j of [-1,1]){
     const u=x+j*2.498;
     post(m,u,z-1.49,4.437,.119,0xa8b2b0,metal);
     lineLamp(m,u,4.287,z-.361,.063,4.936)
   }
   actionAt(m.x+x,m.y,m.z+z+1.149,2.461,therapy?'理疗 · 服务':'住院 · 护理',()=>service('hospital'));
   if(therapy)for(let k=0;k<3;k++){
      const u=-20.329+k*5.218,Z=1.073;
      m.panel(u,.183,Z,1.229,.317,2.721,0x465654,plain,.049);
      m.panel(u,.353,Z,1.061,.063,2.573,0x222a29,plain);
      for(let j=0;j<9;j++)m.panel(u,.393,Z+.979-j*.258,.817,.021,.013,0x56615b,plain);
      for(let q of [-1,1]){
        m.pole([u+q*.583,.231,Z-.944],[u+q*.583,1.45,Z-.933],.043,0x83938e,metal,7);
        m.pole([u+q*.583,1.151,Z-.944],[u+q*.583,1.077,Z+.341],.044,iron,metal,7)
      }
      m.panel(u,1.49,Z-.947,1.291,.359,.133,ink,plain,.034,[-.48,0,0]);
      R8.printOn(m.node,traceTex,u,1.493,Z-.843,.523,.309,0,true,-.48);
      geomBlocked(m,u,Z,1.237,2.753,0,1.672,'equipment')
   }
 }


 function clinicalBed(m,x,z,index){
   recoveryBay(m,x,z,index);
   const cap=0xa8cfc9;
   m.panel(x,.222,z,1.217,.146,2.376,0x758c93,metal,.051);
   m.panel(x,.608,z,1.251,.218,2.258,0xedebdb,plain,.08);
   m.panel(x,.806,z+.251,1.203,.185,1.712,cap,cloth,.084);
   m.panel(x,.817,z-.836,.946,.226,.431,chalk,cloth,.1,[.187,0,0]);
   m.panel(x,.92,z+.232,1.125,.041,.282,0xfafff6,cloth,.019);
   for(let u of [-1,1]){
     m.panel(x,.725,z+1.221*u,1.341,.687,.084,chalk,plain,.037);
     m.panel(x,.781,z+1.276*u,.847,.123,.027,cap,plain);
     for(let v of [-1,1])m.pole([x+.518*v,.166,z+.8*u],[x+.509*v,.617,z+.887*u],.047,0xa5adae,metal,7)
   }
   geomBlocked(m,x,z,1.417,2.684,0,1.138,'seat');
   m.pole([x+.954,.137,z-.801],[x+.954,2.216,z-.801],.027,0xa4aaad,metal);
   m.pole([x+.814,2.199,z-.801],[x+1.139,2.199,z-.801],.018,0xa4aaad,metal);
   m.panel(x+.826,1.914,z-.801,.174,.276,.069,0xd2e9e5,glass,.029);
   geomBlocked(m,x+.945,z-.8,.146,.143,0,2.209,'post');
   m.panel(x-.849,.51,z-.831,.497,1.023,.672,chalk,metal,.041);
   geomBlocked(m,x-.847,z-.833,.563,.671,0,1.718,'seat');
   m.panel(x-.857,1.363,z-.886,.563,.401,.193,iron,plain,.039);
   R8.printOn(m.node,traceTex,x-.857,1.363,z-.781,.529,.308);
   sign(m,x,1.939,z-1.343,'0'+index+'   ·   休养','RECOVERY',1.252,0,'#316364');
   actionAt(m.x+x,m.y,m.z+z+1.632,1.557,'医院 · 康复服务',()=>service('hospital'))
 }
 function ambulance(m,x,z){
   const body=0xf1f1df,cab=0x2f535d;
   m.panel(x,.82,z,2.39,.94,5.74,body,plain,.234);
   m.panel(x,1.831,z-.633,2.43,1.988,4.461,body,plain,.212);
   m.panel(x,1.673,z+1.926,2.193,.928,1.311,cab,metal,.11,[.203,0,0]);
   m.panel(x,2.131,z+1.673,2.231,.179,1.673,body,plain,.072);
   m.panel(x,2.282,z+1.754,1.726,.131,.247,0x3187bf,light,.052);
   m.panel(x,.648,z+2.888,2.27,.184,.122,iron,metal,.046);
   for(let k of [-1,1]){
    m.panel(x+k*.807,.931,z+2.884,.553,.116,.076,ivory,light,.039);
    m.panel(x+k*1.222,1.106,z-.557,.037,.292,4.291,coral,plain);
    m.panel(x+k*1.234,1.936,z+.132,.051,.922,.283,plum,plain);
    m.panel(x+k*1.239,1.936,z+.132,.056,.284,.919,plum,plain);
    m.panel(x+k*1.226,1.846,z-1.549,.061,.699,1.213,cab,metal,.022);
    for(let u of [-1,1]){
     const X=x+k*1.108,Z=z+1.87*u;
     m.pole([X-.17,.451,Z],[X+.17,.451,Z],.421,0x292b2d,plain,24);
     m.pole([X+.167*k,.451,Z],[X+.202*k,.451,Z],.264,0x8c9ca3,metal,22)
    }
   }
   geomBlocked(m,x,z,2.648,6.062,0,2.831,'vehicle')
 }
 function clinic(){
   const m=lot('双莓医院 · 岸线门诊',-74,-452),inner=detail(m,'康复诊室',80),shop=detail(m,'药剂柜',61);
   deck(m,3,0,74.172,40,.0,0xd8dacb);
   cabinShell(m,-4,-2,43.599,31,6.33,0,5.824,0x526666);
   deck(m,-4,-2,45.117,32.601,6.334,0xeadfc8,stone,.467);
   for(let u of [-23.39,-15.382,-7.333,5.284,13.41])post(m,u,13.817,6.23,.224,0x526466,metal);
   canopy(m,-4,15.225,5.681,48.254,7.772,.633,chalk,0xbfac8b);
   {
    m.panel(0,3.756,13.931,9.153,.063,.241,0x91896c,metal);
    m.panel(0,3.914,13.931,9.151,.064,.067,line,light)
   }
   brand(m,0,4.423,14.077,'双 莓 医 院','TWIN BERRY    /    MEDICAL',6.71,'#125857');
   wallCross(m,-4.457,4.428,14.016,1.423);
   for(let x of [-20.214,-11.542,8.021])garden(m,x,15.06,5.712,.994,.532,0,0xa9ab96,stone);
   // Brise-soleil panels, separated from the roof edges, protect the day ward.
   for(let f=1;f<3;f++){
      const y=6.334+(f-1)*4.91;
      storefront(m,-25.78,17.77,11.595,4.91,[],glass,0x426361,y);
      for(let k of [-25.785,17.785])windowRun(m,[k,-17.272],[k,11.58],4.919,y,3.4,glass,0x486264);
      wall(m,-4,-17.471,43.52,.417,4.918,0x63847e,plain,y);
      deck(m,-4,-2.849,45.914,32.715,y+4.91,chalk,stone,.497);
      let rods=roundLoop(-4,-2.849,45.89,32.71,2.338);
      path(m,rods,.223,y+4.612,.364,0x9aab9f,metal);
      for(let j=0;j<14;j++){
        let x=-24.47+3.154*j;
        m.panel(x,y+2.394,12.164,.211,4.553,1.131,chalk,grit,.027,[0,f===2?-.36:.39,0]);
        if(j%3===0)m.panel(x+.87,y+.367,11.398,1.589,.743,.149,0xccddce,plain)
      }
      for(let j=0;j<7;j++)m.panel(-26.114,y+2.381,-14.024+j*3.61,.727,4.51,.087,0x7db0b1,metal);
      lineLamp(m,-4,y+4.467,12.87,41,.057)
   }
   const roof=16.154;
   geomBlocked(m,-6.512,-1.051,12.593,7.712,roof,2.387,'roof');
   m.panel(-6.512,roof+1.119,-1.051,12.593,2.23,7.712,0x79a3a5,metal,.116);
   wallCross(m,-6.298,roof+1.266,2.86,1.623,0xe4ffe9);
   for(let n=-1;n<=1;n++)m.panel(-6.53+n*3.346,roof+2.481,-1.146,3.211,.102,6.61,0x174556,metal,.026,[.117,0,0]);
   const f1=lot('日间病房',-74,-452,8.234,world9,96);
   const f2=lot('理疗休整层',-74,-452,13.144,world9,96);
   for(let [i,k] of [f1,f2].entries()){
     elevator(k,'hospital',8.712,-15.117);
     lightingPlan(k,-4,-2.261,38.266,21.046,4.471);
     for(let l=0;l<6;l++)clinicalBed(k,-21.754+5.56*l,-6.33,l+1);
     for(let j=0;j<6;j++){
       let x=-22.71+j*5.814;
       seat(k,x,7.498,2.571,i?0xb7ad8e:0xa1bdbc,PI);
       bistro(k,x,5.992,.516);Haven.cup(k,x,.826,5.99,blue);
       if(j<5)pot(k,x+2.838,7.884,.404)
     }
     wardDesk(k,i===1);
     for(let j=0;j<6;j++){
       let x=-22.974+6.717*j;
       k.panel(x,.068,1.896,5.422,.022,1.8,0x537880,cloth);
       m.panel(x,.113+6.334+i*4.91,11.334,4.414,.121,.167,chalk,stone)
     }
     k.end()
   }
   for(let j=0;j<16;j++){
    let x=-22.44+j*2.547;
    m.panel(x,roof-.153,13.477,2.506,.126,.071,0x6d8774,metal)
   }
   // Ground floor. A clear ambulance bay sits apart from the walking route.
   canopy(m,-31.018,2.376,5.414,11.128,22.914,.612,0xc4d5c7,0x61736e);
   for(let z of [-7.422,11.554])post(m,-35.042,z,5.454,.193,sea);
   ambulance(inner,-30.59,5.261);
   m.panel(-30.622,.008,6.091,6.313,.016,11.277,0xbfc5b9,grit);
   brand(m,-30.701,5.707,13.956,'急诊入口','EMERGENCY',2.852,'#8a3837');
   lightingPlan(inner,-2.223,-.961,35.037,19.867,5.923);
   reception(m,0,-.506,6.698,'接待服务','RECEPTION',sea,ivory);
   wall(m,0,-4.616,10.377,.496,5.949,0x29595b,plain);
   wallCross(m,-2.417,2.56,-4.299,1.611,0xdffff0);
   brand(m,1.021,2.497,-4.268,'双莓医院','OUTPATIENT    /    01',4.34,'#28575a');
   for(let i=0;i<11;i++)inner.panel(4.217-i*.12,2.735,-4.331,.047,5.412,.097,0x639396,metal);
   lineLamp(m,0,.191,-4.311,9.951,.041);
   for(let k of [-1,1]){
     pot(inner,k*5.666,-3.37,.547);
     for(let j=0;j<2;j++){
      const x=k*8.041,z=4.14+j*3.517;
      seat(inner,x,z,3.114,0xc5d7cb,k*PI/2);
      bistro(inner,x-k*1.233,z,.422);Haven.book(inner,x-k*1.233,.827,z,.286,.197,blue,.19,.033)
     }
   }
   for(let x of [-14.161,-21.471])clinicalBed(inner,x,-3.648,x===-14.161?1:2);
   windowRun(m,[-11.502,-16.171],[-11.502,.031],2.981,0,2.65,glass);
   wall(m,-17.972,-5.052,13.17,.173,3.381,0xa4c0bb,plain);
   m.panel(-17.45,1.32,-4.94,11.582,.139,.066,0xffffff,light);
   kiosk(inner,-13.01,4.398,'签到',sea);
   actionAt(-87.01,ground,-446.75,2.44,'门诊 · 自助签到',()=>service('hospital'));
   elevator(m,'hospital',8.712,-15.117);
   // The pharmacy has a separate entry for quick prescription collection.
   cabinShell(m,26,-.229,15.911,22.85,5.128,26,3.784,0x375650,glass);
   canopy(m,26,1.39,5.171,17.392,27.111,.569,0xe4d7b1,0x4e765d);
   reception(m,26,-.592,5.217,'药房服务','PHARMACY',0x658364,chalk);
   pharmacyShelf(shop,26,-7.723,13.732,13,3.088,true);
   wallCross(m,21.637,3.39,-7.28,1.487);
   brand(m,26,3.687,-7.351,'海 棠 药 房','SEA  GROVE   /   PHARMACY',4.737,'#286353');
   brand(m,26,4.159,11.194,'海棠药房','PHARMACY',4.184,'#346a54');
   for(let k of [-1,1]){
     const X=26+5.586*k;
     pharmacyShelf(shop,X,4.478,3.193,4,2.924);
     drop(shop,26+2.296*k,-2.157,5.12,1.785,.207);
     pot(shop,X,8.22,.426)
   }
   m.end();inner.end();shop.end();
   register('hospital','双莓医院',-74,-450,'在接待台办理康复服务，沿右侧通道乘梯可看病房与理疗层。');
   register('pharmacy','海棠药房',-48,-450,'在医院东侧独立入口补充旅行用品。')
 }


 function provisions(m,x,z,w=6.48,variant=0,high=false){
   const h=high?2.65:1.827,n=high?5:3;
   const hues=[0xbd5837,0xda9d47,0x55866e,0xaec7a1,0x30536c,0xad7963];
   m.panel(x,h/2,z-.003,w,h,.116,high?0x273336:0x816342,high?metal:timber);
   for(let end of [-1,1])m.panel(x+end*w*.5,h/2,z,.076,h,.893,high?0x41605b:0xb59167,high?metal:oak);
   for(let layer=0;layer<n;layer++){
     const v=.261+.487*layer;
     m.panel(x,v,z,w,.067,.881,high?0xd5e3e4:0xcfab71,high?metal:oak);
     for(let k of high?[1]:[-1,1]){
       m.panel(x,v+.03,z+.451*k,w,.089,.053,high?chalk:ink,plain);
       if(high)lineLamp(m,x,v+.053,z+.479,.974*w,.021);
       const units=Math.round(w/.243);
       for(let i=0;i<units;i++){
         let a=(i+layer*3+variant*7),q=x+(i+.5-units*.5)*w/units,H=.236+.098*hash(a,layer),label=hues[(Math.floor(i/3)+layer*2+variant)%6],Z=z+.24*k;
         if((a+variant)%11===3)continue;
         const idx=(Math.floor(i/4)+layer*2+variant)%6+(variant===3?6:0);
         if(layer%3===1){
           m.disc(q,v+.162,Z,.082,.221,label,plain,8);
           m.disc(q,v+.299,Z,.041,.074,ivory,plain,8);
           packageFace(m,q,v+.165,Z+k*.087,.103,.154,18+(idx%6),k)
         }else{
          m.panel(q,v+.04+.5*H,Z,w/units*.87,H,.241,label,plain);
          packageFace(m,q,v+.04+.5*H,Z+.123*k,w/units*.857,H*.967,idx,k);
          if(i%3===0)m.panel(q,v+.048+H,Z,w/units*.82,.019,.029,ivory,plain)
         }
         if(i%4===0)m.panel(q,v+.012,z+.481*k,.149,.069,.018,0xf9e2a8,light)
       }
     }
   }
   m.panel(x,h,z,w,.094,.944,iron,metal);
   if(high){
     let n=Math.ceil(w/1.19);
     for(let i=0;i<n;i++){
       const W=w/n,X=x+(i+.5-n*.5)*W;
       m.panel(X,h/2,z+.523,W-.04,h-.067,.04,0xbcdde2,glass);
       m.panel(X+W*.5,h/2,z+.542,.051,h,.06,ink,metal);
       m.panel(X+W*.387,1.174,z+.611,.051,.698,.048,copper,metal)
     }
   }
   geomBlocked(m,x,z,w+.157,high?1.231:.986,0,h,'shelf')
 }
 function crate(m,x,z,k){
   let colors=[0xc74328,0xe2be5f,0x438246,0xe1932b,0xa74638,0x769342];
   m.panel(x,.892,z,1.193,.186,1.221,0x865b31,timber,.043);
   for(let j of [-1,1]){
    m.panel(x+j*.588,1.062,z,.059,.143,1.151,0xc09153,oak);
    m.panel(x,1.057,z+.586*j,1.211,.136,.062,0xc49557,oak)
   }
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    let u=x-.392+i*.261,v=z-.397+.264*j,Y=1.114+random(-.023,.037),r=random(.088,.122);
    const fruit=new T.Color(colors[k%6]).multiplyScalar(.826+.532*hash(i+j*4,k));
    m.bulb(u,Y,v,r,r*(k===1?1.137:1),r,fruit,plain);
    if(k===1)m.bulb(u+.011,Y+.081,v,r*.633,r*.736,r*.678,fruit,plain);
    if((i+j)%2===0)m.bulb(u+.033,Y+r*.899,v-.012,.063,.013,.028,0x62803b,plain,[.117,.432+j*.5,-.328]);
    if((i+j)%3===0)m.pole([u,Y+r*.752,v],[u+.034,Y+r+.041,v-.028],.012,0x537b32,plain,4)
   }
   m.panel(x,1.027,z+.638,.532,.181,.014,0xf9efd3,plain);
   sign(m,x,1.034,z+.651,['鲜番茄','阳光梨','青苹果','香橙','红苹果','青柠'][k%6],null,.514,0,'#f3e2b9','#2f5043')
 }
 function counterProps(m,x,z,k){
   const legs=0x335053;
   for(let d of [-1,1])m.panel(x+1.763*d,.397,z,.153,.779,1.225,legs,metal);
   m.panel(x,.739,z,4.393,.133,1.428,0xbe9059,oak,.048);
   for(let i=-1;i<2;i++)crate(m,x+i*1.406,z,i+1+k);
   geomBlocked(m,x,z,4.411,1.419,.0,1.228,'shelf');
   actionAt(m.x+x,m.y,m.z+z+.337,2.369,'鲜市 · 选购食材',()=>service('market'))
 }

 function marketHall(m){
   entryMat(m,0,11.961,5.137,2.032,'FRESH MARKET','#245341');
   for(let k of [-1,1]){
     const X=k*3.621;
     // A row of docked steel baskets. Mesh rails reveal the wheels and the
     // nesting pattern, so they also read correctly through the storefront.
     for(let i=0;i<3;i++){
       const Z=11.28+i*.454;
       m.panel(X,.421,Z,.644,.047,.889,0x5e796a,metal);
       for(let j of [-1,1]){
         const x=X+j*.324;
         m.pole([x,.406,Z-.443],[x,.818,Z-.447],.022,0xb7b9ac,metal,5);
         m.pole([x,.411,Z+.449],[x,.973,Z+.532],.025,0x97a6a0,metal,6);
         for(let a=0;a<4;a++)m.pole([x,.457+.129*a,Z-.446],[x,.451+.13*a,Z+.448],.013,0x879993,metal,5);
         for(let l=0;l<5;l++)m.pole([x,.407,Z-.337+l*.153],[x,.853,Z-.337+l*.153],.008,0x9eadad,metal,4);
         m.pole([x,.161,Z-.353],[x,.437,Z+.354],.017,0x9caa9d,metal,6);
         for(let v of [-1,1]){
           m.pole([x,.101,Z+.28*v],[x,.42,Z+.28*v],.017,iron,metal,5);
           m.pole([x-.033,.088,Z+.286*v],[x+.033,.088,Z+.286*v],.076,0x374235,plain,9)
         }
       }
       m.pole([X-.369,.979,Z+.534],[X+.369,.979,Z+.534],.035,k>0?0xd58839:sea,plain,8);
       for(let i=0;i<5;i++)m.pole([X-.317,.423+i*.093,Z-.447],[X+.318,.423+i*.093,Z-.447],.011,0x899994,metal,4)
     }
     geomBlocked(m,X,11.79,.741,2.036,0,.996,'basket');
     actionAt(m.x+X,m.y,m.z+11.76,1.653,'鲜市 · 选购商品',()=>service('market'));
     // The checkout queue stays outside the path between the doors.
     const c=k*3.46;
     belt(m,c,1.978,3.778,3);
     for(let j=0;j<3;j++){
       const z=1.792-j*4.711;
       const x=k*9.749;
       const label=k>0?['岛上零食','清凉果饮','海岛洗护'][j]:['早餐谷物','果园乳品','厨房日用'][j];
       brand(m,x,3.816,z,label,'AISLE   /   0'+(j+1+Number(k>0)*3),2.811,k===1?'#805630':'#2f6056');
       for(let l of [-1,1])m.pole([x+l*1.017,4.17,z],[x+l*1.017,6.781,z],.012,iron,metal,5);
       actionAt(m.x+x,m.y,m.z+z+.961,1.867,label+' · 选购',()=>service('market'),.37)
     }
     for(let j=0;j<2;j++){
       const x=k*(8.142+j*5.571),z=6.151;
       for(let q of [-1,1])m.pole([x+q*1.414,1.559,z],[x+q*1.414,5.557,z],.017,0xaa7d44,metal,5);
       m.panel(x,1.892,z,3.154,.121,.397,0x80613e,oak);
       lineLamp(m,x,1.811,z+.083,2.973,.073);
       const names=k>0?['当日鲜果','有机蔬菜']:['本地鲜果','热带水果'];
       sign(m,x,2.217,z+.053,names[j],'LOCAL PRODUCE',2.514,0,k>0?'#36694d':'#9e5231')
     }
   }
 }
 function pastryBay(m){
   const X=32.144,Z=1.344;
   const top=1.831;
   wall(m,X,Z,3.812,1.22,.739,0x8e5838,timber,0,'counter',.039);
   m.panel(X,.781,Z,3.933,.127,1.326,0xf2e1c8,stone,.029);
   for(let k of [-1,1]){
     m.panel(X+k*1.918,1.331,Z,.037,1.051,1.179,0xc7dde2,glass);
     m.panel(X+k*1.918,1.332,Z+.591,.048,1.059,.047,0xc49b72,metal)
   }
   m.panel(X,1.338,Z+.615,3.886,.973,.031,0x98bbc2,glass);
   m.panel(X,top,Z,3.88,.047,1.219,0xbacecc,glass);
   m.panel(X,1.284,Z,3.823,.041,1.187,0xb4caad,glass);
   geomBlocked(m,X,Z,3.943,1.331,.703,1.154,'counter');
   for(let j=0;j<2;j++){
     let y=.859+j*.463;
     for(let i=0;i<7;i++){
       let x=X-1.576+i*.53;
       m.disc(x,y,Z,.226,.023,0xf4dbc2,plain,13);
       m.disc(x,y+.119,Z,.181,.217,j?0xd0a162:0x975033,plain,16);
       m.disc(x,y+.102,Z,.182,.041,0xf1d89d,plain,14);
       m.disc(x,y+.241,Z,.184,.053,i%3===0?0xe6c5a7:0xffe2b7,plain,16);
       for(let t of [-1,1])m.bulb(x+.079*t,y+.306,Z+.024*t,.057,.059,.059,j?0xb03237:0x354b6b,plain)
     }
     m.panel(X,y+.39,Z+.568,3.819,.04,.074,gold,metal);
     lineLamp(m,X,y+.367,Z+.523,3.823,.079)
   }
   sign(m,X,.46,Z+.625,'每日甜点','DAILY  /  PATISSERIE',1.864,0,'#7b4734');
   actionAt(m.x+X,m.y,m.z+Z+.991,2.234,'每日甜点 · 选购',()=>service('bakery'));
   entryMat(m,27.065,9.886,4.863,1.639,'SUNRISE','#895235')
 }
 function hotelHall(foyer,tall,h,front){
   const m=foyer,finish=tall?0x356666:0x724332;
   const canopyH=h-.438;
   medallion(m,0,2.429,4.157,finish);
   medallion(m,0,2.429,4.48,0xd1ab73);
   entryMat(m,0,front-1.926,6.648,2.186,tall?'SEA GLASS':'STONE GARDEN',tall?'#215654':'#71412d');
   // Two layered soffit returns frame the central pendants.
   cove(m,0,4.005,13.561,18.217,canopyH);
   cove(m,0,3.697,11.826,15.689,canopyH-.124);
   for(let k of [-1,1]){
     const x=k*7.783;
     for(let j=0;j<10;j++){
       const a=j*TAU/10;
       m.panel(x+.317*cos(a),h*.446,3.719+.319*sin(a),.056,h-.816,.041,j%2?0x9b7247:0xc29963,oak,0,[0,-a,0])
     }
     // Waiting nooks flank the threshold. There is an open route past each.
     const u=5.823*k,Z=front-4.297;
     seat(m,u,Z,2.934,tall?0x618784:0xbb9074,-k*PI/2);
     bistro(m,u-1.231*k,Z-.138,.513);
     Haven.cup(m,u-1.178*k,.824,Z-.019,k>0?sea:0xb77a4a);
     Haven.book(m,u-1.352*k,.827,Z-.277,.364,.189,0x613c2f,.078);
     actionAt(m.x+u-.64*k,m.y,m.z+Z+1.162,1.507,'大堂 · 休息区',()=>seatPause(m.x+u-.223*k,m.y+1.412,m.z+Z,-1.063*k,-.125,tall?'迎宾 · 海镜':'迎宾 · 岩木'));
     garden(m,7.31*k,Z,1.044,4.041,.691,0,tall?0x816349:0x755138,timber);
     pot(m,k*5.702,Z-2.317,.586,false);
     for(let i=0;i<2;i++)pot(m,k*(13.8+i*6.147),-5.027,.548,0,i===0);
     const E=k*5.421;
     m.disc(E,.131,.686,.606,.258,0x785439,oak,18);
     m.disc(E,.296,.686,.614,.043,tall?gold:0xb49368,metal,18);
     m.disc(E,.598,.686,.374,.573,0x9a6c42,timber,16);
     m.disc(E,.957,.686,.616,.151,0xdfc89a,stone,18);
     m.bulb(E,1.351,.686,.272,.324,.272,0x486c63,plain);
     for(let j=0;j<7;j++){
       const t=TAU*j/7,X=E+.473*cos(t),z=.686+.426*sin(t),y=2.106+.317*cos(j*1.472);
       m.pole([E,1.432,.686],[X,y,z],.009,0x526836,plain,5);
       for(let a=0;a<4;a++)m.bulb(X+.061*cos(a*PI/2),y,z+.07*sin(a*PI/2),.068,.047,.083,a%2?0xffcd97:0xfaf0d1,plain);
       m.bulb(X-.119,y-.22,z-.093,.068,.172,.036,0x547246,plain,[.172,t,.44])
     }
     geomBlocked(m,E,.686,1.213,1.207,0,1.761,'table');
     const skin=tall?0xc59c67:0x9a7251;
     m.panel(k*2.784,h*.45,-3.929,.091,h-.822,.287,skin,oak);
     m.panel(k*2.721,h*.45,-3.907,.032,h-.922,.347,line,light);
     for(let j=0;j<6;j++){
       const x=3.138+j*.5;
       m.panel(k*x,canopyH-.097,4.184,.079,.184,14.243,skin,oak)
     }
     for(let side of [-1,1]){
       const X=k*6.838+side*.811;
       m.panel(X,.006,9.751,.034,.009,10.723,0xb48c57,metal)
     }
   }
 }
 function visitorRelief(m){
   const map=R8.canvasTexture(832,384,(p,W,H)=>{
     p.fillStyle='#1b4149';p.fillRect(0,0,W,H);
     const rings=typeof Province!=='undefined'?Province.rings:[],project=(x,z)=>[W*.5+x*.278,H*.5+(z+518)*.197];
     p.strokeStyle='#375c61';p.lineWidth=1;
     for(let i=0;i<23;i++){
       p.beginPath();p.moveTo(i*38,0);p.lineTo(i*38,H);p.stroke();
       p.beginPath();p.moveTo(0,i*38);p.lineTo(W,i*38);p.stroke()
     }
     for(let r of rings){
       p.beginPath();
       for(let [i,q] of r.entries()){
          const [x,z]=project(q[0],q[1]);if(i===0)p.moveTo(x,z);else p.lineTo(x,z)
       }
       p.closePath();
       for(let [w,col] of [[12,'#285659'],[6,'#46716e'],[2,'#f4c897']]){
         p.strokeStyle=col;p.lineWidth=w;p.stroke()
       }
       p.fillStyle='#77896a';p.fill()
     }
     const path=[[-255,-308],[-52,-317],[355,-578]];
     p.setLineDash([6,5]);p.strokeStyle='#f7dab0';p.lineWidth=3;p.beginPath();
     for(let v of path)p.lineTo(...project(...v));p.stroke();p.setLineDash([]);
     for(let [j,[x,z]] of path.entries()){
       const [a,b]=project(x,z);
       p.beginPath();p.fillStyle='#f7ce8e';p.arc(a,b,7.1,0,TAU);p.fill();
       const u=a+(j===0?-31:j===1?17:41),v=b+(j===1?59:-59);
       p.strokeStyle='#ffe4a5';p.lineWidth=1.7;p.beginPath();p.moveTo(a,b);p.lineTo(u,v);p.stroke();
       p.fillStyle='#193d43';p.fillRect(u-48,v-17,96,31);
       p.fillStyle='#f8e6c3';p.textAlign='center';p.font='16px "PingFang SC",sans-serif';
       p.fillText(['岩木温泉','中央港','海镜酒店'][j],u,v+4)
     }
     p.textAlign='left';p.fillStyle='#f7e2b6';p.font='bold 24px Georgia,serif';p.fillText('TWIN BERRY',24,39);
     p.font='17px "PingFang SC",sans-serif';p.fillText('双莓岛 · 度假区导览',24,65);
     p.font='bold 17px Georgia,serif';p.fillText('N',W-49,35);
     p.fillRect(W-44,42,2,34)
   },'双莓岛 · 导游图');
   R8.printOn(m.node,map,-.463,2.58,-7.716,9.439,4.017)
 }


 function grocery(){
   const m=lot('鲜市 · 采光长棚',68,-452),a=detail(m,'当季水果',70),cold=detail(m,'冷藏与日用品',56),oven=detail(m,'日出面包房',59);
   deck(m,7.759,-.218,61.51,37.742,0,0xdec5a2);
   cabinShell(m,0,-1.31,40.23,30.7,5.627,0,5.772,0x46524a,glass);
   // Five glazed sawtooth roof lanterns, retained on the distant silhouette.
   for(let j=0;j<5;j++){
    let x=-21.18+8.481*j,lo=5.633,hi=8.541;
    m.face([x,lo,-17.823],[x,lo,16.16],[x+8.48,hi,16.16],[x+8.48,hi,-17.823],0xb8915e,oak);
    m.face([x+8.48,hi,-17.826],[x+8.48,hi,16.153],[x+8.48,lo,16.153],[x+8.48,lo,-17.826],0xb2d8dc,tint);
    geomBlocked(m,x+4.236,-.832,8.485,34.011,lo-.129,hi-lo+.232,'roof');
    for(let k of [-17.731,15.661]){
     m.face([x,lo,k],[x+8.482,hi,k],[x+8.482,lo,k],[x,lo,k],0xb9a980,plain);
     m.pole([x,lo+.05,k],[x+8.47,hi+.05,k],.135,0x364948,metal,8)
    }
    for(let i=0;i<8;i++){
      let z=-17.45+i*4.68;
      m.pole([x,lo-.116,z],[x+8.468,hi-.116,z],.121,0x865f40,timber,8);
      m.pole([x+8.468,lo,z],[x+8.468,hi,z],.073,0x425a4d,metal,8)
    }
    m.pole([x,lo,-17.733],[x,lo,15.767],.135,0x423830,metal,8);
    for(let z of [-10.821,1.822,9.148]){
     m.pole([x+3.712,5.226,z-2.703],[x+3.712,7.326,z-2.703],.022,copper,metal,6);
     m.pole([x+3.712,5.226,z+2.703],[x+3.712,7.326,z+2.703],.022,copper,metal,6);
     lineLamp(m,x+3.712,5.228,z,.129,5.742);
    }
   }
   canopy(m,.168,15.204,4.713,43.19,4.876,.49,chalk,0xc59866);
   for(let i of [-16.61,-8.31,8.31,16.61]){
     post(m,i,14.626,4.762,.166,0x694931,timber);
     garden(m,i,14.894,4.897,.854,.563)
   }
   brand(m,0,4.167,16.993,'鲜 市 超 市','GROCER    /    MARKET',6.987,'#284c42');
   brand(m,0,3.318,-4.705,'自 助 结 账','CHECKOUT',3.661,'#22443b');
   m.pole([-1.236,3.581,-4.739],[-1.236,6.46,-4.739],.017,ink,metal);
   m.pole([1.236,3.581,-4.739],[1.236,6.46,-4.739],.017,ink,metal);
   reception(m,0,-.59,5.482,'鲜市结账','MARKET  /  01',0x3b6557,0xeadbba);
   let names=['园圃鲜蔬','当日海味','冷藏乳品','岛上日用'];
   for(let k of [-1,1]){
    let X=10.812*k;
    for(let i of [-1,1])counterProps(a,X+2.931*i,6.129,k===1?0:3);
    for(let z of [1.736,-2.977,-7.722])provisions(cold,X,z,10.866,z>1?1:z< -5?2:3);
    for(let i=0;i<2;i++){
      const u=k*(5.03+9.418*i);
      provisions(cold,u,-15.26,8.67,i+3,true);
      brand(cold,u,3.433,-15.125,names[i+(k===1?2:0)],'TWIN BERRY    /    FRESH',3.149,'#47816d')
    }
    for(let j of [0,1]){
      let u=k*(5.214+j*10.794);
      drop(a,u,5.301,5.436,2.192,.306)
    }
    const x=k*6.157;
    kiosk(a,x,9.13,k===1?'自助结账':'会员中心');
    actionAt(m.x+x,m.y,m.z+9.921,2.01,'鲜市 · 自助结账',()=>service('market'))
   }
   // Bread racks face the entrance. Ovens and trays are individually modelled.
   cabinShell(m,27.92,.819,14.725,22.63,5.068,27.018,3.851,0x864b2d,glass);
   canopy(m,27.791,.917,5.131,16.609,26.271,.496,bone,0x9b7248);
   brand(m,27.75,4.376,12.61,'日出面包房','SUNRISE    /    BAKEHOUSE',4.69,'#8c4628');
   reception(m,27,-.626,5.297,'日出烘焙','FRESH  BAKED',tea,0xf4c38b);
   wall(m,27.947,-8.76,12.226,1.377,3.98,0x8e603b,timber,0,'shelf');
   for(let n=0;n<4;n++){
    let X=23.684+2.887*n;
    for(let j=0;j<4;j++){
      const Y=.565+j*.761;
      m.panel(X,Y,-8.048,2.654,.631,.257,0x915c3d,timber);
      m.panel(X,Y,-7.91,2.549,.522,.042,0x513725,plain);
      lineLamp(oven,X,Y+.21,-7.877,2.433,.045);
      oven.panel(X,Y-.181,-7.688,2.373,.046,.504,copper,metal,.021);
      for(let i=0;i<5;i++){
        const U=X-.901+i*.452;
        oven.bulb(U,Y-.095,-7.644,.186,.081,.101,[0xc67736,0xe69743,0xb97948][(j+n)%3],plain,[0,.156,0]);
        for(let t of [-1,1])oven.panel(U+t*.051,Y-.031,-7.617,.01,.01,.101,0xffdea7,plain,0,[.0,-.4,.0])
      }
    }
   }
   for(let i of [-1,1])drop(oven,27+i*1.561,-.656,5.14,2.141,.232);
   for(let i=0;i<2;i++){
     const X=23.72+8.48*i;
     bistro(oven,X,6.679,.616);
     chair(oven,X-.981,6.679,PI/2);chair(oven,X+.981,6.679,-PI/2);
     Haven.plate(oven,X,.826,6.68,0xf8ebcd);
     oven.bulb(X,.901,6.69,.086,.064,.051,0xb87136,plain);
     actionAt(m.x+X,m.y,m.z+7.221,1.491,'坐下来吃面包',()=>seatPause(m.x+X-.981,m.y+1.291,m.z+6.679,PI/2,-.251,'日出面包房'))
   }
   marketHall(a);pastryBay(oven);
   m.end();a.end();cold.end();oven.end();
   register('market','鲜市超市',68,-450,'沿过道挑选食材与生活用品，在收银台结账。');
   register('bakery','日出面包房',95,-450,'在超市旁的烘焙坊买一份点心。')
 }



 // Local floor inlays keep the centre aisle level. They are made from
 // annular bands and metal strips, with a dark reveal at the perimeter.
 function floorBand(m,x,z,a,b,c,mat=metal,y=.009){
   const N=56,pt=(t,r)=>[x+cos(t*TAU/N)*r,y,z+sin(t*TAU/N)*r];
   for(let i=0;i<N;i++)m.face(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),c,mat)
 }
 function medallion(m,x,z,r,col=ink){
   for(let [a,b,t,mat] of [[1,1.017,gold,metal],[.936,.995,col,stone],[.916,.933,gold,metal],[.871,.884,copper,metal]])floorBand(m,x,z,r*a,r*b,t,mat);
   for(let i=0;i<32;i++){
     const t=i*PI/16;
     const p=(a,b)=>[x+r*(cos(t)*a+sin(t)*b),.013,z+r*(sin(t)*a-cos(t)*b)];
     m.face(p(.957,-.018),p(i%4?.946:.872,0),p(.957,.018),p(.979,0),gold,metal)
   }
 }
 const mats9=new Map();
 function entryMat(m,x,z,w,d,title,base='#31544d',y=.017){
   const id=title+base;
   if(!mats9.has(id))mats9.set(id,R8.canvasTexture(704,256,(c,W,H)=>{
     c.fillStyle=base;c.fillRect(0,0,W,H);c.strokeStyle='#dfc08b';
     for(let pad of [10,17,35]){
       c.lineWidth=pad===17?4:2;c.strokeRect(pad,pad,W-2*pad,H-2*pad)
     }
     c.lineWidth=2;
     for(let i=0;i<28;i++){
       const a=33+23.56*i;
       for(let b of [26,230]){
         c.beginPath();c.moveTo(a-10,b);c.lineTo(a,b+5);c.lineTo(a+10,b);c.lineTo(a,b-5);c.closePath();c.stroke()
       }
     }
     for(let s of [-1,1])for(let j=0;j<8;j++){
       const u=s*246+352;
       c.save();c.translate(u,128);c.rotate(j*PI*.25);
       c.beginPath();c.ellipse(0,27,12,25,0,0,TAU);c.stroke();c.restore()
     }
     c.fillStyle='#efdbad';c.font='bold 47px Georgia, serif';c.textAlign='center';c.fillText(title,352,143,348);
     for(let j=0;j<256;j+=2){
       c.fillStyle='rgba(38,19,8,.145)';c.fillRect(0,j,704,1)
     }
   },title+' · 门垫'));
   R8.printOn(m.node,mats9.get(id),x,y,z,w,d,0,false,-PI/2)
 }
 function belt(m,x,z,d,count=4){
   for(let i=0;i<count;i++){
     const a=z+d*i/(count-1);
     m.disc(x,.044,a,.177,.074,copper,metal,12);
     post(m,x,a,1.093,.036,0xbb995e,metal,0,false);
     m.bulb(x,1.091,a,.062,.063,.064,gold,metal);
     if(i){
       const start=a-d/(count-1);
       m.pipe([[x,1.037,start],[x,.891,(start+a)/2],[x,1.037,a]],.032,0x3d6767,cloth,5,11)
     }
   }
   geomBlocked(m,x,z+d*.5,.119,d+.117,0,1.139,'rail')
 }
 function bankHall(m){
   medallion(m,0,-.419,5.321,0x21464a);
   medallion(m,0,0,13.412,0x6d6450);
   floorBand(m,0,0,12.921,13.047,0xd8b889,stone);
   entryMat(m,0,11.623,6.371,2.163,'HARBOR');
   for(let k of [-1,1]){
     belt(m,k*2.342,2.74,5.439);
     const x=k*5.886;
     kiosk(m,k*3.41,8.141,k<0?'咨询引导':'选取业务',sea);
     actionAt(m.x+k*3.421,m.y,m.z+9.487,1.389,'银行 · 业务引导',()=>service('bank'));
     seat(m,x,5.552,2.583,0xbead93);
     bistro(m,k*5.807,7.214,.624);
     Haven.cup(m,k*5.911,.825,7.318,sea);
     seat(m,k*8.093,8.779,2.499,0x537368,-k*PI*.5);
     actionAt(m.x+k*6.751,m.y,m.z+8.112,1.552,'银行 · 候客区',()=>seatPause(m.x+k*6.176,m.y+1.377,m.z+5.856,-2.294*k,-.146,'海湾银行 · 候客区'));
     const X=k*9.318;
     wall(m,X,-4.096,4.845,1.183,1.032,0xb09163,oak,0,'counter');
     m.panel(X,1.063,-4.096,4.942,.104,1.264,0xc4baa5,stone,.039);
     for(let side of [-1,1]){
       const u=X+side*1.142;
       m.panel(u,1.873,-4.96,2.182,1.952,.063,0x9abbb9,tint);
       m.panel(u+side*1.121,1.814,-4.96,.062,1.994,.126,iron,metal);
       monitor(m,u,-4.065,1.117);
       m.pole([u,2.791,-4.966],[u,7.57,-4.966],.015,copper,metal,5)
     }
     brand(m,X,2.797,-4.833,k>0?'账户服务':'自助服务',k>0?'ACCOUNT SERVICES':'SELF SERVICE',2.991,'#173e3b');
     actionAt(m.x+X,m.y,m.z-2.755,2.536,'银行 · 账户服务',()=>service('bank'));
     const U=k*3.83;
     m.panel(U,1.027,-1.388,.283,2.047,.287,0x70543b,oak);
     m.panel(U,1.521,-1.371,1.114,1.297,.119,0x806544,metal,.035);
     for(let j=0;j<3;j++)sign(m,U,1.924-j*.39,-1.3,['海湾银行','自助存取','账户服务'][j],null,1.017,0,j===0?'#204642':'#775734');
     geomBlocked(m,U,-1.388,1.166,.376,.08,2.248,'sign')
   }
 }
 function roadPoster(m,x,y,z,w,title,sub,a=0,bg='#2c5958'){
   const key=title+'@'+sub;
   if(!labelCache.has(key))labelCache.set(key,R8.canvasTexture(396,512,(q,W,H)=>{
      const tint=q.createLinearGradient(0,0,0,H);
      tint.addColorStop(0,bg);tint.addColorStop(.78,'#db9062');tint.addColorStop(1,'#f9d886');
      q.fillStyle=tint;q.fillRect(0,0,W,H);q.fillStyle='#fde7ab';
      q.beginPath();q.arc(277,193,61,0,TAU);q.fill();
      for(let n=0;n<5;n++){
        q.fillStyle=['#b56d4d','#926657','#485e58','#285c53','#193d3b'][n];
        q.beginPath();q.moveTo(0,H);
        for(let i=0;i<=W;i+=4)q.lineTo(i,221+n*43+32*sin(i*.014+n*1.223)+17*cos(i*.033+n*2.11)+6*sin(i*.061+n*2));
        q.lineTo(W,H);q.closePath();q.fill()
      }
      q.fillStyle='#ffe5c3';q.textAlign='center';
      q.font='600 39px "PingFang SC",sans-serif';q.fillText(title,W/2,72,W*.87);
      q.font='600 18px Georgia,serif';q.fillText(sub,W/2,109,W*.861);
      q.font='17px Georgia,serif';q.fillText('T W I N   ·   B E R R Y',W/2,H-39);
      q.strokeStyle='#f2c994';q.lineWidth=2;q.strokeRect(12,12,W-24,H-24)
   },key));
   m.panel(x,y,z,w+.122,w*512/396+.141,.122,copper,metal,.019,[0,a,0]);
   R8.printOn(m.node,labelCache.get(key),x+sin(a)*.069,y,z+cos(a)*.069,w,w*512/396,a)
 }
 function mallInterior(m,groundShop,mezz,top){
   const matBg=0x9f7752;
   medallion(m,0,.043,5.141,0x43645e);
   medallion(m,0,.043,5.593,0x735543);
   entryMat(m,0,17.632,7.318,2.147,'TIDAL');
   for(let k of [-1,1]){
     // Garden lounges at the foot of the stairs, clear of the central path.
     const x=7.059*k;
     seat(groundShop,x,5.614,3.761,0xe4bf8a,PI);
     seat(groundShop,x+1.928*k,3.682,2.42,0x296060,-k*PI/2);
     bistro(groundShop,x,3.875,.667);
     Haven.cup(groundShop,x,.829,3.871,sea);
     garden(groundShop,x,6.57,4.426,.946,.687,0,0x886340,oak);
     pot(groundShop,k*8.672,7.538,.553);
     actionAt(m.x+x,m.y,m.z+4.922,1.458,'商场 · 中庭休息',()=>seatPause(m.x+x,m.y+1.343,m.z+5.383,-.554*k,.069,'潮汐商场 · 中庭'));
     const q=k*7.067;
     groundShop.disc(q,.206,-4.781,1.894,.419,0x785337,oak,32);
     groundShop.disc(q,.431,-4.781,1.942,.093,0xd1b685,stone,36);
     groundShop.disc(q,.491,-4.781,1.664,.037,0x463422,basalt,32);
     pot(groundShop,q,-4.781,1.119,.453,false);
     for(let i=0;i<10;i++)fernSites.push([m.x+q+1.23*cos(i*PI/5),m.y+.471,m.z-4.781+1.23*sin(i*PI/5),1.2,i*.673,i%4]);
     geomBlocked(m,q,-4.781,3.727,3.691,0,.683,'planter');
     for(let [j,g] of [groundShop,mezz,top].entries()){
       // Folded timber pilasters and floor directories break up the long
       // service wall behind the vertical circulation core.
       const Z=-21.312;
       g.panel(12.212*k,2.898,Z,13.217,5.763,.233,j%2?0x665644:0x435c53,oak);
       for(let t=0;t<15;t++)g.panel((5.889+t*.221)*k,2.861,Z+.226,.079,5.647,.394,matBg,oak);
       for(let t=0;t<8;t++)g.panel((17.081+t*.218)*k,2.861,Z+.207,.094,5.647,.394,ash,timber);
       for(let u of [10.677,14.927])roadPoster(g,u*k,2.787,Z+.164,3.509,u>11?'双莓海岸':'假日漫游',u>11?'THE CORAL SHORE':'ISLAND COLLECTION',0,k>0?'#315766':'#43604e');
       geomBlocked(g,12.212*k,Z+.117,13.425,.521,0,5.811,'wall');
       const columns=k<0?j===1?'中庭咖啡':'潮流衣橱':'精选好物';
       brand(g,k*5.61,4.041,-18.152,(j+1)+'F  ·  '+columns,k<0?'WEST   /   GALLERIA':'EAST   /   GALLERIA',3.668,k<0?'#2b5957':'#775b41');
       for(let z of [15.832,-15.782])cove(g,k*23.561,z,17.711,6.312,j===2?5.776:5.961);
       if(j!==0){
         const Z=-9.671;
         garden(g,k*5.944,Z,4.749,1.113,.431,0,0x9a7257,oak);
         seat(g,k*6.448,Z-1.206,3.548,0xd7be94,PI);
         pot(g,k*9.332,Z-.135,.594)
       }
     }
   }
   // Three continuous edge bands line the gallery, with real cuts at stairs.
   for(let [x,z,w,d,y] of [
     [0,-8.864,29.29,.203,6.4],[0,9.806,29.292,.21,6.4],[-14.615,.494,.21,18.782,6.4],[14.617,.494,.21,18.78,6.4],
     [3.721,-8.831,27.444,.203,12.8],[3.721,9.81,27.448,.203,12.8],[-9.954,.495,.203,18.842,12.8],[17.454,.495,.203,18.814,12.8]
   ]){
     m.panel(x,y-.253,z,w,.456,d,0x8e6749,oak);
     m.panel(x,y-.422,z,w+.04,.056,d+.04,ivory,light);
     m.panel(x,y-.092,z,w+.038,.042,d+.038,gold,metal)
   }
   // Three-dimensional ceiling coffers surrounding the transparent skylight.
   for(let j=0;j<4;j++){
     let y=6.401+j*1.813;
     m.hoop(0,y+.311,-.148,2.719+j*.61,.027,0xb38b66,metal,'y',42)
   }
   for(let y of [6.4,12.8,19.25]){
     lineLamp(m,0,y-.572,-10.682,28.734,.131);
     lineLamp(m,0,y-.57,11.434,26.532,.118)
   }
 }


 function finance(){
   const m=lot('海湾银行 · 铜环',-101,-318),n=detail(m,'保险柜与柜面',72);
   deck(m,0,0,40.7,39.521,0,0xb6bcaa,stone);
   let at=(a,r)=>[r*sin(a),r*cos(a)];
   // A ring beam surrounds a double-height lantern and vault.
   for(let i=0;i<36;i++){
     let a=i*TAU/36,b=(i+1)*TAU/36;
     if(i!==0&&i!==35){
       let A=at(a,15.627),B=at(b,15.627);
       if(i<13||i>22)windowRun(m,A,B,7.751,0,3.917,tint,0x776348,0xb5d0ca);
       else segment(m,A,B,.292,0,7.822,0x605249,basalt,true);
       const u=at(a+.026,16.182),v=at(a+.084,17.412);
       segment(m,u,v,.118,.471,6.962,copper,metal,'post');
       if(i%3===2){
        const [x,z]=at(a+.129,16.937);
        m.panel(x,.224,z,.442,.443,.442,0x534639,basalt,.062);
        m.bulb(x,.561,z,.142,.103,.141,line,light);
        halo(m,x,.812,z,1.719,.498)
       }
     }
     if(i%3===0&&i!==0){
      let [x,z]=at(a,14.923);
      post(m,x,z,7.789,.192,copper,metal)
     }
     for(let [lo,hi,r,c,mat] of [[7.502,8.362,17.861,0xeace9b,grit],[7.329,7.439,17.437,line,light],[8.366,8.764,16.757,0x966644,metal]]){
       segment(m,at(a,r),at(b,r),.273,lo,hi-lo,c,mat)
     }
   }
   m.disc(0,7.824,0,17.839,.548,0xb59363,oak,72);
   m.disc(0,8.389,0,17.015,.533,0x73624e,metal,72);
   bodyAt(-101,-318,33,33,ground+7.475,ground+8.767,'roof');
   for(let i=0;i<4;i++){
     const r=4.389+3.192*i;
     m.hoop(0,7.52,0,r,.087,0x643f22,metal,'y',64);
     m.hoop(0,7.456,0,r-.043,.043,line,light,'y',64)
   }
   for(let i=0;i<11;i++){
     const a=i*2.3999,r=.936+sqrt(i)*.884;
     drop(n,cos(a)*r,sin(a)*r,7.495,1.591+(i%3)*.634,.113+(i%3)*.066)
   }
   // The entrance portal and brass fins leave the full five-metre aisle open.
   for(let k of [-1,1])wall(m,k*2.954,15.66,.314,.677,5.867,iron,metal);
   m.panel(0,5.626,15.937,6.347,.497,.512,0x456467,metal);
   brand(m,0,6.458,16.124,'海 湾 银 行','HARBOR    /    BANK',5.027,'#203e42');
   reception(m,0,-.619,6.844,'存 取 服 务','ISLAND BANK',0x244e4c,0xf5e7c8);
   bankHall(n);
   // Machined vault door and numbered deposit drawers.
   wall(m,0,-9.372,20.722,.956,6.83,0x243739,metal);
   m.pole([0,2.933,-8.984],[0,2.933,-8.152],2.659,0x64665d,metal,64);
   m.pole([0,2.933,-8.313],[0,2.933,-8.097],2.014,0x263f41,metal,52);
   for(let r of [2.591,2.181,1.881,.927,.344])m.hoop(0,2.933,-8.05,r,r>1?.077:.047,r===1.881?line:gold,r===1.881?light:metal,'z',58);
   for(let i=0;i<24;i++){
     let a=i*TAU/24,c=cos(a),s=sin(a);
     n.pole([2.344*c,2.933+2.344*s,-8.227],[2.344*c,2.933+2.344*s,-7.967],.089,0xb8b4a7,metal,6);
     n.pole([1.573*c,2.933+1.573*s,-8.018],[1.74*c,2.933+1.74*s,-8.018],.017,0xa77e4c,metal,7);
     if(i%4===1)n.pole([.146*c,2.933+.146*s,-7.962],[1.102*c,2.933+1.102*s,-7.962],.061,0xdab77c,metal,10)
   }
   n.pole([0,2.933,-8.156],[0,2.933,-7.824],.276,copper,metal,24);
   geomBlocked(m,0,-8.392,5.43,1.192,0,5.68,'safe');
   for(let k of [-1,1]){
     for(let i=0;i<8;i++)for(let j=0;j<7;j++){
      let x=k*(3.456+.881*i),y=.683+j*.797;
      n.panel(x,y,-8.834,.853,.773,.187,i%2?0x66665b:0x716957,metal);
      n.panel(x,y+.018,-8.727,.182,.035,.056,0xdbc49d,metal);
     }
     for(let i=0;i<2;i++){
      const X=k*(8.417+i*2.283);
      kiosk(n,X,.188,'自助存取',0x315953);
      actionAt(m.x+X,m.y,m.z+1.324,1.489,'银行 · 自助存取',()=>service('bank'),.491);
      drop(n,X,.382,7.575,4.561,.217)
     }
     pot(n,5.947*k,8.933,.54);
     seat(n,k*8.436,5.762,2.819,0x788b7f,-k*PI/2);
     bistro(n,k*7.119,5.766,.39);Haven.book(n,k*7.119,.826,5.766,.36,.228,plum,.167,.019)
   }
   m.end();n.end();
   register('bank','海湾银行',-101,-316,'在铜环大厅或自助终端管理账户。')
 }
 function visitor(){
   const m=lot('青潮广场 · 阴棚驿站',-51,-318),n=detail(m,'寄存区与集邮台',72);
   deck(m,3.861,0,54.225,28.919,0,0xd5c4a7);
   wall(m,3.783,-10.873,51.516,.328,5.797,0xd4c3a3,oak);
   for(let u of [-21.964,29.501])windowRun(m,[u,-10.691],[u,9.916],5.471,0,2.519,glass,0x926951);
   for(let u of [-18.886,-8.071,6.166,15.629,26.736]){
     for(let z of [-8.116,8.477]){
       post(m,u,z,5.677,.207,tea,timber);
       m.pole([u,3.476,z],[u-1.793,5.862,z],.122,0xa6734b,timber);
       m.pole([u,3.476,z],[u+1.793,5.862,z],.122,0xa6734b,timber);
       m.disc(u,.317,z,.347,.611,copper,metal,14)
     }
   }
   const pos=(u,v,dy)=>[u,6.454+.76*sin(u*.352)+.621*cos(.242*v)+.039*u+dy,v];
   for(let i=0;i<67;i++){
     let u=-23.32+i*.818,v=u+.818;
     for(let j=0;j<10;j++){
      const a=-12.717+2.591*j,b=a+2.591;
      m.face(pos(u,a,0),pos(u,b,0),pos(v,b,0),pos(v,a,0),0xd3c7a5,grit);
      m.face(pos(u,a,-.233),pos(v,a,-.233),pos(v,b,-.233),pos(u,b,-.233),0xb88653,oak);
      if(i%2===0)m.pole(pos(u,a,-.27),pos(u,b,-.27),.062,0x7a563c,timber,6);
      if(i%7===0)m.pole(pos(u+.333,a,-.264),pos(u+.333,b,-.264),.023,line,light,5);
      if(j===0||j===9){let k=j?b:a;
       m.face(pos(u,k,0),pos(v,k,0),pos(v,k,-.232),pos(u,k,-.232),0x4c766b,metal)
      }
     }
   }
   geomBlocked(m,3.725,0,54.793,25.81,4.93,3.989,'roof');
   const tenants=[
    [-13,'岛际接驳','SHUTTLE','#2c6261'],[0,'旅客中心','GUEST SERVICES','#2c6261'],
    [11,'行李寄存','LEFT LUGGAGE','#755233'],[21,'双莓邮局','POST OFFICE','#a44137']
   ];
   for(let [x,name,en,c] of tenants){
     brand(m,x,4.344,10.481,name,en,4.022,c);
     for(let k of [-1,1])m.pole([x+1.417*k,4.667,10.424],pos(x+1.417*k,10.424,-.041),.018,0xa7a296,metal,6);
     reception(m,x,-.562,x===0?6.682:4.764,name,en,x===21?0x83382b:x===11?tea:sea);
     for(let k of [-1,1])drop(n,x+1.471*k,-.631,5.926,2.773,.186)
   }
   // Steel luggage lockers and labelled letter boxes.
   for(let [x,w,col] of [[11,7.109,0x647e77],[21,7.623,0xa54436]]){
    const nX=x===11?8:11,nY=x===11?4:8;
    for(let i=0;i<nX;i++)for(let j=0;j<nY;j++){
      const u=x+w*((i+.5)/nX-.5),v=.21+3.183*(j+.5)/nY;
      n.panel(u,v,-7.41,w/nX-.037,3.18/nY-.036,.833,j%3===i%2?col:x===11?0x82978c:0xb86343,plain);
      n.panel(u+.14,v,-6.964,.057,.114,.039,ivory,metal);
      n.panel(u,v-.078,-6.96,.183,.013,.021,iron,plain)
    }
    geomBlocked(n,x,-7.41,w,.972,0,3.467,'cabinet')
   }
   // Large ceramic relief map and lines at the information station.
   wall(m,-.421,-7.915,10.441,.293,4.814,ink,metal);
   visitorRelief(n);
   for(let [x,name] of [[-14.112,'港湾环线'],[-17.226,'山海快线']]){
     kiosk(n,x,-6.021,name,iron);
     actionAt(m.x+x,m.y,m.z-4.681,1.623,'接驳 · 选择站点',()=>service('shuttle'))
   }
   // Luggage trolleys in a marked parking bay.
   for(let i=0;i<3;i++){
    let X=11.891+i*.91,Z=6.183;
    n.panel(X,.142,Z,.781,.083,1.088,0x765439,timber,.031);
    for(let k of [-1,1])for(let h of [-1,1]){
      let x=X+.337*k,z=Z+h*.482;
      n.pole([x,.137,z],[x,1.629,z],.029,copper,metal);
      n.bulb(x,.083,z,.044,.083,.081,iron,plain);
      n.pole([x,1.614,z],[X,1.879,Z],.029,gold,metal)
    }
    n.panel(X,.522,Z,.591,.691,.436,i===0?sea:i===1?coral:0x645943,plain,.079);
    for(let k of [-1,1])n.panel(X+.161*k,.512,Z+.223,.033,.633,.024,0xccc6ad,plain);
    geomBlocked(n,X,Z,.811,1.08,0,1.836,'shelf')
   }
   for(let x of [-17.051,-4.698,4.913,25.122])seat(n,x,5.369,2.983,0xb69c72,x<0?PI/2:-PI/2);
   for(let x of [-21.171,-7.172,6.867,16.441,28.32])pot(n,x,10.445,.533);
   for(let k of [0,1,2]){
     const x=18.542+k*1.359;
     n.panel(x,1.068,9.587,.836,2.128,.72,k===2?sea:plum,metal,.144);
     n.panel(x,1.496,9.965,.538,.076,.049,0x201e1e,plain);
     sign(n,x,1.144,9.979,k===2?'岛内':'邮筒','',.511,0,k===2?'#235755':'#873732');
     geomBlocked(n,x,9.587,.878,.775,0,2.142,'post')
   }
   actionAt(m.x+19.79,m.y,m.z+10.411,2.12,'邮局 · 投递',()=>service('post'));
   m.end();n.end();
   for(let [id,title,x,desc] of [
      ['visitor','旅客中心',-51,'在青潮广场寻找旅程与服务。'],
      ['post','双莓邮局',-30,'在红色邮筒或柜台办理邮务。'],
      ['shuttle','岛际接驳',-64,'在长棚西侧乘坐岛内接驳。'],
      ['luggage','行李寄存',-40,'在旅客中心的储物区寄存行李。']
   ])register(id,title,x,-316,desc)
 }


 // Wide metal stairs. Collision slopes cover the same extent as the treads;
 // the upper landing has a true opening instead of a slab across the stairwell.
 function flightDeck(m,x,z1,z2,width,top,h=6.4){
   let bottom=top-h,len=abs(z1-z2),sign=Math.sign(z2-z1),steps=Math.ceil(h/.169),rise=h/steps,stride=len/steps;
   recordSlope([m.x+x,m.y+bottom,m.z+z1],[m.x+x,m.y+top,m.z+z2],width);
   for(let j=0;j<steps;j++){
     let z=z1+sign*stride*(j+.5),y=bottom+(j+1)*rise;
     m.panel(x,y-rise*.51,z,width,rise*1.026,stride+.004,0x727a78,metal);
     m.panel(x,y-.031,z-sign*(stride*.5-.035),width-.157,.052,.069,0xcca464,metal);
     m.panel(x,y+.004,z,width-.394,.009,.018,0xd7ded6,plain);
     geomBlocked(m,x,z,width,stride+.019,y-.421,.357,'stair');
     for(let k of [-1,1]){
       let u=x+k*(width/2-.062);
       geomBlocked(m,u,z,.142,stride+.024,y-.674,1.742,'rail');
       if(j%4===0)m.panel(u,y+.28,z,.119,1.363,.081,iron,metal)
     }
   }
   for(let k of [-1,1]){
     let u=x+k*(width/2-.062);
     m.face([u,bottom,z1],[u,top,z2],[u,top+1.076,z2],[u,bottom+1.076,z1],0xbae1dc,glass);
     m.face([u,bottom-.497,z1],[u,top-.497,z2],[u,top+.066,z2],[u,bottom+.066,z1],0x2d5261,metal);
     for(let [y,r,c,mat] of [[0,.074,copper,metal],[.04,.023,line,light],[1.064,.057,iron,metal]])
       m.pole([u,bottom+y,z1],[u,top+y,z2],r,c,mat)
   }
   m.face([x-width*.5,bottom-.497,z1],[x+width*.5,bottom-.497,z1],[x+width*.5,top-.497,z2],[x-width*.5,top-.497,z2],0x55554e,metal)
 }

 // Garment panels bend around the shoulders and pick up a few vertical
 // folds below the chest. Each seam shares its hanger's local transform.
 function shirt(m,x,z,angle,tint,style=0,stand=false){
   const c=cos(angle),s=sin(angle);
   const pt=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
   const spindle=(a,b,r,col=0xa87544,mat=oak)=>m.pole(pt(...a),pt(...b),r,col,mat,6);
   const face=(a,b,d,e,color=tint)=>m.face(pt(...a),pt(...b),pt(...d),pt(...e),color,cloth);
   const long=style===2,hem=long?.553:.879;
   const wide=long?.423:.307,contrast=style===1?ivory:style===2?gold:0xe5c189;
   if(!stand){
    const hook=[[0,1.912,0],[0,2.026,0],[-.059,2.108,0],[-.051,2.189,0],[.014,2.223,0],[.078,2.19,0],[.076,2.14,0]];
    m.pipe(hook.map(p=>pt(...p)),.01,0x947152,metal,5,10);
    for(let k of [-1,1])spindle([0,1.944,0],[.287*k,1.791,0],.029);
    spindle([-.282,1.797,0],[.282,1.797,0],.021)
   }
   const levels=[
     [hem,wide,.114],[hem+.029,wide+.008,.112],[1.157,long?.236:.291,.103],
     [1.491,.283,.113],[1.671,.301,.118],[1.789,.302,.109],[1.841,.193,.103],
     [1.869,.143,.107],[1.927,.133,.106]
   ],N=stand?18:12;
   function ring(level,i){
     const [y,rx,rz]=levels[level],a=i*TAU/N;
     const crease=(.007+.009*(1.931-y))*sin(a*5+z*.378+y);
     const v=sin(a),shift=level>=5?(.031*max(0,v)):0;
     return [(rx+crease)*cos(a),y+(.013*sin(a*4)-.012*cos(a))*(1.919-y)-shift,(rz+crease)*v]
   }
   for(let j=0;j<levels.length-1;j++)for(let i=0;i<N;i++){
     const C=j===0&&style===1||j===7?contrast:tint;
     face(ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1),C)
   }
   for(let k of [-1,1]){
     // Each sleeve curves out and away from the torso, with a separate cuff.
     const bands=[[.239,1.739,.057],[.339,1.697,.111],[.439,1.521,.119],[.446,1.494,.113]];
     const part=(j,i)=>{
       const [dx,y,r]=bands[j],a=i*TAU/8;
       return [k*(dx+cos(a)*r*.832),y+.533*r*cos(a),sin(a)*r*.758]
     };
     for(let j=0;j<3;j++)for(let i=0;i<8;i++)face(part(j,i),part(j+1,i),part(j+1,i+1),part(j,i+1),j===2?contrast:tint);
     face([k*.014,1.841,.122],[k*.139,1.837,.066],[k*.188,1.777,.108],[k*.077,1.703,.139],contrast);
     if(long)spindle([.263*k,1.296,.039],[.009*k,1.273,.111],.017,contrast,cloth)
   }
   if(style!==2){
     spindle([0,1.817,.128],[0,.908,.127],.009,contrast,cloth);
     if(stand){
       for(let i=0;i<6;i++)m.bulb(...pt(0,1.687-i*.13,.141),.015,.015,.015,bone,metal);
       face([.088,1.586,.115],[.213,1.586,.095],[.199,1.437,.089],[.101,1.413,.107],contrast)
     }
   }
   if(!stand)return;
   m.disc(x,.082,z,.507,.162,tea,timber,22);
   m.disc(x,.179,z,.492,.033,gold,metal,22);
   m.disc(x,.657,z,.044,1.119,copper,metal,10);
   m.disc(x,1.992,z,.102,.173,0xccac7d,oak,14);
   m.disc(x,2.097,z,.121,.083,gold,metal,14);
   if(!long)for(let k of [-1,1]){
     const q=pt(k*.141,.684,0);
     m.panel(...q,.281,.604,.192,ink,cloth,.058,[0,angle,k*.036])
   }
   geomBlocked(m,x,z,1.031,1.013,.03,2.146,'display')
 }
 function garmentStand(m,U,z,v,hues){
   for(let i=0;i<7;i++){
      const u=U-.914+.303*i;
      shirt(m,u,z+2.251,v*1.061,hues[(i+(v>0?2:0))%6],i%3)
   }
   shirt(m,U-v*1.239,z+3.722,-.238*v,v===1?0x317869:0xc47857,v>0?1:2,true);
   geomBlocked(m,U,z+2.251,2.536,1.119,0,2.218,'shelf')
 }


 function boutique(m,x,z,num){
   const hues=[0xc06b52,0x456773,0xb7914f,0x436a5e,0x835451,0x586692];
   const [title,en,bg]=[
    ['海 风 衣 橱','COASTAL   /   WEAR','#8a4d39'],
    ['浪 花 体 育','TIDELINE  SPORT','#275b6d'],
    ['海 岛 手 信','CRAFTED ON THE ISLAND','#845938'],
    ['旅 行 装 备','JOURNEY SUPPLIES','#325447'],
    ['海 岸 家 居','LIVING  /  STUDIO','#694c48'],
    ['光 影 数 码','CAMERA  /  TECH','#304d62']
   ][num%6],paint=hues[num%6];
   wall(m,x,z-5.323,13.136,.298,4.418,paint,plain);
   for(let k of [-1,1]){
    wall(m,x+k*6.532,z-.051,.164,10.791,4.41,bone,grit);
    const side=x+k*4.561;
    windowRun(m,[side-1.811,z+5.154],[side+1.811,z+5.154],3.873,0,2.663,glass,0xb0a18d)
   }
   m.panel(x,4.248,z+5.119,13.056,.846,.33,paint,metal);
   brand(m,x,4.331,z+5.349,title,en,4.727,bg);
   for(let dx of [-4.789,-1.454,1.454,4.789])lineLamp(m,x+dx,4.882,z,.084,7.143);
   deck(m,x,z,13.044,10.487,.026,0xb08b62,oak,.05);
   m.panel(x,.532,z-.472,4.296,1.064,1.459,0xc19c72,oak,.084);
   m.panel(x,1.117,z-.472,4.368,.083,1.487,ivory,stone,.038);
   geomBlocked(m,x,z-.472,4.414,1.538,.01,1.118,'counter');
   for(let v of [-1,1]){
    let u=x+v*3.411;
    m.panel(u,2.013,z-4.839,5.336,4.005,.311,0x936746,oak);
    for(let j=0;j<4;j++){
      let Y=.788+j*.813;
      m.panel(u,Y,z-4.272,5.193,.101,.886,0xceae79,oak);
      lineLamp(m,u,Y-.072,z-4.218,4.983,.033);
      for(let i=0;i<6;i++){
        const X=u+(i-2.5)*.845;
        const c=hues[(i+j+num)%6];
        if(num%3===0){
          m.panel(X,Y+.187,z-4.129,.612,.154,.482,c,cloth);
          m.panel(X,Y+.342,z-4.126,.605,.129,.479,0xb99572,cloth);
          m.panel(X,Y+.483,z-4.113,.583,.12,.477,chalk,cloth)
        }else if(num%3===1){
          m.panel(X,Y+.354,z-4.086,.411,.58,.427,c,plain,.046);
          m.panel(X,Y+.358,z-3.866,.06,.539,.014,bone,metal);
          m.panel(X,Y+.661,z-4.086,.254,.044,.094,tea,metal)
        }else{
          m.disc(X,Y+.203,z-4.142,.179,.313,c,plain,16);
          m.disc(X,Y+.411,z-4.142,.092,.115,0x8e734b,metal,12)
        }
      }
    }
    geomBlocked(m,u,z-4.401,5.359,1.207,0,4.189,'shelf');
    if(num%3===0){
      const U=x+v*4.321;
      m.pole([U-1.229,.06,z+2.251],[U-1.229,2.168,z+2.251],.024,copper,metal);
      m.pole([U+1.229,.06,z+2.251],[U+1.229,2.168,z+2.251],.024,copper,metal);
      m.pole([U-1.229,2.177,z+2.251],[U+1.229,2.177,z+2.251],.028,copper,metal);
      garmentStand(m,U,z,v,hues)
    }else{
     seat(m,x+v*4.712,z+2.151,2.652,0xd5c29d,-v*PI/2)
    }
   }
   for(let k=-2;k<=2;k++){
    const col=hues[(k+num+6)%6],u=x+k*.786;
    if(num%6===5){
     m.panel(u,1.366,z-.411,.367,.278,.232,iron,plain,.037);
     m.pole([u,1.363,z-.321],[u,1.363,z-.11],.117,0x887f74,metal,18);
     m.pole([u,1.363,z-.142],[u,1.363,z-.083],.084,ink,glass,18)
    }else{
     m.panel(u,1.354,z-.413,.527,.376,.342,col,plain,.042);
     m.panel(u,1.354,z-.238,.027,.371,.017,line,light)
    }
   }
   const category=['wear','sport','gift','supply','mall','tech'][num%6];
   actionAt(m.x+x,m.y,m.z+z+.822,3.416,title+' · 浏览选品',()=>Life9.open('store',{id:'mall',category}))
 }
 function emporium(){
   const m=lot('潮汐商场 · 玻璃中庭',75,-318);
   const groundShop=detail(m,'商场 · 首层',68);
   const mezz=lot('商场 · 二层',75,-318,8.3,world9,79,false);
   const top=lot('商场 · 三层',75,-318,14.7,world9,82,false);
   deck(m,0,0,74.409,47.484,0,0xd4cbbd,stone);
   wall(m,0,-21.726,70.231,.437,18.917,0xbdab8c,grit);
   for(let k of [-1,1]){
     for(let y of [0,6.4,12.8]){
       windowRun(m,[k*35.103,20.374],[k*35.103,-21.772],6.383,y,3.713,tint,0x796650,0xa5c5c1);
       storefront(m,k<0?-35.023:12.942,k<0?-12.941:35.025,20.341,6.372,[],tint,0x806442,y);
       for(let f=0;f<10;f++){
         const x=k*(14.096+2.204*f),bend=cos((f-3)*.43+y*.226)*.48;
         m.panel(x,y+3.128,21.169,.163,5.827,1.797,copper,metal,.021,[0,bend,0]);
         m.panel(x,y+3.076,21.174,.039,5.246,1.802,line,light,0,[0,bend+.004,0])
       }
     }
   }
   storefront(m,-12.971,12.971,20.342,6.37,[[0,8.732]],glass,0x445858);
   windowRun(m,[-12.971,20.342],[12.971,20.342],12.404,6.366,4.33,glass,0x796953,0xdfefdd);
   for(let z of [-18.736,-7.482,6.082,17.672])for(let x of [-32.773,-11.247,11.252,32.774]){
     if(abs(x)<15&&z>-10&&z<8)continue;
     post(m,x,z,19.082,.324,0x6b6557,metal)
   }
   for(let y of [6.4,12.8]){
    const gap=y===6.4?14.668:17.461;
    // Four galleries surround the opening and its two stairs.
    for(let [x,z,w,d] of [[0,-15.291,70.016,12.843],[0,15.158,70.02,10.563],
       [(-35.02-gap)*.5,.514,35.02-gap,18.968],[(35.02+gap)*.5,.514,35.02-gap,18.968]]){
      deck(m,x,z,w,d,y,0xe7d8bf,stone,.494)
    }
    if(y===12.8){
      // The western upper-level spur gives the public a wide overlook. The east
      // stair runs opposite to the two lower flights.
      deck(m,-13.722,.547,7.544,18.969,y,0xe7d9bb,stone,.489);
      rail(m,[-9.97,-8.91],[-9.97,9.836],1.19,y,0x916649)
    }
    for(let k of [-1,1]){
      if(y===12.8&&k===1){rail(m,[17.491,-8.913],[17.491,9.813],1.194,y,gold);continue}
      if(y===6.4)rail(m,[k*14.69,-8.921],[k*14.69,9.846],1.16,y,gold)
    }
    if(y===6.4){
      rail(m,[-10.929,-8.932],[10.929,-8.932],1.162,y,gold);
      rail(m,[-14.68,9.926],[14.68,9.926],1.162,y,gold)
    }else{
      rail(m,[-9.975,-8.94],[17.433,-8.94],1.162,y,gold);
      rail(m,[-9.975,9.932],[14.514,9.932],1.162,y,gold)
    }
    for(let k of [-1,1]){
     m.panel(k*23.732,y-.206,20.864,22.823,.416,1.789,0xd5b07c,metal);
     m.panel(k*23.732,y-.217,21.775,22.732,.093,.036,0xffdf99,light)
    }
   }
   for(let k of [-1,1])flightDeck(m,k*12.606,9.641,-8.957,3.36,6.4);
   flightDeck(m,15.978,-8.938,9.967,2.789,12.8);
   // Skylight and kinetic installation above the circular concierge.
   for(let [x,z,w,d] of [[0,-16.337,72.877,14.814],[0,16.773,72.882,13.896],[-23.014,.417,26.813,18.878],[23.014,.417,26.813,18.878]]){
     m.panel(x,19.037,z,w,.771,d,0xddd0bc,grit,.097);
     geomBlocked(m,x,z,w,d,18.652,.771,'slab')
   }
   m.panel(0,19.306,.444,19.259,.068,18.7,0x9ebebf,tint);
   geomBlocked(m,0,.444,19.399,18.8,19.214,.123,'roof');
   for(let i=-4;i<=4;i++){
     m.panel(i*2.218,19.212,.457,.121,.244,19.322,iron,metal);
     m.panel(0,19.141,.457+i*2.221,19.442,.126,.107,iron,metal)
   }
   const centerpiece=group('潮汐星盘',world9,75,ground,-318),pendant=model(centerpiece,false);
   for(let j=0;j<32;j++){
     const a=j*TAU/32,r=2.66+1.71*cos(a*3.1+1.004),hh=9.73+3.716*sin(a*1.828);
     const x=cos(a)*r,z=sin(a)*r;
     pendant.pole([x,hh,z],[x,19.11,z],.009,copper,metal,4);
     pendant.bulb(x,hh,z,.187,.361,.187,j%3?line:ivory,light);
     pendant.hoop(x,hh,z,.383,.017,copper,metal,'z',16)
   }
   pendant.end();proximity.push({root:centerpiece,x:75,y:12,z:-318,d:96});
   moving.push((t)=>{centerpiece.rotation.y=.091*sin(t*.186)});
   halo(m,0,8.164,0,5.86,.381);
   canopy(m,0,22.101,5.801,25.714,6.416,.508,chalk,ash);
   for(let k of [-1,1])post(m,k*10.69,22.19,5.861,.176,copper);
   brand(m,0,8.127,20.622,'潮 汐 商 场','TIDAL GALLERIA',9.518,'#194455');
   m.panel(0,4.477,20.613,12.73,.096,.214,0xffca82,light);
   for(let k of [-1,1]){
    const x=k*10.779;
    for(let j=0;j<13;j++)m.panel(x+j*k*.149,9.53,20.747,.111,18.614,.287,j%4?0x856143:gold,metal)
   }
   // Roof terrace is reached with the same public lift.
   const roof=lot('商场 · 屋顶花园',75,-318,ground+19.423,world9,148,false);
   geomBlocked(roof,0,.39,19.567,19.12,0,1.082,'glass');
   roof.panel(0,.253,.454,19.468,.477,18.948,0x9bc4c4,tint);
   for(let k of [-1,1]){
     rail(roof,[k*36.199,-23.583],[k*36.199,23.467],1.197);
     rail(roof,[-36.163,k*23.482],[36.158,k*23.482],1.197);
     rail(roof,[k*9.838,-9.163],[k*9.838,9.83],1.187);
     rail(roof,[-9.863,k>0?9.876:-9.129],[9.863,k>0?9.876:-9.129],1.187);
     for(let z of [-14.56,0,14.56]){
       garden(roof,k*27.458,z,9.471,1.737,.43,0,0x8b623b,timber);
       seat(roof,k*27.377,z+1.667,3.272,k===1?0xe3cd94:0x9baba7);
       actionAt(75+k*27.377,roof.y,-318+z+2.922,1.482,'露台 · 坐下',()=>seatPause(75+k*27.377,roof.y+1.452,-318+z+1.819,PI,-.162,'潮汐商场 · 屋顶花园'))
     }
   }
   roof.end();
   // Continuous passage from the main doors to the lift.
   reception(groundShop,0,-.777,6.49,'商场礼宾','CONCIERGE',0x22465b,bone);
   for(let j=0;j<3;j++){
     const g=[groundShop,mezz,top][j];
     for(let k of [-1,1]){
       const x=(j===0?24.927:25.195)*k;
       for(let z of [-9.257,9.26]){
         if(j===1&&k===-1)continue;
         boutique(g,x,z,((j*3+(k===1?1:0)+(z>0?2:0))%6))
       }
       if(j!==1||k!==-1)for(let z of [-16.676,16.861])pot(g,k*18.165,z,.561);
       seat(g,k*4.17,15.444,2.797,j%2?0xc3a594:0xd2d3bc,PI);
       pot(g,k*8.829,16.641,.543);
       drop(g,k*15.392,14.426,6.32,2.716,.494)
     }
   }
   // The café's front counter occupies the western balcony.
   reception(mezz,-19,-2.551,5.453,'中庭咖啡','ATRIUM  /  COFFEE',tea,bone);
   wall(mezz,-20,-6.176,8.196,.342,4.821,0x695540,oak);
   brand(mezz,-19,2.715,-5.921,'中 庭 咖 啡','ATRIUM COFFEE',3.939,'#644634');
   for(let i=0;i<5;i++){
     let z=-11.612+i*5.713;
     for(let x of [-32.137,-27.011]){
       bistro(mezz,x,z,.683);chair(mezz,x-1.194,z,PI/2);chair(mezz,x+1.193,z,-PI/2);
       for(let k of [-1,1])Haven.cup(mezz,x+k*.27,.829,z-.057,copper);
       drop(mezz,x,z,6.318,2.729,.219);
       actionAt(75+x,8.3,-318+z+1.261,1.397,'中庭咖啡 · 看菜单',()=>service('cafe'))
     }
   }
   for(let layer of [groundShop,mezz,top,roof]){
     if(layer===roof)continue;
     elevator(layer,'mall',0,-18.463);
     for(let k of [-1,1])wall(layer,k*3.31,-18.46,2.618,.448,4.681,0x857660,metal)
   }
   const elevatorRoof=lot('商场 · 连廊电梯',75,-318,ground+19.423,world9,282);
   elevator(elevatorRoof,'mall',0,-18.463);
   wall(elevatorRoof,0,-19.916,5.866,2.616,4.108,0xb4ab9b,grit);elevatorRoof.end();
   mallInterior(m,groundShop,mezz,top);
   groundShop.end();mezz.end();top.end();m.end();
   register('mall','潮汐商场',75,-316,'中心礼宾台、三层商铺和屋顶花园，沿金属阶梯或乘电梯换层。');
   register('cafe','中庭咖啡',56,-318,'在商场二层西侧的窗前小坐。',8.3)
 }


 // Private hotel rooms. The physical front is solid glazing. The only
 // entrance is the independently locked sliding door in the gallery.
 const hotelIndex={tide:[],palm:[]};
 function roomBy(id,n){return hotelIndex[id]?.[+n-1]||null}
 function stays(room){
   if(!room||typeof Citizen==='undefined')return false;
   const h=Citizen.profile?.hotel;
   return h?.id===room.id&&+h.room===room.n&&h.until>Citizen.now()
 }
 function roomHere(x=P.x,y=P.y,z=P.z){
   if(x< -280.081||x>365.799||(x> -229.91&&x<344.221))return null;
   return hotelRooms.find(r=>y>r.y-.04&&y<r.y+r.h-.162&&abs(x-r.x)<r.w-.061&&z>r.z-7.151&&z<r.z+7.266)||null
 }
 function allowedAt(x,y,z){
   const r=roomHere(x,y,z);return !r||stays(r)
 }
 function bed(id,n){return roomBy(id,n)?.bed||null}
 function visit(id){
   const a=byKey[id];
   if(!a)return false;
   return travelTo(a.x,a.y,a.z,a.yaw,a.pitch)
 }
 function enterHotel(id,n=1){
   const room=roomBy(id,n);
   if(!stays(room)){toast('请在前台办理入住，持房卡进入对应套房。');return false}
   const p=room.arrival;
   const yaw=innerWidth/innerHeight<.94?p.mobile:p.yaw;
   if(!travelTo(p.x,p.y,p.z,yaw,p.pitch))return false;
   toast(room.label+' · 床侧可休息，窗边可调节窗帘',3.1);
   return true
 }
 function lift(id){
   const hotel=!!hotelIndex[id],title=byKey[id]?.title||'电梯',landings=lifts.filter(l=>l.id===id).sort((a,b)=>a.y-b.y);
   const destinations=landings.map((p,i)=>{
     const isGuest=hotel&&i&&i<landings.length-1;
     const label=(hotel?(i===0?'酒店大堂':isGuest?'套房层':id==='tide'?'天际酒廊':'岩木水疗'):id==='hospital'?['门诊、药房','日间病房','康复理疗'][i]:['礼宾与精品店','中庭咖啡与好物','生活与设计','屋顶花园'][i]);
     const active=abs(P.y-p.y)<1.18;
     const detail=isGuest?hotelIndex[id].filter(r=>abs(r.y-p.y)<.3).map(r=>r.code).join(' / ')+' · 仅住客可开门':active?'当前楼层':'乘电梯前往';
     return [(i+1)+'F　'+label,detail,()=>travelTo(p.x,p.y,p.z,p.yaw,p.pitch),active]
   });
   const mine=hotelIndex[id]?.find(stays);
   if(mine)destinations.unshift(['房卡　'+mine.label,'刷卡直达我的套房',()=>enterHotel(id,mine.n),true]);
   Trips.pick(title+' · 电梯','选择楼层，开门后朝前步行。',destinations)
 }
 function switchRoom(r,type){
   if(!stays(r))return;
   if(type==='light')r.lit=!r.lit;
   else r.closed=!r.closed;
   toast(type==='light'?(r.lit?'灯光已打开':'灯光已关闭'):(r.closed?'正在合拢窗帘':'正在拉开窗帘'),1.6)
 }
 function roomMenu(r){
   if(!stays(r))return;
   Trips.pick(r.label,'房卡已识别，离开客房后门锁会自动复位。',[
     ['上床休息','住宿期间恢复体力',()=>service('sleep'),true],
     [r.lit?'关闭房灯':'打开房灯','床头与天花灯槽',()=>switchRoom(r,'light')],
     [r.closed?'拉开窗帘':'合上窗帘','调节采光和隐私',()=>switchRoom(r,'drape')],
     ['沙发小憩','坐下欣赏窗外风景',()=>seatPause(r.x+r.w-3.301,r.y+1.373,r.z+2.569,-2.53,-.053,r.label)],
     ['回到前台','退房、查看房卡',()=>visit(r.id)]
   ])
 }
 function door(r,m){
   const side=r.w,finish=r.ocean?oak:timber;
   const d=group(r.label+' · 房门',m.node,0,0,-7.18),leaf=model(d,false);
   leaf.panel(0,1.43,0,1.952,2.863,.131,r.ocean?0x77533a:0x886540,finish);
   for(let k of [-1,1]){
     leaf.panel(.561,1.173,k*.117,.057,.613,.069,copper,metal,.012);
     leaf.panel(-.647,1.431,k*.069,.034,2.843,.014,gold,metal);
     leaf.panel(.635,1.431,k*.069,.034,2.843,.014,gold,metal)
   }
   leaf.end();
   for(let k of [-1,1]){
     wall(m,k*(side+.955)/2,-7.238,side-.955,.316,r.h,r.ocean?0xdbc9b5:0x8f6e4a,r.ocean?stone:oak);
     m.panel(k*1.003,1.473,-7.216,.116,2.946,.386,copper,metal);
     m.panel(k*1.011,1.371,-7.426,.031,2.671,.019,ivory,light)
   }
   wall(m,0,-7.21,2.185,.359,r.h-2.877,0x816044,finish,2.877);
   m.panel(1.767,1.764,-7.446,1.287,.389,.08,ink,metal);
   sign(m,1.767,1.769,-7.494,r.code,r.ocean?'SEA GLASS':'STONE GARDEN',1.182,PI);
   m.panel(1.361,1.293,-7.44,.214,.309,.055,0x243132,metal,.024);
   m.panel(1.361,1.294,-7.476,.139,.036,.017,line,light);
   block(m.x,m.z-7.18,1.983,.225,0,m.y,m.y+2.926,'keycard9');
   const lock=bounds[bounds.length-1];
   r.door=d;r.lock=lock;
   const inside=()=>roomHere()===r;
   actionAt(m.x,m.y,m.z-7.974,1.973,'房卡 · '+r.label,()=>{
     if(stays(r))enterHotel(r.id,r.n);else toast('请在大堂前台领取这间套房的房卡。')
   },.421,()=>!inside());
   actionAt(m.x,m.y,m.z-5.551,1.525,'套房 · 回大堂',()=>visit(r.id),.333,inside)
 }
 // A private bath with an animated water surface, brushed fittings and
 // individual stone rim. Public hot springs and the infinity pool share it.
 const bather9={value:new T.Vector4(0,-1e4,0,0)};
 const poolMat=new T.ShaderMaterial({
   uniforms:{tick:{value:0},dusk:nightMix,tex9:{value:lut},bather9},
   vertexShader:`varying vec3 wp;
    void main(){
      vec4 pt=modelMatrix*vec4(position,1.);
      wp=pt.xyz;
      gl_Position=projectionMatrix*viewMatrix*pt;
    }`,
   fragmentShader:`varying vec3 wp;
   uniform sampler2D tex9;
   uniform float tick,dusk;
   uniform vec4 bather9;
   void main(){
     vec2 st=wp.xz*.101;
     vec2 a=texture2D(tex9,st+vec2(-tick*.011,tick*.014)).rg;
     vec2 b=texture2D(tex9,(st*1.197-vec2(-tick*.021,tick*.009)).yx).bg;
     vec3 n=normalize(vec3((a.x-b.x)*.147,1.,(a.y-b.y)*.173));
     vec2 radial=wp.xz-bather9.xz;
     float distance9=length(radial);
     float height9=abs(wp.y-bather9.y);
     float ring9=bather9.w*exp(-distance9*.86-height9*3.)*sin(distance9*21.-tick*6.52);
     n.xz+=ring9*radial*.342;n=normalize(n);
     vec3 v=normalize(cameraPosition-wp);
     float f=pow(max(0.,1.-abs(dot(n,v))),3.);
     vec3 r=reflect(-v,n);
     float sparkle=pow(max(.0,dot(r,normalize(vec3(.231,.719,.362)))),172.);
     vec3 sky=mix(vec3(.583,.863,.95),vec3(.207,.145,.125),dusk);
     float depth=.5+.235*sin(13.*st.y+(a.x+b.y)*4.)+.27*sin(18.*st.x-(a.y+b.x)*3.2);
     vec3 water=mix(vec3(.012,.167,.188),vec3(.046,.421,.399),depth);
     gl_FragColor=vec4(mix(water,sky,.082+f*.793)+sparkle*vec3(1.2,.907,.749)+max(.0,ring9)*vec3(.287,.421,.461),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 });
 function waterBath(m,x,z,w,d,h=.677,color=0xe0cfad,bath=false){
   const b=bath?.101:.194,r=bath?.418:.871;
   disk(m,x,z,w,d,0,h,r,color,bath?stone:basalt);
   disk(m,x,z,w+.043,d+.043,h-.148,.143,r,chalk,grit);
   disk(m,x,z,w-.733*b,d-.733*b,h-.008,.021,r-.088,0x805f41,metal);
   disk(m,x,z,w-2*b,d-2*b,h+.012,.008,r-.109,0x157678,poolMat);
   geomBlocked(m,x,z,w,d,0,h+.013,'bath');
   if(bath){
     const u=x+w*.34,v=z-d*.5-.123;
     m.pipe([[u,.066,v],[u,h+.28,v],[u,h+.35,v+.047],[u,h+.354,v+.309],[u,h+.283,v+.329]],.026,copper,metal,8,23);
     for(let k of [-1,1])m.disc(u+k*.106,h+.061,v+.164,.041,.062,0xd2ad73,metal,12)
   }else for(let k of [-1,1]){
     let a=x+k*(w*.5-.975),u=z+d*.5;
     for(let l of [-1,1]){
       let b=a+.338*l;
       m.pipe([[b,.033,u+.261],[b,h+.714,u+.248],[b,h+.773,u+.054],[b,h+.741,u-.333],[b,h-.041,u-.356]],.037,0xb8b5a9,metal,8,20)
     }
     for(let j=0;j<3;j++)m.panel(a,.193+j*.193,u+.277,.748,.054,.184,iron,metal);
     lineLamp(m,x,h-.09,z+k*(d/2+.013),w-2*r,.044)
   }

 }

 function bathroomDetails(m,r,u,z){
   const ocean=r.ocean,right=r.w,H=r.h-.34;
   const bronze=ocean?0xb88753:0x847250;
   const tile=ocean?0xb3bbb1:0x746558;
   const front=-6.981,dark=ocean?0x415d5e:0x604322;
   const jar=(x,y,z,h=.24,c=sea)=>{
     m.disc(x,y+h*.5,z,.054,h,c,plain,9);
     m.disc(x,y+h+.027,z,.028,.064,bronze,metal,7);
     m.panel(x+.016,y+h+.064,z,.074,.018,.033,copper,metal);
     m.panel(x,y+h*.531,z+.052,.071,h*.491,.014,bone,plain)
   };
   // Stone wainscot is set off from the lime plaster. The niche is
   // recessed 23 cm into the wall, with a grazing light under the lintel.
   m.panel((right+2.397)/2,.019,-4.08,right-2.457,.033,5.779,ocean?0xc7c4b0:0xb0916f,grit);
   wall(m,u,front+.042,3.859,.126,H-.021,tile,basalt);
   for(let j=0;j<8;j++){
     const Y=.257+j*.537;
     m.panel(u,Y,front+.111,3.81,.017,.022,dark,metal)
   }
   for(let j=-3;j<=3;j++)m.panel(u+j*.537,H*.5,front+.117,.014,H-.06,.021,dark,metal);
   const niche=u+.114;
   m.panel(niche,1.937,front+.154,2.632,1.084,.091,dark,timber);
   for(let k of [-1,1]){
     m.panel(niche,1.937+k*.555,front+.302,2.841,.085,.363,ash,oak);
     m.panel(niche+1.354*k,1.937,front+.304,.124,1.037,.372,ash,oak)
   }
   lineLamp(m,niche,2.422,front+.377,2.651,.064);
   for(let j=0;j<3;j++)jar(niche-.993+j*.188,1.437,front+.311,.257+.059*j,j===0?sea:j===1?tea:0xe9d8bf);
   for(let j=0;j<3;j++){
     let X=niche+.537+j*.14;
     m.panel(X,1.501+j*.137,front+.291,.786,.137,.324,j===1?0xc7ba98:ivory,cloth,.054);
     m.panel(X,1.502+j*.137,front+.464,.698,.028,.014,0xc2ac7d,cloth)
   }
   m.panel(niche+.047,1.551,front+.322,.232,.192,.217,0xddd4bd,stone,.029);
   m.disc(niche+.064,1.681,front+.324,.046,.083,0x668264,plain,7);
   // Rain head, hand shower, mixer, pipe and wall-mounted controls.
   const A=right-.31,a=z+.09;
   wall(m,A+.153,a,.232,3.072,H-.091,tile,basalt);
   for(let j=0;j<8;j++)m.panel(A-.015,.267+j*.518,a,.031,.016,3.039,dark,metal);
   m.pole([A-.097,.991,a],[A-.097,2.955,a],.027,bronze,metal,10);
   m.pole([A-.097,2.948,a],[A-1.058,2.948,a],.033,bronze,metal,10);
   m.disc(A-1.057,2.869,a,.036,.166,bronze,metal,8);
   m.disc(A-1.057,2.771,a,.322,.064,bronze,metal,18);
   m.disc(A-1.057,2.738,a,.271,.013,0xd0d0c5,metal,18);
   for(let j=0;j<8;j++){
     const X=A-1.057+.198*cos(j*PI*.25),Z=a+.198*sin(j*PI*.25);
     m.disc(X,2.718,Z,.013,.018,ink,metal,5)
   }
   m.pole([A-.112,1.191,a-.271],[A-.112,1.191,a+.271],.066,bronze,metal,10);
   m.pipe([[A-.12,1.209,a+.167],[A-.24,.768,a+.416],[A-.393,.821,a+.717],[A-.384,1.711,a+.789]],.015,bronze,metal,6,13);
   m.pole([A-.381,1.718,a+.79],[A-.443,2.063,a+.763],.035,bronze,metal,9);
   m.pole([A-.441,2.093,a+.751],[A-.493,2.046,a+.746],.109,bronze,metal,12);
   m.pole([A-.493,2.046,a+.746],[A-.507,2.034,a+.744],.082,0xe2d8bf,metal,12);
   for(let j of [-1,1]){
     const X=A-.133;
     m.pole([X-.16,1.246,a+j*.267],[X+.162,1.246,a+j*.267],.046,bronze,metal,9)
   }
   wall(m,right-.864,-2.165,1.276,.863,.856,0x886741,timber,0,'shelf');
   m.panel(right-.864,.901,-2.165,1.358,.106,.913,0xc0b597,stone,.029);
   jar(right-1.172,.961,-2.361,.291,0x866344);
   for(let j=0;j<2;j++){
     const x=right-.593+j*.262;
     m.pole([x,1.067,-2.438],[x,1.067,-1.993],.114,0xf0e9d4,cloth,12);
     m.pole([x,1.067,-1.991],[x,1.067,-1.981],.041,0xbcb093,cloth,8)
   }
   // A slatted teak bath caddy and a linen mat at the foot of the basin.
   for(let j=0;j<5;j++)m.panel(u-.852+j*.081,.755,z,.062,.046,1.693,0x9d6e3d,oak);
   m.disc(u-.716,.846,z+.382,.074,.128,ivory,plain,10);
   m.bulb(u-.716,.937,z+.382,.022,.047,.021,0xffcb71,light);
   jar(u-.714,.778,z-.416,.256,0x88573a);
   m.panel(u,.058,z+1.612,2.262,.047,1.036,0xf0e6cf,cloth,.017);
   for(let k of [-1,1])m.panel(u+k*.951,.085,z+1.612,.036,.016,1.019,dark,cloth);
   // Honour small changes in floor size without losing the clear strip to
   // the washstand. The airier coastal suite gains a full towel cabinet.
   if(ocean){
     const shelf=5.85;
     wall(m,shelf,front+.379,1.512,.612,3.606,0x7a5237,timber,0,'shelf');
     for(let j=0;j<5;j++){
       let y=.336+j*.641;const z=front+.761;
       m.panel(shelf,y,z,1.487,.071,.517,ash,oak);
       for(let i=-1;i<=1;i++){
         let X=shelf+i*.432;
         if(j===2||j===4)jar(X,y+.037,z,.361,i===1?tea:sea);
         else m.panel(X,y+.139,z,.379,.196,.442,j?0xe1d2b5:0x718578,cloth,.066)
       }
     }
     geomBlocked(m,shelf,front+.734,1.547,.591,0,3.612,'shelf')
   }
   // Back-lit mirror with a deep timber reveal and twin sconces.
   for(let k of [-1,1]){
     m.panel(3.722+k*1.127,1.954,-6.848,.071,1.644,.082,ivory,light);
     m.panel(3.722+k*.989,1.061,-6.269,.114,.122,.192,bronze,metal,.02)
   }
   m.panel(3.716,.167,-5.862,2.077,.071,.071,bronze,metal);

   // Toilet is screened from the bedroom by the stone return.
   const tx=2.981,tz=-3.623;
   m.panel(tx-.3,.61,tz,.264,1.161,.783,0xe1e1d5,plain,.142);
   m.bulb(tx+.08,.273,tz,.483,.281,.338,0xece6d9,plain);
   m.panel(tx+.138,.521,tz,.801,.097,.682,0xf2ebd9,plain,.044);
   m.panel(tx-.137,.839,tz,.059,.101,.229,bronze,metal,.016);
   geomBlocked(m,tx,tz,1.064,.864,0,1.144,'seat');
   m.panel(2.542,1.357,tz+.843,.087,.553,.697,0x92704e,oak);
   m.panel(2.621,1.363,tz+.827,.141,.22,.369,0xece4cc,cloth,.068)
 }


 function ensuite(m,r){
   const right=r.w,u=right-2.216,z=-4.902;
   wall(m,2.332,-4.14,.158,6.046,r.h-.257,0xe2d7bf,stone);
   const entry=4.189;
   storefront(m,2.332,right,-1.108,r.h-.313,[[entry,1.702]],tint,gold);
   for(let k of [-1,1]){
     const side=entry+k*.836;
     m.panel(side,1.117,-1.017,.028,.792,.036,copper,metal)
   }
   waterBath(m,u,z,2.781,1.562,.681,r.ocean?0xf0e5d1:0xa48867,true);
   bathroomDetails(m,r,u,z);
   const sinkX=3.721,sinkZ=-6.317;
   m.panel(sinkX,.481,sinkZ,2.133,.781,1.026,ash,oak,.054);
   m.panel(sinkX,.922,sinkZ,2.177,.144,1.068,0xe8decd,stone,.046);
   m.panel(sinkX,.592,sinkZ+.513,1.841,.034,.027,gold,metal);
   m.bulb(sinkX,1.002,sinkZ,.443,.163,.313,0xeee5d4,plain);
   m.panel(sinkX,1.971,-6.986,2.306,1.741,.067,copper,metal,.034);
   m.panel(sinkX,1.974,-6.929,2.167,1.613,.061,0x7e9695,metal);
   lineLamp(m,sinkX,2.835,-6.912,2.107,.097);
   geomBlocked(m,sinkX,sinkZ,2.181,1.041,0,1.024,'shelf');
   m.pipe([[sinkX,1.026,-6.713],[sinkX,1.371,-6.713],[sinkX,1.396,-6.423],[sinkX,1.22,-6.423]],.018,copper,metal,7,13);
   for(let i=0;i<3;i++){
     let x=sinkX+.616+i*.14;
     m.disc(x,1.115,-6.531,.053,.228,i===1?sea:tea,plain,12);
     m.disc(x,1.267,-6.531,.032,.093,gold,metal,10)
   }
   // Ladder rail and folded linen.
   m.pole([right-.59,.923,-1.974],[right-.59,2.599,-1.974],.023,tea,metal,8);
   for(let i=0;i<3;i++){
     m.panel(right-.846,1.621+i*.426,-1.942,.536,.411,.055,i===0?ash:chalk,cloth,.036);
     m.pole([right-1.16,1.821+i*.426,-1.974],[right-.496,1.821+i*.426,-1.974],.019,gold,metal,8)
   }
   cove(m,(right+2.311)*.5,-4.076,right-3.174,5.411,r.h-.296);
   actionAt(m.x+u-.521,m.y,m.z+z+1.392,1.545,'客房 · 泡浴',()=>seatPause(m.x+u-.868,m.y+1.169,m.z+z,1.935,-.289,r.label+' · 泡浴'),.62,()=>stays(r))
 }



 // Original landscape studies. Different headboard panels use a shared
 // design language, while the orbit of the sun and horizon vary by room.
 function landscapePanel(m,r){
   const palettes=[
     ['#eeddb2','#cec49e','#afac7c','#7e9067','#536553','#2e4a48','#da6d46'],
     ['#f0c6ad','#d9aea7','#cb9188','#9a706a','#714e55','#352e40','#fef2bd'],
     ['#b5d2d7','#a0bbbd','#78989a','#508381','#316360','#133c43','#e5a256'],
     ['#f2ebe0','#dbcca9','#bea682','#91856f','#575d5b','#2f393f','#ca6641'],
     ['#e7e2d9','#cbc4c1','#a99ea0','#81798a','#705664','#36333e','#b94138'],
     ['#f2dcaa','#ecc093','#e29b76','#b27d5f','#7f5d4e','#443e3b','#fff4cc']
   ];
   const set=palettes[(r.n+Number(r.ocean)*3)%palettes.length];
   const pic=R8.canvasTexture(512,288,(p,w,h)=>{
     const seed=r.n*1.172+Number(r.ocean)*3.378;
     const sunX=w*(.498+.253*sin(seed)),sunY=h*(.273+.064*cos(seed*.81));
     const bg=p.createLinearGradient(0,0,0,h);
     bg.addColorStop(0,set[0]);bg.addColorStop(1,set[1]);
     p.fillStyle=bg;p.fillRect(0,0,w,h);
     p.beginPath();p.fillStyle=set[6];p.arc(sunX,sunY,46,0,TAU);p.fill();
     for(let k=0;k<5;k++){
       p.beginPath();p.moveTo(0,h);p.fillStyle=set[k+1];
       for(let x=0;x<=w;x++){
         let y=96+k*34+36*sin(x*.011+seed+.971*k)+17*cos(x*.023+k*.821)+9*sin(x*.044+k+seed);
         if(r.ocean)y+=24*cos(k*2.202+seed)-13*abs(sin(x*.0456));
         p.lineTo(x,y+2.38*sin(x*.14)+1.5*cos(x*.31+seed))
       }
       p.lineTo(w,h);p.closePath();p.fill()
     }
     if(r.ocean){
       p.globalAlpha=.537;
       for(let i=0;i<38;i++){
         p.fillStyle=set[i%5];
         p.fillRect(R8.hash(i,r.n)*w,173+R8.hash(172+i,r.n)*105,17+71*R8.hash(34+i,r.n),1+2*(i%3))
       }
     }else{
       for(let j=0;j<4;j++){
         const x=23+R8.hash(j,r.n)*63,y=h-134+R8.hash(j,12+r.n)*72;
         p.fillStyle=set[5];p.fillRect(x,y-5,3,h-y+2);
         for(let i=0;i<8;i++){
          const q=3+i*3.06;
          p.beginPath();p.moveTo(x-q,y+i*9);p.lineTo(x,y-11+i*9);p.lineTo(x+q,y+i*9);p.fill()
         }
       }
     }
     p.strokeStyle=set[5];p.lineWidth=1.64;p.globalAlpha=.9;
     for(let i=0;i<5;i++){
       const x=368+21*i,y=61+sin(i*2.371+seed)*17;
       p.beginPath();p.moveTo(x-7,y-2);p.quadraticCurveTo(x-3,y-4,x,y+3);p.quadraticCurveTo(x+4,y-3,x+11,y-3);p.stroke()
     }
     for(let i=0;i<7000;i++){p.globalAlpha=.097;p.fillStyle=i%2?'#64523c':'#fff4d7';p.fillRect(R8.hash(i,36)*w,R8.hash(i,324)*h,1.08,1.33)}
   },r.label+' · 框画');
   R8.printOn(m.node,pic,-2.42,2.85,-2.363,3.27,1.768,0,false)
 }
 function suiteFinish(m,r,accent){
   const X=-r.w;
   // Side curtains, padded writing chair, desk lamp and an open journal.
   if(r.ocean){
     for(let i of [-5.964,-.68,5.975]){
       m.panel(X+.332,2.213,i,.38,4.334,.626,0xd0b58f,cloth,.11);
       for(let n=0;n<6;n++)m.panel(X+.462,2.171,i-.249+n*.099,.233,4.331,.097,n%2?0xefe0bf:0xbca786,cloth,.042)
     }
     m.panel(X+.331,4.293,0,.392,.213,13.745,0x805938,timber);
     m.panel(X+2.516,.514,2.317,.641,.126,.707,accent,cloth,.061);
     m.panel(X+2.807,.858,2.317,.177,.692,.713,accent,cloth,.079);
     const u=X+1.371;
     m.disc(u,.952,2.881,.121,.069,0xc8b295,plain,12);
     m.disc(u,1.131,2.881,.119,.297,0x6b9990,plain,15);
     for(let i=0;i<7;i++){
       const a=i*.979,S=u+.156*cos(a),Y=1.498+.212*sin(i*1.482),Z=2.881+.257*sin(a);
       m.pole([u,1.21,2.883],[S,Y,Z],.007,0x60773c,plain,4);
       m.bulb(S,Y,Z,.032,.074,.043,0xfff6cf,plain,[.241,a,.643])
     }
     m.panel(u,1.228,1.237,.097,.721,1.176,iron,metal,.041,[0,0,.12]);
     m.panel(u+.079,1.231,1.237,.033,.641,1.092,0x324548,plain);
     m.panel(u+.109,1.141,1.237,.019,.092,.543,line,light);
     m.panel(u+.227,.947,1.322,.271,.026,.682,tea,metal);
     for(let j=0;j<6;j++)m.panel(u+.124+.033*j,.963,1.316,.017,.014,.673,0x9f8e7a,plain);
     entryMat(m,X+1.943,2.191,2.839,4.113,'SEA GLASS','#87755b');
     const X0=X+4.093,Z=4.331;
     seat(m,X0,Z,2.211,0x88a59d,PI/2);
     bistro(m,X0+1.221,Z+.223,.537);
     Haven.book(m,X0+1.272,.829,Z+.332,.431,.341,accent,.121);
     pot(m,X0-.021,Z+1.953,.631,false)
   }else{
     // A back-lit shoji alcove is fitted against the party wall. It screens
     // the light source without cutting a window through to another guest.
     const u=X+.151,Z=.933;
     m.panel(u,2.064,Z,.117,3.33,6.973,0xdcc6a0,plain);
     for(let n=-3;n<=3;n++){
       let a=Z+n*.967;
       m.panel(u+.081,2.081,a,.086,3.114,.853,n%2?0xeee0b6:0xf1cf97,cloth);
       m.panel(u+.138,2.068,a,.034,3.135,.024,tea,timber);
       if(n<3)m.panel(u+.149,2.076,a+.479,.133,3.294,.083,0x5a3825,timber);
       for(let j=-3;j<=3;j++){
        m.panel(u+.139,2.063+j*.421,a,.043,.029,.943,0x694930,oak)
       }
     }
     for(let h of [.445,3.681]){
       m.panel(u+.143,h,Z,.242,.124,7.103,0x63402b,oak);
       lineLamp(m,u+.277,h-.053,Z,.091,7.002)
     }
     m.panel(u+.416,.213,Z,.832,.467,7.311,0xa38365,oak,.024);
     geomBlocked(m,u+.416,Z,.832,7.311,0,.489,'seat');
     m.panel(-5.863,.719,3.133,1.618,.166,.629,0x745438,oak,.022);
     Haven.cup(m,-6.232,.81,3.132,0x294740);
     Haven.cup(m,-5.541,.81,3.184,0xb88759);
     m.bulb(-5.926,.994,3.167,.166,.164,.152,0x33483a,plain);
     m.hoop(-6.041,1.037,3.171,.078,.013,copper,metal,'z',12);
     m.pole([-5.832,.991,3.139],[-5.665,1.114,3.151],.037,0x364836,plain,8);
     pot(m,X+1.382,-1.464,.557);
     m.disc(X+1.317,.193,.819,.386,.388,0x8f6846,oak,18);
     m.disc(X+1.317,.596,.819,.293,.438,0xffdb9a,light,18);
     for(let i=0;i<7;i++)m.disc(X+1.317,.392+i*.066,.819,.302,.019,0x865538,oak,18);
     geomBlocked(m,X+1.317,.819,.704,.704,0,.842,'lamp')
   }
   // A pair of loose slippers and a padded bench by the foot of the bed.
   m.panel(-2.437,.178,.893,2.417,.288,.631,0x725137,oak,.052);
   m.panel(-2.437,.421,.893,2.473,.227,.677,r.ocean?0xc3a984:0x9cb1a1,cloth,.096);
   geomBlocked(m,-2.437,.893,2.477,.68,0,.539,'seat');
   for(let j=0;j<2;j++){
    let x=-4.265-j*.151;
    m.panel(x,.067,.243,.121,.052,.291,0xe2ca9f,cloth,.023);
    m.panel(x,.109,.208,.128,.076,.121,0xf7e9cc,cloth,.033)
   }
 }
 function finishBedlinen(){
   const mark=scene.children.length;
   furnishings.finish();
   // Only materials in the new suites receive these warm bedside bounces.
   const replacements=new Map();
   for(let root of scene.children.slice(mark))root.traverse(o=>{
     const mat=o.material;
     if(!mat?.isMeshPhongMaterial||!o.geometry.attributes.finishUV)return;
     if(!replacements.has(mat)){
       const cloth=mat.clone(),old=mat.onBeforeCompile;
       cloth.customProgramCacheKey=()=>'resort-woven-9';
       cloth.userData.islandLight=true;
       cloth.onBeforeCompile=(sh,...args)=>{
        old.call(cloth,sh,...args);
        sh.uniforms.linenState={value:blinds.value};sh.uniforms.linen9=nightMix;
        sh.vertexShader='varying vec3 linenPos9;\n'+sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n linenPos9=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader='varying vec3 linenPos9;uniform float linen9; uniform vec2 linenState[12];\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
          float level9=linenPos9.y;
          bool tide9=linenPos9.x>0.;
          int n=tide9?int(clamp(floor((level9-9.123)/4.79167),0.,5.)):
            6+int(clamp(floor((level9-6.881)/5.),0.,1.))*3+int(clamp(floor((linenPos9.x+280.05)/16.7),0.,2.));
          vec2 controls9=linenState[n];
          float curtains9=1.-.914*controls9.y;
          reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*curtains9*(1.-.68*linen9)+diffuseColor.rgb*vec3(1.,.74,.489)*(.079+controls9.x*(.261+linen9*.366));
          reflectedLight.directDiffuse*=curtains9*(.526-.281*linen9);`)
       };replacements.set(mat,cloth)
     }
     o.material=replacements.get(mat)
   })
 }


 function suite(id,n,x,y,z,bay){
   const ocean=id==='tide',w=ocean?10.643:8.35,h=bay;
   const floor=ocean?n+1:2+Math.floor((n-1)/3);
   const code=floor+'0'+(ocean?1:(n-1)%3+1);
   const sw=blinds.value[(ocean?0:6)+n-1];
   const accent=[sea,0xa6644f,0x506854,0xac714f,0x2f5164,0x884c4e][(n+2*Number(ocean))%6];
   const r={id,n,x,y,z,w,h,code,room:String(n),ocean,
     label:(ocean?'海镜套房 ':'岩木客舍 ')+code,
     arrival:{x:x+2.641,y,z:z+1.48,yaw:ocean?-1.397:-1.506,mobile:-1.137,pitch:-.085},
     bed:{x:x-2.42,y,z:z+2.153,yaw:0,pitch:-.16},lit:true,closed:false,sw};
   hotelIndex[id].push(r);hotelRooms.push(r);
   const shell=lot(r.label+' · 窗景',x,z,y,world9,128,false);
   const m=detail(shell,r.label+' · 室内',36);
   proximity[proximity.length-1].floor=y;
   door(r,shell);
   const L0=h-.331;
   windowRun(shell,[-w,7.229],[w,7.229],L0,0,ocean?3.67:2.772,glass,ocean?copper:tea,0xadcbc7);
   const curtain=group('窗帘与遮光系统',m.node);
   r.curtains=[-1,1].map(k=>Haven.drape(curtain,(w-.131)*k,.019,6.933,w-.084,L0-.171,0,-k));
   if(ocean)for(let side of [-1,1])for(let k of [-1,1])r.curtains.push(Haven.drape(curtain,(w-.268)*side,.019,6.834*k,6.858,L0-.179,PI/2,k));
   m.panel(0,L0-.071,6.933,w*2,.141,.384,0x7c6747,metal);
   m.panel(0,L0-.027,6.117,w*2,.077,1.729,0xb98c62,oak);
   for(let k of [-1,1])for(let j=0;j<5;j++){
     m.panel(k*(w-.522)-j*.086*k,L0-.072,0,.046,.159,13.708,0xb08d62,oak)
   }
   // Bed, woven throw, a padded headboard, a recessed art print and reading lamps.
   const cx=-2.42,cz=-1.153;
   wall(shell,cx,-2.737,5.432,.379,L0,0xf0d8ae,stone);
   shell.panel(cx,.844,-2.487,5.339,1.669,.211,ocean?0x635049:0x854b33,timber);
   shell.panel(cx,1.114,-2.349,3.412,.924,.137,accent,cloth,.064);
   shell.panel(cx,.321,cz,3.173,.594,2.616,0x674e36,timber,.056);
   shell.panel(cx,.601,cz,2.931,.334,2.384,chalk,cloth,.082);
   geomBlocked(shell,cx,cz,3.187,2.651,0,.843,'bed');
   m.panel(cx,.274,cz+1.298,3.087,.027,.057,line,light);
   m.panel(cx,2.878,-2.449,3.418,1.915,.138,0x886847,metal,.031);
   landscapePanel(m,r);
   const lightM=group('套房 · 床头照明',m.node),lam=model(lightM,false);
   r.lighting=lightM;
   lam.panel(cx,1.695,-2.369,5.16,.061,.091,line,light);
   lam.panel(cx,L0-.127,-2.191,5.138,.041,.049,line,light);
   for(let s of [-1,1]){
     lam.panel((w-1.018)*s,L0-.149,0,.07,.045,13.133,line,light);
     const u=cx+s*2.069;
     m.panel(u,.401,-1.916,.776,.652,.816,ocean?0xc4996b:0x997650,oak,.064);
     m.panel(u,.737,-1.916,.834,.095,.859,bone,stone,.021);
     m.panel(u,.469,-1.502,.664,.03,.033,copper,metal);
     m.disc(u,1.899,-1.901,.099,.271,gold,metal,12);
     m.pole([u,1.893,-1.901],[u,L0,-1.901],.011,tea,metal,6);
     lam.bulb(u,1.674,-1.901,.128,.164,.128,0xffeab2,light);
     geomBlocked(m,u,-1.916,.836,.884,0,.776,'seat');
     if(s===1)Haven.book(m,u,.789,-1.907,.381,.258,0x356665,-.163,.047);
     else{
       m.bulb(u,.909,-1.958,.106,.15,.106,0x2e5d58,plain);
       for(let j=0;j<4;j++){
        const a=TAU*j/4,X=u+.112*sin(a),Z=-1.957+.112*cos(a),Y=1.199+.092*sin(a);
        m.pole([u,.949,-1.952],[X,Y,Z],.005,fern,plain,5);
        m.bulb(X,Y,Z,.053,.049,.052,0xf6d9ae,plain)
       }
     }
   }
   lam.end();
   shifted(x,y,z,0,()=>{
     furnishings.rug(cx,.022,cz+.451,5.213,4.159,ocean?'#d0b790':'#bd985f');
     furnishings.duvet(cx,.832,cz+.259,3.064,1.913,.415,'#fff8e9');
     furnishings.shawl(cx,.906,cz+.748,3.172,.634,'#'+accent.toString(16),.357);
     for(let q of [-1,1]){
       furnishings.cube(cx+q*.731,.979,cz-.705,1.318,.299,.68,'#fcf2e1',.126,1,.23,-q*.075,.024*q);
       furnishings.cube(cx+q*.58,1.071,cz-.539,.679,.499,.256,'#c4aa87',.126,1,-.233,-.096*q,.086*q)
     }
     furnishings.shadow(cx,.009,cz,4.7,4.14)
   });
   // Walk-in dressing room and complimentary tea service behind the bed.
   const cabinet=-w+.569;
   const face=ocean?0x926c4f:0x835d3c;
   wall(m,cabinet,-4.762,.988,4.369,3.206,face,oak);
   for(let i=0;i<4;i++){
     const Z=-6.407+i*1.087;
     m.panel(cabinet+.492,1.61,Z,.052,3.202,1.022,ash,oak);
     m.panel(cabinet+.558,1.17,Z+.317,.043,.711,.043,copper,metal)
   }
   const pantry=-3.536;
   wall(m,pantry,-6.477,3.371,.981,.881,0x815338,timber);
   m.panel(pantry,.944,-6.473,3.448,.142,1.041,0xe3d5b8,stone,.031);
   m.panel(pantry,1.996,-6.829,3.434,.092,.471,ash,oak);
   lineLamp(m,pantry,1.917,-6.716,3.226,.033);
   m.panel(pantry+1.042,1.326,-6.461,.588,.682,.636,iron,metal,.071);
   m.panel(pantry+1.042,1.321,-6.125,.487,.282,.054,tea,metal);
   for(let k of [-1,1])Haven.cup(m,pantry-.541+k*.239,1.022,-6.217,k>0?sea:bone);
   ensuite(m,r);
   // Lounge open to the view. Keep both sides and the foot of the bed walkable.
   const sx=w-3.346;
   seat(m,sx,2.426,3.852,ocean?0xcdb79a:0xb4916f,0);
   seat(m,sx-2.726,4.229,1.792,accent,PI/2);
   bistro(m,sx,3.982,.807);
   Haven.cup(m,sx-.243,.827,3.876,accent);
   Haven.book(m,sx+.322,.83,4.078,.413,.277,ash,.196);
   m.panel(sx,1.932,.736,3.731,2.588,.095,tea,timber);
   m.panel(sx,1.942,.801,3.562,2.4,.046,0x344544,plain);
   geomBlocked(m,sx,.736,3.752,.173,.64,2.611);
   sign(m,sx,1.938,.838,r.label,ocean?'SEA GLASS    /    HOTEL':'STONE GARDEN   /   INN',2.577,0,ocean?'#223f46':'#554030');
   pot(m,w-.871,5.873,.55);
   pot(m,-w+.851,5.89,.591);
   if(ocean){
    m.panel(-w+1.411,.831,2.206,1.019,.169,3.814,0xb48859,oak,.027);
    for(let k of [-1,1])m.panel(-w+1.411,.414,2.206+k*1.714,.994,.861,.212,copper,metal);
    geomBlocked(m,-w+1.411,2.206,1.019,3.814,.01,.897,'counter');
    Haven.book(m,-w+1.264,.922,1.569,.454,.314,fern,.296);
    chair(m,-w+2.518,2.317,-PI/2);
    drop(m,-w+1.393,3.306,L0,1.689,.201)
   }else{
    // A low ash-wood reading alcove in the smaller hillside rooms.
    m.panel(-5.928,.273,3.761,3.033,.531,1.987,0xb48b5f,oak,.071);
    m.panel(-5.93,.571,3.758,2.781,.133,1.881,0xcbb287,cloth,.056);
    for(let k of [-1,1])m.panel(-5.929+k*.738,.683,3.823,.788,.178,.709,accent,cloth,.083);
    geomBlocked(m,-5.93,3.761,3.086,1.992,0,.744,'seat');
    drop(m,-6.678,3.182,L0,1.767,.252)
   }
   suiteFinish(m,r,accent);
   actionAt(r.arrival.x,y,r.arrival.z,2.414,'套房 · 休息与灯光',()=>roomMenu(r),.683,()=>stays(r));
   actionAt(r.bed.x,y,r.bed.z,2.371,'客房 · 休息与灯光',()=>roomMenu(r),.783,()=>stays(r));
   actionAt(x,y,z+5.913,3.761,()=>r.closed?'窗帘 · 拉开':'窗帘 · 合拢',()=>switchRoom(r,'drape'),.42,()=>stays(r));
   actionAt(x+sx,y,z+2.977,1.421,'沙发 · 休息',()=>roomMenu(r),.43,()=>stays(r));
   shell.end();m.end();
   return r
 }
 function keysAndShades(dt){
   const factor=1.-Math.exp(-7.621*dt);
   let closing=null;
   for(let r of hotelRooms){
     const mine=stays(r),distance=hypot(P.x-r.x,P.z-r.z+7.192);
     const open=mine&&distance<2.527&&abs(P.y-r.y)<1.944;
     r.door.position.x+=((open?-1.994:0)-r.door.position.x)*(1.-Math.exp(-12.297*dt));
     // The doorway straddles the room boundary. A stay can expire while
     // the character is still on the corridor side of the sliding panel.
     if(!mine&&r.lock.top<r.y+.01&&P.y<r.y+2.926&&P.y+bodyHeight>r.y+.03&&hit(r.lock,P.x,P.z,bodyRadius)){
       closing=r
     }
     r.lock.top=r.y+((mine&&r.door.position.x< -1.399)?.001:2.926);
     if(!mine){r.closed=false;r.lit=true}
     r.sw.x+=((r.lit?1:0)-r.sw.x)*factor;
     r.sw.y+=((r.closed?1:0)-r.sw.y)*factor;
     r.lighting.visible=r.sw.x>.437;
     for(let c of r.curtains)c.scale.x=.119+.898*r.sw.y
   }
   const here=closing||roomHere();
   if(here&&!stays(here)){
     visit(here.id);toast('请在前台核对房卡或续住。')
   }
 }


 // Hotels share the guest workflow. The coastal hotel has one panoramic
 // suite per level. The lodge is a low, deep-eaved timber gallery arranged
 // around its bath court, with three rooms facing the garden on each floor.
 function lobby(m,id,h){
   const tall=id==='tide',front=tall?16.091:14.813,b=tall?24.658:25.661;
   const foyer=detail(m,tall?'海镜 · 迎宾中庭':'岩木 · 围炉前厅',62);
   const bg=tall?'#15474c':'#49362d',col=tall?copper:tea;
   deck(m,0,.158,2*b+2.347,front*2+2.374,0,tall?0xd8c9b5:0xbb956e,tall?stone:oak);
   wall(m,0,-front,b*2,.378,h,tall?0xc9b292:0x826345,tall?grit:timber);
   for(let k of [-1,1])windowRun(m,[b*k,-front],[b*k,front],h,0,3.441,tint,col);
   storefront(m,-b,b,front,h,[[-18.351,3.468],[0,6.234],[18.351,3.468]],glass,col);
   for(let x of [-b,-14.451,-7.774,7.774,14.451,b]){
     for(let z of [-12.302,3.719,front-1.106]){
       post(m,x,z,h,.291,col,tall?metal:timber);
       for(let dy of [.097,.672,h-.222])m.disc(x,dy,z,.343,.171,gold,metal,19)
     }
   }
   canopy(m,0,front+3.201,h-.737,25.947,10.316,.584,tall?bone:tea,tall?ash:0x937045);
   for(let k of [-1,1]){
      const x=k*10.068;
      post(m,x,front+6.586,h-.747,.217,col,tall?metal:timber);
      post(m,x+.58*k,front+6.586,h-.747,.123,col,tall?metal:timber);
      m.panel(x+.283*k,.627,front+6.586,1.216,1.176,.783,tall?0xbba88c:0x6b6556,basalt,.101);
      halo(m,x+.31*k,1.261,front+6.626,1.644,.583)
   }
   brand(m,0,h-1.251,front+8.456,tall?'海 镜 大 酒 店':'岩 木 温 泉 旅 馆',tall?'SEA GLASS     ·     GRAND HOTEL':'STONE GARDEN     ·     ONSEN',tall?8.846:7.457,bg);
   reception(foyer,0,-.661,tall?7.521:6.321,'住店登记','CHECK IN   /   KEYS',tall?sea:tea,tall?bone:0xb59a70);
   wall(foyer,0,-4.321,9.336,.658,h-.322,tall?0xd2c3ab:0x72503c,tall?stone:timber);
   for(let k of [-1,1]){
     for(let i=0;i<10;i++){
       const x=k*(3.112+.144*i);
       foyer.panel(x,h*.482,-3.996,.061,h-.521,.251,i===0?gold:ash,i===0?metal:oak)
     }
     pot(foyer,4.91*k,-2.877,.658);
     seat(foyer,k*11.2,4.683,3.893,tall?0xdac5a3:0xb88961,-k*PI/2);
     seat(foyer,k*8.768,7.438,2.911,tall?sea:0xa75036,PI);
     bistro(foyer,k*9.068,4.972,.818);
     Haven.book(foyer,k*9.021,.829,5.114,.464,.313,blue,-.073);
     actionAt(m.x+k*10.893,m.y,m.z+6.425,1.449,'大堂 · 小憩',()=>seatPause(m.x+k*11.139,m.y+1.274,m.z+4.677,-2.269*k,-.124,tall?'海镜 · 大堂':'岩木 · 茶堂'));
     const deskX=k*18.133;
     cove(foyer,deskX,3.118,10.238,18.628,h-.333);
     for(let z of [-4.11,2.755,10.103]){
       bistro(foyer,deskX,z,.713);
       for(let j of [-1,1]){
         chair(foyer,deskX+1.234*j,z,-PI*.5*j);
         Haven.cup(foyer,deskX+.319*j,.828,z-.099,sea)
       }
       drop(foyer,deskX,z,h-.339,tall?3.383:1.942,.241)
     }
     pot(foyer,21.901*k,12.338,.819,false);
     garden(foyer,21.418*k,-10.017,3.781,1.173,.449);
     seat(foyer,k*13.546,-8.912,4.987,tall?0x30696a:0xd2b387);
     sculpture(foyer,k*16.163,-10.681,.023,1.197,tall?gold:0xbecbc3);
     for(let n=0;n<8;n++){
       const x=k*(1.879+n*.341);
       foyer.panel(x,(h-.371)*.5,-12.083,.132,h-.379,.345,col,tall?metal:timber)
     }
   }
   brand(foyer,0,tall?3.281:2.991,-3.894,tall?'海 镜':'岩 木',tall?'SEA GLASS   /   CONCIERGE':'STONE GARDEN   /   WELCOME',4.496,bg);
   sign(foyer,0,2.462,-4.674,'客房电梯  →',tall?'ROOMS    /    SKY BAR':'ROOMS    /    ONSEN',3.622,PI,bg);
   for(let k of [-1,1]){
    sign(foyer,k*4.749,2.141,-4.172,'客房电梯  →','LIFT',1.996,-k*PI/2,bg);
    sign(foyer,4.894*k,2.097,-3.746,'电梯','LIFT',1.628,0,bg)
   }
   for(let j=0;j<(tall?18:11);j++){
     const a=j*2.3952,r=1.292+sin(j*.73)*.873,len=(tall?2.149:1.157)+(tall?1.277:.428)*sin(j*.476);
     let x=r*cos(a),z=3.794+r*sin(a);
     drop(foyer,x,z,h-.343,len,.167);
     foyer.hoop(x,h-.544-len,z,.276,.011,col,metal,'z',21)
   }
   const ez=tall?-12.239:-12.412;
   wall(foyer,0,ez-1.215,4.751,2.397,h-.251,0x997450,oak);
   elevator(foyer,id,0,ez);
   hotelHall(foyer,tall,h,front);
   foyer.end()
 }
 function guestFloors(m,id){
   const ocean=id==='tide',base=ocean?7.25:5,step=ocean?(36-base)/6:5;
   const floors=ocean?6:2,w=ocean?10.643:25.05;
   for(let i=0;i<floors;i++){
     const a=base+i*step,yy=m.y+a;
     const cor=lot((ocean?'海镜':'岩木')+' · '+(i+2)+' 楼廊厅',m.x,m.z,yy,world9,84,false);
     proximity[proximity.length-1].floor=yy;
     const col=ocean?0xe2d6b7:0x987049;
     const mat=ocean?grit:oak;
     deck(m,0,-3.003,2*w+.886,21.677,a,col,mat,.344);
     wall(m,0,-13.631,w*2+.682,.354,step,ocean?0xb19c7e:0x7c4e37,ocean?grit:timber,a);
     for(let k of [-1,1]){
       const x=k*w;
       if(ocean)windowRun(m,[x,-13.61],[x,7.309],step-.327,a,3.62,tint,0x896b4a);
       else{
         wall(m,x,-3.142,.253,20.909,step,k>0?0x8a5f3d:0x815338,timber,a);
         wall(m,k*8.351,.042,.179,14.403,step,0xb89468,oak,a)
       }
       post(m,x,7.163,step,.184,ocean?copper:tea,ocean?metal:timber,a);
       const far=abs(x)-1.238;
       pot(cor,k*far,-11.96,.47);
       cor.panel(k*(far*.484+1.419),1.118,-13.377,far-2.996,1.882,.121,0xb2936a,oak);
       lineLamp(cor,k*(far*.484+1.419),2.114,-13.286,far-2.918,.071)
     }
     lineLamp(cor,0,step-.399,-9.383,w*2-.628,.127);
     cor.panel(0,.009,-10.131,w*2-.984,.017,2.328,ocean?0x746b57:0x7b8c68,cloth);
     elevator(cor,id,0,-12.412);
     wall(cor,0,-13.022,4.867,1.202,step-.361,0x967451,oak);
     cor.end();
     if(ocean){
       suite(id,i+1,m.x,yy,m.z,step);
       const d=2.638+.827*sin(1.187*i);
       disk(m,0,0,25.174+d,19.147+d,a-.327,.326,2.79,0xcbbda7,grit);
       // The upper surface and the glazing have independent collision. The
       // exterior rim remains climbable, but cannot bypass the keycard.
       geomBlocked(m,0,9.142,25.273+d,3.521,a-.332,.332,'slab');
       const edge=roundLoop(0,0,25.032+d,18.918+d,2.661);
       path(m,edge,.106,a-.326,.067,copper,metal);
       for(let k of [-1,1]){
         for(let j=0;j<6;j++){
           const u=k*(8.226+.433*j);
           m.panel(u,a+step*.492,7.566,.087,step-.342,.629,0xb08a59,metal,0,[0,k*.306,0])
         }
       }
       rail(m,[-10.934,9.447],[10.934,9.447],1.078,a,copper)
     }else{
       for(let u=-1;u<=1;u++)suite(id,3*i+2+u,m.x+u*16.7,yy,m.z,step);
       deck(m,0,9.139,52.724,3.718,a,0xaa845e,timber,.312);
       for(let x of [-25.05,-8.35,8.35,25.05]){
        post(m,x,10.369,step,.142,tea,timber,a);
        for(let r=-2;r<=2;r++)m.panel(x+r*.276,a+step*.493,10.343,.074,step-.378,.158,0x7d5034,oak)
       }
       rail(m,[-25.052,10.39],[25.052,10.39],1.069,a,tea)
     }
   }

 }
 function daybeds(m,x,z,n,access=true){
   for(let i=0;i<n;i++){
     let u=x+(i-(n-1)/2)*2.116;
     m.panel(u,.216,z,1.327,.271,2.491,0x74513a,timber,.052);
     m.panel(u,.414,z+.384,1.308,.169,1.656,0xe5d9be,cloth,.054);
     m.panel(u,.631,z-.792,1.306,.169,.924,0xe5d7bd,cloth,.062,[.462,0,0]);
     m.panel(u,.869,z-1.045,1.173,.178,.307,0x7eab9d,cloth,.07,[.251,0,0]);
     m.panel(u,.516,z+.731,1.333,.061,.507,sea,cloth,.028);
     geomBlocked(m,u,z,1.384,2.513,0,.672,'seat');
     if(access)actionAt(m.x+u,m.y,m.z+z+1.717,1.262,'日光床 · 躺下',()=>seatPause(m.x+u,m.y+.967,m.z+z-.841,PI,-.083,'日光床 · 休息'),.433)
   }
 }

 // Public pools use continuous first-person motion in their own water plane.
 // Keep the avatar return point on the dry deck, independent of input ticks.
 function enterWater(cx,y,cz,w,d,hot){
   const title=hot?'岩木温泉 · 露天风吕':'海镜 · 天际无边泳池';
   const data={kind:'pool9',title,pad:true,exit:{...P},buttons:[
     ['KeyE','上岸',()=>Trips.leave(true),'main'],
     ['Space','拍照',()=>Trips.snapshot(title)]
   ]};
   let x=cx,z=cz-d*.234,dx=0,dz=0;
   data.tick=(dt,j)=>{
     const yaw=PI+data.pan,k=(hot?1.019:2.143)/max(1,hypot(j.h,j.v)),smooth=1-Math.exp(-5.767*dt);
     const a=k*(cos(yaw)*j.h+sin(yaw)*j.v),b=k*(sin(yaw)*j.h-cos(yaw)*j.v);
     dx+=(a-dx)*smooth;dz+=(b-dz)*smooth;
     x=clamp(x+dx*dt,cx-w*.5+.721,cx+w*.5-.721);
     z=clamp(z+dz*dt,cz-d*.5+.727,cz+d*.5-.727);
     bather9.value.set(x,y,z,.177+min(.82,hypot(dx,dz)*.44));
     Trips.status(title,touchMode?'摇杆移动，拖动画面观景':'WASD 移动 · 空格拍照 · E 上岸')
   };
   data.lens=t=>Trips.camera(x,y+.461+sin(t*2.021)*.029,z,PI+data.pan,-.161+data.tilt,65,.012*sin(t*1.131));
   data.free=()=>bather9.value.set(0,-1e4,0,0);
   Trips.begin(data)
 }


 function roofGarden(m,id){
   const high=id==='tide',level=high?36:15,y=m.y+level,w=high?14.071:26.348;
   const pub=lot(high?'海镜 · 天际酒廊':'岩木 · 雾泉水疗',m.x,m.z,y,world9,149);
   const store=detail(pub,high?'临空吧台':'泉畔理疗',51);
   deck(m,0,-1.322,w*2+.586,25.682,level,high?0xd3bd96:0xa0794e,high?grit:oak,.347);
   for(let k of [-1,1]){
    rail(pub,[w*k,-13.768],[w*k,11.213],1.204,0,high?gold:tea);
    rail(pub,[-w,k>0?11.235:-13.935],[w,k>0?11.235:-13.935],1.198,0,high?gold:tea);
    let X=k*(w-1.113);
    garden(pub,X,-.959,1.367,7.332,.497);
    pot(pub,X,-9.898,.617)
   }
   wall(pub,0,-12.488,6.731,2.343,4.173,high?0xd1bb9e:0x716350,high?stone:basalt);
   elevator(pub,id,0,-11.241);
   reception(store,0,-.683,high?5.724:5.984,high?'天际酒廊':'岩木水疗',high?'SKY BAR':'SPA  /  ONSEN',high?sea:tea,0xd1b78b);
   wall(pub,0,-4.38,6.133,.446,3.516,high?0x233e46:0x796350,high?timber:basalt);
   brand(pub,0,2.551,-4.07,high?'天际酒廊':'岩木水疗',high?'BAR     /     POOL':'THERMAL SPA',3.527,high?'#12393d':'#623c2a');
   for(let i=0;i<7;i++){
     const x=(i-3)*.632;
     store.disc(x,1.305,-.972,.071,.354,i%2?0x427263:0x8c382c,plain,12);
     store.disc(x,1.55,-.972,.033,.154,copper,metal,10)
   }
   if(high){
     waterBath(pub,0,7.609,15.62,4.88,.715,0x376361);
     actionAt(m.x,y,m.z+4.607,3.413,'无边泳池 · 入水',()=>enterWater(m.x,y+.735,m.z+7.609,15.62,4.88,false));
     for(let k of [-1,1]){
       daybeds(store,k*10.75,7.891,2);
       for(let j=0;j<3;j++){
         const z=-7.71+j*4.984;
         bistro(store,8.847*k,z,.653);
         for(let d of [-1,1])chair(store,k*8.847+d*1.073,z,-d*PI/2);
         Haven.cup(store,8.847*k-.121,.827,z-.122,0x499c8d)
       }
     }
     for(let k of [-1,1])for(let z of [-9.423,2.397])post(pub,k*5.393,z,4.572,.138,copper);
     canopy(pub,0,-3.607,4.557,14.413,14.259,.471,0xeacfaa,0xb59862);
     for(let j=-3;j<=3;j++)drop(store,j*1.047,-.041,4.327,1.026,.183);
     register('rooftop','天际酒廊',355,-576,'高空无边泳池、海上日出与暮色酒廊。',y)
   }else{
     for(let k of [-1,1]){
       const X=k*14.914;
       waterBath(pub,X,4.472,12.446,8.513,.667,0x726456);
       for(let j of [-1,1])for(let b of [-1,1]){
         let xx=X+j*6.65,z=4.716+b*4.92;
         post(pub,xx,z,4.738,.173,0x62482f,timber);
         drop(store,xx-.537*j,z-.53*b,4.563,1.286,.227)
       }
       for(let j=-8;j<=8;j++)pub.panel(X+j*.899,4.731,4.667,.233,.196,11.998,0x795436,timber);
       for(let i of [-1,1])pub.panel(X,4.608,4.652+i*4.947,15.172,.297,.343,tea,timber);
       actionAt(m.x+X,y,m.z-.636,2.117,'温泉 · 入浴',()=>enterWater(m.x+X,y+.687,m.z+4.472,12.446,8.513,true));
       daybeds(store,X,-5.757,3);
       garden(pub,X,-9.741,13.247,1.389,.531);
       for(let j=0;j<5;j++){
         const x=X+(j-2)*2.524,Z=9.744;
         pub.primitive(boulders.geo['stone'+j+'L'],x,.594,Z,1.392,.907+random(.173,.86),.847,0x88715b,basalt,[random(-.3,.26),random(-PI,PI),.13])
       }
       geomBlocked(pub,X,9.729,12.688,1.292,0,1.395,'outcrop')
     }
     canopy(pub,0,-3.466,4.391,11.737,14.693,.621,0x8c5d45,0xad8351);
     for(let k of [-1,1])for(let z of [-9.527,1.891])post(pub,4.768*k,z,4.492,.152,tea,timber);
     register('spa','岩木水疗',-255,-306,'山景温泉与露天浴池，水疗前台提供放松护理。',y)
   }
   pub.end();store.end()
 }


 function waterGarden(m,x,z,w,d,h=.31,spray=0){
   const r=min(w,d)*.244;
   disk(m,x,z,w,d,-.292,h+.287,r,0xbea17a,stone);
   disk(m,x,z,w-.347,d-.347,h-.057,.072,r-.113,sea,poolMat);
   geomBlocked(m,x,z,w,d,-.309,h+.328,'pool');
   path(m,roundLoop(x,z,w-.224,d-.224,r-.087),.036,h-.04,.078,0x9c8658,metal);
   if(!spray)return;
   const jets=group('弧形喷泉',m.node,x,h,z),stream=model(jets,false);
   for(let i=0;i<12;i++){
     let a=i*TAU/12,dx=cos(a),dz=sin(a),n=spray*(.773+.179*cos(3*a)),u=min(w,d)*.386;
     let pts=[];
     for(let j=0;j<=8;j++){
       let t=j/8;
       pts.push([dx*u*(1.-t*.681),n*(4*t*(1.-t))+.009,dz*u*(1.-t*.681)])
     }
     stream.pipe(pts,.031,0x9ddada,tint,5,16);
     stream.pipe(pts,.009,0xcefff8,light,4,14);
     m.disc(x+dx*u,h+.026,z+dz*u,.087,.076,copper,metal,10);
     m.disc(x+dx*u*.291,h+.036,z+dz*u*.291,.157,.024,0xccefe7,light,12)
   }
   stream.end();
   moving.push(t=>jets.scale.y=.949+.123*sin(t*1.355))
 }
 function planter(m,x,z,w,d,height=8,base=-.256){
   const n=max(1,Math.floor(max(w,d)/5.263)),long=w>d;
   garden(m,x,z,w,d,.389,base,0xc9b288,stone);
   for(let k=0;k<n;k++){
     let X=m.x+x+(long?w*((k+.5)/n-.5):0),Z=m.z+z+(long?0:d*((k+.5)/n-.5));
     wildStone.coconut(X,m.y+base+.265,Z,height*random(.792,1.175),random(0,TAU));
     wildStone.grow(X+.376,m.y+base+.341,Z+.389,1.237,random(0,TAU),.761,k%6,1.033)
   }
 }
 function paver(m,x,z,w,d,y=-.227,c=0xd1bda0,mat=grit){
   deck(m,x,z,w,d,y,c,mat,.068);
   const long=w>d,l=long?w:d;
   for(let k of [-1,1]){
     const X=x+(long?0:w*.459*k),Z=z+(long?d*.459*k:0);
     m.panel(X,y+.004,Z,long?w:.074,.007,long?.074:d,0x967950,metal)
   }
   const n=Math.floor(l/3.293);
   for(let i=1;i<n;i++){
     const u=l*(i/n-.5);
     m.panel(x+(long?u:0),y+.003,z+(long?0:u),long?.019:w,.004,long?d:.019,0x897758,grit)
   }
 }
 function lamppost(m,x,z,angle=0,h=4.171){
   const dx=sin(angle),dz=cos(angle);
   m.disc(x,.039,z,.278,.613,0x674833,basalt,11);
   m.disc(x,h*.48,z,.086,h,iron,metal,10);
   m.disc(x,.391,z,.268,.083,line,light,11);
   m.pole([x,h-.131,z],[x+dx*.816,h+.116,z+dz*.816],.076,iron,metal,8);
   const X=x+dx*.758,Z=z+dz*.758;
   m.disc(X,h+.043,Z,.381,.122,iron,metal,14);
   m.disc(X,h-.029,Z,.332,.066,0xffd58e,light,12);
   halo(m,X,h-.153,Z,2.737,.694);
   Skyline9.lamp(m.x+X,m.y+h,m.z+Z,.81,.18,1.16);
   geomBlocked(m,x,z,.526,.533,-.258,h+.267,'post')
 }
 function wing(m,k){
   const x=k*49.621,z=k===1?-9.469:-22.677,floors=k===1?7:4;
   const g=lot(k===1?'海镜 · 晨光翼':'海镜 · 蓝水翼',m.x+x,m.z+z),d=detail(g,'迎宾 · 开放茶社',54);
   const w=16.417,depth=12.621,h=5.688;
   deck(g,0,0,37.103,29.778,0,0xcab28a,stone);
   cabinShell(g,0,0,w*2,depth*2,h,0,5.733,copper,tint);
   // A ground-level club room with bookcases, a deep sofa alcove and tea tables.
   wall(g,0,-7.023,17.412,.437,5.212,k>0?0x7b513b:0x5a624e,oak);
   brand(g,0,2.91,-6.617,k>0?'晨光茶室':'蓝水书廊',k>0?'SUNROOM':'LIBRARY LOUNGE',5.137,k>0?'#634938':'#203b3a');
   for(let side of [-1,1]){
      const X=side*8.591;
      for(let j=0;j<2;j++){
        const Z=j===0?-1.454:6.843;
        seat(d,X+side*2.961,Z,3.752,k>0?0xbba48c:0x7c929e,-side*PI/2);
        seat(d,X,Z-2.167,2.918,k>0?0xa68c65:0xd0bc98);
        bistro(d,X,Z,.917);
        Haven.book(d,X+.198,.829,Z-.355,.413,.271,k>0?tea:blue,.322);
        Haven.cup(d,X-.481,.829,Z+.061,sea);drop(d,X,Z,h-.221,1.968,.307);
        actionAt(g.x+X,g.y,g.z+Z+1.413,1.877,k>0?'茶室 · 饮茶':'书廊 · 休憩',()=>seatPause(g.x+X,g.y+1.373,g.z+Z-2.114,PI,-.121,k>0?'晨光茶室':'蓝水书廊'))
      }
      post(g,side*14.682,11.476,h,.253,tea,timber);
      for(let tier=0;tier<5;tier++){
        const U=side*12.563,H=.369+tier*.624;
        d.panel(U,H,-9.299,5.629,.092,1.119,ash,oak);
        for(let j=0;j<21;j++){
          const hh=.3+random(-.018,.173);
          d.panel(U+(j-10)*.243,H+.044+hh*.5,-9.098,.201,hh,.493,[0x3e654f,0x846345,0xd0a978,0x9b5644][Math.floor(random(0,4))],plain)
        }
      }
      geomBlocked(g,side*12.563,-9.234,5.632,1.169,0,3.497,'shelf')
   }
   const step=3.762,height=h+floors*step;
   wall(g,0,0,31.49,22.756,height-h,0x294148,metal,h);
   for(let i=0;i<floors;i++){
     const y=h+i*step,bend=.743*sin(i*.974+k);
     disk(g,0,0,36.347+bend,27.729+bend,y-.373,.436,2.816,0xd5c5af,grit);
     for(let s of [-1,1]){
       const faceZ=11.462*s;
       g.panel(0,y+1.759,faceZ,31.392,3.358,.061,0x66aaaa,tint);
       for(let j=-4;j<=4;j++){
         let X=j*3.727,q=hashColor(i,j);
         g.panel(X,y+1.623,faceZ-s*.047,3.391,3.107,.041,q,plain);
         g.panel(X+1.649,y+1.869,faceZ+.379*s,.133,3.714,1.428,0x947451,metal);
         g.panel(X-1.378,y+1.671,faceZ+s*.069,.419,3.109,.071,i%2===0?0xd4c3a2:0xc6b08f,cloth)
       }
       const Z=s*(13.134+bend*.5);
       g.panel(0,y+.593,Z,31.474,1.139,.054,0xb0c7bf,tint);
       g.panel(0,y+1.164,Z,31.441,.093,.102,0x987844,metal);
       lineLamp(g,0,y+.033,Z-.383*s,31.481,.078);
       for(let t=-3;t<=3;t++)g.panel(16.018*s,y+1.681,t*3.187,.654,3.423,.197,0xb7915c,oak)
     }
   }
   geomBlocked(g,0,0,35.274,26.773,h-.407,height-h+.407,'roof');
   disk(g,0,0,37.166,28.637,height-.402,.517,2.647,0xded2bc,grit);
   wall(g,.356,-2.995,14.844,10.127,2.853,0x93765f,basalt,height);
   for(let j=0;j<7;j++)g.panel(.527,2.892+height,-7.42+j*1.422,14.926,.237,1.096,0x2d4449,metal,[.087,0,0]);
   canopy(g,0,13.921,4.921,14.222,6.867,.415,bone,ash);
   d.end();g.end();
   function hashColor(i,j){
     return [0x334f57,0x47706e,0x32525c,0x495b5d,0x875e42][Math.floor(R8.hash(i*19+k,j)*5)]
   }
 }
 function hotelDistrict(){
   const t=lot('海镜大酒店 · 蓝莓酒店区',355,-578);
   lobby(t,'tide',7.25);guestFloors(t,'tide');roofGarden(t,'tide');
   register('tide','海镜大酒店',355,-576,'海镜套房、晨光茶室、天际酒廊与无边泳池。');
   deck(t,0,.171,51.943,34.938,7.25,0xe5d5b7,stone,.401);
   // Broad roof garden at the base of the tower.
   for(let k of [-1,1]){
     wing(t,k);
     for(let j=0;j<3;j++){
       const X=14.888+j*4.111;
       t.panel(X*k,7.875,-.814,.596,1.226,28.469,0x836953,oak);
       geomBlocked(t,X*k,-.814,.713,28.579,7.25,1.229,'frame');
       for(let j=-2;j<=2;j++)wildStone.grow(t.x+k*X,9.014,t.z+j*5.186,2.074,random(-PI,PI),.751,(1+j+6)%6)
     }
     rail(t,[k*25.671,-16.813],[k*25.671,17.066],1.204,7.25);
     // The palms flank a pair of island lagoons and arrival forecourt.
     waterGarden(t,k*27.377,39.237,31.37,23.586,.23,1.967);
     sculpture(t,k*27.377,39.237,.238,2.618,0xc49855);
     paver(t,k*49.621,k>0?27.474:22.137,7.109,k>0?49.783:58.948,-.209);
     paver(t,k*44.973,55.894,80.621,6.761,-.222,0xc0a37b);
     paver(t,k*71.762,1.286,6.285,102.026,-.216,0xd6bc94);
     paver(t,k*25.733,21.601,39.975,5.422,-.225,0xd0b793);
     for(let j=0;j<4;j++){
       let z=27.823+j*11.472;
       lamppost(t,k*5.383,z,k>0?-PI/2:PI/2,4.261);
       if(j!==3)planter(t,k*8.133,z+3.771,3.917,8.377,8.833);
       planter(t,k*60.564,z,8.218,6.634,9.559);
       lamppost(t,k*53.871,z,PI*.5*k)
     }
     for(let v=0;v<5;v++){
       let z=-46.132+v*18.762;
       planter(t,k*81.512,z,9.334,13.363,8.937);
       if(v<3)lamppost(t,k*67.812,z,k*PI/2)
     }
     for(let j=0;j<4;j++){
       let x=k*(11.429+j*16.412);
       if(k>0||j<1)planter(t,x,-34.478,12.137,4.265,8.19)
     }
   }
   rail(t,[-25.633,-17.023],[25.662,-17.023],1.174,7.25);
   rail(t,[-25.633,17.551],[25.662,17.551],1.174,7.25);
   paver(t,0,45.124,9.746,47.729,-.207,0xe0c9a3);
   paver(t,0,-41.421,144.762,6.064,-.218,0xbaa487);
   paver(t,0,-30.279,6.199,21.939,-.209);
   waterGarden(t,0,-53.443,93.067,12.712,.184);
   for(let j=-4;j<=4;j++){
     const X=j*14.793;
     planter(t,X,-64.39,11.061,4.175,10.097);
     lamppost(t,X,-45.249,0)
   }
   for(let k of [-1,1]){
     const X=k*20.135;
     paver(t,X,64.057,13.269,8.611,-.218);
     const a=X+k*2.911;
     t.panel(a,1.397,64.136,6.446,3.052,.862,0x7c6459,basalt,.068);
     geomBlocked(t,a,64.136,6.489,.897,-.228,3.282,'sign');
     brand(t,a,1.644,64.633,'海 镜 大 酒 店','SEA GLASS   /   RESORT',5.606,'#173f43')
   }
   t.end()
 }
 function stoneGarden(){
   const p=lot('岩木温泉旅馆 · 山园',-255,-308);
   lobby(p,'palm',5);guestFloors(p,'palm');roofGarden(p,'palm');
   register('palm','岩木温泉旅馆',-255,-306,'温泉露台、山园与两层日式客舍。');
   deck(p,0,.193,53.112,30.263,5,0x876447,timber,.327);
   paver(p,0,36.231,6.689,31.275,-.207,0xaf7c4f,timber);
   paver(p,0,-33.403,84.601,3.688,-.218,0xb9a17c);
   waterGarden(p,0,-24.472,61.523,10.721,.072);
   for(let k of [-1,1]){
     const X=k*34.84;
     paver(p,X,1.768,4.166,67.342,-.217,0xb7a180);
     paver(p,k*21.378,23.946,29.824,3.953,-.211,0xa3815e);
     paver(p,k*20.395,38.718,36.519,4.816,-.218,0xb4a485);
     for(let j=0;j<5;j++){
       const x=k*(6.961+j*9.466);
       planter(p,x,-40.26,8.237,5.272,random(6.67,8.277))
     }
     waterGarden(p,k*18.431,30.559,21.416,8.534,.113);
     waterGarden(p,k*44.521,-3.354,12.369,33.739,.159);
     for(let i=0;i<6;i++){
       const X=k*(11.306+i*2.807),Z=29.017+1.371*cos(1.911*i);
       const a=random(1.43,2.063),h=random(.516,1.524);
       p.primitive(boulders.geo['stone'+i+'L'],X,.137,Z,a,h,a*.723,0x776c65,basalt,[.13,random(0,PI),.211]);
       wildStone.grow(X,.773+p.y,Z-.514,h*.992,random(-PI,PI),.837,i)
     }
     for(let j=0;j<5;j++){
       const z=24.253+j*5.889,u=k*4.183;
       p.panel(u,.46,z,.431,1.338,.464,0x69635d,basalt);
       p.panel(u,1.37,z,.528,.564,.542,line,light);
       p.panel(u,1.709,z,.753,.194,.739,0x53493b,timber,.024);
       for(let i of [-1,1])for(let b of [-1,1])p.panel(u+i*.247,1.34,z+.243*b,.036,.691,.036,tea,metal);
       geomBlocked(p,u,z,.552,.56,-.272,2.075,'post');
       halo(p,u,1.343,z,1.646,.663)
     }
     for(let z of [-21.635,-10.719,1.674,14.382,26.753])planter(p,29.792*k,z,3.696,7.233,7.868);
     for(let z of [-26.412,17.687,30.477,43.463])planter(p,44.121*k,z,8.521,6.273,7.142);
     for(let z of [25.038,37.562,46.732])planter(p,7.194*k,z,2.794,4.361,6.137);
     planter(p,k*20.399,45.71,16.826,3.851,6.276);
     for(let j=0;j<4;j++)lamppost(p,k*37.507,-22.631+j*18.751,-k*PI/2,3.257)
   }
   // Gate lintel with deep exposed rafters.
   for(let k of [-1,1]){
     post(p,k*3.728,48.414,4.341,.229,tea,timber,-.278);
     p.panel(k*3.728,.136,48.414,.76,.917,.76,0x766755,basalt)
   }
   p.panel(0,3.812,48.414,10.983,.493,1.883,tea,timber);
   for(let i=-10;i<=10;i++)p.panel(i*.557,4.109,48.434,.297,.191,2.474,0x886443,oak);
   geomBlocked(p,0,48.417,11.233,2.423,3.564,.672,'roof');
   brand(p,0,3.49,49.461,'岩 木 温 泉 旅 馆','STONE GARDEN   /   ONSEN',4.818,'#543a2e');
   p.end()
 }


 function arcade(m,x,z,n=5){
   const span=3.989,h=3.874,w=n*span;
   for(let i=0;i<=n;i++){
     let x0=x+(i-n/2)*span;
     for(let k of [-1,1]){
       post(m,x0,z+k*1.547,h,.108,0x7c654c,timber,-.257);
       m.pole([x0,h-.921,z+k*1.547],[x0,h-.194,z+k*.762],.063,0x947557,oak,7)
     }
     m.panel(x0,h-.219,z,.199,.281,4.687,0x82654c,oak)
   }
   for(let j=-6;j<=6;j++)m.panel(x,h-.046,z+j*.349,w+.717,.177,.198,ash,oak);
   for(let k of [-1,1])lineLamp(m,x,h-.345,z+k*1.447,w+.071,.054);
   geomBlocked(m,x,z,w+.727,4.613,h-.356,.496,'roof')
 }
 function commons(){
   // Central avenues are assembled by the provincial road network. These
   // four public corners stop before that junction and frame the water views.
   for(let k of [-1,1]){
     const m=lot(k<0?'西港 · 旅客广场':'东港 · 百货广场',0,0);
     const U=k*72,V=k*37;
     for(let [x,z,w,d,c] of [
       [13.973,-457.29,8.533,119.828,0xbb9e75],[13.973,-322.71,8.533,119.828,0xbb9e75],
       [126.688,-457.79,8.311,120.831,0xc2a57e],[126.688,-322.21,8.311,120.831,0xc2a57e],
       [71.969,-513.433,112.743,7.423,0xd6be9a],[70.681,-423.218,120.517,9.353,0xe4cba6],
       [70.697,-358.926,120.691,8.814,0xe0c9ac],[72.17,-280.898,116.354,8.833,0xd7bd96],
       [72.231,-413.372,7.66,31.761,0xdac299],[37.106,-413.328,7.605,31.648,0xc7a478],
       [72.431,-367.114,7.798,31.084,0xc5a47c],[37.129,-366.967,7.734,31.242,0xe5c89d],
       [36.247,-467.758,5.817,84.343,0xc8ad80],[115.687,-471.973,5.763,79.881,0xc4a075],
       [25.582,-315.773,5.789,76.407,0xb69571],[116.749,-318.428,5.781,78.252,0xc6976f],
       [72.41,-346.651,83.36,4.512,0xe5cb9f]
     ])paver(m,x*k,z,w,d,-.227+random(-.007,.006),c);
     for(let [x,z,d] of k<0?[[74,-430.31,8.445],[48,-430.28,8.577],[101,-290.575,15.266],
       [51,-292.618,19.942],[30,-292.668,19.558],[64,-292.615,21.119],[40,-292.711,20.647]]:
       [[68,-430.91,10.211],[95,-430.828,9.747],[75,-289.403,10.739]]){
       paver(m,x*k,z,5.6,d,-.192)
     }
     // Alternate open seating with two covered promenades. Sight lines to the
     // hospital, bank and visitor centre stay unobstructed from each junction.
     for(let Z of [-411.673,-370.124]){
       waterGarden(m,k*54.683,Z,17.196,11.342,.24,1.894);
       sculpture(m,k*54.683,Z,.239,1.611,Z< -390?gold:0x358b82);
       arcade(m,k*99.128,Z,6);
       for(let j=0;j<4;j++){
         let X=k*(91.223+j*5.333);
         garden(m,X,Z-1.059,4.293,.922,.632,-.272,0xae8259,oak);
         seat(m,X,Z+.151,3.268,Z< -390?0xb79871:0xa6a78c,0,-.226);
         actionAt(X,1.67,Z+1.391,1.713,'花廊 · 小坐',()=>seatPause(X,2.927,Z+.282,PI,-.083,'港湾花廊'))
       }
       for(let x of [24.843,81.046,116.591])planter(m,k*x,Z,6.557,9.726,8.191)
     }
     paver(m,k*99.143,-411.675,29.852,4.324,-.238,0xcaa777,timber);
     paver(m,k*99.143,-370.125,29.852,4.324,-.238,0xcaa777,timber);
     // Harbor gardens along the seaward promenade.
     waterGarden(m,k*75.327,-492.971,63.611,19.711,.121);
     for(let j=0;j<5;j++){
       const x=k*(51.018+j*12.874),z=-491.838+sin(j*9.6)*3.876;
       m.primitive(boulders.geo['stone'+j+'L'],x,.107,z,2.713,.939+j*.419,2.289,0x837463,basalt,[.14,j*.473,-.246]);
       wildStone.grow(x,m.y+.817+j*.348,z,3.12,random(-PI,PI),.911,j)
     }
     for(let j=0;j<6;j++){
      let x=(23.67+j*17.91)*k;
      planter(m,x,-506.535,12.621,3.721,8.38);
      planter(m,x,-267.348,11.763,5.563,9.516);
      lamppost(m,x,-510.158,PI);lamppost(m,x,-274.721,PI);
      if(j>0)planter(m,x,-478.636,11.621,3.293,7.881)
     }
     for(let j=0;j<4;j++)planter(m,24.628*k,-447.118-j*15.662,7.178,9.016,8.713);
     for(let j=0;j<5;j++){
       for(let Z of [-418.01,-353.734,-286.292]){
        let X=(23.121+j*22.528)*k;
        if(Z===-286.292&&abs(X+64)<5)continue;
        lamppost(m,X,Z,Z===-418.01?PI:0)
       }
       let z=-498.738+j*48.832;
       lamppost(m,k*120.622,z,k*PI/2);
       lamppost(m,k*19.433,z,-k*PI/2)
     }
     for(let Z of [-498.796,-474.647,-450.522,-412.971,-370.011,-333.387,-304.077,-272.815]){
       planter(m,k*133.098,Z,3.373,10.547,8.358)
     }
     // A small garden by the arrivals desk and a south-facing visitor rest area.
     for(let j=0;j<4;j++)planter(m,k*19.443,-344.828+j*15.222,3.106,9.872,6.958);
     for(let j=0;j<3;j++){
       let X=k*(49.247+j*26.468);
       seat(m,X,-271.216,3.012,0xb8996d,PI,-.24);
       actionAt(X,1.67,-272.376,1.438,'候车 · 休息',()=>seatPause(X,2.928,-271.254,0,-.101,'港口 · 候车'))
     }
     const label=k<0?'门诊  ·  服务中心':'鲜市  ·  潮汐商场';
     for(let [Z,back] of [[-402.737,false],[-376.69,true]]){
       const u=k*23.411;
       wall(m,u,Z,5.212,.693,2.519,k<0?sea:iron,metal,-.261,'sign',.041);
       sign(m,u,1.411,Z+(back?-.357:.357),label,k<0?'MEDICAL   /   INFORMATION':'MARKET   /   SHOPPING',4.854,back?PI:0);
       lineLamp(m,u,2.261,Z,5.213,.716)
     }
     m.end()
   }
 }
 function glow(){
   // One depth-tested point batch for all street, canopy and pendant halos.
   const g=new T.BufferGeometry(),a=[],b=[];
   for(let k=0;k<lamps.length;k+=5){
     a.push(lamps[k],lamps[k+1],lamps[k+2]);b.push(lamps[k+3],lamps[k+4])
   }
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));
   g.setAttribute('form',new T.Float32BufferAttribute(b,2));
   const mat=new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     uniforms:{dusk:nightMix,screen9:{value:660}},
     vertexShader:`attribute vec2 form;
       uniform float screen9,dusk;
       varying float intensity;
       void main(){
         vec4 vp=modelViewMatrix*vec4(position,1.);
         gl_Position=projectionMatrix*vp;
         float d=max(1.,-vp.z);
         gl_PointSize=clamp(screen9*form.x/d,1.,144.);
         intensity=form.y*(.061+.819*dusk)*smoothstep(1.,3.,d)*(1.-smoothstep(116.,219.,d));
       }`,
     fragmentShader:`varying float intensity;
       void main(){
         vec2 delta=gl_PointCoord*2.-1.;
         float r=dot(delta,delta);
         if(r>1.)discard;
         float v=exp(-r*7.2)*.44+exp(-r*24.7)*.73;
         gl_FragColor=vec4(1.,.725,.41,v*intensity);
       }`
   });
   const gem=new T.Points(g,mat);gem.name='港湾 · 晚灯';gem.renderOrder=9;world9.add(gem);
   moving.push(()=>mat.uniforms.screen9.value=canv.height*.521)
 }
 const staff=[];
 function staffTick(t){
   const nearby=[];
   for(let a of staffAnchors){
     const d=sq(P.x-a.x)+sq(P.z-a.z);
     if(d<sq(21.7)&&abs(a.y-P.y)<3.389)nearby.push({a,d})
   }
   nearby.sort((a,b)=>a.d-b.d);
   // Match the previous shift first. Passing a neighbouring counter should
   // not change the identity of a clerk who remains in view.
   const visible=nearby.slice(0,3);
   for(let actor of staff){
     if(!visible.some(e=>e.a===actor.anchor)){
       actor.anchor=null;actor.root.visible=false
     }
   }
   for(let {a,d} of visible){
     let actor=staff.find(o=>o.anchor===a)||staff.find(o=>!o.anchor);
     if(!actor){
       actor=makeActor(['host','coach','guide'][staff.length]);
       world9.add(actor.root);staff.push(actor)
     }
     actor.anchor=a;
     const i=staff.indexOf(actor);
     actor.root.position.set(a.x,a.y,a.z);actor.root.visible=true;
     actor.root.rotation.y=clamp(Math.atan2(P.x-a.x,max(1.622,P.z-a.z)),-.486,.486);
     actor.pose(t,0,d<36&&(t+2.41*i)%19.7<1.96,'',0,d<16&&!!state.modal)
   }
 }

 // Exterior landmarks remain legible from the other shore. The long-range
 // pass uses one opaque mesh per building and no nested glass, typography,
 // shelf stock or upper-floor furniture. The exact collision grid is retained.
 const zones=[];
 const distant=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 distant.name='港湾 · 远景';distant.userData.islandLight=true;
 const silhouette=0x567472;
 function farBuilding(id,m,ox,oy,oz){
   const slab=(x,y,z,w,h,d,col)=>m.panel(x,y+h/2,z,w,h,d,col,distant);
   function bays(x,z,w,d,h,n,step=5,trim=0xd8c7a9,pane=silhouette){
     for(let j=0;j<n;j++){
       slab(x,h+j*step,z,w,step,d,pane);
       slab(x,h+(j+1)*step-.673,z,w+1.487,.692,d+1.783,trim);
       const count=Math.ceil(w/4.46);
       // Keep the rentable suites under their own curtain and light controls.
       if(!(h>0&&(id==='palm'||id==='tide'&&x===0))){
         for(let side of [-1,1])for(let i=0;i<count;i++){
           const px=ox+x+w*((i+.5)/count-.5),py=oy+h+(j+.562)*step;
           const r=hash(Math.round(px*83)+j,Math.round(oz+side*99));
           if(r>.47)Skyline9.lamp(px,py,oz+z+side*d*.505,.43*r+.192,id==='hospital'?.82:.09+.38*r,1.02);
         }
       }
       for(let i=0;i<=count;i++)slab(x+w*(i/count-.5),h+j*step,z+d*.504,.217,step,.323,trim)
     }
   }
   if(id==='hospital'){
     slab(2.982,-.278,0,74.182,.278,40.105,0xdbcdb5);
     bays(-4,-2.377,43.672,30.733,0,1,6.334);
     bays(-4,-2.877,43.672,30.521,6.334,2,4.91,0xd6dccd,0x679495);
     slab(-6.395,16.154,-1.051,13.119,2.554,8.017,0x7e9998);
     slab(-4,5.641,15.291,48.333,.64,7.82,0xe9dfc4);
     slab(-31.027,5.47,2.376,11.128,.571,22.948,0xccd4c7);
     slab(-30.527,.02,5.32,2.487,2.494,5.62,0xefead8);
     bays(26,0,15.917,22.776,0,1,5.471,0xd7d1b7);
     slab(26,5.252,1.51,17.412,.433,27.144,0xe4d7b1)
   }else if(id==='market'){
     slab(7.759,-.282,-.218,61.441,.284,37.726,0xd2c0a5);
     bays(0,-1.31,40.231,30.692,0,1,5.627);
     for(let j=0;j<5;j++){
       let x=-21.146+j*8.49;
       m.panel(x+4.236,7.178,-.8,8.984,.249,34.026,0xb7915e,distant,0,[0,0,.329]);
       slab(x+8.379,5.637,-.824,.131,2.844,33.904,0x819b97)
     }
     slab(.168,4.72,15.201,43.222,.579,4.9,bone);
     bays(27.931,.807,14.737,22.69,0,1,5.269);
     slab(27.78,5.132,.921,16.577,.63,26.28,0xdfc69e)
   }else if(id==='bank'){
     m.disc(0,3.828,0,15.77,7.822,0x536760,distant,32);
     m.disc(0,7.812,0,17.842,.854,0xd1ab70,distant,36);
     m.disc(0,8.481,0,16.723,.547,0x96774a,distant,32);
     for(let i=0;i<27;i++){
        let a=TAU*i/27;
        m.panel(16.334*cos(a),3.951,16.334*sin(a),1.9,7.614,.336,copper,distant,0,[0,-a+.388,0])
     }
   }else if(id==='visitor'){
     slab(3.74,-.278,0,54.973,.276,27.682,0xbba27a);
     slab(4.178,.071,-6.177,49.018,4.357,5.234,0x77543b);
     for(let i=0;i<18;i++){
       let x=-23.732+(i+.5)*3.071;
       const y=6.346+sin((x+2)*.225)*1.111;
       m.panel(x,y,0,3.456,.391,26.178,0x8c6b49,distant,0,[0,0,.239*cos((x+2)*.225)]);
       if(i%3===0)slab(x,0,9.293,.343,y,.387,0x704e36)
     }
   }else if(id==='mall'){
     slab(0,-.273,0,74.409,.273,47.469,0xd4cbbd);
     bays(0,-.526,70.204,41.929,0,3,6.4,0xe1ceb3,0x557979);
     slab(0,18.639,.427,72.837,.812,47.411,0xded1b9);
     slab(0,19.412,.486,19.413,.475,18.984,0x729591);
     slab(0,19.411,-19.864,6.217,4.176,3.112,0xb4ab9b);
     slab(0,5.958,22.123,25.767,.478,6.423,bone);
     for(let k of [-1,1]){
       for(let j=0;j<10;j++)slab(k*(14.091+2.205*j),.033,21.168,.342,18.755,1.607,0xad7e53);
       for(let Z of [-14.56,0,14.56])slab(k*27.454,19.469,Z,9.476,1.073,1.623,0x567552)
     }
   }else if(id==='tide'){
     bays(0,0,49.487,32.119,0,1,7.256);
     bays(0,-2.894,21.723,20.617,7.253,6,4.7917,0xe8cdae,0x4b6569);
     for(let i=1;i<7;i++)slab(0,7.255+i*4.7917-.421,0,27.643,.477,21.782,0xcebfa9);
     slab(0,35.56,-1.331,28.734,.462,25.701,0xd3bd96);
     slab(0,36.051,7.631,15.666,.75,4.877,0x387f83);
     slab(0,40.553,-3.617,14.454,.578,14.118,0xd8c09e);
     slab(0,36,-12.481,6.743,4.172,2.341,0x947958);
     slab(0,6.617,19.311,25.954,.583,10.261,bone);
     for(let k of [-1,1]){
       let x=k*49.621,z=k===1?-9.469:-22.677,n=k===1?7:4;
       bays(x,z,32.836,25.442,0,1,5.688);
       bays(x,z,31.67,22.853,5.688,n,3.762,0xd6c39f,0x3f6064);
       for(let i=0;i<=n;i++)slab(x,5.352+i*3.762,z,36.311,.438,27.765,0xd3c4ad);
       slab(x,5.67+n*3.762,z-2.91,14.86,2.837,10.133,0x725e56);
       slab(k*27.352,0,39.246,31.317,.227,23.541,0x589da0)
     }
     slab(0,-.252,45.123,9.757,.082,47.716,0xb2a17e)
   }else if(id==='palm'){
     bays(0,0,51.413,29.577,0,1,5,0xa37749,0x604f43);
     bays(0,-3.358,50.101,21.684,5,2,5,0xb08b61,0x634a39);
     for(let y of [4.676,9.676,14.676])slab(0,y,-1.311,52.81,.346,25.679,0x996842);
     slab(0,4.263,18.109,25.902,.552,10.283,0x644432);
     slab(0,19.388,-3.462,11.718,.606,14.706,0x8d5d45);
     slab(0,15,-12.474,6.771,4.146,2.366,0x90775d);
     for(let k of [-1,1]){
       const X=k*14.914;
       slab(X,15.039,4.47,12.532,.656,8.571,0x588581);
       for(let j=0;j<9;j++)slab(X+(j-4)*1.687,19.637,4.671,.609,.213,11.992,0x73523c);
       for(let q of [-1,1])for(let z of [-.189,9.42])slab(X+q*6.668,15,z,.392,4.769,.382,tea)
     }
   }else{
     for(let k of [-1,1]){
       for(let z of [-423.22,-358.93,-280.833,-513.45])slab(70.568*k,-.276,z,119.179,.076,6.971,0xd4ba95);
       for(let z of [-457.297,-322.72])for(let x of [13.976,126.731])slab(x*k,-.276,z,8.237,.072,118.883,0xbaa780);
       for(let z of [-411.67,-370.124]){
         slab(k*54.678,0,z,17.197,.221,11.32,0x4c9298);
         slab(k*99.135,3.742,z,24.867,.227,4.318,0xbc9163);
         for(let j=0;j<6;j++)slab(k*(88.77+j*4.083),-.262,z,.252,4,.288,tea)
       }
       for(let x of [37,72])for(let z of [-413,-367])slab(x*k,-.274,z,7.419,.072,30.763,0xc6a77b);
       slab(k*75.373,-.199,-492.977,63.623,.364,19.719,0x498990)
     }
   }
 }
 function zone(id,x,z,r,build,y=ground){
   const high=group(id+' · 近景',world9),mark=world9.children.length;
   build();
   for(let o of world9.children.slice(mark))high.add(o);
   const far=group(id+' · 轮廓',world9,x,y,z),m=model(far,false);
   farBuilding(id,m,x,y,z);m.end();far.visible=false;
   zones.push({id,x,y,z,r,high,far})
 }
 function cullDistrict(camera,q){
   const p=camera.position;
   for(let a of zones){
     const dx=a.x-p.x,dz=a.z-p.z,dy=(p.y-a.y)*.817;
     const radius=(q===0?.862:q===1?.942:1)*a.r+(a.high.visible?9:0);
     const visible=dx*dx+dy*dy+dz*dz<radius*radius;
     a.high.visible=visible;a.far.visible=!visible
   }
 }


 function init(){
   setFrame();
   zone('hospital',-74,-452,145,clinic);
   zone('market',68,-452,143,grocery);
   zone('bank',-101,-318,122,finance);
   zone('visitor',-51,-318,128,visitor);
   zone('mall',75,-318,159,emporium);
   zone('tide',355,-578,222,hotelDistrict);
   zone('palm',-255,-308,179,stoneGarden);
   zone('public',0,0,272,commons);
   zones[zones.length-1].z=-390;
   glow();restShadows();printStock();
   borderPlants();
   for(let f of fernSites)nursery.fern(...f);
   fernSites.length=0;
   finishBedlinen();wildStone.flush();setFrame();
   detailCallbacks.push((camera,q)=>{
     cullDistrict(camera,q);
     const c=camera.position;
     for(let a of proximity){
       const near=sq(c.x-a.x)+sq(c.z-a.z)+sq(c.y-a.y)<sq(a.d);
       a.root.visible=near&&(a.floor===undefined||c.y-a.floor>-.6&&c.y-a.floor<6.02)
     }
   });
   Trips.handlers.push((t,dt)=>{
     poolMat.uniforms.tick.value=t;
     for(let run of moving)run(t,dt);
     keysAndShades(dt);staffTick(t)
   })
 }
 init();
 return {sites,visit,lift,enterHotel,roomHere,bed,hotelRooms,allowedAt}
})();


partial9.resort=Resort9;
