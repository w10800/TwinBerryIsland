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
   const p=[],c=[],ix=[],joins=[];
   const vert=(a,col,b=1)=>{
     p.push(a.x,a.y,a.z);c.push(col.r*b,col.g*b,col.b*b);return p.length/3-1
   };
   function grid(n,m,fn,tint,reverse=false,mask=null,edge=null){
     const base=p.length/3;
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const u=i/n,v=j/m,k=base+j*(n+1)+i;
       const a=fn(u,v),col=typeof tint==='function'?tint(u,v,a):tint;
       vert(a,col);
       if(edge){const e=edge(i,j);if(e)joins.push([k,e])}
       if(!i||!j||mask&&mask((i-.5)/n,(j-.5)/m))continue;
       const a0=k-n-2,b=k-n-1,d=k-1;
       if(reverse)ix.push(a0,k,b,a0,d,k);else ix.push(a0,b,k,a0,k,d)
     }
   }
   function mesh(parent,material,name){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
      g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
      const normal=g.attributes.normal;
      for(let [i,n]of joins){
         const k=normal.getX(i)*n.x+normal.getY(i)*n.y+normal.getZ(i)*n.z<0?-1:1;
         normal.setXYZ(i,k*n.x,k*n.y,k*n.z)
      }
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
      if(cameraPosition.y<-.43&&q.y<-.016)discard;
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
 // A unit of v is flight time, not a uniform distance down the fall.
 // Project the lip, the accelerating sheet, airborne spume and its impact
 // onto the same curved channel and preserve that datum in the reflection.
 const drops10=[],sprayPixels={value:640};
 const falling=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:stoneAtmosphere,
   vertexShader:`uniform float clock10;
    attribute vec4 currentK;
    varying vec2 tc;varying vec4 streamK;varying vec3 p;
    void main(){
      tc=uv;streamK=currentK;
      p=position;
      float d=sin(uv.y*18.7+uv.x*6.63-clock10*4.73)*cos(uv.x*42.3+clock10*1.773+uv.y);
      p.xz+=currentK.xy*(.146*uv.y+.068)*d*sin(3.14159*uv.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`uniform sampler2D ripple10,grain10;uniform float clock10,night10;
    varying vec2 tc;varying vec4 streamK;varying vec3 p;
    void main(){
      float copyK=streamK.z;
      float x=tc.x,y=tc.y;
      float v=y-clock10*streamK.w;
      float lower=smoothstep(.49,.948,y);
      vec2 salt=texture2D(ripple10,vec2(x*.512+copyK,.329*v)).rg;
      // The lip has several independent, unequal channels. Advect
      // coarse and fine noise at different scales, with no regular comb.
      float air=texture2D(grain10,vec2(.194*x+.13*copyK,.123*v+.54)).g;
      float drift=texture2D(grain10,vec2(.309*x+1.23,.138*v+.25*copyK)).g;
      float u=x+(.015+.04*y)*(air-.5)+.012*(salt.x-.5);
      float knot=texture2D(grain10,vec2(.33*u-.36,.127*v)).b;
      float flume=texture2D(grain10,vec2(1.34*u+copyK+.77,.072*v+.015*knot)).g;
      float thread=texture2D(grain10,vec2(1.11*u+.003*(drift-.5),.017*v+.27*copyK)).b;
      float tail=texture2D(grain10,vec2(.861*u,.744*v)+.011*salt).b;
      float banks=1.-smoothstep(0.,.148,abs(u-.19));
      banks+=.73*(1.-smoothstep(.013,.134,abs(u-.445)));
      banks+=1.-smoothstep(.043,.171,abs(u-.718));
      banks+=.461*(1.-smoothstep(.016,.068,abs(u-.901)));
      float lace=smoothstep(.352,.731,.59*thread+.156*knot+.59*flume-.163+.289*(air-.46));
      float body=clamp(.136+.716*banks+1.076*(drift-.533)+.433*(flume-.443),.029,1.);
      float width=.044+.119*air;
      float edge=smoothstep(.0,width,min(u,1.-u)+.126*(flume-.478)+.061*(tail-.54)*lower);
      float crush=smoothstep(.839,1.,y);
      float density=(.033+(.194+.573*lace)*body)*(.78+.441*knot);
      density+=crush*.207*smoothstep(.42,.63,tail+.097*salt.y);
      if(copyK>.01)density*=.074+.398*smoothstep(.41,.657,.674*drift+.37*flume);
      float a=clamp(density*edge,0.,.834)*(1.-smoothstep(.977,1.,y));
      vec3 glint=mix(vec3(.125,.393,.425),vec3(.899,.982,.934),.208+.494*lace+.144*body+.173*crush);
      float distanceK=length(cameraPosition-p);
      glint*=1.-.523*night10;
      glint*=.789+.313*air+.128*tail;
      gl_FragColor=vec4(glint,a*(1.-smoothstep(84.,143.,distanceK)));

      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 const aerosol=new T.ShaderMaterial({
   uniforms:{...stoneAtmosphere,sprayPX:sprayPixels},transparent:true,depthWrite:false,
   vertexShader:`uniform float clock10,sprayPX;
     attribute vec3 velocityK;attribute vec4 cycleK;
     varying vec3 contactK;varying float seedK;
     void main(){
        float modeK=cycleK.z;
        seedK=cycleK.w;
        float t=fract(cycleK.x+clock10/cycleK.y),age=t*cycleK.y;
        vec3 p=position+velocityK*age;
        float mist=step(.5,modeK),fine=step(1.5,modeK);
        float f=smoothstep(.0,.078+.22*mist,t)*(1.-smoothstep(.52+.26*(1.-mist),.996,t));
        if(mist>.5){
           p.xz+=vec2(.212*sin(6.*seedK+3.1*age),.176*cos(13.7*seedK+4.44*age))*t;
           p.y+=.124*sin(16.3*seedK+2.14*age)*t;
        }else p.y-=4.905*age*age;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float size=mix(.026+.108*seedK*seedK,(1.18+seedK*1.127)*(1.+1.061*t),mist);
        size=mix(size,size*1.316,fine);
        float px=size*sprayPX/max(.17,-mv.z);
        gl_PointSize=mix(clamp(px,1.41,8.3),clamp(px,2.,159.),mist);
        gl_Position=projectionMatrix*mv;
        float fade=(1.-smoothstep(64.,115.,-mv.z))*smoothstep(-.047,.11,p.y);
        float a=mix(min(1.,px*.91),mix(.216,.112,fine),mist);
        contactK=vec3(a*f*fade,mist,t);
     }`,
   fragmentShader:`uniform sampler2D grain10;uniform float clock10,night10;
     varying vec3 contactK;varying float seedK;
     void main(){
        vec2 u=gl_PointCoord-.5;
        float r=length(u),fade=1.-smoothstep(.023,.478,r);
        if(r>.482||contactK.x<.0009)discard;
        if(contactK.y>.5){
           vec2 st=u*.651+vec2(seedK+.031*clock10,seedK*1.45-contactK.z*.376);
           float curls=texture2D(grain10,st).g+.44*texture2D(grain10,st*2.79+.057).b;
           fade*=.272+1.076*smoothstep(.482,.994,curls);
        }
        vec3 tone=mix(vec3(.697,.883,.856),vec3(.926,.978,.953),seedK);
        if(contactK.y<.5){
           float spec=1.-smoothstep(.028,.183,length(u+vec2(.066,.086)));
           tone=mix(tone*.623,vec3(1.22,1.32,1.21),spec);
           fade=1.-smoothstep(.212,.481,r);
        }
        gl_FragColor=vec4(tone*(1.-.452*night10),fade*contactK.x);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
     }`
 });
 // Short, translucent splines for the denser sheets kicked up by the
 // impact. Geometry follows the ballistic path, including the return leg.
 const spindrift=new T.ShaderMaterial({
    uniforms:stoneAtmosphere,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`uniform float clock10;attribute vec3 liftK;attribute vec4 dropK;
       varying vec4 fibreK;
       void main(){
          float cycle=fract(clock10/dropK.x+dropK.y);
          float age=max(.0,cycle-dropK.w*uv.y)*dropK.x;
          vec3 p=position+liftK*age;
          p.y-=4.905*age*age;
          vec3 velocity=liftK-vec3(0.,9.81*age,0.);
          vec3 right=normalize(cross(velocity,cameraPosition-p)+vec3(.00003));
          float breadth=(.38+.62*uv.y)*(.78+.282*cos(dropK.y*64.+age*8.77));
          p+=right*(uv.x-.5)*dropK.z*breadth;
          vec4 v=modelViewMatrix*vec4(p,1.);
          float wet=smoothstep(.004,.114,p.y)*(1.-smoothstep(63.,88.,-v.z));
          fibreK=vec4(uv,wet*(1.-smoothstep(.729,.998,cycle)),dropK.y);
          gl_Position=projectionMatrix*v;
       }`,
    fragmentShader:`varying vec4 fibreK;uniform sampler2D grain10;uniform float night10;
       void main(){
          float grain=texture2D(grain10,vec2(fibreK.y*.031+fibreK.w,fibreK.x*.096)).g;
          float edge=(1.-smoothstep(.042,.488,abs(fibreK.x-.5)))*sin(fibreK.y*3.14159);
          float shine=mix(.466,1.,smoothstep(.19,.683,grain));
          vec3 c=mix(vec3(.373,.752,.76),vec3(.968,.999,.946),shine);
          gl_FragColor=vec4(c*(1.-night10*.417),edge*fibreK.z*shine*.913);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 });
 function fling(parent,k,r){
    const xyz=[],uv=[],velocity=[],cycle=[],idx=[],s=k.bank;
    const size=clamp(k.height/18,.876,1.18);
    const portal=k.door;
    for(let i=0;i<(portal?104:188);i++){
       const u=r(.012,.988),p=k.stream(u,1),len=portal?r(1.626,3.792):r(1.749,6.214)*size;
       const reach=r(.427,4.491),cross=r(-2.773,2.772),n=4;
       const sign=u<.5?-1:1;
       const x=portal?-.114*reach*s.dz*sign+cross*.651*s.dx:reach*s.dz*k.sign-cross*s.dx;
       const z=portal?.114*reach*s.dx*sign+cross*.651*s.dz:-reach*s.dx*k.sign-cross*s.dz;
       const life=2*len/9.81,seed=r(),breadth=portal?r(.019,.097):r(.037,.174),trail=r(.048,.187);
       for(let j=0;j<=n;j++)for(let side=0;side<2;side++){
          const v=xyz.length/3;
          xyz.push(p.x,.049,p.z);velocity.push(x,len,z);
          cycle.push(life,seed,breadth,trail);uv.push(side,j/n);
          if(j&&side)idx.push(v-3,v-2,v,v-3,v,v-1)
       }
    }
    const g=new T.BufferGeometry();
    for(const [a,p,n]of [['position',xyz,3],['uv',uv,2],['liftK',velocity,3],['dropK',cycle,4]])g.setAttribute(a,new T.Float32BufferAttribute(p,n));
    g.setIndex(idx);g.computeBoundingSphere();g.boundingSphere.radius+=8.36;
    const mesh=draw(parent,g,spindrift,'飞溅 · 水花抛弧',false);mesh.renderOrder=6;k.arcs=mesh
 }

 // Narrow impact fans around the two measured feet of a portal. They
 // follow the same curved waterline in the exterior and the river pass.
 const outwashMat=new T.ShaderMaterial({
    uniforms:stoneAtmosphere,side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`uniform float clock10;
       varying vec2 uvK;varying vec3 wetK;
       void main(){
          vec3 p=position;uvK=uv;
          float phase=clock10*2.16+p.z*.73;
          p.y+=.018*sin(phase+p.x*.787)+.011*cos(phase*2.17);
          wetK=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
    fragmentShader:`uniform float clock10,night10;uniform sampler2D ripple10,grain10;
       varying vec2 uvK;varying vec3 wetK;
       void main(){
          vec2 sampleK=wetK.xz*.083;
          vec2 wind=texture2D(ripple10,sampleK+vec2(.061,-.042)*clock10).rg-.5;
          vec2 eddy=texture2D(grain10,uvK*.131+.023*wind+vec2(.053,-.017)*clock10).gb;
          vec2 drift=uvK+wind*.32+.23*(eddy-.5);
          float r=length(vec2(max(.0,abs(drift.x)-.989),drift.y));
          float plume=1.-smoothstep(.036,.662,r+.316*(eddy.x-.47));
          float froth=smoothstep(.247,.66,eddy.x+.212*wind.y+.17*(eddy.y-.4));
          float pulse=sin(r*13.18-5.721*clock10+eddy.x*3.322);
          float ring=smoothstep(.263,.9,pulse)*exp(-1.173*r);
          float edge=(1.-smoothstep(1.696,2.063,abs(uvK.x)))*(1.-smoothstep(.864,1.539,abs(uvK.y)));
          float a=edge*(plume*(.34+.419*froth)+ring*.493);
          vec3 c=mix(vec3(.173,.632,.668),vec3(.911,.984,.96),.44+.421*froth);
          gl_FragColor=vec4(c*(1.-.591*night10),a*(1.-smoothstep(45.,105.,distance(wetK,cameraPosition))));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 });
 function outwash(parent,k){
    const p=[],uv=[],idx=[],s=k.bank;
    for(let side of [-1,1]){
       for(let j=0;j<=8;j++)for(let i=0;i<=22;i++){
          const x=(i/22-.5)*4.132,r=(j/8-.5)*3.117;
          const u=clamp(.5+side*(.25+x/4.986),0,1);
          const a=s.at(side*(3.7925+x+.089*sin(7.032*u)),.066,.118*sin(16*u)+.37+r);
          const n=p.length/3;p.push(...a.toArray());uv.push(x,r);
          if(i&&j)idx.push(n-24,n-23,n,n-24,n,n-1)
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeBoundingSphere();
    k.outwash=draw(parent,g,outwashMat,'拱脚双涡 · 细浪',false);k.outwash.renderOrder=3
 }

 function profile(d,span,height,depth,door){
    const bank=section(d),sign=depth<0?-1:1,out=abs(depth);
    const lip=t=>sign*(out+.164*sin(t*1.01)+.111*cos(t*2.08));
    const head=t=>height+.105*sin(1.211*t)+.046*cos(t*2.716);
    const wet=t=>sign*(out*.791+.268*sin(.897*t)+.119*cos(1.763*t));
    const lipGate=[];
    if(door){
       // At each source find the actual ceiling of the rock arch. Leave
       // the central navigation channel open all the way down to the water.
       for(let side of [-1,1])for(let j=0;j<=24;j++){
          let a=0,b=1.374;
          const t=j/24,goal=2.392+t*1.928;
          for(let pass=0;pass<12;pass++){
             const p=gallery(d,(a+b)*.5*side);
             if(hypot(p.x-bank.x,p.z-bank.z)<goal)a=(a+b)*.5;else b=(a+b)*.5
          }
          lipGate.push(gallery(d,(a+b)*.5*side))
       }
    }
    function stream(u,time,spray=0,gateSide=0){
       const x=span*(u-.5),f=time*time;
       if(door){
          const side=gateSide||(u<.5?-1:1),j=abs(u-.5)*48,i=min(23,Math.floor(j)),base=side<0?0:25;
          const p=lipGate[base+i].clone().lerp(lipGate[base+i+1],j-i);
          const end=bank.at(side*(2.546+.089*sin(7.032*u)+2.493*abs(2*u-1)),0,.118*sin(16*u)+.37);
          const h=p.y+.132;
          p.lerp(end,time);p.y=h*(1-f)-.127*f;return p
       }

       const t=x*(.791+.209*time)+.077*sin(PI*time)*sin(14.13*u);
       const y=head(t)*(1-f)-.114*f;
       const drape=sin(PI*time)*(.21*sin(1.36*t+time*4)+.167*sin(t*2.213));
       return point(d+t,L(lip(t),wet(t),time)+sign*(drape-spray),y)
    }
    return {d,span,height,depth,door,bank,sign,lip,head,wet,stream,foot:stream(.5,1)}
 }
 function fallSheet(parent,centre,span,height,depth=1,door=false,existing=null){
   const k=existing||profile(centre,span,height,depth,door);
   const {bank:s,stream}=k,positions=[],uv=[],rays=[],index=[];
   function ply(cols,rows,a,b,shift,side=0){
      const base=positions.length/3;
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const u=i/cols,t=j/rows,v=L(a,b,u),f=sin(t*PI);
        const layer=shift*f*(.829+.396*sin(1.33*t+u*6.471));
        const p=stream(v,t,layer,side);
        positions.push(p.x,p.y,p.z);uv.push(u,t);rays.push(door?-s.dz:s.dx,door?s.dx:s.dz,shift*6.451,sqrt(4.905/height));
        const n=base+j*(cols+1)+i;
        if(i&&j)index.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1)
      }
   }
   if(door){ply(19,18,0,.5,0,-1);ply(19,18,.5,1,0,1)}else ply(43,26,0,1,0);
   if(!door){
      ply(12,17,.011,.354,.37);
      ply(14,17,.487,.976,.284)
   }
   const g=new T.BufferGeometry();
   for(let [a,v,n]of [['position',positions,3],['uv',uv,2],['currentK',rays,4]])g.setAttribute(a,new T.Float32BufferAttribute(v,n));
   g.setIndex(index);g.computeBoundingSphere();
   const mesh=draw(parent,g,falling,'悬泉 · 水脉',false);mesh.renderOrder=4;
   const random=rnd(Math.round(centre*1087)),mist=new T.BufferGeometry(),source=[],motion=[],phase=[];
   const size=door?.613:clamp(height/18,.924,1.18);
   const directX=door?s.dx:s.dz*k.sign,directZ=door?s.dz:-s.dx*k.sign;
   for(let mode of [0,1,2]){
      const n=door?[182,31,13][mode]:[818,83,34][mode];
      for(let i=0;i<n;i++){
         const u=random(.041,.959),p=stream(u,1);
         const v=mode===0?random(1.57,7.82)*size:random(.341,.983)*(1+.164*(mode-1))*size;
         const a=mode===0?random(.84,5.19)*size:random(.477,1.441)*size;
         const drift=random(-1,1)*(mode===0?2.22:.563);
         const life=mode===0?2*v/9.81:random(1.57,3.51);
         p.y=.057+random(0,.118);
         source.push(p.x,p.y,p.z);
         if(door){
            const side=u<.5?-1:1;
            motion.push(-a*s.dz*side*.241+drift*s.dx*.52,v,a*s.dx*side*.241+drift*s.dz*.52)
         }else motion.push(a*directX+drift*directZ,v,a*directZ-drift*directX);
         phase.push(random(),life,mode,random())
      }
   }
   for(const [key,p,l]of [['position',source,3],['velocityK',motion,3],['cycleK',phase,4]])mist.setAttribute(key,new T.Float32BufferAttribute(p,l));
   mist.computeBoundingSphere();mist.boundingSphere.radius+=6.714;
   const spray=new T.Points(mist,aerosol);
   spray.name='落水线 · 飞沫与水雾';spray.renderOrder=5;
   spray.onBeforeRender=(renderer,scene,camera)=>{
      sprayPixels.value=min(1638,(renderer.getRenderTarget()?.height||canv.height)*.5*camera.projectionMatrix.elements[5])
   };
   parent.add(spray);
   fling(parent,k,random);
   if(door)outwash(parent,k);
   k.spray=spray;k.sheet=mesh;drops10.push(k);
   return k.foot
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
 // Continuous, water-level penumbra below each real vault. It is a
 // shallow, translucent colour wash, leaving the bed and waves readable.
 // Its two edges follow the width of the actual passage.
 const archShade=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:stoneAtmosphere,
   vertexShader:`uniform float clock10;
    varying vec2 withinK;varying vec3 worldK;
    void main(){
       vec3 p=position;
       p.y+=.009*sin(clock10+2.328*p.x+.47*p.z)+.007*cos(.39*p.x-1.776*p.z+clock10*.771);
       withinK=uv;worldK=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`uniform sampler2D ripple10,grain10;uniform float night10,clock10;
    varying vec2 withinK;varying vec3 worldK;
    void main(){
       vec2 u=worldK.xz*.081;
       vec4 wave=texture2D(ripple10,u+.034*clock10);
       float foam=texture2D(grain10,u*.72+wave.rg*.079-.025*clock10).g;
       float d=withinK.y;
       float m=abs(withinK.x*2.-1.);
       float shadow=smoothstep(.014,.741,d+.038*(foam-.45));
       float edge=1.-smoothstep(.731,.986,m);
       float flank=smoothstep(.162,.877,m);
       float y=.632+.264*flank+.079*foam;
       vec3 tint=mix(vec3(.014,.124,.132),vec3(.006,.027,.039),smoothstep(.192,.94,d));
       tint*=.841+.447*wave.b;
       tint+=vec3(.021,.037,.043)*smoothstep(.681,.874,wave.a+.49*(foam-.41))*(1.-d);
       tint*=1.-.562*night10;
       gl_FragColor=vec4(tint,shadow*edge*y);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 });
 function veil(shore,entrance,till,dir){
    const g=new T.PlaneGeometry(1,1,14,24),p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){
       const u=uv.getX(i),t=uv.getY(i),d=L(entrance-dir*2.633,till,t);
       const a=point(d,(2*u-1)*vault(d).w*1.248,.063);
       p.setXYZ(i,a.x,a.y,a.z)
    }
    g.computeBoundingSphere();
    const water=draw(shore,g,archShade,'拱脚 · 水面遮阴',false);
    water.renderOrder=2
 }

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
   veil(shore,entrance,till,dir);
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
 const sources=cascades.map(([fraction,side,span,h])=>{
    const d=length*fraction;
    return profile(d,span,h,vault(d).w*.759*side,false)
 });
 const pools=sources.map(a=>new T.Vector4(a.d,a.depth*.791,a.span*.5,a.sign));
 function reserveFlow(d,x){
    if(abs(x)<4)return x;
    for(let s of sources){
       const r=abs(d-s.d),e=s.span*.5;
       if(r>=e+2.147||x*s.sign<0)continue;
       const edge=abs(s.depth)+1.61;
       const f=1-S(e+.084,e+2.147,r);
       return s.sign*L(abs(x),max(abs(x),edge),f)
    }
    return x
 }
 const trace10=`
     uniform vec4 basins10[4];
     vec2 fallDistance10(vec2 channelK,vec4 profileK){
        float t=clamp(channelK.x-profileK.x,-profileK.z,profileK.z);
        float r=profileK.y+profileK.w*(.268*sin(t*.897)+.119*cos(t*1.763));
        return vec2(channelK.x-profileK.x-t,channelK.y-r);
     }`;

 const waterMaterial=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{...stoneAtmosphere,mirror10:mirrorMap,project10:wetMatrix,hull10:glide,basins10:{value:pools}},
   vertexShader:trace10+`uniform float clock10;uniform mat4 project10;uniform vec2 hull10;
     varying vec4 rim;varying vec3 worldP;varying vec2 channel;
     void main(){
       vec3 p=position;channel=uv;
       float trail=max(0.,(hull10.x-uv.x)*sign(hull10.y));
       float ripple=sin(.91*uv.x-clock10*1.24+p.x*2.37)+.54*cos(p.z*2.157+clock10);
       float wake=exp(-.136*trail)*min(1.,trail*.36)*abs(hull10.y)*.0017;
       p.y+=.019*ripple+wake*sin(abs(uv.y)*11.-trail*1.57-clock10*12.);
       for(int i=0;i<4;i++){
          vec4 basin=basins10[i];
          if(abs(channel.x-basin.x)>basin.z+9.6)continue;
          float r=length(fallDistance10(channel,basin));
          float beat=.067*sin(3.17*r-3.463*clock10)+.044*sin(.731*channel.x+6.83*clock10);
          p.y+=exp(-.413*r)*beat;
       }
       worldP=p;
       rim=project10*vec4(p,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:trace10+`uniform vec2 hull10;uniform sampler2D ripple10,mirror10,grain10;uniform float clock10;
     varying vec4 rim;varying vec3 worldP;varying vec2 channel;
     void main(){
       vec2 st=channel*vec2(.098,.158)+vec2(-clock10*.069,.036*clock10);
       vec4 a=texture2D(ripple10,st);
       vec4 b=texture2D(ripple10,st*.51-a.rg*.049-vec2(.057,.049)*clock10);
       vec2 warp=(a.rg-.5)+(b.gb-.5)*.556;
       float churn=0.,rings=0.;
       for(int i=0;i<4;i++){
          vec4 basin=basins10[i];vec2 st10=channel-basin.xy;
          if(abs(st10.x)>basin.z+10.6||abs(st10.y)>10.93)continue;
          vec2 delta=fallDistance10(channel,basin);
          float r=length(delta);
          vec2 side=delta/max(.035,r);
          vec2 salt=texture2D(grain10,st10*.075+warp*.018+vec2(.019,-.037)*clock10).gb;
          vec2 q=texture2D(grain10,st10*.094+salt*.081-vec2(.024,.018)*clock10).gb;
          float foamy=texture2D(ripple10,st10*.107+vec2(.051,.039)*clock10+vec2(q.g,salt.x)*.109).g;
          float noiseK=1.27*(q.x-.5)+.764*(salt.x-.5)+.38*(foamy-.5);
          float phase1=6.32*r-clock10*5.187+noiseK*2.813;
          float phase2=10.26*r-clock10*7.95+noiseK*4.49;
          float decay=exp(-.416*r);
          float shoulder=length(vec2(st10.x-.553*basin.z,st10.y+.16));
          float pulse=sin(phase1)+.38*sin(phase2)+.327*cos(5.18*shoulder-4.77*clock10);
          warp+=side*(pulse*.471*decay)+warp.yx*(q.y-.35)*decay;
          rings+=smoothstep(.415,1.153,pulse)*decay*(.276+.885*salt.y);
          float wash=1.-smoothstep(.044,2.643,r+1.74*noiseK);
          float band=.19+.81*smoothstep(.449,.703,.71*salt.x+.38*q.g+.1*foamy);
          float islands=smoothstep(.391,.653,.711*q.x+.33*foamy+.22*salt.y-.127);
          churn=max(churn,wash*(.21+band*.624+.349*islands));
       }

       vec3 eye=normalize(cameraPosition-worldP);
       float f=.216+.784*pow(1.-clamp(eye.y,0.,1.),3.);
       vec2 tex=rim.xy/max(.001,rim.w)*.5+.5;
       vec3 reflected=texture2D(mirror10,clamp(tex+warp*.044,vec2(.002),vec2(.998))).rgb;
       float d=(hull10.x-channel.x)*sign(hull10.y);
       float dl=abs(channel.y)-1.032-.311*max(0.,d);
       float wake=exp(-abs(dl)*4.-max(0.,d)*.197)*smoothstep(-2.291,2.,d)*smoothstep(0.,5.,abs(hull10.y));
       vec3 tint=vec3(.018,.115,.127)*(.58+.32*a.b+.37*b.a);
       vec3 liquid=mix(tint,reflected*vec3(.701,.934,.971),f*.886);
       float glitter=smoothstep(.661,.975,a.a*b.a+.274*b.b);
       liquid+=vec3(.154,.341,.374)*glitter*.43+vec3(.53,.723,.731)*wake*(.42+.72*a.g);
       liquid=mix(liquid,vec3(.342,.73,.763),min(.381,rings*.539));
       liquid=mix(liquid,vec3(.513,.807,.821),min(.901,churn*.782));
       gl_FragColor=vec4(liquid,clamp(.543+.384*f+.352*wake+.422*churn+.083*rings,.51,1.));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 function reach(a,b,world,holes,first,steps){
   const g=group('地下河 · '+zone((a+b)/2).name,world),r=rnd(68319+Math.floor(a*71)),body=batch();
   const qAt=f=>L(a,b,f);
   const colour=(u,v,p)=>tint(qAt(v),p);
   // Wall and vault form a continuous horseshoe. Each span begins with the
   // exact same terminal ring as its neighbour, including the noisy ledges.
   const cuts=holes.filter(c=>first<=c.j+c.n&&first+steps>=c.j-c.n);
   const omit=cuts.length?(u,v)=>cuts.some(c=>c.covers(u*radialCount,first+v*steps)):null;
   const seam=(x,z)=>{
      if(z!==0&&z!==steps&&!cuts.some(c=>abs(x-c.i)<=c.m&&abs(first+z-c.j)<=c.n&&
         (abs(x-c.i)===c.m||abs(first+z-c.j)===c.n)))return;
      return seamNormal(qAt(z/steps),PI*(x/radialCount-.5))
   };
   body.grid(radialCount,steps,(u,v)=>gallery(qAt(v),PI*(u-.5)),colour,false,omit,seam);
   for(let c of cuts)c.owners.push(g);
   body.grid(14,steps,(u,v)=>{
     const d=qAt(v),p=point(d,(2*u-1)*vault(d).w*1.217,-1.241-2.786*sin(u*PI));
     p.y+=.33*N(d*.149,13*u);return p
   },(u,v,p)=>C(0x327162,.359+.847*N(p.x*.37,p.z*.54)));
   const plunges=sources.some(k=>k.d>a-12&&k.d<b+12);
   const water=new T.PlaneGeometry(1,1,24,steps*(plunges?3:2)),pos=water.attributes.position,uv=water.attributes.uv;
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
      if(cuts.some(h=>abs(d-h.d)<h.width+3.08&&x*h.side>-.974))continue;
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
       x=reserveFlow(d,k*max(4.583,w*r(.561,.949))),y=r(.091,.567)*v.h;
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
          return point(q,reserveFlow(q,side*max(4.448,x)),-1.626+(high*(.711+.247*sin(PI*u))+.573*crest)*t+size*pow(t,3))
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
            return s.at(reserveFlow(mid,side*max(4.943,x+cos(k)*e)),
               level+h*(.155*sin(k*3.+az)+.137*cos(2*k))*(1-t*t),r*e*sin(k))
         },(u,t)=>col.clone().multiplyScalar(.628+.51*t+.117*cos(tau*u+az)))
      }
   }
   const modelled=body.mesh(g,mineral,'方解石与深色灰岩');
   panels.push({g,a,b,sheet,modelled});return g
 }
 function altar(world,k){
    const {d,sign,depth,span,height,bank,head,lip,wet}=k,w=span*.901;
    const alcove=group('钙华水台 · 悬泉',world),banks=batch(),r=rnd(Math.round(d*112));
    const start=t=>S(.407,.794,abs(t)/span),raw=(t,p)=>{
       // The rock follows the same trajectory as the stream at this
       // elevation, but deepens under the lip where erosion is strongest.
       const v=sqrt(unit(1-p));
       return abs(L(lip(t),wet(t),v))+.327+.16*sin(t*.86+2.61*p)+v*(1.498+.383*cos(t*.84))
    };
    const root=(t,h)=>vault(d+t).w*1.26+.329+.198*sin(1.48*t+.25*h);
    function faceAt(t,h){
       const e=start(t),u=unit(h/head(t)),v=sqrt(max(0,1-u));
       const tooth=.254*cos(h*2.362+.883*t)+.084*sin(3.814*t+21.33*u)+.161*cos(.821*t-.5*h);
       const b=raw(t,u)+v*tooth+.126*sin(t*1.184)*sin(PI*u);
       return point(d+t,sign*L(b,root(t,h),e),h)
    }
    const low=-3.733;
    // Cut a continuous spill sill and reveal its lower return. The water
    // touches exactly the same series of points at the head; the older
    // free-hanging ledges no longer have a gap behind their top edge.
    const rows=[0,.048,.119,.168,.226,.259,.306,.343,.467,.576,.663,.701,.773,.82,.939,.978,.991,1];
    const topAt=t=>head(t)+.308*start(t)*sin(.753*t);
    const colour=(u,t,p)=>tint(d+L(-w,w,u),p,1).multiplyScalar(.979+.147*sin(u*9.881+t*1.113)+.133*t);
    banks.grid(44,rows.length-1,(u,f)=>{
       const t=L(-w,w,u),v=rows[Math.round(f*(rows.length-1))];
       let p=faceAt(t,L(low,topAt(t),v));
       if(v>.975)p.lerp(point(d+t,L(lip(t),sign*root(t,p.y),start(t)),p.y),S(.975,1,v));
       return p
    },colour);
    banks.grid(44,7,(u,v)=>{
       const t=L(-w,w,u),h=topAt(t);
       return point(d+t,L(lip(t),sign*root(t,h),start(t)+(1-start(t))*v),
          h+.184*sin(.531*t+v*3.91)*sin(PI*v)+.127*v)
    },(u,v,p)=>colour(u,v,p).multiplyScalar(1.297));
    // Thin, rippled flowstone terraces grow on the flanks. Their ends
    // dissolve back into the common wall; the lip casts a dark return.
    for(let i=0;i<6;i++){
       const t0=span*(i%2?.33:-.33)+r(-.71,.71),mid=height*(.104+i*.146);
       const extent=span*r(.232,.407),shelf=r(.489,1.112);
       banks.grid(25,6,(u,t)=>{
          const along=t0+extent*(u-.5)*2;
          const wave=.289*sin(along*.84+i)+.061*sin(2.17*along+t*3.42);
          const h=mid+wave-.819+1.019*t;
          const p=faceAt(along,h),edge=section(d+along),v=.489+.511*sin(PI*u);
          const f=shelf*(1.16*pow(sin(PI*t*.835),3.94)+.183*t-.791*pow(t,12))*v;
          const project=f*sin(PI*u)-.215;
          p.x+=sign*edge.dz*project;p.z-=sign*edge.dx*project;
          return p
       },(u,t,p)=>tint(d+t0,p,1).multiplyScalar(.613+.857*t))
    }
    // Small tapering calcite teeth spring from the same wet beds as the
    // source. A dark, narrow mineral band traces the saturated rock.
    for(let i=0;i<28;i++){
       const t=span*(i%2?-1:1)*r(.309,.545),size=r(.05,.174);
       const anchor=faceAt(t,topAt(t)-.304),h=r(.381,1.961);
       const c=tint(d+t,anchor,1);
       banks.grid(7,4,(u,v)=>{
          const a=u*tau,diam=size*pow(1-v,.833)*(1+.19*sin(a*3+i));
          return new V(anchor.x+diam*cos(a),anchor.y+.161-h*v,anchor.z+diam*sin(a))
       },(u,v)=>c.clone().multiplyScalar(.623+.346*v))
    }
    k.rock=banks.mesh(alcove,mineral,'瀑肩 · 胶结石唇与钙华阶池');
    fallSheet(alcove,d,span,height,depth,false,k);
    k.group=alcove;schedule.push({d,g:alcove,range:145});
 }

 // The opening belongs to a continuous survey strip. A shaft can span
 // two construction sections without snapping to either one's frame.
 const wells=[[.215,1,3.74,.767],[.48,-1,8.13,1.01],[.509,1,4.347,.93],[.753,-1,4.239,.866]];
 const wellSkins=[];
 function seamNormal(d,a){
    return gallery(d,a+.019).sub(gallery(d,a-.019))
       .cross(gallery(d+.376,a).sub(gallery(d-.376,a))).normalize()
 }
 function bore(start,end,count,steps){
    const out=[],ds=(end-start)/(count*steps),da=PI/radialCount;
    for(const [f,side,width,scale]of wells){
       // Retain the four surveyed axes. The *outer* ring shares every
       // single edge of the surrounding rock. The cut at the actual lip
       // is made by polar resampling several metres inside that boundary.
       const oldN=max(2,Math.round(width/ds));
       const original=Math.floor((f*length-start)/(steps*ds))*steps;
       const j=original+clamp(Math.round((f*length-start)/ds)-original,oldN+1,steps-oldN-1);
       const d=start+j*ds,s=section(d),v=vault(d),i=Math.round(radialCount*(.5+side*.083));
       const aspect=width>6?.673:.731,rx=width*aspect/(da*v.w),rz=width*1.073/ds;
       const m=max(4,ceilSafe(rx*1.69)),n=max(5,ceilSafe(rz*1.676));
       const local=(x,z)=>[d+z*ds,(i+x-radialCount*.5)*da];
       const cursor=k=>{
          let x,z;
          if(k<2*m){x=k-m;z=-n}
          else if(k<2*m+2*n){x=m;z=k-2*m-n}
          else if(k<4*m+2*n){x=3*m+2*n-k;z=n}
          else{x=-m;z=4*m+3*n-k}
          return {x,z,a:atan2(z/n,x/m)}
       };
       const N=4*(m+n),base=[];
       for(let k=0;k<N;k++){
          const {x,z}=cursor(k),[u,a]=local(x,z),p=gallery(u,a);
          base.push({p,c:tint(u,p),normal:seamNormal(u,a)})
       }
       const shift=side*v.w*sin(4*da),phase=d*.027;
       const rough=(a,t=0)=>1+.095*sin(3*a+phase+t*.4)+.069*cos(5*a-1.7*t-phase)
          +.044*sin(9*a+.7+phase+1.6*t)+.028*cos(14*a+phase-.6*t);
       const arcs=Array.from({length:N*2},(_,k)=>{
          const {x,z,a}=cursor(k*.5),u=cos(a),l=sin(a),r=rough(a);
          const uv=local(rx*u*r,rz*l*r);
          const lip=s.at(shift+width*aspect*r*u,0,width*1.073*r*l);
          const key=.5+.19*sin(7*a+.33)+.18*cos(4*a+phase)+.13*sin(11*a);
          lip.y=gallery(...uv).y-(.217+.854*key)*min(1.7,width*.217);
          return {x,z,a,u,l,r,uv,lip,key}
       });
       const height=max(...arcs.map(q=>q.lip.y)),topY=height+width*1.713+3.76;
       const centre=s.at(shift,0),lift=side*width*.343;
       const rings=[base],rims=[];
       for(const t of [.198,.399,.612,.774,.918,1]){
          const arr=arcs.map(({x,z,u,l,r,uv,a,lip,key})=>{
             const [along,angle]=local(L(x,rx*u*r,t),L(z,rz*l*r,t));
             const p=gallery(along,angle).lerp(lip,S(.531,1,t));
             const edge=sin(t*PI);
             p.y+=edge*(.114*cos(8*a+phase+7*t)-.126*key+.219*cos(4*a-11*t+phase));
             const c=tint(along,p);
             const pale=C(0xb2afa0,.64+.21*key+.092*sin(3*a+phase));
             c.lerp(pale,S(.43,1,t)*.384).multiplyScalar(.923+.074*cos(8.43*t+1.02*key-1.2)+.1*t);
             if(t===1)rims.push(p);
             return {p,c}
          });
          rings.push(arr)
       }
       // Bent solution flutes, a recessed drip lip and two flaring beds
       // meet an irregular skylight. All angular harmonics close at 2π.
       for(const [t,rad,shade]of [[.008,.982,.861],[.023,.951,.903],[.046,.941,.723],
          [.068,.974,.621],[.102,1.013,.708],[.156,1.026,.769],[.226,.994,.936],
          [.328,1.021,.818],[.422,1.084,.978],[.549,1.093,1.06],[.65,1.169,1.21],
          [.752,1.167,1.34],[.84,1.215,1.39],[.921,1.314,1.69],[1,1.361,1.86]]){
          rings.push(arcs.map(({u,l,a,key,lip})=>{
             const r=rough(a,t)*rad;
             const X=shift+width*aspect*r*u+lift*t;
             const Z=width*(1.073*r*l-.13*t);
             const y=L(lip.y,topY+.208*sin(3*a+phase),t)+.25*sin(t*PI)*sin(5*a+phase+t*5);
             const p=s.at(X,y,Z);
             const c=tint(d+Z,lip).lerp(C(0xc1cbb6,.818+.185*key),S(0,.35,t)*.52+.16);
             c.multiplyScalar(shade*(1+1.29*t*t)*(.849+.22*key));
             return {p,c}
          }))
       }
       out.push({d,h:v.h,side,width,scale,phase,s,ds,m,n,i,j,shift,aspect,centre,rings,rims,
          axis:s.at(shift+lift,topY,-width*.13),height,owners:[],
          covers:(u,w)=>abs(u-i)<m&&abs(w-j)<n})
    }
    return out
 }
 function ceilSafe(v){return Math.ceil(v-1e-8)}
 // A warped ring connects its exact polygonal boundary to a finer ring
 // with twice the vertex count. The zipper triangles avoid T junctions.
 function connectRings(rings,skyPoint=null){
    const xyz=[],cols=[],idx=[];
    let last=0,prev=0;
    for(let row of rings){
       const M=row.length,offset=xyz.length/3;
       for(let {p,c}of row){
          xyz.push(p.x,p.y,p.z);cols.push(c.r,c.g,c.b)
       }
       if(prev){
          const mult=M/prev;
          for(let j=0;j<prev;j++){
             const a=last+j,b=last+(j+1)%prev;
             const k=offset+j*mult,next=offset+((j+1)*mult)%M;
             if(mult===1)idx.push(a,b,next,a,next,k);
             else idx.push(a,b,k+1,a,k+1,k,b,next,k+1)
          }
       }
       prev=M;last=offset
    }
    if(skyPoint){
       const k=xyz.length/3;
       xyz.push(skyPoint.x,skyPoint.y,skyPoint.z);cols.push(1,1,1);
       for(let j=0;j<prev;j++)idx.push(last+j,last+(j+1)%prev,k)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    g.setIndex(idx);g.computeVertexNormals();
    const norm=g.attributes.normal;
    for(let i=0;i<rings[0].length;i++){
       const a=rings[0][i].normal;if(!a)continue;
       const f=norm.getX(i)*a.x+norm.getY(i)*a.y+norm.getZ(i)*a.z<0?-1:1;
       norm.setXYZ(i,f*a.x,f*a.y,f*a.z)
    }
    g.computeBoundingSphere();partial9.compress?.(g);return g
 }
 const skyWindow=new T.ShaderMaterial({
    uniforms:stoneAtmosphere,side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec3 viewK,transK;
      void main(){
         viewK=position-cameraPosition;transK=color;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform sampler2D grain10;uniform float night10,clock10;
      varying vec3 viewK,transK;
      void main(){
         vec3 ray=normalize(viewK);
         vec2 st=ray.xz/max(.14,abs(ray.y));
         vec3 veil=texture2D(grain10,st*.977+vec2(.003,.0008)*clock10).rgb;
         vec3 day=mix(vec3(.765,1.047,1.135),vec3(1.737,1.813,1.551),smoothstep(.21,.77,veil.g));
         vec3 moon=mix(vec3(.057,.118,.191),vec3(.172,.298,.382),veil.g);
         vec3 sky=mix(day,moon,night10)*transK;
         gl_FragColor=vec4(sky,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
      }`
 });
 const shaftLight=new T.ShaderMaterial({
   uniforms:stoneAtmosphere,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 rayUvK;varying float limbK;varying vec3 rayColK;
      void main(){
         rayUvK=uv;rayColK=color;
         vec3 q=(modelViewMatrix*vec4(position,1.)).xyz;
         limbK=abs(dot(normalize(q),normalize(normalMatrix*normal)));
         gl_Position=projectionMatrix*vec4(q,1.);
      }`,
   vertexColors:true,
   fragmentShader:`uniform sampler2D grain10;uniform float night10,clock10;
      varying vec2 rayUvK;varying float limbK;varying vec3 rayColK;
      void main(){
         vec2 p=rayUvK;float t=p.y;
         float w=texture2D(grain10,vec2(cos(6.28318*p.x)*.8+1.41*t+clock10*.014,sin(6.28318*p.x)*.8+.056*t)).g;
         float f=pow(clamp(limbK,0.,1.),1.784);
         float open=smoothstep(.0,.256,t)*(1.-smoothstep(.907,1.,t));
         float veil=texture2D(grain10,vec2(.13*cos(6.283*p.x)+.047*t,.23*sin(6.283*p.x)-.004*clock10)).g;
         float depth=(.271+.661*w+.42*veil)*(.51+.49*t);
         gl_FragColor=vec4(rayColK,(1.-.827*night10)*.197*f*open*depth);
         #include <colorspace_fragment>
      }`
 });
 function chamber(world,cut){
   const {d,h,side,width,scale,phase,s,shift,aspect,rings,rims,axis,height}=cut;
   const groupWell=group('天井 · '+zone(d).name,world);
   const rock=draw(groupWell,connectRings(rings),mineral,'天井节理 · 溶蚀岩唇',false);
   const mouth=rings.at(-1).map(q=>({p:q.p,c:C(0x9db4aa,.986)})),dome=[mouth];
   for(let i=1;i<8;i++){
      const a=i*PI/16,dist=cos(a);
      dome.push(mouth.map(({p})=>{
         const t=axis.clone().lerp(p,dist);t.y+=width*.733*sin(a);
         return {p:t,c:C(0xffffff,.75+.276*sin(a))}
      }))
   }
   const sky=draw(groupWell,connectRings(dome,axis.clone().add(new V(0,width*.733,0))),
                  skyWindow,'天隙顶光 · 弧穹',false);
   const foot=s.at(-side*vault(d).w*.276,.074,.523);
   const origin=s.at(shift,height+.88);
   const rays=[],colors=[],normals=[],uv=[],tri=[];
   const rng=rnd(12123+Math.round(d*7));
   for(let j=0;j<7;j++){
      const angle=phase+j*2.395,r=j?.216+.263*rng():.04;
      const q=s.at(shift+width*r*cos(angle)*aspect,height+2.713,width*r*sin(angle));
      const p=foot.clone().add(new V(rng(-.653,.653)*width,-.117,rng(-.692,.692)*width));
      const n=18,h=5,offset=rays.length/3,colour=C(0xc8f1e5,scale*(j?.043:.082));
      const radius=width*(j?(.126+.277*rng()):.776);
      const direction=p.clone().sub(q).normalize(),u=new V(direction.y,-direction.x,0).normalize(),v=direction.clone().cross(u);
      for(let i=0;i<=h;i++)for(let k=0;k<=n;k++){
         const a=k/n*tau,f=i/h,w=radius*L(.228,1,f);
         const N=u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
         const z=q.clone().lerp(p,f).addScaledVector(N,w);
         rays.push(z.x,z.y,z.z);colors.push(colour.r,colour.g,colour.b);uv.push(k/n,1-f);normals.push(N.x,N.y,N.z);
         const b=offset+i*(n+1)+k;
         if(i&&k)tri.push(b-2-n,b-1-n,b,b-2-n,b,b-1)
      }
   }
   const geom=new T.BufferGeometry();
   for(const [k,p,n]of [['position',rays,3],['color',colors,3],['normal',normals,3],['uv',uv,2]])geom.setAttribute(k,new T.Float32BufferAttribute(p,n));
   geom.setIndex(tri);geom.computeBoundingSphere();
   const sun=draw(groupWell,geom,shaftLight,'日光穹厅 · 天隙透光',false);sun.renderOrder=2;
   const halo=Pocket.glow(groupWell,origin.x,height-2.318,origin.z,width*3.73,0xb3ded4,.136*scale);
   const glint=Pocket.glow(groupWell,foot.x,.171,foot.z,width*2.639,0x91e1d7,.154*scale);
   glint.scale.y*=.191;
   const info={d,g:groupWell,range:186,halo,glint,scale,owners:cut.owners};
   schedule.push(info);
   wellSkins.push({d,h,side,width,rock,sky,sun,anchor:rings[0].length,rim:rims,axis,owners:cut.owners,info})
 }

 // The last ring looks out into a short continuation of the real water
 // surface and the corresponding landing, sharing the outdoor meshes. The
 // hemisphere lies entirely beyond the portal, never inside the gallery.
 const gateSky=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:true,
    uniforms:{...stoneAtmosphere,coastHaze:{value:scene.fog?.color||C(0xa5cacc)}},
    vertexShader:`varying vec3 coastRay;
       void main(){coastRay=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D grain10;uniform vec3 coastHaze;uniform float clock10,night10;
       varying vec3 coastRay;
       void main(){
          vec3 v=normalize(coastRay);
          float y=v.y;
          vec2 p=vec2(atan(v.z,v.x)*.978,y*3.73);
          float c=texture2D(grain10,p+clock10*vec2(.004,0.)).g;
          vec3 ocean=mix(vec3(.028,.264,.309),vec3(.349,.707,.713),smoothstep(-.42,.018,y));
          vec3 haze=.45*coastHaze+vec3(.416,.598,.612);
          vec3 cloud=mix(vec3(.277,.653,.887),vec3(.998,.966,.831),smoothstep(.48,.81,c));
          vec3 sky=mix(haze,cloud,smoothstep(.017,.55,y));
          vec3 colorOut=mix(ocean,sky,smoothstep(-.011,.036,y));
          colorOut*=mix(vec3(1.),vec3(.119,.184,.228),night10);
          gl_FragColor=vec4(colorOut,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 });
 function coastView(o,id,world,terminal){
    const d=o.gate.d,dir=o.gate.dir,s=section(terminal);
    const groupGate=group('潮雾洞口',world);
    fallSheet(groupGate,d,10.231,7.661,1,true);
    const jetty=stops[id].group.clone(true);
    jetty.visible=true;jetty.name='经洞口远望 · '+stops[id].title;groupGate.add(jetty);
    const horizon=draw(groupGate,new T.SphereGeometry(id?73:49,32,14,0,PI),gateSky,'湾外天光',false);
    horizon.rotation.y=-s.yaw+(dir<0?PI:0);
    horizon.position.copy(s.at(0,.082));
    const ext=id?73:49,width=vault(terminal).w*1.148+.38;
    const g=new T.PlaneGeometry(1,1,24,24),a=g.attributes.position,b=g.attributes.uv;
    for(let i=0;i<a.count;i++){
       const t=b.getY(i),u=2*b.getX(i)-1,l=ext*t,D=terminal-dir*l;
       const x=u*(width+.463*l+.0079*l*l);
       // Match the cave water at every single seam vertex, including UVs.
       const p=point(D,x,0);
       a.setXYZ(i,p.x,0,p.z);b.setXY(i,D,x)
    }
    g.computeBoundingSphere();
    const sheet=draw(groupGate,g,waterMaterial,'海湾 · 外埠水道',false);
    sheet.renderOrder=1;
    // Continue the submerged sill beneath the new apron. Sharing the
    // terminal ring prevents a pale under-water arc when looking back.
    const bank=batch();
    bank.grid(14,24,(u,t)=>{
       const D=terminal-dir*t*ext,r=2*u-1,foot=vault(terminal).w*1.217;
       const p=point(D,r*(foot+.521*t*ext+.0086*t*t*ext*ext),-1.241-2.786*sin(u*PI));
       p.y+=.33*N(D*.149,13*u)-3.37*S(0,.81,t);return p
    },(u,t,p)=>C(0x327162,.359+.847*N(p.x*.37,p.z*.54)).lerp(C(0x387879),S(0,.68,t)));
    const bed=bank.mesh(groupGate,mineral,'潮下石槽 · 外湾延续');
    // Reuse the outer arch survey at the portal, not the flat end of
    // a cut cylinder. There is no geometry spanning the boat opening.
    const returnRock=batch();
    returnRock.grid(radialCount,9,(u,t)=>{
       const p=gallery(terminal,(u-.5)*PI);
       const q=o.rings[0][Math.round(u*radialCount)];
       p.lerp(q,t);
       const depth=sin(PI*t)*(.486+.197*sin(19.42*u));
       p.x-=depth*s.dx*dir;p.z-=depth*s.dz*dir;
       return p
    },(u,t,p)=>tint(terminal,p,1).multiplyScalar(1.132+1.047*t));
    const arch=returnRock.mesh(groupGate,mineral,'潮洞石唇 · 外拱收口');

    const p=s.at(0,2.212,-dir*4.12);
    const halo=Pocket.glow(groupGate,p.x,p.y,p.z,13.97,0xd1dad1,.247);
    schedule.push({d,g:groupGate,halo,range:136,scale:1,coast:true});
    return {g:groupGate,sheet,d,terminal,jetty,horizon,bed,arch}
 }

 function studio(){
   const world=new T.Scene();world.name='云瀑地下河';world.background=C(0x0c242a);world.fog=new T.FogExp2(0x153137,.013);
   const ambient=new T.HemisphereLight(0xc6e8ef,0x739d98,1.154),
     fill=new T.DirectionalLight(0xffddb3,1.186),lamp=new T.PointLight(0xffbe74,5.18,7.31,1.92);
   fill.position.set(6,11,-8);world.add(ambient,fill,lamp);
   const start=portals[0].entrance-1,end=portals[1].entrance+1,count=Math.ceil((end-start)/41);
   const steps=Math.ceil((end-start)/count/1.672),holes=bore(start,end,count,steps);
   for(let i=0;i<count;i++)reach(L(start,end,i/count),L(start,end,(i+1)/count),world,holes,i*steps,steps);
   for(let c of holes)chamber(world,c);
   for(let k of sources)altar(world,k);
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
   const exterior=portals.map((p,i)=>coastView(p,i,world,i?end:start));
   const reflective=[...panels,...exterior];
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
     for(let {g,d:s,range,halo,glint,owners,scale,coast} of schedule){
       g.visible=owners?owners.some(strip=>strip.visible):abs(s-d)<range;
       if(g.visible&&glint){
          const f=1-.819*depthNight.value;
          halo.material.opacity=.134*scale*f;glint.material.opacity=.117*scale*f
       }
       if(g.visible&&coast)halo.material.opacity=.223*(1-.847*depthNight.value)
     }
     lamp.position.copy(rider);
     if(always||state.time<prev||state.time-prev>(high?.032:.052)){
       prev=state.time;camera.copy(cam,false);camera.position.y=-cam.position.y;
       camera.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z,'YXZ');camera.updateMatrixWorld();
       wetMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
       for(const v of reflective)v.sheet.visible=false;
       const old=ren.getRenderTarget();
       try{ren.setRenderTarget(mirror);ren.clear();ren.render(world,camera)}
       finally{for(const v of reflective)v.sheet.visible=true;ren.setRenderTarget(old)}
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
   return {world,render,mirror,transition,count,panels,schedule,wellSkins,sources,drops10,pools,exterior}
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
   s.cast=t=>{
     // Keep the current on the same clock as the live lens. A boat
     // held motionless for a picture still sees the water drift by.
     poolClock.value=t;depthNight.value=nightMix.value;
     attach(s.draw?pocket.world:scene,t)
   };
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
