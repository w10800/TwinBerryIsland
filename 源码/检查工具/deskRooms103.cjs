'use strict';
// Node + Three.js only. Optional @napi-rs/canvas is used for physical
// texture proofs. With no canvas package the game logic, meshes, ray casts
// and gesture tests still run. No login, user file or network request.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const own=path.resolve(__dirname,'..'),src=own;
const T=require(path.join(src,'three.min.js'));
const read=n=>fs.readFileSync(path.join(src,n+'.js'),'utf8');
const gate=read('gateway10'),journey=read('journey');
let canvas;
try{canvas=require('@napi-rs/canvas')}catch{}
const noop=()=>{};
const blank=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},
 {get:(o,k)=>k in o?o[k]:noop});
const document={createElement:id=>{assert.equal(id,'canvas');
 return canvas?canvas.createCanvas(2,2):{width:0,height:0,getContext:()=>blank}}};
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)};
const modelCode=fs.readFileSync(path.join(own,'deskRoom103.js'),'utf8').replace(
 'return {install,open,title,desc}', 'return {install,open,title,desc,entries,chart,course,tally,choices,page}');
const script=[
 read('scene').split('const canv=')[0],
 'const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,16/9,.085,5000),ren={capabilities:{getMaxAnisotropy:()=>4}},boxG=new T.BoxGeometry(),Y=new V(0,1,0),islandTextures={},boulders={paint:{}},lut=null;',
 read('ridgekit'),cut(gate,' function outline(x,z,',' function deck('),
 cut(gate,' function lathe(m,x,y,z,',' function fins('),
 'const X=-46,Z=-76,F=14.4,H=4.65,sky=F+16*H,id="crescent",rooms=[];',
 'const P={x:0,y:0,z:0,yaw:.33,pitch:-.23},state={seat:0,modal:null,full:false};',
 'const Citizen={profile:{id:"local",hotel:null},now:()=>1200};',
 cut(gate,' function stays(r){',' function allowedAt('),
 modelCode,
 'const world=DeskRoom103({X,Z,stays,roomHere,rounded,lathe,wood:R8.oak,metal:R8.brushed,mat:R8.plain,fabric:R8.wool,glass:R8.softGlass,stone:R8.travertine,lights:R8.luminous});',
 'return {R8,P,world,scene,rooms,cam,Citizen,state,roomHere};'
].join('\n;\n');
const report={canvas:!!canvas,boards:[],pages:[],meshes:[],branches:0,finishes:0,checks:0,covers:0,rayPicks:0,frames:0,snapshots:0,disposed:0};
const eq=(a,b,label)=>{report.checks++;assert.deepEqual(a,b,label)};
const ok=(a,label)=>{report.checks++;assert(a,label)};
let status;
const Trips={
 active:null,
 begin(s){assert(!this.active);s.t=0;this.active=s;s.enter();s.lens()},
 status(...t){status=t},
 leave(){const s=this.active;this.active=null;s.free();Object.assign(E.P,s.exit)},
 snapshot(){report.snapshots++},
 gaze(pos,look,fov){const cam=E.cam;cam.position.copy(pos);cam.lookAt(look);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}
};
const E=new Function('THREE','document','Trips',script)(T,document,Trips);
const {R8,P,world,scene,rooms,cam,Citizen,state}=E;
const press=key=>{let s=Trips.active,row=s.buttons.find(a=>a[0]===key);assert(row,key);row[2](s)};
const settle=()=>{const s=Trips.active;for(let i=0;i<27;i++){s.t+=.047;s.tick(.047);report.frames++}s.lens()};
const inspect=()=>Trips.active.review103();
const out=process.env.DESK_PROOF;
function proof(code,desc,tex){
 if(!out||!canvas)return;
 fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(path.join(out,''+code+'-'+desc+'.png'),tex.image.toBuffer('image/png'))
}
function setRoom(i){
 const r=rooms[i];Citizen.profile.hotel={id:'crescent',room:String(r.n),until:1860+i};
 Object.assign(P,{x:r.x+4.03,y:r.y,z:r.z+2.652});return r
}
function enter(r){
 const origin={...P};
 ok(world.open(r),'suite opens');ok(Trips.active,'session live');
 const rec=world.entries.get(r);
 eq(Trips.active.exit,origin,'unaltered exit');
 ok(rec.surface.material!==rec.idle,'interactive paper');
 rec.surface.material.addEventListener('dispose',()=>report.disposed++);
 return rec
}
function release(rec){
 const origin=Trips.active.exit;press('KeyE');eq(Trips.active,null);
 eq(P,origin,'origin');eq(rec.surface.material===rec.idle,true,'original face');
}
function screen(rec,x,y){
 const point=new T.Vector3((x-.5)*rec.w,(.5-y)*rec.depth,rec.board?0:.007);
 point.applyMatrix4(rec.surface.matrixWorld).project(cam);return [point.x,point.y]
}
function gesture(rec,from,to,cancel=false){
 const s=Trips.active,a=screen(rec,...from),b=screen(rec,...to);
 s.down(...a);s.drag(...b);s.up(...b,cancel);report.rayPicks++;
}
function pressR(){press('KeyR');settle()}
for(let j=0;j<16;j++){
 const root=R8.group('local',scene,-46,14.4+j*4.65,-76);
 const m=R8.model(root,false);
 const r={code:(j+3)+'01',x:-46,z:-76,n:j+1,y:root.position.y,lounge:Math.floor(j/4),style:j%4,shift:0,W:29,D:23};
 rooms.push(r);world.install(m,r,r.lounge);world.install(m,r,r.lounge);m.end();
 if(j<8){eq(world.entries.has(r),false);continue}
 const rec=world.entries.get(r);
 ok(!!rec,'registered');eq(root.children.length,1,'single install');
 scene.updateMatrixWorld(true);
 const local=new T.Matrix4().copy(root.matrixWorld).invert();
 const min=[99,99,99],max=[-99,-99,-99];
 let calls=0,triangles=0;
 root.traverseVisible(o=>{
   if(!o.isMesh)return;
   calls++;triangles+=o.geometry.index.count/3*(o.count||1);
   if(o.isInstancedMesh){o.computeBoundingBox();const b=o.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(local,o.matrixWorld));for(const [k,c] of b.min.toArray().entries())min[k]=Math.min(min[k],c);for(const [k,c] of b.max.toArray().entries())max[k]=Math.max(max[k],c);return}
   const a=o.geometry.attributes.position,point=new T.Vector3(),mx=new T.Matrix4().multiplyMatrices(local,o.matrixWorld);
   for(let j=0;j<a.count;j++){
      point.fromBufferAttribute(a,j).applyMatrix4(mx);
      for(const [k,c] of point.toArray().entries()){assert(Number.isFinite(c));min[k]=Math.min(min[k],c);max[k]=Math.max(max[k],c)}
   }
 });
 ok(rec.board?(min[0]>=4.99&&max[0]<=6.605&&min[2]>=3.12&&max[2]<=4.3341&&max[1]<=.638):
   (min[0]>=6.696&&max[0]<=9.378&&min[2]>=3.813&&max[2]<=4.897&&min[1]>=.9219),'original footprint '+JSON.stringify([r.code,min,max]));
 report.meshes.push({room:r.code,calls,triangles,min,max});
 rec.idle.onBeforeRender();ok(rec.idle.map.image.width>400,'lazy print');proof(r.code,'idle',rec.idle.map);
 ok(!world.open(r),'denied without key')
}
function checkLens(rec){
 for(let a of [16/9,4/3,.46,1,2.25]){
    cam.aspect=a;Trips.active.lens();let left=1,right=-1,top=-1,bot=1;
    for(let x of [0,1])for(let z of [0,1]){
       const [u,v]=screen(rec,x,z);left=Math.min(left,u);right=Math.max(right,u);top=Math.max(top,v);bot=Math.min(bot,v)
    }
    ok(Math.max(-left,right,top,-bot)<.992,'uncropped '+JSON.stringify([a,left,right,top,bot]));report.covers++
 }
 cam.aspect=16/9;Trips.active.lens()
}
for(let i=8;i<16;i++){
 const r=setRoom(i),wrong=rooms[i===15?8:i+1];
 ok(!world.open(wrong),'other card');
 const rec=enter(r);checkLens(rec);proof(r.code,'start',rec.surface.material.map);
 ok(!world.open(r),'already playing');
 const s=Trips.active;
 if(rec.board){
    const {board:b,k}=rec;
    let finals=0,ties=0,first=0,second=0,minDistance=99;
    for(const a of b.marks)for(const z of b.marks)if(a!==z)minDistance=Math.min(minDistance,Math.hypot(a.x-z.x,a.z-z.z));
    ok(minDistance>.13,'overlapping sockets '+k+': '+minDistance);
    function explore(log,at,totals,turn){
       const g=world.tally(b,log);eq(g.at,at);eq(g.score,totals);
       if(at===13){
          eq(g.done,true);eq(g.legal.length,0);
          finals++;report.finishes++;if(g.win<0)ties++;else if(g.win)second++;else first++;return
       }
       const options=Math.min(13-at,k===2&&[1,4,7,9].includes(at)?3:2);
       eq(g.legal.length,options);
       for(let d=1;d<=options;d++){
          const j=at+d,n=b.marks[j].n,score=[...totals];
          score[turn]+=n;
          if(k===0&&j===13||k===3&&at>=0&&b.marks[at].n===n)score[turn]+=2;
          if(k===1&&[1,5,8,11].includes(j))score[1-turn]++;
          report.branches++;explore([...log,d],j,score,1-turn)
       }
    }
    explore([],-1,[0,0],0);ok(first>0&&second>0,'everyone can win');
    // Optimal reply is measured independently from the count of terminal
    // paths. A player must not win by a large margin from the opening alone.
    const strategy=history=>{
       const s=world.tally(b,history);
       if(s.done)return s.score[s.turn]-s.score[1-s.turn];
       return Math.max(...s.legal.map(q=>-strategy(history.concat(q.d))))
    };
    const margin=strategy([]);
    ok(Math.abs(margin)<=1,'opening advantage');
    ok(ties>0&&Math.abs(first-second)/finals<.1,'balance and draws');
    const cel=b.marks[1];s.tap(...screen(rec,.5+cel.x/b.w,.5+cel.z/b.d));report.rayPicks++;
    ok(inspect().busy,'selected by ray');press('KeyR');settle();eq(inspect().at,1);eq(inspect().round,1);
    press('KeyF');eq(inspect().at,-1);eq(rec.nacre.count,b.marks.reduce((n,a)=>n+a.n,0),'pearl batch restored');
    let plays=0;
    while(!inspect().done&&plays++<16){
       if(plays%2)press('KeyD');pressR()
    }
    ok(inspect().done,'finish');eq(inspect().at,13);ok(rec.prize.visible);eq(rec.nacre.count,0,'all pearls claimed');
    const last=inspect();proof(r.code,'finish',rec.surface.material.map);press('KeyR');eq(inspect(),last);
    press('KeyQ');eq(inspect(),last);press('KeyC');press('KeyC');eq(inspect(),last);
    press('KeyF');ok(!inspect().done);pressR();ok(inspect().done);
    report.boards.push({code:r.code,finals,first,second,ties,margin,minDistance,actual:inspect()})
 }else{
    const k=rec.k;
    gesture(rec,[.62,.37],[.76,.52],true);eq(inspect().strokes,0,'pointer cancel');
    const swoop=[[.607,.501],[.648,.362],[.708,.359],[.748,.413],[.768,.358],[.827,.35],[.862,.403],[.723,.616],[.607,.501]];
    s.down(...screen(rec,...swoop[0]));for(let row of swoop.slice(1))s.drag(...screen(rec,...row));s.up(...screen(rec,...swoop.at(-1)),false);
    eq(inspect().strokes,1);ok(inspect().points>=7,'finger drawn');press('KeyF');eq(inspect().strokes,0);
    gesture(rec,[.651,.438],[.758,.518]);eq(inspect().strokes,1);
    press('KeyD');
    if(k===1){
       gesture(rec,[.11,.26],[.38,.649]);ok(inspect().rub>.08&&inspect().rub<1,'live rubbing');
       press('KeyF');eq(inspect().rub,0,'rub undo')
    }
    if(k===2){
       s.tap(...screen(rec,161/960,247/620));settle();eq(inspect().parts,1,'flower by ray');
       s.tap(...screen(rec,161/960,247/620));settle();eq(inspect().parts,1,'blocked crowded bloom');
       press('KeyF');eq(inspect().parts,0)
    }
    for(let j=0;j<4;j++){
       if(k!==1)press('KeyD');press('KeyC');pressR();
       if(k!==1)eq(inspect().parts,j+1)
    }
    eq(inspect().parts,4);pressR();ok(inspect().done);
    proof(r.code,'finish',rec.surface.material.map);
    press('KeyF');eq(inspect().done,false,'unseal');pressR();ok(inspect().done);
    report.pages.push(inspect())
 }
 const end=inspect();release(rec);enter(r);eq(inspect(),end,'session resume');
 press('KeyQ');press('KeyQ');eq(inspect().done,false);eq(rec.board?inspect().round:inspect().parts,0);
 pressR();ok(inspect().busy===false,'settles');
 Citizen.profile.hotel.until++;Trips.active.t+=.04;Trips.active.tick(.04);eq(Trips.active,null,'expiry');
 enter(r);eq(rec.board?inspect().round:inspect().parts,0,'new stay');release(rec);
 Citizen.profile.hotel=null
}
eq(report.snapshots,4,'photo only on demand');
eq(report.disposed,24,'temporary material cleanup');
console.log(JSON.stringify(report,null,1));
