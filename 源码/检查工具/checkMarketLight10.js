(()=>{
 // Read only. Inspect the generated atlas in the running game and evaluate
 // the same diffuse term on representative surfaces without moving anyone.
 const L=Lantern9.lighting,map=L.map,{data,width,height}=map.image,failed=[];
 const step=(a,b,x)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 let cases=0;
 const test=(ok,...m)=>{cases++;if(!ok)failed.push(m)};
 function flux(x,y,z,n=[0,1,0],hour=1,dye=[1,.25,.07]){
   x-=872;y-=1;z+=543;
   if(x<0||y<0||z<0||x>255||y>=10||z>85||hour<.001)return [0,0,0];
   const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),v=[0,0,0,0,0,0,0,0];
   for(let a of [0,1])for(let b of [0,1])for(let c of [0,1]){
     const w=(1-Math.abs(i+a-x))*(1-Math.abs(j+b-y))*(1-Math.abs(k+c-z))/255;
     if(w===0)continue;
     const at=4*(i+a+width*(k+c+(j+b)*86));
     for(let idx=0;idx<8;idx++)v[idx]+=w*data[at+idx%4+(idx>=4?1024:0)]
   }
   const cos=Math.min(1,Math.max(-1,n.reduce((s,f,m)=>s+f*(2*v[4+m]-1),0)));
   const l=hour*step(0,.62,y)*(1-step(9,10,y)),peak=Math.max(.01,...dye);
   return [1,.727,.493].map((col,i)=>+(l*(2*(v[i]+.37*v[3]*dye[i]/peak)*(.29+.91*Math.max(0,cos)+.14*cos)+col*(.23-.126*n[1])*v[7])).toFixed(5))
 }
 const samples={
  cross:flux(939.996,1.714,-500),between:flux(947,1.714,-500),day:flux(940,1.714,-500,undefined,0),
  faceEast:flux(937.6,3.28,-500,[1,0,0]),faceWest:flux(937.6,3.28,-500,[-1,0,0]),
  fishDisplay:flux(938,2.52,-509.36),vendor:flux(939.108,3.38,-511.013,[0,0,1]),
  teaVendor:flux(969.593,3.38,-488.987,[0,0,-1]),rear:flux(938,3.4,-522),
  sunset:flux(940,1.714,-500,[0,1,0],.5),
  dyeRed:flux(1002,3,-490.676,[0,1,0],1,[1,.1,.1]),dyeBlue:flux(1002,3,-490.676,[0,1,0],1,[.1,.1,1]),
  above:flux(940,13,-500),island:flux(0,2,0)
 };
 test(width===512&&height===946&&!map.generateMipmaps,'texture');
 test(samples.cross[0]>samples.between[0]+.12,'falloff');
 test(samples.faceEast[0]>samples.faceWest[0]+.13,'direction');
 test(samples.dyeRed[0]>samples.dyeBlue[0]&&samples.dyeBlue[2]>samples.dyeRed[2],'dye');
 for(const k of ['day','above','island','rear'])test(samples[k].every(q=>q===0),'leak',k);
 for(const k of ['cross','vendor','teaVendor','fishDisplay'])test(samples[k][0]>.21&&samples[k][0]>samples[k][2]&&samples[k][2]>.035,'warm',k);
 let count=0;
 Lantern9.root.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshPhongMaterial||o.material.transparent||o.material.name==='汐光集 · 低压灯珠')return;
    if(L.has(o.material))count++
 });
 test(count>90,'fixtures',count);
 const silk=Lantern9.root.getObjectByName('绢灯与铜扣'),cable=Lantern9.root.getObjectByName('汐光集 · 拉索与吊件');
 test(silk?.count===L.lanterns&&cable?.visible===silk.visible,'suspension');
 const portraits=[];
 for(const {root} of [...partnerModels,...people.map(p=>p.model)].filter(Boolean)){
   root.traverse(o=>{
     if(!o.material?.defines?.PORTRAIT_9)return;
     test(L.has(o.material),'skin',o.name);portraits.push(o.name)
   })
 }
 return JSON.stringify({cases,failed,samples,materials:count,portraits:portraits.length,
   active:L.dayBright.value,lanterns:L.lanterns,fixtures:L.fixtures,bytes:data.length})
})()
