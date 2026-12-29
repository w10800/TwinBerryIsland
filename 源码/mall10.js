// 双莓岛 · 潮汐商场「潮贝庭」. R160, metres. Load after Resort9, before physics.
// Ground x,z datum 75,-318. Shell, interiors and navigation share the same sections.
const Mall10=(()=>{
 'use strict';
 const {model,group,hash,lerp:L,luminous:light}=R8;
 const X=75,Z=-318,F=1.9,H=5.5,Yf=n=>F+n*H,sides=[-1,1];
 const root=group('潮汐商场 · 潮贝庭',scene,X,F,Z),shell=group('褶幕与回廊',root),skyline=group('远景 · 潮汐',root);
 const pearl=0xefe7d8,cream=0xf9f2e5,sand=0xd9c7ad,reed=0xb99473,clay=0xa66554,
       gold=0xc1a685,bronze=0x8c7765,dark=0x493e37,ink=0x253941,jade=0x316260,sea=0x77989e,
       steel=0xa8a8a1,champ=0xffdfaa,white=0xfff4d9,blush=0xd89986;
 const lod=[],signs=new Map(),escalators=[],tide=[],features=[],landmarks={};
 const stack=['礼宾 · 霓裳与镜头','中庭咖啡 · 海岛好礼','帆桥 · 海上运动','居家 · 花器与茶','云桥 · 素材工坊','岛味 · 甜点廊','天窗花园 · 空中步道','潮纹版画馆','珊瑚织物展','镜头实验室','听潮茶室','望海餐厅','风帆露台'];
 const inside=(x,z,w,d,b,t,kind='fixture',a=0)=>block(X+x,Z+z,w,d,a/rad,F+b,F+t,kind);
 const slab=(x,z,w,d,y,h=.56)=>inside(x,z,w,d,y-h,y,'slab');
 // Clip overhead collision at rounded ends so a glider cannot land on an
 // invisible square corner beyond the balcony. The central rectangle is exact.
 function endCap(cx,cz,w,d,r,y,s,gap=0,h=.56){
   const rows=13;
   for(let j=0;j<rows;j++){
     let z=cz+s*(d/2-r+(j+.5)*r/rows),u=(j+.45)*r/rows;
     let span=w/2-r+Math.sqrt(max(0,r*r-u*u));
     if(gap)for(let k of sides)slab(cx+k*(span+gap)*.5,z,span-gap,r/rows+.001,y,h);
     else slab(cx,z,span*2,r/rows+.001,y,h)
   }
 }
 function wall(a,b,w,y,h,kind='facade'){
   const dx=b[0]-a[0],dz=b[1]-a[1];
   if(hypot(dx,dz)>.001)inside(a[0]+dx/2,a[1]+dz/2,w,hypot(dx,dz)+.016,y,y+h,kind,Math.atan2(dx,dz))
 }
 function action(n,x,z,label,fn,r=2.8,priority=.52,when=null){
   const y=Yf(n);
   const a=R8.action(X+x,y,Z+z,r,label,fn,()=>abs(P.y-y)<1.42&&abs(P.x-X-x)<=r&&(!when||when()),priority);
   features.push(a);return a
 }
 function point(id,title,n,x,z,yaw,pitch,desc){
   const y=Yf(n);
   const dest={id,title,x:X+x,y,z:Z+z,yaw,pitch,desc};
   landmarks[id]=dest;Trips.point(id,title,dest.x,y,dest.z,yaw,pitch,desc,3.45);
   if(Resort9.sites&&!Resort9.sites.some(q=>q.id===id))Resort9.sites.push(dest)
 }
 function move(x,y,z,yaw=PI,pitch=-.06){
   const q=safeSite(x,z,y,false,1.96,state.peer);
   if(!q||abs(q.y-y)>.28){toast('请稍候，出口有人经过。');return false}
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   clearKeys();state.ride=null;state.nav='';place(q.x,q.z,yaw,pitch,q.y);miniTime=-1000;optics.reset();return true
 }
 function visit(id='mall'){
   const d=landmarks[id];return !!d&&move(d.x,d.y,d.z,d.yaw,d.pitch)
 }
 function lift(){
   Trips.pick('潮汐商场 · 观景电梯','开门面朝南。向左去东廊，向右去西廊。返回北侧电梯厅可换层。',stack.map((name,n)=>{
     let same=abs(P.y-Yf(n))<1.4;
     return [(n+1)+'F　'+name,same?'当前楼层':n===12?'露台观海':n===6?'沿天窗两侧漫步':n===1?'咖啡馆在西侧':'前往此层',
       ()=>Lift10.ride({id:'mall',title:'潮汐商场',levels:stack.map((_,j)=>Yf(j)),to:n+1,x:X,z:Z-17.7,yaw:PI,pitch:-.035,depth:1.887,half:1.29,clearance:11.72,slack:1.96}),same]
   }))
 }
 // Shared local diffuse response. Artificial light is grouped along the shop lines,
 // the reveal under each cornice, the dining tables and the annular roof opening.
 function material(base,id,mode=0){
   const m=base.clone(),original=base.onBeforeCompile;
   m.name='潮庭 · '+id;m.userData.islandLight=true;
   m.customProgramCacheKey=()=>'mall10-'+id;
   m.onBeforeCompile=(sh,...rest)=>{
     original.call(m,sh,...rest);sh.uniforms.tideDusk=nightMix;
     sh.vertexShader='varying vec3 tideP;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
       vec4 mallVertex=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         mallVertex=instanceMatrix*mallVertex;
       #endif
       tideP=(modelMatrix*mallVertex).xyz-vec3(75.,1.9,-318.);`);
     sh.fragmentShader='varying vec3 tideP;uniform float tideDusk;\n'+sh.fragmentShader;
     if(mode>=2){
       // Interior glazing reflects the opposing galleries at a grazing
       // angle. Only the weather skin needs the full daylight context.
       sh.uniforms.tideSun=solar9;
       sh.uniforms.tideMid=midnight9;
       sh.fragmentShader='uniform vec3 tideSun; uniform float tideMid;\n'+sh.fragmentShader;
       sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 peM=normalize(vViewPosition);
         vec3 rM=inverseTransformDirection(reflect(-peM,normal),viewMatrix);
         float fM=pow(clamp(1.-abs(dot(peM,normal)),0.,1.),3.);
         float lineM=abs(fract((tideP.y-1.35*rM.y)/5.5)-.815);
         vec3 bounceM=vec3(.27,.39,.42)*(.66+.28*rM.y);
         bounceM=mix(bounceM,vec3(.106,.123,.135),tideDusk);
         bounceM+=vec3(.61,.442,.261)*exp(-88.*lineM)*(.29+tideDusk);
         ${mode===2?`
         outgoingLight=mix(outgoingLight*.69,bounceM,.43+.43*fM);
         diffuseColor.a=clamp(diffuseColor.a*.81+fM*.341,.092,.52);`:`
         vec3 eyeWorldM=cameraPosition-vec3(75.,1.9,-318.);
         vec2 boundsM=abs(eyeWorldM.xz-vec2(0.,1.))-vec2(30.,17.);
         float exteriorM=smoothstep(8.42,10.05,length(max(boundsM,0.)));
         if(tideP.y>33.1&&tideP.z< -6.9){
           float jM=clamp(floor((tideP.y-33.)/5.5),0.,5.);
           vec2 towerM=abs(eyeWorldM.xz-vec2(-2.-jM*1.62,-16.))-vec2(24.3-2.05*jM,2.3);
           exteriorM=smoothstep(5.83,6.98,length(max(towerM,0.)));
         }
         ${mode===4?'exteriorM=smoothstep(33.08,39.18,eyeWorldM.y);':''}
         float reflectM=exteriorM*(1.-.72*tideDusk)*smoothstep(1.85,9.2,length(vViewPosition));
         float sunM=pow(max(.0,dot(rM,tideSun)),146.);
         vec3 skyM=mix(vec3(.043,.095,.106),mix(vec3(.49,.672,.747),vec3(.101,.324,.592),smoothstep(.01,.799,rM.y)),smoothstep(-.06,.12,rM.y));
         skyM+=vec3(1.,.784,.464)*sunM;
         skyM=mix(skyM,skyM*vec3(.971,.622,.527),tideDusk);
         skyM=mix(skyM,vec3(.026,.065,.13),tideMid);
         outgoingLight=mix(outgoingLight*.41,mix(bounceM,skyM,.561+.439*exteriorM),.687+.29*fM);
         diffuseColor.a=clamp(.162+.554*reflectM+.384*fM,.15,.9);`}
         #include <opaque_fragment>`);return
     }
     sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       vec3 pM=tideP;
       vec3 nM=inverseTransformDirection(normal,viewMatrix);
       float hM=mod(pM.y+.025,5.5);
       float uM=abs(pM.x);
       float dM=length((pM.xz-vec2(0.,5.))*vec2(.73,1.));
       float shopM=exp(-.072*abs(uM-29.));
       // Indirect spill on the plaster behind the real recessed trough.
       // Follow the changing aperture and the two cuts to the south.
       float courseM=clamp(floor(pM.y/5.5)+1.,1.,6.);
       bool crownM=courseM>5.5;
       vec2 deltaM=abs(vec2(uM,pM.z-(crownM?7.:5.)))-(crownM?vec2(10.,4.):vec2(14.,10.));
       float revealM=length(max(deltaM,0.))+min(max(deltaM.x,deltaM.y),0.)-(crownM?6.:2.);
       if((courseM==1.||courseM==3.)&&pM.z>16.4)revealM=min(revealM,uM-8.);
       float ceilingM=smoothstep(3.62,4.79,hM)*(1.-smoothstep(4.96,5.45,hM));
       float washM=exp(-2.61*abs(revealM-.77))*ceilingM;
       float troughM=exp(-1.24*abs(uM-21.97))*ceilingM;
       float deckM=1.-smoothstep(31.83,33.1,pM.y);
       float seatM=exp(-.25*abs(pM.z+16.));
       float edgeM=exp(-4.2*min(abs(hM-4.92),hM));
       float daylightM=1.-smoothstep(5.,19.,dM);
       float warmthM=.108+.152*shopM+.126*seatM+.061*ceilingM;
       float lampM=deckM*(.534*washM+.41*troughM);
       vec3 fixtureM=vec3(1.,.823,.625)*warmthM*(.261+.94*tideDusk);
       fixtureM+=vec3(1.,.686,.388)*lampM*(.389+.833*tideDusk);
       float outdoorM=max(smoothstep(24.,27.,abs(pM.z-1.)),smoothstep(36.,39.,uM));
       outdoorM=max(outdoorM,float(pM.y>32.95 && pM.z> -7.));
       float medM=1.-.64*outdoorM;
       vec3 bM=reflectedLight.indirectDiffuse;
       if(pM.y<32.4&&uM>22.&&uM<35.){
         float rack=abs(mod(pM.z-2.,16.)-8.);
         float vitrine=exp(-1.32*min(abs(uM-24.89),abs(uM-29.57)))*exp(-.86*abs(rack-4.71));
         float shelf=exp(-2.12*abs(uM-33.46))*(.6+.4*cos(10.16*hM));
         // Local spill beneath the recessed aluminium rail, including the
         // top valance. Fade over the backboard and stop at the side jambs.
         float bayM=(1.-smoothstep(1.87,2.12,abs(rack-4.71)))
                   *(1.-smoothstep(.31,.51,abs(uM-33.59)))
                   *smoothstep(.43,.57,hM)*(1.-smoothstep(3.54,3.61,hM));
         float descentM=max(0.,4.54-hM);
         float beamWidthM=.071+.14*descentM+.103*descentM*descentM;
         float offsetM=min(abs(abs(rack-4.71)-.98),abs(rack-1.54));
         float conesM=exp(-offsetM*offsetM/beamWidthM);
         float poolM=exp(-.91*min(abs(uM-29.32),abs(uM-24.89)));
         float wallGlowM=exp(-1.08*abs(uM-33.64));
         float underM=.54+.46*cos(10.15*(hM-.443));
         float spillM=(.21+.95*conesM)*(.49+.5*smoothstep(.56,3.69,hM));
         float cutM=(1.-smoothstep(4.7,5.35,hM))*smoothstep(.01,.41,hM);
         fixtureM+=vec3(1.,.787,.586)*(.76+.431*tideDusk)*
           (bayM*(.387+.384*underM+.217*max(0.,nM.y))+
           cutM*spillM*(.848*wallGlowM+.367*poolM));
         float ceilingPoolM=exp(-.387*abs(uM-28.54))*(1.-smoothstep(1.71,3.96,rack));
         fixtureM+=vec3(1.,.85,.636)*ceilingPoolM*(ceilingM*.516+.294*exp(-1.5*abs(hM-1.02)));

         float edge=exp(-2.7*abs(uM-22.94))*exp(-1.22*abs(hM-3.86));
         fixtureM+=vec3(1.,.811,.616)*(.162+.49*tideDusk)*(vitrine+shelf+edge);
       }
       if(pM.y>33.&&pM.z< -7.){
         float footLight=exp(-2.7*abs(pM.z+18.916))*exp(-2.17*abs(hM-.122))*(1.-smoothstep(4.2,5.4,abs(pM.x+15.91)));
         float diningGlow=exp(-.996*abs(pM.z+10.915))*pow(max(0.,cos(1.1657*(pM.x+23.04))),5.);
         fixtureM+=vec3(1.,.704,.33)*(.19+.85*tideDusk)*(diningGlow+footLight);
         float benchM=exp(-1.09*abs(pM.z+22.195))*exp(-.22*abs(hM-2.741));
         float studioM=exp(-.46*abs(pM.z+10.842))*smoothstep(5.,9.,pM.x);
         fixtureM+=vec3(1.,.826,.642)*(.35+.417*tideDusk)*(benchM*(.92+.42*cos(2.96*(pM.x+15.91)))+studioM);
       }
       reflectedLight.indirectDiffuse=(bM*(.69+.16*daylightM+.12*outdoorM)+diffuseColor.rgb*fixtureM*medM)*(1.-.18*edgeM*(1.-abs(nM.y)));
       reflectedLight.directDiffuse*=mix(.49+.36*daylightM,1.,outdoorM);
       reflectedLight.directSpecular*=.72;
       ${mode===1?`if(nM.y>.91){
         vec2 cellM=abs(fract(pM.xz/vec2(1.8,1.2))-.5);
         vec2 fwM=max(fwidth(pM.xz),vec2(.001));
         vec2 gapM=(1.-smoothstep(vec2(0.),fwM,cellM))*min(vec2(1.),vec2(.004)/fwM);
         float floorM=smoothstep(.0,.48,abs(hM-2.75));
         reflectedLight.indirectDiffuse*=1.-.32*floorM*max(gapM.x,gapM.y);
         vec3 lookM=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
         vec2 reflectedM=pM.xz-3.8*lookM.xz/max(.19,lookM.y);
         vec2 edgeRefM=abs(reflectedM-vec2(0.,5.))-vec2(14.,10.);
         float lightM=exp(-2.5*abs(length(max(edgeRefM,0.))+min(max(edgeRefM.x,edgeRefM.y),0.)-2.61));
         reflectedLight.indirectSpecular+=vec3(.92,.75,.53)*lightM*(.036+.066*tideDusk);
       }`:''}
     `)
   };return m
 }
 const stone=material(R8.travertine,'贝灰石',1),wood=material(R8.oak,'烟熏白蜡木'),metal=material(R8.brushed,'雾金'),
       flat=material(R8.plain,'珐琅'),cloth=material(R8.wool,'亚麻'),glass=material(R8.softGlass,'夹绢玻璃',2),shade=material(R8.shadedGlass,'海蓝镀膜',2);
 // One material per enclosure. The dome has its own two-sided sky term.
 const outsidePane=(spec,name)=>typeof Veranda10==='undefined'?
   material(R8.shadedGlass,name,3):Veranda10.glass(R8.shadedGlass,spec);
 const podiumGlass=outsidePane({x:X,z:Z+1,rx:38.94,rz:25.94,angle:0,low:F,high:Yf(6)},'裙房 · 蓝灰中空玻璃');
 const galleryGlass=outsidePane({x:X-2,z:Z-16,rx:30.5,rz:8.5,angle:0,low:Yf(6),high:Yf(12)},'退台 · 蓝灰中空玻璃');
 const skylight=material(R8.softGlass,'天光 · 低铁夹层',4);
 const warmGrey=0xd4cfc1,silver=0x9a9991,oak=0xc69e79,blackened=0x414946;
 const live=group('精工与陈列',shell),curtain=group('低区表皮',shell),crest=group('天际线',shell),
       lower=group('裙房室内',shell),upper=group('高区室内',shell);
 function part(name,x,y,z,rise,radius,parent=live){
   const g=group(name,parent,x,y,z);
   lod.push({g,x,y,z,rise,radius});return g
 }
 function label(g,x,y,z,w,a,txt,sub='',color='#ffefc9',h=w*.236){
   const key=txt+'|'+sub+color;
   if(!signs.has(key)){
     const t=R8.canvasTexture(512,128,(p,W,H)=>{
       p.fillStyle=color;p.textAlign='center';p.textBaseline='middle';
       p.font='500 '+(sub?58:70)+'px "Songti SC",Georgia,serif';
       p.fillText(txt,256,sub?47:66,481);
       if(sub){p.font='500 24px Georgia,"PingFang SC",sans-serif';p.fillText(sub,256,101,475)}
     },txt);signs.set(key,t)
   }
   const obj=R8.printOn(g,signs.get(key),x,y,z,w,h,a);obj.renderOrder=4;return obj
 }
 // Rounded sections use the same samples for slab reveals, soffits and rails.
 const v=(p,y)=>[p[0],y,p[1]],both=(p,f)=>{for(let i=0;i<p.length;i++)f(p[i],p[(i+1)%p.length],i)};
 function round(x,z,w,d,r,k=9){
   const p=[];r=min(r,w*.499,d*.499);
   for(let j=0;j<4;j++){
     const u=x+(j===3||!j?1:-1)*(w*.5-r),s=z+(j<2?1:-1)*(d*.5-r);
     for(let i=0;i<=k;i++){let a=PI*.5*(j+i/k);p.push([u+r*cos(a),s+r*sin(a)])}
   }return p
 }
 function disk(x,z,w,d,N=56){return Array.from({length:N},(_,i)=>[x+w*cos(i*TAU/N),z+d*sin(i*TAU/N)])}
 function band(m,p,y,h,c,mat){both(p,(a,b)=>m.face(v(a,y),v(a,y+h),v(b,y+h),v(b,y),c,mat))}
 function flange(m,p,q,y,c,mat,dy=0){both(p,(a,b,i)=>m.face(v(a,y),v(q[i],y+dy),v(q[(i+1)%p.length],y+dy),v(b,y),c,mat))}
 function plate(m,p,y,c,mat,hole=null,under=false){
   const vec=a=>new T.Vector2(...a),all=hole?p.concat(hole):p;
   const ids=T.ShapeUtils.triangulateShape(p.map(vec),hole?[hole.map(vec)]:[]);
   for(let [i,j,k] of ids){
     if(!under)[i,j]=[j,i];
     const a=v(all[i],y),b=v(all[j],y),c1=v(all[k],y);
     m.face(a,b,c1,c1,c,mat)
   }
 }
 function pad(m,x,y,z,w,h,d,r,c,mat=stone,k=6){
   const p=round(x,z,w,d,r,k);
   band(m,p,y,h,c,mat);
   for(let j=0,N=p.length;j<N/2-1;j++){
     const a=p[j],b=p[j+1],d=p[N-2-j],e=p[N-1-j];
     m.face(v(a,y+h),v(e,y+h),v(d,y+h),v(b,y+h),c,mat);
     m.face(v(a,y),v(b,y),v(d,y),v(e,y),c,mat)
   }
 }
 function strut(m,a,b,y,w,h,c,mat){
   let dx=b[0]-a[0],dz=b[1]-a[1];
   m.panel(a[0]+dx/2,y+h/2,a[1]+dz/2,w,h,hypot(dx,dz)+.006,c,mat,0,[0,Math.atan2(dx,dz),0])
 }
 // A bent section is built from consecutive profile segments. Leave the
 // ends open where two faces meet; short curves share the same arris.
 function extrusion(m,a,b,y,profile){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
   if(len<.00001)return;
   const corner=(p,[r,h])=>[p[0]+dz*r/len,y+h,p[1]-dx*r/len];
   for(let i=1;i<profile.length;i++){
     const prev=profile[i-1],next=profile[i];
     m.face(corner(a,prev),corner(a,next),corner(b,next),corner(b,prev),next[2],next[3])
   }
 }
 const capRail=[[-.036,1.099],[-.044,1.144,bronze,metal],[-.031,1.181,oak,wood],[.031,1.181,oak,wood],[.044,1.144,oak,wood],[.036,1.099,bronze,metal],[-.036,1.099,bronze,metal]];
 function rail(m,a,b,y,protect=true){
   if(protect)wall(a,b,.085,y-.08,2.06,'rail');
   const len=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(len/2.53);
   m.face(v(a,y+.089),v(a,y+1.115),v(b,y+1.115),v(b,y+.089),0x92b9be,glass);
   strut(m,a,b,y+.009,.133,.102,blackened,metal);
   extrusion(m,a,b,y,capRail);
   for(let i=0;i<n;i++){
     const [x,z]=interp(a,b,i/n);
     if(len>1.25){
       m.panel(x,y+.575,z,.039,1.1,.049,silver,metal);
       m.panel(x,y+.118,z,.103,.085,.103,bronze,metal)
     }else if(len>.42)m.panel(x,y+.588,z,.029,1.046,.029,silver,metal)
   }
 }
 function interp(a,b,u){return [L(a[0],b[0],u),L(a[1],b[1],u)]}
 function glassWall(m,a,b,y,h,span=2.7,mat=shade,solid=true){
   const len=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/span);
   if(solid)wall(a,b,.13,y,h,'glass');
   const upper=y>=6*H,transom=h<H-.1,base=transom?0:y===0?.154:upper?.391:.312;
   const crown=transom?h-.073:upper?3.631:3.946;
   const straight=len>2.1;
   const tint=mat===glass?0xc3d9dc:0x9ebdc6;
   m.face(v(a,y+base),v(a,y+crown),v(b,y+crown),v(b,y+base),tint,upper?galleryGlass:podiumGlass);
   if(!transom){
     // The head returns meet the structural soffit. The sill channel
     // continues through the radius without a second transparent sheet.
     extrusion(m,a,b,y,[[-.082,.01],[-.082,base-.04,warmGrey,flat],[-.074,base,bronze,metal],
         [.074,base,bronze,metal],[.082,base-.04,bronze,metal],[.082,.01,warmGrey,flat]]);
     extrusion(m,a,b,y,[[-.082,h],[-.082,crown+.092,warmGrey,flat],[-.066,crown,blackened,metal],
         [.066,crown,silver,metal],[.082,crown+.092,blackened,metal],[.082,h,warmGrey,flat]]);
     if(straight)strut(m,a,b,y+crown-.672,.111,.043,silver,metal)
   }else strut(m,a,b,y+crown,.134,.073,warmGrey,metal);
   const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
   for(let i=0;i<n;i++){
     const [x,z]=interp(a,b,i/n);
     m.panel(x,y+crown*.5,z,straight?.156:.068,crown,straight?.081:.043,blackened,metal,0,[0,angle,0]);
     if(straight)m.panel(x,y+crown*.5,z,.176,crown,.054,silver,metal,0,[0,angle,0])
   }
 }
 // Soft elliptical contact patches. Atlas shared across shelves, stools and planters.
 const patchMap=R8.canvasTexture(64,64,p=>{
   let g=p.createRadialGradient(32,32,0,32,32,32);
   for(let [t,a] of [[0,.74],[.37,.64],[.65,.24],[1,0]])g.addColorStop(t,'rgba(38,25,17,'+a+')');
   p.fillStyle=g;p.fillRect(0,0,64,64)
 },'漫射遮蔽');
 const patchMat=new T.MeshBasicMaterial({map:patchMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const patches=[];
 function shadow(x,y,z,w,d){
   patches.push(x-w,y+.012,z-d,x-w,y+.012,z+d,x+w,y+.012,z+d,x+w,y+.012,z-d)
 }
 function finishShadows(){
   const geom=new T.BufferGeometry(),uv=[],ix=[];
   for(let i=0;i<patches.length/3;i+=4){uv.push(0,0,0,1,1,1,1,0);ix.push(i,i+1,i+2,i,i+2,i+3)}
   geom.setAttribute('position',new T.Float32BufferAttribute(patches,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);
   R8.draw(live,geom,patchMat,'地脚柔影',false).renderOrder=-7;patches.length=0
 }
 // Widen the south side of the atrium into a full-height lantern facing the avenue.
 // The two interrupted tiers give the street a view of the bridges above.
 function voidLine(n){
   let k=9,span=n===6?6:2,p=n===6?round(0,7,32,20,span,k):round(0,5,32,24,span,k),q=[];
   both(p,(a,b,i)=>{
     q.push(a);
     if(n!==6&&i===19)q.push([-16,10.5],[-16,-.5]);
     if(n!==6&&i===39)q.push([16,-.5],[16,10.5])
   });return q
 }
 // Scarfed gallery edge. A 53 cm deep box beam carries the balustrade.
 // A recessed warm reflector faces the plaster, behind a solid lower lip.
 const reveal=[
   [-.07,.008],[-.153,.008,bronze,metal],[-.153,-.053,bronze,metal],
   [-.137,-.064,blackened,metal],[-.137,-.111,blackened,metal],
   [-.147,-.124,pearl,flat],[-.147,-.481,0xe4ded1,flat],[-.113,-.531,warmGrey,flat],
   [-.095,-.597,blackened,metal],[-.095,-.647,bronze,metal],
   [-.019,-.706,oak,wood],[.427,-.706,oak,wood],[.445,-.689,bronze,metal],
   [.445,-.664,bronze,metal],[.29,-.664,0x9a745e,wood],[.29,-.63,champ,light],
   [.29,-.577,bronze,metal]
 ];
 function rim(m,a,b,y,side=0){
   const n=Math.round(y/H),crown=n===6;
   // On the curved court offset each station radially so the two adjacent
   // extrusions close without an overlap. A straight bridge has a free edge.
   const edge=p=>{
      if(side){
        const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
        return [side*dz/len,-side*dx/len]
      }
      const r=crown?6:2,dx=p[0]-clamp(p[0],-16+r,16-r);
      const dz=p[1]-clamp(p[1],crown?3:-5,crown?11:15);
      return [dx/r,dz/r]
   };
   const A=edge(a),B=edge(b);
   function sample(p,u,[d,h]){
     return [p[0]+u[0]*d,y+h,p[1]+u[1]*d]
   }
   let p=sample(a,A,reveal[0]),q=sample(b,B,reveal[0]);
   for(let i=1;i<reveal.length;i++){
     const row=reveal[i],r=sample(a,A,row),s=sample(b,B,row);
     m.face(p,q,s,r,row[2],row[3]);p=r;q=s
   }
 }
 function floorPlate(m,n){
   const y=n*H,per=round(0,1,78,52,9),p=voidLine(n),cut=n===1||n===3;
   let outer=per,hole=n?p:null;
   if(cut){
     const splice=p.findIndex(a=>abs(a[1]-17)<.0001&&a[0]<0);
     outer=per.slice(0,10).concat([[8,27],[8,17]],p.slice(0,splice).reverse().slice(0,10),p.slice(splice).reverse(),[[-8,17],[-8,27]],per.slice(10));hole=null
   }
   plate(m,outer,y,n===6?0xdfd3bc:0xded7c9,stone,hole);
   plate(m,outer,y-.58,0xe7e5dc,flat,hole,true);
   band(m,outer,y-.58,.58,pearl,stone);
   if(hole)band(m,p,y-.58,.58,pearl,stone);
   if(n){
     slab(0,-11.5,78,9,y);
     endCap(0,1,78,52,9,y,-1);endCap(0,1,78,52,9,y,1,cut?8:0);
     for(let s of sides){
       slab(s*27.5,5,23,24,y);
       slab(s*23.5,17.5,31,1,y);
       for(let edge of [1,-1]){
         let r=n===6?6:2;
         for(let j=0;j<7;j++){
           let v0=j/7*r,d=r-Math.sqrt(max(0,r*r-v0*v0));
           if(d>.03)slab(s*(16-.5*d),(n===6?7:5)+edge*((n===6?10:12)-r+v0+r/14),d,r/7,y)
         }
       }
     }
     if(n===6)slab(0,-5,32,4,y);
     if(!cut)slab(0,17.5,16,1,y);
     both(p,(a,b)=>{
       if(abs(a[0])===16&&abs(b[0])===16&&n!==6)return;
       if(cut&&a[1]===17&&b[1]===17){
         for(let s of sides){
           for(let [u,w] of [[[s*abs(a[0]),17],[s*8,17]],[[s*8,17],[s*8,27]]]){rim(m,u,w,y,s);rail(m,u,w,y)}
         }return
       }
       rim(m,a,b,y);rail(m,a,b,y)
     })
   }else {
     slab(0,1,78,34,0,.287);
     for(let k of sides)endCap(0,1,78,52,9,0,k,0,.287)
   }
   if(n===6)both(per,(a,b)=>rail(m,a,b,y));
   if(n>0&&n<6)for(let s of sides){
     // Horizontal fingers dock the escalator at a full depth landing.
     for(let [a,b] of [[-5,-.5],[10.5,15]]){
       let x=s*14.15;
       m.panel(x,y-.293,(a+b)/2,4.2,.568,b-a,warmGrey,flat);
       for(let j of [-1,1]){
         const v=(a+b)/2+j*1.447;
         m.panel(s*14.196,y-.649,v,4.11,.16,.213,bronze,metal);
         m.panel(s*16.004,y-.586,v,.264,.389,.309,silver,metal)
       }
       slab(x,(a+b)/2,4.2,b-a,y);
       rim(m,[s*12.05,a],[s*12.05,b],y,s);
       if(a>0&&(n===2||n===4)){
         rail(m,[s*12.05,a],[s*12.05,11.369],y);
         rail(m,[s*12.05,14.191],[s*12.05,b],y)
       }else rail(m,[s*12.05,a],[s*12.05,b],y);
       if(a<0){rail(m,[s*12.05,a],[s*15.92,a],y);rim(m,[s*12.05,a],[s*15.92,a],y,-s)}
       if(b>12){rail(m,[s*12.05,b],[s*15.92,b],y);rim(m,[s*12.05,b],[s*15.92,b],y,s)}
       if(n===5&&a>0)rail(m,[s*12.05,a],[s*16,a],y)
     }
     wall([s*16,-.5],[s*16,10.5],.109,y-.58,2.43,'rail');
     rail(m,[s*16,-.5],[s*16,10.5],y,false);rim(m,[s*16,-.5],[s*16,10.5],y)
   }
   if(n===2||n===4){
     const z=12.78;
     m.panel(0,y-.244,z,24.1,.486,2.83,pearl,flat);
     // Flush twin edge girders terminate in bearing shoes at the landings.
     m.panel(0,y-.529,z,24.1,.103,2.79,0xbd9a79,wood);
     for(let j of sides){
       m.panel(0,y-.604,z+j*1.226,24.12,.091,.157,blackened,metal);
       for(let t of sides)m.panel(t*11.963,y-.329,z+j*1.187,.257,.681,.343,silver,metal)
     }
     slab(0,z,24.1,2.83,y,.49);
     for(let s of sides){let a=[-12.05,z+1.411*s],b=[12.05,z+1.411*s];rail(m,a,b,y);rim(m,a,b,y,s)}
     for(let s of sides)for(let u of [-.9,-.65,.65,.9]){
       m.panel(s*6,y+.006,z+u,12,.012,.029,gold,metal)
     }
   }
 }
 // Irregular tidal bands step in and out in front of a quiet unitised curtain wall.
 function tideFace(m,far,n){
   const y=n*H,outer=round(0,1,78,52,9,13);
   for(let a of [1,-1]){
     const i=a===1?13:41,b=outer[i],c=outer[i+1],N=36;
     for(let j=N-1;j>0;j--)outer.splice(i+1,0,interp(b,c,j/N))
   }
   // Resample with a true offset at the corners after the straight spans are divided.
   const line=e=>outer.map(([x,z])=>{
     const dx=x-clamp(x,-30,30),dz=z-clamp(z,-16,18),q=hypot(dx,dz)||1;
     const r=e+1.09+.65*cos(x*.146+z*.061+n*.897)+.41*sin(z*.23-n*.57);
     return [x+dx/q*r,z+dz/q*r]
   });
   const t=line(.48),lip=line(.532),shadeLine=line(.31);
   // The tide band projects substantially beyond the floor plate. Leave
   // the inside of the ring hollow, especially at the atrium and stairs.
   const ledge=Skins10.create(X,F,Z,.756);
   // The two ground-floor aprons already carry a level walkway at F.
   // Cut the projecting sill at the jambs. Use the same interpolation
   // for every strip so its stone, metal and support sheet end together.
   const gates=n?[]:[[0,27,-5.52,5.52],[1,-39,-16,-10.5]];
   for(const [axis,line,lo,hi] of gates){
     for(let i=outer.length-2;i>=0;i--){
       const a=outer[i],b=outer[i+1],cross=1-axis;
       if(abs(a[cross]-line)>.00001||abs(b[cross]-line)>.00001)continue;
       const cuts=[lo,hi].map(u=>(u-a[axis])/(b[axis]-a[axis]))
         .filter(q=>q>.00001&&q<.99999).sort((u,v)=>u-v);
       if(cuts.length)for(const row of [outer,t,shadeLine,lip]){
         const pts=cuts.map(q=>interp(row[i],row[i+1],q));
         row.splice(i+1,0,...pts)
       }
     }
   }
   function endSill(i){
     const a=outer[i],b=t[i],c=lip[i];
     m.face(v(a,-.605),v(a,.151),v(b,.151),v(b,-.605),pearl,stone);
     m.face(v(b,.139),v(b,.237),v(c,.237),v(c,.139),gold,metal)
   }
   both(t,(a,b,i)=>{
     const j=(i+1)%t.length,p=outer[i],q=outer[j];
     for(const [axis,line,lo,hi] of gates){
       const centre=(p[axis]+q[axis])*.5;
       if(centre<=lo||centre>=hi||abs(p[1-axis]-line)>.00001||abs(q[1-axis]-line)>.00001)continue;
       if(abs(p[axis]-lo)<.00001||abs(p[axis]-hi)<.00001)endSill(i);
       if(abs(q[axis]-lo)<.00001||abs(q[axis]-hi)<.00001)endSill(j);
       return
     }
     const strip=(mesh,path,bottom,h,c,M)=>{
       mesh.face(v(path[i],bottom),v(path[i],bottom+h),v(path[j],bottom+h),v(path[j],bottom),c,M)
     };
     const across=(from,to,h,c,M,dy=0)=>{
       m.face(v(from[i],h),v(to[i],h+dy),v(to[j],h+dy),v(from[j],h),c,M)
     };
     ledge(v(a,y+.151),v(p,y+.151),v(q,y+.151),v(b,y+.151));
     strip(m,t,y-.51,.67,pearl,stone);strip(m,lip,y+.139,.098,gold,metal);
     strip(m,shadeLine,y-.608,.105,0xb18d6e,wood);
     across(t,shadeLine,y-.512,0x675c50,metal,-.017);
     across(t,outer,y+.151,sand,stone);across(shadeLine,outer,y-.605,reed,wood,.044);
     strip(far,t,y-.54,.78,pearl,flat)
   });
   if(n===6)return;
   const frame=round(0,1,77.88,51.88,8.94,13);
   both(frame,(a,b,i)=>{
     if(i===13){
       for(let s of sides)glassWall(m,[s*5.52,26.94],[s*30,26.94],y,H,2.54);
       if(n>0)glassWall(m,[-5.52,26.94],[5.52,26.94],y,H,2.9,glass);
       if(!n)glassWall(m,[-5.52,26.94],[5.52,26.94],y+4.66,H-4.66,3,glass)
     }else if(i===27&&!n){
       glassWall(m,a,[-38.94,-10.5],0,H);
       glassWall(m,[-38.94,-10.5],b,4.18,H-4.18);
       pad(m,-40.29,-.289,-13.25,5.404,.288,9.304,1.693,sand,stone);
       slab(-40.26,-13.25,5.39,9.31,0,.287);
       pad(m,-40.31,3.975,-13.25,4.868,.233,8.317,1.397,reed,wood);
       canopyPlate(-40.31,-13.25,4.868,8.317,1.397,4.208,.233,6);
       band(m,round(-40.31,-13.25,4.899,8.36,1.397,6),3.961,.233,0xb6a28d,metal);
       band(m,round(-40.31,-13.25,4.878,8.322,1.397,6),3.916,.047,blackened,metal);
       for(let s of sides){
         m.panel(-40.577,3.894,-13.25+s*2.723,3.169,.226,.208,bronze,metal);
         m.panel(-40.594,3.904,-13.25+s*2.553,2.877,.04,.08,champ,light)
       }
       for(let j=-4;j<=4;j++)m.panel(-40.633,3.949,-13.25+.532*j,3.67,.106,.061,oak,wood);
       for(let z of [-10.53,-15.97]){
         m.panel(-39.13,2.06,z,.497,4.12,.197,bronze,metal);
         m.panel(-39.389,1.976,z,.036,3.935,.089,silver,metal)
       }
       m.panel(-42.569,4.681,-13.25,.402,1.091,4.741,ink,metal);
       inside(-42.569,-13.25,.402,4.741,4.136,5.226,'sign');
       label(live,-42.82,4.671,-13.25,3.834,-PI/2,'潮汐 · 西门','W E S T   E N T R Y');
       label(live,-38.71,3.87,-13.25,2.667,PI/2,'西门','W E S T')
     }else glassWall(m,a,b,y,H,2.66,shade)
   });
   band(far,frame,y,H,n%2?0x567978:0x547576,flat);
   // Deep ceramic fins fan open near each side of the glazed urban window.
   for(let s of sides){
     for(let j=0;j<=18;j++){
       const x=s*(9+j*1.17),bend=(u)=>.55+1.26*(.5+.5*cos(.32*j+1.21*u+2.42*s));
       const p=(u,k)=>[x+s*(.34*sin(u*.907+j*.45)+k*.133),u*H,27.061+bend(u)*(k?.1:1.05)];
       for(let q=0;q<2;q++){
         let u=n+q*.5,t=u+.5;
         let a=p(u,0),b=p(t,0),c=p(t,1),d=p(u,1);
         m.face(a,b,c,d,j%4?0xdfd2bb:0xaf9173,j%4?stone:metal);
         const sh=p=>[p[0]+s*.119,p[1],p[2]];
         m.face(a,b,sh(b),sh(a),pearl,stone);m.face(sh(a),sh(b),sh(c),sh(d),0xbda786,wood)
       }
       if(j%3===0)far.panel(x,y+H*.5,27.462,.48,H,1.21,sand,flat)
     }
     for(let j=0;j<18;j++){
       const z=-15+j*1.88;if(!n&&s<0&&z< -10.2)continue;
       m.panel(s*39.435,y+2.75,z,.955,H,.173,j%4?pearl:reed,j%4?stone:wood,0,[0,.21*s,0])
     }
     for(let j=0;j<=6;j++){
       let x=s*(6+j*3.89);
       m.panel(x,y+2.75,-25.576,.233,H,1.132,sand,stone)
     }
   }
 }
 function canopyPlate(x,z,w,d,r,y,h,n){
   const seal=Skins10.create(X,F,Z,h);
   both(round(x,z,w,d,r,n),(a,b)=>seal([x,y,z],v(a,y),v(b,y)))
 }
 function canopy(m){
   pad(m,0,4.72,28.4,17.9,.33,5.6,2.5,reed,wood,12);
   const brim=round(0,28.4,17.96,5.65,2.5,12);
   band(m,brim,4.812,.241,0xcbbcad,metal);
   band(m,brim,4.736,.076,blackened,metal);
   const soff=round(0,28.4,17.966,5.656,2.5,12);
   const drip=round(0,28.4,17.636,5.326,2.335,12);
   band(m,soff,4.633,.103,0xdacfbd,flat);
   flange(m,soff,drip,4.634,bronze,metal);
   band(m,drip,4.633,.087,blackened,metal);
   for(let s of sides){
     m.panel(0,4.634,28.72+1.667*s,13.479,.174,.132,0x897661,wood);
     m.panel(0,4.617,28.72+1.582*s,13.174,.044,.033,champ,light);
     m.panel(s*5.619,4.509,28.667,.284,.343,3.507,bronze,metal);
     m.panel(s*5.619,4.329,27.466,.489,.084,.698,bronze,metal);
     m.panel(s*4.034,5.114,30.373,.271,.162,.323,blackened,metal)
   }
   for(let j=-32;j<=32;j++){
     let x=j*.232;
     m.panel(x,4.683,28.74,.066,.085,3.63,bronze,metal)
   }
   for(let s of sides){
     for(let j=0;j<6;j++){
       let x=s*(5.53+j*.432);
       m.panel(x,2.356,27.14,.146,4.72,.46,bronze,metal);
       m.panel(x,2.354,27.378,.029,4.59,.025,0xcdbb9f,metal);
       m.panel(x,13.379,27.111,.092,17.8,.23,gold,metal)
     }
     inside(s*6.66,27.11,2.39,.524,0,4.72,'jamb');
     for(let j=0;j<6;j++){
       const x=s*(5.52+j*.46),ht=4.55-j*.61;
       m.pipe([[x,4.91,30.46],[x,5.77,29.66],[x,6.45+ht,27.15]],.055,gold,metal,5,9)
     }
   }
   canopyPlate(0,28.4,17.9,5.6,2.5,5.05,.408,12);
   pad(m,0,-.274,28.91,19.74,.274,6.23,2.9,sand,stone,12);
   slab(0,29.08,18.3,5.877,0,.272);
   for(let i=0;i<2;i++){
     let z=32.3+i*.63,y=-.092-i*.091;
     m.panel(0,y-.065,z,15.02,.129,.644,pearl,stone);slab(0,z,15.02,.644,y,.132)
   }
   for(let i=-6;i<=6;i++)m.panel(i*.746,.006,29.41,.021,.012,4.94,bronze,metal);
   for(let s of sides){
     m.panel(5.62*s,2.36,27.517,.28,4.72,.54,ink,metal);
     m.panel(5.62*s,2.36,27.803,.052,4.72,.034,bronze,metal)
   }
   const entry=group('南入口 · 切金字',live);
   label(entry,0,6.65,30.66,8.42,0,'潮  汐  商  场','T I D A L     A R C A D E','#fff0ce',2.086);
   pad(m,0,5.17,30.369,10.77,2.726,.5,.213,ink,metal);
   inside(0,30.369,10.77,.5,5.17,7.896,'sign');
   m.panel(0,5.29,30.642,9.73,.031,.051,gold,metal)
 }
 function towerShape(n,e=0,k=10){
   const t=n-6,w=61-4.1*t,x=-2-1.62*t,z=-16;
   return round(x,z,w+e*2,17+e*2,6.2+e,k)
 }
 function tower(m,far,n){
   const y=n*H,t=n-6,w=61-4.1*t,cx=-2-1.62*t,p=towerShape(n),q=towerShape(n-1,1.3);
   if(n>6){
     plate(m,q,y,pearl,stone);plate(m,q,y-.626,sand,wood,null,true);
     band(m,q,y-.541,.585,pearl,stone);band(m,towerShape(n-1,1.317),y-.586,.052,0x615a55,metal);
     band(m,towerShape(n-1,1.357),y-.142,.119,gold,metal);
     slab(cx+1.62,-16,w+6.7,4.6,y,.6);
     for(let k of sides)endCap(cx+1.62,-16,w+6.7,19.6,7.5,y,k,0,.6);
     band(far,q,y-.582,.629,pearl,flat);
     both(q,(a,b)=>rail(m,a,b,y));
   }
   if(n===12)return;
   band(far,p,y,H,0x4b6f78,flat);
   both(p,(a,b,i)=>{
     if(i===10&&n===6){
       glassWall(m,a,[4,-7.5],y,H);glassWall(m,[-4,-7.5],b,y,H);
       glassWall(m,[-4,-7.5],[4,-7.5],y+3.85,H-3.85)
     }else if(n>6&&i===43){
       glassWall(m,a,b,y+3.516,H-3.516);
       m.panel(a[0],y+3.56,-16,.376,.163,4.691,gold,metal);
       for(let v of [-13.68,-18.32])m.panel(a[0],y+1.787,v,.391,3.58,.177,bronze,metal);
     }else glassWall(m,a,b,y,H,2.31)
   });
   for(let j=-1;j<1.01;j+=.0625){
     let x=cx+j*(w/2-5.42),l=.68+.38*sin(j*4+n*.77);
     for(let s of sides){
       if(n===6&&s===1&&abs(x)<4)continue;
       m.panel(x,y+2.414,-16+(8.54+l*.5)*s,.104,4.876,l,j===0?bronze:reed,wood,0,[0,-.4,0]);
       if(Math.round(j*16)%3===0)far.panel(x,y+H/2,-16+9*s,.218,H,.785,reed,flat)
     }
   }
   for(let s of sides)for(let j=0;j<4;j++){
     let a=(.5+j)*PI/8;
     let x=cx+s*(w/2-6.2+6.56*cos(a)),z=-13.7+6.56*sin(a);
     m.panel(x,y+H/2,z,.82,H,.196,gold,metal,0,[0,-s*a,0])
   }
 }
 // Moving treads retain their original grid memberships. A tread moves
 // just .344 m before wrapping to the next index, within the 1.29 m pad
 // used when indexing walls. The comb at either landing is stationary.
 const treadRate=7.46;
 function moveTreads(b,t){
   if(t===b.last)return;
   const phase=(t*treadRate*b.s%1+1)%1;
   b.last=t;b.phase=phase;
   b.t.position.z=b.a-b.d*phase;b.t.position.y=b.y+b.h*phase;
   for(let j=0;j<b.mobile.length;j++){
     const r=b.mobile[j];
     r.z=Z+b.a-(j-.5+phase)*b.d;
     r.top=F+b.y+(j+phase)*b.h+.005;
     r.bottom=r.top-.54
   }
 }
 // Only a grounded passenger in the belt between the rails is carried.
 // Stepping off, jumping or going up in a jet pack releases it immediately.
 partial9.escalator=(x,y,z,t)=>{
   const u=x-X,w=z-Z,s=u<0?-1:1;
   if(abs(abs(u)-14.15)>1.575||w<-.5-(s>0?.86:.31)||w>10.5+(s>0?.31:.86))return null;
   const local=y-F-H*clamp((10.5-w)/11,0,1),n=Math.round(local/H);
   if(n<0||n>=5||abs(local-n*H)>.34)return null;
   const belt=escalators[2*n+(s>0?1:0)];
   moveTreads(belt,t);return belt
 };
 function escalator(m,n,s){
   const x=14.15*s,y=n*H,a=10.5,b=-.5,run=a-b,steps=32,h=H/steps,d=run/steps;
   let t=group((n+1)+'F · '+(s===1?'上行':'下行'),live,x,y,a),q=model(t,false);
   const belt={s,t,y,a,h,d,mobile:[],phase:0,last:-1,velocity:-s*treadRate*d,advance:time=>moveTreads(belt,time)};
   for(let j=-1;j<steps-1;j++){
     const y1=F+y+(j+1)*h+.005;
     const r=addRect(walls,X+x,Z+a-(j+.5)*d,3.57,d+.001,0,y1-.54,y1,'slab');
     r.tread=true;belt.mobile.push(r);
     q.panel(0,(j+.5)*h,-(j+.5)*d,3.335,h+.004,d+.002,0x576265,metal);
     q.panel(0,(j+1)*h,-(j+.5)*d,3.324,.009,d-.017,steel,metal);
     q.panel(0,(j+1)*h+.006,-(j+.05)*d,3.322,.011,.023,0xf3d08b,metal)
   }
   m.panel(x,y+H-.105,b+d*.5,3.33,.209,d+.013,steel,metal);
   addRect(walls,X+x,Z+b+d*.5,3.57,d+.001,0,F+y+H-.54,F+y+H,'slab').tread=true;
   q.end();escalators.push(belt);
   function p(u,k,g){return [x+u,y+H*k+g,a-run*k]}
   for(let u of [-1.84,1.84]){
     for(let [l,r,c,mat] of [[-.61,.13,0x948779,metal],[.13,1.071,sea,glass],[.142,.176,bronze,metal],[1.055,1.128,ink,metal]]){
       m.face(p(u,0,l),p(u,1,l),p(u,1,r),p(u,0,r),c,mat)
     }
     m.pole(p(u,0,1.123),p(u,1,1.123),.064,dark,metal,8);
     // Folded skirt lip and an inset reflector under the inclined truss.
     const r=u-Math.sign(u)*.084;
     m.face(p(u,0,-.598),p(u,1,-.598),p(r,1,-.598),p(r,0,-.598),bronze,metal);
     m.face(p(r,0,-.598),p(r,1,-.598),p(r,1,-.563),p(r,0,-.563),ink,metal);
     m.face(p(r,0,-.564),p(r,1,-.564),p(r*.971,1,-.564),p(r*.971,0,-.564),0xffddad,light);
     for(let j=0;j<10;j++){
       let k=(j+.5)/10;
       inside(x+u,a-k*run,.152,run/10+.01,y+H*k-.55,y+H*k+1.975,'rail');
       m.pole(p(u,j/10,.097),p(u,j/10,1.074),.017,gold,metal,5)
     }
     for(let j=0;j<=1;j++){
       let z=j?b:a,f=y+j*H;
       m.pipe([[x+u,f+1.126,z],[x+u,f+1.089,z+(j?-.56:.56)],[x+u,f+.693,z+(j?-.75:.75)],[x+u,f+.095,z+(j?-.62:.62)]],.065,ink,metal,7,8);
       m.panel(x+u,f+.146,z,.254,.302,1.12,bronze,metal);
       m.panel(x+u,f+.192,z+(j?-.567:.567),.144,.093,.026,(s>0)!==!!j?0x84edb0:0xe89477,light)
     }
   }
   m.face(p(-1.84,0,-.56),p(1.84,0,-.56),p(1.84,1,-.56),p(-1.84,1,-.56),0xd8d7ce,flat);
   for(let j=0;j<=1;j++){
     const z=j?b:a,f=y+j*H;
     m.panel(x,f+.019,z+(j?-.374:.374),3.6,.041,.76,steel,metal);
     for(let k=0;k<9;k++)m.panel(x,f+.043,z+(j?-1:1)*(.033+k*.077),3.49,.009,.012,ink,metal)
   }
   const start=n+(s<0?1:0),dest=n+(s>0?1:0),entry=s>0?11.86:-1.88;
   action(start,x,entry,'乘扶梯 '+(s>0?'↑':'↓')+' '+(dest+1)+'F · '+stack[dest],()=>{
     const q={...P},face=s>0?0:PI;
     const end=safeSite(X+x,Z+(s>0?-2:12),Yf(dest),false,.89,state.peer);
     if(!end||abs(end.y-Yf(dest))>.12){toast('扶梯出口有人，请稍候。');return}
     clearKeys();
     const runTime=steps/treadRate,seconds=runTime+1.24;
     game.ride(seconds,(u,o)=>{
       belt.advance(state.time);
       const k=clamp((u*seconds-.62)/runTime,0,1),w=s>0?k:1-k;
       const arrival=R8.smooth(seconds-.62,seconds,u*seconds),enter=R8.smooth(0,.62,u*seconds);
       o.x=L(L(q.x,X+x,enter),end.x,arrival);
       o.z=L(L(q.z,Z+L(a,b,w),enter),end.z,arrival);
       o.y=supportAt(o.x,o.z,Yf(n)+H*w);
       o.yaw=q.yaw+shortAngle(face-q.yaw)*R8.smooth(0,.16,u)-s*.49*sin(k*PI);
       o.pitch=L(q.pitch,s>.1?.098:-.304,R8.smooth(0,.13,u))
     },()=>{place(end.x,end.z,face,-.062,end.y);toast((dest+1)+'F　'+stack[dest])},'扶梯 · '+(dest+1)+'F')
   },2.17,.91,()=>abs(P.x-X-x)<1.88)
 }
 function liftHall(m,n){
   const y=H*n,top=n===12?3.83:H;
   pad(m,0,y,-21.7,6.8,top,3.95,.62,0x456461,stone);
   inside(0,-21.7,6.76,3.96,y,y+top,'lift');
   const g=part((n+1)+'F 电梯灯箱',0,y,-19.7,8,37);
   for(let s of sides){
     m.panel(s*.657,y+1.38,-19.69,1.294,2.76,.104,0xa39885,metal);
     m.panel(s*.016,y+1.38,-19.624,.014,2.76,.019,ink,metal);
     for(let j=0;j<3;j++)m.panel(s*(1.02+j*.072),y+1.38,-19.629,.014,2.76,.019,gold,metal);
     m.panel(s*1.393,y+1.451,-19.625,.163,2.9,.211,bronze,metal);
     m.panel(s*1.312,y+1.379,-19.512,.035,2.76,.032,white,light);
     for(let j=0;j<12;j++)m.panel((1.581+j*.107)*s,y+top*.5,-19.663,.049,top,.111,reed,wood);
     m.panel(s*1.839,y+1.173,-19.544,.178,.541,.103,ink,metal);
     for(let j=0;j<2;j++)m.pole([s*1.839,y+1.056+j*.225,-19.48],[s*1.839,y+1.056+j*.225,-19.47],.047,j?champ:white,light,10)
   }
   m.panel(0,y+2.852,-19.614,2.944,.184,.228,bronze,metal);
   m.panel(0,y+.019,-19.503,2.698,.039,.33,bronze,metal);
   m.panel(0,y+.037,-19.342,2.641,.015,.015,champ,light);
   label(g,0,3.36,.021,2.79,0,(n+1)+' F','L I F T  /  01 – 13');
   action(n,0,-18.19,'观景电梯 · 1–13F',lift,3.421,.88);
   for(let s of sides)if(n<12){
     let x=s*4.71;
     m.panel(x,y+1.317,-20.51,1.44,2.63,.229,ink,metal);
     m.panel(x,y+.168,-20.46,1.58,.319,.611,bronze,metal);
     inside(x,-20.5,1.56,.586,y,y+2.58,'sign');
     label(g,x,2.14,-.665,1.313,0,(n+1)+'F  '+stack[n].split(' · ')[0],'T I D A L   A R C A D E');
     for(let j=0;j<6;j++)m.panel(x,y+.619+j*.205,-20.387,1.048,.023,.016,j===n?champ:gold,j===n?light:metal);
     action(n,x,-19.1,'楼层导览 · 乘电梯',lift,1.96)
   }
 }
 function monitor(){
   detailCallbacks.push((c,q)=>{
     let p=c.position,x=p.x-X,y=p.y-F,z=p.z-Z,r=hypot(x,z,y*.39);
     const high=r<(q===0?137:180)+(shell.visible?8:0);
     shell.visible=high;skyline.visible=!high;
     if(!high)return;
     plantLOD(x,y,z,q);
     const insideTower=y>33.8&&x> -30&&x<23&&z> -24&&z< -8.1;
     const insidePodium=y<33.2&&abs(x)<37&&z> -24&&z<25.9;
     curtain.visible=!insideTower;
     crest.visible=!insidePodium;
     lower.visible=y<44;
     upper.visible=y>26;
     for(let a of escalators)a.t.visible=y<37&&abs(y-a.y)<22;
     for(let a of lod){
       let h=y-a.y;
       const tenant=a.g.userData.shop;
       // Looking through the atrium, the levels above remain visible.
       // Within the deep side rooms the ceiling cuts the next storey off.
       const limits=tenant&&insidePodium&&abs(x)>24&&abs(z-2)<15;
       a.g.visible=(!limits||h>-.51&&h<6.22)&&h>(a.rise>8?-11.25:-.61)&&h<a.rise&&hypot(x-a.x,z-a.z)<a.radius*(q===0?.87:1);
       if(a.g.visible&&a.g.userData.fitOut){
          a.g.userData.fitOut();delete a.g.userData.fitOut
       }
       a.g.userData.perle103?.(p,q,a.g.visible)
     }
   });
   game.tick(t=>{
     if(!shell.visible)return;
     for(const belt of escalators)moveTreads(belt,t);
     for(let f of tide)f(t)
   })
 }
 function stats(){
   let calls=0,tris=0,bytes=0;const seen=new Set();
   root.traverseVisible(o=>{if(o.geometry){let g=o.geometry;calls++;tris+=(g.index||g.attributes.position).count/3*(o.count??1)}});
   root.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){let g=o.geometry;seen.add(g);for(let k in g.attributes)bytes+=g.attributes[k].array.byteLength;bytes+=g.index?.array.byteLength||0}});
   return [calls,Math.round(tris),+(bytes/1048576).toFixed(2),features.length]
 }
 // Leaf and bark atlas. Each leaf has its own UV frame following the rolled edge
 // and drooping tip. The margins, parallel veins and central rib bend together.
 const nursery=new Map(),greenery=[];
 function plant(kind,x,y,z,size=1,twist=0){
   if(!nursery.has(kind))nursery.set(kind,[]);
   nursery.get(kind).push([x,y,z,size,twist])
 }
 const frondAtlas=R8.canvasTexture(768,768,(ctx,w,h)=>{
   for(let j=0;j<3;j++){
     ctx.save();ctx.translate(256*j,0);
     let c=ctx.createLinearGradient(0,0,256,0);
     for(let [u,k] of [[0,218],[.09,195],[.46,215],[.494,188],[.5,249],[.51,220],[.7,231],[1,210]])c.addColorStop(u,'rgb('+k+','+k+','+k+')');
     ctx.fillStyle=c;ctx.fillRect(0,0,256,h);ctx.beginPath();ctx.rect(0,0,256,h);ctx.clip();
     if(j===2){
       for(let i=0;i<680;i++){
         let a=hash(i,773)*256;
         ctx.fillStyle=i%4?'#43261922':'#f3dfa739';ctx.fillRect(a,hash(i,52)*h,1+hash(i,41)*2,19+hash(i,37)*172)
       }
       for(let i=0;i<12;i++){
         const y=i*64+hash(782,i)*18;
         ctx.fillStyle='#311f147c';ctx.fillRect(0,y,256,6);ctx.fillStyle='#fff9ea91';ctx.fillRect(0,y+6,256,2)
       }
     }else{
       for(let s of sides)for(let i=-24;i<108;i++){
         const y=7.7*i+hash(i+2,s)*2.7,d=(j?63:182)+31*sin(.081*i+s);
         ctx.beginPath();ctx.moveTo(128,y);
         ctx.bezierCurveTo(128+s*31,y+d*.42,128+s*89,y+d*.91,128+s*134,y+d);
         ctx.lineWidth=i%4===0?2.41:1.24;ctx.strokeStyle=i%4===0?'#48531d56':'#122f2033';ctx.stroke();
         ctx.translate(0,1.8);ctx.strokeStyle=i%4===0?'#fff4a883':'#fff1be48';ctx.stroke();ctx.translate(0,-1.8)
       }
       for(let i=0;i<6400;i++){
         ctx.fillStyle=i%2?'#143a1f19':'#fffae219';ctx.fillRect(hash(i,3)*256,hash(5,i)*h,1.25,1.87)
       }
       for(let k=0;k<19;k++)for(let s of sides){
         let v=k*48-86,d=j?73:137;
         ctx.beginPath();ctx.moveTo(128,v);ctx.quadraticCurveTo(128+41*s,v+d*.73,128+129*s,v+d);
         ctx.lineWidth=j?3.5:4.5;ctx.strokeStyle='#637b237b';ctx.stroke();
         ctx.translate(0,3);ctx.lineWidth=j?2.4:3.9;ctx.strokeStyle='#ffffc3c9';ctx.stroke();ctx.translate(0,-3)
       }
       ctx.fillStyle='#ffffbcee';ctx.fillRect(124.5,0,7,h);
       ctx.fillStyle='#65732995';ctx.fillRect(124,0,2,h)
     }
     ctx.restore()
   }
 },'羽状脉 · 蜡质表皮及环纹树皮');
 const leafMat=R8.phong('潮庭 · 叶片散射',0xffffff,26,0x273429,{map:frondAtlas,vertexColors:true});
 leafMat.userData.islandLight=true;
 leafMat.customProgramCacheKey=()=>'mall10-foliage-03';
 leafMat.onBeforeCompile=sh=>{
   sh.uniforms.tideDusk=nightMix;
   sh.fragmentShader='uniform float tideDusk;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     vec3 leafN=inverseTransformDirection(normal,viewMatrix);
     float softSun=abs(dot(leafN,vec3(.37,.78,.45)));
     reflectedLight.directDiffuse*=.71;
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.65,.76,.39)*(.17+.34*softSun);
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.77,.68,.29)*tideDusk*.51;
     reflectedLight.directSpecular*=.44;
   `)
 };
 function botanicalMesh(kind,lod){
   const pts=[],uv=[],co=[],ix=[],color=new T.Color(),f=lod===0,mid=lod===1;
   let seed=1241217,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   function put(p,u,v,c,k){
     pts.push(...p);uv.push(u,v);
     color.set(c);co.push(color.r*k,color.g*k,color.b*k)
   }
   function strip(N,M,fn,c,atlas=1){
     const base=pts.length/3;
     for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
       let u=i/N,v=j/M,k=base+i*(M+1)+j;
       put(fn(u,v*2-1),(atlas+.009+v*.982)/3,.998-u*.996,c,(atlas===2?.67:.53)+.63*u-.073*abs(2*v-1));
       if(i&&j)ix.push(k-M-2,k-1,k,k-M-2,k,k-M-1)
     }
   }
   function branch(path,r0,r1,c,N=6,M=5){
     let t=new V(),r=new V(),b=new V();
     strip(N,M,(u,v)=>{
       let p=path(u),q=path(u+.001),rad=L(r0,r1,u),a=v*PI;
       t.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
       r.set(t.z,0,-t.x);if(r.lengthSq()<.00001)r.set(1,0,0);r.normalize();b.crossVectors(r,t);
       let l=rad*cos(a),h=rad*sin(a);
       return [p[0]+r.x*l+b.x*h,p[1]+r.y*l+b.y*h,p[2]+r.z*l+b.z*h]
     },c,2)
   }
   function blade(root,a,len,rise,drop,width,c,segments,folds,tilt=0,ripple=0,atlas=1){
     const ca=cos(a),sa=sin(a);
     strip(segments,folds,(u,v)=>{
       let s=sin(PI*u),k=width*(.007+.996*Math.pow(max(0,s),atlas?.74:.57))*v;
       k*=1+ripple*.04*sin(18*u+2*v);
       let t=tilt*(u-.23)+.16*sin(5*u+a),r=len*u+.11*width*s*v,v1=k*cos(t);
       const y=root[1]+rise*u-drop*u*u+(.15*len)*s+k*sin(t)-.27*abs(k)-.12*v*k+.056*k*sin(21*u+v);
       return [root[0]+ca*r-sa*v1,y,root[2]+sa*r+ca*v1]
     },c,atlas)
   }
   if(kind==='palm'){
     // Three stems share a root crown. Leaflets are individually tapered,
     // twisted along the rachis, and overlap more towards the frond tip.
     for(let j=0;j<3;j++){
       const a=2.094*j+.711,h=[4.08,2.84,1.94][j],len=[.511,.795,.835][j],u=cos(a)*len,v=sin(a)*len;
       const trunk=k=>[u*(.46*k+.54*k*k),h*k,v*(.46*k+.54*k*k)];
       branch(trunk,.111-.012*j,.056,0x93805e,f?18:6,f?11:6);
       if(f||mid)branch(t=>trunk(.827+t*.193),.082,.048,0x809443,5,7);
       const base=trunk(1);
       for(let i=0;i<12;i++){
         const k=i/11,b=a+i*2.4+.132*cos(i*3),l=.775+1.732*k+.125*sin(i),d=.84+k*1.317,up=1.94-.754*k;
         const f0=t=>[base[0]+l*cos(b)*t,base[1]+up*t-d*t*t+.214*sin(t*PI),base[2]+l*sin(b)*t];
         const col=[0x84a33f,0x547e44,0x689743,0x376643,0x3a794d,0x537d3b][(i+j*3)%6];
         if(f||mid){
           branch(f0,.041,.004,0x8da44f,f?9:5,f?5:3);
           for(let s of sides){
             const count=f?16:9;
             for(let m=0;m<count;m++){
               let t=.083+(m+.31*rand())*.897/count,extent=(.4+.21*k)*(.32+.85*sin(t*PI)**.64)*(.84+.34*rand());
               blade(f0(t),b+s*(1.237-.635*t+rand()*.12),extent,.065*rand()-.093,extent*(.3+.62*t+.284*rand()),
                 (f?.046:.078)*(.57+.67*k+.2*sin(t*PI)),col,f?4:2,f?2:1,s*.68,0,0)
             }
           }
         }else blade(base,b,l,up,d,.28+.074*k,col,4,2,.392,0,0)
       }
     }
   }else if(kind==='border'){
     for(let k=0;k<(f?14:mid?9:5);k++){
       let a=k*2.399;
       blade([0,.028,0],a,.22+.161*rand(),.243+.124*rand(),.061+.212*rand(),.073+.036*rand(),[0x5b8645,0x97b657,0x749c36,0x477548][k%4],f?5:mid?4:3,f?2:1,.68*sin(k))
     }
     if(f||mid)for(let i=0;i<3;i++){
       let x=sin(i*2)*.157,z=cos(i*2)*.157,h=.411-.043*i;
       if(f)branch(t=>[x*t,t*h,z*t],.006,.003,0x677b31,3,4);
       for(let k=0;k<6;k++)blade([x,h-.024*k,z],k*2.4,.051,.064,.033,.034,[0xffdb88,0xfd9762,0xf8c987][i],3,f?2:1,.7)
     }
   }else if(kind==='drape'){
     for(let i=0;i<(f?7:mid?5:4);i++){
       let x=.96*rand()-.48,l=.433+rand()*1.5,a=rand()*6;
       const vine=t=>[x+.074*sin(t*7+a),-.01-t*l,.062+.13*sin(t*3.2+.36*i)+.12*t];
       if(f)branch(vine,.012,.003,0x688338,8,4);
       for(let j=0;j<(f?10:mid?7:4);j++){
         let t=(j+.21)/(f?10:mid?7:4),k=1.19-.52*t;
         blade(vine(t),a+j*2.41,.17*k,-.103*k,.078,.088*k,[0x6d993f,0xa4b850,0x2c6f4a,0x589357][(j+i)%4],f?5:3,f?2:1,.6,1)
       }
     }
   }else{
     let count=f?15:mid?11:7;
     for(let i=0;i<count;i++){
       const k=i/count,a=2.4*i+.34*rand(),d=.17+.385*k,l=.185+.46*k+.14*rand();
       const root=[d*.42*cos(a),.031+.123*(1-k),d*.42*sin(a)];
       const col=[0x20634c,0x609349,0x658c3d,0x8cad4f,0x2d7151,0x387342,0x337451][i%7];
       blade(root,a,l,1.05-.44*k+.18*rand(),.18+.491*k,.086+.075*rand(),col,f?9:mid?5:3,f?4:mid?2:1,.89*cos(i),1)
     }
     if(kind==='bloom')for(let j=0;j<(f?5:mid?4:2);j++){
       const a=j*2.41,h=.684+.631*rand(),d=.17+.281*rand();
       const stem=t=>[cos(a)*t*d,h*t,sin(a)*t*d];
       if(f)branch(stem,.009,.005,0x7b9038,5,4);
       for(let i=0;i<5;i++){
         const u=a+1.257*i;
         blade(stem(1),u,.121,.147,.093,.065,j%3?0xf4a270:0xffefe3,f?5:2,f?2:1,.45)
       }
       if(f)blade(stem(1),a,.023,.14,.047,.026,0xf9c34a,4,2)
     }
   }
   const g=new T.BufferGeometry();g.setIndex(ix);
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();g.computeBoundingSphere();
   return g
 }
 function grow(){
   for(let [kind,positions] of nursery){
     let matrices=positions.map(([x,y,z,s,a])=>new T.Matrix4().makeRotationY(a).scale(new V(s,s,s)).setPosition(x,y,z));
     const batches=[0,1,2].map(level=>{
       const inst=new T.InstancedMesh(botanicalMesh(kind,level),leafMat,positions.length);
       inst.name='庭院 · '+kind+' / '+level;inst.receiveShadow=true;inst.castShadow=kind==='palm'&&level<2;inst.frustumCulled=false;
       inst.count=0;inst.instanceMatrix.setUsage(T.DynamicDrawUsage);shell.add(inst);return inst
     });
     greenery.push({kind,batches,positions,matrices,range:kind==='palm'?14:kind==='border'?4.81:6.4})
   }
   nursery.clear()
 }
 let leafView=null;
 function plantLOD(x,y,z,q){
   if(leafView&&leafView[3]===q&&abs(x-leafView[0])+abs(y-leafView[1])+abs(z-leafView[2])<.82)return;
   leafView=[x,y,z,q];
   const distantBed=(u,h,w)=>abs(y-h)>7.2||(x-u)**2+(z-w)**2>480;
   const inside=y<32&&abs(x)<37&&z> -24&&z<25.9;
   for(let {kind,batches,positions,matrices,range} of greenery){
     const limit=(q===0?.61:q===1?.84:1)*range,mid=limit*(kind==='palm'?2.07:2.95);
     for(let b of batches)b.count=0;
     for(let i=0;i<positions.length;i++){
       let [u,h,w]=positions[i];
       if(inside&&h>=37||y>43&&h<28||inside&&w>27.7&&z<17||inside&&h>32&&abs(u)>21)continue;
       if(kind==='border'&&distantBed(u,h,w))continue;
       if(kind!=='palm'&&inside&&abs(h-y)>11&&abs(w-5)>13)continue;
       if(kind!=='palm'&&y>38&&z< -7.5&&abs(h-y)>9.8)continue;
       if(kind!=='palm'&&h<32&&y<32&&w<27&&abs(u)>20&&abs(y-h)>8.1)continue;
       let d=(x-u)**2+(y-h)**2+(z-w)**2;
       let batch=batches[d<limit*limit?0:d<mid*mid?1:2];batch.setMatrixAt(batch.count++,matrices[i])
     }
     for(let b of batches){b.visible=!!b.count;b.instanceMatrix.needsUpdate=true}
   }
 }
 function pot(m,x,y,z,r,tall=0){
   const y0=y+.13,h=.56+r*.184;
   m.disc(x,y+.081,z,r*.85,.143,bronze,metal,24);
   const outer=disk(x,z,r,r,26),base=disk(x,z,r*.885,r*.885,26);
   flange(m,base,outer,y0,pearl,stone,h-.13);
   band(m,outer,y+h,.043,gold,metal);
   m.disc(x,y+h,z,r-.026,.07,0x372f26,flat,26);
   shadow(x,y,z,r*1.72,r*1.72);
   inside(x,z,r*1.73,r*1.73,y,y+h+.098,'planter');
   band(m,disk(x,z,r*.889,r*.889,26),y+.136,.022,champ,light);
   if(r>.8){
     const count=Math.floor(11*r);
     for(let i=0;i<count;i++){
       const a=i*TAU/count;
       plant('border',x+r*.861*cos(a),y+h+.042,z+r*.861*sin(a),.784+.32*hash(x|0,i),i*1.712)
     }
   }
   if(tall)plant('palm',x,y+h,z,tall,x*.63);
   for(let i=0;i<8;i++)plant(i%3?'sedge':'bloom',x+r*.557*cos(i*.79),y+h,z+r*.557*sin(i*.79),r*(.54+.36*hash(i,x|0)),i)
 }
 function boxGarden(m,x,y,z,w,d,h=.79,tree=0){
   pad(m,x,y,z,w,.14,d,.44,bronze,metal,4);
   pad(m,x,y+.14,z,w,h-.14,d,.44,pearl,stone,4);
   pad(m,x,y+h,z,w-.134,.041,d-.142,.42,0x525334,flat,4);
   shadow(x,y,z,w*.83,d*1.045);inside(x,z,w-.043,d-.043,y,y+h,'planter');
   let N=Math.ceil(w*d/.85);
   for(let i=0;i<N;i++){
     let u=hash(i+18,x*73|0),v=hash(x+z|0,i);
     plant(i%5?'sedge':'bloom',x+(u-.5)*(w-.33),y+h,z+(v-.5)*(d-.31),.62+.48*hash(i,61),i*1.25)
   }
   if(tree)plant('palm',x,y+h,z,tree,x*.67)
 }
 function archGarden(m,far){
   for(let s of sides){
     for(let x of [11.21,20.59,26.29]){
       boxGarden(m,s*x,-.257,30.742,4.18,1.91,.816,x===20.59?1.41:.896)
     }
     for(let i=0;i<4;i++){
       let x=s*(13.65+i*5.25);
       m.panel(x,-.185,31,4.87,.177,5.35,0xdac8ac,stone);
       for(let j=0;j<4;j++)m.panel(x,-.091,29.16+j*1.22,4.867,.011,.023,bronze,metal)
     }
     for(let j=1;j<=5;j++){
       let y=j*H,x=s*(14+9.63*(.5+.5*sin(j*1.9+s)));
       pad(m,x,y-.041,28.02,9.3,.497,1.61,.447,pearl,stone,5);
       for(let i=0;i<10;i++){
         let u=x+i*.91-4.1;
         plant('sedge',u,y+.42,28.575,.79+hash(j,i)*.272,i);
         if(i%3)plant('drape',u,y+.414,28.851,.65+.629*hash(i,j))
       }
       far.panel(x,y+.393,28.495,9,.927,.69,0x56734e,flat)
     }
   }
 }
 function lensRoof(m,far){
   const p=voidLine(6),Y=H*6;
   // The survey rings and the diagonals are shared with the landing skin.
   // Marine-aluminium purlins seat directly on the radial box rafters.
   const line=[];
   both(p,(a,b)=>{
     let n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/2.3);
     for(let j=0;j<n;j++)line.push(interp(a,b,j/n))
   });
   const bands=8,glazing=Skins10.create(X,F,Z,.117);
   function node(i,j){
     const u=j/bands,k=1-.872*u,[x,z]=line[(i+line.length)%line.length];
     return [x*k,Y+.39+4.793*(1-k*k),7+(z-7)*k]
   }
   const shift=(p,u)=>[p[0],p[1]+u,p[2]];
   const stations=line.length;
   const eaves=round(0,7,32.21,20.21,6.105,9);
   const inner=round(0,7,31.62,19.62,5.81,9);
   band(m,eaves,Y-.587,.974,0xd2d3ce,flat);
   band(m,inner,Y-.781,1.151,0xaa8869,wood);
   flange(m,inner,eaves,Y+.369,bronze,metal,.018);
   flange(m,eaves,inner,Y-.581,warmGrey,flat,-.201);
   band(m,round(0,7,31.605,19.605,5.803,9),Y-.762,.074,blackened,metal);
   band(far,p,Y,.39,bronze,flat);
   // Loft the four sides of each member. Its upper seat follows the pane
   // exactly, with a wider boot at the eaves and a fine exposed cap.
   function spline(i,j,tail,wide,depth){
     const a=node(i,j),b=node(i+tail,j+(tail?0:1));
     const len=hypot(b[0]-a[0],b[2]-a[2]),x=(b[2]-a[2])/len,z=(a[0]-b[0])/len;
     const section=(p,k)=>[[p[0]-x*wide,p[1]+.019,p[2]-z*wide],
       [p[0]+x*wide,p[1]+.019,p[2]+z*wide],[p[0]+x*wide,p[1]-k,p[2]+z*wide],
       [p[0]-x*wide,p[1]-k,p[2]-z*wide]];
     const A=section(a,depth),B=section(b,depth);
     for(let k=0;k<4;k++){
       const l=(k+1)%4;
       const warm=wide>.072&&k===2;
       m.face(A[k],B[k],B[l],A[l],warm?oak:k===0?0x9caaa9:wide>.072?pearl:0x718583,warm?wood:metal)
     }
   }
   for(let i=0;i<stations;i++)for(let j=0;j<bands;j++){
     let a=node(i,j),b=node(i+1,j),c=node(i+1,j+1),d=node(i,j+1);
     m.face(a,b,c,d,0xb7dcdf,skylight);glazing(a,b,c,d);
     const major=i%3===0;
     spline(i,j,1,j===0?.109:.033,j===0?.206:.082);
     spline(i,j,0,major?.086:.033,major?.261:.099);
     if(j===0&&major){
       m.panel(a[0],Y+.236,a[2],.234,.302,.237,silver,metal);
       m.panel(a[0],Y+.123,a[2],.275,.069,.274,blackened,metal)
     }
     if(j===bands-1){
       const tip=[0,c[1],7];
       spline(i,bands,1,.087,.227);
       m.face(c,d,tip,tip,0xd2e1e6,skylight);glazing(c,d,tip);
       far.face(c,d,tip,tip,0x7ab8bb,shade)
     }
     if(major&&j%2===0)far.pole(a,node(i,j+2),.086,silver,flat,4);
     far.face(a,b,c,d,0x80a39d,shade)
   }
   // The moving shell has an eccentric pivot, centred over the basin.
   // Four fixed stays rise to real major rib nodes, not a common flat plane.
   for(let [u,w] of [[-5.1,2.1],[5.1,2.1],[5.1,8.1],[-5.1,8.1]]){
     let best=Infinity,foot;
     for(let i=0;i<stations;i+=3)for(let j=2;j<7;j++){
       const p=node(i,j),d=hypot(p[0]-u,p[2]-w);
       if(d<best){best=d;foot=p}
     }
     m.disc(foot[0],foot[1]-.274,foot[2],.123,.193,bronze,metal,10);
     m.pole(shift(foot,-.332),[0,34.69,4.14],.044,blackened,metal,7)
   }
   m.disc(0,34.536,4.14,.314,.415,silver,metal,20);
   m.disc(0,34.324,4.14,.37,.084,bronze,metal,20);
   m.disc(0,34.175,4.14,.139,.231,blackened,metal,14);
   for(let s of sides){
     boxGarden(m,21*s,Y,5.21,2.86,10.3,.59,1.16);
     boxGarden(m,31*s,Y,16.82,5.67,3.6,.69,1.51);
     boxGarden(m,33.86*s,Y,-6,3.8,11,.78,1.56);
     for(let j=0;j<6;j++){
       let x=s*(4.41+4.44*j),z=23.73+.89*sin(j);
       boxGarden(m,x,Y,z,3.92,1.47,.713,j%2?.725:0)
     }
     for(let j=0;j<4;j++)far.panel(s*(9.31+j*6.39),Y+.52,24,6.19,1.026,1.68,0x60835a,flat)
   }
 }
 // Kinetic mobile above the tide pool. Each lamella is cupped in two directions.
 const mode={shift:0,speed:.097};
 function pearlCourt(m){
   const z=4.14;
   for(let j=0;j<4;j++){
     let r=4.22+j*1.597;
     flange(m,disk(0,z,r,r,80),disk(0,z,r+.043,r+.043,80),.009,j===0?gold:bronze,metal)
   }
   m.disc(0,.187,z,3.731,.364,0x637e73,stone,72);m.disc(0,.415,z,3.642,.109,gold,metal,72);
   m.disc(0,.471,z,3.543,.063,0x387e7a,metal,72);m.disc(0,.559,z,3.574,.064,0x7bb6ba,glass,72);
   shadow(0,0,z,5.86,5.86);
   for(let j=0;j<6;j++)inside(0,z,7.152,1.954,0,.55,'stage',PI*j/6);
   const g=group('潮贝 · 风动装置',live,0,0,z),q=model(g,false);
   // A driven spiral takes the individual suspension lines. Radial stays
   // transfer their load to the rotating half of the bearing.
   const bearing=[0,33.991,0];
   q.disc(0,bearing[1],0,.35,.171,champ,metal,20);
   // A finite, double-skinned lamella. Shared vertices retain the soft
   // change in highlight from the leading edge to the crown of the fold.
   const U=12,VN=4,layer=(VN+1)*(U+1),faces=[];
   const skin=new T.BufferGeometry(),sample=new T.BufferAttribute(new Float32Array(layer*6),3);
   for(let i=0;i<U;i++)for(let j=0;j<VN;j++){
     const a=(VN+1)*i+j,b=a+VN+1;
     faces.push(a,b,b+1,b+1,a+1,a,a+layer,b+1+layer,b+layer,a+layer,a+1+layer,b+1+layer)
   }
   skin.setAttribute('position',sample);skin.setIndex(faces);
   let previous;
   for(let i=0;i<74;i++){
     let t=i/73,a=t*PI*5.39,r=2.16+2.06*t+1.07*cos(t*12.55),ht=2.41+t*26.52;
     const c=[0xb7d0cf,0xc2a581,0xebdfc9,0xb4cbd1,0x498587,0xece8dd][i%6];
     function leaf(u,v){
       const d=a+u*.593,k=sin(u*PI),w=k*v,
           reach=r+w*(.791+t*.25)+k*.684;
       return [reach*cos(d),ht+sin(u*PI*2)*.59+k*1.41+w*.72+.253*w*w,reach*sin(d)]
     }
     for(let j=0;j<=U;j++){
       for(let k=0;k<=VN;k++){
         const n=j*(VN+1)+k,u=.001+.998*j/U;
         const a=leaf(u,k*.5-1);
         sample.setXYZ(n,...a);sample.setXYZ(n+layer,a[0],a[1]-.036,a[2])
       }
     }
     skin.computeVertexNormals();
     q.primitive(skin,0,0,0,1,1,1,c,i%3?metal:flat);
     const pin=n=>[sample.getX(n),sample.getY(n),sample.getZ(n)];
     for(let j=0;j<U;j++)for(let s of [0,VN]){
       const n=j*(VN+1)+s,k=n+VN+1;
       q.face(pin(n),pin(k),pin(k+layer),pin(n+layer),0xc6ae87,metal)
     }
     const anchor=pin(5*(VN+1)+2),socket=[anchor[0],31.648+.651*t,anchor[2]];
     q.pole(anchor,socket,.0098,bronze,metal,3);
     if(previous)q.pole(previous,socket,.051,silver,metal,5);
     if(i%8===0||i===73)q.pole(socket,bearing,.032,bronze,metal,6);
     previous=socket
   }
   skin.dispose();
   // The stepped brass water weir sits on one translucent inner drum.
   spun(q,0,.563,0,[[1.876,0],[1.566,.349],[.693,1.185],[.092,1.19]],0x759a95,glass,44);
   for(let i=0;i<11;i++){
     let h=.64+i*.115,r=1.91-.121*i;
     q.hoop(0,h,0,r,.026,i%3?gold:champ,i%3?metal:light,'y',36)
   }
   q.end();tide.push(t=>{g.rotation.y=t*mode.speed+mode.shift});
   for(let s of sides){
     pot(m,s*8.36,0,6.1,1.91,1.52);
     pot(m,s*7.77,0,-3.24,1.25,.88);
     for(let n=1;n<6;n++){
       let y=H*n;
       for(let x of [4.23,8.12]){
         const u=s*x;
         pad(m,u,y,-7.52,3.86,.64,.995,.318,0xc6ac84,stone,4);
         inside(u,-7.52,3.868,.99,y,y+.68,'planter');
         for(let j=0;j<5;j++){
           let px=u+(j-2)*.713;
           plant(j%2?'sedge':'bloom',px,y+.611,-7.433,.66+.54*hash(n,j),j*.82);
           plant('drape',px,y+.581,-6.942,.53+.34*hash(j,n),.08)
         }
       }
     }
     // Three rising audience terraces, divided by a clear, straight lift approach.
     for(let j=0;j<3;j++){
       let x=s*3.71,w=4.52+j*.354,k=-1.11-j*1.26,y=.217+j*.203;
       pad(m,x,0,k,w,y,1.26,.397,reed,wood);
       slab(x,k,w,1.24,y,y);
       pad(m,x,y,k-.21,w-.91,.133,.678,.234,s>0?jade:0x884f45,cloth);
       slab(x,k-.21,w-.91,.675,y+.133,.127);
       m.panel(x,y-.055,k+.643,w-.752,.024,.026,champ,light)
     }
     action(0,s*3.77,.061,'潮声小剧场 · 入座看潮贝',()=>theatre(s),2.019);
     action(0,s*4.685,z,'风动装置 · 切换潮速',()=>{
       let next=mode.speed<.2?.451:.097;
       mode.shift+=state.time*(mode.speed-next);mode.speed=next;
       toast(next>.2?'涨潮 · 叶片随风加速':'平潮 · 缓缓回旋')
     },1.734)
   }
 }
 function theatre(s){
   const session={kind:'rest9',title:'潮声小剧场',pad:true,buttons:[
     ['KeyE','起身',()=>Trips.leave(true),'main'],
     ['Space','拍照',()=>Trips.snapshot('潮声小剧场')]
   ]};
   session.tick=(dt,j)=>{session.pan+=j.h*dt;session.tilt=clamp(session.tilt+j.v*dt,-.74,.72);Trips.status('潮贝 · 七十四枚风叶','拖动环顾，空格拍照，按 E 起身')};
   session.lens=t=>Trips.camera(X+3.66*s,F+1.77,Z-3.26,PI+s*.462+session.pan,.528+session.tilt,65);
   Trips.begin(session)
 }
 // The stone cap finishes at .767. The stepped inserts share exact
 // elevations with their SKUs, including the joint below the felt liner.
 const shelfLift=level=>level===4?.144:level===3?.078:0;
 function inserts(fabric,front){
   if(fabric)return [-1,0,1].map(i=>({x:i*1.125,w:1.095,h:.797}));
   return front?[{x:-.85,w:1.677,h:.839},{x:.425,w:.826,h:.951},{x:1.275,w:.826,h:.81}]:
       [{x:-1.275,w:.826,h:.889},{x:-.425,w:.826,h:.811},{x:.85,w:1.677,h:.915}]
 }
 // Joinery is detailed in section. All merchandise retains the catalogue's
 // measured shelf heights; only the supporting furniture and light change.
 const trades=['drape','porcelain','optics','light','roast','bread','porcelain','mineral',
   'surf','drape','trek','optics','light','porcelain','tea','drape',
   'light','mineral','timber','edition','bread','grill','roast','grill'];
 const programme=[
   '版型室 · 海风衬衣','拾贝与纸艺','对焦实验台','夜灯与黄昏',
   '手冲与意式','面团醒发室','果酱与明信片','闻香与洗护',
   '浪板与潜水','海岸亚麻','山径轻装','海上取景',
   '玻璃灯与星图','白瓷与花器','山茶品鉴','珊瑚纹印花',
   '热弯玻璃','冷制海盐皂','榫接样品室','小版画与套色',
   '麦香出炉','今日海味','莓果甜品','现榨与轻食'
 ];
 const foodTrade=t=>['roast','grill','bread','tea'].includes(t);
 const precisionTrade=t=>['optics','light','edition'].includes(t);
 function island(q,id,x,z){
   const t=trades[id],[c,p]=identities[id],front=z>0;
   const end=front?1:-1;
   if(t==='drape'||t==='timber'||t==='edition'){
     // Trestles on inset skids. The open centre lets the daylight through.
     for(let s of sides){
       let u=x+s*1.309;
       q.panel(u,.031,z,.231,.062,.924,bronze,metal);
       for(let f of sides)q.panel(u,.369,z+f*.263,.173,.696,.115,t==='edition'?c:oak,wood,0,[f*-.313,0,0])
     }
     q.panel(x,.23,z,2.791,.098,.089,c,metal);
     q.panel(x,.666,z,3.704,.094,.894,p,wood);
     pad(q,x,.71,z,3.946,.057,1.014,.159,t==='drape'?oak:c,wood,2)
   }else if(t==='surf'||t==='trek'||precisionTrade(t)){
     const b=t==='surf'||t==='trek';
     for(let s of sides){
        const u=x+s*(b?1.196:1.004);
        if(b){
           q.panel(u,.36,z,.309,.72,.822,front?linenBlue:c,flat,0,[0,0,-s*.271]);
           q.panel(u+s*.074,.039,z,.434,.078,.844,blackened,metal)
        }else{
           q.panel(u,.065,z,.97,.13,.779,pewter,metal);
           q.panel(u,.405,z,.771,.554,.632,c,metal);
           plane(q,u,.173,z+.318,.712,.463,ink,flat);
           for(let j=0;j<4;j++)plane(q,u,.195+j*.032,z+.321,.583,.011,pewter,metal)
        }
     }
     q.panel(x,.684,z,3.902,.131,.915,b?oak:silver,b?wood:metal);
     q.panel(x,.756,z,3.937,.022,.991,c,metal)
   }else if(foodTrade(t)){
     // Chilled cases with a recessed plinth and inset grille.
     const pastry=t==='bread'||id===22;
     q.panel(x,.064,z,3.634,.128,.879,blackened,metal);
     pad(q,x,.118,z,3.896,.584,.965,pastry?.112:.34,pastry?oak:c,pastry?wood:flat,3);
     const width=pastry?1.16:1.36;
     for(let k of sides){
        plane(q,x+k*.768,.194,z+.485,width,.391,bronze,metal);
        plane(q,x+k*.768,.211,z+.49,width-.034,.356,pastry?p:ink,pastry?wood:metal);
        if(!pastry)for(let j=0;j<6;j++)plane(q,x+k*.768,.231+j*.058,z+.493,width-.066,.016,gold,metal)
     }
     pad(q,x,.695,z,3.967,.072,1.002,pastry?.129:.327,pearl,stone,3)
   }else{
     // Two wheel-thrown ceramic drums carrying a thin terrazzo slab.
     for(let s of sides){
       const u=x+s*1.044;
       spun(q,u,0,z,[[.416,0],[.417,.087],[.296,.17],[.333,.556],[.431,.682]],s===end?p:c,t==='mineral'?stone:flat,12)
     }
     pad(q,x,.682,z,3.948,.085,1.013,.428,pearl,stone,3)
   }
 }
 function boutique(q,t,x,z,c){
   // Tall shop goods are open on all sides. Only the food counters carry
   // sneeze guards, and the free edge is folded back towards the server.
   if(foodTrade(t)){
     for(let k of sides){
       const u=x+k*1.764;
       q.face([u,.767,z-.379],[u,.767,z+.429],[u,1.437,z+.429],[u,1.437,z-.192],sea,glass);
       q.panel(u,1.105,z+.428,.021,.672,.023,bronze,metal)
     }
     plane(q,x,.767,z+.431,3.529,.672,sea,glass);
     q.panel(x,1.439,z+.117,3.543,.012,.633,0xacc9c4,glass);
     q.panel(x,1.444,z-.19,3.54,.029,.043,gold,metal)
   }else if(t==='optics'||t==='edition'){
     // Folded steel end stops on the bench. Leave the front entirely open.
     for(let k of sides)q.panel(x+k*1.768,.806,z,.069,.079,.839,silver,metal)
   }else if(t==='drape'||t==='timber'){
     for(let k of sides){
       q.panel(x+k*.846,.622,z+.389,1.589,.146,.131,c,wood);
       q.panel(x+k*.846,.635,z+.478,.277,.022,.043,gold,metal)
     }
   }
 }
 // Thin shells with separate stepped diffusers. Stems always meet the
 // ceiling, or the canopy in shops with a lowered soffit.
 function pendant(q,x,z,h,r,t,c,ceiling=4.87){
    q.panel(x,(h+ceiling)/2,z,.018,ceiling-h,.018,bronze,metal);
    const ring=t==='optics'||t==='edition',cone=t==='roast'||t==='tea'||t==='grill';
    if(ring){
      const loop=disk(x,z,r,r,20),inner=disk(x,z,r*.81,r*.81,20);
      band(q,loop,h,.142,c,metal);band(q,inner,h,.142,bronze,metal);
      flange(q,loop,inner,h,champ,light);
      for(let k of sides)q.pole([x,h+.434,z],[x+k*r*.896,h+.116,z],.008,bronze,metal,4)
    }else{
      const rows=cone?[[r,0],[r,.035],[.86*r,.091],[.31*r,r*.785],[.078,r*.803]]:
        [[r*.618,.015],[r,.149],[r,.218],[r*.799,r*.88],[r*.344,r*1.19],[.057,r*1.22]];
      spun(q,x,h,z,rows,c,cone?metal:cloth,14);
      q.disc(x,h+.012,z,r*(cone?.955:.633),.023,champ,light,14);
      q.disc(x,h+r*(cone?.83:1.26),z,.074,.094,bronze,metal,8)
    }
 }
 function showcaseLights(q,t,c){
    if(t==='drape'||t==='mineral'||t==='porcelain'){
      for(let s of sides)for(let k=0;k<2;k++)pendant(q,s*(1.428+.346*k),-.24+k*.46,3.068+.359*k,.324-.079*k,t,k?warmGrey:pearl);
    }else if(precisionTrade(t)){
      for(let k of sides)pendant(q,k*1.091,.116,3.176+k*.162,.812,t,c)
    }else if(foodTrade(t)){
      for(let k=-1;k<=1;k++)pendant(q,k*1.523,-.077,2.741+.26*(k===0),.38,t,t==='roast'?0xd3986d:t==='bread'?cream:gold)
    }else{
      for(let k of sides){
        q.panel(1.26*k,4.268,-.561,.032,1.164,.032,steel,metal);
        q.panel(1.26*k,3.675,-.561,1.484,.081,.094,bronze,metal);
        for(let j of sides){
           let x=1.26*k+j*.532;
           q.disc(x,3.532,-.561,.126,.224,c,metal,9);
           q.disc(x,3.419,-.561,.097,.009,cream,light,9)
        }
      }
    }
    // Suspended lighting marks just the two window sides, with the heads
    // above the merchandise and no cables in the customer sightline.
    if(foodTrade(t)||t==='drape'||t==='light'||t==='optics')for(let s of sides){
      pendant(q,4.71*s,4.11,2.724,t==='optics'?.638:.386,t,t==='optics'?ink:cream,4.671)
    }
 }
 function saleDesk(q,id){
   const [c,p]=identities[id],t=trades[id];
   if(t==='drape'||t==='edition'||t==='timber'){
     const fabric=t==='drape';
     for(let s of sides){
       q.panel(s*1.636,.073,0,.808,.146,.919,bronze,metal);
       q.panel(s*1.636,.526,0,.75,.776,.875,fabric?reed:c,wood);
       for(let i=0;i<3;i++){
          const u=s*1.636,h=.291+i*.245;
          plane(q,u,h-.113,.442,.705,.217,p,wood);
          q.panel(u,h,.46,.197,.03,.045,gold,metal)
       }
     }
     q.panel(0,.597,.372,2.596,.594,.13,c,fabric?cloth:flat);
     q.panel(0,.91,0,4.167,.16,1.087,oak,wood);
     pad(q,0,.979,0,4.317,.067,1.221,.12,fabric?travertine:oak,fabric?stone:wood,3)
   }else if(precisionTrade(t)||t==='surf'||t==='trek'){
     const lens=t==='optics'||t==='light';
     pad(q,0,0,0,3.381,.142,.857,.151,ink,metal,3);
     pad(q,0,.142,0,3.64,.715,.983,.169,c,lens?metal:wood,3);
     for(let s of sides)for(let i=0;i<4;i++)plane(q,s*(1.183+i*.099),.226,.494,.034,.588,lens?silver:apricot,metal);
     pad(q,0,.857,0,4.136,.101,1.149,.129,lens?steel:reed,lens?metal:wood,3);
     pad(q,0,.958,0,4.342,.088,1.227,.191,lens?ink:oyster,lens?flat:stone,3)
   }else{
     const food=foodTrade(t);
     pad(q,0,0,0,3.827,.117,.987,.465,bronze,metal,4);
     pad(q,0,.117,0,4.176,.819,1.131,.52,food?c:p,food?flat:stone,5);
     if(food){
        for(let s of sides)for(let j=0;j<5;j++)q.panel(s*(1.013+.121*j),.528,.567,.063,.733,.061,t==='roast'?oak:gold,t==='roast'?wood:metal)
     }else pad(q,0,.164,.297,2.122,.717,.566,.174,c,metal,3);
     pad(q,0,.936,0,4.241,.053,1.184,.54,gold,metal,4);
     pad(q,0,.989,0,4.362,.057,1.216,.54,food?cream:pearl,stone,4)
   }
 }


 function boutiqueEnd(m,s,x,c,id){
   // A continuous side return meets the shelf gable. Shadow gaps are
   // stopped short of the window so they never read across a shop opening.
   m.panel(s*7.664,2.332,.367,.049,4.424,7.688,0xcab395,wood);
   for(let j of [-1,1]){
     m.panel(s*7.623,2.312,.402+j*3.633,.047,4.33,.036,bronze,metal);
     m.panel(s*7.627,2.298+j*2.146,.386,.074,.049,7.294,blackened,metal)
   }
   m.panel(s*7.578,4.457,.389,.115,.187,7.38,c,flat);
   m.panel(s*7.598,4.537,.389,.062,.046,7.214,champ,light);
   const t=trades[id],p=identities[id][1],tech=precisionTrade(t),food=foodTrade(t);
   // Different head profiles above the shelving. The beam sits in front
   // of the existing service cavity, not inside it.
   m.panel(x,3.675,-4.624,4.312,.142,.688,tech?silver:oak,tech?metal:wood);
   if(t==='drape'||t==='mineral'||t==='porcelain'){
      arcFace(m,(k,h)=>[x+(k-.5)*4.397,h?4.76:3.721+.65*sin(k*PI),-4.236],20,p,stone);
      arcFace(m,(k,h)=>[x+(k-.5)*4.395,3.72+.65*sin(k*PI),-4.237-h*.184],20,gold,metal)
   }else if(food){
     for(let j=-7;j<=7;j++)m.panel(x+j*.269,4.182,-4.304,.142,.816,.209,j%2?p:oak,wood,0,[0,.197,0])
   }else{
     if(s===(id%2?1:-1)){
       m.panel(x,4.126,-4.329,4.268,.911,.194,c,flat);
       for(let j of sides)plane(m,x+j*1.989,3.772,-4.227,.044,.729,gold,metal)
     }else{
       // Diffuse back reflector over the other run. There is no blank
       // second sign: fins turn down towards the sample below.
       for(let j=0;j<4;j++)m.panel(x,3.841+j*.18,-4.281,4.151,.059,.266,p,metal,0,[.338,0,0])
     }
   }
 }
 function cashDetail(q,x,y,z){
   q.panel(x,y+.265,z+.029,.402,.237,.003,0x294844,metal,0,[-.198,0,0]);
   for(let j=0;j<4;j++){
     let u=y+.192+j*.045,k=z+.05-.009*j;
     q.panel(x-.052,u,k,.186-.029*(j%2),j===3?.018:.009,.004,j===3?gold:cream,light);
     q.panel(x+.117,u,k,.057,.011,.005,j===3?champ:sea,flat)
   }
   q.panel(x-.143,y+.354,z+.012,.052,.013,.006,gold,metal)
 }
 // Retail fit-out. Local +Z faces the concourse. All divider footprints
 // are registered in the same rotated frame as the shopfront catalogue.
 const claret=0x904f49,storm=0x364b56,oyster=0xe6e1d6,linenBlue=0x809baa,pewter=0x817f77,
    travertine=0xcdbdaa,quartz=0xe2d9cb,apricot=0xcf9773,umber=0x695041;
 const identities=[
   [0x6c6961,0xcab399],[0x365766,0xb5c7c2],[0x213b56,0xacc0c7],[0x705441,0xc4a183],
   [0x355a53,0xc5b298],[0x8e6048,0xe2c8a2],[0x934e54,0xd6a79a],[0x586862,0xd8d1bf],
   [0x365872,0x8bb5be],[0x786859,0xd2c6ae],[0x425950,0xaaa988],[0x2f464b,0x859ca9],
   [0x394363,0xa9acbd],[0x928069,0xeee6d6],[0x526551,0xc1b691],[0x714651,0xd1a7a1],
   [0x326567,0xb1cfc7],[0x8b7568,0xd6c7ae],[0x806345,0xc8aa82],[0x365568,0xbcc7c7],
   [0x956646,0xc7b298],[0x71443c,0xc9a99a],[0x945c53,0xdeb5a5],[0x4b6656,0xb4be96]
 ];
 function plane(q,x,y,z,w,h,c,mat=flat){
    q.face([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,mat)
 }
 function ledge(q,x,y,z,w,d,c,mat=stone){
    q.face([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,mat)
 }
 function arcFace(q,get,n,c,mat=wood){
   for(let j=0;j<n;j++){
     let a=j/n,b=(j+1)/n;
     q.face(get(a,0),get(b,0),get(b,1),get(a,1),c,mat)
   }
 }
 function panelCurve(q,x,y,z,r,angle,sweep,h,depth,c,mat=wood,steps=10){
   const p=(t,d,u)=>[x+(r+d)*cos(angle+t*sweep),y+h*u,z+(r+d)*sin(angle+t*sweep)];
   for(let d of [0,depth])arcFace(q,(t,u)=>p(t,d,u),steps,c,mat);
   arcFace(q,(t,d)=>p(t,d*depth,1),steps,c,mat);
   for(let t of [0,1])q.face(p(t,0,0),p(t,depth,0),p(t,depth,1),p(t,0,1),c,mat)
 }
 // A family of portals cut out of deep storefront heads. Different
 // entrance sections suit fabric, darkrooms, galleries and dining.
 function storefront(m,g,index,n,x,s,k){
   const [body,trim]=identities[index];
   const roundHead=[0,1,4,5,7,9,13,14,16,20,22].includes(index);
   const thin=[2,8,10,11,15,18,21].includes(index);
   const w=1.731,z=6.104;
   const path=t=>{
     const u=2*t-1,h=roundHead?2.494+.992*sqrt(max(0,1-u*u)):thin?3.327:3.429-.46*abs(u)**3;
     return [w*u,h,z]
   };
   const count=roundHead?22:thin?1:10;
   arcFace(m,(u,d)=>{const p=path(u);return [p[0],d?3.763:p[1],z]},count,body,flat);
   arcFace(m,(u,d)=>{const p=path(u);return [p[0],p[1],z-d*.694]},count,trim,wood);
   arcFace(m,(u,d)=>{const p=path(u);return [p[0],p[1]+d*.054,z+.012]},count,gold,metal);
   for(let s of sides){
     const low=path(s===1?1:0)[1],u=s*1.798;
     m.panel(u,low/2,z-.35,.135,low,.706,trim,wood);
     plane(m,u,.064,z+.01,.039,low-.059,bronze,metal);
     m.panel(u+s*.45,1.796,z-.313,.774,3.592,.539,body,flat);
     m.panel(u+s*.816,1.79,z-.221,.051,3.58,.598,gold,metal);
     const X=s*7.252;
     m.panel(X,1.837,z-.383,.782,3.681,.65,trim,stone);
     for(let k=0;k<3;k++)plane(m,X+s*(k-1)*.132,.062,z-.053,.028,3.56,k===1?brassColor(index):body,metal);
     if(thin){
       const a=s*4.713;
       m.panel(a,3.362,z-.219,4.182,.457,.431,ink,metal);
       plane(m,a,3.084,z,4.149,.039,champ,light)
     }
     // Contact here follows the actual 70 cm returns, not the centre
     // of the viewing pane. Leave the centre unobstructed for both users.
     const rear=5.753;
     g(s*2.026,rear,.584,.681,3.54);
     g(X,rear,.77,.637,3.673)
   }
   // The arch drops below the sign. Each short return also protects
   // a jetpack approach, leaving the full standing-height opening.
   for(let j=0;j<8;j++){
     const a=path(j/8),b=path((j+1)/8);
     inside(x-5.748*s,(k?-6:10)+s*(a[0]+b[0])*.5,.693,b[0]-a[0],H*n+min(a[1],b[1]),H*n+4.874,'lintel')
   }
   ledge(m,0,.024,5.824,3.413,.551,bronze,metal);
   ledge(m,0,.025,5.8,3.4,.471,trim,stone)
 }
 function brassColor(index){return index%2?gold:silver}
 function shopRooms(m,seat,index,key,counter=m){
   const [col,paper]=identities[index],fabric=key==='wear',coffee=index===4;
   // Split the display islands into two browsable bays. Merchandise can
   // still be reached from both shopping sides of the outer vitrine.
   for(let s of sides){
     const high=(index+(s===1?1:0))%3;
     const len=high===2?3.18:3.763,x=s*(7.618-len/2),z=1.838;
     const h=high===0?2.141:high===1?3.481:1.119;
     m.panel(x,h*.5,z,len,h,.206,paper,high===2?stone:wood);
     m.panel(x,.074,z,len+.021,.148,.259,col,metal);
     m.panel(x,h+.042,z,len+.022,.084,.273,gold,metal);
     // Upper band admits side light through reeds or acid-etched glass.
     if(high===2){
       m.panel(x,2.137,z,len-.11,1.963,.056,linenBlue,shade);
       for(let k of sides)m.panel(x+k*(len/2-.056),2.185,z,.071,2.018,.139,bronze,metal);
       m.panel(x,3.151,z,len,.082,.14,col,metal)
     }else{
       for(let k=0;k<7;k++){
          const u=x+s*(len/2-.182-.174*k);
          m.panel(u,h+.137+(4.71-h)/2,z,.057,4.815-h,.124,reed,wood,0,[0,s*.422,0])
       }
     }
     seat(x,z,len,.264,high===2?3.201:4.787);
     const X=s*6.881;
     // Lines of light terminate at slot diffusers under the ceiling.
     m.panel(X,4.421,.142,.119,.927,8.573,col,wood);
     m.panel(X-s*.096,4.344,.121,.088,.036,8.464,white,light);
     m.panel(X-s*.15,4.198,.142,.055,.276,8.491,bronze,metal);
     ledge(m,s*4.71,.007,1.884,5.591,6.816,high===0?0xc3b29e:high===1?0xb6b3ab:0xc5b8a6,stone)
   }
   // Back counter and POS are behind the occupied cashier line. Nothing
   // on the customer side rises above a price card except live inventory.
   const c=coffee||index===11?0x455c60:col;
   pad(counter,0,0,-3.812,4.461,.921,1.183,.21,c,wood,3);
   counter.panel(0,.969,-3.812,4.53,.096,1.236,pearl,stone);
   seat(0,-3.812,4.534,1.242,1.028);
   for(let s of sides)counter.panel(s*1.783,.489,-3.201,.012,.716,.017,bronze,metal);
   for(let j=-2;j<=2;j++)counter.panel(j*.718,.764,-3.197,.328,.028,.04,gold,metal);
   ledge(m,0,.011,-1.84,4.572,2.699,0x968576,cloth);
   // Distinct ceiling coves and an illuminated work plane follow each
   // shop's plan. No fixture crosses the portal or display eye lines.
   const h=4.384;
   const trade=trades[index];
   if(fabric||trade==='porcelain'||trade==='mineral'){
     const a=disk(0,.49,2.318,3.167,32);
     band(m,a,h,.46,paper,flat);band(m,a,h-.032,.032,gold,metal);
     flange(m,a,disk(0,.49,2.111,2.972,32),h,cream,flat);
     band(m,disk(0,.49,2.107,2.958,32),h+.014,.074,champ,light)
   }else if(foodTrade(trade)){
     for(let k=-7;k<=7;k++)m.panel(k*.353,4.692,.32,.086,.292,6.578,k%3?oak:paper,wood);
   }else{
     for(let k of sides)m.panel(k*2.393,4.624,.267,.171,.411,7.66,paper,flat)
   }
   for(let k of sides){
     m.panel(k*2.46,2.249,-4.167,.284,4.498,1.012,paper,stone);
     seat(k*2.46,-4.167,.284,1.012,4.49)
   }
 }

 // Original shop-window editions. One texture per subject, not one per
 // display. The product names come from the tenant's actual assortment.
 const plates=new Map();
 function poster(g,series,x,y,z,w,h,a){
   const page=[
     ['版型手札','THE CUT','落肩袖   •   圆弧下摆','COTTON   /   LINEN','#eddfca','#284855','#b9634e'],
     ['镜头剖面','OPTICS','光圈   •   光学镜组','FIELD   /   FOCUS','#213748','#eedfc3','#ce7951'],
     ['咖啡时刻','CAFÉ PERLE','手冲咖啡   •   莓果蛋糕','SLOW   /   DRIP','#efdfba','#234641','#ae543e'],
     ['今日烤焙','LE PAIN','原麦面包   •   莓果卷','CRUST   /   CRUMB','#893d2c','#ffe6bb','#e7a766'],
     ['沿岸观测','SWELL','海风与潮汐','WIND   /   WATER','#d2d9cc','#244858','#a14d38'],
     ['吹制与拉坯','OBJECTS','杯盏   •   曲线与光','GLAZE   /   FORM','#d9c2ac','#324340','#8f4b3c'],
     ['海岛植志','BOTANICA','叶片与花序','LEAF   /   BLOOM','#25483f','#eedebb','#e69977'],
     ['潮间拾贝','LOW TIDE','扇贝   •   放射肋纹','SHELL   /   NACRE','#e6dbca','#384b57','#b45543']
   ][series];
   const [title,en,sub,caption,bg,ink,accent]=page;
   if(!plates.has(series)){
     const tex=R8.canvasTexture(512,288,p=>{
       const rect=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
       const path=(points,c=ink,d=1,fill=false)=>{
         p.beginPath();p.moveTo(...points[0]);
         for(let a of points.slice(1))if(a.length===2)p.lineTo(...a);else p.bezierCurveTo(...a);
         if(fill){p.fillStyle=c;p.fill()}else{p.lineWidth=d;p.strokeStyle=c;p.stroke()}
       };
       const oval=(x,y,w,h,c=ink,f=false,r=0)=>{
         p.beginPath();p.ellipse(x,y,w,h,r,0,TAU);
         if(f){p.fillStyle=c;p.fill()}else{p.strokeStyle=c;p.lineWidth=1.6;p.stroke()}
       };
       const type=(s,x,y,font,c=ink)=>{p.fillStyle=c;p.font=font;p.fillText(s,x,y,219)};
       rect(0,0,512,288,bg);rect(21,25,470,1,ink);rect(21,255,470,1,ink);
       type(en,24,63,'bold 19px Georgia');type(title,23,133,'500 37px "Songti SC",serif');
       type(sub,25,174,'17px "PingFang SC",sans-serif');type(caption,25,236,'13px Georgia');
       type('N°  0'+(series+1),24,278,'12px Georgia');
       p.save();p.translate(375,143);
       if(series===0){
          for(let s of [-1,1]){
             p.save();p.scale(s,1);
             path([[0,-74],[25,-89],[77,-68],[108,-12],[68,8],[60,-3],[60,82],[48,90,18,91,0,91],[0,-74]],ink,0,true);
             for(let j=0;j<12;j++)rect(2,-59+j*12,56,3,bg);
             path([[0,-74],[23,-90],[35,-52],[12,-42],[0,-74]],bg,0,true);
             path([[57,-76],[43,-55,48,-17,61,-5]],bg,2);path([[63,-8],[101,-25]],bg,2);
             path([[0,-74],[0,90]],accent,6);p.restore()
          }
          for(let i=0;i<6;i++)oval(0,-46+i*22,2,2,bg,true)
       }else if(series===1){
          for(let r of [95,87,66,43,26])oval(0,0,r,r);
          for(let i=0;i<48;i++){
             rect(-.83,-83,1.66,i%4?5:11,accent);
             if(i%6===0)path([[-26,1],[-31,-26,-26,-63,-2,-66]],ink,3);
             p.rotate(TAU/48)
          }
          oval(-8,-9,9,6,accent,true,-.43)
       }else if(series===2){
         oval(5,76,94,12,accent,true);oval(69,22,27,26);oval(69,22,18,19);
         path([[-75,-14],[64,-14],[57,87,25,77,-15,77],[-63,75,-68,26,-75,-14]],ink,1,true);
         oval(-5,-14,70,17,ink,true);oval(-5,-13,61,12,bg,true);oval(-5,-12,55,9,accent,true);
         for(let i=-1;i<=1;i++)path([[i*23,-37],[i*23+20,-56,i*23-16,-60,i*23+3,-89]],accent,3);
         path([[-55,17],[-51,45,-41,61,-28,63]],bg,3)
       }else if(series===3){
         p.rotate(-.548);
         oval(0,5,118,48,accent,true);oval(0,5,118,48,ink);
         for(let k=-2;k<=2;k++){
           let x=k*35;path([[x+16,-29],[x-27,-3,x-13,27,x-8,29],[x-9,10,x+12,-12,x+16,-29]],ink,1,true)
         }
         for(let j=0;j<29;j++)oval(-93+j*6.7,9+22*sin(j*2),1.43,1.3,bg,true)
       }else if(series===4){
          oval(32,-43,45,45,accent,true);
          for(let k=0;k<10;k++){
            const y=-8+k*8;
            path([[-112,y],[2,y+59,21+k*3,y-53,111,y],[111,y+11],[-112,y+11]],bg,1,true);
            path([[-112,y],[2,y+59,21+k*3,y-53,111,y]],ink,k===0?5:2)
          }
       }else if(series===5){
         for(let k of [-1,0,1]){
           p.save();p.translate(k*67,k===0?0:18);p.scale(k===0?1:.594,k===0?1:.728);
           for(let i=0;i<19;i++){
              let r=.12+i*.051;
              for(let s of [-1,1])path([[s*r*24,-88],[s*r*15,-8,s*r*104,-13,s*r*39,87]],k?ink:accent,1.1)
           }oval(0,-88,24,3);oval(0,87,39,4);p.restore()
         }
       }else if(series===6){
         path([[-40,103],[-2,17,-13,-12,68,-94]],ink,3);
         for(let k=0;k<7;k++){
           let s=k%2?-1:1,x=-33+k*9.6,y=73-k*20;
           const tip=[x+71*s,y-41];
           path([[x,y],[x+3*s,y-31,x+41*s,y-56,...tip],[x+40*s,y-4,x+14*s,y-17,x,y]],ink,1,true);
           path([[x,y],[x+12*s,y-18,x+41*s,y-35,...tip]],bg,1.8)
         }
         for(let k=0;k<6;k++)oval(49+14*cos(TAU*k/6),-70+14*sin(TAU*k/6),9,10,accent,true)
       }else{
         for(let i=-18;i<=18;i++){
           let a=i*.068,tip=[112*sin(a),52-138*cos(a)];
           path([[0,82],[24*sin(a),25,...tip,...tip]],i%3?accent:ink,i%3?2:4);
           oval(...tip,4,4,accent,true)
         }
         path([[-36,87],[0,51],[36,87],[-36,87]],ink,1,true)
       }
       p.restore()
     },'专刊 · '+title);
     plates.set(series,tex)
   }
   const print=R8.printOn(g,plates.get(series),x,y,z,w,h,a,false);
   print.name='橱窗专刊 · '+title
 }
 function windowDisplay(g,q,id){
   const topic=[0,7,1,5,2,3,7,6,4,0,4,1,5,5,6,0,5,6,5,7,3,7,6,6][id];
   // One solid panel faces the street. The other side stays open through
   // the screen so that the workshop remains legible through the window.
   const sign=id%3===2?1:-1;
   const x=sign*5.734,low=(id+(sign===1?1:0))%3===0,h=low?2.187:2.323;
   if(low)for(let k of sides)q.panel(x+k*1.201,2.474,1.876,.044,1.792,.054,bronze,metal);
   q.panel(x,h,1.972,2.998,1.714,.078,bronze,metal);
   poster(g,topic,x,h,2.016,2.911,1.631,0);
   // The reverse has a fine sample rail in place of a blank expanse.
   for(let j of sides)q.panel(x+j*1.393,h,1.712,.039,1.627,.061,bronze,metal);
   q.panel(x,h+.636,1.689,2.832,.042,.054,gold,metal);
   if(topic===0){
     for(let i=0;i<7;i++){
       const u=x-1.104+i*.361;
       const p=(v,e)=>[u+(v-.5)*.342,h+.62-e*(1.018+.18*sin(i*4)),1.641+.037*sin(TAU*(v*2+.319*e))];
       arcFace(q,p,10,[apricot,pearl,jade,linenBlue,clay,sand,claret][i],cloth)
     }
   }else{
     const z=1.678;
     q.panel(x,h,z,2.221,.843,.064,identities[id][0],flat);
     label(g,x,h,z-.039,1.94,PI,programme[id],catalog[id>>2][id%4][2],'#fff5d8',.494)
   }
 }

 // Small samples run only while the visitor is at the bench. No extra
 // game.tick or global controls; purchases stay with the adjacent counter.
 function irisDemo(g,axis,h){
   const mount=group('九叶光圈',g,axis,h,-4.398),q=model(mount,false);
   for(let j=0;j<9;j++){
     const at=(k,r)=>[r*cos((k+j)*TAU/9),r*sin((k+j)*TAU/9),0];
     q.face(at(0,.281),at(1.003,.281),at(1.549,.838),at(.548,.838),j%2?0x73919a:0x3d5969,metal)
   }
   q.end();
   const geo=mount.children[0].geometry,attr=geo.attributes.position;
   attr.setUsage(T.DynamicDrawUsage);geo.boundingSphere=new T.Sphere(new V(),.9);
   function set(r){
     for(let j=0;j<9;j++)for(let i=0;i<2;i++){
        const a=(j+i*1.003)*TAU/9+(r-.281)*.51;
        attr.setXYZ(j*4+i,r*cos(a),r*sin(a),0)
     }
     attr.needsUpdate=true
   }
   g.userData.testPiece=()=>{
      const stops=[1.4,2,2.8,4,5.6,8,11],r=k=>.787/stops[k];
      let k=2,current=r(k);
      const look=(x,y,z)=>g.localToWorld(new V(x,y,z));
      const eye=look(axis+.153,h-.448,-1.972),target=look(axis,h,-4.417);
      const s={title:'九叶光圈 · 50 mm',kind:'rest9',buttons:[
         ['KeyA','开大',()=>k=max(0,k-1)],['KeyD','收小',()=>k=min(stops.length-1,k+1),'main'],
         ['Space','全开',()=>k=0],['KeyE','离开',()=>Trips.leave(true)]]};
      s.tick=dt=>{
        let next=r(k);
        if(abs(current-next)>.0001){current=L(current,next,1-Math.exp(-14*dt));set(current)}
        Trips.status('f / '+stops[k]+'   ·   入瞳直径 '+(50/stops[k]).toFixed(1)+' mm','A 开大   D 收小   空格全开')
      };
      s.lens=()=>Trips.gaze(eye,target,54);s.free=()=>set(.281);
      Trips.begin(s)
   }
 }
 function pourDemo(g,x,base,z,perle=false){
    if(perle&&typeof Drip103!=='undefined')return Drip103.install(g,x,base,z,material);
    const pot=group('手冲 · 细口壶',g,x,base,z),m=model(pot,false);
    // The pivot is the tip of the swan neck. As the base swings up the
    // outlet stays vertically above the filter.
    spun(m,.392,-.168,0,[[.004,0],[.146,.005],[.161,.042],[.121,.283],[.104,.3],[.003,.311]],steel,metal,20);
    m.disc(.392,.167,0,.037,.047,reed,wood,9);
    m.pipe([[.253,-.109,0],[.137,-.115,0],[.056,.022,0],[.011,.026,0],[0,0,0]],.016,steel,metal,7,15);
    m.pipe([[.497,.058,0],[.661,.025,0],[.65,-.058,0],[.533,-.113,0]],.023,umber,wood,7,12);
    m.end();pot.visible=false;
    const stream=group('手冲 · 水柱',g,x,base+.686,z),p=model(stream,false);
    p.disc(0,.174,0,.009,.348,linenBlue,glass,7);p.end();stream.visible=false;
    const carafe=group('手冲 · 萃取',g,x,base+.086,z),c=model(carafe,false);
    const level=perle?Barista103.liquid(carafe):null;
    if(level)level(0);
    else{c.disc(0,.104,0,.114,.208,0x62371e,flat,16);c.end();carafe.scale.y=.031}
    const drip=group('手冲 · 滤液',g,x,base+.086,z),d=model(drip,false);
    d.disc(0,.201,0,.006,.402,umber,flat,6);d.end();drip.visible=false;
    const reset=()=>{pot.visible=stream.visible=drip.visible=false;if(level)level(0);else carafe.scale.y=.031};
    g.userData.testPiece=()=>{
       const look=(u,h,v)=>g.localToWorld(new V(u,h,v));
       const eye=look(x-.321,base+.971,z+1.404),target=look(x+.151,base+.534,z);
       let start=-12,amount=0;
       const s={title:'中庭咖啡 · 手冲台',kind:'rest9',buttons:[
          ['Space',()=>amount>.99?'再冲一杯':'绕圈注水',()=>{if(s.t-start>=4.46)start=s.t},'main'],
          ['KeyQ','重新准备',()=>{start=-12;reset()}],['KeyE','离开',()=>Trips.leave(true)]]};
       s.tick=()=>{
          const elapsed=s.t-start,u=clamp((elapsed-.57)/3.79,0,1),a=elapsed*5.271;
          const tilt=min(1,max(0,elapsed*3),max(0,(3.887-elapsed)*3));
          pot.visible=elapsed<4.289;
          pot.rotation.z=.639*tilt;
          pot.position.set(x+.058*cos(a),base+1.034,z+.058*sin(a));
          stream.visible=tilt>.881;stream.position.set(pot.position.x,base+.686,pot.position.z);
          drip.visible=start>=0&&u>.002&&u<1;
          amount=start<0?0:u*u*(3-2*u);
          if(level){
             level(amount);
             const y=.095+.155*amount;
             drip.position.y=base+y;drip.scale.y=(.474-y)/.402
          }else carafe.scale.y=max(.031,amount);
          Trips.status('手冲示范   ·   '+Math.round(185*amount)+' ml',amount>.99?'萃取完成   空格再冲一杯':'空格绕圈注水   Q 重置   E 离开')
       };
       s.lens=()=>Trips.gaze(eye,target,52);s.free=reset;
       Trips.begin(s)
    }
 }

 // Each work wall is laid out for one trade. Shared tools use the same
 // physical dimensions as the bar and kitchen on the upper floors.
 function tradeWall(g,q,id,proxy=null){
    const [c,paper]=identities[id],base=1.017,z=-3.821;
    const plank=(x,h,w,d=.43)=>{q.panel(x,h,-4.703+d/2,w,.058,d,reed,wood);plane(q,x,h-.031,-4.695+d,w,.017,champ,light)};
    const tube=(a,b,r=.019,C=steel)=>q.pole(a,b,r,C,metal,r>.107?20:8);
    const bowl=(x,y,z,r,col)=>spun(q,x,y,z,[[r*.43,0],[r*.5,.03],[r,.34*r],[r*.996,.44*r],[.88*r,.431*r],[r*.656,.219*r],[.001,.038]],col,flat,14);
    const tape=(x,y,z,r,h,c)=>{q.disc(x,y+h/2,z,r,h,c,cloth,12);q.disc(x,y+h+.002,z,r*.26,.011,sand,wood,8)};
    const lounge=()=>{
      plank(0,2.568,3.862);
      for(let k=-4;k<=4;k++){
        const X=k*.413;
        spun(q,X,2.6,-4.452,[[.085,0],[.124,.07],[.139,.198],[.135,.216],[.109,.216],[.074,.161],[.002,.158]],k%2?oyster:paper,flat,12);
        band(q,disk(X,-4.452,.138,.138,12),2.792,.014,gold,metal)
      }
    };
    plane(q,0,1.01,-4.819,4.42,3.297,c,flat);
    plane(q,0,4.036,-4.764,4.41,.032,champ,light);
    q.panel(0,4.178,-4.708,4.493,.246,.213,bronze,metal);
    if([0,9,15].includes(id)){
       // Draped bolt ends, a rail, chalk and a tailor's brass rule.
       tube([-1.932,3.77,-4.431],[1.932,3.77,-4.431],.033,gold);
       for(let k=0;k<5;k++){
         const u=-1.586+.796*k,tints=[paper,cream,linenBlue,0xbb805b,0x44675f];
         const p=(t,edge)=>[u+(t-.5)*(.608+edge*.078),3.738-edge*(1.633+hash(id,k)*.836)+.054*edge*cos(PI*t),-4.39+.079*sin((t*3+edge*.17)*TAU)];
         arcFace(q,p,24,tints[(id+k)%5],cloth);
         if(id!==0)arcFace(q,(t,v)=>p(t,.894+.041*v),24,id===15?0x85475b:gold,cloth);
         q.panel(u,3.784,-4.421,.676,.076,.11,bronze,metal);
         tape(u*.544,base,z,.127,.232,tints[k])
       }
       q.panel(-.911,base+.021,z+.323,1.534,.028,.071,bronze,metal);
       for(let i=-11;i<=11;i++)plane(q,-.911+i*.063,base+.022,z+.361,.009,.019,ink,metal)
    }else if(id===2||id===11){
       // Optical bench with lens boards, detented rail and glass elements.
       const axis=id===2?-.752:.752;
       for(let h of [1.816,2.571,3.269]){
          plank(-axis*1.846,h,1.537);
          for(let k of sides){
             const u=-axis*1.846+k*.356,r=.174+hash(k,id+h)*.078;
             tube([u,h+.289,-4.593],[u,h+.289,-4.245],r,ink);
             tube([u,h+.289,-4.331],[u,h+.289,-4.244],r*1.08,steel);
             tube([u,h+.289,-4.236],[u,h+.289,-4.222],r*.83,id===2?0x365475:jade);
             q.pole([u,h+.289,-4.225],[u,h+.289,-4.206],r*.576,ink,metal,16);
             q.pole([u-r*.201,h+.289+r*.268,-4.206],[u-r*.201,h+.289+r*.268,-4.201],r*.128,sea,flat,8)
          }
       }
       // An enlarged mechanical iris: nine individually cut blades, outer
       // focus ring, index and stops around a recessed blue element.
       const h=2.654;
       q.pole([axis,h,-4.812],[axis,h,-4.499],1.049,blackened,metal,36);
       for(let [r,v,C] of [[1.044,-4.502,silver],[.961,-4.394,ink],[.859,-4.366,steel],[.618,-4.345,0x1d3444]]){
          q.hoop(axis,h,v,r,.046,C,metal,'z',32)
       }
       q.pole([axis,h,-4.61],[axis,h,-4.483],.824,0x25374e,flat,32);
       irisDemo(g,axis,h);
       for(let i=0;i<48;i++){
          const a=i*TAU/48;
          q.panel(axis+.943*cos(a),h+.943*sin(a),-4.333,i%4?.038:.081,.014,.023,i%12?pearl:0xd37653,flat,0,[0,0,a])
       }
       label(g,axis,1.361,-4.759,1.644,0,id===2?'光圈叶片':'取景与镜组','F / 2.8      50 mm','#faf2dc',.316);

       cameraUnit(q,-.586,base,z,blackened);
       for(let k of sides)q.panel(-.466,base+.019,z+k*.177,2.3,.037,.027,silver,metal)
    }else if(id===8||id===10){
       if(id===8){
         // Two laminated surfboards, including nose, tail, rail and central stringer.
         for(let k of sides){
            const p=(u,s)=>[k*(.674+.424*(u-.5))+s*.372*(.24+.76*sin(PI*u)**.56)*(1-u**8),1.183+2.642*u,-4.469-.089*sin(u*PI)+abs(s)*.044];
            for(let v of sides)arcFace(q,(t,d)=>p(t,d*v),20,k===1?oyster:linenBlue,flat);
            arcFace(q,(t,d)=>p(t,.02*(2*d-1)),20,gold,metal)
         }
       }else{
         // Bent trail poles, cork grips, tip baskets and rope coils.
         for(let j=0;j<5;j++){
           const u=-1.927+j*.397;
           tube([u,1.425,-4.38],[u+.43,3.492,-4.38],.017,silver);
           tube([u+.39,3.274,-4.38],[u+.44,3.561,-4.38],.047,reed);
           q.disc(u+.036,1.581,-4.38,.069,.023,blackened,metal,9)
         }
         for(let j=0;j<6;j++)q.hoop(1.114+.018*j,2.611,-4.481+j*.038,.613,.027,j%2?apricot:pearl,cloth,'z',21)
       }
       q.panel(0,base+.089,z,1.736,.156,.376,pearl,cloth)
    }else if(id===4&&proxy){
       g.userData.perle103=Barista103.fit(g,material,proxy);
       pourDemo(g,1.404,base,z,true)
    }else if(id===4||id===14||id===22){
       lounge();
       if(id===4){
          espresso(q,-.868,base,z);
          q.panel(1.083,base+.038,z,1.494,.076,.662,oak,wood);
          for(let j of sides){
            let x=1.083+j*.321;
            tube([x+.218,base+.074,z-.144],[x+.218,base+.761,z-.144],.023,gold);
            tube([x+.218,base+.56,z-.144],[x,base+.56,z],.016,gold);
            q.hoop(x,base+.566,z,.148,.013,gold,metal,'y',16);
            spun(q,x,base+.48,z,[[.04,0],[.164,.202],[.171,.231],[.144,.226],[.018,.013]],pearl,flat,16);
            spun(q,x,base+.079,z,[[.143,0],[.167,.029],[.109,.236],[.118,.279]],sea,glass,14);
            if(j<0)q.disc(x,base+.145,z,.143,.119,umber,flat,14);
            else pourDemo(g,x,base,z);
            q.disc(x,base+.683,z,.129,.029,0x523d2c,wood,14);
            q.hoop(x+.136,base+.241,z,.089,.014,bronze,metal,'z',12)
          }
       }
       else if(id===14){
          for(let i=-3;i<=2;i++){
            const x=.413*i;
            q.disc(x,base+.223,z,.163,.441,i%2?0xb88960:jade,metal,16);
            q.disc(x,base+.456,z,.167,.039,gold,metal,16);
            plane(q,x,base+.153,z+.165,.127,.161,cream,flat)
          }
       }else{
          for(let i=0;i<3;i++)cloche(q,-1.34+i*.871,base,z,i+1)
       }
    }else if(id===5||id===20||id===21||id===23){
       // Bread oven or hot pass: trim surround, handles, steel lip, thermometers.
       const bake=id===5||id===20;
       for(let j=0;j<(bake?2:1);j++){
         const h=1.667+j*.844;
         q.panel(-.326,h,-4.398,2.68,.799,.717,0x635d54,metal);
         for(let s of sides){
           const u=-.341+.614*s;
           q.panel(u,h,-4.026,1.136,.518,.045,dark,metal);
           plane(q,u,h-.174,-3.998,.989,.346,bake?0x8c5131:ink,flat);
           plane(q,u,h-.147,-3.992,.933,.025,bake?0xffb266:champ,light);
           tube([u-.442,h+.15,-3.979],[u+.442,h+.15,-3.979],.026,steel);
           for(let k of sides)tube([u+k*.39,h+.15,-3.979],[u+k*.39,h+.15,-4.045])
         }
       }
       if(!bake){
         for(let i=0;i<3;i++)bowl(-1.06+i*.729,base,z+.168,.278,i%2?paper:pearl);
         q.panel(-.174,3.174,-4.266,3.081,.27,1.163,steel,metal);
         plane(q,-.174,3.079,-3.679,2.979,.03,champ,light);
         q.panel(-.174,3.683,-4.432,1.447,.916,.737,silver,metal)
       }else{
         tube([-1.462,base+.108,z+.226],[-.471,base+.108,z+.226],.094,oak);
         tube([-1.683,base+.108,z+.226],[-.25,base+.108,z+.226],.029,reed);
         bowl(.456,base,z+.136,.273,paper)
       }
    }else if(id===7||id===17){
       // Hollow stone basins, drawn brass mixer spouts and folded cloth.
       for(let s of sides){
         const u=.84*s-.393;
         spun(q,u,base,z,[[.296,0],[.419,.059],[.473,.197],[.464,.232],[.426,.224],[.37,.143],[.212,.076],[.003,.074]],id===17?sand:cream,stone,22);
         q.pipe([[u+.358,base,-4.189],[u+.358,1.602,-4.189],[u+.358,1.647,-3.974],[u+.219,1.584,z]],.029,gold,metal,7,12);
         for(let i=0;i<4;i++)q.panel(u,2.708+i*.156,-4.467,.862,.139,.428,i%2?pearl:paper,cloth,0,[0,.038*sin(i),0])
       }
       plank(-.396,2.611,3.56)
    }else if(id===12||id===3||id===16){
       // A light shop pairs cut-glass shades with a true spun inner diffuser.
       for(let k=-2;k<=2;k++){
         const X=k*.752,H=1.861+.437*(1+cos(k*1.426+id));
         tube([X,4.124,-4.067],[X,H+.587,-4.067],.012);
         spun(q,X,H,-4.067,[[.331,.048],[.334,.14],[.286,.381],[.137,.541],[.081,.592]],id===16?sea:paper,id===16?glass:cloth,17);
         q.disc(X,H+.121,-4.067,.198,.169,white,light,11);
         q.disc(X,H+.604,-4.067,.084,.132,bronze,metal,8)
       }
       lantern(q,-1.311,base,z,1.249)
    }else if(id===18){
       for(let k=-4;k<=4;k++){
         const u=.428*k;
         plane(q,u,1.712,-4.684,.061,1.157,silver,metal);
         tube([u,2.113,-4.609],[u,2.446,-4.609],.079,k%2?oak:umber)
       }
       for(let k=0;k<4;k++)q.panel(-.771,base+.048+.078*k,z,1.791,.077,.444,k%2?oak:umber,wood,0,[0,.097*k,0])
    }else if(id===1||id===13){
       for(let j=0;j<3;j++){
         const h=1.319+j*.829;plank(0,h,4.031);
         for(let k=0;k<6;k++){
           const x=(k-2.5)*.647;
           if((j+k)%3===0)vase(q,x,h+.029,-4.439,.181,.547,k%2?paper:sea);
           else bowl(x,h+.029,-4.433,.254,k%3?oyster:paper)
         }
       }
    }else{
       // Letterpress shop and preserves atelier have different working walls.
       for(let k of sides)art(g,.975*k,2.607,-4.661,1.707,2.254,0,id===19?(k===1?2:0):1);
       plank(0,1.417,4.18);
       for(let i=-3;i<=2;i++){
         const u=i*.44;
         if(id===19)q.panel(u,base+.074,z,.39,.149,.56,i%2?paper:cream,flat,0,[0,.141*i,0]);
         else vase(q,u,base,z,.184,.356,i%2?claret:apricot)
       }
    }
    const t=trades[id],pos=foodTrade(t)?-1.782:1.778;
    // The narrow terminal sits beyond all reserved price-card footprints.
    // A recessed till is used at the cutting tables, and a receipt roll
    // and card reader belong to the service end of the coffee bar.
    if(t==='drape'||t==='timber'||t==='edition'){
      q.panel(pos,1.081,.014,.386,.069,.397,silver,metal);
      q.panel(pos,1.197,.018,.374,.222,.037,c,metal,0,[-.392,0,0]);
      q.panel(pos,1.199,.042,.34,.191,.009,ink,flat,0,[-.392,0,0]);
      for(let k=-1;k<=1;k++)q.panel(pos,1.2+k*.048,.051-k*.02,.23-.041*k,.012,.009,k?cream:gold,flat)
    }else{
      cash(q,pos,1.046,-.093);
      if(foodTrade(t)){
        q.panel(pos,1.113,.19,.216,.134,.197,blackened,metal);
        q.panel(pos,1.187,.226,.157,.024,.071,steel,metal);
        q.panel(pos,1.225,.213,.133,.077,.004,pearl,flat,0,[-.28,0,0]);
        for(let j=0;j<4;j++)plane(q,pos,1.131+j*.011,.292,.146,.004,silver,metal)
      }
    }
    if(t==='optics'||t==='surf'||t==='trek'||t==='timber'||t==='edition'||t==='light'){
       label(g,id%2?4.71:-4.71,4.154,-4.215,2.982,0,programme[id],catalog[id>>2][id%4][2],'#fff0cd',.622)
    }
    if(id===4||id===14||id===22||id===5||id===20){
       const title=id===4?'现磨咖啡   /   手作蛋糕':id===14?'花茶   /   岛屿果酱':id===22?'莓果蛋糕   /   果汁':'鲜烤面包   /   莓果卷';
       q.panel(0,3.536,-4.622,3.627,.848,.182,id===4?jade:umber,wood);
       label(g,0,3.538,-4.518,3.235,0,title,catalog[id>>2][id%4][2],'#ffebcc',.627)
    }
 }

 // Shop axes: +z is the entrance, x runs along the showcase.
 const catalog=[
   [['wear','南风衣舍','A L I Z É'],['gift','贝岸','N A C R E'],['tech','海岬相机','C A P E   O P T I C S'],['mall','微光','L U M A']],
   [['cafe','中庭咖啡','C A F É    P E R L E'],['bakery','麦屿','L E   P A I N'],['gift','双莓手信','I S L E   G I F T S'],['mall','盐与香','S A L T   B A R']],
   [['sport','白浪装备','S W E L L'],['wear','海风亚麻','L I N E N'],['sport','海松步道','T R A I L'],['tech','逐浪摄影','M A R É E']],
   [['mall','星图灯饰','L U N E'],['gift','瓷白','P O R C E L A I N'],['mall','山花茶集','T H É'],['wear','印花织造','T I S S U']],
   [['supply','玻璃工坊','V E R R E'],['mall','海盐皂坊','É C U M E'],['supply','岛木工房','A T E L I E R'],['gift','纪念画片','P R I N T S']],
   [['bakery','麦芽烘焙','B R I O C H E'],['restaurant','晚潮食堂','L A   T A B L E'],['cafe','浅湾甜品','C R È M E'],['restaurant','青柠厨房','C I T R O N']]
 ];

 const staff=[],counters=[],kits=new Map(),artPrints=new Map();
 function clerk(x,y,z,yaw){
   counters.push({x,y,z,yaw});
   if(x!==-.722)shadow(x,y,z,.52,.43);
   inside(x,z,.51,.51,y,y+1.76,'clerk')
 }
 function employees(t){
   let pos=counters.filter(a=>abs(P.y-F-a.y)<(a.x===-.722?9.3:3.4)&&hypot(P.x-X-a.x,P.z-Z-a.z)<25.4)
     .sort((a,b)=>hypot(P.x-X-a.x,P.z-Z-a.z)-hypot(P.x-X-b.x,P.z-Z-b.z)).slice(0,3);
   for(let actor of staff)if(!pos.includes(actor.at)){actor.root.visible=false;actor.at=null}
   for(let p of pos){
     let actor=staff.find(o=>o.at===p)||staff.find(o=>!o.at);
     if(!actor){
       actor=makeActor(['host','ranger','guide'][staff.length]);
       actor.root.name='潮庭 · 店员';live.add(actor.root);staff.push(actor)
     }
     actor.at=p;actor.root.visible=true;actor.root.position.set(p.x,p.y,p.z);
     let dx=P.x-X-p.x,dz=P.z-Z-p.z;
     actor.root.rotation.y=p.yaw+clamp(shortAngle(Math.atan2(dx,dz)-p.yaw),-.44,.44);
     actor.pose(t,0,hypot(dx,dz)<5.7&&(t+4*staff.indexOf(actor))%19<2.3,'',0,!!state.modal&&hypot(dx,dz)<4)
   }
 }
 // Original hand-constructed print blocks. The same three coastal scenes
 // have a small folio edition at the shop downstairs. No external images.
 function art(g,x,y,z,w,h,a,id){
   const key=id===9||id===0?0:id===11||id===1?1:2;
   if(!artPrints.has(key)){
     const t=R8.canvasTexture(512,576,(p,W,H)=>{
       const brush=(x,y,X,Y,c,d=1)=>{
         p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.strokeStyle=c;p.lineWidth=d;p.stroke()
       };
       const path=(v,c)=>{
         p.beginPath();p.moveTo(...v[0]);
         for(let j=1;j<v.length;j++)p.lineTo(...v[j]);
         p.closePath();p.fillStyle=c;p.fill()
       };
       const cream='#ffe7c1',carbon='#21393f',pine='#364e45';
       p.fillStyle='#f6efdc';p.fillRect(0,0,W,H);
       p.save();p.beginPath();p.rect(21,21,470,494);p.clip();
       const grad=p.createLinearGradient(0,0,0,316);
       grad.addColorStop(0,['#cb7360','#71a1aa','#657388'][key]);grad.addColorStop(1,['#f6cf9b','#e0e5cc','#e9b799'][key]);
       p.fillStyle=grad;p.fillRect(0,0,W,316);
       const lightX=[325,129,389][key];
       for(let i=0;i<54;i++){
         const a=hash(i,key)*500,b=hash(i,81)*221;
         brush(a,b,a+27+hash(i,846)*136,b-2,'#fff9d943',.8+hash(i,716)*4)
       }
       if(!key){p.beginPath();p.arc(lightX,186,53,0,TAU);p.fillStyle=cream;p.fill()}
       function ridge(seed,start,amplitude,color){
          const crest=u=>start-amplitude*(.53+.22*cos(u/58+seed)+.25*sin(u/37-seed)+.073*sin(u/9+seed)+.033*cos(u/4.1));
          path([[0,371],...Array.from({length:129},(_,i)=>[4*i,crest(4*i)]),[512,371]],color);
          for(let i=0;i<90;i++){
            const u=hash(seed,i)*512,l=crest(u)+4;
            brush(u,l,u-14,l+hash(i,181)*37,'#e5ddbe46',1.41)
          }
       }
       ridge(12+key,313,91,'#859087');ridge(22+key,342,84,'#526d6c');
       p.fillStyle=['#497b82','#428a8c','#344e64'][key];p.fillRect(0,316,512,237);
       for(let j=0;j<661;j++){
          let u=hash(113,j)*522,v=316+hash(44,j)*213;
          brush(u,v,u+8+hash(3,j)*46,v+.39*sin(j),abs(u-lightX)<17+(v-316)*.18?'#ffe2b5ce':j%2?'#edf1ce44':'#163e4b66',.64+hash(j,48)*1.73)
       }
       for(let k=0;k<7;k++){
          const u=42+hash(66+key,k)*395,v=57+hash(k+17,45)*113;
          const w=6+hash(k,82)*12;
          p.beginPath();p.moveTo(u-w,v-4);p.quadraticCurveTo(u-4,v-6,u,v);p.quadraticCurveTo(u+4,v-7,u+w,v-7);
          p.strokeStyle=carbon;p.lineWidth=1.8;p.stroke()
       }
       if(key===0){
         // Lateen rig, deckhouse and two foreshortened boats at anchor.
         function boat(x,y,s){
           p.save();p.translate(x,y);p.scale(s,s);
           path([[-103,-18],[26,-12],[98,-21],[77,4],[-74,4]],carbon);
           path([[-72,-21],[-22,-24],[-16,-14],[-71,-14]],cream);
           brush(0,0,-7,-196,carbon,4);
           path([[-10,-186],[-14,-34],[-97,-55]],'#eee1bd');
           p.fillStyle='#ac5846';p.beginPath();p.moveTo(0,-166);p.quadraticCurveTo(78,-121,83,-33);p.lineTo(4,-27);p.fill();
           for(let i=0;i<9;i++)brush(-12,-44-14*i,-89+8*i,-60-12*i,'#9760427f');
           brush(-98,-15,-7,-195,carbon,1.3);brush(-6,-188,95,-17,carbon,1.2);
           for(let i=0;i<11;i++)brush(-62+i*3,10+i*4,48-i*1.3,10+i*4,'#192d3688',1.74);
           p.restore()
         }
         boat(395,346,.32);boat(106,379,.52);boat(247,429,1.14)
       }else{
         // A cut cliff and eucalyptus under pressure from the onshore wind.
         const rocks=key===1?[[0,191],[69,205],[161,293],[169,372],[276,413],[393,479],[535,497],[532,525],[0,528]]:[[0,526],[34,414],[104,346],[181,336],[225,274],[309,338],[374,412],[514,451],[514,533]];
         path(rocks,carbon);
         for(let j=1;j<rocks.length-2;j++){
           const [u,v]=rocks[j-1],[X,Y]=rocks[j];
           for(let k=0;k<16;k++){
             const w=k/16;let a=L(u,X,w),b=L(v,Y,w);
             brush(a,b,a-11+sin(j)*14,b+hash(j,k)*56,'#eac79c60',2.541)
           }
         }
         if(key===2){
           path([[181,314],[197,145],[235,145],[249,306]],cream);
           path([[229,143],[235,145],[249,306],[227,308]],'#a66746');
           path([[182,142],[250,142],[241,154],[191,154]],carbon);
           path([[184,113],[216,93],[249,113]],carbon);
           p.fillStyle='#ffc177';p.fillRect(195,113,43,29);
           for(let j=0;j<4;j++)brush(195+j*14,113,195+j*14,143,carbon,3);
           for(let j=0;j<3;j++)brush(213,181+j*40,213,196+j*40,carbon,6)
         }
         for(let k=0;k<3;k++){
           const u=36+34*k,a=u+75+k*31,v=key===1?343+k*57:493+k*33,b=v-209+k*12;
           p.beginPath();p.moveTo(u,v);p.bezierCurveTo(u+44,v-78,a-78,b+32,a,b);p.strokeStyle=carbon;p.lineWidth=9-k*2;p.stroke();
           for(let j=0;j<13;j++){
             const dx=72*cos(j*.434),dy=27*sin(j*.49)-42;
             brush(a,b,a+dx,b+dy,carbon,1.37);
             for(let n=0;n<23;n++){
               const A=a+dx+58*hash(n+j,214)-21,B=b+dy+30*hash(j,n)-15;
               path([[A,B],[A+12,B-6],[A+33,B-2],[A+9,B+4]],n%4?pine:'#829367')
             }
           }
         }
       }
       for(let k=0;k<5200;k++){p.fillStyle=k%2?'#fff9d22c':'#20243220';p.fillRect(hash(k,65)*W,hash(k,217)*H,1.22,1.68)}
       p.restore();p.fillStyle=carbon;p.font='17px Georgia,serif';p.textAlign='left';p.fillText(['I     /     After the ferry','II    /     Windward cliff','III   /     Last light'][key],27,549);
       p.textAlign='right';p.fillText('ATELIER     08',482,549)
     },'潮纹 · 木刻水印');
     artPrints.set(key,t)
   }
   R8.printOn(g,artPrints.get(key),x,y,z,w,h,a,false)
 }

 function cash(q,x,y,z){
   pad(q,x,y,z,.291,.042,.184,.018,ink,metal,2);
   q.panel(x,y+.146,z,.061,.262,.042,steel,metal);
   q.panel(x,y+.262,z,.44,.273,.044,ink,metal,0,[-.198,0,0]);
   q.panel(x,y+.267,z+.024,.411,.241,.009,0x477270,flat,0,[-.198,0,0]);
   cashDetail(q,x,y,z)
 }
 function vase(q,x,y,z,r,h,c,mat=flat){
   let last;
   for(let [d,k] of [[.59,0],[.86,.041],[1,.4],[.82,.68],[.45,.83],[.39,.96],[.44,1]]){
     let p=disk(x,z,r*d,r*d,14);
     if(last)flange(q,last[0],p,last[1],c,mat,y+h*k-last[1]);
     last=[p,y+h*k]
   }
   band(q,last[0],y+h,.017,gold,metal);plate(q,last[0],y+h,dark,flat)
 }
 function bouquet(q,x,y,z,r=.19){
   vase(q,x,y,z,r,r*1.83,sea,metal);
   for(let i=0;i<9;i++){
     let a=i*2.4,d=1+i%3*.31,x1=x+r*d*cos(a),z1=z+r*d*sin(a),h=y+r*(2.76+.86*sin(a*2.8));
     q.pole([x,y+r*1.79,z],[x1,h,z1],.006,0x52734f,flat,4);
     const t=[x+(.27+r)*r*cos(a),y+r*2.21,z+(.27+r)*r*sin(a)];
     q.pole([x,y+r*1.69,z],t,.005,0x59823d,flat,4);
     q.face(t,[t[0]+r*.28*cos(a+1.04),t[1]+r*.46,t[2]+r*.282*sin(a+1.04)],[t[0]+r*.69*cos(a+.711),t[1]+r*.695,t[2]+r*.577*sin(a+.711)],[t[0]+r*.45*cos(a+.29),t[1]+r*.21,t[2]+r*.421*sin(a+.29)],0x517034,flat);
     for(let j=0;j<5;j++){
       let b=a+j*1.2567;
       const p=(u,s)=>[x1+r*(.435*u*cos(b)-.181*s*sin(b)),h+r*(.38*u-.25*u*u+.096*s*s),z1+r*(.435*u*sin(b)+.181*s*cos(b))];
       for(let s of sides){
         const c=i%3?0xf2ece0:0xd99586;
         q.face(p(0,0),p(.51,0),p(.51,s),p(.171,s*.56),c,flat);
         q.face(p(.51,0),p(1,0),p(.85,s*.76),p(.51,s),c,flat)
       }
     }
     q.disc(x1,h+.011,z1,r*.116,.018,0xe6aa58,flat,7)
   }
 }
 function cameraUnit(q,x,y,z,c){
   q.panel(x,y+.133,z,.427,.259,.16,ink,metal,.03);
   q.panel(x,y+.243,z,.437,.043,.166,c,metal);
   q.panel(x+.023,y+.271,z,.116,.052,.12,ink,metal);
   q.disc(x-.139,y+.284,z,.041,.049,steel,metal,10);
   for(let [t,d,r,w] of [[.073,.132,.116,ink],[.133,.165,.109,steel],[.165,.253,.119,ink],[.253,.264,.096,0x39596b],[.265,.268,.055,0x18313d]])
     q.pole([x+.032,y+.133,z+t],[x+.032,y+.133,z+d],r,w,metal,18);
   for(let t of [.108,.151,.199,.231])q.hoop(x+.032,y+.133,z+t,.117,.006,bronze,metal,'z',16);
   q.panel(x+.147,y+.251,z+.091,.063,.029,.019,0xeff4ea,light);
   q.panel(x-.139,y+.16,z+.093,.076,.044,.012,steel,metal);
   q.pole([x+.052,y+.178,z+.271],[x+.052,y+.178,z+.275],.015,0x8dc1c9,light,9);
   q.pole([x-.083,y+.208,z+.088],[x-.083,y+.208,z+.104],.01,0xc74531,flat,9);
   for(let j=0;j<15;j++){
     let a=j*.419;
     q.panel(x+.032+.108*cos(a),y+.133+.108*sin(a),z+.265,.011,.004,.006,gold,metal,0,[0,0,a])
   }
 }
 function tableSetting(q,x,y,z,i){
   spun(q,x,y,z,[[.116,.004],[.148,.014],[.165,.032],[.158,.035],[.126,.019],[.001,.019]],pearl,flat,18);
   band(q,disk(x,z,.166,.166,18),y+.031,.005,gold,metal);
   const body=i%2?0xdaa066:0xe8a594;
   spun(q,x,y,z,[[.108,.021],[.119,.035],[.119,.119],[.106,.131],[.002,.131]],body,flat,20);
   for(let h of [.046,.084,.116])band(q,disk(x,z,.121,.121,20),y+h,.011,0xffeed7,flat);
   q.disc(x,y+.139,z,.114,.019,cream,flat,20);
   for(let j=0;j<7;j++){
     let a=j*TAU/7,u=x+.062*cos(a),v=z+.062*sin(a);
     spun(q,u,y+.148,v,[[.023,0],[.026,.013],[.012,.029],[.001,.031]],j%2?0x454661:0xffeed4,flat,8)
   }
   spun(q,x,y+.146,z,[[.032,0],[.037,.029],[.026,.046],[.008,.068],[.001,.069]],0xb4423a,flat,10);
   q.face([x+.006,y+.184,z],[x+.009,y+.213,z-.054],[x+.038,y+.211,z-.073],[x+.036,y+.181,z-.014],0x468550,flat);
   q.face([x-.018,y+.158,z-.06],[x+.022,y+.241,z-.076],[x+.031,y+.232,z-.081],[x-.011,y+.159,z-.061],0x6b4832,flat)
 }
 // The floor tenant, front window, display island and back shelf share
 // real catalogue keys. Their order is deliberate: the shop's special
 // item is at the till even when two tenants sell overlapping ranges.
 const displays=[
   [['breeze','orchid','grove'],['shell','flowers','postcard','jam'],['lens','postcard','lamp'],['lamp','tea','soap','towel']],
   [['coffee','cake','juice','meal'],['loaf','bun','bread','cake'],['jam','berry','postcard','shell','flowers'],['soap','salt','oil','towel']],
   [['goggles','sun','towel','sunscreen'],['grove','breeze','orchid'],['socks','sun','kit','water'],['lens','goggles','postcard']],
   [['lamp','postcard','shell'],['shell','tea','soap','flowers'],['tea','jam','flowers','cake'],['orchid','grove','breeze']],
   [['glass','lamp','shell'],['soap','towel','salt','oil'],['wood','glass','oil','salt'],['postcard','shell','flowers','jam']],
   [['bread','bun','loaf','milk'],['meal','fish','water','juice'],['cake','juice','coffee','berry'],['juice','meal','water','coffee']]
 ];
 // Each tenant has two distinct edits. All strings are catalogue keys,
 // including the companion pieces. Nothing is billed as a bundle.
 const edits=[
   ['breeze grove orchid sun towel','orchid breeze grove socks shell'],
   ['shell flowers postcard lamp tea soap jam','postcard shell flowers towel salt oil tea'],
   ['lens postcard lamp kit goggles water sun','lens lamp postcard sun socks kit towel'],
   ['lamp postcard tea flowers shell jam coffee','soap towel lamp tea flowers shell oil salt'],
   ['coffee cake juice meal milk bun bread','cake juice tea coffee berry jam loaf'],
   ['loaf bread milk bun jam coffee cake','cake bun bread berry tea juice loaf jam'],
   ['jam berry postcard shell flowers tea cake','flowers lamp postcard jam shell soap towel'],
   ['soap salt oil towel flowers tea sunscreen','towel soap oil salt sunscreen shell sun'],
   ['goggles sun towel sunscreen water kit socks','towel sun water sunscreen goggles soap shell'],
   ['grove breeze orchid towel socks','breeze orchid grove shell sun'],
   ['socks sun kit water sunscreen towel goggles','kit socks sun water bread juice sunscreen'],
   ['lens goggles postcard lamp towel sun kit','postcard lens goggles kit sunscreen water shell'],
   ['lamp shell postcard tea flowers towel soap','postcard lamp flowers shell tea jam lens'],
   ['shell tea soap flowers lamp salt oil','flowers shell tea soap towel jam postcard'],
   ['tea jam flowers cake berry bun milk','flowers tea cake jam coffee bread postcard'],
   ['orchid grove breeze flowers sun','grove orchid breeze towel shell'],
   ['glass lamp shell flowers postcard soap tea','lamp glass shell salt oil wood flowers'],
   ['soap towel salt oil flowers sunscreen tea','salt oil towel soap shell sun kit'],
   ['wood glass oil salt lamp shell postcard','oil wood salt glass flowers soap tea'],
   ['postcard shell flowers jam tea lens lamp','shell jam postcard flowers berry soap towel'],
   ['bread bun loaf milk jam coffee berry','loaf milk bun bread juice cake tea'],
   ['meal fish water juice salt oil tea','juice meal water fish coffee bread berry'],
   ['cake juice coffee berry bun jam tea','berry cake coffee milk juice bread flowers'],
   ['juice meal coffee water berry milk bun','coffee juice water meal cake tea loaf']
 ].map(a=>a.map(s=>s.split(' ')));
 const shelfPlans=[[5,4,5,4,6],[4,5,5,5,5],[5,5,4,5,5],[4,5,4,5,6]];
 const stockWidth={water:.08,milk:.103,juice:.148,jam:.142,shell:.215,lamp:.22,glass:.258,
    towel:.288,tea:.266,soap:.272,bun:.198,berry:.229,lens:.325,sun:.315,goggles:.303,
    postcard:.315,loaf:.302,fish:.307,wood:.303,salt:.233,oil:.255,flowers:.235,sunscreen:.251,
    bread:.28,meal:.29,coffee:.212,cake:.241,socks:.266,kit:.256};
 function editShelf(n,slot,side,fabric){
    const id=n*4+slot,style=id*2+(side>0?1:0),keys=edits[id][side>0?1:0];
    const plan=fabric?[3,3]:shelfPlans[(id+style)%4],rows=[];
    for(let l=0;l<plan.length;l++){
       const count=plan[l],base=.548+l*(fabric?1.238:.619),rise=shelfLift(l);
       const line=[];
       for(let j=0;j<count;j++){
         const k=(style+l)%2?count-1-j:j;
         const code=fabric?(l?[2,4,1]:[0,1,3])[k]:(k+[0,3,1,5,2][l]+style)%keys.length;
         const product=keys[code],hanger=!stockWidth[product],seed=style*41+l*7+j;
         const scale=(hanger?.91:fabric?1.052:l===4?.663:l===3?.779:count===5?.839:.91)*(1-.027*hash(seed,1));
         const reach=(hanger?.512:stockWidth[product])*scale;
         const weight=.36+.5*hash(seed,3)+(reach<.147?.19:0);
         line.push({product,seed,scale,hanger,reach,weight})
       }
       const slack=4.038-line.reduce((a,b)=>a+2*b.reach+.083,0);
       const total=line.reduce((a,b)=>a+b.weight,0);
       let x=-2.019;
       for(let j=0;j<count;j++){
         const {product,seed,scale,hanger,reach,weight}=line[j];
         const width=2*reach+.083+slack*weight/total;
         const hand=hash(seed,6)<.49?-1:1;
         const available=width-2*reach-.076;
         const boxed=available>.139&&hash(seed,19)>.18;
         const cw=boxed?min(available,.418):0;
         const spacing=boxed?.027:0;
         const centre=x+width*.5,offset=centre-hand*(cw+spacing)*.5;
         const depth=(l>=3?.056:-.002)-.023*hash(seed,9);
         const cover=fabric?1.116:.504;
         const pack=boxed?{dx:hand*(reach+spacing+cw*.5),w:cw,
             h:min(cover-rise-.018,(fabric?.36:.23)+.21*hash(seed,4)),
             d:min(.321,.116+.555*cw),z:-.052+.078*hash(seed,17)}:null;
         rows.push({key:product,x:offset,z:depth,y:base+rise,scale,
           tagZ:(.333-depth)/scale,tagY:-rise/scale,clip:false,head:base+cover,
           room:width*.5-.022,packDepth:-.104,tagTilt:rise?.061:undefined,
           boxed:pack,shelf:l});
         x+=width
       }
    }
    return rows
 }
 const places=[],adverts=[];
 function sale(id,name,n,x,z,a,goods){
   const spec={id:'tideShop'+id,name,x:X+x,z:Z+z,y:Yf(n),a,goods,gallery:id.startsWith('_')};
   for(let item of goods){
      const cloth=['breeze','grove','orchid'].includes(item.key);
      if(cloth)item.detailRange=id.includes('rack')?11.97:id.includes('window')?9.81:8.86;
      else if(id.includes('counter')||id.includes('isle')||id.includes('window'))item.detailRange=id.includes('counter')?7.83:7.77
   }
   places.push(spec);partial9.shopfront?.register(spec);
   return key=>partial9.shopfront?.browse(spec.id,typeof key==='string'?key:undefined)
 }
 function stockSpace(n,s,k,key,name){
    const slot=(s>0?2:0)+k,list=displays[n][slot],prefix='_'+n+'_'+slot+'_';
    const a=-s*PI/2,x=29*s,z=k?-6:10,isFabric=key==='wear';
    const offer=(id,u,v,goods)=>sale(prefix+id,name,n,x-s*v,z+s*u,a,goods);
    const hot=key==='cafe'||key==='bakery';
    const count=isFabric?3:min(list.length,4);
    const pitch=isFabric?.833:count===4?(hot?.488:.657):.815;
    const goods=list.slice(0,count).map((product,i)=>({
       key:product,x:(i-(count-1)/2)*pitch+(hot?.392:0),z:i%2?-.016:-.099,
       y:1.046,scale:isFabric?.729:hot?.752:count===4?.86:1.016,tagZ:.349,room:pitch*.5-.008
    }));
    const atTill=offer('counter',0,0,goods);
    adverts.push({n,s,k,key,name,slot,range:list});
    action(n,s*22.97,z,name+' · 看招牌商品',()=>atTill(list[0]),3.367,.72);
    action(n,s*27.436,z,name+' · 柜台选购',()=>atTill(list[0]),3.27,.927);
    for(let side of sides){
       const u=side*4.71;
       const pick=i=>list[(i+list.length*6+(side>0?2:0))%list.length];
       for(let j=0;j<2;j++){
          const pos=j?-.57:4.11,steps=inserts(isFabric,!j),row=[];
          let ix=0;
          for(let tray of steps){
            const pair=tray.w>1.5;
            for(let dx of pair?[-.425,.425]:[0]){
              const order=j?[2,0,3,1]:[0,1,2,3];
              const index=isFabric?ix+j:list.length===3?(j?[1,0,2,0]:[0,1,2,1])[ix]:order[ix]+(j&&list.length===5?1:0);
              const scale=isFabric?.94:tray.h>.92?.843:pair?.912:.965;
              row.push({key:pick(index),x:tray.x+dx,y:tray.h,z:isFabric?.021:ix%2?-.018:-.057,
                 scale,head:isFabric?2.5:['restaurant','cafe','bakery'].includes(key)?1.407:1.529,tagZ:.347,room:isFabric?.523:.398,packDepth:-.091});
              ix++
            }
          }
          const see=offer((j?'isle':'window')+side,u,pos,row);
          if(!j)action(n,s*21.831,z+s*u,name+' · 橱窗选购',()=>see(),2.792,.46);
          action(n,x-s*(j?.958:2.723),z+s*u,name+(j?' · 展台':' · 窗边陈列'),()=>see(),1.946,.662)
       }
       const rows=editShelf(n,slot,side,isFabric);
       const shelf=offer('rack'+side,u,-4.583,rows);
       action(n,x+s*3.044,z+s*u,name+' · 货架选购',()=>shelf(),2.45,.654)
    }
 }
 function fitted(index){
    const t=trades[index],key='room-'+t;
    if(kits.has(key))return kits.get(key).clone();
    const g=new T.Group(),q=model(g,false),c=identities[index][0];
    for(let s of sides)for(let z of [4.11,-.57])boutique(q,t,s*4.71,z,c);
    showcaseLights(q,t,c);
    q.end();g.name='灯具与展柜 · '+t;kits.set(key,g);return g
 }
 // A recessed window return and a stepped, vented head. The local
 // coordinate at +/-1.79 remains the clear jamb of the shop opening.
 function displayFront(m,x,sign){
   const l=x-2.918,r=x+2.918,z=5.701;
   const sheet=(a,b,base,top)=>{
     m.face([a,base,z],[b,base,z],[b,top,z],[a,top,z],0xb4dada,glass)
   };
   // One continuous low-iron viewing pane across the hero display.
   sheet(l+.04,r-.04,.162,2.953);
   sheet(l+.04,r-.04,3.025,3.633);
   m.panel(x,.079,z,5.836,.158,.197,0x8d887e,metal);
   m.panel(x,.161,z,5.823,.027,.135,blackened,metal);
   m.panel(x,2.992,z,5.818,.081,.118,silver,metal);
   m.panel(x,3.604,z,5.836,.158,.348,oak,wood);
   m.panel(x,3.563,z+.144,5.832,.104,.112,blackened,metal);
   m.panel(x,3.584,z-.174,5.235,.034,.019,0xffe7c2,light);
   for(let s of sides){
     let u=x+s*2.859;
     m.panel(u,1.828,z, .099,3.656,.271,bronze,metal);
     m.panel(u-s*.068,1.831,z+.061,.043,3.586,.118,blackened,metal);
     m.panel(x+s*1.866,1.846,z,.038,3.424,.068,silver,metal)
   }
   const jamb=x-sign*2.694;
   m.panel(jamb,1.835,z+.011,.436,3.67,.461,0xe7e1d7,flat);
   m.panel(jamb+sign*.186,1.846,z+.25,.049,3.649,.037,bronze,metal);
   m.panel(jamb,.063,z+.013,.449,.124,.476,silver,metal);
   // Upper pelmet screens both the display track and the warm wall wash.
   for(let v of [4.11,-.57]){
     m.panel(x,4.821,v,4.36,.199,1.566,0xd3cec2,flat);
     for(let s of sides)m.panel(x,4.714,v+s*.679,4.28,.076,.108,oak,wood);
     m.panel(x,4.693,v,3.62,.064,.127,blackened,metal)
   }
   // Skirting and a shallow valance bridge the cabinet and soffit.
   m.panel(x,.057,-4.758,5.916,.114,.117,bronze,metal);
   m.panel(x,4.385,-4.606,5.888,.994,.517,0xd8d3c9,flat);


 }
 function shop(n,s,k){
   const index=n*4+(s>0?2:0)+k,[key,name,eng]=catalog[n][index%4],c=identities[index][0],y=n*H,x=29*s,z=k?-6:10,a=-s*PI/2;
   let g=part(name,x,y,z,13.9,72),m=model(g,false),d=part(name+' · 细节',x,y,z,6.58,24);
   g.rotation.y=a;d.rotation.y=a;
   const seat=(u,w,f,b,t)=>{inside(x-w*s,z+u*s,b,f,y,y+t,'shop');shadow(x-w*s,y,z+u*s,b*.91,f*.69)};
   // Continuous glowing shelves behind the sales point. A clear back corridor runs along the exterior.
   m.panel(0,2.421,-5.1,15.4,4.842,.313,c,flat);seat(0,-5.1,15.4,.31,4.842);
   m.panel(0,2.409,-4.93,5.03,4.802,.191,0xdac7a9,wood);
   for(let side of sides){
     m.panel(side*2.278,2.439,-4.824,.024,4.734,.052,bronze,metal);
     m.panel(side*1.804,2.595,-4.829,.149,3.82,.038,0x705440,wood)
   }
   // The original silhouette stays in the far shell. Both near counters
   // are baked together in Blender and have the same seats and anchors.
   const proxy=index===4&&typeof Barista103!=='undefined'?group('中庭咖啡 · 远柜',g):null;
   const counter=proxy?model(proxy,false):m;
   shopRooms(m,seat,index,key,counter);
   storefront(m,seat,index,n,x,s,k);
   for(let u of sides){
     let v=4.71*u;
     const b=u*7.773,t=trades[index],p=identities[index][1];
     const hard=precisionTrade(t),open=t==='drape'||t==='trek'||t==='surf';
     const frame=hard?silver:open?gold:foodTrade(t)?bronze:oak;
     const backing=hard?c:foodTrade(t)?p:open?quartz:warmGrey;
     plane(m,v,.177,-4.929,4.134,3.451,backing,hard?metal:open?cloth:flat);
     m.panel(v,.27,-4.56,4.207,.464,.671,c,open?wood:flat);
     boutiqueEnd(m,u,v,c,index);
     m.panel(b,2.42,.297,.19,4.84,11.063,sand,stone);
     seat(b,.3,.201,11.059,4.84);
     displayFront(m,v,u);
     seat(v,5.702,5.844,.067,4.282);
     m.panel(u*7.671,.048,.317,.109,.096,10.52,silver,metal);
     for(let j of [-1,1]){
       m.panel(v+j*2.129,1.828,-4.581,open?.054:.128,3.57,.696,frame,hard||open?metal:wood);
       m.panel(v+j*2.129,1.828,-4.224,.036,3.17,.021,bronze,metal)
     }
     seat(v,-4.588,4.39,.696,3.492);
     for(let j=0;j<=4;j++){
       if(key==='wear'&&j%2)continue;
       let py=.507+j*.619;
       if(j>=3&&key!=='wear'){
         // Low goods on the top shelves must still be visible from eye
         // height. Carry the clear front plate on a recessed rear cleat.
         m.panel(v,py,-4.849,4.291,.082,.176,frame,hard?metal:wood);
         m.panel(v,py+.025,-4.494,4.275,.032,.539,0xc6d6d5,glass)
       }else m.panel(v,py,-4.583,4.291,.082,.706,hard?frame:foodTrade(t)?c:oak,hard?metal:wood);

       const lift=key==='wear'?0:shelfLift(j);
       if(lift){
         // Clear bent-glass risers keep the small stock in sight from the
         // aisle. Price clips stay at the front edge of the lower board.
         const base=py+.041;
         m.panel(v,base+lift-.006,-4.572,4.063,.012,.566,0xb6d3d0,glass);
         for(let side of [-1,0,1])m.panel(v+side*2.022,base+(lift-.012)*.5,-4.572,.014,lift-.012,.566,0xb6d3d0,glass)
       }
     }
     // A slim folded lip conceals the diodes. Aim the diffuser toward
     // the rear panel, with the final rail let into the top fascia.
     for(let l=1;l<=5;l++){
       if(key==='wear'&&l<5&&l%2)continue;
       const h=l===5?3.551:.466+l*.619;
       const setback=l>=3&&l<5&&key!=='wear'?.449:0;
       m.panel(v,h-.015,-4.337-setback,4.094,.03,.115,0xa99478,metal);
       m.panel(v,h-.021,-4.278-setback,4.098,.044,.01,bronze,metal);
       m.panel(v,h-.028,-4.371-setback,4.036,.009,.046,0xffdfb3,light,0,[.233,0,0])
     }
     for(let t of [4.11,-.57]){
       island(m,index,v,t);
       const fabric=key==='wear',food=['restaurant','cafe','bakery'].includes(key);
       const tint=fabric?0xb59c79:food?0x91644c:key==='tech'?0x324b4f:0x696b5b;
       for(let {x:dx,w,h} of inserts(fabric,t>0)){
         const u=v+dx;
         m.panel(u,(.767+h-.015)/2,t,w-.022,h-.782,.778,tint,wood);
         m.panel(u,h-.012,t,w,.006,.795,0xb39b77,metal);
         m.panel(u,h-.0045,t,w-.009,.009,.786,fabric?sand:food?0xe5d4bc:hard?storm:0x98a59d,stone)
       }
       seat(v,t,3.984,1.012,key==='wear'?1.96:1.561);
       for(let j of [-1,1]){
         const xx=v+j*.98;
         m.panel(xx,4.599,t,.239,.144,.232,blackened,metal);
         m.disc(xx,4.522,t,.081,.014,champ,light,8)
       }
     }
     m.panel(u*2.011,1.873,5.918,.091,3.746,.109,oak,wood)
   }
   saleDesk(counter,index);if(proxy)counter.end();
   seat(0,0,4.226,1.184,1.067);
   clerk(x+s*1.253,y,z,a);
   m.panel(0,4.271,5.697,15.62,1.197,.572,c,flat);
   m.panel(0,3.682,5.92,15.561,.074,.262,gold,metal);
   m.panel(0,4.864,5.887,15.59,.094,.352,blackened,metal);
   m.panel(0,4.862,6.091,15.638,.135,.136,oak,wood);
   m.panel(0,4.848,6.019,14.98,.021,.021,0xffe2b9,light);
   m.panel(0,3.653,5.443,3.855,.156,.791,0x8f8071,metal);
   label(g,0,4.269,6.003,3.775,0,name,eng);
   const t=trades[index],recess=t==='drape'||t==='edition'||t==='timber';
   label(d,0,recess?.599:.526,recess?.446:precisionTrade(t)||t==='surf'||t==='trek'?.502:foodTrade(t)?.576:.589,recess?1.521:1.677,0,name,eng);
   d.add(fitted(index));m.end();
   d.userData.fitOut=()=>{
      const craft=model(d,false);tradeWall(d,craft,index,proxy);windowDisplay(d,craft,index);craft.end()
   };
   g.userData.shop=true;d.userData.trade=trades[index];d.userData.edition=programme[index];
   stockSpace(n,s,k,key,name);
   if(index===2||index===11||index===4){
     const sample=index===4?1.404:index===2?-.752:.752;
     action(n,x+s*2.185,z+sample*s,index===4?'中庭咖啡 · 试试手冲':'光学工作台 · 试调光圈',()=>{
        if(d.userData.fitOut){d.userData.fitOut();delete d.userData.fitOut}
        d.userData.testPiece()
     },1.117,.881)
   }
   if(key==='cafe'&&n===1)point('cafe','中庭咖啡',1,-27.011,10,-PI/2,-.052,'二层西廊。可选购咖啡、便当与甜点。')
 }
 function welcome(m){
   const y=0,z=14.002;
   pad(m,0,0,z,5.861,.119,1.36,.64,bronze,metal);
   pad(m,0,.119,z,5.791,.829,1.321,.62,0x385952,stone);
   pad(m,0,.905,z,5.856,.051,1.364,.644,champ,light);
   pad(m,0,.958,z,6,.092,1.5,.695,pearl,stone);
   for(let j=0;j<12;j++)for(let s of sides)m.panel((1.21+j*.091)*s,.528,z+.669,.035,.751,.036,gold,metal);
   label(live,0,.521,z+.672,2.164,0,'礼  宾','C O N C I E R G E');
   for(let j of sides){
     if(j<0)cash(m,-1.581,1.049,z+.04);bouquet(m,j*2.536,1.049,z,.163);
     pot(m,j*6.136,0,17.84,.86);
     const x=j*8.418;
     pad(m,x,0,18.12,1.891,.174,.861,.371,bronze,metal);
     pad(m,x,.175,18.12,1.781,2.891,.318,.156,ink,metal);
     inside(x,18.12,1.836,.789,0,3.1,'sign');
     label(live,x,2.574,18.292,1.564,0,j>0?'上行   ↗':'↖   西廊',j>0?'E S C A L A T O R':'C A F É    2 F');
     label(live,x,1.933,18.292,1.551,0,'电梯  ↑  北厅','L I F T    1 – 13');
     label(live,x,1.269,18.292,1.542,0,j>0?'东廊 · 数码':'西廊 · 衣橱',j>0?'O P T I C S':'L I N E N');
     action(0,x,19.42,'导览 · 前往各楼层',lift,2.344)
   }
   // Lacquered valet tray, folded city guide, brass bell and key sleeves.
   pad(m,-.062,1.051,z+.206,.829,.029,.414,.051,bronze,metal,5);
   pad(m,-.062,1.081,z+.206,.797,.009,.389,.046,ink,cloth,5);
   for(let i=0;i<4;i++){
     m.panel(-.263,1.096+i*.006,z+.229,.282,.006,.191,i%2?pearl:reed,flat,0,[0,i*.039,0]);
   }
   for(let i=0;i<4;i++)m.panel(-.256,1.12,z+.196+.025*i,.119+.04*(i%2),.004,.006,bronze,metal);
   m.disc(.16,1.117,z+.224,.104,.042,bronze,metal,21);
   spun(m,.16,1.135,z+.224,[[.089,0],[.077,.041],[.054,.062],[.012,.076]],gold,metal,19);
   m.disc(.16,1.226,z+.224,.01,.034,gold,metal,10);
   m.disc(.16,1.24,z+.224,.029,.011,gold,metal,11);
   clerk(-.722,0,z-1.271,0);
   inside(0,z,5.741,1.46,0,1.066,'desk');shadow(0,0,z,5.02,1.68);
   const keepsake=sale('G','潮汐商场 · 礼宾台',0,0,z,0,
     [{key:'postcard',x:.911,y:1.05,z:-.018,scale:1.02},{key:'shell',x:1.731,y:1.05,z:-.068}]);
   action(0,0,15.568,'潮汐商场 · 礼宾与选购',()=>keepsake('postcard'),3.283,1.03);
   point('mall','潮汐商场',0,0,16.774,0,.102,'正前方为礼宾台。东廊上行、西廊下行，北厅电梯直达十三楼。');
   // The three rings share a mounting plate under the lower footbridge.
   m.panel(0,10.388,12.78,3.337,.066,1.481,0xb7a58b,metal);
   for(let i=0;i<3;i++){
     let r=2.29-i*.498,h=6.39+i*.509;
     m.hoop(0,h,z,r,.062,bronze,metal,'y',56);
     m.hoop(0,h-.047,z,r,.022,champ,light,'y',56);
     for(let j=0;j<3;j++){
       let x=r*cos(j*2.094+i*.45),w=z+r*sin(j*2.094+i*.45);
       const u=x*.641,v=12.78+(w-z)*.292;
       m.pole([x,h,w],[u,10.366,v],.014,bronze,metal,5);
       m.disc(u,10.39,v,.071,.081,blackened,metal,8)
     }
   }
 }
 // A continuous box girder spans the shop piers. Its tapered outriggers
 // terminate at the edge beam, never across the moving stairwell.
 function arcadeBeam(m,y,s){
   const beam=s*22.43;
   m.panel(beam,y+4.66,2.04,.852,.507,33.312,0xd1c8b9,flat);
   m.panel(beam,y+4.393,2.04,.702,.046,33.172,oak,wood);
   m.panel(beam-s*.429,y+4.479,2.04,.087,.139,33.306,bronze,metal);
   m.panel(beam-s*.381,y+4.563,2.04,.087,.047,33.225,0xffdca5,light);
   for(let z of [-14.31,2,18.39]){
     const a=beam-s*.337,b=s*(z===2?16.315:9.21);
     const start=[a,y+4.133,z],end=[b,y+4.685,z];
     // Structural return is boxed into the slab on both sides.
     const section=(p,side)=>[p[0],p[1],p[2]+side*.209];
     for(let j of sides){
       let p=section(start,j),q=section(end,j);
       m.face(p,q,[b,y+4.921,q[2]],[a,y+4.921,p[2]],warmGrey,flat)
     }
     m.face(section(start,-1),section(start,1),section(end,1),section(end,-1),oak,wood);
     m.panel(b,y+4.804,z,.154,.241,.431,silver,metal);
     m.disc(beam,y+4.257,z,.553,.119,bronze,metal,12);
     m.disc(beam,y+4.354,z,.641,.093,0xd2c8b6,flat,12)
   }
 }
 function stores(m){
   welcome(m);tide.push(employees);
   for(let n=0;n<6;n++){
     let y=n*H;
     for(let s of sides){
       for(let k=0;k<2;k++)shop(n,s,k);
       arcadeBeam(m,y,s);
       for(let z of [-14.31,2,18.39]){
         let x=s*22.43;
         m.disc(x,y+2.179,z,.458,4.358,0xe4ded1,stone,22);
         m.disc(x,y+.19,z,.506,.379,bronze,metal,16);
         m.disc(x,y+.397,z,.483,.044,silver,metal,16);
         inside(x,z,.881,.881,y,y+H,'pillar');shadow(x,y,z,1.01,1.01)
       }
       // Vertical rhythm along the front bays, low bronze baffles under each ceiling.
       for(let j=0;j<26;j++)m.panel(s*(10.66+j*.949),y+4.801,22.797,.068,.217,6.789,reed,wood);
       for(let k=0;k<10;k++){
         let z=-18.59+k*4.36;
         m.disc(19.52*s,y+4.832,z,.278,.109,bronze,metal,10);
         m.disc(19.52*s,y+4.77,z,.204,.029,champ,light,10)
       }
       boxGarden(m,25.01*s,y,22.93,6.02,1.732,.85,.594);
       // Long benches at each landing leave a 4 m ring along both shopfronts.
       for(let z of [18.64,-11.87]){
         let x=s*12.35;
         pad(m,x,y,z,4.82,.36,1.153,.535,reed,wood);
         pad(m,x,y+.359,z,4.85,.164,1.159,.525,n%2?0xa77768:0x477069,cloth);
         inside(x,z,4.779,1.139,y,y+.519,'seat');shadow(x,y,z,4.11,1.28)
       }
     }
     const txt=(n+1)+'F   '+stack[n].split(' · ')[0];
     let g=part('北厅导向',0,y,-11.373,42,65);
     for(let s of sides){
       let x=s*7.691;
       m.panel(x,y+3.709,-11.37,5.141,1.139,.192,ink,metal);
       m.panel(x,y+3.169,-11.37,5.15,.063,.231,gold,metal);
       for(let j of sides){
         m.panel(x+j*1.805,y+4.598,-11.37,.036,.787,.036,bronze,metal);
         m.panel(x+j*1.805,y+4.879,-11.37,.176,.092,.123,blackened,metal)
       }
       label(g,x,3.738,.114,4.492,0,txt,'↑    电 梯     /     L I F T    1 – 13')
     }
   }
 }
 // Turned fittings are generated from measured radial profiles to keep the lips
 // of ceramics, spun metal and glassware consistent at each service island.
 function spun(m,x,y,z,rows,c,mat,segments=16){
   let prev=null,dy=0;
   for(let [r,h] of rows){
     let p=disk(x,z,max(.0001,r),max(.0001,r),segments);
     if(prev)flange(m,prev,p,y+dy,c,mat,h-dy);
     prev=p;dy=h
   }
 }
 function espresso(q,x,y,z){
   // Perforated drip tray, group head valves, twin steam tubes and a gauge.
   pad(q,x,y+.009,z,1.011,.107,.622,.077,0x9c8b72,metal,4);
   pad(q,x,y+.106,z,1.023,.02,.615,.076,ink,metal,4);
   for(let j=-12;j<=12;j++)q.panel(x+j*.037,y+.131,z+.099,.014,.009,.357,steel,metal);
   q.panel(x,y+.306,z-.214,1.012,.421,.158,0x294849,metal,.032);
   pad(q,x,y+.456,z,1.103,.176,.631,.085,0x365555,metal,5);
   pad(q,x,y+.638,z,1.113,.021,.625,.092,bronze,metal,5);
   q.panel(x,y+.483,z+.319,.962,.016,.012,champ,light);
   q.panel(x,y+.61,z+.319,.95,.01,.013,gold,metal);
   q.pole([x,y+.55,z+.315],[x,y+.55,z+.338],.069,gold,metal,22);
   q.pole([x,y+.55,z+.338],[x,y+.55,z+.346],.057,cream,flat,20);
   q.pole([x,y+.55,z+.349],[x+.018,y+.59,z+.349],.004,ink,metal,4);
   for(let j=-4;j<=4;j++){
     let u=sin(.42*j),w=cos(.42*j);
     q.pole([x+u*.044,y+.55+w*.044,z+.351],[x+u*.051,y+.55+w*.051,z+.351],.0022,bronze,metal,4)
   }
   for(let s of sides){
     const u=x+s*.237;
     q.disc(u,y+.402,z+.138,.082,.121,steel,metal,14);
     q.disc(u,y+.427,z+.138,.086,.054,gold,metal,14);
     q.pole([u,y+.37,z+.138],[u+s*.174,y+.352,z+.301],.023,0x654738,wood,7);
     for(let j=0;j<4;j++){
       let a=u+(j-1.5)*.079;
       q.pole([a,y+.547,z+.315],[a,y+.547,z+.337],.024,steel,metal,9);
       q.pole([a,y+.547,z+.337],[a,y+.547,z+.342],.013,j===1?champ:ink,j===1?light:metal,7)
     }
     q.pipe([[x+s*.439,y+.471,z+.197],[x+s*.501,y+.364,z+.233],[x+s*.481,y+.224,z+.263]],.012,steel,metal,6,7);
     q.disc(x+s*.454,y+.401,z+.204,.038,.071,dark,metal,9);
     spun(q,u,y+.136,z+.117,[[.039,0],[.062,.022],[.077,.096],[.068,.098]],cream,flat,18);
     q.disc(u,y+.229,z+.117,.068,.004,0x583825,flat,18);
     q.hoop(u+.078*s,y+.192,z+.117,.03,.008,pearl,flat,'z',10);
     for(let j=0;j<3;j++){
       let a=u+(j-1)*.138;
       spun(q,a,y+.658,z-.017,[[.069,0],[.052,.068],[.041,.083],[.001,.085]],cream,flat,12);
       q.hoop(a+.061*s,y+.697,z-.017,.021,.007,pearl,flat,'z',8)
     }
     q.pole([x+s*.479,y+.667,z+.206],[x+s*.479,y+.741,z+.206],.008,steel,metal,6)
   }
   q.pole([x-.479,y+.741,z+.206],[x+.479,y+.741,z+.206],.009,steel,metal,6);
   const u=x+.823;
   pad(q,u,y+.008,z,.337,.051,.449,.064,bronze,metal,4);
   q.disc(u,y+.247,z-.033,.122,.416,ink,metal,14);
   q.disc(u,y+.478,z-.033,.136,.092,steel,metal,14);
   q.disc(u,y+.529,z-.033,.123,.042,gold,metal,14);
   spun(q,u,y+.546,z-.033,[[.074,0],[.147,.126],[.147,.309]],sea,glass,16);
   spun(q,u,y+.546,z-.033,[[.069,0],[.14,.125],[.139,.223],[.001,.228]],0x5b3930,wood,16);
   q.disc(u,y+.861,z-.033,.151,.032,dark,metal,16);
   q.pole([u,y+.479,z+.068],[u,y+.284,z+.133],.032,steel,metal,8);
   for(let j=0;j<3;j++)q.disc(u,y+.096+j*.034,z+.121,.081,.042,cream,flat,14)
 }
 function iced(q,x,y,z,i){
   q.disc(x,y+.005,z,.081,.01,bronze,metal,16);
   spun(q,x,y,z,[[.052,.009],[.055,.039],[.068,.239],[.063,.241],[.052,.038]],0xc1dcda,glass,15);
   let c=[0xaa4740,0xd89349,0x9ca854][i%3];
   spun(q,x,y,z,[[.048,.018],[.061,.19],[.001,.191]],c,flat,14);
   for(let k=0;k<3;k++)q.panel(x+.028*cos(k*2),y+.198,z+.027*sin(k*2),.048,.041,.047,0xe0eaea,glass,0,[.3,k,.386]);
   q.pole([x+.04,y+.196,z+.025],[x+.06,y+.241,z+.011],.044,0xf1ca73,flat,11);
   q.pole([x-.018,y+.17,z],[x-.069,y+.321,z-.017],.005,pearl,metal,5)
 }
 function porcelain(q,x,y,z){
   spun(q,x,y,z,[[.003,.009],[.076,.009],[.129,.024],[.129,.032],[.076,.02],[.001,.017]],cream,flat,17);
   spun(q,x,y,z,[[.044,.022],[.067,.047],[.082,.126],[.076,.128]],pearl,flat,19);
   q.hoop(x+.078,y+.093,z,.036,.009,pearl,flat,'z',12);
   band(q,disk(x,z,.082,.082,19),y+.118,.006,gold,metal);
   q.disc(x,y+.123,z,.075,.004,0x854f31,flat,19);
   for(let u of sides){
     for(let j=0;j<4;j++){
       let a=x+u*(.025-.004*j),b=z-.032+.019*j;
       plate(q,disk(a,b,.024-.003*j,.009,10),y+.127,0xefd4b3,flat)
     }
   }
 }
 function lantern(q,x,y,z,tall=1){
   q.disc(x,y+.019,z,.094,.032,bronze,metal,13);
   q.disc(x,y+.163*tall,z,.013,.293*tall,gold,metal,7);
   let t=y+.278*tall;
   spun(q,x,t,z,[[.132,0],[.093,.138],[.001,.145]],0xffe8bc,light,19);
   band(q,disk(x,z,.133,.133,19),t,.015,gold,metal);
   q.disc(x,t+.147,z,.066,.011,gold,metal,14);
   q.disc(x,t+.16,z,.024,.023,bronze,metal,9)
 }
 function cloche(q,x,y,z,i){
   q.disc(x,y+.054,z,.19,.049,gold,metal,16);
   q.disc(x,y+.091,z,.217,.038,pearl,stone,19);
   tableSetting(q,x,y+.107,z,i);
   spun(q,x,y,z,[[.212,.115],[.201,.336],[.164,.401],[.094,.447],[.019,.469]],0xc2dfdb,glass,20);
   q.disc(x,y+.478,z,.043,.028,gold,metal,9)
 }
 const diningRows=new Map();
 function groupTables(){
   for(let [g,{setting,frames}] of diningRows){
     for(let obj of setting.children){
       const row=new T.InstancedMesh(obj.geometry,obj.material,frames.length);
       frames.forEach((v,i)=>row.setMatrixAt(i,v));
       row.name='潮庭 · 餐具与软椅';row.receiveShadow=true;
       g.add(row)
     }
   }
   diningRows.clear()
 }
 function diningKit(n,c){
   const k='table-'+c+'-'+n;
   if(kits.has(k))return kits.get(k);
   const g=new T.Group(),q=model(g,false);
   q.disc(0,.038,0,.39,.074,bronze,metal,18);
   if(n===10||n===5)spun(q,0,.066,0,[[.34,0],[.249,.073],[.152,.426],[.248,.655]],n===10?oak:clay,wood,18);
   else q.disc(0,.393,0,.068,.695,bronze,metal,9);
   q.disc(0,.74,0,.751,.063,bronze,metal,32);
   q.disc(0,.78,0,.741,.036,cream,stone,32);
   for(let s of sides){
     if(n===1||n===10||n===12)spindleChair(q,s*1.056,s,c,n);
     else easyChair(q,s*1.056,0,0,s,n===5?0x7e5049:c);
     q.disc(s*.411,.805,0,.253,.012,n===11?0xa18066:0x819280,cloth,20);
     q.disc(s*.411,.816,0,.196,.014,cream,flat,18);
     // Each place setting is populated from the live catalogue below.
     q.panel(s*.364,.811,.296,.307,.024,.115,sand,cloth);
     q.panel(s*.364,.837,.296,.057,.023,.121,gold,metal);
     for(let k of sides){
       let u=s*.357,v=-.239+k*.03;
       q.panel(u,.813,v,.223,.012,.014,steel,metal);
       q.panel(u-s*.101,.812,v,.077,.013,.03,steel,metal)
     }
     iced(q,s*.271,.804,-.412,n+(s+1))
   }
   if(n===10)teaPot(q,0,.801,.166);
   else if(n===1||n===6){
     vase(q,.006,.801,.151,.077,.179,jade);
     for(let j=-1;j<=1;j++){
       q.pole([0,.94,.151],[j*.055,1.176-.044*abs(j),.173],.006,0x687041,wood,5);
       spun(q,j*.055,1.123-.044*abs(j),.173,[[.012,0],[.037,.028],[.036,.067],[.019,.082]],j?apricot:blush,cloth,9)
     }
   }else lantern(q,0,.799,.113);
   g.name='手工餐瓷与桌灯';q.end();kits.set(k,g);return g
 }
 function cushion(m,x,y,z,w,h,d,c,rot=0){
   const p=round(x,z,w,d,min(w,d)*.27,4);
   const curve=(scale,u)=>p.map(([a,b])=>[x+(a-x)*scale,z+(b-z)*scale+u]);
   let stack=[[0,.79],[.05,.934],[.17,.986],[.49,1],[.53,1.012],[.573,1],[.84,.967],[.947,.911],[1,.83]],prev;
   for(let j=0;j<stack.length;j++){
     let [v,scale]=stack[j],u=rot*h*v,r=curve(scale,u);
     if(prev)flange(m,prev,r,y+stack[j-1][0]*h,j===4?0xd7c7a8:c,cloth,(v-stack[j-1][0])*h);
     prev=r
   }
   plate(m,prev,y+h,c,cloth)
 }
 function easyChair(q,x,y,z,s,c){
   q.disc(x,y+.332,z,.411,.047,bronze,metal,22);
   spun(q,x,y,z,[[.345,.349],[.411,.381],[.422,.427],[.425,.431],[.418,.467],[.374,.496],[.0001,.508]],c,cloth,24);
   band(q,disk(x,z,.423,.423,24),y+.426,.007,gold,metal);
   for(let i=0;i<4;i++){
     let a=PI*.25+i*PI*.5;
     q.pole([x+.391*cos(a),y,z+.391*sin(a)],[x+.335*cos(a),y+.37,z+.335*sin(a)],.022,bronze,metal,7);
     q.pole([x+.391*cos(a),y,z+.391*sin(a)],[x+.39*cos(a),y+.037,z+.39*sin(a)],.026,gold,metal,6)
   }
   const point=(i,t,r)=>{
     let a=i/22*3.18-1.59,edge=1-.36*abs(a/1.59)**3,b=r+.054*t;
     return [x+s*cos(a)*b,y+.38+t*.607*edge,z+sin(a)*b]
   };
   for(let j=0;j<22;j++){
     const A=(t,r)=>point(j,t,r),B=(t,r)=>point(j+1,t,r);
     q.face(A(0,.432),A(1,.432),B(1,.432),B(0,.432),c,cloth);
     q.face(A(0,.371),A(1,.371),B(1,.371),B(0,.371),c,cloth);
     q.face(A(1,.432),A(1,.371),B(1,.371),B(1,.432),c,cloth);
     q.face(A(.969,.434),B(.969,.434),B(.993,.434),A(.993,.434),gold,metal);
     q.face(A(.046,.434),B(.046,.434),B(.081,.434),A(.081,.434),gold,metal);
     if(j%2===1)q.face(A(.088,.433),A(.954,.433),point(j+.085,.954,.433),point(j+.085,.088,.433),0xc5a986,cloth)
   }
   for(let j of [0,22])q.face(point(j,0,.432),point(j,1,.432),point(j,1,.371),point(j,0,.371),gold,metal)
 }
 // A bridge is often seen from the floor below. Keep one walker and the
 // concierge present in that sightline. Local guests still use Guests9.
 let crossing=null;
 function upperLife(t){
   let y=P.y-F,visible=fxPreference!=='light'&&abs(P.x-X)<26&&abs(P.z-Z)<28&&y<21&&y>-.4;
   if(!visible){if(crossing)crossing.root.visible=false;return}
   const high=y<3.1||y>13.38,base=high?2*H:0,k=t*(high?.107:.204)+(high?.1:-.46),u=sin(k);
   const x=u*(high?10.21:5.27),z=high?12.764:9.628;
   if(!crossing){
     crossing=makeActor('guide');crossing.root.name='潮庭 · 过桥行人';lower.add(crossing.root)
   }
   crossing.root.visible=abs(y-base)>2.35;
   crossing.root.position.set(x,base+.002,z);
   crossing.root.rotation.y=Math.atan2(cos(k),.092*sin(k));
   crossing.pose(t,1.11*abs(cos(k)),false,'',0,false)
 }
 function floorGlow(q,x,y,z,w,d){
   const p=round(x,z,w,d,min(w,d)*.371,4);
   band(q,p,y+.047,.027,0xa38a68,metal)
 }
 function chaise(q,x,y,z,s,c,w){
   // s indicates the back of a chaise. Cushion returns are graded so the
   // light glides around the piping when the sun passes the balcony.
   floorGlow(q,x,y,z,w+.016,1.204);
   let b=z+s*.435;
   cushion(q,x,y+.362,b,w-.19,.582,.311,c,.134*s);
   for(let k of sides){
     let a=x+k*(w*.5-.291);
     cushion(q,a,y+.368,z,.393,.348,.962,c);
     const fold=hash(Math.round(100*x)+k,Math.round(z*51));
     cushion(q,x+k*(w*.5-.814-.187*fold),y+.448,z+s*(.126+.064*fold),
       .528+fold*.089,.446+fold*.087,.269,k>0?0xd3b799:0x719790,s*(.157+.125*fold));
     let u=x+k*(w*.5-.821);
     q.pole([u,y+.671,z+.134*s],[u,y+.671,z+.019*s],.026,bronze,metal,9)
   }
   for(let j=-3;j<=3;j++){
     let u=x+j*.417;
     q.panel(u,y+.656,b-s*.1,.009,.429,.016,0xcfb792,cloth,0,[-.103*s,0,0])
   }
 }
 function fitting(q,x,y,z,s){
   q.disc(x,y+.031,z,.254,.062,bronze,metal,17);
   q.disc(x,y+.61,z,.03,1.162,gold,metal,8);
   const r=s?.37:.289;
   spun(q,x,y+1.013,z,[[r,.018],[r*.749,.438],[.002,.461]],0xffe5b5,light,21);
   for(let i=0;i<21;i++){
     let a=TAU*i/21,p=(k,h)=>[x+r*k*cos(a),y+1.013+h,z+r*k*sin(a)];
     q.pole(p(1.011,.018),p(.758,.437),.006,0xd7b582,wood,4)
   }
   q.disc(x,y+1.034,z,r*1.01,.023,bronze,metal,20);q.disc(x,y+1.47,z,.061,.038,gold,metal,10)
 }
 function decor(m,sky){
   tide.push(upperLife);
   // Greenery is rooted inside the stone planter, never on its underside.
   for(let i=1;i<6;i++)for(let s of sides)for(let j=0;j<7;j++){
     const u=s*(2.796+j*1.082);
     plant('drape',u,i*H+.612,-7.068,.652+.47*hash(i,j+31),.21*j)
   }
   for(let n=0;n<6;n++){
     let y=n*H,g=part('廊下软座',0,y,0,6.39,52),q=model(g,false);
     for(let s of sides)for(let z of [18.64,-11.87]){
       let x=12.35*s;
       chaise(q,x,0,z,z>0?1:-1,n%2?0x986551:0x477069,4.767);
       q.disc(x+s*2.13,.723,z,.136,.018,bronze,metal,16)
     }
     q.end()
   }
   for(let n of [6,7,8,9,10,11,12]){
     let y=n*H,g=part('临海软装 · '+(n+1)+'F',0,y,0,6.43,53),q=model(g,false);
     if(n===12){
       for(let x of [-24.016,-17.581,-9.766]){
         chaise(q,x,0,-9.52,-1,0x375a51,4.083);
         for(let s of sides){
           let u=x+s*2.34;
           q.disc(u,.27,-9.482,.221,.527,reed,wood,20);
           q.disc(u,.54,-9.482,.246,.027,gold,metal,19);lantern(q,u,.558,-9.482);
           inside(u,-9.482,.459,.47,y,y+.96,'seat');shadow(u,y,-9.482,.405,.408)
         }
       }
       for(let j=0;j<4;j++){
         let x=-23.724+j*5.841;

         // Runners are cut in a controlled oval to leave the clear circulation strip.
         pad(q,x,.003,-18.437,3.424,.005,2.488,1.05,0xad9a7f,cloth);
         let line=round(x,-18.437,3.284,2.361,1.033,6);
         flange(q,line,round(x,-18.437,3.221,2.298,1.002,6),.009,pearl,cloth)
       }
     }else{
       for(let s of sides){
         let x=-15.91+s*5.13;
         fitting(q,x,0,-19.611,true);
         inside(x,-19.611,.514,.513,y,y+1.53,'lamp');
         shadow(x,y,-19.611,.636,.627)
       }
       floorGlow(q,-15.91,0,-19.647,9.633,1.499);
       if(n===11||n===10||n===6){
         const count=n>=10?4:3;
         for(let i=0;i<count;i++){
           let x=-23.04+i*(count===4?5.39:7.86),z=-10.915;
           pad(q,x,.003,z,3.95,.005,2.912,1.423,n===10?0x7b8679:0xac927a,cloth,8);
           for(let k of [0,.112])flange(q,round(x,z,3.84-k,2.8-k,1.35-k*.5,8),round(x,z,3.778-k,2.739-k,1.314-k*.5,8),.009,k?0x735944:0xe4c5a1,cloth);
           // Suspended porcelain and brushed brass shade, above the walking envelope.
           q.disc(x,3.848,z,.017,1.998,gold,metal,5);
           q.disc(x,2.919,z,.091,.17,gold,metal,12);
           spun(q,x,2.644,z,[[.481,0],[.454,.083],[.273,.182],[.071,.228]],0xd2b89b,metal,23);
           q.disc(x,2.629,z,.445,.037,champ,light,21);
           q.disc(x,2.65,z,.481,.033,bronze,metal,21)
         }
         // Split sheers leave framed views of the horizon from each table.
         for(let i=0;i<count-1;i++){
           let x=-23.04+(i+.5)*(count===4?5.39:7.86);
           for(let j=0;j<24;j++){
             let p=(k,h)=>[x+(k-12)*(.051+.015*(1-h)),.063+h*4.762,-7.84+.078*sin(k*1.15)+.065*sin(h*3)];
             q.face(p(j,0),p(j,1),p(j+1,1),p(j+1,0),0xe5d6be,cloth)
           }
           q.panel(x,1.342,-7.684,1.645,.081,.053,bronze,metal);
           inside(x,-7.866,1.596,.281,y,y+4.81,'drape')
         }
       }
       if(n>=7&&n<=9){
         const east=28.5-3.67*(n-6);
         for(let i=0;i<(east>22?3:east>16?2:1);i++)chaise(q,7.581+i*4.971,0,-21.568,-1,n===8?0x725445:ink,4.029)
       }
       if(n>6){
         const east=28.5-3.67*(n-6);
         for(let s of sides)floorGlow(q,east+2.37,0,-16+s*2.456,1.69,2.373)
       }
     }
     q.end()
   }
   // The tower terraces read as shaded garden ledges even across the bay.
   for(let n=7;n<=11;n++){
     let y=n*H,w=61-4.1*(n-6),cx=-2-1.62*(n-6);
     for(let k=0;k<2;k++){
       let u=cx+(k===0?-1:1)*(w*.5-9.25);
       pad(sky,u,y,-6.836,5.663,.438,1.071,.41,0xc6b196,stone,4);
       floorGlow(sky,u,y,-6.836,5.689,1.113);
       for(let i=0;i<9;i++){
         let x=u+(i-4)*.607;
         plant(i%3?'sedge':'bloom',x,y+.443,-6.664,.611+.33*hash(i,n),i*1.743);
         if(i%2)plant('drape',x,y+.41,-6.149,.927+.629*hash(n,i),.023*i)
       }
     }
   }
 }
 // A visit to an exhibit or a seat uses the island journal's normal camera and
 // snapshot path. The player's own pre-interaction position is the exit.
 function linger(title,x,y,z,yaw,pitch,angle=62,zoomable=false){
   let zoom=0;
   const s={kind:'rest9',title,pad:true,buttons:[
     ['KeyE','离开',()=>Trips.leave(true),'main'],
     ['Space','拍照',()=>Trips.snapshot(title)]
   ]};
   if(zoomable)s.buttons.push(['KeyQ',()=>['1×','2×','3×'][zoom],()=>{zoom=(zoom+1)%3}]);
   s.tick=(dt,j)=>{
     s.pan=clamp(s.pan+j.h*dt,-PI,PI);s.tilt=clamp(s.tilt+j.v*dt,-1.08,1.08);
     Trips.status(title,(zoomable?'Q 变焦 · ':'')+'拖动环顾 · 空格拍照 · E 返回')
   };
   s.lens=()=>Trips.camera(X+x,F+y,Z+z,yaw+s.pan,pitch+s.tilt,angle/(1+zoom));
   Trips.begin(s)
 }
 function table(q,x,y,z,n,c,local,kind='restaurant'){
   let t=local?0:y;
   const setting=diningKit(n,c);
   let owner=q.parent;
   if(!diningRows.has(owner))diningRows.set(owner,{setting,frames:[]});
   diningRows.get(owner).frames.push(new T.Matrix4().makeTranslation(x,t,z));
   shadow(x,y,z,2.31,1.467);inside(x,z,3.021,1.301,y,y+.915,'seat');
   const dishes=kind==='mall'?['tea','cake']:kind==='cafe'?['coffee','cake']:['meal','juice'];
   const order=sale('meal'+places.length,stack[n]+' · 临窗双人座',n,x,z,0,
     dishes.map((key,j)=>({key,x:j?.411:-.411,y:.823,z:0,scale:.589,tagZ:.36,tagY:-.006,pack:false})));
   action(n,x,z+1.372,kind==='mall'?'听潮茶座 · 入座':'双人桌 · 入座或点餐',()=>{
     Trips.pick(n===11?'望海餐厅':n===10?'听潮茶室':n===12?'风帆露台':'临窗双人座','坐下后拖动视角，按空格把风景收进纪念册。',[
       ['入座','临窗观景',()=>linger(stack[n],x-1.057,y+1.319,z,n>=10?2.528:2.14,-.19),true],
       [kind==='mall'?'挑选花茶':'看桌上餐点','按桌上标价选购',()=>order(dishes[0])]
     ])
   },1.59)
 }
 // Each gallery keeps the same accessible counter datum and catalogue.
 // The room enclosing it, tools and light sources belong to its use.
 function salonCounter(g,q,n,x,y,c,title,sub){
   const offset=n-6;
   const palette=[jade,storm,0x92594a,0x263943,0x425f4e,0x673f38];
   const body=palette[offset];
   const r=[.69,.22,.43,.16,.594,.703][offset];
   const veneer=[stone,flat,cloth,metal,wood,stone][offset];
   const add=(u,z,w,d,h,shade,mat=stone)=>{
     q.panel(u,h/2,z,w,h,d,shade,mat);
     inside(u,z,w,d,y,y+h,'partition')
   };
   add(x,-23,18.31,.721,4.87,body,veneer);
   // Retracted doorways receive different end walls. The public band
   // between z -17.65 and -13.6 connects every room to the lifts.
   for(let side of sides){
     const X=x+side*8.93,Z=-21.448;
     add(X,Z,.392,3.223,4.854,n%2?quartz:reed,n%2?stone:wood);
     q.panel(X-side*.211,2.447,-19.993,.044,4.649,.124,champ,light);
     q.panel(X,4.756,-17.83,.364,.221,9.66,body,metal);
     ledge(q,X+.208*side,.009,-17.888,.133,9.19,bronze,metal);
     const u=x+side*6.458;
     if(n===6){
       for(let j=0;j<4;j++){
          let U=u+(j-1.5)*.714;
          q.panel(U,2.462,-22.429,.147,4.718,.292,oak,wood,0,[0,.281*side,0]);
          q.panel(U,.463,-22.11,.644,.847,.637,0xb8b198,stone);
          plant('sedge',U,y+.871,-22.108,1.293,j)
       }
       inside(u,-22.111,2.823,.643,y,y+.977,'planter')
     }else if(n===8){
       // Reels turn on individual brass mandrels in a graduated wall rack.
       const thread=[0xe1b887,0xb97361,0x82493d,0x643854,0x658791,0xe0dacf];
       for(let j=0;j<6;j++){
         const z=-22.303,h=1.119+j*.524;
         q.panel(u,h,z,3.49,.074,.528,oak,wood);
         for(let k=-3;k<=3;k++){
           const U=u+k*.476;
           q.disc(U,h+.232,z,.155,.361,thread[(j+k+3)%6],cloth,12);
           q.disc(U,h+.439,z,.057,.076,gold,metal,7)
         }
       }
       inside(u,-22.258,3.498,.56,y+.93,y+4.201,'case')
     }else if(n===9){
       for(let k=0;k<3;k++){
         let h=1.113+.932*k;
         q.panel(u,h,-22.371,3.417,.083,.541,reed,wood);
         for(let j=-2;j<=2;j++){
           let U=u+j*.615;
           q.pole([U,h+.347,-22.593],[U,h+.347,-22.147],.231,ink,metal,15);
           q.pole([U,h+.347,-22.189],[U,h+.347,-22.098],.176,sea,metal,16);
           q.pole([U,h+.347,-22.104],[U,h+.347,-22.076],.079,ink,glass,12)
         }
       }
       inside(u,-22.338,3.434,.565,y+1.002,y+3.843,'case')
     }else if(n===7){
       q.panel(u,2.354,-22.536,2.975,3.673,.165,oak,wood);
       q.panel(u,2.354,-22.442,2.823,3.534,.053,pearl,stone);
       art(g,u,2.354,-22.41,2.616,3.267,0,side<0?0:2);
       q.panel(u,4.242,-22.274,2.981,.166,.517,ink,metal);
       ledge(q,u,4.144,-22.244,2.758,.111,champ,light)
     }else{
       for(let j=0;j<4;j++){
         const h=.567+j*.869;
         q.panel(u,h,-22.303,3.246,.086,.616,oak,wood);
         q.panel(u,h-.043,-22.05,3.151,.026,.051,champ,light);
         for(let k=-2;k<=2;k++){
            const U=u+.616*k;
            if(n===10){
              q.disc(U,h+.259,-22.308,.176,.423,k%2?jade:bronze,metal,12);
              q.disc(U,h+.478,-22.308,.18,.056,gold,metal,12);
              plane(q,U,h+.173,-22.124,.143,.179,pearl)
            }else vase(q,U,h+.047,-22.247,.179,.458+.218*hash(k,j),k%2?pearl:0x965451)
         }
       }
       inside(u,-22.318,3.296,.633,y+.49,y+4.139,'rack')
     }
   }
   // The back counter houses all equipment; the marble pass is entirely
   // for the actual objects and their individual price cards.
   pad(q,x,0,-22.076,8.884,.914,1.064,.236,oak,wood,3);
   q.panel(x,.959,-22.076,8.961,.092,1.151,quartz,stone);
   inside(x,-22.076,8.983,1.153,y,y+1.006,'cabinet');
   for(let s of sides){
     for(let j=0;j<3;j++)q.panel(x+s*(.692+1.396*j),.791,-21.519,.414,.024,.051,bronze,metal);
   }
   if(n===6)espresso(q,x-2.535,1.009,-22.046);
   if(n===7)for(let j=0;j<6;j++)q.panel(x-2.611,1.037+j*.063,-22.046,.876,.056,.74,j%2?oyster:reed,cloth,0,[0,.041*j,0]);
   if(n===8)for(let j=-3;j<=3;j++)q.disc(x+2.048+j*.467,1.176,-22.045,.181,.334,j%2?claret:bronze,cloth,16);
   if(n===9)cameraUnit(q,x-2.512,1.006,-22.025,gold);
   if(n===10){
      for(let k of [-1,0,1])porcelain(q,x-2.866+.463*k,1.005,-22.003);
      teaPot(q,x-1.611,1.008,-22.213)
   }
   if(n===11)for(let k=0;k<3;k++)cloche(q,x-2.996+.511*k,1.005,-22.021,k);
   if(n===11||n===10){
      for(let k of sides){
         let u=x+3.473*k;
         q.panel(u,2.854,-22.128,1.722,.062,.606,bronze,metal);
         q.panel(u,2.789,-22.136,1.471,.063,.473,champ,light);
         for(let f of sides)q.panel(u+f*.674,3.784,-22.176,.019,1.862,.019,bronze,metal);
         for(let i=0;i<3;i++){
           const U=u-.47+i*.479;
           spun(q,U,2.88,-22.14,[[.141,0],[.153,.098],[.129,.307],[.049,.402],[.037,.529],[.009,.534]],n===11?claret:jade,flat,12)
         }
      }
      if(n===11){
         for(let i=0;i<4;i++)porcelain(q,x+1.995+i*.544,1.005,-22.027);
         q.panel(x,1.987,-22.418,5.147,.349,.066,umber,wood);
         label(g,x,1.988,-22.374,1.814,0,'海味   ·   鲜鱼   ·   莓果','','#ffeac8',.278)
      }
   }
   q.panel(x,3.09,-22.517,8.641,1.742,.235,body,flat);
   label(g,x,3.11,-22.379,n>=10?4.754:6.432,0,title,sub);
   pad(q,x,0,-19.647,9.62,.194,1.491,r,bronze,metal,3);
   pad(q,x,.18,-19.647,9.496,.812,1.448,r,body,veneer,4);
   pad(q,x,.974,-19.647,9.699,.116,1.531,r,cream,stone,5);
   for(let j=-5;j<=5;j++)plane(q,x+j*.823,.273,-18.911,.028,.617,gold,metal);
   shadow(x,y,-19.647,7.071,1.421);inside(x,-19.647,9.616,1.477,y,y+1.13,'bar');
   clerk(x,y,-21.003,0);
   cash(q,x+3.267,1.094,-19.749);
   for(let j=-1;j<=1;j++){
     const U=x+j*2.033;
     if(n===8||n===7||n===9){
       q.panel(U,3.791,-19.261,1.956,.126,.164,bronze,metal);
       ledge(q,U,3.723,-19.273,1.881,.085,champ,light);
       for(let k of sides)q.panel(U+k*.64,4.371,-19.261,.025,1.056,.025,gold,metal)
     }else{
       const h=2.731+.112*cos(j*3.2+n);
       q.disc(U,(h+4.862)/2,-19.651,.017,4.863-h,gold,metal,6);
       spun(q,U,h,-19.651,[[.39,0],[.393,.111],[.318,.319],[.076,.387]],n===10?sand:pearl,cloth,16);
       q.disc(U,h+.017,-19.651,.377,.027,white,light,14)
     }
   }
   for(let i=0;i<21;i++){
      const u=x+(i-10)*.776;
      q.panel(u,4.748,-16,.08,.236,12.776,offset%2?warmGrey:reed,wood);
      if(i%4===0)q.panel(u,4.667,-16,.192,.059,12.703,body,metal)
   }
   roomSequence(g,q,n,y)
 }
 function teaPot(q,x,y,z){
   spun(q,x,y,z,[[.109,0],[.174,.037],[.197,.124],[.139,.199],[.107,.213],[.081,.244],[.014,.259]],0x663a2c,flat,22);
   q.disc(x,y+.269,z,.036,.039,umber,wood,12);
   q.pipe([[x-.127,y+.11,z],[x-.222,y+.148,z],[x-.273,y+.212,z]],.042,0x663a2c,flat,8,9);
   q.pipe([[x+.121,y+.176,z],[x+.253,y+.214,z],[x+.289,y+.127,z],[x+.161,y+.067,z]],.018,0x663a2c,flat,6,11)
 }
 // Demonstration bays face the transverse walk. Wall-mounted samples fit
 // the existing side reveals, leaving both sides of the activity clear.
 function studioJoinery(g,q,x,n){
   const inkN=n===7?storm:n===8?claret:ink;
   const z=-10.82;
   const caption=n===7?'潮纹套印':n===8?'珊瑚纹样':'大画幅取景';
   const en=n===7?'P R O O F   /   0 8':n===8?'W E A V E   /   0 9':'F O C U S   /   1 0';
   const rug=round(x,-11.391,4.819,4.324,.313,5);
   flange(q,rug,round(x,-11.391,4.754,4.259,.297,5),.014,gold,metal);
   ledge(q,x,.011,-11.391,4.783,4.289,n===8?0x9e8576:0x84918d,cloth);
   for(let s of sides){
      const u=x+s*2.672;
      // Flush insets: a sample, a title and a brass picture light.
      q.panel(u,1.514,-11.358,.063,2.164,3.914,inkN,flat);
      const U=u-.038*s;
      if(s===-1){
         poster(g,n===7?7:n===8?0:1,U,1.591,-11.381,3.234,1.826,-s*PI/2)
      }else{
         label(g,U,2.106,-11.351,2.471,-s*PI/2,caption,en,'#f9e9c5',.593);
         for(let j=-5;j<=5;j++){
            const V=-11.359+j*.292;
            if(n===7){
               q.panel(U,1.147,V,.029,.804,.267,j%3?oak:reed,wood);
               for(let a=0;a<6;a++)q.panel(U-.018,1.061+a*.063,V,.014,.021,.187-.041*sin(j+a),ink,flat)
            }else if(n===8){
               const length=.658+.231*hash(j,7);
               q.panel(U,1.562-length*.5,V,.045,length,.284,[pearl,apricot,claret,linenBlue,jade][(j+5)%5],cloth);
               q.panel(U-.025,1.694-length,V,.012,.053,.284,oyster,cloth)
            }else{
               const r=.079+.043*hash(j,2);
               q.pole([U,1.224,V],[U-.032,1.224,V],r,silver,metal,12);
               q.pole([U-.032,1.224,V],[U-.043,1.224,V],r*.771,sea,metal,12)
            }
         }
      }
      q.panel(U,2.631,-11.403,.14,.076,3.891,bronze,metal);
      q.panel(U-.04*s,2.588,-11.403,.064,.012,3.529,champ,light);
      const A=x+1.584*s;
      // Two-joint arms support a reflector at the upper corners of the bench.
      const pt=[A,3.392,z-.414],knuckle=[A+.444*s,3.892,z-.164];
      q.pole([A+.444*s,4.881,z-.164],knuckle,.041,bronze,metal,8);
      q.pole(knuckle,pt,.032,bronze,metal,7);
      q.pole([knuckle[0],3.892,z-.223],[knuckle[0],3.892,z-.107],.092,steel,metal,12);
      spun(q,A,3.066,z-.414,[[.286,0],[.283,.031],[.128,.216],[.066,.251],[.061,.354]],inkN,metal,15);
      q.disc(A,3.085,z-.414,.261,.027,champ,light,14)
   }
   if(n===7){
      for(let j=-2;j<=2;j++){
         const u=x+.826*j;
         for(let k=0;k<3;k++){
           const h=.206+.224*k;
           planeReverse(q,u,h-.097,z-.686,.799,.198,umber,wood);
           q.panel(u,h,z-.722,.241,.046,.081,gold,metal)
         }
      }
      // Ink roller, blotters and the copper locks that hold the printing bed.
      for(let s of sides){
        q.panel(x+.945*s,1.269,z-.038,.166,.175,.313,bronze,metal);
        q.pole([x+.949*s,1.272,z-.24],[x+.949*s,1.272,z-.104],.052,gold,metal,8)
      }
      const v=z-.359;
      q.pole([x+1.348,1.101,v],[x+1.826,1.101,v],.111,claret,flat,16);
      q.pole([x+1.269,1.101,v],[x+1.921,1.101,v],.012,silver,metal,7);
      for(let u of [1.269,1.921])q.pole([x+u,1.101,v],[x+1.59,1.081,v-.197],.014,steel,metal,6)
   }else if(n===8){
     // Bobbin bank attached to the existing warp beam. Six sample colours
     // can be seen through the unwoven part of the warp.
     for(let k=-3;k<=3;k++){
       const u=x+.377*k;
       q.pole([u,2.519,z+.036],[u,2.519,z+.531],.037,bronze,metal,6);
       q.pole([u,2.519,z+.204],[u,2.519,z+.453],.123,[clay,pearl,jade,claret,gold,linenBlue,apricot][k+3],cloth,14)
     }
     for(let k of sides)q.panel(x+k*1.634,1.829,z-.121,.218,.421,.057,gold,metal)
   }else{
     // Ground-glass focusing screen in its sliding brass holder.
     const h=2.166,v=-11.014;
     for(let k of sides){
        q.panel(x+k*.464,1.799,v+.561,.041,.044,1.307,gold,metal);
        q.panel(x+k*.487,h,v+.074,.052,.443,.12,bronze,metal);
        q.panel(x+k*.487,h+.029,v-.008,.044,.316,.071,reed,wood);
        q.pole([x+k*.339,2.576,v+.068],[x+k*.339,2.687,v+.101],.029,bronze,metal,8)
     }
     q.pole([x-.339,2.687,v+.101],[x+.339,2.687,v+.101],.036,umber,wood,9);
     q.panel(x,h,v,.839,.558,.064,blackened,metal);
     if(typeof Art103!=='undefined'&&Art103.size>4)Art103.print(g,4,x,h,v-.039,.768,.479,PI);
     else art(g,x,h,v-.039,.758,.469,PI,0);
     for(let k of sides){
        q.panel(x+k*.129,h,v-.044,.002,.491,.005,warmGrey,flat);
        q.panel(x,h+k*.08,v-.044,.769,.002,.005,warmGrey,flat);
        q.panel(x+k*.42,h,v-.045,.031,.607,.044,gold,metal);
        q.pole([x+k*.413,1.839,v+.158],[x+k*.534,1.839,v+.158],.064,gold,metal,12);
        for(let j of sides)q.pole([x+k*.447,h+j*.353,v+.02],[x+k*.447,h+j*.353,v+.104],.029,bronze,metal,9)
     }
   }
 }
 function planeReverse(q,x,y,z,w,h,c,mat){
   q.face([x+w/2,y,z],[x-w/2,y,z],[x-w/2,y+h,z],[x+w/2,y+h,z],c,mat)
 }
 // Split bentwood backs with upholstered inserts. A wider gap below the
 // top rail identifies the airy café chair from the closer-spaced tea chair.
 function spindleChair(q,x,s,c,n){
    const tea=n===10,foot=tea?oak:bronze;
    const tim=tea?wood:metal;
    const point=(i,h,d=.387)=>[x+s*d*cos(i),h,d*sin(i)];
    for(let k of sides)for(let f of sides){
       q.pole([x+k*.294,.004,f*.281],[x+k*.233,.397,f*.224],.032,foot,tim,8);
       if(k===s)q.pole([x+s*.233,.382,f*.224],point(.884*f,.976),.024,foot,tim,8)
    }
    q.disc(x,.379,0,.392,.071,foot,tim,22);
    spun(q,x,.393,0,[[.368,0],[.391,.05],[.376,.095],[.283,.112],[.002,.12]],tea?oyster:c,cloth,22);
    for(let i=-5;i<=5;i++)if(tea||i%2===0){
       const a=i*.143;
       q.pole(point(a,.394,.362),point(a,.811),.014,foot,tim,6)
    }
    const y=tea?.734:.786;
    const start=s===1?-.998:PI-.998;
    panelCurve(q,x,y,0,.359,start,1.996,1.028-y,.057,tea?reed:c,tea?wood:cloth,14);
    panelCurve(q,x,1.027,0,.356,start,1.996,.027,.062,foot,tim,14)
 }

 function roomSequence(g,q,n,y){
   const food=n===6||n>=10;
   const count=n>=10?4:3,step=count===4?5.39:7.86;
   for(let j=0;j<=count;j++){
     const x=-23.04+(j-.5)*step;
     const h=n===6?1.316:n===7?3.672:n===8?2.865:n===9?2.02:n===10?2.416:1.652;
     const depth=n===7?4.04:3.757;
     const z=-10.807;
     const c=[jade,warmGrey,claret,storm,0x577466,0x875549][n-6];
     if(food){
       pad(q,x,0,z,.527,.739,depth,.253,n===6?travertine:reed,wood,3);
       if(n===6){
          for(let k=0;k<5;k++)plant(k%2?'sedge':'bloom',x,y+.687,z-1.432+k*.714,.707,k)
       }else if(n===10){
         // Timber tea screens with mulberry-paper infill and a low opening.
         q.panel(x,1.572,z,.069,1.629,depth-.139,0xe8d4bb,cloth);
         for(let k=-5;k<=5;k++)q.panel(x,1.591,z+.341*k,.159,1.636,.038,c,wood);
         q.panel(x,h,z,.163,.094,depth-.041,bronze,metal)
       }else{
         q.panel(x,1.202,z,.077,.91,depth-.039,sea,shade);
         q.panel(x,h,z,.127,.047,depth,gold,metal)
       }
     }else{
       q.panel(x,h*.5,z,.247,h,depth,c,n===7?stone:n===8?cloth:metal);
       q.panel(x,.111,z,.299,.211,depth+.03,gold,metal);
       q.panel(x,h+.061,z,.306,.115,depth+.03,bronze,metal);
       if(n===8)for(let k=0;k<14;k++)q.panel(x,h*.5,z+(k-6.5)*.245,.294,h-.11,.058,k%2?oyster:claret,cloth);
       if(n===9)for(let k=0;k<9;k++)q.panel(x,2.457,z+(k-4)*.411,.104,.841,.027,ink,metal)
     }
     inside(x,z,food?.547:.316,depth+.046,y,y+h+.1,'partition');
     shadow(x,y,z,.633,depth)
   }
   if(n===7||n===9||n===8){
     const X=n===7?14.861:n===8?12.036:9.738;
     // The east studio opens off the transverse gallery; the access
     // route to the projecting balcony at z=-16 remains fully open.
     for(let s of sides){
       const u=X+s*2.793;
       q.panel(u,1.35,-11.473,.194,2.697,4.781,0xb5a490,stone);
       q.panel(u,2.702,-11.473,.248,.104,4.801,bronze,metal);
       inside(u,-11.473,.254,4.796,y,y+2.79,'screen')
     }
     studioJoinery(g,q,X,n);
     if(n===7)pressStudio(g,q,X,y);
     if(n===8)loomStudio(g,q,X,y);
     if(n===9)cameraLab(q,X,y)
   }
 }
 // Working proof press. Turning the spindle carries the platen
 // down to the bed and back. Only the active activity owns animation time.
 function pressStudio(g,q,x,y){
   const z=-10.732,n=7;
   const bed=group('校样 · 压板',g,x,1.706,z),v=model(bed,false);
   const crank=group('校样 · 丝杠',g,x,2.352,z),c=model(crank,false);
   pad(q,x,0,z,4.352,.86,1.532,.204,storm,wood,3);
   q.panel(x,.919,z,4.396,.129,1.551,oak,wood);
   for(let s of sides){
     q.panel(x+.961*s,1.72,z,.128,1.473,.208,ink,metal);
     q.panel(x+.961*s,1.08,z,.214,.218,.714,bronze,metal)
   }
   q.panel(x,2.402,z,2.265,.242,.296,ink,metal);
   q.panel(x,1.048,z,1.966,.109,1.101,steel,metal);
   q.panel(x,1.114,z,1.357,.024,.963,cream,stone);
   for(let j=0;j<12;j++)ledge(q,x,1.131,z+(j-5.5)*.067,1.1-.036*j,.033,ink,wood);
   v.panel(0,0,0,1.816,.151,1.146,bronze,metal);v.panel(0,-.08,0,1.691,.024,1.034,ink,flat);
   v.disc(0,.638,0,.087,1.18,silver,metal,12);
   for(let j=0;j<13;j++)v.disc(0,.29+j*.046,0,.101,.023,bronze,metal,10);
   c.disc(0,.264,0,.178,.187,bronze,metal,12);
   c.pole([-.773,.3,0],[.773,.3,0],.038,bronze,metal,9);
   for(let s of sides)c.pole([s*.701,.3,0],[s*.849,.3,0],.079,reed,wood,12);
   c.end();v.end();
   const proofs=[];
   for(let j=0;j<3;j++){
      const shelf=group('水印校样 '+(j+1),g);
      art(shelf,x-1.616,1.651,z-.026,.898,1.163,PI,j);
      shelf.visible=j===0;proofs.push(shelf);
      q.panel(x+1.598,1.176,z+(j-1)*.354,.647,.397,.04,[storm,jade,clay][j],wood)
   }
   q.panel(x-1.616,1.641,z+.012,.991,1.286,.063,reed,wood);
   inside(x,z,4.431,1.571,y,y+2.91,'press');
   action(n,x,-12.591,'版画台 · 转动压印机',()=>{
      let plate=0,started=-6,done=false;
      const names=['归渡','岬角','灯塔'];
      const s={title:'雕版套印',kind:'rest9',buttons:[
        ['KeyQ','换印版',()=>{if(s.t-started>1.89){plate=(plate+1)%3;started=-6;done=false}}],
        ['Space','压印',()=>{if(s.t-started>1.89){started=s.t;done=false;proofs.forEach(o=>o.visible=false)}},'main'],
        ['KeyF','留影',()=>Trips.snapshot('潮纹 · '+names[plate])],
        ['KeyE','离开',()=>Trips.leave(true)]]};
      s.tick=()=>{
        const elapsed=s.t-started,t=clamp(elapsed/1.87,0,1),p=sin(PI*t)**2;
        crank.rotation.y=p*PI*1.25;bed.position.y=1.706-.484*p;
        if(started>=0&&elapsed>1.412&&!done){proofs[plate].visible=true;done=true}
        Trips.status('第 '+(plate+1)+' 版 · '+names[plate],t<1?'压板运动中':done?'印样已晾起 · F 拍照':'Q 选版 · 空格压印')
      };
      s.free=()=>{bed.position.y=1.706;crank.rotation.y=0};
      s.lens=()=>Trips.gaze(atMall(x,y+2.114,-14.512),atMall(x-.16,y+1.673,z),48);
      Trips.begin(s)
   },1.819,.82)
 }
 function atMall(x,y,z){return new V(X+x,F+y,Z+z)}
 function loomStudio(g,q,x,y){
   const z=-10.847;
   for(let s of sides){
      const u=x+1.632*s;
      q.panel(u,1.372,z,.153,2.751,.158,reed,wood);
      q.panel(u,.097,z,.236,.19,1.713,oak,wood);
      q.pole([u,.133,z+.66],[u,1.174,z],.073,bronze,metal,6)
   }
   for(let h of [.631,2.533])q.pole([x-1.843,h,z],[x+1.843,h,z],.113,oak,wood,14);
   for(let k of sides){
      q.pole([x+1.63*k,.174,z-.791],[x+1.63*k,.606,z],.045,gold,metal,6);
      for(let j=0;j<3;j++){
         const u=x+k*(.52+.234*j);
         q.panel(u,.136,z-.281,.141,.063,.956,oak,wood,0,[.21,0,0]);
         q.pole([u,.264,z-.702],[u,.587,z],.009,bronze,metal,6)
      }
   }
   for(let j=0;j<=74;j++){
     const u=x+2.875*(j/74-.5);
     plane(q,u,.719,z+(j%2?.035:-.035),.017,1.757,j%3?sand:oyster,cloth)
   }
   const heddle=group('织机 · 筘架',g,x,.813,z-.113),frame=model(heddle,false);
   frame.panel(0,0,0,3.17,.068,.076,bronze,metal);
   for(let j=-18;j<=18;j++)frame.panel(j*.078,.041,0,.014,.211,.024,steel,metal);
   frame.end();
   const shuttle=group('织机 · 梭子',g,x-1.24,.888,z-.218),t=model(shuttle,false);
   pad(t,0,-.051,0,.417,.102,.147,.067,reed,wood,3);t.pole([-.131,.046,0],[.131,.046,0],.046,pearl,cloth,8);t.end();
   const web=group('珊瑚纹 · 织物',g,x,.714,z-.092),weave=model(web,false);
   for(let i=0;i<10;i++){
     for(let j=-14;j<=14;j++){
       const step=abs((j+14)%8-4),needle=(i+step)%6;
       plane(weave,j*.097,i*.146,.004,.0974,.148,needle<2?oyster:needle===4?jade:claret,cloth)
     }
   }
   weave.end();web.scale.y=.08;
   inside(x,z,3.722,1.712,y,y+2.751,'loom');
   action(8,x,-12.869,'手织台 · 穿梭织纹',()=>{
     let rows=0,start=-1;
     const reset=()=>{rows=0;start=-1;web.scale.y=.08};
     const s={title:'珊瑚织机',kind:'rest9',buttons:[
       ['Space',()=>rows<10?'穿梭':'重新织',()=>{if(s.t-start<.342)return;if(rows===10)reset();else{rows++;start=s.t}},'main'],
       ['KeyQ','重排经线',reset],['KeyF','留影',()=>Trips.snapshot('珊瑚织机')],['KeyE','离开',()=>Trips.leave(true)]]};
     s.tick=()=>{
       let t=clamp((s.t-start)/.34,0,1),p=sin(t*PI);
       const amount=rows?max(.08,(rows-1+t)*.1):.08;
       web.scale.y=amount;heddle.position.y=.738+amount*1.46+.086*p;
       shuttle.position.x=x+(rows%2?1:-1)*L(-1.226,1.226,t);
       shuttle.position.y=heddle.position.y+.047;
       Trips.status('织纹 '+rows+' / 10',rows===10?'完成 · F 留影或空格重织':'空格过梭 · Q 重新排线 · E 离开')
     };
     s.lens=()=>Trips.gaze(atMall(x,y+1.733,-14.574),atMall(x,y+1.594,z),51);
     Trips.begin(s)
   },1.782,.82)
 }
 // Optical museum: a camera obscura, an exploded objective, and paired
 // terrestrial telescopes. They share the original viewing trigger points.
 function glassStudy(q,u,z,i){
   const h=.862;
   if(i===0){
     q.panel(u,h+.376,z,1.234,.736,.677,umber,wood);
     q.panel(u,h+.385,z-.356,1.132,.631,.051,blackened,metal);
     q.pole([u,h+.379,z-.358],[u,h+.379,z-.49],.174,gold,metal,20);
     q.pole([u,h+.379,z-.479],[u,h+.379,z-.516],.141,0x2d4659,metal,18);
     q.pole([u,h+.379,z-.517],[u,h+.379,z-.52],.037,ink,metal,16);
     for(let s of sides){
       q.panel(u+.585*s,h+.753,z,.079,.033,.663,gold,metal);
       q.panel(u+.948*s,h+.19,z,.524,.369,.516,blackened,cloth);
       q.disc(u+.948*s,h+.424,z,.208,.094,bronze,metal,22);
       q.disc(u+.948*s,h+.481,z,.164,.029,sea,glass,22)
     }
   }else if(i===1){
     const y=h+.614;
     q.panel(u,h+.086,z,3.216,.142,.421,storm,metal);
     for(let n=-4;n<=4;n++){
       const x=u+n*.34,r=.311+.118*cos(.67*n);
       q.panel(x,h+.298,z,.036,.521,.059,bronze,metal);
       q.hoop(x,y,z,r,.021,n%3?gold:steel,metal,'x',24);
       for(let s of sides)for(let j=0;j<4;j++){
         const ring=(t,a)=>[x+s*.068*(1-t*t),y+r*cos(a)*t,z+r*sin(a)*t];
         arcFace(q,(a,k)=>ring((j+k+.001)/4.001,a*TAU),16,0x91b7ce,glass)
       }
     }
   }else{
     for(let side of sides){
       const x=u+side*.789;
       q.disc(x,h+.051,z,.388,.097,ink,metal,18);
       q.disc(x,h+.34,z,.066,.571,gold,metal,10);
       q.pole([x-.331,h+.62,z-.254],[x+.412,h+.782,z+.289],.163,side===1?gold:steel,metal,16);
       q.pole([x+.183,h+.732,z+.121],[x+.421,h+.783,z+.302],.185,ink,metal,16);
       q.pole([x+.424,h+.784,z+.305],[x+.429,h+.785,z+.31],.138,sea,glass,16);
       q.pole([x-.397,h+.607,z-.312],[x-.317,h+.624,z-.246],.088,ink,metal,13)
     }
   }
 }


 function cameraLab(q,x,y){
    const z=-10.401;
    for(let i=0;i<3;i++){
       const a=i*TAU/3;
       q.pole([x+.921*cos(a),0,z+.921*sin(a)],[x,1.471,z],.049,silver,metal,9);
       q.pole([x+.506*cos(a),.567,z+.506*sin(a)],[x,.494,z],.018,bronze,metal,6)
    }
    q.disc(x,1.149,z,.068,1.236,ink,metal,12);
    q.panel(x,1.786,z,1.043,.084,1.301,bronze,metal);
    for(let j=0;j<15;j++){
       const k=z-.498+j*.069,l=j%2?.823:.748;
       q.panel(x,2.16,k,l,l*.836,.072,j%2?ink:blackened,cloth)
    }
    for(let s of sides)q.panel(x,2.166,z+s*.523,.986,.824,.102,oak,wood);
    q.pole([x,2.166,z+.546],[x,2.166,z+.89],.23,ink,metal,18);
    q.pole([x,2.166,z+.891],[x,2.166,z+.902],.171,sea,glass,18);
    plane(q,x,1.97,z-.582,.714,.424,linenBlue,glass);
    inside(x,z,2.042,2.063,y,y+2.731,'camera');
    action(9,x,-12.562,'大画幅相机 · 临窗对焦',()=>linger('风帆与镜头',x,y+2.166,z+.938,PI,-.093,47,true),1.669,.82)
 }


 function salon(n,m){
   const y=n*H,x=-15.91,ink2=n===11?0x7a4646:n===10?0x335b50:n===8?0x725445:ink;
   const g=part(stack[n],0,y,0,7.1,71),q=model(g,false);
   const titles=['天窗花园','潮纹版画馆','珊瑚织物展','镜头实验室','听潮茶室','望海餐厅'];
   const subs=['C A N O P Y  G A R D E N','T I D A L   P R I N T S','C O R A L   L O O M','L E N S   S T U D I O','T E A   S A L O N','T H E   H O R I Z O N'];
   const food=n===6||n>=10;
   salonCounter(g,q,n,x,y,ink2,titles[n-6],subs[n-6]);
   const key=['cafe','gift','wear','tech','mall','restaurant'][n-6];
   const offer=[['coffee','juice','cake','bun'],['postcard','shell','flowers'],['breeze','orchid','grove'],
      ['lens','postcard','lamp'],['tea','jam','cake','coffee'],['meal','fish','cake','juice']][n-6];
   const serve=sale('upper'+n,titles[n-6],n,x,-19.647,0,
     offer.map((key,j)=>({key,x:(j-(offer.length-1)/2)*(n===8?1.42:1.063),y:1.09,z:.061,tagZ:.36,room:n===8?.645:.494})));
   action(n,x,-17.658,titles[n-6]+' · '+(food?'挑选餐点':'柜台选购'),()=>serve(offer[0]),2.571,.893);
   const count=n>=10?4:3;
   for(let i=0;i<count;i++){
     const u=-23.04+i*(count===4?5.39:7.86),z=-10.915;
     if(n>=10||n===6)table(q,u,y,z,n,ink2,true,key);
     else{
       pad(m,u,y,z,3.57,.122,1.123,.417,bronze,metal);
       pad(m,u,y+.121,z,3.409,.708,1.048,.416,sand,stone);
       pad(m,u,y+.803,z,3.532,.059,1.171,.428,gold,metal);
       inside(u,z,3.529,1.167,y,y+(n===8?.866:2.207),'exhibit');
       // Open between the feet and rail of the real clothes stand.
       // A full-height collider here hides the garment from the aim ray.
       if(n===8){
         for(let side of sides)inside(u+1.61*side,z+.191,.078,.078,y+.841,y+2.254,'rackPost');
         inside(u,z+.191,3.273,.081,y+2.189,y+2.269,'rail')
       }shadow(u,y,z,3.197,1.31);
       if(n===7){
         q.panel(u,2.112,z,2.61,2.799,.096,bronze,metal);
         for(let s of sides){
           if(s===1){
              const key=Art103.index(['shoalbird','shellpool','yellowpier'][i]);
              q.panel(u,2.121,z+.052,2.494,2.69,.008,pearl,R8.plain);
              q.panel(u,2.177,z+.058,2.368,2.368,.008,bronze,metal);
              Art103.print(g,key,u,2.177,z+.066,2.331,2.331);
              const tag=R8.signTexture(824,108,(p,W,H)=>{
                 p.fillStyle='#ece6d8';p.fillRect(0,0,W,H);
                 p.fillStyle='#2b4948';p.font='600 54px "Songti SC",serif';p.textAlign='center';
                 p.fillText('《'+Art103.title(key)+'》　'+Art103.medium(key),W/2,72,W-18)
              },'潮纹版画馆 · '+Art103.title(key));
              R8.printOn(g,tag,u,.946,z+.065,.99,.118,0,false);
              action(n,u,z+1.768,'看画 · '+Art103.title(key),
                 ()=>linger('《'+Art103.title(key)+'》 · '+Art103.medium(key),u,y+2.11,z+3.397,0,.015,48,true),1.776)
           }else art(g,u,2.121,z-.059,2.497,2.693,PI,9+i*2)
         }
       }else if(n===8){
         for(let k of [-1,1])q.pole([u+1.61*k,.816,z+.191],[u+1.61*k,2.231,z+.191],.036,gold,metal,11);
         q.pole([u-1.61,2.231,z+.191],[u+1.61,2.231,z+.191],.034,gold,metal,11)
       }else{
         glassStudy(q,u,z,i)
       }
       if(n===8){
          const clothing=sale('loom'+i,'珊瑚织物展',n,u,z,PI,offer.map((_,j)=>({key:offer[(i+j)%3],x:(j-1)*1.065,y:.862,z:0,scale:.948})));
          action(n,u,z-1.72,'试穿当季织物',()=>clothing(offer[i]),2.17)
       }else action(n,u,z-1.72,n===9?'试用观景镜 · Q 变焦':'看画 · '+['归渡','岬角','灯塔'][i],
          ()=>n===9?linger('镜头实验室',u,y+1.83,-8.215,PI,-.161,64,true):linger('潮纹版画馆',u,y+2.08,z-3.28,PI,0,51),2.17)
     }
   }
   // East promenades follow the actual end of each retreating tower.
   let east=28.5-3.67*(n-6);
   if(n>6){
     boxGarden(m,east+2.37,y,-13.545,1.67,2.34,.69,.517);
     boxGarden(m,east+2.37,y,-18.457,1.67,2.34,.69,.514);
     action(n,east+1.891,-16,'东露台 · 望港',()=>linger('东露台',east+2.947,y+1.68,-15.881,2.1,-.241,58,true),1.751)
   }
   if(east>13){
     for(let i=0;i<(east>22?3:east>16?2:1);i++){
       let U=7.581+i*4.971;
       if(n===6||n>=10)table(q,U,y,-11.417,n,jade,true,key);
       else{
         if(abs(U-(n===7?14.861:n===8?12.036:9.738))>3.816)pot(m,U,y,-10.89,.942,.614);
         pad(m,U,y,-21.568,4.17,.381,1.262,.53,reed,wood);
         pad(m,U,y+.379,-21.568,4.08,.186,1.233,.51,ink2,cloth);
         inside(U,-21.568,4.112,1.221,y,y+.57,'seat');shadow(U,y,-21.568,3.612,1.11)
       }
     }
   }
   q.end()
 }
 function roof(m,far){
   let y=H*12;
   const g=part('风帆顶层 · 观景长廊',0,y,0,11,71),q=model(g,false);
   const r=11.41,sail=Skins10.create(X,F,Z,.142);
   // All 34 tensioned strips share the exact edges of the physical roof.
   const node=(u,w)=>[-15.11+u*r,y+3.79+1.419*sin(u*PI*1.32+w*.64)+.361*w*w,-15.17+w*6.31];
   for(let i=0;i<35;i++){
     let a=-1+i/17,b=a+1/17;
     for(let j=0;j<8;j++){
       let c=-1+j*.25,d=c+.25;
       if(i<34)sail(node(a,c),node(a+1/17,c),node(a+1/17,d),node(a,d));
       if(i!==34){m.face(node(a,c),node(b,c),node(b,d),node(a,d),0xe7e6db,cloth);
         far.face(node(a,c),node(b,c),node(b,d),node(a,d),pearl,flat);
         if(!j||j===7){
           const z=j?d:c,A=node(a,z),B=node(b,z);
           m.face(A,B,[B[0],B[1]-.214,B[2]],[A[0],A[1]-.214,A[2]],bronze,metal)
         }
       }
       if(i%2===0||i===17){
         const A=node(a,c),B=node(a,d),edge=i===0||i===34;
         A[1]-=.072;B[1]-=.072;
         m.pole(A,B,edge?.109:.069,edge?bronze:oak,edge?metal:wood,7)
       }
     }
     if(i%17===0)for(let s of sides){
       let p=node(a,s);
       m.pole([p[0],y,p[2]],p,.137,0xa39887,metal,12);
       m.disc(p[0],y+.146,p[2],.199,.292,blackened,metal,12);
       m.disc(p[0],p[1]-.219,p[2],.178,.176,bronze,metal,12);
       m.pole([p[0],p[1]-.627,p[2]],[p[0],node(a,s*.832)[1]-.096,node(a,s*.832)[2]],.058,silver,metal,8);
       inside(p[0],p[2],.212,.212,y,p[1],'post');
       far.pole([p[0],y,p[2]],p,.129,bronze,flat,5)
     }
   }
   for(let j=0;j<4;j++){
     let x=-23.724+j*5.841;
     table(q,x,y,-18.437,12,jade,true,'cafe');
     boxGarden(m,x,y,-22.27,4.667,1.834,.743,j%2?.732:0)
   }
   for(let x of [-24.016,-17.581,-9.766]){
     pad(m,x,y,-9.52,4.186,.317,1.188,.524,reed,wood);
     pad(m,x,y+.326,-9.52,4.127,.169,1.164,.499,jade,cloth);
     inside(x,-9.52,4.062,1.141,y,y+.497,'seat');shadow(x,y,-9.52,3.51,1.1);
     action(12,x,-10.909,'海风长椅 · 入座',()=>linger('风帆露台',x,y+1.308,-9.42,PI,-.224),1.71)
   }
   for(let x of [-26.91,4.07])pot(m,x,y,-12.3,1.04,.807);
   for(let x of [-1.93,1.93]){
     q.disc(x,.057,-7.566,.34,.109,bronze,metal,16);
     q.disc(x,.727,-7.566,.082,1.341,steel,metal,10);
     q.pole([x,1.49,-7.879],[x,1.309,-7.12],.132,ink,metal,14);
     q.pole([x,1.464,-7.781],[x,1.343,-7.201],.156,reed,metal,14);
     inside(x,-7.566,.334,.472,y,y+1.513,'scope')
   }
   action(12,0,-8.942,'望远镜 · 看海与拍照',()=>linger('潮汐观景台',1.93,y+1.641,-7.062,PI,-.242,63,true),3.378,.83);
   point('mallSky','风帆露台',12,0,-9.362,PI,-.176,'十三层海景露台，按 E 观海，Q 变焦。');
   // A downward prism at the inner edge gives a clear optical path below the roof truss.
   m.disc(0,H*6+.774,-3.629,.067,1.476,bronze,metal,12);
   m.disc(0,H*6+.117,-3.629,.23,.19,bronze,metal,18);
   m.pole([0,H*6+1.477,-3.903],[0,H*6+1.477,-3.386],.125,ink,metal,18);
   m.pole([0,H*6+1.477,-3.938],[0,H*6+1.477,-3.92],.104,steel,metal,18);
   inside(0,-3.629,.293,.389,H*6,H*6+1.582,'scope');
   action(6,0,-4.677,'天窗花园 · 俯瞰潮贝庭',()=>linger('天窗花园',-5.419,H*6-.822,-2.643,PI-.448,-.826,73,true),1.994);
   point('mallGarden','天窗花园',6,0,-5.482,PI,.046,'七层玻璃穹顶前。沿东西两侧可环游花园。');
   q.end()
 }
 function galleries(m,far){
   for(let n=6;n<12;n++)salon(n,m);
   roof(m,far);
   for(let n of [1,5]){
     const y=n*H,g=part('临窗餐桌',0,y,0,6.417,53),q=model(g,false);
     for(let x of n===1?[-23.17,-16.85,-10.92]:[-23.17,-16.85,-10.92,10.92,16.85,23.17]){
       table(q,x,y,-20.804,n,jade,true,n===1?'cafe':'restaurant')
     }
     if(n===1){

       for(let x of [-20.851,-14.972])table(q,x,y,22.558,n,jade,true,'cafe')
     }
     q.end()
   }
 }
 // Final handrail returns, tactile approaches and breathing room at the west vestibule.
 function finishCourt(m,exterior,sky,far){
   for(let j=0;j<2;j++){
     let x=-43.327-.606*j,y=-.095-.087*j;
     exterior.panel(x,y-.065,-13.25,.618,.13,6.69,pearl,stone);
     slab(x,-13.25,.612,6.68,y,.13);
     exterior.panel(x-.256,y+.003,-13.25,.03,.009,6.41,gold,metal)
   }
   for(let j of sides){
     let z=-13.25+j*3.284;
     pot(exterior,-41.18,0,z,.821,.66);
     for(let i=0;i<4;i++)exterior.panel(-41.463,.011,-13.26+j*(i*.509+.827),3.208,.019,.024,bronze,metal)
   }
   exterior.panel(-34.337,2.242,-11.195,.081,4.28,5.106,ink,wood);
   for(let j=0;j<23;j++)exterior.panel(-34.409,2.268,-11.195+(j-11)*.204,.076,4.112,.033,reed,wood);
   exterior.panel(-34.505,2.303,-11.195,.113,2.69,3.774,ink,metal);
   label(live,-34.577,2.861,-11.195,3.422,-PI/2,'潮 汐 商 场','T I D A L   A R C A D E');
   label(live,-34.577,1.814,-11.195,3.167,-PI/2,'←   北厅电梯','L I F T    1 – 13');
   for(let s of sides){
     // Bronze fillets at the straight edges of each fin's return.
     for(let j=0;j<6;j++){
       const x=s*(9+3.51*j);
       for(let k=0;k<12;k++){
         let p=v=>[x+s*(.34*sin(v*.907+j*1.35)+.115),v*H,27.084+(.55+1.26*(.5+.5*cos(.96*j+1.21*v+2.42*s)))*1.05];
         exterior.pole(p(k*.5),p((k+1)*.5),.022,champ,light,4)
       }
     }
     for(let n=1;n<=5;n++){
       let y=n*H;
       for(let x of [16.87,26.23]){
         let u=x*s;
         // Display vitrines on the facade, facing the avenue.
         exterior.panel(u,y+2.417,25.77,5.084,4.68,.226,n%2?jade:0x715649,wood);
         for(let j=-5;j<=5;j++)exterior.panel(u+j*.43,y+2.39,25.956,.069,4.517,.186,gold,metal);
         exterior.panel(u,y+1.027,26.184,4.724,.183,.63,champ,light);
         exterior.panel(u,y+1.592,26.151,4.68,.992,.56,pearl,stone);
         inside(u,26,5.05,.749,y,y+4.83,'window');
         for(let j=-2;j<=2;j++)vase(exterior,u+j*.823,y+2.116,26.191,.261,.702+.33*cos(j+n),j%2?pearl:0x8fbeaa)
       }
     }
   }
   // Recessed service lines clear the lightwell and stop before the lift.
   for(let n=1;n<=6;n++){
     const y=n*H;
     for(let s of sides){
       m.panel(s*10.31,y-.639,-14.31,17.748,.117,.451,warmGrey,flat);
       m.panel(s*10.31,y-.706,-14.31,17.733,.018,.236,blackened,metal);
       for(let j=0;j<6;j++){
         const x=s*(2.873+j*2.786);
         m.panel(x,y-.719,-14.31,1.326,.012,.087,champ,light)
       }
     }
   }
   // Articulated edge beams are the fixing points for the fabric canopy.
   for(let s of sides){
     let curve=[];
     for(let i=0;i<=34;i++){
       let u=-1+i/17;
       curve.push([-15.11+11.41*u,H*12+4.151+1.419*sin(u*PI*1.32+s*.64),-15.17+s*6.31])
     }
     sky.pipe(curve,.106,bronze,metal,6,39);
     sky.pipe(curve.map(([x,y,z])=>[x,y-.183,z-s*.054]),.021,0xbda781,metal,5,36);
     far.pipe(curve,.137,gold,flat,5,18)
   }
   const ripples=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
   ripples.name='潮庭 · 环形涟漪';
   ripples.customProgramCacheKey=()=>'tide-pool-10';
   ripples.onBeforeCompile=sh=>{
     sh.uniforms.tideTime=waveTime;sh.uniforms.tideBlue=nightMix;
     sh.vertexShader='varying vec2 rippleV;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       rippleV=position.xy;`);
     sh.fragmentShader='uniform float tideBlue,tideTime;varying vec2 rippleV;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=rippleV;
       float r=length(p),a=atan(p.y,p.x);
       float u=sin(16.*r-1.57*tideTime+.47*sin(a*9.))+.27*sin(32.*r-3.7*tideTime+cos(p.x*7.));
       float wave=sin(44.*r-tideTime*3.+sin(a*21.+tideTime));
       float crest=.25*pow(.5+.5*wave,4.)+.47*pow(max(0.,.78*u),3.);
       float glint=smoothstep(.66,1.,cos(6.*a+.71*r+wave*.33))*.32;
       vec3 water=mix(vec3(.033,.184,.185),vec3(.014,.084,.083),tideBlue);
       outgoingLight=water+vec3(.33,.53,.49)*crest+vec3(1.,.764,.44)*glint*(.39+crest)+vec3(.87,.584,.291)*exp(-14.*abs(3.37-r));
       #include <opaque_fragment>`)
   };
   const water=R8.draw(lower,new T.CircleGeometry(3.529,84),ripples,'潮池',false);
   water.rotation.x=-PI/2;water.position.set(0,.537,4.14);
 }

 // Elevators open to a vestibule with two cross-passages. The axial
 // opening stays aligned with the doors and upper walk on every floor.
 function liftRooms(){
   for(let n=0;n<13;n++){
     const y=n*H,roof=n===12,low=n<6,tint=[0x546f70,0x866349,0x43647b,0x656558,0x965a47,0x475a50,0x628573,0x34536a,0x98584a,0x344751,0x426459,0x70433b,0x51636d][n];
     const g=part('抵达厅 · '+stack[n],0,y,0,7.5,57),q=model(g,false);
     const t=roof?2.524:4.823;
     const fixed=(x,z,w,d,h,c,mat=stone)=>{
       q.panel(x,h*.5,z,w,h,d,c,mat);
       inside(x,z,w,d,y,y+h,'partition')
     };
     const floorTone=low?0xc6bcae:0xcfc7b5;
     ledge(q,0,.012,-17.824,5.737,2.891,floorTone);
     for(let s of sides){
       ledge(q,s*2.838,.017,-17.824,.046,2.894,bronze,metal);
       // Radius corners to the waiting bays; recess the original maps.
       fixed(s*3.605,-21.693,.379,3.648,t,tint,wood);
       fixed(s*4.813,-21.42,2.173,.409,t,sand);
       if(!roof){
         fixed(s*6.036,-20.47,.303,2.334,4.879,quartz);
         plane(q,s*6.033,.113,-19.294,.101,3.931,champ,light);
         for(let j=0;j<4;j++){
           q.panel(s*(3.82+j*.479),4.058,-20.25,.067,1.648,2.001,reed,wood)
         }
         q.panel(s*4.816,3.237,-20.167,2.591,.136,1.843,tint,flat);
         ledge(q,s*4.816,3.164,-20.182,1.981,.724,champ,light);
         const x=s*3.172;
         // A rail and vertical end panel terminate beside the maps.
         const b=s*(low?6.15:1.48),length=abs(b),z=low?-13.963:-13.495;
         fixed(x+s*.279,z,.554,.61,4.879,oyster);
         fixed(x+b*.5,z,length,.192,2.09,tint,wood);
         fixed(x+b,z,.147,.294,4.827,reed,wood);
         q.panel(x+b*.5,3.228,z,length,2.236,.113,0x89a7a2,glass);
         inside(x+b*.5,z,length,.119,y+2.081,y+4.43,'screen');
         for(let j=0;j<(low?11:3);j++){
           const U=x+s*(.64+.486*j);
           q.panel(U,3.442,z,.066,2.752,.249,reed,wood,0,[0,.323*s,0])
         }
         if(low){
           const u=x+b*.5;
           q.panel(u,1.247,z+.124,4.028,1.343,.087,tint,flat);
           label(g,u,1.32,z+.175,3.817,0,(n+1)+'F   '+stack[n].split(' · ')[0],s<0?'W E S T    G A L L E R Y':'E A S T    G A L L E R Y');
           pad(q,u,0,z-.613,4.527,.328,.792,.253,bronze,metal,3);
           pad(q,u,.32,z-.63,4.426,.157,.792,.265,0xb49780,cloth,3);
           inside(u,z-.61,4.518,.81,y,y+.497,'seat')
         }
       }
     }
     if(!roof){
       const z=low?-13.963:-13.495;
       // Continuous curved soffit over a clear 6.3 m entrance.
       const p=(t,k)=>[t*3.185,2.899+1.149*(1-t**4)**.536+k,z+.442];
       for(let j=0;j<24;j++){
         const u=j/12-1,v=(j+1)/12-1,A=p(u,0),B=p(v,0);
         q.face(A,B,[B[0],4.868,B[2]],[A[0],4.868,A[2]],oyster,stone);
         q.face(A,B,[B[0],B[1],z-.33],[A[0],A[1],z-.33],reed,wood);
         q.face(A,B,p(v,.051),p(u,.051),gold,metal)
       }
       inside(0,z,6.418,.768,y+2.898,y+4.881,'lintel');
       q.panel(0,4.596,-16.48,6.312,.421,5.744,oyster,flat);
       const oval=round(0,-16.648,5.613,4.542,1.89,6);
       band(q,oval,4.24,.154,bronze,metal);
       band(q,round(0,-16.648,5.513,4.435,1.829,6),4.281,.104,champ,light);
       for(let s of sides)for(let k=0;k<3;k++){
         q.disc(2.644*s,4.328,-15.624-k*1.311,.103,.07,champ,light,10)
       }
     }
     g.updateMatrix();q.end()
   }
 }
 function foyer(){
   const g=part('南厅 · 礼宾与候客',0,0,0,7.24,56),m=model(g,false);
   // Wing walls give the arrival court a distinct room within the podium.
   // Maintain the full threshold at z=26.94 and the guest turn at z=16.
   for(let s of sides){
     // Two night visitors cross at z=23.283 with a 39 cm clearance.
     const a=[s*8.18,20.264],b=[s*9.849,22.352],c=[s*13.51,22.554];
     for(const [A,B] of [[a,b],[b,c]]){
       strut(m,A,B,0,.282,1.004,warmGrey,stone);strut(m,A,B,1.002,.309,.062,gold,metal);
       strut(m,A,B,1.062,.083,2.887,0x7b9d99,shade);strut(m,A,B,3.936,.239,.158,oak,wood);
       wall(A,B,.307,0,4.093,'partition');
       for(let j=0;j<8;j++){
         const [x,z]=interp(A,B,(j+.13)/8);
         m.panel(x,2.447,z,.088,2.817,.222,reed,wood,0,[0,s*.729,0])
       }
     }
     const x=s*12.38,z=21.913;
     pad(m,x,0,z,4.054,.372,.924,.288,0x876549,wood);
     pad(m,x,.369,z-.047,4.041,.151,1.023,.324,linenBlue,cloth);
     inside(x,z,4.097,1.089,0,.541,'seat');shadow(x,0,z,4.03,1.361);
     actRest('迎宾休息室',0,x,z,-1);
     for(let k of sides){
       m.disc(x+k*2.388,.273,z,.332,.512,umber,wood,12);
       m.disc(x+k*2.388,.556,z,.384,.071,pearl,stone,20);
       inside(x+k*2.388,z,.748,.731,0,.604,'table');
       if(k===s)vase(m,x+k*2.388,.591,z,.134,.311,jade);
       else lantern(m,x+k*2.388,.59,z,1.274)
     }
     ledge(m,s*3.382,.017,21.11,.218,10.527,storm,stone);
     ledge(m,s*3.212,.018,21.11,.036,10.527,gold,metal);
     for(let j=0;j<4;j++){
       const U=s*(2.183+j*.271);
       m.panel(U,1.413,12.228,.063,2.826,.147,bronze,metal);
       m.panel(U,2.843+j*.094,12.228,.193,.089,.213,champ,light)
     }
     // Acoustic backing behind the audience steps. The centre gap is
     // deliberately broad enough for a wheel chair and both NPC pilots.
     const A=[s*1.223,-4.436],B=[s*5.944,-4.436],C=[s*6.497,-3.739];
     for(let [a,b] of [[A,B],[B,C]]){
       strut(m,a,b,0,.269,1.519,0xa3866f,wood);
       strut(m,a,b,1.51,.317,.061,gold,metal);
       wall(a,b,.313,0,1.582,'acoustic')
     }
     for(let j=0;j<22;j++){
       const X=s*(1.329+j*.218),h=.41+.62*sin(j*.294)**2;
       m.panel(X,1.463+h*.5,-4.46,.107,h,.154,j%3?reed:bronze,metal)
     }
     inside(s*3.581,-4.46,4.769,.165,1.448,2.509,'baffle');
     // Fixed risers flank the host, leaving a clear view of both goods.
     pad(m,s*2.682,0,12.238,1.102,.467,.761,.25,travertine,stone);
     inside(s*2.682,12.238,1.12,.773,0,3.183,'display')
   }
   const P=round(0,20.647,5.736,7.611,2.32,8);
   flange(m,P,round(0,20.647,5.501,7.376,2.226,8),.013,jade,stone);
   flange(m,round(0,20.647,5.353,7.228,2.178),round(0,20.647,5.281,7.156,2.132),.013,gold,metal);
   m.end()
 }
 function actRest(name,n,x,z,face=1){
   action(n,x,z+face*1.491,name+' · 入座',()=>linger(name,x,n*H+1.299,z,face>0?PI:0,-.144),1.414,.57)
 }
 function decks(){
   // Between tables: banquettes, shallow separators and ceiling lamps.
   // Both approaches remain open on the door side of each seat.
   for(let n of [1,5]){
      const y=n*H,g=part(stack[n]+' · 雅间',0,y,0,6.124,45),q=model(g,false);
      for(let sign of n===1?[-1]:sides){
        for(let i=0;i<4;i++){
          const x=sign*[7.871,13.847,20.045,26.327][i],z=-21.837;
          q.panel(x,1.034,z,.177,2.068,4.474,n===1?reed:0xbdac96,n===1?wood:cloth);
          q.panel(x,.513,z,.198,1.026,4.475,n===1?jade:umber,wood);
          {
             const v=z+.913;
             q.panel(x,1.532,v,.211,.904,1.548,warmGrey,stone);
             for(let f of sides){
               const u=x+.111*f,artID=n===5?12+((i+3)%4):3+(i+2)%4;
               if(typeof Art103!=='undefined'&&Art103.size>artID)Art103.print(g,artID,u,1.531,v,1.49,.831,f*PI/2);
               else art(g,u,1.531,v,1.49,.831,f*PI/2,(i+1)%3)
             }
          }
          q.panel(x,2.067,z,.205,.096,4.494,gold,metal);
          q.panel(x,2.792,z,.04,1.355,4.476,sea,shade);
          inside(x,z,.218,4.524,y,y+3.491,'partition');
          for(let j=0;j<6;j++)q.panel(x,2.92,z+.48-j*.451,.124,1.801,.052,oak,wood)
        }
        for(let X of [10.92,16.85,23.17]){
           const x=sign*X;
           ledge(q,x,.01,-20.804,4.803,3.38,n===1?0x879d9e:0xb19284,cloth);
           q.disc(x,3.626,-20.804,.017,2.34,bronze,metal,5);
           spun(q,x,2.537,-20.804,[[.559,0],[.511,.12],[.222,.294],[.124,.318]],n===1?cream:gold,n===1?cloth:metal,24);
           q.disc(x,2.556,-20.804,.479,.027,white,light,20)
        }
      }
      // Recessed breakfast counters at the south windows.
      for(let k of sides){
        const x=k*(n===5?14.951:15.608);
        if(n===1&&k<0){
          for(let u of [-23.446,-18.01,-11.885]){
            q.panel(u,.547,23.649,.192,1.094,3.923,jade,wood);
            inside(u,23.649,.199,3.911,y,y+1.137,'partition')
          }
        }else{
          pad(q,x,0,23.726,9.12,.853,1.033,.461,n===5?claret:jade,wood);
          pad(q,x,.853,23.726,9.18,.065,1.054,.477,oyster,stone);
          inside(x,23.726,9.173,1.056,y,y+.917,'bar');
          for(let j=-2;j<=2;j++){
            const X=x+j*1.527;
            q.disc(X,.322,22.445,.081,.644,bronze,metal,8);
            q.disc(X,.648,22.445,.348,.117,oak,wood,14);
            q.disc(X,.723,22.445,.314,.093,n===5?linenBlue:jade,cloth,14);
            // A low wraparound backrest follows the seat pan and faces the bay.
            panelCurve(q,X,.722,22.445,.296,-2.653,2.165,.329,.051,n===5?linenBlue:jade,cloth,10);
            panelCurve(q,X,1.044,22.445,.294,-2.653,2.165,.029,.055,gold,metal,10);
            inside(X,22.445,.697,.697,y,y+1.075,'seat');
            porcelain(q,X,.918,23.593)
          }
          action(n,x,21.393,'海湾吧台 · 入座',()=>linger(stack[n],x,y+1.496,22.445,PI,-.19),1.27)
        }
      }
      q.end()
   }
 }

 // Coastal retreat: low windbreaks under the stretched fabric stop short
 // of the visitor path and the clear overhead approach to the telescope.
 function sailSalon(){
   const y=H*12,g=part('露台 · 风帆座庭',0,y,0,7.1,52),q=model(g,false);
   for(let j=0;j<3;j++){
     const x=-20.8035+j*5.841;
     const z=-18.884;
     pad(q,x,0,z,.409,.927,4.36,.202,sand,stone,4);
     q.panel(x,1.222,z,.046,.632,4.146,0x9bb5ca,glass);
     q.panel(x,1.561,z,.141,.051,4.184,bronze,metal);
     for(let k of sides)q.panel(x,1.248,z+k*2.057,.111,.641,.087,gold,metal);
     inside(x,z,.438,4.366,y,y+1.599,'screen')
   }
   for(let i=0;i<4;i++){
      const x=-23.724+i*5.841,z=-18.437;
      ledge(q,x,.011,z,3.241,.24,0xb2a284,cloth);
      q.disc(x,.066,z,.731,.083,bronze,metal,21);
   }
   for(let s of sides){
     const x=-17.58+s*3.623;
     q.panel(x,.289,-12.953,3.611,.559,.627,reed,wood);
     q.panel(x,.564,-12.953,3.743,.039,.711,pearl,stone);
     inside(x,-12.953,3.744,.699,y,y+.605,'bar');
     for(let j=-1;j<=1;j++){
       const u=x+j*1.048;
       vase(q,u,.592,-12.953,.173,.254,j?cream:jade);
       plant('bloom',u,y+.846,-12.953,.344,s*2.428+j)
     }
   }
   q.end()
 }
 // Tasting islands and two millwork alcoves along the outward corridors.
 function southRooms(){
   for(let n of [1,2,3,4,5]){
     const y=n*H,g=part('南廊 · '+stack[n],0,y,0,6.113,50),q=model(g,false);
     for(let s of sides){
       const x=29.648*s,z=20.503;
       const C=identities[n*4+(s===1?2:0)][0];
       const A=[s*26.438,z-.391],B=[s*32.812,z+.144];
       strut(q,A,B,0,.369,3.569,C,wood);wall(A,B,.369,y,3.57,'screen');
       strut(q,A,B,3.569,.447,.133,pearl,stone);
       strut(q,A,B,.079,.414,.064,gold,metal);
       const z0=z+.791;
       pad(q,x,0,z0,4.872,.311,1.08,.418,reed,wood,3);
       pad(q,x,.302,z0,4.872,.169,1.09,.433,C,cloth,4);
       pad(q,x,.466,z0-.327,4.878,.484,.221,.106,C,cloth,3);
       inside(x,z0,4.893,1.104,y,y+1.035,'seat');
       const caption=['','午间书席','冲浪者客厅','闻香间','材料图书室','候餐雅座'][n];
       actRest(caption,n,x,z0,1);
       // The reverse of each partition faces the concourse. A recessed
       // sample shelf changes purpose with the programme on that storey.
       for(let k of [-1,0,1]){
         const U=x+1.704*k,back=z-.557+.141*k*s;
         q.panel(U,1.113,back,1.733,.073,.463,oak,wood,0,[0,-s*.084,0]);
         if(n===1){
           for(let j=0;j<9;j++){
             const u=U-.574+.144*j,h=.333+.143*hash(j,k+2);
             q.panel(u,1.151+h/2,back,.126,h,.261,[pearl,travertine,C,linenBlue][j%4],cloth);
             plane(q,u,1.251,back-.136,.101,.011,gold,metal)
           }
         }else if(n===2){
           for(let j of sides){
             const u=U+.341*j;
             const p=(v,d)=>[u+.199*v+j*(.198-.176*v)*d,1.152+.549*v,back+.101*sin(v*PI)];
             arcFace(q,p,9,j===1?C:cream,flat);
             q.panel(u,1.18,back,.513,.062,.227,bronze,metal)
           }
         }else if(n===3){
           for(let j of sides){
             const u=U+j*.313;
             vase(q,u,1.151,back,.153,.236,j===1?jade:sea);
             for(let l=-1;l<=1;l++)q.pole([u,1.31,back],[u+.107*l,1.809+.109*cos(l),back+.068*j],.009,reed,wood,5)
           }
         }else if(n===4){
           for(let j=0;j<5;j++)q.panel(U-.542+j*.267,1.464,back,.164,.616,.216,[sand,reed,silver,sea,oak][j],[stone,wood,metal,shade,wood][j],0,[0,.286,0])
         }else{
           for(let j=0;j<3;j++)spun(q,U,1.151+j*.064,back,[[.122,0],[.179,.026],[.221,.11],[.194,.101],[.001,.018]],oyster,stone,12)
         }
       }
       inside(x,z-.557,5.163,.874,y+.998,y+1.921,'case');
       const a=-s*.084;
       // The wall is canted; its centreline is 12 cm behind z.
       // Offset the lettering along the same plane to avoid clipping.
       q.panel(x,2.593,z+.084,3.291,.789,.064,C,flat,0,[0,a,0]);
       label(g,x,2.591,z+.124,3.082,a,(n+1)+' F   '+caption,['','READING   ROOM','SURF   LOUNGE','SCENT   LIBRARY','MATERIAL   LAB','DINING   ROOM'][n],'#fff0cd',.666);
       for(let f of sides){
         const u=x+f*2.188,v=z+.084+.184*s*f;
         q.panel(u,2.098,v,.871,1.298,.056,gold,metal,0,[0,a,0]);
         art(g,u,2.098,v+.036,.804,1.223,a,(n+f)%3);
         if(n===1){
           const V=z0+.143;
           for(let j=0;j<3;j++)q.panel(u,.508+j*.063,V,.398,.062,.281,j===0?umber:j===1?oyster:linenBlue,cloth,0,[0,f*.145*j,0])
         }
       }
       for(let k of [-1,0,1]){
         const u=x+k*1.198;
         pad(q,u,.606,z0-.196,1.171,.356,.148,.07,k===0?0xd8c9af:0x9d8771,cloth,3)
       }
       ledge(q,x,.005,z0+.468,5.697,2.313,0xb6aa91,cloth)
     }
     q.end()
   }
 }

 function build(){
   const m=model(group('主体 · 潮纹石与玻璃',shell)),far=model(skyline,false);
   const exterior=model(curtain),sky=model(crest),base=model(lower),loft=model(upper);
   for(let n=0;n<=6;n++){floorPlate(m,n);tideFace(exterior,far,n)}
   for(let n=6;n<=12;n++)tower(sky,far,n);
   for(let n=0;n<=12;n++)liftHall(m,n);
   for(let n=0;n<5;n++)for(let s of sides)escalator(base,n,s);
   canopy(exterior);archGarden(exterior,far);lensRoof(m,far);pearlCourt(base);stores(base);galleries(loft,far);finishCourt(base,exterior,sky,far);decor(base,sky);liftRooms();foyer();decks();sailSalon();southRooms();grow();groupTables();
   exterior.end();sky.end();base.end();loft.end();
   m.end();far.end();finishShadows();monitor()
 }
 build();
 return {lift,visit,stats,landmarks,features,places,adverts}
})();
