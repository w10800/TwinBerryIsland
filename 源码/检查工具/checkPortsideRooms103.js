(()=>{
 // In-game expression. No change to camera, time, user or transaction data.
 const api=Portside10,S=Shopfront10,issues=[];
 const root=scene.getObjectByName('中央港 · 五处街坊');
 if(!root)return {pass:false,issues:['portside scene missing']};
 root.updateWorldMatrix(true,true);
 const check=(ok,...why)=>{if(!ok)issues.push(why);return ok};
 const rows=[...S.tables.values()].filter(q=>q.id.startsWith('harborDesk'));
 const points=rows.flatMap(b=>S.materialize(b));
 check(rows.length===29&&points.length===78,'catalogue',rows.length,points.length);
 const landing=api.actions.filter(p=>p.label.endsWith('电梯'));
 check(landing.length===22,'floor count',landing.length);
 let stops=0;
 for(let p of landing){
    if(check(Math.abs(surfaceAt(p.x,p.z,p.y)-p.y)<.034&&!solidAtFoot(p.x,p.z,p.y,.395,1.897,false),'landing',p.label,p.x,p.y,p.z))stops++
 }
 for(let p of api.actions)check(!solidAtFoot(p.x,p.z,p.y,.27,1.822,false),'action blocked',p.label,p.y);
 for(let name of ['弦月 · 曲柄','弦月 · 飞轮','海风邮社 · 套印压辊','训练记录 · 6'])check(root.getObjectByName(name),'mechanism',name);
 const cards=[],geometry=[];
 root.traverse(o=>{
    if(!o.isMesh)return;
    for(let a=o.parent;a&&a!==root;a=a.parent)if(a.name.endsWith(" · 天际线"))return;
    if(o.material.map?.name?.endsWith(' · 柜前价格'))cards.push(o);
    if(!o.material.transparent)geometry.push(o)
 });
 // Do not change a floor's current visibility. Raw world matrices also
 // let the test inspect rooms outside the dynamic draw range.
 const ray=new T.Raycaster(),direction=new V();
 function visible(from,to,eps){
   direction.subVectors(to,from);
   ray.near=.009;ray.far=direction.length()-eps;ray.set(from,direction.normalize());
   return !ray.intersectObjects(geometry,false).length
 }
 let menu=0;
 for(let card of cards){
    const centre=card.getWorldPosition(new V()),eye=centre.clone();
    eye.x=29.64;eye.y=3.457;eye.z+=.296;
    for(let j=0;j<5;j++)for(let k of [-1,0,1]){
       const aim=centre.clone();aim.y+=(136-(75+41*j))*1.386/272;aim.z+=k*.774;
       if(check(visible(eye,aim,.015),'menu',card.material.map.name,j,k))menu++
    }
 }
 check(menu===45,'menu coverage',menu);
 let samples=0;
 for(let p of points){
   const h=S.product(p.key).height;
   const target=new V(p.x,p.y+h*p.scale*.529,p.z);
   const clear=[1.781,1.437,1.226,2.104,2.481,1.046,1.561,2.775].some(d=>{
      const x=p.x+p.s*d,z=p.z+p.c*d,y=p.table.y;
      return Math.abs(surfaceAt(x,z,y)-y)<.034&&!solidAtFoot(x,z,y,.266,1.822,false)&&visible(new V(x,y+1.628,z),target,.054)
   });
   if(check(clear,'item',p.table.id,p.key))samples++
 }
 return {pass:!issues.length,issues,counters:rows.length,samples,stops,menu,actions:api.actions.length}
})()
