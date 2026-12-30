// 潮声石窟 · a traversable covered gorge in the west saddle.
// XZ chainage is independent of the terrain mesh and the historic rim grade.
function grottoAlignment10(){
 return [
 [-1324.592,-776.128],[-1321.828,-769.137],[-1320.218,-761.627],[-1317.611,-751.721],
 [-1310.311,-742.927],[-1302.477,-738.452],[-1299.256,-730.381],[-1298.423,-719.541],
 [-1291.148,-709.765],[-1282.002,-704.754],[-1271.651,-703.364],[-1256.501,-703.972],
 [-1242.466,-708.15],[-1231.611,-709.004],[-1217.663,-707.003],[-1202.12,-710.749],
 [-1191.624,-717.559],[-1179.283,-718.177],[-1166.884,-717.691],[-1155.223,-718.069],
 [-1143.228,-721.063],[-1132.611,-727.23],[-1120.154,-729.66],[-1106.747,-732.976],
 [-1095.521,-737.058],[-1084.075,-740.086],[-1075.544,-744.766],[-1077.816,-749.484],
 [-1086.511,-751.325],[-1107.516,-751.301],[-1122.352,-750.153],[-1132.12,-750.936],
 [-1137.913,-755.21],[-1134.85,-759.736],[-1121.437,-762.702],[-1108.48,-762.041],
 [-1097.741,-763.805],[-1083.771,-767.044],[-1082.468,-773.464],[-1093.725,-782.145],
 [-1097.71,-790.551],[-1094.96,-795.526],[-1089.813,-795.614],[-1081.62,-796.11]
 ]
}
// Hoisted for Massif.forest. Only exclude subsequent vegetation and loose
// props, never carve a terrain sample or relax an existing collision.
function grottoReserve10(x,z,r=0){
 if(x< -1337-r||x> -1065+r||z< -808-r||z> -675+r)return false;
 const line=grottoReserve10.line||(grottoReserve10.line=grottoAlignment10());
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[u,v]=line[i],dx=u-a,dz=v-b;
  const h=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
  const radius=r+(i>=11&&i<=23?17.64+10*Math.exp(-(((x+1178)/25)**2)):4.18);
  if((a+h*dx-x)**2+(b+h*dz-z)**2<radius*radius)return true
 }
 return false
}
function grottoPlan10(M){
 const row=grottoAlignment10(),rim=M.rim;
 const ties=[];
 for(let i of [0,row.length-1]){
  const [x,z]=row[i];let best=Infinity,d=0;
  for(let step of [3,.2,.013]){
   let lo=step===3?0:d-4.62,hi=step===3?rim.length:d+4.62;
   for(let u=lo;u<hi;u+=step){
    const p=rim.at(u),b=(p.x-x)**2+(p.z-z)**2;
    if(b<best){best=b;d=u}
   }
  }
  const p=rim.at(d);row[i]=[p.x,p.z];ties.push(d)
 }
 const line=new T.CatmullRomCurve3(row.map(([x,z])=>new V(x,0,z)),false,'centripetal');
 line.arcLengthDivisions=1500;
 const length=line.getLength(),n=Math.ceil(length/.359),step=length/n,samples=[];
 const bell=(x,o,w)=>Math.exp(-(((x-o)/w)**2));
 for(let i=0;i<=n;i++){
  const t=i/n,p=line.getPointAt(t),a=line.getTangentAt(t),u=-a.z,v=a.x,d=length*t;
  const {x,z}=p,rock=M.height(x,z),margin=min(d,length-d);
  const bridge=x> -1200&&x< -1140&&z>-740;
  const w=(1.38+.418*bell(x,-1212,5)+.485*bell(x,-1141,5))*R8.smooth(-6,8,margin);
  let y=rock+.221;
  for(let q of [-1,-.63,-.34,0,.34,.63,1])y=max(y,M.mask(x+w*q*u,z+w*q*v,.184)+.143);
  const tie=rock+.063;
  if(bridge)y=max(y,148.06);
  y=R8.lerp(tie,y,R8.smooth(.564,4.3,margin));
  samples.push({x,z,d,u,v,y,w,rock,bridge})
 }
 const grade=.479*step;
 for(let j of [1,-1]){
   for(let i=j>0?1:n-1;i>=0&&i<=n;i+=j)samples[i].y=max(samples[i].y,samples[i-j].y-grade)
 }
 // The guideboards stand on a short, level turnout. Two walkers should
 // be able to meet at either mouth without one standing on a step edge.
 for(const x of [-1266.17,-1104.57]){
    const a=samples.find(p=>p.x>=x);
    if(!a)continue;
    const ledge=samples.filter(p=>abs(p.d-a.d)<3.82);
    let y=-Infinity;
    for(let q of ledge)y=max(y,q.y);
    for(let q of ledge)q.y=y
 }
 for(let j of [1,-1]){
   for(let i=j>0?1:n-1;i>=0&&i<=n;i+=j)samples[i].y=max(samples[i].y,samples[i-j].y-grade)
 }
 const raw=samples.map(a=>a.y);
 for(let i=0;i<=n;i++){
  let sum=0;
  for(let j=-7;j<=7;j++)sum+=raw[clamp(i+j,0,n)]*(8-abs(j));
  const a=samples[i];a.y=max(raw[i],sum/64);
  if(min(i,n-i)<3)a.y=a.rock+.077
 }
 const at=(d,side=0,h=0)=>{
  const x=clamp(d/step,0,n),i=min(n-1,Math.floor(x)),a=samples[i],b=samples[i+1],v=x-i;
  return new V(R8.lerp(a.x+side*a.u,b.x+side*b.u,v),R8.lerp(a.y,b.y,v)+h,R8.lerp(a.z+side*a.v,b.z+side*b.v,v))
 };
 function heading(d){const a=at(d-.41),b=at(d+.41);return Math.atan2(b.x-a.x,a.z-b.z)}
 const byX=x=>{
  let left=0,right=Math.ceil(282/step);
  while(right-left>1){let mid=(left+right)>>1;if(samples[mid].x<x)left=mid;else right=mid}
  const a=samples[left],b=samples[right],d=a.d+step*clamp((x-a.x)/(b.x-a.x),0,1);
  const p=at(d);return {x,y:p.y,z:p.z,d}
 };
 return {length,n,step,at,samples,byX,ties,heading}
}

