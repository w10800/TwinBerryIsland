const fs=require('fs'),path=require('path');
const dir=path.resolve(process.env.SRC||path.join(__dirname,'..'));
const read=p=>fs.readFileSync(p,'utf8'),ready=path.resolve(__dirname,'..');
const src=(n,raw)=>read(path.join(!raw&&fs.existsSync(path.join(ready,n+'.js'))?ready:dir,n+'.js'));
const cut=(s,a,b)=>{if(s.indexOf(a)<0||s.indexOf(b,s.indexOf(a))<0)throw Error(a+' -> '+b);return s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))};
const T=require(dir+'/three.min.js'),data=require(dir+'/site.json');
function survey(){
 // Only the mall parcel geometry from site.json is needed. Rebuild original civic offsets.
 const style=src('galleriaArt10').split(' const {sin,cos,max,min,abs,sqrt')[0]+'return {styles}})();';
 const input=src('boroughs10').split('function blueReefPlan10')[0];
 const code=[input,src('blocks10'),src('townways10'),src('elevated10'),src('dogleg10'),src('slowstreets10'),style,src('galleriaPlan10'),`
 const Boulevard10={section:{half:24}},ground=(x,z)=>{let best=1e9,y=0;for(let item of data.districts.towns){let [,,u,v,w,d,,rise]=item,r=((x-u)/w)**2+((z-v)/d)**2;if(r<best){best=r;y=rise+1.622}}return y};
 let plan=GalleriaPlan10.plan(cityBlocks10(neighbourhoodPlan10(ground,()=>-100,data.districts.towns),ground,()=>-100));
 return plan.towns.map(q=>({key:q.key,index:q.index,name:q.name,x:q.x,z:q.z,w:q.w,d:q.d,sx:q.sx,sz:q.sz,y:q.y,G:q.G,style:q.style,dense:q.dense,twin:q.twin,spines:Array(6).fill({}),mall:{id:q.mall.id,title:q.mall.title,theme:q.mall.theme,focus:q.mall.focus,style:q.mall.style,gate:q.mall.cells.indexOf(q.mall.gate),wings:q.mall.wings.map(({town,units,...o})=>({...o,units:units.map(({wing,...c})=>c)})),links:q.mall.links.map(({fromWing,toWing,...o})=>({...o,fromWing:fromWing.index,toWing:toWing.index}))}}))`].join('\n;\n');
 return new Function('data',code)(data)
}
const warm=`
const Boroughs10={towns:rows,districtAt(x,z){return rows.find(q=>Math.hypot((x-q.x)/q.w,(z-q.z)/q.d)<1.1)},forPlayer(){return GalleriaDesign10.forPlayer(Boroughs10.districtAt(P.x,P.z))}};
for(const q of rows){ const m=q.mall;m.q=q;m.cells=[];
for(const o of m.wings){o.town=q;o.style=m.style;for(const c of o.units){m.cells.push(c);c.wing=o}}
m.gate=m.cells[m.gate];for(const b of m.links){b.fromWing=m.wings[b.fromWing];b.toWing=m.wings[b.toWing]}}
const world=new T.Group(),Province={bounds:()=>true},groundY=()=>-4,Cladding={top:()=>-100,headroom:()=>1000},Ridge={height:()=>-100,mask:()=>-100,within:()=>false};
let forcedView=null; const clearKeys=()=>{};
`;
function cpu(body,scope){
 const kit=src('ridgekit'),build=src('galleriaBuild10'),en=src('engine'),arc=fs.existsSync(ready+'/galleriaArcade104.js');
 const code=[src('scene').split('const canv=')[0],warm,src('volumes'),en.split('recorded.floors.forEach')[0],src('physics').split('function axes')[0],
 `const scene=new T.Scene(),R8=(()=>{${cut(kit,' const lerp=',' const plain=')}return {noise,hash,smooth,lerp,phong,group}})();
 const Trips={point(){return{}},shortcuts:{}},civicSpec=spec;
 `,src('galleriaShops10').split(' const finish=R8.phong')[0]+'return {plan,stock,browse}})();',
 src('qingchuan10'),src('galleriaDesign10'),src('galleriaLife10'),arc?src('galleriaArcade104'):'',
 `const {round,floor,ceil}=Math;const {letter,event,frame,head,deck,pitch}=GalleriaDesign10,sides=[1,-1],tau=2*PI;
 ${cut(build,' function install(o){','    const entry=o.town.mall.gate;')} }
 const Galleria10={malls:rows.map(q=>q.mall)};
 for(const m of Galleria10.malls){GalleriaDesign10.prepare(m);for(const o of m.wings){install(o);GalleriaLife10.design(o)}
 ${arc?'GalleriaArcade104.plan(m);':''}}
 `,body].join('\n;\n');
 return new Function('THREE','rows','spec','fs','process',code)(T,survey().filter(scope||(()=>true)),require(dir+'/civic.json'),fs,process)
}
module.exports={survey,src,dir,cut,cpu,warm,ready};
