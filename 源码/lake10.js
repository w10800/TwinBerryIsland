// 星湾湖 · 汐花艺廊  |  geometry is in metres, origin at the gallery lift court.
// The twelve floor plates, guardrails and their colliders share the same profiles.
// No world material, clock, map or camera methods are overridden.
const Lake10=(()=>{
 const {group,model,plain,brushed,luminous,oak,ipe,wool,travertine,hash,lerp,smooth,phong}=R8;
 const X=842,Z=-840,H=1.82,root=group('星湾湖 · 汐花艺廊',R8.root,X,0,Z);
 const floors=Array.from({length:12},(_,k)=>k?H+6.48+(k-1)*4.12:H);
 const names=['汐花迎宾厅','云絮','芦汀','风帆','远山','石隙','初潮','晚霞','雨眠','蓝夜','月升','湖上茶席'];
 const palette=[0xb4764e,0x7e9bb4,0x647859,0xdab579,0x516668,0x796761,0x4399a0,0xc96c4c,0x797e92,0x345770,0xad8d4c,0xb67254];
 const bronze=0x826748,gilt=0xc6a77c,trim=0x3d4140,linen=0xe8deca,bone=0xf0e9da,leaf=0x567042,light=0xffe4b3;
 const deck=group('围台与玻璃幕墙',root),join=group('格栅 · 滴水 · 幕墙收边',root),near=group('大堂与水院',root);
 const proxy=group('远景 · 五瓣退台',root),shell=model(deck),detail=model(join),far=model(proxy,false),hall=model(near);
 const lod=(g,x,y,z,r,lo=0)=>R8.visibility(g,X+x,y,Z+z,r,lo);
 lod(deck,0,26,0,390);lod(join,0,26,0,162);lod(near,0,4,0,43);lod(proxy,0,26,0,1500,390);
 const wall=(x,z,w,d,b,t,a=0,k='lake10')=>block(X+x,Z+z,w,d,a/rad,b,t,k);
 const slab=(x,z,w,d,t,h=.25,a=0)=>wall(x,z,w,d,t-h,t,a,'slab');
 function edge(a,b,w,lo,hi,kind='lakeGlass'){
   const dx=b[0]-a[0],dz=b[1]-a[1];
   wall((a[0]+b[0])*.5,(a[1]+b[1])*.5,w,hypot(dx,dz)+.021,lo,hi,Math.atan2(dx,dz),kind)
 }
 const xyz=([x,z],y)=>[x,y,z],cp=(a,b,f)=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f)];
 const line=(m,a,b,lo,hi,c,t=plain)=>m.face(xyz(a,lo),xyz(a,hi),xyz(b,hi),xyz(b,lo),c,t);
 function trimLine(m,a,b,y,h,d,c,t=brushed){
  m.panel((a[0]+b[0])/2,y,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])+.01,h,d,c,t,0,[0,Math.atan2(a[1]-b[1],b[0]-a[0]),0])
 }
 function loop(n,fn){return Array.from({length:n},(_,i)=>fn(i*TAU/n,i))}
 function each(ps,fn){for(let i=0;i<ps.length;i++)fn(ps[i],ps[(i+1)%ps.length],i)}
 const stretch=([x,z],d)=>{let l=hypot(x,z);return [x*(1+d/l),z*(1+d/l)]};
 const glass=phong('青灰夹绢玻璃',0xffffff,113,0x8dabb4,{transparent:true,depthWrite:false,vertexColors:true});
 glass.forceSinglePass=true;glass.userData.islandLight=true;
 glass.customProgramCacheKey=()=>'lake10:silk';
 glass.onBeforeCompile=sh=>{
   sh.uniforms.lakeDusk=nightMix;
   sh.fragmentShader='uniform float lakeDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 ray10=normalize(vViewPosition);
     float f10=pow(1.-abs(dot(normal,ray10)),2.6);
     vec3 a10=inverseTransformDirection(reflect(-ray10,normal),viewMatrix);
     float sky10=smoothstep(-.08,.35,a10.y);
     vec3 r10=mix(vec3(.035,.1,.115),vec3(.48,.75,.88),sky10)*(1.-lakeDusk*.78);
     outgoingLight=mix(outgoingLight*.43,r10,.51+f10*.43);
     diffuseColor.a=.245+.43*f10;
     #include <opaque_fragment>`)
 };
 // Travertine joints, pools of tungsten light and thin aggregate visible at eye level.
 const tile=R8.finish('星湾云贝石',islandTextures.stone,[.222,.29,.202],3.22,.043,39,0x333333,.87);
 const old=tile.onBeforeCompile;
 tile.onBeforeCompile=sh=>{
   old(sh);sh.uniforms.lakeNight=nightMix;
   sh.fragmentShader='uniform float lakeNight;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 q10=millP.xz/vec2(1.72,.86);
     q10.x+=.5*mod(floor(q10.y),2.);
     vec2 j10=abs(fract(q10-.5)-.5);
     float seam10=1.-smoothstep(.001,.004+min(.024,fwidth(q10.x)),min(j10.x,j10.y));
     float vein10=.966+.052*fract(44.33*fract(dot(floor(q10),vec2(.471,.331))));
     float ground10=abs(normalize(millN).y);
     vec2 c10=millP.xz;
     float path10=exp(-.32*abs(length(c10*vec2(.8,1.))-6.5))+.82*exp(-.58*abs(c10.x));
     outgoingLight+=diffuseColor.rgb*vec3(.77,.438,.202)*lakeNight*(.18+path10*.72);
     outgoingLight*=mix(1.,vein10*(1.-seam10*.27*(1.-smoothstep(.01,.078,fwidth(q10.y)))),ground10);
     #include <opaque_fragment>`)
 };
 const inner=phong('柔光绢帘',0xffffff,14,0x191919,{vertexColors:true});
 const fire=phong('黄铜灯槽',0xffffff,72,0x817867,{vertexColors:true});
 detailCallbacks.push(()=>{
   inner.emissive.setRGB(.52,.276,.105).multiplyScalar(nightMix.value);
   fire.emissive.setRGB(1.38,.771,.24).multiplyScalar(.22+nightMix.value)
 });
 // Convex or gently lobed slabs. A fan is valid because the centre sees every edge.
 function plate(m,p,y,h,top,band,underside,mat=tile,side=travertine,base=oak,cx=0,cz=0){
   each(p,(a,b)=>{
    const c=[cx,y,cz],u=[cx,y-h,cz];
    m.face(c,xyz(b,y),xyz(a,y),c,top,mat);
    m.face(u,xyz(a,y-h),xyz(b,y-h),u,underside,base);
    line(m,a,b,y-h,y,band,side)
   })
 }
 function support(poly,y,h){
   const lo=min(...poly.map(p=>p[1])),hi=max(...poly.map(p=>p[1])),n=Math.ceil((hi-lo)/.62),dz=(hi-lo)/n;
   for(let j=0;j<n;j++){
     const z=lo+dz*(j+.5),cuts=[];
     each(poly,([x,a],[u,b])=>{if((a>z)!==(b>z))cuts.push(x+(u-x)*(z-a)/(b-a))});
     cuts.sort((a,b)=>a-b);
     for(let i=1;i<cuts.length;i+=2)slab((cuts[i]+cuts[i-1])/2,z,cuts[i]-cuts[i-1],dz+.011,y,h)
   }
 }
 // Lantern screen: a folded, lined curtain, with the occasional held-back panel.
 function sheer(m,a,b,y,t,tint,depth,n){
   let prev=a,dx=b[1]-a[1],dz=a[0]-b[0],r=hypot(dx,dz);
   for(let j=1;j<=n;j++){
     const p=cp(a,b,j/n),q=depth*(j%2?1:.18)/max(.01,r);
     p[0]+=q*dx;p[1]+=q*dz;
     line(m,prev,p,y,t,j%2?tint:0xa89984,inner);prev=p
   }
 }
 const profiles=[];
 function tower(){
  for(let k=0;k<12;k++){
   const y=floors[k],top=floors[k+1]||y+4.68,roof=k===11,h=k?.512:.41;
   const wave=t=>{
     const v=k===0?1.91:k===1?1.48:roof?.78:1-.16*k;
     const r=1+.109*cos(3*t-k*.527)+.039*cos(5*t+k*.28)+.052*sin(2*t-k*.62);
     return [(15.61+v)*cos(t)*r,(11.87+v*.67)*sin(t)*r]
   };
   const outline=loop(64,wave);profiles.push(wave);
   plate(shell,outline,y,h,0xded5c2,bone,0xd8be98);
   support(outline,y,h);
   each(outline,(a,b,i)=>{
     const A=stretch(a,-.37),B=stretch(b,-.37),c=stretch(a,-.11),d=stretch(b,-.11);
     if(k){
       line(shell,A,B,y+.058,y+1.185,0x96b1b3,glass);
       line(shell,c,d,y-h-.063,y-h,bronze,brushed);
       line(shell,stretch(a,.013),stretch(b,.013),y-h+.038,y-h+.083,0x9b795a,fire);
       line(shell,A,B,y+.006,y+.092,trim,brushed);
       trimLine(detail,A,B,y+1.193,.046,.065,gilt);
       line(detail,c,d,y-h-.132,y-h-.061,light,fire);
       const a1=stretch(a,.012),a2=stretch(b,.012);
       line(detail,a1,a2,y-.112,y-.095,0x9d916f,brushed);
       edge(A,B,.077,y-.02,y+1.21);
       if(i%4===0){
         detail.panel(A[0],y+.597,A[1],.042,1.19,.042,bronze,brushed);
         if(i%8===0)Skyline9.lamp(X+a[0],y-.48,Z+a[1],.42,.115,.76)
       }
     }
   });
   const mini=loop(24,wave);
   plate(far,mini,y,h+.11,0xc8beac,0xe3d6bf,0x9f7959,plain,plain,plain);
   if(!roof){
     const rx=k?10.3:14,rz=k?7.52:10.55;
     if(!k){
       // A low-cost continuation of the lobby lighting when far from shore.
       const lightRing=loop(36,t=>[9.884*cos(t),7.93*sin(t)]);
       each(lightRing,(a,b)=>line(shell,a,b,top-.716,top-.562,light,fire));
       for(let i=0;i<17;i++){
         let a=i*TAU/17,x=3.786*cos(a),v=y+4.711+.43*sin(3*a),z=3.822*sin(a);
         shell.primitive(stoneG,x,v,z,.134,.371,.132,light,fire);
         detail.panel(x,(top+v-.51)*.5,z,.014,top-v-.51,.014,bronze,brushed)
       }
     }else{
       const lampRing=loop(24,t=>[8.627*cos(t),6.415*sin(t)]);
       each(lampRing,(a,b,j)=>{if((j+2*k)%7>1)line(shell,a,b,top-.699,top-.545,0xe5c891,fire)})
     }
     const skin=loop(40,t=>[rx*cos(t),rz*sin(t)]);
     const curtain=loop(40,t=>[(rx-.34)*cos(t),(rz-.34)*sin(t)]);
     each(skin,(a,b,i)=>{
       const w=i%20,portal=w===9||w===10||!k&&(w===8||w===11);
       const sill=y+.05,end=top-.512;
       if(portal){
         if(k)line(shell,a,b,y+2.78,end,0x80a4ac,glass);
         else{
           line(shell,a,b,y+5.376,end,0x80a4ac,glass);
           if(w===8||w===11){
             let d=cp(a,b,.5);d[0]=3.088*Math.sign(d[0]);
             const A=w===8?a:d,B=w===8?d:b;d[1]=10.568*Math.sign(d[1]);
             line(shell,A,B,y+4.47,y+5.376,0x80a4ac,glass)
           }
         }
         trimLine(detail,a,b,y+(k?2.78:4.47),.079,.17,bronze)
       }else{
         line(shell,a,b,sill,end,0x7698a0,glass);
         edge(a,b,.105,y-.012,end+.04);
         trimLine(detail,a,b,y+.069,.126,.15,bronze);
         trimLine(detail,a,b,y+1.086,.02,.124,gilt)
       }
       if(!portal||w===(k?9:8)){
         const j=w===(k?9:8)||w===(k?11:12);
         let size=j?.19:.087;
         detail.panel(a[0],(y+end)/2,a[1],size,end-y,size,j?bronze:trim,brushed);
         if(j)detail.panel(a[0],(y+end)/2,a[1],size+.024,end-y,.023,gilt,brushed)
       }
       if(k&&abs(w-9.5)>2.9){
        const A=curtain[i],B=curtain[(i+1)%40];
        const v=hash(k,i),f=v>.36?.995:v*.74+.1;
        if(v>.2)sheer(shell,A,cp(A,B,f),y+.08,end-.01,v>.45?0xdacbb5:0xc6baa7,.054,6)
       }
       if(i%5===0&&!portal){
         const c=stretch(a,-.64);
         shell.disc(c[0],(y+end)/2,c[1],k?.148:.24,end-y,k?0x9a836a:linen,k?brushed:travertine,12);
         wall(c[0],c[1],k?.295:.48,k?.295:.48,y,end)
       }
       if(i%5===0||i%5===1||i%5===4) {
        const v=abs(w-9.5);
        if(v>4.84){
          const f=k?3:4;
          for(let j=0;j<f;j++){
           let p=stretch(cp(a,b,(j+.5)/f),.295),ang=Math.atan2(p[0]*rz,p[1]*rx);
           detail.panel(p[0],(y+end)/2,p[1],.068,end-y,.421,0xbe986d,oak,0,[0,ang+.38,0])
          }
          edge(stretch(a,.3),stretch(b,.3),.46,y,end)
        }
       }
     });
     const silhouette=loop(20,t=>[rx*cos(t),rz*sin(t)]);
     each(silhouette,(a,b,i)=>line(far,a,b,y,top-.59,hash(i,k)>.64?0x546668:0x355360,plain));
   }
  }
 }
 tower();
 // Slender sun screens sweep across two banks of the facade. Each louvre
 // is set outside the glass line. The clear north and south bays stay open.
 function screens(){
   const rb=(a,t,r)=>[a[0]+cos(t)*r,a[1]+sin(t)*r];
   for(let k=1;k<11;k++){
     const y=floors[k],end=floors[k+1]-.531;
     for(let flip of [0,PI])for(let bank of [-1,1]){
       const center=f=>flip+bank*(.508+.189*sin(f*.433+bank*.73));
       for(let j=-5;j<=5;j++){
         const a=center(k)+j*.026,b=center(k+1)+j*.026;
         let u=profiles[k](a),v=profiles[k+1](b);
         const d=.41-.024*abs(j),col=j%3?0xc6a170:0xd1af88;
         const q=(p,t,s,o)=>rb(rb(p,t+.24,o),t+PI/2,s);
         const strip=(p,t,h)=>[q(p,t,-.038,.096),q(p,t,.038,.096),q(p,t,.038,d),q(p,t,-.038,d)].map(([x,z])=>[x,h,z]);
         let A=strip(u,a,y-.26),B=strip(v,b,end+.26);
         for(let e=0;e<4;e++){
           let n=(e+1)%4;
           shell.face(A[e],A[n],B[n],B[e],e===2?gilt:col,e===2?brushed:oak)
         }
         if(j%5===0){
          for(let [p,t,h] of [[u,a,y-.256],[v,b,end+.141]])shell.pole(xyz(rb(p,t,-.176),h),xyz(rb(p,t,.292),h),.048,bronze,brushed,6);
          if(j===0)shell.pole(A[2],B[2],.023,light,fire,5)
         }
       }
     }
   }
 }
 screens();
 // Lettering is printed directly on glazing, stone or metal.
 function print(parent,x,y,z,theta,w,h,text,sub='',ink='#ffedc4'){
  const t=R8.canvasTexture(640,Math.round(h/w*640),(p,u,v)=>{
   p.textAlign='center';p.textBaseline='middle';p.fillStyle=ink;
   p.font='500 '+Math.floor(v*(sub?.464:.613))+'px "Songti SC",serif';p.fillText(text,u*.5,v*(sub?.33:.5),u*.966);
   if(sub){p.font='400 '+Math.floor(v*.163)+'px Georgia,"PingFang SC",sans-serif';p.fillText(sub,u*.5,v*.796,u*.944)}
  },text);
  R8.printOn(parent,t,x,y,z,w,h,theta)
 }
 function leafSpray(m,x,y,z,h,r,n,key=0){
   // Split leaves with an arched midrib. Every tuft has its own phyllotaxis.
   for(let i=0;i<n;i++){
     const a=i*2.39996+key,ux=cos(a),uz=sin(a),l=r*(.38+.68*hash(i,key+26)),v=h*(.63+.51*hash(i,key)),b=r*(.065+.107*hash(i+65,key));
     const L=[0x385d42,0x658247,0x87a556,0x35594a,0x608447][i%5];
     let prev,mid,next;
     for(let j=0;j<=4;j++){
       const t=j/4,width=b*(.025+sin(PI*t)**.78);
       let px=x+ux*l*t**1.25,pz=z+uz*l*t**1.25,py=y+v*(t*1.82-t*t*(.88+.59*l/r));
       let u=[px+uz*width,py-width*.38,pz-ux*width],o=[px,py,pz],p=[px-uz*width,py-width*.38,pz+ux*width];
       if(j){m.face(prev,mid,o,u,L);m.face(mid,next,p,o,i%2?0x487040:0x68925e)}
       prev=u;mid=o;next=p
     }
   }
 }
 function pot(m,x,y,z,s,key=4,solid=true){
   let p=loop(16,t=>[x+.48*s*cos(t),z+.48*s*sin(t)]);
   const ring=q=>p.map(([a,b])=>[x+(a-x)*q,z+(b-z)*q]);
   const lo=ring(.73);
   each(p,(a,b,i)=>m.face(xyz(lo[i],y),xyz(a,y+.78*s),xyz(b,y+.78*s),xyz(lo[(i+1)%16],y),linen,travertine));
   m.disc(x,y+.778*s,z,.472*s,.02*s,trim,plain,16);
   m.hoop(x,y+.78*s,z,.476*s,.022*s,gilt,brushed,'y',16);
   leafSpray(m,x,y+.77*s,z,1.32*s,.89*s,23,key);
   if(solid)wall(x,z,.84*s,.84*s,y,y+1.4*s)
 }
 // Alternating terrace gardens are set back from both glass skins.
 function gardens(){
   for(let k=1;k<12;k++){
     const y=floors[k];
     for(let j=0;j<3;j++){
       const a=k*.527/3+j*TAU/3,b=a+.19*sin(k*2+j*9);
       const t=Math.atan2(sin(b)*.789,cos(b)),u=cos(t),v=sin(t);
       const d=1/sqrt((u/10.3)**2+(v/7.52)**2)+2.05;
       const x=d*u,z=d*v,l=3.64+1.49*hash(k,j);
       if(abs(x)<3.65||k===11&&v<0)continue;
       const yaw=-t-PI/2;
       shell.panel(x,y+.308,z,l,.557,.899,linen,travertine,0,[0,yaw,0]);
       detail.panel(x,y+.604,z,l+.06,.066,.962,gilt,brushed,0,[0,yaw,0]);
       detail.panel(x,y+.645,z,l-.08,.03,.86,0x36311f,plain,0,[0,yaw,0]);
       wall(x,z,l,.903,y,y+.92,yaw);
       for(let f=-3;f<=3;f++){
         const dx=x-v*f*l/7,dz=z+u*f*l/7,h=hash(j*9+k,f)*.7+.72;
         leafSpray(detail,dx,y+.64,dz,h,.68,7,k*83+j+f);
         shell.primitive(stoneG,dx,y+.808,dz,.53,.359,.515,f%2?leaf:0x486942);
       }
     }
   }
 }
 gardens();
 const placeAt=(x,y,z,yaw,pitch=-.08)=>{
  const p=safeSite(X+x,Z+z,y,false,2,state.peer);
  if(!p){toast('此处有人，请稍候再试。');return false}
  place(p.x,p.z,yaw,pitch,p.y);optics.reset();clearKeys();return true
 };
 function lift(k){
   const choices=[11,0,1,2,3,4,5,6,7,8,9,10];
   Trips.pick('汐花艺廊 · '+(k+1)+' 层','顶层有茶席和环湖露台。二至十一层各有一幅星湾版画，穿过玻璃门就能走上阳台。',choices.map(n=>[
     (n+1)+'F　'+names[n],n===k?'所在楼层':!n?'南门到住宅北街，北门到寻光码头':n===11?'点茶、看湖、拍纪念照':'湖岸版画　·　'+String(n).padStart(2,'0'),
     ()=>Lift10.ride({id:'lakeGallery10',title:'汐花艺廊',levels:floors,to:n+1,
       x:X+1.72,z:Z,yaw:-PI/2,depth:1.413,half:1.11,clearance:13.5,pitch:n===11?-.19:0}),n===k
   ]))
 }
 function liftCore(){
  shell.panel(5.03,(H+53.4)/2,0,3.33,53.4-H,4.65,0xc4b091,travertine);
  wall(5,0,3.73,4.82,H,53.48);
  for(let z of [-2.375,2.375]){
   for(let i=0;i<15;i++)detail.panel(3.427+i*.222,27.61,z,.089,51.58,.135,0xa97e52,oak);
   for(let i=0;i<6;i++)detail.panel(3.212+i*.572,27.61,z,.042,51.58,.175,gilt,brushed)
  }
  for(let i=0;i<12;i++){
   const y=floors[i],m=detail,up=(floors[i+1]??54)-.512;
   m.panel(3.32,(up+y)/2,0,.124,up-y,3.96,0x705337,oak);
   m.panel(3.231,y+1.33,0,.115,2.67,2.26,trim,brushed);
   for(let f of [-1,1]){
     m.panel(3.165,y+1.244,.494*f,.041,2.49,.972,0xb99c73,brushed);
     m.panel(3.139,y+1.255,1.055*f,.061,2.526,.059,gilt,brushed);
     m.panel(3.152,y+1.256,1.181*f,.039,2.542,.034,light,fire);
     m.panel(3.137,y+1.32,1.59*f,.073,.4,.13,trim,brushed);
     m.pole([3.09,y+1.31,1.59*f],[3.112,y+1.31,1.59*f],.038,light,luminous,10)
   }
   m.panel(3.155,y+2.52,0,.06,.05,2.15,gilt,brushed);
   m.panel(3.193,y+2.923,0,.117,.422,1.58,trim,brushed);
   for(let j=0;j<12;j++)m.panel(3.113,y+2.923,(j-5.5)*.099,.033,j===i?.218:.079,.054,j===i?light:0x806b53,j===i?fire:brushed);
   R8.action(X+2.08,y,Z,2.58,'电梯 · '+(i+1)+' 层  '+names[i],()=>lift(i),()=>P.x<X+3.21&&abs(P.y-y)<1.13)
  }
  print(near,3.248,H+3.93,0,-PI/2,2.06,.674,'观 景 电 梯','L I F T     •     0 1    —    1 2');
  print(near,4.965,H+2.46,2.492,0,2.29,.79,'←  电 梯','G A L L E R Y   /   T E A');
  print(near,4.965,H+2.46,-2.492,PI,2.29,.79,'电 梯  →','G A L L E R Y   /   T E A')
 }
 liftCore();
 // One reusable exhibition bay. The small canvas is redrawn only on a change of level.
 const show=group('版画室 · 水印',root);
 const art=model(show);
 const motifs=['','晴空把最浅的一抹蓝，留在云的影子里。','黄昏时最先听见风的是芦苇。','驳岸边的帆收起了今天的风。','雨后的山脊，从背光面一点点显出来。','潮线的细白，正好画出石头之间的空隙。','第一道波纹擦过无人停泊的栈桥。','夕阳沿着湖岸，慢慢沉进水纹。','远处的灯被雨拉成了一行细长的线。','天刚入夜，水面的颜色比天空更深。','月亮升起时，五片水湾共用一道倒影。'];
 const ink=R8.canvasTexture(960,516,()=>{},'湖岸十景 · 水印版画');
 function reprint(k){
   const ctx=ink.image.getContext('2d'),w=960,h=516;
   const tint=(a,b,v)=>'#'+new T.Color(a).lerp(new T.Color(b),v).getHexString();
   const main=palette[k],deep=0x0d2835,paper=0xece3cf;
   let bg=ctx.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,tint(paper,main,.51));bg.addColorStop(1,tint(main,paper,.83));
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   const sunX=149+665*hash(k,51),sunY=103+124*hash(k,94);
   ctx.fillStyle=k%3===0?'#bf5e3e':'#f7e6b4';ctx.beginPath();ctx.arc(sunX,sunY,49+hash(k,3)*36,0,TAU);ctx.fill();
   const ridge=(x,i)=>188+21*i+sin(x*.008-k*i)*48+56*sin(x*.0046+i+k)+sin(x*.012+i*.2)*19+7*sin(x*.023+k);
   for(let i=0;i<7;i++){
    ctx.beginPath();ctx.moveTo(0,h);
    for(let x=0;x<=w;x+=2)ctx.lineTo(x,ridge(x,i)+hash(x,i)*2);
    ctx.lineTo(w,h);ctx.closePath();
    ctx.fillStyle=i<3?tint(paper,main,.43+i*.19):tint(main,deep,(i-2)*.213);ctx.fill();
    ctx.strokeStyle='#ead4a494';ctx.lineWidth=1.2;ctx.stroke()
   }
   let water=ctx.createLinearGradient(0,335,0,h);
   water.addColorStop(0,tint(main,paper,.4));water.addColorStop(1,tint(main,deep,.86));ctx.fillStyle=water;ctx.fillRect(0,335,w,h-335);
   for(let j=0;j<1250;j++){
    let x=w*hash(k,j),y=335+181*(j/1250),f=abs(x-sunX)<23+j*.058;
    ctx.fillStyle=f?'#f6debcae':j%2?'#f5edcd3c':'#131d293d';
    ctx.fillRect(x,y,hash(j,3)*45,1+hash(3,j)*2)
   }
   if(k===3||k===6||k===7){
    for(let j=0;j<(k===7?1:3);j++){
      const x=129+j*268+96*hash(k,8),y=387+hash(k,j)*77,r=.42+hash(j,k)*.7;
      ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.fillStyle='#273c45';
      ctx.beginPath();ctx.moveTo(-62,0);ctx.lineTo(56,0);ctx.lineTo(38,12);ctx.lineTo(-45,11);ctx.fill();
      ctx.fillRect(-3,-161,2,161);
      for(let s of [-1,1]){
        ctx.fillStyle=s===1?'#e3ceac':'#f6e9da';ctx.beginPath();ctx.moveTo(s*5,-7);
        ctx.lineTo(s*5,s===1?-145:-109);ctx.quadraticCurveTo(s*19,-64,s*49,-16);ctx.fill()
      }
      ctx.fillStyle='#ffecd076';for(let j=0;j<17;j++)ctx.fillRect(-27+hash(j,7)*22,j*5+15,58-j*3,2);ctx.restore()
    }
   }
   if(k===8)for(let j=0;j<650;j++){
    const x=w*hash(j,484),y=h*hash(j,34);
    ctx.strokeStyle='#fff9e745';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+24*hash(j,84));ctx.stroke()
   }
   if(k===2||k===4||k===8)for(let j=0;j<50;j++){
    let x=hash(k,5)*803+hash(j,8)*170,y=290+hash(j,9)*169;
    ctx.strokeStyle='#142f36cd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,520);ctx.quadraticCurveTo(x-6,y+50,x-39,y);ctx.stroke();
    ctx.beginPath();ctx.ellipse(x-39,y,2.7,20,-.6,0,TAU);ctx.fillStyle='#6f4d35';ctx.fill()
   }
   const pixels=ctx.getImageData(0,0,w,h);
   for(let i=0;i<pixels.data.length;i+=4){let q=(hash(i,k)-.5)*30;for(let j=0;j<3;j++)pixels.data[i+j]+=q}
   ctx.putImageData(pixels,0,0);
   ctx.fillStyle='#f6edda';ctx.fillRect(31,39,46,118);
   ctx.fillStyle='#203a40';ctx.font='23px "Songti SC",serif';ctx.fillText(names[k][0],42,73);ctx.fillText(names[k][1],42,103);
   ctx.fillStyle='#af4b37';ctx.fillRect(43,119,22,22);ctx.fillStyle='white';ctx.font='14px Georgia';ctx.fillText(String(k).padStart(2,'0'),46,135);
   ink.needsUpdate=true
 }
 function exhibit(){
  for(let k=1;k<=10;k++){
    const y=floors[k];
    shell.panel(-5.72,y+1.551,0,.302,3.102,6.023,linen,travertine);
    wall(-5.72,0,.56,6.07,y,y+3.102);
    for(let d of [-1,1]){
     detail.panel(-5.72,y+1.553,3.008*d,.361,3.106,.062,gilt,brushed);
     detail.panel(-5.881,y+1.506,1.39*d,.058,2.15,1.83,palette[(k+d+11)%10+1],wool)
    }
    detail.panel(-5.524,y+1.612,0,.107,2.423,4.371,bronze,brushed);
    detail.panel(-5.463,y+1.612,0,.055,2.357,4.302,0xfaf2e2,inner);
    for(let v of [-1,1]){
     detail.panel(-2.287,y+.197,v*3.02,1,.374,1.89,0x7e6249,oak);
     detail.panel(-2.287,y+.471,v*3.02,1.094,.17,2,palette[k],wool);
     wall(-2.287,v*3.02,1.07,1.98,y,y+.554);
     detail.panel(-3.9,y+3.55,v*1.47,.071,.089,4.74,bronze,brushed);
     detail.panel(-3.9,y+3.485,v*1.47,.06,.047,4.69,light,fire)
    }
    R8.action(X-3.28,y,Z,2.15,'赏画 · '+names[k],()=>Trips.pick('湖岸十景　/　'+names[k],motifs[k],[
      ['正对画幅','退到画前，按 P 拍下这幅版画。',()=>placeAt(-3.18,y,0,-PI/2,0)],
      ['下一层展览',names[k===10?1:k+1],()=>placeAt(-1.22,floors[k===10?1:k+1],0,-PI/2,0)],
      ['回电梯','选择其他楼层',()=>placeAt(1.36,y,0,PI/2,0)]
    ]),()=>abs(P.y-y)<1&&P.x>X-5.43)
  }
  R8.printOn(show,ink,-5.429,1.612,0,3.918,2.106,PI/2);
  for(let s of [-1,1]){
    pot(art,-5.6,0,3.94*s,.85,s,false);
    art.panel(-2.287,.565,3.02*s,1.088,.093,1.978,linen,wool,.046);
    for(let j=-1;j<=1;j++)art.panel(-2.287,.59,3.02*s+j*.38,1.1,.058,.036,bronze,wool);
    for(let j=-1;j<=1;j++){
      art.pole([-3.9,3.5,s*1.47+j*1.29],[-4.1,3.307,s*1.47+j*1.29],.08,trim,brushed);
      art.pole([-4.1,3.307,s*1.47+j*1.29],[-4.11,3.297,s*1.47+j*1.29],.066,light,luminous)
    }
    for(let k=1;k<=10;k++)wall(-5.6,3.94*s,.714,.714,floors[k],floors[k]+1.31)
  }
  art.end();let prev=-1;
  detailCallbacks.push(cam=>{
    const p=cam.position;
    show.visible=abs(p.x-X)<19&&abs(p.z-Z)<16&&p.y>=floors[1]-.18&&p.y<floors[11]-.2;
    if(!show.visible)return;
    let k=clamp(Math.floor((p.y-floors[1]+.18)/4.12)+1,1,10);
    if(k!==prev){show.position.y=floors[k];reprint(k);prev=k}
  })
 }
 exhibit();
 const terrace=group('花冠茶席',root),tea=model(terrace);
 lod(terrace,0,49,0,43);
 const roofY=floors[11];
 // A pleated floating roof with a five-fold oculus and radial timber purlins.
 function roof(){
  const y=roofY;
  function shellPoint(t,f){
    const r=2.78+f*(7.97+1.57*sin(t*3+.54)+1.07*sin(5*t-.4));
    return [r*cos(t)*1.09,y+4.18+.22*f+.63*f*f*(1+sin(3*t+.59))+.34*sin(5*t-.32)*f,r*sin(t)*.812]
  }
  const down=([x,y,z],h)=>[x,y-h,z];
  for(let j=0;j<96;j++){
    let a=j*TAU/96,b=(j+1)*TAU/96;
    for(let i=0;i<4;i++){
      const u=shellPoint(a,i/4),v=shellPoint(b,i/4),w=shellPoint(b,(i+1)/4),p=shellPoint(a,(i+1)/4);
      shell.face(u,v,w,p,bone,travertine);shell.face(down(u,.2),down(p,.2),down(w,.2),down(v,.2),0xddb88d,oak);
      if(j%2===0){
        detail.pole(down(u,.235),down(p,.235),.055,0xb4906b,oak,6);
        const f=x=>[x[0],x[1]+.026,x[2]];
        detail.pole(f(u),f(p),.031,gilt,brushed,5)
      }
      if(!i||i===3){
       const s=i?w:v,t=i?p:u;
       shell.face(s,t,down(t,.3),down(s,.3),bone,travertine);
       shell.face(down(s,.30),down(t,.30),down(t,.39),down(s,.39),gilt,fire);
       if(j%3===0)Skyline9.lamp(X+s[0],s[1]-.29,Z+s[2],.593,.26,.8)
      }
      if(i===0||i===3)detail.pole([u[0],u[1]+.034,u[2]],[v[0],v[1]+.034,v[2]],.052,gilt,brushed,5);
      if(j%3===0){
       const q=shellPoint(a+TAU/32,i/4),r=shellPoint(a+TAU/32,(i+1)/4);
       far.face(u,q,r,p,0xcac3b3)
      }
    }
  }
  for(let j=0;j<6;j++){
    if(j===0||j===3)continue;
    const a=j*TAU/6,x=6.12*cos(a),z=4.39*sin(a);
    for(let k of [-.16,.16]){
      let tip=shellPoint(a+k,.45);
      shell.pole([x,y,z],down(tip,.16),.108,bronze,brushed);
      detail.disc(x,y+.1,z,.202,.19,gilt,brushed,16)
    }
    wall(x,z,.415,.415,y,y+4.18)
  }
  slab(0,0,5.26,4.16,y+4.17,.103);
  shell.primitive(new T.CylinderGeometry(1,1,1,48),0,y+4.149,0,3.03,.052,2.26,0xa8bcc0,glass);
  // Visible glass roof, extending the landing surface under the sculpted petal tips.
  for(let i=0;i<20;i++){
   const t=(i+.5)*TAU/20,A=shellPoint(t,0),B=shellPoint(t,1);
   for(let j=0;j<5;j++){
    const f=(j+.5)/5,p=shellPoint(t,f),len=hypot(A[0]-B[0],A[2]-B[2]);
    slab(p[0],p[2],hypot(p[0],p[2])*.327,len/5+.245,p[1],.412,Math.atan2(B[0]-A[0],B[2]-A[2]))
   }
  }
  print(terrace,3.249,y+3.386,0,-PI/2,2.28,.47,'电 梯　/　L I F T');
  // A cantilevered optical viewer places its lens above the glass handrail.
  const loc=[1.737,-8.96];
  tea.disc(loc[0],y+.052,loc[1],.324,.104,bronze,brushed,28);
  tea.disc(loc[0],y+.756,loc[1],.071,1.478,gilt,brushed,16);
  tea.disc(loc[0],y+1.298,loc[1],.121,.16,trim,brushed,16);
  for(let s of [-1,1]){
    const d=new V(.497,-.185,-.864).normalize();
    const pt=f=>new V(loc[0]+s*.087,y+1.476,loc[1]+s*.045).addScaledVector(d,f).toArray();
    tea.pole(pt(-.21),pt(.27),.078,gilt,brushed,16);
    tea.pole(pt(-.281),pt(-.208),.053,trim,brushed,12);
    tea.pole(pt(.266),pt(.327),.084,bronze,brushed,16);
    tea.pole(pt(.328),pt(.331),.073,0x456a74,brushed,16)
  }
  wall(loc[0],loc[1],.41,.457,y,y+1.594);
  R8.action(X+.876,y,Z-8.54,2.617,'星湾镜台 · 取景拍照',()=>{
   const viewer={kind:'lakeView10',title:'星湾镜台',zoom:0};
   viewer.buttons=[
     ['KeyE','拍照',()=>Trips.snapshot('汐花艺廊 · 星湾湖全景'),'main'],
     ['KeyC',()=>viewer.zoom?'看全景':'拉近',()=>{viewer.zoom=1-viewer.zoom}],
     ['KeyQ','离开',()=>Trips.leave()]
   ];
   viewer.tick=()=>Trips.status(viewer.zoom?'湖面细节':'五瓣星湾','拖动或用方向键取景，拍好的照片会放进纪念册。');
   viewer.enter=viewer.tick;
   viewer.lens=()=>Trips.camera(X+2.31,y+2.246,Z-11.34,.552+clamp(viewer.pan,-1.34,1.34),clamp(-.275+viewer.tilt,-.82,.361),viewer.zoom?24:53);
   Trips.begin(viewer)
  });
 }
 roof();
 // Rounded banquette, stitched seat, inlaid table and a pair of ceramic cups.
 function cups(m,x,y,z,c=linen){
   m.disc(x,y+.012,z,.124,.021,c,plain,15);
   m.primitive(new T.CylinderGeometry(.078,.052,.108,16),x,y+.074,z,1,1,1,c,plain);
   m.disc(x,y+.13,z,.066,.004,0x573427,plain,16);
   m.hoop(x+.074,y+.069,z,.031,.009,gilt,brushed,'z',10)
 }
 function seat(m,x,y,z,c){
   const strip=(u,v,h,d,col,t)=>{
    each(loop(18,a=>[.825*sin((a/TAU)*2.94-1.39),-.62*cos(a/TAU*2.94-1.39)]).slice(0,18),(A,B,i)=>{
     if(i===17)return;
     const p=r=>[x-A[0]*r,z-A[1]*r],q=r=>[x-B[0]*r,z-B[1]*r];
     for(let f of [u,v])line(m,p(f),q(f),y+h,y+d,col,t);
     m.face(xyz(p(u),y+d),xyz(q(u),y+d),xyz(q(v),y+d),xyz(p(v),y+d),col,t);
     if(!i)line(m,p(u),p(v),y+h,y+d,col,t);if(i===16)line(m,q(u),q(v),y+h,y+d,col,t)
    })
   };
   m.disc(x,y+.133,z,.479,.205,bronze,brushed,20);
   m.disc(x,y+.294,z,.564,.149,0xad8963,oak,26);
   m.disc(x,y+.429,z-.026,.529,.169,c,wool,32);
   strip(.85,1.03,.325,.901,c,wool);strip(.845,1.03,.898,.92,linen,wool);
   m.panel(x,y+.667,z+.311,.753,.405,.221,linen,wool,.096,[-.235,0,.02]);
   wall(x,z,1.36,1.12,y,y+.952)
 }
 function setting(m,x,y,z,c){
   m.disc(x,y+.024,z,1.831,.036,0xb69878,wool,42);
   m.hoop(x,y+.044,z,1.702,.02,linen,wool,'y',44);
   for(let s of [-1,1])seat(m,x+s*.85,y+.04,z+.37,c);
   m.disc(x,y+.124,z-.669,.388,.14,bronze,brushed,20);
   m.disc(x,y+.317,z-.669,.169,.411,gilt,brushed,16);
   m.disc(x,y+.556,z-.669,.624,.107,linen,travertine,30);
   m.hoop(x,y+.54,z-.669,.619,.019,gilt,brushed,'y',30);
   for(let s of [-1,1])cups(m,x+s*.279,y+.61,z-.539);
   wall(x,z-.669,1.16,1.17,y,y+.73);
 }
 function counter(m,g,x,y,z,top){
  const ring=(l,r)=>loop(36,a=>[x+r*cos(a),z+l*sin(a)]);
  const outline=ring(2.941,.894);
  plate(m,outline,y+1.083,.124,bone,bone,bronze,travertine,travertine,brushed,x,z);
  const base=ring(2.824,.79);
  plate(m,base,y+.924,.774,0xa8896b,top?0x618580:0x99674c,bronze,oak,top?travertine:oak,brushed,x,z);
  plate(m,ring(2.7,.744),y+.171,.171,bronze,bronze,bronze,brushed,brushed,brushed,x,z);
  each(base,(a,b)=>{
   line(m,a,b,y+.924,y+.959,light,fire);
   for(let i=0;i<4;i++){let [u,v]=cp(a,b,i/4);m.panel(u,y+.549,v,.032,.752,.038,gilt,brushed)}
  });
  for(let i=0;i<6;i++)wall(x,z+(i-2.5)*.973,1.84*sqrt(1-((i-2.5)/3.15)**2),.989,y,y+1.089);
  // Curved back wall carries shelves; fin ends and a reflected strip light face the guest.
  for(let i=-19;i<=19;i++){
   const u=i*.157,cx=x-2.83+u*u*.093;
   m.panel(cx,y+1.843,z+u,.142,3.684,.127,i%3?0x997552:0x795e47,oak);
   if((i+19)%3===0)wall(cx,z+u,.32,.47,y,y+3.683)
  }
  for(let h of [1.12,1.72,2.32,2.92]){
   m.panel(x-2.357,y+h,z,.514,.055,4.01,gilt,brushed);
   m.panel(x-2.213,y+h-.04,z,.115,.028,3.901,light,fire);
   for(let i=0;i<12&&h<2.91;i++){
    let v=z+(i-5.5)*.287,r=.083+.023*hash(i,h*93),height=.23+.139*hash(i+1,h*11);
    m.disc(x-2.327,y+h+.027+height/2,v,r,height,i%3?linen:0x426665,plain,12);
    m.disc(x-2.327,y+h+.031+height,v,r+.009,.04,bronze,brushed,12);
    m.disc(x-2.327,y+h+.075+height,v,.026,.043,gilt,brushed,8)
   }
  }
  m.panel(x-2.104,y+3.197,z,.051,.527,3.584,0x293c3b,brushed);
  print(g,x-2.066,y+3.191,z,PI/2,2.912,.416,top?'湖 上 茶 席　/　T E A':'汐 花 艺 廊　/　G A L L E R Y');
  for(let j of [-1,1]){
    let v=z+j*1.849;
    m.disc(x,y+1.26,v,.161,.352,0xc2ae88,travertine,22);
    leafSpray(m,x,y+1.436,v,.903,.602,12,j*107);
    for(let k=0;k<3;k++){
      let t=k*2.1;
      m.pipe([[x,y+1.382,v],[x+.085*cos(t),y+1.967,v+.156*sin(t)],[x+.161*cos(t),y+2.22+.11*k,v+.25*sin(t)]],.011,leaf,plain,5,5);
      for(let i=0;i<5;i++){
       let a=TAU*i/5;
       m.bulb(x+.161*cos(t)+.061*cos(a),y+2.227+.11*k,v+.25*sin(t)+.061*sin(a),.041,.033,.087,k%2?0xefdbc3:0xc58270,wool,[.39,-a+PI/2,0])
      }
    }
  }
  if(top){
   for(let j=-1;j<=1;j++)cups(m,x+.36,y+1.083,z+j*.473);
   m.disc(x-.19,y+1.106,z,.324,.038,bronze,brushed,22);
   m.bulb(x-.19,y+1.245,z,.226,.154,.22,0x334b48,travertine);
   m.pole([x-.19,y+1.184,z-.163],[x-.19,y+1.346,z-.324],.051,0x466461,travertine);
   m.hoop(x-.19,y+1.39,z,.182,.014,gilt,brushed,'x',18)
  }else{
    for(let i=0;i<4;i++)m.panel(x+.163,y+1.102+i*.045,z-.73,.379,.044,.531,i%2?0xbdb295:0x2d4e4c,wool,0,[0,i*.086,0]);
    m.panel(x-.191,y+1.153,z+.675,.361,.126,.471,trim,brushed,.046);
    m.panel(x-.16,y+1.49,z+.675,.046,.529,.679,bronze,brushed,.022,[0,0,.24])
  }
  R8.action(X+x+1.31,y,Z+z,2.62,top?'湖上茶席 · 点单':'艺廊前台 · 明信片与纪念品',()=>shop(top),()=>P.x>X+x+.41&&abs(y-P.y)<1)
 }
 counter(hall,near,-6.28,H,0,false);
 counter(tea,terrace,-5.61,roofY,0,true);
 setting(hall,-5.61,H,5.46,0x49716c);
 setting(hall,6.03,H,-5.15,0xa66c55);
 setting(tea,-5.11,roofY,-6.864,0x486962);
 setting(tea,5.88,roofY,-6.191,0xca9167);
 for(let s of [-1,1]){
   pot(hall,5*s,H,8.23,1.52,31+s);pot(hall,4*s,H,-8.79,1.21,79+s);
   pot(tea,4.63*s,roofY,5.88,1.32,87+s)
 }
 // Fine brass suspension wires and faceted milk-glass pendants.
 for(let j=0;j<64;j++){
   const t=j*.539,r=1.56+1.707*j/64,v=H+3.852+.532*sin(2*t)+j*.012;
   const x=r*cos(t),z=r*sin(t);
   hall.pole([x,v,z],[x,7.788,z],.006,gilt,brushed,4);
   hall.disc(x,v-.093,z,.038,.19,gilt,brushed,8);
   hall.primitive(stoneG,x,v-.296,z,.116,.23,.101,j%4?light:0xe3f3f5,luminous);
 }
 for(let j=0;j<3;j++)hall.hoop(0,7.753,0,1.51+j*.923,.048,gilt,brushed,'y',56);
 for(let j=0;j<2;j++){
   const z=j?-10.568:10.568;
   detail.panel(0,H+4.933,z,6.188,.855,.147,0x414946,brushed,.057);
   detail.panel(0,H+4.501,z,6.165,.021,.15,light,fire);
   print(near,0,H+4.929,z+(j?-.083:.083),j?PI:0,4.33,.734,'汐　花　艺　廊','S T A R B A Y      /      G A L L E R Y')
 }
 function shop(top){
  const L=Life9;
  L.page('lake10',teaBar=>{
    const menu=teaBar?['tea','juice','cake','coffee']:['postcard','shell','lamp','jam'];
    let html=L.stats()+L.block(teaBar?'湖畔茶点':'旅行纪念','每次购买一件');
    for(let id of menu){
      let item=civicSpec.items[id];if(!item)continue;
      let stock=L.inventory(id),eat=item.energy||item.hunger;
      let controls=L.button(L.coins(item.price),()=>L.tx('buy',{item:id,qty:1}),'pay9','','data-lake-buy="'+id+'"');
      if(stock&&eat)controls+=L.button('享用',()=>L.tx('use',{item:id,qty:1}),'main9','','data-lake-use="'+id+'"');
      html+=L.line(item.name,[L.energy(item),'背包 '+stock].filter(Boolean).join(' · '),controls)
    }
    return {title:teaBar?'汐花艺廊 · 湖上茶席':'汐花艺廊 · 纪念品',tab:'bag',html}
  });
  L.open('lake10',top)
 }
 const park=group('汐花水院 · 滨湖步道',root),garden=model(park);
 lod(park,0,H,-3,180);
 const patio=H-.036,quay=.69;
 const lowPark=group('远景 · 湖岸铺装',root),parkFar=model(lowPark,false);
 lod(lowPark,0,H,-3,950,180);
 const lowPier=group('远景 · 湖岸栈桥',root),pierFar=model(lowPier,false);
 lod(lowPier,0,2,-38,950,158);
 pierFar.panel(0,quay-.226,-46.5,8.08,.45,9,0xa78b6f);
 pierFar.panel(0,patio-.278,-25.5,4.53,.55,11,0xac8f6d);
 pierFar.panel(0,1.001,-36.5,4.53,.45,11,0xb79d7e,plain,0,[-.098,0,0]);
 pierFar.panel(5.91,.322,-46.63,2.341,.641,5.381,0x325265);
 pierFar.panel(5.91,.651,-46.63,2.176,.11,5.343,linen);
 pierFar.end();
 function lamp(m,x,y,z,h=.88){
  m.disc(x,y+.046,z,.177,.09,trim,brushed,12);
  m.disc(x,y+h*.421,z,.086,h*.839,bronze,brushed,10);
  m.disc(x,y+h*.812,z,.172,.067,trim,brushed,12);
  m.disc(x,y+h*.91,z,.132,.163,light,fire,12);
  m.disc(x,y+h+.022,z,.174,.066,gilt,brushed,12);
  wall(x,z,.26,.26,y-.09,y+h+.046)
 }
 function court(){
   const boundary=new T.CatmullRomCurve3([[-30,-6],[-27,-14],[-15,-17],[-5,-22],[5,-22],[15,-15],[22,-7],[20,3],[13,10],[4,17],[-5,17],[-16,9],[-25,4]].map(([a,b])=>new V(a,0,b)),true);
   const p=boundary.getSpacedPoints(96).slice(1).map(a=>[a.x,a.z]);
   plate(garden,p,patio,.37,0xd6cdbc,linen,bronze,tile);
   support(p,patio,.37);
   plate(parkFar,p.filter((a,i)=>i%3===0),patio,.37,0xd0c3ae,linen,bronze,plain,plain,plain);
   parkFar.disc(-22,patio+.192,-6,5.318,.38,0x577775,plain,18);
   for(let j=0;j<5;j++){
     const a=j*TAU/5;
     parkFar.primitive(stoneG,-22+2*sin(a),patio+2.43,-6+2*cos(a),.73,3.66,1.24,j%2?0x326361:gilt,plain,[.46,a,0])
   }
   each(p,(a,b,i)=>{
     const u=stretch(a,-.12),v=stretch(b,-.12),c=stretch(a,-.45),d=stretch(b,-.45);
     garden.face(xyz(u,patio+.004),xyz(v,patio+.004),xyz(d,patio+.004),xyz(c,patio+.004),0xb2a386,travertine);
     if(i%4===0&&abs(u[0])>4.69)lamp(garden,c[0],patio,c[1])
   });
   const path=new T.CatmullRomCurve3([[-2,48],[-2,42],[-3.69,33],[-1.86,25],[0,19],[0,13]].map(([x,z])=>new V(x,0,z)));
   const point=(t,w)=>{const p=path.getPointAt(t),q=path.getTangentAt(t);return [p.x-w*q.z,p.z+w*q.x]};
   const y=1.737;
   for(let j=0;j<28;j++){
     let a=j/28,b=(j+1)/28,pa=point(a,0),pb=point(b,0),u=point(a,-2.99),v=point(b,-2.99),A=point(a,2.99),B=point(b,2.99);
     garden.face(xyz(u,y),xyz(v,y),xyz(B,y),xyz(A,y),linen,tile);
     parkFar.face(xyz(u,y),xyz(v,y),xyz(B,y),xyz(A,y),0xc7b99f);
     line(garden,u,v,1.52,y,bronze,travertine);line(garden,A,B,1.52,y,bronze,travertine);
     const [x,z]=cp(pa,pb,.5);
     slab(x,z,5.986,hypot(pb[0]-pa[0],pb[1]-pa[1])+.29,y,.185,Math.atan2(pb[0]-pa[0],pb[1]-pa[1]));
     for(let s of [-1,1]){
       let c=point(a,2.55*s),d=point(b,2.55*s),e=point(a,2.81*s),f=point(b,2.81*s);
       garden.face(xyz(c,y+.008),xyz(d,y+.008),xyz(f,y+.008),xyz(e,y+.008),0xa08460,travertine);
       if(j<23&&j%4===1){
        if(c[0]<-2.75||c[0]>.76)lamp(garden,c[0],y,c[1],.782);
        const [l,r]=point(a,3.44*s);
        leafSpray(garden,l,1.603,r,1.205,.87,16,j*37+s)
       }
     }
   }
   for(let s of [-1,1]){
     const [x,z]=[s*6.4,13.74];
     pot(hall,x,patio,z,1.481,203+s);
     pot(hall,x,patio,-16.18,1.217,20+s);
     for(let j=0;j<5;j++){
       const u=x+s*j*.91,v=z-j*.324;
       leafSpray(garden,u,1.619,v,.732+j*.19,1.042,13,j*71+s)
     }
   }
   for(let s of [-1,1]){
    for(let j=0;j<13;j++){
     const t=j/13,f=(j+1)/13;
     const p=(d,o)=>[s*(6.9+6.33*d),13.03-4.22*d-.83*d*d+o];
     const a=p(t,-.59),b=p(t,.51),c=p(f,.51),d=p(f,-.59);
     const h=patio+.443;
     line(garden,a,d,1.53,h,0xd7cabb,travertine);line(garden,b,c,1.53,h,linen,travertine);
     if(!j)line(garden,a,b,1.53,h,linen,travertine);
     if(j===12)line(garden,c,d,1.53,h,linen,travertine);
     garden.face(xyz(a,h),xyz(b,h),xyz(c,h),xyz(d,h),0x41372d);
     trimLine(garden,b,c,h,.05,.126,gilt);
     edge(p(t,0),p(f,0),.89,1.568,h+.331);
     const [u,v]=p((t+f)/2,0);
     leafSpray(garden,u,h,v,.71+hash(j,s)*.691,.634,10,j+31*s);
     for(let n=0;n<3;n++){
      const z=v+hash(n,j)*.553-.28;
      garden.primitive(stoneG,u+.103*n,h+.474+hash(j,n)*.324,z,.096,.067,.091,j%4?0xeae4d0:0xd08370)
     }
    }
    const x=4.61*s,z=15.04;
    garden.panel(x,patio+.438,z,.244,.876,.154,bronze,brushed);
    garden.panel(x,patio+.075,z,.471,.15,.309,gilt,brushed,.035);
    garden.panel(x,patio+1.284,z,1.694,.91,.118,0x383f3a,brushed,.051);
    garden.panel(x,patio+1.749,z,1.662,.024,.12,light,fire);
    print(near,x,patio+1.303,z+.069,0,1.522,.568,s<0?'←  汐花水院':'寻光码头  ↑',s<0?'S C U L P T U R E':'B O A T S');
    wall(x,z,1.69,.241,patio,patio+1.77)
   }
   print(near,0,H+4.929,-10.481,0,4.34,.747,'寻 光 码 头　 ↑','S T A R B A Y     /     P I E R');
   print(near,0,H+4.929,10.481,PI,4.13,.747,'住 宅 北 街　 ↑','S O U T H     /     E X I T')
 }
 court();parkFar.end();
 // One twisted strip loops through the five tips, changing from patinated
 // bronze to polished brass. Raised hem and pin lights stay below eye level.
 const sculpture=group('公共艺术 · 潮眼',root,-22,patio,-6),metal=model(sculpture);
 lod(sculpture,-22,5,-6,174);
 const enamel=phong('孔雀釉 · 烤漆铜',0xffffff,98,0xb4a780,{vertexColors:true});
 function flower(){
  const x=-22,z=-6,y=patio;
  metal.disc(0,.113,0,5.384,.226,0x756759,travertine,80);
  metal.disc(0,.291,0,5.258,.167,0x425656,travertine,80);
  metal.disc(0,.386,0,5.01,.041,0x54878a,enamel,80);
  metal.hoop(0,.394,0,5.157,.109,gilt,brushed,'y',84);
  for(let j=0;j<5;j++)metal.hoop(0,.414+j*.005,0,2.383+j*.443,.016,j%2?light:gilt,j%2?fire:brushed,'y',74);
  for(let j=-5;j<=5;j++){
    const w=2*sqrt(5.31**2-j*j*.944);
    wall(x,z+j*.968,w,.982,y,y+.493);
  }
  wall(x,z,4.25,4.25,y,y+7.75);
  metal.disc(0,.712,0,1.842,.594,linen,travertine,48);
  metal.disc(0,.991,0,1.684,.155,gilt,brushed,48);
  const centre=t=>{
    const r=2.4+1.31*sin(5*t+.61);
    return new V(r*cos(t),3.868+2.43*cos(t*5)+.663*sin(t*2+.11),r*sin(t))
  };
  let bands=[[],[],[]];
  for(let j=0;j<=220;j++){
    const t=j*TAU/220,a=centre(t),u=centre(t+.001).sub(centre(t-.001)).normalize();
    const v=new V(0,1,0).cross(u).normalize().applyAxisAngle(u,t*3+.23),b=new V().crossVectors(u,v);
    for(let i=0;i<3;i++)bands[i].push(a.clone().addScaledVector(v,(i-1)*.767).addScaledVector(b,i===1?.18:0).toArray())
  }
  for(let i=0;i<2;i++){
    let A=bands[i],B=bands[i+1];
    let pos=[],idx=[];
    for(let j=0;j<220;j++){
      pos.push(...A[j],...B[j]);
      const b=j*2,e=(b+2)%440;idx.push(b,b+1,e+1,e+1,e,b)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    metal.primitive(g,0,0,0,1,1,1,i?0xb48853:0x218486,enamel);g.dispose();
    metal.pipe(i?B:A,.059,gilt,brushed,6,220);
  }
  metal.pipe(bands[1],.024,light,fire,5,220);
  for(let j=0;j<5;j++){
    const a=j*TAU/5;
    metal.pole([cos(a)*1.3,.99,sin(a)*1.3],[.313*cos(a),3.731,.313*sin(a)],.044,gilt,brushed,7);
    for(let i=0;i<9;i++){
      const t=a+i*.036,r=4.72;
      const path=Array.from({length:8},(_,n)=>{
        const f=n/7,d=r-f*1.379;
        return [cos(t)*d,.421+f*(1-f)*(.86+4.22*sin(PI*i/9)),sin(t)*d]
      });
      metal.pipe(path,.018,i%4?0xbceafa:0xfff0c8,i%4?glass:fire,4,9)
    }
  }
  const base=centre(3.68);
  metal.pole([0,1.01,0],base.toArray(),.131,bronze,brushed);
  metal.end();
  R8.action(X+x+5.98,y,Z+z,2.69,'潮眼 · 切换水院灯色',()=>{
    artHue=(artHue+1)%3;enamel.emissive.setHex([0x033434,0x541909,0x112058][artHue]);
    toast('潮眼　·　'+['水绿','朱砂','青金'][artHue]);chime()
  })
 }
 let artHue=0;enamel.emissive.setHex(0x033434);flower();
 detailCallbacks.push(()=>{enamel.emissiveIntensity=.64+nightMix.value*2.41;enamel.specular.setRGB(.59,.557,.43)});
 const pier=group('寻光码头',root),dock=model(pier);
 lod(pier,0,2,-38,158);
 function boardwalk(){
   // Below-deck fascia returns to the beach so a swimmer cannot wedge under a ramp.
   const top=s=>lerp(patio-.009,quay,clamp((s-31)/10,0,1));
   let n=132;
   for(let j=0;j<n;j++){
     let a=20+j/6,b=a+1/6,f=top(a),t=top(b),w=2.271;
     dock.face([-w,f,-a],[w,f,-a],[w,t,-b+.01],[-w,t,-b+.01],j%4?0xc4a986:0xd0b795,ipe);
     dock.face([-w,f-.035,-a+.001],[w,f-.035,-a+.001],[w,t-.035,-b-.001],[-w,t-.035,-b-.001],0x59483a,ipe);
     if(j%3===0)slab(0,-a-.25,2*w,.502,top(a+.25),3.67);
     for(let s of [-1,1]){
       dock.face([s*w,-1.6,-a],[s*w,f,-a],[s*w,t,-b],[s*w,-1.6,-b],0x605648,ipe);
       if(j%6===0){
         const p=[2.126*s,f+1.1,-a],q=[2.126*s,top(a+1)+1.1,-a-1];
         dock.pole([p[0],f,p[2]],p,.043,bronze,brushed,8);
         dock.pole(p,q,.053,0xc09f76,ipe,10);
         dock.face(p,q,[q[0],q[1]-.98,q[2]],[p[0],p[1]-.98,p[2]],0x95bbc4,glass);
         dock.pole([p[0],f+.084,p[2]],[q[0],top(a+1)+.084,q[2]],.026,light,fire,6);
         wall(p[0],-a-.5,.102,1.038,top(a+1)-.04,f+1.15);
         if(j%24===0){
           dock.disc(p[0],f+.12,p[2],.108,.24,gilt,brushed,12);
           dock.disc(p[0],f+1.21,p[2],.117,.174,light,fire,12);
           dock.disc(p[0],f+1.31,p[2],.153,.048,gilt,brushed,12)
         }
       }
     }
   }
   dock.panel(0,quay-.285,-46.5,8.08,.531,9.01,0x675643,ipe);
   slab(0,-46.5,8.08,9.005,quay,2.62);
   for(let j=0;j<54;j++)dock.panel(0,quay-.034,-42-(j+.5)/6,8.088,.068,.156,j%5?0xd1b28b:0xc5a781,ipe);
   for(let s of [-1,1]){
    for(let z of [-42.25,-46.5,-50.75]){
      dock.disc(s*3.821,-.382,z,.147,2.715,trim,brushed,14);
      dock.disc(s*3.821,.966,z,.188,.111,gilt,brushed,14);
      dock.disc(s*3.821,.863,z,.152,.064,light,fire,14);
      wall(s*3.821,z,.33,.33,-1,1.02)
    }
    for(let c of [2.881,3.632])dock.panel(c*s,quay+.006,-46.5,.041,.016,8.982,0xf3e7cf,travertine);
    dock.panel(4.06*s,quay-.061,-46.501,.126,.135,9.038,linen,plain,.023)
   }
   for(let j=0;j<4;j++){
     const y=quay-(j+1)*.168,z=-51.173-j*.352;
     dock.panel(0,y-.147,z,2.48,.294,.359,0xac936c,ipe);
     slab(0,z,2.48,.356,y,1.673)
   }
   // Catch the first riser at the swimmer's leading shoulder; an ordinary
   // slab alone is not selected when the swimmer's feet are 1.16 m below water.
   game.floor(X,Z-52.376,2.06,.671,0,quay-.672);
   for(let s of [-1,1]){
     dock.pipe([[1.201*s,quay,-50.702],[1.201*s,quay+.931,-50.702],[1.201*s,.826,-52.429],[1.201*s,-.112,-52.429]],.049,bronze,brushed,8,15);
     wall(s*1.201,-51.572,.12,1.85,-.14,1.624)
   }
   for(let z of [-44.02,-48.979]){
    dock.panel(-2.96,quay+.451,z,1.08,.262,2.765,linen,travertine,.068);
    dock.panel(-3.418,quay+.798,z,.145,.628,2.751,0xb38a5a,ipe,.051);
    wall(-2.96,z,1.103,2.795,quay,quay+1.101);
    for(let s of [-1,1])dock.panel(-2.96,quay+.198,z+s*1.106,.864,.39,.118,bronze,brushed);
    for(let j=0;j<8;j++)dock.panel(-3.36+j*.116,quay+.608,z,.101,.06,2.782,0xcea47c,ipe)
   }
   for(let s of [-1,1]){
    dock.disc(-2.873+s*.797,quay+1.59,-43.14,.059,3.181,bronze,brushed,12);
    wall(-2.873+s*.797,-43.14,.128,.128,quay,quay+3.16)
   }
   dock.panel(-2.873,quay+2.68,-43.14,2.274,.891,.127,0x334a48,brushed,.055);
   dock.panel(-2.873,quay+3.129,-43.14,2.263,.043,.179,gilt,fire);
   print(pier,-2.873,quay+2.69,-43.069,0,2.062,.612,'寻 光 码 头　→','S T A R B A Y    /    0 1');
   print(pier,-2.873,quay+2.69,-43.211,PI,2.021,.619,'汐 花 艺 廊　↑','G A L L E R Y   /   0 1');
   dock.end()
 }
 boardwalk();
 // The launch uses separate sheer and chine lines. The glass well remains
 // open below the waterline, so the game's live sea is visible underfoot.
 const craft=group('琉璃号 · 湖上电艇',root),hull=model(craft);
 const moor=[847.91,-886.63],boatID='lakeBoat10',id='lakeGallery10';
 function launch(){
  const profile=(u,dir,r,h)=>{
   const f=sin(u*PI*.5),g=.967-.305*u*u-.715*u**7+.054*(1-u);
   return [dir*(.19+.99*g)*r,h+.245*f**5+.065*(1-f)**5,2.806-5.957*u]
  };
  const pair=(a,b,h,c,t)=>hull.face(a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]],c,t);
  for(let s of [-1,1]){
   let prev;
   for(let j=0;j<=30;j++){
    const u=j/30,p=(r,h)=>profile(u,s,r,h);
    let row=[p(.525,-.317),p(.927,.09),p(.994,.156),p(1.008,.191),p(1.047,.425),p(1.057,.461),p(1.046,.594),p(1.057,.646),p(.856,.651),p(.856,.603),p(.824,.287),p(.818,-.103)];
    let c=[0x283c42,0xc2a479,linen,0x28545c,0x486973,0x1d444a,linen,0xbf8c59,gilt,linen,0x775836];
    if(prev){
     for(let k=0;k<row.length-1;k++)hull.face(prev[k],row[k],row[k+1],prev[k+1],c[k],k===7||k===10?ipe:k===8||k===1?brushed:plain);
     if(j>=22)hull.face(prev[8],row[8],[0,row[8][1],row[8][2]],[0,prev[8][1],prev[8][2]],0xc58e58,ipe)
    }
    prev=row;
    if(j===0||j===30){
     for(let k=0;k<7;k++){
       let a=row[k],b=row[k+1];
       hull.face(a,b,[0,b[1],b[2]],[0,a[1],a[2]],k===2||k===6?linen:k===4?gilt:0x265158,k===4?brushed:plain)
     }
     if(!j)pair([0,row[7][1],row[7][2]] ,row[7],.048,linen,plain)
    }
   }
   let curve=Array.from({length:16},(_,j)=>profile(j/15,s,1.052,.581));
   hull.pipe(curve,.029,gilt,brushed,7,32);
   hull.pipe(curve.map(([x,y,z])=>[x,y-.089,z]),.015,light,fire,5,30);
   for(let j=0;j<3;j++){
     let d=1.841-j*.737;
     hull.panel(s*.89,.48,d,.145,.391,.736,linen,wool,.071);
     hull.pole([s*1.203,.655,d],[s*1.211,.788,d],.018,gilt,brushed,7)
   }
   hull.pole([s*1.211,.79,.37],[s*1.211,.79,1.844],.032,gilt,brushed,8);
   // Coaming, bent glass windscreen and teak sole around the keel window.
   hull.panel(s*.71,.248,.17,.481,.069,3.019,0xc59869,ipe,.021);
   hull.panel(s*.455,.277,-.432,.051,.066,1.837,gilt,brushed);
   hull.panel(0,.273,-.432+s*.916,.92,.066,.048,bronze,brushed);
   for(let j=0;j<=5;j++){
     const p=j/5,q=(j+1)/5;
     let A=[s*.936*p,.596,-1.55+.437*p*p],B=[s*.936*q,.596,-1.55+.437*q*q];
     let C=[B[0],.987-.085*q,B[2]+.197],D=[A[0],.987-.085*p,A[2]+.197];
     if(j!==5){
       hull.face(A,B,C,D,0x9bc3c9,glass);
       hull.pole(A,B,.035,bronze,brushed,6);hull.pole(C,D,.027,gilt,brushed,6)
     }
     if(j===5||j===0)hull.pole(A,D,.025,gilt,brushed,7)
   }
   hull.pole([s*.558,.771,-2.038],[s*.558,.897,-2.038],.067,s<0?0xfa7a69:0x6fe3cb,luminous,11);
   hull.pole([s*.91,.634,1.898],[s*.93,.964,1.898],.043,gilt,brushed,10)
  }
  for(let s of [-1,1]){
    hull.panel(s*.671,.419,2.833,.352,.069,.037,gilt,brushed,.016);
    hull.panel(s*.671,.419,2.858,.278,.038,.011,light,fire);
    hull.pole([s*.694,.21,2.81],[s*.694,.18,3.058],.027,bronze,brushed);
  }
  hull.panel(0,.199,3.021,1.792,.071,.36,0xad8664,ipe,.034);
  hull.panel(0,.436,-1.484,1.692,.475,.081,0x46645c,ipe,.033);
  hull.panel(0,.667,-1.49,1.689,.039,.091,gilt,brushed);
  hull.panel(0,.265,-.434,.9,.028,1.808,0x7ccdd1,glass);
  hull.panel(0,.236,1.421,1.782,.068,1.922,0xc59869,ipe);
  hull.panel(0,.4,2.191,2.051,.436,1.014,linen,plain,.124);
  for(let i=-3;i<=3;i++)hull.panel(i*.289,.662,2.175,.281,.161,1.01,i%2?0xe9dac1:0xf7edd7,wool,.067);
  hull.panel(0,.838,2.497,1.948,.22,.335,0x426c74,wool,.109);
  hull.panel(0,.44,.754,.95,.364,.663,0x986945,ipe,.051);
  hull.panel(0,.639,.742,1.036,.159,.764,linen,wool,.072);
  hull.panel(0,.853,1.039,1.108,.542,.158,0x3c6568,wool,.076,[-.172,0,0]);
  for(let s of [-1,1])hull.panel(.497*s,.691,.712,.094,.372,.758,linen,wool,.046);
  hull.panel(0,.572,-.238,.886,.144,.356,0x865737,ipe,.064);
  hull.pole([0,.535,-.282],[0,.859,.028],.053,bronze,brushed,10);
  let wheel=new T.TorusGeometry(.224,.023,8,30);
  hull.primitive(wheel,0,.849,.027,1,1,1,0xd2a877,brushed,[-.684,0,0]);wheel.dispose();
  for(let j=0;j<3;j++){
   let a=j*TAU/3+.458;
   hull.pole([0,.849,.027],[.223*cos(a),.849+.173*sin(a),.027-.141*sin(a)],.012,bronze,brushed,6)
  }
  for(let s of [-1,1]){
    hull.panel(s*.279,.677,-.209,.188,.047,.141,trim,brushed,.021,[-.33,0,0]);
    hull.panel(s*.279,.708,-.192,.146,.01,.098,0xb7d4c8,luminous,0,[-.33,0,0])
  }
  hull.end();craft.position.set(moor[0]-X,0,moor[1]-Z)
 }
 launch();
 // Remove the parked hull when the launch departs. This also keeps an
 // arriving swimmer out from between the seats without blocking the swim steps.
 let castOff=null;
 function secureBoat(){
   if(castOff)return;
   const sections=[[1.41,2.384,2.751],[-.739,2.213,1.62],[-2.056,1.618,1.131],[-2.847,.834,.734]];
   const remove=sections.map(([z,w,d])=>liveBlock(moor[0],moor[1]+z,w,d,0,-.33,1.126,'lakeLaunch'));
   castOff=()=>{for(let release of remove)release();castOff=null}
 }
 secureBoat();
 // Five glass water lilies and a radial light fountain. The activity reuses
 // Trips' input, album, HUD and teardown. Free sailing never changes island time.
 const blooms=[[864,-931,'汀'],[898,-1044,'岚'],[986,-1085,'月'],[1075,-1019,'影'],[1009,-948,'澜']];
 const festival=group('五瓣回声',root),colors=[0x9ef5f0,0xf2d793,0xe1d2ff,0xffb9a9,0xa7deff];
 const marks=[];
 const glow=R8.canvasTexture(96,96,p=>{
   let g=p.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.19,'rgba(255,255,255,.46)');
   g.addColorStop(.46,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');
   p.fillStyle=g;p.fillRect(0,0,96,96)
 },'湖上微光');
 const flare=new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xffda9d});
 function blossom(x,z,c){
   const g=group('水上花灯',festival,x-X,.061,z-Z),m=model(g,false);
   for(let n=0;n<5;n++){
     const a=n*TAU/5;
     const petal=(j,r)=>{
       const t=j/14,theta=a+r*.435*sin(PI*t),d=.328+2.15*t;
       return [d*cos(theta),.011+.29*sin(PI*t)+.66*t**5-.126*abs(r),d*sin(theta)]
     };
     for(let j=0;j<14;j++){
       for(let s of [-1,1])m.face(petal(j,s),petal(j+1,s),petal(j+1,0),petal(j,0),s<0?c:0xfff1b7,luminous);
     }
   }
   m.end();const spark=new T.Sprite(flare);
   spark.position.y=.698;g.add(spark);
   return {g,spark}
 }
 for(let i=0;i<5;i++)marks.push(blossom(...blooms[i].slice(0,2),colors[i]));
 const fountain=group('花潮 · 弧光喷泉',festival),streams=model(fountain,false);
 for(let i=0;i<5;i++){
   const t=i*TAU/5;
   for(let j=-5;j<=5;j++){
    let a=t+j*.078,h=6.83-abs(j)*.903;
    let p=Array.from({length:18},(_,k)=>{
      let f=k/17,r=3.17+8.73*f;
      return [r*cos(a+f*.17),.084+4*h*f*(1-f),r*sin(a+f*.17)]
    });
    streams.pipe(p,j%2?.016:.029,j%3?colors[i]:0xffefc5,luminous,5,28)
   }
 }
 streams.end();
 const litZones=group('水下花瓣',festival);
 const shine=new T.MeshBasicMaterial({map:glow,color:0x57cee1,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const stampGeometry=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 for(let i=0;i<5;i++)for(let r of [3.4,11.87]){
   const a=i*TAU/5+(r>5?.17:0),g=new T.Mesh(stampGeometry,shine);
   g.position.set(r*cos(a),.096,r*sin(a));g.scale.setScalar(r>5?6.41:5.51);litZones.add(g)
 }
 const wash=group('尾迹',craft),foam=model(wash,false);
 const shimmer=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
 for(let s of [-1,1])for(let j=0;j<330;j++){
   const v=j/330,spread=hash(s,j),a=s*(1.061+v*2.64+.91*spread*(.46+v)),z=.24+v*10.416;
   const w=.018+hash(j,23)*.101,len=.056+hash(j,71)*.475;
   let tint=new T.Color(j%2?0x87eeeb:0xd2f5f6).multiplyScalar(1.13*(1-v)**1.29);
   foam.face([a,.092,z],[a+w,.094,z+.053],[a+s*.27*len+w*.7,.089,z+len],[a+s*.27*len,.091,z+len],tint,shimmer)
 }
 foam.end();
 const flecks=new T.BufferGeometry(),sparkleCount=396;
 const points=new Float32Array(sparkleCount*3),hues=new Float32Array(sparkleCount*3);
 for(let j=0;j<sparkleCount;j++)new T.Color(colors[j%5]).toArray(hues,j*3);
 flecks.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
 flecks.setAttribute('color',new T.BufferAttribute(hues,3));
 const drops=new T.Points(flecks,new T.PointsMaterial({map:glow,size:.669,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true}));
 drops.frustumCulled=false;drops.name='湖花光尘';festival.add(drops);
 let sailing=null;
 function float(t){
   const s=sailing;
   craft.visible=!!s||hypot(cam.position.x-moor[0],cam.position.y,cam.position.z-moor[1])<145;
   festival.visible=!!s;
   if(!craft.visible)return;
   let speed=abs(s?.speed||0)/14;
   craft.position.set((s?.x??moor[0])-X,.023*sin(t*1.93)+.021*speed,(s?.z??moor[1])-Z);
   craft.rotation.set(.009*sin(t*1.23)+speed*.021,-(s?.heading||0),.013*sin(t*1.562)-(s?.lean||0)*.092,'YXZ');
   wash.visible=speed>.04;
   shimmer.opacity=.08+speed*.45;wash.position.z=.342*sin(8*t);
   wash.rotation.x=-craft.rotation.x;
   if(!s)return;
   for(let i=0;i<5;i++){
     const {g,spark}=marks[i],d=hypot(s.x-blooms[i][0],s.z-blooms[i][1]);
     const scale=.82+.102*sin(2*t+i);
     g.rotation.y=i+t*.191;g.visible=i>=s.index;
     g.scale.setScalar(scale*smooth(4.09,7.6,d));
     spark.scale.setScalar(i===s.index?5.8:2.9);
     spark.position.y=i===s.index?1.32+.338*sin(2*t):.45
   }
   const live=(s.index===5||s.burst>0)&&hypot(s.x-s.fx,s.z-s.fz)<151;
   litZones.visible=fountain.visible=live;drops.visible=live;
   if(live){
    let full=s.index===5,tt=s.t-s.last;
    let open=smooth(0,.683,tt)*(full?1:1-smooth(1.6,2.42,tt));
    fountain.position.set(s.fx-X,0,s.fz-Z);
    fountain.rotation.y=.24*t;litZones.position.copy(fountain.position);litZones.rotation.y=.24*t;shine.opacity=open*.85;fountain.scale.set(1,open*(.85+.201*sin(t*2.8)),1);
    for(let i=0;i<sparkleCount;i++){
     const a=i%5*TAU/5+(hash(i,20)-.5)*.91+.24*t,f=(hash(i,93)+t*.542)%1,r=3.263+f*8.942;
     points[i*3]=s.fx-X+r*cos(a+f*.2);
     points[i*3+1]=.072+open*(.91+hash(i,22)*6.34)*4*f*(1-f);
     points[i*3+2]=s.fz-Z+r*sin(a+f*.2)
    }
    flecks.attributes.position.needsUpdate=true
   }
 }
 game.tick(float);float(0);
 detailCallbacks.push(camera=>{
  const p=camera.position;
  craft.visible=!!sailing||hypot(p.x-moor[0],p.y,p.z-moor[1])<145
 });
 function navigable(x,z){
   return x>745&&x<1222&&z> -1266&&z< -824&&coast(x,z)>3.667&&
      !(x>834.4&&x<847.634&&z> -895.724)
 }
 // Plan on the live signed distance field. A route around a headland is
 // required only if the helm was taken to the far side of a petal.
 function route(s,goal){
    const direct=(a,b)=>{
      const len=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/1.69);
      for(let j=1;j<=len;j++)if(!navigable(...cp(a,b,j/len)))return false;
      return true
    };
    const start=[s.x,s.z];
    if(direct(start,goal))return [goal];
    const nodes=[start,goal,[950,-1006],[869,-960],[845,-919],[847.91,-899],[826,-918],[1030,-996],[1022,-1079],[975,-985],[903,-1009],[1002,-943],[1038,-891]];
    const parents=new Map([[start,null]]),queue=[start];
    for(let a of queue){
      if(a===goal)break;
      for(let b of nodes)if(!parents.has(b)&&direct(a,b)){parents.set(b,a);queue.push(b)}
    }
    let sequence=[];
    if(parents.has(goal))for(let p=goal;p!==start;p=parents.get(p))sequence.unshift(p);
    return sequence
 }
 function start(){
   if(Trips.active||state.ride)return;
   const s={kind:'lake10',title:'星湾湖 · 五瓣寻光',x:moor[0],z:moor[1],heading:.039,speed:0,index:0,lean:0,pad:true,
    burst:0,last:-20,view:0,guide:false,course:[],wait:0,edge:0,angled:0,pan:0,tilt:0};
   const setGuide=on=>{
     s.guide=!!(on&&s.index<5);
     if(s.guide){
       s.course=route(s,blooms[s.index]);
       if(!s.course.length){s.guide=false;toast('这里水浅，请先驶向湖心。',2.2)}
     }
   };
   function advance(dt,input){
     const manual=abs(input.h)>.07||abs(input.v)>.07;
     if(manual){s.guide=false;s.wait=0}
     let h=input.h,v=input.v;
     if(s.guide&&s.course.length){
       let [x,z]=s.course[0],d=hypot(x-s.x,z-s.z);
       if(d<3.2&&s.course.length>1){s.course.shift();[x,z]=s.course[0]}
       const delta=shortAngle(Math.atan2(x-s.x,s.z-z)-s.heading);
       h=clamp(delta*2.63,-1,1);v=1-smooth(.26,1.31,abs(delta))
     }
     s.heading=shortAngle(s.heading+dt*h*(1.71-.48*min(1,abs(s.speed)/13)));
     s.lean+=((h*s.speed/14)-s.lean)*(1-Math.exp(-dt*4.62));
     let target=v*(v<0?4.81:13.94);
     if(keys.has('Space')||s.wait>0)target=0;
     const drag=keys.has('Space')||s.wait>0?6.6:abs(target)<abs(s.speed)?2.32:1.51;
     s.speed+=(target-s.speed)*(1-Math.exp(-dt*drag));
     let a=s.x+sin(s.heading)*s.speed*dt,b=s.z-cos(s.heading)*s.speed*dt;
     if(navigable(a,b)){s.x=a;s.z=b}
     else{s.speed=0;s.edge=1.18;s.guide=false}
     if(s.index<5){
       let [x,z]=blooms[s.index];
       if(hypot(x-s.x,z-s.z)<6.38){
         s.index++;s.fx=x;s.fz=z;s.burst=2.411;s.last=s.t;chime();
         if(s.index===5){
           s.fx=s.x;s.fz=s.z;
           s.guide=false;s.wait=2;s.speed*=.22;s.view=2;s.pan=0;s.tilt=0;
           toast('五盏水灯全部点亮，花潮开了。可按 F 纪念。',3.36)
         }else if(s.guide)setGuide(true)
       }
     }
   }
   function update(dt,input){
     const n=max(1,Math.ceil(dt*60));
     for(let j=0;j<n;j++)advance(dt/n,input);
     s.wait=max(0,s.wait-dt);s.edge=max(0,s.edge-dt);s.burst=max(0,s.burst-dt);
     const done=s.index===5,[x,z,name]=blooms[min(s.index,4)],dist=hypot(x-s.x,z-s.z);
     const dir=shortAngle(Math.atan2(x-s.x,s.z-z)-s.heading);
     const direction=abs(dir)<.135?'直行':(dir>0?'向右 ':'向左 ')+Math.round(abs(dir)/rad)+'°';
     const line=done?'花潮 · 五瓣齐开':(s.index+1)+' / 5　'+name+'　'+Math.round(dist)+' m　'+direction;
     const hint=s.edge?'已到浅水区，请转向湖心或倒船。':done?'拖动环顾水幕，或继续自由驾驶。':s.guide?'正在自动领航。推动摇杆或按 W A S D 接管。':'W / S 进退　A / D 转向　靠近花灯点亮湖面';
     Trips.status(line,hint,s.index/5);
     P.x=s.x;P.y=.288;P.z=s.z;P.yaw=s.heading;P.pitch=-.15;
     state.speed=abs(s.speed)
   }
   s.buttons=[
    ['KeyE',()=>s.index===5?'再玩一次':s.guide?'手动驾驶':'自动领航',()=>{
      if(s.index===5){s.index=0;s.burst=0;s.wait=0;s.view=0;s.tilt=s.pan=0}
      setGuide(!s.guide)
    },'main'],
    ['KeyC',()=>['驾驶位','看全景','跟拍'][s.view],()=>{s.view=(s.view+1)%3;s.tilt=s.pan=0;optics.reset()}],
    ['KeyF','留影',()=>Trips.snapshot(s.index===5?'星湾湖 · 五瓣齐开':'琉璃号 · 湖上寻光')],
    ['KeyQ','回码头',()=>Trips.leave()]
   ];
   s.enter=()=>{castOff?.();sailing=s;update(0,{h:0,v:0});float(state.time)};
   s.tick=update;
   s.lens=()=>{
     const a=s.heading+s.pan;
     if(s.view===1){
       const pt=new V(s.x-.451*sin(s.heading),1.473+.023*sin(state.time*1.93),s.z+.451*cos(s.heading));
       Trips.camera(pt.x,pt.y,pt.z,a,s.tilt-.133,69,-s.lean*.035);return
     }
     const top=s.view===2;
     let l=(top?23.4:8.841)*max(1,innerHeight/innerWidth*(top&&s.index===5?.892:.764)),h=top?12.82:3.65;
     const angle=a+(top?1.81:0);
     const lightShow=top&&s.index===5&&hypot(s.x-s.fx,s.z-s.fz)<13;
     const targetX=lightShow?s.fx:s.x,targetZ=lightShow?s.fz:s.z;
     let eye=new V(targetX-sin(angle)*l,h+clamp(-s.tilt,-.256,.83)*l,targetZ+cos(angle)*l);
     if(eye.x<856&&eye.x>830&&eye.z> -897&&eye.z< -863)eye.y=max(4.29,eye.y);
     const focus=new V(targetX+sin(a)*(top?0:1.83),lightShow?2.461:.911,targetZ-cos(a)*(top?0:1.83));
     Trips.gaze(eye,focus,top?56:61)
   };
   s.cast=t=>{
     const rider=partnerModels[state.seat];rider.root.visible=s.view!==1;
     if(!rider.root.visible)return;
     rider.root.position.copy(craft.localToWorld(new V(0,.766-.49*rider.scale,.681)));
     rider.root.rotation.set(-craft.rotation.x,PI-s.heading,-craft.rotation.z,'YXZ');
     rider.pose(t,0,false,'滑车')
   };
   s.exit=boatID;
   s.free=()=>{sailing=null;secureBoat();float(state.time)};
   return Trips.begin(s)
 }
 Trips.point(id,'星湾湖 · 汐花艺廊',X,patio,Z+17,0,.127,'穿过大堂去码头。右侧电梯通往版画展和顶层茶席，西庭可看光影雕塑。',6);
 Trips.point(boatID,'星湾湖 · 寻光码头',X,quay,Z-44,.915,-.149,'登上琉璃号，自驾追寻五盏水灯。夜晚能看见湖心光瀑。',5);
 R8.action(X+1.701,quay,Z-46.129,4.44,'驾驶琉璃号 · 五瓣寻光',start,()=>!state.swim&&P.y>.44);
 R8.action(moor[0],-.795,moor[1],4.44,'从水中登上琉璃号',start,()=>state.swim&&!sailing);
 Trips.shortcuts[boatID]=start;
 shell.end();detail.end();far.end();hall.end();tea.end();garden.end();
 return {root,point:id,pier:boatID}
})();
