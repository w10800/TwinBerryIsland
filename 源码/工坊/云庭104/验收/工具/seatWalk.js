// Independent test from the lift, using a finer walking graph around
// the chair than the general floor sweep. No controller position is used
// in the search. Only physical seat matrices and collider silhouettes.
const seatCheck={rooms:0,units:0,raw:0,walk:0,previous:0,originalWins:0,moved:0,relocatedWins:0,invalid:[],blocked:[],targeted:[],exact:[],doorTests:0};
const ref=new Map(testReference.map(a=>[a.id,a]));
for(const r of A.floors){
 if(!r.seats.length)continue;
 const pitch=.109,L=245,K=L*L,x0=r.x-pitch*122,z0=r.z-pitch*122;
 const X=k=>x0+(k%L)*pitch,Z=k=>z0+Math.floor(k/L)*pitch,C=(x,z)=>Math.round((x-x0)/pitch)+Math.round((z-z0)/pitch)*L;
 const pad=new Int32Array(K),queue=new Int32Array(K),entry=C(r.stop.x,r.stop.z),obs=new Set();
 for(let a=-10;a<=10;a+=5)for(let b=-10;b<=15;b+=5)for(let q of walls.get(locKey(r.x+a,r.z+b))||[])if(q.bottom<r.y+1.828&&q.top>r.y+.021&&q.kind!=='slab')obs.add(q);
 for(const q of obs){
   const w=abs(q.w*q.c)+abs(q.d*q.s)+.337,d=abs(q.d*q.c)+abs(q.w*q.s)+.337;
   for(let j=max(0,Math.floor((q.z-d-z0)/pitch));j<L&&Z(j*L)<=q.z+d;j++)for(let i=max(0,Math.floor((q.x-w-x0)/pitch));i<L&&X(i)<=q.x+w;i++)if(hit(q,X(i),Z(j*L),.298))pad[j*L+i]=-1
 }
 let end=1;pad[entry]=-2;queue[0]=entry;
 for(let i=0;i<end;i++){
   const k=queue[i];for(let j of [k-1,k+1,k-L,k+L])if(j>=0&&j<K&&pad[j]===0&&abs(k%L-j%L)<=1&&abs(X(j)-r.x)<r.t.rx+.4&&abs(Z(j)-r.z)<r.t.rz+(r.terrace?3.028:.49)){
     pad[j]=k+1;queue[end++]=j
   }
 }
 const good=(x,z,label)=>{
    place(x,z,0,0,r.y);discover();
    return state.nearest?.label===label&&Interaction10.valid(state.nearest)
 };
 for(const seat of r.seats){
    seatCheck.units++;
    let nearest=Infinity,index=-1;
    const origin=C(seat.x,seat.z),m=Math.ceil((seat.w*.5+.767)/pitch);
    for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
       const b=origin+i+j*L;if(pad[b]<=0)continue;
       const x=X(b),z=Z(b),u=(x-seat.x)*cos(seat.a)-(z-seat.z)*sin(seat.a),v=(x-seat.x)*sin(seat.a)+(z-seat.z)*cos(seat.a);
       const d=hypot(max(0,abs(u)-seat.w*.5),max(0,abs(v)-seat.d*.5));
       const cost=d+.034*max(0,-v)+.019*abs(u);
       if(d>.674||cost>=nearest||!Interaction10.clear(x,r.y+1.51,z,seat.x,r.y+1.43,seat.z))continue;
       if(good(x,z,seat.title)){nearest=cost;index=b}
    }
    if(index<0){seatCheck.invalid.push([r.id,seat.kind,seat.title,seat.x-r.x,seat.z-r.z]);continue}
    seatCheck.raw++;
    const list=[];
    for(let k=index;k!==entry;k=pad[k]-1)list.push(k);
    place(r.stop.x,r.stop.z,0,0,r.y);
    let valid=true;
    for(let k of list.reverse())if(!traverseGround(X(k),Z(k))||hypot(P.x-X(k),P.z-Z(k))>.005){valid=false;break}
    discover();
    if(!valid||state.nearest?.label!==seat.title)seatCheck.blocked.push([r.id,seat.kind]);else seatCheck.walk++;
    if(state.nearest){
       const a=state.nearest;P.y+=.66;
       if(!Interaction10.valid(a))seatCheck.doorTests++
    }
 }
 const old=ref.get(r.id);
 if(!old)continue;
 seatCheck.rooms++;
 const [x,y,z]=old.stand,chair=r.seats.find(q=>hypot(q.x-old.chair[0],q.z-old.chair[2])<.086);
 const unchanged=chair&&!solidAtFoot(x,z,y,.266,1.82,false);
 let winner;
 if(unchanged){
    seatCheck.previous++;winner=good(x,z,chair.title);
    if(winner)seatCheck.originalWins++
 }else{
    seatCheck.moved++;
    const candidates=r.seats.filter(q=>q.title===r.lounge.title);
    winner=candidates.length>0&&!seatCheck.invalid.some(([id])=>r.id===id);
    if(winner)seatCheck.relocatedWins++
 }
 if(!winner)seatCheck.targeted.push(r.id);
 if(['citybay_twin-B-7','citystep_twin-B-7'].includes(r.id))seatCheck.exact.push([r.id,!!unchanged,winner,old.stand])
}
write('seatWalk',seatCheck);
console.log('independent',JSON.stringify({...seatCheck,invalid:seatCheck.invalid.length,blocked:seatCheck.blocked.length,exact:seatCheck.exact.length,targeted:seatCheck.targeted.length}))
