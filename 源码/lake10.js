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
 lod(deck,0,26,0,390);lod(join,0,26,0,162);lod(near,0,4,0,85);lod(proxy,0,26,0,1500,390);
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
       if(k&&abs(w-9.5)>4.9){
        const A=curtain[i],B=curtain[(i+1)%40];
        const v=hash(k,i),f=.21+.28*v;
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
   Trips.pick('汐花艺廊 · '+(k+1)+' 层','出梯正对湖岸版画。沿两侧门洞进入工作室，朝湖走到环台。顶层有茶席和镜台。',choices.map(n=>[
     (n+1)+'F　'+names[n],n===k?'所在楼层':!n?'南门到住宅北街，北门到寻光码头':n===11?'点茶、看湖、拍纪念照':studios.levels[n].highlights.join(' · '),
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
 // Every plate is present simultaneously. An additional full-resolution proof follows the eye.
 const show=group('版画室 · 水印',root);
 const art=model(show);
 const motifs=['','晴空把最浅的一抹蓝，留在云的影子里。','黄昏时最先听见风的是芦苇。','驳岸边的帆收起了今天的风。','雨后的山脊，从背光面一点点显出来。','潮线的细白，正好画出石头之间的空隙。','第一道波纹擦过无人停泊的栈桥。','夕阳沿着湖岸，慢慢沉进水纹。','远处的灯被雨拉成了一行细长的线。','天刚入夜，水面的颜色比天空更深。','月亮升起时，五片水湾共用一道倒影。'];
 const mainPrint=R8.canvasTexture(960,516,()=>{},'湖岸十景 · 水印版画');
 function reprint(k,ink=mainPrint,small=false){
   const ctx=ink.image.getContext('2d'),w=960,h=516;
   ctx.save();ctx.scale(ink.image.width/w,ink.image.height/h);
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
   if(!small){const pixels=ctx.getImageData(0,0,w,h);
   for(let i=0;i<pixels.data.length;i+=4){let q=(hash(i,k)-.5)*30;for(let j=0;j<3;j++)pixels.data[i+j]+=q}
   ctx.putImageData(pixels,0,0)}
   ctx.fillStyle='#f6edda';ctx.fillRect(31,39,46,118);
   ctx.fillStyle='#203a40';ctx.font='23px "Songti SC",serif';ctx.fillText(names[k][0],42,73);ctx.fillText(names[k][1],42,103);
   ctx.fillStyle='#af4b37';ctx.fillRect(43,119,22,22);ctx.fillStyle='white';ctx.font='14px Georgia';ctx.fillText(String(k).padStart(2,'0'),46,135);
   ctx.restore();ink.needsUpdate=true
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
    const proof=R8.canvasTexture(320,172,()=>{},'湖岸十景 · '+names[k]);
    reprint(k,proof,true);
    R8.printOn(join,proof,-5.432,y+1.612,0,3.918,2.106,PI/2);
    for(let v of [-1,1]){
     detail.panel(-2.936,y+.197,v*1.979,1.89,.394,.558,0x7e6249,oak);
     detail.panel(-2.936,y+.471,v*1.979,2,.17,.63,palette[k],wool);
     wall(-2.936,v*1.979,2,.63,y,y+.584);
     detail.panel(-3.9,y+3.55,v*1.47,.071,.089,4.74,bronze,brushed);
     detail.panel(-3.9,y+3.485,v*1.47,.06,.047,4.69,light,fire)
    }
    R8.action(X-3.28,y,Z,2.15,'赏画 · '+names[k],()=>Trips.pick('湖岸十景　/　'+names[k],motifs[k],[
      ['正对画幅','退到画前，按 P 拍下这幅版画。',()=>placeAt(-3.18,y,0,-PI/2,0)],
      ['下一层展览',names[k===10?1:k+1],()=>placeAt(-1.22,floors[k===10?1:k+1],0,-PI/2,0)],
      ['回电梯','选择其他楼层',()=>placeAt(1.36,y,0,PI/2,0)]
    ]),()=>abs(P.y-y)<1&&P.x>X-5.43)
  }
  R8.printOn(show,mainPrint,-5.411,1.612,0,3.918,2.106,PI/2);
  for(let s of [-1,1]){
    art.panel(-2.936,.566,1.979*s,1.973,.038,.619,linen,wool,.017);
    for(let j=-1;j<=1;j++)art.panel(-2.936+j*.385,.589,1.979*s,.029,.011,.595,bronze,wool);
    for(let j=-1;j<=1;j++){
      art.pole([-3.9,3.5,s*1.47+j*1.29],[-4.1,3.307,s*1.47+j*1.29],.08,trim,brushed);
      art.pole([-4.1,3.307,s*1.47+j*1.29],[-4.11,3.297,s*1.47+j*1.29],.066,light,luminous)
    }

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
 lod(terrace,0,49,0,81);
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
   pot(tea,4.18*s,roofY,7.52,1.32,87+s)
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
 const studios=lakeRooms104({root,X,Z,floors,names,palette,wall,glass,fire,shop});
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
 return {root,point:id,pier:boatID,studios}
})();

// 星湾湖 · 十间工坊。仅用原场馆的坐标、光照、交互和 Blender 云庭器物。
// k 是从 0 开始的真实楼板索引。局部 −Z 朝湖，+Z 通南街。所有尺寸以米计。
function lakeRooms104(kit){
 'use strict';
 const {root,X,Z,floors,names,palette,wall,glass,fire}=kit;
 const {group,model,plain,brushed,oak,travertine,wool,hash}=R8;
 const half=PI*.5,sides=[-1,1],ink=0x203d41,pine=0x426761,paper=0xf4ebda,cedar=0xb77c4c,walnut=0x714933,
  honey=0xe9bb73,gold=0xc99d62,cream=0xe8d9bc,tea=0xbd6148,blue=0x458397,azure=0x78bac1,iron=0x273034;
 // Light from the cove and from the water-facing windows. Shared vertex batches
 // keep world positions and occlusion in the host shader, even when packed.
 const finishes=new Map();
 function finish(base,key){
   if(finishes.has(base))return finishes.get(base);
   const m=base.clone(),shade=base.onBeforeCompile;
   m.name='汐花 · '+key;m.customProgramCacheKey=()=> 'petal104/'+key;
   m.onBeforeCompile=function(s,...rest){
    shade.call(this,s,...rest);s.uniforms.starEvening=nightMix;
    s.vertexShader='varying vec3 bayLocal104;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       bayLocal104=position;`);
    s.fragmentShader='varying vec3 bayLocal104; uniform float starEvening;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 wing=abs(bayLocal104.xz);
       float floorH=bayLocal104.y<8.29?bayLocal104.y-1.82:mod(bayLocal104.y-8.3+.01,4.12)-.01;
       float cove=exp(-1.75*abs(floorH-2.34)-1.22*abs(wing.y-2.86));
       float shore=smoothstep(2.5,6.4,wing.y)*(.5+.5*max(0.,normal.y));
       vec3 lamp=mix(vec3(.157,.121,.085),vec3(.58,.36,.193),starEvening);
       float mask=.67+.33*smoothstep(0.,.39,floorH);
       outgoingLight=outgoingLight*mask+diffuseColor.rgb*(lamp*(.58+1.94*cove)+shore*vec3(.124,.17,.183))*mask;
       #include <opaque_fragment>`)
   };
   finishes.set(base,m);return m
 }
 const M=finish(plain,'釉面'),W=finish(oak,'木作'),C=finish(wool,'织物'),G=finish(brushed,'铜件'),S=finish(travertine,'石材');
 const program=[
  ['寄存廊','艺廊书店','导览台','印章台'],
  ['纸浆池','透光纸样','纤维库','提起抄纸帘','水从竹帘间落下，纸浆在网面留下一层薄白。'],
  ['织席坊','草木标本','经线库','推送木梭','梭子穿过两排经线，赭色纬线压进芦青的纹理。'],
  ['船模室','帆样间','舷窗书房','调转风帆','转动船台，比较同一张帆迎风和侧风的轮廓。'],
  ['等高线室','岩层切片','地图档案','分开山体切片','托盘升起，湖心山脊露出逐层缩小的等高线。'],
  ['石印间','拓片架','石样库','压印石版','拉下压梁，湿纸紧贴版面。再按一次，抬起压板。'],
  ['波纹实验台','水位标尺','湖水观测室','拨动造浪轮','曲柄起转，连杆把一圈转动变成一列起伏的波峰。'],
  ['调色间','透色屏','颜料库','旋转滤色轮','琥珀、珊瑚与蓝紫的滤片轮流经过灯前。'],
  ['雨声室','唱片陈列','声音档案','转动雨盘','铜色标记在唱针下掠过，密密的同心刻槽像湖面的雨圈。'],
  ['蓝晒室','晾片架','洗印间','切换曝光灯','深蓝色在光下浮现，叶脉留下纸张本来的颜色。'],
  ['月相仪','星图室','观测间','运行月相仪','让月球绕行一周，从侧面观察明暗交界的移动。'],
  ['茶器室','备茶间','窗畔茶座','集印册']
 ];
 // Colour walls, opening centres, side return and shelving orientation are authored per floor.
 const form=[
  null,[1,4.64,4.17,1.86,.68,0],[-1,4.21,4.89,1.56,.31,1],
  [1,4.51,4.02,2.05,.89,2],[-1,4.06,4.79,1.62,.52,0],
  [-1,4.41,4.15,1.73,.99,2],[1,4.11,4.59,1.59,.44,1],
  [-1,4.66,4.24,1.92,.81,1],[1,4.03,4.71,1.61,.22,0],
  [-1,4.23,4.52,1.56,1.31,2],[1,4.72,4.21,2.05,.56,0]
 ];
 const levels=[],motors=[],collected=new Set(),furniture=[],nearParts=[];
 const fabrics=group('汐花 · 连续内墙与工坊',root),body=model(fabrics,false);
 const rooms=group('汐花 · 工坊家具与操作台',root);

 const mix=(a,b,v)=>new T.Color(a).lerp(new T.Color(b),v).getHex();
 const point=(x,y,z,a=0)=>({x:X+x,y,z:Z+z,yaw:a,pitch:-.08});

 function sign(g,x,y,z,w,h,a,text,sub){
   const map=R8.signTexture(512,Math.round(512*h/w),(p,W,H)=>{
      p.fillStyle='#18383a';p.fillRect(0,0,W,H);
      p.strokeStyle='#b68a54';p.lineWidth=3;p.strokeRect(7,7,W-14,H-14);
      p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fff2d4';
      p.font='600 '+Math.round(H*(sub?.455:.58))+'px "Songti SC","PingFang SC",serif';
      p.fillText(text,W/2,H*(sub?.38:.51),W-45);
      if(sub){p.fillStyle='#f1be78';p.font='500 '+Math.round(H*.206)+'px Georgia,"PingFang SC",sans-serif';p.fillText(sub,W/2,.763*H,W-46)}
   },text);
   const o=R8.printOn(g,map,x,y,z,w,h,a);
   o.userData.signRange10=52*52;o.onBeforeRender=R8.signCache.read
 }
 function board(m,x,y,z,w,h,d,c,t=W,a=0,r=0){m.panel(x,y,z,w,h,d,c,t,r,a?[0,a,0]:null)}
 function panel(...args){board(body,...args)}
 function rod(m,p,q,r,c=gold,t=G,n=8){m.pole(p,q,r,c,t,n)}
 function books(m,x,y,z,w,key,dir=1){
    const n=Math.floor(w/.077),dy=[0x597879,0xd29b57,0x254958,0xeee0bc,0xa75742,0x809884];
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*.077,h=.171+hash(j+11,key)*.127,col=dy[(key+j*11)%6];
      board(m,u,y+h/2,z,.071,h,.197,col,C);
      board(m,u,y+h*.733,z+dir*.102,.054,.017,.01,j%3?cream:tea,M)
    }
 }
 function dish(m,x,y,z,r,h,tone,n=16){
   const p=[[.42,0],[.61,.09],[.72,.29],[.85,.78],[1,.95],[.995,1],[.879,.957],[.72,.65],[.5,.32],[0,.29]];
   const at=(a,[u,v])=>[x+r*u*cos(a),y+h*v,z+r*u*sin(a)];
   for(let i=0;i<n;i++)for(let j=1;j<p.length;j++){
     const a=TAU*i/n,b=TAU*(i+1)/n;
     if(p[j][0]===0)continue;
     m.face(at(a,p[j-1]),at(a,p[j]),at(b,p[j]),at(b,p[j-1]),j===5?gold:tone,j===5?G:M)
   }
   m.disc(x,y+.317*h,z,r*.51,.011,tone,M,n)
 }
 function build(k){
   const y=floors[k],isHall=!k,isRoof=k===11,high=isHall?5.968:isRoof?3.06:3.608;
   const tint=palette[k],deep=mix(ink,tint,.18),soft=mix(paper,tint,.205);
   const record={floor:k+1,name:names[k],highlights:program[k].slice(0,2),y,arrival:point(1.72,y,0,-half),rooms:[],doors:[],activities:[],fixtures:[]};
   levels.push(record);
   const sub=group('汐花 · '+(k+1)+'F '+names[k],rooms),fine=model(sub,false);
   nearParts.push({sub,y,high});
   const room=(name,x,z,yaw=0)=>record.rooms.push({name,...point(x,y,z,yaw)});
   function fixed(x,z,w,d,h,kind='fixture',lo=0,a=0){
     wall(x,z,w,d,y+lo,y+h,a,kind);
     record.fixtures.push({x,z,w,d,lo,h,a,kind})
   }
   function act(x,z,range,title,fn,weight=.05){
     const a=R8.action(X+x,y,Z+z,range,title,fn,()=>abs(P.y-y)<.78,weight);
     a.reach10=Interaction10.access;
     record.activities.push({title,range,...point(x,y,z)});return a
   }
   const B=(x,h,z,w,v,d,c,t=W,a=0)=>panel(x,y+h,z,w,v,d,c,t,a);
   const F=(x,h,z,w,v,d,c,t=W,a=0,r=0)=>board(fine,x,y+h,z,w,v,d,c,t,a,r);
   function piece(key,x,z,a=0,h=0,scale=1){
     furniture.push({key,x,z,a,y:y+h,s:scale,k})
   }
   function cabinet(x,z,w,h,d,dir,type=0){
     B(x,.058,z,w-.133,.116,d-.081,walnut);B(x,(h+.065)*.5,z,w,h-.065,d,type?deep:cedar);
     B(x,h+.036,z,w+.05,.072,d+.045,paper,S);
     const count=Math.max(2,Math.ceil(w/.604)),step=(w-.067)/count;
     for(let j=0;j<count;j++){
       const u=x+step*(j-(count-1)/2);
       B(u,h*.526,z+dir*(d*.5+.012),step-.018,h-.144,.024,j%2?soft:cream,W);
       F(u,h*.74,z+dir*(d*.5+.057),.144,.018,.075,gold,G)
     }
     fixed(x,z,w+.052,d+.102,h+.072);
     return h+.072
   }
   // A real full-height crosswall with an open architrave. Upper glazed panels
   // have solid sills and a head fixed to the structure. No invisible door.
   function partition(x,z,w,d,col=soft,H=high,kind='partition'){
     B(x,H/2,z,w,H,d,col,M);
     B(x,.077,z,w+.021,.154,d+.022,walnut);
     B(x,H-.072,z,w+.021,.144,d+.022,deep);
     fixed(x,z,w+.016,d+.016,H,kind)
   }
   function gateway(x,a,b,center,width,side,style=0,head=2.49){
     const lo=center-width/2,hi=center+width/2;
     for(const [l,r] of [[a,lo],[hi,b]]){
      const z=(l+r)/2,d=r-l;if(d<.007)continue;
      if(style===1&&d>.49){
        B(x,.414,z,.144,.828,d,deep,W);
        B(x,(high+.83)/2,z,.035,high-.83,d,0x96b7bd,glass);
        B(x,.862,z,.228,.066,d,honey,W);
        for(const u of [l+.029,r-.029])B(x,high/2,u,.16,high,.063,deep,G);
        B(x,high-.099,z,.213,.198,d,cedar,W);fixed(x,z,.186,d,high,'glass')
      }else{
        partition(x,z,.165,d,style===2?deep:soft);
        if(d>.344)for(let j=0;j<Math.floor(d/.154);j++)B(x+side*.094,1.412,l+.089+j*.154,.032,2.488,.046,style===2?cedar:walnut)
      }
     }
     B(x,(high+head)/2,center,.17,high-head,width,style===2?deep:soft,M);
     fixed(x,center,.172,width,high,'partition',head);
     for(let t of [lo,hi]){
       B(x,head/2,t,.23,head,.084,walnut);
       B(x+side*.122,head/2,t,.016,head,.036,gold,G);
       fixed(x,t,.238,.089,head,'partition')
     }
     B(x,head+.067,center,.24,.134,width+.085,walnut);
     B(x,head+.011,center,.25,.022,width-.085,0xffe5b7,fire);
     B(x,.006,center,.27,.012,width-.081,gold,G);
     record.doors.push({x,z:center,width:width-.089,head,world:point(x,y,center,side*half)})
   }
   function title(x,z,side,txt,subtext){
     B(x,2.852,z,.095,.442,1.424,gold,G);
     sign(sub,x+side*.058,y+2.852,z,1.368,.39,side*half,txt,subtext)
   }
   function ceiling(x,z,w,d,level=high){
    const h=level-.117;
    B(x,h,z,w,.224,d,deep);
    B(x,h-.126,z,w-.23,.044,d-.215,0xffe7ba,fire);
    B(x,h-.161,z,w-.346,.043,d-.335,soft,M);
    for(let i=-2;i<=2;i++)F(x+i*(w-.691)/5,h-.208,z,.047,.06,d-.367,cedar)
   }
   function lamp(x,z,len,r){
     const top=y+high,lo=top-len;
     rod(body,[x,lo,z],[x,top,z],.017,walnut);
     body.disc(x,top-.032,z,.141,.064,gold,G,12);
     body.disc(x,lo,z,r,.073,deep,G,18);
     body.disc(x,lo-.042,z,r*.82,.022,0xffe5be,fire,18);
     fine.hoop(x,lo-.044,z,r*.94,.012,gold,G,'y',24)
   }
   function frame(x,z,h,w,side,index){
    const low=w*.592;
    F(x,h,z,.07,low,w,walnut);
    F(x+side*.045,h,z,.029,low-.079,w-.077,paper,C);
    Art103.print(sub,index,x+side*.064,y+h,z,w-.17,(w-.17)*9/16,side*half)
   }
   function stand(x,z,w,d,h=.85){
     B(x,.055,z,w-.179,.11,d-.156,walnut);
     B(x,h*.5,z,w-.044,h-.086,d-.048,deep);
     B(x,h-.072,z,w+.019,.031,d+.019,gold,G);
     B(x,h-.024,z,w,.048,d,paper,S);
     for(let j=0;j<11;j++)F(x+(j-5)*(w-.15)/11,h*.48,z-d/2,.027,h-.214,.027,cedar,W);
     fixed(x,z,w+.032,d+.052,h+1.285);
     return y+h
   }
   function mapShelf(x,z,w,dir,variant){
     const h=cabinet(x,z,w,.746,.406,dir,variant%2);
     for(const i of [-1,0,1]){
       const u=x+i*(w-.046)/2;B(u,(h+2.399)/2,z,.048,2.399-h,.331,cedar)
     }
     for(let i=0;i<4;i++){
       const v=h+.382*(i+1);
       B(x,v,z,w,.042,.38,walnut);
       B(x,v-.026,z+dir*.169,w-.04,.012,.016,0xffdaa0,fire);
       if(i===3)continue;
       for(const j of sides){
         const u=x+j*w*.25;
         if((i+variant+(j>0?1:0))%3===0){
           for(let n=-1;n<=1;n++)dish(fine,u+n*.279,y+v+.021,z,.105,.113+.036*hash(n,k),[paper,tint,blue][n+1],10)
         }else books(fine,u,y+v+.021,z,w*.437,variant+i+(j>0?3:0),dir)
       }
     }
     piece('pot',x-w*.27,z,0,h,.812);piece('book',x+w*.26,z,0,h,.811);
     fixed(x,z,w,.411,2.399,'fixture',h-.006)
   }
   function sitting(x,z,heading,label){
     const exit={...P},s={kind:'rest9',title:label,pad:true,exit,buttons:[
       ['KeyE','起身',()=>Trips.leave(true),'main'],['Space','留影',()=>Trips.snapshot(label)]]};
     s.tick=(dt,j)=>{s.pan+=dt*j.h;s.tilt=clamp(s.tilt+dt*j.v,-1.19,.94);Trips.status(label,'拖动环顾 · 空格留影 · E 起身')};
     s.lens=t=>Trips.camera(X+x,y+1.225+.004*sin(t*1.482),Z+z,heading+s.pan,-.131+s.tilt,64);
     Trips.begin(s)
   }
   function apparatus(x,z,width,depth){
    const base=stand(x,z,width,depth,k===5?.684:.817);
    const stage=group(names[k]+' · '+program[k][3],rooms,x,base,z);
    const module=(label,x=0,y=0,z=0)=>{
      const p=group(label,stage,x,y,z);
      return {p,m:model(p,false)}
    };
    const a=model(stage,false),rig=module('活动构件'),tool=rig.m;
    const mount=(x,h,z,w,v,d,c=cedar,t=W)=>board(a,x,h,z,w,v,d,c,t);
    const roll=(m,x,y,z,w,h,d,c,t=W)=>board(m,x,y,z,w,h,d,c,t);
    const line=(m,u,v,r=.018,c=gold,t=G,n=8)=>rod(m,u,v,r,c,t,n);
    function wheel(m,x,y,z,r,spokes=8,tone=gold){
     m.hoop(x,y,z,r,.024,tone,G,'z',28);
     for(let j=0;j<spokes;j++){
       const a=TAU*j/spokes;
       line(m,[x,y,z],[x+cos(a)*r,y+sin(a)*r,z],.012,tone,G,6)
     }
     line(m,[x,y,z-.042],[x,y,z+.042],.046,ink,G,12)
    }
    function slats(m,h,w,d,n,c){
     for(let j=0;j<n;j++)roll(m,(j-(n-1)*.5)*w/n,h,0,w/n*.54,.016,d,c,W)
    }
    function folio(m,dx,dy,dz,w,h,d,c){
     roll(m,dx,dy,dz,w,h,d,walnut);
     roll(m,dx,dy+.001,dz,w-.04,h+.018,d-.043,c,M)
    }
    let drive;
    if(k===1){
      // Paper vats, a lifting mould on parallel guides and an overhead draining rail.
      for(let s of sides){
        mount(.942*s,.217,0,.067,.434,.842);mount(0,.217,s*.389,1.89,.434,.064);
        mount(.931*s,1.016,-.281,.059,1.43,.066,walnut);
        line(a,[s*.862,.375,-.259],[s*.862,1.582,-.259],.019);
        roll(tool,s*.759,0,0,.067,.059,.653,gold,G);roll(tool,0,0,s*.297,1.58,.052,.061,cedar);
        roll(tool,s*.826,.085,-.252,.139,.161,.072,ink,G)
      }
      mount(0,1.699,-.281,1.962,.066,.082,walnut);
      mount(0,.314,0,1.815,.041,.716,0x649798,M);
      slats(tool,-.009,1.47,.553,22,pine);
      roll(tool,0,.018,0,1.444,.017,.522,paper,C);
      for(let i=-2;i<=2;i++){
       const u=.318*i;
       line(a,[u,1.714,-.28],[u,1.491,-.28],.008);
       mount(u,1.288,-.284,.271,.429,.024,i%2?cream:paper,C)
      }
      drive=t=>{rig.p.position.y=.368+t*.579}
    }else if(k===2){
      // Upright handloom with warp, alternating weft and a shuttle on its race.
      for(let s of sides){
       mount(.85*s,.901,0,.097,1.81,.12);mount(.85*s,.07,0,.168,.14,.764,walnut);
       line(a,[s*.85,.077,.328],[s*.85,.642,0],.044,walnut,W);
       line(a,[-.927,.913+s*.682,0],[.927,.913+s*.682,0],.072,walnut,W,14)
      }
      for(let i=-19;i<=19;i++){
       const u=i*.0395;
       line(a,[u,.244,-.025],[u,1.63,.021],.008,i%2?pine:cream,C,5)
      }
      for(let j=0;j<22;j++)mount(0,.284+j*.026,.022,1.576,.025,.055,[tint,cream,walnut,0xcda068][(j>>1)%4],C);
      mount(0,.921,.099,1.718,.068,.113,cedar);
      tool.bulb(0,0,0,.195,.047,.059,tea,W);
      line(tool,[-.105,0,.042],[.105,0,.042],.027,cream,C);
      drive=t=>rig.p.position.set(-.582+1.164*t,1.003,.092)
    }else if(k===3){
      // Carvel hull, curved triangular sails and stays, model mounted on a turntable.
      a.disc(0,.04,0,.415,.08,gold,G,32);
      tool.disc(0,.038,0,.399,.076,ink,G,32);
      for(let s of sides)roll(tool,s*.387,.107,0,.064,.103,.31,cedar);
      const hull=(i,u,s)=>{const f=i/9;return [f*.85,.145+.246*u+.076*f*f,s*(1-f*f)*(.076+.149*u)]};
      for(const s of sides)for(let i=-9;i<9;i++){
       for(let j=0;j<3;j++)tool.face(hull(i,j/3,s),hull(i+1,j/3,s),hull(i+1,(j+1)/3,s),hull(i,(j+1)/3,s),[ink,cream,tea][j],M);
       line(tool,hull(i,1,s),hull(i+1,1,s),.014,walnut,W,6)
      }
      for(let i=-8;i<8;i++){
       tool.face(hull(i,1,-1),hull(i+1,1,-1),hull(i+1,1,1),hull(i,1,1),i%2?cedar:cream,W)
      }
      roll(tool,.214,.429,0,.258,.091,.207,cream,M);
      roll(tool,.214,.478,0,.294,.026,.23,walnut,W);
      for(const i of [-1,0,1])roll(tool,.214+i*.072,.437,.108,.053,.037,.013,ink,G);
      line(tool,[-.074,.304,0],[-.074,1.756,0],.027,cedar,W,12);
      for(let s of sides){
       const peak=s>0?1.63:1.402;
       const cloth=(i,j)=>{
         const t=j/11,f=i/9;
         return [-.074+s*(.041+(s>0?.787:.544)*f*(1-t)+.012*f*t),.538+(peak-.538)*t+.09*f*(1-t),(.04+.13*sin(PI*f))*(1-t)]
       };
       for(let i=0;i<9;i++)for(let j=0;j<11;j++)tool.face(cloth(i,j),cloth(i+1,j),cloth(i+1,j+1),cloth(i,j+1),j===2||i===0?tint:s>0?paper:cream,C);
       line(tool,[-.074,peak+.038,0],[s*.825,.448,0],.006,walnut)
      }
      drive=t=>rig.p.rotation.y=-.386+.821*t
    }else if(k===4){
      // Matched contour rings are raised on three guide pins to expose a cutaway.
      const rings=[];
      for(let s of sides)line(a,[s*.151,0,0],[s*.151,1.489,0],.014);
      for(let i=0;i<9;i++){
        const r=module('山脊 · '+(i+1));rings.push(r.p);
        const point=(j,b)=>{
          const a=TAU*j/30,u=1+.17*cos(a*3+.61)+.089*sin(a*6);
          return [(.782-.063*i)*u*cos(a),b,(.39-.031*i)*u*sin(a)]
        };
        for(let j=0;j<30;j++){
         const u=point(j,.058),v=point(j+1,.058);
         r.m.face(point(j,0),u,v,point(j+1,0),i%2?cedar:walnut,W);
         r.m.face(u,[u[0]*.14,.058,u[2]*.14],[v[0]*.14,.058,v[2]*.14],v,mix(tint,paper,i/10),M);
         line(r.m,u,v,.006,honey,G,5)
        }
        r.m.disc(0,.05,0,.122,.016,pine,M,16);
        r.m.end()
      }
      drive=t=>rings.forEach((r,j)=>r.position.y=j*(.065+.113*t))
    }else if(k===5){
      // Cast-iron press, anvil, guides, brass screw and rotating hand-wheel.
      for(const s of sides){
       mount(.737*s,.077,0,.316,.154,.738,ink,G);
       line(a,[s*.737,.133,0],[s*.737,1.686,0],.077,ink,G,16);
       for(let j of [.234,1.395,1.622])a.disc(.737*s,j,0,.099,.063,gold,G,14)
      }
      mount(0,1.488,0,1.688,.176,.364,ink,G);
      mount(0,.108,0,1.392,.216,.737,iron,G);folio(a,0,.243,0,1.215,.047,.648,paper);
      roll(tool,0,0,0,1.23,.126,.714,deep,G);
      roll(tool,0,-.075,0,1.198,.027,.693,walnut,W);
      line(tool,[0,.021,0],[0,1.303,0],.079,iron,G,16);
      for(let j=0;j<15;j++)tool.disc(0,.16+j*.074,0,.083,.016,gold,G,12);
      const crank=module('压印轮',0,1.471,.215);
      wheel(crank.m,0,0,0,.34,6);line(crank.m,[.289,.156,0],[.289,.156,.162],.031,walnut,W);crank.m.end();
      drive=t=>{rig.p.position.y=.724-t*.361;crank.p.rotation.z=TAU*t}
    }else if(k===6){
      const crests=[];
      mount(0,.123,0,1.851,.242,.746,deep);
      for(let s of sides){
       mount(0,.619,s*.363,1.848,.738,.023,azure,glass);
       mount(0,1.013,s*.363,1.876,.054,.046,gold,G);
       for(let j of sides)mount(j*.914,.644,s*.363,.052,.794,.052,gold,G)
      }
      for(let j=0;j<13;j++){
        const q=module('潮峰 '+j,(j-6)*.131,0,0);
        q.m.disc(0,.32,0,.046,.634,blue,G,10);q.m.bulb(0,.67,0,.066,.059,.171,j%2?azure:paper,M);
        q.m.end();crests.push(q.p)
      }
      wheel(tool,0,0,0,.187,5);rig.p.position.set(0,.257,.409);
      drive=t=>{rig.p.rotation.z=t*TAU;crests.forEach((a,j)=>a.position.y=.161+.118*sin(.61*j-t*TAU))}
    }else if(k===7){
      mount(0,.057,0,1.58,.114,.692,walnut);
      line(a,[0,.106,-.124],[0,1.15,-.124],.067,ink);
      line(a,[0,1.006,-.121],[0,1.006,.124],.048,gold);
      rig.p.position.y=1.006;
      const colors=[0xa44d45,0xf4a26a,0xe9cb72,0x8f9f65,0x4c9689,0x327c89,0x415979,0x654f74,0xba7687,0xc35e62];
      for(let j=0;j<10;j++){
       const polar=(i,r)=>[r*cos(TAU*i/10),r*sin(TAU*i/10),.043];
       for(let n=0;n<5;n++){
        const u=j+n/5;
        tool.face(polar(u,.19),polar(u,.776),polar(u+.2,.776),polar(u+.2,.19),colors[j],M)
       }
       line(tool,polar(j,.162),polar(j,.801),.012,gold);
       a.disc((j-4.5)*.15,.182,.239,.062,.135,colors[j],M,12)
      }
      tool.hoop(0,0,.049,.789,.028,gold,G,'z',48);line(tool,[0,0,.03],[0,0,.112],.176,cream,M,24);
      drive=t=>rig.p.rotation.z=PI*.971*t
    }else if(k===8){
      mount(0,.197,0,1.74,.394,.749,walnut);
      mount(0,.414,0,1.781,.051,.749,honey,G);
      a.disc(.358,.468,.014,.128,.057,ink,G,20);
      a.disc(.358,.519,.014,.076,.063,gold,G,20);
      for(const s of sides){
        mount(0,.065,s*.371,1.777,.043,.029,gold,G);
        mount(0,.355,s*.371,1.777,.026,.029,gold,G)
      }
      for(let j=-4;j<=4;j++)mount(j*.126,.212,.38,.034,.221,.029,cedar,W);
      const cone=[];
      for(let j=0;j<=17;j++){
        const t=j/17;cone.push({p:new V(.358-.193*t*t,.532+.734*t,.014+.39*t*t*t),r:.058+.383*t**4})
      }
      function bell(j,a){
        const {p,r}=cone[j],n=cone[min(j+1,17)].p.clone().sub(cone[max(0,j-1)].p).normalize(),d=new V(0,n.z,-n.y).normalize();
        return p.clone().addScaledVector(d,sin(a)*r).add(new V(cos(a)*r,0,0)).toArray()
      }
      for(let j=0;j<17;j++)for(let l=0;l<24;l++){
        const t=TAU*l/24,w=t+TAU/24;
        a.face(bell(j,t),bell(j,w),bell(j+1,w),bell(j+1,t),l%3===0?honey:gold,G);
        if(j===16)line(a,bell(17,t),bell(17,w),.014,gold)
      }
      rig.p.position.set(-.422,.464,0);
      tool.disc(0,0,0,.337,.048,iron,G,36);
      for(let j=0;j<4;j++)tool.hoop(0,.026,0,.144+j*.051,.004,0x515656,G,'y',26);
      tool.disc(0,.029,0,.096,.009,tea,M,24);tool.disc(.072,.039,0,.023,.012,paper,M,10);
      a.pipe([[.371,.668,.049],[.046,.679,.039],[-.221,.512,.148]],.021,gold,G,7,14);
      drive=t=>rig.p.rotation.y=t*TAU*2
    }else if(k===9){
      mount(0,.168,0,1.826,.336,.773,deep,G);
      for(let s of sides){
       mount(.81*s,.801,-.091,.039,1.364,.132,gold,G);
       mount(.745*s,.808,.069,.061,.926,.193,pine,W)
      }
      mount(0,1.438,-.03,1.896,.164,.618,iron,G);
      for(let i=-2;i<=2;i++)mount(.313*i,1.344,-.036,.029,.032,.519,0xaad8ff,fire);
      rig.p.position.set(0,.869,.118);
      roll(tool,0,0,0,1.396,.981,.103,walnut);
      roll(tool,0,0,.061,1.295,.893,.03,0x204f81,M);
      for(let s of sides){
        line(tool,[0,-.39,.086],[s*.467,.328,.086],.008,paper,M,6);
        for(let i=0;i<6;i++){
         const u=.068+i*.055;
         tool.bulb(s*u,-.366+i*.096,.094,.054,.11,.012,i%2?azure:paper,M,[0,0,-s*.748])
        }
      }
      const shutter=module('遮光板',0,.858,.279);
      roll(shutter.m,0,0,0,1.322,.944,.055,blue,G);
      for(let i=0;i<7;i++)roll(shutter.m,0,-.361+i*.12,.041,1.283,.033,.036,ink);
      shutter.m.end();drive=t=>{shutter.p.position.y=.858+.993*t}
    }else{
      a.disc(0,.082,0,.492,.164,walnut,W,30);
      a.disc(0,.181,0,.421,.046,gold,G,30);
      line(a,[0,.172,0],[0,1.127,0],.043,gold);
      a.bulb(0,1.127,0,.235,.235,.235,0xffdda3,fire);
      for(let j=0;j<3;j++)a.hoop(0,1.121,0,.728+j*.061,.014,j?gold:honey,G,j===1?'x':'z',42);
      rig.p.position.set(0,1.121,0);
      line(tool,[0,-.125,.091],[.581,-.125,.091],.019,gold);
      line(tool,[.581,-.125,.091],[.581,.013,.091],.018,ink);
      tool.bulb(.581,.026,.091,.108,.108,.108,paper,M);
      drive=t=>rig.p.rotation.y=TAU*t+1.14
    }
    a.end();tool.end();drive(0);
    const motor={k,stage,t:0,value:0,goal:0,drive,duration:k===8||k===6||k===10?5.4:2.131};motors.push(motor);
    const trigger=()=>{
      if(motor.t>0)return;
      motor.t=.001;motor.goal=1-motor.value;collected.add(k);
      toast(program[k][4]+'　·　湖岸十景 '+collected.size+'/10',3.3)
    };
    act(x,z+depth/2+.446,1.59,names[k]+' · '+program[k][3],trigger,.19)
   }
   function reading(x,z,side,kind=0){
     const size=kind===2?.81:.89,r=.652*size,h=.791*size;
     piece('table',x,z,0,0,size);fixed(x,z,2*r,2*r,h);
     piece(kind===2?'dish':'book',x+side*.096,z-.041,side*.21,h,.778);
     const cx=x+side*.974;
     piece('reader',cx,z,-side*half);
     fixed(cx,z,.566,.554,.969,'seat');
     piece('pot',x-side*.277,z+.119,side>0?PI:0,h,.541);
     lamp(x,z,high-2.28,.368);
     act(x,z-.848,1.179,kind===2?'茶室小坐':'临窗阅览 · '+names[k],
       ()=>sitting(cx,z,-side*half,names[k]+' · 窗畔'),.006)
   }
   function cases(x,z,dir,index){
     const base=cabinet(x,z,2.16,.778,.748,dir,index%2);
     if(index===3||index===10)piece('scope',x+.394,z,0,base,.781);
     else piece('lamp',x+.398,z,PI,base,.77);
     piece('book',x-.511,z,dir*.21,base);
     for(let i=-1;i<=1;i++)F(x-.122+i*.151,base+.029,z-.197,.117,.057,.13,[tint,walnut,pine][i+1],M);
     const stop=x+.07;act(stop,z+dir*.966,1.285,'翻看'+names[k]+'制版笔记',()=>{
       const notes=[
        '', '把楮皮纤维捣散，和水搅匀，竹帘上的纤维交错成纸。纸页迎着窗光时，薄厚便显出来了。',
        '芦叶沿长度方向裂成丝，平铺时光线从间隙里穿过。画面上近处用实线，远处只留下白纸。',
        '先按桅杆的高度确定帆面三角形，再让弧形的帆肚偏向同一侧。水中的倒影用横刀刻成。',
        '山脊的剪影从浅到深叠了七遍。前一色干透，后一色才不会把远山的轮廓冲散。',
        '让浅色的石纹保留在纸上，再叠印深线。版面边角的小十字用来对正纸张。',
        '浮标逐个升起，画面中的浪尖却向前移。每一条亮线的停顿都落在前一条的空隙里。',
        '透明颜料一层盖一层。透过窗光看色样，橙与紫交汇成一条窄窄的山脊。',
        '雨点落在窗外，刻刀在版上留下一组平行斜线。转盘边缘的细槽记录每圈的节奏。',
        '叶片遮挡曝光，洗去未显色的感光层，深蓝纸面上就显出叶片的浅色轮廓。',
        '月球模型每绕灯芯一周，面向观者的明亮部分就由窄变宽，再慢慢变窄。'
       ];
       Trips.pick(names[k]+' · 制版笔记',notes[k],[
        ['拍下工作台','留在本次旅行纪念册',()=>Trips.snapshot('汐花 · '+names[k])],
        ['继续参观','穿过中央走廊到临湖工坊',()=>{}]
       ])
     })
   }
   function entryWing(){
     room('汐花迎宾厅',0,6.356,0);
     // West of the original curved counter: an enclosed pocket bookstore with
     // two clear door jambs. The opposite pier houses a separate coat check.
     for(const s of sides){
       const z=s<0?-5.313:4.975,reach=s<0?1.872:2.238;
       const x=s<0?-3.09:3.143;
       gateway(x,z-reach,z+reach,z+.096,2.015,-s,s<0?1:2,3.162);
       partition(x+s*2.709,z-reach+.063,5.282,.152,s<0?soft:pine,3.67);
       partition(x+s*2.709,z+reach-.063,5.282,.152,soft,3.67);
       gateway(x+s*5.343,z-reach,z+reach,z-.143,1.619,s,1,2.571);
       // Timber ceilings and pinned acoustic blades cap these rooms below the tall foyer.
       B(x+s*2.703,3.603,z,5.453,.142,2*reach+.074,walnut);
       for(let i=0;i<7;i++)B(x+s*2.714,3.489,z+(i-3)*(reach-.27)/3,5.148,.096,.055,i===3?honey:cedar,i===3?fire:W);
       room(s<0?'艺廊书店':'寄存廊',x+s*1.07,z,s*half);
       B(x,3.526,z+.096,.216,.554,2.26,ink);
       sign(sub,x-s*.117,y+3.526,z+.096,2.091,.493,-s*half,s<0?'艺廊书店':'行李寄存',s<0?'ART BOOKS':'CLOAKROOM')
     }
     for(let z of [-6.728,-3.914])mapShelf(-5.812,z,4.05,z< -4?1:-1,z< -4?3:2);
     piece('cart',-6.741,-5.332);fixed(-6.741,-5.332,1,.541,1.085);
     act(-5.617,-5.099,1.571,'翻阅汐花集印册',album);
     for(let i=0;i<7;i++){
       const u=4.097+i*.54;
       B(u,1.313,6.452,.538,2.626,.685,walnut);
       for(let j=0;j<3;j++){
         const h=.493+j*.807;
         B(u,h,6.089,.509,.777,.047,(i+j)%3?cedar:pine);
         F(u-.167,h,6.041,.053,.157,.048,gold,G);
         for(let n=-1;n<=1;n++)F(u,h+.253+n*.038,6.061,.209,.014,.011,ink,G)
       }
     }
     fixed(5.717,6.402,3.811,.79,2.644);
     cabinet(6.232,3.321,2.816,.911,.642,1,1);
     piece('terminal',6.34,3.316,0,.983);
     piece('pot',5.211,3.357,0,.983);
     act(5.481,5.033,1.236,'寄存随身物品',()=>Life9.open('luggage'));
     // Keep both diagonal sight lines into the lobby from the street and jetty.
     for(let s of sides){
       const x=10.411*s;
       partition(x,0,.187,5.597,s===1?deep:soft,3.816);
       frame(x+s*.118,0,1.89,3.55,s,s===1?21:9);
       for(let i=-2;i<=2;i++){
         F(x-s*.453,2.961,i*.967,.862,.062,.231,walnut);
         F(x-s*.453,2.913,i*.967,.716,.039,.171,0xffeac6,fire)
       }
       room(s>0?'东侧湖景廊':'西侧湖景廊',s*11.369,0,-s*half)
     }
     // A staffed-size listening desk and freestanding map rack opposite reception.
     piece('desk',8.371,.168,-half);fixed(8.467,.168,1.085,2.279,1.07);
     piece('terminal',8.353,.633,-half,.956,.857);
     piece('lamp',8.321,-.519,-half,.956,.716);
     piece('chair',9.391,.275,-half);fixed(9.391,.275,.694,.676,1.071,'seat');
     room('听展咨询',7.432,.12,half);
     act(7.483,.106,1.368,'查看工坊导览',album);
     for(const s of sides)piece('cart',s*2.761,s*8.106,s*half,0,.952);
     for(const s of sides)fixed(s*2.761,s*8.106,.539,.958,1.018);

   }
   function crown(){
    room('湖上茶席',-2.536,0,-half);room('星湾镜台',.13,-7.94,0);
    // Two roofed tea rooms shelter against the lift and tea bar. The central
    // approach to the existing viewer remains uninterrupted.
    for(const s of sides){
      const x=5.856*s;
      gateway(s*2.12,2.464,6.452,4.786,1.962,-s,1,2.36);
      gateway(s*8.958,2.464,6.452,s<0?4.696:4.175,1.72,s,2,2.36);
      partition(x,s<0?3.348:2.542,6.36,.143,soft,3.06);
      partition(x,6.371,6.36,.148,pine,2.056);
      B(5.533*s,3.039,4.44,6.972,.104,4.093,walnut);
      fixed(5.533*s,4.44,6.972,4.093,3.093,'slab',2.987);
      title(2.121*s,4.784,-s,s<0?'茶器室':'备茶间',s<0?'PORCELAIN':'TEA STUDIO');
      for(let j=0;j<9;j++){
        B(s*(2.672+j*.717),2.934,4.44,.102,.133,3.969,cedar);
        if(j%2===0)F(s*(2.672+j*.717),2.854,4.44,.041,.029,3.646,0xffe4ac,fire)
      }
      room(s<0?'茶器室':'备茶间',s*5.377,4.588,s*half)
    }
    const counterH=cabinet(6.372,3.066,3.324,.903,.702,1,1);
    piece('espresso',6.702,3.068,0,counterH,.89);piece('dish',5.439,3.046,0,counterH);
    for(let j=0;j<4;j++)dish(fine,7.285+j*.168,y+counterH,3.08,.077,.079,j%2?tea:paper);
    piece('pastry',6.809,5.804,PI,0,.854);
    F(6.809,1.013,5.481,2.075,.696,.018,azure,glass);
    fixed(6.809,5.804,2.09,.763,1.36);
    act(6.49,4.338,1.323,'茶点柜 · 点单',()=>kit.shop(true));
    mapShelf(-6.359,3.747,3.15,1,5);
    const h=cabinet(-6.851,5.793,2.781,.792,.717,-1);
    for(let n=0;n<5;n++)dish(fine,-7.885+n*.52,y+h,5.76,.216,.186+.143*hash(1,n),[ink,paper,tea,blue,cream][n]);
    act(-6.651,4.671,1.37,'茶器鉴赏 · 五色釉',()=>Trips.pick('沿湖茶器','在窗下比较五只茶盏。青釉聚在碗底，浅色胎土从口沿透出来。',[
      ['拍下茶盏','留影',()=>Trips.snapshot('汐花茶器')],['翻开集印册','查看工坊参观记录',album]
    ]));
    room('窗畔茶座',-5.128,-5.623,0)
   }
   // Five pigment tests on one strip of deckled sample paper. Each panel
   // has the same centre as its actual dyed cloth, including the end gaps.
   function trials104(){
      return R8.signTexture(1000,196,(p,w,h)=>{
        p.clearRect(0,0,w,h);
        for(let i=0;i<5;i++){
          const j=200*i,t=i/4;
          const shade=n=>'#'+n.toString(16).padStart(6,'0');
          const colour=mix(palette[k],t>.5?cream:ink,.66*abs(1-2*t));
          p.save();p.translate(j+100,0);
          p.beginPath();p.rect(-75,4,150,188);p.clip();
          p.fillStyle='#fff1d6';p.fillRect(-75,4,150,188);
          p.save();p.beginPath();p.rect(-71,8,142,146);p.clip();
          p.fillStyle=shade(colour);p.fillRect(-71,8,142,146);
          p.fillStyle='rgba(34,37,34,.12)';
          for(let q=0;q<51;q++)p.fillRect(-71,q*3+6,142,.64);
          const dye=i>=3?'#354341':'#faedd2';
          p.strokeStyle=dye;p.fillStyle=dye;p.lineWidth=2.2;
          p.lineCap='round';p.lineJoin='round';
          p.beginPath();p.arc(i%2?28:-29,32+7*k%39,9.3,0,2*PI);p.fill();
          // Staggered lakeshores with a negative-space path of reflected light.
          for(let line=0;line<7;line++){
             p.beginPath();
             for(let m=0;m<=47;m++){
                const u=m*3.2-75,rough=k*.39+1.29*i;
                const y=82+line*10.14-(16*sin(u*.036+rough+line*.2)+9*sin(u*.081-rough-.13*line)+
                         3*sin(.29*u+rough))*(1-line*.137);
                if(m===0)p.moveTo(u,y);else p.lineTo(u,y)
             }
             p.stroke()
          }
          p.restore();p.fillStyle='#513c29';p.font='bold 17px sans-serif';p.textAlign='center';
          p.fillText(names[k]+'  /  0'+(i+1),0,180,135);p.restore()
        }
      },'湖岸版画 · '+names[k]+' 配色试样')
   }
   function gallery(){
    const mounts=trials104();
    const [hand,frontDoor,backDoor,span,stagger,scheme]=form[k];
    room('湖岸十景 · '+names[k],-3.18,0,-half);
    // Each edition has its own dye samples, frame and wall wash beside the original.
    for(const v of sides){
      const vz=v*2.397;
      F(-3.409,1.765,vz,3.609,.862,.051,cedar);
      for(let j=0;j<5;j++){
        const x=-4.778+j*.677;
        F(x,1.773,vz-v*.044,.597,.731,.049,paper,M);
        F(x,1.773,vz-v*.071,.533,.667,.015,mix(palette[k],j>1?paper:ink,.23*abs(j-1.7)),C);
        F(x,2.207,vz-v*.101,.547,.039,.129,0xffdfa1,fire)
      }
      F(-3.409,1.309,vz-v*.047,3.623,.066,.137,walnut);
      const swatch=R8.printOn(sub,mounts,-3.424,y+1.773,vz-v*.087,3.385,.664,v<0?0:PI);
      swatch.material.transparent=false;swatch.material.depthWrite=true;swatch.material.alphaTest=.47
    }
    // North and south openings, two crosswalls and an optional inner return
    // create a through-route around the existing central gallery and lift.
    for(let f of sides)for(let s of sides){
      const front=f<0,primary=s===hand,face=front?frontDoor:backDoor;
      const x=s*(1.388+((k+(front?1:0))%3)*.097);
      const gap=primary?span:1.631;
      const opening=f*(primary?face:4.442+.197*sin(k*2.74+f));
      const farX=s<0?5.504:3.297;
      const farZ=7.212,axis=abs(x);
      partition((x+s*farX)*.5,f*2.53,farX-axis+.106,.182,primary?soft:deep);
      gateway(x,min(f*2.431,f*farZ),max(f*2.431,f*farZ),opening,gap,-s,(k+(s>0?1:0)+(front?1:2))%3);
      const outer=6.12+stagger*.149;
      const open2=f*(3.916+.138*cos(k+s));
      if(primary!==front||scheme===1){
        gateway(s*outer,min(f*2.426,f*5.803),max(f*2.426,f*5.803),open2,1.51,s,(k+1)%3,2.351)
      }else{
        partition(s*outer,f*5.189,.174,1.137,deep);
        F(s*outer,1.334,f*4.581,.208,2.667,.096,gold,G);
        if(s<0)B(-5.968,3.235,2.594*f,.658,.74,.16,deep,M)
      }
      const label=front?(primary?program[k][0]:program[k][1]):(primary?'湖岸研读':'临窗客席');
      title(x,opening,-s,label,(k+1)+'F   /   '+names[k]);
      room(label,2.347*s,opening,s*half);

      if(front&&primary){
        // Each mechanism occupies the back of a different bay. Leave the long
        // approach between its plinth and the display library clear.
        const u=(3.81+.163*cos(k))*s;
        apparatus(u,-5.138,k===3?1.92:2.045,[3,10].includes(k)?1.593:1.082);
        ceiling(u,-4.52,3.692,3.279);
        const r=2.992*s;
        const h=cabinet(r,-2.907,1.69,.778,.438,-1,1);
        for(let j=0;j<4;j++)F(r+(j-1.5)*.319,h+.119,-2.927,.274,.238,.247,[paper,tint,cedar,walnut][j],M);
        // Back-lit edition hung on solid rail opposite the window.
        F(r,1.93,-2.679,2.172,1.323,.103,walnut);
        const index=[0,13,2,21,16,22,23,24,3,8,11][k];
        if(index>=22){
          // The three square originals share a silk mat, not the 16:9 image aperture.
          F(r,1.93,-2.742,2.082,1.227,.029,paper,C);
          F(r,1.93,-2.768,1.124,1.124,.032,gold,G);
          F(r,1.93,-2.789,1.091,1.091,.017,ink,W);
          Art103.print(sub,index,r,y+1.93,-2.804,1.048,1.048,PI);
          for(const sign of sides)for(let j=-1;j<=1;j++){
            F(r+sign*.779,1.93+j*.262,-2.768,.164,.211,.018,mix(tint,ink,.19*(j+1)),C)
          }
        }else Art103.print(sub,index,r,y+1.93,-2.735,2.04,1.148,PI);
      }else if(front){
        const u=3.913*s;
        cases(u,-5.196,1,k);
        if(scheme===0)mapShelf(s*3.609,-2.941,3.421,-1,k);
        else{
         const z=-2.947;
         cabinet(s*3.667,z,3.381,.729,.421,-1,1);
         for(let j=0;j<7;j++){
           const qx=s*(2.478+j*.438);
           const level=1.223+hash(k,j)*.373;
           const height=level-.801;
           if(scheme===1){
            B(qx,.801+height/2,z,.334,height,.183,mix(tint,paper,j/7),M);
            F(qx,level+.024,z,.352,.048,.202,gold,G)
           }else{
            dish(fine,qx,y+.801,z,.189,.149+.18*hash(k,j),[tint,tea,blue][j%3]);
            B(qx,1.966,z,.349,1.148,.073,mix(paper,tint,(j+1)/7),C)
           }
         }
        }
        for(let j=-1;j<=1;j++)lamp(u+j*.834,-4.444,1.011+.127*sin(k+j),.241)
      }else if(primary){
        mapShelf(s*3.627,2.939,3.417,1,k+3);
        const cx=s*(3.835+.181*scheme);
        piece('desk',cx,5.382,PI,0,.811);
        fixed(cx,5.481,1.846,.862,1.242);
        piece('lamp',cx+.343,5.406,0,.776,.749);
        piece('chair',cx-.143,4.486,PI,0,.891);
        fixed(cx-.143,4.486,.593,.619,.978,'seat');
        room('工作桌旁',cx+1.333,4.134,-half);
        ceiling(cx,4.317,3.642,2.841);
        act(cx+1.169,4.438,1.059,'翻看湖岸集印册',album)
      }else{
        reading(3.694*s,5.27,s,k%3);
        const h=cabinet(3.831*s,2.916,3.17,.772,.448,1);
        piece('book',3.664*s,2.904,0,h,.773);piece('pot',4.663*s,2.904,0,h,.88);
        F(3.83*s,1.945,2.676,2.687,1.578,.08,walnut);
        Art103.print(sub,[1,0,14,1,4,7,6,20,15,9,13][k],3.83*s,y+1.945,2.722,2.541,1.429);
        if(scheme!==0)piece('cart',s*5.678,4.968,-s*half,0,.773);
        if(scheme!==0)fixed(s*5.678,4.968,.434,.799,.856)
      }
     }
     // The flanks behind the framed original and the lift are real rooms.
     for(let s of sides){
       const cut=s<0?5.99:6.953,seatX=s<0?-7.69:8.119;
       const z=s*1.773;
       const h=1.028;
       B(s*(cut+.291),.478,0,.421,.956,3.116,deep,W);
       B(s*(cut+.291),.992,0,.453,.072,3.149,cream,S);
       fixed(s*(cut+.291),0,.466,3.156,1.156);
       for(let j=-2;j<=2;j++)F(s*(cut+.517),.493,j*.593,.023,.779,.569,j%2?cedar:walnut);
       for(let j=-1;j<=1;j++)piece(j===1?'pot':'book',s*(cut+.293),j*.935,half,h,.714);
       frame(s*cut,0,2.072,2.531,s,[1,10,3,21,5,22,9,14,15,8,11][k]);
       room(s<0?program[k][2]:'灯光档案室',seatX,0,-s*half);
       if(s>0){
        piece('telescope',8.609,-1.717,half,0,.808);
        fixed(8.609,-1.717,.595,.433,1.402);
        act(seatX,.072,1.2,'查看灯光档案',()=>Trips.pick(names[k]+' · 光与纸','去临湖门看日光下的纸，再回到展厅，比较铜灯槽下墨色的变化。',[
          ['取景','把此刻的光线收入相册',()=>Trips.snapshot('汐花 · '+names[k])],['我的湖岸集印册','查看参观记录',album]
        ]))
       }else{
        piece('cart',-8.481,z,0,0,.852);fixed(-8.481,z,.861,.46,.929);
        act(seatX,.043,1.039,program[k][2]+' · 读图',album)
       }
       lamp(seatX,0,.815,.46)
     }
     // A suspended folded-paper mobile changes profile with each edition. The
     // passage remains clear at eye height; the lowest fold also has a jump stop.
     const blades=5+(k%4)*2,zPendant=-3.156+(k%3)*.262;
     const low=2.725;
     for(let i=0;i<blades;i++){
       const x=(i/(blades-1)-.5)*1.931;
       const h=low+.302*(.5+.5*sin(i*.81+k));
       B(x,(3.588+h)/2,zPendant,.009,3.588-h,.009,gold,G);
       const w=1.51/blades;
       const strip=(x0,x1,depth)=>{
         const u=[x0,y+h,zPendant+.171],v=[x1,y+h+.038,zPendant+.169+depth];
         body.face(u,v,[x1,y+3.237,zPendant+.17+depth],[x0,y+3.237,zPendant+.171],
           i%3===0?paper:i%2?tint:honey,C)
       };
       strip(x-w/2,x,.094);strip(x+w/2,x,.094);
       B(x,h+.017,zPendant+.155,w,.033,.044,honey,fire)
     }
     B(0,3.547,zPendant,2.189,.101,.065,walnut);
     fixed(0,zPendant+.202,2.156,.202,3.263,'fixture',low);
     // Brass wayfinding in the clear north/south axis.
     for(const s of sides){
       for(let j=0;j<2;j++)B(s*(1.136+j*.063),.006,0,.019,.012,13.821,gold,G);
       F(0,3.499,s*4.773,2.177,.087,.107,walnut);
       F(0,3.449,s*4.773,2.132,.013,.079,0xffe2ac,fire)
     }
   }
   if(isHall)entryWing();else if(isRoof)crown();else gallery();
   fine.end()
 }
 // Compose the moving components into one draw per work. The editable linked
 // chains stay in CPU memory. Each actuation uploads just its moving ranges,
 // never the entire gallery. All split corner normals are rotated with the parts.
 function combineMotion(motor){
   const rig=motor.stage;
   let count=0;
   const nodes=[],indices=[];
   rig.traverse(obj=>{
     if(!obj.isMesh)return;
     const src=obj.geometry,p=src.attributes.position;
     nodes.push({obj,start:count,p,n:src.attributes.normal,c:src.attributes.color,old:null});
     if(src.index)for(const i of src.index.array)indices.push(count+i);
     else for(let i=0;i<p.count;i++)indices.push(count+i);
     count+=p.count
   });
   rig.removeFromParent();
   const shape=new T.BufferGeometry(),attribute=(name,len,mutable=false)=>{
      const a=new T.BufferAttribute(new Float32Array(count*len),len);
      if(mutable)a.setUsage(T.DynamicDrawUsage);
      shape.setAttribute(name,a);return a
   };
   const P=attribute('position',3,true),N=attribute('normal',3,true),C=attribute('color',3);
   const F=attribute('craft104',1);
   shape.setIndex(indices);
   const v=new V(),mat=new T.Matrix3();
   function pose(t){
      motor.drive(t);rig.updateMatrixWorld(true);
      let lo=count,hi=0;
      for(const r of nodes){
        const {p,n,c,start,obj}=r,w=obj.matrixWorld;
        if(r.old&&r.old.equals(w))continue;
        if(!r.old){
          const value=obj.material===fire?3:obj.material===G?2:obj.material===W?1:0;
          for(let i=0;i<p.count;i++){
             v.fromBufferAttribute(c,i);C.setXYZ(start+i,v.x,v.y,v.z);F.setX(start+i,value)
          }
          r.old=new T.Matrix4()
        }
        r.old.copy(w);mat.getNormalMatrix(w);
        for(let i=0;i<p.count;i++){
          v.fromBufferAttribute(p,i).applyMatrix4(w);
          P.setXYZ(start+i,v.x,v.y,v.z);
          v.fromBufferAttribute(n,i).applyNormalMatrix(mat);
          N.setXYZ(start+i,v.x,v.y,v.z)
        }
        lo=min(lo,start);hi=max(hi,start+p.count)
      }
      if(hi>lo)for(const a of [P,N]){
        a.clearUpdateRanges?.();a.addUpdateRange?.(lo*3,(hi-lo)*3);a.needsUpdate=true
      }
   }
   pose(0);
   shape.boundingSphere=new T.Sphere(new V(rig.position.x,rig.position.y+1,rig.position.z),2.03);
   const display=R8.draw(rooms,shape,apparatusMat,rig.name,false);
   motor.stage=display;motor.pose=pose
 }
 const apparatusMat=R8.phong('汐花 · 雕刻木与铜件',0xffffff,37,0x494139,{vertexColors:true});
 apparatusMat.userData.islandLight=true;
 apparatusMat.customProgramCacheKey=()=> 'star-bay-tools-104';
 apparatusMat.onBeforeCompile=s=>{
  s.uniforms.studioNight=nightMix;
  s.vertexShader='attribute float craft104; varying float class104; varying vec3 object104;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   class104=craft104;object104=position;`);
  s.fragmentShader='varying float class104; varying vec3 object104;uniform float studioNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 base104=diffuseColor.rgb;
   float bevel104=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
   float wood104=1.-step(.23,abs(class104-1.));
   float grain104=sin(167.*object104.y+3.*sin(24.*object104.z+9.*object104.x))*.048;
   float warm104=.135+.28*studioNight+.18*max(.0,normal.y);
   outgoingLight+=base104*vec3(1.,.765,.48)*warm104;
   outgoingLight*=1.+wood104*grain104;
   outgoingLight+=vec3(.26,.169,.08)*bevel104*step(1.48,class104);
   if(class104>2.5)outgoingLight=base104*(1.1+studioNight*.62);
   #include <opaque_fragment>`)
 };
 function album(){
   Trips.pick('湖岸十景 · 集印册','本次游览已收集 '+collected.size+'/10 枚印记。在各层朝湖一侧的工作台操作实物即可盖印。',levels.slice(1,11).map((q,i)=>{
     const k=i+1;
     return [q.floor+'F　'+q.name+(collected.has(k)?'　已盖印':''),program[k][3]+' · '+(form[k][0]>0?'东北间':'西北间'),()=>visit(k+1),collected.has(k)]
   }))
 }
 function destinations(){
   return levels.map(({floor,y,rooms,activities},k)=>{
     const heading=k===11?0:k?Math.atan2(form[k][0]*3.31-1.72,4.5):-half;
     return {id:'lakeGallery10-f'+floor,floor,name:floor+'F　'+names[k],region:'星湾湖',category:'艺术馆',
       ...point(1.72,y,0,heading),description:program[k].slice(0,3).join(' · '),rooms,activities}
   })
 }
 function visit(n){
   const q=destinations().find(p=>p.id===n||p.floor===n);
   if(!q)return false;
   if(state.ride||Trips.active||state.boat||state.travel==='wing'){toast('请先结束当前行程。');return false}
   const p=safeSite(q.x,q.z,q.y,false,1.542,state.peer);
   if(!p||abs(p.y-q.y)>.041){toast('候梯厅有人经过，请稍后再试。');return false}
   if(state.modal)closeSheet();clearKeys();state.nav='';
   place(p.x,p.z,q.yaw,q.pitch,p.y);optics.reset();toast(q.name+'　'+q.description);return true
 }
 function directory(){
   Trips.pick('汐花艺廊 · 楼层导览','选择楼层到达电梯厅。北侧临湖，南侧通住宅北街。',destinations().map(d=>[
     d.name,d.description,()=>visit(d.floor),abs(P.y-d.y)<.6
   ]))
 }
 for(let k=0;k<12;k++)build(k);
 body.end();
 for(const m of motors)combineMotion(m);
 game.tick((time,dt)=>{
   for(const m of motors){
    if(!m.t)continue;
    m.t=min(1,m.t+dt/m.duration);
    const f=m.t*m.t*(3-2*m.t);
    m.pose(m.value+(m.goal-m.value)*f);
    if(m.t>=1){m.t=0;m.value=m.goal}
   }
 });
 // Furniture comes from the original 云庭 Blender workshop. It is loaded later
 // than Lake10 in the island bundle, so its first use is on the first near frame.
 // One low-detail instance batch per item type stays legible through all ten windows.
 const sets=new Map(),mat=finishForWoodwork();
 function finishForWoodwork(){
    const m=new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x3d3832,side:T.DoubleSide});
    m.name='汐花 · 云庭木作';m.userData.islandLight=true;
    m.customProgramCacheKey=()=> 'star-bay-joinery104';
    m.onBeforeCompile=s=>{
      s.uniforms.evening104=nightMix;
      s.vertexShader='attribute vec3 cast104;varying vec3 wood104;varying vec2 weave104;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        wood104=cast104;weave104=uv;`);
      s.fragmentShader='uniform float evening104;varying vec3 wood104;varying vec2 weave104;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float grain104=.041*sin(187.*weave104.y+3.*sin(7.*weave104.x))+.027*cos(169.*weave104.x);
        outgoingLight+=diffuseColor.rgb*vec3(.57,.354,.191)*(.22+.81*evening104);
        outgoingLight*=1.+grain104*wood104.b;
        #include <opaque_fragment>`)
    };return m
 }
 function install(){
   for(const item of furniture){
     if(!sets.has(item.key))sets.set(item.key,{rows:[],tiers:[]});
     sets.get(item.key).rows.push(item)
   }
   for(const [key,batch] of sets){
     for(const tier of [0,1]){
       const geo=TwinFurniture104.geometry(key,tier);
       const mesh=new T.InstancedMesh(geo,mat,batch.rows.length);
       mesh.name='汐花 · '+key+' · '+tier;mesh.receiveShadow=true;mesh.userData.kit104=true;
       mesh.visible=false;mesh.count=0;rooms.add(mesh);
       const offset=geo.boundingBox.min.y;
       batch.tiers.push({mesh,forms:batch.rows.map(({x,y,z,a,s})=>
        new T.Matrix4().makeRotationY(a).scale(new V(s,s,s)).setPosition(x,y-offset*s,z))})
     }
   }
 }
 let lastIndex=-9,lastSlice=-9,lastBand=-9;
 detailCallbacks.push((cam,quality,photo)=>{
   const p=cam.position,dist=hypot(p.x-X,p.z-Z),h=p.y;
   const close=dist<156&&h> -36&&h<127;
   // Carry full partitions through the last transparent exterior tier.
   fabrics.visible=hypot(dist,h-26)<390*(quality===0?.79:quality===1?.914:1);
   rooms.visible=close;
   if(!close)return;
   if(!sets.size)install();
   const inside=(p.x-X)**2/9.97**2+(p.z-Z)**2/7.27**2<1&&h>floors[0]-.44&&h<56;
   let current=-1;
   for(let i=0;i<12;i++){
      const sheet=nearParts[i],dy=h-sheet.y;
      if(dy>=-.092&&dy<sheet.high+.18)current=i;
      sheet.sub.visible=inside?dy>=-.092&&dy<sheet.high+.18:
        dist<68&&abs(dy-1.77)<(quality===0?6.3:12.2)
   }
   // Front-facing principal equipment stays put on all floors. Only small detail
   // and high resolution upholstery are selected by distance.
   for(const m of motors)m.stage.visible=inside?Math.abs(h-floors[m.k]-1.62)<2.72:dist<143;
   const index=inside&&(quality>0||photo)?current:-1;
   const slice=inside&&current>=0?current:-1,band=dist>67?2:!inside&&dist>21?1:0;
   if(index===lastIndex&&slice===lastSlice&&band===lastBand)return;
   lastBand=band;
   lastSlice=slice;
   lastIndex=index;
   for(const batch of sets.values())for(const [i,part] of batch.tiers.entries()){
     const o=part.mesh;let count=0;
     for(let j=0;j<batch.rows.length;j++){
        const r=batch.rows[j];
        if(slice>=0&&r.k!==slice)continue;
        if(band===2&&/^(book|pot|dish|lamp|terminal|scope|cart)$/.test(r.key))continue;
        if(band===1&&/^(book|pot|dish|lamp)$/.test(r.key)&&r.z>0)continue;
        if((r.k===index)===(i===1))o.setMatrixAt(count++,part.forms[j])
     }
     o.visible=!!count;o.count=count;
     if(count){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()}
   }
 });
 return {levels,destinations,visit,directory,album,get prints(){return Array.from(collected)},motors,
    stats:()=>({levels:levels.length,models:furniture.length,parts:sets.size,active:lastIndex,visible:fabrics.visible})}
}
