// The subject is chosen from the instantiated pieces. Derive a legal
// eye-level viewpoint with an unobstructed structural ray to that piece.
const visit104={},notes104=[],failed104=[];
function roomShot104(id,r,tx,tz,choices,Y,angle=68,minute=865){
 const X=r.x+tx,Z=r.z+tz;
 const sample=(u,v,h=1.62)=>{
    const x=r.x+u,z=r.z+v;
    if(solidAtFoot(x,z,r.y,.311,1.83,false)||abs(surfaceAt(x,z,r.y)-r.y)>.033||!cameraClear(x,r.y+h,z,.14))return false;
    if(!Interaction10.clear(x,r.y+h,z,X,r.y+Y,Z,true))return false;
    visit104[id]={camAt:[x,r.y+h,z],look:[X,r.y+Y,Z],angle,minute,pose:[x,z,Math.atan2(X-x,z-Z),-.127,r.y]};
    notes104.push({id,floor:r.id,label:r.label,name:r.name,area:r.diningPlan||r.unit});return true
 };
 for(const p of choices)if(sample(...p))return;
 for(let a of [PI,0,-PI/2,PI/2,-2.19,2.19,.793,-.793,1.115,-1.115])for(let d of [3.61,3.15,2.39,2.03,1.853])if(sample(tx+d*sin(a),tz+d*cos(a)))return;
 failed104.push(id)
}
for(const tower of A.towers){
 const r=tower.levels.at(-1),name=r.host.town.key+r.t.key,s=r.t.sign||1,C=r.t.i===2;
 if(!r.wing){
    const x=C?-2.884:3.557*s,z=C?4.141:7.196;
    roomShot104(name+'Sky',r,x,z,C?[[.416,.928]]:[[1.118*s,4.712],[1.426*s,4.615]],1.34,68,895);
    roomShot104(name+'Prep',r,C?2.718:3.91*s,C?1.044:1.234,[[0,3.195],[-.56*s,3.475]],1.44,68,1072)
 }else for(let s of [-1,1]){
    const piece=r.parts.find(q=>q.x*s>1.693&&q.z>1.31&&!['screen','stool','high'].includes(q.kind));
    roomShot104(name+(s>0?'Sky':'Prep'),r,piece?.x||3*s,piece?.z||4.342,[[0,4.39],[.17*s,3.946]],1.254,68)
 }
 if(r.terrace)roomShot104(name+'Terrace',r,.623,r.t.rz+1.577,[[0,r.t.rz-.738],[-.771,r.t.rz-.571]],1.431,68,1092);
 const selected=tower.levels.filter(f=>!f.open&&!f.top&&f.n>0&&!f.restaurant);
 const r1=selected[Math.min(3,selected.length-1)];
 if(r1){
    const p=r1.office,k=p.tx>0?1:-1;
    roomShot104(name+'Business',r1,p.tx,p.tz,[[p.tx-k*1.744,p.tz+2.121],[k*1.021,-.591],[p.tx-k*.987,p.tz+1.674]],1.376,65);
    const study=r1.study;
    roomShot104(name+'Counter',r1,study.tx,study.tz,[[study.tx+.254,study.tz+1.629],[study.tx-.343,study.tz+1.461]],1.312,60)
 }
}
for(const [name,id] of Object.entries({'共享书房':'CommonReading','工作室':'Workshop','会商厅':'Conference','报告厅':'Forum','观察室':'FieldLab','档案阅览室':'Records','庭院茶间':'Tea','样本展厅':'Materials'})){
 const r=A.floors.find(r=>r.t.i===0&&r.host.variant===0&&Object.values(r.wings||{}).includes(name));
 if(!r){failed104.push(id);continue}
 const s=Number(Object.keys(r.wings).find(s=>r.wings[s]===name)),q=r.parts.find(o=>o.z>1.55&&o.x*s>2.229&&o.kind!=='screen'&&o.kind!=='stool');
 roomShot104(id,r,q.x,q.z,[[2.083*s,4.617],[1.884*s,4.02],[1.553*s,4.298],[.816*s,5.575],[.754*s,4.887],[1.113*s,5.017]],1.253,67)
}
write('tourPoses',visit104);write('tourIndex',notes104);
console.log('new views',notes104.length,failed104);
if(failed104.length)throw Error('Blocked gallery views')
