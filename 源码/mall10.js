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
       if(a.g.userData.water45&&insidePodium&&y<32.925){a.g.visible=false;continue}
       if(a.g.userData.inside104&&(insideTower||insidePodium)&&(h<-.55||h>6.33)){
         // Solid floor plates are between the viewer and this rear bay.
         a.g.visible=false;continue
       }
       const tenant=a.g.userData.shop;
       // Looking through the atrium, the levels above remain visible.
       // Within the deep side rooms the ceiling cuts the next storey off.
       const limits=tenant&&insidePodium&&abs(x)>24&&abs(z-2)<15;
       a.g.visible=(!limits||h>-.51&&h<6.22)&&h>(a.rise>8?-11.25:-.61)&&h<a.rise&&hypot(x-a.x,z-a.z)<a.radius*(q===0?.87:1);
       if(a.g.visible&&a.g.userData.fitOut){
          a.g.userData.fitOut();delete a.g.userData.fitOut
       }
       const leaves45=a.g.userData.leaf45;
       if(leaves45&&a.g.visible){
          const radius=(q===0?8.91:11.67)+(leaves45[0].visible?.748:0);
          const near=hypot(x-a.x,z-a.z,h)<radius;
          leaves45[0].visible=near;leaves45[1].visible=!near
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
    if(id===6||id===23)bench104(g,q,id);
    else if([0,9,15].includes(id)){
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
    if([7,17,20,21,22].includes(id))bench104(g,q,id);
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
    const plan=bays45[n*4+slot];
    const offer=(id,u,v,goods)=>{
       const frame=frame45(plan,id)||[u,v,0];
       return sale(prefix+id,name,n,x-s*frame[1],z+s*frame[0],a+frame[2],goods)
    };
    const reach=(id,range,ux,vx)=>{
       const frame=frame45(plan,id),[u,v]=frame?here45(frame,0,range):[ux,vx];
       return [x-s*v,z+s*u]
    };
    const hot=key==='cafe'||key==='bakery';
    const count=isFabric?3:min(list.length,4);
    const pitch=isFabric?.833:count===4?(hot?.488:.657):.815;
    const goods=list.slice(0,count).map((product,i)=>({
       key:product,x:(i-(count-1)/2)*pitch+(hot?.392:0),z:i%2?-.016:-.099,
       y:1.046,scale:isFabric?.729:hot?.752:count===4?.86:1.016,tagZ:.349,room:pitch*.5-.008
    }));
    const atTill=offer('counter',0,0,goods);
    adverts.push({n,s,k,key,name,slot,range:list});
    if(plan){
        const [dx,dz]=plan.door,[u,v]=here45(plan.counter,goods[0].x,goods[0].z);
        // Apply the same reach as Shopfront10 to the featured item.
        // On a side-facing till a distant prompt otherwise selects its
        // nearest neighbour before the requested sample is in range.
        action(n,x-s*dz,z+s*dx,name+' · 看招牌商品',()=>atTill(list[0]),3.367,.72,
           ()=>hypot(P.x-X-x+s*v,P.z-Z-z-s*u)<=7.246)
    }else action(n,s*22.97,z,name+' · 看招牌商品',()=>atTill(list[0]),3.367,.72);
    action(n,...reach('counter',1.564,0,1.564),name+' · 柜台选购',()=>atTill(list[0]),3.27,.927);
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
          action(n,...reach((j?'isle':'window')+side,1.481,u,j?.958:2.723),name+(j?' · 展台':' · 窗边陈列'),()=>see(),1.946,.662)
       }
       const rows=editShelf(n,slot,side,isFabric);
       const shelf=offer('rack'+side,u,-4.583,rows);
       action(n,...reach('rack'+side,1.536,u,-3.044),name+' · 货架选购',()=>shelf(),2.45,.654)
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
 function displayFront(m,x,sign,side45=false){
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
   if(!side45)m.panel(x,4.385,-4.606,5.888,.994,.517,0xd8d3c9,flat);


 }
 // Tide Court · four departments, with a connecting bakery.
 // Angles use exactly the same local +Z normal for the shelf, merchandise,
 // sales camera, clearance volume and the approach from the promenade.
 const bays45={
   4:{counter:[0,0,0],left:[-4.391,-1.493,PI/2],right:[4.38,-1.085,-1.466],door:[0,6.03]},
   5:{counter:[3.763,-.521,-1.296],left:[-4.063,-.827,1.331],right:[-.482,-3.773,.043],door:[.49,4.99]},
   8:{counter:[3.521,-.581,-PI/2],left:[-4.049,-.746,PI/2],right:[.062,-3.773,0],door:[.64,4.328]},
   12:{counter:[-3.703,-.678,PI/2],left:[.783,-2.797,-.241],right:[4.386,-.434,-1.451],door:[-.564,5.021]},
   18:{counter:[-1.715,-3.241,.036],left:[-4.684,-.319,PI/2],right:[4.228,-.923,-1.287],door:[-1.117,2.978]}
 };
 function frame45(plan,id){
   if(!plan)return null;
   if(id==='counter')return plan.counter;
   if(id.startsWith('window'))return null;
   const s=id.endsWith('-1')?-1:1;
   if(id.startsWith('rack'))return [s*7.217,plan===bays45[4]||plan===bays45[18]?-1.104:-1.912,-s*PI/2];
   return s<0?plan.left:plan.right
 }
 function here45([u,v,a],x,z){return [u+cos(a)*x+sin(a)*z,v+cos(a)*z-sin(a)*x]}
 function turn45(m,at){
    const yaw=at[2];
    const pt=([x,y,z])=>{const a=here45(at,x,z);return [a[0],y,a[1]]};
    return {
       panel(x,y,z,w,h,d,c,mat,r,rot=[0,0,0]){
          m.panel(...pt([x,y,z]),w,h,d,c,mat,r,[rot[0],rot[1]+yaw,rot[2]])
       },
       face:(a,b,c,d,...style)=>m.face(pt(a),pt(b),pt(c),pt(d),...style),
       disc:(x,y,z,...data)=>m.disc(...pt([x,y,z]),...data),
       pole:(a,b,...data)=>m.pole(pt(a),pt(b),...data),
       pipe:(p,...data)=>m.pipe(p.map(pt),...data)
    }
 }

 // Editable Blender components, generated by rig/studio.py. The location
 // within the master file is independent of each instance in the building.
 const master45={"crescent":[1824,[-0.1804308,0.0054943,-0.066614],[0.3608616,0.0925442,0.1866094],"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KwApAC0AKwAtAC8ALQAsADAALQAwADEALAAuADIALAAyADAALgAvADMALgAzADIALwAtADEALwAxADMAMQAwADQAMQA0ADUAMAAyADYAMAA2ADQAMgAzADcAMgA3ADYAMwAxADUAMwA1ADcAAAAGAAQAAAAEAAEANQA0ADYANQA2ADcAOAA5ADoAOAA6ADsAOQA8AD0AOQA9ADoAPAA+AD8APAA/AD0APgA4ADsAPgA7AD8AOwA6AEAAOwBAAEEAOgA9AEIAOgBCAEAAPQA/AEMAPQBDAEIAPwA7AEEAPwBBAEMAQQBAAEQAQQBEAEUAQABCAEYAQABGAEQAQgBDAEcAQgBHAEYAQwBBAEUAQwBFAEcARQBEAEgARQBIAEkARABGAEoARABKAEgARgBHAEsARgBLAEoARwBFAEkARwBJAEsASQBIAEwASQBMAE0ASABKAE4ASABOAEwASgBLAE8ASgBPAE4ASwBJAE0ASwBNAE8ATQBMAFAATQBQAFEATABOAFIATABSAFAATgBPAFMATgBTAFIATwBNAFEATwBRAFMAUQBQAFQAUQBUAFUAUABSAFYAUABWAFQAUgBTAFcAUgBXAFYAUwBRAFUAUwBVAFcAVQBUAFgAVQBYAFkAVABWAFoAVABaAFgAVgBXAFsAVgBbAFoAVwBVAFkAVwBZAFsAWQBYAFwAWQBcAF0AWABaAF4AWABeAFwAWgBbAF8AWgBfAF4AWwBZAF0AWwBdAF8AXQBcAGAAXQBgAGEAXABeAGIAXABiAGAAXgBfAGMAXgBjAGIAXwBdAGEAXwBhAGMAYQBgAGQAYQBkAGUAYABiAGYAYABmAGQAYgBjAGcAYgBnAGYAYwBhAGUAYwBlAGcAZQBkAGgAZQBoAGkAZABmAGoAZABqAGgAZgBnAGsAZgBrAGoAZwBlAGkAZwBpAGsAaQBoAGwAaQBsAG0AaABqAG4AaABuAGwAagBrAG8AagBvAG4AawBpAG0AawBtAG8AOAA+ADwAOAA8ADkAbQBsAG4AbQBuAG8AcABxAHIAcAByAHMAcQB0AHUAcQB1AHIAdAB2AHcAdAB3AHUAdgBwAHMAdgBzAHcAcwByAHgAcwB4AHkAcgB1AHoAcgB6AHgAdQB3AHsAdQB7AHoAdwBzAHkAdwB5AHsAeQB4AHwAeQB8AH0AeAB6AH4AeAB+AHwAegB7AH8AegB/AH4AewB5AH0AewB9AH8AfQB8AIAAfQCAAIEAfAB+AIIAfACCAIAAfgB/AIMAfgCDAIIAfwB9AIEAfwCBAIMAgQCAAIQAgQCEAIUAgACCAIYAgACGAIQAggCDAIcAggCHAIYAgwCBAIUAgwCFAIcAhQCEAIgAhQCIAIkAhACGAIoAhACKAIgAhgCHAIsAhgCLAIoAhwCFAIkAhwCJAIsAiQCIAIwAiQCMAI0AiACKAI4AiACOAIwAigCLAI8AigCPAI4AiwCJAI0AiwCNAI8AjQCMAJAAjQCQAJEAjACOAJIAjACSAJAAjgCPAJMAjgCTAJIAjwCNAJEAjwCRAJMAkQCQAJQAkQCUAJUAkACSAJYAkACWAJQAkgCTAJcAkgCXAJYAkwCRAJUAkwCVAJcAlQCUAJgAlQCYAJkAlACWAJoAlACaAJgAlgCXAJsAlgCbAJoAlwCVAJkAlwCZAJsAmQCYAJwAmQCcAJ0AmACaAJ4AmACeAJwAmgCbAJ8AmgCfAJ4AmwCZAJ0AmwCdAJ8AnQCcAKAAnQCgAKEAnACeAKIAnACiAKAAngCfAKMAngCjAKIAnwCdAKEAnwChAKMAoQCgAKQAoQCkAKUAoACiAKYAoACmAKQAogCjAKcAogCnAKYAowChAKUAowClAKcAcAB2AHQAcAB0AHEApQCkAKYApQCmAKcAqACpAKoAqACqAKsAqQCsAK0AqQCtAKoArACuAK8ArACvAK0ArgCoAKsArgCrAK8AqwCqALAAqwCwALEAqgCtALIAqgCyALAArQCvALMArQCzALIArwCrALEArwCxALMAsQCwALQAsQC0ALUAsACyALYAsAC2ALQAsgCzALcAsgC3ALYAswCxALUAswC1ALcAtQC0ALgAtQC4ALkAtAC2ALoAtAC6ALgAtgC3ALsAtgC7ALoAtwC1ALkAtwC5ALsAuQC4ALwAuQC8AL0AuAC6AL4AuAC+ALwAugC7AL8AugC/AL4AuwC5AL0AuwC9AL8AvQC8AMAAvQDAAMEAvAC+AMIAvADCAMAAvgC/AMMAvgDDAMIAvwC9AMEAvwDBAMMAwQDAAMQAwQDEAMUAwADCAMYAwADGAMQAwgDDAMcAwgDHAMYAwwDBAMUAwwDFAMcAxQDEAMgAxQDIAMkAxADGAMoAxADKAMgAxgDHAMsAxgDLAMoAxwDFAMkAxwDJAMsAyQDIAMwAyQDMAM0AyADKAM4AyADOAMwAygDLAM8AygDPAM4AywDJAM0AywDNAM8AzQDMANAAzQDQANEAzADOANIAzADSANAAzgDPANMAzgDTANIAzwDNANEAzwDRANMA0QDQANQA0QDUANUA0ADSANYA0ADWANQA0gDTANcA0gDXANYA0wDRANUA0wDVANcA1QDUANgA1QDYANkA1ADWANoA1ADaANgA1gDXANsA1gDbANoA1wDVANkA1wDZANsA2QDYANwA2QDcAN0A2ADaAN4A2ADeANwA2gDbAN8A2gDfAN4A2wDZAN0A2wDdAN8AqACuAKwAqACsAKkA3QDcAN4A3QDeAN8A4ADhAOIA4ADiAOMA4QDkAOUA4QDlAOIA5ADmAOcA5ADnAOUA5gDgAOMA5gDjAOcA4wDiAOgA4wDoAOkA4gDlAOoA4gDqAOgA5QDnAOsA5QDrAOoA5wDjAOkA5wDpAOsA6QDoAOwA6QDsAO0A6ADqAO4A6ADuAOwA6gDrAO8A6gDvAO4A6wDpAO0A6wDtAO8A7QDsAPAA7QDwAPEA7ADuAPIA7ADyAPAA7gDvAPMA7gDzAPIA7wDtAPEA7wDxAPMA8QDwAPQA8QD0APUA8ADyAPYA8AD2APQA8gDzAPcA8gD3APYA8wDxAPUA8wD1APcA9QD0APgA9QD4APkA9AD2APoA9AD6APgA9gD3APsA9gD7APoA9wD1APkA9wD5APsA+QD4APwA+QD8AP0A+AD6AP4A+AD+APwA+gD7AP8A+gD/AP4A+wD5AP0A+wD9AP8A/QD8AAAB/QAAAQEB/AD+AAIB/AACAQAB/gD/AAMB/gADAQIB/wD9AAEB/wABAQMBAQEAAQQBAQEEAQUBAAECAQYBAAEGAQQBAgEDAQcBAgEHAQYBAwEBAQUBAwEFAQcBBQEEAQgBBQEIAQkBBAEGAQoBBAEKAQgBBgEHAQsBBgELAQoBBwEFAQkBBwEJAQsBCQEIAQwBCQEMAQ0BCAEKAQ4BCAEOAQwBCgELAQ8BCgEPAQ4BCwEJAQ0BCwENAQ8BDQEMARABDQEQAREBDAEOARIBDAESARABDgEPARMBDgETARIBDwENAREBDwERARMBEQEQARQBEQEUARUBEAESARYBEAEWARQBEgETARcBEgEXARYBEwERARUBEwEVARcB4ADmAOQA4ADkAOEAFQEUARYBFQEWARcBGAEZARoBGAEaARsBGQEcAR0BGQEdARoBHAEeAR8BHAEfAR0BHgEYARsBHgEbAR8BGwEaASABGwEgASEBGgEdASIBGgEiASABHQEfASMBHQEjASIBHwEbASEBHwEhASMBIQEgASQBIQEkASUBIAEiASYBIAEmASQBIgEjAScBIgEnASYBIwEhASUBIwElAScBJQEkASgBJQEoASkBJAEmASoBJAEqASgBJgEnASsBJgErASoBJwElASkBJwEpASsBKQEoASwBKQEsAS0BKAEqAS4BKAEuASwBKgErAS8BKgEvAS4BKwEpAS0BKwEtAS8BLQEsATABLQEwATEBLAEuATIBLAEyATABLgEvATMBLgEzATIBLwEtATEBLwExATMBMQEwATQBMQE0ATUBMAEyATYBMAE2ATQBMgEzATcBMgE3ATYBMwExATUBMwE1ATcBNQE0ATgBNQE4ATkBNAE2AToBNAE6ATgBNgE3ATsBNgE7AToBNwE1ATkBNwE5ATsBOQE4ATwBOQE8AT0BOAE6AT4BOAE+ATwBOgE7AT8BOgE/AT4BOwE5AT0BOwE9AT8BPQE8AUABPQFAAUEBPAE+AUIBPAFCAUABPgE/AUMBPgFDAUIBPwE9AUEBPwFBAUMBQQFAAUQBQQFEAUUBQAFCAUYBQAFGAUQBQgFDAUcBQgFHAUYBQwFBAUUBQwFFAUcBRQFEAUgBRQFIAUkBRAFGAUoBRAFKAUgBRgFHAUsBRgFLAUoBRwFFAUkBRwFJAUsBSQFIAUwBSQFMAU0BSAFKAU4BSAFOAUwBSgFLAU8BSgFPAU4BSwFJAU0BSwFNAU8BGAEeARwBGAEcARkBTQFMAU4BTQFOAU8BUAFRAVIBUAFSAVMBUQFUAVUBUQFVAVIBVAFWAVcBVAFXAVUBVgFQAVMBVgFTAVcBUwFSAVgBUwFYAVkBUgFVAVoBUgFaAVgBVQFXAVsBVQFbAVoBVwFTAVkBVwFZAVsBWQFYAVwBWQFcAV0BWAFaAV4BWAFeAVwBWgFbAV8BWgFfAV4BWwFZAV0BWwFdAV8BXQFcAWABXQFgAWEBXAFeAWIBXAFiAWABXgFfAWMBXgFjAWIBXwFdAWEBXwFhAWMBYQFgAWQBYQFkAWUBYAFiAWYBYAFmAWQBYgFjAWcBYgFnAWYBYwFhAWUBYwFlAWcBZQFkAWgBZQFoAWkBZAFmAWoBZAFqAWgBZgFnAWsBZgFrAWoBZwFlAWkBZwFpAWsBaQFoAWwBaQFsAW0BaAFqAW4BaAFuAWwBagFrAW8BagFvAW4BawFpAW0BawFtAW8BbQFsAXABbQFwAXEBbAFuAXIBbAFyAXABbgFvAXMBbgFzAXIBbwFtAXEBbwFxAXMBcQFwAXQBcQF0AXUBcAFyAXYBcAF2AXQBcgFzAXcBcgF3AXYBcwFxAXUBcwF1AXcBdQF0AXgBdQF4AXkBdAF2AXoBdAF6AXgBdgF3AXsBdgF7AXoBdwF1AXkBdwF5AXsBeQF4AXwBeQF8AX0BeAF6AX4BeAF+AXwBegF7AX8BegF/AX4BewF5AX0BewF9AX8BfQF8AYABfQGAAYEBfAF+AYIBfAGCAYABfgF/AYMBfgGDAYIBfwF9AYEBfwGBAYMBgQGAAYQBgQGEAYUBgAGCAYYBgAGGAYQBggGDAYcBggGHAYYBgwGBAYUBgwGFAYcBUAFWAVQBUAFUAVEBhQGEAYYBhQGGAYcBiAGJAYoBiAGKAYsBiQGMAY0BiQGNAYoBjAGOAY8BjAGPAY0BjgGIAYsBjgGLAY8BiwGKAZABiwGQAZEBigGNAZIBigGSAZABjQGPAZMBjQGTAZIBjwGLAZEBjwGRAZMBkQGQAZQBkQGUAZUBkAGSAZYBkAGWAZQBkgGTAZcBkgGXAZYBkwGRAZUBkwGVAZcBlQGUAZgBlQGYAZkBlAGWAZoBlAGaAZgBlgGXAZsBlgGbAZoBlwGVAZkBlwGZAZsBmQGYAZwBmQGcAZ0BmAGaAZ4BmAGeAZwBmgGbAZ8BmgGfAZ4BmwGZAZ0BmwGdAZ8BnQGcAaABnQGgAaEBnAGeAaIBnAGiAaABngGfAaMBngGjAaIBnwGdAaEBnwGhAaMBoQGgAaQBoQGkAaUBoAGiAaYBoAGmAaQBogGjAacBogGnAaYBowGhAaUBowGlAacBpQGkAagBpQGoAakBpAGmAaoBpAGqAagBpgGnAasBpgGrAaoBpwGlAakBpwGpAasBqQGoAawBqQGsAa0BqAGqAa4BqAGuAawBqgGrAa8BqgGvAa4BqwGpAa0BqwGtAa8BrQGsAbABrQGwAbEBrAGuAbIBrAGyAbABrgGvAbMBrgGzAbIBrwGtAbEBrwGxAbMBsQGwAbQBsQG0AbUBsAGyAbYBsAG2AbQBsgGzAbcBsgG3AbYBswGxAbUBswG1AbcBtQG0AbgBtQG4AbkBtAG2AboBtAG6AbgBtgG3AbsBtgG7AboBtwG1AbkBtwG5AbsBuQG4AbwBuQG8Ab0BuAG6Ab4BuAG+AbwBugG7Ab8BugG/Ab4BuwG5Ab0BuwG9Ab8BiAGOAYwBiAGMAYkBvQG8Ab4BvQG+Ab8BwAHBAcIBwAHCAcMBwQHEAcUBwQHFAcIBxAHGAccBxAHHAcUBxgHAAcMBxgHDAccBwwHCAcgBwwHIAckBwgHFAcoBwgHKAcgBxQHHAcsBxQHLAcoBxwHDAckBxwHJAcsByQHIAcwByQHMAc0ByAHKAc4ByAHOAcwBygHLAc8BygHPAc4BywHJAc0BywHNAc8BzQHMAdABzQHQAdEBzAHOAdIBzAHSAdABzgHPAdMBzgHTAdIBzwHNAdEBzwHRAdMB0QHQAdQB0QHUAdUB0AHSAdYB0AHWAdQB0gHTAdcB0gHXAdYB0wHRAdUB0wHVAdcB1QHUAdgB1QHYAdkB1AHWAdoB1AHaAdgB1gHXAdsB1gHbAdoB1wHVAdkB1wHZAdsB2QHYAdwB2QHcAd0B2AHaAd4B2AHeAdwB2gHbAd8B2gHfAd4B2wHZAd0B2wHdAd8B3QHcAeAB3QHgAeEB3AHeAeIB3AHiAeAB3gHfAeMB3gHjAeIB3wHdAeEB3wHhAeMB4QHgAeQB4QHkAeUB4AHiAeYB4AHmAeQB4gHjAecB4gHnAeYB4wHhAeUB4wHlAecB5QHkAegB5QHoAekB5AHmAeoB5AHqAegB5gHnAesB5gHrAeoB5wHlAekB5wHpAesB6QHoAewB6QHsAe0B6AHqAe4B6AHuAewB6gHrAe8B6gHvAe4B6wHpAe0B6wHtAe8B7QHsAfAB7QHwAfEB7AHuAfIB7AHyAfAB7gHvAfMB7gHzAfIB7wHtAfEB7wHxAfMB8QHwAfQB8QH0AfUB8AHyAfYB8AH2AfQB8gHzAfcB8gH3AfYB8wHxAfUB8wH1AfcBwAHGAcQBwAHEAcEB9QH0AfYB9QH2AfcB+AH5AfoB+AH6AfsB+QH8Af0B+QH9AfoB/AH+Af8B/AH/Af0B/gEAAgEC/gEBAv8BAAICAgMCAAIDAgECAgIEAgUCAgIFAgMCBAIGAgcCBAIHAgUCBgIIAgkCBgIJAgcCCAIKAgsCCAILAgkCCgIMAg0CCgINAgsCDAIOAg8CDAIPAg0CDgIQAhECDgIRAg8CEAISAhMCEAITAhECEgIUAhUCEgIVAhMCFAIWAhcCFAIXAhUCFgL4AfsBFgL7ARcC+wH6ARgC+wEYAhkC+gH9ARoC+gEaAhgC/QH/ARsC/QEbAhoC/wEBAhwC/wEcAhsCAQIDAh0CAQIdAhwCAwIFAh4CAwIeAh0CBQIHAh8CBQIfAh4CBwIJAiACBwIgAh8CCQILAiECCQIhAiACCwINAiICCwIiAiECDQIPAiMCDQIjAiICDwIRAiQCDwIkAiMCEQITAiUCEQIlAiQCEwIVAiYCEwImAiUCFQIXAicCFQInAiYCFwL7ARkCFwIZAicCGQIYAigCGQIoAikCGAIaAioCGAIqAigCGgIbAisCGgIrAioCGwIcAiwCGwIsAisCHAIdAi0CHAItAiwCHQIeAi4CHQIuAi0CHgIfAi8CHgIvAi4CHwIgAjACHwIwAi8CIAIhAjECIAIxAjACIQIiAjICIQIyAjECIgIjAjMCIgIzAjICIwIkAjQCIwI0AjMCJAIlAjUCJAI1AjQCJQImAjYCJQI2AjUCJgInAjcCJgI3AjYCJwIZAikCJwIpAjcCKQIoAjgCKQI4AjkCKAIqAjoCKAI6AjgCKgIrAjsCKgI7AjoCKwIsAjwCKwI8AjsCLAItAj0CLAI9AjwCLQIuAj4CLQI+Aj0CLgIvAj8CLgI/Aj4CLwIwAkACLwJAAj8CMAIxAkECMAJBAkACMQIyAkICMQJCAkECMgIzAkMCMgJDAkICMwI0AkQCMwJEAkMCNAI1AkUCNAJFAkQCNQI2AkYCNQJGAkUCNgI3AkcCNgJHAkYCNwIpAjkCNwI5AkcCOQI4AkgCOQJIAkkCOAI6AkoCOAJKAkgCOgI7AksCOgJLAkoCOwI8AkwCOwJMAksCPAI9Ak0CPAJNAkwCPQI+Ak4CPQJOAk0CPgI/Ak8CPgJPAk4CPwJAAlACPwJQAk8CQAJBAlECQAJRAlACQQJCAlICQQJSAlECQgJDAlMCQgJTAlICQwJEAlQCQwJUAlMCRAJFAlUCRAJVAlQCRQJGAlYCRQJWAlUCRgJHAlcCRgJXAlYCRwI5AkkCRwJJAlcC+QH4ARYCFgIUAhICEgIQAg4CDgIMAgoCCgIIAgYCBgIEAgICAgIAAv4B/gH8AfkB+QEWAhICEgIOAgoCCgIGAgICAgL+AfkB+QESAgoCCgICAvkBVwJJAkgCSAJKAksCSwJMAk0CTQJOAk8CTwJQAlECUQJSAlMCUwJUAlUCVQJWAlcCVwJIAksCSwJNAk8CTwJRAlMCUwJVAlcCVwJLAk8CTwJTAlcCWAJZAloCWAJaAlsCWQJcAl0CWQJdAloCXAJeAl8CXAJfAl0CXgJgAmECXgJhAl8CYAJiAmMCYAJjAmECYgJkAmUCYgJlAmMCZAJmAmcCZAJnAmUCZgJoAmkCZgJpAmcCaAJqAmsCaAJrAmkCagJsAm0CagJtAmsCbAJuAm8CbAJvAm0CbgJwAnECbgJxAm8CcAJyAnMCcAJzAnECcgJ0AnUCcgJ1AnMCdAJ2AncCdAJ3AnUCdgJYAlsCdgJbAncCWwJaAngCWwJ4AnkCWgJdAnoCWgJ6AngCXQJfAnsCXQJ7AnoCXwJhAnwCXwJ8AnsCYQJjAn0CYQJ9AnwCYwJlAn4CYwJ+An0CZQJnAn8CZQJ/An4CZwJpAoACZwKAAn8CaQJrAoECaQKBAoACawJtAoICawKCAoECbQJvAoMCbQKDAoICbwJxAoQCbwKEAoMCcQJzAoUCcQKFAoQCcwJ1AoYCcwKGAoUCdQJ3AocCdQKHAoYCdwJbAnkCdwJ5AocCeQJ4AogCeQKIAokCeAJ6AooCeAKKAogCegJ7AosCegKLAooCewJ8AowCewKMAosCfAJ9Ao0CfAKNAowCfQJ+Ao4CfQKOAo0CfgJ/Ao8CfgKPAo4CfwKAApACfwKQAo8CgAKBApECgAKRApACgQKCApICgQKSApECggKDApMCggKTApICgwKEApQCgwKUApMChAKFApUChAKVApQChQKGApYChQKWApUChgKHApcChgKXApYChwJ5AokChwKJApcCiQKIApgCiQKYApkCiAKKApoCiAKaApgCigKLApsCigKbApoCiwKMApwCiwKcApsCjAKNAp0CjAKdApwCjQKOAp4CjQKeAp0CjgKPAp8CjgKfAp4CjwKQAqACjwKgAp8CkAKRAqECkAKhAqACkQKSAqICkQKiAqECkgKTAqMCkgKjAqICkwKUAqQCkwKkAqMClAKVAqUClAKlAqQClQKWAqYClQKmAqUClgKXAqcClgKnAqYClwKJApkClwKZAqcCmQKYAqgCmQKoAqkCmAKaAqoCmAKqAqgCmgKbAqsCmgKrAqoCmwKcAqwCmwKsAqsCnAKdAq0CnAKtAqwCnQKeAq4CnQKuAq0CngKfAq8CngKvAq4CnwKgArACnwKwAq8CoAKhArECoAKxArACoQKiArICoQKyArECogKjArMCogKzArICowKkArQCowK0ArMCpAKlArUCpAK1ArQCpQKmArYCpQK2ArUCpgKnArcCpgK3ArYCpwKZAqkCpwKpArcCWQJYAnYCdgJ0AnICcgJwAm4CbgJsAmoCagJoAmYCZgJkAmICYgJgAl4CXgJcAlkCWQJ2AnICcgJuAmoCagJmAmICYgJeAlkCWQJyAmoCagJiAlkCtwKpAqgCqAKqAqsCqwKsAq0CrQKuAq8CrwKwArECsQKyArMCswK0ArUCtQK2ArcCtwKoAqsCqwKtAq8CrwKxArMCswK1ArcCtwKrAq8CrwKzArcCuAK5AroCuAK6ArsCuQK8Ar0CuQK9AroCvAK+Ar8CvAK/Ar0CvgLAAsECvgLBAr8CwALCAsMCwALDAsECwgLEAsUCwgLFAsMCxALGAscCxALHAsUCxgLIAskCxgLJAscCyALKAssCyALLAskCygLMAs0CygLNAssCzALOAs8CzALPAs0CzgLQAtECzgLRAs8C0ALSAtMC0ALTAtEC0gLUAtUC0gLVAtMC1ALWAtcC1ALXAtUC1gK4ArsC1gK7AtcCuwK6AtgCuwLYAtkCugK9AtoCugLaAtgCvQK/AtsCvQLbAtoCvwLBAtwCvwLcAtsCwQLDAt0CwQLdAtwCwwLFAt4CwwLeAt0CxQLHAt8CxQLfAt4CxwLJAuACxwLgAt8CyQLLAuECyQLhAuACywLNAuICywLiAuECzQLPAuMCzQLjAuICzwLRAuQCzwLkAuMC0QLTAuUC0QLlAuQC0wLVAuYC0wLmAuUC1QLXAucC1QLnAuYC1wK7AtkC1wLZAucC2QLYAugC2QLoAukC2ALaAuoC2ALqAugC2gLbAusC2gLrAuoC2wLcAuwC2wLsAusC3ALdAu0C3ALtAuwC3QLeAu4C3QLuAu0C3gLfAu8C3gLvAu4C3wLgAvAC3wLwAu8C4ALhAvEC4ALxAvAC4QLiAvIC4QLyAvEC4gLjAvMC4gLzAvIC4wLkAvQC4wL0AvMC5ALlAvUC5AL1AvQC5QLmAvYC5QL2AvUC5gLnAvcC5gL3AvYC5wLZAukC5wLpAvcC6QLoAvgC6QL4AvkC6ALqAvoC6AL6AvgC6gLrAvsC6gL7AvoC6wLsAvwC6wL8AvsC7ALtAv0C7AL9AvwC7QLuAv4C7QL+Av0C7gLvAv8C7gL/Av4C7wLwAgAD7wIAA/8C8ALxAgED8AIBAwAD8QLyAgID8QICAwED8gLzAgMD8gIDAwID8wL0AgQD8wIEAwMD9AL1AgUD9AIFAwQD9QL2AgYD9QIGAwUD9gL3AgcD9gIHAwYD9wLpAvkC9wL5AgcD+QL4AggD+QIIAwkD+AL6AgoD+AIKAwgD+gL7AgsD+gILAwoD+wL8AgwD+wIMAwsD/AL9Ag0D/AINAwwD/QL+Ag4D/QIOAw0D/gL/Ag8D/gIPAw4D/wIAAxAD/wIQAw8DAAMBAxEDAAMRAxADAQMCAxIDAQMSAxEDAgMDAxMDAgMTAxIDAwMEAxQDAwMUAxMDBAMFAxUDBAMVAxQDBQMGAxYDBQMWAxUDBgMHAxcDBgMXAxYDBwP5AgkDBwMJAxcDuQK4AtYC1gLUAtIC0gLQAs4CzgLMAsoCygLIAsYCxgLEAsICwgLAAr4CvgK8ArkCuQLWAtIC0gLOAsoCygLGAsICwgK+ArkCuQLSAsoCygLCArkCFwMJAwgDCAMKAwsDCwMMAw0DDQMOAw8DDwMQAxEDEQMSAxMDEwMUAxUDFQMWAxcDFwMIAwsDCwMNAw8DDwMRAxMDEwMVAxcDFwMLAw8DDwMTAxcDGAMZAxoDGAMaAxsDGQMcAx0DGQMdAxoDHAMeAx8DHAMfAx0DHgMgAyEDHgMhAx8DIAMiAyMDIAMjAyEDIgMkAyUDIgMlAyMDJAMmAycDJAMnAyUDJgMoAykDJgMpAycDKAMqAysDKAMrAykDKgMsAy0DKgMtAysDLAMuAy8DLAMvAy0DLgMwAzEDLgMxAy8DMAMyAzMDMAMzAzEDMgM0AzUDMgM1AzMDNAM2AzcDNAM3AzUDNgMYAxsDNgMbAzcDGwMaAzgDGwM4AzkDGgMdAzoDGgM6AzgDHQMfAzsDHQM7AzoDHwMhAzwDHwM8AzsDIQMjAz0DIQM9AzwDIwMlAz4DIwM+Az0DJQMnAz8DJQM/Az4DJwMpA0ADJwNAAz8DKQMrA0EDKQNBA0ADKwMtA0IDKwNCA0EDLQMvA0MDLQNDA0IDLwMxA0QDLwNEA0MDMQMzA0UDMQNFA0QDMwM1A0YDMwNGA0UDNQM3A0cDNQNHA0YDNwMbAzkDNwM5A0cDOQM4A0gDOQNIA0kDOAM6A0oDOANKA0gDOgM7A0sDOgNLA0oDOwM8A0wDOwNMA0sDPAM9A00DPANNA0wDPQM+A04DPQNOA00DPgM/A08DPgNPA04DPwNAA1ADPwNQA08DQANBA1EDQANRA1ADQQNCA1IDQQNSA1EDQgNDA1MDQgNTA1IDQwNEA1QDQwNUA1MDRANFA1UDRANVA1QDRQNGA1YDRQNWA1UDRgNHA1cDRgNXA1YDRwM5A0kDRwNJA1cDSQNIA1gDSQNYA1kDSANKA1oDSANaA1gDSgNLA1sDSgNbA1oDSwNMA1wDSwNcA1sDTANNA10DTANdA1wDTQNOA14DTQNeA10DTgNPA18DTgNfA14DTwNQA2ADTwNgA18DUANRA2EDUANhA2ADUQNSA2IDUQNiA2EDUgNTA2MDUgNjA2IDUwNUA2QDUwNkA2MDVANVA2UDVANlA2QDVQNWA2YDVQNmA2UDVgNXA2cDVgNnA2YDVwNJA1kDVwNZA2cDWQNYA2gDWQNoA2kDWANaA2oDWANqA2gDWgNbA2sDWgNrA2oDWwNcA2wDWwNsA2sDXANdA20DXANtA2wDXQNeA24DXQNuA20DXgNfA28DXgNvA24DXwNgA3ADXwNwA28DYANhA3EDYANxA3ADYQNiA3IDYQNyA3EDYgNjA3MDYgNzA3IDYwNkA3QDYwN0A3MDZANlA3UDZAN1A3QDZQNmA3YDZQN2A3UDZgNnA3cDZgN3A3YDZwNZA2kDZwNpA3cDGQMYAzYDNgM0AzIDMgMwAy4DLgMsAyoDKgMoAyYDJgMkAyIDIgMgAx4DHgMcAxkDGQM2AzIDMgMuAyoDKgMmAyIDIgMeAxkDGQMyAyoDKgMiAxkDdwNpA2gDaANqA2sDawNsA20DbQNuA28DbwNwA3EDcQNyA3MDcwN0A3UDdQN2A3cDdwNoA2sDawNtA28DbwNxA3MDcwN1A3cDdwNrA28DbwNzA3cDeAN5A3oDeAN6A3sDeQN8A30DeQN9A3oDfAN+A38DfAN/A30DfgOAA4EDfgOBA38DgAOCA4MDgAODA4EDggOEA4UDggOFA4MDhAOGA4cDhAOHA4UDhgOIA4kDhgOJA4cDiAOKA4sDiAOLA4kDigOMA40DigONA4sDjAOOA48DjAOPA40DjgOQA5EDjgORA48DkAOSA5MDkAOTA5EDkgOUA5UDkgOVA5MDlAOWA5cDlAOXA5UDlgN4A3sDlgN7A5cDewN6A5gDewOYA5kDegN9A5oDegOaA5gDfQN/A5sDfQObA5oDfwOBA5wDfwOcA5sDgQODA50DgQOdA5wDgwOFA54DgwOeA50DhQOHA58DhQOfA54DhwOJA6ADhwOgA58DiQOLA6EDiQOhA6ADiwONA6IDiwOiA6EDjQOPA6MDjQOjA6IDjwORA6QDjwOkA6MDkQOTA6UDkQOlA6QDkwOVA6YDkwOmA6UDlQOXA6cDlQOnA6YDlwN7A5kDlwOZA6cDmQOYA6gDmQOoA6kDmAOaA6oDmAOqA6gDmgObA6sDmgOrA6oDmwOcA6wDmwOsA6sDnAOdA60DnAOtA6wDnQOeA64DnQOuA60DngOfA68DngOvA64DnwOgA7ADnwOwA68DoAOhA7EDoAOxA7ADoQOiA7IDoQOyA7EDogOjA7MDogOzA7IDowOkA7QDowO0A7MDpAOlA7UDpAO1A7QDpQOmA7YDpQO2A7UDpgOnA7cDpgO3A7YDpwOZA6kDpwOpA7cDqQOoA7gDqQO4A7kDqAOqA7oDqAO6A7gDqgOrA7sDqgO7A7oDqwOsA7wDqwO8A7sDrAOtA70DrAO9A7wDrQOuA74DrQO+A70DrgOvA78DrgO/A74DrwOwA8ADrwPAA78DsAOxA8EDsAPBA8ADsQOyA8IDsQPCA8EDsgOzA8MDsgPDA8IDswO0A8QDswPEA8MDtAO1A8UDtAPFA8QDtQO2A8YDtQPGA8UDtgO3A8cDtgPHA8YDtwOpA7kDtwO5A8cDuQO4A8gDuQPIA8kDuAO6A8oDuAPKA8gDugO7A8sDugPLA8oDuwO8A8wDuwPMA8sDvAO9A80DvAPNA8wDvQO+A84DvQPOA80DvgO/A88DvgPPA84DvwPAA9ADvwPQA88DwAPBA9EDwAPRA9ADwQPCA9IDwQPSA9EDwgPDA9MDwgPTA9IDwwPEA9QDwwPUA9MDxAPFA9UDxAPVA9QDxQPGA9YDxQPWA9UDxgPHA9cDxgPXA9YDxwO5A8kDxwPJA9cDeQN4A5YDlgOUA5IDkgOQA44DjgOMA4oDigOIA4YDhgOEA4IDggOAA34DfgN8A3kDeQOWA5IDkgOOA4oDigOGA4IDggN+A3kDeQOSA4oDigOCA3kD1wPJA8gDyAPKA8sDywPMA80DzQPOA88DzwPQA9ED0QPSA9MD0wPUA9UD1QPWA9cD1wPIA8sDywPNA88DzwPRA9MD0wPVA9cD1wPLA88DzwPTA9cD2APZA9oD2APaA9sD2QPcA90D2QPdA9oD3APeA98D3APfA90D3gPgA+ED3gPhA98D4APiA+MD4APjA+ED4gPkA+UD4gPlA+MD5APmA+cD5APnA+UD5gPoA+kD5gPpA+cD6APqA+sD6APrA+kD6gPsA+0D6gPtA+sD7APuA+8D7APvA+0D7gPwA/ED7gPxA+8D8APyA/MD8APzA/ED8gP0A/UD8gP1A/MD9AP2A/cD9AP3A/UD9gPYA9sD9gPbA/cD2wPaA/gD2wP4A/kD2gPdA/oD2gP6A/gD3QPfA/sD3QP7A/oD3wPhA/wD3wP8A/sD4QPjA/0D4QP9A/wD4wPlA/4D4wP+A/0D5QPnA/8D5QP/A/4D5wPpAwAE5wMABP8D6QPrAwEE6QMBBAAE6wPtAwIE6wMCBAEE7QPvAwME7QMDBAIE7wPxAwQE7wMEBAME8QPzAwUE8QMFBAQE8wP1AwYE8wMGBAUE9QP3AwcE9QMHBAYE9wPbA/kD9wP5AwcE+QP4AwgE+QMIBAkE+AP6AwoE+AMKBAgE+gP7AwsE+gMLBAoE+wP8AwwE+wMMBAsE/AP9Aw0E/AMNBAwE/QP+Aw4E/QMOBA0E/gP/Aw8E/gMPBA4E/wMABBAE/wMQBA8EAAQBBBEEAAQRBBAEAQQCBBIEAQQSBBEEAgQDBBMEAgQTBBIEAwQEBBQEAwQUBBMEBAQFBBUEBAQVBBQEBQQGBBYEBQQWBBUEBgQHBBcEBgQXBBYEBwT5AwkEBwQJBBcECQQIBBgECQQYBBkECAQKBBoECAQaBBgECgQLBBsECgQbBBoECwQMBBwECwQcBBsEDAQNBB0EDAQdBBwEDQQOBB4EDQQeBB0EDgQPBB8EDgQfBB4EDwQQBCAEDwQgBB8EEAQRBCEEEAQhBCAEEQQSBCIEEQQiBCEEEgQTBCMEEgQjBCIEEwQUBCQEEwQkBCMEFAQVBCUEFAQlBCQEFQQWBCYEFQQmBCUEFgQXBCcEFgQnBCYEFwQJBBkEFwQZBCcEGQQYBCgEGQQoBCkEGAQaBCoEGAQqBCgEGgQbBCsEGgQrBCoEGwQcBCwEGwQsBCsEHAQdBC0EHAQtBCwEHQQeBC4EHQQuBC0EHgQfBC8EHgQvBC4EHwQgBDAEHwQwBC8EIAQhBDEEIAQxBDAEIQQiBDIEIQQyBDEEIgQjBDMEIgQzBDIEIwQkBDQEIwQ0BDMEJAQlBDUEJAQ1BDQEJQQmBDYEJQQ2BDUEJgQnBDcEJgQ3BDYEJwQZBCkEJwQpBDcE2QPYA/YD9gP0A/ID8gPwA+4D7gPsA+oD6gPoA+YD5gPkA+ID4gPgA94D3gPcA9kD2QP2A/ID8gPuA+oD6gPmA+ID4gPeA9kD2QPyA+oD6gPiA9kDNwQpBCgEKAQqBCsEKwQsBC0ELQQuBC8ELwQwBDEEMQQyBDMEMwQ0BDUENQQ2BDcENwQoBCsEKwQtBC8ELwQxBDMEMwQ1BDcENwQrBC8ELwQzBDcEOAQ5BDoEOAQ6BDsEOQQ8BD0EOQQ9BDoEPAQ+BD8EPAQ/BD0EPgRABEEEPgRBBD8EQARCBEMEQARDBEEEQgREBEUEQgRFBEMERARGBEcERARHBEUERgRIBEkERgRJBEcESARKBEsESARLBEkESgRMBE0ESgRNBEsETAROBE8ETARPBE0ETgRQBFEETgRRBE8EUARSBFMEUARTBFEEUgRUBFUEUgRVBFMEVARWBFcEVARXBFUEVgQ4BDsEVgQ7BFcEOwQ6BFgEOwRYBFkEOgQ9BFoEOgRaBFgEPQQ/BFsEPQRbBFoEPwRBBFwEPwRcBFsEQQRDBF0EQQRdBFwEQwRFBF4EQwReBF0ERQRHBF8ERQRfBF4ERwRJBGAERwRgBF8ESQRLBGEESQRhBGAESwRNBGIESwRiBGEETQRPBGMETQRjBGIETwRRBGQETwRkBGMEUQRTBGUEUQRlBGQEUwRVBGYEUwRmBGUEVQRXBGcEVQRnBGYEVwQ7BFkEVwRZBGcEWQRYBGgEWQRoBGkEWARaBGoEWARqBGgEWgRbBGsEWgRrBGoEWwRcBGwEWwRsBGsEXARdBG0EXARtBGwEXQReBG4EXQRuBG0EXgRfBG8EXgRvBG4EXwRgBHAEXwRwBG8EYARhBHEEYARxBHAEYQRiBHIEYQRyBHEEYgRjBHMEYgRzBHIEYwRkBHQEYwR0BHMEZARlBHUEZAR1BHQEZQRmBHYEZQR2BHUEZgRnBHcEZgR3BHYEZwRZBGkEZwRpBHcEaQRoBHgEaQR4BHkEaARqBHoEaAR6BHgEagRrBHsEagR7BHoEawRsBHwEawR8BHsEbARtBH0EbAR9BHwEbQRuBH4EbQR+BH0EbgRvBH8EbgR/BH4EbwRwBIAEbwSABH8EcARxBIEEcASBBIAEcQRyBIIEcQSCBIEEcgRzBIMEcgSDBIIEcwR0BIQEcwSEBIMEdAR1BIUEdASFBIQEdQR2BIYEdQSGBIUEdgR3BIcEdgSHBIYEdwRpBHkEdwR5BIcEeQR4BIgEeQSIBIkEeAR6BIoEeASKBIgEegR7BIsEegSLBIoEewR8BIwEewSMBIsEfAR9BI0EfASNBIwEfQR+BI4EfQSOBI0EfgR/BI8EfgSPBI4EfwSABJAEfwSQBI8EgASBBJEEgASRBJAEgQSCBJIEgQSSBJEEggSDBJMEggSTBJIEgwSEBJQEgwSUBJMEhASFBJUEhASVBJQEhQSGBJYEhQSWBJUEhgSHBJcEhgSXBJYEhwR5BIkEhwSJBJcEOQQ4BFYEVgRUBFIEUgRQBE4ETgRMBEoESgRIBEYERgREBEIEQgRABD4EPgQ8BDkEOQRWBFIEUgROBEoESgRGBEIEQgQ+BDkEOQRSBEoESgRCBDkElwSJBIgEiASKBIsEiwSMBI0EjQSOBI8EjwSQBJEEkQSSBJMEkwSUBJUElQSWBJcElwSIBIsEiwSNBI8EjwSRBJMEkwSVBJcElwSLBI8EjwSTBJcEmASZBJoEmASaBJsEmQScBJ0EmQSdBJoEnASeBJ8EnASfBJ0EngSgBKEEngShBJ8EoASiBKMEoASjBKEEogSkBKUEogSlBKMEpASmBKcEpASnBKUEpgSoBKkEpgSpBKcEqASqBKsEqASrBKkEqgSsBK0EqgStBKsErASuBK8ErASvBK0ErgSwBLEErgSxBK8EsASyBLMEsASzBLEEsgS0BLUEsgS1BLMEtAS2BLcEtAS3BLUEtgSYBJsEtgSbBLcEmwSaBLgEmwS4BLkEmgSdBLoEmgS6BLgEnQSfBLsEnQS7BLoEnwShBLwEnwS8BLsEoQSjBL0EoQS9BLwEowSlBL4EowS+BL0EpQSnBL8EpQS/BL4EpwSpBMAEpwTABL8EqQSrBMEEqQTBBMAEqwStBMIEqwTCBMEErQSvBMMErQTDBMIErwSxBMQErwTEBMMEsQSzBMUEsQTFBMQEswS1BMYEswTGBMUEtQS3BMcEtQTHBMYEtwSbBLkEtwS5BMcEuQS4BMgEuQTIBMkEuAS6BMoEuATKBMgEugS7BMsEugTLBMoEuwS8BMwEuwTMBMsEvAS9BM0EvATNBMwEvQS+BM4EvQTOBM0EvgS/BM8EvgTPBM4EvwTABNAEvwTQBM8EwATBBNEEwATRBNAEwQTCBNIEwQTSBNEEwgTDBNMEwgTTBNIEwwTEBNQEwwTUBNMExATFBNUExATVBNQExQTGBNYExQTWBNUExgTHBNcExgTXBNYExwS5BMkExwTJBNcEyQTIBNgEyQTYBNkEyATKBNoEyATaBNgEygTLBNsEygTbBNoEywTMBNwEywTcBNsEzATNBN0EzATdBNwEzQTOBN4EzQTeBN0EzgTPBN8EzgTfBN4EzwTQBOAEzwTgBN8E0ATRBOEE0AThBOAE0QTSBOIE0QTiBOEE0gTTBOME0gTjBOIE0wTUBOQE0wTkBOME1ATVBOUE1ATlBOQE1QTWBOYE1QTmBOUE1gTXBOcE1gTnBOYE1wTJBNkE1wTZBOcE2QTYBOgE2QToBOkE2ATaBOoE2ATqBOgE2gTbBOsE2gTrBOoE2wTcBOwE2wTsBOsE3ATdBO0E3ATtBOwE3QTeBO4E3QTuBO0E3gTfBO8E3gTvBO4E3wTgBPAE3wTwBO8E4AThBPEE4ATxBPAE4QTiBPIE4QTyBPEE4gTjBPME4gTzBPIE4wTkBPQE4wT0BPME5ATlBPUE5AT1BPQE5QTmBPYE5QT2BPUE5gTnBPcE5gT3BPYE5wTZBOkE5wTpBPcEmQSYBLYEtgS0BLIEsgSwBK4ErgSsBKoEqgSoBKYEpgSkBKIEogSgBJ4EngScBJkEmQS2BLIEsgSuBKoEqgSmBKIEogSeBJkEmQSyBKoEqgSiBJkE9wTpBOgE6ATqBOsE6wTsBO0E7QTuBO8E7wTwBPEE8QTyBPME8wT0BPUE9QT2BPcE9wToBOsE6wTtBO8E7wTxBPME8wT1BPcE9wTrBO8E7wTzBPcE+AT5BPoE+AT6BPsE+QT8BP0E+QT9BPoE/AT+BP8E/AT/BP0E/gQABQEF/gQBBf8EAAUCBQMFAAUDBQEFAgUEBQUFAgUFBQMFBAUGBQcFBAUHBQUFBgUIBQkFBgUJBQcFCAUKBQsFCAULBQkFCgUMBQ0FCgUNBQsFDAUOBQ8FDAUPBQ0FDgUQBREFDgURBQ8FEAUSBRMFEAUTBREFEgUUBRUFEgUVBRMFFAUWBRcFFAUXBRUFFgX4BPsEFgX7BBcF+wT6BBgF+wQYBRkF+gT9BBoF+gQaBRgF/QT/BBsF/QQbBRoF/wQBBRwF/wQcBRsFAQUDBR0FAQUdBRwFAwUFBR4FAwUeBR0FBQUHBR8FBQUfBR4FBwUJBSAFBwUgBR8FCQULBSEFCQUhBSAFCwUNBSIFCwUiBSEFDQUPBSMFDQUjBSIFDwURBSQFDwUkBSMFEQUTBSUFEQUlBSQFEwUVBSYFEwUmBSUFFQUXBScFFQUnBSYFFwX7BBkFFwUZBScFGQUYBSgFGQUoBSkFGAUaBSoFGAUqBSgFGgUbBSsFGgUrBSoFGwUcBSwFGwUsBSsFHAUdBS0FHAUtBSwFHQUeBS4FHQUuBS0FHgUfBS8FHgUvBS4FHwUgBTAFHwUwBS8FIAUhBTEFIAUxBTAFIQUiBTIFIQUyBTEFIgUjBTMFIgUzBTIFIwUkBTQFIwU0BTMFJAUlBTUFJAU1BTQFJQUmBTYFJQU2BTUFJgUnBTcFJgU3BTYFJwUZBSkFJwUpBTcFKQUoBTgFKQU4BTkFKAUqBToFKAU6BTgFKgUrBTsFKgU7BToFKwUsBTwFKwU8BTsFLAUtBT0FLAU9BTwFLQUuBT4FLQU+BT0FLgUvBT8FLgU/BT4FLwUwBUAFLwVABT8FMAUxBUEFMAVBBUAFMQUyBUIFMQVCBUEFMgUzBUMFMgVDBUIFMwU0BUQFMwVEBUMFNAU1BUUFNAVFBUQFNQU2BUYFNQVGBUUFNgU3BUcFNgVHBUYFNwUpBTkFNwU5BUcFOQU4BUgFOQVIBUkFOAU6BUoFOAVKBUgFOgU7BUsFOgVLBUoFOwU8BUwFOwVMBUsFPAU9BU0FPAVNBUwFPQU+BU4FPQVOBU0FPgU/BU8FPgVPBU4FPwVABVAFPwVQBU8FQAVBBVEFQAVRBVAFQQVCBVIFQQVSBVEFQgVDBVMFQgVTBVIFQwVEBVQFQwVUBVMFRAVFBVUFRAVVBVQFRQVGBVYFRQVWBVUFRgVHBVcFRgVXBVYFRwU5BUkFRwVJBVcF+QT4BBYFFgUUBRIFEgUQBQ4FDgUMBQoFCgUIBQYFBgUEBQIFAgUABf4E/gT8BPkE+QQWBRIFEgUOBQoFCgUGBQIFAgX+BPkE+QQSBQoFCgUCBfkEVwVJBUgFSAVKBUsFSwVMBU0FTQVOBU8FTwVQBVEFUQVSBVMFUwVUBVUFVQVWBVcFVwVIBUsFSwVNBU8FTwVRBVMFUwVVBVcFVwVLBU8FTwVTBVcFWAVZBVoFWAVaBVsFWQVcBV0FWQVdBVoFXAVeBV8FXAVfBV0FXgVgBWEFXgVhBV8FYAViBWMFYAVjBWEFYgVkBWUFYgVlBWMFZAVmBWcFZAVnBWUFZgVoBWkFZgVpBWcFaAVqBWsFaAVrBWkFagVsBW0FagVtBWsFbAVuBW8FbAVvBW0FbgVwBXEFbgVxBW8FcAVyBXMFcAVzBXEFcgV0BXUFcgV1BXMFdAV2BXcFdAV3BXUFdgVYBVsFdgVbBXcFWwVaBXgFWwV4BXkFWgVdBXoFWgV6BXgFXQVfBXsFXQV7BXoFXwVhBXwFXwV8BXsFYQVjBX0FYQV9BXwFYwVlBX4FYwV+BX0FZQVnBX8FZQV/BX4FZwVpBYAFZwWABX8FaQVrBYEFaQWBBYAFawVtBYIFawWCBYEFbQVvBYMFbQWDBYIFbwVxBYQFbwWEBYMFcQVzBYUFcQWFBYQFcwV1BYYFcwWGBYUFdQV3BYcFdQWHBYYFdwVbBXkFdwV5BYcFeQV4BYgFeQWIBYkFeAV6BYoFeAWKBYgFegV7BYsFegWLBYoFewV8BYwFewWMBYsFfAV9BY0FfAWNBYwFfQV+BY4FfQWOBY0FfgV/BY8FfgWPBY4FfwWABZAFfwWQBY8FgAWBBZEFgAWRBZAFgQWCBZIFgQWSBZEFggWDBZMFggWTBZIFgwWEBZQFgwWUBZMFhAWFBZUFhAWVBZQFhQWGBZYFhQWWBZUFhgWHBZcFhgWXBZYFhwV5BYkFhwWJBZcFiQWIBZgFiQWYBZkFiAWKBZoFiAWaBZgFigWLBZsFigWbBZoFiwWMBZwFiwWcBZsFjAWNBZ0FjAWdBZwFjQWOBZ4FjQWeBZ0FjgWPBZ8FjgWfBZ4FjwWQBaAFjwWgBZ8FkAWRBaEFkAWhBaAFkQWSBaIFkQWiBaEFkgWTBaMFkgWjBaIFkwWUBaQFkwWkBaMFlAWVBaUFlAWlBaQFlQWWBaYFlQWmBaUFlgWXBacFlgWnBaYFlwWJBZkFlwWZBacFmQWYBagFmQWoBakFmAWaBaoFmAWqBagFmgWbBasFmgWrBaoFmwWcBawFmwWsBasFnAWdBa0FnAWtBawFnQWeBa4FnQWuBa0FngWfBa8FngWvBa4FnwWgBbAFnwWwBa8FoAWhBbEFoAWxBbAFoQWiBbIFoQWyBbEFogWjBbMFogWzBbIFowWkBbQFowW0BbMFpAWlBbUFpAW1BbQFpQWmBbYFpQW2BbUFpgWnBbcFpgW3BbYFpwWZBakFpwWpBbcFWQVYBXYFdgV0BXIFcgVwBW4FbgVsBWoFagVoBWYFZgVkBWIFYgVgBV4FXgVcBVkFWQV2BXIFcgVuBWoFagVmBWIFYgVeBVkFWQVyBWoFagViBVkFtwWpBagFqAWqBasFqwWsBa0FrQWuBa8FrwWwBbEFsQWyBbMFswW0BbUFtQW2BbcFtwWoBasFqwWtBa8FrwWxBbMFswW1BbcFtwWrBa8FrwWzBbcFuAW5BboFuAW6BbsFuwW6BbwFuwW8Bb0FvQW8Bb4FvQW+Bb8FvwW+BcAFvwXABcEFwQXABcIFwQXCBcMFwwXCBcQFwwXEBcUFxQXEBcYFxQXGBccFxwXGBcgFxwXIBckFyQXIBbkFyQW5BbgFuQXKBcsFuQXLBboFugXLBcwFugXMBbwFvAXMBc0FvAXNBb4FvgXNBc4FvgXOBcAFwAXOBc8FwAXPBcIFwgXPBdAFwgXQBcQFxAXQBdEFxAXRBcYFxgXRBdIFxgXSBcgFyAXSBcoFyAXKBbkFygXTBdQFygXUBcsFywXUBdUFywXVBcwFzAXVBdYFzAXWBc0FzQXWBdcFzQXXBc4FzgXXBdgFzgXYBc8FzwXYBdkFzwXZBdAF0AXZBdoF0AXaBdEF0QXaBdsF0QXbBdIF0gXbBdMF0gXTBcoF0wXcBd0F0wXdBdQF1AXdBd4F1AXeBdUF1QXeBd8F1QXfBdYF1gXfBeAF1gXgBdcF1wXgBeEF1wXhBdgF2AXhBeIF2AXiBdkF2QXiBeMF2QXjBdoF2gXjBeQF2gXkBdsF2wXkBdwF2wXcBdMFyQW4BbsFuwW9Bb8FvwXBBcMFwwXFBccFxwXJBbsFuwW/BcMFuwXDBccF3QXcBeQF5AXjBeIF4gXhBeAF4AXfBd4F3gXdBeQF5AXiBeAF5AXgBd4F5QXmBecF5QXnBegF6AXnBekF6AXpBeoF6gXpBesF6gXrBewF7AXrBe0F7AXtBe4F7gXtBe8F7gXvBfAF8AXvBfEF8AXxBfIF8gXxBfMF8gXzBfQF9AXzBfUF9AX1BfYF9gX1BeYF9gXmBeUF5gX3BfgF5gX4BecF5wX4BfkF5wX5BekF6QX5BfoF6QX6BesF6wX6BfsF6wX7Be0F7QX7BfwF7QX8Be8F7wX8Bf0F7wX9BfEF8QX9Bf4F8QX+BfMF8wX+Bf8F8wX/BfUF9QX/BfcF9QX3BeYF9wUABgEG9wUBBvgF+AUBBgIG+AUCBvkF+QUCBgMG+QUDBvoF+gUDBgQG+gUEBvsF+wUEBgUG+wUFBvwF/AUFBgYG/AUGBv0F/QUGBgcG/QUHBv4F/gUHBggG/gUIBv8F/wUIBgAG/wUABvcFAAYJBgoGAAYKBgEGAQYKBgsGAQYLBgIGAgYLBgwGAgYMBgMGAwYMBg0GAwYNBgQGBAYNBg4GBAYOBgUGBQYOBg8GBQYPBgYGBgYPBhAGBgYQBgcGBwYQBhEGBwYRBggGCAYRBgkGCAYJBgAG9gXlBegF6AXqBewF7AXuBfAF8AXyBfQF9AX2BegF6AXsBfAF6AXwBfQFCgYJBhEGEQYQBg8GDwYOBg0GDQYMBgsGCwYKBhEGEQYPBg0GEQYNBgsGEgYTBhQGEgYUBhUGFQYUBhYGFQYWBhcGFwYWBhgGFwYYBhkGGQYYBhoGGQYaBhsGGwYaBhwGGwYcBh0GHQYcBh4GHQYeBh8GHwYeBiAGHwYgBiEGIQYgBiIGIQYiBiMGIwYiBhMGIwYTBhIGEwYkBiUGEwYlBhQGFAYlBiYGFAYmBhYGFgYmBicGFgYnBhgGGAYnBigGGAYoBhoGGgYoBikGGgYpBhwGHAYpBioGHAYqBh4GHgYqBisGHgYrBiAGIAYrBiwGIAYsBiIGIgYsBiQGIgYkBhMGJAYtBi4GJAYuBiUGJQYuBi8GJQYvBiYGJgYvBjAGJgYwBicGJwYwBjEGJwYxBigGKAYxBjIGKAYyBikGKQYyBjMGKQYzBioGKgYzBjQGKgY0BisGKwY0BjUGKwY1BiwGLAY1Bi0GLAYtBiQGLQY2BjcGLQY3Bi4GLgY3BjgGLgY4Bi8GLwY4BjkGLwY5BjAGMAY5BjoGMAY6BjEGMQY6BjsGMQY7BjIGMgY7BjwGMgY8BjMGMwY8Bj0GMwY9BjQGNAY9Bj4GNAY+BjUGNQY+BjYGNQY2Bi0GIwYSBhUGFQYXBhkGGQYbBh0GHQYfBiEGIQYjBhUGFQYZBh0GFQYdBiEGNwY2Bj4GPgY9BjwGPAY7BjoGOgY5BjgGOAY3Bj4GPgY8BjoGPgY6BjgGPwZABkEGPwZBBkIGQgZBBkMGQgZDBkQGRAZDBkUGRAZFBkYGRgZFBkcGRgZHBkgGSAZHBkkGSAZJBkoGSgZJBksGSgZLBkwGTAZLBk0GTAZNBk4GTgZNBk8GTgZPBlAGUAZPBkAGUAZABj8GQAZRBlIGQAZSBkEGQQZSBlMGQQZTBkMGQwZTBlQGQwZUBkUGRQZUBlUGRQZVBkcGRwZVBlYGRwZWBkkGSQZWBlcGSQZXBksGSwZXBlgGSwZYBk0GTQZYBlkGTQZZBk8GTwZZBlEGTwZRBkAGUQZaBlsGUQZbBlIGUgZbBlwGUgZcBlMGUwZcBl0GUwZdBlQGVAZdBl4GVAZeBlUGVQZeBl8GVQZfBlYGVgZfBmAGVgZgBlcGVwZgBmEGVwZhBlgGWAZhBmIGWAZiBlkGWQZiBloGWQZaBlEGWgZjBmQGWgZkBlsGWwZkBmUGWwZlBlwGXAZlBmYGXAZmBl0GXQZmBmcGXQZnBl4GXgZnBmgGXgZoBl8GXwZoBmkGXwZpBmAGYAZpBmoGYAZqBmEGYQZqBmsGYQZrBmIGYgZrBmMGYgZjBloGUAY/BkIGQgZEBkYGRgZIBkoGSgZMBk4GTgZQBkIGQgZGBkoGQgZKBk4GZAZjBmsGawZqBmkGaQZoBmcGZwZmBmUGZQZkBmsGawZpBmcGawZnBmUGbAZtBm4GbAZuBm8GbwZuBnAGbwZwBnEGcQZwBnIGcQZyBnMGcwZyBnQGcwZ0BnUGdQZ0BnYGdQZ2BncGdwZ2BngGdwZ4BnkGeQZ4BnoGeQZ6BnsGewZ6BnwGewZ8Bn0GfQZ8Bm0GfQZtBmwGbQZ+Bn8GbQZ/Bm4GbgZ/BoAGbgaABnAGcAaABoEGcAaBBnIGcgaBBoIGcgaCBnQGdAaCBoMGdAaDBnYGdgaDBoQGdgaEBngGeAaEBoUGeAaFBnoGegaFBoYGegaGBnwGfAaGBn4GfAZ+Bm0GfgaHBogGfgaIBn8GfwaIBokGfwaJBoAGgAaJBooGgAaKBoEGgQaKBosGgQaLBoIGggaLBowGggaMBoMGgwaMBo0GgwaNBoQGhAaNBo4GhAaOBoUGhQaOBo8GhQaPBoYGhgaPBocGhgaHBn4GhwaQBpEGhwaRBogGiAaRBpIGiAaSBokGiQaSBpMGiQaTBooGigaTBpQGigaUBosGiwaUBpUGiwaVBowGjAaVBpYGjAaWBo0GjQaWBpcGjQaXBo4GjgaXBpgGjgaYBo8GjwaYBpAGjwaQBocGfQZsBm8GbwZxBnMGcwZ1BncGdwZ5BnsGewZ9Bm8GbwZzBncGbwZ3BnsGkQaQBpgGmAaXBpYGlgaVBpQGlAaTBpIGkgaRBpgGmAaWBpQGmAaUBpIGmQaaBpsGmQabBpwGnAabBp0GnAadBp4GngadBp8GngafBqAGoAafBqEGoAahBqIGogahBqMGogajBqQGpAajBqUGpAalBqYGpgalBqcGpganBqgGqAanBqkGqAapBqoGqgapBpoGqgaaBpkGmgarBqwGmgasBpsGmwasBq0GmwatBp0GnQatBq4GnQauBp8GnwauBq8GnwavBqEGoQavBrAGoQawBqMGowawBrEGowaxBqUGpQaxBrIGpQayBqcGpwayBrMGpwazBqkGqQazBqsGqQarBpoGqwa0BrUGqwa1BqwGrAa1BrYGrAa2Bq0GrQa2BrcGrQa3Bq4Grga3BrgGrga4Bq8Grwa4BrkGrwa5BrAGsAa5BroGsAa6BrEGsQa6BrsGsQa7BrIGsga7BrwGsga8BrMGswa8BrQGswa0BqsGtAa9Br4GtAa+BrUGtQa+Br8GtQa/BrYGtga/BsAGtgbABrcGtwbABsEGtwbBBrgGuAbBBsIGuAbCBrkGuQbCBsMGuQbDBroGugbDBsQGugbEBrsGuwbEBsUGuwbFBrwGvAbFBr0GvAa9BrQGqgaZBpwGnAaeBqAGoAaiBqQGpAamBqgGqAaqBpwGnAagBqQGnAakBqgGvga9BsUGxQbEBsMGwwbCBsEGwQbABr8Gvwa+BsUGxQbDBsEGxQbBBr8GxgbHBsgGxgbIBskGyQbIBsoGyQbKBssGywbKBswGywbMBs0GzQbMBs4GzQbOBs8GzwbOBtAGzwbQBtEG0QbQBtIG0QbSBtMG0wbSBtQG0wbUBtUG1QbUBtYG1QbWBtcG1wbWBscG1wbHBsYGxwbYBtkGxwbZBsgGyAbZBtoGyAbaBsoGygbaBtsGygbbBswGzAbbBtwGzAbcBs4GzgbcBt0GzgbdBtAG0AbdBt4G0AbeBtIG0gbeBt8G0gbfBtQG1AbfBuAG1AbgBtYG1gbgBtgG1gbYBscG2AbhBuIG2AbiBtkG2QbiBuMG2QbjBtoG2gbjBuQG2gbkBtsG2wbkBuUG2wblBtwG3AblBuYG3AbmBt0G3QbmBucG3QbnBt4G3gbnBugG3gboBt8G3wboBukG3wbpBuAG4AbpBuEG4AbhBtgG4QbqBusG4QbrBuIG4gbrBuwG4gbsBuMG4wbsBu0G4wbtBuQG5AbtBu4G5AbuBuUG5QbuBu8G5QbvBuYG5gbvBvAG5gbwBucG5wbwBvEG5wbxBugG6AbxBvIG6AbyBukG6QbyBuoG6QbqBuEG1wbGBskGyQbLBs0GzQbPBtEG0QbTBtUG1QbXBskGyQbNBtEGyQbRBtUG6wbqBvIG8gbxBvAG8AbvBu4G7gbtBuwG7AbrBvIG8gbwBu4G8gbuBuwG8wb0BvUG8wb1BvYG9gb1BvcG9gb3BvgG+Ab3BvkG+Ab5BvoG+gb5BvsG+gb7BvwG/Ab7Bv0G/Ab9Bv4G/gb9Bv8G/gb/BgAHAAf/BgEHAAcBBwIHAgcBBwMHAgcDBwQHBAcDB/QGBAf0BvMG9AYFBwYH9AYGB/UG9QYGBwcH9QYHB/cG9wYHBwgH9wYIB/kG+QYIBwkH+QYJB/sG+wYJBwoH+wYKB/0G/QYKBwsH/QYLB/8G/wYLBwwH/wYMBwEHAQcMBw0HAQcNBwMHAwcNBwUHAwcFB/QGBQcOBw8HBQcPBwYHBgcPBxAHBgcQBwcHBwcQBxEHBwcRBwgHCAcRBxIHCAcSBwkHCQcSBxMHCQcTBwoHCgcTBxQHCgcUBwsHCwcUBxUHCwcVBwwHDAcVBxYHDAcWBw0HDQcWBw4HDQcOBwUHDgcXBxgHDgcYBw8HDwcYBxkHDwcZBxAHEAcZBxoHEAcaBxEHEQcaBxsHEQcbBxIHEgcbBxwHEgccBxMHEwccBx0HEwcdBxQHFAcdBx4HFAceBxUHFQceBx8HFQcfBxYHFgcfBxcHFgcXBw4HBAfzBvYG9gb4BvoG+gb8Bv4G/gYABwIHAgcEB/YG9gb6Bv4G9gb+BgIHGAcXBx8HHwceBx0HHQccBxsHGwcaBxkHGQcYBx8HHwcdBxsHHwcbBxkH"],"field":[5945,[-0.2630001,0.0195,-0.31],[0.5260001,0.7384805,0.758],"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kB54VzdKxwFrpMFub+672zwYeFc3SscBd6gmdG/ukNYqEXhXN0rHAfWqAHpv7ubRKwl6WThKxwGrsBeAsej/f5hcFyAmV54Bcq/Nh7Hoh3hFXxYfJVeeAaq0poi86zZxNz8fKzNXngEFtheAvOv/f/Y1HyszV54B2ashj7Ho8HHOYhYfJVeeAaywyZC86xZlHUgeKzNXngEMprSVsegmbBxnFh8kV54BPKoUmLzrmlobUR8sNFeeAVieMZux6BxnJmwWICVXngGuoSyevOsbUZpaHyw0V54BHZVSn7HozmLwcRYgJVeeAXCXwqK86x1IFmUeKzNXngHUiuKhsehFX4d4FyEmV54BBYyapbzrNz82cR4rM1eeAQCAwaKx6Jhc/38XICZXngEAgJGmvOv2Nf9/HisyV54BK3XiobHou6CHeBYgJVeeAfpzmqW868nANnEeKjJXngHialKfsegynfBxFyAmV54Bj2jCorzr47cWZR4rMleeAadhMZux6OSYJmwXISdXngFRXiyevOvlrppaHioyV54B81m0lbHo2pMcZxcgJleeAcNVFJi862alG1EfLDRXngEmVCGPsegQjs5iFiAmV54BU0/JkLzr6podSB8sNFeeAY1QzYex6HmHRV8XICZXngFVS6aIvOvKjjc/Hy01V54BVE8XgLHoAYCYXBcgJleeAfpJF4C86wGA9jUgLTVXngGNUGB4seh5h7ugFyEnV54BVUuHd7zryo7JwB8sNFeeASZUDHGx6BCOMp0YIihXngFTT2VvvOvqmuO3Hyw0V54B81l6arHo2pPkmBgiKFeeAcNVGWi862al5a4fLDRXngGnYfxksejkmNqTGCIoV54BUV4BYrzr5a5mpR4rM1eeAeJq22Cx6DKdEI4XICZXngGPaGxdvOvjt+qaHyszV54BK3VLXrHou6B5hxcgJleeAfpzk1q868nAyo4fKzNXngEAgGxdseiYXAGAFyEmV54BAICcWbzr9jUBgB8rM1eeAdSKS16x6EVfeYcXICZXngEFjJNavOs3P8qOHyszV54BHZXbYLHozmIQjhYgJVeeAXCXbF286x1I6pofKzNXngFYnvxksegcZ9qTFyAmV54BrqEBYrzrG1FmpR8rM1eeAQymemqx6CZs5JgWHyVXngE8qhlovOuaWuWuHyszV54B2asMcbHo8HEynRYgJVeeAaywZW+86xZl47cfKzNXngFyr2B4seiHeLugFyAmV54BqrSHd7zrNnHJwB8rM1eeAQq3CYnJ7xVv4zUVHSJXngF0uBeAye//f+IpFR0iV54B3bKJkcnvgWGtQBUdIleeASOsKZnJ789VGUsVHSJXngEzo4efye8ZS89VFR0iV54BfphRpMnvrUCBYRUdIleeAZCMS6fJ7+M1FW8VHSJXngEAgE2oye/iKf9/FR0iV54BcHNLp8nvHcoVbxUdIleeAYFnUaTJ71O/gWEVHSJXngHMXIefye/ntM9VFR0iV54B3FMpmcnvMaoZSxUdIleeASJNiZHJ73+erUAVHSJXngH1SAmJye/rkOM1FR0iV54Bi0cXgMnvAYDiKRUdIleeAfVIJHfJ7+uQHcoVHSJXngEiTaRuye9/nlO/FR0iV54B3FMEZ8nvMarntBUdIleeAcxcpmDJ7+e0MaoVHSJXngGBZ9xbye9Tv3+eFR0iV54BcHPiWMnvHcrrkBUdIleeAQCA4FfJ7+IpAYAVHSJXngGQjOJYye/jNeuQFR0iV54BfpjcW8nvrUB/nhUdIleeATOjpmDJ7xlLMaoVHSJXngEjrARnye/PVee0FR0iV54B3bKkbsnvgWFTvxUdIleeAQq3JHfJ7xVvHcoVHSJXngGHwJSK8vvlaowjIC01V54BMMIXgPL7/3/sECAtNVeeAaK7i5Ty+6dadDIgLTVXngG/s3ud8vvDTME/IC01V54BRKnzpPL7wT/DTCAtNVeeAbeckKry+3Qyp1ogLTVXngG6jg2u8vuMI+VqIC01V54BAIA8r/L77BD/fyAtNVeeAUVxDa7y+3Tc5WogLTVXngFIY5Cq8vuMzadaIC01V54Bu1bzpPL7P8DDTCAtNVeeAUBMe53y+z2zwT8gLTVXngFdRIuU8vtZpXQyIC01V54BeD+UivL7G5WMIyAtNVeeAc89F4Dy+wGA7BAgLTVXngF4P5l18vsblXTcIC01V54BXUSia/L7WaWMzSAtNVeeAUBMsmLy+z2zP8AgLTVXngG7Vjtb8vs/wD2zIC01V54BSGOdVfL7jM1ZpSAtNVeeAUVxIFLy+3TcG5UgLTVXngEAgPFQ8vvsEAGAIC01V54Buo4gUvL7jCMblSAtNVeeAbecnVXy+3QyWaUgLTVXngFEqTtb8vvBPz2zIC01V54Bv7OyYvL7w0w/wCAtNVeeAaK7omvy+6dajM0gLTVXngGHwJl18vvlanTcIC01V54BlL9tilL/0Te9DBUdIleeATfBF4BS/80+AAAVHSJXngHBuj6UUv+ZMGcXFR0iV54B/LINnVL/9CipIBUdIleeAamoaKRS/6kg9CgVHSJXngFLnPCpUv9nF5kwFR0iV54Bg45grVL/vQzRNxUdIleeAQCAiq5S/wAAzT4VHSJXngF8cWCtUv9D89E3FR0iV54BtGPwqVL/meiZMBUdIleeAVZXaKRS/1ff9CgVHSJXngEDTQ2dUv8M16kgFR0iV54BPkU+lFL/Z89nFxUdIleeAWtAbYpS/y/IvQwVHSJXngHIPheAUv8zwQAAFR0iV54Ba0DAdVL/L8hD8xUdIleeAT5F72tS/2fPmegVHSJXngEDTSBjUv8M11ffFR0iV54BVlfFW1L/V98M1xUdIleeAbRjPVZS/5noZ88VHSJXngF8cc1SUv9D8y/IFR0iV54BAICjUVL/AAAzwRUdIleeAYOOzVJS/70ML8gVHSJXngFLnD1WUv9nF2fPFR0iV54BqajFW1L/qSAM1xUdIleeAfyyIGNS//QoV98VHSJXngHBuu9rUv+ZMJnoFR0iV54BlL/AdVL/0TdD8xUdIleeARe24oj//+7aivcfLDRXngF7txeA//+b1wAAIC01V54B/LE8kf//Ft8m8B8sNFeeAWCrupj//wDkrOkfLDRXngGXovye//+s6QDkHyw0V54BEpixo///JvAW3x8sNFeeAViMnqb//4r37tofLDRXngEAgJun//8AAJvXIC01V54Bp3Oepv//dgju2iAtNVeeAe1nsaP//9oPFt8gLTVXngFoXfye//9UFgDkIC01V54Bn1S6mP//ABys6SAtNVeeAQNOPJH//+ogJvAgLTVXngHoSeKI//8SJYr3IC01V54BhEgXgP//ZSgAACAtNVeeAehJS3f//xIldgggLTVXngEDTvFu///qINoPIC01V54Bn1RzZ///ABxUFiAtNVeeAWhdMWH//1QWABwgLTVXngHtZ3xc///aD+ogIC01V54Bp3OPWf//dggSJSAtNVeeAQCAklj//wAAZSggLTVXngFYjI9Z//+K9xIlIC01V54BEph8XP//JvDqICAtNVeeAZeiMWH//6zpABwgLTVXngFgq3Nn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Jhj+fwIAuohVSscBNe9AaiYYAgD+f6J3SkrHAXv3QGomGP7//n+qfU5KxwF794ppehYBwP9/uohVSscBNe+KaXoW/z//f7qIVUrHATXviml6FgBA/3+0hFJKxwF794ppehYAwP9/tYRTSscBe/fTZ8kVAoD+f7qIVUrHATXv02fJFf5//n+6iFVKxwE17xQpGS4BAAOAnnRISscBe/cUKRku//8DgKN3SkrHAXv3yinFLwAAAMCoe01KxwE178opxS8AAADAn3RJSscBe/eBK3cw/////6l8TUrHATXvgSt3MAEA//+leUtKxwE174ErdzD//wEApXlLSscBNe/TZ3cw/////6p8TkrHAczsgSvFLwDAAACJZD9KxwHM7NNnxS8AwAAAi2ZASscBzOvTZxkuA4D//3hXN0rHAczrgSsZLgOAAQB4VzdKxwE179NndzABAAEAqnxOSscBe/fTZ3cw//8BAKx+T0rHATXvimnFLwAAAECkeEtKxwF794ppxS8AAABAq31OSscBe/dAahku///9f6t9TkrHATXvQGoZLgEA/X+Sa0NKxwHj+oErGS79fwEAuohVSscB4/rTZxku/X///7qIVUrHAeP502fFLwBAAAC3hlRKxwHj+YErxS8AQAAAt4ZUSscBe/fTZ3cwAQD//6x+T0rHAXv3gSt3MAEAAQCpfE1KxwE17xQpJhj//wOAnnRISscBNe8UKRku/v8CgJ50SErHAczsyikZLgHAAMB5WDdKxwHM7MopJhgBwADAiGM+SscBzOzKKSYYAMABwIBeOkrHAczsyikZLv6/AMCAXTpKxwHM64ErGS4CgP7/eFc3SscBzOuBKyYYA4D//4ZiPUrHAczr02cmGAOAAQCMZkBKxwHM69NnGS4CgAIAeFc3SscBzOyKaRkuAMD/P39dOkrHAczsimkmGAHA/T+TbENKxwHM7IppJhgBwABAmnFGSscBzOyKaRkuAcAAQIBeO0rHATXvQGoZLv7//n+Sa0NKxwE170BqJhj///1/ondKSscB4/qBKyYY/X///7qIVUrHAeP6gSsZLv5//v+6iFVKxwHj+copGS4AQAHAuohVSscB4/nKKSYY/z8DwLqIVUrHAeP5yikmGP8/AMC1hVNKxwHj+copGS7/PwDAtYVTSscBe/cUKRkuAgACgKN3SkrHAXv3FCkmGAEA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HQAbAB0AHwAgACEAIgAgACIAIwAhACQAJQAhACUAIgAkACYAJwAkACcAJQAmACAAIwAmACMAJwAgACYAJAAgACQAIQAjACIAJQAjACUAJwAoACkAKgAoACoAKwApACwALQApAC0AKgAsAC4ALwAsAC8ALQAuACgAKwAuACsALwAoAC4ALAAoACwAKQArACoALQArAC0ALwAwADEAMgAwADIAMwAxADQANQAxADUAMgA0ADYANwA0ADcANQA2ADAAMwA2ADMANwAwADYANAAwADQAMQAzADIANQAzADUANwA4ADkAOgA4ADoAOwA5ADwAPQA5AD0AOgA8AD4APwA8AD8APQA+ADgAOwA+ADsAPwA4AD4APAA4ADwAOQA7ADoAPQA7AD0APwBAAEEAQgBAAEIAQwBBAEQARQBBAEUAQgBEAEYARwBEAEcARQBGAEAAQwBGAEMARwBAAEYARABAAEQAQQBDAEIARQBDAEUARwBIAEkASgBIAEoASwBJAEwATQBJAE0ASgBMAE4ATwBMAE8ATQBOAEgASwBOAEsATwBIAE4ATABIAEwASQBLAEoATQBLAE0ATwBQAFEAUgBQAFIAUwBRAFQAVQBRAFUAUgBUAFYAVwBUAFcAVQBWAFAAUwBWAFMAVwBQAFYAVABQAFQAUQBTAFIAVQBTAFUAVwBYAFkAWgBYAFoAWwBZAFwAXQBZAF0AWgBcAF4AXwBcAF8AXQBeAFgAWwBeAFsAXwBYAF4AXABYAFwAWQBbAFoAXQBbAF0AXwBgAGEAYgBgAGIAYwBhAGQAZQBhAGUAYgBkAGYAZwBkAGcAZQBmAGAAYwBmAGMAZwBgAGYAZABgAGQAYQBjAGIAZQBjAGUAZwBoAGkAagBoAGoAawBpAGwAbQBpAG0AagBsAG4AbwBsAG8AbQBuAGgAawBuAGsAbwBoAG4AbABoAGwAaQBrAGoAbQBrAG0AbwBwAHEAcgBwAHIAcwBxAHQAdQBxAHUAcgB0AHYAdwB0AHcAdQB2AHAAcwB2AHMAdwBwAHYAdABwAHQAcQBzAHIAdQBzAHUAdwB4AHkAegB4AHoAewB5AHwAfQB5AH0AegB8AH4AfwB8AH8AfQB+AHgAewB+AHsAfwB4AH4AfAB4AHwAeQB7AHoAfQB7AH0AfwCAAIEAggCAAIIAgwCBAIQAhQCBAIUAggCEAIYAhwCEAIcAhQCGAIAAgwCGAIMAhwCAAIYAhACAAIQAgQCDAIIAhQCDAIUAhwCIAIkAigCIAIoAiwCMAI0AjgCMAI4AjwCQAIsAkQCQAJEAkgCTAJQAlQCTAJUAlgCXAJgAmQCXAJkAmgCbAJYAnACbAJwAnQCeAJ8AoACeAKAAoQCiAKMApACiAKQAnwClAKYApwClAKcAqACpAKoAqwCpAKsArACtAK4ArwCtAK8AsACxAKwAsgCxALIAswC0ALUAtgC0ALYAtwC4ALkAugC4ALoAuwC8ALcAvQC8AL0AvgC/AMAAwQC/AMEAwgDDAMQAxQDDAMUAwADGAMcAyADGAMgAyQDKAMsAzADKAMwAzQDOAM8A0ADOANAA0QDSAM0A0wDSANMA1ADVANYA1wDVANcA2ADZANoA2wDZANsA3ADdANgA3gDdAN4A3wDgAOEA4gDgAOIA4wDkAOUA5gDkAOYA5wDoAOkA6gDoAOoA6wDsAO0A7gDsAO4A7wDwAPEA8gDwAPIA8wD0APUA9gD0APYA9wD4APkA+gD4APoA+wD8AP0A/gD8AP4A/wAAAQEBAgEAAQIBAwG7AMIABAG7AAQBBQEGAQcB0QAGAdEACAEJAQoBCwEJAQsBDAENAQ4B3AANAdwA1AAPARABEQEPAREBEgETARQBFQETARUBFgHJABcBGAHJABgBGQEaARsBHAEaARwBHQEeAR8BIAEeASABIQEiASMBJAEiASQBJQEmAScBKAEmASgBKQEqASsBLAEqASwBLQEuAS8BMAEuATABMQEyATMBNAEyATQBNQE2ATcBOAE2ATgBOQE6ATsBPAE6ATwBPQE+AT8BQAE+AUABQQFCAUMBRAFCAUQBRQFGAUcBSAFGAUgBSQFKAUsBTAFKAUwBTQFOAU8BUAFOAVABUQFSAVMBVAFSAVQBVQFTAVYBVwFTAVcBVAFWAVgBWQFWAVkBVwFYAVoBWwFYAVsBWQFaAVwBXQFaAV0BWwFcAV4BXwFcAV8BXQFeAWABYQFeAWEBXwFgAWIBYwFgAWMBYQFiAWQBZQFiAWUBYwFkAWYBZwFkAWcBZQFmAWgBaQFmAWkBZwFoAWoBawFoAWsBaQFqAWwBbQFqAW0BawFsAW4BbwFsAW8BbQFuAXABcQFuAXEBbwFwAXIBcwFwAXMBcQFyAXQBdQFyAXUBcwF0AXYBdwF0AXcBdQF2AXgBeQF2AXkBdwF4AXoBewF4AXsBeQF6AXwBfQF6AX0BewF8AX4BfwF8AX8BfQF+AYABgQF+AYEBfwGAAYIBgwGAAYMBgQGCAYQBhQGCAYUBgwGEAYYBhwGEAYcBhQGGAYgBiQGGAYkBhwGIAVIBVQGIAVUBiQFVAVQBigFVAYoBiwFUAVcBjAFUAYwBigFXAVkBjQFXAY0BjAFZAVsBjgFZAY4BjQFbAV0BjwFbAY8BjgFdAV8BkAFdAZABjwFfAWEBkQFfAZEBkAFhAWMBkgFhAZIBkQFjAWUBkwFjAZMBkgFlAWcBlAFlAZQBkwFnAWkBlQFnAZUBlAFpAWsBlgFpAZYBlQFrAW0BlwFrAZcBlgFtAW8BmAFtAZgBlwFvAXEBmQFvAZkBmAFxAXMBmgFxAZoBmQFzAXUBmwFzAZsBmgF1AXcBnAF1AZwBmwF3AXkBnQF3AZ0BnAF5AXsBngF5AZ4BnQF7AX0BnwF7AZ8BngF9AX8BoAF9AaABnwF/AYEBoQF/AaEBoAGBAYMBogGBAaIBoQGDAYUBowGDAaMBogGFAYcBpAGFAaQBowGHAYkBpQGHAaUBpAGJAVUBiwGJAYsBpQGLAYoBpgGLAaYBpwGKAYwBqAGKAagBpgGMAY0BqQGMAakBqAGNAY4BqgGNAaoBqQGOAY8BqwGOAasBqgGPAZABrAGPAawBqwGQAZEBrQGQAa0BrAGRAZIBrgGRAa4BrQGSAZMBrwGSAa8BrgGTAZQBsAGTAbABrwGUAZUBsQGUAbEBsAGVAZYBsgGVAbIBsQGWAZcBswGWAbMBsgGXAZgBtAGXAbQBswGYAZkBtQGYAbUBtAGZAZoBtgGZAbYBtQGaAZsBtwGaAbcBtgGbAZwBuAGbAbgBtwGcAZ0BuQGcAbkBuAGdAZ4BugGdAboBuQGeAZ8BuwGeAbsBugGfAaABvAGfAbwBuwGgAaEBvQGgAb0BvAGhAaIBvgGhAb4BvQGiAaMBvwGiAb8BvgGjAaQBwAGjAcABvwGkAaUBwQGkAcEBwAGlAYsBpwGlAacBwQFTAVIBiAGIAYYBhAGEAYIBgAGAAX4BfAF8AXoBeAF4AXYBdAF0AXIBcAFwAW4BbAFsAWoBaAFoAWYBZAFkAWIBYAFgAV4BXAFcAVoBWAFYAVYBUwFTAYgBhAGEAYABfAF8AXgBdAF0AXABbAFsAWgBZAFkAWABXAFcAVgBUwFTAYQBfAF8AXQBbAFsAWQBXAFcAVMBfAF8AWwBXAHBAacBpgGmAagBqQGpAaoBqwGrAawBrQGtAa4BrwGvAbABsQGxAbIBswGzAbQBtQG1AbYBtwG3AbgBuQG5AboBuwG7AbwBvQG9Ab4BvwG/AcABwQHBAaYBqQGpAasBrQGtAa8BsQGxAbMBtQG1AbcBuQG5AbsBvQG9Ab8BwQHBAakBrQGtAbEBtQG1AbkBvQG9AcEBrQGtAbUBvQHCAcMBxAHCAcQBxQHGAccByAHGAcgByQHKAcsBzAHKAcwBzQHOAc8B0AHOAdAB0QHSAdMB1AHSAdQB1QHWAdcB2AHWAdgB2QHaAdsB3AHaAdwB3QHeAd8B4AHeAeAB4QHiAeMB5AHiAeQB5QHmAecB6AHmAegB6QHqAesB7AHqAewB7QHuAe8B8AHuAfAB8QHyAfMB9AHyAfQB9QH2AfcB+AH2AfgB+QH6AfsB/AH6AfwB/QH+Af8BAAL+AQACAQICAgMCBAICAgQCBQIGAgcCCAIGAggCCQIKAgsCDAIKAgwCDQIOAg8CEAIOAhACEQISAhMCFAISAhQCFQIWAhcCGAIWAhgCGQIaAhsCHAIaAhwCHQIeAh8CIAIeAiACIQIiAiMCJAIiAiQCJQImAicCKAImAigCKQIqAisCLAIqAiwCLQIuAi8CMAIuAjACMQIyAjMCNAIyAjQCNQI2AjcCOAI2AjgCOQI6AjsCPAI6AjwCPQI+Aj8CQAI+AkACQQJCAkMCRAJCAkQCRQJGAkcCSAJGAkgCSQJKAksCTAJKAkwCTQJOAk8CUAJOAlACUQJSAlMCVAJSAlQCVQJWAlcCWAJWAlgCWQJaAlsCXAJaAlwCXQJeAl8CYAJeAmACYQJiAmMCZAJiAmQCZQJmAmcCaAJmAmgCaQJqAmsCbAJqAmwCbQJuAm8CcAJuAnACcQJyAnMCdAJyAnQCdQJ2AncCeAJ2AngCeQJ6AnsCfAJ6AnwCfQJ+An8CgAJ+AoACgQKCAoMChAKCAoQChQKGAocCiAKGAogCiQKKAosCjAKKAowCjQKOAo8CkAKOApACkQKSApMClAKSApQClQKWApcCmAKWApgCmQKaApsCnAKaApwCnQKeAp8CoAKeAqACoQKiAqMCpAKiAqQCpQKmAqcCqAKmAqgCqQKqAqsCrAKqAqwCrQKuAq8CsAKuArACsQKyArMCtAKyArQCtQK2ArcCuAK2ArgCuQK6ArsCvAK6ArwCvQK+Ar8CwAK+AsACwQLCAsMCxALCAsQCxQLGAscCyALGAsgCyQLKAssCzALKAswCzQLOAs8C0ALOAtAC0QLSAtMC1ALSAtQC1QLWAtcC2ALWAtgC2QLaAtsC3ALaAtwC3QLeAt8C4ALeAuAC4QLiAuMC5ALiAuQC5QLmAucC6ALmAugC6QLqAusC7ALqAuwC7QLuAu8C8ALuAvAC8QLyAvMC9ALyAvQC9QL2AvcC+AL2AvgC+QL6AvsC/AL6AvwC/QL+Av8CAAP+AgADAQMCAwMDBAMCAwQDBQMGAwcDCAMGAwgDCQMKAwsDDAMKAwwDDQMOAw8DEAMOAxADEQMSAxMDFAMSAxQDFQMWAxcDGAMWAxgDGQMaAxsDHAMaAxwDHQMeAx8DIAMeAyADIQMiAyMDJAMiAyQDJQMmAycDKAMmAygDKQMqAysDLAMqAywDLQMuAy8DMAMuAzADMQMyAzMDNAMyAzQDNQM2AzcDOAM2AzgDOQM6AzsDPAM6AzwDPQM+Az8DQAM+A0ADQQNCA0MDRANCA0QDRQNGA0cDSANGA0gDSQNKA0sDTANKA0wDTQNOA08DUANOA1ADUQNSA1MDVANSA1QDVQNWA1cDWANWA1gDWQNaA1sDXANaA1wDXQNeA18DYANeA2ADYQNiA2MDZANiA2QDZQNmA2cDaANmA2gDaQNqA2sDbANqA2wDbQNuA28DcANuA3ADcQNyA3MDdANyA3QDbwN1A3YDdwN1A3cDeAN5A3oDewN5A3sDfAN9A3gDfgN9A34DfwOAA4EDggOAA4IDgwOEA4UDhgOEA4YDhwOIA4kDigOIA4oDiwOMA40DjgOMA44DjwOQA5EDkgOQA5IDkwOUA5UDlgOUA5YDkQOXA5gDmQOXA5kDmgObA5wDnQObA50DngOfA5oDoAOfA6ADoQOiA6MDpAOiA6QDpQOmA6cDqAOmA6gDowOpA6oDqwOpA6sDrAOtA64DrwOtA68DsAOxA7IDswOxA7MDtAO1A7YDtwO1A7cDsgO4A7kDugO4A7oDuwO8A70DvgO8A74DvwPAA7sDwQPAA8EDwgPDA8QDxQPDA8UDxgPHA8gDyQPHA8kDygPLA8wDzQPLA80DzgPPA9AD0QPPA9ED0gPTA9QD1QPTA9UD1gPXA9gD2QPXA9kD2gPbA9wD3QPbA90D3gPfA+AD4QPfA+ED4gPjA+QD5QPjA+UD5gOeA6UD5wOeA+cD6APpA+oDtAPpA7QDoQPrA+wD7QPrA+0D7gPvA/ADvwPvA78D8QPyA/MD9APyA/QD9QP2A/cD+AP2A/gD+QOsA8ID+gOsA/oD+wP8A/0D/gP8A/4D/wNzAwAEAQRzAwEEAgSAAwMEtgOAA7YDhwMEBAUEBgQEBAYEBwQIBAkECgQIBAoECwQMBA0EDgQMBA4EDwQQBBEEEgQQBBIEEwSVAxQEFQSVAxUEFgQXBBgEGQQXBBkEGgQbBBwEHQQbBB0EHgQfBCAEIQQfBCEEIgQjBCQEJQQjBCUEJgQnBCgEKQQnBCkEKgQrBCwELQQrBC0ELgQvBDAEMQQvBDEEMgQzBDQENQQzBDUENgQ3BDIEOAQ3BDgEOQQ6BDsEPAQ6BDwEPQQ+BD8EQAQ+BEAEQQRCBD0EQwRCBEMERARFBEYERwRFBEcESARJBEoESwRJBEsERgRMBE0ETgRMBE4ETwRQBFEEUgRQBFIEUwRUBFUEVgRUBFYEVwRYBFMEWQRYBFkEWgRbBFwEXQRbBF0EXgRfBGAEYQRfBGEEYgRjBF4EZARjBGQEZQRmBGcEaARmBGgEaQRqBGsEbARqBGwEZwRtBG4EbwRtBG8EcARxBHIEcwRxBHMEdAR1BHYEdwR1BHcEeAR5BHQEegR5BHoEewR8BH0EfgR8BH4EfwSABIEEggSABIIEgwSEBH8EhQSEBIUEhgSHBIgEiQSHBIkEigSLBIwEjQSLBI0EjgSPBJAEkQSPBJEEkgSTBJQElQSTBJUElgSXBJgEmQSXBJkEmgSbBJwEnQSbBJ0EngSfBKAEoQSfBKEEogSjBKQEpQSjBKUEpgSnBKgEqQSnBKkEqgRiBGkEqwRiBKsErAStBK4EeAStBHgEZQSvBLAEsQSvBLEEsgSzBLQEgwSzBIMEewS1BLYEtwS1BLcEuAS5BLoEuwS5BLsEvARwBIYEvQRwBL0EvgQ3BL8EwAQ3BMAEwQTCBMMExATCBMQExQTGBMcEyATGBMgEyQTKBMsEeQTKBHkEzATNBM4EzwTNBM8E0ATRBNIEZgTRBGYE0wRYBNQE1QRYBNUE1gTXBNgE2QTXBNkE2gTbBNwE3QTbBN0E3gTfBOAE4QTfBOEE4gTjBOQE5QTjBOUE5gTnBOgE6QTnBOkE6gTrBOwE7QTrBO0E7gTvBPAE8QTvBPEE8gTzBPQE9QTzBPUE9gT2BPUE9wT2BPcE+AT4BPcE+QT4BPkE+gT6BPkE+wT6BPsE/AT8BPsE/QT8BP0E/gT+BP0E9AT+BPQE8wT0BP8EAAX0BAAF9QT1BAAFAQX1BAEF9wT3BAEFAgX3BAIF+QT5BAIFAwX5BAMF+wT7BAMFBAX7BAQF/QT9BAQF/wT9BP8E9AT/BAUFBgX/BAYFAAUABQYFBwUABQcFAQUBBQcFCAUBBQgFAgUCBQgFCQUCBQkFAwUDBQkFCgUDBQoFBAUEBQoFBQUEBQUF/wQFBQsFDAUFBQwFBgUGBQwFDQUGBQ0FBwUHBQ0FDgUHBQ4FCAUIBQ4FDwUIBQ8FCQUJBQ8FEAUJBRAFCgUKBRAFCwUKBQsFBQULBREFEgULBRIFDAUMBRIFEwUMBRMFDQUNBRMFFAUNBRQFDgUOBRQFFQUOBRUFDwUPBRUFFgUPBRYFEAUQBRYFEQUQBREFCwURBRcFGAURBRgFEgUSBRgFGQUSBRkFEwUTBRkFGgUTBRoFFAUUBRoFGwUUBRsFFQUVBRsFHAUVBRwFFgUWBRwFFwUWBRcFEQUXBR0FHgUXBR4FGAUYBR4FHwUYBR8FGQUZBR8FIAUZBSAFGgUaBSAFIQUaBSEFGwUbBSEFIgUbBSIFHAUcBSIFHQUcBR0FFwUdBSMFJAUdBSQFHgUeBSQFJQUeBSUFHwUfBSUFJgUfBSYFIAUgBSYFJwUgBScFIQUhBScFKAUhBSgFIgUiBSgFIwUiBSMFHQUjBSkFKgUjBSoFJAUkBSoFKwUkBSsFJQUlBSsFLAUlBSwFJgUmBSwFLQUmBS0FJwUnBS0FLgUnBS4FKAUoBS4FKQUoBSkFIwUpBS8FMAUpBTAFKgUqBTAFMQUqBTEFKwUrBTEFMgUrBTIFLAUsBTIFMwUsBTMFLQUtBTMFNAUtBTQFLgUuBTQFLwUuBS8FKQUvBTUFNgUvBTYFMAUwBTYFNwUwBTcFMQUxBTcFOAUxBTgFMgUyBTgFOQUyBTkFMwUzBTkFOgUzBToFNAU0BToFNQU0BTUFLwU1BTsFPAU1BTwFNgU2BTwFPQU2BT0FNwU3BT0FPgU3BT4FOAU4BT4FPwU4BT8FOQU5BT8FQAU5BUAFOgU6BUAFOwU6BTsFNQU7BUEFQgU7BUIFPAU8BUIFQwU8BUMFPQU9BUMFRAU9BUQFPgU+BUQFRQU+BUUFPwU/BUUFRgU/BUYFQAVABUYFQQVABUEFOwVBBUcFSAVBBUgFQgVCBUgFSQVCBUkFQwVDBUkFSgVDBUoFRAVEBUoFSwVEBUsFRQVFBUsFTAVFBUwFRgVGBUwFRwVGBUcFQQVHBU0FTgVHBU4FSAVIBU4FTwVIBU8FSQVJBU8FUAVJBVAFSgVKBVAFUQVKBVEFSwVLBVEFUgVLBVIFTAVMBVIFTQVMBU0FRwVNBVMFVAVNBVQFTgVOBVQFVQVOBVUFTwVPBVUFVgVPBVYFUAVQBVYFVwVQBVcFUQVRBVcFWAVRBVgFUgVSBVgFUwVSBVMFTQVTBVkFWgVTBVoFVAVUBVoFWwVUBVsFVQVVBVsFXAVVBVwFVgVWBVwFXQVWBV0FVwVXBV0FXgVXBV4FWAVYBV4FWQVYBVkFUwVZBV8FYAVZBWAFWgVaBWAFYQVaBWEFWwVbBWEFYgVbBWIFXAVcBWIFYwVcBWMFXQVdBWMFZAVdBWQFXgVeBWQFXwVeBV8FWQVfBWUFZgVfBWYFYAVgBWYFZwVgBWcFYQVhBWcFaAVhBWgFYgViBWgFaQViBWkFYwVjBWkFagVjBWoFZAVkBWoFZQVkBWUFXwVlBWsFbAVlBWwFZgVmBWwFbQVmBW0FZwVnBW0FbgVnBW4FaAVoBW4FbwVoBW8FaQVpBW8FcAVpBXAFagVqBXAFawVqBWsFZQVrBXEFcgVrBXIFbAVsBXIFcwVsBXMFbQVtBXMFdAVtBXQFbgVuBXQFdQVuBXUFbwVvBXUFdgVvBXYFcAVwBXYFcQVwBXEFawVxBXcFeAVxBXgFcgVyBXgFeQVyBXkFcwVzBXkFegVzBXoFdAV0BXoFewV0BXsFdQV1BXsFfAV1BXwFdgV2BXwFdwV2BXcFcQV3BX0FfgV3BX4FeAV4BX4FfwV4BX8FeQV5BX8FgAV5BYAFegV6BYAFgQV6BYEFewV7BYEFggV7BYIFfAV8BYIFfQV8BX0FdwV9BYMFhAV9BYQFfgV+BYQFhQV+BYUFfwV/BYUFhgV/BYYFgAWABYYFhwWABYcFgQWBBYcFiAWBBYgFggWCBYgFgwWCBYMFfQWDBYkFigWDBYoFhAWEBYoFiwWEBYsFhQWFBYsFjAWFBYwFhgWGBYwFjQWGBY0FhwWHBY0FjgWHBY4FiAWIBY4FiQWIBYkFgwWJBY8FkAWJBZAFigWKBZAFkQWKBZEFiwWLBZEFkgWLBZIFjAWMBZIFkwWMBZMFjQWNBZMFlAWNBZQFjgWOBZQFjwWOBY8FiQWPBZUFlgWPBZYFkAWQBZYFlwWQBZcFkQWRBZcFmAWRBZgFkgWSBZgFmQWSBZkFkwWTBZkFmgWTBZoFlAWUBZoFlQWUBZUFjwWVBZsFnAWVBZwFlgWWBZwFnQWWBZ0FlwWXBZ0FngWXBZ4FmAWYBZ4FnwWYBZ8FmQWZBZ8FoAWZBaAFmgWaBaAFmwWaBZsFlQWbBaEFogWbBaIFnAWcBaIFowWcBaMFnQWdBaMFpAWdBaQFngWeBaQFpQWeBaUFnwWfBaUFpgWfBaYFoAWgBaYFoQWgBaEFmwWhBacFqAWhBagFogWiBagFqQWiBakFowWjBakFqgWjBaoFpAWkBaoFqwWkBasFpQWlBasFrAWlBawFpgWmBawFpwWmBacFoQWnBa0FrgWnBa4FqAWoBa4FrwWoBa8FqQWpBa8FsAWpBbAFqgWqBbAFsQWqBbEFqwWrBbEFsgWrBbIFrAWsBbIFrQWsBa0FpwWtBfME9gStBfYErgWuBfYE+ASuBfgErwWvBfgE+gSvBfoEsAWwBfoE/ASwBfwEsQWxBfwE/gSxBf4EsgWyBf4E8wSyBfMErQWzBbQFtQWzBbUFtgW3BbgFuQW3BbkFugW7BbwFvQW7Bb0FvgW/BcAFwQW/BcEFwgXDBcQFxQXDBcUFxgXHBcgFyQXHBckFygXLBcwFzQXLBc0FzgXPBdAF0QXPBdEF0gXTBdQF1QXTBdUF1gXXBdgF2QXXBdkF2gXbBdwF3QXbBd0F3gXfBeAF4QXfBeEF4gXjBeQF5QXjBeUF5gXnBegF6QXnBekF6gXrBewF7QXrBe0F7gXvBfAF8QXvBfEF8gXzBfQF9QXzBfUF9gX3BfgF+QX3BfkF+gX7BfwF/QX7Bf0F/gX/BQAGAQb/BQEGAgYDBgQGBQYDBgUGBgYHBggGCQYHBgkGCgYLBgwGDQYLBg0GDgYPBhAGEQYPBhEGEgYTBhQGFQYTBhUGFgYXBhgGGQYXBhkGGgYbBhwGHQYbBh0GHgYfBiAGIQYfBiEGIgYjBiQGJQYjBiUGJgYnBigGKQYnBikGKgYrBiwGLQYrBi0GLgYvBjAGMQYvBjEGMgYzBjQGNQYzBjUGNgY3BjgGOQY3BjkGOgY7BjwGPQY7Bj0GPgY/BkAGQQY/BkEGQgZDBkQGRQZDBkUGRgZHBkgGSQZHBkkGSgZLBkwGTQZLBk0GTgZPBlAGUQZPBlEGUgZTBlQGVQZTBlUGVgZXBlgGWQZXBlkGWgZbBlwGXQZbBl0GXgZfBmAGYQZfBmEGYgZjBmQGZQZjBmUGZgZnBmgGaQZnBmkGagZrBmwGbQZrBm0GbgZvBnAGcQZvBnEGcgZzBnQGdQZzBnUGdgZ3BngGeQZ3BnkGegZ7BnwGfQZ7Bn0GfgZ/BoAGgQZ/BoEGggaDBoQGhQaDBoUGhgaHBogGiQaHBokGigaLBowGjQaLBo0GjgaPBpAGkQaPBpEGkgaTBpQGlQaTBpUGlgaXBpgGmQaXBpkGmgabBpwGnQabBp0GngafBqAGoQafBqEGogajBqQGpQajBqUGpganBqgGqQanBqkGqgarBqwGrQarBq0GrgavBrAGsQavBrEGsgazBrQGtQazBrUGtga3BrgGuQa3BrkGuga7BrwGvQa7Br0Gvga/BsAGwQa/BsEGwgbDBsQGxQbDBsUGxgbHBsgGyQbHBskGygbLBswGzQbLBs0GzgbPBtAG0QbPBtEG0gbTBtQG1QbTBtUG1gbXBtgG2QbXBtkG2gbbBtwG3QbbBt0G3gbfBuAG4QbfBuEG4gbjBuQG5QbjBuUG5gbnBugG6QbnBukG6gbrBuwG7QbrBu0G7gbvBvAG8QbvBvEG8gbzBvQG9QbzBvUG9gb3BvgG+Qb3BvkG+gb7BvwG/Qb7Bv0G/gb/BgAHAQf/BgEHAgcDBwQHBQcDBwUHBgcHBwgHCQcHBwkHCgcLBwwHDQcLBw0HDgcPBxAHEQcPBxEHEgcTBxQHFQcTBxUHFgcXBxgHGQcXBxkHGgcbBxwHHQcbBx0HHgcfByAHIQcfByEHIgcjByQHJQcjByUHJgcnBygHKQcnBykHKgcrBywHLQcrBy0HLgcvBzAHMQcvBzEHMgczBzQHNQczBzUHNgc3BzgHOQc3BzkHOgc7BzwHPQc7Bz0HPgc/B0AHQQc/B0EHQgdDB0QHRQdDB0UHRgdHB0gHSQdHB0kHSgdLB0wHTQdLB00HTgdPB1AHUQdPB1EHUgdTB1QHVQdTB1UHVgdXB1gHWQdXB1kHWgdbB1wHXQdbB10HXgdfB2AHYQdfB2EHYgdjB2QHZQdjB2UHZgdnB2gHaQdnB2kHagdrB2wHbQdrB20HbgdvB3AHcQdvB3EHcgdzB3QHdQdzB3UHdgd3B3gHeQd3B3kHegd7B3wHfQd7B30Hfgd/B4AHgQd/B4EHggeDB4QHhQeDB4UHhgeHB4gHiQeHB4kHigeLB4wHjQeLB40HjgePB5AHkQePB5EHkgeTB5QHlQeTB5UHlgeXB5gHmQeXB5kHmgebB5wHnQebB50HngefB6AHoQefB6EHogejB6QHpQejB6UHpgenB6gHqQenB6kHqgerB6wHrQerB60HrgevB7AHsQevB7EHsgezB7QHtQezB7UHtge3B7gHuQe3B7kHuge7B7wHvQe7B70Hvge/B8AHwQe/B8EHwgfDB8QHxQfDB8UHxgfGB8UHxwfGB8cHyAfIB8cHyQfIB8kHygfKB8kHywfKB8sHzAfMB8sHzQfMB80HzgfOB80HzwfOB88H0AfQB88H0QfQB9EH0gfSB9EH0wfSB9MH1AfUB9MH1QfUB9UH1gfWB9UH1wfWB9cH2AfYB9cH2QfYB9kH2gfaB9kH2wfaB9sH3AfcB9sH3QfcB90H3gfeB90H3wfeB98H4AfgB98H4QfgB+EH4gfiB+EH4wfiB+MH5AfkB+MH5QfkB+UH5gfmB+UH5wfmB+cH6AfoB+cH6QfoB+kH6gfqB+kHxAfqB8QHwwfEB+sH7AfEB+wHxQfFB+wH7QfFB+0HxwfHB+0H7gfHB+4HyQfJB+4H7wfJB+8HywfLB+8H8AfLB/AHzQfNB/AH8QfNB/EHzwfPB/EH8gfPB/IH0QfRB/IH8wfRB/MH0wfTB/MH9AfTB/QH1QfVB/QH9QfVB/UH1wfXB/UH9gfXB/YH2QfZB/YH9wfZB/cH2wfbB/cH+AfbB/gH3QfdB/gH+QfdB/kH3wffB/kH+gffB/oH4QfhB/oH+wfhB/sH4wfjB/sH/AfjB/wH5QflB/wH/QflB/0H5wfnB/0H/gfnB/4H6QfpB/4H6wfpB+sHxAfrB/8HAAjrBwAI7AfsBwAIAQjsBwEI7QftBwEIAgjtBwII7gfuBwIIAwjuBwMI7wfvBwMIBAjvBwQI8AfwBwQIBQjwBwUI8QfxBwUIBgjxBwYI8gfyBwYIBwjyBwcI8wfzBwcICAjzBwgI9Af0BwgICQj0BwkI9Qf1BwkICgj1BwoI9gf2BwoICwj2BwsI9wf3BwsIDAj3BwwI+Af4BwwIDQj4Bw0I+Qf5Bw0IDgj5Bw4I+gf6Bw4IDwj6Bw8I+wf7Bw8IEAj7BxAI/Af8BxAIEQj8BxEI/Qf9BxEIEgj9BxII/gf+BxII/wf+B/8H6wf/BxMIFAj/BxQIAAgACBQIFQgACBUIAQgBCBUIFggBCBYIAggCCBYIFwgCCBcIAwgDCBcIGAgDCBgIBAgECBgIGQgECBkIBQgFCBkIGggFCBoIBggGCBoIGwgGCBsIBwgHCBsIHAgHCBwICAgICBwIHQgICB0ICQgJCB0IHggJCB4ICggKCB4IHwgKCB8ICwgLCB8IIAgLCCAIDAgMCCAIIQgMCCEIDQgNCCEIIggNCCIIDggOCCIIIwgOCCMIDwgPCCMIJAgPCCQIEAgQCCQIJQgQCCUIEQgRCCUIJggRCCYIEggSCCYIEwgSCBMI/wcTCCcIKAgTCCgIFAgUCCgIKQgUCCkIFQgVCCkIKggVCCoIFggWCCoIKwgWCCsIFwgXCCsILAgXCCwIGAgYCCwILQgYCC0IGQgZCC0ILggZCC4IGggaCC4ILwgaCC8IGwgbCC8IMAgbCDAIHAgcCDAIMQgcCDEIHQgdCDEIMggdCDIIHggeCDIIMwgeCDMIHwgfCDMINAgfCDQIIAggCDQINQggCDUIIQghCDUINgghCDYIIggiCDYINwgiCDcIIwgjCDcIOAgjCDgIJAgkCDgIOQgkCDkIJQglCDkIOgglCDoIJggmCDoIJwgmCCcIEwjqB8MHxgfGB8gHygfKB8wHzgfOB9AH0gfSB9QH1gfWB9gH2gfaB9wH3gfeB+AH4gfiB+QH5gfmB+gH6gfqB8YHygfKB84H0gfSB9YH2gfaB94H4gfiB+YH6gfqB8oH0gfSB9oH4gfSB+IH6gcoCCcIOgg6CDkIOAg4CDcINgg2CDUINAg0CDMIMggyCDEIMAgwCC8ILgguCC0ILAgsCCsIKggqCCkIKAgoCDoIOAg4CDYINAg0CDIIMAgwCC4ILAgsCCoIKAgoCDgINAg0CDAILAg0CCwIKAg7CDwIPQg7CD0IPgg8CD8IQAg8CEAIPQg/CEEIQgg/CEIIQAhBCEMIRAhBCEQIQghDCEUIRghDCEYIRAhFCEcISAhFCEgIRghHCEkISghHCEoISAhJCEsITAhJCEwISghLCE0ITghLCE4ITAhNCE8IUAhNCFAITghPCFEIUghPCFIIUAhRCFMIVAhRCFQIUghTCFUIVghTCFYIVAhVCFcIWAhVCFgIVghXCFkIWghXCFoIWAhZCFsIXAhZCFwIWghbCF0IXghbCF4IXAhdCF8IYAhdCGAIXghfCGEIYghfCGIIYAhhCDsIPghhCD4IYgg+CD0IYwg+CGMIZAg9CEAIZQg9CGUIYwhACEIIZghACGYIZQhCCEQIZwhCCGcIZghECEYIaAhECGgIZwhGCEgIaQhGCGkIaAhICEoIaghICGoIaQhKCEwIawhKCGsIaghMCE4IbAhMCGwIawhOCFAIbQhOCG0IbAhQCFIIbghQCG4IbQhSCFQIbwhSCG8IbghUCFYIcAhUCHAIbwhWCFgIcQhWCHEIcAhYCFoIcghYCHIIcQhaCFwIcwhaCHMIcghcCF4IdAhcCHQIcwheCGAIdQheCHUIdAhgCGIIdghgCHYIdQhiCD4IZAhiCGQIdghkCGMIdwhkCHcIeAhjCGUIeQhjCHkIdwhlCGYIeghlCHoIeQhmCGcIewhmCHsIeghnCGgIfAhnCHwIewhoCGkIfQhoCH0IfAhpCGoIfghpCH4IfQhqCGsIfwhqCH8IfghrCGwIgAhrCIAIfwhsCG0IgQhsCIEIgAhtCG4IgghtCIIIgQhuCG8IgwhuCIMIgghvCHAIhAhvCIQIgwhwCHEIhQhwCIUIhAhxCHIIhghxCIYIhQhyCHMIhwhyCIcIhghzCHQIiAhzCIgIhwh0CHUIiQh0CIkIiAh1CHYIigh1CIoIiQh2CGQIeAh2CHgIigh4CHcIiwh4CIsIjAh3CHkIjQh3CI0Iiwh5CHoIjgh5CI4IjQh6CHsIjwh6CI8Ijgh7CHwIkAh7CJAIjwh8CH0IkQh8CJEIkAh9CH4Ikgh9CJIIkQh+CH8Ikwh+CJMIkgh/CIAIlAh/CJQIkwiACIEIlQiACJUIlAiBCIIIlgiBCJYIlQiCCIMIlwiCCJcIlgiDCIQImAiDCJgIlwiECIUImQiECJkImAiFCIYImgiFCJoImQiGCIcImwiGCJsImgiHCIgInAiHCJwImwiICIkInQiICJ0InAiJCIoIngiJCJ4InQiKCHgIjAiKCIwIngiMCIsInwiMCJ8IoAiLCI0IoQiLCKEInwiNCI4IogiNCKIIoQiOCI8IowiOCKMIogiPCJAIpAiPCKQIowiQCJEIpQiQCKUIpAiRCJIIpgiRCKYIpQiSCJMIpwiSCKcIpgiTCJQIqAiTCKgIpwiUCJUIqQiUCKkIqAiVCJYIqgiVCKoIqQiWCJcIqwiWCKsIqgiXCJgIrAiXCKwIqwiYCJkIrQiYCK0IrAiZCJoIrgiZCK4IrQiaCJsIrwiaCK8IrgibCJwIsAibCLAIrwicCJ0IsQicCLEIsAidCJ4IsgidCLIIsQieCIwIoAieCKAIsgg8CDsIYQhhCF8IXQhdCFsIWQhZCFcIVQhVCFMIUQhRCE8ITQhNCEsISQhJCEcIRQhFCEMIQQhBCD8IPAg8CGEIXQhdCFkIVQhVCFEITQhNCEkIRQhFCEEIPAg8CF0IVQhVCE0IRQhVCEUIPAiyCKAInwifCKEIogiiCKMIpAikCKUIpgimCKcIqAioCKkIqgiqCKsIrAisCK0IrgiuCK8IsAiwCLEIsgiyCJ8IogiiCKQIpgimCKgIqgiqCKwIrgiuCLAIsgiyCKIIpgimCKoIrgimCK4IsgizCLQItQizCLUItgi0CLcIuAi0CLgItQi3CLkIugi3CLoIuAi5CLsIvAi5CLwIugi7CL0Ivgi7CL4IvAi9CL8IwAi9CMAIvgi/CMEIwgi/CMIIwAjBCMMIxAjBCMQIwgjDCMUIxgjDCMYIxAjFCLMItgjFCLYIxgjHCMgIyQjJCMoIywjLCMwIzQjNCM4IzwjPCNAIxwjHCMkIywjLCM0IzwjLCM8IxwjRCNII0wjTCNQI1QjVCNYI1wjXCNgI2QjZCNoI0QjRCNMI1QjVCNcI2QjVCNkI0QjbCNwI3QjbCN0I3gjcCN8I4AjcCOAI3QjfCOEI4gjfCOII4AjhCOMI5AjhCOQI4gjjCOUI5gjjCOYI5AjlCOcI6AjlCOgI5gjnCOkI6gjnCOoI6AjpCOsI7AjpCOwI6gjrCO0I7gjrCO4I7AjtCNsI3gjtCN4I7gjvCPAI8QjxCPII8wjzCPQI9Qj1CPYI9wj3CPgI7wjvCPEI8wjzCPUI9wjzCPcI7wj5CPoI+wj7CPwI/Qj9CP4I/wj/CAAJAQkBCQIJ+Qj5CPsI/Qj9CP8IAQn9CAEJ+QgDCQQJBQkDCQUJBgkHCQgJCQkHCQkJCgkLCQYJDAkLCQwJDQkOCQ8JEAkOCRAJEQkSCRMJFAkSCRQJFQkWCREJFwkWCRcJGAkZCRoJGwkZCRsJHAkdCR4JHwkdCR8JGgkgCSEJIgkgCSIJIwkkCSUJJgkkCSYJJwkoCSkJKgkoCSoJKwksCScJLQksCS0JLgkvCTAJMQkvCTEJMgkzCTQJNQkzCTUJNgk3CTIJOAk3CTgJOQk6CTsJPAk6CTwJPQk+CT8JQAk+CUAJOwlBCUIJQwlBCUMJRAlFCUYJRwlFCUcJSAlJCUoJSwlJCUsJTAlNCUgJTglNCU4JTwlQCVEJUglQCVIJUwlUCVUJVglUCVYJVwlYCVMJWQlYCVkJWglbCVwJXQlbCV0JXglfCWAJYQlfCWEJYgljCWQJZQljCWUJZglnCWgJaQlnCWkJaglrCWwJbQlrCW0JbglvCXAJcQlvCXEJcglzCXQJdQlzCXUJdgl3CXgJeQl3CXkJegl7CXwJfQl7CX0Jfgk2CT0Jfwk2CX8JgAmBCYIJTAmBCUwJOQmDCYQJhQmDCYUJhgmHCYgJVwmHCVcJTwmJCYoJiwmJCYsJjAmNCY4JjwmNCY8JkAlECVoJkQlECZEJkgmTCZQJlQmTCZUJlgmXCZgJmQmXCZkJmgmbCZwJnQmbCZ0JngmfCaAJoQmfCaEJogmjCaQJpQmjCaUJpgmnCagJqQmnCakJqgmrCawJrQmrCa0JrgmvCbAJsQmvCbEJsgmzCbQJtQmzCbUJtgm3CbgJuQm3CbkJugm7CbwJvQm7Cb0Jvgm/CcAJwQm/CcEJwgnDCcQJxQnDCcUJxgnHCcgJyQnHCckJygnLCcwJzQnLCc0JzgnPCdAJ0QnPCdEJ0gnTCc4J1AnTCdQJ1QnWCdcJ2AnWCdgJ2QnaCdsJ3AnaCdwJ3QneCdkJ3wneCd8J4AnhCeIJ4wnhCeMJ5AnlCeYJ5wnlCecJ4gnoCekJ6gnoCeoJ6wnsCe0J7gnsCe4J7wnwCfEJ8gnwCfIJ8wn0Ce8J9Qn0CfUJ9gn3CfgJ+Qn3CfkJ+gn7CfwJ/Qn7Cf0J/gn/CfoJAAr/CQAKAQoCCgMKBAoCCgQKBQoGCgcKCAoGCggKAwoJCgoKCwoJCgsKDAoNCg4KDwoNCg8KEAoRChIKEwoRChMKFAoVChAKFgoVChYKFwoYChkKGgoYChoKGwocCh0KHgocCh4KHwogChsKIQogCiEKIgojCiQKJQojCiUKJgonCigKKQonCikKKgorCiwKLQorCi0KLgovCjAKMQovCjEKMgozCjQKNQozCjUKNgo3CjgKOQo3CjkKOgo7CjwKPQo7Cj0KPgo/CkAKQQo/CkEKQgpDCkQKRQpDCkUKRgr+CQUKRwr+CUcKSApJCkoKFApJChQKAQpLCkwKTQpLCk0KTgpPClAKHwpPCh8KFwpRClIKUwpRClMKVApVClYKVwpVClcKWAoMCiIKWQoMClkKWgpbClwKXQpbCl0KXgpfCmAKYQpfCmEKYgpjCmQKZQpjCmUKZgpnCmgKaQpnCmkKagprCmwKbQprCm0KbgpvCnAKcQpvCnEKcgpzCnQKdQpzCnUKdgp3CngKeQp3CnkKegp7CnwKfQp7Cn0Kfgp/CoAKgQp/CoEKggqDCoQKhQqDCoUKhgqHCogKiQqHCokKigqLCowKjQqLCo0KjgqPCpAKkQqPCpEKkgqTCpQKlQqTCpUKlgqXCpgKmQqXCpkKmgqbCpYKnAqbCpwKnQqeCp8KoAqeCqAKoQqiCqMKpAqiCqQKpQqmCqEKpwqmCqcKqAqpCqoKqwqpCqsKrAqtCq4KrwqtCq8KqgqwCrEKsgqwCrIKswq0CrUKtgq0CrYKtwq4CrkKugq4CroKuwq8CrcKvQq8Cr0Kvgq/CsAKwQq/CsEKwgrDCsQKxQrDCsUKxgrHCsIKyArHCsgKyQrKCssKzArKCswKzQrOCs8K0ArOCtAKywrRCtIK0wrRCtMK1ArVCtYK1wrVCtcK2ArZCtoK2wrZCtsK3ArdCtgK3grdCt4K3wrgCuEK4grgCuIK4wrkCuUK5grkCuYK5wroCuMK6QroCukK6grrCuwK7QrrCu0K7grvCvAK8QrvCvEK8grzCvQK9QrzCvUK9gr3CvgK+Qr3CvkK+gr7CvwK/Qr7Cv0K/gr/CgALAQv/CgELAgsDCwQLBQsDCwULBgsHCwgLCQsHCwkLCgsLCwwLDQsLCw0LDgvGCs0KDwvGCg8LEAsRCxIL3AoRC9wKyQoTCxQLFQsTCxULFgsXCxgL5woXC+cK3woZCxoLGwsZCxsLHAsdCx4LHwsdCx8LIAvUCuoKIQvUCiELIgsjCyQLJQsjCyULJgsnCygLKQsnCykLKgsrCywLLQsrCy0LLgsvCzALMQsvCzELMgszCzQLNQszCzULNgs3CzgLOQs3CzkLOgs7CzwLPQs7Cz0LPgs/C0ALQQs/C0ELQgtDC0QLRQtDC0ULRgtHC0gLSQtHC0kLSgtLC0wLTQtLC00LTgtPC1ALUQtPC1ELUgtTC1QLVQtTC1ULVgtXC1gLWQtXC1kLWgtbC1wLXQtbC10LXgtcC18LYAtcC2ALXQtfC2ELYgtfC2ILYAthC2MLZAthC2QLYgtjC2ULZgtjC2YLZAtlC2cLaAtlC2gLZgtnC2kLagtnC2oLaAtpC1sLXgtpC14LagteC10LawteC2sLbAtdC2ALbQtdC20LawtgC2ILbgtgC24LbQtiC2QLbwtiC28LbgtkC2YLcAtkC3ALbwtmC2gLcQtmC3ELcAtoC2oLcgtoC3ILcQtqC14LbAtqC2wLcgtsC2sLcwtsC3MLdAtrC20LdQtrC3ULcwttC24LdgttC3YLdQtuC28LdwtuC3cLdgtvC3ALeAtvC3gLdwtwC3ELeQtwC3kLeAtxC3ILegtxC3oLeQtyC2wLdAtyC3QLegt0C3MLewt0C3sLfAtzC3ULfQtzC30Lewt1C3YLfgt1C34LfQt2C3cLfwt2C38Lfgt3C3gLgAt3C4ALfwt4C3kLgQt4C4ELgAt5C3oLggt5C4ILgQt6C3QLfAt6C3wLggt8C3sLgwt8C4MLhAt7C30LhQt7C4ULgwt9C34Lhgt9C4YLhQt+C38Lhwt+C4cLhgt/C4ALiAt/C4gLhwuAC4ELiQuAC4kLiAuBC4ILiguBC4oLiQuCC3wLhAuCC4QLiguEC4MLiwuEC4sLjAuDC4ULjQuDC40LiwuFC4YLjguFC44LjQuGC4cLjwuGC48LjguHC4gLkAuHC5ALjwuIC4kLkQuIC5ELkAuJC4oLkguJC5ILkQuKC4QLjAuKC4wLkguMC4sLkwuMC5MLlAuLC40LlQuLC5ULkwuNC44LlguNC5YLlQuOC48LlwuOC5cLlguPC5ALmAuPC5gLlwuQC5ELmQuQC5kLmAuRC5ILmguRC5oLmQuSC4wLlAuSC5QLmguUC5MLmwuUC5sLnAuTC5ULnQuTC50LmwuVC5YLnguVC54LnQuWC5cLnwuWC58LnguXC5gLoAuXC6ALnwuYC5kLoQuYC6ELoAuZC5oLoguZC6ILoQuaC5QLnAuaC5wLogucC5sLowucC6MLpAubC50LpQubC6ULowudC54LpgudC6YLpQueC58LpwueC6cLpgufC6ALqAufC6gLpwugC6ELqQugC6kLqAuhC6ILqguhC6oLqQuiC5wLpAuiC6QLqgukC6MLqwukC6sLrAujC6ULrQujC60LqwulC6YLrgulC64LrQumC6cLrwumC68LrgunC6gLsAunC7ALrwuoC6kLsQuoC7ELsAupC6oLsgupC7ILsQuqC6QLrAuqC6wLsgusC6sLswusC7MLtAurC60LtQurC7ULswutC64LtgutC7YLtQuuC68LtwuuC7cLtguvC7ALuAuvC7gLtwuwC7ELuQuwC7kLuAuxC7ILuguxC7oLuQuyC6wLtAuyC7QLugu0C7MLuwu0C7sLvAuzC7ULvQuzC70Luwu1C7YLvgu1C74LvQu2C7cLvwu2C78Lvgu3C7gLwAu3C8ALvwu4C7kLwQu4C8ELwAu5C7oLwgu5C8ILwQu6C7QLvAu6C7wLwgtcC1sLaQtpC2cLZQtlC2MLYQthC18LXAtcC2kLZQtlC2ELXAvCC7wLuwu7C70Lvgu+C78LwAvAC8ELwgvCC7sLvgu+C8ALwgvDC8QLxQvDC8ULxgvEC8cLyAvEC8gLxQvHC8kLygvHC8oLyAvJC8sLzAvJC8wLygvLC80LzgvLC84LzAvNC88L0AvNC9ALzgvPC9EL0gvPC9IL0AvRC8MLxgvRC8YL0gvTC9QL1QvVC9YL1wvXC9gL2QvZC9oL0wvTC9UL1wvXC9kL0wvbC9wL3QvdC94L3wvfC+AL4QvhC+IL2wvbC90L3wvfC+EL2wvjC+QL5QvjC+UL5gvkC+cL6AvkC+gL5QvnC+kL6gvnC+oL6AvpC+sL7AvpC+wL6gvrC+0L7gvrC+4L7AvtC+8L8AvtC/AL7gvvC/EL8gvvC/IL8AvxC+ML5gvxC+YL8gvzC/QL9Qv1C/YL9wv3C/gL+Qv5C/oL8wvzC/UL9wv3C/kL8wv7C/wL/Qv9C/4L/wv/CwAMAQwBDAIM+wv7C/0L/wv/CwEM+wsDDAQMBQwDDAUMBgwEDAcMCAwEDAgMBQwHDAkMCgwHDAoMCAwJDAsMDAwJDAwMCgwLDA0MDgwLDA4MDAwNDA8MEAwNDBAMDgwPDBEMEgwPDBIMEAwRDBMMFAwRDBQMEgwTDBUMFgwTDBYMFAwVDBcMGAwVDBgMFgwXDBkMGgwXDBoMGAwZDBsMHAwZDBwMGgwbDB0MHgwbDB4MHAwdDB8MIAwdDCAMHgwfDCEMIgwfDCIMIAwhDCMMJAwhDCQMIgwjDCUMJgwjDCYMJAwlDCcMKAwlDCgMJgwnDCkMKgwnDCoMKAwpDCsMLAwpDCwMKgwrDC0MLgwrDC4MLAwtDC8MMAwtDDAMLgwvDDEMMgwvDDIMMAwxDDMMNAwxDDQMMgwzDDUMNgwzDDYMNAw1DDcMOAw1DDgMNgw3DDkMOgw3DDoMOAw5DDsMPAw5DDwMOgw7DD0MPgw7DD4MPAw9DD8MQAw9DEAMPgw/DEEMQgw/DEIMQAxBDAMMBgxBDAYMQgwGDAUMQwwGDEMMRAwFDAgMRQwFDEUMQwwIDAoMRgwIDEYMRQwKDAwMRwwKDEcMRgwMDA4MSAwMDEgMRwwODBAMSQwODEkMSAwQDBIMSgwQDEoMSQwSDBQMSwwSDEsMSgwUDBYMTAwUDEwMSwwWDBgMTQwWDE0MTAwYDBoMTgwYDE4MTQwaDBwMTwwaDE8MTgwcDB4MUAwcDFAMTwweDCAMUQweDFEMUAwgDCIMUgwgDFIMUQwiDCQMUwwiDFMMUgwkDCYMVAwkDFQMUwwmDCgMVQwmDFUMVAwoDCoMVgwoDFYMVQwqDCwMVwwqDFcMVgwsDC4MWAwsDFgMVwwuDDAMWQwuDFkMWAwwDDIMWgwwDFoMWQwyDDQMWwwyDFsMWgw0DDYMXAw0DFwMWww2DDgMXQw2DF0MXAw4DDoMXgw4DF4MXQw6DDwMXww6DF8MXgw8DD4MYAw8DGAMXww+DEAMYQw+DGEMYAxADEIMYgxADGIMYQxCDAYMRAxCDEQMYgxEDEMMYwxEDGMMZAxDDEUMZQxDDGUMYwxFDEYMZgxFDGYMZQxGDEcMZwxGDGcMZgxHDEgMaAxHDGgMZwxIDEkMaQxIDGkMaAxJDEoMagxJDGoMaQxKDEsMawxKDGsMagxLDEwMbAxLDGwMawxMDE0MbQxMDG0MbAxNDE4MbgxNDG4MbQxODE8MbwxODG8MbgxPDFAMcAxPDHAMbwxQDFEMcQxQDHEMcAxRDFIMcgxRDHIMcQxSDFMMcwxSDHMMcgxTDFQMdAxTDHQMcwxUDFUMdQxUDHUMdAxVDFYMdgxVDHYMdQxWDFcMdwxWDHcMdgxXDFgMeAxXDHgMdwxYDFkMeQxYDHkMeAxZDFoMegxZDHoMeQxaDFsMewxaDHsMegxbDFwMfAxbDHwMewxcDF0MfQxcDH0MfAxdDF4MfgxdDH4MfQxeDF8MfwxeDH8MfgxfDGAMgAxfDIAMfwxgDGEMgQxgDIEMgAxhDGIMggxhDIIMgQxiDEQMZAxiDGQMggxkDGMMgwxkDIMMhAxjDGUMhQxjDIUMgwxlDGYMhgxlDIYMhQxmDGcMhwxmDIcMhgxnDGgMiAxnDIgMhwxoDGkMiQxoDIkMiAxpDGoMigxpDIoMiQxqDGsMiwxqDIsMigxrDGwMjAxrDIwMiwxsDG0MjQxsDI0MjAxtDG4MjgxtDI4MjQxuDG8MjwxuDI8MjgxvDHAMkAxvDJAMjwxwDHEMkQxwDJEMkAxxDHIMkgxxDJIMkQxyDHMMkwxyDJMMkgxzDHQMlAxzDJQMkwx0DHUMlQx0DJUMlAx1DHYMlgx1DJYMlQx2DHcMlwx2DJcMlgx3DHgMmAx3DJgMlwx4DHkMmQx4DJkMmAx5DHoMmgx5DJoMmQx6DHsMmwx6DJsMmgx7DHwMnAx7DJwMmwx8DH0MnQx8DJ0MnAx9DH4Mngx9DJ4MnQx+DH8Mnwx+DJ8Mngx/DIAMoAx/DKAMnwyADIEMoQyADKEMoAyBDIIMogyBDKIMoQyCDGQMhAyCDIQMogyEDIMMowyEDKMMpAyDDIUMpQyDDKUMowyFDIYMpgyFDKYMpQyGDIcMpwyGDKcMpgyHDIgMqAyHDKgMpwyIDIkMqQyIDKkMqAyJDIoMqgyJDKoMqQyKDIsMqwyKDKsMqgyLDIwMrAyLDKwMqwyMDI0MrQyMDK0MrAyNDI4MrgyNDK4MrQyODI8MrwyODK8MrgyPDJAMsAyPDLAMrwyQDJEMsQyQDLEMsAyRDJIMsgyRDLIMsQySDJMMswySDLMMsgyTDJQMtAyTDLQMswyUDJUMtQyUDLUMtAyVDJYMtgyVDLYMtQyWDJcMtwyWDLcMtgyXDJgMuAyXDLgMtwyYDJkMuQyYDLkMuAyZDJoMugyZDLoMuQyaDJsMuwyaDLsMugybDJwMvAybDLwMuwycDJ0MvQycDL0MvAydDJ4MvgydDL4MvQyeDJ8MvwyeDL8MvgyfDKAMwAyfDMAMvwygDKEMwQygDMEMwAyhDKIMwgyhDMIMwQyiDIQMpAyiDKQMwgykDKMMwwykDMMMxAyjDKUMxQyjDMUMwwylDKYMxgylDMYMxQymDKcMxwymDMcMxgynDKgMyAynDMgMxwyoDKkMyQyoDMkMyAypDKoMygypDMoMyQyqDKsMywyqDMsMygyrDKwMzAyrDMwMywysDK0MzQysDM0MzAytDK4MzgytDM4MzQyuDK8MzwyuDM8MzgyvDLAM0AyvDNAMzwywDLEM0QywDNEM0AyxDLIM0gyxDNIM0QyyDLMM0wyyDNMM0gyzDLQM1AyzDNQM0wy0DLUM1Qy0DNUM1Ay1DLYM1gy1DNYM1Qy2DLcM1wy2DNcM1gy3DLgM2Ay3DNgM1wy4DLkM2Qy4DNkM2Ay5DLoM2gy5DNoM2Qy6DLsM2wy6DNsM2gy7DLwM3Ay7DNwM2wy8DL0M3Qy8DN0M3Ay9DL4M3gy9DN4M3Qy+DL8M3wy+DN8M3gy/DMAM4Ay/DOAM3wzADMEM4QzADOEM4AzBDMIM4gzBDOIM4QzCDKQMxAzCDMQM4gzEDMMM4wzEDOMM5AzDDMUM5QzDDOUM4wzFDMYM5gzFDOYM5QzGDMcM5wzGDOcM5gzHDMgM6AzHDOgM5wzIDMkM6QzIDOkM6AzJDMoM6gzJDOoM6QzKDMsM6wzKDOsM6gzLDMwM7AzLDOwM6wzMDM0M7QzMDO0M7AzNDM4M7gzNDO4M7QzODM8M7wzODO8M7gzPDNAM8AzPDPAM7wzQDNEM8QzQDPEM8AzRDNIM8gzRDPIM8QzSDNMM8wzSDPMM8gzTDNQM9AzTDPQM8wzUDNUM9QzUDPUM9AzVDNYM9gzVDPYM9QzWDNcM9wzWDPcM9gzXDNgM+AzXDPgM9wzYDNkM+QzYDPkM+AzZDNoM+gzZDPoM+QzaDNsM+wzaDPsM+gzbDNwM/AzbDPwM+wzcDN0M/QzcDP0M/AzdDN4M/gzdDP4M/QzeDN8M/wzeDP8M/gzfDOAMAA3fDAAN/wzgDOEMAQ3gDAENAA3hDOIMAg3hDAINAQ3iDMQM5AziDOQMAg3kDOMMAw3kDAMNBA3jDOUMBQ3jDAUNAw3lDOYMBg3lDAYNBQ3mDOcMBw3mDAcNBg3nDOgMCA3nDAgNBw3oDOkMCQ3oDAkNCA3pDOoMCg3pDAoNCQ3qDOsMCw3qDAsNCg3rDOwMDA3rDAwNCw3sDO0MDQ3sDA0NDA3tDO4MDg3tDA4NDQ3uDO8MDw3uDA8NDg3vDPAMEA3vDBANDw3wDPEMEQ3wDBENEA3xDPIMEg3xDBINEQ3yDPMMEw3yDBMNEg3zDPQMFA3zDBQNEw30DPUMFQ30DBUNFA31DPYMFg31DBYNFQ32DPcMFw32DBcNFg33DPgMGA33DBgNFw34DPkMGQ34DBkNGA35DPoMGg35DBoNGQ36DPsMGw36DBsNGg37DPwMHA37DBwNGw38DP0MHQ38DB0NHA39DP4MHg39DB4NHQ3+DP8MHw3+DB8NHg3/DAANIA3/DCANHw0ADQENIQ0ADSENIA0BDQINIg0BDSINIQ0CDeQMBA0CDQQNIg0EDQMNIw0EDSMNJA0DDQUNJQ0DDSUNIw0FDQYNJg0FDSYNJQ0GDQcNJw0GDScNJg0HDQgNKA0HDSgNJw0IDQkNKQ0IDSkNKA0JDQoNKg0JDSoNKQ0KDQsNKw0KDSsNKg0LDQwNLA0LDSwNKw0MDQ0NLQ0MDS0NLA0NDQ4NLg0NDS4NLQ0ODQ8NLw0ODS8NLg0PDRANMA0PDTANLw0QDRENMQ0QDTENMA0RDRINMg0RDTINMQ0SDRMNMw0SDTMNMg0TDRQNNA0TDTQNMw0UDRUNNQ0UDTUNNA0VDRYNNg0VDTYNNQ0WDRcNNw0WDTcNNg0XDRgNOA0XDTgNNw0YDRkNOQ0YDTkNOA0ZDRoNOg0ZDToNOQ0aDRsNOw0aDTsNOg0bDRwNPA0bDTwNOw0cDR0NPQ0cDT0NPA0dDR4NPg0dDT4NPQ0eDR8NPw0eDT8NPg0fDSANQA0fDUANPw0gDSENQQ0gDUENQA0hDSINQg0hDUINQQ0iDQQNJA0iDSQNQg0kDSMNQw0kDUMNRA0jDSUNRQ0jDUUNQw0lDSYNRg0lDUYNRQ0mDScNRw0mDUcNRg0nDSgNSA0nDUgNRw0oDSkNSQ0oDUkNSA0pDSoNSg0pDUoNSQ0qDSsNSw0qDUsNSg0rDSwNTA0rDUwNSw0sDS0NTQ0sDU0NTA0tDS4NTg0tDU4NTQ0uDS8NTw0uDU8NTg0vDTANUA0vDVANTw0wDTENUQ0wDVENUA0xDTINUg0xDVINUQ0yDTMNUw0yDVMNUg0zDTQNVA0zDVQNUw00DTUNVQ00DVUNVA01DTYNVg01DVYNVQ02DTcNVw02DVcNVg03DTgNWA03DVgNVw04DTkNWQ04DVkNWA05DToNWg05DVoNWQ06DTsNWw06DVsNWg07DTwNXA07DVwNWw08DT0NXQ08DV0NXA09DT4NXg09DV4NXQ0+DT8NXw0+DV8NXg0/DUANYA0/DWANXw1ADUENYQ1ADWENYA1BDUINYg1BDWINYQ1CDSQNRA1CDUQNYg1EDUMNYw1EDWMNZA1DDUUNZQ1DDWUNYw1FDUYNZg1FDWYNZQ1GDUcNZw1GDWcNZg1HDUgNaA1HDWgNZw1IDUkNaQ1IDWkNaA1JDUoNag1JDWoNaQ1KDUsNaw1KDWsNag1LDUwNbA1LDWwNaw1MDU0NbQ1MDW0NbA1NDU4Nbg1NDW4NbQ1ODU8Nbw1ODW8Nbg1PDVANcA1PDXANbw1QDVENcQ1QDXENcA1RDVINcg1RDXINcQ1SDVMNcw1SDXMNcg1TDVQNdA1TDXQNcw1UDVUNdQ1UDXUNdA1VDVYNdg1VDXYNdQ1WDVcNdw1WDXcNdg1XDVgNeA1XDXgNdw1YDVkNeQ1YDXkNeA1ZDVoNeg1ZDXoNeQ1aDVsNew1aDXsNeg1bDVwNfA1bDXwNew1cDV0NfQ1cDX0NfA1dDV4Nfg1dDX4NfQ1eDV8Nfw1eDX8Nfg1fDWANgA1fDYANfw1gDWENgQ1gDYENgA1hDWINgg1hDYINgQ1iDUQNZA1iDWQNgg1kDWMNgw1kDYMNhA1jDWUNhQ1jDYUNgw1lDWYNhg1lDYYNhQ1mDWcNhw1mDYcNhg1nDWgNiA1nDYgNhw1oDWkNiQ1oDYkNiA1pDWoNig1pDYoNiQ1qDWsNiw1qDYsNig1rDWwNjA1rDYwNiw1sDW0NjQ1sDY0NjA1tDW4Njg1tDY4NjQ1uDW8Njw1uDY8Njg1vDXANkA1vDZANjw1wDXENkQ1wDZENkA1xDXINkg1xDZINkQ1yDXMNkw1yDZMNkg1zDXQNlA1zDZQNkw10DXUNlQ10DZUNlA11DXYNlg11DZYNlQ12DXcNlw12DZcNlg13DXgNmA13DZgNlw14DXkNmQ14DZkNmA15DXoNmg15DZoNmQ16DXsNmw16DZsNmg17DXwNnA17DZwNmw18DX0NnQ18DZ0NnA19DX4Nng19DZ4NnQ1+DX8Nnw1+DZ8Nng1/DYANoA1/DaANnw2ADYENoQ2ADaENoA2BDYINog2BDaINoQ2CDWQNhA2CDYQNog0EDAMMQQxBDD8MPQw9DDsMOQw5DDcMNQw1DDMMMQwxDC8MLQwtDCsMKQwpDCcMJQwlDCMMIQwhDB8MHQwdDBsMGQwZDBcMFQwVDBMMEQwRDA8MDQwNDAsMCQwJDAcMBAwEDEEMPQw9DDkMNQw1DDEMLQwtDCkMJQwlDCEMHQwdDBkMFQwVDBEMDQwNDAkMBAwEDD0MNQw1DC0MJQwlDB0MFQwVDA0MBAwEDDUMJQwlDBUMBAyiDYQNgw2DDYUNhg2GDYcNiA2IDYkNig2KDYsNjA2MDY0Njg2ODY8NkA2QDZENkg2SDZMNlA2UDZUNlg2WDZcNmA2YDZkNmg2aDZsNnA2cDZ0Nng2eDZ8NoA2gDaENog2iDYMNhg2GDYgNig2KDYwNjg2ODZANkg2SDZQNlg2WDZgNmg2aDZwNng2eDaANog2iDYYNig2KDY4Nkg2SDZYNmg2aDZ4Nog2iDYoNkg2SDZoNog2jDaQNpQ2jDaUNpg2kDacNqA2kDagNpQ2nDakNqg2nDaoNqA2pDasNrA2pDawNqg2rDa0Nrg2rDa4NrA2tDa8NsA2tDbANrg2vDbENsg2vDbINsA2xDbMNtA2xDbQNsg2zDbUNtg2zDbYNtA21DbcNuA21DbgNtg23DbkNug23DboNuA25DbsNvA25DbwNug27Db0Nvg27Db4NvA29Db8NwA29DcANvg2/DcENwg2/DcINwA3BDcMNxA3BDcQNwg3DDcUNxg3DDcYNxA3FDccNyA3FDcgNxg3HDckNyg3HDcoNyA3JDcsNzA3JDcwNyg3LDc0Nzg3LDc4NzA3NDc8N0A3NDdANzg3PDdEN0g3PDdIN0A3RDdMN1A3RDdQN0g3TDdUN1g3TDdYN1A3VDdcN2A3VDdgN1g3XDdkN2g3XDdoN2A3ZDaMNpg3ZDaYN2g2mDaUN2w2mDdsN3A2lDagN3Q2lDd0N2w2oDaoN3g2oDd4N3Q2qDawN3w2qDd8N3g2sDa4N4A2sDeAN3w2uDbAN4Q2uDeEN4A2wDbIN4g2wDeIN4Q2yDbQN4w2yDeMN4g20DbYN5A20DeQN4w22DbgN5Q22DeUN5A24DboN5g24DeYN5Q26DbwN5w26DecN5g28Db4N6A28DegN5w2+DcAN6Q2+DekN6A3ADcIN6g3ADeoN6Q3CDcQN6w3CDesN6g3EDcYN7A3EDewN6w3GDcgN7Q3GDe0N7A3IDcoN7g3IDe4N7Q3KDcwN7w3KDe8N7g3MDc4N8A3MDfAN7w3ODdAN8Q3ODfEN8A3QDdIN8g3QDfIN8Q3SDdQN8w3SDfMN8g3UDdYN9A3UDfQN8w3WDdgN9Q3WDfUN9A3YDdoN9g3YDfYN9Q3aDaYN3A3aDdwN9g3cDdsN9w3cDfcN+A3bDd0N+Q3bDfkN9w3dDd4N+g3dDfoN+Q3eDd8N+w3eDfsN+g3fDeAN/A3fDfwN+w3gDeEN/Q3gDf0N/A3hDeIN/g3hDf4N/Q3iDeMN/w3iDf8N/g3jDeQNAA7jDQAO/w3kDeUNAQ7kDQEOAA7lDeYNAg7lDQIOAQ7mDecNAw7mDQMOAg7nDegNBA7nDQQOAw7oDekNBQ7oDQUOBA7pDeoNBg7pDQYOBQ7qDesNBw7qDQcOBg7rDewNCA7rDQgOBw7sDe0NCQ7sDQkOCA7tDe4NCg7tDQoOCQ7uDe8NCw7uDQsOCg7vDfANDA7vDQwOCw7wDfENDQ7wDQ0ODA7xDfINDg7xDQ4ODQ7yDfMNDw7yDQ8ODg7zDfQNEA7zDRAODw70DfUNEQ70DREOEA71DfYNEg71DRIOEQ72DdwN+A32DfgNEg74DfcNEw74DRMOFA73DfkNFQ73DRUOEw75DfoNFg75DRYOFQ76DfsNFw76DRcOFg77DfwNGA77DRgOFw78Df0NGQ78DRkOGA79Df4NGg79DRoOGQ7+Df8NGw7+DRsOGg7/DQAOHA7/DRwOGw4ADgEOHQ4ADh0OHA4BDgIOHg4BDh4OHQ4CDgMOHw4CDh8OHg4DDgQOIA4DDiAOHw4EDgUOIQ4EDiEOIA4FDgYOIg4FDiIOIQ4GDgcOIw4GDiMOIg4HDggOJA4HDiQOIw4IDgkOJQ4IDiUOJA4JDgoOJg4JDiYOJQ4KDgsOJw4KDicOJg4LDgwOKA4LDigOJw4MDg0OKQ4MDikOKA4NDg4OKg4NDioOKQ4ODg8OKw4ODisOKg4PDhAOLA4PDiwOKw4QDhEOLQ4QDi0OLA4RDhIOLg4RDi4OLQ4SDvgNFA4SDhQOLg4UDhMOLw4UDi8OMA4TDhUOMQ4TDjEOLw4VDhYOMg4VDjIOMQ4WDhcOMw4WDjMOMg4XDhgONA4XDjQOMw4YDhkONQ4YDjUONA4ZDhoONg4ZDjYONQ4aDhsONw4aDjcONg4bDhwOOA4bDjgONw4cDh0OOQ4cDjkOOA4dDh4OOg4dDjoOOQ4eDh8OOw4eDjsOOg4fDiAOPA4fDjwOOw4gDiEOPQ4gDj0OPA4hDiIOPg4hDj4OPQ4iDiMOPw4iDj8OPg4jDiQOQA4jDkAOPw4kDiUOQQ4kDkEOQA4lDiYOQg4lDkIOQQ4mDicOQw4mDkMOQg4nDigORA4nDkQOQw4oDikORQ4oDkUORA4pDioORg4pDkYORQ4qDisORw4qDkcORg4rDiwOSA4rDkgORw4sDi0OSQ4sDkkOSA4tDi4OSg4tDkoOSQ4uDhQOMA4uDjAOSg4wDi8OSw4wDksOTA4vDjEOTQ4vDk0OSw4xDjIOTg4xDk4OTQ4yDjMOTw4yDk8OTg4zDjQOUA4zDlAOTw40DjUOUQ40DlEOUA41DjYOUg41DlIOUQ42DjcOUw42DlMOUg43DjgOVA43DlQOUw44DjkOVQ44DlUOVA45DjoOVg45DlYOVQ46DjsOVw46DlcOVg47DjwOWA47DlgOVw48Dj0OWQ48DlkOWA49Dj4OWg49DloOWQ4+Dj8OWw4+DlsOWg4/DkAOXA4/DlwOWw5ADkEOXQ5ADl0OXA5BDkIOXg5BDl4OXQ5CDkMOXw5CDl8OXg5DDkQOYA5DDmAOXw5EDkUOYQ5EDmEOYA5FDkYOYg5FDmIOYQ5GDkcOYw5GDmMOYg5HDkgOZA5HDmQOYw5IDkkOZQ5IDmUOZA5JDkoOZg5JDmYOZQ5KDjAOTA5KDkwOZg6kDaMN2Q3ZDdcN1Q3VDdMN0Q3RDc8NzQ3NDcsNyQ3JDccNxQ3FDcMNwQ3BDb8NvQ29DbsNuQ25DbcNtQ21DbMNsQ2xDa8NrQ2tDasNqQ2pDacNpA2kDdkN1Q3VDdENzQ3NDckNxQ3FDcENvQ29DbkNtQ21DbENrQ2tDakNpA2kDdUNzQ3NDcUNvQ29DbUNrQ2tDaQNzQ3NDb0NrQ1mDkwOSw5LDk0OTg5ODk8OUA5QDlEOUg5SDlMOVA5UDlUOVg5WDlcOWA5YDlkOWg5aDlsOXA5cDl0OXg5eDl8OYA5gDmEOYg5iDmMOZA5kDmUOZg5mDksOTg5ODlAOUg5SDlQOVg5WDlgOWg5aDlwOXg5eDmAOYg5iDmQOZg5mDk4OUg5SDlYOWg5aDl4OYg5iDmYOUg5SDloOYg5nDmgOaQ5nDmkOag5oDmsObA5oDmwOaQ5rDm0Obg5rDm4ObA5tDm8OcA5tDnAObg5vDmcOag5vDmoOcA5xDnIOcw5zDnQOdQ5zDnUOcQ52DncOeA54DnkOeg54DnoOdg57DnwOfQ57Dn0Ofg58Dn8OgA58DoAOfQ5/DoEOgg5/DoIOgA6BDoMOhA6BDoQOgg6DDnsOfg6DDn4OhA6FDoYOhw6HDogOiQ6HDokOhQ6KDosOjA6MDo0Ojg6MDo4Oig6PDpAOkQ6PDpEOkg6QDpMOlA6QDpQOkQ6TDpUOlg6TDpYOlA6VDpcOmA6VDpgOlg6XDo8Okg6XDpIOmA6ZDpoOmw6bDpwOnQ6bDp0OmQ6eDp8OoA6gDqEOog6gDqIOng6jDqQOpQ6jDqUOpg6kDqcOqA6kDqgOpQ6nDqkOqg6nDqoOqA6pDqsOrA6pDqwOqg6rDqMOpg6rDqYOrA6tDq4Orw6vDrAOsQ6vDrEOrQ6yDrMOtA60DrUOtg60DrYOsg63DrgOuQ63DrkOug64DrsOvA64DrwOuQ67Dr0Ovg67Dr4OvA69Dr8OwA69DsAOvg6/DrcOug6/DroOwA7BDsIOww7DDsQOxQ7DDsUOwQ7GDscOyA7IDskOyg7IDsoOxg7LDswOzQ7LDs0Ozg7MDs8O0A7MDtAOzQ7PDtEO0g7PDtIO0A7RDtMO1A7RDtQO0g7TDssOzg7TDs4O1A7VDtYO1w7XDtgO2Q7XDtkO1Q7aDtsO3A7cDt0O3g7cDt4O2g7fDuAO4Q7fDuEO4g7gDuMO5A7gDuQO4Q7jDuUO5g7jDuYO5A7lDucO6A7lDugO5g7nDt8O4g7nDuIO6A7pDuoO6w7rDuwO7Q7rDu0O6Q7uDu8O8A7wDvEO8g7wDvIO7g7zDvQO9Q7zDvUO9g70DvcO+A70DvgO9Q73DvkO+g73DvoO+A75DvsO/A75DvwO+g77DvMO9g77DvYO/A79Dv4O/w7/DgAPAQ//DgEP/Q4CDwMPBA8EDwUPBg8EDwYPAg8HDwgPCQ8HDwkPCg8IDwsPDA8IDwwPCQ8LDw0PDg8LDw4PDA8NDw8PEA8NDxAPDg8PDwcPCg8PDwoPEA8RDxIPEw8TDxQPFQ8TDxUPEQ8WDxcPGA8YDxkPGg8YDxoPFg8bDxwPHQ8bDx0PHg8cDx8PIA8cDyAPHQ8fDyEPIg8fDyIPIA8hDyMPJA8hDyQPIg8jDxsPHg8jDx4PJA8lDyYPJw8nDygPKQ8nDykPJQ8qDysPLA8sDy0PLg8sDy4PKg8vDzAPMQ8vDzEPMg8wDzMPNA8wDzQPMQ8zDzUPNg8zDzYPNA81DzcPOA81DzgPNg83Dy8PMg83DzIPOA85DzoPOw87DzwPPQ87Dz0POQ8+Dz8PQA9AD0EPQg9AD0IPPg9DD0QPRQ9DD0UPRg9ED0cPSA9ED0gPRQ9HD0kPSg9HD0oPSA9JD0sPTA9JD0wPSg9LD0MPRg9LD0YPTA9ND04PTw9PD1APUQ9PD1EPTQ9SD1MPVA9UD1UPVg9UD1YPUg9XD1gPWQ9XD1kPWg9YD1sPXA9YD1wPWQ9bD10PXg9bD14PXA9dD18PYA9dD2APXg9fD1cPWg9fD1oPYA9hD2IPYw9jD2QPZQ9jD2UPYQ9mD2cPaA9oD2kPag9oD2oPZg9rD2wPbQ9rD20Pbg9sD28PcA9sD3APbQ9vD3EPcg9vD3IPcA9xD3MPdA9xD3QPcg9zD2sPbg9zD24PdA91D3YPdw93D3gPeQ93D3kPdQ96D3sPfA98D30Pfg98D34Peg9/D4APgQ9/D4EPgg+AD4MPhA+AD4QPgQ+DD4UPhg+DD4YPhA+FD4cPiA+FD4gPhg+HD38Pgg+HD4IPiA+JD4oPiw+LD4wPjQ+LD40PiQ+OD48PkA+QD5EPkg+QD5IPjg+TD5QPlQ+TD5UPlg+UD5cPmA+UD5gPlQ+XD5kPmg+XD5oPmA+ZD5sPnA+ZD5wPmg+bD5MPlg+bD5YPnA+dD54Pnw+fD6APoQ+fD6EPnQ+iD6MPpA+kD6UPpg+kD6YPog+nD6gPqQ+nD6kPqg+oD6sPrA+oD6wPqQ+rD60Prg+rD64PrA+tD68PsA+tD7APrg+vD6cPqg+vD6oPsA+xD7IPsw+zD7QPtQ+zD7UPsQ+2D7cPuA+4D7kPug+4D7oPtg+7D7wPvQ+7D70Pvg+8D78PwA+8D8APvQ+/D8EPwg+/D8IPwA/BD8MPxA/BD8QPwg/DD7sPvg/DD74PxA/FD8YPxw/HD8gPyQ/HD8kPxQ/KD8sPzA/MD80Pzg/MD84Pyg/PD9AP0Q/PD9EP0g/QD9MP1A/QD9QP0Q/TD9UP1g/TD9YP1A/VD9cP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dRF1EXYRdxF3EXgRbxFvEXERcxFzEXURdxFzEXcRbxF5EXoRexF7EXwRfRF9EX4RfxF/EYARgRGBEYIReRF5EXsRfRF9EX8RgRF9EYEReRGDEYQRhRGDEYURhhGEEYcRiBGEEYgRhRGHEYkRihGHEYoRiBGJEYsRjBGJEYwRihGLEY0RjhGLEY4RjBGNEY8RkBGNEZARjhGPEZERkhGPEZIRkBGREZMRlBGREZQRkhGTEZURlhGTEZYRlBGVEYMRhhGVEYYRlhGXEZgRmRGZEZoRmxGbEZwRnRGdEZ4RnxGfEaARlxGXEZkRmxGbEZ0RnxGbEZ8RlxGhEaIRoxGjEaQRpRGlEaYRpxGnEagRqRGpEaoRoRGhEaMRpRGlEacRqRGlEakRoRGrEawRrRGrEa0RrhGsEa8RsBGsEbARrRGvEbERshGvEbIRsBGxEbMRtBGxEbQRshGzEbURthGzEbYRtBG1EbcRuBG1EbgRthG3EbkRuhG3EboRuBG5EbsRvBG5EbwRuhG7Eb0RvhG7Eb4RvBG9EasRrhG9Ea4RvhG/EcARwRHBEcIRwxHDEcQRxRHFEcYRxxHHEcgRvxG/EcERwxHDEcURxxHDEccRvxHJEcoRyxHLEcwRzRHNEc4RzxHPEdAR0RHREdIRyRHJEcsRzRHNEc8R0RHNEdERyRHTEdQR1RHTEdUR1hHUEdcR2BHUEdgR1RHXEdkR2hHXEdoR2BHZEdsR3BHZEdwR2hHbEd0R3hHbEd4R3BHdEd8R4BHdEeAR3hHfEeER4hHfEeIR4BHhEeMR5BHhEeQR4hHjEeUR5hHjEeYR5BHlEdMR1hHlEdYR5hHnEegR6RHpEeoR6xHrEewR7RHtEe4R7xHvEfAR5xHnEekR6xHrEe0R7xHrEe8R5xHxEfIR8xHzEfQR9RH1EfYR9xH3EfgR+RH5EfoR8RHxEfMR9RH1EfcR+RH1EfkR8RH7EfwR/RH7Ef0R/hH/EQASARL/EQESAhIDEv4RBBIDEgQSBRIGEgcSCBIGEggSCRIKEgsSDBIKEgwSDRIOEgkSDxIOEg8SEBIREhISExIREhMSFBIVEhYSFxIVEhcSEhIYEhkSGhIYEhoSGxIcEh0SHhIcEh4SHxIgEiESIhIgEiISIxIkEh8SJRIkEiUSJhInEigSKRInEikSKhIrEiwSLRIrEi0SLhIvEioSMBIvEjASMRIyEjMSNBIyEjQSNRI2EjcSOBI2EjgSMxI5EjoSOxI5EjsSPBI9Ej4SPxI9Ej8SQBJBEkISQxJBEkMSRBJFEkASRhJFEkYSRxJIEkkSShJIEkoSSxJMEk0SThJMEk4STxJQEksSURJQElESUhJTElQSVRJTElUSVhJXElgSWRJXElkSWhJbElwSXRJbEl0SXhJfEmASYRJfEmESYhJjEmQSZRJjEmUSZhJnEmgSaRJnEmkSahJrEmwSbRJrEm0SbhJvEnAScRJvEnESchJzEnQSdRJzEnUSdhIuEjUSdxIuEncSeBJ5EnoSRBJ5EkQSMRJ7EnwSfRJ7En0SfhJ/EoASTxJ/Ek8SRxKBEoISgxKBEoMShBKFEoYShxKFEocSiBI8ElISiRI8EokSihKLEowSjRKLEo0SjhKPEpASkRKPEpESkhIREpMSlBIREpQSlRKWEpcSmBKWEpgSmRKaEpsSnBKaEpwSnRKeEp8SoBKeEqASoRKiEqMSpBKiEqQSpRKmEqcSqBKmEqgSqRKqEqsSrBKqEqwSrRKuEq8SsBKuErASsRKyErMStBKyErQStRK2ErcSuBK2ErgSuRK6ErsSvBK6ErwSvRK+Er8SwBK+EsASwRLCEsMSxBLCEsQSxRLGEscSyBLGEsgSyRLKEsUSyxLKEssSzBLNEs4SzxLNEs8S0BLREtIS0xLREtMS1BLVEtAS1hLVEtYS1xLYEtkS2hLYEtoS2xLcEt0S3hLcEt4S2RLfEuAS4RLfEuES4hLjEuQS5RLjEuUS5hLnEugS6RLnEukS6hLrEuYS7BLrEuwS7RLuEu8S8BLuEvAS8RLyEvMS9BLyEvQS9RL2EvES9xL2EvcS+BL5EvoS+xL5EvsS/BL9Ev4S/xL9Ev8S+hIAEwETAhMAEwITAxMEEwUTBhMEEwYTBxMIEwkTChMIEwoTCxMMEwcTDRMMEw0TDhMPExATERMPExETEhMTExQTFRMTExUTFhMXExITGBMXExgTGRMaExsTHBMaExwTHRMeEx8TIBMeEyATIRMiEyMTJBMiEyQTJRMmEycTKBMmEygTKRMqEysTLBMqEywTLRMuEy8TMBMuEzATMRMyEzMTNBMyEzQTNRM2EzcTOBM2EzgTORM6EzsTPBM6EzwTPRP1EvwSPhP1Ej4TPxNAE0ETCxNAEwsT+BJCE0MTRBNCE0QTRRNGE0cTFhNGExYTDhNIE0kTShNIE0oTSxNME00TThNME04TTxMDExkTUBMDE1ATURNSE1MTVBNSE1QTVRNWE1cTWBNWE1gTWRPYEloTWxPYElsTXBNdE14TXxNdE18TYBNhE2ITYxNhE2MTZBNlE2YTZxNlE2cTaBNpE2oTaxNpE2sTbBNtE24TbxNtE28TcBNxE3ITcxNxE3MTdBN1E3YTdxN1E3cTeBN5E3oTexN5E3sTfBN9E34TfxN9E38TgBOBE4ITgxOBE4MThBOFE4YThxOFE4cTiBOJE4oTixOME40TjhOPE5ATkROSE5MTlBOVE5YTlxOYE5kTmhObE5wTnROeE58ToBOhE6IToxOhE6MTpBOkE6UTphOkE6YTpxOlE6gTqROlE6kTqhOrE6wTqBOrE6gToxOtE64TrxOtE68TsBOwE7ETshOwE7ITsxOxE7QTtROxE7UTthO3E7gTtBO3E7QTrxOnE60TsxOnE7MToROiE7ITthOiE7YTqxOqE7cTrhOqE64TphOsE7UTuBOsE7gTqRO5E7oTuxO5E7sTvBO9E74TvxO9E78TwBPBE8ITwxPBE8MTxBPFE8YTxxPFE8cTyBPJE8oTyxPJE8sTzBPNE84TzxPNE88T0BPRE9IT0xPUE9UT1hPXE9gT2RPaE9sT3BPdE94T3xPgE+ET4hPjE+QT5RPmE+cT6BPpE+oT6xPpE+sT7BPsE+0T7hPsE+4T7xPtE/AT8RPtE/ET8hPzE/QT8BPzE/AT6xP1E/YT9xP1E/cT+BP4E/kT+hP4E/oT+xP5E/wT/RP5E/0T/hP/EwAU/BP/E/wT9xPvE/UT+xPvE/sT6RPqE/oT/hPqE/4T8xPyE/8T9hPyE/YT7hP0E/0TABT0EwAU8RMBFAIUAxQBFAMUBBQFFAYUBxQFFAcUCBQJFAoUCxQJFAsUDBQNFA4UDxQNFA8UEBQRFBIUExQRFBMUFBQVFBYUFxQVFBcUGBQZFBoUGxQZFBsUHBQdFB4UHxQdFB8UIBQhFBwUIhQhFCIUIxQkFCUUJhQkFCYUJxQoFCkUKhQoFCoUKxQsFCcULRQsFC0ULhQvFDAUMRQvFDEUMhQzFDQUNRQzFDUUMBQ2FDcUOBQ2FDgUORQ6FDsUPBQ6FDwUPRQ+FD8UQBQ+FEAUQRRCFD0UQxRCFEMURBRFFEYURxRFFEcUSBRJFEoUSxRJFEsUTBRNFEgUThRNFE4UTxRQFFEUUhRQFFIUUxRUFFUUVhRUFFYUURRXFFgUWRRXFFkUWhRbFFwUXRRbFF0UXhRfFGAUYRRfFGEUYhRjFF4UZBRjFGQUZRRmFGcUaBRmFGgUaRRqFGsUbBRqFGwUbRRuFGkUbxRuFG8UcBRxFHIUcxRxFHMUdBR1FHYUdxR1FHcUeBR5FHoUexR5FHsUfBR9FH4UfxR9FH8UgBSBFIIUgxSBFIMUhBSFFIYUhxSFFIcUiBSJFIoUixSJFIsUjBSNFI4UjxSNFI8UkBSRFJIUkxSRFJMUlBRMFFMUlRRMFJUUlhSXFJgUYhSXFGIUTxSZFJoUmxSZFJsUnBSdFJ4UbRSdFG0UZRSfFKAUoRSfFKEUohSjFKQUpRSjFKUUphRaFHAUpxRaFKcUqBSpFKoUqxSpFKsUrBStFK4UrxStFK8UsBSxFLIUsxSxFLMUtBS1FLYUtxS1FLcUuBS5FLoUuxS5FLsUvBS9FL4UvxS9FL8UwBTBFMIUwxTBFMMUxBTFFMYUxxTFFMcUyBTJFMoUyxTJFMsUzBTNFM4UzxTNFM8U0BTRFNIU0xTRFNMU1BTVFNYU1xTVFNcU2BTZFNoU2xTZFNsU3BTdFN4U3xTdFN8U4BThFOIU4xThFOMU5BTlFOYU5xTlFOcU6BTpFOQU6hTpFOoU6xTsFO0U7hTsFO4U7xTwFPEU8hTwFPIU8xT0FO8U9RT0FPUU9hT3FPgU+RT3FPkU+hT7FPwU/RT7FP0U+BT+FP8UABX+FAAVARUCFQMVBBUCFQQVBRUGFQcVCBUGFQgVCRUKFQUVCxUKFQsVDBUNFQ4VDxUNFQ8VEBURFRIVExURFRMVFBUVFRAVFhUVFRYVFxUYFRkVGhUYFRoVGxUcFR0VHhUcFR4VGRUfFSAVIRUfFSEVIhUjFSQVJRUjFSUVJhUnFSgVKRUnFSkVKhUrFSYVLBUrFSwVLRUuFS8VMBUuFTAVMRUyFTMVNBUyFTQVNRU2FTEVNxU2FTcVOBU5FToVOxU5FTsVPBU9FT4VPxU9FT8VQBVBFUIVQxVBFUMVRBVFFUYVRxVFFUcVSBVJFUoVSxVJFUsVTBVNFU4VTxVNFU8VUBVRFVIVUxVRFVMVVBVVFVYVVxVVFVcVWBVZFVoVWxVZFVsVXBUUFRsVXRUUFV0VXhVfFWAVKhVfFSoVFxVhFWIVYxVhFWMVZBVlFWYVNRVlFTUVLRVnFWgVaRVnFWkVahVrFWwVbRVrFW0VbhUiFTgVbxUiFW8VcBVxFXIVcxVxFXMVdBV1FXYVdxV1FXcVeBV5FXoVexV5FXsVfBV9FX4VfxV9FX8VgBWBFYIVgxWBFYMVhBWFFYYVhxWFFYcViBWJFYoVixWJFYsVjBWNFY4VjxWNFY8VkBWRFZIVkxWRFZMVlBWVFZYVlxWVFZcVmBWZFZoVmxWZFZsVnBWdFZ4VnxWdFZ8VoBWhFaIVoxWhFaMVpBWlFaYVpxWlFacVqBWpFaoVqxWpFasVrBWtFa4VrxWtFa8VsBWxFawVshWxFbIVsxW0FbUVthW0FbYVtxW4FbkVuhW4FboVuxW8FbcVvRW8Fb0VvhW/FcAVwRW/FcEVwhXDFcQVxRXDFcUVwBXGFccVyBXGFcgVyRXKFcsVzBXKFcwVzRXOFc8V0BXOFdAV0RXSFc0V0xXSFdMV1BXVFdYV1xXVFdcV2BXZFdoV2xXZFdsV3BXdFdgV3hXdFd4V3xXgFeEV4hXgFeIV4xXkFeUV5hXkFeYV4RXnFegV6RXnFekV6hXrFewV7RXrFe0V7hXvFfAV8RXvFfEV8hXzFe4V9BXzFfQV9RX2FfcV+BX2FfgV+RX6FfsV/BX6FfwV/RX+FfkV/xX+Ff8VABYBFgIWAxYBFgMWBBYFFgYWBxYFFgcWCBYJFgoWCxYJFgsWDBYNFg4WDxYNFg8WEBYRFhIWExYRFhMWFBYVFhYWFxYVFhcWGBYZFhoWGxYZFhsWHBYdFh4WHxYdFh8WIBYhFiIWIxYhFiMWJBbcFeMVJRbcFSUWJhYnFigW8hUnFvIV3xUpFioWKxYpFisWLBYtFi4W/RUtFv0V9RUvFjAWMRYvFjEWMhYzFjQWNRYzFjUWNhbqFQAWNxbqFTcWOBY5FjoWOxY5FjsWPBY9Fj4WPxY9Fj8WQBZBFkIWQxZBFkMWRBZFFkYWRxZFFkcWSBZJFkoWSxZJFksWTBZNFk4WTxZNFk8WUBZRFlIWUxZRFlMWVBZVFlYWVxZVFlcWWBZZFloWWxZZFlsWXBZdFl4WXxZdFl8WYBZhFmIWYxZhFmMWZBZlFmYWZxZlFmcWaBZpFmoWaxZpFmsWbBZtFm4WbxZtFm8WcBZxFnIWcxZxFnMWdBZ1FnYWdxZ1FncWeBZ5FnQWehZ5FnoWexZ8Fn0WfhZ8Fn4WfxaAFoEWghaAFoIWgxaEFn8WhRaEFoUWhhaHFogWiRaHFokWihaLFowWjRaLFo0WiBaOFo8WkBaOFpAWkRaSFpMWlBaSFpQWlRaWFpcWmBaWFpgWmRaaFpUWmxaaFpsWnBadFp4WnxadFp8WoBahFqIWoxahFqMWpBalFqAWphalFqYWpxaoFqkWqhaoFqoWqxasFq0WrhasFq4WqRavFrAWsRavFrEWshazFrQWtRazFrUWtha3FrgWuRa3FrkWuha7FrYWvBa7FrwWvRa+Fr8WwBa+FsAWwRbCFsMWxBbCFsQWxRbGFsEWxxbGFscWyBbJFsoWyxbJFssWzBbNFs4WzxbNFs8W0BbRFtIW0xbRFtMW1BbVFtYW1xbVFtcW2BbZFtoW2xbZFtsW3BbdFt4W3xbdFt8W4BbhFuIW4xbhFuMW5BblFuYW5xblFucW6BbpFuoW6xbpFusW7BakFqsW7RakFu0W7hbvFvAWuhbvFroWpxbxFvIW8xbxFvMW9Bb1FvYWxRb1FsUWvRb3FvgW+Rb3FvkW+hb7FvwW/Rb7Fv0W/hayFsgW/xayFv8WABcBFwIXAxcBFwMXBBcFFwYXBxcFFwcXCBcJFwoXCxcJFwsXDBcNFw4XDxcNFw8XEBcRFxIXExcRFxMXFBcVFxYXFxcVFxcXGBcZFxoXGxcZFxsXHBcdFx4XHxcdFx8XIBchFyIXIxchFyMXJBclFyYXJxclFycXKBcpFyoXKxcpFysXLBctFy4XLxctFy8XMBcxFzIXMxcxFzMXNBc1FzYXNxc1FzcXOBc="],"goggles":[2464,[-0.090358,-0.035,-0.2013698],[0.1805375,0.06932,0.2403698],"0vAFgw7U+ded0hklLrAAA3nuvpmw1B7CTgwZJS6wAANF7ZyipLcxoQcZJjlGsAADn+/oi/S2xb+MviY6R7AAA+L0car21NvwijkZJS6wAAOs81yzxLer599dJjpHsAADpf1rpJvU9iqXJSY6R7AAA2z8Z600t4A/8j4mOkewAAP//7KN+dOGPqPrJjpHsAADxv6yloS2Y2c83yY6R7AAA5b5/3yz0z4Srb0kNkKwAANf+POFZLaiI9+ZJjlGsAADtuk2q2ebPaWDFyY6R7AAAw7sjJSamjXCGsAmOkewAAMR8BK8OZsG6MVcJjpHsAADxPhEtj2aH0FgQSY6R7AAAxz7mp9wmeloLdsmOkewAAPB9L6On5nbJI2ZJjpHsAAD3eNws1+AV6kVFiY6R7AAAzHm0pxzf9DEgsEmOkewAAMk6mvE3n9/6LhbJjpHsAADv/LHvnB+nEL4QyY6R7AAAxP1KKiEfV1qEtcmOkewAAPM7i6XBX4bJimZJjpHsAAD39seux5nr620FCY6R7AAAyzejaQQZrHHwcImOkewAAMH4jvMQ2Yi6bVaJjpHsAADe+rFxlhk/EPPRiY6R7AAA8fsNLBKY8prvtImOkewAAOg5hefJmRnJ6qYJjpHsAAD7NEUwjBQeLJWEyY6R7AAAyzUkav7Tv/K0cMmOkewAAPk11fT707/6b1ZJjpHsAADHOAYznlMP0UNSiY6R7AAA1zilbdESzpt+80mOkewAANk3FKmhEzLKACYJjpHsAADRMYoyBQ8/bf1ESY6R7AAA3DIuLGxOvjOncQmOkewAAP0y5rZYTox69RYJjpHsAAD0NOc1Ek3VkbtTSY6R7AAA/vVLL7mNbduf8gmOkewAANL0LqsmjdQKhOXJjpHsAADOrk0zT4rrb6LECY6R7AAA0W73LajKfXT8sQmOkewAAN6vuHeBSnh7AxYJjpHsAADxcU12jElGkfMUiY6R7AAA9DH3cOWI0lw3MEmOkewAAOQwjCyzyX4K7OVJjpHsAADN6sT0QoeOscdDyY6R7AAAwut3LorHIDaZMQmOkewAAPGrwvjPBtV74hXJjpHsAADKrbL3o0WLkc7WSY6R7AAA/+3k8itFPJxWLkmOkewAANvs5y2fBesLYSTJjpHsAADupyn07gU5NK/DSY6RrAAAzOenb2FEmbjIcImOkewAAM1oP/lTxH28pJXJjpHsAADKqVN4rMLxkUdYiY6R7AAA6OmQsyACaBzq60mOkewAAMno+u56QwDL9ePJjpHsAADSI7d1E4PD+SsDCY6R7AAAymPEb/ADJvvx7wmOkewAAMykKjnbQta+LZYJjpHsAAD/ZKn5AAFY0GgbiY6R7AAA96T285zAhB1XZwmOkewAAP0kRC8UwbaLpqJJjpHsAADIIDL1JENCAB7DCU5RrAAAyCARr/ACub/rLImOkewAAMggATomgkiAK1bJjpHsAADIIC55dIC3TfnfyY6R7AAAyCANdAAAG2KCYAmOkewAAMggPu89wOF1CGAJjpHsAAD/nGn01UPMR0bCCU5RbAAA/pwW757DH8PQ7kmOkewAAMxcCjnuwv4CFpUJjpHsAADX21d5UYFwsFxbyY6R7AAA1psEdBrAr+Gg50mOkewAAMobpC8BgZTzcaKJjpHsAADm2OP0cMUQjCHBiU5RbAAA7RhXLwbElkaFrwmOkewAAN4YCflxBF5ENhPJjpHsAADbluN4x0Mvb8tZCY6R7AAA4dZW852CZ+FnrAmOkewAAOrXMK6dAwcyuiSJjpHsAADLFVyzhIeqj1MBiY6R7AAA6VSQrm5G+whvrwmOkewAAMsUQTitRsWFtBNJjpHsAADpkpl4P4W9L+RXCY6R7AAAx5INculFKmF/70mOkewAAMeTKO3Axd2yXeYJjpHsAADMkdDykErtkerBiY6R7AAA0JECrU5KVonTbwmOkewAAOqQsLdcikQGlNNJjpHsAADMzsH3JslGcFAVyY6R7AAA0M4zsaSIzOGA8gmOkewAAPLPE+zYiUJyi2cJjpHsAADLzoIxRQ8tk9MByY6R7AAA/w2wa9UOmcrU7smOkewAANTNXDYvDrkHKdNJjpHsAADQy2T1qY3lcJWUyY6R7AAAxEqTcHnNe6G+88mOkewAAPtLuStPjcay7ueJjpHsAADjC7VvitQcVYKCCY6R7AAAy4rgamsTpAuFLomOkewAAN6KSjSOU/1HmVOJjpHsAADCiEo0MhML8RKUCY6R7AAA6sd1bpJS72Hr9YmOkewAAO9IoGnO0xXzJSgJjpHsAADnCTKtxVnZVzXCCY6R7AAAyEhaqLPZSMxrrgmOkewAANnHwnLemaFIFlPJjpHsAADuBboyJlk08XLTSY6R7AAAz0TiLNTY5WIn9wmOkewAANxGEmg7mOizfuhJjpHsAADoBwMsFKA52GwCSY6R7AAAxIZoJo/f1QzK7cmOkewAANWFznDBYC/IW5QJjpHsAADfQ75wKR+gMeoSyY6R7AAA+8KjauRfXSJH+ImOkewAAM5EGCY3n3yzhmjJjpHsAADyRbFp1ebOWeXCiY6R7AAAy8TTZJzmkI1irUmOkewAANyEeC6UJu9Ip1RJjpHsAADgAiDuGWaPMm+SSY6R7AAA+UEC6OBmV6KcucmOkewAAM8CvCPiJlI0AikJjpHsAADOxMgn5C3k2yWCyY6RrAAA5gPnYnZtnY3XbQmOkewAAPdDSqyzLeNI+lSJjpHsAAD3ASyr0+3jMqZRyY6R7AAAzoBL5qYtl6Ly+wmOkewAAOYBiSHXLas0dKkJjpHsAADCBJAlpvUV0TLAhklLrAAA2MOtoD508YhNcwZJS6wAAOoDEGp99Q5F+kzGSUusAADpAO6prDUr9tqKyY6R7AAAwAAMJEO1By8WPQmOkewAANgBS9+s9PP5bTDJThFsAADOB2/iXDuYTla/z2UlVApAAEev4k87M1/vxYnX2BQKQAtH/eebexdaQjSJ19gUCkAWR45n57uZTNS7jyTlFApANwbv4mg6hd/AGMoYmJQKQAsHcKgzOrXfSSYKmVmUCkA7hi/iTfroYBRQzWCg1ApAFYazqJb602S5Ek3hodQKQAlGL+Jau0Qk9j/PZSVUCkAghkQo4zt76tZFz2UlVApAEoav4kH7+DbLP89lJVQKQCDG0WhLe9N4XcEPZSVUCkAnCLGsubsY1g2wydfYFApAMYhVrMW7xspruA8k5RQKQDrIB+2RusAe2qYKWVlUCkAZB4JutXrVqCzVDWBgVApAI4dmroE7oG7oig9lJVQKQA/H0C3pe+44uUIPZSVUCkALyhJxKTt5UrFtSdfYFApAGInJ8XT7/gemtU7kJFQKQDpJtDICeznd7iXKWRlUCkA1SQ2zp7ssKtHXzeFhlApAAgkFM/N7nPJQjY9lJVQKQBOJYzKZ/Ag5cMMPZSVUCkArC+c0p3ulj8IqSdfYFApAO8uutPN8K4UKMw6jY5QKQDaLuzXC+0SdTWWKGFiUCkASy1c3qrtW7XyaTmKi1ApAI8set/Z74jWo0E9lJVQKQBhLSraa/EN6M8PPZSVUCkAujjt3MjvgTVYnCdfYFApABI4O9768dQJqcM8kpNQKQBbOLLiQO7EcieUJ2BhUCkAVjfH6enuFb4gdTmKi1ApAK42Fesb8XvjzEs9lJVQKQANN0/lo/Iv6xQSPZSVUCkA40Kd4hbx2SvvjidfYFApAFRCC+RJ8+f9zb08kpNQKQDzQpXomO8MccmRJ2BgUCkAdUL7703wETuTfjmKi1ApAOZBafGB8iDxlVU9lJVQKQDVQXHr//No7rYTPZSVUCkAoU1Q43bywd1NgCdfYFApACxN0OSs9Arz1cI8kpNQKQAaTkTpAfHkbzWPKWNkUCkAHk658MPxkEA9czmKi1ApAKlNOfL586AA7V49lJVQKQAwTUTsbfW78dYUPZSVUCkAY1j03tbzTdHIjidfYFApAAlYeeAP9sbpB8g8kpNQKQBAWbfka/JGb3WMKGJiUCkAw1n+6zjzCkaiaTmKi1ApAGlZgu1x9TgPLVI9lJVQKQCLWMDn3PZB9YMVPZSVUCkAl2LF1SX1dMakmidfYFApAFliQddg913hpM08k5RQKQDUYybbwvM4b4GJKGBhUCkA1GQD4pr01EvqYDmKi1ApAJZkf+PW9iobJ0c9lJVQKQBYYx7eOPgg+bUVPZSVUCkAtGtDyFD2ELxLpSdfYFApAJNrp8mO+FLZANQ8kpNQKQBNbQ/N9fTVb02GKGBhUCkAxm5A09j1TVKGWDeHiFApAKZupNQW+Oolpjw7kZJQKQANbdjPcfmM/UUVPZSVUCkAQXMzt0v3NrGyrydfYFApAEBzbLiL+U/Rjds8kpNQKQAwdS679vVXcciCJ2BhUCkAHXdhwOH29lkOUDWCg1ApABx3msEi+XMwtDE7kJFQKQAudZ+9d/qoAgMTPZSVUCkA33iLowj42qS6uidfYFApAP94fqRL+iDJ4OQ8kZJQKQAWe2+mtvatiw6BJ19gUCkAbH1Gqqj3emM3RzB2dlApAIt9Oavr+as7QCU7j5BQKQBVe1WoPPvjB50OPZSVUCkATnxfjoD4aZWGxydfYFApAIx8647E+rzAu/A8kZJQKQC1fuiPLvenhr6EJ19gUCkAWYH8kSD4xm/bPSdfYFApAJeBiJJk+rxIqxUnX2BQKQAxf/+QtvvdDGgIPZSVUCkAcH3DeLD4JoAZKCdfYFApAMV9w3j0+li4//8nX2BQKQDjf8N4V/cpgDh4J19gUCkAqoLDeEL4+n/iyydfYFApAP6Cw3iG+ohZ2v8nX2BQKQCLgMN43/vqENT/J19gUCkARHyrY5b4u5btNidfYFApAJ98BGPX+hrDAg8nX2BQKQCYfiViMff+h593J19gUCkARoH5Xw344G8KwCdfYFApAKGBUl9O+jFKBuknX2BQKQBOf9hgtPtMEDj2J19gUCkA13j2TzL4bKiYQydfYFApACV5pk5v+iXNPBonX2BQKQDneiJNvfaBjwt5J19gUCkARX3+SIT3/GMTtShjY1ApAJR9rkfA+TE9OdcpZGVQKQCDe4JKNftDDZjtJ2BgUCkASHOEPoj3nbdlTydfYFApAHhzoDy++XjWnyInX2BQKQD/dLg6AfY5lkR8J19gUCkA5nYHNa/2Olv8qipnaFApABZ3IzPk+Cwx+scqZ2hQKQBfdfA2bPp6CEvmKGBhUCkA0Gs7MJ720cU8WydfYFApANdr5y3M+C3f6yg7j5BQKQAmbcwrBvVvZB1/J19gUCkAg24HJZr1ulSroSlkZVApAIpusiLI9y8lu7kpZGVQKQA0bSInYfmJAkjgMHR1UCkAx2LvJYH1UdQFaCdfYFApAJ9iTiOm93fnry08k5RQKQC+YyIh2PNTYgV6KGJiUCkAjWS0GVT00E/hmDB2d1ApAGVkExd69koYLKs3hodQKQBuY+AbIvgJ/JfdO4+QUCkAolg/ID70o+QMdzmLjFApAEpYcR1b9pnvTDE9lJVQKQA/WU0bhvKWYQh1KWNjUCkAglmNE+zyCUxNkDWBglApAClZvxAJ9SoJv5o9lJVQKQCNWLEVwfYP9nrdO5CRUCkA6E2KH+fyFBjVdjmLjFApAF9NqRz99OL3+DM9lJVQKQAvTp4aIvHbYTtwKWRkUCkA603SEnLxHkmLhzeFhlApAGJN8Q+H8+r2PJc9lJVQKQAbTd0UTfWQ8DjePZSVUCkAKkPgI5Dx9CI7ZzmLjFApAG9CBSGe868AMDU8kpNQKQAfQyIfvu/vYpFrKGFhUCkAWUKIF/nvcLfRgTeFhlApAJ5BrRQG8jDnTaI9lJVQKQCpQWwZ2fNY66PfPZSVUCkA+TgILUvw9yxoWTiIiVApAAw4SypR8gEJ2i48kpNQKQChOJ0obO7FZO9mJ2BgUCkAXDd1IZLu1LB9ijJ7e1ApAG82uB6Y8EfZbaw9lJVQKQDHNiMjd/Ix5rjhPZSVUCkA3y+AOirvETf1SziIiVApAL8u/Dcn8UUQISg8kpNQKQA9L5I2Pu1vZzliJ19gUCkAfC0hMFDt6akqkjJ7e1ApAFwsnS1N777Lm7Y9lJVQKQD+LIsxOfHm4JfkPZSVUCkAUiiDSzvuNkKaPTWCg1ApAAAnW0kw8MgWmyA8k5RQKQBuJ0RIROwea1FdJ19gUCkANyXdQkHsN6I4mTSAgFApAOQjtUA17lG9y8E9lJVQKQDJJPRDLfBJ24joPZSVUCkAtCIbX43t8U6qLTWCg1ApADAheV1475oczBc8k5RQKQCYIcJciusmcChYKGJiUCkA+h7HWHPrKZnKnzSAgFApAHcdJlde7XOtd849lJVQKQCSHn9ZYe831f7tPZSVUCkAQR80dCftI2QBHDSAgVApAJUdS3MJ7xEmgg08k5RQKQADHvdyGuuRdyBXKGJiUCkAGhvRcPDqa44YqjJ6e1ApAG4Z6G/S7MybuuM9lJVQKQCsGiVx3+7Y0jP2PZSVUCkAUue/iXDuLz6fAD2UlVApABvov4k87Nt/hhU7kJFQKQC75j2jdOwXZ1gtO5CRUCkA8eVGoqPuCDmhDT2UlVApAPblv4mg6nV/6KInX2BQKQCy5Puhzuqmc2pkKWNjUCkAB+O/iTfrpICFuShhYlApAN/hwZ9W61mMabUnX2BQKQA+4r+Jau1wlt//Oo6PUCkAFeHKnoXtxq0w5zqOj1ApAGTkv4kH773jnQA8kpNQKQAe4wygK+9L6vv0PJKTUCkAqeLqugPtD1QHPDuQkVApAPrhA7kq7/cv3Rc9lJVQKQDa4Je4T+sxaU1pKWVmUCkAXN5dtMHrxpVcrSdfYFApAKzddrLo7Ui8LNQ6jo9QKQB738m0nO/x7VXrPJOUUCkAJ9x5z97tqEMHST2UlVApAKjbycz772EnWh89lJVQKQCj2l3MHOxwYKlvKGFiUCkAoNiTxnbszpyppShiY1ApACHY5MOS7i7JwsM6jo9QKQCl2f/GVfAt8wbjPJOUUCkAmNPr3/vuBzSwVT2UlVApAFfTqNwM8WEfwyQ9lJVQKQBk0k3cKu0eWQZ3Mnp7UCkA7tBu1Wvt+qFjnihiY1ApAK3QK9J878fVHbQ6jo9QKQDh0cnVTfGc+fXbPJOUUCkAccmJ60nwlCM2Yz2UlVApAHLJ5udP8uAXqSg9lJVQKQCLyKPna+7cUjZ/NICAUCkApscb4JTuuqV6lydgYVApAKfHedya8EPjpqM6jo9QKQCNyF7gePIGAZXWPJOUUCkAM77c8bnxTBA1cz2UlVApAHi+Be6086cQcys9lJVQKQCXvdvt0O/YrJp4NICBUCkAP70B5uLvX6jHkCdfYFApAIS9KuLd8TzzW5A6jo9QKQAgvivmxvNKCMHWPJOUUCkAabKn8jvzc/jFdz2UlVApAPGyvu4r9W8JXi09lJVQKQATsq3uR/Elq2ZxNICBUCkARLLK5kPxE6oXiidfYFApAMyy4eI08zQIkIc7j5BQKQAjs9vmKPXhDvjXPJKTUCkApabp7bv0/+fEYz2UlVApAG+nD+qi9uYBfS49lJVQKQCPphXqvfLJqMZqNYCBUCkARado4qXy3aoygydfYFApAA+ojt6L9DwcAZg7j5BQKQAkqGHiivYJFQDaPJKSUCkAdJvb4yn2KNsnVDySk1ApAIGcMOAF+D36fio9lJVQKQCdm0zgIfS+pWJkNYKDUCkA0pwT2fXz/1fmgydgYVApAN+dadXR9d4r06Q7kJFQKQC2nffY2ff9GtDcPJGSUCkAYJHy1HT34M9gRjuQkVApAK+Sm9FF+WLzoyQ9lJVQKQDEkcrRYvXZofBdNYGCUCkAdpNMyyL1oV01iihiY1ApAMWU9cfz9qk5FrAnX2BQKQBilB3LBPn0IIbgPZSVUCkA6YjWwYv45MTaODuQkVApAHmKAL9R+iLt9h09lJVQKQCBiT2/cPbGnC1XM3x9UCkAqYvNuRv2GGTAjyhhYVApADmN9rbh9zFHCLsnX2BQKQChjJC5/PkeJ2XlPZSVUCkAe4Jhq2H5GrkpKjeGh1ApAEeEQakd+3jn/xU9lJVQKQA/g4GpPvf7leNPK2lpUCkAzoWCpdb2vWt4lCdfYFApAJqHYqOR+ORVwcYnX2BQKQDXhkKltPqeLdnrPJOUUCkAc36bkuz5EatfGCdfYFApAG+AcJGd+6XiMgw9lJVQKQBRf5+RwfevjPZHJ19gUCkAK4J4j0j37nQTmCdfYFApACeETI75+K1nqdQnX2BQKQBJg0iPI/uBNH/0PZSVUCkAFX3DeCH6VJje/ydfYFApACl/w3jK+0nfAwAnX2BQKQD0fcN48vclgFXAJ19gUCkA6IDDeGz39X8ImidfYFApAP2Cw3gV+d9/1xgnX2BQKQAdgsN4RPuKOyAAJ19gUCkAe35FX/75p60u5ydfYFApAIeAimCi+7bk4fMnX2BQKQBBfzpgzvfVjTW5J19gUCkAE4JzYkL3O3WjaidfYFApAB+EuGPn+EdnGy4nX2BQKQBZg8NiF/uZNY8MJ19gUCkAk4KcR4L5z73o1CllZlApAHSEEUon+2vrVOooYWJQKQAqg1xJVPcDmTaxJ2BhUCkAoYWTTcz2omxncCdfYFApAIKHCVBw+BVVNT4nX2BQKQDrhkhOnvq1LgIXJ19gUCkAGYkRM7b4q8ujxStoaFApALWKfjZf+try8uIoYWJQKQB1iWY1jfbVofGoKWVlUCkAbYspOw324WXUdidfYFApAAmNlj629+JFA0wnX2BQKQCtjEE83/lYJ3ofJ19gUCkAq5GjIqf30tiGtypmZlApAPWSwiZX+aT6Q90wdHVQKQDJkVglg/W5qLigKWNkUCkAMZMsLBD1m2CtfSdfYFApAHqUSzDA9tc3HVknX2BQKQBclJYt4/jQHzUmO4+QUCkA1JsIF2P2heYtqTeGh1ApAMecmBsb+JICa9o5i4xQKQC3m/EZRfQnrpKYM3t8UCkAjJxqId/z/KB5eydgYVApAH+d+iWX9ZQpw2YnX2BQKQCcnREjtfc2GIsrPZSVUCkAE6e3EPv0P/YUmT2UlVApAK+ngxW89nMJpts9lJVQKQC+prQT4/KJslWQN4WGUCkABKd7G4vyV6CNdShgYVApAKGnRyBM9J0Zb3Y4iIlQKQD2p0odZPZvEM4vPZSVUCkA3bLuD4Hz+wgdlj2UlVApACSzyBRK9VYPdN09lJVQKQBTsuMSbvEptqmHN4WGUCkAEbKzGiTx9Z5XcChiYlApAFmyjR/u8hjp8nY4iYlQKQDispgcAfU9CDgzPZSVUCkAor6uFAfyzBhyoj2UlVApAJa+bxnZ850Uvd89lJVQKQDnvYUX+e99SOWBN4WGUCkAIb0eH73v9ZycaylkZVApABW94COP8eXcP2c4iYpQKQDQvQghnfM8/0Q1PJOUUCkA0sm8HqHwdyZ1rT2UlVApAHXJPSN78pIZjOI9lJVQKQDpyF8hl+6QTv2KNYCBUCkAoseDKGjuV5oxZyllZVApAEXHBC1C8PXRrVk4iYpQKQAvyGEqTPJ19oIvPJOUUCkA5tOkLV7vdTNUuD2UlVApADjTuTFA8WMeBuY9lJVQKQDR0vovWe0VVUeTNYCBUCkADdFkNjbtA5f+YilkZFApAF/QeToZ7yDHzEwnX2BQKQB00SM4HvGG7jgpPJOUUCkAXty+QFDu7kAcxD2UlVApAGHbMEQ68Cwjauo9lJVQKQAh26lCT+yEXDebN4WGUCkA6NgHSDfs05IAXyhjY1ApAOvXeksg7l27fT8nX2BQKQAo2Y5JIvAJ5/8hPJOUUCkAzOIvV4XtLFAl0j2UlVApAIjhv1l17+QnCfA9lJVQKQBv4ZBYhut7ZRSjNICBUCkAzt6BXHbrnY1UWyhiY1ApAIrdEV9l7V6tgjAnX2BQKQDn3rBdZe/F30wZO4+QUCkA1ObvbwntGGW74DuQkVApAFjlVXH77rQvr/Y9lJVQKQBk5ahwCuskcY6nNYGCUCkAeOLHcv7q1YetVChhYVApAPzgLXTw7O6dMxsnX2BQKQBs4nRz7+413BYOO5CRUCkANxK/ifHNFIDBQBklLrAAA+YQv4mX2JWLHwAZJS6wAANsEr2lwNiFoyUaGSUusAADtRMgpRrOkpGgShklLrAAA+oW5r852Wy1Hi0mOkewAAMaGLW+k84zn6RUJDdDsAADJx7r1vzZicS4PCY6R7AAAy4fNNVWzxqq2V4lOUWwAAPFJ6Tp/9qf0uNKJjpHsAADlyh+51nQCLNgaSY6R7AAA0ozIfc13APh+VgmOkewAAPcM6j0j9GAum50JjpHsAADIUC1/o/dI/FaaCY6R7AAA2xACPzp0nw/pX8mOkewAAOlTf//+97RBMRxJjpHsAADpU1A/VXU60XAdCY6R7AAAypb7vpn4BgWjmEmOkewAAPfWkD4wdUTTPBrJjpHsAADAGjC78HhKCQDVCY6R7AAA25nSe0a1y1SUWQmOkewAAOFcw3f9+LfMG1HJjpHsAADs3Ln3FHYh1hCXSY6R7AAAyN9o8n644Y9jTojNUCwAAMcfOzHVNmSX1FWJjpHsAADYISYsL3kZUsNLBklLrAAAzCDZ68X2u1nK08lOEWwAAPeiC2VNuVYXOYZIzVBsAADloeRlJDaanKoRyU5RbAAA2SKw3hf5edz4P8lOEWwAAMTicN4udrwfxvAJjlGsAAD3ojFXDbln1tV5SQ3Q7AAA5aHYl2Q2upxK7glOUawAANghJxCveSUSQjSGSUusAADMIPNQxfaqGYFsCQ3Q7AAAyN9lyv641A6JMIgMTywAAMcfE0tVNmSXeynJThFsAADhXPeGPfi/yuusyU4RbAAA7NyAxtR2AFW6J8mOkewAAMAaGELweFBHT6lJjpHsAADbmfaDRrXV0/ElyY6R7AAAypbzQNn4JYMZ5UmOkewAAPfWnoGwdUdSRSPJjpHsAADpU2DAvvemPiUkCY6R7AAA6VNQgVV1ABDPYUmOkewAAMhQJQHj93u51GgJjpHsAADbEBCCunS5bwGhiY6R7AAA0ozvxI13EPajK0mOkewAAPcMzkVj9HXtmOQJjpHsAADxSd1I//a0c3iuSY6R7AAA5comyVZ0PGv95kmOkewAAMnHt84/NlbwYfGJjpHsAADLh+VOlbPyqcpoyY6R7AAA+oW6lE52aGzxtQlOEWwAAMaGBtTk87MnUusJThFsAADbBJVbcDY0qKf5hklLrAAA7UT8W0azgWRnrUZJS6wAAP5Fr+JgOfrpxgAJjpHsAADWBjroqnnE7bXEyY6R7AAA2McZroi6DvCVyMmOkewAAPnIgTP5eh4zWAwJjpHsAADjyu73+jpi9gAPCY6R7AAA+01tuse6xvk90YmOkewAAN7QVryeOzv8OpRJjpHsAADpU1S8+TtJwBiXSY6R7AAA89Zku5Q7xkP6FEmOkewAANeZVfkqvBwG2ZHJjpHsAADu28k1eDxdib+PCU5RbAAA2N4vMHj8hIx6zEkN0OwAAPnfhirpvMTPDwlGSUusAAD8oJbkh/0eEh7FRklLrAAA1GEw3hI9MdX5f8ZJS6wAAPygpdfH/TuR8/pGSUusAAD534cSKbzkzr02BonL7AAA2N4fjPj8j0u98obKTKwAAO7b8ci4PH4IYe+GigxsAADXmXMFqrw8hTBsiM0QLAAA89ZKBBQ7zIG3KYmOkewAAOlTS8P5O0U9rqpJjpHsAADe0HvE3jsIulgtCY6R7AAA+01Kx4e60LeRL4mOkewAAOPK14t6Olo1BfIJjpHsAAD5yLGQOXo1cqE0iY6R7AAA2Mcalci6NbAWt4mOkewAANYGCdwqeeXtdHsJjpHsAADexu/idPsys8MABklLrAAA70c06D87ObTkgkZJS6wAANyIFK2de2j2OMRGSUusAADbCYnyTjuzd0TGRklLrAAA14uYtg770rjXR8ZJS6wAAPhNz7jcvAu6QYlGSUusAADe0Iw6cvxte8+KhklLrAAA6VN7Ok38zD3FC8ZJS6wAAPPWGjlo/QPAGkzGSUusAADaWPf2/31WQkZLxklLrAAA+xsys0z9+cRlCkZJS6wAAPedN+7NvjsGaUiGSUusAAD2HoEp/n4jCHmGRklLrAAA45+Q5By+dEorg4ZJS6wAAPQf8N4m/mDL+3/GSUusAADjn6vYXL5oCi98BklLrAAA9h6MEz5+LAgmeQZJS6wAAPedFo5NvjwF+PaGSUusAAD7GwgKjP3fg4z0xklLrAAA2ljRB/99V0ESc0ZJS6wAAPPWFIZo/Qd+hPOGSUusAADpU2WGDfz4fEN0xklLrAAA3tCGh3L8UDrPdgZJS6wAAPhN6MmcvC15YvdGSUusAADXi63NDvv2+AD4xklLrAAA2wmo0Y47mHc0ugZJS6wAANyIH5bde0R2EvvGSUusAADvRw+cvzs1NPf9hklLrAAA7gev4nT7G816f8lOESwAAPlH1Kf/OwbLVzvJThEsAADXiNjs3XtGSRJ4iY6RrAAA/Uo8MQ47nwa1NckN0OwAANjMBnTO+9BEGzPJDdDsAADSTkn3XLwTwW1yCU4RbAAAzRDmeLL8RH6C8klOUWwAAOlTSrjN/P88JbOJTlGsAADFljR3qP0mOlA1CY6RrAAAwFiyNX99VHjE9omOkewAAPnaoHIM/fF3SzgJjpHsAADVXKotzb4s9i85iY6RrAAA+13FaT5+PTTBO4mOUawAANle8KOcvlxz1H2JjlGsAADknzDeJv5KMsNABklLrAAA2V7MGNy+drPAgoZJS6wAAPtdx9P+fjz1N8SGSUusAADVXKRPTb4iNrfGhklLrAAA+dqaS8z96fgHiIkNkKwAAMBYlsl/fVg57koJDZDsAADFljpH6P03e7QLiU4RLAAA6VNWB8382r3eTQkN0OwAAM0Q7Ejy/GDAWI4JDdDsAADSTm6LHLwkQtCMyQ3Q7AAA2MwADo777sUEi0kN0OwAAP1KNlKOO5UHYUlJDdDsAADXiNtXnXtmCUaHCQ3Q7AAA+Ufv3P87KctAhAkN0SwAAMjIL+JkejUf+39JThEsAADRyGqnrrobmPn4SU4RbAAA6UkG7Iz6SNP0s0lOESwAAMRKhjD9ul9Pkq9JThEsAADRTHJ0PnqOC8TriU4RLAAA+Y5fdov7LcflZ4lOEWwAAOFQ7ffie09DhGNJThFsAADpU004PXu1PYRiCU4RbAAA8ZX79th8KTleZklOEWwAANkYR7TuvGM17WnJThFsAADBWoyxvHym8q6tCU4RbAAAzpx0LX083C97cElOUWwAAOmdsyit/SUrsbQGSUusAADA3oajjD1tpuU4xklLrAAAyd7w3hZ9S2ABwEZJS6wAAMDethjMPXEnHEdGSUusAADpnZnULf0JbG/MRklLrAAAzpxaT/089bBbUIjNUGwAAMFarkx8fIe0b5RIzZCsAADZGEFKLrxnOBTYSQ3Q7AAA8ZXyyJh8Any6XIlOEWwAAOlTU0i9e4WCet3JThFsAADhUOTJontcRqLZiQ3Q7AAA+Y5ZC8v7KIoX1gkN0OwAANFMVA8+eqgNW9LJDdDsAADESqxTPbpz0JWPiQ3Q7AAA6UktV8z6ahRoC8kN0OwAANHIWh0uuh3ZAodJDdDsAADeBa/ifHN8n84tCM2QrAAA9oXJ6MazrN1a68lOUawAAPvG9u6k86sbC+qJjpHsAADgSKsz1bPpGR3pCY6R7AAAz4rj+BZ0HVdPp4mOUawAAO0Narsj9H8VnSXJjlGsAADXkFi8+nSFlHvjyY6RrAAA6VNYfRV1KZLYYcmOkawAAPsWZrvwdUFt52CJjpGsAADlmVL5RrX/bFLjCY5RrAAAwxw99VR2OurJpUmOUawAAPJeGTCVNmBpHudJTlGsAADXH+NqxfaR5t8pSU4RbAAA3CDl5KQ2nuPQ60mOkewAAPThMN4udoVgE1LJjpHsAADcINbX5DaCZA4UyY5RrAAA1x/p0cX2q+c01slOEWwAAPJeNYyVNnUpgVlJjpGsAADDHDzIVHY/a7KbiU4RbAAA5Zl2BUa14a1NXklOUWwAAPsWSAPwdUkSdN7JTlFsAADpU0hDlXUb06mciY5RrAAA15B6BLp0ulTJGsmOUawAAO0NTcdj9GbWbpkJjpHsAADPiuLLFnQo18HXyY6R7AAA4EiHkBWzzNmzFkmOkewAAPvG/VWk86NbeFUJjpGsAAD2hfrbxrOBnY1UCU4RLAAAwnuv4nxzex/wUAZJS6wAAOL7CClGs5ubqBKGSUusAAD1O29pcDYe1wlGhklLrAAA1rvv4mX2Gt0HwAZJS6wAAMm6LW+k87NYKRUJThFsAADVunmvznZlEoeLSY6R7AAAxHhNNVWz+ZV2V4lOUWwAAMZ4uvW/Nl3O7g8JjpHsAADqNd+51nQ+ExgaSY6R7AAA3rYpOn/2mEt40omOkewAANkzKj0j9GARW50JjlGsAAD9swh9zXc/R75WCY6R7AAA9S/CPzp0oTApX8mOUawAAMfwLX+j93dDlpoJjpHsAADm7JA/VXUFbrAdCY6R7AAA5uy///73i/7xHEmOkewAANhpUD4wdXts/BrJjpHsAADFqXu+mfg6OmOYSY6R7AAA9KYSe0a19OtUWQmOkewAAM/mMLvweHY2wNUJTlGsAADjY3n3FHYeadCXSY6R7AAA7uMDd/34iHPbUclOEWwAAMkhOzHVNluoFFWJjpHsAADHIOjyfrjesKNOiM0QLAAAw99Z68X2hOYK08lOEWwAAPge5iwveSbtA0sGSYvsAADqniRlJDalo2oRyU5RbAAA2J3LZU25aij5hkkNkKwAAMtd8N4udoQgBvAJTlGsAAD3HXDeF/lGYzg/yQ2QrAAA6p4Yl2Q2haOK7glOESwAANid8VcNuVhpFXlIjRAsAADD33NQxfaWJkFsCQ3Q7AAA+B7nEK95Gy2CNIZJS6wAAMkhE0tVNluouynJjpHsAADHIOXK/rjsMUkwiEzPrAAA42NAxtR2P+p6J8mOkewAAO7jN4Y9+IB1K6zIzVBsAAD0pjaDRrXqbDElyY6R7AAAz+YYQvB4b/iPqUlOEWwAANhpXoGwdXjthSPJjpHsAADFqXNA2fgavNnlSY6R7AAA5uyQgVV1AC9PYUmOkewAAObsoMC+95oB5SQJjpHsAAD1L9CCunSG0MGhiY6R7AAAx/AlAeP3RIYUaAmOkewAANkzDkVj9EpSWOQJjpHsAAD9sy/EjXcvSWMrSY6R7AAA6jXmyVZ0A9Q95kmOkewAAN62HUj/9ovMuK5JjpHsAADEeGVOlbPNlgpoyU4RbAAAxni3zj82aU+h8YmOkewAAMm6BtTk840YkusJDZCsAADVunqUTnZX0zG1CQ2Q7AAA4vs8W0azvtunrUZJi6wAAPU7VVtwNguXZ/mGSUusAAD6Ofroqnn7UnXEyY6R7AAA0bpv4mA5xVYGAAmOkewAAPc42a6IujFPVcjJjpHsAADWd0Ez+XoiDJgMCY6R7AAA7HUu9/o6XUnADwmOkewAANTyrbrHuvlG/dGJjpHsAADxb5a8njsEQ/qUSY6R7AAA5uyUvPk7dn/Yl0mOkewAANwppLuUO/n8OhRJjpHsAAD4ppX5KrwkORmRyY5RrAAA4SQJNXg8YrZ/jwlOUWwAAPch7zB4/LuzusxJDdDsAADWYEYq6bz7cM8JRklLrAAA059W5If9Ii3exUZJS6wAAPve8N4SPQ5qOX/GSUusAADTn2XXx/0ErjP6RklLrAAA1mBHEim823F9NgaJzCwAAPch34z4/LD0ffKGykysAADhJDHIuDxCN6HvhsoMbAAA+KazBaq8A7rwbIgMTywAANwpigQUO/O+dymJThFsAADm7IvD+Tt7Am6qSY6R7AAA8W+7xN47N4WYLQmOkewAANTyiseHuu+IUS+JjpHsAADsdReLejpmCsXyCY6R7AAA1ndxkDl6Cs1hNImOkewAAPc42pXIugqP1reJjpHsAAD6OcncKnnaUrR7CY6R7AAA4Pj06D87BoskgkZJS6wAAPF5L+J0+w2MAwAGSUusAADzd9StnXtXSfjERklLrAAA9PZJ8k47jMiExkZJS6wAAPi0WLYO++2HF0fGSUusAADX8g+43Lw0hYGJRklLrAAA8S9MOnL8UsQPioZJS6wAAObsuzpN/PQCBQvGSUusAADcado5aP08f9pMxklLrAAA9ec39v99af2GS8ZJS6wAANUk8rNM/cZ7pQpGSUusAADYovfuzb4FOalIhklLrAAA2iFBKf5+HTe5hkZJS6wAAOygUOQcvkv164OGSUusAADcIDDeJv5fdDt/xklLrAAA7KBr2Fy+WDXvfAZJS6wAANohTBM+fhQ35nkGSUusAADYotaOTb4EOjj2hklLrAAA1STICoz94LxM9MZJS6wAAPXnEQf/fWj+0nNGSUusAADcadSGaP04wUTzhklLrAAA5uylhg38x8ODdMZJS6wAAPEvRody/HAFD3YGSUusAADX8ijJnLwSxqL3RklLrAAA+LRtzQ77yUfA+MZJS6wAAPT2aNGOO6fI9LoGSUusAADzd9+W3Xt7ydL7xklLrAAA4PjPnL87Cws3/YZJS6wAANb4FKf/Ozl0lzvJTlFsAADiOG/idPskcrp/yU4RbAAA+LcY7N17efbSeImOkewAANL1/DEOO6E5dTXJjpHsAAD3c8Z0zvvv+9szyY5RrAAA/fGJ91y8LH6tcgmOUawAAMMvZniy/HvBQvJGSUusAADm7Iq4zfzBA+WziU5RrAAAyqo0d6j9GgWQNQlOUWwAAM+nsjV/fWvHBPaJTlFsAADWZWByDP3OyIs4CU5RbAAA+qNqLc2+E0nvOYmOkawAANTiBWk+fgMLATuJjpHsAAD24TCjnL5jzBR9iU4RbAAA66Dw3ib+dg0DQAZJS6wAAPbhDBjcvkmMAIKGSUusAADU4gfT/n4DSvfEhklLrAAA+qNkT02+Hgl3xoZJS6wAANZlWkvM/dZHx4iJThEsAADPp5bJf31oBi5KCU4RLAAAyqo6R+j9CMR0C4lOESwAAObslgfN/OWCHk0JThEsAADDL2xI8vxff5iOCQ3RLAAA/fGuixy8G/0QjMlOESwAAPdzwA6O+9F6xItJjpGsAADS9fZSjjurOKFJSY6RrAAA+LcbV517WjaGhwlOEWwAANb4L9z/OxZ0gIQJThFsAAD+d6qnrrokpzn4SQ3RLAAAx3gv4mR6CyA7f0lOESwAAOb2xuyM+ndsNLNJDdEsAADL9YYw/bpg8FKvSU4RLAAA/rOydD56sjQE64lOESwAANaxn3aL+xJ4JWeJThEsAADu7y334ntw/ERjSU4RLAAA5uyNOD17iwJEYglOESwAAN6qO/bYfBcGnmZJThFsAAD3J4e07rxdCi1pyU4RbAAAzuWMsbx8mU1urQlOEWwAAMGj9C19POQQu3BJThEsAADmonMorf0bFHG0BklLrAAAz2GGo4w9UpklOMZJS6wAAMYhcN4WfXTfwcBGSUusAADPYbYYzD1PGNxHRklLrAAA5qJZ1C39NtOvzEZJS6wAAMGj2k/9PMqPm1CJDZCsAADO5a5MfHy4i6+USQ2QrAAA9yeBSi68WQfU2EkN0OwAAN6qMsiYfD3DelyJDdDsAADm7JNIvXu6vbrdyQ3Q7AAA7u8kyaJ7Y/li2YkN0OwAANaxmQvL+xe119YJDdDsAAD+s5QPPnqYMpvSyQ2Q7AAAy/WsUz26TG9Vj4lOESwAAOb27VfM+lYrqAvJThEsAAD+d5odLroiZsKHSU4RLAAA2boJ6Mazk2Ka68kNkKwAAPI6b+J8c0OgDi0JDZCsAADUeTbupPOVJMvqiU4RbAAA77drM9Wz1ybd6QlOEWwAAMC1Y/gWdCLoj6eJThFsAADi8qq7I/RBKl0lyU5RbAAA+K+YvPp0uqu748lOUawAAObsmH0VdRatGGHJjlGsAADU6aa78HV+0idgiY5RrAAA6qaS+Ua1wNOS4wmOUawAAM0kPfVUdgVVCaVJjlGsAADd4dkwlTZf1t7nSU4RbAAA+SAjasX2rlkfKUlOUWwAAPPfJeSkNqFcEOtJThFsAADbXvDeLna639NSyU4RbAAA898W1+Q2vdvOFMlOEWwAAPkgKdHF9pRY9NbJThEsAADd4fWMlTZLFkFZSY6R7AAAzSQ8yFR2ANRym4mOkewAAOqmtgVGtd6SjV5JjpHsAADU6YgD8HV3LbTeyY6RrAAA5uyIQ5V1JGxpnImOUawAAPivugS6dIXrCRrJTlGsAADi8o3HY/RZaa6ZCU5RbAAAwLViyxZ0F2gB18lOUWwAAO+3R5AVs/NmcxZJThFsAADUeT1VpPOc5LhVCU4RbAAA2bo628azvqJNVAkNkKwAAPycd+RXO0BgAIAO4+QUCkAMXPfkRnrAoAAwDiJilApAL5zeouE66uqq6o1goNQKQAxcwqKXO0AwADAOYqLUCkAM3bfkSrq/X8BgDJ5elApADN2CooZ6wDAAoAzfH1QKQC+c3qLhOusqquqN4aHUCkAMXPfkRnrAYAAwDiJilApADN2y4Zc7f7/A4AwdHVQKQC+c3qLhOurqqyqOYqLUCkAM3YKihnrAMABgDN8fVApAA2Ky4Zc7f7/AYAvc3NQKQANigqKGesAQAKAMnp6UCkAgox6i4TrVVWrqjiJilApAA+NCopc7QBAAMA3h4hQKQANit+RKur/f/1/Mnl6UCkAD43fkRnr/n8AwDmKi1ApAIKMeouE61VVrKo3h4hQKQANigqKGesAQAGAMnp6UCkATo7fkVzt/X/+/zqOj1ApAIKMeouE61RVq6o3hYZQKQAPjd+RGev/fwDAOYqLUCkA8nG5q1ztA4ACADqOj1ApADFzj7Nc7QDAAEAwdHVQKQC+cx6yhOusqlVVMnl6UCkAMXO5qxnrAYAAQDmMjVApADN2zbZc7QIA/38oYGFQKQAzdo+zGesAwP5/KGFhUCkAvnMesoTrq6pVVTF3eFApADN2uasq6gGAA4AwdXZQKQAxc7mrGesCgABAOYyNUCkAvnMesoTrq6pUVTJ5elApADN2j7MZ6wDA/38oYWFQKQBOjrmrXO3/f/7/OImKUCkAD425qxnr/n8AQDeHiFApAIKMHrKE61VVVVUzfHxQKQAPjY+zXO0AQABAL3R0UCkADYq5qyrqA4D/fzF4eVApAA2Kj7MZ6wBA/n8nX2BQKQCCjB6yhOtUVVVVM3x9UCkAD425qxnr/38AQDeHiFApAA2KzbZc7QIA/X8oYGFQKQCCjB6yhOtVVVRVMXh5UCkADYqPsxnrAED/fydfYFApADN2y4av8gAAA4AwdHVQKQAzdgqK8fT//wHANYCBUCkAvnN6i4f0VtVW1TuQkVApADFzCoqv8gHAAcA6jY5QKQAzdt+R4fX+/wAAOYuMUCkAMXPfkfH0AcD//zuQkVApAL5zeouH9FXVVtU4iYpQKQAzdgqK8fQAAAHANYCBUCkA8nHfka/yA4D+/zuPkFApAL5zeouH9FbVVdU6jo9QKQAxc9+R8fQBwAAAO5CRUCkADYrLhq/yAgADgDB2dlApAA+NCoqv8v8/AcA5jI1QKQCCjHqLh/SrKlbVOYuMUCkADYoKivH0AAABwDN9flApAE6O35Gv8v1/AAA5i4xQKQAPjd+R8fT/P///PJOUUCkAgox6i4f0qipW1TmMjVApAA2K35Hh9QAA/v85i4xQKQANigqK8fQBAAHAM31+UCkAgox6i4f0qipV1TqNjlApAA+N35Hx9P8/AAA8k5RQKQDycbmrr/IDgAAAOYyNUCkAMXO5q/H0AcABADuQkVApAL5zHrKH9FbVqionX2BQKQAxc4+zr/IBwP8/J19gUCkAM3a5q+H1AAACACdfYFApADN2j7Px9P///z8nX2BQKQC+cx6yh/RW1asqJ19gUCkAMXO5q/H0AcAAADuQkVApADN2zbav8v7//X8nX2BQKQC+cx6yh/RV1aoqJ19gUCkAM3aPs/H0AAD/PydfYFApAA2Kzbav8gAA/X8nX2BQKQANio+z8fQBAP8/J19gUCkAgowesof0qiqqKidfYFApAA+Nj7Ov8v8//z8nX2BQKQANirmr4fUCAAAAJ19gUCkAD425q/H0/z8BADmLjFApAIKMHrKH9KsqqionX2BQKQANio+z8fQAAP8/J19gUCkATo65q6/y/X8CADiIiVApAIKMHrKH9KoqqyonX2BQKQAPjbmr8fT/PwAAOYuMUCkA8nHfkVztAoACADuPkFApAPJxuatc7QKA/v86jo9QKQAxc7mrGesBgAHAOYyNUCkAMXPfkRnrAYD/PzqNjlApADFz35EZ6wGAAEA4iYpQKQAxc7mrGesBgADANoSFUCkAM3a5qyrqAoACgDB1dlApADN235Eq6gKA/n8yeXpQKQAzdt+RKur+fwKAMnl6UCkADYrfkSrqAoACgDJ5elApAA2KCooZ6wDAAYAyenpQKQAzdgqKGesAQAGAMHV2UCkAM3YKihnr/z8BgDN8fVApAA2KCooZ6wHAAYAyentQKQANisuGXO3+/wKAL3NzUCkAM3bLhlztAgACgDB0dVApAA2K35Eq6v5//n8yeXpQKQANirmrKur+fwKAMXh5UCkAD425qxnr/38AwDeHiFApAA+N35EZ6/9/AEA5jI1QKQAPjd+RGev/f/8/OYqLUCkAD425qxnr/38BwDiIiVApAE6Ouatc7f5//v84iYpQKQBOjt+RXO3+fwIAOo6PUCkAM3bNtlztAgD+fyhgYVApAA2KzbZc7f7//n8oYGFQKQANio+zGesBwP9/J19gUCkAM3aPsxnr/z//fydgYFApADN2j7MZ6wBA/38oYWFQKQANio+zGesAwP9/KGFhUCkADYq5qyrqAoD+fzF4eVApADN2uasq6v5//n8wdXZQKQAzdsuGr/IBAAOAMHR1UCkADYrLhq/y//8DgDB2dlApAA2KCorx9AAAAMAzfX5QKQAzdgqK8fQAAADANH5/UCkADYrfkeH1/////zmLjFApADN235Hh9QEA//85i4xQKQAzdt+R4fX//wEAOYuMUCkAM3a5q+H1/////ydfYFApADFz35Hx9ADAAAA7kJFQKQAxc7mr8fQAwAAAO4+QUCkA8nG5q6/yA4D//zmMjVApAPJx35Gv8gOAAQA7j5BQKQAzdrmr4fUBAAEAJ19gUCkADYq5q+H1//8BACdfYFApADN2j7Px9AAAAEAnX2BQKQANio+z8fQAAABAJ19gUCkADYrNtq/y///9fydfYFApADN2zbav8gEA/X8nX2BQKQBOjt+Rr/L9fwEAOYuMUCkATo65q6/y/X///ziIiVApAA+Nuavx9ABAAAA5i4xQKQAPjd+R8fQAQAAAO5CRUCkADYq5q+H1AQD//ydfYFApAA2K35Hh9QEAAQA5i4xQKQAzdsuGXO3//wOAMHR1UCkAM3bLhq/y/v8CgDB0dVApADFzCoqv8gHAAMA6jY5QKQAxcwqKXO0BwADAOYuMUCkAMXMKilztAMABwDmKi1ApADFzCoqv8gDAAcA3hodQKQDycd+Rr/ICgP7/O4+QUCkA8nHfkVztA4D//zuPkFApAPJxuatc7QOAAQA6jo9QKQDycbmrr/ICgAIAOYyNUCkAMXOPs6/yAMD/PydfYFApADFzj7Nc7QDA/z8vcnJQKQAxc4+zXO0BwABAMHR1UCkAMXOPs6/yAcAAQCdfYFApADN2zbav8v7//n8nX2BQKQAzds22XO3///1/KGBhUCkATo7fkVzt/X///zqOj1ApAE6O35Gv8v5//v85i4xQKQAPjQqKr/IAQAHAOYyNUCkAD40KilztAEABwDmKi1ApAA+NCopc7f8/AMA3h4hQKQAPjQqKr/L/PwDANoWGUCkADYrLhq/yAgACgDB2dlApAA2Ky4Zc7QEAA4Avc3NQKQANis22XO0BAP1/KGBhUCkADYrNtq/yAgD+fydfYFApAA+Nj7Ov8v8/AEAnX2BQKQAPjY+zXO3/PwBAMHZ3UCkAD42Ps1ztAED/Py90dFApAA+Nj7Ov8gBA/z8nX2BQKQBOjrmrr/L+fwIAOIiJUCkATo65q1zt/X8BADiJilApAPJx35Fc7QGAAAA7j5BQKQDycd+Rr/IBgAAAO4+QUCkA8nG5q6/yAYAAADmMjVApAPJxuatc7QGAAAA6jo9QKQAzdt+RKur/f/9/Mnl6UCkAM3a5qyrq/3//fzB1dlApAA2Kuasq6v9//38xeHlQKQANit+RKur/f/9/Mnl6UCkAM3bLhlztAAABgDB0dVApAA2Ky4Zc7QAAAYAvc3NQKQANisuGr/IAAAGAMHZ2UCkAM3bLhq/yAAABgDB0dVApAE6O35Fc7f9/AAA6jo9QKQBOjrmrXO3/fwAAOImKUCkATo65q6/y/38AADiIiVApAE6O35Gv8v9/AAA5i4xQKQAzds22XO0AAP9/KGBhUCkAM3bNtq/yAAD/fydfYFApAA2Kzbav8gAA/38nX2BQKQANis22XO0AAP9/KGBhUCkAM3bfkeH1AAAAADmLjFApAA2K35Hh9QAAAAA5i4xQKQANirmr4fUAAAAAJ19gUCkAM3a5q+H1AAAAACdfYFApAIppWQrk7WijZyMfLzmwAAP9arcKouvekwdMHi45sAADjGqHBAzsqKByryM1QbAAA6Bp4QLk7TC00cskN0OwAAMzbhQLsuoDgAKAITM+sAAD7GxlA6LrTkACgCU4RbAAA4xqhwQM7Kigc68jNUGwAAP9arcKouvgkwhMHi45sAADRmwAAOTt/v8DgCY6R7AAA6Bp4QLk7S+008skN0OwAAPsbGUDouuyvwGAJThFsAAD+pMAAOTt/v8CgCY6R7AAA1CTZwOi609AAoAlOEWwAAOxlYYEDOyEX32vIzVAsAADn5beAuTtAkwDzCQ3Q7AAAwOSFAuy6v9//X8gMTywAAM7lbQKouvjaxNMHi45sAADsZWGBAzsg198ryM1QLAAA1CTZwOi67K/AoAlOEWwAAOwllMK5O0oXNYjHy45sAADn5beAuTtAEwBzCQ3Q7AAA7GVhgQM7IRffK8jNUCwAAM7lbQKouviaxNMHi45sAADSocwc+TtFl3qIiM1QbAAA/OF1nKi61JswEsZJS6wAAOXhAd5DOyHTQRdGSUusAADB4WreuTtZTSaSxklLrAAA9mCe3Ky6gKA/38ZJi6wAAPjgSt6ouuzv/t/GSUusAADl4QHeQzshk0GXRklLrAAA/OF1nKi61JswUsZJS6wAAOLgZB95O0CAP5/GSUusAADB4WreuTtZDSbSxklLrAAA+OBK3qi67O/+n8ZJS6wAAPveDZz5O1po2gjJThEsAADN3uueuTt0cvRSxklLrAAA6Z7CHkM7JmyLF0ZJS6wAANHetlyouvfkwhMGSUusAADtX6QfeTt/v/+fxklLrAAA1x+Knqi67K/+n8ZJS6wAAOmewh5DOyZsi1dGSUusAADN3uueuTt0svRSxklLrAAA2F9e3Ky6gGA/n8ZJS6wAANHetlyouvgkwhMGSUusAADpnsIeQzsmLItXRklLrAAA4ppWQrN/GejZyMkN0OwAAOgaeECzfwwtNHLJjpHsAADjGqHBKX+j9BY3yY6R7AAA/1qtwoP/wnM3xMmOkewAANGbAAAzfwAAAKAJjpHsAAD7GxlAw//AABPwCY6R7AAA4xqhwSl/o/QWd8mOkewAAOgaeECzfwutNLLJjpHsAADM24UC////v8AACY6R7AAA/1qtwoP/wjM3xMmOkewAAPsbGUDD/8BAE/AJjpHsAAD+pMAAM38AQABgCY6R7AAA5+W3gLN/AJMA8wlOEWwAAOxlYYEpf57L4XfJjpHsAADUJNnAw//AABPwCY6R7AAA7CWUwrN/Cdc1yMkNkOwAAM7lbQKD//sMxwUJjpHsAADn5beAs38AEwBzCU4RbAAAwOSFAv//wEA//8mOkewAAOxlYYEpf58L4bfJjpHsAADO5W0Cg//7DMdFCY6R7AAA0qHMHPN/BVd6SIlOEWwAAMHhat6zfxlNJpLIzZCsAADl4QHeaX++yJ4MiU4RbAAA/OF1nIP/z80rRMmOkewAAOLgZB9zfwBAP1/IjM/sAAD44Ereg///P+yPyY6R7AAA5eEB3ml/voieTIlOEWwAAMHhat6zfxkNJtLIzZCsAAD2YJ7cv//AQAAACY6R7AAA/OF1nIP/z40rRMmOkewAAOXhAd5pf76IngyJThFsAAD44Ereg//+/+xPyY6R7AAA+94NnPN/GmjaCMlOUawAANHetlyD/8JzN4TJjpHsAADpnsIeaX+Ld2YMiQ3Q7AAAzd7rnrN/NLL0EsjNUCwAANhfXty//8AAAEAJjpHsAADXH4qeg//+/+xPyY6R7AAA6Z7CHml/i/dmDIkN0OwAANHetlyD/8JzN8TJjpHsAADtX6Qfc38///9fyEyPbAAA6Z7CHml/i7dmDIkN0OwAAPveDZz5O1no2cjJThEsAADR3rZcqLr35MHTBklLrAAA/1qtwqi69+TCEweLjmwAAMzbhQLsuoCgP5/ITM+sAADM24UC7LqAYABgCEzPrAAAwOSFAuy6gKAAYAgMTywAAPsbGUDoutPQAGAJThFsAAD7GxlA6LrTUABgCU4RbAAA1CTZwOi605AAYAlOEWwAANGbAAA5O3//wGAJjpHsAADA5IUC7Lq/n/+fyAxPLAAA1WKhD6y6v5//n8ZJS6wAAMkjVBBouviaxVMJDZCsAADO5W0CqLr42sUTB4uObAAAySNUEGi6+JrE0wkNkKwAANOjnlC5O0pXNcjJThFsAADsJZTCuTtKVzXIx8uObAAA9mCe3Ky6v5//n8ZJi6wAAMkjVBBoutTbMFLJDZCsAADJI1QQaLrU2y/SyQ2QrAAA0qHMHPk7Rdd6SIjNUGwAANOjnlC5O0WXekiJThFsAAD2YJ7crLq/n//fxkmLrAAA2F9e3Ky6gKA/38ZJS6wAANcfip6ouuyv/t/GSUusAAD44EreqLrsb/6fxklLrAAA1x+Knqi67O/+n8ZJS6wAAOLgZB95O0CAP9/GSUusAADM24UC/////8AACY6R7AAA2F9e3L//wAAAgAmOkewAAP9arcKD/8JzN4TJjpHsAAD/Wq3Cg//CMzeEyY6R7AAA0d62XIP/wjM3xMmOkewAAPveDZzzfxoo2cjJTlGsAADimlZCs38aKNnIyQ3Q7AAA/qTAADN/AEABIAmOkewAANQk2cDD/8AAFDAJjpHsAADM24UC///AQAAACY6R7AAA7CWUwrN/Chc1iMkNkOwAANOjnlCzfwoXNYjJThFsAADJI1QQQ//7DMdFCY5RrAAAzuVtAoP/+szHRQmOkewAAM7lbQKD//qMx0UJjpHsAADJI1QQQ//6jMdFCY5RrAAA1WKhD7//wEAAQAmOkewAAMDkhQL//8BAAAAJjpHsAADTo55Qs38Fl3oIiU4RbAAA0qHMHPN/BZd5yIlOEWwAAMkjVBBD/9ANKwTJjlGsAADJI1QQQ//PjSsEyY5RrAAA/OF1nIP/z40rBMmOkewAAO1fpB9zfwAAP1/ITI9sAADXH4qeg///P+yPyY6R7AAA+OBK3oP//v/sD8mOkewAANhfXty/////wEAJjpHsAAD2YJ7cv//AAABACY6R7AAA0ZsAADk7f//A4AmOkewAANGbAAAzfz+/wKAJjpHsAADoGnhAs38L7TSyyY6R7AAA6Bp4QLk7S+00sskN0OwAAOgaeEC5O0wtNLLJDdDsAADoGnhAs38LrTPyyY6R7AAA4ppWQrk7WijZiMfLzmwAAOwllMKzfwpXNcjJDZDsAADn5beAs38AUwBzCU4RbAAA5+W3gLk7QBMAswkN0OwAAOflt4C5O0BTAPMJDdDsAADn5beAs38AkwCzCU4RbAAA/qTAADk7QAAAoAmOkewAAOLgZB95O0CAP1/GSUusAADi4GQfc38AgD9fyIzP7AAAweFq3rN/GQ0nEsjNkKwAAMHhat65O1jNJtLGSUusAADB4WreuTtZjSZSxklLrAAAweFq3rN/Gg0m0sjNkKwAANKhzBzzfwWXeoiJThFsAADSocwc+TtFV3pIiM1QbAAAzd7rnrN/NDL0EsjNUCwAAM3e6565O3Ry89LGSUusAADN3uueuTt08vSSxklLrAAAzd7rnrN/NPL0ksjNUCwAAO1fpB9zfz+//1/ITI9sAADtX6QfeTt+//9fxklLrAAA+94NnPk7WijZyMlOESwAAMDkhQLsur/f/9/IDE8sAADM24UC7Lq/3//fyEzPrAAA2F9e3Ky6v9//38ZJS6wAAPZgntysur/f/9/GSYusAADVYqEPrLq/3//fxklLrAAA0ZsAADk7QAAAYAmOkewAAP6kwAA5O0AAAGAJjpHsAAD+pMAAM38AAABgCY6R7AAA0ZsAADN/AAAAYAmOkewAAOwllMK5O0oXNcjHy45sAADTo55QuTtKFzXIyU4RbAAA06OeULN/Chc1yMlOEWwAAOwllMKzfwoXNcjJDZDsAADTo55QuTtF13oIiU4RbAAA0qHMHPk7Rdd6CIjNUGwAANKhzBzzfwXXegiJThFsAADTo55Qs38F13oIiU4RbAAA4uBkH3k7QAA/38ZJS6wAAO1fpB95O0AAP9/GSUusAADtX6Qfc38AAD/fyEyPbAAA4uBkH3N/AAA/38iMz+wAANhfXty//8AAAAAJjpHsAADM24UC///AAAAACY6R7AAAwOSFAv//wAAAAAmOkewAANVioQ+//8AAAAAJjpHsAAD2YJ7cv//AAAAACY6R7AAA28Kf2FyxwGAAgAlKSqtBAMEC39hZMYCgADAJiorrQQDRguCXpXGq6qrqiYqK60EAwQL111yxwDAAMAmKiutBANrDH9h9MX9fwGAJSkqrQQDawzXXWTGAMACgCYqK60EA0YLgl6Vxqyqq6omKiutBAMEC39hZMYBgADAJiorrQQDawxTXHLH/v8DgCYqK60EA0YLgl6VxquqrKomKiutBANrDNddZMYAwAGAJiorrQQDyxNTXHLH/v8BgCUpKq0EA8sT111kxgBAAoAmKiutBAPwFIJelcZVVauqJiorrQQDMhXXXXLHAEAAwCUqK60EA8sTf2H0xf9//X8lKSqtBAMyFX9hZMb+fwDAJSkqrQQD8BSCXpXGVVWsqiYqK60EA8sT111kxgBAAYAmKiutBAPHFX9hcsf9f/7/JCgprQQD8BSCXpXGVFWrqiYqK60EAzIVf2Fkxv9/AMAlKSqtBANvCmaocscDgAIAGRscrQQDBAsOrHLHAMAAQBkbHK0EA0YLYquVxqyqVVUZGxytBAMEC2aoZMYBgABAGRwcrQQDawySrXLHAgD/fyUpKq0EA2sMDqxkxgDA/n8ZGxytBANGC2KrlcarqlVVGRscrQQDawxmqPTFAYADgBkcHa0EAwQLZqhkxgKAAEAZHBytBANGC2KrlcarqlRVGRscrQQDawwOrGTGAMD/fxkbHK0EA8cVZqhyx/9//v8mKiutBAMyFWaoZMb+fwBAJSorrQQD8BRiq5XGVVVVVSUpKq0EAzIVDqxyxwBAAEAkKCmtBAPLE2ao9MUDgP9/IycorQQDyxMOrGTGAED+fyUpKq0EA/AUYquVxlRVVVUmKiutBAMyFWaoZMb/fwBAJSorrQQDyxOSrXLHAgD9fyUqKq0EA/AUYquVxlVVVFUmKiutBAPLEw6sZMYAQP9/JSkqrQQDawxTXPXcAAADgCYqK60EA2sM110D3v//AcAlKSqtBANGC4Je0d1W1VbVJiorrQQDBAvXXfXcAcABwCYqK60EA2sMf2Fz3v7/AAAkKCmtBAMEC39hA94BwP//JiorrQQDRguCXtHdVdVW1SYqK60EA2sM110D3gAAAcAlKSqtBANvCn9h9dwDgP7/JiorrQQDRguCXtHdVtVV1SYqK60EAwQLf2ED3gHAAAAmKiutBAPLE1Nc9dwCAAOAJSkqrQQDMhXXXfXc/z8BwCAjJK0EA/AUgl7R3asqVtUhJSatBAPLE9ddA94AAAHAJSkqrQQDxxV/YfXc/X8AABkbHK0EAzIVf2ED3v8///8eIiKtBAPwFIJe0d2qKlbVICMkrQQDyxN/YXPeAAD+/yMnKK0EA8sT110D3gEAAcAlKSqtBAPwFIJe0d2qKlXVICMkrQQDMhV/YQPe/z8AAB4iIq0EA28KZqj13AOAAAAmKiutBAMEC2aoA94BwAEAJiorrQQDRgtiq9HdVtWqKiYqK60EAwQLDqz13AHA/z8mKiutBANrDGaoc94AAAIAJCgprQQDawwOrAPe////PyUpKq0EA0YLYqvR3VbVqyomKiutBAMEC2aoA94BwAAAJiorrQQDawySrfXc/v/9fyUpKq0EA0YLYqvR3VXVqiomKiutBANrDA6sA94AAP8/JSkqrQQDyxOSrfXcAAD9fyImJ60EA8sTDqwD3gEA/z8kKCmtBAPwFGKr0d2qKqoqHiIirQQDMhUOrPXc/z//PxkcHa0EA8sTZqhz3gIAAAAkKCmtBAMyFWaoA97/PwEAGRwcrQQD8BRiq9HdqyqqKiAjJK0EA8sTDqwD3gAA/z8kKCmtBAPHFWao9dz9fwIAGRwdrQQD8BRiq9HdqiqrKh4hIq0EAzIVZqgD3v8/AAAZHBytBANvCn9hcscCgAIAJSkqrQQDbwpmqHLHAoD+/xkbHK0EAwQLZqhkxgGAAcAZHBytBAMEC39hZMYEgABAJCkqrQQDBAt/YWTGAYAAQCYqK60EAwQLZqhkxgGAAMAZHBytBANrDGao9MUCgAKAGRwdrQQDawx/YfTFAoD+fyUpKq0EA2sMf2H0xf5/AoAlKSqtBAPLE39h9MX+fwaAJSkqrQQDyxPXXWTGAMABgCYqK60EA2sM111kxgBAAYAmKiutBANrDNddZMb/PwGAJiorrQQDyxPXXWTGAMAEgCUqK60EA8sTU1xyx/7/AoAlKSqtBANrDFNccscCAAKAJiorrQQDyxN/YfTF/n/+fyUpKq0EA8sTZqj0xf5/AoAjJyitBAMyFWaoZMb/fwDAJSorrQQDMhV/YWTG/38AQCYqK60EAzIVf2Fkxv9//z8lKSqtBAMyFWaoZMb8fwDAJiorrQQDxxVmqHLH/n/+/yYqK60EA8cVf2Fyx/5/AgAkKCmtBANrDJKtcscCAP5/JSkqrQQDyxOSrXLH/v/+fyUqKq0EA8sTDqxkxgHA/38lKSqtBANrDA6sZMYAQPx/GRscrQQDawwOrGTGAED/fxkbHK0EA8sTDqxkxgDA/38lKSqtBAPLE2ao9MUCgP5/IycorQQDawxmqPTFAoD6fxkcHa0EA2sMU1z13AEAA4AmKiutBAPLE1Nc9dz//wOAJSkqrQQDyxPXXQPeAAAAwCUpKq0EA2sM110D3gMAAcAlKSqtBAPLE39hc97/////IycorQQDawx/YXPe+////yQoKa0EA2sMf2Fz3v//AQAkKCmtBANrDGaoc97/////JCgprQQDBAt/YQPeAMAAACYqK60EAwQLZqgD3gHA/f8mKiutBANvCmao9dwDgP//JiorrQQDbwp/YfXcA4ABACYqK60EA2sMZqhz3gEAAQAkKCmtBAPLE2aoc94FAAEAJCgprQQDawwOrAPeAAAAQCUpKq0EA8sTDqwD3v3//z8kKCmtBAPLE5Kt9dz///1/IiYnrQQDawySrfXcAQD9fyUpKq0EA8cVf2H13P1/AQAZGxytBAPHFWao9dz9f///GRwdrQQDMhVmqAPeAEAAABkcHK0EAzIVf2ED3v8/AwAbHh+tBAPLE2aoc94BAP//JCgprQQDyxN/YXPeAQABACMnKK0EA2sMU1xyx///A4AmKiutBANrDFNc9dz7/wKAJiorrQQDBAvXXfXcAcAAwCYqK60EAwQL111yxwHAAMAmKiutBAMEC9ddcscAwAHAJiorrQQDBAvXXfXcAMABwCYqK60EA28Kf2H13AKA/v8mKiutBANvCn9hcscDgP//JSkqrQQDbwpmqHLHA4ABABkbHK0EA28KZqj13AKAAgAmKiutBAMECw6s9dwAwP8/JiorrQQDBAsOrHLHAMD/PxkbHK0EAwQLDqxyxwHAAEAZGxytBAMECw6s9dwBwABAJiorrQQDawySrfXc/v/+fyUpKq0EA2sMkq1yx///+n8lKSqtBAPHFX9hcsf9f///JCgprQQDxxV/YfXc/n/+/xkbHK0EAzIV11313ABAAcAgIyStBAMyFdddcscAQAHAJSorrQQDMhXXXXLH/z8AwCYqK60EAzIV11313P8/AMAeIiKtBAPLE1Nc9dwCAAKAJSkqrQQDyxNTXHLHAQAGgCUpKq0EA8sTkq1yxwEA/X8lKiqtBAPLE5Kt9dwFAP5/IiYnrQQDMhUOrPXc/z8AQBkcHa0EAzIVDqxyx/8/AEAlKiqtBAMyFQ6scscAQP8/JCgprQQDMhUOrPXcAED/PxkcHa0EA8cVZqj13P5/AgAZHB2tBAPHFWaocsf9fwEAJiorrQQDbwp/YXLHAYAAACUpKq0EA28Kf2H13AGAAAAmKiutBANvCmao9dwBgAAAJiorrQQDbwpmqHLHAYAAABkbHK0EA2sMf2H0xf9//38lKSqtBANrDGao9MX/f/9/GRwdrQQDyxNmqPTF/3//fyMnKK0EA8sTf2H0xf9//38lKSqtBANrDFNccscAAAGAJiorrQQDyxNTXHLHAAABgCUpKq0EA8sTU1z13AAAAYAlKSqtBANrDFNc9dwAAAGAJiorrQQDxxV/YXLH/38AACQoKa0EA8cVZqhyx/9/AAAmKiutBAPHFWao9dz/fwAAGRwdrQQDxxV/YfXc/38AABkbHK0EA2sMkq1yxwAA/38lKSqtBANrDJKt9dwAAP9/JSkqrQQDyxOSrfXcAAD/fyImJ60EA8sTkq1yxwAA/38lKiqtBANrDH9hc94AAAAAJCgprQQDyxN/YXPeAAAAACMnKK0EA8sTZqhz3gAAAAAkKCmtBANrDGaoc94AAAAAJCgprQQDeep/YXLHAYACACYqK60EAw7rf2FkxgKAAMAlKSqtBANQ64JelcarqquqJiorrQQDDuvXXXLHAMAAwCUpKq0EA3Xsf2H0xf1/AYAlKSqtBAN17NddZMYAwAKAJiorrQQDUOuCXpXGrKqrqiYqK60EAw7rf2FkxgGAAMAlKSqtBAN17FNccsf+/wOAJiorrQQDUOuCXpXGq6qsqiYqK60EA3Xs111kxgDAAYAmKiutBAPV81Nccsf+/wGAJSkqrQQD1fPXXWTGAEACgCYqK60EA/r0gl6VxlVVq6omKiutBAM89dddcscAQADAJiorrQQD1fN/YfTF/3/9fyUpKq0EAzz1f2Fkxv5/AMAlKSqtBAP69IJelcZVVayqJSoqrQQD1fPXXWTGAEABgCYqK60EA9H1f2Fyx/1//v8lKSqtBAP69IJelcZUVauqJiorrQQDPPV/YWTG/38AwCUpKq0EA3nqZqhyxwOAAgAlKSqtBAMO6w6scscAwABAJSkqrQQDUOtiq5XGrKpVVSUpKq0EAw7rZqhkxgGAAEAmKiutBAN17JKtcscCAP9/JiorrQQDdewOrGTGAMD+fyUpKq0EA1DrYquVxquqVVUlKiqtBAN17Gao9MUBgAOAIycnrQQDDutmqGTGAoAAQCYqK60EA1DrYquVxquqVFUmKiutBAN17A6sZMYAwP9/JSkqrQQD0fVmqHLH/3/+/xkbHK0EAzz1Zqhkxv5/AEAZHBytBAP69GKrlcZVVVVVGRscrQQDPPUOrHLHAEAAQBkbHK0EA9XzZqj0xQOA/38ZHB2tBAPV8w6sZMYAQP5/GRscrQQD+vRiq5XGVFVVVRkbHK0EAzz1Zqhkxv9/AEAZHBytBAPV85KtcscCAP1/JSkqrQQD+vRiq5XGVVVUVRkbHK0EA9XzDqxkxgBA/38ZGxytBAN17FNc9dwAAAOAJCgprQQDdezXXQPe//8BwCQoKa0EA1Drgl7R3VbVVtUhJSatBAMO69dd9dwBwAHAICMkrQQDdex/YXPe/v8AACMnJ60EAw7rf2ED3gHA//8dICGtBANQ64Je0d1V1VbVICMkrQQDdezXXQPeAAABwCQoKa0EA3nqf2H13AOA/v8ZGxytBANQ64Je0d1W1VXVICQkrQQDDut/YQPeAcAAAB0gIa0EA9XzU1z13AIAA4AkKSmtBAM89ddd9dz/PwHAJiorrQQD+vSCXtHdqypW1SYqK60EA9Xz110D3gAAAcAkKCmtBAPR9X9h9dz9fwAAJSkqrQQDPPV/YQPe/z///yYqK60EA/r0gl7R3aoqVtUmKiutBAPV839hc94AAP7/JCgprQQD1fPXXQPeAQABwCQoKa0EA/r0gl7R3aoqVdUmKiutBAM89X9hA97/PwAAJiorrQQDeepmqPXcA4AAABkcHa0EAw7rZqgD3gHAAQAaHR6tBANQ62Kr0d1W1aoqHiEirQQDDusOrPXcAcD/PxkcHa0EA3XsZqhz3gAAAgAiJietBAN17A6sA97///8/JSkqrQQDUOtiq9HdVtWrKh8jJK0EAw7rZqgD3gHAAAAaHR6tBAN17JKt9dz+//1/JCgprQQDUOtiq9HdVdWqKiElJq0EA3XsDqwD3gAA/z8lKSqtBAPV85Kt9dwAAP1/JSkqrQQD1fMOrAPeAQD/PyUpKq0EA/r0YqvR3aoqqiomKiutBAM89Q6s9dz/P/8/JiorrQQD1fNmqHPeAgAAACQoKa0EAzz1ZqgD3v8/AQAmKiutBAP69GKr0d2rKqoqJiorrQQD1fMOrAPeAAD/PyUpKq0EA9H1Zqj13P1/AgAlKSqtBAP69GKr0d2qKqsqJiorrQQDPPVmqAPe/z8AACYqK60EA3nqf2FyxwKAAgAmKiutBAN56maocscCgP7/JSkqrQQDDutmqGTGAYABwCYqK60EAw7rf2FkxgSAAEAlKSqtBAMO639hZMYBgABAJSkqrQQDDutmqGTGAYAAwCUpKq0EA3XsZqj0xQKAAoAjJyetBAN17H9h9MUCgP5/JSkqrQQDdex/YfTF/n8CgCUpKq0EA9Xzf2H0xf5/BoAlKSqtBAPV89ddZMYAwAGAJiorrQQDdezXXWTGAEABgCYqK60EA3Xs111kxv8/AYAmKiutBAPV89ddZMYAwASAJSorrQQD1fNTXHLH/v8CgCUpKq0EA3XsU1xyxwIAAoAmKiutBAPV839h9MX+f/5/JSkqrQQD1fNmqPTF/n8CgBkcHa0EAzz1Zqhkxv9/AMAZHBytBAM89X9hZMb/fwBAJSkqrQQDPPV/YWTG/3//PyUpKq0EAzz1Zqhkxvx/AMAZHB2tBAPR9Waocsf+f/7/GRscrQQD0fV/YXLH/n8CACUpKq0EA3Xskq1yxwIA/n8mKiutBAPV85Ktcsf+//5/JSkqrQQD1fMOrGTGAcD/fxkbHK0EA3XsDqxkxgBA/H8lKSqtBAN17A6sZMYAQP9/JSkqrQQD1fMOrGTGAMD/fxkbHK0EA9XzZqj0xQKA/n8ZHB2tBAN17Gao9MUCgPp/IycnrQQDdexTXPXcAQADgCQoKa0EA9XzU1z13P//A4AkKSmtBAPV89ddA94AAADAJCgprQQDdezXXQPeAwABwCQoKa0EA9Xzf2Fz3v////8kKCmtBAN17H9hc977////IycnrQQDdex/YXPe//8BACMnJ60EA3XsZqhz3v////8iJietBAMO639hA94AwAAAHSAhrQQDDutmqAPeAcD9/xkcHK0EA3nqZqj13AOA//8ZHB2tBAN56n9h9dwDgAEAGRscrQQDdexmqHPeAQABACImJ60EA9XzZqhz3gUAAQAkKCmtBAN17A6sA94AAABAJSkqrQQD1fMOrAPe/f//PyUpKq0EA9Xzkq313P///X8lKSqtBAN17JKt9dwBAP1/JCgprQQD0fV/YfXc/X8BACUpKq0EA9H1Zqj13P1///8lKSqtBAM89WaoA94AQAAAJiorrQQDPPV/YQPe/z8DACYqK60EA9XzZqhz3gEA//8kKCmtBAPV839hc94BAAEAJCgprQQDdexTXHLH//8DgCYqK60EA3XsU1z13Pv/AoAkKCmtBAMO69dd9dwBwADAHSAhrQQDDuvXXXLHAcAAwCYqK60EAw7r111yxwDAAcAlKSqtBAMO69dd9dwAwAHAICMkrQQDeep/YfXcAoD+/xkbHK0EA3nqf2FyxwOA//8mKiutBAN56maocscDgAEAJSkqrQQDeepmqPXcAoACABkcHa0EAw7rDqz13ADA/z8ZHB2tBAMO6w6scscAwP8/JCkprQQDDusOrHLHAcAAQCUpKq0EAw7rDqz13AHAAEAZHBytBAN17JKt9dz+//5/JCgprQQDdeySrXLH///6fyYqK60EA9H1f2Fyx/1///8lKSqtBAPR9X9h9dz+f/7/JSkqrQQDPPXXXfXcAEABwCYqK60EAzz1111yxwBAAcAmKiutBAM89dddcsf/PwDAJiorrQQDPPXXXfXc/z8AwCYqK60EA9XzU1z13AIAAoAkKSmtBAPV81NccscBAAaAJSkqrQQD1fOSrXLHAQD9fyUpKq0EA9Xzkq313AUA/n8lKSqtBAM89Q6s9dz/PwBAJiorrQQDPPUOrHLH/z8AQBkbHK0EAzz1DqxyxwBA/z8ZGxytBAM89Q6s9dwAQP8/JiorrQQD0fVmqPXc/n8CACUpKq0EA9H1Zqhyx/1/AQAZGxytBAN56n9hcscBgAAAJiorrQQDeep/YfXcAYAAABkbHK0EA3nqZqj13AGAAAAZHB2tBAN56maocscBgAAAJSkqrQQDdex/YfTF/3//fyUpKq0EA3XsZqj0xf9//38jJyetBAPV82ao9MX/f/9/GRwdrQQD1fN/YfTF/3//fyUpKq0EA3XsU1xyxwAAAYAmKiutBAPV81NccscAAAGAJSkqrQQD1fNTXPXcAAABgCQpKa0EA3XsU1z13AAAAYAkKCmtBAPR9X9hcsf/fwAAJSkqrQQD0fVmqHLH/38AABkbHK0EA9H1Zqj13P9/AAAlKSqtBAPR9X9h9dz/fwAAJSkqrQQDdeySrXLHAAD/fyYqK60EA3Xskq313AAA/38kKCmtBAPV85Kt9dwAAP9/JSkqrQQD1fOSrXLHAAD/fyUpKq0EA3Xsf2Fz3gAAAAAjJyetBAPV839hc94AAAAAJCgprQQD1fNmqHPeAAAAACQoKa0EA3XsZqhz3gAAAAAiJietBAMECfFsI9EBgAIAs7y+Sd4BOQnxbMLQAoAAwK22uEneAVEJ4GvU0Kuqq6qttrdJ3gE5CaNrI9EAwADAucLESd4BuQnxbJrQ/n8BgJmhokneAbkJo2vC0ADAAoChqatJ3gFRCeBr1NCsqquqr7i6Sd4BOQnxbMLQAYAAwK22uEneAbkJGWsj0f7/A4Cmr7BJ3gFRCeBr1NCrqqyqs7y+Sd4BuQmja8LQAMABgKGpq0neASQLGWsj0f7/AYB3fX5J3gEkC6NrwtAAQAKAd31+Sd4BjQvga9TQVVWrqnd9fkneAaULo2sj0QBAAMB3fX5J3gEkC/FsmtD/f/1/d31+Sd4BpQvxbMLQ/n8AwHl/gEneAY0L4GvU0FVVrKp4fX9J3gEkC6NrwtAAQAGAd31+Sd4B2gvxbCPR/X/+/3h+f0neAY0L4GvU0FRVq6p3fX5J3gGlC/FswtD/fwDAeX+ASd4BBAmjcCPRA4ACALO8vkneATkJ8XEj0QDAAEChqatJ3gFRCbRx1NCsqlVVoamrSd4BOQmjcMLQAYAAQK+3uUneAbkJe3Ij0QIA/3+DiYtJ3gG5CfFxwtAAwP5/g4qLSd4BUQm0cdTQq6pVVaGpqkneAbkJo3Ca0AGAA4CZoaJJ3gE5CaNwwtACgABAr7e5Sd4BUQm0cdTQq6pUVaGpq0neAbkJ8XHC0ADA/3+DiotJ3gHaC6NwI9H/f/7/eH5/Sd4BpQujcMLQ/n8AQHh+f0neAY0LtHHU0FVVVVV4fn9J3gGlC/FxI9EAQABAd31+Sd4BJAujcJrQAoD/f3d9fkneASQL8XHC0ABA/n93fX5J3gGNC7Rx1NBUVVVVeH5/Sd4BpQujcMLQ/38AQHh+f0neASQLe3Ij0QIA/X93fX5J3gGNC7Rx1NBVVVRVd31+Sd4BJAvxccLQAED/f3d9fkneAbkJGWuo2QAAA4Cmr7BJ3gG5CaNrCNr//wHAmaGiSd4BUQnga/fZVtVW1bO8vkneATkJo2uo2QHAAcC5wsRJ3gG5CfFsMNr+/wAAoKipSd4BOQnxbAjaAcD//7O8vkneAVEJ4Gv32VXVVtWzvL5J3gG5CaNrCNoAAAHAmaGiSd4BBAnxbKjZA4D+/7nCxEneAVEJ4Gv32VbVVdW5wsRJ3gE5CfFsCNoBwAAAs7y+Sd4BJAsZa6jZAgADgHd9fkneAaULo2uo2f8/AcB3fX5J3gGNC+Br99mrKlbVd31+Sd4BJAujawjaAAABwHd9fkneAdoL8Wyo2f1/AAB3fX5J3gGlC/FsCNr/P///d31+Sd4BjQvga/fZqipW1Xd9fkneASQL8Www2gAA//93fX5J3gEkC6NrCNoBAAHAd31+Sd4BjQvga/fZqipV1Xd9fkneAaUL8WwI2v8/AAB3fX5J3gEECaNwqNkDgAAAucLESd4BOQmjcAjaAcABALO8vkneAVEJtHH32VbVqiqzvL5J3gE5CfFxqNkBwP8/s7y+Sd4BuQmjcDDaAAABAKCoqUneAbkJ8XEI2v///z+ZoaJJ3gFRCbRx99lW1asqrba3Sd4BOQmjcAjaAcAAALO8vkneAbkJe3Ko2f7//X+SmptJ3gFRCbRx99lV1aoqs7y+Sd4BuQnxcQjaAAD/P5mhokneASQLe3Ko2QAA/X93fX5J3gEkC/FxCNoBAP8/d31+Sd4BjQu0cffZqiqqKnd9fkneAaUL8XGo2f8//z93fX9J3gEkC6NwMNoCAAAAd31+Sd4BpQujcAja/z8BAHd9fkneAY0LtHH32asqqip3fX5J3gEkC/FxCNoAAP8/d31+Sd4B2gujcKjZ/X8CAHd9fkneAY0LtHH32aoqqyp3fX5J3gGlC6NwCNr/PwAAd31+Sd4BBAnxbCPRAoACALO8vkneAQQJo3Aj0QKA/v+zvL5J3gE5CaNwwtABgAHAr7e5Sd4BOQnxbMLQAYD/P6+4ukneATkJ8WzC0AGAAECttrhJ3gE5CaNwwtABgADAqLCySd4BuQmjcJrQAoACgJmhokneAbkJ8Wya0AKA/n+ZoaJJ3gG5CfFsmtD+fwKAmaGiSd4BJAvxbJrQAoACgHd9fkneASQLo2vC0ADAAYB3fX5J3gG5CaNrwtAAQAGAoKipSd4BuQmja8LQ/z8BgKGpq0neASQLo2vC0AHAAYB3fX5J3gEkCxlrI9H+/wKAd31+Sd4BuQkZayPRAgACgKavsEneASQL8Wya0P5//n93fX5J3gEkC6NwmtD+fwKAd31+Sd4BpQujcMLQ/38AwHh+f0neAaUL8WzC0P9/AEB4fn9J3gGlC/FswtD/f/8/eX+ASd4BpQujcMLQ/38BwHl/gUneAdoLo3Aj0f5//v94fn9J3gHaC/FsI9H+fwIAeH5/Sd4BuQl7ciPRAgD+f4OJi0neASQLe3Ij0f7//n93fX5J3gEkC/FxwtABwP9/d31+Sd4BuQnxccLQ/z//f4uSk0neAbkJ8XHC0ABA/3+DiotJ3gEkC/FxwtAAwP9/d31+Sd4BJAujcJrQAoD+f3d9fkneAbkJo3Ca0P5//n+ZoaJJ3gG5CRlrqNkBAAOApq+wSd4BJAsZa6jZ//8DgHd9fkneASQLo2sI2gAAAMB3fX5J3gG5CaNrCNoAAADApq+wSd4BJAvxbDDa/////3d9fkneAbkJ8Www2gEA//+gqKlJ3gG5CfFsMNr//wEAoKipSd4BuQmjcDDa/////6CoqUneATkJ8WwI2gDAAACzvL5J3gE5CaNwCNoAwAAAs7y+Sd4BBAmjcKjZA4D//7nCxEneAQQJ8Wyo2QOAAQC5wsRJ3gG5CaNwMNoBAAEAoKipSd4BJAujcDDa//8BAHd9fkneAbkJ8XEI2gAAAECZoaJJ3gEkC/FxCNoAAABAd31+Sd4BJAt7cqjZ///9f3d9fkneAbkJe3Ko2QEA/X+SmptJ3gHaC/FsqNn9fwEAd31+Sd4B2gujcKjZ/X///3d9fkneAaULo3AI2gBAAAB3fX5J3gGlC/FsCNoAQAAAd31+Sd4BJAujcDDaAQD//3d9fkneASQL8Www2gEAAQB3fX5J3gG5CRlrI9H//wOApq+wSd4BuQkZa6jZ/v8CgKavsEneATkJo2uo2QHAAMC5wsRJ3gE5CaNrI9EBwADAucLESd4BOQmjayPRAMABwLO8vkneATkJo2uo2QDAAcCzvL5J3gEECfFsqNkCgP7/ucLESd4BBAnxbCPRA4D//7O8vkneAQQJo3Aj0QOAAQCzvL5J3gEECaNwqNkCgAIAucLESd4BOQnxcajZAMD/P662uEneATkJ8XEj0QDA/z+hqatJ3gE5CfFxI9EBwABAoamrSd4BOQnxcajZAcAAQLO8vkneAbkJe3Ko2f7//n+SmptJ3gG5CXtyI9H///1/g4mLSd4B2gvxbCPR/X///3h+f0neAdoL8Wyo2f5//v93fX5J3gGlC6NrqNkAQAHAd31+Sd4BpQujayPRAEABwHd9fkneAaULo2sj0f8/AMB3fX5J3gGlC6NrqNn/PwDAd31+Sd4BJAsZa6jZAgACgHd9fkneASQLGWsj0QEAA4B3fX5J3gEkC3tyI9EBAP1/d31+Sd4BJAt7cqjZAgD+f3d9fkneAaUL8XGo2f8/AEB3fX9J3gGlC/FxI9H/PwBAd31+Sd4BpQvxcSPRAED/P3h+f0neAaUL8XGo2QBA/z93fX5J3gHaC6NwqNn+fwIAd31+Sd4B2gujcCPR/X8BAHh+f0neAQQJ8Wwj0QGAAACzvL5J3gEECfFsqNkBgAAAucLESd4BBAmjcKjZAYAAALnCxEneAQQJo3Aj0QGAAACzvL5J3gG5CfFsmtD/f/9/maGiSd4BuQmjcJrQ/3//f5mhokneASQLo3Ca0P9//393fX5J3gEkC/FsmtD/f/9/d31+Sd4BuQkZayPRAAABgKavsEneASQLGWsj0QAAAYB3fX5J3gEkCxlrqNkAAAGAd31+Sd4BuQkZa6jZAAABgKavsEneAdoL8Wwj0f9/AAB4fn9J3gHaC6NwI9H/fwAAeH5/Sd4B2gujcKjZ/38AAHd9fkneAdoL8Wyo2f9/AAB3fX5J3gG5CXtyI9EAAP9/g4mLSd4BuQl7cqjZAAD/f5Kam0neASQLe3Ko2QAA/393fX5J3gEkC3tyI9EAAP9/d31+Sd4BuQnxbDDaAAAAAKCoqUneASQL8Www2gAAAAB3fX5J3gEkC6NwMNoAAAAAd31+Sd4BuQmjcDDaAAAAAKCoqUneAQQJ35Ej0QGAAgB3fX5J3gE5Cd+RwtACgADAd31+Sd4BUQnOkNTQq6qrqnd9fkneATkJkZAj0QDAAMB3fX5J3gG5Cd+RmtD+fwGAd31+Sd4BuQmRkMLQAMACgHd9fkneAVEJzpDU0Kyqq6p5f4BJ3gE5Cd+RwtABgADAd31+Sd4BuQkHkCPR/v8DgHd9fkneAVEJzpDU0KuqrKp3fX5J3gG5CZGQwtAAwAGAd31+Sd4BJAsHkCPR/v8BgHd9fkneASQLkZDC0ABAAoB3fX5J3gGNC86Q1NBVVauqd31+Sd4BpQuRkCPRAEAAwHd9fkneASQL35Ga0P9//X93fX5J3gGlC9+RwtD+fwDAd31+Sd4BjQvOkNTQVVWsqnd9fkneASQLkZDC0ABAAYB3fX5J3gHaC9+RI9H9f/7/d31+Sd4BjQvOkNTQVFWrqnd9fkneAaUL35HC0P9/AMB3fX5J3gEECZGVI9EDgAIAd31+Sd4BOQnfliPRAMAAQHd9fkneAVEJopbU0KyqVVV3fX5J3gE5CZGVwtABgABAeX+BSd4BuQlplyPRAgD/f3d9fkneAbkJ35bC0ADA/n93fX5J3gFRCaKW1NCrqlVVd31+Sd4BuQmRlZrQAYADgHd9fkneATkJkZXC0AKAAEB5f4FJ3gFRCaKW1NCrqlRVd31+Sd4BuQnflsLQAMD/f3d9fkneAdoLkZUj0f9//v93fX5J3gGlC5GVwtD+fwBAd31+Sd4BjQuiltTQVVVVVXd9fkneAaUL35Yj0QBAAEB3fX5J3gEkC5GVmtACgP9/d31+Sd4BJAvflsLQAED+f3d9fkneAY0LopbU0FRVVVV3fX5J3gGlC5GVwtD/fwBAd31+Sd4BJAtplyPRAgD9f3d9fkneAY0LopbU0FVVVFV3fX5J3gEkC9+WwtAAQP9/d31+Sd4BuQkHkKjZAAADgJqho0neAbkJkZAI2v//AcCZoaJJ3gFRCc6Q99lW1VbVs7y+Sd4BOQmRkKjZAcABwK62uEneAbkJ35Ew2v7/AACgqKlJ3gE5Cd+RCNoBwP//s7y+Sd4BUQnOkPfZVdVW1bO8vkneAbkJkZAI2gAAAcCZoaJJ3gEECd+RqNkDgP7/ucLESd4BUQnOkPfZVtVV1bnCxEneATkJ35EI2gHAAACzvL5J3gEkCweQqNkCAAOAd31+Sd4BpQuRkKjZ/z8BwHqAgUneAY0LzpD32asqVtV3fX5J3gEkC5GQCNoAAAHAd31+Sd4B2gvfkajZ/X8AAHd9fkneAaUL35EI2v8///93fX5J3gGNC86Q99mqKlbVd31+Sd4BJAvfkTDaAAD//3d9fkneASQLkZAI2gEAAcB3fX5J3gGNC86Q99mqKlXVd31+Sd4BpQvfkQja/z8AAHd9fkneAQQJkZWo2QOAAAC5wsRJ3gE5CZGVCNoBwAEAs7y+Sd4BUQmilvfZVtWqKrO8vkneATkJ35ao2QHA/z+ttrhJ3gG5CZGVMNoAAAEAoKipSd4BuQnflgja////P5mhokneAVEJopb32VbVqyqttrdJ3gE5CZGVCNoBwAAAs7y+Sd4BuQlpl6jZ/v/9f5Kam0neAVEJopb32VXVqiqzvL5J3gG5Cd+WCNoAAP8/maGiSd4BJAtpl6jZAAD9f3d9fkneASQL35YI2gEA/z93fX5J3gGNC6KW99mqKqoqd31+Sd4BpQvflqjZ/z//P3d9fkneASQLkZUw2gIAAAB3fX5J3gGlC5GVCNr/PwEAd31+Sd4BjQuilvfZqyqqKnd9fkneASQL35YI2gAA/z93fX5J3gHaC5GVqNn9fwIAd31+Sd4BjQuilvfZqiqrKnd9fkneAaULkZUI2v8/AAB3fX5J3gEECd+RI9ECgAIAd31+Sd4BBAmRlSPRAoD+/3d9fkneATkJkZXC0AGAAcB5f4FJ3gE5Cd+RwtABgP8/eoCBSd4BOQnfkcLQAYAAQHd9fkneATkJkZXC0AGAAMB3fX5J3gG5CZGVmtACgAKAd31+Sd4BuQnfkZrQAoD+f3d9fkneAbkJ35Ga0P5/AoB3fX5J3gEkC9+RmtACgAKAd31+Sd4BJAuRkMLQAMABgHd9fkneAbkJkZDC0ABAAYB3fX5J3gG5CZGQwtD/PwGAd31+Sd4BJAuRkMLQAcABgHd9fkneASQLB5Aj0f7/AoB3fX5J3gG5CQeQI9ECAAKAd31+Sd4BJAvfkZrQ/n/+f3d9fkneASQLkZWa0P5/AoB3fX5J3gGlC5GVwtD/fwDAd31+Sd4BpQvfkcLQ/38AQHd9fkneAaUL35HC0P9//z93fX5J3gGlC5GVwtD/fwHAd31+Sd4B2guRlSPR/n/+/3d9fkneAdoL35Ej0f5/AgB3fX5J3gG5CWmXI9ECAP5/d31+Sd4BJAtplyPR/v/+f3d9fkneASQL35bC0AHA/393fX5J3gG5Cd+WwtD/P/9/d31+Sd4BuQnflsLQAED/f3d9fkneASQL35bC0ADA/393fX5J3gEkC5GVmtACgP5/d31+Sd4BuQmRlZrQ/n/+f3d9fkneAbkJB5Co2QEAA4CaoaNJ3gEkCweQqNn//wOAd31+Sd4BJAuRkAjaAAAAwHd9fkneAbkJkZAI2gAAAMCmr7BJ3gEkC9+RMNr/////d31+Sd4BuQnfkTDaAQD//6CoqUneAbkJ35Ew2v//AQCgqKlJ3gG5CZGVMNr/////oKipSd4BOQnfkQjaAMAAALO8vkneATkJkZUI2gDAAACzvL5J3gEECZGVqNkDgP//ucLESd4BBAnfkajZA4ABALnCxEneAbkJkZUw2gEAAQCgqKlJ3gEkC5GVMNr//wEAd31+Sd4BuQnflgjaAAAAQJmhokneASQL35YI2gAAAEB3fX5J3gEkC2mXqNn///1/d31+Sd4BuQlpl6jZAQD9f5Kam0neAdoL35Go2f1/AQB3fX5J3gHaC5GVqNn9f///d31+Sd4BpQuRlQjaAEAAAHd9fkneAaUL35EI2gBAAAB3fX5J3gEkC5GVMNoBAP//d31+Sd4BJAvfkTDaAQABAHd9fkneAbkJB5Aj0f//A4B3fX5J3gG5CQeQqNn+/wKAmqGjSd4BOQmRkKjZAcAAwK62uEneATkJkZAj0QHAAMB3fX5J3gE5CZGQI9EAwAHAd31+Sd4BOQmRkKjZAMABwK62uEneAQQJ35Go2QKA/v+5wsRJ3gEECd+RI9EDgP//d31+Sd4BBAmRlSPRA4ABAHd9fkneAQQJkZWo2QKAAgC5wsRJ3gE5Cd+WqNkAwP8/rba4Sd4BOQnfliPRAMD/P3d9fkneATkJ35Yj0QHAAEB3fX5J3gE5Cd+WqNkBwABArba4Sd4BuQlpl6jZ/v/+f5Kam0neAbkJaZcj0f///X93fX5J3gHaC9+RI9H9f///d31+Sd4B2gvfkajZ/n/+/3d9fkneAaULkZCo2QBAAcB6gIFJ3gGlC5GQI9EAQAHAd31+Sd4BpQuRkCPR/z8AwHd9fkneAaULkZCo2f8/AMB3fX5J3gEkCweQqNkCAAKAd31+Sd4BJAsHkCPRAQADgHd9fkneASQLaZcj0QEA/X93fX5J3gEkC2mXqNkCAP5/d31+Sd4BpQvflqjZ/z8AQHd9fkneAaUL35Yj0f8/AEB3fX5J3gGlC9+WI9EAQP8/d31+Sd4BpQvflqjZAED/P3d9fkneAdoLkZWo2f5/AgB3fX5J3gHaC5GVI9H9fwEAd31+Sd4BBAnfkSPRAYAAAHd9fkneAQQJ35Go2QGAAAC5wsRJ3gEECZGVqNkBgAAAucLESd4BBAmRlSPRAYAAAHd9fkneAbkJ35Ga0P9//393fX5J3gG5CZGVmtD/f/9/d31+Sd4BJAuRlZrQ/3//f3d9fkneASQL35Ga0P9//393fX5J3gG5CQeQI9EAAAGAd31+Sd4BJAsHkCPRAAABgHd9fkneASQLB5Co2QAAAYB3fX5J3gG5CQeQqNkAAAGAmqGjSd4B2gvfkSPR/38AAHd9fkneAdoLkZUj0f9/AAB3fX5J3gHaC5GVqNn/fwAAd31+Sd4B2gvfkajZ/38AAHd9fkneAbkJaZcj0QAA/393fX5J3gG5CWmXqNkAAP9/kpqbSd4BJAtpl6jZAAD/f3d9fkneASQLaZcj0QAA/393fX5J3gG5Cd+RMNoAAAAAoKipSd4BJAvfkTDaAAAAAHd9fkneASQLkZUw2gAAAAB3fX5J3gG5CZGVMNoAAAAAoKipSd4BZvTxbCPRAYACAHd9f0neAZv08WzC0AKAAMB4fn9J3gGz9OBr1NCrqquqd31+Sd4Bm/SjayPRAMAAwHd9fkneARv18Wya0P5/AYB3fX5J3gEb9aNrwtAAwAKAd31+Sd4Bs/Tga9TQrKqrqnd9fkneAZv08WzC0AGAAMB4fn9J3gEb9RlrI9H+/wOAd31+Sd4Bs/Tga9TQq6qsqnd9fkneARv1o2vC0ADAAYB3fX5J3gGG9hlrI9H+/wGAoKipSd4Bhvaja8LQAEACgKavsEneAe/24GvU0FVVq6q5wsRJ3gEH96NrI9EAQADAs7y+Sd4BhvbxbJrQ/3/9f5qio0neAQf38WzC0P5/AMCttrhJ3gHv9uBr1NBVVayqrra4Sd4Bhvaja8LQAEABgKavsEneATz38Wwj0f1//v+zvL5J3gHv9uBr1NBUVauqr7e5Sd4BB/fxbMLQ/38AwK22uEneAWb0o3Aj0QOAAgB3fX5J3gGb9PFxI9EAwABAeH1/Sd4Bs/S0cdTQrKpVVXd9fkneAZv0o3DC0AGAAEB5f4BJ3gEb9XtyI9ECAP9/d31+Sd4BG/XxccLQAMD+f3d9fkneAbP0tHHU0KuqVVV3fX5J3gEb9aNwmtABgAOAd31+Sd4Bm/SjcMLQAoAAQHl/gEneAbP0tHHU0KuqVFV4fn9J3gEb9fFxwtAAwP9/d31+Sd4BPPejcCPR/3/+/662uEneAQf3o3DC0P5/AECzvL5J3gHv9rRx1NBVVVVVpKyuSd4BB/fxcSPRAEAAQKGpq0neAYb2o3Ca0AKA/3+aoaNJ3gGG9vFxwtAAQP5/i5KUSd4B7/a0cdTQVFVVVaGpq0neAQf3o3DC0P9/AECzvL5J3gGG9ntyI9ECAP1/i5KTSd4B7/a0cdTQVVVUVZujpUneAYb28XHC0ABA/3+LkpRJ3gEb9RlrqNkAAAOAd31+Sd4BG/Wjawja//8BwHd9fkneAbP04Gv32VbVVtV3fX5J3gGb9KNrqNkBwAHAd31+Sd4BG/XxbDDa/v8AAHd9fkneAZv08WwI2gHA//93fX5J3gGz9OBr99lV1VbVd31+Sd4BG/WjawjaAAABwHd9fkneAWb08Wyo2QOA/v93fX5J3gGz9OBr99lW1VXVd31+Sd4Bm/TxbAjaAcAAAHd9fkneAYb2GWuo2QIAA4CgqKlJ3gEH96NrqNn/PwHAucLESd4B7/bga/fZqypW1bO8vkneAYb2o2sI2gAAAcCgqKlJ3gE89/FsqNn9fwAAs7y+Sd4BB/fxbAja/z///7O8vkneAe/24Gv32aoqVtWzvL5J3gGG9vFsMNoAAP//pq6wSd4BhvajawjaAQABwKCoqUneAe/24Gv32aoqVdWzvL5J3gEH9/FsCNr/PwAAs7y+Sd4BZvSjcKjZA4AAAHd9fkneAZv0o3AI2gHAAQB3fX5J3gGz9LRx99lW1aoqd31+Sd4Bm/TxcajZAcD/P3h9f0neARv1o3Aw2gAAAQB3fX5J3gEb9fFxCNr///8/d31+Sd4Bs/S0cffZVtWrKnd9fkneAZv0o3AI2gHAAAB3fX5J3gEb9XtyqNn+//1/d31+Sd4Bs/S0cffZVdWqKnd9fkneARv18XEI2gAA/z93fX5J3gGG9ntyqNkAAP1/k5ucSd4BhvbxcQjaAQD/P6CoqUneAe/2tHH32aoqqiqzvL5J3gEH9/FxqNn/P/8/rra4Sd4BhvajcDDaAgAAAKausEneAQf3o3AI2v8/AQCzvL5J3gHv9rRx99mrKqoqrra4Sd4BhvbxcQjaAAD/P6CoqUneATz3o3Co2f1/AgCzvL5J3gHv9rRx99mqKqsqs7y+Sd4BB/ejcAja/z8AALO8vkneAWb08Wwj0QKAAgB3fX9J3gFm9KNwI9ECgP7/d31+Sd4Bm/SjcMLQAYABwHl/gEneAZv08WzC0AGA/z95f4BJ3gGb9PFswtABgABAeH5/Sd4Bm/SjcMLQAYAAwHh+f0neARv1o3Ca0AKAAoB3fX5J3gEb9fFsmtACgP5/d31+Sd4BG/XxbJrQ/n8CgHd9fkneAYb28Wya0AKAAoCaoqNJ3gGG9qNrwtAAwAGApq+wSd4BG/Wja8LQAEABgHd9fkneARv1o2vC0P8/AYB3fX5J3gGG9qNrwtABwAGAmaGiSd4BhvYZayPR/v8CgKCoqUneARv1GWsj0QIAAoB3fX5J3gGG9vFsmtD+f/5/mqKjSd4BhvajcJrQ/n8CgJqho0neAQf3o3DC0P9/AMCzvL5J3gEH9/FswtD/fwBAs7y+Sd4BB/fxbMLQ/3//P622uEneAQf3o3DC0P9/AcCttrhJ3gE896NwI9H+f/7/rra4Sd4BPPfxbCPR/n8CALO8vkneARv1e3Ij0QIA/n93fX5J3gGG9ntyI9H+//5/i5KTSd4BhvbxccLQAcD/f4uSlEneARv18XHC0P8//393fX5J3gEb9fFxwtAAQP9/d31+Sd4BhvbxccLQAMD/f4ySlEneAYb2o3Ca0AKA/n+aoaNJ3gEb9aNwmtD+f/5/d31+Sd4BG/UZa6jZAQADgHd9fkneAYb2GWuo2f//A4CgqKlJ3gGG9qNrCNoAAADAoKipSd4BG/WjawjaAAAAwHd9fkneAYb28Www2v////+mrrBJ3gEb9fFsMNoBAP//d31+Sd4BG/XxbDDa//8BAHd9fkneARv1o3Aw2v////93fX5J3gGb9PFsCNoAwAAAd31+Sd4Bm/SjcAjaAMAAAHd9fkneAWb0o3Co2QOA//93fX5J3gFm9PFsqNkDgAEAd31+Sd4BG/WjcDDaAQABAHd9fkneAYb2o3Aw2v//AQCmrrBJ3gEb9fFxCNoAAABAd31+Sd4BhvbxcQjaAAAAQJmhokneAYb2e3Ko2f///X+Tm5xJ3gEb9XtyqNkBAP1/d31+Sd4BPPfxbKjZ/X8BALO8vkneATz3o3Co2f1///+zvL5J3gEH96NwCNoAQAAAs7y+Sd4BB/fxbAjaAEAAALO8vkneAYb2o3Aw2gEA//+mrrBJ3gGG9vFsMNoBAAEApq6wSd4BG/UZayPR//8DgHd9fkneARv1GWuo2f7/AoB3fX5J3gGb9KNrqNkBwADAd31+Sd4Bm/SjayPRAcAAwHd9fkneAZv0o2sj0QDAAcB3fX5J3gGb9KNrqNkAwAHAd31+Sd4BZvTxbKjZAoD+/3d9fkneAWb08Wwj0QOA//93fX9J3gFm9KNwI9EDgAEAd31+Sd4BZvSjcKjZAoACAHd9fkneAZv08XGo2QDA/z93fX5J3gGb9PFxI9EAwP8/d31+Sd4Bm/TxcSPRAcAAQHh9f0neAZv08XGo2QHAAEB4fX9J3gEb9XtyqNn+//5/d31+Sd4BG/V7ciPR///9f3d9fkneATz38Wwj0f1///+zvL5J3gE89/FsqNn+f/7/s7y+Sd4BB/eja6jZAEABwLnCxEneAQf3o2sj0QBAAcC5wsRJ3gEH96NrI9H/PwDAs7y+Sd4BB/eja6jZ/z8AwLO8vkneAYb2GWuo2QIAAoCgqKlJ3gGG9hlrI9EBAAOAoKipSd4BhvZ7ciPRAQD9f4uSk0neAYb2e3Ko2QIA/n+Tm5xJ3gEH9/FxqNn/PwBArra4Sd4BB/fxcSPR/z8AQKGpq0neAQf38XEj0QBA/z+aoqRJ3gEH9/FxqNkAQP8/qLCySd4BPPejcKjZ/n8CALO8vkneATz3o3Aj0f1/AQCutrhJ3gFm9PFsI9EBgAAAd31/Sd4BZvTxbKjZAYAAAHd9fkneAWb0o3Co2QGAAAB3fX5J3gFm9KNwI9EBgAAAd31+Sd4BG/XxbJrQ/3//f3d9fkneARv1o3Ca0P9//393fX5J3gGG9qNwmtD/f/9/mqGjSd4BhvbxbJrQ/3//f5qio0neARv1GWsj0QAAAYB3fX5J3gGG9hlrI9EAAAGAoKipSd4BhvYZa6jZAAABgKCoqUneARv1GWuo2QAAAYB3fX5J3gE89/FsI9H/fwAAs7y+Sd4BPPejcCPR/38AAK62uEneATz3o3Co2f9/AACzvL5J3gE89/FsqNn/fwAAs7y+Sd4BG/V7ciPRAAD/f3d9fkneARv1e3Ko2QAA/393fX5J3gGG9ntyqNkAAP9/k5ucSd4BhvZ7ciPRAAD/f4uSk0neARv18Www2gAAAAB3fX5J3gGG9vFsMNoAAAAApq6wSd4BhvajcDDaAAAAAKausEneARv1o3Aw2gAAAAB3fX5J3gFm9N+RI9EBgAIAd31+Sd4Bm/TfkcLQAoAAwHd9fkneAbP0zpDU0Kuqq6p3fX5J3gGb9JGQI9EAwADAd31+Sd4BG/XfkZrQ/n8BgHd9fkneARv1kZDC0ADAAoB3fX5J3gGz9M6Q1NCsqquqd31+Sd4Bm/TfkcLQAYAAwHd9fkneARv1B5Aj0f7/A4B3fX5J3gGz9M6Q1NCrqqyqd31+Sd4BG/WRkMLQAMABgHd9fkneAYb2B5Aj0f7/AYB3fX5J3gGG9pGQwtAAQAKAd31+Sd4B7/bOkNTQVVWrqn6EhkneAQf3kZAj0QBAAMB3fX5J3gGG9t+RmtD/f/1/d31+Sd4BB/ffkcLQ/n8AwHuBgkneAe/2zpDU0FVVrKp3fX5J3gGG9pGQwtAAQAGAd31+Sd4BPPffkSPR/X/+/3d9fkneAe/2zpDU0FRVq6p4fn9J3gEH99+RwtD/fwDAe4GCSd4BZvSRlSPRA4ACAHd9fkneAZv035Yj0QDAAEB3fX5J3gGz9KKW1NCsqlVVd31+Sd4Bm/SRlcLQAYAAQHd9fkneARv1aZcj0QIA/393fX5J3gEb9d+WwtAAwP5/d31+Sd4Bs/SiltTQq6pVVXd9fkneARv1kZWa0AGAA4B3fX5J3gGb9JGVwtACgABAd31+Sd4Bs/SiltTQq6pUVXd9fkneARv135bC0ADA/393fX5J3gE895GVI9H/f/7/d31+Sd4BB/eRlcLQ/n8AQHl/gEneAe/2opbU0FVVVVV7goNJ3gEH99+WI9EAQABAd31+Sd4BhvaRlZrQAoD/f3d9fkneAYb235bC0ABA/n93fX5J3gHv9qKW1NBUVVVVeX+ASd4BB/eRlcLQ/38AQHl/gEneAYb2aZcj0QIA/X93fX5J3gHv9qKW1NBVVVRVd31/Sd4BhvbflsLQAED/f3d9fkneARv1B5Co2QAAA4B3fX5J3gEb9ZGQCNr//wHAd31+Sd4Bs/TOkPfZVtVW1Xd9fkneAZv0kZCo2QHAAcB3fX5J3gEb9d+RMNr+/wAAd31+Sd4Bm/TfkQjaAcD//3d9fkneAbP0zpD32VXVVtV3fX5J3gEb9ZGQCNoAAAHAd31+Sd4BZvTfkajZA4D+/3d9fkneAbP0zpD32VbVVdV4fn9J3gGb9N+RCNoBwAAAd31+Sd4BhvYHkKjZAgADgJKZm0neAQf3kZCo2f8/AcC5wsRJ3gHv9s6Q99mrKlbVrba4Sd4BhvaRkAjaAAABwJmhokneATz335Go2f1/AACzvL5J3gEH99+RCNr/P///s7y+Sd4B7/bOkPfZqipW1bO8vkneAYb235Ew2gAA//+mrrBJ3gGG9pGQCNoBAAHAmaGiSd4B7/bOkPfZqipV1a21t0neAQf335EI2v8/AACzvL5J3gFm9JGVqNkDgAAAd31+Sd4Bm/SRlQjaAcABAHd9fkneAbP0opb32VbVqip3fX5J3gGb9N+WqNkBwP8/d31+Sd4BG/WRlTDaAAABAHd9fkneARv135YI2v///z93fX5J3gGz9KKW99lW1asqd31+Sd4Bm/SRlQjaAcAAAHd9fkneARv1aZeo2f7//X93fX5J3gGz9KKW99lV1aoqd31+Sd4BG/XflgjaAAD/P3d9fkneAYb2aZeo2QAA/X+TmptJ3gGG9t+WCNoBAP8/oKipSd4B7/ailvfZqiqqKrO8vkneAQf335ao2f8//z+ttrhJ3gGG9pGVMNoCAAAApq6wSd4BB/eRlQja/z8BALO8vkneAe/2opb32asqqiqzvL5J3gGG9t+WCNoAAP8/oKipSd4BPPeRlajZ/X8CALO8vkneAe/2opb32aoqqyqzvL5J3gEH95GVCNr/PwAAs7y+Sd4BZvTfkSPRAoACAHd9fkneAWb0kZUj0QKA/v93fX5J3gGb9JGVwtABgAHAd31+Sd4Bm/TfkcLQAYD/P3d9fkneAZv035HC0AGAAEB3fX5J3gGb9JGVwtABgADAd31+Sd4BG/WRlZrQAoACgHd9fkneARv135Ga0AKA/n93fX5J3gEb9d+RmtD+fwKAd31+Sd4BhvbfkZrQAoACgHd9fkneAYb2kZDC0ADAAYB3fX5J3gEb9ZGQwtAAQAGAd31+Sd4BG/WRkMLQ/z8BgHd9fkneAYb2kZDC0AHAAYB3fX5J3gGG9geQI9H+/wKAd31+Sd4BG/UHkCPRAgACgHd9fkneAYb235Ga0P5//n93fX5J3gGG9pGVmtD+fwKAd31+Sd4BB/eRlcLQ/38AwHl/gEneAQf335HC0P9/AEB5foBJ3gEH99+RwtD/f/8/e4GCSd4BB/eRlcLQ/38BwHyCg0neATz3kZUj0f5//v93fX5J3gE899+RI9H+fwIAd31+Sd4BG/VplyPRAgD+f3d9fkneAYb2aZcj0f7//n93fX5J3gGG9t+WwtABwP9/d31+Sd4BG/XflsLQ/z//f3d9fkneARv135bC0ABA/393fX5J3gGG9t+WwtAAwP9/d31+Sd4BhvaRlZrQAoD+f3d9fkneARv1kZWa0P5//n93fX5J3gEb9QeQqNkBAAOAd31+Sd4BhvYHkKjZ//8DgJKZm0neAYb2kZAI2gAAAMCZoaJJ3gEb9ZGQCNoAAADAd31+Sd4BhvbfkTDa/////6ausEneARv135Ew2gEA//93fX5J3gEb9d+RMNr//wEAd31+Sd4BG/WRlTDa/////3d9fkneAZv035EI2gDAAAB3fX5J3gGb9JGVCNoAwAAAd31+Sd4BZvSRlajZA4D//3d9fkneAWb035Go2QOAAQB3fX5J3gEb9ZGVMNoBAAEAd31+Sd4BhvaRlTDa//8BAKausEneARv135YI2gAAAEB3fX5J3gGG9t+WCNoAAABAmaGiSd4BhvZpl6jZ///9f5Oam0neARv1aZeo2QEA/X93fX5J3gE899+RqNn9fwEAs7y+Sd4BPPeRlajZ/X///7O8vkneAQf3kZUI2gBAAACzvL5J3gEH99+RCNoAQAAAs7y+Sd4BhvaRlTDaAQD//6ausEneAYb235Ew2gEAAQCmrrBJ3gEb9QeQI9H//wOAd31+Sd4BG/UHkKjZ/v8CgHd9fkneAZv0kZCo2QHAAMB3fX5J3gGb9JGQI9EBwADAd31+Sd4Bm/SRkCPRAMABwHd9fkneAZv0kZCo2QDAAcB3fX5J3gFm9N+RqNkCgP7/d31+Sd4BZvTfkSPRA4D//3d9fkneAWb0kZUj0QOAAQB3fX5J3gFm9JGVqNkCgAIAd31+Sd4Bm/TflqjZAMD/P3d9fkneAZv035Yj0QDA/z93fX5J3gGb9N+WI9EBwABAd31+Sd4Bm/TflqjZAcAAQHd9fkneARv1aZeo2f7//n93fX5J3gEb9WmXI9H///1/d31+Sd4BPPffkSPR/X///3d9fkneATz335Go2f5//v+zvL5J3gEH95GQqNkAQAHAucLESd4BB/eRkCPRAEABwHd9fkneAQf3kZAj0f8/AMB3fX5J3gEH95GQqNn/PwDAqLCySd4BhvYHkKjZAgACgJKZm0neAYb2B5Aj0QEAA4B3fX5J3gGG9mmXI9EBAP1/d31+Sd4BhvZpl6jZAgD+f5Oam0neAQf335ao2f8/AECttrhJ3gEH99+WI9H/PwBAd31+Sd4BB/ffliPRAED/P3d9fkneAQf335ao2QBA/z+ttrhJ3gE895GVqNn+fwIAs7y+Sd4BPPeRlSPR/X8BAHd9fkneAWb035Ej0QGAAAB3fX5J3gFm9N+RqNkBgAAAd31+Sd4BZvSRlajZAYAAAHd9fkneAWb0kZUj0QGAAAB3fX5J3gEb9d+RmtD/f/9/d31+Sd4BG/WRlZrQ/3//f3d9fkneAYb2kZWa0P9//393fX5J3gGG9t+RmtD/f/9/d31+Sd4BG/UHkCPRAAABgHd9fkneAYb2B5Aj0QAAAYB3fX5J3gGG9geQqNkAAAGAkpmbSd4BG/UHkKjZAAABgHd9fkneATz335Ej0f9/AAB3fX5J3gE895GVI9H/fwAAd31+Sd4BPPeRlajZ/38AALO8vkneATz335Go2f9/AACzvL5J3gEb9WmXI9EAAP9/d31+Sd4BG/Vpl6jZAAD/f3d9fkneAYb2aZeo2QAA/3+TmptJ3gGG9mmXI9EAAP9/d31+Sd4BG/XfkTDaAAAAAHd9fkneAYb235Ew2gAAAACmrrBJ3gGG9pGVMNoAAAAApq6wSd4BG/WRlTDaAAAAAHd9fkneAQAAAQACAAAAAgADAAEABAAFAAEABQACAAQABgAHAAQABwAFAAYACAAJAAYACQAHAAgACgALAAgACwAJAAoAAAADAAoAAwALAAMAAgAMAAMADAANAAIABQAOAAIADgAMAAUABwAPAAUADwAOAAcACQAQAAcAEAAPAAkACwARAAkAEQAQAAsAAwANAAsADQARAA0ADAASAA0AEgATAAwADgAUAAwAFAASAA4ADwAVAA4AFQAUAA8AEAAWAA8AFgAVABAAEQAXABAAFwAWABEADQATABEAEwAXABMAEgAYABMAGAAZABIAFAAaABIAGgAYABQAFQAbABQAGwAaABUAFgAcABUAHAAbABYAFwAdABYAHQAcABcAEwAZABcAGQAdABkAGAAeABkAHgAfABgAGgAgABgAIAAeABoAGwAhABoAIQAgABsAHAAiABsAIgAhABwAHQAjABwAIwAiAB0AGQAfAB0AHwAjAB8AHgAkAB8AJAAlAB4AIAAmAB4AJgAkACAAIQAnACAAJwAmACEAIgAoACEAKAAnACIAIwApACIAKQAoACMAHwAlACMAJQApACUAJAAqACUAKgArACQAJgAsACQALAAqACYAJwAtACYALQAsACcAKAAuACcALgAtACgAKQAvACgALwAuACkAJQArACkAKwAvACsAKgAwACsAMAAxACoALAAyACoAMgAwACwALQAzACwAMwAyAC0ALgA0AC0ANAAzAC4ALwA1AC4ANQA0AC8AKwAxAC8AMQA1ADEAMAA2ADEANgA3ADAAMgA4ADAAOAA2ADIAMwA5ADIAOQA4ADMANAA6ADMAOgA5ADQANQA7ADQAOwA6ADUAMQA3ADUANwA7ADcANgA8ADcAPAA9ADYAOAA+ADYAPgA8ADgAOQA/ADgAPwA+ADkAOgBAADkAQAA/ADoAOwBBADoAQQBAADsANwA9ADsAPQBBAD0APABCAD0AQgBDADwAPgBEADwARABCAD4APwBFAD4ARQBEAD8AQABGAD8ARgBFAEAAQQBHAEAARwBGAEEAPQBDAEEAQwBHAEMAQgBIAEMASABJAEIARABKAEIASgBIAEQARQBLAEQASwBKAEUARgBMAEUATABLAEYARwBNAEYATQBMAEcAQwBJAEcASQBNAEkASABOAEkATgBPAEgASgBQAEgAUABOAEoASwBRAEoAUQBQAEsATABSAEsAUgBRAEwATQBTAEwAUwBSAE0ASQBPAE0ATwBTAE8ATgBUAE8AVABVAE4AUABWAE4AVgBUAFAAUQBXAFAAVwBWAFEAUgBYAFEAWABXAFIAUwBZAFIAWQBYAFMATwBVAFMAVQBZAFUAVABaAFUAWgBbAFQAVgBcAFQAXABaAFYAVwBdAFYAXQBcAFcAWABeAFcAXgBdAFgAWQBfAFgAXwBeAFkAVQBbAFkAWwBfAFsAWgBgAFsAYABhAFoAXABiAFoAYgBgAFwAXQBjAFwAYwBiAF0AXgBkAF0AZABjAF4AXwBlAF4AZQBkAF8AWwBhAF8AYQBlAGEAYABmAGEAZgBnAGAAYgBoAGAAaABmAGIAYwBpAGIAaQBoAGMAZABqAGMAagBpAGQAZQBrAGQAawBqAGUAYQBnAGUAZwBrAGcAZgBsAGcAbABtAGYAaABuAGYAbgBsAGgAaQBvAGgAbwBuAGkAagBwAGkAcABvAGoAawBxAGoAcQBwAGsAZwBtAGsAbQBxAG0AbAByAG0AcgBzAGwAbgB0AGwAdAByAG4AbwB1AG4AdQB0AG8AcAB2AG8AdgB1AHAAcQB3AHAAdwB2AHEAbQBzAHEAcwB3AHMAcgB4AHMAeAB5AHIAdAB6AHIAegB4AHQAdQB7AHQAewB6AHUAdgB8AHUAfAB7AHYAdwB9AHYAfQB8AHcAcwB5AHcAeQB9AHkAeAB+AHkAfgB/AHgAegCAAHgAgAB+AHoAewCBAHoAgQCAAHsAfACCAHsAggCBAHwAfQCDAHwAgwCCAH0AeQB/AH0AfwCDAH8AfgCEAH8AhACFAH4AgACGAH4AhgCEAIAAgQCHAIAAhwCGAIEAggCIAIEAiACHAIIAgwCJAIIAiQCIAIMAfwCFAIMAhQCJAAEAAAAKAAoACAAGAAYABAABAAoABgABAIkAhQCEAIQAhgCHAIcAiACJAIQAhwCJAIoAiwCMAIoAjACNAIsAjgCPAIsAjwCMAI4AkACRAI4AkQCPAJAAkgCTAJAAkwCRAJIAlACVAJIAlQCTAJQAigCNAJQAjQCVAI0AjACWAI0AlgCXAIwAjwCYAIwAmACWAI8AkQCZAI8AmQCYAJEAkwCaAJEAmgCZAJMAlQCbAJMAmwCaAJUAjQCXAJUAlwCbAJcAlgCcAJcAnACdAJYAmACeAJYAngCcAJgAmQCfAJgAnwCeAJkAmgCgAJkAoACfAJoAmwChAJoAoQCgAJsAlwCdAJsAnQChAJ0AnACiAJ0AogCjAJwAngCkAJwApACiAJ4AnwClAJ4ApQCkAJ8AoACmAJ8ApgClAKAAoQCnAKAApwCmAKEAnQCjAKEAowCnAKMAogCoAKMAqACpAKIApACqAKIAqgCoAKQApQCrAKQAqwCqAKUApgCsAKUArACrAKYApwCtAKYArQCsAKcAowCpAKcAqQCtAKkAqACuAKkArgCvAKgAqgCwAKgAsACuAKoAqwCxAKoAsQCwAKsArACyAKsAsgCxAKwArQCzAKwAswCyAK0AqQCvAK0ArwCzAK8ArgC0AK8AtAC1AK4AsAC2AK4AtgC0ALAAsQC3ALAAtwC2ALEAsgC4ALEAuAC3ALIAswC5ALIAuQC4ALMArwC1ALMAtQC5ALUAtAC6ALUAugC7ALQAtgC8ALQAvAC6ALYAtwC9ALYAvQC8ALcAuAC+ALcAvgC9ALgAuQC/ALgAvwC+ALkAtQC7ALkAuwC/ALsAugDAALsAwADBALoAvADCALoAwgDAALwAvQDDALwAwwDCAL0AvgDEAL0AxADDAL4AvwDFAL4AxQDEAL8AuwDBAL8AwQDFAMEAwADGAMEAxgDHAMAAwgDIAMAAyADGAMIAwwDJAMIAyQDIAMMAxADKAMMAygDJAMQAxQDLAMQAywDKAMUAwQDHAMUAxwDLAMcAxgDMAMcAzADNAMYAyADOAMYAzgDMAMgAyQDPAMgAzwDOAMkAygDQAMkA0ADPAMoAywDRAMoA0QDQAMsAxwDNAMsAzQDRAM0AzADSAM0A0gDTAMwAzgDUAMwA1ADSAM4AzwDVAM4A1QDUAM8A0ADWAM8A1gDVANAA0QDXANAA1wDWANEAzQDTANEA0wDXANMA0gDYANMA2ADZANIA1ADaANIA2gDYANQA1QDbANQA2wDaANUA1gDcANUA3ADbANYA1wDdANYA3QDcANcA0wDZANcA2QDdANkA2ADeANkA3gDfANgA2gDgANgA4ADeANoA2wDhANoA4QDgANsA3ADiANsA4gDhANwA3QDjANwA4wDiAN0A2QDfAN0A3wDjAN8A3gDkAN8A5ADlAN4A4ADmAN4A5gDkAOAA4QDnAOAA5wDmAOEA4gDoAOEA6ADnAOIA4wDpAOIA6QDoAOMA3wDlAOMA5QDpAOUA5ADqAOUA6gDrAOQA5gDsAOQA7ADqAOYA5wDtAOYA7QDsAOcA6ADuAOcA7gDtAOgA6QDvAOgA7wDuAOkA5QDrAOkA6wDvAOsA6gDwAOsA8ADxAOoA7ADyAOoA8gDwAOwA7QDzAOwA8wDyAO0A7gD0AO0A9ADzAO4A7wD1AO4A9QD0AO8A6wDxAO8A8QD1APEA8AD2APEA9gD3APAA8gD4APAA+AD2APIA8wD5APIA+QD4APMA9AD6APMA+gD5APQA9QD7APQA+wD6APUA8QD3APUA9wD7APcA9gD8APcA/AD9APYA+AD+APYA/gD8APgA+QD/APgA/wD+APkA+gAAAfkAAAH/APoA+wABAfoAAQEAAfsA9wD9APsA/QABAf0A/AACAf0AAgEDAfwA/gAEAfwABAECAf4A/wAFAf4ABQEEAf8AAAEGAf8ABgEFAQABAQEHAQABBwEGAQEB/QADAQEBAwEHAQMBAgEIAQMBCAEJAQIBBAEKAQIBCgEIAQQBBQELAQQBCwEKAQUBBgEMAQUBDAELAQYBBwENAQYBDQEMAQcBAwEJAQcBCQENAQkBCAEOAQkBDgEPAQgBCgEQAQgBEAEOAQoBCwERAQoBEQEQAQsBDAESAQsBEgERAQwBDQETAQwBEwESAQ0BCQEPAQ0BDwETAQ8BDgEUAQ8BFAEVAQ4BEAEWAQ4BFgEUARABEQEXARABFwEWAREBEgEYAREBGAEXARIBEwEZARIBGQEYARMBDwEVARMBFQEZARUBFAEaARUBGgEbARQBFgEcARQBHAEaARYBFwEdARYBHQEcARcBGAEeARcBHgEdARgBGQEfARgBHwEeARkBFQEbARkBGwEfARsBGgEgARsBIAEhARoBHAEiARoBIgEgARwBHQEjARwBIwEiAR0BHgEkAR0BJAEjAR4BHwElAR4BJQEkAR8BGwEhAR8BIQElASEBIAEmASEBJgEnASABIgEoASABKAEmASIBIwEpASIBKQEoASMBJAEqASMBKgEpASQBJQErASQBKwEqASUBIQEnASUBJwErAScBJgEsAScBLAEtASYBKAEuASYBLgEsASgBKQEvASgBLwEuASkBKgEwASkBMAEvASoBKwExASoBMQEwASsBJwEtASsBLQExAS0BLAGLAC0BiwCKACwBLgGOACwBjgCLAC4BLwGQAC4BkACOAC8BMAGSAC8BkgCQADABMQGUADABlACSADEBLQGKADEBigCUADIBMwE0ATIBNAE1ATMBNgE3ATMBNwE0ATYBOAE5ATYBOQE3ATgBOgE7ATgBOwE5AToBPAE9AToBPQE7ATwBMgE1ATwBNQE9ATUBNAE+ATUBPgE/ATQBNwFAATQBQAE+ATcBOQFBATcBQQFAATkBOwFCATkBQgFBATsBPQFDATsBQwFCAT0BNQE/AT0BPwFDAT8BPgFEAT8BRAFFAT4BQAFGAT4BRgFEAUABQQFHAUABRwFGAUEBQgFIAUEBSAFHAUIBQwFJAUIBSQFIAUMBPwFFAUMBRQFJAUUBRAFKAUUBSgFLAUQBRgFMAUQBTAFKAUYBRwFNAUYBTQFMAUcBSAFOAUcBTgFNAUgBSQFPAUgBTwFOAUkBRQFLAUkBSwFPAUsBSgFQAUsBUAFRAUoBTAFSAUoBUgFQAUwBTQFTAUwBUwFSAU0BTgFUAU0BVAFTAU4BTwFVAU4BVQFUAU8BSwFRAU8BUQFVAVEBUAFWAVEBVgFXAVABUgFYAVABWAFWAVIBUwFZAVIBWQFYAVMBVAFaAVMBWgFZAVQBVQFbAVQBWwFaAVUBUQFXAVUBVwFbAVcBVgFcAVcBXAFdAVYBWAFeAVYBXgFcAVgBWQFfAVgBXwFeAVkBWgFgAVkBYAFfAVoBWwFhAVoBYQFgAVsBVwFdAVsBXQFhAV0BXAFiAV0BYgFjAVwBXgFkAVwBZAFiAV4BXwFlAV4BZQFkAV8BYAFmAV8BZgFlAWABYQFnAWABZwFmAWEBXQFjAWEBYwFnAWMBYgFoAWMBaAFpAWIBZAFqAWIBagFoAWQBZQFrAWQBawFqAWUBZgFsAWUBbAFrAWYBZwFtAWYBbQFsAWcBYwFpAWcBaQFtAWkBaAFuAWkBbgFvAWgBagFwAWgBcAFuAWoBawFxAWoBcQFwAWsBbAFyAWsBcgFxAWwBbQFzAWwBcwFyAW0BaQFvAW0BbwFzAW8BbgF0AW8BdAF1AW4BcAF2AW4BdgF0AXABcQF3AXABdwF2AXEBcgF4AXEBeAF3AXIBcwF5AXIBeQF4AXMBbwF1AXMBdQF5AXUBdAF6AXUBegF7AXQBdgF8AXQBfAF6AXYBdwF9AXYBfQF8AXcBeAF+AXcBfgF9AXgBeQF/AXgBfwF+AXkBdQF7AXkBewF/AXsBegGAAXsBgAGBAXoBfAGCAXoBggGAAXwBfQGDAXwBgwGCAX0BfgGEAX0BhAGDAX4BfwGFAX4BhQGEAX8BewGBAX8BgQGFAYEBgAGGAYEBhgGHAYABggGIAYABiAGGAYIBgwGJAYIBiQGIAYMBhAGKAYMBigGJAYQBhQGLAYQBiwGKAYUBgQGHAYUBhwGLAYcBhgGMAYcBjAGNAYYBiAGOAYYBjgGMAYgBiQGPAYgBjwGOAYkBigGQAYkBkAGPAYoBiwGRAYoBkQGQAYsBhwGNAYsBjQGRAY0BjAGSAY0BkgGTAYwBjgGUAYwBlAGSAY4BjwGVAY4BlQGUAY8BkAGWAY8BlgGVAZABkQGXAZABlwGWAZEBjQGTAZEBkwGXAZMBkgGYAZMBmAGZAZIBlAGaAZIBmgGYAZQBlQGbAZQBmwGaAZUBlgGcAZUBnAGbAZYBlwGdAZYBnQGcAZcBkwGZAZcBmQGdAZkBmAGeAZkBngGfAZgBmgGgAZgBoAGeAZoBmwGhAZoBoQGgAZsBnAGiAZsBogGhAZwBnQGjAZwBowGiAZ0BmQGfAZ0BnwGjAZ8BngGkAZ8BpAGlAZ4BoAGmAZ4BpgGkAaABoQGnAaABpwGmAaEBogGoAaEBqAGnAaIBowGpAaIBqQGoAaMBnwGlAaMBpQGpAaUBpAGqAaUBqgGrAaQBpgGsAaQBrAGqAaYBpwGtAaYBrQGsAacBqAGuAacBrgGtAagBqQGvAagBrwGuAakBpQGrAakBqwGvAasBqgGwAasBsAGxAaoBrAGyAaoBsgGwAawBrQGzAawBswGyAa0BrgG0Aa0BtAGzAa4BrwG1Aa4BtQG0Aa8BqwGxAa8BsQG1AbEBsAG2AbEBtgG3AbABsgG4AbABuAG2AbIBswG5AbIBuQG4AbMBtAG6AbMBugG5AbQBtQG7AbQBuwG6AbUBsQG3AbUBtwG7AbcBtgG8AbcBvAG9AbYBuAG+AbYBvgG8AbgBuQG/AbgBvwG+AbkBugHAAbkBwAG/AboBuwHBAboBwQHAAbsBtwG9AbsBvQHBAb0BvAHCAb0BwgHDAbwBvgHEAbwBxAHCAb4BvwHFAb4BxQHEAb8BwAHGAb8BxgHFAcABwQHHAcABxwHGAcEBvQHDAcEBwwHHAcMBwgHIAcMByAHJAcIBxAHKAcIBygHIAcQBxQHLAcQBywHKAcUBxgHMAcUBzAHLAcYBxwHNAcYBzQHMAccBwwHJAccByQHNAckByAHOAckBzgHPAcgBygHQAcgB0AHOAcoBywHRAcoB0QHQAcsBzAHSAcsB0gHRAcwBzQHTAcwB0wHSAc0ByQHPAc0BzwHTAc8BzgHUAc8B1AHVAc4B0AHWAc4B1gHUAdAB0QHXAdAB1wHWAdEB0gHYAdEB2AHXAdIB0wHZAdIB2QHYAdMBzwHVAdMB1QHZAdUB1AEzAdUBMwEyAdQB1gE2AdQBNgEzAdYB1wE4AdYBOAE2AdcB2AE6AdcBOgE4AdgB2QE8AdgBPAE6AdkB1QEyAdkBMgE8AdoB2wHcAdoB3AHdAd0B3AHeAd0B3gHfAd8B3gHgAd8B4AHhAeEB4AHiAeEB4gHjAeMB4gHkAeMB5AHlAeUB5AHmAeUB5gHnAecB5gHoAecB6AHpAekB6AHqAekB6gHrAesB6gHsAesB7AHtAe0B7AHuAe0B7gHvAe8B7gHwAe8B8AHxAfEB8AHyAfEB8gHzAfMB8gH0AfMB9AH1AfUB9AH2AfUB9gH3AfcB9gH4AfcB+AH5AfkB+AH6AfkB+gH7AfsB+gH8AfsB/AH9Af0B/AH+Af0B/gH/Af8B/gEAAv8BAAIBAgECAAICAgECAgIDAgMCAgIEAgMCBAIFAgUCBAIGAgUCBgIHAgcCBgIIAgcCCAIJAgkCCAIKAgkCCgILAgsCCgIMAgsCDAINAg0CDAIOAg0CDgIPAg8CDgIQAg8CEAIRAhECEALbAREC2wHaAdsBEgITAtsBEwLcAdwBEwIUAtwBFALeAd4BFAIVAt4BFQLgAeABFQIWAuABFgLiAeIBFgIXAuIBFwLkAeQBFwIYAuQBGALmAeYBGAIZAuYBGQLoAegBGQIaAugBGgLqAeoBGgIbAuoBGwLsAewBGwIcAuwBHALuAe4BHAIdAu4BHQLwAfABHQIeAvABHgLyAfIBHgIfAvIBHwL0AfQBHwIgAvQBIAL2AfYBIAIhAvYBIQL4AfgBIQIiAvgBIgL6AfoBIgIjAvoBIwL8AfwBIwIkAvwBJAL+Af4BJAIlAv4BJQIAAgACJQImAgACJgICAgICJgInAgICJwIEAgQCJwIoAgQCKAIGAgYCKAIpAgYCKQIIAggCKQIqAggCKgIKAgoCKgIrAgoCKwIMAgwCKwIsAgwCLAIOAg4CLAItAg4CLQIQAhACLQISAhACEgLbARICLgIvAhICLwITAhMCLwIwAhMCMAIUAhQCMAIxAhQCMQIVAhUCMQIyAhUCMgIWAhYCMgIzAhYCMwIXAhcCMwI0AhcCNAIYAhgCNAI1AhgCNQIZAhkCNQI2AhkCNgIaAhoCNgI3AhoCNwIbAhsCNwI4AhsCOAIcAhwCOAI5AhwCOQIdAh0COQI6Ah0COgIeAh4COgI7Ah4COwIfAh8COwI8Ah8CPAIgAiACPAI9AiACPQIhAiECPQI+AiECPgIiAiICPgI/AiICPwIjAiMCPwJAAiMCQAIkAiQCQAJBAiQCQQIlAiUCQQJCAiUCQgImAiYCQgJDAiYCQwInAicCQwJEAicCRAIoAigCRAJFAigCRQIpAikCRQJGAikCRgIqAioCRgJHAioCRwIrAisCRwJIAisCSAIsAiwCSAJJAiwCSQItAi0CSQIuAi0CLgISAi4CSgJLAi4CSwIvAi8CSwJMAi8CTAIwAjACTAJNAjACTQIxAjECTQJOAjECTgIyAjICTgJPAjICTwIzAjMCTwJQAjMCUAI0AjQCUAJRAjQCUQI1AjUCUQJSAjUCUgI2AjYCUgJTAjYCUwI3AjcCUwJUAjcCVAI4AjgCVAJVAjgCVQI5AjkCVQJWAjkCVgI6AjoCVgJXAjoCVwI7AjsCVwJYAjsCWAI8AjwCWAJZAjwCWQI9Aj0CWQJaAj0CWgI+Aj4CWgJbAj4CWwI/Aj8CWwJcAj8CXAJAAkACXAJdAkACXQJBAkECXQJeAkECXgJCAkICXgJfAkICXwJDAkMCXwJgAkMCYAJEAkQCYAJhAkQCYQJFAkUCYQJiAkUCYgJGAkYCYgJjAkYCYwJHAkcCYwJkAkcCZAJIAkgCZAJlAkgCZQJJAkkCZQJKAkkCSgIuAkoCZgJnAkoCZwJLAksCZwJoAksCaAJMAkwCaAJpAkwCaQJNAk0CaQJqAk0CagJOAk4CagJrAk4CawJPAk8CawJsAk8CbAJQAlACbAJtAlACbQJRAlECbQJuAlECbgJSAlICbgJvAlICbwJTAlMCbwJwAlMCcAJUAlQCcAJxAlQCcQJVAlUCcQJyAlUCcgJWAlYCcgJzAlYCcwJXAlcCcwJ0AlcCdAJYAlgCdAJ1AlgCdQJZAlkCdQJ2AlkCdgJaAloCdgJ3AloCdwJbAlsCdwJ4AlsCeAJcAlwCeAJ5AlwCeQJdAl0CeQJ6Al0CegJeAl4CegJ7Al4CewJfAl8CewJ8Al8CfAJgAmACfAJ9AmACfQJhAmECfQJ+AmECfgJiAmICfgJ/AmICfwJjAmMCfwKAAmMCgAJkAmQCgAKBAmQCgQJlAmUCgQJmAmUCZgJKAmYCggKDAmYCgwJnAmcCgwKEAmcChAJoAmgChAKFAmgChQJpAmkChQKGAmkChgJqAmoChgKHAmoChwJrAmsChwKIAmsCiAJsAmwCiAKJAmwCiQJtAm0CiQKKAm0CigJuAm4CigKLAm4CiwJvAm8CiwKMAm8CjAJwAnACjAKNAnACjQJxAnECjQKOAnECjgJyAnICjgKPAnICjwJzAnMCjwKQAnMCkAJ0AnQCkAKRAnQCkQJ1AnUCkQKSAnUCkgJ2AnYCkgKTAnYCkwJ3AncCkwKUAncClAJ4AngClAKVAngClQJ5AnkClQKWAnkClgJ6AnoClgKXAnoClwJ7AnsClwKYAnsCmAJ8AnwCmAKZAnwCmQJ9An0CmQKaAn0CmgJ+An4CmgKbAn4CmwJ/An8CmwKcAn8CnAKAAoACnAKdAoACnQKBAoECnQKCAoECggJmAoIC2gHdAYIC3QGDAoMC3QHfAYMC3wGEAoQC3wHhAYQC4QGFAoUC4QHjAYUC4wGGAoYC4wHlAYYC5QGHAocC5QHnAYcC5wGIAogC5wHpAYgC6QGJAokC6QHrAYkC6wGKAooC6wHtAYoC7QGLAosC7QHvAYsC7wGMAowC7wHxAYwC8QGNAo0C8QHzAY0C8wGOAo4C8wH1AY4C9QGPAo8C9QH3AY8C9wGQApAC9wH5AZAC+QGRApEC+QH7AZEC+wGSApIC+wH9AZIC/QGTApMC/QH/AZMC/wGUApQC/wEBApQCAQKVApUCAQIDApUCAwKWApYCAwIFApYCBQKXApcCBQIHApcCBwKYApgCBwIJApgCCQKZApkCCQILApkCCwKaApoCCwINApoCDQKbApsCDQIPApsCDwKcApwCDwIRApwCEQKdAp0CEQLaAZ0C2gGCAp4CnwKgAp4CoAKhAp8CogKjAp8CowKgAqICpAKlAqICpQKjAqQCpgKnAqQCpwKlAqYCqAKpAqYCqQKnAqgCqgKrAqgCqwKpAqoCrAKtAqoCrQKrAqwCrgKvAqwCrwKtAq4CsAKxAq4CsQKvArACsgKzArACswKxArICtAK1ArICtQKzArQCtgK3ArQCtwK1ArYCuAK5ArYCuQK3ArgCugK7ArgCuwK5AroCvAK9AroCvQK7ArwCvgK/ArwCvwK9Ar4CwALBAr4CwQK/AsACwgLDAsACwwLBAsICxALFAsICxQLDAsQCxgLHAsQCxwLFAsYCyALJAsYCyQLHAsgCygLLAsgCywLJAsoCzALNAsoCzQLLAswCzgLPAswCzwLNAs4C0ALRAs4C0QLPAtAC0gLTAtAC0wLRAtIC1ALVAtIC1QLTAtQCngKhAtQCoQLVAqECoALWAqEC1gLXAqACowLYAqAC2ALWAqMCpQLZAqMC2QLYAqUCpwLaAqUC2gLZAqcCqQLbAqcC2wLaAqkCqwLcAqkC3ALbAqsCrQLdAqsC3QLcAq0CrwLeAq0C3gLdAq8CsQLfAq8C3wLeArECswLgArEC4ALfArMCtQLhArMC4QLgArUCtwLiArUC4gLhArcCuQLjArcC4wLiArkCuwLkArkC5ALjArsCvQLlArsC5QLkAr0CvwLmAr0C5gLlAr8CwQLnAr8C5wLmAsECwwLoAsEC6ALnAsMCxQLpAsMC6QLoAsUCxwLqAsUC6gLpAscCyQLrAscC6wLqAskCywLsAskC7ALrAssCzQLtAssC7QLsAs0CzwLuAs0C7gLtAs8C0QLvAs8C7wLuAtEC0wLwAtEC8ALvAtMC1QLxAtMC8QLwAtUCoQLXAtUC1wLxAtcC1gLyAtcC8gLzAtYC2AL0AtYC9ALyAtgC2QL1AtgC9QL0AtkC2gL2AtkC9gL1AtoC2wL3AtoC9wL2AtsC3AL4AtsC+AL3AtwC3QL5AtwC+QL4At0C3gL6At0C+gL5At4C3wL7At4C+wL6At8C4AL8At8C/AL7AuAC4QL9AuAC/QL8AuEC4gL+AuEC/gL9AuIC4wL/AuIC/wL+AuMC5AIAA+MCAAP/AuQC5QIBA+QCAQMAA+UC5gICA+UCAgMBA+YC5wIDA+YCAwMCA+cC6AIEA+cCBAMDA+gC6QIFA+gCBQMEA+kC6gIGA+kCBgMFA+oC6wIHA+oCBwMGA+sC7AIIA+sCCAMHA+wC7QIJA+wCCQMIA+0C7gIKA+0CCgMJA+4C7wILA+4CCwMKA+8C8AIMA+8CDAMLA/AC8QINA/ACDQMMA/EC1wLzAvEC8wINA/MC8gIOA/MCDgMPA/IC9AIQA/ICEAMOA/QC9QIRA/QCEQMQA/UC9gISA/UCEgMRA/YC9wITA/YCEwMSA/cC+AIUA/cCFAMTA/gC+QIVA/gCFQMUA/kC+gIWA/kCFgMVA/oC+wIXA/oCFwMWA/sC/AIYA/sCGAMXA/wC/QIZA/wCGQMYA/0C/gIaA/0CGgMZA/4C/wIbA/4CGwMaA/8CAAMcA/8CHAMbAwADAQMdAwADHQMcAwEDAgMeAwEDHgMdAwIDAwMfAwIDHwMeAwMDBAMgAwMDIAMfAwQDBQMhAwQDIQMgAwUDBgMiAwUDIgMhAwYDBwMjAwYDIwMiAwcDCAMkAwcDJAMjAwgDCQMlAwgDJQMkAwkDCgMmAwkDJgMlAwoDCwMnAwoDJwMmAwsDDAMoAwsDKAMnAwwDDQMpAwwDKQMoAw0D8wIPAw0DDwMpAw8DDgMqAw8DKgMrAw4DEAMsAw4DLAMqAxADEQMtAxADLQMsAxEDEgMuAxEDLgMtAxIDEwMvAxIDLwMuAxMDFAMwAxMDMAMvAxQDFQMxAxQDMQMwAxUDFgMyAxUDMgMxAxYDFwMzAxYDMwMyAxcDGAM0AxcDNAMzAxgDGQM1AxgDNQM0AxkDGgM2AxkDNgM1AxoDGwM3AxoDNwM2AxsDHAM4AxsDOAM3AxwDHQM5AxwDOQM4Ax0DHgM6Ax0DOgM5Ax4DHwM7Ax4DOwM6Ax8DIAM8Ax8DPAM7AyADIQM9AyADPQM8AyEDIgM+AyEDPgM9AyIDIwM/AyIDPwM+AyMDJANAAyMDQAM/AyQDJQNBAyQDQQNAAyUDJgNCAyUDQgNBAyYDJwNDAyYDQwNCAycDKANEAycDRANDAygDKQNFAygDRQNEAykDDwMrAykDKwNFAysDKgNGAysDRgNHAyoDLANIAyoDSANGAywDLQNJAywDSQNIAy0DLgNKAy0DSgNJAy4DLwNLAy4DSwNKAy8DMANMAy8DTANLAzADMQNNAzADTQNMAzEDMgNOAzEDTgNNAzIDMwNPAzIDTwNOAzMDNANQAzMDUANPAzQDNQNRAzQDUQNQAzUDNgNSAzUDUgNRAzYDNwNTAzYDUwNSAzcDOANUAzcDVANTAzgDOQNVAzgDVQNUAzkDOgNWAzkDVgNVAzoDOwNXAzoDVwNWAzsDPANYAzsDWANXAzwDPQNZAzwDWQNYAz0DPgNaAz0DWgNZAz4DPwNbAz4DWwNaAz8DQANcAz8DXANbA0ADQQNdA0ADXQNcA0EDQgNeA0EDXgNdA0IDQwNfA0IDXwNeA0MDRANgA0MDYANfA0QDRQNhA0QDYQNgA0UDKwNHA0UDRwNhA0cDRgOfAkcDnwKeAkYDSAOiAkYDogKfAkgDSQOkAkgDpAKiAkkDSgOmAkkDpgKkAkoDSwOoAkoDqAKmAksDTAOqAksDqgKoAkwDTQOsAkwDrAKqAk0DTgOuAk0DrgKsAk4DTwOwAk4DsAKuAk8DUAOyAk8DsgKwAlADUQO0AlADtAKyAlEDUgO2AlEDtgK0AlIDUwO4AlIDuAK2AlMDVAO6AlMDugK4AlQDVQO8AlQDvAK6AlUDVgO+AlUDvgK8AlYDVwPAAlYDwAK+AlcDWAPCAlcDwgLAAlgDWQPEAlgDxALCAlkDWgPGAlkDxgLEAloDWwPIAloDyALGAlsDXAPKAlsDygLIAlwDXQPMAlwDzALKAl0DXgPOAl0DzgLMAl4DXwPQAl4D0ALOAl8DYAPSAl8D0gLQAmADYQPUAmAD1ALSAmEDRwOeAmEDngLUAmIDYwNkA2IDZANlA2YDZwNoA2YDaANpA2oDZQNrA2oDawNsA20DbgNvA20DbwNwA3EDcgNzA3EDcwN0A3UDcAN2A3UDdgN3A3gDeQN6A3gDegN7A3wDfQN+A3wDfgN5A38DgAOBA38DgQOCA4MDhAOFA4MDhQOGA4cDiAOJA4cDiQOKA4sDhgOMA4sDjAONA44DjwOQA44DkAORA5IDkwOUA5IDlAOVA5YDkQOXA5YDlwOYA5kDmgObA5kDmwOcA50DngOfA50DnwOaA6ADoQOiA6ADogOjA6QDpQOmA6QDpgOnA6gDqQOqA6gDqgOrA6wDpwOtA6wDrQOuA68DsAOxA68DsQOyA7MDtAO1A7MDtQO2A7cDsgO4A7cDuAO5A7oDuwO8A7oDvAO9A74DvwPAA74DwAPBA8IDwwPEA8IDxAPFA8YDxwPIA8YDyAPJA8oDywPMA8oDzAPNA84DzwPQA84D0APRA9ID0wPUA9ID1APVA9YD1wPYA9YD2APZA9oD2wPcA9oD3APdA5UDnAPeA5UD3gPfA+AD4QOrA+ADqwOYA+ID4wPkA+ID5APlA+YD5wO2A+YDtgOuA+gD6QPqA+gD6gPrA+wD7QPuA+wD7gPvA6MDuQPwA6MD8APxA/ID8wP0A/ID9AP1A/YD9wP4A/YD+AP5A/oD+wP8A/oD/AP9A/4D/wMABP4DAAQBBAIEAwQEBAIEBAQFBAYEBwQIBAYECAQJBAoECwQMBAoEDAQNBA4EDwQQBA4EEAQRBBIEEwQUBBIEFAQVBBYEFwQYBBYEGAQZBBoEGwQcBBoEHAQdBB4EHwQgBB4EIAQhBCIEIwQkBCIEJAQlBCYEJwQoBCYEKAQpBCoEKwQsBCoELAQtBC4ELwQwBC4EMAQxBDIEMwQwBDIEMAQ0BDUENgQ3BDUENwQ4BDkEOgQ7BDkEOwQ8BD0EPgQ/BD0EPwRABEEEQgRDBEEEQwREBEUERgRHBEUERwRIBEkESgRHBEkERwRLBEwETQROBEwETgRPBFAEUQRSBFAEUgRTBFQEVQRWBFQEVgRRBFcEWARZBFcEWQRaBFsEXARdBFsEXQReBF8EYARZBF8EWQRhBGIEYwRkBGIEZARlBGYEZwRkBGYEZARoBGkEZQRqBGkEagRrBGwEbQRuBGwEbgRvBHAEcQRyBHAEcgRzBHQEdQR2BHQEdgR3BHgEeQR6BHgEegR7BHwEfQR+BHwEfgR/BIAEewSBBIAEgQR9BCoEggSDBCoEgwQxBIQETwRUBIQEVASFBIYEhwQ2BIYENgSIBIkEigQ1BIkENQSLBIwEjQSOBIwEjgSPBDoEkASRBDoEkQSSBI0EkwRIBI0ESASUBJUEQgSWBJUElgSXBJgEmQSaBJgEmgSbBEYEnARQBEYEUASdBJ4EnwR5BJ4EeQSgBKEEogSjBKEEowSkBFsEpQRlBFsEZQRhBFwEpgRpBFwEaQSnBKgEqQSqBKgEqgSrBKwErQSuBKwErgSvBLAEsQRvBLAEbwSyBLMEtAR0BLMEdASuBHAEtQS2BHAEtgRxBLcEfQS4BLcEuAS5BLoEuwS8BLoEvAS9BL4EvwRXBL4EVwTABD0EwQTCBD0EwgTDBMQExQRiBMQEYgTGBMcEyATJBMcEyQTKBMsEzATNBMsEzQTOBEwEeATPBEwEzwTQBNEE0gTTBNEE0wTUBNUEKgSkBNUEpASjBNYE1wTYBNgE2QTaBNgE2gTWBNsE3ATdBNsE3QTeBN8E4AThBN8E4QTiBOME5ATlBOME5QTmBOcE6ATpBOcE6QTqBOsE7ATtBO4E7wTrBO0E7gTrBPAE8QTyBPAE8gTzBPQE9QT2BPQE9gT3BPgE8wT5BPgE+QT6BPsE/AT9BPsE/QT+BP8EAAUBBf8EAQUCBQMF/gQEBQMFBAUFBQYFBwUIBQYFCAUJBQoFCwUMBQoFDAUHBQ0FDgUPBQ0FDwUQBREFEgUTBREFEwUUBRUFFgUXBRUFFwUYBRkFFAUaBRkFGgUbBRwFHQUeBRwFHgUfBSAFIQUiBSAFIgUjBSQFHwUlBSQFJQUmBScFKAUpBScFKQUqBSsFLAUtBSsFLQUoBS4FLwUwBS4FMAUxBTIFMwU0BTIFNAU1BTYFNwU4BTYFOAU5BToFNQU7BToFOwU8BT0FPgU/BT0FPwVABUEFQgVDBUEFQwVEBUUFQAVGBUUFRgVHBUgFSQVKBUgFSgVLBUwFTQVOBUwFTgVPBVAFUQVSBVAFUgVTBVQFVQVWBVQFVgVXBVgFWQVaBVgFWgVbBVwFXQVeBVwFXgVfBWAFYQViBWAFYgVjBWQFZQVmBWQFZgVnBWgFaQVqBWgFagVrBSMFKgVsBSMFbAVtBW4FbwU5BW4FOQUmBXAFcQVyBXAFcgVzBXQFdQVEBXQFRAU8BXYFdwV4BXYFeAV5BXoFewV8BXoFfAV9BTEFRwV+BTEFfgV/BYAFgQWCBYAFggWDBYQFhQWGBYQFhgWHBYgFiQWKBYgFigWLBYwFjQWOBYwFjgWPBZAFkQWSBZAFkgWTBZQFlQWWBZQFlgWXBZgFmQWaBZgFmgWbBZwFnQWeBZwFngWfBaAFoQWiBaAFogWjBaQFpQWmBaQFpgWnBagFqQWqBagFqgWrBawFrQWuBawFrgWvBbAFsQWyBbAFsgWzBbQFtQW2BbQFtgW3BbgFuQW6BbgFugW7BbwFvQW+BbwFvgW/BcAFuwXBBcAFwQXCBcMFxAXFBcMFxQXGBccFyAXJBccFyQXKBcsFxgXMBcsFzAXNBc4FzwXQBc4F0AXRBdIF0wXUBdIF1AXPBdUF1gXXBdUF1wXYBdkF2gXbBdkF2wXcBd0F3gXfBd0F3wXgBeEF3AXiBeEF4gXjBeQF5QXmBeQF5gXnBegF6QXqBegF6gXrBewF5wXtBewF7QXuBe8F8AXxBe8F8QXyBfMF9AX1BfMF9QXwBfYF9wX4BfYF+AX5BfoF+wX8BfoF/AX9Bf4F/wUABv4FAAYBBgIG/QUDBgIGAwYEBgUGBgYHBgUGBwYIBgkGCgYLBgkGCwYMBg0GCAYOBg0GDgYPBhAGEQYSBhAGEgYTBhQGFQYWBhQGFgYXBhgGGQYaBhgGGgYbBhwGHQYeBhwGHgYfBiAGIQYiBiAGIgYjBiQGJQYmBiQGJgYnBigGKQYqBigGKgYrBiwGLQYuBiwGLgYvBjAGMQYyBjAGMgYzBusF8gU0BusFNAY1BjYGNwYBBjYGAQbuBTgGOQY6BjgGOgY7BjwGPQYMBjwGDAYEBj4GPwZABj4GQAZBBkIGQwZEBkIGRAZFBvkFDwZGBvkFRgZHBkgGSQZKBkgGSgZLBkwGTQZOBkwGTgZPBlAGUQZSBlAGUgZTBlQGVQZWBlQGVgZXBlgGWQZaBlgGWgZbBlwGXQZeBlwGXgZfBmAGYQZiBmAGYgZjBmQGZQZmBmQGZgZnBmgGaQZqBmgGagZrBmwGbQZuBmwGbgZvBnAGcQZyBnAGcgZzBnQGdQZ2BnQGdgZ3BngGeQZ6BngGegZ7BnwGfQZ+BnwGfgZ/BoAGgQaCBoAGggaDBoQGhQaGBoQGhgaHBogGgwaJBogGiQaKBosGjAaNBosGjQaOBo8GkAaRBo8GkQaSBpMGjgaUBpMGlAaVBpYGlwaYBpYGmAaZBpoGmwacBpoGnAaXBp0GngafBp0GnwagBqEGogajBqEGowakBqUGpganBqUGpwaoBqkGpAaqBqkGqgarBqwGrQauBqwGrgavBrAGsQayBrAGsgazBrQGrwa1BrQGtQa2BrcGuAa5BrcGuQa6BrsGvAa9BrsGvQa4Br4GvwbABr4GwAbBBsIGwwbEBsIGxAbFBsYGxwbIBsYGyAbJBsoGxQbLBsoGywbMBs0GzgbPBs0GzwbQBtEG0gbTBtEG0wbUBtUG0AbWBtUG1gbXBtgG2QbaBtgG2gbbBtwG3QbeBtwG3gbfBuAG4QbiBuAG4gbjBuQG5QbmBuQG5gbnBugG6QbqBugG6gbrBuwG7QbuBuwG7gbvBvAG8QbyBvAG8gbzBvQG9Qb2BvQG9gb3BvgG+Qb6BvgG+gb7BrMGugb8BrMG/Ab9Bv4G/wbJBv4GyQa2BgAHAQcCBwAHAgcDBwQHBQfUBgQH1AbMBgYHBwcIBwYHCAcJBwoHCwcMBwoHDAcNB8EG1wYOB8EGDgcPBxAHEQcSBxAHEgcTBxQHFQcWBxQHFgcXBxgHGQcaBxgHGgcbBxwHHQceBxwHHgcfByAHIQciByAHIgcjByQHJQcmByQHJgcnBygHKQcqBygHKgcrBywHLQcuBywHLgcvBzAHMQcyBzAHMgczBzQHNQc2BzQHNgc3BzgHOQc6BzgHOgc7BzwHPQc+BzwHPgc/B0AHQQdCB0AHQgdDB0QHRQdGB0QHRgdHB0gHSQdKB0gHSgdLB0wHTQdOB0wHTgdPB1AHSwdRB1AHUQdSB1MHVAdVB1MHVQdWB1cHWAdZB1cHWQdaB1sHVgdcB1sHXAddB14HXwdgB14HYAdhB2IHYwdkB2IHZAdfB2UHZgdnB2UHZwdoB2kHagdrB2kHawdsB20HbgdvB20HbwdwB3EHbAdyB3EHcgdzB3QHdQd2B3QHdgd3B3gHeQd6B3gHegd7B3wHdwd9B3wHfQd+B38HgAeBB38HgQeCB4MHhAeFB4MHhQeAB4YHhweIB4YHiAeJB4oHiweMB4oHjAeNB44HjweQB44HkAeRB5IHjQeTB5IHkweUB5UHlgeXB5UHlweYB5kHmgebB5kHmwecB50HmAeeB50HngefB6AHoQeiB6AHogejB6QHpQemB6QHpgenB6gHqQeqB6gHqgerB6wHrQeuB6wHrgevB7AHsQeyB7AHsgezB7QHtQe2B7QHtge3B7gHuQe6B7gHuge7B7wHvQe+B7wHvge/B8AHwQfCB8AHwgfDB3sHggfEB3sHxAfFB8YHxweRB8YHkQd+B8gHyQfKB8gHygfLB8wHzQecB8wHnAeUB84HzwfQB84H0AfRB9IH0wfUB9IH1AfVB4kHnwfWB4kH1gfXB9gH2QfaB9gH2gfbB9wH3QfeB9wH3gffB+AH4QfiB+AH4gfjB+QH5QfmB+QH5gfnB+gH6QfqB+gH6gfrB+wH7QfuB+wH7gfvB/AH8QfyB/AH8gfzB/QH9Qf2B/QH9gf3B/gH+Qf6B/gH+gf7B/wH/Qf+B/wH/gf/BwAIAQgCCAAIAggDCAQIBQgGCAQIBggHCAgICQgKCAgICggLCAwIDQgOCAwIDggPCBAIEQgSCBAIEggTCBQIFQgWCBQIFggXCBgIEwgZCBgIGQgaCBsIHAgdCBsIHQgeCB8IIAghCB8IIQgiCCMIHggkCCMIJAglCCYIJwgoCCYIKAgpCCoIKwgsCCoILAgnCC0ILggvCC0ILwgwCDEIMggzCDEIMwg0CDUINgg3CDUINwg4CDkINAg6CDkIOgg7CDwIPQg+CDwIPgg/CEAIQQhCCEAIQghDCEQIPwhFCEQIRQhGCEcISAhJCEcISQhKCEsITAhNCEsITQhICE4ITwhQCE4IUAhRCFIIUwhUCFIIVAhVCFYIVwhYCFYIWAhZCFoIVQhbCFoIWwhcCF0IXghfCF0IXwhgCGEIYghjCGEIYwhkCGUIYAhmCGUIZghnCGgIaQhqCGgIaghrCGwIbQhuCGwIbghvCHAIcQhyCHAIcghzCHQIdQh2CHQIdgh3CHgIeQh6CHgIegh7CHwIfQh+CHwIfgh/CIAIgQiCCIAIggiDCIQIhQiGCIQIhgiHCIgIiQiKCIgIigiLCEMISgiMCEMIjAiNCI4IjwhZCI4IWQhGCJAIkQiSCJAIkgiTCJQIlQhkCJQIZAhcCJYIlwiYCJYImAiZCJoImwicCJoInAidCFEIZwieCFEIngifCKAIoQiiCKAIogijCKQIpQimCKQIpginCKgIqQiqCKgIqgirCKwIrQiuCKwIrgivCLAIsQiyCLAIsgizCLQItQi2CLQItgi3CLgIuQi6CLgIugi7CLwIvQi+CLwIvgi/CMAIwQjCCMAIwgjDCMQIxQjGCMQIxgjHCMgIyQjKCMgIygjLCMwIzQjOCMwIzgjPCNAI0QjSCNAI0gjTCNQI1QjWCNQI1gjXCNgI2QjaCNgI2gjbCNwI3QjeCNwI3gjfCOAI2wjhCOAI4QjiCOMI5AjlCOMI5QjmCOcI6AjpCOcI6QjqCOsI5gjsCOsI7AjtCO4I7wjwCO4I8AjxCPII8wj0CPII9AjvCPUI9gj3CPUI9wj4CPkI+gj7CPkI+wj8CP0I/gj/CP0I/wgACQEJ/AgCCQEJAgkDCQQJBQkGCQQJBgkHCQgJCQkKCQgJCgkLCQwJBwkNCQwJDQkOCQ8JEAkRCQ8JEQkSCRMJFAkVCRMJFQkQCRYJFwkYCRYJGAkZCRoJGwkcCRoJHAkdCR4JHwkgCR4JIAkhCSIJHQkjCSIJIwkkCSUJJgknCSUJJwkoCSkJKgkrCSkJKwksCS0JKAkuCS0JLgkvCTAJMQkyCTAJMgkzCTQJNQk2CTQJNgk3CTgJOQk6CTgJOgk7CTwJPQk+CTwJPgk/CUAJQQlCCUAJQglDCUQJRQlGCUQJRglHCUgJSQlKCUgJSglLCUwJTQlOCUwJTglPCVAJUQlSCVAJUglTCQsJEglUCQsJVAlVCVYJVwkhCVYJIQkOCVgJWQlaCVgJWglbCVwJXQksCVwJLAkkCV4JXwlgCV4JYAlhCWIJYwlkCWIJZAllCRkJLwlmCRkJZglnCWgJaQlqCWgJaglrCWwJbQluCWwJbglvCXAJcQlyCXAJcglzCXQJdQl2CXQJdgl3CXgJeQl6CXgJegl7CXwJfQl+CXwJfgl/CYAJgQmCCYAJggmDCYQJhQmGCYQJhgmHCYgJiQmKCYgJigmLCYwJjQmOCYwJjgmPCZAJkQmSCZAJkgmTCZQJlQmWCZQJlgmXCZgJmQmaCZgJmgmbCZwJnQmeCZwJngmfCQ=="],"gun":[1742,[-0.2697726,0.0,-0.2333166],[0.5388179,2.744,0.3739089],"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BgAIAAYACgALAAwADQALAA0ADgAPABAAEQAPABEAEgATABQAFQATABUAFgAXABgAGQAXABkAGgAbABwAHQAbAB0AHgAfACAAIQAfACEAIgAjACQAJQAjACUAJgAnACgAKQAnACkAKgArACwALQArAC0ALgAvADAAMQAvADEAMgAzADQANQAzADUANgA3ADIAOAA3ADgAOQA6ADsAPAA6ADwAPQA+AD8AQAA+AEAAOwBBAEIAQABBAEAAPwBDAEQARQBDAEUARgBHAEgASQBHAEkASgAEAA8ASwAEAEsACgBMABIATQBMAE0ATgBPAFAAUQBPAFEAFgBSAFMAVABSAFQAVQBWAFcAWABWAFgAWQBaAFsAXABaAFwAXQBeAF8AYABeAGAAYQBiACIAYwBiAGMAZABlAGYAZwBlAGcAaAAmAGkAOgAmADoAagBrAGwAMgBrADIAbQAoAG4AbwAoAG8AcABxAHIAcwBxAHMAOQA0AHQAdQA0AHUANwB2AHcAeAB2AHgAeQB6AHsAfAB6AHwAdQB9AH4APwB9AD8AfwCAAIEAggCAAIIAgwCEAIUAhgCEAIYAhwCIAIkAigCIAIoAiwCMAI0ANgCMADYAjgAOAI8AkAAOAJAAkQCSAJMAPQCSAD0AlAAeAJUAlgAeAJYAlwCYAAAAIwCYACMAmQCaAJsAnACcAJ0AngCcAJ4AmgCfAKAAkACfAJAAoQATAKIAcgATAHIAMwCjAKQApQCjAKUApgCnAJcAqACnAKgAqQCqAGUAqwCrAKwArQCrAK0AqgCuAK8AsACuALAAsQCxALAAsgCxALIAswCzALIAtACzALQAtQC1ALQAtgC1ALYAtwC3ALYAuAC3ALgAuQC5ALgAugC5ALoAuwC7ALoAvAC7ALwAvQC9ALwAvgC9AL4AvwC/AL4AwAC/AMAAwQDBAMAAwgDBAMIAwwDDAMIAxADDAMQAxQDFAMQAxgDFAMYAxwDHAMYAyADHAMgAyQDJAMgAygDJAMoAywDLAMoAzADLAMwAzQDNAMwAzgDNAM4AzwDPAM4A0ADPANAA0QDRANAA0gDRANIA0wDTANIA1ADTANQA1QDVANQArwDVAK8ArgCvANYA1wCvANcAsACwANcA2ACwANgAsgCyANgA2QCyANkAtAC0ANkA2gC0ANoAtgC2ANoA2wC2ANsAuAC4ANsA3AC4ANwAugC6ANwA3QC6AN0AvAC8AN0A3gC8AN4AvgC+AN4A3wC+AN8AwADAAN8A4ADAAOAAwgDCAOAA4QDCAOEAxADEAOEA4gDEAOIAxgDGAOIA4wDGAOMAyADIAOMA5ADIAOQAygDKAOQA5QDKAOUAzADMAOUA5gDMAOYAzgDOAOYA5wDOAOcA0ADQAOcA6ADQAOgA0gDSAOgA6QDSAOkA1ADUAOkA1gDUANYArwDWAOoA6wDWAOsA1wDXAOsA7ADXAOwA2ADYAOwA7QDYAO0A2QDZAO0A7gDZAO4A2gDaAO4A7wDaAO8A2wDbAO8A8ADbAPAA3ADcAPAA8QDcAPEA3QDdAPEA8gDdAPIA3gDeAPIA8wDeAPMA3wDfAPMA9ADfAPQA4ADgAPQA9QDgAPUA4QDhAPUA9gDhAPYA4gDiAPYA9wDiAPcA4wDjAPcA+ADjAPgA5ADkAPgA+QDkAPkA5QDlAPkA+gDlAPoA5gDmAPoA+wDmAPsA5wDnAPsA/ADnAPwA6ADoAPwA/QDoAP0A6QDpAP0A6gDpAOoA1gDqAP4A/wDqAP8A6wDrAP8AAAHrAAAB7ADsAAABAQHsAAEB7QDtAAEBAgHtAAIB7gDuAAIBAwHuAAMB7wDvAAMBBAHvAAQB8ADwAAQBBQHwAAUB8QDxAAUBBgHxAAYB8gDyAAYBBwHyAAcB8wDzAAcBCAHzAAgB9AD0AAgBCQH0AAkB9QD1AAkBCgH1AAoB9gD2AAoBCwH2AAsB9wD3AAsBDAH3AAwB+AD4AAwBDQH4AA0B+QD5AA0BDgH5AA4B+gD6AA4BDwH6AA8B+wD7AA8BEAH7ABAB/AD8ABABEQH8ABEB/QD9ABEB/gD9AP4A6gD+ABIBEwH+ABMB/wD/ABMBFAH/ABQBAAEAARQBFQEAARUBAQEBARUBFgEBARYBAgECARYBFwECARcBAwEDARcBGAEDARgBBAEEARgBGQEEARkBBQEFARkBGgEFARoBBgEGARoBGwEGARsBBwEHARsBHAEHARwBCAEIARwBHQEIAR0BCQEJAR0BHgEJAR4BCgEKAR4BHwEKAR8BCwELAR8BIAELASABDAEMASABIQEMASEBDQENASEBIgENASIBDgEOASIBIwEOASMBDwEPASMBJAEPASQBEAEQASQBJQEQASUBEQERASUBEgERARIB/gASASYBJwESAScBEwETAScBKAETASgBFAEUASgBKQEUASkBFQEVASkBKgEVASoBFgEWASoBKwEWASsBFwEXASsBLAEXASwBGAEYASwBLQEYAS0BGQEZAS0BLgEZAS4BGgEaAS4BLwEaAS8BGwEbAS8BMAEbATABHAEcATABMQEcATEBHQEdATEBMgEdATIBHgEeATIBMwEeATMBHwEfATMBNAEfATQBIAEgATQBNQEgATUBIQEhATUBNgEhATYBIgEiATYBNwEiATcBIwEjATcBOAEjATgBJAEkATgBOQEkATkBJQElATkBJgElASYBEgEmAToBOwEmATsBJwEnATsBPAEnATwBKAEoATwBPQEoAT0BKQEpAT0BPgEpAT4BKgEqAT4BPwEqAT8BKwErAT8BQAErAUABLAEsAUABQQEsAUEBLQEtAUEBQgEtAUIBLgEuAUIBQwEuAUMBLwEvAUMBRAEvAUQBMAEwAUQBRQEwAUUBMQExAUUBRgExAUYBMgEyAUYBRwEyAUcBMwEzAUcBSAEzAUgBNAE0AUgBSQE0AUkBNQE1AUkBSgE1AUoBNgE2AUoBSwE2AUsBNwE3AUsBTAE3AUwBOAE4AUwBTQE4AU0BOQE5AU0BOgE5AToBJgE6AU4BTwE6AU8BOwE7AU8BUAE7AVABPAE8AVABUQE8AVEBPQE9AVEBUgE9AVIBPgE+AVIBUwE+AVMBPwE/AVMBVAE/AVQBQAFAAVQBVQFAAVUBQQFBAVUBVgFBAVYBQgFCAVYBVwFCAVcBQwFDAVcBWAFDAVgBRAFEAVgBWQFEAVkBRQFFAVkBWgFFAVoBRgFGAVoBWwFGAVsBRwFHAVsBXAFHAVwBSAFIAVwBXQFIAV0BSQFJAV0BXgFJAV4BSgFKAV4BXwFKAV8BSwFLAV8BYAFLAWABTAFMAWABYQFMAWEBTQFNAWEBTgFNAU4BOgFOAWIBYwFOAWMBTwFPAWMBZAFPAWQBUAFQAWQBZQFQAWUBUQFRAWUBZgFRAWYBUgFSAWYBZwFSAWcBUwFTAWcBaAFTAWgBVAFUAWgBaQFUAWkBVQFVAWkBagFVAWoBVgFWAWoBawFWAWsBVwFXAWsBbAFXAWwBWAFYAWwBbQFYAW0BWQFZAW0BbgFZAW4BWgFaAW4BbwFaAW8BWwFbAW8BcAFbAXABXAFcAXABcQFcAXEBXQFdAXEBcgFdAXIBXgFeAXIBcwFeAXMBXwFfAXMBdAFfAXQBYAFgAXQBdQFgAXUBYQFhAXUBYgFhAWIBTgFiAXYBdwFiAXcBYwFjAXcBeAFjAXgBZAFkAXgBeQFkAXkBZQFlAXkBegFlAXoBZgFmAXoBewFmAXsBZwFnAXsBfAFnAXwBaAFoAXwBfQFoAX0BaQFpAX0BfgFpAX4BagFqAX4BfwFqAX8BawFrAX8BgAFrAYABbAFsAYABgQFsAYEBbQFtAYEBggFtAYIBbgFuAYIBgwFuAYMBbwFvAYMBhAFvAYQBcAFwAYQBhQFwAYUBcQFxAYUBhgFxAYYBcgFyAYYBhwFyAYcBcwFzAYcBiAFzAYgBdAF0AYgBiQF0AYkBdQF1AYkBdgF1AXYBYgF2AYoBiwF2AYsBdwF3AYsBjAF3AYwBeAF4AYwBjQF4AY0BeQF5AY0BjgF5AY4BegF6AY4BjwF6AY8BewF7AY8BkAF7AZABfAF8AZABkQF8AZEBfQF9AZEBkgF9AZIBfgF+AZIBkwF+AZMBfwF/AZMBlAF/AZQBgAGAAZQBlQGAAZUBgQGBAZUBlgGBAZYBggGCAZYBlwGCAZcBgwGDAZcBmAGDAZgBhAGEAZgBmQGEAZkBhQGFAZkBmgGFAZoBhgGGAZoBmwGGAZsBhwGHAZsBnAGHAZwBiAGIAZwBnQGIAZ0BiQGJAZ0BigGJAYoBdgGKAZ4BnwGKAZ8BiwGLAZ8BoAGLAaABjAGMAaABoQGMAaEBjQGNAaEBogGNAaIBjgGOAaIBowGOAaMBjwGPAaMBpAGPAaQBkAGQAaQBpQGQAaUBkQGRAaUBpgGRAaYBkgGSAaYBpwGSAacBkwGTAacBqAGTAagBlAGUAagBqQGUAakBlQGVAakBqgGVAaoBlgGWAaoBqwGWAasBlwGXAasBrAGXAawBmAGYAawBrQGYAa0BmQGZAa0BrgGZAa4BmgGaAa4BrwGaAa8BmwGbAa8BsAGbAbABnAGcAbABsQGcAbEBnQGdAbEBngGdAZ4BigGeAbIBswGeAbMBnwGfAbMBtAGfAbQBoAGgAbQBtQGgAbUBoQGhAbUBtgGhAbYBogGiAbYBtwGiAbcBowGjAbcBuAGjAbgBpAGkAbgBuQGkAbkBpQGlAbkBugGlAboBpgGmAboBuwGmAbsBpwGnAbsBvAGnAbwBqAGoAbwBvQGoAb0BqQGpAb0BvgGpAb4BqgGqAb4BvwGqAb8BqwGrAb8BwAGrAcABrAGsAcABwQGsAcEBrQGtAcEBwgGtAcIBrgGuAcIBwwGuAcMBrwGvAcMBxAGvAcQBsAGwAcQBxQGwAcUBsQGxAcUBsgGxAbIBngGyAcYBxwGyAccBswGzAccByAGzAcgBtAG0AcgByQG0AckBtQG1AckBygG1AcoBtgG2AcoBywG2AcsBtwG3AcsBzAG3AcwBuAG4AcwBzQG4Ac0BuQG5Ac0BzgG5Ac4BugG6Ac4BzwG6Ac8BuwG7Ac8B0AG7AdABvAG8AdAB0QG8AdEBvQG9AdEB0gG9AdIBvgG+AdIB0wG+AdMBvwG/AdMB1AG/AdQBwAHAAdQB1QHAAdUBwQHBAdUB1gHBAdYBwgHCAdYB1wHCAdcBwwHDAdcB2AHDAdgBxAHEAdgB2QHEAdkBxQHFAdkBxgHFAcYBsgHGAdoB2wHGAdsBxwHHAdsB3AHHAdwByAHIAdwB3QHIAd0ByQHJAd0B3gHJAd4BygHKAd4B3wHKAd8BywHLAd8B4AHLAeABzAHMAeAB4QHMAeEBzQHNAeEB4gHNAeIBzgHOAeIB4wHOAeMBzwHPAeMB5AHPAeQB0AHQAeQB5QHQAeUB0QHRAeUB5gHRAeYB0gHSAeYB5wHSAecB0wHTAecB6AHTAegB1AHUAegB6QHUAekB1QHVAekB6gHVAeoB1gHWAeoB6wHWAesB1wHXAesB7AHXAewB2AHYAewB7QHYAe0B2QHZAe0B2gHZAdoBxgHaAe4B7wHaAe8B2wHbAe8B8AHbAfAB3AHcAfAB8QHcAfEB3QHdAfEB8gHdAfIB3gHeAfIB8wHeAfMB3wHfAfMB9AHfAfQB4AHgAfQB9QHgAfUB4QHhAfUB9gHhAfYB4gHiAfYB9wHiAfcB4wHjAfcB+AHjAfgB5AHkAfgB+QHkAfkB5QHlAfkB+gHlAfoB5gHmAfoB+wHmAfsB5wHnAfsB/AHnAfwB6AHoAfwB/QHoAf0B6QHpAf0B/gHpAf4B6gHqAf4B/wHqAf8B6wHrAf8BAALrAQAC7AHsAQACAQLsAQEC7QHtAQEC7gHtAe4B2gHuAQICAwLuAQMC7wHvAQMCBALvAQQC8AHwAQQCBQLwAQUC8QHxAQUCBgLxAQYC8gHyAQYCBwLyAQcC8wHzAQcCCALzAQgC9AH0AQgCCQL0AQkC9QH1AQkCCgL1AQoC9gH2AQoCCwL2AQsC9wH3AQsCDAL3AQwC+AH4AQwCDQL4AQ0C+QH5AQ0CDgL5AQ4C+gH6AQ4CDwL6AQ8C+wH7AQ8CEAL7ARAC/AH8ARACEQL8AREC/QH9ARECEgL9ARIC/gH+ARICEwL+ARMC/wH/ARMCFAL/ARQCAAIAAhQCFQIAAhUCAQIBAhUCAgIBAgIC7gECAhYCFwICAhcCAwIDAhcCGAIDAhgCBAIEAhgCGQIEAhkCBQIFAhkCGgIFAhoCBgIGAhoCGwIGAhsCBwIHAhsCHAIHAhwCCAIIAhwCHQIIAh0CCQIJAh0CHgIJAh4CCgIKAh4CHwIKAh8CCwILAh8CIAILAiACDAIMAiACIQIMAiECDQINAiECIgINAiICDgIOAiICIwIOAiMCDwIPAiMCJAIPAiQCEAIQAiQCJQIQAiUCEQIRAiUCJgIRAiYCEgISAiYCJwISAicCEwITAicCKAITAigCFAIUAigCKQIUAikCFQIVAikCFgIVAhYCAgIWAioCKwIWAisCFwIXAisCLAIXAiwCGAIYAiwCLQIYAi0CGQIZAi0CLgIZAi4CGgIaAi4CLwIaAi8CGwIbAi8CMAIbAjACHAIcAjACMQIcAjECHQIdAjECMgIdAjICHgIeAjICMwIeAjMCHwIfAjMCNAIfAjQCIAIgAjQCNQIgAjUCIQIhAjUCNgIhAjYCIgIiAjYCNwIiAjcCIwIjAjcCOAIjAjgCJAIkAjgCOQIkAjkCJQIlAjkCOgIlAjoCJgImAjoCOwImAjsCJwInAjsCPAInAjwCKAIoAjwCPQIoAj0CKQIpAj0CKgIpAioCFgIqAj4CPwIqAj8CKwIrAj8CQAIrAkACLAIsAkACQQIsAkECLQItAkECQgItAkICLgIuAkICQwIuAkMCLwIvAkMCRAIvAkQCMAIwAkQCRQIwAkUCMQIxAkUCRgIxAkYCMgIyAkYCRwIyAkcCMwIzAkcCSAIzAkgCNAI0AkgCSQI0AkkCNQI1AkkCSgI1AkoCNgI2AkoCSwI2AksCNwI3AksCTAI3AkwCOAI4AkwCTQI4Ak0COQI5Ak0CTgI5Ak4COgI6Ak4CTwI6Ak8COwI7Ak8CUAI7AlACPAI8AlACUQI8AlECPQI9AlECPgI9Aj4CKgI+AlICUwI+AlMCPwI/AlMCVAI/AlQCQAJAAlQCVQJAAlUCQQJBAlUCVgJBAlYCQgJCAlYCVwJCAlcCQwJDAlcCWAJDAlgCRAJEAlgCWQJEAlkCRQJFAlkCWgJFAloCRgJGAloCWwJGAlsCRwJHAlsCXAJHAlwCSAJIAlwCXQJIAl0CSQJJAl0CXgJJAl4CSgJKAl4CXwJKAl8CSwJLAl8CYAJLAmACTAJMAmACYQJMAmECTQJNAmECYgJNAmICTgJOAmICYwJOAmMCTwJPAmMCZAJPAmQCUAJQAmQCZQJQAmUCUQJRAmUCUgJRAlICPgJSAmYCZwJSAmcCUwJTAmcCaAJTAmgCVAJUAmgCaQJUAmkCVQJVAmkCagJVAmoCVgJWAmoCawJWAmsCVwJXAmsCbAJXAmwCWAJYAmwCbQJYAm0CWQJZAm0CbgJZAm4CWgJaAm4CbwJaAm8CWwJbAm8CcAJbAnACXAJcAnACcQJcAnECXQJdAnECcgJdAnICXgJeAnICcwJeAnMCXwJfAnMCdAJfAnQCYAJgAnQCdQJgAnUCYQJhAnUCdgJhAnYCYgJiAnYCdwJiAncCYwJjAncCeAJjAngCZAJkAngCeQJkAnkCZQJlAnkCZgJlAmYCUgJmAnoCewJmAnsCZwJnAnsCfAJnAnwCaAJoAnwCfQJoAn0CaQJpAn0CfgJpAn4CagJqAn4CfwJqAn8CawJrAn8CgAJrAoACbAJsAoACgQJsAoECbQJtAoECggJtAoICbgJuAoICgwJuAoMCbwJvAoMChAJvAoQCcAJwAoQChQJwAoUCcQJxAoUChgJxAoYCcgJyAoYChwJyAocCcwJzAocCiAJzAogCdAJ0AogCiQJ0AokCdQJ1AokCigJ1AooCdgJ2AooCiwJ2AosCdwJ3AosCjAJ3AowCeAJ4AowCjQJ4Ao0CeQJ5Ao0CegJ5AnoCZgJ6Ao4CjwJ6Ao8CewJ7Ao8CkAJ7ApACfAJ8ApACkQJ8ApECfQJ9ApECkgJ9ApICfgJ+ApICkwJ+ApMCfwJ/ApMClAJ/ApQCgAKAApQClQKAApUCgQKBApUClgKBApYCggKCApYClwKCApcCgwKDApcCmAKDApgChAKEApgCmQKEApkChQKFApkCmgKFApoChgKGApoCmwKGApsChwKHApsCnAKHApwCiAKIApwCnQKIAp0CiQKJAp0CngKJAp4CigKKAp4CnwKKAp8CiwKLAp8CoAKLAqACjAKMAqACoQKMAqECjQKNAqECjgKNAo4CegKOAqICowKOAqMCjwKPAqMCpAKPAqQCkAKQAqQCpQKQAqUCkQKRAqUCpgKRAqYCkgKSAqYCpwKSAqcCkwKTAqcCqAKTAqgClAKUAqgCqQKUAqkClQKVAqkCqgKVAqoClgKWAqoCqwKWAqsClwKXAqsCrAKXAqwCmAKYAqwCrQKYAq0CmQKZAq0CrgKZAq4CmgKaAq4CrwKaAq8CmwKbAq8CsAKbArACnAKcArACsQKcArECnQKdArECsgKdArICngKeArICswKeArMCnwKfArMCtAKfArQCoAKgArQCtQKgArUCoQKhArUCogKhAqICjgKiArYCtwKiArcCowKjArcCuAKjArgCpAKkArgCuQKkArkCpQKlArkCugKlAroCpgKmAroCuwKmArsCpwKnArsCvAKnArwCqAKoArwCvQKoAr0CqQKpAr0CvgKpAr4CqgKqAr4CvwKqAr8CqwKrAr8CwAKrAsACrAKsAsACwQKsAsECrQKtAsECwgKtAsICrgKuAsICwwKuAsMCrwKvAsMCxAKvAsQCsAKwAsQCxQKwAsUCsQKxAsUCxgKxAsYCsgKyAsYCxwKyAscCswKzAscCyAKzAsgCtAK0AsgCyQK0AskCtQK1AskCtgK1ArYCogK2AsoCywK2AssCtwK3AssCzAK3AswCuAK4AswCzQK4As0CuQK5As0CzgK5As4CugK6As4CzwK6As8CuwK7As8C0AK7AtACvAK8AtAC0QK8AtECvQK9AtEC0gK9AtICvgK+AtIC0wK+AtMCvwK/AtMC1AK/AtQCwALAAtQC1QLAAtUCwQLBAtUC1gLBAtYCwgLCAtYC1wLCAtcCwwLDAtcC2ALDAtgCxALEAtgC2QLEAtkCxQLFAtkC2gLFAtoCxgLGAtoC2wLGAtsCxwLHAtsC3ALHAtwCyALIAtwC3QLIAt0CyQLJAt0CygLJAsoCtgLKAt4C3wLKAt8CywLLAt8C4ALLAuACzALMAuAC4QLMAuECzQLNAuEC4gLNAuICzgLOAuIC4wLOAuMCzwLPAuMC5ALPAuQC0ALQAuQC5QLQAuUC0QLRAuUC5gLRAuYC0gLSAuYC5wLSAucC0wLTAucC6ALTAugC1ALUAugC6QLUAukC1QLVAukC6gLVAuoC1gLWAuoC6wLWAusC1wLXAusC7ALXAuwC2ALYAuwC7QLYAu0C2QLZAu0C7gLZAu4C2gLaAu4C7wLaAu8C2wLbAu8C8ALbAvAC3ALcAvAC8QLcAvEC3QLdAvEC3gLdAt4CygLVAK4AsQCxALMAtQC1ALcAuQC5ALsAvQC9AL8AwQDBAMMAxQDFAMcAyQDJAMsAzQDNAM8A0QDRANMA1QDVALEAtQC1ALkAvQC9AMEAxQDFAMkAzQDNANEA1QDVALUAvQC9AMUAzQC9AM0A1QDfAt4C8QLxAvAC7wLvAu4C7QLtAuwC6wLrAuoC6QLpAugC5wLnAuYC5QLlAuQC4wLjAuIC4QLhAuAC3wLfAvEC7wLvAu0C6wLrAukC5wLnAuUC4wLjAuEC3wLfAu8C6wLrAucC4wLrAuMC3wLyAvMC9ALyAvQC9QLzAvYC9wLzAvcC9AL2AvgC+QL2AvkC9wL4AvoC+wL4AvsC+QL6AvwC/QL6Av0C+wL8Av4C/wL8Av8C/QL+AgADAQP+AgED/wIAAwIDAwMAAwMDAQMCAwQDBQMCAwUDAwMEAwYDBwMEAwcDBQMGAwgDCQMGAwkDBwMIA/IC9QIIA/UCCQMKAwsDDAMMAw0DDgMOAw8DEAMQAxEDEgMSAxMDFAMUAxUDCgMKAwwDDgMOAxADEgMSAxQDCgMOAxIDCgMWAxcDGAMYAxkDGgMaAxsDHAMcAx0DHgMeAx8DIAMgAyEDFgMWAxgDGgMaAxwDHgMeAyADFgMaAx4DFgMiAyMDJAMiAyQDJQMjAyYDJwMjAycDJAMmAygDKQMmAykDJwMoAyoDKwMoAysDKQMqAywDLQMqAy0DKwMsAy4DLwMsAy8DLQMuAzADMQMuAzEDLwMwAzIDMwMwAzMDMQMyAzQDNQMyAzUDMwM0AzYDNwM0AzcDNQM2AzgDOQM2AzkDNwM4AyIDJQM4AyUDOQM6AzsDPAM8Az0DPgM+Az8DQANAA0EDQgNCA0MDRANEA0UDOgM6AzwDPgM+A0ADQgNCA0QDOgM+A0IDOgNGA0cDSANIA0kDSgNKA0sDTANMA00DTgNOA08DUANQA1EDRgNGA0gDSgNKA0wDTgNOA1ADRgNKA04DRgNSA1MDVANSA1QDVQNTA1YDVwNTA1cDVANWA1gDWQNWA1kDVwNYA1oDWwNYA1sDWQNaA1wDXQNaA10DWwNcA14DXwNcA18DXQNeA2ADYQNeA2EDXwNgA2IDYwNgA2MDYQNiA2QDZQNiA2UDYwNkA2YDZwNkA2cDZQNmA2gDaQNmA2kDZwNoA1IDVQNoA1UDaQNqA2sDbANsA20DbgNuA28DcANwA3EDcgNyA3MDdAN0A3UDagNqA2wDbgNuA3ADcgNyA3QDagNuA3IDagN2A3cDeAN4A3kDegN6A3sDfAN8A30DfgN+A38DgAOAA4EDdgN2A3gDegN6A3wDfgN+A4ADdgN6A34DdgOCA4MDhAOCA4QDhQOGA4cDiAOGA4gDgwOJA4oDhAOJA4QDiwOMA40DjgOMA44DjwOQA5EDjgOQA44DkgOTA5QDlQOTA5UDlgOXA5gDmQOXA5kDmgObA5wDnQObA50DngOfA6ADmQOfA5kDoQOiA6MDpAOiA6QDpQOmA6cDqAOmA6gDqQOqA6sDrAOqA6wDrQOuA68DsAOuA7ADsQOyA7MDtAOyA7QDtQO2A7cDtAO2A7QDuAO5A7oDuwO5A7sDvAO9A74DuwO9A7sDvwPAA8EDuwPAA7sDwgPDA8QDmgPDA5oDgwPFA6ADxgPFA8YDxwPIA8kDygPIA8oDhwOLA5IDjAOLA4wDywPMA80DzgPMA84DzwORA84D0AORA9AD0QPSA9MD1APSA9QD1QPWA9cD2APWA9gD2QPaA9sD3APaA9wD3QPeA6EDmwPeA5sD3wPgA+ED4gPgA+ID4wPkA+UD5gPkA+YD5wPoA64D6QPoA+kD6gOnA+sD7AOnA+wD7QPuA+8D8APuA/ADuAPxA/AD8gPxA/ID8wP0A/UD9gP0A/YD9wP4A/kD+gP4A/oD+wP8A/0DvgP8A74D/gP/AwAEAQT/AwEEAgQDBAQEqQMDBKkDBQQGBAcECAQGBAgECQQKBAsEDAQKBAwEDQQOBA8ErgMOBK4DjAMQBBEEEgQQBBIEEwQUBBUEFgQUBBYEFwTEAxgEGQTEAxkEGgQbBBwEHQQdBB4EHwQdBB8EGwQgBIwDrgMgBK4DIQSTAyIE7wOTA+8DIwQkBCUEJgQkBCYEJwQoBBcE/QMoBP0DKQQqBCsELAQsBC0ELgQsBC4EKgQvBDAEMQQvBDEEMgQzBDQENQQzBDUEMAQ2BDcEMQQ2BDEEOAQ5BDoEOwQ5BDsEPAQ9BD4EOwQ9BDsEPwRABEEEQgRABEIEQwREBEUERgREBEYERwRIBEkESgRIBEoESwRMBE0ERgRMBEYETgRPBFAEUQRPBFEEUgRTBFQEVQRTBFUEVgRXBFgEWQRXBFkEWgRbBFwEXQRbBF0EXgRfBGAEYQRfBGEEYgRjBGQEYQRjBGEEZQRmBGcEaARmBGgEaQRqBGsEaARqBGgEbARtBG4EaARtBGgEbwRwBHEERwRwBEcEMARyBE0EcwRyBHMEdAR1BHYEdwR1BHcENAQ4BD8EOQQ4BDkEeAR5BHoEewR5BHsEfAQ+BHsEfQQ+BH0EfgR/BIAEgQR/BIEEggSDBIQEhQSDBIUEhgSHBIgEiQSHBIkEigSLBE4ESASLBEgEjASNBI4EjwSNBI8EkASRBJIEkwSRBJMElASVBFsElgSVBJYElwRUBJgEmQRUBJkEmgSbBJwEnQSbBJ0EZQSeBJ0EnwSeBJ8EoAShBKIEowShBKMEpASlBKYEpwSlBKcEqASpBKoEawSpBGsEqwSsBK0ErgSsBK4ErwSwBLEEVgSwBFYEsgSzBLQEtQSzBLUEtgS3BLgEuQS3BLkEugS7BLwEWwS7BFsEOQS9BL4EvwS9BL8EwATBBMIEwwTBBMMExARxBMUExgRxBMYExwTIBMkEygTKBMsEzATKBMwEyATNBDkEWwTNBFsEzgRABM8EnARABJwE0ATRBNIE0wTRBNME1ATVBMQEqgTVBKoE1gTXBNgE2QTZBNoE2wTZBNsE1wTcBN0E3gTcBN4E3wTgBOEE4gTgBOIE4wTkBOUE5gTkBOYE5wToBOkE6gToBOoE6wTsBO0E7gTsBO4E7wTwBPEE8gTwBPIE8wT0BPUE9gT0BPYE9wT4BPkE+gT4BPoE+wT8BP0E/gT8BP4E/wQABQEFAgUABQIFAwUEBQUFBgUEBQYFBwUIBQkFCgUIBQoFCwUMBQ0FDgUMBQ4FDwUQBREFEgUQBRIFEwUUBRUFFgUUBRYFFwUYBRkFGgUYBRoFGwUcBR0FHgUcBR4FHwUgBSEFIgUgBSIFIwUkBSUFJgUkBSYFJwUoBSkFKgUoBSoFKwUsBS0FLgUsBS4FLwUwBTEFMgUwBTIFMwU0BTUFNgU0BTYFNwU4BTkFOgU4BToFOwU8BT0FPgU8BT4FPwVABUEFQgVABUIFQwVEBUUFRgVEBUYFRwVIBUkFSgVIBUoFSwVMBU0FTgVMBU4FTwVQBVEFUgVQBVIFUwVUBVUFVgVUBVYFVwVYBVkFWgVYBVoFWwVcBV0FXgVcBV4FXwVgBWEFYgVgBWIFYwVkBWUFZgVkBWYFZwVoBWkFagVoBWoFawVsBW0FbgVsBW4FbwVwBXEFcgVwBXIFcwV0BXUFdgV0BXYFdwV4BXkFegV4BXoFewV8BX0FfgV8BX4FfwWABYEFggWABYIFgwWEBYUFhgWEBYYFhwWIBYkFigWIBYoFiwWMBY0FjgWMBY4FjwWQBZEFkgWQBZIFkwWUBZUFlgWUBZYFlwWYBZkFmgWYBZoFmwWcBZ0FngWcBZ4FnwWgBaEFogWgBaIFowWkBaUFpgWkBaYFpwWoBakFqgWoBaoFqwWsBa0FrgWsBa4FrwWwBbEFsgWwBbIFswW0BbUFtgW0BbYFtwW1BbgFuQW1BbkFtgW4BboFuwW4BbsFuQW6BbwFvQW6Bb0FuwW8Bb4FvwW8Bb8FvQW+BcAFwQW+BcEFvwXABcIFwwXABcMFwQXCBcQFxQXCBcUFwwXEBcYFxwXEBccFxQXGBcgFyQXGBckFxwXIBcoFywXIBcsFyQXKBcwFzQXKBc0FywXMBc4FzwXMBc8FzQXOBdAF0QXOBdEFzwXQBdIF0wXQBdMF0QXSBdQF1QXSBdUF0wXUBdYF1wXUBdcF1QXWBdgF2QXWBdkF1wXYBdoF2wXYBdsF2QXaBdwF3QXaBd0F2wXcBd4F3wXcBd8F3QXeBeAF4QXeBeEF3wXgBeIF4wXgBeMF4QXiBeQF5QXiBeUF4wXkBeYF5wXkBecF5QXmBegF6QXmBekF5wXqBesF7AXqBewF7QXtBewF7gXtBe4F7wXvBe4F8AXvBfAF8QXxBfAF8gXxBfIF8wXzBfIF9AXzBfQF9QX1BfQF9gX1BfYF9wX3BfYF+AX3BfgF+QX5BfgF+gX5BfoF+wX7BfoF/AX7BfwF/QX9BfwF/gX9Bf4F/wX/Bf4FAAb/BQAGAQYBBgAGAgYBBgIGAwYDBgIGBAYDBgQGBQYFBgQGBgYFBgYGBwYHBgYGCAYHBggGCQYJBggGCgYJBgoGCwYLBgoGDAYLBgwGDQYNBgwGDgYNBg4GDwYPBg4GEAYPBhAGEQYRBhAGEgYRBhIGEwYTBhIGFAYTBhQGFQYVBhQGFgYVBhYGFwYXBhYGGAYXBhgGGQYZBhgGGgYZBhoGGwYbBhoGHAYbBhwGHQYdBhwGHgYdBh4GHwYgBiEGIgYgBiIGIwYhBiQGJQYhBiUGIgYkBiYGJwYkBicGJQYmBigGKQYmBikGJwYoBioGKwYoBisGKQYqBiwGLQYqBi0GKwYsBi4GLwYsBi8GLQYuBjAGMQYuBjEGLwYwBjIGMwYwBjMGMQYyBjQGNQYyBjUGMwY0BjYGNwY0BjcGNQY2BjgGOQY2BjkGNwY4BjoGOwY4BjsGOQY6BjwGPQY6Bj0GOwY8Bj4GPwY8Bj8GPQY+BkAGQQY+BkEGPwZABkIGQwZABkMGQQZCBkQGRQZCBkUGQwZEBkYGRwZEBkcGRQZGBkgGSQZGBkkGRwZIBkoGSwZIBksGSQZKBkwGTQZKBk0GSwZMBk4GTwZMBk8GTQZOBlAGUQZOBlEGTwZQBlIGUwZQBlMGUQZSBlQGVQZSBlUGUwZWBlcGWAZWBlgGWQZXBloGWwZXBlsGWAZaBlwGXQZaBl0GWwZcBl4GXwZcBl8GXQZeBmAGYQZeBmEGXwZgBlYGWQZgBlkGYQZiBmMGZAZkBmUGZgZmBmcGYgZkBmYGYgZoBmkGagZqBmsGbAZsBm0GaAZqBmwGaAZuBm8GcAZuBnAGcQZvBnIGcwZvBnMGcAZyBnQGdQZyBnUGcwZ0BnYGdwZ0BncGdQZ2BngGeQZ2BnkGdwZ4Bm4GcQZ4BnEGeQZ6BnsGfAZ8Bn0GfgZ+Bn8GegZ8Bn4GegaABoEGggaCBoMGhAaEBoUGgAaCBoQGgAaGBocGiAaGBogGiQaHBooGiwaHBosGiAaKBowGjQaKBo0GiwaMBo4GjwaMBo8GjQaOBpAGkQaOBpEGjwaQBoYGiQaQBokGkQaSBpMGlAaUBpUGlgaWBpcGkgaUBpYGkgaYBpkGmgaaBpsGnAacBp0GmAaaBpwGmAaeBp8GoAaeBqAGoQafBqIGowafBqMGoAaiBqQGpQaiBqUGowakBqYGpwakBqcGpQamBqgGqQamBqkGpwaoBp4GoQaoBqEGqQaqBqsGrAasBq0GrgauBq8GqgasBq4GqgawBrEGsgayBrMGtAa0BrUGsAayBrQGsAa2BrcGuAa2BrgGuQa3BroGuwa3BrsGuAa6BrwGvQa6Br0Guwa8Br4Gvwa8Br8GvQa+BsAGwQa+BsEGvwbABrYGuQbABrkGwQbCBsMGxAbEBsUGxgbGBscGwgbEBsYGwgbIBskGygbKBssGzAbMBs0GyAbKBswGyAY="],"plane":[3242,[-0.2065,0.0,-0.0445],[0.4274924,0.1445205,0.1756216],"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ZgBkAGYAZwBoAGkAagBoAGoAZQBrAGwAagBrAGoAaQBtAG4AbwBtAG8AcABxAHIAbwBxAG8AbgBzAHAAdABzAHQAdQB2AHcAeAB2AHgAeQB6AHsAfAB6AHwAdwB9AH4AeAB9AHgAfwAwAIAAgQAwAIEAggAxAEgAgwAxAIMAhACFAIYAOwCFADsAOQCHAIgAOgCHADoAiQCKAIsAUQCKAFEARACMAI0AUACMAFAAjgBJAI8AkABJAJAAkQBKAFkAkgBKAJIAkwBaAJQAlQBaAJUAlgBbAGcAawBbAGsAlwBeAJgAbgBeAG4AYwCZAJoAbQCZAG0AmwBxAJwAdwBxAHcAdQCdAJ4AdgCdAHYAnwBoAKAAoQBoAKEAogBpAH8AegBpAHoAowA3AKQApQA3AKUApgCnAKgAYQCnAGEAqQBFAKoAqwBFAKsArACtAK4AcwCtAHMArwBBALAAsQBBALEAsgCzALQAZACzAGQAtQBXALYAtwBXALcAuAC5ALoAfQC5AH0AuwCpAGEAvACpALwAvQC+AL8AwAC+AMAAwQDCALUAZADCAGQAwwDEALsAfQDEAH0AxQCvAHMAxgCvAMYAxwDIAMkAygDIAMoAywDMAM0AzgDMAM4AzwDQANEA0gDQANIAzQDTANQA1QDTANUA1gDXANgA2QDXANkA2gDbANwA3QDbAN0A2ADeAN8A4ADeAOAA4QDiAOMA5ADiAOQA5QDmAOcA6ADmAOgA6QDqAOsA7ADqAOwA5wDtAO4A7wDtAO8A8ADxAPIA8wDxAPMA7gD0APUA9gD0APYA9wD4APkA+gD4APoA+wD8AP0A+gD8APoA+QD+APsA/wD+AP8AAAEBAQIBAwEBAQMBBAEFAQYBBwEFAQcBCAEJAQoBBwEJAQcBCwEMAQ0BDgEMAQ4BDwEQAREBDgEQAQ4BEgETARQBFQETARUBFgEXARgBGQEXARkBGgEbARwBGQEbARkBGAEdARoBHgEdAR4BHwHMACABIQHMACEBIgHNAOUA6gDNAOoAIwHQACQB2ADQANgAJQEmAScB1wAmAdcAKAHbACkB7gDbAO4A4QAqASsB7QAqAe0ALAHmAC0BLgHmAC4BLwHnADAB8QDnAPEAMQH4ADIBMwH4ADMBNAH5ADUBCQH5AAkBNgH8ADcBEgH8ABIBAAE4ATkBDAE4AQwBOgEQATsBGAEQARgBPAE9AT4BFwE9ARcBPwEFAUABQQEFAUEBQgELAR8BGwELARsBQwHTAEQBRQHTAEUBRgFHAUgB/gBHAf4ASQHiAEoBSwHiAEsBTAFNAU4BEwFNARMBTwHeAFABUQHeAFEBUgFTAVQBAQFTAQEBVQH0AFYBVwH0AFcBWAFZAVoBHQFZAR0BWwFJAf4AXAFJAVwBXQFeAV8BYAFeAWABYQFiAVUBAQFiAQEBYwFkAVsBHQFkAR0BZQFPARMBZgFPAWYBZwFoAWkBagFoAWoBawFsAW0BbgFsAW4BbwFwAXEBcgFwAXIBbQFzAW8BdAFzAXQBdQF2AXcBeAF2AXgBeQF6AXsBfAF6AXwBdwF9AX4BfwF9AX8BgAGBAYIBgwGBAYMBhAGFAYYBhwGFAYcBiAGJAYoBiwGJAYsBhgGMAY0BjgGMAY4BjwGQAZEBkgGQAZIBjQGTAY8BlAGTAZQBlQGWAZcBmAGWAZgBmQGaAZsBnAGaAZwBlwGdAZ4BnAGdAZwBnwGgAaEBogGgAaIBowGkAaUBpgGkAaYBoQGnAagBpgGnAaYBpQGpAaoBqwGpAasBrAGtAa4BqwGtAasBqgGvAawBsAGvAbABsQGyAbMBtAGyAbQBtQG2AbcBuAG2AbgBswG5AboBuAG5AbgBuwFsAbwBvQFsAb0BvgFtAYQBvwFtAb8BwAHBAcIBdwHBAXcBdQHDAcQBdgHDAXYBxQHGAccBjQHGAY0BgAHIAckBjAHIAYwBygGFAcsBzAGFAcwBzQGGAZUBzgGGAc4BzwGWAdAB0QGWAdEB0gGXAaMBpwGXAacB0wGaAdQBqgGaAaoBnwHVAdYBqQHVAakB1wGtAdgBswGtAbMBsQHZAdoBsgHZAbIB2wGkAdwB3QGkAd0B3gGlAbsBtgGlAbYB3wFzAeAB4QFzAeEB4gHjAeQBnQHjAZ0B5QGBAeYB5wGBAecB6AHpAeoBrwHpAa8B6wF9AewB7QF9Ae0B7gHvAfABoAHvAaAB8QGTAfIB8wGTAfMB9AH1AfYBuQH1AbkB9wH4AZ0B+QH4AfkB+gH7AfwB/QH7Af0B/gH/AfEBoAH/AaABAAIBAgICuQEBArkBAwLrAa8BBALrAQQCBQIGAgcCCAIGAggCCQIKAgsCDAIKAgwCDQILAg4CDwILAg8CDAIOAhACEQIOAhECDwIQAhICEwIQAhMCEQISAhQCFQISAhUCEwIUAhYCFwIUAhcCFQIWAhgCGQIWAhkCFwIYAhoCGwIYAhsCGQIaAhwCHQIaAh0CGwIcAh4CHwIcAh8CHQIeAiACIQIeAiECHwIgAgoCDQIgAg0CIQIiAiMCJAIkAiUCJgImAicCKAIoAikCKgIqAisCLAIsAi0CIgIiAiQCJgImAigCKgIqAiwCIgImAioCIgIuAi8CMAIwAjECMgIyAjMCNAI0AjUCNgI2AjcCOAI4AjkCLgIuAjACMgIyAjQCNgI2AjgCLgIyAjYCLgI6AjsCPAI6AjwCPQI+Aj8CQAI+AkACQQJCAj0CQwJCAkMCRAJFAkYCRwJFAkcCSAJJAkoCSwJJAksCTAJNAkgCTgJNAk4CTwJQAlECUgJQAlICUwJUAlUCVgJUAlYCUQJXAlgCWQJXAlkCWgJbAlwCXQJbAl0CXgJfAmACYQJfAmECYgJjAl4CZAJjAmQCZQJmAmcCaAJmAmgCaQJqAmsCbAJqAmwCbQJuAmkCbwJuAm8CcAJxAnICcwJxAnMCdAJ1AnYCdwJ1AncCcgJ4AnkCegJ4AnoCewJ8An0CfgJ8An4CfwKAAoECggKAAoICgwKEAn8ChQKEAoUChgKHAogCiQKHAokCigKLAowCjQKLAo0CjgKPAooCkAKPApACkQKSApMClAKSApQClQKWApcCmAKWApgCmQKaApsCnAKaApwCnQKeAp8CoAKeAqACoQKiAqMCpAKiAqQCpQKmAqcCqAKmAqgCqQKqAqsCrAKqAqwCrQKuAq8CsAKuArACsQKyArMCtAKyArQCtQJtArYCtwJtArcCuAK5AroCgwK5AoMCcAK7ArwCvQK7Ar0CvgK/AsACjgK/Ao4ChgLBAsICwwLBAsMCxALFAsYCxwLFAscCyAJ7ApECyQJ7AskCygLLAswCzQLLAs0CzgLPAtACbgLPAm4C0QLSAtMC1ALSAtQC1QLWAtcC2ALWAtgC2QJNAtoC2wJNAtsC3ALdAt4C3wLdAt8C4ALhAuIC4wLhAuMC5ALlAuYCjwLlAo8C5wLoAukC6gLoAuoC6wLsAu0C7gLsAu4C7wLwAvEC8gLwAvIC8wL0AvUC9gL0AvYC9wL4AvkC+gL4AvoC+wL8Av0C/gL8Av4C/wIAAwEDAgMAAwIDAwMEAwUDBgMEAwYDBwMIAwkDBgMIAwYDCgMLAwwDDQMLAw0DDgMPAxADEQMPAxEDEgMTAw4DFAMTAxQDFQMWAxcDGAMWAxgDGQMaAxsDHAMaAxwDHQMeAx8DHAMeAxwDIAMhAyIDIwMhAyMDJAMlAyYDJwMlAycDKAMpAyoDJwMpAycDKwMsAy0DLgMsAy4DLwMwAzEDMgMwAzIDMwM0AzUDLgM0Ay4DNgM3AzgDOQM3AzkDOgM7AzwDPQM7Az0DOAM+Az8DQAM+A0ADPANBA0IDQwNBA0MDRANFA0YDRwNFA0cDSANJA0oDQwNJA0MDSwNMA00DTgNMA04DTwNQA1EDUgNQA1IDUwNUA1UDTgNUA04DVgNXA1gDJANXAyQDBwMBA1kDWgMBA1oDWwNcA10DEgNcAxIDXgMFAxIDXwMFA18DYANhA2IDFwNhAxcDYwNkA2UDZgNkA2YDZwNoA2kDagNoA2oDawMgA2wDbQMgA20DHgNuA28DcANuA3ADcQNyA3MDdANyA3QDdQN2A3cDeAN2A3gDeQN6A3sDfAN6A3wDfQN+A38DgAN+A4ADgQOCA4MDhAOCA4QDhQOGA4cDiAOGA4gDiQOKA4gDiwOKA4sDjAONA44DjwONA48DkAORA5IDkwORA5MDlAOVA5YDlwOVA5cDmAOZA5oDmwOZA5sDnAOdA54DnwOdA58DoAOhA6IDowOhA6MDpAOlA1oDKwOlAysDpgOnAyYDqAOnA6gDqQOqA6sDTQOqA00DrAOsA60DTAOsA0wDLAMwA64DPwMwAz8DNgMxAzoDrwMxA68DsAOxA0EDsgOxA7IDswO0A7UDtgO0A7YDtwO4A7kDugO4A7oDRgNGA7sDvANGA7wDvQO+A78DwAO+A8ADwQPCA8MDxAPCA8QDxQPGA8cDyAPGA8gDyQPKA8sDzAPKA8wDzQPOA88D0APOA9AD0QPSA9AD0wPSA9MD1APVA9YD1wPVA9cD2APZA9oD2wPZA9sD3APdA94D3wPdA98D4APhA+ID4wPhA+MD5APlA+YD5wPlA+cD6APoA+kD6gPoA+oD6wPsA+0D7gPsA+4D7wPwA/ED8gPwA/ID8wP0A1QDVgP0A1YD9QP2A/cDqwP2A6sD+ANgA/kDMwNgAzMDCQP6A/sD/AP6A/wD/QP+A/8DAAT+AwAEAQQCBAMEBAQCBAQEBQQGBAcECAQGBAgECQQfAwoECwQfAwsEDAQNBA4EDwQNBA8EEAQiAxEEEgQiAxIEEwQUBAADLAMUBCwDTAMVBBYEFwQVBBcEGAQZBBoEFQQbBBkEFQQVBBgEHAQcBB0EHgQeBB8EIAQbBBUEHAQcBB4EIAQcBCAEGwQIAyEEIgQIAyIEIwQkBCUEJgQkBCYEJwQoBCkEKgQoBCoEKwQsBC0ELgQsBC4ELwQwBDEEMgQwBDIEMwQ0BDUENgQ0BDYENwQ4BDkEOgQ4BDoEOwQ8BD0EPgQ8BD4EPwRABJsDQQRABEEEQgRDBEQE7QNDBO0DRQRGBKgDRwRGBEcESARJBEoESwRLBEwETQRLBE0ETgRPBEkESwRQBFEEUgRSBE8ESwRSBEsETgRTBFAEUgRSBE4EVARUBFMEUgRVBFYEVwRVBFcEWARZBFoEWwRZBFsEXARdBF4EWwRdBFsEXwRgBGEEYgRgBGIEYwRkBGUEZgRkBGYEZwRoBGMEaQRoBGkEagRrBGwEbQRrBG0EbgRvBHAEcQRvBHEEcgRzBHQEcQRzBHEEdQR2BHcEeAR2BHgEeQR6BHsEfAR6BHwEfQR+BH8EfAR+BHwEgASBBIIEgwSBBIMEhASFBIYEhwSFBIcEiASJBIoEgwSJBIMEiwSMBI0EjgSMBI4EjwSQBJEEkgSQBJIEjQSTBJQElQSTBJUEkQSWBJcEmASWBJgEmQSaBJsEnASaBJwEnQSeBJ8EmASeBJgEoAShBKIEowShBKMEpASlBKYEpwSlBKcEqASpBKoEowSpBKMEqwSsBK0EeQSsBHkEXARWBK4ErwRWBK8EsASxBLIEZwSxBGcEswRaBGcEtARaBLQEtQS2BLcEbAS2BGwEuAS5BLoEuwS5BLsEvAS9BL4EvwS9BL8EwAR1BMEEwgR1BMIEcwTDBMQExQTDBMUExgTHBMgEyQTHBMkEygTLBMwEzQTLBM0EzgTPBNAE0QTPBNEE0gTTBNQE1QTTBNUE1gTXBNgE2QTXBNkE2gTbBNwE3QTbBN0E3gTfBN0E4ATfBOAE4QTiBOME5ATiBOQE5QTmBOcE6ATmBOgE6QTqBOsE7ATqBOwE7QTuBO8E8ATuBPAE8QTyBPME9ATyBPQE9QT2BPcE+AT2BPgE+QT6BK8EgAT6BIAE+wT8BHsE/QT8BP0E/gT/BAAFogT/BKIEAQUBBQIFoQQBBaEEgQSFBAMFlASFBJQEiwSGBI8EBAWGBAQFBQUGBZYEBwUGBQcFCAUJBQoFCwUJBQsFDAUNBQ4FDwUNBQ8FmwSbBBAFEQWbBBEFEgUTBRQFFQUTBRUFFgUXBRgFGQUXBRkFGgUbBRwFHQUbBR0FHgUfBSAFIQUfBSEFIgUjBSQFJQUjBSUFJgUnBSUFKAUnBSgFKQUqBSsFLAUqBSwFLQUuBS8FMAUuBTAFMQUyBTMFNAUyBTQFNQU2BTcFOAU2BTgFOQU6BTsFPAU6BTwFPQU9BT4FPwU9BT8FQAVBBUIFQwVBBUMFRAVFBUYFRwVFBUcFSAVJBakEqwRJBasESgVLBUwFAAVLBQAFTQW1BE4FiAS1BIgEXgRPBVAFUQVPBVEFUgVTBVQFVQVTBVUFVgVXBVgFWQVXBVkFWgVbBVwFXQVbBV0FXgV0BF8FYAV0BGAFYQViBWMFZAViBWQFZQV3BGYFZwV3BGcFaAVpBVUEgQRpBYEEoQRqBWsFbAVqBWwFbQVuBW8FagVwBW4FagVqBW0FcQVxBXIFcwVzBXQFdQVwBWoFcQVxBXMFdQVxBXUFcAVdBHYFdwVdBHcFeAV5BXoFewV5BXsFfAV9BX4FfwV9BX8FgAWBBYIFgwWBBYMFhAWFBYYFhwWFBYcFiAWJBYoFiwWJBYsFjAWNBY4FjwWNBY8FkAWRBZIFkwWRBZMFlAWVBfAElgWVBZYFlwWYBZkFQgWYBUIFmgWbBf0EnAWbBZwFnQWeBZ8FoAWgBaEFogWgBaIFowWkBZ4FoAWlBaYFpwWnBaQFoAWnBaAFowWoBaUFpwWnBaMFqQWpBagFpwWqBasFrAWqBawFrQWuBa8FsAWuBbAFsQWyBbMFtAWyBbQFtQW2BbcFuAW2BbgFuQW6BbsFvAW6BbwFvQW+Bb8FwAW+BcAFwQXCBcMFxAXCBcQFxQXGBccFyAXGBcgFwwXJBcoFywXJBcsFzAXNBc4FzwXNBc8F0AXRBdIFzwXRBc8F0wXUBdUFzwXUBc8F0gXWBdcF2AXWBdgF2QXaBdsF3AXaBdwF3QXeBd8F3AXeBdwF4AXhBeIF4wXhBeMF5AXlBeYF4wXlBeMF5wXoBekF6gXoBeoF5gXrBewF7QXrBe0F7gWrBe8F8AWrBfAF8QXyBfMF9AXyBfQF9QX2BfQF9wX2BfcF+AX5BfoF+wX5BfsF/AXBBf0F/gXBBf4F/wXGBQAGAQbGBQEGAgYDBgQGBQYDBgUGBgYHBggGCQYHBgkG1QXVBQoGCwbVBQsGDAYNBg4GDwYNBg8GEAbSBREGEgbSBRIGEwYUBhUGFgYUBhYGFwbgBRgG6AXgBegF3gUZBhoGGwYZBhsG5gXmBRwGHQbmBR0GHgYfBiAG0wUfBtMFrQWtBdMFIQatBSEGIgYjBtoFJAYjBiQGJQYmBicGKAYmBigGKQYqBisG5wUqBucFLAbFBS0GLgbFBS4GLwYwBusFMQYwBjEGMgYzBjQGNQYzBjUGNgY3BikGKAY3BigGOAYjBjkGOgYjBjoG2gUGBjsGPAYGBjwGGQY9Bj4GPwY9Bj8GQAZBBkIGQwZBBkMGRAZFBkYGRwZFBkcGSAZJBkQGSgZJBkoGSwZMBk0GTgZMBk4GTwZQBlEGUgZQBlIGUwZUBk8GVQZUBlUGVgZXBlgGWQZXBlkGWgZbBlwGXQZbBl0GWAZeBl8GYAZeBmAGYQZiBmMGZAZiBmQGZQZmBmcGaAZmBmgGaQZqBmUGawZqBmsGbAZtBm4GbwZtBm8GcAZxBnIGcwZxBnMGdAZ1BnAGdgZ1BnYGdwZ4BnkGegZ4BnoGewZ8Bn0GfgZ8Bn4GeQZ/BoAGgQZ/BoEGggaDBoQGhQaDBoUGhgaHBogGiQaHBokGigaLBoYGjAaLBowGjQaOBo8GkAaOBpAGkQaSBpMGlAaSBpQGlQaWBpEGlwaWBpcGmAaZBpoGmwaZBpsGnAacBpsGnQacBp0GngafBqAGoQafBqEGogajBqQGpQajBqUGpganBqgGqQanBqkGqgaqBqkGqwaqBqsGrAatBq4GrwatBq8GsAaxBrIGswaxBrMGtAa1BrYGtwa1BrcGuAZ0BnsGuQZ0BrkGuga7BrwGiga7BooGdwZ3BooGvQZ3Br0Gvga/BsAGlQa/BpUGwQbCBsMGxAbCBsQGxQbGBscGyAbGBsgGyQaCBpgGygaCBsoGywZJBswGzQZJBs0GzgbPBtAG0QbPBtEG0gbTBtQG1QbTBtUG1gbXBtgGiwbXBosG2QbaBtsG3AbaBtwG3QbeBt8GeAbeBngG4AZqBuEG4gZqBuIG4wbkBuUG5gbkBuYG5wboBukG6gboBuoG6wbsBu0G7gbsBu4G7wbwBvEG8gbwBvIG8wb0BvUG9gb0BvYG9wb4BvkG+gb4BvoG+wb8Bv0G/gb8Bv4G/wYABwEHAgcABwIHAwcBBwQHBQcBBwUHAgcEBwYHBwcEBwcHBQcGBwgHCQcGBwkHBwcIBwoHCwcIBwsHCQcKBwwHDQcKBw0HCwcMBw4HDwcMBw8HDQcOBxAHEQcOBxEHDwcQBxIHEwcQBxMHEQcSBxQHFQcSBxUHEwcUBxYHFwcUBxcHFQcWBxgHGQcWBxkHFwcYBxoHGwcYBxsHGQcaBwAHAwcaBwMHGwccBx0HHgceBx8HIAcgByEHIgciByMHJAckByUHJgcmBycHKAcoBykHHAccBx4HIAcgByIHJAckByYHKAcoBxwHIAcgByQHKAcqBysHLAcsBy0HLgcuBy8HMAcwBzEHMgcyBzMHNAc0BzUHNgc2BzcHKgcqBywHLgcuBzAHMgcyBzQHNgc2ByoHLgcuBzIHNgc4BzkHOgc4BzoHOwc5BzwHPQc5Bz0HOgc8Bz4HPwc8Bz8HPQc+B0AHQQc+B0EHPwdABzgHOwdABzsHQQc7BzoHQgc7B0IHQwc6Bz0HRAc6B0QHQgc9Bz8HRQc9B0UHRAc/B0EHRgc/B0YHRQdBBzsHQwdBB0MHRgdDB0IHRwdDB0cHSAdCB0QHSQdCB0kHRwdEB0UHSgdEB0oHSQdFB0YHSwdFB0sHSgdGB0MHSAdGB0gHSwdIB0cHTAdIB0wHTQdHB0kHTgdHB04HTAdJB0oHTwdJB08HTgdKB0sHUAdKB1AHTwdLB0gHTQdLB00HUAdNB0wHUQdNB1EHUgdMB04HUwdMB1MHUQdOB08HVAdOB1QHUwdPB1AHVQdPB1UHVAdQB00HUgdQB1IHVQdSB1EHVgdSB1YHVwdRB1MHWAdRB1gHVgdTB1QHWQdTB1kHWAdUB1UHWgdUB1oHWQdVB1IHVwdVB1cHWgdXB1YHWwdXB1sHXAdWB1gHXQdWB10HWwdYB1kHXgdYB14HXQdZB1oHXwdZB18HXgdaB1cHXAdaB1wHXwdcB1sHYAdcB2AHYQdbB10HYgdbB2IHYAddB14HYwddB2MHYgdeB18HZAdeB2QHYwdfB1wHYQdfB2EHZAdhB2AHZQdhB2UHZgdgB2IHZwdgB2cHZQdiB2MHaAdiB2gHZwdjB2QHaQdjB2kHaAdkB2EHZgdkB2YHaQdmB2UHagdmB2oHawdlB2cHbAdlB2wHagdnB2gHbQdnB20HbAdoB2kHbgdoB24HbQdpB2YHawdpB2sHbgdrB2oHbwdrB28HcAdqB2wHcQdqB3EHbwdsB20HcgdsB3IHcQdtB24HcwdtB3MHcgduB2sHcAduB3AHcwdwB28HdAdwB3QHdQdvB3EHdgdvB3YHdAdxB3IHdwdxB3cHdgdyB3MHeAdyB3gHdwdzB3AHdQdzB3UHeAd1B3QHeQd1B3kHegd0B3YHewd0B3sHeQd2B3cHfAd2B3wHewd3B3gHfQd3B30HfAd4B3UHegd4B3oHfQd6B3kHfgd6B34Hfwd5B3sHgAd5B4AHfgd7B3wHgQd7B4EHgAd8B30Hggd8B4IHgQd9B3oHfwd9B38Hggd/B34Hgwd/B4MHhAd+B4AHhQd+B4UHgweAB4EHhgeAB4YHhQeBB4IHhweBB4cHhgeCB38HhAeCB4QHhweEB4MHiAeEB4gHiQeDB4UHigeDB4oHiAeFB4YHiweFB4sHigeGB4cHjAeGB4wHiweHB4QHiQeHB4kHjAeJB4gHjQeJB40HjgeIB4oHjweIB48HjQeKB4sHkAeKB5AHjweLB4wHkQeLB5EHkAeMB4kHjgeMB44HkQeOB40HkgeOB5IHkweNB48HlAeNB5QHkgePB5AHlQePB5UHlAeQB5EHlgeQB5YHlQeRB44HkweRB5MHlgeTB5IHlweTB5cHmAeSB5QHmQeSB5kHlweUB5UHmgeUB5oHmQeVB5YHmweVB5sHmgeWB5MHmAeWB5gHmweYB5cHnAeYB5wHnQeXB5kHngeXB54HnAeZB5oHnweZB58HngeaB5sHoAeaB6AHnwebB5gHnQebB50HoAc5BzgHQAdABz4HPAdABzwHOQegB50HnAecB54HnwecB58HoAehB6IHowehB6MHpAeiB6UHpgeiB6YHowelB6cHqAelB6gHpgenB6kHqgenB6oHqAepB6EHpAepB6QHqgekB6MHqwekB6sHrAejB6YHrQejB60HqwemB6gHrgemB64HrQeoB6oHrweoB68HrgeqB6QHrAeqB6wHrwesB6sHsAesB7AHsQerB60HsgerB7IHsAetB64HswetB7MHsgeuB68HtAeuB7QHswevB6wHsQevB7EHtAexB7AHtQexB7UHtgewB7IHtwewB7cHtQeyB7MHuAeyB7gHtwezB7QHuQezB7kHuAe0B7EHtge0B7YHuQe2B7UHuge2B7oHuwe1B7cHvAe1B7wHuge3B7gHvQe3B70HvAe4B7kHvge4B74HvQe5B7YHuwe5B7sHvge7B7oHvwe7B78HwAe6B7wHwQe6B8EHvwe8B70Hwge8B8IHwQe9B74Hwwe9B8MHwge+B7sHwAe+B8AHwwfAB78HxAfAB8QHxQe/B8EHxge/B8YHxAfBB8IHxwfBB8cHxgfCB8MHyAfCB8gHxwfDB8AHxQfDB8UHyAfFB8QHyQfFB8kHygfEB8YHywfEB8sHyQfGB8cHzAfGB8wHywfHB8gHzQfHB80HzAfIB8UHygfIB8oHzQfKB8kHzgfKB84HzwfJB8sH0AfJB9AHzgfLB8wH0QfLB9EH0AfMB80H0gfMB9IH0QfNB8oHzwfNB88H0gfPB84H0wfPB9MH1AfOB9AH1QfOB9UH0wfQB9EH1gfQB9YH1QfRB9IH1wfRB9cH1gfSB88H1AfSB9QH1wfUB9MH2AfUB9gH2QfTB9UH2gfTB9oH2AfVB9YH2wfVB9sH2gfWB9cH3AfWB9wH2wfXB9QH2QfXB9kH3AfZB9gH3QfZB90H3gfYB9oH3wfYB98H3QfaB9sH4AfaB+AH3wfbB9wH4QfbB+EH4AfcB9kH3gfcB94H4QfeB90H4gfeB+IH4wfdB98H5AfdB+QH4gffB+AH5QffB+UH5AfgB+EH5gfgB+YH5QfhB94H4wfhB+MH5gfjB+IH5wfjB+cH6AfiB+QH6QfiB+kH5wfkB+UH6gfkB+oH6QflB+YH6wflB+sH6gfmB+MH6AfmB+gH6wfoB+cH7AfoB+wH7QfnB+kH7gfnB+4H7AfpB+oH7wfpB+8H7gfqB+sH8AfqB/AH7wfrB+gH7QfrB+0H8AftB+wH8QftB/EH8gfsB+4H8wfsB/MH8QfuB+8H9AfuB/QH8wfvB/AH9QfvB/UH9AfwB+0H8gfwB/IH9QfyB/EH9gfyB/YH9wfxB/MH+AfxB/gH9gfzB/QH+QfzB/kH+Af0B/UH+gf0B/oH+Qf1B/IH9wf1B/cH+gf3B/YH+wf3B/sH/Af2B/gH/Qf2B/0H+wf4B/kH/gf4B/4H/Qf5B/oH/wf5B/8H/gf6B/cH/Af6B/wH/wf8B/sHAAj8BwAIAQj7B/0HAgj7BwIIAAj9B/4HAwj9BwMIAgj+B/8HBAj+BwQIAwj/B/wHAQj/BwEIBAgBCAAIBQgBCAUIBggACAIIBwgACAcIBQgCCAMICAgCCAgIBwgDCAQICQgDCAkICAgECAEIBggECAYICQiiB6EHqQepB6cHpQepB6UHogcJCAYIBQgFCAcICAgFCAgICQgKCAsIDAgKCAwIDQgLCA4IDwgLCA8IDAgOCBAIEQgOCBEIDwgQCBIIEwgQCBMIEQgSCAoIDQgSCA0IEwgNCAwIFAgNCBQIFQgMCA8IFggMCBYIFAgPCBEIFwgPCBcIFggRCBMIGAgRCBgIFwgTCA0IFQgTCBUIGAgVCBQIGQgVCBkIGggUCBYIGwgUCBsIGQgWCBcIHAgWCBwIGwgXCBgIHQgXCB0IHAgYCBUIGggYCBoIHQgaCBkIHggaCB4IHwgZCBsIIAgZCCAIHggbCBwIIQgbCCEIIAgcCB0IIggcCCIIIQgdCBoIHwgdCB8IIggfCB4IIwgfCCMIJAgeCCAIJQgeCCUIIwggCCEIJgggCCYIJQghCCIIJwghCCcIJggiCB8IJAgiCCQIJwgkCCMIKAgkCCgIKQgjCCUIKggjCCoIKAglCCYIKwglCCsIKggmCCcILAgmCCwIKwgnCCQIKQgnCCkILAgpCCgILQgpCC0ILggoCCoILwgoCC8ILQgqCCsIMAgqCDAILwgrCCwIMQgrCDEIMAgsCCkILggsCC4IMQguCC0IMgguCDIIMwgtCC8INAgtCDQIMggvCDAINQgvCDUINAgwCDEINggwCDYINQgxCC4IMwgxCDMINggzCDIINwgzCDcIOAgyCDQIOQgyCDkINwg0CDUIOgg0CDoIOQg1CDYIOwg1CDsIOgg2CDMIOAg2CDgIOwg4CDcIPAg4CDwIPQg3CDkIPgg3CD4IPAg5CDoIPwg5CD8IPgg6CDsIQAg6CEAIPwg7CDgIPQg7CD0IQAg9CDwIQQg9CEEIQgg8CD4IQwg8CEMIQQg+CD8IRAg+CEQIQwg/CEAIRQg/CEUIRAhACD0IQghACEIIRQhCCEEIRghCCEYIRwhBCEMISAhBCEgIRghDCEQISQhDCEkISAhECEUISghECEoISQhFCEIIRwhFCEcISghHCEYISwhHCEsITAhGCEgITQhGCE0ISwhICEkITghICE4ITQhJCEoITwhJCE8ITghKCEcITAhKCEwITwhMCEsIUAhMCFAIUQhLCE0IUghLCFIIUAhNCE4IUwhNCFMIUghOCE8IVAhOCFQIUwhPCEwIUQhPCFEIVAhRCFAIVQhRCFUIVghQCFIIVwhQCFcIVQhSCFMIWAhSCFgIVwhTCFQIWQhTCFkIWAhUCFEIVghUCFYIWQhWCFUIWghWCFoIWwhVCFcIXAhVCFwIWghXCFgIXQhXCF0IXAhYCFkIXghYCF4IXQhZCFYIWwhZCFsIXghbCFoIXwhbCF8IYAhaCFwIYQhaCGEIXwhcCF0IYghcCGIIYQhdCF4IYwhdCGMIYgheCFsIYAheCGAIYwhgCF8IZAhgCGQIZQhfCGEIZghfCGYIZAhhCGIIZwhhCGcIZghiCGMIaAhiCGgIZwhjCGAIZQhjCGUIaAhlCGQIaQhlCGkIaghkCGYIawhkCGsIaQhmCGcIbAhmCGwIawhnCGgIbQhnCG0IbAhoCGUIaghoCGoIbQhqCGkIbghqCG4IbwhpCGsIcAhpCHAIbghrCGwIcQhrCHEIcAhsCG0IcghsCHIIcQhtCGoIbwhtCG8IcggLCAoIEggSCBAIDggSCA4ICwhyCG8IbghuCHAIcQhuCHEIcghzCHQIdQhzCHUIdgh0CHcIeAh0CHgIdQh3CHkIegh3CHoIeAh5CHsIfAh5CHwIegh7CHMIdgh7CHYIfAh2CHUIfQh2CH0Ifgh1CHgIfwh1CH8IfQh4CHoIgAh4CIAIfwh6CHwIgQh6CIEIgAh8CHYIfgh8CH4IgQh+CH0Iggh+CIIIgwh9CH8IhAh9CIQIggh/CIAIhQh/CIUIhAiACIEIhgiACIYIhQiBCH4IgwiBCIMIhgiDCIIIhwiDCIcIiAiCCIQIiQiCCIkIhwiECIUIigiECIoIiQiFCIYIiwiFCIsIigiGCIMIiAiGCIgIiwiICIcIjAiICIwIjQiHCIkIjgiHCI4IjAiJCIoIjwiJCI8IjgiKCIsIkAiKCJAIjwiLCIgIjQiLCI0IkAiNCIwIkQiNCJEIkgiMCI4IkwiMCJMIkQiOCI8IlAiOCJQIkwiPCJAIlQiPCJUIlAiQCI0IkgiQCJIIlQiSCJEIlgiSCJYIlwiRCJMImAiRCJgIlgiTCJQImQiTCJkImAiUCJUImgiUCJoImQiVCJIIlwiVCJcImgiXCJYImwiXCJsInAiWCJgInQiWCJ0ImwiYCJkIngiYCJ4InQiZCJoInwiZCJ8IngiaCJcInAiaCJwInwicCJsIoAicCKAIoQibCJ0IogibCKIIoAidCJ4IowidCKMIogieCJ8IpAieCKQIowifCJwIoQifCKEIpAihCKAIpQihCKUIpgigCKIIpwigCKcIpQiiCKMIqAiiCKgIpwijCKQIqQijCKkIqAikCKEIpgikCKYIqQimCKUIqgimCKoIqwilCKcIrAilCKwIqginCKgIrQinCK0IrAioCKkIrgioCK4IrQipCKYIqwipCKsIrgirCKoIrwirCK8IsAiqCKwIsQiqCLEIrwisCK0IsgisCLIIsQitCK4IswitCLMIsgiuCKsIsAiuCLAIswiwCK8ItAiwCLQItQivCLEItgivCLYItAixCLIItwixCLcItgiyCLMIuAiyCLgItwizCLAItQizCLUIuAi1CLQIuQi1CLkIugi0CLYIuwi0CLsIuQi2CLcIvAi2CLwIuwi3CLgIvQi3CL0IvAi4CLUIugi4CLoIvQi6CLkIvgi6CL4Ivwi5CLsIwAi5CMAIvgi7CLwIwQi7CMEIwAi8CL0Iwgi8CMIIwQi9CLoIvwi9CL8Iwgi/CL4Iwwi/CMMIxAi+CMAIxQi+CMUIwwjACMEIxgjACMYIxQjBCMIIxwjBCMcIxgjCCL8IxAjCCMQIxwjECMMIyAjECMgIyQjDCMUIygjDCMoIyAjFCMYIywjFCMsIygjGCMcIzAjGCMwIywjHCMQIyQjHCMkIzAjJCMgIzQjJCM0IzgjICMoIzwjICM8IzQjKCMsI0AjKCNAIzwjLCMwI0QjLCNEI0AjMCMkIzgjMCM4I0QjOCM0I0gjOCNII0wjNCM8I1AjNCNQI0gjPCNAI1QjPCNUI1AjQCNEI1gjQCNYI1QjRCM4I0wjRCNMI1gjTCNII1wjTCNcI2AjSCNQI2QjSCNkI1wjUCNUI2gjUCNoI2QjVCNYI2wjVCNsI2gjWCNMI2AjWCNgI2wh0CHMIewh7CHkIdwh7CHcIdAjbCNgI1wjXCNkI2gjXCNoI2wjcCN0I3gjcCN4I3wjgCOEI4gjgCOII4wjkCN8I5QjkCOUI5gjnCOgI6QjnCOkI6gjrCOwI7QjrCO0I7gjvCOoI8AjvCPAI8QjyCPMI9AjyCPQI9Qj2CPcI+Aj2CPgI8wj5CPoI+wj5CPsI/Aj9CP4I/wj9CP8IAAkBCQIJAwkBCQMJBAkFCQAJBgkFCQYJBwkICQkJCgkICQoJCwkMCQ0JDgkMCQ4JDwkQCQsJEQkQCREJEgkTCRQJFQkTCRUJFgkXCRgJGQkXCRkJFAkaCRsJHAkaCRwJHQkeCR8JIAkeCSAJIQkiCSMJJAkiCSQJJQkmCSEJJwkmCScJKAkpCSoJKwkpCSsJLAktCS4JLwktCS8JMAkxCSwJMgkxCTIJMwk0CTUJNgk0CTYJNwk4CTkJOgk4CToJOwk8CT0JPgk8CT4JPwlACUEJQglACUIJQwlECUUJRglECUYJRwlICUkJSglICUoJSwlMCU0JTglMCU4JTwlQCVEJUglQCVIJUwlUCVUJVglUCVYJVwkPCRYJWAkPCVgJWQlaCVsJJQlaCSUJEglcCV0JXglcCV4JXwlgCWEJMAlgCTAJKAliCWMJZAliCWQJZQlmCWcJaAlmCWgJaQkdCTMJagkdCWoJawlsCW0JbglsCW4JbwlwCXEJcglwCXIJcwl0CXUJdgl0CXYJdwl4CXkJegl4CXoJewl8CX0Jfgl8CX4JfwmACYEJggmACYIJgwmECYUJhgmECYYJhwmICYkJigmICYoJiwmMCY0JjgmMCY4JjwmQCZEJkgmQCZIJkwmUCZUJlgmUCZYJlwmYCZkJmgmYCZoJmwmcCZ0JngmcCZ4JnwmgCaEJogmgCaIJowmkCaUJpgmkCaYJpwmoCakJpgmoCaYJqgmrCawJrQmrCa0JrgmvCbAJsQmvCbEJsgmzCbQJtQmzCbUJtgm3CbgJsQm3CbEJtAm5CboJuwm5CbsJvAm9Cb4Juwm9CbsJugm/CcAJwQm/CcEJwgnDCcQJxQnDCcUJxgnHCcgJyQnHCckJygnLCcwJzQnLCc0JyAnOCc8J0AnOCdAJ0QnSCdMJ1AnSCdQJzwnVCdYJ1wnVCdcJ0wnYCdkJ2gnYCdoJ2wncCd0J3gncCd4J2QnfCeAJ4QnfCeEJ4gnjCeQJ5QnjCeUJ5gnnCegJ6QnnCekJ6gnrCewJ7QnrCe0J7gnvCfAJ8QnvCfEJ8gnzCfQJ9QnzCfUJ8An2CfcJ+An2CfgJ9An5CfoJ+wn5CfsJ/An9Cf4J/wn9Cf8JAAoBCgIK+wkBCvsJAwoECgUKBgoECgYKBwoICgkKBgoICgYKCgoLCgcKBgoLCgYKDAoNCg4KDwoNCg8KEAoRChIKEwoRChMKFAoVChYKDwoVCg8KFwoYChkKGgoYChoKGwocCh0KHgocCh4KHwogCiEKHgogCh4KIgojCiQKJQojCiUKJgonCigKJQonCiUKKQoqCiYKKwoqCisKLAotCi4KLwotCi8KMAoxCjIKMwoxCjMKLgo0CjUKNgo0CjYKMgo3CjgKOQo3CjkKOgo7CjwKPQo7Cj0KOAo+Cj8KQAo+CkAKPApBCkIKQwpBCkMKRApFCkYKRwpFCkcKSApJCkoKSwpJCksKTApNCk4KTwpNCk8KUApRClIKUwpRClMKVApVClYKVwpVClcKWApZCloKWwpZClsKXApdCl4KXwpdCl8KWgpgCmEKYgpgCmIKYwpkCmUKZgpkCmYKZwpoCmkKagpoCmoKawpsCm0KbgpsCm4KbwpwCnEKcgpwCnIKcwp0CnUKcgp0CnIKdgp3CnMKcgp3CnIKeAp5CnoKewp5CnsKfAqsCX0KfgqsCX4KfwqACoEKsgmACrIJqQmuCYIKgwquCYMKhAqFCoYKhwqFCocKtAmICokKigqICooKiwqMCo0KjgqMCo4KjwrCCY4KkArCCZAKkQqSCpMKlAqSCpQKlQqWCpcKmAqWCpgKmQqaCpsKnAqaCpwKnQqeCp8KoAqeCqAKoQqiCqMKxgmiCsYJpAqlCqYKpwqlCqcKqAqpCqoKqwqpCqsKrAqsCq0KrgqsCq4KrwrSCdgJ2wnSCdsJsAqxCtsJ3wmxCt8JsgrcCbMKtArcCbQKtQq1CuwJtgq1CrYKtwq4CrkKugq4CroKuwq8Cr0Kvgq8Cr4Ktgq/CsAKwQq/CsEKwgrCCsEKwwrCCsMKxArFCsYKxwrFCscKyArJCsoKywrJCssKzArNCs4KAgrNCgIKzwrQCgIK0QrQCtEK0gr9CdMK1Ar9CdQK1QrWCgkK1wrWCtcK2ArZCtoKcwrZCnMKFAoUCtsK3AoUCtwK3QrdCt4K3wrdCt8K4ArhCuIK4wrhCuMK5ArlCuYKKQrlCikK5woiCugKIwoiCiMK6QrqCusK7ArqCuwK7QruCuwK7wruCu8KKgrwCvEK8grwCvIK8wr0CvUK9gr0CvYK9wr4CvkK+gr4CvoK+wr7CvwK/Qr7Cv0K/gr/CgALLgr/Ci4KAQsCCwMLBAsCCwQLBQsGCwcLOAoGCzgKMgoyCjgKCAsyCggLCQsKCwsLDAsKCwwLPAoNCwwLDgsNCw4LPgpFCg8LTgpFCk4KRgoQCxELEgsQCxILEwsUCxULFgsUCxYLUgoXCxgLGQsXCxkLGgsVCxsLHAsVCxwLHQseCx8LIAseCyALIQsiCyMLJAsiCyQLJQsmCycLKAsmCygLKQsqCysLLAsqCywLLQtjCmsKZApjCmQKLgsvCzALeAovC3gKbwoxCzILdAoxC3QKMwukCTQLEAqkCRAKNQuqCTYLFQqqCRUKNws4CzkLGwo4CxsKOgu2CTsLPAu2CTwLPQs+Cz8LQAs+C0ALQQtCC0MLRAtCC0QLvQlFC0YLRwtFC0cLSAvKCUkLNArKCTQKSgtLCzcKTAtLC0wLTQtOC08LUAtOC1ALUQtSC1MLRApSC0QKVAtVC1YLVwtVC1cLWAtZC1oLWwtZC1sLXAtdC14LXwtdC18L5wlgC2ELYQpgC2EKYgtjC2QLZQtjC2ULZgtnC2gLZwpnC2cKaQsACmoLawsACmsLbAttC24LbwttC28LcAtxC3ILcApxC3AKBApzC3QLdQtzC3ULdgt3C3gLeQt3C3kLegt7C3wLdwt9C34Lfwt7C3cLeguAC30Lfwt/C3sLegt/C3oLgQuCC4MLgAuEC4ILgAuAC38LgQuFC4QLgAuBC4ULgAuGC4cLGAqGCxgKrwmzCSAKIwqzCSMKuQmICyoKiQuIC4kLiguLC4wLjQuLC40LjguPC5ALkQuPC5ELkguiCpMLlAuiCpQLlQuWC5cLNwqWCzcKSwtRC1ALDgtRCw4LmAuZC0kKmguZC5oLswqbC5wLnQubC50LngufC6ALIAufCyALoQuiC6MLpAuiC6QLpQumC2AKpwumC6cLzgqoC6kLqguoC6oLqwusC60LrguuC68LsAuxC7ILswusC64LsAuxC7MLtAu1C6wLsAu2C7ULsAu2C7ALsQu3C7YLsQu0C7gLAAu5C7cLsQu0CwALuQuxC7QLuQu6C7sLvAu6C7wLvQu9C7wLvgu9C74Lvwu/C74LwAu/C8ALwQvBC8ALwgvBC8ILwwvDC8ILxAvDC8QLxQvFC8QLxgvFC8YLxwvHC8YLyAvHC8gLyQvJC8gLygvJC8oLywvLC8oLzAvLC8wLzQvNC8wLzgvNC84LzwvPC84L0AvPC9AL0QvRC9AL0gvRC9IL0wvTC9IL1AvTC9QL1QvVC9QL1gvVC9YL1wvXC9YL2AvXC9gL2QvZC9gL2gvZC9oL2wvbC9oL3AvbC9wL3QvdC9wL3gvdC94L3wvfC94L4AvfC+AL4QvhC+AL4gvhC+IL4wvjC+IL5AvjC+QL5QvlC+QLuwvlC7sLugu7C+YL5wu7C+cLvAu8C+cL6Au8C+gLvgu+C+gL6Qu+C+kLwAvAC+kL6gvAC+oLwgvCC+oL6wvCC+sLxAvEC+sL7AvEC+wLxgvGC+wL7QvGC+0LyAvIC+0L7gvIC+4LygvKC+4L7wvKC+8LzAvMC+8L8AvMC/ALzgvOC/AL8QvOC/EL0AvQC/EL8gvQC/IL0gvSC/IL8wvSC/ML1AvUC/ML9AvUC/QL1gvWC/QL9QvWC/UL2AvYC/UL9gvYC/YL2gvaC/YL9wvaC/cL3AvcC/cL+AvcC/gL3gveC/gL+QveC/kL4AvgC/kL+gvgC/oL4gviC/oL+wviC/sL5AvkC/sL5gvkC+YLuwvmC/wL/QvmC/0L5wvnC/0L/gvnC/4L6AvoC/4L/wvoC/8L6QvpC/8LAAzpCwAM6gvqCwAMAQzqCwEM6wvrCwEMAgzrCwIM7AvsCwIMAwzsCwMM7QvtCwMMBAztCwQM7gvuCwQMBQzuCwUM7wvvCwUMBgzvCwYM8AvwCwYMBwzwCwcM8QvxCwcMCAzxCwgM8gvyCwgMCQzyCwkM8wvzCwkMCgzzCwoM9Av0CwoMCwz0CwsM9Qv1CwsMDAz1CwwM9gv2CwwMDQz2Cw0M9wv3Cw0MDgz3Cw4M+Av4Cw4MDwz4Cw8M+Qv5Cw8MEAz5CxAM+gv6CxAMEQz6CxEM+wv7CxEM/Av7C/wL5gv8CxIMEwz8CxMM/Qv9CxMMFAz9CxQM/gv+CxQMFQz+CxUM/wv/CxUMFgz/CxYMAAwADBYMFwwADBcMAQwBDBcMGAwBDBgMAgwCDBgMGQwCDBkMAwwDDBkMGgwDDBoMBAwEDBoMGwwEDBsMBQwFDBsMHAwFDBwMBgwGDBwMHQwGDB0MBwwHDB0MHgwHDB4MCAwIDB4MHwwIDB8MCQwJDB8MIAwJDCAMCgwKDCAMIQwKDCEMCwwLDCEMIgwLDCIMDAwMDCIMIwwMDCMMDQwNDCMMJAwNDCQMDgwODCQMJQwODCUMDwwPDCUMJgwPDCYMEAwQDCYMJwwQDCcMEQwRDCcMEgwRDBIM/AsSDCgMKQwSDCkMEwwTDCkMKgwTDCoMFAwUDCoMKwwUDCsMFQwVDCsMLAwVDCwMFgwWDCwMLQwWDC0MFwwXDC0MLgwXDC4MGAwYDC4MLwwYDC8MGQwZDC8MMAwZDDAMGgwaDDAMMQwaDDEMGwwbDDEMMgwbDDIMHAwcDDIMMwwcDDMMHQwdDDMMNAwdDDQMHgweDDQMNQweDDUMHwwfDDUMNgwfDDYMIAwgDDYMNwwgDDcMIQwhDDcMOAwhDDgMIgwiDDgMOQwiDDkMIwwjDDkMOgwjDDoMJAwkDDoMOwwkDDsMJQwlDDsMPAwlDDwMJgwmDDwMPQwmDD0MJwwnDD0MKAwnDCgMEgwoDD4MPwwoDD8MKQwpDD8MQAwpDEAMKgwqDEAMQQwqDEEMKwwrDEEMQgwrDEIMLAwsDEIMQwwsDEMMLQwtDEMMRAwtDEQMLgwuDEQMRQwuDEUMLwwvDEUMRgwvDEYMMAwwDEYMRwwwDEcMMQwxDEcMSAwxDEgMMgwyDEgMSQwyDEkMMwwzDEkMSgwzDEoMNAw0DEoMSww0DEsMNQw1DEsMTAw1DEwMNgw2DEwMTQw2DE0MNww3DE0MTgw3DE4MOAw4DE4MTww4DE8MOQw5DE8MUAw5DFAMOgw6DFAMUQw6DFEMOww7DFEMUgw7DFIMPAw8DFIMUww8DFMMPQw9DFMMPgw9DD4MKAw+DFQMVQw+DFUMPww/DFUMVgw/DFYMQAxADFYMVwxADFcMQQxBDFcMWAxBDFgMQgxCDFgMWQxCDFkMQwxDDFkMWgxDDFoMRAxEDFoMWwxEDFsMRQxFDFsMXAxFDFwMRgxGDFwMXQxGDF0MRwxHDF0MXgxHDF4MSAxIDF4MXwxIDF8MSQxJDF8MYAxJDGAMSgxKDGAMYQxKDGEMSwxLDGEMYgxLDGIMTAxMDGIMYwxMDGMMTQxNDGMMZAxNDGQMTgxODGQMZQxODGUMTwxPDGUMZgxPDGYMUAxQDGYMZwxQDGcMUQxRDGcMaAxRDGgMUgxSDGgMaQxSDGkMUwxTDGkMVAxTDFQMPgzlC7oLvQu9C78LwQvBC8MLxQvFC8cLyQvJC8sLzQvNC88L0QvRC9ML1QvVC9cL2QvZC9sL3QvdC98L4QvhC+ML5QvlC70LwQvBC8ULyQvJC80L0QvRC9UL2QvZC90L4QvhC+ULwQvBC8kL0QvRC9kL4QvBC9EL4QtVDFQMaQxpDGgMZwxnDGYMZQxlDGQMYwxjDGIMYQxhDGAMXwxfDF4MXQxdDFwMWwxbDFoMWQxZDFgMVwxXDFYMVQxVDGkMZwxnDGUMYwxjDGEMXwxfDF0MWwxbDFkMVwxXDFUMZwxnDGMMXwxfDFsMVwxnDF8MVwxqDGsMbAxqDGwMbQxtDGwMbgxtDG4MbwxvDG4McAxvDHAMcQxxDHAMcgxxDHIMcwxzDHIMdAxzDHQMdQx1DHQMdgx1DHYMdwx3DHYMeAx3DHgMeQx5DHgMegx5DHoMewx7DHoMfAx7DHwMfQx9DHwMfgx9DH4Mfwx/DH4MgAx/DIAMgQyBDIAMggyBDIIMgwyDDIIMhAyDDIQMhQyFDIQMhgyFDIYMhwyHDIYMiAyHDIgMiQyJDIgMawyJDGsMagxrDIoMiwxrDIsMbAxsDIsMjAxsDIwMbgxuDIwMjQxuDI0McAxwDI0MjgxwDI4McgxyDI4MjwxyDI8MdAx0DI8MkAx0DJAMdgx2DJAMkQx2DJEMeAx4DJEMkgx4DJIMegx6DJIMkwx6DJMMfAx8DJMMlAx8DJQMfgx+DJQMlQx+DJUMgAyADJUMlgyADJYMggyCDJYMlwyCDJcMhAyEDJcMmAyEDJgMhgyGDJgMmQyGDJkMiAyIDJkMigyIDIoMawyKDJoMmwyKDJsMiwyLDJsMnAyLDJwMjAyMDJwMnQyMDJ0MjQyNDJ0MngyNDJ4MjgyODJ4MnwyODJ8MjwyPDJ8MoAyPDKAMkAyQDKAMoQyQDKEMkQyRDKEMogyRDKIMkgySDKIMowySDKMMkwyTDKMMpAyTDKQMlAyUDKQMpQyUDKUMlQyVDKUMpgyVDKYMlgyWDKYMpwyWDKcMlwyXDKcMqAyXDKgMmAyYDKgMqQyYDKkMmQyZDKkMmgyZDJoMigyJDGoMbQxtDG8McQxxDHMMdQx1DHcMeQx5DHsMfQx9DH8MgQyBDIMMhQyFDIcMiQyJDG0McQxxDHUMeQx5DH0MgQyBDIUMiQyJDHEMeQx5DIEMiQybDJoMqQypDKgMpwynDKYMpQylDKQMowyjDKIMoQyhDKAMnwyfDJ4MnQydDJwMmwybDKkMpwynDKUMowyjDKEMnwyfDJ0MmwybDKcMowyjDJ8Mmww="],"sling":[3181,[-0.425,0.0,-0.4717351],[0.8499999,0.9105008,0.8497536],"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msDWqXlpCAKQ+WWjEeIAALeozaN0aQgCxvyoo97eMjOArNGmd2kIAiP/2qUS37ZSxc7Xq3ppCAJN/rulJuKCO8Ta16t6aQgCpPwvpAHiACOawNapeWkIAv//16ha3/1/AADXq3ppCAIj/5SojeLETg3816t6aQgCTf67pSbigjvF2teremkIAiP/2qUS37dSxc7Xq3ppCAIj/5SojeLCTgz816t6aQgCxvxjqOjkfixM+deremkIAqT8mKXO49MhONnWqnppCAJN/rulJuKCO8ba16t6aQgCkPlRqMPlAAC69deremkIApD5ZqWg5AEAUcvXq3ppCAKk/JilzuPSITjZ1qp6aQgCxvxjqOjkfixN+deremkIApD5ZqWg5AAAUMvXq3ppCAKQ+WWjEeICALiozaN0aQgCpPyYpc7j0iE32daqemkIAkrkUap93wOAAADXq3ppCAIm5Q+qseI8sQ7816t6aQgC/OXurNLifsRCH9eremkIAiblTq3F3zyxSC3Xq3ppCAIm5Q+qseI9sQ3816t6aQgCgufeqQvlgdNO+deremkIAqXny6x65ADdmR3Xq3ppCAL85e6s0uJ+xEEf16t6aQgCuerMqeblAAC99deremkIArnq26xS5f//tijXq3ppCAKl58useuQB3Zkd16t6aQgCgufeqQvlgtNN+deremkIArnq26xS5QAAtyjXq3ppCAK56j6vLeP//09L16t6aQgCped6rvfiLt5kN9eremkIAqXny6x65AHdmh3Xq3ppCAK56k2wDOD//7l116t6aQgCgueAr/nfgtPNTNeremkIAqXneq734i7eZTfXq3ppCAK56j6vLeMAAFBL16t6aQgCgueAr/nfgdPNTNeremkIAiblTq3F3z6xSC3Xq3ppCAKl53qu9+It3mU316t6aQgCped6rvfiLd5kN9eremkIApD5TbAM4AAAuXXXq3ppCAKQ+T6vLeMBAE9L16t6aQgCpPx6rvfi0yFlN9eremkIAsb8gK/5334szkzXq3ppCAKQ+T6vLeMAAE9L16t6aQgCkPnbrFLlAgC2KNeremkIAqT8y6x65P8imh3Xq3ppCAKk/Hqu9+LSIWU316t6aQgCkPnMqeblAQC79deremkIAsb83qkL5X8sTvnXq3ppCAKQ+dusUuUAALUo16t6aQgCI/8PqrHixE4O/NeremkIAk3+7qzS4oI7Qh/Xq3ppCAKk/MuseuQAI5kd16t6aQgC//9Rqn3f/n8BANeremkIAiP/Tq3F38NOSC3Xq3ppCAJN/u6s0uKCO0Ef16t6aQgCI/8PqrHixE4N/NeremkIAiP/Tq3F38JOSS3Xq3ppCALG/ICv+d9+LM1M16t6aQgCpPx6rvfi0yFkN9eremkIAqT8eq734tIhZDfXq3ppCAKk/MuseuQAI5od16t6aQgCSuQRuf0XAoACALmTaWkIAkrkjLogGAGA/v+4kmlpCAIm5c+67RT0gzoxzKJ0aQgCJuVUuckU9IM7McyidGkIAiblz7rtFPaDPjHMonRpCAKC5wC7khKzhoBT1al5aQgCgueFuW8StIaAU9apeWkIAoLnhblvErSGglPWqXlpCAKC5wC7khK0hoJT1al5aQgCueoSu7cRRYr9f9CldmkIArnql7mUEUaK/X/QpXZpCAKQ+Ze5lBFEiv9/16t6aQgCkPmIticStqgBgNeremkIArnqiLYnEkpXAYDXq3ppCAK56oi2JxJIVwGA16t6aQgCkPmIticSuKgBgNeremkIApD5JbRNFFDLAYCKbk9pCAK56iW0TRSwNAGAim5PaQgCueoltE0UrjQBgIpuT2kIApD5JbRNFFLLAYCKbk9pCAKQ+RazbRe59QGAkXNSaQgCueoWs20XSQoEgI1vUGkIApD5l7mUEbp1/X/Xq3ppCAKQ+RK7txG7df1/16t6aQgCxvwAu5ISTHmCU9eremkIAsb8hblvEkx5glPXq3ppCALG/IW5bxJMeYBT16t6aQgCxvwAu5ISTnl/U9eremkIAiP/z7rtFAx8PDHXq3ppCAIj/1S5yRQMfD0x16t6aQgCI//Puu0UDHw6MderemkIAv//Ebn9F/5/AwDXq3ppCAK56ojArxgAALx1mXlXaQgCkPmIwK8YAAC8dZR1VGkIApD5/r9pFUvX/3+TdFNpCAK56v6/aRW1KP9/lHVUaQgCuer+v2kVtyj/f5R1VGkIApD5/r9pFUnX/3+TdFNpCAKQ+fy92hKxtP9/im5PaQgCuer8vdoST0v/f45xUWkIArnq/L3aElFL/3+OcVFpCAKQ+fy92hJSS/1/im5PaQgCueoSu7cRuXX/f9CldmkIArnq26LL3kMKAYDCmm5pCAKQ+duiy9699QGAyJ9yaQgCkPlloxHiAAC2qM2jdGkIArnqZaMR4gAAtqjOo3VpCAK56mWjEeIAALiozqN1aQgCkPlloxHiAAC4qM2jdGkIArnqZqWg5AAAUMvWqnppCAK56maloOQAAFLL1qp6aQgCkPlmpaDkAABSy9eremkIArnqUajD5QAAuvXXq3ppCAK56lGow+X+/7z116t6aQgCuerMqebl/v+79deremkIAoLn3qkL5YPTTfnXq3ppCAKC52Oo6OSD003516t6aQgCgufeqQvlgtNL+deremkIAibllKiN4j2xDfzXq3ppCAIm5ZSojeI7sQ3816t6aQgCJuUPqrHiPLEN/NeremkIAkrkUap93wSA///Xq3ppCAJK5NeoWt8DgAAA16t6aQgCkPnMqeblAAC99deremkIArnq26xS5QAAtSjXq3ppCAKQ+dusUuUAALco16t6aQgCueo+ry3jAABPS9eremkIArnqPq8t4wAAUUvXq3ppCAKQ+T6vLeMAAFFL16t6aQgCkPlNsAzgAAC4dderemkIArnqTbAM4AMAtnXXq3ppCAL//1Gqfd/9f///16t6aQgCI/+UqI3ixU4N/NeremkIAiP/lKiN4sNODfzXq3ppCAIj/w+qseLDTg3816t6aQgCxvzeqQvlfyxN+deremkIAsb8Y6jo5H8sTvnXq3ppCALG/GOo6OR9LE3516t6aQgCxvzeqQvlfSxN+deremkIApD5zKnm5QIAu/XXq3ppCAKQ+VGow+UCALz116t6aQgCueoWs20XuvUDgI1vUGkIArnq26LL3rf1A4DCmm5pCAKC56ij3t7QzH6szqR1aQgCgufis4EX0Mx+rMadcWkIAoLnqKPe3s7MgKzOpHVpCAIm5dqlEt9KrcPO1ql5aQgCJuUVtrUXSq3EzsWccGkIAiblFba1F0mtxs7FnHBpCAIm5dqlEt9IrcXO1ql5aQgCSuTXqFrfA4D9/9eremkIAkrkEbn9FwOA/v+5k2lpCAJK5Iy6IBgEgAIAuJJpaQgCSuRRqn3fA4ACANeremkIAiblTq3F3zuxSC3Xq3ppCAIm5Ym9Zxg9sUctqodgaQgCJuWJvWcYPrFJLaqHYGkIAiblTq3F3z2xSS3Xq3ppCAKC57u/nBiB081MqIVfaQgCgue7v5wYg9PPTKiFX2kIAoLngK/534PTz0zXq3ppCAK56k2wDOD+/7l116t6aQgCueqIwK8Y/v+4dZl5V2kIAv//Ebn9F/1//v/Xq3ppCAL//9eoWt/9f/3/16t6aQgCI//apRLfuFLFzteremkIAiP/Fba1F7dSxs7Xq3ppCAIj/xW2tRe2UsTO16t6aQgCI//apRLft1LCzteremkIAsb84rOBFzIzgKzKoHNpCALG/OKzgRcwM36syqBzaQgCxvyoo97eMDN+rNGmd2kIApD526LL3kcKA4DIn3JpCAKQ+RazbRdGCgOAkXNSaQgCkPmIwK8YAgC4dZR1VGkIApD5TbAM4AIAu3XXq3ppCALG/ICv+d99LM9M16t6aQgCxvy7v5wYfSzPTNCldmkIAsb8gK/5338szUzXq3ppCAIj/06txd/DTkkt16t6aQgCI/+JvWcYwk5JLderemkIAiP/ib1nGMRORy3Xq3ppCAIj/06txd/FTkgt16t6aQgC//9Rqn3f/X8CANeremkIAv//jLogGPx/AgDXq3ppCAJK5BG5/RcBgAAAuZNpaQgCSuTXqFrfAYAAANeremkIAkrkUap93wGAAADXq3ppCAJK5Iy6IBgBgAAAuJJpaQgCueqXuZQRunX/f9CldmkIArnqEru3Ebp1/3/QpXZpCAKQ+RK7txG6df9/16t6aQgCkPmXuZQRunX/f9eremkIArnqFrNtF0UKAYCNb1BpCAKQ+RazbRdFCgGAkXNSaQgCkPnbosveRQoBgMifcmkIArnq26LL3kUKAYDCmm5pCAL//xG5/Rf/fwAA16t6aQgC//+MuiAY/38AANeremkIAv//Uap93/9/AADXq3ppCAL//9eoWt//fwAA16t6aQgCueqIwK8YAAC6dZl5V2kIArnqTbAM4AAAunXXq3ppCAKQ+U2wDOAAALp116t6aQgCkPmIwK8YAAC6dZR1VGkIArnqUajD5QAAu/XXq3ppCAKQ+VGow+UAALv116t6aQgCkPnMqeblAAC79deremkIArnqzKnm5QAAu/XXq3ppCALbDU9xC90AAAAAeVk3SscB2w0FdP3bAABmOn5cOUrHAVADBXT92wAAZjqoe01KxwFQA09xC90AAAAAqHtNSscB2w12dU/ZAADPbHhXN0rHAVADdnVP2QAAz2yid0pKxwHbDfZ0RNYm0f9/eVg3SscBUAP2dETWJtH/f6J2SkrHAdsNwHJH1Cmi/394VzdKxwFQA8ByR9Qpov9/oXZJSscB2w3db0fUKaIBgHhXN0rHAVAD3W9H1CmiAYCjeEtKxwHbDahtRNYm0QGAeFc3SscBUAOobUTWJtEBgLSEUkrHAdsNJ21P2QAAMZN4VzdKxwFQAydtT9kAADGTqHtNSscB2w2Zbv3bAACaxX9dOkrHAVADmW792wAAmsWcckdKxwHbDQV0/dv/fwAAeFc3SscB2w1PcQvd/38AAHhXN0rHAdsNmW792/9/AAB4VzdKxwHbDSdtT9n/fwAAeFc3SscB2w2obUTW/38AAHhXN0rHAdsN3W9H1P9/AAB4VzdKxwHbDcByR9T/fwAAeFc3SscB2w32dETW/38AAHlZN0rHAdsNdnVP2f9/AAB4WDdKxwFQA5lu/dsBgAAAuohVSscBUANPcQvdAYAAALqIVUrHAVADBXT92wGAAAC6iFVKxwFQA3Z1T9kBgAAAuohVSscBUAP2dETWAYAAALqIVUrHAVADwHJH1AGAAAC6iFVKxwFQA91vR9QBgAAAuohVSscBUAOobUTWAYAAALqIVUrHAVADJ21P2QGAAAC6iFVKxwHbDWqokSIAAAAAelo4SscB2w0gq4IhAABmOnpZOErHAVADIKuCIQAAZjqcckdKxwFQA2qokSIAAAAApnpMSscB2w2RrNUeAADPbHpZOErHAVADkazVHgAAz2yPaEFKxwHbDRGsyRsm0f9/e1o4SscBUAMRrMkbJtH/f6J2SkrHAdsN26nNGSmi/395WTdKxwFQA9upzRkpov9/rn9PSscB2w35ps0ZKaIBgHhYN0rHAVAD+abNGSmiAYCuf09KxwHbDcOkyRsm0QGAg2A8SscBUAPDpMkbJtEBgKh7TUrHAdsNQ6TVHgAAMZOFYT1KxwFQA0Ok1R4AADGTo3dLSscB2w20pYIhAACaxYNgPErHAVADtKWCIQAAmsWid0pKxwHbDSCrgiH/fwAAfFs5SscB2w1qqJEi/38AAH1cOUrHAdsNtKWCIf9/AAB+XDpKxwHbDUOk1R7/fwAAfVw5SscB2w3DpMkb/38AAHxbOUrHAdsN+abNGf9/AAB8WjhKxwHbDdupzRn/fwAAfFo4SscB2w0RrMkb/38AAHxbOUrHAdsNkazVHv9/AAB8WzlKxwFQA7SlgiEBgAAAuohVSscBUANqqJEiAYAAALqIVUrHAVADIKuCIQGAAAC6iFVKxwFQA5Gs1R4BgAAAuohVSscBUAMRrMkbAYAAALqIVUrHAVAD26nNGQGAAAC6iFVKxwFQA/mmzRkBgAAAuohVSscBUAPDpMkbAYAAALqIVUrHAVADQ6TVHgGAAAC6iFVKxwEk8k9xAtT/f/9/eFc3SscBJPIFdBDVmUX/f3hXN0rHAa/8BXQQ1ZlF/3+oe01KxwGv/E9xAtT/f/9/qHtNSscBJPJ2db7XMBP/f3lZN0rHAa/8dnW+1zAT/3+id0pKxwEk8vZ0ydoAACVReFc3SscBr/z2dMnaAAAlUaJ3SkrHASTywHLG3AAAKCJ7WjhKxwGv/MByxtwAACgiqHtNSscBJPLdb8bcAADY3YFeO0rHAa/83W/G3AAA2N2oe01KxwEk8qhtydoAANuueFc3SscBr/yobcnaAADbrqJ2SkrHASTyJ22+1zATAYB4VzdKxwGv/CdtvtcwEwGAondKSscBJPKZbhDVmUUBgHhXN0rHAa/8mW4Q1ZlFAYC0hFJKxwEk8gV0ENUBgAAAeVg3SscBJPJPcQLUAYAAAHhXN0rHASTymW4Q1QGAAAB4VzdKxwEk8idtvtcBgAAAeFc3SscBJPKobcnaAYAAAHhXN0rHASTy3W/G3AGAAAB4WDdKxwEk8sByxtwBgAAAeVg3SscBJPL2dMnaAYAAAHhXN0rHASTydnW+1wGAAAB5WTdKxwGv/JluENX/fwAAuohVSscBr/xPcQLU/38AALqIVUrHAa/8BXQQ1f9/AAC6iFVKxwGv/HZ1vtf/fwAAuohVSscBr/z2dMna/38AALqIVUrHAa/8wHLG3P9/AAC6iFVKxwGv/N1vxtz/fwAAuohVSscBr/yobcna/38AALqIVUrHAa/8J22+1/9/AAC6iFVKxwEk8mqohxn/f/9/eFc3SscBJPIgq5YamUX/f3paOErHAa/8IKuWGplF/3+id0pKxwGv/Gqohxn/f/9/rn9QSscBJPKRrEMdMBP/f3pZOErHAa/8kaxDHTAT/3+VbURKxwEk8hGsTiAAACVRelk4SscBr/wRrE4gAAAlUZVtRErHASTy26lLIgAAKCJ6WThKxwGv/NupSyIAACgiondKSscBJPL5pksiAADY3YFfO0rHAa/8+aZLIgAA2N2meUxKxwEk8sOkTiAAANuuhmI9SscBr/zDpE4gAADbrqJ2SkrHASTyQ6RDHTATAYCDYDxKxwGv/EOkQx0wEwGAondKSscBJPK0pZYamUUBgH9dOkrHAa/8tKWWGplFAYCuf09KxwEk8iCrlhoBgAAAfVw5SscBJPJqqIcZAYAAAH1cOUrHASTytKWWGgGAAAB+XDpKxwEk8kOkQx0BgAAAfl06SscBJPLDpE4gAYAAAH5cOkrHASTy+aZLIgGAAAB9WzlKxwEk8tupSyIBgAAAfFs5SscBJPIRrE4gAYAAAH1bOUrHASTykaxDHQGAAAB9XDlKxwGv/LSllhr/fwAAuohVSscBr/xqqIcZ/38AALqIVUrHAa/8IKuWGv9/AAC6iFVKxwGv/JGsQx3/fwAAuohVSscBr/wRrE4g/38AALqIVUrHAa/826lLIv9/AAC6iFVKxwGv/PmmSyL/fwAAuohVSscBr/zDpE4g/38AALqIVUrHAa/8Q6RDHf9/AAC6iFVKxwF5X7Gx9VD/fwAAx7qjcwUAfF45tPVQmUVmOsW4oXMFAHxeObSWV5lFZjq/spxzBQB5X7Gxllf/fwAAwrWecwUA/VuStfVQMBPPbMO3oHMFAP1bkrWWVzATz2y/spxzBQAmWRq19VAm0SVRwbSdcwUAJlkatZZXJtElUbuvmXMFAEtXCrP1UCmiKCK/spxzBQBLVwqzllcpoigitamUcwUAS1dZsPVQKaLY3buvmXMFAEtXWbCWVymi2N2xppFzBQAmWUmu9VAm0duuua2XcwUAJllJrpZXJtHbrqugjHMFAP1b0a31UDATMZO6rphzBQD9W9GtllcwEzGTp5yJcwUAfF4qr/VQmUWaxcO2n3MFAHxeKq+WV5lFmsW1qZRzBQB8Xjm09VD/f/9/zsGocwUAeV+xsfVQ/3//f8/BqXMFAHxeKq/1UP9//3/QwqpzBQD9W9Gt9VD/f/9/0MKqcwUAJllJrvVQ/3//f8/CqXMFAEtXWbD1UP9//3/PwalzBQBLVwqz9VD/f/9/zsCocwUAJlkatfVQ/3//f83AqHMFAP1bkrX1UP9//3/NwKhzBQB8XiqvllcAAAAAlox7cwUAeV+xsZZXAAAAAJaMe3MFAHxeObSWVwAAAACWjHtzBQD9W5K1llcAAAAAlox7cwUAJlkatZZXAAAAAJaMe3MFAEtXCrOWVwAAAACWjHtzBQBLV1mwllcAAAAAlox7cwUAJllJrpZXAAAAAJaMe3MFAP1b0a2WVwAAAADp2r9zBQD1qLGx9VD/fwAAvrGbcwUA+ac5tPVQmUVmOr+znHMFAPmnObSWV5lFZjq5rZdzBQD1qLGxllf/fwAAtqqVcwUAeaWStfVQMBPPbMS3oHMFAHmlkrWWVzATz2y+sptzBQCiohq19VAm0SVRyLujcwUAoqIatZZXJtElUcO2n3MFAMegCrP1UCmiKCLHuqNzBQDHoAqzllcpoigivrKbcwUAx6BZsPVQKaLY3cW4oXMFAMegWbCWVymi2N29sJpzBQCiokmu9VAm0duuvrKbcwUAoqJJrpZXJtHbrrKmkXMFAHml0a31UDATMZO5rZdzBQB5pdGtllcwEzGTpZqHcwUA+acqr/VQmUWaxbqumHMFAPmnKq+WV5lFmsWsoYxzBQD5pzm09VD/f/9/zL+ncwUA9aixsfVQ/3//f8y/p3MFAPmnKq/1UP9//3/Nv6dzBQB5pdGt9VD/f/9/zsCocwUAoqJJrvVQ/3//f87BqHMFAMegWbD1UP9//3/OwahzBQDHoAqz9VD/f/9/zsCocwUAoqIatfVQ/3//f82/p3MFAHmlkrX1UP9//3/Mv6dzBQD5pyqvllcAAAAAlox7cwUA9aixsZZXAAAAAJaMe3MFAPmnObSWVwAAAACWjHtzBQB5pZK1llcAAAAAlox7cwUAoqIatZZXAAAAAJaMe3MFAMegCrOWVwAAAACWjHtzBQDHoFmwllcAAAAAlox7cwUAoqJJrpZXAAAAAJaMe3MFAHml0a2WVwAAAADp2r5zBQDVB3cCNO41mAGAuYFWcAQC1Qe1AGzvXccBgLmBVnAEAkQGDgG37+KvHqq5gVZwBALqBX8CBu8vjUy6uYFWcAQC1QcAAIjx//8CgLmBVnAEAuoFwQBh8eK/HsC5gVZwBAJEBg4Bt+/jrx6quYFWcAQC1Qe1AGzvojgBgLmBVnAEAh8FiAL48AKAAQC5gVZwBALqBcEAYfHhvx/AuYFWcAQC1QcAAOL9AQADgLmBVnAEAtUHtgCk/wAAI8e5gVZwBAJEBg4BLf/n0izbuYFWcAQC6gXBAKr94r8ewLmBVnAEAtUHeAL/////khe5gVZwBALqBYACKf+Sxc8MuYFWcAQC1Qe2AKT/AQAjx7mBVnAEAh8FiAI0/QKA//+5gVZwBALqBcEAqv3jvx7AuYFWcAQC6gWAAin/k8XRDLmBVnAEAtUHMqjr1wAAkxd+WDpwBALVB/upt9b//x9GfFc6cAQCRAajqWrW8dUUL3lVOHAEAuoFLqgX15PFzwx5VThwBALVB76qnNQAAB18e1Y5cAQC6gX7qcDU0cDaPndTN3AEAkQGo6lq1vLVFS95VThwBALVB/upt9YBAB9GfFc6cAQCHwUyqCPVAoD//3dTN3AEAuoFLqgX15TF0Ax5VThwBALqBfupwNTSwNo+d1M3cAQC1QfDqKjENZgBgH9ZO3AEAuoFsqiCxS6NTbp8VjlwBAJEBiKqeMUZpVxSe1Y5cAQC1QeAqv3EWkb+f4RcPXAEAh8FmKh7xwKAAQB3UzdwBALqBWKq/cbSwNs+eFQ4cAQC6gWyqILFL41MunxWOXAEAtUHJqvAxgAAHnx8VzpwBALVB4Cq/cSluf5/hFw9cAQC6gViqv3G0sDaPnhUOHAEAuETdwI07stnAoC5gVZwBALLFX8CBu/Rcky6uYFWcAQCcRUOAbfvHlAeqrmBVnAEAuETtQBs76M4AYC5gVZwBAKWFogC+PD+fwAAuYFWcAQCyxXBAGHxHkAewLmBVnAEAnEVDgG37x5QH6q5gVZwBALLFX8CBu/Rcku6uYFWcAQC4RMAAIjxAQACgLmBVnAEAnEVDgG37x1QHqq5gVZwBALhEwAA4v0CAAKAuYFWcAQCyxXBAKr9HkAfwLmBVnAEAnEVDgEt/xktLNu5gVZwBALhE7YApP8AACPHuYFWcAQClhaIAjT9/n8AALmBVnAEAssVgAIp/2060Ay5gVZwBAJxFQ4BLf8ZLSvbuYFWcAQCyxXBAKr9HkAewLmBVnAEAuETeAL/////kRe5gVZwBALhE7YApP8AACLHuYFWcAQC4RMyqOvXAQCRF31XOnAEAssVLqgX12060Ax5VThwBAJxFaOpatYOKhUveVU4cAQC4RP7qbfW//8eRnxXOnAEApYWMqgj1f9/AQB3UzdwBALLFfupwNQvP9o+eFQ4cAQCcRWjqWrWDyoUL3lVOHAEAssVLqgX1206zwx5VThwBALhE76qnNQAAB18elU5cAQC4RP7qbfWAQAeRnxXOnAEAnEVo6lq1g8qFS95VThwBALhE8OoqMQ1mAGAf1k7cAQC4ROAqv3EWUb+f4FaPHAEAnEVIqp4xedaXFJ9VzpwBALLFbKogsXRcky6elU5cAQC4RMmq8DGAAAefHtWOXAEAssVYqr9xi8/2j55VThwBALhE4Cq/cSmuf5/gVo8cAQClhaYqHvH/3///3dTN3AEAssVYqr9xi4/2j55VThwBAIfBYgC+PABgAIAuYFWcAQCHwWYqHvHAoD+/3dTN3AEAuoFfwIG7y+NS7q5gVZwBALqBbKogsUwjUu6fFY5cAQC1QfDqKjENJgCgH9ZO3AEAtUHdwI07jWYAoC5gVZwBALVBwAAiPH+/wKAuYFWcAQC1QcAAOL9/v8DgLmBVnAEAuoFwQBh8eO/HcC5gVZwBALqBcEAYfHivx/AuYFWcAQC6gXBAKr94b8fwLmBVnAEAh8FiAI0/QOA/f+5gVZwBAIfBYgC+PACgP//uYFWcAQC1QcyqOvX//+RF35YOnAEAuoFgAIp/5PF0Ay5gVZwBALqBS6oF9eSxc8MeVU4cAQCHwUyqCPVA4AAAHdTN3AEAh8FiAI0/QKAAAC5gVZwBALVB76qnNT//xx8e1Y5cAQC1Qcmq8DG//8dfHxXOnAEAuoFYqr9xtHA2T54VDhwBAIfBZioe8cDgAEAd1M3cAQCHwUyqCPVAoABAHdTN3AEAuETdwI07sxnAoC5gVZwBALhE8OoqMTMZwKAf1k7cAQCyxWyqILF0XJLunpVOXAEAssVfwIG79ByS7q5gVZwBAKWFpioe8f/fwIAd1M3cAQClhaIAvjw/X/9/7mBVnAEApYWiAL48P5///+5gVZwBAKWFogCNP39f/7/uYFWcAQCyxXBAKr9H0AfwLmBVnAEAssVwQBh8R5AH8C5gVZwBALLFcEAYfEdQB3AuYFWcAQCyxXBAKr9HUAewLmBVnAEAuETAADi/QIAA4C5gVZwBAKWFjKoI9X+fwEAd1M3cAQCyxUuqBfXbjrPDHlVOHAEAssVgAIp/246zwy5gVZwBALLFS6oF9dsOs8MeVU4cAQC4RN4Av//AQCSF7mBVnAEApYWmKh7x/1/AQB3UzdwBALLFWKq/cYwP9k+eVU4cAQCyxX7qcDULj/aPnhUOHAEAuETJqvAxgEAHHx7VjlwBALhE76qnNQBAB18elU5cAQC1Qd3AjTuymcBgLmBVnAEAuETdwI07jaYAYC5gVZwBALhE7UAbO9cxwGAuYFWcAQC1Qe1AGzvpDgBgLmBVnAEAuETtQBs717HAYC5gVZwBALhEwAAiPH+/wKAuYFWcAQC1QcAAIjxAgACgLmBVnAEAuETAADi/f//A4C5gVZwBALhE7YApP///yPHuYFWcAQC4RO2AKT//P8kx7mBVnAEAtUHeAL//wEAkRe5gVZwBALhEzKo69cAAJMXfVc6cAQC4RP7qbfWAAAeRnxXOnAEAtUH+6m31gAAHkZ8VzpwBALVB/upt9YAACBGfFc6cAQC4RP7qbfW/v8eRnxXOnAEAuETvqqc1P//HHx6VTlwBALVB76qnNQBABx8e1Y5cAQC1Qcmq8DGAQAffHxXOnAEAuETJqvAxv//H3x7VjlwBALVB4Cq/cRZRv5/hFw9cAQC4ROAqv3Ep7n+f4FaPHAEAuETw6ioxDOYAoB/WTtwBALVB8OoqMTNZwKAf1k7cAQC4RN3AjTuNZgBgLmBVnAEAh8FiAL48AGAAAC5gVZwBAIfBYgCNP0BgAAAuYFWcAQCHwUyqCPVAYAAAHdTN3AEAh8FmKh7xwGAAAB3UzdwBALVBwAAiPEAAAGAuYFWcAQC4RMAAIjxAAABgLmBVnAEAuETAADi/QAAAYC5gVZwBALVBwAA4v0AAAGAuYFWcAQC1Qd4Av//AACSF7mBVnAEAuETeAL//wAAkhe5gVZwBALhEzKo69cAAJIXfVc6cAQC1QcyqOvXAACSF35YOnAEAtUHvqqc1AAAHnx7VjlwBALhE76qnNQAAB58elU5cAQClhaIAvjw/38AALmBVnAEApYWmKh7x/9/AAB3UzdwBAKWFjKoI9X/fwAAd1M3cAQClhaIAjT9/38AALmBVnAEAh7sdwI07jWYAYC5gVZwBAIe7LUAbO9dxwGAuYFWcAQCjuoOAbfv4q8eqrmBVnAEAjTqfwIG7y+NTLq5gVZwBAIe7AAAiPH//wKAuYFWcAQCNOrBAGHx4r8ewLmBVnAEAo7qDgG37+OvHqq5gVZwBAIe7LUAbO+iOAGAuYFWcAQCaemIAvjwAoABALmBVnAEAjTqwQBh8eG/H8C5gVZwBAIe7AAA4v0BAAOAuYFWcAQCHuy2AKT/AAAjx7mBVnAEAo7qDgEt/+fSLNu5gVZwBAI06sEAqv3ivx7AuYFWcAQCHux4Av////+SF7mBVnAEAjTqgAIp/5LFzwy5gVZwBAIe7LYApP8BACPHuYFWcAQCaemIAjT9AoD//7mBVnAEAjTqwQCq/eO/HsC5gVZwBAI06oACKf+TxdEMuYFWcAQCHuwyqOvXAACTF35YOnAEAh7s+6m31v//H0Z8VzpwBAKO6qOpatbx1RQveVU4cAQCNOouqBfXk8XPDHlVOHAEAh7svqqc1AAAHXx7VjlwBAI06vupwNTRwNo+d1M3cAQCjuqjqWrW8tUVL3lVOHAEAh7s+6m31gEAH0Z8VzpwBAJp6TKoI9UCgP//d1M3cAQCNOouqBfXlMXQDHlVOHAEAjTq+6nA1NLA2j53UzdwBAIe7MOoqMQ1mAGAf1k7cAQCNOqyqILFLo1NunxWOXAEAo7qIqp4xRmlXFJ7VjlwBAIe7ICq/cRaRv5/hFw9cAQCaemYqHvHAoABAHdTN3AEAjTqYqr9xtLA2z54VDhwBAI06rKogsUvjUy6fFY5cAQCHuwmq8DGAAAefHxXOnAEAh7sgKr9xKW5/n+EXD1wBAI06mKq/cbSwNo+eFQ4cAQCKvh3AjTuy2cCgLmBVnAEAhX6fwIG79FyTLq5gVZwBAK7+Q4Bt+8eUB6quYFWcAQCKvi1AGzvozgBgLmBVnAEAuD6iAL48P5/AAC5gVZwBAIV+sEAYfEeQB7AuYFWcAQCu/kOAbfvHlAfqrmBVnAEAhX6fwIG79FyS7q5gVZwBAIq+AAAiPEBAAKAuYFWcAQCu/kOAbfvHVAeqrmBVnAEAir4AADi/QIAAoC5gVZwBAIV+sEAqv0eQB/AuYFWcAQCu/kOAS3/GS0s27mBVnAEAir4tgCk/wAAI8e5gVZwBALg+ogCNP3+fwAAuYFWcAQCFfqAAin/bTrQDLmBVnAEArv5DgEt/xktK9u5gVZwBAIV+sEAqv0eQB7AuYFWcAQCKvh4Av////+RF7mBVnAEAir4tgCk/wAAIse5gVZwBAIq+DKo69cBAJEXfVc6cAQCFfouqBfXbTrQDHlVOHAEArv5o6lq1g4qFS95VThwBAIq+Pupt9b//x5GfFc6cAQC4PoyqCPV/38BAHdTN3AEAhX6+6nA1C8/2j54VDhwBAK7+aOpatYPKhQveVU4cAQCFfouqBfXbTrPDHlVOHAEAir4vqqc1AAAHXx6VTlwBAIq+Pupt9YBAB5GfFc6cAQCu/mjqWrWDyoVL3lVOHAEAir4w6ioxDWYAYB/WTtwBAIq+ICq/cRZRv5/gVo8cAQCu/kiqnjF51pcUn1XOnAEAhX6sqiCxdFyTLp6VTlwBAIq+CarwMYAAB58e1Y5cAQCFfpiqv3GLz/aPnlVOHAEAir4gKr9xKa5/n+BWjxwBALg+pioe8f/f///d1M3cAQCFfpiqv3GLj/aPnlVOHAEAmnpiAL48AGAAgC5gVZwBAJp6Zioe8cCgP7/d1M3cAQCNOp/AgbvL41LurmBVnAEAjTqsqiCxTCNS7p8VjlwBAIe7MOoqMQ0mAKAf1k7cAQCHux3AjTuNZgCgLmBVnAEAh7sAACI8f7/AoC5gVZwBAIe7AAA4v3+/wOAuYFWcAQCNOrBAGHx478dwLmBVnAEAjTqwQBh8eK/H8C5gVZwBAI06sEAqv3hvx/AuYFWcAQCaemIAjT9A4D9/7mBVnAEAmnpiAL48AKA//+5gVZwBAIe7DKo69f//5EXflg6cAQCNOqAAin/k8XQDLmBVnAEAjTqLqgX15LFzwx5VThwBAJp6TKoI9UDgAAAd1M3cAQCaemIAjT9AoAAALmBVnAEAh7svqqc1P//HHx7VjlwBAIe7CarwMb//x18fFc6cAQCNOpiqv3G0cDZPnhUOHAEAmnpmKh7xwOAAQB3UzdwBAJp6TKoI9UCgAEAd1M3cAQCKvh3AjTuzGcCgLmBVnAEAir4w6ioxMxnAoB/WTtwBAIV+rKogsXRcku6elU5cAQCFfp/Agbv0HJLurmBVnAEAuD6mKh7x/9/AgB3UzdwBALg+ogC+PD9f/3/uYFWcAQC4PqIAvjw/n///7mBVnAEAuD6iAI0/f1//v+5gVZwBAIV+sEAqv0fQB/AuYFWcAQCFfrBAGHxHkAfwLmBVnAEAhX6wQBh8R1AHcC5gVZwBAIV+sEAqv0dQB7AuYFWcAQCKvgAAOL9AgADgLmBVnAEAuD6Mqgj1f5/AQB3UzdwBAIV+i6oF9duOs8MeVU4cAQCFfqAAin/bjrPDLmBVnAEAhX6LqgX12w6zwx5VThwBAIq+HgC//8BAJIXuYFWcAQC4PqYqHvH/X8BAHdTN3AEAhX6Yqr9xjA/2T55VThwBAIV+vupwNQuP9o+eFQ4cAQCKvgmq8DGAQAcfHtWOXAEAir4vqqc1AEAHXx6VTlwBAIe7HcCNO7KZwGAuYFWcAQCKvh3AjTuNpgBgLmBVnAEAir4tQBs71zHAYC5gVZwBAIe7LUAbO+kOAGAuYFWcAQCKvi1AGzvXscBgLmBVnAEAir4AACI8f7/AoC5gVZwBAIe7AAAiPECAAKAuYFWcAQCKvgAAOL9//8DgLmBVnAEAir4tgCk////I8e5gVZwBAIq+LYApP/8/yTHuYFWcAQCHux4Av//AQCRF7mBVnAEAir4Mqjr1wAAkxd9VzpwBAIq+Pupt9YAAB5GfFc6cAQCHuz7qbfWAAAeRnxXOnAEAh7s+6m31gAAIEZ8VzpwBAIq+Pupt9b+/x5GfFc6cAQCKvi+qpzU//8cfHpVOXAEAh7svqqc1AEAHHx7VjlwBAIe7CarwMYBAB98fFc6cAQCKvgmq8DG//8ffHtWOXAEAh7sgKr9xFlG/n+EXD1wBAIq+ICq/cSnuf5/gVo8cAQCKvjDqKjEM5gCgH9ZO3AEAh7sw6ioxM1nAoB/WTtwBAIq+HcCNO41mAGAuYFWcAQCaemIAvjwAYAAALmBVnAEAmnpiAI0/QGAAAC5gVZwBAJp6TKoI9UBgAAAd1M3cAQCaemYqHvHAYAAAHdTN3AEAh7sAACI8QAAAYC5gVZwBAIq+AAAiPEAAAGAuYFWcAQCKvgAAOL9AAABgLmBVnAEAh7sAADi/QAAAYC5gVZwBAIe7HgC//8AAJIXuYFWcAQCKvh4Av//AACSF7mBVnAEAir4Mqjr1wAAkhd9VzpwBAIe7DKo69cAAJIXflg6cAQCHuy+qpzUAAAefHtWOXAEAir4vqqc1AAAHnx6VTlwBALg+ogC+PD/fwAAuYFWcAQC4PqYqHvH/38AAHdTN3AEAuD6Mqgj1f9/AAB3UzdwBALg+ogCNP3/fwAAuYFWcAQCyjB6QxpD/38AAGpCNJQUAzAw8EI8QtlboaVvRTaUFAMwMMZeWS7ZW6GlTC8llBQDyjBQXzgv/38AAE8xJpQUA/wu8EI8QiekoaVrQjSUFAP8LsZeWS4npKGlSi4klBQDYS56QxpDAYAAAGtCNJQUA2EuUF84LwGAAABOMCaUFAP8LgVE+ENg2iYkaEEzlBQD/C7aXxYwYNomJEsuJJQUAzAwBUT4Q6AlJiRpQTOUFAMwMNpfFjCgJSYkSy4llBQDMDDwQjxCAAA0s29FNpQUA8owekMaQwAANLNvRTaUFAMwMAVE+EMAADSzb0U2lBQD/C4FRPhDAAA0s29FNpQUA2EuekMaQwAANLNvRTaUFAP8LvBCPEIAADSzb0U2lBQDMDDaXxYwMzP/f0gsI5QUA8owUF84LzMz/39ILCOUFAMwMMZeWS4zM/9/SCwjlBQD/C7GXlkuMzP/f0gsI5QUA2EuUF84LzMz/39ILCOUFAP8LtpfFjAzM/9/SCwjlBQDmEt6QxpD/38AAGpCNJQUA/5K8EI8QtlboaVvRTaUFAP+SsZeWS7ZW6GlTC8llBQDmEtQXzgv/38AAE8xJpQUA8pJ8EI8QiekoaVuRDWUFAPKScZeWS4npKGlSi4klBQDL0l6QxpDAYAAAG5ENpQUAy9JUF84LwGAAABOMCaUFAPKSQVE+ENg2iYkZ0AylBQDyknaXxYwYNomJEsuJJQUA/5KBUT4Q6AlJiRoQDOUFAP+StpfFjCgJSYkSy4llBQD/krwQjxCAAA0s29FNpQUA5hLekMaQwAANLNvRTaUFAP+SgVE+EMAADSzb0U2lBQDykkFRPhDAAA0s29FNpQUAy9JekMaQwAANLNvRTaUFAPKSfBCPEIAADSzb0U2lBQD/kraXxYwMzP/f0gsI5QUA5hLUF84LzMz/39ILCOUFAP+SsZeWS4zM/9/SCwjlBQDyknGXlkuMzP/f0gsI5QUAy9JUF84LzMz/39ILCOUFAPKSdpfFjAzM/9/SCwjlBQDZmZ6QxpD/38AAGpCNJQUA8xl8EI8QtlboaVvRTaUFAPMZcZeWS7ZW6GlTC8llBQDZmZQXzgv/38AAE8xJpQUA5dk8EI8QiekoaVuRDWUFAOXZMZeWS4npKGlSi4klBQD/WN6QxpDAYAAAG1DNZQUA/1jUF84LwGAAABOMCaUFAOXZAVE+ENg2iYkZj8ylBQDl2TaXxYwYNomJEsuJJQUA8xlBUT4Q6AlJiRnQDKUFAPMZdpfFjCgJSYkSy4llBQDzGXwQjxCAAA0s29FNpQUA2ZmekMaQwAANLNvRTaUFAPMZQVE+EMAADSzb0U2lBQDl2QFRPhDAAA0s29FNpQUA/1jekMaQwAANLNvRTaUFAOXZPBCPEIAADSzb0U2lBQDzGXaXxYwMzP/f0gsI5QUA2ZmUF84LzMz/39ILCOUFAPMZcZeWS4zM/9/SCwjlBQDl2TGXlkuMzP/f0gsI5QUA/1jUF84LzMz/39ILCOUFAOXZNpfFjAzM/9/SCwjlBQDNIF6QxpD/38AAGtCNJQUA5qA8EI8QtlboaVvRTaUFAOagMZeWS7ZW6GlTC8llBQDNIFQXzgv/38AAE8xJpQUA2V/8EI8QiekoaVuRDWUFANlf8ZeWS4npKGlSi4klBQDy356QxpDAYAAAG1DNZQUA8t+UF84LwGAAABOMCaUFANlfwVE+ENg2iYkZj8ylBQDZX/aXxYwYNomJEsuJJQUA5qABUT4Q6AlJiRnPzKUFAOagNpfFjCgJSYkSy4llBQDmoDwQjxCAAA0s29FNpQUAzSBekMaQwAANLNvRTaUFAOagAVE+EMAADSzb0U2lBQDZX8FRPhDAAA0s29FNpQUA8t+ekMaQwAANLNvRTaUFANlf/BCPEIAADSzb0U2lBQDmoDaXxYwMzP/f0gsI5QUAzSBUF84LzMz/39ILCOUFAOagMZeWS4zM/9/SCwjlBQDZX/GXlkuMzP/f0gsI5QUA8t+UF84LzMz/39ILCOUFANlf9pfFjAzM/9/SCwjlBQDApx6QxpD/38AAGtCNJQUA2ib8EI8QtlboaVvRTaUFANom8ZeWS7ZW6GlTC8llBQDApxQXzgv/38AAE8xJpQUAzOa8EI8QiekoaVuRDWUFAMzmsZeWS4npKGlSi4klBQDmZl6QxpDAYAAAGxDNZQUA5mZUF84LwGAAABOMCaUFAMzmgVE+ENg2iYkZz8ylBQDM5raXxYwYNomJEsuJJQUA2ibBUT4Q6AlJiRnQDKUFANom9pfFjCgJSYkSy4llBQDaJvwQjxCAAA0s29FNpQUAwKcekMaQwAANLNvRTaUFANomwVE+EMAADSzb0U2lBQDM5oFRPhDAAA0s29FNpQUA5mZekMaQwAANLNvRTaUFAMzmvBCPEIAADSzb0U2lBQDaJvaXxYwMzP/f0gsI5QUAwKcUF84LzMz/39ILCOUFANom8ZeWS4zM/9/SCwjlBQDM5rGXlkuMzP/f0gsI5QUA5mZUF84LzMz/39ILCOUFAMzmtpfFjAzM/9/SCwjlBQD0LZ6QxpD/38AAGtCNJQUAzW28EI8QtlboaVvRTaUFAM1tsZeWS7ZW6GlTC8llBQD0LZQXzgv/38AAE8xJpQUAwG18EI8QiekoaVuRDWUFAMBtcZeWS4npKGlSi4klBQDZ7R6QxpDAYAAAG1DNZQUA2e0UF84LwGAAABOMCaUFAMBtQVE+ENg2iYkaEAylBQDAbXaXxYwYNomJEsuJJQUAzW2BUT4Q6AlJiRoQDOUFAM1ttpfFjCgJSYkSy4llBQDNbbwQjxCAAA0s29FNpQUA9C2ekMaQwAANLNvRTaUFAM1tgVE+EMAADSzb0U2lBQDAbUFRPhDAAA0s29FNpQUA2e0ekMaQwAANLNvRTaUFAMBtfBCPEIAADSzb0U2lBQDNbbaXxYwMzP/f0gsI5QUA9C2UF84LzMz/39ILCOUFAM1tsZeWS4zM/9/SCwjlBQDAbXGXlkuMzP/f0gsI5QUA2e0UF84LzMz/39ILCOUFAMBtdpfFjAzM/9/SCwjlBQDntF6QxpD/38AAGhAMpQUAwPR8EI8QtlboaVsQzSUFAMD0cZeWS7ZW6GlSy4klBQDntFQXzgv/38AAE0wJZQUA8/P8EI8QiekoaVuRDWUFAPPz8ZeWS4npKGlSi4klBQDNc96QxpDAYAAAG1DNZQUAzXPUF84LwGAAABOMCaUFAPPzwVE+ENg2iYkaEAzlBQDz8/aXxYwYNomJEsuJJQUAwPRBUT4Q6AlJiRpQTOUFAMD0dpfFjCgJSYkSy4klBQDA9HwQjxCAAA0s25ENZQUA57RekMaQwAANLNuRDWUFAMD0QVE+EMAADSzbkQ2lBQDz88FRPhDAAA0s25ENpQUAzXPekMaQwAANLNuRDaUFAPPz/BCPEIAADSzbkQ2lBQDA9HaXxYwMzP/f0gsI5QUA57RUF84LzMz/39ILCOUFAMD0cZeWS4zM/9/SCwjlBQDz8/GXlkuMzP/f0gsI5QUAzXPUF84LzMz/39ILCOUFAPPz9pfFjAzM/9/SCwjlBQDmRfgbpvvhtad0ydfYFApAPgWC3HE7xjBvA0nX2BQKQD6Fgdz6NDungUiJ19gUCkAlBffcDrRur8yxjB1dlApAKwYoXLi78Dvdzo9lJVQKQCyGJd0rNB93ntoM3x9UCkAABsNctfvpCldJjuPkFApAAUb/nPD0LNBvEQ4iYpQKQCgG+Nvru/BPBTsJ19gUCkAnxvWcRXRHWej6SdfYFApAO0ZTG6Q73oQ5r0nX2BQKQDmGUZwUdHUGTqjJ19gUCkA+hY3Z/mjapgSHTN9flApAJQXFmV1pIHFl8U9lJVQKQCzGMFon6Ph13FoM31+UCkABRspaMGjtEfzQjmLjFApAJ4bCGY+pBBebuMnYGBQKQDmGX5kmKRzFlWnJ19gUCkA+xa0ZO6If5sqHjWCg1ApAJIXiGIoiQbC18M7j5BQKQC1GENmxIi23utnNYKDUCkABxunZdSI50PwQTuQkVApAJ4bfGMPibBhYeQnX2BQKQDkGexhOIkLGEWhJ19gUCkA+xa+YrJyU5pAGjaDhFApAJEXj2C2cgDA0b88k5RQKQC2GE5kr3Ig5t9lNoKDUCkACBuwY7ByskI1PTqNjlApAJ4bgmG0ctRgo+AnX2BQKQDiGfFfuHLlGI+YJ19gUCkA/xZzZNNgup6gFzN9flApAIgXWGIqYNS2Zrk9lJVQKQDDGOtlSWFx611TM3x9UCkAERtHZRZh4T6uMjuPkFApAJobLWNtYKNgRtcoYWJQKQDVGbVh9189K4iSJ19gUCkACBdDbEhQl6RDFCdgYFApAHYXk2q/TgCpV7cxd3hQKQDeGF9tSlEB8CQ/NH9/UCkAIxvLbMNQfz2KJTqMjVApAJEbG2s6T3Jlt9ApZGRQKQC6Gf9pOE4/QE2OJ19gUCkADBengH09q6gyEDuPkFApAG4XbX+COwScFLo0f4BQKQDqGG+Bwj4E8pQtO4+QUCkAKxv+gAs+ED5mGjeGh1ApAI0bxH8PPDBt4dApY2RQKQCuGft+yjoEUgmNJ19gUCkADhfTmQgwdqkuDDiHiFApAGoX/JjULaGTY70ucHFQKQDwGFuabTFR8qYhOo6PUCkALxsLmpwwnj/0EjR+f1ApAIsbNJlnLsZyGtMoYmNQKQCoGayYAy0xXiuNJ19gUCkADhf6uv4jfaupCydgYVApAGoXNLrCIUGRrL8nX2BQKQDxGHa7ZyWn8r4eKmhoUCkALxstu5Qk4D52ETWBgVApAIsbaLpXIqh0udUoYWJQKQCoGeu57yBNYYqNJ19gUCkADhfx4hsTE60BDidfYFApAGoXEOLrEBmUNb8oYGFQKQDxGH7jfRQ8878jNYGCUCkALxsr460TqT2WFDiIiVApAIobSuJ9EcJyTNUpY2RQKQCoGbzhGxBYXB+NJ19gUCkAEBdW9R0JzbMMGCdfYFApAGgXJvQZB9ack8EnX2BQKQD1GBT2Xwon9bU0J2BgUCkAMRui9Z0JwDn+HylkZVApAIkbcvSZB8JtINgnYGBQKQCkGbTzVwZ6SW+MJ19gUCkAGBe3+GkE4K9sRydfYFApAFsX6fb/AhiD97cnX2BQKQAKGcn5QQVk8xF1J19gUCkAPhsO+a4ETkMETSdfYFApAIEbQPdDA193R0InX2BQKQCPGS72awJXZOiIJ19gUCkA/+Tgbpvvhtad0ydfYFApAF/kC3HE7xjBvA0nX2BQKQBg5Adz6NDungUiN4WGUCkA+uTfcDrRur8yxidfYFApABLmoXLi78Dvdzo9lJVQKQAZ5pd0rNB93ntoOYuMUCkAZugNctfvpCldJjuPkFApAGvo/nPD0LNBvEQoYWJQKQAH6eNvru/BPBTsJ19gUCkABenWcRXRHWej6SdgYFApAFPnTG6Q73oQ5r0nX2BQKQBN50ZwUdHUGTqjNYGCUCkAYeQ3Z/mjapgSHTeFhlApAPrkFmV1pIHFl8UnX2BQKQAZ5sFon6Ph13FoN4eIUCkAa+gpaMGjtEfzQjF4eVApAAXpCGY+pBBebuM5iotQKQBM535kmKRzFlWnN4WGUCkAYeS0ZO6If5sqHjeFhlApAPjkiGIoiQbC18MnX2BQKQAb5kNmxIi23utnN4eIUCkAbeinZdSI50PwQTN9flApAATpfGMPibBhYeQ5i4xQKQBK5+xhOIkLGEWhNICBUCkAYeS+YrJyU5pAGjeFhlApAPfkj2C2cgDA0b8nX2BQKQAd5k5kr3Ig5t9lN4eIUCkAbuiwY7ByskI1PTWCg1ApAATpgmG0ctRgo+A5jI1QKQBJ5/FfuHLlGI+YMnl6UCkAZeRzZNNgup6gFzaFhVApAO7kWGIqYNS2ZrkoYGFQKQAq5utlSWFx611TN4eIUCkAd+hHZRZh4T6uMjN9flApAADpLWNtYKNgRtc4iotQKQA857Vh9189K4iSJ19gUCkAbuRDbEhQl6RDFDWBglApANzkk2q/TgCpV7cnX2BQKQBF5l9tSlEB8CQ/OYqLUCkAiejLbMNQfz2KJS1tblApAPfoG2s6T3Jlt9AsamtQKQAh5/9pOE4/QE2OJ19gUCkAcuSngH09q6gyEDaEhVApANTkbX+COwScFLopZGVQKQBR5m+Bwj4E8pQtO5CQUCkAkej+gAs+ED5mGjuQkVApAPPoxH8PPDBt4dA0f4BQKQAV5/t+yjoEUgmNJ19gUCkAdOTTmQgwdqkuDDR+f1ApANDk/JjULaGTY70pY2RQKQBX5luabTFR8qYhOImKUCkAlegLmpwwnj/0EjmLjFApAPHoNJlnLsZyGtMxd3hQKQAP56yYAy0xXiuNJ19gUCkAdOT6uv4jfaupCzaDg1ApANDkNLrCIUGRrL8nX2BQKQBX5na7ZyWn8r4eKGJiUCkAlegtu5Qk4D52ESlkZFApAPHoaLpXIqh0udUnX2BQKQAO5+u57yBNYYqNJ19gUCkAdeTx4hsTE60BDjiIiVApANDkEOLrEBmUNb8oYmJQKQBX5n7jfRQ8878jOYuMUCkAlegr460TqT2WFChgYVApAPHoSuJ9EcJyTNUnX2BQKQAO57zhGxBYXB+NLm9wUCkAduRW9R0JzbMMGCplZlApAM7kJvQZB9ack8EnX2BQKQBb5hT2Xwon9bU0KGFiUCkAl+ii9Z0JwDn+HydfYFApAO/ocvSZB8JtINgnX2BQKQAK57TzVwZ6SW+MJ19gUCkAfuS3+GkE4K9sRyhhYVApAMHk6fb/AhiD97cnX2BQKQBw5sn5QQVk8xB1J19gUCkApOgO+a4ETkMETSdfYFApAOfoQPdDA193R0InX2BQKQD15i72awJXZOiIJ19gUCkAWjTgbrPvftb91SdfYFApALozDHG77wjCQRAnX2BQKQC8M3xxK9A5noAiNH+AUCkAVjRXb5TQ/sAvxydfYFApAG41o3LC77Xvdj09lJVQKQB0NQlz38+R2wBpO5CRUCkAwjcOcr/vjCm8KDuPkFApAMY3cXL8zzJDmUU6jY5QKQBiOOJvt++DPXDuJ19gUCkAYDhMcGXQGmaI6SdfYFApAK42S26w71gQ7MAnX2BQKQCoNr9usdATGfKlJ19gUCkAvDM7ZJKiQ5jLHTB0dVApAFU0HmIjoy7G1cYnX2BQKQB0NcJlKqKJ1eVoPJGSUCkAxzcsZVKiq0jkQzuRklApAGA4D2PiosRdE+QoYWFQKQCnNohhS6MfFsepJ19gUCkAvDN8YPSGA5vUHjF4eVApAFQ0U15IhzPDI8UnX2BQKQB2NQpit4aJ231oPZSVUCkAyDdvYc+GPUUTQz2UlVApAGA4R18jh/FgzOQnX2BQKQCmNrldX4d1F22kJ19gUCkAvTOUXUhw8JngGjB2d1ApAFM0Z1tkcEvB/sAnX2BQKQB3NSVfNHAZ47tmO5CRUCkAyTeIXjxw3ENpPjuRklApAF84WlxYcP5fAeEoYmNQKQClNslabHD2F4+bJ19gUCkAwTOzXiVeRp64Fy9zdFApAEk0lVyLXaa30rknX2BQKQCGNS1gkV5K6/dUO5CQUCkA0zeIX2JerT8hMzqOj1ApAFs4al3HXfVfLdcnYGBQKQCWNvBbXF2CKYmSJ19gUCkAyzNRZolN5KRvFC9zdFApADQ0oWT/S/uol7cnX2BQKQCkNWpniU5t8Iw/O4+QUCkA5zfTZv9NHT5NJTmLjFApAFE4I2V2TP9kANAoYmNQKQB4NglkdkvcP9mNJ19gUCkA0DPmeto6PqknEDR+flApACw0snnZOF2bnbooYWFQKQCxNah7Hjyj8hgtOoyNUCkA8Dc3e2A70D6wGTSAgFApAEw4A3pgOTRtJdAnYGFQKQBqNkB5HDiDUmuMJ19gUCkA0jOolKwtBarkCydfYFApACg02pNyK6+SNb4nYGFQKQC4NSiVDi/78psgMHV2UCkA9DfblDcugEACEjR+flApAEo4DZT+KxpzjdInYGBQKQBkNo2Tmyo+X4WMJ19gUCkA0jPBthIi8qs7CzR/gFApACg0BrbRHzeQlcAnX2BQKQC4NTW3eSNL83gdNoOEUCkA9Dfutp8i0D9oEDF4eFApAEo4NLZeIA11MdUoYWFQKQBkNsC19x6SYuGMJ19gUCkA0jPx38IR36zrDDR+flApACg0Id+JD22S+b8nX2BQKQC4NXPgJBOn80YhPJGSUCkA9Dck4E0S+j62EjiHiFApAEo4VN8UEIRzm9QqZmZQKQBkNtPesg7HXpGMJ19gUCkA0jO683QIrLAlEilkZVApACc0u/JSBsGXLsAnX2BQKQC5NVn0xwmu9A0rKWRlUCkA9Tf48/cINDwhGSpmZlApAEk4+PLVBi9wVtUnX2BQKQBjNlnyggWbVB6MJ19gUCkA1DOC+JIE77fFQiljZFApACQ0J/etAlCP6UwnX2BQKQC/NVf5vAXn9SVdJ19gUCkA+DfQ+AAFezgpRihhYVApAEc4dfcaA7do+UYnX2BQKQBdNqD28QGlf+hzJ19gUCkAPcjgbrPvftb91SdfYFApAJ3HDHG77wjCQRAnX2BQKQCfx3xxK9A5noAiN4WGUCkAOchXb5TQ/sAvxydfYFApAFHJo3LC77Xvdj08k5RQKQBXyQlz38+R2wBpPJOUUCkApcsOcr/vjCm8KDuPkFApAKnLcXL8zzJDmUU4iYpQKQBFzOJvt++DPXDuJ19gUCkAQ8xMcGXQGmaI6SdfYFApAJHKS26w71gQ7MAnX2BQKQCLyr9usdATGfKlJ19gUCkAn8c7ZJKiQ5jLHTeFhlApADjIHmIjoy7G1cYpY2RQKQBYycJlKqKJ1eVoPJKTUCkAqsssZVKiq0jkQzeHiFApAEPMD2PiosRdE+QoY2NQKQCLyohhS6MfFsepJ19gUCkAn8d8YPSGA5vUHjeFhlApADfIU15IhzPDI8UoYWFQKQBZyQpit4aJ231oPJKTUCkAq8tvYc+GPUUTQziJiVApAEPMR18jh/FgzOQpY2RQKQCJyrldX4d1F22kJ19gUCkAoMeUXUhw8JngGjeFhlApADbIZ1tkcEvB/sAnX2BQKQBaySVfNHAZ47tmPJKTUCkArMuIXjxw3ENpPjaDhFApAELMWlxYcP5fAeEnYGBQKQCIyslabHD2F4+bJ19gUCkApMezXiVeRp64FzaEhVApACzIlVyLXaa30rknX2BQKQBpyS1gkV5K6/dUO5CRUCkAtsuIX2JerT8hMzWBglApAD7Mal3HXfVfLdcnX2BQKQB5yvBbXF2CKYmSJ19gUCkArsdRZolN5KRvFDR/gFApABjIoWT/S/uol7cqaGhQKQCHyWpniU5t8Iw/Oo+QUCkAy8vTZv9NHT5NJTR/f1ApADTMI2V2TP9kANApY2RQKQBbyglkdkvcP9mNJ19gUCkAs8fmeto6PaknEDJ5elApAA/IsnnZOF2bnbopZWZQKQCVyah7Hjyj8hgtOYyNUCkA08s3e2A70D6wGTaDhFApAC/MA3pgOTRtJdAoYmJQKQBOykB5HDiDUmuMJ19gUCkAtceolKwtBarkCzJ5elApAAvI2pNyK6+SNb4nX2BQKQCbySiVDi/78psgMnp7UCkA18vblDcugEACEidgYVApAC3MDZT+KxpzjdIoYmJQKQBHyo2Tmyo+X4WMJ19gUCkAtcfBthIi8qs7CzB1dVApAAvIBrbRHzeQlcApZGVQKQCbyTW3eSNL83gdNH5/UCkA18vutp8i0D9oEDSAgVApAC3MNLZeIA11MdUoYmJQKQBHysC19x6SYuGMJ19gUCkAtcfx38IR36zrDDWCg1ApAAvIId+JD22S+b8oYWFQKQCbyXPgJBOn80YhPJKTUCkA18sk4E0S+j62EjiHiFApAC3MVN8UEIRzm9QnYGFQKQBHytPesg7HXpGMJ19gUCkAtse683QIrLAlEipmZlApAArIu/JSBsGXLsAnX2BQKQCcyVn0xwmu9A0rKWRlUCkA2Mv48/cINDwhGSplZlApAC3M+PLVBi9wVtUnX2BQKQBGylnyggWbVB6MJ19gUCkAuMeC+JIE77fFQilkZVApAAfIJ/etAlCP6UwnX2BQKQCiyVf5vAXn9SVdJ19gUCkA28vQ+AAFezgpRihhYVApACvMdfcaA7do+UYnX2BQKQBAyqD28QGlf+hzJ19gUCkAMRf2dIrb/38AAJ1uSXAEArUVQXDG25FM2c53UzdwBAK1FapoIyyRTNnOd1M3cAQCMRdfbecr/38AAKp2T3AEArsRC23u2+wm3qqBWjxwBAK7EXRlTCzsJt6qd1M3cAQChgxYbPfbhvB2lIBZO3AEAoYMwWRVLIbwdpR8VzpwBAK9B2Ju3dv8xR69d1M3cAQCvQfLZjss/MUevXdTN3AEAuUEgnKp2xCeRuN3UzdwBALlBOtqBywQnkbjuYFWcAQC5QRqd2vbu5wPHrmBVnAEAuUE02/IK7ucDx65gVZwBAK9B4t7NtvjwvtFe1Y5cAQCvQfzc5Qr48L7RX5YO3AEAoYMlX0c24vrhXCDWz1wBAKGDP11eiuL64VwhV0+cAQCuxHifCXb3SoTWYBaPHAEArsRSnWDK90qE1mDXD1wBAK1Fat5TtvYTm4zd1M3cAQCtRUUcqwr2E5uM3dTN3AEArUVQXDG2wAAqgV3UzdwBAIxF/Z0itsAAKoFi2FBcAQCtRWreU7bAACqBXhUOHAEArsR4nwl2wAAqgV6VTlwBAKGDJV9HNsAAKoFelU5cAQCvQeLezbbAACqBXhUOHAEAuUEandr2wAAqgWZa0dwBALlBIJyqdsAAKoFd1M3cAQCvQdibt3bAACqBXpVOXAEAoYMWGz32wAAqgV7VjlwBAK7EQtt7tsAAKoFd1M3cAQCtRUUcqwrVXoBgHpVOXAEAjEXX23nK1V6AYCgcEpwBAK1FapoIyxVegGAeFQ4cAQCuxF0ZUwsVXoBgHtWOXAEAoYMwWRVLFV6AYB9VzpwBAK9B8tmOyxVegGAfFc5cAQC5QTragcsVXoBgJlrR3AEAuUE02/IK1V6AYCZa0dwBAK9B/NzlCtVegGAflg6cAQChgz9dXorVXoBgIBZO3AEArsRSnWDK1V6AYB/WTtwBAJ6+/Z0itv/fwAAs31TcAQC//lBcMbbkUzZzndTN3AEAv/5qmgjLJFM2c53UzdwBAJ6+19t5yv/fwAAuYFWcAQCBfYLbe7b7CbeqoRcPXAEAgX2dGVMLOwm3qqCWzxwBALQ8Fhs99uG8HaUf1k7cAQC0PDBZFUshvB2lHdTN3AEAgfsYm7d2/zFHr13UzdwBAIH7MtmOyz8xR69d1M3cAQCL+mCcqnbEJ5G43dTN3AEAi/p62oHLBCeRuOhcEtwBAIv6Wp3a9u7nA8eqXZPcAQCL+nTb8gru5wPHqh1TnAEAgfsi3s22+PC+0V7VjlwBAIH7PNzlCvjwvtFflg7cAQC0PCVfRzbi+uFcINbPXAEAtDw/XV6K4vrhXCFXT5wBAIF9uJ8JdvdKhNZgFo8cAQCBfZKdYMr3SoTWYNcPXAEAv/5q3lO29hObjN3UzdwBAL/+RRyrCvYTm4zd1M3cAQC//lBcMbbAACqBXdTN3AEAnr79nSK2wAAqgWZa0dwBAL/+at5TtsAAKoFd1M3cAQCBfbifCXbAACqBXpWOXAEAtDwlX0c2wAAqgV6VTlwBAIH7It7NtsAAKoFeFQ4cAQCL+lqd2vbAACqBYxiQXAEAi/pgnKp2wAAqgV4VDhwBAIH7GJu3dsAAKoFd1M3cAQC0PBYbPfbAACqBXpVOXAEAgX2C23u2wAAqgV9VzpwBAL/+RRyrCtVegGAelU5cAQCevtfbecrVXoBgKBwSnAEAv/5qmgjLFV6AYB5VDhwBAIF9nRlTCxVegGAfFc6cAQC0PDBZFUsVXoBgHtWOXAEAgfsy2Y7LFV6AYB6VjlwBAIv6etqByxVegGAmWtHcAQCL+nTb8grVXoBgJlrR3AEAgfs83OUK1V6AYB+WDpwBALQ8P11eitVegGAgFk7cAQCBfZKdYMrVXoBgH9ZO3AEAigO92sn3/9//396VTlwBAIoDndwcuAlUf9/flg6cAQC1/F3cHLgJVH/f35YOnAEAtfx92sn3/9//397VjlwBAIoDsJz+ePaLv9/fVg6cAQC1/HCc/nj2i7/f31XOnAEAigO9nTL6AAA/3+qd09wBALX8fZ0y+gAAP9/qndPcAQCKA7Cc53tAAAlUbeAVXAEAtfxwnOd7QAAJVG3gFVwBAIoDndwJPEAANouuYFWcAQC1/F3cCTxAADaLrmBVnAEAigO92tv8gAAAAC5gVZwBALX8fdrb/IAAAAAuYFWcAQCKA53ZyTxAAAm0bmBVnAEAtfxd2ck8QAAJtG5gVZwBAIoDixkne0AANuus31TcAQC1/EsZJ3tAADbrrN9U3AEAigO+GLL6AAAAYCJYEBwBALX8fhiy+gAAAGAiWBAcAQCKA4sZPnj2i4BgIhfP3AEAtfxLGT549ouAYCIXz9wBAIoDndncuAlUQGAhl4+cAQC1/F3Z3LgJVEBgIZdPnAEAigOd3By4AGAAAB8VjlwBAIoDvdrJ98BgAAAfVc6cAQCKA53Z3LgAYAAAH5YOnAEAigOLGT54wGAAAB8VzpwBAIoDvhiy+gBgAAAoHBKcAQCKA4sZJ3tAYAAAK56UXAEAigOd2ck8QGAAAC0flRwBAIoDvdrb/IBgAAAuYFWcAQCKA53cCTxAYAAALmBVnAEAigOwnOd7QGAAAC0flNwBAIoDvZ0y+gBgAAArnlRcAQCKA7Cc/njAYAAAHdTN3AEAtfxd2dy4P9/AAB8VjlwBALX8fdrJ9//fwAAe1Y5cAQC1/F3cHLg/38AAHpVOXAEAtfxwnP54/9/AAB3UzdwBALX8fZ0y+j/fwAAqHVOcAQC1/HCc53t/38AAK96UXAEAtfxd3Ak8f9/AACwe1JwBALX8fdrb/L/fwAAtX5UcAQC1/F3ZyTx/38AAK96UXAEAtfxLGSd7f9/AACodk5wBALX8fhiy+j/fwAAmWtHcAQC1/EsZPnj/38AAHxWOXAEAigOdPU5AP9//3+5gVZwBAIoDvP5gwElUf9/uYFWcAQC1/Hz+YMBJVH/f7mBVnAEAtfxdPU5AP9//3+5gVZwBAIoDj79CwXaLv9/d1M3cAQC1/E+/QsF2i7/f3dTN3AEAigOc/7dCQAA/393UzdwBALX8XP+3QkAAP9/d1M3cAQCKA4+/a8OAAAlUXdTN3AEAtfxPv2vDgAAJVF3UzdwBAIoDvP5NhIAANoueFQ4cAQC1/Hz+TYSAADaLnhUOHAEAigOdPWBEwAAAAB5VThwBALX8XT1gRMAAAAAeVU4cAQCKA708DYSAAAm0YJbPHAEAtfx9PA2EgAAJtGCWzxwBAIoDqntrw4AANuuh14/cAQC1/Gp7a8OAADbroZePnAEAigOdezdCQAAAYB/WTtwBALX8XXs3QkAAAGAf1k7cAQCKA6p7QsF2i4BgK55UXAEAtfxqe0LBdouAYCueVFwBAIoDvTwgwElUQGAuYFWcAQC1/H08IMBJVEBgLmBVnAEAigO8/mDAQGAAACndU5wBAIoDnT1OQABgAAArnlRcAQCKA708IMBAYAAAK55UXAEAigOqe0LBQGAAACabEhwBAIoDnXs3QkBgAAAflg6cAQCKA6p7a8OAYAAAH9ZO3AEAigO9PA2EgGAAAB+WDpwBAIoDnT1gRMBgAAAfFc6cAQCKA7z+TYSAYAAAHtWOXAEAigOPv2vDgGAAAB6VTlwBAIoDnP+3QkBgAAAeVU4cAQCKA4+/QsFAYAAAHpVOXAEAtfx9PCDAf9/AACueVFwBALX8XT1OQD/fwAArnlRcAQC1/Hz+YMB/38AAKd1TnAEAtfxPv0LBf9/AAB4VDhwBALX8XP+3Qn/fwAAd1M3cAQC1/E+/a8O/38AAHlVOHAEAtfx8/k2Ev9/AAB7VjlwBALX8XT1gRP/fwAAfVc6cAQC1/H08DYS/38AAH5YOnAEAtfxqe2vDv9/AAB9VzpwBALX8XXs3Qn/fwAAe1Y5cAQC1/Gp7QsF/38AAKFwS3AEAigO8FtjJ/9//393UzdwBAIoDnBgrSglUf9/e1Y5cAQC1/FwYK0oJVH/f3tWOXAEAtfx8FtjJ/9//393UzdwBAIoDrtjNSzaLv9/flg6cAQC1/G7YzUs2i7/f35YOnAEAigO8GQHMQAA/393UzdwBALX8fBkBzEAAP9/d1M3cAQCKA67Y9g1AAAlUXdTN3AEAtfxu2PYNQAAJVF3UzdwBAIoDnBgYDkAANouoXFLcAQC1/FwYGA5AADaLqBwSnAEAigO8FuqOgAAAACueVFwBALX8fBbqjoAAAAAsXxScAQCKA5xV2A5AAAm0ap3T3AEAtfxcVdgOQAAJtGqd09wBAIoDiZU2DUAANuuf1k7cAQC1/EmVNg1AADbrn9ZO3AEAigO8VIHMQAAAYCCWzxwBALX8fFSBzEAAAGAgls8cAQCKA4mVDUs2i4BgIFaPHAEAtfxJlQ1LNouAYCBWjxwBAIoDnFXrSglUQGAd1M3cAQC1/FxV60oJVEBgHdTN3AEAigOcGCtKAGAAAB+WDtwBAIoDvBbYycBgAAAfVc6cAQCKA5xV60oAYAAAH1YOnAEAigOJlQ1LAGAAAB+WDtwBAIoDvFSBzEBgAAAflg7cAQCKA4mVNg1AYAAAHxXOnAEAigOcVdgOQGAAACbbEhwBAIoDvBbqjoBgAAAonFLcAQCKA5wYGA5AYAAAKFwS3AEAigOu2PYNQGAAAB3UzdwBAIoDvBkBzEBgAAAd1M3cAQCKA67YzUsAYAAAH1YOnAEAtfxcVetKP9/AAB6VTlwBALX8fBbYyf/fwAAelU4cAQC1/FwYK0o/38AAHtWOXAEAtfxu2M1LP9/AAB7VjlwBALX8fBkBzH/fwAAd1M3cAQC1/G7Y9g1/38AAHdTN3AEAtfxcGBgOf9/AAChcUtwBALX8fBbqjr/fwAAp3VOcAQC1/FxV2A5/38AAJhrR3AEAtfxJlTYNf9/AAB9VzpwBALX8fFSBzH/fwAAfVc6cAQC1/EmVDUs/38AAHtWOXAEAtUuCpaGOAGAAgA3hYZQKQA2MOOX4zEBioYrMHV2UCkA3zGVkbAvSZQvxipnaFApADYw2I+LNoahedQxeHlQKQA2MOOX4zECiogrMHV2UCkAIjR0mUIsT5D1RidfYFApAA01LpM3K+SKubcnX2BQKQDfMZWRsC9JlC7GKmdoUCkANjDYj4s2h6F41DF4eVApAN8xlZGwL0qULsYqZ2hQKQANNTeNqy5jqJSxJ19gUCkAIjSYit00p7YKuSxqa1ApAN8xlZGwL0mULcYqZ2hQKQANNS6TNyvmiri3J19gUCkAezZ7j4Urgp3lqydfYFApAA01N42rLmKolLEnX2BQKQDtQN6aLidrnf9/J19gUCkA7UBPlIUm9YsDgD2UlVApANQ5tZMQKNqJnqE8kpNQKQAAOoCagCgSlghgKGNjUCkA7UBPlIUm94sBgD2UlVApAO1AAo6ZKOasAoA8kpNQKQAwOpaOvymUo5aaO5CRUCkA1Dm1kxAo3ImdoTySk1ApAAA6gJqAKBKWB2AoY2NQKQDUObWTECjaiZ+hPJKTUCkADTUukzcr5Iq4tydfYFApACI0dJlCLFCQ90YnX2BQKQDUObWTECjciZ6hPJKTUCkAMDqWjr8plKOXmjuQkVApAHs2e4+FK4Kd5KsnX2BQKQANNS6TNyvlire3J19gUCkA7UDahVkzlOICgCpnaFApAAA6Foe+M/bJ+J8nX2BQKQDUOXeKai14tgicJ19gUCkA7UDviBstmcYCgCdfYFApAAA6Foe+M/bJ+p8nX2BQKQAiNJiK3TSotgm5LGprUCkADTU3jasuY6iTsSdfYFApANQ5d4pqLXe2CZwnX2BQKQDUOXeKai13tgicJ19gUCkAMDqWjr8plaOWmjuQkVApAO1AAo6ZKOisAoA8kpNQKQDUOXeKai12tgmcJ19gUCkAezZ7j4Urg53kqydfYFApABK/2oVZM2wdAYApY2RQKQASv++IGy1nOQKAJ19gUCkAK8Z3imotiEkInCdfYFApAP/FFoe+Mwo2+J8oYWJQKQASv++IGy1nOQGAJ19gUCkAEr8CjpkoGFMCgDySk1ApAM/Flo6/KWtclpo6jo9QKQArxneKai2JSQicJ19gUCkA/8UWh74zCjb5nyhhYlApACvGd4pqLYlJCZwnX2BQKQDyyjeNqy6dV5SxJ19gUCkA3cuYit00WEkJuStoaVApACvGd4pqLYpJCZwnX2BQKQDPxZaOvylsXJeaOo6PUCkAhMl7j4UrfWLkqydfYFApAPLKN42rLp1Xk7EnX2BQKQASv96aLieVYv5/KWNkUCkA/8WAmoAo7mkHYCdfYFApACvGtZMQKCV2naE6jY5QKQASv0+UhSYLdAKAPJOUUCkA/8WAmoAo7WkGYCdfYFApAN3LdJlCLLFv9kYoYmJQKQDyyi6TNyscdbi3J19gUCkAK8a1kxAoJXafoTqNjlApABK/T5SFJgp0AoA8k5RQKQArxrWTECgkdp2hOo2OUCkAz8WWjr8pbFyWmjqOj1ApABK/Ao6ZKBpTAoA8kpNQKQArxrWTECgkdp+hOo2OUCkA8soukzcrG3W3tydfYFApAITJe4+FK35i5KsnX2BQKQDPxZaOvyltXJeaOo6PUCkAKtEKloY4/n/+/zWBglApAMnP2I+LNnpeeNQxdndQKQAgzpWRsC+3ay/GKGJiUCkAyc/jl+Mx/3WGKy9yc1ApAMnP2I+LNnheeNQxdndQKQDdy5iK3TRZSQq5K2hpUCkA8so3jasunVeVsSdfYFApACDOlZGwL7ZrLsYoYmJQKQDJz+OX4zH/dYcrL3JzUCkAIM6VkbAvt2suxihiYlApAPLKLpM3Kxx1ubcnX2BQKQDdy3SZQiyxb/VGKGJiUCkAIM6VkbAvtmstxihiYlApAPLKN42rLp5XlLEnX2BQKQCEyXuPhSt+YuWrJ19gUCkA8soukzcrGnW4tydfYFApANUu68jKSAOAAgA7kJFQKQA2MB3PxUqIq4chO5GRUCkA3zEp0QVEiaXROTuPkFApADYwxMonQgOKhys4iYpQKQA2MB3PxUqJq4chO5GRUCkAIjRd1HNM9sanNjyTlFApAA01V9W7RWW9R0g8k5RQKQDfMSnRBUSLpdI5O4+QUCkANjDEyidCA4qIKziJilApAN8xKdEFRIql0jk7j5BQKQANNR3SVj8LpmxOO4+QUCkAIjRVzIc8UZD2RjeGh1ApAN8xKdEFRIul0zk7j5BQKQANNVfVu0VlvUhIPJOUUCkAezYN1cRBm7YbVDySk1ApAA01HdJWPwymbE47j5BQKQDtQBvZ900AAJViPZSVUCkA7UC42e9GCvT9fzyTlFApANQ5R9hLRorUYl48k5RQKQAAOt/Xkk0J4PZJPZSVUCkA7UC42e9GCvT/fzyTlFApAO1Ax9cwQBnT/n88kZJQKQAwOrbWzkDYwWplO5GSUCkA1DlH2EtGidRjXjyTlFApAAA639eSTQjg9kk9lJVQKQDUOUfYS0aJ1GFePJOUUCkADTVX1btFZr1ISDyTlFApACI0XdRzTPjGqDY8k5RQKQDUOUfYS0aI1GJePJOUUCkAMDq21s5A18FpZTuRklApAHs2DdXEQZy2HFQ8kpNQKQANNVfVu0VmvUlIPJOUUCkA7UDAzXM3bJ3+fzeFhlApAAA6Yc3FOBSWCGA2hIVQKQDUOUnTZDyCrfhjOYyNUCkA7UCT08A6Z7n+fzmMjVApAAA6Yc3FOBOWBmA2hIVQKQAiNFXMhzxRkPdGN4aHUCkADTUd0lY/C6ZtTjuPkFApANQ5SdNkPIGt92M5jI1QKQDtQJPTwDpouf5/OYyNUCkA1DlJ02Q8g634YzmMjVApADA6ttbOQNfBamU7kZJQKQDtQMfXMEAY0/5/PJGSUCkA1DlJ02Q8gq33YzmMjVApAA01HdJWPwymbU47j5BQKQB7Ng3VxEGbthxUPJKTUCkAKtHryMpI/n8CADmMjVApAMnPxMonQv11iCs5iotQKQAgzinRBUR2WtE5PJKSUCkAyc8dz8VKeVSGITyTlFApAMnPxMonQv51iCs5iotQKQDdy1XMhzyvb/ZGOImKUCkA8sod0lY/9VlrTjqOj1ApACDOKdEFRHZa0jk8kpJQKQDJzx3PxUp4VIchPJOUUCkAIM4p0QVEdVrSOTySklApAPLKV9W7RZtCR0g8kpNQKQDdy13Uc0wKOac2PZSVUCkAIM4p0QVEdVrTOTySklApAPLKHdJWP/RZbE46jo9QKQCEyQ3VxEFlSRtUO5CRUCkA8spX1btFm0JISDySk1ApABK/wM1zN5Ni/382hIVQKQASv5PTwDqZRv5/OYuMUCkAK8ZJ02Q8f1L4YzmMjFApAP/FYc3FOOxpCGA3hodQKQASv5PTwDqYRv9/OYuMUCkAEr/H1zBA6Cz+fzuRklApAM/FttbOQCk+amU7kJFQKQArxknTZDx9UvhjOYyMUCkA/8VhzcU47GkHYDeGh1ApACvGSdNkPH9S92M5jIxQKQDyyh3SVj/1WWxOOo6PUCkA3ctVzIc8r2/3RjiJilApACvGSdNkPH1S92M5jIxQKQDPxbbWzkApPmllO5CRUCkAhMkN1cRBZEkcVDuQkVApAPLKHdJWP/RZbU46jo9QKQASvxvZ900BAJNiPZSVUCkA/8Xf15JN+B/2ST2UlVApACvGR9hLRnUrY148kpNQKQASv7jZ70b1C/5/PJKTUCkA/8Xf15JN+R/1ST2UlVApAN3LXdRzTAk5qDY9lJVQKQDyylfVu0WaQkhIPJKTUCkAK8ZH2EtGdythXjySk1ApABK/uNnvRvYL/n88kpNQKQArxkfYS0Z3K2NePJKTUCkAz8W21s5AKD5qZTuQkVApABK/x9cwQOYs/n87kZJQKQArxkfYS0Z4K2FePJKTUCkA8spX1btFm0JJSDySk1ApAO1AqYSiN5biAYAsbGxQKQDtQAuEqj7+//eLMXl5UCkA1Dl8hU4/Y952qzJ5elApAAA65IUHOPfJ+J8ramtQKQDtQAuEqj4AAPeLMXl5UCkA7UD8hWpF///orDeFhlApADA6DofLRGvlKb43hodQKQDUOXyFTj9k3nirMnl6UCkAADrkhQc498n5nytqa1ApANQ5fIVOP2LeeKsyeXpQKQANNW2I3z9JyJvCNH5/UCkAIjRmiSY5qbYJuS9yc1ApANQ5fIVOP2PeeasyeXpQKQAwOg6Hy0Rq5Sq+N4aHUCkAeza2iNVDHdRlyTaEhVApAA01bYjfP0rIm8I0fn9QKQDtQASQJ07//5XiPJKTUCkAADpikNVMCeDt6TuRkVApANQ5eoo1Sfnjf9I5i4xQKQDtQDCK2kr//5rGOo2OUCkAADpikNVMB+Du6TuRkVApACI0bpESSfjGsO87j5BQKQANNaaLQ0ZuzvbZOYyNUCkA1Dl6ijVJ+OOA0jmLjFApAO1AMIraSv//mcY6jY5QKQDUOXqKNUn5437SOYuMUCkAMDoOh8tEa+UqvjeGh1ApAO1A/IVqRf//6aw3hYZQKQDUOXqKNUn443/SOYuMUCkADTWmi0NGbs712TmMjVApAHs2tojVQx3UZsk2hIVQKQDVLtiUzzwDgP7/OIiJUCkANjCnjtQ6iKF51DR+f1ApAN8xmoyVQdK5eNo2hIVQKQA2MP+SckOIq/71Oo2OUCkANjCnjtQ6iKF41DR+f1ApACI0ZokmOai2C7kvcnNQKQANNW2I3z9IyJzCNH5/UCkA3zGajJVB07l22jaEhVApADYw/5JyQ4mr/vU6jY5QKQDfMZqMlUHTuXfaNoSFUCkADTWmi0NGbc722TmMjVApACI0bpESSffGsO87j5BQKQDfMZqMlUHUuXbaNoSFUCkADTVtiN8/ScicwjR+f1ApAHs2tojVQxzUZsk2hIVQKQANNaaLQ0ZtzvXZOYyNUCkAEr+phKI3bB0CgCxqa1ApAP/F5IUHOAk2+Z8raWpQKQArxnyFTj+cIXarMnl6UCkAEr8LhKo+AQD2izJ5elApAP/F5IUHOAo2+p8raWpQKQDdy2aJJjlXSQq5L3FyUCkA8sptiN8/tzebwjN9flApACvGfIVOP54heKsyeXpQKQASvwuEqj4BAPeLMnl6UCkAK8Z8hU4/nCF4qzJ5elApAM/FDofLRJUaKb42g4RQKQASv/yFakUBAOesN4aHUCkAK8Z8hU4/niF5qzJ5elApAPLKbYjfP7Y3nMIzfX5QKQCEybaI1UPjK2XJNoSEUCkAz8UOh8tElhoqvjaDhFApACrR2JTPPP1///81goNQKQDJz/+SckN3VP71Oo2OUCkAIM6ajJVBLkZ32jaEhFApAMnPp47UOnleetQyeXpQKQDJz/+SckN3VP/1Oo2OUCkA3ctukRJJCTmw7zqOj1ApAPLKpotDRpQx9tk6jo9QKQAgzpqMlUEtRnfaNoSEUCkAyc+njtQ6eF551DJ5elApACDOmoyVQS1Gdto2hIRQKQDyym2I3z+4N5zCM31+UCkA3ctmiSY5WEkLuS9xclApACDOmoyVQSxGdto2hIRQKQDyyqaLQ0aTMfXZOo6PUCkAhMm2iNVD5CtmyTaEhFApAPLKbYjfP7c3nMIzfX5QKQASvwSQJ04AAJTiPJOUUCkAEr8witpKAQCaxjqOj1ApACvGeoo1SQccgNI5jI1QKQD/xWKQ1Uz3H+3pPJGSUCkAEr8witpKAACZxjqOj1ApABK//IVqRQEA6aw3hodQKQDPxQ6Hy0SVGiq+NoOEUCkAK8Z6ijVJBxx+0jmMjVApAP/FYpDVTPgf7ek8kZJQKQArxnqKNUkIHIDSOYyNUCkA8sqmi0NGkzH22TqOj1ApAN3LbpESSQg5sO86jo9QKQArxnqKNUkIHH7SOYyNUCkA8sqmi0NGkjH12TqOj1ApANUuuccUTQOAAAA7kJFQKQA2MODFt1OHqwD2O5GSUCkA3zEuzOlV0rlIFDuPkFApADYw680PT4irhSE7kJFQKQA2MODFt1OJq//1O5GSUCkAIjRPxFdZ9say7zuRkVApAA01lcpjWkjI4wo8kZJQKQDfMS7M6VXTuUgUO4+QUCkANjDrzQ9PiauGITuQkVApAN8xLszpVdO5SRQ7j5BQKQANNYzQ7lZtzmIoPZSVUCkAIjQr071Q98amNjyTlFApAN8xLszpVdS5SBQ7j5BQKQANNZXKY1pJyOUKPJGSUCkAezZIzhRaHNSBHTuRklApAA01jNDuVm3OYSg9lJVQKQDtQOXCbF4AAJbiPJOUUCkA7UB1yRVf/v/0Cz2UlVApANQ5DsqJXWPe2Qk8kpNQKQAAOkPDGl0J4O/pPJGSUCkA7UB1yRVfAAD2Cz2UlVApAO1Awc8AXf//5Sw8k5RQKQAwOi3P21tr5ZMjPJKTUCkA1DkOyoldZN7bCTySk1ApAAA6Q8MaXQjg7+k8kZJQKQDUOQ7KiV1i3tkJPJKTUCkADTWVymNaScjjCjyRklApACI0T8RXWfjGse87kZFQKQDUOQ7KiV1j3tsJPJKTUCkAMDotz9tbauWTIzySk1ApAHs2SM4UWh3UgR07kZJQKQANNZXKY1pKyOQKPJGSUCkA7UDp10FS//+TYj2UlVApAAA6rdbcUQng9Uk9lJVQKQDUOUzTMFj543c2PZSVUCkA7UDU1H9Y//+YRj2UlVApAAA6rdbcUQfg9Uk9lJVQKQAiNCvTvVD4xqc2PJOUUCkADTWM0O5Wbs5iKD2UlVApANQ5TNMwWPjjdjY9lJVQKQDUOUzTMFj543Y2PZSVUCkAMDotz9tba+WUIzySk1ApAO1Awc8AXf//5yw8k5RQKQDUOUzTMFj443U2PZSVUCkAezZIzhRaHdSCHTuRklApABK/6ddBUgAAk2I9lJVQKQASv9TUf1gBAJhGPZSVUCkAK8ZM0zBYBxx3Nj2UlVApAP/FrdbcUfcf9Uk9lJVQKQASv9TUf1gAAJhGPZSVUCkAEr/BzwBdAQDnLD2UlVApAM/FLc/bW5UalCM9lJVQKQArxkzTMFgHHHY2PZSVUCkA/8Wt1txR+B/1ST2UlVApACvGTNMwWAgcdjY9lJVQKQDyyozQ7laTMWIoPZSVUCkA3csr071QCDmnNj2UlVApACvGTNMwWAgcdTY9lJVQKQDPxS3P21uWGpMjPZSVUCkAhMlIzhRa4yuCHTyTlFApAPLKjNDuVpIxYig9lJVQKQASv+XCbF4BAJbiPZSVUCkA/8VDwxpd+B/v6TySk1ApACvGDsqJXZwh2gk9lJVQKQASv3XJFV8BAPQLPZSVUCkA/8VDwxpd+R/u6TySk1ApAN3LT8RXWQk5su88k5RQKQDyypXKY1q3N+MKPZSVUCkAK8YOyoldniHaCT2UlVApABK/dckVXwEA9Qs9lJVQKQArxg7KiV2cIdsJPZSVUCkAz8Utz9tblRqTIz2UlVApABK/wc8AXQEA5Sw9lJVQKQArxg7KiV2eIdsJPZSVUCkA8sqVymNatjfkCj2UlVApAITJSM4UWuMrgR08k5RQKQDPxS3P21uWGpIjPZSVUCkAKtG5xxRN/X8BADqNjlApAMnP680PT3dUhSE8kpNQKQAgzi7M6VUuRkgUO5CRUCkAyc/gxbdTeVQA9juRklApAMnP680PT3dUhyE8kpNQKQDdyyvTvVAJOaY2PZSVUCkA8sqM0O5WlDFiKD2UlVApACDOLszpVS1GSRQ7kJFQKQDJz+DFt1N4VAD2O5GSUCkAIM4uzOlVLUZIFDuQkVApAPLKlcpjWrg34wo9lJVQKQDdy0/EV1kKObLvPJOUUCkAIM4uzOlVLEZJFDuQkVApAPLKjNDuVpMxYSg9lJVQKQCEyUjOFFrkK4EdPJOUUCkA8sqVymNatzflCj2UlVApANUuCpaGOAKAAgA3hYZQKQDVLuvIykgBgAIAO5CRUCkANjDEyidCAoqHKziJilApADYw45fjMQKKhyswdXZQKQA2MOOX4zEDiokrMHV2UCkANjDEyidCAoqJKziJilApACI0VcyHPFCQ9UY3hodQKQAiNHSZQixQkPZGJ19gUCkAIjRVzIc8UJD3RjeGh1ApAAA6gJqAKBOWBmAoY2NQKQAAOoCagCgTlghgKGNjUCkAADphzcU4E5YIYDaEhVApAO1AwM1zN2ud/n83hYZQKQDtQN6aLidsnf5/J19gUCkA7UDemi4nlWL/fydfYFApABK/3pouJ2ud/X8pY2RQKQASv0+UhSb1iwGAPJOUUCkA7UBPlIUmC3QDgD2UlVApAO1AT5SFJgh0AYA9lJVQKQASv0+UhSb4iwGAPJOUUCkAEr8Cjpko56wBgDySk1ApAO1AAo6ZKBlTAYA8kpNQKQDtQAKOmSgYUwGAPJKTUCkAEr8Cjpko6KwBgDySk1ApABK/74gbLZjGAYAnX2BQKQDtQO+IGy1oOQGAJ19gUCkA7UDviBstZjkBgCdfYFApABK/74gbLWc5A4AnX2BQKQASv9qFWTOU4gGAKWNkUCkA7UDahVkzk+IDgCpnaFApABK/3pouJ5Ri/n8pY2RQKQASv8DNczeVYv5/NoSFUCkA/8VhzcU47WkIYDeGh1ApAP/FgJqAKO1pCGAnX2BQKQD/xWHNxTjtaQZgN4aHUCkA3ctVzIc8sG/3RjiJilApAN3LdJlCLLBv90YoYmJQKQDdy3SZQiywb/ZGKGJiUCkA3ctVzIc8sG/1RjiJilApAMnPxMonQv51iSs5iotQKQDJz+OX4zH9dYkrL3JzUCkAyc/jl+Mx/nWHKy9yc1ApAMnPxMonQv91his5iotQKQAq0evIykj/fwIAOYyNUCkAKtEKloY4/n8CADWBglApABK/G9n3TQIAlGI9lJVQKQASv7jZ70YL9P9/PJKTUCkA7UC42e9G9Qv/fzyTlFApAO1AuNnvRvcL/388k5RQKQASv7jZ70YJ9P9/PJKTUCkAEr/H1zBAGtP/fzuRklApAO1Ax9cwQOYs/388kZJQKQDtQMfXMEDnLP9/PJGSUCkAEr/H1zBAGdP/fzuRklApABK/k9PAOmm5/385i4xQKQDtQJPTwDqXRv9/OYyNUCkA7UCT08A6mUb/fzmMjVApABK/k9PAOme5/385i4xQKQASv8DNczdtnf9/NoSFUCkA7UDAzXM3lGL9fzeFhlApAO1AqYSiN2odAYAsbGxQKQASv6mEojdrHQOALGprUCkAEr8LhKo+AAD2izJ5elApAO1AC4SqPgAA+IsxeXlQKQASvwuEqj4AAPiLMnl6UCkAEr/8hWpFAADnrDeGh1ApAO1A/IVqRQAA56w3hYZQKQDtQPyFakUAAOisN4WGUCkAEr/8hWpFAADorDeGh1ApABK/MIraSgAAmMY6jo9QKQDtQDCK2koAAJjGOo2OUCkA7UAwitpKAACaxjqNjlApABK/MIraSv7/msY6jo9QKQDtQASQJ04CAJXiPJKTUCkA7UAEkCdO//+W4jySk1ApAO1A5cJsXv//leI8k5RQKQAAOkPDGl0J4O7pPJGSUCkAADpikNVMCeDu6TuRkVApAAA6Q8MaXQfg7uk8kZJQKQAiNG6REkn4xrHvO4+QUCkAIjRukRJJ9sax7zuPkFApACI0T8RXWffGse87kZFQKQA2MODFt1OKq/71O5GSUCkANjD/knJDiqv/9TqNjlApADYw/5JyQ4ir//U6jY5QKQA2MODFt1OJq/71O5GSUCkA1S65xxRNA4D//zuQkVApANUu2JTPPAOAAAA4iIlQKQASv+XCbF7+/5biPZSVUCkAEr91yRVfAAD0Cz2UlVApAO1AdckVXwIA9As9lJVQKQDtQHXJFV8AAPcLPZSVUCkAEr91yRVfAAD3Cz2UlVApABK/wc8AXQAA5iw9lJVQKQDtQMHPAF0AAOYsPJOUUCkA7UDBzwBdAADnLDyTlFApABK/wc8AXQAA5yw9lJVQKQASv9TUf1gAAJdGPZSVUCkA7UDU1H9YAACXRj2UlVApAO1A1NR/WAAAmUY9lJVQKQASv9TUf1gCAJhGPZSVUCkA7UDp10FS/v+SYj2UlVApACrR2JTPPP1/AAA1goNQKQAq0bnHFE39f///Oo2OUCkAyc/gxbdTeFT/9TuRklApAMnP/5JyQ3lUAPY6jY5QKQDJz/+SckN2VP/1Oo2OUCkAyc/gxbdTdlT+9TuRklApAN3LT8RXWQk5se88k5RQKQDdy26REkkKObHvOo6PUCkA3ctukRJJCDmx7zqOj1ApAN3LT8RXWQg5se88k5RQKQD/xWKQ1Uz5H+7pPJGSUCkA/8VikNVM9x/u6TyRklApAP/FQ8MaXfcf7uk8kpNQKQASv+XCbF4BAJXiPZSVUCkAEr8EkCdOAQCW4jyTlFApAO1A2oVZM5XiAoAqZ2hQKQDtQKmEojeU4gKALGxsUCkAADrkhQc49sn4nytqa1ApAAA6Foe+M/fJ+J8nX2BQKQAAOuSFBzj1yfqfK2prUCkAIjSYit00qbYJuSxqa1ApACI0mIrdNKi2C7ksamtQKQAiNGaJJjmntgq5L3JzUCkANjCnjtQ6iKF31DR+f1ApADYw2I+LNoihd9QxeHlQKQA2MNiPizaHoXnUMXh5UCkANjCnjtQ6hqF41DR+f1ApANUu2JTPPAKA/v84iIlQKQDVLgqWhjgCgP//N4WGUCkA1S7ryMpIA4ABADuQkVApANUuuccUTQOABAA7kJFQKQA2MOvND0+Iq4YhO5CRUCkANjAdz8VKiKuGITuRkVApADYwHc/FSoqrhyE7kZFQKQA2MOvND0+Kq4chO5CRUCkAIjQr071Q9sanNjyTlFApACI0XdRzTPfGpjY8k5RQKQAiNCvTvVD4xqg2PJOUUCkAADrf15JNB+D0ST2UlVApAAA639eSTQng9Uk9lJVQKQAAOq3W3FEJ4PZJPZSVUCkA7UDp10FS//+UYj2UlVApAO1AG9n3Tf//k2I9lJVQKQAq0QqWhjj+f///NYGCUCkAKtHYlM88/n/+/zWCg1ApAMnPp47UOnleedQyeXpQKQDJz9iPizZ4XnrUMXZ3UCkAyc/Yj4s2eF531DF2d1ApAMnPp47UOnhed9QyeXpQKQDdy2aJJjlZSQq5L3FyUCkA3cuYit00WEkLuStoaVApAN3LmIrdNFdJCbkraGlQKQDdy2aJJjlXSQm5L3FyUCkA/8XkhQc4Czb6nytpalApAP/FFoe+Mwo2+p8oYWJQKQD/xRaHvjMJNvifKGFiUCkA/8XkhQc4Cjb4nytpalApABK/2oVZM2sdAoApY2RQKQASv+nXQVIBAJRiPZSVUCkA/8Wt1txR9x/2ST2UlVApAP/F39eSTfcf9Uk9lJVQKQD/xd/Xkk35H/RJPZSVUCkA/8Wt1txR+R/1ST2UlVApAN3LK9O9UAg5qDY9lJVQKQDdy13Uc0wIOag2PZSVUCkA3ctd1HNMCTmmNj2UlVApAN3LK9O9UAo5pzY9lJVQKQDJz+vND092VIchPJKTUCkAyc8dz8VKdlSHITyTlFApAMnPHc/FSnhUhiE8k5RQKQDJz+vND095VIchPJKTUCkAKtG5xxRN/n8BADqNjlApACrR68jKSP1/AQA5jI1QKQDVLgqWhjgBgAAAN4WGUCkA1S7YlM88AYAAADiIiVApANUuuccUTQGAAAA7kJFQKQDVLuvIykgBgAAAO5CRUCkA7UDemi4nlGL/fydfYFApAO1AwM1zN5Ri/383hYZQKQASv8DNczeUYv9/NoSFUCkAEr/emi4nlGL/fyljZFApAO1A2oVZM2sdAYAqZ2hQKQASv9qFWTNrHQGAKWNkUCkAEr+phKI3ax0BgCxqa1ApAO1AqYSiN2sdAYAsbGxQKQAq0QqWhjj/fwAANYGCUCkAKtHryMpI/38AADmMjVApACrRuccUTf9/AAA6jY5QKQAq0diUzzz/fwAANYKDUCkA7UAb2fdNAACUYj2UlVApAO1A6ddBUgAAlGI9lJVQKQASv+nXQVIAAJRiPZSVUCkAEr8b2fdNAACUYj2UlVApAO1ABJAnTgAAleI8kpNQKQASvwSQJ04AAJXiPJOUUCkAEr/lwmxeAACV4j2UlVApAO1A5cJsXgAAleI8k5RQKQBMGXdwue/g1tApfIR+xwMDaip3cLnvnQEHPXyEfscDA2oqdHGL0FkTo3q9yL/HAwNMGW9y/tBVwt1JfIR+xwMDiDt3cLnvOgHTPnyEfscDA4g7p3As0FoUynu+ysHHAwOmTHdwue/rAFJAfIR+xwMDpkwIcOLP6xTifMDMw8cDA8Rdd3C575wAbEF8hH7HAwPEXZZvrc8SFe99wc3ExwMD4m53cLnvTgAkQnyEfscDA+JuUm+Oz9EU937BzcTHAwMAgHdwue8AAHxCfIR+xwMDAIA7b4PPJxT/f8HNxMcDAx2Rd3C577L/JEJ8hH7HAwMdkVJvjs8v6/d+wc3ExwMDO6J3cLnvZP9sQXyEfscDAzuilm+tz+7q733BzcTHAwNZs3dwue8V/1JAfIR+xwMDWbMIcOLPFevifMHNxMcDA3fEd3C578b+0z58hH7HAwN3xKdwLNCm68p7v8vCxwMDldV3cLnvY/4HPXyEfscDA5XVdHGL0Kfso3q9ycDHAwOz5ndwue8gKdApfIR+xwMDs+Zvcv7Qqz3dSXyEfscDA2oqvGQ7o0MeeXa8yL/HAwNMGaBmG6TPvRpKfIR+xwMDiDswY4SiMR5xeLvHvscDA6ZM/GH2odIdWXrBzcTHAwPEXSBhkKElHTl8wc3ExwMD4m6cYFOhJRwZfsHNxMcDAwCAcGA/oc8a/3/BzcTHAwMdkZxgU6Hb4xl+wc3ExwMDO6IgYZCh2+I5fMHNxMcDA1mz/GH2oS7iWXrBzcTHAwN3xDBjhKLP4XF4u8e+xwMDldW8ZDujveF5dr7KwccDA7PmoGYbpDFCGkp8hH7HAwNqKmxhwofkGqtxvcjAxwMDTBkYZP6IZcXDTHyEfscDA4g7PF+/hlcalnS7x77HAwOmTIhd9YVpGW53wc3ExwMDxF1RXGWFFRg+esHNxMcDA+Jul1sPhVIWFH3BzcTHAwMAgFhb8oQTFP9/wc3ExwMDHZGXWw+FrukUfcHNxMcDAzuiUVxlhevnPnrBzcTHAwNZs4hd9YWX5m53wMzDxwMDd8Q8X7+GqeWWdLvHvscDA5XVbGHChxzlq3G+ycHHAwOz5hhk/oibOsNMfIR+xwMDairaXi9xnhWjbLvHvscDA0wZIGKzcs3KSEt8hH7HAwOIOyxc8m8GFGhwucW8xwMDpkwXWvtuBBIqdL/LwscDA8RdmlhLbo0P93e+ysHHAwPibrVX4W2RDON7vsrBxwMDAIBpV75t+Qj/f77KwccDAx2RtVfhbW/z43u+ysHHAwM7oppYS25z8Pd3vsrBxwMDWbMXWvtu/O0qdL3JwMcDA3fELFzyb/rraHC7x77HAwOV1dpeL3Fi6qNsusa9xwMDs+YgYrNyMzVIS3yEfscDA2oqKWDvXm4TSlW4w7rHAwNMGdBjoGBb0iVAfIR+xwMDiDssXY5dGxDQWLbCuccDA6ZM2Vp6XIUMZFy8yL/HAwPEXTFZtlunCAdgvMi/xwMD4m4yWEBbfAS3Y73IwMcDAwCA3VcYWwAAdGe9ycDHAwMdkTJYQFuE+7djvcnAxwMDO6IxWbZbWfcHYLzIv8cDA1mz2Vp6XHvzZFy8yL/HAwN3xCxdjl3l79BYusW8xwMDldUpYO9ekuxKVbjEu8cDA7Pm0GOgYKUtJUB8hH7HAwNqKudnAU6CETw+uMO6xwMDTBmva8FP4dUsMHyEfscDA4g70GSTTGgOE0C1wbjHAwOmTGhidksfCwBCu8e+xwMDxF2wYKpKowcGRLzHvscDA+JuqF8wSvADJka8x7/HAwMAgFBfCEoAAGNIvMi/xwMDHZGoXzBKEPwmRrzIv8cDAzuisGCqSl34BkS8yL/HAwNZs2hidkvh9ABCu8e+xwMDd8TQZJNMmPETQLfCuscDA5XV52cBTn7uPD63wrrHAwOz5q9rwU8fKiwwfIR+xwMDaiqPfBY7Kw+yLLXBuMcDA0wZNYDGPI7UgiF8hH7HAwOIO5J5tDlnDG0trrmxxwMDpkw/d6E4hAlGLq24sMcDA8RdlnXcN38GPi+vurLHAwPibpd0ZjdUA1kwsby0xwMDAIBCdD83AACYMbG9tMcDAx2Rl3RmN6z8WTCyvbTHAwM7opZ13DeB+T4vsr20xwMDWbM/d6E4fPZGLrG8tMcDA3fEknm0OZnzbS2xvLTHAwOV1Y98FjvV8LIst8K6xwMDs+Y1gMY8ciuCIXyEfscDA2oqPZa0LagMOSGosqrHAwNMGYOZOC/40H0XfIR+xwMDiDuQk3csSApCIaSvp8cDA6ZMepGAK9cHcSGrta3HAwPEXf2P0CpTBcchrbiwxwMD4m4Zj2YqtwJFIq24r8cDAwCAzY5DKgAA8CKtt6/HAwMdkRmPZipJ/UUirLevxwMDO6L9j9AqrfrHIau2rscDA1mzepGAKyn4cSGqta3HAwN3xJCTdyy49UIho62lxwMDldU9lrQtWPM5IaWwqMcDA7Pmg5k4LwgvfRd8hH7HAwNqKgS47iEzCq4esLyzxwMDTBmxuisj2M9EFXyEfscDA4g71bXrID4Iah6jrabHAwOmTCG0IiBBBlAenqigxwMDxF3qspIfOQRiHp2noMcDA+JuL7I8HyUCoR6dp6DHAwMAgPGxHx8AABAfnaefxwMDHZEvsjwf2/2hHp2nn8cDAzui6rKSH8f7Yh6fqaLHAwNZsyG0IiC/+VAen6mixwMDd8TVtesgwvdqHp+poccDA5XVBLjuIc31rh6st6/HAwOz5rG6KyMoMEQVfIR+xwMDaiq64GwRmgeuI7/LwscDA0wZneJMEi3PMxh8hH7HAwOIOy7ftRAZBroiucS7xwMDpkz63ScQmQQWIr7KwccDA8RdHt3BDxcDviG+ysHHAwPibprchA+PAbMhvsrBxwMDAIBu3G8PAAD2Ib7KwccDAx2RmtyED3H+syG+ysHHAwM7oh7dwQ/p/L4hvsrBxwMDWbP63ScQZ/sWIr7KwccDA3fELt+1EOf5uiK5xLzHAwOV1brgbBFm+K4jvMi/xwMDs+ad4kwS0zAzGHyEfscDA2oq6fPnB0YEGDKGjojHAwNMGeT0Wwgn0q8jfIR+xwMDiDsc84gHWgMWLYePiccDA6ZMffI/B30CgCmHkInHAwPEXQvyCgenASUnh5CKxwMD4m7H8eoG0wDhJYeQiccDAwCAsPHgBgAAoCWHkInHAwMdkcfx6gYt/+Elh5CJxwMDO6IL8goHWf4lJ4eQiccDA1mzffI/B4P9gCmHj4nHAwN3xBzziAem/BYtho+IxwMDldXp8+cHuvsYMoWNh8cDA7Pm5PRbCNktryN8hH7HAwNqKvz31gNCAe16fIR+xwMDTBn899YDScqMTHyEfscDA4g7/PfWA4sALG58hH7HAwOmTPz31gNmAK5lfYV/xwMDxF3899YDRAC/YH6GgMcDA+Ju/PfWAyIALF5+hoDHAwMAgPz31gMAAG1dfoaAxwMDHZH899YD3v8sXn6GgMcDAzui/PfWA7z/v2B+hoDHAwNZs/z31gOa/65lfYV/xwMDd8T899YDdf8sbnyEfscDA5XV/PfWA77+7Xp8hH7HAwOz5vz31gO3NYxMfIR+xwMDKxmJbILvztOH1HyEfscDAxMZh2540YK7hMqirKTHAwM2Ko5tFNGi+lCTusa9xwMDTCqIbJPvEv69vnyEfscDA147w2zM0Mn7UZS8yL/HAwNwO4dssO9r/jTAfIR+xwMDh0wmbJPQ4fzjlLzIv8cDA5RMh2zH79L+V8F8hH7HAwOvXbZratDv/QqVvMi/xwMDuF2IbNfvOP8XwnyEfscDA9duc2tS0Pj+yZS8yL/HAwPcbohs4e+c/3bCfIR+xwMDAIBca0rQAAAflLzIv8cDAwCAiGzk7wAAdsJ8hH7HAwMokXNrUtAIAcmUvMi/xwMDI5GIbOHvZAB2wnyEfscDA1Citmtq0BECCpW8yL/HAwNHoohs1+/IABfCfIR+xwMDeLMmbJPQHwPjlLzIv8cDA2uzh2zH7y4BV8F8hH7HAwOhxMNszNA3BFGUvMi/xwMDj8SHbLDvlQE0wHyEfscDA8nVjm0U0V4FUJO6xbzHAwOz1Yhsk+/uAb2+fIR+xwMD7OaHbnjRfkSEyp+poccDA9TmiWyC7zIsh9R8hH7HAwPdGMpi9KTGwKLKwc3ExwMDBCrmYBqkd/ZVnsHNxMcDAzc7XV93o2/4Q57BzcTHAwNqTCte96JY+uKdwc3ExwMDnF1RXZyiOfwzncHNxMcDA85uzlxlohn+M5zBzcTHAwMAgKJcU6IAANuawc3ExwMDMZHOXGWi5wEznMHNxMcDA2OiUV2coscDM53BzcTHAwOVsyte96KoBeKdwc3ExwMDyMRdX3ejkQdDnsHNxMcDA/vV5mAapIkJVZ7BzcTHAwMi58pi9KQ6P6LKu8e+xwMDqBg6YHWJlLmPzMHNxMcDA9QpjV1FiKvx45rBzcTHAwMRO11bW4eW9FSawc3ExwMDTUypWaOGbfdlmcHNxMcDA4ldclgghj76EJjBzcTHAwPEbrhX0oUV/UyWwc3ExwMDAIB6V7iFAAAMlMHNxMcDAzuRuFfShesCTJbBzcTHAwN2onJYIIbCBRCYwc3ExwMDsrOpWaOGkwhlmcHNxMcDA+7EXVtbh2oLVJrBzcTHAwMr1o1dRYhVDuOawc3ExwMDV+c6YHWJbEaPzLzIv8cDA3kYRF7Ecle2+crBzcTHAwOpKftaRnGZ7HuVwc3ExwMD7jpIWB5wXfDfk8HNxMcDAzNML1Y4byH02JHBzcTHAwN3Xa9Uk27x91yPwc3ExwMDu27JUzBu4PtajMHNxMcDAwCAfFMPbgAAvIjBzcTHAwNEkclTMG4gBFqMwc3ExwMDiKKvVJNuDwhcj8HNxMcDA8yzL1Y4b98L2JHBzcTHAwMRxUhYHnCjD9+Twc3ExwMDVtb7WkZxZxN7lcHNxMcDA4bnRF7EcqlJ+cq8yL/HAwNOGCBgiF/MronEvMe/xwMDgyl0XNpdL9Vrk7vHvscDA806bFmCXLPYF5C+ysHHAwMZTBBXd1tE3IGMwc3ExwMDZl1hVbha49+kiMHNxMcDA7JuXlRFWpDje4TBzcTHAwMAgAhUH1q3GAGAvcnAxwMDTZFeVEVacBx7hMHNxMcDA5miYVW4Wh0gpIjBzcTHAwPmsxBXd1u8I4GMu8e+xwMDMsVsWYJcTScXkLzIv8cDA3zWdFzaXdEqa5O6xr3HAwOx5yBgiF80UYnEu8e+xwMDTBivaDdNp6Prv6SupscDA4Ap3mR7S0e+gZG1wLjHAwPLOr9hCUofwGaOtcG4xwMDF0xRX+lIDcIdi7G9tMcDA2RdlV0bSBPEooeyvbXHAwOybopcn0c0xvCDrbiwxwMDAIAxXHZHjzcBgKm0rMcDA02RilyfR8w58IOyvbXHAwObopVdG0jtO6KHsr21xwMD6LNRX+lI8z0di6+6sscDAzTFv2EJSuE/Zo62wrnHAwN/1t5ke0u5QYGRsby0xwMDs+evaDdNWVzrv52noMcDA3UYHn5NOemYyb+lr6fHAwOlKW96njfGrC2Psr20xwMD6jp0dzM2gq1ojLnFvMcDAy9MI3UZNV2uhYm0v7fHAwN0XXtzUDRXr4CGs762xwMDum58ctczcrBWg7O+tccDAwCAKHKuM05OAYCyvrXHAwNFkXxy1zOOT1aDs761xwMDi6J7c1A0qVCAhrO+tscDA9CzI3UZNaNRhYm0v7bHAwMVxXR3MzZ+UmiMtMC3xwMDWtZvep43OlMtj7G8tMcDA4rnHn5NORdnyb+rta3HAwOnGBCYWisakiPAkpuUxwMD0inHlNUpQqGqjLzHvscDAw87IZKRKEyhS4p8hH7HAwNLTBGQlCd8odqHwc3ExwMDh12YjuAm0qFVhcHNxMcDA8Ruto10JlGiuILBzcTHAwMAgGuNUCYEXQGAwc3ExwMDO5G2jXQmr124gsHNxMcDA3iimI7gJi5eVYXBzcTHAwO0sxGQlCeEXtqHwc3ExwMD8MQhkpEotF5LinyEfscDAy3Wx5TVKb5eqoy3w7rHAwNY5xCYWivmbSPAkpuUxwMDyxhduTsfxpCAwHyEfscDA/QpuLb6HbCeNYrBzcTHAwMqO5G08RxtnkGIwc3ExwMDYEzlsiMcVJ5DhsHNxMcDA5Vds7GQG2aeO4TBzcTHAwPLbvuwOBulniaCwc3ExwMDAIC+sBsb7GABgMHNxMcDAzSR+7A4G1thJoLBzcTHAwNqorOxkBuaYTuEwc3ExwMDn7PlsiMcrGFDhsHNxMcDA9XEkbTxHJNhQYjBzcTHAwML1ri2+h1QYTWKvcnAxwMDNOdduTsfOm+AwHyEfscDA+sYC+FzDt+THr6Sm5THAwMRKjTfjA2Wo6iHwc3ExwMDQju53cwMraIlhsHNxMcDA3JMk9w3DBCin4TBzcTHAwOiXcDbzQu8oRqDwc3ExwMD0W5C240LsqGRgcHNxMcDAwCAGNt4C/ahAYDBzcTHAwMukULbjQtOXpGBwc3ExwMDXaLA280LRF4ag8HNxMcDA42zk9w3DPBdn4TBzcTHAwO9xLndzAxTXSWGwc3ExwMD7tU034wNalyoh8HNxMcDAxTnC+FzDiFsHr6Rm5THAwMTGYPyAQUanKu+fIR+xwMDNyqz8WsEbbJDhHyEfscDA2E7LPHeAzOtXIN8hH7HAwOJTL/wdwONqX6CfIR+xwMDsV1v8DEDLKeogXyEfscDA9huPfAIA+Wl1IB8hH7HAwMAgC3w+wKkpQGAfIR+xwMDJ5E98AgDG1rUgHyEfscDA06ib/AxA9RYqIF8hH7HAwN2s7/wdwNzVn6CfIR+xwMDnsQs8d4DzVJcg3yEfscDA8jVs/FrBJNNQ4R8hH7HAwPs5oPyAQXmY6u+fIR+xwMDKhkN9QcBBIPHs3yEfscDA0wqRfXJAAiDi3x8hH7HAwNyO671awD0kFt9wc3ExwMDlkz99TQArplCfsHNxMcDA7pdMfYVANme737BzcTHAwPdbk/2BQCnoX1/wc3ExwMDAIBZ9gAAoKL/f8HNxMcDAyKRT/YFAFlefX/BzcTHAwNFojH2FQAnYe9+wc3ExwMDabP99TQAUmZCfsHNxMcDA43ErvVrAAxvW33BzcTHAwOz1UX1yQD4fIt8fIR+xwMD1eYN9QcB/HzHs3yEfscDAwAAAQACAAAAAgADAAQABQAGAAQABgAHAAgACQAKAAgACgALAAwADQAOAAwADgAPABAAEQASABAAEgATABQAFQAOABQADgAWABcAGAAZABcAGQAaABsAHAAdABsAHQAeAB8AIAAhAB8AIQAcACIAIwAkACIAJAAlACYAJwAkACYAJAAoACkAJQAkACkAJAAqACsALAAtACsALQAuAC8AMAAxAC8AMQAyADMANAA1ADMANQA2ADcAOAA5ADcAOQA6ADsAPAA9ADsAPQA+AD8AQABBAD8AQQBCAEMARABFAEMARQBGAEcASABJAEcASQBEAEoASwBFAEoARQBMAE0ATgBPAE0ATwBQAFEAUgBPAFEATwBTAFQAUABPAFQATwBVAAgAVgAjAAgAIwBXAAMAWABZAAMAWQBaAFsAXAAVAFsAFQAFAF0AXgBfAF0AXwBgAGEAYgAaAGEAGgBjABEAZABlABEAZQBmAGcAaAAnAGcAJwAcAGkAagAmAGkAJgBrAGwAbQBuAGwAbgAsAG8AcABxAG8AcQByAHMAdAA+AHMAPgB1ADYAdgB3ADYAdwB4AHkAegB7AHkAewBCADwARAB8ADwAfAB9AH4AfwCAAH4AgABIAIEAUgCCAIEAggCDAIQAhQCGAIQAhgCHAIgAiQCKAIgAigCLAAwAjACNAAwAjQCOAI4AjQA/AI4APwCPABcAQwCQABcAkACRAJIAkwCUAJIAlAAbAJUAlgBTAJUAUwAlACUAUwCXACUAlwCYAJkAmgCbAJkAmwCcAJ0AXwCeAJ0AngBWAFsAnwCgAFsAoAChAKIAowB8AKIAfACkAKUApgCnAKUApwCoAKkAcQCqAKkAqgB0AKsArACtAKsArQCuAK8AsACxAK8AsQCyALMAtAC1ALMAtQC2ALcAuAC5ALcAuQC6ALsAvAC9ALsAvQC+AL8AwAC5AL8AuQDBAMIAwwDEAMIAxADFAMYAxwDIAMYAyADJAMoAywDMAMoAzADHAM0AzgDPAM0AzwDQANEA0gDPANEAzwDTANQA0ADPANQAzwDVANYA1wDYANYA2ADZANoA2wDcANoA3ADdAN4A3wDgAN4A4ADhAOIA4wDkAOIA5ADlAOYA5wDoAOYA6ADpAOoA6wDsAOoA7ADtAO4A7wDwAO4A8ADxAPIA8wD0APIA9ADvAPUA9gDwAPUA8AD3APgA+QD6APgA+gD7APwA/QD6APwA+gD+AP8A+wD6AP8A+gAAAbMAAQHOALMAzgACAa4AAwEEAa4ABAEFAQYBBwHAAAYBwACwAAgBCQEKAQgBCgELAQwBDQHFAAwBxQAOAbwADwEQAbwAEAERARIBEwHSABIB0gDHABQBFQHRABQB0QAWARcBGAEZARcBGQHXABoBGwEcARoBHAEdAR4BHwHpAB4B6QAgAeEAIQEiAeEAIgEjASQBJQEmASQBJgHtAOcA7wAnAecAJwEoASkBKgErASkBKwHzACwB/QAtASwBLQEuAS8BMAExAS8BMQEyATMBNAE1ATMBNQE2AbcANwE4AbcAOAE5ATkBOAHqADkB6gA6AcIA7gA7AcIAOwE8AT0BPgE/AT0BPwHGAEABQQH+AEAB/gDQANAA/gBCAdAAQgFDAUQBRQFGAUQBRgFHAUgBCgFJAUgBSQEBAQYBSgFLAQYBSwFMAU0BTgEnAU0BJwFPAVABUQFSAVABUgFTAVQBHAFVAVQBVQEfAVYBVwFYAVYBWAFZAVoBWwFcAVoBXAFdAV4BXwFgAV4BYAFhAWIBYwFkAWIBZAFlAWYBZwFoAWYBaAFpAWoBawFYAWoBWAFsAVgBZQFtAW4BbwFwAW4BcAFxAXIBcwF0AXIBdAF1AXYBdwF0AXYBdAF4AXcBeQF6AXcBegF7AXwBfQF+AXwBfgF/AYABgQGCAYABggF6AYMBhAF6AYUBhgGHAYUBhwGIAYkBigGLAYkBiwGHAYwBjQGOAYwBjgGPAZABkQGSAZABkgGOAZMBlAGVAZMBlQGWAZcBmAGHAZcBhwGZAZoBjgGZAZsBnAGdAZsBnQGeAZ8BoAGhAZ8BoQGiAaMBpAGhAaMBoQGlAaYBpwGoAaYBqAGpAaoBqwGoAaoBqAGsAa0BrgGvAa0BrwGwAZ0BqQGwAbEBsgGzAbEBswG0AbIBtQG2AbIBtgGzAbcBuAG5AbcBuQG6AbsBvAG9AbsBvQG+Ab8BwAG9Ab8BvQHBAcIBwwHEAcIBxAG9AbMBvgHFAcYBxwHIAcYByAHJAcoBywHMAcoBzAHNAc4BzwHQAc4B0AHRAdIB0wHUAdIB1AHVAdYB1wHYAdYB2AHZAdoB2wHIAdoByAHcAc0B0AHcAd0B3gHfAd0B3wHgAeEB4gHjAeEB4wHkAeUB5gHnAeUB5wHoAekB6gHrAekB6wHsAe0B7gHvAe0B7wHwAfEB8gHfAfEB3wHzAd8B7AH0AfUB9gH3AfUB9wH4AfkB+gH7AfkB+wH8Af0B/gH7Af0B+wH/Af4BAAIBAv4BAQICAgMCBAIFAgMCBQIGAgcCCAIJAgcCCQIBAgoCCwIBAgwCDQIOAgwCDgIPAloBEAIRAloBEQISAhMCFAIVAhMCFQIWAl4BFwIYAl4BGAIZAhoCGwIcAhoCHAIdAh4CHwIgAh4CIAIhAiICIwIkAiICJAIlAiYCJwIoAiYCKAIpAn8BKgKbAX8BmwErAiwCLQIuAiwCLgIvAjACMQIyAjACMgIzAjQCNQKjATQCowE2AjcCOAI5AjcCOQI6AjsCPALaATsC2gE9Aj4CPwLWAT4C1gFAAkECQgJDAkECQwJEArsBRQLhAbsB4QFGAkcCSAJJAkcCSQJKAuUBSwL/AeUB/wFMAukBTQL5AekB+QFOAk8CUAJRAk8CUQJSAs4BUwIGAs4BBgJUAlUCVgJXAlUCVwJYAlkCWgJbAlkCWwJcAl0CXgJfAl0CXwJgAmoBYQJiAmoBYgJjAmQCZQJmAmQCZgJnAmgCaQJqAmgCagJrAmwCbQLxAWwC8QFuAm8CcAJxAm8CcQJyAnMCdAJ1AnMCdQJ2AncCeALKAXcCygF5AnoCewJ8AnoCfAJ9An4CfwKAAn4CgAKBAq0BggKDAq0BgwKEAoUChgKHAoUChwKIAokCigKLAokCiwKMAo0CjgKPAo0CjwKQApECkgKTApECkwKUApUClgKXApUClwKYApkCmgKbApkCmwKcAp0CngKfAp0CnwKgAqECogKjAqECowKkAqUCpgKnAqUCpwKoAqkCqgKrAqkCqwKsAq0CrgKvAq0CrwKwArECsgKzArECswK0ArUCtgKjArUCowK3AqMCsAK4ArkCugK7ArkCuwK8Ar0CvgK/Ar0CvwLAAsECwgK/AsECvwLDAsICxALFAsICxQLGAscCyALJAscCyQLKAssCzALNAssCzQLFAs4CzwLFAtAC0QLSAtAC0gLTAtQC1QLWAtQC1gLSAtcC2ALZAtcC2QLaAtsC3ALdAtsC3QLZAt4C3wLgAt4C4ALhAuIC4wLSAuIC0gLkAuUC2QLkAuYC5wLoAuYC6ALpAuoC6wLsAuoC7ALtAu4C7wLsAu4C7ALwAvEC8gLzAvEC8wL0AvUC9gLzAvUC8wL3AvgC+QL6AvgC+gL7AugC9AL7AvwC/QL+AvwC/gL/Av0CAAMBA/0CAQP+AgIDAwMEAwIDBAMFAwYDBwMIAwYDCAMJAwoDCwMIAwoDCAMMAw0DDgMPAw0DDwMIA/4CCQMQAxEDEgMTAxEDEwMUAxUDFgMXAxUDFwMYAxkDGgMbAxkDGwMcAx0DHgMfAx0DHwMgAyEDIgMjAyEDIwMkAyUDJgMTAyUDEwMnAxgDGwMnAygDKQMqAygDKgMrAywDLQMuAywDLgMvAzADMQMyAzADMgMzAzQDNQM2AzQDNgM3AzgDOQM6AzgDOgM7AzwDPQMqAzwDKgM+AyoDNwM/A0ADQQNCA0ADQgNDA0QDRQNGA0QDRgNHA0gDSQNGA0gDRgNKA0kDSwNMA0kDTANNA04DTwNQA04DUANRA1IDUwNUA1IDVANMA1UDVgNMA1cDWANZA1cDWQNaA6UCWwNcA6UCXANdA14DXwNgA14DYANhA6kCYgNjA6kCYwNkA2UDZgNnA2UDZwNoA2kDagNrA2kDawNsA20DbgNvA20DbwNwA3EDcgNzA3EDcwN0A8oCdQPmAsoC5gJ2A3cDeAN5A3cDeQN6A3sDfAN9A3sDfQN+A38DgAPuAn8D7gKBA4IDgwOEA4IDhAOFA4YDhwMlA4YDJQOIA4kDigMhA4kDIQOLA4wDjQOOA4wDjgOPAwYDkAMsAwYDLAORA5IDkwOUA5IDlAOVAzADlgNKAzADSgOXAzQDmANEAzQDRAOZA5oDmwOcA5oDnAOdAxkDngNRAxkDUQOfA6ADoQOiA6ADogOjA6QDpQOmA6QDpgOnA6gDqQOqA6gDqgOrA7UCrAOtA7UCrQOuA68DsAOxA68DsQOyA7MDtAO1A7MDtQO2A7cDuAM8A7cDPAO5A7oDuwO8A7oDvAO9A74DvwPAA74DwAPBA8IDwwMVA8IDFQPEA8UDxgPHA8UDxwPIA8kDygPLA8kDywPMA/gCzQPOA/gCzgPPA9AD0QPSA9AD0gPTA9QD1QPWA9QD1gPXA9gD2QPaA9gD2gPbA9wD3QPeA9wD3gPfA+AD4QPiA+AD4gPjA+QD5QPmA+QD5gPnA+gD6QPqA+gD6gPrA+wD7QPuA+wD7gPvA+0D8APxA+0D8QPuA/AD8gPzA/AD8wPxA/ID9AP1A/ID9QPzA/QD9gP3A/QD9wP1A/YD+AP5A/YD+QP3A/gD+gP7A/gD+wP5A/oD/AP9A/oD/QP7A/wD7APvA/wD7wP9A/4D/wMABAAEAQQCBAIEAwQEBAQEBQQGBAYE/gMABAAEAgQEBAAEBAQGBAcECAQJBAkECgQLBAsEDAQNBA0EDgQPBA8EBwQJBAkECwQNBAkEDQQPBBAEEQQSBBAEEgQTBBEEFAQVBBEEFQQSBBQEFgQXBBQEFwQVBBYEGAQZBBYEGQQXBBgEGgQbBBgEGwQZBBoEHAQdBBoEHQQbBBwEHgQfBBwEHwQdBB4EIAQhBB4EIQQfBCAEEAQTBCAEEwQhBCIEIwQkBCQEJQQmBCYEJwQoBCgEKQQqBCoEIgQkBCQEJgQoBCQEKAQqBCsELAQtBC0ELgQvBC8EMAQxBDEEMgQzBDMEKwQtBC0ELwQxBC0EMQQzBDQENQQ2BDQENgQ3BDUEOAQ5BDUEOQQ2BDgEOgQ7BDgEOwQ5BDoEPAQ9BDoEPQQ7BDwEPgQ/BDwEPwQ9BD4EQARBBD4EQQQ/BEAEQgRDBEAEQwRBBEIERARFBEIERQRDBEQENAQ3BEQENwRFBEYERwRIBEgESQRKBEoESwRMBEwETQROBE4ERgRIBEgESgRMBEgETAROBE8EUARRBFEEUgRTBFMEVARVBFUEVgRXBFcETwRRBFEEUwRVBFEEVQRXBFgEWQRaBFgEWgRbBFkEXARdBFkEXQRaBFwEXgRfBFwEXwRdBF4EYARhBF4EYQRfBGAEYgRjBGAEYwRhBGIEZARlBGIEZQRjBGQEZgRnBGQEZwRlBGYEaARpBGYEaQRnBGgEWARbBGgEWwRpBGoEawRsBGwEbQRuBG4EbwRwBHAEcQRyBHIEagRsBGwEbgRwBGwEcARyBHMEdAR1BHUEdgR3BHcEeAR5BHkEegR7BHsEcwR1BHUEdwR5BHUEeQR7BHwEfQR+BHwEfgR/BH0EgASBBH0EgQR+BIAEggSDBIAEgwSBBIIEhASFBIIEhQSDBIQEhgSHBIQEhwSFBIYEiASJBIYEiQSHBIgEigSLBIgEiwSJBIoEjASNBIoEjQSLBIwEfAR/BIwEfwSNBI4EjwSQBJAEkQSSBJIEkwSUBJQElQSWBJYEjgSQBJAEkgSUBJAElASWBJcEmASZBJkEmgSbBJsEnASdBJ0EngSfBJ8ElwSZBJkEmwSdBJkEnQSfBKAEoQSiBKAEogSjBKEEpASlBKEEpQSiBKQEpgSnBKQEpwSlBKYEqASpBKYEqQSnBKgEqgSrBKgEqwSpBKoErAStBKoErQSrBKwErgSvBKwErwStBK4EsASxBK4EsQSvBLAEoASjBLAEowSxBLIEswS0BLQEtQS2BLYEtwS4BLgEuQS6BLoEsgS0BLQEtgS4BLQEuAS6BLsEvAS9BL0EvgS/BL8EwATBBMEEwgTDBMMEuwS9BL0EvwTBBL0EwQTDBMQExQTGBMQExgTHBMgEyQTKBMgEygTLBMwExwTGBMwExgTNBM4EzwTQBM4E0ATRBNIE0wTQBNIE0ATUBNUE1gTQBNUE0ATXBNgE2QTaBNgE2gTbBNwE3QTeBNwE3gTfBOAE4QTaBOAE2gTiBOME5ATlBOME5QTmBOcE6ATlBOcE5QTpBOoE6wTlBOoE5QTsBO0E7gTvBO0E7wTwBPEE8gTzBPEE8wT0BPUE8AT2BPUE9gTyBPcE+AT5BPcE+QT6BPsE/AT9BPsE/QT+BP8EAAX5BP8E+QT8BAEFAgUDBQEFAwUEBQUFBgUHBQUFBwUIBQkFCgULBQkFCwUGBQwFDQUOBQwFDgUPBRAFEQUOBRAFDgUSBRMFDwUOBRMFDgUUBRUFFgXpBBUF6QTHBBcFGAUZBRcFGQUaBRsFHAXWBBsF1gQdBR4FHwUgBR4FIAUhBdIEIgXhBNIE4QQjBdMEJAUlBdMEJQUmBScFKAXsBCcF7ATdBN0EKQUqBd0EKgUrBSwFLQUuBSwFLgUvBe4EDwUwBe4EMAUxBTIFMwU0BTIFNAU1BTYFNwU4BTYFOAX1BPsEOQU6BfsEOgU7BfwEPAUBBfwEAQU9BTkFPgU/BTkFPwUGBUAFFAVBBUAFQQVCBUMFRAVFBUMFRQVGBcsERwVIBcsESAVJBc4ESgVLBc4ESwXUBNQETAX/BNQE/wRNBdgETgVPBdgETwVQBVEFUgVTBVEFUwVUBVUFVgUSBVUFEgXmBFcFWAVZBVcFWQVaBeMEDAVbBeMEWwXEBFwFXQVeBVwFXgVfBWAFYQViBWAFYgVjBWQFZQVmBWQFZgVnBWgFaQUQBWgFEAXqBGoFawVsBWoFbAVtBW4FbwVwBW4FcAVxBXIFcwV0BXIFdAV1BXYFcQVwBXYFcAV3BXgFeQV6BXgFegV7BXwFfQV6BXwFegV+BX8FgAV6BX8FegWBBYIFgwWEBYIFhAWFBYYFhwWIBYYFiAWJBYoFiwWEBYoFhAWMBY0FjgWPBY0FjwWQBZEFkgWPBZEFjwWTBZQFlQWPBZQFjwWWBZcFmAWZBZcFmQWaBZsFnAWdBZsFnQWeBZ8FmgWgBZ8FoAWcBaEFogWjBaEFowWkBaUFpgWnBaUFpwWoBakFqgWjBakFowWmBasFrAWtBasFrQWuBa8FsAWxBa8FsQWyBbMFtAW1BbMFtQWwBbYFtwW4BbYFuAW5BboFuwW4BboFuAW8Bb0FuQW4Bb0FuAW+Bb8FwAWTBb8FkwVxBcEFwgXDBcEFwwXEBcUFxgWABcUFgAXHBcgFyQXKBcgFygXLBXwFzAWLBXwFiwXNBX0FzgXPBX0FzwXQBdEF0gWWBdEFlgWHBYcF0wXUBYcF1AXVBdYF1wXYBdYF2AXZBZgFuQXaBZgF2gXbBdwF3QXeBdwF3gXfBeAF4QXiBeAF4gWfBaUF4wXkBaUF5AXlBaYF5gWrBaYFqwXnBeMF6AXpBeMF6QWwBeoFvgXrBeoF6wXsBe0F7gXvBe0F7wXwBXUF8QXyBXUF8gXzBXgF9AX1BXgF9QV+BX4F9gWpBX4FqQX3BYIF+AX5BYIF+QX6BfsF/AX9BfsF/QX+Bf8FAAa8Bf8FvAWQBQEGAgYDBgEGAwYEBo0FtgUFBo0FBQZuBQYGBwYIBgYGCAYJBgoGCwYMBgoGDAYNBg4GDwYQBg4GEAYRBhIGEwa6BRIGugWUBRQGFQYWBhQGFgYXBhgGGQYaBhgGGgYbBhkGHAYdBhkGHQYaBhwGHgYfBhwGHwYdBh4GIAYhBh4GIQYfBiAGIgYjBiAGIwYhBiIGGAYbBiIGGwYjBiQGJQYmBiYGJwYoBigGKQYkBiYGKAYkBioGKwYsBiwGLQYuBi4GLwYqBiwGLgYqBjAGMQYyBjAGMgYzBjEGNAY1BjEGNQYyBjQGNgY3BjQGNwY1BjYGOAY5BjYGOQY3BjgGOgY7BjgGOwY5BjoGMAYzBjoGMwY7BjwGPQY+Bj4GPwZABkAGQQY8Bj4GQAY8BkIGQwZEBkQGRQZGBkYGRwZCBkQGRgZCBkgGSQZKBkgGSgZLBkkGTAZNBkkGTQZKBkwGTgZPBkwGTwZNBk4GUAZRBk4GUQZPBlAGUgZTBlAGUwZRBlIGSAZLBlIGSwZTBlQGVQZWBlYGVwZYBlgGWQZUBlYGWAZUBloGWwZcBlwGXQZeBl4GXwZaBlwGXgZaBmAGYQZiBmAGYgZjBmEGZAZlBmEGZQZiBmQGZgZnBmQGZwZlBmYGaAZpBmYGaQZnBmgGagZrBmgGawZpBmoGYAZjBmoGYwZrBmwGbQZuBm4GbwZwBnAGcQZsBm4GcAZsBnIGcwZ0BnQGdQZ2BnYGdwZyBnQGdgZyBngGeQZ6BngGegZ7BnkGfAZ9BnkGfQZ6BnwGfgZ/BnwGfwZ9Bn4GgAaBBn4GgQZ/BoAGggaDBoAGgwaBBoIGeAZ7BoIGewaDBoQGhQaGBoYGhwaIBogGiQaEBoYGiAaEBooGiwaMBowGjQaOBo4GjwaKBowGjgaKBpAGkQaSBpAGkgaTBpEGlAaVBpEGlQaSBpQGlgaXBpQGlwaVBpYGmAaZBpYGmQaXBpgGmgabBpgGmwaZBpoGkAaTBpoGkwabBpwGnQaeBp4GnwagBqAGoQacBp4GoAacBqIGowakBqQGpQamBqYGpwaiBqQGpgaiBqgGqQaqBqgGqgarBqkGrAatBqkGrQaqBqwGrgavBqwGrwatBq4GsAaxBq4GsQavBrAGsgazBrAGswaxBrIGqAarBrIGqwazBrQGtQa2BrYGtwa4BrgGuQa0BrYGuAa0BroGuwa8BrwGvQa+Br4Gvwa6BrwGvga6BsAGwQbCBsAGwgbDBsEGxAbFBsEGxQbCBsQGxgbHBsQGxwbFBsYGyAbJBsYGyQbHBsgGygbLBsgGywbJBsoGwAbDBsoGwwbLBsMGwgbMBsMGzAbNBsIGxQbOBsIGzgbMBsUGxwbPBsUGzwbOBscGyQbQBscG0AbPBskGywbRBskG0QbQBssGwwbNBssGzQbRBs0GzAbSBs0G0gbTBswGzgbUBswG1AbSBs4GzwbVBs4G1QbUBs8G0AbWBs8G1gbVBtAG0QbXBtAG1wbWBtEGzQbTBtEG0wbXBtMG0gbYBtMG2AbZBtIG1AbaBtIG2gbYBtQG1QbbBtQG2wbaBtUG1gbcBtUG3AbbBtYG1wbdBtYG3QbcBtcG0wbZBtcG2QbdBtkG2AbeBtkG3gbfBtgG2gbgBtgG4AbeBtoG2wbhBtoG4QbgBtsG3AbiBtsG4gbhBtwG3QbjBtwG4wbiBt0G2QbfBt0G3wbjBt8G3gbkBt8G5AblBt4G4AbmBt4G5gbkBuAG4QbnBuAG5wbmBuEG4gboBuEG6AbnBuIG4wbpBuIG6QboBuMG3wblBuMG5QbpBuUG5AbqBuUG6gbrBuQG5gbsBuQG7AbqBuYG5wbtBuYG7QbsBucG6AbuBucG7gbtBugG6QbvBugG7wbuBukG5QbrBukG6wbvBusG6gbwBusG8AbxBuoG7AbyBuoG8gbwBuwG7QbzBuwG8wbyBu0G7gb0Bu0G9AbzBu4G7wb1Bu4G9Qb0Bu8G6wbxBu8G8Qb1BvEG8Ab2BvEG9gb3BvAG8gb4BvAG+Ab2BvIG8wb5BvIG+Qb4BvMG9Ab6BvMG+gb5BvQG9Qb7BvQG+wb6BvUG8Qb3BvUG9wb7BvcG9gb8BvcG/Ab9BvYG+Ab+BvYG/gb8BvgG+Qb/BvgG/wb+BvkG+gYAB/kGAAf/BvoG+wYBB/oGAQcAB/sG9wb9BvsG/QYBB/0G/AYCB/0GAgcDB/wG/gYEB/wGBAcCB/4G/wYFB/4GBQcEB/8GAAcGB/8GBgcFBwAHAQcHBwAHBwcGBwEH/QYDBwEHAwcHBwMHAgcIBwMHCAcJBwIHBAcKBwIHCgcIBwQHBQcLBwQHCwcKBwUHBgcMBwUHDAcLBwYHBwcNBwYHDQcMBwcHAwcJBwcHCQcNB8EGwAbKBsoGyAbGBsYGxAbBBsoGxgbBBg0HCQcIBwgHCgcLBwsHDAcNBwgHCwcNBw4HDwcQBw4HEAcRBw8HEgcTBw8HEwcQBxIHFAcVBxIHFQcTBxQHFgcXBxQHFwcVBxYHGAcZBxYHGQcXBxgHDgcRBxgHEQcZBxEHEAcaBxEHGgcbBxAHEwccBxAHHAcaBxMHFQcdBxMHHQccBxUHFwceBxUHHgcdBxcHGQcfBxcHHwceBxkHEQcbBxkHGwcfBxsHGgcgBxsHIAchBxoHHAciBxoHIgcgBxwHHQcjBxwHIwciBx0HHgckBx0HJAcjBx4HHwclBx4HJQckBx8HGwchBx8HIQclByEHIAcmByEHJgcnByAHIgcoByAHKAcmByIHIwcpByIHKQcoByMHJAcqByMHKgcpByQHJQcrByQHKwcqByUHIQcnByUHJwcrBycHJgcsBycHLActByYHKAcuByYHLgcsBygHKQcvBygHLwcuBykHKgcwBykHMAcvByoHKwcxByoHMQcwBysHJwctBysHLQcxBy0HLAcyBy0HMgczBywHLgc0BywHNAcyBy4HLwc1By4HNQc0By8HMAc2By8HNgc1BzAHMQc3BzAHNwc2BzEHLQczBzEHMwc3BzMHMgc4BzMHOAc5BzIHNAc6BzIHOgc4BzQHNQc7BzQHOwc6BzUHNgc8BzUHPAc7BzYHNwc9BzYHPQc8BzcHMwc5BzcHOQc9BzkHOAc+BzkHPgc/BzgHOgdABzgHQAc+BzoHOwdBBzoHQQdABzsHPAdCBzsHQgdBBzwHPQdDBzwHQwdCBz0HOQc/Bz0HPwdDBz8HPgdEBz8HRAdFBz4HQAdGBz4HRgdEB0AHQQdHB0AHRwdGB0EHQgdIB0EHSAdHB0IHQwdJB0IHSQdIB0MHPwdFB0MHRQdJB0UHRAdKB0UHSgdLB0QHRgdMB0QHTAdKB0YHRwdNB0YHTQdMB0cHSAdOB0cHTgdNB0gHSQdPB0gHTwdOB0kHRQdLB0kHSwdPB0sHSgdQB0sHUAdRB0oHTAdSB0oHUgdQB0wHTQdTB0wHUwdSB00HTgdUB00HVAdTB04HTwdVB04HVQdUB08HSwdRB08HUQdVB1EHUAdWB1EHVgdXB1AHUgdYB1AHWAdWB1IHUwdZB1IHWQdYB1MHVAdaB1MHWgdZB1QHVQdbB1QHWwdaB1UHUQdXB1UHVwdbBw8HDgcYBxgHFgcUBxQHEgcPBxgHFAcPB1sHVwdWB1YHWAdZB1kHWgdbB1YHWQdbB1wHXQdeB1wHXgdfB10HYAdhB10HYQdeB2AHYgdjB2AHYwdhB2IHZAdlB2IHZQdjB2QHZgdnB2QHZwdlB2YHXAdfB2YHXwdnB18HXgdoB18HaAdpB14HYQdqB14HagdoB2EHYwdrB2EHawdqB2MHZQdsB2MHbAdrB2UHZwdtB2UHbQdsB2cHXwdpB2cHaQdtB2kHaAduB2kHbgdvB2gHagdwB2gHcAduB2oHawdxB2oHcQdwB2sHbAdyB2sHcgdxB2wHbQdzB2wHcwdyB20HaQdvB20HbwdzB28Hbgd0B28HdAd1B24HcAd2B24Hdgd0B3AHcQd3B3AHdwd2B3EHcgd4B3EHeAd3B3IHcwd5B3IHeQd4B3MHbwd1B3MHdQd5B3UHdAd6B3UHegd7B3QHdgd8B3QHfAd6B3YHdwd9B3YHfQd8B3cHeAd+B3cHfgd9B3gHeQd/B3gHfwd+B3kHdQd7B3kHewd/B3sHegeAB3sHgAeBB3oHfAeCB3oHggeAB3wHfQeDB3wHgweCB30HfgeEB30HhAeDB34HfweFB34HhQeEB38HeweBB38HgQeFB4EHgAeGB4EHhgeHB4AHggeIB4AHiAeGB4IHgweJB4IHiQeIB4MHhAeKB4MHigeJB4QHhQeLB4QHiweKB4UHgQeHB4UHhweLB4cHhgeMB4cHjAeNB4YHiAeOB4YHjgeMB4gHiQePB4gHjweOB4kHigeQB4kHkAePB4oHiweRB4oHkQeQB4sHhweNB4sHjQeRB40HjAeSB40HkgeTB4wHjgeUB4wHlAeSB44HjweVB44HlQeUB48HkAeWB48HlgeVB5AHkQeXB5AHlweWB5EHjQeTB5EHkweXB5MHkgeYB5MHmAeZB5IHlAeaB5IHmgeYB5QHlQebB5QHmweaB5UHlgecB5UHnAebB5YHlwedB5YHnQecB5cHkweZB5cHmQedB5kHmAeeB5kHngefB5gHmgegB5gHoAeeB5oHmwehB5oHoQegB5sHnAeiB5sHogehB5wHnQejB5wHoweiB50HmQefB50HnwejB58HngekB58HpAelB54HoAemB54HpgekB6AHoQenB6AHpwemB6EHogeoB6EHqAenB6IHowepB6IHqQeoB6MHnwelB6MHpQepB10HXAdmB2YHZAdiB2IHYAddB2YHYgddB6kHpQekB6QHpgenB6cHqAepB6QHpwepB6oHqwesB6oHrAetB6sHrgevB6sHrwesB64HsAexB64HsQevB7AHsgezB7AHswexB7IHtAe1B7IHtQezB7QHqgetB7QHrQe1B60HrAe2B60Htge3B6wHrwe4B6wHuAe2B68HsQe5B68HuQe4B7EHswe6B7EHuge5B7MHtQe7B7MHuwe6B7UHrQe3B7UHtwe7B7cHtge8B7cHvAe9B7YHuAe+B7YHvge8B7gHuQe/B7gHvwe+B7kHugfAB7kHwAe/B7oHuwfBB7oHwQfAB7sHtwe9B7sHvQfBB70HvAfCB70HwgfDB7wHvgfEB7wHxAfCB74HvwfFB74HxQfEB78HwAfGB78HxgfFB8AHwQfHB8AHxwfGB8EHvQfDB8EHwwfHB8MHwgfIB8MHyAfJB8IHxAfKB8IHygfIB8QHxQfLB8QHywfKB8UHxgfMB8UHzAfLB8YHxwfNB8YHzQfMB8cHwwfJB8cHyQfNB8kHyAfOB8kHzgfPB8gHygfQB8gH0AfOB8oHywfRB8oH0QfQB8sHzAfSB8sH0gfRB8wHzQfTB8wH0wfSB80HyQfPB80HzwfTB88HzgfUB88H1AfVB84H0AfWB84H1gfUB9AH0QfXB9AH1wfWB9EH0gfYB9EH2AfXB9IH0wfZB9IH2QfYB9MHzwfVB9MH1QfZB9UH1AfaB9UH2gfbB9QH1gfcB9QH3AfaB9YH1wfdB9YH3QfcB9cH2AfeB9cH3gfdB9gH2QffB9gH3wfeB9kH1QfbB9kH2wffB9sH2gfgB9sH4AfhB9oH3AfiB9oH4gfgB9wH3QfjB9wH4wfiB90H3gfkB90H5AfjB94H3wflB94H5QfkB98H2wfhB98H4QflB+EH4AfmB+EH5gfnB+AH4gfoB+AH6AfmB+IH4wfpB+IH6QfoB+MH5AfqB+MH6gfpB+QH5QfrB+QH6wfqB+UH4QfnB+UH5wfrB+cH5gfsB+cH7AftB+YH6AfuB+YH7gfsB+gH6QfvB+gH7wfuB+kH6gfwB+kH8AfvB+oH6wfxB+oH8QfwB+sH5wftB+sH7QfxB+0H7AfyB+0H8gfzB+wH7gf0B+wH9AfyB+4H7wf1B+4H9Qf0B+8H8Af2B+8H9gf1B/AH8Qf3B/AH9wf2B/EH7QfzB/EH8wf3B6sHqge0B7QHsgewB7AHrgerB7QHsAerB/cH8wfyB/IH9Af1B/UH9gf3B/IH9Qf3B/gH+Qf6B/gH+gf7B/kH/Af9B/kH/Qf6B/wH/gf/B/wH/wf9B/4HAAgBCP4HAQj/BwAIAggDCAAIAwgBCAIIBAgFCAIIBQgDCAQIBggHCAQIBwgFCAYICAgJCAYICQgHCAgICggLCAgICwgJCAoIDAgNCAoIDQgLCAwI+Af7BwwI+wcNCA4IDwgQCBAIEQgSCBIIEwgUCBQIFQgWCBYIFwgYCBgIDggQCBAIEggUCBQIFggYCBAIFAgYCBkIGggbCBsIHAgdCB0IHggfCB8IIAghCCEIIggjCCMIGQgbCBsIHQgfCB8IIQgjCBsIHwgjCCQIJQgmCCQIJggnCCUIKAgpCCUIKQgmCCgIKggrCCgIKwgpCCoILAgtCCoILQgrCCwILggvCCwILwgtCC4IMAgxCC4IMQgvCDAIMggzCDAIMwgxCDIINAg1CDIINQgzCDQINgg3CDQINwg1CDYIOAg5CDYIOQg3CDgIJAgnCDgIJwg5CDoIOwg8CDwIPQg+CD4IPwhACEAIQQhCCEIIQwhECEQIOgg8CDwIPghACEAIQghECDwIQAhECEUIRghHCEcISAhJCEkISghLCEsITAhNCE0ITghPCE8IRQhHCEcISQhLCEsITQhPCEcISwhPCFAIUQhSCFAIUghTCFEIVAhVCFEIVQhSCFQIVghXCFQIVwhVCFYIWAhZCFYIWQhXCFgIWghbCFgIWwhZCFoIXAhdCFoIXQhbCFwIXghfCFwIXwhdCF4IYAhhCF4IYQhfCGAIYghjCGAIYwhhCGIIZAhlCGIIZQhjCGQIZghnCGQIZwhlCGYIUAhTCGYIUwhnCGgIaQhqCGoIawhsCGwIbQhuCG4IbwhwCHAIcQhyCHIIcwhoCGgIaghsCGwIbghwCHAIcghoCGwIcAhoCHQIdQh2CHYIdwh4CHgIeQh6CHoIewh8CHwIfQh+CH4Ifwh0CHQIdgh4CHgIegh8CHwIfgh0CHgIfAh0CIAIgQiCCIAIggiDCIEIhAiFCIEIhQiCCIQIhgiHCIQIhwiFCIYIiAiJCIYIiQiHCIgIigiLCIgIiwiJCIoIjAiNCIoIjQiLCIwIjgiPCIwIjwiNCI4IkAiRCI4IkQiPCJAIkgiTCJAIkwiRCJIIlAiVCJIIlQiTCJQIlgiXCJQIlwiVCJYIgAiDCJYIgwiXCJgImQiaCJoImwicCJwInQieCJ4InwigCKAIoQiiCKIIowiYCJgImgicCJwIngigCKAIogiYCJwIoAiYCKQIpQimCKYIpwioCKgIqQiqCKoIqwisCKwIrQiuCK4IrwikCKQIpgioCKgIqgisCKwIrgikCKgIrAikCLAIsQiyCLAIsgizCLEItAi1CLEItQiyCLQItgi3CLQItwi1CLYIuAi5CLYIuQi3CLgIugi7CLgIuwi5CLoIvAi9CLoIvQi7CLwIvgi/CLwIvwi9CL4IwAjBCL4IwQi/CMAIwgjDCMAIwwjBCMIIxAjFCMIIxQjDCMQIxgjHCMQIxwjFCMYIsAizCMYIswjHCMgIyQjKCMoIywjMCMwIzQjOCM4IzwjQCNAI0QjSCNII0wjICMgIygjMCMwIzgjQCNAI0gjICMwI0AjICNQI1QjWCNYI1wjYCNgI2QjaCNoI2wjcCNwI3QjeCN4I3wjUCNQI1gjYCNgI2gjcCNwI3gjUCNgI3AjUCOAI4QjiCOAI4gjjCOQI5QjmCOQI5gjnCOgI6QjqCOgI6gjrCOwI7QjuCOwI7gjvCPAI8QjyCPAI8gjzCPQI9Qj2CPQI9gj3CPgI+Qj6CPgI+gj7CPwI/Qj+CPwI/gj/CAAJAQkCCQAJAgkDCQQJBQkGCQQJBgkHCQMJCAkJCQMJCQkKCQsJBgkMCQsJDAn9CA0JDgkPCQ0JDwkQCREJEgkTCREJEwkUCRUJFgkXCRUJFwkYCRkJGgkbCRkJGwkcCR0JHgkfCR0JHwkgCSEJIgkjCSEJIwkkCSUJJgknCSUJJwkoCSkJKgkrCSkJKwksCS0JLgkvCS0JLwkwCTEJMgkzCTEJMwk0CTUJNgk3CTUJNwk4CTkJOgk7CTkJOwk8CT0JPgk/CT0JPwlACUEJQglDCUEJQwlECUUJRglHCUUJRwlICUkJSglLCUkJSwlMCU0JTglPCU0JTwlQCVEJUglTCVEJUwlUCVUJVglXCVUJVwlYCVkJWglbCVkJWwlcCV0JXglfCV0JXwlgCWEJYgljCWEJYwlkCWUJZglnCWUJZwloCWkJaglrCWkJawlaCWwJbQluCWwJbglvCXAJcQlyCXAJcglzCXQJdQl2CXQJdgl3CXgJeQl6CXgJegl7CXwJfQl+CXwJfgl/CYAJgQmCCYAJggmDCYQJhQmGCYQJhgmHCYgJiQmKCYgJigmLCYwJjQmOCYwJjgmPCZAJkQmSCZAJkgmTCZQJlQmWCZQJlgmXCZgJmQmKCZgJigmJCZoJmwmcCZoJnAmdCZ4JnwmgCZ4JoAmhCaIJowmkCaIJpAmlCaYJpwmoCaYJqAmpCaoJqwmsCaoJrAmtCa4JrwmwCa4JsAmxCbIJswm0CbIJtAm1CbYJtwm4CbYJuAmnCbkJugm7CbkJuwm8Cb0Jvgm/Cb0JvwnACcEJwgnDCcEJwwnECcUJxgnHCcUJxwnICckJygnLCckJywnMCc0JzgnPCc0JzwnQCdEJ0gnTCdEJ0wnUCdUJ1gnXCdUJ1wnYCdkJ2gnbCdkJ2wncCd0J3gnfCd0J3wngCeEJ4gnjCeEJ4wnkCeUJ5gnnCeUJ5wnoCekJ6gnrCekJ6wnsCe0J7gnvCe0J7wnwCfEJ8gnzCfEJ8wn0CfUJ2AnXCfUJ1wn2CfcJ+An5CfcJ+Qn6CfsJ/An9CfsJ/Qn+Cf8JAAoBCv8JAQoCCgMKBAoFCgMKBQoGCgcKCAoJCgcKCQoKCgsKDAoNCgsKDQoOCg8KEAoRCg8KEQoSChMKFAoVChMKFQoWChcKGAoZChcKGQoaChsKHAodChsKHQoeChoKHwogChoKIAohCiIKHQojCiIKIwoUCiQKJQomCiQKJgonCigKKQoqCigKKgorCiwKLQouCiwKLgovCjAKMQoyCjAKMgozCjQKNQo2CjQKNgo3CjgKOQo6CjgKOgo7CjwKPQo+CjwKPgo/CkAKQQpCCkAKQgpDCkQKRQpGCkQKRgpHCkgKSQpKCkgKSgpLCkwKTQpOCkwKTgpPClAKUQpSClAKUgpTClQKVQpWClQKVgpXClgKWQpaClgKWgpbCvsIXAphCfsIYQldCl4KXwpgCl4KYAphCmIKYwpkCmIKZAplCmYKZwpoCmYKaAppCmoKawpsCmoKbAptCm4KbwpwCm4KcApxCnIKcwp0CnIKdAp1CiEJdgp3CiEJdwp4CnkKegp7CnkKewp8Cn0Kfgp/Cn0KfwqACk0JgQqCCk0JggqDCoQKhQqGCoQKhgqHCogKiQqKCogKigqLCowKjQqOCowKjgqPCpAKkQqSCpAKkgqbCZMKlAqVCpMKlQqWCpcKmAqZCpcKmQqaCpsKnArpCZsK6QmdCp4KnwqgCp4KoAqhCq4JogoSCq4JEgqjCqQKpQqmCqQKpgqnCqgKqQqqCqgKqgqrCgcKrAqtCgcKrQquCq8KsAqxCq8KsQqyCrMKtAq1CrMKtQq2CrcKuAokCrcKJAq5CroKuwq8CroKvAq9Cr4KvwrACr4KwArBCsIKwwo4CsIKOArECsUKxgrHCsUKxwrICskKygrLCskKywrMCgQJzQqlCQQJpQnOCs8K0ArRCs8K0QrSCtMK1ArVCtMK1QrWCtcK2ArZCtcK2QraCtsK3ArdCtsK3QreClgJ3wobClgJGwrgCuEK4grjCuEK4wrkCuUK5grnCuUK5wroCukK6grrCukK6wrsCu0K7grvCu0K7wrwCvEK8grJCfEKyQnzCowJ9Ar1CowJ9Qr2CvcK+Ar5CvcK+Qr6CvsK/Ar9CvsK/Qr+Cv8KAAsBC/8KAQsCCwMLBAsFCwMLBQsGCwcLCAsJCwcLCQsKCwsLDAsNCwsLDQsOCw8LEAsRCw8LEQsSCxMLFAsVCxMLFQsWCxcLGAsZCxcLGQsaCxsLHAsdCxsLHQseCxwLHwsgCxwLIAsdCx8LIQsiCx8LIgsgCyELIwskCyELJAsiCyMLJQsmCyMLJgskCyULJwsoCyULKAsmCycLKQsqCycLKgsoCykLKwssCykLLAsqCysLLQsuCysLLgssCy0LLwswCy0LMAsuCy8LMQsyCy8LMgswCzELMws0CzELNAsyCx4LHQs1Cx4LNQs2Cx0LIAs3Cx0LNws1CyALIgs4CyALOAs3CyILJAs5CyILOQs4CyQLJgs6CyQLOgs5CyYLKAs7CyYLOws6CygLKgs8CygLPAs7CyoLLAs9CyoLPQs8CywLLgs+CywLPgs9Cy4LMAs/Cy4LPws+CzALMgtACzALQAs/CzILNAtBCzILQQtACzYLNQtCCzYLQgtDCzULNwtECzULRAtCCzcLOAtFCzcLRQtECzgLOQtGCzgLRgtFCzkLOgtHCzkLRwtGCzoLOwtICzoLSAtHCzsLPAtJCzsLSQtICzwLPQtKCzwLSgtJCz0LPgtLCz0LSwtKCz4LPwtMCz4LTAtLCz8LQAtNCz8LTQtMC0ALQQtOC0ALTgtNC0MLQgtPC0MLTwtQC0ILRAtRC0ILUQtPC0QLRQtSC0QLUgtRC0ULRgtTC0ULUwtSC0YLRwtUC0YLVAtTC0cLSAtVC0cLVQtUC0gLSQtWC0gLVgtVC0kLSgtXC0kLVwtWC0oLSwtYC0oLWAtXC0sLTAtZC0sLWQtYC0wLTQtaC0wLWgtZC00LTgtbC00LWwtaC1ALTwtcC1ALXAtdC08LUQteC08LXgtcC1ELUgtfC1ELXwteC1ILUwtgC1ILYAtfC1MLVAthC1MLYQtgC1QLVQtiC1QLYgthC1ULVgtjC1ULYwtiC1YLVwtkC1YLZAtjC1cLWAtlC1cLZQtkC1gLWQtmC1gLZgtlC1kLWgtnC1kLZwtmC1oLWwtoC1oLaAtnC10LXAtpC10LaQtqC1wLXgtrC1wLawtpC14LXwtsC14LbAtrC18LYAttC18LbQtsC2ALYQtuC2ALbgttC2ELYgtvC2ELbwtuC2ILYwtwC2ILcAtvC2MLZAtxC2MLcQtwC2QLZQtyC2QLcgtxC2ULZgtzC2ULcwtyC2YLZwt0C2YLdAtzC2cLaAt1C2cLdQt0C2oLaQt2C2oLdgt3C2kLawt4C2kLeAt2C2sLbAt5C2sLeQt4C2wLbQt6C2wLegt5C20Lbgt7C20Lewt6C24Lbwt8C24LfAt7C28LcAt9C28LfQt8C3ALcQt+C3ALfgt9C3ELcgt/C3ELfwt+C3ILcwuAC3ILgAt/C3MLdAuBC3MLgQuAC3QLdQuCC3QLgguBC3cLdguDC3cLgwuEC3YLeAuFC3YLhQuDC3gLeQuGC3gLhguFC3kLeguHC3kLhwuGC3oLewuIC3oLiAuHC3sLfAuJC3sLiQuIC3wLfQuKC3wLiguJC30LfguLC30LiwuKC34LfwuMC34LjAuLC38LgAuNC38LjQuMC4ALgQuOC4ALjguNC4ELgguPC4ELjwuOC4QLgwuQC4QLkAuRC4MLhQuSC4MLkguQC4ULhguTC4ULkwuSC4YLhwuUC4YLlAuTC4cLiAuVC4cLlQuUC4gLiQuWC4gLlguVC4kLiguXC4kLlwuWC4oLiwuYC4oLmAuXC4sLjAuZC4sLmQuYC4wLjQuaC4wLmguZC40LjgubC40LmwuaC44LjwucC44LnAubC5ELkAudC5ELnQueC5ALkgufC5ALnwudC5ILkwugC5ILoAufC5MLlAuhC5MLoQugC5QLlQuiC5QLoguhC5ULlgujC5ULowuiC5YLlwukC5YLpAujC5cLmAulC5cLpQukC5gLmQumC5gLpgulC5kLmgunC5kLpwumC5oLmwuoC5oLqAunC5sLnAupC5sLqQuoC54LnQuqC54LqgurC50LnwusC50LrAuqC58LoAutC58LrQusC6ALoQuuC6ALrgutC6ELoguvC6ELrwuuC6ILowuwC6ILsAuvC6MLpAuxC6MLsQuwC6QLpQuyC6QLsguxC6ULpguzC6ULswuyC6YLpwu0C6YLtAuzC6cLqAu1C6cLtQu0C6gLqQu2C6gLtgu1C6sLqgu3C6sLtwu4C6oLrAu5C6oLuQu3C6wLrQu6C6wLugu5C60Lrgu7C60Luwu6C64Lrwu8C64LvAu7C68LsAu9C68LvQu8C7ALsQu+C7ALvgu9C7ELsgu/C7ELvwu+C7ILswvAC7ILwAu/C7MLtAvBC7MLwQvAC7QLtQvCC7QLwgvBC7ULtgvDC7ULwwvCC8QLxQvGC8QLxgvHC8cLxgvIC8cLyAvJC8kLyAvKC8kLygvLC8sLygvMC8sLzAvNC80LzAvOC80LzgvPC88LzgvQC88L0AvRC9EL0AvSC9EL0gvTC9ML0gvUC9ML1AvVC9UL1AvWC9UL1gvXC9cL1gvYC9cL2AvZC9kL2AvaC9kL2gvbC9sL2gvcC9sL3AvdC8UL3gvfC8UL3wvGC8YL3wvgC8YL4AvIC8gL4AvhC8gL4QvKC8oL4QviC8oL4gvMC8wL4gvjC8wL4wvOC84L4wvkC84L5AvQC9AL5AvlC9AL5QvSC9IL5QvmC9IL5gvUC9QL5gvnC9QL5wvWC9YL5wvoC9YL6AvYC9gL6AvpC9gL6QvaC9oL6QvqC9oL6gvcC94L6wvsC94L7AvfC98L7AvtC98L7QvgC+AL7QvuC+AL7gvhC+EL7gvvC+EL7wviC+IL7wvwC+IL8AvjC+ML8AvxC+ML8QvkC+QL8QvyC+QL8gvlC+UL8gvzC+UL8wvmC+YL8wv0C+YL9AvnC+cL9Av1C+cL9QvoC+gL9Qv2C+gL9gvpC+kL9gv3C+kL9wvqC+sL+Av5C+sL+QvsC+wL+Qv6C+wL+gvtC+0L+gv7C+0L+wvuC+4L+wv8C+4L/AvvC+8L/Av9C+8L/QvwC/AL/Qv+C/AL/gvxC/EL/gv/C/EL/wvyC/IL/wsADPILAAzzC/MLAAwBDPMLAQz0C/QLAQwCDPQLAgz1C/ULAgwDDPULAwz2C/YLAwwEDPYLBAz3C/gLBQwGDPgLBgz5C/kLBgwHDPkLBwz6C/oLBwwIDPoLCAz7C/sLCAwJDPsLCQz8C/wLCQwKDPwLCgz9C/0LCgwLDP0LCwz+C/4LCwwMDP4LDAz/C/8LDAwNDP8LDQwADAAMDQwODAAMDgwBDAEMDgwPDAEMDwwCDAIMDwwQDAIMEAwDDAMMEAwRDAMMEQwEDAUMEgwTDAUMEwwGDAYMEwwUDAYMFAwHDAcMFAwVDAcMFQwIDAgMFQwWDAgMFgwJDAkMFgwXDAkMFwwKDAoMFwwYDAoMGAwLDAsMGAwZDAsMGQwMDAwMGQwaDAwMGgwNDA0MGgwbDA0MGwwODA4MGwwcDA4MHAwPDA8MHAwdDA8MHQwQDBAMHQweDBAMHgwRDBIMHwwgDBIMIAwTDBMMIAwhDBMMIQwUDBQMIQwiDBQMIgwVDBUMIgwjDBUMIwwWDBYMIwwkDBYMJAwXDBcMJAwlDBcMJQwYDBgMJQwmDBgMJgwZDBkMJgwnDBkMJwwaDBoMJwwoDBoMKAwbDBsMKAwpDBsMKQwcDBwMKQwqDBwMKgwdDB0MKgwrDB0MKwweDB8MLAwtDB8MLQwgDCAMLQwuDCAMLgwhDCEMLgwvDCEMLwwiDCIMLwwwDCIMMAwjDCMMMAwxDCMMMQwkDCQMMQwyDCQMMgwlDCUMMgwzDCUMMwwmDCYMMww0DCYMNAwnDCcMNAw1DCcMNQwoDCgMNQw2DCgMNgwpDCkMNgw3DCkMNwwqDCoMNww4DCoMOAwrDCwMOQw6DCwMOgwtDC0MOgw7DC0MOwwuDC4MOww8DC4MPAwvDC8MPAw9DC8MPQwwDDAMPQw+DDAMPgwxDDEMPgw/DDEMPwwyDDIMPwxADDIMQAwzDDMMQAxBDDMMQQw0DDQMQQxCDDQMQgw1DDUMQgxDDDUMQww2DDYMQwxEDDYMRAw3DDcMRAxFDDcMRQw4DDkMRgxHDDkMRww6DDoMRwxIDDoMSAw7DDsMSAxJDDsMSQw8DDwMSQxKDDwMSgw9DD0MSgxLDD0MSww+DD4MSwxMDD4MTAw/DD8MTAxNDD8MTQxADEAMTQxODEAMTgxBDEEMTgxPDEEMTwxCDEIMTwxQDEIMUAxDDEMMUAxRDEMMUQxEDEQMUQxSDEQMUgxFDEYMUwxUDEYMVAxHDEcMVAxVDEcMVQxIDEgMVQxWDEgMVgxJDEkMVgxXDEkMVwxKDEoMVwxYDEoMWAxLDEsMWAxZDEsMWQxMDEwMWQxaDEwMWgxNDE0MWgxbDE0MWwxODE4MWwxcDE4MXAxPDE8MXAxdDE8MXQxQDFAMXQxeDFAMXgxRDFEMXgxfDFEMXwxSDFMMYAxhDFMMYQxUDFQMYQxiDFQMYgxVDFUMYgxjDFUMYwxWDFYMYwxkDFYMZAxXDFcMZAxlDFcMZQxYDFgMZQxmDFgMZgxZDFkMZgxnDFkMZwxaDFoMZwxoDFoMaAxbDFsMaAxpDFsMaQxcDFwMaQxqDFwMagxdDF0MagxrDF0MawxeDF4MawxsDF4MbAxfDBsLHgvFCxsLxQvECxwLGwvECxwLxAvHCx8LHAvHCx8LxwvJCyELHwvJCyELyQvLCyMLIQvLCyMLywvNCyULIwvNCyULzQvPCycLJQvPCycLzwvRCykLJwvRCykL0QvTCysLKQvTCysL0wvVCy0LKwvVCy0L1QvXCy8LLQvXCy8L1wvZCzELLwvZCzEL2QvbCzMLMQvbCzML2wvdCzQLMwvdCzQL3QvcCx4LNgveCx4L3gvFC0ELNAvcC0EL3AvqCzYLQwvrCzYL6wveC04LQQvqC04L6gv3C0MLUAv4C0ML+AvrC1sLTgv3C1sL9wsEDFALXQsFDFALBQz4C2gLWwsEDGgLBAwRDF0LagsSDF0LEgwFDHULaAsRDHULEQweDGoLdwsfDGoLHwwSDIILdQseDIILHgwrDHcLhAssDHcLLAwfDI8LggsrDI8LKww4DIQLkQs5DIQLOQwsDJwLjws4DJwLOAxFDJELngtGDJELRgw5DKkLnAtFDKkLRQxSDJ4LqwtTDJ4LUwxGDLYLqQtSDLYLUgxfDKsLuAtgDKsLYAxTDLgLtwthDLgLYQxgDLcLuQtiDLcLYgxhDLkLugtjDLkLYwxiDLoLuwtkDLoLZAxjDLsLvAtlDLsLZQxkDLwLvQtmDLwLZgxlDL0LvgtnDL0LZwxmDL4LvwtoDL4LaAxnDL8LwAtpDL8LaQxoDMALwQtqDMALagxpDMELwgtrDMELawxqDMMLtgtfDMMLXwxsDMILwwtsDMILbAxrDA=="],"tart":[1680,[-0.077653,0.001,-0.0775875],[0.1551537,0.0689987,0.155175],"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/mhsB1PlifMWw8prKo8ABTJrAACt2+f7D5bKayqPAAUGU2wHo90T6YrGymsqjwAFUVcAALjUKvgdmMprKo8ABVA/bAdC0fzfKsjKayqPAAV8RQAAhMna9COZymsqjwAF2y5sB83A29cqyMprKo8ABZg2AAChugXyI5nKayqPAAV5ImwHGK1k0IrGymsqjwAFZCsAAMyouu8dmMprKo8ABcgabAcgl2LJFsPKayqPAAVvJAAA7JQL7g+WymsqjwAFLRhsBwCArsJTvcprKo8ABRQiAAAAgAvt9pLKayqPAAXIGmwH32jrvJ+2ymsqjwAFbyQAABNr8un2kcprKo8ABXkibAfnUne5na/KayqPAAVkKwAAM1fk50eQymsqjwAF2y5sBzI/17cmqMprKo8ABZg2AABeRd7m/I3KayqPAAVQP2wHvS7XtwWgymsqjwAFfEUAAHs23uYni8prKo8ABQZTbAdcIne57pbKayqPAAVRVwAARyvk59eHymsqjwAF/mhsB6wa67x4jMprKo8ABTJrAABSJPLpGoTKayqPAAUggGwHERhSPQGAymsqjwAFIIAAAPch9RIBgMprKo8ABUGXbAesGhVDeIzKayqPAAUNlQAAUiQOFhqEymsqjwAFOq1sB1wiiUbulsprKo8ABe6oAABHKxwY14fKayqPAAXvwGwHvS4pSAWgymsqjwAFw7oAAHs2Ihkni8prKo8ABWXRbAcyPylIJqjKayqPAAWnyQAAXkUiGfyNymsqjwAFx91sB+dSiUadr8prKo8ABdvUAAAzVxwYR5DKayqPAAV35WwH32gVQ5+2ymsqjwAF0NsAABNrDhb2kcprKo8ABTj6wVwAgE5eT96CRRuPAAUp98FcKptDUJbiymsqjwAFIe7BXPe0J0T65MprKo8ABZXfwVwdzMY4DubKayqPAAVAzMFcct9HLQ7mymsqjwAFGbXBXP3t0iD65MprKo8ABUubwVwE91ISluLKayqPAAUggMFcFPoAAE/egkUbjwAF9GTBXAT3ru2W4sprKo8ABSZLwVz97S7f+uTKayqPAAX/M8Fcct+50g7mymsqjwAFqiDBXB3MOscO5sprKo8ABR4SwVz3tNm7+uTKayqPAAUXCcFcKpu9r5biymsqjwAFBwbBXACAsqFP3oJFG48ABRcJwVzVZGudRNDKayqPAAUeEsFcCEsHmyjEymsqjwAFqiDBXOIz85nHuMprKo8ABf8zwVyNIPOZSK3KayqPAAUmS8FcAhIHm9OgymsqjwAF9GTBXPsIa51TksprKo8ABSCAwVzrBbKhAYCCRRuPAAVLm8Fc+wiVYlOSymsqjwAFGbXBXAIS+WTToMprKo8ABUDMwVyNIA1mSK3KayqPAAWV38Fc4jMNZse4ymsqjwAFIe7BXAhL+WQoxMprKo8ABSn3wVzVZJViRNDKayqPAAWF/W96AID2WAknymsqjwAFYPpveuabRExTIsprKo8ABRrxb3pmtgVBqh/KayqPAAUq4m96LM5ENnUeymsqjwAFT85vegbiRit1HsprKo8ABYi2b3r28FAfqh/KayqPAAUHnG96PPpoEVMiymsqjwAFIIBvemH9AAAJJ8NnKY8ABThkb3o8+pjuUyLKayqPAAW3SW969vCw4KofymsqjwAF8TFvegbiutR1HsprKo8ABRYeb3oszrzJdR7KayqPAAUlD296Zrb7vqofymsqjwAF3wVveuabvLNTIsprKo8ABboCb3oAgAqnCSfDZymPAAXfBW96GWRUorszymsqjwAFJQ9veplJq5/6PsprKo8ABRYeb3rTMXaeu0nKayqPAAXxMW96+R12nrlUymsqjwAFt0lvegkPq5+vYMprKo8ABThkb3rDBVSil27KayqPAAUggG96ngIKp/9/w2cpjwAFB5xvesMFrF2XbsprKo8ABYi2b3oJD1Vgr2DKayqPAAVPzm96+R2KYblUymsqjwAFKuJvetMximG7ScprKo8ABRrxb3qZSVVg+j7KayqPAAVg+m96GWSsXbszymsqjwAF7PbbgQCAZRGabsZpKo8ABfHz24FumoQQt2vKayqPAAUo69uBibP9DsppyWoqjwAFAd3bgQ7K4wzUaMprKo8ABTHK24Hd3EcK1GjKayqPAAWrs9uBBOs4B8ppymsqjwAFj5rbgc3zxQO3a8prKo8ABSCA24HH9gAAmm7JaiqPAAWwZduBzfM7/LdrymsqjwAFlEzbgQTryPjKacprKo8ABQ4224Hd3Ln11GjHaSqPAAU/I9uBDsod89RoxmkqjwAFFxXbgYmzA/HKacprKo8ABU4M24Fumnzvt2vHaSqPAAVUCduBAICb7ppuymsqjwAFTgzbgZFluOt7b8prKo8ABRcV24F2TMvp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8FOcdEB6AAVP88N+456/IvBTnHRAegAFIvXAeyqkvyLwU5x0QHoABY7erQ9Msrtpvczqr2B6AAVK2rwULq/vatZ8uYtMegAFcOuefBS572rWfKR6Q3oABbPvj3cyvLtpvczytWN6AAXT1ccWrbIhoC42vY1NegAF+eapfpK8IaAuNpx0QHoABVTX+xLzt3jMfQO2iEp6AAV66N162cF4zH0DnXVAegAFudyXDri3yCgl5PK1Y3oABd/teXaewcgoJeTytWN6AAVK2rwULq+80Pids4VJegAFjt6tD0yyvND4ndKdVnoABbnclw64t7zQ+J3cpVp6AAVU1/sS87e80PidrYFHegAF09XHFq2yvND4nbaIS3oABd/teXaewfcdu1DytWN6AAWz7493Mrz3HbtQ8rVjegAFcOuefBS59x27UJx0QHoABfnmqX6SvPcdu1CcdEB6AAV66N162cH3HbtQnHRAegAFNs5aECHI7G3J1OOpXXoABR3KahXNxLpmU3bAj096AAUd2E19zdK6ZlN2p31EegAFN9w8eCHW7G3J1OOqXXoABVfFhRb0x8adtTfEklB6AAVX02d+89XGnbU3nHRAegAFfcYkEjrNH8ew/Kl+RXoABX3UBno62x/HsPycdUB6AAX5y1QOV803JTvi8rVjegAF+dk2dlbbNyU74vK1Y3oABR3KahXNxLPPKJixhEl6AAU2zloQIcizzyiY2qNZegAF+ctUDlfNs88omOOqXXoABX3GJBI6zbPPKJiofkV6AAVXxYUW9MezzyiYs4ZJegAF+dk2dlbbJxiyT/K1Y3oABTfcPHgh1icYsk/ytWN6AAUd2E19zdInGLJPnHRAegAFV9NnfvPVJxiyT5x0QHoABX3UBno62ycYsk+cdEB6AAXXuBIRC9m9cmXf2qNZegAF8LT1FXHV+WN8cMGQT3oABda+2H2W5vljfHCle0R6AAW9wvR4MOq9cmXf4qldegAF368kFiXYmZqZOb6OTnoABca5Bn5K6ZmamTmcdEB6AAWmsFwRbN1MxNj2o3pDegAFjLo/eZHuTMTY9tqjWXoABTG2Og763YghMeHytWN6AAUXwB12H++IITHh8rVjegAF8LT1FXHVvNBOka+DSHoABde4EhEL2bzQTpHRnFZ6AAUxtjoO+t280E6R46pdegAFprBcEWzdvNBOkaV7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CgALAA8ACgAPAA4ACwAJAA0ACwANAA8ADQAMABAADQAQABEADAAOABIADAASABAADgAPABMADgATABIADwANABEADwARABMAEQAQABQAEQAUABUAEAASABYAEAAWABQAEgATABcAEgAXABYAEwARABUAEwAVABcAFQAUABgAFQAYABkAFAAWABoAFAAaABgAFgAXABsAFgAbABoAFwAVABkAFwAZABsAGQAYABwAGQAcAB0AGAAaAB4AGAAeABwAGgAbAB8AGgAfAB4AGwAZAB0AGwAdAB8AHQAcAAEAHQABAAAAHAAeAAQAHAAEAAEAHgAfAAYAHgAGAAQAHwAdAAAAHwAAAAYAIAAhACIAIAAiACMAIQAkACUAIQAlACIAJAAmACcAJAAnACUAJgAgACMAJgAjACcAIwAiACgAIwAoACkAIgAlACoAIgAqACgAJQAnACsAJQArACoAJwAjACkAJwApACsAKQAoACwAKQAsAC0AKAAqAC4AKAAuACwAKgArAC8AKgAvAC4AKwApAC0AKwAtAC8ALQAsADAALQAwADEALAAuADIALAAyADAALgAvADMALgAzADIALwAtADEALwAxADMAMQAwADQAMQA0ADUAMAAyADYAMAA2ADQAMgAzADcAMgA3ADYAMwAxADUAMwA1ADcANQA0ADgANQA4ADkANAA2ADoANAA6ADgANgA3ADsANgA7ADoANwA1ADkANwA5ADsAOQA4ADwAOQA8AD0AOAA6AD4AOAA+ADwAOgA7AD8AOgA/AD4AOwA5AD0AOwA9AD8APQA8ACEAPQAhACAAPAA+ACQAPAAkACEAPgA/ACYAPgAmACQAPwA9ACAAPwAgACYAQABBAEIAQABCAEMAQQBEAEUAQQBFAEIARABGAEcARABHAEUARgBAAEMARgBDAEcAQwBCAEgAQwBIAEkAQgBFAEoAQgBKAEgARQBHAEsARQBLAEoARwBDAEkARwBJAEsASQBIAEwASQBMAE0ASABKAE4ASABOAEwASgBLAE8ASgBPAE4ASwBJAE0ASwBNAE8ATQBMAFAATQBQAFEATABOAFIATABSAFAATgBPAFMATgBTAFIATwBNAFEATwBRAFMAUQBQAFQAUQBUAFUAUABSAFYAUABWAFQAUgBTAFcAUgBXAFYAUwBRAFUAUwBVAFcAVQBUAFgAVQBYAFkAVABWAFoAVABaAFgAVgBXAFsAVgBbAFoAVwBVAFkAVwBZAFsAWQBYAFwAWQBcAF0AWABaAF4AWABeAFwAWgBbAF8AWgBfAF4AWwBZAF0AWwBdAF8AXQBcAEEAXQBBAEAAXABeAEQAXABEAEEAXgBfAEYAXgBGAEQAXwBdAEAAXwBAAEYAYABhAGIAYABiAGMAYQBkAGUAYQBlAGIAZABmAGcAZABnAGUAZgBgAGMAZgBjAGcAYwBiAGgAYwBoAGkAYgBlAGoAYgBqAGgAZQBnAGsAZQBrAGoAZwBjAGkAZwBpAGsAaQBoAGwAaQBsAG0AaABqAG4AaABuAGwAagBrAG8AagBvAG4AawBpAG0AawBtAG8AbQBsAHAAbQBwAHEAbABuAHIAbAByAHAAbgBvAHMAbgBzAHIAbwBtAHEAbwBxAHMAcQBwAHQAcQB0AHUAcAByAHYAcAB2AHQAcgBzAHcAcgB3AHYAcwBxAHUAcwB1AHcAdQB0AHgAdQB4AHkAdAB2AHoAdAB6AHgAdgB3AHsAdgB7AHoAdwB1AHkAdwB5AHsAeQB4AHwAeQB8AH0AeAB6AH4AeAB+AHwAegB7AH8AegB/AH4AewB5AH0AewB9AH8AfQB8AGEAfQBhAGAAfAB+AGQAfABkAGEAfgB/AGYAfgBmAGQAfwB9AGAAfwBgAGYAgACBAIIAgACCAIMAgQCEAIUAgQCFAIIAhACGAIcAhACHAIUAhgCAAIMAhgCDAIcAgwCCAIgAgwCIAIkAggCFAIoAggCKAIgAhQCHAIsAhQCLAIoAhwCDAIkAhwCJAIsAiQCIAIwAiQCMAI0AiACKAI4AiACOAIwAigCLAI8AigCPAI4AiwCJAI0AiwCNAI8AjQCMAJAAjQCQAJEAjACOAJIAjACSAJAAjgCPAJMAjgCTAJIAjwCNAJEAjwCRAJMAkQCQAJQAkQCUAJUAkACSAJYAkACWAJQAkgCTAJcAkgCXAJYAkwCRAJUAkwCVAJcAlQCUAJgAlQCYAJkAlACWAJoAlACaAJgAlgCXAJsAlgCbAJoAlwCVAJkAlwCZAJsAmQCYAJwAmQCcAJ0AmACaAJ4AmACeAJwAmgCbAJ8AmgCfAJ4AmwCZAJ0AmwCdAJ8AnQCcAIEAnQCBAIAAnACeAIQAnACEAIEAngCfAIYAngCGAIQAnwCdAIAAnwCAAIYAoAChAKIAoACiAKMAoQCkAKUAoQClAKIApACmAKcApACnAKUApgCgAKMApgCjAKcAowCiAKgAowCoAKkAogClAKoAogCqAKgApQCnAKsApQCrAKoApwCjAKkApwCpAKsAqQCoAKwAqQCsAK0AqACqAK4AqACuAKwAqgCrAK8AqgCvAK4AqwCpAK0AqwCtAK8ArQCsALAArQCwALEArACuALIArACyALAArgCvALMArgCzALIArwCtALEArwCxALMAsQCwALQAsQC0ALUAsACyALYAsAC2ALQAsgCzALcAsgC3ALYAswCxALUAswC1ALcAtQC0ALgAtQC4ALkAtAC2ALoAtAC6ALgAtgC3ALsAtgC7ALoAtwC1ALkAtwC5ALsAuQC4ALwAuQC8AL0AuAC6AL4AuAC+ALwAugC7AL8AugC/AL4AuwC5AL0AuwC9AL8AvQC8AKEAvQChAKAAvAC+AKQAvACkAKEAvgC/AKYAvgCmAKQAvwC9AKAAvwCgAKYAwADBAMIAwADCAMMAwQDEAMUAwQDFAMIAxADGAMcAxADHAMUAxgDAAMMAxgDDAMcAwwDCAMgAwwDIAMkAwgDFAMoAwgDKAMgAxQDHAMsAxQDLAMoAxwDDAMkAxwDJAMsAyQDIAMwAyQDMAM0AyADKAM4AyADOAMwAygDLAM8AygDPAM4AywDJAM0AywDNAM8AzQDMANAAzQDQANEAzADOANIAzADSANAAzgDPANMAzgDTANIAzwDNANEAzwDRANMA0QDQANQA0QDUANUA0ADSANYA0ADWANQA0gDTANcA0gDXANYA0wDRANUA0wDVANcA1QDUANgA1QDYANkA1ADWANoA1ADaANgA1gDXANsA1gDbANoA1wDVANkA1wDZANsA2QDYANwA2QDcAN0A2ADaAN4A2ADeANwA2gDbAN8A2gDfAN4A2wDZAN0A2wDdAN8A3QDcAMEA3QDBAMAA3ADeAMQA3ADEAMEA3gDfAMYA3gDGAMQA3wDdAMAA3wDAAMYA4ADhAOIA4ADiAOMA4QDkAOUA4QDlAOIA5ADmAOcA5ADnAOUA5gDgAOMA5gDjAOcA4wDiAOgA4wDoAOkA4gDlAOoA4gDqAOgA5QDnAOsA5QDrAOoA5wDjAOkA5wDpAOsA6QDoAOwA6QDsAO0A6ADqAO4A6ADuAOwA6gDrAO8A6gDvAO4A6wDpAO0A6wDtAO8A7QDsAPAA7QDwAPEA7ADuAPIA7ADyAPAA7gDvAPMA7gDzAPIA7wDtAPEA7wDxAPMA8QDwAPQA8QD0APUA8ADyAPYA8AD2APQA8gDzAPcA8gD3APYA8wDxAPUA8wD1APcA9QD0APgA9QD4APkA9AD2APoA9AD6APgA9gD3APsA9gD7APoA9wD1APkA9wD5APsA+QD4APwA+QD8AP0A+AD6AP4A+AD+APwA+gD7AP8A+gD/AP4A+wD5AP0A+wD9AP8A/QD8AOEA/QDhAOAA/AD+AOQA/ADkAOEA/gD/AOYA/gDmAOQA/wD9AOAA/wDgAOYAAAEBAQIBAAECAQMBAQEEAQUBAQEFAQIBBAEGAQcBBAEHAQUBBgEAAQMBBgEDAQcBAwECAQgBAwEIAQkBAgEFAQoBAgEKAQgBBQEHAQsBBQELAQoBBwEDAQkBBwEJAQsBCQEIAQwBCQEMAQ0BCAEKAQ4BCAEOAQwBCgELAQ8BCgEPAQ4BCwEJAQ0BCwENAQ8BDQEMARABDQEQAREBDAEOARIBDAESARABDgEPARMBDgETARIBDwENAREBDwERARMBEQEQARQBEQEUARUBEAESARYBEAEWARQBEgETARcBEgEXARYBEwERARUBEwEVARcBFQEUARgBFQEYARkBFAEWARoBFAEaARgBFgEXARsBFgEbARoBFwEVARkBFwEZARsBGQEYARwBGQEcAR0BGAEaAR4BGAEeARwBGgEbAR8BGgEfAR4BGwEZAR0BGwEdAR8BHQEcAQEBHQEBAQABHAEeAQQBHAEEAQEBHgEfAQYBHgEGAQQBHwEdAQABHwEAAQYBIAEhASIBIAEiASMBIwEiASQBIwEkASUBJQEkASYBJQEmAScBJwEmASgBJwEoASkBKQEoASoBKQEqASsBKwEqASwBKwEsAS0BLQEsAS4BLQEuAS8BLwEuATABLwEwATEBMQEwASEBMQEhASABIQEyATMBIQEzASIBIgEzATQBIgE0ASQBJAE0ATUBJAE1ASYBJgE1ATYBJgE2ASgBKAE2ATcBKAE3ASoBKgE3ATgBKgE4ASwBLAE4ATkBLAE5AS4BLgE5AToBLgE6ATABMAE6ATIBMAEyASEBMgE7ATwBMgE8ATMBMwE8AT0BMwE9ATQBNAE9AT4BNAE+ATUBNQE+AT8BNQE/ATYBNgE/AUABNgFAATcBNwFAAUEBNwFBATgBOAFBAUIBOAFCATkBOQFCAUMBOQFDAToBOgFDATsBOgE7ATIBOwFEAUUBOwFFATwBPAFFAUYBPAFGAT0BPQFGAUcBPQFHAT4BPgFHAUgBPgFIAT8BPwFIAUkBPwFJAUABQAFJAUoBQAFKAUEBQQFKAUsBQQFLAUIBQgFLAUwBQgFMAUMBQwFMAUQBQwFEATsBRAFNAU4BRAFOAUUBRQFOAU8BRQFPAUYBRgFPAVABRgFQAUcBRwFQAVEBRwFRAUgBSAFRAVIBSAFSAUkBSQFSAVMBSQFTAUoBSgFTAVQBSgFUAUsBSwFUAVUBSwFVAUwBTAFVAU0BTAFNAUQBMQEgASMBIwElAScBJwEpASsBKwEtAS8BLwExASMBIwEnASsBIwErAS8BTgFNAVUBVQFUAVMBUwFSAVEBUQFQAU8BTwFOAVUBVQFTAVEBVQFRAU8BVgFXAVgBVgFYAVkBWQFYAVoBWQFaAVsBWwFaAVwBWwFcAV0BXQFcAV4BXQFeAV8BXwFeAWABXwFgAWEBYQFgAWIBYQFiAWMBYwFiAWQBYwFkAWUBZQFkAWYBZQFmAWcBZwFmAVcBZwFXAVYBVwFoAWkBVwFpAVgBWAFpAWoBWAFqAVoBWgFqAWsBWgFrAVwBXAFrAWwBXAFsAV4BXgFsAW0BXgFtAWABYAFtAW4BYAFuAWIBYgFuAW8BYgFvAWQBZAFvAXABZAFwAWYBZgFwAWgBZgFoAVcBaAFxAXIBaAFyAWkBaQFyAXMBaQFzAWoBagFzAXQBagF0AWsBawF0AXUBawF1AWwBbAF1AXYBbAF2AW0BbQF2AXcBbQF3AW4BbgF3AXgBbgF4AW8BbwF4AXkBbwF5AXABcAF5AXEBcAFxAWgBcQF6AXsBcQF7AXIBcgF7AXwBcgF8AXMBcwF8AX0BcwF9AXQBdAF9AX4BdAF+AXUBdQF+AX8BdQF/AXYBdgF/AYABdgGAAXcBdwGAAYEBdwGBAXgBeAGBAYIBeAGCAXkBeQGCAXoBeQF6AXEBegGDAYQBegGEAXsBewGEAYUBewGFAXwBfAGFAYYBfAGGAX0BfQGGAYcBfQGHAX4BfgGHAYgBfgGIAX8BfwGIAYkBfwGJAYABgAGJAYoBgAGKAYEBgQGKAYsBgQGLAYIBggGLAYMBggGDAXoBZwFWAVkBWQFbAV0BXQFfAWEBYQFjAWUBZQFnAVkBWQFdAWEBWQFhAWUBhAGDAYsBiwGKAYkBiQGIAYcBhwGGAYUBhQGEAYsBiwGJAYcBiwGHAYUBjAGNAY4BjAGOAY8BjwGOAZABjwGQAZEBkQGQAZIBkQGSAZMBkwGSAZQBkwGUAZUBlQGUAZYBlQGWAZcBlwGWAZgBlwGYAZkBmQGYAZoBmQGaAZsBmwGaAZwBmwGcAZ0BnQGcAY0BnQGNAYwBjQGeAZ8BjQGfAY4BjgGfAaABjgGgAZABkAGgAaEBkAGhAZIBkgGhAaIBkgGiAZQBlAGiAaMBlAGjAZYBlgGjAaQBlgGkAZgBmAGkAaUBmAGlAZoBmgGlAaYBmgGmAZwBnAGmAZ4BnAGeAY0BngGnAagBngGoAZ8BnwGoAakBnwGpAaABoAGpAaoBoAGqAaEBoQGqAasBoQGrAaIBogGrAawBogGsAaMBowGsAa0BowGtAaQBpAGtAa4BpAGuAaUBpQGuAa8BpQGvAaYBpgGvAacBpgGnAZ4BpwGwAbEBpwGxAagBqAGxAbIBqAGyAakBqQGyAbMBqQGzAaoBqgGzAbQBqgG0AasBqwG0AbUBqwG1AawBrAG1AbYBrAG2Aa0BrQG2AbcBrQG3Aa4BrgG3AbgBrgG4Aa8BrwG4AbABrwGwAacBsAG5AboBsAG6AbEBsQG6AbsBsQG7AbIBsgG7AbwBsgG8AbMBswG8Ab0BswG9AbQBtAG9Ab4BtAG+AbUBtQG+Ab8BtQG/AbYBtgG/AcABtgHAAbcBtwHAAcEBtwHBAbgBuAHBAbkBuAG5AbABnQGMAY8BjwGRAZMBkwGVAZcBlwGZAZsBmwGdAY8BjwGTAZcBjwGXAZsBugG5AcEBwQHAAb8BvwG+Ab0BvQG8AbsBuwG6AcEBwQG/Ab0BwQG9AbsBwgHDAcQBwgHEAcUBxQHEAcYBxQHGAccBxwHGAcgBxwHIAckByQHIAcoByQHKAcsBywHKAcwBywHMAc0BzQHMAc4BzQHOAc8BzwHOAdABzwHQAdEB0QHQAdIB0QHSAdMB0wHSAcMB0wHDAcIBwwHUAdUBwwHVAcQBxAHVAdYBxAHWAcYBxgHWAdcBxgHXAcgByAHXAdgByAHYAcoBygHYAdkBygHZAcwBzAHZAdoBzAHaAc4BzgHaAdsBzgHbAdAB0AHbAdwB0AHcAdIB0gHcAdQB0gHUAcMB1AHdAd4B1AHeAdUB1QHeAd8B1QHfAdYB1gHfAeAB1gHgAdcB1wHgAeEB1wHhAdgB2AHhAeIB2AHiAdkB2QHiAeMB2QHjAdoB2gHjAeQB2gHkAdsB2wHkAeUB2wHlAdwB3AHlAd0B3AHdAdQB3QHmAecB3QHnAd4B3gHnAegB3gHoAd8B3wHoAekB3wHpAeAB4AHpAeoB4AHqAeEB4QHqAesB4QHrAeIB4gHrAewB4gHsAeMB4wHsAe0B4wHtAeQB5AHtAe4B5AHuAeUB5QHuAeYB5QHmAd0B5gHvAfAB5gHwAecB5wHwAfEB5wHxAegB6AHxAfIB6AHyAekB6QHyAfMB6QHzAeoB6gHzAfQB6gH0AesB6wH0AfUB6wH1AewB7AH1AfYB7AH2Ae0B7QH2AfcB7QH3Ae4B7gH3Ae8B7gHvAeYB0wHCAcUBxQHHAckByQHLAc0BzQHPAdEB0QHTAcUBxQHJAc0BxQHNAdEB8AHvAfcB9wH2AfUB9QH0AfMB8wHyAfEB8QHwAfcB9wH1AfMB9wHzAfEB+AH5AfoB+AH6AfsB+wH6AfwB+wH8Af0B/QH8Af4B/QH+Af8B/wH+AQAC/wEAAgECAQIAAgICAQICAgMCAwICAgQCAwIEAgUCBQIEAgYCBQIGAgcCBwIGAggCBwIIAgkCCQIIAvkBCQL5AfgB+QEKAgsC+QELAvoB+gELAgwC+gEMAvwB/AEMAg0C/AENAv4B/gENAg4C/gEOAgACAAIOAg8CAAIPAgICAgIPAhACAgIQAgQCBAIQAhECBAIRAgYCBgIRAhICBgISAggCCAISAgoCCAIKAvkBCgITAhQCCgIUAgsCCwIUAhUCCwIVAgwCDAIVAhYCDAIWAg0CDQIWAhcCDQIXAg4CDgIXAhgCDgIYAg8CDwIYAhkCDwIZAhACEAIZAhoCEAIaAhECEQIaAhsCEQIbAhICEgIbAhMCEgITAgoCEwIcAh0CEwIdAhQCFAIdAh4CFAIeAhUCFQIeAh8CFQIfAhYCFgIfAiACFgIgAhcCFwIgAiECFwIhAhgCGAIhAiICGAIiAhkCGQIiAiMCGQIjAhoCGgIjAiQCGgIkAhsCGwIkAhwCGwIcAhMCHAIlAiYCHAImAh0CHQImAicCHQInAh4CHgInAigCHgIoAh8CHwIoAikCHwIpAiACIAIpAioCIAIqAiECIQIqAisCIQIrAiICIgIrAiwCIgIsAiMCIwIsAi0CIwItAiQCJAItAiUCJAIlAhwCCQL4AfsB+wH9Af8B/wEBAgMCAwIFAgcCBwIJAvsB+wH/AQMC+wEDAgcCJgIlAi0CLQIsAisCKwIqAikCKQIoAicCJwImAi0CLQIrAikCLQIpAicCLgIvAjACLgIwAjECMQIwAjICMQIyAjMCMwIyAjQCMwI0AjUCNQI0AjYCNQI2AjcCNwI2AjgCNwI4AjkCOQI4AjoCOQI6AjsCOwI6AjwCOwI8Aj0CPQI8Aj4CPQI+Aj8CPwI+Ai8CPwIvAi4CLwJAAkECLwJBAjACMAJBAkICMAJCAjICMgJCAkMCMgJDAjQCNAJDAkQCNAJEAjYCNgJEAkUCNgJFAjgCOAJFAkYCOAJGAjoCOgJGAkcCOgJHAjwCPAJHAkgCPAJIAj4CPgJIAkACPgJAAi8CQAJJAkoCQAJKAkECQQJKAksCQQJLAkICQgJLAkwCQgJMAkMCQwJMAk0CQwJNAkQCRAJNAk4CRAJOAkUCRQJOAk8CRQJPAkYCRgJPAlACRgJQAkcCRwJQAlECRwJRAkgCSAJRAkkCSAJJAkACSQJSAlMCSQJTAkoCSgJTAlQCSgJUAksCSwJUAlUCSwJVAkwCTAJVAlYCTAJWAk0CTQJWAlcCTQJXAk4CTgJXAlgCTgJYAk8CTwJYAlkCTwJZAlACUAJZAloCUAJaAlECUQJaAlICUQJSAkkCUgJbAlwCUgJcAlMCUwJcAl0CUwJdAlQCVAJdAl4CVAJeAlUCVQJeAl8CVQJfAlYCVgJfAmACVgJgAlcCVwJgAmECVwJhAlgCWAJhAmICWAJiAlkCWQJiAmMCWQJjAloCWgJjAlsCWgJbAlICPwIuAjECMQIzAjUCNQI3AjkCOQI7Aj0CPQI/AjECMQI1AjkCMQI5Aj0CXAJbAmMCYwJiAmECYQJgAl8CXwJeAl0CXQJcAmMCYwJhAl8CYwJfAl0CZAJlAmYCZAJmAmcCZwJmAmgCZwJoAmkCaQJoAmoCaQJqAmsCawJqAmwCawJsAm0CbQJsAm4CbQJuAm8CbwJuAnACbwJwAnECcQJwAnICcQJyAnMCcwJyAnQCcwJ0AnUCdQJ0AmUCdQJlAmQCZQJ2AncCZQJ3AmYCZgJ3AngCZgJ4AmgCaAJ4AnkCaAJ5AmoCagJ5AnoCagJ6AmwCbAJ6AnsCbAJ7Am4CbgJ7AnwCbgJ8AnACcAJ8An0CcAJ9AnICcgJ9An4CcgJ+AnQCdAJ+AnYCdAJ2AmUCdgJ/AoACdgKAAncCdwKAAoECdwKBAngCeAKBAoICeAKCAnkCeQKCAoMCeQKDAnoCegKDAoQCegKEAnsCewKEAoUCewKFAnwCfAKFAoYCfAKGAn0CfQKGAocCfQKHAn4CfgKHAn8CfgJ/AnYCfwKIAokCfwKJAoACgAKJAooCgAKKAoECgQKKAosCgQKLAoICggKLAowCggKMAoMCgwKMAo0CgwKNAoQChAKNAo4ChAKOAoUChQKOAo8ChQKPAoYChgKPApAChgKQAocChwKQAogChwKIAn8CiAKRApICiAKSAokCiQKSApMCiQKTAooCigKTApQCigKUAosCiwKUApUCiwKVAowCjAKVApYCjAKWAo0CjQKWApcCjQKXAo4CjgKXApgCjgKYAo8CjwKYApkCjwKZApACkAKZApECkAKRAogCdQJkAmcCZwJpAmsCawJtAm8CbwJxAnMCcwJ1AmcCZwJrAm8CZwJvAnMCkgKRApkCmQKYApcClwKWApUClQKUApMCkwKSApkCmQKXApUCmQKVApMCmgKbApwCmgKcAp0CnQKcAp4CnQKeAp8CnwKeAqACnwKgAqECoQKgAqICoQKiAqMCowKiAqQCowKkAqUCpQKkAqYCpQKmAqcCpwKmAqgCpwKoAqkCqQKoAqoCqQKqAqsCqwKqApsCqwKbApoCmwKsAq0CmwKtApwCnAKtAq4CnAKuAp4CngKuAq8CngKvAqACoAKvArACoAKwAqICogKwArECogKxAqQCpAKxArICpAKyAqYCpgKyArMCpgKzAqgCqAKzArQCqAK0AqoCqgK0AqwCqgKsApsCrAK1ArYCrAK2Aq0CrQK2ArcCrQK3Aq4CrgK3ArgCrgK4Aq8CrwK4ArkCrwK5ArACsAK5AroCsAK6ArECsQK6ArsCsQK7ArICsgK7ArwCsgK8ArMCswK8Ar0CswK9ArQCtAK9ArUCtAK1AqwCtQK+Ar8CtQK/ArYCtgK/AsACtgLAArcCtwLAAsECtwLBArgCuALBAsICuALCArkCuQLCAsMCuQLDAroCugLDAsQCugLEArsCuwLEAsUCuwLFArwCvALFAsYCvALGAr0CvQLGAr4CvQK+ArUCvgLHAsgCvgLIAr8CvwLIAskCvwLJAsACwALJAsoCwALKAsECwQLKAssCwQLLAsICwgLLAswCwgLMAsMCwwLMAs0CwwLNAsQCxALNAs4CxALOAsUCxQLOAs8CxQLPAsYCxgLPAscCxgLHAr4CqwKaAp0CnQKfAqECoQKjAqUCpQKnAqkCqQKrAp0CnQKhAqUCnQKlAqkCyALHAs8CzwLOAs0CzQLMAssCywLKAskCyQLIAs8CzwLNAssCzwLLAskC0ALRAtIC0ALSAtMC0wLSAtQC0wLUAtUC1QLUAtYC1QLWAtcC1wLWAtgC1wLYAtkC2QLYAtoC2QLaAtsC2wLaAtwC2wLcAt0C3QLcAt4C3QLeAt8C3wLeAuAC3wLgAuEC4QLgAtEC4QLRAtAC0QLiAuMC0QLjAtIC0gLjAuQC0gLkAtQC1ALkAuUC1ALlAtYC1gLlAuYC1gLmAtgC2ALmAucC2ALnAtoC2gLnAugC2gLoAtwC3ALoAukC3ALpAt4C3gLpAuoC3gLqAuAC4ALqAuIC4ALiAtEC4gLrAuwC4gLsAuMC4wLsAu0C4wLtAuQC5ALtAu4C5ALuAuUC5QLuAu8C5QLvAuYC5gLvAvAC5gLwAucC5wLwAvEC5wLxAugC6ALxAvIC6ALyAukC6QLyAvMC6QLzAuoC6gLzAusC6gLrAuIC6wL0AvUC6wL1AuwC7AL1AvYC7AL2Au0C7QL2AvcC7QL3Au4C7gL3AvgC7gL4Au8C7wL4AvkC7wL5AvAC8AL5AvoC8AL6AvEC8QL6AvsC8QL7AvIC8gL7AvwC8gL8AvMC8wL8AvQC8wL0AusC9AL9Av4C9AL+AvUC9QL+Av8C9QL/AvYC9gL/AgAD9gIAA/cC9wIAAwED9wIBA/gC+AIBAwID+AICA/kC+QICAwMD+QIDA/oC+gIDAwQD+gIEA/sC+wIEAwUD+wIFA/wC/AIFA/0C/AL9AvQC4QLQAtMC0wLVAtcC1wLZAtsC2wLdAt8C3wLhAtMC0wLXAtsC0wLbAt8C/gL9AgUDBQMEAwMDAwMCAwEDAQMAA/8C/wL+AgUDBQMDAwEDBQMBA/8CBgMHAwgDBgMIAwkDCQMIAwoDCQMKAwsDCwMKAwwDCwMMAw0DDQMMAw4DDQMOAw8DDwMOAxADDwMQAxEDEQMQAxIDEQMSAxMDEwMSAxQDEwMUAxUDFQMUAxYDFQMWAxcDFwMWAxgDFwMYAxkDGQMYAxoDGQMaAxsDGwMaAxwDGwMcAx0DHQMcAx4DHQMeAx8DHwMeAyADHwMgAyEDIQMgAyIDIQMiAyMDIwMiAyQDIwMkAyUDJQMkAyYDJQMmAycDJwMmAygDJwMoAykDKQMoAyoDKQMqAysDKwMqAywDKwMsAy0DLQMsAy4DLQMuAy8DLwMuAzADLwMwAzEDMQMwAwcDMQMHAwYDBwMyAzMDBwMzAwgDCAMzAzQDCAM0AwoDCgM0AzUDCgM1AwwDDAM1AzYDDAM2Aw4DDgM2AzcDDgM3AxADEAM3AzgDEAM4AxIDEgM4AzkDEgM5AxQDFAM5AzoDFAM6AxYDFgM6AzsDFgM7AxgDGAM7AzwDGAM8AxoDGgM8Az0DGgM9AxwDHAM9Az4DHAM+Ax4DHgM+Az8DHgM/AyADIAM/A0ADIANAAyIDIgNAA0EDIgNBAyQDJANBA0IDJANCAyYDJgNCA0MDJgNDAygDKANDA0QDKANEAyoDKgNEA0UDKgNFAywDLANFA0YDLANGAy4DLgNGA0cDLgNHAzADMANHAzIDMAMyAwcDMgNIA0kDMgNJAzMDMwNJA0oDMwNKAzQDNANKA0sDNANLAzUDNQNLA0wDNQNMAzYDNgNMA00DNgNNAzcDNwNNA04DNwNOAzgDOANOA08DOANPAzkDOQNPA1ADOQNQAzoDOgNQA1EDOgNRAzsDOwNRA1IDOwNSAzwDPANSA1MDPANTAz0DPQNTA1QDPQNUAz4DPgNUA1UDPgNVAz8DPwNVA1YDPwNWA0ADQANWA1cDQANXA0EDQQNXA1gDQQNYA0IDQgNYA1kDQgNZA0MDQwNZA1oDQwNaA0QDRANaA1sDRANbA0UDRQNbA1wDRQNcA0YDRgNcA10DRgNdA0cDRwNdA0gDRwNIAzIDSANeA18DSANfA0kDSQNfA2ADSQNgA0oDSgNgA2EDSgNhA0sDSwNhA2IDSwNiA0wDTANiA2MDTANjA00DTQNjA2QDTQNkA04DTgNkA2UDTgNlA08DTwNlA2YDTwNmA1ADUANmA2cDUANnA1EDUQNnA2gDUQNoA1IDUgNoA2kDUgNpA1MDUwNpA2oDUwNqA1QDVANqA2sDVANrA1UDVQNrA2wDVQNsA1YDVgNsA20DVgNtA1cDVwNtA24DVwNuA1gDWANuA28DWANvA1kDWQNvA3ADWQNwA1oDWgNwA3EDWgNxA1sDWwNxA3IDWwNyA1wDXANyA3MDXANzA10DXQNzA14DXQNeA0gDMQMGAwkDCQMLAw0DDQMPAxEDEQMTAxUDFQMXAxkDGQMbAx0DHQMfAyEDIQMjAyUDJQMnAykDKQMrAy0DLQMvAzEDMQMJAw0DDQMRAxUDFQMZAx0DHQMhAyUDJQMpAy0DLQMxAw0DDQMVAx0DHQMlAy0DDQMdAy0DXwNeA3MDcwNyA3EDcQNwA28DbwNuA20DbQNsA2sDawNqA2kDaQNoA2cDZwNmA2UDZQNkA2MDYwNiA2EDYQNgA18DXwNzA3EDcQNvA20DbQNrA2kDaQNnA2UDZQNjA2EDYQNfA3EDcQNtA2kDaQNlA2EDcQNpA2EDdAN1A3YDdAN2A3cDdwN2A3gDdwN4A3kDeQN4A3oDeQN6A3sDewN6A3wDewN8A30DfQN8A34DfQN+A38DfwN+A4ADfwOAA4EDgQOAA4IDgQOCA4MDgwOCA4QDgwOEA4UDhQOEA4YDhQOGA4cDhwOGA4gDhwOIA4kDiQOIA4oDiQOKA4sDiwOKA4wDiwOMA40DjQOMA44DjQOOA48DjwOOA5ADjwOQA5EDkQOQA5IDkQOSA5MDkwOSA5QDkwOUA5UDlQOUA5YDlQOWA5cDlwOWA5gDlwOYA5kDmQOYA5oDmQOaA5sDmwOaA5wDmwOcA50DnQOcA54DnQOeA58DnwOeA6ADnwOgA6EDoQOgA6IDoQOiA6MDowOiA6QDowOkA6UDpQOkA6YDpQOmA6cDpwOmA6gDpwOoA6kDqQOoA6oDqQOqA6sDqwOqA3UDqwN1A3QDdQOsA60DdQOtA3YDdgOtA64DdgOuA3gDeAOuA68DeAOvA3oDegOvA7ADegOwA3wDfAOwA7EDfAOxA34DfgOxA7IDfgOyA4ADgAOyA7MDgAOzA4IDggOzA7QDggO0A4QDhAO0A7UDhAO1A4YDhgO1A7YDhgO2A4gDiAO2A7cDiAO3A4oDigO3A7gDigO4A4wDjAO4A7kDjAO5A44DjgO5A7oDjgO6A5ADkAO6A7sDkAO7A5IDkgO7A7wDkgO8A5QDlAO8A70DlAO9A5YDlgO9A74DlgO+A5gDmAO+A78DmAO/A5oDmgO/A8ADmgPAA5wDnAPAA8EDnAPBA54DngPBA8IDngPCA6ADoAPCA8MDoAPDA6IDogPDA8QDogPEA6QDpAPEA8UDpAPFA6YDpgPFA8YDpgPGA6gDqAPGA8cDqAPHA6oDqgPHA6wDqgOsA3UDrAPIA8kDrAPJA60DrQPJA8oDrQPKA64DrgPKA8sDrgPLA68DrwPLA8wDrwPMA7ADsAPMA80DsAPNA7EDsQPNA84DsQPOA7IDsgPOA88DsgPPA7MDswPPA9ADswPQA7QDtAPQA9EDtAPRA7UDtQPRA9IDtQPSA7YDtgPSA9MDtgPTA7cDtwPTA9QDtwPUA7gDuAPUA9UDuAPVA7kDuQPVA9YDuQPWA7oDugPWA9cDugPXA7sDuwPXA9gDuwPYA7wDvAPYA9kDvAPZA70DvQPZA9oDvQPaA74DvgPaA9sDvgPbA78DvwPbA9wDvwPcA8ADwAPcA90DwAPdA8EDwQPdA94DwQPeA8IDwgPeA98DwgPfA8MDwwPfA+ADwwPgA8QDxAPgA+EDxAPhA8UDxQPhA+IDxQPiA8YDxgPiA+MDxgPjA8cDxwPjA8gDxwPIA6wDyAPkA+UDyAPlA8kDyQPlA+YDyQPmA8oDygPmA+cDygPnA8sDywPnA+gDywPoA8wDzAPoA+kDzAPpA80DzQPpA+oDzQPqA84DzgPqA+sDzgPrA88DzwPrA+wDzwPsA9AD0APsA+0D0APtA9ED0QPtA+4D0QPuA9ID0gPuA+8D0gPvA9MD0wPvA/AD0wPwA9QD1APwA/ED1APxA9UD1QPxA/ID1QPyA9YD1gPyA/MD1gPzA9cD1wPzA/QD1wP0A9gD2AP0A/UD2AP1A9kD2QP1A/YD2QP2A9oD2gP2A/cD2gP3A9sD2wP3A/gD2wP4A9wD3AP4A/kD3AP5A90D3QP5A/oD3QP6A94D3gP6A/sD3gP7A98D3wP7A/wD3wP8A+AD4AP8A/0D4AP9A+ED4QP9A/4D4QP+A+ID4gP+A/8D4gP/A+MD4wP/A+QD4wPkA8gD5AMABAEE5AMBBOUD5QMBBAIE5QMCBOYD5gMCBAME5gMDBOcD5wMDBAQE5wMEBOgD6AMEBAUE6AMFBOkD6QMFBAYE6QMGBOoD6gMGBAcE6gMHBOsD6wMHBAgE6wMIBOwD7AMIBAkE7AMJBO0D7QMJBAoE7QMKBO4D7gMKBAsE7gMLBO8D7wMLBAwE7wMMBPAD8AMMBA0E8AMNBPED8QMNBA4E8QMOBPID8gMOBA8E8gMPBPMD8wMPBBAE8wMQBPQD9AMQBBEE9AMRBPUD9QMRBBIE9QMSBPYD9gMSBBME9gMTBPcD9wMTBBQE9wMUBPgD+AMUBBUE+AMVBPkD+QMVBBYE+QMWBPoD+gMWBBcE+gMXBPsD+wMXBBgE+wMYBPwD/AMYBBkE/AMZBP0D/QMZBBoE/QMaBP4D/gMaBBsE/gMbBP8D/wMbBAAE/wMABOQDAAQcBB0EAAQdBAEEAQQdBB4EAQQeBAIEAgQeBB8EAgQfBAMEAwQfBCAEAwQgBAQEBAQgBCEEBAQhBAUEBQQhBCIEBQQiBAYEBgQiBCMEBgQjBAcEBwQjBCQEBwQkBAgECAQkBCUECAQlBAkECQQlBCYECQQmBAoECgQmBCcECgQnBAsECwQnBCgECwQoBAwEDAQoBCkEDAQpBA0EDQQpBCoEDQQqBA4EDgQqBCsEDgQrBA8EDwQrBCwEDwQsBBAEEAQsBC0EEAQtBBEEEQQtBC4EEQQuBBIEEgQuBC8EEgQvBBMEEwQvBDAEEwQwBBQEFAQwBDEEFAQxBBUEFQQxBDIEFQQyBBYEFgQyBDMEFgQzBBcEFwQzBDQEFwQ0BBgEGAQ0BDUEGAQ1BBkEGQQ1BDYEGQQ2BBoEGgQ2BDcEGgQ3BBsEGwQ3BBwEGwQcBAAEqwN0A3cDdwN5A3sDewN9A38DfwOBA4MDgwOFA4cDhwOJA4sDiwONA48DjwORA5MDkwOVA5cDlwOZA5sDmwOdA58DnwOhA6MDowOlA6cDpwOpA6sDqwN3A3sDewN/A4MDgwOHA4sDiwOPA5MDkwOXA5sDmwOfA6MDowOnA6sDqwN7A4MDgwOLA5MDkwObA6MDowOrA4MDgwOTA6MDHQQcBDcENwQ2BDUENQQ0BDMEMwQyBDEEMQQwBC8ELwQuBC0ELQQsBCsEKwQqBCkEKQQoBCcEJwQmBCUEJQQkBCMEIwQiBCEEIQQgBB8EHwQeBB0EHQQ3BDUENQQzBDEEMQQvBC0ELQQrBCkEKQQnBCUEJQQjBCEEIQQfBB0EHQQ1BDEEMQQtBCkEKQQlBCEEIQQdBDEEMQQpBCEEOAQ5BDoEOAQ6BDsEOwQ6BDwEOwQ8BD0EPQQ8BD4EPQQ+BD8EPwQ+BEAEPwRABEEEQQRABEIEQQRCBEMEQwRCBEQEQwREBEUERQREBEYERQRGBEcERwRGBEgERwRIBEkESQRIBEoESQRKBEsESwRKBDkESwQ5BDgEOQRMBE0EOQRNBDoEOgRNBE4EOgROBDwEPAROBE8EPARPBD4EPgRPBFAEPgRQBEAEQARQBFEEQARRBEIEQgRRBFIEQgRSBEQERARSBFMERARTBEYERgRTBFQERgRUBEgESARUBFUESARVBEoESgRVBEwESgRMBDkETARWBFcETARXBE0ETQRXBFgETQRYBE4ETgRYBFkETgRZBE8ETwRZBFoETwRaBFAEUARaBFsEUARbBFEEUQRbBFwEUQRcBFIEUgRcBF0EUgRdBFMEUwRdBF4EUwReBFQEVAReBF8EVARfBFUEVQRfBFYEVQRWBEwEVgRgBGEEVgRhBFcEVwRhBGIEVwRiBFgEWARiBGMEWARjBFkEWQRjBGQEWQRkBFoEWgRkBGUEWgRlBFsEWwRlBGYEWwRmBFwEXARmBGcEXARnBF0EXQRnBGgEXQRoBF4EXgRoBGkEXgRpBF8EXwRpBGAEXwRgBFYEYARqBGsEYARrBGEEYQRrBGwEYQRsBGIEYgRsBG0EYgRtBGMEYwRtBG4EYwRuBGQEZARuBG8EZARvBGUEZQRvBHAEZQRwBGYEZgRwBHEEZgRxBGcEZwRxBHIEZwRyBGgEaARyBHMEaARzBGkEaQRzBGoEaQRqBGAESwQ4BDsEOwQ9BD8EPwRBBEMEQwRFBEcERwRJBEsESwQ7BD8EPwRDBEcEPwRHBEsEawRqBHMEcwRyBHEEcQRwBG8EbwRuBG0EbQRsBGsEawRzBHEEcQRvBG0EcQRtBGsEdAR1BHYEdAR2BHcEdwR2BHgEdwR4BHkEeQR4BHoEeQR6BHsEewR6BHwEewR8BH0EfQR8BH4EfQR+BH8EfwR+BIAEfwSABIEEgQSABIIEgQSCBIMEgwSCBIQEgwSEBIUEhQSEBIYEhQSGBIcEhwSGBHUEhwR1BHQEdQSIBIkEdQSJBHYEdgSJBIoEdgSKBHgEeASKBIsEeASLBHoEegSLBIwEegSMBHwEfASMBI0EfASNBH4EfgSNBI4EfgSOBIAEgASOBI8EgASPBIIEggSPBJAEggSQBIQEhASQBJEEhASRBIYEhgSRBIgEhgSIBHUEiASSBJMEiASTBIkEiQSTBJQEiQSUBIoEigSUBJUEigSVBIsEiwSVBJYEiwSWBIwEjASWBJcEjASXBI0EjQSXBJgEjQSYBI4EjgSYBJkEjgSZBI8EjwSZBJoEjwSaBJAEkASaBJsEkASbBJEEkQSbBJIEkQSSBIgEkgScBJ0EkgSdBJMEkwSdBJ4EkwSeBJQElASeBJ8ElASfBJUElQSfBKAElQSgBJYElgSgBKEElgShBJcElwShBKIElwSiBJgEmASiBKMEmASjBJkEmQSjBKQEmQSkBJoEmgSkBKUEmgSlBJsEmwSlBJwEmwScBJIEnASmBKcEnASnBJ0EnQSnBKgEnQSoBJ4EngSoBKkEngSpBJ8EnwSpBKoEnwSqBKAEoASqBKsEoASrBKEEoQSrBKwEoQSsBKIEogSsBK0EogStBKMEowStBK4EowSuBKQEpASuBK8EpASvBKUEpQSvBKYEpQSmBJwEhwR0BHcEdwR5BHsEewR9BH8EfwSBBIMEgwSFBIcEhwR3BHsEewR/BIMEewSDBIcEpwSmBK8ErwSuBK0ErQSsBKsEqwSqBKkEqQSoBKcEpwSvBK0ErQSrBKkErQSpBKcEsASxBLIEsASyBLMEsQS0BLUEsQS1BLIEtAS2BLcEtAS3BLUEtgS4BLkEtgS5BLcEuASwBLMEuASzBLkEugS7BLwEvAS9BL4EvAS+BLoEvwTABMEEwQTCBMMEwQTDBL8ExATFBMYExATGBMcExQTIBMkExQTJBMYEyATKBMsEyATLBMkEygTMBM0EygTNBMsEzATEBMcEzATHBM0EzgTPBNAE0ATRBNIE0ATSBM4E0wTUBNUE1QTWBNcE1QTXBNME2ATZBNoE2ATaBNsE2QTcBN0E2QTdBNoE3ATeBN8E3ATfBN0E3gTgBOEE3gThBN8E4ATYBNsE4ATbBOEE4gTjBOQE5ATlBOYE5ATmBOIE5wToBOkE6QTqBOsE6QTrBOcE7ATtBO4E7ATuBO8E7QTwBPEE7QTxBO4E8ATyBPME8ATzBPEE8gT0BPUE8gT1BPME9ATsBO8E9ATvBPUE9gT3BPgE+AT5BPoE+AT6BPYE+wT8BP0E/QT+BP8E/QT/BPsEAAUBBQIFAAUCBQMFAQUEBQUFAQUFBQIFBAUGBQcFBAUHBQUFBgUIBQkFBgUJBQcFCAUABQMFCAUDBQkFCgULBQwFDAUNBQ4FDAUOBQoFDwUQBREFEQUSBRMFEQUTBQ8FFAUVBRYFFAUWBRcFFQUYBRkFFQUZBRYFGAUaBRsFGAUbBRkFGgUcBR0FGgUdBRsFHAUUBRcFHAUXBR0FHgUfBSAFIAUhBSIFIAUiBR4FIwUkBSUFJQUmBScFJQUnBSMFKAUpBSoFKAUqBSsFKQUsBS0FKQUtBSoFLAUuBS8FLAUvBS0FLgUwBTEFLgUxBS8FMAUoBSsFMAUrBTEFMgUzBTQFNAU1BTYFNAU2BTIFNwU4BTkFOQU6BTsFOQU7BTcFPAU9BT4FPAU+BT8FPQVABUEFPQVBBT4FQAVCBUMFQAVDBUEFQgVEBUUFQgVFBUMFRAU8BT8FRAU/BUUFRgVHBUgFSAVJBUoFSAVKBUYFSwVMBU0FTQVOBU8FTQVPBUsFUAVRBVIFUAVSBVMFUQVUBVUFUQVVBVIFVAVWBVcFVAVXBVUFVgVYBVkFVgVZBVcFWAVQBVMFWAVTBVkFWgVbBVwFXAVdBV4FXAVeBVoFXwVgBWEFYQViBWMFYQVjBV8FZAVlBWYFZAVmBWcFZQVoBWkFZQVpBWYFaAVqBWsFaAVrBWkFagVsBW0FagVtBWsFbAVkBWcFbAVnBW0FbgVvBXAFcAVxBXIFcAVyBW4FcwV0BXUFdQV2BXcFdQV3BXMFeAV5BXoFeAV6BXsFeQV8BX0FeQV9BXoFfAV+BX8FfAV/BX0FfgWABYEFfgWBBX8FgAV4BXsFgAV7BYEFggWDBYQFhAWFBYYFhAWGBYIFhwWIBYkFiQWKBYsFiQWLBYcFjAWNBY4FjAWOBY8FjQWQBZEFjQWRBY4FkAWSBZMFkAWTBZEFkgWUBZUFkgWVBZMFlAWMBY8FlAWPBZUFlgWXBZgFmAWZBZoFmAWaBZYFmwWcBZ0FnQWeBZ8FnQWfBZsFoAWhBaIFoAWiBaMFoQWkBaUFoQWlBaIFpAWmBacFpAWnBaUFpgWoBakFpgWpBacFqAWgBaMFqAWjBakFqgWrBawFrAWtBa4FrAWuBaoFrwWwBbEFsQWyBbMFsQWzBa8FtAW1BbYFtAW2BbcFtQW4BbkFtQW5BbYFuAW6BbsFuAW7BbkFugW8Bb0FugW9BbsFvAW0BbcFvAW3Bb0FvgW/BcAFwAXBBcIFwAXCBb4FwwXEBcUFxQXGBccFxQXHBcMFyAXJBcoFyAXKBcsFyQXMBc0FyQXNBcoFzAXOBc8FzAXPBc0FzgXQBdEFzgXRBc8F0AXIBcsF0AXLBdEF0gXTBdQF1AXVBdYF1AXWBdIF1wXYBdkF2QXaBdsF2QXbBdcF3AXdBd4F3AXeBd8F3QXgBeEF3QXhBd4F4AXiBeMF4AXjBeEF4gXkBeUF4gXlBeMF5AXcBd8F5AXfBeUF5gXnBegF6AXpBeoF6AXqBeYF6wXsBe0F7QXuBe8F7QXvBesF8AXxBfIF8AXyBfMF8QX0BfUF8QX1BfIF9AX2BfcF9AX3BfUF9gX4BfkF9gX5BfcF+AXwBfMF+AXzBfkF+gX7BfwF/AX9Bf4F/AX+BfoF/wUABgEGAQYCBgMGAQYDBv8FBAYFBgYGBAYGBgcGBQYIBgkGBQYJBgYGCAYKBgsGCAYLBgkGCgYMBg0GCgYNBgsGDAYEBgcGDAYHBg0GDgYPBhAGEAYRBhIGEAYSBg4GEwYUBhUGFQYWBhcGFQYXBhMGGAYZBhoGGAYaBhsGGQYcBh0GGQYdBhoGHAYeBh8GHAYfBh0GHgYgBiEGHgYhBh8GIAYYBhsGIAYbBiEGIgYjBiQGJAYlBiYGJAYmBiIGJwYoBikGKQYqBisGKQYrBicGLAYtBi4GLAYuBi8GLQYwBjEGLQYxBi4GMAYyBjMGMAYzBjEGMgY0BjUGMgY1BjMGNAYsBi8GNAYvBjUGNgY3BjgGOAY5BjoGOAY6BjYGOwY8Bj0GPQY+Bj8GPQY/BjsGQAZBBkIGQAZCBkMGQQZEBkUGQQZFBkIGRAZGBkcGRAZHBkUGRgZIBkkGRgZJBkcGSAZABkMGSAZDBkkGSgZLBkwGTAZNBk4GTAZOBkoGTwZQBlEGUQZSBlMGUQZTBk8GVAZVBlYGVAZWBlcGVQZYBlkGVQZZBlYGWAZaBlsGWAZbBlkGWgZcBl0GWgZdBlsGXAZUBlcGXAZXBl0GXgZfBmAGYAZhBmIGYAZiBl4GYwZkBmUGZQZmBmcGZQZnBmMGaAZpBmoGaAZqBmsGaQZsBm0GaQZtBmoGbAZuBm8GbAZvBm0GbgZwBnEGbgZxBm8GcAZoBmsGcAZrBnEGcgZzBnQGdAZ1BnYGdAZ2BnIGdwZ4BnkGeQZ6BnsGeQZ7BncGfAZ9Bn4GfAZ+Bn8GfQaABoEGfQaBBn4GgAaCBoMGgAaDBoEGggaEBoUGggaFBoMGhAZ8Bn8GhAZ/BoUGhgaHBogGiAaJBooGiAaKBoYGiwaMBo0GjQaOBo8GjQaPBosG"]};
 const mesh45=new Map();
 let finish45=null;
 function asset45(parent,id,x,y,z,a=0,k=1,roll=0){
    if(!mesh45.has(id)){
       const [n,p,d,src]=master45[id],bytes=islandBytes(src),v=new DataView(bytes);
       const pos=new Float32Array(n*3),nor=new Int16Array(n*3),color=new Uint8Array(n*3),surface=new Uint8Array(n*3);
       for(let i=0;i<n;i++){
          const f=i*16;
          for(let j=0;j<3;j++){
             pos[3*i+j]=p[j]+v.getUint16(f+2*j,true)*d[j]/65535;
             color[3*i+j]=v.getUint8(f+10+j);
             surface[3*i+j]=v.getUint8(f+13+j)
          }
          let u=v.getInt16(f+6,true)/32767,w=v.getInt16(f+8,true)/32767;
          const h=1-abs(u)-abs(w),s=max(-h,0);
          u-=u>=0?s:-s;w-=w>=0?s:-s;
          const unit=32767/hypot(u,w,h);
          nor.set([u*unit,w*unit,h*unit],3*i)
       }
       const geo=new T.BufferGeometry();
       geo.setAttribute('position',new T.BufferAttribute(pos,3));
       geo.setAttribute('normal',new T.BufferAttribute(nor,3,true));
       geo.setAttribute('pigment45',new T.BufferAttribute(color,3,true));
       geo.setAttribute('surface45',new T.BufferAttribute(surface,3,true));
       geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes,n*16),1));
       geo.computeBoundingSphere();geo.computeBoundingBox();
       mesh45.set(id,geo)
    }
    if(!finish45){
       finish45=material(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.53,metalness:.1}),'工艺细部 · 45');
       const init=finish45.onBeforeCompile;
       finish45.customProgramCacheKey=()=>'tide-craft-45-v2';
       finish45.onBeforeCompile=(sh,...opts)=>{
          init.call(finish45,sh,...opts);
          const pass='varying vec3 finishT45,baseT45,pointT45;\n';
          sh.vertexShader='attribute vec3 pigment45, surface45;\n'+pass+sh.vertexShader.replace('#include <begin_vertex>',`
             #include <begin_vertex>
             finishT45=surface45; baseT45=pigment45; pointT45=position;`);
          sh.fragmentShader=pass+sh.fragmentShader.replace('#include <color_fragment>',`
             #include <color_fragment>
             float familyT45=finishT45.z*255.;
             vec3 point45=pointT45;
             float length45=length(fwidth(point45));
             float grain45=0.;
             if(abs(familyT45-2.)<.4){
                float depth45=point45.z+sin(9.*point45.x+point45.y)*.011+sin(35.*point45.y)*.009;
                float curve45=516.*length(vec2(depth45,point45.y*.55));
                grain45=sin(curve45+sin(curve45*.4)*2.4)*.087+sin(curve45*.29+2.)*.043;
             }else if(familyT45>2.5){
                grain45=(fract(sin(dot(floor(point45*684.),vec3(61.567,39.06,13.43)))*4375.9)-.5)*.17;
             }
             diffuseColor.rgb*=pow(baseT45,vec3(2.2))*(1.+grain45*(1.-smoothstep(.002,.021,length45)));`)
             .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(finishT45.x+grain45*.06,.095,.95);')
             .replace('#include <metalnessmap_fragment>','float metalnessFactor=finishT45.y;')
             .replace('#include <opaque_fragment>',`
               vec3 refT45=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
               float stripT45=smoothstep(.77,.979,abs(refT45.x*.623+refT45.y*.582+refT45.z*.514));
               float glossT45=(1.-roughnessFactor)*(.13+.8*metalnessFactor);
               outgoingLight+=mix(vec3(.71,.839,.94),vec3(1.,.764,.436),tideDusk)*glossT45*(.057+.61*stripT45);
               outgoingLight+=diffuseColor.rgb*vec3(1.,.879,.74)*(.08+.154*tideDusk);
               #include <opaque_fragment>`)
       }
    }
    const mesh=new T.Mesh(mesh45.get(id),finish45);
    mesh.name='潮庭 · 手作 '+id;mesh.scale.setScalar(k);mesh.rotation.set(0,a,roll,'YXZ');mesh.position.set(x,y,z);
    mesh.receiveShadow=true;mesh.userData.keepFloats=true;parent.add(mesh);return mesh
 }

 // Opaque portals intentionally hide parts of the stock from the main
 // counter. A full approach exists from both ends of the side aisles.
 function department45(ctx){
    const {n,s,k,g,d,index:id,key,name,eng,x,z,y,a,m}=ctx;
    const plan=bays45[id],brand=identities[id][0],theme=trades[id],coffee=id===4,bread=id===5,sport=id===8,artRoom=id===12;
    if(!coffee)lod.find(o=>o.g===d).radius=14.714;
    const oak45=0xb48c65,pewter45=0x52646a,pine45=0x205654,soft45=0xe8e3d6,blue45=0x387787;
    const loc=(u,v)=>[x-s*v,z+s*u];
    const local=(u,h,v)=>new V(X+x-s*v,F+y+h,Z+z+s*u);
    function block45(u,v,w,b,h,angle=0,kind='shop',lo=0){
       const [xx,zz]=loc(u,v);
       inside(xx,zz,w,b,y+lo,y+h,kind,a+angle);
       if(!lo&&h>.31){
         const A=abs(cos(a+angle)),B=abs(sin(a+angle));
         shadow(xx,y,zz,(w*A+b*B)*.89,(w*B+b*A)*.81)
       }
    }
    const route=(u,v,label,fn,r=1.332,w=.844)=>action(n,...loc(u,v),label,fn,r,w);
    function panel(x,h,z,w,H,b,c,mat=stone,angle=0){
       m.panel(x,h+H/2,z,w,H,b,c,mat,0,[0,angle,0]);block45(x,z,w,b,h+H,angle,'partition',h)
    }
    const cladding=coffee||bread?0xe2cdb1:sport?0xc5d4d7:artRoom?0x4d5151:0xbaa387;
    m.panel(0,2.421,-5.1,15.4,4.842,.313,cladding,artRoom?cloth:stone);
    block45(0,-5.1,15.4,.31,4.842,0,'partition');
    storefront(m,block45,id,n,x,s,k);
    for(let u of sides){
       const b=u*7.773,pass=coffee&&u===1||bread&&u===-1;
       if(pass){
          // The western coffee shop opens directly to the bakery next
          // door. Both reveals end at the same jamb and lintel positions.
          panel(b,0,-1.62,.19,4.84,7.18,soft45);
          panel(b,0,4.671,.19,4.84,2.321,soft45);
          panel(b,2.827,2.74,.19,2.013,1.541,soft45);
          for(let j of sides)m.panel(u*7.633,1.461,2.741+j*.821,.173,2.928,.127,oak45,wood);
          for(let j of sides)m.panel(u*7.889,1.405,2.74+j*.813,.225,2.811,.111,oak45,wood);
          m.panel(u*7.888,2.853,2.74,.225,.086,1.543,oak45,wood);
          m.panel(u*7.655,2.866,2.738,.211,.178,1.779,oak45,wood);
          m.panel(u*7.648,2.769,2.738,.172,.023,1.532,champ,light);
          label(d,u*7.629,3.393,2.738,1.741,-u*PI/2,coffee?'麦屿　烘焙间':'中庭　咖啡吧',coffee?'P A I N':'P E R L E','#674837')
       }else panel(b,0,.297,.19,4.84,11.063,cladding,artRoom?cloth:stone);
       const v=u*4.71;
       displayFront(m,v,u,true);block45(v,5.702,5.844,.067,4.282);
       m.panel(u*2.011,1.873,5.918,.091,3.746,.109,oak,wood);
       const rack=frame45(plan,'rack'+u),q=turn45(m,rack);
       block45(rack[0],rack[1],4.39,.706,3.951,rack[2]);
       q.panel(0,1.992,-.384,4.432,3.976,.075,artRoom?0x272d33:sport?0x2a5362:brand,flat);
       q.panel(0,.27,-.022,4.295,.485,.642,brand,wood);
       q.panel(0,3.745,-.014,4.367,.366,.674,artRoom?pewter45:oak45,wood);
       for(let j of sides){
          q.panel(j*2.128,1.831,.014,.134,3.661,.698,sport?steel:oak45,sport?metal:wood);
          q.panel(j*2.128,1.838,.369,.051,3.446,.019,gold,metal)
       }
       for(let j=0;j<=4;j++){
          const py=.507+j*.619,lift=shelfLift(j);
          if(j>=3){
             q.panel(0,py,-.266,4.291,.082,.176,oak,wood);
             q.panel(0,py+.025,.089,4.275,.032,.539,0xc6d6d5,glass)
          }else q.panel(0,py,0,4.291,.082,.706,sport?steel:oak,sport?metal:wood);
          if(lift){
             const h=py+.041;
             q.panel(0,h+lift-.006,.011,4.063,.012,.566,0xb6d3d0,glass);
             for(let j of [-1,0,1])q.panel(j*2.022,h+(lift-.012)*.5,.011,.014,lift-.012,.566,0xb6d3d0,glass)
          }
          const h=j===4?3.551:py+.578,w=j===2||j===3?-.238:.218;
          q.panel(0,h-.021,w,4.067,.032,.108,bronze,metal);
          q.panel(0,h-.037,w-.017,4.028,.008,.046,champ,light)
       }
       for(let front of [true,false]){
          let at=front?[v,4.11,0]:frame45(plan,'isle'+u);
          const t=turn45(m,at);
          island(t,id,0,0);
          if(!sport)boutique(t,theme,0,0,brand);
          for(let {x:dx,w,h} of inserts(false,front)){
            t.panel(dx,(.767+h-.015)/2,0,w-.022,h-.782,.778,artRoom?pewter45:brand,wood);
            t.panel(dx,h-.012,0,w,.006,.795,gold,metal);
            t.panel(dx,h-.0045,0,w-.009,.009,.786,artRoom?0x889297:pearl,stone)
          }
          block45(at[0],at[1],3.979,1.012,coffee||bread?1.474:1.276,at[2]);
          for(let k of sides){
             t.disc(k*1.039,4.527,0,.088,.229,bronze,metal,10);
             t.disc(k*1.039,4.411,0,.077,.009,champ,light,10)
          }
       }
       // A broad illuminated threshold, with the turn into each wing
       // held behind the front line of the two street vitrines.
       m.panel(u*6.914,4.379,1.147,.167,.684,7.39,brand,wood);
       m.panel(u*6.815,4.19,1.15,.043,.039,7.262,champ,light)
    }

    const proxy=coffee&&typeof Barista103!=='undefined'?group('中庭咖啡 · 远柜',g):null;
    const t=plan.counter,checkout=proxy?model(proxy,false):turn45(m,t);
    if(coffee){
       const c=0x455c60;
       pad(checkout,0,0,-3.812,4.461,.921,1.183,.21,c,wood,3);
       checkout.panel(0,.969,-3.812,4.53,.096,1.236,pearl,stone);
       block45(0,-3.812,4.534,1.242,1.028);
       for(let j of sides)checkout.panel(j*1.783,.489,-3.201,.012,.716,.017,bronze,metal);
       for(let j=-2;j<=2;j++)checkout.panel(j*.718,.764,-3.197,.328,.028,.04,gold,metal)
    }
    saleDesk(checkout,id);if(proxy)checkout.end();
    block45(t[0],t[1],4.329,1.214,1.067,t[2]);
    const [cx,cz]=here45(t,0,coffee?-1.253:id===18?-1.025:-1.149);
    const [wx,wz]=loc(cx,cz);
    clerk(wx,y,wz,a+t[2]);
    m.panel(0,4.271,5.697,15.62,1.197,.572,brand,flat);
    m.panel(0,3.682,5.92,15.561,.074,.262,gold,metal);
    m.panel(0,4.864,5.887,15.59,.094,.352,blackened,metal);
    m.panel(0,4.862,6.091,15.638,.135,.136,oak,wood);
    m.panel(0,4.848,6.019,14.98,.021,.021,0xffe2b9,light);
    m.panel(0,3.653,5.443,3.855,.156,.791,0x8f8071,metal);
    label(g,0,4.269,6.003,3.775,0,name,eng);
    // The projection of these signs is part of the shop-visibility test.
    if(coffee)label(d,0,.526,.576,1.677,0,name,eng);
    else{
       const X=id===18?-3.221:0,Y=bread?3.684:artRoom?4.032:id===18?3.742:4.126,Z=bread?1.152:id===18?-4.687:-4.402;
       m.panel(X,Y,Z-.129,3.916,.746,.295,brand,flat);
       label(d,X,Y,Z+.034,3.011,0,name,eng,'#ffedca',.593)
    }
    // Suspended publication rack; it does not obstruct either the bakery
    // interconnection or the line between the exterior and the window.
    const printSide=coffee||artRoom?-1:1;
    const px=5.433*printSide,py=2.731,pz=2.234;
    for(let k of sides)m.panel(px+1.117*k,3.979,pz,.024,1.884,.024,gold,metal);
    m.panel(px,py,pz,2.726,1.543,.096,bronze,metal);
    poster(d,coffee?2:bread?3:sport?4:artRoom?1:5,px,py,pz+.056,2.659,1.494,0);
    block45(px,pz,2.746,.107,3.507,0,'lintel',1.953);
    const fine=[];
    const decorate=fn=>fine.push(fn);
    function open(fn){
       if(d.userData.fitOut){d.userData.fitOut();delete d.userData.fitOut}
       g.updateWorldMatrix(true,true);d.updateWorldMatrix(true,true);fn()
    }
    function lanternRing(x,h,z,rx,rz,bandSize,c=bronze){
       const lip=disk(x,z,rx,rz,46),inside=disk(x,z,rx-bandSize,rz-bandSize,46);
       band(m,lip,h,.128,c,metal);band(m,inside,h,.128,c,metal);
       flange(m,lip,inside,h,champ,light);
       flange(m,lip,inside,h+.125,c,metal);
       for(let s of sides)for(let k of sides)
          m.panel(x+s*(rx-bandSize*.5)*.707,(4.872+h)/2,z+k*(rz-bandSize*.5)*.707,.017,4.872-h,.017,bronze,metal)
    }
    function inset(x,z,w,h,depth,r,c,mat=stone){
       const rx=w*.5;
       const arc=(i,u)=>[x+rx*cos(i*PI/24),h-r+r*sin(i*PI/24),z+u];
       for(let i=0;i<24;i++){
          const a=arc(i,0),b=arc(i+1,0);
          m.face(a,b,[b[0],4.793,z],[a[0],4.793,z],c,mat);
          m.face(a,b,arc(i+1,-depth),arc(i,-depth),oak45,wood);
          const p=k=>[arc(k,0)[0],arc(k,0)[1]+.061,z+.007];
          m.face(a,b,p(i+1),p(i),gold,metal)
       }
       for(let j of sides){
          m.panel(x+j*(rx+.064),2.393,z-depth*.502,.128,4.799,depth,c,mat);
          m.panel(x+j*(rx-.014),(h-r)*.5,z-depth*.831,.016,h-r,.032,champ,light)
       }
    }
    function baseUnit(x,z,w,h,b,c=oak45){
       m.panel(x,.049,z,w-.122,.098,b-.118,bronze,metal);
       pad(m,x,.095,z,w,h-.168,b,.082,c,wood,3);
       pad(m,x,h-.073,z,w+.035,.073,b+.04,.098,oyster,stone,3);
       block45(x,z,w+.043,b+.045,h);
       for(let j of [0,1,2])m.panel(x+(j-1)*w*.31,h-.273,z+b/2+.028,.279,.024,.056,gold,metal)
    }
    function woven(x,z,U,V,h,c,bow=.192){
       const len=hypot(U-x,V-z),tx=(U-x)/len,tz=(V-z)/len;
       const p=(a,f,pleats=0)=>{
          const u=bow*4*a*(1-a)+pleats*sin(a*TAU*11+.078*f);
          return [x+(U-x)*a-u*tz,f,z+(V-z)*a+tx*u]
       };
       for(let k=0;k<48;k++){
          const a=k/48,b=(k+1)/48;
          for(let [u,v,col] of [[.11,.267,oak],[.267,.321,pearl],[.321,h-.089,c]])
             m.face(p(a,u,.055),p(a,v,.055),p(b,v,.055),p(b,u,.055),col,cloth)
       }
       for(let k=0;k<4;k++){
          const a=p(k/4,0),b=p((k+1)/4,0),x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
          const w=hypot(b[0]-a[0],b[2]-a[2]),a0=Math.atan2(a[2]-b[2],b[0]-a[0]);
          m.panel(x,h-.04,z,w+.014,.119,.154,bronze,metal,0,[0,a0,0]);
          m.panel(x,.067,z,w+.014,.128,.161,oak45,wood,0,[0,a0,0]);
          block45(x,z,w,.172,h,a0,'partition')
       }
       for(let k of [0,1])m.pole(p(k,0),p(k,h),.058,oak45,wood,9)
    }
    function floorMat(x,z,w,b,finish){
       const p=round(x,z,w,b,.453,6),u=round(x,z,w-.09,b-.09,.416,6);
       flange(m,p,u,.018,gold,metal);
       plate(m,u,.017,finish,cloth)
    }
    if(coffee||bread)perle45();
    else if(sport)swell45();
    else if(artRoom)gallery45();
    else atelier45();
    function perle45(){
       const celadon=0x6d9184,copper=0xc58455;
       if(coffee){
          // Preserve both surveyed counters, the coffee machine, pours
          // and live arm. A flush arch surrounds their reserved volume.
          m.panel(0,2.414,-4.942,5.063,4.801,.187,0xcdb298,wood);
          for(let sign of sides){
             m.panel(sign*2.291,2.401,-4.827,.037,4.731,.052,bronze,metal);
             panel(sign*2.431,0,-4.278,.269,4.577,1.059,quartz);
             m.panel(sign*2.416,2.113,-3.744,.052,4.197,.016,gold,metal)
          }
          inset(0,-3.646,4.607,4.665,1.158,.853,0xe1d3b9);
          for(let j of [-1,0,1])pendant(m,j*1.672,-.34,2.71+(j?0:.278),.361,'roast',copper);
          // End-on copper bread ovens in a curved stone reveal on the
          // pastry side only. The far lane serves a three-hopper mill.
          inset(-4.605,-3.926,3.659,4.116,.779,1.22,0xc08460);
          panel(-4.609,0,-4.379,3.637,3.036,.929,0x683e32,wood);
          for(let k=0;k<2;k++){
             const h=1.396+.792*k;
             m.panel(-4.612,h,-3.893,2.827,.751,.119,0x8a7162,metal);
             m.panel(-4.679,h,-3.831,2.377,.558,.046,0x372627,metal);
             plane(m,-4.679,h-.203,-3.806,2.161,.363,0xc97233,flat);
             plane(m,-4.679,h-.203,-3.798,2.122,.039,0xffbd78,light);
             m.pole([-5.861,h+.199,-3.722],[-3.47,h+.199,-3.722],.034,bronze,metal,9);
             for(let s of sides)m.pole([-4.664+1.061*s,h+.199,-3.72],[-4.664+1.061*s,h+.199,-3.863],.017,silver,metal,7);
             for(let j=0;j<2;j++)m.pole([-3.354,h-.109+j*.215,-3.898],[-3.354,h-.109+j*.215,-3.791],.066,silver,metal,14);
             for(let j=0;j<4;j++)m.panel(-5.471+j*.522,h-.089,-3.76,.433,.128,.082,0xdf9544,flat,.041)
          }
          m.panel(-4.619,3.237,-4.112,2.997,.62,.356,pine45,metal);
          label(d,-4.619,3.247,-3.923,2.62,0,'今日出炉','F O U R N I L   ·   0 2');
          baseUnit(4.568,-4.349,3.818,1.033,1.027,pine45);
          inset(4.599,-3.914,3.742,4.129,.897,1.093,pearl);
          for(let j=-1;j<=1;j++){
             const x=4.559+j*1.066,h=2.198+.229*(j===0);
             spun(m,x,1.667,-4.286,[[.103,0],[.109,.139],[.403,.464],[.401,h-.187],[.389,h-.125],[.277,h-.071],[.062,h]],copper,metal,26);
             for(let p of [.475,h-.25])band(m,disk(x,-4.286,.41,.41,24),1.667+p,.057,gold,metal);
             m.panel(x,2.868,-3.871,.123,1.019,.038,ink,metal);
             m.panel(x,2.867,-3.849,.057,.931,.013,0x865336,wood);
             m.disc(x,1.594,-4.282,.113,.347,bronze,metal,12);
             m.pole([x,1.71,-4.276],[x,1.766,-3.899],.029,blackened,metal,7);
             spun(m,x,1.038,-4.255,[[.119,0],[.153,.071],[.189,.26],[.202,.279],[.176,.261],[.117,.034]],pearl,stone,14);
             label(d,x,2.334,-3.854,.661,0,['日晒','水洗','蜜处'][j+1],['NATURAL','WASHED','HONEY'][j+1])
          }
          // A deep, ribbed espresso canopy runs from the copper supply
          // wall to the curve of the front pastry return.
          const ellipse=disk(-.278,-.372,5.224,2.786,48);
          band(m,ellipse,4.106,.69,0x355957,metal);
          flange(m,ellipse,disk(-.278,-.372,4.937,2.482,48),4.111,oak,wood);
          for(let j=-10;j<=10;j++){
             const x=j*.452,len=4.993*sqrt(1-(x/4.96)**2);
             m.panel(x-.278,4.517,-.372,.113,.184,len,oak45,wood)
          }
          lanternRing(-.278,4.002,-.372,5.166,2.741,.092,copper);
          floorMat(-.223,-1.457,10.428,5.531,0xbaab97);
          // The pastry vitrine is a curved return, with a real stone
          // toe, two brass gallery rails and a low-iron bell glass.
          const x=-2.969,z=.811;
          spun(m,x,0,z,[[.597,0],[.618,.132],[.543,.208],[.524,.696],[.662,.788],[.687,.854],[.637,.887],[.003,.887]],pine45,metal,33);
          for(let j of [.163,.736,.838])band(m,disk(x,z,j===.736?.591:.648,j===.736?.591:.648,30),j,.018,gold,metal);
          m.disc(x,.914,z,.694,.063,quartz,stone,34);
          spun(m,x,.944,z,[[.661,0],[.66,.691],[.641,.79],[.583,.828],[.183,.918],[.002,.918]],sea,glass,37);
          m.disc(x,1.892,z,.084,.094,gold,metal,13);
          block45(x,z,1.375,1.381,1.948);
          for(let j=0;j<2;j++){
             const h=.946+.357*j;
             m.disc(x,h,z,.62,.026,bronze,metal,30);
             m.disc(x,h+.014,z,.602,.018,pearl,flat,30);
             m.disc(x,h+.154,z,.044,.317,gold,metal,8)
          }
          decorate(q=>{
             for(let i=0;i<5;i++){
                const a=TAU*i/5+.155,X=x+.404*cos(a),Z=z+.404*sin(a);
                asset45(d,'crescent',X,.965,Z,-a+PI*.5,1.174);
                asset45(d,'tart',X,1.324,Z,a,1.308)
             }
             for(let i=0;i<3;i++)asset45(d,'tart',x+.19*cos(i*TAU/3),1.324,z+.19*sin(i*TAU/3),i,1.032)
          });
          // Short bent banquette under the non-selling end of the bar.
          pad(m,3.548,.046,1.619,1.977,.303,.751,.367,reed,wood,5);
          pad(m,3.548,.344,1.619,1.984,.147,.766,.366,0xc79965,cloth,5);
          pad(m,3.548,.484,1.344,1.969,.557,.177,.079,0x99704e,cloth,4);
          block45(3.548,1.619,1.988,.777,1.064,0,'seat');
          for(let j of sides)m.panel(3.548+j*.636,.73,1.491,.371,.32,.136,sand,cloth,.034,[-.182,0,j*.129]);
       }else{
          // The neighbouring bakery is a production kitchen with a
          // barrel-lit proofing bench instead of a second espresso bar.
          for(let s of sides)m.panel(s*1.621,4.305,1.033,.032,1.071,.032,bronze,metal);
          floorMat(-.079,-.225,8.086,7.219,0xb1a594);
          for(let j=-3;j<=3;j++){
             const x=j*1.02;
             for(let k=0;k<16;k++){
                const p=(i,h)=>[x+h,3.384+1.354*sin(i*PI/16),-.861+3.219*cos(i*PI/16)];
                m.face(p(k,-.054),p(k,.054),p(k+1,.054),p(k+1,-.054),oak,wood);
                m.pole(p(k,.047),p(k+1,.047),.016,champ,light,5)
             }
          }
          for(let i=0;i<11;i++){
             const x=-5.719+i*1.144;
             m.panel(x,2.04,-4.751,1.116,4.072,.263,i%2?0xcead89:0xc79e73,wood);
             if(i%2===0)m.panel(x,2.223,-4.581,.073,3.337,.073,gold,metal)
          }
          block45(0,-4.754,12.783,.338,4.097,0,'partition');
          // Heat-proof bread baskets, rattan runners and a warm mesh
          // rack stand ahead of the panelled wall, behind the sale run.
          const heat=0xc88e5a;
          for(let side of sides){
             const u=side*4.189;
             m.panel(u,2.182,-4.521,2.176,3.626,.105,0x614435,wood);
             for(let j=0;j<10;j++){
                const x=u-.963+.207*j;
                m.panel(x,2.109,-4.449,.052,3.434,.088,oak,wood)
             }
             for(let j=0;j<4;j++){
                const h=.891+.729*j;
                m.panel(u,h,-4.33,2.082,.063,.397,copper,metal);
                m.panel(u,h-.042,-4.192,1.942,.028,.041,champ,light);
                for(let k of sides){
                   const x=u+k*.486;
                   const loops=(w,d)=>disk(x,-4.318,w,d,18);
                   flange(m,loops(.363,.126),loops(.454,.189),h+.041,reed,wood,.199);
                   for(let k=0;k<4;k++)band(m,loops(.389+k*.022,.143+.016*k),h+.096+.048*k,.014,gold,metal);
                   for(let a=-1;a<=1;a++){
                      const X=x+.21*a;
                      const h0=h+.183;
                      m.pole([X,h0,-4.32],[X+.066*cos(j+a),h0+.149,-4.312],.112,k===1?sand:heat,flat,12);
                      m.pole([X+.021,h0+.063,-4.213],[X-.012,h0+.138,-4.198],.009,0xc6803d,wood,6)
                   }
                }
             }
             block45(u,-4.347,2.181,.457,4.024,0,'display')
          }
          for(let h of [1.279,2.27]){
             m.panel(-.496,h,-4.375,4.296,.066,.382,oak,wood);
             m.panel(-.496,h-.041,-4.218,3.996,.019,.051,champ,light)
          }

          for(let i=-3;i<=3;i++){
             const u=-.481+i*.584;
             for(let j=0;j<2;j++){
                const h=1.687+j*.994;
                const shape0=(t,r)=>[u+.169*cos(t)*r,h+.374*sin(t)*r,-4.337+.119*(1-r*r)];
                for(let k=0;k<20;k++){
                   const a=TAU*k/20,b=a+TAU/20;
                   m.face(shape0(a,1),shape0(b,1),shape0(b,.64),shape0(a,.64),i%2?0xc47d38:0xd9a05c,flat);
                   m.face(shape0(a,.64),shape0(b,.64),[u+.007,h,-4.216],[u-.007,h,-4.216],0xc08040,flat)
                }
                for(let k=-2;k<=2;k++)m.panel(u,h+k*.113,-4.211,.14,.014,.014,sand,flat,0,[0,0,.351])
             }
          }
          label(d,-.491,3.542,-4.557,3.761,0,'长时发酵  ·  现烤','S O U R D O U G H','#442c23',.648);
          const x=.147,z=.199;
          pad(m,x,0,z,2.471,.127,1.437,.35,gold,metal);
          pad(m,x,.123,z,2.38,.772,1.41,.338,reed,wood);
          pad(m,x,.886,z,2.564,.109,1.502,.413,cream,stone);
          block45(x,z,2.561,1.499,1.31);
          for(let s of sides){
             m.panel(x+s*.573,.454,z+.713,.872,.412,.059,pine45,metal);
             m.panel(x+s*.573,.476,z+.744,.574,.047,.049,gold,metal)
          }
          m.pole([x-1.021,1.111,z+.31],[x-.009,1.111,z+.31],.113,oak,wood,17);
          m.pole([x-1.211,1.111,z+.31],[x+.176,1.111,z+.31],.031,reed,wood,12);
          // Low-speed planetary mixer with a whisk, shaped mixing bowl,
          // lock catch, enamel body and graduated speed selector.
          const mixX=x+.708;
          pad(m,mixX,.999,z,.846,.079,.91,.201,pine45,metal,5);
          pad(m,mixX,1.063,z-.362,.274,.713,.187,.068,pine45,metal,5);
          pad(m,mixX,1.704,z-.024,.439,.241,.902,.212,0x326a60,metal,6);
          pad(m,mixX,1.778,z-.023,.453,.039,.906,.213,gold,metal,6);
          m.disc(mixX,1.665,z+.068,.145,.094,steel,metal,16);
          m.disc(mixX,1.558,z+.068,.036,.214,bronze,metal,12);
          for(let j=0;j<6;j++){
             const a=PI*j/6;
             m.pipe([[mixX,1.51,z+.068],[mixX+.107*cos(a),1.389,z+.068+.107*sin(a)],
             [mixX,1.204,z+.069],[mixX-.107*cos(a),1.389,z+.068-.107*sin(a)],[mixX,1.51,z+.068]],.006,steel,metal,4,11)
          }
          spun(m,mixX,1.076,z+.069,[[.119,0],[.191,.019],[.266,.104],[.29,.232],[.29,.341],[.301,.348],[.302,.363],[.27,.361],[.254,.161],[.113,.048],[.001,.038]],silver,metal,28);
          m.pole([mixX,1.826,z+.389],[mixX,1.826,z+.442],.066,brassColor(1),metal,18);
          m.pole([mixX,1.826,z+.444],[mixX,1.826,z+.453],.041,ink,metal,16);
          for(let j=0;j<7;j++){
             const a=(j-3)*.426;
             m.panel(mixX+.091*sin(a),1.826+.087*cos(a),z+.426,.009,.017,.006,pearl,flat,0,[0,0,-a])
          }
          block45(mixX,z,.914,.914,1.962,0,'mixer45',1.01);

          decorate(q=>{
             for(let i=0;i<3;i++)asset45(d,'crescent',x-.847+.356*i,.99,z-.282,i*.253,.879);
             for(let i=0;i<4;i++)asset45(d,'tart',x-.211+i*.201,.995,z-.537,i,1.012)
          });
       }
    }
    function swell45(){
       const tar=0x213c4d,foam=0xe5ebe1,seafoam=0x86aba9;
       // A full return and recessed grid behind the fins. Board tips sit
       // below the top retaining bar; the tail pockets are clear of stock.
       panel(0,0,-4.823,12.972,4.743,.183,tar,metal);
       for(let j=-6;j<=6;j++){
          const u=j*.923;
          m.panel(u,2.041,-4.696,.038,3.967,.063,pewter45,metal);
          if(j%2)plane(m,u,1.223,-4.651,.017,2.251,steel,metal)
       }
       for(let j of [0,1,2,3])m.panel(0,.709+j*1.011,-4.699,12.362,.026,.049,silver,metal);
       for(let j of sides){
          m.panel(6.297*j,2.302,-4.519,.236,4.616,.44,oak45,wood);
          m.panel(6.176*j,2.314,-4.358,.019,4.073,.039,champ,light)
       }
       // Diagonally knotted net between the two rails.
       const net=(x,width,z,h,H,step)=>{
          const L=-width/2,R=width/2;
          for(let s of sides)for(let p=L-(H-h);p<R;p+=step){
             const left=max(L,p),right=min(R,p+H-h);
             if(right-left<.018)continue;
             m.pole([x+left,h+(s>0?left-p:H-h-left+p),z],[x+right,h+(s>0?right-p:H-h-right+p),z],.0069,0x73969b,metal,4)
          }
       };
       net(0,6.842,-4.677,.423,3.817,.26);
       const boarding=[[-2.449,.528,1.063,.149],[-1.54,.981,.913,-.083],[-.763,.739,1.064,-.063],[.102,1.07,.881,.048],[.899,.569,1.113,.046],[1.739,.844,1.018,.019],[2.634,.796,.921,-.139]];
       for(let [index,[u,h,scale,angle]] of boarding.entries()){
          // The strapped lower cradle follows the rolled board; the
          // artwork and rail markings on the boards remain actual meshes.
          const q=turn45(m,[u,-4.362,0]);
          q.panel(0,h-.054,0,.497,.081,.47,reed,wood);
          q.panel(0,h-.187,-.174,.149,.24,.121,bronze,metal);
          for(let s of sides)q.panel(s*.219,h+.086,.189,.041,.229,.056,silver,metal);
          const l=1.132*scale;
          m.panel(u-sin(angle)*l,h+l,-4.217,.523,.033,.019,steel,metal,0,[0,0,angle]);
          decorate(()=>{
             const board=asset45(d,'gun',u,h,-4.426,0,scale,angle);
             // Different lay-ups share the underlying CAD section. Vary
             // the glass tint only; the cedar stringer and fin stay intact.
             board.scale.x*=[1.04,1.08,.923,1.17,.92,.976,1.187][index];
             const tint=[0xeeaf6e,0x85bdb4,0xf5ecd3,0xbd633a,0x578999,0xf5d68f,0x8aafa3][index];
             const base=board.geometry;
             const geo=new T.BufferGeometry();
             for(const key of ['position','normal','surface45'])geo.setAttribute(key,base.attributes[key]);
             geo.setIndex(base.index);
             const rgb=base.attributes.pigment45.clone(),p=base.attributes.position;
             const dye=new T.Color(tint).convertLinearToSRGB();
             for(let i=0;i<rgb.count;i++){
                const h=p.getY(i),x=p.getX(i),t=rgb.getY(i);
                if(base.attributes.surface45.getZ(i)>.001||rgb.getX(i)<.406||rgb.getZ(i)<.413)continue;
                const split=index%2===0?h+.41*x>1.728:h-.38*x<1.139;
                if(t>rgb.getX(i)*1.61)continue;
                const warm=split&&index!==3?.49:0;
                rgb.setXYZ(i,t*L(dye.r,.967,warm),t*L(dye.g,.916,warm),t*L(dye.b,.789,warm))
             }
             geo.setAttribute('pigment45',rgb);geo.boundingSphere=base.boundingSphere;
             board.geometry=geo
          })
       }
       for(let s of sides){
          const u=s*4.753;
          for(let i=0;i<5;i++){
             const h=1.057+.519*i;
             m.panel(u,h,-4.557,1.961,.071,.311,oak,wood);
             for(let j=0;j<3;j++){
                const p=u+(j-1)*.521,k=i*3+j;
                const fin=(t,d)=>[p+.205*t-.134+t*t*.127,h+.044+d*.383*(1-t**1.4),-4.39+.062*d*sin(PI*t)];
                arcFace(m,fin,9,[0x4c8b94,warmGrey,0xc38551][(k+i)%3],flat);
                m.panel(p,h+.058,-4.392,.391,.041,.121,gold,metal)
             }
          }
          label(d,u,3.736,-4.701,1.813,0,s<0?'鱼尾鳍':'长板鳍',s<0?'T W I N   F I N':'S I N G L E')
       }
       block45(0,-4.508,11.987,.435,3.931,0,'display');
       // Walk under a suspended light sail, bracketed by two tapered
       // aluminium tracks. It never cuts the sightline to the board wall.
       const sail=(t,k)=>[(-3.483+6.639*t)*(.656+.364*k),4.16+.421*sin(t*PI)-.342*sin(PI*k)+.097*k,-3.827+k*6.394+.691*sin(t*PI)];
       for(let i=0;i<16;i++)for(let j=0;j<10;j++){
          const a=i/16,b=(i+1)/16,c=j/10,e=(j+1)/10;
          m.face(sail(a,c),sail(a,e),sail(b,e),sail(b,c),i%4===0?0xd4dbce:foam,cloth)
       }
       for(let s of [0,.25,.5,.75,1]){
          const points=Array.from({length:17},(_,i)=>sail(i/16,s));
          m.pipe(points,.036,oak,wood,7,19);
          for(let k of [0,16]){
             const p=points[k];
             m.pole(p,[p[0],4.883,p[2]],.013,silver,metal,6)
          }
       }
       for(let s of [0,1])m.pipe(Array.from({length:16},(_,i)=>sail(s,i/15)),.023,champ,light,6,19);
       floorMat(.117,.098,6.315,6.567,0x8bacae);
       for(let k of sides)for(let i=0;i<4;i++){
          const p=t=>[k*(1.232+.083*i+.419*sin(1.4*t)),.026,-2.13+4.331*t];
          for(let j=0;j<12;j++)m.pole(p(j/12),p((j+1)/12),.0057,pearl,cloth,4)
       }
       // A leaning oval bench faces the fitting screen. The hand wraps
       // and the mesh goggles use the same scale as the try-on equipment.
       const plinth=[-1.009,-.64,-.361],bp=turn45(m,plinth);
       pad(bp,0,.031,0,1.932,.097,.967,.47,bronze,metal);
       pad(bp,0,.124,0,1.757,.251,.882,.415,oak45,wood);
       pad(bp,0,.378,0,1.885,.137,.942,.464,0x759f9c,cloth);
       block45(plinth[0],plinth[1],1.932,.953,.734,plinth[2],'seat');
       for(let j of [0,1,2])bp.pole([-.664+j*.206,.624,-.302],[-.664+j*.206,.624,.187],.101,j===1?0xe3b574:pearl,cloth,13);
       const [gx,gz]=here45(plinth,.434,.057);
       decorate(()=>asset45(d,'goggles',gx,.561,gz,plinth[2],1.02));
       // Curved fitting bay with a full-length framed glass panel, board
       // storage bench and a hanging rack for the three goggle colours.
       const X=-5.112;
       woven(-6.314,1.506,-3.828,1.533,3.174,0xb6b8a7,.381);
       m.panel(X,1.863,2.042,1.599,2.477,.099,travertine,wood);
       m.panel(X,1.896,2.117,1.429,2.284,.054,seafoam,metal);
       m.panel(X,1.896,2.158,1.414,2.271,.013,0xb3d7d8,shade);
       for(let s of sides)m.panel(X+s*.718,1.858,2.158,.031,2.245,.031,champ,light);
       block45(X,2.086,1.627,.194,3.127,0,'partition');
       label(d,-5.132,2.682,2.177,1.377,0,'试戴　试穿','F I T T I N G','#faf1d6',.312);
       m.panel(-3.053,1.523,1.861,1.868,3.046,.124,tar,metal);
       block45(-3.053,1.861,1.868,.124,3.047,0,'partition');
       label(d,-3.053,2.398,1.932,1.312,0,'试戴区','F I T T I N G');
       for(let j of [0,1,2]){
          const u=-3.616+.552*j;
          m.panel(u,1.274,2.074,.369,.061,.363,oak45,wood);
          m.disc(u,1.338,2.076,.128,.055,silver,metal,18);
          spun(m,u,1.36,2.037,[[.072,0],[.053,.039],[.047,.122],[.066,.144],[.091,.21],[.085,.289],[.064,.331],[.022,.347],[.002,.348]],j===0?oak:j===1?oyster:linenBlue,stone,18);
          m.panel(u,1.225,2.264,.19,.071,.018,gold,metal);
          label(d,u,1.225,2.277,.157,0,['S','M','L'][j],'','#262e29',.069);
          decorate(()=>asset45(d,'goggles',u,1.581,2.142,0,1.032+.082*j))
       }
       for(let j of sides)m.panel(-3.049+j*.831,1.508,1.942,.032,2.898,.019,champ,light);
       m.panel(-3.048,2.786,2.121,1.832,.084,.646,oak,wood);
       for(let j=-1;j<=1;j++)m.disc(-3.048+.572*j,2.736,2.338,.098,.023,champ,light,13);
       // A second, oblique hall behind the till holds life jackets. The
       // high shelves are reached from the open ends of this dry aisle.
       const display=[5.123,-.649,-PI/2],rr=turn45(m,display);
       rr.panel(0,3.018,0,4.014,.098,.111,oak,wood);
       for(let k of sides)rr.panel(k*1.941,1.491,0,.097,2.986,.097,silver,metal);
       block45(display[0],display[1],4.014,.151,3.072,display[2],'partition',2.938);
       for(let t of sides){
          block45(5.123,-.649+t*1.941,.115,.115,3.041,0,'post');
          const u=t*1.133;
          rr.panel(u,1.737,-.024,1.141,2.469,.078,seafoam,cloth);
          rr.panel(u,2.945,.019,1.219,.056,.095,gold,metal);
          block45(5.112,-.649+u,.182,1.183,2.964,0,'display');
          for(let s of sides){
             const x=u+s*.253,c=t<0?0xbf633d:0x365c65;
             // Each shoulder pad wraps around the cut-away armhole.
             const at=(side,i,edge,face)=>{
                const w=[.191,.203,.176,.193,.192,.159,.164,.137][i];
                const inner=[.009,.009,.009,.009,.009,.048,.066,.087][i];
                const outer=i===5?.132:w;
                const y=[1.811,1.87,2.012,2.137,2.249,2.348,2.416,2.477][i];
                return [x+side*(edge===0?inner:outer),y,.071+face*.056+.044*(1-edge)*sin((y-1.812)*4.38)]
             };
             for(let side of sides)for(let i=0;i<7;i++){
                for(let f of [0,1])rr.face(at(side,i,0,f),at(side,i+1,0,f),at(side,i+1,1,f),at(side,i,1,f),i===0?tar:c,cloth);
                for(let e of [0,1])rr.face(at(side,i,e,0),at(side,i+1,e,0),at(side,i+1,e,1),at(side,i,e,1),tar,cloth)
             }
             for(let k of [1.929,2.134]){
                rr.panel(x,k,.162,.403,.044,.037,tar,cloth);
                rr.panel(x,k,.195,.064,.061,.029,steel,metal)
             }
             for(let k of sides){
                rr.panel(x+k*.098,2.302,.156,.068,.132,.029,pearl,cloth,0,[0,0,k*.204]);
                rr.pole([x,2.566,.081],[x+k*.159,2.42,.085],.012,reed,wood,7)
             }
             rr.panel(x,2.744,.073,.014,.364,.017,gold,metal)
          }
       }

       const pos=[-1.613,1.51];
       route(...pos,'白浪装备 · 试戴面镜与试穿',()=>{
          if(typeof Outfit9==='undefined'||!Outfit9.fitting('grove',()=>{}))return;
          const session=Trips.active,wearer=partnerModels[state.seat],bone=wearer.bones?.[3];
          if(!session||session.kind!=='fitting9'||!bone)return;
          const g=group('白浪 · 试戴',bone),trial=model(g,false);
          const {eyes,joints}=casts[wearer.type];
          g.position.set(0,eyes[0][1]-joints[3][1]+.003,eyes[0][2]-joints[3][2]+.018);
          const mask=asset45(g,'goggles',0,0,0);
          for(let s of sides)trial.pole([s*.0356,0,.02],[s*.0356,0,.021],.0276,0x6db3bc,glass,19);
          trial.end();g.traverse(o=>o.layers.enable(4));
          const reset=session.free,step=session.tick;
          let style=0,stamp=null;
          const change=()=>{
             const a=Outfit9.resolve(Citizen.profile.appearance,state.seat,session.preview);
             g.visible=style===0;
             if(style<2){a.hat=style===0?'bare':'straw';a.glasses='none'}
             wearer.appearance(a);stamp=session.preview
          };
          change();
          session.title='白浪装备 · 海岸试衣';$('sessionTitle').textContent=session.title;
          session.buttons.splice(1,0,['KeyR',()=>['换草帽','原配饰','戴面镜'][style],()=>{style=(style+1)%3;change()}]);
          session.buttons.find(item=>item[0]==='KeyE')[1]='回展厅';
          session.tick=(dt,input)=>{
             step(dt,input);
             if(stamp!==session.preview)change()
          };
          session.free=()=>{
             g.removeFromParent();for(let o of g.children)if(o!==mask&&o.geometry)o.geometry.dispose();
             reset();wearer.appearance(Outfit9.resolve(Citizen.profile.appearance,state.seat,Citizen.profile.wear))
          };
          Trips.panel(session.buttons)
       },1.166,.89);
    }
    function gallery45(){
       const giclee=['plate81','plate104','plate132'];

       // A folded gallery wall is aimed at the optical tripod. Two
       // splayed wings shorten the sight line into the retail aisles.
       floorMat(.293,-.665,7.238,6.881,0x586267);
       for(let j=-1;j<=1;j++){
          const angle=-j*.154,at=[3.612*j,j?-4.377:-4.659,angle];
          const q=turn45(m,at),W=j?3.589:3.648;
          q.panel(0,1.958,0,W,3.896,.148,j?0x9a9990:0x414a53,cloth);
          q.panel(0,1.089,.082,W-.02,.039,.048,bronze,metal);
          q.panel(0,.179,.065,W,.363,.214,0x5c5045,wood);
          q.panel(0,.296,.185,W-.079,.039,.02,champ,light);
          const dim=j?2.679:3.058,H0=dim*9/16,h=j?2.338:2.473;
          q.panel(0,h,.117,dim+.284,H0+.271,.118,ink,metal);
          q.panel(0,h,.181,dim+.181,H0+.185,.026,pearl,stone);
          q.panel(0,h,.196,dim+.014,H0+.015,.017,bronze,metal);
          const [U,V]=here45(at,0,.211);
          if(typeof Art103!=='undefined'&&Art103.size>0){
             const i=Art103.index(giclee[j+1]);
             Art103.print(d,i,U,h,V,dim,H0,angle);
             const [u,v]=here45(at,0,.116);
             label(d,u,1.255,v,1.782,angle,'《'+Art103.title(i)+'》',Art103.medium(i),j?'#332e24':'#ebdec4',.236)
          }else art(d,U,h,V,dim,H0,angle,j+1);
          q.panel(0,3.574,.359,dim+.137,.092,.101,bronze,metal);
          q.panel(0,3.514,.357,dim+.036,.025,.097,champ,light);
          for(let s of sides)q.panel((dim*.393)*s,3.549,.257,.034,.04,.389,bronze,metal);
          block45(at[0],at[1],W,.433,3.912,angle,'partition')
       }
       // A constellation carried on three different curved tracks. Each
       // lamp has a socket, a drop cable, an opaline lens and a spun shade.
       const sky=(a,k)=>[k*.809+(1.847+k*.327)*cos(a),3.894-.218*k+.166*sin(a),.223+1.568*sin(a)];
       for(let k of [-1,0,1]){
          const line=Array.from({length:39},(_,i)=>sky(TAU*i/38,k));
          m.pipe(line,.029,k?gold:steel,metal,7,42);
          for(let i=0;i<4;i++){
             const t=TAU*i/4+.64*k+.145,[x,h,z]=sky(t,k),len=.365+.397*(.5+.5*cos(3.321*i+2.17*k));
             m.pole([x,4.887,z],[x,h-len,z],.009,bronze,metal,5);
             m.disc(x,h-len,z,.041,.087,gold,metal,9);
             spun(m,x,h-len-.216,z,[[.003,0],[.085,.013],[.144,.077],[.159,.137],[.134,.183],[.037,.213]],i%2?0xffedd2:0xffd79e,light,16);
             m.disc(x,h-len-.079,z,.161,.014,gold,metal,13)
          }
       }
       // Two shallow light boxes set perpendicular to the long walls:
       // one holds a contact sheet; the other illuminates the lamp samples.
       for(let s of sides){
          const at=[s*4.972,1.971,s*.061];
          const q=turn45(m,at),c=s===1?0x4c4b48:0x7c796f;
          q.panel(0,1.731,0,3.183,3.462,.135,c,cloth);
          q.panel(0,.129,0,3.292,.243,.304,bronze,metal);
          q.panel(0,3.501,0,3.273,.115,.314,oak45,wood);
          q.panel(0,3.415,-.119,3.041,.032,.04,champ,light);
          block45(at[0],at[1],3.254,.282,3.557,at[2],'partition');
          if(s===1){
             for(let k=-1;k<=1;k++){
                const h=1.417+.492*cos(k*1.473);
                q.panel(k*.918,(h+3.432)/2,.176,.015,3.432-h,.014,bronze,metal);
                spun(q,k*.918,h,.178,[[.211,0],[.226,.084],[.162,.212],[.034,.262]],k?c:oak,wood,16);
                q.disc(k*.918,h+.014,.178,.198,.018,champ,light,12);
                q.panel(k*.918,h-.277,.092,.459,.042,.116,gold,metal)
             }
          }
          if(typeof Art103!=='undefined'&&Art103.size>0){
             const indices=s<0?['plate72','plate68','plate104']:['plate16','plate24','plate1'];
             for(let j=-1;j<=1;j++){
                const u=j*.968,k=Art103.index(indices[j+1]);
                q.panel(u,1.902,-.116,.943,.62,.081,pearl,stone);
                const [X,V]=here45(at,u,-.162);
                Art103.print(d,k,X,1.902,V,.879,.494,PI+at[2])
             }
          }
       }

       const rigX=-.537,rigZ=-.237;
       pad(m,rigX,.022,rigZ,1.589,.083,1.487,.525,gold,metal,6);
       pad(m,rigX,.092,rigZ,1.531,.041,1.423,.509,ink,wood,6);
       for(let i=0;i<3;i++){
          const a=i*TAU/3-.398,foot=[rigX+.687*cos(a),.123,rigZ+.674*sin(a)],pivot=[rigX+.139*cos(a),1.187,rigZ+.127*sin(a)];
          const p=(t,k)=>[L(foot[0],pivot[0],t)+sin(a)*k,L(foot[1],pivot[1],t),L(foot[2],pivot[2],t)-cos(a)*k];
          m.pole(p(0,0),p(.087,0),.057,silver,metal,10);
          m.pole(p(.065,0),p(.774,0),.035,oak,wood,8);
          for(let s of sides)m.pole(p(.359,s*.044),p(.998,s*.034),.028,reed,wood,9);
          m.pole(p(.387,-.089),p(.387,.087),.052,gold,metal,11);
          m.pole([rigX,.556,rigZ],p(.284,0),.017,gold,metal,8)
       }
       m.disc(rigX,1.189,rigZ,.222,.077,umber,wood,21);
       m.disc(rigX,1.239,rigZ,.153,.043,gold,metal,18);
       block45(rigX,rigZ,1.55,1.432,2.021,0,'tripod');
       let carriage;
       decorate(q=>{
          carriage=group('星图 · 摇摄云台',d,rigX,1.241,rigZ);
          // The bellows faces the pictures; the matte back faces visitors.
          asset45(carriage,'field',0,0,0,PI);
          carriage.rotation.y=-.419;
          const rim=model(carriage,false);
          rim.panel(0,.426,.251,.402,.286,.023,pearl,flat);
          if(typeof Art103!=='undefined'&&Art103.size>0)Art103.print(carriage,Art103.index(giclee[1]),0,.426,.267,.381,.215);
          else art(carriage,0,.426,.267,.381,.215,0,0);
          for(let s of sides){
             rim.panel(s*.061,.426,.271,.0015,.215,.003,pearl,flat);
             rim.panel(0,.426+s*.038,.271,.381,.0015,.003,pearl,flat)
          }
          rim.end()
       });
       route(-.396,1.322,'星图灯饰 · 取景与展画',()=>open(()=>{
           let frame=1,step=0,from=1,last=-3,mix=1;
           const lock=k=>{from=mix;frame=(frame+k+3)%3;last=session.t};
           const session={title:'星图 · 海岸光影展',kind:'rest9',buttons:[
              ['KeyA','左幅',()=>lock(-1)],['KeyD','右幅',()=>lock(1)],
              ['KeyQ','换镜头',()=>step=(step+1)%3,'main'],
              ['Space','留影',()=>Trips.snapshot('海岸光影 · '+piece())],['KeyE','离开',()=>Trips.leave(true)]]};
           function piece(){return typeof Art103==='undefined'||!Art103.size?['晚班快船','藏在夜空的信','风里的白帆'][frame]:Art103.title(Art103.index(giclee[frame]))}
           session.tick=()=>{
              const u=clamp((session.t-last)/.69,0,1);
              mix=L(from,frame,u*u*(3-2*u));
              const xx=(mix-1)*3.612;
              carriage.rotation.y=-Math.atan2(xx-rigX,3.927);
              Trips.status('《'+piece()+'》  ·  '+[28,50,85][step]+' mm','A / D 转动云台　Q 焦距　空格留影')
           };
           session.lens=()=>{
              const tx=(mix-1)*3.612,ty=2.473-.135*abs(mix-1),tz=-4.448+.282*abs(mix-1);
              // The camera sits on the front lens, not in the user's
              // avatar or behind the back of the bellows.
              const aim=Math.atan2(tx-rigX,rigZ-tz);
              Trips.gaze(local(rigX+.475*sin(aim),1.63,rigZ-.475*cos(aim)),local(tx,ty,tz),[46.4,27,16.07][step])
           };
           session.free=()=>{carriage.rotation.y=-.419};
           Trips.begin(session)
       }),1.211,.936);
    }
    function atelier45(){
       const vice=0x345653,mahogany=0x81452c,cent=[.134,-.277,-.208],bench=turn45(m,cent);
       // Grain changes direction across the end-grain island, along the
       // line of the demonstrations. Rods are in the rafters, not in the aisle.
       for(let j=0;j<25;j++)m.panel(-5.764+j*.478,.009,.166,.474,.012,9.746,[0xc2a785,0xd4b991,0xcbb38d][j%3],wood);
       for(let k=-4;k<=4;k++){
          const x=k*1.46;
          m.panel(x,4.597,-.379,.145,.481,8.953,oak,wood);
          for(let f of sides)m.panel(x+f*.063,4.377,-.379,.033,.062,8.966,reed,wood)
       }
       for(let z of [-2.53,1.675]){
          m.panel(0,4.187,z,12.718,.274,.184,umber,wood);
          for(let k=-3;k<=3;k++){
             const u=k*1.753;
             m.disc(u,3.941,z,.129,.271,bronze,metal,12);
             m.disc(u,3.805,z,.115,.013,champ,light,12)
          }
       }
       // Fourteen actual veneer boards and a horizontal rack of turning
       // blanks are separated from the live sale shelves around the corner.
       const woods=[0x90563b,0xdab489,0xab7652,0x664439,0xc19460,0xd8c7a2,0xad6241];
       m.panel(-2.583,2.178,-4.862,6.093,4.354,.121,0x4c4035,wood);
       for(let k=0;k<14;k++){
          const x=-5.339+k*.427,h=2.779-.397*cos(k*1.341);
          m.panel(x,h*.5+.24,-4.757,.402,h,.097,woods[(k+2)%7],wood,0,[0,.088,0]);
          plane(m,x,h+.119,-4.673,.136,.054,pearl,cloth);
          for(let j=0;j<3;j++)plane(m,x-.036+j*.028,h+.132,-4.669,.017,.026,umber,flat)
       }
       block45(-2.583,-4.809,6.096,.221,4.371,0,'partition');
       m.panel(3.806,2.334,-4.835,5.373,4.578,.173,vice,wood);
       for(let i=-4;i<=4;i++){
          const h=2.652+.263*i,u=3.686;
          m.panel(u,h,-4.708,4.683,.064,.055,0x39524a,wood);
          for(let k of sides)m.panel(u+2.24*k,h,-4.591,.039,.084,.216,gold,metal)
       }
       baseUnit(3.822,-4.244,5.239,1.007,1.051,mahogany);
       for(let j=-3;j<=3;j++){
          const u=3.74+j*.613;
          for(let k=0;k<2;k++){
             m.panel(u,1.867+k*.936,-4.653,.289,.691,.115,woodColor(j+k+4),wood,0,[0,.23,0]);
             m.pole([u,2.149+k*.936,-4.797],[u,2.149+k*.936,-4.459],.026,brassColor(1),metal,8);

          }
          m.pole([u,1.132,-4.355],[u,1.132,-3.991],.117,woods[j+3],wood,18);
          m.pole([u,1.132,-3.987],[u,1.132,-3.975],.037,gold,metal,12)
       }
       block45(3.805,-4.671,5.374,.416,4.533,0,'partition',1.011);
       m.panel(3.796,3.663,-4.415,4.733,.192,.54,oak45,wood);
       m.panel(3.796,3.557,-4.238,4.566,.023,.131,champ,light);
       label(d,3.787,3.958,-4.688,2.247,0,'木样与拼接','V E N E E R   /   0 5');
       // One veneer atlas, with the radial and cross-cut samples paired
       // by species. Thin brass pins stand proud of the paper labels.
       const atlas=R8.canvasTexture(1008,640,(p,w,h)=>{
          const names=['白蜡木','柚木','胡桃木','樱桃木','榉木','橡木','枫木'];
          const hue=['#deb984','#b7794f','#78513e','#a8613f','#ce9972','#bb9161','#e0c49f'];
          for(let k=0;k<2;k++)for(let j=0;j<7;j++){
             p.save();p.translate(j*144,k*320);
             p.fillStyle=hue[j];p.fillRect(0,0,144,320);
             p.beginPath();p.rect(0,0,144,320);p.clip();
             const seed=j+71*k,ox=17+273*hash(seed,7),oy=47+211*hash(j,28);
             // Project a wandering annual ring field onto both cut planes.
             for(let i=-32;i<137;i++){
                const base=i*2.823,wide=.314+1.183*hash(i,seed);
                p.lineWidth=wide;
                p.strokeStyle=i%4===1?'rgba(255,224,178,.42)':'rgba(75,36,19,'+(.052+.237*hash(i,j+2))+')';
                p.beginPath();
                if(k){
                   for(let s=0;s<=44;s++){
                      const a=s*TAU/44,r=abs(base)*(.951+.031*sin(3*a+j)+.043*sin(2*a)+.009*cos(9*a));
                      p.lineTo(ox+r*cos(a),oy+.817*r*sin(a))
                   }
                }else for(let b=0;b<=64;b++){
                   const y=b*5,v=18*sin(y*.023+j*4)*expW(base/167)+
                      37*expW((y-oy)/81)*expW((base-ox)*.021)+1.291*sin(y*.068+i*.277);
                   p.lineTo(base+v,y)
                }
                p.stroke()
             }
             for(let z=0;z<130;z++){
                p.fillStyle=z%3?'rgba(44,23,9,.18)':'rgba(253,228,196,.269)';
                p.fillRect(hash(z,j+143)*144,hash(seed,z+67)*320,1,1+4*hash(j,z))
             }
             p.fillStyle='#ebdfc5';p.fillRect(14,244,116,59);
             p.fillStyle='#423325';p.textAlign='center';
             p.font='500 24px "Songti SC",serif';p.fillText(names[j],72,269);
             p.font='13px sans-serif';p.fillText('0'+(j+1)+'   /   '+(k?'横切':'径切'),72,293);
             p.restore()
          }
          function expW(t){return Math.exp(-t*t)}
       },'木样册 · 径切与横切');
       const samples=[],tex=[],indices=[];
       for(let j=0;j<7;j++)for(let k=0;k<2;k++){
          const x=3.74+(j-3)*.613,h=1.867+k*.936,z=-4.653,first=samples.length/3;
          for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
             samples.push(x+cos(.23)*u*.141+sin(.23)*.062,h+.338*v,z-sin(.23)*u*.141+cos(.23)*.062);
             tex.push((j+.5+.481*u)/7,1-(k+.5-.486*v)/2)
          }
          indices.push(first,first+1,first+2,first,first+2,first+3)
       }
       const sheet=new T.BufferGeometry();
       sheet.setAttribute('position',new T.Float32BufferAttribute(samples,3));sheet.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
       sheet.setIndex(indices);sheet.computeVertexNormals();
       R8.draw(d,sheet,material(new T.MeshPhongMaterial({map:atlas,shininess:12,specular:0x121517}),'木样 · 生长轮'),'岛木 · 木样图谱',false);
       // Metal clamps on a proper wall rail, with sliding shoes, threaded
       // spindles and a lower support for the bladed hand tools.
       for(let s of sides){
          const u=s>0?.809:-6.087;
          m.panel(u,2.138,-4.716,.635,3.857,.239,0x524238,wood);
          m.panel(u,3.438,-4.491,.636,.159,.267,reed,wood);
          for(let k of sides){
             const x=u+k*.143,h=k>0?1.41:1.962;
             m.panel(x,2.436,-4.379,.044,1.97,.083,steel,metal);
             m.panel(x,3.379,-4.264,.119,.121,.297,vice,metal);
             m.panel(x,h,-4.264,.113,.138,.296,vice,metal);
             m.disc(x,h+.129,-4.147,.023,.493,silver,metal,8);
             m.disc(x,h+.381,-4.147,.047,.024,bronze,metal,10);
             m.disc(x,h-.184,-4.147,.041,.186,mahogany,wood,9)
          }
          block45(u,-4.516,.644,.58,4.068,0,'display')
       }

       // Solid beech trestle, dog holes, sliding vise and a screwed tap.
       for(let s of sides){
          const x=1.086*s;
          bench.panel(x,.108,0,.289,.167,1.045,reed,wood);
          for(let k of sides){
             bench.panel(x,.467,k*.383,.204,.781,.192,oak,wood);
             bench.panel(x,.186,k*.494,.086,.067,.049,mahogany,wood);
             bench.panel(x,.772,k*.493,.131,.052,.026,mahogany,wood);
             bench.pole([x,.507,k*.442],[x,.507,k*.492],.027,gold,metal,9)
          }
          bench.panel(x,.804,0,.224,.107,1.129,woodColor(1),wood)
       }
       bench.panel(0,.306,0,2.518,.151,.165,reed,wood);
       for(let j=-3;j<=3;j++)bench.panel(0,.389+j*.042,0,1.918,.039,.492,woods[j+3],wood);
       bench.panel(0,.894,0,2.947,.112,1.186,reed,wood);
       for(let k=0;k<9;k++){
          const z=(k-4)*.132;
          bench.panel(0,.965,z,2.939,.031,.13,k%2?0xbe9064:0xd4a375,wood)
       }
       for(let s of sides)bench.panel(s*1.464,.919,0,.091,.146,1.21,woodColor(1),wood);
       for(let j=-7;j<=7;j++)bench.disc(j*.167,.982,.49,.022,.004,mahogany,wood,10);
       // All rotating hardware remains inside the returned footprint.
       bench.panel(-.877,.851,.702,.792,.249,.186,mahogany,wood);
       for(let k of sides)bench.pole([-.877+k*.311,.829,.534],[-.877+k*.311,.804,.825],.031,steel,metal,9);
       bench.pole([-.877,.828,.58],[-.877,.828,.933],.063,bronze,metal,12);
       bench.pole([-.877,.594,.877],[-.877,1.083,.877],.026,oak,wood,10);
       for(let y of [.604,1.084])bench.disc(-.877,y,.877,.048,.073,mahogany,wood,12);
       const [bx,bz]=here45(cent,0,.124);
       block45(bx,bz,3.034,1.594,1.352,cent[2],'work45');
       bench.panel(.604,.769,.611,1.528,.333,.064,vice,metal);
       const [labelX,labelZ]=here45(cent,.604,.648);
       label(d,labelX,.768,labelZ,1.244,cent[2],'直 榫 试 作','M O R T I S E    /    T E N O N');
       // Three-piece walls of the through-mortise leave a real opening.
       // During disassembly the tongue clears the face by 38 cm.
       let tenon,mallet;
       decorate(q=>{
          const j=group('木样 · 手作台',d,cent[0],.982,cent[1],cent[2]),v=model(j,false);
          const hx=-.348,hz=.033;
          for(let s of sides){
             v.panel(hx,.107,hz+.226*s,.336,.211,.254,0x7d4831,wood);
             v.panel(hx,.107+.081*s,hz,.336,.049,.198,0x7d4831,wood);
             v.panel(hx+.174,.108,hz+s*.296,.016,.164,.071,oak,wood)
          }
          tenon=group('白蜡木 · 可动榫头',j,-.18,0,hz);
          const a=model(tenon,false);
          a.panel(.352,.106,0,.704,.207,.278,0xdfae72,wood);
          a.panel(-.176,.106,0,.354,.101,.179,0xe6be8c,wood);
          for(let s of sides)a.panel(.081,.209,s*.116,.136,.004,.01,umber,wood);
          a.end();
          mallet=group('连接 · 木槌',j,1.004,.382,-.004);
          const b=model(mallet,false);
          b.pole([.045,0,0],[.118,.007,-.372],.039,umber,wood,12);
          b.panel(0,0,0,.229,.14,.131,reed,wood,.011);
          for(let s of sides)b.panel(.101*s,0,0,.017,.149,.136,gold,metal);
          b.end();
          asset45(j,'plane',-.963,.001,-.124,.293,1.654);
          for(let t of [-1,0,1]){
             const z=-.421+t*.088;
             v.pole([-.105,.032,z],[.498,.032,z],.021,steel,metal,7);
             v.pole([.269,.031,z],[.52,.031,z],.038,woods[2+t],wood,11)
          }
          // Slotted carpenter's square with inset half-centimetre marks.
          v.panel(.88,.021,.395,.067,.037,.278,steel,metal);
          v.panel(.523,.013,.421,.798,.023,.067,steel,metal);
          for(let i=0;i<24;i++)ledge(v,.151+.029*i,.027,.419,.005,i%4?.022:.046,ink,metal);
          v.end();mallet.position.set(1.163,.079,.026)
       });
       route(.131,1.209,'岛木工房 · 试装直榫',()=>open(()=>{
          let target=0,current=0,hammer=0;
          const session={kind:'rest9',title:'岛木 · 通榫试作',buttons:[
             ['Space','合榫',()=>{target=0;hammer=session.t+.707},'main'],
             ['KeyQ','拆榫',()=>{target=.448;hammer=-9}],
             ['KeyF','留影',()=>Trips.snapshot('岛木工房 · 榫肩与卯眼')],
             ['KeyE','离开',()=>Trips.leave(true)]
          ]};
          session.enter=()=>{current=target=.448;hammer=-9;tenon.position.x=.268};
          session.tick=dt=>{
             current=L(current,target,1-Math.exp(-dt*5.38));
             const amount=clamp((session.t-hammer)/.627,0,1),p=sin(PI*amount)**2;
             tenon.position.x=-.18+current;
             mallet.position.set(1.163-.519*p,.079+.226*sin(TAU*amount)**2+.034*p,.026);
             mallet.rotation.z=.179*p;
             Trips.status(current>.011?'榫头对准卯眼':'已合榫 · 两肩贴合','空格合榫　Q 拆开　F 留影')
          };
          session.free=()=>{tenon.position.x=-.18;mallet.position.set(1.163,.079,.026);mallet.rotation.z=0};
          session.lens=()=>Trips.gaze(local(.624,2.024,1.337),local(.206,1.079,-.273),45);
          Trips.begin(session)
       }),1.219,.957);
       // Slotted returns let the public workbench read as a separate
       // bay. Oversailing finger joints link the curved ends overhead.
       for(let j of sides){
          const u=j*3.473,Z=1.971;
          const row=turn45(m,[u,Z,j*.087]);
          row.panel(0,.187,0,1.856,.374,.272,0x785138,wood);
          row.panel(0,1.747,0,1.839,2.782,.136,0xcebc95,cloth);
          row.panel(0,3.229,0,1.863,.193,.199,woodColor(5),wood);
          row.panel(0,3.103,-.087,1.747,.03,.041,champ,light);
          for(let i=-3;i<=3;i++){
             const X=i*.242;
             row.panel(X,2.419,.104,.061,4.792,.073,oak45,wood,0,[0,j*.249,0]);
             row.panel(X,2.221,-.086,.012,3.342,.013,mahogany,wood)
          }
          block45(u,Z,1.863,.279,4.781,j*.087,'partition');
          for(let i=0;i<11;i++){
             const p=(k,h)=>[j*(2.57-.656+.656*cos(k*PI/22)),2.68+.681*sin(k*PI/22)+h,1.994];
             m.face(p(i,0),p(i+1,0),p(i+1,.127),p(i,.127),reed,wood);
             m.pole(p(i,.011),p(i+1,.011),.014,champ,light,6)
          }
          for(let k=0;k<3;k++)m.panel(j*(2.059+k*.152),3.264,1.994,.128,.267,.217,oak45,wood);
       }
       m.panel(0,3.394,1.993,5.242,.147,.145,0x835633,wood);
       m.panel(0,3.328,2.036,3.856,.032,.027,champ,light);
       block45(0,1.991,5.093,.203,3.486,0,'lintel',3.291);

       // Independently hung task spots over the working end.
       for(let k of sides){
          const u=k*1.156;
          m.pole([u,4.756,-.364],[u,3.811,-.364],.023,gold,metal,7);
          m.pole([u,3.811,-.364],[u*.756,3.369,-.363],.039,bronze,metal,8);
          spun(m,u*.758,3.047,-.363,[[.307,0],[.312,.041],[.23,.132],[.097,.278],[.057,.321]],vice,metal,19);
          m.disc(u*.758,3.053,-.363,.293,.024,champ,light,16)
       }
       function woodColor(k){return woods[k%7]}
    }
    m.end();
    g.userData.shop=true;d.userData.trade=theme;d.userData.edition=programme[id];
    d.userData.fitOut=()=>{
       const q=model(d,false);
       if(coffee)tradeWall(d,q,id,proxy);
       else cash(turn45(q,t),1.779,1.046,-.087);
       for(let fn of fine)fn(q);
       q.end();
       // Every croissant of a given mould occupies one static instanced
       // batch. The neighbouring plates and the animated parts remain separate.
       if(coffee||bread){
          for(const tag of ['crescent','tart']){
             const members=d.children.filter(o=>o.isMesh&&o.geometry===mesh45.get(tag));
             if(members.length<2)continue;
             const batch=new T.InstancedMesh(members[0].geometry,finish45,members.length);
             batch.name='潮庭 · 烘焙样品 '+tag;batch.receiveShadow=true;
             members.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);d.remove(o)});
             batch.computeBoundingSphere();d.add(batch)
          }
       }
    };
    stockSpace(n,s,k,key,name);
    if(coffee){
       route(1.404,-2.185,'中庭咖啡 · 试试手冲',()=>open(()=>d.userData.testPiece()),1.117,.881);
       point('cafe','中庭咖啡',1,-27.011,10,-PI/2,-.052,'二层西廊。可选购咖啡、便当与甜点。')
    }
 }
 // The two walking axes and the turns around the dome are deliberately
 // left open. All heights below are measured from the terrace slab.
 function waterWalk45(){
   const y=6*H,room=part('天窗花园 · 浅水庭',0,y,0,17.67,108),m=model(room,false);
   room.userData.water45=true;
   const tone=0x80b1ad,flag=0xd6cdba,olive=0x527456,inkBlue=0x284853;
   const pool=material(R8.plain,'浅水庭 · 水面');
   const shader=pool.onBeforeCompile;
   pool.customProgramCacheKey=()=>'tide-basin-45';
   pool.onBeforeCompile=(sh,...opts)=>{
      shader.call(pool,sh,...opts);
      sh.uniforms.rillTime45=waveTime;
      sh.fragmentShader='uniform float rillTime45;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 uvR45=tideP.xz;
         float tR45=rillTime45*.84;
         vec2 sR45=vec2(sin(uvR45.x*2.82+uvR45.y*1.638+tR45),cos(uvR45.y*4.439-uvR45.x*.671-1.38*tR45));
         vec2 nR45=sin(uvR45*vec2(17.006,26.137)+sR45.xy*2.36+vec2(.82,-1.04)*tR45);
         vec3 wr45=normalize(vec3(.037*sR45.x+.012*nR45.x,1.,.022*sR45.y+.009*nR45.y));
         vec3 vR45=normalize(inverseTransformDirection(vViewPosition,viewMatrix));
         vec3 rR45=reflect(-vR45,wr45);
         float fR45=pow(1.-clamp(dot(wr45,vR45),0.,1.),3.34);
         vec3 skyR45=mix(vec3(.812,.892,.871),vec3(.136,.338,.572),smoothstep(.013,.82,rR45.y));
         vec2 wR45=abs(fract((uvR45+.052*sR45+.016*nR45)/.229)-.5);
         vec2 aaR45=max(fwidth(uvR45)*4.34,vec2(.014));
         float gridR45=max(0.,1.-min(smoothstep(.0,aaR45.x,wR45.x),smoothstep(.0,aaR45.y,wR45.y)));
         float reflectR45=smoothstep(.92,1.,sin(8.*rR45.x+6.8*rR45.y+2.47*rR45.z));
         float causticR45=pow(abs(nR45.y*.7+nR45.x*.3),9.);
         vec3 bedR45=mix(vec3(.031,.217,.196),vec3(.032,.101,.126),tideDusk);
         bedR45+=vec3(.62,.84,.78)*(.163*causticR45+.087*gridR45)*(1.-.73*tideDusk);
         vec3 sheenR45=mix(skyR45,vec3(.031,.073,.112),tideDusk)+vec3(1.,.731,.323)*reflectR45*(.091+.396*tideDusk);
         outgoingLight=mix(bedR45+outgoingLight*.176,sheenR45,.276+.694*fR45);
         #include <opaque_fragment>`)
   };
   const pond=(x,z,w,d)=>{
      const edge=round(x,z,w,d,min(w,d)*.39,8),lip=round(x,z,w-.278,d-.278,min(w,d)*.39-.139,8);
      band(m,edge,.014,.36,flag,stone);band(m,lip,.249,.125,inkBlue,stone);
      flange(m,edge,lip,.373,pearl,stone);
      band(m,edge,.11,.032,gold,metal);
      plate(m,lip,.315,tone,pool);
      // Switch back to a series of true chord widths at the semicircles.
      const horizontal=w>d,span=max(w,d),depth=min(w,d),r=depth*.39;
      inside(x,z,horizontal?span-2*r:depth,horizontal?depth:span-2*r,y,y+.377,'pond45');
      for(let side of sides)for(let j=0;j<5;j++){
         const l=span*.5-r+(j+.5)*r/5,b=depth-2*r+2*sqrt(max(0,r*r-((j+.386)*r/5)**2));
         inside(x+(horizontal?side*l:0),z+(horizontal?0:side*l),horizontal?r/5:b,horizontal?b:r/5,y,y+.381,'pond45')
      }
      shadow(x,y,z,w+.1,d+.063)
   };
   // Repeated flowers use one compact, locally instanced mesh for each
   // plant. There is no texture card, wind ticker or per-petal object.
   const flowers=[],pads=[],leaves=[];
   const clusters=new Map();
   function zone(x,z){
      const bucket=Math.floor(x/14)+'-'+Math.floor(z/14);
      if(!clusters.has(bucket)){
         const u=14*(Math.floor(x/14)+.5),v=14*(Math.floor(z/14)+.5);
         const detail=part('水榭 · 近观 '+bucket,u,y,v,9.366,25.47);
         detail.userData.water45=true;
         const pair=[group('叶影 · 近',detail),group('叶影 · 中',detail)];
         detail.userData.leaf45=pair;clusters.set(bucket,detail)
      }
      return clusters.get(bucket)
   }
   function cluster(x,z,r,k,L=0){
      for(let j=0;j<6;j++){
         const a=j*2.399+k*.367,u=x+.343*cos(a)*r,v=z+.409*sin(a)*r;
         pads.push([u,L+.321+.002*j,v,r*(.57+.45*hash(j,k)),a])
      }
      flowers.push([x,L+.328,z,r*.953,k]);
      if(k%2)flowers.push([x-.259*r,L+.341,z-.232*r,.784*r,k+2])
   }
   function nurseryBatch(name,rows,maker){
      for(let level of [0,1]){
         const tmp=new T.Group(),q=model(tmp,false);maker(q,level);q.end();
         const tiles=new Map();
         for(let [x,h,z,k,a] of rows){
            const parent=zone(x,z);
            if(!tiles.has(parent))tiles.set(parent,[]);
            tiles.get(parent).push([x-parent.position.x,h,z-parent.position.z,k,a])
         }
         for(let obj of tmp.children)for(let [parent,rows] of tiles){
            const batch=new T.InstancedMesh(obj.geometry,obj.material,rows.length);
            batch.receiveShadow=true;batch.name='水庭 · '+name;
            rows.forEach(([x,y,z,k,a],i)=>batch.setMatrixAt(i,new T.Matrix4().makeRotationY(a).scale(new V(k,k,k)).setPosition(x,y,z)));
            batch.computeBoundingSphere();parent.userData.leaf45[level].add(batch)
         }
      }
   }
   function flower(q,mid){
      const count=mid?2:4;
      for(let i=0;i<(mid?8:17);i++){
         const k=i<9?1:.693,a=i*2.401;
         const pt=(t,side)=>{
            const v=t*.196*k,b=side*.067*sin(PI*t)**.68;
            return [v*cos(a)-b*sin(a),.043+.181*t+.046*side*side-.146*k*t*t,v*sin(a)+b*cos(a)]
         };
         for(let j=0;j<count;j++)for(let s of sides)q.face(pt(j/count,0),pt(j/count,s),pt((j+1)/count,s),pt((j+1)/count,0),i<9?0xd67478:0xf5aaa0,cloth)
      }
      if(!mid)spun(q,0,.056,0,[[.021,0],[.054,.035],[.046,.052],[.009,.06]],0xe7b259,cloth,12)
   }
   function padLeaf(q,mid){
      const n=mid?6:16;
      const pt=t=>[.196*cos(t),.014+.008*sin(5*t),.155*sin(t)];
      for(let j=0;j<n;j++){
         const a=.33+j*5.683/n,b=a+5.683/n;
         q.face([.027,.012,0],pt(a),pt((a+b)/2),pt(b),j%2?0x507c54:0x5a8457,cloth)
      }
   }
   function edgePlant(q,mid){
      const n=mid?3:6;
      for(let j=0;j<(mid?6:11);j++){
         const a=j*2.39995,v=.68+.41*hash(j,3);
         const p=(t,s)=>{
            const u=.043+t*(.184+.31*hash(j,32))+.103*t*t;
            const w=s*.072*sin(PI*t)**.824;
            const h=(1.217*t-.71*t*t-.19*t**4*hash(j,61))*v;
            return [u*cos(a)-w*sin(a),h+abs(s)*.033*sin(PI*t)+.018*s*sin(TAU*t),u*sin(a)+w*cos(a)]
         };
         for(let k=0;k<n;k++)for(let s of sides){
            const edge=j%3===0?0x80995d:j%3===1?0x427659:0x477452;
            q.face(p(k/n,0),p(k/n,s),p((k+1)/n,s),p((k+1)/n,0),k%3===2?edge:0x497a50,cloth)
         }
         if(!mid&&j%3===0)for(let k=1;k<5;k++){
            q.face(p(k/6,-.028),p(k/6,.028),p((k+1)/6,.028),p((k+1)/6,-.028),0x8dae69,cloth)
         }
      }
   }
   // The raised arc hugs the curve of the original skylight at all
   // sample points; 0.278 m pedestrian clearance is tested on both sides.
   for(let s of sides){
      const arc=(t,r)=>[s*(10+r*cos(.084+1.119*t)),11+r*sin(.084+1.119*t)];
      const p=(t,r,h)=>v(arc(t,r),h);
      for(let i=0;i<32;i++){
         const t=i/32,u=(i+1)/32;
         for(let r of [6.367,7.457]){
            const k=r>7?-1:1;
            m.face(p(t,r,0),p(t,r,.432),p(u,r,.432),p(u,r,0),pearl,stone);
            m.face(p(t,r,.432),p(t,r+k*.128,.432),p(u,r+k*.128,.432),p(u,r,.432),flag,stone);
            m.face(p(t,r+k*.128,.317),p(t,r+k*.128,.433),p(u,r+k*.128,.433),p(u,r+k*.128,.317),0x4a817f,stone);
            m.face(p(t,r-k*.005,.326),p(t,r-k*.005,.346),p(u,r-k*.005,.346),p(u,r-k*.005,.326),gold,metal)
         }
         m.face(p(t,6.49,.361),p(t,7.334,.361),p(u,7.334,.361),p(u,6.49,.361),tone,pool);
         if(i%7===3){const [x,z]=arc(t,6.912);cluster(x,z,.71,i,.046)}
      }
      for(let j of [0,1]){
         const a=arc(j,6.367),b=arc(j,7.457);
         strut(m,a,b,.202,.216,.412,pearl,stone)
      }
      for(let j=0;j<10;j++){
         const a=arc(j/10,6.912),b=arc((j+1)/10,6.912);
         inside((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(a[1]-b[1],a[0]-b[0])+.042,1.104,y,y+.435,'pond45',Math.atan2(a[1]-b[1],b[0]-a[0]))
      }
   }
   function bed(x,z,w,d,h,flowering=true){
      pad(m,x,0,z,w,.138,d,.428,bronze,metal,5);
      pad(m,x,.135,z,w,h-.135,d,.433,pearl,stone,6);
      pad(m,x,h,z,w-.151,.039,d-.151,.4,olive,flat,5);
      inside(x,z,w,d,y,y+h+.044,'planter');
      const N=Math.ceil(max(w,d)*1.85);
      for(let j=0;j<N;j++){
         const t=(j+.5)/N-.5,k=hash(j,Math.round(z*10));
         const u=x+(w>d?t*(w-.55):.36*k-.18),v=z+(w>d?.36*k-.18:t*(d-.55));
         leaves.push([u,h+.018,v,.773+.706*k,j*2.468]);
         if(flowering){
            const dx=.116*sin(j*3.748);
            m.pole([u,h,v],[u+dx,h+.473+k*.401,v],.007,olive,wood,5);
            flowers.push([u+dx,h+.446+k*.401,v,.581+k*.247,j*.843])
         }
      }
      shadow(x,y,z,w,d)
   }
   function veil(x,z,U,V,h,c){
      const l=hypot(U-x,V-z),dx=(U-x)/l,dz=(V-z)/l;
      const p=(t,h,w=0)=>{
         const k=.358*sin(t*PI)+w;
         return [x+(U-x)*t-k*dz,h,z+(V-z)*t+k*dx]
      };
      for(let j=0;j<68;j++){
         const a=j/68,b=(j+1)/68;
         for(let [lo,hi,col] of [[.156,.412,oak],[.412,.457,sand],[.457,h-.312,c],[h-.312,h-.27,champ],[h-.27,h-.128,c]]){
            const at=(t,y)=>p(t,y,.043*sin(11*TAU*t+.12*y));
            m.face(at(a,lo),at(b,lo),at(b,hi),at(a,hi),col,cloth)
         }
      }
      for(let f of [0,.5,1]){
         m.pole(p(f,0),p(f,h+.046),.057,bronze,metal,8);
         m.pole(p(f,.219,-.051),p(f,h-.246,-.051),.011,champ,light,6)
      }
      for(let j=0;j<5;j++){
         const a=p(j/5,0),b=p((j+1)/5,0);
         for(let k of [.107,h-.096])strut(m,[a[0],a[2]],[b[0],b[2]],k,.172,.181,oak,wood);
         inside((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(a[0]-b[0],a[2]-b[2]),.178,y,y+h,'partition',Math.atan2(a[2]-b[2],b[0]-a[0]))
      }
   }
   function nook(x,z,s,caption,screen=true){
      const a=s*PI/2;
      pad(m,x,0,z,3.686,.034,4.518,.861,0xbbab92,stone,7);
      for(let j of sides){
         const X=x-.167*s,Z=z+.943*j,A=a+j*.284*s;
         const parent=zone(X,Z);asset45(parent,'sling',X-parent.position.x,.036,Z-parent.position.z,A);
         inside(X,Z,.849,.856,y+.024,y+.954,'seat',A);
         shadow(X,y,Z,1.002,1.031)
      }
      const u=x+.104*s;
      m.disc(u,.071,z,.287,.069,bronze,metal,18);
      spun(m,u,.096,z,[[.201,0],[.139,.048],[.108,.38],[.334,.444]],oak,wood,21);
      m.disc(u,.556,z,.392,.063,oyster,stone,23);
      porcelain(m,u,.59,z);inside(u,z,.78,.78,y,y+.779,'table');
      if(screen)veil(x-1.138*s,z-1.81,x-1.207*s,z+1.821,2.379,s===1?0x4d827a:0xae8d64);
      // Tensile fan above the leeward side. The perforated selvedge
      // follows the weighted edge; the opposite lip frames the pool.
      if(screen){
         const pt=(u,v)=>{
            const t=2*u-1;
            return [x+s*(-1.39+2.931*v+.091*sin(PI*v)+.161*t*t),
              2.894+.264*t*t+.16*v-.273*sin(PI*v)*(1-.51*t*t)+.019*cos(PI*12*u),
              z+2.009*t+.134*t*sin(PI*v)]
         };
         const flysheet=Skins10.create(X,F+y,Z,.121);
         for(let j=0;j<24;j++)for(let k=0;k<7;k++){
            const u=j/24,v=k/7,e=1/24,f=1/7;
            flysheet(pt(u,v),pt(u+e,v),pt(u+e,v+f),pt(u,v+f));
            m.face(pt(u,v),pt(u+e,v),pt(u+e,v+f),pt(u,v+f),j<2||j>=22?0xb69062:0xefe1c6,cloth)
         }
         for(let u of [0,.25,.5,.75,1]){
            m.pipe(Array.from({length:9},(_,k)=>pt(u,k/8)),.032,reed,wood,6,13)
         }
         for(let v of [0,1])m.pipe(Array.from({length:23},(_,j)=>pt(j/22,v)),.027,bronze,metal,6,28);
         for(let t of [0,1]){
            const a=pt(t,0),b=pt(t,.43);
            const U=x-1.222*s,V=z+(t-.5)*3.606;
            m.pole([U,2.3,V],a,.048,oak,wood,8);
            m.pole([U,2.3,V],b,.046,oak,wood,8);
            m.pole([U,1.903,V],a,.057,bronze,metal,7)
         }

         const lightPos=pt(.5,.528);
         const lampZ=lightPos[2],lampX=lightPos[0];
         m.disc(lampX,2.569,lampZ,.021,.302,bronze,metal,8);
         spun(m,lampX,2.308,lampZ,[[.172,0],[.184,.026],[.076,.089],[.041,.126]],gold,metal,17);
         m.disc(lampX,2.321,lampZ,.151,.028,champ,light,16)
      }

      action(6,x-.177*s,z+1.982,caption+' · 水边小坐',()=>linger(caption,x-.166*s,y+1.31,z+.874,a===PI/2?a+.132:a-.132,-.229),1.294,.717)
   }
   // A pair of quiet sun courts beyond the original promenade.
   pond(-24.952,5.167,3.898,11.829);
   pond(24.988,4.936,3.655,10.921);
   pond(-21.096,14.496,2.491,4.36);
   for(let k=0;k<8;k++)for(let s of sides)cluster(s*(25+.714*sin(k*1.912)),.653+k*1.206,.733+.26*hash(k,5),k);
   for(let j=0;j<3;j++)cluster(-21.171+.327*sin(2*j),13.34+1.096*j,.65+.161*j,21+j);
   nook(-29.617,2.021,1,'西汀 · 睡莲庭');
   nook(28.426,4.57,-1,'东庭 · 浅汐');
   nook(-24.139,14.826,1,'花径 · 天窗水榭');
   bed(-24.117,11.939,4.172,1.021,.642);
   bed(-26.692,17.643,3.363,1.026,.569);
   bed(-30.119,9.386,1.433,5.416,.786);
   bed(23.912,13.016,6.181,1.416,.773);
   bed(31.219,8.979,1.357,4.133,.847);
   veil(30.957,11.622,27.928,12.017,2.183,0x889d88);
   // Two shaded seating recesses on the seaward walk. Paths remain
   // connected from the crosswalk, beyond each return and up to the rail.
   for(let s of sides){
      const u=s*11.766;
      bed(u+3.408*s,21.18,1.392,3.211,.657);
      bed(u-3.029*s,20.763,1.402,2.533,.571);
      veil(u-2.136,19.694,u+2.158,19.942,2.061,s===1?0xc2b49d:0x839589);
      pad(m,u,0,20.784,3.724,.337,.862,.393,reed,wood,4);
      pad(m,u,.334,20.784,3.728,.151,.873,.393,0x799286,cloth,5);
      for(let k of [-1,0,1]){
         const a=u+k*.941;
         pad(m,a,.485,20.516,.936,.461,.228,.107,k===0?0xbca982:0x809792,cloth,4);
         m.panel(a,.723,20.647,.023,.364,.027,pearl,cloth)
      }
      inside(u,20.784,3.756,.887,y,y+.964,'seat');
      action(6,u,21.986,'海风花径 · 观海',()=>linger('花影 · 潮贝庭',u,y+1.266,20.823,PI,-.095),1.327,.618);
      for(let i of sides){
         const x=u+i*1.552;
         m.disc(x,.653,20.736,.183,.336,oak,wood,14);
         m.disc(x,.878,20.736,.232,.069,pearl,stone,18);
         lantern(m,x,.91,20.714,.921)
      }
   }
   // The western walk has one open, swept arbour. Its two garden
   // abutments sit either side of the pedestrian route, outside the pond.
   // The rib profile and contact surface use exactly the same stations.
   function gardenArch(){
      const A=[-20.386,11.531],B=[-15.998,17.269];
      const d=hypot(B[1]-A[1],B[0]-A[0]),tx=(B[0]-A[0])/d,tz=(B[1]-A[1])/d;
      const skin=Skins10.create(X,F+y,Z,.16);
      function point(t,u,o=0){
         const a=t*PI,dx=(.5-.5*cos(a))*d;
         const height=(3.326-.31*u)*sin(a)**.923+.662+.199*sin(2*a)+o;
         const flex=u*(.395+.398*sin(a))+.317*sin(2*a);
         return [A[0]+dx*tx-flex*tz,height,A[1]+dx*tz+flex*tx]
      }
      const p=(i,u,h=0)=>point(i/38,u,h);
      for(let i=0;i<38;i++){
         for(let k=0;k<6;k++){
            const u=(k-3)/3,v=u+1/3;
            const a=p(i,u),b=p(i,v),c=p(i+1,v),d=p(i+1,u);
            skin(a,b,c,d);
            if(k===0||k===5){
               m.face(a,b,c,d,pearl,stone);
               m.face(p(i,u,-.138),p(i,v,-.138),p(i+1,v,-.138),p(i+1,u,-.138),oak,wood)
            }else if(i>5&&i<32)m.face(a,b,c,d,0xe0e5d4,glass)
         }
         for(let s of [-1,1]){
            const k=s*.68;
            m.face(p(i,s),p(i+1,s),p(i+1,s,-.136),p(i,s,-.136),warmGrey,stone);
            m.face(p(i,k),p(i+1,k),p(i+1,k,-.136),p(i,k,-.136),gold,metal);
            m.pole(p(i,.792*s,-.141),p(i+1,.792*s,-.141),.017,champ,light,6)
         }
         if(i%2===0)m.pole(p(i,-.717,-.043),p(i,.717,-.043),.031,reed,wood,7);
         if(i===0||i===37)continue;
         const a=p(i,0),b=p(i+1,0);
         if(max(a[1],b[1])<2.8){
            const u=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5;
            inside(u,z,.197,1.021,y+min(a[1],b[1])-.189,y+max(a[1],b[1])+.123,'arbour45',Math.atan2(-tz,tx))
         }
      }
      for(let k of [0,1]){
         const [u,z]=k?B:A;
         bed(u,z,1.487,1.22,.665,true);
         for(let j=0;j<13;j++){
            const a=j*2.4,dx=cos(a)*.438,dz=sin(a)*.353;
            leaves.push([u+dx,.691,z+dz,.877+.576*hash(k,j),a+j]);
            if(j%2===0){
               const H=1.148+.629*hash(j,61+k);
               m.pipe([[u,.723,z],[u+dx*.42,1.075,z+dz*.572],[u+dx,H,z+dz]],.009,olive,wood,5,7);
               flowers.push([u+dx,H-.042,z+dz,.788+.168*hash(j,7),a])
            }
         }
      }
      // Tendrils remain clustered over the stone abutments, leaving the
      // central aperture completely open from both sides.
      for(let j of [6,8,9,10,12,27,28,29,32]){
         const a=p(j,1,-.049);
         const h=.382+.527*hash(j,1);
         const v=t=>[a[0]-.057*sin(t*7.96+j),a[1]-t*h,a[2]+.111*sin(1.08*t+.316*j)];
         const path=Array.from({length:9},(_,i)=>v(i/8));
         m.pipe(path,.008,olive,wood,5,9);
         for(let k=1;k<9;k++){
            const [x,H,z]=path[k],s=k%2?1:-1;
            const mid=[x+.084*s,H-.069,z+.064],end=[x+.171*s,H-.144,z+.018];
            m.face(path[k],[x+.104*s,H-.011,z+.023],end,mid,0x638456,flat);
            m.face(path[k],mid,end,[x+.035*s,H-.101,z],0x3d6c57,flat)
         }
      }
   }
   gardenArch();

   nurseryBatch('睡莲与花丛',flowers,flower);nurseryBatch('浮叶',pads,padLeaf);nurseryBatch('滨水草本',leaves,edgePlant);
   m.end()
 }

 function shop(n,s,k){
   const index=n*4+(s>0?2:0)+k,[key,name,eng]=catalog[n][index%4],c=identities[index][0],y=n*H,x=29*s,z=k?-6:10,a=-s*PI/2;
   let g=part(name,x,y,z,13.9,72),m=model(g,false),d=part(name+' · 细节',x,y,z,6.58,24);
   g.rotation.y=a;d.rotation.y=a;
   if(bays45[index])return department45({n,s,k,index,g,d,m,x,y,z,a,key,name,eng});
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

 // Six independent counter backdrops. These live on the already streamed
 // tenant detail group, with all selling positions and price tags unchanged.
 function bench104(g,q,id){
   const aged=0x7b533a,teal=0x336358,steel=0xa4afac,fix=0xb9874f;
   const shelf=(x,y,w,d=.476)=>{
      q.panel(x,y,-4.706+d*.5,w,.069,d,oak,wood);
      q.panel(x,y-.044,-4.733+d,w-.067,.019,.038,champ,light)
   };
   const pot=(x,h,z,r,c)=>{
      spun(q,x,h,z,[[.67*r,0],[r,.06],[r,.208],[.62*r,.267],[.62*r,.284]],c,flat,11);
      q.disc(x,h+.293,z,r*.739,.036,fix,metal,11);
      plane(q,x,h+.098,z+r+.003,r*.961,.088,pearl)
   };
   if(id===6){
      // A real preserve rack, rather than two identical wall prints.
      for(let j=0;j<3;j++){
        const h=1.383+j*.604;
        shelf(-.915,h,2.263);
        for(let k=0;k<5;k++)pot(-1.784+.423*k,h+.037,-4.418,.143,[0x693554,0xad4754,0xca8345][(j+k)%3])
      }
      q.panel(1.18,2.061,-4.641,1.637,1.826,.149,reed,wood);
      if(typeof Art103!=='undefined'&&Art103.size)Art103.print(g,Art103.index('plate9'),1.183,2.267,-4.55,1.504,.846);
      else art(g,1.183,2.267,-4.55,1.504,.846,0,1);
      label(g,1.18,1.579,-4.554,1.327,0,'双 莓 慢 煮','FRUIT   /   PRESERVES');
      for(let k of sides){
         const u=k*1.169;
         spun(q,u,1.019,-3.852,[[.187,0],[.246,.032],[.344,.212],[.333,.24],[.273,.141],[.024,.077]],pearl,stone,15);
         for(let j=0;j<11;j++){
            const a=j*2.4,r=j%2?.104:.179;
            q.disc(u+r*cos(a),1.231+.034*(j%3),-3.852+r*sin(a),.061,.109,k<0?0x602d5b:0xa13b45,flat,10)
         }
      }
   }else if(id===23){
      // Pressed drinks use a citrus head, strainer, fill cup and two
      // reservoirs, with a wall rail of labelled juices and fresh fruit.
      for(let h of [2.461,3.107]){
         shelf(0,h,4.134,.506);
         for(let j=-5;j<=5;j++){
            const x=j*.346;
            spun(q,x,h+.04,-4.426,[[.079,0],[.097,.035],[.097,.243],[.047,.31],[.037,.39]],j%3===0?0xda7d49:j%3===1?0xe4b53f:0x82ad72,flat,14);
            q.disc(x,h+.442,-4.426,.048,.062,brassColor(j),metal,9);
            plane(q,x,h+.091,-4.329,.106,.109,cream)
         }
      }
      for(let s of sides){
         const x=s*1.341;
         pad(q,x,1.017,-3.791,.803,.147,.696,.118,0x315451,metal,3);
         q.disc(x,1.289,-3.879,.186,.249,steel,metal,14);
         spun(q,x,1.412,-3.879,[[.117,0],[.286,.028],[.313,.478],[.299,.517],[.241,.451],[.106,.046]],0xa8d1c5,glass,17);
         spun(q,x,1.447,-3.879,[[.174,0],[.263,.26],[.002,.261]],s===1?0x83ac73:0xe3a049,flat,15);
         q.disc(x,1.944,-3.879,.3,.067,aged,wood,15);
         q.pole([x,1.49,-3.719],[x,1.464,-3.513],.037,steel,metal,9);
         q.disc(x,1.349,-3.517,.021,.223,brassColor(1),metal,8);
         q.disc(x,1.202,-3.517,.116,.113,pearl,stone,10)
      }
      q.panel(0,1.084,-3.791,.879,.126,.686,oak,wood);
      q.pole([0,1.164,-3.959],[0,2.113,-3.959],.047,steel,metal,10);
      q.pole([0,2.11,-3.959],[0,2.123,-3.547],.041,fix,metal,10);
      q.pole([0,2.122,-3.911],[.251,2.201,-3.493],.039,aged,wood,8);
      q.disc(0,1.878,-3.632,.033,.486,steel,metal,9);
      for(let k of [-1,1]){
         const h=k<0?1.393:1.729;
         spun(q,0,h,-3.632,[[.052,0],[.149,k*.031],[.183,k*.131],[.177,k*.143],[.043,k*.046]],fix,metal,13)
      }
      label(g,0,3.694,-4.798,2.448,0,'冷 压　鲜 榨','C I T R U S')
   }else if(id===21){
      for(let k=-3;k<=3;k++){
         const u=k*.417;
         q.pole([u,2.411,-4.016],[u,2.997,-4.016],.018,steel,metal,7);
         q.pole([u,2.685,-4.016],[u,2.932,-4.016],.034,oak,wood,8);
         q.pole([u,2.396,-4.025],[u,2.396,-3.902],.116,k%2?steel:fix,metal,13)
      }
      q.pole([-1.583,2.969,-4.066],[1.561,2.969,-4.066],.024,gold,metal,9);
      for(let k=0;k<3;k++)pot(1.616,1.02,-4.198+k*.321,.128,k%2?sea:pearl);
      for(let j=-5;j<=5;j++)q.panel(-.181+j*.212,3.028,-4.243,.083,.025,.994,bronze,metal);
   }else if(id===20){
      for(let h of [1.208,1.683,2.156,2.61]){
         shelf(1.607,h,1.071,.78);
         for(let i of sides){
            const u=1.623+i*.204;
            spun(q,u,h+.035,-4.301,[[.078,0],[.147,.044],[.174,.162],[.16,.186]],oak,wood,12);
            q.disc(u,h+.226,-4.301,.136,.049,0xecd2a4,flat,14)
         }
      }
      for(let h of [1.667,2.511])for(let k=-2;k<2;k++){
         const x=-.347+(k+.5)*.633;
         q.pole([x-.179,h-.056,-3.955],[x+.173,h-.056,-3.955],.084,0xd49146,flat,12);
         for(let j of sides)q.panel(x+j*.051,h-.026,-3.874,.029,.077,.017,cream,flat,0,[0,0,.418])
      }
   }else if(id===22){
      for(let k of sides){
         const x=k*1.091;
         q.panel(x,2.044,-4.439,1.742,.072,.661,fix,metal);
         for(let i=-1;i<=1;i++){
            const X=x+i*.517;
            q.disc(X,2.093,-4.439,.22,.029,pearl,stone,14);
            spun(q,X,2.108,-4.439,[[.107,0],[.156,.056],[.139,.117],[.011,.121]],i===0?0xae5358:0xe3b270,flat,14);
            for(let j=0;j<4;j++)q.disc(X+.051*cos(j*1.57),2.248,-4.439+.051*sin(j*1.57),.044,.061,claret,flat,7)
         }
         q.panel(x,2.274,-4.113,1.749,.419,.019,0xa6c6c2,glass)
      }
   }else if(id===7||id===17){
      for(let i=-4;i<=4;i++)pot(i*.43,1.021,-4.56,.116,i%2?teal:0xbc9263);
      for(let s of sides){
         const x=s*1.043;
         q.pole([x,1.984,-4.752],[x,1.984,-4.718],.547,bronze,metal,28);
         q.pole([x,1.984,-4.718],[x,1.984,-4.698],.502,0x738d86,metal,28);
         q.hoop(x,1.984,-4.653,.522,.016,champ,light,'z',34)
      }
   }
 }
 // Behind the low shops and at the end of the tower. Millwork is drawn
 // at floor datum. Neither the concourse nor the original shops move.
 function tideRooms104(){
   const colors=[0x45666b,0xb15e46,0x336579,0x536853,0x885744,0x955242,0x4b7768,0x354758,0x865454,0x2c5266,0x5b624a,0x763b38,0x415756];
   const aged=0x725240,brass=0xb59561,ash=0xd0ac7d,soft=0xddd8ce,granite=0x606d6e;
   const wings=[
     [-19.63,18.2,'南风改衣室','TAILORING','linen'],[18.072,17.1,'海岬修镜台','LENS SERVICE','camera'],
     [17.931,17.9,'果酱与烘豆','PRESERVES','roast'],
     [-17.791,18.12,'白浪修板库','BOARD REPAIR','surf'],[18.62,17.51,'步道图室','TRAIL NOTES','trail'],
     [-18.337,17.28,'瓷白轮制室','PORCELAIN','kiln'],[17.62,18.02,'山茶焙坊','TEA ROASTING','tea'],
     [-18.42,18.26,'琉璃配色间','GLASS COLOUR','glass'],[18.491,17.62,'装帧工场','BINDERY','paper'],
     [-30.741,7.932,'麦芽试烘间','BAKEHOUSE','bake'],[30.741,7.932,'晚潮明厨','OPEN KITCHEN','hot'],
     [15.806,16.106,'清露温室','BOTANICALS','botany']
   ];
   // Multiple small objects share their source geometry, including geometry which
   // already belongs to the instrument gallery and the live restaurant.
   const fittings=new Map();
   function kit(q,name,x,h,z,a,make,k=1){
      if(!fittings.has(name)){
         const g=new T.Group(),m=model(g,false);
         make(m,g);m.end();fittings.set(name,g)
      }
      const u=fittings.get(name).clone();u.name='潮庭 · '+name;
      u.position.set(x,h,z);u.rotation.y=a;u.scale.setScalar(k);q.parent.add(u)
   }
   function decanter(q,x,h,z,r,H,c,finish=flat){
      spun(q,x,h,z,[[r*.88,.002],[r,.036],[r,H*.693],[r*.79,H*.772],[r*.393,H*.846],[r*.393,H*.953]],c,finish,14);
      q.disc(x,h+H*.949,z,r*.479,H*.112,gold,metal,11);
      q.panel(x,h+H*.346,z+r*.982,r*.998,H*.192,.008,cream,flat);
      q.panel(x,h+H*.361,z+r*1.038,r*.652,.011,.004,aged,flat)
   }
   function volume(q,x,h,z,count,tone,start){
      let at=x-.086*(count-1);
      for(let k=0;k<count;k++){
         const H=.318+.22*hash(k+22,start),c=[soft,tone,0x7b4534,0x566a65,0xc59c6f][(k+start)%5];
         q.panel(at,h+H/2,z,.152,H,.347,c,cloth);
         plane(q,at,h+.059,z+.176,.099,.017,gold,metal);
         plane(q,at,h+H*.727,z+.176,.079,.054,c===soft?aged:pearl,flat);
         at+=.172
      }
   }
   function wallPrint(g,q,key,x,h,z,w,a=0){
      const H=w*.5625;
      q.panel(x,h,z,w+.186,H+.184,.079,bronze,metal,0,[0,a,0]);
      q.panel(x+.041*sin(a),h,z+.041*cos(a),w+.122,H+.123,.029,cream,stone,0,[0,a,0]);
      const xx=x+.062*sin(a),zz=z+.062*cos(a);
      if(typeof Art103!=='undefined'&&Art103.size)Art103.print(g,Art103.index(key),xx,h,zz,w,H,a);
      else art(g,xx,h,zz,w,H,a,1)
   }
   function fitOut(n){
      const y=n*H,tint=colors[n];
      const shell=part('潮庭 · 新廊 '+(n+1)+'F',0,y,0,13.18,92),m=model(shell,false);
      const g=part('潮庭 · 室内作业 '+(n+1)+'F',0,y,0,6.585,61),q=model(g,false);
      shell.userData.inside104=true;
      function body(x,z,w,d,h,kind='furniture104',a=0,base=0){
         inside(x,z,w,d,y+base,y+h,kind,a);
         if(base<.1&&h>.3&&w*d>.148)shadow(x,y,z,w*.753+.14,d*.752+.133)
      }
      function wall(x,z,w,d,h,c=tint,mat=wood,a=0,base=0){
         m.panel(x,(base+h)/2,z,w,h-base,d,c,mat,0,[0,a,0]);
         body(x,z,w,d,h,'partition',a,base)
      }
      function curtain(x,z,U,V,h,c,bow=.251){
         const l=hypot(U-x,V-z),dx=(U-x)/l,dz=(V-z)/l;
         const p=(t,f,r=0)=>{
            const v=4*t*(1-t)*bow+r*sin(TAU*9*t+.147*f);
            return [L(x,U,t)-v*dz,f,L(z,V,t)+v*dx]
         };
         for(let j=0;j<40;j++){
            const a=j/40,b=(j+1)/40;
            for(let [u,v,C] of [[.111,.286,aged],[.286,.34,sand],[.34,h-.06,c]])
               m.face(p(a,u,.048),p(b,u,.048),p(b,v,.048),p(a,v,.048),C,cloth)
         }
         for(let j=0;j<4;j++){
            const a=p(j/4,0),b=p((j+1)/4,0);
            for(let h0 of [.062,h-.031])strut(m,[a[0],a[2]],[b[0],b[2]],h0,.172,.123,oak,wood);
            body((a[0]+b[0])*.5,(a[2]+b[2])*.5,hypot(b[0]-a[0],b[2]-a[2]),.171,h,'partition',Math.atan2(a[2]-b[2],b[0]-a[0]))
         }
         for(let s of [0,1])m.pole(p(s,0),p(s,h),.049,gold,metal,8)
      }
      function desk(x,z,w,d,h,c=tint,drawers=3){
         m.panel(x,.059,z,w-.142,.118,d-.139,bronze,metal);
         pad(m,x,.112,z,w,h-.16,d,.087,c,wood,3);
         pad(m,x,h-.074,z,w+.054,.074,d+.071,.093,pearl,stone,3);
         for(let k=0;k<drawers;k++){
            const u=x+(k-(drawers-1)*.5)*(w-.217)/drawers;
            plane(q,u,.192,z+d*.5+.008,(w-.217)/drawers-.026,h-.346,c,flat);
            q.panel(u,h-.215,z+d*.5+.041,.229,.029,.046,gold,metal)
         }
         body(x,z,w+.062,d+.097,h)
      }
      function stool(x,z,c=tint,h=.524){
         q.disc(x,h-.061,z,.341,.111,c,cloth,16);
         q.disc(x,h-.138,z,.314,.062,oak,wood,16);
         for(let i=0;i<3;i++){
            const a=i*TAU/3;
            q.pole([x+.304*cos(a),0,z+.304*sin(a)],[x+.211*cos(a),h-.121,z+.211*sin(a)],.025,bronze,metal,7)
         }
         body(x,z,.678,.678,h,'seat')
      }
      function halo(x,z,w,d,h,trim=bronze){
         const a=round(x,z,w,d,.411,4),b=round(x,z,w-.131,d-.131,.368,4);
         band(m,a,h,.122,trim,metal);band(m,b,h,.122,trim,metal);flange(m,a,b,h,champ,light);
         for(let k of sides)m.panel(x+k*(w-.086)*.5,(h+4.88)/2,z,.018,4.876-h,.018,bronze,metal)
      }
      function arch(x,z,w,h,col,rev=0){
         // A French reveal surrounds a real opening. No plane spans the gate.
         const r=min(1.14,.42*w),top=h+.701;
         for(let s of sides){
            const p=(u,d)=>[x+s*(w*.5-r+r*cos(u*PI/2)),h+.63*sin(u*PI/2),z+d*.129];
            for(let k=0;k<12;k++){
               const a=k/12,b=a+1/12;
               for(let j of sides){
                  const u=p(a,j),v=p(b,j);
                  m.face(u,v,[v[0],top,v[2]],[u[0],top,u[2]],col,wood)
               }
               m.face(p(a,1),p(a,-1),p(b,-1),p(b,1),ash,wood);
               m.pole(p(a,rev?.86:-.86),p(b,rev?.86:-.86),.013,champ,light,5)
            }
            body(x+s*(w-r)*.5,z,r,.253,top,'lintel',0,h);
         }
         body(x,z,w-r*2,.25,top,'lintel',0,h+.618);
         m.panel(x,top-.036,z,w-2*r,.072,.258,col,wood)
      }
      function portico(x,z,w,d,h,col,style,title,en){
         const gap=style===1?2.326:style===2?3.621:2.946;
         const centre=x+(style===1?w*.138:style===2?-w*.089:0);
         for(let s of sides){
            const u=x+s*w*.5,X=centre+s*gap*.5,run=abs(u-X);
            const v=(u+X)*.5;
            wall(u,z-d*.5-.129,.206,d-.041,h,col,style===1?stone:wood);
            if(run>2.153&&s===(style===1?1:-1)){
               wall(v,z,run,.224,1.132,col);
               wall(v,z,run,.224,h,col,wood,0,2.959);
               m.panel(v,2.049,z,run,1.846,.099,0xbac9c6,shade);
               body(v,z,run,.108,2.964,'glass',0,1.13);
               for(let j of [-1,0,1])q.panel(v+.364*run*j,2.041,z+.06,.046,1.841,.049,brass,metal);
               q.panel(v,1.145,z+.025,run,.059,.38,ash,wood)
            }else{
               wall(v,z,run,.227,h,style===1?warmGrey:col,style===1?stone:wood);
               if(run>1.91){
                  const width=min(run-.332,3.165);
                  q.panel(v,2.058,z+.128,width,.764,.05,style===1?tint:aged,flat);
                  label(g,v,2.065,z+.164,width*.934,0,title,en,'#ffedc9',.552)
               }
            }
            m.panel(X+s*.068,h*.5,z+.036,.139,h,.351,oak,wood);
            q.panel(X+s*.068,h*.475,z+.218,.021,h*.852,.027,champ,light)
         }
         const hs=style===1?2.467:style===2?2.723:2.542;
         arch(centre,z,gap,hs,col);
         wall(centre,z,gap,.241,h,col,wood,0,hs+.696);
         ledge(m,centre,.026,z,gap-.084,.592,brass,metal);
         ledge(m,centre,.028,z,gap-.108,.486,sand,stone);
         return centre
      }

      // The foot/pedal station,
      // cutting guides and tray remain at the same real-world positions.
      function bookStack(x,z,h,c){
         for(let j=0;j<4;j++){
            const Y=h+j*.054,s=.072*j;
            q.panel(x,Y+.023,z,.439,.043,.312,pearl,flat,0,[0,s,0]);
            for(let k of sides)q.panel(x,Y+.023+.022*k,z,.461,.004,.327,j%2?aged:c,cloth,0,[0,s,0]);
            q.panel(x-.219*cos(s),Y+.025,z+.219*sin(s),.012,.044,.326,c,cloth,0,[0,s,0])
         }
      }
      function sewing(x,z,h){
         // Enamel sewing head, offset flywheel, take-up lever, needle and feed plate.
         const off=(u,v,w)=>[x+u,h+v,z+w];
         pad(q,x,h,z,1.211,.092,.524,.083,0x345957,metal,4);
         pad(q,x+.334,h+.083,z,.397,.488,.343,.126,0x345957,metal,4);
         pad(q,x,h+.486,z,1.073,.226,.317,.152,0x345957,metal,5);
         pad(q,x-.401,h+.348,z,.295,.233,.307,.11,0x345957,metal,4);
         q.hoop(x+.617,h+.595,z,.153,.024,brass,metal,'x',19);
         for(let j=0;j<6;j++){
            const a=j*TAU/6;
            q.pole(off(.617,.595,0),off(.617,.595+.141*cos(a),.141*sin(a)),.014,brass,metal,5)
         }
         q.pole(off(.472,.595,0),off(.699,.595,0),.037,gold,metal,9);
         q.panel(x-.378,h+.095,z,.207,.011,.245,silver,metal);
         q.pole(off(-.4,.104,.051),off(-.4,.39,.051),.006,steel,metal,6);
         q.pole(off(-.436,.196,.034),off(-.436,.374,.034),.023,gold,metal,6);
         q.panel(x-.433,h+.18,z+.061,.034,.019,.139,steel,metal);
         q.disc(x+.313,h+.788,z,.066,.147,claret,cloth,10);
         for(let k of sides)q.disc(x+.313,h+.789+k*.081,z,.081,.024,oak,wood,12);
         q.pipe([off(.27,.832,.035),off(-.264,.741,.045),off(-.506,.477,.166),off(-.397,.121,.056)],.004,claret,cloth,5,17);
         q.panel(x,h+.584,z+.162,.656,.044,.01,brass,metal)
      }
      function gallerySide(x,z,w,d,k){
         const u=k==='bake'?-1:1;
         const artKey={linen:'plate24',camera:'plate1',roast:'plate9',surf:'plate91',trail:'water',kiln:'atelier',tea:'valley',glass:'glass',paper:'pier',botany:'veil',bake:'roof',hot:'quay'}[k];
         for(let j of sides){
            const X=x+j*(w*.5-.142),Z=z-d*.527;
            if(j===u){
               wallPrint(g,q,artKey,X-j*.034,2.182,Z,d*.58,-j*PI/2);
               q.panel(X-j*.086,3.389,Z,.278,.114,d*.644,brass,metal);
               q.panel(X-j*.177,3.319,Z,.064,.024,d*.605,champ,light);
               body(X-j*.06,Z,.197,d*.652,3.44,'frame104',0,1.136)
            }else{
               for(let k=0;k<13;k++){
                  const v=Z+(k-6)*d*.058;
                  q.panel(X-j*.044,1.967,v,.102,3.907,.069,k%3?ash:brass,k%3?wood:metal,0,[0,.364,0])
               }
               q.panel(X-j*.106,.374,Z,.209,.638,d*.817,aged,wood);
               q.panel(X-j*.103,.733,Z,.262,.037,d*.812,champ,light);
               body(X-j*.094,Z,.228,d*.821,.762,'reveal104')
            }
         }
      }
      function cradle(x,z,k){
         // Profiles of the revolving exhibits continue below their worktop.
         if(k==='kiln'){
            q.disc(x,.677,z,.624,.231,aged,wood,21);
            for(let j=0;j<4;j++)q.disc(x,.571+.069*j,z,.639,.023,brass,metal,21);
            q.pole([x-.301,.288,z+.447],[x-.462,.109,z+.548],.028,steel,metal,6);
            q.panel(x-.423,.141,z+.531,.182,.036,.332,aged,wood,0,[.27,0,0])
         }else if(k==='camera'){
            for(let i=0;i<28;i++){
               const a=TAU*i/28;
               q.panel(x+.766*cos(a),.813,z+.766*sin(a),.118,.072,.032,ink,metal,0,[0,PI/2-a,0]);
               q.panel(x+.787*cos(a),.811,z+.787*sin(a),.009,i%3?.027:.063,.011,gold,metal,0,[0,PI/2-a,0])
            }
         }else if(k==='tea'){
            pad(q,x,.413,z,1.481,.368,1.362,.103,0xa5774f,wood,3);
            for(let i=-4;i<=4;i++)q.panel(x+i*.147,.601,z+.686,.072,.297,.041,brass,metal)
         }else if(k==='glass'){
            for(let i=0;i<16;i++){
               const a=i*PI/8;
               q.panel(x+.543*cos(a),.497,z+.543*sin(a),.169,.602,.148,i%3===0?0x407675:0xacc3c8,glass,0,[0,-a,.146]);
            }
            q.disc(x,.786,z,.805,.054,champ,light,22)
         }else{
            pad(q,x,.261,z,1.419,.421,1.394,.341,tint,wood,4);
            band(q,disk(x,z,.61,.61,21),.684,.052,brass,metal)
         }
      }

      function sampleStation(x,z,kind,title){
         const h=.874;
         const stand=group('潮庭 · '+title+'转台',g,x,h,z),t=model(stand,false);
         m.disc(x,.067,z,.723,.119,bronze,metal,20);
         spun(m,x,.113,z,[[.645,0],[.531,.089],[.376,.556],[.622,.663]],ash,wood,23);
         m.disc(x,.806,z,.797,.127,pearl,stone,29);
         cradle(x,z,kind);
         t.disc(0,.024,0,.702,.051,gold,metal,28);
         t.disc(0,.058,0,.681,.031,ink,flat,28);
         t.disc(0,.083,0,.661,.02,soft,stone,28);
         for(let j=0;j<12;j++){
            const a=j*TAU/12;
            t.panel(.611*sin(a),.098,.611*cos(a),.012,.012,j%3?.045:.093,bronze,metal,0,[0,a,0])
         }
         if(kind==='glass'){
            for(let k of [-1,0,1]){
               const X=k*.314,H=.547+.167*cos(k*2.716),c=k===0?teal104:k<0?0xb96a4a:0xc18c4d;
               t.disc(X,.121,0,.146,.053,gold,metal,14);
               vase(t,X,.147,0,.123,H,c);
               spun(t,X,.148,0,[[.071,0],[.142,.117],[.149,.216],[.049,H*.727],[.056,H+.059],[.047,H+.072]],c,glass,18);
               t.disc(X,H+.22,0,.061,.027,bronze,metal,12)
            }
         }else if(kind==='kiln'){
            spun(t,0,.093,0,[[.218,0],[.227,.061],[.316,.219],[.377,.396],[.336,.558],[.231,.641],[.229,.719],[.215,.757],[.191,.757],[.172,.676],[.255,.494],[.163,.204],[.004,.179]],0xbb7c54,stone,30);
            for(let k of [0,.026,.053])band(t,disk(0,0,.377-k*.18,.377-k*.18,30),.493+k,.011,cream,flat);
            for(let s of sides)t.pipe([[s*.272,.694,0],[s*.394,.719,0],[s*.488,.565,0],[s*.359,.412,0]],.031,0xb37047,stone,8,14)
         }else if(kind==='camera'){
            asset45(stand,'field',0,.083,.023,.352,.889);
            for(let s of sides)t.disc(s*.383,.16,0,.083,.128,bronze,metal,13)
         }else if(kind==='tea'){
            kit(t,'朱泥观察壶',.04,.101,-.147,0,mesh=>teaPot(mesh,0,0,0),1.124);
            for(let j=-1;j<=1;j++)kit(t,'薄瓷茶盏',j*.292,.094,.267,.284*j,mesh=>porcelain(mesh,0,0,0),.882)
         }else{
            for(let j=-1;j<=1;j++){
               const u=j*.382;
               decanter(t,u,.095,-.058,.173,.355+.19*cos(j*2.8),[0xb24b44,0x663a57,0xd48b3b][j+1]);
               for(let k=0;k<5;k++){
                  const a=k*TAU/5;
                  t.disc(u+.079*cos(a),.124,.26+.063*sin(a),.034,.062,j?0x403e62:0xb04743,flat,9)
               }
            }
         }
         t.end();body(x,z,1.568,1.568,1.789,'turn104');
         action(n,x,z+1.324,title+' · 转动样品台',()=>{
            let yaw=0,end=0,near=false;
            const s={kind:'rest9',title,buttons:[
              ['KeyA','向左看',()=>end-=PI/3],['KeyD','向右看',()=>end+=PI/3,'main'],
              ['KeyQ','看细节',()=>near=!near],['Space','拍照',()=>Trips.snapshot(title)],
              ['KeyE','离开',()=>Trips.leave(true)]]};
            s.tick=dt=>{
               yaw=L(yaw,end,1-Math.exp(-6.8*dt));stand.rotation.y=yaw;
               Trips.status(title,'A / D 转动  ·  Q 切换近景  ·  空格留影')
            };
            s.lens=()=>Trips.gaze(atMall(x+.114,y+(near?1.541:1.819),z+(near?1.143:1.891)),atMall(x,y+1.18,z),near?40:46);
            s.free=()=>stand.rotation.y=0;
            Trips.begin(s)
         },1.211,.814)
      }
      function kiln(x,z,kind,title){
         const bake=kind==='bake',col=bake?0x9c5f3d:0x1f504d;
         desk(x,z,4.629,.969,.953,col,4);
         const X=x-.711;
         if(bake){
            q.panel(X,1.847,z,2.613,1.769,.742,0x7f8683,metal);
            for(let j=0;j<2;j++){
               const u=1.411+j*.809;
               q.panel(X,u,z+.382,2.408,.719,.056,iron104,metal);
               q.panel(X,u,z+.426,2.17,.514,.061,0x563527,flat);
               q.panel(X,u-.176,z+.469,1.998,.026,.031,champ,light);
               for(let t=-2;t<=2;t++){
                  const p=X+t*.384;
                  q.pole([p-.108,u-.054,z+.499],[p+.113,u-.054,z+.499],.089,0xcc883c,flat,12);
                  for(let a of sides)q.panel(p+.049*a,u-.04,z+.586,.021,.094,.013,sand,flat,0,[0,0,.456])
               }
               q.pole([X-1.138,u+.179,z+.558],[X+1.142,u+.179,z+.558],.024,brass,metal,9);
               for(let k of sides)q.pole([X+k*.983,u+.179,z+.558],[X+k*.983,u+.179,z+.416],.019,silver,metal,8)
            }
            for(let k of sides){
               const U=x+1.414+k*.659;
               for(let d of sides)q.panel(U,1.496,z+d*.386,.045,1.079,.045,bronze,metal);
               q.panel(U,2.033,z,.069,.061,.837,brass,metal)
            }
            q.panel(x+1.414,2.104,z,1.411,.081,.868,aged,wood);
            q.panel(x+1.414,2.051,z+.166,1.174,.029,.35,champ,light);
            for(let k of [0,1,2]){
               const h=1.102+k*.343;
               q.panel(x+1.414,h,z,1.368,.058,.83,ash,wood);
               for(let u of [-.394,0,.393]){
                  const p=x+1.414+u;
                  spun(q,p,h+.029,z,[[.097,0],[.156,.085],[.163,.128],[.152,.137]],reed,wood,13);
                  q.disc(p,h+.169,z,.128,.063,sand,flat,12)
               }
            }
         }else{
            q.panel(X,1.022,z,2.731,.084,.773,iron104,metal);
            q.panel(X,2.716,z,2.841,.263,1.31,silver,metal);
            q.panel(X,3.316,z-.237,1.481,.978,.747,pewter,metal);
            for(let j=-7;j<=7;j++)q.panel(X+j*.161,2.564,z,.046,.046,.92,blackened,metal);
            q.panel(X,2.591,z+.602,2.677,.037,.046,champ,light);
            for(let k of sides){
               const p=X+k*.59;
               q.disc(p,1.082,z,.319,.061,bronze,metal,20);
               spun(q,p,1.118,z,[[.186,0],[.291,.038],[.316,.29],[.344,.334],[.331,.36],[.31,.359]],silver,metal,19);

               for(let s of sides)q.pipe([[p+s*.306,1.342,z-.09],[p+s*.402,1.363,z-.085],[p+s*.402,1.363,z+.092],[p+s*.308,1.342,z+.093]],.017,steel,metal,5,9)
            }
            q.panel(x+1.489,.964,z,1.167,.026,.69,steel,metal);
            q.panel(x+1.489,.986,z,1.02,.019,.581,ink,metal);
            q.pipe([[x+1.934,.967,z-.334],[x+1.935,1.467,z-.349],[x+1.681,1.56,z-.093],[x+1.665,1.394,z+.037]],.027,gold,metal,7,14)
         }
         body(x,z,4.6,1.133,bake?2.743:1.589,'case104',0,.958);
         if(!bake)body(X,z,2.896,1.34,3.866,'hood',0,2.514);
         const barX=x-1.279,Z=z+2.024;
         desk(barX,Z,2.911,.861,.912,0x705340,3);
         for(let i=0;i<3;i++){
            const u=barX+(i-1)*.896;
            q.disc(u,.929,Z,.322,.033,cream,stone,20);
            if(bake)asset45(g,i===1?'tart':'crescent',u,.948,Z,.236*i,i===1?1.789:1.171);
            else {
               for(let k=0;k<5;k++)spun(q,u,.948+k*.022,Z,[[.138,0],[.191,.022],[.243,.063],[.239,.071],[.174,.052],[.001,.041]],k===4?sea:pearl,flat,13)
            }
         }
         if(!bake){
           // A pair of warm pans is opened in place. The moving handle
           // follows the lid hinge in the same local frame as the hot pass.
           const lids=[];
           for(let s of sides){
              const u=X+s*.59;
              const lid=group('明厨 · 锅盖 '+s,g,u,1.491,z-.32),part=model(lid,false);
              part.disc(0,0,.32,.347,.032,bronze,metal,21);
              spun(part,0,.012,.32,[[.329,0],[.304,.047],[.17,.075],[.038,.086]],steel,metal,20);
              part.disc(0,.118,.32,.069,.092,dark,wood,12);
              part.end();lids.push(lid);
              q.disc(u,1.388,z,.287,.038,s>0?0xab712f:0xe4c78f,flat,21);
              for(let k=0;k<8;k++){
                 let a=k*2.4,l=.11+.07*(k%2),X=u+l*cos(a),Z=z+l*sin(a);
                 q.disc(X,1.424,Z,.027+.021*(k%2),.021,k%3?green104:claret,flat,8);
                 if(k%2===0)q.pole([X-.034,1.426,Z],[X+.043,1.427,Z-.028],.017,pearl,flat,9)
              }
           }
           action(n,barX+2.279,Z+.048,'明厨 · 看出餐',()=>{
              let open=1,theta=0,taste=0;
              const s={kind:'rest9',title:'晚潮 · 汤锅',buttons:[
                 ['KeyQ','切换汤锅',()=>taste=1-taste],['KeyC','开合锅盖',()=>open=1-open,'main'],
                 ['Space','留影',()=>Trips.snapshot(taste?'晚潮 · 南瓜汤':'晚潮 · 乳白鱼汤')],
                 ['KeyE','离开',()=>Trips.leave(true)]]};
              let pos=0;
              s.tick=dt=>{
                 theta=L(theta,open,1-Math.exp(-6.711*dt));pos=L(pos,taste,1-Math.exp(-5.26*dt));
                 for(let i=0;i<2;i++)lids[i].rotation.x=-1.314*(i?pos:1-pos)*theta;
                 Trips.status(taste?'南瓜汤':'乳白鱼汤','Q 换锅   C 开合盖   空格留影')
              };
              s.lens=()=>Trips.gaze(atMall(X-.248+1.18*pos,y+2.104,z+.877),atMall(X-.59+1.18*pos,y+1.397,z),43);
              s.free=()=>lids.forEach(o=>o.rotation.x=0);
              Trips.begin(s)
           },1.074,.736);
         }else action(n,barX+2.279,Z+.048,'试烘间 · 看层酥',()=>linger(title,barX+2.139,y+1.569,Z+.637,-1.238,-.261,51,true),1.074,.736)

      }
      function workshop(spec){
         const [x,w,title,en,k]=spec,compact=w<10;
         const z=-18.884,D=compact?4.149:4.929,r=w/2;
         const rear=z-D;
         const style=compact?1:['linen','botany','hot','glass','camera'].includes(k)?1:['trail','paper','surf'].includes(k)?2:0;
         const color=style===1?stoneTint():k==='surf'?0x355a70:tint;
         portico(x,z,w,D,4.081,color,style,title,en);
         const floorPlan=round(x,z-D/2,w-.294,D-.153,.33,3);
         plate(m,floorPlan,.017,n%2?0xc5b19a:0xcfc6b7,stone);
         ledge(m,x,.022,rear+.862,w-.477,.071,brass,metal);
         halo(x,rear+2.232,w*.693,2.199,3.441);
         for(let s of sides){
            const u=x+s*(r-.782);
            m.panel(u,4.41,z-D*.5,.154,.944,D+.115,color,wood);
            m.panel(u,3.959,z-D*.5,.169,.025,D,champ,light)
         }
         gallerySide(x,z,w,D,k);
         if(compact){kiln(x,rear+.839,k,title);return}
         const hand=style===1?-1:1,dx=hand*(w*.237),X=x+dx,Z=rear+2.198;
         const left=x-dx;
         // Tactile rooms have one sheltered working bay and a reading
         // edge. Their wet tables, winding racks and presses are distinct.
         const gateX=x+(style===1?w*.014:style===2?w*.117:w*.082);
         curtain(gateX,rear+.056,gateX+.169*hand,rear+2.967,3.034,n%2?0xb4c1ad:0xb79e84,.216*hand);
         const W=min(6.258,w*.337),z0=rear+.72;
         m.panel(left,1.687,rear+.012,W,3.369,.152,n%2?0xc4b9a3:tint,style===2?cloth:wood);
         body(left,rear+.011,W,.163,3.382,'partition');
         desk(left,z0,W-.23,.918,1.029,n%2?aged:ash,4);
         for(let f of sides){
            q.panel(left+f*(W*.5-.14),1.919,rear+.201,.079,2.509,.277,bronze,metal);
            q.panel(left+f*(W*.5-.21),1.973,rear+.281,.021,2.382,.029,champ,light)
         }
         if(['glass','kiln','tea','roast','camera'].includes(k))sampleStation(X,Z,k,title);
         if(k==='linen'){
           sewing(left-.376,z0,1.032);
           for(let j=-6;j<=6;j++){
             const u=left+j*.361,shade=[0x86867b,0xc19770,0x9baaa4,0x607275,cream][(j+7)%5];
             const len=1.286+.453*hash(j,328);
             const p=(t,f)=>[u+.334*(t-.5),3.082-len*f,rear+.407+.038*sin(2*TAU*t+.31*f)];
             arcFace(q,p,11,shade,cloth);
             if(j< -3||j>1)q.pole([u,1.1,z0-.162],[u,1.1,z0+.246],.091,shade,cloth,10)
           }
           q.pole([left-W*.443,3.113,rear+.407],[left+W*.443,3.113,rear+.407],.035,gold,metal,10);
           curtain(X-2.412,z-1.672,X-1.656,rear+.192,3.316,0xb4cabe,.583);
           curtain(X+1.815,rear+.219,X+2.498,z-1.882,3.311,0x8dafa8,-.411);
           wall(X,rear+.244,2.893,.104,3.089,0x98b1b1,metal);
           m.panel(X,1.579,rear+.319,2.774,2.938,.043,skyTone104,shade);
           pad(m,X,.014,Z,2.588,.038,2.222,.682,0x897964,cloth);
           for(let k of sides){
              m.panel(X+k*1.302,1.622,rear+.352,.047,2.873,.042,champ,light);
              m.panel(X+k*1.387,1.548,rear+.318,.067,3.057,.074,brass,metal)
           }
           m.panel(X,.149,rear+.412,2.783,.289,.231,oak,wood);
           action(n,X,Z,'南风 · 裁衣镜试穿',()=>Outfit9.fitting('breeze',()=>{}),1.223,.811)
         }else if(k==='camera'){
           wallPrint(g,q,'plate132',left,2.229,rear+.103,3.428);
           kit(q,'校准机身',left-.74,1.029,z0,0,f=>cameraUnit(f,0,0,0,bronze));
           for(let j=0;j<5;j++){
              const u=left+.012+j*.349,h=1.029;
              q.disc(u,h+.177,z0,.126,.354,ink,metal,14);
              for(let k of [-1,0,1])q.disc(u,h+.168+.094*k,z0,.132,.027,brass,metal,14);
              q.disc(u,h+.359,z0,.104,.008,sea,glass,14)
           }
         }else if(k==='surf'){
           for(let j=-2;j<=2;j++){
              const u=left+j*.987;
              for(let s of [0,1,2]){
                 const h=1.41+s*.637;
                 const fin=(p,d)=>[u-.249+.478*p+.141*d,h+d*(.437*(1-p*p)),rear+.381+.043*sin(PI*p)];
                 arcFace(q,fin,9,[0x568392,oak,pearl][(j+s+4)%3],flat);
                 q.panel(u,h-.028,rear+.311,.931,.047,.281,brass,metal)
              }
           }
           for(let s of sides){
              const u=X+s*.829;
              q.panel(u,.494,Z,.143,.98,.781,ash,wood);
              q.panel(u,.079,Z,.232,.135,1.034,brass,metal);
              q.panel(u,1.017,Z,.146,.079,.813,iron104,cloth)
           }
           const board=asset45(g,'gun',X-1.372,1.192,Z,0,1,-PI/2);
           board.rotation.x=-.584;
           board.position.y=1.359;
           for(let j of sides){
              const p=X+.829*j;
              q.panel(p,1.162,Z,.112,.278,.579,0x314451,cloth,0,[.217,0,0]);
              q.pipe([[p,.939,Z-.317],[p,1.593,Z-.291],[p,1.596,Z+.202],[p,.971,Z+.322]],.021,0x354d55,cloth,6,13)
           }
           body(X,Z,2.98,1.112,1.637,'board104');
           action(n,X,Z+1.366,'修板库 · 检查板鳍',()=>linger(title,X+.803,y+1.393,Z+1.043,-.671,-.211,44,true),1.126,.65)
         }else if(k==='trail'||k==='paper'){
           wallPrint(g,q,k==='trail'?'ridges':'plate24',left,2.229,rear+.107,3.627);
           volume(q,left-1.753,1.032,z0,7,tint,n+1);
           lantern(q,left+1.736,1.03,z0,1.256);
           desk(X,Z,3.442,1.311,.861,aged,3);
           if(k==='paper'){
               for(let j of sides)q.panel(X+.821*j,1.337,Z,.113,.957,.287,bronze,metal);
               q.panel(X,1.842,Z,1.936,.132,.318,aged,wood);
               q.disc(X,1.714,Z,.051,.91,brass,metal,10);
               for(let j=0;j<10;j++)q.disc(X,1.55+j*.043,Z,.066,.014,steel,metal,10);
               q.pole([X-.357,2.133,Z],[X+.357,2.133,Z],.031,aged,wood,9);
               q.panel(X,1.288,Z,1.43,.098,.774,woodColor104,wood);
               for(let j=0;j<6;j++)q.panel(X,.894+.057*j,Z,.838,.055,.643,j%2?cream:pearl,cloth);
               volume(q,X+1.333,.865,Z,3,pewter,n);
               bookStack(X-1.222,Z,.863,tint);
               q.disc(X,1.658,Z,.126,.177,gold,metal,16);
               for(let j of sides){
                  q.pole([X+.372*j,2.133,Z],[X+.523*j,2.133,Z],.059,aged,wood,9);
                  q.panel(X+j*.821,.948,Z,.22,.121,.48,steel,metal);
                  for(let k of sides)q.disc(X+j*.821,1.035,Z+k*.154,.038,.067,gold,metal,6)
               }
           }else{
               q.panel(X,.896,Z,2.713,.062,1.057,oak,wood);
               // Relief lines are physical stacked contours of the island.
               for(let j=0;j<11;j++){
                  const r=1-j*.062;
                  const path=Array.from({length:25},(_,i)=>{
                     const a=TAU*i/25,k=1+.139*sin(4*a+j*.127)+.104*cos(5*a);
                     return [X+.98*r*cos(a)*k+.014*j,Z+.368*r*sin(a)*k]
                  });
                  const H=.925+j*.041;
                  band(q,path,H,.042,j<3?sea:j<7?0x77947a:reed,flat);plate(q,path,H+.042,0x9ca680,flat)
               }
               q.disc(X+.141,1.506,Z,.011,.298,brass,metal,7);
               plane(q,X+.208,1.613,Z,.127,.079,coral104);
               // The raised trail follows eleven physical contour levels.
               let prev;
               for(let i=0;i<=10;i++){
                  const t=i*.1,u=X+.138*t+.714*(t-1),v=Z+(1-t)*(.138+.163*sin(13.1*t));
                  const p=[u,.976+.041*i,v];
                  if(prev)q.pole(prev,p,.012,coral104,flat,7);
                  q.disc(u,p[1]+.009,v,.028,.03,pearl,stone,9);
                  prev=p
               }
           }
           body(X,Z,3.42,1.309,k==='paper'?2.216:1.68,'display',0,.862);
           action(n,X,Z+1.497,k==='paper'?'装帧工场 · 看压书机':'步道图室 · 俯瞰地形',()=>linger(title,X+.291,y+1.882,Z+1.007,-.229,-.506,45,true),1.163,.721)
         }else if(k==='botany'){
            desk(X,Z,3.972,1.054,.82,green104,4);
            // The roots and water are visible inside four transparent
            // vessels. Suspended cuttings are kept above the bench.
            for(let j=-2;j<=2;j++){
               const u=X+j*.699,h=.43+.093*sin(j*2.81);
               if(!j){kit(q,'水培养植',u,.819,Z,.22*j,f=>bouquet(f,0,0,0,.218));continue}
               spun(q,u,.823,Z,[[.182,0],[.197,.051],[.197,h],[.184,h+.027],[.166,h+.024],[.166,.051]],0xaacdc6,glass,16);
               q.disc(u,.932,Z,.168,.18,0x6caaaa,glass,15);
               q.disc(u,.844+h,Z,.206,.028,bronze,metal,14);
               for(let k=-2;k<=2;k++){
                  const a=2.4*k+j,t=.183+.178*hash(k,j),v=Z+.104*sin(a);
                  q.pipe([[u+.13*cos(a),.851,v],[u+.053*cos(a),1.063,Z-.021*k],[u,.883+h,Z]],.008,0xdabe83,wood,5,8);
                  q.pole([u,.853+h,Z],[u+.053*k,.977+h+t,v],.009,0x467449,wood,6);
                  // A folded blade starts at the end of the cutting.
                  // Its raised rib rolls all the way out to the tip.
                  for(let m of sides){
                     const ca=cos(a+.62*m),sa=sin(a+.62*m),len=.193+.064*hash(142+k,j*m);
                     const p=(b,r)=>{
                        const fold=r*.074*Math.pow(max(.002,sin(b*PI)),.738);
                        return [u+.053*k+ca*len*b-sa*fold,.977+h+t+(.04+.041*m)*b+.063*sin(b*PI)-abs(fold)*.463,v+sa*len*b+ca*fold]
                     };
                     for(let i=0;i<6;i++){
                        const j=i/6,e=(i+1)/6;
                        for(let r of sides)q.face(p(j,r),p(j,0),p(e,0),p(e,r),r===m?0x5f915d:0x49825a,cloth);
                        q.face(p(j,-.037),p(j,.037),p(e,.037),p(e,-.037),0xa4c578,cloth);
                     }
                  }
               }
            }
            for(let j of sides)q.panel(X+1.89*j,1.621,Z,.042,1.603,.042,brass,metal);
            q.panel(X,2.438,Z,3.913,.098,.163,green104,metal);
            q.panel(X,2.376,Z,3.779,.029,.091,champ,light);
            wallPrint(g,q,'orchids',left,2.21,rear+.12,2.072);
            for(let s of sides)vase(q,left+s*1.713,1.033,z0,.227,.675,jade);
            action(n,X,Z+1.257,'清露 · 近看水培花',()=>linger(title,X+.307,y+1.435,Z+1.062,-.214,-.308,44,true),1.133)
         }else if(k==='roast'){
            // Small batch drum roaster: hopper, sample port, cooling rake
            // and exhaust. Fruit jars have a separate wall bay.
            const U=left-.958,B=1.031,V=z0-.076;
            pad(q,U,B,V,1.826,.062,.826,.07,bronze,metal,3);
            for(let i of sides)q.panel(U+i*.412,B+.348,V-.091,.102,.657,.511,iron104,metal);
            const drum=(z,d,r,c)=>q.pole([U,1.731,V+z],[U,1.731,V+z+d],r,c,metal,28);
            drum(-.363,.561,.464,0x375852);
            drum(.197,.047,.446,brass);
            drum(.244,.037,.382,iron104);
            drum(.28,.026,.261,steel);
            drum(.306,.012,.197,aged);
            drum(.318,.013,.143,bronze);
            drum(.331,.098,.049,brass);
            for(let j=0;j<12;j++){
               const a=TAU*j/12;
               q.pole([U+.342*cos(a),1.731+.342*sin(a),V+.272],[U+.342*cos(a),1.731+.342*sin(a),V+.313],.024,brass,metal,6)
            }
            spun(q,U,2.164,V,[[.078,0],[.078,.137],[.277,.413],[.289,.497],[.261,.513],[.241,.411],[.067,.127]],0xb97950,metal,20);
            q.disc(U,2.656,V,.294,.038,brass,metal,20);
            q.disc(U,2.708,V,.069,.106,aged,wood,11);
            q.pipe([[U-.36,1.731,V],[U-.68,1.796,V],[U-.716,2.707,V],[U-.716,3.093,V-.304]],.074,ink,metal,9,16);
            q.pole([U,1.731,V+.415],[U+.238,1.848,V+.415],.018,brass,metal,7);
            q.pole([U+.238,1.848,V+.415],[U+.289,1.848,V+.561],.036,aged,wood,10);
            spun(q,U+.611,1.097,V+.084,[[.237,0],[.287,.081],[.302,.173],[.289,.186],[.256,.071],[.001,.07]],brass,metal,17);
            for(let j=0;j<19;j++){
               const a=2.412*j,r=.051+.022*(j%8);
               q.disc(U+.611+r*cos(a),1.198,V+.084+r*sin(a),.031,.046,j%2?0x573724:0x704433,wood,7)
            }
            for(let j=0;j<3;j++){
               const h=1.169+.607*j,X=left+1.333;
               q.panel(X,h,V-.09,2.288,.048,.43,oak,wood);
               q.panel(X,h-.032,V+.094,2.233,.021,.045,champ,light);
               for(let i=-2;i<=2;i++)decanter(q,X+i*.403,h+.026,V-.096,.139,.302+.107*hash(i,j),[0x733751,0xad404d,0xcc8248][(i+j+3)%3])
            }
         }else{
            for(let j=0;j<3;j++){
               const h=1.106+j*.676;
               q.panel(left,h,z0-.192,W-.452,.052,.418,oak,wood);
               q.panel(left,h-.033,z0-.036,W-.533,.022,.024,champ,light);
               for(let i=-4;i<=4;i++){
                  const u=left+i*.507,c=[sea,0x9d5f47,pearl,jade,ash][(j+i+6)%5];
                  if(k==='kiln')spun(q,u,h+.026,z0-.197,[[.068,0],[.105,.047],[.188,.185+i*.013],[.164,.233],[.102,.112],[.01,.077]],c,stone,12);
                  else if(k==='tea'){
                     q.disc(u,h+.212,z0-.167,.147,.359,j%2?tint:bronze,metal,11);
                     q.disc(u,h+.408,z0-.167,.151,.049,gold,metal,11);
                     plane(q,u,h+.164,z0-.012,.119,.112,cream)
                  }else decanter(q,u,h+.026,z0-.204,.106,.368+.112*hash(i,j),c)
               }
            }
         }
         body(left,z0-.191,W-.29,.531,3.11,'rack104',0,1.039);
         stool(left+1.061,z0+1.212,tint);
         stool(left-.752,z0+1.212,n%2?ash:sea);
         halo(X,Z,3.863,1.715,2.913);
         if(k!=='paper')label(g,X,2.637,rear+(k==='linen'?.364:.268),2.832,0,title,en,'#fff0c8',.534);
         // Solid sign board, supported at both ends, clear of the vertical stock.
         if(k!=='linen'&&k!=='paper'){
           m.panel(X,2.635,rear+.186,3.322,.724,.133,tint,wood);
           for(let s of sides)q.panel(X+s*1.52,3.673,rear+.165,.037,2.412,.049,gold,metal)
         }
      }

      const rose104=0xc0827b,teal104=0x448480,iron104=0x2d4147,skyTone104=0x9ebbc1,green104=0x36594a,coral104=0xb4583f,woodColor104=0xa16e48;
      function stoneTint(){return 0xccbeab}
      if(n<=6){
          let i=0;
          for(const v of wings)if([0,0,1,2,2,3,3,4,4,5,5,6][i++]===n)workshop(v)
      }
      if(n<6){
        // The rear ring is an actual route between the north and south
        // shops. Fixed displays stay against the blind back of the tenant,
        // never across the west gate. South- and north-bound seats alternate.
        const routes=[
           ['服装手册','海岬镜头柜','orchids','plate132'],
           ['咖啡产地','鲜果手记','dawn','plate9'],
           ['板型档案','远足路线','plate91','ridges'],
           ['灯影打样','香茶品种','plate104','veil'],
           ['手作图谱','榫卯与装帧','glass','atelier'],
           ['当日烘焙','杯盘与席位','plate81','delta']
        ][n];
        for(let s of sides){
           const side=s===-1?0:1,angle=s*PI/2;
           const axis=s*34.968;
           const X=s*34.461;
           for(let j of [0,1,2]){
              const z=[-7.783,1.669,12.621][j]+(n%2?.67:0);
              const length=j===1?5.088:4.368;
              const h=j===1?3.674:3.182;
              wall(X,z,.268,length,h,n%2?aged:tint);
              m.panel(X+s*.212,h-.064,z,.46,.114,length+.081,ash,wood);
              m.panel(X+s*.367,h-.136,z,.089,.042,length-.228,champ,light);
              for(let k of sides)m.panel(X+s*.192,h*.5,z+(length*.5-.095)*k,.176,h,.116,brass,metal);
              if(j===1){
                 wallPrint(g,q,routes[side+2],X+s*.173,1.916,z,3.676,angle);
                 const caption=typeof Art103!=='undefined'&&Art103.size?Art103.title(Art103.index(routes[side+2])):routes[side];
                 label(g,X+s*.161,3.205,z,2.416,angle,caption,(n+1)+' F   /   T I D E','#fff4d8',.435);
                 pad(m,axis,.082,z,.706,.297,length-.389,.29,oak,wood,3);
                 pad(m,axis,.366,z,.739,.148,length-.412,.279,s>0?0x749491:0xad7361,cloth,4);
                 body(axis,z,.748,length-.396,.534,'seat');
                 action(n,axis+s*1.003,z,routes[side]+' · 侧廊小坐',()=>linger(routes[side],axis,y+1.277,z,angle,-.086),1.24,.622)
              }else{
                 const x=s*35.047;
                 pad(m,x,.019,z,.79,.782,length-.256,.189,0x976f51,wood,3);
                 pad(m,x,.794,z,.824,.083,length-.192,.211,pearl,stone,3);
                 body(x,z,.849,length-.193,1.541,'case104');
                 const r=turn45(q,[x,z,angle]);
                 if((n+side+j/2)%2){
                    for(let l=-2;l<=2;l++){
                       const U=l*.69;
                       for(let i=0;i<4;i++)r.panel(U,.913+i*.077,.019,.482,.073,.387,[sea,reed,sand,tint][i],cloth,0,[0,l*.09,0]);
                       r.panel(U,1.388,-.175,.326,.25,.041,sand,stone);
                       for(let i=0;i<4;i++)plane(r,U-.029,1.334+i*.031,-.151,.17,.014,tint)
                    }
                    for(let l=-6;l<=6;l++)r.panel(l*.269,2.289,-.289,.114,1.188,.089,l%3?oak:brass,l%3?wood:metal,0,[0,.193,0])
                 }else{
                    for(let l=-2;l<=2;l++)decanter(r,l*.638,.882,.021,.106,.367+.086*sin(l),l%2?0x7aaba2:0xcd9e6e);
                    for(let i=0;i<2;i++){
                       const h=1.789+i*.639;
                       r.panel(0,h,-.117,3.746,.056,.311,oak,wood);
                       r.panel(0,h-.038,.012,3.619,.017,.038,champ,light);
                       for(let l=-3;l<=3;l++)r.panel(l*.512,h+.231,-.143,.393,.406,.166,[pearl,tint,ash][(l+i+3)%3],l%2?cloth:stone)
                    }
                 }
              }
           }
           // A continuous ceiling course avoids blank passages at oblique
           // angles. A tactile return marks each bend, but stays behind
           // the opening line at z=-13.24.
           for(let k of [0,1])m.panel(s*(35.254+k*2.315),4.751,2.722,.135,.132,28.544,woodColor104,wood);
           m.panel(s*36.362,4.826,2.722,.036,.058,28.531,champ,light);
           ledge(m,s*35.677,.019,2.617,.032,28.367,brass,metal);
           for(let k of [-1,1]){
              let z=k===-1?-3.086:7.948;
              const x=35.249*s;
              curtain(x-.742*s,z,x+1.115*s,z+.291,2.783,n%2?0x729592:0xbba17d,.177*s)
           }
           // On the north side of the restaurant bays, connect seating
           // to service from the existing 4.1 m-wide passage.
           if((n===1&&s<0)||n===5){
              for(let k=0;k<3;k++){
                 const u=s*[10.92,16.85,23.17][k],Z=-23.447;
                 desk(u,Z,3.652,.66,.773,n===1?jade:0x896152,3);
                 for(let j=-1;j<=1;j++){
                    const xx=u+j*1.037;
                    if(j===0)kit(q,'小桌花',xx,.776,Z,0,mesh=>bouquet(mesh,0,0,0,.147));
                    else if(k===1)kit(q,'餐厅茶器',xx,.781,Z,.259,mesh=>teaPot(mesh,0,0,0),.899);
                    else for(let l=0;l<4;l++)spun(q,xx,.777+l*.043,Z,[[.126,0],[.173,.043],[.198,.071],[.173,.071],[.036,.031]],pearl,stone,12)
                 }
              }
           }else if(n<5){
              // Narrow service bays at the rounded north ends. Seating
              // faces the gallery and is accessible from both sides.
              const x=s*31.773,z=-20.902;
              const subject=(n+side*3)%5;
              if(subject===1||subject===3){
                 desk(x,z,3.791,1.112,.83,tint,4);
                 stool(x-.968,z+1.073);stool(x+.968,z+1.073,ash);
                 volume(q,x+.717,.831,z,6,tint,n+1);
                 kit(q,'小桌花',x-1.091,.837,z,0,mesh=>bouquet(mesh,0,0,0,.147));
                 action(n,x,z+1.241,routes[side]+' · 资料台',()=>linger(routes[side],x,y+1.442,z+1.006,0,-.49,52,true),1.03,.735)
              }else{
                 pad(m,x,.019,z,4.21,.334,1.059,.328,aged,wood,4);
                 pad(m,x,.339,z,4.167,.177,1.015,.331,tint,cloth,4);
                 pad(m,x,.498,z-.356,4.131,.445,.269,.13,tint,cloth,4);
                 for(let j=0;j<3;j++)q.panel(x+(j-1)*1.067,.737,z-.154,.561,.489,.218,j===1?ash:pearl,cloth,.064,[-.16,0,j*.138]);
                 body(x,z,4.223,1.097,1.008,'seat');
                 action(n,x,z+1.299,routes[side]+' · 窗角休息',()=>linger(routes[side],x,y+1.289,z,PI,-.141),1.173,.687)
              }
              curtain(x-2.401,z-.633,x+2.362,z-1.231,2.285,subject%2?0x899c9a:0xc5aa8b,-.226);
              halo(x,z,4.19,1.663,3.244)
           }
           if(n===2||n===4||n===3){
              const x=s*14.94,z=23.188;
              desk(x,z,5.226,1.048,.92,n===3?green104:woodColor104,4);
              for(let k of [-1,0,1]){
                 stool(x+k*1.463,z-1.064,sea,.689);
                 if(k===1)kit(q,'小桌花',x+1.594,.927,z,0,mesh=>bouquet(mesh,0,0,0,.147));
                 else if(n===3)kit(q,'瓷白试杯',x+1.421*k,.928,z,.185,mesh=>porcelain(mesh,0,0,0));
                 else for(let t=0;t<3;t++)q.panel(x+1.427*k,.945+t*.046,z,.536,.043,.362,[jade,ash,tint][t],cloth,0,[0,.132*t,0])
              }
              curtain(x-s*3.174,z+.744,x-s*3.141,z-1.822,2.286,0xa5afa0,.234);
              action(n,x,z-2.187,routes[side]+' · 临街吧座',()=>linger(routes[side],x,y+1.41,z-1.059,PI,-.129),1.134)
           }
        }
      }
      if(n>=6&&n<=11){
         // Back bar: the cupboards below and the old illuminated title
         // above retain their own clearance. All price rails remain bare.
         const x=-15.91,Z=-22.212;
         const display=(p,c)=>{q.panel(p,1.434,Z-.216,1.27,.057,.368,c,wood);q.panel(p,1.393,Z-.091,1.231,.016,.029,champ,light)};
         if(n===6){
            const u=x+2.202;
            q.panel(u,1.732,Z-.227,3.299,.129,.273,ash,wood);
            for(let i=-3;i<=3;i++){
               decanter(q,u+i*.41,1.795,Z-.217,.114,.301,i%2?0xbb6235:0x729878);
               if(i%2)kit(q,'小桌花',u+i*.402,1.005,Z+.077,i,mesh=>bouquet(mesh,0,0,0,.147),.839)
            }
         }else if(n===7){
            for(let i=0;i<2;i++){
               const u=x+1.659+1.471*i;
               display(u,aged);
               for(let j=0;j<3;j++)q.panel(u,1.072+j*.06,Z,.859,.053,.491,j%2?soft:sea,cloth,0,[0,.079*j,0]);
               volume(q,u,1.465,Z-.209,6,tint,i+3)
            }
         }else if(n===8){
            for(let j=0;j<7;j++){
               let u=x-3.14+j*.384,l=.424+.359*hash(45,j);
               const p=(t,k)=>[u+(t-.5)*.358,2.112-l*k+.031*k*sin(t*3),Z-.168+.043*sin(t*4*PI+.21*k)];
               arcFace(q,p,14,[0x98484a,pearl,rose104,silver,0x27615e,0xc09169,claret][j],cloth);
               arcFace(q,(t,k)=>p(t,.809+.039*k),14,sand,cloth)
            }
            q.pole([x-3.51,2.119,Z-.223],[x-.492,2.119,Z-.223],.031,bronze,metal,8)
         }else if(n===9){
            for(let j=-2;j<=2;j++){
               const u=x+2.381+.635*j;
               q.disc(u,1.143,Z+.127,.147,.274,iron104,metal,12);
               for(let i=0;i<3;i++)q.disc(u,1.056+i*.088,Z+.127,.152,.018,steel,metal,12);
               const r=.186+.021*j;
               q.pole([u,1.816,Z-.393],[u,1.816,Z-.103],r,blackened,metal,16);
               q.pole([u,1.816,Z-.103],[u,1.816,Z-.062],r*.839,gold,metal,16);
               q.pole([u,1.816,Z-.062],[u,1.816,Z-.058],r*.743,0x345d76,metal,16)
            }
         }else if(n===10){
            for(let i=0;i<3;i++){
               let u=x+1.562+.807*i;
               q.disc(u,1.092,Z+.026,.322,.166,iron104,metal,14);
               spun(q,u,1.173,Z+.031,[[.106,0],[.269,.047],[.256,.282],[.128,.376],[.1,.39]],i===1?pearl:bronze,metal,20);
               q.hoop(u,1.566,Z,.176,.016,aged,wood,'z',21);
               q.pole([u-.232,1.346,Z],[u-.373,1.572,Z],.041,bronze,metal,9)
            }
         }else{
            q.panel(x,1.682,Z-.177,2.416,.07,.433,brass,metal);
            for(let j=0;j<6;j++){
               const u=x-1.021+j*.406;
               spun(q,u,1.326,Z-.077,[[.019,0],[.094,.06],[.081,.208],[.071,.21],[.059,.089]],sea,glass,12);
               q.disc(u,1.607,Z-.077,.008,.153,gold,metal,6);
               q.disc(u,1.668,Z-.077,.054,.022,brass,metal,9)
            }
         }
         // Along the tower, alternate a sheltered reading perch with a
         // craft-specific display. Keep the eastern door in view at z=-16.
         if(n>=7&&n<=9){
            const count=n===7?3:2;
            // The existing return beside the lift is a solid panel, not
            // the directory itself. Use its clear outward face.
            const note=['plate126','orchids','plate1'][n-7];
            wallPrint(g,q,note,6.231,1.868,-20.417,1.639,PI/2);
            q.panel(6.312,2.519,-20.418,.249,.061,1.861,brass,metal);
            q.panel(6.391,2.479,-20.418,.061,.018,1.766,champ,light);
            body(6.272,-20.417,.162,1.863,2.581,'frame104',0,1.301);
            for(let i=0;i<count;i++){
               const u=7.581+i*4.971,z=-19.83;
               const c=[0x336178,0x935449,0x586963][n-7];
               ledge(m,u,.006,-20.874,4.336,3.547,n===7?0xafa691:n===8?0xae8074:0x9caca8,cloth);
               wall(u,-23.069,3.926,.193,3.415,c);
               if(n===7)wallPrint(g,q,['plate19','plate126','plate100'][i],u,2.214,-22.944,2.986);
               else if(n===8){
                  q.pole([u-1.701,3.016,-22.824],[u+1.701,3.016,-22.824],.032,gold,metal,9);
                  for(let k=-4;k<=4;k++){
                     const X=u+k*.37,h=1.307+.283*sin(3.74*(k+i));
                     const p=(t,r)=>[X+(t-.5)*.366,3.002-r*h+.051*r*t,-22.818+.046*sin(4*t*PI)];
                     arcFace(q,p,12,[rose104,sand,jade,oak,soft][(k+i+4)%5],cloth)
                  }
               }else wallPrint(g,q,['plate132','plate72'][i],u,2.287,-22.927,2.976);
               pad(m,u,.038,z,1.764,.372,.818,.413,reed,wood,3);
               pad(m,u,.406,z,1.863,.086,.878,.418,pearl,stone,5);
               body(u,z,1.876,.891,.556,'table');
               if(n===7)for(let k=0;k<3;k++){
                 q.panel(u-.349,.515+.043*k,z,.597,.042,.379,k===1?cream:c,cloth,0,[0,k*.073,0])
               }
               if(n===8)for(let k of sides)q.pole([u-.568,.581,z+k*.097],[u-.081,.581,z+k*.097],.087,k>0?pearl:rose104,cloth,9);
               if(n===9)kit(q,'校准机身',u-.228,.496,z,.784,f=>cameraUnit(f,0,0,0,bronze),.774);
               if(n===7&&typeof Art103!=='undefined'&&Art103.size){
                  const page=Art103.print(g,Art103.index(['plate19','plate126','plate100'][i]),u-.348,.631,z,.441,.252);
                  page.rotation.set(-PI/2,.147,0,'YXZ')
               }
               if(n===8){
                  for(let k of [-1,0,1]){
                     const x=u+.098+k*.113;
                     q.disc(x,.614,z,.049,.211,[jade,gold,claret][k+1],cloth,11);
                     for(let s of sides)q.disc(x,.614+s*.106,z,.053,.014,oak,wood,9)
                  }
               }
               if(n===9)for(let j=0;j<3;j++){
                  const x=u+.176,h=.521+j*.049;
                  q.disc(x,h,z-.024,.106,.049,ink,metal,13);
                  q.disc(x,h+.021,z-.024,.114,.013,brass,metal,14);
                  if(j===2)q.disc(x,h+.028,z-.024,.089,.012,sea,glass,13)
               }
               kit(q,'阅读座灯',u+.553,.496,z,0,f=>lantern(f,0,0,0,1.013));
               if(i<count-1)curtain(u+2.457,-22.94,u+2.449,-18.865,2.435,n===7?0xb5c0b6:n===8?0xc39d86:0x7c9999,-.187);
               halo(u,-21.261,3.583,2.347,n===9?3.076:2.994);
               action(n,u+1.552,z-.077,['晾印雅座','织样雅座','摄影书席'][n-7]+' · '+(i+1)+' 号',()=>linger(stack[n]+' · 阅读',u,y+1.296,-21.536,PI-.233,-.217),1.114)
            }
         }
         if(n===10){
            const X=9.123;
            portico(X,-18.666,5.335,3.716,3.763,tint,2,'听潮茶寮','INFUSION');
            desk(X,-21.738,4.661,.913,.886,green104,4);
            kit(q,'大朱泥壶',X,.958,-21.72,.718,f=>teaPot(f,0,0,0),1.333);
            for(let i of sides){
               kit(q,'薄瓷茶盏',X+i*.822,.959,-21.71,.219,f=>porcelain(f,0,0,0));
               decanter(q,X+i*1.674,.891,-21.738,.227,.417,bronze);
               stool(X+i*1.637,-20.418,tint,.691)
            }
            pad(q,X,.886,-21.708,2.696,.052,.638,.121,0x6c3e2b,wood,3);
            for(let i=-13;i<=13;i++)q.panel(X+i*.089,.945,-21.708,.053,.021,.557,oak,wood);
            for(let k of sides){
               const x=X+1.438*k;
               q.panel(x,1.681,-22.184,.063,1.621,.063,brass,metal);
               q.pole([x,2.488,-22.176],[x,2.488,-21.564],.029,brass,metal,8);
               q.disc(x,2.416,-21.564,.014,.179,gold,metal,9);
               spun(q,x,2.118,-21.564,[[.218,0],[.211,.061],[.087,.204],[.026,.217]],cream,cloth,16);
               q.disc(x,2.114,-21.564,.202,.024,champ,light,13);
            }
            q.panel(X,2.283,-22.193,2.912,.11,.102,ash,wood);
            q.panel(X,2.003,-22.196,2.655,.563,.063,tint,wood);
            label(g,X,2.019,-22.156,2.438,0,'听 潮　茗 席','C O A S T A L    T E A');
            body(X,-22.159,3.021,.118,2.519,'case104',0,.937);
            halo(X,-21.638,3.919,1.413,3.164);
            action(n,X,-20.47,'茶寮 · 鉴赏提梁壶',()=>linger('提梁与砂纹',X+.486,y+1.313,-20.739,-.445,-.255,39,true),1.171)
         }
         if(n===11){
            const X=6.218,z=-10.291;
            wall(X,z+.927,3.665,.21,3.113,0x566b69);
            desk(X,z,3.611,1.022,.929,aged,4);
            kit(q,'盖盅',X,.929,z,0,f=>cloche(f,0,0,0,1));
            for(let k of sides){
               const u=X+.947*k;
               q.disc(u,.971,z,.246,.084,brass,metal,17);
               q.disc(u,1.039,z,.328,.063,pearl,stone,21);
               asset45(g,k>0?'tart':'crescent',u,1.073,z,k*.72,k>0?1.638:1.141);
               q.panel(u,.83,z-.534,.758,.203,.071,green104,metal);
               label(g,u,.833,z-.579,.703,PI,k>0?'莓果挞':'层香酥','',undefined,.164)
            }
            for(let k=0;k<6;k++){
               let u=X+(k-2.5)*.473;
               q.pole([u,2.182,z+.603],[u,2.426,z+.603],.009,gold,metal,7);
               q.disc(u,2.222,z+.603,.107,.066,silver,metal,12)
            }
            for(let i of sides){
               q.panel(X+i*1.702,1.786,z+.366,.051,1.746,.072,brass,metal);
               q.panel(X+1.027*i,2.424,z+.703,1.4,.065,.413,ash,wood)
            }
            q.panel(X,2.643,z,3.521,.128,.851,bronze,metal);
            q.panel(X,2.565,z,3.169,.039,.764,champ,light);
            label(g,X,1.957,z+.789,2.638,PI,'望 海　甜 品 台','D E S S E R T');
            body(X,z,3.614,1.054,2.751,'case104',0,.943);
            curtain(X+2.156,-12.099,X+1.993,-9.364,2.812,0x765449,.057);
            action(n,X,z-1.337,'望海甜品台 · 看出品',()=>linger('浆果与奶油',X+.261,y+1.479,z-1.146,PI+.227,-.262,43,true),1.231)
         }
      }
      m.end();q.end()
   }
   for(let i=0;i<12;i++)fitOut(i)
 }
 function build(){
   const m=model(group('主体 · 潮纹石与玻璃',shell)),far=model(skyline,false);
   const exterior=model(curtain),sky=model(crest),base=model(lower),loft=model(upper);
   for(let n=0;n<=6;n++){floorPlate(m,n);tideFace(exterior,far,n)}
   for(let n=6;n<=12;n++)tower(sky,far,n);
   for(let n=0;n<=12;n++)liftHall(m,n);
   for(let n=0;n<5;n++)for(let s of sides)escalator(base,n,s);
   canopy(exterior);archGarden(exterior,far);lensRoof(m,far);pearlCourt(base);stores(base);galleries(loft,far);finishCourt(base,exterior,sky,far);decor(base,sky);liftRooms();foyer();decks();sailSalon();southRooms();waterWalk45();tideRooms104();grow();groupTables();
   exterior.end();sky.end();base.end();loft.end();
   m.end();far.end();finishShadows();monitor()
 }
 build();
 return {lift,visit,stats,landmarks,features,places,adverts}
})();
