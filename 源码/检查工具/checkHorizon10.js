(()=>{
 // The last visible mesh should blend into the actual sky behind it.
 // Read GPU pixels at the boundary using real 288 m hill/shore tiles.
 const width=396,height=224,buf=()=>new Uint8Array(width*height*4);
 const before=buf(),after=buf(),mask=buf();
 const target=new T.WebGLRenderTarget(width,height,{depthBuffer:true});
 const old={target:ren.getRenderTarget(),shadow:ren.shadowMap.needsUpdate,
    minutes:IslandClock.minutes,rate:IslandClock.rate};
 const layer=new T.Scene(),camera=new T.PerspectiveCamera(5,width/height,1,8800);
 const backdrop=new T.Color(0),white=new T.MeshBasicMaterial({fog:false,side:T.DoubleSide,color:0xffffff});
 const dome=sky.clone(),sunCopy=sun.clone(),fill=hemi.clone();sunCopy.castShadow=false;
 layer.fog=scene.fog;layer.background=backdrop;
 layer.add(dome,sunCopy,fill);
 const candidates=landTiles.children.filter(m=>{
    const b=m.geometry.boundingBox;
    return b&&b.max.x-b.min.x>284&&b.max.y<73&&b.max.y>1
 });
 const out={views:0,covered:0,peak:0,failed:[],conditions:[]};
 const grab=dst=>{
    ren.clear();ren.render(layer,camera);
    ren.readRenderTargetPixels(target,0,0,width,height,dst)
 };
 try{
    ren.setRenderTarget(target);ren.shadowMap.needsUpdate=false;
    for(const [i,alt] of [235,340,540,742,875].entries()){
       const range=Math.min(6600,4130+Math.max(0,alt-312)*4.3);
       for(const [j,heading] of [0,68,169,270].entries()){
          const source=candidates[(i*29+j*97)%candidates.length];
          const tile=new T.Mesh(source.geometry,source.material);
          const c=source.geometry.boundingSphere.center;
          const ang=heading*rad,l=Math.sqrt((range-55)**2-(alt-c.y)**2);
          camera.position.set(c.x-l*Math.sin(ang),alt,c.z+l*Math.cos(ang));
          camera.lookAt(c);camera.updateMatrixWorld();layer.add(tile);
          dome.visible=false;tile.visible=true;layer.overrideMaterial=white;grab(mask);
          layer.overrideMaterial=null;dome.visible=true;
          for(const minute of [548,1068,1114,1290]){
             IslandClock.send({minutes:minute,rate:0},false,true);
             IslandClock.light(17);
             tile.visible=false;grab(before);
             tile.visible=true;grab(after);
             let covered=0,peak=0;
             for(let k=0;k<mask.length;k+=4){
                if(mask[k]<168)continue;
                covered++;
                for(let m=k;m<k+3;m++)peak=Math.max(peak,Math.abs(after[m]-before[m]))
             }
             out.views++;out.covered+=covered;out.peak=Math.max(out.peak,peak);
             out.conditions.push([alt,heading,minute,covered,peak]);
             if((covered<8||peak>3)&&out.failed.length<12)out.failed.push([source.name,alt,heading,minute,covered,peak])
          }
          layer.remove(tile)
       }
    }
    const gl=ren.getContext();
    if(gl.getError()!==gl.NO_ERROR)out.failed.push(['WebGL error'])
 }finally{
    ren.setRenderTarget(old.target);ren.shadowMap.needsUpdate=old.shadow;
    IslandClock.send({minutes:old.minutes,rate:old.rate},false,true);
    IslandClock.light(state.time);target.dispose();white.dispose();optics.invalidate()
 }
 return out
})()
