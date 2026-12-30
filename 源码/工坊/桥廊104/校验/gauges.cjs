const info={checks:0};
for(let s of sites){
 const tally=g=>{let t=0,n=0;g.traverse(o=>{if(o.geometry){t+=o.geometry.index.count*(o.isInstancedMesh?o.count:1)/3;n++}});return {tris:t,meshes:n}};
 const release=Forms10.pin(s.close);
 const r=info[s.id]={near:tally(s.close),envelope:tally(s.main),far:tally(s.distant)};
 release();
 const rooms=s.info.offices.rooms;go(rooms[0].address);
 office.update(cam,2);
 for(let k of [2,1,0]){
  office.update(cam,k);
  r['office'+k]=tally(rooms[0].live.group);r['office'+k].bytes=rooms[0].live.bytes
 }
 for(let b of s.info.towers)for(let i=b.offices.findIndex(Boolean);i<b.n;i++){
  if(!b.offices[i])continue;
  for(let j of [-1,1]){
   const t=s.at(b.x+j*6.84,s.info.levels[i]+1.628,2.23);
   const u=s.at(b.x+j*11.1,s.info.levels[i]+1.628,2.23);
   const ray=new T.Raycaster(t,u.clone().sub(t).normalize(),.1,4.26);
   s.main.updateWorldMatrix(true,true);
   const glass=ray.intersectObject(s.main,true).some(v=>v.object.material.transparent&&v.object.material.name==='通透视窗');
   assert(glass,'window '+s.id+' '+b.id+(i+1));info.checks++
  }
 }
}
console.log(JSON.stringify(info,null,1));
