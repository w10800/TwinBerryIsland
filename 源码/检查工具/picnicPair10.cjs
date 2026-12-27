'use strict';
// Two independent game closures exercise the same numeric room format.
// A partner receives a delayed snapshot, never the other client's scene.
const assert=require('node:assert/strict');
const {keys,transport,fields,clients}=require('./meadowFixture10.cjs')('Picnic');
assert(transport.includes('meadowPicnic10'));
const out={stations:fields.length,seats:0,rounds:0,turns:0,votes:0,shots:0,frames:0,packets:0,missed:0,departures:0};
const name='meadowPicnic10',get=c=>c.Trips.net();
function packet(c){
 const trip=get(c);if(!trip)return {...c.P,trip};
 const p={kind:name};
 assert.equal(trip.kind,name);
 for(const [k,v] of Object.entries(trip)){
    if(k==='kind')continue;
    assert(keys.has(k)&&Number.isFinite(v)&&Math.abs(v)<=1e12,'帧字段 '+k);
    p[k]=+v.toFixed(5)
 }
 out.packets++;return {...c.P,trip:p}
}
function frames(n=1){
 for(let k=0;k<n;k++){
    const a=out.frames++;
    if(!(a%3)){
       const sent=clients.map(packet);
       for(let i=0;i<2;i++){
          if((a+11*i)%51===0){out.missed++;continue}
          clients[i].state.peer=sent[1-i]
       }
    }
    for(const c of clients)c.step(1/40)
 }
}
const press=(c,key)=>c.fire(key,!!c.state.seat);
const proper=(h,g)=>{assert.equal(g.active.token,h.active.token);assert.equal(get(h).mode,2);assert.equal(get(g).mode,1)};
function start(i,slot){
 const h=clients[slot],g=clients[1-slot];
 for(let p of clients){p.state.joined=true;p.state.peer=null;p.stick.x=p.stick.y=0}
 h.open(i);frames(14);
 assert(g.Trips.canJoin());assert(g.Trips.join());frames(19);
 proper(h,g);assert(!h.Trips.canJoin()&&!g.Trips.canJoin());
 assert(Math.hypot(g.P.x-h.P.x,g.P.z-h.P.z)>1.218,'入场重叠');
 out.seats++;
 return [h,g]
}
function close(h,g,side){
 const [first,next]=side?[h,g]:[g,h],id=next.active.token;
 press(first,'KeyE');frames(157);
 assert(!first.active&&next.active&&next.active.token!==id,'同伴离开后保持独立');
 assert.equal(get(next).mode,0);assert.equal(get(next).seat,get(next).host);
 out.departures++;press(next,'KeyE');frames(6)
}
function retry(h,g){
 const c=get(h).cycle;
 press(g,'KeyQ');frames(16);assert.equal(get(h).cycle,c);
 press(h,'KeyQ');frames(17);proper(h,g);
 assert.equal(get(h).cycle,c+1);assert.equal(get(g).cycle,c+1);assert.equal(get(h).leg,0);
 out.votes++
}
function course(h,g,i){
 if(i===0){
    press(g,'KeyD');frames(11);assert.equal(get(h).angle,0);
    press(h,'KeyD');frames(13);press(h,'Space');frames(12);assert.equal(get(h).leg,1);
    press(h,'KeyD');frames(9);assert.equal(get(h).angle,1);
    press(g,'KeyD');press(g,'Space');frames(31);out.turns+=2
 }else if(i===1){
    for(const d of [-1,2,-1]){
       for(let i=0;i<Math.abs(d);i++)press(h,d<0?'KeyA':'KeyD');
       press(g,'KeyW');press(g,'KeyW');frames(54);
       press(g,'Space');frames(19);out.turns++
    }
 }else if(i===2){
    for(let n=0;n<3;n++){
       const c=n===1?g:h;
       press(c,'Space');frames(41);press(c,'Space');frames(67);
       assert.equal(get(h).leg,n+1);out.shots++
    }
 }else if(i===3){
    for(const [x,y] of [[-1.641,-.778],[1.584,-.785],[.915,-1.376],[-.917,-1.369],[-1.418,-.373],[-.23,1.735],[1.48,-.331]]){
       for(let n=0;n<126;n++){
          const p=get(h);h.stick.x=sat((x-p.x)*4);g.stick.y=sat((p.y-y)*2.9);
          if(Math.hypot(p.x-x,p.y-y)<.049)break;
          frames()
       }
       h.stick.x=g.stick.y=0;frames(9);press(g,'Space');frames(12);out.turns++
    }
 }else{
    for(const [u,v] of [[2.46,1.52],[2.52,0],[-2.46,0],[-2.55,-1.52],[2.426,-1.514],[-2.453,-1.523]]){
       for(let n=0;n<680;n++){
          const p=get(h);if(p.closed||Math.hypot(p.x-u,p.z-v)<.082&&Math.hypot(p.u,p.v)<.16)break;
          h.stick.x=sat(2.73*(u-p.x)-2.48*p.u);g.stick.y=sat(1.851*(v-p.z)-2.131*p.v);
          frames()
       }
       h.stick.x=g.stick.y=0;out.turns++
    }
 }
 frames(31);proper(h,g);
 assert.equal(get(h).closed,1,'主端未完成 '+h.status);
 assert.equal(h.status.split(' · ')[0],g.status.split(' · ')[0],'同伴状态 '+h.status+' / '+g.status);
 out.rounds++
}
const sat=v=>Math.max(-1,Math.min(1,v));
for(let i=0;i<fields.length;i++)for(let slot=0;slot<2;slot++){
 const [h,g]=start(i,slot);
 course(h,g,i);retry(h,g);
 close(h,g,slot===0)
}
console.log(JSON.stringify(out,null,2));
