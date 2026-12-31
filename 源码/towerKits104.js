// Tidework. Public upper floor programmes in the existing regional towns.
// Coordinates are the surveyed shop basis, before the building's hand and yaw.
const TowerKits104=(()=>{
 'use strict';
 const {PI,sin,cos,min,max,abs,floor,hypot}=Math,tau=2*PI;
 const {oak,plain,brushed,travertine:stone,wool,luminous}=R8;
 const {walnut,bronze,linen,lamp,lowE,round,spin}=Finish10;
 const night=0x1b3743,iron=0x49616b,bronzeTint=0xbd9867,birch=0xc19a72,
    ivory=0xf5ecda,glow=0xffe1a8,salt=0xd5e1dc,lagoon=0x45838b,coral=0xbc6345,herb=0x59775e,S=[-1,1];
 const names=['筑湾设计院','渡云网络','归帆文创','邻里服务社','潮声报社','沿岸旅行社','清湾环境所','榕荫园林'];
 const departments=[
  ['建筑设计','日照分析','立面深化','街巷更新','材料选样','小型公建'],
  ['互联网研发','前端体验','机房运维','容量规划','客户端开发','质量验证'],
  ['文创设计','套色校样','包装打样','视觉识别','插画创作','纸艺装帧'],
  ['社区服务','街坊咨询','志愿联络','便民引导','邻里协商','社区文化'],
  ['新闻出版','图文采编','版面编辑','印前校对','播客制作','街头采访'],
  ['导游服务','线路策划','游客咨询','在地研学','步行导览','旅行手册'],
  ['环境监测','水体观察','样品分析','岸线调查','生态记录','现场仪器'],
  ['园林设计','苗圃养护','雨水花园','种植设计','灌溉试验','庭院工程']
 ];
 const focus=['调整遮阳板','接通交换机','校准套印','匹配办事门牌','编排一天的新闻','规划三站导览','校准水样观察镜','分配雨水'];
 const topics=['外窗遮阳','网口配线','双色版画','街坊问路','晨午晚版','步行路线','水样显微','屋顶灌溉'];
 const notes=[
   '海风把屋檐吹得很凉，西晒却仍会落在前台。请替接待员调好百叶，保留窗景。',
   '新展厅已经接好三条网线。按配线单校准端口，让演示屏、打印台与直播席各归其位。',
   '第二张色版有点偏，印出的帆影带了重边。对准两处定位十字，再压下一张样稿。',
   '前台正在更新邻里手册。对照街区的实际营业门牌，帮来访者找到要去的店。',
   '值班记者送来三份稿件。按采访时间排好晨、午、晚三栏，让今天的报纸赶上末班船。',
   '从本楼出发，串联三家店。用图上直线距离估算三段行程，试一条较短的路线。',
   '现场记录员送回一瓶水样。先校准镜筒和照明，再记录观察结果。这是训练样本。',
   '雨水槽装满后可以浇六份水。把屋顶的蓄水分给耐旱、喜湿和半荫三组苗床。'
 ];
 const paint=[0x507779,0x3b5c83,0xa05142,0x486b63,0x495970,0x267783,0x27706d,0x617752];
 const swatch=['#356469','#245483','#a44a35','#326450','#394b63','#166875','#19625f','#496841'];
 const towns={step:3,bay:0,aero:1,work:4,river:1,east:6,south:4,pier:5,arts:2,reef:6,grove:7,lake:5,jade:6,head:5,north:7,fruit:7,woods:6,riverbend:3,falls:2,garden:7,resort:5,sail:5,quiet:4,hearth:3,seaside:6,forest:7,red:2,lodge:0};
 // Vertical partnerships in the taller buildings. Door numbers are not
 // positions within a sorted list: arcades may have removed a neighbour.
 const houses={'bay/36':[0,2,5],'bay/52':[1,3],'aero/17':[1,6],'work/21':[0,1],'work/25':[4,2],'work/1':[3,5],
    'river/32':[1,0,6],'river/51':[4,3,2],'pier/13':[4,5],'pier/43':[6,7],'arts/10':[2,0],
    'jade/23':[7,6],'riverbend/10':[3],'falls/5':[2,4],'falls/28':[3,4,2],'sail/4':[5,6,1],'sail/17':[3,7],'red/26':[2,4]};
 const families=['会议室','项目工位','资料室'];
 const byBuilding=new WeakMap(),records=[],live=new Map(),limit=4;
 let rank=1,eye=null;
 const active=(b,k)=>byBuilding.get(b)?.get(k);
 const use=(b,k)=>{
   if(b.town.marine||!(k>0&&k<b.n))return false;
   const type=(b.variant+k-1)%7;
   return type===4||k>1&&b.n>=6&&type!==0&&!(k===b.n-1&&(type===1||type===5||type===6))
 };
 function create(b,k,series,ordinal,count){
    const q=b.town,n=series.length,group=min(n-1,floor(ordinal*n/count));
    const id=series[group],slot=ordinal-Math.ceil(group*count/n),part=departments[id][slot%6];
    const team=names[id],label=team+' · '+part;
    const variant=(b.code*13+b.no*3+k*7+q.index)%6;
    const sequence=[[0,1,2],[2,1,0],[1,0,2],[2,0,1],[1,2,0],[0,2,1]][variant];
    const bays=[[-1,3.923,8.046],[1,5.538,8.528],[1,-3.463,-.456]].map(([s,lo,hi],j)=>{
       const role=sequence[j];
       return {role,name:families[role],s,lo,hi,x:4.847*s,z:(hi+lo)/2,w:7.124,d:hi-lo}
    });
    const plan={b,k,id,key:'studio-'+q.key+'-'+b.no+'-'+(k+1),series:(b.variant+k-1)%7,
       variant,part,team,label,h:b.level[k],bays,actions:[],solids:[],task:focus[id],brief:notes[id],accent:paint[id]};
    const targets=[['lab',-7.213,2.521,focus[id]]];
    for(let {role,s,z} of bays)targets.push([['meet','desk','files'][role],2.129*s,z,[part+' · 参加例会',part+' · 打开工作站',part+' · 查看档案'][role]]);
    for(let [action,u,v,name]of targets){
       const t=b.at(u,v,plan.h);
       plan.actions.push({action,u,v,name,...t})
    }
    return plan
 }
 function install(b,existing){
   const keys=[];
   for(let k=1;k<b.n;k++)if(use(b,k))keys.push(k);
   if(!keys.length)return existing;
   const table=new Map();byBuilding.set(b,table);
   const q=b.town,sequence=houses[q.key+'/'+b.no]||[(towns[q.key]+b.kind+(b.code%5))%8];
   // Frontage still builds the host floor, shafts, tea seats, album and
   // cabinets. Only the large west exhibit envelope is replaced, per storey.
   for(let k=1;k<b.n;k++){
      const index=keys.indexOf(k);
      if(index<0){
         const [x,z,w,d,h,kind]=existing[0],p=b.at(x,z);
         block(p.x,p.z,w,d,b.a/rad,b.level[k],b.level[k]+h,kind);
         continue
      }
      const entry=create(b,k,sequence,index,keys.length);
      table.set(k,entry);records.push(entry);placeRoom(entry,null)
   }
   return existing.slice(1)
 }
 function placeRoom(rec,g){
   const {b,k,id,accent,series:kind,bays,variant,solids}=rec,h=rec.h;
   const body=(x,z,w,d,top,type='furnishing',bot=0,theta=0)=>{
      if(g)return;
      const p=b.at(x,z),row=[p.x,p.z,w,d,(b.a+b.hand*theta)/rad,h+bot,h+top,type];
      block(...row);solids.push([x,z,w,d,bot,top,type,theta])
   };
   // Three actual rooms along a central avenue. The door is the gap between
   // two physical jambs. No transparent collider ever spans the clear width.
   for(const bay of bays){
      const {s,lo,hi,x,z,w,d,role}=bay,t=.139,inner=1.285*s,outer=8.409*s;
      for(let v of [lo,hi])body(x,v,w+.106,t,3.349,'partition');
      body(outer,z,t,d,3.349,'partition');
      const l=d/2-.819;
      for(let a of S)body(inner,z+a*(.819+l/2),t,l,3.349,'partition');
      body(inner,z,.171,1.651,3.349,'partition',2.384);
      body(x,z,5.196,d-.309,3.407,'light',2.773);
      if(role===0){
         body(x,z,2.884,1.034,1.126,'table');
         for(let j of [-1,0,1])for(let a of S)body(x+j*.926,z+a*.874,.543,.561,.921,'seat');
         body(8.236*s,z,.296,2.396,2.594,'display',.74)
      }else if(role===1){
         for(let a of S){
            body(x+a*.881,z-.285,1.601,.838,.811,'desk');
            body(x+a*.881,z-.431,.736,.459,1.393,'display',.759);
            body(x+a*.881,z-.484,1.56,.486,1.067,'display',.809);
            body(x+a*.881,z+.534,.627,.643,1.172,'seat')
         }
         body(7.798*s,z,.794,1.264,1.345,'cabinet');
         body(x,z-d/2+.149,3.709,.217,2.721,'display',1.418)
      }else{
         body(x+.143*s,z,2.799,1.239,1.726,'table');
         body(8.064*s,z,.514,2.42,2.472,'cabinet')
      }
   }
   const stand=kind===2?[-5.054,.79,.964,3.588]:kind===4?[-5.496,.811,1.149,2.467]:
      kind===5?[-5.72,.952,1.042,3.866]:kind===6?[-5.543,1.058,1.068,2.589]:[-5.474,.912,1.042,2.319];
   const [gx,top,width,depth]=stand;
   body(gx,1.04,width,depth,top+([1,3].includes(kind)?.169:.018),'counter');
   body(-7.232,.469,1.986,1.386,.819,'table');
   body(-7.232,.469,1.962,1.313,2.344,'display',.814);
   body(-6.56,-2.582,4.028,.148,3.288,'partition');
   body(-7.117,-2.445,2.392,.134,3.211,'display',1.901);
   // Split the service opening and the walk-in lab entrance. The
   // historical retail top projects across the service opening on 32 levels.
   body(-4.313,-2.481,.139,.353,3.277,'partition');
   body(-4.313,-.708,.14,.29,3.277,'partition');
   body(-4.313,-1.579,.145,1.454,3.277,'partition',2.366);
   body(-4.313,3.162,.14,.842,3.277,'partition');
   body(-4.313,1.0895,.14,3.303,3.277,'partition',2.366);
   body(-6.572,.689,4.142,4.016,3.415,'light',2.635);
   body(-1.776,-1.624,.157,2.206,2.679,'partition');
   body(-1.776,-1.624,.454,2.331,.178,'partition');
   if(!g)return;
   const root=R8.group('工作区 · '+rec.team,g,0,0,0),model=R8.model(root,false),pieces=[],labels=[];
   root.scale.x=b.hand;
   const {panel:B,pole:P,disc:D,face:Q}=model;
   const shade=HarborStudio103.grounding(root);
   const shadow=(x,z,w,d,y=.019)=>shade(x,y,z,w*1.34+.138,d*1.4+.108);
   const deck=(x,y,z,w,d,h,r,c,m=walnut)=>round(model,x,y,z,w,d,h,r,c,m,3);
   const rail=(p,q,r=.02,c=bronzeTint,m=bronze,n=7)=>P(p,q,r,c,m,n);
   const piece=(key,x,y,z,yaw=0)=>pieces.push([key,x,y,z,yaw]);
   // Text sits on an unreflected sibling. Both facade hands read naturally.
   const print=(desc,x,y,z,w,d,yaw=0,tilt=0)=>labels.push({desc,x:x*b.hand,y,z,w,d,yaw:yaw*b.hand,tilt});
   const card=(type,x,y,z,w,d,a=0)=>{
      B(x,y,z,w+.046,d+.052,.051,bronzeTint,bronze,0,[0,a,0]);
      print(type,x+.028*sin(a),y,z+.028*cos(a),w,d,a)
   };
   function floorRug(x,z,w,d,tone){
      deck(x,.014,z,w,d,.007,.124,tone,linen);
      for(let s of S)B(x,.023,z+s*(d*.5-.092),w-.23,.003,.011,ivory,linen)
   }
   function shadeStrip(x,z,w,l,y,c=birch){
      B(x,y,z,w,.069,l,c,walnut);
      B(x,y-.041,z,w-.039,.016,l-.019,glow,lamp)
   }
   function roomWalls({x,z,s,lo,hi,w,d,role}){
      const inner=1.285*s,outer=8.409*s;
      const edge=role===2?birch:role===1?iron:accent;
      for(let a of S){
         const v=a===1?hi:lo,tint=role===2?0xa8c1b6:0x9abac6;
         B(x,.134,v,w,.242,.117,edge,walnut);
         B(x,3.127,v,w,.422,.131,edge,walnut);
         for(let n=-2;n<=2;n++){
            const X=x+1.419*n;
            const opaque=role===2&&(n*s>0||n===0&&a<0)||role===1&&n*s===2;
            B(X,1.586,v,1.404,2.68,opaque?.092:.027,opaque?(a>0?0xb4bfb4:accent):tint,opaque?linen:lowE);
            B(X-.71,1.58,v,.034,2.799,.09,iron,brushed);
            if(!opaque)for(let h of [1.07,1.187])B(X,h,v,1.414,.033,.036,ivory,linen)
         }
         B(x,2.886,v,w,.021,.101,glow,lamp);
         B(outer,1.672,v,.137,3.326,.134,birch,walnut);
         const l=d/2-.819,v1=z+a*(.819+l/2);
         B(inner,1.205,v1,.096,2.41,l,edge,linen);
         B(inner,2.813,v1,.107,1.045,l,edge,walnut);
         B(inner,1.209,z+a*.82,.129,2.402,.049,bronzeTint,bronze);
         B(inner-.067*s,1.194,z+a*.82,.016,2.265,.016,glow,lamp)
      }
      B(inner,2.873,z,.134,.945,1.693,edge,walnut);
      B(inner,2.41,z,.148,.048,1.677,bronzeTint,bronze);
      card('room'+role,inner-.076*s,2.735,z,1.351,.437,-s*PI/2);
      B(outer,1.668,z,.125,3.339,d,role===2?night:edge,role===0?linen:walnut);
      for(let n=-4;n<=4;n++)B(outer-.048*s,1.571,z+n*d*.103,.043,3.103,.029,bronzeTint,bronze);
      if(role===0){
         deck(x,3.165,z,4.741,1.777,.226,.637,ivory,stone);
         for(let n of S)P([x+n*1.076,3.205,z],[x+n*1.076,2.871,z],.013,iron,brushed,6);
         shadeStrip(x,z,2.964,.157,2.854,bronzeTint)
      }else{
         for(let j=-2;j<=2;j++){
            const X=x+j*1.001;
            B(X,3.183,z,.101,.259,d-.333,role===1?birch:iron,walnut);
            B(X,3.043,z,.05,.028,d-.509,glow,lamp)
         }
      }
      floorRug(x,z,6.953,d-.166,[0xb9bab1,0xaeb9be,0xccb89a][role])
   }
   function notebooks(x,y,z,first,n=3){
      for(let j=0;j<n;j++){
         const a=(j-1)*.079;
         B(x,y+.016+.037*j,z,.298,.032,.221,[first,ivory,iron][j%3],linen,0,[0,a,0]);
         B(x,y+.024+.037*j,z+.005,.283,.018,.218,ivory,plain,0,[0,a,0])
      }
   }
   function vessel(x,y,z,plant=false){
      spin(model,x,y,z,[[.066,0],[.091,.018],[.104,.15],[.098,.157],[.086,.155],[.079,.077]],plant?accent:ivory,plain,10);
      if(plant){
         for(let i=0;i<9;i++){
            const a=i*2.41+k*.3,u=cos(a),v=sin(a),H=y+.374+.173*sin(i*3.41);
            const p=[x,y+.096,z],q=[x+u*.157,H,z+v*.157];
            for(let s of S)Q(p,[x+.092*u+.054*s*v,H-.052,z+.092*v-.054*s*u],q,[x+.101*u,H-.069,z+.101*v],i%2?herb:0x719461,plain)
         }
      }else{
         D(x,y+.133,z,.084,.008,0x553727,plain,12);
         model.hoop(x+.099,y+.092,z,.039,.01,ivory,plain,'z',9)
      }
   }
   function projectTable(x,z,w,d,top,base){
      deck(x,top-.063,z,w,d,.063,.117,base===accent?ivory:birch,base===accent?stone:walnut);
      B(x,top-.091,z,w-.219,.066,d-.167,iron,brushed);
      for(let t of S){
         const U=x+t*(w*.5-.243);
         B(U,(top-.086)*.5,z,.108,top-.077,d-.271,base,walnut);
         B(U,.049,z,.212,.068,d-.194,night,brushed)
      }
      shadow(x,z,w,d,.025)
   }
   function conference({x,s,z}){
      const table=id===0||id===2||id===4?0:id===6||id===7?1:2;
      if(table===0)projectTable(x,z,2.881,1.03,.763,accent);
      else if(table===1){
         deck(x,.704,z,2.877,1.026,.059,.489,birch,walnut);
         deck(x,.661,z,2.713,.958,.046,.454,accent,walnut);
         for(let t of S){
            D(x+t*.859,.351,z,.151,.649,accent,brushed,16);
            D(x+t*.859,.056,z,.311,.064,iron,brushed,18);
            D(x+t*.859,.589,z,.164,.047,bronzeTint,bronze,16)
         }
         shadow(x,z,2.941,1.137,.026)
      }else{
         for(let j of S){
            const u=x+.72*j;
            deck(u,.698,z,1.429,1.027,.065,.167,ivory,stone);
            for(let a of S){
               P([u+.451*j,.059,z+a*.354],[u+.293*j,.703,z+a*.185],.033,iron,brushed,8);
               P([u-.451*j,.059,z+a*.354],[u-.293*j,.703,z+a*.185],.033,iron,brushed,8)
            }
            for(let t of S)B(u+t*.45,.049,z,.064,.061,.778,iron,brushed)
         }
         shadow(x,z,2.934,1.136,.026)
      }
      for(let a of S)for(let j=-1;j<=1;j++){
         const u=x+j*.926,v=z+a*.874;
         piece('Brief',u,.023,v,a<0?PI:0);shadow(u,v,.614,.654,.027);
         if(j===a&&[0,1,4,6].includes(id)){
            const V=z+a*.293;
            B(u,.779,V,.354,.027,.234,iron,brushed);
            B(u,.795,V,.321,.009,.138,night,plain);
            for(let k=-3;k<4;k++)B(u+k*.042,.801,V,.034,.006,.121,salt,plain);
            B(u,.901,V-a*.13,.354,.231,.019,iron,brushed,0,[-a*.156,0,0]);
            B(u,.903,V-a*.117,.328,.204,.009,accent,plain,0,[-a*.156,0,0]);
            for(let k=-1;k<=1;k++){
               B(u-.032,.913+k*.04,V-a*(.107+.006*k),.164+.061*(k===0),.011,.005,salt,plain)
            }
         }else if(j===0||j===a){
            notebooks(u,.764,z+.31*a,a>0?night:accent,1);
            rail([u+.157,.777,z+.238*a],[u+.201,.777,z+.388*a],.008,iron)
         }else D(u,.843,z+.21*a,.055,.157,0xb6d7d2,lowE,10)
      }
      B(x,.774,z,.484,.024,.13,night,brushed);
      for(let j of [-1,0,1])D(x+j*.077,.792,z,.017,.013,j===0?glow:accent,lamp,6);
      if(table===1)for(let i of S){
         const u=x+i*.465;
         D(u,.839,z,.067,.147,accent,stone,9);
         for(let j=0;j<5;j++){
            const t=j*2.41,a=u+.11*sin(t),v=z+.093*cos(t);
            Q([u,.87,z],[a-.031,.946,v],[a,1.047,v],[a+.031,.934,v],herb,plain)
         }
      }
      const U=8.254*s;
      B(U,1.685,z,.147,1.353,2.373,night,brushed);
      B(U-.069*s,2.369,z,.032,.029,2.248,bronzeTint,bronze);
      print('board',U-.076*s,1.685,z,2.258,1.263,-s*PI/2);
      B(U-.064*s,.936,z,.092,.073,.655,iron,brushed);
      P([U-.104*s,.938,z],[U-.146*s,.938,z],.017,0x6b979d,lowE,9)
   }
   function bench({x,z,s,d}){
      const v=z-.285,back=z-d/2;
      // Material library and clipped production proofs in the team's rear bay.
      B(x,2.038,back+.096,3.664,1.224,.058,variant%2?accent:birch,linen);
      for(let s of S)B(x,2.037+s*.614,back+.133,3.703,.042,.099,iron,brushed);
      B(x,2.611,back+.163,3.519,.032,.112,glow,lamp);
      for(let j=0;j<5;j++){
         const u=x+(j-2)*.671;
         if((j+id)%3===1){
            for(let a of S)for(let k of S){
               const X=u+a*.139;
               B(X,2.021+k*.192,back+.149,.236,.319,.041,[ivory,lagoon,birch,coral][(j+(k>0?1:0)+(a>0?2:0))%4],k===1?stone:walnut);
               B(X,2.159+k*.192,back+.181,.061,.038,.036,bronzeTint,bronze)
            }
         }else{
            B(u,2.04,back+.139,.539,.806,.024,ivory,linen);
            B(u,2.423,back+.168,.089,.071,.036,bronzeTint,bronze);
            for(let n=-2;n<=2;n++){
               const t=.0825*n;
               B(u+t,2.031,back+.158,.006,.491,.006,0xb6caca,plain);
               B(u,2.036+t,back+.16,.446,.006,.006,0xb6caca,plain);
               if(n<2){
                  const A=l=>[u+l*.083,2.034+.161*sin(l*1.369+j+id),back+.172];
                  rail(A(n),A(n+1),.008,n%2?coral:accent,plain,5)
               }
            }
            B(u-.086,1.731,back+.159,.262,.019,.008,night,plain)
         }
      }
      for(let j of S){
         const u=x+.881*j;
         piece('Desk',u,.022,v);
         piece('Task',u,.024,z+.534);
         shadow(u,v,1.602,.861,.025);
         shadow(u,z+.534,.758,.643,.028);
         print(j===s?'station':'map',u,1.174,v-.105,.679,.38);
         for(let i=0;i<5;i++){
            const a=i*tau*.2+.14;
            shade(u+.266*sin(a),.027,z+.534+.266*cos(a),.138,.117)
         }
      }
      const U=7.798*s;
      deck(U,.031,z,.741,1.253,.697,.079,night,walnut);
      for(let i=-1;i<=1;i++){
         B(U,.386,z+i*.384,.771,.567,.364,i===0?accent:birch,walnut);
         B(U-.394*s,.558,z+i*.384,.038,.029,.126,bronzeTint,bronze)
      }
      deck(U,.725,z,.787,1.256,.053,.073,ivory,stone);
      vessel(U,.779,z-.339,true);notebooks(U,.779,z+.273,accent);
      shadow(U,z,.849,1.361,.029)
   }
   function library({x,z,s}){
      const U=8.064*s;
      B(U,1.239,z,.446,2.448,2.403,night,walnut);
      for(let j=0;j<=5;j++){
         const y=.115+j*.448;
         B(U-.013*s,y,z,.476,.046,2.414,birch,walnut);
         if(j===5)continue;
         for(let t=0;t<12;t++){
            const v=z+(t-5.5)*.189,h=.219+.156*R8.hash(t+15*k,j+id);
            const c=[accent,iron,night,coral,birch,salt][(b.no+k+j+t)%6];
            B(U-.112*s,y+.024+h/2,v,.246,h,.174,c,linen);
            B(U-.24*s,y+.139,v,.019,.051,.106,ivory,plain);
            B(U-.249*s,y+.139,v,.009,.009,.067,night,plain)
         }
      }
      const t=x+.143*s;
      if(id===0||id===4){
         piece('Plotter',t,.024,z-.049);
         for(let j of S){
            const X=t+j*1.014;
            D(X,.329,z,.176,.613,iron,brushed,12);
            for(let k=0;k<5;k++){
               const a=tau*k/5,h=.763+.231*R8.hash(j,k+3);
               D(X+.099*cos(a),.135+h*.5,z+.099*sin(a),.051,h,k%2?ivory:birch,plain,8)
            }
         }
      }else{
         projectTable(t,z,2.794,1.219,.817,night);
         if(id===1){
            for(let j of S){
               const X=t+j*.672;
               B(X,1.171,z,.694,.702,.518,night,brushed);
               for(let n=0;n<7;n++){
                  B(X,.895+n*.092,z+.266,.651,.071,.032,iron,brushed);
                  for(let a of [-1,0,1])D(X+a*.076,.931+n*.092,z+.268,.011,.011,glow,lamp,6);
                  rail([X-.235,.9+n*.092,z+.284],[X-.235,.9+n*.092,z+.309],.012,n%2?coral:glow,lamp,5)
               }
               for(let i of [-1,0,1])model.hoop(X,1.003+i*.069,z+.266,.145,.012,coral,linen,'x',12)
            }
         }else if(id===2){
            for(let j=0;j<10;j++){
               const X=t+(j-4.5)*.231;
               P([X,.946,z-.282],[X,.946,z+.262],.113,[accent,iron,salt,herb,coral][j%5],linen,12);
               P([X,.946,z+.259],[X,.946,z+.276],.056,birch,walnut,9)
            }
         }else if(id===6){
            piece('Scope',t,.818,z);
            for(let s of S)for(let j=-1;j<=1;j++){
               const X=t+s*.888,v=z+j*.287;
               D(X,.968,v,.104,.297,0x74a7ae,lowE,12);D(X,.929,v,.087,.208,j?0x90b9a5:lagoon,plain,9);
               D(X,1.134,v,.118,.039,iron,brushed,10)
            }
         }else if(id===7){
            for(let n=-2;n<=2;n++)for(let j of S)vessel(t+n*.451,.822,z+j*.258,true)
         }else{
            for(let j=-2;j<=2;j++){
               const X=t+j*.45;
               B(X,.944,z-.113,.362,.278,.478,j%2?birch:accent,linen);
               B(X,1.081,z-.113,.381,.046,.486,night,brushed);
               B(X,.969,z+.131,.196,.072,.018,ivory,plain);
               B(X,.964,z+.142,.127,.011,.008,night,plain);
               notebooks(X,.821,z+.328,iron,1)
            }
         }
      }
      shadow(t,z,2.96,1.417,.025);
      card('archive',U-.253*s,2.219,z,1.559,.317,-s*PI/2)
   }
   // The original west sales plane and all its goods stay in place. The
   // former single oversized exhibit box now has two physical worktops.
   deck(gx,.018,1.04,width-.18,depth-.17,.097,.082,night,brushed);
   deck(gx,.112,1.04,width-.084,depth-.096,top-.178,.092,accent,walnut);
   deck(gx,top-.068,1.04,width,depth,.068,.09,ivory,stone);
   for(let n=-4;n<=4;n++)B(gx+width/2-.039,top*.532,1.04+n*depth*.089,.032,top-.279,.022,birch,walnut);
   card('counter',gx+width/2-.013,top*.56,1.04,1.154,.32,PI/2);
   if(kind===1||kind===3){
      notebooks(gx,top,1.547,accent);notebooks(gx,top,.489,birch,2);vessel(gx,top,1.055)
   }
   shadow(gx,1.04,width,depth);
   B(-6.56,1.646,-2.582,4.026,3.283,.146,accent,linen);
   for(let n of [-1,0,1])B(-6.56+n*1.239,1.568,-2.509,.038,3.056,.023,bronzeTint,bronze);
   B(-7.117,2.553,-2.45,2.388,1.293,.119,night,brushed);
   print('brief',-7.117,2.553,-2.387,2.292,1.201);
   for(let j=-5;j<=5;j++)B(-7.134+j*.203,.881,-2.485,.116,1.624,.042,j%3?birch:iron,walnut);
   B(-7.11,1.729,-2.493,2.31,.036,.077,glow,lamp);
   B(-4.313,2.819,-1.579,.14,.914,1.454,night,walnut);
   B(-4.309,2.393,-1.579,.152,.041,1.447,glow,lamp);
   // Rounded piers return into the rear wall and into the shop window.
   for(let [v,l]of [[-2.481,.353],[-.708,.29],[3.162,.842]]){
      B(-4.313,1.628,v,.044,3.216,l,0xadd6de,lowE);
      for(let h of [.154,1.339,3.135])B(-4.313,h,v,.139,h===1.339?.044:.197,l,iron,brushed);
      for(let s of S)B(-4.313,1.634,v+s*(l/2-.026),.116,3.269,.053,bronzeTint,bronze)
   }
   B(-4.313,2.816,1.0895,.132,.886,3.303,birch,walnut);
   card('title',-4.234,2.75,1.0895,1.955,.513,PI/2);
   shadeStrip(-6.468,1.61,3.179,.149,2.762,iron);
   for(let j of S)P([-6.468+j*1.23,2.796,1.61],[-6.468+j*1.23,3.404,1.61],.014,iron,brushed,6);
   // Index facing the lift. Reversing the mirrored host must never reverse the text.
   B(-1.776,1.352,-1.624,.148,2.652,2.206,night,walnut);
   B(-1.776,.103,-1.624,.451,.15,2.329,birch,walnut);
   print('index',-1.698,1.602,-1.624,1.938,1.196,PI/2);
   print('map',-1.854,1.602,-1.624,1.938,1.113,-PI/2);
   B(-1.701,2.364,-1.624,.046,.031,1.977,glow,lamp);
   for(let bay of bays){
      roomWalls(bay);
      [conference,bench,library][bay.role](bay)
   }
   const X=-7.232,Z=.469,H=.819;
   projectTable(X,Z,1.983,1.383,H,night);
   floorRug(X,1.04,2.33,3.997,0xbac0b8);
   const moving=instrument(rec,root,print,{deck,rail,B,D,P,Q,model,piece,X,Z,H});
   shade.end();model.end();
   const atlas=makeDisplay(rec,g,labels);
   return {atlas,moving,quality:OfficeObjects104.attach(root,pieces),root}
 }
 function instrument(rec,root,print,kit){
   const {deck,rail,B,D,P,Q,model,piece,X,Z,H}=kit;
   const sector=rec.id,accent=rec.accent,hand=rec.b.hand,parts=[];
   let cable=null;
   const rig=R8.group('可操作 · '+rec.task,root,X,H,Z);
   function mobile(tag,x,y,z,build){
      const g=R8.group(tag,rig,x,y,z),m=R8.model(g,false);
      build(m);m.end();parts.push(g);return g
   }
   const upright=(x,z,h,r,c)=>D(X+x,H+h/2,Z+z,r,h,c,brushed,10);
   if(sector===0){
      // Structural model: slab stacks on a common core, motorised louvers
      // in three vertical bays, sample trees below an open gallery.
      deck(X,H,Z,1.821,1.18,.093,.082,0xa5b59e,stone);
      B(X,H+.516,Z-.136,1.369,.824,.507,0x82acb5,lowE);
      for(let k=0;k<4;k++)B(X,H+.115+k*.277,Z-.136,1.528,.039,.638,ivory,stone);
      B(X-.435,H+.536,Z-.27,.241,.843,.282,accent,stone);
      for(let s of S){
         for(let u of S)P([X+s*.716,H+.115,Z-.11+u*.266],[X+s*.716,H+.963,Z-.11+u*.266],.022,night,brushed,6);
         upright(s*.661,.417,.26,.013,birch);
         model.bulb(X+s*.661,H+.267,Z+.417,.077,.121,.077,herb,plain)
      }
      for(let n=0;n<3;n++){
         const u=X+hand*(n-1)*.453;
         B(u,H+.54,Z+.211,.436,.774,.037,lagoon,plain);
         B(u,H+.976,Z+.305,.081,.049,.279,bronzeTint,bronze);
         mobile('模型 · 遮阳叶片 '+(n+1),hand*(n-1)*.453,.542,.393,m=>{
            for(let k=-1;k<=1;k++){
               // Hinges run vertically; each blade changes its azimuth
               // about the model's own pivot rather than morphing a plane.
               m.panel(0,.262*k,0,.271,.219,.037,n===1?birch:ivory,walnut)
            }
            m.pole([0,-.451,0],[0,.443,0],.011,bronzeTint,bronze,7)
         });
         D(u,H+.114,Z+.532,.038,.041,iron,brushed,8)
      }
   }else if(sector===1){
      // Open network training chassis with three independent crossbars.
      // Refit the cable chain on change only, keeping both ends in their
      // physical sockets. One instance buffer carries all three patch cords.
      const count=14,mesh=new T.InstancedMesh(new T.CylinderGeometry(.011,.011,1,6),brushed,count*3);
      mesh.name='跳线 · 端口连接';mesh.receiveShadow=true;rig.add(mesh);
      cable=(v,sel)=>{
         const axis=new V(0,1,0),mat=new T.Matrix4(),rot=new T.Quaternion();
         for(let j=0;j<3;j++){
            const y=.267+j*.31,x=(v[j]-1)*.414*hand,start=-.552*hand;
            const path=new T.CatmullRomCurve3([new V(start,y,.147),new V(start,y-.06,.27),
               new V((start+x)/2,y-.156,.344),new V(x+.019*hand,y-.092,.296),new V(x+.014,y-.055+(sel===j?.019:0),.234)]);
            const tint=new T.Color([coral,0x66c4b6,0xe6b451][j]);
            for(let k=0;k<count;k++){
               const p=path.getPoint(k/count),q=path.getPoint((k+1)/count),vec=q.clone().sub(p),len=vec.length();
               mat.compose(p.lerp(q,.5),rot.setFromUnitVectors(axis,vec.normalize()),new V(1,len+.003,1));
               mesh.setMatrixAt(j*count+k,mat);mesh.setColorAt(j*count+k,tint)
            }
         }
         mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere()
      };
      deck(X,H,Z,1.637,1.043,.072,.051,iron,brushed);
      B(X,H+.579,Z-.257,1.456,.986,.089,night,brushed);
      for(let s of S){
         B(X+s*.766,H+.606,Z-.048,.067,1.093,.729,iron,brushed);
         for(let k=0;k<9;k++)B(X+s*.765,H+.179+k*.105,Z+.319,.023,.033,.017,bronzeTint,bronze)
      }
      B(X,H+1.129,Z-.056,1.61,.054,.737,night,brushed);
      for(let j of [-1,0,1]){
         const u=X+hand*j*.414;
         B(u,H+.123,Z+.274,.356,.087,.018,iron,brushed);
         for(let k=0;k<3;k++)B(u+(k-1)*.063,H+.124,Z+.289,.042,.028,.017,k<=j+1?glow:night,k<=j+1?lamp:plain)
      }
      for(let j=0;j<3;j++){
         const y=.267+j*.31;
         B(X,H+y,Z-.095,1.473,.237,.296,0x657780,brushed);
         for(let k=-4;k<=4;k++){
            const x=X+k*.139;
            B(x,H+y+.02,Z+.067,.094,.089,.044,night,brushed);
            B(x,H+y+.087,Z+.069,.037,.016,.028,glow,lamp)
         }
         const tone=[coral,0x66c4b6,0xe6b451][j];
         B(X-.552*hand,H+y,Z+.121,.073,.081,.104,tone,plain);
         for(let n=-1;n<=1;n++){
            const X0=X+n*.414;
            B(X0,H+y-.066,Z+.081,.134,.022,.021,n<0?coral:n===0?lagoon:bronzeTint,bronze)
         }
         mobile('跳线 · '+(3-j),0,y,.118,m=>{
            m.panel(0,0,0,.111,.115,.103,tone,plain);
            m.pole([0,.027,.052],[.014,-.055,.116],.015,tone,plain,8);
            m.panel(0,.013,.053,.062,.027,.016,ivory,lamp)
         })
      }
   }else if(sector===2){
      piece('Press',X,H,Z-.069);
      for(let j of S){
         const U=X+j*.697;
         for(let k=0;k<3;k++){
            const c=[accent,herb,bronzeTint][(k+(j===1?1:0))%3];
            D(U,H+.12,Z+(k-1)*.321,.117,.237,c,plain,12);
            D(U,H+.248,Z+(k-1)*.321,.123,.019,iron,bronze,12)
         }
      }
      deck(X,H,Z+.438,.874,.288,.035,.014,ivory,stone);
      for(let j of [-1,0,1])B(X+j*.193,H+.037,Z+.438,.108,.004,.139,lagoon,linen,0,[0,.496,0]);
      mobile('第二版 · 朱砂',0,.043,.438,m=>{
         for(let j of [-1,0,1])m.panel(j*.193,0,0,.027,.007,.102,coral,walnut,0,[0,.496,0])
      });
      mobile('压印手柄',.395,.244,-.069,m=>{
         m.pole([0,0,0],[0,0,.257],.015,iron,brushed,8);
         m.pole([0,0,.257],[.114,0,.257],.024,birch,walnut,8)
      })
   }else if(sector===3){
      // Neighbourhood welcome desk and motorised service-number prism.
      deck(X,H,Z,1.549,.826,.053,.109,accent,walnut);
      for(let j=-1;j<=1;j++){
         const u=hand*.474*j;
         deck(X+u,H+.053,Z,.424,.519,.201,.032,0xe8d9b6,stone);
         B(X+u,H+.444,Z-.089,.369,.389,.284,ivory,stone);
         B(X+u,H+.514,Z+.064,.281,.172,.018,lagoon,lowE);
         B(X+u,H+.659,Z-.019,.413,.048,.427,j===0?iron:accent,walnut);
         for(let s of S)B(X+u+s*.159,H+.446,Z+.121,.024,.409,.03,bronzeTint,bronze);
         B(X+u,H+.372,Z+.079,.128,.229,.037,night,walnut);
         for(let s of S)B(X+u+s*.106,H+.494,Z+.078,.061,.081,.024,j===0?0x77ad9e:lagoon,lowE);
         B(X+u,H+.591,Z+.103,.328,.042,.179,j===0?herb:coral,linen);
         for(let n=-1;n<=1;n++)B(X+u+n*.103,H+.565,Z+.191,.043,.052,.017,ivory,linen)
      }
      mobile('接待 · 指示牌',0,.106,.36,m=>{
         m.panel(0,0,0,.256,.072,.112,coral,bronze);
         m.panel(0,.042,0,.209,.016,.083,glow,lamp)
      });
      print('queue',X,H+.158,Z+.268,1.291,.144)
   }else if(sector===4){
      piece('Mic',X-.673,H,Z+.192);
      D(X-.673,H+.294,Z-.21,.026,.583,iron,brushed,9);
      B(X-.673,H+.551,Z-.151,.237,.126,.141,coral,linen);
      B(X-.673,H+.552,Z-.073,.173,.048,.016,glow,lamp);
      deck(X+.204,H,Z,1.232,.754,.114,.052,night,walnut);
      for(let i=0;i<3;i++){
         mobile('报版 · '+(i+1),.203+.418*(i-1)*hand,.516,-.039,m=>{
            m.panel(0,0,0,.379,.797,.08,[0xc88f4b,lagoon,0x31415b][i],linen);
            m.panel(0,.044,.047,.345,.619,.019,ivory,linen);
            m.disc(0,.441,0,.041,.083,bronzeTint,bronze,9)
         });
         print('proof'+i,X+.203+.418*(i-1)*hand,H+.559,Z+.021,.341,.617)
      }
   }else if(sector===5){
      // Physical route pins flank a printed survey using actual shop
      // entrance positions. No invented connection to the routing system.
      deck(X,H,Z,1.813,1.079,.071,.031,birch,walnut);
      print('map',X,H+.076,Z,1.687,.986,0,-PI/2);
      for(let s of S)B(X+s*.86,H+.093,Z,.031,.057,1.04,bronzeTint,bronze);
      for(let k=0;k<3;k++)mobile('站序 · '+(k+1),0,.149,.54,m=>{
         const tone=[coral,lagoon,herb][k];
         m.disc(0,0,0,.091,.167,tone,brushed,10);
         m.disc(0,.151,0,.013,.159,bronzeTint,bronze,6);
         m.panel(.083,.204,0,.157,.092,.019,tone,linen)
      })
   }else if(sector===6){
      piece('Scope',X,H,Z+.224);
      for(let j of S){
         B(X+j*.593,H+.117,Z,.317,.237,.931,iron,brushed);
         for(let k=-1;k<=1;k++){
            const U=X+j*.593,v=Z+k*.268;
            D(U,H+.423,v,.096,.373,0xb0d5db,lowE,12);
            D(U,H+.324,v,.076,.176+.042*cos(j+k),k===0?lagoon:0x809f79,plain,10);
            D(U,H+.632,v,.107,.046,night,brushed,12)
         }
      }
      mobile('显微观察 · 细调',0,.271,.293,m=>{
         m.panel(0,0,0,.168,.027,.077,0x88c9ce,lowE);
         m.disc(0,.018,0,.022,.011,herb,plain,10)
      });
      mobile('照明 · 强度',0,.116,.301,m=>m.disc(0,0,0,.056,.017,glow,lamp,12))
   }else{
      for(let n=0;n<3;n++){
         const x=hand*(n-1)*.549;
         deck(X+x,H,Z,.498,.882,.249,.068,0xbd7e54,stone);
         B(X+x,H+.251,Z,.423,.014,.789,0x655444,stone);
         for(let k=0;k<6;k++){
            const v=Z-.327+(k%3)*.298,u=X+x+(k<3?-.109:.116),h=H+.239;
            for(let j=0;j<6;j++){
               const t=j*2.4+n,L=.147+.112*sin(t+2*j)+n*.091;
               const u1=u+cos(t)*.124,v1=v+sin(t)*.127;
               Q([u,h,v],[u1-.062*sin(t),h+.098,v1+.062*cos(t)],[u1,h+L,v1],[u1+.057*sin(t),h+.098,v1-.057*cos(t)],j%2?herb:0x719e73,plain)
            }
         }
         upright(x,-.482,.686,.023,iron);
         rail([X+x,H+.667,Z-.482],[X+x,H+.667,Z-.229],.018,iron);
         D(X+x,H+.653,Z-.229,.074,.032,iron,brushed,10);
         mobile('苗床刻度 '+(n+1),x,.096,.461,m=>m.panel(0,0,0,.317,.044,.062,0x5fbccc,lamp))
      }
   }
   return function apply(d){
      const {v,sel}=d;
      if(sector===0)parts.forEach((g,j)=>g.rotation.y=v[j]*PI/10);
      if(sector===1){parts.forEach((g,j)=>g.position.x=hand*(v[j]-1)*.414);cable(v,sel)}
      if(sector===2){parts[0].position.x=hand*v[0]*.042;parts[0].position.z=.438+v[1]*.028;parts[1].rotation.x=d.done?-.816:0}
      if(sector===3)parts[0].position.x=hand*(sel-1)*.474;
      if(sector===4)parts.forEach((g,j)=>g.position.x=.203+(v.indexOf(j)-1)*.418*hand);
      if(sector===5)parts.forEach((g,j)=>g.position.x=hand*(v.indexOf(j)-1)*.533);
      if(sector===6){parts[0].position.x=(v[0]-3)*.026;parts[1].scale.x=parts[1].scale.z=.421+v[1]*.153}
      if(sector===7)parts.forEach((g,j)=>{g.scale.y=1+v[j]*.687;g.position.y=.06+.015*v[j]});
      if((sector===0||sector===1||sector===7))parts.forEach((g,j)=>g.position.y=(sector===0?.542:sector===1?.267+j*.31:.06+.015*v[j])+(j===sel?.019:0))
   }
 }
 // Desk orders and maps are local to this floor; they neither write save
 // values nor reserve an NPC. An action always uses the selected address.
 function assignment(r){
    const {b,id,k}=r,q=b.town,seed=(b.code*13+k*19+q.index*23)%127;
    const sites=q.buildings.filter(o=>o!==b).map(o=>({x:o.entry.x,z:o.entry.z,no:o.no,name:o.name,dist:hypot(o.x-b.x,o.z-b.z)})).sort((a,b)=>a.dist-b.dist);
    const origin={x:b.entry.x,z:b.entry.z,no:b.no,name:b.name};
    const sites3=sites.slice(0,3);
    if(sites3.length<3)sites3.push({x:q.x+24.926,z:q.z+24.386,no:0,name:'街区导览'});
    while(sites3.length<3)sites3.push(origin);
    const route=order=>{
       let points=[origin,...order.map(i=>sites3[i])];
       return Math.round(points.slice(1).reduce((sum,p,i)=>sum+hypot(p.x-points[i].x,p.z-points[i].z),0))
    };
    const orders=[[0,1,2],[1,0,2],[2,0,1],[2,1,0],[1,2,0],[0,2,1]].sort((a,b)=>route(a)-route(b));
    const levels=[seed%4,1+seed%4,(seed+2)%5],humidity=[1,2,3].map((_,j)=>(j+seed)%3+1);
    const want=[levels,orders[seed%6],[0,0],[seed%3],[0,1,2],orders[0],[1+seed%5,2+seed%4],humidity][id];
    const initial=[levels.map(n=>(n+2)%5),want.map(n=>(n+1)%3),[2,-1],[0],[1,2,0],orders[5],[6,0],[2,2,2]][id];
    let state={sel:id===3?(seed+1)%3:0,v:initial.slice(),done:false,tries:0,event:'',tab:0,flag:false};
    const address=j=>sites3[j].no?sites3[j].no+' 号':'导览处';
    const label=j=>['晨间','午后','夜间'][j];
    const swap=(i,j)=>{const v=state.v;[v[i],v[j]]=[v[j],v[i]]};
    const rotate=()=>state.v.push(state.v.shift());
    function change(code){
       const d=state,v=d.v;
       if(code==='R'){
          d.sel=id===3?(seed+1)%3:0;d.done=false;d.v=initial.slice();d.event='已恢复初始状态';d.flag=false;d.tries=0;return
       }
       if(d.done)return;
       if(code==='ok'){
          d.tries++;
          const grade=id===3?Number(d.sel===want[0]):id===5?Number(route(v)===route(want)):want.filter((x,i)=>v[i]===x).length;
          d.done=grade===(id===3||id===5?1:want.length);
          d.event=d.done?['遮阳方案通过','三个端口已接通','两色十字已合拢','已核对到 '+address(d.sel),'今日三栏已排好','测算通过 · '+(id===5?route(v):0)+' 米','样本观察完成','三组苗床配水完成'][id]:
             ['已经对齐 '+grade+' 组','匹配 '+grade+' / 3 个端口','仍有套色偏差','门牌不匹配，请比对目录','已就位 '+grade+' / 3 栏','再缩短 '+(id===5?route(v)-route(want):0)+' 米','还有 '+(2-grade)+' 项待校准','已有 '+grade+' 组达标'][id];
          return
       }
       d.event='';
       if(id===0||id===1){
          if(code==='Q')d.sel=(d.sel+1)%3;
          else v[d.sel]=(v[d.sel]+1)%(id===0?5:3)
       }else if(id===2){
          const t=+(code==='C');v[t]=v[t]===2?-2:v[t]+1
       }else if(id===3)d.sel=(d.sel+(code==='Q'?1:2))%3;
       else if(id===4)code==='Q'?swap(0,1):swap(1,2);
       else if(id===5)code==='Q'?rotate():swap(0,1);
       else if(id===6){const t=+(code==='C');v[t]=(v[t]+1)%7}
       else if(code==='Q')d.sel=(d.sel+1)%3;
       else if(v[d.sel]){v[d.sel]--;v[(d.sel+1)%3]++}
    }
    function caption(){
       const {v,sel}=state;
       const stamp=(values,fn=String)=>values.map((x,i)=>(sel===i?'> ':'')+fn(x)).join('   ');
       switch(id){
        case 0:return ['目标角度　'+want.map(v=>v*18+'°').join('   '),stamp(v,n=>n*18+'°')];
        case 1:return ['下、中、上排　'+want.map(j=>'ABC'[j]).join('   /   '),stamp(v,j=>'ABC'[j])];
        case 2:return ['让左右和上下偏差都归零','水平 '+v[0]+' 格   ·   垂直 '+v[1]+' 格'];
        case 3:return ['来访者要去 '+sites3[want[0]].name,'已选 '+address(sel)+' · '+sites3[sel].name];
        case 4:return ['按晨间、午后、夜间排序',v.map(label).join('  /  ')];
        case 5:return ['从本楼出发，三段直线合计 '+route(v)+' 米',v.map(address).join(' → ')];
        case 6:return ['参考镜位 '+want[0]+'　·　照明 '+want[1],'当前镜位 '+v[0]+'　·　照明 '+v[1]];
        default:return ['用水份数　'+want.join('   /   '),stamp(v,n=>n+' 份')]
       }
    }
    return {sites:sites3,origin,route,want,change,caption,state,address,
       keys:[['选百叶','转 18°'],['选排','换端口'],['调水平','调垂直'],['下一处','上一处'],['换左中','换中右'],['轮换顺序','换前两站'],['调镜位','调照明'],['选苗床','匀给下一床']][id]}
 }
 function makeDisplay(rec,g,signs){
    // One room atlas binds every label, live workstation and meeting board.
    // UV islands are inset from their neighbours, even on the low tier.
    const slots={board:[0,0,512,288],map:[512,0,512,288],brief:[0,288,512,288],station:[512,288,512,288],
       index:[0,576,512,315],room0:[512,576,256,82],room1:[768,576,256,82],room2:[512,658,256,82],archive:[768,658,256,82],
       counter:[512,740,256,72],title:[512,812,512,132],queue:[0,891,512,58],proof0:[768,740,76,70],proof1:[852,740,76,70],proof2:[936,740,76,70]};
    const {b,id,part,team,k}=rec,city=b.town,accent=swatch[id],light='#f6f2e7',cream='#f8dfad',blue='#163747';
    const paper=R8.canvasTexture(1024,1024,()=>{},'潮间 · '+rec.key),p=paper.image.getContext('2d');
    const mat=new T.MeshBasicMaterial({map:paper});mat.name='内照字与显示面 · '+rec.key;mat.userData.local104=true;
    const pos=[],uv=[],ix=[];
    for(const {desc,x,y,z,w,d,yaw,tilt}of signs){
       const [u,v,W,H]=slots[desc],m=new T.Euler(tilt,yaw,0,'YXZ'),start=pos.length/3;
       for(let [a,t] of [[0,0],[1,0],[1,1],[0,1]]){
          const q=new V((a-.5)*w,(t-.5)*d,0).applyEuler(m);
          pos.push(q.x+x,q.y+y,q.z+z);
          uv.push((u+2+a*(W-4))/1024,1-(v+2+(1-t)*(H-4))/1024)
       }
       ix.push(start,start+1,start+2,start,start+2,start+3)
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
    R8.draw(g,geo,mat,'办公室 · 操作面板',false);
    const fill=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{p.beginPath();p.arc(x,y,r,0,tau);p.fillStyle=c;p.fill()};
    const words=(s,x,y,n,c=blue,w=462,align='left')=>{
       p.textAlign=align;p.fillStyle=c;p.font='600 '+n+'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif';p.fillText(s,x,y,w)
    };
    const line=(x,y,u,v,c,w=2)=>{p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.strokeStyle=c;p.lineWidth=w;p.stroke()};
    function draw(job){
       const d=job.state,cap=job.caption(),ton=d.done?'#387a62':accent;
       function tile(slot,bg,draw){
          const [x,y,w,h]=slots[slot];p.save();p.translate(x,y);p.beginPath();p.rect(0,0,w,h);p.clip();fill(0,0,w,h,bg);draw(w,h);p.restore()
       }
       const way=city.name+'  /  '+b.no+' 号  /  '+(k+1)+'F';
       function symbol(){
          p.save();p.translate(433,66);
          if(id===0){
             for(let j=-1;j<=1;j++){
                fill(j*24-11,-25,22,55,cream);
                for(let v=-1;v<=1;v++)fill(j*24-8,v*14-4,16,9,accent)
             }
          }else if(id===1){
             for(let j=0;j<3;j++){
                const a=-20+j*20,b=-20+d.v[j]*20;
                line(-33,a,33,b,cream,2.6);dot(-33,a,5,light);dot(33,b,5,light)
             }
          }else if(id===2){
             dot(-13,-6,22,'#f0c654');dot(8,-6,22,'#7abdc1');dot(0,9,17,'#d97972');
             line(-29,0,29,0,cream);line(0,-29,0,29,cream)
          }else if(id===3){
             for(let j=-1;j<=1;j++){fill(21*j-8,-11,15,29,light);line(j*21-5,-4,j*21+4,-4,accent,4)}
             line(-35,-14,35,-14,cream,6);line(-35,19,35,19,cream,4)
          }else if(id===4){
             fill(-28,-29,56,58,light);fill(-22,-20,44,8,accent);fill(-22,-7,18,24,accent);
             for(let j=-1;j<=3;j++)line(2,5*j,22,5*j,accent)
          }else if(id===5){
             let old=[-27,-17];for(let n of d.v){const xy=[-19+21*n,n%2?-24:19];line(...old,...xy,cream,3);dot(...xy,5,light);old=xy}
          }else if(id===6){
             dot(0,0,29,light);dot(0,0,26,accent);
             for(let k=0;k<8;k++)dot(15*sin(k),15*cos(k),2+k%3,cream)
          }else for(let k=-1;k<=1;k++){
             line(k*22,25,k*22,-13,cream);dot(k*22,-8,9,light);dot(k*22,-18,5,cream)
          }
          p.restore()
       }
       for(let [i,key]of ['room0','room1','room2','archive','counter','title','queue'].entries()){
          tile(key,i===5?blue:ton,(w,h)=>{
             const v=[families[0],families[1],families[2],part+'  /  案卷',[null,'画册索引','材料选购','试用相机','随行设备','手作茶点','花房陈列'][rec.series],team,job.sites.map(a=>a.no?a.no+' 号':'导览处').join('　 ／　 ')][i];
             words(v,w/2,h*(i===5?.55:.668),i===5?54:h*.473,light,w-22,'center');
             if(i===5)words(way+'    '+part,w/2,111,23,cream,w-16,'center')
          })
       }
       tile('index',blue,()=>{
          words(way,24,45,23,cream);words(team,22,106,48,light);
          words(part+'   /   '+topics[id],23,147,25,cream);
          for(let [j,a]of rec.bays.entries()){
             const v=a.z<0?'梯前':a.s*b.hand<0?'左侧':'右侧';
             words(v+'    '+a.name,24,191+41*j,25,light);
             line(253,179+j*41,479,179+j*41,ton,8)
          }
          words('操作台在'+(b.hand>0?'左':'右')+'侧展柜内',482,299,20,cream,246,'right')
       });
       if(id===4)for(let j=0;j<3;j++)tile('proof'+j,light,()=>{
          const col=d.v[j];
          fill(5,17,66,24,['#f5c887','#82a6b2','#304457'][col]);
          dot(18+19*col,col===1?23:32,6,col===2?'#d8e7df':'#fff3b7');
          for(let n=0;n<8;n++)fill(6+n*8,39-3*(n%3),7,3+3*(n%3),blue);
          words(['07:00','13:00','19:00'][col],37,14,11,blue,63,'center');
          for(let k=0;k<6;k++)for(let n of [0,1])fill(6+n*34,46+3.5*k,26+(n+k)%4,1.5,blue)
       });
       tile('brief',light,()=>{
          fill(0,0,512,58,ton);words(topics[id]+'   ·   第 '+(d.tries+1)+' 次',24,39,25,light);
          words(cap[0],23,106,25,blue);words(cap[1],22,165,36,ton);
          words(d.event||('Q '+job.keys[0]+'    C '+job.keys[1]),23,219,22,blue);
          fill(23,243,466,3,ton);words(d.done?'完成　/　R 再试':'空格提交　/　R 重置',23,273,19,blue)
       });
       tile('station','#edf1eb',()=>{
          fill(0,0,512,51,blue);words(way,19,36,21,cream);
          words(part+'   ·   '+['今日委托','工作记录','周边门牌'][d.tab],20,93,31,ton);
          const rows=d.tab===0?[team,focus[id],notes[id]]:d.tab===1?[cap[0],cap[1],d.event||(d.flag?'已列入例会 · 等待提交':'操作台等待提交')]:job.sites.map((a,j)=>job.address(j)+'  '+a.name);
          rows.forEach((v,j)=>{
             const y=135+52*j;fill(18,y-23,9,26,j===2?'#ca8049':ton);
             if(v.length>22){
                words(v.slice(0,22),39,y-4,19,blue,453);words(v.slice(22),39,y+24,19,blue,453)
             }else words(v,39,y,22,blue,449)
          })
       });
       tile('board',ton,()=>{
          words(team+'    /    '+part,24,41,24,cream);
          const heading=[focus[id],d.done?'确认交付':'工作进度',city.name+' · 周边服务'][d.tab];
          words(heading,21,104,41,light,342);symbol();
          if(d.tab===2){
             job.sites.forEach((s,j)=>words(job.address(j)+'　'+s.name,24,156+j*48,27,light))
          }else{
             let msg=d.tab?cap:[notes[id].slice(0,19),notes[id].slice(19)];
             words(msg[0],24,163,23,light);words(msg[1],24,199,23,light);
             fill(23,232,468,2,cream);words(d.flag?'例会议题　/　'+topics[id]:(d.event||way),24,268,20,cream)
          }
       });
       tile('map','#dce5de',()=>{
          const pts=[job.origin,...job.sites],xs=pts.map(q=>q.x),zs=pts.map(q=>q.z);
          const X=min(...xs),Z=min(...zs),W=max(40,max(...xs)-X),D=max(40,max(...zs)-Z);
          const px=u=>64+364*(u-X)/W,pz=v=>74+158*(v-Z)/D;
          for(let l=0;l<14;l++)line(l*40,0,l*40,288,'#ccd8d2',1);
          for(let l=0;l<9;l++)line(0,l*36,512,l*36,'#ccd8d2',1);
          for(let early of city.buildings){
             const x=px(early.entry.x),z=pz(early.entry.z);
             if(x<12||x>489||z<43||z>265)continue;
             fill(x-8,z-6,16,12,'#b1c3ba')
          }
          const order=id===5?d.v:[0,1,2];let prev=job.origin;
          for(let n of order){
             const q=job.sites[n];line(px(prev.x),pz(prev.z),px(q.x),pz(q.z),ton,4);prev=q
          }
          pts.forEach((q,j)=>{
             const x=px(q.x),z=pz(q.z);
             dot(x,z,14,light);dot(x,z,10,!j||id===3&&d.sel===j-1?'#b64f36':ton);
             words(j?job.address(j-1):'本楼',x,z-19,18,blue,99,'center')
          });
          words(city.name+'   /   入口连线',16,30,21,blue);words('北 ↑',456,30,18,blue);
          words('示意 · 直线 '+job.route(order)+' 米',24,272,17,blue)
       });
       paper.needsUpdate=true
    }
    return {draw,mat}
 }
 function dispose(stage){
    stage.g.removeFromParent();
    stage.g.traverse(o=>{
       if(!o.isMesh)return;
       if(o.isInstancedMesh)o.dispose();
       if(!o.geometry.userData.shared104)o.geometry.dispose();
       if(o.material.userData.local104){o.material.map.dispose();o.material.dispose()}
    })
 }
 function begin(camera,q){
    eye=camera.position;rank=q;
    for(let a of live.values())a.g.visible=false
 }
 function end(){
    while(live.size>limit){
       const it=[...live].find(([r,a])=>!a.g.visible&&r!==running?.rec);
       if(!it)break;
       live.delete(it[0]);dispose(it[1])
    }
 }
 let running=null;
 function show(rec,parent){
    let item=live.get(rec);
    if(!item){
       const b=rec.b,g=R8.group('潮间工作室 · '+rec.key,parent,b.x,rec.h,b.z,b.a);
       const data=placeRoom(rec,g),job=running?.rec===rec?running.job:assignment(rec);
       item={...data,g,job};
       data.atlas.draw(job);data.moving(job.state)
    }else live.delete(rec);
    live.set(rec,item);
    item.g.visible=true;
    const p=eye||P,b=rec.b,d=hypot(p.x-b.x,p.z-b.z);
    item.quality(rank>0&&(d<(rank===1?9.6:15.2)||running?.rec===rec));
    item.atlas.mat.color.setScalar(.879+.106*nightMix.value);
    return item
 }
 function beginSession(rec,mode){
    let job=live.get(rec)?.job||assignment(rec),zoom=false;
    const {b,k,h,team,part}=rec;
    function refresh(){
       const active=live.get(rec);
       if(active){
          active.job=job;active.moving(job.state);active.atlas.draw(job)
       }
    }
    const change=key=>{const previous=job.state.done;job.change(key);if(job.state.done&&!previous){if(typeof partial9!=='undefined')partial9.cityWork104?.('cityTour');}refresh()};
    const slide=d=>{job.state.tab=(job.state.tab+d+3)%3;refresh()};
    const title=team+' · '+part;
    const activity=mode==='lab',files=mode==='files';
    const s={kind:'townSeat',title,buttons:[
       ...(activity?[
           ['KeyQ',job.keys[0],()=>change('Q')],['KeyC',job.keys[1],()=>change('C')],
           ['Space','提交',()=>change('ok')],['KeyR','重置',()=>change('R')]
       ]:files?[
           ['KeyQ',()=>zoom?'看资料台':'看器材',()=>{zoom=!zoom;s.pan=s.tilt=0}],
           ['KeyC','查看街区',()=>{Trips.leave(true);Boroughs10.guide(b.town)}]
       ]:[
           ['KeyQ','翻页',()=>slide(1)],['KeyC',()=>zoom?'返回':'换视角',()=>{zoom=!zoom;s.pan=s.tilt=0}],
           ['Space',()=>job.state.flag?'撤下议题':'列入例会',()=>{
              job.state.flag=!job.state.flag;job.state.tab=1;refresh()
           }]
       ]),
       ['KeyF','拍照',()=>Trips.snapshot(title)],
       ['KeyE','起身',()=>Trips.leave(true),'main']
    ]};
    s.enter=()=>{running={rec,job};refresh()};
    s.free=()=>{running=null};
    s.tick=()=>{
       if(activity){
          const [request,value]=job.caption();
          Trips.status(topics[rec.id]+'   '+value,job.state.event||request)
       }else{
          const a=job.state.tab;
          Trips.status(title,files?'Q 切换观察位置 · C 街区导览':a===0?notes[rec.id]:a===1?(job.state.flag?'已列入例会 · '+topics[rec.id]:(job.state.event||'在展柜内的操作台完成委托')):job.sites.map(t=>t.name).join(' · '))
       }
    };
    s.lens=()=>{
       const view=(x,y,z,u,v,w,f)=>{
          const p=b.at(x,z,h+y),r=b.at(u,w,h+v),dx=r.x-p.x,dz=r.z-p.z;
          Trips.camera(p.x,p.y,p.z,Math.atan2(dx,-dz)+s.pan,Math.atan2(r.y-p.y,hypot(dx,dz))+s.tilt,f)
       };
       if(activity){
          if(rec.id===5||rec.id===2)view(-7.212,2.128,1.906,-7.232,1.033,.413,56);
          else view(-7.192,2.039,2.842,-7.232,1.616,.364,55);
          return
       }
       const {x,z,s:side}=rec.bays.find(o=>o.role===({meet:0,desk:1,files:2})[mode]);
       if(mode==='desk'){
          const u=x+side*.881*(zoom?-1:1);
          view(u,1.257,z+.53,u,1.164,z-.395,40)
       }else if(files){
          if(zoom)view(x-1.335*side,1.491,z+.991,x+.111*side,1.031,z,51);
          else view(2.22*side,1.603,z,7.1*side,1.241,z,63)
       }else{
          const u=x+side*(zoom?1.105:-.386);
          view(u,1.265,z+.875*(zoom?-1:1),8.117*side,1.512,z,zoom?43:53)
       }
    };
    Trips.begin(s)
 }
 function prompt(b,k,u,v,add){
    const rec=active(b,k);if(!rec)return;
    for(let t of rec.actions){
       if((u-t.u)**2+(v-t.v)**2>1.327**2)continue;
       const bay=t.action==='lab'?null:rec.bays.find(o=>o.role===({meet:0,desk:1,files:2})[t.action]);
       if(bay&&(v<bay.lo||v>bay.hi))continue;
       add(t.u,t.v,t.name,()=>beginSession(rec,t.action))
    }
 }
 function list(){
   return records.map(r=>{
      const {b,k,h}=r,wing=SuiteLife10.get(b,k),point=(u,v)=>b.at(u,v,h);
      return {key:r.key,id:r.key,town:b.town.key,address:b.no,store:b.name,team:r.team,department:r.part,label:r.label,floor:k+1,
        seed:[b.town.key,b.code,b.no,k],variant:r.variant,origin:{x:b.x,z:b.z,y:h,hand:b.hand,angle:b.a},
        entry:b.entry,lift:point(5.3,-4.63),actions:r.actions,task:r.task,brief:r.brief,
        rooms:r.bays.map(o=>({purpose:o.name,width:o.w,depth:o.d,center:point(o.x,o.z),door:point(1.285*o.s,o.z),opening:[1.59,2.384]})),
        lab:{center:point(-7.232,.469),door:point(-4.313,-1.579),opening:[1.45,2.362],counter:point(-3.537,1.048)},
        services:wing?{shower:point(9.198*wing.side,-3.137*wing.dir),care:point(9.198*wing.side,3.295*wing.dir),water:point(wing.side*(9.81+wing.plan.W-1.458),0)}:null}
   })
 }
 function note(b){
   const plan=byBuilding.get(b);if(!plan)return '';
   const first=plan.values().next().value;
   return (first.k+1)+'F '+first.team+(plan.size>1?'等 '+plan.size+' 个工作层':'')
 }
 function sites(){
    const out=[],seen=new Set();
    for(let r of records){
      const b=r.b;if(seen.has(b))continue;seen.add(b);
      const rows=[...byBuilding.get(b).values()],teams=[...new Set(rows.map(t=>t.team))],q=b.town;
      out.push({id:'studio-'+q.key+'-'+b.no,name:q.name+' '+b.no+' 号 · '+teams.join(' / '),
        region:q.name,category:'办公',x:b.entry.x,z:b.entry.z,y:b.entry.y,yaw:-b.a,pitch:-.077,
        description:b.name+' 临街入口。进楼沿中央走到后侧电梯，选择 '+rows.map(t=>t.k+1).join('、')+' 层。工作台、会议室、工位和资料室可互动。',
        levels:b.level.length,address:b.no,ward:q.id,officeFloors:rows.map(t=>t.k+1),landings:b.level.map((y,k)=>({x:b.lift.x,y,z:b.lift.z,floor:k+1}))})
    }
    return out
 }
 return {install,active,begin,show,end,prompt,note,list,sites,records,get cached(){return live.size}}
})();
