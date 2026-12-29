// Shared 3-D sales display. One record = one physical counter. Only
// counters within a few steps of the lens are expanded to world locations.
// Prices always come from the same catalogue that validates the sale.
const Shopfront10=(()=>{
 const {items}=civicSpec,all=Object.keys(items),tables=new Map(),squares=new Map();
 const stock=new Map(),root=R8.group('岛上商铺 · 柜面实物',scene);
 const active=[],tmp=new T.Object3D(),eye=new V(),view=new V(),project=new V(),fr=new T.Frustum();
 const hull=new T.Sphere(project,.5),matrix=new T.Matrix4(),nearby=[],cell=(i,j)=>i*8192+j;
 let dirty=true,atlas=null,focus=null,looking=null,drawn=0;
 const specs={
   water:'清凉的随身水瓶',bread:'椰蓉与烘烤面皮',berry:'当季的蓝莓和草莓',milk:'牧场鲜奶',
   coffee:'热手冲',meal:'现做餐盒',juice:'带果粒的气泡饮',cake:'莓果夹心和奶油',
   kit:'徒步与旅行补给',breeze:'白沙蓝条纹 · 试穿免费',orchid:'海棠花瓣与米白棉布 · 试穿免费',
   grove:'细格海松绿 · 试穿免费',lens:'购入后按 Z 使用四倍长焦',sun:'编织帽檐',
   goggles:'浮潜用双目面镜',socks:'山径徒步装备',postcard:'云瀑风景 · 纪念印刷品',shell:'海岸贝饰',
   jam:'双莓鲜果慢煮',lamp:'微光与星图',soap:'海盐压制',tea:'山间花茶',
   glass:'可用于加工的回收材料',wood:'可用于工坊生产',salt:'岛上制盐',oil:'冷榨原料',
   flowers:'当季海岛花束',fish:'码头直送',towel:'棉质织物',loaf:'原麦烘焙',bun:'卷入蓝莓果馅',sunscreen:'海滩随行护理'
 };
 function register(desc){
    const {id,name,x,y,z,a=0,goods}=desc;
    if(tables.has(id))return id;
    if(!id||typeof name!=='string'||![x,y,z,a].every(Number.isFinite)||!goods?.length)
      throw new Error('柜台数据有误 '+id);
    const b={id,name,x,y,z,a,c:cos(a),s:sin(a),goods,points:null,gallery:!!desc.gallery,marketBay:!!desc.marketBay};
    let radius=0;
    for(const row of goods){
       if(!Object.hasOwn(items,row.key)||![row.x,row.y,row.z,row.scale??1,row.turn??0].every(Number.isFinite)||!(row.scale==null||row.scale>0))throw Error('商品位置有误 '+id+'/'+row.key);
       radius=max(radius,hypot(row.x,row.z))
    }
    b.radius=radius;
    tables.set(id,b);
    const k=cell(Math.floor(x/24),Math.floor(z/24));
    let list=squares.get(k);if(!list)squares.set(k,list=[]);
    list.push(b);dirty=true;return id
 }
 // Conservative half widths and swept radii, including the support or tray.
 // Reserve stock goes in the gap, never beyond the current shelf run.
 const spans={water:.076,milk:.099,juice:.146,jam:.14,shell:.214,lamp:.219,glass:.257,
   towel:.287,tea:.265,soap:.271,bun:.197,berry:.227,lens:.323,sun:.313,goggles:.301,
   postcard:.314,loaf:.301,fish:.306,wood:.3,salt:.232,oil:.253,flowers:.233,sunscreen:.249,
   bread:.278,meal:.288,coffee:.21,cake:.239,socks:.265,kit:.254};
 function arrange(b){
    const slots=b.points;
    for(let i=0;i<slots.length;i++){
       const v=slots[i],row=b.goods[i],cloth=!!items[v.key].cloth;
       if(row.boxed){
          const {w,h,d,dx,z}=row.boxed;
          const style=packaging[v.key]??0,dz=z-row.z;
          const dye=new T.Color(tones[(i+style+row.shelf)%tones.length]).multiply(v.spill);
          v.spare={x:v.x+v.c*dx+v.s*dz,y:v.y,z:v.z-v.s*dx+v.c*dz,angle:v.angle,
             style,dye,w,h,d,scale:max(w,d,h)*1.8};
          continue
       }
       const side=cloth?.51:spans[v.key]||.253;
       let left=Infinity,right=Infinity;
       for(let j=0;j<slots.length;j++){
          if(i===j)continue;
          const a=b.goods[j];
          if(abs(row.y-a.y)>.15||abs(row.z-a.z)>.17||abs((a.turn||0)-(row.turn||0))>.04)continue;
          const dx=(a.x-row.x)*cos(row.turn||0)-(a.z-row.z)*sin(row.turn||0);
          if(dx>0)right=min(right,dx*.5);else left=min(left,-dx*.5)
       }
       const depth=(row.packDepth??-.087*v.scale)+.029*v.scale*sin(row.y*13+i*2.78);
       const direction=right===left?(i%2?1:-1):right>left?1:-1;
       const available=min(row.room??min(.488*v.scale,.48),max(left,right));
       // Slots at either end of an undeclared span must face inwards.
       let hand=direction,space=available;
       if(!row.room&&!Number.isFinite(max(left,right))){
          if(!Number.isFinite(min(left,right)))space=min(.293*v.scale,space);
          hand=-direction;space=min(space,min(left,right))
       }
       if((row.turn&&!row.room)||row.pack===false||!v.label)continue;
       // Folded shirts sit below sleeve height. Their clearance uses
       // the hem and hanger base, not the shoulder-to-shoulder width.
       const edge=(cloth?.32:side)*v.scale+.014;
       const k=min(1.19,v.scale*(1.048+.132*cos(row.y*7.21+i*2.03)),(space-edge-.014)/.195);
       if(k<.601)continue;
       const dx=(edge+k*.098)*hand;
       v.spare={x:v.x+dx*v.c+depth*v.s,y:v.y,z:v.z-dx*v.s+depth*v.c,
          scale:k,angle:v.angle,offset:dx};
    }
 }
 function materialize(b){
    if(b.points)return b.points;
    b.points=b.goods.map((row,i)=>{
      const angle=b.a+(row.turn||0),scale=row.scale??1;
      const s=sin(angle),c=cos(angle);
      const x=b.x+b.c*row.x+b.s*row.z,y=b.y+row.y,z=b.z+b.c*row.z-b.s*row.x;
      const tagZ=scale*(row.tagZ??.3),tagY=scale*(row.tagY??0);
      const tilt=row.tagTilt??(tagY<-.025?-.08:row.y>1.63?-.064:row.y>1.17?-.282:-.485);
      // A flat shelf-edge strip is printed by the stocked case. Its
      // touch target is the strip itself, separate from the brass clip.
      const strip=row.edgeCard,inset=strip?strip.z-row.z:tagZ+.031*sin(tilt)+.0028*cos(tilt);
      return {table:b,index:i,key:row.key,scale,angle,s,c,head:row.head??Infinity,spill:spill[row.shelf]||neutral,label:row.label!==false,x,y,z,
        tagZ,tagY,clip:row.clip??(tagY<-.025),tagW:.098,tilt,cardX:x+s*inset,cardZ:z+c*inset,
        cardY:strip?y-strip.drop:y+tagY+.005+.031*cos(tilt)-.0028*sin(tilt),edgeCard:strip,spare:null}
    });
    arrange(b);
    return b.points
 }
 function batch(g,m,title,capacity=24){
    const obj={mesh:null,g,m,title,capacity,owners:[],changed:true};
    const tint=m===paperStock||(!m.isMeshBasicMaterial&&!m.transparent&&m.vertexColors&&m!==cardMetal);
    function build(n){
       const mesh=new T.InstancedMesh(g,m,n);
       mesh.frustumCulled=false;mesh.name=title;mesh.receiveShadow=!m.isMeshBasicMaterial;
       if(tint){
         mesh.setColorAt(0,neutral);
         mesh.instanceColor.setUsage(T.DynamicDrawUsage)
       }
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.visible=false;
       if(obj.mesh){
         mesh.instanceMatrix.array.set(obj.mesh.instanceMatrix.array);
         if(tint)mesh.instanceColor.array.set(obj.mesh.instanceColor.array);
         mesh.count=obj.mesh.count;root.remove(obj.mesh);obj.mesh.dispose()
       }
       obj.capacity=n;obj.changed=true;obj.mesh=mesh;root.add(mesh)
    }
    build(capacity);
    // Stable shelf slots reuse both transforms and illumination. A new
    // view only dirties batches with a changed prefix. Picked samples
    // deliberately have no stable owner and can turn freely every frame.
    obj.add=(mat,owner,dye=neutral)=>{
       const n=obj.mesh.count;
       if(!n)active.push(obj);
       if(owner&&obj.owners[n]===owner){obj.mesh.count++;return}
       obj.owners[n]=owner;obj.changed=true;
       if(obj.mesh.count===obj.capacity)build(obj.capacity*2);
       if(tint)obj.mesh.setColorAt(obj.mesh.count,dye);
       obj.mesh.setMatrixAt(obj.mesh.count++,mat)
    };
    return obj
 }
 // The 98 x 61 mm card is independent of SKU scale, even for garments.
 // A single atlas gives each insert a high-contrast name and sale price.
 let paperStock,inserts;
 function paper(key){
   const cols=4,rows=Math.ceil(all.length/cols);
   if(!atlas){
     atlas=R8.canvasTexture(1280,rows*200,(g,w,h)=>{
       g.textAlign='center';g.textBaseline='middle';
       const font='"PingFang SC","Microsoft Yahei",sans-serif';
       for(let [i,id] of all.entries()){
         const product=items[id];
         g.save();g.translate((i%cols)*320,Math.floor(i/cols)*200);
         g.fillStyle='#fff8e6';g.fillRect(0,0,320,200);
         g.fillStyle='#153a38';g.font='600 49px '+font;
         g.fillText(product.name.replace(' · ',' '),160,53,285);
         g.fillStyle='#bf9d69';g.fillRect(19,91,282,3);
         const price=String(product.price);
         g.fillStyle='#102f32';g.font='bold 87px '+font;
         g.fillText(price,117,143,181);
         g.font='600 38px '+font;g.fillText('岛币',244,148,86);
         g.restore()
       }
     },'实售价签 · 棉纸');
     paperStock=new T.MeshBasicMaterial({map:atlas,toneMapped:false});
     // All labels share a quad. Its per-instance XY offset selects the
     // price in the immutable atlas. The paper itself remains untinted.
     paperStock.customProgramCacheKey=()=>'counter-atlas-v2';
     paperStock.onBeforeCompile=sh=>{
        sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>',`
          #include <color_vertex>
          #if defined(USE_INSTANCING_COLOR) && defined(USE_MAP)
            vMapUv+=instanceColor.xy;
            vColor.xyz=vec3(1.);
          #endif
        `)
     };
     const g=new T.PlaneGeometry(.094,.0575),uv=g.attributes.uv;
     for(let n=0;n<4;n++)uv.setXY(n,(.01+uv.getX(n)*.98)/cols,(.016+uv.getY(n)*.968)/rows);
     inserts=batch(g,paperStock,'实价 · 棉纸',96)
   }
   const index=all.indexOf(key),offset=new T.Color((index%cols)/cols,1-(Math.floor(index/cols)+1)/rows,1);
   return {g:inserts.g,m:paperStock,get mesh(){return inserts.mesh},
      add:(mat,owner)=>inserts.add(mat,owner,offset)}
 }
 const parcels=[],tones=[0xf0d8b2,0xa4dec8,0xadcce7,0xe7bdb1,0xded3aa,0xc3cec9];
 const packaging={
    jam:2,tea:2,salt:2,oil:2,coffee:2,water:2,milk:2,juice:2,
    bread:1,loaf:1,cake:1,meal:1,berry:1,bun:1,
    goggles:3,lens:3,kit:3,glass:3,fish:3,
    socks:4,grove:4,breeze:4,orchid:4,towel:4,
    lamp:5,flowers:5,shell:5,sun:5
 };
 function parcel(style){
    if(!parcels[style]){
       const node=new T.Group(),q=R8.model(node,false);
       Goods10.parcel(q,style);q.end();
       const o=node.children[0];
       parcels[style]=batch(o.geometry,o.material,'同款礼装 · '+style,32)
    }
    return parcels[style]
 }
 const neutral=new T.Color(1,1,1);
 function warm(level){
    // Linear gain for the under-shelf diffuser, including the valance.
    const a=level===4?3.24:level===3?2.78:2.45;
    return new T.Color(a,a*.893,a*.726)
 }
 const spill=[0,1,2,3,4].map(warm);
 const silhouettes=new Map(),spares=new Map();
 function simple(key,filled){
   const cache=filled?spares:silhouettes;
   if(!cache.has(key)){
      const node=new T.Group(),q=R8.model(node,false);
      (filled?Goods10.pack:Goods10.outline)(q,key);
      q.end();
      const o=node.children[0];
      cache.set(key,batch(o.geometry,o.material,(filled?'备货 · ':'陈列 · ')+items[key].name))
   }
   return cache.get(key)
 }
 function product(key){
   if(stock.has(key))return stock.get(key);
   const pour=typeof Pour103!=='undefined'&&Pour103.product(key,batch);
   if(pour){pour.tag=paper(key);stock.set(key,pour);return pour}
   const pastry=typeof Patisserie103!=='undefined'&&Patisserie103.product(key,batch,()=>focus?.item||looking);
   if(pastry){pastry.tag=paper(key);stock.set(key,pastry);return pastry}
   const group=new T.Group(),m=R8.model(group,false);
   const height=Garment10.make(m,key)||Pantry10.make(m,key)||Goods10.make(m,key);
   if(!height)throw Error('缺少实物模型 '+key);
   m.end();
   const detail=group.children.map(o=>batch(o.geometry,o.material,'实物 · '+items[key].name));
   const obj={key,height,detail,tag:paper(key)};stock.set(key,obj);return obj
 }
 let backing,foot,clip,shadow,marker,cardMetal;
 function trim(){
   if(backing)return;
   const metal=cardMetal=R8.phong('香槟金卡座',0xffffff,63,0x5c4932,{vertexColors:true});
   function holder(name,fn){
     const group=new T.Group(),q=R8.model(group,false);
     fn(q);q.end();return batch(group.children[0].geometry,metal,name,96)
   }
   backing=holder('折边卡框',q=>{
     q.panel(0,0,0,.098,.061,.003,0x9d815d);
     q.panel(0,.0298,.0017,.097,.0015,.001,0xdbc392);
     for(let s of [-1,1])q.panel(s*.0482,0,.0016,.0014,.058,.001,0xd1b88a)
   });
   foot=holder('嵌槽座脚',q=>{
     q.panel(0,.002,-.008,.088,.004,.038,0x71614c);
     q.panel(0,.005,-.008,.092,.002,.035,0xb99a69);
     q.panel(0,.007,.002,.089,.004,.004,0xddc6a0);
     q.panel(0,.007,-.004,.089,.004,.004,0xa6895c)
   });
   clip=holder('层板夹',q=>{
      q.panel(0,.046,-.015,.05,.087,.004,0x867358);
      q.panel(0,.088,-.053,.051,.005,.08,0xb0976c)
   });
   const shade=R8.canvasTexture(64,64,g=>{
     const a=g.createRadialGradient(32,32,1,32,32,31.8);
     a.addColorStop(0,'rgba(33,17,6,.63)');a.addColorStop(.57,'rgba(31,21,15,.26)');a.addColorStop(1,'rgba(31,20,13,0)');
     g.fillStyle=a;g.fillRect(0,0,64,64)
   });
   shadow=batch(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),'商品 · 台面阴影',128);
   marker=new T.Mesh(new T.RingGeometry(.274,.283,44).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffcb6f,transparent:true,depthWrite:false,opacity:.9,side:T.DoubleSide}));
   marker.visible=false;root.add(marker)
 }
 // Make each family of counter materials available to the renderer's
 // one-time shader survey, before the first walk up to a physical display.
 // Other meshes are still created only when their stock is within range.
 function prepare(){
   trim();
   for(const k of ['breeze','lamp','coffee','lens'])product(k);
   return [atlas,shadow.m.map]
 }
 let ix=-5000,iz=-5000,viewWarp=-1;
 function gather(x,z){
   const u=Math.floor(x/24),v=Math.floor(z/24);
   if(!dirty&&ix===u&&iz===v)return;
   dirty=false;ix=u;iz=v;nearby.length=0;
   for(let i=u-2;i<=u+2;i++)for(let j=v-2;j<=v+2;j++){
      const rows=squares.get(cell(i,j));if(rows)nearby.push(...rows)
   }
 }
 function matrixAt(x,y,z,a,scale,pitch=0){
    tmp.position.set(x,y,z);tmp.scale.setScalar(scale);
    tmp.rotation.set(pitch,a,0,'YXZ');tmp.updateMatrix();return tmp.matrix
 }
 function render(camera,quality){
   const {x,y,z}=camera.position;
   viewWarp=state.warp;
   gather(x,z);drawn=0;
   if(!nearby.length||y>435){
     root.visible=false;return
   }
   fr.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const radius=quality===0?15:quality===1?20:24;
   const detail=quality===0?4.12:quality===1?4.77:5.46;
   for(const b of active){b.mesh.count=0;b.mesh.visible=false}
   active.length=0;
   let best=null;
   for(const row of nearby){
      const r2=(row.x-x)**2+(row.z-z)**2;
      // Keep the ground floor market visible from the entrance, without
      // opting it into the two-storey retail gallery or its vertical span.
      const range=row.gallery||row.marketBay?radius+12:radius;
      if(abs(row.y-y)>(row.gallery?7.27:5.46)||r2>(range+row.radius)**2)continue;
      for(const v of materialize(row)){
         const dist=(v.x-x)**2+(v.z-z)**2+(v.y-y)**2;
         if(dist>range**2)continue;
         project.set(v.x,v.y+(items[v.key].cloth?.55:.235)*v.scale,v.z);
         hull.radius=(items[v.key].cloth?.784:.562)*v.scale;
         if(dist>4.34&&!fr.intersectsSphere(hull))continue;
         // Let a same-floor display keep the detailed sample across a narrow service aisle.
         const near=quality===2&&abs(row.y+1.62-y)<2.2?row.goods[v.index].detailRange??detail:detail;
         const pick=focus?.item===v,sharp=pick||looking===v||dist<near*near;
         if(!sharp){
            simple(v.key,false).add(matrixAt(v.x,v.y,v.z,v.angle,v.scale),v,v.spill);
            drawn++
         }else{
            if(!backing)trim();
            const obj=product(v.key);
            const twist=pick?focus.pan:0,rise=min(items[v.key].cloth?.037:.064,v.head-(v.y-v.table.y)-obj.height*v.scale);
            const lift=pick?max(0,rise)*R8.smooth(0,.247,focus.age):0;
            const pose=matrixAt(v.x,v.y+lift,v.z,v.angle+twist,v.scale);
            const closeRange=quality===0?1.27:quality===1?2.08:3.12;
            const pieces=obj.display?obj.display(v,pick||looking===v||dist<(closeRange*v.scale)**2):obj.detail;
            for(const mesh of pieces)mesh.add(pose,pick?null:v,v.spill);
            drawn++;
            shadow.add(matrixAt(v.x,v.y+.002,v.z,v.angle,v.scale*(items[v.key].cloth?.664:.624)),v);
            if(looking===v)best=v;
            if(v.label){
               const dy=v.y+v.tagY,x1=v.x+v.s*v.tagZ,z1=v.z+v.c*v.tagZ;
               const h=.005+.031*cos(v.tilt),off=.031*sin(v.tilt);
               backing.add(matrixAt(x1+off*v.s,dy+h,z1+off*v.c,v.angle,1,v.tilt),v);
               foot.add(matrixAt(x1,dy,z1,v.angle,1),v);
               if(v.clip)clip.add(matrixAt(x1,dy,z1,v.angle,1),v);
               obj.tag.add(matrixAt(v.cardX,v.cardY,v.cardZ,v.angle,1,v.tilt),v)
            }
         }
         if(v.spare&&dist<(quality===0?53:131)){
            const a=v.spare;
            if(a.style!==undefined){
               tmp.position.set(a.x,a.y,a.z);tmp.scale.set(a.w,a.h,a.d);
               tmp.rotation.set(0,a.angle,0,'YXZ');tmp.updateMatrix();
               parcel(a.style).add(tmp.matrix,a,a.dye)
            }else simple(v.key,true).add(matrixAt(a.x,a.y,a.z,a.angle,a.scale),a,v.spill);
            if(sharp)shadow.add(matrixAt(a.x,a.y+.002,a.z,a.angle,a.scale*.28),a)
         }
      }
   }
   root.visible=drawn>0;
   if(marker){
      marker.visible=!!best&&!focus;
      if(marker.visible){
        marker.scale.setScalar(best.scale);marker.position.set(best.x,best.y+.009,best.z)
      }
   }
   for(const b of active){
      const mesh=b.mesh;mesh.visible=mesh.count>0;
      if(mesh.count>b.last)b.changed=true;
      b.last=mesh.count;
      if(!b.changed)continue;
      b.changed=false;
      const colors=mesh.instanceColor;
      if(colors){
         colors.clearUpdateRanges?.();colors.addUpdateRange?.(0,3*mesh.count);colors.needsUpdate=true
      }
      const buf=mesh.instanceMatrix;
      buf.clearUpdateRanges?.();buf.addUpdateRange?.(0,16*mesh.count);buf.needsUpdate=true
   }
 }
 if(typeof Patisserie103!=='undefined')Patisserie103.seed(batch);
 if(typeof Pour103!=='undefined')Pour103.seed(batch);
 detailCallbacks.push(render);

 // Pick the actual display in the line of sight. A shelf on another
 // floor or at the back of a different shop cannot win through the wall.
 function direct(v,aim,strict=false){
    const dx=v.x-P.x,dz=v.z-P.z,w=hypot(dx,dz);
    if(w>(strict?3.436:7.25)||abs(P.y-v.table.y)>1.056)return Infinity;
    const h=product(v.key).height*v.scale;
    const x=v.x-eye.x,y=v.y+h*.529-eye.y,z=v.z-eye.z,t=x*aim.x+y*aim.y+z*aim.z;
    const across=(P.x-v.x)*v.s+(P.z-v.z)*v.c;
    let miss=hypot(x-t*aim.x,y-t*aim.y,z-t*aim.z);
    if(strict&&miss>.026&&t>.09){
       // A tap on the card or the neighbouring refill belongs to the same
       // paid SKU. Keep the original centre authoritative in a tight bay.
       if(v.label||v.edgeCard){
          const a=v.cardX-eye.x,b=v.cardY-eye.y,c=v.cardZ-eye.z,d=a*aim.x+b*aim.y+c*aim.z;
          const r=hypot(a-d*aim.x,b-d*aim.y,c-d*aim.z);
          if(r<.07)miss=min(miss,r+.014)
       }
       if(v.spare){
          const p=v.spare,a=p.x-eye.x,b=p.y+(p.h?p.h*.48:.103*p.scale)-eye.y,c=p.z-eye.z,d=a*aim.x+b*aim.y+c*aim.z;
          const r=hypot(a-d*aim.x,b-d*aim.y,c-d*aim.z);
          if(r<(p.h?min(p.h,p.w)*.53:.127*p.scale))miss=min(miss,r+.027)
       }
    }
    if(strict){
       if(t<.09||miss>max(.242,h*.47,.12+min(t,3)*.076)||across<-.641)return Infinity;
    }
    // Glass and operable doors use the same exact segment test as people.
    // End just before the sample so its own counter doesn't hide it.
    const endY=v.y+h*.49,shrink=Math.min(.027,.034/Math.max(.001,w));
    if(!Interaction10.clear(P.x,P.y+1.59,P.z,v.x-dx*shrink,endY,v.z-dz*shrink,true))return Infinity;
    return miss+max(-t,0)*1.3+w*(strict?.048:.28)+(across<-.084?.268:0)
 }
 let chosen=null;
 const target={x:0,y:0,z:0,range:3.5,weight:1.13,label:'',reach10:()=>{
    if(!chosen||viewWarp!==state.warp||state.ride||state.travel||state.airborne||state.modal)return false;
    return aimAt(cam)===chosen
 },fn:()=>{
    if(!chosen||abs(chosen.table.y-P.y)>1.112)return;
    browse(chosen.table.id,chosen.index)
 }};
 function aimAt(camera,mouseX=0,mouseY=0){
    if(viewWarp!==state.warp)return null;
    eye.copy(camera.position);
    // Do not resolve a target using a camera frame from before a warp.
    if(hypot(eye.x-P.x,eye.z-P.z)>6.11||abs(eye.y-(P.y+1.63))>4.16)return null;
    view.set(mouseX,mouseY,.5).unproject(camera).sub(eye).normalize();
    gather(P.x,P.z);
    let closest=null,score=Infinity;
    for(const b of nearby){
      if(abs(b.y-P.y)>1.056||hypot(b.x-P.x,b.z-P.z)>b.radius+3.481)continue;
      for(const v of materialize(b)){
        const cost=direct(v,view,true);
        if(cost<score){closest=v;score=cost}
      }
    }
    return closest
 }
 function point(){
    chosen=looking=null;
    if(Trips.active||state.travel||state.ride||state.airborne||state.boat||state.swim||state.modal||dialogueNPC)return null;
    const v=aimAt(cam);if(!v)return null;
    const item=items[v.key];
    chosen=looking=v;
    target.x=v.x;target.z=v.z;target.y=P.y;
    target.label=item.name+'　·　'+item.price+' 岛币';
    return target
 }
 function activate(x,y){
    if(focus||state.travel||state.ride||state.modal||state.boat||state.airborne||state.swim||dialogueNPC||Trips.active)return false;
    const item=aimAt(cam,x,y);
    if(!item)return false;
    return browse(item.table.id,item.index)
 }
 const inside=v=>abs(P.y-v.table.y)<1.132&&hypot(v.x-P.x,v.z-P.z)<=7.25;
 function browse(id,wanted){
   const loc=tables.get(id);if(!loc||state.travel||state.boat||state.ride||state.airborne||state.swim)return false;
   const entries=materialize(loc);
   cam.getWorldDirection(view);eye.copy(cam.position);
   const list=entries.filter(v=>inside(v)&&Number.isFinite(direct(v,view)));
   if(!list.length){toast('请走近柜台再挑选。',1.8);return false}
   let item=null,best=Infinity;
   for(const v of list){
     const bias=v.index===wanted?-500:v.key===wanted?-100:0;
     const score=direct(v,view)+bias;
     if(score<best){best=score;item=v}
   }
   if(!item)return false;
   const session={kind:'retail10',title:loc.name,busy:false,quantity:1,age:0,pan:0,tilt:0,item,table:loc};
   const names=new Set(),unique=list.filter(p=>!names.has(p.key)&&names.add(p.key));
   const stock=()=>Citizen.profile.inventory[session.item.key]||0;
   const spec=()=>items[session.item.key];
   let stamp='',last=-2,paidUntil=-1,error='';
   function instructions(){
      const it=spec(),p=session.quantity,k=session.item.key;
      const body=[specs[k],it.energy?'精力 +'+it.energy:'',it.hunger?'饱腹 +'+it.hunger:''].filter(Boolean).join('　');
      const cue=session.busy?'正在结算…':error||(session.t<paidUntil?'已放进背包':body);
      const descriptor=it.name+'　'+it.price+' 岛币 × '+p;
      const stateKey=[descriptor,stock(),Citizen.profile.cash,cue].join('/');
      if(stateKey!==stamp){
         stamp=stateKey;
         $('experience').dataset.goods=k;
         $('sessionTitle').textContent=loc.name+'　·　余额 '+Citizen.profile.cash;
         Trips.status(descriptor,cue+'　·　背包 '+stock()+' 件')
      }
   }
   function choose(shift){
      if(session.busy)return;
      const old=unique.findIndex(g=>g.key===session.item.key);
      session.item=unique[(old+shift+unique.length)%unique.length];
      session.age=0;session.pan=0;session.tilt=0;session.quantity=1;stamp='';paidUntil=-1;error='';
      controls();instructions()
   }
   function qty(delta){
      if(!session.busy){session.quantity=clamp(session.quantity+delta,1,20);paidUntil=-1;error='';instructions()}
   }
   async function buy(){
      if(session.busy||Life9.pending||Trips.active!==session||session.t-last<.46)return;
      const item=session.item.key,qty=session.quantity;
      if(!inside(session.item))return toast('请回到柜台再付款。');
      session.busy=true;error='';last=session.t;instructions();
      try{
         const ok=await Life9.tx('buy',{item,qty},()=>{},(msg,ok)=>{
            if(!ok){
               if(Trips.active===session)error=msg;
               else toast(msg,2.86)
            }
         });
         if(ok){
            paidUntil=session.t+2.73;
            toast(items[item].name+' × '+qty+'　已放入背包　−'+items[item].price*qty+' 岛币',2.418);chime()
         }
      }catch(_){
         error='暂时无法确认付款，请先查看背包和余额。';
         if(Trips.active!==session)toast(error)
      }
      finally{
        session.busy=false;last=session.t;
        if(Trips.active===session){instructions();controls()}
      }
   }
   async function extra(){
      if(session.busy||Life9.pending)return;
      const key=session.item.key;
      if(spec().cloth){
        Trips.leave(true);
        const back=k=>browse(id,k||key);
        if(!Outfit9.fitting(key,back))back(key)
      }else if(key==='lens'&&stock()){
        Trips.leave(true);glassLens.setZoom(4);showCamera()
      }else if((spec().energy||spec().hunger)&&stock()){
         session.busy=true;error='';paidUntil=-1;
         try{await Life9.tx('use',{item:key,qty:1},()=>{})}
         finally{
           session.busy=false;
           if(Trips.active===session){controls();instructions()}
         }
      }
   }
   function buttons(){
      const items=[];
      if(unique.length>1)items.push(['KeyA','上一件',()=>choose(-1)],['KeyD','下一件',()=>choose(1)]);
      items.push(['KeyS','− 1',()=>qty(-1)],['KeyW','＋ 1',()=>qty(1)]);
      const wear=spec().cloth;
      if(wear||stock()&&(session.item.key==='lens'||spec().energy||spec().hunger))
         items.push(['KeyF',wear?'试穿':session.item.key==='lens'?'取景':'使用一件',extra]);
      if(wear&&stock())items.push(['KeyR',()=>Citizen.profile.wear===session.item.key?'换回原装':'穿上',async()=>{
        const key=session.item.key;
        await Life9.tx('wear',{item:Citizen.profile.wear===key?'':key},()=>{});
        stamp='';if(Trips.active===session)instructions()
      }]);
      items.push(['KeyE',()=>session.busy?'结算中…':'购买　'+spec().price*session.quantity+' 岛币',buy,'main']);
      return items
   }
   function controls(){session.buttons=buttons();Trips.panel(session.buttons)}
   session.buttons=buttons();
   session.tick=(dt)=>{session.age+=dt;instructions()};
   session.spin=(u,v)=>{
     const span=spec().cloth?.51:PI;
     session.pan=clamp(session.pan+u*1.54,-span,span);session.tilt=clamp(session.tilt+v,-.24,.241)
   };
   session.tap=(x,y)=>{
      if(session.busy)return;
      const found=aimAt(cam,x,y);
      if(found?.table===loc&&found!==session.item&&list.includes(found)){
         session.item=found;session.age=0;session.pan=0;session.tilt=0;session.quantity=1;paidUntil=-1;error='';controls();instructions()
      }
   };
   const centre=new V(),lens=new V();
   session.lens=()=>{
      const v=session.item,it=product(v.key);
      // View the actual model on its shelf. A high, shallow view of the
      // front rail keeps upper shelves clear of the camera.
      const scale=v.scale,h=it.height*scale;
      // Include the lower rail when the sample is on a raised shelf.
      const range=scale*(spec().cloth?1.888:1.165)+(v.tagY<-.03?.467:0);
      const a=v.angle,side=spec().cloth?.066:.023;
      const target=v.y+h*.447+min(.051,scale*.059);
      centre.set(v.x,target,v.z);
      lens.set(v.x+sin(a)*range+cos(a)*side*scale,target+(spec().cloth?.102:.324)*scale+session.tilt*scale,v.z+cos(a)*range-sin(a)*side*scale);
      Trips.gaze(lens,centre,innerWidth/innerHeight<.72?58:54)
   };
   session.enter=()=>{focus=session;looking=null;instructions()};
   session.free=()=>{
      focus=null;looking=chosen=null;delete $('experience').dataset.goods
   };
   Trips.begin(session);return true
 }
 return {register,browse,prepare,stock,tables,materialize,render,product,point,activate,aimAt,root,
    get selection(){return focus?.item||looking},get session(){return focus},get drawn(){return drawn}}
})();
partial9.shopfront=Shopfront10;
