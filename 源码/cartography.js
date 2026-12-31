// A north-up relief atlas. The contour map and the walker read the same
// shoreline, height fields and public paths. All distances below are metres.
const Chart9=(()=>{
 const W=2912,H=2048,left=-1920,top=-1920,scale=.75,land=document.createElement('canvas');
 land.width=W;land.height=H;const c=land.getContext('2d');

 const departments=[
   ['whole','全岛',-132,-2741,17920],
   ['pearl','澜江两岸',4295,-1082,1591],['feiting','飞汀湾',5440,-1004,904],['jadeWest','流晶西坡',5149,-3084,1042],
   ['azure','蓝礁湾',2440,2037,584],['core','双莓湾',-6,-318,1571],['wild','林野公园',48,-2670,18720],['birds','林间观鸟',48,-2670,18720],['wards','城镇街区',-132,-2741,17920],['airport','机场',2714,-62,672],['islets','近海小岛',168,-561,3292],['canal','晴川河',1124,-234,855],
   ['bay','月牙湾',-18,12,674],['cove','岚湾里',-315,-80,268],['port','中央港',0,-391,484],
   ['peak','云瀑山',-766,-621,1622],['town','榕荫里',594,-531,901],['lake','星湾湖',838,-931,509],
   ['beach','贝帆海滩',598,-12,509],['fair','汐光集',1001,-502,324],['north','果丘海峡',221,-1030,1530],
   ['starV','望星湖',3874,-3025,1242],['mirrorV','镜山湖',-4715,-2958,533],
   ['lodging','度假酒店',44,-363,1224],['build','建造区',428,-682,1330],['traffic','交通',1235,304,6112]
 ];
 const lookup=Object.fromEntries(departments.map(row=>[row[0],row]));
 const view={x:-132,z:-2741,width:17920,zone:'whole',pins:[],search:'',pressed:null};
 const symbols=[
   ['airport',2700,-75,'国际机场',79,-31],['canal',1111,-250,'晴川河',105,59],
   ['peak',-670,-710,'云瀑山',110,-58],['port',0,-394,'中央港',-57,-71],
   ['town',651,-583,'榕荫里',6,76],['cove',-320,-90,'岚湾里',-87,-42],
   ['bay',-29,-35,'月牙湾',53,66],['beach',589,-34,'贝帆海滩',103,21],
   ['north',359,-1258,'风车果丘',-53,-55],['fair',996,-514,'汐光集',115,24],
   ['build',498,-968,'岛民工坊',-108,-7],['north',-46,-945,'燕尾洲',-75,-50],
   ['lake',843,-881,'星湾湖',157,-77],['lodging',356,-576,'度假酒店',-68,71]
 ];
 const street10=new Set(['clay10','sail10','paper10','lens10','glaze10','roast10','coffee10','bread10','windDeck10','bloom10','cove10','coveBridge','arcade10','sky0arc','sky1arc','sky2arc']);
 const lodging10=['brisa','ibis','crescent','laguna','lagunaRoof','lagunaTable','lagunaPool','palm','tide','spa','rooftop','bayClub','baySwim','bayRoof','bayGallery','bayView','bayLounge','bayChapel','bayCourt'];
 const labels10={
   birds:'林间花园 栖枝 观鸟 望远镜 花境',wild:'自然 户外 林野 草地 郊野 林间 原野',feiting:'蓝莓岛 澜江 南岸 空港工场 滨水 度假',pearl:'蓝莓岛 澜江 珠江 滨江 河畔 榕湾 亲水 码头',jadeWest:'蓝莓岛 流晶镇 流晶西坡 望星湖 湖滨 山路 温泉镇',
   starV:'蓝莓岛 远山 湖畔 星辰 天文 望远镜 星环山径 湖心岛 月轮岛 苇屿 回澜桥 松风岭 流霞坡',mirrorV:'草莓岛 山径 松亭 打水漂 湖面',wards:'城镇街区 楼房 市中心 公路 乡间',azure:'海上商圈 蓝礁高廊 穿环飞行 东西塔 观景',core:'双莓湾 两岛',islets:'海岛 快艇 码头 小岛 星环天文台 手作 飞羽 双桅',canal:'跨河立交 晴川河 公园 游艇 湖畔',airport:'双莓国际机场 机场 航班 观光 飞机 出发',cove:'草莓岛 岚湾里 临海商业街 陶艺 书店 露台 休闲',
   port:'中央港 服务 商场 生活 中心 海风大道',peak:'草莓岛 登山 云瀑山 望海峰',town:'蓝莓岛 榕荫里 住宅',
   bay:'双莓湾 月牙湾 酒店 山居 度假村',lake:'蓝莓岛 星湾湖 星湾里',beach:'蓝莓岛 沙滩',fair:'蓝莓岛 夜市',north:'蓝莓岛 果丘 海峡',
   build:'蓝莓岛 自建 地块 盖房',traffic:'车站 交通 换乘',lodging:'度假酒店 入住 住宿'
 };
 // Print a small overview from the actual shoreline. At district scale the
 // tinted figures yield to the relief map. Player and guest coordinates
 // always use the same world transform, independent of the selected style.
 const chartBox={x:-9600,z:-9280,w:19200,h:12800};
 const wide=document.createElement('canvas');
 wide.width=1920;wide.height=1280;
 // A compact, shaded regional relief lies underneath the harbour plan.
 // Measure ridges at ground level, including the tall points in both
 // inland ranges. It also supplies the miniature radar in outer districts.
 function regionalAtlas(){
    const w=wide.width,h=wide.height,ctx=wide.getContext('2d');
    const img=ctx.createImageData(w,h),out=img.data;
    const prior=new Float32Array(w);
    for(let j=0;j<h;j++){
       const z=chartBox.z+j*10;
       let prev=0;
       for(let i=0;i<w;i++){
          const x=chartBox.x+i*10,k=(j*w+i)*4;
          const depth=coast(x,z);
          let y=depth<0?Province.riseAt(x,z):0;
          if(depth<0&&x>-1534&&x<-146&&z<-58&&z> -1656)y=max(y,Massif.height(x,z));
          const light=clamp(1+(y-prev)*.026+(y-prior[i])*.028,.64,1.27);
          const line=y>14&&Math.floor(y*.033)!==Math.floor(prior[i]*.033);
          const a=R8.smooth(0,172,y),e=R8.smooth(43,330,y);
          const grain=(R8.hash(i,j)-.5)*7;
          if(depth>=0){
             const d=R8.smooth(0,240,depth);
             out[k]=42+104*(1-d)+grain;out[k+1]=128+80*(1-d)+grain;out[k+2]=137+48*(1-d)+grain
          }else if(depth>-14){
             out[k]=247;out[k+1]=224;out[k+2]=190
          }else{
             let value=light*(line?.882:1);
             out[k]=(168-70*a+69*e)*value+grain;
             out[k+1]=(190-65*a+16*e)*value+grain;
             out[k+2]=(131-51*a+47*e)*value+grain
          }
          out[k+3]=255;prior[i]=prev=y
       }
    }
    ctx.putImageData(img,0,0)
 }
 regionalAtlas();
 // Cache only chart coordinates. Trim the old square line caps at the
 // surveyed tangent, without touching the streets used for routing.
 const plans46=new WeakMap();
 function streets46(q){
    if(plans46.has(q))return plans46.get(q);
    const turns=[],cuts=new Map(),lines=[],links=[],flare=[];
    const key=(x,z)=>x+','+z;
    for(const e of q.ways10?.ends||[]){
       const {r,side,x,z,elbow40:b,turn40:t}=e;
       if(r.jadeFlare40&&side<0){
          const span=r.jadeFlare40.span,n=Math.ceil(span/.9);
          cuts.set(key(x,z),{pt:[x+span,z],i:0,side});
          for(const k of [-1,1])for(let j=0;j<=n;j++){
             const d=x+span*(k<0?j:n-j)/n;
             const p=SlowStreets10.at(r,d,k*Boulevard10.section.curb);
             flare.push([p.x,p.z])
          }
          continue
       }
       if(!b&&(!t||t.intersects))continue;
       const u=b?-b.L:t.centre,i=r.orientation?0:1;
       const pt=[x,z];pt[i]+=u*side;
       cuts.set(key(x,z),{pt,i,side});
       if(t)turns.push({pt,r:t.radius,core:t.core,main:!r.j})
    }
    SlowStreets10.map(q,(points,w,col)=>{
       const a=cuts.get(key(...points[0])),b=cuts.get(key(...points.at(-1)));
       let pts=points;
       if(a||b){
          const keep=(p,k)=>!k||k.side*(p[k.i]-k.pt[k.i])<-.0001;
          pts=points.filter(p=>keep(p,a)&&keep(p,b));
          if(a){pts.unshift(a.pt);a.w=w}
          if(b){pts.push(b.pt);b.w=w}
       }
       lines.push({pts,w,col,trim:!!(a||b)})
    });
    // The street frame is mirrored on the far bank. Share the two
    // end stations with the straight deck and both clipped streets.
    const bend=e=>{
       const {r,side,x,z,elbow40:{L,R,theta,toward}}=e;
       return Array.from({length:21},(_,j)=>{
          const t=theta*j/20,u=-L+R*sin(t),v=toward*R*(1-cos(t));
          return [x+side*(r.orientation?u:-v),z+side*(r.orientation?v:u)]
       })
    };
    for(const l of q.ways10?.links||[]){
       if(!l.a.elbow40||!l.b.elbow40){links.push(l);continue}
       const mid=l.points.slice(l.a.elbow40.cut+1,-l.b.elbow40.cut-1);
       const width=cuts.get(key(l.a.x,l.a.z))?.w??2*q.ways10.lane;
       links.push({width,points:bend(l.a).concat(mid,bend(l.b).reverse())})
    }
    const plan={turns,lines,links,flare};plans46.set(q,plan);return plan
 }
 function approach46(q,ctx,px,pz){
    const {flare}=streets46(q);if(!flare.length)return;
    ctx.beginPath();
    for(const [x,z]of flare)ctx.lineTo(px(x),pz(z));
    ctx.closePath();ctx.fillStyle='#f6cf85';ctx.fill()
 }
 function quarter46(path){
    const border=[],r=CoastLink100.lakeGate;
    for(const [x,z,offset] of [[503.43,-761.57,PI],[833.57,-761.57,1.5*PI],[833.57,-257.43,0],[503.43,-257.43,PI*.5]]){
       for(let i=0;i<=8;i++){
          const a=offset+i*PI/16;
          border.push([x+cos(a)*4.43,z+sin(a)*4.43])
       }
    }
    border.push(border[0]);
    path(border,7.8,'#f4eac9');
    path([[660,-781.5],[660,-232]],14);path([[480,-500],[857,-500]],14);
    for(const z of [-690,-614,-554,-431,-363,-298])
       path([[499,z],[z===-431?660:838,z]],z===-614?8.86:7.8,z===-614?'#ffefcb':'#f4eac9');
    path([[r.cx,r.cz],[r.cx+r.lip+.9,r.cz]],2*r.curb,'#ffefcb');
    path([[857,-500],[1055,-500],[1114,-500]],7.6)
 }
 function reef46(ctx,px,pz){
    const gate=partial9.reefGate;if(!gate)return;
    const {X,Z,T,outer,inner,toe,width,bed}=gate;
    function surface(first,w,r,col){
       ctx.beginPath();
       for(let j=0;j<=16;j++){
          const z=first+(T-first)*j/16;ctx.lineTo(px(X-w(z)),pz(z))
       }
       for(let j=1;j<32;j++)ctx.lineTo(px(X-r*cos(j*PI/32)),pz(T+r*sin(j*PI/32)));
       for(let j=16;j>=0;j--){
          const z=first+(T-first)*j/16;ctx.lineTo(px(X+w(z)),pz(z))
       }
       ctx.closePath();ctx.fillStyle=col;ctx.fill()
    }
    surface(Z,z=>width(z)+.9,outer+.9,'#f0ddaf');
    surface(toe,bed,inner,'#93a882')
 }
 function airportArms46(cx,line){
    const r=Forecourt10.rotary;
    for(const [i,[end,half,offset]] of r.arms.entries()){
       const a=i*PI/2,pt=(u,v)=>[r.x-cx+u*cos(a)-v*sin(a),r.z+u*sin(a)+v*cos(a)];
       line([pt(0,0),pt(10,0),pt(end,offset)],2*half)
    }
 }
 // Both street-scale canvases use the same survey as the rendered roads.
 // Draw the tapered reservation as a ribbon; a 48 m stroke with a round
 // end used to swallow the last 24 m of a side street.
 function ribbon103(r,ctx,px,pz,zoom,stroke){
    if(!r.deckMap103){
       const sides=[[],[]],median=[];
       for(let i=r.startRow;i<r.rows.length;i++){
          const p=r.rows[i],at=r.profile(r.toEnd(p.d));
          const w=at.w+min(1.32,at.w*.15);
          sides[0].push([p.x+p.u*w,p.z+p.v*w]);
          sides[1].push([p.x-p.u*w,p.z-p.v*w]);
          if(at.station>22)median.push([p.x,p.z])
       }
       r.deckMap103={edge:sides[0].concat(sides[1].reverse()),median}
    }
    const {edge,median}=r.deckMap103;
    ctx.beginPath();
    for(const a of edge)ctx.lineTo(px(a[0]),pz(a[1]));
    ctx.closePath();
    if(!zoom){ctx.strokeStyle='#163a475c';ctx.lineWidth=24;ctx.stroke()}
    ctx.fillStyle='#f0ddaf';ctx.fill();
    if(zoom){ctx.strokeStyle='#537e6588';ctx.lineWidth=max(1,zoom*.63);ctx.stroke()}
    if(zoom>.483)stroke(median,max(.87,1.74*zoom),'#7a9c70')
 }
 function overview10(){
    const board=document.createElement('canvas'),ctx=board.getContext('2d');
    const u=.15,w=2880,h=1920;
    board.width=w;board.height=h;
    const line=(p,tint,weight,close=false)=>{
       ctx.beginPath();
       for(let j=0;j<p.length;j++)ctx.lineTo(p[j][0],p[j][1]);
       if(close)ctx.closePath();
       if(tint){ctx.strokeStyle=tint;ctx.lineWidth=weight;ctx.stroke()}
    };
    const grad=(r,a,b,c)=>{
       let g=ctx.createLinearGradient(20,r,-200,a);g.addColorStop(0,b);g.addColorStop(1,c);return g
    };
    ctx.scale(u,u);ctx.translate(-chartBox.x,-chartBox.z);
    ctx.fillStyle=grad(-9000,3720,'#d9e9df','#abcfcf');
    ctx.fillRect(chartBox.x,chartBox.z,chartBox.w,chartBox.h);
    ctx.lineCap=ctx.lineJoin='round';
    for(let x=-9000;x<=9000;x+=1000)line([[x,-9280],[x,3520]],'#1e516a15',7);
    for(let z=-9000;z<=3500;z+=1000)line([[-9600,z],[9600,z]],'#1e516a15',7);
    for(const [i,p] of Province.rings.entries()){
       const hole=i>=Province.landCount;
       ctx.save();
       if(!hole){
          for(const [a,c] of [[219,'#cce1dc'],[158,'#b5d8d6'],[95,'#9bccc8'],[48,'#82beba']])line(p,c,a,true)
       }
       line(p,'#fffce5',hole?12:26,true);
       ctx.fillStyle=i===0?grad(-6825,2450,'#e6a385','#bf5e59'):i===1?grad(-6650,1666,'#79a8b4','#426482'):hole?'#86c6c1':'#7f9f7c';
       ctx.fill();ctx.clip();
       if(!i){
          line([[-8850,-9075],[-8584,-5136],[-6379,-5445],[-5691,-5565],[-6260,-4788],[-4964,-5254],[-4637,-4722],[-4282,-5588],[-3540,-5246],[-3105,-5441],[-2724,-5826],[-1623,-6797],[-1681,-8913]],null,0,true);
          ctx.fillStyle=grad(-8250,-5016,'#345f4e','#8c9e61');ctx.fill();
          const leafEnds=[[-7835,-5852],[-7188,-7139],[-5939,-7489],[-3663,-8063],[-2198,-7315]];
          for(let [x,z] of leafEnds)line([[-4943,-5833],[(x-5150)*.5,(z-5716)*.5+158],[x,z]],'#eef5b768',12);
          for(let z=-4860;z<2606;z+=711)for(let x=-7553;x<-396;x+=736){
             const dx=(R8.hash(x,z)-.5)*305,dz=(R8.hash(z,x)-.5)*331;
             if(coast(x+dx,z+dz)>-261)continue;
             ctx.fillStyle='#ffebae80';ctx.beginPath();ctx.ellipse(x+dx,z+dz,32,69,-.36+dx*.002,0,TAU);ctx.fill()
          }
       }
       if(i<2){
          ctx.globalAlpha=i?.342:.428;ctx.globalCompositeOperation='soft-light';
          ctx.drawImage(wide,chartBox.x,chartBox.z,chartBox.w,chartBox.h);
          ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
          // Hillshade and thin, continuous contours, with a 60 m interval.
          ctx.beginPath();
          for(let z=-8610;z<2680;z+=18){
            let prior=0;
            for(let x=i?120:-8332;x<(i?8200:0);x+=18){
               const height=(x>-1534&&x<-146&&z>-1656&&z<-58)?Massif.height(x,z):Province.riseAt(x,z);
               if(height>36&&prior>0&&Math.floor(height/60)!==Math.floor(prior/60)){
                 const dz=Province.riseAt(x,z+12)-Province.riseAt(x,z-12),dx=height-prior;
                 const norm=max(.01,hypot(dx,dz));
                 ctx.moveTo(x+dz*9.05/norm,z-dx*9.05/norm);ctx.lineTo(x-dz*9.05/norm,z+dx*9.05/norm)
               }
               prior=height
            }
          }
          ctx.strokeStyle='#fff3d839';ctx.lineWidth=5.8;ctx.stroke()
       }
       ctx.restore()
    }
    for(const c of [...(Province.star10?.outlines||[]),...Province.pearl10.islets]){
       line(c,'#ffebbe',13,true);ctx.fillStyle='#739b82';ctx.fill()
    }
    for(const p of PearlParks10.bridges)line(p.points.map(v=>[v.x,v.z]),'#ffe3a8',19);
    for(const place of ShoreVenues10.places){
       const {x,z,w,d,a}=place.lot;
       ctx.save();ctx.translate(x,z);ctx.rotate(-a);
       ctx.fillStyle=place.aquarium?'#fcda8e':'#d5e6e0';ctx.fillRect(-w*.5,-d*.5,w,d);ctx.restore()
    }
    for(let route of [...Arteries10.routes,...CoastLink100.routes]){
      if(route.profile){ribbon103(route,ctx,p=>p,p=>p,0);continue}
      const span=route.lanes===12?route.width:17;
      line(route.points,'#163a475c',span+24);
      line(route.points,'#fff0c5c7',span)
    }
    ctx.fillStyle='#ebd7b5';
    for(let [a,b,c,d] of Azure10.polygons)ctx.fillRect(a,c,b-a,d-c);
    // Keep the harbour approaches connected when the relief atlas takes
    // over. The overview is baked once, independently of the radar tile.
    const trunk=(pts,w,c='#f0ddaf')=>line(pts,c,max(7.5,w));
    reef46(ctx,p=>p,p=>p);
    for(const r of partial9.jadeWest?.roads||[])trunk(r.pts.map(p=>[p.x,p.z]),2*r.w,'#e4d5b7');
    trunk(PassRoad10.alignment.points.map(p=>[p.x,p.z]),16,'#c6dddf');
    for(let q of Boroughs10.areas){
      if(!q.marine){
         ctx.lineCap='butt';
         for(const l of streets46(q).lines)if(l.w>32)trunk(l.pts,l.w);
         ctx.lineCap='round';
         approach46(q,ctx,p=>p,p=>p);
         for(const t of streets46(q).turns)if(t.main){
            ctx.beginPath();ctx.arc(...t.pt,t.r,0,TAU);ctx.fillStyle='#f0ddaf';ctx.fill()
         }
      }
      for(let b of q.buildings){
         ctx.fillStyle=b.h>37?'#dfe9dbce':'#efdabeab';
         ctx.fillRect(b.x-11,b.z-9,22,18)
      }
      ctx.beginPath();ctx.arc(q.x,q.z,30,0,TAU);
      ctx.fillStyle='#f9f7d9';ctx.fill();ctx.lineWidth=7;ctx.strokeStyle='#18465b';ctx.stroke()
    }
    ctx.fillStyle='#f7edce';
    for(const runway of Airport10.surfaces)ctx.fillRect(runway.x-runway.w*.5,runway.z-runway.d*.5,runway.w,runway.d);
    const port=Airport10.plan;
    line(port.outline.map(([x,z])=>[port.x+x,z]),'#fffae8',14,true);
    ctx.fillStyle='#efc588';ctx.fill();
    for(const x of port.stands)line([[port.x+x,-154],[port.x+x,-263]],'#f2eee2',10);
    for(const road of Forecourt10.roads)line(road.points,'#fff4d3',road.width+4);
    const ring=Forecourt10.rotary;
    airportArms46(0,(p,w)=>trunk(p,w,'#fff4d3'));
    ctx.fillStyle='#fff4d3';ctx.beginPath();ctx.arc(ring.x,ring.z,ring.radius+2,0,TAU);ctx.fill();
    ctx.fillStyle='#679c76';ctx.beginPath();ctx.arc(ring.x,ring.z,ring.bed,0,TAU);ctx.fill()
    return board
 }
 const allSymbols=[
    ['pearl',4435,-1045,'澜心海洋馆',8,-45],
    ['starV',3858,-2794,'望星湖',23,-54],['mirrorV',-4792,-2988,'镜山湖',21,-65],
    ['azure',2440,2054,'蓝礁湾',-70,48],['core',-21,-323,'月牙湾',-157,87],['peak',-670,-710,'云瀑山',-172,-46],
    ['canal',1131,-317,'晴川河',67,90],['airport',2700,-75,'国际机场',241,3],
    ['islets',124,211,'近海小岛',101,157],['north',-47,-962,'燕尾洲',-89,-158],['lake',843,-883,'星湾湖',109,-94]
 ];

 let overview=null;
 const makeColor=[0x2f8794,0x3e9ea1,0x69bbc1,0x8ed2c7,0xb1e1cf,0xe8e5bd,0xf4e3b9,0xa2bf80,0x81ae75,0x659e70,0x538965,0x4e785c,0x66765c,0x8a885b,0xa8a07b,0xcebf97,0xe4d4aa].map(v=>[v>>16,v>>8&255,v&255]);
 function make(){
   // The regular grid is kept as a single canvas, then annotated at the
   // current zoom. No server, cached map image or tracking request is needed.
   const img=c.createImageData(W,H),b=img.data;
   const shadeLine=new Float32Array(W);
   for(let j=0;j<H;j++){
    const z=top+j/scale;
    let previous=0;
    for(let i=0;i<W;i++){
     const x=left+i/scale,d=coast(x,z),on=d<0,k=(j*W+i)*4;
     let h=0;
     if(on){
       h=Province.riseAt(x,z);
       if(x< -151&&z< -89)h=max(h,Massif.height(x,z));
       if(x< -77&&x> -227&&z< -11&&z> -171)h=max(h,Ridge.height(x,z),Cladding.top(x,z));
       if(z< -1137&&x>149)h=max(h,Orchard9.height(x,z))
     }
     // Preserve the lower bands and the other island's colours.
     const band=x<-151&&z<-250&&h>138?138+(h-138)*.63:h;
     const ix=d>152?0:d>84?1:d>40?2:d>21?3:d>4?4:d>0?5:d> -10?6:h<3?7:h<14?8:h<46?9:h<91?10:h<138?11:band<212?12:band<274?13:band<334?14:band<376?15:16;
     const hill=h>2.3;
     const shade=clamp((h-shadeLine[i])*.118+(h-previous)*.169,-.256,.263);
     let mix=1+(R8.hash(i,j)-.5)*(on?.043:.021);
     if(hill){
       mix+=shade;
       if(Math.floor(h*.05)>Math.floor(min(previous,shadeLine[i])*.05))mix-=.116
     }
     if(!on)mix*=.94+.06*(1.-R8.smooth(139,265,d));
     const palette=makeColor[ix];
     b[k]=palette[0]*mix;b[k+1]=palette[1]*mix;b[k+2]=palette[2]*mix;b[k+3]=255;
     shadeLine[i]=previous=h
    }
   }
   c.putImageData(img,0,0);
   c.save();c.scale(scale,scale);c.translate(-left,-top);
   for(let j=0;j<12100;j++){
    const x=R8.hash(j,28)*2270-1135,z=R8.hash(j,62)*1834-1440;
    if(coast(x,z)>-17||x< -294&&z< -95&&Massif.height(x,z)>41)continue;
    let d=R8.noise(x*.009,z*.009);
    if(d<.434)continue;
    c.fillStyle=j%4===0?'#eff1b02e':'#215d4526';
    c.beginPath();c.arc(x,z,d*(j%3+2.77),0,TAU);c.fill()
   }
   for(const [x,z,h] of Littoral9.forests){
     if(h<6.4)continue;
     c.fillStyle=h>10?'#1c674662':'#3281594d';
     c.beginPath();c.arc(x,z,h*.375,0,TAU);c.fill()
   }
   c.restore();
   // Fade the high-resolution relief into the regional survey. A long
   // route can cross the chart edge without a rectangular colour seam.
   c.save();c.globalCompositeOperation='destination-in';
   for(const [x,z] of [[W,0],[0,H]]){
     const gradient=c.createLinearGradient(0,0,x,z);
     const margin=156/(x||z);
     gradient.addColorStop(0,'rgba(0,0,0,0)');
     gradient.addColorStop(margin,'black');gradient.addColorStop(1-margin,'black');
     gradient.addColorStop(1,'rgba(0,0,0,0)');
     c.fillStyle=gradient;c.fillRect(0,0,W,H)
   }
   c.restore()
 }
 make();
 function category(k){
   if(/^meadowG\d\d$|^vale(Wing|Drift|Nest)$|^airportOverlook10$/.test(k))return 'wild';
   if(WoodlandGardens10.byId.has(k))return 'birds';
   if(/^sq(?:Walk|[ABC]\d)/.test(k))return 'feiting';
   if(/^pearl|^pb[A-EP]\d|^river(?:West|East)10$|^flowerAxis10$/.test(k))return 'pearl';
   if(/^jadeWest|^incline|^jadeVista10|^jw[A-EP]\d/.test(k))return 'jadeWest';
   if(k==='sailWalk10')return 'wards';
   if(/^islet|^islandTrip|^ferry/.test(k))return 'islets';
   if(/^azure/.test(k))return 'azure';
   if(k==='starTrail100'||k==='starLens100'||/^star(Pier|Fork|Reed|Dial|Pine|East)10$/.test(k))return 'starV';
   if(k==='mirrorTrail100'||k==='skipStone100')return 'mirrorV';
   if(k==='brisa'||k==='ibis'||/^(ward|city)/.test(k))return 'wards';
   if(k==='airportRailCity')return 'traffic';
   if(/^airport/.test(k))return 'airport';
   if(/^canal/.test(k))return 'canal';
   if(/^east/.test(k))return 'fair';
   if(/^laguna|^splash/.test(k))return 'bay';
   if(street10.has(k))return 'cove';
   if(/^lake/.test(k))return 'lake';
   if(/^port/.test(k)||['mallGarden','mallSky','cafe','mall'].includes(k))return 'port';
   if(k==='skyCrest'||/^karst|^pass(West|Cave|East)10/.test(k))return 'peak';
   if(/^bay/.test(k)||k==='crescent')return 'bay';
   if(/^lot/.test(k))return 'build';
   if(/^(bus|transfer|airportRail|coast(Airport|Campus|Reef)10|river(Market|Jade|Rail)10|ferry)/.test(k))return 'traffic';
   if(/^(harbor|orchard)/.test(k))return 'north';
   if(/^night/.test(k))return 'fair';
   if(/^beach/.test(k))return 'beach';
   if(/^hood/.test(k)||['tide','rooftop','C1','C2'].includes(k))return 'town';
   if(/^grotto/.test(k)||/^forest10/.test(k)||Massif.points[k]||['palm','spa'].includes(k))return 'peak';
   if(Resort9.sites.some(a=>a.id===k))return 'port';
   return 'bay'
 }
 // Search by the words on a sign or by what the visitor wants to do.
 const tags=new Map();
 const add=(id,names)=>tags.set(id,(tags.get(id)||'')+' '+names);
 for(const q of Boroughs10.towns){
    if(q.mall?.passage)add(q.mall.id,'B1 地下展廊 地下通道 '+q.mall.passage.name);
    if(q.mall)add(q.mall.id,[q.name,q.mall.theme,q.mall.style.en,'购物中心 大商场 商业街 百货 奢侈品 购物 中庭 电梯 扶梯 连廊 过街天桥 餐饮 娱乐'].join(' '));
    if(q.express10)add(q.id,'立交桥 高架 匝道 互通');
    if(Footbridge10.byTown.has(q.key)){
       const b=Footbridge10.byTown.get(q.key);
       add(q.id,'过街天桥 人行天桥 '+b.name+(b.auto?' 自动扶梯':''))
    }
    for(const p of q.civicSites){
       if(p.type==='podium'){
          const n=p.info;
          add(p.id,['AERO','HALO','CAPE','SOLA'][p.variant]+' 双塔 双子塔 门牌 商场 商业街 裙楼 商服 裙房 '+n.podium+'层 '+n.bridge+'层 空中连廊 高空天桥 购物 餐厅')
       }else if(p.type==='twin'){
          add(p.id,(q.twin%2?'三子塔 三塔':'双子塔 双塔')+' 蓝玻璃 高层 天桥 空中连廊'+(q.eastCourt?' 跨路 跨街连桥 过街天桥':''))
       }else if(p.type==='inn')add(p.id,'小酒店 旅店 客栈 前台 阳台 住宿 双床 早餐');
       else if(p.type==='oasis')add(p.id,'城市公园 湖心 人工湖 花园');
       else if(p.type==='kite'||p.type==='terrace')add(p.id,'中心商场 商业街 购物 商铺');
       else add(p.id,'文化中心 表演 艺术')
    }
    add(q.ravine.id,'水岸公园 河流 栈道 观景');
    for(const c of [...q.spines,...(q.mall?.walks||[])])add(c.id,'商业街 步行街 商铺 '+c.stores)
 }
 for(const p of WoodlandGardens10.parks)
    add(p.id,'观鸟 观鸟园 林间花园 鸟类图鉴 观鸟径 长椅 森林步道 拍小鸟 '+WoodlandGardens10.names[p.bird]);
 for(const p of MeadowParks10.places){
    const themes={Ride:'骑行 骑车 单车',Botany:'植物 园艺 花园',Sport:'运动 球场',Picnic:'野餐 露营',Workshop:'工坊 手作'};
    const pair=['Sport','Picnic'].includes(p.lot.group)?'双人 合作 同伴 结伴':'';
    add(p.id,[p.lot.code,p.lot.road,themes[p.lot.group],pair,p.button.label,p.x<0?'草莓岛':'蓝莓岛'].join(' '))
 }
 add('airportOverlook10','风翼观机园 飞机 拍飞机 看飞机 观景台 望远镜 观机台 客机 航站楼 机场 R31 校西 南屿');
 for(const id of ['valeDrift','valeWing','valeNest'])add(id,'蝶汀谷 蝴蝶 花溪 叶舟 树屋 林梢 珊瑚航海城 归帆');
 add('starDial10','望星湖 湖心岛 月轮岛 星盘 三星合相 星环湖畔');
 add('starReed10','望星湖 湖心岛 环湖桥 听水亭');
 add('starEast10','望星湖 蓝莓岛 山路 沿线公园 观景台');
 add('starPine10','望星湖 蓝莓岛 山路 沿线公园 观景台');
 add('karstEast','穿山河 地下河 洞穴 溶洞 洞内坐船 游船 云瀑山');
 add('karstWest','穿山河 地下河 溶洞 西湾埠 游船');
 for(const id of ['passWest10','passCave10','passEast10'])add(id,'穿山公路 M1 云脊号 隧道 巴士');
 add('mall','商场 中庭 手扶梯 自动扶梯 '+Mall10.adverts.map(a=>a.name).join(' '));
 add('splashFlow10','水上乐园 冲浪 造浪池');add('park','水上乐园 水滑梯');
 add('wheel','月牙湾 摩天轮 茶舱');
 const promenade=PearlParks10.walks.map(w=>({bridge:w.bridge,w:w.width,points:w.points.map(p=>[p.x,p.z])}));
 const berths=PearlCruise10.stops.map(q=>q.access.map(p=>[p.x,p.z]));
 add('pearlAquarium10','澜心海洋馆 澜心洲 水族馆 海底隧道 观鱼 海龟 魟鱼 江心岛 湖心岛 鲸翼花园 灯光秀 珊瑚 海底世界 科普');
 add('pearlStage10','潮生剧场 演出 花幕 舞台 夜游');
 add('pearlKite10','风筝岛 亲子 放风筝 水上活动');
 add('pearlSpring10','喷泉 漪光水庭 花园');
 add('pbP1','天文馆 科学馆 天体仪 科技馆 亲子');
 add('pbP2','剧院 灯光秀 表演 大剧场');
 add('pbP3','图书馆 航海 书店');
 add('jwP1','美术馆 花窗 艺术馆 屋顶 螺旋展廊');
 add('pearlAvenue10','云帆科创港 花埠广场 滨江广场 商业街');
 for(const q of PearlCruise10.stops)add(q.id,'栖光号 澜江游船 环岛游船 江心岛码头 水上巴士 夜游');
 for(const p of ShoreVenues10.places){
    add(p.id,p.actions.map(a=>typeof a.label==='string'?a.label:'').join(' ')+' '+p.counters.map(q=>q.name).join(' '));
    if(p.lot.bank)add(p.id,p.lot.bank==='N'?'云帆科创港 北岸':'空港工场 南岸');
    if(/^jwA/.test(p.id))add(p.id,'汤宿 温泉 泡池');
    if(/^jwE/.test(p.id))add(p.id,'东湾水街 湖上建筑 水上')
 }
 for(const d of TideLandings10.stops)add(d.id,'冲浪板 穿越澜江 入海口 水上导航 码头');
 add('sqA1','商业双子塔 54层 32层 空中连桥 购物中心 帆船 一线江景');
 add('flowerAxis10','花城广场 科学馆 花园 滨江 水庭');
 add('sailWalk10','航海城 归帆步行街 珊瑚航海城 步行广场');
 for(const stop of Incline10.stops)add(stop.id,'山间斜梯 斜行电梯 山地电梯 观景电梯 直达 望星湖 流晶东湾 东湾水街 玻璃车厢');
 const recent=['pearlAquarium10','valeWing','sailWalk10','inclineRidge10','airportOverlook10','meadowG01','meadowG23','jadeVista10','pearlCruiseNorth','sqA1','valeDrift','meadowG32','flowerAxis10','riverWest10','sqWalk10','jwP1','pbP2','jwA3','pearlNorthArch','pearlStage10','pbB2','pbP1','pearlKite10','jwE1','pbP3','citywork_podium','citystep_twin','brisa','cityhead_podium','starDial10','karstEast','passCave10','mall','wheel','splashFlow10','cityjade_podium','ibis','citygarden_podium','airportGate','azurePier','azureFlight','airportRailCity','starLens100','skipStone100','ferrySouth10','laguna','splashFlow10','grottoPool','wardstep','wardriver','wardwoods','islet1','canalCityTiles','canalJade','canalWind','airportHall','eastPond','canalLake','cove10','glaze10','lakeGallery10','lakeGlass10','skyCable','portFilm','crescent','hoodPutt','mallSky','bayClub','crestGate','mistLake','crestTop','cliffWalk','beachClub','tide','palm','visitor','market','bank','hospital','mall','harborHub','harborCay','hoodSquare','hoodRoof','nightShow','orchardPick','lotA01','lotB01','lotC01','wheel','peak','start'];
 const listedCore10=[...new Set([...recent,...atlasOrder])].filter(id=>{
   const p=bySpot(id);return p&&p.x>-620&&p.x<750&&p.z>-797&&p.z<150&&!/^lot/.test(id)
 });
 // The route and walking maps use the terminal's physical survey.
 // Local x is measured from the main doors. +Z points south.
 const airportStops=['airportGate','airportLounge','airportHall','airportTower','coastAirport10','airportRailHall'];
 function airfield(ctx,px,pz,z){
   const plan=Airport10.plan,cx=plan.x,landing=Airport10.surfaces;
   const detail=z>.81,near=z>1.32;
   ctx.save();ctx.translate(px(cx),pz(0));ctx.scale(z,z);
   const block=(x,y,w,h,tone)=>{
      ctx.fillStyle=tone;ctx.fillRect(x-.5*w,y-.5*h,w,h)
   };
   const disc=(x,y,r,tone)=>{
      ctx.fillStyle=tone;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
   };
   const line=(p,w,c,fill=null)=>{
      ctx.beginPath();for(const [u,v] of p)ctx.lineTo(u,v);
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
   };
   const sea='#406c7e',slate='#627883',cream='#fff2cd',paper='#fff9e9',gold='#c19654';
   // Runway, taxiway A and the same six connecting spurs as the aircraft.
   for(const s of landing){
      block(s.x-cx,s.z,s.w,s.d,s===Airport10.runway?'#526876':'#8c9da1');
      if(s.name==='TWY')block(s.x-cx,s.z,1.2,s.d,'#f9d681')
   }
   const runway=Airport10.runway,rx=runway.x-cx;
   block(rx,-263,2590,max(.95,1/z),'#f5d284');
   for(const side of [-1,1])block(rx,-390+side*22.5,runway.w-1,1.15,paper);
   for(let j=-20;j<=20;j++)block(rx+60*j,-390,30,1.45,paper);
   if(z>.455)for(const t of Airport10.thresholds){
      const side=t.forward,x=t.x-cx;
      for(let k=-5;k<=5;k++)if(k)block(x+side*21,t.z+k*3.12,29,1.72,paper);
      for(const k of [-1,1])block(x+side*300,t.z+11.8*k,45,5.82,paper);
      ctx.save();ctx.translate(x+side*68,t.z);ctx.rotate(side*PI*.5);
      ctx.font='bold 19px system-ui';ctx.fillStyle=paper;ctx.fillText(t.id,0,0);ctx.restore()
   }
   if(px(cx+546)<0||px(cx-367)>ctx.canvas.width||pz(-266)>ctx.canvas.height||pz(176)<0){
      ctx.restore();return
   }
   block(15.5,-111,467,278,'#ced2c8');
   block(391.94,-126.66,285.867,168.813,'#bdc7bf');
   for(const [x,front,w,d] of Forecourt10.apron){
      const u=x-cx,v=front+d*.5;
      block(u,v,w,d,'#658291');block(u,v,w-3,d-4,'#9dbbc2');
      block(u,v,w-3,4,'#dce3dd')
   }
   if(detail){
      block(13.44,-224,455,.93,'#be8a69');
      for(let x=-202;x<242;x+=22)block(x,-176,.38,124,'#b5c0b9');
      for(let y=-239;y< -115;y+=22)block(15,y,460,.38,'#b5c0b9')
   }
   for(const x of plan.stands){
      block(x,-224,1.02,77.5,'#e7b561');
      if(!detail)continue;
      for(const d of [-1,1]){
         block(x+21.1*d,-193,.78,45,paper);block(x+14.5*d,-171.1,13,.76,paper);
         ctx.lineWidth=1;ctx.strokeStyle='#efbd63';ctx.beginPath();
         ctx.moveTo(x,-241);ctx.quadraticCurveTo(x,-263,x+d*22,-263);ctx.stroke()
      }
      if(x!==0||Trips.active?.kind!=='airTour10'){
         ctx.save();ctx.translate(x,-192);
         line([[0,17],[2,14],[2,4],[16,-3],[16,-5],[2,-2],[1.4,-12],[6,-15],[6,-16],[0,-15],[-6,-16],[-6,-15],[-1.4,-12],[-2,-2],[-16,-5],[-16,-3],[-2,4],[-2,14]],.84,'#68848d',paper);
         block(0,-12.3,2.4,5.6,'#4b869b');ctx.restore()
      }
   }
   // Trace the real curb loop, crosswalk and south rail approach.
   for(const x of [-247,326]){
      block(x,58.52,187.18,70.22,'#899c9e');
      if(detail)for(let i=-13;i<=13;i++)if(i)for(const d of [-1,1])block(x+5.96*i,58.5+d*22,.55,10,'#d5ddce')
   }
   for(const r of Forecourt10.roads){
      const route=r.points.map(([x,v])=>[x-cx,v]);
      line(route,r.width+2.74,'#f4ecd5');line(route,r.width,slate);
      if(detail){ctx.setLineDash([4,3]);line(route,.68,'#f6d591');ctx.setLineDash([])}
   }
   disc(24.6935,103.39,7.339,slate);
   const ring=Forecourt10.rotary;
   airportArms46(cx,(p,w)=>line(p,w,slate));
   disc(ring.x-cx,ring.z,ring.radius,slate);
   disc(ring.x-cx,ring.z,ring.apron,'#e5cc9b');
   disc(ring.x-cx,ring.z,ring.bed,'#66996f');
   if(detail)for(let j=0;j<9;j++)block(35.5+8.31*j,105.37,5.37,2.69,'#f2c466');
   for(const a of Forecourt10.islands)block(a.x-cx,a.z,a.w,a.d,'#66996f');
   for(const side of [-1,1]){
      block(53.67*side,32.75,79.81,9.53,sea);
      block(53.67*side,32.75,77.71,6.97,'#a5d1cf');
      if(detail)for(let j=0;j<5;j++)disc(side*(26+j*13.261),50.3,3.87,'#56896f')
   }
   block(-10,134,64,15,sea);block(-10,134,61,12,'#d2ece3');
   block(0,101,9,52,paper);block(0,101,6.7,52,'#68a6bd');
   block(0,26,18,23,'#f2e5c9');
   for(const v of [42.43,65.55])for(let j=-2;j<=2;j++)block(0,v+j*1.67,9,.94,paper);
   line([[100,-26.4],[180,-26.4],[180,-83]],6.64,paper);
   line([[100,-26.4],[180,-26.4],[180,-83]],1.33,'#5992a5');
   block(180,-87.31,34.42,32.2,'#d9e5df');
   disc(180,-87.31,14.8,sea);disc(180,-87.31,10.7,paper);disc(180,-87.31,8.4,'#668fa3');
   // Roof, lantern and the ten skylights are filled from the 3D vertices.
   ctx.save();ctx.translate(2.6,3.65);line(plan.outline,0,null,'#254d5b54');ctx.restore();
   line(plan.outline,3.2,paper,'#dfb779');
   const rib=near?1.04:1.35;
   for(const p of plan.ribs)line(p,rib,gold);
   for(const p of plan.slots)line(p,rib,cream,'#679dac');
   disc(0,plan.z,plan.eye+2.7,'#ffedc8');
   disc(0,plan.z,plan.eye,sea);disc(0,plan.z,plan.eye-2.6,'#91c9ce');
   if(near)for(let j=0;j<10;j++){
      const a=j*TAU/10;line([[0,plan.z],[(plan.eye-1)*sin(a),plan.z+(plan.eye-1)*cos(a)]],.57,paper)
   }
   line([[0,130],[0,-141]],5.74,paper);
   line([[0,130],[0,-141]],2.33,'#277c91');
   if(near)for(const h of [85,17,-87,-118])line([[-3,h+4],[0,h],[3,h+4]],1.58,sea);
   ctx.restore();
 }
 function listed(){
    if(view.search){
       const ranked=[];
       for(let k of [...new Set([...recent,...atlasOrder])]){
         const p=bySpot(k);if(!p)continue;
         const categoryID=category(k),h=view.search.replace(/\s/g,'');
         const test=(text)=>String(text).replace(/\s/g,'').toLowerCase().includes(h);
         const rank=test(p.name)?0:test(k)?1:test(tags.get(k)||'')?1.5:test(p.desc)||k==='crestTop'&&test('望海峰 540米 连山索道')?2:
           test(lookup[categoryID][1]+' '+labels10[categoryID]+' '+(lodging10.includes(k)?'酒店 住宿 套房':''))?3:99;
         if(rank<99)ranked.push([k,rank])
       }
       if(partial9.cityGuide104)ranked.push(...partial9.cityGuide104.search(view.search));
       ranked.sort((a,b)=>a[1]-b[1]);return [...new Set(ranked.map(q=>q[0]))]
    }
    if(view.zone==='airport')return airportStops.slice();
    if(view.zone==='core')return listedCore10;
    if(view.zone==='birds')return WoodlandGardens10.parks.map(p=>p.id);
    if(view.zone==='wild')return ['valeWing','valeDrift','valeNest','airportOverlook10',...MeadowParks10.places.map(p=>p.id)];
    if(view.zone==='pearl'||view.zone==='jadeWest'||view.zone==='feiting')return [...new Set([...recent,...atlasOrder])].filter(k=>entries[k]&&category(k)===view.zone);
    if(view.zone==='lodging')return lodging10.filter(k=>entries[k]);
    if(view.zone==='whole')return [...new Set([...recent,...atlasOrder])].filter(k=>entries[k]&&k!=='pin'&&k!=='peer');
    if(view.zone==='traffic')return atlasOrder.filter(k=>IslandLines10.survey().stops.has(k)||['shuttle','cable','crestGate','L','skyCable','skyCrest','coveBridge','lakeBoat10','airportGate','azureFlight'].includes(k)||/^(bus|harbor|airportRail|coast(Airport|Campus|Reef)10|river(Market|Jade|Rail)10|ferry|transfer|ward)/.test(k));
    return atlasOrder.filter(k=>category(k)===view.zone)
 }
 function fit(zone){
   const [,name,x,z,width]=lookup[zone]||departments[0];Object.assign(view,{zone,x,z,width,search:''})
 }
 function focus(x,z,width=null){
   view.x=clamp(x,-9260,9240);view.z=clamp(z,-9020,3220);
   if(width!==null)view.width=clamp(width,88,21000)
 }
 function viewOf(k){
   if(airportStops.includes(k)&&(view.search||view.zone!=='airport')){
     const [,,x,z,extent]=lookup.airport;focus(x,z,extent);return
   }
   const pt=k==='pin'?customSpot:bySpot(k);
   if(!pt)return;
   if(view.zone==='whole'||view.zone==='wards'||view.zone==='wild'||view.zone==='birds'||view.search||abs(view.x-pt.x)>.403*view.width||abs(view.z-pt.z)>.26*view.width){
     const kind=category(k);focus(pt.x,pt.z,kind==='wards'?887:kind==='build'?297:kind==='north'||kind==='peak'?660:kind==='town'?514:kind==='traffic'?361:kind==='cove'?216:309)
   }
 }
 // The original lot centres are still the navigation anchors. Decks,
 // ground-floor walls and pool openings have their own local coordinates.
 // Project once here, not every time the radar or atlas is repainted.
 const bayPlates10=(()=>{
    const east=[0,4.4,26.96,23.56],villa=[0,4.25,30.86,27.5];
    const pads={
       A:[0,4.65,55.78,33.7],D:villa,C1:villa,C2:villa,
       F:[0,7.75,35.8,34.5],H:[0,0,23.3,16],J:[0,0,23.01,18.018],
       E1:[.606,4.613,25.748,23.134],E2:east,E3:east,G:east,Q:[0,1.87,24.56,18.58],
       P:[0,-2,41,25],L:[.5,-5.5,40,24.86],K:[0,-3,46,36]
    };
    const pane=[0,.2,21.62,11.42];
    const bodies={
       E1:[.3345,.2,20.951,11.42],E2:pane,E3:pane,Q:pane,G:pane,
       K:[0,-3,42,31],P:[-.5,-2,39,22],L:[.43,-5.4,39.26,24.388]
    };
    const surfaces=[];
    for(const s of data.sites){
       const rectAt=([u,v,w,d],c)=>{
          const [x,z]=local(s,u,v);
          surfaces.push([x,z,w,d,c,s.rotation])
       };
       rectAt(pads[s.id]||[0,0,s.w+3.3,s.d+4.3],'#f7e1ac');
       rectAt(bodies[s.id]||[0,0,s.w,s.d],s.id==='K'?'#536e73':'#ac7953');
       if(s.id==='K')rectAt([0,-3,36,27],'#90a39f');
       for(const [i,[w,d]] of s.pools.entries()){
          const u=s.id==='A'?(i?16:-7):0;
          const v=s.id==='F'?17.5:s.id==='A'?(i?16.5:17):pads[s.id]===villa?14:pads[s.id]===east||s.id==='E1'?12.65:s.d/2+3;
          const [x,z]=local(s,u,v);
          const live=recorded.pools.find(p=>abs(p[0]-x)<.08&&abs(p[1]-z)<.08);
          surfaces.push(live?[live[0],live[1],live[2],live[3],'#33adbd',live[4]]:
             [x,z,w,d,'#33adbd',s.rotation])
       }
       // The rooftop bath is not part of the set of sea-level mirrors.
       if(s.id==='F')rectAt([-1.36,-.2,13.16,5.46],'#67cbd4')
    }
    return surfaces
 })();

 // Two inset plans in world metres. Build these once from the actual lots,
 // independent of which hotel rooms and pier meshes are currently visible.
 // The moving radar reuses the same paper tile as the neighbouring streets.
 const waterfront10=(()=>{
   const hotel=typeof Retreat10==='undefined'?null:Retreat10;
   const port=typeof Wharf10==='undefined'?null:Wharf10;
   const site=hotel?.origin,tiers=[],baths=[],banks=[],planks=[],halls=[];
   const sand='#f1dfbf',wood='#ca9567',pool='#35b8c8',ivory='#fff2cf';
   function fan(width,front){
      const points=[[-10.72,-12.35],[10.72,-12.35],[width,-5.5]];
      for(let i=0;i<=24;i++){
         const a=PI*i/24,c=cos(a);
         points.push([width*Math.sign(c)*Math.pow(abs(c),.798),3.1+(front-3.1)*Math.pow(sin(a),.798)])
      }
      points.push([-width,-5.5]);return points
   }
   if(site){
      // Retreat10 widens the balconies towards the bay. The foremost suite
      // in each four-storey band supplies the actual outer slab dimensions.
      for(const i of [0,4,8]){
         const s=hotel.rooms[i];
         if(s)tiers.push(fan(s.width,s.front))
      }
      for(const [x,z,w,d] of recorded.pools){
         const u=x-site.x,v=z-site.z;
         if(u-w*.5>=-15&&u+w*.5<=18.57&&v-d*.5>=-16&&v+d*.5<=25.95)
            baths.push([u-w*.5,v-d*.5,w,d])
      }
   }
   const terraces=[
      [-12,-31.463,4.03,30.93],[-8.232,-20.689,11.43,9.344],
      [-23.56,-22.416,19.043,4.344],[-21.466,-6.185,3.886,28.119],
      [-17.43,2.166,4.89,3.594],[-28.668,-14.424,11.63,11.641],
      [1.784,-.65,33.568,30.7],[3.827,20.321,27.87,11.244]
   ].map(([x,z,w,d])=>[x-w/2,z-d/2,w,d]);
   const roofColours={harborlab:'#477592',salon:'#77a7a6',press:'#528691',
      expo:'#6093ac',shells:'#be8062',signal:'#5e83a2'};
   if(port){
      // Preserve the narrow northern and southern links. Only the actual
      // pier rectangles are paved. The passage between banks stays water.
      for(const pier of port.paths)for(const [l,r,a,b,bridge] of pier)
         (bridge?planks:banks).push([l,a,r-l,b-a]);
      for(const b of port.buildings){
         const pts=[];
         for(let i=0;i<4;i++){
            const u=b.x+(i===0||i===3?1:-1)*(b.w/2-2.5);
            const v=b.z+(i<2?1:-1)*(b.d/2-2.5);
            for(let j=0;j<=3;j++){
               const a=(i+j/3)*PI*.5;
               pts.push([u+2.5*cos(a),v+2.5*sin(a)])
            }
         }
         halls.push({pts,x:b.x,z:b.z,s:b.s,w:b.w,d:b.d,roof:roofColours[b.id]||'#658b9b'})
      }
   }
   function draw(ctx,px,pz,zoom,inside){
      const hotelHere=site&&inside(site.x-8,site.z-10.5,37);
      const pierHere=banks.length&&inside(-7,-167.2,119);
      if(!hotelHere&&!pierHere)return;
      const close=zoom>=1.15;
      const fill=(x,z,w,d,c)=>{
         ctx.fillStyle=c;ctx.fillRect(x,z,w,d)
      };
      // Draw adjoining slabs as a single fill, without internal seams
      // at fractional minimap zooms.
      const slabs=(rects,c)=>{
         ctx.beginPath();
         for(const p of rects)ctx.rect(p[0],p[1],p[2],p[3]);
         ctx.fillStyle=c;ctx.fill()
      };
      const area=(points,c)=>{
         ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
         for(let j=1;j<points.length;j++)ctx.lineTo(points[j][0],points[j][1]);
         ctx.closePath();ctx.fillStyle=c;ctx.fill()
      };
      if(hotelHere){
         ctx.save();ctx.translate(px(site.x),pz(site.z));ctx.scale(zoom,zoom);
         slabs(terraces,sand);
         fill(-33.74,-19.61,10.14,10.37,'#729593');
         if(tiers[0])area(tiers[0],'#355d74');
         if(tiers[1])area(tiers[1],'#6797ab');
         if(tiers[2])area(tiers[2],'#a1c9c5');
         if(close){
            fill(-10.42,-15.96,4.28,4.4,ivory);
            fill(-9.67,-12.78,2.83,1.14,wood);
         }
         for(const [x,z,w,d] of baths){
            fill(x-.34,z-.34,w+.68,d+.68,ivory);
            fill(x,z,w,d,pool)
         }
         ctx.restore()
      }
      if(pierHere){
         ctx.save();ctx.translate(px(0),pz(0));ctx.scale(zoom,zoom);
         slabs(banks,'#eadbbd');slabs(planks,wood);
         fill(-123,-181.325,94,5.45,ivory);
         fill(45,-180.625,65,5.45,ivory);
         for(const b of halls){
            if(!inside(b.x,b.z,18))continue;
            area(b.pts,b.roof);
            if(!close)continue;
            fill(b.x-b.w/2+3.46,b.z-b.d/2+3.46,b.w-6.92,b.d-6.92,'#b9d3ca');
            fill(b.x-1.66,b.z+b.s*b.d/2-1.17,3.32,2.34,ivory)
         }
         ctx.restore()
      }
   }
   return draw
 })();

 // The radar follows the player. Retain a small border of static land
 // and pavement so each compass update need only reproject that tile.
 // Vehicles, owned plots, active courses and markers are always live.
 const paper=document.createElement('canvas');
 const tile={x:0,z:0,zoom:0};
 // Work in atlas pixels, independently of terrain LOD and search order.
 // Index numbers belong to listed(). A place group has no index of its own.
 function placeLabels46(canvas,ctx,items,radius,tiny,px,pz){
    const W=canvas.width,H=canvas.height,panel=canvas.getBoundingClientRect();
    const bars=[],labels=[],clusters=[],count=items.length;
    const margin=tiny?10:6,size=tiny?35:24;
    const range=radius*(count>115?5.55:count>48?4.55:3.28);
    // Close views fan coincident entrances out into single selectable pins.
    const collect=count>14&&view.width>155;
    for(const item of items){
       const {u,v}=item;
       if(!collect||item.keep){labels.push(item);continue}
       let group=null,best=range*range;
       for(const g of clusters){
          const score=(u-g.u)**2+(v-g.v)**2;
          if(score>=best||max(g.r,u)-min(g.l,u)>W*.21||max(g.b,v)-min(g.t,v)>H*.22)continue;
          best=score;group=g
       }
       if(!group){clusters.push({u,v,l:u,r:u,t:v,b:v,all:[item]});continue}
       group.all.push(item);
       group.u+=(u-group.u)/group.all.length;group.v+=(v-group.v)/group.all.length;
       group.l=min(group.l,u);group.r=max(group.r,u);group.t=min(group.t,v);group.b=max(group.b,v)
    }
    for(const g of clusters){
       g.u=(g.l+g.r)/2;g.v=(g.t+g.b)/2;
       labels.push(g.all.length===1?g.all[0]:g)
    }
    const priority=g=>g.selected?2:g.target?1:0;
    const edge=g=>min(g.u,g.v,W-g.u,H-g.v);
    labels.sort((a,b)=>priority(b)-priority(a)||edge(a)-edge(b));
    // Reserve the actual on-screen controls, player, compass and scale.
    const reserve=(u,v,w,h)=>{
       if(u+w<0||u-w>W||v+h<0||v-h>H)return;
       let i=0,j=bars.length;
       while(i<j){const k=(i+j)>>1;if(bars[k].a<u-w)i=k+1;else j=k}
       bars.splice(i,0,{a:u-w,b:u+w,c:v-h,d:v+h})
    };
    if(panel.width&&panel.height)for(const id of ['chartButtons','overfly10']){
       const el=$(id);if(!el||el.hidden)continue;
       const a=el.getBoundingClientRect(),x=W/panel.width,z=H/panel.height;
       reserve((a.left-panel.left+a.width*.5)*x,(a.top-panel.top+a.height*.5)*z,a.width*x*.5+5,a.height*z*.5+5)
    }
    reserve(W-48,30,29,27);
    const scale=[10,20,50,100,200,500,1000,2000,5000].find(d=>d*W/view.width>100)||5000;
    reserve(33+scale*W/view.width*.5,H-30,17+scale*W/view.width*.5,39);
    reserve(px(P.x),pz(P.z),22,25);
    if(state.peer)reserve(px(state.peer.x),pz(state.peer.z),18,18);
    // Keep the centre of a junction, and the returning shoreline lanes,
    // readable. Selected and navigated points still get first choice.
    function crossroads(){
       if(view.width>=4870)return;
       const zoom=W/view.width;
       const gap=(x,z,r)=>{
          const d=clamp(r*zoom+3,10,64);
          reserve(px(x),pz(z),d,d)
       };
       const g=CoastLink100.lakeGate,a=Forecourt10.rotary,t=partial9.reefGate;
       gap(g.cx,g.cz,g.ring);gap(a.x,a.z,a.radius);gap(660,-781.5,8.08);
       if(t)gap(t.X,t.T,t.outer);
       for(const q of Boroughs10.towns)gap(q.x,q.z,20.5);
       for(const q of Roads9.circles)gap(q.x,q.z,7.55);
       for(const r of Canal10.streets){
          if(r.kind==='shore')for(let j=0;j<r.points.length;j+=12){
             const [x,z]=r.points[j];gap(x,z,r.width)
          }
          if(r.kind==='cable'){
             const [x,z]=r.points[0],l=r.points.at(-1)[0];
             reserve(px((x+l)/2),pz(z),abs(l-x)*zoom/2+3,clamp(r.width*zoom,9,44))
          }
       }
    }
    // The closest free point is either the anchor itself or on the edge
    // of a blocked interval. Test those rows, scanning the open x ranges.
    function seat(u,v,w,h){
       const x=clamp(u,w,W-w),y=clamp(v,h,H-h);
       if(bars.every(b=>x+w<=b.a||x-w>=b.b||y+h<=b.c||y-h>=b.d)){
          reserve(x,y,w,h);return [x,y]
       }
       let best=Infinity,U=x,V=y;
       function row(t){
          if(t<h||t>H-h||(t-y)**2>=best)return;
          let left=w;
          const gap=right=>{
             if(left>right)return;
             const a=clamp(x,left,right),d=(x-a)**2+(y-t)**2;
             if(d<best){best=d;U=a;V=t}
          };
          for(const r of bars){
             if(t<=r.c-h||t>=r.d+h)continue;
             gap(min(r.a-w,W-w));left=max(left,r.b+w);
             if(left>W-w)return
          }
          gap(W-w)
       }
       row(y);
       if(best>0)for(const r of bars){row(r.c-h);row(r.d+h)}
       reserve(U,V,w,h);return [U,V]
    }
    ctx.save();
    const font='700 '+size+'px "PingFang SC",system-ui,sans-serif';
    ctx.font=font;
    let streets=false;
    for(const g of labels){
       if(!streets&&!g.selected&&!g.target){crossroads();streets=true}
       const text=g.all?g.all.length+'处':'';
       const hw=g.all?Math.ceil(ctx.measureText(text).width*.5+size*1.09):radius;
       const hh=g.all?size*.94:radius;
       const w=hw+margin+(g.selected?8:0),h=hh+margin+(g.selected?8:0);
       const [u,v]=seat(g.u,g.v,w+2,h+2);
       Object.assign(g,{x:u,y:v,text,hw,hh});
       if(g.all){
          // Fit every member with a clear margin. Bounded group spans
          // make each tap reduce the extent, even for stacked locations.
          const ids=g.all.map(t=>t.id),s=view.width/W;
          view.pins.push({u,v,w,h,group46:ids,x:view.x+((g.l+g.r-W)*.5)*s,z:view.z+((g.t+g.b-H)*.5)*s,
             span:max(88,(g.r-g.l)*s*1.56,(g.b-g.t)*s*2.34)})
       }else{
          view.pins.push({u,v,w,h,id:g.id,wild:false});
          if(hypot(u-g.u,v-g.v)>radius){
             ctx.beginPath();ctx.moveTo(g.u,g.v);ctx.lineTo(u,v);ctx.strokeStyle='#17473cb5';ctx.lineWidth=2;ctx.stroke();
             ctx.beginPath();ctx.arc(g.u,g.v,g.selected?5:3.2,0,TAU);ctx.fillStyle=g.selected?'#ffd276':'#17473c';ctx.fill()
          }
       }
    }
    // Draw strokes before any numbers. A group uses a blue lozenge, a
    // magnifier and a count with a unit, distinct from the green indices.
    for(const g of labels){
       const {x,y,hw,hh}=g;
       if(!g.all){g.badge(x,y);continue}
       ctx.beginPath();ctx.roundRect(x-hw,y-hh,hw*2,hh*2,size*.67);
       ctx.fillStyle='#173f5a';ctx.fill();ctx.strokeStyle='#fff9dc';ctx.lineWidth=2.6;ctx.stroke();
       const a=x-hw+size*.84,b=y-size*.09,k=size*.371;
       ctx.strokeStyle='#ffd77a';ctx.lineWidth=size*.114;
       ctx.beginPath();ctx.arc(a,b,k,0,TAU);ctx.moveTo(a+.74*k,b+.74*k);ctx.lineTo(a+1.48*k,b+1.48*k);ctx.stroke();
       ctx.lineWidth=size*.077;ctx.beginPath();ctx.moveTo(a-.48*k,b);ctx.lineTo(a+.48*k,b);
       ctx.moveTo(a,b-.48*k);ctx.lineTo(a,b+.48*k);ctx.stroke();
       ctx.font=font;ctx.fillStyle='#fffbee';ctx.fillText(g.text,x+size*.647,y+.5)
    }
    ctx.restore()
 }
 function draw(canvas,big,bake=false){
   const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
   const zoom=big?w/view.width:state.travel==='wing'?clamp(1.44/(1+P.y*.0093),.39,1.1):state.travel||state.boat?1.58:2.404;
   const X=big?view.x:P.x,Z=big?view.z:P.z;
   const px=x=>w/2+(x-X)*zoom,pz=z=>h/2+(z-Z)*zoom;
   const broad=big&&view.width>=4870&&!view.search,regional=big&&view.width>=9100;
   const isTiny=big&&canvas.clientWidth<453;
   const wild=broad&&(view.zone==='wild'||view.zone==='birds'),reservedPins=[];
   const radius=big?wild?(isTiny?36:25):isTiny?31:24:6;
   const inside=(x,z,slop=0)=>abs(x-X)<w/(2*zoom)+slop&&abs(z-Z)<h/(2*zoom)+slop;
   ctx.save();ctx.fillStyle='#2c7f8b';ctx.fillRect(0,0,w,h);
   ctx.imageSmoothingEnabled=true;
   if(!broad&&(big||bake)){
     if(X-w/(2*zoom)<left+209||X+w/(2*zoom)>left+W/scale-209||Z-h/(2*zoom)<top+209||Z+h/(2*zoom)>top+H/scale-209)
        ctx.drawImage(wide,px(chartBox.x),pz(chartBox.z),chartBox.w*zoom,chartBox.h*zoom);
     ctx.drawImage(land,px(left),pz(top),W*zoom/scale,H*zoom/scale)
   }
   ctx.lineJoin=ctx.lineCap='round';ctx.textAlign='center';ctx.textBaseline='middle';
   const stroke=(pts,width,tint,dashes=[])=>{
    ctx.lineWidth=width;ctx.strokeStyle=tint;ctx.beginPath();ctx.setLineDash(dashes);
    for(let i=0;i<pts.length;i++)ctx.lineTo(px(pts[i][0]),pz(pts[i][1]));ctx.stroke();ctx.setLineDash([])
   };
   const rect=(x,z,b,d,tint,angle=0)=>{
    if(!inside(x,z,max(b,d)))return;
    ctx.save();ctx.translate(px(x),pz(z));ctx.rotate(-angle*rad);ctx.fillStyle=tint;
    ctx.fillRect(-b*zoom/2,-d*zoom/2,b*zoom,d*zoom);ctx.restore()
   };
   function path(pts,width,co='#fff2d2'){
    stroke(pts,max(1.29,width*zoom+1),'#537e6577');stroke(pts,max(.916,width*zoom),co)
   }
   function circle103(x,z,outer,hole,co='#f8e7c6'){
      if(!inside(x,z,outer+3)||zoom*outer<1.94)return;
      const disc=(r,tint)=>{
          ctx.fillStyle=tint;ctx.beginPath();ctx.arc(px(x),pz(z),r,0,TAU);ctx.fill()
      };
      if(zoom*outer>3.4)disc(zoom*outer+.88,'#536f5f88');
      disc(zoom*outer,co);
      if(hole>0){
         const r=max(1.75,zoom*hole);
         disc(r+.75,'#a09166');disc(r,'#467a58');
         if(r>4.2)disc(r*.405,'#a6bb72')
      }
   }
   if(!big&&!bake){
      let ratio=zoom/tile.zoom;
      if(!tile.zoom||ratio<.916||ratio>1.117||
         abs(px(tile.x)-w/2)+w/2+2>paper.width*ratio*.5||
         abs(pz(tile.z)-h/2)+h/2+2>paper.height*ratio*.5){
         if(paper.width!==w+228||paper.height!==h+228){paper.width=w+228;paper.height=h+228}
         draw(paper,false,true);
         tile.x=X;tile.z=Z;tile.zoom=zoom;ratio=1
      }
      const dw=paper.width*ratio,dh=paper.height*ratio;
      ctx.drawImage(paper,px(tile.x)-dw*.5,pz(tile.z)-dh*.5,dw,dh)
   }else{
    if(inside(3,0,325)){
     for(let r of data.routes)path(r.pts,r.width,r.kind==='roof'?'#bd8553':'#f2d7ac');
     for(const p of bayPlates10)rect(p[0],p[1],p[2],p[3],p[4],p[5]);
     for(let r of Ridge.runs){
       const pts=[];for(let u=0;u<=r.len;u+=2.65){const p=r.at(u);pts.push([p.x,p.z])}stroke(pts,max(1.3,1.17*zoom),'#ffc693')
     }
     stroke(Ridge.guideNodes.flat().map(([x,y,z])=>[x,z]),max(1.25,zoom),'#213e37',[4,3]);
     for(let [x,y,z] of Ridge.cable)rect(x,z,6.57,5,'#ecb873');
     rect(Ridge.wheel[0],Ridge.wheel[2],4.9,Ridge.wheelSpec.radius*2,'#f7e4ca',Ridge.wheelSpec.yaw-90);rect(36.92,35.5,11,8,'#f6dcb0');
     path([[-43,47],[-22,44],[-12,44],[-8,50],[-16,60],[-32,62]],3.6,'#e4984b');
     rect(12,50,10,7,'#e3a762');rect(24,71,16,13,'#d5a16e');
     for(let sp of Ridge.stages)path([[sp.x,sp.z-1.92],[sp.x+sp.dx,sp.z+sp.l+1.304]],6.24,'#a6edf2')
    }
    if(inside(-583,-664,661)){
      for(let r of [...Massif.paths,Grotto10.path,...ForestWalk10.walks,...Massif.rails]){
       if(!r.map9){r.map9=[];for(let d=0;d<=r.length;d+=4.6){const p=r.at(d);r.map9.push([p.x,p.z])}}
       const track=Massif.rails.includes(r);
       stroke(r.map9,max(2.12,(track?5:3.4)*zoom),track?'#324b49':'#efd7a5');
       if(track)stroke(r.map9,max(1.26,1.62*zoom),'#f6eac2',[4.87,3.37])
      }
      ctx.fillStyle='#6ed1c7';ctx.beginPath();ctx.ellipse(px(-472),pz(-619),54*zoom,26*zoom,.39,0,TAU);ctx.fill();
      path([[-549,-662],[-519,-649],[-501,-633],[-472,-619]],10,'#e1faf3')
    }
    if(!broad){
       if(inside(2440,2043,235)){
          for(let [a,b,c,d] of Azure10.polygons)rect((a+b)*.5,(c+d)*.5,b-a,d-c,'#d5cbb0');
          for(let deck of Azure10.decks){
             ctx.beginPath();ctx.fillStyle='#b2997b';
             ctx.ellipse(px(deck.x),pz(2138),26*zoom,23.87*zoom,0,0,PI);ctx.fill()
          }
          for(let {x,z,w,d} of Azure10.quays)rect(x,z,w,d,'#d6b68c');
          for(let p of Azure10.moorings)rect(p.x,p.z+5.2,4.7,14.99,'#f5f3e1');
          for(let x of [2407,2473])rect(x,2026,6.62,18.1,'#cda273');
          path([[2356,2054],[2524,2054]],8.74,'#fcf5dd');
          if(big&&Azure10.active){
             const circuit=[[2440,1991],...Azure10.course.map(g=>[g[0],g[2]])];
             stroke(circuit,max(1.78,1.4*zoom),'#ffd277',[6,4])
          }
       }
       for(let [i,b] of LakeLinks100.links.entries()){
          if(!inside(b.points[0].x,b.points[0].z,b.metres+16))continue;
          if(!b.mapTrail)b.mapTrail=b.points.map(p=>[p.x,p.z]);
          path(b.mapTrail,3.34,'#f4deaf');
          rect(b.entryHut.x,b.entryHut.z,5.24,4.198,'#a56d4a')
       }
       partial9.pocketVale?.map(path,rect,inside);
       partial9.airportOverlook?.map(path,rect,inside);
       partial9.meadowParks?.map(path,rect,inside);
       if(inside(4130,-3386,1428))partial9.starIsle10?.map(path,rect,inside);
       if(inside(5120,-3100,694))partial9.jadeWest?.map(path,rect,inside);
       partial9.incline?.map(path,rect,inside);
       if(inside(5440,-1004,508))partial9.estuaryTown.map(path,rect,inside);
       if(inside(3888,-1406,328))partial9.flowerAxis.map(path,rect,inside);
       partial9.tideLandings.map(path,rect,inside);
       if(big)partial9.riverRun.map(path,stroke,inside,view.zone,big);
       if(inside(4390,-1040,910)){
          partial9.pearlBanks?.map(path,rect,inside);
          for(const loop of Province.pearl10.islets){
             ctx.beginPath();for(const [x,z] of loop)ctx.lineTo(px(x),pz(z));ctx.closePath();
             ctx.fillStyle='#7eab82';ctx.fill();ctx.strokeStyle='#e6d4a0';ctx.lineWidth=max(1,2.27*zoom);ctx.stroke()
          }
          for(const r of promenade)path(r.points,r.w,r.bridge?'#ffdc93':'#f6e6bc');
          for(const r of berths)path(r,4.96,'#efb777');
          rect(4435,-1045,96,78,'#e7d8ac');rect(4435,-1045,86,59,'#457b99');
          for(let i of [-1,1])rect(4435+19*i,-1045,27,26,'#90e0de');
          rect(4435,-1045,8,59,'#faf3d9');rect(4435,-1045,85,6,'#faf3d9')
       }
       for(let a of LakeWalk100.sites){
          if(!inside(a.station.x,a.station.z,216))continue;
          if(!a.mapTrail)a.mapTrail=a.track.map(p=>[p.x,p.z]);
          path(a.mapTrail,3.675,'#ffe6ad');
          rect(a.station.x,a.station.z,11.8,11.8,'#dfa359')
       }
    }
    if(!broad&&inside(-747,-332,494)){
       const course=Karst10.route,points=[];
       for(let j=0;j<=82;j++){const p=course.point(course.length*j/82);points.push([p.x,p.z])}
       stroke(points,max(1.78,6.31*zoom),'#135f7a',[6.22,3.05])
    }
    if(!broad&&inside(-768,-1323,902)){
       const line=PassRoad10.alignment;
       if(typeof line.at==='function'&&Number.isFinite(line.length)){
          const pts=[];
          for(let j=0;j<=225;j++){const p=line.at(j*line.length/225);pts.push([p.x,p.z])}
          path(pts,16,'#c6dddf')
       }
    }
    if(!broad&&inside(110,120,100))Splash10.planView(rect,path);
    if(!broad&&inside(1950,-15,958)){
      const rail=[];
      for(let d=0;d<Express10.length;d+=14){const p=Express10.at(d,0);rail.push([p[0],p[2]])}
      stroke(rail,max(1.3,9*zoom),'#385971');stroke(rail,max(1.1,4.6*zoom),'#c6e8e9',[7.5,4.5])
    }
    if(!broad){
      for(let q of Boroughs10.areas){
        if(!inside(q.x,q.z,max(q.w,q.d)))continue;
        for(let b of q.buildings){
           if(!inside(b.x,b.z,21))continue;
           const color=b.h>60?'#2d536b':b.h>23?'#477e83':'#a57851';
           const w=b.rx*2||(b.c?21:17),d=b.rz*2||(b.c?17:21);
           rect(b.x,b.z,w,d,color);
           rect(b.x+b.s,b.z+b.c,w-5,d-5,'#e3d7bf')
        }
        if(q.marine)for(const r of q.streets)path(r.orientation?[[r.a,r.cross],[r.b,r.cross]]:[[r.cross,r.a],[r.cross,r.b]],r.width,'#e9ddbc');
        else for(const l of streets46(q).lines){
           if(l.trim)ctx.lineCap='butt';
           path(l.pts,l.w,l.col);
           if(l.trim)ctx.lineCap='round'
        }
        if(q.circles10&&zoom>.289)Circles10.map(q,path);
        if(!q.marine){
           approach46(q,ctx,px,pz);
           if(zoom>.51)for(const e of q.ways10?.ends||[])if(e.bays40){
              const h=e.r.orientation,v=e.r.width-5.8,u=1.003*e.side;
              rect(e.x+(h?u:0),e.z+(h?0:u),h?5.55:v,h?v:5.55,'#94a599')
           }
           const info=q.avenue?.centre40;
           if(info?.radius)circle103(q.x,q.z,20.45,info.radius,'#f6cf85');
           if(zoom>.51)for(const n of q.slow10?.nodes||[])
              if(n.island40)circle103(n.x,n.z,5.05,n.island40.radius,'#e5d4ac');
           for(const m of streets46(q).turns){
              circle103(...m.pt,m.r,m.core,m.main?'#f6cf85':'#e5d4ac')
           }
        }
        if(!q.marine)for(const link of streets46(q).links){
           ctx.lineCap='butt';path(link.points,link.width,'#e9ddbc');ctx.lineCap='round'
        }
        for(const link of q.express10?.links||[])path(link.points,link.width,'#92bac7');
        for(const walk of q.ways10?.walks||[])path(walk.points,walk.width,'#dbb785');
        if(zoom>.293){
           partial9.footbridge?.map(q,rect,path);
           for(const c of q.spines||[]){
              const points=c.legs.map(d=>{const p=SlowStreets10.at(c.r,d);return [p.x,p.z]});
              path(points,6.9,'#925447');path(points,4.2,'#f7c170')
           }
        }
        if(q.mall)Galleria10.map(q,rect,path);
        if(q.ravine?.info){
           const p=q.ravine;
           rect(p.x,p.z,p.rx*2,p.rz*2,'#77ae83');
           const a=p.at(0,0,-49),b=p.at(0,0,49);
           path([[a.x,a.z],[b.x,b.z]],p.variant===0?21:10,'#54acbe');
           // Repaint the bridge after the water. Square ends keep its full
           // carriageway aligned with the avenues on either side.
           const span=p.info.bridge,angle=p.a/rad;
           const band=(v,w,c)=>{
              const t=p.at(0,0,v);
              rect(t.x,t.z,span.extent*2,w,c,angle)
           };
           band(0,span.edgeZ*2,'#f6cf85');
           for(const side of [-1,1])band(side*span.entryZ,3.4,'#f4e6ca');
           band(0,2,'#6e9562')
        }
        if(q.eastCourt){
          const p=q.eastCourt;
          rect(p.x,p.z,58,48,'#d3dae3');rect(p.x,p.z,45,27,'#416e98');
          path([[p.x-72,p.z],[p.x,p.z]],4.6,'#74b2d9')
        }
        for(const p of q.civicSites||[]){
          rect(p.x,p.z,58,48,p.type==='oasis'?'#55a57c':'#e4c891');
          rect(p.x,p.z,44,31,p.type==='oasis'?'#67bed2':p.type==='twin'||p.type==='podium'?'#356887':p.type==='inn'?'#b56653':p.type==='kite'||p.type==='terrace'?'#ad6a49':'#805776')
        }
      }
      for(let r of [...Arteries10.routes,...CoastLink100.routes]){
         if(!r.extents){
           const xs=r.points.map(p=>p[0]),zs=r.points.map(p=>p[1]);
           const lo=min(...xs),hi=max(...xs),a=min(...zs),b=max(...zs);
           r.extents=[(lo+hi)*.5,(a+b)*.5,max(hi-lo,b-a)*.5+15]
         }
         if(inside(...r.extents)){
            if(r.profile)ribbon103(r,ctx,px,pz,zoom,stroke);
            else path(r.points,r.lanes===12?r.width:18,'#f0ddaf')
         }
      }
    }
    if(!broad&&inside(2440,1937,27))reef46(ctx,px,pz);
    if(!broad&&inside(3350,-111,1360))airfield(ctx,px,pz,zoom);
    if(!broad)partial9.community104?.map(ctx,px,pz,inside);
    if(!broad)partial9.civicLand104?.map(ctx,px,pz,inside);
    if(!broad&&inside(1119,-268,430)){
      // Tinglan runs under the Silver Sail viaduct. Keep the elevated
      // deck above its ground-level crossing, including both ramps.
      for(const r of Canal10.streets)if(r.kind!=='cable'&&r.kind!=='branch')path(r.points,r.width,'#e7debd');
      for(const r of Canal10.strolls)path(r.points,r.width||3.3,'#d7c396');
      for(const r of Canal10.streets)if(r.kind==='cable'||r.kind==='branch')path(r.points,r.width,'#f5e7c5')
    }
    if(!broad&&inside(495,-572,836)){
     CivicQuarter10.planView(rect);
     for(const r of typeof Roads9==='undefined'?[]:Roads9.routes)path(r.pts,r.width,'#ffefcb');
     quarter46(path);
     const r=CoastLink100.lakeGate;
     circle103(r.cx,r.cz,r.ring,r.bed);
     if(zoom>.225){
        circle103(660,-781.5,8.08,1.72);
        for(const j of Roads9.circles)circle103(j.x,j.z,7.55,j.circle.bed);
        for(const t of [...Roads9.returns,...Roads9.heads])circle103(t.axis.x,t.axis.z,t.radius,1.346);
        path([[485.48,-442.26],[485.48,-486.58],...[1,2,3,4,5,6,7,8].map(i=>
           [498.9-13.42*cos(i*PI/16),-486.58-13.42*sin(i*PI/16)])],9.96)
     }
     path([[556,-232],[556,-123]],5);
     for(const [x,z,b,d] of [[-61,-450,84,57],[84,-450,77,53],[-101,-316,45,33],[-46,-317,51,28],[75,-316,72,54],[355,-576,94,40],[-255,-306,74,32],[577,-632,53,68],[556,entries.beachClub[1]-6,46,24]]) {
        rect(x,z,b+6,d+6,'#edddba');rect(x,z,b,d,'#6c8c88');rect(x-.03*b,z-.06*d,b*.84,d*.76,'#99af9f')
     }
     for(let b of boundsPlan){
       if(b.hidden&&!big)continue;
       rect(b.x,b.z,b.w,b.d,b.tint,b.a)
     }
     for(const k of [...atlasOrder].filter(k=>/^(beach|harbor|orchard|night)/.test(k))){
      const [x,z]=entries[k];rect(x,z,11,9,'#e2a362')
     }
    }

    if(!broad)waterfront10(ctx,px,pz,zoom,inside);
    // Footprints are independent of the instant at which a facade loads.
    // The centre of the old villa walk is also the new promenade connection.
    if(!broad&&inside(-315,-94,153)){
       ctx.save();ctx.fillStyle='#edddad';
       ctx.beginPath();for(let [x,z] of [...Arcade10.shore,[-221,-83],[-238,-105],[-238,-137],[-252,-147],[-387,-148],[-406,-142]])ctx.lineTo(px(x),pz(z));
       ctx.closePath();ctx.fill();ctx.restore();
       for(let b of [...Arcade10.lots,...Arcade10.stores]){
          rect(b.x,b.z,b.w,b.d,'#925943');rect(b.x,b.z,b.w-2.5,b.d-2.5,b.levels?'#ad7661':'#dd9869')
       }
       for(let b of Arcade10.lots){
          path([[b.x,b.levels[0].door],[b.x,-94.07]],6.7);
          path([[b.x,-92],[b.x,-86]],4,'#f9e8c2')
       }
       path([[-397,-94.07],[-252,-94.07]],5.84,'#fef4d3');
       path([[-219,4.3],...Arcade10.canal],4.37,'#cf995b')
    }
    if(!broad&&inside(-22,-72,88)){
      rect(-35.195,-106.25,48.61,24.72,'#f1dfbf');
      rect(-25.57,-107.769,22.55,18.748,'#b5755f');
      rect(-48.825,-111.699,15.891,9.16,'#40aebe');
      rect(-10.682,-94.889,3.527,2.588,'#f1dfbf');
      rect(-10.682,-86.281,17.643,15.046,'#e0a66b');
      rect(-45,-57.521,5.127,2.683,'#f1dfbf');
      rect(-51.93,-51.746,19.519,8.422,'#7fae7d');
      path([[-20.82,-44],[-34,-60.68]],4.6)
    }
    if(!broad&&inside(850,-844,162)){
      path([[840,-779],[839,-802],[840,-821],[842,-857],[842,-884]],6.26);
      path([[783,-840],[799,-821],[821,-815],[856,-815],[890,-821],[892,-840]],3.67);
      for(let [k,w,d] of [['lakeGlass10',21,19],['lakeSail10',22,17],['lakeTable10',27,23],['lakeHide10',19,16]]){
         if(!entries[k])continue;
         const [x,z]=entries[k];rect(x,z-2,w,d,'#f1dab1');rect(x,z-2,w-2,d-2,'#936948')
      }
      ctx.beginPath();ctx.arc(px(842),pz(-840),15.21*zoom,0,TAU);
      ctx.fillStyle='#bc7657';ctx.fill();ctx.lineWidth=2.3;ctx.strokeStyle='#f2e0c2';ctx.stroke()
    }
    if(!broad&&inside(0,-333,172)){
       for(let [x,z,w,d] of [[-30,-253,23,21],[-53,-338,25.7,14.8],[-80.8,-293,13.9,11.5],[31.3,-309,4.2,19.2],[94,-258,18,17]]){
         rect(x,z,w+1.52,d+1.52,'#fae7c2');rect(x,z,w,d,'#8b724f')
       }
    }
    if(!broad&&entries.skyCrest){
       const ends=['skyCable','skyCrest'].map(k=>entries[k]);
       stroke(ends,max(1.743,1.173*zoom),'#153733',[7,5]);
       for(let [x,z]of ends)rect(x,z,10.991,9,'#906e46')
    }

    if(big&&entries.harborCay){
     for(const r of Harbor9.routes)stroke([entries[Harbor9.piers[r.a].id],...r.curve.getPoints(24).map(p=>[p.x,p.z]),entries[Harbor9.piers[r.b].id]],2.87,'#fcfbdd',[8,9])
    }
    if(bake){ctx.restore();return}
   }
   if(!big){
      if(Azure10.active&&inside(2440,2043,235)){
         const circuit=[[2440,1991],...Azure10.course.map(g=>[g[0],g[2]])];
         stroke(circuit,max(1.78,1.4*zoom),'#ffd277',[6,4])
      }
      partial9.riverRun.map(path,stroke,inside,view.zone,false)
   }
   if(inside(495,-572,836)){
    // Keep the bus route legible at district scale. At street scale
    // draw the actual moving service vehicles with their orientation.
    if(!big||view.width<1080)for(let car of Transit9.fleet){
      if(car.p)rect(car.p.x,car.p.z,2.77,7.1,'#d58b32',-car.p.yaw/rad)
    }
    for(const q of Land9.slots){
     rect(q.x,q.z,29,29,'#e9d59f');rect(q.x,q.z,24,24,Land9.current(q.id)?'#b56b41':'#c4ce95')
    }
   }
   const dot=(x,y,r,tint,txt='',border='#fffbea',angle=false)=>{
     ctx.fillStyle=tint;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
     ctx.lineWidth=big?2.6:3.67;ctx.strokeStyle=border;ctx.stroke();
     if(txt){ctx.fillStyle='#fffef4';ctx.font='650 '+Math.round(r*(txt.length>2?.858:1.02))+'px system-ui';ctx.fillText(txt,x,y+.73)}
   };
   if(big)view.pins=[];
   const goal=navTarget();
   if(!broad&&goal&&inside(goal.x,goal.z,2000)&&!(state.nav==='pin'&&!customSpot)){
     stroke([[P.x,P.z],[goal.x,goal.z]],big?3.2:4,'#b16d26',[4,8])
   }
   if(broad){
      ctx.save();ctx.fillStyle='#d2e7df';ctx.fillRect(0,0,w,h);
      if(!overview)overview=overview10();
      ctx.drawImage(overview,px(chartBox.x),pz(chartBox.z),chartBox.w*zoom,chartBox.h*zoom);
      for(let r of Roads9.routes){
        stroke(r.pts,2.32,'#fdf3c674')
      }
      // At whole-island scale a narrow lane is smaller than one atlas
      // pixel. Like the old port roads, trace it after scaling the tile.
      if(inside(918,-435,520)){
         const fine=(p,w,c='#f7e6bd')=>stroke(p,max(1.56,w*zoom),c);
         quarter46(fine);
         for(const r of Canal10.streets)fine(r.points,r.width);
         const g=CoastLink100.lakeGate;
         circle103(g.cx,g.cz,g.ring,g.bed)
      }
      for(let r of [...Massif.paths,Grotto10.path,...ForestWalk10.walks])if(r.map9)stroke(r.map9,1.93,'#f9f2cf92',[6,5]);
      if(entries.skyCrest){
         const endpoints=['skyCrest','skyCable'].map(k=>[entries[k][0],entries[k][1]]);
         stroke(endpoints,1.92,'#fff7c78a',[6,4])
      }
      // Reserve type and controls as well as the pins themselves. On
      // short landscape displays the camera button covers a large area.
      const occupied=[];
      const panel=canvas.getBoundingClientRect();
      if(panel.width&&panel.height){
         for(let key of ['chartButtons','overfly10']){
            const item=$(key);if(!item||item.hidden)continue;
            const b=item.getBoundingClientRect(),sx=w/panel.width,sy=h/panel.height;
            occupied.push([(b.left-panel.left+b.width*.5)*sx,(b.top-panel.top+b.height*.5)*sy,b.width*sx+22,.5*b.height*sy+9])
         }
      }
      for(let [key,x,z,title,en,c] of [
         ['peak',-4270,wild?-5310:-2010,'草 莓 岛','S T R A W B E R R Y','#5e3025'],
         ['town',4465,wild?-5530:-3920,'蓝 莓 岛','B L U E B E R R Y','#1c414f']
      ]){
         if(!inside(x,z,66))continue;
         ctx.save();
         ctx.shadowColor=c+'b9';ctx.shadowBlur=5;ctx.shadowOffsetY=1;
         ctx.font='600 '+(isTiny?48:42)+'px "Songti SC","Noto Serif SC",serif';
         ctx.fillStyle='#fffbe8';ctx.textAlign='center';
         ctx.fillText(title,px(x),pz(z));
         const titleW=max(ctx.measureText(title).width+24,isTiny?172:194);
         occupied.push([px(x),pz(z)+(isTiny?0:12),titleW,isTiny?36:47]);
         ctx.font='600 13px Georgia,serif';
         if(!isTiny)ctx.fillText(en,px(x),pz(z)+38);
         ctx.restore()
      }
      if(wild)reservedPins.push(...occupied,[px(P.x),pz(P.z),45,26]);
      const inland=Boroughs10.towns.filter(q=>view.zone==='wards'||(!isTiny&&['river','jade','sail','forest','north','lodge'].includes(q.key))).map(q=>[q.id,q.x,q.z,q.name,0,-33]);
      for(let [zone,x,z,title,dx,dz] of wild?[]:view.zone==='wards'?inland:regional?[...allSymbols,...inland]:[...symbols,...inland]){
         let u=px(x),v=pz(z),size=isTiny?40:26;
         if(!inside(x,z,11))continue;
         ctx.font='550 '+size+'px "PingFang SC",sans-serif';
         const length=ctx.measureText(title).width+28;
         let tx=clamp(u+dx,25+length*.5,w-27-length*.5),tz=clamp(v+dz,36,h-38);
         for(let dz of [0,-1,1,-2,2,-3,3]){
           let n=tz+dz*size*1.79;
           if(n<26||n>h-26)continue;
           if(occupied.every(([a,b,c,d])=>abs(a-tx)>(length+c)/2+10||abs(b-n)>size*.93+d)){
             tz=n;break
           }
         }
         if(occupied.some(([a,b,c,d])=>abs(a-tx)<(length+c)*.5+6&&abs(b-tz)<size*.913+d))continue;
         occupied.push([tx,tz,length,size*.853]);
         const s=tx>u?1:-1;
         const color=zone==='cove'||zone==='peak'?'#673b31':zone==='lake'||zone==='town'?'#244353':'#124847';
         ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+s*min(abs(tx-u)*.4,28),tz);ctx.lineTo(tx,tz);
         ctx.strokeStyle='rgba(16,51,48,.28)';ctx.lineWidth=4.45;ctx.stroke();
         ctx.strokeStyle='#fff2cb';ctx.lineWidth=2.321;ctx.stroke();
         ctx.beginPath();ctx.arc(u,v,5.74,0,TAU);ctx.fillStyle='#fff6cb';ctx.fill();
         ctx.strokeStyle=color;ctx.lineWidth=1.88;ctx.stroke();
         ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(tx-length/2,tz-size*.794,length,size*1.602,7.8);ctx.fill();
         ctx.strokeStyle='#fcf0c6bb';ctx.lineWidth=1.2;ctx.stroke();
         ctx.fillStyle='#fff9e6';ctx.fillText(title,tx,tz+.71);
         view.pins.push({u:tx,v:tz,...(zone.startsWith('ward')?{id:zone}:{zone}),w:length*.532,h:size*.916,x,z})
      }
      ctx.restore()
   }

   Connections10.overlay(ctx,big,px,pz,stroke,view);
   const chosen=selID==='pin'?customSpot:bySpot(selID),list=big?listed():atlasOrder;
   const positions=[],wildPins=[],labels46=[];
   const airGuide=big&&!Connections10.preview&&view.width<1110&&
      (view.zone==='airport'||airportStops.includes(selID))&&inside(2700,-66,362);
   const localLabels=big&&!broad&&!Connections10.preview&&!airGuide&&
      (view.search||!['wild','birds','airport'].includes(view.zone));
   const drawPin=(id,i,selected=false)=>{
      const p=id==='pin'?customSpot:bySpot(id);if(!p||!inside(p.x,p.z,2.64))return;
      if(p.indoor10&&!selected&&!view.search&&goal?.id!==id)return;
      const u0=px(p.x),v0=pz(p.z);
      let u=u0,v=v0;
      if(!big){
        if(id==='lounge'||id==='suite'&&P.y>=0||id==='pin'&&state.nav!=='pin')return;
        if(goal?.id===id)dot(u,v,18,'#c47e24');
        dot(u,v,i<6?11:7.8,id.startsWith('lot')&&Land9.current(id.slice(3))?'#ce8645':i<6?'#c06047':'#1b625c');return
      }
      if(broad&&!wild&&!selected)return;
      if(broad&&!wild&&selected){dot(u,v,10.6,'#eb8f55','');return}
      if(localLabels){
         const keep=selected||id===goal?.id||WoodlandGardens10.byId.has(id)||
            /^(valeWing|valeDrift|valeNest|airportOverlook10|meadowG\d\d)$/.test(id);
         labels46.push({id,u,v,selected,keep,target:id===goal?.id,badge});
         return
      }
      const spacing=radius*(wild?2.39:2.17);
      for(let pt=0;pt<108;pt++){
       if(pt){const r=Math.ceil(pt/12)*spacing,a=.5236*(pt%12)+.31*Math.ceil(pt/12);u=u0+cos(a)*r;v=v0+sin(a)*r}
       if(u<radius||v<radius||u>w-radius||v>h-radius)continue;
       if(wild&&reservedPins.some(([a,b,c,d])=>abs(a-u)<.5*c+radius+8&&abs(b-v)<d+radius+8))continue;
       if(positions.every(k=>(k.u-u)**2+(k.v-v)**2>=spacing*spacing))break
      }
      if(hypot(u-u0,v-v0)>radius){
       ctx.beginPath();ctx.moveTo(u0,v0);ctx.lineTo(u,v);ctx.strokeStyle='#153d39b7';ctx.lineWidth=2.52;ctx.stroke()
      }
      if(wild&&hypot(u-u0,v-v0)>radius)dot(u0,v0,4.7,'#fff6d8','','#305744');
      function badge(x=u,y=v){
         if(selected){ctx.beginPath();ctx.arc(x,y,radius+7,0,TAU);ctx.lineWidth=6;ctx.strokeStyle='#ffdc78';ctx.stroke()}
         dot(x,y,radius,selected?'#ab4e31':wild?(view.zone==='birds'?'#275575':id.startsWith('vale')?'#754c29':'#124847'):village.includes(id)?'#b66937':state.seen.has(id)?'#347657':'#144f4b',id==='pin'?'★':String(i+1))
      }
      if(wild)wildPins.push(badge);else badge();
      positions.push({u,v});
      view.pins.push({u,v,id,w:radius*(wild?1.151:1.32),h:radius*(wild?1.151:1.32),wild})
   };
   if(broad&&goal)stroke([[P.x,P.z],[goal.x,goal.z]],3.3,'#fff2b9',[5,8]);
   if(big&&chosen&&(list.includes(selID)||selID==='pin'))drawPin(selID,list.indexOf(selID),true);
   for(let i=0;i<list.length;i++)if(!big||!Connections10.preview&&list[i]!==selID)drawPin(list[i],i);
   if(labels46.length)placeLabels46(canvas,ctx,labels46,radius,isTiny,px,pz);
   // Keep the entire journey visible even when search lists only the gate.
   // Link each map label to the same selectable address as its numbered pin.
   if(airGuide){
      const size=isTiny?46:27,placed=[];
      ctx.save();ctx.font='600 '+size+'px "PingFang SC",system-ui,sans-serif';
      for(const [k,label,dx,z] of [
        ['airportGate','1 号登机口',-164,-180],['airportTower','观景塔台',257,-89],
        ['airportHall','航站楼大堂',-185,1],['airportLounge','出发层',-196,-78],
        ['airportRailHall','快线南站',-105,129],['coastAirport10','A3 机场巴士',192,67]
      ]){
         const p=bySpot(k);if(!p||!inside(p.x,p.z))continue;
         const marker=view.pins.find(q=>q.id===k);
         const a=marker?.u??px(p.x),b=marker?.v??pz(p.z);
         const hw=ctx.measureText(label).width*.5+size*.6,hh=size*.824;
         const u=px(2700+dx),v=pz(z),dir=Math.sign(u-a);
         const d={u,v,id:k,w:hw+(isTiny?16:5),h:hh+(isTiny?24:8),airLabel:true};
         if(v<2*hh+47||v>h-hh-12||u<hw+9||u>w-hw-9||abs(u-a)<hw+24||
           placed.some(q=>abs(q.u-u)<hw+q.w+8&&abs(q.v-v)<hh+q.h+7))continue;
         const active=k===selID,ink=active?'#a04729':'#134759';
         const run=u-dir*hw,angle=Math.atan2(v-b,run-a);
         const gap=marker?radius+5:0;
         ctx.beginPath();ctx.moveTo(a+gap*cos(angle),b+gap*sin(angle));
         ctx.lineTo(run,v);ctx.strokeStyle='#fffbed';ctx.lineWidth=6;ctx.stroke();
         ctx.strokeStyle=ink;ctx.lineWidth=2.46;ctx.stroke();
         if(!marker)dot(a,b,7,ink);
         ctx.beginPath();ctx.roundRect(u-hw,v-hh,hw*2,hh*2,hh*.68);
         ctx.fillStyle=active?ink:'#fffdf1';ctx.fill();
         ctx.lineWidth=2.33;ctx.strokeStyle=active?'#fff1bc':ink;ctx.stroke();
         ctx.fillStyle=active?'#fffdf1':ink;ctx.fillText(label,u,v);
         placed.push(d)
      }
      view.pins.push(...placed);ctx.restore()
   }
   // Draw leaders first. A neighbouring line must never cross a number.
   for(const draw of wildPins)draw();
   // The walk layer uses surveyed curb positions. It never changes a
   // route's station centre or covers numbered building labels.
   if(!broad&&!Connections10.preview&&partial9.streetOrder104&&
      (big?zoom>=.52:!state.travel&&!state.ride&&P.y<surfaceAt(P.x,P.z,P.y)+2.4)){
      const drawing=partial9.streetOrder104;
      const radius=big?(isTiny?27:19):11.5;
      const marks=big?view.pins:[],x0=px(P.x),y0=pz(P.z);
      const colours={bus:'#a44d21',crossing:'#126453',underpass:'#64528a',bridge:'#265e8d'};
      const here=big&&partial9.cityGuide104?.lookup(selID)?.way;
      const facilities=drawing.query({x:X,z:Z,r:hypot(w,h)/(2*zoom),mini:!big,px:zoom});
      const selected=here&&inside(here.x,here.z,0)&&!list.includes(selID)?here:null;
      if(selected){
         const prior=facilities.indexOf(selected);if(prior>=0)facilities.splice(prior,1);
         facilities.unshift(selected)
      }
      if(!big)for(const id of atlasOrder){
         const q=bySpot(id);if(!q||q.indoor10||!inside(q.x,q.z,.2))continue;
         marks.push({u:px(q.x),v:pz(q.z),w:8,h:8})
      }
      let total=0;
      ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
      for(const q of facilities){
         const u=px(q.x),v=pz(q.z),active=q===selected;
         const r=active?radius*1.11:radius;
         if(u<r+2||u>w-r-2||v<r+2||v>h-r-2)continue;
         if(!active){
            if(hypot(x0-u,y0-v)<r+24||big&&(u>w-88&&v<95||u<264&&v>h-94))continue;
            if(marks.some(m=>abs(m.u-u)<m.w+r+6&&abs(m.v-v)<m.h+r+6))continue;
            if(!big&&(u-190)**2+(v-190)**2>161*161)continue;
            if(big&&view.search&&q.kind==='crossing')continue
         }
         ctx.save();ctx.translate(u,v);ctx.scale(r/12,r/12);ctx.beginPath();
         ctx.roundRect(-11.5,-11.5,23,23,5.1);
         ctx.fillStyle=colours[q.kind];ctx.fill();ctx.strokeStyle=active?'#ffcf57':'#fff9ea';
         ctx.lineWidth=active?3.7:1.62;ctx.stroke();
         ctx.strokeStyle=ctx.fillStyle='#fffbed';ctx.lineWidth=1.73;
         const pen=(x,z,...pts)=>{ctx.beginPath();ctx.moveTo(x,z);for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.stroke()};
         if(q.kind==='bus'){
            ctx.beginPath();ctx.roundRect(-6,-7,12,12.3,2.2);ctx.stroke();
            pen(-5,-.9,5,-.9);pen(-4,5.1,-4,7.2);pen(4,5.1,4,7.2);
            for(const s of [-1,1])ctx.fillRect(s*3.7-1,1.34,2,1.77)
         }else if(q.kind==='bridge'){
            pen(-8,4,-4,-3,4,-3,8,4);pen(-3,-2,-3,5);pen(3,-2,3,5);pen(-6,-6,6,-6)
         }else if(q.kind==='underpass'){
            ctx.font='750 13px system-ui,sans-serif';ctx.fillText('B1',-.3,.2)
         }else{
            pen(-7,-6.3,7,-6.3);pen(-7,6.3,7,6.3);
            for(let n=-6;n<7;n+=4)pen(n-1,3.3,n+1,-3.3)
         }
         ctx.restore();
         marks.push({u,v,w:r+2,h:r+2,way104:q.id});
         if(++total>=(big?38:6))break
      }
      ctx.restore()
   }
   if(!big&&!bake)Galleria10.radar(ctx,px,pz,zoom);
   if(!big&&customSpot&&state.nav==='pin')drawPin('pin',7);
   if(!big&&goal){
    const gx=px(goal.x)-w/2,gz=pz(goal.z)-h/2;
    if(hypot(gx,gz)>162){let a=Math.atan2(gz,gx);dot(190+160*cos(a),190+160*sin(a),12,'#eead33')}
   }
   if(state.peer)dot(px(state.peer.x),pz(state.peer.z),big?14:10,state.seat?'#f1585c':'#436eff');
   const x=px(P.x),y=pz(P.z);
   ctx.save();ctx.translate(x,y);ctx.rotate(P.yaw);ctx.lineWidth=4;ctx.fillStyle=state.seat?'#3f70e7':'#ef5056';ctx.strokeStyle='#fffee6';ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(14,17);ctx.lineTo(0,11);ctx.lineTo(-14,17);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   ctx.fillStyle='#124842';ctx.strokeStyle='#eaf5df';ctx.lineWidth=5;ctx.font='700 28px Georgia';
   ctx.strokeText('N',big?w-48:w/2,31);ctx.fillText('N',big?w-48:w/2,31);
   if(big){
     let dist=[10,20,50,100,200,500,1000,2000,5000].find(v=>v*zoom>100)||5000;
     ctx.save();ctx.translate(33,h-29);ctx.strokeStyle='#0f3f40';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(0,0);ctx.lineTo(dist*zoom,0);ctx.lineTo(dist*zoom,-9);ctx.stroke();
     ctx.font='600 22px system-ui';ctx.fillStyle='#fdf9ec';ctx.strokeStyle='#124842';ctx.strokeText(dist+' m',dist*zoom*.5,-20);ctx.fillText(dist+' m',dist*zoom*.5,-20);
     ctx.restore()
   }
   ctx.restore()
 }
 const boundsPlan=bounds.filter(b=>b.x>481&&b.x<860&&b.z< -236&&b.z> -779&&b.w>3&&b.d>3&&['roof','structure','pool','slab'].includes(b.kind)&&b.top>2.1)
   .map(b=>({x:b.x,z:b.z,w:2*b.w,d:2*b.d,a:Math.atan2(b.s,b.c)/rad,tint:b.kind==='pool'?'#44bbc1':b.top>10?'#658785':'#c28657'}));
 return {draw,listed,departments,fit,focus,viewOf,view,category}
})();
const plotMap=Chart9.draw;
