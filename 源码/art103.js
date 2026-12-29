// 湾心馆藏 · three original works and in-world photographic editions.
// The art is a physical front face. Frames, hardware and room lights are separate.
const Art103=(()=>{
 const plates=/*edition103*/[];
 const cache=new Map(),geometry=new T.PlaneGeometry(1,1);
 function surface(i){
    if(cache.has(i))return cache.get(i);
    const item=plates[i],name=item[1],source=item[3];
    const t=new T.Texture();
    t.anisotropy=Math.min(6,ren.capabilities.getMaxAnisotropy());t.name='馆藏 · '+name;
    t.colorSpace=T.SRGBColorSpace;
    const pending=new Promise((resolve,reject)=>{
       const img=new Image();
       img.decoding='async';
       img.onload=()=>{t.image=img;t.needsUpdate=true;resolve()};
       img.onerror=()=>reject(Error('画芯解码失败 '+name));
       img.src='data:image/webp;base64,'+source
    });
    t.userData.decoded=pending;mapLoad.push(pending);
    item.length=3;
    const m=R8.phong('低光泽画布 · '+name,0xffffff,14,0x17110b,{map:t,side:T.FrontSide});
    m.userData.islandLight=true;
    m.customProgramCacheKey=()=>'art103-linen';
    m.onBeforeCompile=sh=>{
      sh.uniforms.paperClock10=nightMix;
      sh.fragmentShader='uniform float paperClock10;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 bristle103=vMapUv-.5;
        float profile103=smoothstep(.0,.8,vMapUv.y)*(.82+.18*cos(bristle103.x*7.));
        float rim103=1.-smoothstep(.0,.025,.5-max(abs(bristle103.x),abs(bristle103.y)));
        vec3 ink103=diffuseColor.rgb;
        // A shielded picture light gently washes the top of the print.
        vec3 lamp103=vec3(1.,.932,.837)*(.356+.15*profile103+.25*paperClock10);
        outgoingLight=mix(min(outgoingLight,1.65*ink103+.02),ink103,.057)+ink103*lamp103;
        outgoingLight*=1.-.137*rim103;
        #include <opaque_fragment>`)
    };
    cache.set(i,m);return m
 }
 function print(parent,i,x,y,z,w,h,a=0){
    const m=surface(i),card=R8.draw(parent,geometry,m,'原作 · '+plates[i][1],false);
    card.position.set(x,y,z);card.scale.set(w,h,1);card.rotation.y=a;
    card.userData.artwork103=i;return card
 }
 function assign(card,i){
    card.material=surface(i);card.name='原作 · '+plates[i][1];card.userData.artwork103=i
 }
 const lookup=new Map(plates.map((p,i)=>[p[0],i]));
 function index(stem){
   if(!lookup.has(stem))throw Error('馆藏目录缺少作品 '+stem);
   return lookup.get(stem)
 }
 async function plate(stem){
    const img=surface(index(stem)).map.image;
    if(img?.complete&&img.naturalWidth)return img;
    // The same offline image is also used when no snapshots have been taken.
    const t=surface(index(stem)).map;
    await t.userData.decoded;return t.image
 }
 return {print,assign,index,plate,title:i=>plates[i][1],medium:i=>plates[i][2],size:plates.length,cache}
})();
