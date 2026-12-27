(()=>{
 // Regression for the street-terrace transitions, using world metres.
 // The synthetic land height isolates civic blending from real cliffs;
 // the ground sweep below also includes the road cuts and final grading.
 if(Trips.active)return {failed:['请先退出当前体验']};
 const A=Arteries10,B=Boroughs10,L=Province,f=n=>Math.round(n*1000)/1000;
 const old={...P},previous={time:state.time,nav:state.nav,peer:state.peer,seat:state.seat,joined:state.joined};
 const enabled=sound.enabled,failed=[],shoulders=[],highways=[],landing=[];
 const check=(ok,...v)=>{if(!ok&&failed.length<18)failed.push(v)};
 let slots=0,highest=0,peak=[],air=0,centres=0,edges=0,roadTests=0,falls=0;
 try{
    state.nav='';state.peer=null;state.joined=false;state.seat=0;sound.enabled=false;clearKeys();
    // Check all 28 boundaries, including the side opposite the nearest
    // road. A winner-takes-all pad function creates sudden changes here.
    for(const [key,name,x,z,w,d,kind,y] of data.districts.towns){
       for(let i=0;i<64;i++){
          const angle=i*TAU/64,tx=w*cos(angle),tz=d*sin(angle),length=hypot(tx,tz);
          const sample=u=>L.civicPad(x+u*tx,z+u*tz,97,.5,.5);
          for(let r of [.2,.58,.853,.901]){
             const h=sample(r);centres++;
             check(abs(h-y)<.0001,'城市原标高',key,i,r,f(h),y)
          }
          let prior=sample(.901);
          for(let j=1;j<=43;j++){
             const u=.901+8*j/length,h=sample(u),q=abs(h-prior);
             slots++;
             if(q>highest){highest=q;peak=[key,f(x+u*tx),f(z+u*tz)]}
             check(Number.isFinite(h)&&q<12,'场坪断层',key,f(x+u*tx),f(z+u*tz),f(prior),f(h));
             prior=h
          }
       }
    }
    function zone(tag,x0,x1,z0,z1){
       let worst=0,n=0,arg,wall=0;
       for(let z=z0;z<=z1;z+=8)for(let x=x0;x<=x1;x+=8){
          if(coast(x,z)>-114)continue;
          const h=groundY(x,z);
          for(let [a,b] of [[8,0],[0,8]]){
             const d=abs(h-groundY(x+a,z+b));edges++;n++;
             if(d>worst){worst=d;arg=[x,z,a,b]}
             if(d>10.42)wall++
          }
       }
       check(n>60&&wall===0,'相邻地块走势',tag,wall,f(worst),arg);
       shoulders.push([tag,n,f(worst),arg])
    }
    zone('机场南侧山麓',2968,5224,192,656);
    zone('大学城与春潮港',2920,3072,528,976);
    zone('丹霞南园与朱鹭湾',-2368,-1904,968,1288);
    zone('会展城与科创港',3440,3840,-2048,-1680);
    // Preserve both runway approaches, taxiways and the passenger apron.
    for(let x=1776;x<=4920;x+=16)for(let z=-552;z<=176;z+=16){
       const h=groundY(x,z);air++;
       check(abs(h-1.622)<.026,'机场平台',x,z,f(h))
    }
    const rear=CoastLink100.routes.find(r=>r.key==='airport');
    check(rear&&abs(rear.rows.at(-1).h-16.734)<.011,'校园接入口');
    if(rear){
       const ramp=rear.rows.reduce((p,q)=>abs(q.z-331.972)<abs(p.z-331.972)?q:p);
       check(abs(ramp.h-15.015)<.017,'校园引桥原控制点',ramp.x,ramp.z,ramp.h)
    }
    for(const r of A.routes){
       let wet=0,over=0,maxFill=0,minGap=1e5,worst=-1,top=0;
       const local=r.id===27||r.id===28||r.id===29;
       for(let i=0;i<r.row.length;i++){
          const a=r.row[i],soil=groundY(a.x,a.z);
          if(coast(a.x,a.z)>-71||soil<1.55)wet++;else maxFill=max(maxFill,a.y-soil);
          if(!local)continue;
          for(let k of [-9.96,-7,-3.22,0,3.22,7,9.96]){
             const p=r.at(a.d,k),h=groundY(p.x,p.z),y=A.surface(p.x,p.z,p.y);roadTests++;
             check(y!=null&&y>h-.01&&abs(y-p.y)<.26,'引道实体',r.id,i,k,f(p.x),f(p.z),f(h));
             if(y-h<minGap){minGap=y-h;worst=i}
          }
       }
       for(const [x,z,base,cap,id] of A.columns)if(r.id===id){
          const d=cap-base;
          if(d>20)over++;top=max(top,d);
          check(base<=groundY(x,z)+.021&&d>0,'缺少地基',id,f(x),f(z),f(base))
       }
       if(local){
          check(maxFill<6.71&&top<6.83,'南部道路悬空',r.id,f(maxFill),f(top),worst);
          highways.push([r.id,f(minGap),f(maxFill),f(top),over,wet])
       }
    }
    // Approach vertically from the air and let the flight solver land.
    // Select a nearby unobstructed foot position if a tree is present.
    for(const [x,z] of [[4310,372],[4503,347],[4113,428],[3892,366],[4237,285],[-2235,1112]]){
       let spot=null;
       for(let i=0;i<24&&!spot;i++){
          const a=x+sin(i*2.743)*i*.66,b=z+cos(i*2.743)*i*.66,y=groundY(a,b);
          if(y<1.53||A.distance(a,b)<2.2)continue;
          const h=Flight10.base(a,b,y+.41),room=Flight10.ceiling(a,b,h);
          if(abs(h-y)>.159||room<h+8||solidAtFoot(a,b,h,.38,8.31,false))continue;
          spot={x:a,z:b,y:h}
       }
       if(!spot)continue;
       clearKeys();place(spot.x,spot.z,PI,.08,spot.y+5.64);toggleWing();
       if(state.travel==='wing')toggleWing();
       for(let j=0;j<84&&state.autoLand;j++){state.time+=.032;seek(.032)}
       check(!state.travel&&!state.autoLand&&abs(P.y-spot.y)<.139&&hypot(P.x-spot.x,P.z-spot.z)<.012,
         '坡地降落',f(spot.x),f(spot.z),f(spot.y),f(P.y),state.travel);
       falls++;landing.push([f(spot.x),f(spot.z),f(P.y)])
    }
    check(falls>=4,'坡地垂降',falls)
 }finally{
    clearKeys();Object.assign(state,previous);sound.enabled=enabled;
    place(old.x,old.z,old.yaw,old.pitch,old.y)
 }
 return {failed,centres,slots,highest:f(highest),peak,air,shoulders,edges,roadTests,highways,falls,landing}
})()
