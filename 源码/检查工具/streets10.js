(()=>{
   const saved=cam.clone(),m=Nature10.wellBatch;
   const audits=[],failed=[],check=(ok,...args)=>{if(!ok&&failed.length<15)failed.push(args)};
   let total=0,around=0;
   for(let b of Boroughs10.towns){
      // The old centre-tree cells are now road surface. Test a real
      // remaining side-street tree and the separately rendered median.
      const boulevard=Boulevard10.trees.filter(a=>a.rank===b.index);
      check(boulevard.length>0,'主路绿化',b.id);
      const plots=b.trees.filter(a=>!GalleriaPlan10.reserved(b,a[0],a[1],5.8));
      if(!plots.length){check(boulevard.some(t=>t.central),'城镇中央隔离带',b.id);audits.push([b.key,0]);continue}
      let visited=0;
      for(let i=0;i<plots.length;i+=Math.max(1,Math.floor(plots.length/10))){
      const p=plots[i];
      cam.position.set(p[0]+.838,b.streetY(p[0],p[1])+2.71,p[1]+3.84);cam.lookAt(p[0],cam.position.y-1,p[1]);cam.updateMatrixWorld();
      Nature10.update(cam,2,true);
      const n=m.count;total+=n;
      check(n<144,'容量',b.id,n);visited+=n;
      if(!n)continue;
      for(let j=0;j<n;j++){
        const mat=new T.Matrix4();m.getMatrixAt(j,mat);
        const [x,y,z]=mat.elements.slice(12,15);
        const tree=b.trees.find(([u,v])=>abs(u-x)+abs(v-z)<.0018);
        check(!!tree,'没有对应行道树',b.id,j,x,z);
        if(tree)check(abs(y-b.streetY(tree[0],tree[1])-.047)<.002,'高度',b.id,j,y,b.G);
        const r=mat.getMaxScaleOnAxis();
        for(let k=0;k<16;k++){
           const u=x+1.012*r*sin(TAU*k/16),v=z+1.012*r*cos(TAU*k/16);
           const h=surfaceAt(u,v,y-.047);
           if(abs(h-(y-.047))>.197)continue;
           around++;
           const blocked=solidAtFoot(u,v,h,.266,1.822,false);
           if(blocked?.kind==='trunk')check(abs(blocked.x-x)+abs(blocked.z-z)>.01,'伸到边沿',b.id,j,u,v)
        }
      }
      }
      check(visited>0,'街树视点',b.key);
      audits.push([b.key,visited])
   }
   const groups=[];
   for(let [t,role] of [['coach',''],['coach','attendant'],['coach','visitor'],['coach','driver'],['host','driver']]){
      const model=makeActor(t,null,role),root=model.root;
      check(root.userData.flotation===(t==='coach'&&!role),'救生衣',role);
      model.pose(10,0,false,role==='driver'?'休息':'');root.updateMatrixWorld(true);

      let pieces=0;
      root.traverse(o=>{
         if(!o.geometry)return;
         if(o.material?.name==='Hand-sewn linen')pieces=o.geometry.attributes.position.count;
         check(o.matrixWorld.elements.every(Number.isFinite),'绑定点',t,role)
      });
      groups.push([t,role,pieces])
   }
   check(groups[0][2]>groups[1][2]&&groups[1][2]>5000,'浮力层与常服',groups);
   let collars=0;
   for(const child of Nature10.root.children){
      if(!child.name.startsWith('街树 · '))continue;
      const g=child.geometry,p=g.attributes.position;
      for(let j of g.index.array)if(p.getY(j)<.017){
          check(hypot(p.getX(j),p.getZ(j))<.0242,'树脚超出土层',child.name);
          collars++
      }
   }
   check(collars>100&&audits.length===28&&around>6000,'街树覆盖',collars,around);
   cam.copy(saved);Nature10.update(cam,2,true);
   return {total,around,collars,audits,groups,failed}
})()
