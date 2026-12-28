// Cloudfall · salt-water karst crossing. All coordinates, including the
// pocket scene, are survey metres in the same world frame as the mountain.
// This pure function is hoisted for the vegetation pass before either quay.
function karstReserve10(x,z,r=0){
  if(x< -1152-r||x> -407+r||z> -120+r||z< -312-r)return false;
  return x>=-463-r&&x<=-433+r&&z>=-188-r&&z<=-141+r||
    x>=-449-r&&x<=-410+r&&z>=-141-r&&z<=-130+r||
    x>=-1144-r&&x<=-1128+r&&z>=-307-r&&z<=-259+r||
    x>=-1125-r&&x<=-1051+r&&z>=-276-r&&z<=-237+r
}
const Karst10=(()=>{
 'use strict';
 const {group,model,plain,brushed,ipe,oak,wool,travertine,softGlass,luminous,draw,lerp:L,smooth:S,hash,noise:N}=R8;
 const root=group('云瀑地下河 · 双埠'),keep=frame.clone();setFrame();
 const {sin,cos,sqrt,hypot,max,min,abs,pow,exp,atan2,PI}=Math,tau=PI*2;
 const amber=0xf5c87e,opal=0xffdb9e,bronze=0x7d5c38,brass=0xc8a66a,steel=0x585f59,
   teak=0x9a6642,timber=0x63452e,oakTint=0xc7a27a,pale=0xe5dfcf,deep=0x132f33,
   green=0x215050,jade=0x648677,sand=0xb9a78d,cream=0xeee1be,terra=0xa85032;
 const sigmoid=(x,c,w)=>exp(-(((x-c)/w)**2)),unit=t=>clamp(t,0,1);
 const rnd=seed=>(a=0,b=1)=>L(a,b,(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const ground=(x,z)=>max(groundY(x,z),Massif.height(x,z));
 const H=.66,offset=3.85;
 const stops=[
   {id:'karstEast',title:'泊云埠',x:-441.5,z:-136,a:0,y:H,yaw:-PI/2,end:28.15,h:1.794},
   {id:'karstWest',title:'西湾埠',x:-1136,z:-269,a:PI/2,y:H,yaw:PI,end:33.21,h:1.606}
 ];
 for(let o of stops){
   o.at=(x,y,z)=>new V(o.x+x*cos(o.a)+z*sin(o.a),y,o.z-x*sin(o.a)+z*cos(o.a));
   o.berth=o.at(-offset,0,0);o.land=o.at(o.end,o.h,0)
 }
 const line=[
   [-445.35,-136],[-445.35,-142.8],[-447.34,-153.75],[-449.12,-167.4],
   [-451.8,-181.14],[-462.69,-196.23],[-479.16,-209.4],[-494.12,-227.63],
   [-500.36,-254.1],[-523.23,-276.31],[-555.51,-287.25],[-605.42,-279.21],
   [-648.16,-303.3],[-677.15,-351.14],[-702.39,-382.4],[-746.13,-402.19],
   [-797.64,-393.71],[-831.72,-394.56],[-874.8,-415.4],[-916.47,-428.21],
   [-953.28,-416.46],[-983.14,-383.26],[-995.17,-350.32],[-997.4,-309.41],
   [-1015.14,-282.08],[-1037.47,-264.76],[-1065.73,-255.01],[-1086.25,-254.86],
   [-1102.11,-257.54],[-1116.37,-263.22],[-1127.71,-265.15],[-1136,-265.15]
 ];
 const curve=new T.CatmullRomCurve3(line.map(([x,z])=>new V(x,0,z)),false,'centripetal');
 curve.arcLengthDivisions=2600;curve.updateArcLengths();
 const length=curve.getLength();
 const radialCount=48,stationCount=Math.ceil(length/.432),ds=length/stationCount;
 const axis=Array.from({length:stationCount+1},(_,i)=>{
   const p=curve.getPointAt(i/stationCount),t=curve.getTangentAt(i/stationCount);
   return {x:p.x,z:p.z,dx:t.x,dz:t.z}
 });
 // Constant chainage for geometry, steering, the moving lens and both peers.
 function section(d){
   const s=clamp(d,0,length),n=s/ds,i=min(stationCount-1,Math.floor(n)),u=n-i,
     a=axis[i],b=axis[i+1],tx=L(a.dx,b.dx,u),tz=L(a.dz,b.dz,u),h=hypot(tx,tz),
     dx=tx/h,dz=tz/h,x=L(a.x,b.x,u)+(d-s)*dx,z=L(a.z,b.z,u)+(d-s)*dz;
   return {x,z,dx,dz,d,yaw:atan2(dx,-dz),at:(v,y,t=0)=>new V(x-v*dz+dx*t,y,z+v*dx+dz*t)}
 }
 const point=(d,x=0,y=0,t=0)=>section(d).at(x,y,t);
 const gates=[{d:20.54,dir:1,start:9.6,back:53.4},{d:length-49.18,dir:-1,start:37.18,back:93.6}];
 const album=[
    ['泊云水帘',.025],['绢石峡',.123],['碧潭飞练',.224],['玉笋林',.334],['日光穹厅',.489],
    ['星沙回廊',.614],['镜谷双瀑',.742],['流金石幕',.864],['西湾石门',.959]
 ];
 const scenes=album.map(([name,t])=>({name,d:t*length}));
 function vault(d){
   const f=d/length;
   const hall=sigmoid(f,.488,.058),fern=sigmoid(f,.22,.04),twin=sigmoid(f,.748,.04),
     amberRoom=sigmoid(f,.868,.028),spire=sigmoid(f,.341,.053);
   const opening=S(.033,.08,f)*S(.936,.879,f);
   const w=5.417+opening*(2.974+1.342*sin(d*.054+.6)+1.274*sin(d*.019)+
     15.8*hall+8.93*fern+8.616*twin+4.443*amberRoom+3.7*spire);
   const h=7.998+opening*(5.621+3.182*sin(.046*d-.91)+2.124*cos(.09*d)+
     37.416*hall+14.091*fern+12.859*twin+5.381*amberRoom+8.238*spire);
   return {w,h,hall,fern,twin,amberRoom,spire,opening}
 }
 const route={length,line,point,section,vault,scenes,gates};

 // Low landings take their height from each shore. The inner face of each
 // jetty remains open for the boat, but the boat has its own removable hull.
 function station(o,id){
   const quay=group('地下河 · '+o.title,root,o.x,0,o.z,o.a),m=model(quay,false),
   fine=R8.visibility(group('滑轮与栈板五金',quay),o.x,2,o.z,93),n=model(fine,false);
   o.group=quay;
   const block=(x,z,w,d,b,t,kind='post')=>{
     const p=o.at(x,0,z);bodyAt(p.x,p.z,w,d,b,t,kind,o.a/rad)
   };
   const slab=(x,z,w,d,h,t)=>{
     const p=o.at(x,0,z);R8.floor(p.x,p.z,w,d,h,t,o.a/rad)
   };
   const base=(x,z,w,d,y,t,mat,c)=>m.panel(x,y-.5*t,z,w,t,d,c,mat);
   function upright(x,z,top=1.796,w=.118){
     const p=o.at(x,0,z),bottom=ground(p.x,p.z)-.46;
     m.disc(x,(bottom+top)/2,z,w,top-bottom,timber,ipe,12);
     m.disc(x,top-.172,z,w*1.108,.224,bronze,brushed,16);
     m.disc(x,top-.11,z,w*1.049,.067,opal,luminous,12);
     n.disc(x,top,z,w*1.084,.038,brass,brushed,16);
     block(x,z,2.13*w,2.13*w,bottom,top+.014)
   }
   function rail(a,b){
     const [x,y,z]=a,[u,h,v]=b;
     for(let k of [.236,.511,.817,1.067])m.pole([x,y+k,z],[u,h+k,v],k>1?.045:.012,k>1?oakTint:brass,k>1?oak:brushed,8);
     const A=o.at(x,0,z),B=o.at(u,0,v);
     railBody([A.x,A.z],[B.x,B.z],.108,min(y,h)-.038,max(y,h)+1.123)
   }
   slab(.953,0,6.786,8.728,H,.442);
   base(.953,0,6.786,8.728,H-.077,.393,ipe,timber);
   for(let i=0;i<32;i++){
     const x=-2.438+(i+.5)*6.786/32;
     base(x,0,.203,8.58,H,.088,oak,i%3?0xa2876c:0x99775a);
     for(let k of [-1,1])n.disc(x,H+.003,k*4.144,.012,.009,brass,brushed,7)
   }
   for(let s of [-1,1]){
     m.panel(.946,H-.01,s*4.313,6.811,.115,.147,teak,ipe);
     m.panel(-2.461,H-.221,s*2.177,.149,.341,4.351,deep,brushed);
     n.panel(-2.552,H-.189,s*2.21,.044,.047,4.318,brass,brushed);
     rail([-2.319,H,1.248*s],[-2.319,H,4.217*s]);
     rail([-2.319,H,4.217*s],[4.201,H,4.217*s]);
     rail([4.201,H,4.217*s],[4.201,H,1.532*s]);
     for(let x of [-2.315,-.254,2.056,4.209])upright(x,4.215*s,1.819);
     upright(-2.315,s*1.247,1.793,.093);
     upright(4.204,1.526*s,1.805,.113);
     for(let z of [1.343,3.691])n.hoop(-2.329,1.24,s*z,.133,.016,bronze,brushed,'x',20);
     for(let i=0;i<3;i++)n.hoop(-2.319,1.029+i*.024,1.248*s,.103,.014,linen10,wool,'y',16);
     // Tapered fieldstone abutments, long brass toe strips.
     for(let x of [-.916,3.58]){
       m.panel(x,H+1.561,s*3.487,.218,3.177,.218,green,ipe);
       block(x,s*3.487,.327,.327,H,4.107);
       m.panel(x,H+.206,s*3.487,.367,.416,.367,sand,travertine,.026);
       m.panel(x,1.156,s*3.487,.288,.128,.288,bronze,brushed);
       m.pole([x,3.103,3.487*s],[x,3.917,2.597*s],.065,teak,ipe,9)
     }
     for(let u of [.169,1.527,2.845])for(let z of [2.979,3.516]){
       n.panel(u,.893,z*s,.082,.466,.09,bronze,brushed)
     }
     for(let i=0;i<5;i++)m.panel(1.441,1.116,s*(2.941+i*.137),3.292,.103,.126,teak,oak);
     m.panel(1.441,1.548,3.661*s,3.292,.496,.087,timber,ipe);
     m.panel(1.441,1.213,3.191*s,3.075,.095,.569,id?0x5e7e76:0xa38964,wool,.038);
     block(1.441,3.271*s,3.312,.877,H,1.817,'seat');
     for(let i of [-1,1]){
       const x=1.369+1.366*i;
       m.pole([x,3.339,2.614*s],[x,3.769,2.614*s],.013,bronze,brushed,6);
       m.disc(x,3.099,2.614*s,.163,.494,opal,luminous,12);
       for(let y of [2.866,3.334])n.disc(x,y,2.614*s,.189,.077,brass,brushed,15);
       for(let j=0;j<6;j++){
         const t=j*tau/6;n.pole([x+.163*cos(t),2.85,2.614*s+.163*sin(t)],[x+.163*cos(t),3.312,2.614*s+.163*sin(t)],.009,bronze,brushed,5)
       }
     }
   }
   // Floating roof trusses fan outward at the two tips. Both eaves keep
   // a full 2.11 m clear below the hand-finished canopy and lamps.
   const sail=Skins10.create(0,0,0,.246);
   const roof=(u,v,add=0)=>[1.381+3.146*u,3.813+.611*v*v+.28*u*v-.247*u*u+add,4.267*v];
   for(let j=-8;j<8;j++)for(let i=-4;i<4;i++){
     const a=roof(i/4,j/8),b=roof(i/4,(j+1)/8),c=roof((i+1)/4,(j+1)/8),d=roof((i+1)/4,j/8);
     m.face(a,b,c,d,id?0x526e66:0x4a6056,brushed);
     const low=v=>[v[0],v[1]-.163,v[2]];
     m.face(low(a),low(b),low(c),low(d),oakTint,oak);
     sail(...[a,b,c,d].map(p=>o.at(...p).toArray()));
     for(let e of [i===-4?[a,b]:null,i===3?[c,d]:null,j===-8?[a,d]:null,j===7?[b,c]:null]){
       if(e)m.face(...e,low(e[1]),low(e[0]),brass,brushed)
     }
     n.pole(a,b,.012,bronze,brushed,6);
     if(!(i%2))m.pole(low(a),low(b),.054,teak,ipe,7)
   }
   const origin=o.at(1.38,0,0);canopyAt(origin.x,origin.z,4.66,3.31,4.667);
   for(let x of [-.888,3.582]){
     m.panel(x,3.635,0,.164,.181,7.581,timber,ipe);
     m.panel(x,3.074,0,.159,.613,3.312,green,ipe,.041);
     m.panel(x,2.762,0,.172,.044,3.367,bronze,brushed);
     block(x,0,.194,3.411,2.722,3.409,'sign');
     for(let s of [-1,1]){
       m.pole([x,3.289,1.329*s],[x,3.727,1.329*s],.021,brass,brushed,7);
       R8.plaque(fine,x+.089*s,3.087,0,'云瀑地下河 · '+o.title,id?'W E S T   /   0 2':'E A S T   /   0 1',3.077,s*PI/2,{bg:'#193937',rim:'#bd9965',ink:'#f3e5ce'})
     }
   }
   // Each plank is supported independently. The continuous ramp shares the
   // same knots as the transverse frames, giving swimmers an honest underside.
   const start=4.327,count=Math.ceil((o.end-start)/.251),step=(o.end-start)/count,
     height=x=>L(H,o.h,S(start+.631,o.end-1.63,x)),ramp=Skins10.create(0,0,0,.261);
   for(let i=0;i<count;i++){
     const u=start+i*step,v=u+step,x=(u+v)/2,y=height(x);
     m.panel(x,y-.061,0,step-.006,.122,3.017,i%3?oakTint:0xc2a27b,oak);
     ramp(...[[u,1.51],[v,1.51],[v,-1.51],[u,-1.51]].map(([x,z])=>o.at(x,height(x),z).toArray()));
     for(let k of [-1,1]){
       m.panel(x,y-.175,k*1.425,step+.012,.24,.176,green,ipe);
       n.panel(x,y-.021,k*1.495,step-.008,.076,.066,bronze,brushed);
       n.disc(x,y+.003,1.322*k,.013,.007,brass,brushed,7)
     }
   }
   const frames=Math.ceil((o.end-start)/3.6);
   for(let k of [-1,1])for(let i=0;i<frames;i++){
     const u=L(start,o.end,i/frames),v=L(start,o.end,(i+1)/frames);
     rail([u,height(u),1.45*k],[v,height(v),1.45*k]);
     upright(v,1.45*k,height(v)+1.119,.078);
     if(i%2===0){
       const x=(u+v)/2;
       n.panel(x,height(x)+.017,k*1.331,.537,.012,.032,opal,luminous)
     }
   }
   m.end();n.end()
 }
 const linen10=0xded2b4;
 stops.forEach(station);

 // Twin-seat electric launch, local bow +Z. Port and starboard share the
 // loft but retain distinct coamings, rivets and fairleads.
 function launch(){
   const g=group('清越 · 双座静音艇',new T.Group()),m=model(g,false);
   const shell=(u,r,h,s)=>{
     const half=1.168*pow(max(.0001,1-pow(abs(u),3.79)),.462)*(1-.61*pow(max(0,u),4))+.041;
     return [s*(half*r+.019),h+.076*u*u+.174*pow(max(0,u),3),3.226*u]
   };
   const profile=[[.016,-.318],[.61,-.257],[.884,-.126],[1,.213],[1.014,.356],[1.016,.396],[1,.579],[.89,.587],[.824,.153]];
   for(let i=-14;i<14;i++){
     const u=i/14,v=(i+1)/14;
     for(let s of [-1,1]){
       for(let j=1;j<profile.length;j++){
         const a=profile[j-1],b=profile[j];
         m.face(shell(u,...a,s),shell(v,...a,s),shell(v,...b,s),shell(u,...b,s),[0,deep,deep,green,cream,brass,green,teak,timber][j],j===5?brushed:j>=7?oak:plain)
       }
       for(let [r,h,w,c] of [[1.018,.578,.038,brass],[.899,.588,.025,timber],[1.024,.271,.037,deep]]){
         m.pole(shell(u,r,h,s),shell(v,r,h,s),w,c,brushed,6)
       }
       if(i%2===0)m.pole(shell(u,1.005,.546,s),shell(u,1.038,.546,s),.017,brass,brushed,7)
     }
     const top=abs(i+.5)>9.601,h=top?.562:.152,r=top?.91:.846;
     m.face(shell(u,r,h,-1),shell(u,r,h,1),shell(v,r,h,1),shell(v,r,h,-1),i%3?0x9f7953:oakTint,ipe);
     if(abs(i)===10)m.face(shell(u,.916,.56,-1),shell(u,.916,.56,1),shell(u,.82,.144,1),shell(u,.82,.144,-1),timber,oak);
     m.pole(shell(u,r,h+.003,-1),shell(u,r,h+.003,1),.007,bronze,brushed,5)
   }
   for(let s of [-1,1]){
     const x=s*.492;
     m.panel(x,.327,.091,.839,.294,.753,green,ipe,.072);
     m.panel(x,.506,.127,.834,.132,.779,oakTint,wool,.06);
     m.panel(x,.791,-.212,.833,.529,.127,0x3e6965,wool,.061,[-.141,0,0]);
     m.panel(x,.988,-.162,.717,.112,.041,0xadb497,wool,.016);
     for(let j=-2;j<=2;j++)m.panel(x+j*.136,.752,-.129,.008,.231,.011,sand,wool,0,[-.14,0,0]);
     for(let j of [-1,1]){
       const u=s*.997,v=j*1.414;
       m.pole([u,.471,v],[u,.692,v],.031,brass,brushed,9);
       m.hoop(u,.683,v,.073,.012,steel,brushed,'x',18);
       m.panel(u,.593,v,.094,.042,.183,bronze,brushed);
       for(let i=0;i<3;i++)m.hoop(u,.633+.016*i,v,.049,.009,linen10,wool,'y',13)
     }
     m.pipe([[s*1.03,.596,1.53],[s*.998,.801,1.647],[s*.886,.819,1.996],[s*.761,.643,2.235]],.021,brass,brushed,8,14);
     m.panel(s*.56,.534,1.419,.631,.151,.196,teak,ipe,.042);
     m.panel(s*.56,.611,1.439,.457,.019,.153,black10,brushed,.007);
     for(let j=-2;j<=2;j++)m.disc(s*.56+j*.069,.631,1.421,.017,.011,j===1?opal:steel,j===1?luminous:brushed,10)
   }
   m.hoop(0,.718,-2.491,.309,.057,terra,wool,'y',24);
   for(let j=0;j<4;j++){
     const a=j*PI*.5;
     m.bulb(.309*cos(a),.72,-2.491+.309*sin(a),.068,.061,.068,cream,wool)
   }
   for(let z of [-2.833,2.64]){
     const h=z<0?.716:.786;
     m.disc(0,h,z,.146,.13,bronze,brushed,14);
     m.disc(0,h+.157,z,.111,.227,opal,luminous,12);
     m.disc(0,h+.29,z,.14,.049,bronze,brushed,12);
     for(let k of [-1,1])m.pole([k*.107,h,z],[k*.107,h+.29,z],.011,brass,brushed,6)
   }
   m.end();Pocket.glow(g,0,.956,2.645,1.146,0xffbc6a,.386);
   return g
 }
 const black10=0x182b31,boat=launch();root.add(boat);boat.visible=false;
 for(let o of stops){
   o.park=boat.clone(true);root.add(o.park);o.park.position.copy(o.berth);
   o.park.rotation.y=o===stops[0]?PI:PI*.5;o.park.visible=true
 }
 function moor(value){
   for(let o of stops){
     if(value&&!o.release)o.release=liveBlock(o.berth.x,o.berth.z,2.37,6.183,o.a/rad,-.491,1.044,'launch');
     if(!value&&o.release){o.release();o.release=null}
     o.park.visible=value
   }
 }
 moor(true);
 const poolClock={value:0},rider={value:new V()},depthNight={value:0};
 const schedule=[];
 // Region-local triangle batches. Every shard carries a normal, a fixed
 // contact term and a weak tint from the minerals surrounding its chamber.
 function batch(){
   const p=[],c=[],ix=[];
   const vert=(a,col,b=1)=>{
     p.push(a.x,a.y,a.z);c.push(col.r*b,col.g*b,col.b*b);return p.length/3-1
   };
   function grid(n,m,fn,tint,reverse=false,mask=null){
     const base=p.length/3;
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const u=i/n,v=j/m,k=base+j*(n+1)+i;
       const a=fn(u,v),col=typeof tint==='function'?tint(u,v,a):tint;
       vert(a,col);
       if(!i||!j||mask&&mask((i-.5)/n,(j-.5)/m))continue;
       const a0=k-n-2,b=k-n-1,d=k-1;
       if(reverse)ix.push(a0,k,b,a0,d,k);else ix.push(a0,b,k,a0,k,d)
     }
   }
   function mesh(parent,material,name){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
      g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
      partial9.compress?.(g);return draw(parent,g,material,name,false)
   }
   return {grid,mesh}
 }
 const textureRock=boulders.paint.crag,stoneAtmosphere={
   rock10:{value:textureRock},grain10:{value:lut},ripple10:{value:seaTiles},
   launch10:rider,clock10:poolClock,night10:depthNight
 };
 // Wet limestone uses three world projections and warped bedding planes.
 // Room tints are baked at the vertices. Two nearest glints move with water
 // rather than requiring a set of point lights in each hall.
 const mineral=new T.ShaderMaterial({
   uniforms:stoneAtmosphere,vertexColors:true,side:T.DoubleSide,
   vertexShader:`varying vec3 q,n,c;
    void main(){
      q=position;n=normal;c=color;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`uniform sampler2D rock10,grain10,ripple10;
    uniform vec3 launch10;uniform float clock10,night10;
    varying vec3 q,n,c;
    void main(){
      vec3 v=normalize(cameraPosition-q);
      vec3 N=normalize(n+.0001);
      if(dot(v,N)<0.)N=-N;
      vec3 f=abs(N);f*=f;f*=f;f/=max(.001,f.x+f.y+f.z);
      vec3 p=q*vec3(.184,.239,.184);
      vec3 a=texture2D(rock10,p.yz).rgb*f.x+texture2D(rock10,p.zx).rgb*f.y+texture2D(rock10,p.xy).rgb*f.z;
      vec3 b=texture2D(grain10,(p.xz+.52*p.y)*.244).rgb;
      // Veins follow the local change in slope. Break broad, flat highlights
      // without displacing the water contact or moving the navigation surface.
      vec3 coarse=texture2D(grain10,q.xz*.114+q.y*vec2(.121,.045)+a.rg*.223).rgb;
      N=normalize(N+(coarse-.5)*.312+(a.brg-a.rrr)*.504);
      float facet=clamp(.29+dot(a,vec3(.76,1.92,.63)),.23,1.72);
      float ripple=sin(q.y*5.03+q.x*.76+q.z*.47+5.7*b.r+1.4*a.r);
      float seam=smoothstep(.86,.98,ripple)*smoothstep(.27,.73,b.b);
      float line=abs(q.y-.14+(a.b-.24)*.441);
      float wet=1.-smoothstep(.08,3.94,q.y+1.55*(b.g-.4));
      float rind=.50+.50*sin(q.y*.874+.237*q.x+.169*q.z+1.81*b.g+coarse.b*.76);
      float flicker=texture2D(ripple10,p.xz*.54+p.y*.36+vec2(clock10*.034,-clock10*.057)).g;
      vec3 ray=launch10-q;float d=max(.17,length(ray));ray/=d;
      float pool=max(0.,dot(N,ray))/(.58+.147*d*d);
      float spec=pow(max(.0,dot(reflect(-ray,N),v)),43.);
      vec3 coveLight=vec3(.92,.53,.237)*(pool*.813+spec/(.39+.114*d*d));
      float direct=.72+.26*dot(N,normalize(vec3(.42,.84,-.52)));
      vec3 tint=c*direct*(.733+.276*b.b)*facet*(1.-.287*seam);
      tint*=mix(vec3(.711,.781,.824),vec3(1.175,1.086,.996),smoothstep(.089,.818,rind));
      tint*=.673+.411*coarse.g+.118*smoothstep(.769,.965,rind);
      vec3 glints=vec3(.062,.317,.367)*wet*(.178+.761*smoothstep(.671,.977,flicker+.211*a.b));
      vec3 col=tint*mix(vec3(1.),vec3(.41,.69,.746),wet)+coveLight+glints*(.356+.577*facet);
      col*=.653+.347*smoothstep(.012,.691,line);
      col+=vec3(.089,.179,.192)*smoothstep(.733,.94,flicker+.19*b.b)*(1.-smoothstep(.031,1.663,line));
      float haze=1.-exp(-.009*max(0.,distance(q,cameraPosition)-22.));
      gl_FragColor=vec4(mix(col,vec3(.021,.047,.056),haze*haze),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 // Water behaviour is shared by cave cascades and the first short curtain
 // under each coastal arch. UVs are measured along the actual falling sheet.
 const falling=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:stoneAtmosphere,
   vertexShader:`varying vec3 p;varying vec2 tc;void main(){
      p=position;tc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`uniform sampler2D ripple10,grain10;uniform float clock10,night10;
    varying vec3 p;varying vec2 tc;void main(){
      vec2 st=vec2(tc.x*2.73,tc.y*.93-clock10*.461);
      vec3 a=texture2D(ripple10,st).rgb;
      vec3 f=texture2D(grain10,st*vec2(1.793,.322)+a.rg*.048).rgb;
      float silk=smoothstep(.29,.82,a.g*.414+f.b*.883);
      float strands=texture2D(grain10,vec2(tc.x*1.773+.064*a.r,tc.y*.117-clock10*.141)).g;
      float uneven=.117*(f.g-.563)+.121*(strands-.44)+tc.y*.094*(a.b-.5);
      float trim=smoothstep(.0,.143,min(tc.x,1.-tc.x)+uneven);
      float lace=.57+.43*cos(31.41*tc.x+5.12*f.g+2.11*a.r);
      float alpha=trim*(.103+.223*silk+.273*silk*lace+.27*smoothstep(.62,1.,tc.y));
      alpha*=.261+.923*smoothstep(.059,.887,strands*1.184+.284*silk-.157);
      alpha*=1.-.577*smoothstep(.13,.61,a.b+.38*f.g-.316*tc.y);
      gl_FragColor=vec4(mix(vec3(.315,.678,.677),vec3(.932,1.,.987),.275+.52*silk)*(1.-.43*night10),alpha);
      #include <colorspace_fragment>
    }`
 });
 function fallSheet(parent,centre,span,height,depth=1,door=false){
   const s=section(centre),g=new T.PlaneGeometry(1,1,24,18),p=g.attributes.position,u=g.attributes.uv;
   for(let j=0;j<p.count;j++){
     const v=1-u.getY(j),t=(u.getX(j)-.5)*span,f=v*v;
     const q=door?s.at(t*(.82+.18*v),height-f*(height+.19),.101*sin(6*t)+.39*v):
       s.at(depth*(1-.196*v-.043*v*sin(t*.74)),height-f*(height+.12)+.138*sin(3*t),t*(.831+.183*v));
     p.setXYZ(j,q.x,q.y,q.z);u.setY(j,v)
   }
   g.computeBoundingSphere();const mesh=draw(parent,g,falling,'悬泉 · 银丝',false);mesh.renderOrder=4;
   const x=door?0:depth*.78,foot=s.at(x,.08);
   const mat=new T.ShaderMaterial({
     uniforms:{time:poolClock,night10:depthNight},transparent:true,depthWrite:false,
     vertexShader:`uniform float time;varying float f;void main(){
       float u=fract(position.x+time*(.873+.24*position.y));
       vec3 v=vec3((position.y-.5)*(1.02+2.2*u),4.*u*(1.-u)*(.311+position.z*.577),(position.z-.5)*(.844+.648*u));
       vec4 p=modelViewMatrix*vec4(v,1.);
       gl_Position=projectionMatrix*p;gl_PointSize=clamp(32.*(.11+.917*position.z)/max(.12,-p.z),1.,12.);
       f=(1.-smoothstep(.435,1.,u))*smoothstep(.0,.184,u);
     }`,
     fragmentShader:`uniform float night10;varying float f;void main(){
        float a=1.-smoothstep(.055,.467,length(gl_PointCoord-.5));
        gl_FragColor=vec4(vec3(.743,.91,.957)*(1.-.482*night10),a*f*.59);
     }`
   });
   const mist=new T.BufferGeometry(),v=[];
   for(let j=0;j<(door?171:366);j++)v.push(hash(j,17),hash(j,233),hash(j,1741));
   mist.setAttribute('position',new T.Float32BufferAttribute(v,3));
   const spray=new T.Points(mist,mat);spray.position.copy(foot);spray.rotation.y=-s.yaw+(door?0:PI*.5);
   spray.scale.set(span*.45,door?.643:1.656,1.59);spray.frustumCulled=false;parent.add(spray);
   const foam=Pocket.glow(parent,foot.x,.197,foot.z,span*.719,0xc7e3df,.233);
   foam.scale.y=span*.361;return foot
 }

 const basalt=R8.finish('海蚀岩 · 节理灰岩',textureRock,[.271,.312,.261],3.987,.18,34,0x625f4c,.78);
 const C=(tone,f=1)=>new T.Color(tone).multiplyScalar(f);
 const portals=[];
 function gallery(d,a){
   const s=section(d),v=vault(d),b=d*.053;
   const ribs=.362*sin(8*a+b)+.231*sin(a*14-d*.139)+.177*sin(2.43*d+7.61*a);
   const u=v.w*sin(a)*(1+.054*cos(11*a+.124*d)+.049*sin(5*a+.282*d))
      +.144*ribs+v.opening*.389*sin(7*a+.114*d);
   const y=(v.h+1.48)*pow(max(.0001,cos(a)),.731)-1.48
     +(.833+v.opening*1.489)*ribs-.026*abs(u);
   return s.at(u,y)
 }
 function lightGuide(m,x,y,z,angle){
   const p=(u,v,h)=>[x+u*cos(angle)-v*sin(angle),y+h,z+u*sin(angle)+v*cos(angle)];
   m.pole(p(0,0,-.921),p(0,0,.322),.045,bronze,brushed,7);
   m.disc(x,y,z,.103,.231,opal,luminous,9);
   m.disc(x,y-.161,z,.142,.064,bronze,brushed,10);
   m.disc(x,y+.203,z,.126,.128,brass,brushed,10)
 }
 // A natural cap bridges each tidal notch. The standable crown is a
 // collision skin of the same triangles as the rock, not a box over the sea.
 function portal(gate,id){
   const {dir,start,back}=gate,at=local=>dir===1?local:length-local;
   const shore=group(id?'西湾石门':'泊云水帘',root),rock=batch(),m=model(shore,false);
   const eye=point(gate.d,0,3),flora=model(R8.visibility(group('岩门 · 细藤',shore),eye.x,eye.y,eye.z,138),false);
   const skins=new Map(),random=rnd(16317+id);
   const slices=36,columns=48,rings=[];
   function crown(f,u){
     const d=at(L(start,back,f)+.521*cos(3*u)*sin(11*u)*(1-f)),
       s=section(d),w=(id?12.07:11.71)+1.823*sin(2.397+f*6.15)+3.72*f,x=w*u,
       foot=s.at(x,0),terrain=ground(foot.x,foot.z),side=abs(u);
     const b=N(9*u+id*11.017,6*f),v=N(3.3*u+id*5.701,3*f);
     const ridge=10.083+2.83*sin(f*PI)+f*(id?5:6.7)+3.85*v+2.23*b+1.381*sin(5*u+f*9.233)+.457*cos(25*u+f*9.319);
     let y=L(ridge,terrain-1.273,S(.484,.993,side));
     y=L(y,terrain-.816,S(.86,1,f));
     foot.y=y;return foot
   }
   for(let i=0;i<=slices;i++){
     const row=[];
     for(let j=0;j<=columns;j++)row.push(crown(i/slices,2*j/columns-1));
     rings.push(row);
     if(i)for(let j=0;j<columns;j++){
       const a=rings[i-1][j],b=rings[i-1][j+1],c=row[j+1],d=row[j];
       const along=L(start,back,(i-.5)/slices);
       const q=abs(j+.5-columns/2)*2/columns;
       // Skin depth follows the opening. Outside the boat channel the rock
       // is solid down to the foreshore, even for a free-flight approach.
       const air=along>abs(gate.d-(id?length:0))+7.66||q>.571?-1.695:
         6.334*pow(max(0,1-(q/.592)**2),.581);
       const depth=max(1.62,Math.floor(min(a.y,b.y,c.y,d.y)-air));
       if(!skins.has(depth))skins.set(depth,Skins10.create(0,0,0,depth));
       skins.get(depth)(a.toArray(),b.toArray(),c.toArray(),d.toArray());
       if(!(i%3||j%4)&&a.y>1.46){
         Massif.protect?.(a.x,a.z,1.663,a.y+.361)
       }
     }
   }
   const shaded=(u,v,p)=>C(p.y>6.81?0xb3a493:0x8e9183,.673+.321*N(p.x*.357,p.z*.328));
   rock.grid(columns,slices,(u,v)=>rings[Math.round(slices*v)][Math.round(columns*u)],shaded);
   const entrance=at(start);
   const edges=Array.from({length:radialCount+1},(_,j)=>gallery(entrance,(j/radialCount-.5)*PI));
   const side=section(entrance);
   for(let k of [-1,1]){
     for(let j=0;j<7;j++){
       const p=side.at(k*(5.853+.71*j),1);
       const top=rings[0][clamp(24+k*(12+j),0,48)].y;
       if(top>-.88)bodyAt(p.x,p.z,.848,1.817,-1.728,top,'portal',-side.yaw/rad)
     }
   }
   const envelopeAt=(u,v)=>{
     const j=Math.round(u*columns),a=edges[j],b=rings[0][j],
      t=sin(PI*v)*(.334+.84*N(u*12,v*6));
     const p=a.clone().lerp(b,v);
     p.x-=side.dx*dir*t;p.z-=side.dz*dir*t;
     return p
   };
   rock.grid(columns,10,envelopeAt,(u,v,p)=>C(v<.181?0x625e52:0x9c9587,.564+.36*N(u*10,v*5)));
   // Side cheeks meet the tidal floor even at low tide.
   for(let k of [-1,1]){
     const ref=k<0?0:radialCount;
     rock.grid(9,9,(u,v)=>{
       const r=rings[0][k<0?Math.round(12*u):columns-Math.round(12*u)];
       return edges[ref].clone().lerp(r,v)
     },shaded);
     for(let j=0;j<13;j++){
       const f=j/13,d=at(L(start,back,f)),s=section(d),r=rings[Math.round(f*slices)][k<0?6:42];
       const p=s.at(k*7.761,0),top=max(-.2,r.y-1);
       bodyAt(p.x,p.z,4.812,4.412,-1.931,top,'portal',-s.yaw/rad)
     }
   }
   // Hanging bank vegetation is distributed by surface samples, preventing
   // roots in open space and leaving the navigable centre clear.
   for(let i=0;i<112;i++){
     const k=i%2?1:-1,u=.5+k*random(.14,.426),v=random(.43,.962),
       start=envelopeAt(u,v),len=random(.338,min(4.12,start.y*.461));
     if(start.y<1.59)continue;
     let a=start.clone();
     for(let j=0;j<7;j++){
       const b=start.clone().addScaledVector(new V(-side.dx*dir,0,-side.dz*dir),.179+.417*j/6);
       b.y-=len*(j+1)/7;b.x+=.069*sin(j+i);
       flora.pole(a.toArray(),b.toArray(),.013,0x40532d,plain,5);
       const x=.063+.044*random(),sign=j%2?-1:1,t=b.clone().add(new V(sign*x,.001,.83*x)),q=b.clone().add(new V(sign*.7*x,.032,-x)),r=b.clone().add(new V(sign*.204,-.241,.023));
       flora.face(b.toArray(),t.toArray(),r.toArray(),q.toArray(),j%2?0x637947:0x4c673c,plain);
       a=b
     }
   }
   // A scalloped inner arch and sister surface form the dark boat channel.
   const till=gate.d+dir*7.665;
   rock.grid(radialCount,27,(u,v)=>gallery(L(entrance,till,v),PI*(u-.5)),
     (u,v)=>C(0x857e6e,.027+.735*(1-S(.05,.876,v))));
   for(let i=0;i<11;i++){
     const d=L(entrance,till,i/10),s=section(d);
     for(let k of [-1,1]){
       const p=s.at(k*5.414,0);
       bodyAt(p.x,p.z,.927,2.442,-1.842,5.441,'portal',-s.yaw/rad)
     }
     for(let j=-2;j<=2;j++){
       const p=s.at(j*1.987,0),h=abs(j)===2?4.911:6.894;
       bodyAt(p.x,p.z,2.103,2.034,h,h+2.15,'roof',-s.yaw/rad)
     }
   }
   rock.mesh(shore,basalt,'不规则岩拱与洞门');
   const pocket=section(till),curtain=batch();
   curtain.grid(12,8,(u,v)=>pocket.at((u-.5)*12.9,-1.98+11.54*v),C(0x070e12));
   curtain.mesh(shore,new T.MeshBasicMaterial({color:0x060e11,side:T.DoubleSide}),'阴影深处');
   bodyAt(pocket.x,pocket.z,10.833,.248,-2.134,8.714,'portal',-pocket.yaw/rad);
   for(let k of [-1,1]){
     const p=point(entrance+dir*1.142,k*4.486,1.151);
     lightGuide(m,p.x,p.y,p.z,0);
     bodyAt(p.x,p.z,.252,.252,-1.6,1.553,'post');
     m.pole([p.x,-1.784,p.z],[p.x,.981,p.z],.111,teak,ipe,9);
     Pocket.glow(shore,p.x,p.y,p.z,1.916,0xffbb6d,.612)
   }
   fallSheet(shore,gate.d,10.231,7.661,1,true);
   const dark=new T.MeshBasicMaterial({map:Pocket.dotMap,color:0x071e24,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.994});
   for(let i=0;i<4;i++){
     const p=point(L(entrance,till,(i+.35)/4),0,.081),q=draw(shore,new T.PlaneGeometry(24.934,19.117),dark,'洞口遮蔽',false);
     q.rotation.x=-PI/2;q.position.copy(p);q.renderOrder=2
   }
   m.end();flora.end();
   portals.push({gate,entrance,till,shore,rings})
 }
 gates.forEach(portal);
 const zone=(d)=>scenes.reduce((a,b)=>abs(a.d-d)<abs(b.d-d)?a:b);
 const panels=[];
 const spots10=[
    [.085,-1,0xdca579,.67],[.132,1,0xf0c783,.68],[.175,-1,0x9bdaca,.39],
    [.215,-1,0xb5e8d9,1.24],[.234,1,0x86c6c3,.782],[.282,1,0xf3c392,.77],
    [.339,-1,0xf1bd81,1.09],[.37,1,0xd3b375,.737],[.417,-1,0x7ab7c0,.471],
    [.463,1,0xa0cbce,1.01],[.488,-1,0xe2e4cc,1.68],[.519,1,0xa5d2d4,.89],
    [.582,-1,0x6a979d,.41],[.638,1,0x9bb3cf,.567],[.714,1,0x9ab3ad,.51],
    [.746,-1,0x9ce3dd,1.18],[.774,1,0x95cfd5,.86],[.814,-1,0xe5a877,.657],
    [.866,1,0xf2bb7e,.979],[.913,-1,0xe2a56b,.58]
 ].map(([f,side,c,i])=>({d:f*length,side,c:C(c),i}));
 function tint(d,p,tone=0){
   const s=section(d),b=-(p.x-s.x)*s.dz+(p.z-s.z)*s.dx,v=vault(d),
     y=p.y,w=v.w,umbra=.79+.259*N(d*.497+y*.288,b*.361+y*.092);
   const col=C(tone?0xa19d8c:0x777774,.093+.246*v.hall+.109*v.twin);
   for(let a of spots10){
     const delta=d-a.d;
     if(abs(delta)>73)continue;
     const d2=(delta*.071)**2+((b/w-.831*a.side)*1.23)**2+((y-v.h*.38)/max(8,.611*v.h))**2;
     const gain=umbra*a.i*.566/(1+d2*d2);col.r+=a.c.r*gain;col.g+=a.c.g*gain;col.b+=a.c.b*gain
   }
   const from=min(d-gates[0].d,gates[1].d-d);
   col.multiplyScalar((tone?1.127:.917)*(.813+.187*N(d*.544+y*.716,b*.137))*(.817+.183*S(0,5,from)));
   if(y<1.37)col.multiplyScalar(.674+.312*S(-1,1.37,y));
   return col
 }

 // Reflections are sampled from the mirrored underground scene. The bed
 // remains visible through the translucent water, especially below the eye.
 const glide={value:new T.Vector2()},wetMatrix={value:new T.Matrix4()},mirrorMap={value:null};
 const cascades=[[.218,-1,9.311,16.914],[.486,1,6.674,27.414],[.741,1,7.446,17.178],[.757,1,5.191,13.218]];
 // The waterfall and the pool use the same along-channel datum and impact
 // line. The farthest contact is only a few metres from its nearest bank.
 const pools=cascades.map(([frac,side,span])=>{
    const d=frac*length;
    return new T.Vector3(d,vault(d).w*.767*.795*side,span*.411)
 });
 const waterMaterial=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{...stoneAtmosphere,mirror10:mirrorMap,project10:wetMatrix,hull10:glide,basins10:{value:pools}},
   vertexShader:`uniform float clock10;uniform mat4 project10;uniform vec2 hull10;
     varying vec4 rim;varying vec3 worldP;varying vec2 channel;
     void main(){
       vec3 p=position;channel=uv;
       float trail=max(0.,(hull10.x-uv.x)*sign(hull10.y));
       float ripple=sin(.91*uv.x-clock10*1.24+p.x*2.37)+.54*cos(p.z*2.157+clock10);
       float wake=exp(-.136*trail)*min(1.,trail*.36)*abs(hull10.y)*.0017;
       p.y+=.019*ripple+wake*sin(abs(uv.y)*11.-trail*1.57-clock10*12.);
       worldP=p;
       rim=project10*vec4(p,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`uniform vec2 hull10;uniform vec3 basins10[4];uniform sampler2D ripple10,mirror10,grain10;uniform float clock10;
     varying vec4 rim;varying vec3 worldP;varying vec2 channel;
     void main(){
       vec2 st=channel*vec2(.098,.158)+vec2(-clock10*.069,.036*clock10);
       vec4 a=texture2D(ripple10,st);
       vec4 b=texture2D(ripple10,st*.51-a.rg*.049-vec2(.057,.049)*clock10);
       vec2 warp=(a.rg-.5)+(b.gb-.5)*.556;
       float churn=0.,rings=0.;
       for(int i=0;i<4;i++){
          vec3 box=basins10[i];vec2 flow=channel-box.xy;
          if(abs(flow.x)>box.z+8.6||abs(flow.y)>9.3)continue;
          // An irregular curtain hits the water along a short line. Wave
          // fronts travel away from its ends, losing strength as they spread.
          flow.y+=box.y*.043*sin(.74*flow.x);
          vec2 delta=vec2(max(0.,abs(flow.x)-box.z*.842),flow.y);
          float r=length(delta)+.631*warp.y;
          float q=texture2D(grain10,flow*.286+warp*.386-vec2(.012,.129)*clock10).g;
          float rimPulse=sin(r*6.477-clock10*5.017+q*1.416)*exp(-.392*max(.0,r));
          warp+=vec2(warp.y+.39,rimPulse)*rimPulse*.943;
          rings+=max(.0,rimPulse)*.531;
          float air=1.-smoothstep(.14,1.935+1.041*a.b,r+.341*q);
          churn=max(churn,air*smoothstep(.239,.751,q*.923+b.g*.452+air*.24));
       }
       vec3 eye=normalize(cameraPosition-worldP);
       float f=.216+.784*pow(1.-clamp(eye.y,0.,1.),3.);
       vec2 tex=rim.xy/max(.001,rim.w)*.5+.5;
       vec3 reflected=texture2D(mirror10,clamp(tex+warp*.044,vec2(.002),vec2(.998))).rgb;
       float d=(hull10.x-channel.x)*sign(hull10.y);
       float dl=abs(channel.y)-1.032-.311*max(0.,d);
       float wake=exp(-abs(dl)*4.-max(0.,d)*.197)*smoothstep(-2.291,2.,d)*smoothstep(0.,5.,abs(hull10.y));
       vec3 tint=vec3(.018,.115,.127)*(.58+.32*a.b+.37*b.a);
       vec3 liquid=mix(tint,reflected*vec3(.71,.95,.975),f*.91);
       float glitter=smoothstep(.661,.975,a.a*b.a+.274*b.b);
       liquid+=vec3(.154,.341,.374)*glitter*.43+vec3(.53,.723,.731)*wake*(.42+.72*a.g);
       liquid=mix(liquid,vec3(.315,.732,.764),min(.59,rings*.74));
       liquid=mix(liquid,vec3(.612,.882,.89),churn*.881);
       gl_FragColor=vec4(liquid,clamp(.543+.384*f+.352*wake+.422*churn+.083*rings,.51,1.));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 function reach(a,b,world){
   const g=group('地下河 · '+zone((a+b)/2).name,world),r=rnd(68319+Math.floor(a*71)),body=batch();
   const steps=Math.ceil((b-a)/1.672),qAt=f=>L(a,b,f);
   const colour=(u,v,p)=>tint(qAt(v),p);
   // Wall and vault form a continuous horseshoe. Each span begins with the
   // exact same terminal ring as its neighbour, including the noisy ledges.
   const hole=breach(a,b,steps);
   body.grid(radialCount,steps,(u,v)=>gallery(qAt(v),PI*(u-.5)),colour,false,hole?.omit);
   if(hole)chamber(world,hole);
   body.grid(14,steps,(u,v)=>{
     const d=qAt(v),p=point(d,(2*u-1)*vault(d).w*1.217,-1.241-2.786*sin(u*PI));
     p.y+=.33*N(d*.149,13*u);return p
   },(u,v,p)=>C(0x327162,.359+.847*N(p.x*.37,p.z*.54)));
   const water=new T.PlaneGeometry(1,1,14,steps*2),pos=water.attributes.position,uv=water.attributes.uv;
   for(let i=0;i<pos.count;i++){
     const d=qAt(uv.getY(i)),w=(2*uv.getX(i)-1)*(vault(d).w*1.148+.38),p=point(d,w,0);
     pos.setXYZ(i,p.x,p.y,p.z);uv.setXY(i,d,w)
   }
   water.computeBoundingSphere();
   const sheet=draw(g,water,waterMaterial,'地下河 · 水下石床与倒影',false);sheet.renderOrder=1;
   // Concretion lobes hang in clusters of varied ages. Their broad roots
   // penetrate the roof or riverbed, while fins spiral along each shaft.
   function horn(d,x,rootY,h,radius,lean,colour,n=8){
     const s=section(d),f=r(0,tau),p=r(.719,1.811),top=h<0;
     body.grid(n,7,(u,t)=>{
       const A=u*tau+.31*t,V=sin(t*PI),R=radius*(.017+pow(1-t,p)*(.817+.172*cos(t*4*PI+f))+.24*pow(1-t,8));
       const z=R*(1+.15*cos(5*A+f)+.141*sin(3*A-t*5.177))*sin(A);
       return s.at(x+R*cos(A)+lean*t+.118*radius*sin(t*6.11),rootY+h*t,z+.119*radius*V)
     },(u,v)=>colour.clone().multiplyScalar((top?.687+.491*v:1.172-.312*v)*(.923+.085*cos(tau*3*u+f))))
   }
   for(let j=0;j<(b-a)*.794;j++){
      const d=r(a,b),v=vault(d),k=r()<.5?-1:1;
      const t=k*r(.16,1.166),p=gallery(d,t),s=section(d),x=-(p.x-s.x)*s.dz+(p.z-s.z)*s.dx;
      if(hole&&abs(d-hole.d)<hole.width+2.52&&x*hole.side>-.893)continue;
      const count=2+Math.floor(4*r());
      for(let i=0;i<count;i++){
        const width=i?r(.066,.298):r(.304,1.247);
        const xx=x+r(-.964,.964),tip=max(abs(xx)<4.327?5.641:2.711,p.y-r(.883,1+min(13,v.h*(i?.221:.492))));
        if(tip>p.y-.411)continue;
        horn(d+r(-.55,.55),xx,p.y+2.089,tip-p.y-2.089,width,r(-.18,.18),tint(d,p,1),i?6:10)
      }
   }
   for(let d=a+.786;d<b;d+=r(1.113,2.389)){
     const v=vault(d),k=r()<.5?-1:1,w=v.w,
       x=k*max(4.583,w*r(.561,.949)),y=r(.091,.567)*v.h;
     const root=tint(d,point(d,x,2),1),radius=min(abs(x)-3.823,r(.291,2.09));
     horn(d,x,-2.154,y+2.154,radius,k*radius*.265,root,10);
     for(let j=0;j<2;j++)horn(d+r(-.665,.665),x+.337*k,-1.583,y*r(.155,.483)+1.643,radius*.477,r(-.129,.167),root,7)
   }
   // Flowstone curtains and eroded ledges follow the actual side wall.
   for(let side of [-1,1]){
     for(let d=a+1.1;d<b;d+=r(6.9,11.45)){
       const v=vault(d),w=min(10,v.w*.672),stone=tint(d,point(d,v.w*side,v.h*.47),1);
       const size=r(.33,1.086),f=r(0,5),high=r(.641,.894)*v.h;
       body.grid(21,8,(u,t)=>{
          const q=d+(u-.5)*w,s=vault(q);
          const crest=.473*cos(31.416*u+f)+.218*sin(59.7*u-5*t);
          const x=s.w*(1.046-.321*sin(u*PI)*(.887+.133*cos(5.7*t))+.044*crest+.262*pow(t,8)*sin(u*PI));
          return point(q,side*max(4.448,x),-1.626+(high*(.711+.247*sin(PI*u))+.573*crest)*t+size*pow(t,3))
       },(u,t)=>stone.clone().multiplyScalar(.781+.251*sin(8*u+f)+.24*t))
     }
   }
   // Overlapping shelves lead from the columns into the water.
   // Keep the boat lane, pier approaches and navigation lights unobstructed.
   const rng=rnd(7919+Math.floor(a*53.19));
   for(let side of [-1,1])for(let d=a+1.286;d<b-1.8;d+=rng(3.19,8.36)){
      const {w,opening}=vault(d);
      if(w<8.772||opening<.481)continue;
      const centre=w*rng(.747,.859);
      for(let j=0,count=2+Math.floor(rng(0,4));j<count;j++){
         const mid=d+(j?rng(-1.91,1.91):0),s=section(mid);
         const x=centre+(j?rng(-1.07,1.529):.268);
         const radius=min(x-5.143,rng(1.32,3.193)*(j?rng(.32,.82):1));
         if(radius<.303)continue;
         const h=radius*rng(.329,.739),r=rng(.668,1.331),az=rng(0,tau);
         const col=tint(mid,s.at(x*side,h*.716),1).multiplyScalar(rng(.537,.807));
         body.grid(9,4,(u,t)=>{
            const k=az+u*tau+t*.147;
            const e=radius*(.868+.141*sin(3*k-2*t)+.079*cos(5*k+t))*(1-pow(t,4));
            const level=-1.586+(1.586+h)*(.01+.99*(1-pow(1-t,2.1)));
            return s.at(side*max(4.943,x+cos(k)*e),
               level+h*(.155*sin(k*3.+az)+.137*cos(2*k))*(1-t*t),r*e*sin(k))
         },(u,t)=>col.clone().multiplyScalar(.628+.51*t+.117*cos(tau*u+az)))
      }
   }
   const modelled=body.mesh(g,mineral,'方解石与深色灰岩');
   panels.push({g,a,b,sheet,modelled});return g
 }
 function altar(world,frac,side,span,fallHeight){
   const d=frac*length,s=section(d),v=vault(d),x=v.w*.767*side;
   const alcove=group('钙华水台 · 悬泉',world),banks=batch(),r=rnd(Math.round(d*6));
   // Travertine basins have a rounded projecting rim and a recessed upper pool.
   for(let i=0;i<5;i++){
      const h=fallHeight*(1-i*.187),out=abs(x)-i*.616,reach=span*(.921-i*.063);
      banks.grid(21,6,(u,t)=>{
        const k=i*.873+u*7.1,f=sin(u*PI),ledge=.117*sin(23*u+3.43*t)+.15*cos(k);
        return s.at(side*(out+.49*(1-f)+1.367*pow(1-t,2)+ledge+.477*t),
          h-.12-2.386*(1-t)+.218*cos(k),reach*(u-.5)+.21*i)
      },(u,t,p)=>tint(d,p,1).multiplyScalar(.91+.36*t))
   }
   banks.mesh(alcove,mineral,'瀑肩 · 石灰阶池');
   const p=fallSheet(alcove,d,span,fallHeight,x);
   for(let i=0;i<3;i++){
     const g=Pocket.glow(alcove,p.x,p.y+.46+i*.468,p.z,span*(1.078-i*.161),0x9bc9c9,.164);
     g.scale.y*=.516
   }
   const flora=model(alcove,false);
   for(let i=0;i<41;i++){
     const p=s.at(x+r(-.558,.856),fallHeight-r(.33,2.31),r(-span*.5,span*.5));
     const h=r(.362,2.193);
     for(let j=0;j<6;j++){
       const a=p.clone();a.y-=j*h/6;a.x+=.118*cos(j*.874);
       const b=a.clone().add(new V(.13,-.239,.073)),c=a.clone().add(new V(-.19,-.211,-.18)),q=a.clone().add(new V(-.059,-.341,0));
       flora.face(a.toArray(),b.toArray(),q.toArray(),c.toArray(),j%2?0x587044:0x446447,plain)
     }
   }
   flora.end();
   schedule.push({d,g:alcove,range:144})
 }
 // The throat follows the actual removed faces, then becomes elliptical.
 // Four asymmetrical light wells climb through the vault. At every seam
 // the first row reuses the exact chainage and angle of the vaulted shell.
 const wells=[[.215,1,3.74,.767],[.48,-1,8.13,1.01],[.509,1,4.347,.93],[.753,-1,4.239,.866]];
 function breach(a,b,steps){
    const w=wells.find(([t])=>length*t>=a&&length*t<b);
    if(!w)return null;
    const [t,side,width,scale]=w,d0=t*length,dz=(b-a)/steps;
    const i=Math.round(radialCount*(.5+side*.083)),m=max(2,Math.round(width*.486/vault(d0).w*radialCount/PI));
    const n=max(2,Math.round(width/dz)),j=clamp(Math.round((d0-a)/dz),n+1,steps-n-1),d=a+dz*j;
    const target=section(d),h=vault(d).h,shift=side*vault(d).w*.26;
    const perimeter=[];
    const rim=(u,v)=>{
       const alpha=atan2((v-j)/n,(u-i)/m);
       perimeter.push({p:gallery(a+dz*v,(u/radialCount-.5)*PI),alpha})
    };
    for(let u=i-m;u<i+m;u++)rim(u,j-n);
    for(let v=j-n;v<j+n;v++)rim(i+m,v);
    for(let u=i+m;u>i-m;u--)rim(u,j+n);
    for(let v=j+n;v>j-n;v--)rim(i-m,v);
    const omit=(u,v)=>abs(radialCount*u-i)<m&&abs(steps*v-j)<n;
    const centre=target.at(shift,h+width*3.423,0);
    const throat=(u,t)=>{
       const {p,alpha}=perimeter[Math.round(u*perimeter.length)%perimeter.length];
       const shape=1+.173*cos(5*alpha+t*4)+.099*sin(3*alpha+8.96*t);
       const reach=width*(1-.193*sin(PI*t))*shape,up=centre.y+.117*sin(alpha*3.721);
       const q=target.at(shift+.512*reach*cos(alpha)+width*.43*t,up,reach*sin(alpha));
       const dy=L(p.y,up,t)+.417*sin(t*PI)*sin(alpha*4.773+2*t);
       const r=p.clone().lerp(q,S(0,.336,t));r.y=dy;return r
    };
    return {omit,perimeter,throat,centre,d,h,side,width,scale}
 }
 function chamber(world,cut){
    const {d,h,side,width,scale,centre,perimeter,throat}=cut,s=section(d),v=vault(d);
    const g=group('天井 · '+zone(d).name,world),roof=batch(),rock=batch(),rng=rnd(37161+Math.floor(d*79));
    const foot=s.at(-side*v.w*.316,.11);
    rock.grid(perimeter.length,12,throat,(u,t,p)=>C(0x9c9f8e,.827+.376*cos(17*u)+1.765*t*t));
    rock.mesh(g,mineral,'天井节理');
    const top=s.at(side*v.w*.26+width*.43,centre.y,.001);
    roof.grid(perimeter.length,2,(u,t)=>top.clone().lerp(throat(u,1),.001+.999*t),C(0xdbe7db,1.911));
    const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    roof.mesh(g,bright,'天隙顶光');
    for(let i=0;i<6;i++){
       const a=throat((i+.36)/6,.117).lerp(centre,.265),b=foot.clone().add(new V(rng(-2.11,2.11),0,rng(-3.47,3.47)));
       Pocket.beam(g,a.toArray(),b.toArray(),width*(i?.362:.719),0xa9dacb,(i?.069:.117)*scale)
    }
    const halo=Pocket.glow(g,centre.x,h*.958,centre.z,width*3.674,0x95cfc4,.316*scale);
    const streak=Pocket.glow(g,foot.x,.203,foot.z,width*2.897,0x73cdbf,.31*scale);streak.scale.y*=.298;
    schedule.push({d,g,range:138,halo,bright,scale})
 }
 function studio(){
   const world=new T.Scene();world.name='云瀑地下河';world.background=C(0x0c242a);world.fog=new T.FogExp2(0x153137,.013);
   const ambient=new T.HemisphereLight(0xc6e8ef,0x739d98,1.154),
     fill=new T.DirectionalLight(0xffddb3,1.186),lamp=new T.PointLight(0xffbe74,5.18,7.31,1.92);
   fill.position.set(6,11,-8);world.add(ambient,fill,lamp);
   const start=portals[0].entrance-1,end=portals[1].entrance+1,count=Math.ceil((end-start)/41);
   for(let i=0;i<count;i++)reach(L(start,end,i/count),L(start,end,(i+1)/count),world);
   for(let [frac,side,span,h] of cascades)altar(world,frac,side,span,h);
   for(let d=30;d<length-58;d+=19.769){
      const v=vault(d),s=section(d),k=Math.round(d/19.769)%2?1:-1,x=k*max(4.021,min(7.21,v.w*.805)),
        p=s.at(x,.971),g=group('暗河 · 引航灯',world),light=model(g,false);
      lightGuide(light,p.x,p.y,p.z,s.yaw);
      light.pole([p.x,-1.51,p.z],[p.x,.67,p.z],.087,bronze,brushed,7);
      light.end();
      Pocket.glow(g,p.x,p.y,p.z,1.876,0xffad59,.781);
      schedule.push({d,g,range:88})
   }
   // A scatter of tiny cool mineral reflections in the quietest gallery.
   const stars=group('星沙岩廊',world),mesh=new T.BufferGeometry(),pts=[],rand=rnd(74213);
   for(let i=0;i<924;i++){
     const d=length*.616+rand(-37,37),p=gallery(d,rand(-.92,.91));p.y-=rand(.102,1.326);pts.push(...p.toArray())
   }
   mesh.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   stars.add(new T.Points(mesh,new T.PointsMaterial({color:0x91ccd8,size:.098,map:Pocket.dotMap,transparent:true,depthWrite:false,opacity:.834,blending:T.AdditiveBlending})));
   schedule.push({g:stars,d:length*.614,range:122});
   for(const o of portals){
      const d=o.gate.d,p=point(o.entrance,0,1.716);
      const groupGate=group('潮雾洞口',world);
      fallSheet(groupGate,d,10.231,7.661,1,true);
      const sky=new T.MeshBasicMaterial({color:0x98bcc2,side:T.DoubleSide});
      const disk=draw(groupGate,new T.CircleGeometry(11.76,36),sky,'潮雾背光',false);
      disk.position.copy(p);disk.rotation.y=-section(o.entrance).yaw;
      const halo=Pocket.glow(groupGate,p.x,2.111,p.z,15.6,0xb6d1cf,.413);
      schedule.push({d,g:groupGate,halo,bright:sky,range:126,scale:1})
   }
   const mirror=new T.WebGLRenderTarget(512,288,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   const camera=new T.PerspectiveCamera(),transition=new T.WebGLRenderTarget(2,2,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   mirrorMap.value=mirror.texture;
   const overlay=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
   const layer=new T.MeshBasicMaterial({map:transition.texture,transparent:true,depthWrite:false,depthTest:false});
   draw(overlay,new T.PlaneGeometry(2,2),layer,'过帘 · 适应水雾',false).frustumCulled=false;
   let prev=-9;
   function render(always,d,blend){
     const high=always||optics.quality()===2;
     const width=high?728:424,h=Math.round(width*cam.aspect**-1);
     if(mirror.width!==width||mirror.height!==h)mirror.setSize(width,h);
     const range10=high?138:optics.quality()===0?91:113;
     for(let {a,b,g} of panels)g.visible=d>=a-range10&&d<=b+range10;
     for(let {g,d:s,range,halo,bright} of schedule){
       g.visible=abs(s-d)<range;
       if(g.visible&&bright){
         const power=1-.884*depthNight.value;
         bright.color.setRGB(power,power,1-.763*depthNight.value);
         halo.material.opacity=.424*power
       }
     }
     lamp.position.copy(rider);
     if(always||state.time<prev||state.time-prev>(high?.032:.052)){
       prev=state.time;camera.copy(cam,false);camera.position.y=-cam.position.y;
       camera.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z,'YXZ');camera.updateMatrixWorld();
       wetMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
       for(const v of panels)v.sheet.visible=false;
       const old=ren.getRenderTarget();
       try{ren.setRenderTarget(mirror);ren.clear();ren.render(world,camera)}
       finally{for(const v of panels)v.sheet.visible=true;ren.setRenderTarget(old)}
     }
     if(blend>=.999){Pocket.drawScene(world);return}
     const w=min(canv.width,1440),y=Math.round(w/cam.aspect);
     if(transition.width!==w||transition.height!==y)transition.setSize(w,y);
     const clear=ren.autoClear;
     try{
       ren.setRenderTarget(transition);ren.clear();ren.render(world,cam);
       ren.setRenderTarget(null);ren.autoClear=false;layer.opacity=blend;
       ren.render(overlay,screen)
     }finally{ren.autoClear=clear;ren.setRenderTarget(null)}
   }
   return {world,render,mirror,transition,count,panels,schedule}
 }

 let pocket=null,running=null;
 const gears=[3.28,6.42,9.656,13.817,19.977],boardTime=2.452,landTime=2.684;
 function sampleBoat(d,from,t,speed){
   const c=section(d),yaw=c.yaw+from*PI;
   const heel=clamp(shortAngle(section(d+3).yaw-section(d-3).yaw)*speed*.017,-.053,.053);
   return {x:c.x,y:.017*sin(t*1.653)+.011*sin(t*2.723)+min(.044,.003*speed),z:c.z,yaw,
     bank:.019*sin(t*1.188)+heel,pitch:.013*cos(t*1.548)-min(.037,speed*.0023)}
 }
 function ship(s,t){
    const q=sampleBoat(s.at,s.from,t,s.speed);
    boat.position.set(q.x,q.y,q.z);
    boat.rotation.set(q.pitch,PI-q.yaw,q.bank,'YXZ');
    rider.value.set(0,1.482,1.171).applyQuaternion(boat.quaternion).add(boat.position);
    glide.value.set(s.at,s.direction*s.speed);depthNight.value=nightMix.value;
    poolClock.value=t;s.heading=q.yaw
 }
 function person(s,seat){
   const x=seat===0?-.491:.491;
   const p=new V(x,.157,.111).applyQuaternion(boat.quaternion).add(boat.position);
   if(s.mode===1)return p;
   const dock=stops[s.mode===0?s.from:1-s.from],u=s.mode===0?S(.015,boardTime-.056,s.age):1-S(.071,landTime-.042,s.age);
   // The first walking step starts at the actual E position. Guests who
   // board from the edge of the deck pass through the gate before sitting.
   const entry=seat===state.seat&&s.mode===0?s.origin:null;
   const foot=entry?new V(entry.x,entry.y,entry.z):dock.at(0,.662,seat?-1.32:0);
   const gate=dock.at(-1.596,.662,seat?.364:-.364);
   const path=u<.36?foot.lerp(gate,S(0,.36,u)):gate.lerp(p,S(.36,1,u));
   path.y+=.173*sin(S(.3,.953,u)*PI);
   return path
 }
 function start(from=0,peer=null){
   if(Trips.active||state.ride)return false;
   if(from!==0&&from!==1)from=0;
   const mine=state.seat,other=1-mine,to=1-from;
   const guest=!!peer;
   const s={kind:'karst10',title:'云瀑地下河 · '+stops[from].title+' → '+stops[to].title,token:peer?.id,
     from,to,direction:from?-1:1,d:clamp(peer?.d||0,0,length),at:from?length:0,
     mode:peer?.mode??0,age:peer?.age||0,speed:peer?.speed||0,gear:peer?.gear??2,hold:peer?.hold||0,
     driver:peer?.driver??mine,revision:peer?.revision||0,view:0,follow:0,prow:0,blend:0,done:0,ready:1,
     companion:guest,pad:false,exit:()=>stops[s.aborted?(s.d>length*.5?to:from):s.mode===2?to:from].id};
   const pair=()=>Trips.together(s);
   let absent=0,complete=0,displayed=false,naming='';
   function command(fn){
      if(s.driver!==mine){Trips.status('同伴在调速','你可以切换视角、转动镜头或拍照。');return}
      fn()
   }
   function change(n){command(()=>{s.gear=clamp(s.gear+n,0,gears.length-1);s.hold=0})}
   function transfer(){
     if(!pair()||s.driver!==mine||s.mode!==1)return;
     s.driver=other;s.revision++;absent=0
   }
   function view(){s.view=(s.view+1)%3;s.pan=s.tilt=0}
   function take(){Trips.snapshot('云瀑地下河 · '+zone(s.at).name)}
   s.buttons=[
     ['KeyW','加速',()=>change(1)],['KeyS','减速',()=>change(-1)],
     ['Space',()=>s.hold?'续航':'停船',()=>command(()=>{if(s.mode===1)s.hold=1-s.hold})],
     ['KeyC',()=>['船外','船头','座位'][s.view],view],
     ['KeyF','拍照',take],
     ['KeyE',()=>s.mode===2?'上岸':'提前靠岸',()=>{s.aborted=true;Trips.leave(true)},'main']
   ];
   function buttons(){
     displayed=!!pair();
     const newRows=s.buttons.slice();
     if(displayed&&s.driver===mine)newRows.splice(4,0,['KeyQ','交给同伴',transfer]);
     if(displayed&&s.driver!==mine)newRows.splice(0,3);
     Trips.panel(newRows);naming=displayed+'/'+s.driver
   }
   // The newest explicit handover wins. Distance is integrated only by
   // the helm. Passengers predict no more than one network interval.
   function remote(p,dt){
      if(p){
        s.companion=true;absent=0;
        if((p.revision||0)>s.revision){
          s.revision=p.revision;s.driver=p.driver===1?1:0;
          s.gear=clamp(p.gear|0,0,4);s.hold=+!!p.hold;s.d=clamp(p.d,0,length);
          s.speed=clamp(p.speed||0,0,20);s.mode=p.mode|0;s.age=max(0,p.age||0)
        }
      }else if(s.companion){
        absent+=dt;
        if(absent>1.674){s.companion=false;if(s.driver!==mine){s.driver=mine;s.revision++}}
      }
      if(naming!==(!!p+'/'+s.driver))buttons();
      if(s.driver===mine)return false;
      if(!p&&s.mode===2){s.age+=dt;return true}
      if(!p||p.driver!==s.driver||p.revision!==s.revision)return true;
      const since=clamp(Trips.clock()-(p.time||Trips.clock()),0,.258);
      s.gear=clamp(p.gear|0,0,4);s.hold=+!!p.hold;s.speed=clamp(p.speed||0,0,20);
      const d=clamp((p.d||0)+since*s.speed,0,length);
      if(p.mode!==s.mode||abs(d-s.d)>4.097)s.d=d;
      else s.d=clamp(L(s.d+dt*s.speed,d,1-exp(-10.479*dt)),0,length);
      s.mode=clamp(p.mode|0,0,2);s.age=(p.age||0)+since;
      if(s.mode===2)s.age=max(s.age,complete+=dt);
      return true
   }
   function autopilot(dt){
      s.age+=dt;
      if(s.mode===0){if(s.age>=boardTime){s.age=0;s.mode=1}return}
      if(s.mode===2)return;
      const pos=from?length-s.d:s.d;
      const distance=min(abs(pos-gates[0].d),abs(pos-gates[1].d));
      let speed=s.hold?0:gears[s.gear];
      const entry=min(s.d,length-s.d);
      speed=min(speed,1.214+S(.107,21,entry)*6.771+S(23,75,entry)*12.371,4.137+S(5.411,42.417,distance)*16.317);
      speed=min(speed,sqrt(max(.271,6.291*(length-s.d))));
      s.speed=L(s.speed,speed,1-exp(-dt*(s.hold?2.241:speed<s.speed?1.791:.811)));
      if(s.speed<.013&&s.hold)s.speed=0;
      s.d=min(length,s.d+s.speed*dt);
      if(s.d>=length-.012){s.d=length;s.speed=0;s.mode=2;s.age=0;s.hold=0;chime()}
   }
   s.tick=dt=>{
      const p=pair();
      if(!remote(p,dt))autopilot(dt);
      s.at=from?length-s.d:s.d;
      // Ease into each camera, keeping a trailing lens inside the fairway.
      const active=s.mode===1?S(0,4,s.d)*S(0,4,length-s.d):0;
      const t=1-exp(-dt*2.982);
      s.follow=L(s.follow,s.view===1?active:0,t);
      s.prow=L(s.prow,s.view===2?active:0,t);
      ship(s,state.time);
      const pos=person(s,mine),walk=s.mode===0?1-S(0,boardTime-.21,s.age):s.mode===2?S(.517,landTime-.046,s.age):0;
      s.walk=walk;
      P.x=pos.x;P.y=pos.y;P.z=pos.z;
      P.yaw=s.heading+shortAngle((s.mode===0?s.origin.yaw:stops[to].yaw)-s.heading)*walk;
      P.pitch=L(.025,s.mode===0?s.origin.pitch:stops[to].pitch??-.106,walk);
      const loc=zone(s.at);
      const msg=s.mode===0?'登船 · '+stops[from].title:s.mode===2?'到达 · '+stops[to].title:
        loc.name+'　'+(s.hold?'停船':(s.gear+1)+' 档')+'　'+Math.round(length-s.d)+' 米';
      const tip=s.mode===0?'随水帘进入云瀑主峰。':s.mode===2?'正在系缆，稍候上岸。':
        s.driver!==mine?'与同伴同船 · 可独立转动镜头、切换视角和拍照。':
        s.hold?'慢慢看 · 按续航重新出发。':'拖动看四周 · 可以停船、换机位和拍照。';
      Trips.status(msg,tip,s.d/length);
      if(s.mode===2&&s.age>=landTime){s.done=1;Trips.leave(true);chime()}
   };
   function attach(parent,t){
      if(boat.parent!==parent)parent.add(boat);boat.visible=true;
      for(let i=0;i<2;i++){
         const a=partnerModels[i],r=a.root;
         const hide=i===mine?s.follow<.54:!pair();
         if(hide){r.visible=false;continue}
         if(r.parent!==parent)parent.add(r);r.visible=true;
         r.position.copy(person(s,i));r.quaternion.copy(boat.quaternion);
         if(r.position.y>.474&&s.mode!==1){r.rotation.y=PI-stops[s.mode===0?from:to].yaw;a.pose(t,.721,false,'',.008)}
         else a.pose(t,0,false,'休息',.008)
      }
   }
   const drawSession=always=>{
      if(s.blend<.999){
        // Both passes project from the same physical eye for the few
        // frames spent inside spray. Do not move or replace the camera.
        attach(scene,state.time);s.draw=null;
        try{optics.frame(always)}finally{s.draw=drawSession}
      }
      attach(pocket.world,state.time);pocket.render(always,s.at,s.blend)
   };
   s.lens=()=>{
     const back=s.follow,prow=s.prow;
     const front=point(s.at+s.direction*2.339,.03,1.228);
     const first=person(s,mine);first.y+=1.223+.407*S(.172,.612,first.y);
     const off=point(s.at-5.291*s.direction,.884-.997*sin(s.pan*.53),2.479+s.tilt*.227);
     const eye=first.lerp(front,prow).lerp(off,back);
     const target=point(s.at+2.362*s.direction,.023,1.124);
     const followYaw=atan2(target.x-eye.x,eye.z-target.z);
     const free=s.mode===2?1-s.walk:1;
     const yaw=P.yaw+shortAngle(followYaw-P.yaw)*back+s.pan*(1-.482*back)*free;
     const pitch=L(P.pitch,-.138,back)+s.tilt*free+.009*sin(state.time*.96);
     Trips.camera(eye.x,eye.y,eye.z,yaw,pitch,65+back*4,.008*sin(state.time*1.214));
     const lensD=s.at+s.direction*(.117+2.219*prow-5.407*back);
     const m=min(lensD-gates[0].d,gates[1].d-lensD);
     s.blend=S(-2.747,2.631,m);s.draw=s.blend>.001?drawSession:null
   };
   s.cast=t=>attach(s.draw?pocket.world:scene,t);
   s.net=()=>({from:s.from,driver:s.driver,d:s.d,mode:s.mode,age:s.age,gear:s.gear,hold:s.hold,speed:s.speed,
     revision:s.revision,ready:s.ready,done:s.done,time:Trips.clock()});
   s.enter=()=>{
      pocket??=studio();
      running=s;moor(false);root.add(boat);boat.visible=true;buttons();s.tick(0);s.lens()
   };
   s.free=()=>{
      if(!running)return;
      root.add(boat);boat.visible=false;
      for(let a of partnerModels){if(a.root.parent!==scene)scene.add(a.root);a.root.visible=false}
      running=null;moor(true);optics.reset()
   };
   Trips.begin(s);return s
 }
 stops.forEach((o,id)=>{
   const other=stops[1-id];
   Trips.point(o.id,'云瀑地下河 · '+o.title,o.x,o.y,o.z,o.yaw,-.106,
     '沿石灰岩水廊航行约 951 米，经过玉笋林、日光穹厅与双瀑，抵达'+other.title+'。可停船看景，同伴可在途中加入。',4.331);
   const play=()=>start(id);
   R8.action(o.x,o.y,o.z,3.352,'乘地下河游船 · 去'+other.title,play,()=>abs(P.y-H)<.628,.698);
   Trips.shortcuts[o.id]=play
 });
 Trips.receivers.karst10=p=>{const i=p.from===1?1:0;Trips.arrive(stops[i].id);return start(i,p)};
 game.tick(t=>{
   if(running)return;
   poolClock.value=t;depthNight.value=nightMix.value;
   for(const [i,o] of stops.entries()){
     const d=(P.x-o.x)**2+(P.z-o.z)**2;
     if(d<131**2){o.park.position.y=.019*sin(1.419*t+i);o.park.rotation.z=.017*sin(t*1.424+.52*i)}
   }
 });
 detailCallbacks.push(({position:p})=>{
   for(const [i,o] of stops.entries()){
     const d=p.distanceToSquared(o.berth);
     o.group.visible=d<439**2;o.park.visible=!running&&d<216**2;
     portals[i].shore.visible=d<813**2
   }
 });
 frame.copy(keep);
 return {stops,route,portals,root,boat,start,gears,reserved:karstReserve10,get graphics(){return pocket}}
})();
partial9.karst10=Karst10;
