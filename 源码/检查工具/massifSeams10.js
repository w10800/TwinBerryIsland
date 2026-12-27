(()=>{
 // Static audit. It reads the real rendered indices and the collision survey;
 // it never switches the player's camera, level of detail, or travel state.
 const M=Massif,R=Ridge,{min,max,abs,floor,hypot}=Math;
 const failed=[],f=x=>Number.isFinite(x)?+x.toFixed(6):String(x);
 const test=(ok,...args)=>{if(!ok&&failed.length<20)failed.push(args);return ok};
 const shared=new Map(),tri=[0,0,0],overlap=[0,0,0],levels=[[],[],[]];
 let tiles=0,vertices=0,sharedEdges=0,heightSamples=0,normalSamples=0,profilePoints=0;
 let seamOpen=0,angleError=0,maxHeightError=0,peak=0,rimSteps=0,greatestCut=0,walk=0,pathError=0;
 const normAt=(x,z,s)=>[(groundY(x-s,z)-groundY(x+s,z))/(2*s),(groundY(x,z-s)-groundY(x,z+s))/(2*s)];
 for(const {px,pz,w,d,g,levels:detail}of M.terrainTiles){
    tiles++;
    const {lift10:l,position:p,normal:n}=g.attributes;
    if(!test(l&&l.itemSize===1&&l.count===p.count,'缺少相对高差',px,pz))continue;
    vertices+=p.count;
    for(let i=0;i<p.count;i++){
       const x=p.getX(i),z=p.getZ(i),y=p.getY(i),d=l.getX(i);
       if(!Number.isFinite(x+y+z+d)||d<0)test(false,'无效顶点',px,pz,i);
       peak=max(y,peak);
       // Cross-tile copies must coincide, and norm the same way.
       if((x-M.range.x0)%140===0||(z-M.range.z0)%140===0){
          const k=x*10000+z,t=shared.get(k);
          if(t){
             if(abs(t[0]-y)>.0001||abs(d-t[1])>.0001||
               abs(t[2]-n.getX(i))+abs(t[3]-n.getY(i))+abs(t[4]-n.getZ(i))>.0005)
                test(false,'分块边缘不一致',x,z,y,t[0]);
             sharedEdges++
          }else shared.set(k,[y,d,n.getX(i),n.getY(i),n.getZ(i)])
       }
       if(y>2.55&&(i%47===0||d===0&&i%5===0)){
          const h=groundY(x,z);
          const err=abs(max(0,y-Math.fround(h))-d);
          maxHeightError=max(maxHeightError,err);heightSamples++;
          if(d===0&&(x<-288||z< -192)){
             const [a,b]=normAt(x,z,2);
             const u=x%96===0?normAt(x,z,4)[0]:a,v=z%96===0?normAt(x,z,4)[1]:b;
             const k=hypot(1,u,v);
             angleError=max(angleError,hypot(u/k-n.getX(i),1/k-n.getY(i),v/k-n.getZ(i)));normalSamples++
          }
       }
    }
    const A=l.array;
    for(let k=0;k<3;k++){
       const idx=detail[k].array;tri[k]+=idx.length/3;
       for(let j=0;j<idx.length;j+=3){
          if(!A[idx[j]]&&!A[idx[j+1]]&&!A[idx[j+2]])overlap[k]++
       }
       if(px+w>=-215&&pz+d>=-134&&pz-d<=-82)levels[k].push({p,idx})
    }
 }
 test(tiles>85&&vertices>400000&&sharedEdges>10240&&normalSamples>110,'覆盖密度',tiles,vertices,sharedEdges,normalSamples);
 test(overlap.every(n=>!n),'重复提交基底',...overlap);
 test(maxHeightError<.0012,'地表相对高差不符',maxHeightError);
 test(angleError<.012,'接边法线不符',angleError);
 test(peak>539&&peak<541,'峰值',peak);
 // The screen capture cuts across z = -58. Neither surface may end in an
 // extra ledge, including on the immediate north side of that old limit.
 for(let x=-940;x<=-825;x+=.25)for(let z of [-58,-60,-62]){
    test(abs(groundY(x,z)-M.height(x,z))<.033,'原图边沿',x,z,f(M.height(x,z)),f(groundY(x,z)));
    profilePoints++
 }
 const {xStart:X,zStart:Z,grid,w,h,topo}=R;
 const samples=[];
 for(let side of [0,1])for(let stride of [1,2,4]){
    const offset=side?w:1,limit=side?135:196;
    for(let j=0;j<limit;j+=stride){
       let a=topo[j*offset],b=topo[(j+stride)*offset];
       if(max(a,b)<1.632)continue;
       if(a<1.633)a-=.075;if(b<1.633)b-=.075;
       for(let t=0;t<=stride*16;t++){
          const u=t/16,x=X+(side?0:j+u)*grid,z=Z+(side?j+u:0)*grid;
          samples.push({x,z,h:a+(b-a)*u/stride,d:groundY(x,z),stride})
       }
    }
 }
 // The two raster resolutions are not commensurate. Inspect the actual
 // triangles at every 2 cm, not just the closest 2 m survey vertex.
 for(let k=0;k<levels.length;k++){
    const nearby=new Map();
    for(let {p,idx}of levels[k])for(let j=0;j<idx.length;j+=3){
       const a=idx[j],b=idx[j+1],c=idx[j+2];
       const x=p.getX(a),z=p.getZ(a),y=p.getY(a);
       const u=p.getX(b)-x,v=p.getZ(b)-z,r=p.getX(c)-x,s=p.getZ(c)-z;
       const l=x+min(0,u,r),h=x+max(0,u,r),n=z+min(0,v,s),t=z+max(0,v,s);
       if(h<X-.3||t<Z-.3||l>-148||n>-85||l>X+.4&&n>Z+.4)continue;
       const face={x,y,z,u,v,r,s,dy:p.getY(b)-y,hy:p.getY(c)-y,f:1/(u*s-v*r)};
       for(let i=floor(l/4);i<=floor(h/4);i++)for(let m=floor(n/4);m<=floor(t/4);m++){
          const key=i*512+m;if(!nearby.has(key))nearby.set(key,[]);
          nearby.get(key).push(face)
       }
    }
    for(let {x,z,h,d,stride}of samples){
       const list=nearby.get(floor(x/4)*512+floor(z/4));let top=d;
       if(list)for(let t of list){
          const i=x-t.x,j=z-t.z,a=(i*t.s-j*t.r)*t.f,b=(t.u*j-t.v*i)*t.f;
          if(a>=-1e-8&&b>=-1e-8&&a+b<=1.000001)top=max(top,t.y+t.dy*a+t.hy*b)
       }
       seamOpen=max(seamOpen,h-top);rimSteps++;
       if(h-top>.15)test(false,'旧峰与主峰开缝',k,stride,f(x),f(z),f(h),f(top))
    }
 }
 test(rimSteps>41200,'边界覆盖',rimSteps);
 for(let j=1;j<h;j++){
    const z=Z+grid*j;if(z< -125||z> -83)continue;
    for(let i=1;i<w;i++){
       const x=X+grid*i;if(x< -179||x> -121)continue;
       const k=i+j*w;
       greatestCut=max(greatestCut,abs(topo[k]-topo[k-w]),abs(topo[k]-topo[k-1]))
    }
 }
 test(greatestCut<5.3,'滑道后背断墙',greatestCut);
 for(let i=0;i<M.paths.length;i++){
    const r=M.paths[i],n=Math.ceil(r.length/56);
    for(let j=0;j<n;j++){
       const a=j*r.length/n,b=(j+1)*r.length/n,count=Math.ceil((b-a)/.627),half=i===3?2.081:1.418;
       const pt=(s,e)=>{
          const p=r.at(s,e*half*(1+.031*Math.sin(s*.286)+.017*Math.cos(s*1.293)));
          p.y=M.height(p.x,p.z)+.054;return p
       };
       for(let k=0;k<count;k+=2){
          const left=a+(b-a)*k/count,right=a+(b-a)*(k+1)/count;
          for(let e of [-1,0,1]){
             const u=pt(left,e),v=pt(right,e);
             const x=(u.x+v.x)*.5,z=(u.z+v.z)*.5;
             const err=abs((u.y+v.y)*.5-max(groundY(x,z),M.height(x,z),R.height(x,z)));
             pathError=max(pathError,err);walk++;
             if(err>.155)test(false,'山径支承不符',i,f(x),f(z),f(err))
          }
       }
    }
 }
 return {failed,tiles,vertices,tri,overlapByLevel:overlap,sharedEdges,heightSamples,normalSamples,profilePoints,
   peak:f(peak),seamOpen:f(seamOpen),angleError:f(angleError),maxHeightError:f(maxHeightError),
   rimSteps,greatestCut:f(greatestCut),walk,pathError:f(pathError)}
})()
