// Window salons. Local floor at y=0, exterior glass to the left (-X).
// No world registration, activity state, camera or light is allocated here.
const Fitout10=(()=>{
 'use strict';
 const {PI,sin,cos,sqrt,min,max,abs,pow,hypot}=Math,TAU=PI*2;
 const {plain:P,brushed:B,oak:O,wool:W,travertine:S,frameMat:F,softGlass:G,shadedGlass:D,luminous:L}=R8;
 const ivory=0xf0ebdc,paper=0xf7f1de,champagne=0xd2b576,brass=0xa48656,bronze=0x765c40,
   oak=0xb69064,wood=0x83583d,walnut=0x52392e,tin=0xa3a99f,black=0x242825,
   ink=0x122e39,teal=0x357776,jade=0x84a99c,lake=0x305972,linen=0xd4c29e,khaki=0xa99972,
   indigo=0x344963,terra=0xa04d34,clay=0xbe8057,plum=0x65384a,opal=0xffebc3,pine=0x315747;
 const mix=(a,b,t)=>a+(b-a)*t;
 const facePoint=(x,y,z,r,t)=>[x+r*cos(t),y,z+r*sin(t)];
 const rooms=['临窗读书廊','开敞吧台','编织艺廊','乐器角','陶瓷与茶','船木花台','博物展墙','香氛陈列','软包卡座','彩璃画廊','海图长桌','手作工位'];
 const plans=new Map();
 function boxes(theme,upper=false){
   if(!Number.isInteger(theme)||theme<0||theme>=rooms.length)throw new RangeError('Unknown salon '+theme);
   const k=2*theme+(upper?1:0);
   if(plans.has(k))return plans.get(k);
   const H=upper?3.56:4.26,solids=[];
   const block=(x,z,w,d,hi,kind='display',lo=0)=>solids.push(Object.freeze([x,z,w,d,lo,hi,kind]));
   const light=(x,z,w,d,lo)=>block(x,z,w,d,H-.014,'light',lo);
   let action;
   const aim=(label,z,eye,look)=>{action=Object.freeze({label,x:1.85,z,eye:Object.freeze(eye),look:Object.freeze(look)})};
   switch(theme){
    case 0:
     for(const z of [-3.61,0,3.61]){
       block(-.54,z,1.18,1.26,.734,'seat');block(-1.029,z,.293,1.208,1.166,'seat',.527);
       block(.494,z,.742,1.035,.916,'table')
     }
     for(const z of [-1.819,1.819])block(-.551,z,.627,.627,1.876,'lamp');
     aim('坐下翻看插画集',0,[-.319,1.421,.023],[.551,.827,.004]);break;
    case 1:
     block(-.468,0,1.393,8.487,1.099,'counter');
     block(-.515,-.421,.68,1.169,1.829,'equipment',1.099);
     block(-.064,-.944,.183,.198,1.318,'display',1.099);
     for(const z of [-2.242,2.242])block(-.46,z,.741,.704,1.599,'equipment',1.099);
     for(const z of [-3.044,-1.015,1.015,3.044])block(.828,z,.697,.723,.988,'seat');
     light(-.488,0,.725,7.986,2.142);
     aim('坐上吧凳看调饮台',-1.015,[.825,1.591,-1.015],[-.518,1.467,-.417]);break;
    case 2:
     for(const z of [-3.67,0,3.67])block(-.706,z,.852,3.188,2.844,'screen');
     for(const z of [-3.68,3.66])block(.255,z,.917,1.228,.926,'basket');
     light(-.232,0,.274,10.495,2.956);
     aim('细看手织挂毯',.169,[1.269,1.542,.264],[-.645,1.549,0]);break;
    case 3:
     block(-.404,0,1.73,1.967,1.762,'instrument');block(.419,0,.392,1.585,.832,'instrument');
     block(.98,0,.595,1.009,.539,'seat');
     block(-.352,-3.801,.689,1.542,1.956,'instrument');block(-.354,3.761,.914,1.252,2.129,'instrument');
     for(const z of [-3.708,0,3.708])light(-.382,z,.539,1.723,2.495);
     aim('坐到钢琴前看琴键',0,[1.114,1.411,.163],[.166,.849,-.064]);break;
    case 4:
     block(-.383,0,1.258,2.721,1.099,'table');
     for(const z of [-1.855,1.855])block(-.381,z,.821,.693,.342,'seat');
     block(.826,0,.683,.907,.388,'seat');
     for(const z of [-3.821,3.821]){
       block(-.463,z,1.299,1.584,1.908,'display');
       light(-.462,z,.81,.81,2.16)
     }
     aim('坐到茶席前赏青瓷',0,[.865,1.066,.022],[-.354,.529,-.071]);break;
    case 5:
     for(const [z,w,d] of [[0,1.861,4.359],[3.071,1.508,1.862],[-3.071,1.508,1.862],[4.555,.747,1.216],[-4.555,.747,1.216]])
       block(-.173,z,w,d,1.236,'planter');
     for(const z of [-4.941,4.941]){
       block(-.172,z,.181,.183,1.514,'post',1.236);
       light(-.183,z,.507,.506,1.767)
     }
     aim('拍下船头的鹤望兰',3.694,[1.189,1.656,4.049],[-.285,1.428,1.059]);break;
    case 6:
     block(-1.065,0,.374,10.491,2.899,'wall');
     for(const z of [-3.521,3.521])block(-.711,z,.719,2.961,2.473,'display');
     block(-.554,0,1.282,2.936,2.462,'display');
     light(-.527,0,.327,9.628,2.732);
     aim('近看鹦鹉螺化石',-.019,[1.318,1.59,-.116],[-.311,1.558,.011]);break;
    case 7:
     for(const [z,w,d,h] of [[0,1.325,3.174,2.129],[-3.675,1.127,1.23,1.938],[3.675,1.307,1.41,1.94]])
       block(-.316,z,w,d,h);
     for(const z of [-3.668,0,3.668])light(-.327,z,.879,1.589,2.291);
     aim('观察铜制蒸馏器',0,[1.16,1.505,.117],[-.315,1.394,-.547]);break;
    case 8:
     block(-.683,0,1.065,9.672,.587,'seat');
     for(const z of [-3.159,0,3.159])for(const side of [-1,1])block(-.766,z+1.238*side,.38,.457,1.056,'seat',.56);block(-1.087,0,.312,9.754,1.458,'seat',.562);
     for(const z of [-3.159,0,3.159]){
       block(.581,z,1.025,1.025,.997,'table');
       light(.543,z,.807,.807,1.948)
     }
     for(const z of [-4.765,-1.577,1.577,4.765])block(-.654,z,1.148,.206,1.474,'screen');
     aim('坐进丝绒卡座',-.874,[-.471,1.281,-.861],[.528,.924,.537]);break;
    case 9:
     block(-.752,0,.784,3.754,3.162,'screen');
     for(const z of [-3.604,3.604])block(-.62,z,1.024,3.326,2.929,'screen');
     light(.078,0,.46,7.928,2.446);
     aim('拍摄彩璃花窗',.012,[1.294,1.60,.013],[-.776,1.588,0]);break;
    case 10:
     block(-.25,0,1.754,7.151,.988,'table');
     block(-.48,-2.45,1.31,1.881,2.066,'display',.982);
     block(-.494,2.49,1.1,1.66,1.71,'display',.982);
     for(const z of [-4.534,4.534])block(-.43,z,1.114,1.132,1.862,'equipment');
     light(-.28,0,.51,5.79,2.357);
     aim('俯看航海图与分规',0,[1.057,1.714,.026],[-.391,1.004,.064]);break;
    case 11:
     block(-.36,-.401,1.635,5.016,.893,'table');block(-.939,-.401,.435,4.871,2.278,'screen',.875);
     block(-.168,-.171,1.067,1.391,1.567,'display',.889);
     block(.813,-2.396,.698,.691,.779,'seat');
     block(.526,-1.729,.581,.361,1.089,'equipment');
     block(-.464,1.339,.566,1.291,2.071,'lamp',.889);
     for(const z of [-4.257,3.982])block(-.192,z,1.41,1.952,2.137,'equipment');
     light(.042,-.201,.37,3.82,2.363);
     aim('看工匠的建筑模型',-.14,[1.13,1.523,-.21],[-.223,1.129,-.155]);break;
   }
   const data=Object.freeze({solids:Object.freeze(solids),action});plans.set(k,data);return data
 }
 function make(group,theme,upper=false){
   boxes(theme,upper);
   if(!group.name)group.name=rooms[theme];
   const H=upper?3.56:4.26;
   const q=R8.model(group,false),box=q.panel,cyl=q.disc,line=q.pole,face=q.face,pipe=q.pipe;
   let seed=12513+12371*theme;
   const rand=(a=0,b=1)=>mix(a,b,(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const ring=(x,y,z,r,w,c,m=B,n=20,axis='y')=>q.hoop(x,y,z,r,w,c,m,axis,n);
   const ball=(x,y,z,r,c,m=P,h=r,d=r)=>q.bulb(x,y,z,r,h,d,c,m);
   function lathe(x,y,z,profile,c,m=P,n=16){
     const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n);
     q.primitive(g,x,y,z,1,1,1,c,m);g.dispose()
   }
   function capsule(x,y,z,w,h,d,r,c,m=P){
     const corner=(k,l)=>{
       const j=k%16,i=Math.floor(j/4),t=(i+(j%4)/3)*PI*.5;
       const a=i===0||i===3?1:-1,b=i<2?1:-1;
       return [x+a*(w*.5-r)+r*cos(t),y+l,z+b*(d*.5-r)+r*sin(t)]
     };
     for(let i=0;i<16;i++){
       const a=corner(i,-h*.5),b=corner(i+1,-h*.5),u=corner(i,h*.5),v=corner(i+1,h*.5);
       face(a,u,v,b,c,m);
       if(i%2===0){
         face([x,y+h*.5,z],corner(i+2,h*.5),v,u,c,m);
         face([x,y-h*.5,z],a,b,corner(i+2,-h*.5),c,m)
       }
     }
   }
   function feet(x,z,w,d,h,splay=.079,c=wood,m=O,r=.035){
     for(let a of [-1,1])for(let b of [-1,1]){
       const u=x+.5*w*a,v=z+.5*d*b;
       line([u+a*splay,.014,v+b*splay],[u,h,v],r,c,m,8);
       cyl(u+a*splay,.038,v+b*splay,r+.005,.071,brass,B,8)
     }
   }
   function pendant(x,z,bottom,r,c=opal,n=12){
     line([x,H-.043,z],[x,bottom+2*r,z],.008,black,B,6);
     cyl(x,H-.045,z,.082,.058,brass,B,10);
     cyl(x,bottom+2*r,z,.062,.089,brass,B,10);
     lathe(x,bottom,z,[[.001,0],[r*.632,.22*r],[r,r*.824],[r*.963,r*1.374],[r*.657,1.82*r],[.022,2*r]],c,L,n)
   }
   function frame(x,z,w,h,th,c=brass,m=B){
     for(let s of [-1,1]){
       box(x,h*.5,z+s*w*.5,th,h,th,c,m);
       box(x,.041,z+s*w*.5,.692,.08,.281,c,m)
     }
     box(x,h-.032,z,th,.064,w,c,m)
   }
   // Front-facing ornament on a YZ plane. The vertices are shared with
   // bronze reveals and with the corresponding glazed panels.
   function medallion(x,y,z,r,w,c,m,n=40,start=0,end=TAU){
     const p=(t,d)=>[x,y+sin(t)*d,z+cos(t)*d];
     for(let i=0;i<n;i++){
       const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n);
       face(p(a,r),p(b,r),p(b,r-w),p(a,r-w),c,m)
     }
   }
   function leaf(root,tip,w,c,rise=.056){
     const dx=tip[0]-root[0],dz=tip[2]-root[2],d=max(.01,hypot(dx,dz));
     const p=(u,k)=>{
       const a=w*sin(PI*u)*k;
       return [mix(root[0],tip[0],u)-a*dz/d,mix(root[1],tip[1],u)+(rise-.38*abs(a))*sin(PI*u),mix(root[2],tip[2],u)+a*dx/d]
     };
     for(let i=0;i<5;i++)for(let k of [-1,1]){
       const a=i/5,b=(i+1)/5;
       face(p(a,0),p(b,0),p(b,k),p(a,k),c,P)
     }
     line(root,p(.52,0),.0058,0x74904f,P,5)
   }
   function spray(x,y,z,h,r,palette=[0x425f38,0x68844b,0x819658],count=8){
     for(let i=0;i<count;i++){
       const t=i*2.397,w=r*rand(.63,1),head=[x+w*cos(t),y+h*rand(.37,1),z+w*sin(t)];
       leaf([x,y,z],head,w*rand(.14,.25),palette[i%palette.length],h*rand(.096,.19))
     }
   }
   function page(x,y,z,w,d,col,angle=0){
     box(x,y+.029,z,w,.056,d,col,O,0,[0,angle,0]);
     box(x+.007,y+.032,z,w-.024,.042,d+.008,paper,P,0,[0,angle,0]);
     for(let s of [-1,1])box(x-w*.32,y+.062,z+.231*d*s,.058,.006,.018,champagne,B)
   }
   // 01 · Three upholstered reading chairs, brass task lights and small
   // cantilever tables. The middle volume is open to a botanical plate.
   function library(){
     for(let j=-1;j<=1;j++){
       const z=j*3.61,c=[0x426c85,0x7f9f9b,0x435968][j+1];
       feet(-.54,z,.707,.778,.297,.089,walnut,O,.034);
       capsule(-.54,.286,z,.921,.171,1.046,.19,walnut,O);
       box(-.513,.421,z,.859,.209,.937,c,W,.088);
       box(-.997,.757,z,.228,.805,1.084,c,W,.109,[0,0,.132]);
       box(-.826,.693,z,.192,.433,.693,ivory,W,.089,[.071,0,.172]);
       for(let i of [-1,1]){
         const v=z+i*.528;
         pipe([[-1.05,.97,v],[-.931,.711,v],[-.702,.611,v],[-.184,.598,v],[-.093,.533,v]],
             .067,c,W,7,14);
         line([-.116,.342,v],[-.112,.567,v],.024,brass,B,8);
         line([-.955,.341,v],[-.112,.341,v],.037,wood,O,8);
         for(let k=0;k<4;k++)box(-.724,.657,z+i*(.157+.039*k),.012,.237,.012,k%2?brass:c,W,0,[0,0,.164])
       }
       capsule(.541,.033,z,.56,.064,.654,.142,bronze,B);
       line([.731,.063,z],[.731,.733,z],.033,brass,B,10);
       capsule(.489,.754,z,.728,.064,.978,.116,oak,O);
       capsule(.488,.779,z,.673,.023,.888,.081,walnut,O);
       if(!j){
         box(.484,.809,z,.507,.036,.664,teal,O);
         for(let k of [-1,1]){
           const p=(u,v,lift=0)=>[.484+u,.849+.009*cos(v*PI)+.011*sin(v*PI)+lift,z+k*(.012+.306*v)];
           for(let i=0;i<6;i++)face(p(-.231,i/6),p(.231,i/6),p(.231,(i+1)/6),p(-.231,(i+1)/6),paper,P);
           if(k===1)for(let i=0;i<12;i++){
             const a=-.176+.031*i,b=i===0?.015:.005;
             for(let j=0;j<(i%5===0?3:5);j++){
               const u=j/6+.086,v=u+.153;
               face(p(a,u,.003),p(a+b,u,.003),p(a+b,v,.003),p(a,v,.003),i?bronze:ink,P)
             }
           }else{
             for(let i=0;i<7;i++){
               const v=.502+.249*(i%2?1:-1),u=i*.043-.103;
               leaf(p(u,.488,.008),p(u-.071,v,.011),.021,i%2?pine:teal,.005)
             }
             line(p(.174,.493,.013),p(-.176,.492,.007),.004,teal,P,5);
             for(let j=0;j<4;j++)ball(...p(.043-.043*j,.467+.092*sin(j*2),.023),.021,terra,P,.004,.025)
           }
         }
         box(.502,.864,z,.598,.003,.013,terra,W)
       }else{
         page(.5,.793,z-.054,.501,.348,j<0?ink:teal,.12);
         page(.466,.854,z-.097,.405,.312,j<0?terra:linen,-.166);
         cyl(.531,.811,z+.293,.104,.022,linen,S,14);
         lathe(.531,.821,z+.293,[[.066,0],[.072,.144],[.067,.147],[.063,.041]],ivory,P,14);
         cyl(.531,.948,z+.293,.066,.009,wood,P,14)
       }
     }
     for(let s of [-1,1]){
       const z=s*1.819;
       cyl(-.551,.036,z,.282,.072,walnut,O,26);
       cyl(-.551,.078,z,.246,.016,champagne,B,22);
       line([-.551,.063,z],[-.551,1.845,z],.024,brass,B,10);
       lathe(-.551,1.209,z,[[.119,0],[.221,.064],[.292,.153],[.282,.314],[.154,.567],[.092,.619]],opal,L,20);
       for(let k=0;k<10;k++){
         const t=k*TAU/10;
         pipe([[.119,0],[.293,.157],[.279,.319],[.093,.624]].map(([r,y])=>facePoint(-.551,1.209+y,z,r,t)),.0065,brass,B,5,8)
       }
       cyl(-.551,1.84,z,.092,.045,bronze,B,16)
     }
   }
   // 02 · Fluted zinc bar with a continuous honey-coloured stone ledge,
   // cork coasters, a dual tap, a Boston shaker and a pair of coupes.
   function bar(){
     capsule(-.46,.488,0,1.092,.976,8.109,.486,ink,O);
     capsule(-.46,.093,0,1.117,.152,8.163,.501,brass,B);
     capsule(-.46,.962,0,1.159,.031,8.186,.504,opal,L);
     capsule(-.46,1.036,0,1.353,.106,8.418,.611,linen,S);
     capsule(-.46,.98,0,1.271,.036,8.36,.574,bronze,B);
     for(let i=-32;i<=32;i++)box(.097,.546,i*.109,.044,.766,.038,i%4?0x264344:bronze,i%4?O:B);
     line([.242,.237,-3.247],[.242,.237,3.247],.017,champagne,B,8);
     for(let z of [-3.044,-1.015,1.015,3.044]){
       line([.098,.233,z],[.245,.234,z],.023,brass,B,8);
       lathe(.828,0,z,[[.021,.002],[.316,.002],[.331,.023],[.279,.066],[.068,.124],[.041,.595],[.22,.643],[.002,.643]],bronze,B,18);
       ring(.828,.243,z,.218,.018,champagne,B,16);
       for(let i of [-1,1])line([.828,.25,z],[.828,.245,z+.222*i],.018,brass,B,7);
       lathe(.828,.641,z,[[.007,0],[.298,0],[.338,.043],[.323,.104],[.266,.131],[.002,.138]],0x994629,W,22);
       ring(.828,.711,z,.332,.008,linen,W,20);
       for(let i of [-1,1])line([1.074,.703,z+i*.132],[1.115,.921,z+i*.132],.017,brass,B,7);
       box(1.123,.921,z,.117,.132,.436,0x833e29,W,.051);
       cyl(-.049,1.099,z,.108,.016,clay,O,14)
     }
     const x=-.518,z=-.417;
     for(let y of [1.172,1.261,1.579])cyl(x,y,z,.099,.022,bronze,B,17);
     lathe(-.064,1.116,-.944,[[0,0],[.067,0],[.072,.177],[.079,.181],[.069,.19],[.058,.014]],ivory,G,20);
     cyl(-.064,1.189,-.944,.062,.123,0xc88245,D,16);
     for(let i=0;i<4;i++)box(-.064+.026*cos(i*1.67),1.242+.018*sin(i*3),-.943+.03*sin(i*1.67),.041,.041,.041,ivory,G,0,[.09*i,.19*i,.08*i]);
     cyl(x,1.126,z,.159,.074,brass,B,20);cyl(x,1.412,z,.083,.534,champagne,B,18);
     line([x,1.647,z-.352],[x,1.647,z+.352],.051,brass,B,12);
     for(let s of [-1,1]){
       const v=z+s*.284;
       pipe([[x,1.646,v],[-.364,1.643,v],[-.279,1.556,v],[-.28,1.479,v]],.031,brass,B,9,11);
       line([-.384,1.627,v],[-.347,1.774,v],.022,black,B,8);
       ball(-.345,1.776,v,.036,wood,O);
       cyl(-.281,1.483,v,.044,.042,black,B,12);cyl(-.281,1.467,v,.037,.019,tin,B,12);
       line([-.47,1.649,v],[-.412,1.649,v],.056,champagne,B,13);
       line([-.341,1.706,v],[-.322,1.806,v],.029,walnut,O,10);
       box(-.265,1.111,v,.268,.026,.297,tin,B);
       for(let i=-3;i<=3;i++)box(-.267,1.126,v+.033*i,.234,.006,.011,black,B)
     }
     for(let i of [-1,1]){
       const k=i*2.242;
       cyl(-.49,1.107,k,.394,.033,bronze,B,24);
       lathe(-.57,1.124,k-.105,[[.092,0],[.122,.312],[.136,.326],[.097,.383],[.058,.397],[.061,.466],[0,.466]],tin,B,18);
       lathe(-.316,1.124,k+.123,[[0,.001],[.077,0],[.007,.018],[.007,.151],[.053,.162],[.111,.194],[.126,.23]],ivory,G,17);
       cyl(-.316,1.329,k+.123,.106,.018,0xd4974f,D,16);
       for(let j=0;j<2;j++)ball(-.664+.103*j,1.178,k+.167,.061,j?0xa4ad4c:0xe8a135,P)
     }
     for(let v of [-.164,-.805]){
       line([v,2.774,-3.886],[v,2.774,3.886],.032,brass,B,9);
       for(let z of [-3.634,0,3.634])line([v,2.768,z],[v,H-.024,z],.013,black,B,6)
     }
     for(let i=-3;i<=3;i++){
       const z=i*1.114;
       line([-.805,2.774,z],[-.164,2.774,z],.023,brass,B,7);
       cyl(-.485,2.567,z,.151,.423,bronze,B,16);cyl(-.485,2.294,z,.122,.239,opal,L,16);
       cyl(-.485,2.178,z,.128,.025,champagne,B,16)
     }
   }
   // 03 · Slender bentwood looms. Warp, stepped colour fields, knotted
   // cords and individual twisted fringes are all modelled, not printed.
   function loom(){
     for(let j=-1;j<=1;j++){
       const z=j*3.67,x=-.706;
       frame(x,z,3.026,2.823,.122,wood,O);
       for(let y of [.413,2.539]){
         line([x,y,z-1.542],[x,y,z+1.542],.061,oak,O,12);
         for(let k of [-1,1])line([x,y,z+k*1.496],[x,y,z+k*1.568],.082,brass,B,13)
       }
       const palette=j<0?[linen,terra,walnut,clay,ivory]:j?[khaki,oak,pine,teal,jade]:[ivory,linen,indigo,lake,terra];
       const at=(a,b)=>[x+.091*cos(PI*(a-.5))+.013*sin(16*PI*a),.632+1.821*b,z+2.567*(a-.5)];
       for(let i=0;i<24;i++){
         const a=i/24,b=(i+1)/24;
         for(let k=0;k<14;k++){
           const side=abs(11.5-i),l=j===0?abs(side-5)+abs(k-7)*.719:j>0?(k+Math.floor(side*.57))%7:abs(k-6)-side*.28;
           const id=j===0?l<1.51?4:l<3.32?2:l<4.12?3:l<6?1:0:
             j>0?l<1?4:l<2?2:l<4?3:l<5?1:0:l<0?4:l<.821?2:l<2.42?3:l<3.241?1:0;
           face(at(a,k/14),at(a,(k+1)/14),at(b,(k+1)/14),at(b,k/14),palette[id],W)
         }
         const v=z+2.567*(a-.5),u=at(a,0)[0];
         line([u+.008,.612,v],[u+.008,2.474,v],.0083,i%3?linen:ivory,W,5);
         line([u,2.459,v],[x,2.527,v],.017,linen,W,6);
         const d=.142+.161*cos(PI*2*a)**2;
         for(let s of [-1,1]){
           const p=[u+.036,.62,v],q=[u+.019,.516,v+.043*s];
           line(p,q,.012,linen,W,5);
           line(q,[x+.127,.512-d,v+.036*s],.012,j?linen:ivory,W,5)
         }
       }
       if(j){
         lathe(.211,0,z,[[.282,.01],[.398,.38],[.382,.475],[.331,.492],[.319,.333]],oak,O,23);
         for(let k=1;k<=6;k++)ring(.211,.063*k,z,.291+.0172*k,.013,k%2?wood:linen,W,16);
         for(let k=0;k<5;k++){
           const p=facePoint(.211,.468,z,.212,k*TAU/5);
           lathe(...p,[[.077,0],[.099,.021],[.077,.227],[.091,.242],[.033,.264],[.028,.025]],palette[k],W,12)
         }
       }
     }
     box(-.222,3.039,0,.085,.093,10.327,brass,B);
     box(-.232,2.982,0,.065,.029,10.275,opal,L);
     for(let z of [-5,-1.8,1.8,5])line([-.222,3.02,z],[-.222,H-.024,z],.012,bronze,B,6)
   }
   // 04 · Baby grand. The raised lid follows the asymmetrical case.
   // The keyboard, brass frame, pedals and bass bridge share its datum.
   function instrument(){
     const lacquer=0x172224;
     const contour=[[.304,-.862],[-.732,-.862],[-1.015,-.832],[-1.177,-.739],[-1.231,-.569],
       [-1.231,-.334],[-1.154,-.095],[-.969,.014],[-.678,.086],[-.494,.157],[-.366,.338],
       [-.321,.644],[-.253,.798],[-.121,.87],[.307,.87]];
     const lid=(p,h)=>[p[0],1.057+(.87-p[1])*.368+h,p[1]];
     for(let i=1;i<contour.length;i++){
       const a=contour[i-1],b=contour[i],p=(v,y)=>[v[0],y,v[1]];
       face(p(a,.677),p(b,.677),p(b,1.017),p(a,1.017),lacquer,B);
       face(p(a,.986),p(b,.986),p(b,.999),p(a,.999),brass,B);
       face(lid(a,0),lid(b,0),lid(b,.051),lid(a,.051),lacquer,B);
       // The straight keyboard-side edge is also the lid hinge line.
       const z0=[.304,a[1]],z1=[.304,b[1]];
       if(abs(a[1]-b[1])>.0001){
         face(p(a,.901),p(b,.901),p(z1,.901),p(z0,.901),oak,O);
         face(lid(a,.05),lid(b,.05),lid(z1,.05),lid(z0,.05),lacquer,B);
         face(lid(z0,0),lid(z1,0),lid(b,0),lid(a,0),walnut,O)
       }
       line(p(a,1.016),p(b,1.016),.013,champagne,B,6)
     }
     line([-.048,.933,-.694],[-.16,1.645,-.761],.017,black,B,7);
     line([.307,1.047,.871],[.307,1.694,-.863],.029,lacquer,B,8);
     box(.383,.699,0,.418,.077,1.748,lacquer,B);
     box(.273,.849,0,.069,.19,1.711,lacquer,B);
     box(.312,.872,0,.011,.01,1.615,champagne,B);
     for(let i=0;i<52;i++){
       const z=(i-25.5)*.0289;
       box(.439,.751,z,.267,.047,.0275,ivory,P);
       if(i<51&&![1,4].includes(i%7))box(.393,.786,z+.0144,.148,.033,.015,lacquer,P);
       const l=i/51;
       line([.22,.91,z],[mix(-1.069,-.258,l*l),.91,z+.031],.0022,champagne,B,4)
     }
     for(const z of [-.811,-.257,.254,.821]){
       line([.212,.964,z],[z<0?-.91:-.242,.968,z],.017,brass,B,7)
     }
     for(let [x,z] of [[-.942,-.446],[.247,-.723],[.247,.711]]){
       lathe(x,.049,z,[[.034,0],[.055,.066],[.072,.49],[.106,.53],[.106,.653]],lacquer,B,10);
       cyl(x,.043,z,.049,.081,brass,B,11)
     }
     for(let s of [-1,1])line([.127,.691,s*.112],[.181,.106,s*.104],.025,walnut,O,7);
     box(.201,.092,0,.154,.085,.306,lacquer,B);
     for(let z of [-.077,0,.077])box(.297,.082,z,.169,.026,.039,champagne,B);
     feet(.967,0,.36,.71,.416,.046,black,O);
     box(.958,.463,0,.535,.125,.885,walnut,W,.052);
     for(let z of [-.233,0,.233])for(let x of [.842,1.075])cyl(x,.526,z,.014,.004,bronze,B,8);
     // Standing harp in the southern bay, a bowed instrument opposite.
     const A=(y,v)=>[-.352,y,-3.801+v];
     capsule(-.362,.073,-3.801,.569,.133,1.43,.218,walnut,O);
     line(A(.077,-.566),A(1.831,-.566),.081,oak,O,12);
     line(A(.166,.558),A(1.337,.155),.116,wood,O,14);
     line(A(.162,-.577),A(.162,.576),.05,brass,B,10);
     const crown=t=>A(1.761-.434*t+.081*sin(2*PI*t),-.575+.845*t);
     pipe(Array.from({length:13},(_,i)=>crown(i/12)),.069,brass,B,10,18);
     for(let i=1;i<26;i++){
       const a=crown(i/26),b=A(.201+i*.043,.47-i*.011);
       line(a,b,.0038,i%7?linen:terra,W,4);ball(...a,.025,champagne,B)
     }
     cyl(-.353,.058,3.759,.411,.106,walnut,O,21);
     const bass=(x,y,z)=>[-.358+x,y,3.761+z];
     const profile=[[.21,.057],[.273,.272],[.422,.347],[.562,.332],[.658,.205],[.767,.163],
       [.838,.211],[.943,.257],[1.031,.245],[1.164,.117],[1.221,.058]];
     for(let j=1;j<profile.length;j++){
       const [y,w]=profile[j-1],[h,d]=profile[j];
       for(let k of [-1,1]){
         const a=bass(.092,y,w*k),b=bass(.092,h,d*k);
         face(a,b,bass(-.104,h,d*k),bass(-.104,y,w*k),walnut,O);
         face(a,b,bass(.138,h,0),bass(.138,y,0),0xad5528,O);
         face(bass(-.104,y,w*k),bass(-.104,h,d*k),bass(-.116,h,0),bass(-.116,y,0),wood,O);
         line(a,b,.008,champagne,B,5)
       }
     }
     line(bass(0,.111,0),bass(0,2.066,0),.041,wood,O,10);
     line(bass(.16,.843,0),bass(.088,1.98,0),.039,black,O,9);
     box(-.208,.633,3.761,.091,.037,.246,ivory,O);
     for(let k of [-1,1]){
       pipe([bass(.137,.573,k*.118),bass(.148,.647,k*.138),bass(.144,.746,k*.106)],.012,black,P,6,7);
       for(let j=0;j<2;j++){
         line(bass(.062,1.818+j*.11,0),bass(.051,1.822+j*.124,k*.108),.011,black,B,6);
         line(bass(.151,.343,k*(.011+.021*j)),bass(.137,1.957,k*(.011+.021*j)),.003,champagne,B,4)
       }
     }
     ball(...bass(.016,2.014,0),.067,oak,O);
     for(let z of [-3.708,0,3.708]){
       box(-.382,2.603,z,.332,.106,1.502,lacquer,B);
       box(-.382,2.542,z,.26,.024,1.398,opal,L);
       for(let s of [-1,1])line([-.382,2.65,z+s*.587],[-.382,H-.034,z+s*.587],.009,brass,B,6)
     }
   }
   // 05 · Celadon gallery. Weighted clay foot rings, unglazed lips, lids
   // with knobs, and a bamboo handle over the darker tea kettle.
   function porcelain(){
     const blue=0x5e9290;
     for(let j of [-1,1]){
       const z=j*3.821;
       capsule(-.464,.312,z,1.271,.624,1.478,.159,j>0?0x676a5e:0xc2b49e,S);
       capsule(-.464,.651,z,1.29,.061,1.502,.149,walnut,O);
       capsule(-.464,.686,z,1.251,.016,1.47,.134,brass,B);
       const x=-.497;
       if(j<0){
         lathe(x,.697,z,[[.212,0],[.247,.034],[.279,.211],[.376,.499],[.371,.623],[.295,.771],[.141,.83],[.116,1.047],[.159,1.089],[.151,1.108],[.131,1.084],[.089,1.015],[.083,.733]],blue,P,34);
         for(let k=0;k<4;k++)ring(x,1.19+.031*k,z,.375,.007,k%2?linen:champagne,B,26);
         ring(x,1.798,z,.144,.012,brass,B,28)
       }else{
         lathe(x,.697,z,[[.252,0],[.303,.04],[.422,.215],[.458,.392],[.43,.541],[.351,.662],[.279,.692],[.273,.756],[.258,.771],[.247,.728]],ivory,P,36);
         for(let k=0;k<17;k++){
           const t=k*TAU/17;
           const p=(r,y,u)=>facePoint(x,.697+y,z,r,t+u);
           pipe([p(.314,.041,0),p(.43,.247,.07),p(.462,.397,.124),p(.419,.56,.147),p(.313,.677,.18)],.013,teal,P,7,12)
         }
         lathe(x,1.46,z,[[.281,0],[.246,.07],[.044,.106],[.065,.16],[0,.191]],jade,P,28)
       }
       lathe(x,2.216,z,[[.152,0],[.331,.061],[.367,.371],[.287,.668],[.144,.716]],opal,L,26);
       for(let i=0;i<8;i++)ring(x,2.293+i*.071,z,.365-.05*((i-3)/4)**2,.006,oak,O,16);
       line([x,2.851,z],[x,H-.027,z],.013,black,B,7)
     }
     for(let s of [-1,1]){
       box(-.383,.186,s*.91,1.035,.359,.12,walnut,O);
       box(-.378,.179,1.855*s,.776,.258,.627,linen,W,.112);
       capsule(-.383,.038,1.855*s,.684,.071,.541,.114,wood,O)
     }
     box(.824,.227,0,.623,.289,.849,0x738c72,W,.123);
     capsule(.826,.061,0,.559,.113,.719,.127,wood,O);
     capsule(-.383,.389,0,1.235,.106,2.689,.093,0x644634,O);
     box(-.345,.454,-.007,1.106,.024,.595,jade,W);
     for(let j=-8;j<=8;j++)box(-.381,.462,.698+.036*j,.791,.04,.019,oak,O);
     lathe(-.411,.482,.678,[[.14,0],[.197,.076],[.193,.174],[.109,.249],[.085,.264]],0x3d3731,F,22);
     pipe([[-.414,.604,.542],[-.431,.628,.439],[-.432,.719,.37]],.041,bronze,P,9,9);
     lathe(-.411,.743,.678,[[.124,0],[.02,.031],[.036,.072],[.001,.082]],wood,O,16);
     pipe(Array.from({length:17},(_,j)=>[-.411+.168*cos(PI*j/16),.657+.304*sin(PI*j/16),.678]),.019,oak,O,7,18);
     for(let [x,z] of [[-.721,-.169],[-.167,-.166],[-.721,.149],[-.167,.149]]){
       cyl(x,.48,z,.091,.018,walnut,O,14);
       lathe(x,.489,z,[[.044,0],[.053,.013],[.071,.061],[.073,.086],[.065,.088],[.058,.043]],ivory,P,16);
       cyl(x,.549,z,.06,.009,0x975024,P,16)
     }
     lathe(-.511,.443,-.897,[[.074,0],[.112,.103],[.073,.173],[.064,.197]],jade,P,19);
     spray(-.511,.626,-.897,.459,.251,[0x405332,0x738461,0x8e9846],7)
   }
   // 06 · Dry-docked clinker boat. The strakes share a swept sheer line.
   // The foliage starts below that line, in the existing planting bed.
   function garden(){
     const hull=(t,h,s,r=0)=>{
       const spread=pow(max(.001,1-t*t),.709);
       return [-.173+s*((.13+.734*pow(h,.638))*spread+r),.214+.767*h+.233*t*t*(.44+.56*h),5.061*t]
     };
     for(let i=0;i<32;i++){
       const a=i/16-1,b=(i+1)/16-1;
       for(let s of [-1,1]){
         for(let j=0;j<6;j++){
           const u=j/6,v=(j+1)/6,dy=j===5?.019:.011;
           face(hull(a,u,s),hull(b,u,s),hull(b,v,s,dy),hull(a,v,s,dy),
              [0x7c4b2e,0x8d5833,0x885738,0xae7444,0x3d645e,0x476f6b][j],O);
           if(j>=4)line(hull(a,v,s,dy),hull(b,v,s,dy),j===5?.032:.012,j===5?oak:walnut,O,7);
           else face(hull(a,v,s,dy),hull(b,v,s,dy),hull(b,v,s),hull(a,v,s),walnut,O)
         }
         if(i%2===0){
           line(hull(a,.096,s),hull(a,.935,s,-.072),.044,walnut,O,6);
           line(hull(a,.872,s,.014),hull(a,.872,s,.032),.021,champagne,B,6)
         }
       }
       face(hull(a,.823,-1),hull(b,.823,-1),hull(b,.823,1),hull(a,.823,1),0x38352a,F);
       face(hull(a,0,-1),hull(b,0,-1),hull(b,0,1),hull(a,0,1),walnut,O)
     }
     for(let s of [-1,1]){
       for(let t of [.39,.706]){
         const z=t*5.061*s;
         box(-.172,.078,z,t>.55?1.104:1.453,.156,.226,walnut,O);
         for(let j of [-1,1]){
           const a=hull(t*s,.412,j);
           line([a[0],.112,z],a,.073,wood,O,8)
         }
       }
       const z=4.961*s;
       line([-.172,.533,z],[-.172,1.492,z],.061,wood,O,10);
       for(let i=0;i<5;i++)ring(-.172,1.292+.031*i,z,.077,.015,linen,W,12);
       cyl(-.173,1.91,z,.165,.221,opal,L,14);
       for(let y of [1.791,2.012])cyl(-.173,y,z,.206,.039,bronze,B,14);
       lathe(-.173,2.018,z,[[.213,0],[.08,.091],[.058,.143]],wood,B,14);
       line([-.173,2.145,z],[-.173,H-.017,z],.011,ink,B,6)
     }
     // Low ground cover hides bare potting soil between the taller leaves.
     for(let i=0;i<123;i++){
       const t=rand(-.912,.912),x=-.173+rand(-.535,.535)*(1-t*t),z=5.061*t,y=.851+.24*t*t;
       const r=rand(.092,.201),c=[0x416142,0x526e3b,0x79924c,0x8d9d54][i%4];
       for(let j=0;j<4;j++){
         const a=1.571*j+2.375*i,p=facePoint(x,y+.082,z,r,a),q=facePoint(x,y+.096,z,.577*r,a+.541);
         const b=facePoint(x,y+.082,z,.417*r,a-.685);
         face([x,y,z],q,p,b,c,P)
       }
     }
     for(let i=-6;i<=6;i++){
       const f=i/6,x=-.173+.119*sin(i*1.714),z=i*.692,y=.791+.135*f*f;
       spray(x,y,z,.724+.374*cos(1.812*i),.514-.11*abs(f),[0x204e34,0x468063,0x587950,0x88933d],9);
       if(i%2===0){
         const p=[x+.178,y+rand(.913,1.266),z+.056];
         line([x,y,z],p,.014,pine,P,6);
         leaf(p,[p[0]-.044,p[1]+.038,p[2]-.419],.069,0x764432,.012);
         for(let k=1;k<5;k++){
           const a=[p[0]+.008*k,p[1]+.217+.028*k,p[2]-.093*k];
           leaf(p,a,.033,k>1?0xe27327:0x48476d,.039)
         }
       }
     }
   }
   // 07 · Natural-history triptych. A spiral of ribbed shell chambers,
   // a skeletal fish and a branching sea fan sit in three recessed mounts.
   function museum(){
     capsule(-1.077,1.402,0,.327,2.794,10.288,.11,0x173d44,O);
     for(let k of [-1,1])box(-.926,1.428,k*5.146,.102,2.853,.104,brass,B);
     for(let j of [-1,0,1]){
       const z=j*3.521;
       box(-.871,1.472,z,.149,2.416,2.853,j?0x647a72:0x333a38,W);
       for(let s of [-1,1]){
         box(-.765,1.472,z+s*1.397,.098,2.414,.048,champagne,B);
         box(-.765,1.472+s*1.188,z,.096,.048,2.802,champagne,B)
       }
       box(-.591,2.807,z,.18,.123,2.762,bronze,B);
       box(-.592,2.748,z,.147,.03,2.686,opal,L);
       for(let k of [-1,1])line([-.591,2.839,z+k*1.133],[-.591,H-.021,z+k*1.133],.012,black,B,7);
       const x=j?-.43:.007;
       box(x,.571,z,.071,.309,.982,walnut,O);
       box(x+.041,.574,z,.019,.252,.923,brass,B);
       for(let i=0;i<4;i++)box(x+.055,.637-.044*i,z-.066,.006,.009,.661-.091*(i%2),ink,P);
       if(j)box(-.524,1.473,z,.027,2.241,2.641,jade,G)
     }
     capsule(-.54,.283,0,1.207,.557,2.997,.161,0x726354,S);
     capsule(-.54,.577,0,1.238,.055,3.02,.163,oak,O);
     for(let s of [-1,1])line([-.385,.603,s*.391],[-.385,1.312,s*.298],.022,brass,B,8);
     const shell=(t,k)=>{
       const a=.17*PI-(1-t)*TAU*3.087,r=.813*pow(2.184,-3.087*(1-t));
       const d=r*(1+.392*sin(k));
       return [-.416+.311*r*cos(k),1.564+d*sin(a),-.155+d*cos(a)]
     };
     for(let j=0;j<114;j++){
       const a=sqrt(j/114),b=sqrt((j+1)/114);
       for(let i=0;i<11;i++){
         const u=i*TAU/11,v=(i+1)*TAU/11;
         face(shell(a,u),shell(a,v),shell(b,v),shell(b,u),j%5===0?0x835e42:j%5===1?0xbb966c:0xdfcb9e,S);
         if(j>51&&j%3===0)line(shell(a,u),shell(a,v),.004+j*.000083,0xe8d5af,S,5)
       }
     }
     for(let i=0;i<11;i++){
       const u=i*TAU/11,v=(i+1)*TAU/11,p=shell(1,u),r=shell(1,v);
       const inside=t=>{const a=shell(1,t),b=shell(.979,t+PI);return a.map((x,k)=>mix(x,b[k],.14))};
       face(p,r,inside(v),inside(u),linen,S);
       face(inside(u),inside(v),shell(.976,v),shell(.976,u),walnut,S)
     }
     const fish=(u,v)=>[-.667,1.589+v+.101*sin(u*2.233),-3.521+u];
     for(let j=-10;j<10;j++){
       const t=j*.085;
       line(fish(t,0),fish(t+.085,0),.022,ivory,S,7);
       for(let k of [-1,1]){
         const h=.363*k*sqrt(max(.001,1-(j/11)**2));
         pipe([fish(t,.014*k),fish(t+.051,h*.535),fish(t+.173,h)],.009,linen,S,5,5)
       }
     }
     for(let k of [-1,1])for(let i=0;i<6;i++)line(fish(.801,0),fish(1.224,.066*k*i),.009,ivory,S,5);
     medallion(-.658,1.513,-4.473,.171,.068,ivory,S,24);
     const coral=(p,angle,len,n)=>{
       const end=[-.659,p[1]+len*cos(angle),p[2]+len*sin(angle)];
       line(p,end,.008+.006*n,n>=3?terra:0xdd8759,P,6);
       if(n>0)for(let k of [-1,1])coral(end,angle*.766+k*rand(.287,.676),len*rand(.582,.805),n-1)
     };
     for(let j=-1;j<=1;j++)coral([-.665,.823,3.521],j*.621,.406,4)
   }
   // 08 · A copper alembic and coil, with botanical specimens under glass.
   function perfume(){
     const pink=0xc98f7a,peach=0xe1c1b2,copper=0xb57246;
     for(let j=-1;j<=1;j++){
       const z=j*3.674;
       if(j){
         lathe(-.316,0,z,[[.423,.01],[.494,.027],[.482,.104],[.344,.196],[.338,.814],[.512,.891],[.544,.947],[0,.947]],j<0?plum:pink,S,30);
         for(let k=0;k<18;k++){
           const t=TAU*k/18;
           line(facePoint(-.316,.196,z,.342,t),facePoint(-.316,.792,z,.342,t),.012,brass,B,6)
         }
         cyl(-.316,.96,z,.508,.046,champagne,B,22);
         lathe(-.316,.986,z,[[.415,0],[.379,.068],[.369,.556],[.342,.668],[.247,.769],[.116,.829],[0,.851]],ivory,G,26);
         ring(-.316,1.024,z,.386,.021,copper,B,25);
         ball(-.316,1.865,z,.041,champagne,B);
         lathe(-.316,.986,z,[[.092,0],[.141,.089],[.14,.151],[.051,.209],[.043,.301]],j<0?jade:linen,P,20);
         for(let k=0;k<8;k++){
           const t=k*2.39,p=facePoint(-.316,1.26,z,.022,t),v=facePoint(-.316,1.487+.179*sin(7*t),z,.221,t);
           line(p,v,.0041,pine,P,5);
           if(j<0)for(let b=0;b<7;b++)ball(v[0]+.012*cos(5*b),v[1]+.012*b,v[2]+.012*sin(5*b),.017,b%2?plum:0x987299,W);
           else leaf(p,v,.031,k%2?pine:0x78905f,.097)
         }
       }
       for(let k of [-1,1])pendant(-.324+.133*k,z+.398*k,2.384+.153*sin(j+k),.149,k<0?opal:0xffddd0)
     }
     capsule(-.316,.454,0,1.241,.902,3.091,.468,0x804f58,S);
     capsule(-.316,.087,0,1.31,.157,3.147,.529,brass,B);
     capsule(-.316,.942,0,1.311,.098,3.149,.478,peach,S);
     const x=-.325;
     cyl(x,1.036,-.547,.323,.092,walnut,O,24);
     lathe(x,1.079,-.547,[[.204,0],[.286,.063],[.337,.194],[.318,.369],[.228,.436],[.229,.501],[.083,.641],[.044,.761]],copper,B,29);
     ring(x,1.493,-.547,.255,.019,champagne,B,26);
     for(let y of [1.608,1.756,1.839,1.923])cyl(x,y,-.547,y<1.65?.197:.058,.022,brass,B,16);
     // Brass thermometer with radial ticks, clear of the sight glass.
     line([-.114,1.378,-.547],[.047,1.378,-.547],.078,bronze,B,17);
     line([.043,1.378,-.547],[.054,1.378,-.547],.096,ivory,P,19);
     ring(.057,1.378,-.547,.098,.009,champagne,B,21,'x');
     for(let j=0;j<16;j++){
       const a=-.61+4.38*j/15;
       line([.06,1.378+.067*sin(a),-.547+.067*cos(a)],[.06,1.378+.085*sin(a),-.547+.085*cos(a)],.0027,ink,P,4)
     }
     line([.063,1.378,-.547],[.063,1.419,-.584],.004,terra,P,6);
     cyl(-.279,1.033,-1.179,.134,.059,brass,B,15);
     lathe(-.279,1.061,-1.179,[[.089,0],[.104,.157],[.082,.218],[.023,.235],[.024,.304]],0x784c29,D,16);
     cyl(-.279,1.379,-1.179,.037,.057,walnut,O,12);
     for(let s of [-1,1])pipe([[x,1.178,-.547+.285*s],[x,1.217,-.547+.424*s],[x,1.424,-.547+.376*s],[x,1.437,-.547+.258*s]],.017,brass,B,7,13);
     pipe([[x,1.776,-.547],[x,2.016,-.547],[x,2.089,-.353],[x,1.961,.356],[x,1.866,.611]],.031,copper,B,8,17);
     const coil=Array.from({length:96},(_,i)=>facePoint(x,1.872-i*.0056,.376,.23,PI/2+TAU*5*i/95));
     pipe(coil,.018,copper,B,7,102);
     lathe(x,1.183,.383,[[.219,0],[.272,.046],[.273,.651],[.264,.666]],0xdddfdb,G,24);
     cyl(x,1.18,.381,.298,.084,bronze,B,18);
     for(let k of [-1,1])line([x,1.001,.384+.227*k],[x,1.187,.384+.227*k],.021,brass,B,7);
     pipe([coil[95],[x,1.366,.847],[x,1.309,1.091]],.019,copper,B,8,11);
     lathe(x,.995,1.081,[[.063,0],[.124,.076],[.119,.157],[.042,.196],[.042,.294],[.032,.295]],0x8da294,D,18);
     cyl(x,1.088,1.081,.099,.109,0xc89e46,D,18)
   }
   // 09 · Padded full-height booth ends, individual vertical bolsters and
   // suspended opaline fins over three champagne-coloured tulip tables.
   function booths(){
     const wine=0x793440,oxblood=0x552b32,pearl=0xe8dbc3;
     capsule(-.694,.171,0,.956,.339,9.482,.137,walnut,O);
     capsule(-.682,.128,0,.989,.028,9.497,.137,champagne,B);
     box(-1.136,.819,0,.139,1.171,9.584,oxblood,W);
     for(let k of [-3,-1,1,3]){
       const z=k*1.582;
       box(-.668,.721,z,1.074,1.417,.188,wine,W,.089);
       line([-1.148,1.434,z],[-.237,1.434,z],.017,champagne,B,8);
       line([-.148,.214,z],[-.148,1.343,z],.011,champagne,B,7)
     }
     for(let j=-1;j<=1;j++){
       const z=j*3.159;
       for(let i=0;i<12;i++){
         const t=z+(i-5.5)*.246;
         lathe(-1.039,.494,t,[[.098,.002],[.122,.061],[.122,.806],[.114,.875],[.066,.919],[.001,.92]],i%2?wine:0x77343d,W,10)
       }
       for(let i of [-1,1]){
         box(-.581,.457,z+.721*i,.839,.222,1.43,wine,W,.093);
         line([-.169,.509,z+i*.061],[-.169,.509,z+i*1.356],.008,pearl,W,6);
         box(-.762,.774,z+1.238*i,.324,.446,.404,i<0?0xb48a67:0xb7aa85,W,.116,[.115*i,0,.199])
       }
       const x=.581;
       lathe(x,0,z,[[0,.002],[.376,.002],[.375,.03],[.297,.074],[.112,.166],[.057,.327],[.059,.469],[.124,.621],[.312,.677],[.327,.712]],brass,B,19);
       cyl(x,.732,z,.497,.061,pearl,S,32);
       cyl(x,.716,z,.505,.014,champagne,B,32);
       lathe(x,.767,z,[[.094,0],[.104,.036],[.083,.176],[.067,.193]],opal,L,15);
       for(let i=0;i<7;i++){
         const a=i*TAU/7;
         line(facePoint(x,.77,z,.101,a),facePoint(x,.965,z,.069,a),.007,brass,B,6)
       }
       for(let k of [-1,1]){
         box(x,.774,z+k*.251,.257,.024,.111,linen,W,0,[0,.127*k,0]);
         line([x-.091,.792,z+k*.264],[x+.097,.792,z+k*.239],.011,champagne,B,6)
       }
       const u=.543;
       pendant(u,z,1.992,.204,opal,24);
       for(let n=0;n<3;n++){
         const r=.366-.056*n,y=2.187+.087*n;
         lathe(u,y,z,[[.116,.056],[r,0],[r,.021],[.111,.069]],pearl,P,24);
         cyl(u,y,z,r,.015,brass,B,24)
       }
     }
   }
   // 10 · Each jewel has its own facets. Alternating angled panes catch
   // the real window light behind the clear and smoky layers.
   function rose(){
     const palette=[0x246378,0x9dd1be,0xe09864,0x689bb9,0xcc6870,0x7178aa,0xeacb84,0x2f918f];
     const x=-.752,y=1.596;
     const p=(a,r,u=0)=>[x+u,y+sin(a)*r,cos(a)*r];
     capsule(x,.103,0,.741,.199,3.665,.136,0x3e474a,S);
     for(let k of [-1,1]){
       box(x,.971,1.495*k,.133,1.609,.126,brass,B);
       line([x,.417,1.507*k],[x,1.166,1.325*k],.038,bronze,B,9)
     }
     for(let r of [.211,.536,1.272,1.388,1.457]){
       ring(x,y,0,r,r>1.42?.048:.012,brass,B,r>1.21?56:32,'x')
     }
     for(let i=0;i<16;i++){
       const a=i*TAU/16,b=a+TAU/16,t=(a+b)/2;
       const u=p(a,.537),v=p(b,.537),w=p(t,1.258),h=p(t,.342,.022);
       const l=p(a,1.03),r=p(b,1.03);
       face(p(a,.207),p(b,.207),v,u,palette[(i+2)%8],D);
       face(u,h,v,w,palette[i%8],D);
       face(u,w,l,l,palette[(i+3)%8],G);
       face(v,r,w,w,palette[(i+4)%8],D);
       face(l,p(a,1.26),w,w,palette[(i+5)%8],D);
       face(w,p(b,1.26),r,r,palette[(i+5)%8],D);
       face(p(a,1.279),p(a,1.422),p(b,1.422),p(b,1.279),palette[(i+1)%8],D);
       for(let [A,C] of [[u,w],[w,v],[u,p(a,1.434)],[u,h],[h,v]])line(A,C,.011,bronze,B,6);
       ball(...p(t,1.34,.027),.038,champagne,B)
     }
     ball(x,y,0,.039,0xe9ab50,D,.222,.222);
     for(let j of [-1,1]){
       const z=3.616*j;
       capsule(-.611,.072,z,.952,.142,3.272,.103,0x424445,S);
       const at=(i,h,u=0)=>[-.874+.412*(i%2)+u,h,z+(i-2)*.751];
       for(let i=0;i<=4;i++){
         const top=2.155+.656*sin(PI*i/4);
         line(at(i,.078),at(i,top),.048,bronze,B,9);
         if(!i)continue;
         const prev=2.155+.656*sin(PI*(i-1)/4);
         const lo=t=>at(i-1,mix(.16,prev,t)),hi=t=>at(i,mix(.16,top,t));
         for(let k=0;k<6;k++){
           const a=k/6,b=a+1/6,A=lo(a),C=hi(b),V=lo(b),U=hi(a);
           face(A,V,C,C,palette[(i+k)%8],D);face(A,C,U,U,palette[(2*i+k+1)%8],G);
           line(A,C,.009,brass,B,5);
           line(V,C,.012,bronze,B,6)
         }
         line(lo(1),hi(1),.041,champagne,B,9)
       }
     }
     for(let i=-4;i<=4;i++){
       const z=i*.923,h=2.494+.163*abs(sin(i));
       line([.078,H-.014,z],[.078,h+.362,z],.008,bronze,B,6);
       lathe(.078,h,z,[[0,0],[.105,.204],[.012,.398]],palette[(i+4)%8],D,6);
       line([.078,h+.108,z],[.078,h+.319,z],.019,opal,L,6)
     }
   }
   // 11 · A hand-drawn relief chart. Soundings and passages lie on the
   // parchment plane, raised dividers and the compass have actual depth.
   function chart(){
     const y=.978;
     for(let s of [-1,1]){
       const z=2.772*s;
       for(let k of [-1,1])line([-.257+.663*k,.075,z],[-.257-.463*k,.893,z],.078,walnut,O,8);
       box(-.251,.047,z,1.463,.086,.292,wood,O);
       box(-.254,.81,z,1.54,.1,.224,oak,O)
     }
     box(-.257,.473,0,.134,.136,5.65,wood,O);
     capsule(-.25,.912,0,1.724,.123,7.134,.102,oak,O);
     capsule(-.249,.896,0,1.749,.019,7.141,.108,brass,B);
     box(-.221,y,0,1.428,.014,2.816,paper,W);
     const stroke=(a,b,w,c,h=.999)=>{
       const dx=b[0]-a[0],dz=b[1]-a[1],d=max(.001,hypot(dx,dz));
       const corner=(p,s)=>[p[0]-s*w*dz/d,h,p[1]+s*w*dx/d];
       face(corner(a,1),corner(b,1),corner(b,-1),corner(a,-1),c,P)
     };
     for(let i=-6;i<=6;i++)stroke([-.89,i*.218],[.44,i*.218],.002,0xadc3c0,.99);
     for(let i=-3;i<=3;i++)stroke([-.22+i*.214,-1.325],[-.22+i*.214,1.325],.002,0xadc3c0,.99);
     for(let s of [-1,1]){
       const x=-.193-.085*s,z=s*.464;
       const at=(t,r)=>{
         const d=(.877+.123*sin(4*t+s)+.106*cos(7*t))*r;
         return [x+.346*d*cos(t),z+.517*d*sin(t)]
       };
       for(let j=0;j<50;j++){
         const a=j*TAU/50,b=(j+1)*TAU/50,u=at(a,1),v=at(b,1);
         face([x,.994,z],[u[0],.994,u[1]],[v[0],.994,v[1]],[x,.994,z],s>0?jade:0x8aab7d,P);
         for(let k of [.611,.842,1.001,1.121,1.236])stroke(at(a,k),at(b,k),k===1.001?.006:.002,k<1?pine:teal)
       }
       line([-.917,1.043,s*1.396],[.493,1.043,s*1.396],.064,linen,W,16);
       for(let x of [-.799,.361])line([x-.025,1.044,s*1.396],[x+.025,1.044,s*1.396],.069,wood,O,12)
     }
     for(let i=0;i<15;i++){
       const x=.185+.094*sin(i*.791),z=-.957+i*.126;
       stroke([x,z],[x+.041*cos(i*.791),z+.079],.008,terra,1.008)
     }
     const pivot=[.122,1.047,.246];
     for(let s of [-1,1]){
       line(pivot,[-.396,1.031,.247+s*.147],.019,brass,B,8);
       line([-.389,1.031,.247+s*.147],[-.541,1.004,.247+s*.187],.009,black,B,7)
     }
     cyl(...pivot,.041,.037,champagne,B,14);
     for(let i=0;i<12;i++){
       const t=i*TAU/12,v=i%3?.085:.18;
       stroke([-.685,-1.056],[-.685+v*cos(t),-1.056+v*sin(t)],.007,ink,1.012)
     }
     ring(-.685,1.016,-1.056,.147,.009,brass,B,23);
     const compass=[-.685,-1.056];
     for(let k=0;k<8;k++){
       const a=TAU*k/8,r=k%2?.104:.169;
       const tip=(t,v)=>[compass[0]+cos(t)*v,1.019,compass[1]+sin(t)*v];
       face(tip(a+.334,.049),tip(a,r),tip(a-.334,.049),tip(a,0),k%2?bronze:terra,P);
       stroke([.193,-1.267+k*.026],[.433-.079*(k%3),-1.267+k*.026],.003,bronze)
     }
     // Half-model sloop under reefed canvas with a visible keel and rig.
     box(-.482,1.011,-2.437,.429,.071,1.638,walnut,O);
     for(let s of [-1,1])line([-.478,1.03,-2.427+.476*s],[-.478,1.185,-2.427+.476*s],.026,brass,B,8);
     const hull=(t,v,k)=>[-.48+k*(1-t*t)*(.082+.132*v),1.116+.156*v+.063*t*t,-2.436+.861*t];
     for(let i=0;i<20;i++){
       const a=i/10-1,b=(i+1)/10-1;
       for(let k of [-1,1])face(hull(a,0,k),hull(b,0,k),hull(b,1,k),hull(a,1,k),ink,O);
       face(hull(a,1,-1),hull(b,1,-1),hull(b,1,1),hull(a,1,1),oak,O)
     }
     line([-.48,1.251,-2.486],[-.48,2.042,-2.486],.016,brass,B,7);
     for(let k of [-1,1]){
       const a=[-.48,2.017,-2.487],b=[-.483,1.358,-2.484+k*.707];
       line(a,b,.006,wood,O,5);
       const at=(u,v)=>[-.479+.117*sin(u*PI)*(1-v),1.383+.571*v,-2.487+k*(.033+.579*u*(1-v))];
       for(let i=0;i<6;i++)for(let j=0;j<5;j++){
         const u=i/6,v=j/5;
         face(at(u,v),at(u+1/6,v),at(u+1/6,v+.2),at(u,v+.2),k<0?ivory:linen,W)
       }
     }
     for(let j of [-1,1]){
       const z=j*4.518;
       for(let k=0;k<3;k++)line(facePoint(-.438,.014,z,.468,k*TAU/3),[-.438,1.231,z],.032,wood,O,8);
       cyl(-.438,1.226,z,.193,.109,brass,B,20);
       if(j<0){
         line([-.439,1.357,z-.486],[-.439,1.581,z+.411],.104,bronze,B,16);
         line([-.439,1.549,z+.302],[-.439,1.604,z+.509],.136,champagne,B,16);
         line([-.439,1.615,z+.522],[-.439,1.624,z+.53],.108,ink,D,18)
       }else for(let i=0;i<3;i++)ring(-.439,1.516,z,.277+.032*i,.019,brass,B,28,['x','y','z'][i])
     }
     lathe(-.418,.981,2.46,[[.332,0],[.363,.049],[.271,.136],[.261,.309],[.362,.401],[.376,.514],[0,.532]],bronze,B,22);
     cyl(-.418,1.526,2.46,.329,.03,ivory,P,22);
     for(let i=0;i<16;i++){
       const p=facePoint(-.418,1.554,2.46,.309,i*TAU/16);
       line([-.418,1.554,2.46],p,i%4?.004:.009,i%4?ink:terra,P,5)
     }
     box(-.267,2.492,0,.28,.169,5.517,teal,B);
     box(-.267,2.402,0,.201,.016,5.459,opal,L);
     for(let z of [-2.612,2.612])line([-.267,H-.015,z],[-.267,2.548,z],.012,brass,B,6)
   }
   // 12 · Modelmaker's workbench. Tabletop scale model, loose gouges,
   // brass vice, adjustable arm lamp, and a standing section drawing.
   function studio(){
     const blue=0x47636d,orange=0xb85738;
     for(let z of [-2.494,1.693]){
       feet(-.36,z,.973,.169,.802,.12,blue,B,.042);
       box(-.358,.718,z,1.293,.119,.143,pine,B)
     }
     box(-.359,.812,-.414,1.589,.142,4.898,oak,O);
     box(-.359,.786,-.414,1.609,.039,4.921,wood,O);
     box(-.376,.894,-.118,1.209,.015,1.927,pine,W);
     for(let i=-5;i<=5;i++)box(-.342+i*.092,.904,-.122,.003,.003,1.75,jade,P);
     for(let i=-9;i<=9;i++)box(-.351,.904,-.121+i*.091,1.019,.003,.003,jade,P);
     box(-1.097,1.564,-.439,.078,1.364,4.623,0x6a7068,O);
     for(let i=0;i<9;i++){
       box(-1.037,1.002+.141*i,-.443,.063,.028,4.562,walnut,O);
       if(i%2)continue;
       for(let k=-6;k<=6;k++)line([-.993,1.015+.141*i,k*.322-.44],[-.93,1.009+.141*i,k*.322-.44],.011,brass,B,6)
     }
     // Tools hang by a peg. Blades taper gently toward their tips.
     for(let i=0;i<11;i++){
       const z=-2.341+.374*i,y=i%3?1.271:1.349;
       lathe(-.925,y+.272,z,[[.027,0],[.052,.013],[.045,.09],[.059,.19],[.039,.261],[.002,.275]],i%3?wood:orange,O,11);
       cyl(-.925,y+.261,z,.051,.051,champagne,B,12);
       const p=(v,w)=>[-.925,y+v,z+w];
       face(p(.001,-.053),p(.001,.053),p(.261,.021),p(.261,-.021),tin,B);
       face(p(.001,-.053),p(.001,.053),p(.021,.051),p(.021,-.051),ivory,B)
     }
     // Split structural wings, columns and roof seams read at arm's reach.
     const X=-.164,Z=-.169;
     capsule(X,.951,Z,.923,.093,1.261,.039,wood,O);
     capsule(X,1.006,Z,.847,.037,1.182,.031,linen,S);
     for(let j of [-1,1]){
       const roof=(u,v)=>[X+(u-.5)*.787,1.322+.119*v+.086*(u-.5)*j*v-.047*sin(u*PI),
         Z+j*(.024+(.501+.061*sin(PI*u))*v)];
       for(let u of [.097,.917])for(let v of [.121,.86]){
         const p=roof(u,v);
         line([p[0],1.019,p[2]],p,.013,wood,O,6)
       }
       for(let i=0;i<9;i++)for(let k=0;k<3;k++){
         const a=i/9,b=(i+1)/9,c=k/3,d=(k+1)/3;
         face(roof(a,c),roof(b,c),roof(b,d),roof(a,d),i%2?ivory:paper,W);
         if(i%3===0)line(roof(a,c),roof(a,d),.0048,brass,B,6)
       }
       box(X-.211,1.142,Z+j*.224,.202,.239,.329,oak,O);
       for(let i=0;i<4;i++)box(X-.109,1.156,Z+j*(.121+i*.069),.009,.153,.037,teal,P)
     }
     for(let i=0;i<5;i++)box(X+.279+.031*i,1.025-.016*i,Z,.034,.018,.257,ivory,S);
     // Clamp, mallet and curled shavings.
     box(.336,.929,-1.729,.168,.289,.327,blue,B);
     box(.621,.93,-1.729,.063,.271,.311,blue,B);
     line([.293,.772,-1.729],[.776,.772,-1.729],.028,black,B,8);
     line([.73,.77,-1.861],[.73,.77,-1.603],.015,brass,B,8);
     line([-.261,.923,-2.455],[.071,.918,-2.077],.034,wood,O,8);
     line([-.387,.949,-2.35],[-.147,.949,-2.577],.064,walnut,O,12);
     for(let j=0;j<7;j++){
       const x=-.61+j*.092,z=1.318+.146*sin(j);
       for(let i=0;i<17;i++){
         const p=(u,s)=>[x+.049*sin(2*TAU*u),.953+.05*cos(2*TAU*u),z+.118*u+.01*s];
         face(p(i/17,-1),p(i/17,1),p((i+1)/17,1),p((i+1)/17,-1),linen,O)
       }
     }
     feet(.813,-2.396,.327,.38,.649,.112,blue,B,.028);
     cyl(.813,.654,-2.396,.314,.081,oak,O,19);cyl(.813,.705,-2.396,.28,.026,terra,W,19);
     ring(.813,.241,-2.396,.295,.014,tin,B,16);
     const arm=[[-.603,.971,1.744],[-.632,1.531,1.861],[-.441,1.917,1.147],[-.307,1.848,.871]];
     for(let j=0;j<3;j++){
       line(arm[j],arm[j+1],.027,blue,B,9);ball(...arm[j],.062,tin,B)
     }
     lathe(-.304,1.646,.869,[[.177,0],[.16,.083],[.054,.157],[.051,.216]],pine,B,17);
     cyl(-.304,1.653,.869,.163,.019,opal,L,17);
     for(let j of [-1,1]){
       const z=j<0?-4.257:3.982;
       for(let s of [-1,1]){
         line([.291,.046,z+s*.677],[-.319,2.021,z+s*.199],.043,oak,O,8);
         line([-.679,.031,z+s*.654],[-.296,2.005,z+s*.221],.036,wood,O,8)
       }
       box(-.233,.716,z,.241,.099,1.719,wood,O);
       box(-.273,1.363,z,.102,1.261,1.602,oak,O);
       box(-.216,1.369,z,.018,1.181,1.511,j<0?blue:ivory,W);
       const pen=(a,b,c,d,w=.006)=>line([-.199,1.32+a,z+b],[-.199,1.32+c,z+d],w,j<0?ivory:ink,P,5);
       if(j<0){
         for(let i=-3;i<=3;i++)pen(-.289,.166*i,.092,.166*i);
         pen(-.29,-.639,-.29,.639);
         for(let i=0;i<24;i++){
           const p=i/24,q=(i+1)/24;
           pen(.075+.249*sin(PI*p),1.298*p-.649,.075+.249*sin(PI*q),1.298*q-.649,.011)
         }
       }else{
         for(let i=0;i<12;i++){
           const a=TAU*i/12,b=a+TAU/12;
           pen(.349*sin(a),.48*cos(a),.349*sin(b),.48*cos(b),.009);
           pen(0,0,.349*sin(a),.48*cos(a))
         }
       }
       box(-.162,1.94,z,.078,.068,.187,brass,B)
     }
     box(.042,2.462,-.201,.179,.14,3.756,pine,B);
     box(.042,2.386,-.201,.15,.019,3.677,opal,L);
     for(let s of [-1,1])line([.042,2.532,-.201+s*1.698],[.042,H-.021,-.201+s*1.698],.011,black,B,7)
   }
   [library,bar,loom,instrument,porcelain,garden,museum,perfume,booths,rose,chart,studio][theme]();
   q.end();return group
 }
 return {make,boxes}
})();
