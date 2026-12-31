// 双塔商廊 10.4 · Offices on individual structural slabs.
// Collision is surveyed once. Only visible rooms own furniture buffers;
// unloading a room never changes the elevator, staff, or the world grid.
const PodiumOffices104=(()=>{
 'use strict';
 const {PI,sin,cos,min,max,abs,hypot,floor}=Math,TAU=PI*2,S=[-1,1];
 const {plain,brushed:metal,softGlass:glass,luminous:lit,oak,wool}=R8;
 const milk=0xfff2da,pale=0xe8d7ba,ash=0xd8ad7d,walnut=0x96603e,slate=0x21333e,
   gold=0xdca665,warm=0xffdda4,sage=0x578659,copper=0xbf603a,coal=0x1d2a32;
 const sites=[],plans=[
  ['云翼互联科技','AETHER',0x236c87,'分配算力','客户体验 界面设计 浏览器产品 移动服务 开发者中心 应用工程 音频技术 影像实验室 云端存储 计算平台 消息服务 数据分析 接口设计 质量保障 运营中心 合作伙伴 产品策略 无障碍体验 创新研发 技术委员会'],
  ['空港公共交通调度','AIRLINK',0xbb5432,'编排班次','枢纽服务 首末班车 站务调度 城际换乘 班次计划 乘客服务 车辆运用 线路研究 出行数据 车辆保养 接驳运营 高峰协调 值班调度'],
  ['流晶水务集团','AQUA',0x147b84,'调配蓄水','供水服务 水源计划 流域监测 泉区管护 水量统计 需求预测 灌溉协作 节水教育 水系规划 水利工程 联合调度'],
  ['镜泉导游旅行社','MIRROR TOURS',0x4c7752,'编排游程','访客咨询 温泉假期 山林向导 研学旅行 出发服务 线路策划 海岛假日 旅拍定制 驻店服务 小团定制 巴士联络 旅行手册 文化讲解 体验设计 导游培训 季节旅行 领队中心'],
  ['远岬海洋气象中心','CAPE METEO',0x365a9c,'辨读风向','灯港观测 浮标资料 卫星图像 降水研究 云量分析 近岸天气 港湾潮汐 海洋观测 风场分析 科普展教 气候记录 岸线预报 城市气象 联合会商'],
  ['东岬电力','EAST ENERGY',0x967126,'平衡发电','用电服务 能源统计 太阳能 海风发电 负荷分析 公共照明 发电计划 用电预测 绿色建筑 储能研究 计量中心 设备评审 低碳园区 节能服务 清洁电源 用户研究 海岛微网 供能规划 能源展示'],
  ['丹霞城市设计院','STRATA',0x9f533e,'配置街区','城市客厅 街区更新 建筑方案 地景研究 立面工坊 园林景观 公共空间 小型建筑 模型制作 城市色彩 社区营造 景观照明 街道设计 滨水设计 城市家具 遗产研究 方案评审'],
  ['赤霞地质文旅','RED MESA',0x8a4759,'复原岩层','山野游学 地层标本 地貌摄影 讲解培训 峡谷踏勘 地质展览 线路勘察 地图编辑 科普出版']
 ].map(([name,brand,col,task,rooms],id)=>({name,brand,col,task,rooms:rooms.split(' '),id}));
 const plates=['香煎扇贝与南瓜酱','香草薯团配青酱','柑橘烤三文鱼','双莓奶油挞'];
 const works=['风栖','回泉','引航','层霞','启程','泉眼','流电','丹弧'];
 const metrics={get cachedAssets(){return geoCache.size},loads:0,drops:0,peak:0,active:0,buffers:0,peakBytes:0};
 const geoCache=new Map(),matrix=new T.Matrix4();
 // Compact per-vertex finish parameters keep chair castings, yarn, brass
 // and the food's glaze independent without a draw per ingredient.
 const ceramic=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.64});
 ceramic.name='商廊 · 釉彩、编织与金属';ceramic.userData.islandLight=true;
 ceramic.customProgramCacheKey=()=>'skyStudio104/material-v1';
 ceramic.onBeforeCompile=sh=>{
   sh.uniforms.twilight104=nightMix;
   sh.vertexShader='attribute vec2 coating104; varying vec4 loom104;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n loom104=vec4(uv,coating104);');
   sh.fragmentShader='varying vec4 loom104; uniform float twilight104;\n'+sh.fragmentShader
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=loom104.z;')
     .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=loom104.w;')
     .replace('#include <opaque_fragment>',`
       vec2 g104=loom104.xy*vec2(67.,121.);
       float fiber104=sin(g104.x*6.283)*cos(g104.y*6.283)*(1.-smoothstep(.16,.63,length(fwidth(g104))));
       outgoingLight*=1.+.096*fiber104*smoothstep(.44,.72,loom104.z);
       outgoingLight+=diffuseColor.rgb*(vec3(.17,.146,.125)+twilight104*vec3(.341,.237,.168));
       #include <opaque_fragment>`)
 };
 // Plate-space shading keeps the sear, crumbs, glaze and tool marks
 // attached to the dish while the diner or the camera turns. No texture
 // allocation, depth tap, scene grab, or per-building material.
 let menuMat=null;
 function dinnerFinish(){
   if(menuMat)return menuMat;
   const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
   m.name='餐室 · 窑变釉、焦糖与果肉';m.userData.islandLight=true;
   m.customProgramCacheKey=()=>'skyStudio104/tasting-2';
   m.onBeforeCompile=sh=>{
     sh.uniforms.twilight104=nightMix;
     const vary='varying vec3 courseP,courseN,courseID;varying vec2 courseUV;\n';
     sh.vertexShader='attribute vec3 coating104;\n'+vary+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n courseID=coating104;courseP=position;courseN=normal;courseUV=uv;');
     sh.fragmentShader=vary+`
       uniform float twilight104;
       float crumb104(vec2 p) {
         vec3 a=fract(p.xyx*vec3(.11369,.13787,.1093));
         a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
       }
       float sauce104(vec2 p) {
         vec2 q=floor(p),t=fract(p);t=t*t*(3.-2.*t);
         return mix(mix(crumb104(q),crumb104(q+vec2(1,0)),t.x),
             mix(crumb104(q+vec2(0,1)),crumb104(q+1.),t.x),t.y);
       }
     `+sh.fragmentShader
       .replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         float id104=floor(courseID.z+.5),dish104=floor(10.*fract(courseID.z)+.5);
         vec3 P104=courseP*1000.;
         vec2 s104=P104.xz+vec2(.46,.26)*P104.y;
         vec2 tex104=courseUV;
         float d104=length(P104.xz),wet104=0.;
         float fade104=1.-smoothstep(.65,4.8,length(fwidth(s104)));
         float grain104=sauce104(s104*1.48);
         float patch104=sauce104(s104*.16);
         float fleck104=sauce104(s104*.45+patch104*1.8);
         vec3 dye104=diffuseColor.rgb;
         roughnessFactor=courseID.x;
         if(id104>=21.&&id104<=23.){
            float rim104=smoothstep(113.,156.,d104);
            float throw104=sin(.96*d104+1.83*patch104)*.026+sin(3.41*d104)*.025;
            float pool104=pow(1.-smoothstep(69.,135.,d104),2.);
            float contact104=1.-smoothstep(.976,1.205,length((P104.xz+vec2(-1.,6.))/vec2(99.,67.)));
            if(dish104==3.)contact104=1.-smoothstep(84.,102.,d104);
            dye104*=1.-.41*contact104;
            vec3 slip104=mix(dye104,dye104*vec3(.36,.68,.7),rim104*.55);
            if(id104==21.)slip104=mix(slip104,vec3(.033,.236,.245),.46*rim104+.181*patch104);
            dye104=slip104*(.81+throw104+.19*patch104+.09*grain104-.19*pool104);
            dye104*=1.-.61*smoothstep(.81,.912,grain104)*fade104;
            dye104+=vec3(.37,.256,.125)*step(150.,d104)*smoothstep(.85,1.,cos((d104-155.)*1.75))*.28;
            wet104=.63;
         }else if(id104==24.||id104==25.){
            // Cross-grain browning across the flat and vertical strands
            // along the pearl-white adductor muscle. No painted grill bars.
            float strand104=.5+.5*sin(tex104.x*247.+3.2*patch104+1.3*sin(tex104.x*121.));
            float rind104=smoothstep(.31,.89,courseN.y);
            float heat104=clamp(.07+.47*patch104+.32*fleck104+.34*grain104-.17*(1.-rind104),0.,1.);
            vec3 crust104=mix(vec3(.991,.538,.143),vec3(.31,.059,.008),smoothstep(.27,.66,heat104));
            crust104=mix(crust104,vec3(.097,.016,.006),smoothstep(.702,.907,heat104));
            vec3 pearl104=mix(vec3(1.,.834,.544),vec3(.893,.54,.284),.32*strand104+.289*patch104);
            float toast104=smoothstep(.20,.746,courseN.y+(.19*grain104+.09*strand104-.13));
            dye104=mix(pearl104,crust104,toast104);
            dye104*=.71+.29*smoothstep(26.,39.,P104.y)+fade104*.086*strand104;
            wet104=.47+.49*fleck104;roughnessFactor=.419-.22*grain104;
         }else if(id104==26.||id104==31.||id104==39.){
            float sweep104=sin(length(P104.xz*vec2(.53,1.)+vec2(13.,5.))*1.16+patch104*2.1);
            dye104*=.82+.18*patch104+.16*grain104+sweep104*.063;
            dye104*=1.-.39*smoothstep(.8,.916,grain104);
            float shade104=0.;
            if(id104==26.) {
              if(dish104==0.){
                float d=length((P104.xz+vec2(56.,-17.))/vec2(29.,25.));
                d=min(d,length((P104.xz+vec2(7.,17.))/vec2(31.,27.)));
                d=min(d,length((P104.xz-vec2(55.,15.))/vec2(27.,23.)));
                shade104=1.-smoothstep(.73,1.24,d);
              }else shade104=1.-smoothstep(.88,1.17,length(P104.xz/vec2(79.,43.)));
            }
            dye104*=1.-.44*shade104;wet104=.74;
         }else if(id104==32.||id104==36.){
            float baked104=.41*grain104+.35*patch104+.29*fleck104;
            dye104=mix(dye104,vec3(.408,.104,.028),smoothstep(.48,.823,baked104)*(id104==32. ? .53 : .827));
            dye104*=1.-.45*smoothstep(.71,.89,grain104);
            wet104=id104==32. ? .35:.087;
         }else if(id104==34.){
            float arc104=P104.x+sqrt(P104.z*P104.z*.7569+91.)*.7+2.3*patch104+.6*grain104;
            float rib104=smoothstep(.836,.993,cos(arc104*.59));
            dye104=mix(vec3(.873,.201,.08),vec3(1.,.719,.468),.76*rib104);
            dye104*=1.-.37*smoothstep(.57,.83,patch104*.6+fleck104*.4);
            wet104=.63;
         }else if(id104==35.){
            float wedge104=abs(fract(12.*tex104.x)-.5);
            dye104=mix(dye104,vec3(.988,.854,.583),smoothstep(.427,.499,wedge104));
            wet104=.68;
         }else if(id104==37.||id104==38.){
            vec2 s=tex104*vec2(22.,10.);s.x+=.5*mod(floor(s.y),2.);
            float seed104=length((fract(s)-.5)*vec2(1.26,.81));
            if(id104==37.){
              dye104=mix(vec3(.347,.004,.009),vec3(.962,.046,.018),.39+.61*patch104);
              dye104=mix(dye104,vec3(.986,.713,.258),1.-smoothstep(.055,.149,seed104));
            }else dye104=mix(vec3(.039,.024,.076),vec3(.121,.188,.321),patch104*.66+.23*grain104);
            wet104=.86;
         }else if(id104==30.||id104==16.){
            dye104*=.73+.47*patch104+.14*sin(59.*tex104.y);wet104=.33;
         }else if(id104<2.){
            wet104=.71;roughnessFactor=.24;
         }else{dye104*=.819+.31*grain104;wet104=.225;}
         diffuseColor.rgb=dye104;
       `)
       .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=courseID.y;')
       .replace('#include <normal_fragment_maps>',`
         #include <normal_fragment_maps>
         float pore104=fade104*(id104==25.||id104==36. ? .273 : id104>=24. ? .103 : .018);
         normal=normalize(normal+vec3(grain104-.49,fleck104-.52,patch104-.5)*pore104);
       `)
       .replace('#include <opaque_fragment>',`
          vec3 eye104=normalize(vViewPosition),refl104=reflect(-eye104,normal);
          float edge104=pow(1.-clamp(dot(eye104,normal),0.,1.),3.);
          float strip104=pow(clamp(.5+.5*sin(9.*refl104.x+refl104.z*4.),0.,1.),13.);
          float sheen104=wet104*(.015+edge104*.191+strip104*.125);
          outgoingLight+=dye104*vec3(.18,.137,.108)*(1.+1.1*twilight104)+sheen104*vec3(1.,.917,.746);
          #include <opaque_fragment>
       `)
   };menuMat=m;return m
 }
 function asset(key,detail){
   const code=key+'/'+detail;
   if(geoCache.has(code))return geoCache.get(code);
   const [n,bytes]=SkyStudio104.meshes[key][detail],src=atob(bytes),data=new Uint8Array(src.length);
   for(let i=0;i<src.length;i++)data[i]=src.charCodeAt(i);
   const dim=key.startsWith('dish')?3:2;
   const d=new DataView(data.buffer),g=new T.BufferGeometry(),p=new Float32Array(3*n),N=new Float32Array(3*n),
     uv=new Float32Array(2*n),color=new Float32Array(3*n),coat=new Float32Array(dim*n);
   const palette=SkyStudio104.slots.map(([c,r,m])=>[new T.Color(parseInt(c,16)),r,m]);
   for(let i=0,j=0;i<n;i++,j+=13){
     for(let k=0;k<3;k++){
       p[3*i+k]=d.getInt16(j+2*k,true)*.0001;N[3*i+k]=d.getInt8(j+6+k)/127
     }
     uv[2*i]=data[j+9]/255;uv[2*i+1]=data[j+10]/255;
     const [c,r,m]=palette[data[j+11]];c.toArray(color,3*i);coat[i*dim]=r;coat[i*dim+1]=m;if(dim===3)coat[i*dim+2]=data[j+11]+Number(key.slice(4))*.1
   }
   const ix=new Uint16Array((data.length-n*13)/2);
   for(let i=0;i<ix.length;i++)ix[i]=d.getUint16(n*13+2*i,true);
   for(const [k,a,b] of [['position',p,3],['normal',N,3],['uv',uv,2],['color',color,3],['coating104',coat,dim]])g.setAttribute(k,new T.BufferAttribute(a,b));
   g.setIndex(new T.BufferAttribute(ix,1));g.normalizeNormals();g.computeBoundingSphere();
   g.userData.shared104=true;g.userData.code104=code;g.userData.users104=0;geoCache.set(code,g);return g
 }
 let shadow104;
 const contactPlane=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 contactPlane.userData.shared104=true;
 function under(group,items){
   if(!items.length)return;
   if(!shadow104){
     const alpha=R8.canvasTexture(64,64,p=>{
       const a=p.createRadialGradient(32,32,0,32,32,32);
       a.addColorStop(0,'rgba(42,22,7,.43)');a.addColorStop(.62,'rgba(48,31,17,.26)');a.addColorStop(1,'rgba(41,27,14,0)');
       p.fillStyle=a;p.fillRect(0,0,64,64)
     },'双塔 · 接触阴影');
     shadow104=new T.MeshBasicMaterial({map:alpha,transparent:true,depthWrite:false,toneMapped:false});
     shadow104.userData.islandLight=true
   }
   const ink=new T.InstancedMesh(contactPlane,shadow104,items.length);
   ink.name='双塔 · 桌面与座椅接触影';
   for(let i=0;i<items.length;i++){
     const [x,y,z,w,d]=items[i];matrix.makeScale(w,1,d);matrix.setPosition(x,y,z);ink.setMatrixAt(i,matrix)
   }
   ink.computeBoundingSphere();group.add(ink)
 }
 function batches(group,rows,level){
   const map=new Map(),shadows=[];
   for(const [key,u,y,z] of rows){
     if(key==='chair'||key==='cane')shadows.push([u,y+(key==='chair'?.028:.007),z,.852,.799]);
     if(key.startsWith('dish'))shadows.push([u,y+.002,z,.394,.394])
   }
   under(group,shadows);
   for(const row of rows){const [key]=row;if(!map.has(key))map.set(key,[]);map.get(key).push(row)}
   for(const [id,set] of map){
     const g=asset(id,level),dish=id.startsWith('dish');
     g.userData.users104++;
     const mesh=new T.InstancedMesh(g,dish?dinnerFinish():ceramic,set.length);
     mesh.userData.detail104=level;
     for(let j=0;j<set.length;j++){
       const [,x,y,z,a=0,scale=1]=set[j];
       matrix.makeRotationY(a);matrix.scale(new T.Vector3(scale,scale,scale));matrix.setPosition(x,y,z);
       mesh.setMatrixAt(j,matrix)
     }
     mesh.name='双塔工坊 · '+id;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.model104=id;
     mesh.computeBoundingSphere();group.add(mesh)
   }
 }
 // Each variable is local to this particular office, never a wallet or
 // a city service. All assignments are solvable for every floor seed.
 function ticket(room){
   const i=room.business.id,n=room.i+room.site.v*3,day=n%5,g=(n*5+1)%4;
   const route=['迎宾厅','湖畔','山径','茶室'];
   const rows=[
    ['云端渲染',[(day+3)*8,96],['图像','音频'],8,'核','将图像队列分配到指定核数，其余交给音频。'],
    ['空港快线',[4+day,24+day*6],['发车间隔','首班偏移'],1,'分钟','用六个等间隔班次覆盖本轮候车时间。'],
    ['镜湖蓄水',[46+day*7,90],['入湖','旁通'],7,'格','在降雨后将湖区水位恢复到目标刻度。'],
    ['半日游',[(g+1)%4,g],route,1,'站','选定集合点，再安排第一站。两站应顺路相邻。'],
    ['浮标风向',[(n+3)%8,8],['北','东北','东','东南','南','西南','西','西北'],1,'风','沿箭头逆向读出风从哪个方向吹来。'],
    ['晚峰供能',[36+day*6,78+day*6],['风电','日照'],6,'格','日照固定为 42 格，用风电补足晚峰需求。'],
    ['公园街坊',[2+day,8],['绿地','建筑'],1,'块','在八个地块中留足指定的口袋公园。'],
    ['丹霞剖面',[g,4],['砾岩','砂岩','泥岩','灰岩'],1,'层','按采集卡把四件标本从下到上放回剖面。']
   ];
   const [title,[target,budget],labels,step,unit,hint]=rows[i];
   const start=[8,2,32,0,0,18,1,0][i],count=[11,9,8,4,8,10,7,4][i];
   const choice=j=>((j%count)+count)%count;
   const goal=(target-start)/step;
   const state={title,hint,labels,goal,start,count,step,unit,budget,target,
     index:choice(goal+1+day%2),slot:0,stack:[],done:false,note:''};
   state.value=()=>start+step*state.index;
   state.next=d=>{if(!state.done){state.index=choice(state.index+d);state.note=''}};
   state.goalAt=()=>i===3&&state.slot===0?budget:i===7?(g+state.slot)%4:goal;
   state.confirm=()=>{
     if(state.done){Object.assign(state,{index:choice(goal+1),slot:0,stack:[],done:false,note:''});return}
     if(state.index!==state.goalAt()){state.note=['队列尚未配平','班次总时长不符','水位还需调整','请看集合顺序','看箭头的起点','供能与需求不等','绿地数量不符','请核对剖面顺序'][i];return}
     state.stack.push(state.value());state.slot++;
     state.done=state.slot>=(i===7?4:i===3?2:1);
     state.note=state.done?['两组队列已分配','时刻表已排好','蓄水目标达成','路线已编好','观测记录正确','本轮电量平衡','街区方案已完成','剖面已复原'][i]:'已记录，继续下一项';
     if(!state.done)state.index=choice(state.index+2)
   };
   state.text=()=>{
     const a=state.value();
     return ['图像 '+a+' 核  ·  音频 '+(budget-a)+' 核  /  图像需求 '+target+' 核',
       '每 '+a+' 分钟一班  ·  6 班合计 '+6*a+' / '+budget+' 分钟',
       '镜湖水位 '+a+' 格  /  目标 '+target+' 格',
       '集合 '+route[budget]+' → '+route[target]+'   /   '+(state.slot?'首站':'集合')+' '+labels[a],
       '风从 '+labels[a]+' 方吹来  ·  核对箭头',
       '风电 '+a+'  +  日照 42  /  需求 '+budget,
       '公园 '+a+' 块  ·  建筑 '+(8-a)+' 块  /  公园目标 '+target,
       '剖面 '+min(4,state.slot+1)+' / 4   ·   '+labels[a]][i]
   };
   return state
 }
 function consoleFace(g,W,H,r,b){
   const t=r.business,i=t.id,sel=b.value(),pad=52;
   const color=c=>'#'+c.toString(16).padStart(6,'0');
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const txt=(str,x,y,size,c='#f7f0dc',limit=W-96)=>{
     g.font='500 '+size+'px "PingFang SC","Microsoft Yahei",sans-serif';g.fillStyle=c;g.fillText(str,x,y,limit)
   };
   const line=(pts,c,w)=>{g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
   const dot=(x,y,R,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()};
   const sea='#80e1c6',sun='#ffce86',pale='#afd9e7',mute='#365265',dark='#132d3b',red='#fd9c80';
   box(0,0,W,H,dark);box(0,0,W,14,color(t.col));g.textAlign='left';
   txt(t.name+'   /   '+r.floor+'F   '+r.dept,pad,67,32);txt(t.brand+'    •    '+b.title,pad,107,23,sea);
   box(pad,131,W-2*pad,2,mute);
   if(i===0||i===5){
     const vals=i===0?[sel,b.budget-sel]:[sel,42],goal=i===0?b.target:b.budget-42;
     for(let j=0;j<2;j++){
       txt(b.labels[j],pad,218+110*j,31,pale);
       const scale=i===0?6.9:8.9;
       for(let k=0;k<vals[j];k+=2)box(174+k*scale,178+j*110,scale*2-2,58,j?sun:sea);
       txt(String(vals[j]),844,220+110*j,32)
     }
     box(174+goal*(i===0?6.9:8.9),156,5,105,red)
   }else if(i===1){
     for(let j=0;j<2;j++){
       const y=206+j*110,d=j?b.target:sel;
       line([[74,y],[868,y]],mute,6);
       for(let k=0;k<=6;k++){const x=74+d*k*13;dot(x,y,11,j?sun:sea);txt('+'+k*d,x-12,y+42,22)}
     }
   }else if(i===2){
     for(let j=0;j<5;j++)line([[74,170+42*j],[881,170+42*j]],mute,1);
     for(let j=0;j<53;j++){
       const h=sel*2.68+6*cos(j/3.5);box(82+15*j,382-h,15,h,j%2?'#469daa':'#4399aa')
     }
     const y=382-b.target*2.68;
     line([[65,y],[891,y]],sun,5);txt('目标水位',729,y-12,23,sun)
   }else if(i===3){
     const points=[[113,302],[342,195],[597,288],[789,193]];
     line(points,mute,10);line([points[3],[868,337],[113,337],points[0]],mute,5);
     if(b.stack.length)line([points[b.budget],points[b.target]],sun,7);
     points.forEach(([x,y],n)=>{dot(x,y,20,n===sel?sun:sea);txt(b.labels[n],x-46,y-32,25)})
   }else if(i===4){
     for(let j=0;j<8;j++){
       const a=TAU*j/8;
       dot(406+115*sin(a),265-94*cos(a),j===sel?13:6,j===sel?sun:pale);
       txt(b.labels[j],390+161*sin(a),274-114*cos(a),22)
     }
     g.save();g.translate(406,265);g.rotate(TAU*b.target/8);
     line([[0,-85],[0,79]],sea,8);line([[-23,54],[0,82],[23,54]],sea,7);g.restore();
     txt('浮标  '+(r.i+11),699,246,27,sea);txt((7+r.i%8)+' m/s',699,314,41)
   }else if(i===6){
     for(let j=0;j<8;j++){
       const x=101+197*(j%4),y=154+126*floor(j/4),park=(j*3+r.i)%8<sel;
       box(x,y,173,111,park?'#36745b':'#405564');
       if(park)for(let k=0;k<4;k++)dot(x+26+36*k,y+55+22*sin(j+k),16,sea);
       else{box(x+22,y+16,58,85,pale);box(x+94,y+28,57,61,'#9ab6c1')}
     }
   }else{
     const D=['#ca7a54','#e3b773','#7d9e9d','#c4c1b9'];
     for(let k=0;k<4;k++){
       const j=(b.target+k)%4;
       for(let a=0;a<66;a++)box(72+a*8,321-52*k+13*sin(a*.169),8,51,D[j]);
       txt((k+1)+'   '+b.labels[j],668,365-53*k,29,k<b.slot?sea:k===b.slot?sun:pale)
     }
   }
   box(pad,409,W-2*pad,2,mute);txt(b.text(),pad,459,31,sun);
   txt(b.note||b.hint,pad,510,25,b.done?sea:pale)
 }
 // The north service spine is tied to the existing lift. Fitted rooms
 // south of the crossing are mirrored on alternating teams, not by rotating
 // the text. Each segment, opening, desk run and chair has a matching body.
 function survey(r){
   const {site,t,i,y,business:b}=r,h=r.H;
   const hand=r.hand,west=-hand,east=hand,Z=t.z;
   const x=t.x+0;
   const pieces=[];
   function put(kind,u,z,w,d,bot=0,top=h,name='wall',a=0){
     const item={kind,u,z,w,d,bot,top,name,a};pieces.push(item);
     if(!r.ready){
       site.ctx.box(x+u,z,w,d,y+bot,y+top,name,a);
       // The window elevation includes actual core cladding and mullions
       // even when movable furniture is not in memory.
       if(kind==='timber'||kind==='feature'||kind==='lintel'){
         site.ctx.m.panel(x+u,y+(bot+top)/2,z,w,top-bot,d,kind==='feature'?b.col:kind==='lintel'?walnut:ash,kind==='feature'?wool:oak);
       }
     }
     return item
   }
   function screen(u,z,w,d,kind='glazed'){
     put(kind,u,z,w,d)
   }
   const back=-4.07,front=-.988,tail=4.316;
   const rear=Z-8.156;
   for(let j of S){
     const end=j*7.212;
     screen(j*2.35,(rear+back)/2,.1,back-rear,'timber');
     screen(end,(rear+back)/2,.104,back-rear,'timber');
     screen(j*4.781,rear,4.965,.105,'timber');
     if(j===west){
       for(const [a,b] of [[2.35,2.944],[4.285,5.475],[6.737,7.212]])screen(j*(a+b)/2,back,b-a,.109,'timber');
       for(const [u,w] of [[3.614,1.341],[6.106,1.262]])put('lintel',j*u,back,w,.117,2.37,h);
     }else{
       screen(j*2.911,back,1.205,.094,'timber');
       screen(j*6.064,back,2.397,.094,'glazed');
       put('lintel',j*4.189,back,1.357,.117,2.37,h)
     }
   }
   // The focus room and washroom have separate doors off the short lobby.
   screen(west*5.14,(rear+back)/2,.092,back-rear,'timber');

   put('focus',west*3.776,rear+.521,2.14,.831,0,1.312,'desk');
   put('seat',west*3.848,rear+1.421,.646,.641,0,.984,'seat',PI);
   put('rack',east*5.891,rear+.56,1.921,.894,0,2.288);
   put('files',east*3.695,rear+.398,1.881,.674,0,1.918);
   put('bowl',west*6.148,rear+.587,.61,.927,0,.945);
   put('sink',west*6.85,back-1.164,.583,.982,0,.986);

   const meeting=4.363+.076*(r.index%3);
   put('gallery',west*4.441,-1.345,2.784,.608,0,1.516,'desk');
   const doorZ=.947+.301*(r.index%3),W=1.561;
   screen(west*4.466,front,5.936,.121,'feature');
   screen(west*4.466,tail,5.936,.105);
   screen(west*7.41,(front+tail)*.5,.096,tail-front);
   for(const [a,z] of [[front,doorZ-W/2],[doorZ+W/2,tail]])screen(west*1.53,(a+z)/2,.107,z-a);
   put('lintel',west*1.53,doorZ,.107,W,2.399,h);
   put('meeting',west*meeting,1.589,1.311,2.749,0,.789,'desk');
   for(let j of S)for(let k of S)
     put('seat',west*meeting+j*1.119,1.589+k*.742,.657,.66,0,.994,'seat',-j*PI/2);
   // Alternate a dispatch bench, work pods and a studio island.
   const type=r.layout;
   if(type===0){
     for(let k=0;k<2;k++){
       const z=.106+k*2.39;
       put('bench',east*4.722,z,4.024,.902,0,1.43,'desk');
       for(let j of S)put('seat',east*4.722+j*.971,z+.852,.655,.642,0,.994,'seat',PI)
     }
   }else if(type===1){
     for(let j of S){
       const u=east*(4.685+1.445*j),a=east*j*PI*.5;
       put('island',u,1.57,.89,3.699,0,1.417,'desk');
       for(let k of S)put('seat',u+.806*east*j,1.57+k*.956,.655,.642,0,.994,'seat',-a)
     }
   }else{
     put('bench',east*4.773,.163,3.91,.921,0,1.472,'desk');
     for(let j of S)put('seat',east*4.773+j*.961,1.071,.655,.642,0,.994,'seat',PI);
     put('model',east*4.713,3.242,3.037,1.177,0,1.589,'desk')
   }
   put('console',0,5.627,2.369,.808,0,2.384,'desk');
   put('sofa',west*4.926,5.063,2.486,1.007,0,.986,'seat');
   put('table',west*4.931,6.188,1.473,.557,0,.467,'seat');
   put('pantry',east*4.788,4.921,3.18,.739,0,2.247);
   put('planter',west*2.591,5.411,.756,.762,0,1.468,'planter');
   put('nook',east*6.952,5.479,.888,2.318,0,1.305,'seat');
   return pieces
 }
 function fitout(r,group,quality){
   const q=R8.model(group,false),t=r.t,H=r.H,desk=quality>0,hi=quality>1,
     b=r.business,k=b.id,col=b.col,chairs=[],paper=[],h=r.hand;
   const x=t.x,y=r.y;
   const panel=(u,b,z,w,l,d,c,m=plain,a=0,R=0)=>q.panel(u,b,z,w,l,d,c,m,R,a?[0,a,0]:null);
   const pipe=(a,b,d,c,m=metal,n=6)=>q.pole(a,b,d,c,m,n);
   const disc=(u,b,z,R,l,c,m=plain,n=12)=>q.disc(u,b,z,R,l,c,m,n);
   const lamp=(u,b,z,w,d)=>{panel(u,b,z,w,.055,d,slate,metal);panel(u,b-.032,z,w-.036,.016,d-.023,warm,lit)};
   function page(u,Y,z,w,d,a,content,style='tag'){paper.push({u,Y,z,w,d,a,content,style})}
   function chair(u,z,a){
     chairs.push(['chair',u,0,z,a,1])
   }
   function deskTop(u,z,w,d,Y,tone){
     panel(u,Y-.035,z,w,.07,d,tone,oak,0,hi?.021:0);
     for(let j of S)for(let k of S)panel(u+j*(w/2-.104),Y/2-.035,z+k*(d/2-.088),.059,Y-.07,.059,slate,metal);
     panel(u,Y-.135,z,w-.177,.071,.074,slate,metal)
   }
   function computer(u,z,a,j){
     const point=(du,dz)=>[u+cos(a)*du+sin(a)*dz,z+cos(a)*dz-sin(a)*du];
     const M=(du,Y,dz,w,l,d,c,f=plain)=>{
       const [x,z]=point(du,dz);panel(x,Y,z,w,l,d,c,f,a)
     };
     M(0,.785,-.129,.284,.019,.204,slate,metal);
     M(0,.943,-.165,.051,.321,.046,slate,metal);
     M(0,1.153,-.105,.739,.421,.069,coal,metal);
     const [u0,z0]=point(0,-.067);
     page(u0,1.153,z0,.698,.38,a,j%2?'work':'chart','monitor');
     M(0,.799,.198,.472,.035,.164,coal,metal);
     M(.191,1.126,-.187,.021,.028,.109,silver,metal);
     M(-.548,.785,-.313,.207,.018,.174,walnut,oak);
     const p0=point(-.552,-.317),p1=point(-.673,-.303),p2=point(-.581,-.177);
     pipe([p0[0],.791,p0[1]],[p1[0],1.388,p1[1]],.014,slate);
     pipe([p1[0],1.388,p1[1]],[p2[0],1.448,p2[1]],.013,gold);
     M(-.59,1.433,-.177,.209,.042,.102,slate,metal);
     M(-.59,1.409,-.177,.196,.014,.094,warm,lit);
     if(desk){
       for(let i=0;i<4;i++)M(0,.82,.153+.032*i,.437,.01,.022,0x6a7c84);
       if(hi)for(let i=-5;i<=5;i++)M(i*.036,.828,.20,.006,.003,.125,coal);
       q.bulb(...[point(.344,.214)[0],.804,point(.344,.214)[1]],.042,.028,.066,0xe0dacc,plain,[0,a,0]);
       M(.302,1.153-.197,-.069,.022,.008,.009,0x86e4cc,lit);
       const [L,R]=point(.642,.173);
       notebook(L,.778,R,a+.058,1);
       M(.581,.878,-.228,.347,.047,.228,walnut,oak);
       for(const side of S){
         M(.581+side*.161,.832,-.228,.016,.119,.213,slate,metal)
       }
       M(.568,.901,-.209,.29,.008,.182,milk);
       for(let i=0;i<4;i++)M(.677-.066*i,.91,-.144,.046,.006,.024,[copper,col,gold,sea][i]);
       for(let i=0;i<4;i++)M(-.404,.796+.041*i,.068,.037,.012,.107,slate,metal);
       M(-.467,.852,.043,.121,.131,.137,col,metal);
       for(let i=0;i<4;i++){
         const [x0,z0]=point(-.5+i*.021,.048),[x1,z1]=point(-.535+i*.047,.018+i*.013);
         pipe([x0,.911,z0],[x1,1.032-.024*(i%2),z1],.008,[gold,copper,walnut,sea][i],plain)
       }
       const [x1,z1]=point(-.083,-.188),[x2,z2]=point(-.198,-.321),[x3,z3]=point(-.237,-.357);
       bend([[x1,1.13,z1],[x2,.878,z2],[x3,.784,z3]],.007,coal);
       disc(x3,.781,z3,.046,.009,slate,metal,10);
       M(0,.581,-.239,1.266,.139,.191,0x526775,metal);
       for(let n=-3;n<=3;n++)M(n*.144,.577,-.138,.106,.027,.014,slate,metal);
       if(hi)for(let l=0;l<5;l++)M(.108-l*.042,.824,.106,.011,.011,.006,0xb5c9cb,metal)
     }
   }
   // Loose fittings stay inside this room's disposable material batches.
   const shade=[],silver=0xb8c4c2,ink=0x1b3842,sea=0x237975;
   function turn(u,y,z,p,c,m=plain,n=18){
     const lathe=new T.LatheGeometry(p.map(([radius,h])=>new T.Vector2(radius,h)),hi?n:max(7,n>>1));
     q.primitive(lathe,u,y,z,1,1,1,c,m);lathe.dispose()
   }
   function bend(points,r,c,m=metal,l=9){q.pipe(points,r,c,m,hi?6:4,hi?l:5)}
   function etched(u,y,z,w,d,c,a=0){
     const point=(i,j)=>[u+i*w*.5*cos(a)+j*d*.5*sin(a),y,z+j*d*.5*cos(a)-i*w*.5*sin(a)];
     q.face(point(-1,-1),point(-1,1),point(1,1),point(1,-1),c,plain)
   }
   // The room borrows existing in-world editions. It never decodes a new
   // painting on entry. Leave the shared geometry alone when dropping it.
   function picture(u,Y,z,W,rank){
     const keys=['quay','orchids','tide','veil','water','towers','clock','glass','dawn','shoals','islands','bridge','pier','morning','gulls','delta'];
     let key=null;
     if(typeof Art103!=='undefined'&&Art103.size&&Art103.cache?.size){
       const start=rank===1?(b.id+r.index+1)%3:rank===2?(3+b.id+2*r.index)%keys.length:(b.id*3+r.index*5)%keys.length;
       for(let i=0;i<keys.length;i++){
         const index=Art103.index(keys[(start+i)%keys.length]);
         if(Art103.cache.has(index)){key=index;break}
       }
     }
     const D=W*.5625;
     panel(u,Y,z,W+.197,D+.199,.071,walnut,oak);
     panel(u,Y,z+.041,W+.154,D+.143,.026,gold,metal);
     panel(u,Y,z+.061,W+.12,D+.111,.021,milk,plain);
     if(key!==null)Art103.print(group,key,u,Y,z+.078,W,D,0);
     else page(u,Y,z+.078,W,D,0,'work','monitor');
     const L=W*.684;
     panel(u,Y+D*.5+.144,z+.067,L,.053,.119,gold,metal);
     panel(u,Y+D*.5+.115,z+.097,L-.021,.013,.047,warm,lit);
     for(let j of S)panel(u+j*L*.39,Y+D*.5+.102,z+.025,.034,.132,.04,walnut,oak)
   }
   function notebook(u,y,z,a,j){
     const at=(x,h,d)=>[u+x*cos(a)+d*sin(a),y+h,z+d*cos(a)-x*sin(a)];
     const piece=(x,h,d,w,l,D,c,m=plain)=>q.panel(...at(x,h,d),w,l,D,c,m,0,[0,a,0]);
     piece(0,.009,0,.286,.018,.21,j?col:copper,wool);
     piece(.009,.022,.001,.254,.011,.187,0xfff8dc);
     for(let i=-3;i<=3;i++){
       const p=at(i*.029,.029,-.083);
       q.panel(...p,.005,.008,.038,gold,metal,0,[0,a,0]);
       const t=at(-.028,.028,.002+.018*i);
       etched(t[0],t[1],t[2],.127+.009*i,.0022,i===-3?col:0xadaa9c,a)
     }
     for(let i=0;i<3;i++)piece(.089,.029,.044-i*.039,.039,.002,.027,[sea,copper,gold][i]);
     pipe(at(-.089,.039,.082),at(.081,.039,.058),.0057,coal);
     pipe(at(.067,.039,.06),at(.083,.039,.058),.006,gold)
   }
   function cup(u,Y,z,c,full=true,ear=1){
     turn(u,Y,z,[[0,.002],[.042,0],[.059,.002],[.082,.009],[.083,.012],[.079,.015],[.044,.008],[0,.008]],milk,plain,19);
     turn(u,Y+.008,z,[[0,.001],[.029,0],[.035,.003],[.042,.014],[.053,.069],[.054,.074],[.049,.075],[.044,.019],[0,.015]],c,plain,21);
     if(hi)turn(u,Y+.008,z,[[.054,.071],[.0545,.074],[.049,.0755]],gold,metal);
     bend([[u+ear*.047,Y+.069,z],[u+ear*.078,Y+.073,z],[u+ear*.079,Y+.046,z],[u+ear*.043,Y+.034,z]],.006,c,plain,8);
     if(full){
       disc(u,Y+.072,z,.046,.005,0x73381c,plain,18);
       disc(u,Y+.075,z,.042,.002,0xb9753c,plain,18);
       if(hi)for(let j=0;j<5;j++)for(let k of S){
         const v=j*.01-.024,X=u+k*(.008+.002*j);
         q.face([u,Y+.0765,z+v],[X,Y+.077,z+v-.008],[X+k*.004,Y+.077,z+v-.002],[u,Y+.0765,z+v+.009],milk,plain)
       }
     }
     shade.push([u,Y+.002,z,.214,.214])
   }
   function carafe(u,Y,z){
     turn(u,Y,z,[[0,0],[.058,0],[.071,.012],[.068,.119],[.042,.172],[.036,.202],[.043,.218],[.035,.221],[.03,.196],[.054,.097],[0,.012]],0xc8e6ea,glass);
     turn(u,Y,z,[[.058,.013],[.062,.096],[.061,.12],[0,.12]],0xb25d20);
     disc(u,Y+.229,z,.041,.022,walnut,oak);
     bend([[u+.041,Y+.184,z],[u+.112,Y+.177,z],[u+.104,Y+.091,z],[u+.066,Y+.073,z]],.009,gold);
     for(let j of S)cup(u+j*.226,Y,z,j===1?col:milk,true,j)
   }
   function flower(u,Y,z,scale){
     const pt=(x,y,w)=>[u+scale*x,Y+scale*y,z+scale*w];
     const p=[[0,0],[.053,0],[.082,.045],[.068,.128],[.031,.167],[.031,.203],[.025,.205],[.024,.17]];
     turn(u,Y,z,p.map(([a,b])=>[scale*a,scale*b]),0x2d8080,plain,17);
     for(let i=0;i<6;i++){
       const a=2.4*i,len=.307+.103*sin(i),dx=cos(a),dz=sin(a);
       const end=pt(.127*dx,len+.13,.127*dz);
       pipe(pt(0,.181,0),end,.0032*scale,sage,plain,4);
       q.face(pt(.06*dx,.298,.06*dz),pt(.106*dx-.025*dz,len,.106*dz+.025*dx),pt(.184*dx,len+.064,.184*dz),pt(.107*dx+.025*dz,len+.03,.107*dz-.025*dx),i%2?sage:0x779c5a,plain);
       for(let j=0;j<6;j++){
         const n=TAU*j/6+a,cs=cos(n),sn=sin(n);
         const petal=(d,H,w)=>[end[0]+scale*(cs*d-sn*w),end[1]+scale*H,end[2]+scale*(sn*d+cs*w)];
         q.face(end,petal(.031,.017,.017),petal(.052,.013,0),petal(.033,.026,-.017),i%2?0xf3946b:milk,plain)
       }
       disc(end[0],end[1]+.007*scale,end[2],.011*scale,.015*scale,gold,plain,7)
     }
   }
   function laptop(u,z,j){
     const a=-j*PI*.5,Y=.794;
     // Inward hinge at the back of a machined case. A cable exits the
     // side, follows the return and plugs into the open desk trough.
     const p=(x,y,v)=>[u+x*cos(a)+v*sin(a),Y+y,z+v*cos(a)-x*sin(a)];
     const M=(x,y,v,w,l,d,c,m=metal)=>q.panel(...p(x,y,v),w,l,d,c,m,0,[0,a,0]);
     M(0,.008,0,.348,.016,.225,silver);M(0,.018,-.024,.314,.004,.118,coal);
     for(let l=0;l<5;l++)M(0,.022,-.07+.023*l,.303,.004,.017,0x56717a);
     for(let l=-6;l<=6;l++)M(.022*l,.024,-.024,.003,.003,.116,coal);
     M(0,.017,.071,.106,.003,.053,0x73878c);
     M(0,.115,-.108,.351,.222,.014,slate);M(0,.114,-.097,.341,.213,.01,coal);
     page(...p(0,.117,-.091),.323,.184,a,'work','monitor');
     M(0,.118,-.117,.033,.04,.003,silver);
     const A=p(-.177,.011,-.051);
     bend([A,[u-j*.169,.793,z-j*.246],[u-j*.253,.79,z-j*.214],[u-j*.298,.757,z-j*.168]],.004,coal,plain)
   }
   function meeting(u,z,w,d){
     // Two real rails surround a recessed channel. End blocks bridge
     // both halves; removable covers slide back over the USB modules.
     for(let j of S){
       panel(u+j*.381,.74,z,.551,.07,d,ash,oak,0,.018);
       panel(u+j*.393,.776,z+j*.684,.428,.008,.723,j===1?0x255968:0x475456,wool);
       panel(u+j*.111,.751,z,.014,.044,1.86,gold,metal);
       panel(u+j*.097,.732,z,.023,.076,1.86,slate,metal);
       panel(u,.74,z+j*1.153,.231,.069,.443,ash,oak);
       panel(u,.76,z+j*.647,.168,.023,.498,coal,metal);
       panel(u,.772,z+j*.716,.162,.028,.316,walnut,oak);
       for(let i of S){
         panel(u+.045*i,.774,z+j*.491,.053,.007,.067,silver,metal);
         panel(u+.045*i,.779,z+j*.491,.029,.004,.014,coal,metal);
         panel(u+.045*i,.779,z+j*.464,.022,.004,.009,slate,metal)
       }
       for(let i of S){
         const leg=u+i*.419,off=z+j*.929;
         pipe([leg,.031,off],[u+i*.288,.691,off],.041,slate,metal,8);
         disc(leg,.026,off,.062,.031,slate,metal,10);
         panel(u,.684,off,.879,.078,.082,slate,metal)
       }
     }
     panel(u,.668,z,.229,.072,1.87,slate,metal);
     panel(u,.702,z,.183,.037,1.81,coal,metal);
     for(let j=-2;j<=2;j++)pipe([u+.028*j,.731,z-.921],[u+.028*j,.731,z+.921],.007,j?slate:copper,plain,6);
     bend([[u,.661,z-.801],[u-.234,.613,z-.876],[u-.376,.302,z-.92],[u-.442,.034,z-.93]],.016,coal,plain);
     // Meeting speaker, microphone array and active indicator.
     disc(u,.789,z,.135,.052,slate,metal,28);disc(u,.818,z,.129,.009,0x77e4cc,lit,28);
     disc(u,.827,z,.127,.014,coal,metal,28);
     for(let i=0;i<20;i++){
       const a=TAU*i/20;
       disc(u+.097*sin(a),.834,z+.097*cos(a),.008,.003,0x779194,metal,6)
     }
     for(let j of S){
       laptop(u+j*.408,z+j*.69,j);
       notebook(u-j*.431,.778,z+j*.629,-j*PI/2,j===1);
       cup(u+j*.501,.775,z-j*.249,j===1?milk:col,true,j)
     }
     carafe(u,.775,z-1.142);
     flower(u,.775,z+1.159,.643);
     for(let j of S)pipe([u,H,z+.836*j],[u,H-.672,z+.836*j],.011,gold);
     lamp(u,H-.685,z,.162,2.102)
   }
   function coffee(u,z){
     const Y=.969;
     // Filter station, ridged porcelain cone, brewed coffee and scale.
     const X=u-.391;
     panel(X,Y+.016,z+.014,.362,.032,.339,slate,metal,.0,.012);
     panel(X,Y+.034,z+.152,.134,.004,.038,0x83edc1,lit);
     const v=z-.011;
     turn(X,Y+.032,v,[[0,0],[.098,0],[.112,.016],[.093,.137],[.066,.165],[.066,.199],[.071,.212],[.064,.212],[.061,.172],[.099,.021],[0,.012]],0xc9e5e8,glass,26);
     turn(X,Y+.033,v,[[.097,.012],[.093,.112],[0,.112]],0x632c1a,plain,20);
     bend([[X-.063,Y+.214,v],[X-.18,Y+.183,v],[X-.183,Y+.101,v],[X-.104,Y+.086,v]],.012,coal);
     disc(X,Y+.249,v,.112,.019,walnut,oak,24);
     turn(X,Y+.259,v,[[.028,0],[.112,.153],[.109,.165],[.099,.159],[.021,.016]],col,plain,25);
     turn(X,Y+.27,v,[[.034,.031],[.108,.161],[.103,.161],[.041,.038]],milk,plain);
     for(let j=0;j<16;j++){
       const a=j*TAU/16;
       pipe([X+.039*cos(a),Y+.277,v+.039*sin(a)],[X+.112*cos(a+.155),Y+.413,v+.112*sin(a+.155)],.0036,0xc1e3d8,plain,4)
     }
     disc(X,Y+.39,v,.084,.011,0x5a361f,plain,21);
     // Swanneck kettle with a returned grip, nested lid and a bored spout.
     const K=u-1.044;
     turn(K,Y,z,[[0,0],[.099,0],[.131,.022],[.146,.071],[.124,.158],[.091,.22],[.083,.235],[0,.236]],0xa1714c,metal,26);
     turn(K,Y,z,[[.093,.228],[.089,.243],[.036,.251],[.021,.269],[.028,.286],[0,.296]],walnut,oak);
     bend([[K-.111,Y+.159,z],[K-.195,Y+.215,z],[K-.214,Y+.163,z],[K-.168,Y+.049,z],[K-.116,Y+.048,z]],.016,coal,metal,12);
     bend([[K+.115,Y+.052,z],[K+.184,Y+.077,z],[K+.204,Y+.208,z],[K+.238,Y+.268,z],[K+.323,Y+.272,z]],.013,gold,metal,17);
     pipe([K+.315,Y+.273,z],[K+.327,Y+.272,z],.009,coal);
     // Compact espresso maker. Water runs from the group head into a
     // separate demitasse. The stream and meniscus live only in this room.
     const E=u+.542,D=z+.179;
     panel(E,Y+.252,z-.095,.482,.504,.242,slate,metal,0,.032);
     panel(E,Y+.421,z+.036,.503,.17,.432,0x86a29f,metal,0,.031);
     panel(E,Y+.026,z+.075,.487,.052,.476,slate,metal,0,.022);
     for(let j=-7;j<=7;j++)panel(E+j*.029,Y+.057,z+.182,.013,.011,.238,silver,metal);
     for(let j of S){
       pipe([E+j*.177,Y+.423,z+.251],[E+j*.177,Y+.423,z+.276],.041,gold,metal,16);
       pipe([E+j*.177,Y+.423,z+.273],[E+j*.177,Y+.423,z+.282],.031,coal,metal,14)
     }
     panel(E,Y+.421,z+.253,.203,.085,.017,coal,metal);
     page(E,Y+.421,z+.264,.188,.067,0,'brew','monitor');
     disc(E,Y+.314,D,.077,.048,silver,metal,18);
     disc(E,Y+.278,D,.061,.038,slate,metal,18);
     disc(E,Y+.247,D,.015,.041,gold,metal);
     pipe([E-.026,Y+.278,D],[E-.203,Y+.292,D+.093],.014,walnut,oak,9);
     bend([[E+.191,Y+.347,D],[E+.224,Y+.244,D+.028],[E+.183,Y+.146,D+.052]],.009,silver,metal);
     turn(E+.183,Y+.062,D+.052,[[0,0],[.043,0],[.052,.019],[.049,.117],[.045,.12],[.043,.021],[0,.017]],silver,metal);
     disc(E+.183,Y+.122,D+.052,.043,.014,0xffedd5);
     bend([[E+.225,Y+.162,D+.052],[E+.271,Y+.171,D+.052],[E+.264,Y+.098,D+.052],[E+.226,Y+.097,D+.052]],.005,silver);
     cup(E,Y+.063,D,milk,false,-1);
     for(let i of S){
       disc(E+i*.116,Y+.521,z-.061,.105,.017,gold,metal);
       turn(E+i*.116,Y+.532,z-.061,[[.084,0],[.099,.034],[.113,.112],[.107,.135],[0,.139]],0x94bac4,glass);
       disc(E+i*.116,Y+.613,z-.061,.092,.085,i===1?0x43271b:0x794934);
       disc(E+i*.116,Y+.679,z-.061,.117,.019,coal,metal)
     }
     // Raised cup rail, labelled tea canisters and stacked saucers.
     const T0=u+1.172;
     turn(u-.014,Y,z,[[0,0],[.069,0],[.069,.148],[.063,.15],[.062,.003]],slate,metal);
     for(let i=0;i<7;i++){
       const a=i*2.4;
       const X=u-.014+cos(a)*.03,Z=z+sin(a)*.03;
       pipe([X,Y+.051,Z],[X+cos(a)*.052,Y+.217+.033*cos(i),Z+sin(a)*.052],.004,ash,oak,5)
     }
     panel(T0,Y+.018,z+.018,.513,.036,.404,ash,oak);
     for(let j of S){
       const A=T0+j*.119;
       for(let i=0;i<4;i++)disc(A,Y+.046+.017*i,z+.028,.083,.017,milk,plain,16);
       cup(A,Y+.107,z+.029,col,false,j)
     }
     for(let j=-2;j<=2;j++){
       const A=u+.454*j,B=z-.021;
       turn(A,1.768,B,[[0,0],[.107,0],[.12,.012],[.12,.246],[.106,.264],[0,.265]],j%2?col:milk,plain,18);
       disc(A,2.04,B,.124,.025,walnut,oak);disc(A,2.058,B,.119,.012,gold,metal);
       page(A,1.901,B+.124,.147,.083,0,'tea'+(j+2),'tag')
     }
     flower(u-1.335,1.768,z-.041,.831);
     return [E,Y+.063,D]
   }
   function greenery(u,z){
     disc(u,.264,z,.342,.513,col,plain,16);disc(u,.511,z,.351,.032,gold,metal,16);
     disc(u,.531,z,.314,.021,walnut,oak,14);
     for(let i=0;i<(hi?17:9);i++){
       const a=i*2.4+t.s,w=.107+.024*cos(i*17),R=.272+.129*sin(i*2),H=.553+.45*cos(i*1.34);
       const p=(f,j)=>[u+cos(a)*R*f-j*w*sin(a),.538+H*f+.19*sin(f*PI)-.043*abs(j),z+sin(a)*R*f+j*w*cos(a)];
       for(let j of S)q.face(p(0,0),p(.53,j),p(1,0),p(.543,0),j===1?sage:0x76a962,plain)
     }
   }
   // Close work in the compact north rooms. The basin and chair stay by
   // their surveyed bodies; a warm wall lamp replaces the unlit wood box.
   function study(u,z){
     const wall=rear+.083;
     panel(u,1.578,wall,2.607,2.894,.044,tint(col,milk,.27),wool);
     for(let n=-9;n<=9;n++){
       const x=u+n*.132,h=1.511+.246*cos(n*.59+.622*r.i);
       panel(x,1.79,wall+.031,.056,h,.026,n%4?col:ash,n%4?wool:oak)
     }
     panel(u,1.626,wall+.142,2.358,.059,.268,ash,oak);
     lamp(u,1.586,wall+.203,2.22,.079);
     for(let k of S)panel(u+k*1.081,1.399,wall+.087,.049,.422,.128,gold,metal);
     picture(u,2.211,wall+.031,1.161,r.i%3);
     for(let j=0;j<6;j++){
       const h=.268+.092*sin(j*4.1+r.i),x=u+.762+j*.068;
       panel(x,1.656+h/2,wall+.122,.059,h,.173,[col,slate,copper,ash][j%4],wool);
       panel(x,1.779,wall+.212,.039,.031,.007,milk)
     }
     flower(u-.91,1.656,wall+.131,.673);
     panel(u-.805,.372,z,.442,.719,.652,walnut,oak);
     for(let j=0;j<3;j++){
       panel(u-.805,.177+j*.193,z+.336,.414,.177,.02,ash,oak);
       panel(u-.805,.223+j*.193,z+.361,.091,.014,.041,gold,metal)
     }
     panel(u,.019,z+1.127,2.512,.013,1.901,tint(col,milk,.557),wool);
     for(let j of S){
       const px=u+j*1.313;
       for(let i=0;i<4;i++){
         panel(px,1.644,z+.206+.49*i,.038,1.548,.434,i%2?tint(col,milk,.53):col,wool);
         panel(px-j*.024,1.3,z+.206+.49*i,.022,.027,.411,ash,oak)
       }
     }
   }
   function wash(u,z){
     const wall=rear+.083,mid=(rear-4.07)*.5,len=-4.07-rear-.103;
     const tile=tint(0x35837f,col,.44);
     panel(u,1.554,wall,1.982,3.102,.043,0xe1e4dc,plain);
     for(let k of S){
       const px=u+k*.959;
       panel(px,.69,mid,.042,1.337,len,tile,plain);
       panel(px,1.369,mid,.061,.028,len,gold,metal);
       panel(px,2.23,mid,.045,1.678,len,milk,plain)
     }
     panel(u,.69,wall+.03,1.868,1.364,.028,tile,plain);
     for(let j=0;j<6;j++){
       for(const s of S)panel(u+s*.936,.16+j*.21,mid,.005,.007,len-.031,0xb8c9bf);
       panel(u,.16+j*.21,wall+.047,1.887,.006,.007,0xb8c9bf)
     }
     for(let j=-4;j<=4;j++)panel(u+j*.209,.676,wall+.047,.008,1.344,.009,0xb8c9bf);
     panel(u,1.363,wall+.111,1.869,.051,.189,ash,oak);
     lamp(u,1.316,wall+.116,1.782,.126);
     picture(u,2.138,wall+.027,1.324,0);
     // Towel ring, paper spool, wall-mounted grab rail and flush buttons.
     for(let j of S)disc(u+j*.031,.985,z-.298,.021,.013,silver,metal,11);
     const x=u-.821*h;
     for(let j of S)pipe([x,.756,z+.444*j],[u-.94*h,.756,z+.444*j],.023,silver);
     pipe([x,.756,z-.444],[x,.756,z+.444],.025,silver,metal,10);
     pipe([u+.944*h,.828,z+.376],[u+.772*h,.828,z+.376],.017,silver);
     pipe([u+.829*h,.828,z+.296],[u+.829*h,.828,z+.456],.089,milk,plain,16);
     panel(u+.769*h,.724,z+.364,.007,.181,.137,milk,wool);
     const a=-6.85*h,b=-5.234;
     for(let j of S)panel(a-.264*h,1.654,b+j*.409,.053,.937,.038,warm,lit);
     panel(a-.268*h,2.095,b,.053,.108,.889,gold,metal);
     const rackX=u+h*.898;
     panel(rackX,1.363,b,.126,.441,.426,slate,metal);
     panel(rackX-h*.066,1.365,b,.022,.392,.391,milk);
     panel(rackX-h*.093,1.278,b,.038,.031,.24,slate,metal);
     panel(rackX-h*.102,1.177,b,.009,.161,.205,pale,wool)
   }
   function bath(u,z){
     disc(u,.242,z,.228,.46,milk);
     panel(u,.702,z-.302,.482,.531,.219,milk,plain,0,.084);
     panel(u,.97,z-.299,.124,.026,.057,slate,metal);
     panel(u,.432,z+.036,.49,.193,.637,milk,plain,0,.092);
     q.bulb(u,.522,z+.053,.183,.047,.249,0x80afba,plain);
     if(desk)for(let j=0;j<18;j++){
       const p=v=>[u+.207*cos(v),.547,z+.051+.289*sin(v)];
       pipe(p(j*TAU/18),p((j+1)*TAU/18),.031,milk,plain)
     }
   }
   // Supply console, manuals and miniature physical models for the pin-up
   // table. Silhouettes stay distinct with lettering and screens hidden.
   function exhibit(u,z,Y,scale,angle=0){
     const block=(x,y,v,w,h,d,c,m=plain)=>panel(u+x*scale,Y+y*scale,z+v*scale*cos(angle),w*scale,h*scale,d*scale,c,m);
     const peg=(a,aa,w,c)=>pipe([u+a[0]*scale,Y+a[1]*scale,z+a[2]*scale*cos(angle)],[u+aa[0]*scale,Y+aa[1]*scale,z+aa[2]*scale*cos(angle)],w*scale,c);
     const round=(x,y,v,R,H,c)=>disc(u+x*scale,Y+y*scale,z+v*scale,R*scale,H*scale,c,plain,12);
     block(0,.022,0,2.31,.044,.77,0xcbb28a,oak);
     if(k===0){
       for(let j=-2;j<=2;j++){
         const X=j*.402;
         block(X,.23,0,.298,.381,.371,slate,metal);
         for(let i=0;i<4;i++)block(X+.058*(i-1.5),.232,-.189,.037,.311,.011,0x497086,metal);
         if(j<2){
           peg([X,.399,0],[X+.061,.529,0],.012,gold);
           peg([X+.061,.529,0],[X+.36,.529,0],.012,gold);
           peg([X+.36,.529,0],[X+.402,.399,0],.012,gold)
         }
         for(let i=0;i<5;i++){
           block(X,.097+i*.061,.187,.274,.05,.021,0x466171,metal);
           block(X-.081,.1+i*.061,.202,.045,.012,.012,0x79ffba,lit)
         }
       }
     }else if(k===1){
       for(let j of S){
         const X=j*.517;
         block(X,.188,0,.892,.182,.28,j===1?col:milk);
         block(X,.277,0,.909,.047,.282,slate);
         for(let a of S){
           for(let l=0;l<6;l++)block(X-.348+l*.139,.214,.144*a,.12,.093,.012,0x47748c);
           for(let l of S)peg([X+.294*l,.107,.12*a],[X+.294*l,.107,.157*a],.063,coal)
         }
       }
     }else if(k===2){
       for(let i=-1;i<=1;i++){
         round(.705*i,.226,0,.263,.364,0x267983);
         round(.705*i,.41,0,.271,.037,milk);
         round(.705*i,.431,0,.207,.008,0x6fced8)
       }
       peg([-.732,.206,.296],[.732,.206,.296],.031,gold);
       for(let j=-1;j<=1;j++){
         peg([j*.705,.185,.185],[j*.705,.207,.29],.029,gold);
         peg([j*.705-.268,.087,0],[j*.705-.268,.546,0],.034,milk);
         peg([j*.705-.268,.546,0],[j*.705,.546,0],.035,milk);
         peg([j*.705,.546,0],[j*.705,.477,0],.034,milk);
         peg([j*.705,.47,0],[j*.705,.435,0],.021,0x68c6d1)
       }
     }else if(k===3||k===7){
       // A walking route over relief, or an exposed four-bed mesa.
       if(k===3)for(let j=-3;j<=3;j++){
         const H=.14+.18*(1+cos(j*1.27));
         for(let n=0;n<5;n++)round(.29*j+.04*sin(n+j),.044+H*(n+.5)/5,-.061,.201-.03*n,H/5,n%2?sage:0x82aa6d);
         if(j%2===0){
           peg([j*.29,.045,.214],[j*.29,.51,.214],.012,walnut);
           block(j*.29+.059,.469,.214,.117,.086,.02,copper)
         }
         peg([j*.291,.046,.25],[(j+1)*.291,.047,.23],.025,col)
       }else for(let i=0;i<4;i++)
         block(.081*i-.16,.099+.113*i,0,2.089-.235*i,.111,.549-.053*i,[0x98704a,0xd68c5a,0xeaba83,0xb96144][i],oak)
     }else if(k===4||k===5){
       for(let j=-1;j<=1;j++){
         const X=j*.647;
         peg([X,.041,0],[X,.414,0],.025,milk);
         if(k===4){
           q.bulb(u+X*scale,Y+.426*scale,z,.179*scale,.182*scale,.179*scale,0xb3d5de,plain);
           peg([X,.418,0],[X+.231,.698,.081],.014,slate)
         }else for(let i=0;i<3;i++){
           const a=i*TAU/3+.31*j;
           peg([X,.421,0],[X+.254*cos(a),.421+.254*sin(a),0],.024,milk)
         }
       }
     }else for(let j=-3;j<=3;j++){
       const H=.163+.38*(.5+.5*sin(j*2.34));block(.29*j,H/2+.045,0,.209,H,.257,milk);
       block(.29*j,H+.051,0,.221,.019,.271,sage);
       for(let i=.106;i<H;i+=.079)block(.29*j,i,0,.214,.024,.263,0x7498ac);
       block(.283*j,.054,.252,.242,.016,.103,slate);
       round(.283*j,.102,-.265,.034,.11,sage)
     }
   }
   let coffeeAt;
   const rear=t.z-8.156;
   const tint=(a,b,u)=>new T.Color(a).lerp(new T.Color(b),u).getHex();
   // A metal stile ties the glass meeting wall to the ceiling track.
   panel(-h*7.402,H/2,1.227,.036,H,.111,gold,metal);
   panel(-h*7.402,H-.092,1.227,.174,.121,.249,slate,metal);
   // Soft ceiling baffles, a continuous north aisle, separate felt and
   // ash work zones, a tiled wet room, and task light over each desk.
   panel(0,.009,-2.507,15.68,.012,2.864,tint(col,milk,.705),wool);
   panel(-h*4.451,.012,1.657,5.833,.018,5.109,tint(col,milk,.41),wool);
   panel(h*4.592,.01,1.692,6.061,.012,5.283,r.layout===2?ash:tint(col,milk,.58),r.layout===2?oak:wool);
   panel(-h*6.175,.013,(rear-4.07)/2,1.976,.018,-4.07-rear,0x97aaa7,plain);
   for(let j of S){
     panel(0,.018,-2.507+j*1.293,15.671,.007,.032,gold,metal);
     for(let k=0;k<2;k++)lamp(4.624*j,H-.158,.386+2.331*k,4.856,.101);
     lamp(4.645*j,H-.12,-5.669,3.641,.118);
     lamp(4.671*j,H-.119,5.815,3.644,.106);
     panel(j*1.295,H-.075,1.481,.107,.137,7.62,walnut,oak)
   }
   for(let j=-2;j<=2;j++)panel(j*.446,H-.09,1.297,.071,.162,6.573,j===0?gold:ash,oak);
   lamp(0,H-.144,-2.681,14.461,.082);
   for(const p of survey(r)){
     const {kind,u,z,w,d,bot,top,a}=p,l=top-bot;
     if(kind==='lintel'||kind==='timber'||kind==='feature'){

       if(kind==='lintel'){
         panel(u,bot-.015,z,w,.029,d,gold,metal);
         if(z<0)page(u,2.739,z+.063,1.119,.31,0,abs(u)>5?'卫生间':u*h>0?'设备档案':'静音小间')
       }else if(kind==='feature'){
         const X=-h*3.736;
         picture(-h*6.148,1.699,z+.098,1.627,0);
         panel(X,.907,z+.146,2.031,.138,.159,slate,metal);
         pipe([X,.916,z+.212],[X,.916,z+.251],.052,coal);
         pipe([X,.916,z+.25],[X,.916,z+.261],.029,0x406c80);
         for(let k of S)for(let j=0;j<13;j++)panel(X+k*(.354+.041*j),.906,z+.231,.014,.08,.016,coal,metal);
         const mark=-h*4.431;
         panel(X,1.713,z+.118,2.476,1.408,.123,slate,metal);
         page(X,1.713,z+.184,2.403,1.332,0,'chart','monitor');
         panel(mark,2.198,z-.122,3.672,1.021,.108,walnut,oak);
         page(mark,2.198,z-.181,3.543,.938,PI,'brand','brand');
         for(let j of S)for(let n=0;n<7;n++)panel(mark+j*(1.963+.12*n),H/2,z-.102,.047,H-.028,.068,n%3?ash:gold,n%3?oak:metal)
       }
     }else if(kind==='glazed'){
       const side=d>w,len=max(w,d),a=side?PI/2:0;
       panel(u,H/2,z,len,H,.047,0x9cc4cb,glass,a);
       for(let y of [.079,.976,1.073,H-.084])panel(u,y,z,len,y<.2||y>1.2?.154:.018,.074,y===.976?gold:slate,metal,a);
       for(let k=0,n=Math.ceil(len/1.469);k<=n;k++){
         const pos=(k/n-.5)*len;
         panel(u+(side?0:pos),H/2,z+(side?pos:0),.061,H,.072,0x384951,metal)
       }
     }else if(kind==='seat')chair(u,z,a);
     else if(kind==='focus'||kind==='bench'){
       deskTop(u,z,w,d,.776,ash);
       if(kind==='bench'){
         for(let j of S){
           panel(u+j*.85,.996,z-.418,1.671,.443,.043,j===1?col:0x73948e,wool);
           for(let l of S)panel(u+j*.85+l*.688,.928,z-.391,.049,.291,.069,gold,metal);
           panel(u+j*1.676,.756,z-.111,.221,.052,.421,walnut,oak)
         }
         for(let j of S)pipe([u+j*1.638,H,z+.109],[u+j*1.638,2.219,z+.109],.011,gold);
         lamp(u,2.188,z+.109,3.542,.113);
         flower(u,.776,z-.022,.879);
         for(let j of S){
           panel(u+j*1.696,.347,z-.021,.536,.617,.693,col,metal,0,.028);
           for(let i=0;i<3;i++){
             panel(u+j*1.696,.143+i*.202,z+.335,.487,.189,.024,ash,oak);
             panel(u+j*1.696,.197+i*.202,z+.357,.142,.018,.036,gold,metal)
           }
         }
       }
       if(kind==='focus'){computer(u,z,0,0);study(u,z)}
       else for(let j of S)computer(u+j*.971,z,0,j<0?0:1)
     }else if(kind==='island'){
       deskTop(u,z,w,d,.776,milk);
       for(let j of S)computer(u,z+j*.956,Math.sign(abs(u)-4.68)*h*PI/2,j+1+r.i)
     }else if(kind==='meeting'){
       meeting(u,z,w,d)
     }else if(kind==='gallery'){
       panel(u,.367,z,w-.121,.73,d-.052,walnut,oak);
       panel(u,.76,z,w,.056,d,milk,plain,0,.02);
       panel(u,.671,z-.281,w-.13,.032,.02,warm,lit);
       for(let k=-8;k<=8;k++)panel(u+k*.138,.366,z-.287,.021,.495,.032,ash,oak);
       exhibit(u,z,.788,.731,PI)
     }else if(kind==='model'){
       deskTop(u,z,w,d,.794,walnut);
       if(k===0){
         // User experience lab. The application queue, review screen
         // and handset cradle follow one shared, editable ticket.
         const front=-h*PI/2;
         for(const j of S){
           const X=u-h*.409,Z=z+.247*j;
           panel(X,.831,Z,.302,.066,.291,j===1?col:copper,plain,0,.012);
           panel(X,1.025,Z,.039,.386,.219,slate,metal,0,.012);
           page(X-h*.023,1.037,Z,.188,.344,front,j===1?'work':'live');
           bend([[X-h*.05,.855,Z],[X-h*.17,.831,Z-.021],[X-h*.229,.821,z+j*.08],[u-h*.783,.824,z+j*.061]],.007,coal,plain)
         }
         const Y=u+.647*h;
         panel(Y,.847,z,.579,.091,.796,ink,metal,0,.018);
         panel(Y,.976,z,.091,.293,.216,silver,metal);
         panel(Y,1.066,z,.063,.403,.754,col,metal);
         page(Y-h*.036,1.065,z,.703,.354,front,'live');
         for(let j=0;j<4;j++)panel(Y+h*.051,1.003+.052*j,z,.016,.016,.581,silver,metal)
       }else exhibit(u,z,.794,.838);
       // A low review console faces the aisle, independently of the model.
       const tab=u-h*1.073;
       panel(tab,.824,z,.376,.058,.632,ash,oak);
       panel(tab+h*.021,.912,z,.042,.138,.103,gold,metal);
       panel(tab-h*.02,1.047,z,.044,.338,.591,slate,metal,0,.011);
       page(tab-h*.046,1.047,z,.554,.304,-h*PI/2,'chart');
       for(let j of S){
         panel(u+j*1.224,.872,z-.326,.047,.158,.051,gold,metal);
         panel(u+j*1.224,1.076,z-.326,.046,.382,.044,gold,metal);
         panel(u+j*1.224,1.252,z,.063,.043,.708,slate,metal)
       }
       lamp(u,1.265,z,2.456,.083);
       for(let j of S){
         panel(u+j*.549,.857,z+j*.494,.879,.119,.045,slate,metal);
         page(u+j*.549,.859,z+j*.52,.331,.106,j>0?0:PI,'sample')
       }
     }else if(kind==='files'){
       panel(u,.911,z,w,1.811,d,walnut,oak);
       for(let j=0;j<4;j++){
         const y=.119+j*.421;
         for(let k=0;k<7;k++){
           const X=u+(k-3)*.239;
           panel(X,y+.174,z+.32,.211,.348,.213,[col,slate,milk,ash][(k+j)%4],wool);
           panel(X,y+.211,z+.435,.151,.069,.019,0xdbe3ca)
         }
         panel(u,y,z+.321,w,.039,.292,ash,oak)
       }
     }else if(kind==='rack'){
       for(let j of S){
         const X=u+j*.458;
         panel(X,1.106,z,.887,2.179,.834,slate,metal);
         for(let k=0;k<11;k++){
           panel(X,.206+.167*k,z+.426,.796,.142,.03,0x384650,metal);
           panel(X-.108,.205+.167*k,z+.446,.457,.061,.019,coal,metal);
           for(let l=0;l<3;l++)panel(X+.19+l*.054,.205+.167*k,z+.45,.028,.031,.014,l===2?warm:0x6bd6bc,lit)
         }
         if(desk)q.pipe([[X-.38,.443,z+.453],[X-.432,.741,z+.543],[X-.378,1.446,z+.482]],.019,copper,plain,5,8)
       }
     }else if(kind==='sink'){
       panel(u,.439,z,w,.864,d,col,oak);panel(u,.89,z,w+.021,.063,d+.024,milk);
       q.bulb(u,.896,z,.22,.053,.323,0x80a3aa,plain);
       q.pipe([[u-.207*h,.913,z],[u-.207*h,1.18,z],[u-.062*h,1.189,z],[u-.05*h,1.116,z]],.018,gold,metal,7,9);
       panel(u-.281*h,1.654,z,.024,.802,.783,0x93acb1,metal)
     }else if(kind==='bowl'){bath(u,z);wash(u,z)}
     else if(kind==='console'){
       panel(u,.478,z,w,.932,d,walnut,oak);
       panel(0,.947,z,w+.058,.055,d+.031,milk,plain,0,.019);
       panel(0,1.626,z+.142,2.332,1.312,.093,slate,metal);
       page(0,1.626,z+.091,2.247,1.264,PI,'live','monitor');
       panel(0,.997,z-.177,.658,.037,.243,coal,metal);
       for(let j=0;j<5;j++)panel(0,1.017,z-.264+.043*j,.623,.008,.027,0x75868a);
       for(let j of S){
         disc(j*.802,1.011,z-.127,.081,.073,j===1?col:copper,metal);
         disc(j*.802,1.052,z-.127,.054,.016,warm,lit)
       }
       page(0,.613,z-.415,2.073,.5,PI,'brand','brand');
       panel(0,1.639,z+.217,2.24,1.303,.053,col,metal);
       picture(0,1.653,z+.28,1.927,1)
     }else if(kind==='sofa'){
       panel(u,.261,z,w,.437,d,col,wool,0,.096);
       picture(u,1.808,z-.613,1.962,2);
       for(const j of S)panel(u+j*.846,H*.5,z-.657,.041,H,.052,gold,metal);
       panel(u,.015,5.919,3.234,.019,1.846,tint(col,milk,.41),wool);
       for(const j of S){
         panel(u+j*.878,.751,z-.073,.438,.408,.174,j<0?0xe19b64:milk,wool,j*.243,.077);
         panel(u,.026,5.919+j*.841,3.141,.004,.034,milk,wool);
         pipe([u+j*.456,H,z+.922],[u+j*.456,H-.761,z+.922],.011,gold);
         turn(u+j*.456,H-.824,z+.922,[[.194,0],[.228,.035],[.142,.087],[.021,.123]],col,metal);
         disc(u+j*.456,H-.831,z+.922,.189,.015,warm,lit,14)
       }
       panel(u,.691,z-.368,w,.612,.21,col,wool,0,.073);
       for(let i=-6;i<=6;i++){
         panel(u+i*.161,.754,z-.267,.009,.407,.012,0x42606b,wool);
         for(let j of S)pipe([u+i*.161,.792+.061*j,z-.261],[u+i*.161,.792+.061*j,z-.252],.013,walnut,metal,6)
       }
       // A linen throw drapes over the arm opposite the journal tray.
       const clothAt=(k,j)=>[u-h*(.319+k*.384),.544-.419*max(0,j-1)*1.25+.011*cos(k*23),
         z-.209+min(1,j)*.676+.007*sin(k*19)];
       for(let j=0;j<12;j++){
         const a=j/12,b=(j+1)/12;
         for(let [f,g] of [[0,1],[1,1.776]])q.face(clothAt(a,f),clothAt(b,f),clothAt(b,g),clothAt(a,g),j%4?0xf6d58c:0xf0b16b,wool)
       }
       for(let j of S){
         panel(u+j*.553,.483,z+.081,1.074,.122,.727,tint(col,milk,.151),wool,0,.051);
         panel(u+j*1.178,.478,z,.163,.39,.962,ash,oak,0,.051)
       }
     }else if(kind==='table'){
       deskTop(u,z,w,d,.454,ash);carafe(u,.454,z);
       panel(u+.546,.466,z-.053,.269,.024,.279,col,wool,0,.009);
       panel(u+.546,.482,z-.053,.257,.011,.267,milk,wool);
       flower(u-.49,.454,z-.029,.769);
       // Side plate of madeleines with a ridged shell and a toasted edge.
       const X=u+.546,Z=z-.053;
       turn(X,.489,Z,[[0,.002],[.091,0],[.104,.016],[.107,.021],[.082,.011],[0,.009]],milk,plain,20);
       for(let i of S){
         const x=X+.037*i;
         q.bulb(x,.517,Z,.036,.018,.06,0xb95d2f,plain,[0,-.16*i,0]);
         for(let j=-2;j<=2;j++){
           const a=j*.216;
           pipe([x+.012*sin(a),.529,Z+.039],[x+.059*sin(a),.535,Z-.039*cos(a)],.006,0xe3a04c,plain,6)
         }
       }
     }else if(kind==='nook'){
       greenery(u,4.689);
       panel(u,.237,5.896,.856,.422,1.598,walnut,oak);
       panel(u,.461,5.896,.856,.127,1.614,0xde995f,wool,0,.07);
       panel(u+h*.313,.813,5.896,.191,.798,1.604,col,wool,0,.07);
       for(let j of S)panel(u+h*.161,.723,5.896+j*.521,.172,.409,.418,j<0?milk:copper,wool,.248*j,.068);
       pipe([u,H,6.015],[u,2.189,6.015],.014,gold);
       turn(u,2.091,6.015,[[.274,0],[.252,.077],[.047,.214]],copper,metal);
       disc(u,2.083,6.015,.252,.015,warm,lit);
       panel(u-h*1.789,.012,5.991,4.261,.017,1.638,tint(0xbc8b5a,milk,.448),wool);
       panel(u-h*1.789,.026,6.747,4.176,.011,.042,ash,wool)

     }else if(kind==='pantry'){
       panel(u,.465,z,w,.893,d,col,plain);
       panel(u,.938,z,w+.052,.059,d+.046,milk);
       for(let j=-2;j<=2;j++){
         panel(u+j*.626,.454,z+.377,.606,.794,.038,ash,oak);
         panel(u+j*.626,.729,z+.406,.16,.024,.031,gold,metal)
       }
       panel(u,1.594,z-.316,w,1.28,.107,ash,oak);
       panel(u,1.739,z-.044,w,.057,.411,walnut,oak);
       lamp(u,1.698,z+.117,w-.137,.068);
       coffeeAt=coffee(u,z)
     }else if(kind==='planter')greenery(u,z)
   }
   q.end();
   // These late-bound meshes are outside the initial town light survey.
   // Bind the same town shader once per shared finish, including at night.
   if(typeof TownLight10!=='undefined'&&TownLight10.glaze)
     for(const node of group.children)if(!node.material.transparent&&node.userData.artwork103==null)TownLight10.glaze(node,2);
   batches(group,chairs,hi?1:0);
   under(group,shade);
   const redraw=graphics(group,paper,r,hi);
   const [cx,base,cz]=coffeeAt;
   function coffeeMesh(radius,n,tone,title){
     const o=R8.draw(group,new T.CylinderGeometry(radius,radius,1,n),R8.plain,title,false);
     const c=new T.Color(tone),colors=new Float32Array(o.geometry.attributes.position.count*3);
     for(let j=0;j<colors.length;j+=3)c.toArray(colors,j);
     o.geometry.setAttribute('color',new T.BufferAttribute(colors,3));return o
   }
   const stream=coffeeMesh(.004,7,0x794126,'萃取 · 流束');
   const foam=coffeeMesh(.044,20,0xb67035,'萃取 · 咖啡液面');
   function animate(){
     const d=r.brew,level=base+.023+.048*d,ceiling=base+.16;
     stream.visible=d>0&&d<1;foam.visible=d>.001;
     stream.position.set(cx,(level+ceiling)/2,cz);stream.scale.y=ceiling-level;
     foam.position.set(cx,level-.003,cz);foam.scale.y=.006
   }
   animate();return {redraw,animate}
 }
 // One atlas per occupied floor, independent of the permanent sign cache.
 // Its top half is the interactive board, its lower edge is the lift lobby.
 function graphics(group,pages,r,hi){
   const W=1024,H=1024,A=hi?1:.625;
   const canvas=document.createElement('canvas');canvas.width=W*A;canvas.height=H*A;
   const g=canvas.getContext('2d');g.scale(A,A);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   tex.name='双塔 · '+r.business.brand+' / '+r.floor+'F';
   const manifest={live:[0,0,960,540],brand:[0,544,758,196],chart:[0,812,491,202],work:[498,812,491,202]};
   const t=r.business,colour='#'+t.col.toString(16).padStart(6,'0');
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const text=(str,x,y,size,width,c='#ffefce',font='PingFang SC')=>{
     g.fillStyle=c;g.font='500 '+size+'px "'+font+'",sans-serif';g.fillText(str,x,y,width)
   };
   const brand=()=>{
     fill(0,544,758,196,colour);
     // Eight drawn marks: exchange, transfer, spring, compass, cloud,
     // current, perspective and folded strata. No external image atlas.
     g.save();g.translate(91,640);g.lineCap='round';g.lineJoin='round';
     const ivory='#fff3d9',sun='#ffc282';
     const path=(p,c=ivory,l=8)=>{
       g.lineWidth=l;g.strokeStyle=c;g.beginPath();
       for(const a of p)if(a.length===2)g.lineTo(...a);else g.bezierCurveTo(...a);
       g.stroke()
     };
     const disk=(u,v,r,c=ivory)=>{g.fillStyle=c;g.beginPath();g.arc(u,v,r,0,TAU);g.fill()};
     if(t.id===0){
       for(let j of S){
         path([[-47,36*j],[-28,36*j,-9,-36*j,46,-36*j]],j>0?sun:ivory,14);
         disk(-45,36*j,12,j>0?sun:ivory)
       }
     }else if(t.id===1){
       path([[-52,44],[-52,-35],[40,-35],[22,-51]],sun,12);
       path([[52,-45],[52,37],[-37,37],[-23,51]],ivory,12);disk(0,0,13)
     }else if(t.id===2){
       path([[0,-56],[-112,83,112,83,0,-56]],ivory,11);
       path([[-31,9],[-8,-8,12,30,32,6]],sun,9)
     }else if(t.id===3){
       g.strokeStyle=ivory;g.lineWidth=6;g.beginPath();g.arc(0,0,54,0,TAU);g.stroke();
       path([[31,-42],[9,11],[-31,42],[-9,-11],[31,-42]],sun,8);disk(0,0,7)
     }else if(t.id===4){
       disk(22,-26,25,sun);
       path([[-41,16],[-77,-15,-21,-29,-13,-13],[-6,-45,44,-13,32,4],[68,-10,62,23,33,23],[-40,23]]);
       for(let j of [-1,0,1])path([[24*j,38],[24*j-6,53]],sun,7)
     }else if(t.id===5){
       path([[8,-59],[-38,8],[-3,7],[-8,57],[39,-12],[6,-12],[8,-59]],sun,11)
     }else if(t.id===6){
       path([[0,53],[-51,26],[-51,-26],[0,-53],[51,-26],[51,26],[0,53],[0,0],[-51,-26]]);
       path([[0,0],[51,-26]],sun);path([[25,38],[25,6]],sun)
     }else{
       for(let j=-1;j<=1;j++)path([[-53,6+j*29],[-21,-22+j*29],[6,-4+j*29],[24,-17+j*29],[51,6+j*29]],j?ivory:sun,11)
     }
     g.restore();
     text(t.name,179,627,53,552);text(t.brand+'   /   '+r.floor+'F   '+r.dept,181,688,29,543,'#f4dfba');
     const labels=['卫生间','静音小间','设备档案'];
     for(let i=0;i<3;i++){
       const y=544+i*66;
       fill(764,y,257,62,'#1e3640');g.textAlign='center';
       text(labels[i],894,y+44,34,219);manifest[labels[i]]=[764,y,257,62]
     }
     g.textAlign='left';
     const stages=['接单','核对','签收'];
     const workNames=['渲染批次','客流需求','供水额度','团队人数','浮标数据','晚峰负荷','街坊单元','标本采集'];
     for(let n=0;n<2;n++){
       const X=n*498;
       if(n){g.save();g.translate(X,812);g.scale(491/960,202/540);consoleFace(g,960,540,r,r.board);g.restore();continue}
       fill(X,812,491,202,'#152d3c');fill(X,812,491,47,colour);
       text(n?t.task+'   ·   '+r.dept:t.brand+'     '+workNames[t.id],X+17,846,24,451);
       for(let i=0;i<3;i++){
         const x=X+16+157*i,open=i===r.step,done=i<r.step;
         fill(x,878,143,107,open?'#266369':done?'#30686c':'#243f51');
         fill(x,878,143,6,open?'#edb762':done?'#8de7c2':'#476477');
         text('0'+(i+1)+'   '+stages[i],x+12,922,24,119);
         text(done?'已完成':open?'进行中':'待接收',x+18,967,22,115,open?'#f6c67d':'#aadacf')
       }
     }
     const teas=['浅焙豆','深焙豆','白牡丹','岩  茶','薄  荷'];
     for(let i=0;i<5;i++){
       const X=i*121;fill(X,743,119,64,'#264643');
       text(teas[i],X+11,785,30,99);manifest['tea'+i]=[X,743,119,64]
     }
     fill(609,743,203,64,'#0b2933');text(r.brew>=1?'完成  40 ml':r.brew>0?'萃取中':'双份   93°',624,785,31,179,'#a4f0d9');
     manifest.brew=[609,743,203,64];
     fill(817,743,201,64,colour);
     text(['校对样机','班次试排','流量演示','线路试走','气象读数','峰值模拟','街廓模型','沉积序列'][t.id],837,784,30,162);
     manifest.sample=[817,743,201,64]
   };
   brand();const pos=[],uv=[],ix=[];
   for(const {u,Y,z,w,d,a,content} of pages){
     const [x,y,W0,H0]=manifest[content],j=pos.length/3;
     for(let [U,V] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       pos.push(u+U*cos(a)*w/2,Y+d*V/2,z-U*sin(a)*w/2);
       uv.push((x+(U===1?W0-2:2))/W,1-(y+(V===1?2:H0-2))/H)
     }
     ix.push(j,j+1,j+2,j,j+2,j+3)
   }
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mesh.setIndex(ix);mesh.computeVertexNormals();
   const m=new T.MeshBasicMaterial({map:tex,toneMapped:false});m.userData.islandLight=true;m.userData.own104=true;
   R8.draw(group,mesh,m,'双塔 · 公司牌与工位屏',false);
   function draw(){brand();consoleFace(g,960,540,r,r.board);tex.needsUpdate=true}
   draw();return draw
 }
 function engage(room,resume=null){
   const b=room.board,r=room.site,t=room.business;
   const paint=()=>{
     room.live?.redraw?.();
     Trips.status(b.title+'　'+b.text(),b.note||b.hint,b.done?1:b.slot/(t.id===7?4:2))
   };
   const step=n=>()=>{b.next(n);paint()};
   const session={title:t.name+' · '+room.dept,kind:'office104',officeView104:room.address.id,
     buttons:[['KeyA','上一项',step(-1)],['KeyD','下一项',step(1)],
       ['KeyE',()=>b.done?'再试一次':'确认',()=>{const previous=b.done;b.confirm();if(b.done&&!previous){if(typeof partial9!=='undefined')partial9.cityWork104?.('cityLab');}room.step=b.done?2:1;paint()},'main'],['KeyQ',resume?'回到会议':'离开',()=>{Trips.leave();if(resume)resume()}]],
     enter(){ensure(room,2);paint()},
     lens(){
       const x=room.t.x,y=room.y;
       Trips.gaze(r.ctx.at(x,y+1.656,3.816),r.ctx.at(x,y+1.626,5.726),innerHeight>innerWidth?70:47)
     }
   };
   Trips.begin(session)
 }
 function surveyTour(room,seat=0){
   const t=room.t,y=room.y,h=room.hand,site=room.site,pantry=4.788*h;
   const stops=[
     ['会议室',[-4.44*h,1.323,3.632],[-4.455*h,1.157,.529],67],
     ['工位',[1.316*h,1.476,3.854],[4.725*h,1.059,.631],67],
     ['窗边茶歇',[-5.644*h,1.176,5.123],[-4.867*h,.51,6.26],67],
     ['手冲与咖啡',[pantry-.091,1.482,6.364],[pantry-.066,1.258,5.044],51],
     ['桌面走线',[-4.439*h+.596,1.236,2.774],[-4.43*h,.788,1.866],49],
     ['会客区',[-3.011*h,1.392,6.929],[-4.982*h,1.108,4.796],62]
   ];
   let j=seat,brewing=false;
   const phase=['接收工单','核对方案','签收并归档','再接一单'];
   const show=()=>Trips.status(stops[j][0]+'  /  '+room.floor+'F   ·   '+(j===3?(brewing?'萃取中':room.brew?'浓缩咖啡已出杯':'可自助萃取'):['待接单','方案核对','结果待签收','已归档'][room.step]),'按 E 看下一处，D 操作当前席位。');
   const s={kind:'officeWalk104',title:room.business.name+' · 访客席',officeView104:room.address.id,
     enter(){ensure(room,2);show()},
     tick(dt){
       if(!brewing)return;
       room.brew=min(1,room.brew+dt/3.25);room.live?.animate?.();
       if(room.brew===1){brewing=false;room.live?.redraw();show()}
     },
     free(){if(brewing){room.brew=0;room.live?.animate?.();room.live?.redraw()}},
     buttons:[['KeyE','下一处',()=>{j=(j+1)%stops.length;s.pan=s.tilt=0;show()},'main'],
       ['KeyD',()=>j===3?(brewing?'萃取中':room.brew?'再冲一杯':'萃取咖啡'):phase[room.step],()=>{
         if(j===3){
           if(brewing)return;
           room.brew=.003;brewing=true;room.live?.animate?.()
         }else if(room.step===1){engage(room,()=>surveyTour(room,j));return}
         else if(room.step===3){room.step=0;if(room.board.done)room.board.confirm()}
         else room.step++;
         room.live?.redraw();show()
       }],
       ['KeyF','留影',()=>Trips.snapshot(room.business.name+' · '+stops[j][0])],['KeyQ','离开',()=>Trips.leave()]],
     lens(){
       const [,a,b,fov]=stops[j],point=(x,h,z)=>site.ctx.at(t.x+x,y+h,z);
       const dx=b[0]-a[0],dz=b[2]-a[2],d=hypot(dx,dz);
       Trips.gaze(point(...a),point(a[0]+dx*cos(s.pan)-dz*sin(s.pan),b[1]+s.tilt*d,a[2]+dx*sin(s.pan)+dz*cos(s.pan)),fov)
     }
   };Trips.begin(s)
 }
 function create(ctx,{name,v,towers,levels,P,B,bridgeZ,act}){
   const origin=ctx.at(0,0,0),{box,at}=ctx,q=ctx.fine;
   const site={id:ctx.id,name,region:ctx.town.name,ctx,v,origin,towers,levels,rooms:[],objects:[],decks:[]};
   sites.push(site);
   const company=(t,i)=>t.offices[i]?.business.name||'';
   const label=(t,i)=>t.offices[i]?.dept;
   const place=(...a)=>site.objects.push(a);
   for(const t of towers){
     t.offices=Array(t.n).fill(null);
     const b=plans[v*2+(t.s>0?1:0)];
     t.tenant=b.name;
     R8.plaque(ctx.group,t.x,4.899,-4.026,b.name,b.brand+'   /   '+t.id,2.516,0,
       {bg:'#'+b.col.toString(16),rim:'#fae1ac',ink:'#fff7e9'});
     let j=0;
     for(let i=P+1;i<t.n-1;i++){
       if(i===B||i===t.n-4)continue;
       const seed=j+v*11+(t.s>0?5:0),hand=seed%2?1:-1;
       const room={site,t,i,y:levels[i],floor:i+1,H:levels[i+1]-levels[i]-.328,index:j,
         dept:b.rooms[j],business:b,step:0,brew:0,layout:(j+2+b.id)%3,hand,ready:false};
       room.board=ticket(room);
       const pos=at(t.x,room.y,4.18);
       room.address={id:ctx.id+'_'+t.id+'_'+(i+1),name:b.name+' · '+room.dept,region:ctx.town.name,
         category:'办公',floor:i+1,tower:t.id,x:pos.x,y:pos.y,z:pos.z,yaw:PI,pitch:0,
         description:name+' '+t.id+' 座 '+(i+1)+'F · '+b.task,levels:t.n};
       survey(room);room.ready=true;
       act(t.x,room.y,4.18,1.155,b.name+' · '+b.task,()=>engage(room));
       act(t.x-hand*2.253,room.y,.947+.301*(room.index%3),1.236,room.dept+' · 会议室访客席',()=>surveyTour(room));
       site.rooms.push(room);t.offices[i]=room;j++
     }
   }
   function taste(x,y,z,n){
     let j=0;
     const angles=[['席间',-1.072,1.325,-.026,-.053,.867,0,60],['主盘',-.623,1.136,.212,-.33,.836,0,41],['配餐',.018,1.171,.194,.33,.838,0,43]];
     const update=()=>Trips.status(angles[j][0]+'　'+plates[(n+(j===2?1:0))%4],'拖动环顾或切换近景，按 F 收藏照片。');
     const s={kind:'rest9',seat104:at(x,y,z),title:name+' · 观景餐席',buttons:[
       ['KeyE','离开',()=>Trips.leave(true),'main'],
       ['KeyD','看餐盘',()=>{j=(j+1)%3;s.pan=s.tilt=0;update()}],
       ['KeyF','留影',()=>Trips.snapshot(name+' · '+plates[(n+(j===2?1:0))%4])]
     ],enter:update,lens(){
       const [,u,h,v,a,k,b,angle]=angles[j],U=a-u,V=b-v;
       Trips.gaze(at(x+u,y+h,z+v),at(x+u+U*cos(s.pan)-V*sin(s.pan),y+k+s.tilt*.51,z+v+U*sin(s.pan)+V*cos(s.pan)),angle)
     }};
     Trips.begin(s)
   }
   function bridge(y,z,crest){
     // The art moves to the sides. The axis and the sightline of the
     // original camera are both kept open. Each work lands on a lit collar.
     for(let j of S){
       const X=j*4.771,Z=z+j*1.736;
       q.disc(X,y+.239,Z,.623,.473,slate,metal,24);
       q.disc(X,y+.489,Z,.654,.037,gold,metal,24);
       q.disc(X,y+.518,Z,.596,.021,warm,lit,24);
       const id=8+v*2+(j>0?1:0);
       place('art'+id,X,y+.5285,Z,j*.43,1.054);
       box(X,Z,1.326,1.309,y,y+1.761,'exhibit');
       const h=crest(X)-.248;
       q.disc(X,y+h-.051,Z,.342,.106,slate,metal,14);
       q.disc(X,y+h-.116,Z,.284,.024,warm,lit,14);
       // A woven guard and wood hand rest follow the corresponding
       // span on the opposite side of each bay.
       q.panel(X,y+.971,z-j*2.471,3.341,.084,.436,ash,oak,.022);
       box(X,z-j*2.471,3.356,.447,y,y+1.02,'rail');
       for(let a of S)q.panel(X+a*1.39,y+.48,z-j*2.527,.065,.936,.112,gold,metal)
     }
     for(let k=0;k<9;k++){
       const X=(k-4)*1.791,h=crest(X)-.225;
       for(const j of S){
         const w=.768+.24*cos(k*.883+v);
         q.pole([X,y+h,z+j*2.546],[X,y+h-.263,z+j*(2.55-w)],.037,gold,metal,6);
         q.pole([X,y+h-.264,z+j*(2.55-w)],[X,y+h-.256,z+j*.081],.023,warm,lit,6)
       }
     }
   }
   function roof(t,y){
     const X=t.x-t.s*5.076,Z=t.z+.318,j=v*2+(t.s>0?1:0);
     const size=1.599;
     q.disc(X,y+.055,Z,1.467,.11,slate,metal,36);
     q.disc(X,y+.168,Z,1.29,.116,ash,oak,32);
     q.disc(X,y+.236,Z,1.244,.024,gold,metal,32);
     place('art'+j,X,y+.248,Z,-.617*t.s,size);
     box(X,Z,2.489,2.477,y,y+2.013,'exhibit');
     R8.plaque(ctx.group,X,y+.491,Z+1.167,works[j],t.id+' · '+t.n+' F   /   OPEN AIR',1.144,0);
     q.panel(X,y+.49,Z+1.135,1.203,.413,.049,slate,metal);
     q.panel(X,y+.268,Z+1.066,.119,.334,.112,gold,metal);
     act(X,y,Z+2.326,1.048,'天台雕塑 · '+works[j],()=>{
       const s={kind:'art104',title:name+' · '+works[j],buttons:[['KeyA','左侧',()=>{s.pan-=.502}],['KeyD','右侧',()=>{s.pan+=.502}],['KeyF','留影',()=>Trips.snapshot(name+' · '+works[j])],['KeyQ','返回',()=>Trips.leave()]],
         enter:()=>Trips.status(t.id+' 座天台 · '+works[j],'拖动查看雕塑与天际线。'),
         lens:()=>Trips.gaze(at(X+2.428*sin(s.pan),y+1.228+.573*s.tilt,Z+2.428*cos(s.pan)),at(X,y+1.008,Z),53)
       };Trips.begin(s)
     });
     // A second pair of covers, at the outside edge of the terrace.
     const u=t.x+t.s*4.256,z=t.z-5.959;
     table(u,y,z,t.s,v);
     // Raked timber wind screen on bronze shoes at the outside edge.
     const edge=t.x+t.s*6.37;
     for(let j=-5;j<=5;j++){
       const h=1.729+.287*cos(j*.49+v);
       q.panel(edge,y+h*.5,z+.224*j,.138,h,.087,ash,oak,0,[0,.49*t.s,0]);
       q.panel(edge,y+.081,z+.224*j,.175,.162,.13,gold,metal)
     }
     box(edge,z,.211,2.417,y,y+2.021,'screen');
     for(let j of S){
       const z0=Z+j*1.863;
       const u0=X-t.s*1.333;
       q.disc(u0,y+.267,z0,.396,.53,slate,metal,18);
       q.disc(u0,y+.534,z0,.406,.021,gold,metal,18);
       box(u0,z0,.787,.787,y,y+.912,'planter');
       for(let i=0;i<17;i++){
         const a=i*2.4,w=.13+.053*sin(i),l=.687+.314*sin(i*1.42),r=.424+.288*cos(i*2.36);
         const p=(t,s)=>[u0+r*cos(a)*t-s*w*sin(a),y+.542+l*(t*1.6-.917*t*t)-.041*abs(s),z0+r*sin(a)*t+s*w*cos(a)];
         for(let k of S)q.face(p(0,0),p(.585,k),p(1,0),p(.535,0),k<0?0x327758:0x92ad5c,plain)
       }
     }
     act(u,y,z+1.46,1.11,'露台餐席 · '+plates[v],()=>taste(u,y,z,v))
   }
   function drink(x,y,z,j){
     // Two-piece glass with a rolled lip and a hollow well above the drink.
     const pos=(a,r,h)=>[x+r*cos(a),y+h,z+r*sin(a)];
     const profile=[[.051,0],[.054,.015],[.068,.192],[.063,.198],[.059,.194],[.046,.025]];
     for(let k=0;k<14;k++){
       const a=TAU*k/14,b=TAU*(k+1)/14;
       for(let i=1;i<profile.length;i++){
         const A=profile[i-1],B=profile[i];
         q.face(pos(a,...A),pos(a,...B),pos(b,...B),pos(b,...A),i===3?milk:0xa1cad5,i===3?plain:glass)
       }
     }
     q.disc(x,y+.084,z,.048,.123,j===1?0xcb6841:0xeb9b44,plain,14);
     q.disc(x,y+.149,z,.052,.009,j===1?0xec9259:0xffc479,plain,14);
     q.disc(x,y+.011,z,.052,.012,0x8db6be,glass,14);
     q.pole([x,y+.04,z],[x+.077*j,y+.262,z-.007],.004,gold,metal,5);
     q.pole([x+.043*j,y+.182,z-.021],[x+.043*j,y+.182,z-.012],.041,0xf4a035,plain,12);
     q.pole([x+.043*j,y+.182,z-.012],[x+.043*j,y+.182,z-.009],.034,0xffec97,plain,12)
   }
   function table(u,y,z,s,v){
     q.disc(u,y+.046,z,.389,.087,slate,metal,16);
     q.disc(u,y+.421,z,.072,.742,gold,metal,12);
     q.disc(u,y+.747,z,.725,.081,ash,oak,32);
     q.disc(u,y+.799,z,.72,.023,milk,plain,32);
     for(let j of S){
       place('dish'+(v+(j===1?1:0))%4,u+j*.33,y+.8105,z,j*PI/2,1);
       place('cane',u+j*1.093,y,z,-j*PI/2,1);
       drink(u+j*.19,y+.811,z+.365,j);

     }
     box(u,z,2.941,1.42,y,y+1.048,'seat')
   }
   function dining(t,y,H){
     const s=t.s,u=t.x-s*4.431,z=-5.083;
     // A fitted pantry, separate from the entrance and from the staff
     // circulation beside the lift. Open service pass at counter height.
     q.panel(u,y+.463,z,3.321,.913,.94,walnut,oak);
     q.panel(u,y+.95,z,3.452,.084,1.031,milk,plain,.019);
     box(u,z,3.46,1.044,y,y+1.044,'counter');
     for(let j of S){
       q.panel(u+j*1.628,y+1.246,z-.284,.056,2.438,.083,gold,metal);
       q.panel(u+j*.784,y+.497,z+.477,1.51,.762,.027,ash,oak);
       q.panel(u+j*.784,y+.754,z+.512,.318,.025,.042,gold,metal);
       place('dish'+(v+(j===1?1:0))%4,u+j*.586,y+.992,z,j*.65,1);
       box(u+j*1.628,z-.284,.064,.091,y+.943,y+2.479,'post')
     }
     q.panel(u,y+2.423,z-.286,3.399,.138,.431,slate,metal);
     q.panel(u,y+2.343,z-.21,3.235,.027,.162,warm,lit);
     q.panel(u,y+1.769,z-.42,3.344,.941,.087,slate,metal);
     R8.plaque(ctx.group,u,y+1.769,z-.367,['风翼食堂','泉畔小馆','灯塔餐室','岩庭茶宴'][v],plates[v]+'    /    '+plates[(v+1)%4],3.226,0);
     box(u,z-.42,3.344,.096,y+1.29,y+2.251,'sign');
     const back=z-2.363;
     q.panel(u,y+.445,back,3.346,.881,.707,slate,metal);
     q.panel(u,y+.925,back,3.382,.079,.734,ash,oak);
     box(u,back,3.386,.743,y,y+1.422,'counter');
     q.panel(u-.804,y+.955,back,.832,.04,.479,0x67848e,metal);
     q.pipe([[u-.818,y+.95,back-.251],[u-.818,y+1.401,back-.251],[u-.818,y+1.415,back],[u-.818,y+1.298,back]],.019,gold,metal,7,12);
     for(let j=0;j<4;j++)q.disc(u+.082+j*.366,y+1.124,back,.129,.318,j%2?milk:copper,plain,14);
     for(let j=0;j<4;j++)q.disc(u+1.199,y+1.008+.031*j,z,.183,.032,milk,plain,14);
     const X=t.x-s*4.806;
     table(X,y,4.882,s,v);
     act(X,y,3.395,1.084,'临窗餐桌 · '+plates[v],()=>taste(X,y,4.882,v));
     for(let j of S){
       q.panel(X+j*.758,y+H-1.105,4.882,.015,1.521,.015,gold,metal);
       q.disc(X+j*.758,y+H-1.882,4.882,.26,.169,gold,metal,18);
       q.disc(X+j*.758,y+H-1.977,4.882,.199,.043,warm,lit,18)
     }
   }
   function finish(){
     for(const t of towers){
       for(const i of t.open){
         const p=t.stops[i],r=t.offices[i];
         site.decks.push({id:ctx.id+'_'+t.id+'_'+(i+1),tower:t.id,floor:i+1,height:levels[i],name:t.labels[i],
           company:r?.business.name||'',task:r?.business.task||'',peer:i===B?(t.id==='A'?'B':'A'):null,
           rooms:r?['梯厅','会议室','开放工位','设备档案','静音小间','卫生间','项目台','茶水休息区']:[],stop:{...p},desk:r?.address||null})
       }
     }
     const unique=[...new Set(site.objects.map(o=>o[2]))];
     site.rows=unique.map(y=>({y,public:true,site,objects:site.objects.filter(o=>o[2]===y)}));
     // Scene and floor vectors are retained, not the host modelling batches.
     site.ctx={at:ctx.at,group:ctx.group}
   }
   return {site,finish,bridge,place,roof,dining,taste,label,company}
 }
 const active=new Set();
 function ensure(r,lod){
   if(r.live?.lod===lod)return;
   drop(r);
   const parent=r.site.ctx.group;
   const group=R8.group(r.public?'双塔 · 屋顶与餐席':r.business.name+' · '+r.dept,parent);
   let redraw,animate;
   if(r.public){
     batches(group,r.objects,lod===2?1:0);
     if(lod===2){
       const q=R8.model(group,false);
       for(const [key,X,Y,Z,a] of r.objects){
         if(!key.startsWith('dish')||abs(Y-r.y)>.002||!r.site.objects.some(([k,x,y,z])=>k==='cane'&&abs(z-Z)<.05&&abs(Y-y-.811)<.012))continue;
         const j=Math.sign(a),x=X-j*.077,z=Z-.413;
         const c=j>0?0x588c81:0x923d40;
         for(let k=0;k<3;k++){
           q.panel(x+.009*k,Y+.005+k*.007,z+.003*k,.254-.026*k,.009,.126-.018*k,k===1?0xe3cc96:c,wool,0,[0,.052*k*j,0]);
           q.pole([x-.119+.022*k,Y+.006+k*.007,z+.058-.008*k],[x+.116-.003*k,Y+.006+k*.007,z+.058-.008*k],.004,c,wool,6)
         }
         for(let k of S)q.panel(x+.03,Y+.014,z+k*.063,.039,.024,.004,gold,metal);
         q.panel(x+.03,Y+.027,z,.041,.006,.129,gold,metal);
         q.disc(x+.03,Y+.032,z,.022,.006,slate,metal,12);
         for(let i=0;i<5;i++)q.disc(x+.03+.011*cos(TAU*i/5),Y+.036,z+.011*sin(TAU*i/5),.006,.005,0xf8d089,metal,7)
       }
       q.end()
     }
   }
   else{
     group.position.set(r.t.x,r.y,0);
     ({redraw,animate}=fitout(r,group,lod))
   }
   let bytes=0;
   group.traverse(o=>{
     if(!o.geometry||o.geometry.userData.shared104||o.userData.artwork103!=null)return;
     for(let a of Object.values(o.geometry.attributes))bytes+=a.array.byteLength;
     bytes+=o.geometry.index?.array.byteLength||0;
     if(o.material.userData.own104){const c=o.material.map.image;bytes+=c.width*c.height*4}
   });
   // Visitors can also walk straight to the coffee machine or window
   // sofa. Use the host's ephemeral-action convention (as for active
   // plots), so an empty office registers no extra global prompts.
   const prompts=[];
   if(!r.public&&typeof acts!=='undefined'){
     for(const [dx,z,label,j] of [[4.788*r.hand+.542,5.916,'茶咖自助 · 萃取咖啡',3],[-4.519*r.hand,6.872,'商务休息区 · 临窗入座',2]]){
       const p=r.site.ctx.at(r.t.x+dx,r.y,z);
       const entry=R8.action(p.x,p.y,p.z,1.018,label,()=>surveyTour(r,j),()=>!!r.live&&abs(P.y-p.y)<.741,.493);
       entry.reach10=Interaction10.access;prompts.push(entry)
     }
   }
   r.live={group,lod,bytes,redraw,animate,prompts};active.add(r);
   metrics.loads++;metrics.buffers+=bytes;metrics.peakBytes=max(metrics.peakBytes,metrics.buffers);
   metrics.active=active.size;metrics.peak=max(metrics.peak,active.size)
 }
 function drop(r){
   if(!r.live)return;
   const {group,bytes,prompts}=r.live;group.removeFromParent();
   for(const entry of prompts){
     const index=acts.indexOf(entry);if(index>=0)acts.splice(index,1);
     if(state.nearest===entry)state.nearest=null
   }
   group.traverse(o=>{
     if(!o.geometry||o.userData.artwork103!=null)return;
     if(o.isInstancedMesh)o.dispose();
     const data=o.geometry.userData;
     if(data.code104&&--data.users104===0){
       geoCache.delete(data.code104);o.geometry.dispose()
     }else if(!data.shared104)o.geometry.dispose();
     if(o.material.userData.own104){
       const map=o.material.map;map.dispose();map.image.width=map.image.height=1;o.material.dispose()
     }
   });
   metrics.buffers-=bytes;r.live=null;active.delete(r);metrics.active=active.size;metrics.drops++
 }
 // Camera, not P, decides detail for third person, trip lenses and photos.
 // Only the current height band expands. Floors passed in a moving lift
 // need no furniture inside the opaque car.
 let stamp=0;
 function update(cam,quality=2){
   const eye=cam.position,mark=++stamp;
   const session=Trips.active;
   const moving=typeof Lift10!=='undefined'&&Lift10.state?.phase==='cruise';
   for(const site of sites){
     const x=eye.x-site.origin.x,y=eye.y-site.origin.y,z=eye.z-site.origin.z;
     if(abs(x)>63||abs(z)>48)continue;
     for(const r of site.rows){
       const dy=abs(y-r.y-1.26);
       if(dy>(quality===0?5.9:9.4))continue;
       const dist=min(...r.objects.map(o=>hypot(o[1]-x,o[3]-z,dy)));
       if(dist>(quality===0?21:35))continue;
       // A public row's origin is the support plane of the plate, not
       // the diner's feet. Only the requested table gets the low-tier
       // exception, including the raised breakfast counters.
       const seat=session?.seat104;
       const seated=seat&&dist<3.8&&abs(site.origin.y+r.y-seat.y-.8)<.059&&
         r.objects.some(([key,u,,v])=>key.startsWith('dish')&&hypot(site.origin.x+u-seat.x,site.origin.z+v-seat.z)<.47);
       r.mark=mark;ensure(r,(seated||quality&&dist<(r.live?.lod===2?15:13))?2:1)
     }
     if(moving)continue;
     for(const r of site.rooms){
       const dy=y-r.y,dist=hypot(x-r.t.x,z-r.t.z),loaded=!!r.live;
       if(dy<-.117||dy>r.H+.355||dist>(quality===0?18:30)+(loaded?2:0))continue;
       const focus=session?.officeView104===r.address.id;
       r.mark=mark;ensure(r,(focus||quality&&dist<(r.live?.lod===2?14:12))?2:1)
     }
   }
   for(const r of active)if(r.mark!==mark)drop(r);
   if(menuMat&&!active.size){menuMat.dispose();menuMat=null}
 }
 detailCallbacks.push(update);
 function directory(){return sites.flatMap(s=>s.decks.map(d=>({...d,site:s.id,region:s.region,building:s.name})))}
 function arrivals(){
   return sites.flatMap(s=>s.towers.map(t=>{
     const p=t.stops[0];
     return {id:s.id+'_'+t.id,name:s.name+' '+t.id+' 座 · '+t.tenant,region:s.region,category:'办公',
       x:p.x,y:p.y,z:p.z,yaw:0,pitch:p.pitch,levels:t.n,
       description:'在一楼观景梯选层，'+(t.offices.find(Boolean).floor)+'F 起可参观办公区，'+s.decks.find(d=>d.peer).floor+'F 可步行换塔。'}
   }))
 }
 function floorPlan(id){
   for(const s of sites){
     const r=s.rooms.find(k=>k.address.id===id);
     if(r)return {origin:s.ctx.at(r.t.x,r.y,0),floor:r.floor,height:r.H,company:r.business.name,room:r.dept,
        hand:r.hand,layout:r.layout,pieces:survey(r)}
   }
   return null
 }
 return {create,sites,arrivals,directory,floorPlan,update,metrics}
})();
