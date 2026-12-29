'use strict'
const fs=require('node:fs'),path=require('node:path')
const {field}=require('./field.cjs')
const {F,supportAt}=field(),shots={}
function note(id,camAt,look,angle=54,minute=827){
 const fix=n=>+n.toFixed(5)
 const [x,y,z]=camAt,dx=look[0]-x,dz=look[2]-z
 shots[id]={camAt:camAt.map(fix),look:look.map(fix),angle,minute,
    pose:[x,z,Math.atan2(dx,-dz),Math.atan2(look[1]-y,Math.hypot(dx,dz)),supportAt(x,z,y,0)].map(fix)}
}
note('hero',[-3680.072,3.41,-36.177],[-3679.43,2.198,-33.225],61,830)
note('near',[-3680.414,2.938,-36.303],[-3681.872,2.608,-35.039],58)
note('stems',[-3680.147,2.34,-35.549],[-3681.834,2.339,-34.862],52)
note('edge',[-3680.414,2.938,-36.303],[-3681.872,2.27,-35.039],58)
for(const [id,t] of [['grain',827],['dusk',1090],['night',1160]])
 note(id,[-3681.08,2.595,-35.822],[-3681.906,2.048,-35.214],52,t)
note('reverse',[-3680.932,2.926,-33.67],[-3681.903,2.22,-35.499],54,930)
note('pool',[-3724.86,3.042,72.594],[-3727.703,2.187,70.681],63,797)
note('high',[-3591.7,87,68.4],[-3670.3,1.81,16],68,798)
note('far',[-3671.231,11.287,-17.482],[-3680.531,2.271,-35.525],44,798)
for(let [id,d,side] of [['drift',F.input.l+.41,-.651],['bridge',F.run.reduce((a,b)=>Math.abs(a.z-3.8)<Math.abs(b.z-3.8)?a:b).l,0]]){
 const b=F.at(F.run,d-1.331),t=F.at(F.run,d+.331),eye=F.edge(b,b.w*side*.779,.541),goal=F.edge(t,t.w*side,.196)
 note(id,eye,goal,69)
}
fs.writeFileSync(path.join(__dirname,'poses.json'),JSON.stringify(shots,null,2)+'\n')
