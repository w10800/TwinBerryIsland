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
 lens.customProgramCacheKey=()=>'waterclub103/sea-glass';
 lens.onBeforeCompile=sh=>{
   sh.uniforms.splashDusk=nightMix;
   sh.fragmentShader='uniform float splashDusk;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 shellEye=normalize(vViewPosition);
     vec3 zSky=inverseTransformDirection(reflect(-shellEye,normal),viewMatrix);
     float angle10=pow(clamp(1.-abs(dot(normal,shellEye)),0.,1.),2.6);
     float over10=smoothstep(-.19,.36,zSky.y);
     vec3 day10=mix(vec3(.027,.156,.186),vec3(.648,.81,.909),over10);
     vec3 dusk10=mix(vec3(.028,.089,.138),vec3(.36,.197,.097),.71*(1.-over10));
     outgoingLight=mix(outgoingLight,mix(day10,dusk10,splashDusk),.35+.47*angle10);
     diffuseColor.a=.156+.311*angle10+.022*splashDusk;
     #include <opaque_fragment>`)
 };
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
   const bearingZ=d*.5-(A===gate?.957:.611);
   for(let s of [-1,1])for(let f of [-1,1]){
     const u=x+(w*.5-.642)*s,v=z+bearingZ*f;
     m.disc(u,h+.671,v,.094,3.242,bronze,brushed,12);
     wall(u,v,.21,.21,h-1,h+2.298);
     q.disc(u,h-.784,v,.14,.382,salt,pearl,12);
     for(let i of [-1,1])m.pole([u,h+1.389,v],[u+.621*i,h+2.24,v],.059,gold,brushed,7)
   }
   for(let i=0;i<18;i++){
    const a=x-w/2+w*i/18,b=a+w/18;
    const top=(u,v)=>[u,h+2.327+.029*cos((u-x)/w*18*PI)+.092*v*v,z+v*d*.5];
    for(let j=0;j<6;j++){
      const v=j/3-1;
      m.face(top(a,v),top(b,v),top(b,v+1/3),top(a,v+1/3),i%5?0xefe3cd:rich,wool)
    }
    q.panel(a,h+2.193,z,.055,.124,d+.061,0xb69b78,oak)
   }
   for(let s of [-1,1]){
    m.panel(x,h+2.224,z+s*bearingZ,w,.237,.176,teal,ipe);
    m.panel(x,h+2.106,z+s*bearingZ,w-.121,.028,.137,gold,glow)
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
 // A dry path at z=55.22 links the two vestibules. Keep all low fittings
 // behind its clear line, with the dry bench opposite the wet bays.
 const services=[];
 function guestUse(x,z,r,name,fn,when){
   const a=R8.action(x,H,z,r,name,fn,()=>abs(P.y-H)<.52&&(!when||when()),.38);
   services.push(a);return a
 }
 function smallSign(x,y,z,w,dir,name,en){
   const {q,fine}=gate;
   q.panel(x,y,z,w+.034,w*.259+.034,.061,bronze,brushed,0,[0,dir,0]);
   R8.plaque(fine,x+.034*sin(dir),y,z+.034*cos(dir),name,en,w,dir,{bg:'#284d52',ink:'#fff9e9',rim:'#d2c5a8'})
 }
 function lampAt(x,y,z,power=.33){
   Skyline9.lamp(x,y,z,power,.223,1.24);
   recorded.accents.push([x,y,z,2.35,power])
 }
 // Rounded wall-mounted arms, backplates and a return prevent a bare
 // length of pipe from reading as a suspended handrail.
 function grab(x,y,z,span){
   const {q}=gate;
   q.pipe([[x-span,y,z],[x-span,y,z-.095],[x-span+.058,y,z-.142],[x+span-.058,y,z-.142],[x+span,y,z-.095],[x+span,y,z]],.019,bronze,brushed,7,13);
   for(const s of [-1,1])q.pole([x+s*span,y,z],[x+s*span,y,z-.023],.048,gold,brushed,10)
 }
 // The two cores have their own lining systems. Grout and glaze are
 // evaluated on the wet wall only. The cabinet timber and dry textile
 // walls use the island's existing triplanar atlases at closer scales.
 const bleached=R8.finish('水庭 · 白橡木皮',islandTextures.wood,[.51,.29,.53],6.43,.044,28,0x383029,.76);
 const lime=R8.finish('水庭 · 亚麻吸音面',islandTextures.fabric,[.73,1.12,.81],2.63,.034,12,0x151612,.92);
 const washTile=phong('水庭 · 窑烧小砖',0xffffff,63,0x607471,{vertexColors:true});
 washTile.customProgramCacheKey=()=>'aqua103/sea-glaze';
 washTile.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 slip103;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n slip103=position;');
   sh.fragmentShader='varying vec3 slip103;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 uv103=slip103.xy*vec2(11.5,4.5);
     float k103=fract(sin(dot(floor(uv103),vec2(7.132,41.667)))*4221.77);
     vec2 bevel103=abs(fract(uv103)-.5);
     float cut103=max(bevel103.x,bevel103.y);
     float w103=clamp(fwidth(cut103),.007,.115);
     float seam103=smoothstep(.479-w103,.49+w103,cut103);
     float band103=.5+.5*cos(6.28318*uv103.x);
     diffuseColor.rgb=mix(diffuseColor.rgb*(.88+.19*k103+.042*band103),vec3(.57,.64,.603),seam103*.69);
   `);
 };
 const mistWhite=0xe9e7dd,almond=0xf0d8ae,iron=0x3a4c52,copper=0xb99670;
 function profile(q,x,y,z,rows,n=12){
   const p=([h,r],i)=>[x+r*cos(TAU*i/n),y+h,z+r*sin(TAU*i/n)];
   for(let j=1;j<rows.length;j++){
     const a=rows[j-1],b=rows[j];
     for(let i=0;i<n;i++)q.face(p(a,i),p(b,i),p(b,i+1),p(a,i+1),b[2],b[3]||pearl)
   }
 }
 // A stack of cotton terry towels with a rolled fold, end seams and two
 // narrow woven borders. Handles are bent from a single strip of cane.
 function linens(q,x,y,z,n,flip=false){
   for(let i=0;i<n;i++){
     const X=x+.009*cos(i*2),Y=y+.068*i,Z=z+.009*sin(i*3),c=i%3===0?0xa7c7c2:0xf3efe3;
     q.panel(X,Y+.033,Z,.398,.064,.278,c,wool);
     const d=flip?-1:1;
     q.pole([X-.193,Y+.034,Z+d*.139],[X+.193,Y+.034,Z+d*.139],.032,c,wool,8);
     for(let s of [-1,1]){
       const u=X+s*.148;
       q.panel(u,Y+.066,Z,.016,.004,.283,teal,wool);
       q.pole([u-.008,Y+.034,Z+d*.14],[u+.008,Y+.034,Z+d*.14],.033,teal,wool,8)
     }
   }
 }
 function bin(q,x,y,z,w=.38,d=.254){
   const n=18;
   const a=(f,t)=>[x+w*.5*cos(f*TAU/n)*(.87+.13*t),y+.201*t,z+d*.5*sin(f*TAU/n)*(.87+.13*t)];
   for(let i=0;i<n;i++){
     q.face(a(i,0),a(i,1),a(i+1,1),a(i+1,0),i%2?0xc59d74:0xe2c6a2,bleached);
     for(let t of [.15,.88,1])q.pole(a(i,t),a(i+1,t),t===1?.011:.006,t===1?0xb4926d:0xa38668,wool,4)
   }
   q.panel(x,y+.105,z,w*.59,.003,d*.696,iron,plain);
   q.pipe([[x-w*.34,y+.187,z],[x-w*.17,y+.289,z],[x+w*.17,y+.289,z],[x+w*.34,y+.187,z]],.011,0xb08b64,bleached,6,9)
 }
 function dispenser(q,x,y,z,dye,index){
   profile(q,x,y,z,[[0,.046],[.012,.055,dye],[.158,.055,dye],[.181,.043,dye],[.19,.025,dye],[.218,.025,copper,brushed],[.239,.009,iron,brushed]],12);
   q.panel(x,y+.242,z-.029,.021,.015,.076,iron,brushed);
   q.pole([x,y+.242,z-.06],[x,y+.226,z-.071],.009,iron,brushed,7);
   q.disc(x,y+.098,z,.0559,.079,index===1?0xddd6bc:0xece7dc,lime,12);
   for(let j=0;j<=index;j++)q.panel(x+(j-index*.5)*.014,y+.102,z-.056,.006,.042,.004,iron,brushed);
   q.panel(x,y+.069,z-.056,.044,.004,.004,iron,brushed)
 }
 // Fabric is full depth at the rolled edge. Track and end channels
 // overlap the side partitions, even with the curtains fully extended.
 const curtains=[];
 function wetPrivacy(q,u,j){
   const l=u-.832,r=l+2.322,z=56.989;
   q.panel(l+1.161,H+2.43,z,2.338,.113,.122,iron,brushed);
   q.panel(l+1.161,H+2.391,z-.064,2.27,.019,.012,milk,glow);
   q.panel(r-.098,H+1.241,z,.105,2.377,.131,0x637b7c,brushed);
   wall(r-.308,z,.569,.113,H+.04,H+2.39,0,'curtainReturn');
   const panel=group('冲洗帘 '+(j+1),gate.shell,r-.072,H,z);
   const p=(t,y)=>[-2.208*t,y+.008*sin(38*t),.032*cos(t*TAU*15)+.019*sin(y*2.2+.32*t)];
   if(!j){
     const c=model(panel,false),hems=[.059,.139,.156,.206,.221,.327,1.25,2.164,2.226,2.339];
     for(let i=0;i<75;i++){
       for(let k=1;k<hems.length;k++){
         const a=i/75,b=(i+1)/75,h=hems[k-1],v=hems[k];
         c.face(p(a,h),p(a,v),p(b,v),p(b,h),k===2||k===4?0x467573:k===8?0xb4d4cc:k===1?0x829e98:0xe3eee8,wool)
       }
       if(i%5===0)c.pole(p(i/75,2.334),[-2.208*i/75,2.412,0],.011,copper,brushed,6)
     }
     c.end()
   }else for(const o of curtains[0].children)panel.add(o.clone());
   panel.scale.x=.232;curtains.push(panel);
   // Side rail and hanging bath sheet on the dry side of the divider.
   const x=r-.127;
   q.pipe([[r-.064,H+1.82,57.311],[x-.066,H+1.82,57.311],[x-.066,H+1.82,57.994],[r-.064,H+1.82,57.994]],.019,copper,brushed,6,7);
   const towel=(t,k)=>[x-.077+.024*sin(t*27)+.024*sin(4*k),H+1.849-.786*k+.018*sin(t*7)*k,57.39+t*.47];
   for(let i=0;i<16;i++)for(let [a,b] of [[0,.48],[.48,.858],[.858,.904],[.904,1]]){
     q.face(towel(i/16,a),towel((i+1)/16,a),towel((i+1)/16,b),towel(i/16,b),a===.858?teal:mistWhite,wool)
   }
   for(let d of [0,.5])for(let k=0;k<10;k++){
     const a=TAU*(k+.5*d)/10;
     q.disc(u+(.064+.141*d)*cos(a),H+2.138,58.477+(.064+.141*d)*sin(a),.009,.012,mistWhite,pearl,5)
   }
 }
 function wetRoom(){
   const {m,q}=gate;
   // Fine ceramic back panels, ribbed privacy returns, anti-slip grids
   // and flush slotted drains pitched to the back of each cubicle.
   for(let j=0;j<3;j++){
     const u=88.5775+2.322*j;
     wetPrivacy(q,u,j);
     m.panel(u+.329,H+1.457,58.968,2.212,2.909,.062,j===1?0x7cb7b6:0x9bc4b9,washTile);
     q.panel(u+.323,H+2.956,58.87,2.329,.137,.246,salt,travertine);
     q.panel(u+.323,H+2.875,58.819,2.227,.028,.062,milk,glow);
     q.panel(u+.329,H+.009,57.95,2.158,.016,1.995,0x8d9d96,paver);
     for(let i=-4;i<=4;i++)q.panel(u+.322+.224*i,H+.018,57.935,.012,.003,1.868,stone,plain);
     q.panel(u+.31,H+.022,58.599,1.766,.015,.118,gunmetal,brushed);
     for(let i=-11;i<=11;i++)q.panel(u+.31+i*.076,H+.031,58.599,.047,.009,.113,stone,brushed);
     const a=u-.832;
     q.panel(a,H+2.441,57.977,.148,.047,2.132,gold,brushed);
     q.panel(a,H+1.221,56.922,.133,2.448,.069,bronze,brushed);
     band(m,[a,56.933],[a,58.982],H+2.45,H+2.958,0xadc9c7,lens);
     for(let i=0;i<6;i++)q.panel(a+.068,H+1.292,57.106+i*.293,.027,2.273,.036,ashwood,oak);
     // Side control, lever, hose and removable hand spray.
     q.pole([u,H+1.037,58.958],[u,H+1.037,58.833],.102,bronze,brushed,16);
     q.pole([u,H+1.037,58.833],[u,H+1.037,58.804],.081,gold,brushed,16);
     q.pole([u,H+1.037,58.784],[u+.115,H+1.119,58.784],.012,gunmetal,brushed,8);
     q.pipe([[u-.022,H+.991,58.801],[u-.185,H+.383,58.702],[u-.431,H+.562,58.623],[u-.464,H+1.382,58.726]],.013,stone,brushed,6,15);
     q.pole([u-.46,H+1.352,58.728],[u-.46,H+1.571,58.647],.027,gold,brushed,9);
     q.pole([u-.46,H+1.577,58.657],[u-.46,H+1.536,58.582],.061,bronze,brushed,10);
     q.pole([u-.46,H+1.446,58.936],[u-.46,H+1.446,58.687],.027,bronze,brushed,9);
     grab(u+.819,H+.951,58.934,.305);
     q.panel(u+.861,H+1.297,58.793,.52,.053,.278,ivoryTile,travertine);
     for(let k=0;k<3;k++)dispenser(q,u+.861+(k-1)*.143,H+1.324,58.796,[0x275e5c,0xc58554,0x87b1ae][k],k);
     q.panel(u+.861,H+1.357,58.663,.542,.011,.019,copper,brushed);
     for(let k of [-1,1])q.panel(u+.861+k*.26,H+1.333,58.787,.018,.064,.258,bronze,brushed);
   }
   const a=94.7115;
   m.panel(a,H+1.218,57.967,.124,2.436,2.079,0xcce0d9,pearl);
   wall(a,57.967,.128,2.088,H,H+2.45);
   // Dry-side seat with slats and double pegs, clear of the shower doors.
   for(let i=0;i<5;i++)q.panel(93.306,H+.446,51.168+i*.094,2.161,.088,.082,timber,oak);
   for(let i of [-1,1])m.panel(93.306+i*.818,H+.208,51.359,.071,.413,.407,bronze,brushed);
   wall(93.306,51.357,2.169,.511,H,H+.51);
   for(let i=0;i<4;i++){
     const x=92.58+i*.48;
     q.pipe([[x,H+1.549,50.974],[x,H+1.529,51.097],[x,H+1.563,51.135],[x,H+1.636,51.139]],.017,gold,brushed,7,5)
   }
   for(let k=0;k<2;k++)rolled(q,92.603+k*.218,H+.492,51.366,k?teal:stone);
   lampAt(91,H+2.802,58.746)
 }
 const ashwood=0xd2b899,ivoryTile=0xf7f2e7;
 function rolled(q,x,y,z,c=salt){
   q.pole([x,y+.096,z-.175],[x,y+.096,z+.175],.096,c,wool,11);
   for(let s of [-1,1]){
     q.pole([x,y+.096,z+s*.114],[x,y+.096,z+s*.135],.098,gold,wool,11)
   }
   q.pipe(Array.from({length:20},(_,i)=>{
      const a=.654*i,r=.087-i*.0039;
      return [x+r*cos(a),y+.096+r*sin(a),z+.177]
   }),.005,0xa59477,wool,4,18)
 }
 // One soft belted cotton robe and a striped beach wrap are cut from
 // separate front/back panels, with folded collars and real sleeve ends.
 function robe(q,x,y,z){
   const p=(t,h,b=1)=>{
     const ease=.184+.052*h+.058*cos(5.6*h),u=t*ease;
     return [x+u+sin(3*h)*.019,y-h+.061*(1-abs(t))*(1-h)+.012*sin(7*t)*h,
       z+b*(.092+.024*sin(t*15+2*h)+.018*cos(t*8)+.027*h)]
   };
   for(let side of [-1,1])for(let j=0;j<10;j++){
     const a=j/10,b=a+.1;
     for(let i=-8;i<8;i++){
       const u=i/8,v=u+.125;
       q.face(p(u,a,side),p(v,a,side),p(v,b,side),p(u,b,side),j===8?0xf1e2c5:mistWhite,wool)
     }
     q.face(p(side,a),p(side,a,-1),p(side,b,-1),p(side,b),0xe4d9c1,wool);
     // Loose cuffs follow the hanger's shoulder angle.
     const sleeve=(u,t)=>[x+side*(.167+.148*t+.092*cos(TAU*u)),y+.036-.468*t+.037*cos(u*TAU),z+.079*sin(TAU*u)];
     for(let k=0;k<9;k++){
       const t=k/9,v=t+1/9;
       q.face(sleeve(a,t),sleeve(b,t),sleeve(b,v),sleeve(a,v),k===7?teal:0xe9dfc9,wool)
     }
   }
   for(let i=-8;i<8;i++){
      const a=i/8,b=a+.125;
      q.face(p(a,0),p(a,0,-1),p(b,0,-1),p(b,0),mistWhite,wool);
      q.face(p(a,1),p(a,1,-1),p(b,1,-1),p(b,1),almond,wool)
   }
   for(let k of [-1,1]){
     q.pipe([[x+.129*k,y+.057,z],[x+.119*k,y+.031,z+.126],[x+.071*k,y-.171,z+.162],[x-.036*k,y-.367,z+.144]],.028,ivoryTile,wool,7,10);
     q.pipe([[x,y-.357,z+.139],[x+.053*k,y-.401,z+.174],[x+.069*k,y-.613+.047*k,z+.161]],.017,almond,wool,6,7)
   }
   q.pipe([[x-.175,y-.357,z+.051],[x-.113,y-.363,z+.144],[x,y-.359,z+.158],[x+.141,y-.376,z+.127],[x+.186,y-.374,z+.044]],.032,mistWhite,wool,7,11)
 }
 function dressingLining(x){
   const {m}=gate,q=joinery;
   // Coved dry room. No side furniture projects into the turn circle.
   m.panel(x,H+1.435,51.005,2.396,2.864,.051,0xead5b6,bleached);
   for(let i=0;i<14;i++)q.panel(x+(i-6.5)*.169,H+1.413,51.038,.012,2.818,.018,0xad9678,bleached);
   for(const k of [-1,1]){
     const u=x+k*1.168;
     m.panel(u,H+1.498,52.539,.056,2.747,3.007,k>0?0xb9cebf:0xf9f1df,lime);
     q.panel(u-k*.034,H+1.165,52.534,.026,.026,2.979,copper,brushed);
     q.panel(u,H+.078,52.549,.085,.155,3.018,almond,bleached);
     q.panel(u,H+2.767,52.539,.101,.187,3.009,almond,bleached);
     q.panel(u-k*.036,H+2.676,52.554,.06,.019,2.971,0xffedcb,glow);
     for(let j=0;j<20;j++)q.panel(u-k*.026,H+.66,51.165+j*.144,.01,1,.122,0xe2cdb0,bleached);
     m.panel(u,H+1.43,54.095,.117,2.861,.138,0xf2e2c5,bleached);
     for(let v of [51.852,52.47,53.088]){
       q.pole([u,H+1.583,v],[u-k*.114,H+1.583,v],.02,copper,brushed,7);
       q.disc(u-k*.109,H+1.598,v,.021,.063,iron,brushed,8)
     }
   }
   for(let j=0;j<12;j++)q.panel(x+(j-5.5)*.188,H+2.852,52.529,.171,.056,2.977,0xf6e6cd,bleached);
   m.panel(x,H+.006,52.784,2.312,.011,2.509,0xb9936d,bleached);
   for(let j=0;j<18;j++)q.panel(x,H+.016,51.655+.133*j,2.287,.018,.124,0xf3dfc0,bleached);
   q.panel(x,H+.031,52.657,1.286,.014,1.45,0xc5d6cb,wool);
   for(const side of [-1,1])for(let j=0;j<3;j++)
      q.panel(x,H+.039,52.657+side*(.557+.038*j),1.28,.003,j===1?.021:.009,0x437977,wool);
   m.panel(x,H+2.106,51.229,2.269,.074,.423,0xecdbbd,bleached);
   q.panel(x,H+2.061,51.383,2.183,.018,.044,milk,glow);
   linens(q,x-.704,H+2.143,51.229,3);linens(q,x-.237,H+2.143,51.229,2);
   bin(q,x+.383,H+2.143,51.245,.488,.296);
   rolled(q,x+.864,H+2.143,51.246,0x91bcb1);
   q.panel(x,H+.529,51.333,1.231,.091,.514,0xb8cac0,wool,.038);
   q.panel(x,H+.529,51.59,1.163,.012,.008,ivoryTile,wool);
   for(let u of [x-.572,x+.55]){
      q.panel(u,H+.247,51.608,1.087,.301,.041,0xe4c69b,bleached);
      q.panel(u,H+.323,51.641,.219,.023,.047,copper,brushed)
   }
   robe(q,x-.476,H+1.56,51.269);
   // Deep fold over the free hanging rail.
   const tp=(u,v)=>[x+.449+u*.378,H+1.542-v*.656+.007*cos(7*u),51.276+.019*cos(u*21+.73*v)];
   for(let i=0;i<18;i++)for(let [a,b] of [[0,.394],[.394,.776],[.776,.818],[.818,.891],[.891,.914],[.914,1]])
     q.face(tp(i/18,a),tp((i+1)/18,a),tp((i+1)/18,b),tp(i/18,b),a===.776||a===.891?mistWhite:0x609993,wool);
   lampAt(x,H+2.37,51.596,.279)
 }
 function changing(){
   const {m,q}=gate;
   const x=112.123,a=110.858,b=113.366,z=54.068;
   m.panel(a,H+1.466,52.516,.116,2.932,3.101,0xcfdad2,lime);
   wall(a,52.516,.124,3.111,H,H+2.957);
   dressingLining(x);
   m.panel(x,H+2.946,52.519,2.618,.126,3.229,ivoryTile,lime);
   wall(x,52.519,2.618,3.229,H+2.882,H+3.013,0,'roof');
   m.panel(x,H+2.739,z,2.578,.29,.195,timber,oak);
   smallSign(x,H+2.739,z+.111,1.179,0,'更衣间','FITTING  ROOM');
   q.panel(x,H+2.839,51.334,2.214,.074,.087,milk,glow);
   q.panel(x,H+2.832,53.632,2.236,.072,.078,milk,glow);
   q.panel(x,H+.046,51.316,2.233,.092,.551,deep,brushed);
   m.panel(x,H+.246,51.316,2.296,.344,.565,ashwood,oak);
   for(let i=0;i<5;i++)q.panel(x,H+.446,51.088+i*.114,2.315,.067,.106,salt,oak);
   wall(x,51.315,2.311,.584,H,H+.49);
   q.pole([a+.164,H+1.849,51.253],[b-.202,H+1.849,51.253],.019,bronze,brushed,9);
   for(let side of [-1,1]){
     let u=x+side*1.041;
     q.pole([u,H+1.849,50.963],[u,H+1.849,51.253],.023,bronze,brushed,8);
     rolled(q,u-side*.146,H+.48,51.285,side<0?teal:salt)
   }
   for(let i=-1;i<=1;i++){
     const u=x+[-.476,.058,.641][i+1];
     q.pipe([[u,H+1.649,51.248],[u,H+1.747,51.248],[u+.051,H+1.821,51.248],[u,H+1.891,51.248],[u-.042,H+1.864,51.248]],.008,bronze,brushed,5,9);
     const p=[u-.193,H+1.532,51.263],r=[u+.193,H+1.532,51.263],t=[u,H+1.654,51.243];
     q.pole(p,r,.011,ashwood,oak,6);q.pole(p,t,.018,timber,oak,7);q.pole(t,r,.018,timber,oak,7)
   }
   // The same curtain is gathered at the jamb or pulled across for
   // Outfit9. Release the temporary block on every session exit path.
   q.pole([a,H+2.503,z],[b,H+2.503,z],.019,bronze,brushed,8);
   const drape=group('海盐亚麻 · 更衣帘',gate.shell),cloth=model(drape,false);
   drape.position.set(b,H,z);
   const hem=(f,h)=>[-2.482*f,h+.015*sin(TAU*14*f),.044*cos(TAU*14*f)+.022*sin(h*1.7)];
   for(let i=0;i<70;i++){
     const u=i/70,v=u+1/70,heights=[.069,.217,.27,.326,.353,1.371,2.411];
     for(let j=1;j<heights.length;j++){
        const l=heights[j-1],t=heights[j];
        cloth.face(hem(u,l),hem(v,l),hem(v,t),hem(u,t),j===2||j===4?teal:0xeee8db,wool)
     }
     if(i%5===0){
       const f=(i+.5)/70;
       cloth.pole(hem(f,2.406),[-f*2.482,2.51,0],.012,gold,brushed,5)
     }
   }
   cloth.end();drape.scale.x=.135;
   guestUse(x,52.758,1.304,'更衣间 · 试穿海岛衣物',()=>{
     if(Trips.active)return;
     const remove=liveBlock(x,z,2.493,.136,0,H,H+2.51,'waterFitting103');
     let cleaned=false;
     const release=()=>{if(cleaned)return;cleaned=true;remove();drape.scale.x=.135};
     try{
        drape.scale.x=1;
        const toRail=style=>{
          if(!style){Life9.open('bag');return}
          // Never fall back to a different garment when the requested
          // hanger is beyond the catalogue's physical purchase range.
          const counter=Shopfront10.tables.get('aquaShirts103');
          const item=Shopfront10.materialize(counter).find(q=>q.key===style);
          if(!item||hypot(item.x-P.x,item.z-P.z)>7.25){
            toast('试穿结束 · 同款衣物在门外的棉麻柜台。');return
          }
          if(!Shopfront10.browse(counter.id,style))Life9.open('bag')
        };
        if(!Outfit9.fitting('breeze',toRail)){release();return}
        const session=Trips.active,free=session.free;
        session.free=(...args)=>{release();free?.(...args)}
     }catch(err){release();throw err}
   },()=>P.x>a+.306&&P.x<b-.274&&P.z>51.89&&P.z<z-.404);
   // Number plates share one atlas, with a narrow latch and wrist key.
   const tex=R8.signTexture(1024,256,g=>{
     g.fillStyle='#f4efe3';g.font='bold 53px sans-serif';g.textAlign='center';
     for(let i=0;i<12;i++)g.fillText(String(i+1).padStart(2,'0'),(i%6+.5)*1024/6,i<6?84:213)
   },'潮汐寄存柜编号');
   for(let j=0;j<6;j++)for(let k=0;k<2;k++){
     const x=109.352+(j-2.5)*1.161,y=H+.638+k*1.21;
     q.panel(x+.334,y+.06,58.048,.318,.141,.036,deep,brushed);
     q.panel(x-.393,y,57.993,.117,.298,.027,bronze,brushed);
     q.pole([x-.393,y+.063,57.961],[x-.393,y+.063,57.976],.017,milk,glow,8);
     q.panel(x-.393,y-.056,57.975,.067,.017,.009,gunmetal,plain)
   }
   // Place the twelve glyphs in one indexed mesh on the individual doors.
   const pos=[],uv=[],ix=[];
   for(let i=0;i<12;i++){
     const x=(i%6-2.5)*1.161,y=i<6?.605:-.605,z=0;
     const u=(i%6)/6,v=i<6?.5:0,b=i*4;
     pos.push(x-.154,y-.062,z,x+.154,y-.062,z,x+.154,y+.062,z,x-.154,y+.062,z);
     uv.push(u,v,u+1/6,v,u+1/6,v+.5,u,v+.5);ix.push(b,b+1,b+2,b,b+2,b+3)
   }
   const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
   R8.signCache.bind(mat);
   const card=R8.draw(gate.fine,g,mat,'行李寄存 · 01–12',false);
   card.position.set(109.686,H+1.303,58.026);card.rotation.y=PI;card.onBeforeRender=R8.signCache.read;
   m.panel(109.352,H+2.511,58.49,7.095,.094,1.055,salt,travertine);
   q.panel(109.352,H+2.449,57.974,6.974,.035,.055,milk,glow);
   lampAt(x,H+2.791,52.649)
 }
 function hostJoinery(x,z){
   // The host stands between the case and desk. This cabinet faces +X.
   const {m}=gate,q=joinery,u=95.04,v=52.201;
   m.panel(u-.128,H+1.432,v,.171,2.865,2.46,0x53777b,pearl);
   for(let side of [-1,1])m.panel(u+.079,H+1.432,v+1.207*side,.467,2.865,.055,almond,bleached);
   for(let step of [.063,.871,1.365,1.89,2.392,2.826]){
     m.panel(u+.079,H+step,v,.459,.056,2.386,almond,bleached);
     if(step>1.1)q.panel(u+.244,H+step-.039,v,.044,.021,2.293,0xffedd4,glow)
   }
   for(let j=0;j<4;j++){
     const b=v+(j-1.5)*.588;
     m.panel(u+.059,H+.463,b,.436,.758,.574,j%2?0xdcc192:0xe4ccaa,bleached);
     q.panel(u+.285,H+.708,b,.032,.023,.172,iron,brushed)
   }
   for(let j=0;j<3;j++){
     const y=H+[.9,1.394,1.919][j];
     for(let k=0;k<4;k++){
       const b=v+(k-1.5)*.553;
       if((k+2*j)%4===0)bin(q,u+.098,y,b,.334,.386);
       else if(k===3||j===1)linens(q,u+.085,y,b,2+(k+j)%3);
       else for(let i of [-1,0,1]){
          q.pole([u-.068,y+.091,b+.173*i],[u+.248,y+.091,b+.173*i],.084,i===0?0x729e9a:mistWhite,wool,11);
          q.pole([u+.162,y+.091,b+.173*i],[u+.182,y+.091,b+.173*i],.086,almond,wool,11)
       }
     }
   }
   // Soft-sided linen collection bins occupy the top shelf.
   for(let i of [-1,1])bin(q,u+.083,H+2.42,v+i*.723,.352,.415);
   wall(u+.059,v,.489,2.452,H,H+2.854);
   // A bound register, page corners, brass clip and a capped pen on the
   // working side. No floating noticeboard or dummy terminal.
   const y=H+1.023;
   q.panel(x-.12,y+.015,z+.777,.467,.03,.599,iron,lime);
   q.panel(x-.12,y+.038,z+.777,.438,.019,.569,0xf9f0d9,plain);
   q.panel(x+.074,y+.057,z+.777,.058,.021,.154,copper,brushed);
   for(let i=0;i<9;i++)q.panel(x-.139+.034*i,y+.049,z+.778,.003,.002,.443,0x8b9e9c,plain);
   q.pole([x-.016,y+.057,z+.512],[x-.156,y+.057,z+.557],.009,iron,brushed,8);
   q.pole([x-.133,y+.057,z+.548],[x-.18,y+.057,z+.565],.011,gold,brushed,8);
   // A rigid rescue float, distinct from the circular throwable on
   // the boathouse wall. Moulded grips and a coiled leash sit in a rack.
   const buoy=(t,a)=>{
     const taper=Math.sqrt(max(.0006,1-t*t))*(1+.2*t);
     return [u+.074+.103*taper*cos(a),H+2.552+.094*taper*sin(a),v+.414*t]
   };
   for(let i=-7;i<7;i++)for(let j=0;j<12;j++){
     const a=j*TAU/12,b=a+TAU/12,t=i/7,r=(i+1)/7;
     q.face(buoy(t,a),buoy(t,b),buoy(r,b),buoy(r,a),i===-4||i===3?mistWhite:0xe46d42,pearl)
   }
   for(let side of [-1,1]){
     const z=v+side*.208;
     q.pipe([[u+.07,H+2.636,z-.09],[u+.07,H+2.709,z-.06],[u+.07,H+2.716,z+.058],[u+.07,H+2.631,z+.081]],.017,0xdf693d,pearl,6,9);
     q.panel(u+.068,H+2.446,z,.213,.049,.049,iron,brushed)
   }
   q.pipe([[u+.074,H+2.55,v+.414],[u+.161,H+2.496,v+.452],[u+.24,H+2.542,v+.39],[u+.254,H+2.511,v+.243]],.008,0xc7b597,wool,5,9);
   // A hand-held radio on its charging shoe.
   q.panel(x-.262,y+.029,z+.303,.148,.059,.151,iron,brushed);
   q.panel(x-.269,y+.132,z+.296,.061,.176,.097,0x273d41,plain,.011);
   q.pole([x-.269,y+.206,z+.27],[x-.269,y+.399,z+.27],.009,iron,brushed,7);
   q.disc(x-.263,y+.229,z+.326,.016,.026,bronze,brushed,9);
   for(let i=0;i<5;i++)q.panel(x-.236,y+.089+i*.014,z+.296,.007,.006,.076,0x92a6a4,brushed);
   q.panel(x-.236,y+.169,z+.293,.008,.032,.069,teal,pearl);
   // Keep towel corners behind the retainer.
   q.panel(x,y+.016,z-.835,.709,.032,.522,0x9f7b57,bleached);
   for(let k of [-1,1])q.panel(x,y+.049,z-.835+k*.25,.716,.068,.021,almond,bleached);
   linens(q,x+.096,y+.032,z-.835,3);rolled(q,x-.21,y+.032,z-.834,0x9bc0b8);
   lampAt(u+.456,H+2.342,v,.361)
 }
 function bottleStation(x,z){
   const {m}=gate,q=joinery,y=H+.906;
   for(const k of [-1,1]){
      q.panel(x+k*.471,H+.412,z+.407,.848,.756,.033,0x93a69d,pearl);
      q.panel(x+k*.44,H+.684,z+.446,.289,.025,.061,bronze,brushed)
   }
   q.panel(x,H+.042,z+.389,1.75,.079,.041,iron,brushed);
   m.panel(x,H+1.401,51.004,1.912,.891,.048,0xd8dfd0,pearl);
   q.panel(x,H+1.81,51.074,1.997,.052,.217,almond,bleached);
   q.panel(x,H+1.775,51.117,1.808,.022,.044,0xfff4d6,glow);
   // Stacked refill tumblers have a hollow rim, contrasting interior
   // and a metal drip tray. The opposite end holds an insulated flask.
   q.panel(x-.628,y+.015,z+.026,.36,.029,.523,copper,brushed);
   for(let i=0;i<2;i++)for(let j=0;j<4-i;j++){
      profile(q,x-.613,y+.031+.027*j,z-.103+i*.226,[[0,.044],[.109,.063,0xe1dfd3,lime],[.118,.063,teal,pearl],[.118,.059,salt,lime],[.044,.05,0xb8c5b6,lime],[.04,0,0x718f88,plain]],11)
   }
   const u=x+.641,t=z-.073;
   profile(q,u,y,t,[[0,.064],[.024,.076,iron,brushed],[.238,.074,0x719999,pearl],[.269,.057,stone,brushed],[.296,.049,copper,brushed],[.326,.049,iron,brushed],[.328,0,iron,brushed]],17);
   q.pipe([[u-.04,y+.324,t],[u-.038,y+.368,t],[u+.044,y+.368,t],[u+.049,y+.314,t]],.008,copper,brushed,5,9);
   q.disc(x,y+.028,z-.316,.065,.049,copper,brushed,14);
   q.disc(x,y+.087,z-.316,.036,.072,0x617273,brushed,12)
 }
 function lockerTrim(){
   const {m}=gate,q=joinery;
   m.panel(109.352,H+.026,58.491,7.118,.074,.704,iron,brushed);
   for(const side of [-1,1]){
     m.panel(109.352+side*3.517,H+1.25,58.482,.091,2.493,.994,almond,bleached);
     m.panel(109.352+side*3.54,H+2.95,58.714,.068,.795,.567,0xd6c3a4,bleached)
   }
   q.panel(109.352,H+3.34,58.649,7.157,.071,.629,almond,bleached);
   for(let i=0;i<23;i++)q.panel(109.352+(i-11)*.296,H+2.946,58.934,.046,.748,.088,0xd2b088,bleached);
   for(let i=0;i<6;i++){
     const u=109.352+(i-2.5)*1.161;
     for(let j of [0,1]){
        const y=H+.638+1.21*j;
        q.pipe([[u-.255,y-.02,58.086],[u-.254,y-.021,58.002],[u-.233,y-.111,57.997],[u-.252,y-.192,58.01],[u-.255,y-.201,58.085]],.015,copper,brushed,6,8);
        for(let k=0;k<2;k++)q.panel(u+.487,y-.282+k*.562,58.07,.024,.093,.026,copper,brushed);
        q.panel(u,y-.578,58.069,1.071,.019,.021,iron,brushed)
     }
     q.panel(u,H+2.612,58.815,.958,.074,.339,almond,bleached)
   }
   for(let [i,h] of [[-3,3],[-2,4],[-1,3],[1,2],[2,3]]){
     const u=109.352+i*.871;
     if(i===-1||i===2)bin(q,u,H+2.561,58.375,.561,.367);
     else linens(q,u,H+2.561,58.36,h,true)
   }
   // Warm timber flooring belongs only to the dry locker zone.
   for(let j=0;j<13;j++)q.panel(109.352,H+.008,55.868+j*.174,7.792,.015,.169,j%3?0xdbc9ab:0xccb693,bleached)
 }
 function prepDesk(){
   const {m,q}=gate;
   const x=97.031,z=52.634;
   // Chamfered wet-shoe plinth and a rounded stone counter. The long
   // side faces the central walk, directly under the first roof spring.
   m.panel(x,H+.462,z,.782,.924,2.487,teal,ipe);
   m.panel(x,H+.967,z,.992,.111,2.614,ivoryTile,travertine,.049);
   wall(x,z,1,2.631,H,H+1.033);
   for(let i=0;i<26;i++)q.panel(x+.414,H+.487,z+(i-12.5)*.09,.054,.814,.049,timber,oak);
   q.panel(x+.441,H+.892,z,.061,.026,2.472,milk,glow);
   q.panel(x+.401,H+.061,z,.104,.1,2.488,bronze,brushed);
   smallSign(x+.468,H+.528,z,1.418,PI/2,'水庭接待','AQUA   /   WELCOME');
   hostJoinery(x,z);lockerTrim();
   q.panel(x+.017,H+1.028,z-.119,.403,.011,.58,bronze,brushed);
   const chart=R8.signTexture(512,352,g=>{
     g.fillStyle='#f3edda';g.fillRect(0,0,512,352);
     g.fillStyle='#1b5058';g.font='bold 39px sans-serif';g.fillText('潮汐水庭',24,50);
     g.fillStyle='#a5c8c6';g.fillRect(26,78,460,249);
     g.strokeStyle='#f6f2e1';g.lineWidth=13;
     g.beginPath();g.moveTo(211,78);g.lineTo(211,256);g.lineTo(104,256);g.lineTo(301,256);g.lineTo(301,143);g.lineTo(211,143);g.stroke();
     for(let i=0;i<7;i++){g.fillStyle='#52868a';g.fillRect(43+i*21,98,3,116)}
     g.fillStyle='#25626a';g.font='bold 24px sans-serif';
     g.fillText('海泳',76,239);g.fillText('飞索',46,288);g.fillText('驻波池',344,182);g.fillText('漂流',284,298)
   },'水庭平面');
   R8.printOn(gate.fine,chart,x+.017,H+1.035,z-.119,.549,.377,PI/2,true,-PI/2);
   guestUse(98.164,z,1.343,'水庭接待 · 设施指引',()=>Trips.pick('潮汐水庭','廊下西侧冲洗和补水，东侧寄存和更衣。海泳区就在栈桥右边。',[
     ['逐浪台','沿栈桥左转到驻波池。',()=>navigateTo('splashFlow10'),true],
     ['飞索','过海泳区后上观海梯。',()=>navigateTo('splashZip10')],
     ['回潮漂流','水弦廊旁有浮圈下水台。',()=>navigateTo('splashDrift10')]
   ]),()=>P.x>x+.53&&P.z<54.07);
   // A low perch for small feet beside the adult seat. No furniture on
   // the through route from the beach to the pier or between changing bays.
   const bx=102.947;
   for(let k of [-1,1]){
     const v=52.527+k*.603,y=H+(k<0?.333:.465);
     m.panel(bx,H+.137,v,.515,.272,1.119,timber,oak);
     q.panel(bx,(y+H+.245)/2,v,.654,y-H-.245,1.161,k<0?0xc99a78:teal,wool,.035);
     q.panel(bx+.298,y+.243,v,.101,.594,1.147,stone,wool,.043);
     wall(bx,v,.688,1.176,H,y+.53);
     guestUse(bx-.799,v,.779,k<0?'亲子等候 · 矮凳':'亲子等候 · 靠座',()=>sit(bx,y,v,-PI/2,'亲子等候'),()=>P.x<bx-.354)
   }
   for(let j=0;j<11;j++)m.panel(bx+.446,H+1.284,51.38+j*.234,.068,2.564,.051,ashwood,oak,0,[0,.483,0]);
   wall(bx+.446,52.543,.109,2.488,H,H+2.58);
   m.panel(bx+.428,H+2.611,52.54,.165,.091,2.59,bronze,brushed);
   q.panel(bx+.324,H+2.552,52.54,.061,.032,2.481,milk,glow);
   // The products have full models and a catalogue-backed checkout.
   const sx=106.631,sz=51.672;
   m.panel(sx,H+.454,sz,2.19,.902,.813,teal,ipe);
   for(let i=0;i<3;i++){
     const u=sx+(i-1)*.71;
     q.panel(u,H+.457,sz+.417,.689,.744,.031,0xdec6a1,bleached);
     q.panel(u,H+.681,sz+.447,.214,.017,.04,iron,brushed);
     for(let j=0;j<10;j++)q.panel(u+(j-4.5)*.059,H+.365,sz+.435,.014,.462,.008,0xba996e,bleached)
   }
   for(let side of [-1,1])q.panel(sx+side*1.076,H+1.736,sz+.133,.048,1.563,.054,gold,brushed);
   m.panel(sx,H+.933,sz,2.221,.071,.967,ivoryTile,travertine);
   wall(sx,sz,2.228,.969,H,H+.974);
   smallSign(sx,H+2.818,51.085,1.916,0,'棉麻与护理','COTTON   /   CARE');
   // Three real fitting options on their own shelf. Native preview returns
   // to this rail, using the same stock as the rest of the island.
   const railZ=51.459;
   m.panel(sx,H+1.612,railZ,2.232,.088,.692,ashwood,oak);
   q.panel(sx,H+1.557,railZ+.276,2.171,.028,.068,milk,glow);
   for(let k of [-1,1])m.panel(sx+1.089*k,H+1.732,railZ,.052,1.558,.647,teal,ipe);
   m.panel(sx,H+2.516,railZ,2.233,.082,.692,ashwood,oak);
   q.panel(sx,H+2.461,railZ+.276,2.171,.028,.068,milk,glow);
   Shopfront10.register({id:'aquaShirts103',name:'水庭 · 海风衣橱',x:sx,y:H,z:railZ,a:0,
     goods:['breeze','orchid','grove'].map((key,i)=>({key,x:(i-1)*.689,y:1.656,z:.043,scale:.623,tagZ:.405,pack:false,head:2.471}))});
   const id='aquaAfterSwim103',items=['soap','towel','sunscreen'];
   Shopfront10.register({id,name:'水庭 · 泳后护理',x:sx,y:H,z:sz,a:0,
     goods:items.map((key,i)=>({key,x:(i-1)*.677,y:.969,z:.006,scale:.929,tagZ:.365,pack:false}))});
   guestUse(sx,52.959,1.367,()=>P.pitch>0?'海风衣橱 · 选购':'泳后护理 · 选购',()=>{
      const upper=P.pitch>0;
      return Shopfront10.browse(upper?'aquaShirts103':id,clamp(Math.round((P.x-sx)/.677)+1,0,2))
   },
     ()=>P.z>52.202&&P.z<53.986&&abs(P.x-sx)<1.229);
   // Drinking-water spout with a recessed, slotted bottle catch.
   const dx=87.933,dz=51.68;
   bottleStation(dx,dz);
   m.panel(dx,H+.417,dz,1.833,.838,.805,teal,ipe);
   m.panel(dx,H+.864,dz,1.897,.083,.877,salt,travertine,.041);
   wall(dx,dz,1.901,.885,H,H+1.516);
   q.panel(dx,H+.909,dz,.693,.019,.407,deep,brushed);
   for(let j=0;j<11;j++)q.panel(dx+(j-5)*.061,H+.925,dz,.035,.015,.395,stone,brushed);
   q.pipe([[dx,H+.906,dz-.316],[dx,H+1.41,dz-.316],[dx,H+1.479,dz-.265],[dx,H+1.477,dz+.038],[dx,H+1.416,dz+.063]],.03,bronze,brushed,9,16);
   q.disc(dx,H+1.395,dz+.063,.042,.063,gold,brushed,11);
   q.disc(dx+.42,H+.926,dz+.233,.061,.047,deep,brushed,12);
   q.disc(dx+.42,H+.952,dz+.233,.042,.017,milk,glow,10);
   smallSign(dx,H+2.102,51.086,1.517,0,'饮水补给','DRINKING  WATER');
   const jet=group('饮水台 · 水柱',gate.shell),water=model(jet,false);
   jet.position.set(dx,H+.927,dz+.063);
   water.disc(0,.226,0,.012,.452,0xb7e6ec,pearl,7);
   water.disc(0,.226,0,.019,.452,0x83baca,lens,9);water.end();jet.visible=false;
   let remaining=0;
   game.tick((t,dt)=>{
     if(remaining<=0)return;
     remaining=max(0,remaining-dt);
     jet.visible=remaining>0;
     jet.scale.x=jet.scale.z=.88+.127*sin(19*t);
     jet.scale.y=min(1,remaining*7)
   });
   guestUse(dx,52.912,1.238,'饮水台 · 免费补水',async()=>{
      if(await Life9.service('refill'))remaining=2.717
   },()=>P.z>52.147&&P.z<54.015&&P.x<89.187);
   for(let k of [-1,1]){
     const u=100+2.957*k;
     q.pole([u,H+2.803,z],[u,H+4.648,z],.013,bronze,brushed,6);
     q.disc(u,H+2.786,z,.206,.107,bronze,brushed,16);
     q.disc(u,H+2.724,z,.175,.025,milk,glow,16);
     lampAt(u,H+2.702,z)
   }
 }

 const gate=area('潮汐水庭 · 海滩更衣及接待',100,56,21,58);
 const joinery=model(R8.visibility(group('更衣与接待 · 细作',gate.fine),100,H+1.3,54.6,33),false);
 function entrance(){
   const {m,q}=gate;
   plate(m,100,55,30.28,18.37,3.081,H,.343);
   for(let s of [-1,1]){
    let x=100+9.352*s;
    // Raised clerestories sit over opaque return walls.
    m.panel(x,H+1.911,59.153,8.407,3.822,.297,s<0?0xdee8de:0xf2e9d7,lime);
    m.panel(x+s*4.106,H+1.797,55.008,.271,3.594,8.53,s<0?0xcee1de:0xf5efe0,lime);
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
     m.panel(x-s*4.068,H+1.828,z,.188,3.66,.784,s<0?0xefe3d3:0xd9e4df,lime);
     wall(x-s*4.068,z,.214,.793,H,H+3.663)
    }
    m.panel(x,H+3.472,50.851,8.456,.844,.247,deep,ipe);
    label(gate,x,H+3.445,50.706,3.32,PI,s<0?'冲洗与补水':'更衣与寄存',s<0?'S H O W E R S':'L O C K E R S');
    for(let j=0;j<6;j++){
     const u=x+(j-2.5)*1.161;
     if(s<0){
       if(j%2===0){
        m.panel(u,H+1.22,57.977,.119,2.44,2.08,0xcce0d9,pearl);
        q.pole([u+.832,H+.621,58.92],[u+.832,H+2.234,58.92],.025,gold,brushed);
        q.pole([u+.832,H+2.234,58.92],[u+.832,H+2.234,58.477],.027,gold,brushed);
        q.disc(u+.832,H+2.192,58.477,.201,.061,gold,brushed,18);
        q.disc(u+.832,H+2.151,58.477,.177,.022,deep,brushed,18);
        wall(u,57.977,.124,2.097,H,H+2.44)
       }
     }else{
       for(let k=0;k<2;k++){
        m.panel(u,H+.648+1.21*k,58.514,1.138,1.197,.88,j%2?0xa6beba:0xe6d3b4,bleached);
        q.panel(u-.393,H+.643+1.21*k,58.031,.079,.279,.067,gold,brushed);
        for(let a=0;a<4;a++)q.panel(u,H+.95+1.21*k+a*.047,58.063,.589,.021,.027,gunmetal)
       }
       wall(u,58.514,1.147,.891,H,H+2.452)
     }
    }
    palmTub(gate,x-s*3.665,H,49.311,.549);
    palmTub(gate,x+s*3.71,H,49.311,.579);
    for(let k of [-1,1]){
      const u=x+1.563*k;
      lounge(gate,u,H,61.792);
      guestUse(u,63.444,1.154,'海泳等候 · 躺椅',()=>sit(u,H+.228,61.594,PI,'海泳等候'),()=>P.z>62.831)
    }
    // The tables serve a pair of loungers. A folded canopy return stays
    // tight to the posts, away from the open side of the sitting area.
    q.disc(x,H+.067,61.893,.237,.134,bronze,brushed,12);
    m.disc(x,H+.295,61.893,.069,.418,teal,ipe,9);
    q.disc(x,H+.526,61.893,.447,.062,salt,travertine,19);
    wall(x,61.893,.779,.779,H,H+.585);
    for(let k of [-1,1])rolled(q,x+.137*k,H+.559,61.893,k===s?salt:teal);
    for(let k of [-1,1]){
      const u=x+2.747*k;
      for(let j=0;j<6;j++)q.panel(u,H+1.356,60.99+j*.313,.064,2.315,.144,ashwood,oak,0,[0,.532*k,0]);
      wall(u,61.751,.141,1.944,H,H+2.526);
      q.panel(u,H+2.526,61.751,.168,.089,2.053,bronze,brushed);
      q.panel(u,H+.186,61.751,.173,.078,2.053,bronze,brushed)
    }
    // The dry face of each core carries one half of a ceramic shoal.
    // Folded belly and tail surfaces cast distinct, shallow shadows.
    for(let i=0;i<26;i++){
       const a=i/25,scale=.167+.162*hash(i,631);
       const X=x+s*(a*5.81-2.884),Y=H+1.726+.414*sin(a*5.69)+.621*(hash(i,11)-.5);
       const tilt=.319*cos(a*5.69);
       const p=(u,v,h=0)=>[X+scale*s*(cos(tilt)*u-sin(tilt)*v),Y+scale*(sin(tilt)*u+cos(tilt)*v),59.335+scale*h];
       const c=i%8===1?gold:i%3===0?0x7ea7a5:0x94bab3;
       for(let k of [-1,1]){
         const paint=k===1?c:ivoryTile;
         q.face(p(.723,0),p(.089,.273*k),p(-.591,.049*k),p(.079,0,.26),paint,pearl);
         q.face(p(-.51,.029*k),p(-.813,.207*k),p(-.738,0,.055),p(-.532,0,.076),c,pearl)
       }
       q.pole(p(.068,0,.12),[X,Y,59.26],.016,bronze,brushed,5)
    }
    q.panel(x,H+2.832,59.436,6.146,.064,.289,teak,oak);
    q.panel(x,H+2.791,59.536,6.016,.022,.066,milk,glow);
    canopy(gate,x,61.807,6.778,3.791,H+.965,s>0?teal:rose)
   }
   // Close the returns of the raised vault with a continuous clerestory.
   // Each pane follows the same parabolic edge as the two adjoining roofs.
   for(let k of [-1,1]){
     const x=100+k*2.956;
     const p=(u,lift)=>[x,H+4.597+.533*u*u+lift,55+5.67*u];
     for(let i=0;i<8;i++){
       const a=i*.25-1,b=a+.25;
       m.face(p(a,0),p(b,0),p(b,1.251),p(a,1.251),0xb3d0d1,lens);
       m.pole(p(a,1.167),p(b,1.167),.065,bronze,brushed,6);
       m.pole(p(a,.098),p(b,.098),.074,bronze,brushed,6);
       q.pole(p(a,.17),p(b,.17),.014,milk,glow,5);
       m.pole(p(a,.073),p(a,1.167),.033,gold,brushed,6);
       wall(x,55+5.67*(a+b)*.5,.105,1.422,p((a+b)*.5,0)[1],p((a+b)*.5,1.263)[1],0,'window')
     }
     m.pole(p(1,.073),p(1,1.167),.033,gold,brushed,6)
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
    label(gate,100,H+4.014,55+s*4.007,4.69,s<0?PI:0,'潮 汐 水 庭','M O O N    B A Y     /     A Q U A');
    const cue=s>0?'←  逐浪台      海泳区  →':'←  冲洗      更衣与寄存  →';
    const back=R8.signTexture(768,164,g=>{
      g.textAlign='center';g.fillStyle='#fff7eb';g.font='500 57px sans-serif';g.fillText(cue,384,83,719);
      g.fillStyle='#d4c4ae';g.font='27px sans-serif';
      g.fillText(s>0?'WAVE  POOL          /          SWIM':'SHOWERS          /          LOCKERS',384,132,710)
    },cue);
    R8.printOn(gate.fine,back,100,H+4.014,55+s*3.959,4.39,.936,s>0?PI:0)
   }
   wetRoom();changing();prepDesk();joinery.end();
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
         // The rail starts at the end of the stone apron. Starting it
         // halfway across the apron would close the two cabana approaches.
         const first=max(z,64.126),end=min(z+2,79.5),len=end-first;
         const a=[u,deck(first)+1.069,first],b=[u,deck(end)+1.069,end];
         m.pole([u,y,first],a,.039,bronze,brushed,7);
         m.pole(a,b,.052,bronze,brushed,8);
         q.face(a,b,[u,b[1]-.971,end],[u,a[1]-.971,first],0x99b6b9,lens);
         wall(u,first+len/2,.098,len+.059,y-.21,y+1.117);
         if(i%8===0){
          q.disc(u,a[1]+.079,first,.093,.174,milk,glow,14);
          q.disc(u,a[1]+.18,first,.141,.047,gold,brushed,10)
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
 let rinseTime=0,wetX=90.8995,closed=-1,unseal=null,pendingWash=false;
 function curtainTo(index){
   if(index===closed)return;
   if(closed>=0){curtains[closed].scale.x=.232;unseal();unseal=null}
   closed=index;
   if(index>=0){
     curtains[index].scale.x=1;
     unseal=liveBlock(88.9065+2.322*index,56.989,2.208,.102,0,H,H+2.37,'wetCurtain103')
   }
 }
 function privacyIndex(){
   if(rinseTime<=0||abs(P.y-H)>.44||P.z<=57.43||P.z>58.958||P.x<wetX-.751||P.x>wetX+1.395)return -1;
   return Math.round((wetX-88.5775)/2.322)
 }
 act(90.78,H,56.684,2.287,'海泉冲洗 · 免费',async()=>{
   await washAt(clamp(Math.round((P.x-88.5775)/2.322),0,2))
 },()=>P.z<58.889&&P.z>51.028);
 async function washAt(i){
   if(pendingWash)return;
   if(closed===i){rinseTime=0;curtainTo(-1);rinse.mesh.visible=false;toast('冲洗已结束');return}
   pendingWash=true;
   try{
     if(await Life9.pay('shower')){
       wetX=88.5775+i*2.322;rinseTime=5.91;curtainTo(privacyIndex());
       toast(closed===i?'帘已合上 · 按 E 或走近出口开帘':'已开启 '+(i+1)+' 号喷头 · 走进隔间自动合帘')
     }
   }finally{pendingWash=false}
 }
 for(let i=0;i<3;i++){
   const x=88.5775+i*2.322;
   guestUse(x,57.924,1.28,()=>closed===i?'冲洗结束 · 打开帘子':'海泉冲洗 · '+(i+1)+' 号',()=>washAt(i),()=>P.z>56.91&&abs(P.x-x)<1.117)
 }
 act(109.352,H,56.589,2.608,'水庭寄存柜',()=>Life9.open('luggage'),()=>P.z<58.72&&P.z>54.614);
 for(let k of [-1,1])guestUse(109.352+2.62*k,57.25,1.61,'水庭寄存柜 · 存取行李',()=>Life9.open('luggage'),()=>P.z>55.706);
 game.tick((t,dt)=>{
   if(!(rinseTime>0))return;
   rinseTime=max(0,rinseTime-dt);curtainTo(privacyIndex());rinse.mesh.visible=rinseTime>0&&hypot(P.x-91,P.z-57)<18;
   if(!rinse.mesh.visible)return;
   for(let j=0;j<201;j++){
    const x=wetX,k=(hash(j,41)+t*1.75)%1,a=j*2.4,r=.167*sqrt(hash(j,95))+.207*k;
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
     for(let k of [-1,0,1]){
       const u=x+k*3.538;
       m.disc(u,YD+.251,105.485,.079,.502,bronze,brushed,9);
       q.disc(u,YD+.504,105.485,.26,.069,salt,travertine,16);
       q.disc(u,YD+.092,105.485,.164,.184,teal,ipe,10);
       wall(u,105.485,.434,.431,YD,YD+.549);
       if(k!==0)rolled(q,u,YD+.539,105.485,k>0?teal:ivoryTile);
       else{
         q.panel(u,YD+.555,105.485,.235,.032,.291,timber,oak);
         q.panel(u,YD+.571,105.485,.227,.014,.284,ivoryTile,plain);
         q.panel(u,YD+.583,105.485,.235,.01,.291,lacquer,wool);
         q.panel(u-.086,YD+.594,105.485,.008,.006,.297,gold,wool)
       }
     }
     // A sheltered end panel filters late light, with a lift-off lower
     // edge and a returned lap. Keep the north side entirely open.
     for(let k of [-1,1]){
       const u=x+k*5.53;
       const sheet=(i,h)=>[u+.026*cos(7.1*i)-k*.059*sin(PI*h),YD+.53+2.568*h,104.742+.116*i];
       for(let j=0;j<12;j++)for(let l=0;l<5;l++)
         q.face(sheet(j,l/5),sheet(j+1,l/5),sheet(j+1,(l+1)/5),sheet(j,(l+1)/5),l===0?teal:0xe8ddbe,wool);
       q.pole(sheet(0,.006),sheet(12,.006),.044,bronze,brushed,7);
       q.pole(sheet(0,.991),sheet(12,.991),.044,bronze,brushed,7);
       wall(u,105.436,.161,1.407,YD+.493,YD+3.133)
     }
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
    m.panel(x,H+3.812,55,8.558,.19,8.623,0xfff9eb,pearl);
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
    for(let z of [64.53,79.079]){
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
 return {root,contains,planView,services,get waterShow(){return show},
   wave:{x:XW,z:ZW,width:WW,length:DW,goals,limits,crest,swell,sheet:tide,wake:foamAt,board},
   zip:{x:XT,start:ZS,end:ZE,aim:aimZ,platform:TALL,landings,lineY,gradient,projected,releaseAfter,carriage},
   drift:{channel,length:route.length,outer,gates,arches:archesAt,tube},lanes,
   visuals:{proxy,actual,streams,drop,crestMist,sprayVeil,wake,coach},zones}
})();
