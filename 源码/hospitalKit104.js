// Load a shared, indexed Blender form only on its first use. Each assembly has
// a main shape and a close tier. Placement matrices are local to the floor.
const HospitalKit104=(()=>{
 const [forms,recipes]=HospitalAssets104,library=new Map(),cache=new Map(),materials=new Map();
 const parts=id=>{
  if(library.has(id))return library.get(id);
  const [v,f]=forms[id],bytes=str=>Uint8Array.from(atob(str),a=>a.charCodeAt(0));
  const src=bytes(v),idx=bytes(f),view=new DataView(src.buffer),points=[],tri=[];
  for(let i=0;i<src.length;i+=13)points.push([
   ...[0,2,4].map(j=>view.getInt16(i+j,true)*.0001),
   ...[6,7,8].map(j=>view.getInt8(i+j)/127),
   view.getInt16(i+9,true)/8e3,view.getInt16(i+11,true)/8e3]);
  const ids=new DataView(idx.buffer);
  for(let i=0;i<idx.length;i+=2)tri.push(ids.getUint16(i,true));
  library.set(id,[points,tri]);return [points,tri]
 };
 function shape(name,detail,variant){
  const key=name+detail+variant;
  if(cache.has(key))return cache.get(key);
  const p=[],n=[],uv=[],c=[],ix=[],g=new T.BufferGeometry(),color=new T.Color(),v=new T.Vector3(),norm=new T.Vector3();
  const tone={0x208284:0x527d70,0x176064:0x365650,0xa0d2c9:0xeac395,0x79abca:0xcb917c};
  for(const [id,tint,x,y,z,w,h,d,i,j,k,a,trim] of recipes[name][3]){
   if(trim!==detail)continue;
   const [points,indices]=parts(id),index=p.length/3;
   const q=new T.Quaternion(i,j,k,a).normalize();
   color.set(variant&&tone[tint]||tint);
   for(const [u,b,r,nx,ny,nz,s,t] of points){
    v.set(u*w,b*h,r*d).applyQuaternion(q);
    norm.set(nx/w,ny/h,nz/d).applyQuaternion(q).normalize();
    p.push(x+v.x,y+v.y,z+v.z);n.push(norm.x,norm.y,norm.z);uv.push(s,t);
    const ao=.89+.088*Math.max(-1,norm.y)+.03*Math.min(1,y+v.y);
    c.push(color.r*ao,color.g*ao,color.b*ao)
   }
   for(const n of indices)ix.push(index+n)
  }
  if(!p.length){cache.set(key,null);return null}
  for(const [id,v,s] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])g.setAttribute(id,new T.Float32BufferAttribute(v,s));
  g.setIndex(ix);g.computeBoundingSphere();g.name='医院 · '+key;
  g.userData.clinicShared=true;partial9.compress?.(g);
  cache.set(key,g);return g
 }
 function instance(parent,list,variant,quality){
  const groups=new Map(),v=new T.Matrix4();
  for(const e of list){
   if(!groups.has(e.name))groups.set(e.name,[]);
   groups.get(e.name).push(e)
  }
  const visible=[];
  for(const [name,all] of groups)for(let i=0;i<2;i++){
   const geo=shape(name,i,variant);
   if(!geo)continue;
   const mat=finish(i===1||/ct|echo|dr|pc|washer|lamp/.test(name)?'glaze':'soft');
   const mesh=new T.InstancedMesh(geo,mat,all.length);
   mesh.receiveShadow=true;mesh.name=geo.name;parent.add(mesh);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   let last='';
   visible.push((x,z,q)=>{
    const limit=i?[8,12,17][q]:[24,32,42][q],use=[];
    all.forEach((s,j)=>{if((x-s.x)**2+(z-s.z)**2<limit**2)use.push(j)});
    const id='n'+use.join();
    if(last===id)return;last=id;
    mesh.visible=!!use.length;mesh.count=use.length;
    use.forEach((j,k)=>{const s=all[j];mesh.setMatrixAt(k,v.makeRotationY(s.a).setPosition(s.x,s.y,s.z))});
    mesh.instanceMatrix.needsUpdate=true;
    if(mesh.visible)mesh.computeBoundingSphere()
   })
  }
  return (x,z,q)=>{for(const f of visible)f(x,z,q)}
 }
 function finish(key){
  if(materials.has(key))return materials.get(key);
  const settings={soft:[23,0x242824],glaze:[61,0x596466],paint:[28,0x22221e],board:[38,0x252420],glass:[96,0xa6c5d6],metal:[62,0x686862]};
  const [gloss,spec]=settings[key];
  const m=new T.MeshPhongMaterial({vertexColors:true,shininess:gloss,specular:spec});
  m.name='医院 · '+key;
  if(key==='glass'){m.transparent=true;m.opacity=.32;m.depthWrite=false;m.side=T.DoubleSide}
  if(key==='soft'||key==='glaze'){
   const t=R8.canvasTexture(64,64,p=>{
    for(let x=0;x<64;x++)for(let y=0;y<64;y++){
     const b=255-Math.floor((key==='soft'?9:4)*R8.hash(x,y));
     p.fillStyle='rgb('+b+','+b+','+b+')';p.fillRect(x,y,1,1)
    }
   },'医院 · 织纹');
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,6);m.map=t
  }
  // The room fill is proportional to the actual surface tint. No point
  // lights or unbounded changes to the island light count.
  m.onBeforeCompile=s=>{
   s.uniforms.clinicNight=nightMix;
   s.fragmentShader='uniform float clinicNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
     'outgoingLight += diffuseColor.rgb * (0.084 + 0.37 * clinicNight);\n#include <opaque_fragment>')
  };
  m.customProgramCacheKey=()=> 'hospital104.fill2';materials.set(key,m);return m
 }
 // Six original screen-print compositions. The print number comes from
 // wing, room code and wall order; it is independent of the camera or LOD.
 function landscape(p,serial){
  const n=serial|0,k=n%6,sign=(Math.floor(n/6)&1)?-1:1;
  const indigo='#24495b',pine='#335a50',pearl='#fff1ca',red='#b95439';
  const poly=(c,...pts)=>{
   p.fillStyle=c;p.beginPath();
   for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);
   p.closePath();p.fill()
  };
  const oval=(x,y,w,h,a,c)=>{p.beginPath();p.ellipse(x,y,w,h,a,0,Math.PI*2);p.fillStyle=c;p.fill()};
  function line(c,t,...pts){
   p.strokeStyle=c;p.lineWidth=t;p.beginPath();
   for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);p.stroke()
  }
  p.beginPath();p.rect(0,0,384,96);p.clip();
  if(sign<0){p.translate(384,0);p.scale(-1,1)}
  p.fillStyle=['#e6ddbd','#b5d6cd','#cadbe1','#e9bd9b','#c5c4d2','#7793a5'][k];
  p.fillRect(0,0,384,96);
  if(k===0||k===3){
   // Pressed eucalyptus or a twin-berry branch. Each blade has a midrib.
   const berry=k===3;
   for(let j=0;j<3;j++){
    const x=13+j*121+n%13,slope=j===1?-1:1,X=x+(slope<0?112:0);
    const top=18+(n+j*17)%18;
    line(pine,2.4,X-17*slope,101,X+52*slope,57,X+110*slope,top);
    for(let i=0;i<6;i++){
     const a=(i%2?-.973:.182)+(slope<0?Math.PI:0),u=X+(11+16*i)*slope,v=82-(81-top)*(11+16*i)/111;
     const radius=18+(n*i+j)%11;
     oval(u+Math.cos(a)*radius*.69,v+Math.sin(a)*radius*.69,radius,8+(i%3)*1.97,a,
      [pine,berry?'#795849':'#4c8371','#80a17e','#3d7567'][(n+i+j)%4]);
     line('#d5d29f',.93,u,v,u+Math.cos(a)*radius*1.48,v+Math.sin(a)*radius*1.48)
    }
    if(berry){
     for(let i=0;i<4;i++){
      const u=X+slope*(68+i*7),v=47+6*Math.sin(i*2);
      oval(u,v,6.91,7.4,0,i%2?'#a13e36':'#ca5732');oval(u-2,v-2,1.535,1.535,0,pearl)
     }
    }else{
     for(let i=0;i<5;i++)oval(X+slope*76+Math.cos(i*1.257)*7,29+Math.sin(i*1.257)*7,7,3.8,i*1.257,pearl);
     oval(X+slope*76,29,4,4,0,'#bd683c')
    }
   }
  }else{
   const sea=k===5?'#284159':k===4?'#526a83':'#448487';
   const tide=60+n%7;
   p.fillStyle=sea;p.fillRect(0,tide,384,96-tide);
   for(let i=0;i<27;i++){
    const x=(n*11+i*89)%385,y=tide+4+(i*27+n)%35;
    line(i%2?'#accbc3':'#e2d498',1,x,y,x+11+i%14,y)
   }
   if(k===1||k===4){
    if(k===1){
     // Low, wooded sandbar with a red and ivory beacon.
     oval(153,tide+2,126,13,0,'#d6af75');
     for(let i=0;i<22;i++)oval(71+i*8,tide-8+7*Math.sin(i*.61),15,10+i%5,0,i%2?pine:'#518471');
     poly(pearl,113,60,120,16,133,16,140,60);poly(red,116,46,118,34,135,34,137,46);
     poly(indigo,117,18,117,10,136,10,136,18);poly(red,111,10,127,3,142,10);
     line(pearl,3.5,127,12,127,16)
    }else{
     // Volcanic headlands and an isolated rock arch.
     poly('#706a82',0,11,43,19,76,9,121,44,141,66,0,71);
     poly(indigo,0,44,91,34,112,69,0,76);
     poly('#42495f',211,66,224,32,272,22,316,47,335,66,302,67,281,46,251,44,236,68);
     poly('#da8b64',213,49,224,32,272,22,291,33,244,38)
    }
    for(let i=0;i<4;i++)line(indigo,1.4,283+i*19,18+(i%2)*10,291+i*19,21+(i%2)*10,300+i*19,16+(i%2)*10)
   }else{
    const boat=(x,h,b,c)=>{
     poly(c,x-36*h,b,x+47*h,b,x+31*h,b+7*h,x-22*h,b+7*h);
     line(indigo,2,x,b,x,b-53*h);
     poly(pearl,x+3,b-3,x+3,b-51*h,x+37*h,b-3);
     poly(c,x-3,b-5,x-3,b-39*h,x-32*h,b-5)
    };
    if(k===2){
     boat(89,1.082,tide+6,red);boat(259,.816,tide+2,indigo);boat(330,.603,tide+13,'#be863c')
    }else{
     oval(281,23,13,13,0,pearl);oval(276,20,12,12,0,'#7793a5');
     boat(207,1.216,tide+11,'#e89853');
     for(let i=0;i<17;i++)oval((i*31+n)%387,(i*23)%42,1.3,1.3,0,pearl)
    }
   }
  }
 }
 function board(root,rows,small){
  if(!rows.length)return;
  // One atlas per visible floor. Ink and the original landscape panels share
  // the same UV path. Their canvas and material are released on eviction.
  const n=rows.length,nx=Math.ceil(Math.sqrt(n/4)),ny=Math.ceil(n/nx),u=small?256:384,v=u/4;
  const tex=R8.canvasTexture(nx*u,ny*v,p=>{
   rows.forEach(([x,y,z,w,h,a,label,bg,fg,sub],i)=>{
    p.save();p.translate((i%nx)*u,Math.floor(i/nx)*v);p.scale(u/384,v/96);
    p.fillStyle=bg;p.fillRect(0,0,384,96);
    if(label==='~'){
     landscape(p,sub)
    }else{
     p.fillStyle=fg;p.textBaseline='middle';p.textAlign='center';
     p.font='600 '+(sub?44:51)+'px "PingFang SC","Microsoft YaHei",sans-serif';
     p.fillText(label,192,sub?37:50,350);
     if(sub){p.font='600 21px sans-serif';p.fillText(sub,192,76,341)}
    }
    p.restore()
   })
  },'医院 · 导向与海岸画');
  const normal=new T.Vector3(),p=[],nrm=[],uv=[],idx=[];
  rows.forEach(([x,y,z,w,h,a],i)=>{
   const c=Math.cos(a),s=Math.sin(a),du=i%nx,dv=Math.floor(i/nx);
   normal.set(s,0,c);
   for(let [k,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    p.push(x+c*k*w/2,y+j*h/2,z-s*k*w/2);nrm.push(normal.x,0,normal.z);
    uv.push((du+.5+k*.49)/nx,1-(dv+.5-j*.48)/ny)
   }
   idx.push(4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3)
  });
  const g=new T.BufferGeometry();g.setIndex(idx);
  for(const [key,data,d] of [['position',p,3],['normal',nrm,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,d));
  const m=new T.MeshBasicMaterial({map:tex});m.name='医院 · 丝印';m.userData.clinicAtlas=true;
  R8.draw(root,g,m,'楼层导向',false)
 }
 function clear(root){
  root.traverse(o=>{
   if(o.isInstancedMesh)o.dispose();
   if(o.geometry&&!o.geometry.userData.clinicShared)o.geometry.dispose();
   if(o.material?.userData.clinicAtlas){
    const t=o.material.map;t.dispose();t.image.width=t.image.height=1;o.material.dispose()
   }
  });
  root.removeFromParent()
 }
 return {instance,recipes,board,clear,finish,shape}
})();
