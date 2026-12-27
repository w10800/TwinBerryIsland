(()=>{
 // Run in an isolated copy of the normal game closure. Only the inspection
 // camera changes; the real player's position and time do not.
 const s=Escarpment10,failed=[],views=[],near=cam.clone();
 const ok=(p,key,...v)=>{if(!p&&failed.length<24)failed.push([key,...v])};
 const round=x=>+x.toFixed(4);
 let count=0,exposed=0,triangles=0,anchors=0,road=1e6,depthMin=1e4,depthMax=0,low=1e6;
 let support=0,subsurface=0,maxLift=0,actual=null;
 const map=s.shadeMap,image=map.image;
 const types={shelf:0,joint:0,talus:0};
 let shadedRoots=0,shadeSize=0;
 ok(!map.flipY&&image.width===576&&image.height===576,'shade orientation');
 for(let k=0;k<image.data.length;k+=4)if(image.data[k]>3)shadeSize++;
 ok(shadeSize>2000&&shadeSize<96000,'projected coverage',shadeSize);
 const stations=[
    ['cliff',-5124,-3047,91,-.637854,-.08195,68],
    ['ocean',-5182,-3143,10,-.973773,.192716,63],
    ['stones',-4794.658,-3000.861,2.557,-1.201534,-.129,59],
    ['south',-5150,-3201,71,-.827,-.22,55]
 ];
 try{
   ok(s.rocks.length>45,'rock coverage');
   for(let [n,o] of s.rocks.entries()){
      const {indices:ix,points:p}=o;types[o.kind]++;
      if(o.kind==='talus')ok(groundY(o.x,o.z)<20,'loose rock above foot',n);
      triangles+=ix.length/3;
      ok(o.exposed>0&&o.embedded>0,'cliff contact',n,o.tag,o.exposed,o.embedded);
      maxLift=Math.max(maxLift,o.above);
      for(let i=0;i<p.length;i+=3){
         const x=p[i],y=p[i+1],z=p[i+2],h=groundY(x,z),d=-coast(x,z);
         const r=Arteries10.distance(x,z);
         low=Math.min(low,h);road=Math.min(road,r);
         depthMin=Math.min(depthMin,d);depthMax=Math.max(depthMax,d);
         ok(s.inRange(x,z)&&d>0&&d<110&&h>3,'outside',n,x,z,h,d);
         ok(r>5.5,'road clearance',n,x,z,r);
         ok(!partial9.walk100?.reserved(x,z,.54),'public way',n,x,z);
         if(y>h)exposed++;count++
      }
      for(let j=0;j<ix.length;j+=57){
         const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
         const x=(p[a]+p[b]+p[c])/3,y=(p[a+1]+p[b+1]+p[c+1])/3,z=(p[a+2]+p[b+2]+p[c+2])/3;
         const h=s.top(x,z),floor=groundY(x,z);
         ok(h>=y-.012,'missed face',n,j,h,y);
         if(h>floor+.08){
            const q=s.top(x,z,.23),u=s.top(x+.12,z-.18);
            ok(q>=h-.013&&q>=u-.013,'disk',n,j,q,h,u);
            if(h>y+.03)subsurface++;
            if(typeof stoneTop==='function'){
               const land=stoneTop(x,z,.23);actual=land;
               ok(Math.abs(land-q)<.024,'engine hook',n,land,q)
            }
            support++
         }
      }
   }
   for(const [x,z,y] of s.shrubGround){
      const h=Math.max(s.top(x,z),groundY(x,z));
      const i=Math.floor(x+5472),j=Math.floor(z+3456);
      if(image.data[(j*576+i)*4+1]>39)shadedRoots++;
      ok(Math.abs(h-y)<.011,'unrooted shrub',x,z,y,h);anchors++
   }
   ok(anchors>30&&support>40,'sampling');
   ok(shadedRoots>=anchors*.89,'shrub mask',shadedRoots);
   ok(types.shelf>=9&&types.joint>=16,'layer exposure',types);
   ok(s.top(0,0,5)===-100,'outside query');
   for(const [id,x,z,y,a,p,f] of stations){
      near.position.set(x,y,z);near.rotation.set(p,-a,0,'YXZ');near.fov=f;
      near.updateProjectionMatrix();near.updateMatrixWorld();
      s.refresh(near,2,true);
      ok(s.stats.draws<=11&&s.stats.triangles<=60000,'budget',id,s.stats.triangles);
      if(id!=='south')ok(s.stats.triangles>4000,'invisible',id);
      views.push({id,...s.stats})
   }
   near.position.set(4,12,9);s.refresh(near,0,true);
   ok(!s.root.visible&&!s.stats.draws,'distance culling')
 }finally{s.refresh(cam,2,true)}
 return JSON.stringify({count,rocks:s.rocks.length,types,shadeSize,shadedRoots,anchors,triangles,support,subsurface,maxLift:round(maxLift),
    engine:actual!==null,lowestTerrain:round(low),minRoad:round(road),depth:[round(depthMin),round(depthMax)],views,failed})
})()
