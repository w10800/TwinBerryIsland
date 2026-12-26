(()=>{
 const info={},f=u=>+u.toFixed(3),add=(key,v)=>{let q=info[key];if(!q)info[key]=[v.t,v.t,v.u,v.k];else q[1]=Math.max(q[1],v.t)};
 state.started=true;warpTo('middle');moveView(state.time,1);detailCallbacks.forEach(h=>h(cam,2,true));scene.updateMatrixWorld(true);
 let meshes=[];
 for(let a of [Tram.hub,Retreat.building,Tracks.hub,FallsHall.hall,Crags.reef]){
   a.traverseVisible(o=>{
    if(o.isMesh&&o.geometry?.attributes.position&&o.material.visible&&!o.material.transparent&&!Tram.cars.includes(o.parent))meshes.push(o)
   })
 }
 const segs=[];
 for(let [j,g] of Ridge.guides.entries())for(let k of [-1,1])for(let i=0;i<=920;i++){
   const t=i/920,p=g.socket(t,k),yaw=g.axis(t);
   const inv=new T.Matrix4().makeRotationY(-yaw).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
   segs.push({p,t:f(t),u:j,k,inv})
 }
 const cells=new Map(),key=(u,v,h)=>u*100000+v*100+h;
 for(let item of segs){
    const {x,y,z}=item.p;
    for(let xx=Math.floor((x-1.7)/4);xx<=Math.floor((x+1.7)/4);xx++)for(let zz=Math.floor((z-1.7)/4);zz<=Math.floor((z+1.7)/4);zz++)for(let yy=Math.floor((y-.26)/4);yy<=Math.floor((y+5.746)/4);yy++){
      let k=key(xx,zz,yy);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item)
    }
 }
 const body=new T.Box3(new V(-.968,-.203,-1.121),new V(.968,2.337,1.121)),pole=new T.Box3(new V(-.064,2.337,-.067),new V(.064,5.788,.067));
 const a=new V,b=new V,c=new V,tri=new T.Triangle();
 let triangles=0;
 for(let o of meshes){
   const g=o.geometry,pos=g.attributes.position,idx=g.index?.array,n=idx?.length||pos.count;
   for(let l=0;l<n-2;l+=3){
     a.fromBufferAttribute(pos,idx?idx[l]:l).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(pos,idx?idx[l+1]:l+1).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(pos,idx?idx[l+2]:l+2).applyMatrix4(o.matrixWorld);
     let x1=min(a.x,b.x,c.x),x2=max(a.x,b.x,c.x),y1=min(a.y,b.y,c.y),y2=max(a.y,b.y,c.y),z1=min(a.z,b.z,c.z),z2=max(a.z,b.z,c.z);
     if(x1> -144.7||z1> -16||x2< -177.46||z2< -75.4)continue;
     triangles++;
     for(let xx=Math.floor(x1/4);xx<=Math.floor(x2/4);xx++)for(let zz=Math.floor(z1/4);zz<=Math.floor(z2/4);zz++)for(let yy=Math.floor(y1/4);yy<=Math.floor(y2/4);yy++){
       let it=cells.get(key(xx,zz,yy));if(!it)continue;
       for(let v of it){
         let p=v.p;
         if(p.y+5.79<y1||p.y-.205>y2||p.x+1.485<x1||p.x-1.485>x2||p.z+1.485<z1||p.z-1.485>z2)continue;
         tri.a.copy(a).applyMatrix4(v.inv);tri.b.copy(b).applyMatrix4(v.inv);tri.c.copy(c).applyMatrix4(v.inv);
         let tag=body.intersectsTriangle(tri)?'base':pole.intersectsTriangle(tri)?'cable':null;
         if(tag==='cable'&&/牵引索|索轮接触面/.test(o.name))continue; if(tag)add(v.u+'/'+v.k+'/'+tag+'/'+o.name+' '+Math.round(x1)+' '+Math.round(y1)+' '+Math.round(z1),v)
       }
     }
   }
 }
 return JSON.stringify({failed:Object.keys(info).length,count:segs.length,triangles,errors:Object.keys(info).length,items:Object.entries(info).reduce((d,[k,v])=>{let n=k.replace(/ +-?[\d.]+ +-?[\d.]+ +-?[\d.]+$/,'');d[n]=d[n]?[min(d[n][0],v[0]),max(d[n][1],v[1]),d[n][2]+1,d[n][3]]:[v[0],v[1],1,k];return d},{})})
})()
