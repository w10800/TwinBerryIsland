// 云瀑连山线 · reversible sightseeing tramway.
// s follows the ground survey towards the 540 m ridge, v is transverse.
// Stations, rope saddles, track shoes and passenger cameras share one profile.
const Cable10=(()=>{
 const {group:make,model,phong,draw,lerp:L,smooth:S,visibility,action,plaque}=R8;
 const root=make('云瀑 · 连山索道'),previous=frame.clone();
 setFrame();
 const stops=[
   {id:'skyCable',name:'云顶换乘厅',x:-145.21,y:82,z:-99.78,level:'82',line:'CLOUD TERRACE',destination:'云瀑主峰 · 540 米'},
   {id:'skyCrest',name:'连山峰顶厅',x:-690.22,y:540,z:-674.35,level:'540',line:'SUMMIT HALL',destination:'云顶观星台 · 82 米'}
 ];
 const [A,B]=stops,D=hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/D,dz=(B.z-A.z)/D;
 const angle=Math.atan2(-dx,-dz),lane=2.463,hook=7.686;
 const foot=(x,z)=>max(groundY(x,z),Ridge.height(x,z),Cladding.top(x,z),Massif.height(x,z));
 const across=(s,v,y)=>[A.x+dx*s-dz*v,y,A.z+dz*s+dx*v];
 const along=(x,z)=>[(x-A.x)*dx+(z-A.z)*dz,(z-A.z)*dx-(x-A.x)*dz];
 const survey=(i,x,y,z)=>across(i?D+z:-z,i?-x:x,stops[i].y+y);
 const yaw=i=>angle+i*PI;
 const vector=(a,b,u)=>[L(a[0],b[0],u),L(a[1],b[1],u),L(a[2],b[2],u)];
 const qform=(p,q)=>new T.Quaternion().setFromUnitVectors(Y,new V(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize());
 // Plant survey is expressed in chainage and lateral offset, in metres.
 // [station, nominal sill, sag to next support, saddle half-length, half-beam, half-depth].
 // Keep the spa valley free of columns. The two 160 m spans straddle its
 // edge and the recovery slope. No pier is founded in the rail cutting.
 const knots=[
   [0,82,0,0],[6.442,82,.54,3.073],
   [51.68,140.524,2.27,7.25,6.24,5.05],
   [138,164.82,3.32,6.75,7.5,4],
   [298,160.72,3.88,9.65,6,7],
   [454,219.6,4.85,12.5,5.5,5.5],
   [600,378.834,2.18,7.78,6,4],
   [692.036,509.314,2.68,6.14,4.86,4.01],
   [744.126,551.427,.713,8.028,6.5,4.75],
   [D-9.546,540,0,4.005],[D,540,0,0]
 ];
 // Each free span is a loaded parabola. Match BOTH tangents at each
 // saddle so that a shoe rolling across the splice never changes pitch
 // abruptly. Store the result as local cubics (distances in metres).
 const arcs=[];
 function arc(at,end,y,g,k,c=0){arcs.push({at,end,y,g,k,c})}
 let prev=null;
 for(let i=0;i<knots.length-1;i++){
   const [a,h,q,w]=knots[i],[b,j,,v]=knots[i+1],d=b-a;
   const g=(j-h-4*q)/d,k=4*q/(d*d),y=h+w*(g+k*w),m=g+2*k*w;
   if(prev){
     const r=2*w,delta=(y-prev.y)/r;
     arc(a-w,a+w,prev.y,prev.g,(3*delta-2*prev.g-m)/r,(prev.g+m-2*delta)/(r*r))
   }
   arc(a+w,b-v,y,m,k);
   prev={y:j-v*(g+k*(2*d-v)),g:g+2*k*(d-v)}
 }
 function arcAt(s){
   let a=0,b=arcs.length-1;
   while(a<b){const i=(a+b)>>1;if(s>arcs[i].end)a=i+1;else b=i}
   return arcs[a]
 }
 function level(s){
   const p=arcAt(s),u=s-p.at;
   return p.y+u*(p.g+u*(p.k+u*p.c))
 }
 function grade(s){
   const p=arcAt(s),u=s-p.at;
   return Math.atan(p.g+u*(2*p.k+3*u*p.c))
 }
 const line=(s,v,h=0)=>across(s,v,level(s)+h);
 // Arc-length speed schedule. The two short terminal rails have level sills.
 // Both cabins share brake and acceleration limits at opposite rope saddles.
 const segments=1456,run=new Float64Array(segments+1),velocity=new Float32Array(segments+1);
 let length=0;
 for(let j=0;j<=segments;j++){
   const s=D*j/segments;
   if(j)length+=hypot(D/segments,level(s)-level(D*(j-1)/segments));
   run[j]=length;
   const radius=.88*(1+Math.tan(grade(s))**2)**.5/max(.00001,abs(grade(s+.44)-grade(s-.44)));
   velocity[j]=min(21.764,sqrt(2.42*radius),4.812+.902*min(D-s,s))
 }
 // Opposing cars have independent haul drives. Each follower uses its own
 // resolved arc length and the same clock as the lead car.
 velocity[0]=velocity[segments]=0;
 for(let j=1;j<=segments;j++)velocity[j]=min(velocity[j],sqrt(velocity[j-1]**2+5.84*(run[j]-run[j-1])));
 for(let j=segments-1;j>=0;j--)velocity[j]=min(velocity[j],sqrt(velocity[j+1]**2+5.84*(run[j+1]-run[j])));
 const times=new Float64Array(segments+1);
 for(let j=1;j<=segments;j++)times[j]=times[j-1]+2*(run[j]-run[j-1])/(velocity[j]+velocity[j-1]);
 const span=times[segments],entry=4.554,outro=3.828,total=entry+span+outro;
 function resolve(t){
   if(t<=0)return 0;
   if(t>=span)return D;
   let a=0,b=segments;
   while(b-a>1){const j=(a+b)>>1;if(times[j]>t)b=j;else a=j}
   const u=clamp((t-times[a])/(times[b]-times[a]),0,1);
   return D*(a+u*(velocity[a]*2+u*(velocity[b]-velocity[a]))/(velocity[a]+velocity[b]))/segments
 }
 function stationAt(t,from){return resolve(from===0?t-entry:span+entry-t)}
 const steel=0x758084,polish=0xb4bfc1,coal=0x203039,ink=0x183c48,teal=0x275956,
   pine=0x486861,tan=0xb99e79,bronze=0x9a744c,champagne=0xc3a778,copper=0xae784d,
   cream=0xeae5da,white=0xf9f5eb,fog=0xc5bfb5,ash=0xb6ac9a,grain=0x958372,walnut=0x70594a;
 const stone=R8.finish('索道 · 洞石',islandTextures.stone,[.261,.334,.278],3.809,.078,39,0x393738,.889);
 const wood=R8.finish('索道 · 银灰橡木',islandTextures.deck,[.297,.616,.323],4.842,.092,31,0x484137,.838);
 const cloth=R8.finish('索道 · 羊毛细呢',islandTextures.fabric,[1.819,2.132,1.606],2.548,.141,23,0x2e2e2c,.832);
 const muted=phong('索道 · 铝板',0xffffff,63,0x6a7473,{vertexColors:true});
 const chrome=phong('索道 · 哑光不锈钢',0xffffff,106,0x94988f,{vertexColors:true});
 const warm=phong('索道 · 灯槽',0xfff0d2,39,0x756248,{emissive:0xffca83,emissiveIntensity:.16});
 const panes=phong('索道 · 全景玻璃',0xffffff,91,0x7e999f,{vertexColors:true,transparent:true,opacity:.148,depthWrite:false});
 const cables=phong('索道 · 高碳承载索',0xffffff,85,0x788386,{vertexColors:true});
 const cabinGlow=phong('索道 · 舱内阅读灯',0xffebc6,26,0x6c603e,{emissive:0xffd8a4,emissiveIntensity:.219});
 const halo=[],decks=[],pylons=[],access=[],gates=[],cars=[];
 const unit=new T.BoxGeometry();
 // Curved glazing receives the sky gradients. The brushed stainless sash has
 // a wider highlight, a fine directional finish and tinted lower reflection.
 function coat(m,style=0){
   const begin=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.userData.islandLight=true;
   m.customProgramCacheKey=()=>key+'-tramway-'+style;
   m.onBeforeCompile=(sh,...args)=>{
     begin.call(m,sh,...args);
     Object.assign(sh.uniforms,{lineDusk:nightMix,lineDark:midnight9,lineGrain:{value:lut}});
     sh.vertexShader='varying vec3 ropeP,ropeQ;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
       ropeP=(modelMatrix*vec4(transformed,1.)).xyz;ropeQ=position;
     `);
     sh.fragmentShader='uniform float lineDusk,lineDark;uniform sampler2D lineGrain;varying vec3 ropeP,ropeQ;\n'+sh.fragmentShader;
     sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 wNorm10=inverseTransformDirection(normal,viewMatrix);
       vec3 g10=texture2D(lineGrain,vec2(ropeQ.x+.743*ropeQ.z,.324*ropeQ.z+ropeQ.y)*vec2(.467,3.873)).rgb;
       float house10=1.-smoothstep(8.,27.,min(length(ropeP.xz-vec2(${A.x},${A.z})),length(ropeP.xz-vec2(${B.x},${B.z}))));
       float near10=1.-smoothstep(3.55,7.118,length(ropeQ));
       float light10=house10*.497+near10*.431;
       float bounce10=.848-.218*wNorm10.y;
       vec3 wash10=vec3(.96,.871,.74)*(.229-.104*lineDusk)+vec3(.988,.639,.31)*(.362*lineDusk+.139*lineDark);
       outgoingLight+=diffuseColor.rgb*wash10*light10*bounce10;
       outgoingLight*=.935+.124*g10.g;
       ${style?`
       vec3 view10=normalize(vViewPosition);
       vec3 refl10=inverseTransformDirection(reflect(-view10,normal),viewMatrix);
       float edge10=pow(clamp(1.-abs(dot(view10,normal)),.01,1.),2.46);
       float up10=refl10.y+.021*(g10.x-.5);
       vec3 sk10=mix(vec3(.714,.776,.814),vec3(.141,.313,.504),smoothstep(.043,.884,up10));
       sk10=mix(sk10,vec3(.714,.305,.217)*(.86-.146*up10),lineDusk);
       sk10=mix(sk10,vec3(.025,.061,.105),lineDark);
       vec3 low10=mix(vec3(.086,.153,.144),vec3(.25,.307,.286),smoothstep(-1.,.07,up10));
       low10*=1.-.711*lineDusk;
       vec3 tint10=mix(low10,sk10,smoothstep(-.068,.102,up10));
       tint10+=vec3(.956,.733,.487)*light10*lineDusk*(.52-.52*smoothstep(.02,.126,abs(up10-.412)));
       ${style===2?`
          outgoingLight=mix(outgoingLight,tint10,.527+.419*edge10);diffuseColor.a=.119+.454*edge10+.067*smoothstep(2.11,2.595,ropeQ.y);
       `:`
          outgoingLight=mix(outgoingLight,tint10*(.38+.62*min(vec3(1.),1.423*sqrt(diffuseColor.rgb))),.288+.381*edge10);
       `}`:''}
       #include <opaque_fragment>`)
   }
 }
 for(let mat of [stone,wood,cloth,muted])coat(mat);
 coat(chrome,1);coat(panes,2);
 function farLight(p,r=.714,k=.16){Skyline9.lamp(...p,r,k,.993)}
 function lightAt(p,r=2,k=.722,farView=false){
   halo.push([...p,r,k]);if(farView)farLight(p,k)
 }
 function stop(x,z,w,d,b,h,k='structure',a=0){bodyAt(x,z,w,d,b,h,k,a/rad)}
 function support(x,z,w,d,h,b=.411,a=0){R8.floor(x,z,w,d,h,b,a/rad)}
 function canopy(p,r,y0,y1){canopyAt(p[0],p[2],r,y0,y1)}
 function flat(m,p,q,w,d,c,material){
   const len=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(len<.0001)return;
   m.primitive(unit,...vector(p,q,.5),w,len,d,c,material,qform(p,q))
 }
 function curtain(m,a,b,h,y=0,color=steel,glass=true,solid=true){
   const r=hypot(a[0]-b[0],a[1]-b[1]);if(r<.112)return;
   const p=(u,d)=>[L(a[0],b[0],u),y+d,L(a[1],b[1],u)];
   const n=Math.ceil(r/1.938);
   for(let i=0;i<=n;i++){
     let u=i/n;
     m.pole(p(u,-.093),p(u,h),.036,color,chrome,9);
     const t=p(u,.058);m.disc(...t,.063,.136,coal,muted,11);
     if(i&&glass)m.face(p((i-1)/n,.118),p(u,.118),p(u,h-.077),p((i-1)/n,h-.077),0xa4c2c9,panes)
   }
   m.pole(p(0,h),p(1,h),.044,polish,chrome,12);
   m.pole(p(0,.124),p(1,.124),.029,steel,chrome,7);
   if(!glass)for(let v of [.331,.522,.724])m.pole(p(0,h*v),p(1,h*v),.012,polish,chrome,7);
   if(solid)railBody(a,b,.109,y-.095,y+h+.052)
 }
 function button(m,x,y,z,r=.041){
   m.disc(x,y,z,r,.014,polish,chrome,11);
   m.panel(x,y+.009,z,r*1.173,.006,.007,coal,muted)
 }
 function sculpture(parent,name,nu,nv,paint,fn,tint,casts=true){
   const vertices=[],inks=[],uv=[],tri=[];
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const u=i/nu,v=j/nv,p=fn(u,v),c=color(typeof tint==='function'?tint(u,v):tint,p[3]??1);
     vertices.push(p[0],p[1],p[2]);inks.push(c.r,c.g,c.b);uv.push(u,v);
     const n=j*(nu+1)+i;if(i&&j)tri.push(n-nu-2,n-nu-1,n,n-nu-2,n,n-1)
   }
   const g=new T.BufferGeometry();
   for(let [name,arr,item] of [['position',vertices,3],['color',inks,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,item));
   g.setIndex(tri);g.computeVertexNormals();g.computeBoundingSphere();
   return draw(parent,g,paint,name,casts)
 }


 // Tower heads. Two bearer ropes support each carriage, and a third,
 // smaller line carries the gripper. Roller pitch follows the saddle curve.
 // One indexed mesh per span. Eight shared radial normals keep the seams
 // identical at joints, including the rings straddling a saddle. A tiny
 // footprint in the active viewport keeps a remote rope from stippling.
 const wirePixels={value:720},viewport=new T.Vector4();
 function ropeViewport(renderer){
   wirePixels.value=max(1,renderer.getCurrentViewport(viewport).w)
 }
 cables.userData.islandLight=true;
 cables.customProgramCacheKey=()=>'cloudfall/galvanised-6x19-v1';
 cables.onBeforeCompile=shader=>{
   shader.uniforms.wirePixels=wirePixels;
   shader.uniforms.wireNight=midnight9;
   shader.vertexShader='attribute vec4 wireLay;uniform float wirePixels;varying vec3 lay10;\n'+shader.vertexShader
     .replace('#include <project_vertex>',`
       float depth10=max(0.,-(modelViewMatrix*vec4(position,1.)).z);
       float metric10=(isPerspectiveMatrix(projectionMatrix)?depth10:1.)/
                      max(1.,wirePixels*projectionMatrix[1][1]);
       // 1.52 px minimum inscribed diameter in the projected normal plane.
       // At distance the bundle blends into its centre, without a LOD gap.
       float merge10=smoothstep(.064,.264,metric10);
       vec3 lateral10=vec3(${-dz},0.,${dx});
       transformed-=merge10*(lateral10*wireLay.w+vec3(0.,wireLay.z<.03?.232:0.,0.));
       transformed+=normal*max(0.,1.646*metric10-wireLay.z);
       lay10=vec3(wireLay.xy,smoothstep(.018,.095,metric10));
       #include <project_vertex>`);
   shader.fragmentShader='varying vec3 lay10;uniform float wireNight;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       float turn10=lay10.x+lay10.y;
       float strand10=1.-smoothstep(.8,3.1,fwidth(turn10));
       float fibre10=1.-smoothstep(.7,2.8,fwidth(4.*lay10.x-3.*lay10.y));
       float seam10=cos(turn10);
       diffuseColor.rgb*=1.+strand10*(.19*seam10-.17*pow(max(0.,-seam10),4.))
                              +.083*fibre10*cos(4.*lay10.x-3.*lay10.y);`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       vec3 bearing10=normalize(mat3(viewMatrix)*vec3(${dx},.62,${dz}));
       normal=normalize(normal+.145*strand10*sin(turn10)*cross(bearing10,normal));`)
     .replace('#include <opaque_fragment>',`
       // Suppress distant facet glints but preserve fog and day/night tint.
       vec3 steel10=vec3(.046,.066,.078)*(1.-.85*wireNight);
       outgoingLight=mix(outgoingLight,steel10+.18*min(outgoingLight,vec3(.22)),lay10.z);
       #include <opaque_fragment>`)
 };
 function wires(){
   let distance=0;
   for(let j=1;j<knots.length;j++){
     const lo=knots[j-1][0],hi=knots[j][0],l=hi-lo;
     const mid=line((lo+hi)/2,0,hook);
     const block=visibility(make('连山 · 双向承载索 '+j,root),...mid,1610+l);
     const points=[],pos=[],normals=[],lay=[],inks=[],ix=[];
     function point(s){
       const a=grade(s),y=level(s)+hook,p=points[points.length-1];
       if(p)distance+=hypot(s-p.s,y-p.y);
       points.push({s,y,ca:cos(a),sa:sin(a),distance})
     }
     point(lo);
     for(const p of arcs){
       const a=max(lo,p.at),b=min(hi,p.end);
       if(a>=b)continue;
       // Bound the vertical chord error under 3 mm even at the departure
       // breakover. Outside the saddles most chords are ~4 m long.
       const curvature=2*max(abs(p.k),abs(p.k+3*p.c*(p.end-p.at)));
       const n=max(1,Math.ceil((b-a)*max(.16,sqrt(curvature/.023))));
       for(let i=1;i<=n;i++)point(i===n?b:L(a,b,i/n))
     }
     const sides=8;
     for(let k of [-1,1])for(let [v,h,r] of [[-.248,0,.039],[.248,0,.039],[0,.232,.028]]){
       const tint=color(v?0x58686d:0x727c7d),strand=v?6:8;
       for(let i=0;i<points.length;i++){
         const {s,y,ca,sa,distance:d}=points[i],p=across(s,lane*k+v,y+h);
         for(let u=0;u<=sides;u++){
           const t=u*TAU/sides,b=sin(t),a=cos(t);
           const x=-dz*a-dx*sa*b,z=dx*a-dz*sa*b;
           pos.push(p[0]+r*x,p[1]+r*ca*b,p[2]+r*z);
           normals.push(x,ca*b,z);inks.push(tint.r,tint.g,tint.b);
           lay.push(t*strand,-d*TAU*strand/(r*15.2),r,v);
           if(i&&u){
             const n=pos.length/3-1,m=n-sides-1;
             ix.push(m-1,n-1,n,m-1,n,m)
           }
         }
       }
     }
     const g=new T.BufferGeometry();
     for(let [key,a,size] of [['position',pos,3],['normal',normals,3],['color',inks,3],['wireLay',lay,4]])
       g.setAttribute(key,new T.Float32BufferAttribute(a,size));
     g.setIndex(ix);g.computeBoundingSphere();g.boundingSphere.radius+=5;
     const mesh=draw(block,g,cables,'高碳钢索',false);
     mesh.onBeforeRender=ropeViewport
   }
   for(let s=0;s<D;s+=2.58){
     const p=line(s,0,0);
     canopy(p,4.391,p[1]-.57,p[1]+hook+1.021);
     if(Massif.contains(p[0],p[2]))Massif.protect(p[0],p[2],4.18,p[1]+hook+1.061)
   }
 }
 function supportTower(i){
    const [s,,,,baseW,baseD]=knots[i+2],top=level(s)+hook+1.046,[x,h,z]=across(s,0,top);
    const H=foot(x,z),gap=h-H;
    const station=visibility(make('连山 · '+(i+1)+' 号支架',root),x,h-gap*.45,z,1610+gap*.5);
    const lod=370+gap*.6;
    const body=visibility(make('桁架与压索鞍',station),x,h-gap*.45,z,lod);
    const net=visibility(make('山脊塔影',station),x,h-gap*.45,z,1800,lod);
    const far=model(net,false);
    const metal=visibility(make('托索轮检修平台',station),x,h-gap*.35,z,190+gap*.42);
    const m=model(body),n=model(metal,false);
    const topY=h-max(16.8,13.7+4.1*abs(Math.tan(grade(s))));
    const corners=[];
    // Socket each foot through the visible slope, including its downhill
    // lip. The four foundations need not meet a fictitious horizontal pad.
    for(let a of [-1,1])for(let b of [-1,1]){
      const [u,,v]=across(s+a*baseD,b*baseW,0),y=foot(u,v);
      let lo=y,hi=y;
      for(let j=0;j<12;j++){
        const t=j*PI/6,f=foot(u+1.27*cos(t),v+1.27*sin(t));
        lo=min(lo,f);hi=max(hi,f)
      }
      const seat=max(y+1.79,hi+.52),bottom=lo-1.23;
      corners.push({a,b,u,v,y,seat,bottom});
      m.disc(u,(bottom+seat)/2-.099,v,1.241,seat-bottom-.198,0xbdb4a1,stone,14);
      m.disc(u,seat-.173,v,1.314,.233,coal,muted,14);
      m.disc(u,seat,v,1.094,.164,polish,chrome,14);
      stop(u,v,2.467,2.467,bottom,seat+.095,'pier');
      for(let j=0;j<8;j++){
        let t=j*PI*.25;button(n,u+.963*cos(t),seat+.09,v+.963*sin(t),.079)
      }
    }
    const lower=max(H+2.29,...corners.map(k=>k.seat+1.06)),upper=max(topY,lower+2.414);
    // The steelwork facing downhill is a braced trestle below the first
    // full ring. Each bay ties adjacent legs at their common clear height.
    for(let q of corners){
      const {u,v,seat}=q;
      m.pole([u,seat,v],[u,lower,v],.477,steel,muted,10);
      stop(u,v,.96,.96,seat-.06,lower+.18,'post');
      for(let r of corners){
        if(!(q.a<r.a&&q.b===r.b||q.b<r.b&&q.a===r.a))continue;
        const y=max(seat,r.seat)+.34,bays=Math.ceil((lower-y)/7.9);
        if(lower-y<2.25)continue;
        for(let j=0;j<bays;j++){
          const l=L(y,lower,j/bays),t=L(y,lower,(j+1)/bays);
          m.pole([u,l,v],[r.u,l,r.v],.203,ink,muted,7);
          m.pole([u,l,v],[r.u,t,r.v],.177,steel,muted,7);
          m.pole([r.u,l,r.v],[u,t,v],.177,steel,muted,7)
        }
      }
      if(lower-seat>12){
        const r=corners.find(r=>r.a===q.a&&r.b===-q.b);
        const t=corners.find(r=>r.b===q.b&&r.a===-q.a);
        for(const p of [r,t])if(p.seat>seat+9)
          m.pole([u,seat+.24,v],[p.u,lower,p.v],.227,teal,muted,8)
      }
    }
    const count=max(2,Math.ceil((upper-lower)/8.85));
    const footAt=(u,v,t)=>across(s+u*L(baseD,.883,t),v*L(baseW,.736,t),L(lower,upper,t));
    for(let j=0;j<count;j++){
      const t=j/count,T=(j+1)/count;
      // Occupy the actual taper, particularly at the steep upper crossing.
      stop(x,z,2*L(baseW,.736,t)+.38,2*L(baseD,.883,t)+.38,
           L(lower,upper,t)-.17,L(lower,upper,T)+.14,'support',angle);
      for(let {a,b} of corners){
        const A=footAt(a,b,t),B=footAt(a,b,T);
        const E=footAt(a,-b,t),F=footAt(-a,b,t);
        m.pole(A,B,L(.396,.257,t),steel,muted,8);
        if(a<0)m.pole(A,F,j%4?.184:.224,steel,muted,7);
        if(b<0)m.pole(A,E,j%4?.184:.224,steel,muted,7);
        m.pole(A,footAt(-a,b,T),L(.166,.103,t),teal,muted,6);
        m.pole(A,footAt(a,-b,T),L(.173,.113,t),steel,muted,6);
        n.disc(A[0],A[1],A[2],L(.489,.317,t),.314,j%4?ink:champagne,chrome,9);
      }
    }
    for(const {a,b} of corners)m.pole(footAt(a,b,1),across(s,0,upper+3.92),.291,teal,muted,9);
    canopy([x,h,z],hypot(baseW,baseD)+.55,lower-.18,upper+.41);
    stop(x,z,3.32,3.99,upper-.46,upper+.255,'support',angle);
    const A=across(s,0,upper-.01);
    m.pole(A,[x,h,z],.461,ink,muted,16);
    stop(x,z,.958,.958,upper-.297,h+.554,'support');
    const rot=[0,angle,0];
    m.panel(x,upper-.152,z,3.216,.603,3.936,steel,muted,.107,rot);
    m.panel(x,upper+.192,z,3.346,.091,3.997,champagne,chrome,0,rot);
    const rungs=Math.ceil((h-upper-1)/.36);
    for(let j=0;j<=rungs;j++){
      const q=across(s+.717,0,L(upper+.618,h-.356,j/rungs));
      n.panel(...q,.616,.036,.061,polish,chrome,0,rot)
    }
    for(let k of [-1,1])n.pole(across(s+.711,k*.307,upper+.251),across(s+.711,k*.307,h-.374),.043,steel,chrome,7);
    // Crossbeam sits above both grip heads. The offset yoke descends on
    // both outer cheeks, leaving an open centre slot for the hanger.
    const ledge=h+1.426;
    m.panel(x,ledge,z,9.457,.415,1.744,ink,muted,.079,rot);
    m.panel(x,h+.533,z,1.033,1.836,1.26,steel,muted,0,rot);
    m.panel(x,ledge+.259,z,9.575,.114,1.884,steel,chrome,0,rot);
    for(let k of [-1,1]){
      const v=k*3.831;
      m.pole(across(s,0,h-.011),across(s,v,ledge-.1),.122,steel,muted,9);
      const [X,,Z]=across(s,v,0);
      m.panel(X,h+.334,Z,.341,1.842,2.317,steel,muted,.056,rot);
      m.disc(X,ledge+.563,Z,.079,.653,coal,chrome,12);
      m.disc(X,ledge+.876,Z,.123,.197,white,warm,16);
      lightAt([X,ledge+.932,Z],3.557,.753,true);
      n.panel(X,ledge+.431,Z,.652,.088,1.923,champagne,chrome,0,rot);
      for(let side of [-1,1]){
        const p=across(s+side*.696,k*4.535,ledge+.33);
        n.pole(p,[p[0],p[1]+.886,p[2]],.027,polish,chrome,6);
        n.pole([p[0],p[1]+.886,p[2]],across(s+side*.696,k*.089,ledge+1.216),.022,polish,chrome,6)
      }
      // A hinged outer cheek carries the shafts from the unobstructed
      // side. Position each roller exactly one rope + roller radius along
      // the downward normal, including at the two reverse bends.
      const inner=k*(lane-.91);
      m.pole(across(s,inner,ledge),across(s,inner,h-1.12),.102,teal,muted,8);
      let prev=null,back=null;
      const pitch=.468*cos(grade(s)),reverse=grade(s+1)>grade(s-1);
      for(let j=-5;j<=5;j++){
        const q=s+pitch*j,H=level(q)+hook,g=grade(q);
        const u=q+.223*sin(g),y=H-.223*cos(g);
        const r=across(u,k*3.65,y+.51);
        if(prev)m.pole(prev,r,.131,steel,muted,8);prev=r;
        m.pole(r,across(u,k*3.31,y),.056,steel,muted,7);
        const crest=across(u,inner,y+.51);
        if(back)m.pole(back,crest,.088,teal,muted,7);
        back=crest;
        m.pole(crest,across(u,inner,y),.052,steel,muted,7);
        m.pole(across(u,k*3.35,y),across(u,k*(lane+.198),y),.049,steel,muted,8);
        m.pole(across(u,inner,y),across(u,k*(lane-.198),y),.049,steel,muted,8);
        for(let side of [-1,1]){
          const c=lane*k+.248*side;
          m.pole(across(u,c-.068,y),across(u,c+.068,y),.184,coal,muted,14);
          n.pole(across(u,c-.083,y),across(u,c+.083,y),.092,champagne,chrome,12);
          if(reverse&&abs(j)<5&&j%2===0){
            // Low cheek plates retain the fixed carrier from the sides,
            // leaving its crown open to the running wheels.
            for(let b of [-1,1]){
              const w=c+b*.051;
              n.pole(across(u,c+b*.092,y),across(q,w,H-.009),.023,bronze,chrome,7)
            }
          }
        }
      }
    }
    // At skyline distance retain the four planted legs and the cross
    // bracing in one batch. Fine ladders, plates and hub caps stay local.
    const beam=(a,b,r,c)=>far.pole(a,b,r,c,muted,4);
    const fields=Math.max(2,Math.ceil(count*.67));
    for(const {u,v,seat,bottom,a,b} of corners){
      beam([u,bottom,v],[u,seat,v],1.36,ash);
      beam([u,seat,v],footAt(a,b,0),.559,steel);
      beam(footAt(a,b,0),footAt(a,b,1),.43,steel);
      for(let j=0;j<fields;j++){
        const t=j/fields,T=(j+1)/fields,p=footAt(a,b,t);
        if(a<0)beam(p,footAt(-a,b,t),.237,ink);
        if(b<0)beam(p,footAt(a,-b,t),.237,ink);
        beam(p,footAt(-a,b,T),.205,teal);
        beam(p,footAt(a,-b,T),.205,steel)
      }
    }
    beam(A,[x,ledge,z],.637,ink);
    far.panel(x,upper,z,3.346,.68,4,steel,muted,0,rot);
    far.panel(x,ledge,z,9.575,.717,1.884,steel,muted,0,rot);
    for(let k of [-1,1]){
      beam(across(s,3.78*k,ledge),across(s,3.78*k,h-1.23),.425,teal);
      beam(across(s,3.78*k,h-1.23),across(s,1.81*k,h-1.23),.23,steel);
      beam(line(s-1.68,k*lane,hook-.173),line(s+1.68,k*lane,hook-.173),.257,coal)
    }
    far.end();
    stop(x,z,9.51,1.86,ledge-.22,ledge+.365,'support',angle);
    canopy([x,h,z],5.13,upper,ledge+1.418);Massif.protect(x,z,5.247,ledge+1.551);
    pylons.push({s,x,z,ground:H,height:h,feet:corners,lower,upper,baseW,baseD});
    m.end();n.end()
 }
 wires();
 for(let i=0;i<knots.length-4;i++)supportTower(i);


 // A ruled apron closes the two non-square joints. Its walk surface is the
 // very same polygon as the stone cover; the underside uses short soffit slabs.
 function apron(m,n,l,r,L1,R1,y,steps,rails=true){
    const pt=(u,v,dy=0)=>[L(L(l[0],r[0],v),L(L1[0],R1[0],v),u),y+dy,L(L(l[1],r[1],v),L(L1[1],R1[1],v),u)];
    const xs=[l[0],r[0],L1[0],R1[0]],zs=[l[1],r[1],L1[1],R1[1]];
    const poly=[l,r,R1,L1],xmin=min(...xs)-.042,xmax=max(...xs)+.042,zmin=min(...zs)-.042,zmax=max(...zs)+.042;
    game.surface((x,z,h)=>{
      if(x<xmin||x>xmax||z<zmin||z>zmax||h<y-.468)return null;
      let a=false,b=false;
      for(let j=0;j<4;j++){
        const p=poly[j],q=poly[(j+1)%4],cross=(x-p[0])*(q[1]-p[1])-(z-p[1])*(q[0]-p[0]);
        if(cross<-.064)a=true;
        if(cross>.064)b=true
      }
      return a&&b?null:y
    });
    m.face(pt(0,0,-.511),pt(1,0,-.511),pt(1,1,-.511),pt(0,1,-.511),ink,muted);
    m.face(pt(0,0,-.011),pt(0,1,-.011),pt(1,1,-.011),pt(1,0,-.011),grain,wood);
    for(let k of [0,1]){
      m.face(pt(0,k),pt(0,k,-.537),pt(1,k,-.537),pt(1,k),ash,stone);
      n.pole(pt(0,k,-.377),pt(1,k,-.377),.031,champagne,chrome,7);
      if(rails){
        const p=k?r:l,q=k?R1:L1,t=.141/hypot(q[0]-p[0],q[1]-p[1]);
        curtain(m,[L(p[0],q[0],t),L(p[1],q[1],t)],q,1.063,y)
      }
    }
    for(let j=0;j<steps;j++){
      const p=(.022+j)/steps,q=(j+.978)/steps;
      m.face(pt(p,0),pt(p,1),pt(q,1),pt(q,0),j%2?shellTone:fog,stone);
      for(let i of [.082,.918])n.pole(pt(p,i),pt(q,i),.012,champagne,chrome,6)
    }
    for(let j=0;j<12;j++){
      const t=(j+.5)/12,A=pt(t,0),B=pt(t,1),C=pt(t+(j?0:.033),.5),p=pt(t-1/24,.5),q=pt(t+1/24,.5);
      const w=hypot(A[0]-B[0],A[2]-B[2]),d=hypot(q[0]-p[0],q[2]-p[2]);
      support(C[0],C[2],w*.919,d*(j?.915:.241),y,.524,Math.atan2(A[2]-B[2],B[0]-A[0]))
    }
 }
 const shellTone=0xddd9cd;
 function frameLeg(m,n,x,z,y,r=.377){
    const a=foot(x,z),h=y-a;
    if(h<.266)return null;
    m.pole([x,a-.238,z],[x,y,z],r,teal,muted,14);
    m.disc(x,a+.261,z,r*1.991,1.015,ash,stone,13);
    n.disc(x,a+.519,z,r*2.019,.104,coal,muted,14);
    n.disc(x,y-.334,z,r*1.241,.517,steel,chrome,15);
    stop(x,z,2*r,2*r,a-.23,y,'post');
    stop(x,z,3.592*r,3.592*r,a-.293,a+.731,'post');
    return [x,a,z]
 }
 function lowTransfer(){
    const X=-144.595,left=X-1.561,right=X+1.561,z0=-76.682,z1=-78.741,z2=-85.168;
    const holder=visibility(make('云顶换乘 · 临崖步阶',root),X,80,-82,584),m=model(holder);
    const detail=visibility(make('云顶 · 转乘步阶细部',holder),X,81,-81,91),n=model(detail,false);
    apron(m,n,[X-.614,z0],[X+.614,z0],[left,z1],[right,z1],78,6);
    const nSteps=23,going=(z1-z2)/nSteps,rise=4/nSteps;
    recordSlope([X,78,z1],[X,82,z2],3.122);
    for(let j=0;j<nSteps;j++){
       const y=78+(j+1)*rise,z=z1-(j+.5)*going;
       m.panel(X,y-.158,z,3.119,.316,going+.003,j%2?fog:shellTone,stone);
       n.panel(X,y-.049,z+.461*going,3.115,.099,.043,polish,chrome);
       n.panel(X,y-.122,z+.52*going,2.798,.023,.015,white,warm);
       for(let v of [.08,.176,.302])n.panel(X,y+.004,z+v*going,2.91,.007,.012,coal,muted);
       stop(X,z,3.129,going+.017,y-.436,y-.091,'stair');
       for(let k of [-1,1]){
         const u=X+k*1.479;
         stop(u,z,.107,going+.012,y-.35,y+1.097,'rail');
         if(j%3===0||j===nSteps-1){
           m.disc(u,y+.461,z,.043,1.183,steel,chrome,11);
           n.disc(u,y+.076,z,.087,.162,ink,muted,11);
           button(n,u-.108*k,y+.011,z,.021)
         }
         if(j%4===0)lightAt([u-.219*k,y-.11,z+.167],1.838,.461)
       }
    }
    for(let k of [-1,1]){
      const u=X+k*1.479;
      m.pole([u,79.108,z1],[u,83.108,z2],.046,polish,chrome,12);
      n.pole([u,79.049,z1],[u,83.049,z2],.014,white,warm,7);
      for(let j=0;j<8;j++){
        const p=(t,h)=>[u,78+4*t+h,L(z1,z2,t)],q=j/8,r=(j+1)/8;
        m.face(p(q,.204),p(r,.204),p(r,1.035),p(q,1.035),0xb4ced6,panes)
      }
      flat(m,[u,77.809,z1],[u,81.809,z2],.153,.286,ink,muted);
      n.pole([u+.08*k,77.701,z1],[u+.08*k,81.701,z2],.022,champagne,chrome,7)
    }
    const last=x=>A.z+(-8.016+dz*(x-A.x))/dx;
    apron(m,n,[left,z2],[right,z2],[left,last(left)],[right,last(right)],82,6);
    for(let k of [-1,1]){
       const u=X+k*1.093;
       const f=frameLeg(m,n,u,-79.083,77.78,.22);
       if(f){
         const p=[u,71.92,-79.083],q=[u,81.248,-85.129];
         m.pole(p,q,.211,teal,muted,10);
         for(let j=0;j<7;j++){
           const c=vector(p,q,(j+.5)/7);
           stop(c[0],c[2],.412,1.107,c[1]-.755,c[1]+.755,'support')
         }
       }
    }
    for(let k of [-1,1]){
      const x=X+1.448*k;
      m.disc(x,80.217,z1-.019,.064,4.273,teal,muted,13);
      n.disc(x,79.262,z1-.019,.079,.264,champagne,chrome,11);
      stop(x,z1-.019,.154,.147,78.032,82.408,'post')
    }
    m.panel(X,81.868,z1-.018,3.151,.874,.184,ink,muted,.056);
    n.panel(X,82.348,z1-.018,3.299,.127,.439,bronze,chrome,.039);
    n.panel(X,82.279,z1+.114,2.956,.028,.057,white,warm);
    stop(X,z1-.018,3.168,.197,81.422,82.393,'sign');
    plaque(detail,X,81.876,z1+.081,'↑    连山索道','S K Y   T R A M    /    + 5 4 0   M',2.784);
    plaque(detail,X,81.876,z1-.117,'穿林缆车   ↘','C L O U D F A L L    /    + 7 8   M',2.834,PI);
    lightAt([X,82.241,z1+.148],3.333,.758,true);
    m.end();n.end();
    access.push([[X,78,-75.322],[X,78,z1],[X,82,z2],[X,82,last(X)],survey(0,-5.542,0,9.337)])
 }
 function highTransfer(){
    const st=visibility(make('云瀑主峰 · 连山步廊',root),-680.337,540.468,-692.221,437),m=model(st);
    const dim=visibility(make('峰顶步廊 · 扶手灯',st),-680.337,540.468,-692.221,139),n=model(dim,false);
    const edge=8.016,end=26.59,Z=5.94,r=1.535;
    const XZ=(u,v)=>{const [x,h,z]=survey(1,-u,0,Z+v);return [x,z]};
    const left=XZ(end,r),right=XZ(end,-r);
    apron(m,n,[-674.281,-699.142],[-671.191,-699.142],left,right,540,8);
    const middle=survey(1,-(edge+end)*.5,-.246,Z);
    const rot=[0,yaw(1),0];
    m.panel(...middle,end-edge,.465,2*r,shellTone,stone,.019,rot);
    support(middle[0],middle[2],end-edge,r*2,540,.482,yaw(1));
    for(let i=0;i<49;i++){
      const t=L(edge,end,(i+.5)/49),c=i%3?fog:ash;
      n.panel(...survey(1,-t,-.027,Z),.366,.05,2*r-.135,c,wood,0,rot)
    }
    for(let k of [-1,1]){
      curtain(m,XZ(edge,k*r),XZ(end,k*r),1.082,540);
      n.panel(...survey(1,-(end+edge)*.5,.004,Z+k*1.271),end-edge,.018,.042,champagne,chrome,0,rot);
      n.panel(...survey(1,-(end+edge)*.5,-.134,Z+k*1.541),end-edge,.038,.02,white,warm,0,rot);
      for(let i=0;i<5;i++){
         const t=L(edge+.352,end-.442,i/4),[x,y,z]=survey(1,-t,0,Z+k*1.477);
         n.disc(x,y+.424,z,.068,.881,teal,muted,11);
         n.disc(x,y+.926,z,.071,.162,white,warm,11);
         lightAt([x,y+.931,z],1.995,.711,!(i%2));
         const [u,v]=XZ(t,k*1.158);frameLeg(m,n,u,v,539.522,.208)
      }
    }
    // Sign set behind the two original summit lamps. It never fills the
    // walking gap, and gives a clear return direction from the station.
    for(let x of [-674.291,-671.161]){
      m.disc(x,541.943,-698.893,.063,3.936,teal,muted,13);
      stop(x,-698.893,.139,.121,539.981,544.017,'post')
    }
    m.panel(-672.726,543.48,-698.893,3.424,.896,.171,ink,muted,.062);
    n.panel(-672.726,543.946,-698.892,3.487,.076,.298,bronze,chrome,.024);
    plaque(dim,-672.726,543.477,-698.991,'连山索道','S K Y   T R A M    /    8 2   M',2.942,PI);
    plaque(dim,-672.726,543.477,-698.799,'主峰广场','S U M M I T    /    5 4 0   M',2.929,0);
    stop(-672.726,-698.893,3.421,.174,543.038,543.981,'sign');
    lightAt([-672.726,543.942,-699.05],3.277,.663,true);
    m.end();n.end();
    access.push([[-672.732,540,-701.47],[-672.732,540,-699.142],survey(1,-end,0,Z),survey(1,-edge,0,Z),survey(1,-5.953,0,Z)])
 }
 lowTransfer();highTransfer();


 // End-loading platforms. Both terminal frames use +Z towards the public
 // concourse, with the open side towards the existing interchange walk.
 const slabFront=2.693,slabBack=13.308,leftEdge=-8.016,rightEdge=8.016;
 function underside(i){
   const {x,y,z}=stops[i];
   const body=visibility(make('连山 · 桥墩与风撑',root),x,y-8,z,1610),m=model(body);
   const near=visibility(make('桥端阻尼器',body),x,y-9,z,192),n=model(near,false);
   const rim=[];
   for(let side of [-1,1]){
     const group=[];
     for(let nominal of [1.415,10.583]){
       // The south-east foundation sits on the rock vault instead of the
       // luge track below it. A fork picks up the original rim beam.
       const cantilever=!i&&side>0&&nominal>8;
       const v=cantilever?8.486:nominal,lateral=cantilever?3.45:side*5.28;
       const p=survey(i,lateral,-1.119,v);
       const [u,h,w]=p,bed=foot(u,w),high=h-bed;
       const r=i?.511:.811;
       if(high<.321)continue;
       m.pole([u,bed-.232,w],p,r,0x8b887e,stone,16);
       m.disc(u,bed+.414,w,r*1.594,1.292,grain,stone,17);
       n.disc(u,h-.293,w,r*1.341,.426,bronze,chrome,18);
       m.disc(u,h+.059,w,r*1.36,.497,teal,muted,16);
       stop(u,w,r*2,r*2,bed-.236,h+.209,'pier');
       stop(u,w,r*3.09,r*3.09,bed-.244,bed+1.074,'pier');
       group.push({u,w,h,bed,v,lateral});
       if(cantilever)m.pole([u,h-3.863,w],survey(i,side*5.28,-.767,nominal),.421,ink,muted,14);
       for(let k of [-1,1]){
         const arm=survey(i,lateral,-.786,v+2.465*k);
         m.pole(arm,[u,h-min(4.422,high*.657),w],r*.491,ink,muted,11)
       }
     }
     if(group.length===2){
       const [a,b]=group;
       const first=max(a.bed,b.bed)+1.414,last=y-5.61;
       const count=Math.ceil((last-first)/10.761);
       for(let j=0;j<count;j++){
         let low=L(first,last,j/count),high=L(first,last,(j+1)/count);
         m.pole([a.u,low,a.w],[b.u,high,b.w],.14,teal,muted,10);
         m.pole([a.u,high,a.w],[b.u,low,b.w],.14,steel,muted,10);
         m.pole([a.u,high,a.w],[b.u,high,b.w],.203,ink,muted,12);
         stop((a.u+b.u)/2,(a.w+b.w)/2,.361,hypot(a.u-b.u,a.w-b.w),low-.134,high+.167,'support',Math.atan2(b.u-a.u,b.w-a.w))
       }
     }
     rim.push(group)
   }
   if(!i&&rim.every(g=>g.length===2)){
     for(let j=0;j<2;j++){
       const a=rim[0][j],b=rim[1][j],base=max(a.bed,b.bed)+1.47;
       const span=(y-base)*.391;
       for(let k=0;k<2;k++){
         let u=base+k*span;
         m.pole([a.u,u,a.w],[b.u,u+span,b.w],.21,steel,muted);
         m.pole([a.u,u+span,a.w],[b.u,u,b.w],.21,steel,muted);
         stop((a.u+b.u)/2,(a.w+b.w)/2,.449,hypot(a.u-b.u,a.w-b.w),u-.121,u+span+.131,'support',Math.atan2(b.u-a.u,b.w-a.w))
       }
     }
   }
   m.end();n.end()
 }
 function stationDeck(s){
    const {i,m,n,g,detail,at}=s;
    const slab=(x,z,w,d)=>{
      m.panel(x,-.413,z,w-.031,.682,d-.02,cream,stone,.051);
      m.panel(x,-.088,z,w,.146,d,tan,wood);
      m.panel(x,-.729,z,w-.106,.106,d-.116,bronze,chrome);
      m.panel(x,-.822,z,w-.442,.123,d-.394,ink,muted);
      support(x,z,w,d,0,.866);
      const rows=Math.ceil(d/.727),cols=Math.ceil(w/1.348);
      for(let a=0;a<rows;a++)for(let b=0;b<cols;b++){
        n.panel(x+w*((b+.5)/cols-.5),-.033,z+d*((a+.5)/rows-.5),w/cols-.009,.064,d/rows-.009,
          (a*171+b*11)%7?0xd8d2c4:0xcac4b7,stone)
      }
    };
    slab(0,(slabFront+slabBack)*.5,16.032,slabBack-slabFront);
    const voidFront=-3.681,sideWidth=3.728;
    for(let k of [-1,1]){
      let x=k*(rightEdge-sideWidth*.5);
      slab(x,(slabFront+voidFront)*.5,sideWidth,slabFront-voidFront);
      curtain(m,[k*4.321,voidFront],[k*4.321,slabFront],1.161);
      curtain(m,[k*4.319,voidFront+.091],[k*7.963,voidFront+.091],1.161);
      m.panel(k*5.176,-1.113,4.765,.689,.691,16.88,teal,muted,.074);
      n.panel(k*5.176,-1.477,4.765,.702,.069,16.79,steel,chrome);
      m.panel(k*7.959,-.325,4.718,.201,.539,16.956,ink,muted);
      n.panel(k*8.068,-.353,4.718,.028,.052,16.861,white,warm);
      for(let j of [0,4.278,8.614,12.408]){
        lightAt(at(k*8.123,-.341,j),2.236,.62,true)
      }
    }
    for(let j of [-.801,4.764,10.767]){
      m.panel(0,-1.089,j,15.974,.408,.334,steel,muted);
      stop(0,j,15.981,.336,-1.375,-.809,'support')
    }
    // The open shaft has no false walking surface. Three beams remain below
    // the cabin floor, including through the first movement of the carriage.
    curtain(m,[7.959,voidFront+.069],[7.959,slabBack-.084],1.152);
    curtain(m,[-7.951,slabBack-.079],[7.959,slabBack-.079],1.152);
    const opening=i?[4.389,7.489]:[6.918,11.751];
    curtain(m,[-7.954,voidFront+.061],[-7.954,opening[0]],1.152);
    curtain(m,[-7.954,opening[1]],[-7.954,slabBack-.074],1.152);
    for(let k of [-1,1]){
      const X=k*lane;
      n.panel(X,.004,4.628,3.799,.013,.112,champagne,chrome);
      for(let j=0;j<14;j++)n.panel(X+(j-6.5)*.253,.006,4.422,.114,.016,.058,bronze,chrome);
      for(let j=0;j<3;j++)for(let a of [-1,1]){
         n.pole([X+.253*a,.019,6.561+j*.432],[X,.019,6.284+j*.432],.019,teal,muted,8)
      }
      for(let j of [0,1])m.panel(k*7.762,.009,.393+1.761*j,.109,.023,1.685,bronze,chrome)
    }
    for(let k of [-1,1]){
      const line=i?5.94:9.337;
      n.panel(-5.241,.004,line+k*.558,5.074,.009,.031,bronze,chrome);
      n.panel(k*6.254,.006,1.019,.044,.013,8.842,bronze,chrome);
      const X=k*6.243;
      for(let j=0;j<3;j++)n.panel(X+(j-1)*.156,.004,-2.767,.023,.008,.392,ink,muted)
    }
    // Low stone wall below the side glazing and a bronze handrail.
    for(let u of [-5.888,0,5.888]){
       n.panel(u,.041,13.069,3.761,.073,.184,bronze,chrome)
    }
    s.open=opening
 }
 function stationRoof(s){
   const {m,n,g,detail,at,i}=s;
   const point=(u,v,dy=0)=>{
     const f=2*u-1,a=2*v-1;
     return [f*(8.667+.653*(1-v)),5.314+.841*pow(abs(f),1.92)+.194*a*a+.249*sin(v*PI)+dy,2.543+11.632*v+.377*f*f]
   };
   sculpture(g,'展翼 · 氟碳铝镁屋面',34,21,muted,point,cream);
   sculpture(g,'展翼 · 弧形橡木藻井',34,21,wood,(u,v)=>point(u,v,-.277),ash);
   for(let k=0;k<38;k++){
     const a=k/38,b=(k+1)/38;
     for(let edge of [0,1]){
       m.face(point(a,edge),point(b,edge),point(b,edge,-.244),point(a,edge,-.244),white,stone);
       m.face(point(a,edge,-.244),point(b,edge,-.244),point(b,edge,-.338),point(a,edge,-.338),bronze,chrome);
       n.pole(point(a,edge,-.35),point(b,edge,-.35),.029,white,warm,7)
     }
     if(!(k%5))lightAt(at(...point(a,1,-.386)),2.39,.522,true)
   }
   for(let k=0;k<21;k++){
     const a=k/21,b=(k+1)/21;
     for(let side of [0,1]){
       m.face(point(side,a),point(side,b),point(side,b,-.284),point(side,a,-.284),white,stone);
       n.pole(point(side,a,-.289),point(side,b,-.289),.032,champagne,chrome,8);
       n.pole(point(side,a,-.346),point(side,b,-.346),.022,white,warm,6)
     }
     for(let j=0;j<14;j++){
        const f=j/14,t=(j+1)/14;
        flat(n,point(f,a,-.362),point(t,a,-.362),.11,.139,k%5?grain:bronze,k%5?wood:chrome);
        if(k%4===1)n.pole(point(f,a,-.438),point(t,a,-.438),.019,white,warm,6);
        if(!k)continue;
        if(k%2)n.face(point(f,a-.002,.009),point(t,a-.002,.009),point(t,a+.002,.009),point(f,a+.002,.009),fog,muted)
     }
   }
   for(let u=0;u<8;u++)for(let v=0;v<4;v++){
     const [x,y,z]=point((u+.5)/8,(v+.5)/4);
     stop(x,z,2.344,3.03,y-.595,y+.214,'roof')
   }
   for(let k of [-1,1]){
     const X=6.863*k;
     for(let z of [3.639,12.29]){
       const node=[X,3.464,z];
       m.pole([X,-.062,z],node,.124,bronze,chrome,15);
       m.disc(X,.368,z,.211,.711,shellTone,stone,17);
       n.disc(X,.711,z,.221,.093,polish,chrome,15);
       n.disc(X,.806,z,.159,.096,white,warm,15);
       stop(X,z,.406,.406,-.096,3.944,'post');
       for(let j of [-1,1]){
         let u=.5+.355*k+.09*j,v=z<4?.089:.837;
         const end=point(u,v,-.248);
         flat(m,node,end,.142,.2,teal,muted);
         n.pole([X+.073,3.462,z],[end[0]+.073,end[1],end[2]],.027,champagne,chrome,7);
         for(let q=0;q<3;q++){
           let p=vector(node,end,(q+.5)/3);
           stop(p[0],p[2],.727,.45,p[1]-.38,p[1]+.402,'brace')
         }
       }
       lightAt(at(X,.81,z),1.438,.68)
     }
     // The clamping head and the track tensioner sit between two fins.
     const y=6.193;
     m.panel(k*6.372,y,-.639,3.952,.322,7.219,cream,muted,.106);
     m.panel(k*6.372,y-.215,-.639,3.909,.093,7.146,bronze,chrome);
     m.panel(k*6.372,y-.308,-.64,3.773,.124,7.066,ash,wood);
     stop(k*6.37,-.639,3.934,7.21,5.842,6.366,'roof');
     for(let j=0;j<32;j++){
       n.panel(k*6.372,y-.403,-4.016+j*.218,3.824,.146,.082,j%4?ash:walnut,wood)
     }
     n.panel(k*6.372,y-.481,-3.914,3.809,.039,.092,white,warm);
     n.panel(k*6.372,y-.481,2.608,3.809,.039,.092,white,warm);
     const x=k*4.793;
     for(let z of [-2.838,1.829]){
       m.panel(x,4.269,z,.422,8.625,.46,teal,muted,.041);
       m.panel(x,1.369,z,.483,2.729,.514,steel,chrome,.053);
       n.panel(k*5.049,1.407,z,.029,2.399,.264,grain,wood);
       n.panel(k*5.079,1.417,z,.026,2.326,.026,white,warm);
       stop(x,z,.496,.546,-.178,8.641,'post');
       flat(m,[x,4.331,z],[k*7.958,6.109,z],.188,.244,ink,muted);
       flat(m,[x,6.393,z],[k*3.811,8.431,z],.198,.204,steel,chrome);
       lightAt(at(k*5.123,2.013,z),2.348,.648)
     }
     m.panel(x,8.393,-.561,.758,.422,5.862,steel,muted,.068);
     m.panel(k*2.463,8.537,-.56,5.026,.536,5.743,ink,muted,.064);
     n.panel(k*2.462,8.825,-.539,5.013,.041,5.708,champagne,chrome);
     m.panel(k*2.466,8.967,-.548,5.071,.213,5.987,cream,stone,.054);
     n.panel(k*2.466,8.418,-3.448,4.837,.053,.026,white,warm);
     lightAt(at(k*2.455,8.41,-3.49),2.693,.676,true);
     // Counterweighted return drum and a rotating inspection roller.
     m.disc(k*3.913,7.946,1.284,.662,.241,steel,chrome,25);
     m.disc(k*3.913,7.812,1.284,.673,.057,copper,chrome,25);
     m.disc(k*3.913,7.762,1.284,.331,.131,coal,muted,19);
     // Locked sockets on the back girder carry both track ropes. The
     // haul line continues independently to the centre of the return drum.
     for(let d of [-.248,.248]){
       const v=k*lane+d;
       m.pole([v,hook,-.022],[v,hook,2.412],.039,steel,chrome,10);
       m.pole([v,hook,1.428],[v,hook,2.321],.131,ink,muted,12);
       for(let t of [1.44,1.69,2.209])n.pole([v,hook,t],[v,hook,t+.06],.158,champagne,chrome,12);
       m.panel(v,hook,2.328,.432,.692,.14,steel,muted,.023)
     }
     m.pole([k*lane,hook+.232,-.01],[k*lane,hook+.232,1.21],.028,steel,chrome,9);
     m.pole([k*lane,hook+.232,1.21],[k*3.39,7.946,1.796],.028,steel,chrome,9);
     n.disc(k*2.764,hook+.232,1.182,.302,.151,coal,muted,18);
     n.disc(k*2.764,8.12,1.182,.051,.419,champagne,chrome,12)
   }
   stop(0,-.566,10.115,6.013,8.261,9.096,'roof');
   m.panel(0,6.114,2.496,9.187,3.967,.342,ink,muted);
   n.panel(0,6.279,2.683,8.995,3.631,.049,walnut,wood);
   for(let k=0;k<43;k++)n.panel((k-21)*.207,6.173,2.724,.046,3.681,.104,ash,wood);
   stop(0,2.494,9.146,.346,4.119,8.149,'wall');
   m.panel(0,4.348,2.716,9.314,.344,.619,steel,chrome,.037);
   n.panel(0,4.153,2.776,9.136,.067,.424,white,warm)
 }


 const boardStyle={bg:'#142f36',ink:'#fff3dc',rim:'#c8aa7a'};
 const gateZ=2.966,gateSpan=1.783;
 function boardingGate(s,k){
    const {i,m,n,g,detail,at}=s,X=k*lane,Z=gateZ;
    m.panel(X,3.527,Z,4.676,1.088,.289,ink,muted,.067);
    n.panel(X,4.098,Z,4.737,.129,.442,bronze,chrome,.042);
    n.panel(X,4.169,Z,4.59,.037,.324,white,warm);
    n.panel(X,2.959,Z,4.314,.051,.24,white,warm);
    plaque(detail,X,3.549,Z+.153,stops[1-i].level+' m    '+(k<0?'A':'B'),
       i?'C L O U D   T E R R A C E':'S U M M I T    /    Y U N P U',3.801,0,boardStyle);
    stop(X,Z,4.69,.306,2.932,4.126,'sign');
    lightAt(at(X,2.906,Z+.081),2.891,.927);
    const leaves=[];
    for(let j of [-1,1]){
      const u=X+j*.971;
      m.panel(u,1.452,Z,.116,2.961,.251,teal,muted,.032);
      n.panel(u,.718,Z+.136,.077,1.31,.03,champagne,chrome);
      n.panel(u,2.123,Z+.134,.061,1.392,.026,white,warm);
      const t=X+j*1.482;
      m.panel(t,1.381,Z-.146,.964,2.659,.046,0xa5c4c2,panes);
      m.panel(t,.186,Z-.153,1.029,.362,.137,steel,chrome,.032);
      m.panel(t,2.814,Z-.153,1.029,.211,.148,steel,chrome,.027);
      n.panel(t,1.256,Z-.121,1.049,.054,.016,champagne,chrome);
      m.panel(X+j*2.055,1.512,Z,.163,2.967,.211,ink,muted,.042);
      stop(t,Z-.055,1.195,.373,-.166,2.97,'glazing');
      const leaf=make('站台 · 侧移屏蔽门',g,u,0,Z+.047),q=model(leaf,false),w=gateSpan/2;
      q.panel(0,1.474,0,w,2.691,.053,0xa0cace,panes);
      q.panel(0,.192,0,w,.364,.091,steel,chrome);
      q.panel(0,2.781,0,w,.274,.087,bronze,chrome);
      q.panel(0,1.261,.032,w,.056,.016,champagne,chrome);
      for(let dir of [-1,1])q.panel(dir*(w*.5-.017),1.432,0,.041,2.789,.087,polish,chrome);
      q.pole([-j*.336,.834,.075],[-j*.336,1.763,.075],.025,bronze,chrome,10);
      q.end();leaves.push({leaf,j});
      lightAt(at(u,2.572,Z+.193),1.176,.54)
    }
    const sill=make('列车 · 伸缩渡板',g,X,0,slabFront);
    const t=model(sill);
    t.panel(0,-.062,0,1.88,.124,.738,steel,chrome);
    for(let a=0;a<11;a++)t.panel((a-5)*.155,.006,0,.031,.013,.689,coal,muted);
    t.end();
    let amount=-1,remove=null;
    const sign=make('站台 · 到车灯箱',detail,X+k*1.486,2.291,Z+.018);
    const signal=model(sign,false);
    signal.panel(0,0,0,.833,.429,.108,ink,muted,.027);
    signal.panel(0,.204,0,.849,.023,.123,champagne,chrome);
    for(let dir of [-1,1])signal.panel(dir*.394,.423,0,.026,.527,.044,polish,chrome);
    signal.end();
    const indicators=['候车','登舱','到站'].map((title,index)=>{
      const box=make(title,sign),q=model(box,false);
      const hue=[0xf4aa58,0x7aebba,0x92cde7][index];
      q.disc(0,-.152,0,.016,.029,white,warm,9);
      q.panel(0,-.144,.063,.611,.037,.018,hue,R8.luminous);
      q.end();
      plaque(box,0,.038,.057,title,['WAIT','BOARD','ARRIVAL'][index],.731,0,{bg:'#142e36',rim:'#bda682',ink:['#f7c075','#a4ffd1','#a9e3ff'][index]});
      return box
    });
    const gate={i,k,X,leaves,sill,open:0};
    gate.signal=state=>{for(let j=0;j<indicators.length;j++)indicators[j].visible=j===state};
    gate.move=(v,passenger=false)=>{
      const open=passenger&&v>.885;
      if(open&&remove){remove();remove=null}
      if(!open&&!remove){
        const [x,h,z]=at(X,0,Z);
        remove=liveBlock(x,z,gateSpan+.093,.215,yaw(i)/rad,h-.108,h+2.977,'platformDoor')
      }
      if(abs(v-amount)<.0001)return;
      amount=v;gate.open=v;
      for(let {leaf,j} of leaves)leaf.position.x=X+j*(gateSpan*.2495+.926*v);
      sill.position.z=slabFront+.362-S(0,.418,v)*.372
    };
    gate.move(0);gates.push(gate)
 }
 function bench(m,n,x,z,a,width){
   const p=(u,y,w)=>[x+cos(a)*u+sin(a)*w,y,z-sin(a)*u+cos(a)*w];
   const rot=[0,a,0];
   m.panel(...p(0,.341,0),width,.143,.713,ash,wood,.058,rot);
   m.panel(...p(0,.709,-.303),width,.788,.134,grain,wood,.05,[-.155,a,0]);
   for(let k of [-1,1]){
     const u=k*(width*.5-.327);
     m.panel(...p(u,.196,0),.117,.403,.538,ink,muted,0,rot);
     n.panel(...p(u,.057,0),.187,.082,.597,bronze,chrome,0,rot)
   }
   const pads=Math.floor(width/.77);
   for(let j=0;j<pads;j++){
     const w=width/pads,u=(j-(pads-1)*.5)*w;
     n.panel(...p(u,.479,.042),w-.018,.169,.593,0x79948d,cloth,.084,rot);
     n.panel(...p(u,.783,-.212),w-.023,.462,.157,j%2?fog:shellTone,cloth,.072,[-.155,a,0]);
     n.pole(p(u-w*.41,.461,.335),p(u+w*.41,.461,.335),.009,champagne,chrome,6)
   }
   stop(x,z,width,.707,-.061,1.094,'seat',a)
 }
 function lounges(s){
   const {i,m,n,detail,at}=s,centre=i?5.94:9.337;
   const signX=-7.455;
   m.panel(signX,3.435,centre,.231,1.161,4.126,ink,muted,.062);
   n.panel(signX,4.061,centre,.386,.134,4.197,bronze,chrome,.048);
   n.panel(signX-.093,3.997,centre,.161,.036,3.984,white,warm);
   plaque(detail,signX-.123,3.442,centre,'连 山 索 道','Y U N P U    /    S K Y   T R A M',3.794,-PI/2,boardStyle);
   plaque(detail,signX+.124,3.442,centre,i?'主峰广场　→':'穿林缆车　→',
      i?'S U M M I T   P L A Z A':'C L O U D F A L L   T R A M',3.719,PI/2,boardStyle);
   stop(signX,centre,.232,4.132,2.857,4.06,'sign');
   for(let j of [-1,1]){
     n.pole([signX,4.091,centre+j*1.55],[signX,5.941,centre+j*1.55],.039,polish,chrome,10);
     lightAt(at(signX-.241,3.998,centre+j*1.372),2.586,.751,true)
   }
   bench(m,n,7.046,7.446,-PI/2,4.176);
   for(let k of [-1,1])bench(m,n,k*3.132,12.034,PI,3.873);
   // Circular overlook, lit brass bearings and both station names.
   m.disc(0,.014,8.215,1.723,.033,bronze,chrome,48);
   n.disc(0,.029,8.215,1.637,.019,teal,muted,48);
   n.hoop(0,.041,8.215,1.477,.016,champagne,chrome,'y',48);
   for(let j=0;j<32;j++){
     const a=j*TAU/32,z=8.215;
     const point=(r,t)=>[r*cos(a+t),.044,z+r*sin(a+t)];
     if(j%4===0)n.face(point(1.303,0),point(.292,.453),point(.096,0),point(.292,-.453),j%8?bronze:cream,stone);
     n.pole(point(1.448,0),point(j%4?1.386:1.27,0),.011,champagne,chrome,6)
   }
   const x=-5.978,z=i?10.993:4.123;
   const direction=i?PI:0;
   const local=(X,H,Z)=>[x+X*cos(direction)+Z*sin(direction),H,z-X*sin(direction)+Z*cos(direction)];
   const rot=[0,direction,0];
   m.panel(...local(0,1.298,0),2.913,2.605,.218,teal,muted,.064,rot);
   m.panel(...local(0,.294,0),3.146,.579,.686,fog,stone,.059,rot);
   n.panel(...local(0,1.683,.121),2.68,1.495,.038,ink,muted,.018,rot);
   n.panel(...local(0,2.641,.032),3.085,.127,.557,bronze,chrome,.039,rot);
   n.panel(...local(0,2.569,.192),2.971,.037,.191,white,warm,0,rot);
   plaque(detail,...local(0,2.011,.155),stops[i].name,
     i?'5 4 0    /    S U M M I T':'8 2    /    C L O U D   T E R R A C E',2.343,direction,boardStyle);
   // The engraved elevation diagram follows the actual height profile.
   let last=null;
   for(let j=0;j<=61;j++){
     const f=j/61,h=(level(D*(i?1-f:f))-A.y)/(knots[knots.length-3][1]-A.y);
     const y=1.093+h*.475,p=local((f-.5)*2.251,y,.17);
     if(last)n.pole(last,p,.016,champagne,chrome,6);
     if(j%6===0)n.pole(local((f-.5)*2.251,1.022,.151),p,.006,polish,chrome,5);
     if(j===0||j===61)n.bulb(...p,.056,.056,.056,white,warm);
     last=p
   }
   stop(x,z,3.156,.694,-.084,2.714,'sign');
   lightAt(at(...local(0,2.429,.309)),2.971,.608);
   m.panel(0,1.139,2.969,.423,2.27,.631,teal,muted,.073);
   n.panel(0,1.227,3.299,.302,.621,.081,bronze,chrome,.027);
   n.panel(0,1.226,3.346,.226,.443,.028,ink,muted,.012);
   for(let i=0;i<4;i++)n.panel(0,1.141+i*.044,3.362,.129,.008,.004,white,warm);
   n.disc(0,2.333,2.969,.151,.191,white,warm,18);
   stop(0,2.969,.449,.732,-.048,2.449,'gate');
   {
      const x=6.772,z=10.865;
      m.disc(x,.21,z,.317,.48,shellTone,stone,17);
      n.disc(x,.323,z,.335,.044,bronze,chrome,17);
      nursery.pot(x,.406,z,.417,'fig');stop(x,z,.631,.632,-.108,1.618,'pot')
   }
 }
 function station(i){
   const t=stops[i],g=visibility(make(t.name,root,t.x,t.y,t.z,yaw(i)),t.x,t.y,t.z,776);
   // Retain both terminal silhouettes at the same range as the wire.
   const outline=visibility(make(t.name+' · 远眺',root,t.x,t.y,t.z,yaw(i)),t.x,t.y,t.z,1610,776);
   const shell=model(outline,false);
   shell.panel(0,-.491,5.11,16.01,1.224,17.44,ash,muted);
   shell.panel(0,2.43,7.895,15.8,4.92,10.674,teal,muted);
   shell.panel(0,5.31,8.03,17.98,.451,11.986,cream,muted);
   shell.panel(0,6.13,2.544,9.187,3.95,.344,ink,muted);
   for(const k of [-1,1]){
     shell.panel(k*6.38,6.193,-.641,3.952,.522,7.22,cream,muted);
     shell.panel(k*4.793,4.269,-2.838,.51,8.625,.51,teal,muted);
     shell.panel(k*2.46,8.634,-.569,5.082,.82,5.968,cream,muted);
     shell.panel(k*7.966,2.36,7.904,.11,3.571,9.86,0x657d81,muted)
   }
   shell.end();
   const detail=visibility(make(t.name+' · 吊顶与候车席',g),t.x,t.y,t.z,137);
   const m=model(g),n=model(detail,false),at=(x,y,z)=>survey(i,x,y,z);
   const plan={i,g,detail,m,n,at};
   underside(i);
   setFrame(t.x,t.z,yaw(i)/rad,t.y);
   stationDeck(plan);stationRoof(plan);
   for(let side of [-1,1])boardingGate(plan,side);
   lounges(plan);
   m.end();n.end();decks.push(plan);setFrame();
   const [X,H,Z]=at(0,0,8.215);
   t.arrival={x:X,y:H,z:Z,yaw:-yaw(i),pitch:-.071};
   const note=i?'下行至云顶换乘厅，沿玻璃护栏下台阶换乘穿林缆车。':'从云顶观星台沿旧缆车上站的东侧步阶转乘，一程到达海拔 540 米的云瀑主峰。';
   Trips.point(t.id,i?'连山索道 · 峰顶厅':'连山索道 · 云顶厅',X,H,Z,-yaw(i),-.071,note,4.28);
   const [x,y,z]=at(0,0,7.196);
   action(x,y,z,5.79,'乘连山索道 · '+t.destination,()=>board(i),()=>abs(P.y-t.y)<.873,.728);
   Trips.shortcuts[t.id]=()=>board(i);
   access[i].push(at(0,0,8.215))
 }
 station(0);station(1);nursery.finish();


 // The passenger compartment swings independently of the two bogie frames.
 // All boarding panels are separate moving leaves. The second car reuses
 // the same geometry and materials, including the upholstery and bearings.
 function carShell(){
   const base=new T.Group(),suspension=make('悬挂摆轴',base,0,hook,0);
   const box=make('观景舱',suspension,0,-hook,0),head=make('承载小车',base,0,hook,0);
   const trim=make('舱内细部',box),equipment=make('夹索轮与控制臂',head);
   const m=model(box),n=model(trim,false),t=model(head,false),q=model(equipment,false);
   const spanX=1.527,spanZ=2.316,r=.437;
   const corners=[];
   // Four sections of bent laminated glass, tangent to flat door panels.
   for(let i=0;i<4;i++){
     const x=(i===0||i===3?1:-1)*(spanX-r),z=(i<2?1:-1)*(spanZ-r);
     const arc=[];
     for(let k=0;k<=11;k++){
       const a=(i+k/11)*PI*.5;
       arc.push([x+r*cos(a),z+r*sin(a)])
     }
     corners.push(arc)
   }
   const outline=corners.flat(),p=([x,z],h,b=1)=>[b*x,h,b*z];
   const skin=(H,h,S,s,c,mat,outer=m)=>{
      for(let i=0;i<outline.length;i++){
        let A=outline[i],B=outline[(i+1)%outline.length];
        outer.face(p(A,H,S),p(B,H,S),p(B,h,s),p(A,h,s),c,mat)
      }
   };
   function close(y,c,mat,k=1){
     for(let j=0;j<outline.length;j++){
       let A=p(outline[j],y,k),B=p(outline[(j+1)%outline.length],y,k);
       m.face([0,y,0],B,A,[0,y,0],c,mat)
     }
   }
   close(-.31,coal,muted,.91);skin(-.306,-.219,.91,.964,coal,muted);
   skin(-.219,-.134,.964,1.002,steel,chrome);
   skin(-.134,.027,1.002,1.013,ink,muted);
   skin(.027,.053,1.013,1.001,champagne,chrome);
   close(.046,grain,wood);
   for(let j=0;j<17;j++){
     let x=(j-8)*.171;
     n.panel(x,.043,0,.165,.019,abs(j-8)>6?4.307:4.566,j%2?ash:grain,wood)
   }
   for(let k of [-1,1]){
     const x=spanX*k;
     m.panel(x,.226,0,.083,.374,3.836,teal,muted);
     // Weather hood, illuminated side band and the recessed livery panel.
     m.panel(k*1.547,.468,0,.089,.441,3.871,ink,muted,.031);
     m.panel(k*1.551,2.458,0,.073,.248,3.812,shellTone,stone,.026);
     n.panel(k*1.593,.684,0,.031,.027,3.734,champagne,chrome);
     n.panel(k*1.598,.251,0,.027,.023,3.756,champagne,chrome);
     n.panel(k*1.582,2.328,0,.031,.044,3.766,bronze,chrome);
     n.panel(k*1.573,2.284,0,.033,.034,3.748,white,cabinGlow);
     for(let j of [-1,1]){
       n.panel(k*1.617,.447,j*1.526,.04,.267,.25,bronze,chrome,.018);
       for(let z of [-.065,.065])n.panel(k*1.647,.446,j*1.525+z,.018,.209,.036,steel,chrome);
       n.panel(k*1.573,1.474,j*1.827,.072,1.643,.034,bronze,chrome)
     }
     m.panel(x,1.494,0,.034,2.178,3.82,0xbed9df,panes);
     n.panel(x*.986,1.992,0,.018,.019,3.768,cream,muted);
     for(let v of [-1.841,0,1.841]){
       m.panel(k*1.512,1.483,v,.094,2.293,.071,ink,muted,.023);
       n.panel(k*1.562,1.447,v,.018,2.155,.026,polish,chrome)
     }
     n.pole([k*1.447,.983,-1.847],[k*1.447,.983,1.847],.022,polish,chrome,11);
     n.pole([k*1.441,2.311,-1.846],[k*1.441,2.311,1.846],.019,bronze,chrome,9);
     for(let z of [-1.821,-.037,1.826]){
       n.pole([k*1.412,.981,z],[k*1.498,.961,z],.029,steel,chrome,10)
     }
     // Side bench, padded lumbar bolsters and a toe-kick light.
     m.panel(k*1.143,.228,0,.587,.367,3.112,ink,muted,.061);
     n.panel(k*.846,.279,0,.036,.086,3.051,grain,wood);
     n.pole([k*.693,.228,-1.412],[k*.693,.228,1.412],.029,polish,chrome,10);
     for(let j of [-1,1]){
       n.pole([k*.687,.229,j*1.292],[k*.989,.132,j*1.296],.029,steel,chrome,10);
       n.panel(k*1.089,.584,j*1.552,.674,.449,.091,grain,wood,.034);
       n.panel(k*1.075,.838,j*1.547,.686,.094,.108,bronze,chrome,.041)
     }
     m.panel(k*1.127,.381,0,.728,.122,3.166,tan,wood,.039);
     n.panel(k*.822,.137,0,.029,.021,2.829,white,cabinGlow);
     for(let j=-1;j<=1;j++){
       const z=j*1.018;
       n.panel(k*1.097,.49,z,.677,.164,.999,0x88a29b,cloth,.078);
       n.panel(k*1.391,.751,z,.163,.468,.996,0x577b74,cloth,.077,[0,0,-.151*k]);
       n.pole([k*.763,.497,z-.429],[k*.763,.497,z+.429],.009,biscuitColor,cloth,7);
       n.pole([k*1.367,.996,z-.431],[k*1.367,.996,z+.431],.009,biscuitColor,cloth,7);
       n.panel(k*1.343,1.022,z,.164,.244,.754,j?0xceb797:0xded0b7,cloth,.074,[0,0,-.184*k]);
       n.pole([k*1.269,1.041,z-.301],[k*1.269,1.041,z+.301],.006,grain,cloth,6)
     }
     n.panel(k*1.167,2.483,0,.54,.112,3.58,grain,wood,.041);
     n.panel(k*.966,2.414,0,.097,.034,3.506,white,cabinGlow,.011);
     for(let z of [-1.239,0,1.239]){
       n.pole([k*1.021,2.489,z],[k*1.021,2.299,z],.018,bronze,chrome,8);
       n.hoop(k*1.021,2.217,z,.103,.014,biscuitColor,cloth,'x',16)
     }
     const v=k*spanZ;
     for(let j of [-1,1]){
       m.panel(j*.966,.296,v,.498,.52,.117,teal,muted,.026);
       m.panel(j*.966,1.537,v,.51,2.049,.043,0x91c2ca,panes);
       m.panel(j*.773,1.37,v,.089,2.574,.122,coal,muted,.027);
       n.panel(j*.743,1.342,v-.064*k,.034,2.436,.032,polish,chrome);
       n.pole([j*.802,.974,v-k*.077],[j*1.078,.974,v-k*.076],.022,polish,chrome,10);
       m.panel(j*1.112,1.401,v,.078,2.494,.092,ink,muted);
       const leaf=make('侧移门 '+k+'/'+j,box,j*.37,0,k*2.247);
       const b=model(leaf,false);
       b.panel(0,1.282,0,.751,2.258,.022,0xc7dde3,panes);
       b.panel(0,.203,0,.756,.333,.051,ink,muted);
       b.panel(0,.386,0,.749,.027,.054,champagne,chrome);
       b.panel(0,2.368,0,.754,.19,.056,teal,muted);
       for(let d of [-1,1])b.panel(d*.361,1.309,0,.03,2.409,.057,steel,chrome);
       b.panel(0,.993,-k*.023,.713,.033,.026,polish,chrome);
       b.pole([-j*.186,.771,-k*.052],[-j*.186,1.211,-k*.052],.017,bronze,chrome,10);
       b.end()
     }
     m.panel(0,2.524,v,2.214,.188,.143,ink,muted,.038);
     n.panel(0,2.403,k*2.124,1.846,.018,.114,white,cabinGlow);
     n.panel(0,.068,k*2.261,1.493,.025,.111,steel,chrome);
     n.panel(0,.081,k*2.211,1.354,.005,.042,bronze,chrome);
     // Service panel and insulated intercom.
     n.panel(k*1.192,1.349,k*2.18,.174,.313,.062,teal,muted,.017);
     n.pole([k*1.192,1.365,k*2.158],[k*1.192,1.365,k*2.118],.048,champagne,chrome,13);
     for(let j=0;j<4;j++)n.panel(k*1.193,1.237+j*.018,k*2.145,.086,.007,.034,steel,chrome);
     n.panel(k*1.192,1.454,k*2.142,.044,.016,.021,white,cabinGlow)
   }
   for(let edge of corners)for(let j=0;j<edge.length-1;j++){
     const u=edge[j],v=edge[j+1];
     m.face(p(u,.032),p(v,.032),p(v,.44),p(u,.44),teal,muted);
     m.face(p(u,.44),p(v,.44),p(v,2.594),p(u,2.594),0xb0cdd5,panes);
     n.pole(p(u,.429),p(v,.429),.014,champagne,chrome,6);
     n.pole(p(u,.986,.961),p(v,.986,.961),.021,polish,chrome,7)
   }
   skin(2.584,2.684,1.016,1.038,bronze,chrome);
   skin(2.684,2.848,1.038,1.024,teal,muted);
   skin(2.848,2.961,1.024,.969,shellTone,muted);
   close(2.961,shellTone,muted,.964);
   close(2.589,fog,wood);
   n.panel(0,2.543,0,1.038,.082,4.211,shellTone,stone,.039);
   n.panel(0,2.498,0,.887,.032,1.111,teal,muted,.014);
   for(let j=-6;j<=6;j++)n.panel(0,2.475,j*.073,.709,.018,.032,polish,chrome);
   for(let k of [-1,1]){
     for(let j of [-1,1]){
        const o=j*1.387;
        n.disc(k*.678,2.579,o,.122,.033,bronze,chrome,18);
        n.disc(k*.678,2.556,o,.097,.024,white,cabinGlow,18);
        m.pole([k*.577,2.991,o],[k*.207,4.847,.147*j],.058,polish,chrome,10);
        m.panel(k*.565,3.004,o,.285,.113,.347,coal,muted,.041)
     }
     m.pole([k*.206,4.74,0],[k*.061,hook-.681,0],.067,steel,chrome,13);
     n.panel(k*.216,5.179,0,.051,.572,.121,copper,chrome);
     t.panel(k*.06,-.138,0,.084,.119,1.66,teal,muted,.046)
   }
   // Panoramic camera turret, door threshold and weather seals.
   m.disc(0,-.337,0,.297,.117,ink,muted,24);
   n.disc(0,-.421,0,.228,.059,bronze,chrome,25);
   m.bulb(0,-.472,0,.172,.174,.172,coal,chrome);
   for(let side of [-1,1]){
     n.panel(.779*side,-.315,0,.193,.099,3.267,steel,chrome,.039);
     n.panel(0,2.962,side*1.973,2.463,.074,.064,teal,muted,.032);
     n.panel(0,2.973,side*1.964,1.244,.049,.082,white,cabinGlow);
     for(let j=-2;j<=2;j++)n.panel(j*.416,2.979,side*.947,.117,.041,1.672,steel,chrome,.019)
   }
   m.panel(0,4.772,0,.642,.261,.503,ink,muted,.069);
   m.panel(0,hook-.657,0,.215,.717,.274,bronze,chrome,.076);
   t.pole([-.123,-.397,0],[.123,-.397,0],.085,polish,chrome,17);
   t.panel(0,-.051,0,.172,.861,.441,teal,muted,.056);
   t.pole([0,.221,-.428],[0,.221,.428],.079,coal,muted,14);
   for(let j of [-1,1]){
     const axle=make('行轮轴 '+j,head),wheel=model(axle,false);

     for(let k of [-1,1]){
       const x=.248*k;
       wheel.pole([x-.069,0,0],[x+.069,0,0],.167,ink,muted,20);
       wheel.pole([x-.081,0,0],[x+.081,0,0],.111,champagne,muted,18);
       wheel.pole([k*.085,0,0],[x,0,0],.043,steel,muted,9);
       t.panel(k*.092,.051,j*.708,.066,.436,.136,steel,muted);
       q.panel(k*.094,.193,j*.708,.079,.12,.151,champagne,chrome,.019)
     }
     wheel.end()
   }
   m.end();n.end();t.end();q.end();
   return base
 }
 const biscuitColor=0xd3be9d;
 function createCars(){
    const mesh=carShell();
    for(let j=0;j<2;j++){
      const rootCar=j?mesh.clone(true):mesh;
      rootCar.name='云瀑 '+(j?'02':'01');rootCar.rotation.y=angle;
      const name=n=>rootCar.getObjectByName(n);
      const coach=name('观景舱'),pivot=name('悬挂摆轴'),head=name('承载小车'),inner=name('舱内细部'),fine=name('夹索轮与控制臂');
      const doors=[];
      for(let side of [-1,1]){
        for(let h of [-1,1])doors.push({side,h,leaf:name('侧移门 '+side+'/'+h)});
        plaque(inner,side*1.604,.463,0,'连 山  ·  '+(j?'02':'01'),'Y U N P U   /   T R A M W A Y',1.422,side*PI*.5,boardStyle);
        plaque(inner,0,2.527,side*2.224,'连山索道',j?'0 2    /    S K Y   T R A M':'0 1    /    S K Y   T R A M',.814,side>0?PI:0,boardStyle)
      }
      root.add(rootCar);
      const laneIndex=j?1:-1;
      const axles=[name('行轮轴 -1'),name('行轮轴 1')];
      const distant=make('远行舱影',rootCar),sil=model(distant,false);
      // Tapered octagonal glazing, perimeter sills and suspended grip.
      const rim=[[1.19,2.29],[1.53,1.93],[1.53,-1.93],[1.19,-2.29],[-1.19,-2.29],[-1.53,-1.93],[-1.53,1.93],[-1.19,2.29]];
      for(let l=0;l<8;l++){
        const edge=(n,y,r=1)=>[rim[n%8][0]*r,y,rim[n%8][1]*r];
        for(const [a,b,r,t,c] of [[-.29,.43,.91,1,teal],[.43,2.57,1,1,0x394f5a],[2.57,2.98,1,.94,cream]]){
          sil.face(edge(l,a,r),edge(l+1,a,r),edge(l+1,b,t),edge(l,b,t),c,muted)
        }
      }
      sil.panel(0,2.948,0,2.733,.1,4.09,cream,muted);
      sil.panel(0,-.297,0,2.681,.1,3.99,ink,muted);
      sil.pole([0,2.96,0],[0,hook,0],.189,steel,muted,5);
      sil.panel(0,hook,0,.773,.428,1.31,steel,muted);
      sil.end();distant.visible=false;
      const q={axles,distant,j,v:lane*laneIndex,root:rootCar,coach,pivot,head,inner,fine,doors,d:0};
      q.place=(s,t,opening=0,side=0)=>{
        q.d=s;
        rootCar.position.fromArray(line(s,q.v));
        const g=grade(s),a=cos(g),b=sin(g);
        head.rotation.x=g;
        // Each axle follows its own contact point, not a tangent extrapolated
        // from the hanger. Invert the pitched carriage transform locally.
        for(let i=0;i<2;i++){
          const d=.708*(i?1:-1)*a,u=s-d,r=grade(u);
          const y=level(u)-level(s)+.206*cos(r),z=d+.206*sin(r);
          axles[i].position.set(0,a*y+b*z,a*z-b*y)
        }
        const away=S(2.02,12.698,min(s,D-s));
        pivot.rotation.set(.014*away*sin(t*1.181+.264*j),0,.018*away*sin(t*1.639+s*.0062),'ZXY');
        for(let a of doors)a.leaf.position.x=a.h*(.372+(side===a.side?.741*opening:0));
        rootCar.updateMatrixWorld(true)
      };
      q.place(j?D:0,0);cars.push(q)
    }
 }
 createCars();


 // A car is reserved for the entire party. The server clock selects a point
 // on the same speed table on both clients; the second rider has a separate
 // cushion, point of view and shutter.
 let parked=0,remoteTrip=null;
 const cabinLane=j=>(j?1:-1)*lane;
 const doorFor=(i,j)=>gates.find(q=>q.i===i&&q.k===(i===j?-1:1));
 const arrivalFor=(i,j)=>survey(i,(1-i*2)*cabinLane(j),0,4.923);
 function valid(p){
   return p&&p.kind==='skyCable'&&(p.from===0||p.from===1)&&p.to===1-p.from&&
     (p.slot===0||p.slot===1)&&Number.isFinite(p.start)&&Number.isFinite(p.id)&&p.id>0
 }
 function apply(s,local){
   let elapsed=s.elapsed;
   const primary=cars[s.slot],other=cars[1-s.slot];
   let a=S(.168,1.096,elapsed)*(1-S(3.394,4.239,elapsed)),u=elapsed-entry-span;
   let b=S(.066,.897,u)*(1-S(2.789,3.712,u));
   const gateA=doorFor(s.from,s.slot),gateB=doorFor(s.to,s.slot);
   for(let gate of gates){
     const amount=gate===gateA?a:gate===gateB?b:0;
     gate.move(amount,local);
     gate.signal(gate===gateA&&elapsed<entry?1:gate===gateB&&elapsed>entry+span-.85?2:0)
   }
   const d=stationAt(elapsed,s.from),e=stationAt(elapsed,s.to);
   primary.place(d,s.start+elapsed,max(a,b),a>b?(s.from?-1:1):(s.to?-1:1));
   other.place(e,s.start+elapsed);
   return d
 }
 function parkAt(q){
   parked=q;
   for(let c of cars)c.place(c.j===parked?0:D,0);
   for(let gate of gates){gate.move(0);gate.signal(gate===doorFor(gate.i,q^gate.i)?1:0)}
 }
 parkAt(0);
 Trips.handlers.push(()=>{
   if(Trips.active?.kind==='skyCable')return;
   const p=Trips.peer(),now=Trips.clock();
   if(valid(p)&&now-p.start>=-.469&&now-p.start<=total+.744){
     const keys={from:p.from,to:p.to,slot:p.slot,start:p.start};
     if(p.done){parkAt(p.slot^p.to);remoteTrip=null;return}
     remoteTrip={...keys,elapsed:clamp(now-p.start,0,total)};
     apply(remoteTrip,false)
   }else if(remoteTrip){
     const dst=remoteTrip.elapsed>total*.5?remoteTrip.to:remoteTrip.from;
     parkAt(remoteTrip.slot^dst);remoteTrip=null
   }
 });
 const targets=[
   ['岚湾里商街',-325.062,17.324,-98.67],
   ['月牙湾',-7.164,3.141,42.724],
   ['银涧飞瀑',-533.191,228.574,-644.628],
   ['云瀑主峰',-670.01,541.41,-710.01]
 ];
 const localSeat=(s,j)=>[(j?1:-1)*1.028,.121,(j?1:-1)*.39];
 function socket(s,j){
   const c=cars[s.slot];
   return c.coach.localToWorld(new V(...localSeat(s,j)))
 }
 function atSeat(s,seat){
   const v=socket(s,seat),c=cars[s.slot];
   const heading=s.from?PI-angle:-angle;
   return {x:v.x,y:v.y,z:v.z,yaw:heading,pitch:clamp(.541*grade(c.d)*(s.from?-1:1)-.228,-.553,.077)}
 }
 function blend(a,b,u){
   const t=S(0,1,u);
   return {x:L(a.x,b.x,t),y:L(a.y,b.y,t),z:L(a.z,b.z,t),yaw:a.yaw+shortAngle(b.yaw-a.yaw)*t,pitch:L(a.pitch,b.pitch,t)}
 }
 // On arrival the two people clear the doors on opposite sides. Both
 // sockets are known before the final packet arrives, so network jitter
 // cannot make the other traveller's previous position redirect the exit.
 function platformPlace(i,j,clear=false){
   const origin=stops[i].arrival,offset=j?.884:-.884;
   const x=origin.x-offset*dz,z=origin.z+offset*dx;
   const spot={...origin,x,z};
   if(!clear)return spot;
   const position=safeSite(x,z,origin.y,false,2.751,state.peer);
   return position?{...spot,...position}:warpSite(stops[i].id,j)||spot
 }
 function crossing(s,j,arrival,t){
   const i=arrival?s.to:s.from,k=1-2*i,side=j?1:-1,c=cars[s.slot];
   const ready=platformPlace(i,j),board=arrivalFor(i,s.slot);
   const start=arrival||j!==state.seat?ready:s.origin;
   const heading=i?PI-angle:-angle;
   const facing=heading+(arrival?PI:0);
   const place=(p,pitch=-.131)=>({x:p[0],y:p[1],z:p[2],yaw:facing,pitch});
   const target=place(board);
   target.x+=side*.317*(-dz);target.z+=side*.317*dx;
   const inside=place(c.coach.localToWorld(new V(side*.319,.062,k*.914)).toArray());
   const cushion=atSeat(s,j);
   if(!arrival){
     if(t<1.411)return blend(start,target,t/1.411);
     if(t<2.794)return blend(target,inside,(t-1.411)/1.383);
     return blend(inside,cushion,(t-2.794)/.862)
   }
   if(t<.935)return blend(cushion,inside,t/.935);
   if(t<2.43)return blend(inside,target,(t-.935)/1.495);
   return blend(target,ready,(t-2.43)/1.181)
 }
 function board(from,partner=null){
   if(from!==0&&from!==1||partner&&!valid(partner))return false;
   if(!partner&&valid(Trips.peer())&&Trips.canJoin()&&Trips.peer().from===from)return Trips.join();
   const now=Trips.clock(),to=1-from,seat=state.seat;
   const start=partner?clamp(partner.start,now-total+.028,now+.14):now;
   const slot=partner?partner.slot:valid(Trips.peer())&&Trips.peer().from!==from?1-Trips.peer().slot:parked^from;
   const s={kind:'skyCable',title:'云瀑连山索道',token:partner?.id,from,to,start,slot,
     mode:0,view:0,elapsed:0,progress:0,done:false,pad:true};
   let elapsed=-1,clocks=0;
   function finishRide(){
     if(Trips.active!==s)return;
     s.done=true;
     if(s.transferGoal===stops[to].id)s.transferGoal='';
     Trips.leave(true,platformPlace(to,seat,true));
     toast('已抵达'+stops[to].name+(to?' · 沿玻璃步廊去主峰广场。':' · 沿步阶返回穿林缆车或云顶观星台。'),3.3);
     chime()
   }
   function arrive(){
     if(!Trips.together(s)){finishRide();return}
     // Keep the completion pulse alive for several room ticks. Either rider
     // may request the shared arrival even while the other is taking a photo.
     s.done=true;clocks=.541
   }
   const change=mode=>{s.mode=mode;s.pan=s.tilt=0};
   const current=()=>targets[s.view];
   const photo=()=>Trips.snapshot('云瀑连山 · '+(s.mode===2?current()[0]:s.mode===1?'空中双缆':stops[s.to].destination));
   s.buttons=[
     ['KeyC',()=>s.mode?'回到舱内':'外景跟拍',()=>change(s.mode?0:1)],
     ['Space',()=>s.mode===2?'看'+targets[(s.view+1)%targets.length][0]:'选景',()=>{
       s.view=s.mode===2?(s.view+1)%targets.length:(s.distance<D*.51?0:2);change(2)
     }],
     ['KeyF','拍照',photo],
     ['KeyE',()=>s.done?'正在到站':Trips.together(s)?'一起到站':'直接到站',()=>{if(!s.done)arrive()},'main']
   ];
   s.exit=()=>stops[s.done||s.progress>.5?to:from].id;
   s.enter=()=>{
     remoteTrip=null;
     if(partner)s.origin=platformPlace(from,seat);
     s.tick(0,{h:0,v:0})
   };
   s.tick=(dt,input)=>{
     const other=Trips.together(s);
     if(other?.done){finishRide();return}
     if(s.done&&(clocks-=dt)<=0){finishRide();return}
     const clock=Trips.clock();
     let t=clamp(max(elapsed,clock-start),0,total);
     s.elapsed=elapsed=t;
     const d=apply(s,true);
     const depart=t<entry,arrival=t>=entry+span,car=cars[slot];
     s.progress=(from?D-d:d)/D;s.distance=d;
     const p=depart?crossing(s,seat,false,t):arrival?crossing(s,seat,true,t-entry-span):atSeat(s,seat);
     s.pan=clamp(s.pan+input.h*1.458*dt,-PI,PI);
     s.tilt=clamp(s.tilt+input.v*1.17*dt,-1.15,1.15);
     P.x=p.x;P.y=p.y;P.z=p.z;P.yaw=p.yaw+s.pan;P.pitch=clamp(p.pitch+s.tilt,-1.284,1.146);
     const tag=s.mode===2?current()[0]:depart?'登车':arrival?'下车':(other?'同乘':'观光')+' · '+(slot?'B 舱':'A 舱');
     Trips.status(tag+'　+'+Math.round(car.root.position.y)+' m　·　'+Math.ceil(total-t)+' 秒',
       '前往'+stops[to].name+' · 拖动环顾，选景看瀑布与商街。',clamp(t/total,0,1));
     if(t>=total)finishRide()
   };
   s.net=()=>({from,to,start,slot,u:s.progress,done:+s.done});
   s.lens=()=>{
     const c=cars[slot],p=c.root.position,d=c.d;
     const t=s.elapsed;
     const sit=S(2.831,3.711,t)*(1-S(.084,1.062,t-entry-span));
     const inAir=S(1.518,9.776,min(d,D-d));
     if(!s.mode){
       Trips.camera(P.x,P.y+L(1.632,1.323,sit),P.z,P.yaw,P.pitch,71,.464*c.pivot.rotation.z);return
     }
     if(s.mode===1){
       const sign=slot?1:-1;
       const a=angle+sign*(.869+.097*cos(.353*t))+s.pan;
       const r=8.831+1.412*cos(.137*t);
       const eye=new V(p.x+sin(a)*r,p.y+L(5.608,3.361,inAir)+s.tilt*5.991,p.z+cos(a)*r);
       if(inAir<.995){
         // The dock roof is open on the cable side, never on the launch deck.
         const q=across(d+(d<D*.5?1:-1)*10.831,c.v+sign*3.141,p.y+8.146+4.613*s.tilt);
         eye.lerp(new V(...q),1-inAir)
       }
       Trips.gaze(eye,new V(p.x,p.y+2.144,p.z),54);return
     }
     // A gimbal below the cabin looks past the roof, floor and other guests.
     // At the two terminals the lens is on the outboard corner instead.
     const [,X,H,Z]=current();
     const az=Math.atan2(X-p.x,p.z-Z);
     const ax=az+s.pan,azim=clamp(Math.atan2(H-p.y,hypot(X-p.x,Z-p.z))+s.tilt,-1.38,1.2);
     const elevation=p.y+L(9.87,-.624,inAir);
     Trips.camera(p.x+2.384*sin(ax),elevation,p.z-2.384*cos(ax),ax,azim,44)
   };
   s.cast=t=>{
     const together=Trips.together(s);
     for(let j of [0,1]){
       const avatar=partnerModels[j];
       const visible=j===seat?s.mode===1:!!together;
       avatar.root.visible=visible;
       if(!visible)continue;
       const entering=s.elapsed<3.372,leaving=s.elapsed>=entry+span+.498;
       if(entering||leaving){
          const at=crossing(s,j,leaving,leaving?s.elapsed-entry-span:s.elapsed);
          avatar.root.position.set(at.x,at.y,at.z);avatar.root.rotation.set(0,PI-at.yaw,0,'YXZ');
          avatar.pose(t,1.746,false,'')
       }else{
          const pos=socket(s,j);
          avatar.root.position.copy(pos);
          avatar.root.rotation.set(0,angle+(j?-PI*.5:PI*.5),cars[s.slot].pivot.rotation.z,'YXZ');
          avatar.pose(t,0,false,'休息')
       }
     }
   };
   s.free=()=>{
      const destination=s.done||s.progress>.5?to:from;
      parkAt(slot^destination);
      for(let a of partnerModels)a.root.visible=false
   };
   return Trips.begin(s)
 }
 Trips.receivers.skyCable=p=>{if(valid(p))board(p.from,p)};


 function lighting(){
   const g=new T.BufferGeometry(),pos=[],weights=[];
   for(let [x,y,z,r,k] of halo){pos.push(x,y,z);weights.push(r,k)}
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('radius10',new T.Float32BufferAttribute(weights,2));
   const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{tramDusk:nightMix,screen10:{value:700}},
      vertexShader:`attribute vec2 radius10;varying float photons10;
       uniform float tramDusk,screen10;
       void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float d=length(eye.xyz);eye.z+=.083;
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(radius10.x*screen10/max(1.2,d),1.7,108.);
        photons10=radius10.y*tramDusk*(1.-smoothstep(46.,124.,d))*smoothstep(.841,2.8,d);
       }`,
      fragmentShader:`varying float photons10;void main(){
        float t=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.734,.411,(.137*exp(-16.*t*t)+.819*exp(-24.*t))*photons10*(1.-smoothstep(.29,.5,t)));
       }`
   });
   const lights=new T.Points(g,mat);lights.renderOrder=7;root.add(lights);
   detailCallbacks.push((camera,q)=>{
      const v=camera.position;
      root.visible=!game.inside();
      warm.emissiveIntensity=.158+1.478*nightMix.value;
      cabinGlow.emissiveIntensity=.291+1.982*nightMix.value;
      mat.uniforms.screen10.value=canv.height*.829;
      lights.visible=nightMix.value>.036;
      for(let c of cars){
        const d=v.distanceToSquared(c.root.position);
        c.root.visible=d<1510**2;
        c.distant.visible=d>=488**2;
        c.pivot.visible=c.head.visible=!c.distant.visible;
        c.inner.visible=d<(q===0?44:82)**2;
        c.fine.visible=d<(q===0?26:71)**2
      }
   })
 }
 lighting();
 frame.copy(previous);
 return {root,board,stops,access,pylons,cars,gates,survey,along,across,level,grade,line,D,lane,hook,stationAt,entry,outro,span,total,length,resolve}
})();
partial9.line=Cable10;
