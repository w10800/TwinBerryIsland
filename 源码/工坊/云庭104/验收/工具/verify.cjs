'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=k=>JSON.parse(fs.readFileSync(path.join(root,'验收',k+'.json')));
const tests=['audit','overlaps','walk','counter','bridges','windows','staff'];
const [a,o,w,c,b,e,h]=tests.map(read);
for(let [i,r] of [a,o,w,c,b,e,h].entries())if(r===o)assert.equal(o.count,0);else assert.deepEqual(r.failed||r.fail||r.errors||r.issues,[],tests[i]);
assert.equal(a.rides,736);assert.equal(a.dual,32);assert.equal(a.served,736);assert.equal(a.books,115);
assert.equal(a.shops,56);assert.equal(a.items,168);assert.equal(a.devices,565);assert.equal(a.old,212);
assert.equal(a.trails,2808);assert.equal(a.entries,2752);assert.equal(a.bridges,20);
assert.equal(w.floors,736);assert.equal(w.stands,3544);assert.equal(w.towers,32);
assert.ok(b.groups===8&&b.bridges>=48&&b.northLinks>=16&&b.solved===8&&b.rides>=104);
assert.equal(c.paid,168);assert.equal(c.complete,27);assert.equal(h.seen,136);
assert.equal(e.visits,1056);assert.equal(e.stations,96);
const stream={roots:0,samples:0,firstPerson:0,glass:0,peakMeshes:0,peak:0,peakActive:0,peakCached:0};
for(let i=0;i<8;i++){
 const v=read('stream'+i);
 assert.deepEqual(v.fail,[],'stream '+i);assert.equal(v.meshKinds,34);
 for(let k of Object.keys(stream))stream[k]=k.startsWith('peak')?Math.max(stream[k],v[k]):stream[k]+v[k]
}
assert.equal(stream.samples,2208);assert.equal(stream.firstPerson,2752);assert.equal(stream.glass,1920);
assert.ok(stream.peakMeshes<45&&stream.peak<130000&&stream.peakCached<=13);
const scope=Object.values(read('scope'));assert.ok(scope.length===24&&scope.every(p=>p[3]===true));
const rows=read('levels');assert.ok(rows.length===736&&new Set(rows.map(r=>r.id)).size===736);
const tests104=read('chairs'),chairSurvey=read('seatWalk');
for(const field of ['unknown','issues','wrong'])assert.deepEqual(tests104[field],[]);
for(const field of ['invalid','blocked','targeted'])assert.deepEqual(chairSurvey[field],[]);
assert.equal(tests104.tagged,1280);assert.equal(tests104.count,2935);assert.equal(tests104.edges,5984);assert.equal(tests104.sameLevel,5984);assert.equal(tests104.reach,tests104.edges);
assert.equal(chairSurvey.rooms,597);assert.equal(chairSurvey.previous,chairSurvey.originalWins);assert.equal(chairSurvey.moved,chairSurvey.relocatedWins);
assert.equal(chairSurvey.units,chairSurvey.walk);assert.equal(chairSurvey.doorTests,chairSurvey.units);
assert.ok(chairSurvey.exact.length===2&&chairSurvey.exact.every(v=>v[1]&&v[2]));
assert.equal(rows.filter(v=>v.points.some(p=>p.kind==='terrace')).length,20);
assert.ok(stream.roots>=7);
const grove=read('forest');assert.ok(grove.pass&&grove.empty===0&&grove.roots.length===7);assert.equal(read('tourIndex').length,156);
const summary={trees:grove.roots.length,interiorShots:156,seats:chairSurvey,edgePrompts:tests104.edges,rooms:tests104.labels,...a,stream,staff:h.seen,scope:scope.length,glass:e,counters:c,legacy:b.checks};
fs.writeFileSync(path.join(root,'验收','summary.json'),JSON.stringify(summary,null,1)+'\n');
console.log('OK',JSON.stringify(summary));

const centres=read('centres104');
assert.equal(Object.keys(centres.anchors).length,8);assert.deepEqual(centres.fail,[]);
assert.equal(Object.keys(read('high38')).length,38);assert.equal(Object.keys(read('poses')).length,58);
for(const a of read('addresses')){
 const k=a.site.slice(4,-5),r=centres.anchors[k];
 if(a.key==='A'||a.key==='B')assert.ok(Math.abs(a.entrance.x-r[0])+Math.abs(a.entrance.z-r[2]-18.019)<.001);
 for(const [i,p] of a.stops.entries()){
   const id=a.id+'-'+(i+1),record=rows.find(v=>v.id===id);
   assert.deepEqual(record.stop,p)
 }
}
