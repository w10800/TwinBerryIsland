 // Offline station model: +Y up in metres, origin at the top of the
 // astronomical dial. Both seat centres use the same mesh per density.
 const teaForms47=__TEA47__;
 function mesh47(tier){
    const [n,m,compressed]=teaForms47[tier],stride=21,size=n*stride;
    const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(compressed):new Uint8Array(islandBytes(compressed));
    const raw=new Uint8Array(size+2*m);
    let at=0,out=0;
    while(at<bytes.length){
       const header=bytes[at++];
       if(header<128){
          raw.set(bytes.subarray(at,at+header+1),out);out+=header+1;at+=header+1
       }else{
          const prior=bytes[at++]|(bytes[at++]<<8);
          if(!prior||prior>out)throw Error('等月茶席 · 网格流越界');
          for(let j=0;j<header-124;j++,out++)raw[out]=raw[out-prior]
       }
    }
    if(out!==raw.length)throw Error('等月茶席 · 数据不完整');
    const p=new Float32Array(n*3),uv=new Float32Array(n*2),normal=new Int16Array(n*3);
    const tangent=new Int16Array(n*4),c=new Uint16Array(n*3),s=new Uint8Array(n*4);
    const ix=new Uint16Array(m),inv=new Uint16Array(256);
    for(let i=0;i<256;i++){
       const q=i/255;inv[i]=Math.round(65535*(q<=.04045?q/12.92:Math.pow((q+.055)/1.055,2.4)))
    }
    // Signed little-endian coordinates and 96 mm UV repeats. No seam
    // welding, position clamping, material splitting or UV reconstruction.
    const pair=i=>((raw[i]|raw[i+n]<<8)<<16)>>16;
    function oct(i,b,k){
       let x=raw[i]/127.5-1,y=raw[i+n]/127.5-1,z=1-abs(x)-abs(y);
       if(z<0){
          const u=(1-abs(y))*(x<0?-1:1);y=(1-abs(x))*(y<0?-1:1);x=u
       }
       const f=32767/Math.sqrt(x*x+y*y+z*z);
       b[k]=Math.round(x*f);b[k+1]=Math.round(y*f);b[k+2]=Math.round(z*f)
    }
    for(let i=0;i<n;i++){
       const a=i*3,b=i*4,j=i*2;
       p[a]=pair(i)/64000;p[a+1]=pair(i+2*n)/128000;p[a+2]=pair(i+4*n)/64000;
       uv[j]=pair(i+6*n)/2048;uv[j+1]=pair(i+8*n)/2048;
       oct(i+10*n,normal,a);oct(i+12*n,tangent,b);
       const nx=normal[a],ny=normal[a+1],nz=normal[a+2];
       const r=(nx*tangent[b]+ny*tangent[b+1]+nz*tangent[b+2])/(nx*nx+ny*ny+nz*nz);
       const tx=tangent[b]-r*nx,ty=tangent[b+1]-r*ny,tz=tangent[b+2]-r*nz;
       const f=32767/Math.sqrt(tx*tx+ty*ty+tz*tz);
       tangent[b]=Math.round(tx*f);tangent[b+1]=Math.round(ty*f);tangent[b+2]=Math.round(tz*f);
       const tag=raw[i+n*14];tangent[b+3]=tag&128?-32767:32767;
       c[a]=inv[raw[i+n*15]];c[a+1]=inv[raw[i+n*16]];c[a+2]=inv[raw[i+n*17]];
       s[b]=raw[i+n*18];s[b+1]=raw[i+n*19];s[b+2]=raw[i+n*20];s[b+3]=tag&127
    }
    for(let i=0,cursor=0;i<m;i++)cursor=ix[i]=cursor+raw[size+i]+(raw[size+i+m]<<8);
    const g=new T.BufferGeometry();g.name='等月 · '+(tier?'近席':'中景');
    for(const [name,v,n,normalized] of [['position',p,3,false],['uv',uv,2,false],
       ['normal',normal,3,true],['tangent',tangent,4,true],['color',c,3,true],['service47',s,4,true]])
       g.setAttribute(name,new T.BufferAttribute(v,n,normalized));
    g.setIndex(new T.BufferAttribute(ix,1));
    g.computeBoundingSphere();g.computeBoundingBox();
    teaForms47[tier]=null;
    return g
 }
 function setting47(parent,roof){
    const mat=deckMaterial47(),empty=new T.BufferGeometry(),chairs=[],batches=[];
    empty.setAttribute('position',new T.Float32BufferAttribute([],3));
    empty.boundingSphere=new T.Sphere(new V(),0);
    for(let i=0;i<2;i++){
       const o=new T.InstancedMesh(empty,mat,2);
       o.name='星历茶席 · '+(i?'近席':'中景');
       o.castShadow=false;o.receiveShadow=true;o.visible=false;o.count=0;
       o.userData.tea47=true;o.userData.keepFloats=true;
       o.instanceMatrix.setUsage(T.DynamicDrawUsage);
       parent.add(o);batches.push({o,mask:0})
    }
    const add=(x,h,z)=>chairs.push({x,z,h,fine:false,matrix:new T.Matrix4().makeTranslation(x,h,z)});
    function update(camera,q){
       const e=camera.position,x=e.x+59,y=e.y-roof,z=e.z-122.2;
       let full=0,mid=0;
       if(y>-.2&&y<12&&abs(x)<17&&abs(z-4.457)<11){
          // Same visibility cut as the existing letter, prop and pastries.
          // Match the parent's cut directly on the first frame of a warp.
          const range=9.552*(q===0?.719:q===1?.886:1);
          const lens=max(.315,min(1.16,Math.tan(camera.fov*PI/360)/.62487));
          for(let j=0;j<chairs.length;j++){
             const a=chairs[j],dx=x-a.x;
             if(dx*dx+(y-.7)**2+(z-4.457)**2>=range*range){a.fine=false;continue}
             const limit=((q===0?1.28:q===1?2.73:3.72)+(a.fine?.431:0))/lens;
             a.fine=dx*dx+(y-a.h-.089)**2+(z-a.z)**2<limit*limit;
             if(a.fine)full|=1<<j;else mid|=1<<j
          }
       }
       for(let i=0;i<2;i++){
          const batch=batches[i],o=batch.o,mask=i?full:mid;
          if(mask===batch.mask)continue;
          o.visible=!!mask;o.count=0;batch.mask=mask;
          if(!mask)continue;
          if(o.geometry===empty)o.geometry=mesh47(i);
          for(let j=0;j<chairs.length;j++)if(mask&(1<<j))o.setMatrixAt(o.count++,chairs[j].matrix);
          o.instanceMatrix.needsUpdate=true;o.computeBoundingBox();o.computeBoundingSphere()
       }
    }
    return {add,update}
 }
