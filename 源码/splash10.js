// 月牙湾 · 潮汐水庭. All dimensions in metres. The existing bay, sea,
// signed shoreline and navigation remain authoritative.
const Splash10=(()=>{
 const {group,model,phong,plain,ipe,oak,brushed,travertine,wool,softGlass,hash,lerp:L,smooth:S}=R8;
 const root=group('月牙湾 · 潮汐水庭',R8.root);
 const proxy=group('潮汐水庭 · 天际',root),actual=group('水庭 · 近景',root);
 const H=1.807,YD=.942,TALL=YD+18,XT=56.05,ZT=105.86,ZE=193.4;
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
   const p=cam.position,d=hypot(p.x-108,p.z-119,p.y-9);
   root.visible=d<902;
   if(!root.visible)return;
   actual.visible=d<(q===0?119:q===1?143:166)||!!Trips.active?.kind?.startsWith('splash');
   proxy.visible=!actual.visible;
   if(!actual.visible)return;
   glow.emissive.setRGB(1.525,.771,.203).multiplyScalar(nightMix.value+.176);
   cone.moved(cam,force);
   for(let o of zones){
     let x=o.x-p.x,z=o.z-p.z,l=hypot(x,z,p.y-4);
     o.shell.visible=l<191+o.r&&!cone.outside(x,z,o.r+6,true);
     o.fine.visible=l<o.near*(q===0?.812:1)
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
 const pierZone=area('潮汐水庭 · 双翼栈桥',94,97,51,66);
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

   // The original south pier and the new dry link bracket an open
   // water court. Each boarding stair has a clear 2.4 metre opening.
   pier(jetty,100,91.42,5.78,23.84);
   pier(jetty,90.445,106.19,73.11,5.7);
   pier(jetty,116,111.38,8.37,4.68);
   pier(jetty,109.525,86.126,13.27,7.854);
   pier(jetty,94.535,100.517,5.16,5.646);
   ladder(jetty,116,113.72,1);
   ladder(jetty,97.11,85.046,-1,true);
   ladder(jetty,53.89,106.19,-1,true);
   const straight=(a,b)=>rail(jetty,a,b,YD,1.084);
   for(let [a,b] of [
     [[97.301,79.5],[97.301,83.604]],[[97.301,86.482],[97.301,97.831]],
     [[102.7,79.5],[102.7,82.352]],[[102.7,89.885],[102.7,103.225]],
     [[102.756,82.362],[116.235,82.362]],[[102.746,89.89],[116.222,89.89]],
     [[54.043,103.505],[91.924,103.505]],[[54.035,103.516],[54.035,104.834]],
     [[54.035,107.55],[54.035,108.884]],[[54.035,108.88],[111.789,108.88]],
     [[120.245,108.88],[126.803,108.88]],[[126.8,107.054],[126.8,108.892]],
     [[103.039,103.515],[116.218,103.515]],[[111.974,109.041],[111.974,113.526]],
     [[120.019,109.041],[120.019,113.526]],[[112.07,113.55],[114.657,113.55]],
     [[117.342,113.554],[120.019,113.554]],[[91.99,97.861],[97.24,97.861]],
     [[92.067,97.934],[92.067,100.449]]
   ])straight(a,b);
   // Life rings are mounted on the pier fascia, beyond the clear lane.
   for(let x of [63.702,81.186,107.13,121.77]){
    for(let f of [0,1]){
       const u=x+f*.833;
       m.disc(u,YD+.389,108.593,.056,.814,bronze,brushed,10);
       q.hoop(u,YD+.679,108.459,.317,.073,rose,wool,'z',24);
       for(let s of [-1,1])q.panel(u+.318*s,YD+.688,108.456,.151,.134,.16,milk,wool,.029);
       wall(u,108.502,.727,.271,YD,YD+1.09)
    }
   }
   for(let x of [60.692,68.594,76.93,86.223,110.059]){
    const z=108.149;
    m.panel(x,YD+.393,z,3.405,.129,.732,teak,ipe);
    q.panel(x,YD+.501,z,3.335,.114,.678,teal,wool,.049);
    q.panel(x,YD+.808,z+.336,3.475,.449,.091,teak,ipe,.036,[-.147,0,0]);
    for(let s of [-1,1])m.panel(x+s*1.372,YD+.179,z,.137,.346,.612,bronze,brushed);
    wall(x,z,3.457,.843,YD,YD+.969)
   }
   for(let s of [-1,1]){
     const x=100+s*2.091,z=80.789;
     m.disc(x,YD+1.103,z,.078,2.208,bronze,brushed,10);
     wall(x,z,.189,.19,YD,YD+2.348);
     label(jetty,x,YD+1.967,z-.113,2.068,PI,s===1?'←  逐 浪 台':'飞 索 台  →',s===1?'W A V E':'Z I P   D O C K');
     label(jetty,x,YD+1.381,z-.113,2.068,PI,s===1?'漂 流  ↑':'海 泳 区  →',s===1?'D R I F T':'L A G O O N');
     wall(x,z-.113,2.051,.112,YD+1.116,YD+2.256)
   }
   // Two shaded lookout benches face the swimming lanes and the surf pool.
   for(let x of [106.085,112.698]){
     m.panel(x,YD+.378,83.031,3.4,.121,.715,timber,ipe);
     for(let k of [-1,1])m.panel(x+k*1.388,YD+.174,83.041,.104,.351,.68,bronze,brushed);
     q.panel(x,YD+.493,83.049,3.346,.124,.692,teal,wool,.044);
     m.panel(x,YD+.798,82.697,3.427,.711,.088,teak,ipe);
     wall(x,83.012,3.441,.784,YD,YD+1.149);
     act(x,YD,83.991,1.564,'池畔坐席 · 看浪',()=>sit(x,YD+.55,83.08,PI-.5,'逐浪台'))
   }
   jetty.finish()
 }
 function sit(x,h,z,yaw,label){
    const s={kind:'rest9',title:'潮汐水庭 · '+label,exit:{...P}};
    s.buttons=[['KeyF','留影',()=>Trips.snapshot(label)],['KeyE','起身',()=>Trips.leave(true),'main']];
    s.tick=()=>Trips.status('池畔休息','转动视角看浪，按 F 留影。');
    s.lens=()=>Trips.camera(x,h+1.183,z,yaw+s.pan,-.092+s.tilt,68);
    Trips.begin(s)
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

 // Seven floating separation ropes form six 6 m lanes. Breaks at the
 // first floats let people enter directly from the natural sand.
 const swim=area('潮汐水庭 · 六道海泳区',74,85,27,72),lanes=[];
 function swimLanes(){
   const {m,q}=swim;
   for(let j=0;j<=6;j++){
     const x=55.634+j*6.096;
     let start=66;
     while(coast(x,start)<1.16&&start<80)start+=.2;
     const end=98.196;
     lanes.push({x,start,end});
     const n=Math.ceil((end-start)/.672);
     for(let i=0;i<n;i++){
       const z=L(start,end,i/n),v=L(start,end,(i+1)/n),color=i<4||i>n-5?rose:i%6<2?(j%2?teal:lacquer):salt;
       m.pole([x,.097,z],[x,.097,v-.098],.087,color,pearl,7);
       q.pole([x,.096,v-.101],[x,.096,v],.017,bronze,brushed,5);
       if(i%11===0)q.disc(x,.188,v-.246,.059,.048,milk,glow,7)
     }
     m.disc(x,.194,end,.213,.334,teal,pearl,10);
     q.disc(x,.368,end,.166,.047,milk,glow,10)
   }
   // Small race pennants on a tensioned line leave a full-height
   // swimming corridor. The racing and neutral ends have different bands.
   for(let x of [54.611,93.227]){
      m.disc(x,1.245,95.643,.083,5.673,bronze,brushed,10);
      wall(x,95.643,.195,.195,-1.63,4.102);
      m.disc(x,4.087,95.643,.111,.107,milk,glow,9)
   }
   const flag=t=>[L(54.611,93.227,t),4.009-.531*sin(PI*t),95.643];
   for(let j=0;j<49;j++){
     const a=flag(j/49),b=flag((j+1)/49),c=flag((j+.48)/49);
     m.pole(a,b,.015,teak,brushed,4);
     const tip=[c[0]-.05,c[1]-.452,c[2]-.123];
     m.face(a,[b[0]-.167,b[1],b[2]],tip,tip,[salt,rose,salt,teal][j%4],wool)
   }
   wall(73.92,95.643,38.734,.118,3.227,4.021);
   for(let j=0;j<57;j++){
     let x=55.704+j*.64;
     m.pole([x,.116,98.195],[x+.589,.116,98.195],.103,j%8<3?lacquer:salt,pearl,6)
   }
   for(let j=0;j<6;j++){
     const x=58.682+j*6.096;
     q.panel(x,.411,98.169,.629,.756,.081,teal,pearl);
     q.panel(x,.791,98.169,.688,.057,.163,milk,glow);
     wall(x,98.169,.654,.186,-.38,.827);
     const tex=R8.canvasTexture(96,96,c=>{
       c.textAlign='center';c.fillStyle='#123e4c';c.fillRect(0,0,96,96);
       c.fillStyle='#fff0d0';c.font='600 65px sans-serif';c.fillText(j+1,48,71)
     },'泳道 '+(j+1));
     R8.printOn(swim.fine,tex,x,.493,98.124,.471,.471,PI)
   }
   swim.finish()
 }
 swimLanes();
 const tower=area('逆风飞索 · 五段观海梯',74,104,29,77);
 const ZY=TALL+2.858,ZEND=7.316,runZip=ZE-ZT;
 const lineY=z=>L(ZY,ZEND,(z-ZT)/runZip)-1.31*sin(PI*(z-ZT)/runZip);
 const gradient=z=>(ZEND-ZY-1.31*PI*cos(PI*(z-ZT)/runZip))/runZip;
 const stairZ=101.858,landings=[];
 function towerFrame(){
   const {m,q}=tower;
   let x=94.176,y=YD;
   // Ninety individual 200 mm risers. Four 1.108 m landings split
   // the climb into flights with independent stringers and toe lights.
   for(let n=0;n<5;n++){
     const upper=x-18*.334,high=y+3.6;
     for(let j=0;j<18;j++){
       const u=x-(j+.5)*.334,h=y+(j+1)*.2;
       m.panel(u,h-.102,stairZ,.334,.201,2.56,salt,paver);
       q.panel(u+.147,h-.031,stairZ,.026,.047,2.517,j%3?bronze:gold,brushed);
       if(j%3===0)q.panel(u+.168,h-.093,stairZ,.019,.037,2.456,milk,glow);
       slab(u,stairZ,.337,2.565,h,.358)
     }
     for(let s of [-1,1]){
       const v=stairZ+1.242*s;
       for(let h of [-.207,.386,.751,1.136])m.pole([x,y+h,v],[upper,high+h,v],
          h<0?.126:h>1?.048:.024,h<0?teal:bronze,brushed,8);
       for(let j=0;j<6;j++){
          const u=L(x,upper,j/6),h=L(y,high,j/6);
          q.panel(u,h+.495,v,.064,1.388,.063,bronze,brushed);
          wall(u-.501,v,1.013,.106,h-.245,h+1.707);
          if(j%2===1)q.disc(u,h+1.137,v,.072,.057,milk,glow,8)
       }
       const v0=stairZ+s*1.129,p=upper-(n<4?.554:0),h0=high-.227;
       m.pole([p,-2.14,v0],[p,h0,v0],.129,deep,brushed,9);
       wall(p,v0,.27,.27,-2.15,h0);
       if(h0>5){
         m.pole([p,h0-3.64,v0],[p+2.037,h0-1.369,v0],.087,teal,brushed,7);
         for(let k=0;k<6;k++)wall(p+.168+k*.34,v0,.378,.189,h0-3.732+k*.378,h0-3.162+k*.378)
       }
     }
     x=upper;y=high;
     if(n<4){
       m.panel(x-.554,y-.149,stairZ,1.108,.298,2.563,stone,paver);
       slab(x-.554,stairZ,1.114,2.568,y,.303);
       for(let s of [-1,1]){
         const v=stairZ+s*1.242;
         rail(tower,[x,v],[x-1.108,v],y);
         q.panel(x-.554,y-.081,v+s*.064,1.092,.063,.05,gold,glow)
       }
       landings.push([x-.554,y,stairZ]);x-=1.108
     }
   }
   plate(m,XT,104.098,7.474,10.074,1.176,TALL,.398);
   for(let s of [-1,1])for(let f of [-1,1]){
     const u=XT+s*2.737,v=104.098+f*3.998;
     m.disc(u,(TALL-2.459)*.5,v,.214,TALL+1.791,deep,brushed,12);
     wall(u,v,.455,.455,-2.149,TALL-.337);
     for(let k=0;k<8;k++)q.disc(u,1.163+2.356*k,v,.243,.137,k%2?gold:salt,brushed,12)
   }
   for(let j=0;j<4;j++){
     const lo=1.46+j*4.263,hi=lo+4.216;
     for(let f of [-1,1]){
       const z=104.098+3.998*f;
       for(let s of [-1,1]){
         const u=XT+2.737*s,v=XT-2.737*s;
         m.pole([u,lo,z],[v,hi,z],.096,j%2?teal:silver10,brushed,8);
         for(let k=0;k<9;k++)edge([L(u,v,k/9),z],[L(u,v,(k+1)/9),z],.193,L(lo,hi,k/9)-.094,L(lo,hi,(k+1)/9)+.092)
       }
       m.panel(XT,hi,z,5.557,.106,.282,bronze,brushed)
     }
     for(let s of [-1,1])m.panel(XT+2.737*s,hi,104.098,.213,.149,7.961,deep,brushed)
   }
   for(let [a,b] of [
     [[XT-3.538,100.174],[XT-3.538,107.892]],[[XT-3.538,107.892],[XT-2.48,108.89]],
     [[XT-3.538,100.174],[XT-2.48,99.282]],[[XT-2.48,99.282],[XT+2.51,99.282]],
     [[XT+2.51,99.282],[XT+3.562,100.219]],[[XT+3.562,103.156],[XT+3.562,107.924]],
     [[XT+3.562,107.924],[XT+2.52,108.89]],[[XT-2.48,108.89],[XT-1.087,108.89]],[[XT+1.087,108.89],[XT+2.52,108.89]]
   ])rail(tower,a,b,TALL);
   canopy(tower,XT,101.875,6.451,5.017,TALL+1.048,teal);
   for(let s of [-1,1]){
      const u=XT+s*2.338;
      m.pole([u,TALL,ZT],[u,ZY+.607,ZT],.13,bronze,brushed,10);
      wall(u,ZT,.292,.292,TALL,ZY+.623);
      q.disc(u,ZY+.665,ZT,.17,.183,milk,glow,8)
   }
   m.panel(XT,ZY+.356,ZT,4.922,.211,.291,deep,brushed);
   wall(XT,ZT,4.946,.292,ZY+.239,ZY+.463);
   label(tower,XT,ZY+.518,ZT-.201,3.017,PI,'逆 风 飞 索','F L Y    /    8 8   m');
   wall(XT,ZT-.201,3.022,.132,ZY+.086,ZY+.964);
   label(tower,92.035,YD+2.461,103.119,2.934,PI,'飞 索 登 台  →','Z I P    S T A I R S');
   tower.finish()
 }
 const silver10=0xb6c7c7;
 towerFrame();
 const terminus=area('逆风飞索 · 张紧架与海上救援台',XT,173,47,71);
 {
   const {m,q}=terminus;
   pier(terminus,XT,ZE,6.992,6.74);
   ladder(terminus,XT+3.496,ZE-1.66,1,true);
   for(let s of [-1,1]){
     const u=XT+s*2.064;
     m.pole([u,YD,ZE],[u,ZEND+.477,ZE],.167,bronze,brushed,11);
     wall(u,ZE,.348,.348,YD,ZEND+.477);
     m.pole([u,ZEND,ZE],[u,YD,ZE+2.421],.09,deep,brushed,8);
     for(let j=0;j<8;j++)wall(u,ZE+.151+j*.302,.195,.328,ZEND-.911-j*.795,ZEND+.113-j*.795);
     q.disc(u,ZEND+.599,ZE,.187,.216,milk,glow,10);
     q.disc(XT+s*.326,ZEND+.199,ZE,.321,.371,deep,brushed,16)
   }
   m.panel(XT,ZEND+.183,ZE,4.349,.246,.306,deep,brushed);
   wall(XT,ZE,4.38,.313,ZEND+.052,ZEND+.351);
   rail(terminus,[XT-3.299,ZE-3.175],[XT-3.299,ZE+3.181],YD);
   rail(terminus,[XT-3.299,ZE+3.181],[XT+3.289,ZE+3.181],YD);
   const samples=69;
   for(let i=0;i<samples;i++){
     const a=L(ZT,ZE,i/samples),b=L(ZT,ZE,(i+1)/samples);
     m.pole([XT,lineY(a),a],[XT,lineY(b),b],.034,gunmetal,brushed,7);
     wall(XT,(a+b)*.5,.075,b-a+.014,min(lineY(a),lineY(b))-.035,max(lineY(a),lineY(b))+.034)
   }
   for(let j=0;j<9;j++){
      const z=118+j*8.221;
      q.disc(XT,lineY(z),z,.088,.124,j%3?teal:milk,glow,8)
   }
   terminus.finish()
 }

 // The wave runs east. From a surfer's perspective +x is to the
 // right (south), while pushing the stick forward moves towards the crest.
 const XW=149,ZW=87,WW=30.4,DW=44,W0=XW-DW*.5,W1=XW+DW*.5,N0=ZW-WW*.5,N1=ZW+WW*.5;
 const ridge=z=>XW+6.46-.153*(z-ZW)+.638*sin((z-ZW)*.321);
 const crest=(x,z)=>{
   const u=z-ZW,k=x-ridge(z),w=5.972-.931*Math.tanh(.39*k);
   return YD+.059+(4.117+.223*cos(.227*u)-.117*sin(.518*u))*Math.exp(-(k*k)/(w*w))
       +.391*Math.exp(-(((k+7.917)/3.611)**2))
 };
 const swell=(x,z,t)=>crest(x,z)+.043*sin(z*1.275+t*2.547+x*.544)+.029*sin(x*1.883+t*5.961)+.017*cos(3.874*z+x*.938-t*4.13);
 const flow=area('逐浪台 · 弯月驻波池',149,87,38,63);
 const tide=phong('月牙湾 · 翻涌的海水',0xffffff,117,0x6b838d,{side:T.DoubleSide});
 const foamAt={value:new V(0,0,0)},wakeAt={value:new T.Vector2()};
 tide.userData.islandLight=true;tide.customProgramCacheKey=()=>'splash:standing-reef-10';
 tide.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{waveTime10:waveTime,slate10:{value:seaTiles},noise10:{value:lut},night10:nightMix,mid10:midnight9,
      solar10:fx.dir,wake10:foamAt,wakeVel10:wakeAt});
   const link='varying vec3 surfPoint10;uniform float waveTime10;\n';
   sh.vertexShader=link+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float t=waveTime10,x=position.x,z=position.z;
     transformed.y+=.043*sin(z*1.275+t*2.547+x*.544)+.029*sin(x*1.883+t*5.961)+.017*cos(3.874*z+x*.938-t*4.13);
     surfPoint10=transformed;`);
   sh.fragmentShader=link+'uniform sampler2D slate10,noise10; uniform float night10,mid10; uniform vec3 solar10,wake10; uniform vec2 wakeVel10;\n'+
    sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p10=vec2(surfPoint10.z-87.,149.-surfPoint10.x);
     float t10=waveTime10;
     float curl10=p10.y+6.46-.153*p10.x+.638*sin(.321*p10.x);
     vec2 flow10=vec2(.021*sin(p10.x*.683+t10*.729),t10*.553+.173*sin(p10.x*.634));
     vec2 u10=p10*vec2(.112,.073)-flow10*vec2(.36,.594);
     vec4 a10=texture2D(slate10,u10*.573);
     vec4 b10=texture2D(slate10,u10*vec2(2.16,1.298)+a10.gr*.068+vec2(.011*t10,.065*t10));
     vec3 c10=texture2D(noise10,p10*vec2(.136,.072)+a10.gr*.085-vec2(.012,.261)*t10).rgb;
     vec3 n10=normalize(cross(dFdx(surfPoint10),dFdy(surfPoint10)));
     if(n10.y<0.)n10=-n10;
     vec2 ripple10=.211*(a10.rg-.5)+.16*(b10.gr-.5);
     n10=normalize(n10+vec3(ripple10.y,0.,ripple10.x));
     vec3 v10=normalize(cameraPosition-surfPoint10);
     vec3 r10=reflect(-v10,n10);
     vec3 sky10=mix(vec3(.123,.289,.285),vec3(.616,.826,1.),smoothstep(-.36,.65,r10.y));
     sky10=mix(sky10,vec3(.672,.337,.372),night10);
     sky10=mix(sky10,vec3(.044,.088,.153),mid10);
     float sheet10=1.-smoothstep(1.21,2.46,surfPoint10.y);
     vec2 tile10=p10*2.861+ripple10*.816;
     vec2 ed10=abs(fract(tile10)-.5);
     float seam10=smoothstep(.434,.499,max(ed10.x,ed10.y))*(1.-smoothstep(.073,.317,fwidth(tile10.x)));
     float rim10=smoothstep(12.4,15.25,abs(p10.x));
     float bubbles10=a10.w*.53+b10.w*.418+b10.z*.393+c10.r*.171;
     float breaking10=1.-smoothstep(.329,3.19,abs(curl10-1.016+.79*sin(t10*1.69+p10.x*.916)+a10.w*.724));
     vec3 water10=mix(vec3(.012,.171,.222),vec3(.062,.572,.575),.173+.612*sheet10+.19*a10.z+.079*c10.g);
     water10*=1.-.136*seam10*sheet10-.233*rim10;
     water10+=vec3(.286,.464,.368)*(.557*a10.z+.439*b10.z)*(.574+.617*sheet10);
     float broken10=smoothstep(.464,.87,bubbles10);
     float white10=.881*breaking10*(.36+.861*broken10)+.782*smoothstep(14.53,15.29,abs(p10.x)+.612*(c10.y-.37));
     white10+=.803*smoothstep(20.66,21.97,abs(p10.y)+c10.r);
     vec2 behind10=p10-wake10.xy;
     float lag10=max(0.,behind10.y+.26);
     float trace10=abs(abs(behind10.x+wakeVel10.x*lag10*.052)-.293-.312*lag10);
     float split10=exp(-trace10*trace10*5.69)*exp(-lag10*.535)*smoothstep(-.16,.41,behind10.y);
     white10+=wake10.z*(split10*1.467+exp(-1.61*length(behind10)));
     white10=clamp(white10*(.277+.864*broken10)+.054*broken10,0.,.964);
     vec3 foam10=mix(vec3(.55,.814,.807),vec3(.951,1.,.996),.483+.517*broken10);
     water10=mix(water10,foam10,white10);
     water10*=mix(vec3(.866,1.,.999),vec3(.426,.652,.763),night10);
     water10*=mix(vec3(1.),vec3(.446,.649,.842),mid10);
     float fresnel10=pow(1.-clamp(dot(n10,v10),0.,1.),3.8);
     float sun10=max(0.,dot(r10,normalize(solar10)));
     vec3 spec10=vec3(1.,.896,.689)*(1.55*pow(sun10,118.)+.181*pow(sun10,22.))*(1.-mid10);
     outgoingLight=mix(water10,sky10,(.087+.62*fresnel10)*(1.-.71*white10))+spec10;
     outgoingLight+=night10*mix(vec3(.063,.22,.222),vec3(.147,.244,.517),step(0.,p10.x))*rim10;
     #include <opaque_fragment>`)
 };
 function waveHouse(){
   const {m,q}=flow;
   // The same hydraulic bed is used by the physics solver and the board.
   // Main sheet uses half-metre facets. The contact sheet uses one metre
   // knots with the same diagonals; maximum vertical error is below 5 cm.
   const N=88,M=64,vertices=[],indices=[],foot=Skins10.create(0,0,0,6.711);
   for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
     const n=j*(N+1)+i,x=W0+DW*i/N,z=N0+WW*j/M;
     vertices.push(x,crest(x,z),z);
     if(i&&j)indices.push(n-N-2,n-1,n,n,n-N-1,n-N-2);
     if(i&&j&&!(j%2)&&!(i%2)){
       const v=(a,b)=>[a,crest(a,b)-.051,b];
       foot(v(x-1,z-.95),v(x-1,z),v(x,z),v(x,z-.95))
     }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
   const sheet=R8.draw(flow.shell,g,tide,'逐浪台 · 44 米驻波面',false);
   sheet.receiveShadow=false;
   for(let s of [-1,1]){
     const z=ZW+s*WW*.5,edgeZ=z+s*.623;
     for(let j=0;j<N;j++){
       const x=W0+j*.5,b=x+.5,k=crest(x,z),l=crest(b,z);
       const a0=[x,k+.247,z],a1=[b,l+.247,z],e0=[x,k+.339,edgeZ],e1=[b,l+.339,edgeZ];
       m.face([x,.725,z],a0,a1,[b,.725,z],0x317584,pearl);
       m.face(a0,e0,e1,a1,salt,pearl);
       m.face(e0,[x,.726,edgeZ],[b,.726,edgeZ],e1,teal,paver);
       m.pole(a0,a1,.072,gold,brushed,6);
       q.pole([x,k+.226,edgeZ],[b,l+.226,edgeZ],.026,milk,glow,5);
       wall(x+.25,(z+edgeZ)*.5,.503,.644,YD-.367,max(k,l)+.36)
     }
     for(let i=0;i<11;i++){
       const x=W0+1.091+i*4.172,z0=z+s*.75,h=crest(x,z);
       m.panel(x,YD+.5*(h-YD+.337),z0,.286,h-YD+.459,.235,salt,pearl);
       q.disc(x,h+.394,z0,.147,.163,bronze,brushed,10);
       q.disc(x,h+.517,z0,.124,.102,milk,glow,10);
       wall(x,z0,.301,.277,YD-.098,h+.572)
     }
     for(let j=0;j<36;j++){
       const v=ZW+(.5+j)*.409*s;
       q.panel(W1-.046,YD+.053,v,.239,.111,.372,gunmetal,brushed);
       q.panel(W1-.118,YD+.102,v,.101,.031,.263,milk,glow);
       q.panel(W0-.264,YD+.024,v,.471,.048,.362,gunmetal,brushed);
       q.panel(W0-.237,YD+.052,v,.418,.021,.041,teak,ipe)
     }
   }
   // Separate launch apron, spectator bleachers, return walk and lounge.
   pier(flow,121.58,87.57,10.84,31.54);
   pier(flow,149,68.981,44,5.638);
   pier(flow,149,104.554,44,4.708);
   pier(flow,173.556,86.535,5.112,40.746);
   pier(flow,124.481,68.981,5.038,5.638);
   rail(flow,[116.347,71.991],[116.347,82.226],YD);
   rail(flow,[116.347,89.998],[116.347,103.333],YD);
   rail(flow,[116.347,71.991],[121.966,71.991],YD);
   rail(flow,[122.144,66.338],[122.144,71.965],YD);
   rail(flow,[122.145,66.338],[129.263,66.338],YD);
   rail(flow,[167.672,66.338],[175.902,66.338],YD);
   rail(flow,[175.913,66.34],[175.913,106.719],YD);
   rail(flow,[127.04,106.72],[175.916,106.72],YD);
   for(let s of [-1,1]){
     const z=ZW+8.662*s,x=125.657;
     m.pole([x,YD,z],[x+.534,YD+4.24,z],.122,bronze,brushed,10);
     for(let i=0;i<8;i++)wall(x+.066*i+.034,z,.306,.275,YD+.525*i,YD+.532*(i+1));
     q.disc(x+.541,YD+4.201,z,.14,.309,milk,glow,9)
   }
   m.panel(126.187,YD+4.127,ZW,.221,.253,17.812,deep,brushed);
   wall(126.187,ZW,.242,17.812,YD+3.977,YD+4.26);
   for(let k of [-1,1])q.pole([126.149,YD+4.04,ZW+k*1.894],[126.149,YD+3.561,ZW+k*1.894],.026,bronze,brushed,6);
   label(flow,126.128,YD+3.45,ZW,4.523,-PI/2,'逐 浪 台','T I D A L    /    4 4   M');
   wall(126.14,ZW,.167,4.58,YD+2.841,YD+4.061);
   // Instrument rack: laminate boards secured by two rails against a palm
   // screen. The passenger aisle is separate from these storage bays.
   for(let z of [76.843,96.981]){
     const x=118.177;
     for(let k of [-1,1])m.panel(x,YD+.728,z+k*1.663,.148,1.444,.162,bronze,brushed);
     for(let h of [.151,.883])m.panel(x+.216,YD+h,z,.662,.108,3.496,teak,ipe);
     wall(x+.21,z,.993,3.571,YD,YD+2.062);
     for(let j=0;j<5;j++){
       const u=z+(j-2)*.629,c=[deep,rose,milk,teal,salt][j];
       const at=(t,r)=>[x+.324+.177*cos(t),YD+1.106+.876*cos(t),u+r*.263*sin(t)];
       for(let i=0;i<16;i++){
         const a=i*TAU/16,b=(i+1)*TAU/16;
         const centre=[x+.324,YD+1.106,u];
         m.face(centre,at(a,1),at(b,1),centre,c,pearl);
         q.pole(at(a,1),at(b,1),.023,gold,brushed,5)
       }
       q.pole([x+.147,YD+.238,u],[x+.505,YD+1.974,u],.016,milk,pearl,5)
     }
   }
   for(let z of [73.557,80.413,93.821,100.361])palmTub(flow,117.36,YD,z,.547);
   flow.finish()
 }
 waveHouse();
 const grand=area('逐浪台 · 北岸海风看台',149,66,28,56);
 {
   const {m,q}=grand,mid=148.46;
   // Twin seating banks, a split stair and individual timber slats.
   for(let side of [-1,1]){
     const x=mid+side*10.305;
     for(let j=0;j<5;j++){
       const z=65.62-1.098*j,y=YD+.362*(j+1);
       m.panel(x,(y-1.414)*.5,z,17.742,y+1.414,1.098,stone,paver);
       slab(x,z,17.751,1.104,y,y+1.415);
       q.panel(x,y-.05,z+.549,17.676,.059,.019,bronze,brushed);
       for(let k=0;k<5;k++){
         const u=x+(k-2)*3.448;
         const color=(j+2*k+(side===1?1:0))%5===0?teal:salt;
         m.panel(u,y+.318,z-.196,3.162,.195,.502,teak,ipe);
         q.panel(u,y+.452,z-.186,3.116,.097,.478,color,wool);
         m.panel(u,y+.649,z-.419,3.158,.513,.077,color,pearl);
         for(let a of [-1,1])q.panel(u+a*1.186,y+.133,z-.216,.071,.256,.367,bronze,brushed);
         wall(u,z-.233,3.153,.548,y,y+.914)
       }
     }
     const skin=(a,b)=>[x+8.961*a,6.14+1.718*(1-b)+.781*(1-a*a)+.197*sin(a*TAU),60.697+6.558*b];
     for(let i=0;i<4;i++){
        const u=x+side*(i-1.5)*5.481;
        const a=(u-x)/8.961,h=skin(a,.066)[1]+.086,k=skin(a,.906)[1]-.082;
        m.pole([u,-1.613,61.128],[u,h,61.128],.119,deep,brushed,9);
        wall(u,61.128,.259,.259,-1.61,h);
        q.disc(u,h+.067,61.128,.184,.138,milk,glow,8);
        m.pole([u,5.921,61.13],[u,k,66.638],.087,teak,ipe,7);
        m.pole(skin(a,0),skin(a,1),.086,silver10,brushed,8);
        wall(u,63.849,.194,5.614,5.826,max(k+.088,6.053))
     }
     for(let post of [-1,1]){
       const u=x+post*8.221;
       const h=skin((u-x)/8.961,.986)[1];
       m.pole([u,YD,67.165],[u,h,67.165],.108,bronze,brushed,10);
       wall(u,67.165,.222,.222,YD,h)
     }
     const contact=Skins10.create(0,0,0,.156);
     for(let j=0;j<18;j++){
       const a=j/9-1,b=(j+1)/9-1;
       for(let k=0;k<4;k++){
          const u=k*.25,v=u+.25,A=skin(a,u),B=skin(b,u),C=skin(b,v),D=skin(a,v);
          const c=j%7===0?0x63978e:j%2?0xf2e7cd:0xe8dac4;
          m.face(A,B,C,D,c,wool);contact(A,B,C,D);
          if(!(j%3))q.pole(A,D,.036,teak,brushed,6)
       }
       m.pole(skin(a,1),skin(b,1),.072,milk,glow,7)
     }
     rail(grand,[x-8.77,60.884],[x+8.77,60.884],YD+1.81);
   }
   for(let i=0;i<10;i++){
      const z=66.169-(i+.5)*.549,y=YD+.181*(i+1);
      m.panel(mid,y-.133,z,2.873,.264,.549,stone,paver);
      slab(mid,z,2.887,.555,y,.408);
      q.panel(mid,y-.013,z+.244,2.746,.028,.023,gold,brushed)
   }
   rail(grand,[mid-1.481,60.896],[mid+1.481,60.896],YD+1.81);
   for(let i of [0,1,2,3,4]){
      const y=YD+.362*(i+1),z=65.62-i*1.098;
      act(mid,y,z,1.067,'逐浪看台 · 第 '+(i+1)+' 排',()=>sit(mid+3.36,y+.514,z-.183,PI,'海风看台'),()=>abs(P.x-mid)<1.218&&abs(P.z-z)<.515)
   }
   grand.finish()
 }
 const cabanas=area('逐浪台 · 南翼遮阳廊',149,104,28,49);
 {
   const {m,q}=cabanas;
   for(let i=0;i<3;i++){
     const x=134.016+14.499*i;
     canopy(cabanas,x,105.469,12.347,2.731,YD+1.021,[teal,salt,teal][i]);
     for(let j=0;j<6;j++)lounge(cabanas,x+(j-2.5)*1.769,YD,105.457,-1);
     if(i<2)palmTub(cabanas,x+7.181,YD,105.744,.581);
     m.panel(x,YD+2.856,106.156,11.179,.177,.079,timber,ipe);
     q.panel(x,YD+2.734,106.194,11.217,.051,.114,milk,glow);
     act(x,YD,103.791,1.413,'南廊 · 躺下看浪',()=>sit(x-.884,YD+.573,105.352,0,'南翼日光床'))
   }
   cabanas.finish()
 }

 // Dual return manifolds. The pump slits, strainers and fibre-optic
 // gauges sit outside the service aisle so the eastern walk stays open.
 const pump=area('逐浪台 · 东岸循环泵与水尺',173,87,24,39);
 {
   const {m,q}=pump;
   for(let s of [-1,1]){
     const z=ZW+s*10.481,x=W1+4.243;
     m.panel(x,YD+1.691,z,1.061,3.384,5.854,salt,pearl,.081);
     m.panel(x,YD+3.398,z,1.323,.206,6.116,teal,ipe);
     m.panel(x-.551,YD+1.511,z,.057,1.814,5.51,deep,brushed);
     wall(x,z,1.126,5.853,YD,YD+3.486);
     for(let i=0;i<3;i++){
       const v=z+(i-1)*1.764;
       q.panel(x-.594,YD+1.443,v,.049,1.614,1.447,gunmetal,brushed);
       for(let j=0;j<8;j++)q.panel(x-.632,YD+.767+j*.182,v,.074,.046,1.336,silver10,brushed,0,[0,0,.207]);
       q.disc(x-.584,YD+2.515,v,.062,.072,milk,glow,9)
     }
     for(let i of [-1,1]){
       const v=z+3.189*i;
       m.pipe([[x,YD,v],[x,YD+1.217,v],[x,YD+1.342,v-.331*i]],.078,bronze,brushed,7,9);
       wall(x,v,.174,.194,YD,YD+1.454)
     }
     label(pump,x-.562,YD+2.864,z,2.774,-PI/2,s<0?'01  北  湾':'02  南  湾','C I R C U L A T I O N');
     for(let j=0;j<5;j++){
       const v=ZW+s*(3.495+2.457*j);
       const u=W1+.458;
       m.panel(u,YD+.129,v,.911,.275,2.39,deep,brushed);
       q.panel(u-.456,YD+.177,v,.02,.042,2.289,milk,glow);
       for(let i=-5;i<=5;i++)q.panel(u,YD+.274,v+.209*i,.773,.017,.047,silver10,brushed);
       wall(u,v,.921,2.396,YD,YD+.285)
     }
   }
   // A pair of wind pennants frame the open horizon behind the crest.
   for(let sign of [-1,1]){
      const z=ZW+sign*3.834,u=175.218,h=YD+6.367;
      m.pole([u,YD,z],[u,h,z],.063,bronze,brushed,9);
      wall(u,z,.153,.153,YD,h+.148);
      q.disc(u,h+.061,z,.099,.116,milk,glow,10);
      const flag=(s,w)=>[u+.216*sin(4.87*s+1.68*w)*s,h-.221-.36*s-.733*w*(1-.31*s),z+sign*(.042+1.916*s)];
      for(let j=0;j<12;j++){
         let a=j/12,b=a+1/12;
         m.face(flag(a,0),flag(a,1),flag(b,1),flag(b,0),j<2?milk:sign>0?teal:rose,wool)
      }
   }
   pump.finish()
 }
 const lifeguard=area('逆风飞索 · 救援席',XT,ZE,8,46);
 {
   const {m,q}=lifeguard,x=XT-.046,z=ZE+2.386;
   m.panel(x,YD+.456,z,2.852,.941,.752,salt,pearl,.096);
   m.panel(x,YD+.932,z,2.884,.099,.791,teal,ipe);
   wall(x,z,2.892,.798,YD,YD+1.028);
   for(let i of [-1,1]){
     q.hoop(x+.748*i,YD+.519,z-.412,.317,.076,rose,wool,'z',18);
     for(let s of [-1,1])q.panel(x+.748*i+.309*s,YD+.518,z-.412,.15,.14,.16,salt,pearl)
   }
   const u=XT-2.841,v=ZE-2.412;
   m.disc(u,YD+1.672,v,.091,3.343,bronze,brushed,10);
   wall(u,v,.224,.224,YD,YD+3.387);
   m.disc(u,YD+3.411,v,.132,.155,milk,glow,9);
   label(lifeguard,u+.756,YD+2.681,v,2.049,PI,'救 援 台','S E A    S T E P S    ←');
   wall(u+.756,v,2.091,.131,YD+2.375,YD+2.985);
   lifeguard.finish()
 }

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
 const crestMist=spray('逐浪台 · 白沫飞溅',732,.211);
 const target=group('流光落点',actual);
 const marker=model(target,false);
 for(let i=0;i<12;i++){
   const a=TAU*i/12;
   marker.pipe([[1.321*cos(a),0,1.321*sin(a)],[1.321*cos(a+.168),0,1.321*sin(a+.168)],[1.321*cos(a+.341),0,1.321*sin(a+.341)]],.062,milk,R8.luminous,6,4)
 }
 marker.end();target.visible=false;
 const markerMesh=target.children[0].geometry.attributes.position;
 const markerBase=markerMesh.array.slice();
 markerMesh.setUsage(T.DynamicDrawUsage);target.children[0].frustumCulled=false;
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

 const goals=[[-6.67,3.04],[6.782,-3.98],[.782,-8.49],[-10.866,-9.288],[10.417,3.742],[0,13.52]];
 const limits={left:-13.584,right:13.584,front:-14.857,back:17.913};
 function flowRide(){
   const s={kind:'splashFlow10',title:'逐浪台 · 追光冲板',pad:true,exit:'splashFlow10'};
   function reset(){
      Object.assign(s,{x:0,z:11.959,vx:0,vz:0,n:0,clock:0,done:false,pan:0,tilt:0,close:false})
   }
   function run(dt,i){
     if(!s.done)s.clock+=dt;
     const n=max(1,Math.ceil(dt*60));
     for(let j=0;j<n;j++){
       const d=dt/n,f=1-Math.exp(-d*4.568);
       const dx=s.done?0:i.h*8.297+sin(s.t*1.317)*.714;
       const dz=s.done?0:-i.v*7.869+.621*cos(.636*s.t)-s.z*.069;
       s.vx+=(dx-s.vx)*f;s.vz+=(dz-s.vz)*f;
       s.x=clamp(s.x+d*s.vx,limits.left,limits.right);
       s.z=clamp(s.z+d*s.vz,limits.front,limits.back);
       if(!s.done){
         const [u,v]=goals[s.n];
         if(hypot(s.x-u,s.z-v)<1.509){s.n++;chime();s.done=s.n===goals.length}
       }
     }
     const x=XW-s.z,z=ZW+s.x,t=state.time,h=swell(x,z,t);
     const speed=hypot(s.vx,s.vz);
     setP(x,h+.129,z,PI*.5,speed);
     const a=PI*.5-.042*s.vx;
     const sx=sin(a),cz=cos(a),du=.669;
     const xPitch=-Math.atan2(swell(x+sx*du,z-cz*du,t)-swell(x-sx*du,z+cz*du,t),2*du);
     const bank=Math.atan2(swell(x+cz*.227,z+sx*.227,t)-swell(x-cz*.227,z-sx*.227,t),.454);
     board.position.set(x,h-.091,z);board.rotation.set(xPitch,a,-bank+.022*s.vx,'YXZ');
     board.visible=true;target.visible=!s.done;
     foamAt.value.set(s.x,s.z,clamp(.481+speed*.113,.47,1.433));wakeAt.value.set(s.vx,s.vz);
     if(!s.done){
       const [u,v]=goals[s.n],tx=XW-v,tz=ZW+u,base=crest(tx,tz);
       target.position.set(tx,base+.148,tz);target.rotation.y=t*.519;
       const c=cos(target.rotation.y),d=sin(target.rotation.y);
       for(let j=0;j<markerMesh.count;j++){
         const a=markerBase[j*3],b=markerBase[j*3+2];
         markerMesh.setY(j,markerBase[j*3+1]+swell(tx+a*c+b*d,tz-a*d+b*c,t)-base)
       }
       markerMesh.needsUpdate=true;
       const delta=hypot(u-s.x,v-s.z);
       const bearing=delta<2.12?'快到了':(abs(u-s.x)>.821?(s.x<u?'向右 ':'向左 '):'')+(abs(v-s.z)>.814?(v<s.z?'前推':'后退'):'');
       Trips.status('追光 '+s.n+' / 6　'+s.clock.toFixed(1)+' 秒','WASD 或摇杆控板　'+bearing+' · '+Math.round(delta)+' 米',s.n/6)
     }else Trips.status('六圈完成 · '+s.clock.toFixed(1)+' 秒','按 E 再来一局，或按 Q 返回池边。',1)
   }
   s.enter=()=>{reset();run(0,{h:0,v:0})};s.tick=run;
   s.buttons=[['KeyC',()=>s.close?'全景':'跟拍',()=>{s.close=!s.close;s.pan=s.tilt=0}],['KeyF','拍照',picture('逐浪台')],['KeyE','重来',reset],['KeyQ','离池',leave]];
   s.cast=t=>{
     const a=guest(t,P.x,P.y-.083,P.z,board.rotation.y+.637,'电动冲浪板',board.rotation.z);
     a.standOn(board,true)
   };
   s.lens=()=>{
     if(s.close){
       const a=clamp(s.pan,-1.114,1.114),d=6.669;
       const x=max(W0+.961,P.x-cos(a)*d),z=clamp(P.z-sin(a)*d,N0+.751,N1-.751);
       const y=max(crest(x,z)+2.169,crest((x+P.x)*.5,(z+P.z)*.5)+2.742,P.y+3.918-1.671*clamp(s.tilt,-.967,.453));
       Trips.gaze(new V(x,y,z),new V(P.x+.386,P.y+.719,P.z),60)
     }else{
       const k=max(1,1.075*innerHeight/innerWidth);
       Trips.gaze(new V(XW-32.77*k,25.149*k-1.445*s.tilt,ZW-s.pan*2.123),new V(XW-3.619,2.371,ZW),57)
     }
   };
   s.free=()=>{target.visible=board.visible=crestMist.mesh.visible=false;foamAt.value.set(0,0,0);wakeAt.value.set(0,0)};
   return Trips.begin(s)
 }
 destination('splashFlow10','潮汐水庭 · 逐浪台',123.5,YD,101.749,.537,.037,'44 米驻波池，两岸设看台与日光廊。控制短板穿过六个光圈，C 切换跟拍。',flowRide);
 act(123.5,YD,101.287,3.449,'逐浪台 · 操控冲浪板',flowRide);
 act(123.828,YD,87.006,2.94,'逐浪台 · 迎浪出发',flowRide);
 let mistLast=-1;
 game.tick(t=>{
    const distance=hypot(P.x-XW,P.z-ZW,P.y-3),close=board.visible||distance<78;
    crestMist.mesh.visible=close;
    if(!close)return;
    if(!board.visible&&distance>46&&t>=mistLast&&t-mistLast<.043)return;
    mistLast=t;
    const n=board.visible?732:distance>46?237:452;
    crestMist.mesh.geometry.setDrawRange(0,n);
    const wind=sin(t*.178)*.741;
    for(let j=0;j<n;j++){
       const f=(hash(j,758)+t*(.791+.341*hash(j,8)))%1,k=hash(j,38),v=hash(j,663);
       let x,z,h;
       if(j>=452){
         const side=j%2===0?1:-1;
         x=P.x+.18-f*(1.32+k*1.628);
         z=P.z+side*(.117+(.987+.561*k)*f)-wakeAt.value.x*f*.217;
         h=(.22+.459*v)*foamAt.value.z
       }else{
         z=ZW+(k-.5)*29.817;
         x=ridge(z)-.376-v*1.194-f*(1.213+wind);
         h=.19+.847*hash(j,107)*(.5+.56*sin(t*2.66+z*.839)**2)
       }
       crestMist.points.setXYZ(j,x,swell(x,z,t)+.027+4*f*(1-f)*h,z)
    }
    crestMist.points.needsUpdate=true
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

 const ZS=108.148,aimZ=173.546,releaseAfter=115.24,gravity=9.81;
 const latch=group('飞索 · 上客安全门',actual),latchModel=model(latch,false);
 latch.position.set(XT,TALL,108.89);
 latchModel.panel(0,.571,0,2.168,1.037,.047,0x99c3c8,lens);
 latchModel.panel(0,1.103,0,2.192,.069,.078,gold,brushed);
 latchModel.end();
 let carriageBlock;
 function lockSeat(){
   if(carriageBlock)return;
   const seat=liveBlock(XT,ZS,.866,.739,0,lineY(ZS)-1.737,lineY(ZS)+.157,'splashSeat');
   const gate=liveBlock(XT,108.89,2.169,.095,0,TALL,TALL+1.135,'splashSeat');
   latch.visible=true;
   carriageBlock=()=>{seat();gate();latch.visible=false}
 }
 const setCart=z=>{
   carriage.position.set(XT,lineY(z),z);
   carriage.rotation.x=-Math.atan(gradient(z))*.283
 };
 function parkCart(){setCart(ZS)}
 lockSeat();parkCart();
 const mark=area('落水靶 · 三重计分光环',XT,aimZ,9,75);
 const rings=[1.576,3.237,5.028];
 for(let j=0;j<3;j++){
   const r=rings[j];
   each(loop(j===0?24:36,a=>[XT+r*cos(a),aimZ+r*sin(a)]),(a,b,i)=>{
     mark.m.pole(xyz(a,.106),xyz(mix(a,b,.923),.106),j?.077:.1,i%3?j===1?teal:j===2?rose:milk:gold,i%3?pearl:glow,7);
     if(!(i%6))mark.q.disc(a[0],.157,a[1],.134,.13,milk,glow,9)
   })
 }
 mark.finish();
 const drop=spray('飞索 · 环形入水浪花',491,.193);
 const splashRing=group('落水 · 向外扩散的涟漪',actual);
 const ripples=[0,1,2].map(i=>{
   const g=new T.RingGeometry(.973,1,48),m=new T.MeshBasicMaterial({color:0xe1fffb,side:T.DoubleSide,transparent:true,depthWrite:false});
   const ring=R8.draw(splashRing,g,m,'入水环纹',false);ring.rotation.x=-PI*.5;return ring
 });
 splashRing.visible=false;
 const aim=group('飞索 · 预计落点',actual),aimM=model(aim,false);
 for(let k=0;k<6;k++){
   const a=k*PI/3,b=a+.536;
   aimM.pole([.718*cos(a),.137,.718*sin(a)],[.718*cos(b),.137,.718*sin(b)],.051,0xffd485,R8.luminous,6)
 }
 aimM.end();aim.visible=false;
 const cableStart='splashZip10';
 const fallTime=(h,vy)=>(vy+sqrt(vy*vy+2*gravity*(h+.604)))/gravity;
 const projected=s=>s.z+s.v*fallTime(s.y,s.v*gradient(s.z));
 function lineRide(){
   const s={kind:cableStart,title:'逆风飞索 · 定点入海',pad:true,exit:cableStart};
   function reset(){
     Object.assign(s,{z:ZS,v:0,trolley:ZS,y:lineY(ZS)-2.089,phase:0,vh:0,dist:0,pan:0,tilt:0,close:false,air:0,fall:0});
     parkCart();aim.visible=drop.mesh.visible=splashRing.visible=false;
     setP(XT,s.y,ZS,PI,0)
   }
   function release(){
     if(s.phase!==1||s.z<releaseAfter)return false;
     s.phase=2;s.vh=gradient(s.z)*s.v;s.fall=0;
     s.where=projected(s);return true
   }
   function update(dt,i){
     const n=max(1,Math.ceil(dt*75));
     for(let j=0;j<n;j++){
       const step=dt/n;
       if(!s.phase&&i.v>.105)s.phase=1;
       if(s.phase===1){
         const incline=-gradient(s.z);
         const accel=gravity*incline/sqrt(1+incline*incline)+1.083+max(0,i.v)*4.136+min(0,i.v)*12.216-.186*s.v;
         s.v=clamp(s.v+step*accel,1.859,16.82);
         s.z+=step*s.v;s.trolley=s.z;s.y=lineY(s.z)-2.089;
         if(projected(s)>=aimZ+5.82||s.z>=aimZ+1.56)release()
       }else if(s.phase===2){
         const d=min(step,max(0,fallTime(s.y,s.vh)));
         s.trolley=min(ZE-2.061,s.trolley+s.v*d*Math.exp(-3.462*s.fall));
         s.fall+=d;s.z+=s.v*d;
         s.y+=s.vh*d-.5*gravity*d*d;s.vh-=gravity*d;
         if(s.y<=-.603999){
           s.phase=3;s.y=-.756;s.dist=abs(s.z-aimZ);s.air=0;chime()
         }
       }else if(s.phase===3){
         s.air+=step;s.y=-.91-.212*sin(min(1,s.air/.556)*PI)
       }
     }
     setCart(s.trolley);setP(XT,s.y,s.z,PI,s.phase===3?0:s.v);
     if(!s.phase)Trips.status('高台出发 · 前方 '+Math.round(aimZ-ZS)+' 米入水','按 E 出发。W 加速，S 制动，空格脱钩。');
     aim.visible=s.phase===1&&s.z>releaseAfter;
     if(s.phase===1){
       const pred=projected(s)-aimZ;
       aim.position.set(XT,0,pred+aimZ);aim.rotation.y=state.time*1.732;
       Trips.status(Math.round(s.v*3.6)+' km/h　'+(s.z<releaseAfter?'滑出平台':abs(pred)<rings[0]?'现在松手！':(pred>0?'将越过 ':'还差 ')+abs(pred).toFixed(1)+' 米'),
         '金色虚线为预计落点。W 加速，S 制动，空格或 E 松手。',clamp((s.z-ZS)/(aimZ-ZS),0,1))
     }else if(s.phase===2)Trips.status('已松脱','准备入水。');
     if(s.phase===3){
       Trips.status((s.dist<rings[0]?'命中金心':s.dist<rings[1]?'命中中圈':s.dist<rings[2]?'命中外圈':'圈外')+'　距中心 '+s.dist.toFixed(2)+' 米','E 重新出发，R 游向海上救援台，Q 返回高台。',1);
       drop.mesh.visible=s.air<1.683;
       splashRing.visible=s.air<2.54;
       if(splashRing.visible){
         splashRing.position.set(XT,.072,s.z);
         for(let j=0;j<3;j++){
           const v=clamp((s.air-j*.14)/2.237,0,1),scale=.325+v*(6.14-j*.573);
           ripples[j].material.opacity=.58*(1-v)*S(0,.073,v);ripples[j].scale.setScalar(scale)
         }
       }
       if(drop.mesh.visible){
         for(let j=0;j<491;j++){
           const a=j*2.399,k=hash(j,514),f=clamp(s.air/(.621+k*1.02),0,1),r=.242+f*(1.417+hash(j,618)*2.086);
           drop.points.setXYZ(j,XT+r*cos(a),-.063+4*f*(1-f)*(.302+2.776*k),s.z+r*sin(a)+f*s.v*.057)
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
      const a=safeSite(XT,s.z,-1.16,false,2.4,state.peer);
      if(a)Trips.leave(true,{...a,yaw:2.84,pitch:-.064})
    }],['KeyQ','回平台',leave]];
   s.lens=()=>{
     const angle=s.close?PI:PI+.939;
     const focus=new V(XT,max(.294,s.y+1.104),s.z);
     const d=(s.close?6.218:10.679)*max(1,innerHeight/innerWidth*.872);
     const follow=angle+s.pan,lift=s.close?2.784:4.721;
     const p=new V(XT-sin(follow)*d,max(2.21,focus.y+lift-s.tilt*2.8),s.z+cos(follow)*d);
     if(p.z<112.26&&abs(p.x-XT)<5.53){
        p.x=XT-6.182;p.y=max(p.y,TALL+3.68);p.z=max(p.z,107.872)
     }
     if(!s.close&&s.phase===1)focus.z+=clamp((aimZ-s.z)*.107,-.36,3.83);
     Trips.gaze(p,focus,58)
   };
   s.cast=t=>{
     const rider=guest(t,XT,s.y,s.z,0,s.phase<2?'滑车':s.phase===2?'跳跃':'游泳',0,s.phase===2?.24:0);
     if(s.phase<2)rider.root.position.y=carriage.position.y-1.55-.49*rider.scale
   };
   s.free=()=>{aim.visible=drop.mesh.visible=splashRing.visible=false;parkCart();lockSeat()};
   return Trips.begin(s)
 }
 act(XT,TALL,104.623,2.971,'逆风飞索 · 定点入海',lineRide);
 destination(cableStart,'潮汐水庭 · 逆风飞索',XT,TALL,103.993,PI,-.157,'从 19 米塔台滑向海面，接近金色光圈时松手，挑战定点入海。',lineRide);

 // Actual open-water line. The final two bends leave the quay at (116,114)
 // open. The eastern dog-leg keeps the ferry's berth approach clear.
 const DR=87.46,DZ=146.71,outer=5.321,span=336;
 const route=(()=> {
   const points=[[115.35,120.75],[116.18,127.64],[109.13,137.21],[107.58,151.24],
     [104.14,163.66],[95.42,172.73],[84.44,177.41],[71.72,173.58],[65.41,164.22],
     [66.31,149.37],[64.37,136.89],[68.41,125.31],[77.36,118.23],[88.51,117.16],
     [100.52,119.38],[109.12,118.68]];
   const c=new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)),true,'centripetal');
   c.arcLengthDivisions=1728;c.updateArcLengths();
   const raw=Array.from({length:span},(_,j)=>{
     const p=c.getPointAt(j/span),d=c.getTangentAt(j/span);
     return {x:p.x,z:p.z,nx:d.z,nz:-d.x}
   });
   const table=raw.map((p,i)=>{
     let x=0,z=0;
     for(let j=-13;j<=13;j++){const q=raw[(i+j+span)%span],f=(14-abs(j))/196;x+=f*q.x;z+=f*q.z}
     return {x,z}
   });
   let length=0;
   for(let [i,p] of table.entries()){
     const a=table[(i+span-10)%span],b=table[(i+10)%span],len=hypot(b.x-a.x,b.z-a.z);
     p.nx=(b.z-a.z)/len;p.nz=(a.x-b.x)/len;
     const q=table[(i+1)%span];length+=hypot(q.x-p.x,q.z-p.z)
   }
   return {table,length}
 })();
 function channel(a,u=0,out=[]){
   const k=a*span/TAU,j=Math.floor(k),f=k-j;
   const first=((j%span)+span)%span;
   const p=route.table[first],q=route.table[(first+1)%span];
   out[0]=L(p.x,q.x,f)+L(p.nx,q.nx,f)*u;
   out[1]=L(p.z,q.z,f)+L(p.nz,q.nz,f)*u;
   return out
 }
 const gates=[1,-1,-1,1,-1,1,1,-1].map((k,j)=>({t:(j+.84)*TAU/8,offset:k*2.154}));

 const race=area('回潮漂流 · 浮标水道',89,147,47,58);
 const tube=group('回潮漂流 · 双囊浮圈',actual),tm=model(tube);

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

 const archesAt=[];
 function course(){
   const {m,q}=race;
   // Soft floating lanes. Leave the approach to the floating dock open.
   // Segment lengths follow the bend, including its much longer outside.
   for(let s of [-1,1]){
     for(let i=0;i<span;i+=2){
       if(s===1&&(i<2||i>326))continue;
       const a=channel(i*TAU/span,s*outer),b=channel((i+2)*TAU/span,s*outer),k=mix(a,b,.855);
       m.pole(xyz(a,.081),xyz(k,.081),.097,i%14===0?rose:i%8===0?teal:salt,pearl,6);
       q.pole(xyz(k,.071),xyz(b,.071),.021,deep,ipe,5);
       if(i%16===0)q.disc(a[0],.157,a[1],.132,.074,milk,glow,9)
     }
   }
   for(let [i,g] of gates.entries()){
     const light=phong('浮标灯 '+i,0xffe4a6,70,0xa69670,{emissive:0xd89643,emissiveIntensity:.32});
     const batch=model(group('流向标 '+i,race.shell),false);
     for(let s of [-1,1]){
       const [x,z]=channel(g.t,g.offset+s*1.529);
       m.disc(x,.114,z,.36,.251,s>0?teal:deep,pearl,13);
       m.disc(x,.29,z,.276,.141,salt,pearl,12);
       q.hoop(x,.251,z,.282,.024,gold,brushed,'y',13);
       m.disc(x,.637,z,.129,.571,deep,brushed,9);
       batch.disc(x,.94,z,.164,.292,fleck,light,12);
       q.disc(x,1.091,z,.176,.067,salt,pearl,11)
     }
     batch.end();flashes.push(light);
     if(i%2===0||i===7)continue;
     const at=(u,v=0)=>{
       const d=5.824*u,p=channel(g.t,d),a=channel(g.t-.009,0),b=channel(g.t+.009,0);
       const length=hypot(b[0]-a[0],b[1]-a[1]);
       return [p[0]+v*(b[0]-a[0])/length,.24+(5.667-.281*v)*sqrt(max(0,1-u*u)),p[1]+v*(b[1]-a[1])/length]
     };
     for(let s of [-1,1]){
        const p=at(s);
        m.disc(p[0],-.541,p[2],.358,1.896,deep,brushed,10);
        wall(p[0],p[2],.716,.716,-1.513,.411);
        q.disc(p[0],.388,p[2],.413,.147,teal,pearl,12)
     }
     for(let j=0;j<18;j++){
       const a=cos(PI*j/18),b=cos(PI*(j+1)/18);
       const A=at(a,-.511),B=at(b,-.511),C=at(b,.511),D=at(a,.511),P=at(a),Q=at(b);
       m.face(A,B,C,D,j%5?salt:teal,pearl);
       m.pole(A,B,.072,bronze,brushed,6);m.pole(C,D,.063,gold,brushed,6);
       q.pole([P[0],P[1]-.1,P[2]],[Q[0],Q[1]-.1,Q[2]],.038,milk,glow,6);
       q.pole(A,D,.03,teak,ipe,5);
       edge([P[0],P[2]],[Q[0],Q[2]],1.072,min(Q[1],P[1])-.184,max(Q[1],P[1])+.131)
     }
     const p=at(0),a=at(-1),b=at(1),angle=Math.atan2(a[0]-b[0],a[2]-b[2])+PI/2;
     archesAt.push([p[0],p[2]]);
     label(race,p[0],5.247,p[2],2.538,angle,'0'+(i+1),'T I D A L    D R I F T');
     wall(p[0],p[2],2.593,.177,4.892,5.728,angle)
   }
   for(let s of [-1,1]){
     const x=116+s*2.788;
     wall(x,111.728,1.406,1.407,YD,YD+1.349);
     m.pole([x,-1.48,113.45],[x,YD+3.39,113.45],.081,bronze,brushed,9);
     wall(x,113.45,.17,.17,-1.491,YD+3.398)
   }
   m.panel(116,YD+3.308,113.45,5.862,.137,.152,teak,ipe);
   label(race,116,YD+2.857,113.338,3.166,PI,'回 潮 漂 流','T I D A L    D R I F T');
   wall(116,113.39,5.857,.181,YD+2.428,YD+3.381);
   tubeAt(tm,0,0,0,1);tm.end();tube.visible=false;
   // Six spares use the actual ridden float. Only submit their two
   // shared materials while approaching the boarding apron.
   const dock=R8.visibility(group('漂流 · 备用浮圈',actual),116,1.6,111.728,39);
   const transform=new T.Matrix4();
   for(const part of tube.children){
     const stock=new T.InstancedMesh(part.geometry,part.material,6);
     stock.name='双囊圈 · 码头存放';
     for(let j=0;j<6;j++){
       transform.makeRotationY(.347*j).scale(new V(.947,.947,.947)).setPosition(116+(j<3?-1:1)*2.788,YD+.239+(j%3)*.389,111.728);
       stock.setMatrixAt(j,transform)
     }
     stock.computeBoundingSphere();dock.add(stock)
   }
   race.finish()
 }
 course();
 const wake=spray('漂流 · 双弧尾浪',212,.192);
 const tubeID='splashDrift10';
 function drift(){
   const s={kind:tubeID,title:'回潮漂流 · 八道水门',exit:tubeID,pad:true};
   const rear=[],front=[],spot=[];
   function reset(){
     Object.assign(s,{a:0,offset:0,velocity:0,speed:3.27,score:0,n:0,done:false,clock:0,pan:0,tilt:0,over:false});
     for(let m of flashes){m.emissive.setHex(0xd89643);m.emissiveIntensity=.32}
   }
   function play(dt,i){
     if(!s.done)s.clock+=dt;
     const n=max(1,Math.ceil(dt*60));
     if(!s.done)for(let j=0;j<n;j++){
       const d=dt/n,t=s.a,swirl=.681*sin(5*t+1.52*s.t)+.627*cos(7*t);
       s.velocity+=(-i.h*5.037+swirl-s.velocity)*(1-Math.exp(-d*4.184));
       s.offset=clamp(s.offset+s.velocity*d,-3.914,3.914);
       s.speed+=(5.424+2.314*i.v+.414*sin(t*3)-s.speed)*(1-Math.exp(-d*2.049));
       channel(t-.021,s.offset,rear);channel(t+.021,s.offset,front);
       const local=max(16.118,hypot(front[0]-rear[0],front[1]-rear[1])/.042);
       s.a+=s.speed*d/local;
       if(s.n<gates.length&&s.a>=gates[s.n].t){
         const pass=abs(s.offset-gates[s.n].offset)<1.261;
         const m=flashes[s.n];m.emissive.setHex(pass?0x39eac8:0xeb6932);m.emissiveIntensity=1.212;
         if(pass){s.score++;burst.value=state.time;chime()}
         s.n++
       }
       if(s.a>=TAU){s.a=TAU;s.done=true;s.speed=0;break}
     }
     const [x,z]=channel(s.a,s.offset,spot);
     channel(s.a-.041,s.offset,rear);channel(s.a+.041,s.offset,front);
     const a=Math.atan2(front[0]-rear[0],rear[1]-front[1]);
     tube.position.set(x,.153+.042*sin(s.t*2.793),z);
     tube.rotation.set(.031*sin(s.t*2.1),PI-a,-.049*s.velocity,'YXZ');
     tube.visible=true;wake.mesh.visible=!s.done;
     setP(x,-.23,z,a,s.speed);
     if(!s.done&&s.n<gates.length){
       const goal=gates[s.n],gap=goal.offset-s.offset;
       flashes[s.n].emissiveIntensity=1.54+.71*sin(s.t*4.19);
       Trips.status('通过 '+s.score+' / 8　·　第 '+(s.n+1)+' 道',
         (abs(gap)<.893?'保持航向':gap>0?'向左划，靠外圈':'向右划，靠内圈')+'　W 加速 / S 减速　穿过发光浮标',s.a/TAU)
     }else Trips.status((s.done?'回到起点':'即将靠岸')+' · '+s.score+' / 8　'+s.clock.toFixed(1)+' 秒','E 再漂一圈，Q 回码头。',s.a/TAU);
     for(let j=0;j<212;j++){
       const f=(hash(0,j)+s.t*1.216)%1;
       const v=s.a-.156*f,offset=s.offset+(j%2?1:-1)*(.563+.88*f*hash(j,6));
       channel(v,offset,spot);
       wake.points.setXYZ(j,spot[0],.083+(.106+.117*hash(j,51))*sin(f*PI),spot[1])
     }
     wake.points.needsUpdate=true
   }
   s.enter=()=>{reset();play(0,{h:0,v:0})};s.tick=play;
   s.buttons=[['KeyC',()=>s.over?'跟随':'高空',()=>{s.over=!s.over;s.pan=s.tilt=0}],['KeyF','留影',picture('回潮漂流')],['KeyE','重来',reset],['KeyQ','回码头',leave]];
   s.cast=t=>{const a=guest(t,P.x,tube.position.y-.386,P.z,tube.rotation.y,'休息',tube.rotation.z);a.root.position.y=tube.position.y+.128-.49*a.scale};
   s.lens=()=>{
      const a=P.yaw+s.pan,h=innerHeight/innerWidth,d=(s.over?8.11:5.193)*max(1,min(1.42,h*.965));
      const x=P.x-d*sin(a),z=P.z+d*cos(a);
      let y=s.over?15.626:max(2.412,3.15-s.tilt*1.824);
      // Put the camera inside the gateway when it would otherwise pass
      // through the steel arch or the embarkation pergola.
      let stop=1;
      for(let j=1;j<=12;j++){
        const f=j/12;
        if(!cameraClear(L(P.x,x,f),L(1.037,y,f),L(P.z,z,f),.167)){
          stop=max(.187,f-.123);break
        }
      }
      const k=stop<.918?.582:2.257;
      Trips.gaze(new V(L(P.x,x,stop),L(1.037,y,stop),L(P.z,z,stop)),new V(P.x+sin(P.yaw)*k,.819,P.z-cos(P.yaw)*k),64)
   };
   s.free=()=>{tube.visible=wake.mesh.visible=false;reset()};return Trips.begin(s)
 }
 destination(tubeID,'潮汐水庭 · 回潮漂流',116,YD,111.796,PI,-.112,'约 183 米海面航道。推摇杆或按 A、D 改变浮圈航向，穿过八道浮标。',drift);
 act(116,YD,111.652,2.765,'坐上浮圈 · 回潮漂流',drift);

 // The crossing is shaded by two rolled-edge canopies. The open channel
 // below the oculus stays walkable. No rectangular collision across the void.
 const court=area('水弦廊 · 空中曲梁',100,101,22,76);
 function arches(){
   const {m,q}=court;
   const xm=100;
   for(let side of [-1,1]){
    function roof(u,v){
     const t=u*PI,angle=t+.073*sin(PI*v)*sin(t);
     const a=sin(angle),h=7.371*a+1.947*a*cos(2.11*t+side*.172)+.84*v*a;
     return [xm+side*(6.93-1.36*a)*cos(t)+v*.917*cos(t),YD+.487+h,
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

   // Three hydraulic circuits share a sequencer. Two opposing fans throw
   // across the basin, an inner crown rises between them and a line of
   // low jets runs along the full width of the accessible boardwalk.
   const manifolds=area('水弦廊 · 双环喷泉',DR,DZ,23,70);
   const {m,q}=manifolds;
   const mount=(p,s=.278)=>{
     m.disc(p[0],-.37,p[1],s,.931,gunmetal,brushed,8);
     q.disc(p[0],.106,p[1],s*.89,.066,bronze,brushed,8);
     q.disc(p[0],.148,p[1],s*.584,.052,milk,glow,7);
     wall(...p,s*1.786,s*1.786,-1.274,.186)
   };
   const radial=(t,r)=>[DR+r*cos(t),DZ+1.346*r*sin(t)];
   for(let j=0;j<28;j++){
     const a=j*TAU/28;
     const u=radial(a,2.181),v=radial(a,11.58);
     stream(u,radial(a+.729,9.85),14.681-3.143*(j%2),.116,a*2,j%3);
     stream(v,radial(a+.353,7.443),5.873+1.611*sin(a*3),.078,a,j%3);
     stream(v,radial(a+.957,9.241),3.626,.044,a+1.26,1);
     mount(u,.216);mount(v,.189);
     if(j%2===0){
        stream(u,radial(a+1.34,3.968),21.17,.129,a*4,2);
        stream(u,radial(a-.791,4.714),17.41,.073,a*4+.56,0)
     }
     for(let k of [2.181,11.58]){
        const a0=radial(a,k),a1=radial(a+TAU/28,k);
        m.pole(xyz(a0,-.084),xyz(a1,-.084),.126,lacquer,brushed,6);
        q.pole(xyz(a0,.017),xyz(a1,.017),.037,teal,glow,5)
     }
   }
   for(let j=0;j<8;j+=2)for(let k=-2;k<=2;k++){
     const a=gates[j].t+.117+.021*k;
     stream(channel(a,-outer+.037),channel(a,outer-.037),3.511+.328*cos(k),.05,.61*k,0,1)
   }
   for(let s of [-1,1])for(let j=0;j<10;j++){
     const a=92.78+j*.674;
     stream([100+s*2.718,a],[100-s*2.712,a+1.045],3.364+.411*sin(j*.638),.027,j*.499,2,2);
     q.disc(100+s*2.718,YD+.121,a,.082,.113,bronze,brushed,7)
   }
   manifolds.finish();
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('jet10',new T.Float32BufferAttribute(attr,4));
   g.setIndex(indices);g.computeBoundingSphere();
   const jets=new T.ShaderMaterial({
    uniforms:{t10:clockW,mode10:control,hit10:burst,night10:nightMix,mid10:midnight9},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec4 jet10;uniform float t10,mode10,hit10;varying vec4 j10;varying float fade10;
     void main(){
      j10=jet10;vec3 p=position;
      float phase=t10*1.383+jet10.y;
      float n=sin(phase);
      float impulse=exp(-2.2*max(0.,t10-hit10));
      float amp=jet10.w<.5?.707+.214*n+.27*impulse:1.+n*.052;
      if(mode10>1.5&&jet10.w<.5)amp=.478+.394*sin(t10*2.759-jet10.y*2.)+.134*impulse;
      if(jet10.w>1.5){p.y+=.991;}else p.y=p.y*amp+.087;
      float f=jet10.x;
      p.xz+=.048*f*f*vec2(cos(f*57.+phase*5.),sin(f*54.-t10*6.93));
      if(jet10.w<.5)p.x+=.131*f*n;
      fade10=clamp(.763+.236*sin(81.*f-18.*t10+jet10.y)+.09*n,.174,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader:`varying vec4 j10;varying float fade10;uniform float night10,mid10,t10,mode10;
     void main(){
      float d=sin(j10.x*28.-t10*6.+j10.y)*.5+.5;
      vec3 tint=j10.z<.5?vec3(.168,.78,.931):j10.z<1.5?vec3(.32,.514,.891):vec3(1.,.619,.261);
      if(mode10>1.5)tint=mix(tint,vec3(.967,.292,.391),d);
      vec3 day=mix(vec3(.362,.728,.78),vec3(.987,1.,1.),d);
      gl_FragColor=vec4(mix(day,tint*1.372,night10),fade10*(.747+.144*mid10));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`
   });
   jets.forceSinglePass=true;
   const o=new T.Mesh(g,jets);o.name='分时海水喷流';streams.add(o)
 }
 sprayGarden();
 const sprayVeil=spray('回潮花火 · 雾幕',812,.227);
 let sprayLast=-1;
 game.tick(t=>{
    clockW.value=t;
    streams.visible=show!==0&&hypot(P.x-96,P.z-127,P.y)<182;
    const distance=hypot(P.x-DR,P.z-DZ,P.y);
    sprayVeil.mesh.visible=streams.visible&&distance<75;
    if(!sprayVeil.mesh.visible)return;
    if(distance>43&&t>=sprayLast&&t-sprayLast<.043)return;
    sprayLast=t;
    const wind=.798*sin(t*.531),count=distance>43?328:812;
    sprayVeil.mesh.geometry.setDrawRange(0,count);
    for(let j=0;j<count;j++){
      const a=j*2.399,f=(hash(99,j)+t*(.496+.414*hash(j,241)))%1,k=hash(j,11);
      const r=7.344+2.514*k;
      const x=DR+r*cos(a)+wind*f,z=DZ+r*1.346*sin(a)+.641*f;
      const h=.075+4*f*(1-f)*(.47+1.742*hash(j,22));
      sprayVeil.points.setXYZ(j,x,h,z)
    }
    sprayVeil.points.needsUpdate=true
 });
 const modes=['喷泉暂停','潮涌 · 水色','朝霞 · 追光'];
 function waterControl(){
    show=(show+1)%3;control.value=show;burst.value=state.time;
    toast(modes[show],1.8);chime()
 }
 act(100,YD,106.632,2.293,()=>['开启海上水幕','水弦廊 · 切换水幕','水弦廊 · 关闭水幕'][show],waterControl);
 // A second panel faces the basin itself so changes are visible without
 // leaving the viewing rail. It drives the same valves as the entrance.
 const consoleDeck=area('水幕灯控台',90.21,108.07,4,38);
 {
   const x=90.241,z=108.363,{m,q}=consoleDeck;
   m.panel(x,YD+.553,z,1.943,1.106,.631,deep,brushed,.08);
   m.panel(x,YD+1.135,z,2.037,.12,.727,gold,brushed,.038);
   for(let j=0;j<3;j++)q.disc(x+(j-1)*.511,YD+1.234,z-.055,.132,.09,[milk,teal,rose][j],glow,13);
   wall(x,z,1.984,.654,YD,YD+1.279);
   label(consoleDeck,x,YD+.781,z-.368,1.913,PI,'水 幕 灯 控','F O U N T A I N');
   act(x,YD,107.214,2.087,'喷水琴台 · 切换水幕',waterControl);
   consoleDeck.finish()
 }

 // Only silhouettes at the scale of the whole cove. Distant geometry
 // reuses the actual track samples and the asymmetric shape of the crest.
 function silhouette(){
   const m=model(proxy,false);
   for(let [x,z,w,d,y,c] of [[100,55,29.8,18,H,stone],[100,83.74,5.73,40,YD,timber],
    [90.445,106.19,73.11,5.7,YD,timber],[116,111.38,8.37,4.68,YD,timber],
    [109.525,86.126,13.27,7.854,YD,timber],[121.58,87.57,10.84,31.54,YD,timber],
    [149,86.552,54.12,40.73,YD,timber],[XT,104.098,7.474,10.074,TALL,stone],[XT,ZE,6.992,6.74,YD,timber]]){
     m.panel(x,y-.21,z,w,.42,d,c)
   }
   for(let j=-2;j<=2;j++){
     const x=100+j*5.93;
     if(j)m.panel(x,H+2.06,55,5.817,4.132,8.384,sandstone);
     for(let i=0;i<6;i++){
       const a=(i-3)/3,b=a+1/3;
       const pt=(u,f)=>[x+u*3.016,H+5.089+.739*(1-u*u)+(!j?.861:0),55+5.519*f];
       m.face(pt(a,-1),pt(a,1),pt(b,1),pt(b,-1),j?0xabc6c1:salt)
     }
   }
   const spot=(x,z)=>[x,crest(x,z),z];
   for(let j=0;j<23;j++)for(let i=0;i<7;i++){
     const a=W0+DW*j/23,b=W0+DW*(j+1)/23,c=N0+WW*i/7,d=N0+WW*(i+1)/7;
     m.face(spot(a,c),spot(a,d),spot(b,d),spot(b,c),abs(a-ridge(c)+1.15)<1.216?0xa7e6e1:0x51a8b3)
   }
   for(let s of [-1,1]){
     const x=148.46+10.305*s;
     // The grandstand rests on five stepped plinths. Match the near
     // fabric profile at both rows of posts, including the open sea side.
     for(let j=0;j<5;j++){
       const z=65.62-1.098*j,y=YD+.362*(j+1);
       m.panel(x,(y-.33)*.5,z,17.749,y+.33,1.102,stone);
       m.panel(x,y+.391,z-.258,16.937,.272,.538,j===2?teal:teak)
     }
     const fabric=(a,t)=>[x+8.961*a,6.14+1.718*(1-t)+.781*(1-a*a)+.197*sin(a*TAU),60.697+6.558*t];
     for(let j=0;j<12;j++){
       const a=j/6-1,b=a+1/6;
       m.face(fabric(a,0),fabric(b,0),fabric(b,1),fabric(a,1),j%5===0?teal:j%2?salt:0xe8dac4)
     }
     for(let i of [-1,1]){
       const a=8.216*i/8.961;
       for(const t of [.066,.986]){
          const [u,h,z]=fabric(a,t);
          m.panel(u,h/2,z,.247,h+.141,.247,t>.5?bronze:deep)
       }
       m.disc(XT+2.737*s,TALL*.49,104.098+3.998*i,.225,TALL,deep,plain,7)
     }
     for(let j=0;j<54;j++){
       const a=channel(TAU*j/54,s*outer),b=channel(TAU*(j+1)/54,s*outer);
       rib(m,a,b,.132,.133,.191,j%2?teal:salt,plain)
     }
     for(let j=0;j<12;j++){
       const a=j*PI/12,b=(j+1)*PI/12;
       const p=(t,d)=>[100+cos(t)*6.71,YD+.21+6.497*sin(t),106+s*2.34+d];
       m.face(p(a,-.8),p(a,.8),p(b,.8),p(b,-.8),salt)
     }
     m.disc(XT+2.064*s,ZEND*.5,ZE,.157,ZEND,bronze,plain,6)
   }
   for(let j=0;j<3;j++){
     const x=134.016+j*14.499;
     m.panel(x,YD+3.318,105.469,12.347,.136,2.731,j%2?teal:salt);
     for(let s of [-1,1])m.disc(x+s*5.61,YD+1.642,105.42,.081,3.367,deep,plain,6)
   }
   // The zipline is silhouetted against the sky from the arrival beach.
   // Keep the load path continuous in this batch, out to the last LOD.
   const shadeZ=101.875;
   for(let i=0;i<9;i++){
     const x=XT+6.451*((i+.5)/9-.5);
     m.panel(x,TALL+3.344+.055*sin(2.848*i),shadeZ,6.455/9,.156,5.017,i%4?salt:teal)
   }
   for(let s of [-1,1]){
     const z=shadeZ+s*(5.017*.5-.611),pierZ=104.098+s*3.998;
     m.panel(XT,TALL+3.215,z,6.45,.263,.225,teal);
     for(let k of [-1,1]){
       const u=XT+k*(6.451*.5-.642);
       m.panel(u,TALL+1.633,z,.249,3.35,.249,bronze);
       m.pole([u,TALL+2.22,z],[u-k*.819,TALL+3.24,z],.094,gold,plain,5)
     }
     // Brace both faces and join the edge beams to the platform.
     for(let n=0;n<4;n++){
       const h=1.46+n*4.263,hi=h+4.216;
       for(let k of [-1,1]){
          m.pole([XT+2.737*k,h,pierZ],[XT-2.737*k,hi,pierZ],.113,n%2?teal:0xabc1c6,plain,5)
       }
       m.panel(XT,hi,pierZ,5.583,.198,.282,bronze);
       m.panel(XT+s*2.737,hi,104.098,.213,.218,7.991,deep)
     }
     m.panel(XT,TALL-.382,pierZ,7.027,.316,.384,deep);
     m.panel(XT,TALL+1.062,104.098+s*4.683,6.22,.101,.134,gold);
     m.panel(XT+s*2.338,TALL+1.7,ZT,.278,3.49,.278,bronze);
     m.panel(XT+s*3.471,TALL+1.062,104.098,.127,.114,9.482,bronze);
     for(const z0 of [99.362,104.003,108.812])
       m.panel(XT+s*3.471,TALL+.526,z0,.121,1.103,.144,bronze)
   }
   m.panel(XT,ZY+.354,ZT,4.977,.331,.353,deep);
   m.panel(XT,ZY+.476,ZT-.172,2.938,.718,.171,teal);
   m.panel(XT,ZY+.09,ZT,.264,.435,.401,bronze);
   m.panel(XT,ZEND+.17,ZE,4.374,.35,.326,deep);
   // Carry the same five stair pitches, four rests and guard rails as
   // the close model instead of stretching one slab over the whole run.
   let lower=94.176,base=YD;
   for(let n=0;n<5;n++){
      const upper=lower-18*.334,t=base+3.6,mid=(upper+lower)/2;
      const angle=[0,0,-Math.atan2(3.6,18*.334)],len=hypot(3.6,18*.334);
      m.panel(mid,base+1.672,stairZ,len+.184,.384,2.571,stone,plain,0,angle);
      if(n<4)m.panel(upper-.554,t-.149,stairZ,1.151,.298,2.564,stone);
      for(let k of [-1,1]){
         const z=stairZ+k*1.187,x=upper-(n<4?.554:0);
         m.panel(mid,base+2.921,z,len+.118,.098,.141,gold,plain,0,angle);
         m.panel(mid,base+1.594,z,len+.213,.239,.214,teal,plain,0,angle);
         m.panel(x,t/2,z,.263,t+.03,.27,deep);
         for(let j=0;j<3;j++)m.panel(lower-6.012*j/3,base+j*1.2+.51,z,.1,1.268,.097,bronze);
         if(n<4)m.panel(x,t+1.12,z,1.2,.109,.128,gold);
         if(n)m.pole([x,t-3.872,z],[x+2.037,t-1.596,z],.112,teal,plain,5)
      }
      lower=upper-1.108;base=t
   }
   for(let i=0;i<12;i++){
     const z=L(ZT,ZE,i/12),w=L(ZT,ZE,(i+1)/12);
     // Cover a full pixel on a distant skyline so the rope does not
     // break into a dashed line during the switch to the horizon batch.
     m.pole([XT,lineY(z),z],[XT,lineY(w),w],.099,0x324851,plain,6)
   }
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

    for(let j=0;j<19;j++){
      const u=55.03+j*3.918,v=106.19+2.635*s;
      if((s<0&&u>91&&u<126.8)||(s>0&&(abs(u-116)<6.491||abs(u-90)<2.057))||abs(u-56.05)<4.87||abs(u-100)<7.67)continue;
      if(s>0&&[60.692,63.702,68.594,76.93,81.186,86.223,107.13,110.059,121.77].some(x=>abs(x-u)<1.811))continue;
      q.disc(u,YD+.429,v,.091,.846,bronze,brushed,11);
      q.disc(u,YD+.916,v,.124,.18,milk,glow,12);
      q.disc(u,YD+1.034,v,.149,.054,gold,brushed,11);
      wall(u,v,.187,.19,YD,YD+1.08);
      Skyline9.lamp(u,YD+1,v,.47,.211,.76)
    }
    for(let z of [100.13,108.039]){
     const x=XT+s*2.737;
     q.pole([x+s*.217,1.218,z],[x+s*.217,TALL-.466,z],.031,milk,glow,6)
    }
   }
   for(let [x,y,z,w,d] of [[100,H-.116,45.811,23.61,.035],[82.763,YD-.093,109.068,57.76,.033],
     [123.543,YD-.093,109.068,6.92,.033],[116,YD-.102,113.737,8.331,.032],
     [148.81,YD-.079,106.919,43.48,.034],[XT,TALL-.095,109.143,4.836,.039]]){
     m.panel(x,y,z,w,.062,d,milk,glow)
   }
   for(let x of [90.826,93.239]){
     q.disc(x,YD+1.429,103.219,.066,2.891,gold,brushed,9);
     wall(x,103.218,.133,.133,YD,YD+2.861)
   }
   wall(92.035,103.119,2.941,.091,YD+2.101,YD+2.834);
   label(scatter,92.035,YD+2.461,103.231,2.934,0,'←  登 台','Z I P    D O C K');
   label(scatter,100,YD+1.785,108.153,3.279,0,'潮 汐 水 庭','M O O N    B A Y');
   label(scatter,116,YD+2.857,113.535,3.166,0,'由 此 上 岸','R E T U R N');
   for(let x of [121.212,125.737]){
     m.disc(x,YD+1.796,100.397,.106,3.591,bronze,brushed,10);
     wall(x,100.397,.219,.219,YD,YD+3.611)
   }
   m.panel(123.5,YD+3.561,100.397,4.881,.152,.18,teak,ipe);
   label(scatter,123.5,YD+3.071,100.538,3.926,0,'逐 浪 台','S T A N D I N G    W A V E');
   label(scatter,123.5,YD+3.071,100.251,3.926,PI,'回 到 栈 桥','B O A R D W A L K');
   wall(123.5,100.397,4.816,.317,YD+2.54,YD+3.721);
   for(let s of [-1,1]){
     wall(100+s*2.948,55,.198,11.347,H+4.438,H+4.835);
     wall(100,55+s*4.007,6.132,.319,H+3.403,H+4.669)
   }
   scatter.finish()
 }
 polish();
 // A coach stays on the dry launch apron. The model and tap target use
 // the existing actor manager and its distance-based update range.
 npc('coach','南舟 · 驻波教练',120.046,90.717,PI*.88,.217,[
   ['顺木栈桥往东走，两道铜柱之间就是逐浪台。光圈会顺着浪面起伏。','splashFlow10'],
   ['海上水道有八道浮标。上层的拱门是路标，认准水面上亮起的两个灯。','splashDrift10'],
   ['沿海泳区外侧上台。金色虚线落在靶心时，松开飞索。','splashZip10']
 ]);
 const coach=people.at(-1);coach.ground=diskShadow();coach.act.range=2.052;
 function contains(x,z){
   if(x>84&&x<116&&z>45.33&&z<66)return true;
   if(x>96&&x<104&&z>=66&&z<81)return true;
   if(x>=116&&x<177&&z>=59.71&&z<108.21)return true;
   if(x>52&&x<123&&z>68&&z<114.87)return true;
   if(x>51&&x<61&&z>114&&z<197.11)return true;
   return x>58&&x<122&&z>110&&z<184&&(x<114.63||z<132.65)&&((x-88)/36)**2+((z-145)/42)**2<1.28
 }
 const coursePoints=Array.from({length:85},(_,i)=>channel(TAU*i/84));
 function planView(rect,path){
   const sand='#e8d5ad',blue='#16858d',gold='#cd874d';
   rect(100,55,30.28,18.37,sand);
   path([[100,63],[100,106.19]],5.77,sand);
   path([[53.89,106.19],[127,106.19]],5.7,sand);
   path([[100,86.126],[121,86.126]],7.854,sand);
   path([[116,106.19],[116,113.66]],7.811,sand);
   rect(146.09,86.573,59.952,40.701,sand);
   rect(XW,ZW,DW,WW,blue);
   path([[155,72],[154,80],[156,90],[153,102]],1.633,'#c6f4e9');
   rect(148.46,63.603,37.129,5.56,'#977758');
   path([[94.18,stairZ],[XT,stairZ]],2.582,gold);
   path([[XT,stairZ],[XT,ZE]],.914,'#684d39');
   rect(XT,104.098,7.47,10,'#e5bd78');rect(XT,ZE,6.971,6.536,sand);
   for(let lane of lanes)path([[lane.x,lane.start],[lane.x,lane.end]],.314,'#f8ebcd');
   path(coursePoints,10.43,'#5fbdba');path(coursePoints,1.29,'#fbecc4');
   for(let g of gates){const [x,z]=channel(g.t,g.offset);rect(x,z,2.918,2.918,gold)}
 }
 return {root,contains,planView,get waterShow(){return show},
   wave:{x:XW,z:ZW,width:WW,length:DW,goals,limits,crest,swell,sheet:tide,wake:foamAt,board},
   zip:{x:XT,start:ZS,end:ZE,aim:aimZ,platform:TALL,landings,lineY,gradient,projected,releaseAfter,carriage},
   drift:{channel,length:route.length,outer,gates,arches:archesAt,tube},lanes,
   visuals:{proxy,actual,streams,drop,crestMist,sprayVeil,wake,coach},zones}
})();
