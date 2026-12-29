// 云瀑山北麓 · 北岭公路。Survey first, then build the visible carriageway
// and the coaches on exactly the same station coordinates. Hoisting lets
// Massif cut just the two tunnel mouths before it bakes the terrain tiles.
function mountainPass10(height){
 if(mountainPass10.cache)return mountainPass10.cache;
 const {lerp:L,smooth:S}=R8;
 const W=-1224,E=-254,C=-744,Z=-1030,exitW=58,exitE=477;
 const old=coastalLinks100().routes.find(r=>r.key==='west');
 if(height)gradeCoast100(old,groundY,height);
 const join=i=>{
   const p=old.rows[i];
   return {i,x:p.x-p.u*p.w,z:p.z-p.v*p.w,y:p.h,dx:-p.u,dz:-p.v}
 };
 const west=join(exitW),east=join(exitE),width=8.73;
 const westHeight=78.24,eastHeight=26.82;
 function curveAt(nodes,d){
   let i=0;while(i<nodes.length-2&&d>nodes[i+1][0])i++;
   const [a,u,k]=nodes[i],[b,v,l]=nodes[i+1],t=clamp((d-a)/(b-a),0,1);
   return L(u,v,t*t*(3-2*t))+(b-a)*t*(1-t)*(k*(1-t)-t*l)
 }
 const rockLevel=[[W,westHeight,-.036],[-1090,71.587,-.049],[-806,57.274,-.048],[-776,56.51,0],
       [-712,56.51,0],[-681,55.549,-.057],[-401,37.963,-.064],[E,eastHeight,-.080]];
 const grade=x=>x<W?westHeight-.036*(x-W):x>E?eastHeight-.08*(x-E):curveAt(rockLevel,x);
 const widen=x=>S(77,29,abs(x-C));
 const half=x=>width+9.38*widen(x);
 const spring=x=>4.334+2.941*widen(x);
 const vault=(x,l)=>spring(x)+(5.088+3.926*widen(x))*sqrt(max(0,1-l*l));
 const shaft=(x,z,y)=>x>=W-5.44&&x<=E+5.44&&z>Z-18.4&&z<Z+18.4&&
   abs(z-Z)<half(x)+.178&&y>grade(x)-2.508&&y<grade(x)+vault(x,(z-Z)/half(x))+.104;
 const points=[];
 let length=0;
 function put(x,z,y=0,w=width){
   const last=points.at(-1);
   if(last){
     const d=hypot(x-last.x,z-last.z);
     if(d<.0001)return;
     length+=d
   }
   points.push({x,z,y,d:length,w})
 }
 function line(x,z,h=2.77){
    const p=points.at(-1),n=Math.ceil(hypot(x-p.x,z-p.z)/h);
    for(let j=1;j<=n;j++)put(L(p.x,x,j/n),L(p.z,z,j/n))
 }
 function bez(a,b,d,n){
    const o=points.at(-1);
    for(let i=1;i<=n;i++){
      const u=i/n,v=1-u;
      put(o.x*v*v*v+3*a[0]*v*v*u+3*b[0]*v*u*u+d[0]*u*u*u,o.z*v*v*v+3*a[1]*v*v*u+3*b[1]*v*u*u+d[1]*u*u*u)
    }
 }
 put(west.x,west.z);
 line(west.x+west.dx*76,west.z+west.dz*76);
 {
   const p=points.at(-1);
   bez([p.x+west.dx*104,p.z+west.dz*104],[-1217.4,-1568.57],[-1244,-1452],97);
   bez([-1273.8,-1321],[-1239.9,-1248.8],[-1282.88,-1142.33],106);
   bez([-1306.5,-1083.8],[-1306.7,Z],[-1251,Z],47);
   line(W,Z,2)
 }
 const westLen=length,first=points.length-1;
 const westPlan=[
   [0,west.y,0],[28.64,157.063,0],[58,157.063,0],[109,155.151,-.092],
   [westLen-218,97.23,-.104],[westLen-70,81.194,-.067],[westLen,westHeight,-.036]
 ];
 for(let p of points)p.y=curveAt(westPlan,p.d);
 for(let i=1;i<=194;i++){
    const x=W+5*i;put(x,Z,grade(x),half(x))
 }
 const last=points.length-1,boreEnd=length;
 line(-237,Z,2.6);
 for(let j=1;j<=28;j++){
    const a=PI*.5*(1-j/28);
    put(-237+31.5*cos(a),Z-31.5+31.5*sin(a))
 }
 const bend=length;
 line(-205.5,-1134,2.786);
 const turnE=length-17.5,stopE=length-28.5;
 bez([-205.5,-1153.81],[east.x+18*east.dx,east.z+18*east.dz],[east.x,east.z],22);
 const eastPlan=[
   [0,eastHeight,-.08],[27,eastHeight-2.404,-.099],
   [stopE-boreEnd-8,18.014,0],[stopE-boreEnd+13.36,18.014,0],
   [length-boreEnd-12,east.y+.492,-.068],[length-boreEnd,east.y,0]
 ];
 for(let i=last+1;i<points.length;i++)points[i].y=curveAt(eastPlan,points[i].d-boreEnd);
 const grid=new Map(),cell=(x,z)=>Math.floor(x/44)*256+Math.floor(z/44);
 for(let i=0;i<points.length;i++){
   const p=points[i],a=points[max(0,i-1)],b=points[min(i+1,points.length-1)],k=hypot(b.x-a.x,b.z-a.z);
   p.dx=(b.x-a.x)/k;p.dz=(b.z-a.z)/k;p.nx=-p.dz;p.nz=p.dx;
   if(i===0||i===points.length-1){
     const end=i?east:west;
     p.dx=end.dx*(i?-1:1);p.dz=end.dz*(i?-1:1);p.nx=-p.dz;p.nz=p.dx
   }
   if(i>=first&&i<=last){p.dx=1;p.dz=0;p.nx=0;p.nz=1}
   if(p===b)continue;
   const ux=b.x-p.x,uz=b.z-p.z;
   const l={x:p.x,z:p.z,y:p.y,h:b.y-p.y,ux,uz,inv:1/(ux*ux+uz*uz)};
   for(let ix=Math.floor((p.x-46)/44);ix<=Math.floor((p.x+46)/44);ix++)
    for(let iz=Math.floor((p.z-46)/44);iz<=Math.floor((p.z+46)/44);iz++){
      const id=ix*256+iz;if(!grid.has(id))grid.set(id,[]);
      grid.get(id).push(l)
    }
 }
 function near(x,z,surface=false){
   const list=grid.get(cell(x,z));if(!list)return surface?-100:1e3;
   let d=1e8,y=-100;
   for(let p of list){
      const a=x-p.x,b=z-p.z,u=clamp((a*p.ux+b*p.uz)*p.inv,0,1);
      const r=(a-u*p.ux)**2+(b-u*p.uz)**2;
      if(r<d){d=r;y=p.y+u*p.h}
   }
   return surface?y:sqrt(d)
 }
 function reserved(x,z,r=0){
   // Vegetation over the intact rock remains untouched. Keep roots and
   // rock outcrops clear only where they can reach an exposed approach.
   if(z< -1820-r||z> -984+r||x< -1350-r||x> -122+r)return false;
   // The west approach shares longitudes with the bore, 700 m to its north.
   if(abs(z-Z)<=27+r&&x>W+27+r&&x<E-27-r)return false;
   return near(x,z)<13.4+r
 }
 function at(d,v=0){
   d=clamp(d,0,length);let i=0,j=points.length-1;
   while(j-i>1){const mid=(i+j)>>1;if(points[mid].d<=d)i=mid;else j=mid}
   const a=points[i],b=points[j],k=clamp((d-a.d)/(b.d-a.d),0,1);
   const x=L(a.x+v*a.nx,b.x+v*b.nx,k),z=L(a.z+v*a.nz,b.z+v*b.nz,k);
   return {x,y:L(a.y,b.y,k),z,yaw:Math.atan2(L(a.dx,b.dx,k),-L(a.dz,b.dz,k))}
 }
 function cut(tops,x0,z0,stride){
    let cells=0;
    for(let x=-1346;x<=-172;x+=2)for(let z=-1172;z<=-974;z+=2){
      if(x>=W&&x<=E)continue;
      const i=(x-x0)/2+(z-z0)*stride*.5;
      if(tops[i]<2.07)continue;
      const dist=near(x,z);
      if(dist>39)continue;
      const margin=max(0,dist-12.118);
      const h=near(x,z,true)-.745+.064*margin*margin;
      if(h<tops[i]){tops[i]=max(1.622,h);cells++}
    }
    return cells
 }
 // Just ten 2 m grid cells across each portal are open. Edge samples
 // and all other rock, including the full roof over the road, survive.
 const gap=(x,z)=>z>Z-10&&z<Z+10&&(x>W-2&&x<W||x>E&&x<E+2);
 const omit=(x,z)=>(x===W-2||x===E)&&z>=Z-10&&z<Z+10;
 const precise=(x,z,w,d)=>z<=Z+10&&z+d>=Z-10&&(x<=W&&x+w>=W-2||x<=E+2&&x+w>=E);
 // The opening cuts the near verge only. The island setback also
 // covers the two full crossings and stop lines at stations 6.54..8.45.
 const openJunction=i=>abs(i+.5-exitW)<6||abs(i+.5-exitE)<6;
 const medianRise=i=>S(9,13,min(abs(i-exitW),abs(i-exitE)));
 return mountainPass10.cache={W,E,C,Z,width,west,east,westLen,boreEnd,stopE,turnE,bend,first,last,points,length,
    grade,half,widen,shaft,spring,vault,at,near,reserved,cut,gap,omit,precise,openJunction,medianRise}
}


