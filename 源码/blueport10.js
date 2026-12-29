// Blue Reef: caisson decks, shaded colonnades and a bridge with a real
// connection to both 25th floors. The open basin keeps the original sea.
const Azure10=(()=>{
 const {group,model,phong,visibility,action,hash}=R8;
 const {stone,walnut,bronze,lowE,pearl,brass,linen,lamp}=Finish10;
 const district=Boroughs10.reef,H=district.G-.016,CX=2440,CZ=2054;
 const [west,east]=district.buildings.filter(b=>b.bridgeLevel);
 const SH=west.level[west.bridgeLevel];
 const base=group('蓝礁湾 · 海上商圈',scene);
 const state0=frame.clone();setFrame();
 const main=group('消浪沉箱与礁面',base),sky=group('光翼 · 连桥',base);
 const concrete=0xc2c8c2,frost=0xf1f3ee,sea=0x316888,slate=0x214259,ink=0x223c47,mint=0x74bccd,bronze10=0xba925a,plank=0xa07652;
 const lit=phong('蓝礁 · 海面导光',0xffdc9b,18,0x442e1a,{emissive:0xffc273});
 const pulse=phong('蓝礁 · 流光',0xc2edff,21,0x39474f,{emissive:0x5ed4ff});
 const brushed=R8.brushed,plain=R8.plain;
 const shell=R8.finish('港湾 · 石英石拼缝',islandTextures.stone,[.271,.328,.296],3.83,.072,39,0x3e3631,.76);
 const detail=R8.visibility(group('游艇港 · 近岸',base),CX,H,CZ,390);
 const coast=model(main,true),craft=model(detail,false);
 const polygons=[],points=[],courts=[];
 const lightDots=[];
 const plaque=(where,x,y,z,title,en,w,a=0)=>R8.plaque(where,x,y,z,title,en,w,a,{bg:'#164567',rim:'#a8eced',ink:'#fffdeb'});
 const touch=(x,y,z,r,t,fn)=>points.push(action(x,y,z,r,t,fn,()=>abs(y-P.y)<1.184,.79));
 function bed(x0,x1,z0,z1){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
    polygons.push([x0,x1,z0,z1]);
    coast.panel(x,H-2.79,z,w,5.432,d,0x657781,shell);
    coast.panel(x,H-.141,z,w+.124,.276,d+.124,0xacaea8,stone);
    block(x,z,w,d,0,-2.55,H,'slab');
    const low=H-.377;
    for(let k of [-1,1]){
       coast.panel(x,low,z+d*.5*k,w,.25,.14,concrete,stone);
       coast.panel(x+w*.5*k,low,z,.148,.24,d,concrete,stone)
    }
 }
 bed(2235,2645,1925,2017);
 bed(2235,2391,2017,2138);
 bed(2489,2645,2017,2138);
 function wallEdge(x,z,u,v,baseY=H){
    const len=hypot(u-x,v-z),n=Math.ceil(len/3.188);
    const pos=(t,y)=>[x+(u-x)*t,y+baseY,z+(v-z)*t];
    const yaw=Math.atan2(u-x,v-z);
    coast.pole(pos(0,1.064),pos(1,1.064),.051,slate,brushed,6);
    craft.pole(pos(0,.207),pos(1,.207),.036,slate,brushed,5);
    craft.pole(pos(0,.982),pos(1,.982),.019,0xffe3a0,lit,5);
    coast.pole(pos(0,-.63),pos(1,-.63),.135,slate,plain,6);
    for(let j=0;j<n;j++){
       const t=j/n,k=(j+1)/n;
       const p=pos(t,0),q=pos(k,0);
       craft.pole(p,pos(t,1.073),.048,ink,brushed,6);
       craft.face(pos(t,.18),pos(k,.18),pos(k,.966),pos(t,.966),0x7fb7d9,lowE);
       if(j%2===0){
          coast.pole(pos(t,-4.41),pos(t,-.114),.226,0x7f9298,plain,8);
          craft.pole(pos(t,-3.144),pos(t,-2.443),.287,0x434951,plain,8);
          craft.pole(pos(t,.834),pos(t,1.092),.081,0xffeaa5,lit,6)
       }
       if(j%4===1)lightDots.push(new V(...pos(t,1.173)))
    }
    block((u+x)*.5,(v+z)*.5,.136,len+.035,yaw/rad,baseY-.072,baseY+1.167,'quayRail')
 }
 for(const row of [
    [2235,1925,2414.66,1925],[2465.34,1925,2645,1925],
    [2235,1925,2235,2138],[2645,1925,2645,2138],[2235,2138,2273,2138],[2325,2138,2391,2138],[2489,2138,2555,2138],[2607,2138,2645,2138],
    [2391,2138,2391,2017],[2489,2138,2489,2017],[2391,2017,2404,2017],
    [2410,2017,2470,2017],[2476,2017,2489,2017]
 ])wallEdge(...row);
 // A pair of stepped aprons for access to the swimming basin.
 for(let x of [2407,2473]){
    for(let j=0;j<19;j++){
       const y=H-(j+1)*.176,z=2017.288+j*.541;
       craft.panel(x,y-.136,z,5.978,.267,.552,j%2?0xcdb190:0xd8be93,walnut);
       block(x,z,5.975,.562,0,-.51,y,'slab')
    }
    for(let k of [-1,1]){
       const a=x+k*2.917;
       craft.pole([a,H+1.126,2016.997],[a,1.638,2027.417],.055,slate,brushed,8);
       for(let j=0;j<7;j++){
         let y=H-j*.526,z=2017+j*1.624;
         craft.pole([a,y-.222,z],[a,y+1.049,z],.056,slate,brushed,6);
         block(a,z,.164,1.627,0,y-.461,y+1.073,'quayRail')
       }
    }
    craft.panel(x,.508,2031.18,7.34,.224,7.938,0xba916e,R8.oak);
    block(x,2031.18,7.34,7.958,0,.324,.621,'slab');
    for(let i=0;i<18;i++)craft.panel(x,.614,2027.569+i*.42,7.326,.034,.037,0x7b5e48,R8.ipe);
    for(let k of [-1,1])for(let v of [2027.58,2034.68]){
       craft.disc(x+3.416*k,.391,v,.17,1.809,slate,plain,10);
       block(x+3.416*k,v,.361,.361,0,-.613,1.286,'pier')
    }
    touch(x,.621,2033.668,2.44,'入海 · 去海湾冲浪',()=>{
       const z=2036.711,y=surfaceAt(x,z,0);
       if(solidAtFoot(x,z,y)){toast('下水口有人，请稍候。');return}
       place(x,z,PI,-.087,y);state.swim=true
    })
 }
 // Granite bands lead to the covered plaza. Side promenades have rest
 // benches, luggage, uplights and wind-pruned trees behind stone edging.
 for(let j of [-1,1]){
    const x=CX+j*112;
    for(let k of [-1,1]){
       const dx=x+k*68;
       for(let n=0;n<8;n++){
          const z=2023+n*14.493;
          if(abs(z-2083)<7.61||abs(dx-2391)<1.26||abs(dx-2489)<1.26)continue;
          const X=j<0?2244:2636;
          const yaw=j*PI/2;
          if(k<0)continue;
          craft.panel(X,H+.307,z,.892,.511,4.811,plank,walnut,.037);
          craft.panel(X+.41*j,H+.797,z,.216,.733,4.699,concrete,stone,.046);
          block(X,z,1.072,4.868,0,H,H+1.201,'seat');
          for(let r of [-1,0,1]){
             craft.panel(X,H+.577,z+r*1.537,.847,.153,1.439,j>0?mint:0xd8b78a,linen,.047)
          }
          touch(X-j*1.547,H,z,1.815,'港湾长椅 · 看海',()=>seat(X,H+1.663,z,yaw))
       }
    }
    for(let i=0;i<6;i++){
       const off=j*(34+i*18.16);
       const centre=CX+off,z=1933.173;
       coast.panel(centre,H+.287,z,12.846,.594,1.428,0xced1c6,shell,.13);
       craft.panel(centre,H+.607,z,12.63,.053,1.238,0x4e5543,plain);
       block(centre,z,12.844,1.439,0,H,H+.711,'pot');
       for(let n=0;n<12;n++){
          const a=centre-6.028+1.073*n;
          craft.bulb(a,H+.861+.16*cos(off+n),z,.729,.442,.619,n%2?0x577f55:0x7e944b,plain)
       }
    }
 }
 function seat(x,y,z,a,title='海景休息席'){
   const s={kind:'azureSeat',title:'蓝礁湾 · '+title,buttons:[
      ['KeyF','留影',()=>Trips.snapshot('潮汐与晚帆')],['KeyE','起身',()=>Trips.leave(true),'main']
   ]};
   s.tick=()=>Trips.status('在海风里休息','拖动环顾，按 F 留影');
   s.lens=()=>Trips.camera(x,y,z,a+s.pan,-.106+s.tilt,67);
   return Trips.begin(s)
 }
 const promenade=(x,z,u,v)=>{
   const length=hypot(x-u,z-v),n=Math.ceil(length/5.7),angle=Math.atan2(u-x,v-z);
   coast.panel((x+u)/2,H+.009,(z+v)/2,6.86,.031,length,0xb2a18b,stone,0,[0,angle,0]);
   for(let k of [-1,1]){
      const a=3.095*k*cos(angle),b=-3.095*k*sin(angle);
      coast.panel((x+u)/2+a,H+.025,(z+v)/2+b,.13,.018,length,0x43737d,stone,0,[0,angle,0]);
      for(let i=0;i<n;i++){
         const t=(i+.5)/n;
         craft.panel(x+(u-x)*t+a,H+.037,z+(v-z)*t+b,.19,.016,.774,ivory(),lit,0,[0,angle,0])
      }
   }
 };
 function ivory(){return 0xf6e7c1}
 for(let side of [-1,1])for(let k of [2025,2054,2102])promenade(CX+side*55,k,CX+side*188,k);
 promenade(2440,1951.04,2440,2016.5);promenade(2261,2011.87,2619,2011.87);
 // Along the entrance plaza two shell-like roofs shelter the ferry view.
 for(let s of [-1,1]){
    const x=CX+s*26.866,z=1999.162;
    const pos=(i,k,dy=0)=>{
       const u=i/18,w=k/7;
       return [x+(u-.5)*22.07,H+5.37+dy+1.623*cos(u*TAU)+1.13*(w-.61)**2+.43*sin(w*TAU),z+13.66*(w-.5)]
    };
    for(let i=0;i<18;i++){
       let top=H,bot=H+12;
       for(let k=0;k<7;k++){
          const a=pos(i,k),b=pos(i+1,k),c=pos(i+1,k+1),d=pos(i,k+1);
          top=max(top,a[1],b[1],c[1],d[1]);bot=min(bot,a[1],b[1],c[1],d[1]);
          coast.face(a,b,c,d,k%3?frost:0x96bbc9,shell);
          craft.pole(a,b,.035,brass,brushed,6);
          if(i%3===0)craft.pole(a,d,.071,sea,brushed,7)
       }
       block(x-11.035+(i+.5)*22.07/18,z,22.07/18,13.66,0,bot-.133,top+.024,'sunroof')
    }
    for(let a of [-1,1])for(let b of [-1,1]){
       let X=x+a*6.896,Z=z+b*4.418;
       coast.pole([X,H,Z],[X,H+6.16,Z],.158,slate,brushed,8);
       block(X,Z,.324,.324,0,H,H+6.16,'post')
    }
    craft.panel(x,H+.622,z,7.222,1.247,1.439,0x537d82,bronze,.143);
    craft.panel(x,H+1.241,z,7.386,.119,1.553,pearl,stone);
    block(x,z,7.364,1.793,0,H,H+1.28,'counter');
    if(s===1){
       // The front edge of this island bar faces north, towards the entry.
       const id=partial9.shopfront?.register({id:'azure_arrival_bar',name:'蓝礁湾 · 东廊小厨',x,y:H,z,a:PI,
         goods:['coffee','meal','juice','cake'].map((key,j)=>({key,x:(j-1.5)*1.284,y:1.3005,z:.154,scale:1.14}))});
       touch(x,H,z-1.793,2.386,'东廊 · 午餐与点心',()=>partial9.shopfront?.browse(id))
    }else{
       for(let i=-2;i<=2;i++){
          craft.disc(x+i,H+1.44,z,.133,.361,i%2?mint:pearl,plain,14);
          craft.disc(x+i,H+1.626,z,.093,.021,plank,plain,12)
       }
       touch(x,H,z-1.793,2.386,'西廊 · 海岬旅行指南',()=>Boroughs10.guide(district))
    }
 }


 // Curved hulls are lofted between stations. Their solid sides, sloped
 // transoms and working afterdecks are sampled at the very same stations.
 const moorings=[],quays=[];
 const boatGroup=visibility(group('蓝礁港 · 帆船与巡游艇',base),2440,9,2086,1064);
 const yacht=model(boatGroup,true);
 function yachtAt(x,z,yaw,scale,sail,dye,hatch=0){
   const cs=cos(yaw),sn=sin(yaw);
   const point=(u,y,v)=>[x+(cs*u+sn*v)*scale,y*scale,z+(cs*v-sn*u)*scale];
   const box=(u,y,v,w,h,d,col,mat=plain,round=0,target=yacht)=>{
     target.panel(...point(u,y,v),w*scale,h*scale,d*scale,col,mat,round,[0,yaw,0])
   };
   const link=(p,q,r,c,mat=brushed,target=yacht)=>target.pole(point(...p),point(...q),scale*r,c,mat,6);
   const solid=(u,v,w,d,lo,hi,key='hull')=>{
      const [a,,b]=point(u,0,v);block(a,b,w*scale,d*scale,yaw/rad,lo*scale,hi*scale,key)
   };
   const deck=1.283;
   const hull=[[-7.55,1.727],[-6.41,2.13],[-4.11,2.28],[-1.07,2.351],[1.56,2.196],[3.71,1.858],[5.66,1.19],[7.113,.394],[7.68,.037]];
   const side=(i,s,y,w=1)=>point(s*hull[i][1]*w,y,hull[i][0]);
   const tops=[[-.723,.61],[.102,.866],[.208,.887],[.337,.921],[1.022,.994],[1.169,1],[deck,.987]];
   const tints=[ink,slate,ivory(),dye,frost,frost];
   for(let i=0;i<hull.length-1;i++){
      const [v,w]=hull[i],[next,b]=hull[i+1];
      yacht.face(side(i,1,deck),side(i,-1,deck),side(i+1,-1,deck),side(i+1,1,deck),sail?0xba9671:0xd2b792,walnut);
      const n=Math.ceil((next-v)/.63);
      for(let j=0;j<n;j++){
         const d=(next-v)/n;
         solid(0,v+(j+.5)*d,(w+(b-w)*(j+.5)/n)*1.977,d+.012,-.91,deck,'slab')
      }
      for(let s of [-1,1]){
         for(let j=0;j<tops.length-1;j++){
            const [a,k]=tops[j],[e,l]=tops[j+1];
            yacht.face(side(i,s,a,k),side(i+1,s,a,k),side(i+1,s,e,l),side(i,s,e,l),tints[j],j===4?brushed:plain)
         }
         const gap=hatch===s&&i===1;
         if(!gap){
            const p=[s*w*.983,deck+.772,v],q=[s*b*.983,deck+.772,next];
            link(p,q,.039,concrete);
            link([p[0],deck,v],p,.041,slate,brushed,craft);
            let dx=q[0]-p[0],dz=next-v,mid=point((p[0]+q[0])*.5,0,(v+next)*.5);
            block(mid[0],mid[2],.096*scale,hypot(dx,dz)*scale,(yaw+Math.atan2(dx,dz))/rad,scale*(deck-.12),scale*(deck+.811),'rail')
         }
         if(i>1&&i<5){
           const u=(w+b)*.5*s;
           link([u,.59,(v+next)/2],[u,1.332,(v+next)/2],.16,ivory(),plain,craft);
           link([u,.699,(v+next)/2],[u,.82,(v+next)/2],.168,sea,plain,craft);
           link([u,1.332,(v+next)/2],[u,1.96,(v+next)/2],.022,slate,plain,craft)
         }
      }
   }
   for(let j=0;j<tops.length-1;j++){
      const [a,k]=tops[j],[e,l]=tops[j+1];
      yacht.face(side(0,1,a,k),side(0,-1,a,k),side(0,-1,e,l),side(0,1,e,l),j===3?dye:frost,plain)
   }
   link([-1.714,2.06,-7.55],[1.714,2.06,-7.55],.04,concrete);
   solid(0,-7.53,3.55,.09,deck,2.08,'rail');
   // Sanded teak swim platform, moulded seating and sheer cabin glazing.
   box(0,.472,-7.811,3.24,.174,.563,plank,walnut,.041);
   solid(0,-7.811,3.23,.562,.382,.566,'slab');
   box(0,1.546,-6.81,3.013,.52,.822,frost,plain,.103);
   box(0,1.812,-6.79,2.921,.146,.782,sail?0x778da3:0x679e9b,linen,.046,craft);
   solid(0,-6.81,3.013,.818,deck,1.894,'seat');
   const top=sail?2.686:3.453;
   const mats=[frost,0x3c5d73,0x21455f,frost];
   const cabin=[[deck,1.607,-3.816,3.017],[1.87,1.676,-3.616,2.947],[top-.488,1.471,-3.386,2.32],[top-.172,1.238,-3.25,1.92],[top,1.281,-3.354,1.978]];
   for(let j=0;j<cabin.length-1;j++){
      const part=(k,s,v)=>point(r(k)[1]*s,r(k)[0],r(k)[v]);function r(k){return cabin[j+k]}
      for(let s of [-1,1]){
         const f=s===1?2:3;
         yacht.face(part(0,s,2),part(0,s,3),part(1,s,3),part(1,s,2),mats[j],brushed);
         yacht.face(part(0,-1,f),part(0,1,f),part(1,1,f),part(1,-1,f),mats[j],brushed);
         if(j===1||j===2)for(let v of [-2.166,-.823,.531,1.872])
           link([r(0)[1]*s,r(0)[0],v],[r(1)[1]*s,r(1)[0],v+.144],.046,slate,brushed,craft)
      }
   }
   box(0,top-.033,-.733,2.731,.134,5.583,frost,plain,.043);
   solid(0,-.389,3.244,6.637,deck,top+.046,'cabin');
   if(sail){
      link([0,deck,1.098],[0,16.287,1.098],.099,concrete);
      link([0,3.611,1.098],[0,3.611,-5.751],.107,slate);
      link([0,3.819,1.1],[0,3.819,-5.66],.219,dye,linen);
      for(let h of [8.967,12.228]){
         link([-1.459,h,1.102],[1.459,h,1.102],.041,ivory());
         for(let k of [-1,1]){
            link([1.436*k,h,1.102],[2.126*k,1.332,.943],.016,slate);
            link([1.436*k,h,1.102],[0,16.122,1.102],.013,ink)
         }
      }
      for(let n of [-7.337,7.294])link([0,16.273,1.098],[0,1.951,n],.026,slate);
      solid(0,1.098,.231,.231,deck,16.276,'mast');
      solid(0,-2.37,.417,6.669,3.469,4.043,'boom');
      for(let h of [8.967,12.228])solid(0,1.102,2.922,.107,h-.043,h+.049,'mast');
      yacht.face(point(.02,15.96,1.13),point(.39,15.877,.316),point(.59,15.522,-.454),point(.02,15.387,1.13),dye,linen);
      link([0,16.245,1.098],[0,16.432,1.098],.065,ivory(),lit)
   }else{
      box(0,top+.092,-.613,2.11,.163,2.43,dye,linen,.079,craft);
      for(let s of [-1,1])link([s*.94,top,-2.563],[s*.951,top+1.386,-1.98],.083,ivory());
      box(0,top+1.369,-1.98,2.18,.119,.453,ivory(),brushed);
      link([0,top+1.47,-1.96],[0,top+1.71,-1.96],.318,frost);
      link([0,top+1.76,-1.96],[0,top+2.59,-1.96],.041,slate);
      solid(0,-2.13,2.175,1.14,top,top+1.449,'mast');
      solid(0,-1.963,.636,.64,top+1.42,top+2.59,'mast')
   }
   if(hatch){
      // The companion steps open onto the aft deck. Leave both sides of
      // the central aisle clear while docking and entering the water.
      const from=hatch*3.854,v=-5.199;
      for(let i=0;i<4;i++){
         const u=from-hatch*(i+.5)*.429;
         const top=.621+(deck-.621)*(i+1)/4;
         box(u,top-.091,v,.438,.18,1.762,plank,walnut);
         solid(u,v,.437,1.782,.377,top,'slab')
      }
      const [a,,b]=point(0,0,v);
      moorings.push({x:a,z:b,y:deck,from:point(from+.963*hatch,.621,v),sail});
      touch(a,deck,b,1.676,sail?'白帆号 · 坐在船尾':'蓝屿号 · 甲板休息',()=>seat(a,deck+1.541,b-.724,yaw+PI,sail?'白帆号':'蓝屿号'))
   }
 }
 const hullTints=[0x295175,0x467f8e,0xeeeae1,0x2b5675,0x246365,0x385077];
 for(let s of [-1,1]){
    const dx=CX+s*40.33;
    const wood=(x,z,w,d)=>{
       coast.panel(x,.461,z,w,.318,d,0x50382e,walnut);
       const n=Math.ceil(d/.373);
       for(let i=0;i<n;i++){
          const t=(i+.5)/n;
          craft.panel(x,.621,z+d*(t-.5),w-.081,.023,d/n-.014,[0xa88160,0xb39270,0x9d7d64,0xbd9873,0xa58464][0|hash(i+47,s+5)*5],R8.ipe)
       }
       block(x,z,w,d,0,.304,.621,'slab');
       quays.push({x,z,w,d})
    };
    wood(CX+s*37.75,2031.11,6.24,3.152);
    wood(dx,2083.674,3.296,108.275);
    for(let k of [-1,1]){
       coast.panel(dx+k*1.582,.456,2083.675,.148,.367,108.285,0xc2a375,walnut);
       for(let i=0;i<15;i++){
          let x=dx+k*1.571,z=2036.74+i*7.064;
          if(k===-s&&abs(z-(2041.62+19.552*Math.round((z-2041.62)/19.552)))<1.342)z+=1.853;
          yacht.disc(x,.281,z,.153,1.962,ink,plain,8);
          yacht.disc(x,1.241,z,.181,.088,ivory(),lit,8);
          block(x,z,.34,.34,0,-1.087,1.273,'pier');
          lightDots.push(new V(x,1.329,z))
       }
    }
    for(let j=0;j<5;j++){
       const swapped=s<0?0:1;
       const z=2046.819+j*19.552;
       const x=dx-s*5.48;
       yachtAt(x,z,0,1,(j+swapped)%2===0,hullTints[j+swapped],s);
       if((j+swapped)%3!==0)yachtAt(dx+s*4.332,z+.633,PI,.747+(j%2)*.123,j%3===1,hullTints[j]);
       for(let k of [-1,1]){
          let a=x+s*1.853,u=dx-s*1.592;
          yacht.pole([a,1.282,z+5.021*k],[u,.722,z+6.116*k],.028,0xc2ab91,plain,5)
       }
    }
    for(let j=0;j<4;j++){
       const x=CX+s*(216.411+j*1.337),z=1969+j*25.133;
       yachtAt(x,z,.5*PI*s*(j%2?-1:1),1.114+j*.093,j===2||j===0,hullTints[(j+1)%6]);
       const q=CX+s*205.713;
       wood(q,z,1.474,21.);
       for(let k of [-1,1])yacht.pole([q,.661,z+k*1.73],[x+s*7.103,1.334,z+k*2.17],.036,concrete,plain,6)
    }
 }
 yacht.end();


 // Two fan-shaped public terraces, structurally separate from the caissons.
 // Each strip of the arc has a matching walk surface. A terrace is accessed
 // directly from the promenade, without a portal or a level change.
 const trellis=visibility(group('海风 · 花园与餐台',base),2440,H,2059,632);
 const grove=model(trellis,true);
 const bronzeLiner=0xa4875c,seaGlass=0x196d80,flax=0xd7ceb9;
 const decks=[],dining=[];
 function chandelier(x,z,h){
    craft.pole([x,H+.046,z],[x,H+h,z],.083,slate,brushed,7);
    craft.disc(x,H+.131,z,.202,.254,ink,brushed,9);
    craft.disc(x,H+h-.058,z,.358,.178,ivory(),lit,9);
    grove.disc(x,H+h+.077,z,.485,.139,sea,brushed,10);
    grove.disc(x,H+h+.166,z,.239,.056,brass,bronze,10);
    block(x,z,.231,.231,0,H,H+h+.207,'post');
    lightDots.push(new V(x,H+h-.09,z))
 }
 function bedPlanter(x,z,w,d,i,tree=false){
    const yaw=d>w?PI/2:0,n=Math.round(max(w,d)/1.09),color=i%2?0xaab8ba:0xb6a68f;
    grove.panel(x,H+.339,z,w,.682,d,color,stone);
    grove.panel(x,H+.68,z,w+.16,.142,d+.16,flax,shell);
    craft.panel(x,H+.763,z,w-.18,.031,d-.18,0x493d32,plain);
    block(x,z,w+.092,d+.092,0,H,H+.86,'garden');
    const co=cos(yaw),si=sin(yaw),wide=min(w,d);
    const locus=(a,y,b)=>[x+a*co+si*b,H+.736+y,z+b*co-a*si];
    if(tree){
       const count=max(1,Math.round(max(w,d)/6.528));
       for(let j=0;j<count;j++){
          const p=(j-(count-1)/2)*6.09;
          district.trees.push([x+p*co,z-p*si,8.764+hash(i+253,j+41)*5.11,i%4?2:0])
       }
    }
    for(let j=0;j<n;j++){
      const u=j-(n-1)*.5;
      const h=.479+.46*hash(563*i,23*j+19);
      const tone=[0x4f7444,0x4f8761,0x7b903e,0x567446,0x466b48,0x96a94f][(j+i)%6];
      for(let k=0;k<6;k++){
         const a=TAU*k/6+u,r=.677;
         const p=locus(u,0,0),q=locus(u+r*cos(a),h,.444*wide*sin(a));
         const t=locus(u+.37*cos(a+.689),h*.539,.32*wide*sin(a+.689));
         const b=locus(u+.39*cos(a-.72),h*.621,.32*wide*sin(a-.72));
         grove.face(p,t,q,b,tone,plain);
         const v=locus(u+.47*cos(a),h+.162,.263*wide*sin(a));
         craft.face(p,q,v,b,tone,plain)
      }
      if((i+j)%3===0){
         const petal=i%2?0xf69787:0xf1deac;
         for(let l=0;l<4;l++){
           const a=l*2.39,v=.196*cos(a)+u,b=.269*sin(a);
           const p=locus(v,h-.079,b);
           craft.face(p,locus(v-.132,h+.166,b),locus(v,h+.231,b-.156),locus(v+.084,h+.084,b+.036),petal,plain)
         }
      }
    }
    if(min(w,d)>1.976){
      const a=locus(0,-.243,.5*wide+.297);
      grove.panel(...a,max(w,d)-.12,.117,.562,plank,walnut,0,[0,yaw,0]);
      block(a[0],a[2],max(w,d)-.12,.565,yaw/rad,H,H+.56,'seat')
    }
 }
 function cafe(x,z,k,wide=false){
    const radius=wide?3.379:2.689,legs=wide?5:3,h=wide?4.147:3.576;
    const shade=k%4===1?0x36728f:k%4===2?0x236f77:k%4===0?0xa1754e:0x30547f;
    grove.pole([x,H+.115,z],[x,H+h,z],.067,bronzeLiner,bronze,8);
    grove.disc(x,H+h+.017,z,.127,.176,brass,bronze,8);
    const voile=(j,p,d=0)=>{
       const a=TAU*j/16+k;
       return [x+cos(a)*radius*p,H+h-p*.812-(j%2?.083:0)*p-d,z+sin(a)*radius*p]
    };
    for(let j=0;j<16;j++){
       const tone=j%2?shade:0xe9e7db;
       grove.face(voile(j,.042),voile(j,1),voile(j+1,1),voile(j+1,.042),tone,linen);
       grove.face(voile(j,1),voile(j,1,.212),voile(j+1,1,.212),voile(j+1,1),tone,linen);
       if(j%2)craft.pole(voile(j,.008,.066),voile(j,.994,.053),.026,bronzeLiner,brushed,5)
    }
    for(let j=0;j<6;j++){
       let v=(j-2.5)/3,w=2*radius*Math.sqrt(1-v*v),z0=z+radius*v;
       block(x,z0,w,radius/3,0,H+h-1.119,H+h-.691*abs(v)+.113,'sunroof')
    }
    block(x,z,.151,.151,0,H,H+h+.127,'post');
    grove.disc(x,H+.789,z,.982,.077,0xd9cebb,stone,16);
    grove.disc(x,H+.432,z,.174,.834,slate,brushed,9);
    grove.disc(x,H+.062,z,.543,.123,slate,brushed,13);
    block(x,z,1.829,1.846,0,H,H+.842,'table');
    for(let i=0;i<legs;i++){
       const a=TAU*i/legs+.263*k;
       const p=(r,y)=>[x+r*sin(a),H+y,z+r*cos(a)],rot=[0,a,0];
       const [u,,v]=p(1.423,0);
       craft.panel(...p(1.654,.699),.566,.643,.106,plank,walnut,0,rot);
       grove.panel(u,H+.501,v,.634,.178,.625,shade,linen,0,rot);
       for(let j of [-1,1]){
          craft.panel(u+j*.223*cos(a),H+.217,v-j*.223*sin(a),.063,.423,.54,bronzeLiner,brushed,0,rot)
       }
       block(u,v,.643,.642,a/rad,H,H+1.01,'seat');
       if(wide&&sin(a)>-.24)continue; // Leave the east half open for dining.
       craft.disc(...p(.694,.849),.204,.04,ivory(),plain,10);
       craft.disc(...p(.451,.965),.087,.247,i%2?0x458a8c:0xda9346,lowE,8);
       craft.disc(...p(.451,.933),.079,.191,i%2?0xcb8453:0xf1a647,plain,8)
    }
    craft.disc(x,H+2.317,z,.194,.332,ivory(),lit,10);
    lightDots.push(new V(x,H+2.311,z));
    if(wide){
       const u=x+2.786;
       const index=dining.length;
       dining.push([u,H,z]);
       // Two place settings clear the parasol post and the rolled table edge.
       const food=index%2?['cake','coffee']:['meal','juice'];
       const id=partial9.shopfront?.register({id:'azure_deck_'+index,name:'海风露台 · '+(index+1)+' 号桌',x,y:H,z,a:PI/2,
          goods:food.map((key,i)=>({key,x:i?.337:-.337,y:.8275,z:.445,scale:.738}))});
       touch(u,H,z,1.927,'海风露台 · 餐饮',()=>partial9.shopfront?.browse(id))
    }
 }
 for(let s of [-1,1]){
    const x=CX+s*141;
    const at=i=>[x-26+52*i/28,2138+23.881*Math.pow(max(0,sin(PI*i/28)),.614)];
    for(let j=0;j<28;j++){
       const a=at(j),b=at(j+1),w=b[0]-a[0],d=(a[1]+b[1])*.5-2138;
       const T=(p,y)=>[p[0],H+y,p[1]],back=p=>[p[0],H,2137.983];
       coast.face(back(a),T(a,0),T(b,0),back(b),j%2?0xbfa78e:0xb79980,walnut);
       coast.face(T(a,0),T(a,-.739),T(b,-.739),T(b,0),concrete,shell);
       coast.pole(T(a,-.192),T(b,-.192),.071,ivory(),lit,6);
       const n=Math.ceil(abs(a[1]-b[1])/.38);
       for(let k=0;k<n;k++){
          const depth=a[1]+(b[1]-a[1])*(k+.5)/n-2138;
          block(a[0]+w*(k+.5)/n,2138+depth*.5,w/n+.013,depth+.018,0,H-.736,H,'slab')
       }
       if(j%2===0){
          let px=a[0]*.906+x*.094,pz=a[1]*.913+2138*.087;
          coast.disc(px,H-3.06,pz,.468,5.11,0x566574,plain,9);
          block(px,pz,.909,.923,0,-2.1,H-.729,'post')
       }
       wallEdge(...a,...b);
       if(j>3&&j<25&&j%2===0){
          craft.panel(a[0],H+.007,2138+d*.47,.061,.014,d*.891,bronzeLiner,brushed)
       }
    }
    decks.push({x,z:2159.386});
    for(let j of [-1,1]){
       for(let t of [0,1])cafe(x+j*(t?6.063:15.663),t?2152.192:2146.81,t+(s>0?1:2),true);
       bedPlanter(x+j*12.229,2139.927,12.533,2.629,j*s+3,true)
    }
    for(let dz of [2136.1,2147.9])for(let k of [-1,1])chandelier(x+4.223*k,dz,4.571);
    const way=s===1?PI/2:-PI/2;
    promenade(x,2122.278,x,2137.879);
    touch(x,H,2159.12,2.396,'海风观景席 · 日落',()=>seat(x,H+1.538,2159.126,way));
    for(let j of [-1,1]){
       const u=x+6.194*j;
       grove.panel(u,H+.373,2157.544,4.215,.734,1.181,0xded2bd,shell,.08);
       grove.panel(u,H+.786,2157.544,4.156,.147,1.138,seaGlass,linen,.056);
       block(u,2157.544,4.19,1.188,0,H,H+.868,'seat')
    }
 }
 // Finger gardens keep the public quays walkable at both ends. Trees join
 // the regional foliage pool, including the high-altitude crown impostors.
 for(let hand of [-1,1]){
    const tx=d=>CX+hand*d;
    for(let k=0;k<8;k++){
       const z=1943.74+k*24.711;
       bedPlanter(tx(200.676),z,2.081,12.19,k,true);
       chandelier(tx(196.644),z-5.89,4.29)
    }
    for(let j=0;j<5;j++)bedPlanter(tx(56.186),2029.737+j*23.712,3.16,10.11,j+1,true);
    for(let j=0;j<4;j++){
       const x=tx(68.622+j*35.689);
       bedPlanter(x,2131.27,19.63,3.047,j+3,true);
       chandelier(x,2128.167,5.157)
    }
    for(let p of [97,161,183]){
       bedPlanter(tx(p),1979.247,12.137,2.55,p,true)
    }
    for(let p of [73,132,181]){
       bedPlanter(tx(p),1958.733,9.17,2.573,p+3,true)
    }
    for(let j=0;j<3;j++){
       const X=tx(15.643+j*6.313);
       bedPlanter(X,1948.859,3.179,18.88,17+j,true);
       chandelier(X,1937.732,4.3)
    }
    for(let x of [12.131,37.633]){
       bedPlanter(tx(x),1986.497,3.541,10.83,2+hand,true)
    }
    bedPlanter(tx(8.334),2003.753,2.472,11.453,5,true);
    for(let j=0;j<3;j++){
       const X=tx(18.291+j*7.414);
       cafe(X,1983.891,j+2*hand+3);
       cafe(tx(62.371+j*8.863),2122.317,j+3*hand+4)
    }
    for(let j=0;j<2;j++){
       const d=94.738+j*55.72;
       for(let k=0;k<4;k++){
          cafe(tx(d),2029.133+k*10.625,j+k)
       }
    }
    for(let k=0;k<2;k++)bedPlanter(tx(109.926+k*34),2096.438,2.07,11.043,k,true);
    for(let j=0;j<10;j++){
       // The avenue opens into the A3 turning bay. Each luminaire,
       // post and collision footprint moves together with the kerb.
       const z=j===0?1938.05:1936.827+j*8.18;
       if(abs(z-1968)>5.916)chandelier(tx(j===0?11.46:j===1?10.07:5.14),z,5.36)
    }
    for(let j=0;j<7;j++)chandelier(tx(62.332+j*20.391),2015.767,4.24)
 }
 // Alternating inset bands, rather than a single enormous paving slab.
 for(let [x0,x1,z0,z1] of polygons){
    const w=x1-x0,d=z1-z0;
    for(let j=0;j<d-4;j+=6.863){
       const z=z0+j+3.41;
       coast.panel((x0+x1)/2,H+.001,z,w,.012,.072,0x716f63,plain)
    }
    for(let j=0;j<w-4;j+=6.863){
       const x=x0+j+3.726;
       coast.panel(x,H+.001,(z0+z1)*.5,.069,.012,d,0x716f63,plain)
    }
 }
 grove.end();coast.end();craft.end();
 const falloff=R8.canvasTexture(48,48,g=>{
    const l=g.createRadialGradient(24,24,.6,24,24,23);
    l.addColorStop(0,'#fff8e2');l.addColorStop(.211,'#ffd791a6');
    l.addColorStop(.36,'#ffc57b44');l.addColorStop(1,'#ffab5a00');
    g.fillStyle=l;g.fillRect(0,0,48,48)
 },'蓝礁 · 海风灯晕');
 const glints=new T.Points(new T.BufferGeometry().setFromPoints(lightDots),
   new T.PointsMaterial({map:falloff,size:2.54,transparent:true,blending:T.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));
 glints.name='沿岸夜灯';base.add(glints);
 detailCallbacks.push(()=>{
    glints.visible=nightMix.value>.036;
    glints.material.opacity=.812*nightMix.value
 });
 Trips.point('azureDeck','海风露台',2299,H,2152.443,.137,-.126,'露天餐座和两侧海景席。向北走回码头。',3.25);
 Trips.point('azureYacht','蓝礁湾 · 帆船泊位',2399.67,.621,2041.63,PI/2,.031,'穿过短梯登上白帆号，在船尾坐下看港湾。泊位步道通向下水台。',3.141);


 // The west and east façades share structural bays. A staggered double skin
 // sweeps south towards the water and narrows at the elevated crossing.
 const profile=visibility(group('双帆 · 外廊与层叠花园',base),2440,65,2035,1968);
 const louvres=visibility(group('双帆 · 百叶和垂直绿带',base),2440,45,2035,472);
 const arch=model(profile,true),fine=model(louvres,false);
 function blade(a,b,width,low,high,id){
    const u=a[0]-b[0],v=a[2]-b[2];
    block((a[0]+b[0])/2,(a[2]+b[2])/2,width,hypot(u,v)+.067,Math.atan2(u,v)/rad,low,high,id)
 }
 function floorRibbon(b,k,sign,depth,greens=false){
    const y=b.level[k]+.016;
    const shape=1-k/b.n;
    const length=b.peak?14.28:b.c?10.187:8.162;
    const edge=(j,t=0,h=0)=>{
       const q=j/14,e=PI*q;
       const r=depth*(.291+.677*sin(e)+.183*sin(2*e+shape*PI));
       const z=b.c?8.178:9.956;
       return [b.x+length*(q*2-1),y+h,b.z+sign*(z+t*(r+(b.peak?3.421:0)))]
    };
    for(let j=0;j<14;j++){
       const p=edge(j,1),q=edge(j+1,1),r=edge(j,0),s=edge(j+1,0);
       const a=edge(j,1,-.461),d=edge(j+1,1,-.461);
       arch.face(p,q,s,r,0xad9376,walnut);
       arch.face(p,q,d,a,frost,shell);
       arch.face(a,d,edge(j+1,0,-.461),edge(j,0,-.461),0x8f9d9e,shell);
       const t=edge(j,1,1.164),u=edge(j+1,1,1.164);
       arch.face(p,q,u,t,sea,lowE);
       arch.pole(t,u,.057,bronzeLiner,brushed,5);
       fine.pole(p,t,.057,slate,brushed,5);
       fine.pole(edge(j,1,-.318),edge(j+1,1,-.318),.042,ivory(),lit,6);
       const w=abs(p[0]-q[0]),d0=max(abs(p[2]-r[2]),abs(q[2]-s[2]));
       block((q[0]+p[0])*.5,r[2]+sign*d0/2,w+.035,d0+.07,0,y-.464,y,'slab');
       blade(p,q,.132,y-.065,y+1.25,'rail');
       if(greens&&j>2&&j<12){
          const c=j%2?0x517752:0x7e9b58;
          for(let i=0;i<7;i++){
             const m=i/7,f=(i+1)/7;
             const h=.758+.732*hash(i*13+j*137,b.index+k);
             const mid=edge(j+m,.964,.914+h*.56);
             arch.face(edge(j+m,.923,.11),mid,edge(j+f,.97,.867+h*.633),edge(j+f,.949,.27),c,plain);
             fine.face(mid,edge(j+m+.096,1,-h*.275),edge(j+m+.132,1,-h*.341),edge(j+f,.943,.268),c,plain)
          }
       }
    }
 }
 for(let b of [west,east]){
    const k=b===east?1:-1;
    const fin=(t,u,l)=>{
       const bell=Math.pow(max(0,sin(PI*(t*.913+.061))),.775);
       const a=l?1-t:t;
       const sweep=12.912+bell*(9.84+2.171*sin(a*PI*1.788));
       const x=9.712*(l?1:-1)+.775*sin(PI*t*2);
       return [b.x+x+u*(l?-.171:.171),b.F+4.554+b.h*t,b.z+sweep+.49*u]
    };
    for(let l of [0,1]){
       for(let i=0;i<38;i++){
          const t=i/38,s=(i+1)/38;
          const p=fin(t,0,l),q=fin(s,0,l),r=fin(s,2.03,l),v=fin(t,2.03,l);
          arch.face(p,q,r,v,frost,shell);
          arch.pole(p,q,.257,frost,shell,7);
          arch.pole(r,v,.176,0x65a5bf,brushed,7);
          let p1=fin(t,.51,l),q1=fin(s,.51,l);
          fine.pole(p1,q1,.062,ivory(),lit,7);
          block((p[0]+r[0])*.5,(p[2]+r[2])*.5,.908,1.523+abs(p[2]-q[2]),0,p[1]-.211,q[1]+.162,'sail');
          if(i%2===0){
             const other=fin(t,0,1-l);
             let mid=[(p[0]+other[0])*.5,p[1]-.735,.5*(p[2]+other[2])+1.361];
             arch.pole(p,mid,.167,mint,brushed,6);
             blade(p,mid,.421,mid[1]-.168,p[1]+.162,'truss');
             const rear=[p[0],p[1]-.884,b.z+10.153];
             if(i%6===0){
                arch.pole(p,rear,.221,frost,shell,6);
                blade(p,rear,.463,rear[1]-.211,p[1]+.215,'truss')
             }
          }
       }
    }
    for(let j=2;j<b.n-2;j+=3)floorRibbon(b,j,1,7.371+sin(PI*j/b.n)*2.922,j%6===2);
    for(let j=2;j<b.n-3;j+=6)floorRibbon(b,j,-1,6.13,true);
    // Sculpted wing above the waterside shops. A sheltered north/south
    // walk joins the two courts without a pole across the lobby approach.
    const x=b.x-k*17.62,z=b.z;
    const point=(i,v)=>{
       const t=i/54,u=PI*t;
       return [x+k*v*4.52,H+5.11+.96*sin(4*u+.4)+.842*v*v+.496*v*cos(u*7),z+(t-.5)*91.226]
    };
    for(let i=0;i<54;i++){
       for(let j=0;j<6;j++){
          const a=point(i,(j-3)/3),d=point(i+1,(j-3)/3),e=point(i+1,(j-2)/3),u=point(i,(j-2)/3);
          const solid=j===0||j===5||j===2;
          arch.face(a,d,e,u,solid?frost:0x89bbc4,solid?shell:lowE);
          if(j===0||j===5){
             arch.pole(j===0?a:u,j===0?d:e,.182,frost,shell,7);
             let p=j===0?a:u,q=j===0?d:e;
             fine.pole([p[0],p[1]-.172,p[2]],[q[0],q[1]-.172,q[2]],.052,ivory(),lit,6)
          }
          if(i%2===0)fine.pole(a,u,.092,slate,brushed,6)
       }
       for(let j of [-1,1]){
          const p=point(i,0),q=point(i+1,j),a=point(i,j),d=point(i+1,0);
          block((p[0]+q[0])*.5,(p[2]+q[2])*.5,4.622,q[2]-p[2]+.074,0,min(p[1],d[1])-.195,max(q[1],a[1])+.124,'sunroof')
       }
       if(i%6===3&&i!==27){
          let p=point(i,0),b0=[p[0]-k*3.452,H,p[2]],q=[b0[0],p[1]-1.762,p[2]];
          arch.pole(b0,q,.163,slate,brushed,8);
          block(b0[0],p[2],.366,.366,0,H,q[1],'post');
          for(let j of [-1,1]){
             let a=point(i,j*.783);
             arch.pole(q,a,.14,slate,brushed,7);
             blade(a,q,.282,q[1]-.123,a[1]+.137,'beam')
          }
       }
    }
 }
 for(let b of district.buildings){
    if(b.peak)continue;
    const mid=b.n>=12;
    if(mid||b.z>2100||b.index%3===1){
       for(let j=mid?2:1;j<b.n;j+=mid?2:1){
          if(b.z<2100&&j===1)continue;
          floorRibbon(b,j,1,(mid?4.733:2.821)*(.746+.313*cos(j*.843+b.a)),(b.no+j)%3===0)
       }
    }
 }
 arch.end();fine.end();


 // The towers are bookends: curved steel ribs fan out from the lower
 // podiums and converge again beyond the occupied roof gardens.
 function windSail(b,hand){
    const m=model(visibility(group('帆面 · 珠光白外骨架',base),b.x,SH,b.z,2180),false);
    const k=model(visibility(group('横肋与接点',base),b.x,SH,b.z,291),false);
    const h=b.h,F=b.F;
    const position=(i,u,v)=>{
       const t=i/b.n,shape=Math.pow(max(0,sin(PI*clamp(t,0,1))),.683);
       const x=(11.177+4.091*shape+1.174*sin(4.812*t+v/13))*u;
       const y=F+4.56+3.84*(i-1);
       return [b.x+b.c*x+b.s*v,y,b.z-b.s*x+b.c*v]
    };
    for(let side of [-1,1]){
       for(let i=1;i<b.n;i++){
          const h0=b.level[i],h1=b.level[i+1],t=i/b.n;
          const a=position(i,side,-7.907),c=position(i,side,7.82);
          const A=position(i+1,side,-7.907),C=position(i+1,side,7.82);
          const central=z=>position(z,side,-.93);
          for(let [u,v] of [[a,A],[c,C],[central(i),central(i+1)]]){
             m.pole(u,v,.242,frost,shell,8);
             k.pole([u[0],u[1],u[2]+side*.321],[v[0],v[1],v[2]+side*.321],.049,mint,pulse,6);
          }
          if(i%3===0)k.pole(side===1?a:c,side===1?C:A,.119,concrete,brushed,7);
          const set=(j,level,off=0)=>{
             const v=-7.909+j*2.623;
             let p=position(level,side,v);
             p[1]+=off;return p
          };
          for(let j=0;j<6;j++){
            const p=set(j,i),q=set(j+1,i),w=set(j+1,i+1),u=set(j,i+1);
            m.face(p,q,w,u,((i+j)%7===0)?0x4c9fbb:0x528caa,lowE);
            k.pole(p,u,.045,slate,brushed,6)
          }
          const litShelf=i%4===1;
          const y=a[1]-.01;
          m.pole(a,c,litShelf?.16:.063,litShelf?frost:mint,litShelf?lit:brushed,7);
          for(let v of [-6.89,5.63]){
             const u=b.at(side*9.68,v,y-.24),r=position(i,side,v);
             m.pole([u.x,u.y,u.z],r,.153,concrete,shell,6)
          }
          const cf=central(i),cg=central(i+1);
          block((cf[0]+cg[0])*.5,(cf[2]+cg[2])*.5,1.681+abs(cg[2]-cf[2]),16.427,b.a/rad,h0-.183,h1+.146,'windFin')
       }
       for(let s of [-1,1]){
          const p=position(1,side,s*7.616);
          m.pole([p[0],F,p[2]],p,.416,slate,brushed,8);
          block(p[0],p[2],.866,.865,0,H,p[1],'post')
       }
       const from=position(b.n,side,-7.91),top=[from[0]-b.s*1.84,from[1]+(side===hand?17.246:9.417),from[2]];
       const tail=position(b.n,side,7.799);
       m.pole(from,top,.229,frost,shell,8);
       m.pole(top,tail,.224,concrete,shell,8);
       for(let j=1;j<=7;j++){
          const f=j/8;
          const p=position(b.n,side,-7.91+f*15.71);
          m.pole(p,[top[0]*(1-f)+tail[0]*f,top[1]*(1-f)+tail[1]*f,top[2]*(1-f)+tail[2]*f],.097,side===hand?mint:slate,brushed,6)
       }
       m.disc(top[0],top[1],top[2],.211,.48,0xf67251,lit,10);
       const p=position(b.n,side,0);
       for(let j=0;j<10;j++){
          const t=j*.1;
          block(top[0]+(tail[0]-top[0])*(t+.05),p[2],.631,2.081,b.a/rad,from[1]-.142,top[1]*(1-t)+tail[1]*t+.33,'spire')
       }
    }
    m.end();k.end()
 }
 windSail(west,-1);windSail(east,1);
 const x0=west.x+8.26,x1=east.x-8.26,length=x1-x0;
 function spanDetail(){
   const m=model(sky,false),f=model(visibility(group('护栏与阅读灯',sky),CX,SH,CZ,277),false);
   const span=(x,k,h=0)=>[x,SH+h,CZ+k];
   m.panel(CX,SH-.383,CZ,length,.729,8.792,concrete,shell);
   m.panel(CX,SH-.012,CZ,length,.031,8.69,0xb8b7a9,stone);
   for(let i=0;i<137;i++) {
      const t=(i+.5)/137,x=x0+t*length;
      m.panel(x,SH+.006,CZ,length/137-.024,.013,3.66,i%3?0xb3997e:0xb19776,walnut)
   }
   block(CX,CZ,length,8.788,0,SH-.761,SH,'slab');
   const bow=x=>sin(PI*(x-x0)/length);
   for(let s of [-1,1]){
      m.panel(CX,SH-.468,CZ+s*4.483,length,.741,.189,sea,brushed);
      m.panel(CX,SH-.324,CZ+s*4.621,length,.103,.094,mint,pulse);
      m.panel(CX,SH+.623,CZ+s*4.198,length,1.202,.085,mint,lowE);
      m.panel(CX,SH+1.253,CZ+s*4.198,length,.081,.094,brass,bronze);
      block(CX,CZ+s*4.198,length,.156,0,SH-.18,SH+1.33,'rail');
      m.panel(CX,SH+.009,CZ+s*1.892,length,.017,.121,bronze10,bronze);
      const X=i=>x0+length*i/56;
      for(let i=0;i<56;i++){
         const a=X(i),b=X(i+1),t=bow(a),z=bow(b);
         const q=span(a,s*4.648,-.716-11.743*t);
         const p=span(b,s*4.648,-.716-11.743*z);
         m.pole(q,p,.379,frost,shell,7);
         m.pole(q,span(i%2?a:b,s*4.618,-.526),.118,concrete,plain,6);
         const low=min(p[1],q[1])-.326;
         block((a+b)/2,CZ+s*4.641,b-a+.224,.614,0,low,SH-.586,'truss');
         f.pole(span(a,s*4.201),span(a,s*4.201,1.259),.049,ink,bronze,6);
         if(i%2===0)f.panel(a,SH+1.011,CZ+s*4.22,.108,.218,.092,ivory(),lit);
         if(i%4===2)m.pole(q,span(a,-s*4.638,-.716-11.741*t),.102,blueSteel(),brushed,6);
         if(i%4===0&&i>3&&i<52){
            const angle=(i*Math.PI)/28;
            const peak=4.88+.717*cos(angle*2);
            const curve=v=>span(a+.271*sin(v*PI),s*(4.03*cos(v*PI*.5)),peak*sin(v*PI*.5));
            m.pipe(Array.from({length:10},(_,j)=>curve(j/9)),.128,frost,shell,8,14);
            f.pipe(Array.from({length:10},(_,j)=>{const e=curve(j/9);e[0]+=.18;return e}),.027,mint,pulse,5,13);
            for(let j=0;j<7;j++){
               const p=curve(j/7),q=curve((j+1)/7);
               block(a+.136,(p[2]+q[2])*.5,.46,abs(q[2]-p[2])+.185,0,p[1]-.113,q[1]+.113,'arch')
            }
         }
      }
   }
   function blueSteel(){return 0x4d829a}
   for(let s of [-1,1]){
      for(let i=0;i<6;i++){
         const x=CX+s*(11.2+i*8.18),z=CZ+(i%2?1:-1)*3.26;
         f.panel(x,SH+.31,z,3.76,.62,1.05,concrete,shell,.062);
         if(i%2){
            for(let j=-4;j<=4;j++){
               const u=x+j*.344;
               f.bulb(u,SH+.818+.227*hash(i*711+j,6),z,.361,.386,.441,j%3?0x548763:0x8baa69,plain)
            }
         }else f.panel(x,SH+.653,z,3.782,.108,1.094,plank,walnut,.048);
         block(x,z,3.773,1.149,0,SH-.011,SH+(i%2?1.367:.742),i%2?'garden':'seat')
      }
      const end=s<0?x0:x1;
      plaque(sky,end-s*.571,SH+2.916,CZ,s<0?'西塔  25 F':'东塔  25 F','B L U E    R E E F',3.083,s<0?PI*.5:-PI*.5)
   }
   for(let i=0;i<4;i++){
      let x=CX-1.91+1.27*i;
      f.panel(x,SH+.032,CZ,.023,.027,7.796,sea,bronze)
   }
   m.end();f.end()
 }
 spanDetail();
 function deckPhoto(){
    Trips.pick('蓝礁高廊 · 25 楼','跨过港口是另一座塔。近岸可以看城镇和远山，南边的水面能看到日落。',[
       ['海上取景','切换镜头角度，留下纪念',()=>showCamera(),true],
       ['调到晚霞','在时间面板里选一抹暮色',()=>skyMenu()],
       ['去飞行体验','回到海上广场',()=>warpTo('azureFlight')]])
 }
 touch(CX,SH,CZ,3.89,'蓝礁高廊 · 观海',deckPhoto);
 Trips.point('azureBridge','蓝礁高廊',CX,SH,CZ,-PI*.5,-.057,'连接两座帆塔的 25 楼。中间能看海，两端沿走廊可乘电梯。',4.03);
 Trips.shortcuts.azureBridge=deckPhoto;
 Trips.point('azureWest','西帆塔 · 海洋影像实验室',west.x+13.11,west.F-.082,west.z,-PI*.5,.153,'进门后向右后方走，乘电梯到 25 楼高廊，或上屋顶花园。',3.7);
 Trips.point('azureEast','东帆塔 · 晴浪户外装备',east.x-13.11,east.F-.082,east.z,PI*.5,.14,'朝向港湾的运动装备店。可步行到西帆塔。',3.7);
 // A week of different rooms along the west tower's guest lift. The
 // live floor labels, visit links and wayfinding all use the same layout.
 const rooms=[
    ['azureSalon10','窗边可双人落座，茶几上有花茶与点心。'],
    ['azureLibrary10','翻开旅人画册，去印品柜台给同伴寄一张明信片。'],
    ['azureCeramics10','沿展柜看陶器，左侧柜台可选购手作材料。'],
    ['azurePhoto10','绕过柔光箱，按 E 用相机拍摄港湾天际线。'],
    ['azureWork10','从办公桌边挑选镜头和设备，或在窗边休息。'],
    ['azureTea10','尝一份海岛茶点，坐在靠窗双人席看夕阳。'],
    ['azureGarden10','沿花架欣赏山姜、蕨叶和盆栽，选购鲜花。']
 ].map(([id,note],i)=>{
    const floor=west.level.findIndex((_,j)=>j>=11&&j<west.bridgeLevel&&(west.variant+j-1)%7===i);
    const name=Boroughs10.label(west,floor);
    const p=west.at(-1.5,3.968,west.level[floor]),q=west.at(-4.631,1.108);
    Trips.point(id,'西帆塔 · '+(floor+1)+'F '+name,p.x,p.y,p.z,Math.atan2(q.x-p.x,p.z-q.z),-.105,note,1.893);
    const spot=bySpot(id);spot.indoor10=true;
    return {id,name,floor,p}
 });
 Trips.point('azureBasin','蓝礁湾 · 下水平台',2407,.621,2032.97,PI,-.128,'沿阶梯回到岸上。下水后按 R 试试冲浪板。',3.69);
 detailCallbacks.push(camera=>{
    const e=camera.position;const d=(e.x-CX)**2+(e.z-CZ)**2;
    base.visible=d<3114**2||e.y>984;
    lit.emissiveIntensity=.16+nightMix.value*1.63;
    pulse.emissiveIntensity=.143+nightMix.value*.926
 });


 // Free flight remains the controller. The timed route never moves
 // the player or chooses a landing. Gates use swept passage checks.
 const start=[2440,H+ .042,1991];
 const course=[
    [2440,24,2069,13],[2438,35,2161,15],[2323,61,2210,17],[2206,77,2129,18],
    [2216,100,1976,18],[2347,135,1893,20],[2544,155,1895,21],[2679,125,2031,21]
 ];
 const sign=group('潮风航线 · 登记台',detail),kiosk=model(sign,false);
 kiosk.panel(2444.568,H+1.139,1991,2.377,2.241,.342,sea,brushed,.051);
 kiosk.panel(2444.568,H+2.214,1991,2.414,.068,.422,ivory(),lit);
 block(2444.568,1991,2.389,.372,0,H,H+2.322,'post');
 plaque(sign,2444.568,H+1.452,1990.813,'潮风航线','S K Y    C I R C U I T',2.281,PI);
 for(let j=0;j<3;j++){
    const x=2440,z=1989.962+j*.682,y=H+.083;
    for(let d of [-1,1])kiosk.pole([x+d*.564,y,z],[x,y,z+.368],.074,mint,pulse,6)
 }
 kiosk.end();
 const hoops=group('潮风航线 · 引导环',base);hoops.visible=false;
 const rateColour=[0x9df1eb,0xffc564];
 const ringMat=rateColour.map(t=>new T.MeshBasicMaterial({color:t}));
 const rings=course.map(([x,y,z,r],i)=>{
    const p=course[i-1]||[start[0],24,start[2]];
    const u=x-p[0],v=z-p[2],len=hypot(u,v);
    const g=group('第 '+(i+1)+' 环',hoops,x,y,z,Math.atan2(u,v));
    const m=model(g,false);
    m.hoop(0,0,0,r,.19,mint,brushed,'z',64);
    for(let j=0;j<32;j++){
       const a=TAU*j/32;
       m.panel(r*cos(a),r*sin(a),0,j%4===0?1.196:.677,.231,.397,white10(),brushed,0,[0,0,a])
    }
    m.end();
    const halo=new T.Mesh(new T.TorusGeometry(r-.209,.164,6,64),ringMat[1]);g.add(halo);
    const face=R8.plaque(g,0,r+2.266,.236,'0'+(i+1)+'　 /　 0'+course.length,y+' M',7.21,PI,{bg:'#164963'});
    return {g,halo,x,y,z,r,dx:u/len,dz:v/len}
 });
 function white10(){return 0xf7f4e9}
 const timer=document.createElement('div');timer.id='azureTimer';timer.hidden=true;
 const elapsedNode=document.createElement('b'),guidance=document.createElement('div');
 timer.append(elapsedNode,guidance);
 $('location').appendChild(timer);
 let lap=null;
 function target(){
    const q=rings[lap.index];
    lap.pin={name:'穿过 '+(lap.index+1)+' 号环　'+q.y+' m',id:'pin',x:q.x,z:q.z,level:q.y,r:q.r,desc:'保持指示高度，飞向黄色光环。'};
    state.nav='pin';customSpot=lap.pin;
    elapsedNode.textContent='潮风航线　'+(lap.index+1)+' / '+course.length;
    for(let [j,e] of rings.entries()){
       e.g.visible=j>=lap.index&&j<=lap.index+2;
       e.halo.material=ringMat[j===lap.index?1:0]
    }
 }
 function leave(completed=false,quiet=false){
    if(!lap)return;
    timer.hidden=true;hoops.visible=false;$('location').classList.remove('timing10');
    if(state.nav==='pin'&&customSpot===lap.pin)state.nav='';
    if(customSpot===lap.pin)customSpot=lap.oldPin;
    if(completed){
       const elapsed=Number((state.time-lap.start).toFixed(2));
       const personal=elapsed<(Trips.book.blueReefTime||Infinity);
       if(personal){Trips.book.blueReefTime=elapsed;Trips.store()}
       toast('已穿过八道光环　'+elapsed.toFixed(2)+' 秒'+(personal?'　新纪录':''),3.88);chime()
    }else if(!quiet)toast('已结束潮风航线，可以自由飞行。',2.21);
    lap=null
 }
 function startLap(){
    if(lap||state.modal||Trips.active)return false;
    if(hypot(P.x-start[0],P.z-start[2])>5.22||abs(P.y-H)>.5)return false;
    P.yaw=PI;P.pitch=-.138;toggleWing();
    if(state.travel!=='wing')return false;
    lap={oldPin:customSpot,warp:state.warp,index:0,start:0,px:P.x,py:P.y,pz:P.z};
    hoops.visible=true;target();timer.hidden=false;
    $('location').classList.add('timing10');
    guidance.textContent='爬升到 24 m　·　准备';
    $('toast').classList.remove('up');state.noticeUntil=0;
    return true
 }
 function chooseLap(){
    const best=Trips.book.blueReefTime;
    Trips.pick('蓝礁湾 · 潮风航线','八道光环沿海港上空排开。先悬停，向前飞时开始计时。下降落地或选择新线路即可退出。'+(best?'　个人最佳 '+Number(best).toFixed(2)+' 秒。':''),[
       ['开始计时挑战','升至 24 米，穿过连桥下的黄环。蓝环提示下一站，可以绕回补飞。',startLap,true],
       ['先去高廊看路线','在 25 楼俯瞰港湾',()=>warpTo('azureBridge')]])
 }
 function checkRing(a,x,y,z){
    const q=rings[a.index];
    const side=(px,pz)=>(px-q.x)*q.dx+(pz-q.z)*q.dz;
    const d0=side(a.px,a.pz),d1=side(x,z);
    if(d0*d1>0||abs(d0-d1)<.0001)return false;
    const t=d0/(d0-d1);
    return hypot(a.px+(x-a.px)*t-q.x,a.py+(y-a.py)*t+1.08-q.y,a.pz+(z-a.pz)*t-q.z)<q.r-.324
 }
 function advance(t,dt){
    if(!lap)return;
    if(state.travel!=='wing'||state.autoLand||lap.warp!==state.warp||state.nav!=='pin'||customSpot!==lap.pin){
       leave(false,lap.warp!==state.warp||!!Trips.active);return
    }
    const q=rings[lap.index];
    if(!lap.start&&state.speed>.614)lap.start=t;
    if(lap.start&&checkRing(lap,P.x,P.y,P.z)){
       if(++lap.index>=rings.length){leave(true);return}
       tone(507,.128,.122);target()
    }
    lap.px=P.x;lap.py=P.y;lap.pz=P.z;
    const desired=rings[lap.index],dy=desired.y-P.y-1;
    const word=abs(dy)<3?'保持高度':(dy>0?'上升 ':'下降 ')+Math.round(abs(dy))+' m';
    const label=word+'　·　'+(lap.start?(t-lap.start).toFixed(1)+' s':'准备');
    if(guidance.textContent!==label)guidance.textContent=label
 }
 game.tick(advance);
 Trips.point('azureFlight','蓝礁湾 · 潮风航线',...start,PI,-.111,'在高廊下穿过第一道环，沿海岸上空计时飞行。',3.14);
 Trips.shortcuts.azureFlight=chooseLap;
 touch(...start,3.671,'潮风航线 · 喷射背包',chooseLap);
 frame.copy(state0);
 return {root:base,points,district,polygons,moorings,quays,decks,dining,rooms,west,east,SH,H,course,rings,checkRing,startLap,leave,advance,get active(){return lap}}
})();
