// Run the complete 10.3 assertions in a local host. This little host supplies
// UI glue, not test results. The only API for funds is this transient ledger.
const Life9={async tx(kind,order){
 assert.equal(kind,'buy');
 const a=Citizen.profile,n=order.qty*purch(order.item);
 if(a.cash<n)return false;
 a.cash-=n;a.inventory[order.item]=(a.inventory[order.item]||0)+order.qty;return true
}};
const purch=k=>civicSpec.items[k].price;
const btn=$;
$=id=>id.startsWith('choice')?{textContent:Trips.choice[+id.slice(6)]?.[0],click:()=>Trips.choice[+id.slice(6)]?.[2]()} : btn(id);
Trips.tick=dt=>{const s=Trips.active;s.t+=dt;s.tick?.(dt,{h:0,v:0})};Trips.lens=()=>Trips.active?.lens();Trips.cast=()=>{};
const warpSite=(id,j)=>{let s=sites.find(s=>s.id===id),p=s.at(j?-.767:.767,0,23);return safeSite(p.x,p.z,p.y)};
function interact(){state.nearest?.fn?.()}
const points=read('play.js');
eval(points.slice(points.indexOf('function discover()'),points.indexOf('const compassNames'))+'\nthis.discover=discover');
eval(read('检查工具/podium10.js')).then(r=>{console.log(JSON.stringify(r,null,1));if(r.failed.length)process.exitCode=1}).catch(e=>{console.error(e);process.exitCode=1});
