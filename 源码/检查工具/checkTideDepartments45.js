// Supplement to checkTideRooms103.js. In the game closure, after the
// island and the product counters have been registered. No inventory use,
// warp, camera, avatar or save changes. Warms five local detail builders.
(()=>{
 const S=Shopfront10,A=Mall10,issues=[];
 const root=scene.getObjectByName('潮汐商场 · 潮贝庭');
 const check=(v,...why)=>{if(!v)issues.push(why);return !!v};
 const rooms=[[1,0,-1,'中庭咖啡','coffee'],[1,1,-1,'麦屿','loaf'],[2,0,-1,'白浪装备','goggles'],[3,0,-1,'星图灯饰','lamp'],[4,2,1,'岛木工房','wood']];
 const pass=(x,y,z,r=.27)=>Math.abs(surfaceAt(x,z,y)-y)<.034&&!solidAtFoot(x,z,y,r,1.822,false);
 let shelves=0,articles=0,picks=0,labels=0,unblocked=0,walk=0;
 const meshes=new Map(),plans=[];
 for(const [n,slot,side,name,key] of rooms){
   const g=root.getObjectByName(name),d=root.getObjectByName(name+' · 细节');
   if(!check(g&&d,'missing',name))continue;
   if(d.userData.fitOut){d.userData.fitOut();delete d.userData.fitOut}
   const objects=[];
   for(const node of [g,d]){
     node.updateWorldMatrix(true,true);
     // Children of an inactive LOD group can still be checked offline.
     node.traverse(o=>{
       if(!o.isMesh||o.material.transparent||!o.visible)return;
       objects.push(o);
       if(o.geometry.attributes.pigment45)meshes.set(o.geometry.uuid,o.geometry)
     })
   }
   let prefix='tideShop_'+n+'_'+slot+'_',turns=[];
   for(let id of ['rack-1','rack1','window-1','window1','counter','isle-1','isle1']){
      const table=S.tables.get(prefix+id);
      if(!check(table?.name===name,'sales table',prefix+id))continue;
      shelves++;
      if(id.startsWith('rack'))check(Math.abs(table.c)>.999,'shelf orientation',table.id);
      if(id==='counter')check(table.goods[0].key===key,'counter goods',table.id);
      if(id.startsWith('isle')||id==='counter')turns.push([table.x.toFixed(3),table.z.toFixed(3),table.a.toFixed(3)]);
      for(let p of S.materialize(table)){
          articles++;
          const h=S.product(p.key).height*p.scale;
          const finish=new V(p.x,p.y+h*.529,p.z);
          if(p.label&&Number.isFinite(p.cardX+p.cardZ+p.cardY))labels++;
          const ds=id.startsWith('window')?[2.33,2.81]:id.startsWith('rack')?[1.67,2.37,1.08]:[1.782,1.438,1.146];
          const visible=ds.some(r=>{
            const eye=new V(p.x+r*p.s,table.y+1.628,p.z+r*p.c);
            if(!pass(eye.x,table.y,eye.z,.26))return false;
            const ray=new T.Raycaster(eye,finish.clone().sub(eye).normalize(),.018,eye.distanceTo(finish)-.048);
            return !ray.intersectObjects(objects,false).length
          });
          if(check(visible,'blocked',table.id,p.key))unblocked++
      }
   }
   plans.push(turns.map(t=>t[2]).join('/'));
   for(const o of A.features){
      if(!o.label.startsWith(name+' · ')||!/(看招牌商品|柜台选购|橱窗选购|窗边陈列|货架选购|展台)$/.test(o.label))continue;
      if(check(pass(o.x,o.y,o.z),'purchase foot',o.label,o.x,o.z))picks++
   }
 }
 const props=[...meshes.values()];
 for(let geo of props){
   let attrs=geo.attributes;
   check(geo.index.count>0&&geo.index.array.every(x=>x<attrs.position.count),'mesh indices');
   for(let k of ['position','normal','pigment45','surface45']){
     const a=attrs[k];check(a&&a.count===attrs.position.count&&a.array.every(Number.isFinite),'mesh attribute',k)
   }
 }
 // The facing shelves stay well behind the 1.54 m connecting opening.
 for(let i=0;i<=200;i++){
   const z=-308.02-15.964*i/200;
   for(let dx of [-.38,0,.38]){
     if(check(pass(48.738+dx,7.4,z,.279),'perle passage',i,dx))walk++
   }
 }
 for(let [x,z] of [[47,-313],[106,-318],[75,-297],[75,-323.48]]){
    check(pass(x,34.9,z),'terrace',x,z)
 }
 check(new Set(plans).size===5&&shelves===35&&picks===50,'plans',plans,shelves,picks);
 check(articles===labels&&articles===unblocked,'article audit',articles,labels,unblocked);
 check(typeof root.getObjectByName('中庭咖啡 · 细节').userData.perle103==='function','barista');
 for(let label of ['试戴面镜与试穿','取景与展画','试装直榫','西汀 · 睡莲庭','东庭 · 浅汐','花径 · 天窗水榭','试试手冲']){
   const entry=A.features.find(o=>o.label.includes(label));
   check(entry&&pass(entry.x,entry.y,entry.z),'activity',label)
 }
 return {pass:!issues.length,issues:issues.slice(0,45),shelves,picks,articles,labels,unblocked,walk,meshes:props.length,plans}
})()
