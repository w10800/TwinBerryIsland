(()=>{
 // Supplemental districts.cjs test. It does not change the live pose, LOD,
 // controls, tree cache ownership or the original checkAirfield10 criteria.
 const A=Airport10,F=AirTour10,N=Nature10,roads=Arteries10.routes;
 const R={failed:[],samples:0,vertices:0,trees:0,paint:0,west:0,east:0,
   threshold:[],crossings:[],lowestWheel:Infinity,lowestBody:Infinity,
   R27in:Infinity,R27out:Infinity,R31reserve:Infinity,westStructure:Infinity,groundProbes:0,terrainGap:Infinity,solidGap:Infinity,treeGap:Infinity};
 const valid=(b,...detail)=>{if(!b&&R.failed.length<15)R.failed.push(detail)};
 const f=x=>+x.toFixed(4),H=A.paved(3350,-390);
 // Read the actual painted triangles, including the empty counters of 0/9.
 const ink=[];
 A.root.traverse(o=>{
   if(o.material?.name!=='跑道 · 反光标线'||!o.geometry?.index)return;
   const p=o.geometry.attributes.position,idx=o.geometry.index;
   for(let i=0;i<idx.count;i+=3){
     const n=idx.getX(i);
     if(abs(p.getY(n)-H-.024)>.0005||abs(p.getZ(n)+390)>9)continue;
     const v=j=>[p.getX(j)+A.root.position.x,p.getZ(j)];
     ink.push([v(n),v(idx.getX(i+1)),v(idx.getX(i+2))])
   }
 });
 const tests={
   '0':[[.75,3,1],[6.45,16,1],[3.5,10,0],[3.5,.65,1],[3.5,19.2,1]],
   '9':[[.8,13,1],[3.5,14,0],[.8,4,0],[6.4,4,1],[3.5,9.5,1],[3.5,.7,1]],
   '2':[[.8,16,1],[6.4,15,1],[3.6,8.65,1],[.72,2.5,1],[3.6,.6,1],[6.4,4,0]],
   '7':[[.8,19,1],[.8,15,0],[6,17,1],[4.3,10,1],[2,1,1],[6.3,1,0]]
 };
 for(const [id,edge,dir] of [['09',2020,1],['27',4680,-1]]){
   let hits=0;
   for(let j=0;j<2;j++)for(const [r,d,t] of tests[id[j]]){
     const x=edge+dir*(48+d),z=-390+dir*((j?1.26:-8.46)+r);
     const cross=([a,b],[c,h])=>(x-a)*(h-b)-(z-b)*(c-a);
     const on=ink.some(([a,b,c])=>{
       const u=cross(a,b),v=cross(b,c),w=cross(c,a);
       return abs(u+v+w)>.0001&&(min(u,v,w)>=-.0001||max(u,v,w)<=.0001)
     });
     valid(+on===t,'道面字形或方向',id,j,x,z,on);
     hits+=+on;R.paint++
   }
   R.threshold.push({id,edge,hits})
 }
 // Sample the original aircraft's near-field mesh and the three hinged
 // gear assemblies in aircraft space. A tree may be parked or mid-flight.
 const body=[],legs=[],box=new T.Box3(),v=new T.Vector3(),e=new T.Euler();
 function scan(node,parent,dest){
   const m=parent.clone().multiply(new T.Matrix4().compose(node.position,node.quaternion,node.scale));
   const p=node.geometry?.attributes.position;
   if(p&&node.isMesh)for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m);dest.push(v.x,v.y,v.z);R.vertices++;
      if(dest===body)box.expandByPoint(v)
   }
   for(const sub of node.children)scan(sub,m,dest)
 }
 const skin=F.tree.children.find(o=>o.name.includes('近景涂装'))||F.tree.children[0];
 scan(skin,new T.Matrix4(),body);
 for(const o of F.tree.children.filter(o=>o.name.includes('起落架'))){
   const a=[];for(const sub of o.children)scan(sub,new T.Matrix4(),a);
   legs.push({pos:o.position.clone(),s:Math.sign(o.position.x),a:new Float32Array(a)})
 }
 valid(legs.length===3&&legs.every(q=>q.a.length),'实测起落架',legs.length);
 const vertices=new Float32Array(body),width=box.max.x-box.min.x,length=box.max.z-box.min.z;
 R.wingspan=f(width);R.length=f(length);
 valid(width>25&&length>22&&R.vertices>4000,'未取得实体机翼',width,length);
 // Full vertical support function, evaluated directly on the vertices.
 const rot=new T.Matrix4(),gear=new T.Matrix4();
 function low(a,m){
   const y=m.elements;let bottom=Infinity;
   for(let j=0;j<a.length;j+=3)bottom=min(bottom,a[j]*y[1]+a[j+1]*y[5]+a[j+2]*y[9]);
   return bottom+y[13]
 }
 const obstacles=new Map(),bin=x=>Math.floor(x/48);
 function add(x,z,w,d,h,kind){
   if(x+w<1430||x-w>6160||z+d< -548||z-d> -207)return;
   const q={x,z,w,d,h,kind};
   for(let i=bin(x-w-32);i<=bin(x+w+32);i++){
      if(!obstacles.has(i))obstacles.set(i,[]);
      obstacles.get(i).push(q)
   }
 }
 for(const q of bounds){
   const w=abs(q.w*q.c)+abs(q.d*q.s),d=abs(q.w*q.s)+abs(q.d*q.c);
   if(q.top>H+.04)add(q.x,q.z,w,d,q.top,q.kind);
   // No scheduled flight past the west end. Independently protect a
   // continuation of the strip there, including guardrails and signs.
   if(abs(q.z+390)<=23+d&&q.x+w>=1577&&q.x-w<=4680&&q.top>H+.20){
     const gap=H+.042*max(0,2020-q.x-w-55)-q.top;
     R.westStructure=min(R.westStructure,gap);
     valid(gap>=0,'西端预留及跑道静态净空',q.kind,q.x,q.z,gap)
   }
 }
 function tree(x,y,z,h){
   const r=.417*h+1.1,top=y+h*1.122+1.55;
   R.trees++;add(x,z,r,r,top,'crown');
   if(x>=1577&&x<=5072&&abs(z+390)-r<55)valid(false,'跑道及端部树冠',x,z,top);
   if(x>4950&&x<5570&&abs(z+390)-r<46)
      valid(top<=H+max(0,x-4745)*.045+.01,'进近林冠超高',x,z,top)
 }
 for(let lo=1430;lo<6160;lo+=216)N.forTrees(lo+108,-390,265,(x,y,z,h)=>{
    if(x>=lo&&x<lo+216&&abs(z+390)<228)tree(x,y,z,h)
 });
 for(let i=0;i<AnchorPlants10.used;i++){
   const q=AnchorPlants10.sample(i);
   if(q.model<=3&&q.x>=1430&&q.x<6160&&abs(q.z+390)<228)tree(q.x,q.y,q.z,q.h)
 }
 for(const [x,y,z,h] of N.avenuePalms)if(x>=1430&&x<6160&&abs(z+390)<228)tree(x,y,z,h);
 // Real travel lanes and cutting/bridge grades. Inflate the full-width
 // surveyed deck by a 5 m traffic envelope and 1 m sampling allowance.
 for(const line of roads){
   for(let i=1;i<line.points.length;i++){
     const [x0,z0,y0]=line.points[i-1],[x1,z1,y1]=line.points[i];
     if(max(x0,x1)<1430||min(x0,x1)>6160||min(z0,z1)>-345||max(z0,z1)<-435)continue;
     if((z0+390)*(z1+390)<=0&&z0!==z1){
        const u=(-390-z0)/(z1-z0);
        R.crossings.push({id:line.id+1,x:f(x0+u*(x1-x0)),road:f(y0+u*(y1-y0))})
     }
     const a=line.stations[i-1],b=line.stations[i],n=Math.ceil(b-a);
     for(let j=0;j<n;j++)for(let w=-line.width/2;w<=line.width/2;w+=2){
       const {x,y,z}=line.at(a+(b-a)*j/n,w);
       if(abs(z+390)>31)continue;
       if(x<2020){
         const reserve=H+.042*max(0,2020-x-55)-y-5;
         R.R31reserve=min(R.R31reserve,reserve);R.west++;
         valid(reserve>0,'西端延长线车道',x,z,reserve)
       }else{
         add(x,z,1.13,1.13,y+5,'traffic');R.east++
       }
     }
   }
 }
 function inspect(p,time){
   if(p.x<1430||p.x>6120||p.z< -510||p.z> -240||p.y>420)return;
   R.samples++;
   rot.makeRotationFromEuler(e.set(-p.pitch,p.yaw,p.roll,'YXZ'));
   const m=rot.elements,belly=p.y+low(vertices,rot);
   let wheel=Infinity;
   if(p.retract<.98)for(const {pos,s,a} of legs){
      gear.makeRotationFromEuler(e.set(s?0:PI*.5*p.retract,0,-s*PI*.5*p.retract,'XYZ'));
      gear.setPosition(pos).premultiply(rot);
      wheel=min(wheel,p.y+low(a,gear))
   }
   const floor=min(belly,wheel),r=A.paved(p.x,p.z)??groundY(p.x,p.z);
   if(wheel-r<R.lowestWheel)R.wheelAt={t:f(time),x:f(p.x),z:f(p.z),pitch:f(p.pitch)};
   R.lowestBody=min(R.lowestBody,belly-r);R.lowestWheel=min(R.lowestWheel,wheel-r);
   valid(floor>=r-.003,'机腹或轮胎入地',p.x,p.z,floor,r);
   const w=max(abs(box.max.x),abs(box.min.x)),d=max(abs(box.max.z),abs(box.min.z)),h=box.max.y;
   const rx=w*abs(m[0])+h*abs(m[4])+d*abs(m[8])+1.15;
   const rz=w*abs(m[2])+h*abs(m[6])+d*abs(m[10])+1.15;
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
     const x=p.x+rx*u,z=p.z+rz*v,gap=floor-groundY(x,z);
     R.groundProbes++;R.terrainGap=min(R.terrainGap,gap);
     valid(gap>=-.003,'地形凸入机体',f(x),f(z),f(gap))
   }
   for(const q of obstacles.get(bin(p.x))||[]){
     if(abs(p.x-q.x)>rx+q.w||abs(p.z-q.z)>rz+q.d)continue;
     const gap=floor-q.h;
     if(q.kind==='traffic'){
        if(p.yaw<0)R.R27in=min(R.R27in,gap);else R.R27out=min(R.R27out,gap)
     }else if(q.kind==='crown')R.treeGap=min(R.treeGap,gap);
     else R.solidGap=min(R.solidGap,gap);
     valid(gap>0,'机翼扫掠体',q.kind,f(p.x),f(p.z),f(q.x),f(q.z),f(gap))
   }
 }
 for(let t=0;t<F.duration;t+=.04){
   const a=F.pose(t),b=F.pose(t+.04),n=Math.ceil(max(1,hypot(b.x-a.x,b.z-a.z)/1.92));
   for(let i=0;i<n;i++)inspect(F.pose(t+.04*i/n),t+.04*i/n)
 }
 for(const t of [F.taxiEnd,F.wheelsOff,F.touch,F.taxiHome])inspect(F.pose(t),t);
 valid(R.groundProbes>27000&&R.samples>3000&&R.trees>50&&R.west&&R.east,'采样不足',R.samples,R.trees);
 valid(R.crossings.some(q=>q.id===27)&&R.crossings.some(q=>q.id===31),'缺少路网交点');
 valid(Number.isFinite(R.R27in+R.R27out+R.R31reserve+R.lowestWheel+R.treeGap),'未覆盖航路及树冠');
 for(const [k,q] of Object.entries(R))if(typeof q==='number')R[k]=Number.isFinite(q)?f(q):null;
 return R
})()
