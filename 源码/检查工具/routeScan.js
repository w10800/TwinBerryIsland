(()=>{
 const {blocks,homes,doors,approach,point,slide}=Quarters9.D10;
 const failed=[],sample=[],labels=[];
 let cases=0,stairs=0,levels=0,metres=0,walked=0,contacts=0,seats=0;
 const check=(ok,...msg)=>{cases++;if(!ok&&failed.length<600)failed.push(msg)};
 const at=(x,z,h)=>!solidAtFoot(x,z,h,bodyRadius,bodyHeight,false);
 const go=(p)=>place(p.x,p.z,p.yaw||0,-.065,p.y);
 const save={...P},rstate={...state};
 state.peer=null;state.travel='';state.ride=null;state.started=true;state.joined=false;state.swim=false;
 const summary=(q)=>[q.x,q.y,q.z].map(x=>Math.round(100*x)/100);
 function line(a,b,y){
    const n=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.097);
    for(let i=1;i<=n;i++)if(!at(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,y))return false;
    return true
 }
 function traverse(tag,a,b){
   go(a);
   const d=hypot(a.x-b.x,a.z-b.z),n=Math.ceil(d/.059);
   for(let i=1;i<=n;i++){
     let x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
     if(!traverseGround(x,z)){
       const body=solidAtFoot(x,z,supportAt(x,z,P.y));
       check(false,'通行',tag,summary({x,z,y:P.y}),body?.kind||String(body));return
     }
   }
   check(abs(P.y-b.y)<.316,'落脚层',tag,P.y,b.y);walked++;metres+=d
 }
 function flood(x0,z0,W,H,s,origin,y){
   const grid=new Uint8Array(W*H),queue=new Uint32Array(W*H);
   const key=(x,z)=>x+z*W;
   const X=x=>Math.round((x-x0)/s),Z=z=>Math.round((z-z0)/s);
   const pos=(x,z)=>({x:x0+x*s,z:z0+z*s});
   let head=0,tail=0;
   function add(k){grid[k]=1;queue[tail++]=k}
   let xx=X(origin.x),zz=Z(origin.z);
   const near=(pt,r,fn)=>{
     const a=X(pt.x),b=Z(pt.z);
     for(let x=max(0,a-r);x<=min(a+r,W-1);x++)for(let z=max(0,b-r);z<=min(b+r,H-1);z++){
       const k=key(x,z),p=pos(x,z);
       if(fn(k)&&at(p.x,p.z,y)&&line(pt,p,y))return k
     }
     return -1
   };
   const begin=near(origin,2,()=>true);
   if(begin>=0)add(begin);
   while(head<tail){
     const k=queue[head++],x=k%W,z=(k/W)|0,p=pos(x,z);
     for(const a of [1,-1,W,-W]){
       const j=k+a;
       if(j<0||j>=W*H||grid[j])continue;
       const u=j%W,v=(j/W)|0;if(abs(u-x)>1)continue;
       const q=pos(u,v);
       if(!at(q.x,q.z,y)){grid[j]=2;continue}
       // The grid stride in a room is smaller than a player's diameter.
       if(s>.49&&!line(p,q,y))continue;
       add(j)
     }
   }
   return pt=>near(pt,3,k=>grid[k]===1)>=0
 }
 try{
   check(homes.length===69&&new Set(homes.map(h=>h.code)).size===69,'门牌数');
   check(homes.filter(h=>h.floors.length>=13).length===7,'塔楼数');
   for(let d of doors)slide(d,0);
   const street=flood(480,-790,378,559,1,{x:660,z:-500},1.807);
   for(let b of blocks){
     const h=b.record,f0=b.levels[0],q=h.door;
     check(street(h),'街区连接',h.code,summary(h));
     check(!!safeSite(h.x,h.z,h.y,false,1.461),'落点',h.code);
     go(h);
     if(!b.south){
       approach(0,true);slide(b.door,0);
       check(!!solidAtFoot(q.x,q.z,q.y,bodyRadius,bodyHeight,false),'关闭门',h.code);
       approach(.31);
       check(at(q.x,q.z,q.y),'感应门',h.code);
     }
     traverse(h.code,h,point(f0,f0.e,f0.d*.5-1.024));
     for(let f of b.levels){
       levels++;
       const k=h.code+'／'+(f.i+1),L=f.public;
       check(at(L.x,L.z,L.y),'楼层落点堵塞',k,summary(L));
       check(!!safeSite(L.x,L.z,L.y,false,.797),'无安全落点',k,summary(L));
       check(abs(surfaceAt(L.x,L.z,L.y)-L.y)<.217,'没有地板',k);
       let w=b.ss?f.d:f.w,d=b.ss?f.w:f.d;
       const pad=3.6,s=.38;
       const can=flood(f.x-w*.5-pad,f.z-d*.5-pad,1+Math.ceil((w+2*pad)/s),1+Math.ceil((d+2*pad)/s),s,L,L.y);
       if(!f.i)check(can(q),'入户走不到室内',k);
       if(f.deck){
         const inside=point(f,f.e,f.d*.5-.743),outside=point(f,f.e,f.d*.5+.851);
         traverse('阳台 '+k,inside,outside);
         check(can(outside),'阳台通道',k)
       }
       if(f.stair&&f.i<b.levels.length-1){
         const a=point(f,f.stair,3.615),u=point(b.levels[f.i+1],f.stair,-3.615);
         traverse('楼梯↑ '+k,a,u);traverse('楼梯↓ '+k,u,a);
         check(can(a),'楼梯下端',k);stairs++
       }
       if(f.stair&&f.i>0)check(can(point(f,f.stair,-3.615)),'楼梯上端',k);
       if(f.public.pool){
         const p=f.public.pool,edge={...p,z:p.z+p.d*.5-.997};
         traverse('泳池下水 '+k,p.approach,edge);traverse('泳池上岸 '+k,edge,p.approach);
       }
       for(const n of f.notes){
         contacts++;
         const p=f.public.pool;
         const inPool=p&&abs(n.x-p.x)<p.w/2&&abs(n.z-p.z)<p.d/2;
         check(at(n.x,n.z,n.y)&&(inPool||can(n)),'室内路线',k,n.label,summary(n));
         if(n.sit)seats++
       }
       if(f.notes.length>0&&sample.length<5)sample.push([k,f.title,f.notes.length])
     }
   }
 }finally{
   Object.assign(state,rstate);go(save);approach(.5,true)
 }
 return JSON.stringify({failed,cases,levels,stairs,seats,contacts,walked,metres:Math.round(metres),addresses:homes.length,sample})
})()
