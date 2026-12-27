// Shared 3-D sales display. One record = one physical counter. Only
// counters within a few steps of the lens are expanded to world locations.
// Prices always come from the same catalogue that validates the sale.
const Shopfront10=(()=>{
 const {items}=civicSpec,all=Object.keys(items),tables=new Map(),squares=new Map();
 const stock=new Map(),root=R8.group('岛上商铺 · 柜面实物',scene);
 const batches=[],tmp=new T.Object3D(),eye=new V(),view=new V(),project=new V(),fr=new T.Frustum();
 const matrix=new T.Matrix4(),nearby=[],cell=(i,j)=>i*8192+j;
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
    const b={id,name,x,y,z,a,c:cos(a),s:sin(a),goods,points:null};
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
 function materialize(b){
    if(b.points)return b.points;
    b.points=b.goods.map((row,i)=>{
      const angle=b.a+(row.turn||0),scale=row.scale??1;
      return {table:b,index:i,key:row.key,scale,angle,s:sin(angle),c:cos(angle),label:row.label!==false,
       x:b.x+b.c*row.x+b.s*row.z,y:b.y+row.y,z:b.z+b.c*row.z-b.s*row.x,
       tagZ:scale*(row.tagZ??.3),tagY:scale*(row.tagY??0),tagW:scale*(row.tagW??.34)}
    });
    return b.points
 }
 function batch(g,m,title,capacity=24){
    const obj={mesh:null,g,m,title,capacity};
    function build(n){
       const mesh=new T.InstancedMesh(g,m,n);
       mesh.frustumCulled=false;mesh.name=title;mesh.receiveShadow=!m.isMeshBasicMaterial;
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.visible=false;
       if(obj.mesh){
         mesh.instanceMatrix.array.set(obj.mesh.instanceMatrix.array);
         mesh.count=obj.mesh.count;root.remove(obj.mesh);obj.mesh.dispose()
       }
       obj.capacity=n;obj.mesh=mesh;root.add(mesh)
    }
    build(capacity);
    obj.add=mat=>{
       if(obj.mesh.count===obj.capacity)build(obj.capacity*2);
       obj.mesh.setMatrixAt(obj.mesh.count++,mat)
    };
    batches.push(obj);return obj
 }
 // A single type atlas for all counters. Raised paper inserts are
 // independent of the price text, so there is no coplanar flicker.
 function paper(key){
   const cols=4,rows=Math.ceil(all.length/cols);
   if(!atlas)atlas=R8.canvasTexture(1536,rows*168,(g,w,h)=>{
      g.textAlign='center';g.textBaseline='middle';
      for(let [i,id] of all.entries()){
         const product=items[id];
         g.save();g.translate((i%4)*384,Math.floor(i/4)*168);
         g.fillStyle='#faeed5';g.fillRect(0,0,384,168);
         g.strokeStyle='#a97a42';g.lineWidth=3;g.strokeRect(11,11,362,146);
         g.fillStyle='#193f3d';g.font='600 44px "PingFang SC","Microsoft Yahei",sans-serif';
         g.fillText(product.name.replace(' · ',' '),192,52,335);
         g.fillStyle='#975026';g.font='bold 56px "PingFang SC","Microsoft Yahei",sans-serif';g.fillText(product.price+' 岛币',192,116,318);
         g.restore()
      }
    },'柜面 · 实售价签');
   const index=all.indexOf(key),g=new T.PlaneGeometry(1,168/384);
   const uv=g.attributes.uv;
   for(let n=0;n<4;n++)uv.setXY(n,(index%cols+.009+uv.getX(n)*.982)/cols,1-(Math.floor(index/cols)+.014+(1-uv.getY(n))*.972)/rows);
   return batch(g,new T.MeshBasicMaterial({map:atlas,toneMapped:false}),'黄铜卡夹 · '+items[key].name)
 }
 function product(key){
   if(stock.has(key))return stock.get(key);
   const group=new T.Group(),m=R8.model(group,false);
   const height=Garment10.make(m,key)||Pantry10.make(m,key)||Goods10.make(m,key);
   if(!height)throw Error('缺少实物模型 '+key);
   m.end();
   const detail=group.children.map(o=>batch(o.geometry,o.material,'实物 · '+items[key].name));
   const obj={key,height,detail,tag:paper(key)};stock.set(key,obj);return obj
 }
 let backing,shadow,marker;
 function trim(){
   if(backing)return;
   backing=batch(new T.BoxGeometry(1.044,.478,.034),R8.phong('黄铜嵌条',0xc39e65,78,0x564124),'斜靠价牌',128);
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
   for(const batch of batches)batch.mesh.count=0;
   let best=null;
   for(const row of nearby){
      const r2=(row.x-x)**2+(row.z-z)**2;
      if(abs(row.y-y)>5.46||r2>(radius+row.radius)**2)continue;
      for(const v of materialize(row)){
         const dist=(v.x-x)**2+(v.z-z)**2+(v.y-y)**2;
         if(dist>radius**2)continue;
         project.set(v.x,v.y+.235,v.z);
         if(!fr.containsPoint(project)&&dist>4.34)continue;
         if(!backing)trim();
         const obj=product(v.key),pick=focus?.item===v;
         const twist=pick?focus.pan:0,lift=pick?(items[v.key].cloth?.037:.064)*R8.smooth(0,.247,focus.age):0;
         const pose=matrixAt(v.x,v.y+lift,v.z,v.angle+twist,v.scale);
         for(const mesh of obj.detail)mesh.add(pose);
         drawn++;
         if(dist>11.8**2)continue;
         shadow.add(matrixAt(v.x,v.y+.003,v.z,v.angle,v.scale*(items[v.key].cloth?.664:.624)));
         if(looking===v)best=v;
         if(!v.label)continue;
         const dy=v.y+v.tagY,tagH=v.tagW*.205,tilt=-.456;
         const x1=v.x+v.s*v.tagZ,z1=v.z+v.c*v.tagZ;
         backing.add(matrixAt(x1,dy+tagH,z1,v.angle,v.tagW,tilt));
         obj.tag.add(matrixAt(x1+.023*v.tagW*v.s,dy+tagH+.011*v.tagW,z1+.023*v.tagW*v.c,v.angle,v.tagW,tilt))
      }
   }
   root.visible=drawn>0;
   if(marker){
      marker.visible=!!best&&!focus;
      if(marker.visible){
        marker.scale.setScalar(best.scale);marker.position.set(best.x,best.y+.009,best.z)
      }
   }
   for(const b of batches){
      const mesh=b.mesh;mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      const buf=mesh.instanceMatrix;
      buf.clearUpdateRanges?.();buf.addUpdateRange?.(0,16*mesh.count);buf.needsUpdate=true
   }
 }
 detailCallbacks.push(render);

 // Pick the actual display in the line of sight. A shelf on another
 // floor or at the back of a different shop cannot win through the wall.
 function direct(v,aim,strict=false){
    const dx=v.x-P.x,dz=v.z-P.z,w=hypot(dx,dz);
    if(w>(strict?3.436:7.25)||abs(P.y-v.table.y)>1.056)return Infinity;
    const h=product(v.key).height*v.scale;
    const x=v.x-eye.x,y=v.y+h*.529-eye.y,z=v.z-eye.z,t=x*aim.x+y*aim.y+z*aim.z;
    const across=(P.x-v.x)*v.s+(P.z-v.z)*v.c;
    const miss=hypot(x-t*aim.x,y-t*aim.y,z-t*aim.z);
    if(strict){
       if(t<.09||miss>max(.242,h*.47,.12+min(t,3)*.076)||across<-.641)return Infinity;
       for(let j=1,k=Math.ceil(w/.182);j<k-2;j++){
         const f=j/k,ax=P.x+dx*f,az=P.z+dz*f,ay=P.y+1.599+(v.y+h*.45-P.y-1.599)*f;
         for(const o of walls.get(locKey(ax,az))||blank){
           if(o.top<=ay||o.bottom>=ay||!hit(o,ax,az,.016))continue;
           if(o.top-o.bottom>1.95&&o.kind!=='rail'&&o.kind!=='window'&&o.kind!=='glass'&&
             !(o.kind==='shop'&&min(o.w,o.d)<.05))return Infinity
         }
       }
    }
    return miss+max(-t,0)*1.3+w*(strict?.048:.28)+(across<-.084?.268:0)
 }
 let chosen=null;
 const target={x:0,y:0,z:0,range:3.5,weight:1.13,label:'',fn:()=>{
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
   const list=entries.filter(inside);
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
      const range=scale*(spec().cloth?1.888:1.165);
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
