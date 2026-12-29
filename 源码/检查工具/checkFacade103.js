(()=>{
 'use strict';
 // Sweep the old 42-metre boundary and the real wall radius on all sides.
 const out={failed:[],floors:0,panes:0,fixtures:0,samples:0,changes:0,faces:0,bytes:0};
 const check=(ok,...args)=>{if(!ok&&out.failed.length<21)out.failed.push(args)};
 const A=Arcade10;
 check(A.galleries103.length===85,'楼层数');
 for(const room of A.galleries103){
   const {v,show,stage,t}=room;
   const probe={position:new V()};
   const {x,y,z,n,top}=v;
   const start=show.visible,ghost=stage?.visible,name=A.lots[t].name+(n+1);
   out.floors++;
   if(!top){
      const g=stage.geometry;
      const attrs=g.attributes;
      out.panes++;out.fixtures+=room.fixtures;out.faces+=g.index.count/3;
      check(room.dividers>3&&room.fixtures>6,'窗景缺少分区',name,room.dividers,room.fixtures);
      check(g.index.count>18&&attrs.position.count===attrs.color.count&&attrs.wash103.count===attrs.position.count,'窗景数据',name);
      check(attrs.wash103.array.some(v=>v>220)&&attrs.position.array.every(Number.isFinite),'灯光',name);
      out.bytes+=g.index.array.byteLength+Object.values(attrs).reduce((sum,a)=>sum+a.array.byteLength,0)
   }
   try{
     for(let q=0;q<=2;q++){
        probe.position.set(x,y+1.58,z);room.update(probe,q);
        check(show.visible&&!stage?.visible,'走入',name,q);
        if(top)continue;
        for(const [u,w] of [[1,0],[-1,0],[0,-1],[0,1]]){
           const radius=(u?v.w:v.d)/2;
           let before=2;
           for(const d of [radius-.18,radius+2,41.56,42.37,43.7,radius+39,radius+46,radius+73]){
              probe.position.set(x+d*u,y+1.573,z+d*w);
              room.update(probe,q);
              check(show.visible!==stage.visible,'内外景空档或重复',name,q,u,w,d);
              const tier=show.visible?2:1;
              if(tier!==before)out.changes++;
              if(d>=41.56&&d<=42.37){
                 check(tier===A.view103({x:x+42.37*u,y:y+1.573,z:z+42.37*w},v,q)||before===2,'切换',name);
              }
              before=tier;
              out.samples++
           }
           probe.position.set(x+u*(radius+102),y+1.573,z+w*(radius+102));room.update(probe,q);
           check(!show.visible&&!stage.visible,'远离未释放',name,q)
        }
     }
   }finally{
     // Restore the existing mounting state, including the pooled meshes.
     probe.position.set(x+(start?0:342),y+1.588,z);room.update(probe,2);
     if(stage)stage.visible=ghost
   }
 }
 check(out.panes===82&&out.faces<400000&&out.bytes<24*1048576,'窗景预算',out.panes,out.faces,out.bytes);
 return out
})()
