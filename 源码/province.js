// Master plan in metres. A 3.60 km² play boundary surrounds the two
// connected shores, the service island, offshore cays and the navigable water.
// Distance is negative inland. The local bay retains its original 75 cm grid.
function surveyIsland9(data){
 const cfg=data.districts,[cx,cz]=cfg.center,[rx,rz]=cfg.boundary;
 const X0=-1280,Z0=-1585,step=1.25,W=2048,H=1664;
 function spline(control){
   const c=new T.CatmullRomCurve3(control.map(([x,z])=>new V(x,0,z)),true,'centripetal');
   return c.getPoints(control.length*13).slice(0,-1).map(p=>[p.x,p.z])
 }
 const rocks=[spline(cfg.west),spline(cfg.east),spline(cfg.port),...cfg.small.map(spline)];
 const bounds=(x,z)=>(x-cx)**2/(rx*rx)+(z-cz)**2/(rz*rz)<1;
 // Rasterise rings in bounded grids and merge their signed distances, never
 // adding a false beach at an overlap between the old and the new shoreline.
 function grid(points,x0,z0,width,height,cell){
   const s=1/cell,B=new Float32Array(width*height).fill(6000);
   const edges=points.map(([x,z])=>[(x-x0)*s,(z-z0)*s]);
   const rows=Array.from({length:height},()=>[]);
   for(let j=0;j<edges.length;j++){
     let [a,b]=edges[j],[c,d]=edges[(j+1)%edges.length],vx=c-a,vz=d-b,dd=vx*vx+vz*vz;
     if(dd<1e-10)continue;
     for(let y=Math.ceil(min(b,d));y<max(b,d);y++)if(y>=0&&y<height)rows[y].push(a+vx*(y-b)/vz);
     for(let y=max(0,Math.floor(min(b,d))-4);y<=min(height-1,max(b,d)+4);y++)
     for(let u=max(0,Math.floor(min(a,c))-4);u<=min(width-1,max(a,c)+4);u++){
       let k=clamp(((u-a)*vx+(y-b)*vz)/dd,0,1),n=y*width+u;
       B[n]=min(B[n],sqrt((u-a-vx*k)**2+(y-b-vz*k)**2))
     }
   }
   const N=width;
   for(let j=1;j<height-1;j++)for(let i=N*j+1;i<N*j+N-1;i++){
     let m=min(B[i],B[i-1]+1,B[i-N]+1,B[i-N-1]+1.41421,B[i-N+1]+1.41421);
     if(j>=2&&i%N>=2&&i%N<N-2)m=min(m,B[i-2*N-1]+2.236,B[i-2*N+1]+2.236,B[i-N-2]+2.236,B[i-N+2]+2.236);
     B[i]=m
   }
   for(let j=height-2;j>0;j--)for(let i=N*j+N-2;i>N*j;i--){
     let m=min(B[i],B[i+1]+1,B[i+N]+1,B[i+N-1]+1.41421,B[i+N+1]+1.41421);
     if(j<height-2&&i%N>=2&&i%N<N-2)m=min(m,B[i+2*N-1]+2.236,B[i+2*N+1]+2.236,B[i+N-2]+2.236,B[i+N+2]+2.236);
     B[i]=m
   }
   for(let j=0;j<height;j++){
     let r=rows[j].sort((a,b)=>a-b);
     for(let k=0;k<r.length-1;k+=2)for(let i=Math.ceil(r[k]);i<r[k+1];i++)if(i>=0&&i<N)B[j*N+i]*=-1
   }
   for(let n=0;n<B.length;n++)B[n]*=cell;
   return B
 }
 const local=grid(data.shore,-384,-384,1024,1024,.75);
 const broad=new Float32Array(W*H).fill(1000);
 for(const loop of rocks){
   const ax=loop.map(a=>a[0]),az=loop.map(a=>a[1]);
   let a=max(0,Math.floor((min(...ax)-X0-187)/step)),b=min(W-1,Math.ceil((max(...ax)-X0+187)/step));
   let c=max(0,Math.floor((min(...az)-Z0-187)/step)),d=min(H-1,Math.ceil((max(...az)-Z0+187)/step));
   const n=b-a+1,part=grid(loop,X0+a*step,Z0+c*step,n,d-c+1,step);
   for(let y=c;y<=d;y++)for(let x=a;x<=b;x++){
      let k=y*W+x; broad[k]=min(broad[k],part[(y-c)*n+x-a])
   }
 }
 function read(B,w,h,u,v){
   if(u<1||v<1||u>=w-2||v>=h-2)return 1000;
   let x=u|0,z=v|0,i=z*w+x,a=u-x,b=v-z;
   return (B[i]*(1-a)+B[i+1]*a)*(1-b)+(B[i+w]*(1-a)+B[i+w+1]*a)*b
 }
 const oldCoast=(x,z)=>read(local,1024,1024,512+x/.75,512+z/.75);
 function coast(x,z){return min(oldCoast(x,z),read(broad,W,H,(x-X0)/step,(z-Z0)/step))}
 // Broad windward hills are modelled separately from the sheer summit.
 // Two-metre triangles are shared by foot support and the visible terrain.
 // Development areas and the boulevard network sit in shallow valleys.
 const side=1249,rows=961,riseTable=new Float32Array(side*rows),highTiles=new Set();
 function smooth(a,b,v){v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)}
 function relief(x,z){
   if(x> -301&&x<169||z>72)return 0;
   const c=-coast(x,z);
   if(c<12)return 0;
   function rise(cx,cz,w,d,h,skew=0){
      const X=(x-cx+skew*(z-cz))/w,Z=(z-cz)/d,q=X*X+Z*Z;
      return q>=1?0:h*(1-q)*(1-q)
   }
   let base;
   if(x<0){
     if(z> -376){
       base=(rise(-511,-162,195,145,23,.53)+rise(-659,-210,243,128,32,-.284)+rise(-397,-79,94,75,14,.62))*smooth(-375,-246,z)*smooth(-333,-379,x)
     }else if(z< -1183){
       base=(rise(-418,-1268,179,159,37,-.356)+rise(-386,-1361,101,78,13))*smooth(-1183,-1294,z)
     }else return 0
   }else if(z< -618){
     if((x<706&&z< -1124)||(z> -767&&x<860))return 0;
     base=rise(854,-896,194,191,53,-.56)+rise(986,-834,152,194,23,.711)+rise(729,-1122,179,156,32,.337);
     if(x>702){
       base*=smooth(707,785,x)*max(smooth(860,946,x),smooth(-801,-876,z));
       base+=rise(954,-723,143,132,24,.358)*smooth(-621,-710,z)*smooth(869,954,x);
       base*=smooth(-621,-734,z)*smooth(-1251,-1152,z)
     }else{
       base=0;
       base+=rise(199,-994,136,197,23,.15)*smooth(240,196,x)*smooth(-1123,-1045,z);
       base+=rise(336,-807,106,47,5)*smooth(-764,-789,z);
       base*=smooth(-767,-816,z)*smooth(17,61,abs(z+903))
     }
   }else if(x>850){
     base=(rise(957,-314,143,159,27,-.63)*smooth(-411,-327,z)+
          rise(895,-217,127,131,16,.447)*smooth(-389,-287,z))*smooth(869,954,x)
   }else if(z>-152&&x>299&&x<476){
     base=rise(365,-44,107,105,13,.179)*smooth(300,344,x)*smooth(413,387,x)
   }else if(z< -522&&z> -726&&x<254){
     base=rise(214,-648,54,109,9,.19)*smooth(253,221,x)
   }else return 0;
   if(base<=.006)return 0;
   const variation=1+.097*sin(x*.049+z*.027)*sin(z*.072-.373)+.038*cos(x*.102-z*.067)+.053*sin(x*.017-z*.091);
   return base*smooth(13,136,c)*variation
 }
 for(let j=0;j<rows;j++)for(let i=0;i<side;i++){
   const x=i*2-1248,z=j*2-1536;
   if(x<0&&z<=-376&&z>=-1183)continue;
   const rise=relief(x,z);
   if(rise>.001){
    riseTable[i+j*side]=rise;
    for(let u of [x-1,x+1])for(let v of [z-1,z+1])highTiles.add(Math.floor(u/96)*64+Math.floor(v/96))
   }
 }
 function riseAt(x,z){
   if(x> -301&&x<169||z>72)return 0;
   const u=(x+1248)/2,v=(z+1536)/2;
   if(u<0||u>=side-1||v<0||v>=rows-1)return 0;
   const i=u|0,j=v|0,k=j*side+i,a=u-i,b=v-j;
   const h=riseTable[k],m=riseTable[k+1+side];
   return a>b?h*(1-a)+riseTable[k+1]*(a-b)+m*b:h*(1-b)+riseTable[k+side]*(b-a)+m*a
 }

 function groundY(x,z){
   let d=-coast(x,z);
   return d<0?max(-1.5,.17*d):d<8?d*.169:d<11?1.352+(d-8)*.09:1.622+riseAt(x,z)
 }
 const pack=new Uint8Array(W*H*4);
 let dry=0,water=0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const k=j*W+i,x=X0+i*step,z=Z0+j*step,d=min(broad[k],oldCoast(x,z));
   if(bounds(x,z)){if(d<0)dry++;else water++}
   let t=Math.round(clamp(d+95.5,0,511)*128);
   pack[k*4]=t>>8;pack[k*4+1]=t&255;pack[k*4+3]=255
 }
 const beachTex=new T.DataTexture(pack,W,H);
 beachTex.minFilter=beachTex.magFilter=T.LinearFilter;beachTex.needsUpdate=true;
 function mesh(mat){
  // Each tile has its own frustum bounds. Open water allocates no land mesh.
  const group=new T.Group();group.name='双莓岛 · 海岸及内陆';scene.add(group);
  const tile=96;
  for(let j=-16;j<=3;j++)for(let i=-13;i<=12;i++){
   const x0=i*tile,z0=j*tile;
   if(coast(x0+48,z0+48)>79)continue;
   const close=x0>=-288&&x0<288&&z0>=-192&&z0<192;
   const dense=coast(x0+48,z0+48)>-85;
   const res=highTiles.has(i*64+j)?48:close?80:dense?48:8,span=tile/res;
   const xyz=[],rgb=[],idx=[];
   for(let y=0;y<=res;y++)for(let x=0;x<=res;x++){
    const u=x0+span*x,v=z0+span*y,d=-coast(u,v),alt=groundY(u,v);
    xyz.push(u,alt,v);rgb.push(1,clamp((d-7.8)/13.4,0,1),1);
    if(x&&y&&d> -span*2.34){const a=y*(res+1)+x,b=a-res-1;idx.push(a,b,b-1,b-1,a-1,a)}
   }
   if(!idx.length)continue;
   let geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
   const land=new T.Mesh(geo,mat);land.receiveShadow=true;land.name='岸线 '+i+'/'+j;group.add(land)
  }
  return group
 }
 return {rings:[...rocks,data.shore],coast,oldCoast,groundY,riseAt,bounds,beachTex,mesh,rx,rz,cx,cz,dry:dry*step*step,water:water*step*step,area:PI*rx*rz}
}
