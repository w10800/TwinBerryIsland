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
 const asphalt=finish('磨砂路面',boulders.paint.grit,[.24,.34,.24],3.8,.11,14,0x101312,.92);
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
 function printOn(parent,t,x,y,z,w,h,a=0,glow=true,rx=0){
  const m=glow?new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}):phong('纸张',0xffffff,17,0x121212,{map:t,side:T.FrontSide});
  let card=draw(parent,new T.PlaneGeometry(w,h),m,'面板',false);card.position.set(x,y,z);card.rotation.set(rx,a,0,'YXZ');
  return card
 }
 const plaqueStore=new Map(),resident=new Set(),dummy=document.createElement('canvas');
 dummy.width=dummy.height=1;
 // Placards now test distance during their parent's visibility pass. A
 // remote street no longer walks its full group hierarchy for each sign.
 let nextSweep=0;
 detailCallbacks.push(()=>{
   const t=state.time;
   if(t<nextSweep&&nextSweep-t<3)return;
   nextSweep=t+2.17;
   for(const record of resident)if(abs(t-record.last)>38){
     record.tex.dispose();record.tex.image=dummy;resident.delete(record)
   }
 });
 function plaque(parent,x,y,z,title,english,w=2.2,a=0,options={}){
   const key=JSON.stringify([title,english,options.bg,options.rim,options.ink,options.drawing]);
   let record=plaqueStore.get(key);
   if(!record){
    const tex=new T.CanvasTexture(dummy);
    tex.colorSpace=T.SRGBColorSpace;tex.name=title;
    tex.anisotropy=min(6,ren.capabilities.getMaxAnisotropy());
    record={tex,last:0};plaqueStore.set(key,record)
   }
   const tex=record.tex;
   const height=options.paint?options.pixels:198;
   const card=printOn(parent,tex,x,y,z,w,w*height/768,a);
   card.userData.signRange10=clamp(w*51,83,290)**2;
   card.onBeforeRender=()=>{
    record.last=state.time;
    if(tex.image!==dummy)return;
    resident.add(record);
    const canvas=document.createElement('canvas'),W=768,H=height;
    canvas.width=W;canvas.height=H;
    const p=canvas.getContext('2d');
    if(options.paint){
       options.paint(p,W,H);
       tex.image=canvas;tex.needsUpdate=true;
       return
    }
    p.fillStyle=options.bg||'#173f39';p.fillRect(0,0,W,H);
    p.strokeStyle=options.rim||'#d0b789';p.lineWidth=2;p.strokeRect(9,9,W-18,H-18);
    p.textAlign='center';p.fillStyle=options.ink||'#f7efdc';
    p.font='600 69px "PingFang SC",sans-serif';p.fillText(title,W/2,99,704);
    p.font='500 28px Georgia, "PingFang SC",sans-serif';p.fillStyle=options.rim||'#e7ca91';p.fillText(english,W/2,158,688)
    tex.image=canvas;tex.needsUpdate=true
   };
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
 return {root,rnd,seed(n){seed8=n>>>0},noise,lerp,smooth,model,group,draw,phong,plain,brushed,luminous,softGlass,shadedGlass,ipe,oak,travertine,wool,asphalt,frameMat,canvasTexture,printOn,plaque,action,floor,fence,visibility,finish,hash}
})();

