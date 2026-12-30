// From the coastal casuarina belt to the inland groves. Roadways, doors,
// plots and the water park are reserved before placing any trunk or crown.
SummitArt104.install();
const Littoral9=(()=>{
 const saved=frame.clone();setFrame();
 const root=R8.group('双莓岛 · 海岸带与街树');
 const {proxy:card}=Canopy10;
 const {noise,smooth,hash}=R8,tide=Province.beachTex.image.data;
 const bundles=new Map(),batches=[],neighbours=new Map(),forests=[];
 const profile={broadleaf:0,palms:0,stones:0,bushes:0,street:0};
 const paint=(x,z,r,a=.42)=>{
  const chart=Province.chart,u=(x-chart.x)/chart.step,v=(z-chart.z)/chart.step,d=r/chart.step;
  for(let j=max(0,Math.floor(v-d));j<=v+d&&j<chart.h;j++)
  for(let i=max(0,Math.floor(u-d));i<=u+d&&i<chart.w;i++){
   const f=((u-i)**2+(v-j)**2)/(d*d);
   if(f>1)continue;
   const k=(j*chart.w+i)*4+2;tide[k]=min(233,tide[k]+(255-tide[k])*a*(1-f)**2)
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
     batches.push({raw,mesh,end,visible:packScene9.selected(mesh)})
   }
   bundles.clear();
   let before=new V(6500,0,0),last=-1,priorLot=null;const sight=packScene9.horizon();
   detailCallbacks.push((camera,q,force)=>{
     const eye=camera.position;
     const lot=Land9.preview?.slot;
     if(!sight.moved(camera,force)&&lot===priorLot&&q===last&&before.distanceToSquared(eye)<(lot ? .01 : 8.71))return;
     priorLot=lot;
     const toX=lot?lot.x-eye.x:0,toZ=lot?lot.z-eye.z:0,len=max(.01,hypot(toX,toZ));
     before.copy(eye);last=q;
     const ratio=q===0?1.56:q===1?1.211:1,r2=ratio*ratio;
     for(const {raw,mesh,end,visible} of batches){
       let n=0;
       const overhead=mesh.geometry===card&&eye.y>486&&eye.y<2150;
       if(overhead||eye.y<end+84)for(let j=0;j<raw.length;j+=21){
         const dx=raw[j+12]-eye.x,dz=raw[j+14]-eye.z,dy=raw[j+13]-eye.y;
         // A preview camera can be behind a street tree. Temporarily
         // hide just the vegetation between its near plane and this lot.
         if(lot){
           const along=(dx*toX+dz*toZ)/len;
           if(along> -4.2&&along<len-1.4&&abs(dx*toZ-dz*toX)/len<6.3+13*along/len)continue
         }
         const d2=(dx*dx+dz*dz+dy*dy)*r2;
         if(overhead?dx*dx+dz*dz>3420**2:d2<raw[j+19]||d2>=raw[j+20])continue;
         if(sight.outside(dx,dz,18.26,mesh.castShadow))continue;
         if(!visible.set(n,j)){n++;continue}
         const mat=mesh.instanceMatrix.array,col=mesh.instanceColor.array,k=16*n;
         for(let i=0;i<16;i++)mat[k+i]=raw[j+i];
         col[3*n]=raw[j+16];col[3*n+1]=raw[j+17];col[3*n+2]=raw[j+18];n++
       }
       visible.flush(n)
     }
   })
 }
 function windPalm(){
   return Palms10.distant()
 }
 const palmCard=windPalm();
 const occupied=[...Lakeside10.reservations,[-57,-587,-33,-538],[459,38,477,87],
   [-948,451,-207,1348],[307,552,1190,1133],[-217,-2811,188,-2242],
   [1264,-178,1799,-144],[1696,-170,1854,174],[1752,97,2796,171],...Province.islands,
   [59,37,151,156],[849,-422,1361,-40],[232,-496,452,-397],[-128,-222,-25,-138],[40,-222,115,-138],[-99,86,-41,149],[-80,76,-64,88],[1820,-520,4890,123],[806,-866,873,-819],[832,-902,856,-861],[830,-830,850,-778],[-475,-224,-171,18],[-300,-154,218,121],[-315,-111,37,10],[153,-132,296,128],[414,-131,785,77],[-171,-553,178,-220],
   [109,-794,225,-709],[259,-658,454,-507],[-323,-374,-188,-247],[478,-793,864,-230],
   [853,-611,1137,-418],[144,-1416,766,-1137],[244,-243,352,-185],[-113,-1150,65,-687],
   [-280,-553,-216,-495],[-251,-51,-220,30],[-74,132,16,213],[342,-190,412,-167]];
 const vacant=(x,z,clearance)=>{
   if(SummitArt104.reserved(x,z,clearance))return false;
   if(partial9.tideLandings?.reserved(x,z,clearance+1.43))return false;
   if(typeof karstReserve10==='function'&&karstReserve10(x,z,clearance))return false;
   if(coastalLinks100().reserved(x,z,clearance+1.43))return false;
   for(const [a,b,c,d] of occupied)if(x>=a-clearance&&x<=c+clearance&&z>=b-clearance&&z<=d+clearance)return false;
   for(const s of Land9.slots)if(abs(x-s.x)<17.12+clearance&&abs(z-s.z)<16.21+clearance)return false;
   if(x< -119&&z< -60&&Massif.contains(x,z)){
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
   const k=u*2048+v;
   if(put){
     if(!neighbours.has(k))neighbours.set(k,[]);
     neighbours.get(k).push([x,z,d]);return true
   }
   for(let i=u-2;i<=u+2;i++)for(let j=v-2;j<=v+2;j++){
    const e=neighbours.get(i*2048+j);if(!e)continue;
    for(let [a,b,r] of e)if((x-a)**2+(z-b)**2<(d+r)**2)return false
   }
   return true
 }
 function shrub(x,y,z,h,t=0,v=.87){
   const tr=around(x,y-.069*h,z,h,h*rand(.78,1.19),h*rand(.72,1.39),rand(0,TAU));
   send(archipelagoPlants.shrubs[t%6],archipelagoPlants.shrub,tr,color('#e4ebcc',v),0,h>1.1?63:39,h>1.28);
   paint(x,z,h*1.02,.461);profile.bushes++
 }

 function rainTree(x,y,z,h,hue=false,bank=false){
   const angle=rand(0,TAU),k=h*rand(.283,.478),c=h*rand(.265,.394);
   const green=hue?color(hue,.88):color([0x346137,0x526e39,0x568842,0x44724c,0x55732b,0x437455,0x4b7828,0x609143][(rand()*8)|0],rand(.68,1.04));
   const shade=color(0xded9c4,rand(.791,1.069)).lerp(green,.413);
   const v=y+h*.719,depth=rand(.79,1.1);
   const base=color('#e1d6ac',rand(.74,1.174)),type=rand(0,4)|0;
   if(bank){
      upland.anchors++;shade.lerp(color(0xabb67a,.856),.219)
   }
   Canopy10.plant(send,around,x,y-(bank?.014*h:.041),z,h,k,depth,angle,shade,base,type,42,141,h>9?1395:936,bank);
   bodyAt(x,z,h*.061,h*.061,y-.114,v,'trunk');
   canopyAt(x,z,k*1.164,min(v-c,y+.438*h),max(v+c*1.17,y+h*1.143));
   paint(x,z,k*1.66,.644);profile.broadleaf++
 }

 function palm(x,y,z,h,rot=rand(0,TAU),heading=null){
   const k=rand(0,5)|0,col=color(0xf4f6cb,rand(.715,1.092));
   const shape=palms[k].userData.trunk;
   if(heading!=null){
      const v=Math.atan2(shape.sw*sin(PI*.25),shape.lean*.0625)-heading;
      rot=v+(cos(rot-v)<0?PI:0)
   }
   let m=around(x,y-.069*h,z,h,h,h,rot);
   send(pinnate[k],archipelagoPlants.solidLeaf,m,col,0,26,true);
   send(palms[k],leaf,m,col,26,186,true);
   const point=t=>new V(shape.lean*t*t,shape.h*t,shape.sw*sin(t*PI)).applyMatrix4(m);
   let a=point(0);
   for(let j=1;j<=4;j++){
     const b=point(j/4),w=h*(.052-.0049*j);
     // Only refine a bend which can project across a walker's head.
     // Both pieces retain the full measured width and overlap at the join.
     const split=heading!=null&&a.y<y+2.27&&
       abs((b.x-a.x)*sin(heading)-(b.z-a.z)*cos(heading))>w*.46;
     for(let part=split?0:1;part<2;part++){
       const p=part?b:point((j-.5)/4);
       bodyAt((a.x+p.x)/2,(a.z+p.z)/2,w+abs(p.x-a.x),w+abs(p.z-a.z),a.y-.073,p.y+.08,'trunk');
       a=p
     }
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
 // Only wild candidates reach here. Retain each spacing reservation even
 // if a crest has only enough soil for a dwarf tree or a patch of scrub.
 // Road edges, gardens, lot perimeters and preview masks stay unchanged.
 const upland={probed:0,ledge:0,short:0,anchors:0,groundcover:0};
 function reliefAt(x,z){
    const step=1.093;
    const dx=(groundY(x+step,z)-groundY(x-step,z))/(step*2);
    const dz=(groundY(x,z+step)-groundY(x,z-step))/(step*2);
    const grade=hypot(dx,dz);
    return {dx,dz,grade}
 }
 function tangle(x,y,z,W,key,normal){
    const {dx,dz,grade}=normal;
    const slope=min(1.23,Math.atan(grade)*.936);
    const dir=Math.atan2(-dx,-dz);
    const H=(.412+.286*hash(key,722))*W;
    const contact=around(x,y-.038*H,z,W,H,W*(.651+.23*hash(15,key)),dir,slope,.124*sin(key));
    const tone=[0x9da679,0xabbd7e,0x8eb68c,0x739675,0xa6af72];
    const shade=color(tone[key%5],.56+.531*hash(17,key));
    Canopy10.clump(send,contact,shade,key%3,W>1.11?335:157,26,false);
    paint(x,z,W*1.49,.526);upland.groundcover++
 }
 function ledge(x,y,z,h,i,g,wet){
    // Clusters on a tear in the cliff face follow a common contour.
    // Seed offsets come from the site key rather than from the palms.
    const k=hash(i,5),r=clamp(h*(.144+.124*k),1.026,3.76);
    const w=r*(.907+.257*wet)*(1.-.37*smooth(1.434,2.263,g.grade));
    tangle(x,y,z,w,i,g);
    if(w<1.17||k<.249) return;
    const n=1+(hash(i,744)>.75?1:0);
    for(let j=0;j<n;j++){
       const t=(j===0?1:-1)*w*(.656+.351*hash(i,127+j))/g.grade;
       const u=x+g.dz*t,v=z-g.dx*t;
       if(!site(u,v,.96)||Roads9.distance(u,v)<8.1||coast(u,v)>-7.23)continue;
       const a=groundY(u,v);if(abs(a-y)>w*1.071)continue;
       tangle(u,a,v,w*(.476+.196*hash(i,j)),i+1347+j,reliefAt(u,v))
    }
 }
 function scatter(x,y,z,h,tree,street,i){
    if(y<=2.04||street<16.34||(x>=-475&&x<=699&&z> -810))return false;
    const g=reliefAt(x,z);
    if(g.grade<.233)return false;
    upland.probed++;
    const wet=noise(.037*x+37,.043*z-184);
    const lee=clamp(.735*wet+.265*hash(i,732),0,1);
    const edge=tree?.432+.266*lee:.768+.328*lee;
    if(g.grade>edge){
       ledge(x,y,z,h,i,g,wet);upland.ledge++;
       // The tail of each original planting draw makes small neighbours.
       for(let j=0;j<(tree?4:9);j++)rand();
       return true
    }
    const taper=1.-(.292+.238*(1.-lee))*smooth(.252,.986,g.grade);
    const rise=h*taper*(.847+.153*hash(302,i));
    if(tree)palm(x,y,z,rise);
    else rainTree(x,y,z,rise,false,true);
    upland.short++;return true
 }

 for(let i=0;i<108320;i++){
    seed=(Math.imul(i+381,2654435761)^0x3e8211)>>>0;
    const x=rand(-1516,1579),z=rand(-1632,421);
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
    if(!scatter(x,y,z,h,tree,street,i)){
       if(!tree)rainTree(x,y,z,h);
       else palm(x,y,z,h)
    }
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
    if(noise(x*.014,z*.016)<.37||x<-1150&&z<-310||x>111&&x<819&&z>-167&&z<186||x<210&&x> -395&&z>-83&&z<201||x<-236&&z>-45||x>0&&z> -177)continue;
    let r=rand(.68,2.278);
    basalt(x,groundY(x,z),z,r,rand(-.93,.529));free(x,z,r,true)
 }
 // The same high-detail foliage keeps its transitions on the promenade.
 for(const [x,y,z,h,isPalm,a] of Arcade10.saplings){
   if(isPalm)palm(x,y,z,h,a);else rainTree(x,y,z,h)
 }
 // Preserve the core generator seed. These are registered street
 // positions, so the pier, store entrances and road cuts stay clear.
 for(const [x,y,z,h,a,heading] of Nature10.avenuePalms){
   seed=(Math.imul(Math.round(x*8),73856093)^Math.imul(Math.round(z*8),19349663))>>>0;
   palm(x,y,z,h,a,heading)
 }
 profile.avenuePalms=Nature10.avenuePalms.length;
 finish();Province.beachTex.needsUpdate=true;frame.copy(saved);
 return {root,batches,profile,forests,vacant,paint,upland}
})();
