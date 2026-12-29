// The lot is the stable address. Floor plans, shop stock, private spaces,
// interaction anchors and collision bodies can change while two visitors play.
const Land9=(()=>{
 const areas={
   house:{prefix:'A',name:'风铃庭院',x:260,z:-903,spacing:50,depth:37,shade:0x28665d,sub:'BELL GARDENS'},
   shop:{prefix:'B',name:'帆影商街',x:270,z:-320,spacing:51,depth:30,shade:0x914e37,sub:'SAILMAKER WALK'},
   factory:{prefix:'C',name:'双莓工坊',x:498,z:-1026,spacing:50,depth:36,shade:0x37516a,sub:'ISLAND WORKS'}
 };
 const root=R8.group('岛民社区 · 庭院、商街与工坊'),y0=1.68,slots=[],ids={},buildings=new Map();
 const {model,brushed,ipe,oak,travertine,luminous,plain}=R8;
 const bodies=model(root,false),garden=model(root,true);
 const lawn=R8.finish('风铃庭院 · 修剪草坪',islandTextures.grass,[.294,.25,.372],4.12,.13,11,0x121813,.69);
 const layouts=()=>typeof Build9==='undefined'?Estate9:Build9;
 const current=id=>Citizen.plots.find(q=>q.id===id);
 const access=p=>!!p&&(p.owner===Citizen.profile.id||p.editor===Citizen.profile.id);
 function createLot(id,kind,a,x,z,f){
   const name=civicSpec.build[kind].name,g=R8.group(a.name+' · '+id,root,x,y0,z,f>0?0:PI);
   g.userData.frontage9={x,z,rx:12,rz:11,angle:f>0?0:PI,low:y0,high:y0+11.7};
   const pos=(u,v,h=0)=>({x:x+u*f,z:z+v*f,y:y0+h});
   const base=pos(0,14.674),site='lot'+id;
   const slot={id,site,kind,x,z,f,group:g,pos,base,a};
   ids[id]=slot;slots.push(slot);
   // Recessed bronze lot markers keep the public approach clear. A garden
   // wall and letterbox are outside the buildable envelope on both sides.
   const d=R8.group('门牌 '+id,g);
   R8.visibility(d,x,y0,z,99);
   const marker=model(d),sx=-11.12,sz=12.358;
   let l=pos(sx,sz);
   garden.panel(l.x,2.23,l.z,3.04,1.34,.43,0x534934,ipe,.042);
   garden.panel(l.x,2.93,l.z,3.21,.094,.59,0xb9995c,brushed,.021);
   bodyAt(l.x,l.z,3.18,.53,1.55,3,'post');
   marker.panel(sx,.643,sz+.227,2.94,1.074,.064,a.shade,plain);
   marker.panel(sx,1.156,sz+.288,2.79,.026,.05,0xffedbb,luminous);
   R8.plaque(d,sx,.661,sz+.268,id+'　'+a.name,a.sub+'   /   '+name,2.87,0,{bg:'#'+a.shade.toString(16)});
   for(let sign of [-1,1]){
     for(let v of [-13.41,13.41]){
       let p=pos(13.41*sign,v);
       marker.disc(13.41*sign,.172,v,.117,.38,0x504b43,brushed,8);
       marker.disc(13.41*sign,.376,v,.115,.038,0xffe6a1,luminous,8);
       recorded.lamps.push([p.x,y0+.4,p.z])
     }
     bodies.panel(x+sign*13.65,y0-.013,z,.103,.083,27.39,0xb79961,brushed);
     bodies.panel(x,y0-.013,z+sign*13.65,27.39,.083,.103,0xb79961,brushed);
     // Slim, warm paving and pieces of shade extend out to the public paths.
     const u=x+sign*15.52,k=pos(0,sign*11.73);
     bodies.panel(u,y0-.052,z,2.8,.132,32.5,0xd3c4ac,travertine);
     R8.floor(u,z,2.8,32.5,y0+.014,.16);
     garden.panel(u,2.341,k.z,.16,1.36,.16,0x4a463f,brushed);
     garden.panel(u,2.98,k.z,.201,.211,.201,0xffdb92,luminous);
     bodyAt(u,k.z,.193,.193,y0,3.12,'post');recorded.lamps.push([u,2.98,k.z])
   }
   bodies.panel(x,y0-.06,z,27.48,.12,27.48,kind==='house'?0x809157:kind==='shop'?0xc5baa7:0xc0bfba,kind==='house'?lawn:travertine);
   R8.floor(x,z,27.48,27.48,y0,.14);
   const drive=a.depth-19,apron=pos(0,13.755+drive/2);
   bodies.panel(apron.x,y0-.062,apron.z,kind==='shop'?30:6.5,.124,drive+.115,0xe0d2b8,travertine);
   R8.floor(apron.x,apron.z,kind==='shop'?30:6.5,drive+.115,y0);
   const lotG=R8.group('待建 · '+id,g);
   slot.empty=lotG;
   const q=model(lotG,false);
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    q.panel(i*4.6,.016,j*4.6,.41,.014,.042,0xebdfc1,plain);
    q.panel(i*4.6,.016,j*4.6,.042,.014,.41,0xebdfc1,plain)
   }
   for(let i of [-1,1]){
    q.panel(i*9.968,.018,0,.041,.014,20.088,0xffefd4);
    q.panel(0,.018,i*9.967,20.088,.014,.041,0xffefd4)
   }
   q.end();marker.end();
   Trips.point(site,id+' · '+a.name,base.x,y0,base.z,f>0?0:PI,.037,'28 × 28 米的'+name+'地块。门前互动可查看用地和设计。',5.74);
   const label=()=>{const r=current(id);return id+' · '+(r?(access(r)?'管理'+name:r.kind==='shop'?'进店选购':r.blueprint?.name||'查看'+name):'设计'+name)};
   // The entrance, its sign and the survey cross are separate stops.
   // A small circle around the cross keeps the empty plot buildable from
   // inside without attaching its prompt to the whole 28 m frontage.
   const parcel=()=>Life9.parcel(id);
   R8.action(base.x,y0,base.z,2.71,label,parcel,undefined,.29).reach10=a=>Interaction10.entrance(a,f);
   R8.action(l.x,y0,l.z+f*.61,2.53,label,parcel).reach10=Interaction10.post;
   R8.action(x,y0,z,2.21,label,parcel,()=>!buildings.has(id),-2).reach10=Interaction10.plot
 }
 setFrame();
 for(const [kind,a] of Object.entries(areas)){
   for(let i=0;i<8;i++){
    const f=i<4?1:-1;
    createLot(a.prefix+'0'+(i+1),kind,a,a.x+(i%4)*a.spacing,a.z-a.depth*f,f)
   }
 }
 bodies.end();garden.end();setFrame();
 function removeBuilt(id){
   const slot=ids[id],old=buildings.get(id);
   if(!old)return;
   for(const destroy of old.undo)destroy();
   for(const action of old.triggers){
     const i=acts.indexOf(action);if(i>=0)acts.splice(i,1);
     if(state.nearest===action){state.nearest=null;const hint=$('action');if(hint)hint.hidden=true}
   }
   old.visitor?.dispose();if(old.guest)pool.push(old.guest);old.unit.dispose();buildings.delete(id);slot.empty.visible=true
 }
 // Geometry below is owned by the disposable lot, never by a saved drawing.
 // The two narrow planting margins lie outside the editable rectangle. No
 // new hard barrier is introduced on either side of a player's doorway.
 function court(slot,p,unit){
   const plan=unit.items?p.blueprint:null,items=plan?.items||[],gates=unit.gates?.specs||[];
   if(plan&&!plan.cells.length&&!items.length)return;
   const lod=new T.LOD(),near=new T.Group(),empty=new T.Group();
   near.name='街沿 · 树庭与到户步道';lod.addLevel(near,0);lod.addLevel(empty,72,.081);unit.root.add(lod);
   const m=model(near,false),seed=slot.x+slot.z*17;
   const walk=(x,z,w,d,h,c)=>m.face([x-w/2,h,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2],[x-w/2,h,z-d/2],c,travertine);
   const ordinal=Number(slot.id.slice(-1)),hand=ordinal%2?1:-1;
   const footprint=plan?new Set(plan.cells.filter(a=>!a.l).map(a=>a.x+','+a.z)):new Set();
   const occupied=(x,z)=>footprint.has(Math.floor(x/2)*2+','+Math.floor(z/2)*2);
   const front=gates.filter(d=>d.nz>0&&d.y<1&&!d.inside).sort((a,b)=>b.z-a.z||abs(a.x)-abs(b.x));
   // A recessed doorway can face an open porch supported by a full
   // cell. Begin its path at the edge of the deck, not the edge of the lot.
   const door=front[0]||gates.filter(d=>d.nz===1&&d.y<1&&d.z>0).sort((a,b)=>b.z-a.z)[0];
   const X=door?.x||0;
   let start=plan?Math.max(1,door?.z??9.9):10.53;
   while(plan&&start<10&&occupied(X,start+.02))start+=2;
   if(slot.kind==='house'){
    for(let side of [-1,1]){
     const v=side<0?11.697:10.867,x=side*(7.017+R8.hash(seed,side)*1.088);
     for(let j=0;j<16;j++){
      const u=x+(j-7.5)*.271,q=v+.433*Math.sin(.59*j+side);
      for(let k=0;k<9;k++){
       const a=k*2.399+j,d=.272+.081*Math.sin(j+a),h=.199+.206*R8.hash(j+seed,k);
       const at=(t,y,w)=>[u+t*d*cos(a)-w*sin(a),.009+h*y,q+t*d*sin(a)+w*cos(a)];
       for(let r of [-1,1])m.face(at(0,0,0),at(.43,.692,r*.051),at(1,.813,0),at(.58,.879,0),r<0?0x577056:0x869955)
      }
     }
    }
   }
   // Shallow inlaid paving. Every tile terminates at grade. Existing lawn,
   // stairs and animated foot traffic own the ground collision, as before.
   const span=13.43-start,rows=Math.ceil(span/.893);
   for(let j=0;j<rows;j++){
     const t=(j+.5)/rows,z=start+span*t,x=X*(1-t*t*(3-2*t));
     for(let i=-1;i<=1;i++){
       const u=x+i*1.021;
       if(plan&&occupied(u,z))continue;
       if(items.some(it=>!it.l&&abs(it.x-u)<1.23&&abs(it.z-z)<1.068))continue;
       walk(u,z,1.008,span/rows-.016,.006,j%3===0?0xd7d2c4:0xe2dccf)
     }
   }
   // A shaded pad leads to each actual bench. The path may run under a
   // table, but never through an outdoor pool or into a raised interior.
   for(const it of items){
     if(it.l||occupied(it.x,it.z)||it.type!=='bench')continue;
     const turned=it.q%2;
     for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
      const a=(turned?j-.5:i),b=turned?i:j-.5,u=it.x+a*.891,v=it.z+b*.891;
      if(occupied(u,v)||items.some(o=>!o.l&&o.type==='pool'&&abs(o.x-u)<3&&abs(o.z-v)<3))continue;
      walk(u,v,.866,.866,.011,j?0xc6baa6:0xcdc1ac)
     }
   }
   for(let s of [-1,1]){
    const u=12.86*s,rows=s===hand?[[-6.38,4.76],[3.65,6.26],[9.136,2.411]]:[[-9.328,3.54],[1.341,3.72],[7.761,4.23]];
    for(let [v,len]of rows){
     if(gates.some(a=>a.y<1&&a.nx===s&&abs(a.x)>10&&abs(a.z-v)<len/2+1.328))continue;
     walk(u,v,1.103,len,.007,0x81745b);
     for(const k of [-1,1])m.panel(u+k*.571,.031,v,.062,.065,len+.051,0xbbb29f,travertine);
     const n=Math.round(len/.503);
     for(let j=0;j<n;j++){
      const h=R8.hash(j+seed,Math.floor(v)),x=u+.382*(h-.5),z=v+len*((j+.5)/n-.5);
      for(let k=0;k<8;k++){
       const a=h*6.283+k*2.398,d=.203+.161*R8.hash(j,k),l=.215+.311*R8.hash(k,seed+j);
       const p=(t,y,sw)=>[x+d*t*cos(a)-sw*sin(a),.009+l*y,z+d*t*sin(a)+sw*cos(a)];
       for(const b of [-1,1])m.face(p(0,0,0),p(.486,.759,b*.069),p(1,.87-.341*h,0),p(.49,.846,0),
         b<0?0x57714f:h>.482?0x839452:0x6b894b)
      }
     }
    }
   }
   m.end();
   if(!plan||!items.length||!unit.boxes.length)return;
   // Pack one shadow / light field for all occupied floors. World-space
   // positions are computed once in this local frame. Only the dusk uniform
   // changes with time. Empty floor holes have no overlay polygons.
   const N=96,data=new Uint8Array(N*N*4*4),scale=N/28,origin=N/2;
   function stamp(level,x,z,w,d,r,channel,power){
     const a=Math.max(0,Math.floor(origin+(x-w-r)*scale)),b=Math.min(N,Math.ceil(origin+(x+w+r)*scale));
     const c=Math.max(0,Math.floor(origin+(z-d-r)*scale)),e=Math.min(N,Math.ceil(origin+(z+d+r)*scale));
     for(let j=c;j<e;j++)for(let i=a;i<b;i++){
       const dx=Math.max(0,abs((i+.5-origin)/scale-x)-w),dz=Math.max(0,abs((j+.5-origin)/scale-z)-d);
       const k=4*(i+(j+N*level)*N)+channel;
       data[k]=Math.max(data[k],255*power*Math.max(0,1-(dx*dx+dz*dz)/(r*r))**2)
     }
   }
   const verts=[],coord=[],indices=[];
   function panel(x,z,w,d,y,level){
    const i=verts.length/3;
    for(const [a,b]of [[-1,1],[1,1],[1,-1],[-1,-1]]){
     const X=x+w*.5*a,Z=z+d*.5*b;
     verts.push(X,y,Z);coord.push((X+14)/28,((Z+14)/28+level)*.25)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
   }
   panel(0,0,27.26,27.26,.017,0);
   for(const [x,z,w,d,r,lo,hi,k]of unit.boxes){
    if(k==='slab'){
     const i=Math.round((hi-.22)/3.6);
     if(w===2&&d===2&&Math.abs(hi-.22-3.6*i)<.001&&plan.cells.some(c=>c.l===i&&c.x+1===x&&c.z+1===z))
      panel(x,z,w,d,hi+.014,i+1);
     continue
    }
    const l=lo<.2?0:Math.round((lo-.22)/3.6)+1,base=l? .22+3.6*(l-1):0;
    if(l>3||lo-base>.167)continue;
    const side=r%180!==0,W=(side?d:w)*.473,D=(side?w:d)*.473;
    stamp(l,x,z,W,D,k==='wall'?.613:.479,0,k==='glass'?.41:.96);
    if(l===1)stamp(0,x,z,W,D,.75,0,.71)
   }
   for(const it of items)if(['lamp','shelf','kitchen','counter'].includes(it.type))
     stamp(it.l+1,it.x,it.z,.034,.034,it.type==='lamp'?2.634:1.961,1,.92);
   for(const d of gates){
    const l=Math.round((d.y-.22)/3.6)+1;
    stamp(l,d.x,d.z,.37,.37,2.2,1,.79);
    if(l===1)stamp(0,d.x,d.z,.48,.48,2.38,1,.72)
   }
   const map=new T.DataTexture(data,N,N*4);map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
   const mat=new T.ShaderMaterial({name:'门廊 · 地面灯影',transparent:true,depthWrite:false,
    uniforms:{field9:{value:map},dusk9:nightMix},vertexShader:`varying vec2 tex9;
     void main(){tex9=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D field9;uniform float dusk9;varying vec2 tex9;
     void main(){
       vec2 v=texture2D(field9,tex9).rg;
       float shade=v.r*.346,light=v.g*dusk9*.281*(1.-.83*v.r);
       gl_FragColor=vec4(mix(vec3(.019,.015,.011),vec3(1.,.637,.317),light/max(.001,light+shade)),light+shade);
       #include <colorspace_fragment>
     }`});
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(coord,2));geo.setIndex(indices);
   const mesh=R8.draw(near,geo,mat,mat.name,false);mesh.renderOrder=-2;
   const dispose=unit.dispose;
   unit.dispose=()=>{map.dispose();mat.dispose();dispose()}
 }
 // Assemble geometry separately from acquiring a live slot. A preview
 // has no interactive lease and never mounts collision into the world.
 function assemble(slot,p,preview=false){
   const plan=p.blueprint?layouts():Estate9;
   const unit=plan.make(slot.group,p,preview);
   court(slot,p,unit);
   return unit
 }
 function mounted(slot,p){
   const unit=assemble(slot,p);
   const undo=[],triggers=[];
   let top=0;
   for(let [u,v,w,d,a,b,h,k='wall'] of unit.boxes){
    let q=slot.pos(u,v);
    undo.push(liveBlock(q.x,q.z,w,d,a+(slot.f>0?0:180),y0+b,y0+h,k));top=max(top,y0+h)
   }
   for(const act of unit.actions){
    const at=slot.pos(act.x,act.z,act.y);
    const trigger=R8.action(at.x,at.y,at.z,act.range||2.18,act.label,()=>Life9.useLot(p.id,act,at),()=>abs(P.y-at.y)<1.23,1.02);
    trigger.reach10=Interaction10.access;
    triggers.push(trigger)
   }
   const link={slot,unit,p,top,undo,triggers,marketing:null,route:null};
   slot.empty.visible=false;if(preview?.slot===slot)unit.root.visible=false;buildings.set(slot.id,link);return link
 }
 function openingPrice(p){
  let k=p.batch?.item||p.product;
  return {...p,displayItem9:k,product:k==='lamp'||k==='soap'?'craft':k,productName:civicSpec.items[k]?.name||'',batch:p.batch&&p.batch.until>Citizen.now()?p.batch:null}
 }
 function sync(){
   const known=new Set(Citizen.plots.map(p=>p.id));let changed=false;
   for(const id of buildings.keys())if(!known.has(id)){removeBuilt(id);changed=true}
   for(let p of Citizen.plots){
    const slot=ids[p.id];if(!slot||slot.kind!==p.kind)continue;
    let b=buildings.get(p.id);
    const signature=[p.owner,p.kind,p.level,p.style,p.designRev,p.blueprint?.v].join('/');
    if(b?.signature!==signature){
     removeBuilt(p.id);b=mounted(slot,p);
     b.signature=signature;changed=true
    }
    b.p=p;b.marketing=openingPrice(p);b.marketing.lit=b.lit!==false;
    b.unit.update(state.time,b.marketing)
   }
   for(let slot of slots){
     const p=buildings.get(slot.id)?.p,spot=bySpot(slot.site);
     spot.name=slot.id+' · '+(p?.blueprint?.name||slot.a.name);
     spot.desc=p?p.name+'的'+civicSpec.build[p.kind].name+' · '+(p.kind==='shop'?(p.stock?'在售 '+civicSpec.items[p.product].name+' × '+p.stock:'今日橱窗'):p.kind==='house'?'私宅与共建请先取得授权':'工坊开放参观，设备由业主操作'):'可设计'+civicSpec.build[slot.kind].name+' · 面积 784 平方米。'
   }
   if(changed)ren.shadowMap.needsUpdate=true;
   const currentRest=Trips.active;
   if(currentRest?.parcel9){
     const v=current(currentRest.parcel9);
     if(!v||v.designRev!==currentRest.rev9||!allowed(P.x,P.y,P.z))Trips.leave(true)
   }
   eject()
 }
 function containing(x,z,pad=0){
   if(x<235-pad||x>675+pad||z>-258+pad||z< -1083-pad)return null;
   for(const b of buildings.values()){
    const a=b.slot;
    if(abs(x-a.x)<14+pad&&abs(z-a.z)<14+pad)return b
   }
   return null
 }
 function allowed(x,y,z){
   const b=containing(x,z);if(!b||y>b.top+.05||y<y0-.35)return true;
   const {slot:a,p}=b;
   if((z-a.z)*a.f>10.24||abs(x-a.x)>12.29||abs(z-a.z)>12.35)return true;
   if(p.kind==='house'||(p.kind==='shop'&&p.blueprint&&y>y0+3.29&&p.blueprint.items.some(v=>v.type==='bed'&&v.l&&y>y0+3.6*v.l-.31)))return access(p);
   return true
 }
 function eject(){
   const b=containing(P.x,P.z);
   if(!b||state.travel==='wing'||P.y>b.top+.11||(!solidAtFoot(P.x,P.z,P.y,bodyRadius,bodyHeight,false)&&allowed(P.x,P.y,P.z)))return;
   const {slot}=b,base=slot.base;
   if(Trips.active?.kind==='gardenRest')Trips.leave(true);
   let placeAt=safeSite(base.x,base.z,y0,false,4,state.peer)||base;
   place(placeAt.x,placeAt.z,slot.f>0?0:PI,-.04,placeAt.y);
   toast('这里的布局或权限已改变，已回到门前。')
 }
 let preview=null;
 function appearance(id,style,level=1){
   endPreview();let slot=ids[id];
   if(!slot)return;
   const existing=buildings.get(id);
   let p={...current(id),id,kind:slot.kind,style,level,name:Citizen.profile.name};
   if(existing)existing.unit.root.visible=false;
   const unit=assemble(slot,p,true);
   slot.empty.visible=false;preview={slot,unit,angle:.47,pitch:.355,range:innerWidth<innerHeight?44:35};
   ren.shadowMap.needsUpdate=true
 }
 function endPreview(){
   if(!preview)return;
   const {slot,unit}=preview,b=buildings.get(slot.id);
   unit.dispose();slot.empty.visible=!b;if(b)b.unit.root.visible=true;
   preview=null;cam.updateProjectionMatrix();ren.shadowMap.needsUpdate=true
 }
 function lens(){
   if(!preview||state.modal!=='preview')return false;
   let {slot:s,angle:a,pitch:h,range:r}=preview;
   const target=new V(s.x,4.3,s.z),v=new V(sin(a)*cos(h)*s.f,sin(h),cos(a)*cos(h)*s.f);
   cam.position.copy(target).addScaledVector(v,r);cam.lookAt(target);
   cam.fov=clamp(51/max(.68,min(1,cam.aspect*.682)),51,72);cam.updateProjectionMatrix();
   // Shift only the camera frustum, never the preview building.
   const horizontal=innerWidth>=760||innerHeight<510&&innerWidth>innerHeight;
   if(horizontal)cam.projectionMatrix.elements[8]=min(.47,361/innerWidth);
   else cam.projectionMatrix.elements[9]=-.298;
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
   cam.updateMatrixWorld();state.localAvatar=false;return true
 }
 function top(x,z){return containing(x,z,5.69)?.top||0}
 function adjust(delta,rise=0,distance=0){
   if(!preview)return;
   preview.angle+=delta;preview.pitch=clamp(preview.pitch+rise,.03,1.31);preview.range=clamp(preview.range+distance,19,65)
 }
 // A shared pair of fully rigged visitors is used for every shop. The
 // path solver works on the actual doorway, display shelves and cashier.
 const pool=[];
 let created=0;
 function visit(b,dt){
   if(b.visitor)return;
   if(b.route===false)return;
   if(!pool.length&&created>=2)return;
   const guest=pool.pop()||makeActor(['guide','ranger'][created++]);
   let plan=b.p.blueprint,unit=b.unit;
   if(!plan){
     plan={items:[{id:'display',type:'shelf',l:0,x:4.209,z:-.341,q:3},
                  {id:'till',type:'counter',l:0,x:0,z:-4.347,q:0}]};
     unit={...unit,actions:[{id:'display',x:2.424,y:.22,z:-.26},{id:'till',x:0,y:.22,z:-2.704}]}
   }
   const npc=Build9.visitor(b.slot.group,unit,plan,()=>{},guest);
   if(!npc.route){b.route=false;pool.push(guest);return}
   b.route=true;b.visitor=npc;b.guest=guest
 }
 function visitorBlock(x,z,y,radius){
   const b=containing(x,z),v=b?.visitor;
   if(!v?.actor?.visible)return false;
   const p=v.rig.position,dx=b.slot.x+b.slot.f*p.x,dz=b.slot.z+b.slot.f*p.z;
   return abs(y-y0-p.y)<1.725&&(x-dx)**2+(z-dz)**2<(radius+.258)**2&&
     (x-dx)**2+(z-dz)**2<(P.x-dx)**2+(P.z-dz)**2
 }
 const localEye=new V(),localPeer=new V();
 function local(p,slot,out){
   return out.set((p.x-slot.x)*slot.f,p.y-y0,(p.z-slot.z)*slot.f)
 }
 game.tick((t,dt)=>{
   for(const [id,b] of buildings){
     const {p,slot,unit,marketing}=b;
     const d2=(P.x-slot.x)**2+(P.z-slot.z)**2;
     unit.root.visible=d2<960*960&&preview?.slot!==slot;
     if(d2<149*149){
       if(marketing.batch&&marketing.batch.until<=Citizen.now())marketing.batch=null;
       unit.update(t,marketing)
     }
     if(unit.gates){
       const peer=state.peer,peerClose=peer&&abs(peer.x-slot.x)<17&&abs(peer.z-slot.z)<17;
       const guest=b.visitor?.actor?.visible&&b.visitor.rig.position;
       if(d2<625||peerClose||guest||unit.gates.active.size){
         unit.gates.tick(dt,d2<625?local(P,slot,localEye):null,peerClose?local(peer,slot,localPeer):null,guest||null)
       }
     }
     if(p.kind!=='shop')continue;
     const storefront=d2<51*51&&p.stock>0&&p.shopOpen!==false&&p.price<=civicSpec.items[p.product]?.price;
     if(!storefront){
        if(b.visitor){b.visitor.dispose();pool.push(b.guest);b.visitor=b.guest=null}
        continue
     }
     visit(b,dt);
     if(b.visitor){
       const pos=b.visitor.rig.position;
       const x=slot.x+pos.x*slot.f,z=slot.z+pos.z*slot.f;
       const held=abs(P.y-y0)<2.06&&(P.x-x)**2+(P.z-z)**2<.625**2;
       b.visitor.update(held?0:min(.145,dt),true)
     }
   }
 });
 Citizen.on(sync);
 partial9.plots={allowed,top,visitorBlock};
 return {root,slots,ids,buildings,areas,assemble,current,access,containing,allowed,appearance,endPreview,lens,adjust,sync,y0,
    get preview(){return preview},get plans(){return layouts()}}
})();
