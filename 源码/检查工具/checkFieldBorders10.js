(()=>{
 // Render paired samples either side of each 8 m light volume border.
 // Include real points on the front of the duvet in Brisa room 201.
 const side=160,rows=64,width=side*2;
 const target=new T.WebGLRenderTarget(width,rows,{depthBuffer:false,stencilBuffer:false});
 const g=new T.BufferGeometry(),n=width*rows,points=new Float32Array(n*3),centres=new Float32Array(n*2);
 const pixels=new Uint8Array(n*4);
 for(let i=0;i<n;i++){
    centres[2*i]=(i%width+.5)*2/width-1;
    centres[2*i+1]=(Math.floor(i/width)+.5)*2/rows-1
 }
 g.setAttribute('position',new T.BufferAttribute(points,3));
 g.setAttribute('address10',new T.BufferAttribute(centres,2));
 const m=new T.ShaderMaterial({
   uniforms:globalField.uniforms,
   vertexShader:`attribute vec2 address10;
     varying vec3 fieldProbe10;
     void main(){fieldProbe10=position;gl_Position=vec4(address10,0.,1.);gl_PointSize=1.;}`,
   fragmentShader:globalField.code+`
     varying vec3 fieldProbe10;
     void main(){
       vec4 s=indirectAt(fieldProbe10);
       gl_FragColor=vec4(s.rgb*s.a,s.a);
     }`,
   depthWrite:false,depthTest:false,blending:T.NoBlending
 });
 const mesh=new T.Points(g,m),room=new T.Scene(),eye=new T.Camera();
 mesh.frustumCulled=false;room.add(mesh);
 const old=ren.getRenderTarget(),out={locations:0,pairs:0,active:0,peak:0,duvet:0,duvetPeak:0,above:0,failed:[],reports:[]};
 try{
   ren.setRenderTarget(target);
   const places=[...courtCache.anchors,...[['home',-88,1.61,24],['palm',-48,1.61,-80],['tide',80,1.61,-320]]];
   for(const [id,X,Y,Z] of places){
      globalField.select({position:{x:X,y:Y+2,z:Z}});
      const gain=globalField.uniforms.fieldOrigin10.value;
      const suit=id==='brisa',count=suit?81:0;
      let active=0,peak=0,duvet=0,sampled=0;
      for(let k=0;k<n/2;k++){
        const zone=k%4,bound=8*((Math.floor(k/4)%7)-3),offset=((k*37)%153)*.319-24.04;
        const level=Y+.63+(k*113%103)*.111;
        let u=zone===0||zone>1?bound:offset,v=zone===1?bound:zone>1?8*((Math.floor(k/37)%7)-3):offset;
        let dx=zone===1?0:.00148,dz=zone===0?0:zone===3?-.00148:.00148;
        let y=level;
        if(k<count){
           u=-16;v=3.478+(k%9)*.0184;y=Y+5.568+Math.floor(k/9)*.052;
           dx=.00148;dz=0
        }
        points.set([X+u-dx,y,Z+v-dz,X+u+dx,y,Z+v+dz],k*6)
      }
      g.attributes.position.needsUpdate=true;
      ren.clear();ren.render(room,eye);
      ren.readRenderTargetPixels(target,0,0,width,rows,pixels);
      for(let k=0;k<n/2;k++){
         let i=k*8;
         if(max(pixels[i+3],pixels[i+7])<4)continue;
         active++;let delta=0;
         for(let c=0;c<4;c++)delta=max(delta,abs(pixels[i+c]-pixels[i+4+c]));
         if(delta>3)out.above++;
         if(k<count){duvet++;out.duvetPeak=max(out.duvetPeak,delta)}
         peak=max(peak,delta);sampled+=pixels[i]+pixels[i+1]+pixels[i+2];
      }
      out.locations++;out.pairs+=n/2;out.active+=active;out.peak=max(out.peak,peak);out.duvet+=duvet;
      out.reports.push({id,active,peak,sampled});
      if(peak>3||active<130||sampled<3000||duvet!==count||!!gain.w!==!!courtCache.anchors.find(a=>a[0]===id))out.failed.push([id,active,peak,duvet])
   }
 }finally{
   globalField.select(cam);ren.setRenderTarget(old);target.dispose();g.dispose();m.dispose()
 }
 return out
})()
