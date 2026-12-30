// node check.cjs [源码目录]. Uses the game’s collision, travel, ramp and lift code.
const {src,stage}=require('./stage.cjs'),assert=require('assert/strict'),path=require('path');
const THREE=require(path.resolve(src,'three.min.js')),quiet={classList:{add(){}},removeEventListener(){}};
const document={createElement(){return require('@napi-rs/canvas').createCanvas(32,32)},getElementById(){return quiet}};
function run(){
  let paths=0,steps=0,lifts=0,doors=0,marked=0,bags=0,bagAisles=0;
  const round=a=>a.map(n=>+n.toFixed(3));
  assert.equal(T.REVISION,'160');
  for(let b of [0,1]){
    let c=process.env.OBLIQUE?create(b,b?-.677:1.137):create(b),k=0,what='';
    const dest=([u,v])=>c.map(u,4.2*k,v);
    function go(p){Object.assign(P,p);stopMotion();assert(!solidAtFoot(P.x,P.z,P.y),'站位受阻 '+what+JSON.stringify(round(c.local(P.x,P.z))))}
    function line(target){
      const [x,z]=c.local(P.x,P.z),dx=target[0]-x,dz=target[1]-z,n=Math.max(1,Math.ceil(hypot(dx,dz)/.104));
      for(let j=1;j<=n;j++){
        const u=x+j/n*dx,v=z+j/n*dz,p=dest([u,v]);
        let last=P.y;
        if(!traverseGround(p.x,p.z)||!grounded||abs(last-P.y)>.201){
          let obstacle=solidAtFoot(p.x,p.z,P.y);
          throw Error(JSON.stringify({b,k,what,target,at:round([u,v,P.y-c.y]),last,base:walkSupport10(p.x,p.z,P.y,.266),obstacle,grounded}))
        }
        steps++
      }
      paths++
    }
    function route(points,reverse=true){
      go(dest(points[0]));for(let p of points.slice(1))line(p);
      if(reverse)for(let p of points.slice(0,-1).reverse())line(p)
    }
    const hall=b?-14.35:-14;
    assert.equal(c.planting.length,b?15:18);
    for(const t of c.planting){
      assert(abs(t.u)+t.radius<38&&abs(t.v)+t.radius<32);
      assert.equal(solidAtFoot(t.x,t.z,c.y)?.kind,'trunk');
      assert(Canopy10.bodies[t.species].near.index.count>Canopy10.bodies[t.species].mid.index.count)
    }
    assert.equal(c.planting.filter(t=>t.amber).length,b);
    for(let tier=0;tier<3;tier++){
      const centre=c.map(0,46,71);
      cam.position.set(centre.x,centre.y,centre.z);cam.lookAt(c.site.x,c.y,c.site.z);
      for(let cb of detailCallbacks)cb(cam,tier,true);
      const trees=root.children.filter(o=>o.visible&&o.name.startsWith(c.name+' · 校园林荫')&&
         (o.geometry===Canopy10.proxy||Canopy10.bodies.some(v=>o.geometry===v.near||o.geometry===v.mid)));
      const rendered=trees.reduce((count,o)=>count+o.count,0);
      assert.equal(rendered,c.planting.length,'总览树木缺失或重复')
    }
    what='后院双侧通道';
    route([[-31,-26.236],[31,-26.236],[31,-29.986],[-31,-29.986]]);
    what='门厅';route([[0,30],[0,hall],[0,-14.9]]);
    what='送货';route(b?[[34.4,30],[34.4,13.9],[25.75,13.9],[25.75,10.15]]:[[34.4,30],[34.4,-7.2],[29.9,-7.2]]);
    for(let t of c.staff){
      const y=supportAt(t.x,t.z,t.y,.39);
      assert(abs(y-t.y)<.005&&!solidAtFoot(t.x,t.z,y,.39,1.879,false),'职员站位 '+t.role+' '+t.y)
    }
    for(let i=-1;i<c.levels;i++){
      const svg=c.diagram(i,false);assert(!svg.includes('NaN'));assert(svg.includes('电梯'));
      if(i>=0)for(let r of c.floors[i].rooms)assert(svg.includes(r.no))
    }
    for(let p of c.actions){
      what=p.label;k=p.k;go(p);
      assert(Interaction10.valid(p.event),what+' 交互无效');
      assert(abs(surfaceAt(P.x,P.z,P.y)-P.y)<.006,what+' 地面');
    }
    for(let f of c.floors){
      k=f.no-1;what='过厅';route([[-(b?27:29),hall],[b?27:29,hall]]);
      for(let r of f.rooms){
        what=r.no+' '+r.name;let wing=abs(r.a)===PI/2;
        let rr=(x,z)=>[r.x+x*cos(r.a)+z*sin(r.a),r.z-x*sin(r.a)+z*cos(r.a)];
        let pts=wing?[[0,hall],[19.25*Math.sign(r.x),hall],[19.25*Math.sign(r.x),r.z]]:[[0,hall],[r.x,hall]];
        pts.push([r.x,r.z],rr(0,-1.62));
        if(r.kind==='class'){
          for(const side of [-.35,0,.35]){route([rr(side,-1.6),rr(side,-6.6)]);bagAisles+=2}
          pts.push(rr(0,-6.83),rr(.37,-6.92),rr(0,-6.83),rr(0,-1.62),rr(2.53,-1.62))
        }
        if(r.kind==='lab'){
          for(let side of [-1,1])pts.push(rr(0,-2.11),rr(side*3.15,-2.11),rr(side*3.15,-6.29),rr(0,-6.29),rr(0,-2.11))
        }
        route(pts);doors++;
        go(r.at);r.at.event.fn();
        if(r.kind==='class'){
          choice.items[0][2]();
          for(let j=0;j<3;j++){
            const shift=(r.no.length+r.no.charCodeAt(2)+j)%3;
            choice.items[(3-shift)%3][2]()
          }
          assert(c.records()[r.no]);marked++
        }
        assert(r.at.event.when());
        Object.assign(P,r.door);P.y+=4.2;assert(!r.at.event.when())
      }
    }
    for(let s of [-1,1]){
      const x=(b?27.25:29.25)*s;
      for(k=0;k<c.levels-1;k++){
        what='楼梯 '+x;
        const pts=[[x-1.35,-15.4],[x-1.35,-22.491],[x+1.35,-22.491],[x+1.35,-15.4]];
        go(dest(pts[0]));pts.slice(1).forEach(line);
        assert(abs(P.y-c.levelsY[k+1])<.002,what+' 未上楼');
        pts.slice(0,-1).reverse().forEach(line);
        assert(abs(P.y-c.levelsY[k])<.002,what+' 未下楼')
      }
    }
    for(let f of c.floors)for(let g of c.floors)if(f!==g){
      what='乘梯';go(f.lift);
      if(f.no===1)state.peer={...g.lift};
      f.lift.event.fn();assert(choice.items[g.no-1][2](),'召梯失败');
      let ride=Trips.active;
      for(let j=0;j<1600&&Trips.active;j++){ride.t+=.021;ride.tick(.021,{h:0,v:0})}
      assert(!Trips.active&&ride.finished&&!ride.returning&&abs(P.y-g.y)<.001,'出梯 '+f.no+'→'+g.no);
      if(state.peer)assert(hypot(P.x-state.peer.x,P.z-state.peer.z)>1.2);
      state.peer=null;lifts++
    }
    k=0;
    for(let i=0;i<3;i++){
      for(let f of c.floors){
        Object.assign(P,f.lift);cam.position.set(P.x,P.y+1.59,P.z);
        c.load(cam,i);assert(c.live.has(f.no-1));
        const classes=f.rooms.filter(r=>r.kind==='class');
        const packs=c.live.get(f.no-1).children.filter(o=>o.name.includes('Bag104'));
        assert.equal(packs.length,classes.length?1:0,'每层只开一批书包');
        if(packs.length){
          const pack=packs[0],counts=new Map();
          assert.equal(pack.count,classes.length*6);
          if(i===0)bags+=pack.count;
          if(!pack.geometry.boundingBox)pack.geometry.computeBoundingBox();
          const box=pack.geometry.boundingBox;
          assert(abs(box.min.y)<.0001&&abs(box.max.z-.152)<.0001&&box.max.z+.741<=.901);
          for(let a=0;a<pack.count;a++){
            const mat=new T.Matrix4();pack.getMatrixAt(a,mat);
            const [x,y,z]=mat.elements.slice(12,15);
            const room=classes.find(r=>{
              const u=(x-r.x)*cos(r.a)-(z-r.z)*sin(r.a);
              const v=(x-r.x)*sin(r.a)+(z-r.z)*cos(r.a);
              return abs(u)<r.w*.5&&v<0&&v>-r.d
            });
            assert(room,'书包不在本班');
            assert(abs(y-(f.no-1)*4.2-.288-(room.desk.seat-.443))<.00001);
            assert(abs(mat.elements[0]-cos(room.a))<.00001&&abs(mat.elements[8]-sin(room.a))<.00001);
            const top=y+box.max.y;
            const chair=(f.no-1)*4.2+.013+room.desk.seat+.375;
            assert(abs(top-chair-.010)<.0001,'织带最高点与椅背差');
            counts.set(room.no,1+(counts.get(room.no)||0))
          }
          for(let r of classes)assert.equal(counts.get(r.no),6)
        }
        state.peer={...c.floors[(f.no)%c.levels].lift};c.load(cam,i);assert(c.live.size===2);state.peer=null;
        c.root.traverse(o=>{
          if(o.isInstancedMesh){
            assert(o.instanceMatrix.array.every(Number.isFinite));
            assert(Number.isFinite(o.boundingSphere.radius))
          }
        })
      }
      cam.position.set(3500,12,3500);c.load(cam,i);assert.equal(c.live.size,0)
    }
    // Compare generated Blender vertices to the clear top of the floor finish.
    for(let r of c.rooms.filter(r=>r.desk)){
      const [pal,p]=SchoolKit104[r.desk.mesh];
      const bytes=Uint8Array.from(atob(p),s=>s.charCodeAt(0));
      const view=new DataView(bytes.buffer);
      const tops=color=>{
        const ys=[];
        for(let j=0;j<bytes.length;j+=14)if(pal[bytes[j+9]]===color)ys.push(view.getInt16(j+2,true)/2e3);
        return [Math.min(...ys),Math.max(...ys)]
      };
      const [a,t]=tops(0xe7b47b),[d,u]=tops(0xc7894b);
      assert(abs(t-r.desk.top)<.0006&&abs(u-r.desk.seat)<.0006);
      assert(abs(t-a-.054)<.0006&&abs(u-d-.044)<.0006);
      assert.equal(r.desk.top,r.kind==='class'?(b?(r.k?.64:.52):[0,.52,.58,.64][r.k]):r.kind==='computer'?.64:.52)
    }
    const next=(j=0)=>choice.items[j][2]();
    const ordered={music:['强','弱','次强','弱'],radio:['地点','内容','时间','署名'],sport:['篮球','跳绳','软垫','篮球'],tide:['低潮','涨潮','高潮','落潮'],stage:['开幕','独白','合影','谢幕']};
    function follow(kind){
      next();
      for(let s of ordered[kind])next(choice.items.findIndex(row=>row[0]===s))
    }
    for(let r of c.rooms){
      go(r.at);const kind=r.kind;
      if(['class','wc'].includes(kind))continue;
      r.at.event.fn();
      if(kind==='office')next(1);
      else if(kind==='rest'||kind==='nurse')next();
      else if(kind==='dining'){next();next();next()}
      else if(ordered[kind])follow(kind);
      else next((3-(r.no.length+r.no.charCodeAt(2))%3)%3);
      assert(c.records()[r.no],r.no+' 专用教室未盖章')
    }
    for(let r of c.outdoor){
      if(r.kind==='basket')continue;
      go(r);r.event.fn();
      if(r.kind==='guide')continue;
      if(ordered[r.kind])follow(r.kind);
      else if(r.kind==='grove')next(choice.items.findIndex(v=>v[0]==='左手庭院'));
      else{
        k=0;what=r.kind;next();
        let i=0;
        const pts=what==='sprint'?[[-31.84,10.193],[-6.18,10.193],[-19.006,10.193]]:
        Array.from({length:6},(_,j)=>[10.091+sin(j*2.355)*1.986,15.724+1.584*j]);
        for(let pt of pts){line(pt);state.time+=2;ticks.forEach(f=>f(state.time,.016));i++}
      }
      assert(c.records()[r.kind],r.kind+' 户外测试未完成')
    }
    const testPoint=(u,v,h)=>c.map(u,h,v);
    const roof=testPoint(b?-3.86:-12,b?-18.53:-4.37,c.levels*4.2+3);
    const actual=surfaceAt(roof.x,roof.z,roof.y);
    assert(abs(actual-(c.y+c.levels*4.2+(b?1.483:1.068)))<.008,'屋盖承托');
    const prev=Trips.book;Trips.book={};assert.equal(Object.keys(c.records()).length,0);
    Trips.book=prev;assert(Object.keys(c.records()).length>=c.rooms.length-c.levels);
    // Staggered companion at either side of a door, plus both stairs.
    for(let r of c.rooms){
      k=r.k;what='双人错身 '+r.no;
      const side=(s,z)=>[r.x+s*cos(r.a)+z*sin(r.a),r.z-s*sin(r.a)+z*cos(r.a)];
      state.peer=dest(side(-.42,0));
      route([side(.42,.85),side(.42,-1.31)]);
      state.peer=null
    }
    for(let s of [-1,1]){
      const x=(b?27.25:29.25)*s;
      for(k=0;k<c.levels-1;k++){
        what='楼梯错身';
        state.peer=c.map(x-1.79,k*4.2+1.05,-18.761);
        route([[x-.93,-15.706],[x-.93,-22.491],[x+1.35,-22.491],[x+1.35,-15.4]]);
        state.peer=null
      }
    }
    console.log(c.name,'rooms',c.rooms.length,'actions',c.actions.length,'blocks',c.bounds.length,'stamps',Object.keys(c.records()).length);
    if(process.env.PLAN==='1')console.log(JSON.stringify(c.floors.map(f=>f.rooms.map(({name,no,x,z,w,d,a,kind})=>({name,no,x,z,w,d,a,kind})))))
  }
  const posts=[],zones=[];
  School104.populate((to,x,z,face,h,kind)=>({to,x,z,face,h,kind}),posts);
  School104.shelters((...zone)=>zones.push(zone));
  assert.equal(posts.length,22);assert.equal(zones.length,4);
  assert.equal(bags,96);assert.equal(bagAisles,96);
  console.log({paths,steps,doors,lifts,marked,bags,bagAisles,posts:posts.length,zones:zones.length})
}
new Function('THREE','assert','document','window','process',stage+'\n;('+run.toString()+')()')(THREE,assert,document,quiet,process)
