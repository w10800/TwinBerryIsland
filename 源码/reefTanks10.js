// 澜心海洋馆 | The glass, landforms and collision stay in building-local metres.
// The host owns the scene, the three R8 batches and the four-way entrance floor.
function ReefTanks10(ctx){
 'use strict';
 const {m,fine,group,at,box}=ctx,{brushed,plain,ipe,lerp:L,smooth:S,hash}=R8;
 const wings=[-1,1],radius=4.6,spring=1.84,crown=6.44,level=11.91;
 const shell=0x122c3c,petrol=0x144d5e,bronze=0xd0a369,nickel=0x99bac1,opal=0xe5f1e8;
 const bands=[6.16,12.5,23.5,27.5,31.84],origin=at(0,0,0),views=[],actions=[];
 const dimensions={start:6,end:32,radius,spring,crown,level,half:12,top:12.2};
 const grain=typeof lut!=='undefined'?lut:null;
 const tides={value:typeof seaTiles!=='undefined'?seaTiles:grain};
 const clock=typeof waveTime!=='undefined'?waveTime:{value:0};
 const dusk=typeof nightMix!=='undefined'?nightMix:{value:0};
 const uniforms={rtTime:clock,rtDusk:dusk,rtTile:tides,rtGrain:{value:grain},rtBase:{value:origin}};
 const header=`
   uniform float rtTime,rtDusk;
   uniform sampler2D rtTile,rtGrain;
   uniform vec3 rtBase;
   varying vec3 aquariumP,aquariumN,aquariumC;
 `;
 const vertex=header+`
   void main(){
     aquariumP=position;aquariumN=normal;aquariumC=color;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`;
 // Reuse the island's tileable refractive atlas. Two phase velocities,
 // projected from different directions, break up the regular caustic lattice.
 const opticsCode=header+`
   vec2 movingWater(vec2 p){
     vec2 t=rtTime*vec2(.0091,.0071);
     vec4 a=texture2D(rtTile,p*.039+t);
     vec4 b=texture2D(rtTile,mat2(.77,.638,-.638,.77)*p*.067-t.yx+(a.rg-.5)*.027);
     return (a.rg+b.rg-1.)*.61;
   }
   float ribbons(vec2 p){
     vec2 t=rtTime*vec2(.008,.011);
     vec4 a=texture2D(rtTile,p*.077+t);
     vec4 b=texture2D(rtTile,mat2(.66,-.75,.75,.66)*p*.084-t.yx+(a.gr-.5)*.065);
     return a.b*(.51+.84*b.a)+b.b*(.32+.65*a.a);
   }
   float luminanceBand(vec3 point){
     vec2 uv=point.xz+point.y*vec2(-.293,.415);
     float ripple=ribbons(uv);
     return ripple*(.72+.29*sin(1.61*uv.x+.57*uv.y+rtTime*.76));
   }
   vec3 lagoon(float east,float h){
     vec3 deep=mix(vec3(.0028,.082,.124),vec3(.003,.022,.097),east);
     vec3 mid=mix(vec3(.007,.389,.456),vec3(.004,.146,.383),east);
     vec3 bright=mix(vec3(.162,.812,.781),vec3(.041,.574,.842),east);
     return mix(mix(deep,mid,smoothstep(-.09,.74,h)),bright,smoothstep(.53,1.03,h));
   }
 `;
 function effect(name,code,extra={},v=vertex){
   const mat=new T.ShaderMaterial({uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:v,
     fragmentShader:opticsCode+code,forceSinglePass:true,...extra});
   mat.name='澜心 · '+name;mat.userData.islandLight=true;
   return mat
 }
 // There is one physical wall, not nested transparent boxes. The visible
 // *exit* face carries the water column. Fish and foreground reef write depth
 // before this pass and consequently never receive a screen-wide blue wash.
 // A ray crossing the dry tunnel must not tint the second water volume too.
 const water=effect('单层弧窗 · 水柱',`
   float tunnel(vec3 q){vec2 a=vec2(q.z,max(0.,q.y-1.84));return dot(a,a)-21.16;}
   void main(){
     vec3 p=aquariumP,eye=cameraPosition-rtBase;
     float east=step(0.,p.x),wing=east*2.-1.;
     vec3 diff=eye-p;float reach=max(.001,length(diff));vec3 ray=diff/reach;
     vec3 s=step(vec3(0.),ray)*2.-1.;
     vec3 edge=vec3(wing*19.,5.955,0.)+s*vec3(12.997,5.955,11.997);
     vec3 run=max(vec3(0.),(edge-p)*s)/max(abs(ray),vec3(.00001));
     float span=min(reach,min(run.x,min(run.y,run.z)));
     vec3 entry=p+ray*span;
     // When the origin of this clipped ray lies in water, count only its
     // first exit. Test both halves of the analytic semicircular cut-out.
     float endInTunnel=tunnel(entry);
     if(tunnel(p)>.12&&endInTunnel>.05){
       vec2 q=vec2(p.z,p.y-1.84),u=ray.zy;
       float k=clamp(-dot(q,u)/max(.00001,dot(u,u)),0.,span);
       float j=clamp(-p.z/(s.z*max(.00001,abs(ray.z))),0.,span);
       if(min(tunnel(p+ray*k),tunnel(p+ray*j))<-.087)discard;
     }
     float time=rtTime*.167,depth=clamp(p.y/11.91,0.,1.);
     vec2 wave=movingWater(p.xz+p.y*vec2(.28,.31));
     float nearShell=1.-smoothstep(.0,.17,abs(tunnel(p)));
     vec3 n=normalize(aquariumN);
     vec3 bevel=normalize(n+.032*vec3(wave.x,wave.y,wave.y));
     float grazing=pow(max(.0,1.-abs(dot(ray,bevel))),3.4);
     vec2 plane=vec2(mix(p.z,p.x,abs(n.z)),p.y);
     vec2 lightPlane=vec2(p.x+p.z*.613-.412*p.y,p.z-p.y*.212);
     float aa=texture2D(rtGrain,lightPlane*vec2(.025,.009)+vec2(time*.006,.68)).r;
     float bb=texture2D(rtGrain,lightPlane*vec2(.081,.015)-vec2(time*.013,.14)).g;
     float shaft=pow(clamp(aa*.68+bb*.47,0.,1.),5.)*(.32+.68*depth);
     float sky=smoothstep(-.17,.731,-ray.y);
     float height=clamp(.092+.778*depth+sky*.139+.08*wave.x,0.,1.);
     vec3 col=lagoon(east,height);
     // Soft distant escarpments and crepuscular rays, never a flat tint.
     float scarp=texture2D(rtGrain,vec2(plane.x*.026+wing*.273,.46)).x;
     float crag=texture2D(rtGrain,vec2(plane.x*.097,.137+east*.384)).y;
     float crest=1.41+1.73*scarp+.66*crag+1.01*east;
     float silhouette=1.-smoothstep(crest-.37,crest+.18,p.y);
     col*=1.-silhouette*.32;
     col+=vec3(.139,.611,.673)*shaft;
     float light=ribbons(plane*.88+p.z*.09);
     col+=vec3(.148,.453,.428)*light*(.032+depth*depth*.298);
     vec3 r=reflect(-ray,bevel);
     float line=pow(max(0.,1.-abs(.39-r.y+wave.x*.071)*8.),3.);
     col+=vec3(.32,.554,.58)*(grazing*.451+line*.14)*(.48+.52*nearShell);
     col*=1.-.152*rtDusk;
     float alpha=mix(.966,.91,depth)+.014*wave.y;
     gl_FragColor=vec4(col,alpha);
     #include <colorspace_fragment>
   }`,{side:T.BackSide,transparent:true,depthWrite:true,depthTest:true});
 const surface=effect('潮光 · 反射水面',`
   void main(){
     vec3 p=aquariumP,eye=normalize(cameraPosition-rtBase-p);
     float east=step(0.,p.x);
     vec2 w=movingWater(p.xz),a=movingWater(p.xz*2.49+vec2(.11,.23));
     vec3 n=normalize(vec3(.34*w.x+.139*a.x,1.,.34*w.y+.139*a.y));
     vec3 ref=reflect(-eye,n);float h=abs(dot(eye,n));
     float snell=smoothstep(.584,.783,h);
     vec3 light=normalize(vec3(-.318,1.,.194));
     float cone=max(0.,abs(dot(ref,light)));
     float network=ribbons(p.xz+.312*w);
     float rim=pow(max(.0,1.-h),2.41);
     vec3 panel=mix(lagoon(east,.41),lagoon(east,.956),.287+.681*snell+.132*w.y);
     vec2 uv=p.xz*vec2(.194,.221)+.327*w+.122*a;
     vec2 strip=abs(fract(uv)-.5);
     float glare=(1.-smoothstep(.015,.064,strip.x))*(1.-smoothstep(.216,.376,strip.y));
     panel+=vec3(.33,.743,.815)*(.226*network+.108*glare+.302*pow(cone,15.)+.711*pow(cone,114.));
     panel+=vec3(.031,.12,.167)*rim;
     gl_FragColor=vec4(panel*(1.-.179*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 const floorMat=effect('海纹石 · 水光投影',`
   void main(){
     vec3 p=aquariumP;float x=abs(p.x),z=abs(p.z),east=step(0.,p.x);
     vec2 st=p.xz;
     vec3 grain=texture2D(rtGrain,st*.393).rgb;
     vec2 q=fract(st*vec2(.637,.857)+vec2(.241,.5));
     vec2 edge=min(q,1.-q);
     float tile=1.-smoothstep(.003,.014,min(edge.x,edge.y));
     vec3 stone=mix(vec3(.098,.232,.243),vec3(.047,.126,.197),east);
     float sheen=luminanceBand(p);
     float taper=smoothstep(.0,3.,min(x-6.,32.-x));
     float shade=1.-.476*smoothstep(3.33,4.59,z);
     float track=.5+.5*cos((x-6.)*.96663);
     vec3 col=stone*(.869+.24*grain.y-.296*tile)*shade;
     col+=vec3(.076,.292,.337)*sheen*(.19+.8*taper)*(.767+.233*track);
     col+=vec3(.009,.117,.129)*pow(max(.0,1.-abs(z-3.684)*1.806),2.);
     float fine=1.-smoothstep(.006,.025,abs(z-3.382-.047*sin(x*1.08)));
     col=mix(col,vec3(.726,.539,.249),fine*.873);
     // The reflected canopy streaks travel through the footwell with the tide.
     col+=vec3(.062,.152,.201)*smoothstep(.56,1.,track)*taper*(.22+.66*sheen);
     gl_FragColor=vec4(col*(1.-.16*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 const bedMat=effect('白沙与玄武岩砂 · 沙脊',`
   void main(){
     vec3 p=aquariumP;float east=step(0.,p.x);
     vec3 coarse=texture2D(rtGrain,p.xz*.115).rgb;
     vec3 grains=texture2D(rtGrain,p.xz*.951).rgb;
     float slope=sin(12.1*p.z+1.19*p.x+1.113*sin(2.06*p.x)+2.17*coarse.g);
     float dust=.75+.227*coarse.r+.326*grains.b+.092*slope;
     vec3 sand=mix(vec3(.526,.622,.398),vec3(.118,.277,.321),east);
     vec3 col=sand*dust*(.682+.373*luminanceBand(p))*aquariumC;
     col+=vec3(.057,.163,.203)*luminanceBand(p)*aquariumC;
     gl_FragColor=vec4(col*(1.-.144*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 const reefMat=effect('活礁 · 层理与微孔',`
   void main(){
     vec3 p=aquariumP,n=normalize(aquariumN)*(gl_FrontFacing?1.:-1.);
     vec3 ray=normalize(cameraPosition-rtBase-p);
     vec3 tint=aquariumC;
     vec2 uv=p.xz+vec2(.357,-.862)*p.y;
     vec3 d=texture2D(rtGrain,uv*.467).rgb;
     vec3 grain=texture2D(rtGrain,uv*1.55).rgb;
     float mottling=.841+.342*d.y+.153*(grain.g-.55);
     n=normalize(n+(grain-.5)*.367);
     vec3 light=normalize(vec3(-.377,.891,.419));
     float sun=max(0.,dot(light,n));
     float caustic=luminanceBand(p);
     float face=.319+.334*sun+.212*max(0.,n.y)+.097*ray.y;
     float edge=pow(max(.0,1.-abs(dot(n,ray))),3.);
     float ambient=smoothstep(.128,.581,p.y);
     vec3 col=tint*mottling*(face+.235*ambient+caustic*(.321+.512*sun));
     col+=vec3(.014,.078,.098)*edge+vec3(.011,.035,.045)*ambient;
     col*=mix(.62,1.,ambient);
     float haze=clamp(length(cameraPosition-rtBase-p)*.011,.0,.397);
     col=mix(col,lagoon(step(.0,p.x),.23),haze);
     gl_FragColor=vec4(col*(1.-.126*rtDusk),1.);
     #include <colorspace_fragment>
   }`);
 // Keep the top meniscus continuous under the lid, even in oblique views
 // close to an end wall. The same displacement is used on shared grid edges.
 surface.vertexShader=header+`
   void main(){
     float t=rtTime;
     vec3 p=position;
     float edge=min(11.95-abs(p.z),12.94-abs(abs(p.x)-19.));
     float wave=.026*sin(1.18*p.x+.63*p.z+t*1.41)+.016*cos(1.89*p.z-.57*p.x+t*1.8);
     float d=length(vec2(abs(p.x)-16.,abs(p.z)-8.3));
     p.y+=(wave+.018*sin(d*8.1-3.16*t)*exp(-.365*d))*smoothstep(.0,1.44,edge);
     aquariumP=p;aquariumN=normal;aquariumC=color;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`;
 const light=R8.luminous;
 // Wall normals always point from water into the air, including the curved
 // inner surface. A BackSide pane thus shows the far water wall in either
 // visitor direction. All quads use a single, unambiguous winding.
 const tint=0xffffff,faces={wall:0,tube:0,cap:0,top:0};
 function wall(a,b,c,d,n,key){
   const u=new V(...b).sub(new V(...a)),v=new V(...c).sub(new V(...a));
   if(u.cross(v).dot(new V(...n))>0)m.face(a,b,c,d,tint,water);
   else m.face(d,c,b,a,tint,water);
   faces[key]++
 }
 const arc=(x,t,r=radius)=>[x,spring+r*cos(t),r*sin(t)],N=64;
 function tank(s){
   const x=s*19,lo=x-12.908,hi=x+12.908,bottom=.135,outer=11.946;
   const color=s<0?0x85fbdc:0x60cdff,dark=s<0?0x0d5255:0x12334b;
   for(let k of wings){
     const z=k*outer,i=k*radius;
     wall([lo,bottom,z],[hi,bottom,z],[hi,level,z],[lo,level,z],[0,0,k],'wall');
     wall([lo,.108,i],[hi,.108,i],[hi,spring,i],[lo,spring,i],[0,0,-k],'tube');
     // The wings are full solids from the visitor's side. No colliders
     // protrude into the public 7 m by 4.1 m clearance.
     box(x,k*8.3,26,7.4,0,level,'aquarium');
     box(x,k*11.811,26,.378,level,12.2,'slab');
     const u=x+k*12.908;
     for(let v of wings){
       wall([u,bottom,v*radius],[u,level,v*radius],[u,level,v*outer],[u,bottom,v*outer],[k,0,0],'cap')
     }
     box(x+k*12.814,0,.372,23.622,level,12.2,'slab')
   }
   for(let j=0;j<N;j++){
     const a=PI*(j/N-.5),b=PI*((j+1)/N-.5),v=(a+b)/2;
     const pa=arc(lo,a),pb=arc(lo,b);
     wall(pa,arc(hi,a),arc(hi,b),pb,[0,-cos(v),-sin(v)],'tube');
     for(let k of wings){
       const u=k<0?lo:hi;
       wall(arc(u,a),arc(u,b),[u,level,pb[2]],[u,level,pa[2]],[k,0,0],'cap')
     }
     // Solid water above each chord. Projected shoulder clearance is
     // conservative for both jumping and scooter steering under the vault.
     const low=min(pa[1],pb[1])-.028;
     box(x,(pa[2]+pb[2])*.5,26,pb[2]-pa[2]+.0001,low,level,'aquariumCrown')
   }
   for(let i=0;i<21;i++)for(let j=0;j<19;j++){
     const p=(a,b)=>[L(lo,hi,a/21),level,L(-outer,outer,b/19)];
     m.face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),tint,surface);faces.top++
   }
   // Inlaid illuminated flooring on the existing slab. No separate walkable
   // layer, no change to ground support and no interference with touchdowns.
   m.face([lo,.014,-4.596],[lo,.014,4.596],[hi,.014,4.596],[hi,.014,-4.596],tint,floorMat);
   for(let k of wings){
     const z=k*11.827;
     m.panel(x,.186,z,25.978,.372,.337,shell,plain);
     m.panel(x,.374,z,25.968,.046,.333,bronze,brushed);
     m.panel(x,.443,z,25.857,.071,.327,color,light);
     m.panel(x,12.041,z,25.978,.316,.331,shell,plain);
     m.panel(x,11.805,z,25.932,.066,.295,color,light);
     m.panel(x,11.743,z,25.915,.035,.274,nickel,brushed);
     for(let h of wings){
       m.panel(x+12.813*h,6.021,k*11.802,.367,12.042,.391,shell,plain);
       m.panel(x+12.773*h,6.064,k*11.983,.111,11.288,.029,bronze,brushed)
     }
     // No opaque mullion at the observation centres.
     for(let t of [11.402,25.718]){
       m.panel(t*s,6.09,k*11.958,.031,11.257,.045,0x286779,brushed);
       fine.panel((t+.017)*s,6.09,k*11.984,.007,11.235,.009,0x96d1d6,light)
     }
     for(let h of wings){
       const u=x+12.802*h;
       m.panel(u,.196,k*8.305,.389,.392,7.356,shell,plain);
       m.panel(u,.437,k*8.309,.374,.085,7.318,color,light)
     }
     const u=x+12.811*k;
     m.panel(u,12.037,0,.372,.325,23.687,shell,plain);
     m.panel(u,11.831,0,.315,.052,23.718,color,light);
     m.panel(u,11.718,0,.307,.046,23.742,bronze,brushed);
     // Ankle-height reveal and flush light line. The 76 cm handrail runs
     // continuously to the portals, on sealed supports rather than thin air.
     m.panel(x,.173,k*4.436,25.913,.346,.32,dark,brushed);
     m.panel(x,.333,k*4.405,25.914,.041,.284,bronze,brushed);
     m.panel(x,.227,k*4.263,25.862,.027,.039,color,light);
     m.panel(x,.046,k*4.378,25.923,.087,.271,shell,plain);
     box(x,k*4.427,25.913,.367,.001,.799,'rail');
     m.pole([lo,.746,k*4.314],[hi,.746,k*4.314],.051,bronze,brushed,9);
     m.pole([lo,.698,k*4.306],[hi,.698,k*4.306],.017,color,light,6);
     for(let i=0;i<=12;i++){
       const a=L(lo+.113,hi-.113,i/12);
       m.pole([a,.338,k*4.447],[a,.734,k*4.314],.027,nickel,brushed,6);
       fine.disc(a,.352,k*4.449,.052,.055,bronze,brushed,5)
     }
     // Recessed wayfinding pulses at the true slab level.
     for(let j=0;j<26;j++){
       const a=L(lo+.34,hi-.34,j/25);
       m.panel(a,.022,k*3.891,.679,.013,.032,j%3===0?opal:color,light);
       fine.panel(a,.021,k*3.993,.851,.011,.013,bronze,brushed)
     }
   }
   // Bronze and ecru collar with an open keyway through the crown. A
   // narrow expansion joint follows the acrylic along its tangent plane.
   for(let [j,t] of bands.entries()){
     const end=j===0||j===bands.length-1,u=s*t,dir=(j===0?-s:s);
     const profile=end?[
       [-.096,4.596,-.112,4.717,shell,plain],
       [-.112,4.717,.006,4.801,bronze,brushed],
       [.006,4.801,.01,4.873,color,light],
       [.01,4.873,-.017,5.051,dark,brushed],
       [-.017,5.051,-.103,5.127,nickel,brushed],
       [-.103,5.127,-.171,5.133,shell,plain]
     ]:[
       [-.016,4.587,.016,4.587,0x377780,brushed]
     ];
     const sections=end?44:36;
     for(let [l,r,h,w,c,mat] of profile){
       const p=(a,k)=>arc(u+dir*(k?h:l),a,k?w:r);
       for(let i=0;i<sections;i++){
         const a=PI*(i/sections-.5),b=PI*((i+1)/sections-.5);
         m.face(p(a,0),p(a,1),p(b,1),p(b,0),c,mat)
       }
       for(let k of wings){
         const a=p(k*PI/2,0),b=p(k*PI/2,1);
         m.face(a,b,[b[0],.327,b[2]],[a[0],.327,a[2]],c,mat)
       }
     }
     if(end){
       for(let k of wings){
         m.panel(u,1.014,4.892*k,.283,1.997,.487,dark,plain);
         m.panel(u+dir*.121,1.014,4.678*k,.063,1.981,.054,color,light)
       }
       for(let j=0;j<27;j++){
         const a=PI*((j+.5)/27-.5);
         const v=arc(u+dir*.022,a,4.981);
         fine.pole(v,[v[0]+dir*.032,v[1],v[2]],.026,bronze,brushed,6);
         const b=arc(u+dir*.018,a,4.757);
         if(j%3===1)fine.face(b,arc(u+dir*.018,a+.014,4.757),arc(u+dir*.018,a+.014,4.789),arc(u+dir*.018,a,4.789),opal,light)
       }
       // End fascia stays above the opening, leaving the keystone visible.
       const px=u+dir*.101;
       m.panel(px,7.988,0,.086,1.336,5.602,dark,brushed);
       m.panel(px+dir*.048,7.365,0,.017,.039,5.43,bronze,brushed);
       m.panel(px+dir*.048,8.61,0,.017,.039,5.43,bronze,brushed);
       if(typeof R8.plaque==='function')R8.plaque(group,px+dir*.052,7.989,0,
           s<0?'珊 瑚 浅 湾':'深 蓝 洄 游',s<0?'01    /    SUNLIT    REEF':'02    /    BLUE    PASSAGE',
           4.898,dir*PI*.5,{bg:s<0?'#10444d':'#142f49',rim:'#b9e6e2',ink:'#f6edda'});
       box(px,0,.116,5.623,7.316,8.668,'sign')
     }
   }
 }
 for(let s of wings)tank(s);
 // A low, continuous biotope under each swimming lane. Indexed surfaces
 // share vertices along ridges and around open cups. No sphere piles.
 let randomState=715071;
 const R=(a=0,b=1)=>a+(b-a)*(randomState=Math.imul(1664525,randomState)+1013904223>>>0)/4294967296;
 const select=arr=>arr[Math.floor(R(0,arr.length))];
 const pigments=new Map(),banks=[],caves=[],jets=[],faunaClear=1.64;
 function tone(col){
   if(!pigments.has(col))pigments.set(col,new T.Color(col));
   return pigments.get(col)
 }
 function paintBed(){
   const p=[],c=[],ix=[];
   function add(q,color,light=1){
     const k=tone(color),i=p.length/3;
     // Compress only the hidden root below the sand; never cross the host slab.
     const y=q[1]>.151?q[1]:.018+.133*Math.exp((q[1]-.151)/.133);
     p.push(q[0],y,q[2]);c.push(min(255,Math.round(k.r*light*255)),min(255,Math.round(k.g*light*255)),min(255,Math.round(k.b*light*255)));
     return i
   }
   function cells(j,b,stride,loop=true){
     if(!j)return;
     for(let i=0;i<stride-(loop?0:1);i++){
       const a=b+i,d=b+(i+1)%stride;
       ix.push(a-stride,a,d,d,d-stride,a-stride)
     }
   }
   function grid(n,length,f,loop=true){
     for(let j=0;j<=length;j++){
       const start=p.length/3;
       for(let i=0;i<n;i++)f(j/length,TAU*i/n,j,i);
       cells(j,start,n,loop)
     }
   }
   // Taper around a stable local frame. The same primitive makes staghorn
   // axes, gorgonian tributaries and the thinnest white growing tips.
   function twig(a,b,r0,r1,color,tip=color,n=5){
     const D=new V().subVectors(b,a).normalize(),U=new V(D.y,-D.x,0);
     if(U.lengthSq()<.002)U.set(0,1,0);
     U.normalize();const W=new V().crossVectors(U,D).normalize();
     grid(n,1,(t,u)=>{
       const v=t?b:a,r=t?r1:r0,s=sin(u)*r,k=cos(u)*r;
       add([v.x+U.x*k+W.x*s,v.y+U.y*k+W.y*s,v.z+U.z*k+W.z*s],t?tip:color,t?1:.769)
     })
   }
   function publish(name,mat){
     if(!ix.length)return;
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));
     g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));
     g.setIndex(ix);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
     const o=R8.draw(group,g,mat,name,false);
     p.length=0;c.length=0;ix.length=0;return o
   }
   return {add,grid,twig,publish}
 }
 const sandY=(x,z)=>.239+.049*sin(1.173*x+z*.421)+.028*cos(z*2.462-x*.97)+.018*sin(x*4.43+.84*z);
 function habitat(s,side){
   const {add,grid,twig,publish}=paintBed(),east=s>0,sign=side;
   const zones=[],rocks=east?[0x486678,0x354e67,0x30516a,0x416777,0x3c5169]:[0x526e68,0x648372,0x826f61,0x896c55,0x51746c];
   const stalks=east?[0xd04664,0x97bcd4,0x8b8fd2,0xdda56d]:[0xff8464,0xffac5e,0xdb647d,0xa68bd2,0xe4bf87];
   const frills=east?[0x607bd6,0xb687d0,0xcc6943,0x48b0a5]:[0xe2744f,0xb96599,0xffb84b,0x67b99c];
   function shade(x,z,w,d){
     zones.push([x,z,1/(w*w),1/(d*d)])
   }
   // Recessed, eroded limestone. Long bedding planes, flutes and an off-
   // centre crown interrupt the silhouette at every viewing angle.
   function rock(x,z,w,h,d,large=false){
     const key=R(0,TAU),a=R(.09,.61),c=select(rocks),n=large?13:9;
     const y=sandY(x,z)-.122;
     const rows=[[.57,-.061],[.96,.23],[1.014,.46],[.877,.703],[.583,.894],[.194,.991],[.007,1]];
     grid(n,large?6:5,(t,u,j,i)=>{
       const row=rows[large?j:j===5?6:j];
       const g=1+.161*sin(u*3+key)+.097*sin(u*5+1.87*key)+.052*sin(u*7+t*5)+.036*cos(u*13-j*4.1);
       const r=row[0]*g,xx=w*r*cos(u),zz=d*r*sin(u);
       const b=Math.sin(key*2.61+u*3.1)*.083+.048*cos(t*2.3+u*7);
       add([x+xx*cos(a)-zz*sin(a)+.079*w*t,y+h*(row[1]+b*row[0]),z+zz*cos(a)+xx*sin(a)-.041*t],
         c,(.61+.553*t)*(.792+.238*sin(u*4+key)+.077*cos(3.11*j)))
     });
     shade(x,z,1.41*w,1.62*d);return y+h
   }
   // Extruded reef arches: there is real water through the opening. Broad
   // buttresses sink into the sand. The tunnel-facing lip is undercut.
   function arch(x,z,w,h,d,tilt){
     const phase=R(0,TAU),col=select(rocks),angle=.122*sin(x);
     grid(11,24,(t,u)=>{
       const a=t*PI,dx=-w*cos(a),v=h*sin(a);
       const shape=1+.16*cos(5*u+t*4.04)+.107*sin(a*13+u)+.039*sin(7*u+phase);
       const thick=(.403+.122*cos(2*a))*shape;
       const k=dx-thick*cos(a)*cos(u)+tilt*sin(a),b=d*shape*sin(u)+.163*cos(3*a);
       const y=.216+v+sin(a)*thick*cos(u)+.041*sin(a*7+u*2.4);
       add([x+k*cos(angle)-b*sin(angle),y,z+k*sin(angle)+b*cos(angle)],col,
         (.62+.352*cos(u)+.138*sin(4*a+u))*(1+.143*cos(u*7)))
     });
     for(let k of wings)shade(x+k*w,z,1.116,1.34);
     caves.push({x,z,w,h,d,opening:[x,.631,z]})
   }
   function staghorn(x,y,z,size){
     const color=select(stalks),tip=east?0xcee4fc:0xffe3ba;
     function grow(p,a,v,sr,level){
       const r=level>1?.104*sr:.071*sr;
       const h=sr*(.175+.052*level),len=sr*(.243+.047*level);
       let b=p.clone().add(new V(len*sin(v)*cos(a),h*(.879+.23*cos(v)),len*sin(v)*sin(a)));
       twig(p,b,r,.72*r,color,level===0?tip:color,4);
       if(level>0){
         const j=R(-.163,.163);
         grow(b,a+1.17+j,.53+.27*sin(a),sr*.86,level-1);
         grow(b,a-1.07+j,.671+.272*cos(v*3.73),sr*.746,level-1)
       }else{
         const q=b.clone();q.y+=.051*sr;
         twig(b,q,.72*r,.016*sr,tip,tip,4)
       }
     }
     for(let i=0;i<4;i++)grow(new V(x,y,z),i*2.399+x,.756+.334*sin(i*2.35),size*R(.78,1.13),2)
   }
   function rosette(x,y,z,r){
     const tone=select(frills),seed=R(0,TAU);
     for(let i=0;i<5;i++){
       const b=i*2.399+seed,a=r*R(.441,.671)*(1-.053*i),u=x+.41*a*cos(b),v=z+.41*a*sin(b);
       const h=y+.094*i*r;
       grid(15,3,(t,k,j)=>{
         const q=[.038,.648,1,.984][j];
         const w=q*a*(1+.108*cos(7*k+seed)+.114*sin(4*k+i));
         const lift=a*(.217*q+.111*q*q+.061*q*cos(6*k+seed)+.121*sin(k+b)*q-(j===3?.067:0));
         add([u+w*cos(k),h+lift,v+w*sin(k)],j===3?0xffdbaa:tone,j===0?.573:j===2?1.29:.874)
       })
     }
     twig(new V(x,y-.073,z),new V(x,y+.398*r,z),.126*r,.068*r,tone)
   }
   function vase(x,y,z,r){
     const ink=select(east?[0xb080cf,0x8d86e1,0xe1a342]:[0xff9c34,0xee5a65,0xc677bc]);
     for(let j=0;j<5;j++){
       let a=j*2.4+x,h=R(.32,.67)*r,v=R(.067,.149)*r,t=.211*r*sqrt(j);
       const profile=[[.46,-.07],[.813,.46],[1,.917],[.965,1],[.698,.985],[.623,.727],[.065,.514]];
       grid(8,6,(q,b,i)=>{
         const [w,u]=profile[i],lift=h*u+.021*sin(b*3+a);
         add([x+cos(a)*t*(.76+.24*u)+v*w*cos(b),y+lift,z+sin(a)*t*(.76+.24*u)+v*w*sin(b)],
           i===3||i===4?0xffdb97:i>=5?0x4d2e45:ink,i===0?.369:i===6?.19:1)
       })
     }
   }
   function gorgonian(x,y,z,r){
     const ink=select(east?[0xb5667c,0xdf754a,0x997ccc]:[0xe27367,0xcf5976,0xff9861]);
     const rotation=.582*sin(x*2.17),c=cos(rotation),s=sin(rotation);
     function fan(p,ang,len,level){
       const d=sin(ang)*len;
       const q=p.clone().add(new V(c*d,cos(ang)*len,s*d+.073*len*sin(ang*6.31)));
       twig(p,q,(.006+.0046*level)*r,(.006+.0039*level)*r,ink,level?ink:0xffb493,4);
       if(!level)return;
       const bias=.73+.13*abs(sin(ang)),a=ang*.87;
       fan(q,a+R(.288,.697),len*bias,level-1);
       fan(q,a-R(.324,.653),len*.723,level-1)
     }
     for(let k of [-1,0,1])fan(new V(x,y,z),k*.839,r*.268,k?3:4)
   }
   function grass(x,z,r){
     const tint=select(east?[0x2f8584,0x397a79,0x248692]:[0x569850,0x85b04f,0x449653]);
     const h=sandY(x,z)-.058;
     for(let i=0;i<7;i++){
       const a=i*2.396+z,b=R(.46,1)*r;
       grid(2,5,(q,u,j,k)=>{
         const w=(k?1:-1)*(.047+.017*cos(a))*pow(1.02-q,.464);
         const d=(.42-.246*cos(i+z))*q+.166*sin(q*4.991+z*5.17)*q;
         add([x+b*(cos(a)*d+q*q*.232)-sin(a)*w,h+b*(q-.101*q*q),z+b*sin(a)*d+cos(a)*w],
             tint,.469+q*.771)
       },false)
     }
   }
   // Reefs facing the tunnel and separate islands facing the public wall.
   // The central channel is deliberately open to the low schools of fish.
   const arches=east?[12.181,24.94]:[14.151,26.627];
   for(let [j,cx] of arches.entries()){
     const x=s*(cx+(side<0?-.96:.45)),z=side*(8.491+.129*cos(cx)),w=1.34+.127*j;
     arch(x,z,w,.912+.046*j,.648+.085*j,(j?-.117:.162)*s);
     for(let k of wings){
       let u=x+k*w,v=z+k*.408;
       const y=rock(u,v,.787,.772,.588,true);
       if(k===side)rosette(u,y-.193,v,.626);
       else staghorn(u,y-.24,v,.656)
     }
   }
   for(let j=0;j<11;j++){
     for(let n of [0,1]){
       const x=s*(7.666+j*2.26+R(-.318,.318)),z=side*(n?10.566+R(-.189,.132):5.963+R(-.17,.271));
       const w=R(.46,.846),h=R(.263,.683),d=R(.326,.561);
       const y=rock(x,z,w,h,d,j%2===0);
       const r=min(.94,(1.56-y)/.899)*R(.779,1.036);
       const plant=(j+n*2+(s===side?2:0))%6;
       if(plant===0||plant===4&&!east)staghorn(x,y-.117,z,r);
       else if(plant===1||plant===5)rosette(x,y-.124,z,r);
       else if(plant===2)vase(x,y-.119,z,r);
       else if(plant===3)gorgonian(x,y-.093,z,r);
       else if(east)rock(x,z,.378,.921,.373);
       for(let k of wings){
         const u=x+.831*k,v=z+side*(n?-.201:.213);
         if(abs(u)<6.782||abs(u)>31.279)continue;
         rock(u,v,.218,.196,.214)
       }
     }
   }
   for(let i=0;i<24;i++){
     const x=s*R(7.191,30.728),z=side*(i%2?R(6.73,7.365):R(9.57,10.072));
     grass(x,z,R(.421,east?.846:1.071))
   }
   for(let i=0;i<8;i++){
     const x=s*(8.15+i*3.105+.227*sin(side*i)),z=side*R(7.681,9.14);
     const gap=arches.some(u=>abs(abs(x)-u)<2.22);
     if(gap)continue;
     const top=rock(x,z,.621,.398,.661);
     if(i%2)gorgonian(x,top-.082,z,.992);
     else vase(x,top-.076,z,1.114)
   }
   const base=publish((east?'深蓝 · 玄武岩':'浅湾 · 珊瑚礁')+(side>0?'南':'北'),reefMat);
   // A shared grid carries soft occlusion under every foot of every reef.
   const n=48;
   grid(n+1,16,(q,a,j,i)=>{
     let x=s*L(6.094,31.906,i/n),z=side*L(4.605,11.944,q),v=1;
     for(let [u,w,iw,id] of zones){
       const k=(x-u)**2*iw+(z-w)**2*id;
       if(k<1)v*=1-.719*(1-k)**2
     }
     const dark=1-.431*(1-S(0,.178,min(q,1-q)));
     add([x,sandY(x,z),z],tint,v*dark)
   },false);
   const bed=publish('水底 · 落砂',bedMat);
   banks.push({side,s,base,bed});
   for(let u of [9.6,15.61,22.77,28.912]){
     const x=s*(u+.287*side),z=side*R(6.669,10.127);
     jets.push([x,1.493,z])
   }
 }
 for(let s of wings)for(let z of wings)habitat(s,z);
 // The plume origins and rise rates are immutable. A single point primitive
 // computes drift, pearl glints and a thin meniscus without sorting sprites.
 function air(){
   const p=[],tag=[];
   for(let [i,[x,y,z]] of jets.entries())for(let j=0;j<23;j++){
     p.push(x+R(-.11,.11),y+R(-.366,.284),z+R(-.071,.071));
     tag.push((j+R(.02,.93))/23,R(.057,.107),R(.009,.042),R(0,TAU))
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('seedRT',new T.Float32BufferAttribute(tag,4));
   g.boundingSphere=new T.Sphere(new V(0,6,0),37);
   const pixels={value:672};
   const material=new T.ShaderMaterial({
     uniforms:{clockRT:clock,pxRT:pixels},transparent:true,depthWrite:false,depthTest:true,
     vertexShader:`
       uniform float clockRT,pxRT;
       attribute vec4 seedRT;
       varying float alphaRT;
       void main(){
         float k=fract(clockRT*seedRT.y+seedRT.x),ang=clockRT*.71+seedRT.w;
         vec3 p=position;
         p.y=mix(p.y,11.849,k);
         p.x+=.27*sin(.81*ang+4.2*k)+k*.391*sin(ang*.246);
         p.z+=.089*sin(2.21*ang+k)+k*.32*cos(ang+.81);
         vec4 mv=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*mv;
         gl_PointSize=clamp(seedRT.z*(1.+k*.61)*pxRT*projectionMatrix[1][1]/max(.08,-mv.z),1.,26.);
         alphaRT=smoothstep(.0,.088,k)*(1.-smoothstep(.93,.998,k))*(1.-smoothstep(13.,37.,-mv.z));
       }`,
     fragmentShader:`
       varying float alphaRT;
       void main(){
         vec2 uv=gl_PointCoord-.5;float r=length(uv);
         float hi=1.-smoothstep(.02,.147,length(uv+vec2(.19,.22)));
         float rim=1.-smoothstep(.0,.071,abs(r-.411));
         float dark=1.-smoothstep(.0,.199,length(uv-vec2(.177,.166)));
         float a=(.393*rim+.683*hi+.13*dark+.069)*(1.-smoothstep(.412,.497,r));
         gl_FragColor=vec4(mix(vec3(.43,.873,1.),vec3(1.),hi),a*alphaRT);
         #include <colorspace_fragment>
       }`
   });
   const node=new T.Points(g,material);node.name='澜心 · 升流气泡';node.renderOrder=14;group.add(node);
   ctx.tick(t=>{
     if(typeof waveTime==='undefined')clock.value=t;
     if(typeof canv!=='undefined')pixels.value=canv.height;
     if(typeof cam!=='undefined'){
       const q=cam.position;node.visible=Math.abs(q.x-origin.x)<55&&Math.abs(q.z-origin.z)<35&&Math.abs(q.y-origin.y)<19
     }
   });
   return node
 }
 const bubbles=air();
 const view=(id,eye,target,fov)=>views.push({id,eye,target,fov});
 view('reefWestPass',[-4.43,1.66,.11],[-19,3.01,.07],69);
 view('reefWestCoral',[-18.6,1.62,2.26],[-20.3,1.69,8.387],63);
 view('reefWestDome',[-17.486,1.82,-.131],[-20.901,7.47,1.579],72);
 view('reefEastPass',[7.9,1.619,-.2],[22.3,3.614,1.513],73);
 view('reefEastShoal',[18.6,1.621,2.26],[20.22,3.221,7.33],64);
 view('reefEastDome',[18.411,1.75,.641],[19.21,7.817,-.541],72);
 view('reefOutside',[-19,1.634,13.91],[-18.3,3.772,6.721],72);
 view('reefCrossing',[.17,1.662,9.22],[1.03,4.806,-4.23],80);
 return {actions,views,dimensions,faces,banks,caves,jets,bubbles,materials:{water,surface,floor:floorMat,bed:bedMat,reef:reefMat},
   clearHeight:z=>abs(z)>=radius?0:spring+sqrt(radius**2-z*z)}
}
