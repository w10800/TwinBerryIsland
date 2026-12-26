// 月牙湾 · 潮汐水庭. All dimensions in metres. The existing bay, sea,
// signed shoreline and navigation remain authoritative.
const Splash10=(()=>{
 const {group,model,phong,plain,ipe,oak,brushed,travertine,wool,softGlass,hash,lerp:L,smooth:S}=R8;
 const root=group('月牙湾 · 潮汐水庭',R8.root);
 const proxy=group('潮汐水庭 · 天际',root),actual=group('水庭 · 近景',root);
 const H=1.807,YD=.942,TALL=YD+9.6;
 const salt=0xece8db,stone=0xd9cdb7,lacquer=0x215566,deep=0x24404a,timber=0xc8a87e,
   bronze=0x926e4b,gold=0xc9ac78,fleck=0xfaecd5,teal=0x63978e,ink=0x3e5050,rose=0xc66d57;
 const pearl=phong('盐白艇壳漆',0xffffff,97,0xbcb8aa,{vertexColors:true});
 const glow=phong('琥珀嵌灯',0xffffff,72,0x76705d,{vertexColors:true});
 const lens=phong('浅蓝夹层玻璃',0xffffff,116,0xb3ceda,{vertexColors:true,transparent:true,depthWrite:false,opacity:.23});
 lens.forceSinglePass=true;
 const paver=R8.finish('水庭 · 贝屑磨石',islandTextures.stone,[.249,.36,.261],3.31,.048,49,0x48413a,.79);
 const tileCompile=paver.onBeforeCompile;
 paver.onBeforeCompile=sh=>{
   tileCompile(sh);sh.uniforms.wNight10=nightMix;
   sh.fragmentShader='uniform float wNight10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p=millP.xz/vec2(1.33,.682);
     p.x+=.5*mod(floor(p.y),2.);
     vec2 B=abs(fract(p+.5)-.5);
     float grid10=1.-smoothstep(.0,.006+min(.03,fwidth(p.x)),min(B.x,B.y));
     float mottled=.952+.088*fract(71.712*fract(dot(floor(p),vec2(.1675,.9312))));
     outgoingLight+=wNight10*diffuseColor.rgb*vec3(.362,.224,.136);
     outgoingLight*=mix(1.,mottled*(1.-.285*grid10*(1.-smoothstep(.013,.085,fwidth(p.y)))),abs(normalize(millN).y));
     #include <opaque_fragment>`)
 };
 const zones=[];
 function area(name,x,z,r,near){
   const shell=group(name,actual),fine=group(name+' · 五金与织物',shell);
   const q=model(fine,false),m=model(shell);
   zones.push({x,z,r,near,shell,fine});return {m,q,shell,fine,finish(){m.end();q.end()}}
 }
 const cone=packScene9.horizon();
 detailCallbacks.push((cam,q,force)=>{
   const p=cam.position,d=hypot(p.x-103,p.z-98,p.y-6);
   root.visible=d<681;
   if(!root.visible)return;
   actual.visible=d<(q===0?116:q===1?138:173);
   proxy.visible=!actual.visible;
   if(!actual.visible)return;
   glow.emissive.setRGB(1.525,.771,.203).multiplyScalar(nightMix.value+.176);
   cone.moved(cam,force);
   for(let o of zones){
     let x=o.x-p.x,z=o.z-p.z,l=hypot(x,z,p.y-4);
     o.shell.visible=l<367+o.r&&!cone.outside(x,z,o.r+6,true);
     o.fine.visible=l<o.near*(q===0?.763:1)
   }
 });
 const wall=(x,z,w,d,b,t,a=0,k='splash10')=>block(x,z,w,d,a/rad,b,t,k);
 const slab=(x,z,w,d,y,h=.28,a=0)=>wall(x,z,w,d,y-h,y,a,'slab');
 function rib(m,a,b,y,h,w,c,t=brushed){
   m.panel((a[0]+b[0])/2,y,(a[1]+b[1])/2,w,h,hypot(a[0]-b[0],a[1]-b[1])+.007,c,t,0,[0,Math.atan2(a[0]-b[0],a[1]-b[1]),0])
 }
 const xyz=([x,z],y)=>[x,y,z];
 const mix=(a,b,u)=>[L(a[0],b[0],u),L(a[1],b[1],u)];
 const band=(m,a,b,y,t,c,mat)=>m.face(xyz(a,y),xyz(b,y),xyz(b,t),xyz(a,t),c,mat);
 function edge(a,b,w,lo,hi){
   const dx=b[0]-a[0],dz=b[1]-a[1];
   wall((a[0]+b[0])/2,(a[1]+b[1])/2,w,hypot(dx,dz)+.013,lo,hi,Math.atan2(dx,dz))
 }
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(TAU*i/n,i));
 const each=(arr,fn)=>arr.forEach((a,i)=>fn(a,arr[(i+1)%arr.length],i));
 function plate(m,x,z,w,d,r,y,h,c=stone,t=paver,base=salt){
   const outer=loop(28,(_,i)=>{
     const k=Math.floor(i/7),a=(k+i%7/6)*PI/2;
     return [x+(k===0||k===3?1:-1)*(w/2-r)+r*cos(a),z+(k<2?1:-1)*(d/2-r)+r*sin(a)]
   });
   each(outer,(a,b)=>{
     m.face([x,y,z],xyz(b,y),xyz(a,y),[x,y,z],c,t);
     band(m,a,b,y-h,y,base,travertine);
     m.face([x,y-h,z],xyz(a,y-h),xyz(b,y-h),[x,y-h,z],timber,ipe)
   });
   slab(x,z,w,d-2*r,y,h);
   for(let s of [-1,1])for(let j=0;j<4;j++){
     const a=(j+.5)/4;
     slab(x,z+s*(d*.5-r+r*a),w-2*r+2*r*sqrt(1-a*a),r/4+.01,y,h)
   }
 }
 function rail(A,a,b,y,h=1.121){
   const {m,q}=A,n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/2.53);
   edge(a,b,.094,y-.034,y+h+.015);
   band(m,a,b,y+.074,y+h-.02,0x9fbac1,lens);
   rib(m,a,b,y+h,.067,.082,bronze);
   rib(q,a,b,y+.093,.049,.056,fleck,glow);
   for(let i=0;i<=n;i++){
     const [x,z]=mix(a,b,i/n);
     m.panel(x,y+.5*h,z,.052,h,.052,gold,brushed);
     q.disc(x,y+.109,z,.081,.218,deep,brushed,9)
   }
 }
 function label(A,x,y,z,w,angle,title,small){
   const {m,fine}=A;
   m.panel(x,y,z,w,w*.254,.086,deep,brushed,0,[0,angle,0]);
   m.panel(x,y+w*.13,z,w,.036,.128,gold,glow,0,[0,angle,0]);
   const t=R8.canvasTexture(640,160,ctx=>{
     ctx.textAlign='center';ctx.fillStyle='#f7edd7';
     ctx.font='500 58px "Songti SC",serif';ctx.fillText(title,320,78,579);
     ctx.font='23px Georgia,"PingFang SC",sans-serif';ctx.fillStyle='#e3c897';ctx.fillText(small,320,128,578)
   },title);
   R8.printOn(fine,t,x+.052*sin(angle),y,z+.052*cos(angle),w-.014,w*.25,angle)
 }
 function canopy(A,x,z,w,d,h,rich=teal){
   const {m,q}=A;
   for(let s of [-1,1])for(let f of [-1,1]){
     const u=x+(w*.5-.642)*s,v=z+(d*.5-.611)*f;
     m.disc(u,h+.671,v,.094,3.242,bronze,brushed,12);
     wall(u,v,.21,.21,h-1,h+2.298);
     q.disc(u,h-.784,v,.14,.382,salt,pearl,12);
     for(let i of [-1,1])m.pole([u,h+1.389,v],[u+.621*i,h+2.24,v],.059,gold,brushed,7)
   }
   for(let i=0;i<18;i++){
    const a=x-w/2+w*i/18,b=a+w/18;
    const top=(u,v)=>[u,h+2.327+.102*sin(i*2.848)+.092*v*v,z+v*d*.5];
    for(let j=0;j<6;j++){
      const v=j/3-1;
      m.face(top(a,v),top(b,v),top(b,v+1/3),top(a,v+1/3),i%5?0xefe3cd:rich,wool)
    }
    q.panel(a,h+2.193,z,.055,.124,d+.061,0xb69b78,oak)
   }
   for(let s of [-1,1]){
    m.panel(x,h+2.224,z+s*(d/2-.611),w,.237,.176,teal,ipe);
    m.panel(x,h+2.106,z+s*(d/2-.611),w-.121,.028,.137,gold,glow)
   }
   slab(x,z,w,d,h+2.449,.343)
 }
 function palmTub(A,x,y,z,r){
   const {q,m}=A;
   m.disc(x,y+.336,z,r,.672,stone,travertine,17);q.disc(x,y+.678,z,r*.917,.035,gunmetal,plain,17);
   wall(x,z,r*1.752,r*1.752,y,y+1.219);
   for(let i=0;i<19;i++){
     const a=i*2.399,u=cos(a),v=sin(a),len=.731+hash(x,i)*1.61;
     const point=(f,s)=>{
       const b=s*.118*(sin(f*PI)+.048);
       return [x+r*1.47*f*u+b*v,y+.69+len*f*(1.62-1.047*f)-abs(b)*.33,z+r*1.47*f*v-b*u]
     };
     for(let j=0;j<4;j++)for(let s of [-1,1])q.face(point(j/4,0),point(j/4,s),point((j+1)/4,s),point((j+1)/4,0),s>0?0x668551:i%3?0x486548:0x8ca960)
   }
 }
 const gunmetal=0x394348;
 function lounge(A,x,y,z,dir=1){
   const {q,m}=A;
   m.panel(x,y+.246,z,1.093,.135,2.127,timber,ipe);
   q.panel(x,y+.391,z+.322*dir,1.025,.183,1.47,salt,wool,.074);
   q.panel(x,y+.576,z-.719*dir,1.03,.188,.879,salt,wool,.067,[.472*dir,0,0]);
   q.panel(x,y+.727,z-.851*dir,.828,.146,.353,teal,wool,.069,[.462*dir,0,0]);
   for(let s of [-1,1]){
     m.panel(x,y+.113,z+s*.827,.928,.182,.082,bronze,brushed);
     q.panel(x+s*.439,y+.485,z+.323*dir,.023,.014,1.407,gold,wool)
   }
   wall(x,z,1.063,2.17,y,y+.77)
 }
 function pier(A,x,z,w,d,y=YD){
   // The breakwater apron continues below low tide. Supports are local:
   // a raised roof never leaves a solid prism across its open walkways.
   const {m,q}=A;
   m.panel(x,y-.208,z,w,.416,d,0xc49f77,ipe);
   const along=d>w,n=Math.floor(max(w,d)/.248),step=max(w,d)/n;
   for(let i=1;i<n;i++){
     const t=(i-n/2)*step;
     q.panel(x+(along?0:t),y+.003,z+(along?t:0),along?w:.009,.006,along?.009:d,0x735944)
   }
   for(let s of [-1,1]){
    const r=s*(min(w,d)/2-.162);
    m.panel(x+(along?r:0),y+.012,z+(along?0:r),along?.131:w,.023,along?d:.131,0xd7c6a3,ipe);
    for(let i=0;i<Math.ceil(max(w,d)/4.7);i++){
     let k=(i+.5)*max(w,d)/Math.ceil(max(w,d)/4.7)-max(w,d)/2;
     const u=x+(along?r:k),v=z+(along?k:r);
     m.disc(u,(y-2.19)*.5,v,.148,y+1.938,deep,brushed,10);
     q.disc(u,y-.371,v,.192,.133,fleck,glow,10)
    }
   }
   slab(x,z,w,d,y,3.21)
 }
 // Returning swimmers use the shallow first riser and the same body-sized aperture.
 function ladder(A,x,z,s=1,side=false){
   const {m,q}=A;
   const coord=(a,b)=>side?[x+b*s,z+a]:[x+a,z+b*s];
   for(let j=0;j<6;j++){
     const [u,v]=coord(0,(j+.5)*.344),y=YD-.154*(j+1);
     m.panel(u,y-.113,v,side?.344:2.42,.223,side?2.42:.344,salt,paver);
     slab(u,v,side?.347:2.42,side?2.42:.347,y,2.382)
   }
   const [a,b]=coord(0,2.05);
   game.floor(a,b,side?.724:2.11,side?2.11:.724,0,YD-.924);
   for(let t of [-1.157,1.157]){
    const lo=coord(t,2.057),hi=coord(t,-.157);
    q.pipe([xyz(lo,-.236),xyz(lo,.858),xyz(hi,1.878),xyz(hi,YD)],.047,bronze,brushed,8,20);
    edge(lo,hi,.1,-.13,YD+.985)
   }
 }
 const gate=area('潮汐水庭 · 海滩更衣及接待',100,56,21,58);
 function entrance(){
   const {m,q}=gate;
   plate(m,100,55,30.28,18.37,3.081,H,.343);
   for(let s of [-1,1]){
    let x=100+9.352*s;
    // Raised clerestories sit over opaque return walls.
    m.panel(x,H+1.911,59.153,8.407,3.822,.297,salt,travertine);
    m.panel(x+s*4.106,H+1.797,55.008,.271,3.594,8.53,sandstone,travertine);
    wall(x,59.153,8.44,.292,H,H+3.834);wall(x+s*4.106,55.008,.277,8.536,H,H+3.64);
    for(let k of [-1,1]){
     const u=x+s*k*2.753;
     m.panel(u,H+1.872,50.872,2.843,3.739,.214,0x5b7777,ipe);
     wall(u,50.872,2.841,.247,H,H+3.738);
     for(let i=0;i<12;i++)q.panel(u+(i-5.5)*.234,H+1.873,50.743,.056,3.736,.073,teak,oak)
    }
    for(let j=0;j<11;j++){
     const z=51.023+j*.782;
     if(j>=4&&j<=6)continue;
     m.panel(x-s*4.068,H+1.828,z,.188,3.66,.746,stone,travertine);
     wall(x-s*4.068,z,.214,.793,H,H+3.663)
    }
    m.panel(x,H+3.472,50.851,8.456,.844,.247,deep,ipe);
    label(gate,x,H+3.445,50.706,3.32,PI,s<0?'海 泉 冲 洗':'行 李 寄 存',s<0?'S H O W E R S':'L O C K E R S');
    for(let j=0;j<6;j++){
     const u=x+(j-2.5)*1.161;
     if(s<0){
       if(j%2===0){
        q.panel(u,H+1.22,57.977,.119,2.44,2.08,0x8b9a8e,ipe);
        q.pole([u+.832,H+.621,58.92],[u+.832,H+2.234,58.92],.025,gold,brushed);
        q.pole([u+.832,H+2.234,58.92],[u+.832,H+2.234,58.477],.027,gold,brushed);
        q.disc(u+.832,H+2.192,58.477,.201,.061,gold,brushed,18);
        q.disc(u+.832,H+2.151,58.477,.177,.022,deep,brushed,18);
        wall(u,57.977,.124,2.097,H,H+2.44)
       }
     }else{
       for(let k=0;k<2;k++){
        q.panel(u,H+.648+1.21*k,58.514,1.138,1.197,.88,j%2?0x4e7b77:0xaebfb8,ipe);
        q.panel(u-.393,H+.643+1.21*k,58.031,.079,.279,.067,gold,brushed);
        for(let a=0;a<4;a++)q.panel(u,H+.95+1.21*k+a*.047,58.063,.589,.021,.027,gunmetal)
       }
       wall(u,58.514,1.147,.891,H,H+2.452)
     }
    }
    palmTub(gate,x-s*3.665,H,49.311,.549);
    palmTub(gate,x+s*3.71,H,49.311,.579);
    for(let k of [-1,1])lounge(gate,x+1.563*k,H,61.792);
    canopy(gate,x,61.807,6.778,3.791,H+.965,s>0?teal:rose)
   }
   // A suspended canopy of five scallops, open above the pedestrian axis.
   for(let j=0;j<5;j++){
    const x=100+(j-2)*5.912;
    const p=(i,k)=>[x+2.961*i,H+4.687+.673*(1-i*i)+.533*k*k+1.239*(j===2?1:0),55+5.671*k];
    for(let i=0;i<12;i++)for(let k=0;k<8;k++){
      let a=i/6-1,b=k/4-1;
      const A=p(a,b),B=p(a+1/6,b),C=p(a+1/6,b+.25),D=p(a,b+.25),down=([x,y,z])=>[x,y-.163,z];
      m.face(A,B,C,D,j===2?salt:0xabc6c1,pearl);
      m.face(down(A),down(B),down(C),down(D),timber,oak);
      if(k===0||k===7){
        const l=k?D:A,r=k?C:B;
        m.face(l,r,down(r),down(l),gold,brushed);
        q.pole(down(l),down(r),.033,milk,glow,6)
      }
    }
    for(let k of [-1,1]){
      const u=x+k*2.949;
      m.panel(u,H+4.642,55,.176,.377,11.339,salt,pearl);
      for(let f of [-1,1])m.pole([u,H+3.511,55+f*4.019],[u,p(k,f*.73)[1]-.097,55+f*4.019],.086,bronze,brushed,9)
    }
    for(let i=0;i<6;i++){
      const y=p(i/3-.8,0)[1];
      slab(x+(i-2.5)*.986,55,.986,11.321,y+.388,.694)
    }
   }
   for(let s of [-1,1])for(let f of [-1,1]){
    m.disc(100+s*2.946,H+2.651,55+f*4.013,.136,5.304,bronze,brushed,16);
    wall(100+s*2.946,55+f*4.013,.279,.279,H,H+5.294)
   }
   for(let s of [-1,1]){
    m.panel(100,H+4.512,55+s*4.007,6.104,.316,.244,gold,brushed);
    label(gate,100,H+4.014,55+s*4.007,4.69,s<0?PI:0,'潮 汐 水 庭','M O O N    B A Y     /     A Q U A')
   }
   gate.finish()
 }
 const sandstone=0xddd3bb,teak=0xbe966d,milk=0xffe1a9;
 entrance();
 function act(x,y,z,r,name,callback,guard=null){
   R8.action(x,y,z,r,name,callback,()=>abs(P.y-y)<1.07&&(!guard||guard()),.33)
 }
 function destination(key,title,x,y,z,a,pitch,hint,play){
   Trips.point(key,title,x,y,z,a,pitch,hint,3.19);
   if(play)Trips.shortcuts[key]=play
 }
 const pierZone=area('潮汐水庭 · 双翼栈桥',101,93,50,83);
 const jetty=pierZone;
 function quay(){
   const {m,q}=jetty;
   // Small tread increments match ankle height on the gangway.
   const deck=s=>L(H-.011,YD,clamp((s-64)/15,0,1));
   for(let i=0;i<33;i++){
     const z=63+i*.5,y=deck(z+.25);
     m.panel(100,y-.149,z+.25,5.77,.297,.498,timber,ipe);
     slab(100,z+.25,5.77,.504,y,3.053);
     for(let s of [-1,1]){
       const u=100+s*2.812;
       m.panel(u,y-.357,z+.25,.195,.623,.506,gunmetal,brushed);
       if(!(i%3))m.disc(u,y-.969,z,.096,1.851,bronze,brushed,9);
       if(i%4===0){
         const len=min(2,79.5-z);
         const a=[u,deck(z)+1.069,z],b=[u,deck(z+len)+1.069,z+len];
         m.pole([u,y,z],a,.039,bronze,brushed,7);
         m.pole(a,b,.052,bronze,brushed,8);
         q.face(a,b,[u,b[1]-.971,z+len],[u,a[1]-.971,z],0x99b6b9,lens);
         wall(u,z+len/2,.098,len+.059,y-.21,y+1.117);
         if(i%8===0){
          q.disc(u,a[1]+.079,z,.093,.174,milk,glow,14);
          q.disc(u,a[1]+.18,z,.141,.047,gold,brushed,10)
         }
       }
     }
   }
   pier(jetty,100,91.42,5.78,23.84);
   pier(jetty,104.45,106.19,73.18,5.7);
   pier(jetty,116,111.38,8.37,4.68);
   ladder(jetty,116,113.72,1);
   const softRail=(a,b)=>rail(jetty,a,b,YD,1.043);
   for(let [a,b] of [
     [[97.301,79.5],[97.301,83.604]],[[97.301,86.482],[97.301,94.017]],
     [[102.7,79.5],[102.7,103.225]],[[68.021,103.519],[91.016,103.519]],
     [[68.052,108.88],[71.659,108.88]],[[78.375,108.88],[111.789,108.88]],
     [[120.245,108.88],[140.824,108.88]],[[140.821,103.543],[140.821,108.88]],
     [[103.039,103.515],[109.341,103.515]],[[137.864,103.515],[140.862,103.515]]
   ])softRail(a,b);
   ladder(jetty,97.11,85.046,-1,true);
   // Service-island opening and two-way steps to the sea at the end of the pier.
   ladder(jetty,67.86,106.21,-1,true);
   for(let x of [84.055,104.29,110.347,134.55]){
     for(let f of [0,1]){
       const u=x+f*.833;
       m.disc(u,YD+.389,108.593,.056,.814,bronze,brushed,10);
       q.hoop(u,YD+.679,108.459,.317,.073,rose,wool,'z',26);
       for(let s of [-1,1])q.panel(u+.318*s,YD+.688,108.456,.151,.134,.16,milk,wool,.029);
       wall(u,108.502,.727,.271,YD,YD+1.09)
     }
   }
   for(let x of [80.522,105.625,129.137]){
    const z=108.277;
    m.panel(x,YD+.393,z,3.405,.129,.732,teak,ipe);
    q.panel(x,YD+.501,z,3.335,.114,.678,teal,wool,.049);
    q.panel(x,YD+.808,z+.336,3.475,.449,.091,teak,ipe,.036,[-.147,0,0]);
    for(let s of [-1,1])m.panel(x+s*1.372,YD+.179,z,.137,.346,.612,bronze,brushed);
    wall(x,z,3.457,.843,YD,YD+.969)
   }
   // Stagger the information posts outside the clear walking lane.
   for(let s of [-1,1]){
     const x=100+s*2.091,z=90.882;
     m.disc(x,YD+1.103,z,.078,2.208,bronze,brushed,10);
     wall(x,z,.189,.19,YD,YD+2.348);
     label(jetty,x,YD+1.967,z-.113,2.068,PI,s===1?'←  造 浪 站':'飞 索 台  →',s===1?'W A V E':'Z I P   D O C K');
     label(jetty,x,YD+1.381,z-.113,2.068,PI,s===1?'漂 流  ↑':'海 泳 区  →',s===1?'D R I F T':'L A G O O N');
     wall(x,z-.113,2.051,.112,YD+1.116,YD+2.256)
   }
   jetty.finish()
 }
 quay();
 // A wet slate bay; the moving spray is shared with the flow rider.
 const sprayBase=R8.canvasTexture(64,64,ctx=>{
   const f=ctx.createRadialGradient(32,32,0,32,32,32);
   f.addColorStop(0,'rgba(245,255,255,1)');f.addColorStop(.35,'rgba(236,253,255,.77)');f.addColorStop(1,'rgba(195,237,248,0)');
   ctx.fillStyle=f;ctx.fillRect(0,0,64,64)
 },'海水微滴');
 function spray(name,n,size){
  const g=new T.BufferGeometry();
  const points=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',points);
  const mat=new T.PointsMaterial({map:sprayBase,size,transparent:true,depthWrite:false,opacity:.79,blending:T.NormalBlending});
  const mesh=new T.Points(g,mat);mesh.frustumCulled=false;mesh.name=name;mesh.visible=false;actual.add(mesh);
  return {points,mat,mesh}
 }
 const rinse=spray('贝石冲洗间',201,.051);
 let rinseTime=0;
 act(90.78,H,56.684,2.287,'海泉冲洗 · 免费',async()=>{
   if(await Life9.pay('shower')){rinseTime=5.91;toast('冲洗中，海盐已洗去。')}
 },()=>P.z<58.889&&P.z>51.028);
 act(109.352,H,56.589,2.608,'水庭寄存柜',()=>Life9.open('luggage'),()=>P.z<58.72&&P.z>51.125);
 game.tick((t,dt)=>{
   if(!(rinseTime>0))return;
   rinseTime=max(0,rinseTime-dt);rinse.mesh.visible=rinseTime>0&&hypot(P.x-91,P.z-57)<18;
   if(!rinse.mesh.visible)return;
   for(let j=0;j<201;j++){
    const x=88.578+(j%3)*2.322,k=(hash(j,41)+t*1.75)%1,a=j*2.4,r=.117+k*.236;
    rinse.points.setXYZ(j,x+cos(a)*r,H+2.15-2.136*k**1.84,58.477+sin(a)*r)
   }
   rinse.points.needsUpdate=true
 });
 destination('splashGate10','月牙湾 · 潮汐水庭',100,H,47.967,PI,.083,'西侧冲洗、东侧寄存。穿过穹顶，沿栈桥到海泳区和三项水上体验。');
 // The enclosed side has flexible, yielding dividers; real sea and its near
 // shore depth field continue all the way through the swimming area.
 const swim=area('潮汐水庭 · 海泳区',81,82,20,60);
 function swimLanes(){
   const {m,q}=swim;
   for(let x of [66.313,72.994,79.673,86.357]){
     const start=x<70?69.3:74.811;
     for(let z=start,i=0;z<92;z+=.643,i++){
       const a=z+.322;
       m.pole([x,.115,z],[x,.115,z+.51],.081,i%8<3?rose:salt,pearl,8);
       q.pole([x,.1,z+.481],[x,.1,z+.655],.017,bronze,brushed,6);
       if(i%9===0)q.hoop(x,.115,a,.089,.014,deep,brushed,'z',12)
     }
   }
   for(let j=0;j<34;j++){
    let x=66.549+j*.616;
    m.pole([x,.109,92.519],[x+.521,.109,92.519],.104,j%6<3?teal:milk,pearl,9)
   }
   swim.finish()
 }
 swimLanes();
 const tower=area('逆风飞索 · 瞭望台',78,105,29,76);
 const ZY=TALL+4.357,ZEND=6.277;
 const lineY=z=>L(ZY,ZEND,(z-105)/42)-.786*sin(PI*(z-105)/42);
 function towerFrame(){
   const {m,q}=tower;
   pier(tower,94.534,100.517,5.16,5.646);
   // Forty-eight 200-mm treads. Collision sheets follow the slope rather
   // than sealing the air or water underneath the flight.
   for(let j=0;j<48;j++){
     const x=94.176-(j+.5)*.342,y=YD+(j+1)*.2;
     m.panel(x,y-.101,101.858,.341,.198,2.546,salt,paver);
     q.panel(x+.152,y-.046,101.858,.034,.041,2.532,gold,glow);
     slab(x,101.858,.344,2.551,y,.376);
     for(let s of [-1,1]){
       const z=101.858+s*1.238;
       wall(x,z,.093,.363,y-.284,y+1.147,PI/2);
       if(j%3===0)q.panel(x,y+.472,z,.047,1.247,.054,gold,brushed)
     }
   }
   for(let s of [-1,1]){
     let z=101.858+1.238*s;
     for(let h of [-.256,.379,.773,1.129])m.pole([94.181,YD+h, z],[77.729,TALL+h,z],h<0?.121:h>1?.052:.024,h<0?teal:bronze,brushed,8);
     for(let j=0;j<4;j++){
       const x=91.98-j*3.762,y=YD+(94.176-x)*.585-.199;
       m.pole([x,-1.58,z],[x,y,z],.103,deep,brushed,10);wall(x,z,.21,.21,-1.591,y)
     }
   }
   plate(m,74.798,103.984,6.34,9.563,1.342,TALL,.374);
   for(let s of [-1,1])for(let f of [-1,1]){
     const x=74.993+2.222*s,z=104.134+3.428*f;
     m.disc(x,(TALL-1.864)/2,z,.167,TALL+1.145,deep,brushed,16);
     wall(x,z,.337,.337,-1.627,TALL-.347);
     for(let h of [1.2,3.39,5.58,7.77,9.96])q.disc(x,h,z,.189,.098,gold,brushed,16)
   }
   for(let f of [-1,1])for(let j=0;j<2;j++){
     const z=104.134+3.428*f;
     for(let s of [-1,1]){
       const u=74.993+2.222*s,v=74.993-2.222*s,b=1.25+4.163*j,t=b+4.112;
       m.pole([u,b,z],[v,t,z],.074,teal,brushed,8);
       for(let k=0;k<11;k++)edge([L(u,v,k/11),z],[L(u,v,(k+1)/11),z],.152,L(b,t,k/11)-.074,L(b,t,(k+1)/11)+.069)
     }
   }
   for(let [a,b] of [[[71.99,100.79],[71.99,107.43]],[[72.067,100.88],[73.112,99.411]],[[73.112,99.411],[76.43,99.411]],[[77.788,103.209],[77.788,107.561]],[[71.989,107.42],[73.347,108.51]],[[77.771,107.42],[76.511,108.51]],[[73.347,108.51],[76.511,108.51]]])rail(tower,a,b,TALL);
   // A taut shade stops before the carriage. The two primary hangers
   // are fully independent of the freestanding end frame.
   canopy(tower,74.829,101.989,5.583,4.918,TALL+1.049);
   for(let f of [0,1]){
    const z=f?147:105,h=f?ZEND:ZY;
    const base=f?-1.68:TALL;
    for(let s of [-1,1]){
     let x=75+s*1.961;
     m.pole([x,base,z],[x,h+.354,z],.131,bronze,brushed,12);
     wall(x,z,.29,.29,base,h+.369);
     q.disc(x,h+.422,z,.18,.186,milk,glow,12)
    }
    m.panel(75,h+.183,z,4.35,.293,.287,deep,brushed,.069);
    wall(75,z,4.361,.291,h+.026,h+.351)
   }
   for(let i=0;i<42;i++){
     const z=105+i;
     m.pole([75,lineY(z),z],[75,lineY(z+1),z+1],.027,gunmetal,brushed,7);
     wall(75,z+.5,.062,1.015,lineY(z+1)-.028,lineY(z)+.027)
   }
   label(tower,75,TALL+2.545,105.146,2.728,PI,'逆 风 飞 索','Z I P    /    0 1');
   label(tower,92.035,YD+2.461,103.119,2.934,PI,'飞 索 登 台  →','Z I P     S T A I R S');
   tower.finish()
 }
 towerFrame();
 // Engineered standing wave. The walkable bed, board and tessellated
 // surface follow the same cross-section; only the top skin has capillary waves.
 const XW=123.5,ZW=88.5,WW=16,DW=21;
 const crest=z=>YD+.046+2.581*Math.exp(-(((z-85.04)/3.344)**2));
 const swell=(x,z,t)=>crest(z)+.027*sin(x*1.731+t*2.76+z*.831)+.022*sin(z*2.741-t*8.59)+.012*cos(4.97*x+z*1.23-t*4.13);
 const flow=area('逐浪台 · 海水冲浪池',123.5,89,23,59);
 const tide=phong('月牙湾 · 翻涌的海水',0xffffff,117,0x6b838d,{side:T.DoubleSide});
 const foamAt={value:new V(0,0,0)};
 tide.userData.islandLight=true;tide.customProgramCacheKey=()=>'splash:sheetWave';
 tide.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{waveTime10:waveTime,slate10:{value:seaTiles},noise10:{value:lut},night10:nightMix,mid10:midnight9,solar10:fx.dir,wake10:foamAt});
  const link='varying vec3 water10;uniform float waveTime10;\n';
  sh.vertexShader=link+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float t=waveTime10,x=position.x,z=position.z;
    transformed.y+=.027*sin(x*1.731+t*2.76+z*.831)+.022*sin(z*2.741-t*8.59)+.012*cos(4.97*x+z*1.23-t*4.13);
    water10=transformed;
  `);
  sh.fragmentShader=link+'uniform sampler2D slate10,noise10;uniform float night10,mid10;uniform vec3 solar10,wake10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p10=water10.xz-vec2(123.5,88.5);
    float t10=waveTime10;
    vec2 z10=p10*vec2(.242,.071)+vec2(.004,-.231)*t10;
    vec4 a10=texture2D(slate10,z10*.618);
    vec4 b10=texture2D(slate10,z10*vec2(1.137,2.07)+a10.rg*.091+vec2(-.012,.105)*t10);
    vec3 c10=texture2D(noise10,z10*.26+a10.gr*.042).rgb;
    float g10=exp(-pow(abs(p10.y+3.46)/3.344,2.));
    vec2 rip10=.32*(a10.rg-.5)+.21*(b10.gr-.5);
    vec3 n10=normalize(vec3(rip10.x,1.,.461*(p10.y+3.46)*g10+rip10.y));
    vec3 v10=normalize(cameraPosition-water10);
    vec3 r10=reflect(-v10,n10);
    vec3 sky10=mix(vec3(.081,.241,.253),vec3(.579,.867,1.),smoothstep(-.3,.56,r10.y));
    sky10=mix(sky10,vec3(.443,.268,.326),night10);sky10=mix(sky10,vec3(.029,.051,.118),mid10);
    vec2 mosaic10=p10*vec2(3.8,3.9)+rip10*.823;
    vec2 seam10=abs(fract(mosaic10)-.5);
    float tiles10=1.-.137*smoothstep(.433,.499,max(seam10.x,seam10.y))*(1.-smoothstep(.06,.4,fwidth(mosaic10.x)));
    float shadow10=1.-smoothstep(6.61,7.91,abs(p10.x));
    vec3 pool10=mix(vec3(.012,.273,.314),vec3(.062,.688,.751),.374+.43*c10.g+.16*g10);
    pool10*=tiles10*(.753+.247*shadow10);
    pool10+=vec3(.42,.59,.42)*(.71*a10.z+.49*b10.z)*(.54+.33*b10.w);
    float wd10=distance(p10,wake10.xy);
    float broken10=smoothstep(.45,.75,b10.w*.61+a10.w*.53+.251*a10.z);
    float froth10=smoothstep(7.28,8.,abs(p10.x)+.73*(c10.x-.41))+.787*smoothstep(9.361,10.67,abs(p10.y)+c10.g);
    froth10+=.84*smoothstep(.647,.988,g10+.32*(c10.g-.54))*(.27+.927*broken10);
    froth10+=wake10.z*exp(-2.7*wd10)*1.84;
    pool10=mix(pool10,vec3(.832,.971,.972),clamp(froth10*(.32+.78*broken10)+.064*broken10,0.,.949));
    pool10*=mix(vec3(.827,1.,1.),vec3(.41,.546,.73),night10);
    pool10*=mix(vec3(1.),vec3(.35,.653,.868),mid10);
    float rim10=pow(1.-clamp(dot(v10,n10),0.,1.),3.5);
    float sun10=max(0.,dot(r10,normalize(solar10)));
    vec3 glints10=vec3(1.,.887,.657)*(1.816*pow(sun10,118.)+.19*pow(sun10,18.))*(1.-mid10);
    outgoingLight=mix(pool10,sky10,.092+.64*rim10)+glints10;
    outgoingLight+=night10*vec3(.118,.267,.219)*smoothstep(6.1,8.,abs(p10.x));
    #include <opaque_fragment>
  `)
 };
 function waveHouse(){
   const {m,q}=flow;
   // Segmented basin walls never bridge over the pedestrian aisle.
   for(let j=0;j<72;j++){
    const a=78+j*DW/72,b=78+(j+1)*DW/72,y=crest((a+b)*.5);
    slab(XW,(a+b)*.5,WW+.021,b-a+.009,y-.071,5.132);
    for(let s of [-1,1]){
     const u=XW+s*WW*.5,v=u+s*.662;
     let A=[u,crest(a)+.297,a],B=[u,crest(b)+.297,b];
     m.face([u,.71,a],A,B,[u,.71,b],0x378b96,pearl);
     m.face(A,[v,crest(a)+.379,a],[v,crest(b)+.379,b],B,salt,pearl);
     m.face([v,crest(a)+.379,a],[v,.728,a],[v,.728,b],[v,crest(b)+.379,b],teal,travertine);
     m.pole(A,B,.083,gold,brushed,6);
     q.pole([v,crest(a)+.217,a],[v,crest(b)+.217,b],.031,milk,glow,6);
     wall((u+v)*.5,(a+b)*.5,.669,b-a+.019,YD-.36,max(crest(a),crest(b))+.392)
    }
   }
   const N=59,M=81,vertices=[],indices=[];
   for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
    const n=j*(N+1)+i,x=XW-WW*.5+WW*i/N,z=ZW-DW*.5+DW*j/M;
    vertices.push(x,crest(z),z);if(i&&j)indices.push(n-N-2,n-1,n,n,n-N-1,n-N-2)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);
   g.computeVertexNormals();g.computeBoundingSphere();
   const sheet=R8.draw(flow.shell,g,tide,'潮汐水庭 · 驻波面',false);
   sheet.receiveShadow=false;
   pier(flow,XW,76.034,28.07,3.932);
   pier(flow,XW,101.17,28.07,4.34);
   for(let s of [-1,1]){
    const u=XW+11.018*s;
    pier(flow,u,88.5,6.037,21);
    rail(flow,[XW+13.849*s,74.39],[XW+13.849*s,103.382],YD);
    // Pump ribs, adjustable nozzles, rails and overwater seating.
    for(let j=0;j<19;j++){
      const x=XW+(.5+j)*.405*s;
      q.panel(x,YD+.065,78.023,.372,.112,.196,gunmetal,brushed);
      q.panel(x,YD+.107,78.074,.265,.029,.112,milk,glow)
    }
    for(let j=0;j<7;j++){
     let z=79.35+j*2.919,h=crest(z);
     const x=XW+s*8.67;
     m.panel(x,YD+.5*(h-YD+.329),z,.33,h-YD+.463,.315,salt,pearl);
     q.disc(x,h+.443,z,.161,.161,bronze,brushed,12);
     q.disc(x,h+.582,z,.142,.149,milk,glow,12);
     wall(x,z,.331,.321,YD-.1,h+.632)
    }
    for(let j=0;j<4;j++)lounge(flow,u+s*.97,YD,84.924+j*3.456,-1);
    canopy(flow,u,90.108,4.922,16.932,YD+1.051,teal);
    const x=XW+s*5.507;
    m.disc(x,YD+1.769,100.397,.104,3.538,bronze,brushed,14);
    wall(x,100.397,.226,.226,YD,YD+3.538)
   }
   rail(flow,[109.723,74.307],[137.266,74.307],YD);
   for(let i=0;i<29;i++)q.panel(123.5+(i-14)*.506,YD+.012,99.514,.451,.018,.629,0x425e5b,brushed);
   m.panel(XW,YD+3.444,100.397,11.162,.109,.16,gunmetal,brushed);
   wall(XW,100.397,11.17,.164,YD+3.38,YD+3.519);
   label(flow,XW,YD+3.116,100.511,3.926,0,'逐 浪 台','S T A N D I N G    W A V E');
   wall(XW,100.511,3.931,.122,YD+2.604,YD+3.63);
   flow.finish()
 }
 waveHouse();
 const board=group('桐木短板',actual),boardModel=model(board,false);
 function shortBoard(){
   const m=boardModel;
   const p=(a,v,h)=>{
    let z=.914*cos(a),w=.287*sin(a)*(.924+.136*cos(a));
    return [w*v,.176+h+.091*z**4,z*v]
   };
   for(let j=0;j<36;j++){
    const a=TAU*j/36,b=TAU*(j+1)/36;
    const u=p(a,1,0),v=p(b,1,0);
    m.face(u,v,p(b,1,-.084),p(a,1,-.084),rose,pearl);
    m.face([0,.179,0],u,v,[0,.179,0],salt,pearl);
    m.face([0,.087,0],p(a,1,-.084),p(b,1,-.084),[0,.087,0],teal,pearl);
    m.pole(u,v,.012,bronze,brushed,5)
   }
   for(let j=0;j<13;j++)m.panel(0,.204,-.47+.076*j,.424,.014,.064,j%4?teal:deep,wool);
   m.end();board.visible=false
 }
 shortBoard();
 const crestMist=spray('逐浪台 · 白沫飞溅',301,.193);
 const target=group('流光落点',actual);
 const marker=model(target,false);
 for(let i=0;i<12;i++){
   const a=TAU*i/12;
   marker.pipe([[.883*cos(a),0,.883*sin(a)],[.883*cos(a+.168),0,.883*sin(a+.168)],[.883*cos(a+.341),0,.883*sin(a+.341)]],.062,milk,R8.luminous,6,4)
 }
 marker.end();target.visible=false;
 const markerMesh=target.children[0].geometry.attributes.position;
 const markerBase=markerMesh.array.slice();
 markerMesh.setUsage(T.DynamicDrawUsage);
 function guest(t,x,y,z,a,mode,bank=0,pitch=0){
   const player=partnerModels[state.seat];player.root.visible=true;
   player.root.position.set(x,y,z);player.root.rotation.set(pitch,a,bank,'YXZ');
   player.pose(t,0,false,mode,0,false,0);
   return player
 }
 function setP(x,y,z,yaw,speed){
   P.x=x;P.y=y;P.z=z;P.yaw=yaw;P.pitch=-.133;state.speed=speed
 }
 const picture=name=>()=>Trips.snapshot('潮汐水庭 · '+name);
 const leave=()=>Trips.leave();
 function frameView(s,x,y,z,a,d,h,look=0){
   const theta=a+s.pan,r=d*max(1,.847*innerHeight/innerWidth);
   const eye=new V(x-r*sin(theta),y+h-clamp(s.tilt,-.95,.28)*r,z+r*cos(theta));
   const pt=new V(x+look*sin(a),y+.579,z-look*cos(a));
   Trips.gaze(eye,pt,58)
 }
 function flowRide(){
   const goals=[[-3,1],[2.83,-1.76],[.33,-3.183],[-3.903,-2.671],[4.035,.71],[0,3.545]];
   const s={kind:'splashFlow10',title:'逐浪台 · 追光冲板',pad:true,exit:'splashFlow10'};
   function reset(){Object.assign(s,{x:0,z:3.28,vx:0,vz:0,n:0,clock:0,touch:0,done:false,pan:0,tilt:0,close:false})}
   function run(dt,i){
     if(!s.done)s.clock+=dt;
     const n=max(1,Math.ceil(dt*60));
     for(let j=0;j<n;j++){
      const d=dt/n,f=1-Math.exp(-d*4.397);
      const dx=s.done?0:i.h*5.424+sin(s.t*1.317)*.436;
      const dz=s.done?0:-i.v*5.269+.447*cos(.636*s.t)-s.z*.113;
      s.vx+=(dx-s.vx)*f;s.vz+=(dz-s.vz)*f;
      s.x=clamp(s.x+d*s.vx,-6.499,6.499);s.z=clamp(s.z+d*s.vz,-5.994,7.291);
      if(!s.done){
       let [u,v]=goals[s.n];
       if(hypot(s.x-u,s.z-v)<1.094){
         s.n++;chime();s.done=s.n===goals.length
       }
      }
     }
     const x=XW+s.x,z=ZW+s.z,t=state.time;
     const height=swell(x,z,t);
     setP(x,height+.129,z,0,hypot(s.vx,s.vz));
     board.position.set(x,height-.092,z);
     board.rotation.set(Math.atan2(swell(x,z+.37,t)-swell(x,z-.37,t),.74),PI-.085*s.vx,.045*s.vx,'YXZ');
     board.visible=true;target.visible=!s.done;
     foamAt.value.set(s.x,s.z,1);
     if(!s.done){
       const [u,v]=goals[s.n];
       target.position.set(XW+u,crest(ZW+v)+.123,ZW+v);
       target.rotation.y=t*.574;
       for(let j=0;j<markerMesh.count;j++){
         const a=markerBase[j*3],b=markerBase[j*3+2],k=target.rotation.y;
         markerMesh.setY(j,markerBase[j*3+1]+swell(XW+u+a*cos(k)+b*sin(k),ZW+v-a*sin(k)+b*cos(k),t)-crest(ZW+v))
       }
       markerMesh.needsUpdate=true;
       let delta=hypot(u-s.x,v-s.z);
       Trips.status('追光 '+s.n+' / 6　'+s.clock.toFixed(1)+' 秒','WASD 或摇杆控板，追逐光圈　'+(delta<1.61?'快到了':(abs(u-s.x)>.806?(s.x<u?'向右 ':'向左 '):'')+(abs(v-s.z)>.843?(v<s.z?'前推':'后退'):'')),s.n/6)
     }else Trips.status('六圈完成 · '+s.clock.toFixed(1)+' 秒','按 E 再来一局，或按 Q 返回池边。',1)
   }
   s.enter=()=>{reset();run(0,{h:0,v:0})};s.tick=run;
   s.buttons=[['KeyC',()=>s.close?'全景':'跟拍',()=>{s.close=!s.close;s.pan=s.tilt=0}],['KeyF','拍照',picture('逐浪台')],['KeyE','重来',reset],['KeyQ','离池',leave]];
   s.cast=t=>{
    const a=guest(t,P.x,P.y-.081,P.z,board.rotation.y+.637,'电动冲浪板',board.rotation.z);
    a.standOn(board,true)
   };
   s.lens=()=>{
     if(s.close){
       // Keep the tracking eye inside the headwall and the sign truss. In
       // portrait, widening the orbit would put the beam in front of the rider.
       const a=clamp(s.pan,-1.13,1.13),d=5.628;
       const x=clamp(P.x-sin(a)*d,116.09,130.91),z=min(99.16,P.z+cos(a)*d);
       const y=max(crest(z)+2.256,P.y+3.521-1.741*clamp(s.tilt,-.97,.424));
       Trips.gaze(new V(x,y,z),new V(P.x,P.y+.71,P.z-.52),59)
     }
     else{
       const d=max(12.21,innerHeight/innerWidth*10.67);
       Trips.gaze(new V(123.5+s.pan*2.15,11.08+d*.42-s.tilt,ZW+d*.752),new V(123.5,2.1,ZW),54)
     }
   };
   s.free=()=>{target.visible=board.visible=false;foamAt.value.set(0,0,0)};
   Trips.begin(s)
 }
 destination('splashFlow10','潮汐水庭 · 逐浪台',XW,YD,101.749,0,.022,'在海水冲浪池里用摇杆控制短板，依次穿过六个光圈。',flowRide);
 act(XW,YD,101.287,3.6,'逐浪台 · 操控冲浪板',flowRide);
 game.tick(t=>{
    crestMist.mesh.visible=hypot(P.x-XW,P.z-ZW,P.y-3)<57;
    if(!crestMist.mesh.visible)return;
    for(let j=0;j<301;j++){
     const f=(hash(j,758)+t*.904)%1;
     const r=board.visible&&j<161;
     let x=r?P.x+.551*(j%2?1:-1)*(.51+f)*hash(j,663):XW+(hash(j,58)-.5)*15.765;
     let z=r?P.z+.175+f*1.613:84.372+hash(j,743)*.841+f*1.646;
     crestMist.points.setXYZ(j,x,swell(x,z,t)+.027+4*f*(1-f)*(.129+hash(j,107)*.527),z)
    }
 });
 // Redundant sheaves on a single overhead line. During free fall the
 // trolley brakes independently; an empty seat returns to the start on exit.
 const carriage=group('逆风飞索 · 双轮吊座',actual);
 const cart=model(carriage,false);
 for(let side of [-1,1]){
   for(let z of [-.137,.137]){
    cart.pole([side*.026,.069,z],[side*.099,.069,z],.106,bronze,brushed,14);
    cart.pole([side*.088,.069,z],[side*.113,.069,z],.054,salt,pearl,12)
   }
   cart.panel(side*.094,-.064,0,.043,.232,.462,teal,brushed,.018);
   cart.pipe([[side*.093,-.156,0],[side*.214,-.432,0],[side*.431,-.834,0],[side*.394,-1.66,.013]],.024,gunmetal,brushed,7,10);
   cart.pole([side*.348,-1.193,.061],[side*.37,-1.366,.469],.027,gold,brushed,7);
   cart.panel(side*.36,-1.378,.305,.039,.219,.393,rose,wool);
   cart.panel(side*.347,-1.562,.108,.055,.233,.536,gunmetal,wool)
 }
 cart.panel(0,-1.658,.044,.788,.111,.627,teal,wool,.052);
 cart.panel(0,-1.363,-.249,.782,.562,.096,gunmetal,wool,.041);
 cart.pole([-.419,-1.198,.343],[.419,-1.198,.343],.033,bronze,brushed);
 cart.end();
 const ZS=107.31,aimZ=133;
 let carriageBlock;
 function lockSeat(){
   if(!carriageBlock)carriageBlock=liveBlock(75,ZS,.866,.739,0,lineY(ZS)-1.737,lineY(ZS)+.157,'splashSeat')
 }
 lockSeat();
 const parkCart=()=>carriage.position.set(75,lineY(ZS),ZS);
 parkCart();
 const mark=area('落水靶 · 水面光环',75,133,9,60);
 for(let j=0;j<3;j++){
   const r=[1.361,3.027,4.798][j];
   each(loop(24,a=>[75+r*cos(a),aimZ+r*sin(a)]),(a,b,i)=>{
    mark.m.pole(xyz(a,.102),xyz(mix(a,b,.923),.102),j?.077:.094,i%3?j===1?teal:j===2?rose:milk:gold,i%3?pearl:glow,8);
   })
 }
 mark.finish();
 const drop=spray('飞索 · 环形入水浪花',248,.21);
 const cableStart='splashZip10';
 function lineRide(){
   const s={kind:cableStart,title:'逆风飞索 · 定点入海',pad:true,exit:cableStart};
   function reset(){
     Object.assign(s,{z:ZS,v:0,trolley:ZS,y:lineY(ZS)-2.081,phase:0,vh:0,dist:0,pan:0,tilt:0,close:false,air:0,fall:0});
     parkCart();drop.mesh.visible=false;
     setP(75,s.y,ZS,PI,0)
   }
   function release(){
     if(s.phase!==1||s.z<111.728)return;
     s.phase=2;s.vh=-.13*s.v;s.fall=0
   }
   function update(dt,i){
     const n=max(1,Math.ceil(dt*60));
     for(let j=0;j<n;j++){
       const step=dt/n;
       if(!s.phase&&i.v>.105)s.phase=1;
       if(s.phase===1){
         s.v=clamp(s.v+step*(2.246+max(0,i.v)*4.158+min(0,i.v)*11.15-.247*s.v),1.251,12.57);
         s.z+=step*s.v;s.trolley=s.z;s.y=lineY(s.z)-2.089;
         if(s.z>=137.48)release()
       }else if(s.phase===2){
         s.trolley=min(145.39,s.trolley+s.v*step*Math.exp(-4*s.fall));
         s.fall+=step;s.z+=s.v*step;
         s.y+=s.vh*step-9.361*step*step;s.vh-=18.722*step;
         if(s.y<=-.604){
           s.phase=3;s.y=-.756;s.dist=abs(s.z-aimZ);s.air=0;chime()
         }
       }else if(s.phase===3){
         s.air+=step;s.y=-.91-.212*sin(min(1,s.air/.556)*PI);
       }
     }
     carriage.position.set(75,lineY(s.trolley),s.trolley);
     setP(75,s.y,s.z,PI,s.phase===3?0:s.v);
     if(!s.phase)Trips.status('起点 · 目标在前方 26 米','按 E 出发。W 加速，S 制动。到合适位置按空格松脱。');
     if(s.phase===1){
       const vy=-.13*s.v,dtLand=(vy+sqrt(vy*vy+37.444*(s.y+.604)))/18.722,pred=s.z+s.v*dtLand-aimZ;
       Trips.status(Math.round(s.v*3.6)+' km/h　'+(s.z<111.728?'滑出平台':abs(pred)<1.4?'现在松手！':(pred>0?'将越过 ':'还差 ')+abs(pred).toFixed(1)+' m'),
         'W 加速 / S 制动　空格或 E 松手　越接近内圈越好',(s.z-ZS)/30.17)
     }
     if(s.phase===2)Trips.status('已松脱','准备入水。');
     if(s.phase===3){
       Trips.status((s.dist<1.4?'命中金心':s.dist<3.03?'命中中圈':s.dist<4.872?'命中外圈':'圈外')+'　距中心 '+s.dist.toFixed(2)+' m','可重新出发，或选择游回西侧台阶。',1);
       drop.mesh.visible=s.air<1.481;
       if(drop.mesh.visible){
        for(let j=0;j<248;j++){
          let a=j*2.399,v=hash(j,514),f=clamp(s.air/(.611+v*.846),0,1),r=.256+f*(1.461+hash(j,618)*1.992);
          drop.points.setXYZ(j,75+r*cos(a),-.051+4*f*(1-f)*(.381+2.341*v),s.z+r*sin(a))
        }
        drop.points.needsUpdate=true
       }
     }
   }
   const press=()=>{
     if(s.phase===3){reset();s.phase=1}
     else if(s.phase===0)s.phase=1;
     else if(s.phase===1)release()
   };
   s.enter=()=>{carriageBlock?.();carriageBlock=null;reset();update(0,{v:0})};s.tick=update;
   s.buttons=[['KeyE',()=>s.phase===3?'再来一次':s.phase?'松脱':'出发',press,'main'],
    ['Space','入水',release],['KeyC',()=>s.close?'外景':'跟随',()=>{s.close=!s.close;s.pan=s.tilt=0}],
    ['KeyF','留影',picture('逆风飞索')],['KeyR','游回去',()=>{
      if(s.phase!==3){toast('落水后可以自由游泳。');return}
      const a=safeSite(75,s.z,-1.16,false,2.4,state.peer);
      if(a)Trips.leave(true,{...a,yaw:-.362,pitch:-.064})
    }],['KeyQ','回平台',leave]];
   s.lens=()=>{
    const k=s.phase===3?S(0,.767,s.air):0;
    const angle=s.close?PI:PI+.94;
    const focus=new V(75,max(.294,s.y+1.104),s.z);
    const d=(s.close?5.414:9.151)*max(1,innerHeight/innerWidth*.898);
    const follow=angle+s.pan,lift=s.close?2.42:4.041;
    let height=max(2.21,focus.y+lift-s.tilt*2.8);
    const p=new V(75-sin(follow)*d,height,s.z+cos(follow)*d);
    if(p.z<107.46&&abs(p.x-75)<4.1){p.y=max(p.y,TALL+4.172);p.x=min(p.x,71.116)}
    if(!s.close&&s.phase===1)focus.z+=min(4,(aimZ-s.z)*.11);
    focus.y-=k*.08;Trips.gaze(p,focus,58)
   };
   s.cast=t=>{
     const rider=guest(t,75,s.y,s.z,0,s.phase<2?'滑车':s.phase===2?'跳跃':'游泳',0,s.phase===2?.24:0);
     if(s.phase<2)rider.root.position.y=carriage.position.y-1.55-.49*rider.scale
   };
   s.free=()=>{drop.mesh.visible=false;parkCart();lockSeat()};Trips.begin(s)
 }
 act(75,TALL,104.623,2.971,'逆风飞索 · 定点入海',lineRide);
 destination(cableStart,'潮汐水庭 · 逆风飞索',75,TALL,103.993,PI,-.164,'从高架滑出，控制速度，松脱落进海面光环。',lineRide);
 // The drifting course uses the game's sea rather than an extra transparent
 // disk. A tangent-aligned ring, yielding marker pairs and intermittent jets
 // leave open passages for swimmers and for the guest on the back of the bay.
 const race=area('回潮漂流 · 浮标水道',116,132,31,84);
 const tube=group('回潮漂流 · 双囊浮圈',actual),tm=model(tube);
 const DR=116,DZ=132,AX=22,AZ=13.406;
 const channel=(t,u=0)=>[DR+(AX+u)*sin(t),DZ-(AZ+u)*cos(t)];
 const gates=[1,-1,-1,1,-1,1,1,-1].map((k,j)=>({t:(j+.84)*TAU/8,offset:k*1.744}));
 const flashes=[];
 function tubeAt(m,x,y,z,size,angled=false){
   const g=new T.TorusGeometry(.566,.189,11,46);
   m.primitive(g,x,y,z,size,size,size,0xe4dac3,pearl,angled?null:[PI/2,0,0]);g.dispose();
   for(let j=0;j<6;j++){
    const a=j*TAU/6;
    const k=new T.TorusGeometry(.566,.193,9,6,.473);
    m.primitive(k,x,y,z,size,size,size,j%2?teal:deep,pearl,angled?[0,0,a]:[PI/2,-a,0]);k.dispose()
   }
   if(!angled){
     m.hoop(x,y,z,.751*size,.017*size,gold,brushed,'y',44);
     m.hoop(x,y,z,.369*size,.015*size,teal,pearl,'y',34);
     for(let s of [-1,1])m.pipe([[x+s*.561*size,y+.179*size,z-.196*size],[x+s*.583*size,y+.243*size,z],[x+s*.56*size,y+.179*size,z+.196*size]],.023*size,deep,brushed,7,9)
   }
 }
 function course(){
   const {m,q}=race;
   for(let s of [-1,1])for(let i=0;i<104;i++){
    const a=i*TAU/104,b=(i+1)*TAU/104;
    if(s>0&&(i<2||i>101))continue;
    let p=channel(a,4.312*s),r=channel(b,4.312*s);
    m.pole(xyz(p,.075),xyz(mix(p,r,.788),.077),.089,i%4===0?rose:salt,pearl,8);
    q.pole(xyz(mix(p,r,.788),.074),xyz(r,.075),.018,teak,ipe,5)
   }
   for(let [i,g] of gates.entries()){
     const light=phong('浮标灯 '+i,0xffe4a6,70,0xa69670,{emissive:0xd89643,emissiveIntensity:.32});
     const center=channel(g.t,g.offset);
     const batch=model(group('流向标 '+i,race.shell),false);
     for(let s of [-1,1]){
       const [x,z]=channel(g.t,g.offset+s*1.477);
       m.disc(x,.116,z,.319,.205,s>0?teal:deep,pearl,17);
       m.disc(x,.276,z,.227,.173,salt,pearl,18);
       q.hoop(x,.244,z,.233,.024,gold,brushed,'y',16);
       batch.disc(x,.425,z,.167,.202,fleck,light,14)
     }
     batch.end();flashes.push(light)
   }
   for(let s of [-1,1]){
     let x=116+s*2.788;
     for(let j=0;j<3;j++)tubeAt(q,x,YD+.239+j*.389,111.728,.947);
     wall(x,111.728,1.406,1.407,YD,YD+1.349);
     m.pole([x,-1.48,113.45],[x,YD+3.39,113.45],.081,bronze,brushed,9);
     wall(x,113.45,.17,.17,-1.491,YD+3.398)
   }
   m.panel(116,YD+3.308,113.45,5.862,.137,.152,teak,ipe);
   label(race,116,YD+2.857,113.338,3.166,PI,'回 潮 漂 流','T I D A L    D R I F T');
   wall(116,113.39,5.857,.181,YD+2.428,YD+3.381);
   tubeAt(tm,0,0,0,1);tm.end();tube.visible=false;
   race.finish()
 }
 course();
 const wake=spray('漂流 · 浮圈尾浪',134,.188);
 const tubeID='splashDrift10';
 function drift(){
   const s={kind:tubeID,title:'回潮漂流 · 八道浮标',exit:tubeID,pad:true};
   function reset(){
     Object.assign(s,{a:0,offset:0,velocity:0,speed:3.11,score:0,n:0,done:false,clock:0,pan:0,tilt:0,over:false});
     for(let m of flashes){m.emissive.setHex(0xd89643);m.emissiveIntensity=.32}
   }
   function play(dt,i){
     if(!s.done)s.clock+=dt;
     const n=max(1,Math.ceil(dt*60));
     if(!s.done)for(let j=0;j<n;j++){
      const d=dt/n,t=s.a;
      const swirl=.616*sin(5*t+1.52*s.t)+.58*cos(7*t);
      s.velocity+=(-i.h*4.301+swirl-s.velocity)*(1-Math.exp(-d*3.991));
      s.offset=clamp(s.offset+s.velocity*d,-3.234,3.234);
      s.speed+=(4.51+2.414*i.v+.526*sin(t*3)-s.speed)*(1-Math.exp(-d*2.047));
      s.a+=s.speed*d/hypot((AX+s.offset)*cos(t),(AZ+s.offset)*sin(t));
      if(s.n<gates.length&&s.a>=gates[s.n].t){
        let pass=abs(s.offset-gates[s.n].offset)<1.228;
        const m=flashes[s.n];m.emissive.setHex(pass?0x39eac8:0xeb6932);m.emissiveIntensity=1.212;
        if(pass){s.score++;burst.value=state.time;chime()}
        s.n++
      }
      if(s.a>=TAU){s.a=TAU;s.done=true;s.speed=0;break}
     }
     const [x,z]=channel(s.a,s.offset);
     const a=Math.atan2((AX+s.offset)*cos(s.a),-(AZ+s.offset)*sin(s.a));
     tube.position.set(x,.143+.03*sin(s.t*2.793),z);
     tube.rotation.set(.023*sin(s.t*2.1),PI-a,-.055*s.velocity,'YXZ');
     tube.visible=true;wake.mesh.visible=!s.done;
     setP(x,-.23,z,a,s.speed);
     if(!s.done&&s.n<gates.length){
       const goal=gates[s.n],gap=goal.offset-s.offset;
       flashes[s.n].emissiveIntensity=1.54+.71*sin(s.t*4.19);
       Trips.status('通过 '+s.score+' / 8　·　第 '+(s.n+1)+' 道', (abs(gap)<.893?'保持航向':gap>0?'向左划，靠外圈':'向右划，靠内圈')+'　W 加速 / S 减速　穿过发光浮标',s.a/TAU)
     }else Trips.status((s.done?'回到起点':'即将靠岸')+' · '+s.score+' / 8　'+s.clock.toFixed(1)+' 秒','E 再漂一圈，Q 回码头。',s.a/TAU);
     for(let j=0;j<134;j++){
      const f=(hash(0,j)+s.t*1.22)%1;
      const v=s.a-.181*f,offset=s.offset+(j%2?1:-1)*(.61+.877*f*hash(j,6));
      let [u,w]=channel(v,offset);
      wake.points.setXYZ(j,u,.071+.081*sin(f*PI),w)
     }
     wake.points.needsUpdate=true
   }
   s.enter=()=>{reset();play(0,{h:0,v:0})};s.tick=play;
   s.buttons=[['KeyC',()=>s.over?'跟随':'高空',()=>{s.over=!s.over;s.pan=s.tilt=0}],['KeyF','留影',picture('回潮漂流')],['KeyE','重来',reset],['KeyQ','回码头',leave]];
   s.cast=t=>{const a=guest(t,P.x,tube.position.y-.386,P.z,tube.rotation.y,'休息',tube.rotation.z);a.root.position.y=tube.position.y+.128-.49*a.scale};
   s.lens=()=>frameView(s,P.x,.079,P.z,P.yaw,s.over?7.12:5.13,s.over?11.74:2.768,s.over?3.66:2.056);
   s.free=()=>{tube.visible=wake.mesh.visible=false;reset()};Trips.begin(s)
 }
 destination(tubeID,'潮汐水庭 · 回潮漂流',116,YD,111.796,PI,-.112,'推摇杆或按 A、D 改变浮圈航向，穿过八道浮标。',drift);
 act(116,YD,111.652,2.765,'坐上浮圈 · 回潮漂流',drift);
 // The crossing is shaded by two rolled-edge canopies. The open channel
 // below the oculus stays walkable. No rectangular collision across the void.
 const court=area('水弦廊 · 空中曲梁',100,101,18,61);
 function arches(){
   const {m,q}=court;
   const xm=100;
   for(let side of [-1,1]){
    function roof(u,v){
     const t=u*PI,angle=t+.073*sin(PI*v)*sin(t);
     const a=sin(angle),h=5.885*a+1.415*a*cos(2.11*t+side*.172)+.84*v*a;
     return [xm+side*(5.937-1.54*a)*cos(t)+v*.917*cos(t),YD+.487+h,
       106.19+side*(2.225+.777*a+1.572*a*cos(PI*u))-side*v*(.581+1.114*a)]
    }
    const low=([x,y,z])=>[x,y-.141,z];
    for(let i=0;i<42;i++){
     let a=i/42,b=(i+1)/42;
     for(let j=0;j<4;j++){
       const A=roof(a,j/4),B=roof(b,j/4),C=roof(b,(j+1)/4),D=roof(a,(j+1)/4);
       m.face(A,B,C,D,j===2?0xbed6d1:salt,pearl);
       m.face(low(D),low(C),low(B),low(A),teak,oak);
       if(j===0||j===3){
         const U=j?D:A,V=j?C:B;
         m.face(U,V,low(V),low(U),bronze,brushed);
         m.pole(low(U),low(V),.047,0xffdd9f,glow,7);
         q.pole(U,V,.041,salt,pearl,6)
       }
       if(i%2===0)q.pole(low(A),low(D),.046,bronze,brushed,5)
     }
     for(let j=0;j<4;j++){
       const A=roof(a,(j+.5)/4),B=roof(b,(j+.5)/4);
       edge([A[0],A[2]],[B[0],B[2]],.39,min(A[1],B[1])-.172,max(A[1],B[1])+.041)
     }
    }
    for(let i=0;i<23;i++){
      const t=(i+1)/24;
      const a=roof(t,0),b=roof(t,1);
      q.pole(a,b,.023,gold,brushed,5);
      if(i===11||i===5||i===17)Skyline9.lamp(...a,.485,.19,.84)
    }
    for(let end of [0,1]){
      const [x,y,z]=roof(end,.5);
      m.disc(x,YD+.275,z,.682,.619,bronze,brushed,20);
      q.disc(x,YD+.613,z,.629,.123,teal,glow,20);
      wall(x,z,1.306,1.306,YD,YD+.697);
      q.disc(x,YD+.812,z,.388,.363,deep,brushed,18);
    }
   }
   // Triangulated sun fins over the open north approach.
   for(let j=0;j<8;j++){
    const u=92.307+j*1.039,h=YD+3.964+1.074*sin(j*.487);
    for(let s of [-1,1]){
     const x=100+s*2.619;
     if(j===0||j===7){
       const base=j?YD+.141:YD;
       m.disc(x,(base+h)*.5,u,.077,h-base,bronze,brushed,10);
       wall(x,u,.17,.17,YD,h)
     }
     if(j){
       const old=YD+3.964+1.074*sin((j-1)*.487);
       m.pole([x,old,u-1.039],[x,h,u],.095,teal,brushed,8)
     }
    }
    const arch=t=>[100+2.739*cos(t),h+.771*sin(t),u];
    for(let i=0;i<14;i++){
     const a=arch(i*PI/14),b=arch((i+1)*PI/14);
     m.pole(a,b,.067,teak,ipe,7);
     const side=j%2?.346:.662;
     m.face(a,b,[b[0],b[1]-.077,b[2]+side],[a[0],a[1]-.077,a[2]+side],j%3?0xece4d1:0x729a9b,wool);
     if(i%3===0)wall((a[0]+b[0])/2,u+.28,1.574,.702,min(a[1],b[1])-.162,max(a[1],b[1])+.142)
    }
   }
   for(let s of [-1,1]){
     m.disc(100+s*1.529,YD+1.012,108.116,.128,2.024,bronze,brushed,12);
     wall(100+s*1.529,108.116,.27,.27,YD,YD+2.086);
   }
   label(court,100,YD+1.785,108.054,3.279,PI,'水 弦 廊','P L A Y   T H E   F O U N T A I N');
   wall(100,108.056,3.28,.117,YD+1.348,YD+2.21);
   court.finish()
 }
 arches();
 // Per-stream speed, height, pulse phase and tint use one indexed batch.
 // There is no collision proxy on water jets or on a soft buoy.
 const control={value:1},burst={value:-8},clockW={value:0};
 const streams=group('回潮花火 · 海面水幕',actual);
 let show=1;
 function sprayGarden(){
   let pos=[],attr=[],indices=[];
   function stream(a,b,h,w,tempo,tint,kind=0){
     const N=19,R=5;
     const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
     const start=pos.length/3;
     for(let i=0;i<=N;i++){
       let f=i/N;
       for(let j=0;j<R;j++){
        let t=TAU*j/R,r=w*(1-.49*f),x=L(a[0],b[0],f),z=L(a[1],b[1],f);
        pos.push(x+cos(t)*r*dz/len,4*f*(1-f)*h+r*sin(t),z-cos(t)*r*dx/len);
        attr.push(f,tempo,tint,kind);
        if(i){
          let m=start+i*R+j,n=start+i*R+(j+1)%R;
          indices.push(m-R,n-R,n,n,m,m-R)
        }
       }
     }
   }
   for(let j=0;j<24;j++){
     let a=j*TAU/24;
     const p=(t,r)=>[DR+r*cos(t),DZ+.714*r*sin(t)];
     stream(p(a,2.121),p(a+.541,8.241),8.166-2.816*(j%2),.104,a*2,j%3);
     stream(p(a,11.653),p(a+.281,7.73),2.547+.672*sin(a*3),.071,a,j%3);
     if(j%2===0)stream(p(a,1.607),p(a+1.07,3.514),10.267,.117,a*4,2)
   }
   for(let j=0;j<8;j+=2)for(let k=-2;k<=2;k++){
     let a=gates[j].t+.124+.024*k;
     stream(channel(a,-4.256),channel(a,4.256),3.08+.239*cos(k),.048,.61*k,0,1)
   }
   for(let s of [-1,1])for(let j=0;j<9;j++){
     const a=93.042+j*.669;
     stream([100+s*2.718,a],[100-s*2.712,a+1.045],3.117+.34*sin(j*.638),.022,j*.499,2,2)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('jet10',new T.Float32BufferAttribute(attr,4));g.setIndex(indices);g.computeBoundingSphere();
   const m=new T.ShaderMaterial({
    uniforms:{t10:clockW,mode10:control,hit10:burst,night10:nightMix,mid10:midnight9},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec4 jet10;uniform float t10,mode10,hit10;varying vec4 j10;varying float fade10;
     void main(){
      j10=jet10;vec3 p=position;
      float n=sin(t10*1.37+jet10.y);
      float impulse=exp(-2.2*max(0.,t10-hit10));
      float amp=jet10.w<.5?.68+.223*n+.32*impulse:1.+n*.042;
      if(mode10>1.5&&jet10.w<.5)amp=.51+.342*sin(t10*2.79-jet10.y*2.)+.19*impulse;
      if(jet10.w>1.5){p.y+=.987;}else p.y=p.y*amp+.069;
      float f=jet10.x;
      p.xz+=.019*f*f*vec2(cos(f*57.+jet10.y*13.+t10*7.28),sin(f*54.-t10*6.93));
      fade10=clamp(.84+.23*sin(81.*f-18.*t10+jet10.y)+.078*n,.18,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader:`varying vec4 j10;varying float fade10;uniform float night10,mid10,t10,mode10;
     void main(){
      float d=sin(j10.x*28.-t10*6.+j10.y)*.5+.5;
      vec3 glow=j10.z<.5?vec3(.22,.876,1.):j10.z<1.5?vec3(.49,.753,.96):vec3(1.,.67,.316);
      if(mode10>1.5)glow=mix(glow,vec3(.98,.382,.454),d);
      vec3 day=mix(vec3(.408,.789,.822),vec3(1.),d);
      gl_FragColor=vec4(mix(day,glow*1.465,night10),fade10*(.742+.141*mid10));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`
   });
   m.forceSinglePass=true;
   const o=new T.Mesh(g,m);o.name='分时海水喷流';streams.add(o)
 }
 sprayGarden();
 const sprayVeil=spray('浪花随风飘散',617,.192);
 game.tick((t,dt)=>{
    clockW.value=t;
    streams.visible=show!==0&&hypot(P.x-110,P.z-120,P.y)<178;
    sprayVeil.mesh.visible=streams.visible&&hypot(P.x-116,P.z-132)<43;
    if(!sprayVeil.mesh.visible)return;
    for(let j=0;j<617;j++){
     const a=j*2.399,f=(hash(99,j)+t*.772)%1,r=7.277+2.705*hash(j,11);
     sprayVeil.points.setXYZ(j,DR+r*cos(a)+f,DY(f,j),DZ+r*.695*sin(a)+.361*f)
    }
    sprayVeil.points.needsUpdate=true
 });
 function DY(f,j){return .067+2.723*hash(j,19)*f*(1-f)}
 act(100,YD,106.632,2.293,()=>['开启海上水幕','水弦廊 · 切换水幕','水弦廊 · 关闭水幕'][show],()=>{
    show=(show+1)%3;control.value=show;
    toast(['喷泉暂停','潮涌 · 水色','朝霞 · 追光'][show],1.8);chime()
 });
 // The distant outline is a single draw without particle updates or
 // furniture. The close groups use a horizontal cone safe for reflections.
 function silhouette(){
   const m=model(proxy,false);
   for(let [x,z,w,d,y,c] of [[100,55,29.8,18,H,stone],[100,83.74,5.73,40,YD,timber],[104.45,106.19,73.18,5.7,YD,timber],[116,111.38,8.37,4.68,YD,timber],[123.5,88.7,28.07,29.32,YD,timber],[75,104,6.27,9.3,TALL,stone]])m.panel(x,y-.21,z,w,.42,d,c);
   for(let j=-2;j<=2;j++){
     const x=100+j*5.93;
     if(j)m.panel(x,H+2.06,55,5.817,4.132,8.384,sandstone);
     for(let i=0;i<6;i++){
       const a=(i-3)/3,b=a+1/3;
       const pt=(u,f)=>[x+u*3.016,H+5.089+.739*(1-u*u)+(!j?.861:0),55+5.519*f];
       m.face(pt(a,-1),pt(b,-1),pt(b,1),pt(a,1),j?0xabc6c1:salt)
     }
   }
   for(let j=0;j<15;j++){
     const z=78+j*1.4;
     m.face([115.5,crest(z),z],[131.5,crest(z),z],[131.5,crest(z+1.4),z+1.4],[115.5,crest(z+1.4),z+1.4],j===5?0xa7e6e1:0x54c6d4)
   }
   for(let s of [-1,1]){
    m.panel(XW+s*11,YD+3.206,90.108,4.82,.233,16.856,stone);
    for(let f of [-1,1]){
     m.disc(75+2.22*s,4.545,104+3.381*f,.14,11,deep,plain,6);
     m.disc(XW+s*9.17,2.116,90.1+7.41*f,.117,4.077,deep,plain,6)
    }
    for(let j=0;j<40;j++){
      const a=channel(TAU*j/40,s*4.31),b=channel(TAU*(j+1)/40,s*4.31);
      rib(m,a,b,.132,.133,.172,j%2?teal:salt,plain)
    }
    for(let j=0;j<12;j++){
     const a=j*PI/12,b=(j+1)*PI/12;
     const p=(t,d)=>[100+cos(t)*5.78,YD+.21+5.33*sin(t),106+s*2.34+d];
     m.face(p(a,-.8),p(a,.8),p(b,.8),p(b,-.8),salt)
    }
   }
   m.panel(75,TALL+3.32,102,5.661,.247,4.91,teak);
   m.panel(86,5.507,101.86,19.067,.36,2.588,stone,plain,0,[0,0,-.53]);
   m.pole([75,ZY,105],[75,ZEND,147],.047,deep,plain,5);
   for(let x of [73,77])m.disc(x,ZEND*.5,147,.131,ZEND,bronze,plain,6);
   m.end()
 }
 silhouette();
 const scatter=area('潮汐水庭 · 引导灯与扶手',102,89,54,92);
 function polish(){
   const {m,q}=scatter;
   for(let s of [-1,1]){
    const x=100+9.352*s;
    m.panel(x,H+3.812,55,8.558,.19,8.623,salt,travertine);
    slab(x,55,8.558,8.623,H+3.907,.19);
    for(let f of [-1,1]){
      let z=55+4.122*f;
      band(m,[x-4.06,z],[x+4.06,z],H+3.83,H+4.95,0x84a8ae,lens);
      wall(x,z,8.212,.126,H+3.81,H+4.95);
      for(let j=0;j<8;j++)m.panel(x+(j-3.5)*1.092,H+4.379,z,.056,1.13,.062,gold,brushed);
      m.panel(x,H+3.924,z,8.284,.041,.166,milk,glow);
    }
    for(let j=0;j<3;j++){
      const u=x+2.211*(j-1);
      q.disc(u,H+3.678,55,.175,.099,bronze,brushed,14);
      q.disc(u,H+3.618,55,.14,.037,milk,glow,15)
    }
    for(let z of [51.113,58.89]){
     const u=100+s*2.945;
     q.disc(u,H+.156,z,.201,.312,gold,brushed,14);
     q.disc(u,H+.349,z,.194,.069,milk,glow,14);
     q.pole([u,H+3.049,z],[u-s*.892,H+4.385,z],.065,teak,ipe,8)
    }
    for(let z of [63.762,79.079]){
       const u=100+s*2.762;
       m.disc(u,2.059,z,.079,3.983,bronze,brushed,11);
       wall(u,z,.166,.171,0,4.046);
       const a=(l,t)=>[u+s*(.061+l*.82),3.94-t*1.711-.279*l,z+.186*l*sin(3.864*l+t*4)];
       for(let j=0;j<11;j++){
        const p=j/11,d=(j+1)/11;
        for(let k=0;k<6;k++)q.face(a(p,k/6),a(p,(k+1)/6),a(d,(k+1)/6),a(d,k/6),k===1||k===4?salt:s<0?teal:rose,wool)
       }
       m.disc(u,4.088,z,.109,.115,gold,glow,10)
    }
    for(let j=0;j<17;j++){
      let u=69.4+j*4.369,v=106.19+2.629*s;
      if((s<0&&u>91&&u<137)||(s>0&&abs(u-116)<4.9)||abs(u-75)<4.87||abs(u-100)<6.672)continue;
      q.disc(u,YD+.429,v,.091,.846,bronze,brushed,12);
      q.disc(u,YD+.916,v,.124,.18,milk,glow,14);
      q.disc(u,YD+1.034,v,.149,.054,gold,brushed,12);
      wall(u,v,.187,.19,YD,YD+1.08);
      Skyline9.lamp(u,YD+1,v,.47,.211,.76)
    }
    for(let z of [100.674,107.571]){
     let u=75+s*2.222;
     q.pole([u+s*.168,1.218,z],[u+s*.168,TALL-.527,z],.021,milk,glow,6)
    }
    for(let j=0;j<3;j++){
     const x=75+s*(1.367+j*.438);
     m.pole([x,TALL+3.388,100.09],[x,TALL+4.46,105],.077,teak,oak,8);
     wall(x,102.54,.16,5,TALL+3.332,TALL+4.556)
    }
   }
   for(let [x,y,z,w,d] of [[100,H-.116,45.811,23.61,.035],[84.73,YD-.093,109.068,33.76,.033],[130.42,YD-.093,109.068,20.72,.033],[116,YD-.102,113.737,8.331,.032],
    [123.5,YD-.079,74.026,27.76,.034],[74.788,TALL-.095,108.789,3.645,.039]]){
     m.panel(x,y,z,w,.062,d,milk,glow)
   }
   for(let x of [90.826,93.239]){q.panel(x,YD+1.41,103.218,.046,2.823,.055,gold,brushed);wall(x,103.218,.064,.081,YD,YD+2.861)}
   wall(92.035,103.119,2.941,.091,YD+2.101,YD+2.834);
   label(scatter,92.035,YD+2.461,103.231,2.934,0,'←  登 台','Z I P    D O C K');
   label(scatter,100,YD+1.785,108.153,3.279,0,'潮 汐 水 庭','M O O N    B A Y');
   label(scatter,116,YD+2.857,113.535,3.166,0,'由 此 上 岸','R E T U R N');
   label(scatter,123.5,YD+3.116,100.395,3.926,PI,'回 到 栈 桥','B O A R D W A L K');
   for(let i=0;i<4;i++){
     const x=75+(i-1.5)*.682;
     q.panel(x,TALL+3.369,105.12,.027,1.782,.029,gold,brushed)
   }
   wall(75,105.149,2.742,.115,TALL+2.183,TALL+2.907);
   for(let s of [-1,1]){
    wall(100+s*2.948,55,.198,11.347,H+4.438,H+4.835);
    wall(100,55+s*4.007,6.132,.319,H+3.403,H+4.669)
   }
   scatter.finish()
 }
 polish();
return {root,get waterShow(){return show}}})();
