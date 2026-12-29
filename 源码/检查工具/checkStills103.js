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
       check(m?.isMeshPhongMaterial||m?.isMeshBasicMaterial,key,'material');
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
 check(fluid&&ceramic&&fluid.m!==ceramic.m&&fluid.m.shininess>ceramic.m.shininess,'liquid material');
 const tumbler=data.juice.detail.find(o=>o.m.transparent);
 check(tumbler&&!tumbler.m.depthWrite&&tumbler.m.side===T.FrontSide,'juice glass');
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
