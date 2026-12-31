// 市心花园. Coordinates are local to the civic plinth. No global animation,
// timers, independent renderer or persistent data. One survey per garden.
function Oasis10(ctx){
 const {m,far,fine,group,variant:k}=ctx;
 const {PI,cos,sin,hypot,sqrt,abs,min,max}=Math,TAU=2*PI;
 const {lerp:L,hash,plain,ipe,brushed,travertine:stone,luminous,frameMat:slate}=R8;
 const B=(x,z,w,d,lo,hi,angle=0,kind='wall')=>ctx.box(x,z,w,d,lo,hi,kind,angle);
 const rgb=(hex,l=1)=>new T.Color(hex).multiplyScalar(l);
 const line=(p,q,t)=>p.map((v,i)=>L(v,q[i],t));
 const polar=(x,z,r,a,y)=>[x+r*cos(a),y,z+r*sin(a)];
 const shift=(p,y)=>[p[0],y,p[2]];
 const flat=(p,q)=>hypot(p[0]-q[0],p[2]-q[2]);
 const rot=a=>[0,a,0],key='oasis/'+k;
 let seed=317+k*5471;
 for(const c of key)seed=(Math.imul(seed,31)+c.charCodeAt(0))|0;
 const rnd=()=>hash(++seed,184);
 // Each row is a transect [u, north bank, south bank]. The narrow-side
 // bridge has an explicit abutment on each bank. Positive local v faces
 // the street. The west/east banks can form entirely different lobes.
 const designs=[
  ['映荷环',0,-3,0,1,6,0x286b59,0xd38063,
   [[-15,-1,-1],[-13,-5,2],[-8,-7,4],[-4,-6,5],[0,-5,5],[5,-6,5],[10,-5,3],[14,-3,0],[15,-1,-1]]],
  ['曲水回廊',-5,-4,-.12,1,8,0x2b5975,0x78b6bd,
   [[-14,-3,-3],[-12,-6,1],[-8,-7,3],[-4,-6,4],[0,-4,4],[4,-3,6],[9,-3,7],[14,-6,4],[20,-5,-1],[21,-3,-3]]],
  ['白鹭洲',7,-4,.18,-1,4,0x867152,0xd0b878,
   [[-21,-2,-2],[-19,-6,2],[-15,-8,4],[-10,-6,3],[-6,-4,3],[0,-3.5,3.5],[5,-4,6],[9,0,6],[11,4,4]]],
  ['镜月台',0,-4.75,PI/2,1,10,0x364e63,0x7496b5,
   [[-10,0,0],[-9,-3,3],[-6,-5,5],[-2,-6,6],[0,-6,6],[4,-6,6],[9,-6,6],[13,-4,4],[14.32,0,0]]],
  ['叠瀑石庭',4,-4.8,-.22,-1,5,0x7c4639,0xc07342,
   [[-20,1,1],[-18,-2.5,4],[-13,-3,6],[-9,-5,7],[-5,-5,5],[0,-4,3],[5,-4,2],[9,-6,1],[12,-7,-2],[14,-5,-5]]],
  ['风帆湾',-5,-1.5,-PI/2,-1,3,0x195366,0x35999c,
   [[-13,1,1],[-11,-3,4],[-6,-6,5],[0,-5,4],[5,-3,6],[11,-2,9],[16,2,9],[20,7,7]]],
  ['蝶影双潭',0,-3.3,0,1,12,0x5d4362,0xc77887,
   [[-18,-2,-2],[-16,-7,3],[-10,-9,7],[-6,-6,6],[-3,-3.6,3],[0,-3,2.8],[4,-4,4],[9,-8,7],[14,-7,5],[18,-2,-2]]],
  ['雨巷方池',6.5,-3.4,0,-1,4,0x355746,0xa7b269,
   [[-23,-1,-1],[-22,-5,4],[-19,-6,5],[-11,-6,5],[-9,-3.5,5],[-5,-3.5,4],[0,-3.5,4],[8,-3.5,4],[10,-2,2],[11,0,0]]]
 ];
 const [title,cx,cz,angle,jetSide,folds,roofColor,flower,sections]=designs[k];
 const theme=rgb(roofColor).lerp(rgb(ctx.hue),.18);
 const c=cos(angle),s=sin(angle);
 const pt=(u,y,v)=>[cx+c*u+s*v,y,cz-s*u+c*v];
 const local=([x,,z])=>[c*(x-cx)-s*(z-cz),s*(x-cx)+c*(z-cz)];
 const W=p=>ctx.at(...p);
 const coast=(u,j)=>{
   let n=1;
   while(n<sections.length-1&&u>sections[n][0])n++;
   const a=sections[n-1],b=sections[n],t=max(0,min(1,(u-a[0])/(b[0]-a[0])));
   const prev=sections[max(0,n-2)],next=sections[min(sections.length-1,n+1)];
   const v=(b[j]-prev[j])/(b[0]-prev[0]),w=(next[j]-a[j])/(next[0]-a[0]);
   return L(a[j],b[j],t*t*(3-2*t))+(b[0]-a[0])*t*(1-t)*((1-t)*v-t*w)
 };
 const start=sections[0][0],end=sections.at(-1)[0],mid=u=>(coast(u,1)+coast(u,2))/2;
 const brass=0xcf9c53,cedar=0xa66839,char=0x203d3a,linen=0xf2e5cb,light=0xffdb8e;
 const pathColor=[0xdcc6a5,0xe1cdb3,0xeacb9c,0xe1ded4,0xc9b396,0xd9cbbc,0xe7d5c0,0xd4c4aa][k];
 const grassColor=[0x89a649,0x739653,0x98af53,0x81a458,0x95a051,0x74a14e,0x8aac66,0x84a24a][k];
 const waterTint=[0x288984,0x207e83,0x3d9699,0x3b8094,0x278274,0x2491a5,0x397e88,0x418d80][k];
 const base=.044,walk=.087,water=.244,bank=.349;
 const nBridge=coast(0,1)-2.24,sBridge=coast(0,2)+2.24;
 const seatZ=nBridge-3.89,plaza=pt(0,walk,seatZ),gate=pt(0,walk,sBridge);
 const bridgeZ=t=>L(sBridge,nBridge,t);
 const rise=[1.41,.95,1.26,.88,1.47,1.2,1.49,.97][k];
 const arch=t=>.125+rise*4*t*(1-t);
 const jetU=jetSide*(jetSide===1?end:-start)*.57,jetV=mid(jetU);
 const koiU=-jetSide*(jetSide===1?-start:end)*.50,koiV=mid(koiU);
 const routes=[],trunks=[],surveys=[];
 const role=(p,r,label,fn,path)=>{
    ctx.action(...p,r,label,fn);
    surveys.push({point:p,label,path})
 };
 const span=(a,b,w,bottom,top,kind='wall')=>B((a[0]+b[0])/2,(a[2]+b[2])/2,w,flat(a,b)+.016,bottom,top,Math.atan2(b[0]-a[0],b[2]-a[2]),kind);
 const panel=(mesh,p,w,h,d,col,mat=plain,ry=angle)=>mesh.panel(...p,w,h,d,col,mat,0,rot(ry));
 const slab=(p,w,d,h,ry=angle)=>B(p[0],p[2],w,d,0,h,ry,'slab');
 const disc=(mesh,p,r,h,col,mat=plain,n=16)=>mesh.disc(...p,r,h,col,mat,n);
 const cover=(x,z,w,d,y,mat,col)=>{
   m.panel(x,y*.5,z,w,y,d,col,mat);far.panel(x,y*.5,z,w,y,d,col,plain)
 };
 const piers=ctx.skin(.224),roofs=ctx.skin(.155),paving=ctx.skin(.037);
 // Shared grass and clear-water finishes are regular R8 materials. No
 // per-park textures, local clocks, reflection captures or scene lights.
 const cache=Oasis10.shared||(Oasis10.shared=(()=>{
   const pond=R8.phong('市心花园 · 青瓷水光',0xffffff,112,0xbddeeb,{vertexColors:true,transparent:true,opacity:.46,depthWrite:false});
   pond.customProgramCacheKey=()=>'oasis10/water';
   pond.onBeforeCompile=sh=>{
      sh.uniforms.oasisTime=waveTime;sh.uniforms.oasisNight=nightMix;
      sh.vertexShader='varying vec3 poolPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n poolPos=position;');
      sh.fragmentShader='varying vec3 poolPos; uniform float oasisTime,oasisNight;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 p=poolPos.xz;float t=oasisTime;
        float a=sin(dot(p,vec2(3.3,5.2))+.85*t+sin(p.x*2.3+t));
        float b=sin(dot(p,vec2(-7.1,2.7))-t*1.2+.68*cos(5.4*p.y+t));
        normal=normalize(normal+mat3(viewMatrix)*vec3(.062*a,0.,.048*b));
      `).replace('#include <opaque_fragment>',`
        float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        vec3 sky=mix(vec3(.61,.86,1.),vec3(.052,.121,.192),oasisNight);
        outgoingLight=mix(outgoingLight,sky,.158+.62*rim)+vec3(.13,.18,.17)*smoothstep(1.72,2.,a+b);
        diffuseColor.a=.39+.51*rim;
        #include <opaque_fragment>`)
   };
   return {pond,turf:R8.finish('市心花园 · 细草',islandTextures.grass,[.285,.4,.285],3.23,.13,9,0x101910,.65),
     leaf:new T.IcosahedronGeometry(1,0),pebble:new T.DodecahedronGeometry(1,0),ring:new T.CylinderGeometry(1,.74,1,8)}
 })());
 cover(0,0,53.94,43.94,base,cache.turf,grassColor);
 B(0,0,53.94,43.94,0,base,0,'slab');
 // A raised edge, separate stone coping, shallow basin floor and translucent
 // water. It is a wading pool, with a step-out on the whole perimeter.
 const shore=[],survey=[];
 for(let i=0;i<sections.length-1;i++){
    const a=sections[i][0],b=sections[i+1][0],count=Math.ceil((b-a)/.79);
    for(let j=0;j<count;j++){
      const u=L(a,b,j/count);
      survey.push([pt(u,water,coast(u,1)),pt(u,water,coast(u,2))])
    }
 }
 survey.push([pt(end,water,mid(end)),pt(end,water,mid(end))]);
 for(const side of [0,1])for(let i=0;i<survey.length-1;i++)shore.push(side?survey[survey.length-i-1][1]:survey[i][0]);
 for(let i=0;i<survey.length-1;i++){
   const [a,b]=survey[i],[d,e]=survey[i+1],center=line(a,b,.5),other=line(d,e,.5);
   if(i===0)m.face(e,d,a,b,0x78d6d5,cache.pond);
   else m.face(a,b,e,d,0x78d6d5,cache.pond);
   for(const patch of [[a,center,other,d],[center,b,e,other]]){
      const floor=patch.map(q=>shift(q,.063));
      if(i===0)floor.push(...floor.splice(0,2));
      m.face(...floor,rgb(waterTint,.78+.18*hash(303,i)),stone)
   }
   if(i===0)far.face(e,d,a,b,waterTint,plain);else far.face(a,b,e,d,waterTint,plain)
 }
 function border(points,offsets,y){
   return points.map((p,i)=>{
     const prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length];
     const dx=next[0]-prev[0],dz=next[2]-prev[2],r=hypot(dx,dz)||1;
     return offsets.map(v=>[p[0]+dz*v/r,y,p[2]-dx*v/r])
   })
 }
 const rockLip=border(shore,[-.07,.34],bank);
 for(let j=0;j<shore.length;j++){
   const [a,b]=rockLip[j],[d,e]=rockLip[(j+1)%shore.length];
   const col=rgb(0xd1c6ad,.84+.22*hash(j,117));
   m.face(a,b,e,d,col,stone);m.face(b,shift(b,base),shift(e,base),e,0x837b64,slate);
   m.face(a,d,shift(d,.056),shift(a,.056),0xb3b298,stone);
   fine.pole(shift(a,bank+.005),shift(b,bank+.005),.006,0x87785f,plain,3);
   span(line(a,b,.5),line(d,e,.5),.412,.011,bank,'slab')
 }
 // A curving main avenue and independent loop. The narrower promenades
 // follow the waterline rather than cutting through the banks.
 function road(knots,w,y,closed=false){
   const curve=new T.CatmullRomCurve3(knots.map(p=>new V(p[0],y,p.at(-1))),closed,'centripetal');
   const n=Math.ceil(curve.getLength()/1.12),row=[];
   for(let i=0;i<=n;i++){
     const t=i/n,q=curve.getPointAt(t),a=curve.getTangentAt(t);
     const edge=d=>[q.x-d*a.z,q.z>22?.002+(23-q.z)*y:y,q.z+d*a.x];
     row.push([edge(-w*.5),edge(-w*.5+.173),edge(w*.5-.173),edge(w*.5)]);
     if(i){
       const r=row[i-1],s=row[i];
       paving(r[0],r[3],s[3],s[0]);
       m.face(r[0],r[3],s[3],s[0],rgb(pathColor,.964+.066*hash(42,i>>2)),stone);
       if(i%2===0||i===n){
         const a=row[i-(i%2?1:2)];far.face(a[0],a[3],s[3],s[0],pathColor,plain)
       }
       for(const a of [0,2])fine.face(...[r[a],r[a+1],s[a+1],s[a]].map(p=>shift(p,y+.006)),0x997d55,stone);
       if(!(i%2))fine.pole(r[1],r[2],.008,0x867964,plain,3)
     }
   }
   const center=row.map(q=>line(q[0],q[3],.5));routes.push({center,w});return center
 }
 const loopKnots=[
   [[0,17],[-12,16],[-21,9],[-23,-3],[-18,-15],[-9,-17],[0,-16],[12,-16],[21,-11],[23,-2],[19,10],[11,16]],
   [[0,16],[-11,12],[-22,8],[-23,-9],[-17,-16],[-8,-17],[5,-13],[18,-15],[22,-7],[19,6],[11,11]],
   [[0,14],[-11,18],[-20,11],[-21,2],[-20,-9],[-14,-15],[2,-18],[15,-18],[22,-9],[22,7],[14,11]],
   [[0,15],[-8,14],[-16,8],[-19,-4],[-16,-14],[-9,-18],[-6,-20],[0,-21],[7,-20],[13,-14],[18,-7],[20,1],[16,10],[10,14]],
   [[0,17],[-15,10],[-21,3],[-20,-11],[-11,-17],[0,-17],[14,-16],[22,-9],[21,4],[15,13]],
   [[0,16],[-6,18],[-12,20.6],[-18,17],[-21,9],[-20,-7],[-15,-14],[-6,-18],[4,-14],[16,-16],[21,-5],[18,7],[11,14]],
   [[0,17],[-8,12],[-20,11],[-23,1],[-21,-11],[-14,-17],[0,-14],[12,-18],[20,-12],[23,-3],[19,11],[8,13]],
   [[0,14],[-16,14],[-20,14],[-22,12],[-22,8],[-22,-13],[-22,-16],[-20,-18],[-17,-18],[15,-18],[20,-18],[22,-16],[22,-11],[22,9],[22,12],[20,14],[16,14]]
 ][k];
 // Bend the promenade behind the eaves, clear of both bench bays.
 const px=plaza[0],rear=-20.48;
 const arc=loopKnots.filter(([x,z])=>z>-10||abs(x-px)>7.93);
 const cut=arc.findIndex(([x,z])=>x>px&&z< -5);
 arc.splice(cut,0,[px-5.36,rear+.83],[px,rear],[px+5.36,rear+.83]);
 const sidePavilion=k===3||k===5;
 const loop=road(sidePavilion||k===7?loopKnots:arc,2.19,.068,true);
 const bend=[0,-1,1,-1,1,-1,0,1][k];
 const avenue=road(k===3?[[0,23],[0,15],[2,11],[8,7],[12,2],[12,-3],[10,-4.75],gate]:
   k===5?[[0,23],[0,16],[3.4,11],[10.5,6],[12.48,2],[11,-1.5],plaza]:
   k===7?[[0,23],[0,16],[0,10],[1,7.7],[5.45,7.7],[6.5,6],gate]:
   [[0,23],[0,17],[bend*1.28,12],[cx*.48,8.6],[gate[0],max(gate[2]+1.8,6.2)],gate],3.27,walk);
 const back=road(k===3?[plaza,[-18,-4.75],[-22,-7],[-26.71,-8]]:
   k===5?[gate,[-15,-1.5],[-19,-3],[-26.71,-2.8]]:
   [plaza,[plaza[0],-17],[plaza[0]+bend*1.25,-22]],2.44,.082);
 const branches=[
  [[-21,9],[-13,6],[-6,5],[0,5],[7,5],[14,6],[20,9]],
  [[-21,8],[-16,4],[-13,3],[0,7],[8,8],[19,6]],
  [[-20,11],[-11,10],[-4,8],[3,6],[11,6],[18,8],[22,7]],
  [[-18,-4],[-14,1],[-9,6],[0,9],[9,6],[16,1],[18,-7]],
  [[-21,3],[-15,2],[-8,5],[-3,8],[3,6],[14,3],[21,4]],
  [[4,-14],[14,-11],[15,-6],[12,3],[9,9],[0,14]],
  [[-20,11],[-14,8.3],[-10,8],[-5,6],[0,6],[5,6],[10,8],[14,8.3],[20,11]],
  [[-22,4],[-16,4],[-4,4],[6.5,4],[16,4],[22,4]]
 ];
 road(branches[k],1.62,.073);
 if(k===0||k===6){
    const backEdge=k===6?-15:-13.73;
    for(let dir of [-1,1]){
       const q=[dir*6.5,-19];
       road([q,[dir*12,backEdge-.76],[dir*17,-11],[dir*21,-7]],1.41,.062)
    }
 }
 for(const side of [-1,1]){
   if(k===3&&side<0||k===5&&side<0)continue;
   const q=loop.reduce((a,b)=>b[0]*side>a[0]*side?b:a);
   road([q,[side*25,q[2]+.36],[26.71*side,q[2]+1.38]],2.374,.076)
 }
 // The light bridges are structural arches on two longitudinal girders.
 // The same quads are submitted to the support grid without simplification.
 const bridgePath=[];
 function bridge(t,x=0,y=0){return pt(x,arch(t)+y,bridgeZ(t))}
 const lanes=24,hw=1.545;
 for(let i=0;i<=lanes;i++){
   const t=i/lanes,v=(i+1)/lanes;
   bridgePath.push(bridge(t));
   for(const dir of [-1,1]){
     const side=hw*dir;
     if(i%3===0){
        const a=bridge(t,side),b=bridge(t,side,1.098);
        m.pole(a,b,.071,cedar,ipe,6);fine.pole(bridge(t,side,.98),b,.086,brass,brushed,8);
        if(i%6===0){
          fine.pole(b,bridge(t,side,1.226),.072,light,luminous,8);
          fine.pole(bridge(t,side,1.226),bridge(t,side,1.264),.096,char,brushed,8)
        }
        if(i<lanes){
           const u=(i+3)/lanes;
           m.pole(bridge(t,side,1.02),bridge(u,side,1.02),.053,theme,plain,6);
           for(let h of [.24,.49,.73])fine.pole(bridge(t,side,h),bridge(u,side,h),.015,brass,brushed,5);
           span(a,bridge(u,side),.115,min(arch(t),arch(u))-.077,max(arch(t),arch(u))+1.115)
        }
     }
     if(i<lanes){
        m.face(bridge(t,side),bridge(v,side),bridge(v,side,-.24),bridge(t,side,-.24),theme,plain);
        const a=bridge(t,side*.88,-.166),b=bridge(v,side*.88,-.166);
        fine.pole(a,b,.112,cedar,ipe,6)
     }
   }
   if(i===lanes)continue;
   const a=bridge(t,-hw),b=bridge(t,hw),d=bridge(v,-hw),e=bridge(v,hw);
   piers(a,b,e,d);m.face(a,b,e,d,i%3===0?0xae7046:0xc38d58,ipe);
   m.face(shift(a,a[1]-.225),shift(d,d[1]-.225),shift(e,e[1]-.225),shift(b,b[1]-.225),char,plain);
   far.face(a,b,e,d,0xc48a52,plain);
   for(let u of [t,(t+v)/2])fine.pole(bridge(u,-hw,.004),bridge(u,hw,.004),.009,0x493528,plain,4);
   if(i%4===2){
     for(const x of [-1.31,1.31]){
        const u=bridge(t,x),bottom=shift(u,.029);
        m.pole(bottom,shift(u,u[1]-.159),.104,char,plain,6);
        B(u[0],u[2],.218,.218,0,u[1]-.164,angle)
     }
   }
 }
 // Short piers and infill prevent walking through a sub-headroom opening.
 for(let i=0;i<lanes;i+=2){
   const a=bridge(i/lanes),b=bridge((i+2)/lanes);
   span(a,b,hw*2-.22,0,max(.02,min(a[1],b[1])-.249))
 }
 // Waterfront tea shelter. Each roof has its own geometric family, rather
 // than the same structure with a different rotation. Supports follow eaves.
 const pod=(u,y,v)=>pt(u,y,seatZ+v),roofR=3.82;
 disc(m,pod(0,.092,0),3.57,.128,0xb58254,ipe,36);
 disc(far,pod(0,.116,0),3.57,.11,0xb58254,plain,16);
 for(let i=0;i<7;i++)slab(pod(0,0,0),1.595,6.98,.156,angle+PI*i/7);
 for(let j=-13;j<=13;j++){
   const d=j*.247,w=sqrt(3.54**2-d*d);
   fine.pole(pod(-w,.158,d),pod(w,.158,d),.008,0x5f4128,plain,4)
 }
 function canopy(a,f,dy=0){
   const u=cos(a),v=sin(a);
   const r=roofR*f*[1+.085*cos(6*a),1-.099*cos(8*a),1+.092*sin(4*a),1,
      1-.107*cos(5*a),1+.134*cos(3*a),1-.126*cos(4*a),.887/max(abs(u),abs(v))][k];
   const h=[
     5.31-1.91*f+.66*f*f*f*(.6+.4*cos(6*a)),
     3.62+1.27*f*f+.44*f*cos(4*a),
     4.89-.93*f+.951*f*f*sin(2*a),
     3.71+1.72*sqrt(max(0,1-f*f)),
     5.53-2.02*f+.64*f**3*cos(5*a),
     4.15+.955*f*u+.761*f*f*sin(3*a),
     3.72+1.172*f*f*(1-.815*cos(4*a)),
     3.79+1.413*(1-f)**1.55+.364*f**4*cos(4*a+PI)
   ][k];
   return pod(r*u,h+dy,r*v)
 }
 const ribs=[36,48,40,40,40,36,48,40][k];
 for(let j=0;j<ribs;j++){
   const a=j*TAU/ribs,b=(j+1)*TAU/ribs;
   for(let l=0;l<4;l++){
     const f=l*.25,t=f+.25;
     const q=[canopy(b,t),canopy(a,t),canopy(a,f),canopy(b,f)];
     roofs(...q);
     const tint=(k===1?l===3:k===2?j%10<2:k===4?j%8===4:k===5?j%12<9:k===7?l===1:j%6===0)?
       rgb(linen,.96):theme.clone().multiplyScalar(.83+.066*l);
     m.face(...q,tint,plain);
     const down=q.map(v=>shift(v,v[1]-.156));
     m.face(down[1],down[0],down[3],down[2],l%2?0xbd7f48:0xc68d54,ipe);
     if(j%2===0)fine.pole(canopy(a,f,-.207),canopy(a,t,-.207),.061,cedar,ipe,6);
     if(j%3===0)fine.pole(canopy(a,f,.023),canopy(a,t,.023),.027,brass,brushed,5)
   }
   m.face(canopy(a,1),canopy(b,1),canopy(b,1,-.16),canopy(a,1,-.16),brass,brushed);
   fine.pole(canopy(a,1,-.128),canopy(b,1,-.128),.023,light,luminous,5);
   if(j%2===0){
      const u=a+2*TAU/ribs;
      far.face(canopy(a,1),canopy(u,1),canopy(u,0),canopy(a,0),j%6===0?linen:theme,plain)
   }
 }
 const peak=canopy(0,0);
 disc(m,peak,.232,.37,brass,brushed,10);
 for(let side of [-1,1])for(let sign of [-1,1]){
    const x=2.08*side,z=1.82*sign,a=Math.atan2(z,x);
    const r1=hypot(x,z)/flat(canopy(a,1),plaza);
    const cap=canopy(a,r1,-.077),foot=pod(x,.146,z);
    m.pole(foot,cap,.134,char,plain,8);
    far.pole(foot,cap,.14,char,plain,4);
    disc(fine,pod(x,.324,z),.227,.336,0x8c826e,stone,8);
    disc(fine,pod(x,.513,z),.19,.071,brass,brushed,8);
    for(let dir of [-1,1])fine.pole(shift(foot,cap[1]-.88),canopy(a+.26*dir,.75,-.133),.065,cedar,ipe,6);
    B(foot[0],foot[2],.336,.336,.135,cap[1],angle);
    const lx=1.609*side,lz=1.53*sign;
    fine.pole(pod(lx,2.69,lz),pod(lx,cap[1]-.1,lz),.009,brass,brushed,5);
    disc(fine,pod(lx,2.525,lz),.144,.336,light,luminous,10);
    for(let h of [2.343,2.698])disc(fine,pod(lx,h,lz),.172,.047,cedar,ipe,10)
 }
 // Opposed benches leave an unobstructed corridor toward the bridge.
 for(let side of [-1,1]){
    const x=2.17*side;
    for(let z of [-.873,.873]){
      panel(m,pod(x,.36,z),.452,.421,.101,char);
      panel(fine,pod(x+.215*side,.716,z),.071,.981,.072,char)
    }
    for(let i=-2;i<=2;i++)panel(m,pod(x+i*.112,.594,0),.103,.064,2.394,cedar,ipe);
    for(let h of [.861,.988,1.115])panel(m,pod(x+.273*side,h,0),.063,.105,2.394,0xbc8651,ipe);
    const p=pod(x,0,0);B(p[0],p[2],.644,2.397,.109,1.173,angle)
 }
 // Tea and a tray on a compact side table opposite the original seat.
 // The through line to the bridge and the approach to the seat stay free.
 const teaPoint=pod(1.414,.156,.061);
 PlazaRooms1042.add(ctx,'tea',...teaPoint,angle,{mode:'tea',title:'水亭茶案'});
 // Screen lettering hangs above the aisle.
 const plaque=pod(0,2.816,1.96);
 panel(m,plaque,2.22,.617,.144,brass,brushed);
 for(let u of [-.841,.841])fine.pole(pod(u,3.11,1.96),pod(u,canopy(Math.atan2(1.96,u),.565,-.14)[1],1.96),.026,brass,brushed,6);
 R8.plaque(group,...pod(0,2.816,2.036),title,'市 心 花 园    /    '+String(k+1).padStart(2,'0'),2.13,angle);
 B(plaque[0],plaque[2],2.22,.144,2.5,3.128,angle);
 // The street-facing garden has a different landmark in each district.
 // Installations rest on stone footings, away from the accessible aisle.
 const markers=[];
 if(k===7){
    // Circular moon gate. A lintel collision only above head height; the
    // two embedded piers retain a 3.9 metre clear width at ground level.
    const n=44,center=1.37,z=18.6;
    const Q=(i,r,v)=>[r*cos(i*TAU/n),center+r*sin(i*TAU/n),z+v];
    for(let j=0;j<n;j++){
       const h=Q(j,2.63,0)[1],g=Q(j+1,2.63,0)[1];
       if(max(h,g)<.029)continue;
       const q=(i,r,v)=>{const p=Q(i,r,v);p[1]=max(.026,p[1]);return p};
       for(const dir of [-1,1]){
         const d=dir*.251;
         m.face(q(j,2.69,d),q(j+1,2.69,d),q(j+1,2.45,d),q(j,2.45,d),linen,stone);
         fine.pole(q(j,2.44,d),q(j+1,2.44,d),.024,brass,brushed,6)
       }
       for(const r of [2.445,2.69])m.face(q(j,r,-.25),q(j+1,r,-.25),q(j+1,r,.25),q(j,r,.25),theme,plain);
       const a=q(j,2.57,0),b=q(j+1,2.57,0);
       B((a[0]+b[0])/2,z,abs(a[0]-b[0])+.195,.504,max(.001,min(a[1],b[1])-.11),max(a[1],b[1])+.11)
    }
    for(let dir of [-1,1]){
      const x=dir*2.28;
      panel(m,[x,.271,z],.654,.51,.911,0x8b8477,slate,0);B(x,z,.659,.911,.01,.538);
      for(let j=0;j<7;j++){
        const X=dir*(2.99+.37*j),h=.661+.52*sin(j*.55+.7);
        panel(m,[X,h*.5,z],.123,h,.164,cedar,ipe,0);
        panel(fine,[X,h,z],.127,.066,.178,light,luminous,0)
      }
      B(dir*4.11,z,2.47,.173,.02,1.141);
      far.pole([x,.02,z],[x,2.64,z],.223,linen,plain,4);
      markers.push([x,z,2.3])
    }
 }else{
    const placements=[[[8,13],[-8,13]],[[7,18]],[[7,18]],[[7,18]],[[8,13]],[[7,18]],[[7,18],[-7,18]]];
    for(const [x,z] of placements[k]){
       const dir=Math.sign(x),P=(u,y,v=0)=>[x+dir*u,y,z+v];
       const base=0x857e73;
       disc(m,P(0,.146),1.321,.243,base,slate,20);
       disc(m,P(0,.31),1.106,.104,linen,stone,20);
       disc(fine,P(0,.274),1.185,.037,light,luminous,24);
       B(x,z,2.12,2.12,.006,.358,0,'slab');
       const top=[2.6,4.4,3.73,4.09,3.33,4.06,3.16][k];
       B(x,z,1.655,1.593,.31,top);markers.push([x,z,2.42]);
       far.primitive(cache.leaf,...P(0,top*.49),.87,top*.485,.84,k===2?linen:flower);
       if(k===0){
         // Arching lotus bracts and a frosted globe.
         for(let j=0;j<8;j++)for(let n=0;n<6;n++){
            const rib=(i,d)=>{
              const v=i/6,r=.211+.844*v*v+.224*sin(v*PI);
              return polar(x,z,r,j*PI/4+d*.351*sin(v*PI),.37+2.14*v)
            };
            for(const a of [-1,1])m.face(rib(n,0),rib(n+1,0),rib(n+1,a),rib(n,a),j%2?0xbc8462:theme,brushed);
            fine.pole(rib(n,0),rib(n+1,0),.021,brass,brushed,5)
         }
         fine.primitive(cache.pebble,...P(0,1.977),.561,.561,.561,light,luminous)
       }
       if(k===1){
         // Polished vertical wave staves.
         for(let j=0;j<17;j++){
           const a=j*.3696,h=2.78+1.58*sin(a*2+.46);
           const u=polar(x,z,.697,a,.336),v=polar(x,z,1.13,a+.814,h);
           m.pole(u,v,.124,j%3?theme:brass,brushed,7);
           fine.pole(v,shift(v,h+.135),.104,light,luminous,7)
         }
       }
       if(k===2){
          // A pair of folded white wading birds.
          for(const d of [-1,1]){
            const h=d===1?2.25:1.63,q=(u,y,v)=>P(u-.23*d,h+y,v+.42*d);
            for(let j of [-1,1]){
              const p=q(j*.161,-.09,0);
              m.pole(shift(p,.31),p,.041,brass,brushed,6);
              m.face(q(.45,.03,0),q(-.5,.43,j*.207),q(-.64,.18,0),q(-.091,-.228,0),linen);
              m.face(q(.37,.18,0),q(-.59,.31,.158*j),q(-.64,.91,.693*j),q(-.29,.73,.494*j),linen,plain)
            }
            m.pole(q(.25,.08,0),q(.541,.61,0),.083,linen,plain,7);
            m.pole(q(.541,.61,0),q(.26,1.21,0),.074,linen,plain,7);
            m.primitive(cache.leaf,...q(.2,1.218,0),.199,.129,.123,linen);
            m.pole(q(.157,1.236,0),q(-.424,1.153,0),.042,brass,brushed,5)
          }
       }
       if(k===3){
          // Elliptic armillary rings set at three inclinations.
          disc(m,P(0,.621),.37,.61,brass,brushed,12);
          for(let j=0;j<3;j++){
            const q=i=>P(1.46*cos(TAU*i/24)*cos(j*PI/3),2.264+1.46*sin(TAU*i/24),1.46*cos(TAU*i/24)*sin(j*PI/3));
            for(let i=0;i<24;i++)m.pole(q(i),q(i+1),.057,j===1?theme:brass,brushed,5)
          }
          m.primitive(cache.pebble,...P(0,2.264),.421,.421,.421,light,luminous)
       }
       if(k===4){
          for(let j=0;j<5;j++){
             const r=1-j*.114,p=P(.12*sin(j*3),.714+j*.62,0);
             m.primitive(cache.pebble,...p,r,.41,r*.861,j%2?0x7b8271:0x9a9786,slate,[.088,j*.774,.114]);
             disc(fine,shift(p,p[1]+.27),.37,.112,brass,brushed,8)
          }
       }
       if(k===5){
          for(let j=0;j<4;j++){
             const a=j*PI*.5;
             const q=(u,v)=>polar(x,z,.147+1.29*u*(1-v),a+.65*v+.32*u,.367+3.75*v);
             for(let i=0;i<6;i++)for(let n=0;n<3;n++){
               const t=n/3,d=(n+1)/3;
               m.face(q(t,i/6),q(d,i/6),q(d,(i+1)/6),q(t,(i+1)/6),j%2?linen:theme,plain)
             }
             m.pole(q(0,0),q(0,1),.044,brass,brushed,6)
          }
       }
       if(k===6){
          m.pole(P(0,.352),P(0,2.61),.086,brass,brushed,7);
          for(const d of [-1,1])for(const h of [-1,1]){
             const q=t=>P(d*(.659+.59*cos(t))*(h===1?1:.807),1.71+h*(.536+.611*sin(t)+.182*cos(t)),.501*cos(t));
             for(let j=0;j<14;j++){
               const a=q(j*TAU/14),b=q((j+1)*TAU/14),center=P(.557*d,1.71+h*.551);
               m.face(a,b,center,center,j%5===0?brass:h===1?0xc95e76:0xdf9c67,brushed);
               fine.pole(a,b,.03,brass,brushed,5)
             }
          }
       }
    }
 }

 // The front parterres express the same geometry as the roofs from above.
 const gardens=[
  [[-12,9,6,2.4,.35,5],[12,10,6,2.56,-.25,5]],
  [[-14,14,5.1,1.69,-.08,2],[12,8.13,6.1,1.66,-.22,2],[10,16,5.6,1.49,-.22,2]],
  [[-11,8,5.89,2.13,.21,3],[14,16.2,5.4,2.66,.19,3]],
  [[-11,11,2.68,2.68,0,0],[19,13,3.16,3.16,0,0],[-21,13,3.16,3.16,0,0]],
  [[-8,7.7,6,1.45,-.43,2],[15,7.8,4.18,2.1,.55,0],[11,17,5,1.25,.16,2]],
  [[9.4,15.67,5.4,2.22,.16,3],[16.4,7.73,2.76,1.97,-.11,3]],
  [[-10,10.1,4.6,1.83,.15,4],[10,10.1,4.6,1.83,-.15,4],[-11,17.1,3.78,1.61,-.15,4],[11,17.1,3.78,1.61,.15,4]],
  [[-12,10,6,1.76,0,8],[14,10,4.7,1.76,0,8],[-12,18,6,1.435,0,8],[14,18,4.7,1.435,0,8]]
 ][k];
 function clearance(x,z){
   let v=min(27-abs(x),22-abs(z));
   for(const [u,w,r] of markers)v=min(v,hypot(x-u,z-w)-r);
   for(const {center,w} of routes)for(const p of center)v=min(v,hypot(x-p[0],z-p[2])-w*.5);
   v=min(v,hypot(x-plaza[0],z-plaza[2])-3.99);
   if(z>6)v=min(v,abs(x)-1.56);
   for(const p of shore)v=min(v,hypot(x-p[0],z-p[2])-.52);
   let [u,q]=local([x,0,z]);if(u>start&&u<end&&q>coast(u,1)&&q<coast(u,2))return -2;
   return v
 }
 function flowerStem(x,y,z,size,flowerColor){
   const a=rnd()*TAU,top=[x+size*.135*cos(a),y+size,z+size*.135*sin(a)];
   fine.pole([x,y,z],top,.012,0x63813b,plain,3);
   for(let j=0;j<5;j++){
     const t=a+j*TAU/5,r=size*.237,h=size*.102;
     const tip=(k,l,v)=>[top[0]+k*cos(t)+l*sin(t),top[1]+v,top[2]+k*sin(t)-l*cos(t)];
     fine.face(top,tip(.72*r,-.54*r,h),tip(r,0,h*.84),tip(.72*r,.54*r,h),flowerColor);
     const q=line([x,y,z],top,.29+.074*j),v=polar(q[0],q[2],size*.47,t,q[1]+size*.213);
     fine.face(q,polar(x,z,size*.31,t-.37,v[1]),v,polar(x,z,size*.31,t+.37,v[1]),j%2?0x537035:0x85a245)
   }
   fine.primitive(cache.leaf,...shift(top,top[1]+.026),.039,.039,.039,0xffc951)
 }
 for(const [x,z,a,b,yaw,shape] of gardens){
   const N=32;
   const point=(t,r,y)=>{
     const scale=shape===8?.96/max(.001,abs(cos(t)),abs(sin(t))):shape?1+.144*sin(shape*t):1;
     const u=r*a*cos(t)*scale,v=r*b*sin(t)*scale;
     return [x+u*cos(yaw)+v*sin(yaw),y,z-u*sin(yaw)+v*cos(yaw)]
   };

   for(let i=0;i<N;i++){
     const t=i*TAU/N,q=(i+1)*TAU/N,h=.061;
     fine.face(point(t,1,h),point(q,1,h),point(q,.7,h),point(t,.7,h),i%4?0x64773c:0x93a449,plain);
     fine.face(point(t,.967,h+.001),point(q,.967,h+.001),point(q,.899,h+.001),point(t,.899,h+.001),flower,plain);
     if(i%4===0)far.face(point(t,1,.128),point(t+TAU/8,1,.128),point(t+TAU/8,.61,.128),point(t,.61,.128),flower);
     const p=point(t,.834,.114);
     if(clearance(p[0],p[2])<.185)continue;
     fine.primitive(cache.leaf,...p,.34,.188,.38,i%3===0?0x85993f:0x577337);
     for(let j=0;j<2;j++){
       const q=point(t+j*.069,.701+.245*rnd(),base);
       flowerStem(...q,.31+.32*rnd(),i%5===1?0xffefbe:flower)
     }
   }
 }
 // Alternating broadleaf crowns. Instanced midrib sprays reuse the real
 // island cutout atlas. Trunks and wind-shaped main forks are always present.
 const species=[0,2,3,0,2,3,0,2][k],tree=Canopy10.bodies[species];
 const meadow=[0x4f7938,0x527d45,0x6b893d,0x4b7651,0x7e8733,0x457540,0x508838,0x63793b];
 const limit=[14,15,13,14,15,14,13,15][k];
 // The shared woodland template carries a deep collar on mountain slopes.
 // Clip a local copy once per species at the flat park plinth.
 const stems=Oasis10.stems||(Oasis10.stems=[]);
 if(!stems[species]){
    const g=tree.timber.clone(),p=g.attributes.position;
    for(let j=0;j<p.count;j++)p.setY(j,max(0,p.getY(j)));
    stems[species]=g
 }
 const trees=new T.InstancedMesh(tree.mid,Canopy10.leaf,limit);
 trees.name='花园 · 透光树冠';trees.castShadow=trees.receiveShadow=true;
 const treeAt=(x,z,h)=>{
    if(clearance(x,z)<.908||trunks.some(q=>hypot(q[0]-x,q[1]-z)<4.57))return;
    if(hypot(x-plaza[0],z-plaza[2])<6.42||abs(x)<2.12&&z>4)return;
    const yaw=rnd()*TAU,w=min(h*(.768+.141*rnd()),1.46*(27.7-abs(x)),1.46*(22.82-abs(z)));
    if(w<4.44)return;
    const baseY=base-.033,axis=new T.Matrix4().makeRotationY(yaw).scale(new V(w,h,w)).setPosition(x,baseY,z);
    const idx=trunks.length,shade=rgb(meadow[k],.74+.446*rnd());
    trees.setMatrixAt(idx,axis);trees.setColorAt(idx,shade.clone().lerp(rgb(0xb7cc86),.46));
    m.primitive(stems[species],x,baseY,z,w,h,w,0x71503a,ipe,rot(yaw));
    B(x,z,w*.068,w*.07,0,h*.59,yaw);
    const crown=.71;
    for(let i=0;i<7;i++){
      const q=tree.tips[Math.floor((i+.5)/7*tree.tips.length)].p.clone().applyMatrix4(axis);
      const r=.118+.049*rnd();
      m.primitive(cache.leaf,q.x,q.y,q.z,w*r*1.25,h*r*.87,w*r,shade.clone().multiplyScalar(.71+.052*i),plain,[.18*cos(i),i*1.93,.19*sin(i)]);
      if(i%3===0)far.primitive(cache.leaf,q.x,q.y,q.z,w*.253,h*.179,w*.266,shade,plain,[0,i,0])
    }
    far.pole([x,base,z],[x,h*crown,z],w*.029,0x69523b,plain,4);
    for(let j=0;j<5;j++){
       const a=j*TAU/5+idx;
       fine.pole([x,.449,z],polar(x,z,.391+rnd()*.37,a,.042),.063,0x654531,ipe,5)
    }
    trunks.push([x,z,h,w])
 };
 for(const dx of [-1,1])for(const dz of [-1,1])treeAt(22.54*dx,17.704*dz,8.26+rnd()*1.22);
 for(let j=0;j<250&&trunks.length<limit;j++){
   const a=TAU*(j*.38196601125+k*.129),r=.74+.26*rnd();
   const x=cos(a)*24*r,z=sin(a)*18.93*r;
   treeAt(x,z,7.81+3.28*rnd())
 }
 trees.count=trunks.length;
 if(trees.count){trees.computeBoundingSphere();group.add(trees)}
 // Curved timber seats on the shaded side of the promenade, set by the
 // nearest bend of the actual path. The openings stay on the sunny side.
 const shadeSeats=[];
 for(const [x,z] of trunks.slice(4)){
   if(shadeSeats.length>=2)break;
   const distance=p=>hypot(p[0]-x,p[2]-z);
   const q=loop.reduce((a,b)=>distance(a)<distance(b)?a:b);
   if(distance(q)<3.21||distance(q)>6.71)continue;
   const yaw=Math.atan2(q[2]-z,q[0]-x),post=(t,r,y)=>polar(x,z,r,yaw+t*.89,y);
   if([-1,-.5,0,.5,1].some(t=>{const p=post(t,1.46,0);return clearance(p[0],p[2])<.37}))continue;
   for(let j=0;j<12;j++){
      const a=j/6-1,b=(j+1)/6-1;
      for(let i=0;i<4;i++){
        const r=1+i*.134;
        fine.face(post(a,r,.503),post(a,r+.127,.503),post(b,r+.127,.503),post(b,r,.503),i%2?0xb9875a:0x996239,ipe)
      }
      m.face(post(a,.981,.48),post(a,1.54,.48),post(b,1.54,.48),post(b,.981,.48),cedar,ipe);
      m.face(post(a,1.539,.405),post(a,1.539,.497),post(b,1.539,.497),post(b,1.539,.405),cedar,ipe);
      if(j%3===0){
         const p=post(a,1.26,.249);
         panel(m,p,.481,.388,.109,char,plain,-yaw-a*.89);
         span(post(a,1.254,0),post(a+.5,1.254,0),.594,base,.511)
      }
   }
   panel(m,post(1,1.26,.249),.481,.388,.109,char,plain,-yaw-.89);
   shadeSeats.push([x,z])
 }
 // Cattails, bronze sedges and submerged pebbles placed on the actual lip.
 // Draw the clumps together with fine geometry; no per-reed objects.
 for(let j=2;j<shore.length;j+=3){
   const p=shore[j],[u,v]=local(p);
   if(abs(u)<2.43||rnd()<.22)continue;
   const q=shift(rockLip[j][1],base),du=q[0]-p[0],dv=q[2]-p[2];
   const x=q[0]+du*1.55,z=q[2]+dv*1.55;
   if(clearance(x,z)<.234)continue;
   const high=.45+rnd()*.49;
   for(let i=0;i<13;i++){
      const a=rnd()*TAU,d=.181+.31*rnd(),h=high*(.44+.67*rnd());
      const foot=polar(x,z,rnd()*.214,a,base),blade=(r,u,v)=>polar(foot[0],foot[2],d*r,a+u,base+h*v);
      const t=blade(.56,.124,.74),r=blade(.56,-.124,.74),tip=blade(1,0,.971);
      fine.face(foot,t,tip,r,i%2?0x879c44:0x738c39);
      if(i%5===0){
        const head=blade(.31,0,1.219);
        fine.pole(foot,head,.009,0x8e9a55,plain,3);
        fine.pole(head,blade(.336,0,1.41),.023,0x985637,plain,5)
      }
   }
   if(j%2)fine.primitive(cache.pebble,x+.22,.138,z,.406,.292,.338,0xa9a48b,slate,[.11,j,.31])
 }

 // Fractured stones and marginal reeds sit in a quiet cove opposite the
 // bridge. Keep their toe clear of the action cameras and swimming fish.
 const rockU=jetU*.78;
 const fallsV=coast(rockU,1)+1.73;
 if(k===4){
   for(let level=0;level<2;level++){
      const h=level?1.194:2.116,z=fallsV+(level?.835:0);
      const p=pt(rockU,h-.156,z-.463);
      panel(m,p,1.51,.311,1.02,0x686856,slate);
      B(p[0],p[2],1.51,1.02,0,h,angle);
      panel(m,pt(rockU,h+.014,z-.354),1.27,.024,.814,0x85bfb5,brushed);
      for(let dir of [-1,1]){
         const x=rockU+dir*.774;
         m.primitive(cache.pebble,...pt(x,h*.47,z-.324),.355,h*.641,.747,0x8a8e71,slate,[.078,angle,.147])
      }
   }
 }
 for(let i=0;i<13;i++){
    const a=i*2.399,r=.54*sqrt(i),u=rockU+r*cos(a),v=coast(u,1)+.67+r*.271*sin(a);
    const scale=(1.04-.049*i)*(k===4?1.27:.92);
    const p=pt(u,base,v),h=scale*(1.47+.56*rnd())*(k===4&&abs(u-rockU)<1?.52:1),yaw=.7*i;
    m.primitive(cache.pebble,...shift(p,.07+h*.37),scale,h*.71,scale*.735,0x888778,slate,[.13,yaw,.24]);
    B(p[0],p[2],scale*1.45,scale*1.1,0,h*.987,yaw);
    if(i%4===0)far.primitive(cache.leaf,...shift(p,.29+h*.31),scale,h*.47,scale*.935,0x827b67,plain);
    for(let i=0;i<10;i++){
       const q=polar(p[0],p[2],scale*.87,TAU*i/10,base);
       for(let j=0;j<4;j++){
         const t=j*1.576+i,r=.207+.25*rnd(),h=.38+.494*rnd();
         fine.face(q,polar(q[0],q[2],r*.58,t-.25,h*.65),polar(q[0],q[2],r,t,h),polar(q[0],q[2],r*.58,t+.25,h*.65),j%2?0x789242:0x99af51)
       }
    }
 }
 for(let i=0;i<23;i++){
    const u=koiU+cos(i*2.39)*(.75+1.38*rnd()),v=coast(u,2)-.71-rnd()*1.02,p=pt(u,water+.011+i*.00082,v);
    const size=.155+.181*rnd(),a=i*2.56;
    for(let j=0;j<8;j++){
       const side=(t,h)=>polar(p[0],p[2],size,a+t*.721,p[1]+h);
       fine.face(p,side(j,.009),side(j+1,.017),p,i%2?0x628247:0x7d9943)
    }
    if(i%3===2)for(let j=0;j<9;j++){
      const q=a+TAU*j/9,g=(t,r,h)=>polar(p[0],p[2],r,q+t,p[1]+h);
      fine.face(p,g(-.44,.084,.038),g(0,.139,.11),g(.44,.084,.038),j%3?0xffadc2:0xffe7d4)
    }
 }
 // Small recessed lamps at turns. The walk itself stays clear.
 for(let i=2;i<loop.length-2;i+=9){
    const p=loop[i],q=loop[i+1],l=flat(p,q),x=p[0]+(p[2]-q[2])*1.39/l,z=p[2]+(q[0]-p[0])*1.39/l;
    if(abs(x)<3||hypot(x-plaza[0],z-plaza[2])<4.99||clearance(x,z)<.158||trunks.some(t=>hypot(t[0]-x,t[1]-z)<.99))continue;
    disc(m,[x,.452,z],.088,.836,char,plain,6);disc(m,[x,.792,z],.096,.132,light,luminous,6);
    disc(fine,[x,.892,z],.123,.052,brass,brushed,8);
    B(x,z,.186,.186,0,.901)
 }
 // Bronze fountain with overlapping blades. Stone margins under the jets
 // form a submerged shelf. A pair of controls live on the bridge itself.
 const fountain=pt(jetU,0,jetV);
 disc(m,shift(fountain,.205),1.23,.31,0x9c9985,slate,28);
 disc(m,shift(fountain,.384),1.09,.051,brass,brushed,28);
 disc(m,shift(fountain,.444),.825,.086,theme,plain,24);
 B(fountain[0],fountain[2],1.999,1.958,0,1.59,angle);
 for(let i=0;i<folds;i++){
    const phi=i*TAU/folds,ht=1.01+.41*sin(phi*2+k);
    const leaf=(t,j)=>{
       const u=t*1.31,rad=.23+.53*t+.055*j,off=sin(PI*t)*.689*PI/folds;
       return polar(fountain[0],fountain[2],rad,phi+u+j*off,.45+ht*t)
    };
    for(let j=0;j<5;j++){
       const a=j*.2,b=a+.2;
       for(const dir of [-1,1])m.face(leaf(a,0),leaf(b,0),leaf(b,dir),leaf(a,dir),dir>0?brass:theme,brushed)
    }
    fine.pole(leaf(.9,0),leaf(1,0),.028,light,luminous,5)
 }
 disc(m,shift(fountain,.8),.169,.83,char,brushed,14);
 for(const [t,sign] of [[.358,jetSide],[.659,-jetSide]]){
    const x=sign*1.43;
    panel(fine,bridge(t,x,1.124),.293,.221,.61,char,plain);
    panel(fine,bridge(t,x,1.231),.307,.043,.632,brass,brushed);
    for(let j=-1;j<=1;j++)disc(fine,bridge(t+.014*j,x,1.272),.049,.049,[0x76dee0,0xffd996,0xf99784][j+1],luminous,8);
    const p=bridge(t,x);B(p[0],p[2],.308,.627,p[1]+.918,p[1]+1.312,angle)
 }
 // Two dynamic batches per garden. Both update only via the host's
 // proximity scheduler. The time parameter is shared with the island.
 const arcCount=8,steps=13,shoal=7;
 function batch(n,label,mat){
    const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(n*9),3),t=new T.BufferAttribute(new Float32Array(n*9),3);
    p.setUsage(T.DynamicDrawUsage);t.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('color',t);
    g.boundingSphere=new T.Sphere(new V(cx,2,cz),24);
    const obj=new T.Mesh(g,mat);obj.name=label;group.add(obj);
    let id=0;
    function tri(a,b,c,col){
       for(const v of [a,b,c]){p.setXYZ(id,...v);t.setXYZ(id,col.r,col.g,col.b);id++}
    }
    function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
    function seal(){
       g.setDrawRange(0,id);p.needsUpdate=t.needsUpdate=true;
       if(!mat.isMeshBasicMaterial)g.computeVertexNormals();
       id=0
    }
    return {tri,quad,seal}
 }
 const mist=batch(980,'折光喷泉 · 水珠',luminous),fish=batch(900,'小池 · 锦鲤',plain);
 const palettes=[[0x87d8f9,0xf2fffe],[0xfaac7a,0xffe9b9],[0xc3acfb,0x8df4d9]];
 const glitter=rgb(0xc9edf3),foam=rgb(0xfafff9),ripple=rgb(0x9dc7c9,.76);
 let pattern=k%3,ink=(k+1)%3,feed=-1e5,seconds=0,lure=0;
 function ring(p,r,col,count=11){
    let a,b;
    for(let j=0;j<=count;j++){
      const phi=TAU*j/count,q=polar(p[0],p[2],r,phi,p[1]),v=polar(p[0],p[2],r+.017,phi,p[1]);
      if(j)mist.quad(a,b,v,q,col);
      a=q;b=v
    }
 }
 function fountainAt(t){
   const [shade,lit]=palettes[ink].map(v=>rgb(v,.85)),a=fountain[0],b=fountain[2];
   const flow=pattern===0?1:pattern===1?.66:1.31;
   for(let i=0;i<arcCount;i++){
      const phi=i*TAU/arcCount,turn=pattern===1?.92:pattern===2?.39*sin(2*t):.22;
      const x=a+.89*cos(phi),z=b+.89*sin(phi),r=1.54+.28*sin(2.04*t+i*1.75);
      const dx=cos(phi+turn),dz=sin(phi+turn),h=flow*(1.07+.27*sin(t*2.66+2*i));
      const p=(q,w)=>[x+q*r*dx-w*dz,L(.435,.271,q)+4*h*q*(1-q),z+q*r*dz+w*dx];
      let A=p(0,-.043),B=p(0,.043);
      for(let j=1;j<=steps;j++){
         const q=j/steps,w=.047-.021*q,u=p(q,-w),v=p(q,w);
         mist.quad(A,B,v,u,j%5===0?lit:shade);
         const l=shift(line(u,v,.5),v[1]+.04);
         mist.tri(u,v,l,lit);
         A=u;B=v
      }
      for(let j=0;j<7;j++){
         const q=(t*.92+i*.187+j*.137)%1,x=p(q,.062*sin(j+i)*q),a=p(q+.016,.052*q);
         mist.tri(x,a,shift(x,x[1]+.066),j%2?foam:lit)
      }
      ring(p(1,0),.102+.332*((t*.88+i*.331)%1),ripple)
   }
   if(k===4)for(let level=0;level<2;level++){
      const h=level?1.194:2.116,dh=level?.929:.897,v=fallsV+(level?.835:0);
      const p=(u,q)=>pt(rockU+u*(1+.14*q),h+.04-dh*q*q,v+q*.637+.024*sin(13*u+q*7-4*t));
      for(let strip=0;strip<4;strip++)for(let j=0;j<8;j++){
         const u=(strip-1.5)*.226,a=j/8,b=a+.125;
         mist.quad(p(u-.102,a),p(u+.102,a),p(u+.102,b),p(u-.102,b),(strip+j+Math.floor(6*t))%6?glitter:foam)
      }
      if(level)ring(p(0,1),.362+.271*((.98*t)%1),ripple)
   }
   for(let j=0;j<5;j++){
      const h=2.8+flow*(1.02+.57*cos(2.69*t+j*.59)),p=polar(a,b,.092,j*1.26,1.04),q=polar(a,b,.151,j*1.26,h);
      mist.quad(p,[p[0]+.073,p[1],p[2]+.033],q,[q[0]-.046,h,q[2]-.01],j%2?lit:shade);
      for(let i=0;i<13;i++){
        const u=(i/13+t*.87+j*.162)%1,r=.67*u+.15,k=i*13.12+j,y=h-(h-.28)*u*u;
        const v=polar(a,b,r,k,y);
        mist.tri(v,shift(v,y-.04-.19*u),polar(a,b,r+.042,k+.038,y-.061),i%2?lit:glitter)
      }
   }
 }
 const red=rgb(0xf56420),gold=rgb(0xffb929),white=rgb(0xfff1d8),black=rgb(0x342834),fin=rgb(0xec9759);
 function swim(t){
   const age=t-feed,approach=max(0,min(1,age*.718,(8-age)*.424)),foodU=koiU+.89*lure;
   for(let i=0;i<shoal;i++){
     const a=.587*t+i*TAU/shoal,r=.59+.063*i;
     const u=L(koiU+1.42*cos(a)+.39*sin(i+t*.228),foodU+r*cos(a),approach);
     const v=L(mid(u)+.89*sin(a)+.31*cos(t*.24+i),koiV+.62*r*sin(a),approach);
     const yaw=a+PI/2+approach*1.027;
     const p=(d,h,w)=>pt(u+cos(yaw)*d-sin(yaw)*w,.155+h+.024*approach,v+sin(yaw)*d+cos(yaw)*w);
     let prev;
     for(let j=0;j<=6;j++){
       const d=.35-j*.11,width=[.012,.088,.11,.092,.061,.032,.015][j];
       const sway=sin(6*t+.82*j+i)*.094*(j/6)**2;
       const row=[p(d,width*.62,sway),p(d,0,sway+width),p(d,-.054,sway),p(d,0,sway-width)];
       if(j)for(let side=0;side<4;side++){
          const f=(side+1)%4;
          fish.quad(prev[side],row[side],row[f],prev[f],j===3||j===4&&i%2?white:i%3===0?gold:red)
       }
       prev=row
     }
     for(const side of [-1,1]){
       const flap=sin(6*t+i+5);
       fish.tri(prev[1],p(-.442,.013,.12*side+.12*flap),prev[3],fin);
       fish.tri(p(.109,0,.068*side),p(-.094,-.01,.172*side),p(-.053,.02,.038*side),fin);
       fish.tri(p(.235,.043,.067*side),p(.209,.044,.078*side),p(.231,.054,.049*side),black)
     }
   }
   if(age>=0&&age<6){
     for(let j=0;j<11;j++){
       const u=j*2.393,a=pt(foodU+.442*cos(u),.257,koiV+.361*sin(u));
       if(age<2+j*.28)fish.tri(a,[a[0]+.049,.276,a[2]],[a[0],.268,a[2]+.071],gold)
     }
     for(let j=0;j<2;j++)ring(pt(foodU,.27,koiV),.12+.83*((age*.584+.5*j)%1),ripple,18)
   }
 }
 function refresh(t){seconds=t;fountainAt(t);swim(t);fish.seal();mist.seal()}
 refresh(0);ctx.tick(t=>refresh(t));
 const photo=what=>Trips.snapshot(ctx.name+' · '+what);
 const close=['KeyQ','回到步道',()=>Trips.leave()];
 function look(a,b,session,fov){
   const dx=b[0]-a[0],dz=b[2]-a[2],h=b[1]-a[1];
   const yaw=Math.atan2(dz,dx)+session.pan,pitch=Math.atan2(h,hypot(dx,dz))+session.tilt;
   const q=[a[0]+cos(yaw)*cos(pitch),a[1]+sin(pitch),a[2]+sin(yaw)*cos(pitch)];
   Trips.gaze(W(a),W(q),fov)
 }
 const entry=[[0,0,23],...avenue.slice(1)];
 const toBridge=t=>k===5?[...entry,...bridgePath.slice(Math.ceil(t*lanes)).reverse()]:[...entry,...bridgePath.slice(1,1+Math.floor(t*lanes))];
 const lobby=k===5?entry:[...entry,...bridgePath.slice(1)];
 role(bridge(.358,jetSide*.701),1.48,'操控喷泉',()=>{
    const styles=['低弧花冠','倾斜旋流','交错高喷'],tones=['晴蓝','琥珀','薄荷紫'];
    const session={kind:'oasisJet',title:title+' · 喷泉台',
      buttons:[['KeyE','换水形',()=>{pattern=(pattern+1)%3;refresh(seconds)},'main'],
        ['KeyC','换灯色',()=>{ink=(ink+1)%3;refresh(seconds)}],['Space','拍照',()=>photo(styles[pattern])],close.slice()],
      tick(){Trips.status(styles[pattern]+'　·　'+tones[ink],'调好水形和灯光，再按空格拍照。')},
      lens(){look(bridge(.358,jetSide*.65,1.58),shift(fountain,1.76),this,55)}
    };Trips.begin(session)
 },[...toBridge(.358),bridge(.358,jetSide*.701)]);
 role(bridge(.659,-jetSide*.706),1.41,'投喂锦鲤',()=>{
   let hit=0;
   const session={kind:'oasisKoi',title:title+' · 浅池',
     buttons:[['KeyA','左侧',()=>lure=-1],['KeyD','右侧',()=>lure=1],
       ['KeyE','撒鱼食',()=>{if(seconds-feed>2.21){feed=seconds;hit++;refresh(seconds)}},'main'],
       ['Space','拍照',()=>photo('鱼聚浅池')],close.slice()],
     tick(){Trips.status((lure===0?'池心':lure<0?'左侧':'右侧')+'　·　'+(seconds-feed<2.21?'鱼儿游过来了':'可投喂')+'　'+hit+' 次','选择投喂落点，再按 E。')},
     lens(){look(pt(koiU*.53,4.929,koiV+3.4),pt(koiU,.17,koiV),this,42)}
   };Trips.begin(session)
 },[...toBridge(.659),bridge(.659,-jetSide*.706)]);
 role(pod(-1.27,.156,0),1.52,'水亭小憩',()=>{
   let index=0;
   const targets=[bridge(.34,.13,.67),shift(fountain,1.93),pt(koiU,.42,koiV)];
   Trips.begin({kind:'oasisSeat',title:title+' · 水亭',
     buttons:[['KeyC','转向',session=>{index=(index+1)%3;session.pan=session.tilt=0}],
        ['KeyE','留影',()=>photo('午后水亭'),'main'],close.slice()],
     tick(){Trips.status(['桥上风光','喷泉花冠','池畔小景'][index],'拖动环顾，按 C 切换视线。')},
     lens(){look(pod(-2.14,1.39,0),targets[index],this,68)}})
 },[...lobby,plaza,pod(-1.27,.156,0)]);
 return {title,entry:[0,0,23],walks:routes,bridge:bridgePath,plaza,actions:surveys,trees:trunks,shadeSeats,shore,gate,jet:fountain,koi:pt(koiU,water,koiV)}
}
