const sizes={};for(const s of sites){
 const value=s.info.offices;
 for(let t of s.info.towers){
  const r=t.offices.find(Boolean),model=office.floorPlan(r.address.id);
  assert(model.pieces.some(p=>p.kind==='glazed')&&model.pieces.some(p=>p.kind==='rack'));
  assert.equal(t.open.length,t.n);assert.equal(value.decks.filter(d=>d.tower===t.id).length,t.n)
 }
}
const shots=JSON.parse(fs.readFileSync('机位.json'));
const bad=Object.keys(shots).filter(k=>{const [x,z,,,h]=shots[k].pose;return !!solidAtFoot(x,z,h,.27,1.88,false)||abs(supportAt(x,z,h)-h)>.031});
assert.equal(bad.length,0);
for(const k of ['楼层','到达点']){
 const actual=JSON.parse(fs.readFileSync('./'+k+'.json'));assert.equal(JSON.stringify(actual),JSON.stringify(k==='楼层'?office.directory():office.arrivals()));sizes[k]=actual.length
}
console.log(sizes,'poses',Object.keys(shots).length,'unusable',bad)
