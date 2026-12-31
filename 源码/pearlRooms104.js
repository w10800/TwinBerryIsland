// 澜江南岸. Each row is a real floor, then four rooms in this order:
// local −x and +x at the rear, then −x and +x facing the river.
// One geometric plan serves doors, collision, routing, activities and render.
const PearlRooms104=(()=>{
 'use strict';
 const programs={
  pbD1:[],
  pbD2:['层酥工房 mix dough loaves pastry','初潮早午餐 dough sweets dine brew'],
  pbD3:['菜篮料理课堂 mix kitchen produce dine'],
  pbD4:['轻舟器材室 paddle kit seasport lounge','晨练恢复室 shower rest yoga tonic','远航俱乐部 mail paddle lens tea'],
  pbD5:['烘豆与手冲 brew sweets beans pastry'],
  pbD6:['旅行补给站 bag travel mail brew','亲子和室 twin bath play tea','船长夜读 bed study books lounge','听潮套间 bath bed tea lens'],
  pbE1:['鲜花工作室 bouquet wrap garden tea','干花与香氛 weave bouquet scent mail'],
  pbE2:['版型研究室 tailor cut clothes fitting','染线工房 dye weave fitting fabric','量体与试样 cut fitting tailor clothes','度假配饰 weave wrap accessory fitting','礼服沙龙 fitting tailor tea clothes'],
  pbE3:['焙茶与茶器 brew pottery leaf tea','四季茶菓子 dough sweets tea pastry','水庭雅集 study bouquet leaf lounge'],
  pbE4:['更衣与备品 bag shower care rest','温石汤坊 shower bath rest tonic','兰香双汤 bath bath bouquet tea','静心舒展 rest shower yoga care','芳香调配 dye bouquet scent rest','夕照泡浴 bath shower lounge tonic','雾隐静室 rest bath tea yoga'],
  pbE5:['明档料理 kitchen fresh dine tea','夜宴包厢 kitchen diningbar feast lounge','西点试味 mix dough sweets pastry','落日晚餐 kitchen cellar dine feast'],
  pbE6:['到埠会客厅 bag mail travel tea','晨光双床 twin bath study brew','家庭小筑 twin bed play bath','长住书院 study bed books tea','汀兰花阁 bed bouquet bath garden','水岸旅拍 fitting twin lens lounge','江景汤房 bath bed rest tea','鹭庭顶套 bed bath feast lounge']
 };
 const catalogue={
  loaves:['窑烤柜','loaf bread bun'],sweets:['果酱西点','cake jam bun'],produce:['农场直采','berry milk bread'],
  kit:['骑行补给','socks kit water'],seasport:['水上装备','goggles towel sun'],tonic:['鲜果饮','juice berry water'],
  lens:['旅行摄影','lens postcard sun'],beans:['烘焙吧','coffee milk bun'],travel:['行装选品','kit towel sunscreen'],
  books:['案头小物','postcard lamp tea'],garden:['花房选品','flowers tea shell'],scent:['洗浴香氛','soap oil flowers'],
  clothes:['样衣试穿','breeze orchid grove'],fabric:['织品与配搭','towel socks sun'],accessory:['帽饰手信','sun shell socks'],
  leaf:['茶礼陈列','tea jam cake'],care:['泡浴备品','towel soap sunscreen'],fresh:['码头食材','fish salt oil'],cellar:['餐前果饮','juice water berry']
 };
 const titles={mix:'打发工位',dough:'层酥整形',kitchen:'开放备餐',pastry:'甜点席',brew:'手冲工房',dine:'双人餐叙',feast:'长桌家宴',lounge:'沿江会客',
   mail:'江岸书信',paddle:'桨板工房',shower:'盥洗区',rest:'休养榻',yoga:'伸展室',twin:'双榻客房',bed:'景观卧室',bath:'石浴间',play:'拼色游艺',
   study:'静读书房',bag:'行李寄存',bouquet:'花艺案',wrap:'包装台',weave:'手织工房',fitting:'独立试衣间',cut:'裁剪工位',tailor:'立裁间',dye:'配色工坊',
   pottery:'茶器鉴赏',tea:'临窗茶席',diningbar:'佐餐茶吧'};
 const names=(lot,n,inn)=>['沿江店堂',inn?'江景休息套间':'二楼会客廊',...programs[lot.id].map(line=>line.split(' ')[0]),'天台与望远镜'];
 const sites=[],active=new Map(),sides=[-1,1];
 const {oak,travertine:stone,brushed:metal,wool,softGlass,model,hash,group,lerp:L}=R8;
 const gold=0xc49758,pale=0xefdcb6,snow=0xfff7df,brown=0x684938,ink=0x213745,reed=0x69978d,clay=0xc17659,tea=0x9c754f;
 const glazing=R8.phong('澜江 · 夹层窗',0xffffff,87,0x639296,{vertexColors:true,transparent:true,opacity:.29,depthWrite:false});
 glazing.forceSinglePass=true;glazing.userData.islandLight=true;
 glazing.customProgramCacheKey=()=>'pearl/shore104/1';
 glazing.onBeforeCompile=s=>{
   s.uniforms.evening104=nightMix;
   s.fragmentShader='uniform float evening104;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 e104=normalize(vViewPosition);
    float edge104=pow(1.-clamp(abs(dot(e104,normal)),.001,1.),3.);
    float far104=smoothstep(26.,53.,length(vViewPosition));
    vec3 sky104=mix(vec3(.123,.251,.348),vec3(.039,.071,.125),evening104);
    outgoingLight=mix(outgoingLight,sky104,.28+.57*far104);
    outgoingLight+=vec3(.085,.039,.011)*evening104*far104;
    diffuseColor.a=min(.95,.175+.44*edge104+.657*far104);
    #include <opaque_fragment>`)
 };
 const lamp=R8.phong('澜江 · 乳光灯罩',0xffeeca,24,0x514434,{emissive:0xffca82,emissiveIntensity:.38});
 lamp.userData.islandLight=true;
 const stats={built:0,evicted:0,peak:0};
 function location(at,x,h,z,yaw=0,pitch=-.08){
    const p=at(x,h,z);return {x:p.x,y:p.y,z:p.z,yaw,pitch}
 }
 const privateRoom=t=>['bed','twin','bath','shower','rest','fitting'].includes(t);
 function install(ctx,info){
    const {lot,at,box}=ctx,{title,level,stops,names,inn}=info;
    const region=lot.group==='E'?'汀兰里':'海风市街';
    const site={id:lot.id,name:title,region,category:'澜江南岸',...location(at,0,0,lot.d/2,-lot.a),
      description:region+' · '+level.length+' 层，电梯右侧面板可选全部楼层。',levels:[]};
    const plan={ctx,info,site,floors:[]};sites.push(plan);
    const seed=lot.group==='E'?lot.index+6:lot.index;
    for(let j=0;j<level.length;j++){
      const h=level[j],roof=j===level.length-1,code=lot.id+'F'+(j+1);
      const dir={id:code,name:names[j],number:j+1,label:names[j],...stops[j],entry:{...stops[j]},panel:location(at,1.48,h,-1.76,-lot.a),rooms:[]};
      // Guide yaw looks out of the lift. The call point faces its control.
      site.levels.push(dir);
      const q={plan,code,dir,h,j,seed:10437+seed*103+j*19,roof,rooms:[],walls:[]};
      plan.floors.push(q);
      if(j<2||roof){
         if(roof)for(let k of sides){
           const z=min(3.796,info.section(j,0)[0][1]-2.41);
           box(k*4.104,z,1.578,.696,h,h+.889,'seat');
           ctx.action(k*4.104,h,z+.994,1.25,'廊端 · 看江',()=>info.view('廊端',k*4.104,h+1.277,z+.094,0,-.105,true))
         }
         const defs=roof?[['天台茶座',-4.829,2.06],['观江镜',0,3.669],['天台茶座',4.829,2.06]]:
            j===0?[[title+' · 左席',-6.51,.481],[title+' · 右席',6.51,.481],['临江橱窗',6.833,lot.d/2-6.8]]:
              [[inn?'江景卧榻':'会客廊',-6.641,inn?-2.056:-2.025],[inn?'晨光套间':'会客廊',6.641,inn?-2.056:-2.025],['河景阳台',0,5.281]];
         defs.forEach(([name,x,z],i)=>dir.rooms.push({id:code+'-'+(i+1),name,...location(at,x,h,z,-lot.a)}));
         continue
      }
      q.high=level[j+1]-h-.34;
      const track=info.envelopes[j],left=track[0][0][0],right=track[16][0][0];
      function edge(x,front){
         const t=clamp(16*(x-left)/(right-left),0,16),k=min(15,Math.floor(t)),s=front?0:1;
         return L(track[k][s][1],track[k+1][s][1],t-k)
      }
      const seatZ=min(track[7][0][1],track[8][0][1],track[9][0][1])-1.01;
      box(0,seatZ,3.292,.787,h,h+.687,'seat');
      ctx.action(0,h,seatZ-1.216,1.23,'江窗 · 入座',()=>info.view('河畔窗台',0,h+1.339,seatZ+.071,0,-.135,true));
      function wall(x,z,w,d,type='panel',hi=q.high,bottom=0){
         if(w<.01||d<.01)return;
         q.walls.push({x,z,w,d,type,hi,bottom});
         box(x,z,w,d,h+bottom,h+hi,type==='head'?'lintel':type==='case'?'case':'wall')
      }
      function opening(x0,x1,z,u,r,mode,rotate=false){
         const cut=(a,b,kind,hi,bt)=>rotate?wall(z,(a+b)*.5,.164,b-a,kind,hi,bt):wall((a+b)*.5,z,b-a,.164,kind,hi,bt);
         cut(x0,u-r,mode);cut(u+r,x1,mode);cut(u-r,u+r,'head',q.high,2.421);
         for(let k of sides)cut(u+k*r-.052,u+k*r+.052,'jamb',2.421)
      }
      const roles=programs[lot.id][j-2].split(' ').slice(1);
      // A transverse foyer connects both service doors. The two river rooms
      // open off a central promenade or, on public floors, a second wide bay.
      for(let s of sides){
         const end=s<0?-left:right,dx=s<0?0:1;
         const core=2.39+.481*((seed+j+dx)%3),doorZ=2.367+.309*((seed+j+2*dx)%3);
         const k=roles[dx],t=roles[dx+2],doorX=4.42+.387*((seed*2+j+dx)%3);
         const xwall=2.239,back=edge(s*xwall,false),front=edge(s*core,true);
         wall(s*xwall,(back-2.61)/2,.161,-2.61-back,'rib');
         opening(s<0?-end:xwall,s<0?-xwall:end,-2.61,s*doorX,1.008,privateRoom(k)?'rib':'window');
         opening(.16,front,s*core,doorZ,privateRoom(t)?.99:1.209,privateRoom(t)?'rib':'window',true);
         if(!privateRoom(t)&&end-core>8.93&&(j+seed+dx)%2){
            opening(s<0?-end:core,s<0?-core:end,.16,s*(end-2.26),1.092,'window')
         }else wall(s*(end+core)/2,.16,end-core,.157,privateRoom(t)?'rib':'window');
         // The inner edge of each niche stays outside the swept path of a player
         // turning through a 1.9 m door. Screens do not span the opening.
         for(const river of [false,true]){
            const role=river?t:k,inner=river?core:xwall,span=end-inner;
            const x=s*(inner+span*(river?.437:.506));
            const backZ=edge(x,false);
            const z=river?3.49+.282*((seed+dx+j)%3):L(backZ,-2.61,.39);
            const name=catalogue[role]?.[0]||titles[role],id=code+'-'+(dx+(river?3:1)),f=river?-1:1;
            const u=river?s*core:s*doorX,v=river?doorZ:-2.61;
            const large=['bath','twin','bed','rest'].includes(role);
            const arrival=river?1.658:-4.027;
            const entry=location(at,u,h,v,river?s*PI*.5-lot.a:-lot.a);
            const data={id,name,role,entry,...location(at,x,h,arrival,(river?PI:0)-lot.a,-.177)};
            dir.rooms.push(data);
            const room={id,q,x,z,end,s,f,river,role,name,inner,span,u,v,arrival,edge,data,large,limits:[]};q.rooms.push(room);
            function furniture(px,pz,w,d,hi,kind='seat'){
               room.limits.push([px,pz,w,d,hi]);box(px,pz,w,d,h,h+hi,kind)
            }
            const seated=['lounge','tea','feast','dine','pastry','diningbar','study','play','yoga'].includes(role);
            room.seated=seated;
            if(role==='bed'||role==='twin'||role==='rest'){
               room.beds=role==='twin'?[-.818,.818]:[0];
               for(let off of room.beds)furniture(x+off,z,role==='twin'?1.37:2.032,2.309,1.229,'bed');
               for(let k of sides)furniture(x+k*(role==='twin'?1.92:1.367),z-.764*f,.566,.597,.611)
            }else if(role==='bath')furniture(x,z,2.226,1.36,1.02,'pool');
            else if(role==='fitting'||role==='tailor'){
               for(let k of sides)furniture(x+.941*k,z,.99,.909,1.867,'case')
            }else if(role==='shower')furniture(x,z,2.87,1.206,1.77,'counter');
            else if(role==='yoga')furniture(x,z,2.271,1.105,.499);
            else if(seated){
               const n=role==='feast'?2:1;
               furniture(x,z,n===2?3.526:1.959,1.15,.789,'counter');
               for(let k of sides)for(let off of n===2?[-.683,.683]:[0])furniture(x+k*(n===2?2.198:1.393),z+off,.678,.688,.89)
            }else{
               const wide=role==='clothes'?3.951:3.421;
               room.width=wide;
               furniture(x,z,wide,1.248,.914,'counter')
            }
            // An outer alcove, accessible along the room's clear aisle.
            const ax=s*(end-.965),az=river?L(.16,edge(ax,true),.48):L(edge(ax,false),-2.61,.57);
            const length=min(river?edge(ax,true)-1.57:-edge(ax,false)-4.13,3.59);
            room.alcove={x:ax,z:az,length};
            furniture(ax,az,.881,length,large?1.011:2.293,'case');
            if(span>9.1){
               const bnd=s*(end-2.647),a=river?edge(bnd,true):edge(bnd,false),height=privateRoom(role)?2.526:1.719;
               const l=river?max(1.103,a-4.236):max(1.168,-a-6.211);
               wall(bnd,a+f*(l/2),.121,l,large?'rib':'screen',height)
            }
            // Low freestanding work islands give a different plan from the
            // sheltered reading and bathing rooms.
            const backroom=role==='bed'||role==='twin'||role==='rest'||role==='bath';
            if(!river&&backroom)wall(x,z-1.245,role==='twin'?4.488:3.562,.159,'rib',2.36);
            if(!large&&role!=='shower'&&role!=='yoga'){
               const width=min(span*.536,4.217);
               const range=Array.from({length:11},(_,i)=>edge(x+width*(i/10-.5),river));
               const far=river?min(...range):max(...range),cz=far+f*.832;
               if((z-cz)*f>1.957&&width>3.52){
                  room.case={x,z:cz,w:width};furniture(x,cz,width+.064,.716,['tailor','fitting','weave','clothes','cut','dye','fabric'].includes(role)?2.441:.852,'case')
               }
            }
            register(room)
         }
      }
      wall(0,-7.836,4.491,.307,'panel');
      const atRear=edge(0,false);
      if(atRear< -7.96)wall(0,(atRear-7.96)*.5,4.352,-7.96-atRear,'panel')
    }
    for(let lv of site.levels)lv.rooms.sort((a,b)=>a.id.localeCompare(b.id));
    return site
 }
 function register(r){
   const {q,role,x,z,f,name,arrival}=r,{ctx,info}=q.plan;
   const h=q.h;
   let action,label=name;
   const goods=catalogue[role];
   if(goods){
      const list=goods[1].split(' '),step=role==='clothes'?1.248:1.019;
      const stock=list.map((key,i)=>({key,x:(i-1)*step,z:0,y:.914,tagZ:role==='clothes'?.555:.372,pack:false,scale:1}));
      action=ctx.counter((q.j+1)+'F '+name,x,h,z,f<0?PI:0,stock);label+=' · 挑选'
   }else if(['bed','twin','rest','yoga'].includes(role)){
      action=()=>info.slow(name,x+(role==='twin'?.818:0),h,z+.157);label+=' · 免费小憩'
   }else if(role==='fitting'||role==='tailor'){
      action=()=>Outfit9.fitting(['breeze','orchid','grove'][q.seed%3]);label+=' · 试穿'
   }else if(['mail','bag','bath','shower','kitchen','dine','feast','pastry','diningbar','wrap','bouquet'].includes(role)){
      const service={mail:'post',bag:'luggage',bath:'spa',shower:'shower',kitchen:'restaurant',dine:'restaurant',feast:'dining',pastry:'bakery',diningbar:'cafe',wrap:'mall',bouquet:'florist'}[role];
      action=()=>role==='mail'||role==='bag'?Life9.service(service):Life9.open('service',service);
      label+=' · '+({bath:'泡浴',shower:'冲洗',bag:'寄取',mail:'写明信片',wrap:'包礼物',bouquet:'扎花束'}[role]||'点单')
   }else if(['mix','dough','brew','weave','cut','dye','play','paddle','tea'].includes(role)){
      action=()=>lesson(r);label+=' · 体验'
   }else{
      action=()=>info.view(name,x+(r.seated?1.393:0),h+1.334,r.seated?z:arrival,r.seated?-1.351:f>0?PI:0,-.239,true);label+=' · 入座观赏'
   }
   const v=ctx.action(x,h,arrival,1.387,label,action);
   v.reach10=Interaction10.access;
   const guard=v.when;
   v.when=()=>{
      if(!guard())return false;
      const {x:X,z:Z,c,s}=ctx.lot;
      return ((P.x-X)*s+(P.z-Z)*c-z)*f>.499
   };
   r.action=v;r.data.activity=label
 }
 const sequences={mix:['低速拌合','搅打面糊','提起搅头'],dough:['压平面团','卷起两角','压紧尖端'],brew:['润湿滤纸','第一次注水','绕圈注水'],
   weave:['提综','投梭','打纬'],cut:['铺平布样','沿线剪裁','收拢纸样'],dye:['挑选底色','调和辅色','浸染丝线'],
   play:['转到海蓝','转到橘红','转到金黄'],paddle:['对齐尾端','装入尾鳍','校正板头'],tea:['温盏','醒茶','分茶']};
 // A hands-on rhythm exercise. The movable piece, not a HUD image, tracks the
 // player's timing. No persistence, award, purchase or inventory mutation.
 function lesson(r){
   const {role,name,q,x,z,f}=r,at=q.plan.ctx.at;
   const tasks=sequences[role],s={title:name,kind:'pearlCraft104'},goal=[.296,.71,.498];
   let count=0,last=-2,comment='',marker=0,still=0;
   const stage=group('工坊 · 手势',q.plan.ctx.group,x,q.h+(role==='play'||role==='tea'?.789:.914),z,f<0?PI:0);
   const track=model(stage,false);
   track.panel(0,.014,.475,1.437,.028,.078,brown,oak);
   for(let i=0;i<=20;i++)track.panel((i-10)*.068,.031,.475,.007,.006,i%5?.03:.062,gold,metal);
   track.end();
   const cursor=group('铜滑尺',stage),success=group('对位',stage);
   const result=[];
   for(let j=0;j<3;j++){
      const part=group(tasks[j],stage),tool=model(part,false),dx=(j-1)*.225;
      const tint=[reed,clay,gold][j],stroke=(a,b,c,r=.011)=>tool.pole(a,b,r,c,metal,7);
      if(role==='weave'){
         // The loom's warp and the progressively woven fabric share one frame.
         for(let k=0;k<7;k++){
            const h=.421+j*.116+k*.016;
            stroke([-.491,h,-.033+.375*(h-.063)],[.491,h,-.033+.375*(h-.063)],k%4?tint:snow,.008)
         }
      }else if(role==='cut'||role==='dye'){
         for(let k=-7;k<8;k++){
            const a=dx+.014*k;
            tool.panel(a,.029+.014*j,-.051,.016,.009,.537,k%4?tint:snow,wool)
         }
      }else if(role==='play'){
         for(let k=-2;k<=2;k++)tool.disc((j-1)*.15,.062,k*.15,.049,.032,tint,metal,8)
      }else if(role==='paddle'){
         const u=(j-1)*.344;
         for(let k of sides)stroke([u-.092,.14,k*.167],[u+.092,.14,k*.167],tint,.016)
      }else if(role==='tea'||role==='brew'){
         const X=role==='tea'?[-.611,0,.611][j]:[-.654,0,.654][j];
         const Y=j===1?(role==='brew'?.656:.394):.133,Z=j===1?(role==='tea'?-.057:0):(role==='tea'?.097:0);
         // Thin, widening hand-drawn wisps above the heated vessel.
         for(let k=-1;k<=1;k++){
            const p=(t,s)=>[X+.031*sin(7*t+j)+.027*k+s*(.002+.009*t),Y+.334*t,Z+.024*cos(7*t+k)];
            for(let n=0;n<8;n++)tool.face(p(n/8,-1),p(n/8,1),p((n+1)/8,1),p((n+1)/8,-1),snow,softGlass)
         }
      }else if(role==='mix'||role==='dough'){
         for(let k=-3;k<=3;k++){
            const a=.062+.369*j+k*.026;
            stroke([a,.145-.005*abs(k),-.088],[a+.017,.152-.005*abs(k),-.028],snow,.004)
         }
      }
      tool.end();part.visible=false;result.push(part)
   }
   const m=model(cursor,false);m.disc(0,.063,.475,.043,.033,gold,metal,12);m.end();
   const band=model(success,false);band.panel(0,.037,.475,.275,.008,.082,reed,lamp);band.end();
   s.buttons=[['Space','落位',()=>{
      if(count>=3||s.t-last<.225)return;
      last=s.t;
      if(abs(marker-goal[count])<.102){count++;comment='合拍';chime()}
      else comment=marker<goal[count]?'稍向右':'稍向左'
   }],['KeyR','重做',()=>{count=0;comment='';last=-2}],['KeyF','留影',()=>Trips.snapshot(name)],['KeyE','离开',()=>Trips.leave(true),'main']];
   s.tick=()=>{
      if(count<3){
         marker=.5+.477*sin(s.t*(1.77+count*.149));still=goal[count];
         Trips.status((count+1)+' / 3　'+tasks[count],s.t-last<.44?comment:'黄铜滑钮进入亮带时按空格')
      }else Trips.status(name+' · 三步完成','按 R 重做，或按 F 留影。');
      for(let i=0;i<3;i++){
         result[i].visible=count>i;
         if(role==='tea'||role==='brew')result[i].position.x=.027*sin(1.63*s.t+i)
      }
      cursor.position.x=(marker-.5)*1.36;success.position.x=(still-.5)*1.36
   };
   s.lens=()=>Trips.gaze(at(x+sin(s.pan)*1.33,q.h+1.78+.311*s.tilt,z+f*1.993),at(x,q.h+1.076,z),57);
   s.free=()=>{stage.parent.remove(stage);stage.traverse(o=>o.geometry?.dispose())};
   return Trips.begin(s)
 }
 // Contact falloff is batched once per floor. No lights, timers or render
 // targets survive eviction. Lift-height and window-light probes stay shared.
 let footMaterial;
 function shadowBatch(g,list){
    if(!list.length)return;
    if(!footMaterial){
       const tex=R8.canvasTexture(64,64,p=>{
          const fill=p.createRadialGradient(32,32,0,32,32,32);
          fill.addColorStop(0,'rgba(48,25,7,.69)');fill.addColorStop(.5,'rgba(48,25,7,.38)');
          fill.addColorStop(.83,'rgba(48,25,7,.065)');fill.addColorStop(1,'rgba(48,25,7,0)');
          p.fillStyle=fill;p.fillRect(0,0,64,64)
       },'河岸 · 接触影');
       footMaterial=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.813})
    }
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),footMaterial,list.length);
    const mx=new T.Matrix4();
    list.forEach(([x,y,z,w,d],i)=>mesh.setMatrixAt(i,mx.makeScale(w,1,d).setPosition(x,y,z)));
    mesh.name='河岸 · 家具投影';mesh.computeBoundingSphere();g.add(mesh)
 }
 function build(q,low){
    const {ctx,info}=q.plan,{accent}=info;
    const g=group(q.code+' · '+q.dir.name,ctx.group,0,q.h,0),m=model(g,false),objects=[];
    const shadows=[];
    const shade=(x,y,z,w,d)=>shadows.push([x,y,z,w,d]);
    const asset=(...a)=>{
        objects.push(a);
        const [id,x,y,z,,s=1]=a;
        const r={vase:.463,tea:.4,cup:.292,plate:.477,lantern:.376,teapot:.516,mixer:.732,croissant:.358,brewer:.395,loom:1.465,paddle:2.862}[id];
        if(r&&!low)shade(x,y+.002,z,r*s,r*s*(id==='paddle'?.322:id==='loom'?.433:.814))
    };
    const box=m.panel;
    const fill=(x,y,z,w,h,d,c,mat=stone,a=0)=>box(x,y+h*.5,z,w,h,d,c,mat,0,a?[0,a,0]:null);
    const post=(x,y,z,r,h,c=gold,mat=metal,n=9)=>m.disc(x,y+h*.5,z,r,h,c,mat,n);
    const pole=(a,b,r,c=gold,mat=metal)=>m.pole(a,b,r,c,mat,7);
    const line=(a,b,y,w,h,c,mat=oak)=>{
       const dx=b[0]-a[0],dz=b[1]-a[1];
       fill((a[0]+b[0])*.5,y,(a[1]+b[1])*.5,hypot(dx,dz),h,w,c,mat,Math.atan2(-dz,dx))
    };
    const tint=[0x2f6f6f,0xc8764d,0x506788,0x799282,0x8b5663][q.seed%5];
    function beam(x,z,w,d,h,mode,bottom){
       const vertical=w<d,l=max(w,d);
       function rail(t,y,b,k,c,mat,depth=.164,offset=0){
          fill(x+(vertical?offset:t),y,z+(vertical?t:offset),vertical?depth:b,k,vertical?b:depth,c,mat)
       }
       if(mode==='head'||mode==='jamb'||mode==='panel'){
          rail(0,bottom,l,h-bottom,mode==='panel'?accent:tea,oak,min(w,d));return
       }
       if(mode==='case')return;
       const open=mode==='window'||mode==='screen',sill=open?.724:.118;
       rail(0,0,l,.117,brown,oak);
       rail(0,.117,l,sill-.117+.002,pale,stone,.148);
       rail(0,sill,l,h-.105-sill,open?0x95b9bb:0xe3dac7,open?glazing:wool,open?.033:.133);
       rail(0,h-.105,l,.105,tea,oak);
       const n=max(1,Math.ceil(l/(open?1.022:.44)));
       for(let j=0;j<=n;j++){
          rail(L(-l/2+.025,l/2-.025,j/n),.097,.047,h-.099,j===0||j===n?gold:tea,oak,.177)
       }
       if(!low&&open){
          rail(0,sill-.035,l,.045,gold,metal,.18);
          rail(0,h-.212,l,.019,gold,metal,.112)
       }
    }
    function pendant(x,z,y,kind=0){
       post(x,y+.182,z,.012,q.high-y-.17);
       post(x,q.high-.053,z,.117,.051,brown,oak);
       post(x,y+.168,z,.049,.116);
       const r=kind?.29:.214;
       post(x,y-.004,z,r,.191,snow,lamp,14);
       for(let h of [y,y+.179])post(x,h,z,r+.007,.021,tea,oak,14);
       if(!low)for(let j=0;j<12;j++)post(x+r*cos(j*PI/6),y,z+r*sin(j*PI/6),.008,.184)
    }
    function worktop(x,z,w,d,y,clr=tea){
       const legs=w>1.54?sides:[0];
       for(let k of legs){
          const u=x+k*w*.321;
          fill(u,.011,z,.413,.071,d*.693,brown,oak);shade(u,.016,z,.997,d*1.142);
          fill(u,.082,z,.273,y-.161,d*.585,clr,oak);
          fill(u,.086,z,.281,.031,d*.606,gold,metal)
       }
       fill(x,y-.113,z,w-.132,.043,d-.117,gold,metal);
       fill(x,y-.07,z,w,.07,d,snow,stone)
    }
    function rug(x,z,w,d,c){
       fill(x,.002,z,w,.009,d,c,wool);
       for(let k of sides){
         fill(x,.012,z+k*(d/2-.117),w-.157,.003,.022,snow,wool);
         fill(x+k*(w/2-.117),.012,z,.022,.003,d-.213,snow,wool)
       }
       if(low)return;
       for(let j=0;j<14;j++)for(let k of sides){
          let X=x-w*.429+j*w*.066;
          fill(X,.012,z+k*(d/2-.203),.035,.003,.084,pale,wool,.536*k)
       }
    }
    function alcove(r){
       const {x,z,length:l}=r.alcove,s=r.s,role=r.role;
       const front=x-.439*s;
       fill(x,.002,z,.82,.1,l-.134,brown,oak);
       fill(x,.102,z,.873,.547,l,tea,oak);
       for(let j=-1;j<2;j++){
          const v=z+j*l/3;
          fill(front,.142,v,.029,.449,l/3-.029,pale,oak);
          fill(front-.029*s,.441,v,.023,.023,.265,gold,metal)
       }
       fill(x,.649,z,.901,.067,l,snow,stone);
       if(r.large){
          // Folded linen and an illuminated bedside console.
          for(let j=0;j<3;j++)fill(x,.716+.081*j,z,.48-.019*j,.08,.674,j===1?tint:snow,wool);
          asset('lantern',x,.716,z+.31*l);
          return
       }
       for(let k of sides)fill(x,.716,z+k*(l*.5-.048),.843,1.573,.082,brown,oak);
       fill(x+.375*s,.716,z,.069,1.566,l-.103,tint,oak);
       if(['fitting','tailor','cut','fabric','clothes','weave','dye'].includes(role)){
          pole([x,2.113,z-l*.5],[x,2.113,z+l*.5],.027);
          for(let j=-2;j<3;j++){
            const v=z+j*l*.155;
            for(let k of sides)pole([x,2.113,v],[x+k*.319,1.929,v],.019);
            pole([x-.319,1.929,v],[x+.319,1.929,v],.022);
            // Draped textiles, folded over individual bronze hangers.
            for(let k=0;k<8;k++){
              const a=x+.074*(k-4),b=a+.074;
              const cloth=(X,Y)=>[X,Y,v+.031*sin(31*(X-x))+.058*(1.914-Y)];
              m.face(cloth(a,1.93),cloth(b,1.93),cloth(b,.912+.044*cos(k)),cloth(a,.915+.042*cos(k-1)),[snow,clay,tint,reed,pale][j+2],wool)
            }
          }
          fill(x,2.243,z,.912,.063,l,tea,oak);return
       }
       for(let j=0;j<3;j++){
          const y=[.716,1.259,1.801][j];
          fill(x,y+.487,z,.874,.056,l,brown,oak);
          fill(x-.328*s,y+.469,z,.026,.018,l-.117,snow,lamp);
          if(low&&j!==1)continue;
          if(['tea','leaf','pottery','brew','feast','dine','kitchen','diningbar','pastry'].includes(role)){
             if(j===1)asset('teapot',x,y,z,PI*.5);
             for(let k of sides)for(let n=0;n<j+3;n++){
               post(x,y+n*.033,z+k*l*.282,.176-n*.007,.035,n%2?snow:reed,stone,12);
               post(x,y+.033*n+.031,z+k*l*.282,.177-n*.007,.007,gold,metal,12)
             }
          }else if(role==='bouquet'||role==='garden'||role==='wrap'){
             for(let k of [-1,0,1]){
                const Z=z+k*l*.276;
                post(x,y,Z,.133,.192,k?accent:reed,stone);
                for(let n=0;n<6;n++){
                   const a=n*2.4;
                   m.face([x,y+.158,Z],[x+.136*cos(a),y+.441,Z+.158*sin(a)],[x+.17*cos(a+.27),y+.464,Z+.18*sin(a+.27)],[x+.113*cos(a+.62),y+.406,Z+.138*sin(a+.62)],n%3?reed:clay,wool)
                }
             }
          }else{
             for(let k=0;k<9;k++){
                const Z=z+(k-4)*l*.085,h=.239+.157*hash(k+q.seed,j+120),c=[snow,clay,reed,pale,tint][(k+q.seed+j)%5];
                if(role==='bag'||role==='care'||role==='shower'){
                   if(k%3)continue;
                   for(let n=0;n<3;n++)fill(x,y+n*.097,Z,.477,.095,.44,n===1?tint:snow,wool)
                }else{
                   fill(x,y,Z,.383,h,.116,c,wool);
                   fill(x-.192*s,y+.103,Z,.008,.024,.106,gold,metal)
                }
             }
          }
       }
    }
    // Every window treatment is cut to the actual spline, including inward
    // corners. Rod, sashes and hem sit inside the glass track, clear of doors.
    function curtains(r){
       const {f,x,z,inner,end,s,river}=r;
       const span=min(r.span*.652,6.29);
       const pa=(u,v,d)=>[u,v,r.edge(u,river)+f*d];
       const n=12,H=q.high-.232;
       for(let i=0;i<n;i++){
          const u=x+span*(i/n-.5);
          pole(pa(u,H,.219),pa(u+span/n,H,.219),.022)
       }
       for(let k of sides){
          const X=x+k*(span*.5-.315);
          if((end-abs(X)<2.95||abs(X)-inner<.68))continue;
          pole(pa(X,H,.22),pa(X,q.high,.22),.024);
          for(let i=0;i<(low?6:18);i++){
             const point=(index,t)=>{
                const u=index/(low?6:18),v=(.56+.569*abs(.42-t))*(u-.5);
                const xx=X+v;
                return pa(xx,L(.062+.019*cos(u*TAU*5),H,t),.222+.065*sin(u*TAU*5))
             };
             for(let h=0;h<3;h++){
                const a=h/3,b=a+1/3;
                m.face(point(i,a),point(i+1,a),point(i+1,b),point(i,b),r.large?0xeecda2:q.seed%2?0xd1b898:0x95adac,wool)
             }
             if(!low&&i%3===0){const A=point(i,1);pole([A[0],A[1]-.061,A[2]],[A[0],A[1]+.027,A[2]],.016)}
          }
       }
    }
    function salon(r){
       const {x,z,f,s,role:t}=r;
       curtains(r);
       // The service credenza is aligned with the back half of each workroom.
       // It is deliberately offset so there is no unused gap behind a case.
       if(r.case){
          const {x:X,z:Z,w}=r.case;
          const c=['tea','leaf','dine','study','pottery','feast'].includes(t)?brown:accent;
          fill(X,.003,Z,w-.138,.156,.541,brown,oak);
          fill(X,.159,Z,w,.624,.657,c,oak);
          for(let i=-2;i<=2;i++){
             const u=X+w*i*.198;
             fill(u,.196,Z+f*.331,w*.189,.537,.024,pale,oak);
             fill(u,.62,Z+f*.36,.186,.017,.037,gold,metal)
          }
          fill(X,.783,Z,w+.064,.063,.716,snow,stone);
          const add=(id,u,k=1,a=0)=>asset(id,X+u,.846,Z,a,k);
          if(['fitting','tailor','weave','cut','clothes','fabric','dye'].includes(t)){
             for(let k of sides)post(X+k*(w*.5-.121),.841,Z-.12*f,.022,1.594);
             pole([X-w*.5+.101,2.414,Z-.12*f],[X+w*.5-.101,2.414,Z-.12*f],.026);
             for(let j=0;j<7;j++){
                const X0=X+(.42-j*.14)*w;
                for(let k of sides)pole([X0,2.41,Z-.12*f],[X0+k*.211,2.24,Z-.12*f],.012,brown,oak);
                pole([X0-.211,2.24,Z-.12*f],[X0+.211,2.24,Z-.12*f],.014,brown,oak);
                for(let side of sides)fill(X0+.137*side,2.183,Z-.12*f,.023,.072,.068,gold,metal);
                for(let n=0;n<10;n++){
                   function p(t,v){
                      return [X0+(t-.5)*(.359+.051*v),2.246-(.753+hash(j,q.seed)*.476)*v-.078*abs(t-.5),
                        Z+f*(.036*cos(22*t+v)-.112+.135*v)]
                   }
                   for(let v of [0,.5])m.face(p(n*.1,v),p(n*.1+.1,v),p(n*.1+.1,v+.5),p(n*.1,v+.5),[snow,reed,clay,pale,0x47537b,0x98604e,tint][j],wool)
                }
             }
          }else if(['dough','mix','pastry','loaves','sweets'].includes(t)){
             for(let u of [-1.31,-.92,-.53,.53,.92,1.31])add('croissant',u,.883,u*.46);
             add('lantern',0)
          }else if(t==='bouquet'||t==='garden'){
             add('vase',-1.116,1.246);add('vase',1.16,.865);add('lantern',0)
          }else{
             if(t==='brew'||t==='pottery'||t==='tea')add('teapot',0,.932);
             else papers(X,.846,Z);
             add('vase',-1.27,.924);
             add('lantern',1.318)
          }
          if(!low)shade(X,.005,Z,w*1.29,1.366);
       }
       if(r.large){
          if(!r.river){
             const X=x,Z=z-1.146;
             // Four-hand planed oak ledge, textile insert and an original river print.
             fill(X,2.293,Z,3.551,.075,.212,brown,oak);
             fill(X,2.253,Z+.079,3.245,.021,.049,snow,lamp);
             const n=t==='bath'?3:2;
             for(let i=0;i<n;i++){
                const u=X+(i-(n-1)*.5)*.816;
                fill(u,1.345,Z+.012,.662,.897,.041,brown,oak);
                fill(u,1.388,Z+.036,.588,.81,.022,pale,wool);
                const card=R8.printOn(g,art(q,s,n),u,1.789,Z+.052,.441,.72);
                const uv=card.geometry.attributes.uv;
                for(let k=0;k<4;k++)uv.setX(k,(i+uv.getX(k))/n);
                card.userData.riversidePaper=true
             }
          }
          if(t==='bath'){
             // Bath bridge spans the rim at the foot of the tub.
             fill(x+.45,.696,z,.423,.032,1.126,brown,oak);
             for(let i of [-1,0,1])fill(x+.449+.103*i,.728,z,.017,.006,.93,tea,oak);
             asset('cup',x+.446,.734,z+.204,0,.721);
             for(let k=0;k<2;k++)pole([x+.321,.785,z-.11-k*.126],[x+.563,.785,z-.11-k*.126],.057,k?snow:reed,wool);
             shade(x,.016,z,3.312,1.715,.81)
          }else shade(x,.016,z,t==='twin'?4.336:2.937,3.416,.84)
       }
       if(t==='fitting'||t==='tailor'){
          for(let k of sides)shade(x+k*.941,.016,z,1.411,1.456,.75)
       }
       if(t==='tea'||t==='dine'||t==='diningbar'||t==='pastry'||t==='feast'){
          const long=t==='feast';
          for(let k of sides){
             for(let v of long?[-.683,.683]:[0]){
                const u=x+(long?1.222:.611)*k;
                shade(x+k*(long?2.198:1.393),.016,z+v,1.135,1.162,.68);
                fill(u,.789,z+v*.444,.526,.006,long?.529:.683,accent,wool);
                if(!low)for(let a of sides)fill(u+k*.197,.796,z+v*.444+a*.084,.013,.002,.155,gold,metal)
             }
          }
          if(!low){
             if(t==='tea'||t==='diningbar'){
                fill(x,.789,z,.759,.027,.512,tea,oak);
                for(let i=-5;i<=5;i++)fill(x+.061*i,.816,z,.053,.012,.431,brown,oak)
             }else if(t==='dine'||long){
                for(let k of sides)for(let v of long?[-.683,.683]:[0]){
                   const X=x+k*(long?1.213:.597),Z=z+v*.444;
                   for(let h of sides){
                      fill(X,.796,Z+.222*h,.279,.012,.029,brown,oak);
                      fill(X-k*.117,.809,Z+.222*h,.136,.007,.031,gold,metal)
                   }
                   if(!long)asset('cup',X-k*.124,.795,z-.268,0,.621)
                }
             }
          }
       }
    }
    function setup(r){
       const {x,z,f,s,role:t,seated,span,width,large}=r;
       const dir=f<0?PI:0,h=.914;
       const add=(id,u,y,v,a=0,size=1)=>asset(id,x+u,y,z+f*v,a+dir,size);
       const shade=['tea','pottery','study','bed','twin'].includes(t);
       const motif=shade?0xb1c1ae:s<0?0xcbac8d:0xb0c3c3;
       const w=min(span*.693,5.724);
       rug(x,z,w,large?3.347:2.88,motif);
       const stripY=q.high-.127;
       for(let k=-3;k<=3;k++){
          fill(x,stripY,z+k*.495,w+.29,.127,.158,shade?tea:pale,oak);
          if(k===-2||k===2)fill(x,stripY-.022,z+k*.495,w-.239,.022,.043,snow,lamp)
       }
       if(t==='tailor'||t==='fitting'||t==='clothes'||t==='weave')pendant(x,z,2.469,true);
       else for(let k of sides)pendant(x+k*1.003,z,large?2.39:2.289,shade);
       alcove(r);salon(r);
       if(catalogue[t]){
          worktop(x,z,width,1.248,h,tint);
          for(let k of sides)fill(x+k*(width*.5-.108),.01,z,.078,.791,.895,gold,metal);
          return
       }
       if(t==='bed'||t==='rest'||t==='twin'){
          for(let off of r.beds){
             add('bed',off,.011,0,0,t==='twin'?.674:1);
             if(t==='twin'){
                // Lengthen the twin kit without changing its width.
                objects.at(-1)[5]=[.67,1,1]
             }
             const wide=t==='twin'?1.398:2.093;
             fill(x+off,.018,z-f*1.1,wide,1.217,.123,accent,wool);
             for(let k=-3;k<=3;k++)fill(x+off+k*wide*.133,.391,z-f*1.024,.021,.797,.019,pale,oak)
          }
          for(let k of sides){
             const off=k*(t==='twin'?1.92:1.367);
             worktop(x+off,z-f*.764,.566,.597,.611);
             add('lantern',off,.611,-.764)
          }
          return
       }
       if(t==='bath'){
          add('bath',0,.011,0);
          for(let k=-5;k<=5;k++)fill(x+k*.182,.013,z+f*.934,.166,.026,.401,k%2?tea:pale,oak);
          return
       }
       if(t==='fitting'||t==='tailor'){
          for(let k of sides){
             post(x+k*.941,.011,z,.457,.079,tea,oak,20);
             post(x+k*.941,.09,z,.427,.022,gold,metal,20);
             add('tailor',k*.941,.112,0,-.394*k)
          }
          return
       }
       if(t==='shower'){
          fill(x,.011,z-.421*f,2.866,1.753,.097,accent,stone);
          worktop(x,z,2.87,1.104,.817);
          for(let k of sides){
             const X=x+k*.682;
             post(X,.817,z,.312,.156,snow,stone,20);
             post(X,.975,z,.249,.003,reed,metal,20);
             m.pipe([[X,.818,z-f*.345],[X,1.172,z-f*.333],[X,1.197,z-f*.105],[X,1.137,z-f*.057]],.019,gold,metal,7,11);
             fill(X,1.101,z-f*.355,.944,.597,.046,gold,metal);
             fill(X,1.129,z-f*.325,.892,.542,.02,0x8fbbb9,metal)
          }
          return
       }
       if(t==='yoga'){
          fill(x,.011,z,2.271,.047,1.105,accent,wool);
          for(let k of sides)pole([x+k*.848,.181,z-.402],[x+k*.848,.181,z+.402],.119,pale,wool);return
       }
       if(seated){
          const long=t==='feast';
          worktop(x,z,long?3.526:1.959,1.15,.789);
          for(let k of sides){
             for(let v of long?[-.683,.683]:[0]){
                asset('chair',x+k*(long?2.198:1.393),.011,z+v,-k*PI/2);
                if(t!=='play'){
                   const u=k*(long?1.222:.611);
                   const y=.789;
                   if(t==='dine'||long){
                      add('plate',u,y+.006,v*.444);
                      if(low)for(let j of sides)fill(x+u,y+.006,z+f*(v*.444+j*.236),.239,.018,.024,gold,metal)
                   }else add('cup',u,y+(['tea','diningbar','pastry'].includes(t)?.006:0),.097)
                }
             }
          }
          if(t==='study')papers(x,.789,z);
          else if(t==='tea'||t==='diningbar')add('teapot',0,low?.789:.828,-.057);
          else if(t==='pastry')add('croissant',0,.789,-.121);
          else if(t==='play')for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)fill(x+i*.15,.789,z+j*.15,.143,.044,.143,[clay,reed,gold][(i*i+j+3)%3],stone);
          else add('vase',0,.789,0,0,.769);
          return
       }
       worktop(x,z,width,1.248,h);
       if(t==='mix'||t==='dough'){
          add('mixer',-.85,h,-.063);fill(x+.404,h,z,1.422,.046,.711,tea,oak);
          for(let i=0;i<3;i++)add('croissant',.062+i*.369,h+.046,-.059,.177*i);
          pole([x+.051,h+.093,z+f*.277],[x+.907,h+.093,z+f*.277],.048,pale,oak)
       }else if(t==='kitchen'){
          add('plate',-.632,h,0);add('plate',0,h,0);add('vase',1.067,h,-.083);
          fill(x-.427,h,z+f*.339,1.279,.015,.083,0xadb6b3,metal);fill(x-.949,h+.013,z+f*.339,.348,.031,.094,brown,oak)
       }else if(t==='brew'||t==='pottery'){
          add(t==='brew'?'brewer':'teapot',0,h,0);
          for(let k of sides)add('cup',k*.654,h,0);
          add('vase',1.289,h,-.067,0,.864)
       }else if(t==='weave'||t==='dye'||t==='cut'){
          if(t==='weave')add('loom',0,h,-.149);
          else if(t==='cut'){
             fill(x,h,z,.941,.014,.646,pale,wool);
             fill(x,h+.014,z-f*.331,1.119,.013,.051,tea,oak);
             for(let j=0;j<=30;j++)fill(x+(j-15)*.035,h+.027,z-f*.331,.004,.003,j%5?.022:.041,ink,metal);
             for(let k of sides){
                const Z=z+.155*f*k;
                line([x+.435,Z],[x+.989,z-k*.115*f],h+.02,.029,.011,0xb8c6cb,metal);
                m.hoop(x+.998,h+.036,z-k*.105*f,.081,.012,gold,metal,'y',12)
             }
             post(x+.746,h+.025,z,.021,.02)
          }else{
             fill(x,h,z,.829,.013,.687,snow,wool);
             for(let k of [-1,0,1]){
                post(x+.274*k,h,z-f*.38,.118,.163,brown,oak);
                post(x+.274*k,h+.163,z-f*.38,.104,.003,[reed,clay,gold][k+1],metal)
             }
          }
          for(let i=0;i<5;i++){
             const X=x+(i<3?-1.414+i*.286:1.287+(i-3)*.284);
             post(X,h,z,.099,.048,pale,oak);
             post(X,h+.048,z,.081,.224,[gold,reed,clay,tint,accent][i],wool);
             post(X,h+.272,z,.096,.021,pale,oak)
          }
       }else if(t==='bag'||t==='wrap'){
          for(let k=-1;k<=1;k++){
             const u=x+k*.937,c=k===0?tint:k<0?clay:pale,H=t==='bag'?.59:.31;
             box(u,h+H/2,z,.684,H,.464,c,wool,.036);
             for(let a of sides)fill(u+a*.151,h,z,.032,H,.475,brown,oak);
             m.pipe([[u-.131,h+H,z],[u-.071,h+H+.098,z],[u+.09,h+H+.098,z],[u+.143,h+H,z]],.019,t==='bag'?gold:accent,metal,5,9)
          }
       }else if(t==='paddle')add('paddle',0,h,0);
       else if(t==='bouquet')for(let k=-1;k<=1;k++)add('vase',k*.967,h,-.098,1.23*k,k?1:1.401);
       else {papers(x,h,z);add('lantern',-.99,h,0);add('vase',.98,h,-.06)}
    }
    function papers(x,y,z){
       fill(x,y,z,.724,.041,.48,accent,wool);
       for(let k of sides){
          fill(x+.168*k,y+.041,z,.321,.023,.428,snow,wool);
          for(let j=0;j<6;j++)fill(x+.168*k,y+.065,z+.049*j-.12,.219,.001,.006,ink,metal)
       }
       pole([x+.221,y+.074,z+.112],[x+.399,y+.074,z+.147],.011,ink,metal)
    }
    if(q.rooms.length){
       for(let w of q.walls)beam(w.x,w.z,w.w,w.d,w.hi,w.type,w.bottom);
       for(let r of q.rooms)setup(r);
       const track=info.envelopes[q.j],front=min(track[7][0][1],track[8][0][1],track[9][0][1]);
       // Solid window seat, reading lamps and ceiling battens draw the eye
       // along the clear river axis. Longitudinal inlays end at the real sill.
       const z=front-1.01;
       fill(0,0,z,3.237,.337,.694,brown,oak);
       fill(0,.337,z,3.292,.166,.787,tint,wool);
       for(let k of sides){
         fill(k*1.477,.503,z,.29,.182,.787,tea,oak);
         asset('lantern',k*1.477,.685,z);
         fill(k*1.663,.002,(front-3.23)*.5,.032,.005,front+2.471,gold,metal)
       }
       for(let i=-3;i<=3;i++){
          fill(i*.49,q.high-.157,(front-3.5)*.5,.138,.155,front+3.5,tea,oak);
          if(i%2)fill(i*.49,q.high-.178,(front-3.5)*.5,.031,.018,front+3.44,snow,lamp)
       }
       for(let k of sides){
          const w=q.rooms.find(r=>r.s===k&&r.river);
          const Z=w.v+1.739,xx=k*(w.inner-.104);
          if(Z+.423<front){
             fill(xx,.937,Z,.064,1.18,.736,ink,oak);
             const card=R8.printOn(g,art(q,k),xx-k*.038,1.532,Z,.681,1.114,-k*PI/2);
             card.userData.riversidePaper=true
          }
       }
    }
    if(q.roof){
       // Clip the promenade to this tower's own roof. There is no bridge
       // between detached lots; all additions stay behind the original rail.
       const W=min(3.796,info.section(q.j,0)[0][1]-2.41);
       for(let k of sides){
          fill(k*1.722,.003,.451,.048,.009,6.747,gold,metal);
          for(let n=0;n<15;n++){
             const X=k*(1.737+n*.12);
             fill(X,.003,1.37,.081,.009,3.26,n%4?tea:pale,oak)
          }
          const x=k*4.104,z=W;
          fill(x,.006,z,1.514,.298,.659,tea,oak);
          fill(x,.304,z,1.578,.163,.684,accent,wool);
          fill(x,.471,z-.288,1.553,.381,.129,brown,oak);
          asset('lantern',x+k*.583,.467,z+.054);
          asset('vase',x-k*.533,.467,z+.032,0,.715)
       }
       const z=4.848;
       for(let k of sides){
          pole([k*.184,.137,z],[k*.135,1.505,z],.02,0xb08a58,metal);
          pole([k*.137,1.497,z],[k*.072,1.312,z],.025,gold,metal)
       }
       post(0,.163,z,.129,.037,ink,metal,16);
    }
    // Small orientation strip on the lift head. The tactile key bank is
    // physically present even if no sign texture has yet been painted.
    if(q.rooms.length){
       const card=R8.plaque(g,0,2.903,-3.251,(q.j+1)+'F　'+q.dir.name,'ALL   FLOORS   /   右侧选层',1.817,0,
         {bg:'#163a3f',rim:'#e9c99b',ink:'#fff6e5'});
       card.userData.riversidePaper=true;
       for(let r of q.rooms){
          const sign=R8.plaque(g,r.u-(r.river?r.s*.096:0),2.743,r.v+(r.river?0:.096),r.name,
             q.dir.number+' F   /   0'+r.id.split('-').at(-1),1.453,r.river?-r.s*PI/2:0,
             {bg:'#163a3f',rim:'#e9c99b',ink:'#fff6e5'});
          sign.userData.riversidePaper=true
       }
    }
    m.end();
    shadowBatch(g,shadows);
    const release=PearlAtelier104.mount(g,objects,low);
    stats.built++;
    return {g,low,dispose(){
       release();g.parent.remove(g);
       g.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();o.geometry.dispose();if(o.userData.riversidePaper)o.material.dispose()}});
       stats.evicted++
    }}
 }
 const prints=new Map();
 function art(q,k,n=1){
    const seed=(q.seed+(k>0?3:0))%9,key=seed+'-'+n;
    if(!prints.has(key))prints.set(key,R8.signTexture(n>1?768:348,n>1?419:570,(p,w,h)=>{
       p.scale(w/(348*n),h/570);w=348*n;h=570;
       const grad=p.createLinearGradient(0,0,0,h);
       [seed%2?'#437286':'#ab6b64','#eed0a1','#c8d5be','#274b60'].forEach((c,j)=>grad.addColorStop([0,.4,.54,1][j],c));
       p.fillStyle=grad;p.fillRect(0,0,w,h);
       const sun=w*(.228+.067*seed);p.fillStyle='#ffe5a6';p.beginPath();p.arc(sun,161,61,0,TAU);p.fill();
       for(let i=0;i<5;i++){
          p.fillStyle=['#a29082','#819191','#517874','#365663','#243e4a'][i];
          p.beginPath();p.moveTo(0,339);
          for(let x=0;x<=w;x+=2){
             const y=208+32*i+31*sin(x*.019+seed+i*1.617)+11*sin(x*.057+i+seed)+hash(x,seed)*4;
             p.lineTo(x,y)
          }
          p.lineTo(w,391);p.lineTo(0,391);p.fill()
       }
       p.fillStyle=grad;p.fillRect(0,343,w,h);
       for(let i=0;i<311;i++){
          const x=w*hash(i,seed+117),y=345+225*hash(i,seed+307);
          p.fillStyle=abs(x-sun)<43?'#ffe3a878':'#b4dac443';p.fillRect(x,y,3+hash(i,seed)*28,1+i%3)
       }
       for(let i=0;i<3;i++){
          const x=w*(.197+.247*i)+seed*3,y=402+33*Math.sin(seed+i*2.39),r=22+i*7;
          p.fillStyle='#fff8dc';p.beginPath();p.moveTo(x,y);p.lineTo(x-r,y);p.quadraticCurveTo(x-.261*r,y-r,x,y-r*2);p.fill();
          p.strokeStyle='#473522';p.lineWidth=2;p.beginPath();p.moveTo(x,y-2*r);p.lineTo(x,y+7);p.stroke();
          p.fillStyle='#6b422f';p.beginPath();p.moveTo(x-r-6,y+4);p.lineTo(x+r*.686,y+4);p.lineTo(x+.366*r,y+11);p.lineTo(x-r,y+11);p.fill()
       }
       for(let i=0;i<n+2;i++){
          const x=w*.587+i*36-2*seed,y=94+21*sin(i*1.41);
          p.beginPath();p.moveTo(x-15,y);p.quadraticCurveTo(x-9,y-4,x,y+6);p.quadraticCurveTo(x+4,y-4,x+18,y-6);p.strokeStyle='#38434a';p.lineWidth=2.9;p.stroke()
       }
    },'汀兰 · 江帆版画 '+key));
    return prints.get(key)
 }
 let frameNo=0;
 function refresh(camera,quality){
   frameNo++;const eye=camera.position;
   lamp.emissiveIntensity=.281+nightMix.value*1.511;
   for(const site of sites){
      const {lot}=site.ctx,{x,y,z}=lot;
      let d=(eye.x-x)**2+(eye.z-z)**2;
      const peer=state.peer,other=peer&&(peer.x-x)**2+(peer.z-z)**2<24**2;
      if(d>53**2&&!other)continue;
      for(let q of site.floors){
         if(!q.rooms.length&&!q.roof)continue;
         const same=eye.y>=y+q.h-.03&&eye.y<y+q.h+(q.roof?7.2:q.high+.35)&&!(Trips.active?.kind==='lift10'&&Trips.active.phase==='cruise');
         const companion=other&&abs(peer.y-y-q.h)<.43;
         if(!(same&&d<53**2||companion))continue;
         let rec=active.get(q);
         const near=quality===1?14:27;
         const low=quality===0||!same||d>(rec?.low?near-2:near)**2;
         if(!rec||rec.low!==low){
            if(rec)rec.dispose();
            rec=build(q,low);active.set(q,rec)
         }
         rec.g.visible=d<53**2;rec.last=frameNo
      }
   }
   for(let [q,r] of active){
      if(r.last===frameNo)continue;
      r.g.visible=false;
      if(active.size>4||frameNo-r.last>24){r.dispose();active.delete(q)}
   }
   stats.peak=max(stats.peak,active.size)
 }
 detailCallbacks.push(refresh);
 return {names,install,glazing,sites,refresh,stats,directory:()=>sites.map(p=>p.site),get cached(){return active.size}}
})();

