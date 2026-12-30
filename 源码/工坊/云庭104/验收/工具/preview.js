// Small, unlit CPU projection for proportion and sightline review only.
const region=args.find(a=>a.startsWith('--set='))?.slice(6)||'bay';
let shots=(args.includes('--detail')?details[region]:collections[region])||JSON.parse(args.find(a=>a.startsWith('--shots='))?.slice(8)||'[["A",3,"entry"],["A",4,"desk"],["A",12,"link"],["B",7,"entry"],["B",9,"lab"],["A",32,"top"]]');
if(custom){
 const names=args.find(s=>s.startsWith('--subjects=')).slice(11).split(',');
 shots=names.map(name=>{
    const tag=custom.index.find(o=>o.id===name),r=A.find(tag.floor),v=custom.poses[name],p=v.camAt,l=v.look;
    return [r.t.key,r.floor,name,p[0]-r.x,p[2]-r.z,l[0]-r.x,l[2]-r.z,p[1]-r.y,l[1]-r.y]
 })
}
const W=546,H=310,canvas=Canvas.createCanvas(W*2,H*Math.ceil(shots.length/2)),c=canvas.getContext('2d'),poses={};
const tap=new Map();
function pix(o){
 const t=o.material.map;if(!t)return null;
 o.material.onBeforeRender();
 const img=t.image;if(!img?.width)return null;
 if(!tap.has(img)){
  const g=Canvas.createCanvas(img.width,img.height).getContext('2d');g.drawImage(img,0,0);tap.set(img,g.getImageData(0,0,img.width,img.height));
 }
 return tap.get(img)
}
for(const [j,[key,n,view,x1,z1,x2,z2,y1=1.61,y2=1.31]] of shots.entries()){
 const t=A.index.get('city'+region+'_twin-'+key),r=t.levels[n-1],xx=j%2*W,yy=Math.floor(j/2)*H;
 const aim=r.points.find(p=>p.kind===(view==='desk'?'office':'study'));
 const center=view==='entry',rise=r.stop.z-r.z;
 let x=x1??(center?.174:view==='link'?1.18:view==='top'?-1.4:0),z=z1??(center?rise:view==='link'?-1.015:view==='top'?.98:1.934);
 let X=x2??(center?-2.6:view==='link'?8:view==='top'?4:aim?.tx||0),Z=z2??(center?5.161:view==='link'?-.14:view==='top'?4.75:aim?.tz||-2);
 const kind={Office:'office',Device:'study',Lunch:'restaurant',Exhibit:'exhibit',Dining:'table'}[view];
 if(kind){
   const p=r.points.find(o=>o.kind===kind);
   x=p.x-r.x+(x1||0);z=p.z-r.z+(z1||0);X=p.tx??p.x-r.x;Z=p.tz??(p.z-r.z+1.11)
 }
 cam.position.set(r.x+x,r.y+y1,r.z+z);cam.lookAt(r.x+X,r.y+y2,r.z+Z);
 cam.fov=68;cam.aspect=W/H;cam.updateProjectionMatrix();cam.updateMatrixWorld();place(r.x+x,r.z+z,0,0,r.y);
 const id=custom?view:region+key+n+view,h=solidAtFoot(P.x,P.z,P.y,.302,1.82,false);
 if(h)console.log('station',id,h.kind);
 poses[id]={camAt:cam.position.toArray(),look:[r.x+X,r.y+y2,r.z+Z],angle:68,minute:865,pose:[P.x,P.z,0,-.1,r.y]};
 A.update(cam,2);Shopfront10.render(cam,2);
 await Promise.all(mapLoad);
 scene.updateMatrixWorld(true);
 const M=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const fr=new T.Frustum().setFromProjectionMatrix(M),color=new T.Color(),v=new T.Vector4(),no=new V();
 const bg=c.createLinearGradient(0,yy,0,yy+H);bg.addColorStop(0,'#9acbe2');bg.addColorStop(.55,'#dde9e9');bg.addColorStop(.56,'#80b3ba');bg.addColorStop(1,'#52798a');c.fillStyle=bg;c.fillRect(xx,yy,W,H);
 const im=c.getImageData(xx,yy,W,H),dst=im.data,depth=new Float32Array(W*H);
 function draw(o,matrix){
   const g=o.geometry,mat=o.material;if(mat.transparent&&!mat.map||mat.isShaderMaterial||mat.isMeshDepthMaterial)return;
   const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,index=g.index?.array,tex=U&&pix(o);
   const NM=new T.Matrix3().getNormalMatrix(matrix),pm=M.clone().multiply(matrix),pts=new Array(P.count);
   for(let i=0;i<P.count;i++){
      v.set(P.getX(i),P.getY(i),P.getZ(i),1).applyMatrix4(pm);
      if(C&&mat.vertexColors)color.fromBufferAttribute(C,i);else color.set(0xffffff);
      if(mat.color)color.multiply(mat.color);
      if(N&&!mat.isMeshBasicMaterial&&!tex){
         no.fromBufferAttribute(N,i).applyMatrix3(NM).normalize();
         color.multiplyScalar(.64+.14*no.x+.32*no.y+.13*no.z)
      }else if(mat.isMeshBasicMaterial&&!tex)color.addScalar(.49);
      color.convertLinearToSRGB();
      pts[i]=[v.x,v.y,v.w,color.r*255,color.g*255,color.b*255,U?U.getX(i):0,U?U.getY(i):0]
   }
   function project(a){const w=1/a[2];return [(1+a[0]*w)*W/2,(1-a[1]*w)*H/2,w,a[3],a[4],a[5],a[6]*w,a[7]*w]}
   function tri(a,b,c){
     let x0=max(0,Math.ceil(min(a[0],b[0],c[0]))),x1=min(W-1,max(a[0],b[0],c[0])),y0=max(0,Math.ceil(min(a[1],b[1],c[1]))),y1=min(H-1,max(a[1],b[1],c[1]));
     if(x0>x1||y0>y1)return;
     const h=b[0]-a[0],i=b[1]-a[1],k=c[0]-a[0],l=c[1]-a[1],det=h*l-i*k;
     if(abs(det)<.0001||mat.side===T.FrontSide&&det>0)return;
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const dx=x-a[0],dy=y-a[1],r=(dx*l-dy*k)/det,t=(dy*h-dx*i)/det,b0=1-r-t;
        if(min(b0,r,t)<0)continue;
        const id=y*W+x,d=a[2]*b0+r*b[2]+t*c[2];if(d<depth[id])continue;
        let at=0;
        if(tex){
           const u=(a[6]*b0+b[6]*r+c[6]*t)/d,v=1-(a[7]*b0+b[7]*r+c[7]*t)/d;
           at=4*(clamp(Math.floor(u*tex.width),0,tex.width-1)+tex.width*clamp(Math.floor(v*tex.height),0,tex.height-1));
           if(tex.data[at+3]<100)continue
        }
        depth[id]=d;
        for(let j=0;j<3;j++)dst[id*4+j]=(a[j+3]*b0+b[j+3]*r+c[j+3]*t)*(tex?tex.data[at+j]/255:1)
     }
   }
   for(let n=0;n<(index?.length||P.count);n+=3){
      const A=pts[index?index[n]:n],B=pts[index?index[n+1]:n+1],C=pts[index?index[n+2]:n+2];
      if(max(A[2],B[2],C[2])<=.065)continue;
      if(min(A[2],B[2],C[2])>.065){tri(project(A),project(B),project(C));continue}
      const clip=[],v=[A,B,C];
      for(let i=0;i<3;i++){
         const a=v[i],b=v[(i+1)%3];
         if(a[2]>.065)clip.push(project(a));
         if((a[2]>.065)!==(b[2]>.065)){
            const t=(.065-a[2])/(b[2]-a[2]);clip.push(project(a.map((p,j)=>p+(b[j]-p)*t)))
         }
      }
      for(let j=1;j<clip.length-1;j++)tri(clip[0],clip[j],clip[j+1])
   }
 }
 const add=o=>{
   if(!o.isMesh||!o.visible||o.frustumCulled&&!fr.intersectsObject(o))return;
   if(o.isInstancedMesh){for(let i=0;i<o.count;i++){
      const mat=new T.Matrix4();o.getMatrixAt(i,mat);draw(o,mat.premultiply(o.matrixWorld))
   }}else draw(o,o.matrixWorld)
 };
 r.host.root.traverseVisible(add);Shopfront10.root.traverseVisible(add);
 c.putImageData(im,xx,yy);c.fillStyle='#12383b';c.fillRect(xx,yy,128,21);c.fillStyle='#fff';c.font='13px Arial';c.fillText(id,xx+5,yy+15);
 c.strokeStyle='#fff';c.strokeRect(xx,yy,W,H)
}
const title=args.find(a=>a.startsWith('--name='))?.slice(7)||region;
save(title+'.jpg',canvas.toBuffer('image/jpeg',92));if(!custom)write(title+'-poses',poses)
