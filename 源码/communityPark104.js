// 可编辑园林工坊。坐标为庭院局部米，+v 朝街。两级网格共享同一平面。
const CommunityPark104=(()=>{
 'use strict';
 const {sin,cos,sqrt,PI,max,min,abs,floor,ceil,hypot,atan2}=Math,tau=PI*2;
 const steel=0x254347,brass=0xc99049,cedar=0xc48a53,oak=0x915632,pine=0xe1b580,ivory=0xfaf1d8,slate=0x536260;
 const v=(...p)=>new T.Vector3(...p),colors=new Map();
 function tone(c,t=1){
   if(!colors.has(c))colors.set(c,new T.Color(c));
   return colors.get(c).clone().multiplyScalar(t)
 }
 const pigment=(c,t)=>tone(c,t).getHex();
 function random(k){return ()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296)}
 function batch(){
    const xyz=[],col=[],uv=[],lit=[],ix=[];
    function vertex(p,c,u,w,e){
       const a=tone(c);xyz.push(...p);col.push(a.r,a.g,a.b);uv.push(u,w);lit.push(e);return lit.length-1
    }
    function face(a,b,c,d,color,e=0){
       const i=vertex(a,color,0,0,e);vertex(b,color,1,0,e);vertex(c,color,1,1,e);
       ix.push(i,i+1,i+2);
       if(d){vertex(d,color,0,1,e);ix.push(i,i+2,i+3)}
    }
    // All four long faces and the two square-cut ends have their own normal.
    function beam(a,b,w,h,c,e=0){
       const f=v(...b).sub(v(...a)).normalize(),u=v().crossVectors(abs(f.y)>.985?v(0,0,1):v(0,1,0),f).normalize(),n=v().crossVectors(f,u);
       const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>v(...p).addScaledVector(u,w*s*.5).addScaledVector(n,h*t*.5).toArray());
       const A=ring(a),B=ring(b);
       for(let j=0;j<4;j++){const k=(j+1)%4;face(A[j],A[k],B[k],B[j],c,e)}
       face(A[3],A[2],A[1],A[0],pigment(c,.84),e);face(...B,pigment(c,.88),e)
    }
    const box=(x,y,z,w,h,d,c,e=0)=>beam([x-w*.5,y,z],[x+w*.5,y,z],d,h,c,e);
    function rod(a,b,r,c,N=7,t=r,e=0){
       const f=v(...b).sub(v(...a)).normalize(),u=v().crossVectors(abs(f.y)>.96?v(0,0,1):v(0,1,0),f).normalize(),n=v().crossVectors(f,u);
       const ring=(p,R)=>Array.from({length:N},(_,i)=>v(...p).addScaledVector(u,cos(i*tau/N)*R).addScaledVector(n,sin(i*tau/N)*R).toArray());
       const A=ring(a,r),B=ring(b,t);const start=lit.length;
       for(let i=0;i<=N;i++){const j=i%N;vertex(A[j],c,i/N,0,e);vertex(B[j],c,i/N,1,e)}
       for(let i=0;i<N;i++){const j=start+i*2;ix.push(j,j+2,j+3,j,j+3,j+1)}
       for(const [i,ring] of [A,B.slice().reverse()].entries()){
          const k=lit.length;
          for(let j=0;j<N;j++)vertex(ring[j],c,.5+.5*cos(tau*j/N),.5+.5*sin(tau*j/N),e);
          for(let j=1;j<N-1;j++)ix.push(k,k+j+1,k+j)
       }
    }
    function finish(name,material){
       const g=new T.BufferGeometry();
       for(const [id,list,n] of [['position',xyz,3],['uv',uv,2],['color',col,3],['courtLux',lit,1]])g.setAttribute(id,new T.Float32BufferAttribute(list,n));
       g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
       const mesh=new T.Mesh(g,material);mesh.name=name;mesh.frustumCulled=true;
       mesh.castShadow=mesh.receiveShadow=true;mesh.userData.keepFloats=true;return mesh
    }
    return {beam,rod,face,box,finish}
 }
 let shared;
 function surface(){
    if(shared)return shared;
    const m=shared=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:16,specular:0x202020});
    m.name='庭院 · 木、花叶与夜灯';m.customProgramCacheKey=()=>'garden104-kit-v2';
    m.onBeforeCompile=s=>{
       s.uniforms.courtNight=nightMix;
       s.vertexShader='attribute float courtLux; varying float lampK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlampK=courtLux;');
       s.fragmentShader='uniform float courtNight; varying float lampK;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight+=lampK*(.12+courtNight*1.74)*vec3(1.,.69,.31);\n#include <opaque_fragment>')
    };return m
 }
 // Same botanical assets as the island forest. Instances use world matrices
 // (not the mirrored local courtyard transform) for wind, dawn and root shaders.
 const pack=new WeakMap(),wells=new WeakMap(),heading=v(),cameraMatrix=new T.Matrix4(),frustum=new T.Frustum(),plantSphere=new T.Sphere();
 function planting(b,emit){
   const C=Canopy10;
   function place(x,y,z,w,h,d,a){
      const X=b.x+x*b.hand*b.c+b.s*z,Z=b.z-x*b.hand*b.s+b.c*z;
      return C.frame(X,b.y+y,Z,w,h,d,b.a+a*b.hand)
   }
   for(const [j,t] of b.trees.entries()){
      const seed=(b.index+1)*1367+j*523,rng=random(seed);
      // Narrower species beside tall walls. Crown and fork structure stay
      // constant from the first branch through the distant skyline.
      const larch=['quiet','woods','lodge','forest','north'].includes(b.town);
      const sp=larch?(j%4===1?1:2):j%3===1?3:(b.index%3);
      const X=b.x+t.u*b.hand*b.c+t.v*b.s,Z=b.z-t.u*b.hand*b.s+t.v*b.c;
      const tint=tone([0xc1d89d,0xbcdaa7,0xb8d29a,0xe2d9a6][sp],.966+rng()*.31);
      const h=t.h*.971,spread=sp===2?.35:.328;
      C.plant((g,m,matrix,c,near,far,shade)=>{
         if(m===C.bark){
            // Narrow collars keep the same 34 cm trunk reservation.
            if(!wells.has(g))wells.set(g,C.streetStem(g,.025));
            g=wells.get(g)
         }
         emit(g,m,matrix,c,near,far,shade,'tree',t)
      },C.frame,X,b.y+.127,Z,h,h*(spread+.057*rng()),.945+.112*rng(),tau*rng(),tint,tone(0xe0bf90),sp,25,171,809,true)
   }
   function clump(x,y,z,w,h,d,angle,tint,j,close,range,part){
      // Root of the striated stem sits beneath soil. No opaque backing.
      const geometry=C.crag[j%3];
      const mat=place(x,y,z,w,h,d,angle);
      emit(geometry.near,C.leaf,mat,tint,0,close,true,part);
      emit(geometry.mid,C.leaf,mat,tint,close,range,false,part);
      if(part==='hedge'||part==='box')emit(geometry.base,C.bark,mat,tone(0xcfb27d),0,close,false,part)
   }
   const rng=random(499*b.index+2149),colors=[0x7fb05b,0xb1c85f,0x709957,0x92b563,0xc4d790,0x91c277];
   for(const [i,[x,z]] of b.edges.entries()){
      const h=.322+.156*rng(),w=.461+.1*rng(),c=colors[(floor(i/8)+b.index)%colors.length];
      clump(x,h*.438,z,w,h,.441,tau*rng(),tone(c,1.09+.38*rng()),i,10.8,148,'hedge')
   }
   for(const t of b.trees)for(let i=0;i<6;i++){
      const a=tau*i/6;
      clump(t.u+.564*cos(a),.236,t.v+.564*sin(a),.243,.217,.267,a,tone(0x9ac46d),i,8.75,101,'ring')
   }
   for(const [j,f] of b.beds.entries())for(let i=0;i<8;i++){
      const x=f.pos[0]+(i-3.5)*(f.w-.7)/7;
      clump(x,.649,f.pos[1]+(i%2?.133:-.133),.326,.237,.339,tau*rng(),tone(j?0x91bf61:0xa6bd67),i,13,131,'box')
   }
   for(const [x,z] of [b.allot,b.rest].filter(Boolean)){
      for(const s of [-1,1])for(let i=0;i<14;i++){
         const u=s*(3.38+sin(i*1.75)*.628),v=-1.98+3.96*i/13;
         clump(x+u,roof(b.awning,u,v)+.183,z+v,.43,.3,.366,tau*rng(),tone(0x84ab5b,.95+.23*rng()),i,11.5,149,'vine')
      }
   }
 }
 function clearFoliage(b){
    const p=pack.get(b);if(!p)return;
    for(const a of p){a.mesh.removeFromParent();a.mesh.dispose()}
    pack.delete(b)
 }
 function foliage(b,root,camera,tier=2){
    const eye=camera.position;
    let groups=pack.get(b);
    if(!groups){
       const byGeometry=new Map();
       planting(b,(geo,material,matrix,color,lo,hi,shade,part)=>{
          const key=geo.uuid+'/'+material.uuid;
          let row=byGeometry.get(key);
          if(!row){row={geo,material,shade,items:[]};byGeometry.set(key,row)}
          const a=matrix.elements;
          row.items.push({matrix,color,lo,hi,x:a[12],y:a[13]+a[5]*.49,z:a[14],radius:part==='tree'?a[5]*1.18+1.1:2.36})
       });
       groups=[];
       for(const {geo,material,shade,items} of byGeometry.values()){
          const mesh=new T.InstancedMesh(geo,material,items.length);
          mesh.name=b.name+' · '+(geo.name||material.name);
          mesh.frustumCulled=false;mesh.castShadow=!!shade;mesh.receiveShadow=true;
          mesh.setColorAt(0,items[0].color);
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
          mesh.userData.keepFloats=true;
          mesh.count=0;mesh.visible=false;
          root.add(mesh);groups.push({mesh,items,ids:[]})
       }
       groups.eye=v(0,1e6,0);pack.set(b,groups)
    }
    const dir=groups.dir||(groups.dir=v());
    const check=camera.matrixWorldInverse&&camera.projectionMatrix;
    if(check)camera.getWorldDirection(heading);
    if(groups.tier===tier&&groups.eye.distanceToSquared(eye)<.16&&(!check||dir.dot(heading)>.9994&&groups.fov===camera.fov&&groups.aspect===camera.aspect))return;
    if(check){
       dir.copy(heading);groups.fov=camera.fov;groups.aspect=camera.aspect;
       frustum.setFromProjectionMatrix(cameraMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    groups.eye.copy(eye);groups.tier=tier;
    for(const {mesh,items,ids} of groups){
       let n=0,update=false;
       for(let j=0;j<items.length;j++){
          const p=items[j],d=(eye.x-p.x)**2+(eye.y-p.y)**2+(eye.z-p.z)**2;
          const level=t=>t>=800?t:t*(tier===0?.71:tier===1?.86:1);
          // Slightly stagger final visibility so distant plants never all
          // drop at the same instant. Keep near/mid transition pairs in sync.
          const end=level(p.hi)*(p.hi===809?.876+.123*(.5+.5*sin(p.x*.27+p.z*.56)):1);
          if(d>=end*end||d<level(p.lo)**2)continue;
          if(check){
             plantSphere.center.set(p.x,p.y,p.z);plantSphere.radius=p.radius;
             if(!frustum.intersectsSphere(plantSphere))continue
          }
          if(ids[n]!==j){
             mesh.setMatrixAt(n,p.matrix);mesh.setColorAt(n,p.color);ids[n]=j;update=true
          }
          n++
       }
       if(update){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
       mesh.count=n;mesh.visible=n>0
    }
 }
 function well(B,b,t,fine){
   const {rod}=B,{u:x,v:z}=t;
   rod([x,0,z],[x,.141,z],1.14,0xc6b79f,fine?32:12,1.126);
   rod([x,.141,z],[x,.153,z],1.012,brass,fine?32:12);
   rod([x,.153,z],[x,.158,z],.964,0x4c3523,fine?28:12)
 }
 function roof(k,u,v){return 3.02+(k===0?.51*cos(u*.34)-v*.08:k===1?.28*sin(u*.79)+.12*v: .64*cos(v*.751)+.037*u)}
 // Folded lamina, two rows of cupped petals, pollen and anthers. Different
 // floret sizes grow along a stem instead of sitting on a solid filler.
 function leaves(B,x,y,z,s,r,c){
    const p=(d,q,h)=>[x+s*(cos(r)*d-sin(r)*q),y+h*s,z+s*(sin(r)*d+cos(r)*q)];
    const a=p(0,0,0),u=p(.44,0,.28),t=p(1,0,.312),l=p(.426,-.214,.203),m=p(.505,.183,.181);
    B.face(a,l,t,u,c);B.face(a,u,t,m,pigment(c,.79))
 }
 function bloom(B,x,y,z,r,c,seed,fine){
   const rand=random(seed),n=5+seed%4,tilt=rand()*.79,rot=rand()*tau;
   const U=[cos(rot)*cos(tilt),-sin(tilt),sin(rot)*cos(tilt)],V=[-sin(rot),0,cos(rot)],N=[cos(rot)*sin(tilt),cos(tilt),sin(rot)*sin(tilt)];
   const p=(t,d,h)=>[x,y,z].map((q,i)=>q+r*(U[i]*d*cos(t)+V[i]*d*sin(t)+N[i]*h));
   for(let i=0;i<n;i++){
      const a=tau*i/n,l=.71+.31*rand(),t=PI/n*.93;
      const A=p(a,.088,.016),M=p(a,l*.64,.208),L=p(a-t,l*.627,.286),R=p(a+t,l*.627,.26);
      const g=pigment(c,.846+.29*rand());
      B.face(A,L,p(a-t*.29,l,.36),M,g);
      B.face(A,M,p(a+t*.27,l,.397),R,pigment(g,1.046));
      B.face(M,p(a-t*.29,l,.36),p(a,l*1.027,.41),p(a+t*.27,l,.397),pigment(g,1.071))
   }
   B.rod([x,y,z],p(0,0,.24),r*.29,0xc88a1a,7,r*.199);
   if(!fine)return;
   for(let i=0;i<5;i++){
      const a=i*tau/5,H=.32+.11*rand(),t=p(a,.146,H);
      B.rod(p(a,.085,.21),t,r*.018,0xf6bf35,3);
      B.rod(t,p(a,.149,H+.06),r*.046,0xffda4e,4)
   }
 }
 function bench(B,a,fine){
    const [x,z]=a.pos,L=a.len,d=a.face,{box,rod,beam}=B;
    for(const s of [-1,1]){
       const X=x+s*(L/2-.34);
       box(X,.042,z,.27,.084,.55,steel);
       beam([X,.064,z+.17*d],[X,.382,z-.105*d],.114,.124,steel);
       box(X,.367,z,.112,.076,.66,steel);
       beam([X,.31,z-.205*d],[X,.891,z-.387*d],.072,.088,steel);
       if(fine){
         rod([X,.436,z+.21*d],[X,.673,z+.18*d],.028,steel);
         beam([X,.667,z-.3*d],[X,.667,z+.224*d],.061,.067,cedar)
       }
    }
    const n=fine?6:1;
    for(let i=0;i<n;i++)box(x,.441,z+d*(i-(n-1)*.5)*.606/n,L,.071,.606/n-.009,i%2?0xb77640:cedar);
    for(let i=0;i<3;i++)box(x,.59+.129*i,z-(.263+.04*i)*d,L,.113,.052,cedar);
    if(fine){
       box(x,.356,z+.227*d,L-.34,.016,.03,ivory,1);
       for(const s of [-1,1])for(let i=0;i<3;i++){
          const v=z-(.263+i*.04)*d;
          rod([x+s*(L*.5-.34),.59+i*.129,v],[x+s*(L*.5-.34),.59+i*.129,v+.032*d],.014,brass,6)
       }
    }
 }
 function pergola(B,b,pos,fine){
   const [x,z]=pos,{box,rod,beam,face}=B,k=b.awning;
   const level=(u,v)=>roof(k,u,v);
   const pt=(u,v,n=0)=>[x+u,level(u,v)+n,z+v];
   for(const arm of [-1,1]){
      const X=x+arm*3.34;
      for(const s of [-1,1]){
         const V=z+1.59*s;
         box(X,.1,V,.358,.2,.357,slate);
         rod([X,.18,V],[X,2.19,V],.103,steel,8,.079);
         for(const hand of [-1,1]){
            const u=3.34*arm+hand*.97;
            rod([X,1.79,V],pt(u,s*1.59,-.067),.079,steel,7,.048)
         }
         rod([X,.26,V],[X,.34,V],.118,brass);
      }
      for(let j=0;j<16;j++){
        const u=-4.48+j*.56;
        beam(pt(u,arm*1.59,-.08),pt(u+.56,arm*1.59,-.08),.158,.174,steel);
        if(fine&&arm>0)beam(pt(u,1.59,-.177),pt(u+.56,1.59,-.177),.035,.021,ivory,1)
      }
   }
   if(fine)for(const i of [-1,1])for(let j=0;j<5;j++){
      const X=x-3.6+j*1.8,Y=level(X-x,i*1.59);
      rod([X,Y-.146,z+1.59*i],[X,Y-.37,z+1.59*i],.014,steel,5);
      rod([X,Y-.376,z+1.59*i],[X,Y-.547,z+1.59*i],.088,ivory,8,.117,1);
      rod([X,Y-.356,z+1.59*i],[X,Y-.383,z+1.59*i],.102,brass,8)
   }
   const N=fine?37:14;
   for(let j=0;j<N;j++){
      const u=-4.32+j*8.64/(N-1),M=k===2?8:1;
      for(let a=0;a<M;a++){
         const v=-2.19+a*4.38/M;
         beam(pt(u,v,.074),pt(u,v+4.38/M,.074),fine?.149:.39,.147,j%3?cedar:pine)
      }
   }
   if(fine){
     const rng=random(383+b.index);
     for(let j=0;j<30;j++){
        const s=j%2?-1:1,u=s*(2.49+rng()*1.72),v=rng()*3.75-1.92;
        const a=pt(u,v,.14);
        if(j%3===0){
          const h=.42+.46*rng();rod(a,[a[0],a[1]-h,a[2]],.013,0x4b7346,4);
          for(let k=1;k<9;k++){
            const x=a[0],y=a[1]-k*h/9,z=a[2];
            leaves(B,x,y,z,.133+rng()*.082,2.399*k+j,pigment(b.green,.82+rng()*.65));
            if(k===7)bloom(B,x,y,z,.09,b.bloom,b.index*443+j,true)
          }
        }
     }
   }
 }
 function plant(B,b,p,i,fine){
   const {box,rod,face}=B,[x,z]=p.pos,w=p.w,d=p.d;
   box(x,.257,z,w,.496,d,0x827364);
   for(const s of [-1,1]){
     box(x,.542,z+s*d*.5,w+.15,.082,.138,cedar);
     box(x+s*w*.5,.542,z,.138,.082,d,cedar);
     for(let j=0;j<4;j++)box(x,.088+j*.114,z+s*(d*.5+.015),w,.097,.064,j%2?oak:cedar);
     for(const h of [-1,1])box(x+s*(w*.5-.044),.26,z+h*d*.5,.083,.511,.133,steel)
   }
   box(x,.504,z,w-.064,.024,d-.063,0x5c412f);
   const rnd=random(b.index*39+211+i);
   for(let j=0;j<(fine?21:7);j++){
     const X=x+((j%7)/6-.5)*(w-.6),Z=z+(fine?((j/7|0)-1)*.391:0);
     const c=pigment(b.green,.89+rnd()*.54);
     const h=.892+.281*rnd(),seed=b.index*3197+47*j+i,angle=j*2.4;
     const endX=X+.093*sin(angle),endZ=Z+.112*cos(angle);
     rod([X,.504,Z],[endX,h,endZ],.009,0x47753a,fine?5:3,.005);
     if(fine)for(let l=1;l<6;l++){
        const t=l/7;
        leaves(B,X+(endX-X)*t,.504+t*(h-.504),Z+(endZ-Z)*t,.176+.081*rnd(),angle+l*2.4,pigment(c,.937+.72*rnd()))
     }
     bloom(B,endX,h,endZ,.111+.038*rnd(),i?b.bloom:0xfff3d8,seed,fine)
   }
 }
 // Sectional flume. Samples are also used for the playable upper face.
 function slide(b){
   return Array.from({length:25},(_,i)=>{
     const t=i/24;
     return [1+3.04*t,.069+1.371*(1-t*t*(3-2*t))+.012*sin(2*tau*t)]
   })
 }
 function playground(B,b,fine){
    const [x,z]=b.play.pos,{rod,beam,box,face}=B,k=b.toy,c=b.accent;
    const pts=slide(b),left=k===0?0xd88435:k===1?0x35829c:0x5b9266;
    const post=(u,y,v)=>[x+u,y,z+v];
    for(const s of [-1,1]){
       const V=z+.967*s;
       for(const d of [-1,1]){
          const X=x+.827*d;
          rod([X,0,V],[X,3.79,V],.084,cedar,8,.066);
          rod([X,.003,V],[X,.253,V],.105,steel);
          rod([X,1.156,V],[X,1.243,V],.109,brass);
          rod([X,3.548,V],[X,3.675,V],.097,c)
       }
       beam(post(-.93,1.162,s*.903),post(.93,1.162,s*.903),.135,.198,steel);
       rod(post(-.834,2.47,s*.92),post(.834,2.47,s*.92),.059,c);
       beam(post(.79,.255,s*.901),post(-.809,1.187,s*.901),.132,.151,cedar);
       for(let j=0;j<10;j++){
          const u=-.705+j*.156;
          box(x+u,1.893,V,.103,.913,.082,j%2?c:left);
          if(fine)rod(post(u,2.25,s*.975),post(u,2.25,s*1.017),.025,brass,6)
       }
       beam(post(-3.71,.083,.62*s),post(-.898,1.356,.62*s),.112,.161,steel);
       for(let j=0;j<=4;j++){
         const X=-3.56+.64*j,h=.16+j*.32;
         rod(post(X,h,s*.72),post(X,h+.818,s*.72),.034,c)
       }
       rod(post(-3.56,.978,s*.72),post(-1,2.258,s*.72),.046,c);
       for(let j=1;j<pts.length;j++){
         const [a,h]=pts[j-1],[u,y]=pts[j];
         const ring=(x,h)=>[post(x,h,.57*s),post(x,h+.24,.65*s),post(x,h+.25,.74*s),post(x,h-.126,.74*s),post(x,h-.126,0)];
         const A=ring(a,h),D=ring(u,y);
         for(let i=0;i<4;i++){
           const poly=[A[i],D[i],D[i+1],A[i+1]];
           if(s<0)poly.reverse();
           face(...poly,i===1?ivory:left)
         }
         if(s===1)face(post(a,h,-.57),post(a,h,.57),post(u,y,.57),post(u,y,-.57),0xdadfdc)
       }
       for(const j of [6,16]){
          const [u,h]=pts[j];
          rod(post(u,0,.54*s),post(u,h-.116,.54*s),.052,steel)
       }
    }
    for(const s of [-1,1]){
       beam(post(-.829,.153,s*.874),post(.826,1.186,s*.874),.091,.117,cedar);
       if(fine)for(const e of [-1,1])for(const h of [.26,1.18,2.44,3.642]){
          rod(post(e*.827,h,s*.967),post(e*.827,h,s*1.076),.033,brass,7)
       }
    }
    for(let i=0;i<8;i++){
       box(x-3.56+i*.32,.16*(i+1)-.053,z,.317,.106,1.55,i%2?cedar:pine);
       if(fine)box(x-3.699+i*.32,.16*(i+1)+.001,z,.027,.003,1.53,ivory)
    }
    box(x,1.347,z,2.024,.186,2.107,cedar);
    for(let i=0;i<=1;i++){
       const u=i?4.04:1,h=i?.069:1.44;
       box(x+u,h-.026,z,.025,.146,1.463,left)
    }
    // Three distinct canopies. Vaulted sail, overlapping leaf ribs, gabled lantern.
    const height=(t,v)=>3.88+(k===1?.54*cos(t*1.24)+v*.123:k===2?.626-.472*abs(t):.416*cos(t*1.88+v*.56)+.216);
    for(const d of [-1,1]){
       for(const s of [-1,1])rod(post(.827*d,3.612,.967*s),post(.827*d,height(.827*d,.967*s),.967*s),.06,steel);
       for(let j=0;j<16;j++){
          const u=-1.328+j*.166,l=u+.166;
          const A=post(u,height(u,1.343*d),1.343*d),D=post(l,height(l,1.343*d),1.343*d);
          const C=post(l,height(l,0),0),E=post(u,height(u,0),0);
          const poly=[A,D,C,E];if(d<0)poly.reverse();
          face(...poly,j%4===0?ivory:k===2?left:c);
          beam(A,D,.092,.132,cedar);
          if(fine||j%4===0)rod(A,E,.028,brass,5)
       }
    }
    const u=x+.628;rod([u,height(.628,0)-.039,z],[u,5.18,z],.027,steel);
    face([u,5.15,z],[u,4.704,z],[u+.86,5.016,z+.182],null,k===0?0xff9248:b.bloom);
    // Open spandrels carry one of three neighbourhood motifs. Vary
    // the number of ribs by district without changing the landing width.
    for(const side of [-1,1]){
      const y=1.93,V=z+side*1.031;
      rod([x,y,V],[x,y,V+.04*side],.382,ivory,24);
      rod([x,y,V+.04*side],[x,y,V+.058*side],.33,c,24);
      const petal=(a,r,h)=>[x+sin(a)*r,y+cos(a)*r,V+h*side];
      const n=k===0?5+b.index%5:k===1?3:7;
      for(let j=0;j<n;j++){
         const a=j*tau/n+.146*b.index;
         const s=petal(a,.053,.071),l=petal(a-.97*PI/n,.161,.091),t=petal(a+.17,.295,.104),r=petal(a+.67*PI/n,.202,.067);
         face(s,l,t,r,k===2?pine:ivory)
      }
      rod([x,y,V+.076*side],[x,y,V+.116*side],.066,brass,9)
    }
    // Circle of low stepping logs around the clear landing.
    for(const p of b.logs){
       const [X,Z,r,h]=p;
       rod([X,0,Z],[X,h-.029,Z],r,oak,10,r*.958);
       rod([X,h-.029,Z],[X,h,Z],r*.958,pine,10);
       if(fine)rod([X,h,Z],[X,h+.002,Z],r*.49,c,10);
    }
 }
 // Draw the paving once when a court is in use. Mipmapped sRGB base colour
 // and the night pools are isolated from ground physics and item placement.
 function ground(b,fine,uv){
   const S=fine?1024:128,w=b.w,d=b.d;
   const canvas=document.createElement('canvas');canvas.width=S;canvas.height=S;
   const g=canvas.getContext('2d'),rnd=random(97*b.index+797);
   const hex=n=>'#'+n.toString(16).padStart(6,'0');
   g.setTransform(S/w,0,0,S/d,S/2,S/2);
   g.fillStyle=hex(pigment(b.green,.96));g.fillRect(-w/2,-d/2,w,d);
   const ink=(x,z,a,h,c)=>{
     g.fillStyle=c;g.beginPath();g.ellipse(x,z,a,h,0,0,tau);g.fill()
   };
   function pool(x,z,w,d,c){
     g.save();g.translate(x,z);g.scale(w,d);
     let v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,c);v.addColorStop(1,'rgba(7,27,20,0)');
     ink(0,0,1,1,v);g.restore()
   }
   const pave=(pts,r,c)=>{
      g.beginPath();for(const [x,z] of pts)g.lineTo(x,z);
      g.strokeStyle=c;g.lineWidth=r;g.lineCap='round';g.lineJoin='round';g.stroke()
   };
   for(let i=0;i<210;i++)pool((rnd()-.5)*w,(rnd()-.5)*d,3+rnd()*6,2+rnd()*6,i%2?'#c6dc6749':'#20371d33');
   if(fine)for(let j=0;j<16200;j++){
      g.fillStyle=j%3?'#a5b75a41':'#223d2346';g.fillRect(w*(rnd()-.5),d*(rnd()-.5),.034+rnd()*.2,.081)
   }
   for(const p of CommunitySites104.plots)if(p.court===b.id){
     const [u,v]=uv(b,p),X=b.c?p.rx:p.rz,Z=b.c?p.rz:p.rx;
     for(let i=0;i<9;i++){
       const off=.77-.083*i;g.fillStyle='#121e1226';g.fillRect(u-X-off,v-Z-off,2*(X+off),2*(Z+off))
     }
   }
   for(let j=0;j<3;j++)for(const {r,width} of b.paths)pave(r,width+[.357,.252,0][j],['#475d4c','#f7e7c2','#dbd5bd'][j]);
   if(fine){
     g.save();g.beginPath();
     for(let j=0;j<b.paths.length;j++){
       const r=b.paths[j].r;
       for(let i=1;i<r.length;i++){
         const [a,z]=r[i-1],dx=r[i][0]-a,dz=r[i][1]-z,L=hypot(dx,dz);
         if(!L)continue;
         const w=b.paths[j].width*.48,X=dz*w/L,Z=-dx*w/L;
         g.moveTo(a+X,z+Z);g.lineTo(a+dx+X,z+dz+Z);g.lineTo(a+dx-X,z+dz-Z);g.lineTo(a-X,z-Z);g.closePath()
       }
     }
     g.clip();
     for(let j=-37;j<38;j++){
       const z=j*.99;
       for(let i=-25;i<=25;i++){
         const x=i*1.57+.785*(j%2);
         g.fillStyle=rnd()>.5?'#fff0e828':'#7f5e4820';g.fillRect(x,z,1.57,.99);
         g.lineWidth=.026;g.strokeStyle='#756d5e5c';g.strokeRect(x,z,1.57,.99)
       }
     }
     g.restore()
   }
   for(const p of [b.allot,b.rest].filter(Boolean)){
     const [x,z]=p;
     pave([[x-2.74,z+.23],[x+2.74,z+.23]],5.43,'#b48a61');
     if(fine)for(let i=-10;i<11;i++)pave([[x-3.54,z+.23+i*.244],[x+3.54,z+.23+i*.244]],.025,'#8a694a')
   }
   const {pos:[x,z],r}=b.play;
   ink(x,z,r+.44,r+.44,'#f7e8c5');ink(x,z,r+.22,r+.22,hex(b.playColor));
   for(let j=0;j<8;j++){
      const a=j*tau/8+b.index,t=.7+.29*sin(j*3.83+b.index);
      ink(x+r*.64*cos(a),z+r*.64*sin(a),t,t,j%2?'#f9e9af':'#ffffff66')
   }
   ink(x,z,r*.536,r*.536,hex(pigment(b.playColor,.81)));
   for(const [u,v,r,h] of b.logs)pool(u+.156,v,.73,.616,'#433022ab');
   for(const p of b.beds)pool(...p.pos,3.75,1.86,'#231718e8');
   for(const a of b.seats)pool(...a.pos,2.63,.866,'#171e20db');
   for(const [u,v] of b.lights)pool(u,v,.61,.48,'#171f10cd');
   for(const p of [b.rest,b.allot].filter(Boolean)){
     for(const i of [-1,1])for(const j of [-1,1])pool(p[0]+i*3.34,p[1]+j*1.59,.693,.583,'#271b10a8')
   }
   for(const t of b.trees){
      pool(t.u,t.v,t.h*.62,t.h*.53,'#142e18a8');pool(t.u,t.v,1.66,1.5,'#132313bc')
   }
   for(const [u,v] of b.edges)pool(u,v,1.32,1.08,'#172e16c4');
   pool(...b.sign,2.5,1.4,'#2f302eb8');
   pool(x,z,4.22,1.855,'#22262bb0');
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   tex.anisotropy=4;tex.name=b.name+' · 步道铺装';
   const m=new T.MeshPhongMaterial({map:tex,shininess:3,specular:0x121718});
   m.name='绿地与儿童场 · '+b.name;
   const night=new Uint8Array(64*64);
   for(const [X,Z] of b.lights.concat([b.sign,b.allot,b.rest,b.play.pos,...b.paths[0].r.slice(1,6)].filter(Boolean)))for(let j=0;j<64;j++)for(let i=0;i<64;i++){
      let a=((i+.5)/64-.5)*w-X,c=(.5-(j+.5)/64)*d-Z;
      night[i+j*64]=min(255,night[i+j*64]+151*max(0,1-(a*a+c*c)*.038)**2)
   }
   const glow=new T.DataTexture(night,64,64,T.RedFormat);
   glow.minFilter=glow.magFilter=T.LinearFilter;glow.needsUpdate=true;
   m.userData.glow=glow;m.customProgramCacheKey=()=>'community-ground-r3';
   m.onBeforeCompile=s=>{
     s.uniforms.courtNight=nightMix;s.uniforms.courtGlow={value:glow};
     s.fragmentShader='uniform float courtNight; uniform sampler2D courtGlow;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 q104=vMapUv*vec2(823.23,613.61);
       float grain104=fract(52.982*fract(dot(floor(q104),vec2(.0671,.00584))))-.5;
       outgoingLight*=1.+.175*grain104*max(0.,1.-length(fwidth(q104))*.58);
       outgoingLight+=diffuseColor.rgb*courtNight*texture2D(courtGlow,vMapUv).r*vec3(1.09,.77,.38);
       #include <opaque_fragment>`)
   };
   // Remove coplanar turf beneath the actual residential rafts.
   const floors=CommunitySites104.plots.filter(t=>t.court===b.id).map(t=>{
      const [x,z]=uv(b,t);
      return {x,z,a:(b.c?t.rx:t.rz)-.159,h:(b.c?t.rz:t.rx)-.159}
   });
   const xs=[...new Set([-w/2,w/2,...floors.flatMap(o=>[o.x-o.a,o.x+o.a])])].sort((a,b)=>a-b);
   const zs=[...new Set([-d/2,d/2,...floors.flatMap(o=>[o.z-o.h,o.z+o.h])])].sort((a,b)=>a-b);
   const pts=[],texel=[],ids=[];
   for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const u=xs[i-1],v=zs[j-1],U=xs[i],V=zs[j];
      if(U-u<.00001||V-v<.00001||floors.some(f=>abs((u+U)*.5-f.x)<f.a&&abs((v+V)*.5-f.z)<f.h))continue;
      const t=pts.length/3;
      for(const [X,Z] of [[u,v],[u,V],[U,V],[U,v]]){pts.push(X,0,Z);texel.push(X/w+.5,.5-Z/d)}
      ids.push(t,t+1,t+2,t,t+2,t+3)
   }
   const g0=new T.BufferGeometry();
   g0.setAttribute('position',new T.Float32BufferAttribute(pts,3));g0.setAttribute('uv',new T.Float32BufferAttribute(texel,2));g0.setIndex(ids);g0.computeVertexNormals();
   const mesh=new T.Mesh(g0,m);mesh.receiveShadow=true;mesh.name=b.name+' · 共享花园地面';
   return mesh
 }
 function scenery(b,fine,uv){
   const B=batch(),{rod,box,beam,face}=B,H=b.d*.5,W=b.w*.5;
   const g=new T.Group();g.name=b.garden+(fine?' · 园艺细部':' · 遥景');
   const y=b.end.y-b.y,E=H+b.step;
   const top=[[-1.8,0,H],[-1.8,y,E],[1.8,y,E],[1.8,0,H]];
   face(...top,0xdad5be);
   box(0,.024,-H+.086,b.w-.33,.052,.171,0xcdbaa1);
   for(const s of [-1,1]){
      box(s*(W-.085),.024,0,.172,.052,b.d,0xbca88b);

      const half=(W-2.17)*.5;
      box(s*(W-half-.17),.024,H-.084,2*half,.052,.17,0xc6b89a);
      const u=1.8*s;
      const edge=[[u,0,H],[u,y,E],[u,y-.475,E],[u,-.475,H]];
      if(s<0)edge.reverse();face(...edge,slate);
      beam([u*.94,-.018,H],[u*.94,y-.018,E],.107,.051,0xf4eba6);
      for(let j=0;j<2;j++){
         const p=j?[W,0,H*s]:[W*s,0,H],q=j?[-W,0,H*s]:[W*s,0,-H];
         let corners=[p,q,[q[0],-1,q[2]],[p[0],-1,p[2]]];if(j?s<0:s>0)corners.reverse();
         face(...corners,0x968675)
      }
   }
   if(fine)for(let j=1;j<b.step;j++){
      let z=H+j,dy=y*j/b.step;
      beam([-1.616,dy,z],[1.616,dy,z],.026,.005,0xbab6a7)
   }
   if(fine)for(let i=0;i<b.lights.length;i++){
      const [x,z]=b.lights[i],A=z>H?y*(z-H)/b.step:0,mid=z>H?1.03:2.92;
      const point=h=>[x,A+h,z];
      rod(point(-.025),point(.133),.152,steel,10);
      rod(point(.133),point(mid),.066,steel,8,.049);
      rod(point(mid-.13),point(mid),.091,brass,10);
      rod(point(mid),point(mid+.295),.104,ivory,10,.137,1);
      rod(point(mid+.295),point(mid+.361),.169,steel,10,.083);
      for(let j=0;j<4;j++){
         const a=j*tau/4;
         rod([x+cos(a)*.103,A+mid,z+sin(a)*.103],[x+cos(a)*.142,A+mid+.311,z+sin(a)*.142],.011,steel,4)
      }
   }else for(const [x,z] of b.lights){
      const h=z>H?1.05:2.92;
      box(x,h/2,z,.112,h,.112,steel);box(x,h+.128,z,.24,.26,.24,ivory,1)
   }
   // Perimeter swathes are soft ground cover, never hidden collision walls.
   const rng=random(499*b.index+2149);
   for(const [i,[u,v]] of b.edges.entries()){
      const h=.418+.083*rng();
      if(!fine)continue;
      for(let j=0;j<4;j++){
         const a=2.399*j+rng(),X=u+.265*sin(a),Z=v+.329*cos(a),Y=h+.131+.178*rng();
         const L=sin(i*7+j)*.14,D=cos(j*3+i)*.17;
         if(i%6<4&&j===0||i%7===2&&j<3||i%5===1&&j===3){
            rod([X,.024,Z],[X+L,Y,Z+D],.0082,0x5b7a36,3,.004);
            for(const k of [.484,.662,.824])leaves(B,X+k*L,.024+k*(Y-.024),Z+D*k,.163,k*12.477+i,b.green);
            bloom(B,X+L,Y,Z+D,.105+.041*rng(),j?b.bloom:i%2?ivory:b.bloom,47*b.index+13*i+j,false)
         }
      }
   }
   const [sx,sz]=b.sign;
   box(sx,.205,sz,3.48,.41,.413,slate);
   box(sx,.819,sz,3.286,1.015,.354,b.accent);
   for(const side of [-1,1]){
     box(sx+1.566*side,.947,sz,.106,1.093,.436,cedar);
     box(sx,.402,sz+side*.188,3.117,.043,.05,ivory,1)
   }
   box(sx,1.411,sz,3.46,.161,.527,cedar);
   if(fine){
     const card=document.createElement('canvas');card.width=768;card.height=206;
     const pen=card.getContext('2d');pen.fillStyle='#163c36';pen.fillRect(0,0,768,206);
     pen.textAlign='center';pen.fillStyle='#fff3cf';pen.font='bold 82px "Songti SC","STSong",serif';pen.fillText(b.name,384,98);
     pen.fillStyle='#e8c58b';pen.font='500 34px "PingFang SC",sans-serif';pen.fillText(b.garden+'    /    '+b.region,384,163);
     const ink=new T.CanvasTexture(card);ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=4;
     const plaque=new T.MeshBasicMaterial({map:ink});
     for(const side of [-1,1]){
        const plate=new T.Mesh(new T.PlaneGeometry(2.885,.768),plaque);plate.position.set(sx,.865,sz+.182*side);plate.rotation.y=side<0?PI:0;plate.scale.x=b.hand;
        g.add(plate)
     }
   }
   for(const [j,t] of b.trees.entries())well(B,b,t,fine);
   for(const a of b.seats)bench(B,a,fine);
   for(const [i,p] of b.beds.entries())plant(B,b,p,i,fine);
   for(const p of [b.allot,b.rest])if(p)pergola(B,b,p,fine);
   playground(B,b,fine);
   g.add(ground(b,fine,uv),B.finish('树庭 · 共植花圃与游乐廊',surface()));return g
 }
 function dispose(g){
    const freed=new Set();g.traverse(o=>{
       if(!o.isMesh)return;
       o.geometry.dispose();
       if(o.material!==shared&&!freed.has(o.material)){
          freed.add(o.material);
          o.material.map?.dispose();o.material.userData.glow?.dispose();o.material.dispose()
       }
    });g.removeFromParent()
 }
 // Optional source export. No assets are read from disk by the game.
 function models(b){
    const items=[];
    const add=(key,fn)=>{const B=batch();fn(B);items.push(B.finish(key,surface()))};
    add('滑梯与踏木',B=>playground(B,b,true));
    for(const [i,p] of [b.allot,b.rest].entries())if(p)add('曲檐廊架'+i,B=>pergola(B,b,p,true));
    b.seats.forEach((a,i)=>add('木椅'+i,B=>bench(B,a,true)));
    b.beds.forEach((p,i)=>add('共植花圃'+i,B=>plant(B,b,p,i,true)));
    b.trees.forEach((p,i)=>add('树池'+i,B=>well(B,b,p,true)));
    return items
 }
 return {slide,scenery,dispose,models,planting,foliage,clearFoliage}
})();
