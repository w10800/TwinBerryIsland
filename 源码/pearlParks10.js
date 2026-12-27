// Two river gardens. Metres, Y up. All bridges, approach walks and
// accessible overlooks share the actual triangulation used for locomotion.
const PearlParks10=(()=>{
 'use strict';
 const {group,model,phong,visibility,plain,ipe,oak,travertine:stone,brushed:metal,
    luminous:lit,softGlass:glass,shadedGlass:blueGlass,hash,smooth:S,lerp:L}=R8;
 const G=4.34,K=2.62,X=4435,Z=-1045,both=[-1,1];
 const ivory=0xf0ede2,snow=0xf9faf8,silver=0xacbec7,night=0x1f414c,petrol=0x255965,
    coal=0x233138,gold=0xc5a06a,bronze=0x986a42,wood=0xac7b54,sand=0xdecbb2,reed=0x728644,
    clear=0x8bacb4,amber=0xffcd7b,honey=0xffe4af,foam=0xbfeeff,opal=0x6ccabd;
 const save=frame.clone();setFrame();
 const root=group('澜江 · 双洲花园',scene);
 const bridges=[],walks=[],piers=[],trees=[],places=[],benches=[],visits=[],roofs=[],lights=[],obstacles=[];
 const anchors={
   north:{x:X,y:G,z:-1302},south:{x:X,y:G,z:-782},
   northIsle:{x:X,y:G,z:-1096},southIsle:{x:X,y:G,z:-995},
   northDoor:{x:X,y:G,z:-1084},southDoor:{x:X,y:G,z:-1006},
   westDoor:{x:4387,y:G,z:Z},eastDoor:{x:4483,y:G,z:Z},
   pier:{x:4560,y:3.10,z:-1101.5},port:{x:4560,y:G,z:-1088.5},
   westCourt:{x:4259,y:G,z:-1002},westIsle:{x:4074,y:K,z:-975}
 };
 const channels=[
   {axis:'z',centre:-1203,width:60,clearance:7.5},
   {axis:'z',centre:-884,width:58,clearance:7.5},
   {axis:'x',centre:4162,width:54,clearance:7.5}
 ];
 const lum=phong('澜江 · 琥珀藏光',0xffedc9,53,0xb8a68c,{emissive:0xffc77e,emissiveIntensity:.311});
 const moon=phong('澜江 · 珠母霜',0xb1d9de,63,0x9fabad,{emissive:0x7ae8f2,emissiveIntensity:.203});
 const pearl=phong('桥拱 · 金属釉面',0xffffff,89,0xb7bcb9,{vertexColors:true});
 const shell=phong('江风 · 遮阳织物',0xffffff,29,0x817565,{vertexColors:true,emissive:0x403526,emissiveIntensity:.14});
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const pt=(x,y,z)=>({x,y,z}),xyz=p=>({x:p[0],y:p[1],z:p[2]});
 const add=(p,h)=>[p[0],p[1]+h,p[2]],top=(x,z)=>groundY(x,z);
 const interpolate=(p,q,t)=>[L(p[0],q[0],t),L(p[1],q[1],t),L(p[2],q[2],t)];
 const quad=(m,a,b,c,d,tint,mat=plain)=>m.face(a,b,c,d,tint,mat);
 const wall=(x,z,w,d,lo,hi,k='structure',a=0)=>block(x,z,w,d,a/rad,lo,hi,k);
 function link(a,b,w,lo,hi,kind='rail'){
    return wall(.5*(a[0]+b[0]),.5*(a[2]+b[2]),w,hypot(b[0]-a[0],b[2]-a[2])+min(.057,w*.316),lo,hi,kind,Math.atan2(b[0]-a[0],b[2]-a[2]))
 }
 const bearing=(x,z)=>Math.atan2(x,-z);
 function light(x,y,z,r=.419,h=.28,p=1.09){
    lights.push([x,y,z]);Skyline9.lamp(x,y,z,r,h,p)
 }
 function mark(id,title,p,yaw,pitch,note,fn=null){
    Trips.point(id,title,p.x,p.y,p.z,yaw,pitch,note,3.161);
    const q={id,title,x:p.x,y:p.y,z:p.z,yaw,pitch,note};places.push(q);
    if(fn)Trips.shortcuts[id]=fn;return q
 }
 function act(p,range,label,fn,weight=.53){
    const a=R8.action(p.x,p.y,p.z,range,label,fn,()=>abs(P.y-p.y)<.94&&!state.travel&&!state.boat,weight);
    visits.push(a);return a
 }
 // Sparse 32 m bins are used for plant placement and the scooter's uphill
 // tyre. A wheel is raised only to its own deck, then tested a second time.
 const cells=new Map(),key=(i,j)=>i*1024+j;
 function segment(p,q,r){
    const a=q.x-p.x,b=q.z-p.z,x=p.x,z=p.z;
    const e={a,b,x,z,r,y:p.y,h:q.y-p.y,f:1/max(.0001,a*a+b*b)};
    const w=r+17;
    for(let i=Math.floor((min(p.x,q.x)-w)/32);i<=Math.floor((max(p.x,q.x)+w)/32);i++)
      for(let j=Math.floor((min(p.z,q.z)-w)/32);j<=Math.floor((max(p.z,q.z)+w)/32);j++){
        const id=key(i,j);if(!cells.has(id))cells.set(id,[]);cells.get(id).push(e)
      }
 }
 function near(x,z,r=0,h=null){
    const list=cells.get(key(Math.floor(x/32),Math.floor(z/32)));
    if(!list)return false;
    for(let e of list){
       const X=x-e.x,Z=z-e.z,k=clamp((X*e.a+Z*e.b)*e.f,0,1);
       if(h!==null&&abs(h-e.y-e.h*k)>.49)continue;
       if((X-e.a*k)**2+(Z-e.b*k)**2<(e.r+r)**2)return true
    }
    return false
 }
 function reserved(x,z,r=0){
    if(x<3929-r||x>4680+r||z< -1310-r||z> -775+r)return false;
    if(x>=3956-r&&x<=4124+r&&z> -1016-r&&z< -931+r)return true;
    if(x>=4200-r&&x<=4672+r&&z> -1133-r&&z< -941+r)return true;
    return near(x,z,r+2.13)
 }
 function tyre(x,z,y){
    if(x<3960||x>4672||z< -1305||z> -778||!near(x,z,.63,y))return false;
    const h=Skins10.support(x,z,y+.088,.166,y);
    return h>y&&h<=y+.088&&!solidAtFoot(x,z,h,.166,1.22)
 }
 // One direction control is shared by the park map, bridge shoulders,
 // the steel soffit, glass screens and the load-bearing arch.
 function profile(id,title,origin,end,bow,rise,side,span,west=false){
   const s0=west?origin.x:origin.z,s1=west?end.x:end.z;
   const flat=(x,k=.137)=>{
      x=clamp(x,0,1);
      return (x<k?.5*x*x/k:x>1-k?1-k-.5*(1-x)**2/k:x-k*.5)/(1-k)
   };
   const level=u=>L(u<.5?origin.y:end.y,rise,flat((min(u,1-u)-.023)/.438));
   const line=u=>{
      const v=S(.014,.986,u),curve=bow*(sin(PI*v)**2*.38+sin(PI*clamp((u-.014)/.972,0,1))**2*.62);
      return west?pt(L(s0,s1,u),level(u),L(origin.z,end.z,v)+curve):pt(X+curve,level(u),L(s0,s1,u))
   };
   const width=west?4.41:6.1,n=west?98:112,projections=west?[.5]:[.315,.686];
   const at=u=>{
      const p=line(u),a=line(u-.000022),b=line(u+.000022),d=dist(a,b),tx=(b.x-a.x)/d,tz=(b.z-a.z)/d;
      let swell=0;
      for(let t of projections)swell+=1-S(.043,.132,abs(u-t));
      return {...p,u,tx,tz,nx:side*tz,nz:-side*tx,bank:width,slow:width+swell*(west?2.38:3.643)}
   };
   const points=[];
   let length=0;
   for(let i=0;i<=n;i++){
      const p=at(i/n);if(i)length+=dist(points[i-1],p);p.d=length;
      points.push(p)
   }
   const bridge={id,title,origin,end,west,points,length,width:width*2,projections,span,at,side};
   bridges.push(bridge);
   walks.push({id,title,points,width:bridge.width,bridge:true});return bridge
 }
 const north=profile('pearlNorthArch','汀月桥',anchors.north,anchors.northIsle,-19.67,12.63,-1,.146);
 const south=profile('pearlSouthArch','流云桥',anchors.south,anchors.southIsle,20.67,12.49,-1,.154);
 const west=profile('pearlWestArch','风筝桥',anchors.westIsle,anchors.westCourt,-7.38,12.11,1,.174,true);
 const spot=(p,w=0,h=0,l=0)=>[p.x+p.nx*w+p.tx*l,p.y+h,p.z+p.nz*w+p.tz*l];
 const deckMaterial=phong('步桥 · 砾石、瓷砖与压纹跑道',0xffffff,19,0x36332c);
 deckMaterial.customProgramCacheKey=()=>'pearl-bridge-granite';
 deckMaterial.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{parkGrain:{value:lut},parkDusk:nightMix});
   s.vertexShader='attribute vec3 pearlTrack;varying vec3 trackP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     trackP=pearlTrack;`);
   s.fragmentShader='uniform sampler2D parkGrain;uniform float parkDusk;varying vec3 trackP;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`
     #include <color_fragment>
     float crossP=trackP.y,alongP=trackP.x,wP=trackP.z;
     float ageP=max(.005,fwidth(crossP)),footP=max(.006,fwidth(alongP));
     vec3 poreP=texture2D(parkGrain,trackP.xy*.264).rgb;
     vec3 veinP=texture2D(parkGrain,trackP.xy*.037).rgb;
     float grooveP=abs(fract(alongP*.791)-.5);
     float ashP=abs(fract(crossP*1.609)-.5);
     float jointP=1.-smoothstep(.003,.008+footP,min(grooveP,ashP));
     vec3 paleP=mix(vec3(.568,.503,.41),vec3(.758,.734,.642),.57*veinP.x+.41*poreP.z);
     paleP*=1.-jointP*.28*(1.-smoothstep(.11,.381,ageP));
     float fastP=smoothstep(.633,.692+ageP,crossP);
     float laneP=abs(crossP-.66);
     float drainP=1.-smoothstep(.069,.084+ageP,laneP);
     vec3 tileP=mix(paleP,vec3(.058,.227,.235)*(.827+.347*poreP.g),fastP);
     tileP=mix(tileP,vec3(.806,.653,.393),drainP);
     tileP=mix(tileP,vec3(.128,.114,.078),(1.-smoothstep(.142,.158+ageP,laneP))*smoothstep(.104,.131,laneP));
     float postP=(1.-smoothstep(.026,.043+ageP,abs(crossP-wP*.55-.33)))*(1.-smoothstep(.851,.96+footP,abs(mod(alongP,4.)-2.)));
     tileP=mix(tileP,vec3(.841,.847,.762),postP);
     tileP*=.954+.098*poreP.r;
     diffuseColor.rgb=tileP;`)
    .replace('#include <opaque_fragment>',`
     outgoingLight+=parkDusk*(.121*diffuseColor.rgb+vec3(.67,.481,.216)*drainP);
     #include <opaque_fragment>`)
 };


 function deck(b,g,m,f){
   const {points:rows,width}=b;
   const mesh=new T.BufferGeometry(),xyz=[],uv=[],indices=[];
   const floor=Skins10.create(0,0,0,1.013);
   for(let i=0;i<rows.length;i++){
      const p=rows[i],n=i*2;
      const lip=!i?-.064:i===rows.length-1?.064:0;
      const left=spot(p,-p.slow,0,lip),right=spot(p,p.bank,0,lip);
      xyz.push(...left,...right);uv.push(p.d,-p.slow,p.bank,p.d,p.bank,p.bank);
      if(!i)continue;
      const q=rows[i-1],a=xyz.slice(-12,-9),d=xyz.slice(-9,-6);
      segment(q,p,max(p.slow,q.slow));
      floor(a,left,right,d);
      if(b.side>0)indices.push(n-2,n,n+1,n-2,n+1,n-1);
      else indices.push(n-2,n+1,n,n-2,n-1,n+1);
      for(let k of both){
         const w=k>0?q.bank:-q.slow,t=k>0?p.bank:-p.slow;
         const l=k>0?d:a,r=k>0?right:left;
         const A=(dy,dw=0)=>spot(q,w+k*dw,dy),B=(dy,dw=0)=>spot(p,t+k*dw,dy);
         // A folded edge hides the box beam, leaving a narrow shadow gap.
         quad(m,l,r,B(-.266,.06),A(-.266,.06),snow,pearl);
         quad(m,A(-.266,.06),B(-.266,.06),B(-.396,-.039),A(-.396,-.039),gold,metal);
         quad(m,A(-.396,-.039),B(-.396,-.039),B(-.659,-.386),A(-.659,-.386),silver,pearl);
         quad(m,A(-.659,-.386),B(-.659,-.386),B(-1.038,-1.79),A(-1.038,-1.79),ivory,pearl);
         quad(m,A(-.198,.061),B(-.198,.061),B(-.259,.061),A(-.259,.061),ivory,lum);
         // Laminated low-iron glass, timber cuff and a fine warm handrail.
         const capY=1.193,cap=A(capY,-.113),end=B(capY,-.113);
         m.pole(cap,end,.063,wood,ipe,6);
         m.pole(A(.056,-.11),B(.056,-.11),.074,night,plain,5);
         m.pole(A(0,-.103),cap,.036,bronze,metal,6);
         quad(f,A(.104,-.103),B(.104,-.103),B(1.144,-.107),A(1.144,-.107),clear,blueGlass);
         quad(f,A(1.04,-.112),B(1.04,-.112),B(1.078,-.112),A(1.078,-.112),snow,lum);
         quad(f,A(.297,-.124),B(.297,-.124),B(.325,-.124),A(.325,-.124),snow,metal);
         if(i%4===0)f.pole(A(.098,-.103),A(.593,-.103),.045,gold,metal,6);
         link(A(0,-.108),B(0,-.108),.118,min(q.y,p.y)-.115,max(q.y,p.y)+1.261);
         if(i%8===3)light(cap[0],cap[1]-.143,cap[2],.34,.197,.968)
      }
      quad(m,spot(q,-q.slow+1.79,-1.038),spot(p,-p.slow+1.79,-1.038),spot(p,p.bank-1.79,-1.038),spot(q,q.bank-1.79,-1.038),0x93a6af,pearl);
      if(i%4===0){
         const a=spot(p,-p.slow+1.978,-1.014),c=spot(p,p.bank-1.978,-1.014);
         f.pole(a,c,.117,silver,metal,6)
      }
      if(i%5===0)canopyAt(p.x,p.z,p.slow+.54,p.y-1.142,p.y+.32);
   }
   mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   mesh.setAttribute('pearlTrack',new T.Float32BufferAttribute(uv,3));
   mesh.setIndex(indices);mesh.computeVertexNormals();mesh.computeBoundingSphere();
   R8.draw(g,mesh,deckMaterial,b.title+' · 双速桥面',false);
   // Stone-faced abutments bear on the sampled earth. The first few
   // metres are level so the quays can meet the bridge without a step.
   for(let k of both){
      const p=rows[k<0?0:rows.length-1],a=Math.atan2(p.tx,p.tz),w=width/2;
      const floor=min(...[-w,0,w].map(v=>{const q=spot(p,v);return top(q[0],q[2])}))-.619;
      const h=p.y-.471-floor;
      if(h>.037){
        const q=spot(p,0,0,-k*.692);
        m.panel(q[0],floor+h*.5,q[2],width-.132,h,1.363,ivory,stone,0,[0,a,0]);
        wall(q[0],q[2],width-.132,1.363,floor,p.y-.471,'abutment',a)
      }
   }
 }
 function bridgeBase(b,m,p){
   const w=p.bank,a=Math.atan2(p.tx,p.tz),upper=p.y-1.236;
   const cross=spot(p,.663);
   const cap=2*w+3.727;
   m.panel(cross[0],upper,cross[2],cap,1.317,3.682,snow,pearl,0,[0,a,0]);
   wall(cross[0],cross[2],cap,3.682,upper-.671,upper+.657,'beam',a);
   for(let k of both){
      const shift=k>0?w-.49:-w*.621;
      const q=spot(p,shift),x=q[0],z=q[2],y=top(x,z)-2.194;
      const d=upper-y,heel=spot(p,shift*.758);
      // Battered pier, a broad underwater caisson and twin cast capitals.
      m.panel(heel[0],y+.368,heel[2],3.417,.963,4.871,silver,plain,0,[0,a,0]);
      wall(heel[0],heel[2],3.417,4.871,y-.114,y+.864,'pier',a);
      const rim=(t,j)=>{
         const u=j*PI/7,h=t*d,base=L(.99,1.53,t**5);
         const v=L(.758,1,t)*shift+cos(u)*base;
         return spot(p,v,y+h-p.y,sin(u)*(1.86-.293*t+.437*t**6))
      };
      for(let j=0;j<14;j++)for(let [h,t] of [[0,.662],[.662,.841],[.841,1]]){
         quad(m,rim(h,j),rim(t,j),rim(t,j+1),rim(h,j+1),j%4===0?0xc1c8c2:ivory,pearl)
      }
      for(let i=0;i<4;i++){
         const u=(i+.5)/4,l=spot(p,L(.758,1,u)*shift);
         wall(l[0],l[2],2.124+.94*u**6,3.723,y+i*d*.25,y+(i+1)*d*.25,'pier',a)
      }
      piers.push({x,z,y,top:upper,footX:heel[0],footZ:heel[2],bridge:b.id})
   }
 }
 function arch(b,g,m,f){
   const main=!b.west,H=main?(b===north?45.91:39.55):25.4,lean=main?.344:.256;
   const step=b.span,tau=1-2*step,M=main?54:42;
   const roof=Skins10.create(0,0,0,1.917);
   const at=t=>b.at(step+t*tau);
   for(let u of [0,1])bridgeBase(b,m,at(u));
   // Inclination projects away from the walking lanes. A continuous
   // cast arch is laterally braced by a lighter second blade.
   const station=u=>{
      const p=at(u),s=4*u*(1-u),rise=H*s;
      const base=p.bank+1.226+rise*lean;
      const lift=rise+.932;
      return (w,h)=>spot(p,base+w,lift+h)
   };
   const crest=b.crest=[];
   for(let i=0;i<M;i++){
      const u=i/M,v=(i+1)/M,A=station(u),B=station(v),r=main?1.122:.93;
      const side=(a,x=0)=>[a(-r+x,-.887),a(-r+x,.771),a(-r+.371+x,1.058),a(r-.214+x,.941),a(r+x,.717),a(r+x,-.862),a(r-.47+x,-.984),a(-r+.26+x,-.984)];
      const a=side(A),q=side(B);
      for(let j=0;j<8;j++){
         const d=(j+1)%8;
         quad(m,a[j],q[j],q[d],a[d],j===1||j===5?gold:j===6?silver:snow,j===1||j===5?metal:pearl)
      }
      for(let j=1;j<=3;j++)roof(a[j],q[j],q[j+1],a[j+1]);
      const U=A(0,1.043),V=B(0,1.043);
      if(!i)crest.push(xyz(U));crest.push(xyz(V));
      quad(m,A(-r-.007,-.457),B(-r-.007,-.457),B(-r-.007,-.296),A(-r-.007,-.296),snow,lum);
      quad(m,A(r+.008,.333),B(r+.008,.333),B(r+.008,.461),A(r+.008,.461),snow,lum);
      const spread=t=>1.996+sin(PI*t)*1.921,k=spread(u),l=spread(v);
      const beam1=A(k,-.42),beam2=B(l,-.42);
      m.pole(beam1,beam2,.319,ivory,pearl,8);
      link(beam1,beam2,.644,min(beam1[1],beam2[1])-.315,max(beam1[1],beam2[1])+.315,'archBrace');
      if(i%3===0||i===M-1){
         for(let [a,b] of [[A(r,-.365),beam1],[B(r,-.343),beam1]]){
            m.pole(a,b,.108,gold,metal,6);link(a,b,.195,min(a[1],b[1])-.119,max(a[1],b[1])+.119,'archBrace')
         }
      }
      if(!i||i===M-1){
         const row=i===0?a:q;
         for(let j=0;j<8;j++)quad(m,row[j],row[(j+1)%8],(i?B:A)(0,-.08),(i?B:A)(0,-.08),silver,pearl);
         const p=i?at(1):at(0),s=spot(p,p.bank+1.379),yaw=Math.atan2(p.tx,p.tz);
         m.panel(s[0],p.y-.243,s[2],2.89,1.824,3.032,ivory,pearl,0,[0,yaw,0]);
         wall(s[0],s[2],2.89,3.032,p.y-1.152,p.y+.67,'archFoot',yaw);
         const foot=i?beam2:beam1;
         m.pole(foot,spot(p,p.bank+1.826,-.6),.316,gold,metal,7)
      }
      if(i%4===0){
         const [x,y,z]=A(-r,.06);light(x,y,z,.91,.58,1.436);canopyAt(x,z,3.84,y-6,y+5.12)
      }
   }
   function stay(a,z){
      const n=max(1,Math.ceil(abs(z[1]-a[1])/1.76));
      m.pole(a,z,.059,0xb5b8b5,metal,5);
      for(let j=0;j<n;j++){
         const p=interpolate(a,z,j/n),q=interpolate(a,z,(j+1)/n);
         link(p,q,.133,min(p[1],q[1])-.041,max(p[1],q[1])+.039,'stay')
      }
      f.pole(a,interpolate(a,z,.09),.112,bronze,metal,7)
   }
   const n=main?22:17;
   for(let j=1;j<n;j++){
      const u=j/n,p=at(u);
      const p0=spot(p,p.bank-.076,-.125),a=spot(p,p.bank+.37,.376);
      m.pole(p0,a,.161,gold,metal,6);
      m.pole(spot(p,p.bank-.23,-.456),a,.124,silver,pearl,6);
      for(let v of [u-.457/n,u+.457/n])stay(a,station(v)(-.083,-.921))
   }
 }


 function look(title,eye,targets){
   let k=0,zoom=0;
   const s={kind:'rest9',title,buttons:[
     ['KeyC','换景',()=>{k=(k+1)%targets.length;s.pan=s.tilt=0}],
     ['KeyF','变焦',()=>zoom=(zoom+1)%3],
     ['Space','留影',()=>Trips.snapshot(title)],
     ['KeyE','起身',()=>Trips.leave(true),'main']
   ]};
   s.tick=()=>Trips.status(title,'拖动环顾 · '+targets[k][3]+' · F 调整焦距');
   s.lens=()=>{
     const p=targets[k],dx=p[0]-eye[0],dz=p[2]-eye[2];
     Trips.camera(...eye,bearing(dx,dz)+s.pan,Math.atan2(p[1]-eye[1],hypot(dx,dz))+s.tilt,[68,42,27][zoom])
   };
   Trips.begin(s)
 }
 function seat(m,f,b,kind,targets,width=3.754){
   const {x,y,z,nx,nz}=b,yaw=Math.atan2(nx,nz),tx=cos(yaw),tz=-sin(yaw);
   const v=(u,h,w)=>[x+tx*u+nx*w,y+h,z+tz*u+nz*w];
   const box=(o,u,h,w,a,j,k,tone,mat,r=0)=>o.panel(...v(u,h,w),a,j,k,tone,mat,r,[0,yaw,0]);
   box(m,0,.369,0,width-.183,.14,.581,night,plain);
   box(m,0,.704,-.363,width-.037,.38,.07,bronze,metal);
   for(let j of [-1,1]){
      const offset=j*(width*.5-.289),leg=v(offset,0,0);
      const base=Skins10.support(leg[0],leg[2],y+.312,0,kind==='park'?y:y-.342)-y-.085;
      box(m,offset,(base+.4)*.5,0,.128,.4-base,.571,silver,pearl);
      box(f,j*(width*.5-.289),.64,-.002,.066,.052,.62,gold,metal);
      box(f,j*(width*.5-.289),.521,.244,.051,.214,.052,gold,metal)
   }
   for(let i=0;i<5;i++)box(f,0,.453,(i-2)*.129,width,.071,.113,i%2?wood:0xbe9163,ipe);
   for(let i=0;i<3;i++)box(f,0,.607+i*.124,-.322-i*.018,width,.105,.083,wood,ipe);
   // The far mesh retains a continuous seat pan beneath the timber slats.
   box(m,0,.39,.003,width-.027,.089,.591,wood,ipe);
   wall(x,z,width,.839,y-.341,y+.941,'seat',yaw);
   const p=xyz(v(0,0,kind==='park'?1.381:-1.357));
   const view=()=>look(kind==='park'?'花园 · 林下歇脚':'桥畔 · 临江座席',v(.276,1.369,0),targets);
   const action=act(p,1.876,kind==='park'?'林下长椅 · 坐下歇脚':'桥畔 · 坐看澜江',view,.52);
   benches.push({x,y,z,nx,nz,p,action});return view
 }
 function pavilion(b,t,g,m,f){
   const p=b.at(t),v=-p.slow+1.514;
   const seatPos=xyz(spot(p,v));
   const target=(n,h)=>{const q=b.at(n);return [q.x,q.y+h,q.z,b.title+'桥面']};
   const views=[
     [p.x-132*p.nx,8,p.z-132*p.nz,'江面'],
     [X,18.74,Z,'海洋馆'],target(t<.6?.714:.284,5.492)
   ];
   const fn=seat(m,f,{...seatPos,nx:-p.nx,nz:-p.nz},'bridge',views,b.west?3.224:3.662);
   const span=b.west?4.42:5.81,over=b.west?3.387:4.362;
   const hood=Skins10.create(0,0,0,.129);
   const fabric=(u,w)=>{
      const q=b.at(t+u*span/b.length);
      return spot(q,-q.slow+.14+w*over,3.267+.684*(1-u*u)+.248*w+.291*sin(w*PI)+.271*u*w)
   };
   for(let j=0;j<10;j++)for(let i=0;i<4;i++){
       const u=-1+j*.2,w=i*.25;
       const a=fabric(u,w),c=fabric(u+.2,w),d=fabric(u+.2,w+.25),e=fabric(u,w+.25);
       quad(m,a,c,d,e,j%3?ivory:snow,shell);hood(a,c,d,e);
       if(i===3||i===0){
          const l=i===3?e:a,r=i===3?d:c;
          quad(m,l,r,add(r,-.173),add(l,-.173),gold,metal);
          quad(f,add(l,-.174),add(r,-.174),add(r,-.21),add(l,-.21),ivory,lum)
       }
       if(j%2===0)f.pole(add(a,-.043),add(e,-.043),.062,bronze,metal,6)
   }
   for(let k of both){
      const q=b.at(t+k*.635*span/b.length),a=spot(q,-q.slow+.633,-.114);
      m.pole(a,fabric(.635*k,.089),.087,ivory,pearl,9);
      m.pole(add(a,2.243),fabric(.635*k,.719),.066,silver,metal,7);
      const h=fabric(.635*k,.089)[1];
      wall(a[0],a[2],.236,.236,q.y-.13,h,'post');
      light(a[0],h-.216,a[2],.662,.335)
   }
   roofs.push(xyz(fabric(0,.54)));
   return fn
 }
 function wayfinding(b,m){
    const p=b.at(.076),base=spot(p,p.bank-(b.west?.247:.779));
    const angle=Math.atan2(-p.tx,-p.tz),w=b.west?.934:1.564;
    m.panel(base[0],base[1]+1.012,base[2],w+.12,2.054,.189,night,metal,0,[0,angle,0]);
    m.panel(base[0],base[1]+2.031,base[2],w+.164,.058,.219,gold,metal,0,[0,angle,0]);
    wall(base[0],base[2],w+.118,.197,p.y-.242,p.y+2.074,'sign',angle);
    const f=visibility(group('桥志',root),p.x,p.y,p.z,74);
    for(let k of both){
       const x=base[0]+k*sin(angle)*.102,z=base[2]+k*cos(angle)*.102;
       R8.plaque(f,x,base[1]+1.698,z,b.title,b.west?'WIND GARDEN':b===north?'NORTH BANK':'SOUTH BANK',w-.095,angle+(k>0?0:PI),{bg:'#1b4453',rim:'#ba9b6e',ink:'#fff5d9'});
       R8.plaque(f,x,base[1]+1.172,z,k>0?'海洋馆 ↑':b.west?'风筝岛 ↑':'滨江广场 ↑','  FAST LANE     /     WALK   ',w-.12,angle+(k>0?0:PI),{bg:'#22505a',rim:'#d5b580'})
    }
 }
 // A distant crossing is one draw: keep the two arch profiles and the
 // negative space under the spans without submitting the rail fittings.
 function skyline(b,parent){
   const mid=b.at(.5),g=visibility(group(b.title+' · 远景',parent),mid.x,mid.y+20,mid.z,5780,817);
   const m=model(g,false),lo=b.span;
   let a=b.at(0);
   for(let i=1;i<=30;i++){
      const p=b.at(i/30),front=spot(p,-p.slow),back=spot(p,p.bank);
      const v=spot(a,-a.slow),q=spot(a,a.bank);
      quad(m,v,front,back,q,0xbebaa8);
      for(let [s,t] of [[v,front],[q,back]])quad(m,add(s,.35),add(t,.35),add(t,-1.073),add(s,-1.073),ivory);
      a=p
   }
   for(let i=0;i<b.crest.length-1;i+=2){
      const x=b.crest[i],z=b.crest[min(i+2,b.crest.length-1)];
      const from=[x.x,x.y-.94,x.z],to=[z.x,z.y-.94,z.z];
      m.pole(from,to,1.148,snow,plain,5);
      if(i&&i%4===0){
         const p=b.at(lo+(1-2*lo)*i/(b.crest.length-1));
         m.pole(from,spot(p,p.bank),.149,silver,plain,4)
      }
   }
   for(let u of [lo,1-lo]){
      const p=b.at(u);
      for(let k of both)m.pole(spot(p,k*p.bank*.6,-p.y-1.7),spot(p,k*p.bank*.875,-.339),1.386,ivory,plain,5)
   }
   m.end();g.visible=false;return g
 }

 for(const b of bridges){
    const p=b.at(.5),holder=group(b.title,root),g=visibility(group(b.title+' · 桥体',holder),p.x,p.y+20,p.z,817);
    const core=visibility(group('拱下 · 近景',g),p.x,p.y+3,p.z,282);
    const m=model(g,false),f=model(core,false);
    deck(b,g,m,f);arch(b,g,m,f);
    let take;
    for(let t of b.projections){
       const visit=pavilion(b,t,g,m,f);
       if(!take)take=visit
    }
    wayfinding(b,m);m.end();f.end();b.root=holder;b.full=g;b.far=skyline(b,holder);
    const focus=benches[benches.length-b.projections.length];
    const a=bearing(-p.nx,-p.nz);
    mark(b.id,b.title+' · 临江挑台',focus.p,a,.054,
      '行人可在伸出水面的挑台坐下看江景。靠拱肋一侧是快行带，沿桥可去海洋馆。',take)
 }
 // Park walks are separate ribbons, with a finished vertical edge keyed
 // into the measured bank. Their end cross-sections match all four doors.
 const lines={};
 function path(id,nodes,w,y=G-.058,closed=false){
    const track=new T.CatmullRomCurve3(nodes.map(([x,z,k])=>new V(x,k??y,z)),closed,'centripetal');
    track.arcLengthDivisions=500;track.updateArcLengths();
    const n=max(1,Math.ceil(track.getLength()/2.523));
    const points=track.getSpacedPoints(n).map((p,i)=>{
       const dir=track.getTangentAt(i/n),d=hypot(dir.x,dir.z),tx=dir.x/d,tz=dir.z/d;
       return {x:p.x,z:p.z,y:p.y,tx,tz,nx:tz,nz:-tx}
    });
    const v={id,points,width:w,closed};walks.push(v);lines[id]=v;
    for(let i=1;i<points.length;i++)segment(points[i-1],points[i],w*.5);
    return v
 }

 const garden=path('islandRing',[[4266,-1002],[4272,-1024],[4303,-1051],[4345,-1071],[4386,-1088.4],
    [4435,-1090],[4501,-1087],[4560,-1084.78],[4607,-1075],[4614,-1066],[4606,-1049],[4582,-1036.2],[4554,-1028],
    [4504,-1010],[4480,-999.51],[4435,-999.95],[4370,-991],[4314,-988],[4278,-992]],4.683,G-.056,true);
 path('northAxis',[[4435,-1096.04],[4435,-1083.97]],12.181,G);
 path('southAxis',[[4435,-995],[4435,-1006.03]],12.179,G);
 path('eastAxis',[[4482.98,-1045],[4498,-1045],[4515,-1048.67],[4527,-1052]],8.13,G);
 path('westAxis',[[4387.02,-1045],[4369,-1045],[4344,-1034.64],[4302,-1016],[4271,-1002],[4259,-1002]],7.788,G);
 path('islePort',[[4560,-1101.5,3.10],[4560,-1088.50,G]],9,G);
 path('pierWalk',[[4560,-1088.502],[4560,-1081.517],[4552,-1075.14],[4536,-1067],[4526,-1052]],7.69,G-.013);
 path('northGarden',[[4341,-1070],[4340,-1049],[4332,-1029],[4331,-1011],[4322,-988]],4.35,G-.086);
 path('southGarden',[[4505,-1087],[4501,-1068],[4496,-1045],[4499,-1026],[4504,-1010]],4.34,G-.079);
 path('eastReturn',[[4525.7,-1052],[4533,-1039],[4550,-1030]],4.72,G-.074);
 path('windPath',[[4074,-975],[4055,-975],[4031,-975],[4012,-973],[3994,-970]],6.693,K);
 path('windRing',[[4074,-975],[4058,-988],[4037,-988],[4011,-982],[3994,-970],[4006,-960],[4030,-958],[4058,-963]],3.54,K-.047,true);
 // A free 8 m corridor around the four doors. Links are also supplied
 // as explicit points for the itinerary overlay and pedestrian groups.
 path('springWalk',[[4301,-1015.85],[4301.75,-1019.9],[4306,-1023]],3.9,G-.026);
 const mainPaths=['northAxis','southAxis','eastAxis','westAxis','islePort','pierWalk','windPath'];
 function paving(){
   for(let a of walks){
      if(a.bridge)continue;
      const {points:ps,width}=a,w=width*.5;
      const center=ps[ps.length>>1],primary=mainPaths.includes(a.id);
      const g=visibility(group('园径 · '+a.id,root),center.x,center.y,center.z,a.closed?2370:1830);
      const m=model(g,false),f=model(visibility(group('地砖与嵌条',g),center.x,center.y,center.z,a.closed?386:152),false);
      const spans=Skins10.create(0,0,0,.362);
      for(let i=1;i<ps.length;i++){
        const p=ps[i-1],q=ps[i],lo=spot(p,-w),hi=spot(p,w),r=spot(q,-w),t=spot(q,w);
        spans(lo,r,t,hi);quad(m,lo,r,t,hi,primary?0xd9cbb1:0xc9c1ad,stone);
        for(let k of both){
           const z=k*w,a=spot(p,z),b=spot(q,z);
           const left=min(top(a[0],a[2])-.31,p.y-.39),right=min(top(b[0],b[2])-.31,q.y-.39);
           quad(m,a,b,[b[0],right,b[2]],[a[0],left,a[2]],0x987d66,stone);
           const stripe=(d,u,h,tone,mat)=>quad(f,spot(p,k*d,h),spot(q,k*d,h),spot(q,k*u,h),spot(p,k*u,h),tone,mat);
           stripe(w-.317,w-.118,.011,night,plain);stripe(w-.303,w-.261,.016,gold,metal);
           if(primary)stripe(.423,.468,.014,bronze,metal);
           if(!(ps===garden.points&&k===1&&i>turnIndex-4&&i<=turnIndex+4)&&min(p.y-left,q.y-right)>1.69){
              const u=add(a,1.128),v=add(b,1.128);
              m.pole(a,u,.042,night,metal,5);m.pole(u,v,.057,wood,ipe,6);
              quad(f,add(a,.183),add(b,.183),v,u,clear,blueGlass);
              link(a,b,.112,min(p.y,q.y)-.163,max(p.y,q.y)+1.21)
           }
        }
        if(primary){
           const a=spot(p,w,.012),b=spot(p,-w,.012);
           quad(f,a,b,spot(p,-w,.012,.018),spot(p,w,.012,.018),0x887d69,plain)
        }
      }
      m.end();f.end()
   }
 }
 // An apron cut into the river walk descends to the actual waterline.
 // Its full set of edges, including the splayed corners, use the surveyed
 // island loop. The centre ramp stays continuous between the shallow steps.
 const landing=garden.points.reduce((a,b)=>hypot(b.x-4595.1,b.z+1041.7)<hypot(a.x-4595.1,a.z+1041.7)?b:a);
 const turnIndex=garden.points.indexOf(landing);
 function foreshore(){
   const y=landing.y,low=1.709,width=9.855,throat=2.376,start=4.216,run=22.628,dock=start+run;
   const g=visibility(group('潮阶看台 · 亲水座席',root),landing.x,y,landing.z,947);
   const m=model(g,false),f=model(visibility(group('潮阶 · 低位灯与取水标尺',g),landing.x,y,landing.z,153),false);
   const at=(u,v,h)=>[landing.x+u*landing.tx+v*landing.nx,h,landing.z+u*landing.tz+v*landing.nz];
   const shoulder=(a,b)=>{
      const x=add(a,1.136),q=add(b,1.136);
      m.pole(x,q,.055,wood,ipe,6);f.pole(a,x,.047,bronze,metal,7);
      quad(m,add(a,.18),add(b,.18),q,x,0x72a7a8,blueGlass);
      quad(f,add(a,.19),add(b,.19),add(b,.25),add(a,.25),honey,lum);
      link(a,b,.107,min(a[1],b[1])-.069,max(a[1],b[1])+1.215);
      const foot=p=>[p[0],min(top(p[0],p[2])-.28,p[1]-.36),p[2]];
      const l=foot(a),r=foot(b);
      quad(m,a,b,r,l,silver,stone);
      link(a,b,.157,min(l[1],r[1])-.072,min(a[1],b[1])-.113,'quay');
      quad(m,add(a,-.116),add(b,-.116),add(b,-.174),add(a,-.174),gold,metal)
   };
   const entrance=Skins10.create(0,0,0,.429);
   for(let s=-4;s<4;s++){
      const a=spot(garden.points[turnIndex+s],garden.width*.5),b=spot(garden.points[turnIndex+s+1],garden.width*.5);
      const c=at((s+1)*width/4,start,y),d=at(s*width/4,start,y);
      quad(m,a,b,c,d,0xd5c4ab,stone);entrance(a,b,c,d);
      if(s===-4)shoulder(a,d);if(s===3)shoulder(c,b)
   }
   const main=Skins10.create(0,0,0,.477),rows=[landing,xyz(at(0,start,y))];
   for(let i=0;i<14;i++){
      const a=start+run*i/14,b=start+run*(i+1)/14,h=L(y,low,i/14),l=L(y,low,(i+1)/14);
      const A=at(-throat,a,h),B=at(throat,a,h),C=at(throat,b,l),D=at(-throat,b,l);
      quad(m,A,B,C,D,0xd9c4aa,stone);main(A,B,C,D);rows.push(xyz(at(0,b,l)));
      for(let k of both){
         const skin=Skins10.create(0,0,0,.53);
         const p=at(k*throat,a,l),q=at(k*width,a,l),r=at(k*width,b,l),s=at(k*throat,b,l);
         quad(m,p,q,r,s,i%2?0xb8865a:0xc79a6c,ipe);skin(p,q,r,s);
         quad(m,p,q,add(q,h-l),add(p,h-l),bronze,metal);
         quad(m,p,s,at(k*throat,b,l),at(k*throat,a,h),silver,metal);
         quad(f,at(k*throat,a,l+.051),at(k*width,a,l+.051),at(k*width,a,l+.092),at(k*throat,a,l+.092),honey,lum);
         for(let n=0;n<9;n++){
            const u=L(a,b,(n+.5)/9);
            quad(f,at(k*throat,u,l+.011),at(k*width,u,l+.011),at(k*width,u+.014,l+.011),at(k*throat,u+.014,l+.011),0x765235,plain)
         }
         quad(m,at(k*(throat-.107),a,h+.013),at(k*(throat-.047),a,h+.013),
                at(k*(throat-.047),b,l+.013),at(k*(throat-.107),b,l+.013),ivory,lum);
         shoulder(at(k*width,a,h),r);
         if(i%3===1)light(r[0],l+.154,r[2],.358,.237,.806)
      }
   }
   const end=dock+5.611;
   for(let k=-4;k<4;k++){
      const q=k*width/4,z=(k+1)*width/4;
      const A=at(q,dock,low),B=at(z,dock,low),C=at(z,end,low),D=at(q,end,low);
      quad(m,A,B,C,D,ivory,stone);main(A,B,C,D);shoulder(C,D)
   }
   for(let k of both){
      shoulder(at(k*width,dock,low),at(k*width,end,low));
      const p=xyz(at(k*5.706,dock+2.466,low));
      seat(m,f,{...p,nx:landing.nx,nz:landing.nz},'park',[[4653,2.114,-913,'游船航道'],[4445,21,-883,'流云桥'],[4722,7,-1104,'上游']],3.663)
   }
   const base=at(0,(end+dock)*.5,low);
   m.panel(base[0],(low-1.94)/2,base[2],width*2-.109,low+1.916,end-dock-.134,0x697671,stone,0,[0,Math.atan2(landing.nx,landing.nz),0]);
   wall(base[0],base[2],width*2-.113,end-dock-.112,-1.94,low-.169,'quay',Math.atan2(landing.nx,landing.nz));
   const endPoint=xyz(at(0,end-1.528,low));rows.push(endPoint);
   for(let j=1;j<rows.length;j++)segment(rows[j-1],rows[j],width);
   const route=lines.tideGallery={id:'tideGallery',points:rows.map(p=>({...p,nx:landing.tx,nz:landing.tz})),width:throat*2};
   walks.push(route);m.end();f.end();return {entry:landing,end:endPoint,route}
 }


 paving();
 const gallery=foreshore();


 // Open-air theatre. The raked seating descends to a reflecting apron.
 // A shallow western ramp joins the upper row through a clear centre aisle.
 const stage=(()=>{
   const x=4573,z=-1053,bottom=G-.072,step=.148,run=1.357,start=8.63,end=start+8*run,top=bottom+8*step;
   const g=visibility(group('潮生 · 滨水剧场',root),x,7,z,2920);
   const detail=visibility(group('席位与音罩边肋',g),x,8,z,154);
   const m=model(g,false),f=model(detail,false),seatLights=[];
   const arc=(r,a,y)=>[x-r*cos(a),y,z+r*sin(a)];
   const tiers=[];
   for(let j=0;j<=8;j++){
     const r1=j?start+(j-1)*run:6.334,r2=j?start+j*run:start,h=bottom+step*j;
     const surface=Skins10.create(0,0,0,max(.481,h-3.748));
     const point=(r,u,dy=0)=>arc(r,u,h+dy);
     for(let i=0;i<44;i++){
        const a=(i-22)*.044,b=a+.044;
        const A=point(r1,a),B=point(r2,a),C=point(r2,b),D=point(r1,b);
        quad(m,A,B,C,D,j%2?0xd9c7af:0xe7d7bf,stone);surface(A,B,C,D);
        quad(m,A,D,add(D,-step),add(A,-step),bronze,metal);
        quad(m,point(r1,a,-.093),point(r1,b,-.093),point(r1,b,-.055),point(r1,a,-.055),honey,lum);
        if(j===8){
           const c=[B[0],min(3.85,groundY(B[0],B[2])-.22),B[2]];
           const e=[C[0],min(3.85,groundY(C[0],C[2])-.22),C[2]];
           quad(m,B,C,e,c,0x987d62,stone);
           if(abs(a+.022)>.193){
             const l=add(B,1.114),n=add(C,1.114);
             m.pole(l,n,.047,gold,metal,6);
             m.pole(B,l,.042,bronze,metal,6);
             quad(f,add(B,.122),add(C,.122),n,l,0x87a9a6,blueGlass);
             link(B,C,.093,h-.142,h+1.197)
           }
        }
        if(i===0||i===43){
           const u=i===0?A:D,v=i===0?B:C;
           quad(m,u,v,[v[0],3.329,v[2]],[u[0],3.329,u[2]],bronze,stone)
        }
     }
     if(j%2===0&&j){
       for(let k of both){
          for(let p of [[.22,.48],[.617,.908]]){
             const r=r2-.477,n=max(3,Math.ceil(r*(p[1]-p[0])/.87));
             for(let i=0;i<n;i++){
               const a=k*L(p[0],p[1],i/n),b=k*L(p[0],p[1],(i+1)/n);
               const A=point(r,a),B=point(r,b);
               const post=point(r,a,.405);
               if(i%2===0||i===n-1)m.pole(A,post,.051,night,metal,6);
               for(let u of [-.303,.298]){
                  quad(m,point(r+u,a,.423),point(r+u,b,.423),point(r+u,b,.321),point(r+u,a,.321),wood,ipe)
               }
               quad(m,point(r-.303,a,.418),point(r+.298,a,.418),point(r+.298,b,.418),point(r-.303,b,.418),wood,ipe);
               for(let l=-2;l<=2;l++){
                  const off=l*.114;
                  quad(f,point(r+off-.048,a,.443),point(r+off+.048,a,.443),
                       point(r+off+.048,b,.443),point(r+off-.048,b,.443),l%2?wood:0xd6a575,ipe)
               }
               link(A,B,.657,h-.11,h+.486,'seat');
               if(i%2===1)seatLights.push(xyz(arc(r,(a+b)/2,h+.44)))
             }
             if(j===6){
               const t=(p[0]+p[1])*.5*k;
               const E=xyz(arc(r-.742,t,h));
               const eye=arc(r,t,h+1.33);
               act(E,1.25,'潮生剧场 · 观众席',()=>look('潮生 · 观众席',eye,[[x,10,z,'花幕'],[X,18.74,Z,'海洋馆'],[4721,6,-1193,'澜江']]))
             }
          }
       }
     }
     tiers.push({r1,r2,y:h})
   }
   const ramp=path('stageRamp',[[4526.98,-1052,G],[4533,-1052.18,G+.014],[4548,-1053,top-.181],[x-end+.381,z,top]],6.322,top);
   const lane=Skins10.create(0,0,0,.32);
   for(let i=1;i<ramp.points.length;i++){
      const p=ramp.points[i-1],q=ramp.points[i],w=ramp.width/2;
      const a=spot(p,-w),b=spot(p,w),c=spot(q,w),d=spot(q,-w);
      quad(m,a,b,c,d,0xd1b999,stone);lane(a,b,c,d);
      for(let k of both){
         const p1=spot(p,w*k),q1=spot(q,w*k);
         quad(m,p1,q1,add(q1,-1.73),add(p1,-1.73),0x947763,stone);
         quad(m,spot(p,k*(w-.17),.012),spot(q,k*(w-.17),.012),spot(q,k*(w-.206),.012),spot(p,k*(w-.206),.012),gold,metal);
         if(i>5){
           const u=add(p1,1.067),v=add(q1,1.067);
           f.pole(p1,u,.036,gold,metal,6);m.pole(u,v,.053,wood,ipe,7);
           quad(f,add(p1,.093),add(q1,.093),v,u,clear,glass);
           link(p1,q1,.133,min(p.y,q.y)-.13,max(p.y,q.y)+1.141)
         }
      }
   }
   // A closed, shallow vitrine protects the moving blades from visitors.
   m.panel(x+1.113,G-.19,z,15.265,.793,22.471,0xab9679,stone);
   wall(x+1.113,z,15.265,22.471,G-.589,G+.206,'slab');
   m.panel(x+2.122,G+.216,z,10.489,.591,18.66,petrol,pearl);
   wall(x+2.122,z,10.489,18.66,G+.116,G+.519,'slab');
   const screenX=x-3.027;
   for(let k of both){
      m.panel(x+2.188,G+4.279,z+k*9.249,10.64,8.061,.129,clear,blueGlass);
      wall(x+2.188,z+k*9.249,10.669,.16,G+.286,G+8.375,'glass')
   }
   // The waterfront side is visible from the boat. Keep the upper edge
   // below the curved eaves and continue the nacre motif onto the quay.
   const trimY=t=>10.754-2.153*pow(abs(t)/9.39,2.41);
   const back=(u,h,v)=>[x+7.192+v,G+h,z+u];
   for(let j=-16;j<16;j++){
      const a=j*.583,b=a+.583,topA=trimY(a),topB=trimY(b);
      for(let offset of [-.193,.193]){
         quad(m,back(a,.385,offset),back(b,.385,offset),back(b,topB,offset),back(a,topA,offset),j%2?0x183f52:0x163a49,metal)
      }
      quad(m,back(a,topA,-.193),back(a,topA,.193),back(b,topB,.193),back(b,topB,-.193),gold,metal);
      wall(x+7.193,z+(a+b)*.5,.414,.588,G+.383,G+max(topA,topB),'screen');
      const h=.67+1.961*(1+cos(j*.73));
      m.pole(back(a,.394,.228),back(a,h,.228),.063,wood,ipe,6);
      f.pole(back(a,h,.228),back(a,topA-.391,.228),.027,gold,metal,5);
      if(j%3===0)f.pole(back(a,h,.295),back(a,h+1.117,.295),.021,honey,lum,5)
   }
   const emblem=(t,r,h)=>back(r*cos(t),6.886+r*sin(t),h);
   for(let j=0;j<12;j++){
      const t=j*TAU/12;
      quad(m,emblem(t,.338,.281),emblem(t-.212,1.153,.41),emblem(t+.05,2.383,.366),emblem(t+.252,1.431,.473),j%2?ivory:gold,pearl);
      m.pole(emblem(t,.264,.48),emblem(t+.05,2.29,.495),.034,honey,lum,6)
   }
   m.panel(x+7.682,G+3.233,z,.109,1.436,5.558,night,metal);
   R8.plaque(detail,x+7.748,G+3.233,z,'潮 生 剧 场','R I V E R    /    S T A G E',5.451,PI/2,{bg:'#1b414c',rim:'#c2a479'});

   m.panel(screenX,G+5.415,z,.043,9.82,18.331,clear,glass);
   wall(screenX,z,.079,18.479,G+.493,G+10.345,'glass');
   for(let k of both)for(let u of [-1,1]){
      const bx=u<0?screenX:x+7.261,bz=z+k*9.219;
      m.panel(bx,G+4.754,bz,.324,8.969,.341,bronze,metal);
      wall(bx,bz,.351,.367,G+.256,G+9.311,'post')
   }
   for(let i=-19;i<=19;i++){
      const bz=z+i*.472;
      const len=min(trimY(i*.472)-.852,6.291+3.298*(1-(i/19)**2));
      m.panel(x+6.934,G+.637+len*.5,bz,.111,len,.314,i%2?0x80664a:night,ipe);
      f.panel(x+6.861,G+.631+len*.5,bz,.038,len,.031,i%4?honey:foam,i%4?lum:moon)
   }
   // Doubly curved shell with narrow gold reveals, a timber underside
   // and bearing ribs supported at the two ends.
   const roof=Skins10.create(0,0,0,.353);
   const leaf=(u,w)=>[x-6.562+15.21*u+1.919*w*w,G+7.32+4.765*(1-w*w)+1.812*(1-u)+.771*sin(PI*u),z+w*(11.873-1.419*u)];
   for(let i=0;i<12;i++)for(let j=0;j<30;j++){
      const u=i/12,v=(i+1)/12,a=j/15-1,b=(j+1)/15-1;
      const A=leaf(u,a),B=leaf(u,b),C=leaf(v,b),D=leaf(v,a);
      quad(m,A,B,C,D,j%5===1?0xe3d7bf:snow,pearl);roof(A,B,C,D);
      quad(m,add(A,-.352),add(B,-.352),add(C,-.352),add(D,-.352),j%3===2?0xa07751:wood,ipe);
      if(!i||i===11){
         const p=!i?A:D,q=!i?B:C;
         quad(m,p,q,add(q,-.366),add(p,-.366),gold,metal);
         quad(f,add(p,-.447),add(q,-.447),add(q,-.379),add(p,-.379),ivory,lum)
      }
      if(j%3===0)f.pole(add(A,-.378),add(D,-.378),.065,bronze,metal,6);
      if(j===0||j===29){
         const p=!j?A:B,q=!j?D:C,side=!j?-1:1;
         m.pole(add(p,-.206),add(q,-.206),.242,ivory,pearl,7);
         if(i===1||i===10){
           const foot=[p[0]+.13,G+.021,p[2]-.567*side];
           m.pole(foot,add(p,-.171),.274,snow,pearl,8);
           link(foot,p,.558,G-.027,p[1],'post')
         }
      }
   }
   roofs.push(xyz(leaf(.5,0)));
   const gallery=visibility(group('潮生 · 开合花幕',g,x+.937,G+5.783,z),x,G+6,z,247);
   const bloom=group('珠贝',gallery);
   const lamps=phong('潮生 · 贝壳冷光',0xe5fffa,55,0x77919a,{emissive:0x4fd3ec,emissiveIntensity:.6});
   const goldShell=phong('潮生 · 云母',0xffffff,84,0x9d7a43,{vertexColors:true,emissive:0xa28352,emissiveIntensity:.158});
   const template=group('叶片'),petal=model(template,false);
   template.removeFromParent();
   const blade=(t,u)=>[.273*cos(PI*u/2)*sin(PI*t)+u*.139,t*4.778+.188,(.079+.672*pow(max(.0,sin(PI*t)),.743))*u];
   for(let j=0;j<14;j++){
      const u=j/14,v=(j+1)/14;
      for(let k of [-1,0,1,2]){
         const a=k*.5-.5,b=k*.5;
         quad(petal,blade(u,a),blade(u,b),blade(v,b),blade(v,a),k===0?gold:ivory,goldShell)
      }
      petal.pole(blade(u,-1),blade(v,-1),.028,ivory,lamps,5);
      petal.pole(blade(u,1),blade(v,1),.031,gold,metal,5)
   }
   petal.end();const blades=[],matrix=new T.Matrix4();
   // Three instrument batches for all sixteen moving petals. Keep the
   // hinged nodes for animation, but share both the mesh and the draw.
   const batches=template.children.map(o=>{
      const b=new T.InstancedMesh(o.geometry,o.material,16);
      b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.name='花幕 · '+o.material.name;
      b.boundingSphere=new T.Sphere(new V(),7.21);bloom.add(b);return b
   });
   for(let i=0;i<16;i++){
      const node=new T.Group(),o=new T.Object3D();
      node.rotation.x=i*TAU/16;node.updateMatrix();
      o.position.x=i%2?.373:0;node.add(o);blades.push(o)
   }
   function applyHinges(){
      for(let i=0;i<16;i++){
        const p=blades[i];p.updateMatrix();matrix.multiplyMatrices(p.parent.matrix,p.matrix);
        for(let b of batches)b.setMatrixAt(i,matrix)
      }
      for(let b of batches)b.instanceMatrix.needsUpdate=true
   }
   applyHinges();
   const core=model(bloom,false);
   core.pole([5.831,0,0],[-.421,0,0],.344,gold,metal,14);
   core.bulb(-.48,0,0,.483,1.063,1.063,ivory,pearl);
   core.bulb(-.811,0,0,.246,.72,.72,honey,lamps);
   for(let r of [1.013,4.815,5.067]){
      core.hoop(r<2?-.616:3.64,0,0,r,.047,gold,r<2?metal:lamps,'x',64)
   }
   core.end();m.end();f.end();
   const entry=pt(x-end-.57,top-.039,z),state0={mode:0,show:false,t:0,palette:0};
   const modes=['迎风','双螺旋','逐浪','合瓣'],colours=[0x61d9e2,0xffb563,0xe093f6,0x68ffd0];
   const cameras=[[x-18.741,top+1.357,z],[x-15.12,G+2.416,z+8.812],[x-15.12,G+2.416,z-8.812]];
   const title='潮生剧场 · 珠贝花幕';
   function perform(){
      let shot=0;
      const s={kind:'rest9',title,buttons:[
        ['Space','编排动作',()=>state0.mode=(state0.mode+1)%modes.length],
        ['KeyF','切换灯色',()=>state0.palette=(state0.palette+1)%4],
        ['KeyC','切换坐席',()=>{shot=(shot+1)%3;s.pan=s.tilt=0}],
        ['KeyQ','留影',()=>Trips.snapshot(title)],['KeyE','离席',()=>Trips.leave(true),'main']
      ]};
      s.tick=()=>Trips.status(title,modes[state0.mode]+' · 空格变换花形 · F 换色 · C 选座');
      s.lens=()=>{
         const eye=cameras[shot],a=bearing(x-eye[0],z-eye[2]);
         Trips.camera(...eye,a+s.pan,.183+s.tilt,58)
      };
      s.enter=()=>state0.show=true;s.free=()=>state0.show=false;Trips.begin(s)
   }
   act(entry,2.711,title+' · 编排与观演',perform,.84);
   mark('pearlStage10',title,entry,PI/2,.192,'在临江阶梯看台上调度十六片活动珠贝，设计花形和灯色。',perform);
   function animate(t,dt){
      if(!state0.show&&!gallery.visible)return;
      const m=state0.mode,k=state0.t+=dt*(state0.show?1.53:.595);
      lamps.emissive.setHex(colours[state0.palette]);lamps.emissiveIntensity=.45+.17*sin(k*1.448)+nightMix.value*1.07;
      goldShell.emissiveIntensity=.134+nightMix.value*.681;
      bloom.rotation.x=.072*k+.183*sin(.334*k);
      for(let j=0;j<16;j++){
         const a=j*TAU/16;
         const phase=m===0?.968*k+2*a:m===1?1.516*k+5*a:m===2?1.864*k+3.17*sin(a):k;
         const bend=(m===3?.493:.291)+.259*sin(phase)+.071*cos(2*k+a);
         blades[j].rotation.z=L(blades[j].rotation.z,bend,1-Math.exp(-dt*5.1))
      }
      applyHinges()
   }
   return {x,z,g,tiers,entry,ramp,perform,animate,blades,state:state0,cameras,seatLights}
 })();


 // A physical kite flown from the small island. The wing banks into
 // the wind. The guide hoops live in world space over the open channel.
 const wind=(()=>{
   const x=4018,z=-973.724,entry=pt(x,K,z);
   const title='风筝岛 · 驭风穿环',g=visibility(group('风筝岛 · 风廊',root),x,14,z,1780);
   const m=model(g,false),f=model(visibility(group('风筝卷盘与撑杆',g),x,4,z,129),false);
   const platform=K-.031;
   m.panel(x,platform-.248,z-5.224,19.328,.496,6.662,0xd6c59f,stone);
   wall(x,z-5.224,19.33,6.662,platform-.528,platform,'slab');
   for(let i=-18;i<=18;i++)f.panel(x+i*.487,platform+.019,z-5.255,.041,.018,6.213,gold,metal);
   for(let k of both){
      const dx=x+7.574*k;
      m.pole([dx,platform-.77,z-5.44],[dx,platform+7.77,z-5.44],.129,snow,metal,8);
      wall(dx,z-5.44,.268,.268,platform-.621,platform+7.856,'mast');
      const sign=(h,l)=>[dx+k*l,platform+h,z-5.441-l*.283];
      for(let j=0;j<18;j++){
         const t=j/18,u=(j+1)/18;
         const flag=(v,w)=>sign(7.363-5.568*v,1.913*w*(.899+.088*sin(PI*3*v))+.076);
         quad(m,flag(t,0),flag(t,1),flag(u,1),flag(u,0),j%5===2?ivory:j%2?k>0?petrol:0xe58242:k>0?0x4f9494:0xe29f57,shell)
      }
      const q=sign(7.691,0);m.bulb(...q,.136,.201,.136,ivory,lum);
      light(...q,.83,.347)
   }
   const base=[x-3.321,platform,z-5.773];
   m.panel(base[0],platform+.372,base[2],2.041,.759,1.116,night,metal);
   wall(base[0],base[2],2.084,1.171,platform-.167,platform+1.938,'reel');
   const handle=add(base,1.296);
   for(let k of both){
      const u=handle[0]+k*.61;
      f.pole([u,platform+.524,handle[2]],[u,platform+1.317,handle[2]],.083,bronze,metal,7);
      f.pole([u,handle[1],handle[2]],[u+k*.114,handle[1],handle[2]],.524,wood,ipe,19)
   }
   m.pole([handle[0]-.611,handle[1],handle[2]],[handle[0]+.611,handle[1],handle[2]],.314,gold,metal,18);
   for(let i=-12;i<=12;i++){
      const a=handle[0]+i*.044;
      f.pole([a-.017,handle[1],handle[2]],[a+.018,handle[1],handle[2]],.343,snow,plain,16)
   }
   R8.plaque(g,base[0],platform+.431,base[2]+.577,'风筝岛','WIND    /    ISLAND',1.844,0,{bg:'#274358',rim:'#ecc57a'});
   m.end();f.end();
   const flight=group('风筝 · 青鳐',root),bird=group('玻璃纤维与绢翼',flight);
   const canvas=model(bird,false);
   const wing=(t,u,k)=>[
     k*(.06+t*3.184)*(.892+.109*sin(u*PI)),
     2.065*sin((1-t)*1.46)-1.421*t-u*3.427*max(.017,1-t**1.716),
     .736*cos(t*1.416)+.428*sin(PI*u)*sin(PI*t)
   ];
   // Three shaped gores on each side. Spar and trailing seams remain
   // legible from below as well as from the aquarium-facing camera.
   for(let k of both){
      for(let i=0;i<18;i++)for(let j=0;j<9;j++){
         const a=i/18,b=(i+1)/18,u=j/9,v=(j+1)/9;
         const tone=j===0||i===0?0xffdf8b:j===8?ivory:i===j||i===j+1?0xff9959:i%6===2?0x6de2d6:0x177e92;
         quad(canvas,wing(a,u,k),wing(b,u,k),wing(b,v,k),wing(a,v,k),tone,lit);
         if(j===0||j===8)canvas.pole(wing(a,u,k),wing(b,u,k),.022,bronze,metal,5);
         if(i%5===0)canvas.pole(wing(a,u,k),wing(a,v,k),.014,ivory,lit,5)
      }
      canvas.pole([0,1.992,.747],wing(.671,.332,k),.034,snow,lit,6)
   }
   canvas.pole([0,2.063,.741],[0,-1.643,.722],.079,gold,lit,7);
   canvas.end();
   const ribbons=[];
   for(let k of [-1,0,1]){
      const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(27*6),3),faces=[];
      geo.setAttribute('position',attr);
      for(let i=1;i<=26;i++){const n=i*2;faces.push(n-2,n-1,n,n-1,n+1,n)}
      geo.setIndex(faces);
      const o=R8.draw(bird,geo,new T.MeshBasicMaterial({color:[0xfcbe55,0xecf8da,0x65d2d8][k+1],side:T.DoubleSide}),'丝带',false);
      o.frustumCulled=false;ribbons.push([k,attr])
   }
   const thread=new T.BufferAttribute(new Float32Array(51),3);
   const wireGeo=new T.BufferGeometry();wireGeo.setAttribute('position',thread);
   const filament=new T.Line(wireGeo,new T.LineBasicMaterial({color:0xe5ddaf,transparent:true,opacity:.663}));
   filament.frustumCulled=false;flight.add(filament);
   const halo=group('上升气流',flight),ring=model(halo,false);
   for(let j=0;j<12;j++){
      const knot=(t,r)=>[r*cos(t*TAU/12),r*sin(t*TAU/12),0];
      for(let i=0;i<6;i++){
         const a=j+i*.14,b=a+.14;
         ring.pole(knot(a,4.767),knot(b,4.767),.091,j%3?honey:amber,lit,6);
         ring.pole(knot(a,4.381),knot(b,4.414),.032,ivory,lit,5)
      }
      ring.bulb(...knot(j,4.768),.12,.117,.118,ivory,lum)
   }
   ring.end();flight.visible=false;
   const gates=[[-11,34],[7,42],[14,27],[-2,21],[-13,43],[0,34]];
   function begin(){
      const s={kind:'rest9',title,pad:true,score:0,precise:false,x:1,y:30,vx:0,vy:0,rise:0,sweep:0,aim:null};
      function reset(){s.score=0;s.done=false;s.precise=false;s.rise=0;halo.visible=true}
      s.enter=()=>{reset();flight.visible=true};s.free=()=>flight.visible=false;
      s.buttons=[
        ['Space',()=>s.done?'再来一次':s.precise?'恢复风速':'稳住风筝',()=>{if(s.done)reset();else s.precise=!s.precise}],
        ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','收线',()=>Trips.leave(true),'main']
      ];
      s.tick=(dt,a={})=>{
        const t=s.t,h=a.h||0,v=a.v||0,rate=s.precise?5.124:11.838;
        const gust=(sin(t*2.014)*.942+sin(.731*t+2.7)*1.261)*(s.precise?.13:.721);
        const u=1-Math.exp(-dt*7.968);
        s.vx+=(clamp(h,-1,1)*rate+gust-s.vx)*u;
        s.vy+=(clamp(v,-1,1)*rate+.327*cos(1.72*t)-s.vy)*u;
        s.x=clamp(s.x+s.vx*dt,-19.1,19.1);s.y=clamp(s.y+s.vy*dt,16,49);
        bird.position.set(x+s.x,s.y,z-68+.613*sin(t*2.14));
        bird.rotation.set(.387+.081*cos(s.t*1.978)+s.vy*.011,-.155*sin(t*.934)-s.vx*.016,-.034*s.vx+.129*sin(t*1.92),'YXZ');
        const target=gates[s.score%gates.length];s.aim={x:target[0],y:target[1]};
        if(!s.done){
           halo.position.set(x+target[0],target[1],z-69.283);
           halo.rotation.z=t*.216;
           s.rise=clamp(s.rise+dt*(hypot(target[0]-s.x,target[1]-s.y)<3.42?1.8:-1.24),0,1);
           halo.scale.setScalar(1-.131*s.rise+.026*cos(t*3.51));
           if(s.rise>=.9999){
              s.score++;s.rise=0;
              if(s.score>=gates.length){halo.visible=false;s.done=true}
           }
        }
        for(let [k,attr] of ribbons){
           const A=k===0?[0,-1.371,.72]:wing(.542,1,k);
           for(let i=0;i<=26;i++){
             const q=i/26,tail=t*5.81-q*8.071+k;
             const drift=(.755*sin(tail)+.183*cos(2.163*tail)-.097*s.vx+.42*k)*q;
             const width=.092*(1-.637*q);
             for(let j=0;j<2;j++)attr.setXYZ(i*2+j,A[0]+drift+width*(j-.5),A[1]-q*(k?4.71:6.13),A[2]+q*(1.261+.933*cos(tail)))
           }
           attr.needsUpdate=true
        }
        for(let i=0;i<=16;i++){
           const q=i/16;
           thread.setXYZ(i,L(handle[0],bird.position.x,q),L(handle[1],bird.position.y,q)-sin(q*PI)*1.161,L(handle[2],bird.position.z,q))
        }
        thread.needsUpdate=true;
        Trips.status(s.done?'六环穿越 · 风筝岛':title+'   '+s.score+' / '+gates.length,
           s.done?'自由放飞 · F 拍照 · 空格再来一次':'摇杆或 WASD 调整位置，停在金环中 · 空格稳住',min(1,(s.score+s.rise)/gates.length))
      };
      s.lens=()=>Trips.camera(x,K+1.717,z,0,.405,min(89,innerWidth<innerHeight?77:59));
      Trips.begin(s);s.tick(0)
   }
   mark('pearlKite10',title,entry,0,.264,'控制绢翼鳐鱼，飞越江面上六个金色风环。',begin);
   act(entry,2.636,title+' · 放飞',begin,.836);
   return {x,z,gates,entry,begin,flight,bird}
 })();


 // A ring of water jets. Each stream follows the ballistic arc between
 // two nozzles. The underside remains a normal walkable terrace when
 // the player arrives above it by jetpack.
 const spring=(()=>{
   const x=4306,z=-1032.67,y=G-.026;
   const title='漪光水庭 · 调度喷泉',entry=pt(x,y,z+9.47);
   const g=visibility(group('漪光水庭',root),x,y,z,1280);
   const m=model(g,false),f=model(visibility(group('喷嘴与水痕',g),x,y,z,127),false);
   const pool=phong('水庭 · 瓷底',0x38878a,115,0x769bac,{emissive:0x103b41});
   const ring=(r,j,h)=>[x+r*cos(TAU*j/64),y+h,z+r*sin(TAU*j/64)];
   const floor=Skins10.create(0,0,0,.337);
   const bowl=Skins10.create(0,0,0,.685);
   for(let j=0;j<64;j++){
     const a=ring(10.19,j,0),b=ring(10.19,j+1,0);
     quad(m,a,b,[x,y,z],[x,y,z],ivory,stone);floor(a,b,[x,y,z]);
     quad(m,a,b,add(b,-.569),add(a,-.569),wood,stone);
     const inner=ring(5.823,j,.315),next=ring(5.823,j+1,.315),post=ring(6.184,j,.444),q=ring(6.184,j+1,.444);
     quad(m,inner,next,[x,y+.315,z],[x,y+.315,z],opal,pool);bowl(inner,next,[x,y+.315,z]);
     quad(m,post,q,ring(5.79,j+1,.444),ring(5.79,j,.444),ivory,stone);
     quad(m,post,q,add(q,-.474),add(post,-.474),bronze,metal);
     quad(m,inner,next,add(next,.144),add(inner,.144),silver,metal);
     link(post,q,.593,y-.114,y+.464,'poolRim');
     if(j%4===0){
        const n=ring(4.812,j,.357);
        m.disc(...n,.229,.137,bronze,metal,8);m.disc(...add(n,.092),.146,.095,foam,moon,8);
        light(...add(n,.036),.427,.366,.91)
     }
     if(j%2===0)f.pole(ring(9.147,j,.021),ring(9.149,j+1,.021),.026,gold,metal,5);
     f.pole(ring(6.206,j,.247),ring(6.206,j+1,.247),.029,foam,moon,6)
   }
   m.end();f.end();
   const geometry=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(16*33*2*3),3),ix=[];
   const spray=R8.draw(g,geometry,new T.MeshBasicMaterial({color:0xa9e3ea,side:T.DoubleSide,transparent:true,opacity:.762,depthWrite:false}),'喷泉 · 水弧',false);
   for(let j=0;j<16;j++)for(let i=1;i<=32;i++){const k=(33*j+i)*2;ix.push(k-2,k,k+1,k-2,k+1,k-1)}
   attr.setUsage(T.DynamicDrawUsage);geometry.setAttribute('position',attr);geometry.setIndex(ix);
   geometry.boundingSphere=new T.Sphere(new V(x,y+2,z),9);
   const dots=new T.BufferAttribute(new Float32Array(224*3),3);
   const spark=new T.BufferGeometry();spark.setAttribute('position',dots);
   const particles=new T.Points(spark,new T.PointsMaterial({size:.079,color:0xf1ffff,transparent:true,opacity:.797,depthWrite:false}));
   particles.frustumCulled=false;g.add(particles);
   const engine={t:0,power:1,phase:0,aim:1,manual:false};
   const modes=['螺旋时刻','花冠开合','星环交织'];
   function update(t,dt,eye){
      const show=engine.manual||abs(eye.y-y)<118&&hypot(eye.x-x,eye.z-z)<147;
      particles.visible=spray.visible=show;
      if(!show)return;
      t=engine.t+=dt;const mode=engine.phase;
      engine.power=L(engine.power,engine.aim,1-Math.exp(-dt*3.291));
      for(let j=0;j<16;j++){
         const a=TAU*j/16,l=sin(a),k=cos(a),n=j%2?1:-1;
         const H=(mode===0?2.32+1.461*cos(t*1.87+j*.916):mode===1?1.971+1.422*sin(t*2.34+n*.117):2.188+1.246*n*sin(t*1.417))*engine.power;
         for(let i=0;i<=32;i++){
           const u=i/32,r=4.812-u*(mode===2?6.53:4.334),drift=u*(mode===0?1.417:.412)*n;
           const v=(33*j+i)*2,h=y+.494+4*H*(1-u)*u-.163*u;
           const w=.039+.025*cos(t*13-u*41+j);
           attr.setXYZ(v,x+r*k-(drift+w)*l,h,z+r*l+(drift+w)*k);
           attr.setXYZ(v+1,x+r*k-(drift-w)*l,h+w*.332,z+r*l+(drift-w)*k)
         }
         for(let i=0;i<14;i++){
           const s=(t*.631+hash(i,j))%1,u=.62+s*.39,r=4.812-u*(mode===2?6.53:4.334)+.337*cos(i*17+1.44*t);
           const h=y+.431+4*H*u*(1-u)+.296*sin(i*4+t);
           const v=u*(mode===0?1.417:.412)*n+.195*cos(t+i);
           dots.setXYZ(j*14+i,x+r*k-v*l,h,z+r*l+v*k)
         }
      }
      attr.needsUpdate=dots.needsUpdate=true
   }
   function open(){
      let view=0;
      const s={kind:'rest9',title,buttons:[
        ['Space','切换水形',()=>engine.phase=(engine.phase+1)%3],
        ['KeyF','调节水压',()=>engine.aim=engine.aim===1?1.588:engine.aim>1?.563:1],
        ['KeyC','换景',()=>{view=(view+1)%3;s.pan=s.tilt=0}],['KeyQ','拍照',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave(true),'main']
      ]};
      s.enter=()=>engine.manual=true;s.free=()=>engine.manual=false;
      s.tick=()=>Trips.status(title,modes[engine.phase]+' · 水压 '+Math.round(engine.aim*100)+'% · 空格换形');
      s.lens=()=>{
         const p=ring(8.61,[16,3,39][view],1.584);
         Trips.camera(...p,bearing(x-p[0],z-p[2])+s.pan,.073+s.tilt,72)
      };
      Trips.begin(s)
   }
   act(entry,2.57,title,open,.772);
   mark('pearlSpring10',title,entry,0,.083,'在林间水庭调节十六道弧形水柱，换角度给喷泉拍照。',open);
   return {x,y,z,g,entry,engine,open,update}
 })();

 function closed(x,z,r=0){
    return abs(x-X)<54+r&&abs(z-Z)<44+r||
       abs(x-stage.x)<24+r&&abs(z-stage.z)<22+r||
       hypot(x-spring.x,z-spring.z)<11.42+r||
       abs(x-4560)<6.5+r&&z< -1080||
       abs(x-wind.x)<18+r&&z<wind.z+4.8+r||
       hypot(x-4259,z+1002)<11+r||
       hypot(x-4074,z+975)<10+r||
       obstacles.some(p=>(x-p.x)**2+(z-p.z)**2<(r+p.r)**2)
 }
 // Brass lanterns, pocket seating and planted recesses all share the
 // same setbacks. Nothing is placed by guessing from a global land mask.
 function promenade(){
   const g=visibility(group('江岸 · 林下花园',root),4331,6,Z,1294),m=model(g,false);
   const nearGroup=visibility(group('铺地灯与扶手',g),4331,6,Z,421),f=model(nearGroup,false);
   let seats=0;
   for(let route of [garden,lines.westAxis,lines.northGarden,lines.southGarden,lines.windRing]){
      const rows=route.points;
      let prev=rows[0];
      for(let i=2;i<rows.length-1;i++){
         const p=rows[i];if(dist(p,prev)<(route===garden?21.446:14.81))continue;
         let placed=false;
         for(let k of i%2?both:[1,-1]){
            const index=(i+route.id.length)%7;
            const u=route.width*.5+1.316;
            let x=p.x+p.nx*k*u,z=p.z+p.nz*k*u;
            if(closed(x,z,1.14)||near(x,z,.91))continue;
            const y=top(x,z);if(y<1.995||p.y-y>.411)continue;
            if(index%3===0&&seats<15){
               const yaw=Math.atan2(p.tx,p.tz);
               if(closed(x,z,2.37))continue;
               m.panel(x,p.y-.227,z,3.395,.429,5.414,sand,stone,0,[0,yaw,0]);
               wall(x,z,3.396,5.415,p.y-.443,p.y-.011,'slab',yaw);
               const kview=-k;
               const target=[x+16*p.nx*kview,p.y+2,z+16*p.nz*kview,'花园'];
               const views=[target,[X,18.74,Z,'海洋馆'],[4010,42,-1160,'两洲江景']];
               seat(m,f,{x,y:p.y-.011,z,nx:p.nx*kview,nz:p.nz*kview},'park',views,3.219);
               obstacles.push({x,z,r:2.76});seats++
            }else{
               const h=2.562+.119*index;
               m.disc(x,y+h*.5,z,.069,h+.117,night,metal,7);
               m.disc(x,y+.161,z,.169,.412,bronze,metal,8);
               m.disc(x,y+h,z,.27,.536,ivory,lum,8);
               m.disc(x,y+h+.27,z,.347,.069,gold,metal,8);
               f.disc(x,y+h-.196,z,.283,.039,bronze,metal,8);
               for(let j=0;j<4;j++){
                  const a=PI*.5*j;
                  f.disc(x+.247*cos(a),y+h,z+.247*sin(a),.016,.577,gold,metal,5)
               }
               light(x,y+h,z,.88,.691,1.588);
               wall(x,z,.345,.345,y-.096,y+h+.353,'lamp');
               obstacles.push({x,z,r:.816})
            }
            placed=true;break
         }
         if(placed)prev=p
      }
   }
   m.end();f.end()
 }
 promenade();
 function plant(){
   const all=landscapeGroup('江心岛 · 林荫与花田',2090);
   // Understory geometry is shared. The same clump is rotated and scaled
   // differently along each bank instead of duplicating its vertex arrays.
   const template=new T.Group(),kit=model(template,false);
   for(let j=0;j<15;j++){
      const a=j*2.399,r=.067+.482*sqrt(j/15),x=r*cos(a),z=r*sin(a);
      const h=.203+hash(418,j)*.349;
      kit.pole([x*.58,-.087,z*.58],[x,h,z],.009,0x60743d,plain,4);
      for(let i=0;i<5;i++){
        const angle=i*TAU/5+.72*a,t=i=>[x+.093*cos(angle+i),h+.029,z+.093*sin(angle+i)];
        quad(kit,[x,h-.033,z],t(-.44),[x+.119*cos(angle),h+.067,z+.119*sin(angle)],t(.44),j%3?0xfbe7bc:0xe69b86,plain)
      }
   }
   kit.end();
   const tint=[0xb7c997,0x86b67e,0x93b287,0x9abb74];
   let flowers=0;
   for(let i=0;i<1683;i++){
      const small=i%7===0,x=(small?3970:4219)+hash(i+749,219)*(small?139:436);
      const z=(small?-1007:-1123)+hash(409,7*i+485)*(small?66:166);
      const h=top(x,z),a=TAU*hash(i,147);
      if(h<1.677||closed(x,z,.95)||near(x,z,1.02))continue;
      const slope=hypot(top(x+.627,z)-top(x-.627,z),top(x,z+.627)-top(x,z-.627));
      if(slope>.408)continue;
      const tall=(small?4.96:6.326)+(small?3.25:6.431)*hash(57,i+53);
      if(trees.length<162&&!near(x,z,tall*.411+.665)&&!closed(x,z,tall*.403)&&
         trees.every(p=>(p.x-x)**2+(p.z-z)**2>(.406*(p.h+tall)+1.61)**2)){
          const species=(i+(small?1:3))%4;
          const rgb=color(tint[species],.792+hash(17,i)*.343),woodTone=color(0xc4b69e,.764+hash(i,37)*.296);
          Canopy10.plant(all.add,Canopy10.frame,x,h-.031,z,tall,tall*.354,.94,a,rgb,woodTone,species,38,141,2090);
          const r=tall*.048;
          wall(x,z,r,r,h-.12,h+tall*.69,'trunk');
          canopyAt(x,z,tall*.418,h+.837,h+tall*1.19);
          trees.push({x,y:h,z,h:tall,species})
      }else if(flowers<268){
          const r=.638+hash(i,57)*.994;
          if(near(x,z,r+.326)||closed(x,z,r))continue;
          const m=Canopy10.frame(x,h-.034,z,r*.934,r*.754,r,a);
          Canopy10.clump(all.add,m,0x97b56b,i%3,137,21,false);
          if(i%3!==1)for(let o of template.children)all.add(o.geometry,o.material,Canopy10.frame(x,h-.043,z,r,r*1.33,r,-a),0xfff5ed,0,71,false);
          flowers++
      }
   }
   all.finish();return flowers
 }
 const flowerCount=plant();
 // Only foliage, local water and the mechanical installation animate.
 // Never replace the island clock, global lighting or scene render loop.
 game.tick((t,dt)=>{
   const eye=cam.position;
   if(eye.x<3700||eye.x>4940||eye.z< -1650||eye.z> -507||eye.y>398){
      if(!stage.state.show&&!spring.engine.manual)return
   }
   const n=nightMix.value;
   lum.emissiveIntensity=.287+n*1.384;moon.emissiveIntensity=.338+n*1.297;
   shell.emissiveIntensity=.17+n*.84;
   stage.animate(t,dt);spring.update(t,dt,eye)
 });
 const reverse=id=>lines[id].points.slice().reverse();
 const fore=lines.eastReturn.points.at(-1);
 const pathJunction=garden.points.indexOf(garden.points.reduce((a,b)=>dist(a,fore)<dist(b,fore)?a:b));
 const routes={
   gallery:[anchors.eastDoor,...lines.eastAxis.points,...lines.eastReturn.points,
      ...garden.points.slice(turnIndex,pathJunction+1).reverse(),...lines.tideGallery.points.slice(1)],
   north:[...north.points,...lines.northAxis.points,anchors.northDoor],
   south:[...south.points,...lines.southAxis.points,anchors.southDoor],
   pier:[anchors.eastDoor,...lines.eastAxis.points,...reverse('pierWalk'),...reverse('islePort')],
   west:[anchors.westDoor,...lines.westAxis.points,...west.points.slice().reverse(),...lines.windPath.points.filter(p=>p.x>4018),wind.entry],
   stage:[anchors.eastDoor,...lines.eastAxis.points,...stage.ramp.points.slice(0,-1),stage.entry],
   spring:[anchors.westDoor,...lines.westAxis.points.filter(p=>p.x>4301),...lines.springWalk.points,spring.entry]
 };
 frame.copy(save);
 return {root,anchors,bridges,walks,lines,routes,treeCount:trees.length,flowerCount,trees,piers,channels,visits,places,
   benches,roofs,lights,reserved,tyre,stage,wind,spring,gallery}
})();
partial9.pearlParks=PearlParks10;
