'use strict';
// 以游戏内地图的裁切和转角函数处理道路测线。坐标和宽度以米计。
const valley=require('./junction.cjs');
const {read,section}=require('./terrain.cjs');
const input=require('./data/roads.json'),source=read('cartography');
const {max,min,sin,cos,PI}=Math,tau=2*PI;
const asText=(a,b)=>section(source,a,b);
const [cx,cz,ring,bed,lip,curb]=input.lakeGate;
const gate={cx,cz,ring,bed,lip,curb},forecourt=input.airport;
const raw={map(q,callback){for(const r of q.streets)callback(r.points,r.width,r.col)},
 at(r,d,v){
   const chain=r.flare,side=v<0?chain.slice(0,81):chain.slice(81).reverse();
   const t=max(0,min(80,80*(d-r.first)/r.jadeFlare40.span)),i=min(79,Math.floor(t)),f=t-i;
   return {x:side[i][0]*(1-f)+side[i+1][0]*f,z:side[i][1]*(1-f)+side[i+1][1]*f}
 }};
const runtime=new Function('SlowStreets10','Boulevard10','CoastLink100','Forecourt10',
 'const {abs,min,max,cos,sin,PI}=Math;'+
 asText(' const plans46=new WeakMap();',' function approach46(')+
 asText(' function quarter46(',' function reef46(')+
 asText(' function airportArms46(',' function ribbon103(')+
 'return {streets46,quarter46,airportArms46}')(
 raw,{section:{curb:20.5}},{lakeGate:gate},forecourt);
function restore(q){
 const ends=q.ends.map(([x,z,side,orientation,secondary,b,t])=>{
    const r={orientation,j:+secondary};
    if(q.flare.length&&orientation&&side<0&&!secondary){
       const flare=r.flare=q.flare[0];
       r.first=x;r.jadeFlare40={span:flare[80][0]-x}
    }
    return {x,z,side,r,elbow40:b&&{L:b[0],R:b[1],theta:b[2],toward:b[3],cut:b[4]},
       turn40:t&&{centre:t[0],radius:t[1],core:t[2],intersects:t[3]}}
 });
 const find=p=>ends.find(e=>e.x===p[0]&&e.z===p[1]);
 const links=q.links.map(l=>({width:l.width,points:l.points,a:find(l.a),b:find(l.b)}));
 const plans=runtime.streets46({...q,ways10:{ends,links,lane:6.45}});
 return {...q,plans}
}
const areas=input.areas.map(restore);
const bayRoads=[];
runtime.quarter46((points,width,col)=>bayRoads.push({points,width,col}));
const apron=[];
runtime.airportArms46(0,(points,width)=>apron.push({points,width}));
const reefView=new Function('partial9','ctx','px','pz',
 'const {sin,cos,PI}=Math;'+asText(' function reef46(',' function airportArms46(')+'reef46(ctx,px,pz)');
