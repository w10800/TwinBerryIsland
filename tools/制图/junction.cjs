// 岚谷路原始中心线是一段圆弧。实际路面在中部接入第三臂，
// 这里沿用游戏三个圆角各 14 段弦线构成的沥青边界。
'use strict';
const assert=require('node:assert/strict');
const {read:file,section:get,T}=require('./terrain.cjs');
const roads=file('roads9'),link=file('coastlink100'),data=require('./data/roads.json');
const route=data.main.find(r=>r.id==='west');
const result=new Function('route','T',`
 const {abs,min,max,hypot,sqrt}=Math;
 const clamp=(x,a,b)=>max(a,min(b,x)),L=(x,y,t)=>x+(y-x)*t;
 const S=(a,b,x)=>{let u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
 const noop=()=>{},group=noop,model=()=>({face:noop,pole:noop,end:noop}),plain={},slate={},surface={},brushed={},root={},R8={};
 const railBody=noop,Skins10={create:()=>noop};
 ${get(roads,' const routes=[]',' const hub=addLine(')}
 ${get(roads," const west=addLine('west'",' const gate9=')}
 const valleyCut=${Number(link.match(/const valleyCut=([0-9.]+)/)[1])},coastalLinks100=()=>({valleyCut});
 ${get(roads,' const gate9='," const east=addLine('east'")}
 const Roads9={byId};
 const span=(r,u)=>[r.x+u*r.u,r.h,r.z+u*r.v];
 ${get(link,' function valleyJunction(path,mouth){','    const tris=T.ShapeUtils.triangulateShape(outline.map')}
    const xy=p=>[p[0],p[2]];
    return {polygon:outline.map(xy),first:xy(west(0)),last:xy(south(0)),a:xy(leg(a,0,0)),b:xy(leg(b,0,0))}
 }
 const rows=route.section.map(([x,z,u,v])=>({x,z,u,v,h:1.686}));
 return {...valleyJunction({rows,n:rows.length-1,entry:{w:6.24,verge:6.456}},gate9),points:west.pts}
`)(route,T);
const prior=data.roads.find(q=>q.id==='west');
assert.equal(result.points.length,prior.points.length,'岚谷路测线长度已变化');
assert(result.points.every(([x,z],i)=>Math.hypot(x-prior.points[i][0],z-prior.points[i][1])<.00008));
const k=result.points.findIndex(([x,z])=>Math.hypot(x-result.b[0],z-result.b[1])<.00001);
assert(k>0,'岚谷路与测线的接点已变化');
module.exports={...result,inlet:[prior.points[0],result.a,result.first],outlet:[result.last,...prior.points.slice(k)]};
