// Final-world teacher anchors, actual stage collision grid. No moving actor or profile is required.
// node sight.cjs [源码目录] > sight.json
const {stage,src}=require('./stage.cjs'),path=require('path'),assert=require('assert/strict');
const THREE=require(path.resolve(src,'three.min.js'));
const document={createElement:()=>require('@napi-rs/canvas').createCanvas(32,32)};
function test(){
  const classes=[],sum={rooms:0,views:0,rays:0,blocked:0,oldViewsBlocked:0,leftViewsBlocked:0};
  const teacherRadius=.39,actorHeight=1.879;
  const rounded=x=>+x.toFixed(5);
  const pair=[0,1].map(b=>process.env.OBLIQUE?create(b,b?-.677:1.137):create(b));
  // Closest horizontal approach of an entire eye-to-panel segment to a vertical body.
  // Projecting to plan overestimates obstruction when the ray would pass above the head.
  function gap(a,b,t){
    const dx=b.x-a.x,dz=b.z-a.z;
    const u=Math.max(0,Math.min(1,((t.x-a.x)*dx+(t.z-a.z)*dz)/(dx*dx+dz*dz)));
    return hypot(a.x+u*dx-t.x,a.z+u*dz-t.z)-teacherRadius
  }
  for(const c of pair)for(const r of c.rooms.filter(o=>o.kind==='class')){
    const point=(x,y,z)=>c.map(r.x+x*cos(r.a)+z*sin(r.a),r.k*4.2+y,r.z-x*sin(r.a)+z*cos(r.a));
    const active=c.staff.filter(s=>s.room===r.no&&s.role==='班主任');
    assert.equal(active.length,1);
    const t=active[0],tag=c.name+' '+r.no,origin=point(0,0,0);
    const old=point(-.163,0,-r.d+1.549),left=point(-2.16,0,-r.d+1.419);
    const clear=p=>!solidAtFoot(p.x,p.z,p.y,teacherRadius,actorHeight,false)&&abs(supportAt(p.x,p.z,p.y,teacherRadius)-p.y)<.006;
    assert(clear(t)&&clear(left),tag+' 候选站位');
    assert(abs(origin.y-t.y)<.001,tag+' 楼层误差');
    const lectern=point(1.38+1.427/2,0,-r.d+1.419);
    const lecternGap=hypot(lectern.x-t.x,lectern.z-t.z)-teacherRadius;
    assert(lecternGap>.1&&lecternGap<.5,tag+' 应在讲台一侧，且身体不能接触讲台');
    const views=[];
    for(const z of [-2.851,-4.291,-5.731])for(const x of [-2.446,-1.167,1.167,2.446])
      views.push(point(x,.013+r.desk.seat+.672,z+.374));
    for(const x of [-3.02,-2.446,0,2.446,3.02])views.push(point(x,1.59,-1.62));
    let minGap=1e3,minRear=1e3,blockOld=0,blockLeft=0,unseen=0;
    for(const [i,eye] of views.entries()){
      let before=false,alternative=false;
      for(let h=0;h<=6;h++)for(let w=0;w<=16;w++){
        const target=point(3.46*(w/16-.5),1.927+1.11*(h/6-.5),-r.d+.446);
        const lateral=gap(eye,target,t);
        minGap=Math.min(minGap,lateral);
        if(i>=12)minRear=Math.min(minRear,lateral);
        before||=gap(eye,target,old)<0;
        alternative||=gap(eye,target,left)<0;
        if(lateral<0||!Interaction10.clear(eye.x,eye.y,eye.z,target.x,target.y,target.z,false))unseen++;
        sum.rays++
      }
      if(before)blockOld++;if(alternative)blockLeft++
    }
    assert.equal(unseen,0,tag+' 题面遮挡');
    assert(minGap>.13,tag+' 视线余量');
    // Include the obstruction of a full-size stationary body at the teacher's new post.
    state.peer={...t};
    for(const x of [-.35,0,.35]){
      stopMotion();Object.assign(P,point(x,0,-1.62));
      for(let j=1;j<=160;j++){
        const v=point(x,0,-1.62-(j<=80?j:160-j)*5.21/80);
        assert(traverseGround(v.x,v.z),tag+' 中轴行走');
        assert(hypot(P.x-t.x,P.z-t.z)>.39+.266,tag+' 师生碰撞')
      }
    }
    state.peer=null;
    sum.rooms++;sum.views+=views.length;sum.blocked+=unseen;
    sum.oldViewsBlocked+=blockOld;sum.leftViewsBlocked+=blockLeft;
    classes.push({site:c.id,no:r.no,teacher:[t.x,t.y,t.z].map(rounded),lecternGap:rounded(lecternGap),
      minRear:rounded(minRear),minAll:rounded(minGap),oldBlockedViews:blockOld,leftBlockedViews:blockLeft,unseen})
  }
  assert.equal(sum.rooms,16);assert.equal(sum.views,272);assert.equal(sum.rays,32368);
  return {sum,classes}
}
const report=new Function('THREE','assert','document','process',stage+'\n;return ('+test.toString()+')()')(THREE,assert,document,process);
console.log(JSON.stringify(report,null,2))
