// From the coastal casuarina belt to the inland groves. Roadways, doors,
// plots and the water park are reserved before placing any trunk or crown.
const Littoral9=(()=>{
 const saved=frame.clone();setFrame();
 const root=R8.group('双莓岛 · 海岸带与街树');
 const {heart,dark,close,far,leafMat,card,mirage,trunk,bark}=Massif.woodland.treeParts;
 const {noise,smooth,hash}=R8,tide=Province.beachTex.image.data;
 const bundles=new Map(),batches=[],neighbours=new Map(),forests=[];
 const profile={broadleaf:0,palms:0,stones:0,bushes:0,street:0};
 const paint=(x,z,r,a=.42)=>{
  const u=(x+1280)/1.25,v=(z+1585)/1.25,d=r*.8;
  for(let j=max(0,Math.floor(v-d));j<=v+d&&j<1664;j++)
  for(let i=max(0,Math.floor(u-d));i<=u+d&&i<2048;i++){
   const f=((u-i)**2+(v-j)**2)/(d*d);
   if(f>1)continue;
   const k=(j*2048+i)*4+2;tide[k]=min(233,tide[k]+(255-tide[k])*a*(1-f)**2)
  }
 };
 const quat=new T.Quaternion(),rotation=new T.Euler(),matrix=new T.Matrix4(),pos=new V(),size=new V();
 let seed=912341;
 const rand=(min=0,max=1)=>min+(max-min)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const around=(x,y,z,w,h,d,a,rx=0,rz=0)=>{
    quat.setFromEuler(rotation.set(rx,a,rz,'YXZ'));
    return matrix.compose(pos.set(x,y,z),quat,size.set(w,h,d))
 };
 // Store compact, reusable transforms. A single draw per species and LOD,
 // independent of how many square kilometres are visible.
 function send(g,m,tr,rgb,start,end,cast=false){
    let key=g.id+'/'+m.id+(cast?'s':'n'),q=bundles.get(key);
    if(!q)bundles.set(key,q={g,m,cast,data:[],end});
    const a=q.data,e=tr.elements;for(let j=0;j<16;j++)a.push(e[j]);
    a.push(rgb.r,rgb.g,rgb.b,start*start,end*end);q.end=max(q.end,end)
 }
 function finish(){
   const shade=new T.Color();
   for(let {g,m,cast,data,end} of bundles.values()){
     const raw=new Float32Array(data),mesh=new T.InstancedMesh(g,m,data.length/21);
     mesh.name='林带 · '+(m.name||g.name||'树叶');
     mesh.setColorAt(0,shade);mesh.count=0;mesh.visible=false;
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
     mesh.receiveShadow=true;mesh.castShadow=cast;
     root.add(mesh);
     batches.push({raw,mesh,end})
   }
   bundles.clear();
   let before=new V(6500,0,0),last=-1,priorLot=null;
   detailCallbacks.push((camera,q,force)=>{
     const eye=camera.position;
     const lot=Land9.preview?.slot;
     if(!force&&lot===priorLot&&q===last&&before.distanceToSquared(eye)<(lot ? .01 : 8.71))return;
     priorLot=lot;
     const toX=lot?lot.x-eye.x:0,toZ=lot?lot.z-eye.z:0,len=max(.01,hypot(toX,toZ));
     before.copy(eye);last=q;
     const ratio=q===0?1.56:q===1?1.211:1,r2=ratio*ratio;
     for(const {raw,mesh,end} of batches){
       let n=0;
       if(eye.y<end+84)for(let j=0;j<raw.length;j+=21){
         const dx=raw[j+12]-eye.x,dz=raw[j+14]-eye.z,dy=raw[j+13]-eye.y;
         // A preview camera can be behind a street tree. Temporarily
         // hide just the vegetation between its near plane and this lot.
         if(lot){
           const along=(dx*toX+dz*toZ)/len;
           if(along> -4.2&&along<len-1.4&&abs(dx*toZ-dz*toX)/len<6.3+13*along/len)continue
         }
         const d2=(dx*dx+dz*dz+dy*dy)*r2;
         if(d2<raw[j+19]||d2>=raw[j+20])continue;
         const mat=mesh.instanceMatrix.array,col=mesh.instanceColor.array,k=16*n;
         for(let i=0;i<16;i++)mat[k+i]=raw[j+i];
         col[3*n]=raw[j+16];col[3*n+1]=raw[j+17];col[3*n+2]=raw[j+18];n++
       }
       mesh.count=n;mesh.visible=n>0;
       if(n>0){mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere()}
     }
   })
 }
 function windPalm(){
   let tex=R8.canvasTexture(298,369,(ctx,w,h)=>{
    const x=w*.47,y=h*.273;
    ctx.strokeStyle='#cab593';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x+12,h+6);
    ctx.bezierCurveTo(x-1,h*.657,x-36,h*.39,x,y);ctx.stroke();
    for(let i=0;i<32;i++){
      const heading=i*2.399;
      let a=cos(heading),b=sin(heading);
      const spread=(.654+.289*(i%5)/4),z=i/32;
      function frond(f){
        let tip=49+37*sin(i*9);
        return [x+f*a*w*.5*spread,y+f*(b*tip-34+z*25)+f*f*71-42*sin(f*PI)]
      }
      const tone=134+((i*711)%102);
      ctx.strokeStyle='rgb('+tone+','+(tone+13)+','+(tone-17)+')';
      ctx.lineCap='round';ctx.lineWidth=1.45;
      const [u,v]=frond(.001);ctx.beginPath();ctx.moveTo(u,v);
      for(let j=1;j<=32;j++){ctx.lineTo(...frond(j/32))}ctx.stroke();
      for(let side of [-1,1])for(let j=2;j<=42;j++){
        const s=j/43,[u,v]=frond(s),[a,b]=frond(min(1,s+.097)),k=8+16*sin(PI*s);
        ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(a+side*k*.48,b+k*(side>0?.74:-.31));ctx.stroke()
      }
    }
   },'椰影');
   const m=mirage[0].clone();m.name='海滨远椰';m.map=tex;m.onBeforeCompile=mirage[0].onBeforeCompile;m.customProgramCacheKey=mirage[0].customProgramCacheKey;
   m.userData.islandLight=true;return m
 }
 const palmCard=windPalm();
 const occupied=[[-300,-154,218,121],[-315,-111,37,10],[153,-132,296,128],[414,-131,785,77],[-171,-553,178,-220],
   [109,-794,225,-709],[259,-658,454,-507],[-323,-374,-188,-247],[478,-793,864,-230],
   [853,-611,1137,-418],[144,-1416,766,-1137],[244,-243,352,-185],[-113,-1150,65,-687],
   [-280,-553,-216,-495],[-251,-51,-220,30],[-74,132,16,213],[342,-190,412,-167]];
 const vacant=(x,z,clearance)=>{
   for(const [a,b,c,d] of occupied)if(x>=a-clearance&&x<=c+clearance&&z>=b-clearance&&z<=d+clearance)return false;
   for(const s of Land9.slots)if(abs(x-s.x)<17.12+clearance&&abs(z-s.z)<16.21+clearance)return false;
   if(x< -191&&z< -106&&Massif.contains(x,z)){
     if(Massif.height(x,z)>max(3.12,groundY(x,z)+.279)||!Massif.unrestricted(x,z,clearance+2.63))return false;
     if(z< -113&&groundY(x,z)>3.6)return false
   }
   if(x> -300&&x<363&&z> -246&&z<178){
    for(const s of data.sites)if(abs(x-s.x)<max(s.w,s.d)*.69+clearance+7&&abs(z-s.z)<max(s.w,s.d)*.67+clearance+10)return false;
    for(let r of groundRoutes){
      for(let p of r.segments){
       if(abs(p.x-x)<r.width/2+clearance+1&&abs(p.z-z)<r.width/2+clearance+1)return false
      }
    }
   }
   return true
 };
 const site=(x,z,pad=2)=>{
   if(!Province.bounds(x,z)||coast(x,z)> -3.42||!vacant(x,z,pad)||Roads9.distance(x,z)<pad+1.176)return false;
   return true
 };
 function free(x,z,d,put=false){
   let u=Math.floor(x/8),v=Math.floor(z/8);
   const k=u*512+v;
   if(put){
     if(!neighbours.has(k))neighbours.set(k,[]);
     neighbours.get(k).push([x,z,d]);return true
   }
   for(let i=u-2;i<=u+2;i++)for(let j=v-2;j<=v+2;j++){
    const e=neighbours.get(i*512+j);if(!e)continue;
    for(let [a,b,r] of e)if((x-a)**2+(z-b)**2<(d+r)**2)return false
   }
   return true
 }
 function shrub(x,y,z,h,t=0,v=.87){
   const tr=around(x,y-.069*h,z,h,h*rand(.78,1.19),h*rand(.72,1.39),rand(0,TAU));
   send(archipelagoPlants.shrubs[t%6],archipelagoPlants.shrub,tr,color('#e4ebcc',v),0,h>1.1?63:39,h>1.28);
   paint(x,z,h*1.02,.461);profile.bushes++
 }
 function rainTree(x,y,z,h,hue=false){
   const angle=rand(0,TAU),k=h*rand(.283,.478),c=h*rand(.265,.394);
   const green=hue?color(hue,.88):color([0x346137,0x476b33,0x568842,0x44724c,0x41612b,0x437455,0x4b7828,0x609143][(rand()*8)|0],rand(.68,1.04));
   const shade=color(0xe7e8c4,rand(.742,1.059)).lerp(green,.337);
   const v=y+h*.719;
   let tr=around(x,v,z,k,c,k*rand(.79,1.1),angle);
   send(heart,dark,tr,green,0,156,true);send(close,leafMat,tr,shade,0,45,true);send(far,leafMat,tr,shade,45,156);
   const w=.686*k,u=angle+1.81;
   tr=around(x+cos(u)*k*.76,v-c*.31,z+sin(u)*k*.76,w,c*.76,w,angle-.361);
   send(heart,dark,tr,green,0,138);send(far,leafMat,tr,shade,0,138);
   send(trunk,bark,around(x,y,z,h,h,h,angle),color('#e1d6ac',rand(.71,1.178)),0,156,true);
   const l=rand(0,3)|0;
   send(card,mirage[l],around(x,y+h*.482,z,k*2.911,h*1.24,k*2.911,0),green,154,h>9?1395:936);
   bodyAt(x,z,h*.061,h*.061,y-.114,v,'trunk');
   canopyAt(x,z,k*1.13,v-c,v+c*1.17);
   paint(x,z,k*1.66,.644);profile.broadleaf++
 }
 function palm(x,y,z,h,rot=rand(0,TAU)){
   const k=rand(0,5)|0,col=color(0xf4f6cb,rand(.715,1.092));
   let m=around(x,y-.069*h,z,h,h,h,rot);
   send(pinnate[k],archipelagoPlants.solidLeaf,m,col,0,26,true);
   send(palms[k],leaf,m,col,26,186,true);
   const shape=palms[k].userData.trunk,point=t=>new V(shape.lean*t*t,shape.h*t,shape.sw*sin(t*PI)).applyMatrix4(m);
   let a=point(0);
   for(let j=1;j<=4;j++){
     const b=point(j/4),w=h*(.052-.0049*j);
     bodyAt((a.x+b.x)/2,(a.z+b.z)/2,w+abs(b.x-a.x),w+abs(b.z-a.z),a.y-.073,b.y+.08,'trunk');
     a=b
   }
   canopyAt(a.x,a.z,h*.368,a.y-h*.249,a.y+h*.282);
   send(card,palmCard,around((x+a.x)/2,y+h*.528,(z+a.z)/2,h*1.096,h*1.293,h*1.096,0),color(0x67964a,rand(.817,1.187)),183,988);
   paint(x,z,h*.369,.41);profile.palms++
 }
 function basalt(x,y,z,h,a){
    const key='stone'+(rand(0,6)|0),mat=outcrops.materials.stone;
    const g=boulders.geo[key],lo=boulders.geo[key+'L'];
    const w=h*rand(.93,1.76),d=h*rand(.684,1.14);
    const tr=around(x,y-.112*h,z,w,h*.781,d,a,rand(-.12,.184),rand(-.2,.292)),col=color('#efe8cf',rand(.57,.94));
    send(g,mat,tr,col,0,22,true);send(lo,mat,tr,col,22,h>1.1?111:61);
    if(h>1.1)send(horizonLOD9.stone(lo),mat,tr,col,111,310);
    bodyAt(x,z,w*1.44,d*1.32,y-.67*h,y+.50*h,'rock',a/rad);paint(x,z,h*1.92,.72);
    profile.stones++
 }
 // No global random stream. LOD choices and mobile performance never change
 // which side of a path a tree occupies.
 function avenue(line){
   const walk=line.kind==='walk',delta=line.id==='main'?10.41:walk?9.6:13.83;
   for(let i=0;i<line.length/delta-1;i++)for(let side of [-1,1]){
     seed=(Math.imul(i+1601+side*901,293219073)+line.name.charCodeAt(0))>>>0;
     const d=delta*(i+.62)+rand(-.66,.66);
     const offset=(line.at(d).half+(walk?2.71:3.67)+rand(-.39,.84))*side;
     const p=line.at(d,offset),x=p.x,z=p.z;
     if(!site(x,z,1.334)||!free(x,z,3.48))continue;
     if(line.stops.some(s=>abs(s.d-d)<8.72)||line.crossings.some(c=>abs(c-d)<3.2))continue;
     const y=groundY(x,z);if(y<1.56||y>2.27)continue;
     if(i%5===0||line.id==='house'||line.id==='factory')rainTree(x,y,z,rand(6.3,9.72));
     else palm(x,y,z,rand(7.615,11.491),p.yaw+side*1.24);
     profile.street++;free(x,z,3.4,true);
     for(let k of [-1,0,1]){
       let u=line.at(d+k*1.09,offset+.45*side);
       if(site(u.x,u.z,.617))shrub(u.x,groundY(u.x,u.z),u.z,rand(.644,1.208),i%6)
     }
   }
 }
 for(const line of Roads9.routes)avenue(line);
 for(const s of Land9.slots)for(const dir of [-1,1]){
    let x=s.x+dir*19.667;
    for(let n=0;n<4;n++){
     const z=s.z+(n-1.47)*7.941;
     if(!site(x,z,.92)||!free(x,z,2.51))continue;
     seed=Math.floor(hash(s.x+n,s.z+dir*67)*4294967296);
     const h=rand(5.123,8.761);
     if((n+dir)%2)rainTree(x,groundY(x,z),z,h);else palm(x,groundY(x,z),z,h);
     free(x,z,2.516,true);
     for(let j=0;j<4;j++)shrub(x+rand(-.7,.76),groundY(x,z),z+rand(-2.91,2.97),rand(.69,1.21),j)
    }
 }
 for(let i=0;i<67835;i++){
    seed=(Math.imul(i+381,2654435761)^0x3e8211)>>>0;
    const x=rand(-1174,1174),z=rand(-1460,251);
    if(!site(x,z,1.54))continue;
    const shore=-coast(x,z),street=Roads9.distance(x,z);
    const field=noise(x*.0136-34,z*.01198+.918),cluster=noise(x*.0357+43.38,z*.048);
    const power=.7*field+.34*cluster;
    const y=groundY(x,z);
    const dune=shore<32,lot=street<20;
    const chance=dune?.456:lot?.473:smooth(.289,.771,power);
    if(rand()>chance)continue;
    const h=(dune?rand(5.7,11.526):rand(6.184,14.61))*(.732+.614*cluster);
    const gap=clamp(h*.268,1.873,4.51);
    if(!free(x,z,gap)||!site(x,z,gap))continue;
    const tree=dune?rand()<.82:rand()<.216+.20*(.5-cluster);
    if(tree&&street<5.63)continue;
    if(!tree)rainTree(x,y,z,h);
    else palm(x,y,z,h);
    forests.push([x,z,h]);free(x,z,gap,true);
    for(let k=0,n=rand(0,2.73)|0;k<n;k++){
      const u=x+rand(-2.71,2.63),v=z+rand(-2.53,2.81);
      if(site(u,v,.44))shrub(u,groundY(u,v),v,rand(.439,1.642),i%6,rand(.72,1.087))
    }
 }
 for(let i=0;i<3596;i++){
    seed=(Math.imul(i+4327,16132999)^0x90a563d)>>>0;
    const t=hash(i,313),part=Province.rings[i%2],p=part[Math.floor(t*part.length)],x=p[0]+rand(-7,7),z=p[1]+rand(-6.1,9.635);
    if(!Province.bounds(x,z)||!vacant(x,z,4.8)||Roads9.distance(x,z)<8||coast(x,z)>6||!free(x,z,1.124))continue;
    if(noise(x*.014,z*.016)<.44||x< -1021||x<-236&&z>-45||x>0&&z> -177)continue;
    let r=rand(.68,2.278);
    basalt(x,groundY(x,z),z,r,rand(-.93,.529));free(x,z,r,true)
 }
 finish();Province.beachTex.needsUpdate=true;frame.copy(saved);
 return {root,batches,profile,forests,vacant,paint}
})();
