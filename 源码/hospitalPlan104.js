// 东西两翼各一座疏散梯。局部米制坐标；门、碰撞、楼层表与站点共享本表。
function HospitalPlan104(community){
 const entries=[
  ['门急诊与供应','分诊、药房、影像、观察与布草收发',
   '急诊诊察:consult 急诊分诊:triage 急诊处置:urgent 门诊大厅:lobby 门诊药房:rx 综合诊室:consult',
   '急诊影像:ct 影像读片:read 急诊检验:lab 病案库:files 洁净库:store 洗衣房:wash 收货间:dock 回收间:return',
   '留观室:double 入院登记:office 儿科门诊:child 备用轮椅:mobility'],
  ['影像与检验','影像报到、磁共振、检验、功能检查与专科',
   '磁共振室:ct 影像控制室:read 医技候诊:waiting 骨科诊室:consult 超声二室:echo',
   '数字摄影:dr 设备间:plant 检验室:lab 核收台:sample 标本转运:store 清洁库:store 工作间:office 更衣室:locker',
   '超声一室:echo 设备库:stock 影像报到:imaging 无障碍更衣:locker'],
  ['手术与监护','家属接待、术前等候、手术间与监护病区',
   '手术一室:theatre 手术二室:theatre 家属等候:waiting 监护一室:icu 监护二室:icu',
   '复苏湾:double 麻醉工作间:office 器械库:store 洁净供应:store 护理办公室:office 洁物库:store 设备库:stock 污物间:return',
   '术前准备:pre 交接间:office 护士站:nurse 医护更衣:locker'],
  ['临海住院部','护理服务、单床与双床病房、日光厅和陪护设施',
   '海星病房:single 海螺病房:double 住院日光厅:sun 珊瑚病房:double 海豚病房:single',
   '白帆病房:single 蓝湾病房:double 值班室:duty 护理工作间:office 配餐室:tea 洁物库:store 布草库:store 污物间:return',
   '探视会客室:family 护理记录:files 护士站:nurse 轮椅间:mobility']
 ];
 const local=[
  ['全科门诊与急症','家庭签约、急症接待、摄影检查与后勤收发',
   '急症诊察:consult 急症接待:triage 急症处置:urgent 邻里门厅:lobby 社区药房:rx 家庭诊室:consult',
   '急症摄影:dr 读片室:read 快检室:lab 健康档案:files 辅具库:stock 洗衣房:wash 收货间:dock 回收间:return',
   '短时观察:single 家医签约:office 儿童门诊:child 辅具借用:mobility'],
  ['康复与家庭中心','超声、社区检验、步行廊、生活训练和亲子空间',
   '步行训练:gym 生活训练:home 家庭候诊:waiting 亲子活动:play 家庭课堂:class',
   '运动训练:bike 职能作业:craft 检验室:lab 心电图室:echo 母婴室:mother 布草库:store 辅具工作间:stock 清洗间:wash',
   '社区超声:echo 随访室:office 检查报到:imaging 辅具借用:mobility'],
  ['照护与短住','小型护理单元、共享餐桌、家属会客和园艺活动',
   '柚花病房:single 金桔病房:double 邻里餐厅:dining 栀子病房:single 晴窗园艺:garden',
   '月桂病房:double 木棉病房:single 值班室:duty 护理工作间:office 备餐室:tea 洁物库:store 布草库:store 污物间:return',
   '家庭会客室:family 文书档案:files 护士站:nurse 辅具借用:mobility']
 ];
 return (community?local:entries).map(([name,description,south,north,core],k)=>{
  const rooms=[],stairs=[-24,24],lifts=[{x:-4,z:4.8,dir:1,name:'病床及客梯'},{x:14.4,z:-4.8,dir:-1,name:'物资梯'}];
  function add(v,l,r,t,b,dir=1,opening=2.26,openBack=false){
   const [title,type]=v.split(':'),number=(k+1)*100+rooms.length+1;
   rooms.push({title,type,number,l,r,t,b,dir,opening,openBack,x:(l+r)/2,z:(t+b)/2,
      door:dir>0?b:t,tag:type==='triage'?'emergency':type==='urgent'?'urgent':
      type==='lobby'?'start':type==='rx'?'pharmacy':type==='imaging'?'check':
      type==='nurse'&&k===(community?2:3)?'nurse':type==='dock'?'dock':
      k===0&&l===-27&&t===-18?'scan':k===0&&l===18.4?'clinic':
      k===0&&l===3?'supply':
      k===(community?2:3)&&t===9&&l===-27?'bed':null})
  }
  const front=k?[ -27,-18,-9,9,18,27 ]:[-27,-21.7,-16.3,-10.6,9.6,18.4,27];
  const back=[-27,-18.5,-11,-4,3,10,16.5,21.5,27];
  south.split(' ').forEach((v,i)=>add(v,front[i],front[i+1],9,18,-1,/lobby|sun|dining|waiting/.test(v)?front[i+1]-front[i]-.62:2.28));
  north.split(' ').forEach((v,i)=>add(v,back[i],back[i+1],-18,-9));
  const q=core.split(' ');
  add(q[0],-17.2,-10,-4.8,4.8,1,2.28,true);
  add('无障碍卫生间:wc',-10,-6,0,4.8,1,1.58);
  add('公共卫生间:wc',-10,-6,-4.8,0,-1,1.58);
  add(q[1],-6,-2,-4.8,0,-1,1.64);
  add(q[2],2,11.6,-4.8,4.8,1,/nurse|imaging/.test(q[2])?7.44:2.28,true);
  add(q[3],11.6,17.2,0,4.8,1,1.86);
  return {name,description,index:k,number:k+1,h:k*4.2,rooms,stairs,lifts}
 })
}
