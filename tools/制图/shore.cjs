'use strict';
const {createCanvas}=require('@napi-rs/canvas');
const {max,round,PI}=Math;
const {Province,grid}=require('./terrain.cjs');
const atlas=require('./data/places.json'),{plan,stops}=atlas,{painter}=require('./roads.cjs');
module.exports=function shore(){
  const W=1780,H=1532,S=2,canvas=createCanvas(W*S,H*S),g=canvas.getContext('2d');
  const green='#214948',blue='#16485c',rust='#a34b39',dark='#12393f',milk='#fff9e8',cyan='#16716f',faint='#46675f';
  const top=163,second=841,foot=1447,scale=.70;
  g.scale(S,S);g.textBaseline='middle';g.lineCap='round';g.lineJoin='round';
  function box(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
  function font(n,w=500,face='regular'){
    const family=face==='title'?'"Songti SC",serif':face==='en'?'"Avenir Next","Hiragino Sans GB"':'"Hiragino Sans GB","Heiti TC"';
    g.font=(w>=650?700:w>=550?600:500)+' '+n+'px '+family
  }
  function txt(s,x,y,n,color,weight=500,align='left',face='regular',halo=null){
     font(n,weight,face);g.textAlign=align;
     if(halo){g.lineWidth=3.7;g.strokeStyle=halo;g.strokeText(s,x,y)}
     g.fillStyle=color;g.fillText(s,x,y)
  }
  function line(p,color,w=1,dash=[],close=false){
     g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
     if(close)g.closePath();
     if(color){g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=w;g.stroke();g.setLineDash([])}
  }
  function dot(x,y,r,color,edge=null,width=1){
     g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=color;g.fill();
     if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  }
  function section(y,n,title,sub,guide){
    box(49,y-17,44,34,green,8);txt(n,71,y+1,19,milk,650,'center','en');
    txt(title,111,y+1,25,dark,650);
    txt(sub,490,y+1,15,cyan,650,'left','en');
    txt(guide,W-52,y,17,faint,500,'right')
  }
  box(0,0,W,H,'#f6f3e7');
  txt('双莓岛',50,52,45,dark,700,'left','title');
  line([[224,29],[224,72]],'#9eb2a7',1.2);txt('澜江与山城',259,52,30,green,620);
  txt('TWIN BERRY ISLAND     /     BLUEBERRY',570,54,16,rust,600,'left','en');
  txt('街区导览     /     03',1591,49,16,dark,650,'right');
  txt('N',1667,24,15,dark,650,'center','en');
  dot(1667,57,19,milk,dark);line([[1667,32],[1658,75],[1667,66],[1676,75]],null,1,[],true);g.fillStyle=dark;g.fill();
  line([[1667,32],[1667,66],[1676,75]],null,1,[],true);g.fillStyle='#829c92';g.fill();
  line([[48,92],[W-48,92]],'#c6c8b8');
  section(128,'A','望星湖与流晶西坡','STAR LAKE     /     WEST SLOPE','在月轮岛对准星盘，沿湖走到东湾水街，乘听岚斜梯登上云栈路。');
  section(805,'B','澜江两岸与飞汀湾','LAN RIVER     /     FEITING BAY','从花埠北码头坐船去海洋馆，过流云桥到南岸，沿水街去澜弓双帆。');
  function panel(t,h,z0,river){
   const w=W-100;
   const xy=(x,z)=>[50+(x-3500)*scale,t+(z-z0)*scale];
   const track=(a,c,size,d=[],close=false)=>line(a.map(([x,z])=>xy(x,z)),c,size,d,close);
   const foot=(x,z,dx,dz,c,a=0)=>{
      const [u,v]=xy(x,z);
      if(u<40-75||u>W+34||v<t-88||v>t+h+88)return;
      g.save();g.translate(u,v);g.rotate(-PI*a/180);box(-dx*scale*.5,-dz*scale*.5,dx*scale,dz*scale,c,.9);g.restore()
   };
   g.save();g.beginPath();g.roundRect(50,t,w,h,16);g.clip();
   const fill=g.createLinearGradient(0,t,0,t+h);
   fill.addColorStop(0,river?'#c7dbcb':'#c0d6b5');fill.addColorStop(1,river?'#dedfc5':'#97b58e');
   g.fillStyle=fill;g.fillRect(50,t,w,h);
   const water=p=>{
      track(p,null,1,[],true);
      g.strokeStyle='#73957e';g.lineWidth=13;g.stroke();
      g.strokeStyle='#f9e6bd';g.lineWidth=9;g.stroke();
      let shade=g.createLinearGradient(144,t,1273,t+h);
      shade.addColorStop(0,'#48959f');shade.addColorStop(.68,'#6ab8b9');shade.addColorStop(1,'#449da7');g.fillStyle=shade;g.fill();
      for(let j=0;j<4;j++){g.save();g.clip();g.lineWidth=8+j*14;g.strokeStyle='#d2f2cd20';g.stroke();g.restore()}
   };
   if(!river){
      for(const shape of Province.rings.slice(Province.landCount,-1)){
         if(shape.some(([x,z])=>x>=3280&&x<=5770&&z>=-4560&&z<=-2530))water(shape)
      }
   }else water(Province.rings.at(-1));
   for(const a of river?Province.pearl10.islets:Province.star10.outlines){
     track(a,null,1,[],true);g.strokeStyle='#ffe3b4';g.lineWidth=5.6;g.stroke();g.fillStyle=river?'#94b584':'#a6bb82';g.fill()
   }
   const R=.995,M=Math.ceil(h/R),N=Math.ceil(w/R),field=createCanvas(N,M),b=field.getContext('2d'),img=b.createImageData(N,M),arr=img.data;
   grid(river?'river.rgba':'lake.rgba',arr);
   b.putImageData(img,0,0);g.drawImage(field,50,t,w,h);
   const roads=painter(g,xy,scale,'shore');
   roads.arteries();
   roads.districts(q=>q.z<=z0+1010&&q.z>=z0-540&&q.x>=3050&&q.x<=6220);
   if(!river){
      for(let l of [...atlas.lakes,...plan.lakeLinks])track(l,'#fff4d6',2.68,[7,3])
   }
   for(const k of river?['flower','pearl','delta']:['stars','west','incline']){
      const {bars,tiles}=plan[k];
      for(let [p,dx,c] of bars){
         const thick=max(2.3,dx*scale);
         track(p,'#38646186',thick+1.7);track(p,k==='incline'?rust:dx<7?'#ffe1ac':'#fffae0',thick)
      }
      for(let [x,z,dx,dz,c,a] of tiles)foot(x,z,dx,dz,k==='west'?'#d2ba92':c,a)
   }
   if(river){
      for(let s of plan.river)track(s,'#d7f4eea2',1.32,[2,7]);
      for(let [p,dx] of plan.bridges){
        track(p,'#385f59',dx*scale+2.3);track(p,'#f6cc94',dx*scale)
      }
      for(let line of plan.cruise)track(line,'#155467',2.91,[8,5])
   }else{
      track(plan.tram,milk,6.3);track(plan.tram,rust,3.1);
      for(const p of plan.tram)dot(...xy(...p),5,rust,milk,2.2)
   }
   for(let [x,z,dx,dz,a,title,id,H] of plan.venues){
     const major=/^pbP|^jwP|^pearl|^sqA/.test(id),top=major?'#216679':H>23?'#497b80':'#628a83';
     foot(x+2,z+3,dx,dz,'#163a3e68',a);foot(x,z,dx,dz,top,a);foot(x,z,dx*.71,dz*.71,major?'#66a6a7':'#cde1d4',a)
   }
   function pin(id,text,dx,dz,c=blue,size=16){
      const s=stops[id];if(!s)throw Error(id);
      const [x,y]=xy(s[1],s[2]),j=dx>0?1:-1;
      const a=x+dx,b=y+dz; font(size,600);
      const d=g.measureText(text).width+25;
      const target=a+j*(d/2+6);
      const knots=[[x,y],[a,b],[a+j*17,b]];
      line(knots,milk,3.86);line(knots,c,1.76);dot(x,y,4.616,milk,c,2.1);dot(x,y,1.76,c);
      box(target-d/2-1.27,b-16.73,d+2.54,33.46,milk,5.68);
      box(target-d/2,b-15.51,d,31,c,5.3);
      txt(text,target,b+.37,size,milk,600,'center');
   }
   function tag(a,b,label,n=21,c=milk){txt(label,50+a,t+b,n,c,600,'center','title',c===milk?'#21494842':'#fffff68f')}
   if(!river){
      tag(532,259,'望   星   湖',42);txt('STAR LAKE',582,t+307,15,'#e2ffef',600,'center','en');
      tag(1224,467,'流  晶  西  坡',29,green);
      pin('starDial10','月轮岛 · 观星台',49,-39);
      pin('starReed10','苇屿 · 听水亭',42,46);
      pin('starPier10','回澜桥',-53,25,green);
      pin('starLens100','临水天文台',44,-41,green);
      pin('starEast10','暮光公园',-61,58,green);
      pin('jwE1','星鹭观测馆',-58,-57,green);
      pin('jwE6','回光灯塔',-48,-54);
      pin('jwP1','水镜花园美术馆',-58,62,green);
      pin('jwB1','云梯茶楼',-38,-52);
      pin('jwA3','叠岚汤宿',83,11,green);
      pin('inclineLake10','东湾水街站',61,2,rust);
      pin('inclineRidge10','云栈路站',68,17,rust);
      pin('jadeVista10','听岚观湖台',78,48,green);
      pin('wardjade','流晶温泉镇',-150,92)
   }else{
      tag(181,266,'澜   江',35);
      tag(566,317,'澜心洲',18,green);
      tag(1445,165,'飞 汀 湾',24);
      pin('flowerAxis10','花汀云廊',-55,-29,green);
      pin('pbP1','云帆科学馆',-48,-101,blue);
      pin('pbP2','临江大剧场',9,-57,blue);
      pin('pbA2','西堤藏书阁',-38,61,green);
      pin('pearlCruiseNorth','花埠北码头',47,51,blue);
      pin('pearlCruiseIsle','海洋馆码头',47,17,blue);
      pin('pearlCruiseSouth','榕湾南码头',61,-31,blue);
      pin('pbP3','航海图书馆',-45,53,green);
      pin('pearlKite10','风筝岛',-50,-28,green);
      pin('pearlAquarium10','澜心海洋馆',-16,65,rust,17);
      pin('sqC1','潮汐桨房',18,-83,green);
      pin('sqB1','弦湾行馆',-52,83,green);
      pin('sqA1','澜弓双帆',-41,75,rust,17);
      pin('sqWalk10','观潮埠',-30,-58,blue);
      pin('sqB3','翎光礼堂',41,-52,green);
      pin('sqC4','风眼飞行社',-46,101,blue);
      pin('wardwork','空港工场',-54,-58,blue)
   }
   g.restore()
  }
  panel(top,576,-3450,false);panel(second,590,-1490,true);
  for(let [x,w,text,c,d]of [[53,50,'栖光号游船',blue,[8,5]],[273,50,'听岚斜梯',rust,[]],[490,50,'沿岸步道','#c89356',[]]]){
   line([[x,foot+39],[x+w,foot+39]],c,3.37,d);txt(text,x+w+16,foot+40,16,dark,600)
  }
  txt('按 M 搜索地名，选择「开始指引」查看换乘。',838,foot+40,17,dark,500);
  line([[1427,foot+53],[1707,foot+53]],dark,2);
  for(let i of [0,1,2]){
   line([[1427+140*i,foot+47],[1427+140*i,foot+58]],dark,2);
   txt(['0','200','400 m'][i],1427+i*140,foot+26,16,dark,650,'center','en')
  }
  return canvas
};
