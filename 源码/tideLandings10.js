// The surveyed bank is the origin of each jetty. Local v increases from
// land to water. Rendered decks, launch points and contacts use one frame.
const TideLandings10=(()=>{
 'use strict';
 const {group,model,visibility,plain,ipe,oak,wool,travertine:stone,brushed:metal,
        luminous:lit,softGlass:glass,shadedGlass:screen,hash,lerp:L}=R8;
 const root=group('澜江双口 · 逐潮',scene),stops=[],benches=[],trees=[],lamps=[],roofs=[];
 const bronze=0xb28b50,metalBlue=0x35585c,brass=0xd4b172,shell=0xf3edda,pewter=0x89a4a7,
    deep=0x0a5666,lagoon=0x278d93,sage=0x77aaa1,apricot=0xd98a5e,cream=0xe7dac1,
    foam=0xbce9e6,smoke=0x354448,timber=0xae845c,teak=0xd2ae7c,warm=0xffdaa0,night=0x1d3545;
 const E=[-1,1],support=1.904,lower=.82,sea=-1.16;
 const floor=13.5,step=15.51,outer=19.63;
 const lift=(p,h)=>[p[0],p[1]+h,p[2]];
 const mix=(a,b,k)=>a.map((p,j)=>L(p,b[j],k));
 const edge=(m,a,b,y,h,tone,mat)=>m.face(lift(a,y),lift(b,y),lift(b,h),lift(a,h),tone,mat);
 const flora=landscapeGroup('潮线 · 滨海林',1180);
 function build(e){
    const west=e<0,X=west?464:8286,Z=Province.pearl10.at(X)[west?'s':'n'];
    const id=west?'riverWest10':'riverEast10',name=west?'潮汐帆亭':'曙湾日轮';
    const title=(west?'澜江西口 · ':'澜江东口 · ')+name;
    const tint=west?lagoon:apricot,wood=west?timber:teak,frameColor=west?metalBlue:0x6a5647;
    const point=(u,y,v)=>[u,y,e*v];
    const pos=(u,y,v)=>({x:X+u,y,z:Z+e*v});
    const p=pos(0,lower,14.015),launch=pos(0,.02,22.225);
    const tx=X-e*44,aim={x:tx,z:Province.pearl10.at(tx).z};
    const yaw=Math.atan2(aim.x-launch.x,launch.z-aim.z);launch.yaw=yaw;
    const rampY=west?1.728:1.809;
    const stop={id,name,title,...p,yaw,launch,aim,e,X,Z,land:pos(0,rampY,-floor),sill:pos(0,lower,step-.12),water:pos(0,sea,outer+.41)};
    stops.push(stop);
    const base=group(title,root,X,0,Z);
    const layer=(tag,r,cast)=>model(visibility(group(tag,base),X,3,Z,r),cast);
    const m=layer('潮台与钢木结构',1140,true),f=layer('铜件、木作与护舷',288,false),d=layer('冲浪器具与花草',107,true);
    const deck=Skins10.create(X,0,Z,.278),shelter=Skins10.create(X,0,Z,.24);
    const wall=(x,z,w,h,y,a,kind='post',r=0)=>block(X+x,Z+e*z,w,h,r/rad,y,a,kind);
    const footing=(u,v)=>groundY(X+u,Z+e*v);
    const link=(a,b,w,lo,hi,kind='rail')=>{
       block(X+(a[0]+b[0])*.5,Z+(a[2]+b[2])*.5,w,hypot(a[0]-b[0],a[2]-b[2])+.018,
          Math.atan2(b[0]-a[0],b[2]-a[2])/rad,lo,hi,kind)
    };
    function glow(p,r=.43,k=.52){
       lamps.push([X+p[0],p[1],Z+p[2]]);
       Skyline9.lamp(X+p[0],p[1],Z+p[2],r,k,.92)
    }
    function pile(u,v,y,r=.172){
       const h=footing(u,v)-.314;if(h>y-.14)return;
       m.disc(...point(u,(y+h)*.5,v),r,y-h,frameColor,metal,10);
       f.disc(...point(u,y-.373,v),r+.044,.114,bronze,metal,12);
       if(h<-.44&&y>.249)f.disc(...point(u,.112,v),r+.013,.23,0x335055,plain,12);
       wall(u,v,r*1.82,r*1.82,h,y-.124,'pile')
    }
    function rail(a,b,k=0,type=0){
       const length=hypot(a[0]-b[0],a[2]-b[2]),n=Math.ceil(length/2.54);
       const height=type===1?.934:type===2?.882:1.052;
       const steps=max(1,Math.ceil(abs(a[1]-b[1])/.192));
       for(let j=0;j<steps;j++){
          const u=mix(a,b,j/steps),v=mix(a,b,(j+1)/steps);
          link(u,v,.102,min(u[1],v[1])-.031,max(u[1],v[1])+height)
       }
       for(let j=0;j<=n;j++){
          const p=mix(a,b,j/n);
          m.pole(lift(p,-.037),lift(p,height),.038,frameColor,metal,7);
          f.disc(...lift(p,.048),.071,.112,bronze,metal,9);
          if((k+j)%4===1&&p[1]>0){
             f.disc(...lift(p,height-.107),.049,.087,warm,lit,8)
          }
       }
       m.pole(lift(a,height),lift(b,height),.051,type===2?pewter:wood,type===2?metal:ipe,8);
       if(type===2)return;
       if(type===1){
          f.pole(lift(a,.595),lift(b,.595),.017,brass,metal,6);return
       }
       if(!west||k%3===1)edge(f,a,b,.135,.947,0xa0c4c9,glass);
       for(const h of [.132,.434,.744])f.pole(lift(a,h),lift(b,h),.009,pewter,metal,5)
    }
    // A continuous closed fascia and a real underside on both cutwaters.
    function plinth(contour,y,main,origin){
       const mid=point(...origin),color=main?(west?0xd3bc9e:0xe2dac8):0xb99469;
       for(let i=0;i<contour.length;i++){
          const [u,v]=contour[i],[x,z]=contour[(i+1)%contour.length];
          const a=point(u,y,v),b=point(x,y,z);
          m.face(mid,a,b,mid,color,main?stone:ipe);deck(mid,a,b);
          const bottom=lift(mid,-.278);
          m.face(bottom,lift(b,-.278),lift(a,-.278),bottom,smoke,plain);
          edge(m,a,b,-.278,0,main?frameColor:0x775e46,main?metal:ipe);
          edge(f,a,b,-.217,-.173,brass,metal);
          const land=main?-5:9.32,water=main?6.32:step;
          if(v===z&&(v===land||v===water)&&u*x<0)continue;
          edge(f,a,b,-.07,-.048,main?warm:foam,lit);rail(a,b,i)
       }
    }
    const main=[[-2.73,-5],[2.73,-5]];
    if(west)main.push([8.63,-5],[9.95,-3.6],[10.48,-1.32],[10.48,3.41],[9.43,5.36],[7.37,6.32]);
    else for(let i=0;i<=15;i++){
       const a=-PI/2+PI*i/15;
       main.push([6.457+7.192*cos(a),1.443+6.443*sin(a)])
    }
    main.push([2.73,6.32],[-2.73,6.32]);
    if(west)main.push([-7.3,7.55],[-9.28,7.237],[-11.46,5.54],[-12.39,2.66],[-12.15,-1.32],[-10.447,-3.43],[-8.16,-5]);
    else main.push([-7.811,6.32],[-9.35,4.811],[-9.35,-3.52],[-7.836,-5]);
    plinth(main,support,true,[0,support,.895]);
    // Stagger the long stone joints and stop them at the actual cut edge.
    function margin(v){
       let lo=50,hi=-50;
       for(let j=0;j<main.length;j++){
          const [u,a]=main[j],[x,b]=main[(j+1)%main.length];
          if((a>v)===(b>v))continue;
          const t=L(u,x,(v-a)/(b-a));lo=min(lo,t);hi=max(hi,t)
       }
       return [lo+.063,hi-.063]
    }
    for(let j=0;j<10;j++){
       const a=-4.962+j*1.123,b=a+1.123,[u,v]=margin(a),[l,r]=margin(b);
       if(j>0)f.panel(...point((u+v)/2,support+.004,a),v-u,.008,.009,0x928673,plain);
       for(let x=-9.96+(j%2)*1.113;x<=min(r,v);x+=2.226)if(x>max(l,u))
          f.panel(...point(x,support+.004,(a+b)/2),.01,.008,b-a,0xa59782,plain)
    }
    for(let k of E){
       const u=2.344*k;
       f.panel(...point(u,support+.007,.638),.036,.014,11.216,bronze,metal);
       f.panel(...point(u+k*.174,support+.007,.638),.013,.014,11.216,brass,metal)
    }
    for(let k=0;k<3;k++)for(let j=0;j<23;j++){
       const wave=(i,w)=>{
          const t=i/23,u=2*t-1;
          const z=west?.118*sin(t*2*PI+.322*k):.48*sqrt(max(0,1-u*u));
          return point(u*(west?1.452:.668+.248*k),support+.014,4.155+.313*k+z+w)
       };
       f.face(wave(j,0),wave(j+1,0),wave(j+1,.063),wave(j,.063),k===1?bronze:tint,metal)
    }
    const stage=[[-2.73,9.32],[2.73,9.32],[4.14,9.32],[4.947,10.114],[4.947,14.478],
       [3.95,step],[2.182,step],[-2.182,step],[-3.95,step],[-4.947,14.478],[-4.947,10.114],[-4.14,9.32]];
    plinth(stage,lower,false,[0,lower,12.33]);
    for(let i of E){
       for(let v of [-3.996,1.31,5.41]){
          pile(i*2.475,v,support-.182);pile(i*(west?8.37:7.48),v,support-.182)
       }
       for(let v of [9.831,14.894])pile(i*3.787,v,lower-.153);
       pile(i*1.835,14.956,lower-.153)
    }
    if(!west)pile(12.372,1.43,support-.182);
    else pile(-11.396,1.76,support-.182);
    // Slatted approach from the sand. The two edge strips follow the
    // actual gradient and stay below the walking capsule.
    const ramp=(u,t,h=0)=>point(u,L(rampY,support,t)+h,L(-floor,-5,t));
    const A=ramp(-2.73,0),B=ramp(2.73,0),C=ramp(2.73,1),D=ramp(-2.73,1);
    m.face(A,B,C,D,0xc9a777,ipe);deck(A,B,C,D);
    for(let i of E){
       const a=ramp(i*2.73,0),b=ramp(i*2.73,1);
       edge(m,a,b,-.26,0,wood,ipe);rail(a,b,1);
       f.pole(ramp(i*2.41,0,.019),ramp(i*2.41,1,.019),.018,brass,metal,5);
       for(let v of [-11.12,-7.78])pile(i*2.38,v,L(rampY,support,(v+floor)/(floor-5))-.064,.129)
    }
    for(let j=1;j<29;j++){
       const k=j/29;
       f.face(ramp(-2.72,k,.004),ramp(2.72,k,.004),ramp(2.72,k+.001,.004),ramp(-2.72,k+.001,.004),0x746147,plain)
    }
    // Regular nosings continue below the waterline to the actual swimmer
    // floor. Neither a warp nor an invisible ramp is used to climb out.
    const stairs=(start,end,Y,H,n,half,wet)=>{
       const ds=(end-start)/n,h=(Y-H)/n;
       for(let j=1;j<=n;j++){
          const v=start+ds*(j-.5),y=Y-h*j;
          m.panel(...point(0,y-h*.5-.039,v),2*half,h+.078,ds,wet?0xbcb8a7:0xceaf87,wet?stone:ipe);
          const r=wall(0,v,2*half,ds,y-h-.078,y,'stair');r.tread=true;
          f.panel(...point(0,y+.005,v-ds*.5+.086),half*2-.144,.012,.052,wet?night:bronze,metal);
          for(let side of E){
             if(!wet||y>-.12)f.panel(...point(side*(half-.246),y-.063,v+ds*.5+.006),.23,.031,.02,warm,lit)
          }
       }
       for(let side of E){
          const a=point(side*half,Y,start),b=point(side*half,H,end);
          for(let j=0;j<2;j++){
             const u=side*(half-.16-j*1.11),a=point(u,Y-.235,start-.075),b=point(u,H-.235,end+.075);
             m.pole(a,b,.116,frameColor,metal,6);
             if(!j)f.pole(lift(a,.063),lift(b,.063),.027,brass,metal,6)
          }
          if(wet){
             const last=mix(a,b,.622);
             rail(a,last,2,2);
          }else rail(a,b,1,1);
          for(let j of [.161,.493,.835]){
             const v=L(start,end,j);
             pile(side*(half-.215),v,L(Y,H,j)-.227,.119)
          }
       }
    };
    stairs(6.32,9.32,support,lower,6,2.73,false);
    stairs(step,outer,lower,sea,10,2.182,true);
    for(let j=0;j<21;j++){
       const v=9.63+j*.279,hw=min(4.904,4.09+(v-9.32),3.928+step-v);
       f.panel(...point(0,lower+.004,v),hw*2,.008,.012,0x826344,plain)
    }
    for(let i of E){
       for(let v of [9.64,14.88])f.panel(...point(i*3.266,lower+.011,v),1.112,.021,.072,brass,metal);
       for(let v of [11.066,13.796]){
          const a=point(i*5.041,.387,v);
          m.disc(...a,.146,.846,0x2f4046,plain,12);
          f.disc(...lift(a,.308),.155,.084,shell,plain,12);
          wall(i*5.041,v,.295,.295,-.059,.85,'fender')
       }
    }

    // Reefed shell on the west bank. Its two ruled sails have different
    // cambers and a narrow rain-slot. All exposed ribs follow the skin.
    function post(a,r=.088){
       const p=[a[0],support,a[2]];
       m.pole(p,a,r,frameColor,metal,12);
       f.disc(...lift(p,.121),r*1.57,.242,bronze,metal,12);
       f.disc(...lift(p,.267),r*1.16,.046,warm,lit,12);
       f.disc(...lift(a,-.231),r*1.44,.304,brass,metal,12);
       wall(p[0],p[2]*e,r*1.98,r*1.98,support,a[1],'mast')
    }
    function cloth(a,b,c,q,c0,c1){
       m.face(a,b,c,q,c0,plain);shelter(a,b,c,q);
       m.face(lift(a,-.127),lift(q,-.127),lift(c,-.127),lift(b,-.127),c1,wool)
    }
    function eave(a,b,k){
       edge(m,a,b,-.168,0,k,metal);
       edge(f,a,b,-.116,-.074,west?foam:warm,lit)
    }
    if(west){
       function vein(i,u,v){
          const t=i<0?L(-11.919,-.367,u):L(-.276,9.848,u);
          const lip=sin(PI*u),hinge=cos(PI*v);
          const x=t+(i<0?-.36:.19)*sin(PI*v)+.23*hinge;
          const z=L(-4.94-.573*lip,6.284+1.24*lip,v);
          const h=support+3.54+lip*(.464-.474*hinge)+.373*hinge*(1-2*u)+.245*cos(2*PI*u+1.863*v)
              +(i<0?(1-u)*v*1.169:u*(1-v)*1.071);
          return point(x,h,z)
       }
       for(const side of E){
          const U=16,W=9,at=(i,j)=>vein(side,i/U,j/W);
          for(let i=0;i<U;i++)for(let j=0;j<W;j++){
             const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),q=at(i,j+1);
             cloth(a,b,c,q,(i+j*2)%5===0?0xe5e8df:0xf0f1e9,0xf5ead5);
             if(!j)eave(a,b,frameColor);
             if(j===W-1)eave(q,c,metalBlue);
             if(!i)eave(a,q,bronze);
             if(i===U-1)eave(b,c,bronze);
             if(i%2===0){
                const rib=(u,v,h)=>lift(vein(side,u,v),h);
                const vert=(k,y)=>rib((i+.322)/U,(j+k)/W,y);
                edge(m,vert(0,0),vert(1,0),-.258,-.092,wood,ipe);
                m.face(vert(0,-.258),vert(1,-.258),rib((i+.445)/U,(j+1)/W,-.258),rib((i+.445)/U,j/W,-.258),teak,ipe)
             }
          }
          for(let v of [.233,.728]){
             for(let j=0;j<16;j++){
                const a=lift(vein(side,j/16,v),-.281),b=lift(vein(side,(j+1)/16,v),-.281);
                edge(m,a,b,-.042,.064,frameColor,metal);
                if(j%3===0)edge(f,a,b,-.045,-.013,warm,lit)
             }
             for(let u of (side<0?[.142,.722]:[.301,.795])){
                const a=lift(vein(side,u,v),-.274);
                post(a);glow(lift(a,-.44),.476,.368)
             }
          }
       }
       roofs.push(pos(-6,vein(-1,.5,.5)[1],.911))
    }else{
       // Tide clock. A copper-lined circular oculus and tapered spokes
       // enclose the morning room. The south eave rises toward the bay.
       const circ=(a,t,h=0)=>{
          const r=L(2.157,7.092+.36*cos(3*a-.38),t);
          const y=support+4.811-1.36*t+.522*t*cos(a-.646)+.172*sin(a*2+.755)+.166*sin(PI*t)+h;
          return point(6.38+r*cos(a),y,1.266+r*.885*sin(a))
       };
       const N=48;
       for(let j=0;j<N;j++){
          const a=j*TAU/N,b=(j+1)*TAU/N;
          for(let k=0;k<4;k++){
             const u=k/4,v=(k+1)/4,x=circ(a,u),y=circ(b,u),z=circ(b,v),w=circ(a,v);
             cloth(x,y,z,w,k?0xf8eddb:0xeedcb3,j%2?0xe8d5ad:0xecd9b6);
             if(!k)eave(x,y,brass);
             if(k===3)eave(w,z,bronze);
             const H=-.263;
             edge(m,x,w,H,-.041,0xa37652,ipe);
             m.face(lift(x,H),lift(w,H),circ(a+.021,v,H),circ(a+.021,u,H),0xdcaf71,oak);
             if(!k)edge(f,x,y,-.385,-.284,warm,lit)
          }
          if(j%3===0){
             const p=circ(a,.902,-.32);
             f.disc(...p,.074,.124,warm,lit,10);
             if(j%9===0)glow(p,.472,.36)
          }
       }
       for(let a of [-1.997,-1.118,-.35,.42,1.067,1.996]){
          const r=circ(a,.686,-.137);
          post(r,.101);
          m.pole(lift(r,-.637),circ(a+.142,.876,-.158),.043,bronze,metal,8)
       }
       roofs.push(pos(11.21,circ(0,.516)[1],1.266));
       // Freestanding awning over the rental boards, on the opposite wing.
       const fan=(x,v,h=0)=>point(x,support+3.23+(x+6.12)*.054+.38*sin(PI*v)+h,L(-4.15,2.3,v));
       for(let j=0;j<9;j++){
          const a=j/9,b=(j+1)/9;
          const l=fan(-9.78,a),r=fan(-2.744,a),q=fan(-9.78,b),w=fan(-2.744,b);
          cloth(l,r,w,q,0xdfbc87,shell);eave(l,q,bronze);eave(r,w,bronze);
          if(!j)eave(l,r,bronze);if(j===8)eave(q,w,bronze);
          edge(m,l,r,-.203,-.037,wood,ipe)
       }
       for(let x of [-8.849,-3.282])for(let t of [.112,.865])post(fan(x,t,-.13))
    }
    // A wet rack of four distinct, sculpted surfboards. The centre
    // stringers, tapered rails and rubber tail pads sit on the curved skins.
    const rackU=west?4.694:-6.034,rackV=west?-.894:-1.652;
    const rack=(u,y,v)=>point(rackU+u,support+y,rackV+v);
    for(let s of E){
       m.panel(...rack(s*1.94,.868,-.18),.107,1.736,.131,frameColor,metal);
       m.panel(...rack(s*1.94,.074,0),.194,.132,.897,bronze,metal);
       f.disc(...rack(s*1.94,1.75,-.183),.077,.049,brass,metal,12)
    }
    for(let h of [.206,.849,1.41])m.panel(...rack(0,h,-.118),4.127,.112,.166,wood,ipe);
    m.panel(...rack(0,.192,.227),3.974,.273,.457,0x846041,ipe);
    f.panel(...rack(0,.253,.465),3.692,.043,.028,warm,lit);
    wall(rackU,rackV,4.166,1.231,support,support+2.81,'boards');
    for(let k=0;k<4;k++){
       const u=(k-1.5)*.948,H=[2.145,2.456,2.318,2.021][k],rise=.299;
       const colour=[tint,shell,deep,west?apricot:lagoon][k],trim=[foam,frameColor,apricot,cream][k];
       const hull=(t,p,h=0)=>{
          const v=sin(PI*(.026+.973*t)),w=.37*Math.pow(max(.001,v),.322)*(1.1-.221*t);
          const x=u+w*p+.155*(t-.416)*(k%2?1:-1);
          const depth=.224-.264*t+.117*(t-.53)**2+.063*(1-p*p)+h;
          return rack(x,rise+H*t,depth)
       };
       for(let j=0;j<14;j++){
          const a=j/14,b=(j+1)/14;
          for(let side of E){
             const A=hull(a,side),B=hull(b,side),C=hull(b,0),D=hull(a,0);
             const shade=j===3+k%2||j===6+k?trim:colour;
             m.face(A,B,C,D,shade,plain);
             m.face(A,B,hull(b,side,-.065),hull(a,side,-.065),trim,metal);
             if(side===1)d.face(hull(a,.049,.007),hull(b,.049,.007),hull(b,-.049,.007),hull(a,-.049,.007),0xcd9e68,oak);
             if(j<3)d.face(hull(a,.11*side,.01),hull(b,.11*side,.01),hull(b,.673*side,.01),hull(a,.673*side,.01),smoke,plain)
          }
          m.face(hull(a,-1,-.065),hull(b,-1,-.065),hull(b,1,-.065),hull(a,1,-.065),colour,plain)
       }
       for(const t of [0,1])m.face(hull(t,-1),hull(t,1),hull(t,1,-.065),hull(t,-1,-.065),trim,plain);
       f.pole(rack(u,1.321,-.19),rack(u,1.321,.281),.022,bronze,metal,8);
       const v=hull(.8,0,.032);
       d.hoop(...v,.093,.012,trim,plain,'z',16)
    }

    // Upholstered, sheltered lookout on the seaward side. Its own prompt
    // sits upstairs, away from the two-player boarding and return zones.
    const U=west?-7.013:6.602,V0=west?3.734:2.103;
    const lounge=(u,h,v)=>point(U+u,support+h,V0+v);
    const end=(u,v,w,h,kind='seat')=>wall(U+u,V0+v,w,1.14,support,support+h,kind);
    f.panel(...lounge(0,.007,.499),4.411,.014,2.249,west?0x548585:0xa8825d,wool);
    for(const s of E){
       for(let j=0;j<2;j++){
          const u=2.14-.079*j,v=1.048-.079*j;
          d.panel(...lounge(u*s,.016,.499),.024,.005,2*v,shell,wool);
          d.panel(...lounge(0,.016,.499+s*v),2*u,.005,.024,shell,wool)
       }
    }
    m.panel(...lounge(0,.328,0),3.762,.205,1.034,wood,ipe,.046);
    m.panel(...lounge(0,.736,-.488),3.664,.58,.112,frameColor,metal,.026);
    end(0,0,3.81,1.07);
    for(let j of E){
       m.panel(...lounge(j*1.55,.162,0),.102,.324,.944,frameColor,metal);
       m.panel(...lounge(j*1.81,.572,0),.123,.323,1.039,brass,metal,.052);
       m.panel(...lounge(j*.866,.505,.021),1.694,.191,.901,cream,wool,.085);
       f.panel(...lounge(j*.866,.763,-.318),1.692,.5,.23,shell,wool,.096,[-e*.154,0,0]);
       d.panel(...lounge(j*1.286,.811,-.092),.552,.51,.201,j<0?tint:0xc4bd95,wool,.092,[-e*.19,0,j*.182]);
       d.panel(...lounge(j*.87,.533,.478),1.581,.011,.016,0xbaa083,plain)
    }
    m.panel(...lounge(0,.244,.419),3.41,.027,.02,warm,lit);
    const tableU=west?-2.74:2.732;
    wall(U+tableU,V0+.201,.871,.871,support,support+.703,'table');
    m.disc(...lounge(tableU,.327,.201),.107,.624,bronze,metal,14);
    f.disc(...lounge(tableU,.603,.201),.482,.061,brass,metal,24);
    m.disc(...lounge(tableU,.644,.201),.476,.061,shell,stone,24);
    for(const j of E){
       const x=tableU+j*.191,z=.14-j*.094;
       d.disc(...lounge(x,.686,z),.113,.02,cream,stone,14);
       d.disc(...lounge(x,.757,z),.068,.137,j<0?tint:shell,plain,16);
       d.disc(...lounge(x,.826,z),.059,.005,0x7d4a26,plain,16);
       d.hoop(...lounge(x+j*.07,.755,z),.038,.008,shell,plain,'z',14)
    }
    const sitting=pos(U,support,V0+1.389),eye=pos(U,support+1.348,V0+.138);
    const looks=[[e*88,e*49,west?'外海暮色':'日出岬角'],[-e*65,e*124,'澜江长望'],[e*14,e*198,'潮痕']];
    const sit=()=>{
       let i=0,k=0;
       const title=name+' · 临水观景';
       const s={kind:'rest9',title,buttons:[
          ['KeyC','换景',()=>{i=(i+1)%looks.length;s.pan=s.tilt=0}],
          ['KeyF','变焦',()=>k=(k+1)%3],
          ['Space','留影',()=>Trips.snapshot(title)],
          ['KeyE','起身',()=>Trips.leave(true),'main']
       ]};
       s.tick=()=>Trips.status(title,'拖动环顾 · '+looks[i][2]+' · F 调整焦距');
       s.lens=()=>Trips.camera(eye.x,eye.y,eye.z,Math.atan2(looks[i][0],-looks[i][1])+s.pan,-.073+s.tilt,[65,38,24][k]);
       Trips.begin(s)
    };
    const seatAction=R8.action(sitting.x,sitting.y,sitting.z,1.721,name+' · 坐看潮汐',sit,()=>!state.travel&&!state.boat&&abs(P.y-sitting.y)<.919,.553);
    const bench={...sitting,id,eye,sit,seatAction};benches.push(bench);stop.bench=bench;
    // Maintain one open sightline to the channel through a screen of
    // moisture-resistant iroko fins. At night each wash lights the slats.
    for(let j=-7;j<=7;j++){
       const x=U+j*.263,z=-2.861+.014*j*j,H=1.984+.317*cos(j*.465);
       m.panel(...point(x,support+H*.5,z),.119,H,.188,j%3?wood:teak,ipe,0,[0,.143*j,0]);
       if(j%3===0)f.panel(...point(x,support+.164,z+.128),.092,.025,.024,warm,lit)
    }
    for(let j=-1;j<=1;j++)wall(U+j*1.321,-2.848+.343*j*j,1.362,j?.977:.405,support,support+2.326,'screen');
    for(let j of E)glow(point(U+j*1.2,support+.414,-2.513),.373,.25);
    // Buoy rack, dock fittings and the low glow along the launch stairs.
    for(let s of E){
       const u=s*3.792;
       const post=(y,w=0)=>point(u,y,12.829+w);
       m.pole(post(lower),post(lower+1.151),.051,frameColor,metal,10);
       m.disc(...post(lower+1.216),.107,.198,warm,lit,12);
       f.disc(...post(lower+1.319),.129,.047,brass,metal,12);
       glow(post(lower+1.27),.352,.243);
       wall(u,12.829,.336,.362,lower,lower+1.38,'mooring');
       if(s===e){
          const c=post(lower+.768,.087);
          m.hoop(...c,.358,.079,0xc95a39,plain,'z',26);
          f.hoop(...c,.457,.016,0xd0ac79,ipe,'z',32);
          wall(u,12.913,.922,.274,lower+.263,lower+1.244,'lifering');
          for(let n=0;n<4;n++){
             const a=n*PI/2+.591;
             const uv=h=>[c[0]+h*cos(a),c[1]+h*sin(a),c[2]];
             f.pole(uv(.282),uv(.444),.084,shell,plain,10)
          }
       }
       const bollard=point(s*3.423,lower,14.889);
       m.disc(...lift(bollard,.156),.112,.311,frameColor,metal,10);
       m.disc(...lift(bollard,.331),.163,.058,brass,metal,12);
       f.hoop(...lift(bollard,.213),.149,.032,0xcaa36b,ipe,'y',17);
       wall(s*3.423,14.889,.324,.322,lower,lower+.357,'mooring')
    }
    const dial=(r,a,h=.009)=>point(r*cos(a),lower+h,11.426+r*sin(a));
    for(let j=0;j<36;j++){
       const a=j*TAU/36,b=(j+1)*TAU/36;
       f.face(dial(.762,a),dial(.762,b),dial(.814,b),dial(.814,a),j%3?brass:shell,metal);
       if(j%6===0){
          const x=dial(.688,a),u=dial(.177,a+.419),w=dial(.177,a-.419);
          f.face(x,u,dial(0,0),w,j%12?brass:cream,plain)
       }
    }
    // Tufted sea lavender with folded leaves; boulders are rooted in the
    // sampled beach instead of being balanced on a horizontal fake plane.
    function rosette(u,y,v,size,seed){
       for(let i=0;i<11;i++){
          const a=2.39996*i+seed,r=size*(.374+.575*hash(seed,i)),h=size*(.372+.616*hash(i,seed));
          const vert=(j,k)=>{
             const t=j/4,d=r*t*t,w=size*sin(PI*t)**.681*.11*k;
             return point(u+cos(a)*d-sin(a)*w,y+h*t*(2.073-1.294*t)-.023*abs(k),v+sin(a)*d+cos(a)*w)
          };
          for(let j=0;j<4;j++)for(let k of E)
             d.face(vert(j,0),vert(j+1,0),vert(j+1,k),vert(j,k),k<0?(i%3?0x477861:0x94a873):(i%2?0x659573:0x91ad8f),plain)
       }
       for(let k=0;k<4;k++){
          const a=1.774*k+seed,r=.247*size,t=point(u+r*cos(a),y+(.793+.393*hash(seed,k))*size,v+r*sin(a));
          d.pole(point(u,y-.052,v),t,.008,0x657b53,plain,4);
          for(let j=0;j<5;j++){
             const v0=(o,r,h)=>[t[0]+cos(o)*r,t[1]+h,t[2]+sin(o)*r],b=1.257*j;
             d.face(t,v0(b-.435,.056,.022),v0(b,.084,.041),v0(b+.435,.056,.019),k%2?shell:0xc197b6,plain)
          }
       }
    }
    for(const s of E){
       const x=s*(west?4.36:4.943);
       m.disc(...point(x,support+.262,-3.497),.704,.53,cream,stone,20);
       f.disc(...point(x,support+.526,-3.497),.715,.084,brass,metal,22);
       f.disc(...point(x,support+.574,-3.497),.652,.024,0x635541,plain,22);
       wall(x,-3.497,1.316,1.316,support,support+.653,'planter');
       rosette(x,support+.558,-3.497,.864,west?0:12);
       for(let j=0;j<8;j++){
          const u=s*(5.147+1.244*j),v=-8.75-1.79*sin(j*1.668),y=footing(u,v);
          const r=.58+.417*hash(j+X,23),H=r*(.432+.551*hash(X,j));
          f.bulb(...point(u,y+.032,v),r,H,r*.713,j%2?0x988e7b:0x9d9d93,stone,[.112,.811*j,.066]);
          if(H>.577)wall(u,v,r*1.423,r*.974,y-.278,y+.755*H,'rock');
          if(j%2===0)rosette(u,y-.047,v-.723,r*1.23,X+j)
       }
       for(let j=0;j<3;j++){
          const u=s*(7.965+4.031*j),v=-13.965+(j%2)*2.022,h=footing(u,v);
          const r=5.014+3.224*hash(X+j,e*s),x=X+u,z=Z+e*v,k=((west?1:2)+j)%4;
          Canopy10.plant(flora.add,Canopy10.frame,x,h-.071,z,r,.369*r,.921,2.916*j,
             color(j%2?0xb4cdad:0xd1daa3,.945),color(0xb39b75,.814),k,41,161,1160);
          const w=.047*r;
          block(x,z,w,w,0,h-.143,h+r*.692,'trunk');
          canopyAt(x,z,r*.421,h+.894,h+r*1.183);trees.push({x,y:h,z,r,k})
       }
    }
    for(let i of E){
       const u=i*3.662,v=-11.763,y=footing(u,v),a=point(u,y,v);
       m.disc(...lift(a,.542),.089,1.193,frameColor,metal,9);
       m.disc(...lift(a,1.135),.117,.147,warm,lit,10);
       f.disc(...lift(a,1.226),.15,.041,brass,metal,12);
       wall(u,v,.247,.247,y-.071,y+1.26);glow(lift(a,1.13),.381,.317)
    }
    m.end();f.end();d.end();
    Trips.point(id,title,p.x,p.y,p.z,yaw,-.06,west?
       '双帆下看落日，沿木阶下水，顺着澜江向海湾出发。':'日轮天井迎接第一缕晨光。沿低台入江，向西穿过两洲。',3.12);
    stop.outline=main.map(([x,z])=>[X+x,Z+e*z]);
    stop.walk=[pos(0,footing(0,-16),-16),stop.land,pos(0,support,-5),pos(0,support,6.32),
       pos(0,lower,9.32),p,stop.sill,pos(0,sea,outer),launch]
 }
 for(const e of E)build(e);
 flora.finish();
 function reserved(x,z,pad=0){
    for(const s of stops)if(abs(x-s.X)<20.78+pad&&abs(z-s.Z-3*s.e)<23.78+pad)return true;
    return false
 }
 function map(path,rect,inside){
    for(const q of stops)if(inside(q.X,q.Z,35)){
       const {X,Z,e}=q;
       path([[X,Z-e*13.5],[X,Z+e*15.51]],5.4,'#d6b87f');
       path([...q.outline,q.outline[0]],2.37,'#e6ca9b');
       rect(X,Z,18.31,10.81,e<0?'#64a79d':'#d58358');
       rect(X,Z+e*12.457,9.62,6.2,'#d9ae71');
       path([[X,Z+e*15.51],[X,Z+e*19.63]],3.89,'#97c8bb')
    }
 }
 return {root,reserved,stops,benches,trees,lamps,roofs,map}
})();
partial9.tideLandings=TideLandings10;