// The upper skin is an additional outcrop, not a depression in the DEM.
// Collision remains active when draw groups are culled. The roof and the
// footpath are separate layers; see the capped intervals in buildShell().
const Grotto10=(()=>{
 const M=Massif,{model,hash,group,noise,smooth:S,lerp:L}=R8;
 const path=grottoPlan10(M),{at,byX,heading,length,step,n,samples}=path;
 const root=group('潮声石窟 · 西脊峡廊',M.root),drawSets=[],actions=[],entries10=[],surveys=[];
 const stone=0xbfa890,chalk=0xdfccaa,ash=0x919795,wood=0xb49973,umber=0x544641,iron=0x34474a,brass=0xb19463,warm=0xffdf9a;
 const moon=0x9ccfdb,waterY=138.47,lo=-1260,hi=-1110,span=hi-lo;
 const bell=(x,o,s)=>Math.exp(-(((x-o)/s)**2));
 function zone(title,x,y,z,r,cast=false){
  const node=group(title,root);
  drawSets.push({node,x,y,z,r});
  return model(node,cast)
 }
 function bounds10(x,z,w,d,y,h,kind='cave10',angle=0){block(x,z,w,d,angle/rad,y,h,kind)}
 const center=x=>byX(clamp(x,lo,hi)),curve=x=>center(x).z;
 const volume=x=>bell(x,-1175,24);
 const radius=x=>6.32+10.76*volume(x)+1.3*sin((x+1263)*.163)+.73*sin(x*.364)+2.4*bell(x,-1233,8);
 const flood={value:0},clock={value:0};
 let torchOn=false;
 // Local fill is sampled in world metres. Light from both portals and the
 // two dolines fades into the warmer pools under the stone curtains.
 function material(label,rock,mat){
  const m=mat.clone(),init=mat.onBeforeCompile;
  m.name='潮声 · '+label;m.customProgramCacheKey=()=>'stone-aisle-v1-'+label;m.userData.islandLight=true;
  m.onBeforeCompile=(sh,...args)=>{
   init.call(m,sh,...args);
   Object.assign(sh.uniforms,{gtDark:nightMix,gtTime:clock,gtBeam:flood,gtDust:{value:lut},gtStrata:{value:boulders.paint.crag}});
   const prefix='varying vec3 geo10;\n';
   sh.vertexShader=prefix+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     geo10=(modelMatrix*vec4(transformed,1.)).xyz;`);
   sh.fragmentShader=prefix+'uniform float gtDark,gtTime,gtBeam;uniform sampler2D gtDust,gtStrata;\n'+sh.fragmentShader;
   if(rock)sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p10=geo10;
     vec3 a10=inverseTransformDirection(normalize(vNormal),viewMatrix);
     vec3 b10=abs(a10); b10=b10*b10*b10; b10/=max(.001,dot(b10,vec3(1.)));
     vec3 dust10=texture2D(gtDust,p10.xz*.024+p10.y*.0061).rgb;
     p10.y+=.118*p10.x+.37*sin(.367*p10.z)+.67*dust10.r;
     vec3 u10=p10*vec3(.146,.239,.147);
     vec3 aTex=texture2D(gtStrata,u10.zy).rgb*b10.x+texture2D(gtStrata,u10.xz).rgb*b10.y+texture2D(gtStrata,u10.xy).rgb*b10.z;
     float grit10=texture2D(gtDust,u10.xz*.873+u10.y*.63).g;
     float vein10=pow(max(.0,cos(p10.y*3.56+grit10*.87+sin(.81*p10.y))),7.);
     float waterMark=1.-smoothstep(.034,.89,abs(138.59-geo10.y)+.19*grit10);
     diffuseColor.rgb*=mix(vec3(1.),vec3(.337,.641,.613),waterMark);
     float flint10=clamp(dot(aTex,vec3(.92,1.84,1.14)),.32,1.64);
     diffuseColor.rgb*=flint10*(.59+.53*grit10+.29*vein10+.21*dust10.x)*mix(vec3(.79,.826,.904),vec3(1.09,1.,.81),dust10.y);
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     normal=normalize(normal+.161*(aTex-.29)+.113*(dust10-.5));`);
   sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     vec3 g=geo10;
     vec3 nn=inverseTransformDirection(normal,viewMatrix);
     float interior=smoothstep(-1262.,-1252.,g.x)*(1.-smoothstep(-1118.,-1108.,g.x));
     float lightShaft=exp(-.014*dot(g.xz+vec2(1186.,724.),g.xz+vec2(1186.,724.)))+
       .67*exp(-.026*dot(g.xz+vec2(1154.,713.),g.xz+vec2(1154.,713.)));
     float daytime=1.-.942*gtDark;
     float pool=exp(-.1*abs(g.y-138.55))*exp(-.0011*(g.x+1177.)*(g.x+1177.));
     float caustics=sin(g.x*2.1+g.y+sin(g.z*3.8+gtTime*1.18))+cos(g.z*2.31-g.y+sin(g.x*1.51-gtTime));
     float spot=pow(max(.0,cos(g.x*.493+.7*sin(g.z*.35))),5.);
     float lamp=exp(-.116*abs(g.y-152.44))*(.241+.648*spot);
     float ledge=(.227+.197*cos(g.x*.217+g.z*.094))*(.49+.42*abs(nn.z));
     float ambient=(.143+.079*nn.y+.084*abs(nn.z))*(.48+.52*daytime);
     vec3 local=vec3(.57,.764,.935)*ambient + vec3(.41,.816,.852)*pool*(.438+.79*pow(max(.0,caustics*.5),5.))
        +vec3(1.,.582,.28)*(lamp+ledge*.81) + vec3(.694,.884,1.)*lightShaft*(.66+.48*nn.y)*daytime;
     vec3 vdir=normalize(vViewPosition);
     float beam=gtBeam*exp(-.091*length(vViewPosition))*smoothstep(.813,.982,vdir.z)*max(.0,dot(normal,vdir));
     local+=vec3(1.,.887,.672)*2.51*beam;
     reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse+diffuseColor.rgb*.072,diffuseColor.rgb*local,interior);
     reflectedLight.directDiffuse*=mix(1.,.045+.391*lightShaft,interior);
     reflectedLight.directSpecular*=mix(1.,.16+.421*lightShaft,interior);
   `)
  };
  return m
 }
 const rock=material('层理与水蚀',true,R8.plain),timber=material('油浸木',false,R8.oak),
       steel=material('石青铜',false,R8.brushed),outer=R8.frameMat,light=R8.luminous;
 const cell=1.25,z0=-764,cols=120,rows=72,tiles=new Map();
 // Both bedrock layers are sampled at the same vertices. A cell may be
 // omitted for a genuine skylight. Exposed edges receive a stone reveal.
 const idx=(i,j)=>i*128+j;
 function field(i,j){
  const x=lo+i*cell,z=z0+j*cell,q=center(x),v=abs(z-q.z),w=radius(x);
  const r=v/w,hall=volume(x),t=M.height(x,z),jag=noise(x*.182,z*.219),mass=noise(x*.047,z*.037);
  const crown=13.61+20*hall+2.26*sin(.216*x)+1.32*sin(.397*x+.26*z);
  const underside=q.y+crown*sqrt(max(0,1-r*r))+(jag-.5)*2.76;
  const foot=min(t-5.38,q.y-7.3);
  const b=L(underside,foot,S(.81,1.081,r));
  const toe=S(w+5.43,w+12.83,v);
  const ridge=q.y+crown+7.43+8.31*mass+1.086*sin(.547*x+.193*z)+1.83*jag-v*.51;
  const end=max(0,min(x-lo,hi-x));
  const top=max(b+2.15,L(t-3.51,ridge,toe*S(-4.8,9.,end)));
  return {x,z,t,b,top,r,w,q,hall}
 }
 function eye(x,z){
  return ((x+1186)/5.78)**2+((z+724)/4.93)**2<1||((x+1154)/4.153)**2+((z+713)/3.05)**2<1
 }
 const corners=new Map();
 function vert(i,j){const k=idx(i,j);if(!corners.has(k))corners.set(k,field(i,j));return corners.get(k)}
 const point=(p,axis)=>[p.x,p[axis],p.z];
 function buildShell(){
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const x=lo+(i+.5)*cell,z=z0+(j+.5)*cell,p=center(x);
   if(abs(z-p.z)>radius(x)+13.59||eye(x,z))continue;
   // Keep the outer toe clear of the high return path.
   if(x>-1146&&z< -745.2)continue;
   const v=[vert(i,j),vert(i+1,j),vert(i+1,j+1),vert(i,j+1)];
   const high=max(...v.map(a=>a.top)),low=min(...v.map(a=>a.top)),b=min(...v.map(a=>a.b));
   if(v.every(q=>q.t>q.top+1.01))continue;
   tiles.set(idx(i,j),{i,j,v,low,high,b});
   bounds10(x,z,cell+.014,cell+.014,b-.087,low,'grottoRoof');
   M.protect(x,z,1.54,high+.45)
  }
  const mid=zone('西脊 · 侵蚀岩肩',-1185,166,-718,549,true);
  const room=zone('西脊 · 洞顶和天窗',-1185,166,-718,188,true);
  for(let {i,j,v} of tiles.values()){
   const top=v.map(a=>point(a,'top')),b=v.map(a=>point(a,'b'));
   const grey=hash(i,j),warmth=hash(i>>1,j>>1);
   const c=grey<.15?0x858278:grey<.87?0x898980:0x8b8b82;
   // R8.face uses the 0-2 diagonal.
   mid.face(top[0],top[3],top[2],top[1],c,outer);
   room.face(...b,warmth>.46?0x8e8b83:0x898782,rock);
   for(let [k,u,w] of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]]){
    if(tiles.has(idx(i+u,j+w)))continue;
    const l=(k+1)%4;
    mid.face(b[k],top[k],top[l],b[l],0x82796f,rock)
   }
  }
  mid.end();room.end();
  // Natural walkers and jets see the exact upper triangle only when they
  // are above the solid interval. A hiker below it stays on the original DEM.
  game.surface((x,z,y)=>{
   if(x<lo||x>=hi||z<z0||z>=z0+rows*cell)return null;
   const u=(x-lo)/cell,w=(z-z0)/cell,i=Math.floor(u),j=Math.floor(w),q=tiles.get(idx(i,j));
   if(!q||y<q.low-.427)return null;
   const [a,b,c,d]=q.v,r=u-i,s=w-j;
   const h=r>s?a.top+r*(b.top-a.top)+s*(c.top-b.top):a.top+s*(d.top-a.top)+r*(c.top-d.top);
   return max(M.height(x,z),h)
  })
 }
 // A rail is also the continuous physical boundary. All slabs are built
 // from the graded samples. No height override is necessary for the path.
 function buildPath(){
  const pretty=(p,k,dy)=>[p.x+k*p.u,p.y+dy,p.z+k*p.v];
  const cull=[];
  for(let first=0;first<n;first+=104){
   const last=min(n,first+104),o=samples[(first+last)>>1];
   const m=zone('峡谷 · 踏步与铁木栈道',o.x,o.y,o.z,221,true);
   const f=zone('护索、接头和遮光灯',o.x,o.y,o.z,66);
   const far=zone('栈道 · 远段',o.x,o.y,o.z,426);cull.push({far:far.parent,near:m.parent});
   for(let i=first;i<last;i++){
    const a=samples[i],b=samples[i+1],x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.y+b.y)*.5;
    const h=hypot(b.x-a.x,b.z-a.z),w=(a.w+b.w)*.5,ang=Math.atan2(b.x-a.x,b.z-a.z);
    const bridge=a.bridge,exposed=y-M.height(x,z)>1.44;
    const deck=bridge||exposed;
    m.panel(x,y-.105,z,w*2+.023,.21,h+.018,deck?(i%5?0xa48b71:0x967b61):0xb3a796,deck?timber:rock,0,[0,ang,0]);
    bounds10(x,z,w*2+.012,h+.032,y-.244,y,'slab',ang);
    if(min(a.d,length-a.d)<4.8)floorArea(x,z,w*2+1.234,h+.176,ang/rad,y-.231);
    if(i%2===0){
     const j=min(n,i+2),v=samples[j];
     far.face(pretty(a,a.w,0),pretty(v,v.w,0),pretty(v,-v.w,0),pretty(a,-a.w,0),0x867567,R8.plain)
    }
    if(i%2===0){
     const j=min(n,i+2),v=samples[j];
     for(let k of [-1,1])m.face(pretty(a,a.w*k,-.19),pretty(v,v.w*k,-.19),pretty(v,v.w*k,-.439),pretty(a,a.w*k,-.439),iron,steel)
    }
    if(i%5!==0||min(a.d,length-a.d)<4.45)continue;
    const q=samples[min(n-11,i+5)];
    if(q.d<=a.d)continue;
    for(let k of [-1,1]){
     const p=pretty(a,k*a.w,0),r=pretty(q,k*q.w,0);
     const line=(u,v)=>m.pole(pretty(a,k*a.w,u),pretty(q,k*q.w,u),v,iron,steel,6);
     line(1.13,.039);line(.107,.025);
     m.panel(p[0],p[1]+.548,p[2],.067,1.17,.067,iron,steel);
     const angle=Math.atan2(r[0]-p[0],r[2]-p[2]);
     bounds10((p[0]+r[0])/2,(p[2]+r[2])/2,.101,hypot(r[0]-p[0],r[2]-p[2])+.035,min(a.y,q.y)-.235,max(a.y,q.y)+1.167,'rail',angle);
     for(let u of [.364,.621,.878])f.pole(pretty(a,k*a.w,u),pretty(q,k*q.w,u),.009,0xb8ac91,steel,4);
     if(i%20===0){
      m.panel(p[0],p[1]+.879,p[2],.142,.334,.142,iron,steel);
      m.panel(p[0],p[1]+.892,p[2],.146,.186,.146,warm,light);
      m.panel(p[0],p[1]+1.069,p[2],.159,.045,.159,brass,steel);
      f.disc(p[0],p[1]+.042,p[2],.096,.068,brass,steel,8)
     }
    }
   }
   m.end();f.end();far.end()
  }
  return cull
 }
 function structure(){
  // Tie the viaduct into the actual slope. The 38 m central span has no
  // intermediate pier in the pool: two ribs land on the opposing ledges.
  for(let i=10;i<n-15;i+=20){
   const p=samples[i];if(p.x> -1198&&p.x< -1149&&p.z> -740)continue;
   const q=samples[min(i+20,n-1)],m=zone('岩锚 · 斜撑',p.x,p.y,p.z,183);
   for(let k of [-1,1]){
    const x=p.x+.851*k*p.u,z=p.z+.851*k*p.v,t=M.height(x,z)-1.14;
    const h=p.y-t;if(h<1.51)continue;
    const base=[x,t,z],top=[x,p.y-.164,z];
    m.pole(base,top,.146,iron,steel,8);
    m.pole(base,[x,t+1.788,z],.333,ash,rock,9);
    bounds10(x,z,.292,.292,t,p.y-.166);
    if(h>3.1)for(let j of [-1,1]){
     const a=at(p.d+2.93*j,.851*k,-.217);
     m.pole([x,p.y-min(4.796,h*.873),z],a.toArray(),.112,iron,steel,7)
    }
    for(let b=4;b<h-1.4;b+=5.611)m.pole([x,p.y-b,z],[p.x-.851*k*p.u,p.y-b-3.406,p.z-.851*k*p.v],.069,iron,steel,6)
   }
   m.end()
  }
  const m=zone('跨涧桥 · 桥拱',-1175,145,-718,231,true);
  for(let k of [-1,1]){
   const start=byX(-1198.52).d,end=byX(-1148.22).d;
   const rib=(j,dy=0)=>at(L(start,end,j/34),k*1.104,-.669-13.241*((j-17)/17)**2+dy);
   for(let j=0;j<34;j++){
    const p=rib(j),q=rib(j+1),d=L(start,end,j/34);
    m.pole(p.toArray(),q.toArray(),.322,0x544d40,steel,10);
    bounds10((p.x+q.x)/2,(p.z+q.z)/2,.633,hypot(p.x-q.x,p.z-q.z)+.133,min(p.y,q.y)-.318,max(p.y,q.y)+.317,'arch',Math.atan2(q.x-p.x,q.z-p.z));
    if(j%2===0){
     const b=at(d,k*1.104,-.217);
     m.pole(p.toArray(),b.toArray(),.079,brass,steel,8);
     m.pole(p.toArray(),at(L(start,end,(j+1)/34),k*1.104,-.33).toArray(),.054,iron,steel,6)
    }
   }
  }
  m.end()
 }
 // The joint lines under the actual DEM skin and the concave roof share
 // its diagonal. Attach to this surface, including on the steep saddle.
 function underside104(x,z){
   const u=(x-lo)/cell,w=(z-z0)/cell,i=Math.floor(u),j=Math.floor(w),q=tiles.get(idx(i,j));
   if(!q)return null;
   const [a,b,c,d]=q.v,r=u-i,s=w-j;
   return r>s?a.b+r*(b.b-a.b)+s*(c.b-b.b):a.b+s*(d.b-a.b)+r*(c.b-d.b)
 }
 const minerals104=[];
 function mineral(){
   const floor=zone('石桥下 · 旧河床',-1185,156,-718,173);
   const floorVertex=(x,z)=>[x,M.height(x,z)+.084,z];
   for(let x=lo;x<hi;x+=2)for(let z=-748;z< -684;z+=2){
      if(abs(z+1-curve(x+1))>radius(x+1)+3.45)continue;
      floor.face(floorVertex(x,z),floorVertex(x,z+2),floorVertex(x+2,z+2),floorVertex(x+2,z),0x756958,rock)
   }
   floor.end();
   const seams=[
     [-1256,-1,'beds',.83,.86,1.32],[-1255,1,'fall',.87,.77,1.29],
     [-1248,1,'fan',1.27,.73,1.46],[-1246,-1,'cut',.94,.94,1.42],
     [-1241,-1,'crest',1.04,1.07,.8],[-1234,-1,'drip',1.37,.89,1.48],
     [-1231,-1,'drip',.84,.93,1.13],[-1233,-1,'beds',1.14,1.38,1.09],
     [-1228,1,'fall',1.13,.83,.92],[-1222,-1,'fan',1.06,1,1.49],
     [-1214,1,'veil',1.34,.937,1.27],[-1209,-1,'beds',1.33,1.16,1.74],
     [-1206,1,'spire',1.03,1.07,1.32],[-1201,1,'cut',1.24,1.17,1.31],
     [-1196,-1,'fall',1.41,1.08,1.41],[-1193,1,'fan',1.64,1.37,1.76],
     [-1184,1,'spire',1.14,1.33,1.62],[-1179,1,'rim',1.08,1.08,1.11],
     [-1175,1,'fall',.79,.63,.67],[-1173,-1,'cut',1.12,1.22,1.21],
     [-1169,1,'fan',1.38,1.17,1.94],[-1165,1,'fork',.78,.82,1.06],
     [-1164,-1,'crest',1.04,1.18,1.84],[-1157,-1,'fan',1.23,.88,1.57],
     [-1151,-1,'beds',1.07,1.02,1.35],[-1146,1,'fall',1,.77,.87],
     [-1138,1,'veil',1.13,.89,1.02],[-1134,1,'fan',.99,.77,1.16],
     [-1135,-1,'beds',.92,.91,1.32],[-1128,-1,'drip',.99,.71,1.25],
     [-1124,1,'cut',1.13,.97,1.12],[-1117,1,'fall',.87,.56,1.07],
     [-1116,-1,'beds',.96,.77,1.24]
   ];
   for(let k=0;k<5;k++){
     const a=lo+k*30,b=a+30,items=[];
     for(const [mid,side,id,sx,sy,sz]of seams){
       if(mid<a||mid>=b)continue;
       const p=center(mid),w=radius(mid),droplet=id==='drip'||id==='crest',fold=id==='veil';
       const basin=id==='rim'||id==='fork',deep=volume(mid)>.42;
       const reach=basin?8.9:w*(droplet?.545:fold?.821:.899);
       const datum=deep&&side===1?waterY:p.y-.684;
       const shade=new T.Color(deep?0xdaebec:0xfff9ea).multiplyScalar(droplet||fold?1.39:1.08);
       items.push({side,id,color:shade,warp(v,x,y,h,u0,v0){
         const X=clamp(mid+sx*x,lo+.02,hi-.02),q=center(X),r=radius(X);
         const dx=(reach+.33*(r-w))-sy*y;
         const off=2.86+.5*(dx-2.86+sqrt((dx-2.86)**2+.09)),z=q.z+side*off;
         const c=underside104(X,z);
         let Y=datum+h*sz;
         if(droplet){
           const top=underside104(X,q.z+side*reach)??q.y+9.12;
           Y=max(q.y+2.83,top+h*sz);
           if(c!==null)Y=L(Y,max(Y,c+.734),S(.287,.044,v0))
         }else if(fold){
           Y=q.y+6.01+h*sz+.25*sin(X*1.88);
           if(c!==null)Y=L(Y,max(Y,c+.492),S(.363,.02,v0))
         }else if(!basin){
           const bed=M.height(X,z);
           const toe=min(bed-.562,datum-1.28);
           Y=L(toe,Y,S(-1.963,.02,h));
           if(id==='fan')Y+=.45*S(1,6,h)*sin(.88*X)
         }
         v.set(X,Y,z)
       }})
     }
     const x=a+15,p=center(x);
     const groupK=group('峡廊 · 贴壁沉积 '+(k+1),root);
     drawSets.push({node:groupK,x,y:p.y,z:p.z,r:149});
     const batch=Cave104.batch(groupK,'节理 · 灰岩与流石',rock,items);
     batch.select(true);
     minerals104.push({x,batch});
     // Use a conservative collision raster from both finished meshes.
     // Keep the original deck, lateral cables and flight intervals intact.
     const bins=new Map();
     for(const geometry of [batch.near,batch.far]){
        const pos=geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i);
          if(Y<M.height(X,Z)-.14)continue;
          const u=Math.floor(X),v=Math.floor(Z),key=u*2048+v,bt=bins.get(key);
          if(!bt)bins.set(key,[u+.5,v+.5,Y,Y]);
          else {bt[2]=min(bt[2],Y);bt[3]=max(bt[3],Y)}
        }
     }
     for(const [x,z,bottom,top]of bins.values()){
        if(abs(z-curve(x))<2.416)continue;
        bounds10(x,z,1.012,1.012,bottom-.102,top+.069,'speleothem')
     }
   }
 }
 // Oblique, reduced-resolution reflection of this cave alone. Geometry is
 // shared; a capture never recurses into the island or its sea mirrors.
 // Faint daylight suspended in the humid air. The two light shafts have
 // a soft centre, radial falloff and boundaries at the actual roof openings.
 function lightshafts(){
  const shader=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{night:nightMix,cloud:{value:lut},tm:clock},
   vertexShader:`varying vec2 v;varying vec3 world;
     void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;
     gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:`uniform float night,tm;uniform sampler2D cloud;varying vec2 v;varying vec3 world;
    void main(){
     float f=pow(max(.0,1.-abs(2.*v.x-1.)),1.59);
     float grain=texture2D(cloud,vec2(v.x*.36+tm*.001,v.y*.024)).g;
     float edge=smoothstep(.0,.46,v.y)*(1.-smoothstep(.847,1.,v.y));
     float fog=f*edge*(.043+.11*grain)*smoothstep(1.,7.,distance(world,cameraPosition));
     gl_FragColor=vec4(.624,.823,.94,fog*(1.-.929*night));
    }`
  });
  const layer=group('天井 · 潮湿光束',root);
  drawSets.push({node:layer,x:-1174,y:162,z:-717,r:111});
  for(let [x,z,h,r] of [[-1186,-724,50.5,5.64],[-1154,-713,42,3.46]]){
   for(let i=0;i<4;i++){
    const g=new T.PlaneGeometry(r*2.73,h,6,15),a=g.attributes.position;
    for(let j=0;j<a.count;j++){
     const u=a.getX(j),v=a.getY(j)+h/2,t=v/h;
     a.setXYZ(j,x+u*cos(i*PI/4)*(1.53-.94*t)+3.12*(1-t),waterY+v,z+u*sin(i*PI/4)*(1.53-.94*t)+1.421*(1-t))
    }
    R8.draw(layer,g,shader,'水汽与天光',false)
   }
  }
 }
 function pool(){
  const mirror=new T.WebGLRenderTarget(384,240,{depthBuffer:true,minFilter:T.LinearFilter});
  const view=new T.PerspectiveCamera(),eye=new V(),look=new V(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();
  const matrix={value:new T.Matrix4()},ready={value:0},sky=new T.Scene(),trees=[];
  sky.background=new T.Color(0x425a62);
  const lamp=new T.HemisphereLight(0x939eaa,0x465653,.531);sky.add(lamp);
  let captured=-100,prev=new V();
  const mat=new T.ShaderMaterial({uniforms:{rt:{value:mirror.texture},M:matrix,ready,clock,night:nightMix,flakes:{value:lut}},side:T.DoubleSide,
   vertexShader:`varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D rt,flakes;uniform mat4 M;uniform float clock,ready,night;varying vec3 wp;
    void main(){
      vec2 p=wp.xz;vec3 a=texture2D(flakes,p*.045+clock*.0061).rgb;
      float h=cos(p.x*3.45+p.y*.816+a.x*4.+clock)+sin(p.y*4.03+a.y*4.1+clock*.816);
      vec4 u=M*vec4(wp,1.);vec2 v=u.xy/max(.001,u.w)*.5+.5+vec2(a.y-.5,h)*.0068;
      vec3 base=mix(vec3(.008,.064,.074),vec3(.026,.261,.247),a.r);
      vec3 refl=texture2D(rt,clamp(v,.001,.999)).rgb;
      float fres=pow(1.-clamp(normalize(cameraPosition-wp).y,0.,1.),3.);
      float on=ready*step(.001,u.w)*step(.0,min(min(v.x,v.y),min(1.-v.x,1.-v.y)));
      vec3 color=mix(base,refl*.91+base*.182,(.497+.44*fres)*on);
      vec2 offset=p+vec2(1183.,722.6);
      float skylight=exp(-.045*dot(offset,offset));
      float ripple=texture2D(flakes,p*.248+clock*.009+h*.031).g;
      float sparkle=smoothstep(.619,.926,.51*ripple+.483*a.r+.126*h);
      color*=.812-.467*night;
      color+=vec3(.097,.211,.198)*(.27+.83*skylight)*(1.-.87*night)*(.51+ripple+.92*sparkle);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const m=zone('天光潭 · 镜面',-1176,waterY,-718,112);
  // A gently scalloped pool boundary follows the natural depression.
  const edge=j=>[-1176+27.58*cos(j*TAU/62),waterY,-718+11.21*sin(j*TAU/62)];
  const surface=m.end(),pond=new T.BufferGeometry(),ring=[-1176,waterY,-718],triangles=[];
  for(let i=0;i<62;i++){ring.push(...edge(i));triangles.push(0,(i+1)%62+1,i+1)}
  pond.setAttribute('position',new T.Float32BufferAttribute(ring,3));pond.setIndex(triangles);
  R8.draw(surface,pond,mat,'天光潭 · 水镜',false);
  for(let j=-13;j<=13;j++){
   const z=-718,h=11.21*sqrt(1-(j/13.74)**2);
   bounds10(-1176+j*2,z,2.01,h*2,waterY-.618,waterY-.366,'slab')
  }
  detailCallbacks.push((camera,quality,always)=>{
   ready.value=0;
   if(quality===0||!surface.visible||camera.position.y<=waterY+.087||hypot(camera.position.x+1176,camera.position.z+718)>46)return;
   ready.value=1;
   if(!always&&state.time-captured<.144&&state.time>captured&&prev.distanceToSquared(camera.position)<1.15)return;
   if(!trees.length){
    for(const p of drawSets)if(p.node!==surface&&hypot(p.x+1176,p.z+718)<64){
     const c=p.node.clone();sky.add(c);trees.push(c)
    }
   }
   const rt=ren.getRenderTarget(),shadows=ren.shadowMap.needsUpdate;
   eye.copy(camera.position);eye.y=waterY*2-eye.y;camera.getWorldDirection(look);look.y*=-1;
   view.copy(camera);view.position.copy(eye);view.up.set(0,1,0).applyQuaternion(camera.quaternion);view.up.y*=-1;
   view.lookAt(look.add(eye));view.updateProjectionMatrix();view.updateMatrixWorld();
   matrix.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
   plane.normal.set(0,1,0);plane.constant=-waterY;plane.applyMatrix4(view.matrixWorldInverse);
   clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
   const a=view.projectionMatrix.elements,sg=Math.sign;
   q.set((sg(clip.x)+a[8])/a[0],(sg(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
   clip.multiplyScalar(2/clip.dot(q));a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w;
   try{ren.shadowMap.needsUpdate=false;ren.setRenderTarget(mirror);ren.clear();ren.render(sky,view)}
   finally{ren.setRenderTarget(rt);ren.shadowMap.needsUpdate=shadows}
   captured=state.time;prev.copy(camera.position)
  })
 }
 const collected=new Set(),picks=[
  {x:-1238,title:'垂石廊',question:'沿洞顶的细槽向下看。哪一种沉积是从洞顶垂下来的？',choices:['钟乳石','石笋'],answer:0,detail:'水滴在裂缝下留下矿物，一圈一圈向下延长。',side:-1,tilt:.693},
  {x:-1178,title:'天光潭',question:'桥下的倒影从哪里得到白昼的亮光？',choices:['栈道的地灯','穹顶坍塌后留下的天窗'],answer:1,detail:'抬头能沿着天窗看见天空。再低头，水面也映着这束光。',side:-1,tilt:-1.224},
  {x:-1141,title:'石幔厅',question:'岩壁上起伏的褶皱，最像哪种水流留下的踪迹？',choices:['贴壁流过的薄水膜','沿河滚落的砾石'],answer:0,detail:'水沿倾斜岩面滑过，矿物沿着水的边缘慢慢积起。',side:1,tilt:.369}
 ];
 function lookAtSite(site){
  const {side,tilt,title,x}=site,d=byX(x).d,a=at(d,site===picks[1]?side*1.568:-side*.36),s={
   kind:'rest9',title:'潮声石窟 · '+title,pad:true,exit:{...P},
   buttons:[['KeyE','回到栈道',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot('潮声石窟 · '+title)],['KeyF',()=>torchOn?'关手电':'开手电',()=>{torchOn=!torchOn}]]
  };
  s.tick=(dt,j)=>{s.pan+=j.h*dt;s.tilt=clamp(s.tilt+j.v*dt,-1.23,1.21);Trips.status(title+'　'+collected.size+' / 3','拖动环顾 · 空格留影 · F 切换手电')};
  s.lens=()=>Trips.camera(a.x,a.y+(site===picks[1]?1.686:1.721),a.z,heading(d)+side*(site===picks[1]?1.264:.989)+s.pan,tilt+s.tilt,67);
  Trips.begin(s)
 }
 function inspect(i){
  const p=picks[i];
  const done=collected.has(i);
  Trips.pick(p.title+' · '+collected.size+' / 3',done?p.detail:p.question,[
   ...(!done?p.choices.map((label,j)=>[label,'选择答案',()=>{
     if(j!==p.answer){toast('再看看岩壁、水面和光的来向。');return}
     collected.add(i);chime();
     Trips.pick(collected.size===3?'三处观察完成':p.title+' · 已记录',p.detail,[
      ['观察与留影','拖动环顾，按空格存入纪念册',()=>lookAtSite(p),true],
      ['继续步行',collected.size===3?'沿栈道可从另一端回到山脊。':'下一块铜牌旁还有一处观察点。',()=>{}]
     ])
   }]):[]),
   ['观察与留影','拖动环顾，按空格留影',()=>lookAtSite(p),true],
   [torchOn?'关手电':'开手电','照亮视线前方的岩石',()=>{torchOn=!torchOn}],
   ...(collected.size===3?[['重新观察','重置这轮的三处记录',()=>{collected.clear();inspect(i)}]]:[])
  ])
 }
 function sign(d,title,en,side,fn,width=1.75){
  const p=at(d),k=side*1.585,a=at(d,k),b=heading(d),m=zone('地质导览 · '+title,a.x,a.y,a.z,49);
  const rot=PI*.5-b+(side>0?PI:0);
  m.panel(a.x,a.y+.774,a.z,.081,1.512,.081,iron,steel);
  m.panel(a.x,a.y+1.438,a.z,width+.076,width*.27+.046,.083,brass,steel,0,[0,rot,0]);
  R8.plaque(m.parent,a.x+.049*sin(rot),a.y+1.438,a.z+.049*cos(rot),title,en,width,rot,{bg:'#223734',rim:'#c09d65',ink:'#eee9db'});
  bounds10(a.x,a.z,.137,.137,a.y,a.y+1.51);
  m.end();
  actions.push(R8.action(p.x,p.y,p.z,2.614,title+' · 导览',fn,()=>abs(P.y-p.y)<1.191,.433))
 }
 function guide(){
  picks.forEach((p,i)=>sign(byX(p.x).d,p.title,'0'+(i+1)+'     /     '+['D R I P S T O N E','S K Y L I G H T','D R A P E R Y'][i],-p.side,()=>inspect(i),1.418));
  for(let j=0;j<2;j++){
   const entry=j?byX(hi).d+5.677:byX(lo).d-6.178,exit=j?length-7.32:7.32;
   for(let d of [entry,exit])sign(d,j?'潮声石窟 · 东':'潮声石窟 · 西','C A V E   /   '+(j?'E A S T':'W E S T'),j?-1:1,()=>{
    Trips.pick('潮声石窟 · 山脊支线','沿木栈道走过洞厅和天光潭。三个观察点可从任一端依次探访。',[
     ['沿栈道指路','前往另一端的洞口',()=>navigateTo(j?'grottoWest':'grottoEast'),true],
     [torchOn?'关手电':'开手电','在岩洞内照亮前方',()=>{torchOn=!torchOn}],
     ['洞内观察　'+collected.size+' / 3',picks.map((a,i)=>(collected.has(i)?'✓ ':'')+a.title).join('　'),()=>toast('找到沿途铜牌，靠近后按 E 开始观察。')]
    ])
   });
   const p=at(entry),id=j?'grottoEast':'grottoWest';
   Trips.point(id,j?'潮声石窟东口':'潮声石窟西口',p.x,p.y,p.z,heading(entry)+(j?PI:0),.072,'西脊步道支线。沿灯光进入峡廊，寻找三处地质观察点。',3.58);
   entries10.push(id)
  }
  const d=byX(-1178).d,p=at(d);
  Trips.point('grottoPool','天光潭石桥',p.x,p.y,p.z,heading(d)-.563,-.19,'站在石桥中央，抬头找天窗，再看桥下的倒影。',3.2);
  entries10.push('grottoPool')
 }
 const wallIndex=bounds.length;
 buildShell();const coarse=buildPath();structure();mineral();guide();
 detailCallbacks.push((camera,q)=>{
  const e=camera.position;
  const region=abs(e.x+1204)<727&&abs(e.z+726)<615&&e.y<710;
  root.visible=region;
  if(!region)return;
  const scale=q===0?.817:q===1?.923:1;
  for(const a of drawSets)a.node.visible=(e.x-a.x)**2+(e.y-a.y)**2+(e.z-a.z)**2<(a.r*scale)**2;
  for(const a of coarse)if(a.near.visible)a.far.visible=false;
  for(const {x,batch}of minerals104)batch.select(q>0&&abs(e.x-x)<(q===2?49:31));
  flood.value=+torchOn;clock.value=state.time
 });
 pool();lightshafts();
 return {path,root,entries:entries10,actions,tiles,picks,collected,inspect,minerals104,wallCount:bounds.length-wallIndex,get torch(){return torchOn}}
})();
