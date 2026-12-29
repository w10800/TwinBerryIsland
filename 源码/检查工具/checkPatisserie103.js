(()=>{
  // Read-only, no camera move, no network, no profile mutation. Works both
  // in districts.cjs and with the real geometry on a Node-only fixture.
  const S=Shopfront10,A=Patisserie103,failed=[],summary={styles:0,triangles:0,shelfTriangles:0,
    corners:0,contacts:0,cutFaces:0,batches:0,displayCount:0,measurements:{}};
  const check=(ok,...args)=>{if(!ok&&failed.length<24)failed.push(args);return ok};
  const point=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),n=new T.Vector3(),t=new T.Vector3();
  const front=new T.Vector3(),norm=new T.Vector3(),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
  const limits={
    cake:[.3670780063,.226,.239,49],
    bun:[.2219209969,.182,.197,24],
    loaf:[.1600407511,.289,.301,17],
    bread:[.1840819269,.252,.278,12]
  };
  const assignments=new Map();
  for(const [id,b] of S.tables){
    if(!/^tideShop_(?:1_[01]|5_2)_/.test(id))continue;
    for(const v of S.materialize(b)){
      if(!Object.hasOwn(limits,v.key))continue;
      const [height,,radius,price]=limits[v.key];
      const style=A.edition(v);
      const product=S.product(v.key);
      check(Math.abs(product.height-height)<1e-7&&civicSpec.items[v.key].price===price,id,'SKU');
      check(v.y-v.table.y+v.scale*height<v.head&&v.tagZ>radius*v.scale&&v.label,id,'shelf or label');
      check(A.edition(v)===style,id,'plating changed');
      if(!assignments.has(style))assignments.set(style,v);
      summary.displayCount++
    }
  }
  for(const [key,limit,mid] of [['cake',29000,3300],['cake2',23900,2700],['bun',14200,1800],['bun2',14000,1850],['loaf',12000,1400],['bread',12000,1400]]){
    const v=assignments.get(key);
    if(!check(v,key,'missing table'))continue;
    const obj=S.product(v.key),baker=v.key==='loaf'||v.key==='bread';
    const [,low,high]=limits[v.key];
    summary.styles++;
    for(const fine of [true,false]){
      const id=key+(fine?'':'Mid'),pieces=obj.display(v,fine),tags={},mats={},views=[];
      check(pieces===obj.display(v,fine),id,'unstable cache');
      check(pieces.length===(fine?(baker?3:5):1),id,'batch count',pieces.length);
      let triangles=0,foot=1,peak=0,span=0,minArea=Infinity;
      for(const {g,m,mesh} of pieces){
        const kind=m.userData.plated103,attr=g.attributes,p=attr.position;
        const sign=attr.tangent,uv=attr.uv;
        mats[kind]=m;
        const view=new T.Mesh(g,m);views.push(view);
        check(mesh.isInstancedMesh&&mesh.receiveShadow&&mesh.instanceColor&&mesh.geometry===g,id,'lighting or instancing');
        check(g.userData.plated103===id&&m.isMeshStandardMaterial&&!m.transparent&&m.side===T.FrontSide,id,'finish');
        if(typeof islandLight!=='undefined')check(m.userData.islandLight,id,'late light registration',kind);
        check(attr.uv1?.itemSize===2&&attr.uv1.count===p.count&&attr.uv1.normalized,id,'contact coordinates');
        check(m.map===A.tiles.contacts&&m.map.channel===1&&m.map.colorSpace===T.NoColorSpace,id,'contact field');
        if(g.userData.pieces.platter||g.userData.pieces.frosting)
          check(attr.uv1.array.some(x=>x>0),id,'contact mask absent');
        if(fine){
          check(sign?.itemSize===4&&sign.count===p.count&&uv?.itemSize===2&&uv.count===p.count,id,'UV or Mikk tangent');
          check(m.normalMap===A.tiles.normalMap&&m.roughnessMap===A.tiles.roughnessMap,id,'missing shared maps');
          for(const map of [m.normalMap,m.roughnessMap])
            check(map.colorSpace===T.NoColorSpace&&map.generateMipmaps&&map.image.width===128,id,'map transfer');
        }else check(attr.finish103?.count===p.count,id,'shelf roughness');
        for(const a of Object.values(attr))check(a.array.every(Number.isFinite),id,'nonfinite');
        const idx=g.index.array;
        const count=idx.length/3;
        triangles+=count;
        check(Number.isInteger(count)&&idx.every(i=>i<p.count),id,'index');
        const ids=new Map(),weld=new Int32Array(p.count);
        for(let i=0;i<p.count;i++){
          point.fromBufferAttribute(p,i);n.fromBufferAttribute(attr.normal,i);
          peak=Math.max(peak,point.y);foot=Math.min(foot,point.y);span=Math.max(span,Math.hypot(point.x,point.z));
          // Weld only at the exporter's exact position quantum. Never weld UVs.
          const scale=v.key==='loaf'?100000:125000;
          const code=Math.round(point.x*scale)+32768+65536*(Math.round(point.y/obj.height*65535)+65536*(Math.round(point.z*scale)+32768));
          if(!ids.has(code))ids.set(code,ids.size);
          weld[i]=ids.get(code);
          if(Math.abs(n.lengthSq()-1)>.015)check(false,id,'normal length',i);
          if(fine){
            t.fromBufferAttribute(sign,i);
            if(Math.abs(n.dot(t))>.014||Math.abs(t.lengthSq()-1)>.015||Math.abs(sign.getW(i))!==1)
              check(false,id,'tangent basis',i)
          }
        }
        const edges=new Map();
        function edge(a,b){
          const i=weld[a],j=weld[b],k=Math.min(i,j)+65536*Math.max(i,j);
          // Opposite incidences add to 65537. Distinguish missing, duplicated
          // and non-manifold edges from one forward and one backward edge.
          edges.set(k,(edges.get(k)||0)+(i<j?1:65536))
        }
        for(let j=0;j<idx.length;j+=3){
          const a=idx[j],b=idx[j+1],c=idx[j+2];
          edge(a,b);edge(b,c);edge(c,a);
          x.fromBufferAttribute(p,a);y.fromBufferAttribute(p,b);z.fromBufferAttribute(p,c);
          front.subVectors(y,x).cross(z.sub(x));
          const area=front.length()*.5;
          minArea=Math.min(area,minArea);
          norm.fromBufferAttribute(attr.normal,a).add(n.fromBufferAttribute(attr.normal,b)).add(n.fromBufferAttribute(attr.normal,c));
          if(front.dot(norm)<=0||area<1e-11)check(false,id,'winding/area',j,area);
          if(fine){
            const det=(uv.getX(b)-uv.getX(a))*(uv.getY(c)-uv.getY(a))-(uv.getY(b)-uv.getY(a))*(uv.getX(c)-uv.getX(a));
            if(Math.abs(det)<1e-9)check(false,id,'collapsed UV',j)
          }
        }
        for(const [k,seen] of edges)if(seen!==65537)check(false,id,'unpaired edge',k,seen);
        let sum=0;
        for(const [tag,num] of Object.entries(g.userData.pieces)){sum+=num;tags[tag]=(tags[tag]||0)+num}
        check(sum===count,id,'incomplete parts');
        summary.corners+=idx.length;summary.batches++
      }
      const cake=v.key==='cake';
      check(foot===0&&span<high&&span>low&&Math.abs(peak-obj.height)<1e-7,id,'envelope',foot,peak,span);
      check(triangles<=(fine?limit:mid),id,'triangle budget',triangles);
      if(baker)check(tags.platter&&(key==='loaf'?tags.score:tags.lamination),id,'missing crust or board');
      else check(tags.saucer&&tags.utensil&&tags.bilberry&&tags.filling,id,'missing dish, fruit or filling');
      summary.measurements[id]={triangles,peak,span,minArea};
      if(!fine){summary.shelfTriangles+=triangles;continue}
      summary.triangles+=triangles;
      if(baker){
        check(tags.flakes>1000&&mats.crumb.roughness>mats.chantilly.roughness&&
          (key==='loaf'?mats.board.roughness>.4:mats.porcelain.roughness<.3),id,'bakery');
        const crust=views.find(o=>o.material===mats.crumb).geometry;
        check(Math.abs(crust.boundingBox.min.y-.016)<.00004,id,'unsupported bread');
        continue
      }
      check(mats.cutlery.metalness>.78&&mats.porcelain.metalness<.08&&mats.crumb.roughness>mats.chantilly.roughness&&
        mats.chantilly.roughness>mats.fruit.roughness&&mats.fruit.roughness>mats.porcelain.roughness,id,'surface separation');
      if(cake)check(tags.piping>3000&&tags.seeds>=1700&&tags.calyx&&tags.strawberry&&tags.frosting&&tags.sponge,id,'cake');
      else check(tags.spiral>4000&&(key==='bun'?tags.icing:tags.almonds),id,'laminated bun');
      const utensil=views.find(o=>o.material===mats.cutlery),dish=views.find(o=>o.material===mats.porcelain);
      const positions=utensil.geometry.attributes.position;
      let clearance=Infinity,handle=Infinity;
      for(let i=0;i<positions.count;i++){
        point.fromBufferAttribute(positions,i);const h=point.y;point.y=.06;
        ray.set(point,down);
        const hit=ray.intersectObject(dish,false)[0];
        if(check(hit,id,'unsupported utensil',i)){
          const d=h-hit.point.y;
          clearance=Math.min(clearance,d);
          if(point.z>.048)handle=Math.min(handle,d);
          summary.contacts++
        }
      }
      check(clearance>=-.000013&&clearance<.00012&&handle<.00025,id,'utensil gap',clearance,handle);
      Object.assign(summary.measurements[id],{clearance,handle});
      if(key==='cake'){
        for(let i=0;i<13;i++){
          const a=Math.PI*.5+2*Math.PI*i/13;
          const dir=new T.Vector3(Math.cos(a),0,Math.sin(a));
          ray.set(point.set(-.014,.127,0).addScaledVector(dir,.375),dir.negate());
          const hit=ray.intersectObjects(views,false)[0];
          if(check(hit?.object.material===mats.fruit,id,'hidden fresh fruit cross section',i))summary.cutFaces++
        }
      }
    }
  }
  const atlas=A.tiles.contacts.image,at=(i,j)=>atlas.data[(i+atlas.width*j)*4]/255;
  check(atlas.width===256&&atlas.height===256&&at(0,0)===1,'neutral padding');
  // Sample the grounded shoulders and the clear opening of the crescent.
  check(at(64,181)<.26&&at(93,192)<.29&&at(34,192)<.29&&at(64,213)>.94,'croissant contact or halo');
  check(at(64,94)<.66&&at(64,64)>.69&&at(7,64)>.97,'cream contact or perimeter halo');
  check(summary.styles===6&&summary.cutFaces===13&&summary.batches===32,'coverage');
  return {summary,failed}
})()
