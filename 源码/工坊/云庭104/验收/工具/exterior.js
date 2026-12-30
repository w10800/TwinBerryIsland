const ex={stations:0,visits:0,inside:0,outside:0,peak:0,errors:[]};
for(const t of A.towers){
 const r=t.levels[2],z=r.z+r.t.rz,x=r.x;
 if(r.open)throw Error('Expected regular gallery at 3F');
 const group=r.host.root.getObjectByName('云庭 · '+t.name);
 for(const q of [0,1,2]){
    for(const d of [65,48,29,8,2,-3,2,8,29,48,65]){
       cam.position.set(x,r.y+1.648,z+d);cam.lookAt(x,r.y+1.648,r.z);
       A.update(cam,q);
       const visible=!!r.live,limit=[23,37,53][q];
       const pass=visible===(d<limit);
       if(!pass)ex.errors.push([r.id,q,d,visible]);
       if(visible&&r.live.node.parent!==r.host.group)ex.errors.push([r.id,q,'unmounted']);
       const cut=group.children.filter(p=>p.isMesh&&p.visible).map(m=>m.geometry.drawRange).sort((a,b)=>a.start-b.start);
       let n=0;for(let p of cut){if(n!==p.start)ex.errors.push([r.id,'gap',d]);n+=p.count}
       if(n!==group.children[0].geometry.index.count)ex.errors.push([r.id,'geometry']);
       const s=A.stats();
       if(s.visible>[4,6,9][q]||s.cached>[6,9,13][q])ex.errors.push([r.id,'budget']);
       ex.peak=max(ex.peak,s.visible);ex.visits++;if(d<0)ex.inside++;else ex.outside++
    }
    cam.position.set(x,r.y+1.648,z+557);A.update(cam,q);
    if(group.visible||r.live)ex.errors.push([r.id,'far']);
    ex.stations++
 }
}
write('windows',ex);console.log('windows',ex.stations,ex.visits,ex.errors.length,ex.errors.slice(0,3))
