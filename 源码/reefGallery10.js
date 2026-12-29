// The aquarium occupies the four existing bridge approaches. The public
// concourse remains level, with the exhibits to either side of the throughway.
function ReefGallery10(ctx){
 const {m,fine:f,group,at,box,action}=ctx;
 const {brushed:metal,ipe,oak,luminous:lit,plain,softGlass:glass}=R8,stone=ReefFinish10().counter;
 const house=ReefHouse10(ctx),tanks=ReefTanks10(ctx),fauna=ReefFauna10(ctx,tanks.lensCode);
 const gold=0xce9f66,patina=0x257076,ink=0x133555,ivory=0xf0e4cb,silver=0xb5d6de;
 const aqua=0x95eaff,sun=0xffdda3,timber=0xb8814c;
 const views=[],stands=[],shows=[];
 // The displays rest on actual counters. A curved return at either end
 // contains a shallow illuminated fan, with a brass inlay on the floor.
 for(const k of [-1,1]){
    const x=15.53*k,z=21.23*k,a=k<0?PI:0;
    const ob=(u,h,v,w,t,d,c,mat,r=0)=>f.panel(x+k*u,h,z+k*v,w,t,d,c,mat,r);
    const title=k>0?'潮间文创':'出海装备';
    const keys=k>0?['postcard','shell','lamp','tea','jam','flowers']:['water','juice','kit','goggles','sun','towel'];
    const list=keys.map((key,j)=>({key,x:(j-2.5)*1.036,y:1.142,z:.014,scale:1.046,tagZ:.363}));
    const accent=k>0?ink:patina;
    m.panel(x,.525,z,7.162,1.05,1.435,accent,metal);
    f.panel(x,1.068,z,7.341,.148,1.592,ivory,stone,.056);
    f.panel(x,.921,z,7.267,.036,1.503,sun,lit);
    box(x,z,7.327,1.567,-.012,1.145,'shop');
    for(let s of [-1,1]){
       const u=x+s*3.51;
       m.disc(u,.513,z,.719,1.024,accent,metal,16);
       f.disc(u,1.075,z,.787,.132,ivory,stone,24);
       f.disc(u,.905,z,.739,.044,gold,metal,24);
       box(u+.28*s,z,1.068,1.364,0,1.146,'shop');
       for(let j=-3;j<=3;j++){
          const h=1.151+.718*(1-.068*j*j);
          const p=[u+.26*s,1.135,z],q=[u+s*.26+.147*j,h,z+.12*sin(1.2*j)];
          f.pole(p,q,.037,j%2?patina:gold,metal,6);
          f.bulb(...q,.054,.075,.053,j%2?silver:sun,j%2?metal:lit)
       }
    }
    for(let j=-19;j<=19;j++)ob(j*.179,.459,.742,.061,.743,.064,j%4?timber:gold,j%4?ipe:metal);
    for(let s of [-1,1]){
       const u=s*4.386;
       ob(u,2.228,-2.99,.315,4.456,.377,gold,metal,.06);
       for(let j=-3;j<=3;j++){
          const p=[x+k*u,3.775,z-2.99*k],q=[p[0]+j*.219*k,5.188-.112*abs(j),p[2]+k*.274*j];
          f.pole(p,q,.057,ivory,metal,8)
       }
       ob(u,4.466,-2.99,.091,.384,.098,aqua,lit)
    }
    m.panel(x,1.861,z-3*k,8.769,3.72,.221,accent,metal);
    box(x,z-2.977*k,9.111,.329,0,4.344,'wall');
    R8.plaque(group,x,3.013,z-k*2.865,title,k>0?'THE    REEF   •   COLLECTION':'TIDE   /   FIELD   KIT',3.247,a,
       {bg:k>0?'#153048':'#104f55',ink:'#fff1d3',rim:'#c39760'});
    for(let i=0;i<=28;i++){
       const theta=i/28*PI,dx=-3.991+7.982*i/28;
       const h=1.273+.926*sin(theta*3-.18)+.36*sin(theta);
       ob(dx,h*.5,-2.853,.084,h,.052,i%3?gold:ivory,metal,.015)
    }
    for(let j of [-1,1]){
       const pts=[];
       for(let i=0;i<=36;i++){
          const dx=-4.17+i*.232;
          pts.push([x+dx*k,.011,z+k*(2.362+.324*j+.176*sin(dx*.79))]);
          if(i)f.pole(pts[i-1],pts[i],.021,j<0?gold:accent,metal,4)
       }
    }
    const open=ctx.counter(title,x,0,z,a,list);
    action(x,0,z+k*1.886,2.563,title+' · 挑选实物',open);
    stands.push({x,y:0,z:z+k*1.886,count:list.length});
    views.push({id:k>0?'reefGifts':'reefEquipment',eye:[x-2.92*k,1.72,z+k*3.29],target:[x,1.397,z],fov:57})
 }
 // Hands-on exhibits in the other two welcome courts. The two pieces
 // are made from nested coils and measured shells, not projected icons.
 function installation(shell){
    const s=shell?1:-1,x=-s*14.743,z=s*20.988;
    const r=shell?2.923:3.54;
    const group0=R8.group(shell?'鹦鹉螺 · 金色螺线':'向海 · 潮汐盘',group,x,0,z);
    const turn=R8.model(group0,false),parts=[];
    const centre=(u,v,h)=>[u,h,v];
    m.disc(x,.178,z,r,.356,ink,metal,40);
    m.disc(x,.46,z,r-.183,.374,ivory,stone,40);
    f.disc(x,.699,z,r-.094,.102,gold,metal,52);
    f.disc(x,.736,z,r-.17,.087,patina,metal,56);
    f.hoop(x,.692,z,r-.043,.038,sun,lit,'y',56);
    for(let j=0;j<14;j++){
       const a=TAU*j/14,b=TAU*(j+1)/14,c=(a+b)*.5;
       box(x+.53*r*cos(c),z+.53*r*sin(c),r*.951,r*.481,-.02,.816,'exhibit',-c);
       f.pole([x+(r-.03)*cos(a),.076,z+(r-.03)*sin(a)],[x+(r-.03)*cos(b),.076,z+(r-.03)*sin(b)],.046,patina,metal,7)
    }
    // A filled drum below the instrument is never enterable through
    // the narrow joints between the radial side panels.
    box(x,z,r*1.277,r*1.277,-.05,shell?4.943:2.009,'exhibit');
    const pos=ctx.at(x,0,z),title=shell?'螺旋光影':'调潮实验台';
    let open=false,t=0,phase=0,power=1;
    if(shell){
       turn.pole([0,.74,0],[0,2.816,0],.112,gold,metal,10);
       const outline=(j,k)=>{
          const a=j/107*4.73*PI,b=.118*Math.exp(a*.184);
          return [cos(a+.213)*b,2.931+sin(a+.213)*b,k*b]
       };
       for(let j=0;j<107;j++){
          const A=outline(j,-.146),B=outline(j+1,-.146),C=outline(j+1,.146),D=outline(j,.146);
          turn.face(A,B,C,D,0x77afa9,glass);
          for(let k of [-.145,.145])turn.pole(outline(j,k),outline(j+1,k),.031,ivory,metal,6);
          if(j%3===0){
             const v=outline(j,0);
             turn.pole(A,D,.027,gold,metal,6);
             turn.bulb(...v,.07,.076,.068,j%2?aqua:sun,lit)
          }
          if(j>46&&j%2===0)turn.pole(outline(j,0),outline(j-45,0),.019,j%6?gold:silver,metal,5)
       }
    }else{
       for(let k=0;k<4;k++){
          const b=R8.group('潮盘 · '+k,group0),wave=R8.model(b,false),u=.594+k*.663;
          wave.hoop(0,0,0,u,.069,k%2?silver:gold,metal,'y',42);
          for(let i=0;i<15;i++){
             const p=i/15*TAU;
             wave.bulb(...centre(u*cos(p),u*sin(p),.079),.056,.079,.056,k%2?sun:aqua,lit)
          }
          wave.end();parts.push(b)
       }
       turn.bulb(0,1.54,0,.354,.354,.354,0xc1f4ea,lit)
    }
    turn.end();
    const animate=(time,dt)=>{
       if(!Number.isFinite(dt))dt=0;
       t+=min(.138,dt)*power;group0.rotation.y=phase+(shell?.21:.156)*t;
       for(let j=0;j<parts.length;j++){
          const k=parts[j];k.rotation.x=.146*sin(t*1.65+j*.52);k.rotation.z=.14*cos(t*1.65+j*.52);
          k.position.y=1.247+.142*sin(2*t-j*1.123)
       }
    };
    animate(0,0);ctx.tick(animate);
    function start(){
       if(open)return;
       const session={title,kind:'reefLab10',buttons:[]};
       const update=()=>Trips.status(title+'　'+(power?'转动 '+power+'×':'已定格'),'拖动观察光影 · 左右微调角度，空格切换转速');
       session.buttons=[['KeyA','向左',()=>{phase-=PI/12}],['KeyD','向右',()=>{phase+=PI/12}],
          ['Space','转速',()=>{power=power===1?2:power===2?0:1;update()},'main'],
          ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','返回',()=>Trips.leave()]];
       session.enter=()=>{open=true;update()};
       session.lens=()=>{
          const a=session.pan+(s<0?PI:0),h=shell?2.69:1.29;
          Trips.gaze(new V(pos.x+6*sin(a),pos.y+h+.912+2.3*sin(session.tilt),pos.z+6*cos(a)),new V(pos.x,pos.y+h,pos.z),54)
       };
       session.free=()=>{open=false;power=1;phase=0};
       return Trips.begin(session)
    }
    const foot=[x,0,z+s*(r+1.202)];
    action(...foot,1.937,title+' · 转动展品',start);shows.push({title,foot});
    views.push({id:shell?'reefShell':'reefTide',eye:[x+1.626,shell?3.24:2.31,z+s*6.47],target:[x,shell?2.66:1.2,z],fov:58})
 }
 installation(true);installation(false);
 return {title:'澜心海洋馆',desc:'沿东西两条海底隧道看海龟和鳐鱼，乘观光梯上鲸翼花园。南门有文创柜与螺旋光影，北门可以调潮。',
    levels:house.levels,height:house.height,house,tanks,fauna,stands,shows,
    views:[...house.views,...tanks.views,...fauna.views,...views]}
}
