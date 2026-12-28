// Cloudfall. New geometry, layer-aware floors and local lighting all use x,y,z in metres.
const R8=(()=>{
 const root=new T.Group();root.name='云瀑山 · 双莓岛';scene.add(root);
 let seed8=257153;
 const u=()=>(seed8=Math.imul(seed8,1664525)+1013904223>>>0)/4294967296;
 const rnd=(a=0,b=1)=>a+(b-a)*u();
 const lerp=(a,b,q)=>a+(b-a)*q;
 const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const hash=(a,b)=>{let k=Math.imul(a,0x31bc62f9)^Math.imul(b,0x4b11c67d);k=Math.imul(k^(k>>>16),0x45d9f3b);return ((k^(k>>>14))>>>0)/4294967296};
 const noise=(x,z)=>{let i=Math.floor(x),j=Math.floor(z),a=smooth(i,i+1,x),b=smooth(j,j+1,z);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
 function group(tag,parent=root,x=0,y=0,z=0,angle=0){
  let g=new T.Group();g.name=tag;g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);return g
 }
 function phong(name,c=0xffffff,shine=31,spec=0x323236,extra={}){
  let m=new T.MeshPhongMaterial({color:c,shininess:shine,specular:spec,side:T.DoubleSide,...extra});
  m.name=name;return m
 }
 const plain=phong('温润石灰',0xffffff,23,0x1b1b18,{vertexColors:true});
 const brushed=phong('拉丝钛',0xffffff,89,0x858583,{vertexColors:true});
 const luminous=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});luminous.name='线性照明';
 const softGlass=phong('低反射玻璃',0xffffff,96,0x9cbac6,{vertexColors:true,transparent:true,opacity:.146,depthWrite:false});
 const shadedGlass=phong('深色玻璃',0xffffff,78,0x5b6e72,{vertexColors:true,transparent:true,opacity:.344,depthWrite:false});
 // Continuous triplanar grain; the same surface wraps around bevels and reveals.
 function finish(name,tile,scale,amount=1,relief=.06,shin=27,spec=0x30302b,grain=.6){
  const m=phong(name,0xffffff,shin,spec,{vertexColors:true});
  // Materials with the same lighting model share the shader. All
  // triplanar scale, dye, contrast and relief remain per material.
  const parameters={
    millScale10:{value:new V(...scale.map(k=>Number(k.toFixed(5))))},
    millDye10:{value:new V(Number(grain.toFixed(3)),Number(amount.toFixed(3)),Number(relief.toFixed(4)))}
  };
  const basicFinish10=sh=>{
   Object.assign(sh.uniforms,parameters,{finishTile:{value:tile},detailB:{value:lut}});
   const p='varying vec3 millP,millN;\n';
   sh.vertexShader=p+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    millP=position;millN=normal;`);
   sh.fragmentShader=p+'uniform sampler2D finishTile,detailB;uniform vec3 millScale10,millDye10;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 axes8=pow(abs(normalize(millN)),vec3(5.));axes8/=max(.001,dot(axes8,vec3(1.)));
    vec3 aP=millP*millScale10;
    vec3 aM=texture2D(finishTile,aP.zy).rgb*axes8.x+texture2D(finishTile,aP.xz).rgb*axes8.y+texture2D(finishTile,aP.xy).rgb*axes8.z;
    vec3 aF=texture2D(detailB,(aP.xz+aP.y*vec2(.691,1.057))*3.39).rgb;
    float vL=dot(aM,vec3(.314,.516,.17));
    diffuseColor.rgb*=clamp(mix(vec3(1.),mix(aM,vec3(vL),millDye10.x)*millDye10.y,.78),.21,1.88)*(.966+.068*aF.y);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+(aF-.5)*millDye10.z);
   `)
  };
  m.onBeforeCompile=basicFinish10;
  // A decorator which changes the shader without supplying its own
  // key must not alias the unmodified triplanar shader.
  m.customProgramCacheKey=()=>m.onBeforeCompile===basicFinish10?'surface10/triplanar':name+'finish-r8';
  return m
 }
 const oak=finish('浅梣木',islandTextures.wood,[.256,.9,.59],5.52,.067,32,0x36322c,.39);
 const ipe=finish('防腐木',islandTextures.deck,[.32,.35,.41],4.3,.063,23,0x29221f,.38);
 const travertine=finish('孔洞石',islandTextures.stone,[.282,.33,.282],3.44,.071,52,0x292927,.78);
 const wool=finish('棉麻细纹',islandTextures.fabric,[1.22,1.74,1.21],2.26,.139,16,0x181713,.77);
 const asphalt=typeof Asphalt10!=='undefined'?Asphalt10.material('磨砂路面'):
    finish('磨砂路面',lut,[.526,.526,.526],2,.031,14,0x101312,.98);
 const frameMat=finish('板岩',boulders.paint.crag,[.3,.27,.3],4.22,.22,39,0x323637,.536);
 // R8 panels, bulbs and poles use triplanar finishes, never primitive
 // UVs. Share coincident vertices only when their final position and
 // normal are identical. In particular, preserve hard edges on cylinders.
 function jointMesh(g,bevel=false){
   const pos=g.attributes.position,norm=g.attributes.normal;
   const keys=new Map(),ids=[],p=[],n=[],indices=[];
   for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const u=norm.getX(i),v=norm.getY(i),w=norm.getZ(i);
      const key=bevel?[x,y,z].join():[x,y,z,u,v,w].join();
      if(!keys.has(key)){keys.set(key,p.length/3);p.push(x,y,z);n.push(u,v,w)}
      ids.push(keys.get(key))
   }
   for(const i of g.index.array)indices.push(ids[i]);
   const result=new T.BufferGeometry();
   result.setAttribute('position',new T.Float32BufferAttribute(p,3));
   result.setAttribute('normal',new T.Float32BufferAttribute(n,3));
   result.setIndex(indices);g.dispose();
   return result
 }
 const sphere=jointMesh(new T.SphereGeometry(1,18,12)),smallS=jointMesh(new T.SphereGeometry(1,9,7)),cyls=new Map();
 function cyl(n=16){
  if(!cyls.has(n))cyls.set(n,jointMesh(new T.CylinderGeometry(1,1,1,n,1)));
  return cyls.get(n)
 }
 function draw(parent,geom,mat,name,cast=true){
  let mesh=new T.Mesh(geom,mat);mesh.name=name;mesh.receiveShadow=true;
  mesh.castShadow=cast&&!mat.transparent&&!mat.isMeshBasicMaterial;parent.add(mesh);return mesh
 }
 const color8=new T.Color(),tmp8=new V(),q8=new T.Quaternion(),ev=new T.Euler(),m8=new T.Matrix4(),n8=new T.Matrix3(),pt=new V();
 const qIdentity=new T.Quaternion();
 // Bevels derive their smooth normals analytically from the position.
 const softUnit=jointMesh(new T.BoxGeometry(1,1,1,5,5,5),true);
 function model(parent=group('构件'),cast=true){
  const sets=new Map();
  const get=m=>{
   if(!sets.has(m))sets.set(m,{p:[],n:[],c:[],ix:[]});
   return sets.get(m)
  };
  function vert(b,x,y,z,nx,ny,nz,t){
   b.p.push(x,y,z);b.n.push(nx,ny,nz);b.c.push(t.r,t.g,t.b)
  }
  function primitive(g,x,y,z,w,h,d,c,m=plain,rotation=null,r=0){
   if(!(w>0&&h>0&&d>0))return;
   const b=get(m),start=b.p.length/3,N=g.attributes.normal,p=g.attributes.position,ix=g.index;
   const q=rotation?.isQuaternion?rotation:rotation?q8.setFromEuler(ev.set(...rotation,'YXZ')):qIdentity;
   const tint=color8.set(c);
   m8.compose(tmp8.set(x,y,z),q,pt.set(w,h,d));n8.getNormalMatrix(m8);
   for(let i=0;i<p.count;i++){
    pt.fromBufferAttribute(p,i);
    if(r>0){
     let a=pt.x*w,k=pt.y*h,e=pt.z*d;
     const edge=(a,l)=>{const v=abs(a);return Math.sign(a)*(v>.405?l*.5:v>.205?l*.5-.306*r:l*.5-r)};
     a=edge(pt.x,w);k=edge(pt.y,h);e=edge(pt.z,d);
     const u=clamp(a,r-w*.5,w*.5-r),v=clamp(k,r-h*.5,h*.5-r),f=clamp(e,r-d*.5,d*.5-r);
     tmp8.set(a-u,k-v,e-f).normalize();
     pt.set(u,v,f).addScaledVector(tmp8,r).applyQuaternion(q);tmp8.applyQuaternion(q);
     vert(b,pt.x+x,pt.y+y,pt.z+z,tmp8.x,tmp8.y,tmp8.z,tint);
    }else{
     pt.applyMatrix4(m8);tmp8.fromBufferAttribute(N,i).applyMatrix3(n8).normalize();
     vert(b,pt.x,pt.y,pt.z,tmp8.x,tmp8.y,tmp8.z,tint)
    }
   }
   for(let i=0;i<(ix||p).count;i++)b.ix.push(start+(ix?ix.getX(i):i))
  }
  const panel=(x,y,z,w,h,d,c,m=plain,r=0,rot=null)=>primitive(r?softUnit:boxG,x,y,z,w,h,d,c,m,rot,min(w*.494,h*.494,d*.494,r));
  const bulb=(x,y,z,w,h,d,c,m=plain,rot=null)=>primitive(max(w,h,d)<.124?smallS:sphere,x,y,z,w,h,d,c,m,rot);
  const pole=(a,b,r,c,m=plain,n=12)=>{
    const t=tmp8.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=t.length();
    if(l<1e-6)return;
    primitive(cyl(n),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,r,c,m,q8.setFromUnitVectors(Y,t.normalize()))
  };
  const disc=(x,y,z,r,h,c,m=plain,n=40)=>primitive(cyl(n),x,y,z,r,h,r,c,m);
  function face(a,b,c,d,col,m=plain){
    const store=get(m),id=store.p.length/3,vec=tmp8.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(pt.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize(),t=color8.set(col);
    for(const p of [a,b,c,d])vert(store,p[0],p[1],p[2],vec.x,vec.y,vec.z,t);store.ix.push(id,id+1,id+2,id,id+2,id+3)
  }
  function pipe(p,r,c,m=plain,n=7,steps=0){
   if(p.length<2)return;
   if(p.length===2){pole(...p,r,c,m,n);return}
   const geo=new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new V(...v))),steps||max(12,p.length*2),r,n,false);
   primitive(geo,0,0,0,1,1,1,c,m);geo.dispose()
  }
  function hoop(x,y,z,r,t,c,m=brushed,axis='y',n=36){
   let g=new T.TorusGeometry(r,t,8,n);
   primitive(g,x,y,z,1,1,1,c,m,axis==='y'?[PI/2,0,0]:axis==='x'?[0,PI/2,0]:null);g.dispose()
  }
  function end(){
   for(let [m,b] of sets){
    if(!b.p.length)continue;
    const g=new T.BufferGeometry();
    for(const [key,a] of [['position',b.p],['color',b.c],['normal',b.n]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
    g.setIndex(b.ix);g.computeBoundingSphere();partial9.compress?.(g);draw(parent,g,m,parent.name+' · '+m.name,cast)
   }
   sets.clear();return parent
  }
  return {panel,box:panel,bulb,pole,disc,face,pipe,hoop,primitive,end,parent}
 }
 function canvasTexture(w,h,paint,name='表面图'){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const p=c.getContext('2d');paint(p,w,h);
  const t=new T.CanvasTexture(c);t.name=name;t.colorSpace=T.SRGBColorSpace;t.anisotropy=min(6,ren.capabilities.getMaxAnisotropy());return t
 }
 const paper=signPaper10(),signTexture=paper.texture;
 function printOn(parent,t,x,y,z,w,h,a=0,glow=true,rx=0){
  const m=glow?new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}):phong('纸张',0xffffff,17,0x121212,{map:t,side:T.FrontSide});
  paper.bind(m);
  let card=draw(parent,new T.PlaneGeometry(w,h),m,'面板',false);card.position.set(x,y,z);card.rotation.set(rx,a,0,'YXZ');
  return card
 }
 const plaqueStore=new Map();
 function plaque(parent,x,y,z,title,english,w=2.2,a=0,options={}){
   const height=options.paint&&options.pixels||198;
   const key=JSON.stringify([title,english,options.bg,options.rim,options.ink,options.drawing,height]);
   let tex=plaqueStore.get(key);
   if(!tex){
     tex=signTexture(768,height,(p,W,H)=>{
       if(options.paint){options.paint(p,W,H);return}
       p.fillStyle=options.bg||'#173f39';p.fillRect(0,0,W,H);
       p.strokeStyle=options.rim||'#d0b789';p.lineWidth=2;p.strokeRect(9,9,W-18,H-18);
       p.textAlign='center';p.fillStyle=options.ink||'#f7efdc';
       p.font='600 69px "PingFang SC",sans-serif';p.fillText(title,W/2,99,704);
       p.font='500 28px Georgia, "PingFang SC",sans-serif';p.fillStyle=options.rim||'#e7ca91';p.fillText(english,W/2,158,688)
     },title);
     plaqueStore.set(key,tex)
   }
   const card=printOn(parent,tex,x,y,z,w,w*height/768,a);
   card.userData.signRange10=clamp(w*51,83,290)**2;
   card.onBeforeRender=paper.read;
   return card
 }
 function action(x,y,z,r,label,fn,when=()=>true,weight=0){
   let a=game.action(x,y,z,r,label,fn);a.when=when;a.weight=weight;return a
 }
 function floor(x,z,w,d,y,h=.32,a=0){
   bodyAt(x,z,w,d,y-h,y,'slab',a)
 }
 function fence(m,a,b,y,h=1.12,solid=true,metal=0x644932){
  let d=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/2.24);
  if(!n)return;
  if(solid)railBody(a,b,.11,y-.13,y+h+.035);
  for(let j=0;j<=n;j++){
   const x=lerp(a[0],b[0],j/n),z=lerp(a[1],b[1],j/n);
   m.pole([x,y-.08,z],[x,y+h,z],.041,metal,brushed);
   m.disc(x,y+.064,z,.086,.101,metal,brushed,8)
  }
  for(let j=1;j<=4;j++)m.pole([a[0],y+j*h/4,a[1]],[b[0],y+j*h/4,b[1]],j===4?.049:.012,j===4?metal:0xbaa98c,brushed,8)
 }
 const lod=[];
 function visibility(o,x,y,z,r,small=0){
   lod.push({o,x,y,z,r,small});return o
 }
 detailCallbacks.push((camera,q)=>{
   const eye=camera.position;
   for(const a of lod){let r2=(eye.x-a.x)**2+(eye.y-a.y)**2+(eye.z-a.z)**2;const limit=q===0?.79:q===1?.914:1;
    a.o.visible=r2<(a.r*limit)**2&&r2>=(a.small*limit)**2
   }
 });
 return {root,rnd,seed(n){seed8=n>>>0},noise,lerp,smooth,model,group,draw,phong,plain,brushed,luminous,softGlass,shadedGlass,ipe,oak,travertine,wool,asphalt,frameMat,canvasTexture,signTexture,signCache:paper,printOn,plaque,action,floor,fence,visibility,finish,hash}
})();


