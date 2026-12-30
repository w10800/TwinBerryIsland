// Isolated fixture. Arguments are a source tree root and an evidence directory.
// Read the real narrow phase and step solver. Do not start any island modules.
const fs=require('fs'),path=require('path');
const source=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const build=path.join(__dirname,'..');
const src=(p,f)=>fs.readFileSync(path.join(p,f+'.js'),'utf8');
const engine=src(source,'engine'),physics=src(source,'physics'),lift=src(source,'lift10');
const between=(s,a,b)=>{if(s.indexOf(a)<0||s.indexOf(b)<0)throw Error(a);return s.slice(s.indexOf(a),s.indexOf(b))};
const setup=`
const {PI,sin,cos,sqrt,max,min,abs,hypot}=Math,rad=PI/180,clamp=(v,a,b)=>min(b,max(a,v)),T=THREE,V=T.Vector3;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1.6,.065,750),nightMix={value:0},detailCallbacks=[];
const Province={bounds:()=>true},Ridge={mask:()=>-10,height:()=>-10,within:()=>false},partial9={},Cladding={top:()=>-20,headroom:()=>100},architecture={ramps:[]};
const specs=[
  {id:'aero',title:'双莓银行 · 铜穹总行',x:6297,z:-1779,y:38.77,angle:PI,variant:0},
  {id:'step',title:'双莓银行 · 木庭东支行',x:1902,z:-1062,y:1.77,angle:PI/2,variant:1},
  {id:'sail',title:'双莓银行 · 潮廊西支行',x:-3965,z:476,y:25.77,angle:PI,variant:2}
];
function groundY(x,z){return specs.find(t=>abs(t.x-x)<101&&abs(t.z-z)<101)?.y||0}
const log=[],funds=[],toast=msg=>log.push(msg),chime=()=>{},shortAngle=t=>Math.atan2(sin(t),cos(t));
const R8={action:(x,y,z,range,label,fn,when,weight)=>{const a={x,y,z,range,label,fn,when,weight};acts.push(a);return a},lerp:(a,b,u)=>a+(b-a)*u};
const Trips={handlers:[],pick:(title,note,options)=>{Trips.options=options},begin:s=>{Trips.active=s;s.t=s.pan=s.tilt=0},leave:(e,spot)=>{const s=Trips.active;Trips.active=null;s?.free?.(true);if(spot)Object.assign(P,spot)},status:()=>{},camera:()=>{}};
const Wealth104={open:o=>{funds.push(o);return true}};
const glassLens={ordinary:()=>62},$=()=>({addEventListener:()=>{},removeEventListener:()=>{}});
let miniTime=0,followDistance=0,lastWarp=0;
const TAU=PI*2;
${between(src(source,'travel'),'function safeSite','function travelMode')}
`;
module.exports={source,build,code:[setup,between(engine,'const walls=','function place('),between(physics,'function stepEdge10','function axes('),lift,src(build,'bankMeshes104'),src(build,'bankHalls104'),'const list=specs.map(BankHalls104.install);'].join('\n;\n')};
