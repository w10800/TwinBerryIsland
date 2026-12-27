// The short western extension forms a one-way loop through the existing
// Rongyin east alley. Both directions use the surveyed cable bridge.
function silverSurvey10({root,sea,paint,gold,light,chalk,white}){
 const {lerp:L,smooth:S,model,group,visibility,plain,brushed}=R8;
 const W=859.74,N=946.816,E=1308.112,I=1311.888,J=960.84,U=5.62,VZ=-174.23,FZ=-426.43,WR=7.61;
 const DZ=1.23,HD=1.704,HW=1.708;
 const bridge=Canal10.links.main;
 const info=[
   ['riverMarket10','汐光集西门','汐光西门','MARKET','沿灯带向北走到汐光大道，转乘 T3 榕岸电车。'],
   ['riverJade10','曲玉园','曲玉园','JADE GARDEN','银帆桥西。沿斑马线到北侧，顺青石步道穿过曲玉亭。'],
   ['riverRail10','晴川东街','晴川东街','EXPRESS','向南走到高架下，沿右侧蓝色坡道上楼，换乘机场快线。']
 ];
 const transfers=[
   [['busGreen5','步行换乘 T3','汐光集西门 · 前往榕荫里西']],
   [['canalJade','曲玉园','桥西湖畔，茶亭与叠石']],
   [['airportRailCity','步行换乘机场快线','经西侧坡道直达高架站台']]
 ];
 const platforms=[
  [0,W,HD,-416.2-DZ,PI,3.118,1.746],
  [1,J-DZ,HD,-299.5,PI/2,2.958,1.747],
  [2,E,HW,VZ-6.57,PI,3.154,1.751],
  [1,J+DZ,HD,-308.5,-PI/2,2.958,1.747]
 ];
 const floor=(x,z)=>abs(z+304)<8.641&&x>969.993&&x<1296.041?Canal10.surface(x,z,90)??HD:x>1300||x>940&&x<950&&z< -313?HW:HD;
 function runRoute(leg,from,to,put,run,curve){
   function over(dir){
     // Each knot uses the original deck break, including the two 74 m
     // grades. No hand-drawn approximation across the river.
     const points=bridge.points;
     const z=-304+4.5*dir;
     for(let i=0;i<points.length;i++){
       const [x,_,y]=points[dir>0?i:points.length-1-i];
       put(x,z,y,x<984||x>1280?9.439:15.261)
     }
   }
   if(leg===0){
     run(W,-310.33,HD,7.973,2.417);
     curve(W+10.83,-310.33,10.83,PI,PI*.5,HD,5.038);
     run(932,-299.5,HD,11.135,2.928);
     run(to.x,to.z,to.y,7.334,2.117)
   }else if(leg===1){
     run(968.78,-299.5,HD,7.48,2.274);
     over(1);
     const r=8.261;
     run(E-r,-299.5,HD,5.393,1.701);
     curve(E-r,-299.5+r,r,-PI*.5,0,HW,4.642);
     run(E,-199,HW,10.446,3.047);
     run(to.x,to.z,to.y,6.877,2.731)
   }else if(leg===2){
     run(E,VZ,HW,4.235,1.496);
     curve(E+U,VZ,U,PI,0,HW,3.656);
     for(let i=1;i<=22;i++){
       const t=i/22;
       put(L(E+2*U,I,S(0,1,t)),L(VZ,-205.61,t),HW,6.152)
     }
     run(I,-282,HW,10.751,3.623);
     const r=11.96;
     run(I,-308.5+r,HW,6.283,1.947);
     curve(I-r,-308.5+r,r,0,-PI*.5,HD,5.764);
     run(1297.42,-308.5,HD,7.412);
     over(-1);
     run(to.x,to.z,to.y,6.19,2.11)
   }else{
     const r=7.413;
     run(N+r,-308.5,HD,4.94,1.54);
     curve(N+r,-308.5-r,r,PI*.5,PI,HW,4.286);
     run(N,-380,HW,9.633,3.411);
     run(N,FZ+WR,HW,8.372,2.993);
     curve(N-WR,FZ+WR,WR,0,-PI*.5,HD,4.31);
     run(W+WR,FZ,HD,10.072,3.26);
     curve(W+WR,FZ+WR,WR,-PI*.5,-PI,HD,4.434);
     run(to.x,to.z,to.y,2.626)
   }
 }
 const paths=[];
 function link(from,to,h,coords,allow=true){
   const pts=coords.map(([x,z,y])=>({x,y:y??h,z}));
   const length=pts.slice(1).reduce((sum,p,i)=>sum+hypot(p.x-pts[i].x,p.z-pts[i].z,p.y-pts[i].y),0);
   paths.push({from,to,length,points:pts});if(allow)paths.push({from:to,to:from,length,points:pts.slice().reverse()})
 }
 link('busGreen5','riverMarket10',1.68,[[845,-494.372],[849.64,-494.372],[856.593,-486.537,1.726],[856.622,-416.2,1.746]]);
 link('busGreen6','riverMarket10',1.68,[[845,-505.628],[855.391,-505.628],[855.391,-494.372],[856.593,-486.537,1.726],[856.622,-416.2,1.746]]);
 link('riverRail10','airportRailCity',1.704,[[E-3.154,VZ-6.57+DZ,1.751],[1303.396,-163.841,1.745],[1300.524,-161.192,1.746],
   [1300.494,-153.369],[1298,-153.369],[1268.49,-153.369,9.704],[1266.266,-153.369,9.704],[1266.266,-165,9.704],[1272.104,-165,9.704]]);
 link('riverJade10','canalJade',1.714,[[J,-311.458,1.747],[956.72,-311.458,1.747],[956.72,-343,1.742],[972.351,-343,1.732]]);

 // Only the missing connections are new pavement: the one-way market
 // return, approach at the foot of the rail line and low transfer kerbs.
 const grey=0x65757d,salt=0xe6e6dc,zinc=0x899b98,navy=0x174449,marine=0x377988;
 const groups=new Map();
 function kit(x,z,detail=false){
   const i=x<923?0:x<1146?1:2,id=i*2+Number(detail);
   if(!groups.has(id)){
     const m=group((detail?'换乘指引':'接驳车道')+' · '+(i+1),root);
     visibility(m,[863,959,1310][i],3,[-403,-341,-185][i],detail?212:846);
     groups.set(id,model(m,false))
   }
   return groups.get(id)
 }
 const at=(a,b,u,x)=>a+(b-a)*u+x;
 function ribbon(p,q,w,y,c=grey,mat=R8.asphalt,solid=false,detail=false){
    const dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz);
    if(len<.002)return;
    const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,a=Math.atan2(dx,dz);
    const m=kit(x,z,detail);
    const u=dz*w*.5/len,v=-dx*w*.5/len;
    m.face([p[0]-u,y,p[1]-v],[q[0]-u,y,q[1]-v],[q[0]+u,y,q[1]+v],[p[0]+u,y,p[1]+v],c,mat);
    if(solid){
      m.panel(x,y-.073,z,w,.128,len,c,mat,0,[0,a,0]);
      R8.floor(x,z,w,len+.031,y,.146,a/rad)
    }
 }
 function pad(x,z,w,d,y,c=salt){
   const m=kit(x,z);
   m.panel(x,y-.084,z,w,.168,d,c,R8.travertine);
   R8.floor(x,z,w,d,y,.169)
 }
 function stripe(p,q,w,y,c=chalk){
    ribbon(p,q,w,y,c,plain,false,true)
 }
 function arrow(x,z,heading,y){
   const u=(a,b)=>[x+a*sin(heading)+b*cos(heading),z-a*cos(heading)+b*sin(heading)];
   stripe(u(-1.52,0),u(.943,0),.214,y);
   for(let j of [-1,1])stripe(u(1.341,0),u(.127,j*.571),.183,y)
 }
 function lane(nodes,width,y0){
   const n=nodes.length;
   const edge=(i,r,h=0)=>{
     const p=nodes[i],v=nodes[min(i+1,n-1)],u=nodes[max(i-1,0)];
     const a=Math.atan2(v[0]-u[0],v[1]-u[1]);
     return [p[0]+r*cos(a),y0+h,p[1]-r*sin(a)]
   };
   for(let j=1;j<n;j++){
     const p=nodes[j-1],q=nodes[j],x=.5*(p[0]+q[0]),z=.5*(p[1]+q[1]);
     const m=kit(x,z);
     const band=(r,s,h,c,mat)=>m.face(edge(j-1,r,h),edge(j,r,h),edge(j,s,h),edge(j-1,s,h),c,mat);
     band(-width,width,0,grey,R8.asphalt);
     for(let k of [-1,1]){
       band(k*(width-.207),k*(width-.091),.012,white,plain);
       m.face(edge(j-1,width*k),edge(j,width*k),edge(j,width*k,-.161),edge(j-1,width*k,-.161),zinc,R8.travertine)
     }
     const angle=Math.atan2(q[0]-p[0],q[1]-p[1]);
     R8.floor(x,z,width*2,hypot(q[0]-p[0],q[1]-p[1])+.465,y0,.172,angle/rad)
   }
 }
 function arc(list,x,z,r,a,b,n=15){
   for(let j=0;j<=n;j++){
     const t=L(a,b,j/n);list.push([x+r*cos(t),z+r*sin(t)])
   }
 }
 const west=[[N,-411.68]];
 arc(west,N-WR,FZ+WR,WR,0,-PI/2);
 for(let i=1;i<=21;i++)west.push([L(N-WR,W+WR,i/22),FZ]);
 arc(west,W+WR,FZ+WR,WR,-PI/2,-PI);west.push([W,-412.95]);
 lane(west,2.916,1.728);
 for(let x of [878,902,926])arrow(x,FZ,-PI/2,1.751);
 // The existing east alley is narrow and carries T4 southbound only.
 // Keep its pair of sidewalks and the east-west junction clear.
 for(let [l,r] of [[-413,-389],[-375,-313]]){
   ribbon([W,l],[W,r],3.847,1.735,grey,R8.asphalt);
   for(let t=l+7;t<r-1;t+=19)arrow(W,t,PI,1.753);
 }
 // A flush apron at the alley corner crosses the old pedestrian strip.
 const approach=[[W,-314.826]];
 arc(approach,W+10.83,-310.33,10.83,PI,PI*.5,17);
 lane(approach,2.289,1.773);
 const eastern=[];
 arc(eastern,E+U,VZ,U,PI,0,26);
 for(let i=1;i<=22;i++){
   const t=i/22;eastern.push([L(E+2*U,I,S(0,1,t)),L(VZ,-205.61,t)])
 }
 // The old street still runs through; painted boundaries alone define
 // the south end of the turning loop beneath the raised railway.
 lane(eastern,2.786,1.778);
 arrow(E+U,VZ+U,PI/2,1.797);arrow(E+2*U-.406,VZ-5.07,-.21,1.797);
 for(let i=0;i<12;i++){
   const x=1307.31+i*.946;
   stripe([x,VZ+9.705],[x,VZ+11.875],.51,1.728)
 }
 // Waiting areas are level with their existing footways.
 pad(855.686,-416.2,3.977,9.774,1.746);
 pad(J,-311.927,8.748,2.993,1.747);
 pad(J,-296.073,8.748,2.993,1.747);
 pad(1304.049,VZ-5.34,4.209,8.279,1.751);
 // Inset colour and low guide lights are visible without a map.
 function walk(p,q,w,h,dotted=true){
   ribbon(p,q,w,h,salt,R8.travertine,true);
   const n=hypot(p[0]-q[0],p[1]-q[1]),a=Math.atan2(q[0]-p[0],q[1]-p[1]);
   for(let s of [-1,1]){
     const pos=d=>[p[0]+sin(a)*d+s*cos(a)*(w*.5-.153),p[1]+cos(a)*d-s*sin(a)*(w*.5-.153)];
     stripe(pos(0),pos(n),.101,h+.012,sea);
     if(dotted)for(let j=.587;j<n-.622;j+=3.51){
       const [x,z]=pos(j);
       kit(x,z,true).panel(x,h+.029,z,.067,.021,.379,chalk,light,0,[0,a,0])
     }
   }
 }
 walk([855.686,-491.969],[855.686,-421.054],3.066,1.726);
 walk([855.686,-421.039],[855.686,-419.709],3.066,1.739,false);
 for(let j=-5;j<=5;j++)stripe([854.528,-500+j*.844],[856.669,-500+j*.844],.394,1.713);
 walk([956.72,-312.644],[956.72,-341.601],2.961,1.742);
 walk([1304.108,-175.645],[1303.396,-163.841],2.249,1.745);
 walk([1303.396,-163.841],[1300.524,-161.192],2.391,1.746,false);
 function transferSign(x,z,h,text,en,a){
    const m=kit(x,z,true),y=groundY(x,z);
    m.disc(x,y+1.338,z,.063,2.914,navy,paint,8);
    m.panel(x,h+2.138,z,2.28,.676,.134,navy,paint,0,[0,a,0]);
    bodyAt(x,z,.155,.155,y,y+2.91,'post');
    bodyAt(x,z,2.28,.145,h+1.795,h+2.477,'sign',a/rad);
    R8.plaque(m.parent,x+sin(a)*.071,h+2.14,z+cos(a)*.071,text,en,2.214,a,{bg:'#123d48',ink:'#fffbed',rim:'#9ddbd5'})
 }
 transferSign(858.61,-490.43,1.702,'T4  银帆线 →','SILVER SAIL    /    80 m',-1.97);
 transferSign(853.484,-428.242,1.693,'↑ T3  汐光集','BANYAN    /    68 m',0);
 transferSign(954.566,-317.413,1.699,'↑  曲玉园','JADE GARDEN   /   26 m',.267);
 transferSign(1301.376,-171.458,1.706,'机场快线  →','AIRPORT EXPRESS   /   70 m',PI);
 for(let m of groups.values())m.end();
 return {info,locations:platforms,paths,transfers,runRoute,roadHeight:floor,
   width:[7.826,7.061,7.236],front:[-.477,-.936,-.562],depth:[2.301,1.667,2.276],side:'看河侧窗',
   sign:{bg:'#153e44',ink:'#fdf7e5',rim:'#b7d9d8'},
   crossing:{along:'x',across:'z',centre:-304,line:967.62,low:958.97,high:962.93,side:7.134},
   axle:p=>p.x>=967&&p.x<=1300,visible:p=>p.x>182&&p.x<1982&&p.z> -1062&&p.z<463,
   facing:leg=>leg===0?0:leg===2?-2.618:-.611}
}
const RiverRide10=scenicCoach10({
   name:'银帆线',title:'T4 银帆观光线',code:'T4',kind:'riverRide10',key:'riverRide',count:7,
   colors:{navy:0x133f48,sky:0x9ddfda,sea:0x167267,denim:0x38756f,gold:0xd8ae6d,chalk:0xf5f0dc},
   english:'MARKET    /    JADE    /    EXPRESS',survey:silverSurvey10
});
partial9.riverRide=RiverRide10;
