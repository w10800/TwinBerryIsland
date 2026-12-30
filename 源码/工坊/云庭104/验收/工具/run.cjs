try{require('node:os').setPriority(0,12)}catch{}
const fs=require('node:fs'),path=require('node:path'),Canvas=require('@napi-rs/canvas');
if(process.env.UI_FONT)Canvas.GlobalFonts.registerFromPath(process.env.UI_FONT,'PingFang SC');
const root=path.resolve(__dirname,'../..'),args=process.argv.slice(2);
const base=path.resolve(process.env.BASELINE||path.resolve(root,'../..'));
const input=name=>fs.readFileSync(path.join(base,name+'.js'),'utf8'),mod=name=>fs.readFileSync(path.resolve(root,'../..',name+'.js'),'utf8');
const check=name=>input('检查工具/'+name);
const file=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8');
const write=(name,obj)=>fs.writeFileSync(path.join(root,'验收',name+'.json'),JSON.stringify(obj,null,1));
const T=require(path.join(base,'three.min.js')),scene=new T.Scene(),cam=new T.PerspectiveCamera(62,16/9,.066,2600),save=(name,buf)=>fs.writeFileSync(path.join(root,'验收',name),buf);
const els={},document={body:{dataset:{}},createElement:t=>t==='canvas'?Canvas.createCanvas(1,1):{style:{},dataset:{},appendChild(b){(this.buttons??=[]).push(b)}},getElementById:id=>(els[id]??={style:{},classList:{add(){},remove(){},toggle(){}},lastElementChild:{},dataset:{},addEventListener(){},removeEventListener(){},click(){this.onclick?.()}})};
const testReference=process.env.REVIEW?JSON.parse(fs.readFileSync(process.env.REVIEW)).selected:require('./stands.json');
const global={custom:args.includes('--custom')?{index:JSON.parse(fs.readFileSync(path.join(root,'验收/tourIndex.json'))),poses:JSON.parse(fs.readFileSync(path.join(root,'验收/tourPoses.json')))}:null,testReference,THREE:T,scene,cam,document,innerWidth:1440,innerHeight:810,dialogueNPC:null,forcedView:null,ren:{capabilities:{isWebGL2:true,getMaxAnisotropy:()=>6}},
 localStorage:{getItem(){return 'off'}},lut:{},islandTextures:{},boulders:{paint:{}},Province:{bounds:()=>true},Ridge:{mask:()=>0,height:()=>0,within:()=>false},Massif:{height:()=>0},Cladding:{top:()=>0,headroom:()=>1e3},
 IslandClock:{visual:865},nightMix:{value:0},midnight9:{value:0},liteDevice:false,solar9:{value:new T.Vector3(-.4,.6,.39)},window:{addEventListener(){},removeEventListener(){}},
 data:JSON.parse(fs.readFileSync(path.join(base,'site.json'))),civicSpec:JSON.parse(fs.readFileSync(path.join(base,'civic.json'))),
 matchMedia(){return {matches:false}},glassLens:{ordinary(){return 63}},check,write,Canvas,save,args};
const sl=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const full=fs.existsSync(path.resolve(root,'../../twinRooms104.js'));
const art=JSON.parse(fs.readFileSync(path.resolve(base,'art/collection.json'))).map(([a,b,c])=>[a,b,c,fs.readFileSync(path.resolve(base,'art',a+'.webp')).toString('base64')]);
Object.assign(global,{Image:Canvas.Image,mapLoad:[],Citizen:{profile:{cash:5200,inventory:{}}},Life9:{tx(){throw Error('Read only')}}});
const actors=args.includes('--people')?[sl(input('models'),'function islandBytes','function modelMap'),input('people').split('for(const [key,data]')[0]+"for(const k of Object.values(casts))for(const n of [k.hair,k.skin,k.brow,'lash','eye'])makeup[n]=new T.Texture();",input('style103'),input('wardrobe'),input('portrait103'),input('人物素材/islanders103'),input('faceArt103'),input('atelier103'),input('actors').split('function playerSlot103(')[0],input('pedestrian10')]:[];
const src=[
 input('scene').split('const canv=')[0],sl(input('scene'),'const world=','function put('),input('volumes'),input('engine').split('recorded.floors.forEach')[0],
 input('precision'),input('ridgekit'),input('atelier10'),input('glasswork10'),input('art103').replace('/*edition103*/[]',JSON.stringify(art)),input('pantry10'),input('goods10'),input('garment10'),input('shopfront10'),input('plazaEdges10'),
 sl(input('travel'),'function cameraClear(','function moveView('),sl(input('play'),'function discover(','const compassNames='),
 sl(input('play'),'const keys=','function keyDown('),sl(input('travel'),'function safeSite(','function travelMode('),
 (fs.existsSync(path.join(base,'scope104.js'))?"const Scope104=((document,canv,$,glassLens,optics)=>{\n"+input('scope104')+"\nreturn Scope104;})({createElement:()=>({dataset:{},setAttribute(){},children:[],append(...args){this.children.push(...args)}})},{addEventListener(){}},()=>({append(){}}),{zoom:1,ordinary:()=>59,setZoom(v){this.zoom=v}},{invalidate(){}});":''),
 "const Trips=(()=>{let active=null,buttons=[];const triggers={},sessionButtons={replaceChildren(){}},optics={reset(){},focus(){}},clock=()=>state.time,panel=v=>{buttons=v},status=(label,detail)=>{$('sessionData').textContent=label+' '+detail};"+
 sl(input('journey'),' function begin(session){',' function cast(t,dt){')+
 "return {begin,leave,press,key,look,tick,camera,gaze,lens,panel,status,get active(){return active}}})();",
 input('lift10'),input('physics'),...actors,file('host'),mod('twinAssets104'),mod('twinFurniture104'),mod('twinDesk104'),full?mod('twinRooms104'):"const TwinRooms104={links(){},device(s){return s}}",
 mod('twinOffices104'),mod('twin10'),
 // Invoke the frozen mall planner's actual reservation transform before
 // instantiating the city centre. The game has already done this at ctx.at.
 `const reservedCentre104=q=>{const {x,z}=q;const twin={type:'twin',x:x+q.sx/2,z:z-q.sz/2};q.civicSites=q.centres=[twin];`+
 sl(input('galleriaPlan10'),'   for(const c of q.civicSites){',"   if(key==='sail')q.ravine")+`return twin};`,
 file('sites'),file('test'),file('overlap'),args.includes('--trees')?file('canopy'):'',args.includes('--tour')?file('galleryPoses'):'',args.includes('--seats')?file('seat')+'\n'+file('seatWalk'):'',args.includes('--exterior')?file('exterior'):'',args.includes('--sku')?file('sku'):'',args.includes('--index')?file('checkpoints')+'\n'+file('sets')+'\n'+file('positions'):'',args.includes('--people')?file('clerk'):'',args.includes('--full')?file('full'):'',args.includes('--stream')?file('stream'):args.includes('--proof')?file('sets')+'\n'+file('preview'):''
].join('\n;\n');
new Function(...Object.keys(global),'return (async()=>{'+src+'\n})()')(...Object.values(global)).catch(e=>{console.error(e);process.exitCode=1})
