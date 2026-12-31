// Blue Reef | furnishing the existing public upper rooms. Local +Z faces
// the entrance, +X the lift. Storeys, reach pads and commerce belong to
// Boroughs10. No new floor datum, inventory or saved game state.
const Waterfront104=(()=>{
 'use strict';
 const {sin,cos,min,max,abs,PI,hypot}=Math,tau=2*PI,S=[-1,1];
 const {group,model,plain,brushed:metal,wool,oak,travertine:stone,hash,lerp:L}=R8;
 const {lamp,spin,round}=Finish10;
 const root=group('蓝礁湾 · 港岸楼层',scene),B=Boroughs10;
 const buildings=B.reef.buildings.filter(b=>b.town.marine&&!b.bridgeLevel);
 const sites=[],floors=[],book=new Map(),active=new Map(),actions=[];
 const frames={loads:0,drops:0,peak:0,geometry:0};
 const base=.012,ceiling=3.4;
 const brass=0xc39558,paper=0xf2e6c9,cream=0xf8f2e9,ink=0x263f4a,wood=0x875d42,oakTone=0xbc9164,
       light=0xffe8be,jade=0x528d79,deep=0x225461,line=0x728895,red=0xb86848;
 const clear=R8.phong('港岸 · 夹层玻璃',0xffffff,96,0x9aadaf,{vertexColors:true,transparent:true,opacity:.177,depthWrite:false});
 clear.forceSinglePass=true;
 clear.customProgramCacheKey=()=> 'port-rooms/laminate/1';
 clear.onBeforeCompile=sh=>{
    sh.uniforms.wfNight=nightMix;
    sh.fragmentShader='uniform float wfNight;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 wfV=normalize(vViewPosition);
       float wfR=pow(1.-clamp(abs(dot(wfV,normal)),0.,1.),2.73);
       vec3 wfWorld=inverseTransformDirection(reflect(-wfV,normal),viewMatrix);
       vec3 wfSky=mix(vec3(.31,.57,.72),vec3(.11,.165,.23),wfNight);
       outgoingLight=mix(outgoingLight,wfSky*(.74+.31*wfWorld.y),.617);
       diffuseColor.a+=.36*wfR;
       #include <opaque_fragment>`)
 };
 const rooms=[
   ['港边会客厅','随身物件库','窗边茶席'],['书刊阅览室','印品选阅间','读者茶座'],
   ['海岛工艺室','藏品陈列间','工坊茶席'],['摄影棚','镜头选样室','摄影师茶座'],
   ['共享办公间','作品陈列间','会谈茶座'],['甜点工坊','食器收藏室','下午茶座'],
   ['花艺间','种子陈列室','花园茶席']
 ];
 const themes=[
   ['烘焙试味间','看本日烘焙','咖啡备餐间',0x92492d],
   ['海风花房','观察窗下花木','花材整理室',0x466450],
   ['凸版打样间','轮换印样','校样编辑室',0x285365],
   ['港口选品室','翻阅选品手册','店务工作间',0x4d6580],
   ['航道观测间','望远镜看港','装备档案室',0x31597b],
   ['沿岸取景室','调整摄影构图','影像剪辑室',0x463d52],
   ['海味品鉴室','看餐盘细节','餐食准备间',0x335a65],
   ['临海茶室','窗前赏茶','茶具洗备间',0x426f69]
 ];
 const programs={
    1:[2,3,5],2:[0,7,0,3],3:[6,4,7],4:[1,7,5],5:[5,4,2,5],6:[3,0,6],
    7:[7,1,3],8:[1,3,2],9:[4,5,3],10:[0,6,2],11:[2,3,2,4],12:[6,3,5],
    15:[7,1,7,4],16:[0,6,5,0,7],17:[2,5,3],18:[1,5,7],19:[4,3,2],20:[6,0,4]
 };
 const get=(no,k)=>book.get(no)?.[k]||null;
 const xyz=(r,u,v,h=0)=>r.b.at(u,v,r.y+h);
 const vector=(r,u,h,v)=>{const p=xyz(r,u,v,h);return new V(p.x,p.y,p.z)};
 function solid(r,u,v,w,d,from,to,type='partition'){
    const p=xyz(r,u,v);
    block(p.x,p.z,w,d,r.b.a/rad,r.y+from,r.y+to,type)
 }
 // An actual opening is subtracted from both the collision span and
 // the model. No door is simulated by a picture on an uncut wall.
 function run(r,alongX,fixed,lo,hi,style,open=[]){
    const s={alongX,fixed,lo,hi,style,open,parts:[]};
    const at=(t)=>alongX?[t,fixed]:[fixed,t];
    function part(a,b,head){
       if(b-a<.001)return;
       const [u,v]=at((a+b)/2),w=b-a;
       solid(r,u,v,alongX?w:.164,alongX?.164:w,head?2.437:0,r.k?ceiling:4.143,head?'lintel':'partition');
       s.parts.push({a,b,head});
       if(head)r.portals.push({u,v,alongX,width:+(w-.124).toFixed(3),height:2.437,point:xyz(r,u,v)})
    }
    let a=lo;
    for(const [t,width]of open){
       const p=t-width*.5,q=t+width*.5;part(a,p,false);part(p,q,true);a=q
    }
    part(a,hi,false);r.walls.push(s)
 }
 function plan(b,k){
    const y=b.level[k],no=b.no,kind=(b.variant+k-1)%7,series=programs[no];
    const motif=series[(k-1)%series.length],mode=(Math.floor((k-1)/series.length)+no+2*k)%3;
    const seed=no*127+k*7,entry=mode===0?4.248:mode===1?7.253:5.618;
    const x=-2.051-.117*(no%3),z=4.16+.063*mode,side=1.932+.107*(k%3);
    const stamp='waterfront-'+no+'-'+(k+1);
    const r={b,k,no,y,kind,motif,mode,seed,entry,id:stamp,title:B.label(b,k),walls:[],portals:[],objects:[]};
    // Cabinets behind the original exhibit have their own entrance. The
    // album and left-hand post counter remain accessible from the lift.
    run(r,true,-2.088,-9.885,x,'timber');
    run(r,false,-3.662,-7.858,-2.088,'reed',[[-3.913,2.184]]);
    run(r,false,x,-2.088,z,'glazed',[[1.064,2.391]]);
    // Three adjacencies: direct window annex, through suite, or a return
    // from the exhibition. Windows are shared, not blocked by a fake wall.
    run(r,true,z,-9.885,x,mode===1?'reed':'timber',mode===0?[]:[[-3.548,1.843]]);
    const door=mode===2?5.685:6.093;
    run(r,false,x,z,7.906,'glazed',mode===1?[]:[[door,1.974]]);
    // The service room occupies the bay between the existing tea lounge
    // and the lift. The landing path along v=-4.63 stays unobstructed.
    run(r,true,-3.259,side,9.897,mode===0?'timber':'glazed',[[entry,1.976]]);
    run(r,false,side,-3.259,-.606,'reed');
    run(r,true,-.606,side,9.897,'timber');
    run(r,false,side,-.606,7.946,'glazed',[[.579,2.06],[4.574,2.394]]);
    solid(r,0,3.515,2.657,.105,2.433,3.137,'lintel');
    solid(r,-6.098,7.771,4.374,.156,.457,3.001,'window');
    const target=mode===2?5.786:6.058;
    r.center=target;r.workX=mode===0?7.293:mode===1?4.317:7.88;
    r.nicheX=mode===0?-6.276:mode===1?-6.743:-6.239;
    r.pad=xyz(r,-4.603,target);
    const old=rooms[kind],extra=themes[motif];
    r.rooms=[
       {name:old[1],door:0,point:xyz(r,-6.6,-3.477)},
       {name:old[0],door:1,point:xyz(r,-3.537,1.048)},
       {name:extra[0],door:2,point:r.pad},
       {name:extra[2],door:r.portals.length-3,point:xyz(r,entry,-1.888)},
       {name:old[2],door:r.portals.length-1,point:xyz(r,5.736,4.773)}
    ];
    const box=(u,v,w,d,h,type='furnishing')=>{
       solid(r,u,v,w,d,0,h,type);r.objects.push({u,v,w,d,h,type})
    };
    // Static envelopes match surveyed furniture extrema in both tiers.
    const a=r.nicheX,w=r.workX;
    if(motif===4||motif===5){
       box(a,7.033,.599,.805,1.708,'instrument');box(-8.719,5.043,1.369,.739,1.198,'cabinet')
    }else if(motif===0)box(a,target,1.318,2.463,1.61,'cabinet');
    else if(motif===1)box(a,target,1.284,2.287,1.931,'garden');
    else if(motif===2||motif===3)box(a,target,1.185,2.505,1.724,'desk');
    else{
       box(a,target,1.235,1.235,.869,'table');
       for(const d of S)box(a,target+d*.969,.589,.619,.994,'seat')
    }
    if(motif!==4&&motif!==5)box(-8.986,6.163,.949,2.169,1.992,'cabinet');
    if([2,3,4,5].includes(motif)){
       box(w,-2.606,1.646,.881,1.416,'desk');
       box(w,-1.697,.668,.652,1.153,'seat')
    }else box(w,-1.914,1.838,.987,1.72,'counter');
    const farEnd=mode===1?9.274:2.58;
    r.end=farEnd;box(farEnd,-1.927,.525,1.739,2.375,'cabinet');
    const corner=mode===0?8.575:mode===1?8.311:8.06;
    r.corner=corner;
    r.portEnd=(mode===1?-1:1)*1.238;
    box(r.portEnd,7.29,.683,.678,1.768,'planter');
    box(corner,6.643,1.295,1.091,1.749,'cabinet');
    return r
 }
 for(const b of buildings){
    const byLevel=[],levels=[],no=b.no,code='waterfront-'+no;
    book.set(no,byLevel);
    for(let k=0;k<=b.n;k++){
       const point={...b.at(5.3,-4.63,b.level[k]),yaw:PI-b.a,pitch:-.074};
       const record={n:k+1,title:B.label(b,k),point,info:k?'临海花园 · 休息与留影':'临街店铺 · 候梯厅'};
       if(k&&k<b.n){
          const r=plan(b,k);floors.push(r);byLevel[k]=r;r.point=point;
          record.info=r.rooms.map(a=>a.name).join(' · ')
       }else byLevel[k]={id:code+'-'+(k+1),k,no,title:record.title,y:point.y,point,rooms:[]};
       levels.push(record)
    }
    const tags=[...new Set(programs[no].map(i=>themes[i][0]))].join(' ');
    sites.push({id:code,name:'蓝礁湾 '+no+' 号 · '+b.name,region:'蓝礁湾',category:'海上商圈',
       description:'首层进门后沿中廊到右后方电梯。楼上有独立的临窗房间。',...b.entry,yaw:-b.a,pitch:-.06,levels,tags});
    // One action per building, resolved from the actual feet on each
    // interaction, including immediate arrivals before a camera refresh.
    const select=()=>get(no,B.relative(b,P.y));
    const field=b.at(-4.603,5.957);
    const a=R8.action(field.x,b.F,field.z,1.076,()=>themes[select().motif]?.[1]||'临窗室',
       ()=>{const p=select();if(p?.pad&&abs(P.y-p.y)<.395)enter(p)},
       ()=>{const p=select();return !!p?.pad&&abs(P.y-p.y)<.395},.601);
    Object.defineProperty(a,'y',{configurable:true,enumerable:true,get:()=>select().y});
    a.reach10=Interaction10.access;actions.push(a)
 }
 // Wall axes also define the longitudinal datum of each jamb. The
 // transom stops at the underside of the existing 3.4 m ceiling.
 function joinery(r,m,s,fine){
    const {alongX:X,fixed,parts,style}=s;
    const dark=r.mode===1?deep:ink,frame=r.mode===2?wood:dark;
    const color=themes[r.motif][3];
    function plane(u,v,y,l,w,h,c,M){
       if(X)m.panel(u,y,fixed+v,l,h,w,c,M);
       else m.panel(fixed+v,y,u,w,h,l,c,M)
    }
    for(const {a,b,head} of parts){
       const w=b-a,q=(a+b)/2;
       if(!r.k){
          const count=Math.ceil(w/1.253);
          plane(q,0,3.758,w,.033,.727,0xadd1cf,clear);
          plane(q,0,4.111,w,.166,.068,frame,metal);
          for(let i=0;i<=count;i++)plane(a+.019+(w-.038)*i/count,0,3.747,.037,.122,.711,frame,metal)
       }
       if(head){
          plane(q,0,2.483,w,.168,.092,frame,oak);
          plane(q,0,2.971,w,.052,.857,style==='timber'?oakTone:0xaac8cc,style==='timber'?oak:clear);
          plane(q,0,3.346,w,.153,.101,dark,metal);
          plane(q,0,2.448,w-.118,.088,.022,light,lamp);
          for(const d of S){
             const v=q+d*(w-.058)/2;
             plane(v,0,1.705,.058,.169,3.39,frame,metal);
             plane(v,0,.151,.068,.174,.274,brass,metal);
             if(fine){
                plane(v-d*.029,0,1.297,.008,.138,2.267,brass,metal);
                plane(v-d*.026,0,1.048,.013,.18,.168,paper,plain)
             }
          }
          continue
       }
       const opaque=style==='timber',slatted=style==='reed';
       plane(q,0,.129,w,.15,.234,frame,oak);
       plane(q,0,3.276,w,.161,.247,frame,oak);
       plane(q,0,3.121,w,.127,.064,brass,metal);
       const n=Math.ceil(w/(opaque?1.39:1.571));
       for(let i=0;i<n;i++){
          const l=w/n,t=a+(i+.5)*l,solid=opaque&&(i%3!==r.mode||n===1);
          if(solid){
             plane(t,0,1.672,l,.107,2.893,i%2?color:0xd8c8ae,i%2?wool:stone);
             for(const d of S)plane(t,d*.063,1.043,l,.013,.031,brass,metal)
          }else{
             const sill=slatted?.844:.312;
             plane(t,0,sill/2+.083,l,.099,sill-.165,slatted?wood:dark,oak);
             plane(t,0,(3.12+sill)/2,l,.027,3.12-sill,0xc3dcdc,clear);
             plane(t,0,sill,l,.129,.043,brass,metal);
             // Visible etched marker across the clear height.
             plane(t,0,1.147,l,.032,.043,0xd7e3df,wool);
             if(fine)plane(t,0,1.205,l,.032,.012,paper,plain);
             if(slatted)for(let k=0;k<6;k++)plane(t+l*(k-2.5)/6,.035,1.974,.043,.094,2.218,oakTone,oak)
          }
          plane(t-l/2,0,1.703,.047,.14,3.392,frame,metal)
       }
       plane(b-.017,0,1.703,.047,.14,3.392,frame,metal);
       if(fine)for(const d of S)plane(q,.063*d,3.063,w,.021,.022,paper,lamp)
    }
 }
 // Original three-pass key block impression, with staggered island
 // outlines, a relief-printed sunset and individual inked hulls.
 function impression(c,W,H,seed,step){
    const rnd=k=>hash(seed,k+19),green='#347e7b',dark='#13384d',ivory='#ffebcb';
    const fill=(color,...points)=>{
       c.beginPath();c.moveTo(...points[0]);
       for(const a of points.slice(1))a.length===2?c.lineTo(...a):c.bezierCurveTo(...a);
       c.fillStyle=color;c.fill()
    };
    c.clearRect(0,0,W,H);c.fillStyle=ivory;c.fillRect(0,0,W,H);
    c.save();c.scale(W/480,H/256);
    c.fillStyle='#edd5af';c.fillRect(16,15,448,225);
    if(step>=1){
       c.beginPath();c.arc(126+203*rnd(1),100,67,0,tau);c.fillStyle='#de7745';c.fill();
       for(let i=0;i<9;i++){
          const x=25+410*rnd(14+i),h=37+60*rnd(i+22);
          fill(ivory,[x-26,h],[x+5,h-7,x+23,h,x+29,h+1],[x,h+1])
       }
    }
    if(step>=2){
       fill('#70a89a',[16,136],[89,47,149,181,203,126],[276,58,360,148,464,66],[464,240],[16,240]);
       fill(green,[16,75+88*rnd(116)],[88,89,138,170,261,136],[320,110,410,169,464,107],[464,240],[16,240]);
       for(let j=0;j<31;j++){
          const x=31+rnd(93+j)*365,y=153+rnd(j+14)*82;
          fill(ivory,[x,y],[x+31,y-2,x+56,y+3,x+63,y],[x+21,y+2])
       }
    }
    if(step===3){
       for(let j=0;j<3;j++){
          const x=68+125*j+64*rnd(77+j),y=168+rnd(j+6)*43,h=35+rnd(j+59)*72;
          fill(dark,[x-36,y],[x+37,y-5],[x+21,y+5],[x-27,y+6]);
          fill(ivory,[x-3,y-6],[x-1,y-h],[x-13,y-31,x-18,y-30,x-30,y-8]);
          fill('#ffc579',[x+2,y-8],[x+2,y-h*.76],[x+29,y-9]);
          c.fillStyle=dark;c.fillRect(x,y-h-5,1.35,h+5)
       }
       for(let j=0;j<9;j++){
          const x=35+409*rnd(481+j),y=41+51*rnd(127+j);
          fill(dark,[x-14,y-6],[x-8,y-6,x-3,y-5,x,y],[x+2,y-6,x+8,y-5,x+15,y-8],[x+1,y+3])
       }
    }
    for(let i=0;i<853;i++){
       c.fillStyle=i%2?'rgba(255,244,212,.21)':'rgba(58,23,11,.14)';
       c.fillRect(rnd(i+123)*479,rnd(i+1023)*256,1.8,.88)
    }
    c.restore()
 }
 // Site-specific paper cuts. Print bays retain the actual three ink
 // passes; other programmes have their own linework and composition.
 function plate(c,W,H,r,step){
    const k=r.motif,seed=r.seed;
    if(k===2)return impression(c,W,H,seed,step);
    const rnd=j=>hash(seed+71,j*311);
    const cyan='#27636a',ink='#163848',gold='#d99743',coral='#c65138',rice='#fff2d7';
    const path=(h,...points)=>{
       c.beginPath();c.moveTo(...points[0]);
       for(let a of points.slice(1))a.length===2?c.lineTo(...a):c.bezierCurveTo(...a);
       c.fillStyle=h;c.fill()
    };
    const circle=(x,y,r,h)=>{c.fillStyle=h;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
    const leaf=(x,y,a,l,h)=>{
       c.save();c.translate(x,y);c.rotate(a);
       path(h,[0,0],[.15*l,-.18*l,.58*l,-.35*l,l,0],[.66*l,.134*l,.51*l,.271*l,0,0]);
       path('#e8bd7c',[0,0],[.53*l,-2],[l,0],[.54*l,0]);c.restore()
    };
    c.save();c.scale(W/480,H/256);c.fillStyle=rice;c.fillRect(0,0,480,256);
    c.fillStyle=[rice,'#e4dcbb',rice,'#e9e5d9','#16364a','#c0d3d9','#165c6a','#efd9b4'][k];
    c.fillRect(11,11,458,234);
    if(k===5){
       const x=112+221*rnd(0),y=75+27*rnd(17);
       circle(x+65,y,47,'#e27749');
       for(let j=0;j<5;j++){
          const z=137+15*j;
          path(['#92a9a3','#6d938b','#4f757d','#385d68',ink][j],[11,z-33*rnd(3+j)],[73,z-46,192,z+17,314,z-18],[379,z-26,411,z-57*rnd(j+1),469,z-57*rnd(j+1)],[469,245],[11,245])
       }
       path(ink,[x-82,227],[x-33,175],[x+28,154],[x+113,221]);
       path(rice,[x-19,178],[x-9,67],[x+11,67],[x+22,178]);
       for(let j of [0,1])path(coral,[x-17+j,159-47*j],[x-15+j,137-47*j],[x+16-j,137-47*j],[x+19-j,159-47*j]);
       path(ink,[x-19,74],[x-19,69],[x-11,67],[x-11,45],[x,37],[x+13,47],[x+13,68],[x+21,72]);
       c.fillStyle=gold;c.fillRect(x-7,49,15,13);
       for(let j=0;j<16;j++){
          let u=27+374*rnd(j+33),v=203+31*rnd(j+55);
          path('#d9e4d9',[u,v],[u+31,v-2],[u+62,v],[u+18,v+1])
       }
    }else if(k===6){
       for(let j=0;j<25;j++){
          const y=62+7*j;
          path('#669da2',[12,y],[183,y-64,318,y+52,468,y-9],[468,y-7],[333,y+51,187,y-57,12,y+2])
       }
       for(let j=0;j<6;j++){
          const s=.54+rnd(33+j)*.371;
          c.save();c.translate(103+128*(j%3),77+93*Math.floor(j/3)+19*rnd(9+j));c.rotate(rnd(j)*.4-.38);c.scale(s,s);
          path(j%3===1?gold:rice,[-104,-36],[-56,-5],[4,-53,67,-28,94,0],[51,33,-7,45,-56,5],[-101,33],[-92,0]);
          path(coral,[-24,-19],[-1,-42],[23,-23]);
          circle(68,-4,6,ink);
          for(let t=-3;t<=3;t++){
             const a=t*12;path('#7fa6a4',[a,-14],[a-9,-2,a-14,10,a,21],[a-6,8,a-4,-2,a+3,-13])
          }
          c.restore()
       }
    }else if(k===0||k===3){
       for(let j=0;j<9;j++){
          const x=83+156*(j%3)+22*rnd(j),y=54+69*Math.floor(j/3);
          c.save();c.translate(x,y);c.rotate(rnd(j+4)*.71-.44);
          if((j+seed)%3!==0){
             for(let i=-3;i<=3;i++){
                c.save();c.translate(i*14,3*i*i);c.rotate(.24*i);
                const v=25-abs(i)*4.9;
                path('#9d492a',[-9,v],[8,v],[16,-v,11,-v-8,-4,-v],[-12,-v]);
                path('#e4a34e',[-5,v-5],[6,v-4],[12,-v,9,-v-2,-6,-v],[-11,-v]);
                path(rice,[-4,-v+4],[-8,0],[-1,-v+7]);c.restore()
             }
          }else{
             circle(0,0,29,coral);circle(0,0,23,gold);
             for(let q=0;q<10;q++)circle(16*cos(tau*q/10),16*sin(tau*q/10),5,q%2?ink:'#943649');
             leaf(1,-1,-1.128,21,cyan)
          }
          c.restore()
       }
    }else if(k===4){
       for(let j=0;j<25;j++){
          const v=j*6;
          c.lineWidth=j%4?.8:1.9;c.strokeStyle=j%4?'#577b80':'#669799';
          c.beginPath();c.ellipse(127,106,80+v,40+v*.77,.47,0,tau);c.stroke()
       }
       const x=315,y=123;circle(x,y,95,gold);circle(x,y,92,ink);
       for(let j=0;j<64;j++){
          const a=j*PI/32;
          c.save();c.translate(x,y);c.rotate(a);
          c.fillStyle=rice;c.fillRect(-1,-88,1.8,j%4?5:13);
          if(!(j%8)){
             const v=j%16?53:82;
             path(rice,[0,-v],[11,-8],[0,0]);path(coral,[0,-v],[-11,-8],[0,0])
          }
          c.restore()
       }
       circle(x,y,7,gold)
    }else{
       circle(83+321*rnd(0),85,61,k===7?'#dd7251':'#f3c362');
       for(let j=0;j<9;j++){
          const x=51+375*rnd(11+j),a=.224+.636*rnd(19*j),h=109+112*rnd(5+j);
          c.save();c.translate(x,242);c.rotate(a-.46);
          c.strokeStyle=ink;c.lineWidth=1.92;c.beginPath();c.moveTo(0,0);c.lineTo(0,-h);c.stroke();
          for(let m=1;m<9;m++)leaf(0,-h*m/10,m%2?-.924:3.967,28+rnd(m+j*7)*41,[cyan,'#788553','#496057'][m%3]);
          if(k===1)for(let m=0;m<7;m++)circle(12*cos(tau*m/7),-h+10*sin(tau*m/7),8,j%2?coral:rice);
          c.restore()
       }
    }
    for(let j=0;j<1297;j++){c.fillStyle=j%2?'rgba(250,243,220,.18)':'rgba(69,35,18,.14)';c.fillRect(rnd(800+j)*480,rnd(j+3401)*256,1.7,.887)}
    c.restore()
 }
 // 岸楼首层与屋顶、双帆塔中层。原有铺位、商品、画作、坐点和高廊门槛
 // 一律按原位置保留。只在当前楼层装配，离场和切换档位均走下方 dispose。
 const fitted=new Map(),fleet=B.reef.buildings;
 const departments=['咖啡烘焙','花材整理','选书校样','港口选品','航海用品','镜头试用','餐食准备','茶器品鉴'];
 const towerBay=['茶水间','校样编辑间','藏品编目间','影像剪辑间','资料室','备餐间','花材间'];
 function fitLevel(b,k){
    const y=b.level[k],no=b.no,loft=k>0&&k<b.n,roof=k===b.n;
    const kind=loft?(b.variant+k-1)%7:b.kind;
    const mode=(k+no+(loft?Math.floor(k/7):0))%3;
    const motif=loft?[7,2,3,5,4,6,1][kind]:kind;
    const r={b,k,no,y,kind,motif,mode,seed:no*911+k*719,id:'reefBay-'+no+'-'+k,
       walls:[],portals:[],objects:[],title:B.label(b,k),loft,roof,fit:true};
    const at=(u,v)=>xyz(r,u,v);
    function box(u,v,w,d,h,type){
       solid(r,u,v,w,d,0,h,type);r.objects.push({u,v,w,d,h,type})
    }
    if(loft){
       // A visitor can enter the print room from the main spine at v=5.38,
       // or directly through the side return from the adjacent main room.
       const edge=-2.397-.106*mode,side=2.118+.146*mode;
       const bay=k===b.bridgeLevel;
       run(r,true,-2.088,-9.912,edge,mode===2?'reed':'timber');
       run(r,false,-3.662,-7.887,-2.088,'glazed',[[-3.913,2.184]]);
       run(r,false,edge,-2.088,4.067,mode===1?'reed':'glazed',[[.88,2.336]]);
       run(r,true,4.067,-9.912,edge,mode===2?'glazed':'reed',[[-3.748,1.931]]);
       run(r,false,edge,4.067,7.946,'glazed',[[5.483,2.06]]);
       const entry=r.entry=mode===0?4.248:mode===1?7.253:5.618;
       run(r,true,-3.259,side,9.897,mode===1?'timber':'glazed',[[entry,1.976]]);
       run(r,false,side,-3.259,-.606,'reed');
       run(r,true,-.606,side,9.897,mode===2?'reed':'timber');
       run(r,false,side,-.606,7.946,bay?'glazed':mode===0?'reed':'glazed',[[.579,2.06],[4.574,2.394]]);
       r.workX=mode===0?7.293:mode===1?4.317:7.88;
       r.end=mode===1?9.274:2.847;
       r.corner=mode===0?8.575:mode===1?8.311:8.06;
       if([2,3,4,5].includes(motif)){
          box(r.workX,-2.606,1.646,.881,1.416,'desk');
          box(r.workX,-1.697,.668,.652,1.153,'seat')
       }else box(r.workX,-1.914,1.838,.987,1.72,'counter');
       box(r.end,-1.927,.525,1.739,2.375,'cabinet');
       box(r.corner,6.643,1.295,1.091,1.749,'cabinet');
       const print=Azure10.gallery.levels.find(p=>p.k===k&&p.tower===no);
       r.art=print.art;
       r.rooms=[{name:rooms[kind][1],point:at(-6.6,-3.477)},{name:rooms[kind][0],point:print.main},
         {name:'画廊 · '+print.art,point:print.artPoint},{name:towerBay[kind],point:at(entry,-1.888)},
         {name:rooms[kind][2],point:print.seat}];
       return r
    }
    if(!roof){
       // Rear shop workshop and a street-facing salon. The right-hand
       // threshold is centred on the original action, including the low
       // tea room and the two long boards in the outdoor shop.
       const opening=[5.1,3.48,2.92,4.73,2.91,4.727,3.44,1.72][kind];
       run(r,true,-2.215,-9.906,-2.137,mode===2?'reed':'timber',[[-5.686,2.318]]);
       run(r,false,-2.137,-7.922,-2.215,'glazed',[[-4.592,2.431]]);
       run(r,true,-1.967,2.122,9.937,mode===1?'reed':'timber',[[7.831,2.569]]);
       run(r,false,2.122,-1.967,7.934,kind===1?'glazed':'reed',[
           ...(opening>4?[[.349,2.106]]:[]),[opening,kind===5?2.068:2.527],
           ...(opening<3.1?[[6.195,2.49]]:[])
       ]);
       r.station=kind===1?4.48:kind===5?5.12:4.66;
       box(r.station,-2.779,2.102,1.062,1.79,'counter');
       r.rooms=[{name:'主柜',point:at(-5.53,5.31)},{name:'后场',point:at(-5.732,-4.364)},
          {name:departments[kind],point:at(3.007,opening)},
          {name:'备品台',point:at(r.station,-3.899)}];
       return r
    }
    // The roof lounge and its photography line at u=0 remain untouched.
    // Low tables occupy the unoccupied forecourt beyond the roof posts.
    r.scope=kind===5||kind===4;r.garden=kind===1;
    const x=r.x=-5.343-.334*mode,z=r.z=6.221;
    if(r.scope){
       box(x,z+.621,.696,.867,1.725,'instrument');
       box(x-1.923,z,1.082,.704,1.19,'cabinet');
       const q=at(x,z-.437),v=at(x,z+1.286),title=b.name+' · 屋顶观景镜';
       const observe=()=>{
          const s={title,kind:'reefRoofView104',scope104:true,
             buttons:[['KeyQ','切换镜档',()=>Scope104.set(({0:10,10:25,25:50,50:0})[Scope104.ratio])],
              ['KeyR','回正',()=>{s.pan=s.tilt=0;Scope104.set(0)}],
              ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave(true),'main']]};
          s.tick=()=>Trips.status(title,'Q 切换倍率 · R 回正 · F 留影');
          s.lens=()=>Trips.camera(v.x,y+1.526,v.z,PI-b.a+clamp(s.pan,-1.131,1.131),
             clamp(s.tilt-.249,-.71,.444),63);
          Trips.begin(s)
       };
       r.lookout=R8.action(q.x,y,q.z,1.221,title,observe,()=>abs(P.y-y)<.391,.607);
       r.lookout.reach10=Interaction10.access
    }else{
       box(x,z,1.358,1.358,1.467,'table');
       for(const s of S)box(x+s*1.041,z,.617,.589,1.051,'seat')
    }
    box(5.639,6.552,2.259,.909,1.377,'garden');
    r.rooms=[{name:r.scope?'观海镜':r.garden?'花艺桌':kind===2?'露天阅览':'观海茶席',point:r.scope?at(x,z-.437):at(x+2.14,z)},
       {name:'海风花坛',point:at(3.761,6.556)}];
    return r
 }
 for(const b of fleet){
    const a=Array(b.n+1);fitted.set(b.no,a);
    for(let k=0;k<=b.n;k++)if(!k||k===b.n||b.bridgeLevel)a[k]=fitLevel(b,k)
 }
 function make(r,tier){
    const o=group('港岸层 · '+r.id,root,r.b.x,r.y,r.b.z,r.b.a),m=model(o,false);
    const B=m.panel,D=m.disc,colors=themes[r.motif],tone=colors[3],X=r.nicheX,Z=r.center;
    const fine=tier===1,twin=[],office=[],owned=[];
    const insert=(key,x,h,z,a=0,s=1)=>{
       const minY=TwinFurniture104.geometry(key,tier).boundingBox.min.y;
       twin.push([key,x,h-minY*s,z,a,s])
    };
    function picture(tex,x,y,z,w,h,yaw){
       const p=R8.printOn(o,tex,x,y,z,w,h,yaw,false);
       owned.push(p);return p
    }
    const tab=(x,z,w,d,h,baseColor)=>{
       B(x,base+.063,z,w-.176,.126,d-.193,ink,metal);
       B(x,(h+.052)/2,z,w-.067,h-.187,d-.058,baseColor,oak);
       B(x,h-.042,z,w,.084,d,cream,stone,.023);
       for(const sign of S)B(x+sign*(w*.5-.032),h-.122,z,.018,.047,d-.058,brass,metal)
    };
    function lampAt(x,z,h,style=0){
       const mount=r.k?ceiling:4.143;
       D(x,(h+mount)*.5,z,.012,mount-h,ink,metal,6);
       D(x,mount-.031,z,.097,.071,brass,metal,12);
       if(style===1){
          B(x,h+.063,z,1.498,.126,.196,tone,metal,.022);
          B(x,h-.009,z,1.446,.02,.167,light,lamp)
       }else{
          spin(m,x,h,z,[[.221,.017],[.275,.036],[.269,.124],[.178,.287],[.086,.31],[.041,.352],[0,.355]],0xffedcf,lamp,22);
          m.hoop(x,h+.032,z,.275,.013,brass,metal,'y',22);
          if(fine)for(let j=0;j<12;j++){
             const a=j*tau/12,pt=(u,v)=>[x+u*cos(a),h+v,z+u*sin(a)];
             m.pipe([pt(.272,.039),pt(.279,.134),pt(.191,.284),pt(.043,.352)],.008,wood,oak,5,8)
          }
       }
    }
    function greenery(x,h,z,radius,seed){
       spin(m,x,h,z,[[radius*.675,0],[radius*.744,.027],[radius,.311],[radius,.352],[radius*.862,.352],[radius*.853,.289],[0,.28]],seed%2?tone:cream,plain,19);
       D(x,h+.321,z,radius*.85,.024,0x503929,plain,16);
       for(let j=0;j<13;j++){
          const a=seed+j*2.399,r=radius*(.5+hash(j,71+seed)),lift=.239+.623*hash(seed+1,j);
          const p=(t,l=0)=>[x+r*t*cos(a)-.081*l*sin(a)*sin(t*PI),
             h+.323+lift*t+.161*sin(PI*t)-.037*abs(l),z+r*t*sin(a)+.081*l*cos(a)*sin(t*PI)];
          for(const k of S){
             m.face(p(0),p(.3,k),p(.665,k),p(.463),j%2?0x387055:0x5e8b61,plain);
             m.face(p(.463),p(.665,k),p(1),p(.824),j%2?0x77a36b:0x52844b,plain)
          }
       }
    }
    for(const wall of r.walls)joinery(r,m,wall,fine);
    const complete=()=>{
       m.end();
       TwinFurniture104.assemble(o,twin,tier);
       if(office.length){const quality=OfficeObjects104.attach(o,office);quality(!!tier)}
       return {o,r,vanes,inkPass,owned,shade,tier,get angle(){return angle},get page(){return page}}
    };
    let angle=0,page=3,shade=null,art=null;
    const optic=r.motif===4||r.motif===5,blindX=-6.098,blindZ=7.771,width=4.194;
    const leaves=optic?2:1,exposed=optic?1.311:0,span=(width-exposed)/leaves;
    const matrix=new T.Matrix4();
    function inkPass(n){
       if(page===n)return;
       page=n;plate(art.image.getContext('2d'),480,256,r,n);art.needsUpdate=true
    }
    function vanes(value){
       angle=value;
       for(let i=0;i<16*leaves;i++){
          const x=blindX+(optic?(i<16?-1:1)*(exposed+span)/2:0);
          shade.setMatrixAt(i,matrix.makeRotationX(value).setPosition(x,.615+(i%16)*.146,blindZ))
       }
       shade.instanceMatrix.needsUpdate=true
    }
    if(r.roof){
       const x=r.x,z=r.z,h=.039;
       if(r.scope){
          insert('telescope',x,h,z+.621,PI);
          insert('cart',x-1.923,h,z,PI)
       }else{
          insert('table',x,h,z);
          for(const k of S)insert('reader',x+1.041*k,h,z,-k*PI/2);
          if(r.garden){
             greenery(x-.117,h+.791,z+.114,.192,r.seed);
             insert('book',x+.17,h+.791,z-.258,-.28,.92)
          }else if(r.kind===2){
             insert('book',x-.124,h+.791,z+.11,-PI*.5,1.24);
             insert('lamp',x+.328,h+.791,z-.176,PI/2,.816)
          }else{
             insert('pot',x,h+.791,z-.264,0,.937);
             for(const k of S)insert('dish',x+k*.259,h+.791,z+.168,k*PI/2,.842)
          }
       }
       const u=5.639,v=6.552;
       B(u,.17,v,2.094,.261,.707,ink,metal);
       B(u,.342,v,2.227,.283,.874,cream,stone,.053);
       B(u,.49,v,2.12,.027,.757,wood,oak);
       for(let k=-1;k<=1;k++)greenery(u+k*.677,.493,v,.206+.037*cos(r.seed+k),r.seed+k+5);
       return complete()
    }
    if(r.fit){
       // A new worklight, sign and ceramic sample illuminate the room
       // itself. The historic artwork opposite the hall keeps its own label.
       const text=r.loft?towerBay[r.kind]:departments[r.kind];
       const x=r.loft?r.entry:r.station,v=r.loft?-3.259:-1.967;
       const mark=R8.canvasTexture(480,116,c=>{
          c.fillStyle=r.kind%2?'#295556':'#203f51';c.fillRect(0,0,480,116);
          c.fillStyle='#ecc286';c.font='600 48px Georgia';c.fillText((r.k+1)+'F',23,76);
          c.fillRect(117,23,2,70);c.fillStyle='#fff5de';
          c.font='600 49px "PingFang SC",sans-serif';c.fillText(text,149,76,307)
       },r.id+' · 工间');
       B(x,2.769,v-.112,1.611,.417,.076,wood,oak);
       picture(mark,x,2.769,v-.153,1.558,.375,PI);
       if(!r.loft){
          const y=.885;
          tab(x,-2.779,2.086,1.023,y,oakTone);
          if(r.kind===1){
             for(let j=-1;j<=1;j++)greenery(x+.644*j,y,-2.743,.194,r.seed+17*j)
          }else if([0,6,7].includes(r.kind)){
             insert('espresso',x-.397,y,-2.748,PI,.935);
             insert(r.kind===7?'pot':'dish',x+.523,y,-2.799,PI,.977)
          }else if(r.kind===2){
             office.push(['Press',x-.319,y,-2.73,PI]);insert('book',x+.658,y,-2.906,PI)
          }else{
             insert('lamp',x-.683,y,-2.722,PI*.14);
             insert('book',x+.069,y,-2.91,PI*.99,1.343);
             insert('pot',x+.659,y,-2.632,-PI/2,.84)
          }
          lampAt(x,-2.709,2.528,1);
          // A hand-drawn edition on the reverse of the workroom screen
          // faces the retail floor. Each title retains its original goods.
          const tex=R8.canvasTexture(480,256,(c,w,h)=>plate(c,w,h,r,3),'柜后 · '+text);
          B(-3.283,1.855,-2.104,2.033,1.146,.081,ink,oak);
          picture(tex,-3.283,1.855,-2.058,1.941,1.035,0);
          for(const k of S)B(-3.283,1.855+.532*k,-2.035,1.977,.022,.019,brass,metal);
          B(-3.283,2.503,-2.066,2.112,.052,.236,tone,metal);
          B(-3.283,2.468,-1.991,1.966,.015,.047,light,lamp);
          return complete()
       }
       lampAt(-3.776,5.89,2.644,1);
       const ledge=r.mode===1?-.597:-.721;
       B(-6.284,3.184,ledge+5.742,3.229,.069,.074,ink,metal);
       for(let j=-1;j<=1;j++){
          const u=-6.284+j*1.31;
          D(u,3.28,ledge+5.742,.014,.224,brass,metal,7);
          const a=[u,3.157,ledge+5.742],q=[u,3.003,ledge+5.858],p=[u,2.975,ledge+5.882];
          m.pole(a,q,.069,ink,metal,13);m.pole(q,p,.054,light,lamp,13)
       }
    }
    if(!r.loft){
    // Divided ceiling lights form a small lobby rather than a sight line
    // from the lift straight into either display case.
    for(let x of [-1.11,1.11]){
       B(x,3.183,2.714,.078,.072,9.838,ink,metal);
       B(x,3.137,2.714,.042,.021,9.816,light,lamp);
       for(let z of [-1.886,1.047,4.097,7.418])D(x,3.307,z,.011,.198,brass,metal,6)
    }
    const track=(h,d,w,tone)=>B(0,h,2.627,w,.002,d,tone,wool);
    track(.015,9.312,2.066,r.mode===0?0x708885:r.mode===1?0xa78163:0x657582);
    for(const k of S){
       B(k*.946,.017,2.627,.031,.002,9.29,0xe7d7ac,wool);
       if(fine)for(let n=0;n<8;n++)B(0,.017,2.627+k*(4.217+n*.05),1.846,.002,.018,n%3?cream:tone,wool)
    }
    // A floor-specific transom graphic is rendered once per occupied
    // level, then released with that level. It faces the elevator.
    const signs=R8.canvasTexture(640,160,c=>{
       c.fillStyle='#1b3e46';c.fillRect(0,0,640,160);c.fillStyle='#ffc980';
       c.font='bold 72px Georgia';c.fillText((r.k+1)+'F',28,101);
       c.fillStyle='#fff2dd';c.font='600 44px "PingFang SC","Heiti TC",sans-serif';
       c.fillText(colors[0],216,69,399);c.font='28px "PingFang SC","Heiti TC",sans-serif';
       c.fillText(r.no+' 号   /   '+r.title,218,122,393)
    },r.id+' · 室名');
    B(0,2.784,3.515,2.657,.701,.091,ink,metal);
    for(let k of S)D(.916*k,3.262,3.515,.016,.288,brass,metal,6);
    picture(signs,0,2.784,3.462,2.54,.635,PI);
    // A planted window return gives the end of the public corridor a
    // focal point. The centre and both room openings stay clear.
    const terminal=r.portEnd;
    spin(m,terminal,base,7.29,[[.281,0],[.304,.031],[.279,.097],[.181,.486],[.229,.513],[.228,.557],[0,.557]],tone,stone,22);
    D(terminal,base+.563,7.29,.236,.012,brass,metal,22);
    greenery(terminal,base+.569,7.29,.217,r.seed+233);
    // Front daylight room. Keep the original registry and window
    // seating on the other side of the aisle completely unobstructed.
    art=R8.canvasTexture(480,256,(c,w,h)=>plate(c,w,h,r,3),'港岸 · 临窗套色');
    const xPrint=-7.138,zPrint=4.262+.063*r.mode;
    B(xPrint,1.742,zPrint-.027,2.987,1.683,.077,ink,oak);
    picture(art,xPrint,1.742,zPrint+.013,2.858,1.524,0);
    for(const k of S)B(xPrint,1.741+k*.794,zPrint+.034,2.913,.033,.044,brass,metal);
    B(xPrint,2.623,zPrint+.074,2.993,.081,.233,wood,oak);
    B(xPrint,2.578,zPrint+.137,2.894,.024,.035,light,lamp);
    // Individually pivoted basswood vanes. Their pin heads meet both
    // jambs; an oblique viewing angle reveals the blade thickness.

    B(blindX,2.934,blindZ,width+.171,.128,.153,wood,oak);
    B(blindX,.499,blindZ,width+.171,.083,.153,wood,oak);
    for(let k of S)B(blindX+k*(width*.5+.027),1.702,blindZ,.06,2.46,.133,brass,metal);

    for(const d of S){
       const x=blindX+d*(width/2-.049);
       D(x,3.165,blindZ,.014,.466,brass,metal,8);
       m.pole([x,.525,blindZ],[x,.359,8.012],.017,ink,metal,8);
       if(optic)B(blindX+d*(exposed*.5+.014),1.697,blindZ,.033,2.435,.118,brass,metal)
    }
    const geo=new T.BoxGeometry(span,.012,.139);
    geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));
    shade=new T.InstancedMesh(geo,oak,16*leaves);
    shade.name='港岸 · 可调百叶';shade.receiveShadow=true;
    shade.instanceMatrix.setUsage(T.DynamicDrawUsage);
    shade.setColorAt(0,new T.Color(oakTone));
    for(let i=0;i<16*leaves;i++)shade.setColorAt(i,new T.Color(optic?0x355261:r.motif===1?0x779481:i%2?0xc69d6a:0xb48a5e));
    shade.frustumCulled=false;o.add(shade);
    vanes(.069);
    if(r.motif===0){
       insert('pastry',X,base,Z,PI/2);
    }else if(r.motif===1){
       tab(X,Z,1.219,2.194,.79,tone);
       for(let j=-1;j<=1;j++)greenery(X,.79,Z+.667*j,.237,r.seed+j);
    }else if(r.motif===2||r.motif===3){
       tab(X,Z,1.161,2.477,.841,tone);
       if(r.motif===2)office.push(['Press',X,.841,Z,PI/2]);
       else{
          insert('book',X,.841,Z,PI/2,1.364);
          insert('lamp',X-.273,.841,Z-.827,.03)
       }
       insert('book',X+.11,.841,Z+.836,PI/2,.92)
    }else if(r.motif===4||r.motif===5){
       insert('telescope',X,base,7.033,PI);
       insert('cart',-8.719,base,5.043,0,1.024)
    }else{
       insert('table',X,base,Z,0,.94);
       for(let k of S){
          insert('reader',X,base,Z+.968*k,k<0?0:PI);
          const item=r.motif===6?'dish':'pot';
          insert(item,X,base+.791*.94,Z+.27*k,k>0?PI:0,.814)
       }
    }
    lampAt(X,Z,2.356,r.motif===2||r.motif===4?1:0);
    if(r.motif!==4&&r.motif!==5){
       tab(-8.986,6.163,.92,2.147,.746,wood);
       for(let k of S)B(-9.323,1.325,6.163+k*.927,.071,1.281,.083,brass,metal);
       B(-9.153,1.968,6.163,.471,.08,2.124,wood,oak);
       B(-9.127,1.914,6.163,.423,.026,1.984,light,lamp);
       if(r.motif===0)insert('espresso',-8.934,.746,6.163,PI/2,.899);
       else if(r.motif===7){
          for(let k of S)insert('pot',-8.923,.746,6.163+k*.413,PI*.5,.914);
          for(let j=0;j<4;j++){
             const z=5.536+j*.415;
             spin(m,-9.102,1.388,z,[[.084,0],[.128,.031],[.121,.266],[.088,.281],[.094,.306],[0,.306]],j%2?paper:red,plain,18);
             D(-9.102,1.705,z,.098,.023,brass,metal,16);
             D(-9.102,1.734,z,.023,.042,ink,metal,10)
          }
          B(-9.153,1.355,6.163,.471,.066,2.124,wood,oak)
       }
       else if(r.motif===6){
          insert('dish',-8.938,.746,6.563,PI/2);
          spin(m,-8.938,.746,5.763,[[.217,0],[.213,.064],[.167,.161],[.088,.207],[.017,.212],[0,.212]],brass,metal,24);
          D(-8.938,.969,5.763,.026,.037,ink,metal,12)
       }
       else for(let j of S)insert(j<0?'pot':'book',-8.938,.746,6.163+j*.451,PI/2)
    }
    }
    // Back-of-house bay has its own offset doorway. The physical
    // arrangement follows the work done here, not just its wall colour.
    const u=r.workX,E=r.end;
    if([2,3,4,5].includes(r.motif)){
       office.push(['Desk',u,base,-2.606],['Task',u,base,-1.697]);
       lampAt(u,-1.957,2.746,1)
    }else{
       tab(u,-1.914,1.816,.958,.879,wood);
       if(r.motif===1){
          greenery(u-.347,.879,-1.89,.212,r.seed);
          insert('pot',u+.516,.879,-1.91,PI,.813)
       }else{
          insert('espresso',u-.303,.879,-1.958,PI,.825);
          insert('pot',u+.451,.879,-1.929,PI,.792)
       }
       lampAt(u,-1.937,2.519,0)
    }
    B(E,1.191,-1.927,.503,2.364,1.689,tone,oak);
    const hand=E<5?1:-1;
    for(let j=0;j<4;j++){
       const y=.301+.492*j;
       B(E+.253*hand,y,-1.927,.045,.39,1.593,wood,oak);
       B(E+.288*hand,y,-1.927,.037,.022,.253,brass,metal)
    }
    if(fine){
       const u=r.entry;
       for(let j=-2;j<=2;j++)B(u+.217*j,3.243,-1.929,.119,.319,2.41,oakTone,oak);
       B(u,3.057,-1.929,1.177,.033,.147,light,lamp)
    }
    // Right bay: a low window service piece sits away from both
    // retained retail standpoints and their approach lines.
    if(r.mode===0)insert('cart',r.corner,base,6.643,PI*.5);
    else if(r.mode===1)greenery(r.corner,base,6.643,.39,r.seed+93);
    else{
       tab(r.corner,6.643,1.258,.883,.783,wood);
       insert('pot',r.corner-.227,.783,6.651,0,.873);insert('lamp',r.corner+.25,.783,6.331,PI)
    }
    return complete()
 }
 function metric(o){
    let n=0;
    o.traverse(c=>{
       if(c.instanceMatrix)n+=c.instanceMatrix.array.byteLength+(c.instanceColor?.array.byteLength||0);
       const g=c.geometry;
       if(!g||c.userData.kit104||g.userData.shared104)return;
       for(const a of Object.values(g.attributes))n+=a.array.byteLength;
       n+=g.index?.array.byteLength||0;
       if(c.material?.map?.isCanvasTexture&&!c.material.vertexColors)n+=c.material.map.image.width*c.material.map.image.height*4
    });
    return n
 }
 function dispose(v){
    for(const p of v.owned){p.material.map.dispose();p.material.dispose()}
    v.o.traverse(c=>{
       if(c.isInstancedMesh)c.dispose();
       if(c.geometry&&!c.userData.kit104&&!c.geometry.userData.shared104)c.geometry.dispose()
    });
    v.o.removeFromParent();active.delete(v.r.id);frames.drops++;frames.geometry-=v.bytes
 }
 function show(r,tier){
    let v=active.get(r.id);
    if(v&&v.tier!==tier){dispose(v);v=null}
    if(!v){
       v=make(r,tier);active.set(r.id,v);
       v.bytes=metric(v.o);frames.geometry+=v.bytes;frames.loads++;
       frames.peak=max(frames.peak,frames.geometry)
    }
    v.o.visible=true;return v
 }
 function update(camera,q=2){
    const p=camera.position,trip=Trips.active;
    const away=abs(p.x-2440)>223||abs(p.z-2026)>123||p.y<3||p.y>Azure10.west.level[Azure10.west.n]+7;
    let wanted=null;
    if(!away&&!(trip?.kind==='lift10'&&trip.phase==='cruise')){
       for(const b of fleet){
          const x=b.x-p.x,z=b.z-p.z;
          // Use exactly the same boundary as the original upperRoom
          // borrower. Never show the next floor through its ceiling.
          if(abs(x)>16.7||abs(z)>16.7||x*x+z*z>=16.7**2)continue;
          if(p.y<b.F-.61||p.y>b.level[b.n]+7)continue;
          const k=B.relative(b,p.y-.553);
          const r=fitted.get(b.no)[k]||get(b.no,k);
          if(r&&(r.fit||r.pad))wanted=r
       }
    }
    for(const v of active.values())if(v.r!==wanted)dispose(v);
    if(!wanted)return;
    const view=show(wanted,q===0?0:1);
    if(trip?.waterfront104===wanted.id){
       if(view.angle!==trip.slats)view.vanes(trip.slats);
       if(view.page!==trip.page)view.inkPass(trip.page)
    }
 }
 detailCallbacks.push(update);
 function enter(r){
    const optical=r.motif===4||r.motif===5,press=r.motif===2;
    const x=r.nicheX,z=r.center,at=(u,h,v)=>vector(r,u,h,v);
    const name=themes[r.motif][0],target=themes[r.motif][1];
    let close=false,closed=false;
    const s={kind:'portWindow104',waterfront104:r.id,title:r.motif===4?name+' · 望远镜':name,scope104:optical,trackingTarget104:r.motif===5,
       page:press?0:3,slats:.069,buttons:[]};
    if(!optical){
       if(press)s.buttons.push(['Space','套印一色',()=>{s.page=(s.page+1)%4},'main']);
       s.buttons.push(['KeyQ',()=>closed?'打开百叶':'合上百叶',()=>{closed=!closed}]);
       s.buttons.push(['KeyC',()=>close?'看全景':press?'细看版画':'看细节',()=>{close=!close;optics.reset()}])
    }else{
       s.buttons.push(['KeyQ','切换镜组',()=>{
          const mark=[0,10,25,50],j=mark.indexOf(Scope104.ratio);
          Scope104.set(mark[(j+1)%4])
       }])
    }
    s.buttons.push(['KeyR','复位',()=>{
       s.pan=0;s.tilt=0;closed=close=false;s.page=press?0:3;
       if(optical)Scope104.set(0)
    }],['KeyF','留影',()=>Trips.snapshot('蓝礁湾 '+r.no+' 号 · '+(r.k+1)+'F '+name)],['KeyE','离开',()=>Trips.leave(true)]);
    s.tick=(dt,j)=>{
       s.pan=clamp(s.pan+dt*j.h,-1.12,1.12);s.tilt=clamp(s.tilt+dt*j.v,-.62,.602);
       s.slats=L(s.slats,closed?1.281:.069,1-Math.exp(-7.027*dt));
       const label=press?['起稿 · 素纸','第一版 · 落日','第二版 · 海岸','印样完成 · 归帆'][s.page]:target;
       Trips.status(label,optical?'拖动取景 · Q 切换远近 · F 留影':press?'空格套印 · C 细看 · Q 调光':'C 看细节 · Q 调节百叶 · F 留影')
    };
    s.lens=()=>{
       if(optical){
          const a=at(x,1.619,7.938);
          Trips.camera(a.x,a.y,a.z,PI-r.b.a+s.pan,-.031+s.tilt,62);return
       }
       if(close&&press){
          Trips.gaze(at(-7.138,1.756,6.566),at(-7.138,1.742,4.282+.063*r.mode),50);return
       }
       const h=[.957,1.24,1.167,.946,0,0,.849,.904][r.motif];
       const p=close?at(x+1.192,h+.511,z+.066):at(-3.293,1.623,5.298);
       const q=close?at(x,h,z):at(x-.218,1.242,z+.386);
       const d=q.sub(p);
       Trips.camera(p.x,p.y,p.z,Math.atan2(d.x,-d.z)+s.pan,Math.atan2(d.y,hypot(d.x,d.z))+s.tilt,close?49:63)
    };
    s.free=()=>{const v=active.get(r.id);if(v){v.vanes(.069);v.inkPass(3)}};
    return Trips.begin(s)
 }
 return {root,get,fitted,floors,actions,active,frames,update,directory:()=>sites}
})();