// Riverside fit-outs use the existing Blender asset pool. The layout pass
// records solid joinery and safe public positions once. Only visible floors
// build meshes. No item is registered by a render callback.
const PearlInteriors1042=(()=>{
 'use strict';
 const sites=new Map(),live=new Map(),prints=new Map(),S=[-1,1];
 const {group,model,oak,wool,brushed:metal,softGlass:glass,travertine:stone,plain,hash}=R8;
 const warmth=R8.phong('河岸 · 蚕丝灯箱',0xfff0d9,32,0x53412b,{emissive:0xffc787,emissiveIntensity:.36});
 const teak=0x925d3e,ash=0xdab78a,dark=0x2c3e44,brass=0xc99956,white=0xfff4dc,jade=0x517e70,pink=0xca6a56,indigo=0x42587d;
 const captions={
   tea:'茶器品鉴',pastry:'酥点品鉴',brew:'手冲器具',supper:'餐桌陈设',orchid:'花艺近赏',loom:'经纬展台',tailor:'立裁衣样',reader:'河岸图册',lens:'镜头展台',paddle:'桨板陈列',
   ceramics:'釉色茶器',chart:'江道沙盘',lantern:'灯具工艺',sky:'星盘观测',rest:'临河榻间',bath:'浸浴间',study:'藏书阅览',cloth:'布样研习',art:'版画细读',mixer:'烘焙工房'
 };
 const sides=[
   ['tea','pastry','brew','ceramics','orchid'],
   ['lens','chart','art','sky','study'],
   ['paddle','lens','chart','rest','brew'],
   ['supper','mixer','tea','brew','pastry','orchid'],
   ['sky','reader','rest','bath','lantern','chart','study'],
   ['rest','bath','orchid','cloth','study','lantern','tailor']
 ];
 const uses={茶室:'tea',会客:'orchid',花房:'orchid',客房:'reader',阅览:'study',书架:'reader',陶坊:'ceramics',制图:'chart',展厅:'art',画室:'art',暗房:'lens',织坊:'loom',光阵:'lantern'};
 const local=({at,h},x,y,z)=>at(x,h+y,z);
 function plan(ctx,h,n,color,clearance){
   let site=sites.get(ctx.id);
   if(!site){site={lot:ctx.lot,levels:[]};sites.set(ctx.id,site)}
   const q={id:ctx.id+'F'+n,at:ctx.at,parent:ctx.group,h,n,color,clearance,seed:n*217+ctx.lot.index*109,parts:[],panels:[],objects:[],spots:[]};
   site.levels.push(q);return q
 }
 function solid(ctx,q,x,z,w,d,H,k='seat'){
   ctx.box(x,z,w,d,q.h,q.h+H,k)
 }
 function screen(ctx,q,x,z,length,across,height,kind='fins'){
   const w=across?length:.143,d=across?.143:length;
   solid(ctx,q,x,z,w,d,height,'partition');
   q.panels.push({x,z,length,across,height,kind})
 }
 function visit(q,o){
   const focus=partsOf(o),name=captions[o.t]||o.t;
   if(o.t==='rest'){
      const s={kind:'rest9',title:name};
      s.buttons=[['KeyF','留影',()=>Trips.snapshot(name)],['KeyE','起身',()=>Trips.leave(true),'main']];
      s.tick=()=>Trips.status('临河小憩','拖动环顾，E 起身');
      s.lens=()=>Trips.gaze(local(q,o.x,1.28,o.z+.034),local(q,o.x+sin(s.pan)*6,1.19+s.tilt*4,o.z-6*cos(s.pan)),63);
      return Trips.begin(s)
   }
   let j=0,zoom=false;
   const s={kind:'rest9',title:name};
   const pick=n=>{j=(j+n+focus.length)%focus.length;s.pan=0;s.tilt=0};
   s.buttons=[['KeyA','上一处',()=>pick(-1)],['KeyD','下一处',()=>pick(1)],['KeyQ',()=>zoom?'全景':'细看',()=>zoom=!zoom],
     ['KeyF','留影',()=>Trips.snapshot(name+' · '+focus[j][3])],['KeyE','离开',()=>Trips.leave(true),'main']];
   s.tick=()=>Trips.status(focus[j][3]+'　'+(j+1)+' / '+focus.length,'轻拖环顾，A / D 切换细节，Q 变焦。');
   s.lens=()=>{
      const [u,y,v]=focus[j],t=o.f;
      const a=clamp(s.pan,-.59,.59),d=zoom?1.174:1.82;
      const target=local(q,o.x+u,y,o.z+v);
      Trips.gaze(local(q,o.x+u+sin(a)*d,y+(zoom?.348:.552)+clamp(s.tilt,-.216,.37),o.z+v+t*cos(a)*d),target,zoom?33:61)
   };
   return Trips.begin(s)
 }
 function partsOf(o){
   const h=o.h;
   const details={
    tea:['执壶与茶海','青瓷盏','茶点'],pastry:['手卷层酥','杯碟','手冲壶'],mixer:['搅拌机','酥皮整形','出炉托盘'],brew:['手冲滤杯','茶盏','花器'],
    supper:['本日餐盘','瓷盏','桌花'],orchid:['兰花与枝叶','低瓶','灯影'],loom:['经纬线','梭子','线轴'],cloth:['织布框','线轴','织纹'],
    paddle:['桨板轮廓','板面压纹','携行带'],chart:['江面航标','帆影','罗盘'],lens:['镜组','取景框','摄影图册'],sky:['天球仪','黄道环','刻度环'],
    lantern:['纸罩灯','木座','枝影'],tailor:['立裁人台','腰线','丝带'],ceramics:['釉色','足圈','壶口'],reader:['手绘图册','台灯','茶杯'],study:['精装图书','台灯','茶杯'],
    art:['装帧样册','射灯','纸样'],rest:['卧榻','织物','床头灯'],bath:['浴池','出水口','木托盘']
   };
   const a=details[o.t]||details.reader;
   const offsets={mixer:[-.718,.192,.725],tailor:[0,-.121,.138],loom:[0,-.26,.846],cloth:[0,-.92,.296],
      paddle:[0,.57,-.12],rest:[0,.566,-1.321],bath:[0,-.68,.458],sky:[0,.124,-.163],ceramics:[-.22,-.793,.643]};
   const xs=offsets[o.t]||[0,-.801,.828];
   const ys=({rest:[.63,.518,.873],bath:[.561,.869,.701],tailor:[1.364,1.115,1.38],paddle:[.136,.164,.159],sky:[.59,.716,.52],
      lens:[.329,.256,.151],mixer:[.367,.128,.144],loom:[.426,.382,.191],cloth:[.434,.177,.461],orchid:[.511,.312,.211],brew:[.308,.101,.26]})[o.t]||[.15,.127,.172];
   return a.map((v,i)=>[xs[i],h+ys[i],0,v])
 }
 function station(ctx,q,t,x,z,f=1,offset=1.682,compact=false){
   const bed=t==='rest',bath=t==='bath',standing=t==='tailor',large=bed||bath;
   const w=large?3.161:standing?1.286:compact?2.6:3.333,d=bed?2.202:bath?1.356:standing?1.207:1.142;
   const h=large||standing?0:t==='tea'||t==='supper'?.796:.923;
   const o={t,x,z,f,w,d,h,compact};
   if(bed){
      solid(ctx,q,x,z,2.039,d,1.142,'bed');
      for(let k of S)solid(ctx,q,x+k*1.336,z-.702*f,.546,.597,.655,'table')
   }else solid(ctx,q,x,z,bath?2.211:w,d,standing?1.833:bath?1.012:h,'counter');
   q.parts.push(o);
   const zz=z+offset*f;
   const v=ctx.action(x,q.h,zz,1.261,captions[t]+' · '+(bed?'小憩':'近看'),()=>visit(q,o));
   if(v)v.reach10=Interaction10.access;
   q.spots.push({name:captions[t],x,z:zz,tx:x,tz:z});
   return o
 }
 function riverB(ctx,H,k,side,color,sections,middle){
   const i=ctx.lot.index,roof=k===H.length-1;
   if(roof)return;
   const q=plan(ctx,H[k],k+1,color,H[k+1]-H[k]-.349);
   const post=side*5.906,shift=-side;
   if(k===0){
      // Reception: the sales aisle and line to the elevator remain open.
      screen(ctx,q,side*2.316,-2.26,3.427,false,2.283,'fins');
      screen(ctx,q,-side*2.263,-2.178,3.133,false,2.014,'reeds');
      q.objects.push(['lantern',side*7.495,.416,-1.308,0,.898]);
      return
   }
   const roles=sides[i],a=roles[(k-1)%roles.length],b=roles[(k+1)%roles.length];
   const primary=['rest','bath'].includes(a)?roles[(k+3)%roles.length]:a;
   // Recesses frame three distinct destinations: the original lounge,
   // a demonstration bench on the shaft side, and the river room beyond.
   const y=q.clearance,privateBay=b==='rest'||b==='bath';
   const end=sections[k].front;
   const z=min(5.145,end-2.319,sections[k+1].front-2.261);
   const door=4.98+(k%3)*.254,half=1.103;
   const width=min(8.65,Math.abs(sections[k].x+sections[k].w*shift)-1.459,Math.abs(sections[k+1].x+sections[k+1].w*shift)-1.45);
   const edge=2.363;
   for(let [l,r] of [[edge+.0715,door-half],[door+half,width]]){
      if(r>l+.167)screen(ctx,q,shift*(l+r)*.5,1.986,r-l,true,y,privateBay?'solid':k%2?'fins':'reeds')
   }
   screen(ctx,q,shift*edge,(z+3.039)*.5,z-.936,false,y,privateBay?'solid':'fins');
   screen(ctx,q,side*2.274,-3.242,3.074,false,min(2.521,y),'fins');
   screen(ctx,q,shift*2.27,-3.823,3.811,false,y,(i>=4&&k===middle)?'solid':'fins');
   if(width>7.855)screen(ctx,q,shift*(width+.0715),3.418,2.866,false,2.42,privateBay?'solid':'fins');
   q.lintel={x:shift*door,z:1.986,w:half*2};
   ctx.box(shift*door,1.986,2*half,.152,H[k]+2.491,H[k]+y,'lintel');
   const sec=privateBay&&z<4.32?'reader':b;
   station(ctx,q,primary,post,-2.093,1,1.586);
   station(ctx,q,sec,shift*5.282,z,-1,sec==='rest'?1.664:1.556,true);
   q.art={x:post,z:-3.768,w:4.191,bottom:.292,height:2.098,seed:i*32+k};
   q.corner={x:shift*4.895,z:-2.368,mode:k===middle?3:k%3};
   if(k!==middle&&k%3!==1){
      q.objects.push(['cup',shift*4.895-.537,.412,-.589],['vase',shift*4.895+.457,.412,-.583,0,.587])
   }
   const desk=k!==middle&&k%3===1;
   q.corner.desk=desk;q.corner.bed=k===middle&&i>=4;
   if(k!==middle&&!desk)solid(ctx,q,shift*7.479,-2.368,.75,.751,.715,'table');
   if(k!==middle){
      q.cab={x:shift*5.27,z:-5.702,w:4.348,role:desk?'read':i===4?'sky':i===3?'plate':i===0?'tea':'studio'};
      solid(ctx,q,q.cab.x,q.cab.z,q.cab.w,.737,desk?2.533:i===4?1.953:2.631,'case')
   }
   // Work from the fitted inner curtain wall, not the bounding rectangle.
   // On the tapered floors each side has its own usable depth and width.
   const hull=sections[k].inside;
   function boundary(sign,v){
      let x=Infinity;
      for(let i=0;i<hull.length;i++){
         const [a,b]=hull[i],[c,d]=hull[(i+1)%hull.length];
         if((b-v)*(d-v)>0||abs(b-d)<1e-7)continue;
         const X=sign*R8.lerp(a,c,(v-b)/(d-b));if(X>0)x=min(x,X)
      }
      return x
   }
   q.wings=[];
   for(let sign of S){
      const width=min(...[-4.9,-2,0,2,4.5].map(a=>boundary(sign,a)));
      const X=sign*(width-1.099);
      if(!Number.isFinite(width)||width<10.061)continue;
      const t=(k+i+(sign>0?2:0))%4;
      const rack=sign===shift||width<12.77;
      const z=rack?-.837:-1.386;
      const wing={x:X,z,sign,t,rack,width};
      q.wings.push(wing);
      if(rack){
         solid(ctx,q,X,z,.821,5.147,t===2?1.684:1.214,'case');
      }else{
         // A two-seat bay runs along the glass, facing across the river.
         solid(ctx,q,X,z,.944,3.169,1.037,'seat');
         solid(ctx,q,X-sign*1.527,z,1.053,1.713,.678,'table');
         const px=X-sign*1.527,pz=z+1.729;
         const a=ctx.action(px,q.h,pz,1.276,'河湾双人席 · 小坐',()=>ctx.recline(X,q.h,z,sign));
         a.reach10=Interaction10.access;
         q.spots.push({name:'河湾双人席',x:px,z:pz,tx:X,tz:z})
      }
      const P=X-sign*(rack?.253:0),Z=3.451;
      if(abs(X)>9.647){
          solid(ctx,q,P,Z,.922,.922,1.419,'planter');wing.pot=[P,Z]
      }
   }
   q.privateBay=privateBay;
   q.front=sec;
   q.sideSign=side;
 }
 function riverA(ctx,i,y,rise,mode,s,accent,planInfo){
   const q=plan(ctx,y,i+1,accent,rise-.34);
   if(!i){
     for(let k of S)screen(ctx,q,k*2.585,-2.843,4.887,false,3.281,k<0?'reeds':'fins');
     return
   }
   const x=-s*6.854;
   // Wide centre aisle remains open all the way to the window benches.
   for(let k of S){
     if(k===s&&mode==='客房')continue;
     screen(ctx,q,k*2.675,-4.061,5.064,false,q.clearance,k===s?'fins':'reeds')
   }
   const stationType=uses[mode]||'study';
   q.parts.push({x,z:3.897,w:2.688,d:.937,t:stationType,h:.803,f:-1,existing:true});
   {
      const v=ctx.action(x,y,2.384,1.351,captions[stationType]+' · 临窗',()=>visit(q,q.parts[0]));
      if(v)v.reach10=Interaction10.access
   }
   for(let k of S){
     ctx.box(x+k*1.737,3.897,.697,.701,y,y+.912,'seat');
     q.objects.push(['chair',x+k*1.737,.001,3.897,-k*PI/2])
   }
   const outer=min(12.441,(s<0?-planInfo.l:planInfo.r)-.765);
   if(outer>10.66){
      const t=['reader','orchid','ceramics','lantern'][(i+ctx.lot.index)%4];
      q.side={x:s*outer,z:-1.727,t};
      solid(ctx,q,q.side.x,q.side.z,.771,3.249,1.056,'case')
   }
   // Allow access at the foot of the bed or the demonstration table.
   if(mode!=='客房'){
      screen(ctx,q,s*3.967,2.314,2.687,true,1.63,'reeds')
   }
   if(mode==='客房')for(let k of S)q.objects.push(['lantern',s*6.854+2.214*k,.619,-5.061]);
   const role=mode==='阅览'||mode==='书架'||mode==='制图'?'read':mode==='茶室'?'tea':mode==='光阵'?'sky':'studio';
   q.cab={x:s*6.854,z:-7.379,w:4.025,role};
   solid(ctx,q,q.cab.x,q.cab.z,q.cab.w,.737,2.625,'case');
 }
 function gallery(ctx,h,n,accent,mode){
   return plan(ctx,h,n,accent,mode)
 }
 // A small print series is cut from the same river survey, with different
 // horizons, coloured linocut washes and foreground subjects per house.
 function print(g,o){
   const key=o.seed%53;
   if(!prints.has(key))prints.set(key,R8.signTexture(768,384,(p,w,h)=>{
      const colour=[['#99d8d1','#f2d5a2','#497771','#244558'],['#605380','#ffba8c','#677797','#2f385e'],['#aac9dc','#f5e7c8','#356a86','#20395c']][key%3];
      const gradient=p.createLinearGradient(0,0,0,h);
      [0,.51,.67,1].forEach((t,i)=>gradient.addColorStop(t,colour[i]));
      p.fillStyle=gradient;p.fillRect(0,0,w,h);
      const sun=128+hash(key+137,22)*492;
      p.fillStyle='#fff3c9';p.beginPath();p.arc(sun,92,47,0,Math.PI*2);p.fill();
      for(let n=0;n<4;n++){
         p.fillStyle=[colour[2]+'78',colour[2],colour[3]+'bd',colour[3]][n];p.beginPath();p.moveTo(0,232);
         for(let x=0;x<=w;x+=2){
           const d=.12+Math.abs(x-sun)/457;
           const y=194+n*10-d*(94-n*17+16*Math.cos(x*.045+key+n*3)+7*Math.sin(.124*x+key+2*n)+hash(n*7+x,key)*7);
           p.lineTo(x,y)
         }
         p.lineTo(w,219+n*5);p.lineTo(0,219+n*5);p.fill()
      }
      for(let n=0;n<372;n++){
         const x=w*hash(11+n,79+key),y=236+145*hash(key+13,n);
         p.fillStyle=Math.abs(x-sun)<51?'#ffedb595':'#f6eed851';p.fillRect(x,y,4+hash(106,n)*34,1+n%2)
      }
      const pen=(color,d)=>{p.lineWidth=d;p.strokeStyle=color;p.stroke()};
      if(key%3===0){
         for(let j=0;j<2;j++){
            const x=161+j*409;
            for(let a=-6;a<=6;a++){
               p.beginPath();p.moveTo(x,55);p.lineTo(x+a*28,189);pen('#ffdc93',1.5)
            }
            p.fillStyle='#183946';p.fillRect(x-6,45,12,211)
         }
         p.fillRect(0,185,w,12);p.fillStyle='#f8da91';p.fillRect(0,184,w,2)
      }else if(key%3===1){
         for(let k=0;k<8;k++){
           const x=96+k*79,y=225,n=2+hash(k,key)*5;
           p.fillStyle='#354362';p.fillRect(x-6,y-11*n,43,11*n);
           p.fillStyle='#f5ca8b';for(let l=0;l<n;l++)p.fillRect(x+1,y-11*l-9,25,3)
         }
      }else{
         for(let i=0;i<22;i++){
            const x=26+32*hash(key,i)*6+(sun<400?553:0),y=243+116*hash(i,7+key);
            p.beginPath();p.moveTo(x,398);p.quadraticCurveTo(x-29,y+35,x+26,y-33);pen('#274446',3.5);
            p.fillStyle='#dfb671';p.beginPath();p.ellipse(x+29,y-35,4,19,.55,0,Math.PI*2);p.fill()
         }
      }
      for(let i=0;i<3;i++){
         const x=182+159*i+61*hash(key,i),y=259+i*37,b=29+i*14;
         p.fillStyle='#fff7dd';p.beginPath();p.moveTo(x,y);p.lineTo(x-b*.66,y);p.quadraticCurveTo(x-3,y-b*.478,x,y-b*1.31);p.fill();
         p.fillStyle='#a9533d';p.beginPath();p.moveTo(x+3,y);p.lineTo(x+b*.478,y);p.lineTo(x+3,y-b);p.fill();
         p.fillStyle='#442f28';p.beginPath();p.moveTo(x-b*.78,y+3);p.lineTo(x+b*.722,y+3);p.lineTo(x+b*.299,y+9);p.lineTo(x-b*.514,y+9);p.fill()
      }
      for(let i=0;i<7;i++){
         const x=244+41*i,y=57+27*Math.sin(.937*i+key);
         p.beginPath();p.moveTo(x-13,y);p.quadraticCurveTo(x-6,y-2,x,y+8);p.quadraticCurveTo(x+3,y-3,x+15,y-4);pen('#36474c',2)
      }
   },'云帆 · 江上组画 '+key));
   const card=R8.printOn(g,prints.get(key),o.x,o.bottom+o.height/2,o.z,o.w,o.height,o.angle||0);
   card.userData.pearlPaper=true
 }
 let contact;
 function shadows(g,points){
   if(!points.length)return;
   if(!contact){
      const map=R8.canvasTexture(64,64,p=>{
         const v=p.createRadialGradient(32,32,1,32,32,32);
         v.addColorStop(0,'rgba(41,26,14,.61)');v.addColorStop(.6,'rgba(41,26,14,.23)');v.addColorStop(1,'rgba(41,26,14,0)');
         p.fillStyle=v;p.fillRect(0,0,64,64)
      });
      contact=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
   }
   const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5),contact,points.length);
   const matrix=new T.Matrix4();
   points.forEach(([x,y,z,w,d],i)=>mesh.setMatrixAt(i,matrix.makeScale(w,1,d).setPosition(x,y,z)));
   mesh.computeBoundingSphere();mesh.name='河坊 · 承托影';g.add(mesh)
 }
 function build(q,low){
   const g=group(q.id+' · 河岸陈设',q.parent,0,q.h,0),m=model(g,false),objects=q.objects.slice(),spots=[];
   const tint=q.color,soft=[0x89b6aa,0xe6bd95,0xc1cfd8,0xddb9ab][q.seed%4];
   const box=(x,y,z,w,h,d,c,mat=oak,rot)=>m.panel(x,y+h*.5,z,w,h,d,c,mat,0,rot);
   const rod=(x,y,z,r,h,c=brass,mat=metal,n=9)=>m.disc(x,y+h*.5,z,r,h,c,mat,n);
   const pole=(a,b,r,c=brass,mat=metal,n=8)=>m.pole(a,b,r,c,mat,n);
   function pendant(x,z,y){
      rod(x,y+.211,z,.013,q.clearance-y-.208);
      rod(x,y+.189,z,.054,.068);
      rod(x,y,z,.226,.206,white,warmth,14);
      rod(x,y+.174,z,.243,.039,teak,oak,14);
      if(!low)for(let i=0;i<10;i++)rod(x+.227*cos(i*.628),y,z+.227*sin(i*.628),.009,.188)
   }
   function panel({x,z,length:l,across:a,height:h,kind}){
      const rail=(offset,y,len,H,depth,c,mat)=>box(x+(a?offset:0),y,z+(a?0:offset),a?len:depth,H,a?depth:len,c,mat);
      const plinth=kind==='solid'?.116:kind==='reeds'?.393:.658;
      rail(0,.004,l,plinth-.004,.123,teak,oak);
      rail(0,h-.089,l,.089,.137,tint,oak);
      if(kind==='solid')rail(0,plinth,l,h-plinth-.089,.106,soft,wool);
      else if(kind==='fins')rail(0,plinth,l,h-plinth-.089,.025,0x96c4cb,glass);
      rail(0,plinth-.041,l,.026,.142,brass,metal);
      const n=Math.ceil(l/(kind==='reeds'?.167:kind==='fins'?.487:.397));
      for(let j=0;j<=n;j++){
         const u=(j/n-.5)*(l-.054);
         rail(u,plinth,.052,h-plinth-.089,.143,j%4?ash:brass,j%4?oak:metal)
      }
      if(!low&&h>2.451)rail(0,h-.147,l,.018,.148,white,warmth)
   }
   for(const p of q.panels)panel(p);
   if(q.lintel){
      const {x,z,w}=q.lintel;
      box(x,2.491,z,w,q.clearance-2.492,.147,tint);
      box(x,2.467,z,w,.022,.099,brass,metal)
   }
   if(q.art){
      const o=q.art;
      box(o.x,o.bottom-.053,o.z-.051,o.w+.114,o.height+.109,.093,ash);
      print(g,o)
   }
   if(q.side){
      const {x,z,t}=q.side;
      box(x,.014,z,.637,.794,3.081,tint);
      box(x,.808,z,.771,.091,3.249,white,stone);
      objects.push(['lantern',x,.899,z+1.043],['vase',x,.899,z-.983]);
      for(let i=0;i<4;i++)box(x,.899+.066*i,z,.369,.066,.562,i%2?soft:teak,wool,[0,.038*i,0])
   }
   function pages(x,h,z,sign){
      box(x,h,z,.774,.038,.546,tint,wool);
      for(let k of S){
         box(x+k*.177,h+.038,z,.341,.035,.482,white,wool);
         for(let j=0;j<8;j++)box(x+k*.177,h+.073,z+(j-3.5)*.04,.263-.022*(j%4),.003,.005,dark,metal)
      }
      pole([x+.267,h+.089,z+sign*.175],[x+.051,h+.089,z+sign*.146],.011,dark)
   }
   function camera(x,h,z,f){
      const body=.334;
      // Bellows camera, brass objective and waist-level finder.
      const axis=(Z,r,d,c)=>pole([x,h+body,z+Z*f],[x,h+body,z+(Z+d)*f],r,c,metal,18);
      box(x,h,z,.534,.057,.461,teak);
      box(x,h+.057,z-.141*f,.619,.511,.146,dark,metal);
      for(let j=0;j<8;j++)box(x,h+.132,z+(.043*j-.052)*f,.498-j*.021,.393-j*.01,.041,j%2?brownColor:dark,wool);
      box(x,h+.139,z+.281*f,.392,.351,.056,teak);
      axis(.277,.147,.09,brass);axis(.362,.111,.102,dark);axis(.459,.128,.046,brass);axis(.505,.101,.013,0x245666);
      box(x,h+.557,z-.124*f,.194,.087,.089,brass,metal);
      for(let k of S)rod(x+k*.264,h+.558,z-.126*f,.031,.042)
   }
   const brownColor=0x795136;
   function orrery(x,h,z){
      rod(x,h,z,.372,.047,teak,oak,18);rod(x,h+.047,z,.298,.023,brass,metal,18);
      rod(x,h+.07,z,.031,.556);
      m.bulb(x,h+.614,z,.24,.24,.24,indigo,metal);
      for(let k of [-1,0,1]){
         const point=a=>[x+.472*cos(a),h+.615+.472*sin(a)*cos(.731*k),z+.472*sin(a)*sin(.731*k)];
         for(let j=0;j<26;j++)pole(point(j*PI/13),point((j+1)*PI/13),k?.013:.017,k?brass:ash,metal,6)
      }
      pole([x-.134,h+.231,z],[x+.168,h+1.113,z],.021);
      rod(x,h+.609,z,.253,.021,brass,metal,24)
   }
   function river(x,h,z){
      box(x,h,z,1.113,.042,.687,indigo,metal);
      for(let j=0;j<2;j++){
         let X=x+(j?-.216:.211),Z=z+(j?.081:-.064),a=.383-.081*j;
         pole([X-.194,h+.103,Z],[X+.196,h+.103,Z],.057,teak,oak,7);
         rod(X,h+.128,Z,.009,a);
         for(let k of S)for(let n=0;n<6;n++){
            const point=(i,u)=>[X+k*(.009+u*i*.023),h+a+.112-i*a*.156,Z+.037*sin(i*.515)*u];
            m.face(point(n,0),point(n,1),point(n+1,1),point(n+1,0),k>0?white:pink,wool)
         }
      }
   }
   for(let o of q.parts){
      const {x,z,f,w,d,h,t,existing}=o;
      const asset=(id,u,y,v,a=0,r=1)=>objects.push([id,x+u,y,z+f*v,(f<0?PI:0)+a,r]);
      if(!existing){
         box(x,.002,z,w+.486,.012,d+.803,soft,wool);
         for(let k of S)box(x,.014,z+k*(d*.5+.297),w+.381,.003,.026,white,wool);
         if(h){
            box(x,h-.086,z,w,.086,d,white,stone);
            box(x,h-.12,z,w-.16,.035,d-.131,brass,metal);
            for(let k of S){
               const X=x+k*w*.333;
               box(X,.014,z,.466,.096,d-.226,teak);
               box(X,.11,z,.256,h-.21,d-.318,tint);
               spots.push([X,.019,z,.886,d+.26])
            }
         }
         if(q.clearance>2.82){
            for(let k of S)pendant(x+k*.704,z,min(2.518,q.clearance-.489));
         }
      }
      if(t==='rest'){
         asset('bed',0,.014,0);
         box(x,.014,z-f*1.065,2.043,1.142,.092,tint,wool);
         for(let k of S){
            box(x+k*1.336,.001,z-f*.702,.486,.537,.564,teak);
            box(x+k*1.336,.538,z-f*.702,.542,.08,.589,white,stone);
            asset('lantern',k*1.336,.618,-.702)
         }
         spots.push([x,.018,z,2.923,2.63])
      }else if(t==='bath'){
         asset('bath',0,.014,0);
         box(x+.441,.695,z,.403,.043,1.123,teak);
         asset('cup',.44,.738,.051,0,.782);
         spots.push([x,.018,z,3.092,1.721])
      }else if(t==='tailor'){
         rod(x,.014,z,.555,.061,teak,oak,18);asset('tailor',0,.075,0,.206)
      }else if(t==='sky')orrery(x,h,z);
      else if(t==='chart')river(x,h,z);
      else if(t==='paddle')asset('paddle',0,h,0);
      else if(t==='lens'){
         camera(x,h,z,f);pages(x+.855,h,z-.034*f,f);asset('lantern',-.823,h,0)
      }else if(t==='loom'||t==='cloth'){
         asset('loom',0,h,-.031);
         for(let k of S)for(let j=0;j<2;j++){
            const X=x+k*(.81+j*.203);
            rod(X,h,z,.088,.033,ash,oak);rod(X,h+.033,z,.073,.212,k>0?indigo:pink,wool);rod(X,h+.245,z,.083,.021,ash,oak)
         }
      }else if(t==='tea'||t==='ceramics'||t==='brew'||t==='pastry'||t==='mixer'||t==='supper'){
         asset(({brew:'brewer',pastry:'croissant',supper:'plate',mixer:'mixer'})[t]||'teapot',t==='mixer'?-.718:0,h,0);
         if(t!=='mixer')asset('cup',-.806,h,.014);
         if(t==='mixer')asset('croissant',.178,h,0);
         asset(t==='pastry'?'brewer':t==='brew'||t==='supper'?'vase':t==='ceramics'?'cup':'croissant',.801,h,0,0,.841)
      }else if(t==='orchid'||t==='lantern'){
         asset(t==='orchid'?'vase':'lantern',0,h,0,0,1.115);
         asset(t==='orchid'?'vase':'lantern',-.8,h,0,2,.781);
         asset(t==='orchid'?'lantern':'vase',.81,h,0,1,.786)
      }else{
         pages(x,h,z,f);asset('lantern',-.813,h,0);
         asset('cup',.819,h,0)
      }
   }
   const clayColor=0xa7583f;
    // The library rail follows the back of the lounge, never the glass.
    // The low bay under the window is left open to seated eye level.
    if(q.cab){
       const {x,z,w,role}=q.cab,read=role==='read';
       box(x,.003,z,w-.144,.134,.55,dark);
       box(x,.137,z,w,.591,.685,teak);
       for(let k=-2;k<=2;k++){
          const X=x+w*.197*k;
          box(X,.159,z+.351,w*.193,.539,.036,ash);
          box(X,.57,z+.383,.171,.019,.041,brass,metal)
       }
       box(x,.728,z,w+.047,.069,.736,white,stone);
       if(read){
          box(x,.791,z-.266,w,1.732,.087,tint);
          for(let k of [-1,0,1])box(x+k*(w/2-.042),.79,z,.071,1.731,.59,teak);
          const colors=[tint,clayColor,jade,ash,indigo,white];
          for(let j=0;j<3;j++){
            const y=.797+j*.578;
            box(x,y+.529,z,w,.049,.641,teak);
            box(x,y+.505,z+.242,w-.156,.023,.032,white,warmth);
            for(let k of S){
               const count=low?5:8;
               for(let i=0;i<count;i++){
                  const spacing=(w*.5-.231)/count,X=x+k*(.109+(i+.5)*spacing),h=.249+.169*hash(i+j*18,q.seed+k);
                  const c=colors[(i+j+q.seed+2*k)%6];
                  box(X,y,z+.045,spacing*.899,h,.352,c,wool);
                  if(!low){
                    box(X,y+.108,z+.223,spacing*.536,.066,.009,white,wool);
                    box(X,y+h-.034,z+.223,spacing*.808,.011,.009,brass,metal)
                  }
               }
            }
          }
       }else{
          objects.push(['lantern',x-.322*w,.797,z,0,.96],['vase',x+.308*w,.797,z,0,1.09]);
          if(role==='tea')objects.push(['teapot',x,.797,z],['cup',x+.496,.797,z]);
          else if(role==='sky')orrery(x,.797,z);
          else if(role==='plate')objects.push(['plate',x,.797,z],['cup',x-.549,.797,z]);
          else pages(x,.797,z,1);
          if(role!=='sky'){
             box(x,1.225,z-.278,w*.68,1.374,.088,teak);
             for(let k of S)box(x+k*w*.29,.791,z-.271,.041,.497,.042,brass,metal);
             print(g,{x,z:z-.226,w:w*.641,bottom:1.289,height:1.238,seed:q.seed+13})
          }
       }
       spots.push([x,.004,z,w*1.446,1.357])
    }
    if(q.corner){
       const {x,z,mode,desk,bed}=q.corner;
       if(mode!==3){
          if(desk){
             pages(x,.792,z,1);
             for(let s of S){
                const X=x+s*.811;
                box(X,.792,z,.463,.073,.32,teak,oak,[0,s*.157,0]);
                box(X,.801,z,.459,.056,.325,white,wool,[0,s*.157,0]);
                box(X,.865,z,.467,.011,.334,s<0?indigo:jade,wool,[0,s*.157,0]);
                box(X,.876,z,.24,.003,.035,brass,metal,[0,s*.157,0])
             }
          }
          box(x,.003,z+.434,5.21,.016,3.931,soft,wool);
          for(let k of S){
             box(x+k*2.412,.019,z+.434,.025,.003,3.776,white,wool);
             box(x,.019,z+.434+k*1.844,4.837,.003,.025,white,wool)
          }
          for(let k of S)pendant(x+k*1.117,z+.679,2.351);
          if(desk)objects.push(['lantern',x-1.376,.792,z+.016],['cup',x+1.438,.792,z+.011]);
          else{
            const u=x+Math.sign(x)*2.584;
            rod(u,.014,z,.279,.061,teak,oak,13);
            rod(u,.075,z,.049,.563);
            rod(u,.638,z,.371,.064,white,stone,16);
            objects.push(['lantern',u,.702,z])
          }
       }
       if(!bed&&!desk){
          for(let k of S)spots.push([x+.774*k,.023,z+.127,2.994,1.844])
       }
    }
   if(q.wings){
      // Travertine inlay below the central axis and a suspended raft.
      // The beams tie to the soffit along their full length.
      const C=q.clearance;
      for(let k of S){
         box(1.566*k,.001,.009,.024,.004,8.604,brass,metal);
         box(1.64*k,.001,.009,.052,.004,8.595,teak);
         box(1.714*k,C-.177,-.513,.112,.177,9.115,tint);
         box(1.714*k,C-.198,-.513,.053,.021,9.084,white,warmth);
         for(let j=0;j<7;j++){
            box(k*(3.141+j*.899),C-.119,-2.828,.258,.119,6.361,j%2?ash:teak);
            if(!(j%3))box(k*(3.141+j*.899),C-.144,-2.829,.055,.025,5.938,white,warmth)
         }
      }
      // A fitted gallery panel faces the public side. The lintel is clear
      // for 2.206 m between jambs, independently of the adjacent artwork.
      const face=q.privateBay;
      const x=q.lintel.x,z=q.lintel.z,s=q.sideSign;
      const plaque=R8.plaque(g,x,2.818,z-.088,captions[q.front],q.n+' F   /   R I V E R',1.718,PI,{bg:'#213f47',ink:'#fff3d8',rim:'#dab47d'});
      plaque.userData.pearlPaper=true;
      if(face){
         const center=-s*2.266;
         box(center,1.084,3.556,.059,1.254,2.146,brass,metal);
         print(g,{x:center+s*.034,z:3.556,w:2.046,bottom:1.135,height:1.159,seed:q.seed+7,angle:s*PI/2})
      }
      for(let t of q.wings){
         const {x,z,sign:k,rack}=t;
         if(t.pot){
            const [X,Z]=t.pot;
            rod(X,.002,Z,.421,.694,teak,oak,16);
            rod(X,.696,Z,.459,.095,brass,metal,16);
            rod(X,.791,Z,.411,.039,brownColor,oak,16);
            spots.push([X,.004,Z,1.391,1.39]);
            for(let n=0;n<16;n++){
               const a=n*2.39,U=cos(a),V=sin(a),h=.683+.974*hash(n,q.seed);
               const p=(u,d)=>[X+u*.487*U+.121*V*d*sin(u*PI),.829+h*(1.63*u-.71*u*u)-.068*abs(d)*sin(u*PI),Z+u*.487*V-.121*U*d*sin(u*PI)];
               for(let j=0;j<4;j++)for(let k of S)m.face(p(j/4,.001),p((j+1)/4,.001),p((j+1)/4,k),p(j/4,k),n%3?jade:0x829868,wool)
            }
         }
         if(rack){
            box(x,.003,z,.722,.139,5.103,dark);
            box(x,.142,z,.804,.614,5.076,tint);
            box(x,.756,z,.827,.081,5.147,white,stone);
            for(let j=-3;j<=3;j++){
               const v=z+j*.718;
               box(x-k*.401,.164,v,.043,.567,.693,ash);
               box(x-k*.435,.568,v,.039,.028,.214,brass,metal);
               if(!j)objects.push(['vase',x,.837,z,0,.862]);
               else if(!(j%3))objects.push(['lantern',x,.837,v]);
               else if(t.t===0||t.t===3){
                  for(let n=0;n<3;n++)box(x,.837+n*.066,v,.496,.065,.319,[dark,soft,teak][n],wool,[0,(j+n)*.105,0])
               }else if(t.t===1)objects.push(['cup',x,.837,v]);
               else for(let n=-2;n<=2;n++)box(x,.837,v+n*.106,.303,.281+.21*hash(j,n+8),.098,[teak,ash,indigo,jade,white][n+2],wool)
            }
            for(let j of S)pendant(x,z+j*1.588,2.573)
         }else{
            box(x,.004,z,.862,.381,3.139,teak);
            box(x,.392,z,.942,.177,3.16,soft,wool);
            box(x+.374*k,.509,z,.165,.526,3.145,tint,wool);
            const X=x-k*1.527;
            box(X,.004,z,.574,.535,1.371,brownColor);
            box(X,.539,z,1.053,.102,1.713,white,stone);
            for(let j of S){
               objects.push(['cup',X,.641,z+j*.48]);
               box(x+k*.12,.581,z+j*1.14,.27,.39,.525,white,wool,[0,.113*j,.112*k])
            }
            objects.push(['teapot',X,.641,z,PI*.5]);
            spots.push([x,.007,z,1.527,4.417],[X,.005,z,1.456,2.422]);
            pendant(X,z,2.404,true)
         }
      }
   }

   if(!low)for(let [key,x,y,z,a,s=1] of objects){
      if(key==='chair'||key==='bed'||key==='bath'||key==='paddle')continue;
      const width=key==='cup'?.328:key==='croissant'?.426:key==='loom'?1.61:.535;
      spots.push([x,y+.0029,z,width*s,width*s*(key==='loom'?.368:.812)])
   }
   m.end();shadows(g,spots);
   const release=PearlAtelier104.mount(g,objects,low);
   return {g,low,release(){
      release();g.parent.remove(g);
      g.traverse(o=>{
         if(!o.isMesh)return;
         if(o.isInstancedMesh)o.dispose();
         o.geometry.dispose();
         if(o.userData.pearlPaper)o.material.dispose()
      })
   }}
 }
 let tick=0;
 function refresh(camera,quality){
   const eye=camera.position;tick++;
   warmth.emissiveIntensity=.34+1.27*nightMix.value;
   for(let site of sites.values()){
      const {x,y,z,c,s,w,d:depth}=site.lot,d=(eye.x-x)**2+(eye.z-z)**2;
      // Match ShoreVenues10's furnishing hand-off, including the large
      // public halls. A raised camera must not clear the occupied level.
      const cut=w>=44?(quality===0?77:104):(quality===0?54:74);
      if(d>=cut*cut)continue;
      const aboard=Trips.active?.kind==='lift10'&&Trips.active.phase==='cruise';
      const inside=p=>p&&abs((p.x-x)*c-(p.z-z)*s)<w/2&&abs((p.x-x)*s+(p.z-z)*c)<depth/2;
      const player=!aboard&&inside(P),peer=inside(state.peer);
      for(const q of site.levels){
         const above=eye.y-y-q.h,inView=!aboard&&above>=-.019&&above<q.clearance+.32;
         const atFoot=player&&abs(P.y-y-q.h)<.43;
         if(!inView&&!atFoot&&!(peer&&abs(state.peer.y-y-q.h)<.43))continue;
         let rec=live.get(q);
         const low=quality===0||!inView&&!atFoot||d>((quality===1?15:25)-(rec?.low?2:0))**2;
         if(!rec||low!==rec.low){
            if(rec)rec.release();
            live.set(q,rec=build(q,low))
         }
         rec.last=tick;rec.g.visible=true
      }
   }
   for(const [q,r] of live)if(r.last!==tick){
      r.g.visible=false;if(live.size>4||tick-r.last>31){r.release();live.delete(q)}
   }
 }
 detailCallbacks.push(refresh);
 return {riverA,riverB,gallery,station,screen,sites,get resident(){return live.size}}
})();
