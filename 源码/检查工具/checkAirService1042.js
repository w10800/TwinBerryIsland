(()=>{
 // Unit in metres. Read-only inspection of the integrated world.
 const h=partial9.airService1042;
 if(!h)return {failed:['未装配机务工场']};
 const result={failed:[],sites:h.sites.length,rooms:h.areas.length,actions:h.actions.length,steps:0,clearance:0};
 const expect=(ok,...v)=>{if(!ok&&result.failed.length<24)result.failed.push(v)};
 function probe(x,y,z,kind,r=.345){
    const ground=surfaceAt(x,z,y),o=solidAtFoot(x,z,y,r,1.894,false);
    expect(!o&&abs(ground-y)<.115,kind,x,y,z,ground,o?.kind||o,o?.x,o?.z);
    result.steps++
 }
 expect(result.sites===7&&result.rooms===8&&result.actions===22,'机务构成');
 for(let g of h.sites){
   for(let p of g.touch)probe(p.x,p.y,p.z,p.label);
   for(let a of g.doors){
      expect(a.width>2.42&&a.height>2.71,a.name);
      for(let dx of [-.736,0,.736])for(let j=-10;j<=10;j++)probe(a.door.x+dx,a.door.y,a.door.z+j*.156,a.name);
   }
 }
 for(let c of h.staff)probe(c.x,c.y,c.z,c.title,.393);
 for(let [x,front,w,d] of Forecourt10.apron){
    for(let k of [-14.21,-11,0,11,14.21]){
       for(let j=0;j<=306;j++){
          const v=front+1.7+j*(d-5.237)/306;
          probe(x+k,1.704,v,'机库车位或步道')
       }
    }
    for(let j=0;j<=138;j++){
       // The back wall is a hard stop: place the capsule centre one
       // radius before the 1.62 m hose-cabinet stripe.
       const edge=front-1.13+(d-.99)*j/138;
       for(let a of [-12.89,-9.68,-5.614,-3,0,3,5.614,9.68,12.89]){
          const o=solidAtFoot(x+a,edge,1.704,.351,11.11,false);
          expect(!o,'侧向净空',x+a,edge,o?.kind||o);result.clearance++
       }
       // Leave the long-standing island tugs and trailers at ±7.432 m.
       for(let k of [-11.34,0,11.34]){
          const r=k===0?4.169:1.184,v=front-1.13+(d-.49-r)*j/138,o=solidAtFoot(x+k,v,1.704,r,11.11,false);
          expect(!o,'中央垂直净空',x+k,v,o?.kind||o,o?.x,o?.z);result.clearance++
       }
    }
 }
 for(let p of [...Airport10.actions,...Airport10.doors,...Airport10.lifts.flatMap(l=>l.stops),...Express10.stations])
   probe(p.x,p.y,p.z,p.label||p.id||'原入口',.266);
 for(let s of [-1,1])for(let i=0;i<129;i++){
   const x=2700+s*35.39,z=-28.37-i*15.63/128;
   probe(x,9.444,z,'原两翼电梯',.266);
   probe(2700+s*3,9.444,-52-55*i/128,'原二层客流',.266);
   probe(2700+s*3.6,1.713,6-119*i/128,'原首层客流',.266);
   probe(2700+s*(18+i*10/128),1.713,-24.75,'原行李客流',.266)
 }
 return result
})()
