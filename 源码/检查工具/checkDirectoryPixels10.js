(()=>{
 // Use the real branch, materials and WebGL2 texture storage. A populated
 // canvas alone cannot prove that the GPU has accepted the updated size.
 const w=192,h=138,out={towns:0,front:0,back:0,revisits:0,failed:[]};
 const target=new T.WebGLRenderTarget(w,h,{depthBuffer:true});
 const oldTarget=ren.getRenderTarget(),eye=cam.clone(),shadow=ren.shadowMap.needsUpdate;
 const buffer=new Uint8Array(4*w*h),gl=ren.getContext();
 const ref=document.createElement('canvas');ref.width=w;ref.height=h;
 const ctx=ref.getContext('2d',{willReadFrequently:true});
 out.minCorrelation=1;out.minContrast=255;
 const check=(ok,...why)=>{if(!ok&&out.failed.length<20)out.failed.push(why)};
 try{
    ren.shadowMap.needsUpdate=false;ren.setRenderTarget(target);
    for(const town of Boroughs10.areas){
       const board=town.near.children.find(o=>o.children.some(c=>c.material?.map?.name===town.name&&c.userData.signRange10));
       if(!board){out.failed.push([town.key,'missing']);continue}
       const cards=board.children.filter(c=>c.userData.signRange10);
       board.updateWorldMatrix(true,true);out.towns++;
       for(const index of [1,0,1]){
          R8.signCache.release();
          const c=cards[index],at=c.getWorldPosition(new V());
          const normal=new V(0,0,1).transformDirection(c.matrixWorld);
          cam.position.copy(at).addScaledVector(normal,2.581);
          cam.aspect=w/h;cam.fov=2*Math.atan(c.geometry.parameters.height*.5/2.581)/rad;
          cam.near=.081;cam.far=8;cam.lookAt(at);cam.updateProjectionMatrix();cam.updateMatrixWorld();
          // Back side of a shared texture may submit a placeholder first.
          ren.clear();ren.render(board,cam);
          ren.readRenderTargetPixels(target,0,0,w,h,buffer);
          // Compare the GPU result to the lettering and map at the
          // corresponding pixels. The render target may be in linear
          // light or sRGB and readPixels starts from the bottom row.
          const source=c.material.map.image;
          check(source.width===768&&source.height===552,town.key,'导览牌画布',index);
          ctx.drawImage(source,0,0,w,h);
          const reference=ctx.getImageData(0,0,w,h).data;
          let n=0,a=0,b=0,aa=0,ab=0,bb=0,lights=0,shadows=0,light=0,dark=0;
          for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
             const i=4*(y*w+x),j=4*((h-1-y)*w+x);
             const u=(reference[i]+2*reference[i+1]+reference[i+2])/4;
             const v=(buffer[j]+2*buffer[j+1]+buffer[j+2])/4;
             n++;a+=u;b+=v;aa+=u*u;bb+=v*v;ab+=u*v;
             if(u>175){lights++;light+=v}
             if(u<64){shadows++;dark+=v}
          }
          const corr=(n*ab-a*b)/Math.sqrt((n*aa-a*a)*(n*bb-b*b)),contrast=light/lights-dark/shadows;
          out.minCorrelation=Math.min(out.minCorrelation,corr);out.minContrast=Math.min(out.minContrast,contrast);
          check(lights>n*.08&&shadows>n*.24&&corr>.82&&contrast>69,town.key,'导览牌图文',index,lights,shadows,corr,contrast);
          check(gl.getError()===gl.NO_ERROR,town.key,'纹理上传',index);
          check(R8.signCache.stats.bytes<=R8.signCache.stats.capacity,town.key,'画布限额');
          if(index===0)out.back++;else if(out.front===out.towns)out.revisits++;else out.front++
       }
    }
 }finally{
    cam.copy(eye);cam.updateMatrixWorld();ren.setRenderTarget(oldTarget);ren.shadowMap.needsUpdate=shadow;
    target.dispose();R8.signCache.release();optics.invalidate()
 }
 return out
})()