const [X,Z,T,outer,inner,toe]=input.reef;
const smooth=(a,b,t)=>{let f=max(0,min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
const reefGate={X,Z,T,outer,inner,toe,width:z=>6+(outer-6)*smooth(Z,1935.26,z),
 bed:z=>z<toe?0:1.34+(inner-1.34)*smooth(toe,1935.73,z)};
function painter(g,xy,scale,mode){
 const shore=mode==='shore',detail=mode==='bay',fine=shore||detail;
 const road=fine?'#f7efda':'#fae3b5',soft=fine?'#f7efda':'#f7e3c695',rim=fine?'#42696180':'#23495067';
 function line(points,c,w,flat=false,pattern=[]){
    if(!points?.length||!(w>0))return;
    g.beginPath();g.moveTo(...xy(...points[0]));
    for(let i=1;i<points.length;i++)g.lineTo(...xy(...points[i]));
    g.lineCap=flat?'butt':'round';g.lineWidth=w;g.strokeStyle=c;
    if(pattern.length)g.setLineDash(pattern);g.stroke();
    if(pattern.length)g.setLineDash([]);g.lineCap='round'
 }
 function poly(ps,c,stroke=null,w=1){
    if(!ps?.length)return;
    g.beginPath();g.moveTo(...xy(...ps[0]));
    for(let i=1;i<ps.length;i++)g.lineTo(...xy(...ps[i]));
    g.closePath();g.fillStyle=c;g.fill();
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
 }
 function block(x,z,w,d,c,r=0){
   const [a,b]=xy(x,z);
   g.fillStyle=c;
   if(!r){g.fillRect(a-w*scale*.5,b-d*scale*.5,w*scale,d*scale);return}
   g.beginPath();g.roundRect(a-w*scale*.5,b-d*scale*.5,w*scale,d*scale,r*scale);g.fill()
 }
 function disk(x,z,r,col,stroke=null,w=1){
    if(!(r>0))return;
    g.beginPath();g.arc(...xy(x,z),r*scale,0,tau);g.fillStyle=col;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 }
 function ribbon(r,off){
   const left=[],right=[];
   for(const [x,z,u,v,b] of r.section){
      const h=b+off(b);left.push([x+u*h,z+v*h]);right.push([x-u*h,z-v*h])
   }
   return left.concat(right.reverse())
 }
 function arteries(){
   const cut=input.main.filter(q=>!q.section),tapers=input.main.filter(q=>q.section);
   // 48 米路幅含 41 米车行道。四条渐变段按实测断面展开。
   const colour=shore?'#fcf3d6':road;
   const verge=w=>min(1.32,w*.15);
   for(const r of cut)line(r.points,rim,r.width*scale+(fine?1.88:.87),true);
   for(const r of tapers)poly(ribbon(r,verge),rim,rim,fine?1.87:.87);
   for(const r of cut)line(r.points,shore?'#e7d8ab':'#dcc69b',r.width*scale,true);
   for(const r of tapers)poly(ribbon(r,verge),shore?'#e7d8ab':'#dcc69b');
   for(const r of cut)line(r.points,colour,(r.width-7)*scale,true);
   for(const r of tapers)poly(ribbon(r,()=>0),colour);
   if(!fine){
      for(const r of cut)line(r.points,'#a9926e99',.55,true);
      for(const r of tapers)line(r.section.map(p=>[p[0],p[1]]),'#a9926e80',.45,true)
   }
   if(fine){
      for(const r of cut)line(r.points,'#b4ad87',1.82*scale,true);
      for(const r of tapers)line(r.section.map(p=>[p[0],p[1]]),'#b4ad87',1.61*scale,true);
      if(shore)for(const r of cut){
         // 河湖分图单独绘制道路中心标线。
         line(r.points,'#fdf3d3',.82,true,[7,7])
      }
   }
 }
 function district(q){
   const {shops,plans:{lines,links,turns,flare}}=q;
   const main=lines.filter(r=>r.w>32),others=lines.filter(r=>r.w<=32);
   // 总图保留商业体上层轮廓，街区分图再画出地块和连廊。
   if(shops){
      for(const [x,z,w,d,outline] of shops.halls){
        if(fine){
           poly(outline.map(([u,v])=>[u+1.74,v+2.48]),'#18474256');
           poly(outline,'#8a9b8d','#748f86',1.18)
        }else poly(outline,'#f8daa575')
      }
      if(fine)for(const [x,z,w,d,garden] of shops.parcels){
         block(x,z,w-2.4,d-2.4,garden?'#8ea883':'#d4caad',4.16);
         if(!garden)block(x,z,w*.63,d*.63,'#ddd9c4',2.28)
      }
   }
   if(fine)for(const [x,z,kind] of q.civic){
      const palette=kind==='oasis'?['#79a578','#8ac4bc']:kind==='twin'?['#527a82','#bed2be']:['#9c9d8c','#e1d7b9'];
      block(x,z,55,46,palette[0],3.26);block(x,z,40,30,palette[1],2.33)
   }
   for(const [x,z,w,d,h] of q.blocks){
      if(fine){
          block(x+2,z+3,w,d,'#18474250',1.27);
          block(x,z,w,d,h>38?'#769b99':'#a4aa96',1.27)
      }else block(x,z,w,d,h>38?'#fffeeecd':'#f0ddaf9c')
   }
   for(const r of others){
      const w=max(fine?1.34:.64,scale*r.w);
      line(r.pts,r.col==='#99b889'&&fine?'#adc295':soft,w,r.trim)
   }
   for(const l of links)line(l.points,soft,max(.8,l.width*scale),true);
   for(const r of main)line(r.pts,fine?'#e8d6aa':'#e1c396',(r.w+7)*scale,true);
   for(const r of main)line(r.pts,road,r.w*scale,true);
   for(const r of main)line(r.pts,fine?'#b4ad87':'#a9926e80',fine?1.83*scale:.45,true);
   if(flare.length)poly(flare,road);
   if(fine)for(const [x,z,r] of q.small){
      disk(x,z,5.05,soft);disk(x,z,r,'#86a488')
   }
   for(const [x,z,r,w,k] of q.circles){
      disk(x,z,r+w/2,road);disk(x,z,k,'#809e82')
   }
   for(const t of turns){
      disk(...t.pt,t.r,t.main?road:soft);
      if(t.core*scale>.32)disk(...t.pt,t.core,'#679576')
   }
   if(fine&&q.centre){
      disk(q.x,q.z,20.5,road);disk(q.x,q.z,q.centre,'#719873','#b8b37f',1)
   }
   for(const r of q.express)line(r.points,fine?'#a4c4c1':'#d4e0d8',r.width*scale,true);
   if(fine)for(const r of q.walks)line(r.points,'#efd4a1',max(.92,r.width*scale));
   if(fine&&shops)for(const [x,z,w,d] of shops.links){
      block(x,z,w,d,'#778b80',1);block(x,z,w-2.77,d-2.77,'#d9ca9f',.85)
   }
 }
 function districts(filter=()=>true){
   g.save();g.lineJoin='round';
   for(const q of areas)if(filter(q))district(q);
   g.restore()
 }
 function linkRing(x,z,r,k,simple=false){
    if(!fine&&r<8.5)return;
    disk(x,z,r,detail?'#f7db9d':road);
    if(k&&k*scale>.51)disk(x,z,k,'#659376',simple?null:'#d8bb90',.62)
 }
 function centre(){
    g.save();g.lineJoin='round';
    const width=w=>max(detail?.73:.66,scale*w);
    const localPoles=[...input.local,...input.roads];
    for(const r of localPoles){
       if(r.id==='west'){
          line(valley.inlet,'#f0d8a3',width(r.width),true);line(valley.outlet,'#f0d8a3',width(r.width),true);
          poly(valley.polygon,'#fae3b5','#f0d8a3',max(.58,2.8*scale))
       }else line(r.points,'#f0d8a3d8',width(r.width))
    }
    if(!detail)reefView({reefGate},g,x=>xy(x,0)[0],z=>xy(0,z)[1]);
    for(const r of bayRoads)line(r.points,(r.col==='#ffefcb')?'#fae3b5':'#f0d8a3d8',width(r.width));
    // T3 西端回转弧半径为 13.42 米。
    if(detail)line([[485.48,-442.26],[485.48,-486.58],...Array.from({length:8},(_,j)=>
       [498.90-13.42*cos((j+1)*PI/16),-486.58-13.42*sin((j+1)*PI/16)])],'#f0d8a3d8',9.96*scale);
    for(const r of input.streets.filter(r=>r.kind!=='cable'&&r.kind!=='branch')){
       if(detail&&r.kind==='shore')line(r.points,'#244b587c',width(r.width)+1.78);
       line(r.points,r.kind==='shore'?'#fbebc4':'#f0d8a3d8',width(r.width))
    }
    for(const r of input.strolls)line(r.points,'#e5caa2dd',width(r.width||3.3));
    for(const r of input.streets.filter(r=>r.kind==='cable'||r.kind==='branch')){
       if(detail)line(r.points,'#2454678c',width(r.width)+1.92);
       line(r.points,'#fbebc4',width(r.width))
    }
    linkRing(cx,cz,ring,bed);
    if(detail){
       linkRing(660,-781.5,8.08,1.72,true);
       for(const c of input.circles)linkRing(...c);
       for(const c of input.returns)linkRing(...c,1.346,true)
    }
    g.restore()
 }
 function airport(){
    // 站前环岛和东西两支线单独描绘，保持街道与跑道之间的间隔。
    const P=forecourt.plan,surfaces=forecourt.surfaces,runway=surfaces[0];
    block(runway.x,runway.z,runway.w,runway.d+10,'#fff0d5');
    block(runway.x,runway.z,runway.w-120,9,'#57666d');
    for(const r of surfaces.slice(1))block(r.x,r.z,r.w,r.d,'#ecddbd');
    for(const r of forecourt.roads)line(r.points,'#fff0ca',max(.94,r.width*scale));
    for(const a of apron)line(a.points,'#fff0ca',max(.94,a.width*scale));
    const hub=forecourt.rotary;
    linkRing(hub.x,hub.z,hub.radius,hub.bed);
    for(const x of P.stands)line([[P.x+x,-154],[P.x+x,-263]],'#fff0cb',1.23);
    const shift=p=>p.map(([x,z])=>[P.x+x,z]);
    poly(shift(P.outline),'#dea865','#fff7dc',2.4);
    for(const slot of P.slots)poly(shift(slot),'#578e9f');
    disk(P.x,P.z,1.9/scale,'#356c7c','#ffefd2',.7)
 }
 return {districts,arteries,centre,airport}
}
module.exports={painter,areas};
