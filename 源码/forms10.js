// Deferred static R8 batches. Keep the original mesh nodes so initial
// material decoration, baked light bindings, signage and instance pools
// still work. Only the expensive vertex/index buffers are demand-loaded.
// Each recipe is in local space and shared by all copies of its model.
const Forms10=(()=>{
 'use strict';
 const empty=new T.BufferGeometry();
 for(const k of ['position','normal','color'])empty.setAttribute(k,new T.BufferAttribute(new Float32Array(0),3));
 empty.setIndex([]);empty.boundingSphere=new T.Sphere(new T.Vector3(),0);
 empty.boundingBox=new T.Box3().setFromCenterAndSize(new T.Vector3(),new T.Vector3());
 const recipes=new WeakMap(),sourceSet=new WeakSet(),orders=['YXZ','XYZ','ZXY','YZX','ZYX','XZY'];
 const metrics={templates:0,instances:0,commands:0,parameters:0,sourceBytes:0,live:0,residentBytes:0,peak:0,builds:0,releases:0};
 const bytes=g=>{
    let n=g.index?.array.byteLength||0;
    for(const k in g.attributes)n+=g.attributes[k].array.byteLength;
    return n
 };
 const materialName=(p,m)=>p.name+' · '+m.name;
 // Milled profiles, courses of stone and cabinet faces repeat many exact
 // coordinates. Index those scalars in a small per-material dictionary.
 // No rounding of contact heights and no persistent JS arrays of numbers.
 function seal(b){
    const src=b.v,n=b.n;
    if(n>=80){
       const bits=new Uint32Array(src.buffer,0,n*2);
       const cap=Math.min(65536,n),table=new Uint32Array(1<<Math.ceil(Math.log2(2*cap)));
       const mask=table.length-1,codes=new Uint16Array(n),keys=new Float64Array(cap);
       let used=0;
       for(let i=0;i<n;i++){
          let h=Math.imul(bits[2*i],0x9e3779b1)^Math.imul(bits[2*i+1],0x85ebca6b);
          let k=(h^(h>>>16))&mask,j=table[k];
          while(j&&!Object.is(src[i],keys[j-1])){
             k=(k+1)&mask;j=table[k]
          }
          if(!j){
             if(used===cap){used=-1;break}
             keys[used]=src[i];table[k]=j=++used
          }
          codes[i]=j-1
       }
       if(used>0&&used*8+codes.byteLength<n*7){
          b.keys=keys.slice(0,used);b.v=codes;
          return b.keys.byteLength+codes.byteLength
       }
    }
    if(n!==src.length)b.v=src.slice(0,n);
    return b.v.byteLength
 }
 // Store dimensions, not triangles. Doubles retain authoring precision
 // through bevels and local rotations. An RGB colour or quaternion is
 // copied immediately so a caller can safely reuse a scratch object.
 function model(parent,cast=true){
    const rows=new Map(),refs=new Map(),shapes=[],rgb=new T.Color();
    function start(m,k,c,n){
       let b=rows.get(m);
       if(!b){
          b={m,n:0,v:new Float64Array(96),slots:[],g:null};
          rows.set(m,b)
       }
       const min=b.n+n+4;
       if(min>b.v.length){
          const a=new Float64Array(Math.max(min,b.v.length*2));
          a.set(b.v);b.v=a
       }
       if(Number.isInteger(c)&&c>=0&&c<=0xffffff)b.v[b.n++]=c*8+k;
       else{
          rgb.set(c);
          b.v[b.n++]=-k-1;b.v[b.n++]=rgb.r;b.v[b.n++]=rgb.g;b.v[b.n++]=rgb.b
       }
       metrics.commands++;return b
    }
    function six(b,x,y,z,w,h,d){
       const v=b.v,i=b.n;
       v[i]=x;v[i+1]=y;v[i+2]=z;v[i+3]=w;v[i+4]=h;v[i+5]=d;b.n+=6
    }
    function point(b,p){
       const v=b.v,i=b.n;
       v[i]=p[0];v[i+1]=p[1];v[i+2]=p[2];b.n+=3
    }
    function turn(b,r){
       const v=b.v;
       if(!r)v[b.n++]=0;
       else if(r.isQuaternion){
          v[b.n++]=-1;v[b.n++]=r.x;v[b.n++]=r.y;v[b.n++]=r.z;v[b.n++]=r.w
       }else{
          const order=r.isEuler?r.order:r[3];
          v[b.n++]=1+Math.max(0,orders.indexOf(order));
          if(r.isEuler){v[b.n++]=r.x;v[b.n++]=r.y;v[b.n++]=r.z}
          else point(b,r)
       }
    }
    function panel(x,y,z,w,h,d,c,m=R8.plain,r=0,q=null){
       if(!(w>0&&h>0&&d>0))return;
       const b=start(m,0,c,12);
       six(b,x,y,z,w,h,d);b.v[b.n++]=r;turn(b,q)
    }
    function bulb(x,y,z,w,h,d,c,m=R8.plain,q=null){
       if(!(w>0&&h>0&&d>0))return;
       const b=start(m,1,c,11);
       six(b,x,y,z,w,h,d);turn(b,q)
    }
    function disc(x,y,z,r,h,c,m=R8.plain,n=40){
       if(r>0&&h>0)six(start(m,2,c,6),x,y,z,r,h,n)
    }
    function pole(a,t,r,c,m=R8.plain,n=12){
       if(!(r>0)||Math.hypot(t[0]-a[0],t[1]-a[1],t[2]-a[2])<1e-6)return;
       const b=start(m,3,c,8);
       point(b,a);point(b,t);b.v[b.n++]=r;b.v[b.n++]=n
    }
    function face(a,t,u,v,c,m=R8.plain){
       const b=start(m,4,c,12);
       point(b,a);point(b,t);point(b,u);point(b,v)
    }
    function primitive(g,x,y,z,w,h,d,c,m=R8.plain,q=null,r=0){
       if(!(w>0&&h>0&&d>0))return;
       let j=refs.get(g);
       if(j===undefined){
          j=shapes.length;refs.set(g,j);shapes.push(g);
          if(!sourceSet.has(g)){metrics.sourceBytes+=bytes(g);sourceSet.add(g)}
       }
       const b=start(m,5,c,13);
       six(b,x,y,z,w,h,d);b.v[b.n++]=j;b.v[b.n++]=r;turn(b,q)
    }
    function pipe(p,r,c,m=R8.plain,n=7,steps=0){
       if(p.length<2)return;
       if(p.length===2)return pole(p[0],p[1],r,c,m,n);
       const b=start(m,6,c,4+p.length*3);
       b.v[b.n++]=p.length;b.v[b.n++]=r;b.v[b.n++]=n;b.v[b.n++]=steps;
       for(const a of p)point(b,a)
    }
    function hoop(x,y,z,r,t,c,m=R8.brushed,axis='y',n=36){
       const b=start(m,7,c,7);
       six(b,x,y,z,r,t,n);b.v[b.n++]=axis==='y'?1:axis==='x'?2:0
    }
    function end(){
       if(!rows.size)return parent;
       const bundle={rows:[],shapes,live:false,seen:0,hold:0,bytes:0};
       for(const b of rows.values()){
          metrics.parameters+=seal(b);
          b.index=parent.children.length;
          b.slots.push(R8.draw(parent,empty,b.m,materialName(parent,b.m),cast));
          bundle.rows.push(b)
       }
       // No temporary assembly map or per-primitive object array survives.
       rows.clear();refs.clear();
       recipes.set(parent,bundle);metrics.templates++;metrics.instances++;
       return parent
    }
    return {parent,panel,box:panel,bulb,disc,pole,face,primitive,pipe,hoop,end}
 }
 function share(source,target){
    const a=recipes.get(source);if(!a)return;
    for(const b of a.rows){
       const node=target.children[b.index];
       node.geometry=b.g||empty;b.slots.push(node)
    }
    recipes.set(target,a);metrics.instances++
 }
 // Expand one material at a time. The next model never retains the
 // previous material's temporary R8 arrays. The actual renderer always
 // sees the original material of its own decorated mesh, not the scratch.
 function expand(row,shapes){
    const v=row.keys?new Float64Array(row.n):row.v,m=row.m,root=new T.Group(),out=R8.model(root,false);
    if(row.keys)for(let i=0;i<row.n;i++)v[i]=row.keys[row.v[i]];
    let j=0;
    const rgba=new T.Color(),quat=new T.Quaternion(),angles=[0,0,0,'YXZ'];
    const A=[0,0,0],B=[0,0,0],C=[0,0,0],D=[0,0,0];
    function point(p){p[0]=v[j++];p[1]=v[j++];p[2]=v[j++];return p}
    function rotation(){
       const tag=v[j++];
       if(tag===0)return null;
       if(tag===-1)return quat.set(v[j++],v[j++],v[j++],v[j++]);
       angles[3]=orders[tag-1];return point(angles)
    }
    while(j<v.length){
       const header=v[j++],code=header<0?-header-1:header%8;
       const c=header<0?rgba.setRGB(v[j++],v[j++],v[j++]):Math.floor(header/8);
       if(code===3)out.pole(point(A),point(B),v[j++],c,m,v[j++]);
       else if(code===4)out.face(point(A),point(B),point(C),point(D),c,m);
       else if(code===6){
          const len=v[j++],r=v[j++],n=v[j++],steps=v[j++],path=[];
          for(let i=0;i<len;i++)path.push(point([]));
          out.pipe(path,r,c,m,n,steps)
       }else{
          const x=v[j++],y=v[j++],z=v[j++],w=v[j++],h=v[j++],d=v[j++];
          if(code===0)out.panel(x,y,z,w,h,d,c,m,v[j++],rotation());
          else if(code===1)out.bulb(x,y,z,w,h,d,c,m,rotation());
          else if(code===2)out.disc(x,y,z,w,h,c,m,d);
          else if(code===5){
             const g=shapes[v[j++]],r=v[j++];out.primitive(g,x,y,z,w,h,d,c,m,rotation(),r)
          }else{
             const a=v[j++];out.hoop(x,y,z,w,h,c,m,a===1?'y':a===2?'x':'z',d)
          }
       }
    }
    out.end();
    return root.children[0]?.geometry||empty
 }
 function load(a){
    if(a.live)return;
    for(const b of a.rows){
       b.g=expand(b,a.shapes);
       a.bytes+=bytes(b.g);
       for(const o of b.slots)o.geometry=b.g
    }
    a.live=true;
    metrics.residentBytes+=a.bytes;metrics.peak=Math.max(metrics.peak,metrics.residentBytes);
    metrics.builds++;metrics.live++
 }
 function drop(a){
    if(!a.live)return;
    for(const b of a.rows){
       for(const o of b.slots)o.geometry=empty;
       if(b.g!==empty)b.g.dispose();
       b.g=null
    }
    metrics.residentBytes-=a.bytes;a.live=false;a.bytes=0;metrics.live--;metrics.releases++
 }
 // Reconcile all addresses before releasing anything. A teleport to a
 // second copy of a template therefore does not regenerate it. A small
 // hysteresis band avoids churn while standing at a visibility boundary.
 function pool(){
    const current=new Set(),want=[];
    let epoch=0;
    function begin(){epoch++;want.length=0}
    function mark(group,show,distance2,limit){
       const a=recipes.get(group);
       if(!a)return;
       if(show){
          if(a.seen!==epoch&&!current.has(a))want.push(a);
          a.seen=epoch;a.hold=epoch
       }else if(a.live&&epoch-a.seen<=10&&distance2<(limit+12)**2)a.hold=epoch
    }
    function end(){
       for(const a of current)if(a.hold!==epoch){
          current.delete(a);a.onStage=false;if(!a.pins)drop(a)
       }
       for(const a of want){load(a);a.onStage=true;current.add(a)}
       want.length=0
    }
    return {begin,mark,end}
 }
 // For the offline annex light exporter. Never called by gameplay.
 function pin(group){
    const a=recipes.get(group);if(!a)return ()=>{};
    let held=true;
    a.pins=(a.pins||0)+1;load(a);
    return ()=>{
       if(!held)return;
       held=false;a.pins--;if(!a.pins&&!a.onStage)drop(a)
    }
 }
 return {model,share,pool,pin,metrics}
})();
