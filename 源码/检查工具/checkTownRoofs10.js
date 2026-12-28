(()=>{
 // For a disposable single-player district test, alongside crownLand10.
 // Probe the actual top facets and independent edges, even at the mirrored
 // corners which have no interaction, lift or caption to draw attention.
 const A=TownRoofs10,B=Boroughs10,failed=[],tested=new Set(),hands=new Set(),gaps=new Set();
 const summary={lots:0,marine:0,panels:0,edges:0,posts:0,dual:0,drops:0,hover:0,checks:0};
 const {min,max,hypot,abs}=Math,f=n=>Math.round(n*1e4)/1e4;
 const check=(ok,...info)=>{summary.checks++;if(!ok&&failed.length<18)failed.push(info);return ok};
 if(!check(!state.joined&&!state.travel&&!state.modal&&!Trips.active,'需在单人静止状态验收'))return {summary,failed};
 const saved={...P},prior={peer:state.peer,seat:state.seat,nav:state.nav};
 const mix=(a,b,t)=>a.map((p,i)=>p+t*(b[i]-p));
 function land(p,hover,b){
    place(p.x,p.z,-b.a,-.071,p.y+13.621);state.travel='wing';
    Flight10.reset();state.autoLand=true;state.climbing=false;
    keys.add('ShiftLeft');
    let low=P.y;
    for(let i=0;i<90&&state.travel==='wing'&&state.autoLand;i++){
       Flight10.update(i%3===0?.062:.026,{x:0,z:0,side:0,f:0});low=min(low,P.y)
    }
    clearKeys();
    check(low>=p.y-.024&&!state.autoLand,'穿过屋顶',b.index,f(p.x),f(p.z),f(low),f(p.y));
    if(hover){
       check(state.travel==='wing'&&P.y>=p.y-.024&&P.y<p.y+.24,'檐口悬停',b.index,f(P.y),f(p.y));summary.hover++
    }else{
       check(!state.travel&&abs(P.y-p.y)<.026&&!solidAtFoot(P.x,P.z,P.y,.266,1.822,false),
          '檐口落点',b.index,f(P.y),f(p.y));summary.drops++
    }
    check(hypot(P.x-p.x,P.z-p.z)<.001,'水平位移',b.index);
    place(p.x,p.z,0,0,p.y+3)
 }
 try{
   clearKeys();state.peer=null;state.seat=0;
   for(const q of B.areas){
      const batch=q.near.children.find(o=>o.geometry?.attributes?.roofPack10);
      check(batch&&batch.geometry.attributes.position.count===batch.geometry.attributes.roofPack10.count&&
         batch.geometry.index.count>0,'批次丢失',q.key);
      for(const b of q.buildings){
         const H=b.level[b.n],kit=A.spec(b),key=kit.id+'/'+(b.hand||1);
         const point=a=>b.at(a[0],a[2],H+a[1]);hands.add(key);
         if(q.marine)summary.marine++;else summary.lots++;
         check(kit.id===b.crown10&&kit.tops.length&&kit.solids.length,'屋盖空缺',b.index,kit.id);
         const g=b.at(5.3,-4.63,H),first=safeSite(g.x,g.z,H,false,1.88,null),other=first&&safeSite(g.x,g.z,H,false,1.88,first);
         check(first&&other&&hypot(other.x-first.x,other.z-first.z)>1.21,'双人落点',b.index);summary.dual++;
         for(const [x,z]of [[5.3,-4.63],[-5.68,.227],[0,7.211],[0,0]]){
            const p=b.at(x,z,H);
            check(abs(surfaceAt(p.x,p.z,H)-H)<.043&&!solidAtFoot(p.x,p.z,H,.40,1.926,false),'露台通行',b.index,x,z)
         }
         for(const [x,z,h,w]of kit.posts){
            const p=b.at(x,z,H);
            check(abs(surfaceAt(p.x,p.z,H)-H)<.036&&solidAtFoot(p.x,p.z,H+.36,.067,.401,false),
              '柱脚悬空',b.index,x,z);summary.posts++
         }
         for(const t of kit.tops){
            summary.panels++;
            const center=mix(mix(t[0],t[1],.5),mix(t[2],t[3],.5),.5),mid=point(center);
            for(let i=0;i<4;i++){
               const edge=point(mix(t[i],t[(i+1)%4],.511));
               const p={x:edge.x*.988+mid.x*.012,y:edge.y*.988+mid.y*.012,z:edge.z*.988+mid.z*.012};
               const h=Skins10.support(p.x,p.z,p.y+.002,.004,-9);
               check(abs(h-p.y)<.006&&Skins10.overlaps(p.x,p.z,p.y-.073,p.y-.019,.014),
                 '斜面或挑檐错位',b.index,i,f(p.y),f(h));summary.edges++;
               if(tested.has(key)&&gaps.has(key))continue;
               const top=Flight10.base(p.x,p.z,H+27);
               if(!tested.has(key)&&abs(top-p.y)<.018&&Flight10.fit(p.x,top,p.z)){
                  land({...p,y:top},false,b);tested.add(key)
               }
               if(gaps.has(key))continue;
               const d=hypot(mid.x-edge.x,mid.z-edge.z);
               if(d<.2)continue;
               const u=edge.x+.32*(edge.x-mid.x)/d,v=edge.z+.32*(edge.z-mid.z)/d;
               const y=Flight10.base(u,v,H+31);
               if(abs(y-edge.y)>.113||supportAt(u,v,y,.266)>y-.468||!Flight10.fit(u,y,v))continue;
               land({x:u,y,z:v},true,b);gaps.add(key)
            }
         }
      }
   }
   for(const id of hands)check(tested.has(id),'未找到落点',id);
   check(summary.hover>0,'未命中喷射背包大于脚掌的外缘带')
 }finally{
    clearKeys();Object.assign(state,prior);place(saved.x,saved.z,saved.yaw,saved.pitch,saved.y)
 }
 return {summary,failed}
})()