// The upper rock still belongs to Massif. Only the occupied layer has
// a different grade. Deck, crown and lateral returns are closed solids.
const PassRoad10=(()=>{
 'use strict';
 const A=mountainPass10(),{W,E,C,Z,width,points:rows,grade,half,widen,vault,spring,shaft,at}=A;
 const {lerp:L,smooth:S,group,model,plain,brushed,phong,hash,visibility,travertine:stone,luminous:lit}=R8;
 const saved=frame.clone();setFrame();
 const zebra=C+9.364,chainCross=A.westLen+zebra-W;
 const root=group('北岭公路 · 云瀑山',scene),chunks=[],towers=[],piers=[],tieIns=[];
 const steel=0x60727c,navy=0x183f51,white=0xf7f2dc,cream=0xdcd7c5,grey=0x94a0a2,black=0x192630,rock=0x555958,
      ochre=0xbe8959,gold=0xffcb7d,ice=0x96d5da,blue=0x21647e,opal=0xb1e8de,red=0xde7047;
 const wash=phong('北岭 · 迎宾灯带',0xfff7da,34,0xac8656,{emissive:0xffcc8c,emissiveIntensity:.56});
 const cold=phong('北岭 · 余光',0xacf3ef,52,0x7ba5ad,{emissive:0x63dfee,emissiveIntensity:.39});
 const base=phong('雨洗玄武岩 · 公路',0xffffff,19,0x292c31);
 base.customProgramCacheKey=()=>'passRoad:running-surface/sand';
 base.onBeforeCompile=sh=>{
   Asphalt10.attach(sh);
   Object.assign(sh.uniforms,{passNoise:{value:lut},passNight:nightMix});
   sh.vertexShader='attribute vec3 passEdge; varying vec3 passLane,passWorld;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    passLane=passEdge;passWorld=position;`);
   sh.fragmentShader='uniform sampler2D passNoise;uniform float passNight;varying vec3 passLane,passWorld;\n'+sh.fragmentShader
    .replace('#include <color_fragment>',`
    #include <color_fragment>
    float lateralP=abs(passLane.y),chainP=passLane.x,shelterP=passLane.z;
    float pw=max(.003,fwidth(lateralP)),pt=max(.012,fwidth(chainP));
    vec2 roadP=passLane.xy;
    vec3 dustP=texture2D(passNoise,roadP*.133).rgb;
    float detailP=1.-smoothstep(.19,1.74,pw);
    float kerbP=smoothstep(5.286,5.311+pw,lateralP);
    float trackP=1.-smoothstep(5.984,6.284+pw,lateralP);
    float stripesP=1.-smoothstep(.082,.096+pw,abs(lateralP-5.061));
    float yellowP=1.-smoothstep(.062,.079+pw,abs(lateralP-.148));
    float reflectP=(1.-smoothstep(.079,.096+pw,abs(lateralP-4.79)))*(1.-smoothstep(.115,.14+pt,abs(mod(chainP,6.)-3.)));
    float slabP=1.-smoothstep(.006,.013+pt,abs(mod(chainP,1.396)-.698));
    // Continue the same stone aggregate and world-scale projection
    // across the joint before transitioning to the tunnel's dark courses.
    float rimDistance=min(chainP,${A.length.toFixed(4)}-chainP);
    float mountainP=smoothstep(43.,147.,rimDistance);
    vec3 sandP=blacktop10(passWorld.xz);
    vec3 edgeStoneP=vec3(.093,.125,.173);
    vec3 rockP=mix(edgeStoneP,vec3(.093,.108,.12),mountainP)*
               (sandP.r-tire10(lateralP-2.85,.924)*smoothstep(7.,24.,rimDistance));
    vec3 tileP=mix(vec3(.412,.381,.319),vec3(.059,.228,.246),trackP);
    tileP*=1.-.281*slabP*detailP;
    vec3 tintP=mix(rockP,tileP,kerbP);
    tintP*=.978+.078*(dustP.g-.496)*detailP;
    tintP=mix(tintP,vec3(.922,.89,.699),stripesP*(.42+.574*detailP));
    tintP=mix(tintP,vec3(.88,.574,.194),yellowP*(.37+.614*detailP));
    float crossP=abs(chainP-${chainCross.toFixed(4)});
    float crossMaskP=(1.-smoothstep(1.694,1.742+pt,crossP))*(1.-kerbP);
    float rampP=smoothstep(11.,18.,rimDistance);
    tintP=mix(rockP,tintP,clamp(rampP+kerbP,0.,1.));
    float barP=1.-smoothstep(.214,.249+pw,abs(mod(lateralP,.817)-.406));
    tintP=mix(tintP,mix(rockP,vec3(.923,.879,.74),barP),crossMaskP*detailP);
    float stopP=(1.-smoothstep(.128,.149+pt,abs(crossP-4.72)))*(1.-smoothstep(4.969,5.04+pw,lateralP));
    float oncomingP=1.-step(0.,passLane.y*(chainP-${chainCross.toFixed(4)}));
    tintP+=vec3(.588,.574,.481)*stopP*oncomingP*detailP;
    float laneP=abs(lateralP-2.85);
    float fwdP=sign(passLane.y)*(.5*84.-mod(chainP-11.,84.));
    float headP=1.-smoothstep(.156,.207+pw,abs(fwdP-1.366*laneP));
    float tailP=1.-smoothstep(.078,.133+pw,laneP);
    float tipP=1.-smoothstep(.86,1.01+pw,laneP);
    float arrowP=max(headP*tipP,tailP*step(0.,fwdP)*(1.-smoothstep(3.63,3.69+pt,fwdP)));
    tintP=mix(tintP,vec3(.793,.761,.704),arrowP*rampP*detailP*smoothstep(10.,14.,crossP));
    diffuseColor.rgb=tintP;`)
    .replace('#include <opaque_fragment>',`
     float bandP=.5+.5*cos(.538*chainP);
     vec3 poolP=diffuseColor.rgb*vec3(.697,.658,.593)*(.328+.391*bandP);
     poolP+=vec3(.93,.677,.269)*reflectP;
     poolP+=vec3(.21,.481,.529)*stripesP*.216;
     outgoingLight=mix(outgoingLight,outgoingLight*.233+poolP,shelterP);
     outgoingLight+=vec3(.857,.643,.226)*reflectP*(.15+.474*passNight);
     #include <opaque_fragment>`)
 };
 const vaultMat=phong('北岭 · 分块预制衬砌',0xffffff,39,0x2d3033,{vertexColors:true});
 vaultMat.customProgramCacheKey=()=>'passRoad:inner-ring';
 vaultMat.onBeforeCompile=sh=>{
   sh.uniforms.ringNoise={value:lut};
   sh.vertexShader='varying vec3 pRing;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    pRing=position;`);
   sh.fragmentShader='varying vec3 pRing;uniform sampler2D ringNoise;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     float entryRing=smoothstep(0.,37.,min(pRing.x+1228.,-250.-pRing.x));
     float edgeRing=abs(pRing.z+1030.);
     vec2 grainRing=vec2(pRing.x,pRing.y+edgeRing*.79);
     vec3 gritRing=texture2D(ringNoise,grainRing*.186).rgb;
     vec2 periodRing=vec2(pRing.x*.39,pRing.y*.673+edgeRing*.529);
     vec2 seamRing=abs(fract(periodRing)-.5);
     vec2 jointRing=smoothstep(vec2(.479),vec2(.51)+min(fwidth(periodRing),vec2(.36)),seamRing);
     float reachRing=.673+.327*cos((pRing.x+1224.)*.523599);
     vec3 localRing=diffuseColor.rgb*(.37+.463*gritRing.r);
     localRing*=1.-.365*max(jointRing.x,jointRing.y);
     vec3 warmRing=localRing*vec3(.538,.443,.31)*(.341+reachRing*reachRing*.72);
     vec3 coldRing=localRing*vec3(.17,.28,.433)*(.163+.236*reachRing);
     outgoingLight=mix(outgoingLight*.673,warmRing+coldRing+outgoingLight*.072,entryRing);
     #include <opaque_fragment>`)
 };
 const wall=(x,z,w,d,b,h,kind='passWall',a=0)=>bodyAt(x,z,w,d,b,h,kind,a/rad);
 const link=(p,q,r,lo,hi,kind='passRail')=>wall((p[0]+q[0])*.5,(p[2]+q[2])*.5,r,
    hypot(p[0]-q[0],p[2]-q[2])+.017,lo,hi,kind,Math.atan2(q[0]-p[0],q[2]-p[2]));
 const pos=(p,w=0,h=0,l=0)=>[p.x+p.nx*w+p.dx*l,p.y+h,p.z+p.nz*w+p.dz*l];
 const roadSkin=Skins10.create(0,0,0,.776);
 const archSkin=Skins10.create(0,0,0,.486);
 const topSkin=Skins10.create(0,0,0,.417);
 const dimensions=x=>[half(x),spring(x),vault(x,0)-spring(x)];
 const header=(x,a,dr=0)=>{
   const [w,h,r]=dimensions(x);
   return [x,grade(x)+h+(r+dr)*cos(a),Z+(w+dr)*sin(a)]
 };
 const cover=(x,z)=>abs(z-Z)<=18.662?S(0,43,min(x-W+3,E+3-x)):0;
 function deck(first,last,parent){
   const xyz=[],uv=[],ix=[];
   for(let j=first;j<=last;j++){
      const p=rows[j],shade=cover(p.x,p.z);
      for(let k of [-1,1]){
         xyz.push(...pos(p,k*p.w));
         uv.push(p.d,k*p.w,shade)
      }
      if(j>first){
         const n=2*(j-first);
         ix.push(n-2,n-1,n+1,n-2,n+1,n);
         const a=rows[j-1];
         roadSkin(pos(a,-a.w),pos(a,a.w),pos(p,p.w),pos(p,-p.w))
      }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('passEdge',new T.Float32BufferAttribute(uv,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
   R8.draw(parent,g,base,'山路 · 行车与步行铺装',false)
 }
 // A T-junction, not a square plate placed over both verges. The centre
 // edge follows the twelve real, graded survey segments of the coast road.
 // Concentric quarter curves are carried all the way out to the guard.
 function stitch(end,westward){
   const g=group('西峡景观线 · '+(westward?'红杉路口':'海门路口'),root);
   const m=model(g,false),f=model(visibility(group('转向导引',g),end.x,end.y,end.z,470),false);
   const main=CoastLink100.routes.find(r=>r.key==='west').rows;
   const outer=main[end.i],sign=westward?-1:1;
   let cut=westward?1:rows.length-2;
   const along=i=>westward?rows[i].d:A.length-rows[i].d;
   while(along(cut)<23)cut-=sign;
   const finish=along(cut),H=20.5,D=outer.w-H;
   const T=6*(main[end.i+1].d-main[end.i-1].d)*.5;
   const radius=9.16,mouth=T-radius,reach=H+radius-outer.w;
   const seam=(o,u)=>[o.x-o.u*u,o.h,o.z-o.v*u];
   const raised=(p,k)=>[p[0],p[1]+k,p[2]];
   const xyz=p=>({x:p[0],y:p[1],z:p[2]});
   const walkS=12.2,station=T/6;
   // Intersect the kerb arc with every survey line it crosses. The
   // elevation on either side of each line has a different derivative.
   const turn=Array.from({length:19},(_,i)=>i/18);
   for(let i=1;i*station<radius-.00001;i++)turn.push(2*Math.asin(i*station/radius)/PI);
   turn.sort((a,b)=>a-b);
   function road(j,r){
      const i=Math.floor(j),t=j-i,o=main[end.i+i],p=main[end.i+i+1];
      const a=seam(o,o.w*r),b=seam(p,p.w*r);
      return [L(a[0],b[0],t),L(a[1],b[1],t),L(a[2],b[2],t)]
   }
   function branch(d,u){
     const b=A.at(westward?d:A.length-d,sign*u);
     return [b.x,b.y,b.z]
   }
   // Extend normal to the kerb, then align with the branch centreline.
   // The transition includes the banked east approach and its swept bend.
   function fan(u,v){
      const k=S(D+.093,radius,v);
      if(k===1)return branch(v+H-outer.w,u);
      const a=road(u*6/T,(H+v)/outer.w),b=branch(max(0,H+v-outer.w),u);
      return [L(a[0],b[0],k),L(a[1],b[1],k),L(a[2],b[2],k)]
   }
   const decay=d=>1-S(reach,finish,d);
   const crossW=d=>L(5.299,mouth,decay(d));
   const crossD=d=>L(width-5.299,D,decay(d));
   function arc(t,bank,r){
      const theta=PI*t*.5;
      return fan(bank*(T-(radius-r)*sin(theta)),radius-(radius-r)*cos(theta))
   }
   const asphalt=CoastLink100.asphalt,cement=R8.travertine,tone=0x556377;
   const ivory=0xf2efdc,teal=0x3e827d,kerb=0xd9cdb7;
   const band=(obj,a,b,c,d,tone,mat,dy)=>obj.face(raised(a,dy),raised(b,dy),raised(c,dy),raised(d,dy),tone,mat);
   const hooks={centre:{x:outer.x,z:outer.z,y:outer.h},entry:{x:end.x,z:end.z,y:end.y},
     walkS,finish,mouth,cut,rails:{},kerbs:{},walks:{},crossW};
   tieIns.push(hooks);
   for(const k of [-1,1]){
      const lanes=[];
      // The ramp and the old carriageway use identical boundary vertices.
      for(const t of turn){
         const v=radius*(1-cos(PI*t*.5)),u=T-radius*sin(PI*t*.5);
         lanes.push({centre:r=>fan(k*u*r,v),verge:r=>arc(t,k,r*D),edge:u,post:abs(t*6-Math.round(t*6))<1e-7})
      }
      const stations=[reach,walkS-2,walkS,walkS+2,walkS+3,walkS+4,walkS+6,walkS+8,finish];
      for(let i=westward?0:rows.length-1;westward?i<cut:i>cut;i-=sign){
         // The fixed zebra and transition stations take precedence.
         // Never issue overlapping 128 mm posts or a 20 mm coping panel
         // where an intermediate approach sample nearly coincides.
         const d=along(i);if(d>reach&&stations.every(s=>abs(d-s)>.16))stations.push(d)
      }
      for(const d of stations.sort((a,b)=>a-b)){
         if(d<reach+.0001||d>finish||abs(d-lanes.at(-1).d)<1e-4)continue;
         const w=crossW(d),e=crossD(d);
         lanes.push({d,centre:r=>branch(d,k*r*w),verge:r=>branch(d,k*(w+r*e)),edge:w})
      }
      hooks.rails[k]=lanes.map(s=>xyz(s.verge(1)));
      hooks.kerbs[k]=lanes.map(s=>xyz(s.verge(0)));
      hooks.walks[k]=lanes.map(s=>xyz(s.verge(.578)));
      for(let i=0;i<lanes.length-1;i++){
        const p=lanes[i],q=lanes[i+1];
        // Use fixed survey stations on the apron. Equal spans of two
        // different widths would cross grade knots in the middle of a
        // triangle and produce a vertical sliver beside the turning lane.
        const ratio=(row,j)=>min(1,j*station/(row.d===undefined?row.edge:mouth));
        for(let j=0;j<6;j++){
           const l=ratio(p,j),r=ratio(q,j),left=ratio(p,j+1),right=ratio(q,j+1);
           if(left-l<1e-7&&right-r<1e-7)break;
           const a=p.centre(l),b=q.centre(r),c=q.centre(right),d=p.centre(left);
           if(right-r<1e-7){
              m.face(a,b,d,d,tone,asphalt);roadSkin(a,b,d);
              m.face(raised(a,-.886),raised(d,-.886),raised(b,-.886),raised(b,-.886),steel,plain)
           }else{
              m.face(a,b,c,d,tone,asphalt);roadSkin(a,b,c,d);
              m.face(raised(a,-.886),raised(d,-.886),raised(c,-.886),raised(b,-.886),steel,plain)
           }
        }
        const edge=(l,r,h,col,mat=plain)=>band(m,p.verge(l),q.verge(l),q.verge(r),p.verge(r),col,mat,h);
        const stripe=(u,v,c,h=.019)=>band(f,p.centre(1-u/p.edge),q.centre(1-u/q.edge),q.centre(1-v/q.edge),p.centre(1-v/p.edge),c,plain,h);
        const strips=[[0,.018,kerb,cement],[.018,.06,ivory,plain],[.06,.452,teal,plain],[.452,.475,ivory,plain],[.475,1,kerb,cement]];
        for(const [a,b,c,mat] of strips){
           edge(a,b,.034,c,mat);
           roadSkin(p.verge(a),q.verge(a),q.verge(b),p.verge(b))
        }
        const crossing=p.d>=walkS-2&&q.d<=walkS+2;
        if(!crossing)stripe(.293,.451,ivory);
        if(!crossing&&i>=turn.length-2){
           const a=.067,b=.239;
           band(f,p.centre(a/p.edge),q.centre(a/q.edge),q.centre(b/q.edge),p.centre(b/p.edge),0xedb243,plain,.014)
        }
        const x=p.verge(1),b=q.verge(1),y=raised(x,1.079),z=raised(b,1.079);
        // The rail axis used to coincide with the open edge. Its solid
        // 153 mm footing needs a bearing under the outward half as well.
        // Keep this coping inside the guard, beyond the 62 mm foot probe.
        const lip=(row,r)=>{
           const a=row.verge(0),s=.0765/hypot(r[0]-a[0],r[2]-a[2]);
           return [r[0]+s*(r[0]-a[0]),r[1],r[2]+s*(r[2]-a[2])]
        };
        const C=lip(p,x),D1=lip(q,b);
        m.face(raised(x,.034),raised(b,.034),raised(D1,.034),raised(C,.034),grey,plain);
        const rim=(a,b,c,mat=plain)=>m.face(raised(C,a),raised(D1,a),raised(D1,b),raised(C,b),c,mat);
        rim(.034,-.095,grey);rim(-.095,-.151,gold,lit);rim(-.151,-.31,grey);
        rim(-.31,-.59,steel);rim(-.59,-.885,grey);
        m.face(raised(C,-.885),raised(D1,-.885),raised(b,-.885),raised(x,-.885),steel,plain);
        band(m,p.verge(0),p.verge(1),q.verge(1),q.verge(0),steel,plain,-.885);
        m.pole(y,z,.061,steel,plain,6);
        f.pole(raised(x,.358),raised(b,.358),.031,grey,plain,5);
        f.face(raised(x,.211),y,z,raised(b,.211),0x8ab9cc,R8.shadedGlass);
        if(p.post||p.d!==undefined)m.pole(x,y,.064,steel,brushed,6);
        link(x,b,.153,min(x[1],b[1])-.173,max(x[1],b[1])+1.108)
      }
      // A pair of advance crossings on the main road. Each stripe
      // follows the actual longitudinal slope and is split at the seam.
      for(let j=0;j<47;j++){
         const l=(j-23)*.867/24;
         band(f,road(k*6.54,l-.009),road(k*7.74,l-.009),road(k*7.74,l+.009),road(k*6.54,l+.009),ivory,plain,.023)
      }
      const halfStop=k>0?-.836:.836;
      band(f,road(k*8.32,.025*k),road(k*8.45,.025*k),road(k*8.45,halfStop),road(k*8.32,halfStop),ivory,plain,.026);
      // Four movements using the surfaced bridge, two towards the pass
      // and two away. The nearer pair turns from the outside lane; the
      // longer crossing pair uses the innermost lane beside the median.
      // x increases along the trunk, w out onto the spur. Project through
      // the same graded fan which closes the survey stations above.
      function direction(t,R,off,side){
         const a=t*PI*.5,sg=off<0?-1:1;
         return [side*(2.912+sg*R*(1-sin(a))),off+R*(1-cos(a))]
      }
      for(const [R,off]of [[8.68,18.875],[12.72,-2.625]]){
         const pt=(t,l=0)=>{
            const [x,w]=direction(t,R,off,k);
            const a=t*PI*.5;
            return raised(fan(x+k*(off<0?-1:1)*l*sin(a),w+l*cos(a)-H),.021)
         };
         const stripe=(u,v,h)=>f.face(pt(u,-h),pt(v,-h),pt(v,h),pt(u,h),ivory);
         // The leading point always faces the destination. On the same
         // throat the other half is a distinct reversed movement.
         const n=off>0?6:9;
         for(let i=0;i<n;i++){
            const t=k>0?n-1-i:i;
            if(t===n-3||t===n-2)continue;
            stripe((i+.231)/n,(i+.756)/n,.069)
         }
         const arrow=(t,l=0)=>pt(k>0?1-t:t,l);
         const tip=arrow((n-1.315)/n);
         const a=(n-1.77)/n,b=(n-2.862)/n;
         for(let j=0;j<5;j++){
            const u=L(b,a,j/5),v=L(b,a,(j+1)/5);
            f.face(arrow(u,-.127),arrow(v,-.127),arrow(v,.127),arrow(u,.127),ivory)
         }
         f.face(arrow(a,-.596),arrow(a,.596),tip,tip,ivory)
      }
      for(const d of [10.826,13.691,16.558]){
         const a=road(k*(2.912-.069)/station,d/24),b=road(k*(2.912+.069)/station,d/24);
         const c=road(k*(2.912+.069)/station,(d+1.483)/24),e=road(k*(2.912-.069)/station,(d+1.483)/24);
         band(f,a,b,c,e,ivory,plain,.019)
      }
      // Short through-lane dashes remain where they do not obscure a
      // turning arrow. The median stays fully flush across both zebras.
      for(let line=1;line<6;line++){
         const t=(1+line*3.25)/24;
         for(let j=-5;j<=5;j+=2){
            const x=(j+.345)*station;
            if(k>0&&abs(x)<5.01)continue;
            band(f,road(j,k*(t-.0027)),road(j+.69,k*(t-.0027)),
               road(j+.69,k*(t+.0027)),road(j,k*(t+.0027)),0xeee9d6,plain,.014)
         }
      }
      const paint=(a,b,l,r,c=ivory)=>band(f,branch(a,l),branch(b,l),branch(b,r),branch(a,r),c,plain,.031);
      for(let j=0;j<7;j++){
        const u=(j+.5)*.914;
        for(let d=walkS-1.81;d<walkS+1.8;d+=.905)paint(d,d+.905,k*(u-.255),k*(u+.255))
      }
      if(k>0)paint(walkS+2.41,walkS+2.78,.28,crossW(walkS+2.6)-.59);
      const v=walkS+6.63;
      // Forked arrow in the exit lane, a single arrow for arrivals.
      if(v+2.52<finish){
         paint(v-1.402,v+2.301,k*2.751,k*3.036);
         const chevron=(d,u,a,b)=>m.face(raised(branch(d-a,u-b),.032),raised(branch(d+a,u+b),.032),
              raised(branch(d+a*.742,u+b+.419),.032),raised(branch(d-a*.748,u-b+.419),.032),ivory);
         if(k<0)for(let s of [-1,1])chevron(v+1.487,-3.104+s*.493,.747,-s*.496);
         else{
            paint(v-1.401,v-1.125,1.069,4.771);
            for(let s of [-1,1])for(let j of [-1,1]){
              const x=2.903+s*1.548;
              chevron(v-1.317+j*.333,x,-j*.392,s*.387)
            }
         }
      }
   }
   hooks.crossing=[-1,1].map(k=>xyz(branch(walkS,k*(crossW(walkS)+crossD(walkS)*.578))));
   m.end();f.end();return cut
 }

 function pier(p,m,near,high=false){
   const foot=(w,d=0)=>{
     const a=pos(p,w,0,d);
     return max(groundY(a[0],a[2]),Massif.height(a[0],a[2]))-.67
   };
   const y=p.y-1.829,angle=Math.atan2(p.dx,p.dz),g=foot(0);
   if(y-g<.731)return;
   // No pier reaches the waterway under the west coast link.
   if(p.x> -195&&p.z> -1220&&p.z< -1050)return;
   const cap=high?22.961:16.92;
   m.panel(p.x,y+.421,p.z,cap,.84,3.168,grey,plain,0,[0,angle,0]);
   wall(p.x,p.z,cap,3.182,y,y+.841,'beam',angle);
   for(let k of [-1,1]){
      const w=k*(high?6.177:4.236),u=pos(p,w),seat=high?2.25:1.72;
      // Laminated bearing between the level cap and the sloping deck.
      m.panel(u[0],y+1.016,u[2],seat,.414,1.216,black,plain,0,[0,angle,0]);
      wall(u[0],u[2],seat,1.216,y+.809,y+1.223,'bearing',angle);
      const r=high?2.962:y-foot(w)>28?1.86:1.259,wid=high?3.494:2.212;
      // Key the entire footing into the lower side of the bank.
      let b=Infinity;
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)
        b=min(b,foot(w+i*(r+.854)/6,j*(wid+.821)/6));
      const h=y-b;if(h<.114)continue;
      m.panel(u[0],b+h*.5,u[2],r,h,wid,cream,plain,0,[0,angle,0]);
      wall(u[0],u[2],r,wid,b,y,'pier',angle);
      m.panel(u[0],b+.741,u[2],r+.854,1.487,wid+.821,steel,plain,0,[0,angle,0]);
      wall(u[0],u[2],r+.854,wid+.821,b,b+1.493,'pier',angle);
      if(h>10){
        const n=Math.floor(h/12.961);
        for(let a=1;a<=n;a++){
           const step=b+a*h/(n+1);
           m.panel(u[0],step,u[2],r+.22,.237,wid+.174,steel,plain,0,[0,angle,0]);
           if(k===1&&a%2===1){
              const v=pos(p,0);m.panel(v[0],step,v[2],abs(w)*2,1.038,1.32,grey,plain,0,[0,angle,0]);
              wall(v[0],v[2],abs(w)*2,1.334,step-.519,step+.519,'beam',angle)
           }
        }
        near.pole([u[0],y-5.827,u[2]],pos(p,k*7.781,-1.151),.337,steel,brushed,8)
      }
   }
   piers.push([p.x,p.z,p.y,g])
 }
 function bridgePylon(d){
   const g=group('雾杉高架 · 倒 Y 索塔',root),m=model(g,false);
   const p=at(d),tr=at(d+.55),axis=Math.atan2(tr.x-p.x,tr.z-p.z);
   const pin=(k,y)=>[p.x+k*cos(axis)*(10.157-.084*y),p.y+y,p.z-k*sin(axis)*(10.157-.084*y)];
   for(let k of [-1,1]){
     const foot=pin(k,-1.166),peak=pin(k,44.82);
     m.pole(foot,peak,1.087,cream,plain,9);
     m.pole(pin(k,44.76),pin(k,46.487),.696,steel,plain,8);
     m.pole(pin(k,46.41),pin(k,46.93),.54,0xff8254,lit,8);
     for(let j=0;j<14;j++){
       const a=pin(k,j*3.263-.97),b=pin(k,(j+1)*3.263-.97);
       link(a,b,2.188,a[1]-.05,b[1]+.049,'tower')
     }
     for(let j=0;j<8;j++)for(let sign of [-1,1]){
        const v=at(d+sign*(13.63+j*6.728),k*8.169);
        m.pole(pin(k,43.53-j*2.291),[v.x,v.y-.093,v.z],.075,steel,plain,6)
     }
   }
   for(let h of [24.681,39.23]){
     const a=pin(-1,h),b=pin(1,h);
     m.pole(a,b,.912,grey,plain,9);link(a,b,1.881,a[1]-.95,b[1]+.95,'tower')
   }
   towers.push([p.x,p.y,p.z]);m.end()
 }
 function approach(i,j,parent){
   const m=model(parent,false),g=visibility(group('路缘 · 栏索与反光柱',parent),rows[(i+j)>>1].x,rows[(i+j)>>1].y,rows[(i+j)>>1].z,186),q=model(g,false);
   for(let k=i;k<j;k++){
     const a=rows[k],b=rows[k+1];
     if(k%3===0)canopyAt(a.x,a.z,width+2.186,a.y-.886,a.y+.139);
     for(let sign of [-1,1]){
        const s=sign*width;
        const p=pos(a,s),e=pos(b,s),lo=pos(a,s,-.878),hi=pos(b,s,-.878);
        m.face(p,e,hi,lo,grey,plain);
        m.face(pos(a,s,-.579),pos(b,s,-.579),pos(b,s,-.399),pos(a,s,-.399),steel,plain);
        const r=s-sign*.167,A=pos(a,r,1.161),B=pos(b,r,1.161);
        m.pole(A,B,.059,steel,plain,5);
        q.pole(pos(a,r,.154),pos(b,r,.154),.038,steel,plain,5);
        m.pole(p,A,.054,grey,plain,5);
        q.face(pos(a,r,.163),A,B,pos(b,r,.163),0x8eb4bb,R8.shadedGlass);
        link(p,e,.139,min(a.y,b.y)-.18,max(a.y,b.y)+1.224);
        q.face(pos(a,s,-.236),pos(b,s,-.236),pos(b,s,-.183),pos(a,s,-.183),gold,lit);
        if(k%4===0)q.pole(pos(a,r,.429),pos(a,r,1.065),.079,white,wash,6);
        if(k%13===4){
           const lamp=pos(a,sign*8.213),y=a.y;
           m.panel(lamp[0],y+2.974,lamp[2],.114,6.062,.131,navy,plain);
           wall(lamp[0],lamp[2],.171,.173,y-.08,y+6.124,'post');
           const top=pos(a,sign*6.82,6.38);
           m.pole(pos(a,sign*8.213,5.783),top,.069,steel,plain,7);
           m.face(top,pos(a,sign*5.52,6.38),pos(a,sign*5.52,6.38,.22),pos(a,sign*6.82,6.38,.22),white,wash)
        }
     }
     m.face(pos(a,-width,-.878),pos(b,-width,-.878),pos(b,width,-.878),pos(a,width,-.878),steel,plain)
   }
   m.end();q.end()
 }

 // Concrete barrel, open at both ends. The contact grid receives the
 // identical crown triangles and the same trapezoidal wall segments.
 function bore(i,j,parent){
   const m=model(parent,false),p=rows[(i+j)>>1];
   const small=visibility(group('管道与反光钉',parent),p.x,p.y,p.z,137),q=model(small,false);
   for(let row=i;row<j;row++){
      const x=rows[row].x,X=rows[row+1].x,xa=grade(x),xb=grade(X);
      const chamber=widen((x+X)*.5);
      const n=16,side=(x,k,y=0)=>[x,grade(x)+y,Z+half(x)*k];
      for(let u=0;u<n;u++){
        const a=PI*(u/n-.5),b=PI*((u+1)/n-.5);
        const A=header(x,a),B=header(X,a),D=header(x,b),G=header(X,b);
        const tone=chamber>.58?0x5a6263:u===7||u===8?0x454849:u%3===0?0x758187:0x819298;
        m.face(A,B,G,D,tone,vaultMat);
        const lift=a=>[a[0],a[1]+.486,a[2]];
        archSkin(lift(A),lift(B),lift(G),lift(D));
        if(row%4===0){
          q.face(header(x,a,-.119),header(x+.237,a,-.119),header(x+.237,b,-.119),header(x,b,-.119),cream,brushed);
          q.face(A,header(x,a,-.119),header(x,b,-.119),D,grey,brushed)
        }
      }
      for(let k of [-1,1]){
         const strip=(u,v,tone,mat,delta=.03)=>{
           const point=(x,y)=>[x,grade(x)+y,Z+k*(half(x)-delta)];
           m.face(point(x,u),point(X,u),point(X,v),point(x,v),tone,mat)
         };
         const bottom=side(x,k,-.182),end=side(X,k,-.182);
         m.face(bottom,end,side(X,k,spring(X)),side(x,k,spring(x)),chamber>.5?rock:0x9d9e99,vaultMat);
         link(bottom,end,.266,min(xa,xb)-.216,max(xa+spring(x),xb+spring(X))+.194,'tunnelWall');
         strip(.011,.614,0x454c52,vaultMat);strip(.322,.362,ice,cold,.084);
         strip(1.365,1.84,row%17<5?0x46646e:0x44626c,vaultMat,.057);
         strip(1.787,1.843,gold,lit,.074);
         const lamp=(x,d,h)=>[x,grade(x)+spring(x)+h,Z+k*(half(x)-d)];
         m.face(lamp(x,.827,-.14),lamp(X,.827,-.14),lamp(X,.42,-.117),lamp(x,.42,-.117),navy,plain);
         m.face(lamp(x+.22,.74,-.16),lamp(X-.206,.74,-.16),lamp(X-.206,.54,-.16),lamp(x+.22,.54,-.16),white,
           chamber>.437?cold:wash);
         for(let z of [.136,.251])q.pole(lamp(x,z,-.343),lamp(X,z,-.343),.052,z>.2?bronze10:navy,brushed,6);
      }
   }
   m.end();q.end()
 }
 const bronze10=0xb88354;

 const signs=[];
 function sign(parent,p,a,w,text,en){
   const [x,y,z]=p,m=model(parent,false);
   m.panel(x,y,z,w+.117,w*.266,.154,navy,brushed,0,[0,a,0]);
   m.end();
   R8.plaque(parent,x+.085*sin(a),y,z+.085*cos(a),text,en,w,a,{bg:'#113848',rim:'#edc986',ink:'#fffbea'});
   wall(x,z,w+.14,.158,y-w*.134,y+w*.134,'sign',a);signs.push({x,y,z,text})
 }
 // Each wing wall meets the surveyed bed, the rough-cut rock and the
 // remaining two-metre edge of the original mountain. The concrete lintel
 // spans only the barrel, leaving its elliptic opening physically free.
 function mouth(x,dir){
   const y=grade(x),front=x+dir*5.327,z=Z,r=group('洞门 · '+(dir<0?'杉谷':'临海'),root);
   const m=model(r,false),near=visibility(group('洞口石券与导向',r),x,y+4,z,213),q=model(near,false);
   const top=z=>[x,Massif.height(x,z),z],lintel=t=>[front,y+11.643-.036*t*t*.394,Z+t];
   // The exposed cut uses the mountain's own triplanar lava and moss.
   // Keep all surveyed boundary vertices; only the return is fractured.
   const lava=Massif.terrainTiles[0].o.material;
   const ridge=(j,k)=>{
     if(k===0)return top(Z+j);
     if(k===7)return lintel(j);
     const t=k/7,s=sin(PI*t),warp=s*(1-abs(j)/10);
     const r=t+.089*warp*sin(k*3.83+j*.524),u=t+.091*warp*cos(k*2.651-j*.795);
     return [L(x,front,r),L(top(Z+j)[1],lintel(j)[1],u),Z+j]
   };
   for(let j=-10;j<10;j+=2)for(let k=0;k<7;k++){
      const a=ridge(j,k),b=ridge(j+2,k),c=ridge(j+2,k+1),d=ridge(j,k+1);
      if(dir>0)m.face(a,b,c,d,0xe3e4df,lava);else m.face(a,d,c,b,0xe3e4df,lava);
      topSkin(a,b,c,d)
   }
   const at=(u,h,l=0)=>[front+dir*l,y+h,Z+u];
   for(let j=0;j<16;j++){
      const a=PI*(j/16-.5),b=PI*((j+1)/16-.5);
      const A=header(x,a),B=header(x,b),C=header(front,b),D=header(front,a);
      m.face(A,B,C,D,0xb7ae9c,vaultMat);
      const h=p=>[p[0],p[1]+.486,p[2]];
      archSkin(h(A),h(B),h(C),h(D));
      const p=header(front,a,1.058),v=header(front,b,1.058);
      m.face(D,C,v,p,j%3?cream:grey,stone);
      m.face(p,v,lintel(v[2]-Z),lintel(p[2]-Z),0x696f6a,stone);
      const tie=t=>[front+dir*.118,grade(front)+vault(front,sin(t))-.029,Z+width*sin(t)];
      m.pole(tie(a),tie(b),.083,white,wash,6);
      q.pole(p,v,.106,bronze10,brushed,7);
      q.pole(p,D,.039,navy,brushed,6)
   }
   for(let k of [-1,1]){
      const h0=spring(x)+grade(front)-y,s0=k*width,s1=k*10;
      m.face(at(s0,-.776),at(s0,h0),header(x,PI*.5*k),[x,y-.266,Z+s0],cream,stone);
      m.face(at(s0,-.776),at(s1,-.776),lintel(s1),at(s0,h0),cream,stone);
      m.face(lintel(s1),lintel(9.788*k),at(9.788*k,h0),at(s0,h0),grey,stone);
      m.face(lintel(s1),top(Z+s1),[x,y-.247,Z+s1],at(s1,-.776),0x777676,stone);
      wall((x+front)*.5,Z+9.346*k,5.55,1.38,y-.811,y+h0+.19,'mouth');
      const cap=top(Z+s1),base=[x+dir*2,Massif.height(x+dir*2,Z+s1),Z+s1];
      m.face(cap,base,at(s1,-.287),lintel(s1),0x6f7976,stone);
      const blade=t=>[front+dir*t,y-1.88,Z+k*(10+.24*t)];
      const a=at(s1,9.979),b=[front+15.5*dir,y+1.105,Z+k*13.72];
      m.face(a,blade(0),blade(15.5),b,0xb4b3a5,stone);
      m.pole(a,b,.171,grey,plain,7);
      for(let j=0;j<8;j++){
         const u=j/8,v=(j+1)/8;
         link(blade(15.5*u),blade(15.5*v),.393,y-1.943,L(a[1],b[1],u),'buttress');
         const t=15.5*u,l=[front+dir*t,L(a[1],b[1],u),Z+k*(9.963+.24*t)];
         q.pole(l,blade(t),.052,grey,plain,6)
      }
      for(let j=0;j<6;j++){
         const v=at(k*9.447,.57+j*.673,.069);
         q.panel(...v,.153,.506,.716,j%2?navy:gold,j%2?brushed:lit)
      }
   }
   m.end();q.end();
   sign(near,at(0,10.385,.153),dir*PI*.5,5.681,'云 瀑 山  ·  北 岭 隧 道',dir<0?'EASTBOUND    /    970 m':'WESTBOUND    /    970 m');
   return r
 }

 function geode(){
   const Y=grade(C),g=visibility(group('星辉岩厅 · 方解石水镜',root),C,Y+7,Z,842),m=model(g,false);
   const details=visibility(group('层理 · 钟乳石与灯痕',g),C,Y,Z,96),q=model(details,false);
   const water=phong('洞厅 · 石灰华浅泉',0x38858a,112,0x83bbc2,{emissive:0x12434b});
   const light=phong('洞厅 · 星砂',0xdcefeb,79,0xa8bcdf,{emissive:0x6cdae4,emissiveIntensity:.87});
   const colors=[0x495056,0x73684e,0x928674,0x918a7d,0xb3b4ad,0x6f836f];
   function deposit(x,y,z,rad,h,k,salt){
     const hanging=h<0,f=(t)=>hanging?(1-t)*(.932+.081*sin(t*32)):1-t*t*.957;
     const pt=(i,t)=>{
       const a=i*TAU/9,u=t/4;
       const r=rad*(.082+f(u))*(.84+.289*hash(i%9+salt,17)+.094*cos(3*a+.04*t));
       return [x+u*rad*.296*sin(salt)+r*cos(a),y+h*(u+sin(a*3+.714*t)*.031),z+r*.818*sin(a)]
     };
     for(let t=0;t<4;t++)for(let j=0;j<9;j++){
        const c=colors[(j+salt+2*t)%colors.length],a=pt(j,t),b=pt(j+1,t),u=pt(j+1,t+1),v=pt(j,t+1);
        m.face(a,b,u,v,c,stone);
        if(t===3)m.face(v,u,[x,y+h*1.05,z],[x,y+h*1.05,z],c,stone);
        if(j%4===1)q.pole(a,v,.022,c,brushed,5)
     }
     const floor=hanging?y+h*1.083:y;
     wall(x,z,rad*1.874,rad*1.677,floor,hanging?y:y+h*1.061,'travertine')
   }
   for(let k of [-1,1]){
     const z=Z+k*14.683,b=Z+k*11.27;
     m.panel(C,Y+.052,z,54.22,.09,6.547,0xffffff,water);
     m.panel(C,Y+.151,b,54.759,.308,.57,grey,stone);
     wall(C,b,54.76,.582,Y-.13,Y+1.182,'caveRail');
     for(let h of [.324,1.148])m.pole([C-27.31,Y+h,b],[C+27.31,Y+h,b],h>.8?.062:.038,bronze10,brushed,7);
     for(let i=-11;i<=11;i++){
        const x=C+2.416*i;
        m.panel(x,Y+.723,b,.069,.946,.067,steel,brushed);
        q.panel(x,Y+.391,b-k*.038,.044,.123,.094,white,light);
        if(i!==11)q.face([x,Y+.29,b],[x,Y+1.114,b],[x+2.412,Y+1.114,b],[x+2.412,Y+.29,b],0x67a9b4,R8.shadedGlass)
     }
     for(let a of [-1,1]){
        const x=C+a*27.15;
        m.panel(x,Y+.623,z,.483,1.259,6.519,steel,stone);wall(x,z,.491,6.549,Y-.236,Y+1.32,'caveRail')
     }
     for(let j=0;j<19;j++){
        const x=C-25.11+j*2.76,r=.74+.862*hash(j,k),h=2.26+5.671*hash(j+314,k),salt=j+23+k;
        deposit(x,Y-.189,z+k*(1.64+.612*sin(j)),r,h,k,salt);
        const l=12.86+.27*sin(.861*j);
        const top=Y+vault(x,l/half(x));
        deposit(x+.291,top+.546,Z+k*l,.51+.44*hash(k,j+583),-2.117-3.44*hash(k,j+58),k,salt+7);
        if(j%3===0)deposit(x+.388,Y+.017,Z+k*12.8,.376+.22*hash(8,j),1.184+2.73*hash(j,k+37),k,salt+13);
        m.disc(x,Y+.171,Z+k*12.061,.147,.117,j%3?ice:gold,j%3?cold:wash,7);
        for(let i=0;i<6;i++){
           const x0=x+1.718*hash(j,i),z0=Z+k*(12.029+2.928*hash(i,j));
           q.panel(x0,Y+.103,z0,.164+.461*hash(i,j+4),.015,.027,white,j%3?light:wash)
        }
     }
     for(let j=-4;j<=4;j++){
       for(let i=0;i<5;i++){
          const x=C+j*5.638+.917*sin(i*5+j),v=k*(11.433+i*.622),y=Y+vault(x,v/half(x));
          const h=1.141+1.416*hash(i,j+10);
          q.pole([x,y+.04,Z+v],[x,y-h,Z+v],.013,bronze10,brushed,4);
          m.disc(x,y-h,Z+v,.071,.323,white,j%2?light:wash,6)
       }
     }
     for(let j of [-1,1]){
       const x=C+16.461*j,v=Z+k*10.222;
       m.panel(x,Y+.432,v,3.517,.178,.676,ochre,R8.ipe);
       for(let n of [-1,1])m.panel(x+1.397*n,Y+.206,v,.177,.431,.644,steel,brushed);
       wall(x,v,3.537,.718,Y,Y+.578,'seat');
       R8.action(x,Y,v-k*1.033,1.66,'星辉岩厅 · '+(k>0?'看流石':'观石幔'),()=>{
         let view=0;
         const angles=[0,-.64,.74];
         const s={kind:'rest9',title:'星辉岩厅 · '+(k>0?'水镜':'钟乳石'),buttons:[
           ['KeyC','换视角',()=>{view=(view+1)%3;s.pan=s.tilt=0}],
           ['KeyF','留影',()=>Trips.snapshot('云脊号 · 星辉岩厅')],['KeyE','起身',()=>Trips.leave(true),'main']
         ]};
         s.tick=()=>Trips.status('星辉岩厅','拖动环顾 · C 换视角 · F 留影');
         s.lens=()=>Trips.camera(x,Y+1.719,v,(k>0?PI:0)+angles[view]+s.pan,.246+s.tilt,72);
         Trips.begin(s)
       },()=>abs(P.y-Y)<.62,.78)
     }
   }
   m.end();q.end();
   return g
 }

 // The two approaches are read in both directions. All signs face
 // traffic and are supported on the verge, clear of the cycle track.
 function gantry(d,title,note,back,sub){
   const p=at(d),a=-p.yaw,g=visibility(group('北岭 · 换乘与限高',root),p.x,p.y+4.18,p.z,336);
   const m=model(g,false);
   const spot=(r,h,t=0)=>[p.x+r*cos(a)-t*sin(a),p.y+h,p.z-r*sin(a)-t*cos(a)];
   for(let k of [-1,1]){
     const r=k*8.432,lo=spot(r,-.09),hi=spot(r,7.793);
     m.pole(lo,hi,.137,steel,brushed,9);
     m.pole(lo,spot(r,.473),.216,blue,brushed,10);
     wall(lo[0],lo[2],.362,.369,p.y-.122,p.y+7.849,'post');
     m.pole(spot(r,6.171),spot(k*6.352,7.723),.084,steel,brushed,6);
     m.pole(spot(-8.432,7.51+.172*k),spot(8.432,7.51+.172*k),.089,steel,brushed,6);
     m.pole(spot(k*2.739,6.89),spot(k*2.739,7.75),.066,grey,brushed,6);
     m.pole(spot(k*6.415,7.616),spot(k*7.761,7.616),.063,ice,cold,6)
   }
   wall(p.x,p.z,16.934,.201,p.y+7.231,p.y+7.834,'beam',a);
   const q=spot(0,6.48);
   sign(g,q,a,6.883,title,note);
   const r=spot(0,6.48,.089);
   R8.plaque(g,r[0],r[1],r[2],back,sub,6.883,a+PI,{bg:'#183950',rim:'#edc986',ink:'#fffbea'});
   m.end()
 }

 function build(){
   const road=group('云岭山线',root);
   const westCut=stitch(A.west,true),eastCut=stitch(A.east,false);
   // A single filled apron joins each pre-existing deck. The two cut
   // rows follow the road's surveyed edge, including the changing grade.
   for(let [first,last,inHill] of [[westCut,A.first,false],[A.first,A.last,true],[A.last,eastCut,false]]){
     for(let i=first;i<last;){
       const j=min(last,i+(inHill?32:48));
       const a=rows[i],b=rows[j],mid=rows[(i+j)>>1];
       const section=group(inHill?'北岭 · 隧道衬砌':'北岭 · 跨谷公路',road);
       chunks.push({section,mid,inHill,extent:b.d-a.d});
       deck(i,j,section);
       if(inHill)bore(i,j,section);else approach(i,j,section);
       i=j
     }
   }
   for(let [i,j] of [[5,A.first],[A.last,rows.length-4]]){
      const g=group('雾杉高架 · 山脚与桥墩',root),m=model(g,false),n=model(visibility(group('桥墩斜撑',g),-1200,121,-1336,628),false);
      let last=-1e4;
      for(let t=i;t<j;t++){
        const r=rows[t];if(r.d-last<31||t<A.first&&r.d>162&&r.d<506)continue;
        pier(r,m,n);last=r.d
      }
      if(i===5)for(let d of [185,310,435]){
        const p=rows.reduce((t,v)=>abs(v.d-d)<abs(t.d-d)?v:t);
        pier(p,m,n,true);bridgePylon(p.d)
      }
      m.end();n.end()
   }
   mouth(W,-1);mouth(E,1);geode();
   gantry(24.571,'↑ 北岭隧道   ·   M1 红杉北坡','M1   /   REDWOOD    21 m','西峡景观线   ·   红杉谷 ←','SCENIC ROAD    /    MERGE');
   gantry(A.length-25.23,'西峡景观线   ·   岚谷山门 →','SCENIC ROAD    /    MERGE','↑ 北岭隧道   ·   M1 西峡海门','M1   /   STRAIT    57 m');
   for(let k of [-1,1]){
      for(let x of [W+49,W+261,C-89,C+89,E-262,E-49]){
         const near=group('北岭 · 里程提示',root);
         const g=visibility(near,x,grade(x)+5,Z,193);
         const dest=k>0?'海门东口':'杉谷西口',left=k>0?E-x:x-W;
         const ahead=k>0?x<C-33:x>C+33;
         const target=ahead?'星辉岩厅':dest;
         const dist=ahead?abs(x-C):left;
         const p=[x,grade(x)+5.72,Z+k*3.71];
         sign(g,p,-k*PI*.5,4.913,target+'  ↑  '+dist+' m','M1   /   '+(ahead?'GROTTO':k>0?'EAST EXIT':'WEST EXIT'));
         const m=model(g,false);
         for(let w of [-1.628,1.628]){
            const z=p[2]+w;
            m.pole([x,p[1]+.618,z],[x,grade(x)+vault(x,(z-Z)/half(x)),z],.038,steel,brushed,6)
         }
         m.end()
      }
   }
 }
 build();frame.copy(saved);
 game.surface((x,z,y)=>shaft(x,z,y)?grade(x):null);
 const nightFog=new T.Color(0x0d1d28),softLight=new T.Color(0xaebfd5),floorLight=new T.Color(0x746251);
 function adapt(p){
   if(!shaft(p.x,p.z,p.y))return;
   const t=cover(p.x,p.z),r=widen(p.x);
   sun.intensity*=1-.984*t;
   hemi.intensity=L(hemi.intensity,1.139-.216*r,t);
   hemi.color.lerp(softLight,t);hemi.groundColor.lerp(floorLight,t);
   torch.intensity=L(torch.intensity,5.416+1.47*r,t);
   torch.position.y+=.634*t;
   scene.fog.color.lerp(nightFog,t);
   scene.fog.density=L(scene.fog.density,.0021,t)
 }
 detailCallbacks.push(cam=>{
   const eye=cam.position,under=shaft(eye.x,eye.z,eye.y);
   const distant=eye.x>2570||eye.x< -5300||eye.z>2490||eye.z< -5560;
   root.visible=!distant||eye.y>462;
   if(!root.visible)return;
   wash.emissiveIntensity=.412+nightMix.value*1.13;
   for(let q of chunks){
      const d=q.mid;
      q.section.visible=!q.inHill||under||
          abs(eye.z-Z)<284&&min(abs(eye.x-W),abs(eye.x-E))<314||
          abs(eye.z-Z)<1386&&eye.y<214&&hypot(d.x-eye.x,d.z-eye.z)<584
   }
 });
 const maxTurn=3.947,stopW=44.43,turnW=33.94,centre=A.westLen+C-W;
 function drive(){
   const info=[
     ['passWest10','红杉北坡','红杉北坡','WEST VIADUCT','北侧支路接西峡景观线。向东登上雾杉高架，沿山道穿入云瀑山。'],
     ['passCave10','星辉岩厅','星辉岩厅','MINERAL HALL','斑马线连通两侧站台。穿过候车亭，在水镜边观赏石幔。'],
     ['passEast10','西峡海门','西峡海门','EAST EXIT','沿桥向北汇入西峡景观线。向西乘车经星辉岩厅去红杉北坡。']
   ];
   const locations=[
      [0,stopW,1],[1,centre-1.23,1],[2,A.stopE,-1],[1,centre+1.23,-1]
   ].map(([n,d,k])=>{
      const p=at(d,k*maxTurn);
      return [n,p.x,p.y,p.z,p.yaw+(k<0?PI:0),2.668,p.y]
   });
   function runRoute(leg,from,to,put){
     function follow(u,v){
       const forward=v>u?1:-1;
       const n=Math.ceil(abs(v-u)/3.151);
       for(let j=1;j<=n;j++){
          const d=L(u,v,j/n),p=at(d,forward*maxTurn),r=abs(centre-d);
          put(p.x,p.z,p.y,min(d<68||d>A.stopE-48?9.581:d<120||d>A.boreEnd-45?14.399:20.57,r<35?8.614:r<64?14.328:20.57))
       }
     }
     function turn(d,k){
       for(let j=1;j<=16;j++){
          const a=j*PI/16;
          const p=at(d+k*maxTurn*sin(a),k*maxTurn*cos(a));
          put(p.x,p.z,p.y,3.31)
       }
     }
     if(leg===0)follow(stopW,centre-1.23);
     if(leg===1){follow(centre-1.23,A.turnE);turn(A.turnE,1);follow(A.turnE,A.stopE)}
     if(leg===2)follow(A.stopE,centre+1.23);
     if(leg===3){follow(centre+1.23,turnW);turn(turnW,-1);follow(turnW,stopW)}
   }
   const transfers=[
      [['wardwoods','红杉谷','沿西峡景观线向西北走']],
      [['passWest10','红杉北坡','西行过雾杉高架'],['passEast10','西峡海门','向东出洞，沿海峡观光']],
      [['crestGate','岚谷山门','沿西峡景观线南行换乘登山列车']]
   ];
   const crossing={along:'x',across:'z',centre:Z,line:zebra,low:C-3.382,high:C+2.97,side:6.473};
   const exterior=(p,s)=>{
      // Keep the trailing view just inside the curve of the vault and
      // over each station canopy. Only the camera arm retracts, never
      // the passenger or the bus. At the portals blend back to a full
      // 360-degree orbit so the suspension bridge remains photographable.
      const w=S(-38,-10,min(p.x-W,E-p.x))*S(24,10,abs(p.z-Z));
      const a=p.yaw+L(s.pan,clamp(s.pan,-1.36,1.36),w)+.309,d=10.07-.51*w;
      const focus=new V(p.x,p.y+1.473,p.z);
      const x=p.x-d*sin(a),side=p.z+d*cos(a),z=L(side,clamp(side,Z-7.412,Z+7.412),w);
      const apron=A.near(x,z,true),hall=widen(x);
      const outside=max(apron+2.456,p.y+4.818+s.tilt*2.311-d*sin(p.pitch));
      const inside=grade(x)+clamp(4.021+s.tilt*1.93+.834*hall,3.71,4.484+1.874*hall);
      const eye=new V(x,L(outside,inside,w),z);
      if(!cameraClear(eye.x,eye.y,eye.z,.226)){
         // A rear window, railing or a pole can occasionally coincide
         // with the requested lens position during a low orbit.
         let i=0;
         while(i++<25&&!cameraClear(eye.x,eye.y,eye.z,.226))eye.lerp(focus,.052)
      }
      Trips.gaze(eye,focus,63);return true
   };
   return {locations,runRoute,transfers,crossing,info,exterior,side:'看岩壁',
     width:[7.123,7.643,7.123],depth:[1.625,1.789,1.625],front:[-.871,-.815,-.871],
     sign:{bg:'#182e46',rim:'#f9cf8d',ink:'#fff9df'},
     roadHeight:(x,z)=>Skins10.support(x,z,A.near(x,z,true)+.841,0,A.near(x,z,true)-.451),
     axle:p=>p.x<W||p.x>E,
     visible:p=>p.x> -1970&&p.x<473&&p.z> -2421&&p.z< -351,
     facing:i=>i===2?0:i===0?locations[0][4]+PI:PI/2}
 }
 const bus=scenicCoach10({name:'云脊号',title:'M1 穿山观光车',code:'M1',kind:'passRoad10',key:'passRoad',count:12,
   colors:{navy:0x16314a,sea:0x235772,sky:0x8bc8cd,denim:0x304b5d,gold:0xcba069,chalk:0xf5ebda},
   english:'REDWOOD    /    GROTTO    /    STRAIT',survey:drive});
 // A tyre extends beyond the rider's centre on a slope. Re-check
 // at its true pavement elevation without stepping over a barrier.
 function tyre(x,z,y){
   if(x< -1340||x> -132||z< -1820||z> -994||A.near(x,z)>25.83)return false;
   const b=A.near(x,z,true);
   if(abs(b-y)>.674){
      // At the curve the old centreline's nearest height describes
      // the fork, not the main road under the approaching rear axle.
      const through=CoastLink100.surface(x,z,y+.141);
      if(through==null||abs(through-y)>.155)return false
   }
   const h=Skins10.support(x,z,y+.141,.166,y);
   return h>y&&h-y<=.141&&!solidAtFoot(x,z,h,.166,1.22)
 }
 return {...bus,road:root,adapt,tyre,below:shaft,reserved:A.reserved,alignment:A,marks:signs,piers,towers,tieIns}
})();
partial9.passRoad=PassRoad10;
