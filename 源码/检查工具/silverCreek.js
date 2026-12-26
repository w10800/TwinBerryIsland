
(()=>{
 // Geometry-only check, suitable for the disposable local browser suite.
 // No camera moves, physics changes, regeneration or screenshot access.
 const failed=[],ok=(pass,label)=>{if(!pass&&failed.length<18)failed.push(label)};
 const sceneWater=Massif.cataract,meta=sceneWater.userData.silver;
 const sheet=sceneWater.children.find(m=>m.isMesh),spray=sceneWater.children.find(m=>m.isPoints);
 const g=sheet.geometry,{position,course10,detail10,uv}=g.attributes;
 const levels=meta.levels;
 ok(levels.length===3&&levels[0]<3300&&levels[1]<11000&&levels[2]<30000,'triangle ceilings');
 ok(g.groups.length===2&&sheet.material.length===2,'pooled water and veils');
 ok(sheet.material[0].depthWrite&&!sheet.material[1].depthWrite,'transparent jet ordering');
 ok(spray.material.transparent&&!spray.material.depthWrite,'aerosol layer');
 const uniforms=sheet.material[0].uniforms,bed=uniforms.riverField.value.image;
 let exposed=0,wet=0,wakes=0,deep=0,shallow=0;
 for(let p=0;p<bed.data.length;p+=4){
   const [d,b,h,q]=[bed.data[p],bed.data[p+1],bed.data[p+2],bed.data[p+3]];
   if(b>79)exposed++;
   if(d>86)deep++;else if(d>6&&d<=49)shallow++;
   if(q>57)wakes++;
   if(Math.abs(h-128)>15)wet++
 }
 ok(exposed>49&&wet>41&&wakes>66,'no flow at boulder contacts');
 ok(deep>331&&shallow>35,'missing depth range');
 ok(meta.wet>0&&meta.wet<=meta.boulders,'rock contacts');
 const blocks=new Array(10).fill(0),surface=[],start=[],landings=[[],[],[]],source=[];
 let maxError=0,bad=0,contact=0,buried=0;
 for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),y=position.getY(i),age=course10.getX(i);
    const time=detail10.getZ(i),id=detail10.getX(i),progress=detail10.getW(i);
    const s=uv.getX(i),k=uv.getY(i);
    if(!Number.isFinite(x+y+z+age+time+progress+s+k))bad++;
    blocks[id]++;
    if(id<2&&Math.abs(time)<.000001)surface.push([x,y,z,age]);
    if(id<3||id>5)continue;
    if(time===0){
       start.push([x,y,z,age]);source[id-3]=y
    }
    if(progress===1)landings[id-3].push(y);
    maxError=Math.max(maxError,Math.abs(y+.5*9.81*time*time-source[id-3]));
    if(progress>.041&&progress<.933){
       contact++;
       if(Massif.height(x,z)>y+.016)buried++
    }
 }
 let seam=0;
 for(const v of start){
   const err=Math.min(...surface.map(w=>Math.hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2],v[3]-w[3])));
   seam=Math.max(seam,err)
 }
 ok(!bad&&blocks.slice(0,6).every(n=>n>0),'invalid stream vertices');
 ok(start.length===surface.length+1&&seam<.00012,'open crest');
 ok(maxError<.00016,'ballistic height');
 ok(buried<contact*.029,'jets intercepted by terrain');
 ok(landings[0].every(y=>y<Massif.lakeY)&&landings[2].every(y=>y<Massif.lakeY),'plunge contact');
 ok(landings[1].every(y=>y<source[2]&&y>source[2]-2),'ledge contact');
 const expected=liteDevice?5000:9000;
 const points=spray.geometry.attributes.position.count;
 ok(points>50&&points<=expected,'mist point budget');
 return JSON.stringify({count:position.count,levels,points,blocks,wetRocks:meta.wet,rocks:meta.boulders,
    seams:start.length,maxGap:seam,maxError:+maxError.toFixed(7),buried,contact,flowTexels:bed.width*bed.height,failed})
})()
