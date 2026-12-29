(()=>{
 'use strict';
 // Standalone, read-only cabinet probe. All derivatives below are in metres.
 const shop=Shopfront10,failed=[],check=(ok,...data)=>{if(!ok)failed.push(data)};
 const v=shop.materialize(shop.tables.get('tideShop_0_2_counter'))[0];
 const data=Object.fromEntries(['lens','coffee','towel','juice'].map(k=>[k,shop.product(k)]));
 const summary={stock:{},moves:[],duplicates:0};
 const inches={lens:[.411,.323,3710,5],towel:[.446778983,.287,1798,1],coffee:[.173,.21,2336,3],juice:[.456347704,.146,2408,2]};
 check(v.key==='lens'&&civicSpec.items.lens.price===326,'shop or price');
 const dot=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(const [key,model] of Object.entries(data)){
    const [height,radius,limit,count]=inches[key];
    let tris=0,peak=-1,foot=1,span=0;
    for(const {m,g} of model.detail){
       const p=g.attributes.position;
       if(key==='coffee'||key==='juice'){
          check(m?.isMeshStandardMaterial&&m.userData.pour103&&m.vertexColors&&m.side===T.FrontSide,key,'PBR material');
          check(m.normalMap&&m.normalMap.colorSpace===T.NoColorSpace&&m.roughnessMap&&m.roughnessMap.colorSpace===T.NoColorSpace,key,'linear finish maps');
          check(m.roughness>.05&&m.roughness<.98&&m.metalness>=0&&m.metalness<=1&&!m.emissive.getHex(),key,'surface factors');
          const {uv,normal,tangent,drinkSlot}=g.attributes;
          check(uv?.count===p.count&&normal?.count===p.count&&tangent?.count===p.count&&drinkSlot?.count===p.count,key,'exported surface data');
          if(uv&&normal&&tangent&&drinkSlot)for(let i=0;i<p.count;i++){
             a.fromBufferAttribute(normal,i);b.fromBufferAttribute(tangent,i);
             check(Math.abs(a.length()-1)<.012&&Math.abs(b.length()-1)<.012&&Math.abs(a.dot(b))<.021&&Math.abs(tangent.getW(i))===1,key,'invalid tangent frame',i);
             check(uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1&&drinkSlot.getY(i)>12,key,'UV or surface slot',i)
          }
       }else check(m?.isMeshPhongMaterial||m?.isMeshBasicMaterial,key,'material');
       check(!m.map||g.attributes.uv?.count===p.count,key,'surface UV missing');
       check(g.index.array.every(i=>i<p.count),key,'index');
       for(const att of Object.values(g.attributes))check(att.array.every(Number.isFinite),key,'invalid data');
       tris+=g.index.count/3;
       for(let i=0;i<p.count;i++){
          dot.fromBufferAttribute(p,i);
          peak=Math.max(peak,dot.y);foot=Math.min(foot,dot.y);span=Math.max(span,Math.hypot(dot.x,dot.z))
       }
       for(let j=0;j<g.index.count;j+=3){
          a.fromBufferAttribute(p,g.index.getX(j));b.fromBufferAttribute(p,g.index.getX(j+1));c.fromBufferAttribute(p,g.index.getX(j+2));
          if(b.sub(a).cross(c.sub(a)).lengthSq()<1e-24)summary.duplicates++
       }
    }
    check(tris<=limit&&model.detail.length===count,key,'batch/geometry',tris,model.detail.length);
    check(foot>=-1e-6&&foot<.00001&&span<=radius&&Math.abs(peak-height)<.00001&&Math.abs(model.height-height)<.00001,key,'datum',foot,peak,span);
    summary.stock[key]={tris,foot,peak,span,batches:model.detail.length}
 }
 check(!summary.duplicates,'zero area',summary.duplicates);
 const camera=data.lens.detail,front=camera.filter(o=>o.m.transparent);
 check(front.length===1&&!front[0].m.depthWrite&&front[0].m.side===T.FrontSide,'single cover');
 check(camera.every(o=>o.m!==R8.wool&&!o.m.isMeshBasicMaterial&&!o.m.emissive.getHex()),'emissive fake or fabric grip');
 const screen=front[0],p=screen.g.attributes.position,N=screen.g.attributes.normal;
 check(p.count>=144&&N.count===p.count,'cap normals');
 const metal=camera.find(o=>o.m.name.includes('切边')),rubber=camera.find(o=>o.m.name.includes('橡胶'));
 check(metal&&rubber&&metal.m.shininess>rubber.m.shininess*3,'material separation');
 const fluid=data.coffee.detail.find(o=>o.m.name.includes('液面')),ceramic=data.coffee.detail.find(o=>o.m.name.includes('瓷'));
 const spoon=data.coffee.detail.find(o=>o.m.userData.pour103==='spoon');
 check(fluid&&ceramic&&fluid.m!==ceramic.m&&fluid.m.roughness<ceramic.m.roughness&&fluid.m.map?.colorSpace===T.SRGBColorSpace,'liquid material');
 check(spoon&&spoon.m.metalness>.75&&spoon.m.roughness<ceramic.m.roughness&&data.coffee.detail.every(o=>!o.m.transparent&&o.m.depthWrite),'spoon and glaze');
 const soda=data.juice.detail.find(o=>o.m.userData.pour103==='fruit');
 check(soda&&soda.m.depthWrite&&!soda.m.transparent&&data.juice.detail.filter(o=>o.m.transparent).length===1,'drink layer count');
 for(const key of ['coffee','juice']){
    const model=data[key],fine=model.display(null,true),middle=model.display(null,false);
    const [height,radius,limit,batches]=inches[key];
    const collect=units=>new Set(units.flatMap(o=>Array.from(o.g.attributes.drinkSlot.array).filter((_,i)=>i%3===0)));
    const ids=collect(fine);
    const expected=key==='coffee'?[1,2,3,4,5,6,7,8,9,21]:[10,11,12,13,14,15,16,17,18,20];
    check(expected.every(id=>ids.has(id)),key,'missing part',Array.from(ids));
    check(fine===model.detail&&fine!==middle&&middle.length===batches,key,'detail selection');
    let faces=0,low=1,high=0,span=0;
    for(const {m,g} of middle){
       faces+=g.index.count/3;
       const p=g.attributes.position;
       check(g.index.array.every(i=>i<p.count)&&fine.some(o=>o.m===m)&&g.attributes.tangent.count===p.count,key,'mid geometry');
       for(const att of Object.values(g.attributes))check(att.array.every(Number.isFinite),key,'mid invalid data');
       for(let i=0;i<p.count;i++){
          dot.fromBufferAttribute(p,i);low=Math.min(dot.y,low);high=Math.max(dot.y,high);span=Math.max(span,Math.hypot(dot.x,dot.z))
       }
       for(let j=0;j<g.index.count;j+=3){
          a.fromBufferAttribute(p,g.index.getX(j));b.fromBufferAttribute(p,g.index.getX(j+1));c.fromBufferAttribute(p,g.index.getX(j+2));
          check(b.sub(a).cross(c.sub(a)).lengthSq()>=1e-24,key,'mid zero area')
       }
    }
    check(faces<limit*.43&&Math.abs(high-height)<.00001&&Math.abs(low)<.00001&&span<=radius,key,'mid bounds or cost',faces,low,high,span);
    summary.stock[key].midFaces=faces
 }
 check(civicSpec.items.coffee.price===21&&civicSpec.items.juice.price===26,'drink prices');
 const tumbler=data.juice.detail.find(o=>o.m.transparent);
 check(tumbler&&!tumbler.m.depthWrite&&tumbler.m.side===T.FrontSide,'juice glass');
 check(tumbler&&soda&&tumbler.m.roughness<soda.m.roughness&&tumbler.m.roughness<.13,'polished glass');
 const ray=new T.Raycaster(),pieces=data.juice.detail.map(o=>new T.Mesh(o.g,o.m));
 let clean=0;
 for(let k=0;k<64;k++)for(let h=1;h<=16;h++){
   const t=2*Math.PI*(k+.37)/64;
   const dir=new T.Vector3(Math.sin(t),0,Math.cos(t)),origin=dir.clone().multiplyScalar(.5);
   origin.y=.021+h*.015;ray.set(origin,dir.negate());
   const layers=ray.intersectObjects(pieces);
   const n=layers.findIndex(i=>!i.object.material.transparent);
   if(n===1)clean++
 }
 summary.cleanSightlines=clean;check(clean===1024,'glass layering',clean);
 const midPieces=data.juice.display(null,false).map(o=>new T.Mesh(o.g,o.m));
 let midClean=0;
 for(let k=0;k<64;k++)for(let h=1;h<=16;h++){
   const t=2*Math.PI*(k+.37)/64,dir=new T.Vector3(Math.sin(t),0,Math.cos(t)),origin=dir.clone().multiplyScalar(.5);
   origin.y=.021+h*.015;ray.set(origin,dir.negate());
   if(ray.intersectObjects(midPieces).findIndex(i=>!i.object.material.transparent)===1)midClean++
 }
 summary.midSightlines=midClean;check(midClean===1024,'mid glass layering',midClean);
 const uv=camera.find(o=>o.m.map)?.g.attributes.uv;
 check(uv?.array.some(i=>i>0),'engraving');
 const angles=[0,30,60],centre=new T.Vector3(v.x,v.y+.064,v.z),s=v.scale;
 const eye=new T.Vector3(v.x+v.s*s*1.165+v.c*s*.023,v.y+.411*s*.447+.051+.324*s,v.z+v.c*s*1.165-v.s*s*.023);
 for(const degrees of angles){
    const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),v.angle+degrees*Math.PI/180);
    const i=p.count-1,tip=new T.Vector3().fromBufferAttribute(p,i).multiplyScalar(s).applyQuaternion(rot).add(centre);
    const n=new T.Vector3().fromBufferAttribute(N,i).applyQuaternion(rot).normalize();
    const reflected=tip.clone().sub(eye).normalize().reflect(n);
    check(n.dot(eye.clone().sub(tip))>0,'facing',degrees);
    summary.moves.push({degrees,normal:n.toArray(),reflected:reflected.toArray()})
 }
 for(let i=1;i<3;i++)check(new T.Vector3(...summary.moves[i-1].reflected).angleTo(new T.Vector3(...summary.moves[i].reflected))>.77,'locked ray',i);
 // The wardrobe uses the separate suspended version with no post or foot.
 for(const key of ['breeze','orchid','grove']){
    const temp=new T.Group(),q=R8.model(temp,false);
    const h=Garment10.make(q,key,true);q.end();
    const b=new T.Box3().setFromObject(temp);
    check(b.min.y>.118&&b.max.y<1.152&&h===1.151,'hanging support',key,b.min.y,b.max.y);
    for(const o of temp.children)o.geometry.dispose()
 }
 return {summary,failed}
})()
