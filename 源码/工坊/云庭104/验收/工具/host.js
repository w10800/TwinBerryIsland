const ordering=['bay','step','aero','river','sail','pier','arts','falls'],places=[];
const districts=data.districts.towns.filter(t=>ordering.includes(t[0]));
function groundY(x,z){
 for(let t of data.districts.towns)if(abs(t[2]-x)<211&&abs(t[3]-z)<146)return t[7]+1.734;
 return 0
}
const Boroughs10={forPlayer:()=>null},Guests9={clear(){}},CitySquares10={places};
const grid={after(a,b){Trips.list=b.buttons}};
const shortAngle=t=>Math.atan2(sin(t),cos(t));
let miniTime=0,followDistance=0,lastWarp=0;
sound.enabled=false;
function closeSheet(){state.modal=''}
Trips.pick=(title,text,items)=>{
 state.modal='island';Trips.options=items;
 items.forEach(([name,,fn],j)=>Object.assign($('choice'+j),{textContent:name,parentNode:grid,onclick(){closeSheet();fn()}}))
};
Trips.snapshot=t=>Trips.photo=t;
const Flight10={base:(x,z,y)=>surfaceAt(x,z,y)};
const silent={};
for(const key of ['face','pole','disc','bulb','pipe','hoop','primitive','box','panel'])silent[key]=()=>{};