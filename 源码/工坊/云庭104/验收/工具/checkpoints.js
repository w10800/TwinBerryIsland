const points={},suggestions=[];
for(const o of A.towers){
 const base=o.levels[0];
 for(const r of o.levels){
    const yaw=p=>Math.atan2(r.x-p.x,p.z-r.z);
    const p=r.stop;
    const code=r.id;
    const target=r.landmark?[r.landmark.x,r.y+1.486,r.landmark.z+1.161]:[r.x+.643,r.y+1.524,r.z+4.515];
    const pose={camAt:[p.x,p.y+1.631,p.z],look:target,angle:68,minute:865,pose:[p.x,p.z,PI,-.08,p.y]};
    points[code]=pose;
    if(r.n===1||r.top||r.open){
       const x=r.office.x,z=r.office.z+.088;
       suggestions.push({floor:r.id,label:r.label,desk:{camAt:[x,r.y+1.566,z],look:[r.x+r.office.tx,r.y+1.323,r.z+r.office.tz],angle:65,minute:807,pose:[x,z,0,-.08,r.y]}})
    }
 }
}
write('seats',A.seatMap());write('addresses',A.addresses());write('levels',A.survey());write('entry',points);write('near',suggestions);write('connections',A.bridges.map(({site,floor,name,position})=>({site,floor,name,position})));
const xyz={};
for(const group of places)for(const a of group.actions.filter(o=>o.label.includes('望远镜'))){
 here2(a);a.fn();const s=Trips.active;xyz[group.id+'-'+a.label[0]]=[a.x,a.y,a.z,s.scope104];Trips.leave(true)
}
function here2(a){place(a.x,a.z,0,0,a.y)}
write('scope',xyz)
