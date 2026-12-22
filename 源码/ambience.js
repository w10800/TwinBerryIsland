// Small details at the tide line and offshore, separate from the walkable layout.
(()=>{
 const saved=seed;seed=50832;
 // Shore shingle: tiny bleached shell halves, ochre starfish and fragments of stone.
 const fragments=[],tones=[];
 function point(x,y,z){return new V(x,y,z)}
 function emit(a,b,c,shade){
  let col=typeof shade==='string'?color(shade):shade;
  for(let p of [a,b,c]){fragments.push(p.x,p.y,p.z);tones.push(col.r,col.g,col.b)}
 }
 function sand(x,z,height=.0){return point(x,groundY(x,z)+height,z)}
 function patch(x,z,s,turn,hue,star){
  const center=sand(x,z,s*(star?.29:.43));
  let last=null,prev=null,lim=star?10:8;
  const tint=color(hue,.81);
  for(let i=0;i<=lim;i++){
   let k=i%lim,a=turn+k*TAU/lim;
   const r=star?(k%2?.345:1):(.78+.21*cos(k*4.43+turn));
   let top=sand(x+s*cos(a)*r,z+.72*s*sin(a)*r,.0075);
   let bottom=point(top.x,top.y-.032,top.z);
   if(last){
    emit(last,center,top,tint.clone().multiplyScalar(.95+.13*cos(k*.8+turn)));
    emit(last,top,bottom,tint);emit(bottom,prev,last,tint)
   }
   last=top;prev=bottom
  }
 }
 for(let i=0;i<2200;i++){
  const a=data.shore[Math.floor(rng(0,data.shore.length))];
  let x=a[0]+rng(-10,10),z=a[1]+rng(-10,10),r=coast(x,z);
  if(r>-.15||r< -9||surfaceAt(x,z)>groundY(x,z)+.06)continue;
  if(x>-9&&x<0&&z< -14&&z> -28)continue;
  if(r>-4.2&&rng(0,1)<.092){patch(x,z,rng(.112,.19),rng(0,6.3),pick(['#eea564','#eb925e','#fbca88']),true);continue}
  if(rng(0,1)<.4)continue;
  for(let i=0;i<rng(2,6);i++)patch(x+rng(-.65,.65),z+rng(-.7,.7),rng(.032,.10),rng(0,TAU),pick(['#d5b084','#fff0d4','#e4bf99','#a37d60','#edcd95']),false)
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(fragments,3));geom.setAttribute('color',new T.Float32BufferAttribute(tones,3));geom.computeVertexNormals();
 let stones=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 stones.receiveShadow=true;scene.add(stones);
 // A small flock of white terns. The wing chord folds through the upstroke.
 const flockG=new T.BufferGeometry(),birds=9;
 const verts=new Float32Array(birds*3*3*15),tints=new Float32Array(verts.length);
 const pos=new T.BufferAttribute(verts,3);pos.setUsage(T.DynamicDrawUsage);
 flockG.setAttribute('position',pos);flockG.setAttribute('color',new T.BufferAttribute(tints,3));
 const terns=new T.Mesh(flockG,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));terns.frustumCulled=false;scene.add(terns);
 function fly(t){
  let it=0;
  const add=(a,b,c,v)=>{
   for(let p of [a,b,c]){verts[it]=p[0];verts[it+1]=p[1];verts[it+2]=p[2];
    tints[it]=v;tints[it+1]=v*.99;tints[it+2]=v*.94;it+=3}
  };
  for(let i=0;i<birds;i++){
   const wave=t*.084+i*.082;
   const w=i*7.1+t*4.36,beat=.29*sin(w)*(.54+.46*sin(.81*t+2*i));
   const bend=.38*cos(wave*2.22+i*.16);
   const x=-4+52*sin(wave)+3.4*sin(t*.24+i*1.67);
   const z=32+38*cos(wave)+3.1*cos(i*.95+.13*t);
   const y=11+.55*i+3.1*cos(i*1.11+.29*t);
   let a=Math.atan2(-38*sin(wave),52*cos(wave)),co=cos(a),si=sin(a);
   let pt=(f,h,k)=>[x+co*f-si*k,y+h+k*bend,z+si*f+co*k];
   let nose=pt(.25,.026,0),tail=pt(-.26,.012,0),back=pt(.02,.08,0),belly=pt(0,-.065,0);
   for(let d of [-1,1]){
    let shoulder=pt(.09,0,d*.068),elbow=pt(.12,.14+.48*beat,d*.414),rear=pt(-.09,.087+.5*beat,d*.424),root=pt(-.126,.015,d*.054),tip=pt(-.098,.12+beat,d*.807);
    add(nose,back,shoulder,.99);add(shoulder,back,tail,.81);add(nose,shoulder,belly,.81);
    add(root,shoulder,elbow,.99);add(root,elbow,rear,.82);add(elbow,rear,tip,.96);add(tail,pt(-.34,.019,.063*d),back,.91)
   }
   add(pt(.32,.025,0),nose,pt(.162,.07,0),.12)
  }
  terns.material.color.setRGB(.95-.52*state.night,.95-.6*state.night,.96-.62*state.night);pos.needsUpdate=true;flockG.attributes.color.needsUpdate=true
 }
 // Lightly bowed cloth sails beyond the playable swimming area.
 function sail(x,z,a,r){
  const unit=new T.Group();scene.add(unit);group=unit;setFrame();
  box(0,.39,0,7.64,.81,2.01,'#eeeadb');box(.07,.45,0,7.9,.18,2.11,'#195e6b');
  box(0,.89,0,7.63,.17,2.09,teak);
  box(-.42,1.08,0,3.27,.59,1.68,linen);
  box(-.21,1.29,0,2.84,.21,1.72,'#17485c');
  bar([.31,.95,0],[.31,11.37,0],.062,linen);
  bar([.31,11.29,0],[3.82,.92,.06],.013,cream);
  for(let k of [-1,1]){
   const pt=(u,v)=>[.31+(.1+u*(k<0?4.:3.3))*(1.-v)*k,1.68+(k<0?9.4:8.34)*v,.64*sin(PI*u)*(1.-v)];
   for(let j=0;j<8;j++)for(let m=0;m<10;m++){
    let u=j*.125,v=m*.1;
    quad(pt(u,v),pt(u+.125,v),pt(u+.125,v+.1),pt(u,v+.1),m===1?(k<0?'#c76846':'#298695'):'#fff6d9')
   }
  }
  tri([.31,11.31,0],[-1,11.16,0],[.31,10.91,0],'#c54c34');
  flush();group=world;setFrame();
  unit.traverse(m=>{m.castShadow=false});unit.scale.setScalar(r);
  game.tick(t=>{unit.position.set(x+sin(t*.006+a)*12,.067*sin(t*.92+a),z+sin(t*.01)*4);unit.rotation.set(.031*sin(t*.81),a,.015*sin(t*.77+a))})
 }
 sail(-292,83,-.69,1.09);sail(268,31,-.34,.9);sail(26,212,.65,.87);
 // Stamped warm pools of light at the base of the gallery lanterns.
 const groupLamps=new T.Group();scene.add(groupLamps);
 const glowTexture=new T.CanvasTexture(glowCtx);
 const glaze=new T.MeshBasicMaterial({map:glowTexture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff9b43});
 const array=new T.InstancedMesh(new T.PlaneGeometry(5.6,6.7).rotateX(-PI/2),glaze,recorded.lamps.length);
 const mat=new T.Matrix4();recorded.lamps.forEach(([x,y,z],idx)=>array.setMatrixAt(idx,mat.makeTranslation(x,2.026,z)));
 groupLamps.add(array);
 game.tick(t=>{
  stones.visible=!game.inside();groupLamps.visible=state.night>.05;glaze.opacity=state.night*.61;
  terns.visible=!game.inside();
  if(terns.visible)fly(t)
 });
 seed=saved
})();