// Called by the suite as well as R8. The script is assembled in one scope,
// so the first six signs can be registered before the R8 models are built.
function signPaper10(){
 if(signPaper10.pool)return signPaper10.pool;
 const blank=document.createElement('canvas');blank.width=blank.height=1;
 const records=new WeakMap(),live=new Set();
 const light=typeof liteDevice!=='undefined'&&liteDevice;
 const cap=(light?12:20)*1048576;
 const stats={registered:0,nominal:0,painted:0,dropped:0,bytes:0,peak:0,framePaints:0,capacity:cap};
 const clock=()=>performance.now();
 let frame=0,now=0,elapsed=0,far=0,quality=1;
 function drop(r){
   const canvas=r.tex.image;
   live.delete(r);stats.dropped++;stats.bytes-=r.cost;
   r.tex.dispose();r.tex.image=blank;r.tex.needsUpdate=true;
   // Release the backing store too, including on engines that keep a
   // detached canvas alive until the next garbage collection.
   if(canvas!==blank){canvas.width=1;canvas.height=1}
 }
 function prepare(camera,q){
   frame++;now=clock();quality=q;elapsed=0;far=0;stats.framePaints=0;
   const age=light?8700:14700;
   for(const r of live)if(now-r.last>age)drop(r)
 }
 detailCallbacks.push(prepare);
 function room(cost,rank,force){
   while(stats.bytes+cost>cap&&live.size){
     let old=null;
     for(const r of live){
       const cold=r.frame<frame-1;
       if(!force&&!cold&&r.rank*2.5>=rank)continue;
       if(!old||r.frame<old.frame||r.frame===old.frame&&r.rank<old.rank)old=r
     }
     if(!old)return false;
     drop(old)
   }
   return true
 }
 function draw(r,rank,force=false){
   if(r.tex.image===blank){
     const urgent=rank>=88,small=quality===0||light;
     // No task queue: an off-screen or abandoned room never gets drawn
     // after a warp. Visible faces request missing letters again next frame.
     if(!force&&(stats.framePaints>=(small?5:9)||!urgent&&far>=(small?1:2)||
        elapsed>=(urgent?(small?2.1:3.4):.86)))return;
     if(!room(r.cost,rank,force))return;
     const start=clock();
     const sheet=document.createElement('canvas');sheet.width=r.w;sheet.height=r.h;
     const ctx=sheet.getContext('2d');
     if(!ctx){sheet.width=1;sheet.height=1;return}
     r.paint(ctx,r.w,r.h);
     // The back of a two-sided directory can bind the 1×1 placeholder
     // before the other face requests its text. WebGL2 storage is immutable
     // once bound. Release it before switching to the full-size canvas.
     r.tex.dispose();r.tex.image=sheet;r.tex.needsUpdate=true;
     live.add(r);stats.bytes+=r.cost;stats.peak=max(stats.peak,stats.bytes);
     stats.painted++;stats.framePaints++;elapsed+=clock()-start;if(!urgent)far++
   }
   r.rank=r.frame===frame?max(rank,r.rank):rank;
   r.last=now;r.frame=frame
 }
 // A material is shared by Object3D.clone(). The hook therefore follows
 // cloned hotel floors without storing callbacks on their original meshes.
 function present(renderer,scene,camera,geometry,object){
   const r=records.get(this.map);if(!r)return;
   if(!camera||!object){draw(r,200,true);return}
   const t=object.matrixWorld.elements,c=camera.matrixWorld.elements;
   const dx=t[12]-c[12],dy=t[13]-c[13],dz=t[14]-c[14];
   // Opaque lettering faces the positive Z side of its local plane.
   // A front-only card seen from behind will not contribute any pixels.
   if(this.side===T.FrontSide&&dx*t[8]+dy*t[9]+dz*t[10]>.0001)return;
   const d=max(.025,dx*dx+dy*dy+dz*dz);
   const width=geometry.parameters?.width||1;
   const size=width*Math.sqrt((t[0]*t[0]+t[1]*t[1]+t[2]*t[2])/d);
   const px=.5*size*abs(camera.projectionMatrix.elements[5])*(renderer?.domElement?.height||900);
   if(px<9&&d>12*12)return;
   // Reserve the quick path for nearby readable signs. The reflection
   // pass must not spend the main camera's entire upload budget.
   const primary=typeof cam==='undefined'||camera===cam;
   // A close directory or tariff needs to be readable on the arrival
   // frame even after a jump from another district with a full cache.
   const immediate=primary&&d<24*24&&r.w===768&&(r.h===552||r.h===384);
   draw(r,primary?(d<14*14?max(94,px):px):min(49,px*.47),immediate)
 }
 function texture(w,h,paint,name='标牌'){
   const tex=new T.CanvasTexture(blank);
   tex.name=name;tex.colorSpace=T.SRGBColorSpace;
   tex.anisotropy=min(6,ren.capabilities.getMaxAnisotropy());
   const cost=w*h*4;stats.nominal+=cost;stats.registered++;
   records.set(tex,{tex,w,h,paint,cost,frame:-1,rank:0,last:0});return tex
 }
 function bind(mat){if(records.has(mat.map))mat.onBeforeRender=present}
 function read(){if(!arguments.length)this.material.onBeforeRender()}
 return signPaper10.pool={texture,bind,read,stats,release(){for(const r of live)drop(r)}}
}
