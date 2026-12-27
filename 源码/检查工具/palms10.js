(()=>{
 // Keep this check independent of terrain edits. The original generator spent
 // 5 samples per grain of bark, 6 per leaflet and 189 per mature tree.
 const failed=[],near=[],middle=[];
 const epsilon=.0011,same=(a,b)=>Math.abs(a-b)<epsilon;
 let sections=0,splitSections=0,crowns=0,matchedCards=0;
 const assert=(truth,name)=>{if(!truth&&failed.length<24)failed.push(name)};
 let value=22714;
 const take=(lo=0,hi=1)=>lo+(hi-lo)*((value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296);
 for(let k=0;k<19000*5+104*6;k++)take();
 assert(palms.length===5&&pinnate.length===5,'crown families');
 for(let i=0;i<5;i++){
   const lean=take(.09,.34),h=take(.87,1.05),sw=take(-.14,.13);
   for(let k=0;k<9*8+19*6;k++)take();
   for(const detailed of [false,true]){
     const geo=(detailed?pinnate:palms)[i];
     if(!geo){assert(false,'missing tree '+i);continue}
     const meta=geo.userData.trunk,pos=geo.attributes.position,tags=geo.attributes.plant;
     assert(lean===meta.lean&&h===meta.h&&sw===meta.sw,'stem location '+i);
     const n=(geo.index||pos).count/3;
     (detailed?near:middle).push(n);
     assert(n<=(detailed?11222:796),'triangle budget '+i);
     if(!tags){assert(false,'missing plant data');continue}
     const parts=new Set();let low=9,high=-9,radius=0;
     for(let k=0;k<pos.count;k++){
       const part=tags.getX(k);
       parts.add(part);if(part===0)continue;
       const x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k);
       low=Math.min(low,y-h);high=Math.max(high,y-h);radius=Math.max(radius,Math.hypot(x-lean,z))
     }
     // The mid-distance rachis is painted in the cutout, not a separate mesh.
     assert([0,1,3,4].every(k=>parts.has(k))&&(!detailed||parts.has(2)),'crown parts '+i);
     assert(low>=-.249&&high<=.282&&radius<.61,'canopy clearance '+i)
   }
 }
 assert(value===3510022985,'placement stream');
 const nearAt=new Map(),midAt=new Map(),count=Littoral9.profile.palms;
 // Compare each crown and four colliders against the actual instanced stem,
 // after Float32 conversion to the render buffer. No walkability edits.
 const crownGrid=new Map(),cardGrid=new Map();
 function add(map,x,z,data){
   let key=locKey(x,z);if(!map.has(key))map.set(key,[]);
   map.get(key).push(data)
 }
 function found(map,x,z,predicate){
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     if(map.get(locKey(x+5*i,z+5*j))?.some(predicate))return true
   }
   return false
 }
 for(const a of architecture.crowns)add(crownGrid,a[0],a[1],a);
 let distant=0;
 for(const {mesh,raw} of Littoral9.batches){
   const n=pinnate.indexOf(mesh.geometry),m=palms.indexOf(mesh.geometry);
   if(mesh.material.name==='海岸远椰'){
     distant+=raw.length/21;
     for(let j=0;j<raw.length;j+=21){
       add(cardGrid,raw[j+12],raw[j+14],[raw[j+12],raw[j+13],raw[j+14],raw[j],raw[j+5]])
     }
   }
   if(m<0&&n<0)continue;
   for(let j=0;j<raw.length;j+=21){
     const id=raw[j+12]+' '+raw[j+14];
     (m<0?nearAt:midAt).set(id,{data:raw,at:j,index:Math.max(n,m)})
   }
 }
 assert(nearAt.size===count&&midAt.size===count&&distant===count,'coastal instance counts');
 for(let [x,y,z] of Nature10.avenuePalms){
   const a=nearAt.get(Math.fround(x)+' '+Math.fround(z));
   assert(!!a,'avenue missing '+x+','+z)
 }
 for(const [id,a] of nearAt){
   const b=midAt.get(id);
   if(!b||b.index!==a.index){assert(false,'match '+id);continue}
   for(let k=0;k<19;k++)assert(a.data[a.at+k]===b.data[b.at+k],'coastal transform '+id);
   assert(a.data[a.at+20]===b.data[b.at+19],'seam '+id);
   const m=a.data.subarray(a.at,a.at+16),size=m[5],shape=pinnate[a.index].userData.trunk;
   const at=t=>new V(shape.lean*t*t,shape.h*t,shape.sw*Math.sin(t*Math.PI)).applyMatrix4(new T.Matrix4().fromArray(m));
   let last=at(0);
   for(let section=1;section<=4;section++){
     // The pavement-side arc may have a midpoint so a slanting trunk
     // does not block the entire diagonal. Check both halves and the
     // exact horizontal footprint against the rendered instance matrix.
     const next=at(section/4),mid=at((section-.5)/4),w=size*(.052-.0049*section);
     const meets=(a,b)=>{
       const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5;
       return (walls.get(locKey(x,z))||[]).some(q=>q.kind==='trunk'&&same(q.x,x)&&same(q.z,z)&&
          same(q.bottom,a.y-.073)&&same(q.top,b.y+.08)&&same(2*q.w,w+Math.abs(b.x-a.x))&&
          same(2*q.d,w+Math.abs(b.z-a.z))&&hit(q,a.x,a.z,.001)&&hit(q,b.x,b.z,.001))
     };
     const single=meets(last,next),split=!single&&meets(last,mid)&&meets(mid,next);
     if(split)splitSections++;
     if(single||split)sections++;
     assert(single||split,'physics '+id+' '+section);
     last=next
   }
   const canopy=found(crownGrid,last.x,last.z,([x,z,r,low,top])=>
     same(x,last.x)&&same(z,last.z)&&same(r,.368*size)&&same(low,last.y-.249*size)&&same(top,last.y+.282*size));
   assert(canopy,'crown volume '+id);if(canopy)crowns++;
   const cx=.5*(last.x+m[12]),cz=.5*(last.z+m[14]),cy=m[13]+size*.597;
   const card=found(cardGrid,cx,cz,([x,y,z,w,h])=>
     same(x,cx)&&same(y,cy)&&same(z,cz)&&same(w,1.096*size)&&same(h,size*1.293));
   assert(card,'far anchor '+id);if(card)matchedCards++
 }
 return JSON.stringify({count,near,middle,distant,sections,splitSections,crowns,matchedCards,avenue:Nature10.avenuePalms.length,failed})
})()
