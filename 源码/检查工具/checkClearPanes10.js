(()=>{
 // Compare actual transmitted energy through the material when the
 // luminous background changes from black to white. No photographed
 // backplate or replacement coating participates in the measurement.
 const out={probes:0,indoor:0,exterior:0,street:0,minimum:1,maximum:0,falloff:0,failed:[],conditions:[]};
 const width=24,target=new T.WebGLRenderTarget(width,width,{depthBuffer:true,stencilBuffer:false});
 const old={target:ren.getRenderTarget(),shadow:ren.shadowMap.needsUpdate,time:IslandClock.minutes,rate:IslandClock.rate};
 const scene1=new T.Scene(),eye=new T.PerspectiveCamera(37,1,.06,160);
 scene1.background=new T.Color(0);
 const geo=new T.PlaneGeometry(4.1,3.54);
 geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12).fill(1),3));
 const site=CitySquares10.extensions.find(s=>s.id==='brisa');
 let pane;
 site.main.traverse(o=>{if(o.material?.userData?.glassCourt)pane=o.material});
 const glass=new T.Mesh(geo,pane);
 glass.position.copy(site.at(-7.8,6.72,11.73));scene1.add(glass);
 const pt=glass.position,P=new Uint8Array(4);
 function read(tone){
   scene1.background.setScalar(tone);
   ren.clear();ren.render(scene1,eye);
   ren.readRenderTargetPixels(target,width/2,width/2,1,1,P);
   return (P[0]+P[1]+P[2])/765
 }
 try{
    ren.setRenderTarget(target);ren.shadowMap.needsUpdate=false;
    for(let [kind,material] of [['inn',pane],['street',Boroughs10.streetWindows.clear]]){
      glass.material=material;
      if(!material?.transparent||material.depthWrite||material.side!==T.DoubleSide){out.failed.push(['pane',kind]);continue}
      for(const minute of [556,794,1074,1302]){
        IslandClock.send({minutes:minute,rate:0},false,true);IslandClock.light(10);
        for(const side of [1,-1])for(const d of [1.25,5,14,28]){
          let normal=0;
          for(const deg of [0,41,68]){
             eye.position.set(pt.x+d*sin(deg*rad),pt.y,pt.z+side*d*cos(deg*rad));
             eye.lookAt(pt);eye.updateMatrixWorld();
             const black=read(0),white=read(1),pass=white-black;
             out.minimum=min(out.minimum,pass);out.maximum=max(out.maximum,pass);
             if(!deg)normal=pass;
             if(deg===68&&normal>pass+.041)out.falloff++;
             out.probes++;if(side>0)out.exterior++;else out.indoor++;
             if(kind==='street')out.street++;
             const row=[kind,minute,side,d,deg,+pass.toFixed(4),+black.toFixed(4)];
             out.conditions.push(row);
             // Both faces must show a real optical return without masking
             // the view. This rejects an empty sheet too (T approaches 1).
             if((pass<(deg===68?.38:.55)||pass>.896||black<.001)&&out.failed.length<16)out.failed.push(row)
          }
        }
      }
    }
    if(out.falloff!==64)out.failed.push(['angular',out.falloff]);
    if(ren.getContext().getError())out.failed.push(['WebGL'])
 }finally{
    ren.setRenderTarget(old.target);ren.shadowMap.needsUpdate=old.shadow;
    IslandClock.send({minutes:old.time,rate:old.rate},false,true);
    IslandClock.light(10);geo.dispose();target.dispose()
 }
 return out
})()
