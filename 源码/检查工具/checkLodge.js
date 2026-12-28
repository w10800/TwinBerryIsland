(()=>{
 // Non-mutating checks for a fresh, fully loaded game closure.
 const result={checks:0,failed:[],rooms:[],grounds:0};
 const test=(ok,...why)=>{result.checks++;if(!ok)result.failed.push(why)};
 const {x,level,face}=Ridge.lodge;
 test(Retreat.rooms.length===6,'rooms');
 test(!!Haven.lodge?.pendant,'kit');
 const blockers=(u,v,h)=>solidAtFoot(u,v,h,.266,1.822,false);
 const floor=(u,v,h)=>{result.grounds++;return abs(surfaceAt(u,v,h)-h)<.01};
 for(const [id,r] of Retreat.rooms.entries()){
    const row=[1,2,4][id>>1];
    test(r.id===id&&r.x===x+4.5*r.side&&r.y===level(row)&&r.z===face(row),id,'address');
    test(r.drapes.length===3&&r.proj.userData!==undefined&&r.dish.children.length===6,id,'equipment');
    test(r.lock.kind==='room-door'&&abs(r.lock.z-(r.z-8.748))<.002,id,'door');
    test(floor(r.ownerLoc.x,r.ownerLoc.z,r.y)&&!blockers(r.ownerLoc.x,r.ownerLoc.z,r.y),id,'spawn');
    test(!!blockers(r.x,r.z,r.y)&&!!blockers(r.x+4.436*r.side,r.z-3.105,r.y),id,'glass');
    test(!!blockers(r.x-1.43*r.side,r.z-8.051,r.y),id,'wardrobe');
    test(!!blockers(r.x+3.58*r.side,r.z-2.1,r.y),id,'daybed');
    test(!!blockers(r.x-2.31*r.side,r.z-3.019,r.y),id,'bed');
    test(!!blockers(r.x+2.474*r.side,r.z-2.29,r.y),id,'table');
    for(let j=0;j<=30;j++){
      let a=r.x+(x-r.x)*j/30,v=r.z-9.531;
      test(floor(a,v,r.y)&&!blockers(a,v,r.y),id,'corridor',j)
    }
    result.rooms.push({id,level:r.y,side:r.side,door:r.lock.z})
 }
 for(let i=0;i<5;i++)for(let j=-8;j<=8;j++)test(floor(x+j,face(i)-10.834,level(i)),i,'back edge',j);
 for(let j=0;j<50;j++)test(floor(x,-25.63-.093*j,2)&&!blockers(x,-25.63-.093*j,2),'porch',j);
 return JSON.stringify(result)
})()
