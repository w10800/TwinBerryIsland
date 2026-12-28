(()=>{
 // Read-only integration audit: no camera movement, UI, player, LOD or
 // account changes. Uses only collider data actually present in the game.
 const q=Boroughs10,report={lots:0,mirrored:0,storeys:0,portals:0,slabs:0,edges:0,rails:0,
    doors:0,glazing:0,visibleWindows:[],checks:0,failed:[],issues:{}};
 const check=(ok,id,b,...ctx)=>{
   report.checks++;
   if(!ok){
     report.issues[id]=(report.issues[id]||0)+1;
     if(report.failed.length<26)report.failed.push([id,b?.index,b?.town?.key,...ctx])
   }
 };
 const rounded=x=>Math.round(x*10000)/10000;
 const contact=(x,y,z,r=.266,h=1.822)=>solidAtFoot(x,z,y,r,h,false);
 const lookup=new Set();
 for(let w of bounds){
    if(w.kind!=='slab'||abs(w.top-w.bottom-.269)>.00001)continue;
    const b=q.lotAt(w.x,w.z,2.46);
    if(!b||b.town.marine||!b.hand)continue;
    const k=b.level.findIndex(y=>abs(y+.043-w.top)<.0001);
    if(k<1||k>=b.n)continue;
    lookup.add(b);report.slabs++;
    const x=w.x+.0155*w.s,z=w.z+.0155*w.c,y=w.top;
    const hit=contact(x,y,z,.366,1.871),s=Flight10.base(x,z,y+.013);
    check(!hit&&abs(s-y)<.032,'landing',b,k,rounded(x),rounded(y),rounded(z),hit?.kind||hit,rounded(s));
    for(let d of [-1,0,1]){
       const p=x+w.c*w.w*.366*d,v=z-w.s*w.w*.366*d;
       const wall=contact(p,y,v);
       check(!wall&&abs(supportAt(p,v,y)-y)<.036,'walk on the balcony',b,k,rounded(p),rounded(v),wall?.kind||wall);
       report.edges++
    }
    const U=w.x+(w.d-.043)*w.s,V=w.z+(w.d-.043)*w.c;
    check(contact(U,y+.474,V,.051,.264),'guard',b,k,rounded(U),rounded(V));
    report.rails++
 }
 for(const district of q.towns)for(const b of district.buildings){
    report.lots++;report.mirrored+=Number(b.hand<0);report.storeys+=b.n-1;
    check(lookup.has(b),'missing ledge',b);
    for(const u of [-1.705,0,1.705])for(const e of [-.44,.018,.526,1.418]){
       const p=b.at(u,b.d+e),y=supportAt(p.x,p.z,b.F,.266);
       const obstruction=contact(p.x,y,p.z);
       check(!obstruction&&abs(y-b.F)<.176,'shop doorway',b,u,e,obstruction?.kind||obstruction);
       report.portals++
    }
    for(let k=1;k<b.n;k++){
       const y=b.level[k];
       const a=b.at(5.3,-4.63,y);
       check(!contact(a.x,y,a.z),'lift landing',b,k);
       report.doors++;
       const p=b.at(0,b.d,y+1.546);
       check(contact(p.x,p.y,p.z,.043,.211),'glazing missing',b,k);
       report.glazing++
    }
 }
 report.visibleWindows=q.streetWindows?.rooms.filter(v=>v.x>=0).map(v=>v.toArray().map(rounded));
 check(report.visibleWindows!==undefined&&report.glazing===report.storeys&&report.slabs>=report.lots,'integration');
 return JSON.stringify(report)
})()
