// Harbour interiors. Individual canvases belong to the room that requested
// them, so the quay's normal room eviction also frees all of its artwork.
const HarborStudio103=(()=>{
 const {canvasTexture,printOn,hash}=R8;
 const font=(c,n,weight=500)=>c.font=weight+' '+n+'px "PingFang SC","Microsoft YaHei",sans-serif';
 function ink(c,s,x,y,n,col,maxW=675,weight=500){
    c.fillStyle=col;font(c,n,weight);c.fillText(s,x,y,maxW)
 }
 function paper(c,w,h,seed,count){
    c.save();
    for(let j=0;j<count;j++){
      const x=w*hash(seed+119,j),y=h*hash(seed+278,j);
      c.fillStyle=j%2?'rgba(247,239,207,.093)':'rgba(61,48,36,.068)';
      c.fillRect(x,y,1.2+hash(j,seed)*5,.9+hash(seed,j*13)*2)
    }
    c.restore()
 }
 function portrait(id,title='海风手记',w=576,h=354){
   const kind=(id+2000)%4;
   return canvasTexture(w,h,c=>{
      c.save();c.scale(w/704,h/432);
      const stroke=(s,W=1)=>{c.strokeStyle=s;c.lineWidth=W;c.stroke()};
      const fill=s=>{c.fillStyle=s;c.fill()};
      const line=(a,b,d,e,color,width)=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);stroke(color,width)};
      const leaf=(x,y,a,r,f)=>{
         c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);
         c.bezierCurveTo(-.22*r,-.42*r,-.034*r,-.7*r,.31*r,-r);
         c.bezierCurveTo(.12*r,-.54*r,.29*r,-.32*r,0,0);fill(f);
         line(0,0,.17*r,-.77*r,'rgba(250,246,218,.46)',1.3);c.restore()
      };
      const sun=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,TAU);fill(color)};
      const linen='#f1e8d3',wave='#1c5968',rust='#bf644b',sea='#498e96';
      const rand=j=>hash(j*791+147,id*103+5);
      c.fillStyle=linen;c.fillRect(0,0,704,432);
      if(kind===1){
         // Marine herbarium, drawn as a branching ink study on cotton rag.
         c.lineCap='round';
         for(let i=0;i<7;i++){
           const x=211+281*rand(i),height=202+181*rand(i+11),lean=(i-3)*61;
           const stem=t=>[x+lean*t+sin(5*t+i)*26*t,408-height*t+17*sin(1.6*t+i)*t];
           c.beginPath();c.moveTo(x,408);
           for(let j=1;j<=30;j++)c.lineTo(...stem(j/30));stroke('#325b55',2.4);
           for(let j=0;j<13;j++){
              const t=.125+j*.064,side=j%2?-1:1,p=stem(t);
              leaf(...p,lean*.001+side*(.22+.59*rand(i*37+j))-.25,27+64*rand(13*i+j),['#164e4a','#5c8174','#3f7161','#989650'][i%4])
           }
           for(let j=0;j<4;j++){const [u,v]=stem(.903+j*.033);sun(u+(j-2)*7,v,4.77,rand(j)>.5?rust:'#bf8549')}
         }
         line(32,36,124,36,rust,2);ink(c,'HERBARIUM',32,61,12,wave);
         ink(c,'潮 间 带',32,93,19,wave);
      }else if(kind===2){
         // Quayside nocturne with a different distribution of window
         // lights on each floor and broken gouache reflections in the tide.
         const bg=c.createLinearGradient(0,0,0,432);
         bg.addColorStop(0,'#132e4b');bg.addColorStop(.5,'#7599aa');bg.addColorStop(.628,'#efa173');bg.addColorStop(1,'#183746');
         c.fillStyle=bg;c.fillRect(0,0,704,432);
         sun(157+346*rand(7),94,33,'#f7dfb4');
         for(let i=0;i<60;i++)sun(rand(i+66)*704,rand(i+10)*149,1.3*rand(i*5),'#f5dcc1');
         for(let pass=0;pass<2;pass++)for(let j=0;j<25;j++){
            const x=j*29-10+13*pass,W=22+26*rand(j+76),H=33+rand(100*pass+j)*134+50*cos(j*.28);
            c.fillStyle=pass?'#183747':'#42637a';c.fillRect(x,284-H,W,H+1);
            if(H>115)line(x+W*.5,284-H,x+W*.5,243-H,'#294658',1.5);
            for(let k=0;k<H-12;k+=9)for(let u=4;u<W-5;u+=7)if(rand(123*j+k*3+u)>.613){
                c.fillStyle=pass?'#e7b985':'#d9d9b3';c.fillRect(x+u,290-H+k,3.3,3.7)
            }
         }
         for(let j=0;j<786;j++){
            const u=rand(j+3)*704,v=289+143*rand(j+33);
            c.globalAlpha=.23+.681*rand(j+17);
            line(u,v,u+rand(j+193)*38,v+.364,j%9?'#295066':'#f6ba80',1+rand(j+60)*3.5)
         }
         c.globalAlpha=1;
      }else{
         const sky=c.createLinearGradient(0,0,0,337);
         sky.addColorStop(0,kind?'#8abeca':'#dfb59b');sky.addColorStop(.7,'#f5e3bf');sky.addColorStop(1,'#91b7a9');
         c.fillStyle=sky;c.fillRect(0,0,704,432);
         sun(107+488*rand(1),79+48*rand(8),43,kind?'#f8e9bb':'#da8057');
         for(let layer=0;layer<3;layer++){
           c.beginPath();c.moveTo(0,289);
           for(let x=0;x<=704;x+=2)c.lineTo(x,181+36*layer+33*sin(.007*x+layer*2.7+id)+16*sin(.021*x+layer)+5*sin(.147*x)+rand(x+layer)*6);
           c.lineTo(704,317);fill(['#a4b5aa','#658887','#375e66'][layer])
         }
         c.fillStyle=kind?sea:wave;c.fillRect(0,278,704,154);
         for(let j=0;j<380;j++){
           const x=rand(j+99)*704,y=280+153*rand(j+60);
           line(x,y,x+8+rand(j+1)*42,y-1.8,rand(j)>.62?'#86bdac':'#306878',.9+1.9*rand(j+57))
         }
         if(kind){
           const X=417+107*rand(58);
           c.beginPath();c.moveTo(704,420);c.quadraticCurveTo(597,341,X-113,309);c.lineTo(X+23,262);c.lineTo(704,231);fill('#2b4d51');
           c.beginPath();c.moveTo(X-17,281);c.lineTo(X-10,101);c.lineTo(X+11,101);c.lineTo(X+21,277);fill(linen);
           c.fillStyle=rust;c.fillRect(X-14,166,29,39);c.fillRect(X-21,96,42,7);c.fillRect(X-13,66,27,30);
           c.fillStyle='#f7cd75';c.fillRect(X-8,72,17,20);
           c.beginPath();c.moveTo(X-22,66);c.lineTo(X,46);c.lineTo(X+22,66);fill(wave)
         }else{
           const X=182+rand(77)*302;
           line(X,74,X,352,'#584331',3);
           c.beginPath();c.moveTo(X-2,78);c.bezierCurveTo(X-26,198,X-83,273,X-127,331);c.lineTo(X-4,320);fill(linen);
           c.beginPath();c.moveTo(X+7,125);c.quadraticCurveTo(X+73,289,X+114,318);c.lineTo(X+7,316);fill('#d49c67');
           for(let j=0;j<3;j++)line(X-4,316-j*6,X-68+j*10,315-j*6,'#9f7058',1);
           c.beginPath();c.moveTo(X-151,337);c.quadraticCurveTo(X-13,352,X+127,335);c.lineTo(X+109,363);c.lineTo(X-109,365);fill('#af5237')
         }
         for(let j=0;j<5;j++){
            let x=52+rand(j+27)*204,y=45+rand(49+j)*76;
            c.beginPath();c.moveTo(x-14,y-4);c.quadraticCurveTo(x-5,y-9,x,y);c.quadraticCurveTo(x+4,y-8,x+14,y-7);stroke('#3f504f',1.6)
         }
      }
      paper(c,704,432,id,4100);
      c.restore()
   },title)
 }
 function art(node,x,y,z,w,h,id,a=0){
   return printOn(node,portrait(id),x,y,z,w,h,a,false)
 }
 // A single glass pixel plane with the keyboard and card reader on the
 // customer side. No information about the user's account appears in-world.
 const menus103=new Map();
 function screen(node,theme,x,y,z,w,h,a=0,tilt=0){
   const [title,rows,bg='#163e4b',accent='#78cebf']=theme;
   const k=JSON.stringify(theme);
   if(!menus103.has(k))menus103.set(k,canvasTexture(384,226,(c,W,H)=>{
      c.fillStyle='#f0f4ee';c.fillRect(0,0,W,H);
      c.fillStyle=bg;c.fillRect(0,0,W,61);
      ink(c,title,17,42,30,'#f3f5ee',340,600);
      for(let [j,t] of rows.entries()){
         const Y=65+j*50;
         c.fillStyle=j%2?'#e1eae7':'#f6f6ee';c.fillRect(10,Y,364,47);
         c.fillStyle=accent;c.fillRect(13,Y+7,6,33);
         ink(c,t,30,Y+32,23,bg,295,600);ink(c,'›',339,Y+31,26,bg)
      }
   },title));
   return printOn(node,menus103.get(k),x,y,z,w,h,a,true,tilt)
 }
 // One soft contact layer per floor. A shared, linear coverage map keeps
 // small feet, carpet borders and the underside of the counter grounded.
 const coverage103=(()=>{
   const N=48,a=new Uint8Array(N*N*4);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
     const t=i+j*N,r=hypot((i+.5)/N-.5,(j+.5)/N-.5)*2;
     a[4*t]=a[4*t+1]=a[4*t+2]=255;
     a[4*t+3]=Math.round(95*Math.pow(max(0,1-r*r),1.86))
   }
   const map=new T.DataTexture(a,N,N);
   map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
   const mat=new T.MeshBasicMaterial({map,color:0x252a2e,side:T.DoubleSide,transparent:true,depthWrite:false});
   mat.name='室内 · 足部柔影';mat.forceSinglePass=true;return mat
 })();
 function grounding(parent){
   const pos=[],uv=[],ix=[];
   function shade(x,y,z,w,d){
      if(!parent)return;
      const k=pos.length/3;
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
         pos.push(x+w*(u-.5),y,z+d*(v-.5));uv.push(u,v)
      }
      ix.push(k,k+2,k+1,k,k+3,k+2)
   }
   shade.end=()=>{
      if(!ix.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
      R8.draw(parent,g,coverage103,'室内 · 贴地软影',false).renderOrder=1
   };
   return shade
 }
 function folded(m,x,y,z,c=0xb0664d,head=0xeaddbd){
   m.panel(x,y+.013,z,.303,.026,.381,c,R8.wool);
   m.panel(x,y+.029,z,.282,.01,.362,head,R8.plain);
   m.panel(x-.116,y+.037,z,.012,.006,.358,c,R8.wool);
   for(let i=0;i<5;i++)m.panel(x-.011,y+.038,z-.086+i*.045,.137+.027*(i%3),.003,.006,0x82948b,R8.plain);
   m.panel(x+.121,y+.043,z+.043,.012,.014,.196,0x273844,R8.brushed)
 }
 function sprig(m,x,y,z,scale=.81,col=0xc8dfd9){
   const r=scale;
   m.disc(x,y+r*.101,z,r*.091,r*.202,col,R8.plain,10);
   m.disc(x,y+r*.213,z,r*.049,r*.034,col,R8.plain,10);
   for(let k=0;k<5;k++){
      const a=k*2.4,u=cos(a),v=sin(a),t=(.423+.105*sin(k*3.832))*r;
      m.pole([x,y+.217*r,z],[x+u*r*.103,y+t,z+v*r*.103],.005*r,0x496551,R8.plain,4);
      const L=[x+u*r*.058,y+t*.735,z+v*r*.058],tip=[x+u*r*.199,y+t+.094*r,z+v*r*.199];
      for(const j of [-1,1])m.face(L,[x+(u*.149-v*.061*j)*r,y+t,z+(v*.149+u*.061*j)*r],tip,[x+u*r*.113,y+t,z+v*r*.113],j>0?0x628160:0x4e6853,R8.plain)
   }
 }

 return {art,portrait,screen,ink,paper,grounding,folded,sprig}
})();

// Tailored seating in metres. +Z faces the guest. The upholstered shell
// has its own UVs and normals, outside the hard-surface batching path.
const Upholstery103=(()=>{
 'use strict';
 const {sin,cos,abs,min,max,sqrt,exp,pow,hypot,PI}=Math,TAU=2*PI;
 const clamp01=t=>max(0,min(1,t));
 const ease=(a,b,v)=>{const t=clamp01((v-a)/(b-a));return t*t*(3-2*t)};
 const bell=t=>abs(t)>3.6?0:exp(-t*t);
 const smoothMax=(x,y,k)=>max(x,y)+.25*k*max(0,1-abs(x-y)/k)**2;
 const mix=(a,b,u)=>a+(b-a)*u;
 const nearCache=new Map(),shells=new Map();
 let clothMap;
 // One tile covers 96 mm of fabric. Split two-ply strands change relief
 // over/under the crossing yarn. Mip averaging removes the weave at a
 // distance. Packed A is the lightness of the thread, not opacity.
 function swatch(){
   if(clothMap)return clothMap;
   const N=256,px=new Uint8Array(N*N*4),field=new Float32Array(N*N);
   let seed=170123;
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
     const u=i/N,v=j/N,k=i+j*N;
     const x=32*u+.062*sin(TAU*(u*3+v*2))+.03*cos(TAU*11*v);
     const y=40*v+.065*cos(TAU*(v*5-u*2))+.027*sin(TAU*7*u);
     const a=cos(TAU*x),b=cos(TAU*y),cross=cos(PI*x)*cos(PI*y);
     const top=ease(-.21,.21,cross);
     const yarn=top*(a*.37+.096*cos(TAU*(x*2+y)))+(1-top)*(b*.37+.103*sin(TAU*(y*2-x)));
     const nap=.067*(rand()-.5)+.03*sin(TAU*(3*x+4*y));
     const slub=.124*cos(TAU*(v*4+u))+.092*sin(TAU*(u*12+.18*cos(TAU*v)))+.059*cos(TAU*17*v);
     field[k]=yarn+.153*(a+b)+nap;
     px[4*k+3]=min(255,max(0,Math.round(121+85*yarn+53*slub+39*(rand()-.5)+55*nap)))
   }
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
     const k=j*N+i;
     const x=field[j*N+(i+N-1)%N]-field[j*N+(i+1)%N];
     const y=field[(j+N-1)%N*N+i]-field[(j+1)%N*N+i];
     const t=127/hypot(x,y,1.78);
     px[4*k]=Math.round(128+t*x);px[4*k+1]=Math.round(128+t*y);px[4*k+2]=Math.round(128+1.78*t)
   }
   const t=new T.DataTexture(px,N,N,T.RGBAFormat);
   t.name='海镜 · 交织线圈与纱节';t.wrapS=t.wrapT=T.RepeatWrapping;
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
   t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;
   clothMap=t;return t
 }
 function fabric(base){
    const fabric=base.clone(),paint=base.onBeforeCompile,key=base.customProgramCacheKey();
    fabric.name='海镜 · 双股亚麻软包';fabric.vertexColors=true;
    fabric.side=T.DoubleSide;fabric.specular.set(0x292523);
    fabric.shininess=11.4;fabric.normalMap=swatch();
    fabric.normalScale.set(.438,.438);
    fabric.customProgramCacheKey=()=>key+'/loom103-1';
    fabric.onBeforeCompile=(sh,...args)=>{
       paint.call(fabric,sh,...args);
       sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          #ifdef USE_NORMALMAP
          float plush103 = texture2D(normalMap,vNormalMapUv).a;
          diffuseColor.rgb *= 1.0 + .733 * (plush103-.475);
          // Piping is offset by an integer number of repeats in V.
          // Stitch length stays in metres. Fade before it becomes sub-pixel.
          if(vNormalMapUv.y>16.){
             float tooth103 = smoothstep(-.61,.37,cos(50.26548*vNormalMapUv.x));
             float near103 = 1.-smoothstep(1.3,3.1,length(vViewPosition));
             diffuseColor.rgb *= 1.+near103*(tooth103-.5)*.39;
          }
          #endif`).replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
          #ifdef USE_NORMALMAP
          specularStrength *= .53 + .58 * plush103;
          #endif`).replace('#include <opaque_fragment>',`
          float nap103=1.-clamp(abs(dot(normalize(vViewPosition),normal)),.0,1.);
          outgoingLight += reflectedLight.indirectDiffuse*nap103*nap103*.323;
          #include <opaque_fragment>`)
    };
    return fabric
 }
 function tailor(spec,tier=2){
   const work=build(spec,tier);let r;
   do{r=work.next()}while(!r.done);
   return r.value
 }
 function* build(spec,tier){
   const hi=tier===2,mid=tier===1,rich=tier>0;
   const W=spec.width,arc=!!spec.arc;
   const count=arc?7:W<3.23?2:W<4.481?3:4;
   const position=[],uv=[],colors=[],index=[];
   const parts=[],grids=[],cache=new Map();
   let frame=null,section=null;
   function tone(hex){
     let c=cache.get(hex);
     if(!c){c=new T.Color(hex);cache.set(hex,c)}
     return c
   }
   function mark(name){
     section={name,start:position.length/3,first:index.length};parts.push(section)
   }
   function vertex(p,u,v,dye,ao=1){
     const i=position.length/3,c=typeof dye==='number'?tone(dye):dye;
     let [x,y,z]=p;
     if(frame){
       // A horseshoe segment shares radial end planes with its neighbour.
       const X=x*(2.451-z)/2.451;
       position.push(frame.x+frame.c*X-frame.s*z,y,frame.z+frame.s*X+frame.c*z)
     }else position.push(x,y,z);
     uv.push(u/.096,v/.096);
     colors.push(min(1,c.r*ao),min(1,c.g*ao),min(1,c.b*ao));
     return i
   }
   function quad(a,b,c,d,reverse=false){
     if(reverse)index.push(a,d,c,a,c,b);else index.push(a,b,c,a,c,d)
   }
   function grid(nx,ny,reverse,sample,closed=false,loop=false){
     const first=position.length/3;grids.push([first,nx,ny,reverse?-1:1,closed,loop]);
     for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
       const k=sample(i,j);
       if(i&&j)quad(k-nx-2,k-nx-1,k,k-1,reverse)
     }
     return first
   }
   // The two skin panels and the gusset follow the same cut line. Keep
   // separate UV charts at the seam and carry the piping over the corners.
   function border(nx,ny){
     const path=[];
     for(let i=0;i<nx;i++)path.push([i,0]);
     for(let i=0;i<ny;i++)path.push([nx,i]);
     for(let i=nx;i>0;i--)path.push([i,ny]);
     for(let i=ny;i>0;i--)path.push([0,i]);
     return path
   }
   function distance(a,b){return hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
   const edgeCoord=(n,N)=>{const t=2*n/N-1;return .49*t+.51*sin(PI*.5*t)};
   function rounded(u,v,w,h,r){
      let x=w*u,y=h*v;
      const a=max(0,abs(x)-w+r),b=max(0,abs(y)-h+r);
      if(a*b>0){
         x-=Math.sign(u)*a*(1-sqrt(max(0,1-.5*b*b/(r*r))));
         y-=Math.sign(v)*b*(1-sqrt(max(0,1-.5*a*a/(r*r))))
      }
      return [x,y]
   }
   function piping(ring,axis,radius,dye){
     if(!rich)return;
     const N=ring.length,steps=hi?6:4;
     const normals=[],length=[0];
     for(let i=0;i<N;i++){
        const A=ring[(i+N-1)%N],B=ring[(i+1)%N];
        const tx=B[0]-A[0],ty=B[1]-A[1],tz=B[2]-A[2];
        const x=ty*axis[2]-tz*axis[1],y=tz*axis[0]-tx*axis[2],z=tx*axis[1]-ty*axis[0];
        const n=1/max(1e-8,hypot(x,y,z));normals.push([n*x,n*y,n*z]);
        length.push(length[i]+distance(ring[i],B))
     }
     grid(N,steps,false,(i,j)=>{
       const p=ring[i%N],normal=normals[i%N],a=j*TAU/steps;
       const r=radius*(1+.053*sin(length[i]*123)),s=r*sin(a),t=r*cos(a);
       return vertex([p[0]+t*normal[0]+s*axis[0],p[1]+t*normal[1]+s*axis[1],p[2]+t*normal[2]+s*axis[2]],
         length[i],1.92+a*r,dye,.94+.098*sin(a))
     },true,true)
   }
   const up=[0,1,0],forward=[0,0,1];
   const loose=W>1.821||arc;
   const spacing=min(count===3&&!spec.throw?.818:.642,W*.5-.541);
   // Both sides have their own cutting pattern and stuffing allowance.
   // Relative to the origin: lateral centre, half-width, half-height,
   // fill depth, roll, lean, broadside position, dye and piping.
   const pillows=arc?[]:!loose?[]:[
     [-spacing,.306,.269,.137,.085,.266,-.123,spec.apricot??0xc97050,0xe39a74],
     [spacing+.019,.278,.258,.143,-.218,.339,-.113,spec.jade??0x246261,0x739895]
   ];
   const seatSpan=arc?.838:(W-.296)/count;
   function loadAt(x,z){
      if(!loose)return 0;
      if(arc)return section.hasPillow?bell(x/.227)*bell((z+.084)/.144):0;
      return bell((x+spacing)/.278)*bell((z+.097)/.192)+bell((x-spacing-.019)/.26)*bell((z+.074)/.209)
   }
   // Piecewise linear height from the actual cut panels, using the
   // same face diagonal as the renderer. Only the parts in contact with
   // the pillow need an interpolated point. No ray tests at run time.
   let support=[],upright=[];
   function sampler(first,nx,ny,ox,hw,hh,y,back){
      const horizontal=[],vertical=[];
      for(let i=0;i<=nx;i++)horizontal.push(edgeCoord(i,nx));
      for(let j=0;j<=ny;j++)vertical.push(edgeCoord(j,ny));
      function cell(x,list,n){
         let k=0;while(k<n-1&&list[k+1]<x)k++;
         return k+clamp01((x-list[k])/(list[k+1]-list[k]))
      }
      return (x,q)=>{
         const u=cell((x-ox)/hw,horizontal,nx),v=cell((back?q-y:.079-q)/hh,vertical,ny);
         const a=min(nx-1,u|0),b=min(ny-1,v|0),f=u-a,t=v-b;
         const k=3*(first+a+b*(nx+1))+(back?2:1);
         return position[k]*(1-max(f,t))+position[k+3*(nx+2)]*min(f,t)+
            position[k+3*(f>t?1:nx+1)]*abs(t-f)
      }
   }
   function surfaceAt(list,x,q){
      const j=max(0,min(count-1,Math.floor(x/seatSpan+count*.5)));
      return list[j](x,q)
   }
   function filled(back,j,ox){
      const hasPillow=arc?j%2===1:loose;
      mark((back?'back':'seat')+j);section.hasPillow=hasPillow;
      const nx=hi?(arc?12:20):mid?(arc?8:12):5;
      const ny=hi?(arc?10:15):mid?8:4;
      const hw=seatSpan*.5-.009,hh=back?.27:.367;
      const phase=j*2.73+(back?.18:1.2);
      const cut=back?spec.back??spec.color:spec.color;
      const dye=tone(cut);
      const axis=back?forward:up;
      const base=arc?.039:0;
      const face=(i,k,s)=>{
        const u=edgeCoord(i,nx),v=edgeCoord(k,ny);
        const [a,b]=rounded(u,v,hw,hh,.066);
        const x=ox+a,edge=min((1-abs(u))*hw,(1-abs(v))*hh);
        const z=.079-b,y=.733+b;
        const pressure=back?loadAt(x,-.09)*bell((y-.759)/.247):loadAt(x,z);
        const shape=sqrt(max(0,(1-u*u)*(1-v*v)));
        const sag=bell((u-.138*cos(phase))/.61)*bell((v+.161)/.683);
        const gather=.0029*sin(u*21.8+phase+v*6)*bell(edge/.067);
        let level=(back?.077:.082)+shape*(s>0?(back?.071:.056):.021);
        if(s>0)level+=gather-.019*sag-.0068*bell((edge-.017)/.009)
                         +.0038*sin(u*6+v*4+phase)*shape-(back?.018:.021)*pressure;
        const roll=.008*cos(3.981*u+phase)*v*v+.003*cos(13*u-2*v+phase);
        const p=back?[x,y+base+roll,-.362-.092*b+s*level]:
            [x,base+.387+s*level,z];
        const shade=(back?.92:1)*(.72+.28*ease(0,.043,edge))*(.984+.04*sin(phase));
        const tucked=back?ease(.494,.669,y):ease(-.253,-.077,z);
        const hem=back?bell((y-.527)/.046):bell((z+.206)/.054);
        const contact=hasPillow?bell((abs(x)-(arc?0:spacing))/.359)*
          (back?bell((y-.743)/.327):bell((z+.055)/.174)):0;
        const color=shade*(s>0?1:.65)*(.426+.574*tucked)*(1-.618*pressure)*(1-.517*contact)*(1-.381*hem);
        return {p,u:a,v:b,shade:color}
      };
      for(let s of [-1,1])grid(nx,ny,s<0,(i,k)=>{
        const q=face(i,k,s);return vertex(q.p,q.u,q.v,dye,q.shade)
      });
      if(!arc)(back?upright:support)[j]=sampler(position.length/3-(nx+1)*(ny+1),nx,ny,ox,hw,hh,.733,back);
      const loop=border(nx,ny),nr=rich?6:3,front=[],rear=[];
      const rims=loop.map(([i,k])=>[face(i,k,-1).p,face(i,k,1).p]);
      let len=0;
      grid(loop.length,nr,false,(i,k)=>{
        const a=i%loop.length,edge=loop[a],u=2*edge[0]/nx-1,v=2*edge[1]/ny-1;
        const f=k/nr,t=sin(PI*f),[A,B]=rims[a],p=[mix(A[0],B[0],f),mix(A[1],B[1],f),mix(A[2],B[2],f)];
        const U=u*Math.pow(abs(u),6),V=v*Math.pow(abs(v),6),q=1/max(.01,hypot(U,V));
        const dx=U*q,dv=V*q;
        const amount=(back?.026:.018)*pow(max(0,t),.61)*(1+.085*sin(phase+a*.477));
        p[0]+=dx*min(.008,amount*.42);
        if(back)p[1]+=dv*amount;else p[2]-=dv*amount;
        if(i===0)len=0;else len+=distance(rims[i-1][1],B);
        if(i<loop.length){
           if(k===nr)front.push(p);
           if(!k)rear.push(p)
        }
        const ambient=back?.504+.235*t:.468+.217*t;
        return vertex(p,len,f*.174,dye,ambient*(1-.173*abs(dx))*(1-.123*cos(phase+a*.241)))
      },true);
      const trim=dye.clone().multiplyScalar(.85).lerp(tone(0xf0d9b7),.067);
      piping(front,axis,.0054,trim);
      if(hi&&!back&&!arc)piping(rear,axis,.0042,dye)
   }
   function* loosePad(data,j){
     mark('pillow'+j);
     const [cx,hw,hh,thick,roll,lean,depth,col,cord]=data;
     const soft=j===0,dye=tone(col),thread=tone(cord);
     const nx=hi?(arc?24:42):mid?20:7,ny=hi?(arc?22:40):mid?18:6;
     // Pressure folds run in from the sewn edge. A crease has a narrow
     // valley, a rebound on either side and a finite length through the fill.
     const folds=soft?
        [[-.87,.322,.032,.323,.022],[-.566,-.17,.021,.322,.014],[-.093,.391,.041,.366,.018],
         [.334,-.148,.036,.517,.019],[.713,-.492,.036,.357,.025],[.893,-.234,.022,.248,.009]]:
        [[-.784,.338,.024,.177,.016],[-.464,-.067,.046,.237,.012],
         [.231,.039,.039,.281,.011],[.689,-.239,.049,.663,.026],[.824,-.26,.027,.533,.018]];
     const seam=(d,l,w,len,amp)=>{
       const a=bell(d/w),f=bell(l/len);
       return amp*f*(.496*bell(d/(w*2.19))-1.52*a)
     };
     const face=(i,k,s)=>{
       const u=edgeCoord(i,nx),v=edgeCoord(k,ny),U=abs(u),V=abs(v);
       const [x,y]=rounded(u,v,hw,hh,arc?.014:.019);
       const outerU=1-U,outerV=1-V;
       const radial=pow(max(0,(1-u*u)*(1-v*v)),.486);
       const side=s>0?1:-1;
       const plump=1+.066*cos(u*5.2+v*1.74+j*3.)+.025*sin(8.3*v-4.2*u)+.102*bell((v+.622)/.279);
       const bunched=(soft?.077:.114)*pow(V,5);
       const A=x*(.936+bunched+.055*bell((v+.71)/.27))
          +.007*sin(6.73*v+3.11*u+j*3)*U*U+.017*v*roll;
       const X=cx+A-.032*v*roll;
       const y0=(arc?.767:soft?.705:.706)+y*(.913+.089*pow(U,4))+roll*A+
         .012*sin(u*6.13+2.129*j)*v*v-(soft?.014:.035)*bell((u-(soft?.19:-.42))/.29)*max(0,v);
       const contact=arc?.526:surfaceAt(support,X,depth+.062);
       const baseline=contact-.006+.012*pow(U,4)+.002*sin(7*u+j*2.83);
       let Y=smoothMax(baseline,y0,.054)+.035*min(0,y0-baseline);
       // Stuffing is squeezed against the seat. The side gussets round
       // out at the lower corners rather than folding to a sharp point.
       const sunk=ease(.13,.0,Y-baseline);
       let crease=0;
       if(rich){
          const run=v+1;
          for(const [x0,dir,width,length,d] of folds){
             const s1=u-x0-dir*run-.035*sin(run*6+x0*3.7)*run;
             crease+=seam(s1,run,width+.031*run,length,d)
          }
          const phase=soft?.18:-.338;
          crease+=seam(v+.716-outerU*.772-.024*sin(7*outerU),outerU,.043,.334,.019);
          crease+=seam(v-.677+outerU*.844-.072*u,outerU,.046,.298,.018);
          crease+=seam(v-.084-.51*outerU+.321*u,outerU,.067,.337,.012);
          crease+=seam(u-phase-(1-v)*.411,1-v,.047,.49,soft?.011:.027);
          crease+=seam(U-.762+.438*(1-v),1-v,.046,.32,.015);
          crease+=.0021*sin(8.3*u+14.7*v+3.12*j)*bell((1-V)*4)
       }
       const seamLine=min(outerU*hw,outerV*hh);
       const loft=.0056+radial*thick*plump;
       const faceD=max(.0054,loft+ease(0,.019,seamLine)*crease*(side>0?1:.62)
         -.0047*bell((seamLine-.012)/.0053)+sunk*.014*radial);
       const dz=depth-lean*(Y-.725)+A*(soft?.109:-.071)+.012*sin(4.42*u+v+j)*V;
       let Z=dz+side*faceD;
       if(!arc&&Y<.546)Y=smoothMax(surfaceAt(support,X,Z)-.009,Y,.011);
       if(side<0){
          const stop=arc?-.241:surfaceAt(upright,X,Y);
          Z=smoothMax(stop-.008,Z,.019)
       }
       const nearSeam=.701+.299*ease(.002,.026,seamLine);
       const ao=nearSeam*(.472+.528*ease(0,.127,Y-baseline))*(1+.257*clamp01(crease/.007)-.349*clamp01(-crease/.017));
       let tint=dye;
       // Small, woven end stripes on the blue-green cushion. The two
       // front darts and the plain reverse are cut from different panels.
       if(!soft&&s>0&&rich){
          const p=abs(u+.68+.017*cos(4*v));
          tint=dye.clone().lerp(thread,.591*bell(p/.045)+.28*bell((p-.092)/.022))
       }
       return {p:[X,Y,Z],col:tint,ao:ao*(side>0?1:.73),u:x,v:y}
     };
     for(let s of [-1,1]){
       grids.push([position.length/3,nx,ny,s,false,false]);
       for(let k=0;k<=ny;k++){
         for(let i=0;i<=nx;i++){
            const q=face(i,k,s),a=vertex(q.p,q.u,q.v,q.col,q.ao);
            if(i&&k)quad(a-nx-2,a-nx-1,a,a-1,s<0)
         }
         if(rich&&k%6===5)yield
       }
     }
     let loop=border(nx,ny),ring=[],bands=rich?4:2;
     const ends=loop.map(([i,k])=>[face(i,k,-1),face(i,k,1)]);
     let length=0;
     grid(loop.length,bands,false,(i,j)=>{
       const a=i%loop.length,f=j/bands,[A,B]=ends[a];
       if(i===0)length=0;else length+=distance(ends[i-1][1].p,B.p);
       const t=sin(f*PI),u=loop[a][0]*2/nx-1,v=loop[a][1]*2/ny-1;
       let p=[mix(A.p[0],B.p[0],f)+.003*t*u*pow(abs(u),8),
              mix(A.p[1],B.p[1],f)+.003*t*v*pow(abs(v),8),mix(A.p[2],B.p[2],f)];
       if(i<loop.length&&j===bands/2)ring.push(p);
       return vertex(p,length,f*.016,dye,.55+.23*t)
     },true);
     piping(ring,forward,.0051,thread)
   }
   function throwPanel(){
      // The folded cover goes over the upholstered roll, tracking both
      // the flat and vertical hem. Tuck the first row under the backpad.
      const small=W<3;
      const width=small?.468:.561,offset=small?.022:1.214;
      const n=hi?24:mid?14:6;
      const sections=[[-.234,.477],[-.186,.49],[-.061,.523],[.108,.529],[.259,.522],[.357,.512],
         [.417,.493],[.449,.482],[.468,.453],[.471,.395],[.474,.328],[.471,.236],[.466,.169]];
      const dye=tone(spec.throw),border=tone(0xefdcb7);
      const row=sections.length-1;
      function at(i,j,below){

         const l=i/n,[z,y]=sections[j],phase=TAU*(l*3.36+.064*sin(j*.56))+.612;
         const over=ease(6,10,j),d=.006+.007*sin(phase)+.0033*cos(2.72*phase);
         const X=offset+(l-.5)*width+.011*sin(j*.427+l*3);
         const Y=j<7?surfaceAt(support,X,z)+.006+max(.0,d):y+.011*cos(7*l)*over;
         return [X,Y-below*(1-over), (j<8?z:max(.476,z+over*d))-over*below]
      }
      for(const side of [0,.006])grid(n,row,!side,(i,j)=>vertex(at(i,j,side),width*i/n,j*.081,
         i===1||i===n-1||j===row-1?border:dye,side?.51:.894+.091*cos(i*7)));
      for(let i of [0,n])grid(row,1,i===0,(j,b)=>vertex(at(i,j,.006*b),j*.081,.006*b,border,.712));
      for(let j of [0,row])grid(n,1,j===row,(i,b)=>vertex(at(i,j,.006*b),i*width/n,.006*b,dye,.673));
      if(rich)for(let i=0;i<2*n;i++){
        const [x,y,z]=at(i*.5,row,.001);
        grid(1,3,false,(u,v)=>vertex([x+(u-.5)*.006+.004*sin(i*5.41+v),y-v*(.011+.003*cos(i*7.82)),z-.001*v],
          .01*u,.008*v,i%5?border:dye,.79))
      }
   }
   for(let i=0;i<count;i++){
      const offset=arc?0:(i-(count-1)/2)*seatSpan;
      if(arc){
         const a=(i-3)*.342;
         frame={x:sin(a)*2.451,z:-cos(a)*2.451,c:cos(a),s:sin(a)}
      }
      filled(false,i,offset);if(rich)yield;
      filled(true,i,offset);if(rich)yield;
      if(arc&&i%2===1)yield* loosePad([.044,.261,.242,.119,i===3?-.191:.144,.288,-.097,spec.jade,0xd1ab81],i===3?1:0)
   }
   if(!arc)for(let i=0;i<pillows.length;i++)yield* loosePad(pillows[i],i);
   if(spec.throw){mark('throw');throwPanel()}
   if(rich)yield;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(position,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   // Parameter-space derivatives of each sewn panel. Explicit wrapping
   // keeps the first and last normals on every piping ring identical.
   const nrm=new Int16Array(position.length),tan=new Int16Array(position.length/3*4);
   const pack=x=>Math.round(32767*x);
   for(const [start,n,m,s,closed,loop] of grids){
      const step=n+1;
      for(let b=0;b<=m;b++)for(let a=0;a<=n;a++){
         const i=start+b*step+a,v=3*i,t=4*i;
         const left=3*(a===0?closed?i+n-1:i:i-1);
         const right=3*(a===n?closed?i-n+1:i:i+1);
         const lo=3*(b===0?loop?i+(m-1)*step:i:i-step);
         const hi=3*(b===m?loop?i-(m-1)*step:i:i+step);
         const x=position[right]-position[left],y=position[right+1]-position[left+1],z=position[right+2]-position[left+2];
         const X=position[hi]-position[lo],Y=position[hi+1]-position[lo+1],Z=position[hi+2]-position[lo+2];
         const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
         const N=s/sqrt(max(1e-29,nx*nx+ny*ny+nz*nz));
         const T=1/sqrt(max(1e-24,x*x+y*y+z*z));
         nrm[v]=pack(N*nx);nrm[v+1]=pack(N*ny);nrm[v+2]=pack(N*nz);
         tan[t]=pack(T*x);tan[t+1]=pack(T*y);tan[t+2]=pack(T*z);tan[t+3]=pack(s)
      }
   }
   g.setIndex(index);
   g.setAttribute('normal',new T.BufferAttribute(nrm,3,true));
   g.setAttribute('tangent',new T.BufferAttribute(tan,4,true));
   if(rich)yield;
   const dye=new Uint8Array(colors.length);
   for(let i=0;i<colors.length;i++)dye[i]=Math.round(255*colors[i]);
   g.setAttribute('color',new T.BufferAttribute(dye,3,true));
   g.userData.tailoring103={width:W,tier,count,parts};
   g.computeBoundingSphere();g.computeBoundingBox();return g
 }

 // The shell stays resident. Only upholstery within reach of the camera
 // can occupy a fine slot. Reuse patterns even across different suites.
 const materials=new WeakMap(),links=new WeakMap(),refs=new Map(),cells=new Map(),hot=[],keep=new Set(),queue=[];
 const cellId=(x,y,z)=>(x+1000)*4096*1024+(z+2048)*1024+y;
 let generation=0,pending=null,waiting=false;
 function finish(base=R8.plain){
   if(!materials.has(base))materials.set(base,fabric(base));
   return materials.get(base)
 }
 function attach(parent,o){
    const {x=0,y=0,z=0,yaw=0}=o;
    const spec={width:o.width,color:o.color,back:o.back,jade:o.jade,apricot:o.apricot,throw:o.throw,arc:o.arc};
    const id=JSON.stringify(spec);
    if(!shells.has(id))shells.set(id,tailor(spec,0));
    const low=shells.get(id);
    // Isolate UVs and tangent attributes from the static panel collector.
    const pivot=new T.Group();pivot.name='软包 · '+(spec.arc?'环廊':'座组');
    pivot.position.set(x,y,z);pivot.rotation.y=yaw;parent.add(pivot);
    const mesh=R8.draw(pivot,low,o.material||finish(),'坐垫 · 侧围与滚边',false);
    const pos=o.world||[x,y,z],a=o.worldYaw??yaw;
    const slot={mesh,pivot,owner:parent,spec,id,low,x:pos[0],y:pos[1]+.65,z:pos[2],
       c:cos(a),s:sin(a),level:0,rank:0};
    const key=cellId(Math.floor(slot.x/16),Math.floor(slot.y/16),Math.floor(slot.z/16));
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(slot);slot.cell=key;
    refs.set(id,1+(refs.get(id)||0));links.set(mesh,slot)
    return mesh
 }
 function detach(mesh){
    const slot=links.get(mesh);if(!slot)return;
    links.delete(mesh);slot.pivot.removeFromParent();
    const bucket=cells.get(slot.cell);
    bucket.splice(bucket.indexOf(slot),1);
    if(!bucket.length)cells.delete(slot.cell);
    const j=hot.indexOf(slot);if(j>=0)hot.splice(j,1);
    const n=refs.get(slot.id)-1;
    if(n)refs.set(slot.id,n);
    else{
       refs.delete(slot.id);slot.low.dispose();shells.delete(slot.id);
       for(const tier of [1,2]){
          const k=slot.id+'#'+tier;
          nearCache.get(k)?.dispose();nearCache.delete(k)
       }
    }
 }
 function update(camera,q=2){
   const eye=camera.position;
   const u=Math.floor(eye.x/16),v=Math.floor(eye.y/16),w=Math.floor(eye.z/16);
   const light=q===0||typeof liteDevice!=='undefined'&&liteDevice;
   let close=light?0:q===1?2:3,warm=light?3:q===1?4:6;
   let budget=1;
   queue.length=0;keep.clear();waiting=false;
   for(let x=u-1;x<=u+1;x++)for(let z=w-1;z<=w+1;z++)for(let y=v-1;y<=v+1;y++){
     const list=cells.get(cellId(x,y,z));if(!list)continue;
     for(let e of list){
       if(!e.pivot.visible||!e.owner.visible||!e.owner.parent?.visible)continue;
       const dx=eye.x-e.x,dz=eye.z-e.z,dy=abs(eye.y-e.y);
       if(dy>4.26)continue;
       const side=max(0,abs(dx*e.c-dz*e.s)-(e.spec.arc?2.119:e.spec.width*.42));
       const depth=dx*e.s+dz*e.c+(e.spec.arc?1.636:0);
       const d2=side*side+depth*depth+dy*dy;
       if(d2>(light?52:119)+(e.level?12:0))continue;
       e.rank=d2-(e.level?.694:0);queue.push(e)
     }
   }
   queue.sort((a,b)=>a.rank-b.rank);
   // Mark the selected levels before retiring any stale ones so a
   // shared mesh can never reference disposed buffers during a draw.
   const now=++generation;
   for(const e of queue){
      if(warm<=0)break;
      const distance2=q===1?14.7:22.7;
      const tier=close>0&&e.rank<distance2+(e.level===2?1.94:0)?2:1;
      const key=e.id+'#'+tier;
      let g=nearCache.get(key);
      if(!g){
         if(budget>0){
           budget=0;
           if(!pending||pending.key!==key)pending={key,work:build(e.spec,tier)};
           pending.stamp=now;
           const stop=performance.now()+(light?1.8:3.25);
           let r;
           do{r=pending.work.next()}while(!r.done&&performance.now()<stop);
           if(r.done){
              g=r.value;pending=null;
              nearCache.set(key,g)
           }
         }
         if(!g){
            // Maintain the previous mesh until the entire new cover is
            // ready, even when the player crosses a distance threshold.
            waiting=true;
            if(e.level&&e.level<tier){
              e.stamp=now;keep.add(e.id+'#'+e.level)
            }
            warm--;if(tier===2)close--;
            continue
         }
      }else{nearCache.delete(key);nearCache.set(key,g)}
      if(!e.level)hot.push(e);
      e.level=tier;e.stamp=now;e.mesh.geometry=g;keep.add(key);
      if(tier===2)close--;
      warm--
   }
   if(pending&&pending.stamp!==now)pending=null;
   for(let j=hot.length-1;j>=0;j--){
      const e=hot[j];if(e.stamp===now)continue;
      e.mesh.geometry=e.low;e.level=0;hot.splice(j,1)
   }
   const cap=light?5:10;
   if(nearCache.size>cap)for(let [k,g] of nearCache){
      if(keep.has(k))continue;
      nearCache.delete(k);g.dispose();if(nearCache.size<=cap)break
   }
 }
 function usage(){
    let memory=0,soft=0;
    for(const set of [shells,nearCache])for(const g of set.values()){
       memory+=g.index.array.byteLength;
       for(let a of Object.values(g.attributes))memory+=a.array.byteLength
    }
    for(let rows of cells.values())soft+=rows.length;
    return {preparing:waiting||!!pending,units:soft,cells:cells.size,shells:shells.size,active:hot.length,
      close:hot.filter(o=>o.level===2).length,cached:nearCache.size,bytes:memory}
 }
 // Return an independent, bottom-centred piece (for example a cushion on
 // a different hotel frame). The parent template can safely be disposed.
 function piece(g,name){
   const list=g.userData.tailoring103.parts;
   const i=list.findIndex(a=>a.name===name);
   if(i<0)throw Error('Unknown upholstery panel '+name);
   const src=list[i],stop=list[i+1],output=new T.BufferGeometry();
   const end=stop?.start??g.attributes.position.count;
   for(const [key,a] of Object.entries(g.attributes)){
      const data=a.array.slice(src.start*a.itemSize,end*a.itemSize);
      output.setAttribute(key,new T.BufferAttribute(data,a.itemSize,a.normalized))
   }
   const index=g.index.array.slice(src.first,stop?.first??g.index.count);
   for(let j=0;j<index.length;j++)index[j]-=src.start;
   output.setIndex(new T.BufferAttribute(index,1));
   output.computeBoundingBox();
   const b=output.boundingBox,p=b.getCenter(new T.Vector3());p.y=b.min.y;
   output.translate(-p.x,-p.y,-p.z);output.computeBoundingSphere();
   output.userData.restOffset=p.toArray();output.name=name;
   return output
 }
 return {geometry:tailor,material:finish,piece,attach,detach,update,usage}
})();

// V10 · Tidal Exchange, the Sea Glass Hotel and the Stone Garden retreat.
// Units are metres. Each district has one world transform, with a separate
// near-detail group. Collision data is built once, independent of render LOD.
const Resort9=(()=>{
 const {model,group,lerp:L,hash}=R8;
 const world9=group('双莓岛 · 中央港与酒店'),ground=1.9,sites=[],hotelRooms=[];
 const byKey={},proximity=[],moving=[],lifts=[],lamps=[],fernSites=[],staffAnchors=[];
 const sq=n=>n*n;
 let seed=436172;
 const random=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const chalk=0xf1e9d8,bone=0xe5d6b9,ash=0xc09b72,tea=0x59463c,sea=0x235455,ink=0x193b40,fern=0x296f54,
       mint=0x6d9c86,copper=0xae8054,gold=0xd0a76a,blue=0x2b576d,iron=0x263b3f,silk=0xf6e8ca,plum=0x903d3b,coral=0xc67051;
 const light=R8.luminous;
 // Supplemental diffuse bounce for the new districts. Daylight fades into
 // artificial light at night. The cadence of a room's soffits is also used
 // for a low-amplitude warm wash on the adjacent slab.
 const blinds={value:Array.from({length:36},()=>new T.Vector2(1,0))};
 function district(base,id,glass=false){
   const t=base.clone(),init=base.onBeforeCompile;
   t.name='九区 · '+id;
   const family=base.customProgramCacheKey();
   t.customProgramCacheKey=()=>family+(glass?'/glazing':'/solid')+'/quarter9-g2';t.userData.islandLight=true;
   t.onBeforeCompile=(q,...args)=>{
     init.call(t,q,...args);
     Object.assign(q.uniforms,{live9:nightMix,shuffle9:{value:lut},hotelOwner10:lightTable10,personal10,skyAtlas10:{value:islandTextures.skyDay}});
     let pre='varying vec3 ptExchange;\n';
     q.vertexShader=pre+q.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
       ptExchange=(modelMatrix*vec4(transformed,1.)).xyz;`);
     q.fragmentShader=pre+'uniform float live9;uniform sampler2D shuffle9;uniform vec4 hotelOwner10;uniform vec2 personal10;uniform sampler2D skyAtlas10;\n'+q.fragmentShader;
     if(glass){
       q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 dirG=normalize(vViewPosition);
         float reflectG=pow(1.-clamp(abs(dot(dirG,normal)),.0,1.),2.5);
         vec3 rayG=inverseTransformDirection(reflect(-dirG,normal),viewMatrix);
         vec3 duskG=mix(vec3(.42,.66,.757),vec3(.246,.261,.287),live9);
         vec2 sphere10=vec2(.5+atan(rayG.x,-rayG.z)*.15915494,.5+asin(clamp(rayG.y,-.999,.999))*.31830989);
         vec3 clouds10=texture2D(skyAtlas10,sphere10).rgb;
         float glaze10=smoothstep(-.142,.103,rayG.y);
         vec3 env10=mix(vec3(.122,.221,.186),mix(duskG,clouds10*(1.-.822*live9),.521),glaze10);
         float stripe10=.94+.061*sin(8.*rayG.y+rayG.x*3.21);
         outgoingLight=mix(outgoingLight,env10*stripe10,.711+.263*reflectG);
         float far10=smoothstep(5.,47.,length(vViewPosition));
         float hotel10=step(194.,abs(ptExchange.x));
         outgoingLight=mix(outgoingLight,vec3(.077,.171,.193),.328*far10*hotel10);
         diffuseColor.a=clamp(diffuseColor.a*.817+reflectG*.54+.307*far10*hotel10,.062,.822);
         #include <opaque_fragment>`);return
     }
     q.fragmentShader=q.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       vec3 v9=ptExchange;
       vec3 n9=inverseTransformDirection(normal,viewMatrix);
       float y9=max(0.,v9.y-1.9);
       vec2 q9=v9.xz;
       bool sea9=v9.x>260.;
       bool rock9=v9.x< -190.;
       bool hotel9=sea9||rock9;
       vec2 local9=sea9?q9-vec2(355.,-578.):rock9?q9-vec2(-255.,-308.):q9;
       float bay9=sea9?4.788:5.;
       bool guest9=false;
       float sw9=1.,drape9=0.;
       vec3 owned10=ptExchange-hotelOwner10.xyz;
       if(hotel9&&abs(owned10.x)<hotelOwner10.w&&owned10.z>-7.31&&owned10.z<7.43&&owned10.y>-.013&&owned10.y<bay9){
         local9=owned10.xz;
         y9=owned10.y;guest9=true;sw9=personal10.x;drape9=personal10.y;
       }
       float d9=max(.0,dot(n9,vec3(.217,.711,.263)));
       float day9=(1.-.833*live9)*(1.-.885*drape9);
       float intensity9=sw9*(.175+.913*live9);
       float filigree9=texture2D(shuffle9,q9*.184+v9.y*.109).g;
       float wash9=exp(-.33*abs(local9.y-7.25));
       float shade9=.901+.155*filigree9;
       float phase9=abs(fract(q9.x*.169+.5)-.5)+abs(fract(q9.y*.18+.5)-.5);
       float spots9=.224+.676*exp(-5.82*phase9);
       vec3 pearl9=diffuseColor.rgb*vec3(1.,.731,.488);
       vec3 amber9=sea9?vec3(1.,.824,.639):vec3(1.,.723,.465);
       float exterior9=v9.y<1.831?.0:1.;
       if(guest9){
         vec2 margin9=vec2((sea9?10.68:8.31)-abs(local9.x),7.171-abs(local9.y));
         float edge9=exp(-2.394*max(.0,min(margin9.x,margin9.y)));
         float occlusion9=1.-.31*edge9-.083*exp(-2.31*max(0.,y9));
         float cove9=exp(-2.18*abs(y9-bay9+.416))*max(.0,1.-2.1*abs(margin9.x-.52));
         float behind9=exp(-2.872*abs(y9-1.604)-1.871*abs(local9.y+2.638)-.428*max(.0,abs(local9.x+2.3)-1.751));
         float lamps9=.06+spots9*.626+.23*wash9+.74*cove9+1.282*behind9;
         float foot9=exp(-.965*max(.0,length(max(vec2(0.),abs(local9-vec2(-2.42,-.563))-vec2(1.513,1.482)))+.3)-3.934*abs(y9));
         reflectedLight.indirectDiffuse=diffuseColor.rgb*(vec3(.038,.044,.051)+day9*vec3(.481,.489,.512)*(.468+d9*.413+wash9*.9)+intensity9*amber9*lamps9)*shade9*occlusion9*(1.-foot9*.49);
         reflectedLight.directDiffuse*=(1.-.931*drape9)*(.357+.269*filigree9);
         reflectedLight.directSpecular*=(1.-.951*drape9)*.578;
       }else{
         vec2 site9=hotel9?local9:q9-vec2(0.,-390.);
         bool north9=site9.y<0.;
         bool west9=site9.x<0.;
         vec2 town9=site9-vec2(west9?(north9?-74.:-70.):72.,north9?-62.:72.);
         float height9=sea9?7.25:rock9?5.:west9?(north9?6.35:7.5):north9?5.67:6.40;
         bool inside9=hotel9?abs(site9.x)<(sea9?68.:53.)&&abs(site9.y)<(sea9?38.:15.3):
              abs(town9.x)<(west9?47.:35.)&&abs(town9.y)<(north9?15.68:21.1);
         float elevation9=hotel9&&y9>=height9?mod(y9-height9,bay9):!west9&&!north9&&y9>6.38?mod(y9,6.4):
              west9&&north9&&y9>6.31?mod(y9-6.334,4.91):y9;
         if(hotel9&&y9>height9-.015)height9=bay9;
         float rhythm9=exp(-2.45*abs(elevation9-1.57));
         float top9=exp(-1.21*abs(elevation9-height9+.55));
         float up9=clamp(n9.y,0.,1.);
         float contact9=1.-.271*exp(-6.84*abs(elevation9))*(1.-up9);
         float span9=exp(-.046*abs(town9.y-14.52));
         float beat9=.42+.58*pow(abs(cos(v9.x*.765)),5.);
         float mood9=.135+.91*live9;
         vec3 ceiling9=(sea9?vec3(.941,.778,.648):vec3(.907,.685,.421))*top9*(.248+.653*beat9);
         vec3 ambient9=reflectedLight.indirectDiffuse;
         if(inside9&&v9.y>1.86){
           vec3 localColor9=(sea9?vec3(1.,.858,.741):vec3(1.,.801,.63))*(.152+.22*rhythm9*beat9+.24*spots9);
           float occl9=.716+.137*up9+.147*span9;
           reflectedLight.indirectDiffuse=(ambient9*(1.-live9*.52)*occl9+diffuseColor.rgb*mood9*(localColor9+ceiling9))*shade9*contact9;
           reflectedLight.directDiffuse*=.83-.536*live9;
           reflectedLight.directSpecular*=.59;
         }else{
           reflectedLight.indirectDiffuse=ambient9*shade9+pearl9*(.032+.046*d9+(.076+intensity9*(.074+.347*spots9))*exterior9);
         }
       }
     `);
   };
   return t
 }
 const stone=district(Haven.stone,'轻石灰岩'),grit=district(R8.travertine,'米白砂岩'),oak=district(R8.oak,'白木'),
       timber=district(R8.ipe,'炭化木'),basalt=district(R8.frameMat,'层理岩'),metal=district(R8.brushed,'青铜'),
       plain=district(R8.plain,'陶瓷'),cloth=district(R8.wool,'软包'),
       glass=district(R8.softGlass,'观景玻璃',true),tint=district(R8.shadedGlass,'防晒镀膜',true);
 const line=0xffdf9b,ivory=0xfff7dc;
 const tailoredLinen103=Upholstery103.material(district(R8.plain,'软包底布'));

 // Contact patches share one geometry across the district. Offset is in
 // world metres, so thin mullions and a broad sofa both soften naturally.
 const contact=[];
 function restShadow(m,x,z,w,d,y,height,kind,angle=0){
   if(['roof','stair','trunk','clerk'].includes(kind)||height<.128||y<-.31)return;
   const s=sin(angle),c=cos(angle);
   const blur=kind==='shoe'?.135:kind==='glass'||kind==='rail'?.242:clamp(.313+.167*min(2.51,height)+min(w,d)*.137,.351,1.579);
   const alpha=kind==='screen'?.172:kind==='shoe'?.474:kind==='glass'?.123:kind==='rail'?.163:kind==='pot'?.548:kind==='wall'?.348:.463;
   const g=kind==='seat'?.044:.006;
   const a=max(.013,w*.5-g),b=max(.013,d*.5-g);
   let base=m.y+y+.008;
   if(base>1.592&&base<1.651)base=1.635;
   if(base>1.648&&base<1.73)base=1.708;
   contact.push([m.x+x,base,m.z+z,s,c,a,b,blur,alpha])
 }
 function restShadows(){
   const geo=new T.BufferGeometry(),xyz=[],offset=[],forms=[],ix=[];
   for(let [x,y,z,s,c,a,b,r,alpha] of contact){
     const first=xyz.length/3;
     for(let i of [-1,1])for(let j of [-1,1]){
       let u=(a+r)*i,v=(b+r)*j;
       xyz.push(x+u*c+v*s,y,z+v*c-u*s);
       offset.push(u,v);
       forms.push(a,b,r,alpha)
     }
     ix.push(first,first+1,first+2,first+1,first+3,first+2)
   }
   contact.length=0;
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(offset,2));
   geo.setAttribute('profile',new T.Float32BufferAttribute(forms,4));
   geo.setIndex(ix);geo.computeBoundingSphere();
   const mat=new T.ShaderMaterial({
     transparent:true,depthWrite:false,
     vertexShader:`attribute vec4 profile;varying vec2 offset;varying vec4 shape;varying float falloff;
       void main(){
         offset=uv;shape=profile;
         vec4 v=modelViewMatrix*vec4(position,1.);
         falloff=1.-smoothstep(43.,106.,-v.z);
         gl_Position=projectionMatrix*v;
       }`,
     fragmentShader:`varying vec2 offset;varying vec4 shape;varying float falloff;
       void main(){
         float d=length(max(abs(offset)-shape.xy,vec2(0.)));
         float t=clamp(1.-d/shape.z,0.,1.);
         float value=t*t*(.74+.26*t)*shape.w*falloff;
         if(value<.008)discard;
         gl_FragColor=vec4(.041,.026,.019,value);
       }`
   });
   const shade=R8.draw(world9,geo,mat,'室内 · 接触阴影',false);shade.renderOrder=-5
 }
 const soft9=new T.BoxGeometry(1,1,1,3,3,3),mini9=new T.SphereGeometry(1,10,8);
 function economical(m){
   const box=m.panel,ball=m.bulb;
   m.panel=(x,y,z,w,h,d,c,mat,r=0,rot=null)=>{
     if(r&&r<.08&&min(w,h,d)<.36){
       return m.primitive(soft9,x,y,z,w,h,d,c,mat,rot,min(r,w*.492,h*.492,d*.492))
     }
     box(x,y,z,w,h,d,c,mat,r,rot)
   };
   m.bulb=(x,y,z,a,b,d,c,mat,rot=null)=>{
     const r=max(a,b,d);
     if(r>=.124&&r<.287)return m.primitive(mini9,x,y,z,a,b,d,c,mat,rot);
     ball(x,y,z,a,b,d,c,mat,rot)
   };
   const bake=m.end;
   m.end=()=>{
     const root=bake();
     for(let cell of root.children){
       const g=cell.geometry;
       if(!g?.attributes.color||!g.attributes.normal)continue;
       for(let key of ['color','normal']){
         const a=g.attributes[key];if(a.normalized)continue;
         const col=key==='color',scale=col?65535:127;
         const b=col?new Uint16Array(a.array.length):new Int8Array(a.array.length);
         for(let i=0;i<b.length;i++)b[i]=Math.round(clamp(a.array[i],col?0:-1,1)*scale);
         g.setAttribute(key,new T.BufferAttribute(b,3,true))
       }
     }
     return root
   };return m
 }


 function lot(title,x,z,y=ground,parent=world9,range=0,cast=true){
   const root=group(title,parent,x,y,z);
   if(range)proximity.push({root,x,y,z,d:range});
   const m=economical(model(root,cast));m.x=x;m.y=y;m.z=z;m.node=root;return m
 }
 function detail(m,label,range=66){
   return lot(label,m.x,m.z,m.y,world9,range,false)
 }
 function geomBlocked(m,x,z,w,d,y,h,kind='wall',angle=0){
   bodyAt(x+m.x,z+m.z,w,d,m.y+y,m.y+y+h,kind,angle/rad);
   restShadow(m,x,z,w,d,y,h,kind,angle)
 }
 function post(m,x,z,h,r=.162,c=iron,mat=metal,y=0,solid=true){
   m.disc(x,y+h*.5,z,r,h,c,mat,12);
   if(solid)geomBlocked(m,x,z,2*r,2*r,y,h,'post')
 }
 function wall(m,x,z,w,d,h,c=chalk,mat=stone,y=0,kind='wall',r=0){
   m.panel(x,y+h*.5,z,w,h,d,c,mat,r);
   geomBlocked(m,x,z,w,d,y,h,kind)
 }
 function deck(m,x,z,w,d,y=0,c=bone,mat=stone,h=.286){
   m.panel(x,y-h*.5,z,w,h,d,c,mat);
   R8.floor(m.x+x,m.z+z,w,d,m.y+y,h)
 }
 function segment(m,a,b,w,y,h,c,mat,solid=false){
   const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5,l=hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
   m.panel(x,y+h*.5,z,w,h,l,c,mat,0,[0,ang,0]);
   if(solid)geomBlocked(m,x,z,w,l+.019,y,h,solid===true?'wall':solid,ang)
 }
 function path(m,points,w,y,h,c,mat,solid=false){
   for(let i=1;i<points.length;i++)segment(m,points[i-1],points[i],w,y,h,c,mat,solid)
 }
 function roundLoop(x,z,w,d,r,n=5){
   let p=[];for(let [i,[a,b]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()){
     let u=x+(w*.5-r)*a,v=z+(d*.5-r)*b;
     for(let j=0;j<=n;j++){let t=(i+j/n)*PI/2;p.push([u+cos(t)*r,v+sin(t)*r])}
   }p.push(p[0]);return p
 }
 function disk(m,x,z,w,d,y,h,r,c,mat){
   const l=roundLoop(x,z,w,d,r,6);
   for(let i=1;i<l.length;i++){
    const a=l[i-1],b=l[i],p=([x,z],dy)=>[x,y+dy,z];
    m.face(p(a,0),p(a,h),p(b,h),p(b,0),c,mat);
    m.face([x,y+h,z],p(b,h),p(a,h),[x,y+h,z],c,mat);
    m.face([x,y,z],p(a,0),p(b,0),[x,y,z],c,mat)
   }
 }
 function windowRun(m,a,b,h,y=0,spacing=3.314,matt=tint,frame=iron,frost=0xc7e3df){
   if(hotelWindowMaterials11.has(matt))return framedRun11(m,a,b,h,y,spacing,matt,frame);
   let n=Math.max(1,Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/spacing));
   segment(m,a,b,.06,y,h,frost,matt,'glass');
   for(let c of [0,h-.131])segment(m,a,b,.143,y+c,.128,frame,metal);
   for(let i=0;i<=n;i++){
     let x=L(a[0],b[0],i/n),z=L(a[1],b[1],i/n);
     m.panel(x,y+h*.5,z,.087,h,.087,frame,metal)
   }
 }
 function rail(m,a,b,h=1.167,y=0,c=copper){
   segment(m,a,b,.067,y,h,0x9fced1,glass,'rail');
   segment(m,a,b,.098,y+h-.061,.067,c,metal);
   segment(m,a,b,.137,y,.109,c,metal);
   let n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/2.606);
   for(let k=0;k<=n;k++)m.panel(L(a[0],b[0],k/n),y+h*.5,L(a[1],b[1],k/n),.034,h,.034,c,metal)
 }
 function halo(m,x,h,z,size,power=.6){
   lamps.push(m.x+x,m.y+h,m.z+z,size,power)
 }
 function lineLamp(m,x,y,z,w,d,col=line){
   m.panel(x,y,z,w,.029,d,col,light)
 }
 function drop(m,x,z,top,len=1.872,r=.271,col=line){
   m.pole([x,top,z],[x,top-len,z],.014,iron,metal,6);
   m.disc(x,top-len-.034,z,r*.447,.092,copper,metal,12);
   m.bulb(x,top-len-r*.697,z,r,r*.813,r,col,light);
   halo(m,x,top-len-r*.72,z,2.269*r,.723)
 }
 function pot(m,x,z,r=.483,y=0,fig=true){
   const u=m.x+x,v=m.z+z;
   nursery.pot(u,m.y+y,v,r,fig?'fig':'palm');
   geomBlocked(m,x,z,r*1.67,r*1.67,y,min(.67,r*1.201),'pot')
 }

 // Low planting in the stone troughs. A single instanced collection with
 // paired blades, a lighter midrib and an occasional red ginger flower.
 function borderPlants(){
   const group9=landscapeGroup('港湾 · 花境');
   const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
   material.name='港湾 · 斑叶';material.userData.islandLight=true;
   material.onBeforeCompile=s=>{
     s.uniforms.tPlant9=waveTime;
     s.vertexShader='uniform float tPlant9;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float sw9=(instanceMatrix[3].x+instanceMatrix[3].z)*.871;
       transformed.x+=.029*pow(max(.0,position.y),1.57)*sin(tPlant9*1.581+sw9+position.x);
       transformed.z+=.017*position.y*cos(tPlant9*.791+sw9+position.z);`)
   };
   const shapes=[];
   for(let kind=0;kind<3;kind++){
     const p=[],c=[],ix=[];
     const tint=new T.Color(),vertex=(x,y,z,hue,s)=>{
       p.push(x,y,z);tint.set(hue).multiplyScalar(s);c.push(tint.r,tint.g,tint.b)
     };
     for(let n=0;n<15;n++){
       const angle=n*2.391+kind*.751,u=cos(angle),v=sin(angle);
       const high=.232+(n%5)*.136+.08*sin(angle*2);
       const spread=(.712-high*.473)*(.94+.22*R8.hash(kind,n));
       const green=[0x476b37,0x3c7548,0x799b38,0x2f633b,0x6e964e][(n+kind)%5];
       for(let j=0;j<=5;j++){
         const t=j/5,stem=t*spread,y=t*(high+.274)-.343*t*t*t;
         const width=.017+sin(PI*t)*(.069+.031*kind);
         const o=p.length/3;
         vertex(stem*u-v*width,y,stem*v+u*width,green,.491+t*.446);
         vertex(stem*u,y+.047*sin(t*PI),stem*v,green,.91+.367*t);
         vertex(stem*u+v*width,y-.021*sin(t*PI),stem*v-u*width,green,.446+.45*t);
         if(j)ix.push(o-3,o-2,o,o-2,o+1,o,o-2,o-1,o+1,o-1,o+2,o+1)
       }
     }
     if(kind===2){
       for(let j=0;j<8;j++){
         let a=j*2.413,x=cos(a)*.047,z=sin(a)*.047,lo=.342+j*.056;
         const o=p.length/3;
         vertex(0,lo,0,0xb84b28,.929);
         vertex(x*1.72-z,lo+.07,z*1.72+x,0xe7662c,1);
         vertex(x*1.921,lo+.184,z*1.921,0xffb946,1);
         vertex(x*1.72+z,lo+.07,z*1.72-x,0xd43221,1.01);
         ix.push(o,o+1,o+2,o,o+2,o+3)
       }
     }
     const g=new T.BufferGeometry();g.name='凤梨叶';
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
     g.setIndex(ix);g.computeVertexNormals();shapes.push(g)
   }
   let i=0;
   for(let [x,y,z,size,rot] of fernSites){
     let k=i%4===0?2:i%2;
     const r=clamp(size*1.403,.665,1.397),pose=new T.Matrix4().makeRotationY(rot).scale(new V(r,r*.829,r));
     pose.setPosition(x,y+.003,z);
     group9.add(shapes[k],material,pose,new T.Color(0xfaf9cf).multiplyScalar(.86+.29*R8.hash(17,i)),0,67,false);
     i++
   }
   group9.finish()
 }


 function garden(m,x,z,w,d,h=.584,y=0,c=tea,mat=timber){
   m.panel(x,y+h*.5,z,w,h,d,c,mat,.054);
   m.panel(x,y+h+.005,z,w-.112,.022,d-.112,0x3b2d1d,plain);
   geomBlocked(m,x,z,w,d,y,h,'planter');
   const long=w>d,n=Math.ceil(max(d,w)/.94);
   for(let i=0;i<n;i++){
     const p=(i+.5)/n-.5;
     const xx=m.x+x+(long?p*w:random(-.19,.19)),zz=m.z+z+(long?random(-.19,.19):p*d);
     fernSites.push([xx,m.y+y+h-.027,zz,random(.519,.91),random(0,TAU),i%4]);
   }
 }
 const labelCache=new Map();
 function sign(m,x,y,z,text,sub,w=3.2,rot=0,base='#19483f',fg='#fff3d5'){
   const id=[text,sub,base,fg].join('|');
   if(!labelCache.has(id)){
     const W=w>3?512:320,H=W/4;
     const t=R8.signTexture(W,H,(p,W,H)=>{
       p.fillStyle=base;p.fillRect(0,0,W,H);
       p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle';
       p.font='600 '+Math.round(H*(sub?.394:.518))+'px "PingFang SC",sans-serif';
       p.fillText(text,W/2,H*(sub?.377:.51),W*.926);
       if(sub){
        p.globalAlpha=.833;p.font='500 '+Math.round(H*.166)+'px Georgia, "PingFang SC", sans-serif';
        p.fillText(sub,W/2,H*.739,W*.928)
       }
     },text);labelCache.set(id,t)
   }
   const card=R8.printOn(m.node,labelCache.get(id),x,y,z,w,w/4,rot,true);
   if(abs(m.x+x)>186)proximity.push({root:card,x:m.x+x,y:m.y+y,z:m.z+z,d:clamp(w*22.7,23,117)});
   return card
 }
 function sculpture(m,x,z,y=0,r=1,c=gold){
   m.disc(x,y+.141,z,r*.796,.282,tea,basalt,28);
   m.disc(x,y+.30,z,r*.789,.035,c,metal,28);
   m.disc(x,y+.4,z,r*.643,.184,bone,stone,28);
   for(let h=0;h<3;h++){
     const turn=h*PI/3;
     const points=[];
     for(let n=0;n<=45;n++){
       let a=TAU*n/45,u=r*cos(a)*.674;
       points.push([x+u*cos(turn)+sin(turn)*.123*r*sin(a*2),y+.51+r*(1.+sin(a)*.994),z+u*sin(turn)-cos(turn)*.123*r*sin(a*2)])
     }
     m.pipe(points,r*.05,h===1?chalk:c,metal,7,48)
   }
   geomBlocked(m,x,z,r*1.53,r*1.53,y,2*r+.51,'sculpture')
 }
 function seat(m,x,z,w,c=chalk,angle=0,y=0,runner=0){
   const c0=cos(angle),s0=sin(angle),A=(u)=>x+u*s0,B=(u)=>z+u*c0;
   const box=(d,h,width,height,depth,tint,mat,r=0)=>m.panel(A(d),y+h,B(d),width,height,depth,tint,mat,r,[0,angle,0]);
   box(-.019,.162,w,.254,.882,tea,timber,.046);
   // Wide rails cradle the pads and block daylight below the backrest.
   box(.049,.292,w-.221,.052,.791,0x715338,timber);
   box(-.392,.427,w-.203,.315,.132,0x6f583f,oak,.027);
   box(-.013,.038,w-.232,.076,.642,0x503f30,timber);
   box(.418,.224,w-.152,.015,.013,0x987959,oak);
   for(let k of [-1,1]){
     m.panel(x+c0*(w*.5-.063)*k,y+.468,z-s0*(w*.5-.063)*k,.165,.452,.791,ash,oak,.069,[0,angle,0])
   }
   Upholstery103.attach(m.node,{x,y,z,width:w,color:c,throw:runner,yaw:angle,
      world:[m.x+x,m.y+y,m.z+z],material:tailoredLinen103});
   geomBlocked(m,x,z,w,.922,y,.901,'seat',angle)
 }

 function bistro(m,x,z,r=.476,y=0){
   m.disc(x,y+.044,z,r*.539,.088,iron,metal,18);
   m.disc(x,y+.427,z,.063,.763,copper,metal,10);
   m.disc(x,y+.781,z,r,.085,bone,stone,24);
   m.disc(x,y+.719,z,r*.909,.043,copper,metal,20);
   geomBlocked(m,x,z,1.836*r,1.836*r,y,.837,'seat')
 }
 function chair(m,x,z,angle=0,y=0){
   for(let i of [-1,1])for(let k of [-1,1]){
     let dx=i*cos(angle)+k*sin(angle),dz=k*cos(angle)-i*sin(angle);
     m.pole([x+dx*.252,y,z+dz*.252],[x+dx*.185,y+.436,z+dz*.185],.021,0x785136,timber,6)
   }
   m.panel(x,y+.451,z,.524,.087,.508,0xd5ad71,oak,.031,[0,angle,0]);
   m.panel(x-.245*sin(angle),y+.761,z-.245*cos(angle),.538,.47,.051,0x466a6b,cloth,.023,[-.104,angle,0]);
   geomBlocked(m,x,z,.576,.576,y,1.006,'seat',angle)
 }

 // Flat-screen hardware. Every payment terminal uses the same island OS.
 const displayTex=R8.canvasTexture(384,232,(c,w,h)=>{
   const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
   rect(0,0,w,h,'#20343b');
   rect(0,0,w,46,'#275351');
   c.font='600 18px "PingFang SC",sans-serif';c.fillStyle='#efe5ca';
   c.fillText('双莓岛    /    GUEST',18,31);
   rect(17,61,227,32,'#335556');rect(255,61,111,152,'#2b6860');
   for(let j=0;j<4;j++){
     rect(22,103+j*29,11,11,j%2?'#f6c675':'#82c695');
     rect(41,104+j*29,88+j%2*37,7,'#bfd2c4');
     rect(206,103+j*29,30,8,'#749e95')
   }
   c.fillStyle='#e9edca';c.font='600 20px "PingFang SC",sans-serif';c.fillText('欢迎',291,102);
   c.font='15px Georgia,serif';c.fillText('Welcome',279,126);
   rect(263,167,95,34,'#d5a151');c.fillStyle='#253e40';c.font='600 15px "PingFang SC",sans-serif';c.fillText('服务台',288,189)
 },'礼宾电子屏');
 function counterFinish(m,x,z,w){
   // Bell, touch terminal with anti-glare hood, room-card tray and cut flowers.
   const B=x-w*.257,F=x+w*.101;
   m.disc(B,1.174,z+.219,.164,.049,0x684d33,metal,19);
   m.disc(B,1.341,z+.218,.031,.037,gold,metal,8);
   m.disc(B,1.365,z+.218,.049,.017,gold,metal,12);
   m.panel(F,1.159,z+.301,.434,.051,.276,0x292d2d,metal,.021);
   m.panel(F,1.217,z+.299,.294,.104,.317,0x3c4a48,metal,.023,[.193,0,0]);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     m.panel(F+(j-1)*.066,1.29-.012*i,z+.202+i*.046,.048,.013,.031,i===3&&j===2?mint:bone,plain)
   }
   for(let i=0;i<4;i++)m.panel(x-w*.087,1.141+i*.008,z-.074,.309,.007,.19,i===3?sea:ivory,plain,0,[0,-.141+i*.02,0]);
   const X=x-w*.393,Z=z-.191;
   m.bulb(X,1.306,Z,.134,.172,.134,0x557f76,plain);
   m.disc(X,1.492,Z,.067,.092,0x44766d,plain,12);
   for(let j=0;j<6;j++){
    const a=j*2.399,xx=X+.157*cos(a),zz=Z+.131*sin(a),y=1.681+.114*cos(j*1.691);
    m.pole([X,1.497,Z],[xx,y,zz],.007,0x4a6032,plain,4);
    m.bulb(xx,y,zz,.053,.071,.063,j%3?0xfee5ba:0xe2946f,plain,[.172,a,.309]);
    m.bulb(xx-.037,y-.087,zz,.029,.081,.017,0x4e723c,plain,[-.187,a,.537])
   }
 }


 // Service panels are physical, local to each station, and carry only the
 // menu for that counter. Wallet and recovery information stays in Life9.
 function serviceFace103(m,key){
   const green='#214f4e',sea='#164c67',brick='#783d36';
   const catalog=Citizen.catalog?.services||civicSpec.services;
   const price=id=>catalog[id].price+' 岛币';
   if(m.x===-101)return [key==='存 取 服 务'?'海湾银行':key,['存入岛币','取出岛币','查看收支明细'],green,'#d2aa67'];
   if(m.x===-51){
     if(key==='行李寄存')return [key,['寄存物品','取回行李','费用 '+price('luggage')],green];
     if(key==='双莓邮局')return [key,['寄出明信片','需要明信片一张','邮资 '+price('post')],brick,'#d89c72'];
     if(key==='旅客中心')return ['旅客指引',['交通换乘','住宿与餐饮','附近服务'],sea];
     return [key,['选择下车站','查看接驳路线','岛内交通'],sea]
   }
   if(m.x===-74){
     if(key==='药房服务')return ['海棠药房',['旅行补给包','日晒护理包','柜台选购'],green];
     if(key==='签到')return ['门诊签到',['前往接待台','住院病房  2F','理疗休整  3F'],green];
     return [key,['短时休养','费用 '+price('hospital'),'到服务台确认'],green]
   }
   if(m.x===68)return key==='日出烘焙'?['日出烘焙',['原麦面包','果酱与甜点','下午茶 '+price('bakery')],brick]:
     [key,['食材与饮品','柜前挑选现货','野餐篮 '+price('market')],green];
   return null
 }
 // All modesty panels and plinths face the local service aisle. The
 // centre stays open for the exit, second player and existing attendants.
 function worktop103(m,x,z,w,key,equipped=false){
    const seaSide=m.x===-51,medical=m.x===-74;
    if(!medical&&!seaSide&&m.x!==-101&&m.x!==68)return;
    const tint=medical?0x659998:key==='双莓邮局'?0x923e32:0x454f56;
    m.panel(x,.044,z,w-.322,.088,1.167,0x454747,metal);
    m.panel(x,.143,z+.637,w-.491,.061,.048,0xb29d72,metal);
    // The left service drawer sits flush below the sales shelf.
    for(let k of [-1,1]){
      const u=x+k*(w*.5-.352);
      m.panel(u,.531,z+.588,.161,.811,.086,0x755d45,oak);
      m.panel(u,.538,z+.648,.053,.721,.056,gold,metal)
    }
    const u=x-.241*w;
    if(!equipped&&m.x!==68&&key!=='药房服务'){
      // Outgoing documents in a shallow spring tray. Bell is in front.
      m.panel(u,1.156,z-.31,.611,.041,.426,0x775742,oak);
      m.panel(u,1.202,z-.498,.598,.114,.038,tint,metal);
      for(let j=0;j<5;j++)m.panel(u,1.184+j*.01,z-.321,.548,.009,.308,j===3?tint:0xf2ead9,plain,0,[0,j*.024,0]);
      m.panel(u,1.234,z-.371,.22,.005,.081,tint,plain);
      HarborStudio103.folded(m,x+.089*w,1.135,z-.267,tint)
    }
    const left=x-w*.355;
    m.panel(left,.565,z+.697,.417,.434,.051,0x504b3e,metal);
    m.panel(left,.566,z+.729,.319,.364,.026,tint,plain);
    for(let j=-1;j<2;j++)m.panel(left,.53+j*.066,z+.748,.187,.014,.014,0xe7d8a8,metal);
    const patch=HarborStudio103.grounding(m.node);
    patch(x,.013,z,w*1.473,2.68);
    for(let j of [-1,1])patch(x+j*.31*w,.012,z,w*.761,2.431);
    patch.end()
 }
 function guide103(m,x,z,title,en,id,face=0){
   const hue=id%2?0x335c5b:0x4f6875;
   const pos=(u,y,v)=>[x+u*cos(face)+v*sin(face),y,z-u*sin(face)+v*cos(face)];
   const B=(u,y,v,w,h,d,c,M)=>m.panel(...pos(u,y,v),w,h,d,c,M,0,[0,face,0]);
   B(0,.068,0,1.164,.136,.583,0x776351,metal);
   B(0,.863,0,1.038,1.612,.231,0xb39d82,oak);
   B(0,1.271,.131,.942,.662,.056,hue,plain);
   sign(m,...pos(0,1.283,.169),title,en,.897,face,'#274e54');
   for(let j=0;j<3;j++){
      const u=(j-1)*.295;
      B(u,.639,.187,.256,.367,.117,[0x71958a,0xe7d4ac,0x9d5d42][j],plain);
      B(u,.712,.251,.19,.077,.016,0xe8e3d3,plain);
      for(let n=0;n<3;n++)B(u,.611-.027*n,.251,.137+n*.013,.009,.015,0x566d69,metal)
   }
   B(0,.482,.261,.957,.147,.055,0xd3aa78,metal);
   B(0,1.689,0,1.078,.063,.26,0x74624f,oak);
   B(0,1.647,.131,.92,.022,.057,0xffe6a8,light);
   geomBlocked(m,x,z,1.167,.593,0,1.723,'sign',face)
 }
 function dayWard103(m,therapy){
   const shade=HarborStudio103.grounding(m.node);
   for(let j=0;j<6;j++){
     const x=-21.754+j*5.56,z=-6.33;
     if(!therapy||j<2){
     shade(x,.009,z,2.584,3.827);
     shade(x-1.53,.011,z-.817,1.481,1.615);
     const u=x-1.711;
     m.panel(u,.934,z-.98,.655,.059,.879,0xe6e1cf,stone);
     if(j%3===0)HarborStudio103.sprig(m,u+.104,.965,z-.826,.719);
     else{
       for(let i=0;i<2;i++)m.panel(u+.107,.999+i*.078,z-.808,.343,.073,.372,i?0xd9c8a5:0xf1eee2,cloth);
       m.panel(u+.099,1.128,z-.821,.251,.027,.284,0x8db7b5,cloth)
     }
     m.panel(x,.877,z+.683,1.206,.058,.416,therapy?0xc6ad85:0x8bb5ab,cloth);
     for(let k of [-1,1]){
        m.panel(x+k*.544,.909,z+.682,.018,.014,.399,0xede6d3,cloth);
        m.panel(x+k*.582,.769,z+.676,.049,.235,.423,therapy?0xc6ad85:0x8bb5ab,cloth)
     }
     }
     const u0=-22.71+j*5.814;
     shade(u0,.009,7.51,3.827,1.884);
     shade(u0,.01,5.996,1.672,1.5)
   }
   // Equipment islands sit between the treadmills. Their rear shelving
   // holds washcloths; the open front has rolled mats and training bands.
   if(therapy){
     for(let j=0;j<2;j++){
       const u=-17.72+5.218*j;
       wall(m,u,.442,1.119,1.179,.901,0x9d8568,oak,0,'shelf');
       m.panel(u,.947,.442,1.179,.102,1.256,0xe4e4d9,stone);
       for(let a=0;a<3;a++){
         m.panel(u,.173+.273*a,1.039,1.044,.241,.026,0x709a94,plain);
         m.panel(u,.203+.273*a,1.063,.232,.027,.049,0xabaca4,metal);
         m.pole([u-.242,1.119+a*.221,.183],[u-.242,1.119+a*.221,.933],.114,[mint,ivory,0x668780][a],cloth,13);
         m.pole([u-.242,1.119+a*.221,.933],[u-.242,1.119+a*.221,.94],.042,0x34605d,cloth,10)
       }
       for(let a=0;a<4;a++){
         const v=u+.119+a*.069;
         m.hoop(v,1.169,.478,.133,.034,a%2?0xb6835e:0x6a9988,plain,'x',14)
       }
       geomBlocked(m,u,.48,1.181,1.256,.886,.817,'shelf');
       shade(u,.017,.463,2.118,2.183)
     }
     for(let k=0;k<3;k++){
        const u=-20.329+k*5.218,Z=1.073;
        shade(u,.016,Z,2.012,4.411);
        for(const s of [-1,1]){
           m.panel(u+s*.588,.382,Z,.123,.074,2.519,0x7c948d,metal);
           for(let j=-5;j<=5;j++)m.panel(u+s*.588,.423,Z+j*.207,.086,.009,.023,0xc3d0c6,plain);
           m.panel(u+s*.543,1.437,Z-.882,.139,.033,.058,s<0?0xb65d47:0x74a379,plain,0,[-.48,0,0]);
           m.pole([u+s*.583,.873,Z-.93],[u+s*.583,.907,Z-.194],.031,0x87958e,metal,7);
           m.pole([u+s*.583,.908,Z-.196],[u+s*.583,1.088,Z-.016],.034,0x87958e,metal,7);
        }
        m.panel(u,.207,Z+1.359,.913,.134,.038,0x293a41,metal);
        for(let j=-7;j<=7;j++)m.panel(u+j*.049,.206,Z+1.38,.021,.084,.017,0x627478,metal)
     }
     for(let j of [-1,1]){
       const u=-15.111+j*4.718;
       m.pole([u,2.981,-1.785],[u,4.482,-1.785],.022,iron,metal,7)
     }
     m.panel(-15.111,3.133,-1.785,10.17,.409,.118,0x486964,metal);
     for(let i=0;i<3;i++)sign(m,-19.042+i*3.911,3.131,-1.716,['01  舒缓','02  匀速','03  轻快'][i],'STEP',1.47,0,'#38635d');
     geomBlocked(m,-15.111,-1.785,10.211,.158,2.912,.46,'sign')
   }
   for(let j=0;j<2;j++){
      const u=10.975+j*2.836;
      HarborStudio103.folded(m,u+.706,.966,-3.333,therapy?0x6b9686:0x6e788c);
      shade(u,.01,-3.447,4.206,2.024)
   }
   shade.end()
 }
 function serviceFoyer103(m){
   const x=m.x,clinic=x===-74,bank=x===-101,shade=HarborStudio103.grounding(m.node);
   if(clinic){
      // A reception landing with two separate guide stations and a
      // sequence of brass inset markers. Neither narrows the central aisle.
      for(const k of [-1,1]){
         guide103(m,3.628*k,4.921,k<0?'门诊指引':'病房探访',k<0?'RECOVERY':'VISITORS',k,k*-.217);
         shade(3.628*k,.011,4.921,2.138,1.331);
         for(let j=0;j<4;j++){
           m.panel(2.489*k,.011,5.772+j*.824,.046,.012,.663,0x567d74,metal)
         }
         disk(m,8.149*k,5.893,5.107,7.023,.002,.008,.617,k>0?0xb8c8c1:0xc1b9a3,cloth);
         for(let j=0;j<2;j++){
           const v=4.14+j*3.517;
           shade(k*8.041,.014,v,2.431,4.467);
           shade(k*6.808,.015,v,1.622,1.574)
         }
      }
      disk(m,0,1.364,6.602,2.349,.001,.009,.413,0x84a79e,cloth);
      for(let j of [-1,1])m.panel(0,.017,1.364+j*1.027,5.867,.006,.048,0xefe5cc,plain);
      // Small handwash units between the public lounge and curtained rooms.
      for(const u of [12.111,-18.037]){
         wall(m,u,-.943,1.532,.766,.863,0x819d96,plain,0,'counter');
         m.panel(u,.907,-.943,1.632,.099,.852,0xe9e6d9,stone);
         basin10(m,u,.957,-.954,.46,.259);
         m.disc(u+.612,1.081,-.852,.087,.229,0x8aa697,plain,10);
         m.panel(u+.564,1.217,-.854,.167,.039,.041,0xc0beb0,metal);
         geomBlocked(m,u,-.941,1.639,.861,.856,.617,'counter')
      }
   }else if(bank){
      for(const s of [-1,1]){
         shade(s*5.896,.019,5.604,3.739,2.067);
         shade(s*5.806,.024,7.231,2.046,1.874);
         for(const k of [-1,1]){
            const X=s*9.318+k*1.142;
            // Receipts and stamped folders underneath a readable divider.
            for(let n=0;n<4;n++){
               m.panel(X+.651,1.12+.012*n,-4.427,.386,.011,.272,n===2?0xaf7048:0xece3cf,cloth)
            }
            m.panel(X+.651,1.171,-4.427,.223,.018,.123,0xb8a47e,plain)
         }
         guide103(m,s*5.116,1.784,s<0?'自助存取':'账户服务',s<0?'SELF SERVICE':'TELLERS',0,-s*.328);
         shade(s*5.116,.025,1.784,2.328,1.331)
      }
   }else{
      for(const [u,v,t,e] of [[-9.061,4.16,'环岛班车','SHUTTLE'],[8.231,4.977,'行李寄存','LEFT LUGGAGE'],[16.957,3.376,'明信片','POSTCARDS']]){
         guide103(m,u,v,t,e,1);
         shade(u,.011,v,2.017,1.157)
      }
      for(const [j,u] of [-13,0,11,21].entries()){
         const w=j===1?5.792:4.107;
         disk(m,u,1.708,w,2.132,.001,.009,.363,[0x799d96,0x688e86,0xbea179,0xb0765d][j],cloth);
         for(let t of [-1,1])m.panel(u,.015,1.708+t*.901,w-.458,.007,.043,0xe0d9c7,plain);
      }
      for(const [u,w] of [[11,7.109],[21,7.623]]){
         m.panel(u,.117,-7.41,w+.091,.234,.951,0x635d4f,metal);
         m.panel(u,3.452,-7.41,w+.126,.119,.954,0xb8ac8e,oak);
         m.panel(u,3.373,-6.932,w+.066,.04,.052,0xffe3ae,light);
         for(const k of [-1,1])m.panel(u+k*w*.5,1.796,-7.407,.092,3.336,.883,0x74614a,oak);
         shade(u,.014,-7.41,w*1.382,2.041)
      }
   }
   shade.end()
 }

 function baggage103(m){
    // The wheels, straps and rails are separate so the stored bags read
    // correctly through the rear of the concourse, including in profile.
    const shade=HarborStudio103.grounding(m.node);
    for(let i=0;i<4;i++){
       const x=13.82-i*.716,z=-9.253,r=[0x986949,0x486e73,0xe1b883,0x445564][i];
       m.panel(x,.516,z,.622,.839,.453,r,cloth,.042);
       for(let k of [-1,1]){
          m.pole([x+.208*k,.069,z+.035],[x+.208*k,.069,z+.129],.067,0x313c3d,metal,8);
          m.pole([x+.208*k,.069,z-.132],[x+.208*k,.069,z-.041],.067,0x313c3d,metal,8);
          m.panel(x+.176*k,.514,z-.232,.051,.81,.017,0xc4b79e,cloth);
          m.pole([x+.136*k,.904,z],[x+.136*k,1.229,z],.019,0xadaca2,metal,6)
       }
       m.panel(x,1.223,z,.32,.054,.068,iron,plain);
       m.panel(x+.149,1.114,z-.052,.146,.188,.018,0xeddab4,plain);
       geomBlocked(m,x,z,.637,.482,0,1.262,'luggage');
       shade(x,.008,z,.991,.911)
    }
    // A row of envelopes with overlapping flaps on the postal counter.
    for(let i=0;i<4;i++){
       const x=22.862,z=-.368;
       m.panel(x,1.142+.017*i,z,.413,.015,.254,i===3?0xd0e0d7:0xf3ebdb,plain,0,[0,.1*i,0])
    }
    m.panel(22.992,1.205,-.444,.062,.008,.088,0xa94b41,plain);
    for(let x of [-13,0,11,21]){
       for(let k of [-1,1]){
         const u=x+k*(x===0?2.917:1.946);
         // Tablet-sized clear card rack, with a weighted base.
         if(k<0)continue;
         m.panel(u,1.153,-.953,.448,.043,.212,0x8e7954,metal);
         m.panel(u,1.344,-.989,.398,.361,.024,0xc3d3d5,glass,0,[-.186,0,0]);
         m.panel(u,1.298,-.937,.347,.237,.019,0xf2e7c7,plain,0,[-.186,0,0]);
         m.panel(u,1.347,-.926,.242,.038,.011,0x3d7577,plain,0,[-.186,0,0]);
       }
    }
    shade.end()
 }
 function pharmacy103(m){
    const shade=HarborStudio103.grounding(m.node);
    for(let s of [-1,1]){
      const x=26+s*5.586;
      shade(x,.012,4.478,4.484,1.664);
      m.panel(x,.118,4.488,3.29,.218,.718,0x68826e,metal);
      for(const k of [-1,1]){
        m.panel(x+k*1.601,1.502,4.48,.072,2.823,.71,0xaf976a,oak)
      }
      m.panel(x,2.702,4.842,3.206,.431,.053,0x37584d,metal);
      sign(m,x,2.685,4.885,s<0?'旅行急用':'海滩补给',s<0?'TRAVEL':'SUN CARE',1.473,0,'#37584d');
    }
    const x=22.711,z=-3.147;
    wall(m,x,z,1.208,.879,.864,0x639487,plain,0,'cabinet');
    m.panel(x,.891,z,1.287,.072,.941,0xe7e0cd,stone);
    for(let j=0;j<3;j++){
       m.panel(x,.179+j*.278,z+.446,1.139,.251,.043,0xedecdd,plain);
       m.panel(x,.184+j*.278,z+.481,.269,.062,.038,0x97ab9d,metal)
    }
    HarborStudio103.folded(m,x-.284,.927,z,0x476d6a);
    for(let j=0;j<4;j++){
      m.panel(x+.279,.975+j*.092,z,.416,.087,.428,0xd9ceaa,plain);
      m.panel(x+.279,.974+j*.092,z+.219,.181,.045,.017,0x8ba29c,plain)
    }
    geomBlocked(m,x,z,1.289,.945,.863,.51,'shelf');
    shade(x,.01,z,2.577,1.723);
    shade.end()
 }
 function bakeFinish103(m){
    const x=23.176,z=1.509;
    // Tray return with actual stacked sheet pans, linen bags and tongs.
    wall(m,x,z,2.055,.992,.819,0x826552,oak,0,'shelf');
    m.panel(x,.858,z,2.147,.084,1.09,0xd8c5a1,stone);
    for(let n=0;n<6;n++){
       m.panel(x-.372,.933+n*.043,z,.938,.039,.64,0x8c9c92,metal);
       m.panel(x-.372,.951+n*.043,z+.285,.943,.038,.03,0xccb37b,metal);
    }
    for(let k of [-1,1])m.pole([x+.192,1.093,z-.056],[x+.662+k*.09,1.099,z+.17],.017,0xb2ae9f,metal,6);
    m.panel(x+.427,.986,z,.568,.179,.441,0x6a4b33,oak);
    m.panel(x+.427,1.078,z,.51,.026,.407,0xd7c8aa,cloth);
    geomBlocked(m,x,z,2.151,1.094,.813,.418,'counter');
    sign(m,x,.457,z+.503,'自取托盘','TRAYS',1.319,0,'#70503e');
    const shade=HarborStudio103.grounding(m.node);
    shade(x,.011,z,3.856,2.192);shade(32.144,.011,1.344,5.715,2.264);
    for(const s of [-1,1]){
       const u=27.96+s*4.24;
       shade(u,.01,6.677,2.348,1.521);
       for(let k of [-1,1])shade(u+.984*k,.01,6.677,1.093,1.173)
    }
    shade.end()
 }

 function station103(m,x,z,base,key){
   const data=serviceFace103(m,key);if(!data)return false;
   const c=m.x===-101?0x566461:0x60747a;
   m.panel(x,base+.021,z,.321,.041,.235,c,metal);
   m.panel(x,base+.194,z-.032,.075,.308,.083,0xabab9d,metal);
   m.panel(x,base+.403,z,.622,.398,.057,0x293b40,metal,0,[-.129,0,0]);
   m.panel(x,base+.394,z-.047,.386,.231,.05,0xabb5af,metal);
   HarborStudio103.screen(m.node,data,x,base+.407,z+.033,.571,.335,0,-.129);
   m.panel(x,base+.018,z+.198,.311,.033,.121,c,metal);
   for(let j=0;j<4;j++)for(let k=0;k<9;k++)
      m.panel(x+(k-4)*.031,base+.036,z+.163+j*.024,.027,.007,.019,k===8&&j===3?mint:0xcfd5c9,plain);
   m.panel(x+.221,base+.024,z+.168,.071,.048,.105,0xc7ccc7,plain);
   m.pipe([[x-.038,base+.412,z-.086],[x-.089,base+.083,z-.148],[x-.161,base+.023,z-.117]],.009,iron,plain,4,6);
   geomBlocked(m,x,z,.625,.121,base,.616,'equipment');
   return true
 }
 function wayScreen103(m,x,z,key){
    HarborStudio103.screen(m.node,serviceFace103(m,key),x,1.531,z+.209,.692,.448,0,-.296);
    m.panel(x,1.135,z+.321,.526,.06,.124,0x4b5a5a,metal);
    m.panel(x-.074,1.173,z+.321,.289,.013,.069,0x262f30,plain);
    m.panel(x+.19,1.174,z+.313,.048,.013,.021,mint,litTrim10);
    for(let k of [-1,1])m.panel(x+.348*k,.861,z+.29,.019,.872,.046,0xb4bbaf,metal);
    m.panel(x,.103,z,.812,.139,.667,0x45575b,metal)
 }
 function vignette103(m,x,y,z,w,id,a=0){
    const h=w*.656,c=cos(a),s=sin(a);
    m.panel(x,y,z,w,h,.136,0x7f6951,oak,0,[0,a,0]);
    m.panel(x+.074*s,y,z+.074*c,w-.092,h-.092,.019,0xf1ead9,plain,0,[0,a,0]);
    HarborStudio103.art(m.node,x+.087*s,y,z+.087*c,w-.259,h-.239,id,a);
    const u=x+.232*s,v=z+.232*c;
    m.panel(u,y+h*.5+.136,v,w*.657,.071,.132,0x667572,metal,0,[0,a,0]);
    m.panel(u,y+h*.5+.093,v,w*.624,.018,.114,line,light,0,[0,a,0]);
    for(let k of [-1,1])m.pole([x+k*c*w*.232,y+h*.5-.061,z-k*s*w*.232],
      [u+k*c*w*.232,y+h*.5+.135,v-k*s*w*.232],.019,iron,metal,6)
 }
 function return103(m,x,z,d,h,c,open=false){
   // Slatted oak on a stone seat and frosted glass above eye level.
   wall(m,x,z,.278,d,.541,c,stone);
   const a=z-d*.5,b=z+d*.5;
   for(let v of [a+.063,b-.063]){
      m.panel(x,h*.5,v,.196,h,.117,0x5f746d,metal);
      geomBlocked(m,x,v,.191,.117,.538,h-.538,'wall')
   }
   m.panel(x,h-.083,z,.208,.166,d,0xb69a73,oak);
   if(open){
     const n=Math.ceil(d/.157);
     for(let k=0;k<n;k++)m.panel(x,.53+(h-.612)/2,a+d*(k+.5)/n,.162,h-.61,.061,0xb69672,oak,0,[0,.351,0])
   }else{
     m.panel(x,.551+(h-.701)*.5,z,.04,h-.702,d-.14,0x95b7bb,glass);
     m.panel(x,1.284,z,.082,1.223,d-.171,c,plain);
     m.panel(x,1.859,z,.105,.039,d-.168,0xb59661,metal);
     m.panel(x,.624,z,.106,.051,d-.158,0xb59661,metal)
   }
   geomBlocked(m,x,z,.187,d,.533,h-.522,'wall')
 }
 function bayLight103(m,x,z,w,d,H,drop,color){
   const top=H-drop;
   for(const k of [-1,1])for(const j of [-1,1])m.pole([x+k*w*.346,H,z+j*d*.292],[x+k*w*.346,top-.041,z+j*d*.292],.016,iron,metal,5);
   disk(m,x,z,w,d,top-.202,.196,.546,color,stone);
   disk(m,x,z,w-.218,d-.21,top-.237,.049,.479,0xe6e4d9,plain);
   for(let k of [-1,1])lineLamp(m,x,top-.268,z+k*d*.328,w-.828,.076,ivory);
   geomBlocked(m,x,z,w,d,top-.283,.287,'roof')
 }
 function accountBays103(m){
   for(const sign0 of [-1,1]){
      const x=sign0*9.318,z=-4.096;
      bayLight103(m,x,z+.068,5.51,3.237,7.476,3.707,0xcec2ac);
      // A private document rest and two individual service stations.
      for(let k of [-1,1]){
        return103(m,x+2.587*k,-3.871,2.637,3.538,0x88a39d,k===sign0);
        const u=x+1.142*k;
        m.panel(u-.68,1.13,z+.091,.556,.023,.618,0x46625e,cloth);
        m.panel(u-.707,1.156,z+.09,.336,.021,.461,ivory,plain);
        for(let j=0;j<6;j++)m.panel(u-.737,1.168,z-.037+j*.044,.249-.009*(j%3),.003,.004,0x719491,plain);
        m.pole([u-.471,1.163,z-.031],[u-.491,1.163,z+.275],.009,copper,metal,6);
        m.panel(u+.58,1.179,z+.133,.32,.116,.489,0x1e4946,metal);
        m.panel(u+.58,1.247,z+.134,.251,.021,.373,0x4b585d,plain);
        for(let a=0;a<3;a++)for(let j=0;j<4;j++)
           m.panel(u+.58+.066*(a-1),1.269,z+.021+j*.071,.051,.017,.047,j===3?[coral,gold,mint][a]:bone,plain)
      }
      m.panel(x,1.555,z,.056,.875,1.243,0x8ab9be,glass);
      m.panel(x,2.003,z,.067,.047,1.252,copper,metal);
      geomBlocked(m,x,z,.065,1.245,1.114,.906,'glass');
      // Frosted screens separate account operations from public waiting.
      return103(m,sign0*9.556,3.512,2.803,2.189,0x839c9b);
      for(const t of [-1,1]){
         const u=sign0*(8.417+(t+1)*1.1415);
         m.panel(u,1.314,-.332,1.287,2.625,.202,0x43625c,plain);
         m.panel(u,2.628,-.207,1.373,.113,.288,0x927557,oak);
         m.panel(u,2.559,-.191,1.136,.021,.141,0xffedc9,light);
         geomBlocked(m,u,-.318,1.295,.217,0,2.689,'wall')
      }
      for(let j=0;j<6;j++){
         const u=sign0*(11.297+.117*j);
         m.panel(u,1.394,-.303,.066,2.782,.198,0xa38361,oak)
      }
      geomBlocked(m,sign0*11.593,-.302,.672,.197,0,2.791,'screen');
      vignette103(m,sign0*5.138,3.703,-8.59,2.576,sign0>0?2:3);
      sign(m,x,2.197,-4.857,sign0>0?'04　/　05':'02　/　03','COUNTER',1.582,0,'#35534e')
   }
 }

 function rehab103(m,u,Z,k){
   const belt=group('步态练习 · 踏带',m.node,u,0,Z),modelB=model(belt,false);
   for(let j=0;j<9;j++)modelB.panel(0,.393,.979-j*.258,.817,.021,.013,0x879e98,plain);
   modelB.end();
   const map=R8.canvasTexture(384,196,()=>{},'步态练习 · 节奏');
   const tint=['#28676a','#395573','#824e3d'][k],speed=[1.28,1.047,.833][k],goal=10;
   const draw=(hits=-1,fraction=0)=>{
      const c=map.image.getContext('2d'),{ink}=HarborStudio103;
      c.fillStyle=tint;c.fillRect(0,0,384,196);
      ink(c,'步频练习    '+['舒缓','匀速','轻快'][k],21,42,24,'#ffdb9c');
      ink(c,hits<0?'走到踏带后方开始':hits===goal?'完成本组':hits+' / '+goal+'  步',23,107,36,'#fffdf0',348,600);
      c.fillStyle='#547878';c.fillRect(24,143,336,12);
      c.fillStyle='#f8ca75';c.fillRect(140,136,104,26);
      if(hits>=0){c.fillStyle='#fff9e7';c.fillRect(19+fraction*336,127,10,44)}
      map.needsUpdate=true
   };
   draw();R8.printOn(m.node,map,u,1.531,Z-.872,.619,.303,0,true,-.48);
   actionAt(m.x+u,m.y,m.z+Z+1.971,1.153,'步频练习 · '+['舒缓','匀速','轻快'][k],()=>{
     let count=0,t=0,beat=-1,feedback='指针进入金色区域时按空格',old=-1;
     const leave=()=>Trips.leave(true);
     const s={kind:'rest9',title:'双莓医院 · 步频练习',buttons:[
       ['Space','踏步',()=>{
          if(count===goal)return;
          const n=Math.floor(t),f=t-n;
          if(n===beat)return;
          beat=n;
          if(abs(f-.5)<.155){count++;feedback=count===goal?'本组完成，可以再练一次':'节奏合拍'}
          else feedback=f<.5?'下一步稍晚些':'下一步稍早些';
          old=-1
       }],['KeyQ','重新开始',()=>{count=0;t=0;beat=-1;feedback='重新开始';old=-1}],
       ['KeyR','休养服务',()=>{leave();service('hospital')}],['KeyE','离开',leave,'main']
     ]};
     s.tick=dt=>{
        if(count<goal)t+=dt/speed;
        belt.position.z=.258*(t%1);
        const q=Math.floor((t%1)*25);
        if(old!==q){draw(count,t%1);old=q}
        Trips.status('已完成 '+count+' / '+goal+' 步',feedback)
     };
     s.lens=()=>Trips.camera(m.x+u,m.y+1.835,m.z+Z+.203,s.pan,-.459+s.tilt,53);
     s.free=()=>{belt.position.z=0;draw()};
     Trips.begin(s)
   },.628)
 }
 function ward103(m,therapy){
   // Separate the promenade and family seating from the treatment bays.
   // Short screens keep paths open at both ends and through the centre.
   for(const k of [-1,1]){
     const X=-4+12.869*k;
     const u=X+3.816*k;
     return103(m,u,6.331,3.442,2.167,therapy?0xbeb69d:0xa9c2bd,true);
     bayLight103(m,X,6.912,6.117,3.426,4.411,.873,0xe2dfd3);
     for(let j=0;j<4;j++)m.panel(X-2.277+j*1.535,.012,8.618,1.486,.017,.075,0x71948c,stone)
   }
   for(let i=0;i<3;i++){
     const u=-20.226+8.535*i;
     vignette103(m,u,2.214,-17.204,3.76,therapy?i+1:12+i)
   }
   for(let i=0;i<6;i++){
     const u=-22.71+i*5.814;
     const title=therapy?'训练后休息':'家属休息';
     actionAt(m.x+u+1.133,m.y,m.z+6.397,1.117,title+' · 窗边座位',()=>seatPause(m.x+u,m.y+1.306,m.z+7.427,.173,-.123,title),.487)
   }
   if(!therapy){
     for(let i=0;i<3;i++){
       const x=-20.354+i*5.144;
       wall(m,x,1.121,3.996,.648,.935,i===1?0xc6ae8d:0xcbdbd1,oak,0,'shelf');
       m.panel(x,.955,1.121,4.071,.059,.687,0xe4e3d4,alabaster10);
       m.panel(x,1.038,.829,4.056,.184,.07,0xa49982,oak);
       for(let j=0;j<6;j++){
          const u=x-1.667+.655*j;
          m.panel(u,.483,1.456,.619,.791,.034,0x93aca4,plain);
          m.panel(u,.667,1.491,.227,.021,.031,gold,metal);
          if(j<2){
            for(let k=0;k<3;k++)m.panel(u,1.043+.128*k,1.145,.498,.122,.415,k===1?0xb5cdc7:0xf3eddf,cloth)
          }else if(j===4){
            m.disc(u,1.189,1.144,.111,.403,0x739c93,plain,12);
            m.disc(u,1.413,1.144,.101,.059,copper,metal,9)
          }else Haven.book(m,u,.991,1.113,.351,.263,0x437978,j*.041)
       }
       sign(m,x,.475,1.484,['布草','随行读物','访客用品'][i],'DAY WARD',1.382,0,'#38625b');
       geomBlocked(m,x,1.119,4.077,.69,.93,.526,'shelf')
     }
   }
 }
 function receptionCare103(m){
   for(const side of [-1,1]){
     const x=8.041*side;
     return103(m,side*9.833,5.761,6.443,2.443,0x9ebbb5);
     bayLight103(m,x,5.614,4.657,7.383,5.84,2.172,0xe1dfd2);
     for(let j=0;j<4;j++){
       m.panel(x,3.361,3.695+j*1.257,3.983,.071,.071,0xb5a285,oak)
     }
     m.panel(side*4.697,.012,4.113,.112,.012,8.341,side>0?0x45958b:0x9e734b,stone)
   }
   sign(m,-5.381,3.032,1.734,'←  休养区','RECOVERY',2.201,0,'#7e553a');
   sign(m,5.394,3.036,1.734,'电梯  →','LIFT  /  2 – 3',2.201,0,'#286659');
   for(const side of [-1,1]){
     m.panel(side*5.39,3.032,1.676,2.296,.674,.096,0x3a645f,metal);
     for(let j of [-1,1])m.pole([side*5.39+j*.879,3.327,1.676],[side*5.39+j*.879,5.912,1.676],.012,iron,metal,6)
   }
   // Daylight at the eastern waiting strip, with a local reading library.
   vignette103(m,13.924,2.47,-17.18,4.127,1);
   for(const k of [-1,1]){
      const x=12.831+k*1.332;
      seat(m,x,8.718,2.434,0x9abbb3,PI);
      actionAt(m.x+x,m.y,m.z+7.478,1.063,'门诊等候 · 休息',()=>seatPause(m.x+x,m.y+1.341,m.z+8.701,0,-.073,'门诊等候'),.512)
   }
 }
 function supply103(m){
   for(const k of [-1,1]){
     const X=26+5.586*k;
     for(let i=0;i<4;i++){
        m.panel(X+(.5+i-2)*.79,2.903,4.51,.728,.046,.685,0xb3c7b9,stone);
     }
     bayLight103(m,X,4.601,3.456,1.57,5.092,1.314,0x7d9b8b);
   }
   for(let i=0;i<3;i++)m.panel(26,.01,6.55+i*.119,3.7-i*.16,.011,.031,0x87a79a,stone);
   m.panel(26,.01,7.032,3.817,.011,.046,0x87a79a,stone)
 }

 function monitor(m,x,z,base=1.089,c=iron,key='礼宾服务'){
   if(station103(m,x,z,base,key))return;
   m.panel(x,base+.023,z,.354,.035,.276,c,metal);
   m.panel(x,base+.161,z,.066,.27,.043,c,metal);
   m.panel(x,base+.437,z,.688,.447,.055,c,metal,.024);
   m.panel(x,base+.439,z+.033,.639,.385,.014,0x2b505a,plain);
   R8.printOn(m.node,displayTex,x,base+.438,z+.046,.631,.378);
   m.panel(x,base+.048,z+.264,.43,.027,.14,iron,plain)
 }
 function reception(m,x,z,w,key,sub,bc=tea,face=bone){
   const mat=bc===tea?timber:plain;
   staffAnchors.push({x:m.x+x,y:m.y,z:m.z+z-1.228,desk:sub});
   geomBlocked(m,x,z-1.228,.449,.457,.02,1.739,'clerk');
   disk(m,x,z,w,1.31,.019,1.032,.265,bc,mat);
   disk(m,x,z,w+.141,1.442,1.034,.099,.246,face,stone);
   m.panel(x,.916,z+.664,w-.53,.027,.024,line,light);
   let n=Math.round(w/.161);
   for(let i=0;i<n-2;i++)m.panel(x-(n-3)*.077+i*.154,.441,z+.656,.017,.707,.032,copper,metal);
   m.panel(x,.567,z+.685,min(w*.73,2.087),.574,.087,copper,metal);
   sign(m,x,.562,z+.733,key,sub,min(w*.69,1.976),0,'#1a3f41');
   monitor(m,x+w*.273,z-.137,1.133,iron,key);
   const equipped=ServiceCounter42.install(m,x,z,sub,1.133,{plain,metal,oak,cloth,glass},HarborStudio103.grounding);
   if(!equipped)counterFinish(m,x,z,w);
   worktop103(m,x,z,w,key,equipped);
   if(!equipped){
     m.disc(x-w*.257,1.17,z+.22,.132,.078,copper,metal,18);
     m.bulb(x-w*.257,1.249,z+.22,.097,.081,.097,0xa58a69,metal)
   }
   geomBlocked(m,x,z,w+.109,1.43,0,1.128,'counter')
 }
 function register(id,title,x,z,desc,y=ground,display=null){
   let record={id,title,x,y,z,yaw:0,pitch:-.09,desc};
   sites.push(record);byKey[id]=record;Trips.point(id,title,x,y,z,0,-.09,desc,4.36);
   if(display)actionAt(x,y,z-.64,2.881,title+' · 柜台选购',()=>partial9.shopfront?.browse(display),.583,()=>P.z>=z-1.71);
   else actionAt(x,y,z-.64,2.881,'服务 · '+title,()=>service(id),.583)
 }
 function actionAt(x,y,z,r,label,fn,priority=.4,when=()=>true){
   return R8.action(x,y,z,r,label,fn,()=>abs(P.y-y)<1.818&&when(),priority)
 }
 function service(id){Life9.service(id)}
 function seatPause(x,y,z,yaw,pitch,title){
   const s={kind:'rest9',title,pad:true,exit:{...P},buttons:[
    ['KeyE','起身',()=>Trips.leave(true),'main'],
    ['Space','拍照',()=>Trips.snapshot(title)]]};
   s.tick=(dt,j)=>{s.pan+=j.h*dt;s.tilt=clamp(s.tilt+j.v*dt,-.92,1.121);Trips.status(title,touchMode?'滑动环顾 · 轻点起身':'拖动环顾 · 空格拍照，按 E 起身')};
   s.lens=t=>Trips.camera(x,y+.006*sin(t*1.89),z,yaw+s.pan,pitch+s.tilt,62);
   Trips.begin(s)
 }
 function travelTo(x,y,z,yaw=0,pitch=-.071){
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();
   const p=safeSite(x,z,y,false,1.95,state.peer);
   if(!p||abs(p.y-y)>.35){toast('请让出电梯门口，再试一次。');return false}
   clearKeys();stopMotion();state.ride=null;
   place(p.x,p.z,yaw,pitch,p.y);miniTime=-1000;optics.reset();return true
 }
 function storefront(m,a,b,z,h,doors,mat=tint,trim=iron,y=0,color9=0xbdd9d3){
   let start=a;
   for(let [cx,width] of [...doors,[b,0]]){
    if(cx-width/2-start>.097)windowRun(m,[start,z],[cx-width/2,z],h,y,3.217,mat,trim,color9);
    if(width>0){
     for(let p of [-1,1]){
       let x=cx+p*(width/2+.079);
       m.panel(x,y+h*.5,z,.152,h,.189,trim,metal);
       m.panel(x,y+1.249,z+.101,.024,2.449,.04,line,light)
     }
     if(h>3.55){
      m.panel(cx,y+3.29,z,width+.152,.243,.271,trim,metal);
      if(hotelWindowMaterials11.has(mat)){
        const a=cx-width*.5,b=cx+width*.5;
        m.face([a,y+3.412,z],[b,y+3.412,z],[b,y+h,z],[a,y+h,z],0xc5ded8,mat)
      }else m.panel(cx,y+3.412+(h-3.412)*.5,z,width,h-3.412,.037,0xc5ded8,tint);
      geomBlocked(m,cx,z,width,.159,y+3.17,h-3.17,'ceiling')
     }
    }
    start=cx+width/2
   }
 }
 function elevator(m,id,x,z,y,out=true){
   const wallC=0xb39c74;
   m.panel(x,1.716,z,3.361,3.417,.436,iron,metal,.048);
   for(let k of [-1,1]){
     m.panel(x+k*.653,1.459,z+.248,1.29,2.923,.078,wallC,metal,.013);
     m.panel(x+k*1.391,1.507,z+.291,.039,2.998,.037,ivory,light)
   }
   m.panel(x+1.56,1.327,z+.287,.108,.414,.041,0x2a4344,metal,.013);
   for(let t of [-1,1])m.disc(x+1.59,1.321+.094*t,z+.317,.022,.014,line,light,7);
   liftLabel10(m,id,x,z);
   geomBlocked(m,x,z,3.461,.559,0,3.492);
   const dest={x:m.x+x,y:m.y,z:m.z+z+1.997,yaw:PI,pitch:-.034};
   lifts.push({id,...dest});
   actionAt(dest.x,dest.y,dest.z-.665,2.736,'乘梯 · 选择楼层',()=>lift(id),.703);
   return dest
 }

 // A bent, suspended louvre and soffit lining. The timber bays cast real
 // shadows while the interior receives reflected light from the stone apron.
 function canopy(m,x,z,y,w,d,depth=.338,body=chalk,slat=ash,lamps=true){
   disk(m,x,z,w,d,y,depth,min(d*.38,2.52),body,grit);
   m.panel(x,y-.05,z,w-1.01,.102,d-.645,slat,oak);
   geomBlocked(m,x,z,w,d,y-.146,depth+.146,'roof');
   if(lamps){
    for(let k of [-1,1])lineLamp(m,x,y-.116,z+k*(d*.5-.562),w-2.41,.048);
    const n=Math.ceil((w-1.757)/.487);
    for(let i=0;i<n;i++){
     let X=x+(i/(n-1)-.5)*(w-2.15);
     m.panel(X,y-.12,z,.055,.068,d-1.611,i%9===4?line:slat,i%9===4?light:timber)
    }
   }
 }
 function cove(m,x,z,w,d,h=5.1,base=0){
   const points=roundLoop(x,z,w,d,.762,5);
   path(m,points,.184,base+h-.146,.193,0x735741,metal);
   path(m,points,.073,base+h-.157,.027,line,light);
   for(let k of [-1,1])for(let j of [-1,1])halo(m,x+w*k*.428,h+base-.177,z+d*j*.452,2.066,.343)
 }
 function brand(m,x,y,z,title,sub,w,base,inkC='#ffedc6'){
   m.panel(x,y,z,w+.132,w/4+.145,.184,0x8f785c,metal,.041);
   sign(m,x,y,z+.101,title,sub,w,0,base,inkC)
 }
 function wallCross(m,x,y,z,r,c=0x7dd7cb){
   m.panel(x,y,z,r*.327,r,.127,c,light,.044);
   m.panel(x,y,z+.006,r,r*.327,.131,c,light,.044)
 }
 function lightingPlan(m,x,z,w,d,h,y=0){
   const n=Math.ceil(w/3.98);
   for(let j=0;j<n;j++)lineLamp(m,x+((j+.5)/n-.5)*w,y+h-.24,z,.076,d);
   cove(m,x,z,w+1.689,d+1.072,h-.158,y)
 }
 function cabinShell(m,x,z,w,d,h,doorX=0,doorWidth=4.1,frame=iron,mat=tint){
   wall(m,x,z-d/2,w,.341,h,chalk,stone);
   for(let k of [-1,1])windowRun(m,[x+k*w/2,z+d/2],[x+k*w/2,z-d/2],h,0,3.131,mat,frame);
   storefront(m,x-w/2,x+w/2,z+d/2,h,[[doorX,doorWidth]],mat,frame);
   for(let k of [-1,1])for(let i of [-1,1])post(m,x+(w/2-.067)*k,z+i*(d/2-.1),h,.181,frame,metal)
 }
 function kiosk(m,x,z,code='01',pal=sea){
   // An inset LCD housing on a narrow neck. A full-height cabinet
   // would cover the lower two choices from a child's eye level.
   m.panel(x,.525,z,.751,1.051,.581,pal,metal,.051);
   m.panel(x,1.192,z-.109,.563,.466,.26,pal,metal);
   m.panel(x,1.089,z+.078,.773,.083,.431,0x5d6a69,metal);
   m.panel(x,1.029,z+.309,.402,.107,.021,0x30423e,metal);
   m.panel(x,1.487,z+.109,.856,.723,.151,iron,metal,.042,[-.296,0,0]);
   m.panel(x,1.516,z+.193,.735,.614,.018,0xb8d8ce,plain,.009,[-.296,0,0]);
   wayScreen103(m,x,z,code);
   m.panel(x,.982,z+.306,.363,.057,.041,0x302720,plain);
   m.panel(x,1.027,z+.33,.324,.011,.012,line,light);
   geomBlocked(m,x,z,.834,.753,0,1.864,'counter')
 }
 // Shopfront10 owns product meshes, price cards, selection and the ledger.
 // A section is addressed from its customer side, even on a two-sided aisle.
 function display10(m,id,name,x,z,goods,a=0){
   partial9.shopfront?.register({id,name,x:m.x+x,y:m.y,z:m.z+z,a,goods});
   return id
 }
 function pick10(m,id,name,x,z,range,face=0){
   const d=sin(face),c=cos(face);
   actionAt(m.x+x,m.y,m.z+z,range,name+' · 挑选',()=>partial9.shopfront?.browse(id),.53,
     ()=>d*(P.x-m.x-x)+c*(P.z-m.z-z)>-1.025)
 }
 function special10(m,x,z,id,title){
   // These are existing service transactions, not single items in the shop.
   actionAt(m.x+x,m.y,m.z+z,1.024,title,()=>{
     const s=Citizen.catalog.services[id];
     Trips.pick(s.name,'每次 '+s.price+' 岛币。',[
       ['确认使用',s.name,()=>Life9.pay(id),true],
       ['取消','继续逛逛',()=>{}]
     ])
   },.61)
 }
 function samples10(m,id,name,x,z,w,keys){
   // Leave the bell, flower vase, paper tray, reader and monitor in place.
   const offsets=keys.length===2?[-.133,.263]:[-.399,-.132,.258,.401];
   const goods=keys.map((key,i)=>({key,x:w*offsets[i],y:1.133,z:.423,scale:.705}));
   return display10(m,id,name,x,z,goods)
 }
 function pharmacyShelf(m,x,z,w,n=7,h=3.062,green=false){
   const hue=green?0x466b64:0x98ad9f,prefix=green?'rxBack':x<26?'rxWest':'rxEast';
   m.panel(x,h*.5,z-.317,w,h,.066,hue,plain);
   m.panel(x,.244,z,w,.488,.683,bone,plain);
   m.panel(x,h-.245,z,w,.49,.68,hue,plain);
   for(let j=0;j<3;j++){
     const top=.583+j*.671;
     m.panel(x,top-.027,z,w,.054,.692,ivory,plain);
     lineLamp(m,x,top+.543,z+.267,w,.025)
   }
   for(let i=0;i<=n;i++){
     let X=x+(-.5+i/n)*w;
     m.panel(X,h*.5,z,.041,h,.684,bone,plain)
   }
   // Rear wall: four short sections. Smaller racks flank the entry aisle.
   for(let lo=0;lo<n;lo+=4){
     const count=Math.min(4,n-lo),step=w/n,cx=x+((lo+count/2)*step-w/2),goods=[];
     for(let j=0;j<3;j++)for(let i=0;i<count;i++){
       const key=(lo+i+(count===1?j:0))%2?'sunscreen':'kit';
       goods.push({key,x:(i+.5-count/2)*step,y:.583+j*.671,z:.025,scale:.89,label:j===1||count===1})
     }
     const name='海棠药房 · 旅行补给与日晒护理';
     const id=display10(m,prefix+lo,name,cx,z,goods);
     pick10(m,id,name,cx,z+1.31,count*step*.5+.781)
   }
   geomBlocked(m,x,z,w,.704,0,h,'shelf')
 }

 // Bed rails are on casters and the curtain stops short of the foot of
 // each bay. Its folded fabric, valance and rail are a single static batch.
 function recoveryBay(m,x,z,index){
   const a=index%2===0;
   const broad=m.y>3;
   const yTop=broad?4.412:5.843,back=z-1.519;
   const tone=a?0x81b9bd:0x92bbb4;
   wall(m,x,back,4.589,.187,2.672,0xe2e5d9,plain);
   m.panel(x,1.415,back+.138,4.387,.286,.089,0x517a7b,plain);
   m.panel(x,2.553,back+.136,4.367,.096,.079,0xaeab95,metal);
   lineLamp(m,x,2.482,back+.183,4.201,.078,0xfff6df);
   for(let k of [-1,1]){
     const q=x+.587*k;
     m.panel(q,1.429,back+.19,.527,.183,.041,0xe5e6e0,plain,.019);
     for(let j=0;j<3;j++){
       const dx=q+(j-1)*.142;
       m.pole([dx,1.426,back+.203],[dx,1.426,back+.236],.043,[0x328581,0xffc756,0xa4b4bc][j],metal,8)
     }
     m.panel(x+.812*k,.414,z-.127,.052,.316,1.132,0x8fa6a2,plain);
     m.panel(x+.671*k,.813,z+.155,.067,.085,1.598,0xb1bfc2,metal,.026);
     for(let t of [-1,1]){
       const X=x+.532*k,Z=z+.869*t;
       m.pole([X-.049,.101,Z],[X+.049,.101,Z],.102,0x4c5655,plain,12);
       m.pole([X,.121,Z],[X,.245,Z],.031,0x81989a,metal,6);
       m.pole([x+.674*k,.515,z+.142+t*.653],[x+.674*k,.805,z+.142+t*.653],.023,0xb1bfc2,metal,6)
     }
     const u=x+k*2.231;
     m.pole([u,2.838,z-1.462],[u,2.838,z+1.782],.032,0x959d9e,metal,7);
     m.pole([u,2.839,z+1.782],[u-k*1.116,2.839,z+1.782],.032,0x959d9e,metal,7);
     for(let j of [-1.353,.191,1.604])m.pole([u,2.828,z+j],[u,yTop,z+j],.012,0x747f84,metal,6);
     const len=k===1?(a?2.879:2.468):(a?1.49:1.811),steps=42;
     const point=(i,y)=>{
       const t=i/steps,v=(y-.175)/2.623,phase=t*PI*15.261+(1-v)*.472;
       const fold=sin(phase)*.094+cos(2*phase+.33)*.019;
       return [u+k*(fold+(1-v)*.026*cos(6*t)),y+(1-v)*.018*sin(phase),z-1.334+t*len+.027*sin(v*3.27)]
     };
     for(let i=0;i<steps;i++){
       for(let [lo,hi,c] of [[.171,.222,0x568689],[.222,2.142,tone],[2.142,2.181,0xe2eadd],[2.181,2.622,0xc2dbd3],[2.622,2.721,0x5b908a]]){
         m.face(point(i,lo),point(i,hi),point(i+1,hi),point(i+1,lo),c,cloth)
       }
       if(i%5===0){
         const p=point(i,2.71);
         m.pole(p,[p[0],2.846,p[2]],.018,0x7f918c,metal,4)
       }
     }
     geomBlocked(m,u,z-1.313+len*.5,.139,len,0,2.791,'curtain')
   }
   // Oxygen bottle and tubing. The left cart carries a recovery service tag.
   const u=x+1.478;
   m.disc(u,.421,z-1.057,.141,.727,0xb2d4cb,metal,12);
   m.bulb(u,.772,z-1.057,.144,.08,.141,0xcfd9d4,plain);
   m.disc(u,.914,z-1.057,.049,.214,copper,metal,8);
   m.pole([u,1.062,z-1.063],[u,1.062,z-.976],.088,0xe1e1d7,plain,10);
   m.pipe([[u,.935,z-1.061],[u+ .09,1.22,z-1.117],[u-.22,1.452,z-1.29],[x+.761,1.442,z-1.272]],.012,mint,plain,5,14);
   m.panel(x+.827,1.873,z-.795,.158,.19,.072,0xa1cec6,plain,.018);
   m.panel(x+.821,1.889,z-.759,.102,.082,.014,ivory,plain);
   m.pipe([[x+.826,1.783,z-.801],[x+.769,1.393,z-.723],[x+.894,.921,z-.419],[x+.639,.738,z-.433]],.007,0xc5ddb8,plain,4,13);
   m.panel(x-.857,1.08,z-.844,.109,.347,.099,0x7c9194,metal);
   for(let j=0;j<3;j++){
     const y=.209+j*.285;
     m.panel(x-.851,y,z-.481,.442,.257,.032,0xccd6cf,plain);
     m.panel(x-.851,y+.061,z-.445,.157,.039,.039,iron,metal)
   }
   // Controls and task light above the pillow.
   for(let i=0;i<4;i++)m.panel(x-.307+i*.087,.817,z+1.306,.056,.053,.029,i===0?0xdd6862:0x45666b,plain);
   m.pipe([[x-1.416,1.437,z-1.332],[x-1.394,2.142,z-1.256],[x-1.239,2.393,z-.717],[x-.609,2.245,z-.616]],.036,0x829995,metal,7,11);
   m.disc(x-.597,2.214,z-.613,.197,.112,0xa7b9b6,plain,12);
   m.disc(x-.597,2.149,z-.613,.169,.024,0xfff3ce,light,12);
   geomBlocked(m,u,z-1.067,.382,.448,0,1.147,'equipment');
   if(broad){
     const c=x-1.701;
     wall(m,c,z-.977,.613,.821,.902,0xc4b491,oak,0,'shelf');
     for(let k of [0,1,2]){
       m.panel(c,.183+.271*k,z-.55,.576,.251,.046,0xebdebf,plain);
       m.panel(c,.261+.271*k,z-.519,.164,.03,.039,0xa89c7f,metal)
     }
     m.disc(c,.996,z-.948,.091,.177,sea,plain,10);
     m.disc(c,1.096,z-.948,.073,.041,ivory,plain,10)
   }
 }
 function wardDesk(m,therapy){
   const x=12.347,z=-3.441;
   wall(m,x,z-3.171,6.173,.24,3.641,0x687e75,plain);
   brand(m,x,2.514,z-2.978,therapy?'康复理疗':'护士站',therapy?'PHYSIOTHERAPY':'NURSES   /   STATION',3.948,'#305d5b');
   for(let j=0;j<2;j++){
     const u=x-1.372+j*2.836;
     m.panel(u,.429,z,2.721,.848,1.198,0x608081,plain,.038);
     m.panel(u,.906,z,2.842,.118,1.239,0xd6d4bf,stone,.02);
     monitor(m,u,z,.965,iron,therapy?'理疗与休整':'日间病房');
     m.panel(u-.876,1.089,z,.412,.249,.366,0xcab584,oak);
     for(let i=0;i<4;i++)m.panel(u-1.01+i*.082,1.254,z,.061,.241,.326,i%2?0xb8d1ce:ivory,plain);
     geomBlocked(m,u,z,2.867,1.249,0,1.544,'counter')
   }
   for(let j of [-1,1]){
     const u=x+j*2.498;
     post(m,u,z-1.49,4.437,.119,0xa8b2b0,metal);
     lineLamp(m,u,4.287,z-.361,.063,4.936)
   }
   actionAt(m.x+x,m.y,m.z+z+1.149,2.461,therapy?'理疗 · 服务':'住院 · 护理',()=>service('hospital'));
   if(therapy)for(let k=0;k<3;k++){
      const u=-20.329+k*5.218,Z=1.073;
      m.panel(u,.183,Z,1.229,.317,2.721,0x465654,plain,.049);
      m.panel(u,.353,Z,1.061,.063,2.573,0x222a29,plain);

      for(let q of [-1,1]){
        m.pole([u+q*.583,.231,Z-.944],[u+q*.583,1.45,Z-.933],.043,0x83938e,metal,7);
        m.pole([u+q*.583,1.151,Z-.944],[u+q*.583,1.077,Z+.341],.044,iron,metal,7)
      }
      m.panel(u,1.49,Z-.947,1.291,.359,.133,ink,plain,.034,[-.48,0,0]);
      rehab103(m,u,Z,k);
      geomBlocked(m,u,Z,1.237,2.753,0,1.672,'equipment')
   }
 }


 function clinicalBed(m,x,z,index){
   recoveryBay(m,x,z,index);
   const cap=0xa8cfc9;
   m.panel(x,.222,z,1.217,.146,2.376,0x758c93,metal,.051);
   m.panel(x,.608,z,1.251,.218,2.258,0xedebdb,plain,.08);
   m.panel(x,.806,z+.251,1.203,.185,1.712,cap,cloth,.084);
   m.panel(x,.817,z-.836,.946,.226,.431,chalk,cloth,.1,[.187,0,0]);
   m.panel(x,.92,z+.232,1.125,.041,.282,0xfafff6,cloth,.019);
   for(let u of [-1,1]){
     m.panel(x,.725,z+1.221*u,1.341,.687,.084,chalk,plain,.037);
     m.panel(x,.781,z+1.276*u,.847,.123,.027,cap,plain);
     for(let v of [-1,1])m.pole([x+.518*v,.166,z+.8*u],[x+.509*v,.617,z+.887*u],.047,0xa5adae,metal,7)
   }
   geomBlocked(m,x,z,1.417,2.684,0,1.138,'seat');
   m.pole([x+.954,.137,z-.801],[x+.954,2.216,z-.801],.027,0xa4aaad,metal);
   m.pole([x+.814,2.199,z-.801],[x+1.139,2.199,z-.801],.018,0xa4aaad,metal);
   m.panel(x+.826,1.914,z-.801,.174,.276,.069,0xd2e9e5,glass,.029);
   geomBlocked(m,x+.945,z-.8,.146,.143,0,2.209,'post');
   m.panel(x-.849,.51,z-.831,.497,1.023,.672,chalk,metal,.041);
   geomBlocked(m,x-.847,z-.833,.563,.671,0,1.718,'seat');
   m.panel(x-.857,1.363,z-.886,.563,.401,.193,iron,plain,.039);
   HarborStudio103.screen(m.node,['休养位 0'+index,['短时休养','床尾办理服务','离开前带好物品']],x-.857,1.363,z-.781,.529,.308);
   sign(m,x,1.939,z-1.343,'0'+index+'   ·   休养','RECOVERY',1.252,0,'#316364');
   actionAt(m.x+x,m.y,m.z+z+1.632,1.557,'医院 · 康复服务',()=>service('hospital'))
 }
 function ambulance(m,x,z){
   const body=0xf1f1df,cab=0x2f535d;
   m.panel(x,.82,z,2.39,.94,5.74,body,plain,.234);
   m.panel(x,1.831,z-.633,2.43,1.988,4.461,body,plain,.212);
   m.panel(x,1.673,z+1.926,2.193,.928,1.311,cab,metal,.11,[.203,0,0]);
   m.panel(x,2.131,z+1.673,2.231,.179,1.673,body,plain,.072);
   m.panel(x,2.282,z+1.754,1.726,.131,.247,0x3187bf,light,.052);
   m.panel(x,.648,z+2.888,2.27,.184,.122,iron,metal,.046);
   for(let k of [-1,1]){
    m.panel(x+k*.807,.931,z+2.884,.553,.116,.076,ivory,light,.039);
    m.panel(x+k*1.222,1.106,z-.557,.037,.292,4.291,coral,plain);
    m.panel(x+k*1.234,1.936,z+.132,.051,.922,.283,plum,plain);
    m.panel(x+k*1.239,1.936,z+.132,.056,.284,.919,plum,plain);
    m.panel(x+k*1.226,1.846,z-1.549,.061,.699,1.213,cab,metal,.022);
    for(let u of [-1,1]){
     const X=x+k*1.108,Z=z+1.87*u;
     m.pole([X-.17,.451,Z],[X+.17,.451,Z],.421,0x292b2d,plain,24);
     m.pole([X+.167*k,.451,Z],[X+.202*k,.451,Z],.264,0x8c9ca3,metal,22)
    }
   }
   geomBlocked(m,x,z,2.648,6.062,0,2.831,'vehicle')
 }
 // Central port only. Keep the existing bedside service point at the
 // foot of each bay, including the four converted therapy stations.
 function activeCare1042(m,x,z,n){
    const B=m.panel,L=m.pole,D=m.disc,arms=['圆轨训练','手摇联动','方向配对','滑轮练习'];
    const tone=[0x438c84,0x315b78,0xbe6b39,0x648754][n],alloy=0x6e8484,rim=0xd2ae74;
    const label=arms[n],base=z-.732;
    wall(m,x,z-1.579,5.389,.186,3.183,tone,plain);
    B(x,2.882,z-1.447,5.281,.062,.153,rim,oak);
    B(x,2.843,z-1.389,4.877,.019,.117,line,light);
    sign(m,x,2.563,z-1.464,'0'+(n+1)+' · '+label,'REHAB   /   STUDIO',2.284,0,'#25485c');
    for(let k of [-1,1]){
       const u=x+k*2.572,v=z-.016;
       if(k>0||!n)return103(m,u,v,3.041,2.339,n%2?0x739aa6:0x8fae9b,true);
       B(x+k*2.347,2.739,v,.043,.049,2.875,alloy,metal);
       for(let s of [-1,1]){
          const p=x+k*2.347,w=v+s*1.406;
          L([p,2.761,w],[p,4.425,w],.014,alloy,metal,7)
       }
       for(let j=0;j<11;j++){
          const u=x+k*2.347+.056*sin(j*PI*.5);
          B(u,1.54,v-.897+.124*j,.119,2.377,.192,j%2?0xe7e6da:0xabc7bf,cloth,.051);
          B(u,.553,v-.897+.124*j,.132,.048,.193,tone,cloth)
       }
       geomBlocked(m,x+k*2.347,v-.273,.256,1.507,.344,2.463,'curtain');
       geomBlocked(m,x+k*2.347,v,.046,2.901,2.713,1.731,'post')
    }
    // A return shelf between the curtain and machine keeps spare parts
    // away from the visitor side of the station.
    const u=x+1.772;
    for(let t of [-1,1])B(u+t*.421,1.031,z-1.021,.063,2.052,.675,0xbe9368,oak);
    for(let j=0;j<5;j++){
       const h=.136+j*.467;
       B(u,h,z-1.021,.872,.057,.628,0xe1cfb4,oak);
       if(j===4)continue;
       if(j%2===0)for(let k of [-1,0,1]){
          L([u+k*.229,h+.151,z-1.231],[u+k*.229,h+.151,z-.759],.109,k?0x718f98:0xf1ddbf,cloth,12);
          L([u+k*.229,h+.151,z-.754],[u+k*.229,h+.151,z-.738],.037,tone,cloth,9)
       }else for(let k of [-1,1]){
          B(u+k*.182,h+.177,z-.971,.342,.271,.487,0x86a59d,plain,.033);
          B(u+k*.182,h+.218,z-.719,.156,.062,.013,ivory,plain)
       }
    }
    geomBlocked(m,u,z-1.021,.918,.699,0,2.076,'shelf');
    // Separate active tabletop from the old bed rail and infusion stand.
    disk(m,x,z,2.477,2.371,.004,.018,.183,0xc7d2c5,cloth);
    for(let k of [-1,1]){
       const X=x+k*.481;
       B(X,.106,base,.2,.161,1.194,ink,metal,.056);
       L([X,.14,base+.267],[X,.912,base-.166],.046,alloy,metal,8);
       L([X,.136,base-.466],[X,.771,base-.13],.024,rim,metal,8)
    }
    B(x,.813,base-.093,1.318,.126,.223,alloy,metal,.047);
    B(x,1.098,base-.21,.134,.569,.181,ink,metal);
    const H=n===1?1.166:1.402;
    L([x,H,base-.313],[x,H,base+.093],.116,alloy,metal,14);
    if(n!==3){
       for(let k=0;k<28;k++){
          const a=k*TAU/28,r=k%7===0?.779:.724;
          B(x+r*sin(a),H+r*cos(a),base-.183,.034,k%7===0?.143:.072,.071,k%7===0?rim:ivory,metal,0,[0,0,-a])
       }
       m.hoop(x,H,base-.233,.728,.027,alloy,metal,'z',34)
    }
    if(n===1){
       // Handles and pedals are opposed on the same crankshaft.
       B(x,.272,z+.596,.688,.387,.531,alloy,metal,.066);
       disk(m,x,z+.59,.834,.734,.41,.188,.146,tone,cloth);
       B(x,.74,z+.911,.798,.542,.113,tone,cloth,.041,[-.145,0,0]);
       geomBlocked(m,x,z+.585,.884,.872,0,1.053,'seat')
    }
    if(n===3){
       for(let k of [-1,1]){
          B(x+.342*k,1.362,base-.027,.074,1.876,.111,alloy,metal);
          L([x+.342*k,2.226,base-.026],[x+.342*k,2.226,base+.167],.112,tone,metal,14);
          B(x+.342*k,1.49,base+.194,.017,1.53,.017,ink,plain)
       }
       B(x,2.243,base-.021,.798,.097,.144,ink,metal)
    }
    const group=R8.group('理疗 · '+label,m.node,x,H,base+.114);
    const mech=R8.model(group,false);
    if(n===3){
       for(let k of [-1,1]){
          const axis=R8.group(k>0?'右握把':'左握把',group,.342*k,0,.092),part=R8.model(axis,false);
          part.panel(0,-.151,0,.423,.276,.162,tone,cloth,.041);
          part.pole([-.193,.063,0],[.193,.063,0],.048,ink,metal,9);
          part.end()
       }
    }else{
       const radius=[.624,.396,.578][n];
       mech.hoop(0,0,0,radius,n===0?.048:.027,tone,metal,'z',31);
       for(let j=0;j<(n===2?8:4);j++){
          const a=j*PI/(n===2?4:2),dx=radius*sin(a),dy=radius*cos(a);
          mech.pole([0,0,0],[dx,dy,0],.023,alloy,metal,7);
          if(n===2)mech.pole([dx,dy,-.042],[dx,dy,.098],.115,[tone,ivory,rim,0x84aba6][j%4],plain,13)
       }
       for(let k of [-1,1]){
          mech.pole([k*radius,0,0],[k*radius,0,.231],.043,ink,metal,9);
          mech.pole([k*radius,0,.225],[k*radius,0,.282],.069,k>0?0xe88d57:ivory,metal,11)
       }
       mech.pole([0,0,-.071],[0,0,.063],.119,rim,metal,13);
       mech.end()
    }
    geomBlocked(m,x,base,1.793,1.276,0,2.461,'equipment');
    actionAt(m.x+x,m.y,m.z+z+1.632,1.557,'医院 · 康复服务',()=>service('hospital'));
    actionAt(m.x+x-1.593,m.y,m.z+z+.781,1.081,'理疗器材 · '+label,()=>{
       let phase=0,index=0,paused=false;
       const spin=a=>{
          if(n!==3){group.rotation.z=a;return}
          for(let j=0;j<2;j++)group.children[j].position.y=(j?-1:1)*.418*sin(a)
       };
       const session={kind:'rest9',title:label,buttons:[
          ['KeyQ','切换节奏',()=>{index=(index+1)%3}],
          ['KeyC','反向',()=>{session.reverse=!session.reverse}],
          ['Space',()=>paused?'继续':'暂停',()=>{paused=!paused}],
          ['KeyE','离开',()=>Trips.leave(true),'main']
       ]};
       session.tick=dt=>{
          if(!paused)phase+=(session.reverse?-1:1)*dt*[.682,1.116,1.738][index];
          spin(phase);Trips.status(label,['缓速','匀速','快速'][index]+' · '+(session.reverse?'反向':'正向')+' · 空格暂停')
       };
       session.lens=()=>Trips.camera(m.x+x-.314,m.y+1.61,m.z+z+1.776,.138+session.pan,-.114+session.tilt,56);
       session.free=()=>spin(0);
       Trips.begin(session)
    },.874)
 }
 function quietCare1042(m,day){
    // Family consult booths in the day ward and an intake desk on the
    // unused side of the ground-floor wall. The glazed lane to the lift
    // remains uninterrupted on the right.
    const z=-13.401,tone=day?0x678c96:0x4e8883;
    const centers=day?[-15.71,-5.197]:[-5.126,2.21];
    for(let [j,x] of centers.entries()){
       const w=day?7.984:5.728,H=2.88;
       for(let s of [-1,1]){
          return103(m,x+w*.5*s,z,5.681,H,tone,false);
          const u=x+s*(w*.25+.568);
          wall(m,u,z+2.768,w*.5-1.122,.132,.707,tone,oak);
          wall(m,u,z+2.768,w*.5-1.122,.053,1.903,0xbad6cf,glass,.703,'partition');
          wall(m,u,z+2.768,w*.5-1.122,.127,.204,tone,oak,2.601,'partition')
       }
       wall(m,x,z+2.768,2.251,.169,.484,tone,plain,2.333,'lintel');
       sign(m,x,2.568,z+2.861,day?(j?'探访阅读':'家属会谈'):(j?'门诊资料':'登记问询'),'DAY   /   CARE',1.823);
       const v=z-.394;
       disk(m,x,v,3.937,1.278,.741,.112,.147,0xd4af85,oak);
       for(let k of [-1,1]){
          m.panel(x+k*1.428,.38,v,.112,.742,.933,iron,metal);
          Haven.book(m,x+k*.639,.856,v+.211,.461,.287,tone,.038,.024);
          m.panel(x+k*.798,.203,v+1.249,.426,.397,.427,iron,metal,.036);
          m.panel(x+k*.798,.458,v+1.249,.611,.126,.639,tone,cloth,.058);
          m.panel(x+k*.798,.74,v+1.533,.576,.527,.116,tone,cloth,.049,[-.119,0,0]);
          geomBlocked(m,x+k*.798,v+1.311,.646,.766,0,1.039,'seat')
       }
       HarborStudio103.sprig(m,x+1.474,.856,v,.837);
       geomBlocked(m,x,v,3.951,1.321,0,1.454,'table');
       bayLight103(m,x,z,w-.217,4.665,day?4.411:5.841,day?1.281:2.614,0xe0ded1);
       actionAt(m.x+x,m.y,m.z+z+1.844,1.074,day?'探访室 · 休息':'门诊问询 · 就坐',
         ()=>seatPause(m.x+x+.798,m.y+1.357,m.z+v+1.213,-.245,-.166,day?'探访休息':'门诊等候'),.69)
    }
 }
 function guestBench1042(m){
    // One small amenity in each already-screened service bay. The centre
    // line of every approach to the working counter remains open.
    const spots=[[-9.736,5.673,'班车时刻','换乘和线路请到接驳机查询'],[2.787,5.612,'游览手册','住宿与游览路线'],[13.84,4.207,'绑带与行李牌','物品请交寄存台'],[17.981,5.337,'明信片书写台','投递请到柜台']];
    for(let [j,[x,z,title,tip]] of spots.entries()){
       const c=[0x45767a,0x376475,0x946945,0x9e5043][j];
       for(let k of [-1,1])m.panel(x+.601*k,.432,z,.109,.843,.667,0x967457,oak);
       disk(m,x,z,1.751,.876,.814,.074,.117,0xe2d5b8,stone);
       geomBlocked(m,x,z,1.788,.891,0,1.533,'table');
       for(let k of [-1,1])m.panel(x+.586*k,1.164,z-.354,.037,.629,.037,copper,metal);
       m.panel(x,1.378,z-.331,1.387,.296,.062,c,oak);
       sign(m,x,1.377,z-.29,title,null,1.145,0,j===3?'#953734':'#315e65');
       if(j===2){
          for(let k=-2;k<=2;k++){
             m.pole([x+.297*k,.999,z-.038],[x+.297*k,.999,z+.231],.11,k%2?c:mint,cloth,14);
             m.panel(x+.292*k,.917,z+.311,.181,.062,.078,ivory,plain)
          }
       }else{
          for(let k=-1;k<=1;k++){
             let u=x+.399*k;
             for(let a=0;a<4;a++)m.panel(u,.901+a*.026,z+.046,.351,.024,.347,a===3?c:ivory,cloth);
             m.panel(u,.996,z+.081,.289,.012,.196,ivory,plain);
             m.panel(u,1.01,z+.081,.179,.013,.032,c,plain)
          }
       }
       if(j===3){
          m.pole([x+.625,.91,z+.29],[x+.71,.91,z+.016],.013,iron,metal,9);
          actionAt(m.x+x,m.y,m.z+z+1.033,1.02,'书写台 · 邮务',()=>service('post'),.473)
       }
    }
 }
 function walkingBay1042(m){
    // A usable through-lane for two players practising short steps.
    // The centre mat is flush. Only the two rails and uprights collide.
    const X=-3.245,Z=.135,w=5.619;
    disk(m,X,Z,w+.336,1.757,.004,.016,.276,0x5e827d,cloth);
    for(let s of [-1,1]){
       const v=Z+s*.757;
       for(let j of [-1,0,1]){
          const x=X+j*2.537;
          m.panel(x,.076,v,.408,.116,.212,iron,metal,.036);
          m.disc(x,.521,v,.037,.849,0x839190,metal,10);
          m.disc(x,.673,v,.055,.128,0xcaad7e,metal,10);
          m.disc(x,.949,v,.063,.048,0x739182,metal,10)
       }
       m.pole([X-w/2,.964,v],[X+w/2,.964,v],.054,0xb68451,oak,13);
       for(let j of [-1,1])m.bulb(X+j*w/2,.964,v,.056,.055,.056,0xcfab79,oak);
       geomBlocked(m,X,v,w+.133,.216,0,1.021,'rail');
       m.panel(X,.023,Z+s*.518,w,.005,.026,ivory,plain)
    }
    for(let i=0;i<12;i++){
       const x=X+2.312-i*.417,z=Z+(i%2?-.183:.183);
       m.bulb(x,.026,z,.106,.005,.061,i%2?0xfee6ac:ivory,plain);
       m.bulb(x+.11,.026,z,.049,.005,.046,i%2?0xfee6ac:ivory,plain)
    }
 }
 function clinic(){
   const m=lot('双莓医院 · 岸线门诊',-74,-452),inner=detail(m,'康复诊室',80),shop=detail(m,'药剂柜',61);
   deck(m,3,0,74.172,40,.0,0xd8dacb);
   wall(m,-4,-17.5,43.599,.341,6.33,0xe6e9e4,alabaster10);
   for(let k of [-1,1]){
     const X=-4+k*21.7995;
     windowRun(m,[X,13.501],[X,-17.5],6.33,0,3.131,tint,0x526666);
     for(let z of [-17.414,13.383])post(m,X,z,6.331,.177,0x526666,metal)
   }
   storefront(m,-25.8,17.8,13.5,6.33,[[-16.25,3.65],[0,5.824]],tint,0x526666);
   threshold10(m,'hospital',0,13.501,5.824,0x526666,'双莓医院','MEDICAL',-1);
   emergencyWay10(m);receptionCare103(inner);serviceFoyer103(inner);quietCare1042(inner,false);
   deck(m,-4,-2,45.117,32.601,6.334,0xeadfc8,stone,.467);
   for(let u of [-23.39,-18.723,-13.647,-7.333,5.284,13.41])post(m,u,13.817,6.23,.224,0x526466,metal);
   canopy(m,-4,15.225,5.681,48.254,7.772,.633,chalk,0xbfac8b);
   {
    m.panel(0,3.756,13.931,9.153,.063,.241,0x91896c,metal);
    m.panel(0,3.914,13.931,9.151,.064,.067,line,light)
   }
   nameplate10(m,0,4.336,14.113,'双莓医院','TWIN BERRY   /   MEDICAL',4.876);
   wallCross(m,-4.457,4.428,14.016,1.423);
   for(let x of [-21.46,-10.054,8.021])garden(m,x,15.06,5.317,.994,.532,0,0x9da69b,alabaster10);
   // Brise-soleil panels, separated from the roof edges, protect the day ward.
   for(let f=1;f<3;f++){
      const y=6.334+(f-1)*4.91;
      storefront(m,-25.78,17.77,11.595,4.91,[],glass,0x426361,y);
      for(let k of [-25.785,17.785])windowRun(m,[k,-17.272],[k,11.58],4.919,y,3.4,glass,0x486264);
      wall(m,-4,-17.471,43.52,.417,4.918,0x63847e,plain,y);
      deck(m,-4,-2.849,45.914,32.715,y+4.91,chalk,stone,.497);
      let rods=roundLoop(-4,-2.849,45.89,32.71,2.338);
      path(m,rods,.223,y+4.612,.364,0x9aab9f,metal);
      for(let j=0;j<14;j++){
        let x=-24.47+3.154*j;
        m.panel(x,y+2.394,12.164,.211,4.553,1.131,chalk,grit,.027,[0,f===2?-.36:.39,0]);
        if(j%3===0)m.panel(x+.87,y+.367,11.398,1.589,.743,.149,0xccddce,plain)
      }
      for(let j=0;j<7;j++)m.panel(-26.114,y+2.381,-14.024+j*3.61,.727,4.51,.087,0x7db0b1,metal);
      lineLamp(m,-4,y+4.467,12.87,41,.057)
   }
   const roof=16.154;
   geomBlocked(m,-6.512,-1.051,12.593,7.712,roof,2.387,'roof');
   m.panel(-6.512,roof+1.119,-1.051,12.593,2.23,7.712,0x79a3a5,metal,.116);
   wallCross(m,-6.298,roof+1.266,2.86,1.623,0xe4ffe9);
   for(let n=-1;n<=1;n++)m.panel(-6.53+n*3.346,roof+2.481,-1.146,3.211,.102,6.61,0x174556,metal,.026,[.117,0,0]);
   const f1=lot('日间病房',-74,-452,8.234,world9,96);
   const f2=lot('理疗休整层',-74,-452,13.144,world9,96);
   for(let [i,k] of [f1,f2].entries()){
     elevator(k,'hospital',8.712,-15.117);
     lightingPlan(k,-4,-2.261,38.266,21.046,4.471);
     for(let l=0;l<6;l++){
        const X=-21.754+5.56*l;
        if(i===1&&l>=2)activeCare1042(k,X,-6.33,l-2);
        else clinicalBed(k,X,-6.33,l+1)
     }
     if(!i)quietCare1042(k,true);else walkingBay1042(k);
     for(let j=0;j<6;j++){
       let x=-22.71+j*5.814;
       seat(k,x,7.498,2.571,i?0xb7ad8e:0xa1bdbc,PI);
       bistro(k,x,5.992,.516);Haven.cup(k,x,.826,5.99,blue);
       if(j<5)pot(k,x+2.838,7.884,.404)
     }
     wardDesk(k,i===1);ward103(k,i===1);dayWard103(k,i===1);
     for(let j=0;j<6;j++){
       let x=-22.974+6.717*j;
       k.panel(x,.005,1.896,5.422,.008,1.8,i?0xb2c1b6:0x9cb5b8,cloth);
       m.panel(x,.113+6.334+i*4.91,11.334,4.414,.121,.167,chalk,stone)
     }
     k.end()
   }
   for(let j=0;j<16;j++){
    let x=-22.44+j*2.547;
    m.panel(x,roof-.153,13.477,2.506,.126,.071,0x6d8774,metal)
   }
   // Ground floor. A clear ambulance bay sits apart from the walking route.
   canopy(m,-31.018,2.376,5.414,11.128,22.914,.612,0xc4d5c7,0x61736e);
   for(let z of [-7.422,11.554])post(m,-35.042,z,5.454,.193,sea);
   ambulance(inner,-30.59,5.261);
   m.panel(-30.622,.008,6.091,6.313,.016,11.277,0xbfc5b9,grit);
   brand(m,-30.701,5.707,13.956,'急诊接待  →','EMERGENCY',2.84,'#8a3837');
   lightingPlan(inner,-2.223,-.961,35.037,19.867,5.923);
   reception(m,0,-.506,6.698,'接待服务','RECEPTION',sea,ivory);
   wall(m,0,-4.616,10.377,.496,5.949,0x29595b,plain);
   wallCross(m,-2.417,2.56,-4.299,1.611,0xdffff0);
   brand(m,1.021,2.497,-4.268,'双莓医院','OUTPATIENT    /    01',4.34,'#28575a');
   for(let i=0;i<11;i++)inner.panel(4.217-i*.12,2.735,-4.331,.047,5.412,.097,0x639396,metal);
   lineLamp(m,0,.191,-4.311,9.951,.041);
   for(let k of [-1,1]){
     pot(inner,k*5.666,-3.37,.547);
     for(let j=0;j<2;j++){
      const x=k*8.041,z=4.14+j*3.517;
      seat(inner,x,z,3.114,0xc5d7cb,k*PI/2);
      bistro(inner,x-k*1.233,z,.422);Haven.book(inner,x-k*1.233,.827,z,.286,.197,blue,.19,.033)
     }
   }
   for(let x of [-14.161,-21.471])clinicalBed(inner,x,-3.648,x===-14.161?1:2);
   windowRun(m,[-11.502,-16.171],[-11.502,.031],2.981,0,2.65,glass);
   wall(m,-17.972,-5.052,13.17,.173,3.381,0xa4c0bb,plain);
   m.panel(-17.45,1.32,-4.94,11.582,.139,.066,0xffffff,light);
   kiosk(inner,-13.01,4.398,'签到',sea);
   actionAt(-87.01,ground,-446.75,2.44,'门诊 · 自助签到',()=>service('hospital'));
   elevator(m,'hospital',8.712,-15.117);
   // The pharmacy has a separate entry for quick prescription collection.
   cabinShell(m,26,-.229,15.911,22.85,5.128,26,3.784,0x375650,glass);
   canopy(m,26,1.39,5.171,17.392,27.111,.569,0xe4d7b1,0x4e765d);
   reception(m,26,-.592,5.217,'药房服务','PHARMACY',0x658364,chalk);
   const rx=samples10(m,'rxDesk','海棠药房',26,-.592,5.217,['kit','sunscreen']);
   special10(m,28.067,.946,'pharmacy','药房 · 补给服务');
   pharmacyShelf(shop,26,-7.723,13.732,13,3.088,true);
   supply103(shop);pharmacy103(shop);
   wallCross(m,21.637,3.39,-7.28,1.487);
   brand(m,26,3.687,-7.351,'海 棠 药 房','SEA  GROVE   /   PHARMACY',4.737,'#286353');
   nameplate10(m,26,4.029,11.347,'海棠药房','PHARMACY',3.461);
   threshold10(m,'pharmacy',26,11.196,3.784,0x497466,'海棠药房','PHARMACY',1);
   for(let k of [-1,1]){
     const X=26+5.586*k;
     pharmacyShelf(shop,X,4.478,3.193,4,2.924);
     drop(shop,26+2.296*k,-2.157,5.12,1.785,.207);
     pot(shop,X,8.22,.426)
   }
   m.end();inner.end();shop.end();
   register('hospital','双莓医院',-74,-450,'在接待台办理康复服务，沿右侧通道乘梯可看病房与理疗层。');
   register('pharmacy','海棠药房',-48,-450,'在医院东侧独立入口补充旅行用品。',ground,rx)
 }


 const marketRows10=[
   [['椰香早餐','bread','milk'],['泉水与鲜奶','water','milk'],['厨房调味','salt','oil']],
   [['双莓与面包','berry','bread'],['饮水与鲜奶','water','milk'],['工坊材料','wood','glass']]
 ];
 const marketCold10=[
   [['双莓鲜果','berry','berry'],['码头鲜鱼','fish','fish']],
   [['冷藏乳品','milk','milk'],['冷藏饮水','water','water']]
 ];
 const produce10=[
   [['当季双莓','berry','berry','berry'],['码头鲜鱼','fish','fish','fish']],
   [['早餐搭配','milk','bread','berry'],['椰香面包','bread','bread','bread']]
 ];
 function provisions(m,x,z,w,row,id,high=false){
   // The low cabinets have a thin central spine and two usable faces.
   // The chillers have open fronts with light under the upper trim.
   const [name,first,second]=row,depth=high?1.043:.923,h=high?2.454:1.827;
   const back=high?-.449:0;
   m.panel(x,h*.5,z+back,w,h,.056,high?0x345356:0x645743,high?metal:timber);
   m.panel(x,.257,z,w,.514,depth-.034,high?sea:0xb79773,high?metal:oak);
   for(let end of [-1,1]){
     m.panel(x+end*w*.5,h*.5,z,.076,h,depth,high?0x41605b:0xb59167,high?metal:oak)
   }
   const step=w/3,tops=high?[.611,1.241,1.871]:[.651,1.316];
   for(let j=0;j<tops.length;j++){
     const v=tops[j];
     m.panel(x,v-.032,z,w,.064,depth,high?0xd5e3e4:0xcfab71,high?metal:oak);
     for(let k of high?[1]:[-1,1]){
       m.panel(x,v-.041,z+depth*.5*k,w,.068,.019,high?chalk:ink,plain);
       lineLamp(m,x,v-.084,z+(depth*.5-.036)*k,w-.116,.029)
     }
   }
   m.panel(x,h,z,w,.094,depth+.052,iron,metal);
   for(let side of high?[1]:[1,-1]){
     const a=side===1?0:PI;
     for(let i=-1;i<=1;i++){
       const cx=x+i*step,goods=[],cols=high?2:3;
       for(let j=0;j<tops.length;j++)for(let k=0;k<cols;k++){
         const key=(k+i+1)%2?first:second;
         goods.push({key,x:(k-(cols-1)*.5)*(high?1.058:1.052),y:tops[j],
           z:high?.083:.232,scale:high?.892:.628,label:j===1})
       }
       const group=FreshStock43.bay(m,id+(side>0?'S':'N')+(i+2),name,cx,z,goods,a,high?'chill':'row');
       pick10(m,group,name,cx,z+side*1.461,high?2.031:2.329,a)
     }
   }
   if(high)for(let i of [-1,1]){
     m.panel(x+i*step*.5,h/2,z,.065,h,depth,0x496061,metal)
   }
   geomBlocked(m,x,z,w+.157,high?1.231:.986,0,h,'shelf')
 }
 function counterProps(m,x,z,row,id){
   // The old 3 × 16 fruit props consumed two random values each. Keep the
   // shared scenery generator at the same offset for all later districts.
   for(let i=0;i<96;i++)random();
   const [name,...keys]=row;
   for(let d of [-1,1])m.panel(x+1.763*d,.397,z,.153,.779,1.225,0x335053,metal);
   m.panel(x,.739,z,4.393,.133,1.428,0xbe9059,oak,.048);
   for(let i=-1;i<=1;i++){
     const u=x+i*1.406;
     m.panel(u,.892,z,1.193,.186,1.221,0x865b31,timber,.043);
     for(let j of [-1,1]){
       m.panel(u+j*.588,1.062,z,.059,.143,1.151,0xc09153,oak);
       m.panel(u,1.057,z+.586*j,1.211,.136,.062,0xc49557,oak)
     }
   }
   geomBlocked(m,x,z,4.411,1.419,0,1.434,'shelf');
   for(let s of [1,-1]){
     const a=s===1?0:PI;
     const goods=keys.map((key,i)=>({key,x:(i-1)*1.406*s,y:.985,z:.273,scale:.821}));
     const group=FreshStock43.bay(m,id+(s>0?'S':'N'),name,x,z,goods,a,'island');
     pick10(m,group,name,x,z+s*1.543,2.492,a)
   }
 }
 function bakeryRack10(m,x,z,n){
   const pair=[['loaf','bread'],['bun','berry'],['milk','water'],['coffee','juice']][n];
   const goods=[];
   for(let j=0;j<4;j++){
     const top=.407+j*.761;
     if(j===3){
       // Keep the original goods and tag coordinates. The viewing ray to
       // the top row passes through a clear shelf with side brackets.
       m.panel(x,top-.016,z,2.373,.032,.826,0xbdd5d3,glass,.011);
       m.panel(x,top-.043,z-.359,2.377,.073,.109,copper,metal,.018);
       for(let s of [-1,1]){
          m.panel(x+s*1.144,top-.059,z,.063,.059,.813,copper,metal,.013);
          m.pole([x+s*1.144,top-.417,z-.414],[x+s*1.144,top-.078,z+.188],.024,copper,metal,7)
       }
     }else m.panel(x,top-.023,z,2.373,.046,.826,copper,metal,.021);
     for(let i=0;i<3;i++){
       const takeaway=n===2&&j===0;
       const key=takeaway?['meal','fish','meal'][i]:pair[i%2];
       goods.push({key,x:(i-1)*.719,y:top,z:.061,scale:.881,label:takeaway||j===1})
     }
   }
   geomBlocked(m,x,z,2.38,.838,0,3.292,'shelf');
   const label=['每日原麦','果香烘焙','冷藏与便当','手冲与果饮'][n];
   sign(m,x,3.677,z-.609,label,'SUNRISE',1.538,0,'#613e31');
   const id=display10(m,'sunriseRack'+n,'日出面包房 · '+label,x,z,goods);
   pick10(m,id,label,x,z+1.327,1.921)
 }

 function aisleHook43(m,x,y,z){
   const span=(x+21.18)%8.481,h=5.633+2.908*span/8.48;
   m.pole([x,y,z],[x,h,z],.014,iron,metal,6);
   m.disc(x,h-.047,z,.029,.065,copper,metal,10)
 }
 function marketHall(m){
   entryMat(m,0,11.961,5.137,2.032,'FRESH MARKET','#245341');
   for(let k of [-1,1]){
     const X=k*3.621;
     // A row of docked steel baskets. Mesh rails reveal the wheels and the
     // nesting pattern, so they also read correctly through the storefront.
     for(let i=0;i<3;i++){
       const Z=11.28+i*.454;
       m.panel(X,.421,Z,.644,.047,.889,0x5e796a,metal);
       for(let j of [-1,1]){
         const x=X+j*.324;
         m.pole([x,.406,Z-.443],[x,.818,Z-.447],.022,0xb7b9ac,metal,5);
         m.pole([x,.411,Z+.449],[x,.973,Z+.532],.025,0x97a6a0,metal,6);
         for(let a=0;a<4;a++)m.pole([x,.457+.129*a,Z-.446],[x,.451+.13*a,Z+.448],.013,0x879993,metal,5);
         for(let l=0;l<5;l++)m.pole([x,.407,Z-.337+l*.153],[x,.853,Z-.337+l*.153],.008,0x9eadad,metal,4);
         m.pole([x,.161,Z-.353],[x,.437,Z+.354],.017,0x9caa9d,metal,6);
         for(let v of [-1,1]){
           m.pole([x,.101,Z+.28*v],[x,.42,Z+.28*v],.017,iron,metal,5);
           m.pole([x-.033,.088,Z+.286*v],[x+.033,.088,Z+.286*v],.076,0x374235,plain,9)
         }
       }
       m.pole([X-.369,.979,Z+.534],[X+.369,.979,Z+.534],.035,k>0?0xd58839:sea,plain,8);
       for(let i=0;i<5;i++)m.pole([X-.317,.423+i*.093,Z-.447],[X+.318,.423+i*.093,Z-.447],.011,0x899994,metal,4)
     }
     geomBlocked(m,X,11.79,.741,2.036,0,.996,'basket');
     // A small express shelf adjoins the basket return, outside the door axis.
     const u=k*4.843;
     m.panel(u,.441,9.131,1.563,.859,.728,sea,plain,.041);
     m.panel(u,.914,9.131,1.613,.087,.792,chalk,stone,.034);
     geomBlocked(m,u,9.131,1.621,.798,0,.968,'counter');
     const goods=['water','bread','berry'].map((key,i)=>({key,x:(i-1)*.514,y:.9575,z:0,scale:.714}));
     const id=display10(m,k<0?'freshQuickW':'freshQuickE','鲜市 · 随行补给',u,9.131,goods);
     pick10(m,id,'鲜市随行补给',u,10.414,2.214);
     actionAt(m.x+k*6.157,m.y,m.z+9.921,1.433,'鲜市 · 自助选购',()=>partial9.shopfront?.browse(id));
     // The checkout queue stays outside the path between the doors.
     const c=k*3.46;
     belt(m,c,1.978,3.778,3);
     for(let j=0;j<3;j++){
       const z=[1.736,-2.977,-7.722][j];
       const x=k*10.812;
       const label=marketRows10[+(k>0)][j][0];
       brand(m,x,3.816,z,label,'AISLE   /   0'+(j+1+Number(k>0)*3),2.811,k===1?'#805630':'#2f6056');
       for(let l of [-1,1])aisleHook43(m,x+l*1.017,4.17,z)
     }
     for(let j=0;j<2;j++){
       const x=k*(7.881+j*5.862),z=6.129;
       for(let q of [-1,1])aisleHook43(m,x+q*1.414,1.933,z);
       m.panel(x,2.294,z,2.854,.689,.084,0xb59662,metal);
       m.panel(x,1.892,z,3.154,.121,.397,0x80613e,oak);
       lineLamp(m,x,1.811,z+.083,2.973,.073);
       const names=produce10[+(k>0)].map(row=>row[0]);
       sign(m,x,2.294,z+.046,names[j],['BERRIES','FRESH CATCH','BREAKFAST','COCONUT BREAD'][2*Number(k>0)+j],2.514,0,k>0?'#36694d':'#9e5231')
     }
   }
 }
 function pastryBay(m){
   const X=32.144,Z=1.344;
   const top=1.831;
   wall(m,X,Z,3.812,1.22,.739,0x8e5838,timber,0,'counter',.039);
   m.panel(X,.781,Z,3.933,.127,1.326,0xf2e1c8,stone,.029);
   for(let k of [-1,1]){
     m.panel(X+k*1.918,1.331,Z,.037,1.051,1.179,0xc7dde2,glass);
     m.panel(X+k*1.918,1.332,Z+.591,.048,1.059,.047,0xc49b72,metal)
   }
   m.panel(X,1.338,Z+.615,3.886,.973,.031,0x98bbc2,glass);
   m.panel(X,top,Z,3.88,.047,1.219,0xbacecc,glass);
   m.panel(X,1.284,Z,3.823,.041,1.187,0xb4caad,glass);
   geomBlocked(m,X,Z,3.943,1.331,.703,1.154,'counter');
   const goods=[];
   for(let j=0;j<2;j++){
     const top=j?1.3045:.8445;
     for(let i=0;i<5;i++){
       const key=i%2?'bun':'cake';
       goods.push({key,x:(i-2)*.733,y:top,z:.145,scale:j?.817:.693,label:j===1})
     }
     m.panel(X,top+.384,Z+.568,3.819,.04,.074,gold,metal);
     lineLamp(m,X,top+.357,Z+.523,3.823,.079)
   }
   sign(m,X,.46,Z+.625,'每日甜点','DAILY  /  PATISSERIE',1.864,0,'#7b4734');
   const id=display10(m,'sunriseSweets','日出面包房 · 每日甜点',X,Z,goods);
   pick10(m,id,'每日甜点',X,Z+1.433,2.411);
   entryMat(m,27.065,9.886,4.863,1.639,'SUNRISE','#895235')
 }
 function hotelHall(foyer,tall,h,front){
   const m=foyer,finish=tall?0x356666:0x724332;
   const canopyH=h-.438;
   medallion(m,0,2.429,4.157,finish);
   medallion(m,0,2.429,4.48,0xd1ab73);
   entryMat(m,0,front-1.926,6.648,2.186,tall?'SEA GLASS':'STONE GARDEN',tall?'#215654':'#71412d');
   // Two layered soffit returns frame the central pendants.
   cove(m,0,4.005,13.561,18.217,canopyH);
   cove(m,0,3.697,11.826,15.689,canopyH-.124);
   for(let k of [-1,1]){
     const x=k*7.783;
     for(let j=0;j<10;j++){
       const a=j*TAU/10;
       m.panel(x+.317*cos(a),h*.446,3.719+.319*sin(a),.056,h-.816,.041,j%2?0x9b7247:0xc29963,oak,0,[0,-a,0])
     }
     // Waiting nooks flank the threshold. There is an open route past each.
     const u=5.823*k,Z=front-4.297;
     seat(m,u,Z,2.934,tall?0x618784:0xbb9074,-k*PI/2);
     bistro(m,u-1.231*k,Z-.138,.513);
     Haven.cup(m,u-1.178*k,.824,Z-.019,k>0?sea:0xb77a4a);
     Haven.book(m,u-1.352*k,.827,Z-.277,.364,.189,0x613c2f,.078);
     actionAt(m.x+u-.64*k,m.y,m.z+Z+1.162,1.507,'大堂 · 休息区',()=>seatPause(m.x+u-.223*k,m.y+1.412,m.z+Z,-1.063*k,-.125,tall?'迎宾 · 海镜':'迎宾 · 岩木'));
     garden(m,7.31*k,Z,1.044,4.041,.691,0,tall?0x816349:0x755138,timber);
     pot(m,k*5.702,Z-2.317,.586,false);
     for(let i=0;i<2;i++)pot(m,k*(13.8+i*6.147),-5.027,.548,0,i===0);
     const E=k*5.421;
     m.disc(E,.131,.686,.606,.258,0x785439,oak,18);
     m.disc(E,.296,.686,.614,.043,tall?gold:0xb49368,metal,18);
     m.disc(E,.598,.686,.374,.573,0x9a6c42,timber,16);
     m.disc(E,.957,.686,.616,.151,0xdfc89a,stone,18);
     m.bulb(E,1.351,.686,.272,.324,.272,0x486c63,plain);
     for(let j=0;j<7;j++){
       const t=TAU*j/7,X=E+.473*cos(t),z=.686+.426*sin(t),y=2.106+.317*cos(j*1.472);
       m.pole([E,1.432,.686],[X,y,z],.009,0x526836,plain,5);
       for(let a=0;a<4;a++)m.bulb(X+.061*cos(a*PI/2),y,z+.07*sin(a*PI/2),.068,.047,.083,a%2?0xffcd97:0xfaf0d1,plain);
       m.bulb(X-.119,y-.22,z-.093,.068,.172,.036,0x547246,plain,[.172,t,.44])
     }
     geomBlocked(m,E,.686,1.213,1.207,0,1.761,'table');
     const skin=tall?0xc59c67:0x9a7251;
     m.panel(k*2.784,h*.45,-3.929,.091,h-.822,.287,skin,oak);
     m.panel(k*2.721,h*.45,-3.907,.032,h-.922,.347,line,light);
     for(let j=0;j<6;j++){
       const x=3.138+j*.5;
       m.panel(k*x,canopyH-.097,4.184,.079,.184,14.243,skin,oak)
     }
     for(let side of [-1,1]){
       const X=k*6.838+side*.811;
       m.panel(X,.006,9.751,.034,.009,10.723,0xb48c57,metal)
     }
   }
 }
 function visitorRelief(m){
   const map=R8.canvasTexture(832,384,(p,W,H)=>{
     p.fillStyle='#1b4149';p.fillRect(0,0,W,H);
     const rings=typeof Province!=='undefined'?Province.rings:[],project=(x,z)=>[W*.5+x*.278,H*.5+(z+518)*.197];
     p.strokeStyle='#375c61';p.lineWidth=1;
     for(let i=0;i<23;i++){
       p.beginPath();p.moveTo(i*38,0);p.lineTo(i*38,H);p.stroke();
       p.beginPath();p.moveTo(0,i*38);p.lineTo(W,i*38);p.stroke()
     }
     for(let r of rings){
       p.beginPath();
       for(let [i,q] of r.entries()){
          const [x,z]=project(q[0],q[1]);if(i===0)p.moveTo(x,z);else p.lineTo(x,z)
       }
       p.closePath();
       for(let [w,col] of [[12,'#285659'],[6,'#46716e'],[2,'#f4c897']]){
         p.strokeStyle=col;p.lineWidth=w;p.stroke()
       }
       p.fillStyle='#77896a';p.fill()
     }
     const path=[[-255,-308],[-52,-317],[355,-578]];
     p.setLineDash([6,5]);p.strokeStyle='#f7dab0';p.lineWidth=3;p.beginPath();
     for(let v of path)p.lineTo(...project(...v));p.stroke();p.setLineDash([]);
     for(let [j,[x,z]] of path.entries()){
       const [a,b]=project(x,z);
       p.beginPath();p.fillStyle='#f7ce8e';p.arc(a,b,7.1,0,TAU);p.fill();
       const u=a+(j===0?-31:j===1?17:41),v=b+(j===1?59:-59);
       p.strokeStyle='#ffe4a5';p.lineWidth=1.7;p.beginPath();p.moveTo(a,b);p.lineTo(u,v);p.stroke();
       p.fillStyle='#193d43';p.fillRect(u-48,v-17,96,31);
       p.fillStyle='#f8e6c3';p.textAlign='center';p.font='16px "PingFang SC",sans-serif';
       p.fillText(['岩木温泉','中央港','海镜酒店'][j],u,v+4)
     }
     p.textAlign='left';p.fillStyle='#f7e2b6';p.font='bold 24px Georgia,serif';p.fillText('TWIN BERRY',24,39);
     p.font='17px "PingFang SC",sans-serif';p.fillText('双莓岛 · 度假区导览',24,65);
     p.font='bold 17px Georgia,serif';p.fillText('N',W-49,35);
     p.fillRect(W-44,42,2,34)
   },'双莓岛 · 导游图');
   R8.printOn(m.node,map,-.463,2.58,-7.716,9.439,4.017)
 }


 // Both the shop entrance and the pickup counter attach to this roof.
 function lanternY(x){return 5.633+2.908*(x+4.22)/8.48}
 function grocery(){
   const m=lot('鲜市 · 采光长棚',68,-452),a=detail(m,'当季水果',70),cold=detail(m,'冷藏与日用品',56),oven=detail(m,'日出面包房',59);
   deck(m,7.759,-.218,61.51,37.742,0,0xdec5a2);
   cabinShell(m,0,-1.31,40.23,30.7,5.627,0,5.772,0x46524a,glass);
   // Five glazed sawtooth roof lanterns, retained on the distant silhouette.
   for(let j=0;j<5;j++){
    let x=-21.18+8.481*j,lo=5.633,hi=8.541;
    m.face([x,lo,-17.823],[x,lo,16.16],[x+8.48,hi,16.16],[x+8.48,hi,-17.823],0xb8915e,oak);
    m.face([x+8.48,hi,-17.826],[x+8.48,hi,16.153],[x+8.48,lo,16.153],[x+8.48,lo,-17.826],0xb2d8dc,tint);
    geomBlocked(m,x+4.236,-.832,8.485,34.011,lo-.129,hi-lo+.232,'roof');
    for(let k of [-17.731,15.661]){
     m.face([x,lo,k],[x+8.482,hi,k],[x+8.482,lo,k],[x,lo,k],0xb9a980,plain);
     m.pole([x,lo+.05,k],[x+8.47,hi+.05,k],.135,0x364948,metal,8)
    }
    for(let i=0;i<8;i++){
      let z=-17.45+i*4.68;
      m.pole([x,lo-.116,z],[x+8.468,hi-.116,z],.121,0x865f40,timber,8);
      m.pole([x+8.468,lo,z],[x+8.468,hi,z],.073,0x425a4d,metal,8)
    }
    m.pole([x,lo,-17.733],[x,lo,15.767],.135,0x423830,metal,8);
    for(let z of [-10.821,1.822,9.148]){
     m.pole([x+3.712,5.226,z-2.703],[x+3.712,7.326,z-2.703],.022,copper,metal,6);
     m.pole([x+3.712,5.226,z+2.703],[x+3.712,7.326,z+2.703],.022,copper,metal,6);
     lineLamp(m,x+3.712,5.228,z,.129,5.742);
    }
   }
   canopy(m,.168,15.204,4.713,43.19,4.876,.49,chalk,0xc59866);
   for(let i of [-16.61,-8.31,8.31,16.61]){
     post(m,i,14.626,4.762,.166,0x694931,timber);
     garden(m,i,14.894,4.897,.854,.563)
   }
   nameplate10(m,0,4.261,17.764,'鲜市超市','GROCER   /   MARKET',4.628);
   threshold10(m,'market',0,14.041,5.772,0x557262,'鲜市超市','MARKET',-1);
   brand(m,0,3.318,-4.705,'自 助 结 账','CHECKOUT',3.661,'#22443b');
   // Both suspensions finish in the sloping lantern, at their own X.
   for(const x of [-1.236,1.236]){
     const h=lanternY(x);
     m.pole([x,3.83,-4.739],[x,h,-4.739],.017,ink,metal,8);
     m.disc(x,h-.054,-4.739,.043,.071,copper,metal,10);
     m.disc(x,3.875,-4.739,.037,.057,copper,metal,10)
   }
   reception(m,0,-.59,5.482,'鲜市结账','MARKET  /  01',0x3b6557,0xeadbba);
   const desk=samples10(m,'freshDesk','鲜市超市',0,-.59,5.482,['berry','bread','milk','water']);
   special10(m,2.277,.933,'market','鲜市 · 野餐篮服务');
   for(let k of [-1,1]){
    const side=+(k>0),prefix=k>0?'freshEast':'freshWest',X=10.812*k;
    for(let j=0;j<2;j++)counterProps(a,k*(7.881+5.862*j),6.129,produce10[side][j],prefix+'Island'+j);
    for(let [i,z] of [1.736,-2.977,-7.722].entries())provisions(cold,X,z,10.866,marketRows10[side][i],prefix+'Row'+i);
    for(let i=0;i<2;i++){
      const u=k*(5.03+9.418*i),row=marketCold10[side][i];
      provisions(cold,u,-15.26,8.67,row,prefix+'Chill'+i,true);
      for(const s of [-1,1]){
        const x=u+s*1.249;
        cold.panel(x,2.773,-15.162,.046,.435,.057,iron,metal);
        cold.panel(x,2.575,-15.162,.138,.021,.119,sea,metal)
      }
      brand(cold,u,3.433,-15.125,row[0],['BERRIES','FRESH CATCH','FRESH MILK','SPRING WATER'][2*side+i],3.149,'#47816d')
    }
    for(let j of [0,1]){
      let u=k*(5.214+j*10.794);
      drop(a,u,5.301,5.436,2.192,.306)
    }
    const x=k*6.157;
    kiosk(a,x,9.13,'随行补给')
   }
   // Bread racks face the entrance. Ovens and trays are individually modelled.
   cabinShell(m,27.92,.819,14.725,22.63,5.068,27.018,3.851,0x864b2d,glass);
   canopy(m,27.791,.917,5.131,16.609,26.271,.496,bone,0x9b7248);
   nameplate10(m,27.75,4.329,12.61,'日出面包房','SUNRISE   /   BAKEHOUSE',3.943,true);
   threshold10(m,'bakery',27.018,12.132,3.851,0x825741,'日出面包房','BAKERY');
   reception(m,27,-.626,5.297,'日出烘焙','FRESH  BAKED',tea,0xf4c38b);
   const pastry=samples10(m,'sunriseDesk','日出面包房',27,-.626,5.297,['loaf','bun','coffee','cake']);
   special10(m,29.143,.989,'bakery','面包房 · 下午茶服务');
   wall(m,27.947,-8.76,12.226,1.377,3.98,0x8e603b,timber,0,'shelf');
   for(let n=0;n<4;n++){
    let X=23.684+2.887*n;
    for(let j=0;j<4;j++){
      const Y=.565+j*.761;
      m.panel(X,Y,-8.048,2.654,.631,.257,0x915c3d,timber);
      m.panel(X,Y,-7.91,2.549,.522,.042,0x513725,plain);
      lineLamp(oven,X,Y+.21,-7.877,2.433,.045);
    }
    bakeryRack10(oven,X,-7.425,n)
   }
   for(let i of [-1,1])drop(oven,27+i*1.561,-.656,5.14,2.141,.232);
   for(let i=0;i<2;i++){
     const X=23.72+8.48*i;
     bistro(oven,X,6.679,.616);
     chair(oven,X-.981,6.679,PI/2);chair(oven,X+.981,6.679,-PI/2);
     Haven.plate(oven,X,.826,6.68,0xf8ebcd);
     oven.bulb(X,.901,6.69,.086,.064,.051,0xb87136,plain);
     actionAt(m.x+X,m.y,m.z+7.775,1.491,'坐下来吃面包',()=>seatPause(m.x+X-.981,m.y+1.291,m.z+6.679,PI/2,-.251,'日出面包房'))
   }
   marketHall(a);pastryBay(oven);foodFinish103(a,oven);bakeFinish103(oven);
   FreshStock43.finish(m);
   m.end();a.end();cold.end();oven.end();
   register('market','鲜市超市',68,-450,'沿过道挑选食材与生活用品，在收银台结账。',ground,desk);
   register('bakery','日出面包房',95,-450,'在超市旁的烘焙坊买一份点心。',ground,pastry)
 }



 // Local floor inlays keep the centre aisle level. They are made from
 // annular bands and metal strips, with a dark reveal at the perimeter.
 function floorBand(m,x,z,a,b,c,mat=metal,y=.009){
   const N=56,pt=(t,r)=>[x+cos(t*TAU/N)*r,y,z+sin(t*TAU/N)*r];
   for(let i=0;i<N;i++)m.face(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),c,mat)
 }
 function medallion(m,x,z,r,col=ink){
   for(let [a,b,t,mat] of [[1,1.017,gold,metal],[.936,.995,col,stone],[.916,.933,gold,metal],[.871,.884,copper,metal]])floorBand(m,x,z,r*a,r*b,t,mat);
   for(let i=0;i<32;i++){
     const t=i*PI/16;
     const p=(a,b)=>[x+r*(cos(t)*a+sin(t)*b),.013,z+r*(sin(t)*a-cos(t)*b)];
     m.face(p(.957,-.018),p(i%4?.946:.872,0),p(.957,.018),p(.979,0),gold,metal)
   }
 }
 const mats9=new Map();
 function entryMat(m,x,z,w,d,title,base='#31544d',y=.017){
   const id=title+base;
   if(!mats9.has(id))mats9.set(id,R8.canvasTexture(704,256,(c,W,H)=>{
     c.fillStyle=base;c.fillRect(0,0,W,H);c.strokeStyle='#dfc08b';
     for(let pad of [10,17,35]){
       c.lineWidth=pad===17?4:2;c.strokeRect(pad,pad,W-2*pad,H-2*pad)
     }
     c.lineWidth=2;
     for(let i=0;i<28;i++){
       const a=33+23.56*i;
       for(let b of [26,230]){
         c.beginPath();c.moveTo(a-10,b);c.lineTo(a,b+5);c.lineTo(a+10,b);c.lineTo(a,b-5);c.closePath();c.stroke()
       }
     }
     for(let s of [-1,1])for(let j=0;j<8;j++){
       const u=s*246+352;
       c.save();c.translate(u,128);c.rotate(j*PI*.25);
       c.beginPath();c.ellipse(0,27,12,25,0,0,TAU);c.stroke();c.restore()
     }
     c.fillStyle='#efdbad';c.font='bold 47px Georgia, serif';c.textAlign='center';c.fillText(title,352,143,348);
     for(let j=0;j<256;j+=2){
       c.fillStyle='rgba(38,19,8,.145)';c.fillRect(0,j,704,1)
     }
   },title+' · 门垫'));
   R8.printOn(m.node,mats9.get(id),x,y,z,w,d,0,false,-PI/2)
 }
 function belt(m,x,z,d,count=4){
   for(let i=0;i<count;i++){
     const a=z+d*i/(count-1);
     m.disc(x,.044,a,.177,.074,copper,metal,12);
     post(m,x,a,1.093,.036,0xbb995e,metal,0,false);
     m.bulb(x,1.091,a,.062,.063,.064,gold,metal);
     if(i){
       const start=a-d/(count-1);
       m.pipe([[x,1.037,start],[x,.891,(start+a)/2],[x,1.037,a]],.032,0x3d6767,cloth,5,11)
     }
   }
   geomBlocked(m,x,z+d*.5,.119,d+.117,0,1.139,'rail')
 }
 function bankHall(m){
   medallion(m,0,-.419,5.321,0x21464a);
   medallion(m,0,0,13.412,0x6d6450);
   floorBand(m,0,0,12.921,13.047,0xd8b889,stone);
   entryMat(m,0,11.623,6.371,2.163,'HARBOR');
   for(let k of [-1,1]){
     belt(m,k*2.342,2.74,5.439);
     const x=k*5.886;
     kiosk(m,k*3.41,8.141,k<0?'咨询引导':'选取业务',sea);
     actionAt(m.x+k*3.421,m.y,m.z+9.487,1.389,'银行 · 业务引导',()=>service('bank'));
     seat(m,x,5.552,2.583,0xbead93);
     bistro(m,k*5.807,7.214,.624);
     Haven.cup(m,k*5.911,.825,7.318,sea);
     seat(m,k*8.093,8.779,2.499,0x537368,-k*PI*.5);
     actionAt(m.x+k*6.751,m.y,m.z+8.112,1.552,'银行 · 候客区',()=>seatPause(m.x+k*6.176,m.y+1.377,m.z+5.856,-2.294*k,-.146,'海湾银行 · 候客区'));
     const X=k*9.318;
     wall(m,X,-4.096,4.845,1.183,1.032,0xb09163,oak,0,'counter');
     m.panel(X,1.063,-4.096,4.942,.104,1.264,0xc4baa5,stone,.039);
     for(let side of [-1,1]){
       const u=X+side*1.142;
       m.panel(u,1.873,-4.96,2.182,1.952,.063,0x9abbb9,tint);
       m.panel(u+side*1.121,1.814,-4.96,.062,1.994,.126,iron,metal);
       monitor(m,u,-4.065,1.117,iron,k>0?'账户服务':'自助服务');
       m.pole([u,2.791,-4.966],[u,7.57,-4.966],.015,copper,metal,5)
     }
     brand(m,X,2.797,-4.833,k>0?'账户服务':'自助服务',k>0?'ACCOUNT SERVICES':'SELF SERVICE',2.991,'#173e3b');
     actionAt(m.x+X,m.y,m.z-2.755,2.536,'银行 · 账户服务',()=>service('bank'));
     const U=k*3.83;
     m.panel(U,.45,-1.388,.283,.9,.247,0x70543b,oak);
     m.panel(U,1.521,-1.371,1.114,1.297,.119,0x806544,metal,.035);
     for(let j=0;j<3;j++)sign(m,U,1.924-j*.39,-1.3,['海湾银行','自助存取','账户服务'][j],null,1.017,0,j===0?'#204642':'#775734');
     geomBlocked(m,U,-1.388,1.166,.376,.08,2.248,'sign')
   }
 }
 function roadPoster(m,x,y,z,w,title,sub,a=0,bg='#2c5958'){
   const key=title+'@'+sub;
   if(!labelCache.has(key))labelCache.set(key,R8.canvasTexture(396,512,(q,W,H)=>{
      const tint=q.createLinearGradient(0,0,0,H);
      tint.addColorStop(0,bg);tint.addColorStop(.78,'#db9062');tint.addColorStop(1,'#f9d886');
      q.fillStyle=tint;q.fillRect(0,0,W,H);q.fillStyle='#fde7ab';
      q.beginPath();q.arc(277,193,61,0,TAU);q.fill();
      for(let n=0;n<5;n++){
        q.fillStyle=['#b56d4d','#926657','#485e58','#285c53','#193d3b'][n];
        q.beginPath();q.moveTo(0,H);
        for(let i=0;i<=W;i+=4)q.lineTo(i,221+n*43+32*sin(i*.014+n*1.223)+17*cos(i*.033+n*2.11)+6*sin(i*.061+n*2));
        q.lineTo(W,H);q.closePath();q.fill()
      }
      q.fillStyle='#ffe5c3';q.textAlign='center';
      q.font='600 39px "PingFang SC",sans-serif';q.fillText(title,W/2,72,W*.87);
      q.font='600 18px Georgia,serif';q.fillText(sub,W/2,109,W*.861);
      q.font='17px Georgia,serif';q.fillText('T W I N   ·   B E R R Y',W/2,H-39);
      q.strokeStyle='#f2c994';q.lineWidth=2;q.strokeRect(12,12,W-24,H-24)
   },key));
   m.panel(x,y,z,w+.122,w*512/396+.141,.122,copper,metal,.019,[0,a,0]);
   R8.printOn(m.node,labelCache.get(key),x+sin(a)*.069,y,z+cos(a)*.069,w,w*512/396,a)
 }
 function finance(){
   const m=lot('海湾银行 · 铜环',-101,-318),n=detail(m,'保险柜与柜面',72);
   deck(m,0,0,40.7,39.521,0,0xb6bcaa,stone);
   let at=(a,r)=>[r*sin(a),r*cos(a)];
   // A ring beam surrounds a double-height lantern and vault.
   for(let i=0;i<36;i++){
     let a=i*TAU/36,b=(i+1)*TAU/36;
     if(i!==0&&i!==35){
       let A=at(a,15.627),B=at(b,15.627);
       if(i<13||i>22)windowRun(m,A,B,7.751,0,3.917,tint,0x776348,0xb5d0ca);
       else segment(m,A,B,.292,0,7.822,0x605249,basalt,true);
       const u=at(a+.026,16.182),v=at(a+.084,17.412);
       segment(m,u,v,.118,.471,6.962,copper,metal,'post');
       if(i%3===2){
        const [x,z]=at(a+.129,16.937);
        m.panel(x,.224,z,.442,.443,.442,0x534639,basalt,.062);
        m.bulb(x,.561,z,.142,.103,.141,line,light);
        halo(m,x,.812,z,1.719,.498)
       }
     }
     if(i%3===0&&i!==0){
      let [x,z]=at(a,14.923);
      post(m,x,z,7.789,.192,copper,metal)
     }
     for(let [lo,hi,r,c,mat] of [[7.502,8.362,17.861,0xeace9b,grit],[7.329,7.439,17.437,line,light],[8.366,8.764,16.757,0x966644,metal]]){
       segment(m,at(a,r),at(b,r),.273,lo,hi-lo,c,mat)
     }
   }
   m.disc(0,7.824,0,17.839,.548,0xb59363,oak,72);
   m.disc(0,8.389,0,17.015,.533,0x73624e,metal,72);
   bodyAt(-101,-318,33,33,ground+7.475,ground+8.767,'roof');
   for(let i=0;i<4;i++){
     const r=4.389+3.192*i;
     m.hoop(0,7.52,0,r,.087,0x643f22,metal,'y',64);
     m.hoop(0,7.456,0,r-.043,.043,line,light,'y',64)
   }
   for(let i=0;i<11;i++){
     const a=i*2.3999,r=.936+sqrt(i)*.884;
     drop(n,cos(a)*r,sin(a)*r,7.495,1.591+(i%3)*.634,.113+(i%3)*.066)
   }
   // The entrance portal and brass fins leave the full five-metre aisle open.
   for(let k of [-1,1])wall(m,k*2.954,15.66,.314,.677,5.867,iron,metal);
   m.panel(0,5.626,15.937,6.347,.497,.512,0x456467,metal);
   nameplate10(m,0,4.677,19.183,'海湾银行','HARBOR   /   BANK',4.416);
   canopy(m,0,16.711,4.84,9.916,4.673,.361,0xdce0d9,0x8b725b);
   threshold10(m,'bank',0,15.736,5.224,0x937753,'海湾银行','BANK');
   reception(m,0,-.619,6.844,'存 取 服 务','ISLAND BANK',0x244e4c,0xf5e7c8);
   bankHall(n);accountBays103(n);serviceFoyer103(n);
   // Machined vault door and numbered deposit drawers.
   wall(m,0,-9.372,20.722,.956,6.83,0x243739,metal);
   m.pole([0,2.933,-8.984],[0,2.933,-8.152],2.659,0x64665d,metal,64);
   m.pole([0,2.933,-8.313],[0,2.933,-8.097],2.014,0x263f41,metal,52);
   for(let r of [2.591,2.181,1.881,.927,.344])m.hoop(0,2.933,-8.05,r,r>1?.077:.047,r===1.881?line:gold,r===1.881?light:metal,'z',58);
   for(let i=0;i<24;i++){
     let a=i*TAU/24,c=cos(a),s=sin(a);
     n.pole([2.344*c,2.933+2.344*s,-8.227],[2.344*c,2.933+2.344*s,-7.967],.089,0xb8b4a7,metal,6);
     n.pole([1.573*c,2.933+1.573*s,-8.018],[1.74*c,2.933+1.74*s,-8.018],.017,0xa77e4c,metal,7);
     if(i%4===1)n.pole([.146*c,2.933+.146*s,-7.962],[1.102*c,2.933+1.102*s,-7.962],.061,0xdab77c,metal,10)
   }
   n.pole([0,2.933,-8.156],[0,2.933,-7.824],.276,copper,metal,24);
   geomBlocked(m,0,-8.392,5.43,1.192,0,5.68,'safe');
   for(let k of [-1,1]){
     for(let i=0;i<8;i++)for(let j=0;j<7;j++){
      let x=k*(3.456+.881*i),y=.683+j*.797;
      n.panel(x,y,-8.834,.853,.773,.187,i%2?0x66665b:0x716957,metal);
      n.panel(x,y+.018,-8.727,.182,.035,.056,0xdbc49d,metal);
     }
     for(let i=0;i<2;i++){
      const X=k*(8.417+i*2.283);
      kiosk(n,X,.188,'自助存取',0x315953);
      actionAt(m.x+X,m.y,m.z+1.324,1.489,'银行 · 自助存取',()=>service('bank'),.491);
      drop(n,X,.382,7.575,4.561,.217)
     }
     pot(n,5.947*k,8.933,.54);
     seat(n,k*8.436,5.762,2.819,0x788b7f,-k*PI/2);
     bistro(n,k*7.119,5.766,.39);Haven.book(n,k*7.119,.826,5.766,.36,.228,plum,.167,.019)
   }
   m.end();n.end();
   register('bank','海湾银行',-101,-316,'在铜环大厅或自助终端管理账户。')
 }
 function concourse103(m){
   // The baggage counter and letter room share staff circulation at the
   // back. The short returns end well before the cross aisle.
   for(const [x,c] of [[-7.146,0x99b9b0],[5.85,0x8aadaf],[15.909,0xac927a]]){
     return103(m,x,-1.459,5.667,3.471,c,true);
     m.panel(x,3.151,1.413,.268,.487,.133,0x506863,metal);
     m.panel(x,3.17,1.486,.157,.034,.031,0xfff0bc,litTrim10)
   }
   const plans=[
      [-13,'岛际接驳','查找目的地','环岛班车 · 站点与换乘','岛内接驳 · 免费乘车','#24545a'],
      [0,'旅客中心','游览服务','景点地图 · 住宿 · 交通','沿柜台右侧前往行李寄存','#234f57'],
      [11,'行李寄存','寄存与领取','背包物品 · 寄存记录','寄存 '+civicSpec.services.luggage.price+' 岛币','#765839'],
      [21,'双莓邮局','明信片投递','寄出一张海岛明信片','邮资 '+civicSpec.services.post.price+' 岛币','#893b32']
   ];
   for(const [j,[x,title,head,a,b,bg]] of plans.entries()){
     const w=j===1?6.153:4.984;
     const roof=6.454+.76*sin(x*.352)+.621*cos(.242*-.41)+.039*x;
     bayLight103(m,x,-.41,w,2.73,roof-.21,roof-4.464,0xded8c8);
     // The wood-slat canopy follows the original saddle roof.
     for(let n=-5;n<=5;n++){
        m.panel(x+n*.374,4.309,-.413,.066,.134,2.35,0xbe9c76,oak)
     }
     if(j===1)continue;
     const t=R8.canvasTexture(576,244,(c,W,H)=>{
        const text=HarborStudio103.ink;
        c.fillStyle=bg;c.fillRect(0,0,W,H);
        text(c,'0'+(j+1)+'   /   '+title,24,46,26,'#edca8d');
        text(c,head,24,105,42,'#fff9e8',481,600);
        c.fillStyle='#ead0a6';c.fillRect(24,128,514,2);
        text(c,a,24,174,26,'#d0e5da',522);
        text(c,b,24,216,26,'#d0e5da',522)
     },title);
     m.panel(x,2.846,-3.932,3.128,1.39,.134,0xa48762,oak);
     R8.printOn(m.node,t,x,2.845,-3.855,3.057,1.294);
     for(let k of [-1,1]){
        const u=x+k*1.288,H=6.454+.76*sin(u*.352)+.621*cos(.242*-3.932)+.039*u;
        m.pole([u,3.5,-3.932],[u,H-.11,-3.932],.017,0x605646,metal,6)
     }
     geomBlocked(m,x,-3.932,3.136,.139,2.151,1.393,'sign')
   }
   for(let [i,x] of [-17.051,-4.698,4.913,25.122].entries()){
     const sign0=x<0?1:-1;
     actionAt(m.x+x+sign0*1.114,m.y,m.z+5.369,1.09,['候车','阅览','旅程规划','邮务等候'][i]+' · 入座',
       ()=>seatPause(m.x+x,m.y+1.337,m.z+5.369,sign0*PI*.5,-.117,'旅客中心 · 休息'),.438);
     const u=x-sign0*.574;
     m.panel(u,.604,5.369,.211,1.202,3.167,0xbfa383,oak);
     m.panel(u,1.237,5.369,.278,.081,3.223,0x496960,plain);
     geomBlocked(m,u,5.369,.28,3.223,0,1.286,'wall')
   }
   // Brass handle pulls, locker numbers and the return ledge.
   for(let j=0;j<8;j++){
      const x=11+7.109*((j+.5)/8-.5);
      for(let v=0;v<4;v++){
         m.panel(x-.26,.21+3.183*(v+.5)/4,-6.969,.042,.278,.079,gold,metal)
      }
      sign(m,x,3.167,-6.976,'0'+(j+1),'',.367,0,'#355352')
   }
   for(let [j,x] of [[0,11],[1,21]]){
     actionAt(m.x+x,m.y,m.z-5.744,1.439,j?'邮局 · 窗口投递':'行李柜 · 存取',()=>service(j?'post':'luggage'),.501)
   }
 }
 function foodFinish103(m,oven){
   // The refrigerated row has a continuous visible drain and kick rail.
   for(let s of [-1,1]){
     for(let i=0;i<2;i++){
       const x=s*(5.03+9.418*i);
       for(let k=0;k<24;k++)m.panel(x+(k-11.5)*.347,.231,-14.718,.237,.032,.019,0x364847,metal);
       m.panel(x,2.506,-15.261,8.667,.117,1.091,0xc4ccbb,metal);
       lineLamp(m,x,2.421,-14.718,8.5,.041)
     }
     const z=6.757,x=27.92+s*4.151;
     bayLight103(oven,x,z,3.271,2.311,5.1,1.442,0xe1c9a4);
     for(let j=0;j<3;j++){
        const X=x-.824+j*.816;
        oven.panel(X,3.238,z,.048,.224,1.761,0xb49362,oak)
     }
   }
   // Bound the preparation bay at the rear while keeping every labelled
   // bread shelf and its approach clear.
   for(let k of [-1,1]){
     const u=27.125+k*3.914;
     return103(oven,u,-2.877,2.773,2.332,0xdacbb3,true);
     const X=27.91+k*7.094;
     vignette103(oven,X,2.117,5.744,3.051,k<0?3:1,-k*PI/2);
     geomBlocked(oven,X,5.744,.16,3.063,1.08,2.213,'wall')
   }
   // The sign reads the same package price as the staffed register.
   const bundle=civicSpec.services.market;
   // A separate blade above the right-hand picnic service aisle. The
   // hangers terminate on the sloping canopy, away from the checkout sign.
   const px=3.318,pz=-5.105,py=3.3475,height=.493,top=py+height*.5;
   m.panel(px,py,pz,1.914,height,.076,0x6b885e,plain,.018);
   for(const u of [px-.725,px+.725]){
     const h=lanternY(u);
     m.pole([u,top,pz],[u,h,pz],.014,iron,metal,8);
     m.disc(u,h-.048,pz,.033,.064,copper,metal,10);
     m.disc(u,top+.03,pz,.029,.06,copper,metal,10)
   }
   const tariff=R8.signTexture(640,156,(c,W,H)=>{
     c.fillStyle='#386556';c.fillRect(0,0,W,H);
     c.fillStyle='#fff3d5';c.textAlign='center';c.textBaseline='middle';
     c.font='600 74px "PingFang SC",sans-serif';
     c.fillText('野餐篮   '+bundle.price+' 岛币',320,55,W-40);
     c.font='500 29px Georgia,serif';c.fillText('PICNIC BASKET',320,124,W-40)
   },'鲜市 · 野餐篮');
   R8.printOn(m.node,tariff,px,py,pz+.04,1.828,1.828*156/640,0,true)
 }

 function visitor(){
   const m=lot('青潮广场 · 阴棚驿站',-51,-318),n=detail(m,'寄存区与集邮台',72);
   deck(m,3.861,0,54.225,28.919,0,0xd5c4a7);
   wall(m,3.783,-10.873,51.516,.328,5.797,0xd4c3a3,oak);
   for(let u of [-21.964,29.501])windowRun(m,[u,-10.691],[u,9.916],5.471,0,2.519,glass,0x926951);
   for(let u of [-18.886,-8.071,6.166,15.629,26.736]){
     for(let z of [-8.116,8.477]){
       post(m,u,z,5.677,.207,tea,timber);
       m.pole([u,3.476,z],[u-1.793,5.862,z],.122,0xa6734b,timber);
       m.pole([u,3.476,z],[u+1.793,5.862,z],.122,0xa6734b,timber);
       m.disc(u,.317,z,.347,.611,copper,metal,14)
     }
   }
   const pos=(u,v,dy)=>[u,6.454+.76*sin(u*.352)+.621*cos(.242*v)+.039*u+dy,v];
   for(let i=0;i<67;i++){
     let u=-23.32+i*.818,v=u+.818;
     for(let j=0;j<10;j++){
      const a=-12.717+2.591*j,b=a+2.591;
      m.face(pos(u,a,0),pos(u,b,0),pos(v,b,0),pos(v,a,0),0xd3c7a5,grit);
      m.face(pos(u,a,-.233),pos(v,a,-.233),pos(v,b,-.233),pos(u,b,-.233),0xb88653,oak);
      if(i%2===0)m.pole(pos(u,a,-.27),pos(u,b,-.27),.062,0x7a563c,timber,6);
      if(i%7===0)m.pole(pos(u+.333,a,-.264),pos(u+.333,b,-.264),.023,line,light,5);
      if(j===0||j===9){let k=j?b:a;
       m.face(pos(u,k,0),pos(v,k,0),pos(v,k,-.232),pos(u,k,-.232),0x4c766b,metal)
      }
     }
   }
   geomBlocked(m,3.725,0,54.793,25.81,4.93,3.989,'roof');
   portEntrance10(m);
   const tenants=[
    [-13,'岛际接驳','SHUTTLE','#2c6261'],[0,'旅客中心','GUEST SERVICES','#2c6261'],
    [11,'行李寄存','LEFT LUGGAGE','#755233'],[21,'双莓邮局','POST OFFICE','#a44137']
   ];
   for(let [x,name,en,c] of tenants){
     brand(m,x,4.344,10.481,name,en,4.022,c);
     for(let k of [-1,1])m.pole([x+1.417*k,4.667,10.424],pos(x+1.417*k,10.424,-.041),.018,0xa7a296,metal,6);
     reception(m,x,-.562,x===0?6.682:4.764,name,en,x===21?0x83382b:x===11?tea:sea);
     for(let k of [-1,1])drop(n,x+1.471*k,-.631,5.926,2.773,.186)
   }
   // Steel luggage lockers and labelled letter boxes.
   for(let [x,w,col] of [[11,7.109,0x647e77],[21,7.623,0xa54436]]){
    const nX=x===11?8:11,nY=x===11?4:8;
    for(let i=0;i<nX;i++)for(let j=0;j<nY;j++){
      const u=x+w*((i+.5)/nX-.5),v=.21+3.183*(j+.5)/nY;
      n.panel(u,v,-7.41,w/nX-.037,3.18/nY-.036,.833,j%3===i%2?col:x===11?0x82978c:0xb86343,plain);
      n.panel(u+.14,v,-6.964,.057,.114,.039,ivory,metal);
      n.panel(u,v-.078,-6.96,.183,.013,.021,iron,plain)
    }
    geomBlocked(n,x,-7.41,w,.972,0,3.467,'cabinet')
   }
   // Large ceramic relief map and lines at the information station.
   wall(m,-.421,-7.915,10.441,.293,4.814,ink,metal);
   visitorRelief(n);concourse103(n);serviceFoyer103(n);baggage103(n);guestBench1042(n);
   for(let [x,name] of [[-14.112,'港湾环线'],[-17.226,'山海快线']]){
     kiosk(n,x,-6.021,name,iron);
     actionAt(m.x+x,m.y,m.z-4.681,1.623,'接驳 · 选择站点',()=>service('shuttle'))
   }
   // Luggage trolleys in a marked parking bay.
   for(let i=0;i<3;i++){
    let X=11.891+i*.91,Z=6.183;
    n.panel(X,.142,Z,.781,.083,1.088,0x765439,timber,.031);
    for(let k of [-1,1])for(let h of [-1,1]){
      let x=X+.337*k,z=Z+h*.482;
      n.pole([x,.137,z],[x,1.629,z],.029,copper,metal);
      n.bulb(x,.083,z,.044,.083,.081,iron,plain);
      n.pole([x,1.614,z],[X,1.879,Z],.029,gold,metal)
    }
    n.panel(X,.522,Z,.591,.691,.436,i===0?sea:i===1?coral:0x645943,plain,.079);
    for(let k of [-1,1])n.panel(X+.161*k,.512,Z+.223,.033,.633,.024,0xccc6ad,plain);
    geomBlocked(n,X,Z,.811,1.08,0,1.836,'shelf')
   }
   for(let x of [-17.051,-4.698,4.913,25.122])seat(n,x,5.369,2.983,0xb69c72,x<0?PI/2:-PI/2);
   for(let x of [-21.171,-7.172,6.867,16.441,28.32])pot(n,x,10.445,.533);
   for(let k of [0,1,2]){
     const x=18.542+k*1.359;
     n.panel(x,1.068,9.587,.836,2.128,.72,k===2?sea:plum,metal,.144);
     n.panel(x,1.496,9.965,.538,.076,.049,0x201e1e,plain);
     sign(n,x,1.144,9.979,k===2?'岛内':'邮筒','',.511,0,k===2?'#235755':'#873732');
     geomBlocked(n,x,9.587,.878,.775,0,2.142,'post')
   }
   actionAt(m.x+19.79,m.y,m.z+10.411,2.12,'邮局 · 投递',()=>service('post'));
   m.end();n.end();
   for(let [id,title,x,desc] of [
      ['visitor','旅客中心',-51,'在青潮广场寻找旅程与服务。'],
      ['post','双莓邮局',-30,'在红色邮筒或柜台办理邮务。'],
      ['shuttle','岛际接驳',-64,'在长棚西侧乘坐岛内接驳。'],
      ['luggage','行李寄存',-40,'在旅客中心的储物区寄存行李。']
   ])register(id,title,x,-316,desc)
 }


 // Wide metal stairs. Collision slopes cover the same extent as the treads;
 // the upper landing has a true opening instead of a slab across the stairwell.
 function flightDeck(m,x,z1,z2,width,top,h=6.4){
   let bottom=top-h,len=abs(z1-z2),sign=Math.sign(z2-z1),steps=Math.ceil(h/.169),rise=h/steps,stride=len/steps;
   recordSlope([m.x+x,m.y+bottom,m.z+z1],[m.x+x,m.y+top,m.z+z2],width);
   for(let j=0;j<steps;j++){
     let z=z1+sign*stride*(j+.5),y=bottom+(j+1)*rise;
     m.panel(x,y-rise*.51,z,width,rise*1.026,stride+.004,0x727a78,metal);
     m.panel(x,y-.031,z-sign*(stride*.5-.035),width-.157,.052,.069,0xcca464,metal);
     m.panel(x,y+.004,z,width-.394,.009,.018,0xd7ded6,plain);
     geomBlocked(m,x,z,width,stride+.019,y-.421,.357,'stair');
     for(let k of [-1,1]){
       let u=x+k*(width/2-.062);
       geomBlocked(m,u,z,.142,stride+.024,y-.674,1.742,'rail');
       if(j%4===0)m.panel(u,y+.28,z,.119,1.363,.081,iron,metal)
     }
   }
   for(let k of [-1,1]){
     let u=x+k*(width/2-.062);
     m.face([u,bottom,z1],[u,top,z2],[u,top+1.076,z2],[u,bottom+1.076,z1],0xbae1dc,glass);
     m.face([u,bottom-.497,z1],[u,top-.497,z2],[u,top+.066,z2],[u,bottom+.066,z1],0x2d5261,metal);
     for(let [y,r,c,mat] of [[0,.074,copper,metal],[.04,.023,line,light],[1.064,.057,iron,metal]])
       m.pole([u,bottom+y,z1],[u,top+y,z2],r,c,mat)
   }
   m.face([x-width*.5,bottom-.497,z1],[x+width*.5,bottom-.497,z1],[x+width*.5,top-.497,z2],[x-width*.5,top-.497,z2],0x55554e,metal)
 }

 // Garment panels bend around the shoulders and pick up a few vertical
 // folds below the chest. Each seam shares its hanger's local transform.
 function shirt(m,x,z,angle,tint,style=0,stand=false){
   const c=cos(angle),s=sin(angle);
   const pt=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
   const spindle=(a,b,r,col=0xa87544,mat=oak)=>m.pole(pt(...a),pt(...b),r,col,mat,6);
   const face=(a,b,d,e,color=tint)=>m.face(pt(...a),pt(...b),pt(...d),pt(...e),color,cloth);
   const long=style===2,hem=long?.553:.879;
   const wide=long?.423:.307,contrast=style===1?ivory:style===2?gold:0xe5c189;
   if(!stand){
    const hook=[[0,1.912,0],[0,2.026,0],[-.059,2.108,0],[-.051,2.189,0],[.014,2.223,0],[.078,2.19,0],[.076,2.14,0]];
    m.pipe(hook.map(p=>pt(...p)),.01,0x947152,metal,5,10);
    for(let k of [-1,1])spindle([0,1.944,0],[.287*k,1.791,0],.029);
    spindle([-.282,1.797,0],[.282,1.797,0],.021)
   }
   const levels=[
     [hem,wide,.114],[hem+.029,wide+.008,.112],[1.157,long?.236:.291,.103],
     [1.491,.283,.113],[1.671,.301,.118],[1.789,.302,.109],[1.841,.193,.103],
     [1.869,.143,.107],[1.927,.133,.106]
   ],N=stand?18:12;
   function ring(level,i){
     const [y,rx,rz]=levels[level],a=i*TAU/N;
     const crease=(.007+.009*(1.931-y))*sin(a*5+z*.378+y);
     const v=sin(a),shift=level>=5?(.031*max(0,v)):0;
     return [(rx+crease)*cos(a),y+(.013*sin(a*4)-.012*cos(a))*(1.919-y)-shift,(rz+crease)*v]
   }
   for(let j=0;j<levels.length-1;j++)for(let i=0;i<N;i++){
     const C=j===0&&style===1||j===7?contrast:tint;
     face(ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1),C)
   }
   for(let k of [-1,1]){
     // Each sleeve curves out and away from the torso, with a separate cuff.
     const bands=[[.239,1.739,.057],[.339,1.697,.111],[.439,1.521,.119],[.446,1.494,.113]];
     const part=(j,i)=>{
       const [dx,y,r]=bands[j],a=i*TAU/8;
       return [k*(dx+cos(a)*r*.832),y+.533*r*cos(a),sin(a)*r*.758]
     };
     for(let j=0;j<3;j++)for(let i=0;i<8;i++)face(part(j,i),part(j+1,i),part(j+1,i+1),part(j,i+1),j===2?contrast:tint);
     face([k*.014,1.841,.122],[k*.139,1.837,.066],[k*.188,1.777,.108],[k*.077,1.703,.139],contrast);
     if(long)spindle([.263*k,1.296,.039],[.009*k,1.273,.111],.017,contrast,cloth)
   }
   if(style!==2){
     spindle([0,1.817,.128],[0,.908,.127],.009,contrast,cloth);
     if(stand){
       for(let i=0;i<6;i++)m.bulb(...pt(0,1.687-i*.13,.141),.015,.015,.015,bone,metal);
       face([.088,1.586,.115],[.213,1.586,.095],[.199,1.437,.089],[.101,1.413,.107],contrast)
     }
   }
   if(!stand)return;
   m.disc(x,.082,z,.507,.162,tea,timber,22);
   m.disc(x,.179,z,.492,.033,gold,metal,22);
   m.disc(x,.657,z,.044,1.119,copper,metal,10);
   m.disc(x,1.992,z,.102,.173,0xccac7d,oak,14);
   m.disc(x,2.097,z,.121,.083,gold,metal,14);
   if(!long)for(let k of [-1,1]){
     const q=pt(k*.141,.684,0);
     m.panel(...q,.281,.604,.192,ink,cloth,.058,[0,angle,k*.036])
   }
   geomBlocked(m,x,z,1.031,1.013,.03,2.146,'display')
 }
 function garmentStand(m,U,z,v,hues){
   for(let i=0;i<7;i++){
      const u=U-.914+.303*i;
      shirt(m,u,z+2.251,v*1.061,hues[(i+(v>0?2:0))%6],i%3)
   }
   shirt(m,U-v*1.239,z+3.722,-.238*v,v===1?0x317869:0xc47857,v>0?1:2,true);
   geomBlocked(m,U,z+2.251,2.536,1.119,0,2.218,'shelf')
 }


 // Architectural materials. A pale, vein-cut limestone is used for the
 // maritime hotel. The mountain lodge sits on dark mineral bands with
 // fine vertical cuts; ash linings and fabric remain at hand height.
 const pearl10=0xedece6,ivory10=0xf5f2e9,haze10=0x9aafaf,brass10=0x9b846d,
       sweep10=0xc5cccd,umber10=0x443e39,basalt10=0x555a58,ash10=0x9d8270,
       bronze10=0x705645,ink10=0x213841,elm10=0x50665c,marine10=0x244650;
 // One exterior glass specification per wing. Do not route the shower,
 // balcony balustrade or the emitters behind the window through this cache.
 const hotelGlassCache11=new Map(),hotelWindowMaterials11=new Map();
 function aperture11(s){
   if(!hotelGlassCache11.has(s.key)){
     const edge=s.key==='palm'?27:s.key==='tide'?25:s.key==='cedar'?12:17;
     const base=R8.shadedGlass;
     const mat=typeof Veranda10==='undefined'?district(base,'外窗 · '+s.title,true):
       Veranda10.glass(base,{x:s.x,z:s.z-3.58,rx:edge,rz:20.39,angle:0,low:ground,high:level10(s,s.floors)+4.31});
     hotelGlassCache11.set(s.key,mat);hotelWindowMaterials11.set(mat,s)
   }
   return hotelGlassCache11.get(s.key)
 }
 // A single optical plane in a two-depth sash. The cut ends of the
 // reveal are masonry, with a real cap, a sloping sill and framed jambs.
 function framedRun11(m,a,b,H,y,pitch,mat,edge){
   const dx=b[0]-a[0],dz=b[1]-a[1],span=hypot(dx,dz);
   if(span<.045)return;
   const angle=Math.atan2(-dz,dx),ux=dx/span,uz=dz/span;
   const wing=hotelWindowMaterials11.get(mat),sea=wing.hotel==='tide',lobby=m.y<2.125;
   const sign=abs(uz)>.99?(m.x+a[0]>wing.x?1:-1)*(-Math.sign(uz)):(m.z+a[1]<wing.z-12?-1:1)*Math.sign(ux);
   const tx=-uz*sign,tz=ux*sign;
   const wp=(u,h,v)=>[a[0]+u*ux+v*tx,y+h,a[1]+u*uz+v*tz];
   const outer=sea?0x647c81:0x63594b,stoneC=sea?0xd9e2e1:0xd8cdb7;
   const slab=(l,r,h,hh,d,v,c,M)=>{
     if(r-l<.002||hh<.002)return;
     const p=wp((l+r)*.5,h+hh*.5,v);
     m.panel(...p,r-l,hh,d,c,M,0,[0,angle,0]);
   };
   // A run ends at each opening. One envelope covers the fixed sill,
   // glass and jambs while leaving every door clear.
   const mid=wp(span*.5,0,.097);
   geomBlocked(m,mid[0],mid[2],span,.452,y,H,'glass',angle);
   const start=span>4.531?min(span*.156,lobby?1.031:sea?.996:1.372):0;
   const step=lobby?.31:sea?.35:.461,head=lobby?.571:.319,top=H-head;
   const cut=(l,r)=>{
      slab(l,r,0,H,.406,.098,stoneC,alabaster10);
      slab(l+.035,r-.035,.078,.071,.425,.093,outer,metal);
      slab(l,r,H-.159,.048,.431,.094,0x765f4c,metal)
   };
   if(start){cut(0,start);cut(span-start,span)}
   const N=ceil11((span-2*start)/pitch);
   const bay=(span-2*start)/N;
   for(let j=0;j<N;j++){
     const l=start+j*bay,r=l+bay;
     const pad=N>=3&&j>0?(lobby?.48:.317):.0;
     if(pad)cut(l,l+pad);
     const L=l+pad;
     slab(L,r,0,step,.366,.082,stoneC,alabaster10);
     slab(L,r,top,head,.399,.079,stoneC,alabaster10);
     m.face(wp(L,step,-.064),wp(r,step,-.064),wp(r,top,-.064),wp(L,top,-.064),0xa3c7d3,mat);
     for(let k of [-1,1]){
       const X=k<0?L+.041:r-.041;
       slab(X-.04,X+.04,step,top-step,.225,.014,outer,metal);
       const x=X-k*.071;
       slab(x-.027,x+.027,step+.061,top-step-.122,.086,-.069,edge,metal);
       const Y=k<0?step:top-.077;
       slab(L,r,Y,.077,.284,.031,outer,metal);
       slab(L+.071,r-.071,Y+.007,.031,.076,-.118,edge,metal)
     }
     slab(L,r,step-.066,.057,.461,.111,sea?0x9baeb0:0x977859,sea?satin10:oak);
     if(H>4.055)slab(L,r,2.886,.091,.168,.016,outer,metal);
     // The window seat faces the inner rebate. The stone nose and the
     // narrow return light sit inside the collision line of the fixed sill.
     if(sea&&lobby&&m.x>300&&r-L>.46){
       const coal=0x243b3e;
       slab(L+.099,r-.099,step+.058,.031,.052,-.099,coal,metal);
       slab(L+.072,r-.072,step-.041,.044,.181,-.087,0xe8e2ce,alabaster10);
       slab(L+.076,r-.076,step-.078,.025,.058,-.137,0x866445,satin10);
       slab(L+.115,r-.115,top-.092,.018,.05,-.103,coal,metal);
       for(const f of [L+.104,r-.104]){
         slab(f-.017,f+.017,step+.071,top-step-.16,.027,-.094,coal,metal);
         slab(f-.009,f+.009,step+.081,top-step-.18,.016,-.112,0xb59457,satin10)
       }
       if(H>4.055){
          slab(L+.065,r-.065,2.878,.016,.064,-.088,coal,metal);
          slab(L+.065,r-.065,2.952,.012,.047,-.11,0xa68c57,satin10)
       }
     }
   }
 }
 function ceil11(n){return max(1,Math.ceil(n))}
 // Green pockets grow off the outer lip, clear of the room's sliding rail.
 // LOD is shared by each floor, and the vine silhouettes do not require
 // transparent leaf cards or random calls into the island generator.
 function lipGarden11(m,g,x,z,w,salt,sea=false){
   const h=sea?.381:.527;
   m.panel(x,h*.5,z,w,h,.684,sea?0xadc0ba:0xc5bca9,alabaster10);
   m.panel(x,.098,z+.352,w,.068,.056,0x5d6863,metal);
   m.panel(x,h+.022,z,w-.108,.065,.585,0x414b38,plain);
   geomBlocked(m,x,z,w,.696,0,h+.174,'planter');
   const count=Math.ceil(w*2.35);
   for(let j=0;j<count;j++){
     const a=(j+.51)/count-.5,u=x+(w-.181)*a,t=hash(j+salt,Math.floor(m.y*137)),l=.443+.751*t+.548*(.5+.5*sin(a*8.331+salt));
     const col=[0x486956,0x758652,0x3b6257,0x608065][(salt+j)%4];
     const v=z+.112+.123*sin(j*1.743);
     const crest=h+.251+.301*hash(2*salt,j);
     const A=[u-.267,h+.04,z-.18],B=[u+.28,h+.071,z-.19],C=[u+.21,h+.132,z+.342],D=[u-.204,h+.131,z+.317];
     m.face(A,[u-.068,crest,v],C,D,col,plain);
     m.face(C,[u-.068,crest,v],A,B,col,plain);
     if(j%3===0)fernSites.push([m.x+u,m.y+h+.028,m.z+v,.62+.421*t,j*.983,j%4]);
     for(let d=0;d<3;d++){
       const X=u+(d-1)*.126,drop=l*(1-.195*d),Z=z+.577+.035*d;
       const tip=[X+.09*sin(j*2.43),h-drop,Z];
       g.face([X-.064,h+.177,v],[X+.07,h+.167,v],[X+.103,h+.041,Z],[X-.09,h+.071,Z],col,plain);
       g.face([X-.09,h+.071,Z],[X+.103,h+.041,Z],tip,tip,col,plain);
       for(let a=0;a<4;a++){
         const q=.259*a,R=X+.069*q*sin(j*2.43),H=h-drop*q;
         const s=a%2?1:-1;
         g.face([R,H,Z],[R+s*.081,H+.044,Z+.034],[R+s*.14,H-.049,Z+.092],[R+s*.046,H-.092,Z+.049],a%3?col:0x839456,plain)
       }
     }
   }
 }
 // Broad horizontal rooms behind the stone bands, with the terrace edges
 // stepped back along the water and the western garden independently.
 function lodgeFacade11(m,s,f,p){
   const low=p.low,top=f===s.floors,H=bay10(s,f);
   const left=p.off-p.w,right=p.off+p.w,z=p.front;
   const edge=0xe3ddce,lightOak=0xa88361,shadow=0x46534e,stoneC=0xc7bdab;
   const g=detail(m,s.title+' · 露台收边 '+f,124);
   // A recessed gutter, outer fascia and a warm ventilated soffit.
   const loop=outline10(p,.005,5),inside=outline10(p,.628,5);
   for(let j=1;j<loop.length;j++){
     const A=loop[j-1],B=loop[j],C=inside[j],D=inside[j-1];
     if((A[1]+B[1])*.5< -13.16)continue;
     const at=(v,h)=>[v[0],h,v[1]];
     m.face(at(A,-.018),at(A,-.482),at(B,-.482),at(B,-.018),edge,alabaster10);
     m.face(at(A,-.483),at(A,-.535),at(B,-.535),at(B,-.483),shadow,metal);
     m.face(at(A,-.534),at(B,-.534),at(C,-.641),at(D,-.641),lightOak,oak);
     g.face(at(C,-.632),at(D,-.632),at(D,-.669),at(C,-.669),brass10,metal)
   }
   const beamZ=z-.788;
   m.panel(p.off,-.679,beamZ,2*p.w-1.422,.294,.31,0x887055,timber);
   geomBlocked(m,p.off,beamZ,2*p.w-1.422,.331,-.83,.354,'roof');
   const count=ceil11((p.w*2-1.82)/.663);
   for(let j=0;j<=count;j++){
     const x=L(left+.911,right-.911,j/count);
     g.panel(x,-.561,z-1.39,.102,.176,2.341,lightOak,oak)
   }
   if(top){
     for(let sign of [-1,1])lipGarden11(m,g,sign*(low?11.811:5.138),z-.487,low?7.24:4.642,f+sign);
     g.end();return
   }
   // Stone returns on the sleeping wings. The through-bridge runs behind
   // z=-8; no blade or abutment is placed in that corridor.
   for(let sign of [-1,1]){
     const X=s.w*sign;
     const outer=sign<0?left:right;
     const tooth=min(abs(outer-X)-.14,.707);
     if(tooth>.237){
       for(let [v,d] of [[-5.636,3.074],[1.13,1.651],[6.241,2.299]]){
         const x=X+sign*(tooth/2+.02);
         wall(m,x,v,tooth,d,H-.435,stoneC,alabaster10);
         m.panel(x+sign*(tooth/2+.01),1.816,v,.074,3.302,d-.187,0xded5c4,stone)
       }
     }
     if(!low){
       // Split screens follow the changing deck, not the stair tower.
       const x=outer-sign*.607;
       // Each two-storey cluster turns its screen towards a different
       // patch of the valley. A wider solid return anchors the corner.
       const cluster=f<=3?0:f<=6?1:2;
       const angle=[.321,-.583,.667][cluster];
       const pier=cluster===1?1:cluster===2?0:2;
       for(let j=0;j<3;j++){
         const v=-5.637+j*5.529;
         if(j===pier){
           const d=cluster===1?4.719:3.553;
           wall(m,x,v,.571,d,H-.458,edge,alabaster10);
           m.panel(x+sign*.301,H*.503,v-d*.5+.132,.087,H-.657,.153,0x777869,metal);
           g.panel(x+sign*.345,H*.504,v-d*.5+.124,.017,H-.801,.044,0xffe6bd,litTrim10);
           continue
         }
         const n=(j===1?6:9)+(cluster===1?0:2);
         for(let k=0;k<n;k++){
           const V=v+(k-(n-1)/2)*.258;
           m.panel(x,(H-.562)/2,V,.282,H-.562,.098,j===1?0xc1ad90:0xb49d7e,oak,0,[0,sign*angle,0])
         }
         geomBlocked(m,x,v,.303,.258*n,0,H-.532,'screen')
       }
       m.panel(x,.243,.11,.443,.486,13.966,stoneC,alabaster10);
       geomBlocked(m,x,.11,.443,13.966,0,.485,'wall')
     }
     // The party-wall reveal stays outside the chair and viewing area.
     const u=sign*(s.w-.243);
     wall(m,u,8.781,.405,3.16,3.49,edge,alabaster10);
     g.panel(u-sign*.209,.102,8.79,.049,.105,3.171,shadow,metal)
   }
   const units=low?[-16.7,0,16.7]:[0],bay=8.35;
   for(const u of units){
     const side=(u>1?1:u< -1?-1:f%2?1:-1);
     for(let k of [-1,1]){
       const x=u+k*(bay-.67),width=k===side?1.09:.813;
       const t=9.936;
       wall(m,x,t,width,.528,H-.482,edge,alabaster10);
       g.panel(x,1.746,t+.283,width-.194,3.336,.078,0xbba98d,oak);
       m.panel(x,.188,t,width+.082,.376,.561,0x726f63,cliff10)
     }
     const x=u+side*5.986;
     const n=low?6:7;
     for(let j=0;j<n;j++)m.panel(x+side*.24*j,1.754,10.075,.082,3.504,.327,lightOak,oak,0,[0,side*.416,0]);
     geomBlocked(m,x+side*.12*(n-1),10.075,n*.24+.111,.39,0,3.512,'screen');
     const t=10.183;
     m.panel(u,3.59,t,2*bay-.993,.247,.652,0x897356,oak);
     m.panel(u,3.751,t,2*bay-.961,.092,.706,0x50483e,metal);
     // The top of the recessed loggia is a substantial return, not glass.
     m.panel(u,3.818,8.743,2*bay-.482,.305,3.317,0xba9a7a,oak);
     geomBlocked(m,u,8.743,2*bay-.482,3.317,3.46,.504,'roof');
     const width=low?5.236+.993*(f-2)+1.487*(u===0?1:0):f%3===1?7.317:5.367;
     const seat=side*(bay-.837-width*.5-(low&&f===3?1.987:0));
     lipGarden11(m,g,u+seat,z-.516,width,Math.round(u+61)+f);
     // Parts of the outer deck are best read from the adjacent cliff path.
     if(z>13.362){
       const a=u-side*4.796;
       m.panel(a,.184,z-1.091,3.654,.368,1.347,edge,alabaster10);
       geomBlocked(m,a,z-1.091,3.654,1.347,0,.369,'bench');
       g.panel(a,.404,z-1.096,3.387,.089,1.171,0xa3987e,timber)
     }
   }
   // A deep, stepped stone end carries the outside of the east wing;
   // matching screens on the two floors slide past one another.
   if(low){
     for(const sign of [-1,1]){
       const wing=sign<0?left:right,x=wing-.726*sign;
       const z=f===2?.081:4.437;
       wall(m,x,z,.697,6.117,H-.482,0xd8d0bf,alabaster10);
       m.panel(x+sign*.369,1.783,z,.071,3.263,5.715,0xb5b2a6,alabaster10);
       for(let j=0;j<11;j++)m.panel(x,2.189,z-3.341-.307*j,.413,4.318,.115,0xab8b66,oak,0,[0,sign*.436,0]);
       geomBlocked(m,x,z-4.871,.452,3.417,0,4.359,'screen')
     }
   }
   // Shear blades bear the upper slabs. Cells step in from the exposed ends.
   const next=plan10(s,f+1);
   for(let k of [-1,1]){
     const x=k<0?max(left,next.off-next.w)+.744:min(right,next.off+next.w)-.744;
     const v=min(z,next.front)-1.58;
     if(abs(x)>s.w+.519){
       wall(m,x,v,.55,2.077,H-.424,edge,alabaster10);
       g.panel(x+k*.284,H*.46,v,.054,H*.912,1.718,0xc5b292,stone)
     }
   }
   g.end()
 }

 // A stone stair lantern. Each slot spans a full flight, with daylight
 // falling along the climbing handrail. Sills follow the half-landings.
 function lantern11(m,s,f,H){
    const cap=f===s.floors,sideH=cap?4.31:H,lower=f<4;
    const ash=0xbcb5a6,porcelain=0xe0dbce,flax=0xb59875,alloy=0x626b68;
    const v0=-25.832,v1=-13.738;
    for(const k of [-1,1]){
      const x=5.456+2.839*k;
      const band=(l,r,c,M,d=.443)=>{
        m.panel(x+.128*k,sideH*.5,(l+r)*.5,d,sideH,r-l,c,M)
      };
      const slot=(l,r)=>{
        const X=x+k*.074,top=sideH-.12,base=.116;
        m.face([X,base,l],[X,base,r],[X,top,r],[X,top,l],0xa3c7d3,aperture11(s));
        for(const v of [l,r])m.panel(X+k*.086,sideH*.5,v,.215,sideH,.144,alloy,metal);
        for(const h of [.074,sideH-.074])m.panel(X+k*.096,h,(l+r)*.5,.296,.148,r-l,alloy,metal);
        if(r-l>1.6)m.panel(X+k*.086,sideH*.5,(l+r)*.5,.221,sideH,.087,alloy,metal)
      };
      const offset=lower?.938:f<=7?.432:0;
      const A=v0+2.384,B=v0+4.114,C=-17.78-offset,D=-15.114-offset;
      band(v0,A,ash,alabaster10);
      slot(A,B);
      band(B,C,porcelain,alabaster10,.539);
      slot(C,D);
      band(D,v1,ash,alabaster10);
      // Offset the shadow gap from the junction between successive floors.
      m.panel(x+k*.401,.032,(B+C)*.5,.022,.067,C-B,0x938e83,metal);
      for(const v of [A+.208,D-.286]){
        m.panel(x+.43*k,sideH*.5,v,.475,sideH,.135,flax,oak);
        if(v>A+.5)m.panel(x+.607*k,sideH*.5,v-.074,.066,sideH,.028,0xffe1b5,litTrim10)
      }
      geomBlocked(m,x+.234*k,(v0+v1)/2,.721,v1-v0,0,sideH,'wall')
    }
    const z=-25.856;
    for(const k of [-1,1]){
      const x=5.456+k*2.113;
      m.panel(x,sideH*.5,z,2.272,sideH,.527,porcelain,alabaster10);
      m.panel(x-k*1.041,sideH*.5,z-.33,.161,sideH,.279,flax,oak)
    }
    m.face([4.47,0,z],[6.442,0,z],[6.442,sideH,z],[4.47,sideH,z],0xa3c7d3,aperture11(s));
    const h=cap?sideH-.172:sideH*.5-.129;
    m.panel(5.456,h,z,2.116,.275,.371,alloy,metal);
    m.panel(5.456,h-.066,z-.192,1.938,.043,.041,0xffdaac,litTrim10);
    geomBlocked(m,5.456,z,6.498,.55,0,sideH,'wall');
    if(cap){
      deck(m,5.456,-19.867,7.745,13.86,sideH+.189,porcelain,alabaster10,.368);
      m.panel(5.456,sideH+.231,-19.867,7.333,.09,13.462,alloy,metal)
    }
 }

 // Masonry shoes, paired timber struts and a recessed metal splice.
 function gardenPier11(m,x,z,h,base=0){
    const H=h-base;
    m.panel(x,base+.341,z,.644,.681,.636,0xbcb8ac,alabaster10);
    m.panel(x,base+.702,z,.512,.057,.534,0x46524d,metal);
    for(let s of [-1,1]){
      m.panel(x+s*.123,base+(H+.724)*.5,z,.218,H-.712,.394,0xa58868,oak);
      m.panel(x+s*.252,h-.227,z,.037,.533,.366,0x56615e,metal);
      m.panel(x+s*.526,h-.416,z,.167,1.021,.253,0xa88e70,oak,0,[0,0,-s*.88])
    }
    m.panel(x,h-.124,z,.759,.242,.563,0x5c655e,metal);
    geomBlocked(m,x,z,.644,.636,base,H,'post');
    geomBlocked(m,x,z,1.862,.363,h-.814,.823,'post')
 }
 function gardenEntry11(m,front){
    // The dock sits above a slate plinth; a continuous brass threshold
    // crosses the timber boarding without a step at either end.
    deck(m,0,19.254,20.917,8.587,-.012,0x9c8263,oak,.178);
    m.panel(0,-.202,19.224,20.571,.092,8.351,0x434b45,metal);
    for(let s of [-1,1]){
      m.panel(10.38*s,-.094,19.279,.137,.158,8.452,0x77654e,timber);
      m.panel(s*2.844,-.004,19.214,.056,.009,8.372,brass10,metal);
      m.panel(s*7.975,-.031,23.529,4.742,.079,.047,0xd1b993,metal)
    }
    for(let j=0;j<28;j++)m.panel(0,-.008,15.053+j*.312,20.748,.005,.014,0x776a5a,plain);
    const Z=20.312;
    lodgeRoof10(m,0,Z,26.314,8.362,4.344,1.074);
    for(let k of [-1,1])for(let u of [5.056,10.219]){
      gardenPier11(m,u*k,22.093,4.228,-.011);
      m.panel(u*k,4.078,Z,.307,.407,8.029,0x857459,timber)
    }
    m.panel(0,4.006,22.093,25.002,.417,.364,0x978568,oak);
    m.panel(0,4.291,16.727,25.302,.399,.353,0xc7b795,oak);
    nameplate10(m,0,3.659,23.713,'岩木温泉旅馆','S T O N E   G A R D E N',4.014,true);
    for(let s of [-1,1]){
      m.panel(s*1.594,4.057,23.666,.036,.921,.037,0x696656,metal);
      const x=7.663*s;
      m.panel(x,.458,20.897,3.718,.921,.58,0xe2daca,alabaster10);
      m.panel(x,.952,20.891,3.751,.076,.676,0xb8a98f,stone);
      m.panel(x,.144,21.191,3.471,.033,.022,0xffdfac,litTrim10);
      geomBlocked(m,x,20.897,3.751,.676,-.011,1.01,'wall');
      for(let j=0;j<5;j++)fernSites.push([m.x+x+(j-2)*.651,m.y-.008,m.z+20.123,.791+.157*cos(j*2.33),j,j%4])
    }
 }
 // Planted rock islands. The edging, ground cover and collision strips
 // share the same curved sections. The middle of the walk stays level.
 function islandBed11(m,x,z,w,d,h,base){
   const long=w>d,wide=max(w,d),deep=min(w,d),seed=Math.round(73*x+317*z);
   const n=max(1,Math.floor(wide/5.263)),coastal=z>40&&wide>15;
   const at=(u,v,Y)=>[x+(long?u:v),Y,z+(long?v:u)];
   const old=Math.ceil(wide/.94);
   for(let j=0;j<old;j++){random();random();random()}
   // A long island splits at a grass saddle. Each end has its own rise.
   const count=coastal?2:1;
   for(let b=0;b<count;b++){
     const t=hash(seed,b*33),r=hash(b+241,seed);
     const L=wide*(coastal?(b?.337:.567):.724+.181*t),D=deep*(.707+.233*r);
     const shift=coastal?(b?.314:-.195)*wide:(.5-r)*.106*wide;
     const sway=(t-.5)*.158*deep,top=base+.154+.256*r;
     const N=12,phase=6.28*r;
     function section(a){
       const R=sqrt(max(0,1-a*a));
       const u=shift+L*.5*a,v=sway+.081*D*sin(2.184*a+phase);
       const half=R*D*(.431+.049*sin(3*a+phase));
       return [u,v-half,v+half]
     }
     for(let i=0;i<N;i++){
       const l=section(i*2/N-1),q=section((i+1)*2/N-1),mid=section((i+.5)*2/N-1);
       const A=at(l[0],l[1],top),B=at(l[0],l[2],top),C=at(q[0],q[2],top),E=at(q[0],q[1],top);
       m.face(...(i===0?[B,C,E,A]:[A,B,C,E]),0x5c6247,plain);
       const [X,_,Z]=at(mid[0],(mid[1]+mid[2])*.5,0),len=q[0]-l[0],breadth=mid[2]-mid[1];
       bodyAt(m.x+X,m.z+Z,long?len+.009:breadth,long?breadth:len+.009,m.y+base-.041,m.y+top+.148,'planter');
       for(let k of [1,2]){
         const P=[...at(l[0],l[k],top)],Q=at(q[0],q[k],top);
         const R=[Q[0],base-.059,Q[2]],S=[P[0],base-.059,P[2]];
         m.face(P,Q,R,S,0x9f9b8f,alabaster10);
         if((k===2&&i>1&&i<10)||i===1||i===10){
           const a=[P[0],P[2]],b=[Q[0],Q[2]];
           segment(m,a,b,.203,top-.029,.117,0xd3cabb,alabaster10);
           if(k===2&&i>2&&i<9&&wide>5.9)segment(m,a,b,.137,top-.067,.029,0xffd8a5,litTrim10)
         }
       }
     }
     const treeN=coastal?(b?1:2):n;
     for(let k=0;k<treeN;k++){
       const range=section(((k+.5)/treeN-.5)*1.196+.22*(r-.5));
       const [X,Y,Z]=at(range[0],lerpBed(range,.321+.368*hash(seed,k*13)),top-.053);
       wildStone.coconut(m.x+X,m.y+Y,m.z+Z,h*random(.792,1.175)*(.751+.387*hash(seed+7,k+b*31)),random(0,TAU));
       wildStone.grow(m.x+X+.317,m.y+top-.024,m.z+Z+.271,1.237,random(0,TAU),.761,k%6,1.033)
     }
     function lerpBed(range,u){return range[1]+(range[2]-range[1])*u}
     const q=ceil11(L*D*.819);
     for(let i=0;i<q;i++){
       const range=section(((i+.5)/q-.5)*1.814),a=hash(131*i+seed,b+17);
       const [U,Y,V]=at(range[0],lerpBed(range,.137+.733*hash(seed,i)),top-.036);
       fernSites.push([m.x+U,m.y+Y,m.z+V,.691+.971*a,phase+2.4*i,i%4]);
       if(i%5===1)m.primitive(boulders.geo['stone'+((i+b)%6)+'L'],U,Y+.051,V,.426+.297*a,.283+.53*a,.472,0x8a897d,cliff10,[.151,i*.3,.031])
     }
   }
 }
 function stonePath11(m){
   // Shallow stone thresholds break the changes of level at all four
   // exits. Each tread is a real slab registered at its finished height.
   for(const k of [-1,1]){
     deck(m,k*18.347,17.698,4.683,3.182,-.151,0xd7cebb,alabaster10,.149);
     deck(m,k*18.347,16.682,4.214,1.151,-.071,0xbca884,alabaster10,.092);
     deck(m,k*10.892,22.357,.887,2.333,-.104,0xc0ac89,alabaster10,.177)
   }
   deck(m,0,23.947,6.111,.811,-.088,0xb7a68d,alabaster10,.166);
   deck(m,-40.1,14.139,5.567,1.846,-.092,0xd0c4ae,alabaster10,.13);
   // Individual stone landings laid over the continuous level approach.
   for(let i=0;i<11;i++){
     const u=(i%2?-1:1)*(.233+.16*hash(i,69)),v=25.451+2.176*i;
     const w=4.712+.566*sin(.91*i),h=-.196+.013*cos(.771*i);
     disk(m,u,v,w,2.094,h-.083,.083,.184,i%3?0xd8cdb8:0xbdb8aa,alabaster10);
     R8.floor(m.x+u,m.z+v,w,2.094,m.y+h,.086)
   }
   for(let s of [-1,1]){
     const X=s*11.849,Z=32.134;
     // An unbroken stone weir with staggered returns on the garden side.
     const a=Z+.438*s;
     m.panel(X,.298,a,5.812,1.119,.451,0xbdb7a6,alabaster10);
     m.panel(X,.881,a,5.903,.081,.537,0xe6deca,stone);
     geomBlocked(m,X,a,5.9,.539,-.222,1.151,'wall');
     for(let j=0;j<8;j++){
       const x=X+(.5-(j+.5)/8)*5.54;
       const y=.404+.351*hash(j+64,s*17);
       m.panel(x,.331,a+.297,.513,y,.189,0x75847a,cliff10);
       fernSites.push([m.x+x,m.y+.064,m.z+a+.48,.664+.54*hash(j,s),j*1.77,j%4])
     }
     m.panel(X,.791,a+.231,5.481,.037,.041,0xffebc7,litTrim10)
   }
 }

 // The public slabs keep their surveyed levels. Air supply and curtain
 // tracks live above a lower finished ceiling over each private suite.
 function ceilingFinish11(shell,m,r,sx,accent,lam){
   const h=r.clearH,w=r.w,lodge=!r.ocean,cream=lodge?0xeadfce:0xe5e8e5,
     sand=lodge?0xc7aa87:0xadaba4,trim=lodge?0x776956:0x53646c;
   const top=r.h-.482;
   // The complete suspended volume also stops the camera and jumps. The
   // lower edge of the window head and the pelmet meet this same datum.
   shell.panel(0,(h+top)/2,.031,2*w-.179,top-h,14.515,cream,alabaster10);
   geomBlocked(shell,0,.031,2*w-.179,14.515,h,top-h,'ceiling');
   for(let s of [-1,1]){
     const U=s*(w-.278);
     for(let z of [-4.789,1.427,5.603]){
       m.panel(U,h-.058,z,.16,.09,1.502,trim,metal);
       for(let i of [-1,0,1])m.panel(U+.037*i,h-.109,z,.018,.017,1.373,0x29373b,metal)
     }
     const W=w-1.15;
     m.panel(s*(1.073+W*.5),.056,-7.047,W,.102,.054,trim,timber);
     m.panel(s*(w-.623),.057,7.068,.981,.104,.083,sand,oak);
     m.panel(s*(w-.601),h-.109,0,.741,.177,13.91,cream,stone);
     m.panel(s*(w-.961),h-.229,0,.092,.086,13.893,trim,metal);
     // Narrow reveal illuminates the recess above the baffle.
     m.panel(s*(w-.896),h-.201,0,.055,.037,13.571,0xd6bf90,metal);
     const x=s*(w*.5+.636),z=7.057;
     for(let i of [0,1]){
       m.panel(x,.017,z+i*.067,w-1.245,.027,.028,trim,metal);
       m.panel(x,h-.084,z+i*.067,w-1.245,.151,.043,trim,metal)
     }
     m.panel(s*1.251,h*.5,7.135,.071,h,.083,trim,metal);
     m.panel(s*1.327,h*.5,7.137,.036,h,.049,sand,metal);
     m.panel(s*(w-.319),h*.474,6.878,.57,h*.935,.145,lodge?0xe6d9bf:0xe6e7e1,cloth);
     // Gently bowed linen returns. Face normals follow each pleat.
     const p=(j,y)=>[s*(w-.836+.776*j/14),y,6.69+.075*cos(j*PI*.74)+.039*sin(y*1.07+j*.61)];
     for(let j=0;j<14;j++)for(let t=0;t<3;t++){
       const y=.047+(h-.224)*t/3,Y=.047+(h-.224)*(t+1)/3;
       m.face(p(j,y),p(j+1,y),p(j+1,Y),p(j,Y),j%3?0xf2ecdf:0xe0d8c9,cloth)
     }
   }
   // A level threshold, with the door sliding on the rear track.
   shell.panel(0,.013,7.181,2.398,.024,.201,trim,metal);
   m.panel(0,.025,7.149,2.372,.009,.021,0xa99a7d,metal);
   shell.panel(0,h-.143,7.216,2.493,.281,.289,trim,metal);
   const px=lodge?-.347:-2.356,W=lodge?6.424:7.064;
   for(let s of [-1,1]){
     m.panel(px+s*(W/2-.086),h-.26,.149,.136,.112,7.326,cream,stone);
     m.panel(px,h-.26,.149+s*3.479,W-.276,.112,.119,cream,stone)
   }
   // Low-contrast woven rug, with narrow selvage and irregular cut yarn.
   const rw=r.plan==='twin'?5.863:5.213,cx=-2.42,cz=-.702;
   for(const side of [-1,1]){
     const v=cz+side*2.134;
     m.panel(cx,.004,v,rw,.006,.044,0xbcb4a3,cloth);
     for(let j=0;j<57;j++){
       const u=cx+rw*((j+.5)/57-.5);
       m.panel(u,.005,v+side*.033,.029,.004,.047+.036*hash(j,side),0xcac0ad,cloth,0,[0,.21*sin(j),0])
     }
   }
   if(r.plan!=='soaking'){
     const d=4.084,w0=4.682;
     m.panel(sx,.0037,d,w0,.0054,3.724,lodge?0xd4c8ac:0xc3d2d0,cloth,0,[0,lodge?-.012:.018,0]);
     // End table and reading lamp share one footprint.
     const x=sx+2.478,z=2.249;
     m.disc(x,.067,z,.263,.106,trim,metal,14);
     m.disc(x,.328,z,.052,.521,trim,metal,8);
     m.disc(x,.576,z,.343,.066,sand,oak,18);
     m.disc(x,.631,z,.155,.048,trim,metal,11);
     m.disc(x,.998,z,.019,.697,trim,metal,7);
     m.disc(x,1.286,z,.234,.292,cream,cloth,18);
     lam.disc(x,1.132,z,.211,.021,0xffe6c3,litTrim10,16);
     m.disc(x,1.442,z,.049,.036,trim,metal,11);
     geomBlocked(m,x,z,.685,.685,.005,1.466,'lamp')
   }
   // Ribbed timber luminaire at the desk or reading nook.
   const dropH=r.ocean?1.307:1.385;
   if(r.plan!=='reading'){
      const x=r.ocean?-w+1.393:-6.678,z=r.ocean?3.306:3.182;
      const h0=h-dropH-.159;
      for(let k=0;k<13;k++){
        const a=k*TAU/13;
        m.panel(x+.257*sin(a),h0,z+.257*cos(a),.031,.432,.029,0xa58059,oak,0,[0,a,0])
      }
      for(let s of [-1,1])m.disc(x,h0+s*.218,z,.263,.021,trim,metal,15)
   }
 }

 function hotelTile10(name,rock){
   const src=R8.phong(name,0xffffff,rock?17:49,rock?0x191e21:0x485558,{vertexColors:true});
   src.customProgramCacheKey=()=>name+'-v10';
   src.onBeforeCompile=sh=>{
     sh.uniforms.rockGrain10={value:rock?boulders.paint.crag:islandTextures.stone};
     sh.uniforms.grit10={value:lut};
     const space='varying vec3 surface10,axis10;\n';
     sh.vertexShader=space+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       surface10=position;axis10=normal;`);
     sh.fragmentShader=space+'uniform sampler2D rockGrain10,grit10;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec3 normal10=abs(normalize(axis10));
       vec2 pTile10=normal10.y>.68?surface10.xz:vec2(normal10.x>.66?surface10.z:surface10.x,surface10.y);
       bool darkStone10=${rock?'true':'false'};
       vec2 course10=darkStone10?vec2(.78,2.418):vec2(.738,.841);
       vec2 tTile10=pTile10*course10;
       tTile10.x+=darkStone10?.379*floor(tTile10.y):0.;
       vec2 edgeTile10=abs(fract(tTile10)-.5);
       float distTile10=max(edgeTile10.x,edgeTile10.y);
       float seedTile10=fract(sin(dot(floor(tTile10),vec2(16.681,49.214)))*24917.19);
       vec3 pGrain10=texture2D(rockGrain10,pTile10*(darkStone10?vec2(.167,.377):vec2(.21,.251))+seedTile10*.096).rgb;
       vec3 nGrain10=texture2D(grit10,pTile10*1.116+seedTile10).rgb;
       float silicate10=dot(pGrain10,vec3(.293,.516,.191));
       float phase10=1.569*pTile10.x-.964*pTile10.y+.714*silicate10+.073*sin(1.41*pTile10.y)+.041*nGrain10.y;
       float vein10=exp(-74.*abs(sin(phase10)))+.459*exp(-123.*abs(sin(1.71*phase10+1.938)));
       float near10=1.-smoothstep(17.,62.,length(vViewPosition));
       float joint10=smoothstep(darkStone10?.478:.494,.5,distTile10)*near10;
       float response10=darkStone10?.713+.321*seedTile10+silicate10*.661:.851+.053*seedTile10+silicate10*.241;
       diffuseColor.rgb*=response10*(1.-joint10*(darkStone10?.51:.32))*(.96+.076*nGrain10.g-.071*vein10*near10);
     `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal=normalize(normal+(nGrain10-.5)*near10*(darkStone10?.136:.018));
     `)
   };
   return district(src,name)
 }
 const alabaster10=hotelTile10('海镜 · 细纹石灰岩',false);
 const cliff10=hotelTile10('岩木 · 片状青板岩',true);
 const litTrim10=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 litTrim10.name='石金 · 间接灯槽';
 const warm10=0xffeccb;
 const cool10=0xdff4ff;
 const satin10=R8.phong('晨雾 · 珍珠釉铝板',0xffffff,58,0x687079,{vertexColors:true});
 satin10.userData.islandLight=true;
 satin10.customProgramCacheKey=()=> 'satin-resort10';
 satin10.onBeforeCompile=sh=>{
   sh.uniforms.satinDusk10=nightMix;
   sh.fragmentShader='uniform float satinDusk10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 eye10=normalize(vViewPosition);
     vec3 ray10=inverseTransformDirection(reflect(-eye10,normal),viewMatrix);
     float fade10=pow(1.-abs(dot(eye10,normal)),3.);
     vec3 sea10=mix(vec3(.19,.27,.29),vec3(.69,.78,.83),smoothstep(-.1,.341,ray10.y));
     outgoingLight=mix(outgoingLight,sea10*(1.-.825*satinDusk10),.098+fade10*.27);
     outgoingLight+=diffuseColor.rgb*.067*(1.-.64*satinDusk10);
     #include <opaque_fragment>`)
 };
 const lightTable10={value:new T.Vector4(0,-2000,0,0)};
 const personal10={value:new T.Vector2(1,0)};
 const lightThrough10=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true});
 lightThrough10.name='天际 · 窗后灯帘';
 lightThrough10.userData.islandLight=true;
 lightThrough10.customProgramCacheKey=()=> 'evening-screen-resort10';
 lightThrough10.onBeforeCompile=sh=>{
   sh.uniforms.dusk10=nightMix;
   sh.uniforms.night10=midnight9;
   sh.uniforms.slot10=lightTable10;sh.uniforms.style10=personal10;
   sh.vertexShader='varying vec3 pGlaze10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     pGlaze10=(modelMatrix*vec4(position,1.)).xyz;
   `);
   sh.fragmentShader='varying vec3 pGlaze10;uniform float dusk10,night10;uniform vec4 slot10;uniform vec2 style10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 delta10=pGlaze10-slot10.xyz;
     float fade10=smoothstep(31.,84.,length(pGlaze10-cameraPosition));
     float lit10=abs(delta10.x)<slot10.w&&abs(delta10.y-2.16)<2.33&&abs(delta10.z)<11.?style10.x:1.;
     float linen10=.943+.057*sin(24.1*(pGlaze10.x+pGlaze10.z));
     diffuseColor.a=fade10*(.064+dusk10*.447+night10*.223)*lit10;
     outgoingLight*=linen10;
     #include <opaque_fragment>`)
 };
 function nightPanel10(m,x,y,z,w,h,code=0,side=0){
   const c=hash(m.x*773+x*167+code,m.z*987+y*629+code);
   const hue=c<.19?0x304247:c<.36?0x608b8f:c<.569?0xcca680:c<.815?0xe0c4a0:0xfbe7c5;
   const dx=w*.5*cos(side),dz=-w*.5*sin(side);
   m.face([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],hue,lightThrough10);
   if(c>.47)Skyline9.lamp(m.x+x,m.y+y+h*.736,m.z+z,.337+.271*c,c<.56?.68:.342,.818)
 }
 function registerCore10(m,s,f){
   // The stair occupies an exterior return, so the landings and the room
   // gallery can share one continuous finished level without an artificial warp.
   const h=bay10(s,f),isTop=f===s.floors,ocean=s.hotel==='tide';
   const finish=alabaster10;
   const wallC=ocean?0xdedbd2:0xd7cebd;
   const left=2.626,right=8.272,back=-13.728;
   const w=s.w;
   if(f===1&&s.key!=='cedar'){
     const outer=s.key==='tide'?24.669:s.key==='palm'?25.763:16.445;
     wall(m,(left-outer)*.5,back,outer+left,.294,h,wallC,finish);
     wall(m,(right+outer)*.5,back,outer-right,.294,h,wallC,finish)
   }else{
     const xLimit=isTop?8.408:w+.186;
     northWall10(m,s,f,-xLimit,left,isTop?4.286:h,wallC,finish);
     northWall10(m,s,f,right,xLimit,isTop?4.286:h,wallC,finish)
   }
   const width=4.236;
   wall(m,0,-13.025,width,1.146,isTop?4.218:h-.307,ocean?0x596665:0x5c4b38,ocean?alabaster10:timber);
   elevator(m,s.key,0,-12.317);
   const hSkin=isTop?4.291:h;
   for(let k of [-1,1]){
     const edge=2.097*k;
     m.panel(edge,hSkin*.495,-12.337,.408,hSkin-.095,.212,0x6c726d,satin10);
     m.panel(edge,hSkin*.492,-12.222,.047,hSkin-.144,.049,0xffe4bb,litTrim10)
   }
   // Thin illuminated floor index on the outer side of the stair mouth.
   m.panel(5.429,2.613,-13.416,1.281,.474,.143,ocean?ink10:umber10,metal,.026);
   for(let k of [-1,1])m.pole([5.429+k*.423,2.813,-13.419],[5.429+k*.423,min(4.22,h-.351),-13.419],.011,brass10,metal,5);
   sign(m,5.429,2.614,-13.338,f+'F  /  '+s.title,'STAIR   ·   '+(isTop?'DOWN':'UP'),1.238,0,ocean?'#203c41':'#403f36','#f2ece1');
   if(!isTop){stairPair10(m,s,f,h);landingFinishes10(m,s,f,h)}
   else{
     if(ocean)deck(m,5.445,-19.819,5.828,12.309,4.314,ocean?pearl10:0x575651,finish);
     if(!ocean)lantern11(m,s,f,4.31);else{
     windowRun(m,[2.593,-13.603],[2.593,-25.799],4.169,0,2.542,aperture11(s),brass10);
     windowRun(m,[8.286,-13.603],[8.286,-25.799],4.169,0,2.542,aperture11(s),brass10);
     windowRun(m,[2.557,-25.764],[8.296,-25.764],4.184,0,2.931,aperture11(s),brass10);
     }
     wall(m,4.036,-13.922,2.777,.132,1.197,brass10,metal,0,'rail');
     wall(m,5.486,-18.387,.106,9.328,1.18,brass10,metal,0,'rail')
   }
 }
 function stairPair10(m,s,f,h){
   const tone=s.hotel==='tide'?0xd2d5ce:0x887769,oakC=s.hotel==='tide'?0x6d827e:0x675238;
   const x0=4.054,x1=6.847,wide=2.537;
   const z0=-13.802,z1=-22.936,n=Math.ceil(h/2/.164),stepZ=(z0-z1)/n,stepY=h/2/n;
   const metalC=s.hotel==='tide'?brass10:0x856548;
   deck(m,5.447,-24.371,5.603,2.956,h*.5,tone,s.hotel==='tide'?alabaster10:oak,.281);
   for(let run of [0,1]){
     const reverse=run===1,x=reverse?x1:x0,a=reverse?z1:z0,b=reverse?z0:z1;
     const rise=run*h*.5;
     recordSlope([m.x+x,m.y+rise,m.z+a],[m.x+x,m.y+rise+h*.5,m.z+b],wide);
     flights10.push({tower:s.key,f,run,x:m.x+x,z1:m.z+a,z2:m.z+b,low:m.y+rise,high:m.y+rise+h*.5});
     const left=x-wide*.5,right=x+wide*.5,dir=reverse?1:-1;
     for(let j=0;j<n;j++){
       const lo=rise+j*stepY,hi=lo+stepY,A=a+dir*j*stepZ,B=A+dir*stepZ;
       m.face([left,lo,A],[right,lo,A],[right,hi,A],[left,hi,A],oakC,timber);
       m.face([left,hi,A],[right,hi,A],[right,hi,B],[left,hi,B],tone,alabaster10);
       const shade=j%3===0?0xffe7bd:0xa9977f;
       m.face([left,hi+.004,A],[right,hi+.004,A],[right,hi+.004,A+dir*.037],[left,hi+.004,A+dir*.037],shade,j%3===0?litTrim10:satin10);
       geomBlocked(m,x,(A+B)/2,wide,stepZ+.011,hi-.382,.332,'stair')
     }
     m.face([left,rise-.467,a],[right,rise-.467,a],[right,rise+h*.5-.467,b],[left,rise+h*.5-.467,b],pearl10,satin10);
     for(let side of [-1,1]){
       const u=x+side*wide*.494;
       m.face([u,rise,a],[u,rise+h*.5,b],[u,rise+h*.5+1.08,b],[u,rise+1.08,a],0x96c3cd,glass);
       m.face([u,rise-.479,a],[u,rise+h*.5-.479,b],[u,rise+h*.5+.117,b],[u,rise+.117,a],oakC,metal);
       m.pole([u,rise+1.089,a],[u,rise+h*.5+1.089,b],.047,metalC,metal,7);
       m.pole([u,rise+.026,a],[u,rise+h*.5+.026,b],.019,0xffdfb2,litTrim10,5);
       for(let j=0;j<=6;j++){
         const y=rise+h*.5*(j/6);
         m.panel(u,y+.542,L(a,b,j/6),.053,1.111,.051,metalC,satin10)
       }
       geomBlocked(m,u,(a+b)*.5,.12,abs(b-a)+.083,rise-.226,h*.5+1.352,'rail')
     }
   }
   if(s.hotel==='palm')lantern11(m,s,f,h);else{
   for(let x of [2.629,8.307]){
     windowRun(m,[x,-13.653],[x,-25.828],h,0,3.076,aperture11(s),ink10);
     m.panel(x,h*.516,-15.478,.224,h,1.122,oakC,satin10);
     m.panel(x,h*.52,-24.889,.211,h,.942,oakC,satin10)
   }
   windowRun(m,[2.551,-25.797],[8.363,-25.797],h,0,3.086,aperture11(s),0x7e8b81);
   m.panel(5.445,h*.5-.099,-25.912,5.847,.253,.332,oakC,metal);
   lineLamp(m,5.445,h*.5-.121,-26.093,5.51,.037);
   Skyline9.lamp(m.x+5.472,m.y+h*.51,m.z-26.101,.483,.348,1.093);
   }
   if(f===1){
     deck(m,5.459,-19.829,5.665,12.221,0,tone,alabaster10);
     wall(m,6.85,-13.962,2.718,.183,2.551,oakC,timber)
   }
 }



 // V10 hotels. Room indices, door levels and landing coordinates are stable.
 // Only the owner of an active key may cross into its loggia or sleeping area.
 const tiers=[
   {key:'tide',hotel:'tide',title:'海镜 · 主楼',x:355,z:-578,floors:18,w:10.643,
    public:{1:'迎宾水庭',8:'云上会客厅',16:'海角餐厅',17:'星空图书室',18:'天际酒廊与泳池'}},
   {key:'dawn',hotel:'tide',title:'晨光翼',x:404.621,z:-587.469,floors:10,w:10.643,
    public:{1:'晨光茶室',2:'海景早餐厅',3:'风帆健身房',10:'晨光顶层花园'}},
   {key:'folio',hotel:'tide',title:'蓝水翼',x:305.379,z:-600.677,floors:10,w:10.643,
    public:{1:'蓝水书廊',2:'群岛画廊',3:'香草暖房',9:'落日阅览厅',10:'蓝水观景台'}},
   {key:'palm',hotel:'palm',title:'岩木 · 主馆',x:-255,z:-308,floors:4,w:25.05,
    public:{1:'庭园前厅',4:'岩木水疗与温泉'}},
   {key:'cedar',hotel:'palm',title:'岩木 · 杉隐楼',x:-295.1,z:-308,floors:10,w:8.35,
    public:{1:'山石茶庭',2:'林下茶席',3:'山景静修室',10:'杉隐云泉'}}
 ];
 const block10=Object.fromEntries(tiers.map(s=>[s.key,s]));
 const rise10=28.75/6;
 const level10=(s,f)=>ground+(s.hotel==='tide'?f===1?0:7.25+(f-2)*rise10:(f-1)*5);
 const bay10=(s,f)=>level10(s,f+1)-level10(s,f);
 const roomsByFloor=(s,f)=>hotelIndex[s.hotel].filter(r=>r.block===s.key&&r.floor===f);
 const bridges10=[],flights10=[],publicRooms10=[];
 const roomFinish10=new Map(),linenCache10=new Map();
 const roomNumber10={
   tide:['201','301','401','501','601','701','901','1001','1101','1201','1301','1401','1501','402','502','602','702','802','902','403','503','603','703','803'],
   palm:['201','202','203','301','302','303','401','501','601','701','801','901']
 };
 function codeIndex10(s,f,unit=1){
   const end=s.key==='dawn'?2:s.key==='folio'?3:unit;
   const i=roomNumber10[s.hotel].indexOf(String(f*100+end));
   if(i<0)throw Error('未登记的房号 '+s.title+' '+f);
   return i+1
 }
 function hotelElevator10(id){
   const s=block10[id],hotel=s.hotel;
   const serving=lifts.filter(p=>p.id===id).sort((a,b)=>a.y-b.y);
   const mine=hotelIndex[hotel].find(stays);
   const choose=(p,allow)=>Lift10.ride({id,title:s.title,stops:serving,to:serving.indexOf(p)+1,depth:1.667,half:1.289,clearance:7.46,allow});
   const row=(p,i)=>{
     const active=abs(p.y-P.y)<.58;
     const rooms=roomsByFloor(s,i+1);
     const label=s.public[i+1]||('套房 '+rooms.map(r=>r.code).join('　'));
     const mark=active?'当前楼层':rooms.length?'走廊开放，刷卡进房':'公共楼层';
     return [(i+1)+'F　'+label,mark,()=>choose(p),active]
   };
   let buttons=serving.map(row);
   if(mine)buttons.unshift(mine.block===id?['房卡　'+mine.code,'乘梯到客房层，凭卡开门',()=>choose(serving[mine.floor-1],()=>stays(mine)),true]:['地图 · '+mine.code+' 室',block10[mine.block].title+' · 跨楼回房',()=>enterHotel(hotel,mine.n),true]);
   else buttons.unshift([id===hotel?'一层 · 大堂前台':'地图 · 主楼前台',hotel==='palm'?'岩木主馆 · 一层':'海镜主楼 · 一层',()=>id===hotel?choose(serving[0]):visit(hotel)]);
   if(s.key!=='palm'&&s.key!=='tide')buttons.push(['地图 · 返回主楼',s.hotel==='tide'?'大堂与礼宾部':'主馆与温泉',()=>visit(hotel)]);
   Trips.pick(s.title+' · 电梯',s.key==='palm'?'二、三层的西廊通往杉隐楼。':s.key==='tide'?'二、三层有通往两翼的空中连廊。':'沿二、三层连廊也可步行回到主楼。',buttons)
 }
 function liftLabel10(m,id,x,z){
   const s=block10[id];
   if(!s)return sign(m,x,3.153,z+.301,'垂直交通 · '+Math.round(m.y)+' m','LIFT   /   '+id.toUpperCase(),1.573);
   let f=1;
   for(let i=2;i<=s.floors;i++)if(abs(level10(s,i)-m.y)<.06)f=i;
   sign(m,x,3.153,z+.301,s.title+'  '+f+'F','LIFT   /   '+f,1.637,0,s.hotel==='tide'?'#17343a':'#372f2c','#f5f2ea');
   m.panel(x-1.97,1.59,z+.154,.427,1.43,.133,0x273637,metal,.054);
   sign(m,x-1.967,1.874,z+.228,String(f)+'F','',.407,0,'#243f41','#fbf1da');
   for(let j=0;j<5;j++)m.panel(x-1.967,1.601-j*.077,z+.229,.222-j%3*.057,.018,.015,j===0?0xd5ba8d:0xbbc7c1,plain);
   const hh=bay10(s,f);
   m.panel(x+3.99,2.467,z+.414,1.279,.389,.057,brass10,metal);
   for(let k of [-1,1])m.pole([x+3.99+k*.466,2.662,z+.425],[x+3.99+k*.466,min(hh-.24,4.156),z+.425],.014,brass10,metal,5);
   sign(m,x+3.99,2.467,z+.451,'楼梯  →','STAIRS',1.216,0,s.hotel==='tide'?'#203c40':'#51483c','#f6f0df')
 }

 // Full byte comparison follows the inexpensive candidate lookup. Even a
 // single seam or a different dye lot must remain unique. This also lets
 // the three houses reuse bathroom fittings without sharing lamp state.
 function catalog10(node){
   node.traverse(o=>{
     const g=o.geometry;if(!g?.index||!g.attributes.position||g.attributes.position.count<52)return;
     const p=g.attributes.position.array;
     if(!p||p.length===0)return;
     const names=Object.keys(g.attributes);
     const key=[p.length,names.join('/'),g.index.count,p[0],p[44],p[p.length-4]].join('-');
     let list=roomFinish10.get(key);
     if(!list)roomFinish10.set(key,list=[]);
     const same=(a,b)=>{
       if(a===b)return true;
       if(!a||!b||a.itemSize!==b.itemSize||a.normalized!==b.normalized)return false;
       const A=a.array,B=b.array;
       if(A.length!==B.length||A.constructor!==B.constructor)return false;
       for(let i=0;i<A.length;i++)if(A[i]!==B[i])return false;
       return true
     };
     for(let slot of list){
       if(slot===g)return;
       if(!same(g.index,slot.index)||!names.every(k=>same(g.attributes[k],slot.attributes[k])))continue;
       o.geometry=slot;g.dispose();return
     }
     list.push(g)
   })
 }
 function sharedDetails10(r,m){
   catalog10(m.node)
 }
 const linenNodes10=[];
 function weave10(m,r,cx,cz,accent){
   const key=(r.plan==='twin'?'twins':r.ocean?'king':'low')+'-'+(r.n%6);
   let module=linenCache10.get(key);
   if(!module){
     module=new T.Group();
     const index=scene.children.length;
     roomLinen10(r,cx,cz,accent);
     furnishings.finish(false);
     for(let layer of scene.children.slice(index)){
       const mesh=layer.levels?.[0]?.object;
       if(!mesh)continue;
       layer.removeFromParent();
       mesh.position.set(layer.position.x-r.x,layer.position.y-r.y,layer.position.z-r.z);
       module.add(mesh)
     }
     linenCache10.set(key,module)
   }
   const weave=module.clone(true);
   m.node.add(weave);linenNodes10.push(weave)
 }


 function roomService10(r){
   if(!stays(r))return;
   const s=block10[r.block];
   Trips.pick(r.label+' · 客房服务','房卡可在任一电梯使用。客房位于'+s.title+' '+r.floor+' 层。',[
     ['送餐到房','酒店早餐 · 按菜单结算',()=>service('breakfast')],
     ['准备一壶茶','在窗边茶席冲泡花茶',()=>teaTime10(r)],
     ['阅读与留影','坐上窗边软椅，观察海岛天色',()=>seatPause(r.x+(r.ocean?-6.36:-5.84),r.y+1.331,r.z+4.093,PI-.29,-.123,r.label+' · 窗边')],
     ['去自己的露台','打开落地窗，在户外观景',()=>{r.closed=false;travelTo(r.x,r.y,r.z+8.866,PI,-.093)}],
     ['查看房卡','入住信息与退房',()=>Life9.open('hotel',r.id)]
   ])
 }
 function teaTime10(r){
   // A short hand-operated pour, steep and serve sequence, with a live
   // stream, rising tea surface and neutral state restored on exit.
   if(!r.shared&&!stays(r))return;
   const base=r.tea;
   const s={kind:'tea10',title:r.label+' · 午后茶席',exit:{...P},stage:0,amount:0,brew:0};
   const volume=base.cup;
   const pour=()=>{
     if(!r.shared&&!stays(r)){Trips.leave(true);return}
     if(!s.stage){s.stage=1}
     else if(s.stage===3){s.stage=4;chime();Trips.snapshot(r.label+' · 茶席')}
     else if(s.stage===4)Trips.leave(true)
   };
   s.buttons=[['KeyQ','离开',()=>Trips.leave(true)],['KeyE',()=>['斟茶','斟茶中','浸泡中','品茶留影','起身'][s.stage],pour,'main']];
   s.tick=dt=>{
     if(s.stage===1){
       s.amount=min(1,s.amount+dt*.429);
       if(s.amount>=1)s.stage=2
     }else if(s.stage===2){
       s.brew=min(1,s.brew+dt*.368);if(s.brew>=1)s.stage=3
     }
     const turn=sin(PI*s.amount);
     base.pot.rotation.z=-turn*.521;
     base.pot.position.y=.168+.247*turn;
     base.pot.position.x=-.243+.029*turn;
     base.stream.visible=turn>.519;
     base.stream.scale.y=.734+.764*turn;
     volume.visible=s.amount>.061;volume.position.y=.03+s.amount*.077;
     volume.material.color.setRGB(.378-.201*s.brew,.219-.137*s.brew,.05-.025*s.brew);
     Trips.status(['一人茶席','缓缓注水','等候茶汤舒展','茶已沏好','照片已收进纪念册'][s.stage],
       ['按 E 斟茶，按 Q 返回','温润茶盏','看茶色慢慢变深','按 E 留一张纪念','按 E 起身'][s.stage],.5*(s.amount+s.brew))
   };
   s.lens=()=>{
     const t=s.stage===4?.43:0;
     Trips.camera(base.x+.061,base.y+.512+t,base.z-.816,PI+s.pan,-.365+t*.5+s.tilt,46)
   };
   s.free=()=>{base.pot.rotation.z=0;base.pot.position.set(-.243,.168,.022);base.stream.visible=false;volume.visible=false};
   Trips.begin(s)
 }



 // The seaward edge is a set of offset, sectioned ribbons. The long
 // elevation breaks back at the public gardens. Vertical load paths and
 // sun fins remain continuous through the change in plan.
 function plan10(s,f){
   const sea=s.hotel==='tide',main=s.key==='tide',low=s.key==='palm',mount=s.key==='cedar';
   let w,front,off=0,r;
   if(main){
     const podium=f<=3,lower=f<=7,middle=f<=11,summit=f>=16;
     w=podium?22.114:lower?17.341:f===8?20.967:middle?15.544:summit?(f===18?18.348:16.439):13.936;
     front=podium?16.063:lower?14.237:f===8?17.381:middle?13.172:summit?15.178:12.614;
     off=podium?.33:lower?-1.036:f===8?-.14:middle?.901:summit?.266:1.019;
     r=podium?5.611:summit?4.624:4.751
   }else if(sea){
     const east=s.key==='dawn';
     const group=f<=3?0:f<=5?1:f<=7?2:f<=9?3:4;
     const wx=east?[20.623,18.558,16.746,14.884,14.612]:[19.001,15.927,17.397,14.397,16.18];
     w=wx[group];off=(east?-1:1)*(group===2?1.537:.521*group);
     front=(east?[16.232,14.764,13.442,12.267,12.829]:[15.998,12.907,14.861,12.596,14.674])[group];
     r=3.7+group*.147
   }else if(low){
     // The west return leaves daylight between the two houses. The stone
     // spa deck is held over a set-back floor; the balconies remain at z=10.57.
     w=f===4?26.873:f===3?27.111:28.163;
     off=f===4?.056:f===3?.962:1.458;
     front=f===4?12.474:f===3?14.462:16.941;r=1.036
   }else{
     const i=max(0,f-2);
     const west=[17.36,16.81,15.17,14.91,13.1,12.14,11.03,10.45,9.84][i];
     const east=[11.69,11.49,11.19,10.95,10.67,10.39,9.98,9.69,9.45][i];
     w=(east+west)*.5;off=(east-west)*.5;
     front=[18.94,18.28,17.21,16.37,15.58,14.81,13.937,13.123,12.237][i];r=1.097
   }
   return {sea,main,low,mount,w,front,off,r,back:-13.819}
 }
 function outline10(p,inset=0,n=7){
   const w=p.w-inset,r=p.r-inset*.531,front=p.front-inset,back=p.back+inset;
   let points=[];
   for(let j=0;j<4;j++){
     const signX=j===0||j===3?1:-1,signZ=j<2?1:-1;
     for(let k=0;k<=n;k++){
       const a=PI*.5*(j+k/n);
       const x=p.off+signX*(w-r)+cos(a)*r;
       const z=(signZ>0?front-r:back+r)+sin(a)*r;
       points.push([x,z])
     }
     const slices=p.sea&&j===0?n+2:1;
     for(let k=1;k<slices;k++){
       const u=k/slices,X=p.off+(w-r)*(1-2*u);
       points.push([X,front+.587*sin(PI*u)*sin(PI*1.421*u+p.off+.267)])
     }
   }
   points.push(points[0]);return points
 }
 function ribbon10(m,p,y,n=7,proxy=false){
   const outer=outline10(p,0,n),inner=outline10(p,.412,n);
   const lift=proxy?.042:.008;
   for(let i=1;i<outer.length;i++){
     const A=outer[i-1],B=outer[i],C=inner[i],D=inner[i-1];
     const P=(point,h)=>[point[0],y+h-lift,point[1]];
     const c=p.sea?0xe2e4df:0xddd6c8;
     const tile=proxy?distant:p.sea?satin10:alabaster10;
     const shade=p.sea?0xb0b8b4:0x4a413a;
     m.face(P(A,-.285),P(B,-.285),P(B,0),P(A,0),c,tile);
     m.face(P(A,-.285),P(D,-.471),P(C,-.471),P(B,-.285),shade,tile);
     m.face([p.off,y-lift,0],P(B,0),P(A,0),[p.off,y-lift,0],p.sea?0xdde1dd:0x7f6c5a,tile);
     if(!proxy){
       m.face([p.off,y-.471-lift,0],P(D,-.471),P(C,-.471),[p.off,y-.471-lift,0],
         p.sea?0xc8c7bf:0x7a6757,p.sea?alabaster10:oak);
       if(p.sea)m.face(P(D,-.487),P(D,-.426),P(C,-.426),P(C,-.487),p.sea?0xffeccb:0xffd499,litTrim10);
       if(p.sea){
         m.face(P(A,-.279),P(B,-.279),P(B,-.232),P(A,-.232),haze10,satin10)
       }
     }
   }
 }
 function floorPlate10(m,s,f){
   const p=plan10(s,f);
   const core=s.w;
   ribbon10(m,p,0);
   // Interior and room balconies are planar. The narrow edge shown beyond
   // the railing has independent support, stepped to the actual rounded rim.
   const finish=p.sea?alabaster10:oak;
   deck(m,0,-1.561,2*core+.059,24.562,0,p.sea?0xe3ded3:0x9e8670,finish,.485);
   const n=14;
   for(let j=0;j<n;j++){
     const left=(j/n-.5)*2*p.w,right=((j+1)/n-.5)*2*p.w;
     const dx=max(0,max(abs(left),abs(right))-(p.w-p.r));
     const cut=p.r-sqrt(max(.0,p.r*p.r-dx*dx));
     const z0=p.back+cut,z1=p.front-cut+(p.sea?.209*sin(.139*(p.off+left)):0);
     R8.floor(m.x+p.off+(left+right)*.5,m.z+(z0+z1)*.5,right-left+.013,z1-z0,m.y-.009,.458)
   }
   const H=bay10(s,f);
   // Structural piers are outside the room partition. The two edges of
   // their formwork read as separate shadows, including in silhouette.
   for(let k of [-1,1]){
     const x=k*(core+.422);
     const shades=p.sea?[0xc9c9be,0xb3bab5]:[0x605749,0x897262];
     if(f<s.floors){
       for(let z of [-6.772,.514,6.172]){
         m.panel(x,H*.5,z,.449,H-.127,.868,shades[0],p.sea?satin10:cliff10,.044);
         m.panel(x+k*.217,H*.5,z,.095,H-.303,.531,shades[1],p.sea?alabaster10:oak);
         geomBlocked(m,x,z,.53,.91,0,H,'post')
       }
     }
   }
   return p
 }
 function eveningGlazing10(m,s,f,span,z=7.141){
   const h=bay10(s,f),count=s.key==='palm'?12:7;
   for(let j=0;j<count;j++){
     const x=2*span*((j+.5)/count-.5);
     nightPanel10(m,x,.562,z,2*span/count-.16,h-1.293,f*4+j);
     if(j%2===1)m.panel(x,h-.602,z,.79,.046,.068,warm10,litTrim10)
   }
   for(let k of [-1,1])for(let j=0;j<4;j++){
     const z=-5.263+j*3.509;
     nightPanel10(m,k*(span-.121),.514,z,3.274,h-1.19,f*13+j,k*PI*.5)
   }
 }
 function counterpoint10(m,s,f,p){
   if(f===s.floors)return;
   const sea=p.sea,h=bay10(s,f);
   const next=plan10(s,f+1);
   for(let k of [-1,1]){
     const col=sea?0xb7beba:0x504c44;
     const end=sea?3:2;
     for(let j=0;j<end;j++){
       const x=k*(s.w+.886+j*.398);
       const z=5.062-j*.631;
       if(abs(x-p.off)>p.w-.433)continue;
       m.panel(x,h*.46,z,.106,h-.437,1.518,sea?brass10:0x916d4e,sea?satin10:oak,0,[0,k*.42,0])
     }
     const a=[p.off+k*(p.w-.756),5.118],b=[next.off+k*(next.w-.756),5.118];
     const ax=[a[0],0,a[1]],bx=[b[0],h,b[1]];
     if(abs(a[0]-b[0])<4.193){
       m.pole(ax,bx,sea?.139:.186,col,sea?satin10:cliff10,8);
       m.pole([ax[0],0,5.308],[bx[0],h,5.308],.036,0xead5b0,litTrim10,6)
     }
     if(!sea){
       // Cedar folding screens stop before the view corridor.
       for(let i=0;i<7;i++){
         const u=k*(s.w-2.141+.305*i);
         m.panel(u,h*.477,8.118,.098,h-.492,.342,0x805940,oak,0,[0,k*.379,0]);
         if(i===0)geomBlocked(m,k*(s.w-1.239),8.103,2.071,.486,0,h-.477,'screen')
       }
       m.panel(k*(s.w-1.124),h-.464,8.105,3.306,.271,.522,umber10,timber)
     }
   }
 }
 function terracePlant10(m,x,z,w,dir,h=.45,offset=0){
   // A strip of permanent dark foliage underlies the near, articulated
   // leaves. Its rim doubles as a drip edge at the balcony nose.
   const W=dir?1.04:w,D=dir?w:1.04;
   m.panel(x,offset+h*.5,z,W,h,D,0x686961,cliff10,.039);
   m.panel(x,offset+h+.08,z,W-.149,.206,D-.141,0x385546,plain,.065);
   const count=Math.ceil(w/.81);
   for(let i=0;i<count;i++){
     const shift=w*((i+.5)/count-.5),X=x+(dir?0:shift),Z=z+(dir?shift:0);
     const ht=.432+.389*hash(X*142+offset*7,Z*188+m.y*6);
     fernSites.push([m.x+X,m.y+offset+h+.119,m.z+Z,ht,1.967*i,i%4])
   }
   geomBlocked(m,x,z,W,D,offset,h+.246,'planter')
 }
 function facadeFins10(m,s,f,p){
   const h=bay10(s,f);
   const side=s.key==='dawn'?1:s.key==='folio'?-1:Math.sign(sin(f*.682+.37));
   if(p.sea){
     if(f<s.floors){
       for(let k of [-1,1]){
         const count=k===side?10:5;
         const z=7.726+.412*(k===side?1:0);
         for(let j=0;j<count;j++){
           const X=k*(s.w-.277-j*.297);
           m.panel(X,h*.476,z,.091,h-.456,.428,j%4===0?bronze10:brass10,metal,0,[0,k*.374,0])
         }
         const l=.298*count;
         geomBlocked(m,k*(s.w-.133-l*.5),z,l+.186,.548,0,h-.457,'screen');
         const deckZ=p.front-.929;
         if(f%3===1||k===side)terracePlant10(m,k*6.38,deckZ,5.225,false,.473);
         for(let j=0;j<3;j++){
           const X=k*(s.w+.911);
           nightPanel10(m,X,.088,-3.97+j*4.221,3.917,.636,j+f,k*PI*.5)
         }
       }
     }
   }else{
     for(let k of [-1,1]){
       // A broken stone plinth and timber shutters replace a continuous
       // ribbon of glazing on the rain-exposed side of the mountain hotel.
       for(let z of [-5.871,.422,6.461]){
         const x=k*(s.w+.789);
         m.panel(x,h*.462,z,.537,h-.431,1.731,0x827869,cliff10);
         for(let j=0;j<3;j++)m.panel(x+k*.286,h*.462,z+j*.298-.303,.093,h-.462,.089,0x8f704d,oak)
       }
       terracePlant10(m,k*(s.w-4.018),p.front-.688,5.779,false,.432)
     }
   }
   counterpoint10(m,s,f,p)
 }

 function slopeSpine10(s){
   // Paired exposed mullions support the shading edges at the corners of
   // the terrace stack. Section changes leave a deliberate planted recess.
   const m=lot(s.title+' · 外围竖向骨架',s.x,s.z),ocean=s.hotel==='tide';
   const total=level10(s,s.floors)-ground;
   for(let side of [-1,1]){
     const x=(s.w+.471)*side,base=bay10(s,1);
     for(let j=0;j<6;j++){
       const z=-5.936+j*.27;
       m.panel(x,(base+total)*.5,z,.307,total-base,.127,ocean?brass10:ash10,metal);
       if(!j)m.panel(x+side*.127,(base+total)*.5,z-.12,.071,total-base,.046,ocean?0xf6ecd7:0xffd9bc,litTrim10)
     }
     for(let j=0;j<7;j++){
       const u=side*(s.w-.931-j*.341);
       if(u>2.437&&u<8.566)continue;
       m.panel(u,total*.521,-14.206,.139,total*.979,.933,j%3===1?0x6b756f:brass10,satin10);
       if(j===6)m.panel(u,total*.518,-14.726,.061,total,.062,0xf5dfbd,litTrim10)
     }
   }
   if(s.key==='tide'){
     for(let k of [-1,1])for(let i=0;i<7;i++){
       const x=k*(8.614+.439*i),z=-8.217-.149*i;
       const y=total+5.473+2.264*cos(i*.341+k*.192);
       m.panel(x,total+3.527,z,.111,7.386,.679,0x9fa99f,satin10);
       m.pole([x,total+2.17,z],[x+k*1.693,y,z+2.387],.098,0xd5d8d4,satin10,8)
     }
   }
   m.end()
 }
 function corridor10(m,s,f,h,pass){
   const w=s.w,at=pass?2.232:0,sea=s.hotel==='tide';
   for(let k of [-1,1]){
     const x=k*w;
     if(at&&(s.key==='tide'||k===(s.key==='dawn'||s.key==='palm'?-1:1))){
       windowRun(m,[x,-13.668],[x,-12.729],h-.341,0,1.791,aperture11(s),brass10);
       windowRun(m,[x,-8.278],[x,-7.191],h-.341,0,1.79,aperture11(s),brass10);
       m.panel(x,h-.772,-10.471,.354,.851,4.781,sea?0xc4cbcb:0x6a5242,sea?satin10:timber);
       m.panel(x,h-1.213,-10.471,.374,.043,4.528,0xfbe8c7,litTrim10)
     }else{
       windowRun(m,[x,-13.72],[x,-7.189],h-.357,0,2.551,aperture11(s),brass10)
     }
     for(let j=0;j<3;j++){
       const X=k*(2.19+.344*j);
       m.panel(X,h-.493,-10.542,.118,.081,4.266,sea?0xaf9c83:0x977551,oak)
     }
   }
   lineLamp(m,0,h-.52,-8.061,w*2-.546,.079);
   lineLamp(m,0,h-.537,-12.261,w*2-.538,.073);
   m.panel(0,.0037,-10.143,w*2-.419,.005,2.001,sea?0x596f73:0x857660,cloth);
   for(let d of [-1,1])m.panel(0,.007,-10.143+d*.911,w*2-.647,.002,.028,sea?0xb4bfb8:0xd2ba8b,cloth);
   const slabX=-min(w*.668,7.034);
   m.panel(slabX,1.831,-13.496,2.738,2.58,.193,sea?0x364f54:0x685143,oak,.03);
   const prompt=roomsByFloor(s,f).map(r=>r.code).join('  ·  ')||s.public[f];
   sign(m,slabX,2.151,-13.385,prompt,'ROOMS   /   '+f+'F',2.161,0,sea?'#304c50':'#514239');
   sign(m,slabX,1.364,-13.382,'电梯   →','LIFT',1.37,0,sea?'#304c50':'#514239')
 }



 // Hinged blinds are separate from the load-bearing frame. The sill stays
 // level at the outdoor lounge. At check-out the private boundary covers
 // both sides of the door, including the full depth of the balcony.
 function loggia10(shell,m,r){
   const w=r.w,h=r.clearH;
   storefront(shell,-w,w,7.229,h,[[0,2.326]],aperture11(block10[r.block]),r.ocean?brass10:umber10);
   const door=group(r.label+' · 景窗',m.node,0,0,7.017),d=model(door,false);
   d.face([-1.172,.019,0],[1.172,.019,0],[1.172,3.166,0],[-1.172,3.166,0],0xaecfd4,aperture11(block10[r.block]));
   for(let y of [.046,3.132])d.panel(0,y,0,2.347,.073,.058,bronze10,metal);
   for(let k of [-1,1]){
     d.panel(k*1.143,1.595,0,.054,3.187,.059,bronze10,metal);
     d.panel(k*1.036,1.14,-.039,.035,.613,.048,brass10,metal)
   }
   d.end();
   block(r.x,r.z+7.017,2.373,.122,0,r.y,r.y+3.357,'balcony10');
   r.sliding={door,solid:bounds[bounds.length-1]};
   rail(shell,[-w,10.571],[w,10.571],1.177,0,r.ocean?brass10:bronze10);
   for(let k of [-1,1]){
     windowRun(shell,[k*w,7.242],[k*w,10.61],h,0,2.037,aperture11(block10[r.block]),brass10);
     m.panel(k*w*.553,.035,8.873,w-.097,.061,3.208,r.ocean?0x9b8c7d:0x79604a,timber)
   }
   const q=r.ocean?4.214:3.717;
   m.panel(0,.021,8.846,2.382,.032,3.294,r.ocean?0xd1c8ba:0x927555,timber);
   bistro(m,q,8.876,.513);
   for(let k of [-1,1])chair(m,q+k*.968,8.827,-k*PI*.5);
   Haven.cup(m,q-.184,.83,8.896,r.ocean?0x37696a:0x735d49);
   Haven.book(m,q+.139,.828,8.872,.281,.198,0x5a5349,.091);
   seat(m,-4.823,8.453,2.416,r.ocean?0xbac9c6:0xcdc0a9,0,0,r.ocean?0x406879:0x856b5e);
   actionAt(r.x-4.725,r.y,r.z+9.518,1.342,'露台 · 坐看海岛',()=>seatPause(r.x-4.711,r.y+1.298,r.z+8.633,PI,-.193,r.label+' · 风景席'),.715,()=>stays(r));
   actionAt(r.x,r.y,r.z+8.792,1.286,'露台 · 返回客房',()=>enterHotel(r.id,r.n),.718,()=>stays(r))
 }
 function teaSet10(m,x,y,z,n=0){
   const d=group('茶器 · 盖碗与水流',m.node,x,y,z);
   const pot=group('侧把壶',d,-.243,.168,.022),kettle=model(pot,false);
   kettle.bulb(0,-.047,0,.115,.116,.111,n%2?0xe1dbcd:0x466e68,plain);
   kettle.disc(0,.051,0,.088,.028,0xa18a73,metal,22);
   kettle.bulb(0,.082,0,.029,.026,.032,0x656056,plain);
   kettle.pipe([[.073,-.046,0],[.137,-.024,0],[.192,.018,0],[.234,.091,0]],.023,n%2?0xdfd9cb:0x4c7169,plain,8,12);
   kettle.hoop(-.108,-.031,0,.071,.013,brass10,metal,'z',21);
   kettle.end();
   const bowl=model(d,false);
   bowl.panel(0,-.026,0,.753,.045,.393,0x684e37,oak,.017);
   bowl.disc(.052,.026,.016,.082,.028,0xcecab9,plain,22);
   for(let j=0;j<24;j++){
     const p=(i,y)=>[.053+(.054+y*.203)*cos(TAU*i/24),y,.016+(.054+y*.203)*sin(TAU*i/24)];
     bowl.face(p(j,.013),p(j,.122),p(j+1,.122),p(j+1,.013),0xe8e3d4,plain)
   }
   bowl.hoop(.053,.124,.016,.079,.004,brass10,metal,'y',24);
   bowl.disc(.216,.047,-.042,.068,.087,0x5a7569,plain,15);
   bowl.disc(.216,.099,-.042,.07,.026,0xc39863,metal,15);
   bowl.end();
   const cup=R8.draw(d,new T.CylinderGeometry(.069,.061,.018,24),new T.MeshPhongMaterial({color:0x936839,shininess:71}),'茶汤',false);
   cup.position.set(.053,.031,.016);cup.visible=false;
   const stream=R8.draw(d,new T.CylinderGeometry(.006,.009,.188,6),new T.MeshBasicMaterial({color:0xd1ae74,transparent:true,opacity:.741}),'注水',false);
   stream.position.set(.037,.241,.015);stream.visible=false;
   return {pot,cup,stream,x:m.x+x,y:m.y+y,z:m.z+z}
 }
 function detailing10(m,r,accent){
   // Sideboard, linen turn-down, magnetic room controls and architectural
   // wall relief. The west-facing balcony has its own working tea station.
   const x=r.ocean?-5.564:-5.325,z=1.424;
   m.panel(x,.337,z,1.183,.674,.634,0x725847,oak,.046);
   m.panel(x,.706,z,1.241,.084,.683,pearl10,alabaster10,.041);
   for(let i=0;i<10;i++)m.panel(x-.507+i*.113,.347,z-.333,.037,.589,.034,brass10,metal);
   geomBlocked(m,x,z,1.271,.711,0,.763,'counter');
   r.tea=teaSet10(m,x,.803,z,r.n);
   actionAt(m.x+x,m.y,m.z+z-.687,1.332,'客房 · 沏一壶茶',()=>teaTime10(r),.878,()=>stays(r));
   const xx=-2.42;
   m.panel(xx,1.679,-2.261,3.583,.043,.043,0xd9cbac,metal);
   m.panel(xx,.782,-2.273,3.277,.061,.046,0xb9ad8e,metal);
   for(let j=-5;j<=5;j++)m.panel(xx+j*.287,1.139,-2.272,.009,.848,.021,r.ocean?0xa9b3b7:0x997053,cloth);
   for(let k of [-1,1]){
     const X=xx+k*2.121;
     m.panel(X,1.148,-2.358,.416,.236,.056,0x313b3e,metal,.022);
     for(let i=0;i<3;i++)m.panel(X+(i-1)*.114,1.159,-2.325,.089,.119,.017,i===1?0x54655f:0x605e5a,metal);
     m.panel(X,1.108,-2.313,.032,.015,.009,warm10,litTrim10);
     m.panel(xx+k*1.285,.921,-.37,.031,.024,.644,0xd9c1a0,cloth,0,[.047,.199,0]);
     for(let j=0;j<3;j++){
       const y=1.616+j*.108;
       m.hoop(X-k*.052,y,-1.902,.174-j*.027,.008,brass10,metal,'y',19)
     }
   }
   // Recesses and linen trim behind the television, free of the shower wall.
   const sx=r.w-3.346;
   m.panel(sx,.433,.773,3.79,.379,.739,0x6a5643,oak,.051);
   m.panel(sx,.665,.769,3.806,.056,.752,pearl10,alabaster10);
   geomBlocked(m,sx,.773,3.836,.74,.251,.437,'counter');
   for(let j=0;j<15;j++)m.panel(sx-1.612+j*.23,.449,1.149,.029,.328,.043,brass10,metal);
   m.panel(sx,3.256,.791,3.773,.085,.226,0x72695a,metal);
   m.panel(sx,3.211,.827,3.641,.016,.051,0xffeacb,litTrim10);
   if(r.plan!=='twin'){
     m.panel(-1.994,.566,.954,.796,.059,.424,accent,cloth,.029);
     m.panel(-1.991,.603,.952,.741,.036,.397,pearl10,cloth,.012);
     for(let i=0;i<2;i++)m.panel(-1.771+i*.083,.631,.952,.026,.017,.381,accent,cloth)
   }
   // A stone dado under the warm timber lining prevents a continuous dark
   // band between the wardrobe and floor under evening lighting.
   for(let k of [-1,1])m.panel(k*(r.w-.064),.107,.002,.083,.203,13.979,0x847d72,alabaster10);
   m.panel(0,r.clearH-.17,5.963,r.w*2-.78,.186,.145,0x8a7d64,oak);
   lineLamp(m,0,r.clearH-.176,6.047,r.w*2-1.154,.042,0xffedce)
 }
 function exercise10(site,meditate){
   const title=meditate?'山景呼吸练习':'海景动感单车';
   const s={kind:'studio10',title,pad:true,progress:0,exit:{...P},tapTime:-10},lap=meditate?22:16;
   const push=()=>{s.tapTime=s.t};
   s.buttons=[['KeyQ','结束',()=>Trips.leave(true)],['Space','拍照',()=>Trips.snapshot(title)],['KeyE',meditate?'配合呼气':'踩踏',push,'main']];
   s.tick=(dt,j)=>{
     const ph=(s.t%(meditate?7:1.281))/(meditate?7:1.281),active=s.t-s.tapTime<.813||j.v>.163;
     const ok=meditate?(ph>.476?active:!active):active;
     if(!s.done)s.progress=min(lap,s.progress+dt*(ok?1:.071));
     if(s.progress>=lap&&!s.done){
       s.done=true;chime();
       Trips.panel([['KeyQ','再来一次',()=>{Trips.leave(true);exercise10(site,meditate)}],['Space','拍照',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave(true),'main']])
     }
     if(site.crank)site.crank.rotation.x+=dt*(active?4.993:.767);
     Trips.status(s.done?'本次练习完成':meditate?(ph<.476?'缓缓吸气 · 放松双肩':'呼气 · 轻按 E 或向前推摇杆'):'轻按 E 或持续前推，跟上踏频',
       s.done?'留张纪念，或再练一轮':Math.round(s.progress/lap*100)+'% · '+title,s.progress/lap);
     s.pan+=j.h*dt
   };
   s.lens=t=>Trips.camera(site.x,site.y+(meditate?1.226:1.419)+sin(t*(meditate?.892:4.018))*.028,site.z,
     PI+s.pan,(meditate?-.159:-.253)+s.tilt,60);
   Trips.begin(s)
 }
 function telescope10(m,x,z,heading,title){
   const X=m.x+x,Z=m.z+z,Y=m.y;
   m.disc(x,.076,z,.274,.152,ink10,metal,16);
   m.disc(x,.757,z,.064,1.374,brass10,metal,11);
   m.disc(x,1.316,z,.184,.164,0x756453,metal,14);
   for(let i of [-1,1]){
     m.pole([x+.087*i,1.521,z-.264],[x+.087*i,1.578,z+.336],.073,0x283939,metal,12);
     m.pole([x+.087*i,1.577,z+.315],[x+.087*i,1.583,z+.373],.089,0xb3b5af,satin10,13)
   }
   geomBlocked(m,x,z,.581,.651,0,1.697,'scope');
   actionAt(X,Y,Z-1.046,1.598,title+' · 望远镜',()=>{
     const a={kind:'scope10',title,pad:true,zoom:0,exit:{...P}};
     a.buttons=[['KeyQ',()=>a.zoom?'还原广角':'切换长焦',()=>{a.zoom=1-a.zoom}],
       ['Space','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave(true),'main']];
     a.tick=(dt,j)=>{
       a.pan+=j.h*dt*(a.zoom?.397:1.146);
       a.tilt=clamp(a.tilt+j.v*dt*(a.zoom?.31:.871),-.638,.671);
       Trips.status(title,a.zoom?'6× 长焦 · 空格拍照':'广角 · 轻推摇杆或拖动转向')
     };
     a.lens=()=>Trips.camera(X,Y+1.655,Z+.438,heading+a.pan,-.134+a.tilt,a.zoom?12:57);
     Trips.begin(a)
   },.67)
 }
 function tableForTwo10(m,x,z,serviceKey,theme=0){
   const hue=[0xe1d8cb,0x97b6a6,0xc7a78a][theme%3];
   m.disc(x,.067,z,.402,.125,0x5f574a,metal,17);
   m.disc(x,.414,z,.087,.735,0x836951,metal,11);
   m.disc(x,.816,z,.785,.087,0xedeae2,alabaster10,26);
   geomBlocked(m,x,z,1.561,1.567,0,.872,'counter');
   for(let k of [-1,1])chair(m,x+1.227*k,z,-k*PI*.5);
   if(serviceKey==='cafe'||serviceKey==='restaurant'){
     const cafe=serviceKey==='cafe',name=cafe?'海景茶点':'海景双人席';
     const id='bayTable'+[m.x+x,m.y,m.z+z].map(v=>Math.round(v*100)+100000).join('_');
     const keys=cafe?['coffee','cake']:['meal','juice'];
     display10(m,id,name,x,z,keys.map((key,i)=>({key,x:i?.421:-.421,y:.8595,z:.01,scale:.756})));
     pick10(m,id,name,x,z+1.245,1.597)
   }else if(serviceKey){
     // Breakfast is a hotel service and its dedicated seating stays available.
     for(let k of [-1,1]){
       m.disc(x+k*.441,.876,z,.22,.024,0xf7f4e7,plain,22);
       m.disc(x+k*.441,.899,z,.163,.027,hue,cloth,14);
       m.bulb(x+k*.413,.937,z,.086,.05,.081,theme%2?0x9f5b49:0xa98e4e,plain);
       m.panel(x+.392*k,.877,z+.271,.294,.013,.017,brass10,metal);
       m.disc(x+k*.312,.941,z-.357,.069,.162,0xd9e3df,glass,12)
     }
     actionAt(m.x+x,m.y,m.z+z+1.164,1.548,'早餐席 · 点餐',()=>service(serviceKey),.39)
   }
   m.bulb(x,.981,z,.082,.133,.082,elm10,plain);
   for(let j=0;j<4;j++){
     const q=[x+.116*cos(j*1.57),1.243+.118*sin(j*2),z+.146*sin(j*1.57)];
     m.pole([x,1.009,z],q,.005,elm10,plain,4);
     m.bulb(...q,.044,.052,.046,0xe7caaf,plain)
   }
 }
 function bookshelf10(m,x,z,w,h,seed){
   wall(m,x,z,w,.529,h,0x625344,timber,0,'shelf');
   const r=Math.floor(h/.583);
   for(let j=0;j<r;j++){
     const y=.149+j*.561;
     m.panel(x,y,z+.297,w,.063,.34,0x896f56,oak);
     const count=Math.floor((w-.3)/.18);
     for(let k=0;k<count;k++){
       const c=hash(seed+k,j+3);
       if(c<.091)continue;
       const X=x+(k-(count-1)/2)*.181;
       m.panel(X,y+.159+c*.069,z+.322,.141,.244+c*.147,.161,[0x695340,0x696a5f,0x4b676b,0xb5a388,0x324b4b][(k+j)%5],cloth);
       if(k%3===0)m.panel(X,y+.251,z+.408,.123,.012,.021,0xe2c892,metal)
     }
   }
 }
 function club10(m,s,f,h){
   const title=s.public[f],sea=s.hotel==='tide',w=s.key==='tide'&&f===8?12.041:s.w;
   const west=s.key==='folio',east=s.key==='dawn',reading=title.includes('阅')||title.includes('书');
   const kitchen=title.includes('餐'),wellness=title.includes('健身')||title.includes('静修');
   const gallery=title.includes('画'),green=title.includes('暖房'),teaRoom=title.includes('茶');
   const g=detail(m,s.title+' · '+title,54);
   proximity[proximity.length-1].floor=m.y;
   const bg=sea?'#214245':'#514138',wallMat=sea?alabaster10:cliff10;
   const counterColour=sea?0xb9c0bb:0x80715d;
   publicRooms10.push({id:s.key,f,x:m.x,y:m.y,z:m.z,title});
   for(let k of [-1,1]){
     const x=k*(w+2.642)*.5;
     wall(g,x,f===8?-7.473:-7.231,w-2.524,.252,h-.392,sea?0xd1cec4:0x87857b,wallMat);
     lineLamp(g,x,h-.611,-6.818,w-3.272,.064);
     if(gallery){
       for(let j=0;j<2;j++){
         const u=k*(4.376+j*3.707);
         roadPoster(g,u,2.141,-7.013,2.112,['海天','金霞','群岚','云涧'][(k+1)+j],'BAY   /   STUDY',0,k<0?'#486065':'#716257')
       }
     }else if(reading||kitchen||teaRoom){
       bookshelf10(g,x,-6.822,w-3.24,2.913,123+f)
     }
   }
   for(let k of [-1,1]){
     windowRun(m,[k*w,-7.177],[k*w,7.216],h-.466,0,3.571,aperture11(s),sea?brass10:bronze10);
     rail(m,[k*w,7.246],[k*w,10.512],1.141,0,brass10);
     m.panel(k*(w-.244),h*.5,6.774,.343,h-.309,.434,sea?pearl10:ash10,sea?satin10:oak);
     pot(g,k*(w-1.401),5.431,.611,0,false);
     lineLamp(g,k*(w-1.187),h-.552,.177,.073,12.441)
   }
   storefront(m,-w,w,7.215,h-.473,[[0,3.907]],aperture11(s),sea?brass10:bronze10);
   rail(m,[-w,10.481],[w,10.481],1.181,0,brass10);
   eveningGlazing10(m,s,f,w);
   sign(g,0,3.114,-7.428,title,'LEVEL   '+f,2.559,PI,bg);
   g.panel(0,3.112,-7.351,2.638,.811,.148,bronze10,metal,.034);
   medallion(g,0,1.411,3.062,sea?marine10:0x716950);
   if(kitchen){
     const key=title.includes('早餐')?'breakfast':'restaurant';
     for(let k of [-1,1])for(let [i,z] of [-3.027,1.683,5.126].entries()){
       tableForTwo10(g,k*5.644,z,key,i);
       drop(g,k*5.644,z,h-.507,1.857,.179)
     }
     reception(g,0,.016,3.816,title,'DINING',marine10,ivory10);
     const id=samples10(g,'bayDining'+s.key+f,title,0,.016,3.816,
       key==='breakfast'?['bread','milk','coffee','bun']:['meal','juice','cake','coffee']);
     pick10(g,id,title,0,1.601,2.39);
     if(key==='breakfast')actionAt(m.x-1.601,m.y,m.z+1.446,1.02,'早餐 · 酒店服务',()=>service(key));
     else special10(g,-1.601,1.446,'restaurant','海景餐厅 · 海鲜套餐')
   }else if(wellness){
     const active=east;
     for(let k of [-1,1])for(let j=0;j<3;j++){
       const x=k*(3.452+j*1.791),z=2.969;
       g.panel(x,.036,z,.981,.052,2.443,j===1?0x607c7b:0xb8b5a6,cloth,.021);
       const stage={x:m.x+x,y:m.y,z:m.z+z};
       if(active){
         for(let u of [-1,1])g.pole([x-.381,.112,z+u*.708],[x+.381,.112,z+u*.708],.061,ink10,metal,8);
         g.pole([x,.117,z-.707],[x,.893,z+.411],.064,pearl10,metal,8);
         g.pole([x,.119,z+.714],[x,.882,z-.351],.063,0x4b6268,metal,8);
         g.panel(x,.911,z-.382,.346,.106,.381,ink10,cloth,.044);
         g.pole([x,.183,z+.661],[x,1.037,z+.658],.033,sweep10,metal,8);
         g.pole([x-.321,1.044,z+.654],[x+.321,1.044,z+.654],.032,ink10,metal,9);
         g.hoop(x,.427,z+.341,.322,.046,0xb7bebe,metal,'x',26);
         const crank=group('单车曲柄',g.node,x,.431,z-.091),cm=model(crank,false);
         cm.pole([-.139,-.146,0],[.139,.146,0],.024,brass10,metal,8);
         for(let q of [-1,1])cm.panel(q*.166,q*.152,0,.146,.052,.109,ink10,plain);
         cm.end();stage.crank=crank;
         geomBlocked(g,x,z,.834,1.693,0,1.148,'equipment')
       }else{
         g.panel(x,.164,z+.331,.673,.217,.679,0xc7ac87,cloth,.101);
         g.pole([x-.331,.188,z-.771],[x+.331,.188,z-.771],.116,0xefe1c3,cloth,11)
       }
       actionAt(stage.x,stage.y,stage.z-1.217,1.174,active?'海景单车 · 骑行':'静修 · 呼吸练习',()=>exercise10(stage,!active),.71)
     }
     wall(g,0,-3.917,3.694,.55,1.047,sea?0xc7cccb:0x80684c,sea?alabaster10:oak);
     for(let j=0;j<7;j++)g.pole([j*.483-1.449,1.169,-3.947],[j*.483-1.449,1.169,-3.578],.111,ivory10,cloth,13);
     actionAt(m.x,m.y,m.z-2.883,1.418,'取水与毛巾',()=>service('refill'),.72)
   }else if(green||gallery){
     for(let k of [-1,1])for(let z of [-2.817,2.949]){
       let x=k*5.938;
       if(green){
         garden(g,x,z,4.188,2.397,.619,0,0x877860,oak);
         pot(g,x,z,.728,.633,k===1);
         for(let l of [-1,1])pot(g,x+l*1.348,z,.333,.622)
       }else sculpture(g,x,z,.021,1.17,k<0?0x966e4f:0x577875);
       actionAt(m.x+x,m.y,m.z+z+1.724,1.46,green?'观察花境':'欣赏藏品',
         ()=>seatPause(m.x+x+.328,m.y+1.638,m.z+z+2.823,-.121,-.128,title),.433)
     }
     seat(g,0,2.473,2.633,0x77917a,PI)
   }else if(teaRoom){
     for(let k of [-1,1]){
       const x=k*4.493;
       seat(g,x,-.811,3.634,0xa1aa91);
       g.panel(x,.312,1.421,2.786,.128,1.369,ash10,oak,.038);
       for(let a of [-1,1])g.panel(x+a*1.239,.148,1.421,.139,.303,1.216,umber10,oak);
       geomBlocked(g,x,1.421,2.794,1.388,0,.373,'counter');
       const set={label:'杉隐楼 · 林下茶席',shared:true,tea:teaSet10(g,x,.428,1.421,2)};
       actionAt(m.x+x,m.y,m.z+.291,1.457,'林下茶席 · 斟茶',()=>teaTime10(set),.826);
       pot(g,x+k*1.766,-1.667,.599)
     }
     drop(g,0,-.519,h-.478,1.114,.768)
   }else{
     for(let k of [-1,1]){
       const x=(s.key==='tide'&&f===8?8.847:5.631)*k;
       if(!reading){
         for(let j=0;j<3;j++){
           const z=-7.71+j*4.984;
           bistro(g,x,z,.648);
           for(let d of [-1,1])chair(g,x+1.073*d,z,-d*PI*.5)
         }
         seat(g,k*5.123,5.734,3.594,0x78918b,PI)
       }else{
         seat(g,x,-.264,3.669,k===1?0x829991:0xc5baa6);
         seat(g,x+k*2.264,1.881,2.933,0xb7bba7,-k*PI/2);
         bistro(g,x,1.687,.742);Haven.book(g,x,.831,1.742,.439,.335,marine10,.147);
         Haven.cup(g,x+.277,.831,1.589,elm10);
         for(let j=0;j<3;j++)drop(g,x-.586+j*.586,2.351,h-.51,1.522+.163*j,.142);
         actionAt(m.x+x,m.y,m.z+.347,1.31,'靠窗阅读',()=>seatPause(m.x+x,m.y+1.277,m.z-.067,PI,-.091,title),.55)
       }
     }
     if(!reading){
       reception(g,0,-.683,5.724,title,'SKY  /  LOUNGE',marine10,pearl10);
       const id=samples10(g,'bayLounge'+s.key+f,title,0,-.683,5.724,['bun','juice','coffee','cake']);
       pick10(g,id,'酒廊 · 咖啡与甜点',0,1.375,2.36);
       special10(g,2.239,.861,'cafe','酒廊 · 手冲体验');
       actionAt(m.x-2.187,m.y,m.z+1.067,1.211,'去天际酒廊 · 十八层泳池',()=>visit('rooftop'),.674)
     }else telescope10(g,1.179,9.314,PI,'高空阅览室')
   }
   for(let k of [-1,1])for(let i=0;i<3;i++)drop(g,k*(3.287+.69*i),-5.61,h-.481,1.014+i*.292,.121);
   clubFit10(g,s,f,h,{kitchen,wellness,reading,green,gallery,teaRoom});
   g.end()
 }



 function terraceRoof10(m,s,f){
   const p=plan10(s,f),w=max(p.w-1.478,s.w+.726),h=4.146;
   const high=s.key==='tide',hot=s.key==='cedar',east=s.key==='dawn';
   const title=s.public[f],g=detail(m,title+' · 露台家具',55);
   publicRooms10.push({id:s.key,f,x:m.x,y:m.y,z:m.z,title});
   const depth=high?11.975:10.289;
   deck(m,0,(depth-13.81)*.5,w*2+.42,depth+13.811,.011,hot?0x91735a:0xbab8ae,hot?oak:alabaster10,.487);
   for(let k of [-1,1]){
     rail(m,[k*w,-13.738],[k*w,depth],1.218,.014,brass10);
     rail(m,[k*w,-13.736],[k*8.386,-13.736],1.237,.014,brass10);
     terracePlant10(m,k*(w-1.07),-.643,7.25,true,.471);
     pot(g,k*(w-1.491),-8.929,.681)
   }
   rail(m,[-w,depth],[w,depth],1.167,.011,brass10);
   if(high||hot){
     const X=0,Z=high?8.019:5.738,W=high?17.491:11.611,D=high?5.483:6.351;
     if(high)infinityPool10(m,X,Z,W,D);
     else waterBath(m,X,Z,W,D,.72,0x716451);
     actionAt(m.x,m.y,m.z+Z-D*.5-.687,2.341,hot?'云泉 · 入浴':'无边泳池 · 入水',
       ()=>enterWater(m.x,m.y+.74,m.z+Z,W,D,hot),.938);
     if(high){
       reception(g,0,-.771,5.777,'天际酒廊','SKY  ·  BAR',marine10,pearl10);
       wall(m,0,-4.217,6.211,.641,3.739,0x314e52,cliff10);
       nameplate10(g,0,2.421,-3.851,'天际酒廊','EIGHTEEN   /   POOL',3.582);
       const id=samples10(g,'baySkyBar','天际酒廊',0,-.771,5.777,['juice','cake','coffee','bun']);
       pick10(g,id,'天际酒廊 · 茶点',1.524,.676,1.662);
       special10(g,-1.934,.692,'cafe','天际酒廊 · 手冲体验');
       for(let k of [-1,1]){
         daybeds(g,k*11.262,8.717,2);
         cabana10(m,k*11.262,8.58,4.481,4.738);
         tableForTwo10(g,k*8.433,.157,'cafe',1);
         telescope10(g,k*10.448,4.119,k<0?-1.844:1.896,title)
       }
       register('rooftop','天际酒廊',355,-576,'海镜主楼十八层的无边泳池，长焦镜头可看山海日落。',m.y)
     }else{
       for(let k of [-1,1]){
         daybeds(g,k*7.816,5.271,1);
         for(let i=0;i<6;i++){
           const u=3.118+i*.927,z=-4.641+.22*sin(i);
           g.primitive(boulders.geo['stone'+(i%6)+'L'],k*u,.693,z,1.121,.976+.177*cos(i),.716,0x736f66,cliff10,[.152,i*.521,.077])
         }
         geomBlocked(g,k*5.637,-4.617,6.023,1.331,0,1.827,'stone')
       }
       for(let k of [-1,1])g.pole([k*.91,2.866,-5.533],[k*.91,4.62,-5.533],.023,brass10,metal,6);
       nameplate10(g,0,2.67,-5.52,'杉隐云泉','SKY ONSEN',2.481,true);
       actionAt(m.x,m.y,m.z-2.114,1.879,'云泉 · 预约水疗',()=>service('spa'),.42);
       steam10(m,0,5.619,10.884)
     }
   }else{
     for(let k of [-1,1]){
       for(let j=0;j<2;j++){
         const x=k*(j===0?4.682:9.393);
         garden(g,x,3.271,3.172,1.655,.556,0,0x8f8e7c,cliff10);
         pot(g,x,3.216,.654,.562);
         seat(g,x,4.894,3.427,k<0?0x889c92:0xccbdac);
         actionAt(m.x+x,m.y,m.z+6.173,1.417,'露台 · 坐看海湾',
           ()=>seatPause(m.x+x,m.y+1.372,m.z+5.018,PI,-.089,title),.632)
       }
       tableForTwo10(g,k*6.681,-3.381,east?'breakfast':'cafe',1);
       telescope10(g,k*4.596,9.343,k<0?-2.135:2.318,title)
     }
     sculpture(g,0,.543,0,1.357,0x60746d)
   }
   // A high, shallow canopy with a ventilated ridge crowns each pavilion.
   const span=high?8.766:hot?7.27:8.429;
   for(let k of [-1,1])for(let Z of [-10.483,1.867]){
     const u=k*(span-.831);
     if(!high&&Z<0&&k===1)continue;
     post(m,u,Z,h+.42,.158,hot?umber10:brass10,satin10)
   }
   if(hot){
     lodgeRoof10(m,0,-3.827,span*2+1.6,15.252,h+.119,1.829);
     for(let i=-6;i<=6;i++)m.panel(i*1.127,h+.088,.189,.103,.248,9.911,0x785941,timber)
   }else{
     const shade={sea:true,r:3.264,w:span+.397,front:3.781,back:-13.291,off:.283};
     ribbon10(m,shade,h+.681,8);
     geomBlocked(m,0,-4.767,2*span,16.471,h+.177,.528,'roof');
     for(let j=-10;j<=10;j++)m.panel(j*.674,h+.076,-4.832,.081,.179,13.877,0x877661,oak);
     for(let j=0;j<6;j++)drop(g,-2.436+j*.923,-.311,h+.022,.613+j%3*.174,.128)
   }
   if(high){
     // Paired, curved fins carry the top ribbon beyond the pool. The east
     // pair rises more steeply, presenting a changing skyline from the sea.
     for(let k of [-1,1])for(let i=0;i<8;i++){
       const u=k*(9.118+.491*i),Y=4.9+2.44*sin(.402*i+.24)+.856*k;
       const points=[[u,0,-7.94],[u+k*.672,2.717,-6.902],[u+k*1.446,Y,-3.617],[u+k*1.592,Y-.521,.534],[u+k*1.079,Y-2.076,4.578]];
       m.pipe(points,i===0||i===7?.11:.061,i%3?0xaaa99e:0xe5e3d4,satin10,7,14);
       if(i%4===0)m.pipe(points.map(([x,y,z])=>[x,y-.119,z]),.029,0xffeaca,litTrim10,5,14)
     }
   }
   g.end();

 }
 function registerFloor10(s,f){
   const y=level10(s,f),h=bay10(s,f),m=lot(s.title+' · '+f+'F',s.x,s.z,y);
   const terrace=f===s.floors;
   const p=floorPlate10(m,s,f);
   if(f===2&&s.key==='tide'){
     deck(m,0,1.831,51.872,31.247,-.014,0xcdd0ca,alabaster10,.459);
     for(let k of [-1,1]){
       terracePlant10(m,20.627*k,8.971,7.912,false,.588);
       terracePlant10(m,22.237*k,1.098,8.706,true,.613);
       rail(m,[25.608*k,-8.018],[25.608*k,16.964],1.17,.021,brass10)
     }
     rail(m,[-25.607,16.981],[25.607,16.981],1.17,0,brass10)
   }
   if(f===2&&s.key==='palm')deck(m,0,.792,53.122,29.132,-.021,0x695741,timber,.391);
   registerCore10(m,s,f);
   if(p.sea){skin10(m,s,f,p);skylineDetail10(m,s,f,p)}
   else lodgeFacade11(m,s,f,p);
   if(terrace){
     crest10(m,s);
     if(s.key==='palm')hotSprings10(m,s);else terraceRoof10(m,s,f);
     m.end();return m
   }
   if(!s.public[f]){
     const amount=s.key==='palm'?3:1;
     for(let n=1;n<=amount;n++){
       const unit=codeIndex10(s,f,n),x=s.x+(s.key==='palm'?16.7*(n-2):0);
       suite(s.hotel,unit,x,y,s.z,h,s,f)
     }
     for(let k of [-1,1]){
       if(s.hotel==='palm'){
         wall(m,k*s.w,0,.26,14.588,h,0x87634f,oak);
         if(s.key==='palm')wall(m,k*8.35,0,.195,14.533,h,0x90745a,oak)
       }else windowRun(m,[k*s.w,-7.252],[k*s.w,7.237],h-.479,0,3.332,aperture11(s),0x6a6256);
       post(m,k*s.w,7.156,h,.136,s.hotel==='tide'?brass10:umber10,metal)
     }
     eveningGlazing10(m,s,f,s.w)
   }else club10(m,s,f,h);
   const pass=f===2||f===3;
   corridor10(m,s,f,h,pass);
   if(p.sea)facadeFins10(m,s,f,p);
   m.end();return m
 }
 function hotelLevels10(s){
   const parts=[];for(let i=2;i<=s.floors;i++)parts.push(registerFloor10(s,i));
   collectTower10(s,parts);
   if(s.hotel==='tide')slopeSpine10(s)
 }
 function bridge10(a,b,f){
   const signX=Math.sign(b.x-a.x),A=a.x+a.w*signX,B=b.x-b.w*signX;
   const x0=A,x1=B,X=(A+B)*.5,z0=a.z-10.482,z1=b.z-10.482;
   const y=level10(a,f),h=bay10(a,f),w=4.378,hf=w*.5,closed=f===2;
   const m=lot(a.title+' — '+b.title+' · '+f+'F连廊',0,0,y,world9,0);
   const oakDeck=a.hotel==='palm';
   const frame=oakDeck?bronze10:0x527274;
   const finish=oakDeck?timber:satin10;
   const deckCol=oakDeck?0x937158:0xd6d8d2;
   const guide=[];
   const part=(x,z,u,v)=>{
     const dx=u-x,dz=v-z;
     const W=abs(dx)||w,D=abs(dz)||w;
     deck(m,(x+u)/2,(z+v)/2,W+.033,D+.027,.026,deckCol,oakDeck?oak:alabaster10,.364);
     const n=Math.ceil(max(W,D)/1.971);
     for(let i=0;i<n;i++){
       const X=L(x,u,i/n),Z=L(z,v,i/n);
       m.panel(X,.033,Z,dx?.019:w,.011,dz?.019:w,brass10,metal)
     }
     if(!closed){
       m.panel((x+u)/2,3.731,(z+v)/2,W+.346,.288,D+.364,pearl10,finish);
       geomBlocked(m,(x+u)/2,(z+v)/2,W+.291,D+.319,3.561,.317,'roof')
     }
   };
   const screen=(x,z,u,v)=>{
     if(closed)windowRun(m,[x,z],[u,v],h-.316,.023,2.738,glass,frame);
     else rail(m,[x,z],[u,v],1.15,.031,frame);
     segment(m,[x,z],[u,v],.146,.041,.229,frame,finish);
     segment(m,[x,z],[u,v],.155,.256,.036,warm10,litTrim10);
     segment(m,[x,z],[u,v],.104,closed?h-.634:3.513,.127,brass10,satin10);
     const n=Math.ceil(hypot(x-u,z-v)/3.654);
     if(!closed)for(let i=0;i<=n;i++){
       const X=L(x,u,i/n),Z=L(z,v,i/n);
       m.panel(X,1.896,Z,.097,3.799,.095,frame,metal)
     }
   };
   if(abs(z1-z0)<.137){
     part(x0,z0,x1,z0);for(let k of [-1,1])screen(x0,z0+hf*k,x1,z0+hf*k);
     guide.push([x0,z0],[x1,z1])
   }else{
     const sx=hf*signX;
     part(x0,z0,X+sx,z0);part(X,z0-hf,X,z1+hf);part(X-sx,z1,x1,z1);
     screen(x0,z0+hf,X+sx,z0+hf);
     screen(x0,z0-hf,X-sx,z0-hf);
     screen(X-sx,z0-hf,X-sx,z1-hf);
     screen(X+sx,z0+hf,X+sx,z1+hf);
     screen(X-sx,z1-hf,x1,z1-hf);
     screen(X+sx,z1+hf,x1,z1+hf);
     guide.push([x0,z0],[X,z0],[X,z1],[x1,z1])
   }
   const bg=a.hotel==='palm'?'#504337':'#245156';
   for(let [x,z,k,title] of [[x0,z0,1,b.title],[x1,z1,-1,a.title]]){
     const X=x+signX*k*.571;
     m.panel(X,2.816,z,.121,.649,2.317,frame,satin10);
     sign(m,X-signX*k*.071,2.823,z,title,'SKY WALK   /   '+f+'F',2.168,-signX*k*PI*.5,bg);
     // Show the destination from the deck, too. The existing front faces
     // a guest leaving the corridor; its reverse was a blank metal panel.
     const arrival=k===1?a.title:b.title;
     sign(m,X+signX*k*.071,2.823,z,arrival,'ARRIVAL   /   '+f+'F',2.168,signX*k*PI*.5,bg)
   }
   bridges10.push({a:a.key,b:b.key,f,y,guide});m.end()
 }
 function bridgeNetwork10(hotel){
   for(let s of tiers)if(s.hotel===hotel&&s.key!==hotel){
     for(let f of [2,3])bridge10(block10[hotel],s,f)
   }
 }



 // Entrance letters are printed on a transparent surface. The surrounding
 // stone, bronze studs, mounts and cut shadow reveal are separate objects.
 const lettering10=new Map();
 function nameplate10(m,x,y,z,title,sub,width,wood=false,angle=0){
   const key=title+'/'+sub;
   if(!lettering10.has(key)){
     const tex=R8.signTexture(768,184,(p,W,H)=>{
       p.clearRect(0,0,W,H);p.textAlign='center';p.textBaseline='middle';
       p.shadowBlur=2;p.shadowColor='#403c37';p.shadowOffsetY=3;
       p.fillStyle='#fff5dd';p.font='500 80px "Songti SC", "PingFang SC", serif';
       p.fillText(title.split('').join(' '),W/2,69,W*.938);
       p.fillStyle='#efddc0';p.font='500 27px Georgia, "Songti SC", serif';
       p.fillText(sub,W/2,143,W*.844)
     },title);
     lettering10.set(key,tex)
   }
   m.panel(x,y,z,width+.317,width*.27+.131,.08,wood?0x554636:0x193e43,wood?timber:satin10,.033,[0,angle,0]);
   const dx=sin(angle),dz=cos(angle);
   R8.printOn(m.node,lettering10.get(key),x+.05*dx,y,z+.05*dz,width,width*184/768,angle);
   for(let k of [-1,1])m.panel(x+.047*dx,y+.151*width*k,z+.047*dz,width+.261,.016,.021,0xb6a28a,metal,0,[0,angle,0])
 }
 // Low folded mineral roof. The thin standing seams and the visible timber
 // rails use the same raked section as the upper sheet and its underside.
 function lodgeRoof10(m,x,z,w,d,y,h){
   const wide=w>d,span=wide?w:d,run=wide?d:w;
   const top=min(h*.67,.13*run),edge=0xe4dfd3,lining=0xb99f79,coat=0x596c6e;
   const rib=(u,v,r=0)=>[x+(wide?u:v),y+.291+top*(1-abs(v)*2/run)+r,z+(wide?v:u)];
   const beam=(A,B,width,depth,col,mat)=>{
     const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],l=hypot(dx,dy,dz);
     m.panel((A[0]+B[0])*.5,(A[1]+B[1])*.5,(A[2]+B[2])*.5,width,depth,l,col,mat,0,[-Math.atan2(dy,hypot(dx,dz)),Math.atan2(dx,dz),0])
   };
   const N=Math.ceil((span-.309)/.66),X=span/2,Z=run*.5;
   for(let k of [-1,1]){
     const a=rib(-X,0),b=rib(X,0),c=rib(X,Z*k),e=rib(-X,Z*k);
     m.face(a,b,c,e,coat,satin10);
     m.face(rib(-X,Z*k,-.198),rib(X,Z*k,-.198),rib(X,0,-.198),rib(-X,0,-.198),lining,oak);
     beam(rib(-X,Z*k,-.185),rib(X,Z*k,-.185),.245,.424,edge,alabaster10);
     beam(rib(-X,Z*k*.953,-.377),rib(X,Z*k*.953,-.377),.103,.088,0x48504f,metal);
     beam(rib(-X,Z*k*.881,-.231),rib(X,Z*k*.881,-.231),.046,.024,0xffe1b1,litTrim10);
     for(let s of [-1,1]){
       beam(rib(s*X,0,-.161),rib(s*X,Z*k,-.161),.248,.402,edge,alabaster10)
     }
     for(let j=0;j<=N;j++){
       const u=L(-X+.155,X-.155,j/N);
       beam(rib(u,0,-.282),rib(u,Z*k,-.282),.106,.189,0xb19773,oak);
       if(j%2===0)beam(rib(u,0,.014),rib(u,Z*k,.014),.043,.047,0x6b7979,metal)
     }
     const rows=ceil11(run/.97);
     for(let j=0;j<rows;j++){
       const v=Z*k*(j+.5)/rows,H=y+.291+top*(1-j/rows);
       geomBlocked(m,x+(wide?0:v),z+(wide?v:0),wide?w+.161:Z/rows+.012,wide?Z/rows+.012:d+.161,H-.441-top/rows,.508+top/rows,'roof')
     }
   }
   beam(rib(-X,0,.037),rib(X,0,.037),.22,.129,0x526463,metal);
   beam(rib(-X,0,-.449),rib(X,0,-.449),.249,.382,0x917b5c,oak);
   // Cross ties bear on the column lines. A short king post brings
   // the folded ridge down onto each tie, including the transverse roof.
   const M=ceil11((span-2.04)/5.773);
   for(let j=0;j<=M;j++){
     const u=L(-X+1.018,X-1.018,j/M);
     const rail=(v,t)=>[x+(wide?u:v),y+t,z+(wide?v:u)];
     beam(rail(-Z+.26,-.189),rail(Z-.26,-.189),.268,.468,0x9c866a,timber);
     const mid=rail(0,(top-.338)*.5);
     m.panel(...mid,.241,top+.046,.241,0x65736f,metal);
     for(let k of [-1,1]){
       beam(rail(k*Z*.522,-.117),rib(u,k*Z*.076,-.319),.143,.196,0xaf9575,oak);
       const bar=rail(k*Z*.837,-.172);
       m.panel(...bar,.314,.527,.314,0x606e6b,metal)
     }
   }
   for(let k of [-1,1]){
     const v=k*Z*.837;
     const P=(u)=>[x+(wide?u:v),y-.303,z+(wide?v:u)];
     beam(P(-X+.267),P(X-.267),.258,.367,0x89775f,timber)
   }
   geomBlocked(m,x,z,w-.312,d-.257,y-.48,.522,'roof')
 }

 function arrival10(m,front,h,tall){
   if(tall){porteCochere10(m,front,h);frontBays10(m,24.658,front,h)}
   else{
     gardenEntry11(m,front);
   }
   const f=tall?'tide':'palm';
   for(let k of [-1,1]){
     // A gold accent is reserved for the small concierge monogram.
     const u=k*3.806;
     m.panel(u,1.719,front+.214,.203,3.421,.213,tall?ink10:umber10,metal);
     m.panel(u,1.591,front+.333,.042,3.066,.028,0xf8e8cf,litTrim10);
     const a=k*14.937;
     m.panel(a,.537,front+.896,2.979,1.149,1.004,tall?0x89938b:0x73695e,cliff10,.076);
     geomBlocked(m,a,front+.896,3.023,1.073,0,1.119,'planter');
     pot(m,a,front+.894,.566,1.062,k>0)
   }
   entryMat(m,0,front+.976,5.994,1.784,tall?'SEA GLASS':'STONE GARDEN',tall?'#354d4e':'#6e5841');
   actionAt(m.x,m.y,m.z+front+2.341,2.171,'迎宾廊 · 楼层指南',()=>hotelDirectory10(f),.431)
 }
 function hotelDirectory10(id){
   const tide=id==='tide',a=tide?'dawn':'cedar';
   const room=hotelIndex[id].find(stays);
   const items=[
     ['抵达前台',tide?'主楼 · 水庭大堂':'主馆 · 林间前厅',()=>visit(id),true],
     ['楼层索引',tide?'海镜主楼 18 层':'岩木主馆 4 层',()=>lift(id)],
     [tide?'晨光翼':'杉隐楼',tide?'茶室、海景早餐与健身':'茶席、静修与山景云泉',()=>lift(a)]
   ];
   if(tide)items.push(['蓝水翼','书廊、画廊与观景台',()=>lift('folio')]);
   if(room)items.unshift(['房卡 · '+room.code,block10[room.block].title+' · 回客房',()=>enterHotel(id,room.n),true]);
   Trips.pick(tide?'海镜大酒店':'岩木温泉旅馆','前台两侧都可以步行到达电梯与楼梯。二、三层另设连廊。',items)
 }
 function grandInterior10(g,tall,h){
   // Suspended individual porcelain fins form a shallow wave in the
   // maritime atrium. Each fin has its own height and mirrored inner face.
   if(tall){
     const pendant=group('海镜 · 潮汐纱幕',g.node,0,0,4.319),m=model(pendant,false);
     for(let i=0;i<84;i++){
       const f=i/84,a=f*TAU,w=3.796+.649*sin(3*a+.814);
       const x=w*cos(a),z=2.407*sin(a),y=4.194+.801*sin(2*a+.417)+.232*cos(5*a+.133);
       const H=.83+.167*sin(4*a);
       m.pole([x,h-.55,z],[x,y+.36*H,z],.006,brass10,metal,4);
       const u=.138*cos(a+.672),v=.159*sin(a+.672);
       m.face([x-u,y-.49*H,z-v],[x+u,y-.398*H,z+v],[x+.473*u,y+.49*H,z+v],[x-u,y+.344*H,z-.55*v],
          i%5?0xe5e8df:0x98b4b5,i%5?alabaster10:satin10);
       m.pole([x-u,y-.49*H,z-v],[x+u,y-.398*H,z+v],.011,0xf3d8ac,litTrim10,4)
     }
     m.end();
     moving.push(t=>{if(g.node.visible)pendant.rotation.y=.051*sin(.44*t)});
     for(let j=0;j<7;j++){
       const z=1.611+j*.878,y=h-1.092;
       const x=3.409*sin(.151*j+.67);
       g.pole([-x,y+.229,z],[x,y-.153,z],.027,0xa7aa9e,satin10,7)
     }
     for(let j=0;j<18;j++){
       const x=2.734*cos(j*TAU/18),z=5.182+1.371*sin(j*TAU/18);
       drop(g,x,z,h-.381,1.823+.416*sin(j*2.377),.092,0xfff2d2)
     }
   }else{
     // Hand-lashed lamp shades with a silk diffuser.
     for(let i=0;i<9;i++){
       const x=(i-4)*.79,z=3.291+.777*sin(.971*i),y=3.141+.319*sin(i*1.782);
       g.pole([x,h-.479,z],[x,y+.334,z],.008,bronze10,metal,5);
       g.bulb(x,y,z,.287,.371,.292,0xffe6b4,litTrim10);
       for(let j=-3;j<=3;j++)g.disc(x,y+.081*j,z,.297*sqrt(1-.034*j*j),.014,0x674b32,oak,16);
       g.disc(x,y-.371,z,.083,.071,0x997948,metal,14)
     }
   }
   for(let k of [-1,1]){
     // Contoured ribbed bases with a narrow coastal horizon relief.
     const x=k*3.796;
     for(let j=0;j<9;j++)g.panel(x+(j-4)*.133,h*.429,-3.919,.079,h*.793,.211,tall?0x747d77:0x825e40,tall?satin10:oak);
     lineLamp(g,x,1.437,-3.793,1.786,.072);
     const screenX=k*21.773;
     for(let j=0;j<8;j++)g.panel(screenX+(j-3)*.476,2.442,-7.421,.198,4.919,.529,tall?0x8b7f70:0x785a42,oak,0,[0,k*.531,0]);
     geomBlocked(g,screenX+.162,-7.421,3.92,.714,0,4.92,'screen')
   }
   // Keep the entire area in front of, between and behind the counters
   // legible at pedestrian height, even at the narrow mobile field of view.
   for(let k of [-1,1]){
     const x=k*6.697;
     g.panel(x,1.632,-3.943,.731,3.223,.469,tall?0x6c736b:0x65564a,tall?cliff10:oak);
     g.panel(x,2.149,-3.681,.666,.523,.027,0x223d41,metal);
     sign(g,x,2.133,-3.663,'电梯','LIFT',.61);
     sign(g,x,1.733,-3.664,'楼梯','STAIR',.607);
     geomBlocked(g,x,-3.943,.739,.489,0,3.282,'post')
   }
   for(let j=0;j<7;j++){
     const arc=[];
     for(let p=0;p<=24;p++){
       let x=p/24*5.674-2.837;
       arc.push([x,1.033+j*.088+.242*sin(x*1.394+j*.31),-3.889])
     }
     g.pipe(arc,.011,tall?0xbcab8e:0xc7ae74,metal,5,24)
   }
 }
 // Ground floors of the two wings share a route from the street to
 // the stairs. Fit the deep wall in front of that route, not the aisle.
 // All millwork, ceramics and loose leaves go into the existing near batch.
 function wingSalon104(m,k){
   const morning=k===1;
   const wood=morning?0x946e50:0x44605d,ivory=0xe8e0cd,linen=morning?0xc7ad8b:0x91a9a6;
   const ink=morning?0x714633:0x294449,accent=morning?0x955d3a:0x38616b;
   const panel=(...args)=>m.panel(...args),sides=[-1,1];
   const shape=(x,y,z,list,col,M=plain,n=13)=>{
     const g=new T.LatheGeometry(list.map(([r,h])=>new T.Vector2(r,h)),n);
     m.primitive(g,x,y,z,1,1,1,col,M);g.dispose()
   };
   function vessels(x,y,z,variant){
     if(variant===0){
       const metalC=0xac8c64;
       for(let j=0;j<3;j++){
         const u=x+.258*(j-1);
         m.disc(u,y+.172,z,.111,.343,j===1?ivory:accent,plain,12);
         m.disc(u,y+.347,z,.115,.026,metalC,metal,12);
         panel(u,y+.15,z+.111,.093,.147,.009,j===1?accent:ivory,cloth);
         panel(u,y+.175,z+.118,.045,.009,.006,metalC,metal)
       }
     }else if(variant===1){
       shape(x,y,z,[[.121,0],[.156,.034],[.201,.197],[.188,.284],[.066,.437],[.061,.549],[.078,.571],[.049,.575],[.041,.494]],0x62928b);
       m.disc(x,y+.537,z,.064,.017,0xb6945c,metal,14)
     }else{
       for(let i of sides){
         const u=x+.184*i;
         for(let j=0;j<(i===1?3:4);j++)shape(u,y+.058*j,z,[[.071,0],[.092,.028],[.149,.107],[.149,.126],[.138,.126],[.125,.105],[.071,.057],[0,.055]],i>0?ivory:0x9cb8b0,plain,11)
       }
     }
   }
   function potOfTea(x,y,z){
     panel(x,y+.021,z,.981,.042,.573,0x544137,timber);
     for(const k of sides)panel(x,y+.048,z+.275*k,.981,.036,.017,brass10,metal);
     const u=x-.154;
     shape(u,y+.045,z,[[.088,.001],[.124,.024],[.151,.117],[.123,.211],[.097,.223],[.089,.249],[.025,.271],[.027,.3],[0,.303]],0x527b77,plain,18);
     m.disc(u,y+.272,z,.113,.014,0xb99771,metal,14);
     m.pipe([[u+.117,y+.131,z],[u+.169,y+.179,z],[u+.219,y+.244,z],[u+.281,y+.253,z]],.028,0x517971,plain,7,9);
     m.hoop(u-.142,y+.183,z,.089,.017,0x735436,oak,'z',15);
     for(const k of sides){
       const v=z+.124*k;
       m.disc(x+.284,y+.05,v,.101,.017,0x94aa94,plain,10);
       shape(x+.284,y+.061,v,[[.046,0],[.053,.023],[.078,.081],[.078,.097],[.069,.097],[.068,.079]],ivory,plain,12);
       m.disc(x+.284,y+.14,v,.069,.006,0xa25625,plain,12)
     }
   }
   function volume(x,y,z,h,t,col){
     panel(x,y+h/2,z,t,h,.309,col,cloth);
     panel(x,y+.814*h,z+.156,t*.73,.021,.011,ivory,plain);
     if(t>.105)panel(x,y+h*.239,z+.156,.043,h*.317,.011,0xb59d73,metal)
   }
   function openBook(x,y,z,id){
     const u=.338,v=.48;
     for(const k of sides){
       const h=.048,ang=k*.126;
       panel(x+k*u*.5,y+h,z,u,.034,v,0xede2cc,plain,0,[0,0,ang]);
       panel(x+k*u*.5,y+h-.023,z,u+.007,.014,v+.012,ink,cloth,0,[0,0,ang]);
       if(k===1){
         const card=Art103.print(m.node,id,x+u*.5,y+.069,z-.067,.294,.19,0);
         card.rotation.set(-PI/2,0,ang,'ZXY')
       }
       const n=k===1?6:14;
       for(let j=0;j<n;j++)panel(x+k*u*.5,y+.068,z+.17-.021*j,.19+.057*cos(j),.004,.006,0x988971,plain,0,[0,0,ang])
     }
   }
   const z=morning?-4.268:-3.794;
   const w=morning?6.936:6.119;
   const top=morning?1.055:.835;
   panel(0,.007,-3.545,9.396,.014,5.476,linen,cloth);
   for(const k of sides){
     const x=k*5.741;
     // Separate acoustic backing, lit reveals and actual shelf planks.
     panel(x,2.464,-6.676,4.311,4.678,.286,ink,timber);
     panel(x,2.461,-6.497,4.053,4.424,.079,linen,cloth);
     for(const i of sides){
       const u=x+i*2.084;
       panel(u,2.421,-6.239,.137,4.808,.824,wood,oak);
       panel(u,2.428,-5.818,.042,4.671,.023,brass10,metal)
     }
     wall(m,x,-6.238,4.187,.893,.716,wood,oak,0,'shelf');
     geomBlocked(m,x,-6.249,4.298,.836,.707,4.112,'shelf');
     for(let j=0;j<=4;j++){
       const h=.763+.985*j;
       panel(x,h,-6.238,4.087,.091,.899,wood,oak);
       if(j===0)continue;
       lineLamp(m,x,h-.052,-5.926,3.936,.081);
       const h0=h-.939;
       if(morning){
        for(let i=-1;i<=1;i++)vessels(x+i*1.209,h0,-6.217,(j+i+2+(k===1?1:0))%3)
       }else{
        for(let i=-1;i<=1;i++){
         const u=x+i*1.268;
         if((j+i+k+3)%4===0){
           for(let b=0;b<4;b++){
             const q=h0+.068*b,c=b%2?wood:0x905945;
             panel(u,q+.033,-6.177,.582,.052,.394,0xe3d8bc,plain,0,[0,.051*b,0]);
             for(const i of sides)panel(u,q+.033+i*.029,-6.177,.595,.007,.403,c,cloth,0,[0,.051*b,0])
           }
           continue
         }
         for(let b=0;b<7;b++){
           const n=j*13+4*i+b,C=[0x967564,0x6e7061,0xd4b793,0x445d64,0x953e2a][n%5];
           volume(u+(b-3)*.139,h0,-6.061,.304+hash(n,k)*.312,.103+.031*hash(n,22),C)
         }
         panel(u-.503,h0+.176,-6.108,.023,.351,.344,brass10,metal)
        }
       }
     }
     // Screen the outer edge of the existing lounge but leave the
     // checked approach through z=1.24 and the rear portals unobstructed.
     const u=k*5.127;
     for(const y of [.116,2.519])panel(u,y,-2.972,.24,.222,3.886,wood,oak);
     for(let j=0;j<14;j++){
       panel(u,1.31,-4.749+j*.273,.213,2.196,.049,wood,oak,0,[0,.514*k,0])
     }
     geomBlocked(m,u,-2.972,.258,3.891,0,2.638,'partition');
     panel(k*4.576,.019,-3.548,.039,.003,5.232,ivory,cloth);
     panel(0,.019,-3.546+k*2.597,9.181,.003,.038,ivory,cloth);
     for(const j of [0,1]){
       const X=8.591*k,Z=j===0?-1.454:6.843;
       panel(X+k*.749,.007,Z-.358,6.835,.014,5.976,linen,cloth);
       for(const s of sides)panel(X+k*.749,.017,Z-.358+s*2.845,6.556,.005,.033,ivory,cloth)
     }
     // The older return shelves had no side supports.
     panel(k*12.563,.149,-9.36,5.533,.296,.891,ink,timber);
     for(let i of sides)panel(k*12.563+i*2.677,1.795,-9.36,.089,3.522,.913,wood,oak);
     panel(k*12.563,3.518,-9.299,5.62,.108,1.119,wood,oak);
     for(let j=0;j<7;j++)panel(k*(2.835+.082*j),2.49,-6.692,.041,4.934,.224,j===3?brass10:wood,j===3?metal:oak);
     panel(k*3.61,4.459,-4.803,.115,4.281,.111,brass10,metal);
     panel(k*3.61,2.401,-4.803,.167,.095,.157,wood,oak);
     panel(k*2.73,5.309,-4.541,.04,3.241,.036,brass10,metal)
   }
   // A long low plinth with separate end supports, drawers and a ribbed
   // timber apron. It is a demonstration counter, never a second shop.
   panel(0,top-.054,z,w,.108,1.217,ivory,alabaster10);
   panel(0,top-.135,z,w-.139,.066,1.118,brass10,metal);
   for(let s of sides){
    panel(s*(w*.5-.573),(top-.166)/2,z,.803,top-.166,.981,wood,oak);
    if(morning)for(let j=-3;j<=3;j++)panel(s*(w*.5-.573)+j*.092,top*.423,z+.519,.038,top-.216,.061,brass10,metal)
   }
   panel(0,top-.239,z,w-1.737,.163,.917,wood,oak);
   geomBlocked(m,0,z,w,1.217,0,top,'display');
   for(let s of sides){
     if(morning){
       if(s===1){
         const tray={label:'晨光茶室',shared:true,tea:teaSet10(m,.938,top+.049,z,1)};
         actionAt(m.x+.938,m.y,m.z+z+1.379,1.319,'晨光茶室 · 试泡新茶',()=>teaTime10(tray),.675)
       }else potOfTea(-.938,top,z);
       vessels(s*2.592,top,z,s===1?2:1)
     }else{
       openBook(s*.814,top,z,s===1?4:6);
       const X=m.x+s*.814,Z=m.z+z;
       const title=s===1?'蓝水书廊 · 双帆入暮':'蓝水书廊 · 峡口花园';
       actionAt(X,m.y,Z+1.359,1.186,title,()=>seatPause(X,m.y+1.462,Z+.547,0,-.875,title),.638);
       for(let i=0;i<4;i++)Haven.book(m,2.266*s,top+i*.068,z+.017*i,.497,.379,i%2?wood:0xa17846,-.066*i,.061)
     }
   }
   panel(0,3.641,-4.541,6.158,.133,.281,wood,oak);
   lineLamp(m,0,3.567,-4.541,5.877,.187);
   panel(0,4.951,-4.834,16.381,.204,3.919,wood,oak);
   for(let j=0;j<13;j++)panel(0,4.806,-6.66+j*.296,16.154,.124,.086,morning?0xb48f65:0x84989a,oak);
   for(let k of sides){
     panel(k*3.61,2.277,-4.803,.168,.214,.168,0xffdfaa,litTrim10);
     panel(k*3.61,2.096,-4.803,.176,.154,.176,brass10,metal);
     for(const u of [3.77,7.52])panel(u*k,5.996,-3.194,.078,1.896,.079,brass10,metal)
   }
 }

 // Cedar Lodge. Break the 22 m wall into seated bays with closed
 // glazing on raised sills. The upper opaque beam and the jambs remain.
 function stoneCourt104(m,g,s,k){
   const X=11.673*k;
   const wallPart=(a,b,h=5,y=0)=>wall(m,X,(a+b)*.5,.321,b-a,h,0xc4bbaa,alabaster10,y);
   wallPart(-13.7215,-7.279);wallPart(-1.334,1.198);wallPart(7.989,8.571);
   for(const [a,b] of [[-7.279,-1.334],[1.198,7.989]]){
     wallPart(a,b,.481);wallPart(a,b,1.021,3.979);
     windowRun(m,[X,a],[X,b],3.498,.481,2.353,aperture11(s),bronze10);
     m.panel(X-.165*k,.504,(a+b)*.5,.71,.121,b-a,0x946b48,timber);
     g.panel(X-.224*k,3.83,(a+b)*.5,.389,.286,b-a,0x855f41,oak);
     lineLamp(g,X-.365*k,3.676,(a+b)*.5,.078,b-a-.038)
   }
   const x=k*9.82,z=4.308;
   // Shallow sand court. Stone rim, pebbles, raked ripples, a scarred
   // branch carrying a canopy and a square ground lantern by the walk.
   g.panel(x,.142,z,2.443,.284,5.745,0x6a6055,cliff10,.082);
   g.panel(x,.301,z,2.257,.062,5.544,0xcbbda8,alabaster10);
   geomBlocked(g,x,z,2.436,5.735,0,.566,'planter');
   for(const a of [-1,1]){
     g.panel(x+1.134*a,.347,z,.132,.159,5.642,0x887866,cliff10);
     g.panel(x,.347,z+2.769*a,2.261,.159,.128,0x887866,cliff10)
   }
   for(let j=-4;j<=4;j++){
     const pt=t=>[x+.204*j+.082*cos(t*TAU+.29*j),.336,z+5.3*(t-.5)];
     for(let i=1;i<17;i++){
       const a=pt((i-1)/16),b=pt(i/16);
       g.face(a,[a[0]+.021,.34,a[2]],[b[0]+.021,.34,b[2]],b,0xafa18b,stone)
     }
   }
   for(let j=0;j<8;j++){
      const u=j===0?0:.508*sin(2.398*j),v=j===0?-1.537:1.879*cos(2.31*j+1.78);
      const a=j===0?.823:.201+.223*hash(j,17*k);
      g.primitive(boulders.geo['stone'+j%6+'L'],x+u,.294+.54*a,z+v,a*.741,a,a*.899,
        j%2?0x878572:0x676f69,cliff10,[.09,2.52*j,.047]);
      if(j===0)geomBlocked(g,x,z+v,1.369,1.423,.317,1.371,'stone')
   }
   const trunk=(u,h,v)=>[x+u*k,h,z+v];
   const stem=[trunk(.16,.296,.7),trunk(.102,.919,.721),trunk(-.267,1.551,.684),trunk(-.066,1.962,.351),trunk(.02,2.719,.033)];
   for(let j=1;j<stem.length;j++)g.pole(stem[j-1],stem[j],.126-.021*j,0x63523e,timber,8);
   geomBlocked(g,x,z+.434,.509,.838,.33,2.166,'tree');
   function leaves(base,u,h,v,r,seed){
     const p=trunk(u,h,v);
     const joint=base.map((t,j)=>t*.388+p[j]*.612-(j===1?.143:0));
     g.pole(base,joint,.033,0x665346,oak,6);
     g.pole(joint,p,.021,0x655745,oak,5);
     for(let j=0;j<38;j++){
       const a=2.4*j+seed,L=r*(.34+.713*hash(j,seed)),w=.148*r;
       const t=(d,q,lift)=>[p[0]+L*d*cos(a)+w*q*sin(a),p[1]+r*lift+.118*sin(j*2.346),p[2]+L*d*sin(a)-w*q*cos(a)];
       const tip=t(1,0,.063),foot=t(0,0,-.124),centre=t(.5,0,.149);
       for(const d of [-1,1])g.face(foot,centre,tip,t(.55,d,.02),[0x456545,0x65814d,0x798d52,0x385948,0x587248][(seed+j+(d===1?2:1))%5],plain)
     }
   }
   const bias=(k+1)*.256;
   leaves(stem[1],.341,1.413,1.667,.693,32);
   leaves(stem[2],-.626,1.858,.55+bias,.814,7);
   leaves(stem[2],-.115,2.245,-.604,.868,14);
   leaves(stem[3],.422,2.346,1.029,.681,62);
   leaves(stem[4],-.081,2.794+bias*.284,.34,.871,25);
   const lamp=x-.686*k,t=z+2.19;
   g.panel(lamp,.402,t,.53,.162,.513,0x4e4945,cliff10);
   g.panel(lamp,.734,t,.287,.491,.286,0xffdfa9,litTrim10);
   g.panel(lamp,.989,t,.503,.059,.494,0x53473e,metal);
   for(let a of [-1,1])for(let b of [-1,1])g.panel(lamp+a*.168,.73,t+b*.168,.041,.478,.041,0x665747,timber);
   geomBlocked(g,lamp,t,.534,.51,.381,.671,'lamp');
   // A low screen between the bistro and couch areas. The back strip at
   // z=-10.32 and the eastern stair route remain unbroken.
   const u=k*7.568;
   for(let h of [.115,2.754])g.panel(u,h,.181,7.88,.166,.216,0x755539,timber);
   for(let j=0;j<24;j++){
     const q=u+(.5+j-12)*.323*k;
     g.panel(q,1.439,.181,.051,2.493,.202,0x906943,oak,0,[0,k*.621,0])
   }
   geomBlocked(g,u,.181,7.88,.235,0,2.841,'partition');
   const mat=0xb39775;
   for(let [X,Z,W,D] of [[5.414,4.411,5.421,4.226],[5.109,-3.452,4.818,4.493]]){
     g.panel(X*k,.008,Z,W,.016,D,mat,cloth);
     for(const i of [-1,1])g.panel(X*k,.019,Z+i*(D*.5-.111),W-.136,.003,.043,0xe3d3ad,cloth)
   }
   for(let z of [3.873,-3.347]){
     const X=k*(z>0?5.233:4.633);
     g.pole([X,4.712,z],[X,2.656,z],.019,bronze10,metal,6);
     g.disc(X,2.571,z,.483,.273,0xeadab2,cloth,24);
     g.disc(X,2.417,z,.411,.051,0xffe3ae,litTrim10,24);
     for(const h of [2.451,2.69])g.disc(X,h,z,.503,.038,0x7f6145,timber,24)
   }
   // Wall-hung print across from the lift; the rail is anchored to
   // the original masonry and leaves a continuous 3.2 m gallery.
   const z0=-10.311;
   g.panel(X-.237*k,2.263,z0,.147,2.126,3.586,0x6e5742,timber);
   g.panel(X-.324*k,2.263,z0,.029,1.981,3.411,0xede4d0,cloth);
   Art103.print(g.node,k===1?3:5,X-.349*k,2.263,z0,3.183,1.791,-k*PI*.5);
   g.panel(X-.28*k,3.426,z0,.263,.071,3.211,brass10,metal);
   lineLamp(g,X-.355*k,3.378,z0,.091,3.077)
 }

 function cedarEntrance10(){
   const s=block10.cedar;
   const m=lot('杉隐 · 山石茶庭',s.x,s.z),g=detail(m,'杉隐 · 石与茶',51);
   const w=11.673,h=5;
   deck(m,0,-.362,24.259,27.224,0,0xb5ac9e,alabaster10);
   for(let k of [-1,1]){
     stoneCourt104(m,g,s,k);
     windowRun(m,[k*w,8.571],[k*w,12.114],4.663,0,1.794,aperture11(s),bronze10);
     wall(m,k*9.915,-13.722,3.367,.319,h,0xbab5a8,alabaster10);
     for(let x of [5.97,10.534])post(m,x*k,11.812,h,.229,0x9d7f63,oak);
     seat(g,k*5.239,3.438,3.572,0x9c937f);
     bistro(g,k*5.211,5.251,.647);Haven.cup(g,k*5.437,.834,5.157,0x315451);
     tableForTwo10(g,k*4.633,-3.297,'cafe',2);
     pot(g,k*8.911,-5.126,.618);
     actionAt(s.x+k*5.233,m.y,s.z+4.379,1.611,'山石茶庭 · 入座',()=>seatPause(s.x+k*5.253,3.218,s.z+3.476,PI,-.116,'杉隐 · 山石茶庭'))
   }
   storefront(m,-w,w,12.139,h-.344,[[0,4.481]],aperture11(s),0x5c4736);
   lodgeRoof10(m,0,18.57,19.871,5.37,4.122,.759);
   for(let k of [-1,1]){
     gardenPier11(m,k*5.97,19.916,3.981,-.19);
     m.panel(k*5.97,3.867,18.198,.28,.398,5.733,0x937f62,timber);
     m.panel(0,4.016,18.53+k*1.387,18.627,.337,.276,0x9b8768,oak)
   }
   for(const k of [-1,1])m.panel(k*1.113,3.969,20.641,.054,.854,.052,0x676456,metal);
   nameplate10(m,0,3.45,20.641,'杉隐楼','C E D A R     /     L O D G E',2.983,true);
   registerCore10(m,s,1);
   publicRooms10.push({id:s.key,f:1,x:s.x,y:m.y,z:s.z,title:s.public[1]});
   sculpture(g,0,-1.557,0,1.102,0x93836d);
   actionAt(m.x,m.y,m.z+1.299,1.584,'杉隐楼 · 酒店导览',()=>hotelDirectory10('palm'));
   m.end();g.end()
 }
 function steam10(m,x,z,w){
   const g=new T.BufferGeometry(),p=[],phase=[];
   for(let j=0;j<34;j++){
     const a=hash(j*7,m.x*9),b=hash(j,m.z*5);
     p.push(x+(a-.5)*w,.793,z+(b-.5)*4.771);phase.push(hash(j,91))
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('phase10',new T.Float32BufferAttribute(phase,1));
   const mat=new T.ShaderMaterial({
     transparent:true,depthWrite:false,uniforms:{steamT:waveTime,dim10:nightMix},
     vertexShader:`uniform float steamT;attribute float phase10;varying float density10;
       void main(){
         float u=fract(phase10+steamT*(.124+.027*phase10));
         vec3 xyz=position+vec3(.41*sin(2.47*u+phase10*8.73),1.441*u,.348*cos(steamT*.38+phase10*2.69));
         vec4 view10=modelViewMatrix*vec4(xyz,1.);
         gl_Position=projectionMatrix*view10;
         gl_PointSize=clamp(641.*(.46+u)/max(1.,-view10.z),1.,144.);
         density10=(1.-smoothstep(18.,65.,-view10.z))*.127*sin(u*3.14159);
       }`,
     fragmentShader:`uniform float dim10;varying float density10;
       void main(){
        vec2 t=gl_PointCoord*2.-1.;
        float alpha=max(0.,1.-dot(t,t));
        gl_FragColor=vec4(mix(vec3(.88,.944,.961),vec3(.672,.712,.736),dim10),alpha*alpha*density10);
       }`
   });
   const veil=new T.Points(g,mat);m.node.add(veil)
 }
 function hotSprings10(m,s){
   const sky=detail(m,'岩木 · 温泉露台',61),w=26.484;
   publicRooms10.push({id:s.key,f:4,x:s.x,y:m.y,z:s.z,title:s.public[4]});
   deck(m,0,-1.002,53.294,25.691,.006,0x947762,oak,.461);
   for(let k of [-1,1]){
     rail(m,[k*w,-13.778],[k*w,11.712],1.204,.014,bronze10);
     rail(m,[k*w,-13.777],[k*8.417,-13.777],1.204,.014,bronze10);
     terracePlant10(m,k*(w-1.009),-1.136,9.213,true,.516);
     const X=k*14.914;
     waterBath(m,X,4.472,12.446,8.513,.667,0x726456);
     steam10(m,X,4.472,10.793);
     for(let j of [-1,1])for(let b of [-1,1]){
       let x=X+j*6.65,z=4.716+b*4.92;
       post(m,x,z,4.738,.198,0xa88a69,oak);
       drop(sky,x-.537*j,z-.53*b,4.563,1.286,.227)
     }
     // A half-depth roof shelters the resting edge, leaving open sky
     // over the outward half of each spring.
     lodgeRoof10(m,X,1.294,14.911,6.231,4.876,1.032);
     for(let j=-10;j<=10;j++)m.panel(X+j*.681,4.763,6.861,.114,.178,7.396,0xa28a6f,oak);
     for(let t of [-1,1]){
       m.panel(X+t*6.65,4.566,4.674,.278,.417,11.942,0x8b7558,oak);
       for(let k of [-1,1])m.panel(X+t*6.65,3.917,4.716+k*4.92,.432,.177,.43,0x5d6864,metal)
     }
     // A stiffened portal spans the pool. Clad timber knees join the
     // outside columns to the forward girder. The top remains permeable.
     m.panel(X,4.627,10.312,15.212,.571,.463,0xdfd9ca,alabaster10);
     m.panel(X,4.314,10.283,15.067,.103,.327,0x4f5b57,metal);
     m.panel(X,4.207,10.118,14.871,.169,.267,0xb39571,oak);
     m.panel(X,4.185,10.258,14.034,.047,.044,0xffdeab,litTrim10);
     for(const t of [-1,1]){
       const U=X+t*6.65;
       m.panel(U,2.211,9.636,.597,4.426,.576,0xdeceba,alabaster10);
       m.panel(U,2.179,9.949,.279,4.094,.116,0x998267,oak);
       m.panel(U,4.123,9.793,.664,.337,1.388,0x66716c,metal);
       m.panel(U-.707*t,3.824,9.705,.246,1.803,.333,0x93856d,oak,0,[0,0,t*.913]);
       m.panel(U,4.433,6.864,.526,.534,7.196,0xccc1ac,alabaster10);
       geomBlocked(m,U,9.661,.612,.735,0,4.409,'post');
       geomBlocked(m,U-.633*t,9.73,1.813,.46,3.196,1.313,'post')
     }
     geomBlocked(m,X,6.844,15.187,7.423,4.124,.834,'roof');
     for(let i of [-1,1])m.panel(X,4.608,4.652+i*4.947,15.172,.297,.343,tea,timber);
     actionAt(m.x+X,m.y,m.z-.636,2.117,'温泉 · 入浴',()=>enterWater(m.x+X,m.y+.687,m.z+4.472,12.446,8.513,true));
     daybeds(sky,X,-5.757,3);
     garden(sky,X,-9.741,13.247,1.389,.531);
     for(let j=0;j<5;j++){
       const x=X+(j-2)*2.524,Z=9.744;
       m.primitive(boulders.geo['stone'+j+'L'],x,.594,Z,1.392,.907+random(.173,.86),.847,0x88715b,cliff10,[random(-.3,.26),random(-PI,PI),.13])
     }
     geomBlocked(m,X,9.729,12.688,1.292,0,1.395,'outcrop')
   }
   rail(m,[-w,11.633],[w,11.633],1.224,0,bronze10);
   lobbyBar10(sky);
   lodgeRoof10(m,0,-3.599,12.937,14.693,4.449,1.303);
   for(let k of [-1,1])for(let z of [-9.527,1.891])post(m,4.768*k,z,4.492,.152,tea,timber);
   register('spa','岩木水疗',-255,-306,'双露天浴池，杉隐楼十层另有山景云泉。',m.y);
   sky.end()
 }
 function lobbyBar10(m){
   reception(m,0,-.683,5.984,'岩木水疗','SPA  /  ONSEN',tea,0xd1b78b);
   wall(m,0,-4.38,6.133,.446,3.516,0x796350,cliff10);
   nameplate10(m,0,2.538,-4.097,'岩木水疗','THERMAL SPA',3.237,true);
   for(let j=-3;j<=3;j++){
     m.disc(j*.591,1.287,-.944,.071,.309,0x77594c,plain,13);
     m.disc(j*.591,1.506,-.944,.028,.142,brass10,metal,9)
   }
 }



 function terraceCourt10(t,tall){
   if(tall){
     // The water court opens towards the pedestrian crossing. Two low walls
     // take the wayfinding off the facade, leaving the entrance uncluttered.
     for(let k of [-1,1]){
       const x=5.794*k,Z=60.683;
       wall(t,x,Z,1.549,.621,2.713,0x32484a,cliff10,-.22,'sign',.041);
       sign(t,x,1.878,Z+.318,'海镜','SEA GLASS',1.341,0,'#214243','#f4f3ea');
       sign(t,x,1.193,Z+.319,k===1?'晨光翼 →':'← 蓝水翼','GUEST WING',1.211,0,'#214243','#f4f3ea');
       lineLamp(t,x,2.491,Z,1.477,.583);
       terracePlant10(t,k*6.002,44.711,9.367,true,.361,-.22);
       // A pair of level channels carries the light and reflections to the
       // front doors. A gap at either end allows free movement between wings.
       waterGarden(t,k*5.938,33.016,1.646,12.951,.011);
       for(let j=0;j<5;j++){
         const z=27.972+j*2.471;
         t.bulb(5.953*k,.105,z,.228,.042,.213,0x446c5c,plain);
         t.bulb(5.867*k,.142,z-.041,.066,.045,.066,j%2?0xe6b7a3:0xf2efd6,plain)
       }
       // Recessed lights mark both the entrance walk and the foot of the
       // bridge. Keep the full nine-metre guest aisle clear.
       for(let j=0;j<10;j++){
         const z=27.242+3.598*j;
         t.panel(k*3.997,-.193,z,.064,.009,1.137,0xffe8c6,litTrim10)
       }
     }
     paver(t,0,19.231,14.214,5.867,-.128,0xe2e1da,alabaster10);
     paver(t,0,23.728,11.977,3.483,-.182,0xd4d0c6,alabaster10)
   }else{
     // A sheltered walk runs from the main entrance to the combined
     // tea house and spa in the western half of the lodge.
     paver(t,-33.091,20.551,19.237,3.761,-.201,0xa28c71,timber);
     paver(t,-40.143,16.303,5.632,8.816,-.192,0x99826d,oak);
     for(let j=0;j<6;j++){
       const x=-11.431-4.965*j;
       for(let k of [-1,1]){
         const z=23.36+k*1.578;
         gardenPier11(t,x,z,3.317,-.232);
         t.panel(x,.101,z,.366,.716,.354,0x71685e,cliff10);
         if(k===1){
           t.panel(x,1.497,z,.271,.583,.267,0xffe9c2,litTrim10);
           t.panel(x,1.833,z,.39,.101,.388,umber10,timber)
         }
       }
     }
     lodgeRoof10(t,-23.433,23.361,27.616,4.271,3.418,.443);
     for(let k of [-1,1]){
       for(let j=0;j<5;j++){
         const X=k*(14.376+j*3.633),z=34.836+.193*sin(1.59*j);
         t.primitive(boulders.geo['stone'+(j%6)+'L'],X,-.078,z,.719,.432+.487*hash(j,k*13),.663,
           0x838077,cliff10,[.121,j*.694,-.077]);
         geomBlocked(t,X,z,1.389,1.174,-.24,.824,'outcrop')
       }
     }
   }
 }
 function farHotel10(m,id,ox,oy,oz){
   const sea=id==='tide';
   const box=(x,y,z,w,h,d,c)=>m.panel(x,y+h*.5,z,w,h,d,c,distant);
   const band=sea?0xd8deda:0xd7d3c8;
   for(let s of tiers)if(s.hotel===id){
     const tx=s.x-ox,tz=s.z-oz,height=level10(s,s.floors)-oy;
     const col=sea?0x4c6e77:0x998a75;
     const shell=group(s.title+' · 水平轮廓',m.parent,tx,0,tz);
     const fine=model(shell,false);
     const base=bay10(s,1),wide=s.key==='tide'||s.key==='palm'?50:s.key==='cedar'?23.423:33.46;
     box(tx,0,tz+.717,wide,base-.126,26.931,col);
     box(tx,base-.357,tz+.263,wide+1.46,.387,29.287,band);
     box(tx+5.427,0,tz-19.769,5.652,height+4.346,12.262,sea?0x657779:0xc2b7a1);
     for(let f=2;f<=s.floors;f++){
       const p=plan10(s,f),h=bay10(s,f),Y=level10(s,f)-oy;
       ribbon10(fine,p,Y,3,true);
       if(f===s.floors)continue;
       box(tx,Y,tz-3.069,2*s.w,h-.31,20.611,col);
       const count=sea?7:s.key==='palm'?14:6;
       for(let j=0;j<count;j++){
         const x=s.w*((j+.5)/count*2-1),warm=hash(j*19+f,Math.trunc(s.x));
         const pCol=warm>.686?0x8b9b94:warm>.543?0x728587:col;
         box(tx+x,Y+.837,tz+7.271,2*s.w/count-.172,h-1.382,.123,pCol)
       }
       box(tx,Y+.967,tz+10.454,s.w*2,.137,.131,sea?0x7a8993:0x776248);
       for(let k of [-1,1]){
         box(tx+s.w*k,Y,tz+7.121,.253,h,.653,sea?0xa89478:0x754c36);
         box(tx+(s.w-.528)*k,Y,tz+8.391,.527,h,.424,sea?0xa9957c:0x6c533c);
         if((f+(k===1?1:0))%2===0)box(tx+k*(s.w-.632)*.61,Y+.056,tz+p.front-.914,s.w*.557,.617,1.021,0x466251)
       }
     }
     if(!sea){
       for(let f=2;f<=s.floors;f++){
         const p=plan10(s,f),Y=level10(s,f)-oy;
         box(tx+p.off,Y-.661,tz+p.front-.427,p.w*2-.771,.518,.783,0xe0d9c9);
         box(tx+p.off,Y-.742,tz+p.front-.441,p.w*2-1.123,.12,.713,0x7c6957);
         if(f<s.floors)for(const k of [-1,1]){
           box(tx+k*(s.w-.449),Y,tz+9.91,1.091,4.537,.737,0xd4cdbc);
           box(tx+p.off+k*p.w,Y-.539,tz-.88,.338,.521,p.front+10.92,0xdad3c6)
         }
       }
     }
     fine.end();
     for(let k of [-1,1]){
       box(tx+k*s.w,base,tz-4.716,.579,height-base,1.771,sea?0x89755f:0x564638);
       if(s.key==='tide'){
         box(tx+k*10.217,height,tz-6.391,2.636,6.678,.419,0xccccc1);
         box(tx+k*11.164,height+5.21,tz-.669,3.833,.379,8.432,0xbcbeb6)
       }
     }
     if(s.key==='tide'){
       box(tx,height+4.612,tz-4.417,18.561,.382,16.447,band);
       box(tx,height+.061,tz+8.019,17.553,.814,5.482,0x487b7e);
       box(tx,6.147,tz+23.645,32.647,.897,16.481,band)
     }else if(s.key==='palm'){
       for(let k of [-1,1]){
         box(tx+k*14.912,height+.027,tz+4.526,12.536,.56,8.547,0x536d69);
         for(let i=-4;i<=4;i++)box(tx+k*14.91+i*1.612,height+4.719,tz+4.513,.433,.237,11.734,0x806b55)
       }
       box(tx,height+4.214,tz-3.647,13.741,1.232,14.619,0x5a5549);
       box(tx,4.221,tz+20.312,26.314,.783,8.362,0xd4c8ad);
       for(let k of [-1,1]){
         box(tx+k*14.914,height+4.605,tz+1.294,15.263,.798,6.322,0xc8c4b4);
         box(tx+k*14.914,height+4.423,tz+10.398,14.812,.529,.487,0xe0d9c9);
         for(const t of [-1,1])box(tx+k*14.914+t*6.65,height,tz+9.636,.462,4.537,.462,0xb39c83);
         box(tx+k*10.219,0,tz+22.093,.6,4.448,.6,0xa68d74)
       }
     }else{
       box(tx,height+4.353,tz-3.64,17.848,.616,14.578,sea?0xddd6c6:0x736458);
       if(!sea)box(tx,height+.027,tz+5.822,11.921,.612,6.377,0x456961)
     }
   }
   if(sea){
     for(let k of [-1,1]){
       box(k*27.377,-.193,39.237,31.37,.438,23.586,0x5a958d);
       box(k*23.904,7.15,-10.412,27.734,.51,4.652,band);
       box(k*23.904,11.615,-10.412,27.734,.472,4.652,band)
     }
     box(0,-.257,45.144,9.761,.061,47.748,0xcabfa8)
   }
 }



 // Ventilated double skin. The outer sheet is single-sided: the inner
 // laminated pane is still seen through the windows and from a loggia.
 // Reflected sky and distant water come from the island's own environment.
 const reflection10=new T.ShaderMaterial({
   uniforms:{daySky10:{value:islandTextures.skyDay},duskSky10:{value:islandTextures.skyGlow},
      gloom10:nightMix,deep10:midnight9,solar10:solar9,room10:lightTable10,shade10:personal10},
   transparent:true,depthWrite:true,side:T.FrontSide,vertexColors:true,
   vertexShader:`
     varying vec3 wp10,wn10,mask10;
     void main(){
       wp10=(modelMatrix*vec4(position,1.)).xyz;
       wn10=normalize(mat3(modelMatrix)*normal);
       mask10=color;
       gl_Position=projectionMatrix*viewMatrix*vec4(wp10,1.);
     }`,
   fragmentShader:`
     varying vec3 wp10,wn10,mask10;
     uniform sampler2D daySky10,duskSky10;
     uniform vec3 solar10;
     uniform float gloom10,deep10;
     uniform vec4 room10;
     uniform vec2 shade10;
     void main(){
       vec3 normal10=normalize(wn10);
       vec3 eye10=normalize(cameraPosition-wp10);
       float d10=distance(cameraPosition,wp10);
       vec3 ray10=reflect(-eye10,normal10);
       float edge10=pow(1.-max(0.,dot(eye10,normal10)),2.9);
       vec2 uv10=vec2(.5+atan(ray10.x,-ray10.z)*.159155,.5-asin(clamp(ray10.y,-.999,.999))*.31831);
       vec3 cloud10=texture2D(daySky10,uv10).rgb;
       vec3 sunset10=texture2D(duskSky10,uv10).rgb;
       vec3 sky10=mix(cloud10,sunset10,gloom10*.84);
       float image10=dot(sky10,vec3(.27,.56,.17));
       float shore10=smoothstep(-.223,.389,ray10.y);
       float strip10=.92+.053*sin(wp10.x*5.+wp10.z*5.41+mask10.x*4.);
       bool hotelPalm10=wp10.x<0.;
       float period10=hotelPalm10?5.:4.79166667;
       float top10=hotelPalm10?6.9:9.15;
       float v10=fract((wp10.y-top10+.05)/period10);
       float bayShade10=1.-.47*smoothstep(.488,.939,v10)-.31*exp(-v10*13.);
       float seed10=mask10.x;
       float dim10=mask10.y;
       vec3 tone10=mix(vec3(.039,.108,.119),vec3(.176,.318,.354),shore10);
       if(hotelPalm10)tone10=mix(vec3(.051,.071,.061),vec3(.196,.226,.188),shore10);
       float range10=smoothstep(3.1,19.,d10);
       float reflectionStrength10=.24+.27*range10+.278*edge10+.041*seed10;
       vec3 surface10=mix(tone10,sky10*.49,reflectionStrength10)*(.674+.427*seed10);
       float flash10=pow(max(0.,dot(ray10,normalize(solar10))),92.);
       surface10+=vec3(.91,.784,.632)*flash10*.573;
       float vertical10=wp10.x*normal10.z-wp10.z*normal10.x;
       float texture10=.941+.058*sin(28.32*vertical10)+.016*sin(66.91*vertical10);
       float cloth10=smoothstep(.553,.692,seed10)*texture10;
       vec3 curtain10=mix(vec3(.242,.268,.248),vec3(.349,.304,.259),dim10);
       surface10=mix(surface10,curtain10,cloth10*.34);
       surface10*=strip10*bayShade10*(.91+.12*normal10.z)*(1.-mask10.z*.678);
       float rise10=1.-.57*gloom10-.345*deep10;
       vec3 evening10=mix(vec3(.252,.433,.508),vec3(.952,.621,.351),dim10);
       float topWash10=.227+.273*exp(-23.*abs(v10-.754))+.32*sin(v10*3.);
       float curtains10=.51+.49*pow(abs(sin(vertical10*7.43)),.69);
       vec3 delta10=wp10-room10.xyz;
       float active10=abs(delta10.x)<room10.w+8.&&abs(delta10.z)<17.&&abs(delta10.y-2.42)<2.36?shade10.x:1.;
       float bright10=smoothstep(.157,.484,seed10)*(.393+.616*seed10);
       float artificial10=gloom10*(.33+.48*deep10);
       surface10=surface10*rise10+evening10*(bright10*topWash10*mix(1.,curtains10,cloth10)*artificial10*active10+.013);
       float dayMask10=(.284+.487*range10+.102*smoothstep(37.,98.,d10));
       float nightMask10=.138+.183*range10;
       float alpha10=clamp(mix(dayMask10,nightMask10,.37*gloom10+.63*deep10)+.133*edge10,.126,.949);
       gl_FragColor=vec4(surface10,alpha10);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 reflection10.name='海镜 · 低铁弧形幕墙';reflection10.userData.islandLight=true;
 const pierMat10=R8.phong('镍银 · 幕墙竖挺',0xffffff,71,0x858b87,{vertexColors:true});
 pierMat10.userData.islandLight=true;
 function glazeBay10(m,a,b,low,high,key,band=false,overhang=0){
   const hue=hash(Math.round(a[0]*137+key),Math.round(b[1]*281+m.y*9));
   const split=hash(Math.round(b[0]*551+m.x),Math.round(a[1]*77+key));
   const mask=new T.Color(.06+.84*hue,.061+.924*split,band?.767:overhang);
   m.face([a[0],low,a[1]],[a[0],high,a[1]],[b[0],high,b[1]],[b[0],low,b[1]],mask,reflection10);
 }
 function slat10(m,a,b,lo,hi,width,colour,material){
   const dx=b[0]-a[0],dz=b[1]-a[1],half=width*.5,L=hypot(dx,dz);
   const u=dz/L*half,v=-dx/L*half;
   const p=(q,y,k)=>[q[0]+u*k,y,q[1]+v*k];
   m.face(p(a,lo,1),p(a,hi,1),p(b,hi,1),p(b,lo,1),colour,material);
   m.face(p(a,hi,1),p(a,hi,-1),p(b,hi,-1),p(b,hi,1),colour,material);
   m.face(p(a,lo,-1),p(a,lo,1),p(b,lo,1),p(b,lo,-1),colour,material)
 }
 function skin10(m,s,f,p){
   const sea=p.sea,h=bay10(s,f),top=f===s.floors;
   const main=p.main,spine=s.key==='tide';
   const terrace=main?[2,8,16,18].includes(f):[2,4,7,10].includes(f);
   const capital=main&&f>=16;
   const pearl=sea?(capital?0xddded8:0xdce2df):0x756956;
   // Independent balcony section. Broad structural floors occur at the
   // double-height breaks, thin inter-storey reveals at the quieter bays.
   const thick=terrace?.841:.487;
   const arc=outline10(p,.018,6);
   for(let i=1;i<arc.length;i++){
     const a=arc[i-1],b=arc[i];
     if((a[1]+b[1])*.5< -13.452)continue;
     slat10(m,a,b,-thick,-.206,.138,pearl,sea?satin10:cliff10);
     if(terrace){
       slat10(m,a,b,-thick-.017,-thick+.063,.164,sea?0xbda78a:0x937251,pierMat10);
       slat10(m,a,b,-.277,-.219,.159,0xffeacc,litTrim10)
     }
   }
   if(top)return;
   // Brighter edge-caps and dark floor spandrels give a readable scale
   // to glazing even as its own panel becomes only a few pixels wide.
   const wing=s.key==='dawn'||s.key==='folio';
   const amount=sea?(terrace?1.262:.462):.696;
   const maxZ=sea?(terrace?2.831:1.217):1.229;
   const left=p.off-p.w+amount,right=p.off+p.w-amount;
   const front=max(10.873,p.front-maxZ);
   const radius=sea?min(3.88,p.r-.163):.631;
   const bead=sea?0x9ba9a7:0x716047;
   const outline=[];
   const push=(x,z)=>outline.push([x,z]);
   const zBack=-13.416;
   const pass=f===2||f===3;
   const yClear=h-.319;
   const counter=(x0,z0,x1,z1,n)=>{
     for(let j=0;j<n;j++)push(L(x0,x1,j/n),L(z0,z1,j/n))
   };
   // Ordered outer loop. The double skin terminates at bridge landings.
   counter(right,pass?-8.115:zBack,right,front-radius,sea?9:8);
   for(let j=0;j<=6;j++){
     const a=j*PI/12;
     push(right-radius+cos(a)*radius,front-radius+sin(a)*radius)
   }
   const a0=right-radius,b0=left+radius,N=max(8,Math.ceil((a0-b0)/2.368));
   for(let i=1;i<N;i++){
     const u=i/N,x=L(a0,b0,u);
     const curve=sea?.311*sin(PI*u)*sin(PI*u*1.627+p.off*.56):0;
     push(x,front+curve)
   }
   for(let j=0;j<=6;j++){
     const a=PI*.5+j*PI/12;
     push(left+radius+cos(a)*radius,front-radius+sin(a)*radius)
   }
   counter(left,front-radius-.047,left,pass?-8.115:zBack,sea?9:8);push(left,pass?-8.115:zBack);
   for(let i=1;i<outline.length;i++){
     const a=outline[i-1],b=outline[i],dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
     if(length<.09)continue;
     const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
     const cut=terrace?10.43:main?8.996:7.997;
     const open=abs(x)<cut&&z>7.747;
     const height=open?1.137:yClear;
     if(open){
       // A recessed seat front remains open to the sea.
       const A=[a[0],z],B=[b[0],z];
       glazeBay10(m,A,B,.077,height,f+i,true);
       slat10(m,A,B,height-.048,height,.074,bead,pierMat10)
     }else{
       const shoulder=abs(x)>s.w+.8&&z<6.317;
       if(shoulder&&(i+f)%4===0){
         segment(m,a,b,.39,.042,height-.062,0xdddcd2,alabaster10,'facade')
       }else glazeBay10(m,a,b,.176,height,f*19+i,false,.147);
       slat10(m,a,b,.006,.344,.151,sea?0x455a5b:0x4f483e,sea?satin10:oak);
       if(i%4===0&&z>-7){
         const u=dz/length,v=-dx/length;
         m.panel(x+u*.019,h*.536,z+v*.019,.091,h-.652,.211,sea?0xb0a38d:0x74563e,pierMat10,
           0,[0,Math.atan2(u,v),0])
       }
       if(i%3===0&&z>0){
         const u=dz/length,v=-dx/length;
         Skyline9.lamp(m.x+x+u*.119,m.y+h*.72,m.z+z+v*.119,.396,.371,.781)
       }
     }
     const turn=Math.atan2(dz/length,-dx/length);
     const long=sea?i%4===0:.732;
     const size=open?.077:long?.178:.096;
     m.panel(a[0],height*.5,a[1],size,height,open?.089:long?.378:.191,open?bead:long?pearl:bead,
       sea?pierMat10:timber,0,[0,turn,0]);
     if(!open&&i%4===0)m.panel(a[0]+dz/length*.116,height*.524,a[1]-dx/length*.116,
       .043,height-.343,.078,0xefddbb,litTrim10,0,[0,turn,0])
   }
   // The section of every tower reads differently from each coast.
   const mark=sea?0x4e6264:0x4f4538;
   if(spine&&f===17){
     // Vertical glazed oriel with twin warm-metal jambs and a quiet central
     // reveal. The centre of the guest terrace remains an open lookout.
     const x=2.487+.193*sin(.299*f),z=10.823,w=2.549;
     for(let k=0;k<3;k++){
       let X=x+w*.5-w*k/3,U=X-w/3;
       glazeBay10(m,[X,z],[U,z],-.362,h-.253,149+k,true);
       m.panel(X,(h-.472)*.5,z+.023,.094,h-.079,.213,k?brass10:pearl10,satin10)
     }
     for(let k of [-1,1]){
       m.panel(x+k*1.34,(h-.449)*.5,z+.016,.19,h-.071,.496,0xc1b8a6,pierMat10);
       m.panel(x+k*1.34,(h-.45)*.5,z+.28,.041,h-.142,.038,0xffe2b7,litTrim10);
       for(let j=0;j<3;j++)m.panel(x+k*(1.563+.128*j),(h-.511)*.5,z-.101,.049,h-.103,.189,0x8b7867,pierMat10)
     }
     m.panel(x,1.141,z+.055,w*1.03,.076,.067,mark,satin10)
   }
   if(terrace||capital){
     const n=sea?4:3;
     for(let k of [-1,1]){
       const A=k*(s.w-2.274);
       for(let j=0;j<n;j++){
         const X=A+k*j*.831,Z=max(front+.102,p.front-1.294);
         m.panel(X,.317,Z,.964,.687,.838,sea?0x65756d:0x575245,cliff10,.037);
         canopyLeaves10(m,X,.571,Z,.798+.253*sin(1.622*j+f),j+k)
       }
     }
   }
 }
 function canopyLeaves10(m,x,y,z,r,k){
   const hue=[0x47624f,0x2a5148,0x638462,0x62885d,0x526b51,0x3f6e57][abs(k)%6];
   for(let j=0;j<4;j++){
     const scale=r*(.63+.12*cos(j*2.46)),a=j*1.97+k;
     const X=x+.34*r*sin(a),Z=z+.28*r*cos(a);
     const t=y+scale*.67;
     const n=6;
     const at=(i,q)=>[X+cos(i*TAU/n)*scale*q,t-.51*scale*q+.057*sin(i*2.361),Z+sin(i*TAU/n)*scale*q];
     for(let i=0;i<n;i++){
       m.face([X,t+.491*scale,Z],at(i,1),at(i+1,1),[X,t+.491*scale,Z],i%2?hue:0x3e7050,plain);
       m.face(at(i,1),at(i,.741),at(i+1,.741),at(i+1,1),0x354a3c,plain)
     }
     fernSites.push([m.x+X,m.y+t-.211,m.z+Z,scale*1.533,a,k%2===0?3:1])
   }
 }
 function crest10(m,s){
   const high=s.key==='tide',sea=s.hotel==='tide';
   if(!sea)return;
   const span=high?15.766:13.71,depth=high?11.925:9.682;
   // Elliptical open roof and tapered pylons. The eye of the canopy shows
   // sky above the lounge rather than an opaque cap over the pool.
   const ring=(t,inner=false)=>{
     const r=inner?.67:1,x=span*cos(t)*r;
     const z=-4.167+depth*sin(t)*r;
     const y=(high?7.589:5.491)+1.383*cos(t+.74)+.433*sin(2*t);
     return [x,y,z]
   };
   const offset=(p,h)=>[p[0],p[1]+h,p[2]];
   const n=54;
   for(let i=0;i<n;i++){
     const a=i*TAU/n,b=(i+1)*TAU/n,A=ring(a),B=ring(b),C=ring(b,true),D=ring(a,true);
     m.face(A,B,C,D,0xe1e3dd,satin10);
     m.face(offset(A,-.914),offset(B,-.914),offset(C,-.63),offset(D,-.63),0x977962,oak);
     m.face(A,B,offset(B,-.914),offset(A,-.914),0xdee2db,satin10);
     m.face(D,C,offset(C,-.63),offset(D,-.63),0xb0b8b4,satin10);
     m.pole(offset(A,-.898),offset(B,-.898),.038,warm10,litTrim10,5);
     m.pole(offset(A,-.171),offset(B,-.171),.061,brass10,pierMat10,6);
     if(i%3===0&&abs(A[0])>9.475&&A[2]<4.291){
       const base=[A[0]*.888,.086,A[2]*.806];
       m.pole(base,offset(A,-.62),.196,0xb2bab4,satin10,7);
       geomBlocked(m,base[0],base[2],.476,.476,0,A[1]-.55,'post');
       Skyline9.lamp(m.x+A[0],m.y+A[1]-.37,m.z+A[2],.694,.389,.819)
     }
   }
   geomBlocked(m,0,-4.371,span*2,depth*2,high?5.322:3.45,high?4.182:3.991,'roof')
 }



 function hanging10(m,x,z,w,h,y,angle=0){
   const c=cos(angle),s=sin(angle);
   for(let j=0;j<7;j++){
     let dx=(j-3)*w/8.2;
     const A=y+.42*h*sin(j*.881);
     m.panel(x+dx*c,A,z-dx*s,w/9,.086*h,.062,j%3?0x8ca19e:0xb99f7d,satin10,.013,[0,angle,0]);
     m.pole([x+dx*c,y+h*.65,z-dx*s],[x+dx*c,A,z-dx*s],.006,brass10,metal,5)
   }
 }
 function landingFinishes10(m,s,f,h){
   if(f===s.floors)return;
   // A landing garden stays behind the turning line. The raised number is
   // readable in both directions of travel before the guest reaches a door.
   const g=detail(m,s.title+' · 楼层指引 '+f,32),H=h*.5;
   proximity[proximity.length-1].level=m.y;
   const leaf=s.hotel==='palm',stoneMat=leaf?cliff10:alabaster10;
   for(let k of [-1,1]){
     const x=5.441+k*2.141;
     g.panel(x,H+.267,-25.292,.625,.536,.676,leaf?0x746b5a:0x9a9c92,stoneMat,.058);
     geomBlocked(g,x,-25.292,.661,.708,H,.599,'pot');
     canopyLeaves10(g,x,H+.449,-25.271,.631,k);
     m.panel(x,H+1.781,-25.569,.044,1.879,.067,0xffe8bf,litTrim10)
   }
   sign(g,5.443,H+1.49,-25.521,f+'F  ·  '+(f+1)+'F',s.title,1.777,0,leaf?'#4c4438':'#334749');
   g.panel(5.446,H+1.492,-25.57,1.859,.521,.077,brass10,satin10,.021);
   if(f>1){
     const x=s.w>13?-10.337:-3.38;
     g.panel(x,.341,-12.813,1.366,.683,.773,0x746659,stoneMat,.048);
     geomBlocked(g,x,-12.816,1.371,.779,0,.726,'pot');
     canopyLeaves10(g,x,.667,-12.848,.821,f%4);
     g.panel(-.027,.033,-9.361,2.093,.013,.065,0x9d8e78,metal);
     g.panel(.016,.026,-8.946,1.641,.013,.054,0x9d8e78,metal);
     for(let k of [-1,1]){
       const x=k*3.954;
       g.panel(x,1.655,-7.436,1.495,2.08,.066,0x645a4a,metal,.032);
       g.panel(x,1.656,-7.487,1.397,1.967,.077,leaf?0xb29c86:0xd8d3c5,stoneMat);
       hanging10(g,x,-7.531,1.181,1.164,1.741,PI);
       lineLamp(g,x,2.751,-7.501,1.537,.177);
       g.panel(x,.102,-7.427,4.481,.196,.093,0x584c3e,timber)
     }
   }
   g.end()
 }



 // Secondary elevations face the northern channel. The stair is a real
 // glazed lantern, with vertical rails continued back to the gallery.
 function northWall10(m,s,f,x0,x1,h,c,mat){
   if(x1-x0<.176)return;
   const x=(x0+x1)/2,w=x1-x0,sea=s.hotel==='tide';
   if(w<2.881||f===1){
     wall(m,x,-13.727,w,.286,h,c,mat);return
   }
   wall(m,x,-13.728,w,.294,.937,sea?0x607372:0xb8b2a7,mat);
   windowRun(m,[x0,-13.732],[x1,-13.732],h-1.457,.921,2.717,aperture11(s),sea?0x4e6562:0x493e33);
   wall(m,x,-13.728,w,.269,.534,sea?0xd4d8d3:0xd9d3c4,mat,h-.534);
   if(!sea)return;
   const n=Math.ceil(w/1.736);
   for(let i=0;i<n;i++){
     const A=x0+i*w/n,B=x0+(i+1)*w/n;
     m.panel(A,h*.5,-13.946,.111,h,.399,sea?0xc4beb2:0x795f46,pierMat10);
     m.panel(A+.147,h*.5,-13.96,.047,h-.123,.377,sea?0x74746b:0x7f674b,metal)
   }
   m.panel(x,.467,-13.91,w,.217,.197,sea?0x697974:0x604e3e,satin10);
   m.panel(x,.783,-13.972,w,.039,.121,0xfce1be,litTrim10);
   m.panel(x,h-.597,-13.889,w,.241,.521,c,satin10)
 }
 function skylineDetail10(m,s,f,p){
   if(f>=s.floors)return;
   const h=bay10(s,f),sea=p.sea;
   // Closing the glazed oriel hides the lift shaft from the approach. The
   // edge is completely outside the guarded loggia where the player stands.
   if(sea&&s.public[f]&&f!==17){
     const span=s.key==='tide'?2.314:1.543;
     const sign=s.key==='dawn'?1:s.key==='folio'?-1:0;
     const u=sign*.832;
     for(let j=0;j<4;j++){
       const a=u+span-j*span*.5,b=u+span-(j+1)*span*.5;
       glazeBay10(m,[a,10.724],[b,10.724],.048,h-.312,f*31+j,true)
     }
     for(let k of [-1,1]){
       const x=u+k*span;
       m.panel(x,h*.476,10.884,.136,h-.139,.339,0xb9b9ab,satin10);
       m.panel(x,h*.476,11.076,.046,h-.122,.046,0xffe5b1,litTrim10)
     }
     m.panel(u,.322,10.846,2*span,.603,.319,0x526668,satin10);
     m.panel(u,h-.788,10.837,2*span,.582,.334,0x718181,pierMat10)
   }
   const y=h*.533;
   for(let k of [-1,1]){
     const x=5.444+k*2.834;
     m.panel(x,y-.019,-25.941,.277,h+.067,.273,sea?0x9e9e92:0x644f3c,metal);
     for(let i=1;i<5;i++){
       const u=x-k*(.186*i);
       m.panel(u,h*.5,-26.021,.068,h, .336,i%2?brass10:0x919590,pierMat10,0,[0,k*.194,0])
     }
     m.panel(x,h*.5,-26.107,.059,h-.079,.074,warm10,litTrim10)
   }
   for(let n=0;n<3;n++)glazeBay10(m,[2.71+n*1.841,-25.872],[2.71+(n+1)*1.841,-25.872],.099,h-.323,f*20+n,false,.461)
 }
 // Compress static architectural bays per material in groups of four
 // floors. Local high-frequency details, room cards and animation retain
 // independent visibility and transforms. No collision data is rebuilt.
 function collectTower10(s,models){
   const hub=group(s.title+' · 围护结构',world9,s.x,0,s.z);
   for(let i=0;i<models.length;i+=4){
     const cells=new Map();
     for(let m of models.slice(i,i+4))for(let mesh of [...m.node.children]){
       const g=mesh.geometry;
       if(!mesh.isMesh||!g?.attributes.position||!g.attributes.color||!g.attributes.normal||g.attributes.uv||!g.index)continue;
       const parts=cells.get(mesh.material)||[];
       parts.push({mesh,g,y:m.y});cells.set(mesh.material,parts)
     }
     for(let [mat,list] of cells){
       if(list.length<2)continue;
       const n=list.reduce((n,p)=>n+p.g.attributes.position.count,0),tri=list.reduce((n,p)=>n+p.g.index.count,0);
       const records=new T.BufferGeometry(),idx=new (n>65535?Uint32Array:Uint16Array)(tri);
       const v=new Float32Array(3*n),norm=new Int8Array(3*n),rgb=new Uint16Array(3*n);
       let offset=0,k=0;
       for(let {mesh,g,y} of list){
         const a=g.attributes,src=a.position.array;
         v.set(src,offset*3);
         for(let i=0;i<src.length;i+=3)v[offset*3+i+1]+=y;
         if(a.normal.array instanceof Int8Array&&a.color.array instanceof Uint16Array){
           norm.set(a.normal.array,offset*3);rgb.set(a.color.array,offset*3)
         }else for(let j=0;j<a.position.count;j++){
           const q=3*(offset+j);
           norm[q]=Math.round(a.normal.getX(j)*127);norm[q+1]=Math.round(a.normal.getY(j)*127);norm[q+2]=Math.round(a.normal.getZ(j)*127);
           rgb[q]=Math.round(a.color.getX(j)*65535);rgb[q+1]=Math.round(a.color.getY(j)*65535);rgb[q+2]=Math.round(a.color.getZ(j)*65535)
         }
         for(let t=0;t<g.index.count;t++)idx[k++]=g.index.getX(t)+offset;
         offset+=a.position.count;mesh.removeFromParent();g.dispose()
       }
       records.setAttribute('position',new T.BufferAttribute(v,3));
       records.setAttribute('normal',new T.BufferAttribute(norm,3,true));
       records.setAttribute('color',new T.BufferAttribute(rgb,3,true));
       records.setIndex(new T.BufferAttribute(idx,1));
       R8.draw(hub,records,mat,s.title+' · 结构 '+(i+2),true)
     }
   }
 }



 // Distinct furniture plans share door positions and the same service API.
 // Private lighting never needs to materialise another guest's furniture.
 function planSuite10(r){
   if(r.block==='dawn')return 'twin';
   if(r.block==='folio')return 'soaking';
   if(r.block==='cedar')return 'reading';
   if(r.block==='palm')return 'tatami';
   return r.floor>=9?'executive':'ocean'
 }
 const fittings10=R8.phong('雾银 · 浴室龙头',0xffffff,107,0xe4eceb,{vertexColors:true});
 fittings10.userData.islandLight=true;
 fittings10.customProgramCacheKey=()=>'hotel-chrome-10';
 fittings10.onBeforeCompile=sh=>{
   sh.uniforms.tint10=nightMix;
   sh.fragmentShader='uniform float tint10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 E10=normalize(vViewPosition);
     vec3 reflected10=inverseTransformDirection(reflect(-E10,normal),viewMatrix);
     float stripChrome10=.79*exp(-43.*abs(reflected10.y-.31))+.48*exp(-27.*abs(reflected10.y+.28));
     float contrast10=.46+.297*cos(reflected10.x*15.821+reflected10.z*3.714);
     vec3 roomChrome10=mix(vec3(.035,.052,.043),vec3(.821,.858,.889),smoothstep(-.28,.38,reflected10.y));
     vec3 finishChrome10=roomChrome10*(.52+contrast10)+vec3(1.,.906,.731)*stripChrome10;
     outgoingLight=mix(outgoingLight*.873,finishChrome10*(1.-.442*tint10),.788);
     #include <opaque_fragment>`)
 };
 function basin10(m,x,y,z,rx=.424,depth=.275){
   // A hollow countertop vessel, with the tap and drain above the counter.
   const shape=[[0,.027],[.58,.019],[.82,.051],[.96,.129],[1,.154],[.96,.171],[.89,.166],[.76,.102],[.32,.057],[0,.049]];
   const g=new T.LatheGeometry(shape.map(([w,h])=>new T.Vector2(w,h)),32);
   m.primitive(g,x,y,z,rx,1,depth,0xf4f1e6,plain);
   g.dispose();
   m.disc(x,y+.055,z,.037,.008,sweep10,fittings10,15);
   m.disc(x,y+.057,z,.016,.009,0x293535,plain,13);
   const u=z-.372;
   m.disc(x,y+.029,u,.072,.057,0xb6b6a7,fittings10,16);
   m.pipe([[x,y+.056,u],[x,y+.331,u],[x,y+.418,u+.038],[x,y+.434,u+.19],[x,y+.419,u+.336],[x,y+.331,u+.361]],.026,0xb9c3c3,fittings10,11,19);
   for(let j of [-1,1]){
     const X=x+.189*j;
     m.disc(X,y+.07,u,.042,.133,0xbcc7c3,fittings10,15);
     m.panel(X+.037*j,y+.142,u,.128,.027,.046,0xd4d2c4,fittings10,.009)
   }
 }
 function twinFrames10(shell,r,cx,z){
   for(let k of [-1,1]){
     const x=cx+k*1.176;
     shell.panel(x,.259,z,1.591,.499,2.58,0x5f5f54,oak,.067);
     shell.panel(x,.565,z,1.546,.291,2.447,0xf4efdf,cloth,.071);
     geomBlocked(shell,x,z,1.604,2.59,0,.816,'bed')
   }
   shell.panel(cx,.359,z-.732,.552,.717,.821,0x675449,oak,.052);
   shell.panel(cx,.761,z-.738,.589,.092,.876,ivory10,alabaster10,.029);
   shell.disc(cx,.951,z-.698,.049,.301,brass10,metal,14);
   shell.bulb(cx,1.166,z-.699,.117,.139,.117,0xffedcd,litTrim10);
   geomBlocked(shell,cx,z-.732,.582,.837,0,1.216,'lamp')
 }
 function platformBed10(shell,r,cx,z,accent){
   const low=!r.ocean;
   if(r.plan==='twin'){twinFrames10(shell,r,cx,z);return}
   if(low){
     shell.panel(cx,.139,z,3.529,.246,2.618,0x705639,oak,.047);
     shell.panel(cx,.374,z,2.992,.279,2.266,0xefe9df,cloth,.054);
     shell.panel(cx,.176,z+1.292,3.487,.084,.171,0x8b7256,timber);
     for(let k of [-1,1]){
       shell.panel(cx+k*1.788,.157,z,.081,.306,2.641,0x453c36,oak);
       shell.panel(cx+k*1.804,.264,z,.085,.024,2.598,0xc2aa7b,metal)
     }
   }else{
     shell.panel(cx,.321,z,3.173,.594,2.616,0x674e36,timber,.056);
     shell.panel(cx,.601,z,2.931,.334,2.384,ivory10,cloth,.082)
   }
   geomBlocked(shell,cx,z,low?3.636:3.187,2.651,0,low?.615:.843,'bed')
 }
 function roomLinen10(r,cx,cz,accent){
   const twin=r.plan==='twin',low=!r.ocean;
   const palettes=['#376477','#87675d','#657767','#777074','#275969','#684c65'];
   const swatch=palettes[(r.n-1)%6];
   shifted(r.x,r.y,r.z,0,()=>{
     furnishings.rug(cx,.006,cz+.451,twin?5.863:5.213,4.269,r.ocean?'#b8bcb6':'#c3b292');
     const n=twin?2:1;
     for(let i=0;i<n;i++){
       const x=cx+(twin?(i*2-1)*1.176:0);
       const w=twin?1.501:3.064,Y=twin?.791:low?.583:.832;
       furnishings.duvet(x,Y,cz+.249,w,1.917,low?.29:.394,low?'#f4eee0':'#fffaf2');
       furnishings.shawl(x,Y+.075,cz+.731,w+.087,twin?.462:.639,swatch,low?.274:.343);
       for(let q of twin?[0]:[-1,1]){
         const shift=(hash((r.n%6)*9+i,q+11)-.5)*.12;
         furnishings.cube(x+q*.73+shift,Y+.133,cz-.708+.55*shift,twin?1.224:1.319,.303,.682,'#fcf4e8',.132,1,.226,q*.054+shift,.031*q);
         furnishings.cube(x+q*.586+shift*.74,Y+.247,cz-.531-.83*shift,.694,.488,.241,low?'#b9ab8a':'#d4c7b1',.124,1,-.244,-.1*q+1.31*shift,.076*q+shift)
       }
     }
     furnishings.shadow(cx,.016,cz,twin?4.931:4.717,4.176)
   })
 }
 function ceilingPanels10(m,r,mat){
   const X=-2.42,Y=r.clearH-.011;
   const timberRibs=r.plan==='tatami'||r.plan==='reading';
   const px=timberRibs?-.347:-2.356;
   const top=Y-.249,W=timberRibs?6.424:7.064;
   m.panel(px,Y-.123,.149,W,.173,7.17,r.ocean?0xe5e5df:0xb7a890,alabaster10,.028);
   for(let k of [-1,1]){
     const x=px+k*W*.5;
     m.panel(x,top,.149,.167,.21,7.338,r.ocean?0x836c56:0x594531,oak);
     m.panel(px,top,.149+k*3.561,W,.19,.171,r.ocean?0x836c56:0x594531,oak);
     lineLamp(m,x-.144*k,top+.054,.149,.072,7.161,0xffeacc);
     lineLamp(m,px,top+.059,.149+k*3.415,W-.392,.058,0xffefd6)
   }
   if(timberRibs)for(let t=-6;t<=6;t++)m.panel(px+.433*t,top-.027,.162,.078,.111,6.944,0x806747,oak);
   if(r.plan==='executive'){
     // Joinery and an open pivot screen at the sitting room. The glass and
     // blades begin beyond the principal view from the suite entrance.
     wall(m,3.512,4.589,.16,4.102,.874,0x61534b,oak);
     windowRun(m,[3.511,2.549],[3.511,6.647],2.435,.832,1.035,glass,brass10);
     for(let j=0;j<9;j++)m.panel(3.476,2.029,2.797+.435*j,.318,2.404,.057,0x825f45,oak,0,[0,.346,0]);
     m.panel(3.547,3.301,4.576,.419,.228,4.361,0x775c4e,oak);
     lineLamp(m,3.737,3.176,4.584,.04,4.161);
     for(let i=0;i<3;i++){
       m.panel(-4.618-i*.41,2.326,5.89,.169,1.934,.233,0x795d48,oak);
       m.panel(-4.623-i*.41,1.38,5.894,.233,.081,.283,0xf8e2b4,litTrim10)
     }
     geomBlocked(m,-5.04,5.894,1.081,.269,1.33,2.011,'screen')
   }
   // Creased linen and an integrated bedside cupboard sit below a backlit
   // fine screen. Mountain rooms use paper lanterns with bamboo hoops.
   if(!r.ocean){
     for(let k of [-1,1]){
       const x=X+k*2.069;
       m.bulb(x,1.733,-1.899,.229,.293,.223,0xffdeb2,litTrim10);
       for(let i=-2;i<=2;i++)m.disc(x,1.729+i*.081,-1.899,.234*sqrt(1-.083*i*i),.011,0x684a30,timber,14);
       for(let j=0;j<6;j++)m.panel(x+.096*(j-2.5),2.456,-2.33,.031,1.888,.047,0x664c37,timber)
     }
   }
 }
 function soakWindow10(m,r,x,z){
   // An elliptical shell viewed from the executive sitting room, with an
   // actual hollow interior and a thin continuous lip.
   const points=[[.794,.068],[.864,.103],[.924,.211],[1,.616],[.991,.713],[.967,.741],
      [.894,.733],[.882,.601],[.796,.214],[.746,.161],[0,.161]];
   disk(m,x,z,2.625,1.286,.002,.142,.604,0x4a524f,cliff10);
   disk(m,x,z,2.764,1.326,.121,.067,.617,0x85735d,fittings10);
   const g=new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),46);
   m.primitive(g,x,0,z,1.643,1,.892,ivory10,alabaster10);g.dispose();
   const pool=new T.CylinderGeometry(1,1,.027,48);
   m.primitive(pool,x,.614,z,1.427,1,.744,0x5f9c9c,poolMat);pool.dispose();
   m.pipe([[x+1.683,.052,z],[x+1.683,.978,z],[x+1.558,1.127,z],[x+1.327,1.109,z],[x+1.327,.956,z]],.032,pearl10,fittings10,12,16);
   m.panel(x, .748,z,.427,.053,1.788,0x93694a,oak,.024);
   m.disc(x,.846,z+.198,.068,.161,0xe6decd,plain,15);
   m.bulb(x,.963,z+.198,.017,.044,.021,0xffd888,litTrim10);
   m.disc(x,.83,z-.246,.097,.136,0x395a4f,plain,15);
   const U=x-2.108;
   m.disc(U,.251,z,.309,.507,0x655341,timber,17);
   m.disc(U,.546,z,.397,.086,0xc3ac90,alabaster10,18);
   m.pole([U-.216,.674,z],[U+.211,.674,z],.087,0xf4ead4,cloth,17);
   m.pole([U-.213,.791,z+.046],[U+.214,.791,z+.046],.067,0xccb99c,cloth,13);
   geomBlocked(m,U,z,.774,.783,0,.881,'stool')
   geomBlocked(m,x,z,3.422,1.844,0,.819,'bath');
   actionAt(r.x+x-.64,r.y,r.z+z-1.542,1.736,'海景浴缸 · 泡浴',
     ()=>seatPause(m.x+x-.723,m.y+1.122,m.z+z,PI+.24,-.173,r.label+' · 海景浴缸'),.86,()=>stays(r))
 }
 function sitting10(m,r,sx,accent){
   const X=sx;
   if(r.plan==='soaking'){
     soakWindow10(m,r,X,4.911);
     seat(m,X+1.626,2.237,1.774,0xbdc2b5,-PI/2);
     for(let i=0;i<9;i++){
       m.panel(4.198,1.742,3.451+i*.283,.219,3.427,.064,0x866f58,oak,0,[0,.42,0])
     }
     geomBlocked(m,4.198,4.609,.243,2.583,0,3.447,'partition')
   }else{
     seat(m,sx,2.426,3.852,r.ocean?0xd5cbb6:0xb79a79,0,0,accent);
     if(r.plan!=='executive')seat(m,sx-2.726,4.229,1.792,accent,PI/2);
     else seat(m,sx+2.11,4.052,2.625,accent,-PI/2);
     bistro(m,sx,3.982,.807);Haven.cup(m,sx-.243,.827,3.876,accent);
     Haven.book(m,sx+.322,.83,4.078,.413,.277,ash,.196)
   }
   m.panel(sx,1.932,.736,3.731,2.588,.095,tea,timber);
   m.panel(sx,1.942,.801,3.562,2.4,.046,0x2b4145,plain);
   geomBlocked(m,sx,.736,3.752,.173,.64,2.611);
   sign(m,sx,1.938,.838,r.label,r.ocean?'SEA GLASS   /   HOTEL':'STONE GARDEN   /   INN',2.361,0,r.ocean?'#223f46':'#554030');
   if(r.plan==='reading'){
     // A single raised window day-bed and lacquer tea tray replace the
     // paired tatami cushions found in the main lodge.
     m.panel(-5.662,.239,3.312,3.897,.478,2.062,0x73553a,oak,.039);
     m.panel(-5.664,.601,3.317,3.758,.271,1.961,0xd4c4a2,cloth,.089);
     m.panel(-7.279,.962,3.311,.417,.577,1.871,0x7c8e70,cloth,.126,[0,0,-.133]);
     m.panel(-6.989,.988,3.642,.416,.54,.618,0xb79875,cloth,.123,[.181,0,-.242]);
     m.panel(-4.532,.754,3.318,.61,.058,2.047,0x4c7064,cloth,.022);
     Haven.book(m,-5.379,.757,3.123,.421,.286,0x52563e,.383);
     geomBlocked(m,-5.661,3.31,3.904,2.087,.034,.719,'seat');
     actionAt(m.x-5.213,m.y,m.z+4.968,1.418,'窗边卧榻 · 小憩',
       ()=>seatPause(m.x-6.877,m.y+1.471,m.z+3.327,2.111,-.071,r.label+' · 窗榻'),.61,()=>stays(r))
   }
 }



 // Two houses, two arrival rituals. One carved limestone arc at the
 // waterside desk, dark walnut and a low tea counter in the mountain lodge.
 function reception10(m,tall){
   const w=tall?3.96:3.227,z=-.741,steps=42;
   const stoneC=tall?0xd5dad4:0x796f62;
   const face=(t,y,k=1)=>{
     const x=w*t;
     const d=tall?.766-.423*t*t:.588+.089*cos(t*PI);
     return [x,y,z+(k===1?d:-.707)]
   };
   for(let j=0;j<steps;j++){
     const a=2*j/steps-1,b=2*(j+1)/steps-1;
     for(let [lo,hi,colour,mat] of [
       [.043,.158,0x313f40,metal],
       [.166,.823,tall?0xb4bfbb:0x714f37,tall?alabaster10:oak],
       [.823,.871,0x796650,pierMat10],[.878,1.018,tall?0xb5bcb9:0x705445,tall?alabaster10:timber],
       [1.019,1.141,stoneC,tall?alabaster10:cliff10]
     ])m.face(face(a,lo),face(a,hi),face(b,hi),face(b,lo),colour,mat);
     m.face(face(a,1.143),face(a,1.143,-1),face(b,1.143,-1),face(b,1.143),0xe4e3da,alabaster10);
     m.face(face(a,.148),face(b,.148),face(b,.176),face(a,.176),warm10,litTrim10);
     if(!tall||abs(a)>.534){
       const q=face(a,.489);
       m.panel(q[0],q[1],q[2]+.016,.046,.646,.045,tall?0x798b85:0x886245,tall?pierMat10:oak)
     }
   }
   for(let k of [-1,1]){
     m.face(face(k,.04),face(k,.04,-1),face(k,1.145,-1),face(k,1.145),stoneC,tall?alabaster10:cliff10);
     const desk=1.85*k;
     monitor(m,desk,z-.136,1.149);
     m.panel(desk+.457,1.168,z+.179,.316,.046,.229,0x23393d,plain,.021);
     m.panel(desk+.457,1.199,z+.179,.269,.018,.183,0x96b2ac,metal,.008);
     for(let j=0;j<4;j++)m.panel(desk-.579,1.154+j*.012,z-.021,.291,.016,.181,j===3?marine10:ivory10,plain,.006,[0,.077*j,0])
   }
   m.panel(0,.603,z-.696,w*2,.997,.084,0x746248,oak);
   m.disc(0,1.164,z-.102,.177,.051,brass10,pierMat10,19);
   m.bulb(0,1.231,z-.101,.103,.081,.103,brass10,fittings10);
   m.disc(0,1.346,z-.101,.028,.057,0xcdb58d,fittings10,12);
   staffAnchors.push({x:m.x,y:m.y,z:m.z+z-1.229});
   geomBlocked(m,0,z-1.229,.452,.457,.021,1.747,'clerk');
   geomBlocked(m,0,z,w*2+.027,1.558,0,1.153,'counter');
   const c=tall?0x597370:0xd2b185;
   // Small raised paired-fruit monogram in place of a full-width desk sign.
   for(let k of [-1,1]){
     m.hoop(.121*k,.493,z+.778-(tall?0:.091),.124,.012,c,metal,'z',14);
     m.bulb(.063*k,.663,z+.778-(tall?0:.091),.036,.092,.017,c,metal,[0,0,-k*.71])
   }
 }
 function deskRelief10(m){
   const base=group('迎宾 · 海平线浮雕',m.node,0,0,-3.77),q=model(base,false);
   for(let i=0;i<51;i++){
     const u=2*i/50-1,x=u*2.789;
     const low=.564+.064*sin(i*.873);
     const high=2.207+.397*sin(u*4.359)+.26*cos(u*7.291);
     const depth=.062+.089*sin(i*.376+1.122);
     q.panel(x,(high+low)/2,depth,.099,high-low,.107,
       i%4===1?0xa09381:i%3===1?0x7d8b82:0x647c78,satin10);
     const H=4.3+.479*cos(u*5.413)+.219*sin(u*14.38);
     q.panel(x,(6.483+H)*.5,depth,.113,6.483-H,.071,i%3===1?0xa6977b:0x87918a,metal);
     q.panel(x,H-.029,depth+.036,.087,.035,.062,warm10,litTrim10)
   }
   q.end();
   for(let k of [-1,1]){
     const x=4.421*k;
     for(let j=0;j<5;j++){
       const p=x+k*.136*j;
       m.panel(p,3.256,-3.697,.077,6.47,.267,0x6a7773,alabaster10)
     }
   }
 }
 function rakedGarden10(m,x,z,w,d){
   m.panel(x,.191,z,w,.39,d,0x635c52,cliff10,.123);
   m.panel(x,.408,z,w-.174,.053,d-.178,0xb7b19e,alabaster10,.048);
   const u=x+w*.16;
   for(let i=0;i<11;i++){
     const points=[];
     for(let j=0;j<19;j++){
       const t=2*j/18-1;
       points.push([x-w*.407+i*w*.081+.105*sin(t*6.21+i*.253),.434,z+t*d*.446])
     }
     m.pipe(points,.009,0x99978a,plain,4,18)
   }
   m.primitive(boulders.geo.stone2L,x-.267,.694,z,.762,.644,.612,0x726d64,cliff10,[0,1.46,.201]);
   m.primitive(boulders.geo.stone4L,u,.536,z+.271,.514,.379,.406,0x5b625e,cliff10,[.14,.679,.088]);
   geomBlocked(m,x,z,w,d,0,.879,'planter')
 }
 function stoneLamp10(m,x,z,y=0,lit=true){
   const stone=0x807967;
   m.panel(x,y+.127,z,.623,.254,.642,stone,cliff10,.063);
   m.panel(x,y+.518,z,.284,.672,.296,0x756f61,cliff10,.028);
   m.panel(x,y+.866,z,.597,.117,.579,stone,cliff10,.037);
   m.panel(x,y+1.126,z,.334,.369,.327,lit?0xffe5b3:0x949989,lit?litTrim10:plain,.037);
   for(let k of [-1,1])for(let i of [-1,1])m.panel(x+.198*k,y+1.118,z+.193*i,.077,.426,.079,stone,cliff10);
   m.panel(x,y+1.368,z,.708,.132,.718,0x665f51,cliff10,.044);
   m.panel(x,y+1.501,z,.426,.151,.418,stone,cliff10,.043);
   m.bulb(x,y+1.65,z,.114,.122,.114,0x635e55,cliff10);
   geomBlocked(m,x,z,.684,.684,y,1.794,'lamp');if(lit)halo(m,x,1.176+y,z,1.031,.39)
 }
 function koi10(m,x,z,w,d){
   waterGarden(m,x,z,w,d,.149);
   const base=group('浅水 · 浮叶',m.node,x,.178,z),petals=model(base,false);
   for(let j=0;j<18;j++){
     const X=w*(hash(j,13)-.5)*.76,Z=d*(hash(j,79)-.5)*.798;
     petals.bulb(X,.009,Z,.129,.023,.086,0x496c55,plain,[0,j*.525,.031]);
     if(j%4===1)for(let k=0;k<5;k++){
       const a=k*TAU/5;
       petals.bulb(X+.035*sin(a),.091,Z+.035*cos(a),.03,.066,.032,k%2?0xece6d2:0xf2c3b1,plain,[.186,a,.331])
     }
   }
   petals.end();
   const fish=[];
   for(let j=0;j<3;j++){
     const hull=group('浅水 · 游鱼',base),detail=model(hull,false);
     detail.bulb(0,.001,0,.044,.014,.131,j===1?0xd1b384:0xbd6848,plain);
     detail.bulb(0,.009,-.023,.044,.017,.041,j===1?0x473c35:0xf5e7c1,plain);
     detail.face([0,-.006,-.078],[-.069,.02,-.176],[0,-.012,-.146],[.062,.01,-.179],0x9c765e,plain);
     detail.end();fish.push(hull)
   }
   moving.push(t=>{
     if(!m.node.visible)return;
     for(let [j,o] of fish.entries()){
       const a=t*.31+j*1.761+z*.321;
       o.position.set(.33*w*cos(a),.002,.29*d*sin(a));
       o.rotation.y=Math.atan2(-.33*w*sin(a),.29*d*cos(a))+.149*sin(t*4.1+j)
     }
   })
 }
 function cedarLobby10(m){
   const s=block10.palm,front=14.813,w=25.661,H=5;
   const g=detail(m,'岩木 · 温泉到达厅',67);
   deck(m,0,.146,53.729,31.968,0,0xc8c2b4,alabaster10);
   registerCore10(m,s,1);
   arrival10(m,front,H,false);
   for(let k of [-1,1]){
     wall(m,k*w,.541,.339,28.979,H,0xd8cebb,alabaster10);
     for(let i=0;i<11;i++){
       const z=-11.214+2.221*i;
       m.panel(k*(w-.253),2.351,z,.341,4.693,.209,0x77644a,timber)
     }
     for(let X of [10.617,23.367]){
       const x=X*k;
       for(let z of [-9.634,.921,11.927]){
         m.panel(x,2.413,z,.371,4.981,.466,0xaa9278,oak);
         m.panel(x,.686,z,.582,1.466,.61,0xbcb8ab,alabaster10);
         geomBlocked(m,x,z,.601,.616,0,H,'post')
       }
     }
     m.panel(k*4.279,.031,8.082,.123,.067,13.437,0x78654c,timber);
     koi10(g,k*6.91,7.275,4.173,8.46);
     rakedGarden10(g,k*6.928,-.741,3.32,2.26);
     stoneLamp10(g,k*6.376,7.421,.159);
     stoneLamp10(g,k*9.437,10.093,.022);
     for(let j=0;j<3;j++){
       const u=k*(7.413+.424*j),z=4.21+.541*j;
       g.primitive(boulders.geo['stone'+j+'L'],u,.328,z,.677,.481+j*.239,.556,0x777263,cliff10,[.077,j*.721,.099])
     }
     canopyLeaves10(g,k*7.821,.687,4.323,.965,k);
     seat(g,k*16.591,-6.21,4.007,0xa8a287);
     bistro(g,k*16.599,-4.573,.69);
     Haven.cup(g,k*16.437,.828,-4.597,elm10);
     actionAt(m.x+k*16.521,m.y,m.z-5.623,1.621,'茶庭 · 休息',()=>seatPause(m.x+k*16.591,m.y+1.312,m.z-5.964,PI,-.13,'岩木 · 山庭'));
     for(let z of [2.755,9.984]){
       const x=k*18.133;
       tableForTwo10(g,x,z,'breakfast',1);
       drop(g,x,z,4.598,1.421,.191,0xffeacc)
     }
     for(let j=-4;j<=4;j++){
       const x=k*(20.988+j*.293);
       m.panel(x,2.223,-1.521,.113,4.415,.457,0x756147,timber,0,[0,.261*k,0])
     }
     geomBlocked(m,k*20.993,-1.521,2.691,.527,0,4.437,'screen');
     pot(g,k*22.816,7.33,.813);
     wall(g,k*10.021,-10.741,.694,4.911,3.994,0x746650,cliff10);
     lineLamp(g,k*9.637,3.716,-10.829,.088,4.449)
   }
   storefront(m,-w,w,front,4.683,[[-18.347,3.568],[0,6.151],[18.347,3.568]],aperture11(s),bronze10);
   m.panel(0,.001,7.161,8.161,.014,15.812,0xb49879,oak);
   for(let j=0;j<39;j++)m.panel(0,.009,.071+.377*j,8.162,.006,.014,0x6e5643,timber);
   m.panel(0,.011,6.137,4.858,.008,9.169,0x7b8274,cloth);
   for(let k of [-1,1])for(let j=0;j<2;j++)m.panel(k*(2.216+j*.083),.016,6.137,.029,.007,9.124,0xc4ac84,cloth);
   // Exposed timber ceiling ties and travertine strip lighting.
   for(let j=-11;j<=11;j++){
     const x=2.157*j;
     m.panel(x,4.233,.38,.157,.469,28.766,0xa58b6e,oak);
     if(j%3===0)lineLamp(m,x,4.027,.113,.079,25.414,0xffe6bc)
   }
   for(let j=-2;j<=2;j++)m.panel(0,4.411,j*5.571,51.251,.271,.218,0xb29d7e,oak);
   wall(g,0,-4.267,9.514,.571,4.516,0xaaa99e,alabaster10);
   for(let k of [-1,1]){
      for(let j=0;j<9;j++)g.panel(k*(2.141+.237*j),2.247,-3.836,.067,4.487,.331,0x9c815d,oak,0,[0,.381*k,0]);
      sign(g,k*4.411,2.048,-3.901,'电梯','LIFT',.821,0,'#473c33');
      pot(g,k*4.144,-2.716,.583)
   }
   reception10(g,false);
   for(let i=0;i<7;i++){
     const z=1.32+i*1.824;
     const X=i%2===0?1.663:-1.663;
     g.pole([X,3.51,z],[X,4.527,z],.013,0x856647,metal,5);
     g.bulb(X,3.237,z,.214,.444,.214,0xffdfb3,litTrim10);
     for(let j=0;j<5;j++)g.disc(X,3.034+.101*j,z,.228-.008*abs(j-2),.017,0x786140,oak,15)
   }
   nameplate10(g,0,2.489,-3.907,'岩木','S T O N E   G A R D E N',3.021,true);
   // Keep reception and the player's approach centered on a shared axis.
   g.end()
 }



 function wallPiece10(m,x,z,y,wide,rot,base){
   const u=cos(rot),v=sin(rot);
   m.panel(x,y,z,wide+.14,2.328,.144,0x866d53,metal,.023,[0,rot,0]);
   m.panel(x+v*.083,y,z+u*.083,wide,2.202,.064,base,cliff10,.012,[0,rot,0]);
   for(let j=0;j<16;j++){
     const d=wide*((j+.5)/16-.5),L=.796+.882*sin(j*.383+.21);
     m.panel(x+d*u+v*.139,y+.257*cos(j*.327),z-d*v+u*.139,
       wide*.049,max(.173,L),.057,j%2?0x927d63:0xc2ada0,pierMat10,0,[0,rot,0])
   }
 }
 function carpet10(m,x,z,w,d,col){
   m.panel(x,.0035,z,w,.005,d,col,cloth);
   for(let k of [-1,1]){
     for(let j=0;j<2;j++){
       const px=x+k*(w*.493-.082*j),pz=z+k*(d*.493-.082*j);
       m.panel(px,.0068,z,.031,.002,d-.083,j===1?0xe1dbc7:0x9d9278,cloth);
       m.panel(x,.0068,pz,w-.081,.002,.034,j===1?0xe1dbc7:0x9d9278,cloth)
     }
   }
 }
 function clubFit10(m,s,f,h,kind){
   const ocean=s.hotel==='tide',w=s.w,timberC=ocean?0xa2957f:0x826242;
   const {kitchen,wellness,reading,green,gallery,teaRoom}=kind;
   // A discontinuous ash box ceiling shades the tables near the glazing.
   // The clear central bay carries circulation and the crown's sight line.
   for(let k of [-1,1]){
     const x=k*(w*.593);
     m.panel(x,h-.591,-.387,w*.747,.183,12.496,0xc2bca9,alabaster10,.049);
     for(let i=0;i<11;i++){
       const X=x+k*(i-5)*w*.063;
       m.panel(X,h-.753,-.394,.091,.184,12.497,timberC,oak);
       if(i%5===0)m.panel(X,h-.841,-.397,.061,.027,12.397,warm10,litTrim10)
     }
     for(let i=0;i<4;i++){
       const z=-4.831+2.828*i;
       m.disc(x,h-.74,z,.121,.029,0x7f654c,metal,11);
       m.disc(x,h-.761,z,.092,.026,0xffe7c7,litTrim10,12)
     }
     for(let j=0;j<6;j++){
       const X=k*(2.734+j*.227);
       m.panel(X,h-.689,-.172,.048,.232,12.297,ocean?0x8c8172:0x77644f,timber)
     }
     if(kitchen){
       // A lit serving counter on either side of the dining room.
       const q=k*(w-1.232);
       wall(m,q,-1.666,.873,5.434,.934,0x705343,oak,.021,'counter');
       m.panel(q,1.021,-1.666,.937,.147,5.492,pearl10,alabaster10,.039);
       const keys=f===2?['bread','milk','coffee','loaf','bun','berry']:
         k<0?['coffee','cake','meal','juice','water','fish']:['bread','berry','milk','water','meal','juice'];
       const id='bayBuffet'+s.key+f+(k<0?'W':'E');
       // Counter is parallel to Z. Both displays face into the dining room.
       const goods=keys.map((key,j)=>({key,x:(j-2.5)*.812,y:1.0945,z:.082,scale:.946}));
       display10(m,id,s.title+' · 餐台',q,-1.666,goods,-k*PI*.5);
       for(let j=0;j<4;j++){
         let Z=-5.137+2.749*j;
         m.panel(q+.388*k,2.539,Z,.191,1.643,.156,0x8b7658,timber)
       }
       m.panel(q+.171*k,3.391,-1.064,.536,.164,8.369,0x715848,oak);
       lineLamp(m,q,3.281,-1.039,.089,8.282);
       for(let t of [-1,1])pick10(m,id,'餐台',q-k*1.263,-1.666+t*1.261,1.842,-k*PI*.5)
     }else if(wellness){
       carpet10(m,x,2.661,w*.668,3.933,ocean?0x8f9b92:0x8c826b);
       if(ocean){
         const X=k*6.035;
         wall(m,X,-4.757,3.697,.71,.634,0x3a4d50,satin10,0,'rack');
         m.panel(X,.744,-4.72,3.772,.148,.761,0x5e665d,metal);
         for(let j=0;j<6;j++){
           const u=X+(j-2.5)*.591;
           m.pole([u-.227,.939,-4.718],[u+.227,.939,-4.718],.033,sweep10,fittings10,9);
           for(let n of [-1,1])m.pole([u+n*.111,.942,-4.718],[u+n*.239,.942,-4.718],.116+.009*j,0x304348,plain,11)
         }
         wallPiece10(m,X,-6.69,2.691,3.186,0,0x69817f)
       }else{
         rakedGarden10(m,k*5.146,-3.712,3.847,2.131);
         stoneLamp10(m,k*7.691,-1.547)
       }
     }else if(reading){
       carpet10(m,x,.941,5.739,4.915,0x788c89);
       for(let j=0;j<4;j++){
         const Z=-4.957+j*1.061;
         const X=k*(w-1.293);
         m.panel(X,.615,Z,.414,1.227,.732,0xb8afa0,alabaster10);
         m.bulb(X,1.45,Z,.168,.316,.173,j%2?0x71988b:0xc0a472,plain);
         geomBlocked(m,X,Z,.441,.772,0,1.762,'sculpture')
       }
       wall(m,x,-3.811,3.762,.813,.837,0x866d54,oak,0,'shelf');
       for(let j=-2;j<=2;j++)Haven.book(m,x+j*.593,.846,-3.768,.428,.289,j%2?0x345f59:0xa7785d,.183*j)
     }else if(teaRoom||green||gallery){
       const X=k*(w-1.013);
       const c=teaRoom?0x775738:0x5c7368;
       for(let j=0;j<3;j++){
        const z=-4.996+2.567*j;
        const y=1.329+sin(j)*.438;
        m.panel(X,y*.5,z,.567,y,.751,0x8c8b7d,cliff10);
        m.bulb(X,y+.229,z,.168,.317,.169,j%2?c:0xb49a75,plain);
        m.disc(X,y+.521,z,.084,.112,0x6b6255,metal,13);
        geomBlocked(m,X,z,.59,.788,0,y+.611,'sculpture')
       }
     }
   }
   // Cloister-length wall strips and an illuminated ceiling return over the
   // lift doors, separate from the character's line of sight.
   m.panel(0,h-.571,6.986,2*w-.156,.204,.441,0x625e51,timber);
   lineLamp(m,0,h-.719,6.842,2*w-.292,.068)
 }


 // A single, on-demand planar reflection for the bathroom currently in
 // view. Its scene contains the actual room meshes, not the entire island.
 // A geometrically off-axis frustum preserves the reflected sight line as
 // the player approaches the mirror, including from the edge of the doorway.
 let mirrorPass10=null;
 function glassMirror10(m,r,x,y,z){
   const geometry=new T.PlaneGeometry(2.128,1.577);
   const panel=R8.draw(m.node,geometry,new T.MeshBasicMaterial({color:0x708182}),'客房 · 梳妆镜面',false);
   panel.position.set(x,y,z);
   r.mirror={panel,body:m.node,x:x+m.x,y:y+m.y,z:z+m.z};
   for(let k of [-1,1]){
     m.panel(x+1.125*k,y,z+.023,.064,1.691,.076,0xe7dfce,litTrim10);
     m.panel(x+.934*k,1.364,z+.056,.058,.051,.031,0xb9cabd,fittings10)
   }
 }
 function renderMirror10(camera,q,forced){
   const p=camera.position,r=roomHere(p.x,p.y,p.z);
   if(!r?.mirror||!stays(r)||p.z-r.z>-.057||!r.mirror.body.visible)return;
   const w=r.mirror,d=p.z-w.z;
   if(d<.355||d>7.414||abs(p.x-w.x)>4.193)return;
   const target=new V(w.x-p.x,w.y-p.y,w.z-p.z).normalize();
   if(target.dot(camera.getWorldDirection(new V()))<.128)return;
   if(!mirrorPass10){
     const rt=new T.WebGLRenderTarget(400,298,{depthBuffer:true});
     rt.texture.repeat.x=-1;rt.texture.offset.x=1;
     const stage=new T.Scene(),refl=new T.PerspectiveCamera();
     stage.background=new T.Color(0xb0c3c7);
     const fill=new T.HemisphereLight(0xfff4e3,0x899299,1.34),key=new T.DirectionalLight(0xffe2b7,1.041);
     key.position.set(3,8,3);stage.add(key,fill);
     const room=new T.Group();stage.add(room);
     const panels=new T.BoxGeometry(1,.127,16.3),baseTile=new T.MeshLambertMaterial({color:0xcac3b6,side:T.DoubleSide});
     const finish=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
     const pane=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.231,depthWrite:false});
     mirrorPass10={rt,stage,refl,room,fill,key,panels,baseTile,finish,pane,id:'',px:1e4,py:0,pz:0,last:-99,lit:new T.MeshBasicMaterial({map:rt.texture,color:0xd5e0e0})}
   }
   const a=mirrorPass10;
   if(a.id!==r.label){
     a.room.clear();
     const shell=w.body.clone(true);
     shell.traverse(o=>{if(o.name==='客房 · 梳妆镜面')o.visible=false});
     a.room.add(shell,r.frame.clone(true));
     a.room.traverse(o=>{if(o.isMesh&&o.geometry.attributes.color)o.material=o.material.transparent?a.pane:a.finish});
     const floors=new T.Mesh(a.panels,a.baseTile);floors.scale.x=r.w*2;
     floors.position.set(r.x,r.y-.048,r.z);
     const roof=floors.clone();roof.position.y+=r.clearH+.048;
     a.room.add(floors,roof);a.id=r.label;
     w.panel.material=a.lit;a.last=-10
   }
   if(!forced&&state.time-a.last<.163&&hypot(p.x-a.px,p.y-a.py,p.z-a.pz)<.008)return;
   const c=a.refl,dx=p.x-w.x,dy=w.y-p.y;
   c.position.set(p.x,p.y,w.z-d);c.rotation.set(0,PI,0,'YXZ');
   c.near=d+.022;c.far=d+36;
   c.projectionMatrix.makePerspective(dx-1.064,dx+1.064,dy+.789,dy-.789,c.near,c.far);
   c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.updateMatrixWorld(true);
   a.key.intensity=.63+.855*r.sw.x;a.fill.intensity=1.339-.281*nightMix.value;
   const rt=ren.getRenderTarget(),dirty=ren.shadowMap.needsUpdate;
   try{
     ren.shadowMap.needsUpdate=false;ren.setRenderTarget(a.rt);ren.clear();
     ren.render(a.stage,c);
     a.px=p.x;a.py=p.y;a.pz=p.z;a.last=state.time
   }finally{ren.setRenderTarget(rt);ren.shadowMap.needsUpdate=dirty}
 }
 function wetRoom10(m,r,u,z){
   const head=r.w-1.367;
   const g=group('浴室 · 温水淋浴',m.node),jets=model(g,false);
   for(let j=0;j<24;j++){
     const a=2.371*j,k=sqrt((j+.5)/24)*.228;
     const x=head+cos(a)*k,t=z+.091+sin(a)*k;
     const y=2.69-.069*(j%4);
     jets.pole([x,y,t],[x+cos(a)*.112,.793+hash(j,33)*.376,t+sin(a)*.133],.0047,0xadd4d6,glass,4);
     jets.pole([x+.073*cos(a),1.022,t+.092*sin(a)],[x+.078*cos(a),.783,t+.108*sin(a)],.0059,0xe2f1e8,glass,4)
   }
   jets.end();g.visible=false;
   actionAt(r.x+u-.521,r.y,r.z+z+1.392,1.545,'客房 · 浴室',()=>Trips.pick(r.label+' · 独立浴室','可在浴缸休息或开启花洒。',[
     ['入浴','坐下环顾浴室',()=>seatPause(m.x+u-.868,m.y+1.169,m.z+z,1.935,-.289,r.label+' · 泡浴')],
     [g.visible?'关闭花洒':'开启花洒','温水会在十秒后自动关闭',()=>{g.visible=!g.visible;r.flowUntil=g.visible?state.time+10:0}],
     ['回床边','查看客房灯光与休息选项',()=>travelTo(r.bed.x,r.bed.y,r.bed.z,r.bed.yaw,r.bed.pitch)]
   ]),.62,()=>stays(r));
   r.rain=g;
   m.panel(u+1.083,.172,z+.943,.696,.361,.428,0x796651,oak,.037);
   for(let i of [0,1])m.panel(u+1.081,.415+i*.091,z+.921,.579,.095,.399,ivory10,cloth,.037);
   geomBlocked(m,u+1.083,z+.942,.71,.451,.02,.512,'stool')
 }



 // Recessed entrance portals mark the open route through the glazing.
 // The luminous edge and the stone threshold share the pedestrian axis.
 function threshold10(m,id,x,z,width,face,title,subtitle,k=1){
   const xgap=width*.5;
   const half=width*.5+.067;
   const medical=id==='hospital'||id==='pharmacy',market=id==='market'||id==='bakery';
   const bg=medical?'#285759':market?'#3d5448':'#293e3f';
   const finish=market?oak:metal;
   for(let side of [-1,1]){
     const u=x+side*half;
     m.panel(u,1.584,z+.087,.139,3.126,.277,face,finish,.044);
     geomBlocked(m,u,z+.078,.147,.278,0,3.132,'post');
     m.panel(u-side*.028,1.645,z+.241,.037,2.517,.038,0xffedcd,litTrim10);
     const a=u+side*.39;
     m.panel(a,1.209,z+.113,.159,.584,.087,0x263737,metal,.039);
     m.panel(a,1.204,z+.163,.073,.236,.018,0xb7d1be,litTrim10);
     m.panel(a,1.09,z+.202,.027,.173,.063,brass10,metal);
     if(id!=='emergency')for(let j=0;j<5;j++){
       const X=u+side*(.28+j*.131);
       m.panel(X,.831,z+.117,.026,.122,.021,0x8aa098,plain)
     }
   }
   m.panel(x,.012,z,width,.023,.332,0x8c9694,metal);
   m.panel(x,3.177,z+.123,width+.427,.133,.396,face,finish,.032);
   lineLamp(m,x,3.107,z+.182,width-.14,.063,0xffecc7);
   if(id==='emergency'){
     sign(m,x,2.832,z+.239,'急诊接待','EMERGENCY',1.727,0,'#803f39','#fff3da');
     for(let d of [-1,1])m.panel(x+d*.611,3.013,z+.124,.023,.256,.027,0xb7bcb8,metal);
     actionAt(m.x+x,m.y,m.z+z-1.221,1.921,'急诊 · 办理休养',()=>service('hospital'),.743);
     return
   }
   const ux=x+k*(width*.5+1.641),Z=z+1.637;
   m.panel(ux,.119,Z,1.281,.237,.698,0x656555,cliff10,.039);
   m.panel(ux,1.041,Z,1.121,1.916,.292,face,finish,.046);
   m.panel(ux,1.128,Z+.172,1.026,1.618,.069,0x283c3f,metal,.019);
   sign(m,ux,1.624,Z+.211,title,subtitle,.971,0,bg);
   sign(m,ux,1.066,Z+.213,k<0?'入口  →':'←  入口','ENTRY',.872,0,bg);
   for(let i=0;i<5;i++)m.panel(ux-.123,.837-i*.068,Z+.219,.502-.083*(i%3),.019,.024,0xc5cbbd,plain);
   m.panel(ux,2.042,Z,1.176,.046,.298,0xfff6da,litTrim10);
   geomBlocked(m,ux,Z,1.284,.713,0,2.074,'sign');
   actionAt(m.x+x,m.y,m.z+z+1.741,1.897,title+' · 入口导览',()=>{
     const next={market:'bakery',bakery:'market',hospital:'pharmacy',pharmacy:'hospital',bank:'visitor'}[id];
     const first=id==='bank'?'存款与取款':id==='hospital'?'休养与康复':'店内选购';
     const items=[
       ['去服务台',first,()=>visit(id),true],
       ['附近 · '+byKey[next].title,byKey[next].desc,()=>visit(next)]
     ];
     if(id==='hospital')items.push(['病房与理疗','乘电梯查看楼层',()=>lift('hospital')]);
     Trips.pick(title,byKey[id].desc+' 可直接步行进门。',items)
   },.462)
 }
 function portEntrance10(m){
   const stations=[['shuttle',-13,'岛际接驳'],['visitor',0,'旅客中心'],['luggage',11,'行李寄存'],['post',21,'双莓邮局']];
   for(let [id,x,title] of stations){
     entryMat(m,x,9.223,id==='visitor'?4.921:3.924,1.571,{shuttle:'SHUTTLE',visitor:'WELCOME',luggage:'LEFT LUGGAGE',post:'POST'}[id],
       id==='post'?'#77483f':id==='luggage'?'#5f5147':'#325453');
     for(let k of [-1,1])m.panel(x+k*1.548,.013,5.161,.033,.011,6.005,0x8a7b5b,metal);
     actionAt(m.x+x,m.y,m.z+11.891,1.962,title+' · 入口导览',()=>Trips.pick('旅客中心 · 服务','朝前走到柜台可办理业务。',[
       ['去'+title,byKey[id].desc,()=>visit(id),true],
       ['查找其他服务','寄存、邮局、住宿和交通',()=>service('visitor')]
     ]),.331)
   }
 }
 function emergencyWay10(m){
   const start=-26.978;
   m.panel(-21.736,.012,17.519,11.281,.023,.208,0x86504d,plain);
   for(let i=0;i<4;i++){
     const x=start+i*2.748;
     m.panel(x,.025,17.518,.282,.019,.039,ivory10,plain);
     for(let k of [-1,1])m.panel(x+.103,.024,17.518+k*.047,.127,.019,.031,ivory10,plain,0,[0,k*.858,0])
   }
   for(let j=0;j<2;j++)m.panel(-16.246,.012,15.677+j*.781,.221,.024,.683,0x8b4e4a,plain);
   for(let k of [-1,1]){
     const x=-16.243+k*1.616;
     m.panel(x,2.731,13.883,.181,.597,.131,0xffffff,litTrim10,.016);
     m.panel(x,2.73,13.906,.597,.181,.135,0xffffff,litTrim10,.016)
   }
   // The ambulance bay itself is not the door. The adjacent west portal
   // leads to the waiting area without passing through the parked vehicle.
   threshold10(m,'emergency',-16.25,13.501,3.649,0x8d4945,'急诊接待','EMERGENCY')
 }



 // The arrival canopy extends beyond the setback of the first balcony.
 // Ten-millimetre joints separate the fascia, pale edge and soffit ribs.
 const letters10={
   S:[[[.91,.89],[.774,.987],[.245,.987],[.058,.813],[.058,.638],[.198,.536],[.777,.441],[.935,.329],[.926,.153],[.768,.018],[.191,.018],[.047,.139]]],
   E:[[[.94,.98],[.111,.98],[.111,.02],[.939,.02]],[[.114,.51],[.724,.51]]],
   A:[[[.024,.021],[.491,.992],[.963,.021]],[[.191,.358],[.805,.358]]],
   G:[[[.93,.819],[.771,.982],[.286,.982],[.095,.82],[.055,.452],[.09,.215],[.254,.026],[.733,.026],[.93,.199],[.93,.459],[.502,.459]]],
   L:[[[.108,.98],[.108,.024],[.941,.024]]],
   D:[[[.101,.98],[.601,.98],[.824,.857],[.929,.659],[.929,.291],[.816,.12],[.621,.029],[.101,.029],[.101,.98]]],
   W:[[[.037,.971],[.174,.023],[.467,.613],[.773,.034],[.975,.976]]],
   N:[[[.098,.037],[.098,.983],[.923,.031],[.923,.986]]],
   B:[[[.119,.015],[.119,.982],[.762,.982],[.882,.841],[.869,.634],[.721,.522],[.122,.522]],[[.721,.522],[.898,.383],[.922,.172],[.801,.022],[.119,.022]]],
   U:[[[.059,.978],[.059,.226],[.227,.022],[.717,.022],[.937,.231],[.937,.981]]]
 };
 function forged10(m,label,x,y,z,size,tone=0xc6ac81){
   const spacing=size*.907,half=spacing*(label.length-1)/2;
   for(let i=0;i<label.length;i++){
     const glyph=letters10[label[i]];
     if(!glyph)continue;
     const base=x+i*spacing-half;
     for(let path of glyph)for(let j=1;j<path.length;j++){
       const [a,b]=path[j-1],[u,v]=path[j];
       const dx=(u-a)*size*.667,dy=(v-b)*size;
       const px=base+((u+a)*.5-.5)*size*.667,py=y+((v+b)*.5-.5)*size;
       m.panel(px,py,z,hypot(dx,dy)+.011,.058*size,.141*size,tone,pierMat10,0,[0,0,Math.atan2(dy,dx)]);
       m.panel(px,py,z+size*.073,hypot(dx,dy)+.01,.029*size,.009*size,0xffebc5,litTrim10,0,[0,0,Math.atan2(dy,dx)])
     }
   }
 }
 function crestMark10(m,x,y,z,r){
   for(let k of [-1,1]){
     const arc=[];
     for(let i=0;i<=32;i++){
       const a=TAU*i/32;
       arc.push([x+r*k*(.377+.389*cos(a)),y+r*(-.171+.497*sin(a)),z+r*.103*sin(a*2+k*.671)])
     }
     m.pipe(arc,r*.047,0xb59b6c,pierMat10,8,37);
     m.pipe(arc.map(([u,v,a])=>[u,v,a+r*.039]),r*.014,0xffe6b8,litTrim10,5,31);
     m.bulb(x+.188*k*r,y+.416*r,z+.071*r,.096*r,.284*r,.041*r,0xccad78,pierMat10,[0,.184,-.848*k]);
     m.pole([x,y+.223*r,z],[x+.182*k*r,y+.378*r,z+.068*r],r*.041,0xcbae76,pierMat10,8)
   }
 }
 function porteCochere10(m,front,h){
   const n=64;
   const point=(a,b,dy=0)=>{
     const span=14.187+4.441*b+.811*sin(PI*b);
     const x=a*span;
     const z=front-1.819+b*(18.636-6.671*a*a);
     const y=5.975+.69*a*a+2.056*b*b*(1.-.534*a*a)-.336*sin(PI*b);
     return [x,y+dy,z]
   };
   for(let i=0;i<n;i++){
     const a=i/n*2-1,b=(i+1)/n*2-1;
     for(let j=0;j<6;j++){
       const u=j/6,v=(j+1)/6;
       m.face(point(a,u),point(b,u),point(b,v),point(a,v),0xb69b74,oak);
       m.face(point(a,u,.513),point(a,v,.513),point(b,v,.513),point(b,u,.513),0xe7e5df,satin10);
       if(i%2===0){
         m.pole(point(a,u,-.047),point(a,v,-.047),.064,0x7e6753,oak,6);
         if(i%6===0)m.pole(point(a+.016,u,-.055),point(a+.016,v,-.055),.021,warm10,litTrim10,5)
       }
     }
     const lip=[
       [-.669,-.565,0xdcddd6,satin10],
       [-.562,.261,0x2c504f,satin10],
       [.254,.442,0xd3ccb7,pierMat10],
       [.442,.574,0xe7e7df,satin10]
     ];
     for(let [u,v,c,mat] of lip)m.face(point(a,1,u),point(b,1,u),point(b,1,v),point(a,1,v),c,mat);
     m.face(point(a,.927,-.061),point(b,.927,-.061),point(b,1,-.664),point(a,1,-.664),0xd0c8b6,satin10);
     for(let dy of [-.535,.427])m.pole(point(a,1,dy),point(b,1,dy),.024,warm10,litTrim10,6);
     m.pole(point(a,.829,-.053),point(b,.829,-.053),.069,0xc8b8a2,pierMat10,6);
     if(i%8===0){
       const p=point(a,.813);
       Skyline9.lamp(m.x+p[0],m.y+p[1]-.06,m.z+p[2],.563,.36,1.071)
     }
   }
   // The sweeping edge is supported by cast bronze trees, with the
   // inverted branches exposed against the timber underside.
   for(let k of [-1,1]){
     for(let [tx,tz,seed] of [[6.726,25.112,.427],[15.698,20.871,.843]]){
       let x=k*tx;
       m.disc(x,.349,tz,.652,1.171,0x697671,cliff10,24);
       m.disc(x,.973,tz,.676,.092,0xb9a074,metal,24);
       m.disc(x,1.032,tz,.608,.052,warm10,litTrim10,24);
       m.disc(x,1.927,tz,.254,1.863,0x8e795d,pierMat10,11);
       for(let j of [-1,0,1]){
         const destination=point(k*(seed+j*.149),j===0?.498:.821,-.093);
         const arc=[[x,1.896,tz],[x+.083*k*j,2.791,tz+.104],[x+k*j*.873,4.18,L(tz,destination[2],.343)],destination];
         m.pipe(arc,j===0?.139:.171,0x948263,satin10,10,12);
         m.pipe(arc.map(([u,y,w])=>[u+.042,y,w+.129]),.021,warm10,litTrim10,5,12)
       }
       geomBlocked(m,x,tz,1.268,1.369,-.246,3.274,'post');
       halo(m,x,1.108,tz,1.792,.414)
     }
     for(let j=0;j<5;j++){
       const x=k*(3.518+j*.141);
       m.panel(x,2.735,front+.47,.087,5.463,.396,j%2===0?brass10:0x294448,pierMat10);
       if(j===0)m.panel(x,2.574,front+.691,.026,5.069,.016,warm10,litTrim10)
     }
     geomBlocked(m,k*3.836,front+.469,.773,.441,.001,5.521,'post');
     const p=point(k,.24),q=point(k,1);
     m.face(p,q,point(k,1,.52),point(k,.24,.52),pearl10,satin10);
     m.panel(k*2.121,5.117,front+.728,.047,1.931,.076,brass10,metal)
   }
   // Unequal lengths keep the curb-side lanes at either end of the canopy open.
   for(let j=0;j<8;j++){
     const q=(j+.5)/8*2-1,d=18.348-6.512*q*q;
     geomBlocked(m,q*18.051,front-1.571+d/2,4.742,d,5.237,3.481,'roof')
   }
   m.panel(0,7.854,32.98,6.782,.801,.098,0x2d504f,satin10);
   forged10(m,'SEA GLASS',0,7.869,33.092,.629);
   nameplate10(m,0,4.643,front+.819,'海镜大酒店','CONCIERGE   /   ARRIVALS',4.723);
   const ly=7.889;
   for(let k of [-1,1])crestMark10(m,k*4.562,ly,32.664,.596);
   for(let j=0;j<27;j++){
     const a=j*2.3999,d=1.274+1.303*sin(j*1.062),x=cos(a)*d,z=23.631+sin(a)*d;
     const p=point(x/18.12,(z-front+1.819)/18.607);
     drop(m,x,z,p[1]-.032,1.25+.88*sin(j*.671),.092+.031*cos(j*.723),0xfff4d7)
   }
 }
 function canopySeat10(m,x,z,k,y){
   const span=2.451;
   // A horseshoe sofa, built from individual upholstered sections with
   // narrow piping and shadow gaps. The open side faces the approach.
   for(let i=0;i<7;i++){
     const a=(i-3)*.342,X=x+sin(a)*span,Z=z-cos(a)*span,theta=-a;
     m.panel(X,y+.187,Z,.85,.345,.917,0x625446,timber,.078,[0,theta,0]);
     m.panel(X-.369*sin(theta),y+.458,Z-.369*cos(theta),.854,.289,.127,0x725749,oak,0,[0,theta,0]);
     geomBlocked(m,X,Z,.871,.966,y,1.059,'seat',theta)
   }
   Upholstery103.attach(m.node,{x,y,z,arc:true,width:.85,color:0xe2ddce,back:0x90a39a,
      jade:k<0?0x527d75:0x8c623f,world:[m.x+x,m.y+y,m.z+z],material:tailoredLinen103});
   const u=x+.448*k;
   bistro(m,u,z-.426,.683,y);
   Haven.cup(m,u+.17,y+.824,z-.359,0x3a6462);
   Haven.book(m,u-.19,y+.827,z-.568,.319,.238,0x745944,-.381);
   actionAt(m.x+x,m.y+y,m.z+z-1.361,1.571,'迎宾廊 · 候车',()=>{
     Trips.pick('海镜迎宾廊','可在半室外软座小憩，或搭乘环岛接驳车。',[
       ['坐下等候','坐看水庭与前院来客',()=>seatPause(m.x+x,m.y+y+1.291,m.z+z-2.339,PI+.141*k,-.158,'海镜 · 落客水庭'),true],
       ['岛际接驳','前往最近的站点选车',()=>service('shuttle')],
       ['回到前台','办理入住或查看客房',()=>visit('tide')]
     ])
   },.649)
 }
 function suitcaseCart10(m,x,z,y){
   const X=m.x+x,Z=m.z+z;
   m.panel(x,y+.207,z,1.112,.106,.714,0x745346,timber,.039);
   for(let k of [-1,1])for(let j of [-1,1]){
     const u=x+.492*k,v=z+.291*j;
     m.pole([u-.038,y+.101,v],[u+.038,y+.101,v],.09,0x263234,plain,12);
     m.pipe([[u,y+.219,v],[u,y+1.491,v],[u-.161*k,y+1.713,v],[x,y+1.836,z+.14*j]],.027,0xbba578,pierMat10,7,12)
   }
   m.pole([x,y+1.844,z-.171],[x,y+1.844,z+.17],.044,brass10,metal,11);
   m.bulb(x,y+1.949,z,.077,.074,.071,0xbda679,pierMat10);
   for(let [dx,w,h,c] of [[-.266,.461,.821,0x295558],[.239,.467,.543,0x885741]]){
     m.panel(x+dx,y+.281+h/2,z,w,h,.437,c,plain,.057);
     for(let j of [-1,1]){
       m.panel(x+dx+j*.114,y+.284+h/2,z+.217,.033,h-.073,.022,0xceb897,oak);
       m.panel(x+dx+j*.097,y+.309+h,z,.031,.126,.026,0x5d5343,metal)
     }
     m.panel(x+dx,y+.359+h,z,.214,.026,.039,0x333430,metal)
   }
   geomBlocked(m,x,z,1.171,.728,y,1.94,'luggage');
   actionAt(X,m.y+y,Z+.827,1.241,'礼宾 · 行李寄存',()=>service('luggage'),.71)
 }
 function frontBays10(m,b,front,h,wing=0){
   const signZ=front+.267;
   for(let k of [-1,1]){
     const end=wing?b-.313:16.316;
     const start=wing?3.296:4.486,n=wing?5:6;
     for(let i=0;i<n;i++){
       let x0=k*(start+(end-start)*i/n),x1=k*(start+(end-start)*(i+1)/n);
       const a=[max(x0,x1),signZ],b0=[min(x0,x1),signZ];
       if(i%3!==2)glazeBay10(m,a,b0,1.161,h-.716,i+23*wing,false,.093);
       slat10(m,a,b0,.062,.906,.191,wing===-1?0x655c50:0x4e6764,cliff10);
       slat10(m,a,b0,h-.827,h-.416,.249,0xb9b7ad,satin10);
       m.panel(x0,h*.474,signZ+.124,.153,h-.357,.483,0x857963,pierMat10);
       if(i%2===0)m.panel(x0,h*.479,signZ+.372,.051,h-.577,.031,0xffe1ae,litTrim10);
       geomBlocked(m,(x0+x1)*.5,signZ+.036,abs(x0-x1),.372,.017,h-.168,'glass')
     }
     for(let j=0;j<8;j++){
       const x=k*(b-.013),A=L(-11.914,front-.496,j/8),B=L(-11.914,front-.496,(j+1)/8);
       const a=[x,k>0?A:B],b0=[x,k>0?B:A];
       glazeBay10(m,a,b0,.946,h-.867,j+wing*111,false,.186);
       m.panel(x+k*.174,h*.457,A,.483,h-.459,.188,0xa99c85,satin10);
       m.panel(x+k*.266,h-.961,(A+B)/2,.781,.244,B-A,0xd3ccb7,satin10);
       m.panel(x+k*.242,.509,(A+B)/2,.581,.956,B-A,0x60726d,cliff10);
       geomBlocked(m,x+k*.214,(A+B)/2,.654,B-A,.003,h-.716,'facade')
     }
     for(let j=0;j<8;j++){
       const X=k*(b-2.34+j*.296);
       m.panel(X,h*.481,signZ+.191,.117,h-.379,.561,j%2===0?0x6b604f:0x988161,metal,0,[0,k*.437,0])
     }
     geomBlocked(m,k*(b-1.227),signZ+.233,2.413,.637,0,h-.376,'screen')
   }
   m.panel(0,h-.578,front+.489,b*2+.562,.584,1.211,0xd5d6ce,satin10);
   m.panel(0,h-.873,front+.991,b*2+.352,.043,.116,warm10,litTrim10)
 }
 function wingEntrance10(g,k){
   frontBays10(g,16.417,12.621,7.25,k);
   const colour=k>0?0x386864:0x304757;
   if(k>0){
     for(let r=0;r<2;r++){
       const y=4.656+r*.439;
       disk(g,0,15.867,15.718-r*2.504,8.169-r*.687,y,.327,2.937,r?pearl10:colour,satin10);
       perimeter10(g,0,15.786,15.462-r*2.416,7.986-r*.656,2.807,y-.044,.068,0xffeac6,litTrim10)
     }
     geomBlocked(g,0,15.819,15.739,8.197,4.556,.937,'roof');
     nameplate10(g,0,4.269,19.996,'晨光翼','DAWN   /   TEA ROOM',3.511);
     for(let k of [-1,1]){
       post(g,k*5.818,17.627,4.679,.152,brass10,pierMat10);
       for(let i=0;i<4;i++)drop(g,k*(4.143+i*.368),18.218,4.617,.531+.313*sin(i*1.477),.095)
     }
   }else{
     const x=7.195;
     for(let i=-10;i<=10;i++){
       const u=i*.673,y=4.121+1.511*cos(i*.11);
       g.panel(u,y,15.622,.459,.323,7.567,i%2?0x85715b:0x6f685b,oak);
       g.panel(u,y-.176,17.631,.068,.044,3.416,0xffdeb4,litTrim10)
     }
     for(let k of [-1,1]){
       g.panel(k*x,2.335,15.614,.646,4.692,7.518,0x405652,cliff10);
       geomBlocked(g,k*x,15.611,.681,7.524,.017,4.702,'wall')
     }
     geomBlocked(g,0,15.627,14.443,7.538,4.562,1.357,'roof');
     nameplate10(g,0,4.333,19.492,'蓝水翼','BLUE WATER   /   LIBRARY',3.487);
     for(let k of [-1,1])g.panel(k*1.284,4.893,19.427,.039,1.036,.053,brass10,metal)
   }
   for(let k of [-1,1]){
     terracePlant10(g,k*10.558,14.36,4.436,false,.539);
     canopyLeaves10(g,k*10.517,.653,14.329,.966,k);
     g.panel(k*3.044,1.861,12.818,.234,3.771,.342,colour,metal);
     g.panel(k*3.044,1.791,12.993,.057,3.411,.049,warm10,litTrim10)
   }
 }
 function perimeter10(m,x,z,w,d,r,y,thick,c,mat){
   path(m,roundLoop(x,z,w,d,r,7),thick,y,.059,c,mat)
 }



 // Wind-loaded linen is supported between the arch and each tie-back.
 // Only the lower selvedge flutters; the ties stay on their bronze posts.
 const canopyCloth10=R8.phong('日光亭 · 珠白帘纱',0xffffff,23,0x2c2721,{side:T.DoubleSide,vertexColors:true});
 canopyCloth10.customProgramCacheKey=()=>'sea-glass-veil10';
 canopyCloth10.userData.islandLight=true;
 canopyCloth10.onBeforeCompile=sh=>{
   sh.uniforms.veilClock10=waveTime;sh.uniforms.veilGrain10={value:lut};sh.uniforms.veilNight10=nightMix;
   sh.vertexShader='uniform float veilClock10;varying vec3 thread10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     thread10=position;
     float loose10=max(0.,1.-position.y);
     transformed.z+=loose10*.069*sin(1.216*veilClock10+position.z*2.114+position.x*.744);
     transformed.x+=loose10*.028*cos(1.327*veilClock10+.978*position.z);
   `);
   sh.fragmentShader='varying vec3 thread10;uniform sampler2D veilGrain10;uniform float veilNight10;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float grain10=texture2D(veilGrain10,thread10.xy+thread10.zy*.713).g;
     diffuseColor.rgb*=.926+.131*grain10;
   `).replace('#include <opaque_fragment>',`
     outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.,.971,.912),.253-.117*veilNight10);
     #include <opaque_fragment>`)
 };
 function cabana10(m,x,z,w,d,withBed=false){
   const h=2.572;
   const p=(a,b)=>[x+w*.5*a,h+.672*cos(a*PI*.5)-.126*sin(b*PI*1.517)*cos(a*PI*.5),z+b*d/2];
   for(let j=0;j<18;j++)for(let i=0;i<4;i++){
     const a=j/9-1,b=a+1/9,u=i*.5-1,v=u+.5;
     m.face(p(a,u),p(b,u),p(b,v),p(a,v),j%3?0xfffdf6:0xebeee9,canopyCloth10)
   }
   for(let k of [-1,1]){
     let edge=[];
     for(let j=0;j<21;j++)edge.push(p(j*.1-1,k));
     m.pipe(edge,.046,0xd8d4c4,satin10,7,22);
     m.pipe(edge.map(([x,y,z])=>[x,y-.046,z]),.016,warm10,litTrim10,6,20);
     m.pole(p(k,1),p(k,-1),.054,0xd3d6cf,satin10,9);
     for(let end of [-1,1]){
       const a=x+k*(w*.5-.084),b=z+end*(d*.5-.076);
       m.pole([a,0,b],[a,h+.063,b],.057,0x887f6a,pierMat10,8);
       const point=(i,j)=>{
         const u=i/18,t=j/10,mid=Math.exp(-55*square10(t-.617));
         const f=.224+(.69+.319*cos(t*PI*1.67))*(1.-mid);
         const ripple=.064+.026*sin(3.1*t);
         return [a+k*(.07+ripple*sin(u*PI*8+t*.672)+.09*(1.-mid)*sin(t*PI)),
           h-.035-t*(h-.079)+.027*sin(11.291*u)*t,
           b-end*(.024+u*f+.065*sin(t*6.28))]
       };
       for(let i=0;i<18;i++)for(let j=0;j<10;j++){
         const c=i%4===0?0xe6e0d3:i%4===2?0xffffff:0xf0ecdf;
         m.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c,canopyCloth10)
       }
       m.panel(a+k*.064,1.001,b-end*.094,.217,.087,.273,0xb79867,oak,.039);
       geomBlocked(m,a,b-end*.344,.347,.967,.006,2.691,'post')
     }
   }
   geomBlocked(m,x,z,w+.116,d+.11,h-.173,.847,'canopy');
   if(withBed)daybeds(m,x,z,2);
   // A low table between the two daybeds, with towels and fruit drinks.
   m.disc(x,.178,z+.159,.169,.353,0x806449,oak,14);
   m.disc(x,.388,z+.159,.352,.078,pearl10,alabaster10,18);
   geomBlocked(m,x,z+.161,.677,.637,0,.449,'seat');
   for(let k of [-1,1]){
     let u=x+.112*k,v=z+.193;
     m.disc(u,.533,v,.063,.211,k===1?0xe08a56:0xebbc6b,plain,12);
     m.disc(u,.553,v,.073,.239,0xd4ebeb,glass,16);
     m.pole([u,.598,v],[u+.074*k,.794,v-.016],.006,0xdad6c2,plain,5);
     m.pole([u-.048*k,.636,v-.011],[u-.047*k,.638,v+.01],.041,0xeed689,plain,12);
     const X=x+k*1.058;
     m.pole([X-.354,.652,z+.813],[X+.354,.652,z+.813],.137,0xf7f1e8,cloth,15);
     for(let j of [-1,1])m.pole([X+j*.239,.652,z+.813],[X+j*.273,.652,z+.813],.14,0x758a80,cloth,14);
     m.panel(X,.728,z-.886,.989,.248,.492,k<0?0x769b9a:0xb59a7d,cloth,.109,[.331,.026,-.035*k])
   }
 }
 function square10(t){return t*t}
 function infinityPool10(m,X,Z,w,d){
   disk(m,X,Z,w+.19,d+.186,0,.173,.976,0x595d59,cliff10);
   disk(m,X,Z,w-.191,d-.188,.166,.512,.873,0x359594,tint);
   disk(m,X,Z,w-.191,d-.188,.68,.033,.876,0x4d9993,poolMat);
   const ring=roundLoop(X,Z,w,d,.932,7);
   path(m,ring,.063,.113,.637,0xadd5d2,glass);
   path(m,ring,.075,.713,.032,0xd5ded9,satin10);
   path(m,ring,.13,.177,.037,0x93dcda,litTrim10);
   for(let k of [-1,1]){
     // A narrow slot below the transparent overflow edge catches the water.
     m.panel(X,.123,Z+k*(d*.5+.166),w-1.67,.063,.166,0x293e3f,metal);
     for(let j=-6;j<=6;j++){
       const x=X+j*(w-2)/12;
       m.panel(x,.437,Z+k*d*.5,.039,.561,.073,0x92aca9,metal)
     }
   }
   for(let x of [-6.926,6.926]){
     const v=Z-d*.5;
     for(let side of [-1,1]){
       const u=x+side*.339;
       m.pipe([[u,.031,v-.26],[u,1.257,v-.25],[u,1.311,v+.073],[u,1.269,v+.387],[u,.479,v+.411]],.035,0xb7c8c6,fittings10,9,22)
     }
     for(let i=0;i<3;i++)m.panel(x,.191+i*.197,v-.279,.736,.041,.179,0x82928e,metal)
   }
   geomBlocked(m,X,Z,w+.19,d+.188,0,.744,'bath')
 }
 function gardensAtGate10(t){
   const court=detail(t,'海镜 · 前院铺装与门廊',149);
   for(let k of [-1,1]){
     // Portico parlours stand beyond the uninterrupted central pedestrian lane.
     deck(t,k*11.439,21.873,7.476,7.384,-.106,0xd8d5c7,alabaster10,.149);
     canopySeat10(court,k*11.344,23.761,k,-.101);
     suitcaseCart10(court,k*8.274,19.191,-.127);
     pot(court,k*14.407,24.379,.697,-.103,false);
     pot(court,k*8.831,24.471,.52,-.097,true);
     // Solid raised projections on the podium return at the two outer bays.
     for(let z of [-8.34,.233,9.343]){
       const X=27.633*k;
       const W=2.476,D=5.842;
       terracePlant10(t,X,z,D,true,.743,-.25);
       for(let j=0;j<4;j++)canopyLeaves10(court,X,.538,z-2.089+1.396*j,.907,k+j)
     }
     const pavilion=k*27.581;
     deck(t,pavilion,23.011,7.972,6.295,0,0xb69c7b,timber,.278);
     cabana10(court,pavilion,23.041,6.653,5.532,true);
     // A ring of concealed light sits below the brass and limestone emblem.
     const X=k*20.149,gateZ=63.641;
     disk(t,X,gateZ,12.82,2.693,-.275,.431,1.163,0x525c5b,cliff10);
     disk(t,X,gateZ,12.466,2.414,.133,.086,.974,0xc2a67e,pierMat10);
     disk(t,X,gateZ,12.121,2.167,.211,.079,.866,0xffedce,litTrim10);
     disk(t,X,gateZ,11.873,2.056,.283,2.176,.676,0x294346,cliff10);
     disk(t,X,gateZ,11.978,2.127,2.454,.164,.679,0xbab6a8,alabaster10);
     geomBlocked(t,X,gateZ,12.728,2.581,-.252,2.927,'sign');
     const near=X-k*3.613;
     crestMark10(t,near,1.396,gateZ+1.231,1.107);
     forged10(t,'SEA GLASS',X+k*.954,1.698,gateZ+1.101,.69);
     sign(t,X+.954*k,.898,gateZ+1.052,'海 镜 大 酒 店','',2.478,0,'#233c3c','#f5e8ca');
     for(let j=0;j<4;j++){
       const x=X+k*(-4.014+j*2.673);
       t.disc(x,.076,66.352,.198,.572,0x7b7f78,satin10,12);
       t.disc(x,.388,66.352,.163,.068,0xffedc4,litTrim10,12);
       geomBlocked(t,x,66.352,.409,.397,-.21,.691,'lamp');
       halo(t,x,.416,66.352,.821,.681)
     }
     // Street planting is built on terraced dry lawns above the permeable
     // paving. It stays off the road right of way and the pool approach.
     for(let j=0;j<4;j++){
       const C=k*(34.19+j*14.742),w=10.761-.817*cos(j*1.893),Z=63.774+sin(2.148*j+k);
       disk(t,C,Z,w,4.259,-.27,.646,1.727,0x75776a,cliff10);
       disk(t,C,Z,w-.216,4.128,.373,.113,1.713,0x464b39,plain);
       geomBlocked(t,C,Z,w,4.146,-.274,.827,'planter');
       for(let n=0;n<8;n++){
         const x=C+w*((n+.5)/8-.5),v=Z+.717*sin(n*2.159);
         canopyLeaves10(court,x,.416,v,.826+.48*hash(j,n),j+n);
         wildStone.grow(t.x+x,t.y+.394,t.z+v,1.291+.437*hash(n,j),1.866*j+n,.861,n%6)
       }
       for(let n=0;n<10;n++){
         let x=C+w*((n+.5)/10-.5),z=Z+1.641+.193*sin(n);
         court.pole([x,.457,z],[x+.025,.941,z],.013,0x48603e,plain,4);
         for(let i=0;i<4;i++)court.bulb(x+.047*cos(i*1.57),.916+.056*sin(n),z+.067*sin(i*1.57),.062,.097,.066,
           (n+j)%4===0?0xc7614b:0xffe7be,plain)
       }
     }
     for(let j=0;j<7;j++){
       const x=k*(17.936+j*7.533);
       const z=52.166+.43*sin(j*.883);
       if(abs(x)>43&&abs(x)<56)continue;
       terracePlant10(t,x,z,5.441,false,.483,-.256);
       for(let i=-1;i<=1;i++)canopyLeaves10(court,x+1.46*i,.249,z,.869,j+i)
     }
   }
   for(let i=0;i<15;i++){
      const z=30.183+i*2.634;
      for(let side of [-1,1]){
        court.panel(side*4.771,-.207,z,.117,.016,2.534,0x405554,alabaster10);
        court.panel(side*3.536,-.205,z,.024,.017,2.562,brass10,metal);
        court.panel(side*2.014,-.206,z,.022,.016,2.557,0x938971,cliff10);
        court.panel(side*4.249,-.181,z,.044,.024,.661,0xffe6bc,litTrim10);
        for(let j=0;j<3;j++)court.panel(side*(1.193+j*.822),-.21,z, .734,.011,.076,0xacac9e,alabaster10)
      }
   }
   // Circular compass rose under the portico, inset flush with the pavers.
   const circle=(a,b,c,y)=>floorBand(court,0,26.711,a,b,c,metal,y);
   circle(2.79,2.901,0x8e927f,-.188);
   circle(2.968,3.059,0xa49b79,-.187);
   circle(2.499,2.53,0x927e6b,-.186);
   for(let j=0;j<20;j++){
     const a=j*PI/10,u=2.631*sin(a),v=26.711+2.631*cos(a);
     court.panel(u,-.177,v,.096,.018,j%5===0?.501:.197,brass10,metal,0,[0,a,0])
   }
   court.end()
 }


 // Private hotel rooms. The physical front is solid glazing. The only
 // entrance is the independently locked sliding door in the gallery.
 const hotelIndex={tide:[],palm:[]};
 function roomBy(id,n){return hotelIndex[id]?.[+n-1]||null}
 function stays(room){
   if(!room||typeof Citizen==='undefined')return false;
   const h=Citizen.profile?.hotel;
   return h?.id===room.id&&+h.room===room.n&&h.until>Citizen.now()
 }
 function roomHere(x=P.x,y=P.y,z=P.z){
   if(y<6.843||x< -304.01||x>415.5||(x> -229.91&&x<294.48))return null;
   return hotelRooms.find(r=>y>r.y-.04&&y<r.y+r.h-.162&&abs(x-r.x)<r.w-.061&&z>r.z-7.151&&z<r.z+10.633)||null
 }
 function allowedAt(x,y,z){
   const r=roomHere(x,y,z);return !r||stays(r)
 }
 function bed(id,n){return roomBy(id,n)?.bed||null}
 function visit(id){
   if(['mall','cafe','mallGarden','mallSky'].includes(id))return Mall10.visit(id);
   const a=byKey[id];
   if(!a)return false;
   return travelTo(a.x,a.y,a.z,a.yaw,a.pitch)
 }
 function enterHotel(id,n=1){
   const room=roomBy(id,n);
   if(!stays(room)){toast('请在前台办理入住，持房卡进入对应套房。');return false}
   const p=room.arrival;
   const yaw=innerWidth/innerHeight<.94?p.mobile:p.yaw;
   if(!travelTo(p.x,p.y,p.z,yaw,p.pitch))return false;
   toast(room.label+' · 床侧可休息，窗边可调节窗帘',3.1);
   return true
 }
 function lift(id){
   if(id==='mall')return Mall10.lift();
   if(block10[id])return hotelElevator10(id);
   const hotel=!!hotelIndex[id],title=byKey[id]?.title||'电梯',landings=lifts.filter(l=>l.id===id).sort((a,b)=>a.y-b.y);
   const destinations=landings.map((p,i)=>{
     const isGuest=hotel&&i&&i<landings.length-1;
     const label=(hotel?(i===0?'酒店大堂':isGuest?'套房层':id==='tide'?'天际酒廊':'岩木水疗'):id==='hospital'?['门诊、药房','日间病房','康复理疗'][i]:['礼宾与精品店','中庭咖啡与好物','生活与设计','屋顶花园'][i]);
     const active=abs(P.y-p.y)<1.18;
     const detail=isGuest?hotelIndex[id].filter(r=>abs(r.y-p.y)<.3).map(r=>r.code).join(' / ')+' · 仅住客可开门':active?'当前楼层':'乘电梯前往';
     return [(i+1)+'F　'+label,detail,()=>Lift10.ride({id,title,stops:landings,to:i+1,depth:1.637}),active]
   });
   const mine=hotelIndex[id]?.find(stays);
   if(mine)destinations.unshift(['房卡　'+mine.label,'刷卡直达我的套房',()=>enterHotel(id,mine.n),true]);
   Trips.pick(title+' · 电梯','选择楼层，开门后朝前步行。',destinations)
 }
 function switchRoom(r,type){
   if(!stays(r))return;
   if(type==='light')r.lit=!r.lit;
   else r.closed=!r.closed;
   toast(type==='light'?(r.lit?'灯光已打开':'灯光已关闭'):(r.closed?'正在合拢窗帘':'正在拉开窗帘'),1.6)
 }
 function roomMenu(r){
   if(!stays(r))return;
   Trips.pick(r.label,'房卡已识别，离开客房后门锁会自动复位。',[
     ['上床休息','住宿期间恢复体力',()=>service('sleep'),true],
     ['客房服务与露台','早餐、茶席、观景、查看房卡',()=>roomService10(r)],
     [r.lit?'关闭房灯':'打开房灯','床头与天花灯槽',()=>switchRoom(r,'light')],
     [r.closed?'拉开窗帘':'合上窗帘','调节采光和隐私',()=>switchRoom(r,'drape')],
     ['沙发小憩','坐下欣赏窗外风景',()=>seatPause(r.x+r.w-3.301,r.y+1.373,r.z+2.569,-2.53,-.053,r.label)],
     ['回到前台','退房、查看房卡',()=>visit(r.id)],
     ['看床头作品','《'+r.print103.title+'》 · '+r.print103.medium,()=>Marquetry103.visit(r,stays)]
   ])
 }
 function door(r,m){
   const side=r.w,finish=r.ocean?oak:timber;
   const d=group(r.label+' · 房门',m.node,0,0,-7.18),leaf=model(d,false);
   leaf.panel(0,1.43,0,1.952,2.863,.131,r.ocean?0x77533a:0x886540,finish);
   for(let k of [-1,1]){
     leaf.panel(.561,1.173,k*.117,.057,.613,.069,copper,metal,.012);
     leaf.panel(-.647,1.431,k*.069,.034,2.843,.014,gold,metal);
     leaf.panel(.635,1.431,k*.069,.034,2.843,.014,gold,metal)
   }
   leaf.end();
   for(let k of [-1,1]){
     wall(m,k*(side+.955)/2,-7.238,side-.955,.316,r.h,r.ocean?0xdbc9b5:0x8f6e4a,r.ocean?stone:oak);
     m.panel(k*1.003,1.473,-7.216,.116,2.946,.386,copper,metal);
     m.panel(k*1.011,1.371,-7.426,.031,2.671,.019,ivory,light)
   }
   wall(m,0,-7.21,2.185,.359,r.h-2.877,0x816044,finish,2.877);
   m.panel(1.767,1.764,-7.446,1.287,.389,.08,ink,metal);
   sign(m,1.767,1.769,-7.494,r.code,r.ocean?'SEA GLASS':'STONE GARDEN',1.182,PI);
   m.panel(1.361,1.293,-7.44,.214,.309,.055,0x243132,metal,.024);
   m.panel(1.361,1.294,-7.476,.139,.036,.017,line,light);
   block(m.x,m.z-7.18,1.983,.225,0,m.y,m.y+2.926,'keycard9');
   const lock=bounds[bounds.length-1];
   r.door=d;r.lock=lock;
   const inside=()=>roomHere()===r;
   actionAt(m.x,m.y,m.z-7.974,1.973,'房卡 · '+r.label,()=>{
     if(stays(r))enterHotel(r.id,r.n);else toast('请在大堂前台领取这间套房的房卡。')
   },.421,()=>!inside());
   actionAt(m.x,m.y,m.z-5.551,1.525,'套房 · 回大堂',()=>visit(r.id),.333,inside)
 }
 // A private bath with an animated water surface, brushed fittings and
 // individual stone rim. Public hot springs and the infinity pool share it.
 const bather9={value:new T.Vector4(0,-1e4,0,0)};
 const poolMat=new T.ShaderMaterial({
   uniforms:{tick:{value:0},dusk:nightMix,tex9:{value:lut},bather9},
   vertexShader:`varying vec3 wp;
    void main(){
      vec4 pt=modelMatrix*vec4(position,1.);
      wp=pt.xyz;
      gl_Position=projectionMatrix*viewMatrix*pt;
    }`,
   fragmentShader:`varying vec3 wp;
   uniform sampler2D tex9;
   uniform float tick,dusk;
   uniform vec4 bather9;
   void main(){
     vec2 st=wp.xz*.101;
     vec2 a=texture2D(tex9,st+vec2(-tick*.011,tick*.014)).rg;
     vec2 b=texture2D(tex9,(st*1.197-vec2(-tick*.021,tick*.009)).yx).bg;
     vec3 n=normalize(vec3((a.x-b.x)*.147,1.,(a.y-b.y)*.173));
     vec2 radial=wp.xz-bather9.xz;
     float distance9=length(radial);
     float height9=abs(wp.y-bather9.y);
     float ring9=bather9.w*exp(-distance9*.86-height9*3.)*sin(distance9*21.-tick*6.52);
     n.xz+=ring9*radial*.342;n=normalize(n);
     vec3 v=normalize(cameraPosition-wp);
     float f=pow(max(0.,1.-abs(dot(n,v))),3.);
     vec3 r=reflect(-v,n);
     float sparkle=pow(max(.0,dot(r,normalize(vec3(.231,.719,.362)))),172.);
     vec3 sky=mix(vec3(.583,.863,.95),vec3(.207,.145,.125),dusk);
     float depth=.5+.235*sin(13.*st.y+(a.x+b.y)*4.)+.27*sin(18.*st.x-(a.y+b.x)*3.2);
     vec3 water=mix(vec3(.012,.167,.188),vec3(.046,.421,.399),depth);
     bool indoors10=wp.x< -215.&&wp.y<2.378;
     bool springs10=wp.x< -180.&&wp.y>15.;
     if(indoors10){
       water=mix(vec3(.018,.036,.027),vec3(.071,.126,.091),depth);
       sky=mix(vec3(.22,.156,.083),vec3(.11,.083,.034),dusk);
       sparkle*=.05;
     }else if(springs10){
       water=mix(vec3(.046,.106,.073),vec3(.128,.246,.206),depth);
       water*=.891-.329*dusk;
     }
     float fresnel10=clamp(.071+f*.761,0.,.946);
     gl_FragColor=vec4(mix(water,sky,fresnel10)+sparkle*vec3(.893,.721,.576)+max(.0,ring9)*vec3(.287,.421,.461),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 });
 function waterBath(m,x,z,w,d,h=.677,color=0xe0cfad,bath=false){
   const b=bath?.101:.194,r=bath?.418:.871;
   disk(m,x,z,w,d,0,h,r,color,bath?stone:basalt);
   disk(m,x,z,w+.043,d+.043,h-.148,.143,r,chalk,grit);
   disk(m,x,z,w-.733*b,d-.733*b,h-.008,.021,r-.088,0x805f41,metal);
   disk(m,x,z,w-2*b,d-2*b,h+.012,.008,r-.109,0x157678,poolMat);
   geomBlocked(m,x,z,w,d,0,h+.013,'bath');
   if(bath){
     const u=x+w*.34,v=z-d*.5-.123;
     m.pipe([[u,.066,v],[u,h+.28,v],[u,h+.35,v+.047],[u,h+.354,v+.309],[u,h+.283,v+.329]],.026,copper,metal,8,23);
     for(let k of [-1,1])m.disc(u+k*.106,h+.061,v+.164,.041,.062,0xd2ad73,metal,12)
   }else for(let k of [-1,1]){
     let a=x+k*(w*.5-.975),u=z+d*.5;
     for(let l of [-1,1]){
       let b=a+.338*l;
       m.pipe([[b,.033,u+.261],[b,h+.714,u+.248],[b,h+.773,u+.054],[b,h+.741,u-.333],[b,h-.041,u-.356]],.037,0xb8b5a9,metal,8,20)
     }
     for(let j=0;j<3;j++)m.panel(a,.193+j*.193,u+.277,.748,.054,.184,iron,metal);
     lineLamp(m,x,h-.09,z+k*(d/2+.013),w-2*r,.044)
   }

 }

 function bathroomDetails(m,r,u,z){
   const ocean=r.ocean,right=r.w,H=r.clearH-.048;
   const bronze=ocean?0xc0c4be:0x9b8267;
   const tile=ocean?0xb5c1bf:0x817865;
   const front=-6.981,dark=ocean?0x415d5e:0x604322;
   const jar=(x,y,z,h=.24,c=sea)=>{
     m.disc(x,y+h*.5,z,.054,h,c,plain,9);
     m.disc(x,y+h+.027,z,.028,.064,bronze,fittings10,7);
     m.panel(x+.016,y+h+.064,z,.074,.018,.033,copper,fittings10);
     m.panel(x,y+h*.531,z+.052,.071,h*.491,.014,bone,plain)
   };
   // Stone wainscot is set off from the lime plaster. The niche is
   // recessed 23 cm into the wall, with a grazing light under the lintel.
   m.panel((right+2.397)/2,.019,-4.08,right-2.457,.033,5.779,ocean?0xe1e1d9:0x968670,ocean?alabaster10:cliff10);
   wall(m,u,front+.042,3.859,.126,H-.021,tile,ocean?alabaster10:cliff10);
   for(let j=0;j<8;j++){
     const Y=.257+j*.537;
     m.panel(u,Y,front+.111,3.81,.017,.022,dark,metal)
   }
   for(let j=-3;j<=3;j++)m.panel(u+j*.537,H*.5,front+.117,.014,H-.06,.021,dark,metal);
   const niche=u+.114;
   m.panel(niche,1.937,front+.154,2.632,1.084,.091,dark,timber);
   for(let k of [-1,1]){
     m.panel(niche,1.937+k*.555,front+.302,2.841,.085,.363,ash,oak);
     m.panel(niche+1.354*k,1.937,front+.304,.124,1.037,.372,ash,oak)
   }
   lineLamp(m,niche,2.422,front+.377,2.651,.064);
   for(let j=0;j<3;j++)jar(niche-.993+j*.188,1.437,front+.311,.257+.059*j,j===0?sea:j===1?tea:0xe9d8bf);
   for(let j=0;j<3;j++){
     let X=niche+.537+j*.14;
     m.panel(X,1.501+j*.137,front+.291,.786,.137,.324,j===1?0xc7ba98:ivory,cloth,.054);
     m.panel(X,1.502+j*.137,front+.464,.698,.028,.014,0xc2ac7d,cloth)
   }
   m.panel(niche+.047,1.551,front+.322,.232,.192,.217,0xddd4bd,stone,.029);
   m.disc(niche+.064,1.681,front+.324,.046,.083,0x668264,plain,7);
   // Rain head, hand shower, mixer, pipe and wall-mounted controls.
   const A=right-.31,a=z+.09;
   wall(m,A+.153,a,.232,3.072,H-.091,tile,ocean?alabaster10:cliff10);
   for(let j=0;j<8;j++)m.panel(A-.015,.267+j*.518,a,.031,.016,3.039,dark,metal);
   m.pole([A-.097,.991,a],[A-.097,2.955,a],.027,bronze,fittings10,10);
   m.pole([A-.097,2.948,a],[A-1.058,2.948,a],.033,bronze,fittings10,10);
   m.disc(A-1.057,2.869,a,.036,.166,bronze,fittings10,8);
   m.disc(A-1.057,2.771,a,.322,.064,bronze,fittings10,18);
   m.disc(A-1.057,2.738,a,.271,.013,0xd0d0c5,fittings10,18);
   for(let j=0;j<8;j++){
     const X=A-1.057+.198*cos(j*PI*.25),Z=a+.198*sin(j*PI*.25);
     m.disc(X,2.718,Z,.013,.018,ink,metal,5)
   }
   m.pole([A-.112,1.191,a-.271],[A-.112,1.191,a+.271],.066,bronze,fittings10,10);
   m.pipe([[A-.12,1.209,a+.167],[A-.24,.768,a+.416],[A-.393,.821,a+.717],[A-.384,1.711,a+.789]],.015,bronze,fittings10,6,13);
   m.pole([A-.381,1.718,a+.79],[A-.443,2.063,a+.763],.035,bronze,fittings10,9);
   m.pole([A-.441,2.093,a+.751],[A-.493,2.046,a+.746],.109,bronze,fittings10,12);
   m.pole([A-.493,2.046,a+.746],[A-.507,2.034,a+.744],.082,0xe2d8bf,metal,12);
   for(let j of [-1,1]){
     const X=A-.133;
     m.pole([X-.16,1.246,a+j*.267],[X+.162,1.246,a+j*.267],.046,bronze,fittings10,9)
   }
   wall(m,right-.864,-2.165,1.276,.863,.856,0x886741,timber,0,'shelf');
   m.panel(right-.864,.901,-2.165,1.358,.106,.913,0xc0b597,stone,.029);
   jar(right-1.172,.961,-2.361,.291,0x866344);
   for(let j=0;j<2;j++){
     const x=right-.593+j*.262;
     m.pole([x,1.067,-2.438],[x,1.067,-1.993],.114,0xf0e9d4,cloth,12);
     m.pole([x,1.067,-1.991],[x,1.067,-1.981],.041,0xbcb093,cloth,8)
   }
   // A slatted teak bath caddy and a linen mat at the foot of the basin.
   for(let j=0;j<5;j++)m.panel(u-.852+j*.081,.755,z,.062,.046,1.693,0x9d6e3d,oak);
   m.disc(u-.716,.846,z+.382,.074,.128,ivory,plain,10);
   m.bulb(u-.716,.937,z+.382,.022,.047,.021,0xffcb71,light);
   jar(u-.714,.778,z-.416,.256,0x88573a);
   m.panel(u,.058,z+1.612,2.262,.047,1.036,0xf0e6cf,cloth,.017);
   for(let k of [-1,1])m.panel(u+k*.951,.085,z+1.612,.036,.016,1.019,dark,cloth);
   // Honour small changes in floor size without losing the clear strip to
   // the washstand. The airier coastal suite gains a full towel cabinet.
   if(ocean){
     const shelf=5.85;
     wall(m,shelf,front+.379,1.512,.612,3.606,0x7a5237,timber,0,'shelf');
     for(let j=0;j<5;j++){
       let y=.336+j*.641;const z=front+.761;
       m.panel(shelf,y,z,1.487,.071,.517,ash,oak);
       for(let i=-1;i<=1;i++){
         let X=shelf+i*.432;
         if(j===2||j===4)jar(X,y+.037,z,.361,i===1?tea:sea);
         else m.panel(X,y+.139,z,.379,.196,.442,j?0xe1d2b5:0x718578,cloth,.066)
       }
     }
     geomBlocked(m,shelf,front+.734,1.547,.591,0,3.612,'shelf')
   }
   // Back-lit mirror with a deep timber reveal and twin sconces.
   for(let k of [-1,1]){
     m.panel(3.722+k*1.127,1.954,-6.848,.071,1.644,.082,ivory,light);
     m.panel(3.722+k*.989,1.061,-6.269,.114,.122,.192,bronze,fittings10,.02)
   }
   m.panel(3.716,.167,-5.862,2.077,.071,.071,bronze,fittings10);

   // Toilet is screened from the bedroom by the stone return.
   const tx=2.981,tz=-3.623;
   m.panel(tx-.3,.61,tz,.264,1.161,.783,0xe1e1d5,plain,.142);
   m.bulb(tx+.08,.273,tz,.483,.281,.338,0xece6d9,plain);
   m.panel(tx+.138,.521,tz,.801,.097,.682,0xf2ebd9,plain,.044);
   m.panel(tx-.137,.839,tz,.059,.101,.229,bronze,fittings10,.016);
   geomBlocked(m,tx,tz,1.064,.864,0,1.144,'seat');
   m.panel(2.542,1.357,tz+.843,.087,.553,.697,0x92704e,oak);
   m.panel(2.621,1.363,tz+.827,.141,.22,.369,0xece4cc,cloth,.068)
 }


 function ensuite(m,r){
   const right=r.w,u=right-2.216,z=-4.902;
   wall(m,2.332,-4.14,.158,6.046,r.clearH,0xe2d7bf,stone);
   const entry=4.189;
   storefront(m,2.332,right,-1.108,r.clearH,[[entry,1.702]],tint,gold);
   for(let k of [-1,1]){
     const side=entry+k*.836;
     m.panel(side,1.117,-1.017,.028,.792,.036,copper,fittings10)
   }
   waterBath(m,u,z,2.781,1.562,.681,r.ocean?0xf0e5d1:0xa48867,true);
   bathroomDetails(m,r,u,z);
   const sinkX=3.721,sinkZ=-6.317;
   m.panel(sinkX,.481,sinkZ,2.133,.781,1.026,ash,oak,.054);
   m.panel(sinkX,.922,sinkZ,2.177,.144,1.068,0xe8decd,stone,.046);
   m.panel(sinkX,.592,sinkZ+.513,1.841,.034,.027,gold,metal);
   basin10(m,sinkX,.997,sinkZ);
   m.panel(sinkX,1.971,-6.986,2.306,1.741,.067,copper,fittings10,.034);
   m.panel(sinkX,1.974,-6.929,2.167,1.613,.061,0xa1acad,fittings10);
   lineLamp(m,sinkX,2.835,-6.912,2.107,.097);
   glassMirror10(m,r,sinkX,1.979,-6.863);
   geomBlocked(m,sinkX,sinkZ,2.181,1.041,0,1.024,'shelf');

   for(let i=0;i<3;i++){
     let x=sinkX+.616+i*.14;
     m.disc(x,1.115,-6.531,.053,.228,i===1?sea:tea,plain,12);
     m.disc(x,1.267,-6.531,.032,.093,gold,metal,10)
   }
   // Ladder rail and folded linen.
   m.pole([right-.59,.923,-1.974],[right-.59,2.599,-1.974],.023,tea,metal,8);
   for(let i=0;i<3;i++){
     m.panel(right-.846,1.621+i*.426,-1.942,.536,.411,.055,i===0?ash:chalk,cloth,.036);
     m.pole([right-1.16,1.821+i*.426,-1.974],[right-.496,1.821+i*.426,-1.974],.019,gold,metal,8)
   }
   cove(m,(right+2.311)*.5,-4.076,right-3.174,5.411,r.clearH-.011);
   wetRoom10(m,r,u,z)
 }



 function suiteFinish(m,r,accent){
   const X=-r.w;
   // Side curtains, padded writing chair, desk lamp and an open journal.
   if(r.ocean){
     for(let i of [-5.964,-.68,5.975]){
       m.panel(X+.332,1.713,i,.38,3.358,.626,0xd0b58f,cloth,.11);
       for(let n=0;n<6;n++)m.panel(X+.462,1.716,i-.249+n*.099,.233,3.369,.097,n%2?0xefe0bf:0xbca786,cloth,.042)
     }
     m.panel(X+.331,3.396,0,.392,.213,13.745,0x805938,timber);
     m.panel(X+2.516,.514,2.317,.641,.126,.707,accent,cloth,.061);
     m.panel(X+2.807,.858,2.317,.177,.692,.713,accent,cloth,.079);
     const u=X+1.371;
     m.disc(u,.952,2.881,.121,.069,0xc8b295,plain,12);
     m.disc(u,1.131,2.881,.119,.297,0x6b9990,plain,15);
     for(let i=0;i<7;i++){
       const a=i*.979,S=u+.156*cos(a),Y=1.498+.212*sin(i*1.482),Z=2.881+.257*sin(a);
       m.pole([u,1.21,2.883],[S,Y,Z],.007,0x60773c,plain,4);
       m.bulb(S,Y,Z,.032,.074,.043,0xfff6cf,plain,[.241,a,.643])
     }
     m.panel(u,1.228,1.237,.097,.721,1.176,iron,metal,.041,[0,0,.12]);
     m.panel(u+.079,1.231,1.237,.033,.641,1.092,0x324548,plain);
     m.panel(u+.109,1.141,1.237,.019,.092,.543,line,light);
     m.panel(u+.227,.947,1.322,.271,.026,.682,tea,metal);
     for(let j=0;j<6;j++)m.panel(u+.124+.033*j,.963,1.316,.017,.014,.673,0x9f8e7a,plain);
     entryMat(m,X+1.943,2.191,2.839,4.113,'SEA GLASS','#87755b');
     const X0=X+4.093,Z=4.331;
     seat(m,X0,Z,2.211,0x88a59d,PI/2);
     bistro(m,X0+1.221,Z+.223,.537);
     Haven.book(m,X0+1.272,.829,Z+.332,.431,.341,accent,.121);
     pot(m,X0-.021,Z+1.953,.631,false)
   }else{
     // A back-lit shoji alcove is fitted against the party wall. It screens
     // the light source without cutting a window through to another guest.
     const u=X+.151,Z=.933;
     m.panel(u,1.846,Z,.117,2.869,6.973,0xdcc6a0,plain);
     for(let n=-3;n<=3;n++){
       let a=Z+n*.967;
       m.panel(u+.081,1.846,a,.086,2.787,.853,n%2?0xeee0b6:0xf1cf97,cloth);
       m.panel(u+.138,1.838,a,.034,2.792,.024,tea,timber);
       if(n<3)m.panel(u+.149,1.847,a+.479,.133,2.891,.083,0x5a3825,timber);
       for(let j=-3;j<=3;j++){
        m.panel(u+.139,1.847+j*.39,a,.043,.029,.943,0x694930,oak)
       }
     }
     for(let h of [.445,3.247]){
       m.panel(u+.143,h,Z,.242,.124,7.103,0x63402b,oak);
       lineLamp(m,u+.277,h-.053,Z,.091,7.002)
     }
     m.panel(u+.416,.213,Z,.832,.467,7.311,0xa38365,oak,.024);
     geomBlocked(m,u+.416,Z,.832,7.311,0,.489,'seat');
     if(r.plan!=='reading'){
     m.panel(-5.863,.719,3.133,1.618,.166,.629,0x745438,oak,.022);
     Haven.cup(m,-6.232,.81,3.132,0x294740);
     Haven.cup(m,-5.541,.81,3.184,0xb88759);
     m.bulb(-5.926,.994,3.167,.166,.164,.152,0x33483a,plain);
     m.hoop(-6.041,1.037,3.171,.078,.013,copper,metal,'z',12);
     m.pole([-5.832,.991,3.139],[-5.665,1.114,3.151],.037,0x364836,plain,8);
     }
     pot(m,X+1.382,-1.464,.557);
     m.disc(X+1.317,.193,.819,.386,.388,0x8f6846,oak,18);
     m.disc(X+1.317,.596,.819,.293,.438,0xffdb9a,light,18);
     for(let i=0;i<7;i++)m.disc(X+1.317,.392+i*.066,.819,.302,.019,0x865538,oak,18);
     geomBlocked(m,X+1.317,.819,.704,.704,0,.842,'lamp')
   }
   // A pair of loose slippers and a padded bench by the foot of the bed.
   if(r.plan==='twin'){
     for(let k of [-1,1]){
       const x=-2.42+1.176*k;
       m.panel(x,.192,.921,1.163,.367,.658,0x645344,timber,.066);
       m.panel(x,.413,.918,1.207,.159,.702,0xaec2bd,cloth,.073);
       geomBlocked(m,x,.922,1.221,.711,0,.498,'seat')
     }
   }else{
   m.panel(-2.437,.178,.893,2.417,.288,.631,0x725137,oak,.052);
   m.panel(-2.437,.421,.893,2.473,.227,.677,r.ocean?0xc3a984:0x9cb1a1,cloth,.096);
   geomBlocked(m,-2.437,.893,2.477,.68,0,.539,'seat');
   }
   for(let j=0;j<2;j++){
    let x=-4.265-j*.151;
    m.panel(x,.067,.243,.121,.052,.291,0xe2ca9f,cloth,.023);
    m.panel(x,.109,.208,.128,.076,.121,0xf7e9cc,cloth,.033)
   }
 }
 function finishBedlinen(){
   const mark=scene.children.length;
   furnishings.finish();
   // Only materials in the new suites receive these warm bedside bounces.
   const replacements=new Map();
   for(let root of [...scene.children.slice(mark),...linenNodes10])root.traverse(o=>{
     const mat=o.material;
     if(!mat?.isMeshPhongMaterial||!o.geometry.attributes.finishUV)return;
     if(!replacements.has(mat)){
       const cloth=mat.clone(),old=mat.onBeforeCompile;
       cloth.customProgramCacheKey=()=>'resort-woven-9';
       cloth.userData.islandLight=true;
       cloth.onBeforeCompile=(sh,...args)=>{
        old.call(cloth,sh,...args);
        sh.uniforms.linenSlot10=lightTable10;sh.uniforms.linenState=personal10;sh.uniforms.linen9=nightMix;
        sh.vertexShader='varying vec3 linenPos9;\n'+sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n linenPos9=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader='varying vec3 linenPos9;uniform float linen9; uniform vec2 linenState;uniform vec4 linenSlot10;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
          vec3 offset10=linenPos9-linenSlot10.xyz;
          vec2 controls9=abs(offset10.x)<linenSlot10.w&&abs(offset10.z)<7.791&&abs(offset10.y-2.4)<2.574?linenState:vec2(1.,0.);
          float curtains9=1.-.914*controls9.y;
          reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*curtains9*(1.-.68*linen9)+diffuseColor.rgb*vec3(1.,.74,.489)*(.079+controls9.x*(.261+linen9*.366));
          reflectedLight.directDiffuse*=curtains9*(.526-.281*linen9);`)
       };replacements.set(mat,cloth)
     }
     o.material=replacements.get(mat)
   })
 }


 function suite(id,n,x,y,z,bay,structure,floor){
   const ocean=id==='tide',w=ocean?10.643:8.35,h=bay;
   const code=roomNumber10[id][n-1];
   const sw=blinds.value[(ocean?0:24)+n-1];
   const accent=(ocean?[0x266271,0x805e58,0x506854,0x617380,0x2a5164,0x594d67]:[0x6e765a,0x745b4c,0x47675b,0x72524f,0x565e61,0x875952])[(n-1)%6];
   const r={id,n,x,y,z,w,h,code,block:structure.key,floor,room:String(n),ocean,
     label:(ocean?'海镜套房 ':'岩木客舍 ')+code,
     arrival:{x:x+2.641,y,z:z+1.48,yaw:ocean?-1.397:-1.506,mobile:-1.137,pitch:-.085},
     bed:{x:x-2.42,y,z:z+2.153,yaw:0,pitch:-.16},lit:true,closed:false,sw};
   r.plan=planSuite10(r);
   r.clearH=ocean?3.546:3.414;
   if(r.plan==='soaking')r.arrival={x:x+4.948,y,z:z+2.97,yaw:2.243,mobile:2.211,pitch:-.193};
   if(r.plan==='twin')r.arrival={x:x+1.721,y,z:z+3.34,yaw:-.797,mobile:-.711,pitch:-.137};
   if(r.plan==='executive')r.arrival={x:x+2.358,y,z:z+4.698,yaw:-.791,mobile:-.676,pitch:-.103};
   if(r.plan==='reading')r.arrival={x:x+.914,y,z:z+2.017,yaw:-1.632,mobile:-1.318,pitch:-.118};
   hotelIndex[id][n-1]=r;hotelRooms.push(r);
   const shell=lot(r.label+' · 窗景',x,z,y,world9,185,false);
   const m=detail(shell,r.label+' · 室内',36);
   proximity[proximity.length-1].floor=y;
   door(r,shell);r.frame=shell.node;
   const L0=r.clearH;
   loggia10(shell,m,r);
   const curtain=group('窗帘与遮光系统',m.node);
   r.curtains=[-1,1].map(k=>Haven.drape(curtain,(w-.131)*k,.019,6.933,w-.084,L0-.171,0,-k));
   if(ocean)for(let side of [-1,1])for(let k of [-1,1])r.curtains.push(Haven.drape(curtain,(w-.268)*side,.019,6.834*k,6.858,L0-.179,PI/2,k));
   m.panel(0,L0-.071,6.933,w*2,.141,.384,0x7c6747,metal);
   m.panel(0,L0-.027,6.117,w*2,.077,1.729,0xb98c62,oak);
   for(let k of [-1,1])for(let j=0;j<5;j++){
     m.panel(k*(w-.522)-j*.086*k,L0-.072,0,.046,.159,13.708,0xb08d62,oak)
   }
   // Bed, woven throw, a padded headboard, a recessed art print and reading lamps.
   const cx=-2.42,cz=-1.153;
   wall(shell,cx,-2.737,5.432,.379,L0,ocean?0xe7e4de:0xc8b9a3,alabaster10);
   shell.panel(cx,.844,-2.487,5.339,1.669,.211,ocean?0x6c655d:0x724c38,timber);
   shell.panel(cx,1.114,-2.349,3.412,.924,.137,accent,cloth,.064);
   platformBed10(shell,r,cx,cz,accent);
   m.panel(cx,.204,cz+1.298,r.plan==='twin'?3.771:3.087,.028,.057,0xffe2ac,litTrim10);
   m.panel(cx,2.452,-2.449,2.431,1.356,.138,0x886847,metal,.031);
   Marquetry103.hang(m.node,r);
   const lightM=group('套房 · 床头照明',m.node),lam=model(lightM,false);
   r.lighting=lightM;
   lam.panel(cx,1.695,-2.369,5.16,.061,.091,line,light);
   lam.panel(cx,L0-.127,-2.191,5.138,.041,.049,line,light);
   for(let s of [-1,1]){
     lam.panel((w-1.018)*s,L0-.151,0,.036,.023,13.133,line,light);
     const u=cx+s*(r.plan==='twin'?2.476:2.069);
     m.panel(u,.401,-1.916,.776,.652,.816,ocean?0xb9a996:0x896c52,oak,.064);
     m.panel(u,.737,-1.916,.834,.095,.859,bone,stone,.021);
     m.panel(u,.469,-1.502,.664,.03,.033,copper,metal);
     m.disc(u,1.899,-1.901,.099,.271,gold,metal,12);
     m.pole([u,1.893,-1.901],[u,L0,-1.901],.011,tea,metal,6);
     lam.bulb(u,1.674,-1.901,.128,.164,.128,0xffeab2,light);
     geomBlocked(m,u,-1.916,.836,.884,0,.776,'seat');
     if(s===1)Haven.book(m,u,.789,-1.907,.381,.258,0x356665,-.163,.047);
     else{
       m.bulb(u,.909,-1.958,.106,.15,.106,0x2e5d58,plain);
       for(let j=0;j<4;j++){
        const a=TAU*j/4,X=u+.112*sin(a),Z=-1.957+.112*cos(a),Y=1.199+.092*sin(a);
        m.pole([u,.949,-1.952],[X,Y,Z],.005,fern,plain,5);
        m.bulb(X,Y,Z,.053,.049,.052,0xf6d9ae,plain)
       }
     }
   }
   weave10(m,r,cx,cz,accent);
   // Walk-in dressing room and complimentary tea service behind the bed.
   const cabinet=-w+.569;
   const face=ocean?0x926c4f:0x835d3c;
   wall(m,cabinet,-4.762,.988,4.369,3.206,face,oak);
   for(let i=0;i<4;i++){
     const Z=-6.407+i*1.087;
     m.panel(cabinet+.492,1.61,Z,.052,3.202,1.022,ash,oak);
     m.panel(cabinet+.558,1.17,Z+.317,.043,.711,.043,copper,metal)
   }
   const pantry=-3.536;
   wall(m,pantry,-6.477,3.371,.981,.881,0x815338,timber);
   m.panel(pantry,.944,-6.473,3.448,.142,1.041,0xe3d5b8,stone,.031);
   m.panel(pantry,1.996,-6.829,3.434,.092,.471,ash,oak);
   lineLamp(m,pantry,1.917,-6.716,3.226,.033);
   m.panel(pantry+1.042,1.326,-6.461,.588,.682,.636,iron,metal,.071);
   m.panel(pantry+1.042,1.321,-6.125,.487,.282,.054,tea,metal);
   for(let k of [-1,1])Haven.cup(m,pantry-.541+k*.239,1.022,-6.217,k>0?sea:bone);
   ensuite(m,r);
   // Lounge open to the view. Keep both sides and the foot of the bed walkable.
   const sx=w-3.346;
   sitting10(m,r,sx,accent);
   pot(m,w-.871,5.873,.55);
   pot(m,-w+.851,5.89,.591);
   if(ocean){
    m.panel(-w+1.411,.831,2.206,1.019,.169,3.814,0xb48859,oak,.027);
    for(let k of [-1,1])m.panel(-w+1.411,.414,2.206+k*1.714,.994,.861,.212,copper,metal);
    geomBlocked(m,-w+1.411,2.206,1.019,3.814,.01,.897,'counter');
    Haven.book(m,-w+1.264,.922,1.569,.454,.314,fern,.296);
    chair(m,-w+2.518,2.317,-PI/2);
    drop(m,-w+1.393,3.306,L0,1.307,.201)
   }else if(r.plan!=='reading'){
    // A low ash-wood reading alcove in the smaller hillside rooms.
    m.panel(-5.928,.273,3.761,3.033,.531,1.987,0xb48b5f,oak,.071);
    m.panel(-5.93,.571,3.758,2.781,.133,1.881,0xcbb287,cloth,.056);
    for(let k of [-1,1])m.panel(-5.929+k*.738,.683,3.823,.788,.178,.709,accent,cloth,.083);
    geomBlocked(m,-5.93,3.761,3.086,1.992,0,.744,'seat');
    drop(m,-6.678,3.182,L0,1.385,.252)
   }
   suiteFinish(m,r,accent);
   detailing10(m,r,accent);
   ceilingPanels10(m,r);
   ceilingFinish11(shell,m,r,sx,accent,lam);
   lam.end();
   actionAt(r.arrival.x,y,r.arrival.z,2.414,'套房 · 休息与灯光',()=>roomMenu(r),.683,()=>stays(r));
   actionAt(r.bed.x,y,r.bed.z,2.371,'客房 · 休息与灯光',()=>roomMenu(r),.783,()=>stays(r));
   actionAt(x,y,z+5.913,3.761,()=>r.closed?'窗帘 · 拉开':'窗帘 · 合拢',()=>switchRoom(r,'drape'),.42,()=>stays(r));
   actionAt(x+sx,y,z+2.977,1.421,'沙发 · 休息',()=>roomMenu(r),.43,()=>stays(r));
   shell.end();m.end();catalog10(shell.node);sharedDetails10(r,m);
   return r
 }
 function keysAndShades(dt){
   const factor=1.-Math.exp(-7.621*dt);
   let closing=null;
   lightTable10.value.set(0,-2000,0,0);
   for(let r of hotelRooms){
     const mine=stays(r),distance=hypot(P.x-r.x,P.z-r.z+7.192);
     const open=mine&&distance<2.527&&abs(P.y-r.y)<1.944;
     r.door.position.x+=((open?-1.994:0)-r.door.position.x)*(1.-Math.exp(-12.297*dt));
     // The doorway straddles the room boundary. A stay can expire while
     // the character is still on the corridor side of the sliding panel.
     if(!mine&&r.lock.top<r.y+.01&&P.y<r.y+2.926&&P.y+bodyHeight>r.y+.03&&hit(r.lock,P.x,P.z,bodyRadius)){
       closing=r
     }
     r.lock.top=r.y+((mine&&r.door.position.x< -1.399)?.001:2.926);
     const sliding=r.sliding,insideGap=hit(sliding.solid,P.x,P.z,bodyRadius+.067)&&abs(P.y-r.y)<2;
     const normal=mine&&abs(P.y-r.y)<2.144&&hypot(P.x-r.x,P.z-r.z-7.017)<2.271;
     if(insideGap||normal&&P.z>r.z+6.937)r.closed=false;
     const draw=mine&&!r.closed&&(normal||insideGap);
     sliding.door.position.x+=((draw?2.521:0)-sliding.door.position.x)*(1-Math.exp(-13.223*dt));
     sliding.solid.top=r.y+((draw&&sliding.door.position.x>1.817)?.002:3.357);
     if(!mine){r.closed=false;r.lit=true}
     else{
       lightTable10.value.set(r.x,r.y,r.z,r.w+.31);
       personal10.value.copy(r.sw)
     }
     r.sw.x+=((r.lit?1:0)-r.sw.x)*factor;
     r.sw.y+=((r.closed?1:0)-r.sw.y)*factor;
     r.lighting.visible=r.sw.x>.437;
     if(r.rain?.visible){r.rain.visible=mine&&state.time<r.flowUntil;r.rain.position.y=.141*sin(27*state.time)}
     for(let c of r.curtains)c.scale.x=.119+.898*r.sw.y
   }
   const here=closing||roomHere();
   if(here&&!stays(here)){
     visit(here.id);toast('请在前台核对房卡或续住。')
   }
 }


 // Hotels share the guest workflow. The coastal hotel has one panoramic
 // suite per level. The lodge is a low, deep-eaved timber gallery arranged
 // around its bath court, with three rooms facing the garden on each floor.
 // Turned base, a recessed scotia and quarter-round flutes. Keep the shaft
 // plumb and align the brass ring with the fluted wooden sleeve.
 function tideBase103(m,x,z,h,perimeter){
    const pieces=perimeter?24:36,shadow=0x443429,edge=0xb98e55;
    const foot=perimeter?.337:.372;
    const bands=[
       [foot-.027,.001],[foot-.019,.014,shadow],[foot,.039,0xcac4b1,alabaster10],
       [foot,.101,0xded6c3,alabaster10],[foot-.021,.12,0xb1a791,alabaster10],
       [.314,.129,0x7e6648],[.311,.148,shadow],[.321,.152,edge],[.329,.165,gold],
       [.314,.181,edge],[.309,.244,0x785137,oak],
       [.31,.81,0x946140,oak],[.317,.823,shadow],[.322,.835,edge],
       [.323,.849,gold],[.318,.864,edge],[.302,.883,0x675037],[.29,.908,shadow]
    ];
    function p(t,r,y){return [x+r*cos(t),y,z+r*sin(t)]}
    for(let i=0;i<pieces;i++){
       const a=i*2*PI/pieces,b=(i+1)*2*PI/pieces;
       for(let j=1;j<bands.length;j++){
         const [r0,l]=bands[j-1],[r1,u,c,mat=metal]=bands[j];
         m.face(p(a,r0,l),p(a,r1,u),p(b,r1,u),p(b,r0,l),c,mat)
       }
       if(i%2===0)continue;
       // Open grooves at the top and bottom, under the two collars.
       const u=.42*(b-a),A=a-u,B=a+u;
       for(const [s,t,r,q,col] of [[A,a,.309,.32,0xa17957],[a,B,.32,.309,0x896145]]){
          m.face(p(s,r,.178),p(s,r,.819),p(t,q,.819),p(t,q,.178),col,oak)
       }
    }
    if(!perimeter)bodyAt(m.x+x,m.z+z,foot*1.91,foot*1.91,m.y,m.y+.19,'post');
    m.disc(x,h-.231,z,.323,.057,edge,metal,28);
    m.disc(x,h-.115,z,.352,.169,0xa98954,metal,28)
 }
 function lobby(m,id,h){
   if(id==='palm'){cedarLobby10(m);return}
   const tall=id==='tide',front=tall?16.091:14.813,b=tall?24.658:25.661;
   const foyer=detail(m,tall?'海镜 · 迎宾中庭':'岩木 · 围炉前厅',62);
   const bg=tall?'#15474c':'#49362d',col=tall?copper:tea;
   deck(m,0,.158,2*b+2.347,front*2+2.374,0,tall?0xdad9d2:0x947863,tall?alabaster10:oak);
   registerCore10(m,block10[id],1);
   for(let k of [-1,1])windowRun(m,[b*k,-front],[b*k,front],h,0,3.441,aperture11(block10.tide),col);
   storefront(m,-b,b,front,h,[[-18.351,3.468],[0,6.234],[18.351,3.468]],aperture11(block10.tide),col);
   for(let x of [-b,-14.451,-7.774,7.774,14.451,b]){
     for(let z of [-12.302,3.719,front-1.106]){
       post(m,x,z,h,.291,col,tall?metal:timber);
       if(tall)tideBase103(m,x,z,h,abs(x)===b);
       else for(let dy of [.097,.672,h-.222])m.disc(x,dy,z,.343,.171,gold,metal,19)
     }
   }
   arrival10(m,front,h,tall);
   reception10(foyer,true);deskRelief10(foyer);
   const windowSeats103=[];
   wall(foyer,0,-4.321,9.336,.658,h-.461,tall?0xbac6c1:0x746654,tall?alabaster10:cliff10);
   for(let k of [-1,1]){
     for(let i=0;i<10;i++){
       const x=k*(3.112+.144*i);
       foyer.panel(x,h*.482,-3.996,.061,h-.521,.251,i===0?gold:ash,i===0?metal:oak)
     }
     pot(foyer,4.91*k,-2.877,.658);
     seat(foyer,k*11.2,4.683,3.893,tall?0xdac5a3:0xb88961,-k*PI/2);
     seat(foyer,k*8.768,7.438,2.911,tall?sea:0xa75036,PI);
     bistro(foyer,k*9.068,4.972,.818);
     Haven.book(foyer,k*9.021,.829,5.114,.464,.313,blue,-.073);
     actionAt(m.x+k*10.893,m.y,m.z+6.425,1.449,'大堂 · 小憩',()=>seatPause(m.x+k*11.139,m.y+1.274,m.z+4.677,-2.269*k,-.124,tall?'海镜 · 大堂':'岩木 · 茶堂'));
     const deskX=k*18.133;
     cove(foyer,deskX,3.118,10.238,18.628,h-.333);
     for(let z of [-4.11,2.755,10.103]){
       if(tall){
         // Keep the original collision envelopes. The floor contact comes
         // from the three distances baked under the real furniture.
         const X=m.x+deskX,Z=m.z+z;
         windowSeats103.push([deskX,z]);
         bodyAt(X,Z,1.836*.713,1.836*.713,m.y,m.y+.837,'seat',0);
         for(let j of [-1,1]){
           const side=X+1.234*j;
           bodyAt(side,Z,.576,.576,m.y,m.y+1.006,'seat',-90*j);
           // The east centre place belongs to the guest with the cup.
           if(k===1&&j===1&&z===2.755)continue;
           const label=z<0?'白花席':z>6?'晚晴席':'午潮席';
           actionAt(side,m.y,Z+.558,.819,(k>0?'东窗':'西窗')+' · '+label+'落座',()=>{
              seatPause(side,m.y+1.255,Z,-j*PI*.5,-.304,'海镜 · '+label)
           },.316)
         }
       }else{
         bistro(foyer,deskX,z,.713);
         for(let j of [-1,1]){
           chair(foyer,deskX+1.234*j,z,-PI*.5*j);
           Haven.cup(foyer,deskX+.319*j,.828,z-.099,sea)
         }
       }
       drop(foyer,deskX,z,h-.339,tall?3.383:1.942,.241)
     }
     pot(foyer,(tall?22.743:21.901)*k,12.338,.819,false);
     garden(foyer,21.418*k,-10.017,3.781,1.173,.449);
     seat(foyer,k*13.546,-8.912,4.987,tall?0x30696a:0xd2b387);
     sculpture(foyer,k*16.163,-10.681,.023,1.197,tall?gold:0xbecbc3);
   }
   nameplate10(foyer,0,tall?3.019:2.768,-3.901,tall?'海镜':'岩木',tall?'SEA GLASS    /    CONCIERGE':'STONE GARDEN    /    WELCOME',3.386,!tall);
   sign(foyer,0,2.462,-4.674,'客房电梯  →',tall?'ROOMS    /    SKY BAR':'ROOMS    /    ONSEN',3.622,PI,bg);
   for(let k of [-1,1]){
    sign(foyer,k*4.749,2.141,-4.172,'客房电梯  →','LIFT',1.996,-k*PI/2,bg);
    sign(foyer,4.894*k,2.097,-3.746,'电梯','LIFT',1.628,0,bg)
   }
   grandInterior10(foyer,tall,h);
   hotelHall(foyer,tall,h,front);
   if(tall){
     WindowSet103.install(foyer,district,windowSeats103);
     WindowScreens103.install(foyer,district,geomBlocked,restShadow)
   }
   foyer.end()
 }
 function daybeds(m,x,z,n,access=true){
   for(let i=0;i<n;i++){
     let u=x+(i-(n-1)/2)*2.116;
     m.panel(u,.216,z,1.327,.271,2.491,0x74513a,timber,.052);
     m.panel(u,.531,z-.842,1.271,.084,.972,0x806348,oak,.023,[.462,0,0]);
     for(let k of [-1,1]){
       const side=u+.518*k;
       m.pole([side,.344,z-1.17],[side,.674,z-1.086],.036,0x8d7965,pierMat10,9);
       m.pole([side,.358,z-.747],[side,.677,z-1.104],.024,0xbaab86,metal,7);
       m.pole([side-.037,.648,z-1.098],[side+.039,.648,z-1.098],.052,0x79634e,pierMat10,9);
       for(let d of [-1,1])m.panel(side,.071,z+d*.93,.171,.139,.181,0x4f4038,timber,.023)
     }
     m.panel(u,.46,z-1.157,1.104,.271,.086,0x71583e,timber,.024,[.181,0,0]);
     restShadow(m,u,z,1.326,2.486,.007,.674,'seat');
     m.panel(u,.414,z+.384,1.308,.169,1.656,0xe5d9be,cloth,.054);
     m.panel(u,.631,z-.792,1.306,.169,.924,0xe5d7bd,cloth,.062,[.462,0,0]);
     m.panel(u,.869,z-1.045,1.173,.178,.307,0x7eab9d,cloth,.07,[.251,0,0]);
     m.panel(u,.516,z+.731,1.333,.061,.507,sea,cloth,.028);
     geomBlocked(m,u,z,1.384,2.513,0,.672,'seat');
     if(access)actionAt(m.x+u,m.y,m.z+z+1.717,1.262,'日光床 · 躺下',()=>seatPause(m.x+u,m.y+.967,m.z+z-.841,PI,-.083,'日光床 · 休息'),.433)
   }
 }

 // Public pools use continuous first-person motion in their own water plane.
 // Keep the avatar return point on the dry deck, independent of input ticks.
 function enterWater(cx,y,cz,w,d,hot){
   const title=hot?'岩木温泉 · 露天风吕':'海镜 · 天际无边泳池';
   const data={kind:'pool9',title,pad:true,exit:{...P},buttons:[
     ['KeyE','上岸',()=>Trips.leave(true),'main'],
     ['Space','拍照',()=>Trips.snapshot(title)]
   ]};
   let x=cx,z=cz-d*.234,dx=0,dz=0;
   data.tick=(dt,j)=>{
     const yaw=PI+data.pan,k=(hot?1.019:2.143)/max(1,hypot(j.h,j.v)),smooth=1-Math.exp(-5.767*dt);
     const a=k*(cos(yaw)*j.h+sin(yaw)*j.v),b=k*(sin(yaw)*j.h-cos(yaw)*j.v);
     dx+=(a-dx)*smooth;dz+=(b-dz)*smooth;
     x=clamp(x+dx*dt,cx-w*.5+.721,cx+w*.5-.721);
     z=clamp(z+dz*dt,cz-d*.5+.727,cz+d*.5-.727);
     bather9.value.set(x,y,z,.177+min(.82,hypot(dx,dz)*.44));
     Trips.status(title,touchMode?'摇杆移动，拖动画面观景':'WASD 移动 · 空格拍照 · E 上岸')
   };
   data.lens=t=>Trips.camera(x,y+.461+sin(t*2.021)*.029,z,PI+data.pan,-.161+data.tilt,65,.012*sin(t*1.131));
   data.free=()=>bather9.value.set(0,-1e4,0,0);
   Trips.begin(data)
 }


 function waterGarden(m,x,z,w,d,h=.31,spray=0){
   const r=min(w,d)*.244;
   disk(m,x,z,w,d,-.292,h+.287,r,0xbea17a,stone);
   disk(m,x,z,w-.347,d-.347,h-.057,.072,r-.113,sea,poolMat);
   geomBlocked(m,x,z,w,d,-.309,h+.328,'pool');
   path(m,roundLoop(x,z,w-.224,d-.224,r-.087),.036,h-.04,.078,0x9c8658,metal);
   if(!spray)return;
   const jets=group('弧形喷泉',m.node,x,h,z),stream=model(jets,false);
   for(let i=0;i<12;i++){
     let a=i*TAU/12,dx=cos(a),dz=sin(a),n=spray*(.773+.179*cos(3*a)),u=min(w,d)*.386;
     let pts=[];
     for(let j=0;j<=8;j++){
       let t=j/8;
       pts.push([dx*u*(1.-t*.681),n*(4*t*(1.-t))+.009,dz*u*(1.-t*.681)])
     }
     stream.pipe(pts,.031,0x9ddada,tint,5,16);
     stream.pipe(pts,.009,0xcefff8,light,4,14);
     m.disc(x+dx*u,h+.026,z+dz*u,.087,.076,copper,metal,10);
     m.disc(x+dx*u*.291,h+.036,z+dz*u*.291,.157,.024,0xccefe7,light,12)
   }
   stream.end();
   moving.push(t=>jets.scale.y=.949+.123*sin(t*1.355))
 }
 function planter(m,x,z,w,d,height=8,base=-.256){
   if(m.x===-255&&m.z===-308)return islandBed11(m,x,z,w,d,height,base);
   const n=max(1,Math.floor(max(w,d)/5.263)),long=w>d;
   garden(m,x,z,w,d,.389,base,0xc9b288,stone);
   for(let k=0;k<n;k++){
     let X=m.x+x+(long?w*((k+.5)/n-.5):0),Z=m.z+z+(long?0:d*((k+.5)/n-.5));
     wildStone.coconut(X,m.y+base+.265,Z,height*random(.792,1.175),random(0,TAU));
     wildStone.grow(X+.376,m.y+base+.341,Z+.389,1.237,random(0,TAU),.761,k%6,1.033)
   }
 }
 function paver(m,x,z,w,d,y=-.227,c=0xd1bda0,mat=grit){
   deck(m,x,z,w,d,y,c,mat,.068);
   const long=w>d,l=long?w:d;
   for(let k of [-1,1]){
     const X=x+(long?0:w*.459*k),Z=z+(long?d*.459*k:0);
     m.panel(X,y+.004,Z,long?w:.074,.007,long?.074:d,0x967950,metal)
   }
   const n=Math.floor(l/3.293);
   for(let i=1;i<n;i++){
     const u=l*(i/n-.5);
     m.panel(x+(long?u:0),y+.003,z+(long?0:u),long?.019:w,.004,long?d:.019,0x897758,grit)
   }
 }
 function lamppost(m,x,z,angle=0,h=4.171){
   const dx=sin(angle),dz=cos(angle);
   m.disc(x,.039,z,.278,.613,0x674833,basalt,11);
   m.disc(x,h*.48,z,.086,h,iron,metal,10);
   m.disc(x,.391,z,.268,.083,line,light,11);
   m.pole([x,h-.131,z],[x+dx*.816,h+.116,z+dz*.816],.076,iron,metal,8);
   const X=x+dx*.758,Z=z+dz*.758;
   m.disc(X,h+.043,Z,.381,.122,iron,metal,14);
   m.disc(X,h-.029,Z,.332,.066,0xffd58e,light,12);
   halo(m,X,h-.153,Z,2.737,.694);
   Skyline9.lamp(m.x+X,m.y+h,m.z+Z,.81,.18,1.16);
   geomBlocked(m,x,z,.526,.533,-.258,h+.267,'post')
 }
 function wing(m,k){
   const x=k*49.621,z=k===1?-9.469:-22.677,floors=k===1?7:4;
   const g=lot(k===1?'海镜 · 晨光翼':'海镜 · 蓝水翼',m.x+x,m.z+z),d=detail(g,'迎宾 · 开放茶社',54);
   const w=16.417,depth=12.621,h=7.25;
   deck(g,0,0,37.103,29.778,0,0xcab28a,stone);
   storefront(g,-w,w,depth,h,[[0,5.733]],aperture11(block10[k===1?'dawn':'folio']),bronze10);
   for(let side of [-1,1])windowRun(g,[w*side,-13.741],[w*side,depth],h,0,3.137,aperture11(block10[k===1?'dawn':'folio']),brass10);
   registerCore10(g,block10[k===1?'dawn':'folio'],1);
   // A ground-level club room with bookcases, a deep sofa alcove and tea tables.
   wall(g,0,-7.023,17.412,.437,5.212,k>0?0x7b513b:0x5a624e,oak);
   brand(g,0,2.91,-6.617,k>0?'晨光茶室':'蓝水书廊',k>0?'SUNROOM':'LIBRARY LOUNGE',5.137,k>0?'#634938':'#203b3a');
   for(let side of [-1,1]){
      const X=side*8.591;
      for(let j=0;j<2;j++){
        const Z=j===0?-1.454:6.843;
        seat(d,X+side*2.961,Z,3.752,k>0?0xbba48c:0x7c929e,-side*PI/2);
        seat(d,X,Z-2.167,2.918,k>0?0xa68c65:0xd0bc98);
        bistro(d,X,Z,.917);
        Haven.book(d,X+.198,.829,Z-.355,.413,.271,k>0?tea:blue,.322);
        Haven.cup(d,X-.481,.829,Z+.061,sea);drop(d,X,Z,h-.221,1.968,.307);
        actionAt(g.x+X,g.y,g.z+Z+1.413,1.877,k>0?'茶室 · 饮茶':'书廊 · 休憩',()=>seatPause(g.x+X,g.y+1.373,g.z+Z-2.114,PI,-.121,k>0?'晨光茶室':'蓝水书廊'))
      }
      post(g,side*14.682,11.476,h,.253,tea,timber);
      for(let tier=0;tier<5;tier++){
        const U=side*12.563,H=.369+tier*.624;
        d.panel(U,H,-9.299,5.629,.092,1.119,ash,oak);
        for(let j=0;j<21;j++){
          const hh=.3+random(-.018,.173);
          d.panel(U+(j-10)*.243,H+.044+hh*.5,-9.098,.201,hh,.493,[0x3e654f,0x846345,0xd0a978,0x9b5644][Math.floor(random(0,4))],plain)
        }
      }
      geomBlocked(g,side*12.563,-9.234,5.632,1.169,0,3.497,'shelf')
   }
   wingSalon104(d,k);
   wingEntrance10(g,k);
   actionAt(g.x,g.y,g.z+13.376,1.854,'迎宾廊 · 楼层指南',()=>lift(k>0?'dawn':'folio'),.517);
   d.end();g.end()
 }
 function hotelDistrict(){
   const t=lot('海镜大酒店 · 蓝莓酒店区',355,-578);
   lobby(t,'tide',7.25);
   register('tide','海镜大酒店',355,-576,'主楼十八层，二、三层连廊通往晨光翼与蓝水翼。前台后侧有电梯和楼梯。');
   for(let k of [-1,1]){
     wing(t,k);
     // The palms flank a pair of island lagoons and arrival forecourt.
     waterGarden(t,k*27.377,39.237,31.37,23.586,.23,1.967);
     sculpture(t,k*27.377,39.237,.238,2.618,0xc49855);
     paver(t,k*49.621,k>0?27.474:22.137,7.109,k>0?49.783:58.948,-.209);
     paver(t,k*44.973,55.894,80.621,6.761,-.222,0xc0a37b);
     paver(t,k*71.762,1.286,6.285,102.026,-.216,0xd6bc94);
     paver(t,k*25.733,21.601,39.975,5.422,-.225,0xd0b793);
     for(let j=0;j<4;j++){
       let z=27.823+j*11.472;
       if(j>0)lamppost(t,k*5.383,z,k>0?-PI/2:PI/2,4.261);
       if(j!==3)planter(t,k*8.43,z+(j===0?6.013:3.771),3.717,7.816,8.833);
       planter(t,k*60.564,z,8.218,6.634,9.559);
       lamppost(t,k*53.871,z,PI*.5*k)
     }
     for(let v=0;v<5;v++){
       let z=-46.132+v*18.762;
       planter(t,k*81.512,z,9.334,13.363,8.937);
       if(v<3)lamppost(t,k*67.812,z,k*PI/2)
     }
     for(let j=0;j<4;j++){
       let x=k*(11.429+j*16.412);
       if(k>0||j<1)planter(t,x,-34.478,12.137,4.265,8.19)
     }
   }

   rail(t,[-25.633,17.119],[25.662,17.119],1.174,7.25);
   paver(t,0,45.124,9.746,47.729,-.216,0xbdbdb6,alabaster10);
   paver(t,0,-41.421,144.762,6.064,-.218,0xbaa487);
   paver(t,0,-30.279,6.199,21.939,-.209);
   waterGarden(t,0,-53.443,93.067,12.712,.184);
   for(let j=-4;j<=4;j++){
     const X=j*14.793;
     planter(t,X,-64.39,11.061,4.175,10.097);
     lamppost(t,X,-45.249,0)
   }
   gardensAtGate10(t);
   terraceCourt10(t,true);t.end();
   for(let s of tiers)if(s.hotel==='tide')hotelLevels10(s);
   bridgeNetwork10('tide')
 }
 function stoneGarden(){
   const p=lot('岩木温泉旅馆 · 山园',-255,-308);
   lobby(p,'palm',5);cedarEntrance10();
   register('palm','岩木温泉旅馆',-255,-306,'主馆四层露天温泉，西侧杉隐楼十层山景云泉。两座楼二、三层有连廊。');
   paver(p,0,36.231,6.689,31.275,-.216,0xa78966,timber);
   paver(p,0,-33.403,84.601,3.688,-.218,0xb9a17c);
   waterGarden(p,-12.951,-26.111,25.207,9.166,.072);
   for(let k of [-1,1]){
     const X=k*34.84;
     paver(p,X,1.768,4.166,67.342,-.217,0xb7a180);
     paver(p,k*21.378,23.946,29.824,3.953,-.211,0xa3815e);
     paver(p,k*20.395,38.718,36.519,4.816,-.218,0xb4a485);
     for(let j=0;j<5;j++){
       const x=k*(6.961+j*9.466);
       planter(p,x,-40.26,8.237,5.272,random(6.67,8.277))
     }
     waterGarden(p,k*18.431,30.559,21.416,8.534,.113);
     if(k>0)waterGarden(p,k*44.521,-3.354,12.369,33.739,.159);
     for(let i=0;i<6;i++){
       const X=k*(11.306+i*2.807),Z=29.017+1.371*cos(1.911*i);
       const a=random(1.43,2.063),h=random(.516,1.524);
       p.primitive(boulders.geo['stone'+i+'L'],X,.137,Z,a,h,a*.723,0x776c65,basalt,[.13,random(0,PI),.211]);
       wildStone.grow(p.x+X,.773+p.y,p.z+Z-.514,h*.992,random(-PI,PI),.837,i)
     }
     for(let j=0;j<5;j++){
       const z=26.871+j*5.135+.213*sin(j*2.288+k),u=k*(4.198+.273*cos(j*2.412+k));
       p.panel(u,.46,z,.431,1.338,.464,0x69635d,basalt);
       p.panel(u,1.37,z,.528,.564,.542,line,light);
       p.panel(u,1.709,z,.753,.194,.739,0x53493b,timber,.024);
       for(let i of [-1,1])for(let b of [-1,1])p.panel(u+i*.247,1.34,z+.243*b,.036,.691,.036,tea,metal);
       geomBlocked(p,u,z,.552,.56,-.272,2.075,'post');
       halo(p,u,1.343,z,1.646,.663)
     }
     if(k>0)for(let z of [-21.635,-10.719,1.674,14.382,30.443])planter(p,31.042*k,z,3.284,7.233,7.868);
     for(let z of (k<0?[31.881,43.463]:[-26.412,17.687,30.477,43.463]))planter(p,44.121*k,z,8.521,6.273,7.142);
     // Leave the side path on z=23.95, the transverse path on z=38.7,
     // and the edge of both pools clear of the planting.
     for(let z of (k>0?[20.134,34.553,46.732]:[28.931,33.342,45.218]))
       planter(p,(z<21?15.217:z<35?5.966:7.83)*k,z,2.794,4.361,5.279+.712*cos(z));
     planter(p,k*20.399,45.71,16.826,3.851,6.276);
     if(k>0)for(let j=0;j<4;j++)lamppost(p,k*37.507,-22.631+j*18.751,-k*PI/2,3.257)
   }
   // Sheltered low gate with twin stone shoes and an inset timber light slot.
   for(let k of [-1,1]){
     gardenPier11(p,k*3.728,48.414,3.974,-.27);
     p.panel(k*3.728,.136,48.414,.76,.917,.76,0xcac5b6,alabaster10)
   }
   p.panel(0,3.812,48.414,10.983,.421,1.287,0x78674e,oak);
   p.panel(0,4.173,48.414,11.834,.249,2.847,0xe0dace,alabaster10);
   p.panel(0,4.001,49.716,11.732,.123,.071,0x526062,metal);
   for(let i=-8;i<=8;i++)p.panel(i*.654,3.964,48.434,.104,.17,2.634,0xb49a73,oak);
   p.panel(0,3.596,49.125,7.947,.041,.067,0xffe8c6,litTrim10);
   geomBlocked(p,0,48.417,11.843,2.849,3.569,.735,'roof');
   nameplate10(p,0,3.49,49.461,'岩木温泉旅馆','STONE GARDEN   /   ONSEN',3.768,true);
   stonePath11(p);terraceCourt10(p,false);p.end();
   for(let s of tiers)if(s.hotel==='palm')hotelLevels10(s);
   bridgeNetwork10('palm')
 }


 function arcade(m,x,z,n=5){
   const span=3.989,h=3.874,w=n*span;
   for(let i=0;i<=n;i++){
     let x0=x+(i-n/2)*span;
     for(let k of [-1,1]){
       post(m,x0,z+k*1.547,h,.108,0x7c654c,timber,-.257);
       m.pole([x0,h-.921,z+k*1.547],[x0,h-.194,z+k*.762],.063,0x947557,oak,7)
     }
     m.panel(x0,h-.219,z,.199,.281,4.687,0x82654c,oak)
   }
   for(let j=-6;j<=6;j++)m.panel(x,h-.046,z+j*.349,w+.717,.177,.198,ash,oak);
   for(let k of [-1,1])lineLamp(m,x,h-.345,z+k*1.447,w+.071,.054);
   geomBlocked(m,x,z,w+.727,4.613,h-.356,.496,'roof')
 }
 function commons(){
   // Central avenues are assembled by the provincial road network. These
   // four public corners stop before that junction and frame the water views.
   for(let k of [-1,1]){
     const m=lot(k<0?'西港 · 旅客广场':'东港 · 百货广场',0,0);
     const U=k*72,V=k*37;
     for(let [x,z,w,d,c] of [
       [13.973,-457.29,8.533,119.828,0xbb9e75],[13.973,-322.71,8.533,119.828,0xbb9e75],
       [126.688,-457.79,8.311,120.831,0xc2a57e],[126.688,-322.21,8.311,120.831,0xc2a57e],
       [71.969,-513.433,112.743,7.423,0xd6be9a],[70.681,-423.218,120.517,9.353,0xe4cba6],
       [70.697,-358.926,120.691,8.814,0xe0c9ac],[72.17,-280.898,116.354,8.833,0xd7bd96],
       [72.231,-413.372,7.66,31.761,0xdac299],[37.106,-413.328,7.605,31.648,0xc7a478],
       [72.431,-367.114,7.798,31.084,0xc5a47c],[37.129,-366.967,7.734,31.242,0xe5c89d],
       [36.247,-467.758,5.817,84.343,0xc8ad80],[115.687,-471.973,5.763,79.881,0xc4a075],
       [25.582,-315.773,5.789,76.407,0xb69571],[116.749,-318.428,5.781,78.252,0xc6976f],
       [72.41,-346.651,83.36,4.512,0xe5cb9f]
     ])paver(m,x*k,z,w,d,-.227+random(-.007,.006),c);
     for(let [x,z,d] of k<0?[[74,-430.31,8.445],[48,-430.28,8.577],[101,-290.575,15.266],
       [51,-292.618,19.942],[30,-292.668,19.558],[64,-292.615,21.119],[40,-292.711,20.647]]:
       [[68,-430.91,10.211],[95,-430.828,9.747],[75,-289.403,10.739]]){
       paver(m,x*k,z,5.6,d,-.192)
     }
     // Alternate open seating with two covered promenades. Sight lines to the
     // hospital, bank and visitor centre stay unobstructed from each junction.
     for(let Z of [-411.673,-370.124]){
       waterGarden(m,k*54.683,Z,17.196,11.342,.24,1.894);
       sculpture(m,k*54.683,Z,.239,1.611,Z< -390?gold:0x358b82);
       arcade(m,k*99.128,Z,6);
       for(let j=0;j<4;j++){
         let X=k*(91.223+j*5.333);
         garden(m,X,Z-1.059,4.293,.922,.632,-.272,0xae8259,oak);
         seat(m,X,Z+.151,3.268,Z< -390?0xb79871:0xa6a78c,0,-.226);
         actionAt(X+k*(j===0?.727:j===3?-.727:0),1.67,Z+1.391,1.713,'花廊 · 小坐',()=>seatPause(X,2.927,Z+.282,PI,-.083,'港湾花廊'))
       }
       for(let x of [24.843,81.046,116.591])planter(m,k*x,Z,6.557,9.726,8.191)
     }
     paver(m,k*99.143,-411.675,29.852,4.324,-.238,0xcaa777,timber);
     paver(m,k*99.143,-370.125,29.852,4.324,-.238,0xcaa777,timber);
     // Harbor gardens along the seaward promenade.
     waterGarden(m,k*75.327,-492.971,63.611,19.711,.121);
     for(let j=0;j<5;j++){
       const x=k*(51.018+j*12.874),z=-491.838+sin(j*9.6)*3.876;
       m.primitive(boulders.geo['stone'+j+'L'],x,.107,z,2.713,.939+j*.419,2.289,0x837463,basalt,[.14,j*.473,-.246]);
       wildStone.grow(x,m.y+.817+j*.348,z,3.12,random(-PI,PI),.911,j)
     }
     for(let j=0;j<6;j++){
      let x=(23.67+j*17.91)*k;
      planter(m,x,-506.535,12.621,3.721,8.38);
      planter(m,x,-267.348,11.763,5.563,9.516);
      lamppost(m,x,-510.158,PI);lamppost(m,x,-274.721,PI);
      if(j>0)planter(m,x,-478.636,11.621,3.293,7.881)
     }
     for(let j=0;j<4;j++)planter(m,24.628*k,-447.118-j*15.662,7.178,9.016,8.713);
     for(let j=0;j<5;j++){
       for(let Z of [-418.01,-353.734,-286.292]){
        let X=(23.121+j*22.528)*k;
        if(Z===-286.292&&abs(X+64)<5)continue;
        lamppost(m,X,Z,Z===-418.01?PI:0)
       }
       let z=-498.738+j*48.832;
       lamppost(m,k*120.622,z,k*PI/2);
       lamppost(m,k*19.433,z,-k*PI/2)
     }
     for(let Z of [-498.796,-474.647,-450.522,-412.971,-370.011,-333.387,-304.077,-272.815]){
       planter(m,k*133.098,Z,3.373,10.547,8.358)
     }
     // A small garden by the arrivals desk and a south-facing visitor rest area.
     for(let j=0;j<4;j++)planter(m,k*19.443,-344.828+j*15.222,3.106,9.872,6.958);
     for(let j=0;j<3;j++){
       let X=k*(49.247+j*26.468);
       seat(m,X,-271.216,3.012,0xb8996d,PI,-.24);
       actionAt(X,1.67,-272.376,1.438,'候车 · 休息',()=>seatPause(X,2.928,-271.254,0,-.101,'港口 · 候车'))
     }
     const label=k<0?'门诊  ·  服务中心':'鲜市  ·  潮汐商场';
     for(let [Z,back] of [[-402.737,false],[-376.69,true]]){
       const u=k*23.411;
       wall(m,u,Z,5.212,.693,2.519,k<0?sea:iron,metal,-.261,'sign',.041);
       sign(m,u,1.411,Z+(back?-.357:.357),label,k<0?'MEDICAL   /   INFORMATION':'MARKET   /   SHOPPING',4.854,back?PI:0);
       lineLamp(m,u,2.261,Z,5.213,.716)
     }
     m.end()
   }
 }
 function glow(){
   // One depth-tested point batch for all street, canopy and pendant halos.
   const g=new T.BufferGeometry(),a=[],b=[];
   for(let k=0;k<lamps.length;k+=5){
     a.push(lamps[k],lamps[k+1],lamps[k+2]);b.push(lamps[k+3],lamps[k+4])
   }
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));
   g.setAttribute('form',new T.Float32BufferAttribute(b,2));
   const mat=new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     uniforms:{dusk:nightMix,screen9:{value:660}},
     vertexShader:`attribute vec2 form;
       uniform float screen9,dusk;
       varying float intensity;
       void main(){
         vec4 vp=modelViewMatrix*vec4(position,1.);
         gl_Position=projectionMatrix*vp;
         float d=max(1.,-vp.z);
         gl_PointSize=clamp(screen9*form.x/d,1.,144.);
         intensity=form.y*(.061+.819*dusk)*smoothstep(1.,3.,d)*(1.-smoothstep(116.,219.,d));
       }`,
     fragmentShader:`varying float intensity;
       void main(){
         vec2 delta=gl_PointCoord*2.-1.;
         float r=dot(delta,delta);
         if(r>1.)discard;
         float v=exp(-r*7.2)*.44+exp(-r*24.7)*.73;
         gl_FragColor=vec4(1.,.725,.41,v*intensity);
       }`
   });
   const gem=new T.Points(g,mat);gem.name='港湾 · 晚灯';gem.renderOrder=9;world9.add(gem);
   moving.push(()=>mat.uniforms.screen9.value=canv.height*.521)
 }
 const staff=[];
 // Assign the three existing rigs to fixed counters before allocating
 // remaining slots by distance. A bank visit followed by the post office
 // should not move the same teller across the street.
 const deskCast103=new Map([
   ['RECEPTION',0],['PHARMACY',2],['ISLAND BANK',1],['POST OFFICE',2],
   ['SHUTTLE',2],['GUEST SERVICES',0],['LEFT LUGGAGE',1],
   ['MARKET  /  01',0],['FRESH  BAKED',2]
 ]);
 function staffTick(t){
   const nearby=[];
   for(let a of staffAnchors){
     const d=sq(P.x-a.x)+sq(P.z-a.z);
     if(d<sq(21.7)&&abs(a.y-P.y)<3.389)nearby.push({a,d})
   }
   nearby.sort((a,b)=>a.d-b.d);
   // Match the previous shift first. Passing a neighbouring counter should
   // not change the identity of a clerk who remains in view.
   const visible=nearby.slice(0,3);
   const free=new Set([0,1,2]);
   for(const e of visible){
      const old=staff.findIndex(o=>o&&o.anchor===e.a);
      if(old>=0){e.rig=old;free.delete(old)}
   }
   for(const e of visible){
      const idx=deskCast103.get(e.a.desk);
      if(e.rig===undefined&&free.has(idx)){free.delete(idx);e.rig=idx}
   }
   for(let i of free)if(staff[i]){
      staff[i].anchor=null;staff[i].root.visible=false
   }
   for(let {a,d,rig} of visible){
     const i=rig??free.values().next().value;
     free.delete(i);
     let actor=staff[i];
     if(!actor){
       const name=['host','coach','guide'][i];
       actor=typeof Crowd10==='undefined'?makeActor(name,null,'attendant'):Crowd10.reserve103(name);
       world9.add(actor.root);staff[i]=actor
     }
     if(typeof Crowd10!=='undefined')Crowd10.assign103(actor,a.desk);
     if(actor.anchor!==a){
        actor.anchor=a;
        actor.root.userData.desk103=a.desk||'';
        actor.identify?.(1931+staffAnchors.indexOf(a)*17)
     }
     actor.root.position.set(a.x,a.y,a.z);actor.root.visible=true;
     actor.root.rotation.y=clamp(Math.atan2(P.x-a.x,max(1.622,P.z-a.z)),-.486,.486);
     actor.pose(t,0,d<36&&(t+2.41*i)%19.7<1.96,'',0,d<16&&!!state.modal);
     if(typeof Crowd10!=='undefined')Crowd10.attend103(actor,t)
   }
 }

 // Exterior landmarks remain legible from the other shore. The long-range
 // pass uses one opaque mesh per building and no nested glass, typography,
 // shelf stock or upper-floor furniture. The exact collision grid is retained.
 const zones=[];
 const distant=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 distant.name='港湾 · 远景';distant.userData.islandLight=true;
 const silhouette=0x567472;
 function farBuilding(id,m,ox,oy,oz){
   const slab=(x,y,z,w,h,d,col)=>m.panel(x,y+h/2,z,w,h,d,col,distant);
   function bays(x,z,w,d,h,n,step=5,trim=0xd8c7a9,pane=silhouette){
     for(let j=0;j<n;j++){
       slab(x,h+j*step,z,w,step,d,pane);
       slab(x,h+(j+1)*step-.673,z,w+1.487,.692,d+1.783,trim);
       const count=Math.ceil(w/4.46);
       // Keep the rentable suites under their own curtain and light controls.
       if(!(h>0&&(id==='palm'||id==='tide'&&x===0))){
         for(let side of [-1,1])for(let i=0;i<count;i++){
           const px=ox+x+w*((i+.5)/count-.5),py=oy+h+(j+.562)*step;
           const r=hash(Math.round(px*83)+j,Math.round(oz+side*99));
           if(r>.47)Skyline9.lamp(px,py,oz+z+side*d*.505,.43*r+.192,id==='hospital'?.82:.09+.38*r,1.02);
         }
       }
       for(let i=0;i<=count;i++)slab(x+w*(i/count-.5),h+j*step,z+d*.504,.217,step,.323,trim)
     }
   }
   if(id==='hospital'){
     slab(2.982,-.278,0,74.182,.278,40.105,0xdbcdb5);
     bays(-4,-2.377,43.672,30.733,0,1,6.334);
     bays(-4,-2.877,43.672,30.521,6.334,2,4.91,0xd6dccd,0x679495);
     slab(-6.395,16.154,-1.051,13.119,2.554,8.017,0x7e9998);
     slab(-4,5.641,15.291,48.333,.64,7.82,0xe9dfc4);
     slab(-31.027,5.47,2.376,11.128,.571,22.948,0xccd4c7);
     slab(-30.527,.02,5.32,2.487,2.494,5.62,0xefead8);
     bays(26,0,15.917,22.776,0,1,5.471,0xd7d1b7);
     slab(26,5.252,1.51,17.412,.433,27.144,0xe4d7b1)
   }else if(id==='market'){
     slab(7.759,-.282,-.218,61.441,.284,37.726,0xd2c0a5);
     bays(0,-1.31,40.231,30.692,0,1,5.627);
     for(let j=0;j<5;j++){
       let x=-21.146+j*8.49;
       m.panel(x+4.236,7.178,-.8,8.984,.249,34.026,0xb7915e,distant,0,[0,0,.329]);
       slab(x+8.379,5.637,-.824,.131,2.844,33.904,0x819b97)
     }
     slab(.168,4.72,15.201,43.222,.579,4.9,bone);
     bays(27.931,.807,14.737,22.69,0,1,5.269);
     slab(27.78,5.132,.921,16.577,.63,26.28,0xdfc69e)
   }else if(id==='bank'){
     m.disc(0,3.828,0,15.77,7.822,0x536760,distant,32);
     m.disc(0,7.812,0,17.842,.854,0xd1ab70,distant,36);
     m.disc(0,8.481,0,16.723,.547,0x96774a,distant,32);
     for(let i=0;i<27;i++){
        let a=TAU*i/27;
        m.panel(16.334*cos(a),3.951,16.334*sin(a),1.9,7.614,.336,copper,distant,0,[0,-a+.388,0])
     }
   }else if(id==='visitor'){
     slab(3.74,-.278,0,54.973,.276,27.682,0xbba27a);
     slab(4.178,.071,-6.177,49.018,4.357,5.234,0x77543b);
     for(let i=0;i<18;i++){
       let x=-23.732+(i+.5)*3.071;
       const y=6.346+sin((x+2)*.225)*1.111;
       m.panel(x,y,0,3.456,.391,26.178,0x8c6b49,distant,0,[0,0,.239*cos((x+2)*.225)]);
       if(i%3===0)slab(x,0,9.293,.343,y,.387,0x704e36)
     }
   }else if(id==='mall'){
     slab(0,-.273,0,74.409,.273,47.469,0xd4cbbd);
     bays(0,-.526,70.204,41.929,0,3,6.4,0xe1ceb3,0x557979);
     slab(0,18.639,.427,72.837,.812,47.411,0xded1b9);
     slab(0,19.412,.486,19.413,.475,18.984,0x729591);
     slab(0,19.411,-19.864,6.217,4.176,3.112,0xb4ab9b);
     slab(0,5.958,22.123,25.767,.478,6.423,bone);
     for(let k of [-1,1]){
       for(let j=0;j<10;j++)slab(k*(14.091+2.205*j),.033,21.168,.342,18.755,1.607,0xad7e53);
       for(let Z of [-14.56,0,14.56])slab(k*27.454,19.469,Z,9.476,1.073,1.623,0x567552)
     }
   }else if(id==='tide'||id==='palm'){
     farHotel10(m,id,ox,oy,oz)
   }else{
     for(let k of [-1,1]){
       for(let z of [-423.22,-358.93,-280.833,-513.45])slab(70.568*k,-.276,z,119.179,.076,6.971,0xd4ba95);
       for(let z of [-457.297,-322.72])for(let x of [13.976,126.731])slab(x*k,-.276,z,8.237,.072,118.883,0xbaa780);
       for(let z of [-411.67,-370.124]){
         slab(k*54.678,0,z,17.197,.221,11.32,0x4c9298);
         slab(k*99.135,3.742,z,24.867,.227,4.318,0xbc9163);
         for(let j=0;j<6;j++)slab(k*(88.77+j*4.083),-.262,z,.252,4,.288,tea)
       }
       for(let x of [37,72])for(let z of [-413,-367])slab(x*k,-.274,z,7.419,.072,30.763,0xc6a77b);
       slab(k*75.373,-.199,-492.977,63.623,.364,19.719,0x498990)
     }
   }
 }
 function zone(id,x,z,r,build,y=ground){
   const high=group(id+' · 近景',world9),mark=world9.children.length;
   build();
   for(let o of world9.children.slice(mark))high.add(o);
   const far=group(id+' · 轮廓',world9,x,y,z),m=model(far,false);
   farBuilding(id,m,x,y,z);m.end();far.visible=false;
   zones.push({id,x,y,z,r,high,far})
 }
 function cullDistrict(camera,q){
   const p=camera.position;
   for(let a of zones){
     const dx=a.x-p.x,dz=a.z-p.z,dy=(p.y-a.y)*.817;
     const radius=(q===0?.862:q===1?.942:1)*a.r+(a.high.visible?9:0);
     const visible=dx*dx+dy*dy+dz*dz<radius*radius;
     a.high.visible=visible;a.far.visible=!visible
   }
 }


 function init(){
   setFrame();
   zone('hospital',-74,-452,145,clinic);
   zone('market',68,-452,143,grocery);
   zone('bank',-101,-318,122,finance);
   zone('visitor',-51,-318,128,visitor);
   zone('tide',355,-578,272,hotelDistrict);
   zone('palm',-255,-308,221,stoneGarden);
   zone('public',0,0,272,commons);
   zones[zones.length-1].z=-390;
   glow();restShadows();
   borderPlants();
   for(let f of fernSites)nursery.fern(...f);
   fernSites.length=0;
   finishBedlinen();wildStone.flush();setFrame();
   linenCache10.clear();linenNodes10.length=0;roomFinish10.clear();
   detailCallbacks.push((camera,q)=>{
     cullDistrict(camera,q);
     const c=camera.position;
     for(let a of proximity){
       const near=sq(c.x-a.x)+sq(c.z-a.z)+sq(c.y-a.y)<sq(a.d);
       a.root.visible=near&&(a.level===undefined||c.y-a.level>-.3&&c.y-a.level<8.4)&&(a.floor===undefined||c.y-a.floor>-.6&&c.y-a.floor<6.02)
     }
   });
   detailCallbacks.push(Upholstery103.update);
   detailCallbacks.push(WindowSet103.update);
   detailCallbacks.push(renderMirror10);
   Trips.handlers.push((t,dt)=>{
     poolMat.uniforms.tick.value=t;
     for(let run of moving)run(t,dt);
     keysAndShades(dt);staffTick(t)
   })
 }
 init();
 return {sites,visit,lift,enterHotel,roomHere,bed,hotelRooms,allowedAt,
   buildings:tiers,levels:level10,publicRooms:publicRooms10,stairs:flights10,bridges:bridges10,landings:lifts}
})();


partial9.resort=Resort9;
