// Model detail for the original bay and the Cloudfall hillside. This runs
// after scene construction. The collision meshes, bounds and all simulation
// objects keep their original positions, draw materials and full geometry.
const Far10=(()=>{
 const begin=performance.now();
 const report={meshes:0,shared:0,bytes:0,saved:0,rooms:0,coarse:0,wheel:false,build:0};
 const cache=new WeakMap(),parts=[],rooms=[];
 let buffer=new Uint32Array(16384);
 const clampSections=(n,r)=>{
   const k=r<.095?5:r<.174?6:r<.375?8:r<.833?10:r<1.62?14:r<3.74?20:r<7.3?28:42;
   return min(k,n)
 };
 // A reduced mesh owns only its index and references every other attribute
 // directly. The original positions, normals, colour, finish UVs, shaders
 // and shadow receiver flags are shared. No vertex or texture is uploaded
 // a second time as a result of a change of detail.
 function reduced(g,idx){
   const a=g.index?new g.index.array.constructor(idx):new Uint16Array(idx);
   const q=new T.BufferGeometry();
   q.name=g.name;q.attributes=g.attributes;
   q.setIndex(new T.BufferAttribute(a,1));
   q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;
   report.saved+=((g.index?.count??g.attributes.position.count)-a.length)/3;
   report.bytes+=a.byteLength;
   return q
 }
 function simplify(g,unitScale=1){
   if(cache.has(g)){report.shared++;return cache.get(g)}
   cache.set(g,null);
   const p=g.attributes.position.array,ix=g.index.array,end=ix.length;
   if(buffer.length<end)buffer=new Uint32Array(end+16384);
   const out=buffer;
   let off=0,b=0,count=0;
   const distance=(i,j)=>{
     const k=i*3,l=j*3,x=p[k]-p[l],y=p[k+1]-p[l+1],z=p[k+2]-p[l+2];
     return sqrt(x*x+y*y+z*z)*unitScale
   };
   function tri(x,y,z){out[count++]=x;out[count++]=y;out[count++]=z}
   function keep(n){
     if(n<=36){for(let k=0;k<n;k++)out[count+k]=ix[off+k]}
     else out.set(ix.subarray(off,off+n),count);
     count+=n;off+=n
   }
   function grid(base,width,height,cols,rows,flip=false,round=false){
     const stride=width+1;
     for(let j=0;j<rows;j++){
       const a=base+Math.round(j*height/rows)*stride,d=base+Math.round((j+1)*height/rows)*stride;
       let left=0;
       for(let i=0;i<cols;i++){
         const right=Math.round((i+1)*width/cols);
         if(flip){
           tri(d+left,a+left,d+right);tri(a+left,a+right,d+right)
         }else if(round){
           if(j>0)tri(a+right,a+left,d+right);
           if(j<rows-1)tri(a+left,d+left,d+right)
         }else{
           tri(a+left,d+left,a+right);tri(d+left,d+right,a+right)
         }
         left=right
       }
     }
   }
   // Tufted bay cushions are deformed boxes. Keep both face edges and a
   // few points from the original padded surface, including the rounded lip.
   if(g.isBoxGeometry&&g.parameters.widthSegments>6){
     const {widthSegments:x,heightSegments:y,depthSegments:z}=g.parameters;
     for(let [w,h] of [[z,y],[z,y],[x,z],[x,z],[x,y],[x,y]]){
       for(let j=0;j<4;j++){
         const a=b+Math.round(j*h/4)*(w+1),d=b+Math.round((j+1)*h/4)*(w+1);
         for(let k=0;k<4;k++){
            const v=Math.round(k*w/4),u=Math.round((k+1)*w/4);
            tri(a+v,d+v,a+u);tri(d+v,d+u,a+u)
         }
       }
       b+=(w+1)*(h+1)
     }
     if(b!==g.attributes.position.count)return null;
     off=end
   }
   // R8.model appends one indexed primitive at a time. Recognise its exact
   // layouts, skipping untouched quads, and preserve an unrecognised suffix.
   while(off+6<=end){
     const a=ix[off]-b,u=ix[off+1]-b,v=ix[off+2]-b;
     if(a===0&&u===1&&v===2&&ix[off+3]===b&&ix[off+5]===b+3){
       keep(6);b+=4;continue
     }
     if(a===0&&u===2&&v===1&&ix[off+6]===b+4&&ix[off+35]===b+21){
       keep(36);b+=24;continue
     }
     if(a===0&&u===6&&v===1&&ix[off+150]===b+36&&ix[off+899]===b+209){
       // Retain planar normals and all six bevels. A 5×5 panel face becomes
       // a 3×3 face using the original outer and both inner edge loops.
       for(let f=0;f<6;f++)grid(b+36*f,5,5,3,3);
       b+=216;off+=900;continue
     }
     if(a===0&&u>=4&&v===1&&ix[off+3]===b+u&&ix[off+4]===b+u+1&&ix[off+5]===b+1){
       const n=u-1;
       const limit=off+n*12;
       if(limit<=end&&ix[off+6*n]===b+3*n+2&&ix[off+6*n+2]===b+2*n+2&&ix[limit-1]===b+5*n+2){
         // Keep the original cap windings. Thin rods at distance do not
         // require a 32-sided cap. Column drums stay round.
         const r=distance(b,b+1)*.5/sin(PI/n),k=clampSections(n,r);
         if(k<n){
           const top=b+3*n+2,bottom=b+5*n+3;
           grid(b,n,1,k,1);
           for(let j=0;j<k;j++){
              const l=Math.round(j*n/k),r=Math.round((j+1)*n/k);
              tri(top+l,top+r,top-1);tri(bottom+r,bottom+l,bottom-1)
           }
           off=limit
         }else keep(n*12);
         b+=6*n+4;continue
       }
       let rows=1;
       while(off+(rows+1)*6*n<=end&&ix[off+rows*6*n]===b+rows*u&&ix[off+rows*6*n+1]===b+(rows+1)*u)rows++;
       if(rows>1&&ix[off+rows*6*n-1]===b+rows*u-1){
         const k=clampSections(n,distance(b,b+1)*.5/sin(PI/n));
         if(k<n){grid(b,n,rows,k,rows);off+=rows*6*n}
         else keep(rows*6*n);
         b+=u*(rows+1);continue
       }
     }
     if(a>=7&&u===0&&v===a+1&&ix[off+5]===b+v){
       const n=a-1,limit=off+n*48;
       if(limit<=end&&ix[limit-1]===b+9*a-1&&ix[off+6*n]===b+2*a){
         const radius=.5*distance(b,b+Math.floor(n*.5));
         grid(b,n,8,min(n,clampSections(n,radius)+2),4,true);
         b+=9*a;off=limit;continue
       }
     }
     if(a===0&&(u===19||u===10)&&v===u+1&&ix[off+3]===b+1){
       const n=u-1,h=u===19?12:7,limit=off+6*n*(h-1);
       if(limit<=end&&ix[limit-1]===b+u*(h+1)-1&&ix[off+3*n]===b+u+1){
         const r=.5*max(distance(b,b+h*u),distance(b+u*(h>>1),b+u*(h>>1)+(n>>1)));
         grid(b,n,h,min(n,clampSections(n,r)+1),min(h,r<.271?4:r<.8?6:9),false,true);
         b+=u*(h+1);off=limit;continue
       }
     }
     break
   }
   if(off<end)keep(end-off);
   if(count>end*.766||count<3||count%3||report.bytes+count*ix.BYTES_PER_ELEMENT>14*1024**2)return null;
   const q=reduced(g,out.subarray(0,count));cache.set(g,q);return q
 }


 // Keep one set of moving sockets. Beyond the point at which a cabin is
 // roughly 30 pixels wide, one lit, one glazed and one painted batch replace
 // the distant tea interiors. Use the original clock, positions and lamps.
 function wheelBatches(){
    const {wheel,cars}=MoonWheel;
    const mats=cars[0].children.map(o=>o.material);
    const light=mats.find(m=>m?.name==='日落茶灯');
    const shell=mats.find(m=>m?.name==='烤漆金属');
    if(!light||!shell||!cars.length)return null;
    const group=new T.Group(),body=R8.model(group,false),glass=R8.softGlass;
    const gold=0xc79c64,milk=0xfff1cf,dark=0x896647;
    const arc=(a,r,h)=>[r*cos(a),h,r*sin(a)];
    const strips=[
      [0,-1.207,.688,-1.18,dark],[.688,-1.18,1.109,-.956,0x896345],
      [1.109,-.956,1.221,-.839,gold],[1.221,-.839,1.314,0,0xc2dbde,glass],
      [1.314,0,1.187,.896,0xc7e3e2,glass],[1.187,.896,1.166,1.013,milk],
      [1.166,1.013,1.123,1.162,gold],[1.123,1.162,.613,1.406,milk],
      [.613,1.406,0,1.473,milk],[1.192,.958,1.183,1.027,0xffdc8f,light],
      [1.207,-.953,1.23,-.884,0xffc174,light]
    ];
    for(let i=0;i<20;i++){
      const a=TAU*i/20,b=TAU*(i+1)/20;
      for(let [r,h,u,y,c,m=shell] of strips)
        body.face(arc(a,r,h),arc(b,r,h),arc(b,u,y),arc(a,u,y),c,m);
      if(i%2===0)for(let k of [-1,1]){
        body.face(arc(a-.027,1.317,0),arc(a+.027,1.317,0),
          arc(a+.027,1.211,k*.924),arc(a-.027,1.211,k*.924),gold,shell)
      }
    }
    body.pole([0,0,1.243],[0,0,2.005],.136,0xbb945a,shell,7);
    body.end();
    const batches=[];
    for(let o of group.children){
       const inst=new T.InstancedMesh(o.geometry,o.material,cars.length);
       inst.name='月牙湾 · 远距茶舱';inst.visible=false;
       inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
       inst.boundingSphere=new T.Sphere(new V(),MoonWheel.radius+2.67);inst.receiveShadow=true;
       wheel.add(inst);batches.push(inst)
    }
    const local=new V();
    wheel.updateWorldMatrix(true,false);
    const inverse=wheel.matrixWorld.clone().invert();
    report.wheel=true;
    return (eye,focal)=>{
      // A larger wheel can have a cabin 1 m from the lens and another
      // 110 m away. Switch each seat independently with hysteresis.
      local.copy(eye).applyMatrix4(inverse);
      const template=batches[0].instanceMatrix.array;
      let count=0;
      for(let i=0;i<cars.length;i++){
         const o=cars[i],limit=clamp(focal/(o.visible?15:17),23,59);
         o.visible=local.distanceToSquared(o.position)<limit*limit;
         if(o.visible)continue;
         o.updateMatrix();o.matrix.toArray(template,count++*16)
      }
      for(let o of batches){
        o.visible=count>0;o.count=count;
        if(o!==batches[0])o.instanceMatrix.array.set(template);
        if(count)o.instanceMatrix.needsUpdate=true
      }
    }
 }
 const districts=new Set([
    '月牙湾 · 海浴场','云瀑山居','湾心 · 门廊与空中花园','湾心 · 滨水院落',
    '岚湾里 · 云瀑山南麓','月牙湾 · 水上庭院','岬湾四宅','月牙湾摩天轮',
    '林间滑车','双莓岛 · 滨海公路和步桥','穿林缆车','水幕厅','云瀑 · 连山索道',
    '星湾湖 · 汐花艺廊','星湾里 · 南岸四庭','林荫书房 · 森林手帐','云顶星台',
    '北海峡 · 燕尾洲','草莓岛 · 云瀑主峰','双莓岛 · 观光接驳'
 ]);
 // These are interior groups whose public visibility is resolved by R8
 // before this callback every frame. Their buildings are separate meshes.
 const indoor=new Set(['林梢西居','林梢东居','观瀑西居','观瀑东居','远海西居','远海东居','影像工作室','山居餐厨']);
 function remember(o){
   const room=indoor.has(o.name)&&o.parent?.name==='云瀑山居';
   if(room){
     const pos=o.getWorldPosition(new V());pos.z-=4.3;pos.y+=2.;
     rooms.push({o,pos,hidden:false});report.rooms++;return
   }
   if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.index||!o.material?.visible||o.material.isShaderMaterial)return;
   const g=o.geometry,a=g.attributes;
   const instance=o.isInstancedMesh;
   if(!a.position||!a.normal||g.morphAttributes.position||g.groups.length&&!instance||
       a.position.usage!==T.StaticDrawUsage||g.index.usage!==T.StaticDrawUsage||
       g.drawRange.start!==0||g.drawRange.count!==Infinity)return;
   if(!instance&&(g.index.count<1104||g.attributes.uv||!a.color||o.name!==o.parent.name+' · '+o.material.name))return;
   let zone=o;
   for(;zone&&!districts.has(zone.name);zone=zone.parent){
     if(/^(全景座舱|双莓茶席|观景舱|承载小车|穿林观景舱|望海号 · 自平衡玻璃客舱|独立悬挂 · 车身|悬挂摆轴)$/.test(zone.name))return
   }
   if(!zone)return;
   const bath=zone.name==='月牙湾 · 海浴场';
   if(instance&&(!bath||o.count<2||!a.position.count))return;
   let scale=1,sp;
   if(instance){
      if(!o.boundingSphere)o.computeBoundingSphere();
      sp=o.boundingSphere;
      const mat=new T.Matrix4();
      scale=.025;
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,mat);scale=max(scale,mat.getMaxScaleOnAxis())
      }
   }else{
      if(!g.boundingSphere)g.computeBoundingSphere();
      sp=g.boundingSphere
   }
   const small=simplify(g,scale);if(!small||!sp||!Number.isFinite(sp.radius))return;
   o.updateWorldMatrix(true,false);
   const w=o.matrixWorld,sz=w.getMaxScaleOnAxis(),pos=sp.center.clone().applyMatrix4(w);
   const relative=instance&&bath?.529:1;
   const item={o,full:g,small,pos,local:sp.center,r:sp.radius*sz,far:false,scale:relative*sz,
      moving:instance&&o.instanceMatrix.usage===T.DynamicDrawUsage};
   parts.push(item);report.meshes++
 }
 // Run only on completed fixed construction. Player-created property is not
 // captured; its original resource lifecycle and disposal rules remain intact.
 scene.traverse(remember);
 buffer=null;
 const wheel=wheelBatches();
 // A rope span is six strips with identical opaque material and one local
 // frame. Merge within each span only, retaining independent culling of
 // neighbouring spans, and preserve all existing positions and normals.
 function bundle(group){
   const strips=group.children;
   if(strips.length!==6||!strips.every(o=>o.name==='高碳钢索'&&o.material===strips[0].material&&o.geometry.index))return;
   const first=strips[0],sample=first.geometry,merged=new T.BufferGeometry();
   const count=strips.reduce((p,o)=>p+o.geometry.attributes.position.count,0);
   const n=strips.reduce((p,o)=>p+o.geometry.index.count,0);
   for(let key in sample.attributes){
     const input=sample.attributes[key];
     const attr=new input.array.constructor(count*input.itemSize);
     let j=0;
     for(let o of strips){
       const raw=o.geometry.attributes[key].array;
       attr.set(raw,j);j+=raw.length
     }
     const a=input.isFloat16BufferAttribute?new T.Float16BufferAttribute(attr,input.itemSize):new T.BufferAttribute(attr,input.itemSize,input.normalized);
     merged.setAttribute(key,a)
   }
   const index=count>65535?new Uint32Array(n):new Uint16Array(n);
   let v=0,j=0;
   for(let o of strips){
     for(let id of o.geometry.index.array)index[j++]=v+id;
     v+=o.geometry.attributes.position.count
   }
   merged.setIndex(new T.BufferAttribute(index,1));merged.computeBoundingSphere();
   first.geometry=merged;
   for(let j=strips.length-1;j>0;j--)group.remove(strips[j])
 }
 if(typeof Cable10!=='undefined'){
   for(let o of Cable10.root.children)if(o.name.startsWith('连山 · 双向承载索'))bundle(o)
 }

 // Preserve the tips, warp, UVs and wind attributes of every original
 // frond. Only the intervals between successive ribs become wider.
 const secondary=new WeakMap();
 function blades(g){
   const ids=[],p=g.attributes.position,n=p.count;
   const style=archipelagoPlants.shrubs.indexOf(g);
   if(style>=0){
      const leaves=[12,0,10,11,0,0][style];
      const last=leaves*180;
      if(!leaves||last>n||g.index)return null;
      for(let i=0;i<last;i+=180)for(let j=0;j<15;j+=3)for(let half of [0,6]){
         const a=i+j*12+half,b=a+24;
         ids.push(a,a+1,b+2,a,b+2,b+5)
      }
      for(let i=last;i<n;i++)ids.push(i)
   }else if(g.attributes.plant&&g.name==='椰树 · 复叶'&&g.index){
      const plant=g.attributes.plant.array,ix=g.index.array;
      let start=0;
      while(start<n&&plant[start*4]!==1)start++;
      const stop=start+19*24;
      if(stop>n||plant[(stop-1)*4]!==1)return null;
      let cursor=0;
      while(cursor<ix.length&&ix[cursor]<start)ids.push(ix[cursor++]);
      if(ix[cursor]!==start||ix[cursor+1]!==start+3)return null;
      for(let i=start;i<stop;i+=24){
         for(let row of [0,2,4,6])for(let k=0;k<2;k++){
           const a=i+row*3+k,b=i+min(7,row+2)*3+k;
           ids.push(a,b,b+1,a,b+1,a+1)
         }
      }
      cursor+=19*7*12;
      if(cursor>ix.length||ix[cursor]<stop)return null;
      for(;cursor<ix.length;cursor++)ids.push(ix[cursor])
   }else if(g.index&&g.attributes.uv&&/^(Sea grape|Plumeria|Pandanus)$/.test(g.name)){
      const uv=g.attributes.uv.array,ix=g.index.array;
      let v=0,i=0;
      while(v<n){
         if(uv[v*2]<0){
           if(ix[i]!==v||ix[i+1]!==v+1||ix[i+2]!==v+2)return null;
           for(let j=0;j<30;j++)ids.push(ix[i++]);v+=10;continue
         }
         if(ix[i]!==v||ix[i+1]!==v+3)return null;
         const count=uv[v*2+1]>1.5?5:6;
         for(let j=0;j<3;j++)for(let k=0;k<2;k++){
           const a=v+Math.round(j*count/3)*3+k,b=v+Math.round((j+1)*count/3)*3+k;
           ids.push(a,b,b+1,a,b+1,a+1)
         }
         v+=(count+1)*3;i+=count*12
      }
      if(i!==ix.length||v!==n)return null
   }else return null;
   return reduced(g,ids)
 }
 function distantStone(g){
    // The first step is the project's original low mesh. At the horizon,
    // pick existing textured vertices on the boundary of a coarser lattice.
    if(!g.name.startsWith('海岬远岩 · '))return horizonLOD9.stone(g);
    if(!g.index||g.index.count<516)return null;
    if(!g.boundingBox)g.computeBoundingBox();
    const c=g.boundingBox.getCenter(new V()),u=g.boundingBox.min;
    const d=g.boundingBox.getSize(new V()),scale=6.921/max(d.x,d.y,d.z);
    const src=g.attributes.position.array,sz=g.attributes.position.count;
    const cells=new Uint16Array(sz),pick=new Uint16Array(512),error=new Float32Array(512);
    for(let j=0;j<sz;j++){
      const x=src[j*3],y=src[j*3+1],z=src[j*3+2];
      const k=((x-u.x)*scale|0)+8*((y-u.y)*scale|0)+64*((z-u.z)*scale|0);
      const norm=(x-c.x)**2+(y-c.y)**2+(z-c.z)**2;
      if(norm>=error[k]){pick[k]=j;error[k]=norm}
      cells[j]=k
    }
    const x=g.index.array,ids=[];
    for(let i=0;i<x.length;i+=3){
      const a=pick[cells[x[i]]],b=pick[cells[x[i+1]]],c=pick[cells[x[i+2]]];
      if(a!==b&&b!==c&&a!==c)ids.push(a,b,c)
    }
    if(ids.length<45||ids.length>x.length*.825)return null;
    return reduced(g,ids)
 }
 const batches=[];
 function foliage(o){
    if(!o.isInstancedMesh||!o.instanceColor||!o.geometry?.attributes?.position)return;
    const g=o.geometry;
    const rocks=o.name.startsWith('山石 · ')&&/(?:wall0|bank0|stone[0-5])L$/.test(g.name);
    const shrub=o.material===archipelagoPlants.shrub;
    const leaves=o.name.startsWith('野生花木 · ');
    const palms=(o.name.startsWith('山林 · ')||o.name.startsWith('椰林 · '))&&g.name==='椰树 · 复叶';
    if(!(rocks||shrub||leaves||palms))return;
    // Only batches managed by landscapeGroup or the replanted ground layer
    // can be partitioned. Their source arrays are regenerated at each move.
    if(o.parent!==scene&&!(o.parent===world&&shrub&&!o.frustumCulled))return;
    if(o.instanceMatrix.usage!==T.DynamicDrawUsage&&!(shrub&&o.parent===world&&!o.frustumCulled))return;
    if(!secondary.has(g))secondary.set(g,rocks?distantStone(g):blades(g));
    const geometry=secondary.get(g);
    if(!geometry||geometry===g)return;
    // split() rewrites a near prefix. Re-select these sources on every
    // distance refresh even when their original indices are unchanged.
    o.userData.split10=true;
    const capacity=o.instanceMatrix.count,far=new T.InstancedMesh(geometry,o.material,capacity);
    far.name='远景 · '+(o.name||'叶丛');
    far.castShadow=o.castShadow;far.receiveShadow=o.receiveShadow;
    far.setColorAt(0,color(0xffffff));far.count=0;far.visible=false;
    far.instanceMatrix.setUsage(T.DynamicDrawUsage);far.instanceColor.setUsage(T.DynamicDrawUsage);
    far.frustumCulled=o.frustumCulled;
    if(!g.boundingSphere)g.computeBoundingSphere();
    const second=rocks&&g.name.startsWith('海岬远岩 · ');
    const clearance=second?143:rocks?42:palms?89:shrub?15:16;
    const px=second?34:rocks?67:palms?85:shrub?70:85;
    const factor=(g.boundingSphere.radius*2/px)**2;
    batches.push({o,far,pass:-1,clearance:clearance*clearance,factor,grass:shrub});
    report.bytes+=capacity*76
 }
 // These resident buffers are sized for the whole coast. Upload only the
 // active prefix after a visibility refresh. An unseen update may still
 // have a pending range, so replace it rather than accumulating ranges.
 function upload(o){
   const a=o.instanceMatrix,b=o.instanceColor;
   a.clearUpdateRanges();b.clearUpdateRanges();
   if(a.count>32&&o.count<a.count*.847){
     const n=max(1,o.count);
     a.addUpdateRange(0,16*n);b.addUpdateRange(0,3*n)
   }
 }
 function split(eye,focal){
   for(let q of batches){
     const {o,far}=q;
     if(!o.visible){if(far.visible){far.visible=false;if(q.bucket)q.bucket.dirty=true}continue}
     if(o.instanceMatrix.version===q.pass)continue;
     q.pass=o.instanceMatrix.version;
     if(q.bucket)q.bucket.dirty=true;
     let nearN=0,farN=0;
     const p=o.instanceMatrix.array,rgb=o.instanceColor.array,dest=far.instanceMatrix.array,hue=far.instanceColor.array;
     const scale=q.factor*focal*focal,minDist=q.clearance;
     for(let i=0,n=0;i<o.count;i++,n+=16){
       const x=p[n+12]-eye.x,y=p[n+13]-eye.y,z=p[n+14]-eye.z,d2=x*x+y*y+z*z;
       const size=max(p[n]**2+p[n+1]**2+p[n+2]**2,p[n+4]**2+p[n+5]**2+p[n+6]**2,p[n+8]**2+p[n+9]**2+p[n+10]**2);
       if(d2>minDist&&d2>size*scale){
         const k=farN*16,b=farN*3;
         for(let j=0;j<16;j++)dest[k+j]=p[n+j];
         hue[b]=rgb[i*3];hue[b+1]=rgb[i*3+1];hue[b+2]=rgb[i*3+2];
         farN++
       }else{
         if(nearN!==i){
           p.copyWithin(nearN*16,n,n+16);
           rgb.copyWithin(nearN*3,i*3,i*3+3)
         }
         nearN++
       }
     }
     // The original bounding sphere already encloses all visible entries,
     // so the shorter batches also share it. Leave the source's visibility
     // logic alone, including its cached empty and off-screen states.
     o.count=nearN;upload(o);
     far.count=farN;far.visible=farN>0;
     if(farN){
       if(!q.bucket){upload(far);far.instanceMatrix.needsUpdate=far.instanceColor.needsUpdate=true}
       if(o.frustumCulled&&o.boundingSphere){
         if(!far.boundingSphere)far.boundingSphere=new T.Sphere();
         far.boundingSphere.copy(o.boundingSphere)
       }
     }
   }
 }
 // Combine distance levels shared by neighbouring plant beds. Each source
 // keeps an independent visibility refresh and writes to a staging batch.
 const buckets=[],shared=new Map();
 scene.traverse(foliage);
 for(let q of batches){
   const {o,far}=q;
   const key=o.parent.id+'-'+far.geometry.id+'-'+o.material.id+'-'+(+o.castShadow);
   if(!shared.has(key))shared.set(key,[]);
   shared.get(key).push(q)
 }
 for(let chunks of shared.values()){
   const {o,far}=chunks[0];
   if(chunks.length===1){o.parent.add(far);continue}
   const capacity=chunks.reduce((n,e)=>n+e.far.instanceMatrix.count,0);
   const group=new T.InstancedMesh(far.geometry,far.material,capacity);
   group.setColorAt(0,color(0xffffff));
   group.instanceMatrix.setUsage(T.DynamicDrawUsage);group.instanceColor.setUsage(T.DynamicDrawUsage);
   group.name=far.name;group.castShadow=o.castShadow;group.receiveShadow=o.receiveShadow;
   group.count=0;group.visible=false;o.parent.add(group);
   const bucket={chunks,group,dirty:true};
   for(let q of chunks)q.bucket=bucket;
   buckets.push(bucket);report.bytes+=capacity*76
 }
 function combine(){
   for(let bucket of buckets){
     if(!bucket.dirty)continue;
     bucket.dirty=false;
     const dst=bucket.group;
     let count=0;
     for(let {far} of bucket.chunks){
        if(!far.visible||!far.count)continue;
        dst.instanceMatrix.array.set(far.instanceMatrix.array.subarray(0,16*far.count),16*count);
        dst.instanceColor.array.set(far.instanceColor.array.subarray(0,3*far.count),3*count);
        count+=far.count
     }
     dst.count=count;dst.visible=count>0;
     if(count){
       upload(dst);dst.instanceMatrix.needsUpdate=dst.instanceColor.needsUpdate=true;
       dst.computeBoundingSphere()
     }
   }
 }
 report.batches=batches.length;


  // Distant co-located opaque trim can share a single diffuse draw when
 // the original grain and fine edge glints occupy fractions of a pixel.
 // The full silhouette is remapped to a 16-bit local coordinate window.
 // Emissive glass and accent lighting stay on their original rendering path.
 const bundles=[],thin=[],choices=[];
 const retain=new WeakMap();
 for(let q of parts)retain.set(q.full,q.small);
 function inspectGroup(parent){
   let zone=parent;while(zone&&!districts.has(zone.name))zone=zone.parent;
   if(!zone)return;
   if(/路灯 · 灯杆和挑臂|护栏 · 缆索与立柱|路面标识/.test(parent.name)){
     const child=parent.children.find(o=>o.isMesh&&o.geometry.attributes.position);
     if(child){
       const g=child.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
       if(g.boundingSphere){
         child.updateWorldMatrix(true,false);
         const sphere=g.boundingSphere.clone().applyMatrix4(child.matrixWorld);
         thin.push({o:parent,sphere,d:parent.name==='路面标识'?309:239,p:parent.name==='路面标识'?.521:.436})
       }
     }
     return
   }
   if(parent.children.length<3||!/(候车席|站台|吊顶|穿林观景舱|望海站|银涧站|岚谷站|桥梁 · |双肋拱桥|观景铁道|五金与边饰|观景镜|引桥|浮桥会所|逐潮|潮摆|[双三]层水滑塔|飞鱼 · 海上跳板|海湾 · 双线|观潮茶吧|白沙 · |悬挑|檐口和主体|空中花园|立体花园|露庭|候船厅|迎宾门廊|褶幕|门庭|观景与风庭|风车|公路|连山峰顶厅|云顶换乘厅|桥墩|出发架|观景台|茶屋|观星|观景窗|珊瑚|幕厅|迎宾码头)/.test(parent.name))return;
   for(let cast of [true,false]){
      let sources=[],indices=0;
      for(let o of parent.children){
        const m=o.material,g=o.geometry;
        if(!o.isMesh||o.castShadow!==cast||!o.visible||!m?.visible||!m.isMeshPhongMaterial||m.transparent||
          m.map||!m.vertexColors||m.emissive.getHex()!==0||m.side!==T.DoubleSide||o.isInstancedMesh||
          !g.index||g.drawRange.count!==Infinity||g.attributes.uv||g.morphAttributes.position||
          !g.attributes.normal||!g.attributes.color||g.attributes.position.usage!==T.StaticDrawUsage||
          o.name!==parent.name+' · '+m.name||o.position.lengthSq()||o.quaternion.w!==1||o.scale.x!==1||o.scale.y!==1||o.scale.z!==1)continue;
        const model=retain.get(g)||g;if(model.index.count>33000)continue;
        sources.push({o,g:model});indices+=model.index.count
      }
      if(sources.length<3||indices>65000)continue;
      choices.push({parent,sources,cast,priority:indices/(sources.length-1)})
   }
 }
 function consolidate({parent,sources,cast}){
   const box=new T.Box3();
   let size=0,count=0;
   for(let q of sources){
      const g=q.g;
      if(!g.boundingBox)g.computeBoundingBox();
      box.union(g.boundingBox);size+=g.index.count;
      const map=q.remap=new Uint16Array(g.attributes.position.count);
      for(let id of g.index.array)if(!map[id])map[id]=++count
   }
   const charge=12*count+2*size;
   if(count>=65535||report.bytes+charge>=20*1024**2)return;
   const extent=box.getSize(new V()),offset=box.min,unit=max(extent.x,extent.y,extent.z,.001);
   const g=new T.BufferGeometry();
   const positions=new Uint16Array(count*3),normals=new Int8Array(count*3),colors=new Uint8Array(count*3);
   const idx=new Uint16Array(size);
   let i=0;
   for(let q of sources){
     const {position:p,normal:n,color:c}=q.g.attributes,m=q.o.material.color;
     for(let j=0;j<q.remap.length;j++){
       let k=(q.remap[j]-1)*3;if(k<0)continue;
       positions[k]=Math.round((p.getX(j)-offset.x)*65535/unit);
       positions[k+1]=Math.round((p.getY(j)-offset.y)*65535/unit);
       positions[k+2]=Math.round((p.getZ(j)-offset.z)*65535/unit);
       normals[k]=Math.round(n.getX(j)*127);normals[k+1]=Math.round(n.getY(j)*127);normals[k+2]=Math.round(n.getZ(j)*127);
       colors[k]=Math.round(min(1,m.r*c.getX(j))*255);colors[k+1]=Math.round(min(1,m.g*c.getY(j))*255);colors[k+2]=Math.round(min(1,m.b*c.getZ(j))*255)
     }
     for(let j of q.g.index.array)idx[i++]=q.remap[j]-1
   }
   g.setAttribute('position',new T.BufferAttribute(positions,3,true));
   g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
   g.setAttribute('color',new T.BufferAttribute(colors,3,true));
   g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();
   const o=R8.draw(parent,g,R8.plain,'远眺 · '+parent.name,cast);
   o.position.copy(offset);o.scale.setScalar(unit);o.visible=false;
   o.raycast=()=>{};
   o.updateWorldMatrix(true,false);
   const sphere=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);
   bundles.push({o,sphere,parent,sources:sources.map(q=>q.o),far:false,moving:parent.name==='穿林观景舱'});
   report.bytes+=charge
 }
 scene.traverse(inspectGroup);
 choices.sort((a,b)=>a.priority-b.priority);
 for(let c of choices)consolidate(c);
 choices.length=0;
 report.clusters=bundles.length;
 function architectureLOD(eye,focal){
   for(let q of thin){
      const r=max(q.d,focal*q.p)+q.sphere.radius;
      const far=eye.distanceToSquared(q.sphere.center)>r*r;
      // R8 has already applied each group's normal visibility radius.
      if(far)q.o.visible=false
   }
   for(let q of bundles){
      if(q.moving){
        q.o.updateWorldMatrix(true,false);
        q.sphere.copy(q.o.geometry.boundingSphere).applyMatrix4(q.o.matrixWorld)
      }
      const limit=max(94,focal/(q.far?5.53:4.85))+q.sphere.radius;
      const far=eye.distanceToSquared(q.sphere.center)>limit*limit;
      if(far===q.far)continue;
      q.far=far;q.o.visible=far;
      for(let o of q.sources)o.visible=!far
   }
 }


 const previous=new V(1e6,1e6,1e6);let lastFocal=0;
 function update(camera,q,always){
   const eye=camera.position;
   const focal=max(1,abs(camera.projectionMatrix.elements[5])*.5*max(420,canv.height));
   wheel?.(eye,focal);
   split(eye,focal);combine();architectureLOD(eye,focal);
   for(let a of rooms){
     const range=max(57,focal/(a.hidden?10.4:9.31));
     a.hidden=eye.distanceToSquared(a.pos)>range*range;
     if(a.hidden)a.o.visible=false
   }
   if(!always&&eye.distanceToSquared(previous)<1.32&&abs(focal-lastFocal)<1.84)return;
   previous.copy(eye);lastFocal=focal;
   const near=max(31,focal/17.343);
   let count=0;
   for(let part of parts){
      const {o,small,full,pos}=part;
      if(part.moving){
        o.updateWorldMatrix(true,false);
        pos.copy(o.isInstancedMesh?o.boundingSphere.center:part.local).applyMatrix4(o.matrixWorld)
      }
      const range=part.r+near*part.scale*(part.far?.897:1.061);
      const distant=eye.distanceToSquared(pos)>range*range;
      if(distant!==part.far){
        if(o.geometry===(part.far?small:full))o.geometry=distant?small:full;
        part.far=distant
      }
      count+=+distant
   }
   report.coarse=count
 }
 detailCallbacks.push(update);
 report.build=performance.now()-begin;
 return {report}
})();
