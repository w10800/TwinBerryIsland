// Static probes are stored in a sparse stack of small 2D images. Trilinear
// interpolation happens between two layers. The shared perimeter of each tile is
// sampled at its actual world position. No scene view is used as a texture.
const globalField=(()=>{
 const side=fieldCache.grid||64,cols=fieldCache.columns||160;
 // There are two spatial pages, with the same tile size. The second
 // contains the distant town precincts, remapped around local origins.
 // Rebind both textures together, keeping the fragment sampler count fixed.
 function volume(cache,name){
   if(cache.columns!==cols||cache.span!==fieldCache.span||cache.grid!==side)throw Error('光照网格格式不一致');
   const index=new Uint16Array(islandBytes(cache.index));
   const layers=new Uint8Array(islandBytes(cache.layers));
   const table=new Uint8Array(index.length*4);
   for(let i=0;i<index.length;i++){
    let a=index[i];table[4*i]=a&255;table[4*i+1]=a>>8;table[4*i+3]=layers[i];
    let x=i%side,z=Math.floor(i/side);
    table[4*i+2]=(x>0&&index[i-1]?1:0)+(x<side-1&&index[i+1]?2:0)+(z>0&&index[i-side]?4:0)+(z<side-1&&index[i+side]?8:0)
   }
   const grid=new T.DataTexture(table,side,side);grid.needsUpdate=true;
   const field=modelMap(name,cache.value,true);
   field.minFilter=field.magFilter=T.LinearFilter;field.anisotropy=1;field.generateMipmaps=false;
   return {grid,field,height:cache.height}
 }
 const core=volume(fieldCache,'港湾 · 漫反射与天光');
 // Each baked probe volume uses building-local coordinates. Move its
 // origin along with the civic lobby at the widened junction.
 for(const a of courtCache.anchors){
    const site=CitySquares10.all.find(s=>s.id===a[0]);
    if(site){a[1]=site.x;a[2]=site.y;a[3]=site.z}
 }
 const outer=volume(courtCache,'城区 · 室内灯光与天光');
 const local=new T.Vector4(),patch=new T.Vector4(0,0,0,core.height);
 const uniforms={thermalGrid:{value:core.grid},irradianceCache:{value:core.field},
   fieldOrigin10:{value:local},fieldSlot10:{value:patch}};
 function restore(){
    uniforms.thermalGrid.value=core.grid;uniforms.irradianceCache.value=core.field;
    local.set(0,0,0,0);patch.set(0,0,0,core.height)
 }
 function select(cam){
    const {x,y,z}=cam.position;
    if(abs(x)>1190||abs(z)>1190)for(const a of courtCache.anchors){
       const [,X,Y,Z,u,v,wing]=a;
       const r2=(x-clamp(x,X,X+wing))**2+(z-Z)**2+(y-Y-7)**2;
       if(r2>=365*365)continue;
       const t=clamp((365*365-r2)/(365*365-234*234),0,1);
       uniforms.thermalGrid.value=outer.grid;uniforms.irradianceCache.value=outer.field;
       local.set(X,Y-1.61,Z,t*t*(3-2*t));
       patch.set(u,v,wing,outer.height);
       return
    }
    if(local.w>0)restore()
 }
 detailCallbacks.push(select);
 const span=fieldCache.span||22,edge=(span-20)*.5;
 const code=`
 uniform sampler2D thermalGrid,irradianceCache;
 uniform vec4 fieldOrigin10,fieldSlot10;
 vec3 getProbe(float id,vec2 st){
  vec2 offset=vec2(mod(id,${cols}.),floor(id/${cols}.))*${span}.+vec2(${edge.toFixed(1)})+20.*st;
  return texture2D(irradianceCache,offset/vec2(${fieldCache.width}.,fieldSlot10.w)).rgb;
 }
 vec4 indirectAt(vec3 point){
  bool precinct=fieldOrigin10.w>0.;
  if(precinct){
     point-=fieldOrigin10.xyz;
     float along=point.x-clamp(point.x,0.,fieldSlot10.z);
     if(max(abs(along),abs(point.z))>41.)return vec4(0.);
     point.xz+=fieldSlot10.xy;
  }
  if(max(abs(point.x),abs(point.z))>${side*4-.1})return vec4(0.);
  if(point.y<.54)return vec4(0.);
  // Each cell spans 20 intervals. End samples which were equal before
  // WebP compression can pick up unrelated chroma from the packed row
  // next to them. Reconstruct the last interval *in world space* from
  // the two interior texels. Both sides choose the identical pair. Two
  // crossing borders select all four cells, including partial-height ones.
  vec2 centre=point.xz*.125;
  vec2 cell=floor(centre-.05);
  vec2 st=centre-cell;
  vec2 mix10=clamp((st-.95)*10.,0.,1.);
  vec4 energy=vec4(0.);
  for(int j10=0;j10<2;j10++){
    if(j10>0&&mix10.y<=0.)break;
    for(int i10=0;i10<2;i10++){
      if(i10>0&&mix10.x<=0.)break;
      vec2 delta=vec2(float(i10),float(j10));
      vec2 coord=(cell+delta+${side/2+.5})/${side}.;
      vec4 tile=floor(texture2D(thermalGrid,coord)*255.+.5);
      float zone=tile.x+256.*tile.y-1.;
      float highest=precinct?1.1+.5*(tile.w-1.):8.7+.6*(tile.w-24.);
      if(zone<0.||point.y>highest+.96)continue;
      vec2 local=clamp(st-delta,.05,.95);
      float h=clamp(precinct?2.*(point.y-1.1):min(min(5.*(point.y-1.1),8.+(point.y-2.7)*2.5),23.+(point.y-8.7)/.6),0.,tile.w-1.0001);
      float row=zone+floor(h);
      vec3 color=mix(getProbe(row,local),getProbe(row+1.,local),fract(h));
      vec4 adjacent=mod(floor(tile.z/vec4(1.,2.,4.,8.)),2.);
      vec4 border=smoothstep(vec4(0.),vec4(.2),vec4(local.x,1.-local.x,local.y,1.-local.y));
      vec4 feather=mix(border,vec4(1.),adjacent);
      float blend=min(min(feather.x,feather.y),min(feather.z,feather.w));
      float edge=smoothstep(.59,1.36,point.y)*(1.-smoothstep(highest-.48,highest+.92,point.y));
      vec2 weight=mix(1.-mix10,mix10,delta);
      energy+=vec4(color*color,1.)*(edge*blend*weight.x*weight.y);
    }
  }
  return vec4(energy.rgb/max(.00001,energy.a),energy.a*(precinct?fieldOrigin10.w:1.));
 }`;
 return {uniforms,code,select,images:[core.field,outer.field],get marker(){return local.w}}
})();
