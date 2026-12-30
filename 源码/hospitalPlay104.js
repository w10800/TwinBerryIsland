// Short local volunteer stories. Only the original island service may touch
// player resources. A companion sees the same stations with their own ticket.
function HospitalPlay104(name,community,floors,roof){
 const jobs=[
  ['门诊手记','挑一枚海岛贴纸，带着纸卡沿门诊顺序盖章。',['start','wait','clinic','check','pharmacy']],
  ['失物招领','帮急诊接待员把一把遗失的蓝伞送还主人。',['emergency','urgent','scan']],
  ['病区明信片','把窗边的明信片交给护士，再到病床梯旁投递。',['bed','nurse','post']],
  ['干净布草','把新到的棉被交给库管，再送到住院层。',['dock','supply','nurse']]
 ];
 const tasks={
  start:['问询挂号','1F　门诊大厅前台','选一枚纸卡贴纸'],
  wait:['候诊叫号','1F　大厅另一侧的叫号屏','和屏幕对上纸卡图案'],
  clinic:['诊室会面','1F　药房隔壁的'+(community?'家庭诊室':'综合诊室'),'把纸卡递给值班员'],
  check:['检查报到','2F　客梯旁的'+(community?'检查报到':'影像报到'),'拼好灯箱里的海岛风景片'],
  pharmacy:['药房柜台','1F　大厅旁的药房','领取印着小岛的纪念纸袋'],
  emergency:['接待处','1F　独立急症入口','登记蓝伞的失物编号'],
  urgent:['处置室','1F　急症入口与大厅之间','在雨伞架边找一张留言卡'],
  scan:['影像室','1F　沿急诊直廊走到后排最左端','用留言卡核对物主的伞柄图案'],
  bed:['临窗病房',floors.length+'F　前排左端的'+(community?'柚花病房':'海星病房'),'从窗前挑一张小岛明信片'],
  nurse:['护士站',floors.length+'F　病床及客梯旁','向值班员交接'],
  post:['病区邮袋',floors.length+'F　客梯左侧立柜','将明信片装入岛内邮袋'],
  dock:['收货间','1F　后门收货台','核对来货车上的布草颜色'],
  supply:['库房','1F　洗衣房左侧的'+(community?'辅具库':'洁净库'),'把棉被放到同色货位']
 };
 const tokens=['珊瑚','海星','白帆'],stickers=['桃红','湖蓝','叶绿'];
 const state={job:-1,step:0,choice:0,done:[],memo:''};
 function now(){return jobs[state.job]?.[2][state.step]}
 function next(){const k=now();return k?tasks[k][1]+' · '+tasks[k][0]:''}
 function guide(){
  const active=now();
  const rows=jobs.map(([title,note,keys],i)=>[title+(state.done.includes(i)?'  ✓':''),keys.map(k=>tasks[k][0]).join(' → '),()=>{
   if(state.job===i){toast(next(),4);return}
   const start=()=>{state.job=i;state.step=0;state.memo='';toast('第一站　'+next(),4)};
   if(active)Trips.pick('更换手记','重新开始这条路线，当前路线会从头开始。',[[title,note,start],['继续原路线',next(),()=>toast(next(),4)]]);
   else start()
  },state.job===i]);
  for(const f of floors)rows.push([f.number+'F　'+f.name,f.description,()=>directory(f)]);
  rows.push(['RF　'+roof.name,'在前廊搭乘客梯。花园步道不通物资梯。',()=>toast('客梯选 RF，出梯沿木色园路走。',4)]);
  Trips.pick(name,active?'下一站　'+next()+'　'+state.memo:'在院内探索，沿途收集小岛印章。手记只保留到本次离岛。',rows)
 }
 function directory(f){
  const rooms=f.rooms;
  Trips.pick(f.number+'F · '+f.name,'从正门向内看，入口这一侧是前排。两端走楼梯，中央乘客梯，后廊右侧为物资梯。',[
   ['前排　左 → 右',rooms.filter(r=>r.t===9).map(r=>r.number+' '+r.title).join(' / '),guide],
   ['中部　左 → 右',rooms.filter(r=>r.t!==9&&r.t!==-18).map(r=>r.number+' '+r.title).join(' / '),guide],
   ['后排　左 → 右',rooms.filter(r=>r.t===-18).map(r=>r.number+' '+r.title).join(' / '),guide],
   ['返回手记','查看下一站',guide]])
 }
 function complete(key){
  if(key!==now())return;
  state.step++;
  if(now()){toast('已盖章　下一站 '+next()+'　'+state.memo,5);return}
  const i=state.job;if(!state.done.includes(i))state.done.push(i);
  state.job=-1;state.step=0;state.memo='';
  Trips.pick('印章已收好 · '+jobs[i][0],['纸袋上多了一枚小岛邮戳。','蓝伞物归原主，门边的雨停了。','明信片随下一班船出发。','叠好的棉被已送到护士站。'][i]+'　院内手记 '+state.done.length+' / 4',[
    ['盖章合影','将眼前的景色拍进旅行相册',()=>Trips.snapshot(name+' · '+jobs[i][0])],
    ['继续探索','查看楼层与路线',guide]])
 }
 // An original three-panel souvenir, split before rotation. All input
 // goes through the normal sheet, so keyboard focus and touch stay local.
 function lightBox(onDone){
  const turn=community?[3,1,2]:[1,2,3],events={};
  const ink=community?'#395b50':'#24576c',sand=community?'#f1ba81':'#85c9cd';
  const scene='<rect width="300" height="100" fill="#f6e6bf"/>'+
    '<circle fill="#ee9866" cx="'+(community?218:65)+'" cy="27" r="19"/>'+
    '<path fill="'+sand+'" d="M0 54 Q40 24 93 52 T205 48 T300 36 V100 H0Z"/>'+
    '<path fill="'+ink+'" d="M0 67 Q38 46 85 56 T160 57 T246 50 T300 53 V100 H0Z"/>'+
    '<path fill="#fff6dc" d="M134 63 H168 L163 69 H140 Z M137 60 L151 22 V60 Z M155 60 V37 L165 60Z"/>'+
    '<path stroke="#fae9c2" fill="none" stroke-width="2" d="M4 81 C75 70 96 96 167 81 S250 88 296 77"/>';
  const panel=i=>'<svg width="100%" viewBox="'+i*100+' 0 100 100" style="display:block;transform:rotate('+90*turn[i]+'deg)">'+scene+'</svg>';
  const slots=turn.map((v,i)=>{
   const id='clinicPanel104_'+i;
   events[id]=()=>{turn[i]=(turn[i]+1)%4;$(id).innerHTML=panel(i);$('clinicResult104').textContent=turn.some(Boolean)?'让帆尖朝上，接上海浪':'画面接好了，收下明信片吧'};
   return '<button id="'+id+'" aria-label="将第'+(i+1)+'块顺时针旋转" style="padding:0;min-width:0;border:0;border-radius:4px;overflow:hidden;width:100%">'+panel(i)+'</button>'
  }).join('');
  events.clinicFinish104=()=>{
   if(turn.some(Boolean)){$('clinicResult104').textContent='还有画片没对齐，再转一转。';return}
   closeSheet();onDone()
  };
  Trips.menu('透光拼图 · '+(community?'橘色港湾':'白帆归岛'),
   '<p class="outingNote">点按画片，每次向右转四分之一圈。</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;background:'+ink+';padding:8px;border-radius:12px">'+slots+'</div>'+
   '<p id="clinicResult104" aria-live="polite">让帆尖朝上，接上海浪。</p><button class="principal" id="clinicFinish104">收好明信片</button>',events)
 }
 function task(key){
  if(!now()){
   const j=jobs.findIndex(r=>r[2][0]===key);
   if(j<0){guide();return}
   state.job=j;state.step=0
  }
  if(key!==now()){toast('请先去 '+next(),4);return}
  if(['start','emergency','bed','dock'].includes(key)){
   const list=key==='dock'?stickers:tokens;
   Trips.pick(tasks[key][0],tasks[key][2],list.map((txt,i)=>[txt,key==='dock'?'在收货单上贴好颜色':'记住这枚图案',()=>{
    state.choice=i;state.memo='记号　'+txt;complete(key)
   }]))
  }else if(key==='check'){lightBox(()=>complete(key))
  }else if(['wait','scan','supply'].includes(key)){
   const list=key==='supply'?stickers:tokens;
   Trips.pick(tasks[key][0],tasks[key][2]+'　'+state.memo,[2,0,1].map(i=>[list[i],'对一对卡片',()=>{
    if(i!==state.choice){toast('记号对不上，再看看卡片。',3);return}
    complete(key)
   }]))
  }else complete(key)
 }
 function seat(s,f){
  const w=f.toWorld(s.x,s.z);
  const a={kind:'rest9',title:name+' · 休息',pad:true,exit:{...P},buttons:[
   ['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(name)]]};
  a.tick=(dt,j)=>{a.pan+=j.h*dt;a.tilt=clamp(a.tilt+j.v*dt,-.94,1.12);Trips.status(name,'拖动环顾，按 E 起身')};
  a.lens=t=>Trips.camera(w.x,f.y+1.294+.006*Math.sin(t*1.83),w.z,s.yaw-f.angle+a.pan,-.052+a.tilt,62);
  Trips.begin(a)
 }
 function visit(f,action){
  const r=action.info,room=f.rooms.find(o=>o.number===action.room);
  if(r.kind==='lift'){
   const levels=r.which===1?[...floors,roof]:floors;
   const stops=levels.map(p=>p.lifts.find(l=>l.dir===r.which).stop);
   const title=r.which===1?'病床及客梯':'物资梯';
   Trips.pick(name+' · '+title,now()?'下一站　'+next():'选择目的楼层。',levels.map((p,i)=>[
    (p.tag||p.number+'F')+'　'+p.name,p.description,()=>Lift10.ride({id:f.id+'-'+r.which,title,stops,from:f.number,to:i+1,
     labels:levels.map(f=>f.tag||f.number+'F'),depth:1.733,half:1.163,clearance:6.4}),i===f.index]));
   return
  }
  if(r.kind==='roof'){
   Trips.pick(roof.name,'客梯在前廊中部。橙色检修线通向后方机组，木色路面通向休息椅。',[
    ['拍下屋顶花园','从当前视角收进相册',()=>Trips.snapshot(name+' · '+roof.name)],
    ['楼层导览','查看原有病区和门诊',guide]]);
   return
  }
  if(r.kind==='guide'){guide();return}
  if(r.kind==='seat'){seat(r,f);return}
  const key=r.key,rows=[],active=now(),first=jobs.find(o=>o[2][0]===key);
  if(key&&(!active&&first||key===active))rows.push([tasks[key][2],first?first[0]:'沿途手记 · 第 '+(state.step+1)+' 站',()=>task(key),true]);
  if(room&&['ct','dr'].includes(room.type))rows.push(['透光拼图','把三块海岛画片转正',()=>lightBox(()=>toast('明信片拼好了。',3))]);
  if(key==='wait')rows.push(['坐下候诊','静坐、拍照与环顾',()=>seat({x:room.x+3.4,z:room.z-1.035,yaw:0},f)]);
  if(['emergency','clinic','urgent','start','nurse','bed'].includes(key))rows.push(['休养服务','打开原有双莓医院服务',()=>Life9.service('hospital')]);
  if(key==='pharmacy')rows.push(['海棠药房','沿用岛上原有旅行补给',()=>Life9.service('pharmacy')]);
  if(room)rows.push(['拍下这一间','旅行相册 · '+room.number,()=>Trips.snapshot(name+' · '+room.title)]);
  rows.push(['院内导览与手记',active?'下一站　'+next():'查楼层，选一条志愿路线',guide]);
  Trips.pick((room?room.number+'　':'')+action.label,name+'　·　'+f.number+'F　'+f.name+(active?'　'+state.memo:''),rows)
 }
 return {guide,directory,visit,state,next}
}
