(()=>{
 // Disposable page, simulation paused. All camera vectors and boxes are
 // measured from the real placement. No player action or album write.
 const failed=[],ok=(pass,key,...detail)=>{cases++;if(!pass&&failed.length<15)failed.push([key,...detail])};
 let cases=0,walked=0,rays=0,arches=0,solids=0,reefFaces=0,high=0;
 const saved={p:{...P},v:{...state},motion:[accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip,forcedView,stepPrep10,waterJump10]};
 const X=4435,Y0=4.34,Z=-1045,point=(x,y,z)=>new T.Vector3(X+x,Y0+y,Z+z);
 const site=typeof ShoreVenues10==='undefined'?null:ShoreVenues10.byId?.get('pearlAquarium10');
 const host=site?.root||scene;
 const meshes=[],glasses=[],surfaces=[],beds=[];
 const rock='澜心 · 活礁 · 层理与微孔';
 host.updateWorldMatrix(true,true);
 host.traverse(o=>{
   if(!o.isMesh||!o.material?.name?.startsWith('澜心 · '))return;
   const name=o.material.name,g=o.geometry;
   meshes.push(o);
   if(name==='澜心 · 单层弧窗 · 水柱')glasses.push(o);
   if(name==='澜心 · 潮光 · 反射水面')surfaces.push(o);
   if(name===rock||name.startsWith('澜心 · 白沙')){
     beds.push(o);reefFaces+=(g.index||g.attributes.position).count/3;
     if(!g.boundingBox)g.computeBoundingBox();
     const b=g.boundingBox,extent=name===rock?11.56:11.95,aperture=name===rock?4.9:4.6;
     high=Math.max(high,b.max.y);
     ok(b.min.y>=-.001&&b.max.y<=1.64&&b.max.z<=extent&&b.min.z>=-extent,'reef band',o.name,b.min.toArray(),b.max.toArray());
     ok(b.max.z<=-aperture||b.min.z>=aperture,'reef in tunnel',o.name)
   }
 });
 function ray(a,b,objects){
   const p=point(...a),q=point(...b),v=q.sub(p),d=v.length();
   const hit=new T.Raycaster(p,v.normalize(),.001,55).intersectObjects(objects,false);
   rays++;
   return {front:hit[0]?.distance??99,d,count:hit.length}
 }
 function walk(x,z,u,v,mode){
   const d=Math.hypot(u-x,v-z),n=Math.ceil(d/.1);
   place(X+x,Z+z,Math.atan2(u-x,z-v),0,Y0);state.travel=mode;
   let bad=null;
   for(let i=1;i<=n;i++){
     let t=i/n,xx=X+x+(u-x)*t,zz=Z+z+(v-z)*t;
     if(!traverseGround(xx,zz)||Math.abs(P.y-Y0)>.195){bad=[xx-X,zz-Z,P.y-Y0];break}
     walked++
   }
   ok(!bad,'traverse',mode,x,z,u,v,bad)
 }
 try{
   state.peer=null;state.ride=null;state.boat=false;state.airborne=false;
   ok(glasses.length===1,'one shared window mesh',glasses.length);
   ok(surfaces.length===1,'single wave surface',surfaces.length);
   ok(beds.length===8&&reefFaces<=111000,'benthic mesh budget',beds.length,reefFaces);
   for(const o of glasses)ok(o.material.transparent&&o.material.side===T.BackSide&&o.material.depthWrite&&o.material.forceSinglePass,'water depth state');
   for(const dir of [-1,1])for(const mode of ['','scooter'])for(const a of [-3.36,0,3.36]){
     walk(-33.07*dir,a,33.07*dir,a,mode);walk(a,-13.42*dir,a,13.42*dir,mode)
   }
   for(let i=-132;i<=132;i++)for(let z of [-3.5,0,3.5]){
     const x=i*.25;
     ok(!solidAtFoot(X+x,Z+z,Y0,.265,4.1,false),'7 x 4.1 clearance',x,z)
   }
   for(const s of [-1,1]){
     const foot=point(18.6*s,0,2.26);
     ok(!solidAtFoot(foot.x,foot.z,foot.y,.394,1.915,false),'observation position',s);
     for(let j=0;j<48;j++){
       const x=s*(6.25+j*.535);
       for(let z of [-5,5,-11.8,11.8]){
         const q=solidAtFoot(X+x,Z+z,Y0,.24,1.84,false);
         ok(!!q,'sealed side',x,z);solids++
       }
       const limit=headroom(X+x,Z,Y0,0)+bodyHeight-Y0;
       ok(limit>6.24&&limit<6.489,'vault height',x,limit);arches++
     }
     for(const side of [-1,1])for(let u of [9.41,14.06,18.6,21.03,26.53,30.388]){
       for(let y of [2.16,2.88,3.36]){
         for(const start of [2.26,13.217]){
           const v=ray([s*u,1.62,side*start],[s*(u+.081),y,side*7.7],glasses);
           ok(v.front>v.d+.23&&v.front<46,'clear fish lane',s,side,u,y,start,v.front)
         }
       }
       const top=ray([s*u,1.692,.284],[s*(u+.019),8.241,.315],surfaces);
       ok(top.front>10.02&&top.front<10.46,'transparent vault',s,u,top.front)
     }
   }
 }catch(e){ok(false,'exception',String(e.stack||e))}
 finally{
   Object.assign(P,saved.p);Object.assign(state,saved.v);
   [accumulatedRise,fall,viewY,velX,velZ,walkTime,tilt,grounded,grace,jumpQueue,landingDip,forcedView,stepPrep10,waterJump10]=saved.motion
 }
 return JSON.stringify({cases,failed,walked,rays,arches,solids,reefFaces,high})
})()
