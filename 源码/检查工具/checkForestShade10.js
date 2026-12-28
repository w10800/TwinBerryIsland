(()=>{
 // Terrain shade must stay on the same root across cell changes. This
 // checks the actual shared texture read by the land shader.
 const camera=cam.clone(),tex=Escarpment10.shadeMap,centre=treeCentre10.value;
 const {width:w,height:h,data}=tex.image;
 const result={roots:0,recentered:0,minimum:255,bytes:data.byteLength,failed:[]};
 const inspect=(ok,...where)=>{if(!ok&&result.failed.length<9)result.failed.push(where)};
 const sample=(x,z)=>{
    const i=Math.floor((x-centre.x)*.1875+w/2),j=Math.floor((z-centre.y)*.1875+h/2);
    return data[4*(i+w*j)+3]
 };
 function move(x,z){
    camera.position.set(x,247,z);
    camera.lookAt(x,0,z);camera.updateMatrixWorld();
    Nature10.update(camera,2,true)
 }
 try{
    for(const [x,z] of [[-4390,-3260],[4380,-3650],[2260,-2100]]){
       move(x,z);
       inspect(centre.x%192===0&&centre.y%192===0,'地图未对齐',centre.x,centre.y);
       const first=centre.clone(),version=tex.version,records=[];
       Nature10.forTrees(x,z,325,(u,y,v,height)=>{
          if(height<7)return;
          const coverage=sample(u,v);
          result.roots++;result.minimum=Math.min(result.minimum,coverage);
          inspect(coverage>=128,'树冠下缺少遮阴',u,v,coverage);
          records.push([u,v,coverage])
       });
       move(x,z);inspect(tex.version===version,'静止时重复上传',x,z);
       move(x+465,z+2);
       inspect(centre.x!==first.x,'视野未移动',x,z);
       for(const [u,v,c] of records){
          inspect(c===sample(u,v),'重定位后阴影偏移',u,v,c,sample(u,v));
          result.recentered++
       }
    }
 }finally{Nature10.update(cam,2,true)}
 return result
})()
