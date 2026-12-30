// Local diagnostic. CPU z-buffer and diffuse approximation, no original
// photography, GPU, full game, environment maps, HUD or user data.
const {createCanvas}=require('@napi-rs/canvas'),w=576,h=324;
const brief=process.env.PREVIEW==='dining';
const list=brief?['teaRoom','supperHall','teaDish','fishDish']:['approach','arcade','teaDoor','teaRoom','southDeck','scope','supperDoor','supperHall','teaDish','fishDish','copper','westFolio','arcadeNight','teaRoomNight','structure','harbour'];
const canvas=createCanvas(w,h),context=canvas.getContext('2d'),data104=context.createImageData(w,h),px=data104.data,Z=new Float32Array(w*h);
const model=G.root,ms=new T.Matrix4(),ns=new T.Matrix3(),n=new V(),v=new V(),sunDir=new V(.64,.75,.4).normalize();
const wall=Array.from(A.root.children).filter(o=>o.name.startsWith('azure'));
const threshold=()=>B.root.children.filter(o=>o.visible&&o.name.startsWith('内厅'));
const tiles=createCanvas(w*2,(h+28)*(list.length/2)),pan=tiles.getContext('2d');
const mix=(a,b,t)=>a+(b-a)*t;
const crop=(a,b)=>{const u=(-.06-a[2])/(b[2]-a[2]);return a.map((x,i)=>mix(x,b[i],u))};
function render(key){
 const params=poseList[key],night=params.minute>1150;nightMix.value=+night;
 cam.position.fromArray(params.camAt);cam.fov=params.angle;cam.lookAt(...params.look);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 for(const f of detailCallbacks)f(cam,2,true);
 scene.updateMatrixWorld(true);
 const focal=h*.5/Math.tan(rad*cam.fov*.5),my=cam.position.y;
 const layers=[model,...wall,...threshold(),Shopfront10.root],draw=[];
 for(const l of layers)l.traverseVisible(o=>{if(o.isMesh&&o.geometry.index?.count)draw.push(o)});
 draw.sort((a,b)=>Number(a.material.transparent)-Number(b.material.transparent)||a.renderOrder-b.renderOrder);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const l=j*w+i,den=v.set((i-w*.5)/focal,(h*.5-j)/focal,-1).normalize().applyQuaternion(cam.quaternion);
    const isSea=den.y<-.012,sky=night?[32,46,81]:[114,187,223],water=night?[23,44,67]:[56,157,179];
    const mist=night?[78,95,113]:[241,240,225],fade=Math.exp(-abs(den.y)*5.73);
    for(let c=0;c<3;c++)px[l*4+c]=mix((isSea?water:sky)[c],mist[c],fade*.8);
    px[l*4+3]=255;Z[l]=0
 }
 let triangles=0,calls=0;
 const fwd=new V();cam.getWorldDirection(fwd);
 for(const o of draw){
    const mat=o.material,geo=o.geometry,ix=geo.index.array,{position:p,normal:N,color:C,uv}=geo.attributes;
    if(!N)continue;
    if(!geo.boundingSphere)geo.computeBoundingSphere();
    const screen=geo.boundingSphere.clone().applyMatrix4(o.matrixWorld);
    if(!o.isInstancedMesh&&fwd.dot(screen.center.clone().sub(cam.position))<-screen.radius)continue;
    if(mat.map&&mat.onBeforeRender)mat.onBeforeRender();
    const img=mat.map?.image?.getContext&&mat.map.image;
    const tex=img&&img.width>1?img.getContext('2d').getImageData(0,0,img.width,img.height).data:null;
    let alpha=mat.opacity;
    if(mat.name.includes('低铁'))alpha=.187;
    const emitter=mat.emissive?.getHex()>0&&!tex;
    const baseColor=new T.Color(),shade=new T.Color();
    const instance=o.isInstancedMesh?o.count:1;
    calls++;triangles+=ix.length*instance/3;
    if(!instance)continue;
    const vert=Array.from({length:p.count},()=>new Float32Array(8));
    for(let a=0;a<instance;a++){
       if(o.isInstancedMesh){o.getMatrixAt(a,ms);ms.premultiply(o.matrixWorld)}else ms.copy(o.matrixWorld);
       ns.getNormalMatrix(ms);ms.premultiply(cam.matrixWorldInverse);
       baseColor.copy(mat.color||new T.Color(1,1,1));
       if(o.instanceColor)baseColor.multiply(shade.fromBufferAttribute(o.instanceColor,a));
       for(let j=0;j<p.count;j++){
          const a=vert[j];v.fromBufferAttribute(p,j).applyMatrix4(ms);
          a[0]=v.x;a[1]=v.y;a[2]=v.z;
          if(C)shade.fromBufferAttribute(C,j).multiply(baseColor);else shade.copy(baseColor);
          n.fromBufferAttribute(N,j).applyMatrix3(ns).normalize();
          const sun=abs(sunDir.dot(n)),light=night?.16+.067*sun:.505+.712*sun;
          shade.multiplyScalar(light);
          if(emitter)shade.addScaledVector?shade.addScaledVector(mat.emissive,night?1:.168):shade.add(mat.emissive);
          shade.convertLinearToSRGB();
          a[3]=255*shade.r;a[4]=255*shade.g;a[5]=255*shade.b;
          if(uv){a[6]=uv.getX(j);a[7]=uv.getY(j)}
       }
       for(let j=0;j<ix.length;j+=3){
          const a=vert[ix[j]],b=vert[ix[j+1]],c=vert[ix[j+2]];
          if(a[2]>=-.06&&b[2]>=-.06&&c[2]>=-.06)continue;
          if(a[2]<-.06&&b[2]<-.06&&c[2]<-.06)raster(a,b,c);
          else{
             let poly=[],q=c;for(const u of [a,b,c]){
                if((q[2]<-.06)!==(u[2]<-.06))poly.push(crop(q,u));
                if(u[2]<-.06)poly.push(u);q=u
             }
             for(let u=2;u<poly.length;u++)raster(poly[0],poly[u-1],poly[u])
          }
       }
    }
    function raster(a,b,c){
       const s=-1/a[2],t=-1/b[2],r=-1/c[2];
       const ax=w*.5+focal*s*a[0],ay=h*.5-focal*s*a[1],bx=w*.5+focal*t*b[0],by=h*.5-focal*t*b[1],cx=w*.5+focal*r*c[0],cy=h*.5-focal*r*c[1];
       const x0=Math.ceil(max(0,min(ax,bx,cx))),x1=min(w-1,max(ax,bx,cx));if(x0>x1)return;
       const y0=Math.ceil(max(0,min(ay,by,cy))),y1=min(h-1,max(ay,by,cy));if(y0>y1)return;
       const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(abs(det)<.00001||det>0&&mat.side===T.FrontSide)return;
       for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
          const l=j*w+i,A=((by-cy)*(i-cx)+(cx-bx)*(j-cy))/det,B=((cy-ay)*(i-cx)+(ax-cx)*(j-cy))/det,C=1-A-B;
          if(A<0||B<0||C<0)continue;
          const depth=A*s+B*t+C*r;
          if(depth<Z[l])continue;
          const u=A*s/depth,v=B*t/depth,k=1-u-v;
          let source=0;
          if(tex)source=4*(Math.floor((u*a[6]+v*b[6]+k*c[6])*img.width)+img.width*Math.floor((1-(u*a[7]+v*b[7]+k*c[7]))*img.height));
          for(let q=0;q<3;q++){
             const rgb=tex?tex[source+q]:(u*a[q+3]+v*b[q+3]+k*c[q+3]);
             px[l*4+q]=mix(px[l*4+q],rgb,alpha)
          }
          if(mat.depthWrite)Z[l]=depth
       }
    }
 }
 context.putImageData(data104,0,0);
 return {calls,triangles}
}
for(let [i,key]of list.entries()){
 const x=(i%2)*w,y=Math.floor(i/2)*(h+28);
 const result=render(key);
 pan.drawImage(canvas,x,y);pan.fillStyle='#183343';pan.fillRect(x,y+h,w,28);
 pan.font='16px Arial';pan.fillStyle='#f4eee5';pan.fillText(key+'    |    CPU geometry projection    |    '+poseList[key].angle+'°',x+16,y+h+20)
}
fs.writeFileSync(home+'/复核/'+(brief?'餐厅近景':'投影')+'.png',tiles.toBuffer('image/png'))
