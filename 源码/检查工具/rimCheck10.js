(()=>{
 // Differential test for a convex polygonal strip: union of the actual
 // registered floor bounds vs an independent winding and edge-distance
 // test of the facade itself. Check both hands and every available yaw.
 const failed=[],issues={},scanned=new Set(),byForm={},counts={buildings:0,panels:0,levels:0,vertical:0,cuts:0,tangents:0,joints:0,approaches:0};
 const nice=x=>Math.round(x*1e6)/1e6;
 function check(ok,kind,b,k,...meta){
    if(ok)return;
    issues[kind]=(issues[kind]||0)+1;
    if(failed.length<14)failed.push([kind,b.index,b.form,b.hand,k,...meta])
 }
 function footprint(ring,x,z){
    let inside=false,d=Infinity;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
       const [a,b]=ring[j],[u,v]=ring[i];
       if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside;
       const dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
       d=min(d,(x-a-dx*t)**2+(z-b-dz*t)**2)
    }
    return inside?0:Math.sqrt(d)
 }
 function supported(p,pad){
    for(const box of walls.get(locKey(p.x,p.z))||blank){
       if(box.kind==='slab'&&abs(box.top-p.y)<.0001&&hit(box,p.x,p.z,pad))return true
    }
    return false
 }
 for(const q of Boroughs10.towns)for(let b of q.buildings){
    counts.buildings++;
    byForm[b.form]=(byForm[b.form]||0)+1;
    const {ring,l,r}=Frontage10.shape(b),y=b.level[b.n];
    for(let k=0;k<=b.n;k++){
       // The centre of the stairwell slab is probed from inside the
       // thickness. No generic exterior wall is allowed to pass for it.
       const Y=b.level[k],p=b.at(0,0,Y);
       const t=surfaceAt(p.x,p.z,Y-.134);
       const lower=solidAtFoot(p.x,p.z,Y-.142,.019,.052,false);
       check(supported(p,0)&&abs(t-Y)<.001&&lower?.kind==='slab','vertical centre',b,k,nice(t),lower?.kind);
       counts.levels++
    }
    for(const side of [-1,1]){
       const edge=side<0?l:r;
       for(let j=1;j<edge.length;j++){
          counts.panels++;
          const [a,c]=edge[j-1],[u,v]=edge[j];
          // Every storey intersects points on both sides of each internal
          // join, including the diagonal immediately beside the glass.
          for(let k=0;k<=b.n;k++)for(const t of [.0001,.5,.9999]){
             const x=a+(u-a)*t-side*.091,z=c+(v-c)*t,Y=b.level[k],p=b.at(x,z,Y);
             check(supported(p,.002),'vertical seam',b,k,side,j,t);
             counts.vertical++
          }
          if(abs(u-a)>.91){
             const x=side*(max(abs(a),abs(u))-.12),z=abs(u)>abs(a)?c-.119:v+.119;
             const p=b.at(x,z,y),d=footprint(ring,x,z);
             if(d>.90){
                check(!supported(p,bodyRadius)&&surfaceAt(p.x,p.z,y)<y-.18,'outside roof',b,b.n,nice(x),nice(z),nice(d));
                counts.cuts++
             }
          }
       }
    }
    const key=[b.form,b.hand,b.c,b.s].join('/');
    if(scanned.has(key))continue;
    scanned.add(key);
    for(let j=0;j<ring.length;j++){
       const [a,c]=ring[j],[u,v]=ring[(j+1)%ring.length],dx=u-a,dz=v-c;
       const len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
       const probe=(x,z,pad,kind)=>{
          const p=b.at(x,z,y),d=footprint(ring,x,z);
          check(supported(p,pad)===(d<=pad+1e-8),kind,b,b.n,j,nice(x),nice(z),pad,nice(d))
       };
       for(let pad of [0,.062,bodyRadius,.389]){
          for(let t of [0,.000013,.173,.5,.801,.999987,1]){
             for(let eps of [-.003,0,.003]){
                probe(a+t*dx+(pad+eps)*nx,c+t*dz+(pad+eps)*nz,pad,'tangent');
                counts.tangents++
             }
          }
          for(let n=0;n<16;n++)for(let eps of [-.001,0,.001]){
             const t=n*TAU/16;
             probe(a+cos(t)*(pad+eps),c+sin(t)*(pad+eps),pad,'corner');
             counts.joints++
          }
       }
    }
    for(const p of [b.at(0,b.d+1.41,b.G+.018),b.at(0,b.dist-.38,b.kerb+.009)]){
      check(supported(p,.062),'threshold',b,0);counts.approaches++
    }
 }
 return JSON.stringify({...counts,orientations:scanned.size,byForm,issues,failed})
})()
