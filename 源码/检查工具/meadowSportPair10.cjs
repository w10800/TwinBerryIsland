'use strict';
const assert=require('node:assert/strict');
const {read,keys,transport,fields:sportPads,clients}=require('./meadowFixture10.cjs')('Sport');
const solo=read('检查工具/checkMeadowSport10.js');
const records=JSON.parse(solo.split('const records=')[1].split(';')[0].replaceAll('-.','-0.'));
const report={sites:sportPads.map(a=>a[0]),allowed:transport.includes('meadowSport10'),single:0,duels:0,turns:0,blocked:0,frames:0,packets:0,bytes:0,dropped:0,replays:0,restored:0,checks:[]};
function clip(p){
 if(!p)return null;
 assert.equal(p.kind,'meadowSport10');
 const q={kind:p.kind};
 for(let [k,v] of Object.entries(p)){
    if(k==='kind')continue;
    assert(keys.has(k),'未允许的数值键 '+k);assert.equal(typeof v,'number',k);
    assert(Number.isFinite(v)&&Math.abs(v)<=1e12,k+' '+v);
    q[k]=Number.isInteger(v)?v:Number(v.toFixed(5))
 }
 report.packets++;report.bytes=Math.max(report.bytes,JSON.stringify(q).length);return q
}
function raw(c){return {...c.P,mode:'步行',trip:clip(c.Trips.net())}}
function flush(dt=.048,drop=-1){
 const sent=clients.map(raw);
 for(let i=0;i<2;i++){
    if(i!==drop)clients[i].state.peer=sent[1-i];else report.dropped++;
    clients[i].step(dt);report.frames++
 }
}
function settle(n=6,dt){for(let i=0;i<n;i++)flush(dt)}
function until(cond,tag,n=246){
 for(let j=0;j<n;j++){
   if(cond())return;
   flush(j%2?.044:.061,j%9===3?0:j%5===2?1:-1)
 }
 throw Error(tag+' '+JSON.stringify(clients.map(c=>[c.active?.turn,c.active?.match,c.active?.cycle,c.status,c.state.notice])))
}
function exact(tag){
 const a=clients[0].active,b=clients[1].active;
 assert.deepEqual(a.players,b.players,tag);
 assert.equal(a.cycle,b.cycle);assert.equal(a.turn,b.turn);assert.equal(a.token,b.token)
}
const move=(c,i,[angle,power],touch=false)=>{
 const n=Math.abs(angle)/(i===0||i===4?2:1);
 for(let j=0;j<n;j++)c.fire(angle<0?'KeyA':'KeyD',touch);
 for(let j=0;j<Math.abs(power);j++)c.fire(power<0?'KeyS':'KeyW',touch)
};
const misses=[[0,0],[-25,-8],[23,-9],[-21,-10],[0,-15]];
const partial=[null,[14,0],[0,3],[4,-4]];
function soloShot(c,i,params,touch){
 move(c,i,params,touch);const before=c.active.match.shots;
 c.fire('Space',touch);c.fire('Space');
 assert.equal(c.active.match.phase,'play');let had=false;
 for(let j=0;j<540;j++){
    c.step(touch?.119:1/60);
    const p=c.active.match.phase;if(p==='result')had=true;
    if(p==='aim'||p==='end')break
 }
 assert(had);assert.equal(c.active.match.shots,before+1);report.single++;return c.active.match
}
function leaveAll(){
 for(const c of clients){if(c.active)c.fire('KeyE');assert(!c.Trips.active);c.state.peer=null}
}
function invite(i,host,when='aim'){
 const H=clients[host],G=clients[1-host];
 for(const c of clients)c.state.joined=true;
 if(!H.active)H.open(i);
 flush();
 assert(G.Trips.canJoin(),H.status);assert(G.Trips.join());
 until(()=>G.active?.paired&&H.active?.paired,'入场握手');
 if(when==='aim')settle();
 assert.equal(G.active.seat,1-host);
 assert.equal(G.active.token,H.active.token);assert.equal(G.active.kind,'meadowSport10');
 assert(!G.Trips.canJoin()&&!H.Trips.canJoin());
 assert(Math.hypot(H.P.x-G.P.x,H.P.z-G.P.z)>1.218,'席位重叠');
 report.duels++;return [H,G]
}
function go(i,side,settings,expected){
 const c=clients[side],r=clients[1-side];
 assert.equal(c.active.turn,side);assert.equal(c.active.match.phase,'aim');exact('击球前');
 const previous=c.active.players.map(q=>q.shots),stamp=raw(c),sc0=c.active.match.points;
 r.fire('KeyD',true);r.fire('KeyA');r.fire('Space');r.fire('Space',true);report.blocked+=4;
 assert.deepEqual(c.active.players,r.active.players,'旁观方必须锁定');
 move(c,i,settings,!!side);
 c.fire('Space',!!side);c.fire('Space');c.fire('KeyS');c.fire('Space',true);
 until(()=>clients.every(m=>m.active.match.phase==='play'),'两端发球');
 for(let p of clients){
    const a=p.active;
    assert.equal(a.turn,side);assert.equal(a.players[side].shots,previous[side])
 }
 // A delayed old snapshot cannot replace the accepted shot.
 const slow=r.state.peer;r.state.peer=stamp;r.step(.026);r.state.peer=slow;
 assert.equal(r.active.match.phase,'play');
 let result=false;
 until(()=>{
    if(c.active.players[side].phase==='result')result=true;
    return clients.every(m=>{
       const a=m.active;
       return a.players[side].shots===previous[side]+1&&['aim','end'].includes(a.match.phase)
    })
 },'回合切换');
 settle();exact('落点');
 const q=c.active.players[side];
 if((i===0||i===4)&&q.phase==='aim'){
    const now=c.active.players[c.active.turn],waiting=c.active.players[1-c.active.turn];
    if(waiting.phase==='aim'&&Math.hypot(now.x-waiting.x,now.z-waiting.z)>.21){
       for(let session of clients){
          const marker=session.fields[i].group.children.find(o=>o.name.endsWith('待击球'));
          assert(marker?.visible&&Math.hypot(marker.position.x-waiting.x,marker.position.z-waiting.z)<1e-6,'待击球实物位置');
       }
    }
 }
 assert(result,'应有落点回放');
 assert.equal(q.shots,previous[side]+1);assert.equal(c.active.players[1-side].shots,previous[1-side]);
 if(expected!==undefined)assert.equal(q.points,sc0+expected,'得分');
 report.turns++;return q
}
for(let i=0;i<5;i++){
 const a=clients[0];a.state.joined=false;a.open(i);
 assert.equal(soloShot(a,i,misses[i],true).points,0);a.fire('KeyR');
 if(partial[i]){assert.equal(soloShot(a,i,partial[i]).points,1);a.fire('KeyR',true)}
 for(let t=0;t<2;t++){
    const expected=records[i];
    for(let j=0;j<expected.length;j++)assert.equal(soloShot(a,i,expected[j],!!t).points,3*(j+1));
    assert.equal(a.active.match.phase,'end');a.fire('Space',true);assert.equal(a.active.match.shots,0)
 }
 a.fire('Space');a.step(.111);a.fire('KeyR',true);assert.equal(a.active.match.phase,'aim');leaveAll();
 for(let host of [0,1]){
    const [H,G]=invite(i,host);
    assert.equal(H.active.turn,host);
    for(let cmd of records[i]){
       go(i,host,cmd,3);
       go(i,1-host,cmd,3)
    }
    assert(H.active.match.phase==='end'&&G.active.match.phase==='end');
    const cycle=H.active.cycle;const old=raw(G);
    H.fire('Space');settle();assert.equal(H.active.cycle,cycle);
    G.fire('KeyR',true);settle();exact('双方确认重玩');
    assert.equal(H.active.cycle,cycle+1);assert.equal(H.active.turn,1-host);
    const stored=H.state.peer;H.state.peer=old;H.step(.052);H.state.peer=stored;
    assert.equal(H.active.cycle,cycle+1);
    go(i,1-host,misses[i],0);report.replays++;
    H.fire('KeyE');settle(19);
    assert(!G.active.paired);assert.equal(G.active.match.shots,1);
    assert.equal(G.active.turn,1-host);report.restored++;
    leaveAll()
 }
}
// A complete wire value is sufficient even if a whole flight or landing
// is lost. Partial progress on one green is never borrowed by the other.
for(let i=0;i<5;i++){
   let H=clients[i%2],G=clients[1-i%2],h=i%2;
   H.open(i);
   const a=soloShot(H,i,records[i][0],false),score={...a};
   assert.equal(a.points,3);
   invite(i,h);
   exact('中途加入');
   assert.deepEqual(G.active.players[h],score);
   assert.equal(H.active.turn,1-h);
   go(i,1-h,records[i][0],3);
   move(H,i,records[i][1]);H.fire('Space');settle(3);
   assert.equal(G.active.match.phase,'play');
   H.fire('KeyE',true);settle(18);
   assert.equal(G.active.paired,false);assert.equal(G.active.match.shots,1);
   assert.equal(G.active.match.points,3);assert.deepEqual(G.active.match,score);
   assert.equal(soloShot(G,i,records[i][1],true).points,6);leaveAll();
   report.restored++;
   // Join an existing shot before touchdown, then repeat the result
   // through the original ball path at a different local frame rate.
   H.open(i);move(H,i,records[i][0]);H.fire('Space');H.step(.169);
   invite(i,h,'air');
   assert.equal(G.active.match.phase,'play');
   until(()=>G.active.turn===1-h&&G.active.match.phase==='aim','飞行中加入');
   exact('新同伴能看到先前落点');
   move(G,i,records[i][0]);G.fire('Space');
   until(()=>H.active.match.phase==='play'&&G.active.match.phase==='play','客方发球');
   H.fire('KeyE');
   until(()=>!G.active.paired&&G.active.match.phase==='aim','客方飞行中房主退出');
   assert.equal(G.active.match.points,3);assert.equal(G.active.match.shots,1);
   report.restored++;leaveAll();
   // Simulate an extended receive gap just before a result. The next
   // host message restores score and ownership without a second shot.
   invite(i,h);move(H,i,records[i][0]);H.fire('Space');
   for(let j=0;j<78;j++)flush(.047,1-h);
   settle();exact('丢失整次投掷');assert.equal(G.active.turn,1-h);
   assert.equal(G.active.players[h].points,3);
   const rev=H.active.cycle;
   G.fire('Space');settle(3);
   G.fire('KeyR',true);settle(3);
   assert.equal(H.active.cycle,rev);H.fire('KeyR');settle();exact('飞行中同意重开');
   assert.equal(G.active.cycle,rev+1);assert.equal(G.active.turn,1-h);
   assert(G.active.players.every(p=>p.points===0&&p.shots===0));report.replays++;leaveAll();
   // Opposite results exercise tie breaks, early finishes and a complete
   // nine-shot record. An early finisher stays to watch remaining turns.
   invite(i,h);
   while(H.active.match.phase!=='end'){
      const turn=H.active.turn,n=H.active.players[turn].shots;
      const isHost=turn===h,ctrl=isHost?records[i][n]:(n===0?misses[i]:[0,0]);
      go(i,turn,ctrl,isHost?3:undefined);
      if(n>9)throw Error('未正常结束')
   }
   assert(H.active.players[h].points>H.active.players[1-h].points);
   assert.match(H.status,/我获胜/);assert.match(G.status,/同伴获胜/);leaveAll()
}
// Invalid invitations, even from a different valid game, cannot start a round.
{
  const c=clients[0],g=clients[1];
  c.open(0);const a=raw(c).trip;
  for(const change of [{index:4},{route:5},{token:-1},{id:0},{mode:2},{left:17},{angle:Infinity},{done:1}]){
     assert.equal(g.Trips.receivers.meadowSport10({...a,...change}),false);
     assert(!g.active)
  }
  leaveAll();
  invite(1,0);g.state.joined=false;g.state.peer=null;
  for(let i=0;i<130;i++)g.step(.047);
  assert(!g.active.paired);assert.notEqual(g.active.token,a.id);leaveAll();
  c.state.joined=false;c.open(0);soloShot(c,0,records[0][0],false);
  const kept={...c.active.match};
  c.state.joined=true;c.state.seat=1;c.step(.034);
  assert.equal(c.active.seat,1);assert.deepEqual(c.active.players[1],kept);
  assert.equal(raw(c).trip.host,1);c.state.seat=0;leaveAll()
}
report.checks=['单人重放','双席先手','按键与触屏','越权出手','跨网络时序','重玩协商','单方退出恢复','断线恢复','无效邀请与席位变更','异步中途加入','独立落点与胜负'];
console.log(JSON.stringify(report,null,2));
