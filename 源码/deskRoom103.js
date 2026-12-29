// 湾心酒店 · 11–18 楼。All furniture is in the existing salon frame.
// The desk owns no movement, network transport, room key or profile writes.
function DeskRoom103(kit){
 'use strict';
 const {stays,roomHere,rounded,lathe,wood,metal,mat,fabric,stone,lights}=kit;
 const {sin,cos,PI,hypot,min,max,abs,floor,round}=Math,TAU=2*PI;
 const limit=(n,a,b)=>max(a,min(n,b)),ease=v=>(v=limit(v,0,1))*v*(3-2*v);
 const lerp=(x,y,a)=>x+(y-x)*a;
 const entries=new WeakMap();
 const ink=0x203642,paper=0xffefd5,brass=0xc49756,pale=0xe5c991,cedar=0x80503a,ebony=0x382b26;
 const names=['珊瑚','靛蓝'],shipColors=[0xbe4f3b,0x25558a];
 const green='#244745',ruby='#a64130';
 const chart=[
   {name:'月帆拾贝',sign:'MOON SAIL',help:'先掌舵还是留好下一步？顺潮拾珠，终点多 2 珠。',
    rule:'终点额外得 2 珠',values:[1,2,3,1,2,3,3,1,3,1,3,2,1,2],
    dark:0x214c50,trim:0xb78c53,body:0x794832,sea:'#194445',edge:'#377676'},
   {name:'并蒂水庭',sign:'TWIN LOTUS',help:'轮流驶入莲池。每取一枚金莲，也送同伴 1 珠。',
    rule:'金莲再送对方 1 珠',values:[1,1,2,1,2,3,2,1,3,1,1,3,1,2],special:[1,5,8,11],
    dark:0x604746,trim:0xe4ae76,body:0x73422e,sea:'#324a3f',edge:'#677c59'},
   {name:'引星航线',sign:'SKY PILOT',help:'沿星座换手领航。停在星门，会给下一位多开一条路。',
    rule:'星门之后可进 3 格',values:[1,1,2,1,3,1,2,3,1,2,2,3,2,3],special:[1,4,7,9],
    dark:0x1c344e,trim:0xb49c73,body:0x434954,sea:'#182c49',edge:'#365879'},
   {name:'回声海湾',sign:'ECHO SOUND',help:'两艘船轮流回应。若珠数与刚才相同，自己多得 2 珠。',
    rule:'与上一站同数加 2 珠',values:[1,2,2,1,3,2,2,3,1,2,3,3,1,1],
    dark:0x633935,trim:0xd89d65,body:0x533c33,sea:'#542f33',edge:'#925c4d'}
 ];
 const journals=[
   {name:'听潮藏头诗',sign:'A POEM AT TIDE',theme:'#285455',cover:0x255858,
    help:'给「月色入怀」各续一句，再在右页写下自己的字。',
    rows:[
      ['月从潮眼生','月移帘影长','月上两船轻'],
      ['色入晚霞深','色染小桥西','色暖海棠枝'],
      ['入夜留灯语','入座共听风','入梦携星去'],
      ['怀中一片春','怀袖满花香','怀里是归舟']
    ]},
   {name:'山叶拓本',sign:'LEAF IMPRESSIONS',theme:'#345844',cover:0x506143,
    help:'挑一枚叶子，在左页来回擦拓出叶脉，或按 R 分区上色。',
    options:['扇叶','海芋','山蕨','橄榄']},
   {name:'花影压册',sign:'PRESSED PETALS',theme:'#874437',cover:0x914b41,
    help:'将喜欢的花逐朵放进纸页，压合花茎，配一笔题字。',
    options:['栀子','红茶梅','鸢尾','金盏']},
   {name:'双人合印',sign:'PAIRED SEALS',theme:'#354c6a',cover:0x354965,
    help:'同屏交替选择印面和转角，各自盖两方印，拼成一枚纹章。',
    options:['潮纹','月窗','金桂','舟影']}
 ];
 function info(r){return r.lounge===2?chart[r.style]:journals[r.style]}
 function title(r){return info(r).name}
 function desc(r){return info(r).help}

 // A shared rising tide. Each marked harbour can pay only once. Both
 // vessels advance from the same last landfall, so the water never rewinds.
 function course(k){
    const w=1.461,d=1.038,marks=chart[k].values.map((n,i,a)=>{
       const z=TAU*i/a.length;
       const r=k===1?.926+.116*cos(4*z):k===2?.903+(i%2?.098:-.098):1;
       const x=.54*r*sin(z)+(k===3?.03*sin(2*z):0);
       const y=-.317*r*cos(z)+(k===3?.023*sin(3*z):k===0?.008*sin(2*z):0);
       return {x,z:y,n,hot:chart[k].special?.includes(i)||false}
    });
    return {k,w,d,marks,last:marks.length-1}
 }
 function choices(board,g){
    const sea=board.k===2&&board.marks[g.at]?.hot;
    const n=min(sea?3:2,board.last-g.at),next=[];
    for(let d=1;d<=n;d++){
       const index=g.at+d,h=board.marks[index];
       const bonus=board.k===0&&index===board.last?2:
          board.k===3&&g.at>=0&&board.marks[g.at].n===h.n?2:0;
       next.push({d,index,gain:h.n+bonus,gift:board.k===1&&h.hot?1:0,bonus})
    }
    return next
 }
 function tally(board,moves){
    const g={turn:0,at:-1,score:[0,0],docks:[-1,-1],owner:[],round:0};
    for(const d of moves){
       const m=choices(board,g).find(o=>o.d===d);
       if(!m)throw Error('该泊位已过潮');
       g.owner[m.index]=g.turn;
       g.score[g.turn]+=m.gain;
       g.score[1-g.turn]+=m.gift;
       g.at=g.docks[g.turn]=m.index;
       g.turn=1-g.turn;g.round++
    }
    g.done=g.at===board.last;
    g.legal=choices(board,g);
    g.win=g.done?g.score[0]===g.score[1]?-1:+(g.score[1]>g.score[0]):null;
    return g
 }
 // A drawing contains local brush coordinates only. No bitmap, account
 // data or private text ever enters the social or room-state payload.
 function fresh(){return {history:[],option:0,quarter:0,tone:0,total:0}}
 const cols=19,rows=25,cellCount=cols*rows;
 function rubCells(cells,u,v,radius=3.18){
    const x=(u-76)*cols/318,y=(v-124)*rows/408;
    for(let a=max(0,floor(x-radius));a<min(cols,x+radius);a++)
    for(let b=max(0,floor(y-radius));b<min(rows,y+radius);b++)if((a+.5-x)**2+(b+.5-y)**2<radius**2)cells[b*cols+a]=1
 }
 function page(k,history){
    const o={n:0,items:[],marks:[],done:false,cells:new Uint8Array(cellCount),rub:0,material:-1};
    for(const e of history){
       if(e.kind==='line'){o.marks.push(e);continue}
       if(e.kind==='finish'){o.done=true;continue}
       if(e.kind==='rub'){
          o.material=e.pick;
          for(const i of e.indices)o.cells[i]=1;
          continue
       }
       o.items.push(e);o.n++
    }
    if(k===1){
       o.rub=o.cells.reduce((a,b)=>a+b,0)/cellCount;
       o.n=o.rub>=.81?4:min(3,floor(o.rub*4))
    }
    return o
 }
 function planRub(o){
    const added=[];
    {
       // The accessible four-pass tool covers the least complete leaf stripe.
       let best=-1,j=0;
       for(let k=0;k<4;k++){
          let open=0;
          for(let i=0;i<cellCount;i++)if(!o.cells[i]&&floor(i*4/cellCount)===k)open++;
          if(open>best){best=open;j=k}
       }
       for(let i=0;i<cellCount;i++)if(!o.cells[i]&&floor(i*4/cellCount)===j)added.push(i)
    }
    return added
 }
 const sprigs=[[161,247],[302,205],[258,342],[119,395]];
 function flowerSite(o,x,z){
    const acceptable=(u,v)=>u>=97&&u<=365&&v>=147&&v<=454&&o.items.every(e=>hypot(u-e.x,v-e.z)>=81);
    if(x!=null)return acceptable(x,z)?[x,z]:null;
    for(const [a,b] of sprigs)if(acceptable(a,b))return [a,b];
    for(let v=165;v<442;v+=29)for(let u=111;u<364;u+=27)if(acceptable(u,v))return [u,v];
    return null
 }
 function nextMark(k,d,o,x,z){
    if(o.done)return null;
    if(o.n>=4)return {kind:'finish',x:385,z:527};
    const n=o.n;
    if(k===0)return {kind:'poem',pick:d.option%3,x:336-73*n,z:387};
    if(k===1)return {kind:'rub',pick:o.material<0?d.option:o.material,indices:planRub(o),x:221,z:172+91*n};
    if(k===2){
       const site=flowerSite(o,x,z);
       return site&&{kind:'flower',x:site[0],z:site[1],pick:d.option,angle:d.quarter}
    }
    return {kind:'seal',x:161+146*(n%2),z:241+147*floor(n/2),pick:d.option,angle:d.quarter}
 }

 const BW=1056,BH=750,PW=960,PH=620;
 const number=n=>String(n).padStart(2,'0');
 function mark(ctx,x,y,r,c){
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill()
 }
 function ring(ctx,x,y,r,c,t=1){
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.lineWidth=t;ctx.strokeStyle=c;ctx.stroke()
 }
 function line(ctx,p,c,t=1){
    ctx.beginPath();
    for(let i=0;i<p.length;i++)i?ctx.lineTo(...p[i]):ctx.moveTo(...p[i]);
    ctx.lineWidth=t;ctx.strokeStyle=c;ctx.stroke()
 }
 function text(ctx,s,x,y,size,c,how='center',font='serif',maxW=800){
    ctx.textAlign=how;ctx.textBaseline='middle';
    ctx.font=font==='en'?'600 '+size+'px Georgia,serif':
      (font==='sans'?'600 '+size+'px "PingFang SC",sans-serif':'600 '+size+'px "Songti SC","STSong","Noto Serif CJK SC",serif');
    ctx.fillStyle=c;ctx.fillText(s,x,y,maxW)
 }
 function layer(ctx,x,y,angle,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);draw();ctx.restore()
 }
 function petals(ctx,x,y,s,kind,spin,seal=false){
    const paperTint=['#fffaf0','#ee7f62','#7383bb','#f4c561'];
    const shadow=['#c8af79','#973d31','#384a7b','#a6582a'];
    layer(ctx,x,y,spin,()=>{
      ctx.scale(s,s);
      const n=[6,8,5,12][kind];
      for(let j=0;j<2;j++)for(let p=0;p<n;p++){
        layer(ctx,0,0,TAU*(p+.44*j)/n,()=>{
          const top=(j?28:47)+1.7*sin(3*p+kind),a=[15,15,17,7][kind]*(j?.72:1);
          const dye=ctx.createLinearGradient(0,0,a*.32,-top);
          dye.addColorStop(0,shadow[kind]);dye.addColorStop(1,paperTint[kind]);
          ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(-.74*a,-8,-a*1.44,-top*.99,-.32*a,-top);
          ctx.quadraticCurveTo(.37*a,-top-3,.84*a,-.71*top);
          ctx.quadraticCurveTo(a*1.11,-.48*top,0,1);
          ctx.fillStyle=seal?'#fbe4c0':dye;ctx.fill();
          ctx.strokeStyle=seal?'#8e4638':shadow[kind];ctx.lineWidth=.76;ctx.stroke();
          line(ctx,[[0,-5],[-.16*a,-.43*top],[-.27*a,-top*.81]],seal?'#a64b37':'#fdebbb',.78)
        })
      }
      mark(ctx,0,0,7,seal?ruby:'#c18331');
      for(let j=0;j<9;j++)mark(ctx,5*sin(j*TAU/9),5*cos(j*TAU/9),1.5,'#ffe4a0')
    })
 }
 function star(ctx,x,y,r,color){
    ctx.beginPath();
    for(let i=0;i<8;i++){
       const a=i*PI*.25,k=i%2?r*.24:r;
       ctx[i?'lineTo':'moveTo'](x+k*sin(a),y+k*cos(a))
    }
    ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 function etch(ctx,k,x,y,s,c){
    layer(ctx,x,y,0,()=>{
       ctx.scale(s,s);
       if(k===0){
          ctx.beginPath();ctx.moveTo(-42,14);ctx.lineTo(44,11);ctx.quadraticCurveTo(23,43,-28,31);
          ctx.closePath();ctx.fillStyle=c;ctx.fill();
          line(ctx,[[2,-41],[2,9]],c,2.8);
          line(ctx,[[-33,4],[-3,-39],[-3,4],[-33,4]],c,2.6);
          line(ctx,[[9,-25],[33,5],[9,5],[9,-25]],c,2.6)
       }else if(k===1){
          for(let a of [-.92,-.45,0,.45,.92])layer(ctx,0,21,a,()=>{
             ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-25,-24,0,-54);
             ctx.quadraticCurveTo(25,-24,0,0);ctx.lineWidth=2.2;ctx.strokeStyle=c;ctx.stroke()
          });
          line(ctx,[[-31,31],[31,31]],c,2)
       }else if(k===2){
          ring(ctx,0,0,39,c,1.6);ring(ctx,0,0,34,c,1.3);
          star(ctx,0,0,32,c);layer(ctx,0,0,.785,()=>star(ctx,0,0,21,c))
       }else{
          for(let j=0;j<5;j++){
             ctx.beginPath();ctx.moveTo(-43,8*j+1);
             ctx.bezierCurveTo(-19,8*j+1,-15,-33+7*j,5,7*j-31);
             ctx.bezierCurveTo(36,7*j-29,13,14+6*j,44,11+6*j);
             ctx.strokeStyle=c;ctx.lineWidth=2.7;ctx.stroke()
          }
       }
    })
 }
 function grain(ctx,w,h,dark){
    ctx.save();
    for(let j=0;j<540;j++){
       const a=R8.hash(j,741),x=R8.hash(j,512)*w,y=R8.hash(j,919)*h;
       ctx.fillStyle=dark?(a>.48?'#ffffff08':'#00000013'):(a>.56?'#ffffff54':'#62401b11');
       ctx.fillRect(x,y,.38+a*.84,.77+a*2.05)
    }
    ctx.restore()
 }
 function inlay(ctx,k){
    const w=BW/2,h=BH/2;
    ctx.save();
    ctx.beginPath();ctx.rect(29,29,BW-58,BH-58);ctx.clip();
    if(k===0){
       for(let j=0;j<60;j++){
          const a=(j+.5)*TAU/60,s=sin(a),c=cos(a),long=j%5===0;
          line(ctx,[[w+206*s,h+125*c],[w+s*(long?285:222),h+c*(long?176:137)]],
             long?'#ffe2a655':'#ffe2a62c',long?1.7:1.2)
       }
       for(let x of [160,897])for(let y of [119,632]){
          for(let r of [23,31,45])ring(ctx,x,y,r,'#e2bc7b44',.87);
          layer(ctx,x,y,-.287,()=>star(ctx,0,0,31,'#ffe3a6a0'));
          layer(ctx,x,y,.497,()=>star(ctx,0,0,19,'#efc9908b'))
       }
    }else if(k===1){
       for(const x of [149,895])for(const y of [125,650]){
          ctx.globalAlpha=.68;
          for(let j=0;j<3;j++){
             const u=x+(j-1)*52,v=y+(j%2?3:28);
             for(const z of [21,28]){
                ctx.beginPath();ctx.arc(u,v,z,.51,TAU+.04);
                ctx.strokeStyle='#e7d39784';ctx.lineWidth=1.2;ctx.stroke()
             }
          }
          etch(ctx,1,x,y-19,1.156,'#efd48c');
          ctx.globalAlpha=1
       }
    }else if(k===2){
       const stars=Array.from({length:114},(_,j)=>[47+R8.hash(j,43)*964,43+R8.hash(j,172)*651]);
       for(let j=0;j<stars.length;j++){
          const [x,y]=stars[j];
          for(let i=0;i<j;i++){
             const q=stars[i],d=hypot(q[0]-x,q[1]-y);
             if(d>44&&d<104&&j%3===0)line(ctx,[q,[x,y]],'#b8ddea38',.961)
          }
          if(j%6===0)star(ctx,x,y,6,'#deeeebcf');else mark(ctx,x,y,1.79,'#a1caddb5')
       }
       layer(ctx,w,h,-.311,()=>{
          for(let j=0;j<2;j++){
             ctx.beginPath();ctx.ellipse(0,0,453+j*11,194+j*11,0,0,TAU);
             ctx.lineWidth=1.6;ctx.strokeStyle='#9bc5ea63';ctx.stroke()
          }
       })
    }else{
       // Scallop courses engraved into the oxblood lacquer.
       for(let j=-1;j<7;j++)for(let i=-1;i<7;i++){
          const u=i*186+(j%2?93:0),v=j*136;
          for(let a=0;a<7;a++){
             ctx.beginPath();ctx.arc(u,v,57+a*6.1,PI,TAU);
             ctx.strokeStyle=a===6?'#ffe2ad63':'#efbc942b';ctx.lineWidth=a===6?2.1:1.13;ctx.stroke()
          }
       }
    }
    ctx.restore()
 }

 function tile(ctx,k,x,y,n,s,turn,special,old){
    const g=ctx.createLinearGradient(x,y-39,x,y+39);
    g.addColorStop(0,old?'#132d31':s?'#f6dfad':'#f1d6a5');g.addColorStop(1,old?'#1c3744':s?'#a36f3f':'#966536');
    mark(ctx,x+2,y+7,39,'#091d2670');mark(ctx,x,y,39,g);
    mark(ctx,x,y,34,old?'#1b3539':'#244446');
    ring(ctx,x,y,31,s?'#f8dcc2':'#749592',1);
    if(s){
       ring(ctx,x,y,44,'#fff3bb',4);
       star(ctx,x,y+53,7,'#ffdeb0')
    }
    if(old){
       if(turn!=null){
          ring(ctx,x,y,23,turn?'#b3dcf6':'#f4a585',2);
          etch(ctx,k,x,y,.32,turn?'#a0ccf3':'#f5b08c')
       }else line(ctx,[[x-7,y],[x+7,y]],'#718886',2)
    }else{
       for(let i=0;i<n;i++){
         const a=n===2?PI*.5+PI*i:TAU*i/3,r=n===1?0:n===2?12:15;
         const u=x+sin(a)*r,v=y-cos(a)*r,g=ctx.createRadialGradient(u-3,v-3,1,u,v,9);
         g.addColorStop(0,'#fffef3');g.addColorStop(.57,'#ffeecf');g.addColorStop(1,'#c39962');
         mark(ctx,u,v,9,g)
       }
    }
    if(special){
       if(k===1)etch(ctx,1,x+31,y-29,.449,'#ffdd76');
       else star(ctx,x+28,y-27,11,'#f7d88b')
    }
 }
 function paintBoard(ctx,w,h,b,g,pick,preview=false){
    const k=b.k,rule=chart[k],sea=rule.sea;
    ctx.save();ctx.scale(w/BW,h/BH);
    const c=ctx.createRadialGradient(505,274,54,487,338,720);
    c.addColorStop(0,rule.edge);c.addColorStop(.68,sea);c.addColorStop(1,'#14282e');
    ctx.fillStyle=c;ctx.fillRect(0,0,BW,BH);
    grain(ctx,BW,BH,true);
    ctx.lineCap='round';
    for(let j=0;j<(k<2?19:6);j++){
       ctx.beginPath();
       for(let i=0;i<=136;i++){
          const t=i*TAU/136,R=1+j*.027;
          const a=BW/2+(298+15*cos(t*5+j*.15))*R*sin(t),v=BH/2+(182+14*sin(t*3+.14*j))*R*cos(t);
          ctx[i?'lineTo':'moveTo'](a,v)
       }
       ctx.strokeStyle=j%4?'#dfe5c216':'#eff0c224';ctx.lineWidth=j%4?.9:1.35;ctx.stroke()
    }
    inlay(ctx,k);
    for(let s of [10,16,25]){
       ctx.lineWidth=s===10?2:1;ctx.strokeStyle=s===16?'#b2b288':'#cfb083';
       ctx.strokeRect(s,s,BW-2*s,BH-2*s)
    }
    for(let a of [-1,1])for(let e of [-1,1]){
       const u=BW/2+a*(BW/2-61),v=BH/2+e*(BH/2-59);
       star(ctx,u,v,18,'#e0c287');ring(ctx,u,v,24,'#b99568',1.3)
    }
    const at=i=>[BW*(.5+b.marks[i].x/b.w),BH*(.5+b.marks[i].z/b.d)];
    const path=b.marks.map((_,i)=>at(i));
    line(ctx,path,'#171e21',8);line(ctx,path,'#ddba75',3.5);
    for(let j=0;j<path.length-1;j++){
       const a=path[j],b=path[j+1],u=(a[0]+b[0])/2,v=(a[1]+b[1])/2;
       layer(ctx,u,v,Math.atan2(b[1]-a[1],b[0]-a[0]),()=>line(ctx,[[-4,-5],[2,0],[-4,5]],'#ffecc0',2.4))
    }
    const chosen=g.legal[pick]?.index;
    for(let j=0;j<b.marks.length;j++){
       const cell=b.marks[j],[x,z]=path[j];
       tile(ctx,k,x,z,cell.n,!preview&&chosen===j,g.owner[j],cell.hot||k===0&&j===b.last,j<=g.at);
       if(!preview&&g.legal.some(q=>q.index===j))ring(ctx,x,z,46,'#f6d495',1.4)
    }
    const X=BW/2,Y=BH/2;
    layer(ctx,X,Y,0,()=>{
       ctx.scale(1.72,1);
       mark(ctx,0,0,112,'#0a212997');ring(ctx,0,0,112,'#dfb47d',1.6);ring(ctx,0,0,106,'#86ad9a',1)
    });
    if(preview){
       etch(ctx,k,X,Y-44,.78,'#f3d190');
       text(ctx,rule.name,X,Y+14,38,'#f4e5c0');
       text(ctx,rule.sign,X,Y+55,16,'#d7b880','center','en')
    }else{
       text(ctx,g.done?(g.win<0?'双帆同抵':names[g.win]+'胜'):names[g.turn]+'掌舵',X,Y-56,26,'#f9e4b5');
       text(ctx,names[0],X-95,Y-8,22,'#ffd6b4');
       text(ctx,names[1],X+95,Y-8,22,'#cae9f7');
       text(ctx,g.score[0],X-95,Y+31,38,'#ffe1c4','center','en');
       text(ctx,g.score[1],X+95,Y+31,38,'#d4f3ff','center','en');
       etch(ctx,k,X,Y+16,.634,g.done?'#ffdb87':'#d3ae70')
    }
    text(ctx,'起',X,55,22,'#ffeece');
    text(ctx,'终',path.at(-1)[0]-44,path.at(-1)[1]-47,21,'#ffe5b8');
    text(ctx,'K     /     '+(11+k)+'01',X,BH-52,20,'#f3dec1','center','en');
    ctx.restore()
 }

 function leaf(ctx,x,y,len,wide,angle,c,detail=6){
    layer(ctx,x,y,angle,()=>{
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(-wide*.793,-.341*len,-wide*.91,-.653*len,.053*wide,-len);
      ctx.quadraticCurveTo(1.031*wide,-.491*len,0,0);ctx.fillStyle=c;ctx.fill();
      ctx.clip();
      line(ctx,[[0,0],[-.027*wide,-len*.514],[.053*wide,-len]],'#f0d699',.9);
      for(let j=1;j<detail;j++)for(const s of [-1,1]){
        const t=j/detail;
        line(ctx,[[0,-len*t],[sin(t*PI)*s*wide*.386,-len*(t+.112)]],'#fde1a991',.61)
      }
    })
 }
 function specimen(ctx,index){
    const l=['#83642e','#699361','#586d51','#6d795c'][index],dark=green;
    if(index===0){
       for(let i=-6;i<=6;i++)leaf(ctx,231,334,178-abs(i)*8,36,i*.196,i%2?dark:l,10);
       line(ctx,[[231,334],[217,421],[192,499]],l,5)
    }else if(index===1){
       leaf(ctx,191,491,354,211,.258,l,15);
       line(ctx,[[183,521],[217,416],[243,327]],dark,3)
    }else{
       const fern=index===2,n=fern?17:8;
       line(ctx,[[156,494],[217,323],[251,249],[316,155]],dark,3.7);
       for(let j=1;j<n;j++){
          const u=j/n,x=156+153*u-14*sin(PI*u),y=494-329*u;
          for(const s of [-1,1])leaf(ctx,x,y,fern?93-33*u:86-22*u,fern?17:35,
             s*(fern?1.058:.92)+.334,l,4)
       }
    }
 }
 function rubbing(ctx,kind,cells,done){
    ctx.save();ctx.globalAlpha=.166;specimen(ctx,kind);ctx.restore();
    ctx.save();
    if(!done){
       ctx.beginPath();
       for(let j=0;j<cellCount;j++)if(cells[j]){
          const x=j%cols*318/cols,z=floor(j/cols)*408/rows;
          ctx.rect(76+x,124+z,319/cols+1.1,409/rows+1.1)
       }
       ctx.clip()
    }
    specimen(ctx,kind);ctx.restore();
    for(let j=0;j<4;j++){
       const a=0|j*cellCount/4,b=0|(j+1)*cellCount/4;
       let n=0;for(let v=a;v<b;v++)n+=cells[v];
       line(ctx,[[57,135+96*j],[57,211+96*j]],'#cab487',2);
       line(ctx,[[57,135+96*j],[57,135+96*j+76*n/(b-a)]],'#416059',3.2)
    }
 }
 function seal(ctx,x,y,w,k,rot,red=false){
    layer(ctx,x,y,rot*PI*.5,()=>{
       const c=red?'#b14632':'#235664',r=w/2;
       ctx.fillStyle=c;ctx.fillRect(-r,-r,w,w);
       ctx.strokeStyle='#f4d7ab';ctx.lineWidth=1.6;
       ctx.strokeRect(-r+4,-r+4,w-8,w-8);
       if(k===2)petals(ctx,0,0,w/122,3,.071,true);
       else etch(ctx,[3,2,1,0][k],0,0,w/108,'#f9dbbb');
       for(let i=0;i<54;i++){
          const u=R8.hash(i,7331)*w-r,v=R8.hash(i,3)*w-r;
          ctx.fillStyle='#fae3ad6a';ctx.fillRect(u,v,1,.71+1.56*R8.hash(i,46))
       }
    })
 }
 function thread(ctx,e){
    const x=e.x,z=e.z;
    const curve=(d,u,col)=>{
       ctx.beginPath();ctx.moveTo(x,z);ctx.quadraticCurveTo(x+d,417,232+u,503);
       ctx.strokeStyle=col;ctx.lineWidth=2.9;ctx.stroke()
    };
    curve(17-6*e.pick,8*e.pick,'#51623d');
    leaf(ctx,lerp(232,x,.62),lerp(501,z,.55),52,19,x<228?-.68:.69,'#879262');
    leaf(ctx,lerp(232,x,.44),lerp(501,z,.31),34,16,.67,'#536848')
 }
 function brushed(ctx,stroke){
    const dots=stroke.path;
    if(!dots.length)return;
    const hue=['#203b44','#a6402f','#285e48','#625488'][stroke.tone];
    const [x,y]=dots[0];mark(ctx,x,y,1.85,hue);
    ctx.lineCap=ctx.lineJoin='round';
    for(let i=1;i<dots.length;i++){
       const a=dots[i-1],b=dots[i],gap=hypot(b[0]-a[0],b[1]-a[1]);
       const width=limit(4.46-.119*gap,1.51,4.48)*(i===dots.length-1?.753:1);
       line(ctx,[a,b],hue,width)
    }
 }
 function paintPage(ctx,w,h,k,d,o,preview,live){
    const q=journals[k];
    ctx.save();ctx.scale(w/PW,h/PH);
    const base=ctx.createLinearGradient(0,0,PW,4);
    for(const [t,c] of [[0,'#ddc698'],[.028,'#fff2d8'],[.40,'#f7e9c8'],[.469,'#f0dfbb'],
      [.492,'#cbb792'],[.5,'#94785c'],[.517,'#e5cfa9'],[.542,'#fbeccf'],[.884,'#fff4df'],[1,'#eddbb5']])base.addColorStop(t,c);
    ctx.fillStyle=base;ctx.fillRect(0,0,PW,PH);
    grain(ctx,PW,PH,false);
    ctx.fillStyle=q.theme;ctx.fillRect(42,38,6,41);
    text(ctx,q.name,67,60,29,q.theme,'left');
    text(ctx,q.sign,425,60,15,'#816749','right','en',218);
    text(ctx,'湾心  ·  '+(15+k)+'01',531,59,21,q.theme,'left');
    text(ctx,'M O O N   B A Y',910,59,14,'#916d42','right','en');
    for(const [x,end] of [[44,425],[531,910]]){
       line(ctx,[[x,94],[end,94]],'#ac8c57',1.08);
       line(ctx,[[x,548],[end,548]],'#ac8c57',1.13)
    }
    for(let i=0;i<7;i++){
       const z=161+i*55;
       line(ctx,[[529,z],[916,z]],'#aa955756',1.07);
       mark(ctx,528,z,1.65,'#866842')
    }
    if(k===0){
       for(let j=0;j<4;j++){
          const x=336-j*73,write=o.items[j],word=q.rows[j][write?.pick||0];
          line(ctx,[[x+35,142],[x+35,466]],'#baa47196',.88);
          for(let n=0;n<5;n++){
             const c=word[n];
             if(n!==0&&!write||write?.limit&&n>=write.limit)continue;
             text(ctx,c,x,172+61*n,37,n===0?'#a23e2f':green)
          }
       }
       if(!preview&&o.n<4)ring(ctx,336-o.n*73,172,28,'#ba7c35',2.75);
       text(ctx,'月　色　入　怀',236,492,19,'#76503c')
    }else if(k===1){
       rubbing(ctx,o.material<0?d.option:o.material,live?.kind==='rub'?live.cells:o.cells,o.done||o.n===4)
    }else if(k===2){
       ctx.save();ctx.globalAlpha=.46;
       for(const t of [-.57,-.35,.13,.286,.60])leaf(ctx,224,495,167,19,t,'#a0996f');
       ctx.restore();
       o.items.forEach(e=>thread(ctx,e));
       for(let i=0;i<o.items.length;i++){
          const e=o.items[i];petals(ctx,e.x,e.z,1.078,e.pick,.314+PI/2*e.angle);
       }
       if(!o.done)for(const [u,v] of sprigs)if(!o.items.some(e=>hypot(e.x-u,e.z-v)<81)){
          ring(ctx,u,v,29,'#b79d6e',1.4);star(ctx,u,v,9,'#927f65')
       }
       layer(ctx,232,479,-.172,()=>{ctx.fillStyle='#e9ce8dc9';ctx.fillRect(-46,-11,92,22);
          for(let j=-3;j<4;j++)star(ctx,j*12,0,4,'#ab6a3b')})
    }else{
       ctx.strokeStyle='#ac8b56';ctx.lineWidth=2;ctx.strokeRect(77,157,315,315);
       for(let n=0;n<4;n++){
          const x=161+146*(n%2),z=241+147*floor(n/2),e=o.items[n];
          if(e)seal(ctx,x,z,136,e.pick,e.angle,n%2===0);
          else{
            ctx.strokeStyle=n===o.n?'#a74434':'#b39e74';ctx.lineWidth=n===o.n?3:1;
            ctx.strokeRect(x-67,z-67,134,134);star(ctx,x,z,10,n%2===0?ruby:green)
          }
       }
       text(ctx,'一人两印　·　轮流盖下',236,501,18,q.theme)
    }
    if(o.done){seal(ctx,402,508,42,k,0,true);text(ctx,'合  作',357,506,15,ruby,'right')}
    text(ctx,o.done?'双莓藏记':'手作页',46,582,16,q.theme,'left');
    text(ctx,number(k+1),425,582,17,q.theme,'right','en');
    text(ctx,'随  笔',532,582,16,q.theme,'left');
    text(ctx,'K  /  '+(15+k)+'01',912,582,16,q.theme,'right','en');
    ctx.save();ctx.beginPath();ctx.rect(522,102,403,434);ctx.clip();
    if(preview){
       const phrases=['风很轻，灯一直亮着。','风把树影留给了纸。','把花季压进这本书。','两方朱砂，两方靛青。'];
       text(ctx,phrases[k],547,145,24,q.theme,'left');
       leaf(ctx,703,436,209,58,.572,'#82986b');
       leaf(ctx,711,436,176,50,-.685,'#5b755a');
       petals(ctx,734,267,.97,k,.958)
    }else{
       if(!o.marks.length&&!live)text(ctx,'在横线上用手指或鼠标写画',544,148,19,'#a39277','left');
       for(const stroke of o.marks)brushed(ctx,stroke);
       if(live?.kind==='line')brushed(ctx,live)
    }
    ctx.restore();ctx.restore()
 }

 // Soft bevels are drawn from short horizontal sections. Every foot, shade
 // and nib has a support; only a token in transit leaves its brass socket.
 function fillet(m,x,y,z,w,h,d,r,c,s){rounded(m,x,y,z,w,h,d,r,c,s,3)}
 function rim(m,x,z,y,w,d,h,b,c,s){
    for(const k of [-1,1]){
       m.panel(x,y,z+k*d/2,w+b,h,b,c,s);m.panel(x+k*w/2,y,z,b,h,d-b,c,s)
    }
 }
 function bead(m,x,y,z,r,c,s){
    lathe(m,x,y-r,z,[[0,0],[.83*r,.453*r],[r,r],[.83*r,1.547*r],[0,2*r]],c,s,8)
 }
 function arch(m,x,y,z,r,thick,shade,angle=0,arc=TAU,n=18){
    let last;
    for(let j=0;j<=n;j++){
       const a=arc*j/n,p=[x+r*cos(a)*cos(angle),y+r*sin(a),z-r*cos(a)*sin(angle)];
       if(last)m.pole(last,p,thick,shade,metal,5);last=p
    }
 }
 function sprout(m,start,end,w,shade,dye=mat){
    const [x,y,z]=start,[a,b,c]=end,L=hypot(x-a,z-c)||1;
    const u=(c-z)/L,v=(x-a)/L;
    function p(t,k){
       const h=sin(PI*t),f=1.41*t-.41*t*t;
       return [lerp(x,a,f)+h*w*u*k,lerp(y,b,t)+h*w*(1.05+.37*k*k),
               lerp(z,c,f)+h*w*v*k]
    }
    for(let i=0;i<4;i++)for(const k of [-1,1]){
       const a=i/4,b=(i+1)/4;
       m.face(p(a,0),p(a,k),p(b,k),p(b,0),shade,dye)
    }
 }
 function relief(m,k,hue){
    // The silhouettes are visible across the room: a bowed sail, an open
    // lotus, a little armillary instrument and a scalloped wave carving.
    lathe(m,0,0,0,[[0,0],[.046,0],[.053,.006],[.052,.012],[.043,.015],[.036,.020],[0,.020]],hue,mat,17);
    m.disc(0,.009,0,.0537,.0033,pale,metal,16);
    m.disc(0,.021,0,.035,.004,brass,metal,15);
    if(k===0){
       const hull=(t,s)=>[.119*(t-.5),.024+.017*(2*t-1)**2,.023*s*sin(t*PI)];
       for(const s of [-1,1])for(let i=0;i<9;i++){
          const a=i/9,b=(i+1)/9,F=(t,u)=>{
             const p=hull(t,s);return [p[0]*(.856+.144*u),p[1]+.015*u,p[2]*(.445+u*.555)]
          };
          m.face(F(a,0),F(b,0),F(b,1),F(a,1),hue,mat);
          m.face(F(a,1),F(b,1),hull(b,0),hull(a,0),pale,metal)
       }
       m.pole([0,.036,0],[0,.142,0],.0025,brass,metal,6);
       for(const s of [-1,1]){
          const high=s<0?.133:.107;
          for(let j=0;j<7;j++){
             const p=(v,u)=>[s*(.003+u*(1-v)*.049),lerp(.049,high,v)+.011*u,(1-v)*.017*sin(PI*u)];
             for(let i=0;i<4;i++){
                const a=i/4,b=j/7;
                m.face(p(b,a),p(b+.142857,a),p(b+.142857,a+.25),p(b,a+.25),i===0?pale:s<0?paper:hue,mat)
             }
          }
       }
       bead(m,0,.143,0,.0044,pale,metal)
    }else if(k===1){
       for(let i=0;i<14;i++){
          const a=i*TAU/14,R=i%2?.057:.036;
          sprout(m,[0,.023,0],[R*sin(a),i%2?.058:.098,R*cos(a)],.0168,i%2?hue:paper)
       }
       lathe(m,0,.022,0,[[.011,0],[.008,.047],[.014,.065],[.011,.071],[0,.073]],brass,metal,9);
       bead(m,0,.103,0,.0145,hue,mat)
    }else if(k===2){
       lathe(m,0,.023,0,[[.027,0],[.018,.008],[.009,.026],[.021,.031],[.008,.037]],pale,metal,12);
       for(const a of [0,1.32])arch(m,0,.091,0,.043,.0032,brass,a);
       m.pole([-.021,.047,0],[.021,.135,0],.003,pale,metal,6);
       bead(m,0,.091,0,.024,hue,mat);bead(m,.022,.138,0,.0052,paper,mat)
    }else{
       m.pole([0,.02,0],[0,.052,0],.018,pale,metal,8);
       const P=(j,k)=>{
          const a=(j/16-.5)*2.122,d=.098*k;
          return [d*.775*sin(a),.032+d*cos(a),.005+.028*sin(PI*k)-.012*k*(j%2)]
       };
       for(let j=0;j<16;j++)for(let a=0;a<5;a++){
          const u=a/5;
          m.face(P(j,u),P(j,u+.2),P(j+1,u+.2),P(j+1,u),j%2?hue:paper,mat)
       }
       bead(m,0,.051,.024,.0178,brass,metal)
    }
 }
 function carved(parent,name,k,color){
    const obj=R8.group(name,parent);
    const m=R8.model(obj,false);relief(m,k,color);m.end();return obj
 }
 function boardBase(m,k){
    const {trim,body,dark}=chart[k];
    fillet(m,0,.014,0,1.368,.047,.978,.09,ebony,wood);
    fillet(m,0,.059,0,1.296,.023,.916,.074,trim,metal);
    if(k===0||k===2){
       for(const i of [-1,1])for(const j of [-1,1]){
          const a=i*.538,b=j*.373;
          lathe(m,a,.08,b,[[.052,0],[.061,.012],[.051,.032],[.036,.235],[.074,.281],[.069,.308]],body,wood,11);
          for(let d of [.014,.284])m.disc(a,.08+d,b,.063,.01,trim,metal,12)
       }
       for(let i of [-1,1]){
          m.panel(0,.145,i*.373,1.054,.063,.061,body,wood);
          if(k===2)for(let j of [-1,1])m.pole([.46*j,.132,.375*i],[0,.34,.375*i],.018,trim,metal,6)
       }
    }else{
       // A fluted oval pedestal with a narrow brushed kick plate.
       lathe(m,0,.077,0,[[.396,0],[.368,.025],[.303,.147],[.336,.231],[.423,.281],[.424,.313]],body,wood,28,1.348,.968);
       for(let i=0;i<34;i++){
          const a=i*TAU/34;
          m.pole([.498*cos(a),.099,.364*sin(a)],[.499*cos(a),.362,.369*sin(a)],.016,i%5===0?trim:body,i%5===0?metal:wood,6)
       }
    }
    fillet(m,0,.347,0,1.507,.049,1.134,.077,body,wood);
    fillet(m,0,.395,0,1.571,.018,1.16,.069,trim,metal);
    fillet(m,0,.412,0,1.607,.057,1.209,.072,body,wood);
    fillet(m,0,.468,0,1.536,.012,1.138,.037,dark,mat);
    rim(m,0,0,.481,1.476,1.053,.006,.009,trim,metal);
    rim(m,0,0,.481,1.493,1.079,.004,.004,pale,metal);
    for(let a of [-1,1])for(let b of [-1,1]){
       m.disc(.764*a,.472,b*.547,.019,.009,trim,metal,10);
       m.disc(.764*a,.477,b*.547,.007,.005,dark,mat,7)
    }
 }
 // Thread real nacre into the sockets in reverse route order. Shorten
 // one instance batch as the water covers visited and skipped landfalls.
 let nacre=null,polish=null;
 function pearls(rec){
    if(!nacre){
       nacre=new T.SphereGeometry(1,9,6);
       polish=new T.MeshPhongMaterial({color:0xffedd1,shininess:54,specular:0xffefd8,
           emissive:0x443831});
       polish.name='手磨 · 珍珠母'
    }
    const {marks,w,d}=rec.board;
    const total=marks.reduce((n,p)=>n+p.n,0);
    const batch=rec.nacre=new T.InstancedMesh(nacre,polish,total);
    batch.name=rec.spec.name+' · 螺钿珠';batch.receiveShadow=true;
    const m=new T.Matrix4();
    rec.left=[];let pos=0;
    for(let j=marks.length-1;j>=0;j--){
       const v=marks[j],n=v.n;
       rec.left[j]=pos;
       for(let i=0;i<n;i++){
          const a=n===2?PI*.5+PI*i:TAU*i/3,r=n===1?0:n===2?12:15;
          m.makeScale(.01258,.0098,.01259);
          m.setPosition(v.x+sin(a)*r*w/BW,rec.h+.0071,v.z-cos(a)*r*d/BH);
          batch.setMatrixAt(pos++,m)
       }
    }
    rec.left.push(total);batch.computeBoundingSphere();rec.anchor.add(batch)
 }
 function makeBoard(rec){
    const anchor=R8.group(rec.spec.name+' · 雕纹棋桌',rec.parent,5.797,0,3.727);
    rec.anchor=anchor;rec.h=.4817;
    const q=R8.model(anchor,false);boardBase(q,rec.k);
    const b=rec.board=course(rec.k);
    for(let j=0;j<=b.last;j++){
       const {x,z}=b.marks[j];
       // A true ring, open in the centre. No flat disc covers the pearls.
       for(let u=0;u<18;u++){
          const p=(i,inner)=>[x+(.0535-inner*.0033)*sin(i*TAU/18),.4836+inner*.004,
             z+(.0535-inner*.0033)*cos(i*TAU/18)];
          q.face(p(u,0),p(u+1,0),p(u+1,1),p(u,1),j%2?brass:pale,metal)
       }
    }
    q.end();pearls(rec);
    rec.pieces=[0,1].map(i=>carved(anchor,names[i]+' · '+rec.spec.name,rec.k,shipColors[i]));
    const seal=R8.group('抵港 · 纪念金章',anchor,0,.485,.018);
    const m=R8.model(seal,false);
    lathe(m,0,0,0,[[.041,0],[.044,.006],[.041,.017],[.028,.022],[.024,.03],[.012,.034]],brass,metal,17);
    for(let i=0;i<6;i++){
       const a=i*TAU/6;
       sprout(m,[0,.032,0],[.041*sin(a),.061,.041*cos(a)],.013,0xffda7c,metal)
    }
    bead(m,0,.067,0,.017,0xdd6c49,mat);m.end();rec.prize=seal;
    const cursor=R8.group('航线 · 活动铜环',anchor);
    const u=R8.model(cursor,false);
    u.hoop(0,0,0,.0601,.0029,0xffdf88,lights,'y',24);
    u.end();rec.cursor=cursor;
    rec.w=b.w;rec.depth=b.d;settleBoard(rec,tally(b,[]),0,true)
 }
 function berth(b,n,i){
    if(n<0)return {x:i?.588:-.588,z:.374};
    return b.marks[n]
 }
 function settleBoard(rec,g,pick,preview){
    for(let i=0;i<2;i++){
       const dest=berth(rec.board,g.docks[i],i);
       rec.pieces[i].position.set(dest.x,rec.h+.001,dest.z);
       rec.pieces[i].rotation.set(0,(i?-1:1)*.331,0)
    }
    rec.nacre.count=rec.left[g.at<0?rec.left.length-1:g.at];
    rec.prize.visible=g.done;
    rec.prize.scale.setScalar(1);
    rec.cursor.visible=!preview&&!g.done;
    if(rec.cursor.visible){
       const d=rec.board.marks[g.legal[pick]?.index??g.legal[0].index];
       rec.cursor.position.set(d.x,rec.h+.011,d.z)
    }
 }

 function lamp(m,k,accent){
    const x=1.045,z=-.194;
    lathe(m,x,0,z,[[.139,0],[.143,.017],[.139,.024],[.096,.039],[.048,.042],[.027,.083]],accent,stone,21);
    m.disc(x,.024,z,.145,.008,brass,metal,21);
    m.pole([x,.041,z],[x,.644+k*.008,z],.014,brass,metal,9);
    for(const h of [.086,.416,.451])m.disc(x,h,z,.027,.017,ebony,mat,9);
    const y=.445+k*.008;
    const q=[[.191,0],[.197,.009],[.169,.134],[.136,.189],[.062,.215],[.024,.22]];
    lathe(m,x,y,z,q,0xf3dfbb,fabric,28);
    lathe(m,x,y,z,[[.197,0],[.197,.011],[.193,.015]],brass,metal,29);
    m.disc(x,y+.009,z,.19,.004,0xffdc9a,lights,25);
    for(let i=0;i<20;i++){
       const a=i/20*TAU;
       m.pole([x+.197*cos(a),y+.013,z+.197*sin(a)],[x+.169*cos(a),y+.133,z+.169*sin(a)],.0028,0xcaaa7d,mat,4)
    }
    bead(m,x,y+.221,z,.029,pale,metal);
    m.pole([x-.146,y+.014,z],[x-.146,.266,z],.002,brass,metal,4);
    bead(m,x-.146,.257,z,.013,accent,mat)
 }
 function makePaper(rec){
    const k=rec.k,tone=rec.spec.cover;
    // The original table stays in the room. Align the spine and working
    // edge with the desk chair on the negative-Z side.
    const anchor=rec.anchor=R8.group(rec.spec.name+' · 工具与手帐',rec.parent,8.037,.922,4.355,PI);
    const m=R8.model(anchor,false);
    fillet(m,0,.0002,0,1.498,.009,.934,.042,tone,fabric);
    rim(m,0,0,.0096,1.453,.883,.0025,.003,0xdfc99c,mat);
    fillet(m,0,.0095,0,1.284,.018,.836,.019,0x623e31,wood);
    for(const side of [-1,1]){
       fillet(m,.309*side,.027,0,.612,.026,.787,.013,0xe8d4ae,stone);
       for(const j of [1,2,3])for(const f of [-1,1]){
          m.panel(.309*side,.028+j*.005,f*.3935,.576,.0015,.0019,0xb19370,mat)
       }
       m.panel(.618*side,.04,0,.005,.026,.754,0xe7cb9c,mat);
       m.panel(side*.308,.0274,.395,.596,.001,.006,brass,metal)
    }
    for(let j=0;j<3;j++){
       const x=.637,z=-.22+.144*j;
       m.panel(x,.033+j*.004,z,.098,.004,.087,[0xaf513b,0x556865,0xcf9141][j],fabric);
       for(let a=0;a<j+1;a++)m.panel(x+.022,.036+j*.004,z+(a-j*.5)*.015,.017,.001,.003,paper,mat)
    }
    for(let k of [-1,1]){
       m.panel(k*.012,.046,0,.019,.014,.776,0xbea37b,fabric);
       m.panel(k*.639,.026,k*.384,.014,.006,.066,pale,metal)
    }
    const ribbon=-.347+k*.073;
    m.panel(ribbon,.045,.43,.046,.004,.127,0x94382c,fabric);
    m.face([ribbon-.023,.047,.493],[ribbon+.023,.047,.493],[ribbon+.023,.047,.522],[ribbon,.047,.506],0x94382c,fabric);
    // Stationery on the left, writing tools on the right.
    lamp(m,k,tone);
    const shelf=-1.009;
    fillet(m,shelf,.001,.228,.447,.021,.339,.045,ebony,wood);
    fillet(m,shelf,.022,.228,.395,.004,.294,.025,0x723936,fabric);
    for(let j=0;j<2;j++){
       const x=-1.137+.133*j;
       m.disc(x,.045,.212,.059,.033,brass,metal,12);
       m.disc(x,.066,.212,.057,.012,0x3d291f,mat,13);
       m.disc(x,.073,.212,.051,.005,j?tone:0x9d3328,mat,15)
    }
    for(let j=0;j<2;j++){
       const x=.941+j*.178,z=.229+j*.067;
       lathe(m,x,0,z,[[.061,0],[.069,.034],[.068,.103],[.038,.128],[.041,.168]],j?0x7f3931:ink,mat,13);
       m.disc(x,.164,z,.046,.015,brass,metal,14);
       m.disc(x,.188,z,.038,.033,j?cedar:tone,wood,11);
       m.disc(x,.11,z,.074,.009,pale,metal,14)
    }
    if(k===0||k===2){
       const u=-1.064,z=-.254;
       lathe(m,u,.001,z,[[.082,0],[.115,.049],[.127,.117],[.093,.203],[.058,.263],[.066,.283],[.052,.285],[.054,.253]],
          k===0?0x9cc6ba:0xe2cba5,mat,19);
       m.disc(u,.268,z,.061,.015,brass,metal,16);
       for(let i=0;i<(k===0?4:7);i++){
          const a=i*2.4,r=.098+.058*sin(a),end=[u+r*cos(a),.458+.071*sin(i*4.1),z+r*sin(a)];
          m.pole([u,.25,z],end,.0044,0x4c6d55,wood,5);
          sprout(m,[u,.271,z],[u+.167*sin(a-.367),end[1]-.028,z+.131*cos(a)],.029,i%2?0x607e48:0x416354);
          if(k===2||i===0){
             for(let j=0;j<6;j++){
                const b=TAU*j/6;
                sprout(m,end,[end[0]+.062*cos(b),end[1]+.024,end[2]+.062*sin(b)],.022,
                   i%3===0?paper:i%3===1?0xdb7858:0xdc9e39)
             }
             bead(m,end[0],end[1]+.022,end[2],.013,brass,metal)
          }
       }
    }else if(k===1){
       fillet(m,-1.028,.003,-.224,.416,.043,.384,.026,0x6c5741,wood);
       fillet(m,-1.028,.046,-.224,.383,.019,.356,.014,0xb4a772,metal);
       for(let i=0;i<7;i++){
          const end=[-.987+.117*cos(i*2.8),.069,-.378+.033*i];
          sprout(m,[-1.092,.066,-.086],end,.03,0x52604b,metal)
       }
       m.pole([-.821,.049,-.123],[-.821,.049,-.346],.031,ebony,wood,9)
    }else{
       fillet(m,-1.019,.001,-.205,.397,.062,.377,.014,cedar,wood);
       for(let a of [-1,1])for(let b of [-1,1]){
          const x=-1.019+.088*a,z=-.205+.075*b,c=a<0?tone:0xcdb787;
          fillet(m,x,.063,z,.107,.117,.107,.007,c,stone);
          m.panel(x,.141,z,.109,.009,.109,brass,metal);
          lathe(m,x,.18,z,[[.038,0],[.022,.012],[.031,.033],[.029,.048],[.008,.049]],c,stone,10)
       }
    }
    for(const j of [0,1]){
       const u=.811,z=.076+j*.208;
       m.panel(u,.013,z,.121,.025,.039,0x947447,metal,.006);
       m.panel(u,.027,z,.078,.009,.031,ebony,wood)
    }
    m.end();
    // The same physical instruments leave their rests during a stroke.
    const pen=rec.pen=R8.group('金尖杆笔',anchor);
    const p=R8.model(pen,false);
    p.pole([0,0,.05],[0,0,.328],.0138,tone,mat,9);
    p.pole([0,0,.221],[0,0,.348],.0164,ebony,mat,10);
    for(const a of [.05,.079,.228,.322,.344])p.pole([0,0,a],[0,0,a+.006],.017,brass,metal,9);
    p.pole([0,.016,.249],[0,.016,.332],.0027,pale,metal,6);
    for(const j of [-1,1])p.face([0,0,0],[0,.004,.06],[.013*j,0,.054],[.011*j,0,.029],brass,metal);
    p.pole([0,0,.002],[0,.004,.049],.0011,ebony,mat,5);p.end();
    const seal=rec.seal=R8.group('篆纹印 · '+rec.spec.name,anchor);
    const u=R8.model(seal,false);
    fillet(u,0,0,0,.092,.012,.092,.004,0xa53627,mat);
    fillet(u,0,.011,0,.093,.097,.093,.006,tone,stone);
    u.panel(0,.032,0,.094,.008,.094,brass,metal);
    u.panel(0,.102,0,.094,.015,.094,brass,metal);
    arch(u,0,.11,0,.032,.01,pale,0,PI,12);
    bead(u,0,.131,0,.013,0xb43323,mat);u.end();
    rec.w=1.232;rec.depth=.782;rec.h=.054;
    returnTools(rec)
 }
 function returnTools(rec){
    rec.pen.position.set(.811,.046,.003);rec.pen.quaternion.identity();
    rec.seal.position.set(-.874,.026,.218);rec.seal.rotation.set(0,-.098,0)
 }

 function install(m,r,studioIndex){
    if(studioIndex!==2&&studioIndex!==3||entries.has(r))return;
    const board=studioIndex===2,k=r.style;
    const rec={parent:m.parent,k,spec:board?chart[k]:journals[k]};
    if(board)makeBoard(rec);else makePaper(rec);
    // Do not allocate or upload eight working canvases at startup. A
    // prototype uses the island's bounded sign cache until the desk opens.
    const thumb=R8.signTexture(768,board?546:496,(ctx,w,h)=>{
       if(board)paintBoard(ctx,w,h,rec.board,tally(rec.board,[]),0,true);
       else{
          const sample=fresh();
          for(let i=0;i<4;i++){
             sample.option=k===0?i%3:k===1?0:i;
             sample.history.push(nextMark(k,sample,page(k,sample.history)))
          }
          paintPage(ctx,w,h,k,sample,page(k,sample.history),true)
       }
    },r.code+' · '+rec.spec.name);
    const surface=rec.surface=R8.printOn(rec.anchor,thumb,0,rec.h,0,rec.w,rec.depth,0,false,-PI/2);
    surface.name=r.code+' · '+rec.spec.name+' · 画面';
    const mtl=rec.idle=surface.material;
    mtl.emissive.setHex(0x484139);mtl.emissiveMap=thumb;
    if(!board){
       // Turn the page block down towards a narrow centre stitch. The
       // canvas and pointer share the same UVs on this curved mesh.
       const g=new T.PlaneGeometry(rec.w,rec.depth,52,4),p=g.attributes.position;
       for(let i=0;i<p.count;i++){
          const x=abs(p.getX(i));
          p.setZ(i,.0034+.0049*sin(x/rec.w*TAU)-.0072*Math.exp(-32*x))
       }
       g.computeVertexNormals();surface.geometry.dispose();surface.geometry=g
    }
    entries.set(r,rec)
 }
 function open(r){
    const rec=entries.get(r);
    const allowed=()=>!!rec&&stays(r)&&roomHere()===r;
    if(!allowed()||Trips.active||state.full)return false;
    const {surface,anchor,k,board:b,spec}=rec;
    const key=()=>{
       const p=typeof Citizen==='undefined'?null:Citizen.profile;
       return [p?.id||'',p?.hotel?.until||0,state.seat].join('/')
    };
    const token=key(),width=b?BW:PW,height=b?BH:PH;
    const d=rec.memo?.key===token?rec.memo.value:fresh();
    rec.memo={key:token,value:d};
    const s={kind:'rest9',title:r.code+' · '+spec.name,exit:{...P},wholeFrame:true};
    let g,o,live=null,motion=null,deadline=-1,disposed=false,dirty=false;
    let close=false;
    const paperMap=R8.canvasTexture(width,height,()=>{},'湾心 · '+spec.name);
    paperMap.generateMipmaps=false;paperMap.minFilter=T.LinearFilter;
    const ctx=paperMap.image.getContext('2d'),material=rec.idle.clone();
    material.map=material.emissiveMap=paperMap;
    material.emissive.setHex(0x59554c);material.needsUpdate=true;
    const aim=new T.Raycaster(),ndc=new T.Vector2();
    const eye=new T.Vector3(),centre=new T.Vector3();
    const axis=new T.Vector3(0,0,1);
    const writing=new T.Quaternion().setFromUnitVectors(axis,new T.Vector3(.171,.932,.322).normalize());
    const eligible=()=>!disposed&&Trips.active===s&&allowed()&&key()===token;
    function point(x,z){
       ndc.set(x,z);aim.setFromCamera(ndc,cam);
       const h=aim.intersectObject(surface,false)[0];
       return h?.uv?[h.uv.x*width,(1-h.uv.y)*height]:null
    }
    const placeTool=(obj,x,z,h=0)=>{
       obj.position.set((x/width-.5)*rec.w,rec.h+.01+h,(z/height-.5)*rec.depth)
    };
    const inkNames=['湖蓝','朱砂','苔绿','丁香'];
    const available=()=>k===0?3:4;
    function pickName(){
       if(k===0)return o.n===4?'藏头诗':spec.rows[o.n][d.option];
       return spec.options[d.option]
    }
    function prompt(){
       if(deadline>=s.t)return Trips.status('确认重新开始？','再按一次 Q 清空本桌内容，其他操作可取消。');
       if(b){
          const score=names[0]+' '+g.score[0]+'　·　'+names[1]+' '+g.score[1];
          if(g.done){
             Trips.status((g.win<0?'两人同分':names[g.win]+'胜')+'　'+score,'金章已亮起。可按 R 留影，F 退一步，Q 重开一局。',1);
             return
          }
          const q=g.legal[d.option];
          const bonus=q.gift?'，送对方 1 珠':q.bonus?'，含奖励 '+q.bonus+' 珠':'';
          const option='前进 '+q.d+' 格，得 '+q.gain+' 珠'+bonus;
          const advice=g.round===0?'从「起」顺时针共走一圈。轮流走一或两格，错过的贝位不能再取，珠多者胜。':
            '双方从最近落子处接力。点亮环可直接走，或用 A / D 选位。';
          Trips.status(names[g.turn]+'　'+option+'　·　'+score,advice+' '+spec.rule+'。',(g.at+1)/b.marks.length);
          return
       }
       const phase=['选一句，写入左页','在左页拖动擦拓，也可分区拓印','点左页放花，或按 R 选空位','两人轮流选章，按 C 转动印面'][k];
       const writing='在右页拖动可写画，F 撤回。';
       if(o.done){
          Trips.status('手帐已落印　·　'+inkNames[d.tone],writing+'同次入住可续写，R 留影，Q 换纸。',1);return
       }
       if(o.n===4){
          Trips.status('落款　·　'+inkNames[d.tone],writing+'按 R 在左页盖章留念。',1);return
       }
       const progress=k===1?round(o.rub*100)+'%':(o.n+1)+' / 4';
       const role=k===3?names[o.n%2]+'　':'';
       Trips.status(role+pickName()+'　·　'+progress,phase+'。'+writing,k===1?o.rub:o.n/4)
    }
    function repaint(){
       if(disposed)return;
       if(b){
          g=tally(b,d.history);
          if(!g.legal[d.option])d.option=0;
          settleBoard(rec,g,d.option,false);
          paintBoard(ctx,width,height,b,g,d.option)
       }else{
          o=page(k,d.history);
          if(motion?.move?.kind==='poem'&&!motion.commit&&motion.count>1){
             const progress={...o,items:o.items.concat({...motion.move,limit:motion.count})};
             paintPage(ctx,width,height,k,d,progress,false,live)
          }else paintPage(ctx,width,height,k,d,o,false,live)
       }
       paperMap.needsUpdate=true;dirty=false;prompt()
    }
    function idle(){
       if(!eligible()||motion||live)return false;
       if(deadline>=s.t){deadline=-1;prompt()}
       return true
    }
    function select(step){
       if(!idle())return;
       if(b){
          if(g.done)return;
          d.option=(d.option+g.legal.length+step)%g.legal.length
       }else{
          if(o.done||o.n===4){
             d.tone=(d.tone+4+step)%4;prompt();return
          }
          if(k===1&&o.rub>0){
             Trips.status(spec.options[o.material]+'　·　拓印中','如要换叶，请先用 F 撤去拓痕。');return
          }
          d.option=(d.option+available()+step)%available()
       }
       repaint()
    }
    function reset(){
       if(!eligible()||motion||live)return;
       if(deadline<s.t){deadline=s.t+4.5;prompt();return}
       deadline=-1;Object.assign(d,fresh());repaint()
    }
    function undo(){
       if(!idle())return;
       const e=d.history.pop();
       if(!b&&e){
          if(e.kind==='line')d.total-=e.path.length;
          if(e.pick!=null)d.option=e.pick;
          if(e.angle!=null)d.quarter=e.angle
       }else d.option=e?e-1:0;
       repaint()
    }
    function submit(x,z){
       if(!idle())return;
       if((b?g:o).done){Trips.snapshot(r.code+' · '+spec.name);return}
       if(b){
          const choice=g.legal[d.option],piece=rec.pieces[g.turn];
          motion={kind:'step',at:0,dur:.697,piece,heading:piece.rotation.y,choice,from:piece.position.clone(),dest:b.marks[choice.index]};
          return
       }
       const move=nextMark(k,d,o,x,z);
       if(!move){
          Trips.status('花瓣离得太近','请在左页换个位置，也可以按 R 放到合适的空位。');return
       }
       const tool=move.kind==='poem'?rec.pen:rec.seal;
       motion={kind:'press',tool,at:0,dur:move.kind==='poem'?.966:.746,move,
            from:tool.position.clone(),q:tool.quaternion.clone(),angle:-d.quarter*PI/2,count:1,commit:false}
    }
    function turn(){
       if(!idle())return;
       if(b)close=!close;
       else if((k===2||k===3)&&o.n<4)d.quarter=(d.quarter+1)%4;
       else d.tone=(d.tone+1)%4;
       if(!b&&o.n<4){
          const q=k>=2?'转角 '+90*d.quarter+'°':'右页墨色　'+inkNames[d.tone];
          Trips.status(pickName()+'　·　'+q,'可在右页写画。左页按 R 继续手作。')
       }else prompt()
    }
    const actionName=()=>b?(g?.done?'留影':'行棋'):o?.done?'留影':o?.n===4?'落印':['落笔','拓一层','押花','盖印'][k];
    s.buttons=[
       ['KeyA',()=>b?'前一格':o?.n===4?'前一色':'前一款',()=>select(-1)],
       ['KeyD',()=>b?'后一格':o?.n===4?'后一色':'后一款',()=>select(1)],
       ['KeyR',actionName,()=>submit(),'main'],
       ['KeyC',()=>b?(close?'俯看':'侧看'):k>=2&&o?.n!==4?'转角':'墨色',turn],
       ['KeyF','撤回',undo],['KeyQ',()=>deadline>=s.t?'确认':'重来',reset],
       ['KeyE','离开',()=>Trips.leave(true)]
    ];
    function startLine(x,z){
       if(d.total>=4096||o.marks.length>=84){
          Trips.status('这一页写满了','按 F 撤一笔，或完成后留影并换纸。');return
       }
       live={kind:'line',path:[[x,z]],tone:d.tone};
       placeTool(rec.pen,x,z);rec.pen.quaternion.copy(writing);dirty=true
    }
    function startRub(x,z){
       const cells=new Uint8Array(o.cells);
       live={kind:'rub',pick:d.option,cells,prev:[x,z]};
       rubCells(cells,x,z);placeTool(rec.seal,x,z,.004);dirty=true
    }
    s.down=(u,v)=>{
       if(b||!idle())return;
       const p=point(u,v);if(!p)return;
       const [x,z]=p;
       if(x>=523&&x<=924&&z>=104&&z<=533)startLine(x,z);
       else if(k===1&&o.n<4&&x>56&&x<415&&z>109&&z<539)startRub(x,z)
    };
    s.drag=(u,v)=>{
       if(!live||!eligible())return;
       const p=point(u,v);if(!p)return;
       const [x,z]=p;
       if(live.kind==='line'){
          const a=live.path.at(-1),X=limit(x,523,924),Z=limit(z,104,533);
          if(d.total+live.path.length>=4096||hypot(a[0]-X,a[1]-Z)<1.17)return;
          live.path.push([X,Z]);placeTool(rec.pen,X,Z)
       }else{
          const X=limit(x,66,407),Z=limit(z,113,536),prev=live.prev;
          const n=Math.ceil(hypot(X-prev[0],Z-prev[1])/12);
          for(let i=1;i<=n;i++)rubCells(live.cells,lerp(prev[0],X,i/n),lerp(prev[1],Z,i/n));
          live.prev=[X,Z];placeTool(rec.seal,X,Z,.004)
       }
       dirty=true
    };
    s.up=(u,v,cancel)=>{
       if(!live)return;
       if(!cancel&&eligible()){
          s.drag(u,v);
          if(live.kind==='line'){
             d.history.push(live);d.total+=live.path.length
          }else{
             const indices=[];
             for(let i=0;i<cellCount;i++)if(!o.cells[i]&&live.cells[i])indices.push(i);
             if(indices.length)d.history.push({kind:'rub',indices,pick:d.option})
          }
       }
       live=null;returnTools(rec);repaint()
    };
    s.tap=(u,v)=>{
       if(!idle())return;
       const p=point(u,v);if(!p)return;
       if(b){
          if(g.done)return;
          const x=(p[0]/BW-.5)*b.w,z=(p[1]/BH-.5)*b.d;
          let hit=-1,best=.093;
          g.legal.forEach(({index},i)=>{
             const q=b.marks[index],gap=hypot(q.x-x,q.z-z);
             if(gap<best){best=gap;hit=i}
          });
          if(hit>=0){d.option=hit;submit()}
       }else if(k===2&&o.n<4&&p[0]<455)submit(...p)
    };
    s.spin=()=>{};
    s.enter=()=>{
       surface.material=material;repaint()
    };
    s.tick=dt=>{
       if(!eligible()){if(Trips.active===s)Trips.leave(true);return}
       if(deadline>=0&&deadline<s.t){deadline=-1;prompt()}
       if(dirty)repaint();
       if(!motion){
          if(b&&!g.done)rec.cursor.scale.setScalar(.998+.039*sin(s.t*4.1));
          return
       }
       const m=motion,p=limit((m.at+=max(0,dt))/m.dur,0,1);
       if(m.kind==='step'){
          // Lift above the other carving before crossing its harbour.
          const f=ease((p-.171)/.658),h=.174*(ease(p/.19)-ease((p-.81)/.19));
          rec.cursor.visible=false;
          if(p>.69)rec.nacre.count=rec.left[m.choice.index];
          m.piece.position.set(lerp(m.from.x,m.dest.x,f),m.from.y+h,lerp(m.from.z,m.dest.z,f));
          m.piece.rotation.set(.056*sin(f*PI),m.heading+.339*sin(f*PI),0);
          if(p===1){
             d.history.push(m.choice.d);d.option=0;motion=null;repaint()
          }
       }else{
          const a=ease(p/.36),leave=ease((p-.69)/.31),touch=a-leave,e=m.move;
          const pen=e.kind==='poem';
          const at=pen?139+291*ease((p-.34)/.37):e.z;
          placeTool(m.tool,e.x,at);
          m.tool.position.lerp(m.from,1-touch);
          m.tool.position.y+=.162*(sin(PI*a)+sin(PI*leave));
          if(pen)m.tool.quaternion.copy(m.q).slerp(writing,touch);
          else m.tool.rotation.y=lerp(-.098,m.angle,touch);
          if(pen&&!m.commit){
             const count=limit(1+floor((at-151)/61),1,5);
             if(count!==m.count){m.count=count;repaint()}
          }
          if(p>=(pen?.698:.448)&&!m.commit){
             d.history.push(e);if(k!==1)d.option=0;d.quarter=0;m.commit=true;repaint()
          }
          if(p===1){returnTools(rec);motion=null;prompt()}
       }
    };
    s.lens=()=>{
       const aspect=limit(cam.aspect||1.6,.31,3.3);
       const a=b&&close?.722:1.193;
       const w=rec.w*(close?1.079:1),z=rec.depth;
       const height=max(w/(aspect*(aspect<1?.849:.80)),z/(aspect<1?.651:.627));
       const distance=min(b?3.048:2.61,max(b?1.718:1.389,height*.881));
       const fov=limit(2*Math.atan(height/(2*distance))*180/PI,29,82);
       const offset=b&&close?.314:0;
       eye.set(offset,rec.h+distance*sin(a),distance*cos(a));
       centre.set(0,rec.h,.012);
       anchor.localToWorld(eye);anchor.localToWorld(centre);
       Trips.gaze(eye,centre,fov)
    };
    s.free=()=>{
       if(disposed)return;
       disposed=true;
       surface.material=rec.idle;material.dispose();paperMap.dispose();
       paperMap.image.width=paperMap.image.height=1;
       if(b)settleBoard(rec,tally(b,[]),0,true);else returnTools(rec);
       if(!allowed()||key()!==token)rec.memo=null;
       live=motion=null
    };
    // QA reads numeric progress only. Brush paths and hand-made pages
    // never leave this closure.
    s.review103=()=>b?{code:r.code,turn:g.turn,score:g.score.slice(),ports:g.legal.map(m=>m.index),
       at:g.at,round:g.round,done:g.done,won:g.win,busy:!!motion}:
       {code:r.code,parts:o.n,strokes:o.marks.length,points:d.total,rub:o.rub,done:o.done,busy:!!motion};
    Trips.begin(s);
    return true
 }
 return {install,open,title,desc}
}
