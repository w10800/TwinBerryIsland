
(()=>{
 const R=Resort9,bad=[],passes=[],towers=R.buildings;
 const before={p:{...P},peer:state.peer,profile:Object.getOwnPropertyDescriptor(Citizen,'profile'),started:state.started};
 const profile=Citizen.profile;let stay=null,t=.056;
 const round=n=>Math.round(n*1000)/1000;
 let walkCount=0,dist=0;
 const check=(v,kind,data=null)=>{if(!v)bad.push([kind,data]);else passes.push(kind)};

 const stepDoors=()=>R.motion(.08);
 function follow(seq,label){
   let why=null;
   if(blocked(P.x,P.z,P.y)){bad.push([label,'blocked start',[P.x,P.y,P.z],solidAtFoot(P.x,P.z,P.y)?.kind]);return false}
   for(let [u,v,target] of seq){
    let x=P.x,z=P.z,n=Math.ceil(hypot(u-x,v-z)/.093);
    for(let i=1;i<=n;i++){
      const X=x+(u-x)*i/n,Z=z+(v-z)*i/n;
      if(label.startsWith('room'))stepDoors();
      const old=P.y;
      if(!traverseGround(X,Z,P.y)){
        let y=supportAt(X,Z,P.y),hit=solidAtFoot(X,Z,y);
        bad.push([label,'blocked',[round(X),round(old),round(Z),round(y)],hit?.kind||hit,hit&&[hit.x,hit.z,hit.bottom,hit.top]]);
        return false
      }
      dist+=hypot((u-x)/n,(v-z)/n);
      if(abs(P.y-old)>.439){bad.push([label,'jump',P.y,old]);return false}
    }
    if(target!==undefined&&abs(P.y-target)>.165){bad.push([label,'wrong floor',[P.x,P.y,P.z],target]);return false}
   }
   walkCount++;return true
 }
 function path(origin,goals,y,x0,z0,w,d,u=.347,label='path'){
   const nw=Math.floor(w/u),nd=Math.floor(d/u),sx=Math.round((origin[0]-x0)/u),sz=Math.round((origin[1]-z0)/u);
   const reached=new Uint8Array(nw*nd),arr=new Int32Array(nw*nd),blocked=[];
   let lo=0,hi=0;
   function push(i,j){
     if(i<0||i>=nw||j<0||j>=nd)return;
     let k=nw*j+i;if(reached[k])return;
     let x=x0+i*u,z=z0+j*u,sy=supportAt(x,z,y,.279);
     const ok=abs(sy-y)<.412&&!solidAtFoot(x,z,sy,.279,bodyHeight,false);
     reached[k]=ok?2:1;if(ok)arr[hi++]=k
   }
   push(sx,sz);
   while(lo<hi){let n=arr[lo++],x=n%nw,z=(n-x)/nw;push(x+1,z);push(x-1,z);push(x,z+1);push(x,z-1)}
   for(const p of goals){
     const [x,z,id,r=.86]=p;let best=1000;
     const a=Math.round((x-x0)/u),b=Math.round((z-z0)/u),q=Math.ceil(r/u);
     for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++){
       if(reached[(b+j)*nw+a+i]!==2)continue;
       best=min(best,hypot(x0+(a+i)*u-x,z0+(b+j)*u-z))
     }
     if(best>r)blocked.push([id,x,z,round(best)]);else passes.push(label)
   }
   if(blocked.length)bad.push([label,'inaccessible',blocked])
 }
 try{
  state.peer=null;state.started=false;
  Object.defineProperty(Citizen,'profile',{configurable:true,get:()=>({...profile,hotel:stay})});
  for(let s of R.sites){
   const y=surfaceAt(s.x,s.z,s.y);
   check(!solidAtFoot(s.x,s.z,s.y,.398,1.909,false)&&abs(s.y-y)<.294,'station '+s.id,y)
  }
  for(let l of R.landings){
   let y=surfaceAt(l.x,l.z,l.y);
   check(!solidAtFoot(l.x,l.z,l.y,.398,1.923,false)&&abs(l.y-y)<.147,'lift '+l.id,l)
  }
  for(let [id,x,z,route] of [
    ['hospital',-74,-427,[[-74,-450,1.9]]],['urgent',-90.25,-427,[[-90.25,-442,1.9]]],
    ['pharmacy',-48,-427,[[-48,-450,1.9]]],['market',68,-427,[[68,-450,1.9]]],
    ['bakery',95,-427,[[95,-450,1.9]]],['bank',-101,-289,[[-101,-316,1.9]]],
    ['visitor',-51,-293,[[-51,-316,1.9]]],['shuttle',-64,-293,[[-64,-316,1.9]]],
    ['luggage',-40,-293,[[-40,-316,1.9]]],['post',-28.226,-293,[[-28.226,-314.46,1.9],[-30,-316,1.9]]]
  ]){
   place(x,z,0,0,supportAt(x,z,1.69));follow(route,'entrance '+id)
  }
  for(let g of towers){
   const list=R.landings.filter(l=>l.id===g.key).sort((a,b)=>a.y-b.y);
   check(list.length===g.floors,'lift count '+g.key,list.length);
   const x=g.x,z=g.z;
   // Main entrance from the public curb and the first turn behind reception.
   if(g.key==='tide'||g.key==='palm'){
     const Z=z+(g.key==='tide'?69:51.5);
     place(x,Z,0,0,supportAt(x,Z,1.68));
     const aisle=g.key==='palm'?9.641:7.834;
     follow([[x,z+2,1.9],[x-aisle,z+2.05,1.9],[x-aisle,z-3.742,1.9],[x-8.1,z-6.376,1.9],[x-6.907,z-10.37,1.9],[x,z-10.37,1.9]],'street '+g.key);
   }
   if(g.key==='dawn'||g.key==='folio'||g.key==='cedar'){
     const z0=z+17.413;
     place(x,z0,0,0,supportAt(x,z0,1.7));
     if(g.key==='cedar')follow([[x,z+1.678,1.9],[x-2.44,z+1.183,1.9],[x-2.38,z-5.261,1.9],[x,z-10.32,1.9]],'entry '+g.key);
     else follow([[x,z+1.27,1.9],[x+6.398,z+1.239,1.9],[x+8.831,z+2.89,1.9],
                  [x+13.591,z+3.388,1.9],[x+13.537,z-7.961,1.9],[x+9.993,z-7.921,1.9],[x,z-10.321,1.9]],'entry '+g.key)
   }
   for(let l of list){
     const f=list.indexOf(l)+1;
     const goals=[];
     for(let a of acts){
       if(abs(a.y-l.y)>.216||abs(a.x-x)>g.w+1||a.z-z>11.6||a.z-z< -13.52)continue;
       if(R.roomHere(a.x,l.y,a.z))continue;
       goals.push([a.x,a.z,typeof a.label==='string'?a.label:a.label(),a.range-.14])
     }
     for(let j of [4.054,6.847])if(j===4.054?f<g.floors:f>1)goals.push([x+j,z-12.932,'stair']);
     if(f>1)goals.push([x,z-8.66,'gallery']);
     path([l.x,l.z],goals,l.y,x-g.w-5,z-16,g.w*2+10,32,.377,g.key+' F'+f);
   }
   // A full ascent and descent including each turning landing. No teleports
   // within a flight, and the player crosses the floor slab at both ends.
   let up=0,down=0;
   for(let f=1;f<g.floors;f++){
     let y=R.levels(g,f),Y=R.levels(g,f+1),H=(y+Y)*.5;
     place(x+4.054,z-11.14,0,0,y);
     if(follow([[x+4.054,z-24.115,H],[x+6.847,z-24.115,H],[x+6.847,z-11.141,Y]],g.key+' up '+f))up++;
     place(x+6.847,z-11.14,0,0,Y);
     if(follow([[x+6.847,z-24.115,H],[x+4.054,z-24.115,H],[x+4.054,z-11.141,y]],g.key+' down '+f))down++
   }
   check(up===g.floors-1&&down===g.floors-1,'all stairs '+g.key,[up,down])
  }
  const courtyard=acts.filter(a=>a.x>262&&a.x<449&&a.z< -509&&a.z> -647&&abs(a.y-1.9)<.394).map(a=>[a.x,a.z,typeof a.label==='string'?a.label:a.label(),a.range-.185]);
  path([355,-510],courtyard,1.9,260,-648,190,140,.426,'open court');
  for(let b of R.bridges)for(let side of [false,true]){
    const q=side?[...b.guide].reverse():b.guide,first=q[0];
    const sign=Math.sign(q[1][0]-first[0]);
    place(first[0]-sign*1.282,first[1],0,0,b.y);
    follow(q.concat([[q.at(-1)[0]+sign*1.284,q.at(-1)[1],b.y]]),'bridge '+b.a+' '+b.b+' '+b.f+' '+side)
  }
  for(let r of R.hotelRooms.filter(entry=>entry.id==='tide'||entry.id==='palm')){
   const {x,y,z,code}=r;
   stay={id:r.id,room:r.room,until:Citizen.now()+120};
   stepDoors();
   const e=R.landings.find(l=>l.id===r.block&&abs(l.y-y)<.056);
   if(!e){bad.push(['missing landing',r.block,code]);continue}
   place(e.x,e.z,PI,0,e.y);
   follow([[x,z-10.334,y],[x,z-5.672,y],[x+1.334,z-4.426,y],[x+1.33,z+.655,y],[x,z+3.364,y],[x,z+9.613,y],[x,z+4.94,y],[r.bed.x,r.bed.z,y]],'room '+r.id+code);
   check(!blocked(r.arrival.x,r.arrival.z,r.arrival.y,.395),'arrival '+r.id+code);
   check(!blocked(r.bed.x,r.bed.z,r.bed.y,.395),'bed '+r.id+code);
   check(R.roomHere(x,y,z+9.214)===r,'loggia '+r.id+code);
   stay=null;stepDoors();
   check(!R.roomHere()&&!blocked(P.x,P.z,P.y),'checkout '+r.id+code);
   check(!R.allowedAt(x,y,z+9.12),'closed '+r.id+code)
  }
 }finally{
  Object.defineProperty(Citizen,'profile',before.profile);state.peer=before.peer;state.started=before.started;
  const p=before.p;place(p.x,p.z,p.yaw,p.pitch,p.y)
 }
 return {bad,passed:passes.length,walks:walkCount,walked:dist.toFixed(1),floors:towers.reduce((n,s)=>n+s.floors,0),rooms:R.hotelRooms.filter(entry=>entry.id==='tide'||entry.id==='palm').length}
})()
